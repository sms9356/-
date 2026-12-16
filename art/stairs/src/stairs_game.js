/* ==== 퇴근길 비상계단(stairs) v7.0 리마스터 — OFFICE STAIR RUSH · 판정은 ST_DATA 데이터(화면 아님) ==== */
const ST_BAG = { map: [], lastMap: -1, ch: [], lastCh: -1 };
add({ id: 'stairs', name: '퇴근길 비상계단', cmd: '엘리베이터 점검 중! 계단으로 퇴근하라!', hint: '다음 계단이 왼쪽이면 ← · A, 오른쪽이면 → · D (화면 좌우 클릭 · 아래 버튼도 가능) · 틀리면 굴러떨어짐', boss: '엘리베이터 점검 중이라네. 계단으로 가게.', time: 13, lv: 2, icon: '🧗',
  setup(root, c) {
    /* v7.0: 규칙(12층 · 28계단 · 완화 20 · 13초 · 틀리면 실패)은 그대로. 배경 5종 · 계단 10종 · 직원 9명(지피티 = 지부장이라 제외) 중 한 명.
       캐릭터는 인물 찾기 직원 그림(SPOT_PAINT, 읽기만)을 1배(48×72)로 — 예전(8×12 ×4 = 48px 높이)의 1.5배. */
    if (!document.getElementById('sr-css')) document.head.append(h('style', { id: 'sr-css' }, STAIRS_CSS));
    const D = ST_DATA, A = ST_ART, R = A.R, TST = window.__stairsTest || null;
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax), N = c.relax ? D.N_RELAX : D.N_BASIC;
    const seed = TST && TST.seed != null ? TST.seed : (Math.random() * 4294967296) >>> 0;
    const mi = TST && TST.map != null ? TST.map : D.bagNext(ST_BAG.map, 5, ST_BAG.lastMap, Math.random); ST_BAG.lastMap = mi;
    const chi = TST && TST.char != null ? TST.char : D.bagNext(ST_BAG.ch, 9, ST_BAG.lastCh, Math.random); ST_BAG.lastCh = chi;
    const P = D.generate(seed, dk, N, mi), MAP = D.MAPS[mi], ME = D.STAFF[chi], CT = D.control(P), BG = A.bg(MAP.id);
    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { key: 0, mouse: 0, touch: 0, test: 0, snd: {} };

    /* ---------- 소리(음소거 연동, 공통 배경음은 그대로) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate; nb = actx.createBuffer(1, n, n); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl).connect(gg).connect(out()); s.start(t0); s.stop(t0 + sec + .02); } catch (e) {} };
    const SND = {
      step: k => tone(k % 2 ? 660 : 560, .035, 'square', .03),
      turn: () => { tone(880, .03, 'square', .025); tone(1180, .04, 'square', .02, .03); },
      land: () => noise(.035, 'lowpass', 700, .05),
      combo: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .07, 'square', .03, i * .05)),
      floor: () => { tone(1046, .07, 'triangle', .04); tone(784, .11, 'triangle', .04, .08); },
      wrong: () => { tone(196, .12, 'square', .05); tone(147, .2, 'square', .05, .1); },
      fall: () => { for (let i = 0; i < 9; i++) tone(980 - i * 90, .06, 'triangle', .035, i * .055); },
      thud: () => { noise(.14, 'lowpass', 280, .16); tone(78, .14, 'sine', .08); },
      door: () => { noise(.28, 'bandpass', 900, .05); tone(523, .06, 'square', .025, .24); },
      beep: () => { tone(1568, .06, 'square', .035); tone(2093, .09, 'square', .035, .08); },
      win: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, .1, 'square', .035, i * .08)),
      stamp: () => noise(.09, 'lowpass', 420, .13),
      hurry: () => tone(1500, .04, 'square', .025) };
    const snd = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](a); };

    /* ---------- 직원 그림(인물 찾기 SPOT_PAINT, 읽기만) — 처음 쓰일 그림만 바로, 나머지는 프레임마다 한 장씩 ---------- */
    const HAS = typeof SPOT_PAINT !== 'undefined' && typeof SPOT !== 'undefined';
    const LOOK = HAS ? (() => { const l = SPOT.spotLook(SPOT.spotStaff(ME.ci, 0)); delete l.held; return l; })() : null;
    const SW = HAS ? SPOT_PAINT.W : 48, SH = HAS ? SPOT_PAINT.H : 72, EX = ME.expr || 'normal';
    const FR = new Map(); let paints = 0;
    const paint = (dir, walk, pose, t, expr, blink) => {
      const key = dir + walk + pose + t + expr + (blink ? 'b' : ''); let f = FR.get(key); if (f) return f;
      const [k, gg] = A.mk(SW, SH); if (HAS) { const d = SPOT_PAINT.paint(LOOK, { dir, walk, pose, t, expr, blink: !!blink }); gg.putImageData(new ImageData(d, SW, SH), 0, 0); paints++; }
      FR.set(key, k); return k; };
    const RUN = i => paint('L', i, ME.pose || 'walk', 0, EX), SIDE = () => paint('L', -1, ME.pose || 'idle', 0, EX);
    const FRONT = (t, b) => paint('F', -1, ME.pose || 'idle', t % 4, EX, b), SURP = s => paint(s ? 'L' : 'F', -1, 'surprised', 0, 'surprised');
    const CHEER = t => paint('F', -1, 'found', t % 12, 'normal'), HAPPY = t => paint('F', -1, 'happy', t % 4, 'smile'), SAD = t => paint('F', -1, 'wrong', t % 8, 'sad');
    for (let i = 0; i < 8; i++) RUN(i); SIDE(); FRONT(0); FRONT(0, 1);
    const PRE = [() => SURP(0), () => SURP(1), () => FRONT(1), () => FRONT(2), () => FRONT(3)];
    for (const t of [0, 2, 3, 4, 5, 6, 8, 10]) PRE.push(() => CHEER(t)); for (const t of [0, 1, 2, 3]) PRE.push(() => HAPPY(t)); for (const t of [0, 1, 2, 3, 4, 5]) PRE.push(() => SAD(t)); if (ME.spin) PRE.unshift(() => paint('B', -1, 'idle', 0, EX));

    /* ---------- 화면 ---------- */
    const W = 600, HH = 414, DX = 40, DY = 26, CX = 300, FEET = 150;
    const cv = h('canvas', { width: W, height: HH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const faceCv = h('canvas', { width: 40, height: 40 }), gaugeCv = h('canvas', { width: 102, height: 236 }), exitCv = h('canvas', { width: 96, height: 40 });
    const flEl = h('b', null, '12F'), fstEl = el('div', 'sr-fst', D.FLOOR_TXT(12)), remEl = h('b', null, String(N)), tmEl = el('div', 'sr-time', '13.0'), tbar = el('div', 'sr-tbar', h('i'));
    const cbEl = el('div', 'sr-cb', [h('small', null, 'COMBO'), h('b', null, '0')]), stEl = el('div', 'sr-st', '출발 대기');
    const halfL = el('div', 'sr-half l'), halfR = el('div', 'sr-half r'), comboEl = el('div', 'sr-combo'), bub = el('div', 'sr-bub'), flashEl = el('div', 'sr-flash');
    const play = el('div', 'sr-play', [cv, halfL, halfR, comboEl, bub, flashEl]);
    const btnL = h('button', { class: 'sr-btn sr-px', type: 'button', tabindex: '-1' }, ['◀', h('small', null, '왼쪽')]), btnR = h('button', { class: 'sr-btn sr-px', type: 'button', tabindex: '-1' }, [h('small', null, '오른쪽'), '▶']);
    const wrap = el('div', 'sr', [
      el('div', 'sr-top', [el('div', 'sr-logo', [h('b', null, '지력상사'), h('span', null, '미니게임' + (S.practice ? ' · 연습' : ''))]),
        el('div', 'sr-mis', [h('b', null, ['퇴근길 비상계단', h('small', null, 'OFFICE STAIR RUSH')]), h('span', null, '엘리베이터 점검 중! 계단으로 퇴근하라! · 다음 계단의 방향에 맞춰 ← 또는 → 버튼을 누르세요!')]),
        el('div', 'sr-tag', `${N}계단 · ${D.DIFF[dk].name}`)]),
      el('div', 'sr-side l sr-px', [el('div', 'sr-face', [faceCv, h('div', null, [h('b', null, ME.name), `직원 ${ME.id}`])]), h('h5', null, '🏢 현재 층'), el('div', 'sr-fl', [flEl, h('span', null, '→ 1F')]), fstEl, gaugeCv, el('div', 'sr-rem', ['남은 계단', remEl])]),
      play,
      el('div', 'sr-side r sr-px', [h('h5', null, '⏱ 남은 시간'), tmEl, tbar, cbEl, exitCv, stEl, h('dl', null, [h('dt', null, '장소'), h('dd', null, MAP.short), h('dt', null, '난이도'), h('dd', null, D.DIFF[dk].name)])]),
      el('div', 'sr-bot', [btnL, el('div', 'sr-mid', [h('div', null, [h('kbd', null, '←'), h('kbd', null, 'A'), ' / ', h('kbd', null, '→'), h('kbd', null, 'D')]), h('div', null, '화면 왼쪽 · 오른쪽 눌러도 OK')]), btnR])]);
    root.append(wrap);
    /* 비상구 표지 · 얼굴 */
    { const q = exitCv.getContext('2d'); q.imageSmoothingEnabled = false; R(q, 0, 0, 96, 40, '#0e5f2c'); R(q, 2, 2, 92, 36, '#17a34a'); q.save(); q.scale(2, 2); A.exitPic(q, 2, 6, 1); q.restore(); q.fillStyle = '#e9fff1'; q.font = `bold 13px ${A.FNT}`; q.textBaseline = 'top'; q.fillText('비상구', 38, 6); q.font = `9px ${A.FNT}`; q.fillText('EXIT · 1F', 40, 23); }
    const drawFace = () => { const q = faceCv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 40, 40); q.drawImage(FRONT(0), 4, 0, 40, 40, 0, 0, 40, 40); };
    drawFace();

    /* ---------- 층 게이지(세로 건물) ---------- */
    let floor = 12, landed = 0, combo = 0;
    const drawGauge = () => {
      const q = gaugeCv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 102, 236);
      const top = 16, fh = 17, bx = 30, bw = 36;
      R(q, bx + 14, 2, 2, 12, '#5a6075'); R(q, bx + 16, 2, 9, 6, '#e53935');
      R(q, bx - 2, top - 2, bw + 4, fh * 12 + 4, '#1d2233');
      for (let f = 12; f >= 1; f--) { const y = top + (12 - f) * fh, cur = f === floor, done = f > floor;
        R(q, bx, y, bw, fh - 1, cur ? '#ffd54a' : done ? '#8a92a6' : '#d9e2f2'); for (let x = bx + 3; x < bx + bw - 3; x += 7) R(q, x, y + 4, 4, 7, cur ? '#fff3b8' : done ? '#6d758a' : '#9fb6e6');
        q.font = `bold 10px ${A.FNT}`; q.textBaseline = 'middle'; q.textAlign = 'right'; q.fillStyle = cur ? '#c62828' : '#5a6075'; q.fillText(f + 'F', bx - 4, y + fh / 2); }
      R(q, bx + 12, top + fh * 12 - 11, 12, 10, '#17a34a');
      const fy = top + (12 - floor) * fh; q.drawImage(FRONT(0), 12, 6, 24, 24, bx + bw + 6, fy - 4, 24, 24); R(q, bx + bw + 2, fy + 6, 4, 4, '#c62828');
    };
    drawGauge();

    /* ---------- 상태 ---------- */
    let state = 'PLAY', started = false, at = 0, face = 0, turnT = 0, landT = 0, idleT = 0, lastWhole = 99, camX = 0, camY = 0, li = 0, flick = 0;
    let wt = 0, ft = 0, wrongD = 0, failAt = 0, doorOpen = 0, lit = false, fall = null, charScr = { x: CX, y: FEET };
    const parts = [], trail = [];
    const stepW = i => ({ x: P.steps[i].x * DX, y: i * DY });
    const FX = Array.from({ length: 14 }, (_, i) => ({ x: (i * 97) % W, y: (i * 61) % HH, s: .6 + (i % 5) * .2, p: i * .7 }));
    /* 출구 문: 마지막 계단에서 마지막 방향 쪽(화면 밖이면 반대쪽) */
    /* 출구 문: 1층 지면 위, 마지막 계단(넓은 판) 옆. 바깥쪽에 칸이 모자라면 안쪽으로 */
    const xF = P.steps[N].x; let doorS = Math.abs(xF) >= 3 ? -Math.sign(xF) : P.dirs[N - 1];
    const doorX = xF * DX + doorS * 104, termX = doorX - doorS * 38;

    /* ---------- 말풍선 ---------- */
    let bubT = 0;
    const say = (s, sec) => { bub.textContent = s; bub.classList.add('on'); bubT = sec || 1.3; };
    const LINES = { start: [ME.line, '엘리베이터 점검이라니…', '계단으로 칼퇴 간다!', '12층… 할 수 있어!'],
      floor: { 9: '벌써 9층!', 6: '절반 왔다!', 3: '조금만 더!', 2: '1층이 보인다!' },
      combo: ['몸이 가볍다!', '이 속도면 칼퇴!', '리듬 탔어!', '다리가 후들후들…'],
      win: ['퇴근이다!', '내일 봬요~!', '오늘도 수고했어!'], fail: ['으악!', '어어어?!', '발이 미끄러졌어!'] };
    const pickL = a => a[Math.floor(Math.random() * a.length)];
    c.after(250, () => { if (state === 'PLAY' && !started) say(ME.line, 1.8); });

    /* ---------- 입력: 한 번 = 한 칸 · 반복 무시 · 키와 클릭 중복 하나로 · 버퍼 1개(ST_DATA.control) ---------- */
    const flashBtn = d => { const b = d < 0 ? btnL : btnR, hf = d < 0 ? halfL : halfR; b.classList.add('on'); hf.classList.add('on'); c.after(90, () => { b.classList.remove('on'); hf.classList.remove('on'); }); };
    function press(d, src, rep) {
      if (state !== 'PLAY') return 'ended';
      const r = CT.press(d, src, performance.now(), rep);
      if (r !== 'repeat' && r !== 'dedup') { cov[src] = (cov[src] || 0) + 1; flashBtn(d); }
      if (!started && (r === 'step' || r === 'fail')) { started = true; bub.classList.remove('on'); }
      consume(); return r;
    }
    const src = e => e.pointerType === 'touch' ? 'touch' : 'mouse';
    c.on(play, 'pointerdown', e => { e.preventDefault(); const b = play.getBoundingClientRect(); press((e.clientX - b.left) / b.width < .5 ? -1 : 1, src(e)); });
    c.on(btnL, 'pointerdown', e => { e.preventDefault(); press(-1, src(e)); });
    c.on(btnR, 'pointerdown', e => { e.preventDefault(); press(1, src(e)); });
    c.on(document, 'keydown', e => {
      const d = e.code === 'ArrowLeft' || e.code === 'KeyA' ? -1 : e.code === 'ArrowRight' || e.code === 'KeyD' ? 1 : 0; if (!d) return;
      e.preventDefault(); press(d, 'key', e.repeat);
    });

    /* ---------- 데이터 → 연출(로그를 읽음) ---------- */
    function consume() {
      while (li < CT.log.length) {
        const e = CT.log[li++];
        if (e[0] === 'step') { snd('step', e[1]); if (e[2] !== face) { if (face) { turnT = ME.spin ? .16 : .1; snd('turn'); } face = e[2]; } idleT = 0; }
        else if (e[0] === 'land') onLand(e[1]);
        else if (e[0] === 'fail') startFail(e[2]);
      }
    }
    function puff(x, y, n, sp) { for (let i = 0; i < n; i++) parts.push({ k: 'dust', x: x + (Math.random() * 2 - 1) * 14, y: y - 2, vx: (Math.random() * 2 - 1) * (40 + sp), vy: -20 - Math.random() * 40, life: .35 + Math.random() * .15, t: 0, s: 2 + Math.floor(Math.random() * 3) }); }
    function onLand(i) {
      landed = i; combo = i; P.steps[i].visited = true; landT = .1; idleT = 0; snd('land');
      const w = stepW(i); puff(CX + w.x - camX, FEET + w.y - camY, 3 + (combo >= 10 ? 2 : 0) + (combo >= 20 ? 3 : 0), combo >= 15 ? 60 : 0);
      remEl.textContent = String(N - i); cbEl.lastChild.textContent = String(combo);
      const f = P.steps[i].floor; if (f !== floor) { floor = f; flEl.textContent = f + 'F'; fstEl.textContent = D.FLOOR_TXT(f); drawGauge(); if (i < N) { snd('floor'); if (LINES.floor[f]) say(LINES.floor[f], 1.1); } }
      const ct = i === N ? D.COMBO[28] : D.COMBO[i] && i !== 28 ? D.COMBO[i] : null;
      if (ct) { comboEl.innerHTML = ''; comboEl.append(h('small', null, `${i} COMBO`), ct); comboEl.classList.remove('on'); void comboEl.offsetWidth; comboEl.classList.add('on'); cbEl.classList.remove('pop'); void cbEl.offsetWidth; cbEl.classList.add('pop'); snd('combo'); if (i === 5 || i === 15) say(pickL(LINES.combo), 1); }
      if (i >= N) startWin();
    }

    /* ---------- 성공 · 실패 ---------- */
    const big = (cls, kids) => { const b = el('div', 'sr-big ' + cls + ' pop', kids); play.append(b); return b; };
    function startWin() {
      if (state !== 'PLAY') return; state = 'WIN'; wt = 0; c.pause(true); stEl.textContent = '퇴근 성공!'; stEl.className = 'sr-st';
      c.after(150, () => snd('door'));
      c.after(700, () => { lit = true; snd('beep'); say('삑! 퇴근 등록', .8); });
      c.after(950, () => { snd('win'); for (let i = 0; i < 70; i++) parts.push({ k: 'conf', x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() * 2 - 1) * 40, vy: 60 + Math.random() * 90, life: 3, t: 0, s: 3 + Math.floor(Math.random() * 3), c: ['#ffd54a', '#ff6b6b', '#7dff8a', '#7fd6ff', '#c58bff', '#fff'][i % 6], r: Math.random() * 6 });
        big('ok', [h('b', null, '퇴근 성공!'), h('div', null, '지력상사 정상 퇴근 완료!'), h('div', null, '오늘도 고생하셨습니다!')]); say(pickL(LINES.win), 1.2); });
      c.after(1200, () => { snd('stamp'); play.append(el('div', 'sr-stamp', [h('small', null, '지력상사'), '퇴근 완료', h('small', null, `${N}계단 · 1F`)])); });
      c.after(2500, () => c.win());
    }
    function startFail(d) {
      if (state !== 'PLAY') return; state = 'FAIL'; ft = 0; wrongD = d; failAt = landed; face = d; c.pause(true); bub.classList.remove('on');
      stEl.textContent = '실패…'; stEl.className = 'sr-st warn'; snd('wrong');
      c.after(160, () => { flashEl.classList.add('on'); big('ng', [h('b', null, '앗! 방향을 잘못 눌렀습니다!')]); say(pickL(LINES.fail), .9); });
      c.after(560, () => snd('fall'));
      c.after(1150, () => snd('thud'));
      c.after(1350, () => { play.querySelectorAll('.sr-big').forEach(x => x.remove()); big('ng', [h('b', null, '퇴근 실패!'), h('div', null, `${N - failAt}계단을 남기고 굴렀습니다…`)]);
        const k = h('canvas', { width: SW, height: SH }); play.append(el('div', 'sr-card', [k, h('div', null, [h('b', null, `${ME.name}: "오늘도 야근인가…"`), `${floor}층에서 ${d < 0 ? '왼쪽' : '오른쪽'}으로 발을 헛디뎠습니다.`])])); sadCv = k; });
      c.after(2300, () => c.fail(`계단이 없는 쪽으로 발을 디뎠습니다.\n${N - failAt}계단을 남기고 굴렀습니다.`));
    }
    let sadCv = null;

    /* ---------- 그리기 ---------- */
    const spr = (k, x, y, o) => {
      /* 도트가 일그러지지 않게: 배율 · 작은 각도 회전 없이 정수 픽셀 이동과 좌우 뒤집기만(추락 회전은 90° 단위) */
      o = o || {}; g.save(); g.translate(Math.round(x), Math.round(y) + (o.dy || 0)); if (o.a != null) g.globalAlpha = o.a;
      const q = o.rot ? ((Math.round(o.rot / (Math.PI / 2)) % 4) + 4) % 4 : 0; if (q) { g.translate(0, -35); g.rotate(q * Math.PI / 2); g.translate(0, 35); }
      if (o.flip) g.scale(-1, 1); g.drawImage(k, -24, -71);
      if (o.badge != null) { const bx = -9 + o.badge; R(g, -6, -38, 1, 1, '#2d4f9e'); R(g, bx + 1, -37, 1, 3, '#2d4f9e'); R(g, bx - 1, -34, 5, 6, '#1d2233'); R(g, bx, -33, 3, 4, '#fdfdf8'); R(g, bx, -33, 3, 1, '#3a6fd8'); }
      g.restore(); };
    const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    /* 캐릭터 위치 · 그림(데이터 상태에서 계산) */
    function charPose() {
      if (state === 'FAIL') {
        const w = stepW(failAt); let x = w.x, y = w.y, k, o = {};
        if (ft < .16) { const u = ft / .16; x += wrongD * DX * .5 * u; y -= 6 * Math.sin(u * Math.PI); k = SURP(1); o = { flip: wrongD > 0 }; }
        else if (ft < .56) { x += wrongD * DX * .5; const sh = Math.round(Math.sin(at * 60) * 2); x += sh; k = Math.floor(at * 14) % 2 ? SURP(0) : SURP(1); o = { flip: Math.floor(at * 7) % 2 === 0 }; }
        else { if (!fall) fall = { x: x + wrongD * DX * .5, y, vx: wrongD * 70, vy: -170, r: 0 }; x = fall.x; y = fall.y; k = SURP(0); o = { rot: fall.r }; }
        return { x, y, k, o };
      }
      if (state === 'WIN') {
        const w = stepW(N); let x = w.x, y = w.y, k = FRONT(0), o = {};
        doorOpen = Math.max(0, Math.min(1, (wt - .15) / .35));
        if (wt < .15) { k = RUN(0); o = { flip: face > 0, dy: 1 }; }
        else if (wt < .7) { const u = Math.min(1, (wt - .2) / .5); x = w.x + (termX - 10 * Math.sign(termX - w.x) - w.x) * Math.max(0, u); k = wt < .2 ? SIDE() : RUN(Math.floor(at * 16) % 8); o = { flip: termX > w.x, badge: Math.round(Math.sin(at * 30) * 2) }; }
        else if (wt < .9) { x = termX - 10 * Math.sign(termX - w.x); k = SIDE(); o = { flip: termX > w.x, badge: 3 * (termX > w.x ? -1 : 1) }; }
        else if (wt < 1.9) { x = termX - 10 * Math.sign(termX - w.x); const t = Math.floor((wt - .9) * 14); k = t < 12 ? CHEER(t) : HAPPY(t); }
        else { const u = Math.min(1, (wt - 1.9) / .4); x = termX - 10 * Math.sign(termX - w.x) + (doorX - (termX - 10 * Math.sign(termX - w.x))) * u; k = RUN(Math.floor(at * 16) % 8); o = { flip: doorX > x, a: 1 - u * .9 }; }
        return { x, y, k, o };
      }
      const sq = ME.squash;
      if (CT.moving) {
        const p = Math.min(1, CT.mt / CT.md), a = stepW(CT.from), b = stepW(CT.idx), par = CT.idx % 2 ? 4 : 0;
        let x, y, k, o = { flip: face > 0 };
        if (p < .18) { x = a.x; y = a.y; k = RUN(par); o.dy = 1; }
        else if (p < .9) { const u = (p - .18) / .72; x = a.x + (b.x - a.x) * ease(u); y = a.y + (b.y - a.y) * u - (8 * ME.hop) * Math.sin(u * Math.PI); k = RUN(par + 1 + Math.min(2, Math.floor(u * 3))); }
        else { x = b.x; y = b.y; k = RUN((par + 4) % 8); o.dy = sq > 1.1 ? 2 : 1; }
        if (turnT > 0) { k = ME.spin && turnT > .08 ? paint('B', -1, 'idle', 0, EX) : FRONT(0); o.flip = false; }
        o.badge = Math.round(face * (p < .5 ? -1 : 1) * 2);
        return { x, y, k, o };
      }
      const w = stepW(CT.idx), o = { flip: face > 0 };
      if (!started || !face) { const t = Math.floor(at * 3); return { x: w.x, y: w.y, k: FRONT(t, Math.floor(at * 10) % 34 === 0), o: { dy: landT > 0 ? 1 : 0 } }; }
      if (landT > 0) o.dy = sq > 1.1 && landT > .05 ? 2 : 1;
      if (idleT > 2.6) return { x: w.x, y: w.y, k: FRONT(Math.floor(at * 3), Math.floor(at * 10) % 34 === 0), o: {} };
      o.badge = Math.round(Math.sin(idleT * 9) * Math.max(0, 2 - idleT * 2));
      return { x: w.x, y: w.y, k: SIDE(), o };
    }

    function draw() {
      const cp = charPose();
      /* 카메라: 캐릭터가 화면 가운데보다 조금 위 · 가로는 제한적으로 */
      const ty = state === 'FAIL' ? stepW(failAt).y : cp.y, tx = (state === 'FAIL' ? stepW(failAt).x : cp.x) * .3;
      camY += (ty - camY) * Math.min(1, frameDt * 12); camX += (tx - camX) * Math.min(1, frameDt * 6);
      const tot = N * DY, pr = Math.max(0, Math.min(1, camY / tot));
      /* 3겹 시차: 먼 배경 · 중간 배경 · 가까운 것(층 표지 · 효과) */
      g.drawImage(BG.far, Math.max(0, Math.min(20, 10 + camX * .05)), pr * (A.FH - HH / 2), W / 2, HH / 2, 0, 0, W, HH);
      if (BG.fx === 'night') for (const s of FX) if (Math.sin(at * 3 * s.s + s.p) > .6) R(g, (s.x * 1.3) % W, (s.y * .6) % 260, 2, 2, '#fff6c8');
      g.drawImage(BG.mid, Math.max(0, Math.min(20, 10 + camX * .15)), pr * (A.MH - HH / 2), W / 2, HH / 2, 0, 0, W, HH);
      if (BG.fx === 'siren') { const a = at * 2.4; g.save(); g.globalAlpha = .1 + .05 * Math.sin(at * 9); g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(560, 0); g.lineTo(560 + Math.cos(a) * 700, Math.abs(Math.sin(a)) * 700); g.lineTo(560 + Math.cos(a + .35) * 700, Math.abs(Math.sin(a + .35)) * 700); g.fill(); g.restore(); R(g, 552, 0, 16, 8, Math.sin(at * 9) > 0 ? '#ff9d2e' : '#a8561a'); }
      if (BG.fx === 'tube') { flick -= frameDt; if (flick < -2.6 && Math.random() < .02) flick = .08; if (flick > 0) { g.fillStyle = 'rgba(10,12,18,.16)'; g.fillRect(0, 0, W, HH); } }
      /* 층 표지(계단과 같은 속도) */
      g.save(); g.scale(2, 2);
      for (let i = 0; i <= N; i++) { if (i && P.steps[i].floor === P.steps[i - 1].floor) continue; const sy = FEET + i * DY - camY; if (sy < -60 || sy > HH + 30) continue;
        if (BG.stencil) A.floorSign(g, 236, (sy - 46) / 2, P.steps[i].floor, BG.sign, 1); else A.floorSign(g, 4, (sy - 34) / 2, P.steps[i].floor, BG.sign); }
      g.restore();
      /* 1층 지면(마지막 계단 높이부터 화면 아래까지) */
      const gY = FEET + N * DY - camY - 6;
      if (gY < HH) { const fx = (CX + xF * DX - camX) / 2, dx2 = (CX + doorX - camX) / 2; g.save(); g.scale(2, 2); A.ground(g, MAP.id, Math.round(gY / 2), W / 2, Math.ceil((HH - gY) / 2) + 1, [[fx - 36, fx + 36], [Math.min(dx2 - 14, dx2 - doorS * 24), Math.max(dx2 + 14, dx2 - doorS * 24)]]); g.restore(); }
      if (FEET - camY > -40) { g.fillStyle = '#fffdf8'; g.font = `bold 12px ${A.FNT}`; g.textAlign = 'center'; g.fillText('출발', CX - camX, FEET - camY + 34); }
      /* 계단 */
      for (let i = 0; i <= N; i++) {
        const w = stepW(i), sx = CX + w.x - camX, sy = FEET + w.y - camY; if (sy < -30 || sy > HH + 30) continue;
        const s = P.steps[i];
        if (i === N) { g.drawImage(A.blk('final', 3), 0, 0, 72, 6, Math.round(sx - 72), Math.round(sy - 6), 144, 12); g.fillStyle = '#2f5a3b'; g.font = `bold 11px ${A.FNT}`; g.textAlign = 'center'; g.fillText('1F 로비', sx, sy + 24);
          g.save(); g.scale(2, 2); A.door(g, Math.round((CX + doorX - camX - 28) / 2), Math.round((sy - 78) / 2), doorOpen, lit, -doorS); g.restore(); continue; }
        g.fillStyle = 'rgba(10,12,20,.22)'; g.fillRect(Math.round(sx - 22), Math.round(sy + 18), 46, 4);
        g.drawImage(A.blk(s.style), Math.round(sx - 24), Math.round(sy - 6), 48, 24);
        if (s.style === 'glow') { g.fillStyle = `rgba(125,255,176,${(.25 + .2 * Math.sin(at * 4 + i)).toFixed(2)})`; g.fillRect(Math.round(sx - 22), Math.round(sy + 2), 44, 2); }
        if (s.visited && i < landed) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(Math.round(sx - 24), Math.round(sy - 6), 48, 24); }
      }
      /* 지금 칸 노란 테두리 · 다음 칸 화살표 */
      if (state === 'PLAY') {
        const cur = CT.moving ? CT.idx : CT.idx, w = stepW(cur), sx = Math.round(CX + w.x - camX), sy = Math.round(FEET + w.y - camY);
        if (cur < N) { g.strokeStyle = `rgba(255,213,74,${(.75 + .25 * Math.sin(at * 8)).toFixed(2)})`; g.lineWidth = 3; g.strokeRect(sx - 25.5, sy - 7.5, 51, 26); }
        if (!CT.moving && cur < N) { const d = P.dirs[cur], ax = sx + d * 32, ay = sy - 12; g.fillStyle = 'rgba(255,213,74,.9)'; g.strokeStyle = '#1d2233'; g.lineWidth = 2; g.beginPath(); g.moveTo(ax + d * 7, ay); g.lineTo(ax - d * 4, ay - 7); g.lineTo(ax - d * 4, ay + 7); g.closePath(); g.stroke(); g.fill(); }
      }
      /* 잔상 · 속도선 · 캐릭터 */
      const sx = CX + cp.x - camX, sy = FEET + cp.y - camY; charScr = { x: sx, y: sy };
      const rush = state === 'PLAY' && CT.moving && (combo >= 10 || ME.dash);
      if (rush && trail.length) for (let i = 0; i < trail.length; i++) spr(trail[i].k, trail[i].x, trail[i].y, Object.assign({}, trail[i].o, { a: .1 + i * .06, hx: 0, badge: null }));
      if (state === 'PLAY' && CT.moving && (combo >= 15 || ME.dash)) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 4; k++) { const yy = sy - 60 + ((k * 17 + Math.floor(at * 90)) % 56); g.fillRect(Math.round(sx - face * (30 + k * 6)), yy, -face * (14 + (k % 2) * 10), 2); } }
      if (state !== 'WIN' || wt < 1.9) { g.fillStyle = 'rgba(10,12,20,.25)'; if (state !== 'FAIL' || ft < .16) g.fillRect(Math.round(sx - 13), Math.round((state === 'PLAY' && CT.moving ? FEET + stepW(CT.idx).y - camY : sy) + 3), 26, 3); }
      spr(cp.k, sx, sy, cp.o);
      if (rush) { trail.push({ k: cp.k, x: sx, y: sy, o: cp.o }); if (trail.length > 4) trail.shift(); } else trail.length = 0;
      if (state === 'PLAY' && combo >= 20) for (let k = 0; k < 3; k++) { const a = at * 5 + k * 2.1, x = sx + Math.cos(a) * 26, y = sy - 40 + Math.sin(a * 1.3) * 26; R(g, Math.round(x), Math.round(y) - 2, 1, 5, '#ffe27a'); R(g, Math.round(x) - 2, Math.round(y), 5, 1, '#ffe27a'); }
      if (state === 'FAIL' && ft > .16 && ft < .56) for (let k = 0; k < 3; k++) { R(g, Math.round(sx - 20 + k * 18), Math.round(sy - 86 - (k % 2) * 6), 3, 9, '#ff5252'); R(g, Math.round(sx - 20 + k * 18), Math.round(sy - 74 - (k % 2) * 6), 3, 3, '#ff5252'); }
      if (state === 'FAIL' && ft > .56) for (let k = 0; k < 4; k++) { const a = at * 8 + k * 1.57; R(g, Math.round(sx + Math.cos(a) * 18), Math.round(sy - 74 + Math.sin(a) * 6), 3, 3, '#ffe27a'); }
      /* 먼지 · 꽃잎 · 색종이 */
      for (const q of parts) { const a = Math.max(0, 1 - q.t / q.life); if (q.k === 'dust') { g.fillStyle = BG.dust; g.globalAlpha = a; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); g.globalAlpha = 1; } else { g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, Math.max(1, Math.round(q.s * Math.abs(Math.cos(q.r))))); } }
      if (BG.fx === 'petal') for (const s of FX) { const x = ((s.x - at * 22 * s.s) % W + W) % W, y = ((s.y + at * 30 * s.s) % HH + HH) % HH; R(g, Math.round(x), Math.round(y), 3, 2, '#f7b6cf'); R(g, Math.round(x) + 1, Math.round(y) + 2, 1, 1, '#e889ad'); }
      if (BG.fx === 'sun') for (const s of FX) { const x = (s.x + Math.sin(at * s.s + s.p) * 12), y = ((s.y - at * 10 * s.s) % HH + HH) % HH; g.fillStyle = 'rgba(255,224,160,.55)'; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
      /* 말풍선 위치(계단은 아래쪽이라 머리 위면 앞길을 가리지 않음) */
      if (bub.classList.contains('on')) bub.style.transform = `translate(${Math.round(Math.max(4, Math.min(W - bub.offsetWidth - 4, sx - bub.offsetWidth / 2)))}px,${Math.round(Math.max(4, sy - 112))}px)`;
      if (sadCv) { const q = sadCv.getContext('2d'); q.clearRect(0, 0, SW, SH); q.drawImage(SAD(Math.floor(at * 6)), 0, 0); }
    }

    /* ---------- 시계 ---------- */
    let frameDt = 0;
    c.frame(dt => {
      frameDt = dt; at += dt;
      if (PRE.length) PRE.shift()();
      if (state === 'PLAY') {
        CT.update(dt * 1000); consume();
        if (state === 'PLAY') {
          if (!CT.moving) idleT += dt; turnT = Math.max(0, turnT - dt); landT = Math.max(0, landT - dt);
          const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem);
          tmEl.textContent = rem.toFixed(1); tbar.firstChild.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
          tmEl.classList.toggle('warn', rem <= 4); if (rem <= 4 && whole < lastWhole && whole > 0) snd('hurry'); lastWhole = whole;
          const st = !started ? '출발 대기' : rem <= 4 ? '서둘러!' : combo >= 10 ? '질주 중!' : '순조로움'; if (stEl.textContent !== st) { stEl.textContent = st; stEl.className = 'sr-st' + (rem <= 4 && started ? ' warn' : combo >= 10 ? ' run' : ''); }
        }
      } else if (state === 'WIN') wt += dt;
      else if (state === 'FAIL') { ft += dt; if (fall) { fall.vy += 1300 * dt; fall.x += fall.vx * dt; fall.y += fall.vy * dt; fall.r += 9 * dt * (wrongD || 1); } }
      if (bubT > 0) { bubT -= dt; if (bubT <= 0) bub.classList.remove('on'); }
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'dust') q.vy += 120 * dt; else q.r += dt * 8; if (q.t >= q.life || q.y > HH + 20) parts.splice(i, 1); }
      draw();
    });

    window.__toegun = window.__toegun || {};
    window.__toegun.stairs = {
      st: () => ({ state, started, idx: CT.idx, landed, N, dk, seed, map: MAP.id, mapName: MAP.name, char: ME.name, charId: ME.id, moving: CT.moving, queue: CT.queue, over: CT.over, cnt: Object.assign({}, CT.cnt), maxQ: CT.maxQ, cov, paints, pre: PRE.length, limit: c.limit, face, floor, combo, has: HAS }),
      dirs: () => P.dirs.slice(), steps: () => P.steps.map(s => ({ x: s.x, style: s.style, floor: s.floor, visited: s.visited })),
      press: (d, s, rep) => press(d, s || 'test', rep),
      /* 화면 확인용: 캐릭터와 다음 계단들의 화면 좌표(판정에는 쓰지 않음) */
      view: () => { const out = []; for (let i = CT.idx; i <= Math.min(N, CT.idx + 12); i++) { const w = stepW(i); out.push({ i, x: Math.round(CX + w.x - camX), y: Math.round(FEET + w.y - camY) }); } return { char: { x: Math.round(charScr.x), y: Math.round(charScr.y) }, next: out, W, H: HH }; } };
    c.cleanup(() => { if (window.__toegun && window.__toegun.stairs) delete window.__toegun.stairs; });
  } });
