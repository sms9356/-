/* ==== 워크숍 단체사진(photo) v6.9 리마스터 — 카메라 뷰파인더 · 10명 두 줄 · 눈 상태는 PH_DATA 데이터 그대로 ==== */
const PH_BAG = { bg: [], last: -1 };
add({ id: 'photo', name: '워크숍 단체사진', cmd: '아무도 눈을 감지 않은 순간에 찍어라', hint: '클릭 또는 스페이스로 촬영 · 2장 · 반쯤 감은 눈 · 윙크도 실패', boss: '단체사진 찍고 가야지. 눈 감으면 다시야.', time: 16, need: 8, lv: 2, icon: '📸',
  setup(root, c) {
    /* v6.9: 5명 → 10명(지부장 + 직원 9명, 두 줄). 깜빡임은 PH_DATA가 미리 정한 일정(조용한 창이 늘 있음), 판정은 셔터를 누른 순간의 데이터 스냅샷.
       반쯤 감은 눈 · 윙크 · 눈웃음도 실패. 규칙(2장 · 완화 1장 · 16초)은 그대로. */
    if (!document.getElementById('gp-css')) document.head.append(h('style', { id: 'gp-css' }, PHOTO_CSS));
    const D = PH_DATA, A = PH_ART, TST = window.__photoTest || null;
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax);
    const seed = TST && TST.seed != null ? TST.seed : (Math.random() * 4294967296) >>> 0;
    const G = D.generate(seed, dk), need = c.relax ? 1 : 2;
    if (!PH_BAG.bg.length) { PH_BAG.bg = shuffle([0, 1, 2, 3, 4]); if (PH_BAG.bg[0] === PH_BAG.last) PH_BAG.bg.push(PH_BAG.bg.shift()); }
    const bgI = TST && TST.bg != null ? TST.bg : PH_BAG.bg.shift(); PH_BAG.last = bgI;
    const BGD = A.BGS[bgI];
    const NM = id => id === '01' ? '지부장' : D.NAMES[id];
    const ig = s => { const k = s.charCodeAt(s.length - 1) - 0xAC00; return s + (k >= 0 && k < 11172 && k % 28 ? '이' : '가'); };
    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { shots: 0, mouse: 0, key: 0, touch: 0, repeatIgnored: 0, lockIgnored: 0, snd: {} };

    /* ---------- 소리(음소거 연동) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const SND = {
      ready: () => { tone(1800, .05, 'square', .025); tone(2400, .06, 'square', .025, .08); },
      shutter: () => { noise(.04, 'highpass', 2500, .14); noise(.06, 'bandpass', 1200, .1, .07); tone(900, .02, 'square', .03, .06); },
      wind: () => { tone(420, .12, 'triangle', .02); tone(380, .12, 'triangle', .018, .12); },
      ok: () => { tone(880, .08, 'triangle', .05); tone(1320, .12, 'triangle', .05, .09); },
      ng: () => { tone(220, .18, 'square', .045); tone(165, .26, 'square', .045, .16); },
      win: () => { [660, 880, 1100, 1320].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .09)); },
      hurry: () => tone(1500, .04, 'square', .025) };
    const snd = k => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](); };

    /* ---------- 화면 ---------- */
    const bgCv = h('canvas', { class: 'gp-bg', width: 426, height: 274 }), chCv = h('canvas', { class: 'gp-ch', width: 284, height: 183 });
    const bg = bgCv.getContext('2d'), cg = chCv.getContext('2d'); bg.imageSmoothingEnabled = false; cg.imageSmoothingEnabled = false;
    const sIm = new Image(), bIm = new Image(); sIm.src = ODD_IMG.staff; bIm.src = ODD_IMG.boss;
    const ready = () => sIm.complete && sIm.naturalWidth && bIm.complete && bIm.naturalWidth;
    const flashEl = el('div', 'gp-flash'), stateEl = el('div', 'gp-state'), shotN = h('span', null, `0/${need}`);
    const vf = el('div', 'gp-vf', [el('div', 'gp-cor a'), el('div', 'gp-cor b'), el('div', 'gp-cor c'), el('div', 'gp-cor d'),
      el('div', 'gp-hud', [h('span', null, [h('i', null, [el('b', 'gp-rec'), 'REC']), ' ', shotN]), h('span', null, ['ISO 200 · 1/250 ', el('b', 'gp-bat')])]), stateEl, flashEl]);
    const tmB = el('div', 'gp-time'), tmBar = el('div', 'gp-tbar', h('i')), stBox = el('div', 'gp-st');
    const shotDd = h('dd', null, `0 / ${need}장`);
    const shut = h('button', { class: 'gp-shut gp-px', type: 'button', tabindex: '-1' }, ['📸 촬영', h('small', null, '클릭 · 터치 · Space')]);
    const slots = Array.from({ length: need }, (_, i) => { const cv = h('canvas', { width: 108, height: 64 }); return { box: el('div', 'gp-slot gp-px off', [cv, h('span', null, `사진 ${i + 1}`)]), cv }; });
    const wrap = el('div', 'gp', [bgCv, chCv, el('div', 'gp-hole'),
      el('div', 'gp-top', [el('div', 'gp-logo', [h('b', null, '지력상사'), h('span', null, '미니게임' + (S.practice ? ' · 연습' : ''))]),
        el('div', 'gp-mis', [h('b', null, '아무도 눈을 감지 않은 순간에 찍어라!'), h('span', null, `클릭 또는 스페이스로 촬영 · 성공 사진 ${need}장 · 눈 감은 사람이 있으면 실패!`)]), el('div', 'gp-logo2')]),
      el('div', 'gp-side l gp-px', [h('h5', null, '📋 미션'), h('dl', null, [h('dt', null, '찍을 사진'), shotDd, h('dt', null, '인원'), h('dd', null, '10명'), h('dt', null, '장소'), h('dd', null, BGD.name), h('dt', null, '난이도'), h('dd', null, D.DIFF[dk].name)])]),
      vf,
      el('div', 'gp-side r gp-px', [h('h5', null, '⏱ 남은 시간'), tmB, tmBar, h('h5', null, '💡 가이드'), h('p', null, '반쯤 감은 눈도 실패!'), h('p', null, '윙크 · 눈웃음도 감은 눈!'), stBox]),
      el('div', 'gp-bot', [shut, el('div', 'gp-key', [h('kbd', null, 'Space'), h('br'), '찰칵! 한 장 찍은 뒤 잠깐 필름을 감아요']), el('div', 'gp-slots', slots.map(s => s.box))])]);
    root.append(wrap);

    /* ---------- 인물 배치: 뒷줄 5(slot 0~4) · 앞줄 5(slot 5~9) ---------- */
    const POS = G.people.map(p => { const back = p.slot < 5, i = p.slot % 5; return { p, back, x: back ? 76 + i * 38 : 57 + i * 38, top: back ? 40 : 70 }; });
    const ORDER = POS.slice().sort((a, b) => (b.back - a.back) || a.x - b.x);
    let t = 0, at = 0, lock = .8, state = 'PLAYING', shots = 0, endFace = null, armed = null, lastDraw = [], badSet = new Set(), lastWhole = 99;
    const drawBg = () => { bg.drawImage(A.bg(BGD.id), 0, 0); A.weather(bg, BGD.id, at); };
    const drawChars = () => {
      cg.clearRect(0, 0, 284, 183); if (!ready()) return;
      lastDraw = [];
      for (const q of ORDER) {
        const s = D.stateAt(q.p, t), bob = state === 'PLAYING' && Math.sin(at * 6.283 / q.p.breath + q.p.phase) > .75 ? 1 : 0;
        const face = endFace ? endFace(q.p.id) : null;
        cg.fillStyle = 'rgba(20,14,12,.22)'; if (!q.back) cg.fillRect(q.x - 15, 181, 30, 2);
        const r = A.person(cg, sIm, bIm, q.p.id, q.x, q.top + (endFace === WIN_FACE ? -Math.round(Math.abs(Math.sin(at * 8 + q.x)) * 2) : 0), s, face, bob, 183);
        q.fx = r.x; q.fy = r.eyeY; lastDraw.push({ id: q.p.id, L: s.L, R: s.R, face });
      }
    };
    const WIN_FACE = id => id === '01' ? 'smile' : (+id % 2 ? 'smile' : 'talk');
    const capture = () => { const cv = h('canvas', { width: 660, height: 390 }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(bgCv, 48, 27, 330, 195, 0, 0, 660, 390); g.drawImage(chCv, 32, 18, 220, 130, 0, 0, 660, 390); return cv; };
    const thumb = (src, w, ht) => { const cv = h('canvas', { width: w, height: ht }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, 660, 390, 0, 0, w, ht); return cv; };
    const photos = [];
    const flash = () => { flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on'); };
    const setState = () => {
      const k = state !== 'PLAYING' ? (state === 'WIN' ? 'done' : 'bad') : lock > 0 ? 'wait' : 'ready';
      const txt = { ready: '● READY — 지금이다 싶을 때 찰칵!', wait: t < 1 ? '초점 맞추는 중…' : '필름 감는 중…', done: '촬영 완료!', bad: '촬영 실패!' }[k];
      if (stateEl.textContent !== txt) { stateEl.textContent = txt; stateEl.className = 'gp-state' + (k === 'wait' ? ' wait' : ''); stBox.textContent = { ready: 'READY', wait: 'WAIT', done: 'OK!', bad: 'NG' }[k]; stBox.className = 'gp-st' + (k === 'wait' ? ' wait' : k === 'bad' ? ' bad' : ''); shut.disabled = k !== 'ready'; }
    };

    /* ---------- 촬영 ---------- */
    function shoot(src) {
      if (state !== 'PLAYING') return;
      if (lock > 0) { cov.lockIgnored++; return; }
      cov.shots++; if (cov[src] != null) cov[src]++;
      const J = D.judge(G, t);                     // 셔터를 누른 순간의 데이터 스냅샷 = 판정
      drawBg(); drawChars();                         // 그 순간 그대로 화면을 그린 뒤 찍음
      const ph = capture(); flash(); snd('shutter');
      if (!J.ok) {
        state = 'FAIL'; c.pause(true); badSet = new Set(J.bad);
        endFace = id => badSet.has(id) ? 'fluster' : 'puzzled';
        const bad = J.snaps.filter(s => !s.open);
        const g = ph.getContext('2d'); g.setLineDash([10, 6]); g.lineWidth = 5; g.strokeStyle = '#e53935'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center';
        for (const s of bad) { const q = POS.find(o => o.p.id === s.id), X = (q.fx - 32) * 3, Y = (q.fy - 18) * 3 - 6;
          g.beginPath(); g.arc(X, Y, 44, 0, 6.283); g.stroke(); g.lineWidth = 4; g.strokeStyle = '#000'; g.fillStyle = '#fff'; g.strokeText(NM(s.id), X, Y - 52); g.fillText(NM(s.id), X, Y - 52); g.lineWidth = 5; g.strokeStyle = '#e53935'; }
        const said = bad.slice(0, 3).map(s => `${ig(NM(s.id))} ${D.verb(s)}.`).join(' ') + (bad.length > 3 ? ` 외 ${bad.length - 3}명도 눈을 감았습니다.` : '');
        c.after(320, () => { snd('ng'); const pv = thumb(ph, 528, 312);
          wrap.append(el('div', 'gp-res', [el('div', 'ph', el('div', 'gp-print bad', [pv, h('span', null, `${BGD.name} · 촬영 실패`)])),
            el('div', 'gp-msg ng', [h('b', null, '촬영 실패!'), h('div', null, said), h('div', null, `눈을 감은 직원: ${bad.length}명`)])])); });
        c.after(2500, () => c.fail(`단체사진에 눈 감은 사람이 찍혔습니다.\n${bad.slice(0, 2).map(s => `${ig(NM(s.id))} ${D.verb(s)}.`).join(' ')}${bad.length > 2 ? ` 외 ${bad.length - 2}명` : ''}`));
        return;
      }
      photos.push(ph); const sl = slots[shots]; sl.cv.getContext('2d').drawImage(thumb(ph, 108, 64), 0, 0); sl.box.classList.remove('off'); sl.box.classList.add('on');
      shots++; shotN.textContent = `${shots}/${need}`; shotDd.textContent = `${shots} / ${need}장`;
      if (shots >= need) {
        state = 'WIN'; c.pause(true); endFace = WIN_FACE;
        c.after(260, () => { snd('win'); const w = need > 1 ? 330 : 480;
          wrap.append(el('div', 'gp-res', [el('div', 'ph', photos.map((p, i) => el('div', 'gp-print', [thumb(p, w, Math.round(w * 390 / 660)), h('span', null, `${BGD.name} · 사진 ${i + 1}`)]))),
            el('div', 'gp-msg ok', [h('b', null, '단체사진 촬영 완료!'), h('div', null, `모두 눈을 뜬 사진 ${need}장을 남겼습니다. 이제 퇴근!`)])])); });
        c.after(1700, () => c.win());
      } else { snd('ok'); lock = .9; c.after(350, () => { if (state === 'PLAYING') snd('wind'); }); }
    }
    c.on(vf, 'pointerdown', e => { e.preventDefault(); shoot(e.pointerType === 'touch' ? 'touch' : 'mouse'); });
    c.on(shut, 'pointerdown', e => { e.preventDefault(); shoot(e.pointerType === 'touch' ? 'touch' : 'mouse'); });
    c.on(document, 'keydown', e => {
      if (e.code !== 'Space' && e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault(); if (e.repeat) { cov.repeatIgnored++; return; } shoot('key');
    });

    /* ---------- 시계 · 그림 ---------- */
    c.frame(dt => {
      at += dt;
      if (state === 'PLAYING') {
        t += dt; const was = lock; lock = Math.max(0, lock - dt); if (was > 0 && !lock && t < 1.5) snd('ready');
        if (armed && !lock && D.judge(G, t).ok === (armed === 'open')) { armed = null; shoot('test'); }
        const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem);
        tmB.textContent = whole + '초'; tmBar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
        tmB.classList.toggle('warn', rem <= 5); if (rem <= 5 && whole < lastWhole && whole > 0) snd('hurry'); lastWhole = whole;
      }
      setState(); drawBg(); drawChars();
    });

    window.__toegun = window.__toegun || {};
    window.__toegun.photo = {
      st: () => ({ state, t, dk, seed, bg: BGD.id, shots, need, lock, cov, ready: !!ready(), limit: c.limit }),
      judge: () => D.judge(G, t), drawn: () => ({ t, list: lastDraw, want: G.people.map(p => { const s = D.stateAt(p, t); return { id: p.id, L: s.L, R: s.R }; }) }),
      arm: k => { armed = k; }, shoot: () => shoot('test'), spans: (a, b) => D.openSpans(G, a, b),
      face: id => { const q = POS.find(o => o.p.id === id); return q && { x: 96 + (q.fx - 32) * 3, y: 54 + (q.fy - 18) * 3 }; } };
    c.cleanup(() => { if (window.__toegun && window.__toegun.photo) delete window.__toegun.photo; });
  } });
