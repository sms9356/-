/* ==== 파티션 미로(maze) v5.9 2차 리마스터 ==== */
let MZ_BAG = [], MZ_LAST = -1;
const MZ_LASTCARD = {};
add({ id: 'maze', name: '파티션 미로', cmd: '사원증을 챙겨 출구로 빠져나가라', hint: '방향키로 이동 (가려는 쪽 클릭도 가능) · 사원증이 있어야 문이 열립니다', boss: '자리 배치를 좀 바꿨네. 길은 알아서 찾게.', time: 34, need: 12, lv: 2, icon: '🧭',
  setup(root, c) {
    /* v5.9: 무작위 DFS 미로 → 지력상사 실내 사무실 맵 5종(셔플 백) + 맵마다 사원증 후보 29~38곳 · 시작 3 · 출구 3(실제 출구 하나). 칸 단위 이동(0.11초) · 방향키/WASD · 가려는 쪽 누르기 · 사원증 없이는 출구가 안 열림 · 제한 시간 34초는 그대로.
       맵 · 배치 · 경로 검증은 MZ_DATA(node 검증과 같은 코드), 그림은 MZ_ART(코드로 찍은 도트), 캐릭터는 인물 찾기의 직원 10명 그림(SPOT_PAINT, 읽기만) */
    if (!document.getElementById('mz-css')) document.head.append(h('style', { id: 'mz-css' }, MAZE_CSS));
    const D = MZ_DATA, A = MZ_ART, TS = A.TS, T = window.__mazeTest || null;
    const W = 852, H = 548, MX = 6, MY = 72, FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif", STEP = .11;
    root.classList.add('mz-root');
    const cv = h('canvas', { class: 'mz-cv', width: W * 2, height: H * 2 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    const txt = (s, x, y, sz, col, al = 'left', maxW = 0) => { g.font = `bold ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 6 && g.measureText(s).width > maxW) { k -= .5; g.font = `bold ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const R = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };

    /* ---------- 맵 · 배치(셔플 백, 같은 맵 직전 사원증 자리 피함) ---------- */
    const rnd = Math.random;
    let mi = T && T.map != null ? T.map : D.bagNext(MZ_BAG, rnd, MZ_LAST);
    MZ_LAST = mi;
    const M = D.prep(D.MAPS[mi]);
    let pl = D.place(mi, rnd, MZ_LASTCARD[mi] == null ? -1 : MZ_LASTCARD[mi]);
    if (T && (T.start != null || T.exit != null || T.card != null)) {
      const s = M.starts[T.start != null ? T.start : M.starts.indexOf(pl.start)], e = M.exits[T.exit != null ? T.exit : M.exits.indexOf(pl.exit)], ci = T.card != null ? T.card : pl.card;
      const d1 = D.bfs(M, s[0], s[1], e)[M.cards[ci].y][M.cards[ci].x], d2 = D.bfs(M, M.cards[ci].x, M.cards[ci].y, e)[e[1]][e[0]];
      pl = { map: mi, start: s, exit: e, card: ci, d1, d2, tries: 0, forced: true };
    }
    MZ_LASTCARD[mi] = pl.card;
    const CARDP = M.cards[pl.card], EX = pl.exit, ST0 = pl.start;
    const ART = A.build(M, pl, (T && T.seed) || Math.floor(rnd() * 1e9) + 1);
    const isExit = (x, y) => x === EX[0] && y === EX[1];
    const walk = (x, y) => x >= 0 && y >= 0 && x < D.W && y < D.H && !!D.WALK[M.g[y][x]];
    const jo = (w, a, b) => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return w + (k >= 0 && k < 11172 && k % 28 ? a : b); };   // 받침 따라 조사
    const ro = w => { const k = w.charCodeAt(w.length - 1) - 0xAC00; return w + (k >= 0 && k < 11172 && k % 28 && k % 28 !== 8 ? '으로' : '로'); };
    const exitDir = EX[0] === 0 ? [-1, 0] : EX[0] === D.W - 1 ? [1, 0] : EX[1] === 0 ? [0, -1] : [0, 1];

    /* ---------- 캐릭터: 직원 10명 중 한 명(정장) — 인물 찾기 그림을 그대로 빌려 씀(원본은 건드리지 않음) ---------- */
    const CI = T && T.char != null ? T.char : Math.floor(rnd() * 10);
    const LOOK = (() => { const L = SPOT.spotLook(SPOT.spotStaff(CI, 0)); delete L.held; return L; })();
    const CHAR_NAME = SPOT.SPOT_CHARACTERS[CI].name;
    const FR = new Map(); let paints = 0;
    const frame = (dir, walkF, pose, t, expr) => {
      const key = dir + walkF + pose + t + expr; let f = FR.get(key); if (f) return f;
      const d = SPOT_PAINT.paint(LOOK, { dir, walk: walkF, pose, t, expr }); paints++;
      const k = document.createElement('canvas'); k.width = SPOT_PAINT.W; k.height = SPOT_PAINT.H; k.getContext('2d').putImageData(new ImageData(d, SPOT_PAINT.W, SPOT_PAINT.H), 0, 0);
      FR.set(key, k); return k;
    };
    /* 처음 쓰일 그림은 미리(대기 4방향 · 걷기 4방향 8장) */
    for (const dr of ['F', 'B', 'L', 'R']) { frame(dr, -1, 'idle', 0, 'normal'); for (let w = 0; w < 8; w++) frame(dr, w, 'walk', 0, 'normal'); }
    /* 나머지 동작 그림은 판이 도는 동안 프레임마다 한 장씩 미리(한 장 3ms 안팎)(처음 쓰일 때 한꺼번에 그리느라 멈칫하지 않게) */
    const PRE = [];
    for (const dr of ['F', 'B', 'L', 'R']) PRE.push([dr, -1, 'surprised', 0, 'surprised']);
    for (let k = 0; k < 12; k++) PRE.push(['F', -1, 'found', k, 'normal']);
    PRE.push(['F', -1, 'doc', 0, 'smile'], ['F', -1, 'doc', 1, 'smile']);
    for (const dr of ['F', 'B', 'L', 'R']) for (let w = 0; w < 8; w++) PRE.push([dr, w, 'walk', 0, 'smile']);
    for (let k = 0; k < 4; k++) PRE.push([['L', 'F', 'R', 'F'][k], -1, 'look', k, 'normal'], ['F', -1, 'happy', k, 'smile']);
    for (const dr of ['F', 'B', 'L', 'R']) for (let k = 1; k < 4; k++) PRE.push([dr, -1, 'idle', k, 'normal']);
    for (const dr of ['F', 'B', 'L', 'R']) for (let w = 0; w < 8; w++) PRE.push([dr, w, 'walk', 0, 'surprised']);
    for (const dr of ['F', 'B', 'L', 'R']) PRE.push([dr, -1, 'surprised', 1, 'surprised']);

    /* ---------- 소리(전용 합성 · 공통 음소거 따름 · 짧은 한 번짜리) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    let stepN = 0;
    const SND = {
      start: () => { tone(523, .07, 'square', .02); tone(659, .07, 'square', .02, .07); tone(784, .1, 'square', .02, .14); },                            // 1 시작
      step: () => { stepN++; noise(.03, 'bandpass', stepN % 2 ? 1500 : 1200, .018, 2); },                                                              // 2 발걸음
      glass: () => noise(.22, 'highpass', 2400, .016, .7),                                                                                              // 3 유리 · 자동문
      door: () => { tone(196, .05, 'triangle', .016); noise(.08, 'bandpass', 600, .014, 3); },                                                          // 4 일반 문 열림
      close: () => noise(.05, 'lowpass', 320, .02),                                                                                                     // 5 문 닫힘
      found: () => { tone(988, .06, 'triangle', .024); tone(1319, .09, 'triangle', .024, .07); },                                                       // 6 발견
      get: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .09, 'triangle', .03, i * .06)); },                                                // 7 획득
      auth: () => { tone(1760, .05, 'square', .016); tone(1760, .07, 'square', .016, .08); },                                                           // 8 카드 인증
      unlock: () => { noise(.06, 'bandpass', 900, .03, 2); tone(523, .08, 'triangle', .026, .06); tone(784, .12, 'triangle', .026, .14); },            // 9 출구 해제
      nocard: () => { tone(220, .12, 'square', .03); tone(185, .16, 'square', .03, .12); },                                                             // 10 사원증 없이 출구
      tick: () => tone(1400, .03, 'square', .012),                                                                                                      // 11 시간 경고
      arrive: () => { tone(659, .06, 'triangle', .03); tone(880, .08, 'triangle', .03, .06); },                                                         // 12 출구 도착
      win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .12, 'triangle', .034, .1 + i * .08)); },                                     // 13 성공
      fail: () => { tone(330, .14, 'sawtooth', .026); tone(247, .2, 'sawtooth', .026, .14); tone(165, .3, 'sawtooth', .026, .3); },                     // 14 실패
      hvac: () => noise(1.2, 'lowpass', 180, .01, .5),                                                                                                  // 환경: 공조
      pc: () => tone(2093 + Math.random() * 300, .03, 'sine', .004),                                                                                   // 환경: 컴퓨터
      office: () => noise(.6, 'bandpass', 420, .006, .8),                                                                                               // 환경: 사무실 소음
      copier: () => { noise(.25, 'bandpass', 1100, .007, 4); noise(.25, 'bandpass', 1100, .007, 4, .3); },                                             // 환경: 복합기
      ding: () => { tone(1047, .12, 'sine', .008); tone(1319, .18, 'sine', .008, .12); }                                                                // 환경: 엘리베이터
    };

    /* ---------- 상태 ---------- */
    let px = ST0[0], py = ST0[1], fx = px, fy = py, prog = 1, moving = false, dir = 'F', walkPh = 0, t = 0, idleT = 0;
    let has = false, unlocked = false, gotT = -1, found = false, foundT = -9, ended = null, endT = 0, exitT = -1, failSaid = false;
    let msg = null, lastTick = -1, nocardCd = 0, cardFx = null, status = 'none', envCd = [2, 1.2, 3, 4, 5];
    const PT = [];   // 파티클(별빛 · 반짝임)
    const doorAt = new Map(ART.doors.map(d => [d.x + ',' + d.y, d]));
    const toast = (s, col, sec) => { msg = { s, col, t: 0, dur: sec }; };

    /* ---------- 입력: 방향키 · WASD(누르는 동안 0.11초마다 한 칸) · 화면 누르기(누른 쪽으로) ---------- */
    const KEYD = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
    const held = []; let queued = null, ptr = null;
    const release = () => { held.length = 0; ptr = null; queued = null; };
    c.on(window, 'keydown', e => { const d = KEYD[e.code]; if (!d) return; e.preventDefault(); if (e.repeat) return; const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); held.push(e.code); if (moving) queued = d; else if (!ended) tryStep(d); });
    c.on(window, 'keyup', e => { const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); });
    c.on(window, 'blur', release);
    c.on(document, 'visibilitychange', () => { if (document.hidden) release(); });
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const [x, y] = lxy(e); ptr = { id: e.pointerId, x, y }; if (!moving && !ended) { const d = ptrDir(); if (d) tryStepAny(d); } });
    c.on(window, 'pointermove', e => { if (ptr && ptr.id === e.pointerId) { const [x, y] = lxy(e); ptr.x = x; ptr.y = y; } });
    const up = e => { if (ptr && ptr.id === e.pointerId) ptr = null; };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    /* 누른 곳 방향: 큰 축 먼저, 막혔으면 다른 축 */
    function ptrDir() {
      if (!ptr) return null; const [sx, sy] = visPos(), dx = ptr.x - (MX + sx * TS + 12), dy = ptr.y - (MY + sy * TS + 10);
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return null;
      const a = Math.abs(dx) > Math.abs(dy) ? [[Math.sign(dx), 0], Math.abs(dy) > 9 ? [0, Math.sign(dy)] : null] : [[0, Math.sign(dy)], Math.abs(dx) > 9 ? [Math.sign(dx), 0] : null];
      return a;
    }
    function tryStepAny(a) { if (!tryStep(a[0]) && a[1]) tryStep(a[1], true); }
    function wantDir() { for (let i = held.length - 1; i >= 0; i--) return KEYD[held[i]]; return null; }
    const DIRN = (dx, dy) => dx > 0 ? 'R' : dx < 0 ? 'L' : dy > 0 ? 'F' : 'B';
    function tryStep(d, quiet) {
      if (ended || !d) return false;
      const nx = px + d[0], ny = py + d[1];
      if (!quiet) dir = DIRN(d[0], d[1]);
      if (isExit(nx, ny)) {
        if (!has) { if (nocardCd <= 0) { SND.nocard(); buzz(40, .3); toast('사원증이 필요합니다!', '#FF6565', 1.4); nocardCd = .9; noCardN++; } dir = DIRN(d[0], d[1]); return false; }
      } else if (!walk(nx, ny)) return false;
      dir = DIRN(d[0], d[1]); fx = px; fy = py; px = nx; py = ny; prog = 0; moving = true; idleT = 0; SND.step();
      return true;
    }
    let noCardN = 0;
    const visPos = () => moving ? [fx + (px - fx) * prog, fy + (py - fy) * prog] : [px, py];

    /* ---------- 도착 처리: 사원증 · 출구 ---------- */
    function arrive() {
      if (!has && px === CARDP.x && py === CARDP.y) {
        has = true; gotT = t; SND.get(); buzz(30, .25); cardFx = { t: 0 };
        for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; PT.push({ k: 'star', x: px * TS + 12, y: py * TS + 4, vx: Math.cos(a) * 40, vy: Math.sin(a) * 30 - 20, life: .7 + Math.random() * .4, t: 0 }); }
        c.after(350, () => { if (ended) return; status = 'got'; toast('사원증을 찾았습니다! 출구로 이동하세요!', '#9EF7FF', 2.4); });
        c.after(850, () => { if (ended) return; unlocked = true; status = 'exit'; SND.auth(); c.after(140, () => { if (!ended) SND.unlock(); }); const d = doorAt.get(EX[0] + ',' + EX[1]); if (d) d.state = 'EXIT_UNLOCKED'; });
      }
      if (has && isExit(px, py)) win();
    }
    function win() {
      if (ended) return;
      ended = 'win'; endT = 0; c.pause(true); release(); SND.arrive(); unlocked = true; status = 'exit';
      const d = doorAt.get(EX[0] + ',' + EX[1]); if (d) { d.state = 'EXIT_UNLOCKED'; d.open = 1; }
      exitT = 0;
      c.after(380, () => { SND.win(); for (let i = 0; i < 22; i++) PT.push({ k: 'star', x: EX[0] * TS + 12, y: EX[1] * TS, vx: (Math.random() - .5) * 120, vy: -Math.random() * 90 - 20, life: .8 + Math.random() * .5, t: 0, g: 120 }); });
      c.after(1000, () => c.win());
    }

    /* ---------- 문: 가까이 오면 저절로 열림(출구는 사원증 인증 뒤에만) ---------- */
    function updDoors(dt) {
      for (const d of ART.doors) {
        const near = (a, b) => (a === d.x && Math.abs(b - d.y) <= 1) || (b === d.y && Math.abs(a - d.x) <= 1);
        let want = near(px, py) || (moving && near(fx, fy));
        if (d.type === 'exit') want = (unlocked || has) && (want || ended === 'win');
        const sp = d.type === 'wood' || d.type === 'metal' || (d.type === 'exit' && d.ex !== 'glass') ? 1 / .16 : 1 / .24;
        const before = d.open;
        d.open = Math.max(0, Math.min(1, d.open + (want ? 1 : -1) * sp * dt));
        if (before === 0 && d.open > 0) { if (d.type === 'glass' || d.type === 'auto' || d.ex === 'glass') SND.glass(); else SND.door(); }
        if (before > 0 && d.open === 0 && d.type !== 'glass' && d.type !== 'auto') SND.close();
        if (d.type === 'exit') d.state = unlocked || has ? (d.open > 0 && d.open < 1 ? (want ? 'OPENING' : 'CLOSING') : 'EXIT_UNLOCKED') : 'EXIT_LOCKED';
        else d.state = d.open === 0 ? 'CLOSED' : d.open === 1 ? 'OPEN' : want ? 'OPENING' : 'CLOSING';
      }
    }

    /* ---------- 한 프레임 ---------- */
    const remain = () => Math.max(0, c.limit - c.elapsed());
    c.frame(dt => {
      dt = Math.min(dt, .07); t += dt; nocardCd -= dt;
      if (PRE.length) frame(...PRE.shift());
      if (ended) endT += dt;
      if (!ended) {
        if (moving) {
          prog += dt / STEP; walkPh += dt / STEP;
          if (prog >= 1) { const over = (prog - 1) * STEP; prog = 1; moving = false; arrive();
            if (!ended) { const d = queued || wantDir(); queued = null; let ok = false; if (d) ok = tryStep(d); else if (ptr) { const a = ptrDir(); if (a) { ok = tryStep(a[0]) || (a[1] && tryStep(a[1], true)); } } if (ok) { prog = Math.min(.9, over / STEP); } } }
        } else {
          idleT += dt;
          const d = wantDir(); if (d) tryStep(d); else if (ptr) { const a = ptrDir(); if (a) tryStepAny(a); }
        }
        if (!found && Math.abs(px - CARDP.x) + Math.abs(py - CARDP.y) <= 4 && !has) { found = true; foundT = t; SND.found(); }
        const rem = remain();
        if (rem < 5000 && rem > 0) { const s = Math.ceil(rem / 1000); if (s !== lastTick) { lastTick = s; SND.tick(); } }
        if (rem <= 40 && !failSaid) { failSaid = true; SND.fail(); }
        /* 환경음 */
        for (let i = 0; i < envCd.length; i++) { envCd[i] -= dt; if (envCd[i] <= 0) { envCd[i] = [6, 3.5, 7, 9, 11][i] + Math.random() * 4; [SND.hvac, SND.pc, SND.office, SND.copier, SND.ding][i](); } }
      } else if (ended === 'win' && exitT >= 0) exitT += dt;
      updDoors(dt);
      if (msg) { msg.t += dt; if (msg.t > msg.dur) msg = null; }
      if (cardFx) { cardFx.t += dt; if (cardFx.t > 1.2) cardFx = null; }
      for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 60) * dt; p.vx *= .96; if (p.t > p.life) PT.splice(i, 1); }
      draw();
    });

    /* ---------- 그리기 ---------- */
    function charFrame() {
      const rem = remain(), panic = !ended && rem < 5000 && !has, nearExit = has && Math.abs(px - EX[0]) + Math.abs(py - EX[1]) <= 3;
      if (ended === 'win') return exitT < .45 ? frame(DIRN(exitDir[0], exitDir[1]), Math.floor(exitT / .45 * 8) % 8, 'walk', 0, 'smile') : frame('F', -1, 'happy', Math.floor(endT * 8) % 4, 'smile');                     // 문 통과 → 성공 기쁨
      if (moving) { const wf = Math.floor(walkPh * 4) % 8; return frame(dir, wf, 'walk', 0, panic ? 'surprised' : nearExit ? 'smile' : 'normal'); }                                            // 걷기 4방향 · 출구 접근(웃음) · 당황
      if (has && t - gotT < .45) return frame('F', -1, 'found', Math.min(11, Math.floor((t - gotT) / .45 * 12)), 'normal');                                                                  // 사원증 집기
      if (has && t - gotT < 1.1) return frame('F', -1, 'doc', Math.floor(t * 4) % 2, 'smile');                                                                                              // 확인
      if (found && t - foundT < .5 && !has) return frame(dir, -1, 'surprised', 0, 'surprised');                                                                                              // 발견
      if (panic) return frame(dir, -1, 'surprised', Math.floor(t * 4) % 2, 'surprised');                                                                                                     // 시간 임박 당황
      if (idleT > 2.2) { const k = Math.floor((idleT - 2.2) / .5) % 4; return frame(['L', 'F', 'R', 'F'][k], -1, 'look', k, 'normal'); }                                                  // 주변 탐색
      return frame(dir, -1, 'idle', Math.floor(t * 3) % 4, 'normal');                                                                                                                       // 대기 4방향
    }
    function drawChar(alpha) {
      let [sx, sy] = visPos();
      if (ended === 'win' && exitT >= 0) { const k = Math.min(1, exitT / .45); sx = px + exitDir[0] * k * .9; sy = py + exitDir[1] * k * .9; }
      const X = MX + sx * TS + 12, Y = MY + sy * TS + 21, fr = charFrame();
      let hop = 0; if (ended === 'win' && exitT > .45) hop = -Math.abs(Math.sin(endT * 9)) * 4;
      const fade = ended === 'win' && exitT > .3 && exitT < .45 ? 1 - (exitT - .3) / .15 * .3 : 1;
      if (alpha === 1) { g.fillStyle = 'rgba(20,21,31,.3)'; g.beginPath(); g.ellipse(X, Y + 1, 8, 3, 0, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = alpha * fade; g.drawImage(fr, X - 12, Y - 35 + hop, 24, 36); g.globalAlpha = 1;
    }
    function drawCard(alpha) {
      if (has && !cardFx) return;
      const bob = Math.round(Math.sin(t * 3) * 1.5), X = MX + CARDP.x * TS + 4, near = Math.abs(px - CARDP.x) + Math.abs(py - CARDP.y) <= 5;
      let Y = MY + CARDP.y * TS + 1 + bob, a = alpha;
      if (cardFx) { const k = Math.min(1, cardFx.t / .5); Y -= k * 18; a = alpha * (cardFx.t < .8 ? 1 : 1 - (cardFx.t - .8) / .4); }
      if (alpha === 1 && !cardFx) { g.fillStyle = 'rgba(20,21,31,.25)'; g.fillRect(X + 3, MY + CARDP.y * TS + 17, 10, 2); }
      if (a <= 0) return;
      g.globalAlpha = a;
      const glow = near ? .55 + .35 * Math.sin(t * 6) : .3 + .12 * Math.sin(t * 3);
      g.fillStyle = `rgba(57,186,255,${glow})`; g.fillRect(X - 1, Y + 1, 18, 11); g.fillStyle = `rgba(167,233,255,${glow * .6})`; g.fillRect(X - 2, Y + 2, 20, 9);
      g.drawImage(A.card(), X, Y, 16, 12);
      g.globalAlpha = 1;
      if (alpha === 1 && !cardFx) { const k = (t * (near ? 1.6 : .7)) % 1; if (k < .3) { const sx = X + 3 + ((Math.floor(t * .7) * 7) % 11); g.fillStyle = '#F3F7FF'; g.fillRect(sx, Y + 1, 1, 1); g.fillRect(sx - 1, Y + 2, 3, 1); g.fillRect(sx, Y + 3, 1, 1); } }   // 사원증 반짝임
    }
    const plyRow = () => { if (ended === 'win') return EX[1]; return moving ? Math.max(fy, py) : py; };
    function drawMap() {
      g.drawImage(ART.floor, MX, MY);
      /* 시작 표시(처음 2.5초) */
      if (t < 2.5 && !ended) { const X = MX + ST0[0] * TS, Y = MY + ST0[1] * TS, a = Math.min(1, (2.5 - t) / .6); g.globalAlpha = a; g.strokeStyle = '#FFCA45'; g.lineWidth = 2; g.strokeRect(X + 2, Y + 2, 20, 20); g.globalAlpha = 1; }
      /* 출구 활성: 바닥 빛 · 화살표 */
      if (unlocked) { const X = MX + EX[0] * TS, Y = MY + EX[1] * TS, k = .25 + .2 * Math.sin(t * 5); g.fillStyle = `rgba(39,201,111,${k})`; g.fillRect(X - exitDir[0] * 24 + 2, Y - exitDir[1] * 24 + 2, 20, 20);
        const ax = X + 12 - exitDir[0] * (30 + (t * 20) % 14), ay = Y + 12 - exitDir[1] * (30 + (t * 20) % 14); g.fillStyle = '#27C96F'; for (let i = 0; i < 4; i++) { const o = i - 1.5; if (exitDir[0]) g.fillRect(ax + exitDir[0] * (i - 3), ay + o * 2 - 1, 2, 2 + (3 - i)); else g.fillRect(ax + o * 2 - 1, ay + exitDir[1] * (i - 3), 2 + (3 - i), 2); } }
      const pr = plyRow(), cr = CARDP.y;
      g.save(); g.translate(MX, MY);
      for (let y = 0; y < D.H; y++) {
        const s = ART.strips[y]; g.drawImage(s.c, 0, y * TS - s.top);
        for (const a of ART.anims) if (a.row === y) A.anim(g, a, t, { has: unlocked });
        for (const d of ART.doors) if (d.y === y) A.drawDoor(g, d, t, unlocked);
        g.restore();
        if (y === cr) drawCard(1);
        if (y === pr) drawChar(1);
        g.save(); g.translate(MX, MY);
      }
      for (const a of ART.anims) if (a.row === -1) A.anim(g, a, t, { has: unlocked });
      for (const L of ART.labels) label(L);
      g.restore();
      /* 가려진 캐릭터 · 사원증 외곽(반투명으로 한 번 더) */
      drawCard(.45); drawChar(.32);
    }
    function label(L) {
      g.font = `bold ${L.sz}px ${FNT}`; const w = Math.ceil(g.measureText(L.s).width) + 6;
      if (L.exit) { const on = unlocked; R(L.x - w / 2 - 1, L.y - 6, w + 2, 12, '#15161F'); R(L.x - w / 2, L.y - 5, w, 10, on ? '#1E9A55' : (Math.floor(t * 2) % 2 ? '#992D35' : '#7A2028')); txt(L.s, L.x, L.y, L.sz, '#F3F7FF', 'center'); return; }
      if (L.plate) { R(L.x - w / 2 - 1, L.y - 5, w + 2, 10, '#454857'); R(L.x - w / 2, L.y - 4, w, 8, '#F3F7FF'); }
      txt(L.s, L.x, L.y, L.sz, L.col, 'center');
    }
    function drawFx() {
      g.save(); g.translate(MX, MY);
      for (const p of PT) { const a = Math.max(0, 1 - p.t / p.life); g.globalAlpha = a; const s = p.t < p.life * .5 ? 2 : 1; g.fillStyle = Math.floor(p.t * 12) % 2 ? '#FFE6A1' : '#A7E9FF'; g.fillRect(p.x - s / 2, p.y, s, s); g.fillRect(p.x - 1.5, p.y + s / 2 - .5, 3, 1); g.fillRect(p.x - .5, p.y - 1, 1, 3); }
      g.globalAlpha = 1;
      const [sx, sy] = visPos(), X = sx * TS + 12, Y = sy * TS - 16;
      /* 발견 느낌표 */
      if (found && t - foundT < .8 && !ended) { const k = Math.min(1, (t - foundT) / .12); g.fillStyle = '#15161F'; g.fillRect(X + 6, Y - 10 * k, 7, 11); g.fillStyle = '#FFCA45'; g.fillRect(X + 7, Y - 9 * k, 5, 9); g.fillStyle = '#15161F'; g.fillRect(X + 9, Y - 8 * k, 1, 4); g.fillRect(X + 9, Y - 3 * k, 1, 1); }
      /* 시간 부족 땀 */
      if (!ended && remain() < 5000 && !has) { const k = (t * 2) % 1; g.fillStyle = '#A7E9FF'; g.fillRect(X + 8, Y + 6 + k * 6, 2, 3); g.fillRect(X + 9, Y + 5 + k * 6, 1, 1); }
      /* 출구 방향 표시(사원증 획득 뒤 · 머리 위 작은 화살표) */
      if (unlocked && !ended) { const ang = Math.atan2(EX[1] - sy, EX[0] - sx), ux = Math.cos(ang), uy = Math.sin(ang), cx = X + ux * 15, cy = Y + 8 + uy * 12 + Math.sin(t * 6); g.fillStyle = '#15161F'; g.beginPath(); g.moveTo(cx + ux * 6, cy + uy * 6); g.lineTo(cx - uy * 4 - ux * 2, cy + ux * 4 - uy * 2); g.lineTo(cx + uy * 4 - ux * 2, cy - ux * 4 - uy * 2); g.closePath(); g.fill(); g.fillStyle = '#27C96F'; g.beginPath(); g.moveTo(cx + ux * 4.5, cy + uy * 4.5); g.lineTo(cx - uy * 2.8 - ux * 1.2, cy + ux * 2.8 - uy * 1.2); g.lineTo(cx + uy * 2.8 - ux * 1.2, cy - ux * 2.8 - uy * 1.2); g.closePath(); g.fill(); }
      /* 성공 웃음 */
      if (ended === 'win' && exitT > .45) { const ex2 = EX[0] * TS + 12 + exitDir[0] * 22, ey = EX[1] * TS - 20 + exitDir[1] * 22; g.fillStyle = '#FFCA45'; for (let i = 0; i < 3; i++) { const a = endT * 3 + i * 2.1; g.fillRect(ex2 + Math.cos(a) * 12, ey + Math.sin(a) * 5, 2, 2); } }
      g.restore();
    }
    function panel(x, y, w, hh) { R(x, y, w, hh, '#0E1226'); R(x + 1, y + 1, w - 2, hh - 2, '#252C4C'); R(x + 1, y + 1, w - 2, 1, '#3C456B'); }
    function ico(k, x, y, col) { g.save(); g.translate(x, y); A.icon(g, k, 0, 0, col); g.restore(); }
    function drawHud() {
      R(0, 0, W, 58, '#161B35'); R(0, 56, W, 2, '#E4A529'); R(0, 58, W, 1, '#15161F'); R(0, 0, W, 1, '#3C456B');
      /* 왼쪽: 로고 */
      ico('building', 12, 18); txt('지력상사', 32, 24, 15, '#FFCA45'); txt('JIRYEOK CORP.', 32, 41, 8, '#E4E8F4');
      R(110, 10, 1, 38, '#3C456B');
      /* 가운데: 목표 */
      g.drawImage(A.card(), 122, 16, 28, 21);
      txt('사원증을 찾으세요!', 160, 22, 16, '#FFE6A1', 'left', 220); txt('사무실에 잃어버린 사원증을 찾아 출구로 이동하세요!', 160, 41, 9, '#E4E8F4', 'left', 268);
      /* 오른쪽: 남은 시간 · 사원증 상태 · 맵 이름 */
      const rem = remain(), sec = Math.ceil(rem / 1000), low = rem < 5000;
      panel(440, 8, 108, 42); ico('clock', 448, 15, low ? '#FF8A8A' : '#FFE6A1'); txt('남은 시간', 466, 18, 8, '#A8B0D0'); txt(`00:${String(Math.max(0, sec)).padStart(2, '0')}`, 466, 36, 15, low && Math.floor(t * 4) % 2 ? '#FF6565' : low ? '#FF8A8A' : '#F3F7FF');
      panel(554, 8, 146, 42);
      const sc = status === 'exit' ? '#27C96F' : status === 'got' ? '#39BAFF' : '#8D93A3', st = status === 'exit' ? '출구로 이동!' : status === 'got' ? '사원증 획득' : '사원증 미획득';
      R(561, 15, 30, 26, '#15161F'); R(562, 16, 28, 24, status === 'none' ? '#2A3050' : status === 'got' ? '#14385A' : '#14482E');
      g.globalAlpha = status === 'none' ? .35 : 1; g.drawImage(A.card(), 564, 20, 24, 18); g.globalAlpha = 1;
      if (status === 'none') { R(566, 22, 20, 14, 'rgba(37,44,76,.55)'); }
      txt('사원증', 598, 18, 8, '#A8B0D0'); txt(st, 598, 35, 12, sc, 'left', 98);
      panel(706, 8, 140, 42); ico('map', 713, 14); txt('현재 맵', 730, 18, 8, '#A8B0D0'); txt(M.name, 730, 35, 12, '#F3F7FF', 'left', 110); txt(`${String(mi + 1).padStart(2, '0')}`, 838, 18, 8, '#5A6488', 'right');
    }
    function drawBottom() {
      const Y0 = 508; R(0, Y0 - 2, W, H - Y0 + 2, '#161B35'); R(0, Y0 - 2, W, 1, '#E4A529');
      panel(6, Y0 + 3, 250, 34); ico('arrows', 14, Y0 + 7); txt('이동', 48, Y0 + 15, 10, '#FFE6A1'); txt('방향키 · WASD · 가려는 쪽 누르기', 48, Y0 + 28, 8, '#E4E8F4', 'left', 200);
      panel(262, Y0 + 3, 200, 34); g.drawImage(A.card(), 270, Y0 + 11, 24, 18); txt('사원증', 302, Y0 + 15, 10, '#9EF7FF'); txt(has ? '획득 완료 · 출구로!' : '사무실 어딘가에 떨어져 있음', 302, Y0 + 28, 8, has ? '#9EF7FF' : '#E4E8F4', 'left', 150);
      panel(468, Y0 + 3, 160, 34); ico('doc', 476, Y0 + 13); txt('업무 서류', 494, Y0 + 15, 10, '#E4E8F4'); txt('장식 · 줍지 않아도 됨', 494, Y0 + 28, 8, '#A8B0D0', 'left', 128);
      panel(634, Y0 + 3, 212, 34); ico('exit', 642, Y0 + 13, unlocked ? '#27C96F' : '#8D93A3'); txt('출구', 664, Y0 + 15, 10, unlocked ? '#9EF6B0' : '#FF8A8A'); txt(unlocked ? `${jo(EX[2], '이', '가')} 열렸습니다` : `${EX[2]} · 사원증이 있어야 열림`, 664, Y0 + 28, 8, '#E4E8F4', 'left', 176);
    }
    function drawBanner() {
      if (msg) {
        const a = Math.min(1, msg.t / .12, (msg.dur - msg.t) / .25); g.globalAlpha = Math.max(0, a); g.font = `bold 15px ${FNT}`; const w = g.measureText(msg.s).width + 40, y = MY + 150;
        R(W / 2 - w / 2, y, w, 34, 'rgba(14,18,38,.88)'); R(W / 2 - w / 2, y, w, 2, msg.col); R(W / 2 - w / 2, y + 32, w, 2, msg.col);
        txt(msg.s, W / 2, y + 17, 15, msg.col, 'center'); g.globalAlpha = 1;
      }
      if (ended === 'win') {
        const a = Math.min(1, endT / .3); g.globalAlpha = a; R(W / 2 - 180, MY + 140, 360, 64, 'rgba(14,18,38,.9)'); R(W / 2 - 180, MY + 140, 360, 3, '#27C96F'); R(W / 2 - 180, MY + 201, 360, 3, '#27C96F');
        txt('탈출 성공!', W / 2, MY + 163, 22, '#9EF6B0', 'center'); txt(`${CHAR_NAME} 님, 사원증 챙겨서 ${ro(EX[2])} 나왔습니다`, W / 2, MY + 188, 10, '#FFE6A1', 'center', 330); g.globalAlpha = 1;
      }
      if (t < 1.6 && !ended) { const a = Math.min(1, (1.6 - t) / .4); g.globalAlpha = a; const X = MX + ST0[0] * TS + 12, Y = MY + ST0[1] * TS - 22; R(X - 20, Y - 7, 40, 12, '#15161F'); R(X - 19, Y - 6, 38, 10, '#E4A529'); txt('START', X, Y - 1, 8, '#15161F', 'center'); g.globalAlpha = 1; }
    }
    function draw() {
      R(0, 0, W, H, '#161B35');
      drawMap(); drawFx(); drawHud(); drawBottom(); drawBanner();
    }
    SND.start();
    draw();

    if (T && window.__toegun) {
      const api = window.__toegun.maze = {
        info: () => ({ map: mi, mapId: M.id, mapName: M.name, char: CI, charName: CHAR_NAME, px, py, moving, dir, has, unlocked, status, ended, card: { i: pl.card, x: CARDP.x, y: CARDP.y, label: CARDP.label }, start: ST0, exit: EX, d1: pl.d1, d2: pl.d2, tries: pl.tries, fallback: !!pl.fallback,
          pre: PRE.length, doors: ART.doors.map(d => ({ x: d.x, y: d.y, type: d.type, open: +d.open.toFixed(2), state: d.state })), paints, anims: ART.anims.length, noCardN, msg: msg && msg.s, remain: remain(), held: held.slice(), ptr: !!ptr }),
        path: (to) => { const tgt = to || (has ? [EX[0], EX[1]] : [CARDP.x, CARDP.y]), dist = D.bfs(M, tgt[0], tgt[1], EX), out = []; let x = px, y = py; if (dist[y][x] < 0) return null;
          while (dist[y][x] > 0) { let nx = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy; if (a >= 0 && b >= 0 && a < D.W && b < D.H && dist[b][a] === dist[y][x] - 1 && (walk(a, b) || isExit(a, b))) { nx = [dx, dy]; break; } } if (!nx) return null; out.push(nx); x += nx[0]; y += nx[1]; } return out; },
        step: d => tryStep(d),
        tile: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + (MX + x * TS + 12) / W * r.width, r.top + (MY + y * TS + 12) / H * r.height]; },
        client: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
        cards: () => M.cards.length
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.maze === api) delete window.__toegun.maze; });
    }
  } });
