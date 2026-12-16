const PA_BAG = { map: [], lastMap: -1, ch: [], lastCh: -1, chute: [], lastChute: -1 };
add({ id: 'para', name: '낙하산 퇴근 작전', cmd: '낙하산을 펼쳐 무사히 착지하라!', hint: '← → · A D 로 이동 (화면 왼쪽 · 오른쪽을 누르고 있어도 됨) · 실외기 · 간판 · 움직이는 장애물을 피해 1층 착지장까지', boss: '(엘리베이터도 계단도 막혔다. 남은 길은 옥상 낙하산뿐)', time: 18, need: 13.6, lv: 3, icon: '🪂',
  setup(root, c) {
    /* v7.3: 제한 시간 · 실패 규칙(장애물에 닿으면 실패 · 시간 안에 착지하면 성공)은 그대로. 10층 건물 · 장애물 25종 · 안전 경로를 먼저 만들고
       장애물을 그 밖에 놓은 뒤 봇 4종(완벽 · 반응 0.5 · 0.65 · 0.8초)으로 통과를 확인한 맵만 씀(PA_DATA). 직원 9명(지피티 = 지부장이라 제외) */
    if (!document.getElementById('pc-css')) document.head.append(h('style', { id: 'pc-css' }, PARA_CSS));
    const D = PA_DATA, A = PA_ART, TST = window.__paraTest || null;
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax, Math.random());
    const seed = TST && TST.seed != null ? TST.seed : (Math.random() * 4294967296) >>> 0;
    const mi = TST && TST.map != null ? TST.map : D.bagNext(PA_BAG.map, 5, PA_BAG.lastMap, Math.random); PA_BAG.lastMap = mi;
    const chi = TST && TST.char != null ? TST.char : D.bagNext(PA_BAG.ch, 9, PA_BAG.lastCh, Math.random); PA_BAG.lastCh = chi;
    const cui = TST && TST.chute != null ? TST.chute : D.bagNext(PA_BAG.chute, 10, PA_BAG.lastChute, Math.random); PA_BAG.lastChute = cui;
    const t0 = performance.now(), M = D.generate(seed, dk, c.relax), genMs = performance.now() - t0;
    const MAP = D.MAPS[mi], ME = D.STAFF[chi], CH = D.CHUTES[cui];
    const W = D.W, H = D.H, PY = D.PY, G = D.G;
    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { key: 0, mouse: 0, touch: 0, test: 0, snd: {}, warnObs: 0, ev: [] };

    /* ---------- 소리 17종(음소거 연동 · 공통 배경음은 그대로) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate; nb = actx.createBuffer(1, n, n); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(vol, t1); gg.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl).connect(gg).connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) { /* 소리 실패는 무시 */ } };
    const SND = {
      jump: () => { tone(392, .06, 'square', .03); tone(587, .08, 'square', .03, .06); },
      deploy: () => { noise(.32, 'bandpass', 1300, .09); tone(220, .12, 'triangle', .04, .06); },
      flap: () => noise(.08, 'bandpass', 900, .025),
      steer: () => noise(.05, 'highpass', 2400, .012),
      warn: () => { tone(1320, .05, 'square', .028); tone(1320, .05, 'square', .028, .09); },
      near: () => tone(1760, .04, 'square', .025),
      evwarn: () => [880, 660, 880].forEach((f, i) => tone(f, .07, 'triangle', .035, i * .09)),
      gust: () => noise(.9, 'bandpass', 520, .07),
      updraft: () => { for (let i = 0; i < 5; i++) tone(440 + i * 90, .06, 'sine', .025, i * .05); },
      floor: () => tone(1046, .05, 'triangle', .03),
      coo: () => { tone(330, .07, 'sine', .03); tone(294, .09, 'sine', .03, .09); },
      creak: () => { tone(160, .18, 'sawtooth', .02); noise(.12, 'bandpass', 600, .03, .05); },
      land: () => { noise(.12, 'lowpass', 500, .12); tone(110, .1, 'sine', .06); },
      crash: () => { noise(.22, 'lowpass', 900, .16); tone(98, .2, 'square', .05); },
      fall: () => { for (let i = 0; i < 7; i++) tone(900 - i * 90, .06, 'triangle', .03, i * .05); },
      win: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, .1, 'square', .035, i * .08)),
      stamp: () => noise(.09, 'lowpass', 420, .13),
      hurry: () => tone(1500, .04, 'square', .025) };
    const snd = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](a); };

    /* ---------- 직원 그림(인물 찾기 SPOT_PAINT, 읽기만) — 1배(48×72) · 정수 이동만 ---------- */
    const HAS = typeof SPOT_PAINT !== 'undefined' && typeof SPOT !== 'undefined';
    const LOOK = HAS ? (() => { const l = SPOT.spotLook(SPOT.spotStaff(ME.ci, 0)); delete l.held; return l; })() : null;
    const SW = HAS ? SPOT_PAINT.W : 48, SH = HAS ? SPOT_PAINT.H : 72;
    const FR = new Map(); let paints = 0;
    const paint = (pose, t, expr, blink) => {
      const key = pose + t + expr + (blink ? 'b' : ''); let f = FR.get(key); if (f) return f;
      const [k, gg] = A.mk(SW, SH); if (HAS) { const d = SPOT_PAINT.paint(LOOK, { dir: 'F', walk: -1, pose, t, expr, blink: !!blink }); gg.putImageData(new ImageData(d, SW, SH), 0, 0); paints++; }
      FR.set(key, k); return k; };
    /* 표정 12종 = 자세 · 표정 조합(줄을 잡은 팔 올린 자세는 'found' 4 · 5 프레임) */
    const FACE = {
      prep: ['found', 2, 'open'], normal: ['found', 4, 'normal'], smile: ['found', 4, 'smile'], focusL: ['found', 4, 'talk'], focusR: ['found', 5, 'talk'],
      panic: ['found', 5, 'surprised'], spot: ['found', 4, 'open'], tense: ['found', 4, 'sad'], relief: ['found', 4, 'happy'], landing: ['found', 2, 'smile'],
      cheer: ['found', 0, 'happy'], fail: ['surprised', 0, 'surprised'] };
    const look = (k, blink, t) => { const f = FACE[k]; return paint(f[0], k === 'cheer' ? t % 12 : f[1], f[2], blink); };
    const PRE = Object.keys(FACE).map(k => () => look(k, false, 0)); PRE.push(() => look('normal', true)); for (let t = 1; t < 12; t++) PRE.push(() => look('cheer', false, t)); for (let t = 0; t < 4; t++) PRE.push(() => paint('wrong', t, 'sad'));
    look('normal'); look('prep');

    /* ---------- 화면 ---------- */
    const cv = h('canvas', { width: W, height: H }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const faceCv = h('canvas', { width: 40, height: 40 }), gaugeCv = h('canvas', { width: 102, height: 206, class: 'pc-gauge' }), chuteCv = h('canvas', { width: 96, height: 48, class: 'pc-chute' });
    const plq = el('div', 'pc-plq', [h('small', null, '지상까지'), h('b', null, '10층')]);
    const tmEl = el('div', 'pc-time', '0.0'), tbar = el('div', 'pc-tbar', h('i')), stEl = el('div', 'pc-st', '낙하산 준비'), evEl = el('div', 'pc-ev', [h('b', null, '이벤트 없음'), h('span', null, '바람 잔잔')]);
    const halfL = el('div', 'pc-half l'), halfR = el('div', 'pc-half r'), edgeL = el('div', 'pc-edge l'), edgeR = el('div', 'pc-edge r'), warnEl = el('div', 'pc-warn', h('b')), bub = el('div', 'pc-bub'), flashEl = el('div', 'pc-flash');
    const play = el('div', 'pc-play', [cv, halfL, halfR, edgeL, edgeR, warnEl, bub, flashEl]);
    const btnL = h('button', { class: 'pc-btn pc-px', type: 'button', tabindex: '-1' }, ['◀', h('small', null, '왼쪽')]), btnR = h('button', { class: 'pc-btn pc-px', type: 'button', tabindex: '-1' }, [h('small', null, '오른쪽'), '▶']);
    const wrap = el('div', 'pc', [
      el('div', 'pc-top', [el('div', 'pc-logo', [h('b', null, '지력상사'), h('span', null, '미니게임' + (S.practice ? ' · 연습' : ''))]),
        el('div', 'pc-mis', [h('b', null, ['🪂 낙하산 퇴근 작전', h('small', null, 'PARACHUTE OFFICE ESCAPE')]), h('span', null, '낙하산을 펼쳐 무사히 착지하라! · ← → 이동 · 화면 좌우 터치 가능 · 장애물 주의!')]),
        el('div', 'pc-tag', `10층 · ${D.DIFF[dk].name}`)]),
      el('div', 'pc-side l pc-px', [el('div', 'pc-face', [faceCv, h('div', null, [h('b', null, ME.name), `직원 ${ME.id}`])]), plq, gaugeCv]),
      play,
      el('div', 'pc-side r pc-px', [h('h5', null, '⏱ 남은 시간'), tmEl, tbar, stEl, evEl, chuteCv, h('dl', null, [h('dt', null, '장소'), h('dd', null, MAP.short), h('dt', null, '낙하산'), h('dd', null, CH.name)])]),
      el('div', 'pc-bl pc-px', [h('b', null, '착지장'), '1층 파란 매트', h('br'), '지력상사 정문 앞']),
      el('div', 'pc-bot', [btnL, el('div', 'pc-mid', [h('div', null, [h('kbd', null, '←'), h('kbd', null, 'A'), ' / ', h('kbd', null, '→'), h('kbd', null, 'D')]), h('div', null, '누르고 있는 동안 이동'), h('div', null, '화면 왼쪽 · 오른쪽 눌러도 OK')]), btnR]),
      el('div', 'pc-bl r pc-px', [h('b', null, '안전 수칙'), '노랑 띠 = 장애물', h('br'), '! 뜨면 비켜요'])]);
    root.append(wrap);
    const drawFace = k => { const q = faceCv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 40, 40); q.drawImage(k, 4, 0, 40, 40, 0, 0, 40, 40); };
    drawFace(paint('idle', 0, 'normal'));
    { const q = chuteCv.getContext('2d'); q.imageSmoothingEnabled = false; const cp = A.canopy(cui, 0, 0); q.drawImage(cp.c, 0, 16, 96, 48, 0, 0, 96, 48); }

    /* ---------- 층 게이지(10F · 8F · 6F · 4F · 2F · 지상) ---------- */
    const drawGauge = d => {
      const q = gaugeCv.getContext('2d'), R = (x, y, w, hh, col) => { q.fillStyle = col; q.fillRect(x, y, w, hh); }; q.imageSmoothingEnabled = false; q.clearRect(0, 0, 102, 206);
      const top = 8, fh = 17, bx = 34, bw = 30, pr = Math.max(0, Math.min(1, d / D.DEND)), py = top + pr * fh * 10;
      R(bx - 2, top - 2, bw + 4, fh * 10 + 4, '#1d1830');
      for (let f = 10; f >= 1; f--) { const y = top + (10 - f) * fh, done = y + fh <= py, cur = y <= py && py < y + fh;
        R(bx, y, bw, fh - 1, cur ? '#ffd34d' : done ? '#8a82a6' : '#ddd4f2'); for (let x = bx + 3; x < bx + bw - 3; x += 7) R(x, y + 4, 4, 7, cur ? '#fff3b8' : done ? '#6d658a' : '#a99ae6');
        if (f % 2 === 0) { q.font = `bold 10px "Galmuri Display", monospace`; q.textBaseline = 'middle'; q.textAlign = 'right'; q.fillStyle = cur ? '#c62828' : '#5a5075'; q.fillText(f + 'F', bx - 4, y + fh / 2); } }
      R(bx - 8, top + fh * 10 + 2, bw + 16, 8, '#4c9a4a'); q.font = `bold 10px "Galmuri Display", monospace`; q.textAlign = 'right'; q.fillStyle = '#2e7d32'; q.fillText('지상', bx - 4, top + fh * 10 + 14);
      const cp = A.canopy(cui, 0, 0), iy = Math.round(py); q.drawImage(cp.c, 0, 16, 96, 48, bx + bw + 2, iy - 12, 32, 16); q.drawImage(look('normal'), 12, 4, 24, 24, bx + bw + 6, iy, 24, 24);
    };
    drawGauge(0);

    /* ---------- 미리 그린 벽 · 옥상 · 착지장 · 옆 도시 ---------- */
    const TILE = new Map(); const tile = fl => { let k = TILE.get(fl); if (!k) { k = A.floorTile(MAP.id, fl, seed & 0xffff); TILE.set(fl, k); } return k; };
    const ROOF = A.roof(MAP.id), GROUND = A.ground(MAP.id), SIDEL = A.side(MAP.id, 11), SIDER = A.side(MAP.id, 29);
    for (let fl = 10; fl >= 8; fl--) tile(fl);
    for (let fl = 7; fl >= 1; fl--) PRE.push(() => tile(fl));

    /* ---------- 상태 ---------- */
    const st = D.newState(M, c.relax);
    let state = 'INTRO', at = 0, it = 0, wt = 0, ft = 0, cam = -60, camShake = 0, tilt = 0, tiltV = 0, sway = 0, faceK = 'prep', faceT = 0, blinkT = 2, lastFloor = 10, lastWhole = 99, acc = 0;
    let warnObs = -1, nearT = 0, reliefT = 0, lineT = 2.5, lastEv = -1, lastWarnEv = -1, wobble = 0, failObs = null, failKind = '', canopyOpen = .15, settle = 0;
    const drops = Array.from({ length: 70 }, (_, i) => ({ x: (i * 89) % W, y: (i * 53) % H, s: .8 + (i % 4) * .12 }));
    const warned = new Set(), parts = [], streaks = Array.from({ length: 16 }, (_, i) => ({ x: (i * 137) % W, y: (i * 71) % H, s: .6 + (i % 5) * .15 })), pigeons = [];
    const stepDt = 1 / 120;

    /* ---------- 말풍선(머리 옆 · 앞길을 가리지 않게 짧게) ---------- */
    let bubT = 0;
    const say = (s, sec) => { bub.textContent = s; bub.classList.add('on'); bubT = sec || 1.4; lineT = 3.2; };
    const pickL = a => a[Math.floor(Math.random() * a.length)];
    const LINES = { start: ['오늘도 칼퇴하겠습니다!', '지부장님, 먼저 내려갑니다!', '이런 퇴근은 처음인데?!'], avoid: ['실외기 조심!', '간판이 왜 이렇게 많아?!', '누가 창문을 열었어?!'],
      wind: ['잠깐! 바람이 너무 센데?!', '내 퇴근길을 방해하지 마!'], mid: { 5: '아직 다섯 층이나 남았다고?!', 2: '조금만 더 내려가면 퇴근이다!' },
      win: ['퇴근 완료!', '오늘은 야근 없습니다!', '지부장님, 내일 뵙겠습니다!'], fail: ['으악!', '내 퇴근이…!', '어어어?!'] };

    /* ---------- 입력: 누르고 있는 동안 이동 · 양쪽 함께 = 멈춤 ---------- */
    const keys = { L: false, R: false }, ptrs = new Map();
    let testU = null;
    const uNow = () => {
      if (testU != null) return testU;
      let l = keys.L, r = keys.R; for (const v of ptrs.values()) { if (v < 0) l = true; else r = true; }
      return (r ? 1 : 0) - (l ? 1 : 0); };
    const showHold = () => { const u = uNow(); halfL.classList.toggle('on', u < 0); halfR.classList.toggle('on', u > 0); btnL.classList.toggle('on', u < 0); btnR.classList.toggle('on', u > 0); };
    c.on(document, 'keydown', e => {
      const d = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : 0; if (!d) return;
      e.preventDefault(); if (!e.repeat) cov.key++; keys[d < 0 ? 'L' : 'R'] = true; showHold(); });
    c.on(document, 'keyup', e => { const d = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : 0; if (!d) return; keys[d < 0 ? 'L' : 'R'] = false; showHold(); });
    c.on(window, 'blur', () => { keys.L = keys.R = false; ptrs.clear(); showHold(); });
    const src = e => e.pointerType === 'touch' ? 'touch' : 'mouse';
    const down = (e, d) => { e.preventDefault(); cov[src(e)]++; ptrs.set(e.pointerId, d); try { e.target.setPointerCapture && e.target.setPointerCapture(e.pointerId); } catch (x) { /* 무시 */ } showHold(); };
    const upP = e => { if (ptrs.delete(e.pointerId)) showHold(); };
    c.on(play, 'pointerdown', e => { const b = play.getBoundingClientRect(); down(e, (e.clientX - b.left) / b.width < .5 ? -1 : 1); });
    c.on(play, 'pointermove', e => { if (!ptrs.has(e.pointerId)) return; const b = play.getBoundingClientRect(), d = (e.clientX - b.left) / b.width < .5 ? -1 : 1; if (ptrs.get(e.pointerId) !== d) { ptrs.set(e.pointerId, d); showHold(); } });
    c.on(btnL, 'pointerdown', e => down(e, -1)); c.on(btnR, 'pointerdown', e => down(e, 1));
    for (const t of [window, play, btnL, btnR]) { c.on(t, 'pointerup', upP); c.on(t, 'pointercancel', upP); }
    c.on(play, 'contextmenu', e => e.preventDefault());

    /* ---------- 시작: 옥상에서 뛰어내림 → 낙하산 펼침(시계 멈춤) → 조작 ---------- */
    c.pause(true);
    c.after(200, () => { if (state === 'INTRO') say(pickL(LINES.start), 1.6); });
    const startPlay = () => { state = 'PLAY'; c.pause(false); faceK = 'normal'; stEl.textContent = '하강 중'; stEl.className = 'pc-st'; };

    /* ---------- 장애물 화면 정보 ---------- */
    const scrY = y => y - cam + PY;
    const visibleObs = () => M.obs.filter(o => { const y = scrY(o.y); return y > -160 && y < H + 40; });

    /* ---------- 성공 · 실패 ---------- */
    const big = (cls, kids) => { const b = el('div', 'pc-big ' + cls + ' pop', kids); play.append(b); return b; };
    function startWin() {
      state = 'WIN'; wt = 0; c.pause(true); keys.L = keys.R = false; ptrs.clear(); showHold(); stEl.textContent = '착지 성공!'; stEl.className = 'pc-st';
      snd('land'); for (let i = 0; i < 14; i++) parts.push({ k: 'dust', x: st.x + (Math.random() * 2 - 1) * 20, y: G - 2, vx: (Math.random() * 2 - 1) * 70, vy: -30 - Math.random() * 50, life: .5 + Math.random() * .3, t: 0, s: 2 + Math.floor(Math.random() * 3) });
      c.after(900, () => { snd('win'); say(pickL(LINES.win), 1.4); for (let i = 0; i < 60; i++) parts.push({ k: 'conf', x: Math.random() * W, y: cam - PY - 20 - Math.random() * 100, vx: (Math.random() * 2 - 1) * 40, vy: 60 + Math.random() * 90, life: 3, t: 0, s: 3 + Math.floor(Math.random() * 3), c: ['#ffd34d', '#ff6b6b', '#7dff8a', '#7fd6ff', '#c58bff', '#fff'][i % 6], r: Math.random() * 6 });
        big('ok', [h('b', null, '퇴근 성공!'), h('div', null, '지력상사 1층 착지장 착지 완료!'), h('div', null, '오늘도 고생하셨습니다!')]); });
      c.after(1250, () => { snd('stamp'); play.append(el('div', 'pc-stamp', [h('small', null, '지력상사'), '퇴근 완료', h('small', null, `10층 · ${D.DIFF[dk].name}`)])); });
      c.after(2500, () => c.win());
    }
    function startFail(o) {
      state = 'FAIL'; ft = 0; failObs = o; failKind = D.OBI[o.id].kind; c.pause(true); keys.L = keys.R = false; ptrs.clear(); showHold(); bub.classList.remove('on');
      stEl.textContent = '실패…'; stEl.className = 'pc-st warn'; snd('crash'); camShake = .35; flashEl.classList.add('on'); faceK = 'fail';
      c.after(150, () => { big('ng', [h('b', null, '쿵!'), h('div', null, D.FAIL[failKind])]); say(pickL(LINES.fail), .9); });
      c.after(650, () => snd('fall'));
      c.after(1500, () => { play.querySelectorAll('.pc-big').forEach(x => x.remove()); big('ng', [h('b', null, '퇴근 실패!'), h('div', null, `${D.OBI[o.id].name} · 지상까지 ${D.leftFloors(st.d)}층 남기고 멈췄습니다`)]); });
      c.after(2300, () => c.fail(`${D.FAIL[failKind]}\n(${D.OBI[o.id].name} · 지상까지 ${D.leftFloors(st.d)}층 남음)`));
    }

    /* ---------- 한 프레임 ---------- */
    function update(dt) {
      at += dt;
      if (PRE.length) PRE.shift()();
      if (state === 'INTRO') {
        it += dt; canopyOpen = Math.min(1, Math.max(.15, (it - .35) / .45));
        if (it > .35 && !cov.snd.deploy) snd('deploy'); if (it < .05 && !cov.snd.jump) snd('jump');
        faceK = it < .7 ? 'prep' : 'normal';
        if (it >= 1.05) startPlay();
      } else if (state === 'PLAY') {
        acc += dt; const u = uNow();
        while (acc >= stepDt && state === 'PLAY') { acc -= stepDt; D.step(st, M, u, stepDt); if (st.done === 1) startWin(); else if (st.done === 2) startFail(st.hit); }
        if (state === 'PLAY') playFx(dt, u);
      } else if (state === 'WIN') { wt += dt; settle = Math.min(1, wt / .9); }
      else if (state === 'FAIL') ft += dt;
      /* 카메라: 위쪽 1/3에 캐릭터 · 땅이 가까우면 부드럽게 멈춰 착지장이 보이게 */
      const A0 = G - 160 - 120, tgt = st.d <= A0 ? st.d : A0 + 120 * (1 - Math.exp(-(st.d - A0) / 120));
      cam = state === 'INTRO' ? -60 + Math.min(1, it / .9) * 60 : tgt;
      /* 기울기 · 흔들림(그림만, 판정과 무관) */
      const tt = Math.max(-18, Math.min(18, -st.vx / D.VX * 15 - st.wind * .25 + (wobble > 0 ? Math.sin(at * 14) * 7 * wobble : 0)));
      tiltV += ((tt - tilt) * 40 - tiltV * 9) * dt; tilt += tiltV * dt; sway += dt;
      if (bubT > 0) { bubT -= dt; if (bubT <= 0) bub.classList.remove('on'); }
      if (lineT > 0) lineT -= dt; if (camShake > 0) camShake -= dt; if (wobble > 0) wobble -= dt * .7;
      blinkT -= dt; if (blinkT < -0.12) blinkT = 2 + Math.random() * 2.5;
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'dust') q.vy += 120 * dt; else if (q.k === 'star') { /* 제자리 */ } else q.r += dt * 8; if (q.t >= q.life) parts.splice(i, 1); }
      for (let i = pigeons.length - 1; i >= 0; i--) { const p = pigeons[i]; p.x += p.vx * dt; if (p.x < -60 || p.x > W + 60) pigeons.splice(i, 1); }
    }
    function playFx(dt, u) {
      /* 시간 · 층 · 상태 */
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem);
      tmEl.textContent = rem.toFixed(1); tbar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
      tmEl.classList.toggle('warn', rem <= 4); if (rem <= 4 && whole < lastWhole && whole > 0) snd('hurry'); lastWhole = whole;
      const left = D.leftFloors(st.d); if (left !== lastFloor) { lastFloor = left; plq.lastChild.textContent = left ? left + '층' : '착지!'; plq.classList.toggle('low', left <= 2); if (left > 0) snd('floor'); if (LINES.mid[left] && lineT <= 0) say(LINES.mid[left], 1.3); drawGauge(st.d); }
      else if (Math.floor(at * 4) !== Math.floor((at - dt) * 4)) drawGauge(st.d);
      /* 이벤트 예고 · 진행 */
      if (st.warn >= 0 && st.warn !== lastWarnEv) { lastWarnEv = st.warn; const e = M.events[st.warn], E = D.EV[e.type]; snd('evwarn'); const dir = e.force ? (e.force < 0 ? ' ←' : ' →') : '';
        warnEl.firstChild.textContent = `⚠ ${E.name}${dir} 주의!`; warnEl.classList.remove('on'); void warnEl.offsetWidth; warnEl.classList.add('on'); evEl.className = 'pc-ev on'; evEl.firstChild.textContent = '곧 ' + E.name; evEl.lastChild.textContent = '잠시 뒤 시작'; }
      if (st.evOn >= 0 && st.evOn !== lastEv) { lastEv = st.evOn; const e = M.events[st.evOn], E = D.EV[e.type]; cov.ev.push(e.type); warnEl.classList.remove('on');
        evEl.className = 'pc-ev act'; evEl.firstChild.textContent = E.name; evEl.lastChild.textContent = e.force ? `바람 ${Math.abs(e.force)} · ${e.force < 0 ? '왼쪽' : '오른쪽'}으로` : e.fall ? (e.fall < 1 ? '조금 천천히 떨어짐' : '조금 빨리 떨어짐') : e.acc ? '조작이 부드러워짐' : '조심!';
        if (e.force) { snd('gust'); if (lineT <= 0) say(pickL(LINES.wind), 1.3); } else if (e.fall) snd('updraft'); else if (e.type === 'pigeons') { snd('coo'); for (let k = 0; k < 6; k++) pigeons.push({ x: -40 - k * 22, y: 40 + (k % 3) * 14 + Math.random() * 30, vx: 160 + k * 6 }); }
        else if (e.type === 'window' || e.type === 'gondola') snd('creak'); else if (e.type === 'wobble') { wobble = 1; snd('flap'); } else if (e.type === 'tail') snd('flap'); }
      if (st.evOn < 0 && lastEv >= 0 && st.warn < 0) { lastEv = -1; evEl.className = 'pc-ev'; evEl.firstChild.textContent = '이벤트 없음'; evEl.lastChild.textContent = '바람 잔잔'; }
      /* 가까운 장애물 경고(노란 ! · 가장자리 빛 · 긴장한 표정 · 짧은 삐) */
      let near = null, nearD = 1e9;
      for (let i = 0; i < M.obs.length; i++) { const o = M.obs[i], r = D.hitOf(D.rectAt(o, st.t, st.evT)), dy = r[1] - (st.d + D.PB), dyTop = st.d + D.PT - (r[1] + r[3]);
        if (dyTop > 0 || dy > 150) continue; const gap = Math.max(r[0] - (st.x + 27), (st.x - 27) - (r[0] + r[2]));
        if (gap < 34 && dy < nearD) { near = { i, o, r, gap, dy }; nearD = dy; } }
      if (near) { if (!warned.has(near.i)) { warned.add(near.i); cov.warnObs++; snd('warn'); if (lineT <= 0 && Math.random() < .5) { const k = D.OBI[near.o.id].kind; say(k === 'ac' ? LINES.avoid[0] : k === 'sign' ? LINES.avoid[1] : near.o.id === 'window' ? LINES.avoid[2] : pickL(LINES.avoid), 1.1); } }
        if (near.gap < 8 && near.dy < 70) { nearT += dt; if (nearT > .25) { nearT = 0; snd('near'); } } warnObs = near.i; reliefT = 0; }
      else { if (warnObs >= 0) reliefT = .7; warnObs = -1; }
      const side = near ? (near.r[0] + near.r[2] / 2 < st.x ? 'l' : 'r') : '';
      edgeL.classList.toggle('on', side === 'l' && near.dy < 100); edgeR.classList.toggle('on', side === 'r' && near.dy < 100);
      /* 표정 */
      faceK = st.wind && Math.abs(st.wind) >= 8 ? 'panic' : near && near.gap < 8 && near.dy < 70 ? 'tense' : near ? 'spot' : reliefT > 0 ? 'relief' : st.d > D.DEND - 150 ? 'landing' : u < 0 ? 'focusL' : u > 0 ? 'focusR' : 'normal';
      if (reliefT > 0) reliefT -= dt;
      if (u && Math.random() < dt * 2) snd('steer');
      const sts = rem <= 4 ? '서둘러!' : st.evOn >= 0 ? D.EV[M.events[st.evOn].type].name : near ? '장애물 주의!' : st.d > D.DEND - 220 ? '착지 준비' : '하강 중';
      if (stEl.textContent !== sts) { stEl.textContent = sts; stEl.className = 'pc-st' + (rem <= 4 || near ? ' warn' : st.evOn >= 0 ? ' run' : ''); }
    }

    /* ---------- 그리기 ---------- */
    const R = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, hh); };
    const line = (x0, y0, x1, y1, col) => { g.fillStyle = col; x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); };
    function draw() {
      const sh = camShake > 0 ? Math.round(Math.sin(at * 80) * 3 * camShake / .35) : 0;
      g.save(); g.translate(sh, 0);
      /* 옆 도시(느린 시차) · 하늘 */
      const py = Math.floor(cam * .3) % 600;
      for (const [k, x] of [[SIDEL, 0], [SIDER, 540]]) { g.drawImage(k, x, -((py + 600) % 600)); g.drawImage(k, x, 600 - ((py + 600) % 600)); }
      for (const p of pigeons) { const f = Math.floor(at * 10 + p.x) % 2; R(p.x, p.y + 2, 9, 4, '#2a2430'); R(p.x + 1, p.y + 3, 7, 2, '#9aa0ae'); R(p.x + 2, f ? p.y : p.y + 5, 5, 2, '#c4c9d4'); }
      /* 건물 벽(층마다) · 옥상 · 착지장 */
      const top = scrY(D.TOP);
      if (top > -110) { const sk = A.PAL[MAP.id].sky, bh = Math.ceil((top - 100) / sk.length) + 1; if (top > 100) sk.forEach((col, i) => R(60, i * bh, 480, bh + 1, col)); g.drawImage(ROOF, 60, Math.round(top - 110)); }
      for (let i = 0; i < D.NF; i++) { const y = Math.round(top + i * D.FH); if (y > H || y + D.FH < 0) continue; g.drawImage(tile(D.NF - i), 60, y); }
      const gy = Math.round(scrY(G) - 104); if (gy < H) { g.drawImage(GROUND, 0, gy); if (gy + 200 < H) R(0, gy + 200, W, H - gy - 200, '#4c9a4a'); }
      /* 장애물(그림자 · 안전띠는 진짜 장애물만) */
      for (const o of visibleObs()) { const r = D.rectAt(o, st.t, st.evT); D.OBI[o.id].puff && Math.floor(at * 3) % 2 && R(r[0] + 6, scrY(r[1]) + r[3], 3, 4 + Math.floor(at * 6) % 4, 'rgba(255,255,255,.35)'); A.drawObs(g, o, r, at, r[4], 0, cam - PY); }
      /* 경고 ! (가까운 장애물 · 움직이기 직전 장애물) */
      if (state === 'PLAY') for (const o of visibleObs()) { const r = D.rectAt(o, st.t, st.evT), i = M.obs.indexOf(o); if (i === warnObs || r[4]) A.bang(g, Math.round(r[0] + r[2] / 2), Math.round(scrY(r[1]) - 12), at); }
      /* 비(비 오는 저녁 지도만) */
      if (MAP.id === 'rain') { g.fillStyle = 'rgba(190,210,255,.38)'; for (const s of drops) { const x = ((s.x + at * (40 + st.wind)) % W + W) % W, y = ((s.y + at * 420 * s.s) % H + H) % H; g.fillRect(Math.round(x), Math.round(y), 1, 6 + Math.round(s.s * 4)); } }
      /* 바람 줄 */
      if (st.wind && state === 'PLAY') { g.fillStyle = 'rgba(255,255,255,.55)'; for (const s of streaks) { const x = ((s.x + at * 260 * Math.sign(st.wind) * s.s) % W + W) % W, y = ((s.y - at * 40) % H + H) % H; g.fillRect(Math.round(x), Math.round(y), 18 + Math.round(s.s * 10), 1); } }
      if (st.fallMul < 1 && state === 'PLAY') { g.fillStyle = 'rgba(200,240,255,.45)'; for (const s of streaks) { const y = ((s.y - at * 160 * s.s) % H + H) % H; g.fillRect(Math.round(s.x), Math.round(y), 1, 10); } }
      if (st.fallMul > 1 && state === 'PLAY') { g.fillStyle = 'rgba(200,220,255,.4)'; for (const s of streaks) { const y = ((s.y + at * 220 * s.s) % H + H) % H; g.fillRect(Math.round(s.x), Math.round(y), 1, 12); } }
      drawPlayer();
      /* 먼지 · 색종이 */
      for (const q of parts) { const a = Math.max(0, 1 - q.t / q.life), y = scrY(q.y); if (q.k === 'dust') { g.globalAlpha = a; R(q.x, y, q.s, q.s, '#e8e0c8'); g.globalAlpha = 1; } else if (q.k === 'conf') R(q.x, q.y - cam + PY, q.s, Math.max(1, Math.round(q.s * Math.abs(Math.cos(q.r)))), q.c); }
      g.restore();
      /* 말풍선: 머리 옆(진행 방향 반대쪽) */
      if (bub.classList.contains('on')) { const sx = Math.round(st.x), sy = Math.round(scrY(st.d)), right = sx < W / 2; bub.className = 'pc-bub on ' + (right ? 'rt' : 'lt');
        const bx = right ? sx + 32 : sx - 32 - bub.offsetWidth; bub.style.transform = `translate(${Math.max(4, Math.min(W - bub.offsetWidth - 4, bx))}px,${Math.max(4, Math.min(H - 30, sy - 40))}px)`; }
    }
    function drawPlayer() {
      let x = Math.round(st.x), y = Math.round(scrY(st.d)), kImg, cOpen = canopyOpen, cdx = 0, cdy = 0, tiltQ = Math.round(tilt / 3) * 3, wave = Math.floor(at * (4 + (wobble > 0 ? 6 : 0))) % 4;
      if (state === 'INTRO') { y += Math.round(-30 * Math.max(0, 1 - it / .4)); kImg = look(faceK, false); }
      else if (state === 'WIN') {
        /* 착지: 무릎 굽힘 → 먼지 → 낙하산이 옆으로 내려앉음 → 끈 풀기 → 환호 */
        const kn = wt < .25 ? 2 : 0; y += kn; tiltQ = 0;
        kImg = wt < .3 ? paint('happy', 0, 'smile') : wt < .9 ? paint('happy', Math.floor(wt * 8) % 4, 'smile') : look('cheer', false, Math.floor((wt - .9) * 12));
        const u = Math.min(1, wt / .35); cdx = Math.round(u * 30); cdy = Math.round(u * 34); tiltQ = Math.round(u * 8) * 3; cOpen = 1 - u * .3; wave = 0;
      } else if (state === 'FAIL') {
        kImg = ft < .6 ? look('fail', false) : paint('wrong', Math.floor(ft * 6) % 4, 'sad'); x += Math.round(Math.sin(ft * 40) * 2 * Math.max(0, .6 - ft) / .6); wave = Math.floor(ft * 20) % 4;
      } else kImg = look(faceK, blinkT < 0 && faceK === 'normal');
      /* 덮개(기울기는 픽셀로 바로 그림) · 줄 4가닥 · 사람(정수 이동만) */
      const cp = A.canopy(cui, tiltQ, wave, Math.round(cOpen * 10) / 10), heaped = state === 'WIN' && wt >= .35;
      const lag = state === 'PLAY' ? Math.round(-st.vx * .04) : 0, ox = x - cp.cx + lag + cdx, oy = y - 66 - cp.cy + cdy + (state === 'PLAY' ? Math.round(Math.sin(sway * 2.2) * 1) : 0);
      g.fillStyle = 'rgba(10,6,20,.22)'; if (state !== 'WIN') g.fillRect(x - 10, y + 40, 20, 3);
      const hy = y - 11, hl = x - 13, hr = x + 13;
      if (heaped) { const hx = x + 14, hY = y + 36 - 16; if (wt < 1.1) { line(hx + 4, hY + 10, hr, hy, '#1d1830'); line(hx + 10, hY + 8, hl, hy, '#3a3448'); } g.drawImage(A.heap(cui), hx, hY); }
      else { cp.pts.forEach((p, i) => line(ox + p[0], oy + p[1], i < 2 ? hl : hr, hy, i % 3 ? '#3a3448' : '#1d1830')); g.drawImage(cp.c, ox, oy); }
      g.drawImage(kImg, x - 24, y - 36);
      if (state === 'FAIL') { for (let k = 0; k < 4; k++) { const a = at * 7 + k * 1.57; A.star(g, Math.round(x + Math.cos(a) * 20), Math.round(y - 44 + Math.sin(a) * 6), k % 2 ? '#ffd34d' : '#fff1a8'); } }
    }

    /* ---------- 자동 조종(검사 전용: 데이터 쪽 봇과 같은 규칙, 반응 0) ---------- */
    if (TST && TST.auto) c.frame(() => { if (state !== 'PLAY') return; const tgt = D.pathAt(M.path.cx, Math.min(st.d + 34, D.DEND)), e = tgt - st.x; testU = Math.abs(e) < 5 ? 0 : Math.sign(e) * (Math.abs(e) < 18 ? .5 : 1); });
    c.frame(dt => { update(dt); draw(); });

    const info = () => ({ state, dk, seed, map: MAP.id, mapName: MAP.name, char: ME.name, charId: ME.id, chute: CH.id, chuteName: CH.name, d: Math.round(st.d), x: Math.round(st.x), vx: Math.round(st.vx), t: +st.t.toFixed(2), done: st.done,
      hit: st.hit && st.hit.id, kind: failKind, left: D.leftFloors(st.d), obs: M.obs.length, events: M.events.map(e => e.type), tries: M.tries, fallback: !!M.fallback, pats: M.path.pats.slice(), genMs: +genMs.toFixed(1), paints, pre: PRE.length, cov: JSON.parse(JSON.stringify(cov)), limit: c.limit, face: faceK, has: HAS, cam: Math.round(cam) });
    window.__toegun = window.__toegun || {};
    window.__toegun.para = { st: info, setU: u => { testU = u; }, M: () => ({ obs: M.obs.map(o => Object.assign({}, o)), events: M.events.slice(), pats: M.path.pats.slice() }),
      /* 화면 확인용: 지금 보이는 장애물의 화면 상자(판정에는 쓰지 않음) */
      view: () => ({ player: { x: Math.round(st.x), y: Math.round(scrY(st.d)) }, obs: visibleObs().map(o => { const r = D.rectAt(o, st.t, st.evT); return { id: o.id, x: Math.round(r[0]), y: Math.round(scrY(r[1])), w: Math.round(r[2]), h: Math.round(r[3]) }; }) }) };
    c.cleanup(() => { window.__paraLast = info(); if (window.__toegun && window.__toegun.para) delete window.__toegun.para; });
  } });
