/* ==== 야간 경비 피하기(stealth) v6.5 리마스터 ==== */
let SL_BAG = [], SL_LAST = -1;
add({ id: 'stealth', name: '야간 경비 피하기', cmd: '손전등 불빛을 피해 비상구까지 가라', hint: '방향키로 이동 (가려는 곳을 누르고 있어도 됩니다) · 불빛에 닿으면 실패', boss: '(퇴근 후의 사무실. 경비 아저씨가 순찰 중이다)', time: 45, lv: 3, icon: '🔦',
  setup(root, c) {
    /* v6.5: 213×137 도트 한 칸 방 → 2.5D 야간 사무실 맵 10종(셔플 백) · 경비원 3명(디자인 8 · 순찰 15 · 손전등 회전 10) · 직원 9명 중 주인공 무작위.
       규칙은 그대로: 방향키/WASD 또는 가려는 곳 누르기로 이동, 손전등 빛이나 경비원 몸에 닿으면 즉시 실패, 비상구에 닿으면 성공. 웅크리기 · 생명 · 추격 · 아이템 없음.
       한 판은 시작 전에 전부 정하고(SL_DATA.make), 0.125초 × 12px 시간-칸 BFS로 '제한 시간 안에 빛을 피해 나갈 수 있는지'를 검사한 조합만 씀.
       빛은 광선 25개로 만든 다각형 하나 — 같은 꼭짓점으로 그리고 같은 꼭짓점으로 판정. 프레임이 길면 1/60초 단위로 잘라 판정(30FPS여도 같음). */
    if (!document.getElementById('sl-css')) document.head.append(h('style', { id: 'sl-css' }, STEALTH_CSS));
    const D = SL_DATA, A = SL_ART, T = window.__stealthTest || null, TS = D.TS;
    const W = 852, H = 548, MX = 18, MY = 106, TOP = A.TOPPAD, FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    root.classList.add('sl-root');
    const cv = h('canvas', { class: 'sl-cv', width: W * 2, height: H * 2 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    const txt = (s, x, y, sz, col, al = 'left', stroke, maxW) => { g.font = `bold ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 7 && g.measureText(s).width > maxW) { k -= .5; g.font = `bold ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rr = (x, y, w, hh, r, fill, line) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); } };

    /* ---------- 판 정하기(시작 전에 전부) ---------- */
    const states = new Set(['INIT']); let state = 'INIT';
    const setState = s => { state = s; states.add(s); };
    const rnd = Math.random;
    const mi = T && T.map != null ? T.map : D.bagNext(SL_BAG, rnd, SL_LAST); SL_LAST = mi;
    const diff = T && T.diff != null ? T.diff : D.diffOf(c.tier, c.relax);
    const budget = T && T.budget ? T.budget : c.limit / 1000 * (c.speed || 1);
    const t0 = performance.now();
    const PZ = D.make({ seed: T && T.seed != null ? T.seed : Math.floor(rnd() * 1e9) + 1, map: mi, diff, budget });
    const genMs = performance.now() - t0;
    if (T && T.noGuards) PZ.guards.length = 0;
    const G = PZ.G, DEF = PZ.def, EX = PZ.exit, IN = PZ.inner, exitTop = EX[1] === 0;
    const ART = A.build(PZ, (T && T.seed) || Math.floor(rnd() * 1e9) + 1);
    const exitWord = D.exitWord(EX);

    /* ---------- 주인공: 직원 9명(지피티 = 지부장이라 제외) 중 한 명 — 인물 찾기 그림을 빌려 씀(원본은 그대로) ---------- */
    const hasSpot = typeof SPOT !== 'undefined' && typeof SPOT_PAINT !== 'undefined';
    const CI = T && T.char != null ? T.char : 1 + Math.floor(rnd() * 9);
    const LOOK = hasSpot ? (() => { const L = SPOT.spotLook(SPOT.spotStaff(CI, 0)); delete L.held; return L; })() : null;
    const CHAR_NAME = hasSpot ? SPOT.SPOT_CHARACTERS[CI].name : '김사원';
    /* 경비원 8종 — 경비 직원 그림(S02)을 바탕으로 셔츠 · 모자 · 머리 · 안경만 바꿈(크기는 '큰 체격'만 그림을 키움, 판정과 무관) */
    const guardLook = di => {
      if (!hasSpot) return null;
      const ni = SPOT.SPOT_NPCS.findIndex(n => n[0] === 'S02'), base = SPOT.spotLook(SPOT.spotNpc(() => .5, ni, false));
      const L = JSON.parse(JSON.stringify(base)); L.skin = ['#f2d2b6', '#e8c4a4', '#d8b090', '#f6d8bc', '#efcaa8', '#e0b894', '#f0ccaa', '#e6bea0'][di];
      const top = c2 => Object.assign({}, SPOT.SPOT_TOP.guard(c2).paint), hat = (k, c2) => Object.assign({}, SPOT.SPOT_HAT[k](c2).paint);
      const glasses = (() => { try { return Object.assign({}, SPOT.SPOT_CHARACTERS[0].ident()[0].paint); } catch (e) { return {}; } })();
      L.top = top('sky'); L.bottom = { k: 'pants', c: '#26365e' }; L.hat = hat('police', 'navy');
      switch (D.GUARDS[di].id) {
        case 'glasses': L.face = Object.assign({}, L.face, glasses); break;
        case 'senior': L.hair = { style: 'side_m', c: '#8a8a90' }; L.top = top('navy'); break;
        case 'female': L.sex = 'f'; L.hair = { style: 'ponytail', c: '#2a2628' }; break;
        case 'rookie': L.hair = { style: 'short_m', c: '#6a4630' }; L.hat = hat('cap', 'navy'); break;
        case 'big': L.hair = { style: 'buzz', c: '#2a2628' }; break;
        case 'chief': L.top = top('navy'); L.top.tie = '#d8a830'; L.hat = hat('police', 'black'); break;
        case 'room': L.top = top('gray'); delete L.hat; L.hair = { style: 'side_m', c: '#4a3424' }; L.face = Object.assign({}, L.face, glasses); break;
      }
      return L;
    };
    const mkFrames = L => { const FR = new Map(); return (dir, walkF, pose, t, expr) => { const key = dir + walkF + pose + t + expr; let f = FR.get(key); if (f) return f;
      const d = SPOT_PAINT.paint(L, { dir, walk: walkF, pose, t, expr }); f = document.createElement('canvas'); f.width = SPOT_PAINT.W; f.height = SPOT_PAINT.H; f.getContext('2d').putImageData(new ImageData(d, SPOT_PAINT.W, SPOT_PAINT.H), 0, 0); FR.set(key, f); return f; }; };
    const pFrame = hasSpot ? mkFrames(LOOK) : null;
    const GD = PZ.guards.map((gd, i) => ({ gd, look: guardLook(gd.design), i, frame: null, st: '', sub: 'idle', lastSeg: null, bub: 0, notice: 0, radioAt: 0, pose: 'idle', dir: 'F', walkT: 0, alarm: 0 }));
    for (const q of GD) q.frame = hasSpot ? mkFrames(q.look) : null;
    /* 처음 쓰일 그림은 미리, 나머지는 프레임마다 2장씩(처음 쓸 때 한꺼번에 그리느라 멈칫하지 않게) */
    const PRE = [];
    if (hasSpot) {
      for (const dr of ['F', 'B', 'L', 'R']) pFrame(dr, -1, 'idle', 0, 'normal');
      for (const dr of ['F', 'B', 'L', 'R']) for (let w = 0; w < 8; w++) PRE.push(['p', dr, w, 'walk', 0, 'normal']);
      for (const q of GD) for (const dr of ['F', 'B', 'L', 'R']) { PRE.push([q.i, dr, -1, 'idle', 0, 'normal']); for (let w = 0; w < 8; w += 2) PRE.push([q.i, dr, w, 'walk', 0, 'normal']); }
      for (const dr of ['F', 'B', 'L', 'R']) PRE.push(['p', dr, -1, 'surprised', 0, 'surprised']);
      for (let k = 0; k < 4; k++) PRE.push(['p', ['L', 'F', 'R', 'F'][k], -1, 'look', k, 'normal']);
      for (const q of GD) { PRE.push([q.i, 'F', -1, 'look', 0, 'normal'], [q.i, 'F', -1, 'phone', 0, 'normal'], [q.i, 'F', -1, 'doc', 0, 'normal'], [q.i, 'F', -1, 'wait', 0, 'normal']); }
    }

    /* ---------- 소리(전용 합성 20종 + 환경음 6 · 공통 음량 · 끝나면 정지) ---------- */
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t1); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t1 + sec); fl.Q.value = q || 1; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol; s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(); const L = { s, g: gn }; loops.push(L); return L; } catch (e) { return null; } };
    const drone = (f, vol) => { if (opt.muted || !actx) return null; try { const o = actx.createOscillator(), lfo = actx.createOscillator(), lg = actx.createGain(), gn = actx.createGain(); o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = .13; lg.gain.value = vol * .6; gn.gain.value = vol; lfo.connect(lg); lg.connect(gn.gain); o.connect(gn); gn.connect(out()); o.start(); lfo.start(); const L = { s: o, s2: lfo, g: gn }; loops.push(L); return L; } catch (e) { return null; } };
    const snd = {};
    const SFX = {
      start: () => { tone(330, .09, 'triangle', .03); tone(392, .09, 'triangle', .03, .1); tone(523, .14, 'triangle', .03, .2); },                    // 1 시작
      step: () => noise(.035, 'bandpass', 900 + Math.random() * 200, .022, 2.5),                                                                   // 2 조용한 발걸음
      stepFast: () => noise(.03, 'bandpass', 1300 + Math.random() * 200, .028, 2.5),                                                              // 3 빠른 발걸음
      gstep: v => noise(.05, 'lowpass', 420, .03 * v, 1.2),                                                                                       // 4 경비원 발걸음
      gstop: () => noise(.07, 'lowpass', 300, .025, 1.5),                                                                                          // 5 경비원 정지
      torch: () => { tone(2200, .02, 'square', .012); tone(1800, .02, 'square', .012, .05); },                                                    // 6 손전등 켜짐
      turn: () => noise(.12, 'bandpass', 1800, .012, .8, 0, 900),                                                                                  // 7 방향 바꿈
      radio: () => { noise(.18, 'bandpass', 1900, .03, 6); tone(1020, .05, 'square', .01, .2); noise(.1, 'bandpass', 2200, .025, 8, .26); },       // 8 무전기
      scan: () => tone(260, .3, 'sine', .012),                                                                                                     // 9 주변 확인
      tense: () => { tone(98, .4, 'sine', .035); tone(104, .4, 'sine', .02, .05); },                                                              // 10 긴장
      danger: () => { tone(880, .05, 'square', .012); tone(988, .05, 'square', .012, .08); },                                                     // 11 위험 접근
      found: () => { tone(1568, .08, 'square', .045); tone(1175, .12, 'square', .045, .08); noise(.25, 'highpass', 2000, .05, 1, .05); },          // 12 발견
      warn: () => tone(1400, .04, 'square', .016),                                                                                                 // 13 시간 경고
      near: () => { tone(784, .08, 'triangle', .025); tone(1046, .1, 'triangle', .025, .08); },                                                   // 14 비상구 접근
      door: () => { noise(.1, 'bandpass', 700, .04, 3); tone(147, .12, 'triangle', .03, .05); },                                                  // 15 문 열림
      pass: () => noise(.25, 'lowpass', 600, .03, 1, 0, 200),                                                                                      // 16 문 통과
      relief: () => noise(.5, 'bandpass', 500, .02, .7, 0, 250),                                                                                   // 17 안도
      success: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, 'triangle', .045, i * .08)); },                                // 18 성공
      fail: () => { tone(392, .2, 'sawtooth', .035); tone(330, .22, 'sawtooth', .035, .18); tone(262, .35, 'sawtooth', .035, .38); },             // 19 실패
      done: () => { noise(.06, 'bandpass', 600, .06, 2); tone(1318, .12, 'sine', .03, .05); }                                                    // 20 완료
    };
    const play = (n, a) => { snd[n] = (snd[n] || 0) + 1; SFX[n](a); };
    const amb = { hvac: loop('lowpass', 160, .7, .008), mood: drone(55, .012) };
    if (DEF.win && DEF.win.length) amb.city = loop('bandpass', 520, .4, .004);
    if (/[AEJB]/.test(DEF.id)) amb.pc = drone(120, .0035);
    c.cleanup(() => { loops.forEach(L => { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); if (L.s2) L.s2.stop(actx.currentTime + .2); } catch (e) {} }); loops.length = 0; });
    const ambSeen = new Set(Object.keys(amb).filter(n => amb[n]));
    let clockAt = 1, chatterAt = 6 + rnd() * 5;
    const hasClock = ART.anims.some(a => a.k === 'clock');

    /* ---------- 입력: 방향키/WASD · 가려는 곳 누르기 · 휴대폰 방향 버튼 ---------- */
    const key = {}; let down = false, mx = 0, my = 0, padX = 0, padY = 0, autoOn = false;
    const KEYS = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, KeyA: 1, KeyD: 1, KeyW: 1, KeyS: 1 };
    c.on(window, 'keydown', e => { if (KEYS[e.code]) { e.preventDefault(); key[e.code] = true; } });
    c.on(window, 'keyup', e => { key[e.code] = false; });
    const clearInput = () => { for (const k in key) key[k] = false; down = false; padX = padY = 0; pad.querySelectorAll('.sl-hold').forEach(b => b.classList.remove('sl-hold')); };
    c.on(window, 'blur', clearInput); c.on(document, 'visibilitychange', () => { if (document.hidden) clearInput(); });
    const toWorld = e => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width - MX, (e.clientY - r.top) * H / r.height - MY]; };
    c.on(cv, 'pointerdown', e => { down = true; [mx, my] = toWorld(e); if (e.pointerType === 'touch') pad.classList.add('sl-on'); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    c.on(cv, 'pointermove', e => { [mx, my] = toWorld(e); });
    c.on(cv, 'pointerup', () => { down = false; }); c.on(cv, 'pointercancel', () => { down = false; }); c.on(cv, 'lostpointercapture', () => { down = false; });
    const pad = h('div', { class: 'sl-pad' }); root.append(pad);
    for (const [cls, dx, dy, lab] of [['sl-u', 0, -1, '▲'], ['sl-d', 0, 1, '▼'], ['sl-l', -1, 0, '◀'], ['sl-r', 1, 0, '▶']]) {
      const b = h('button', { class: 'sl-pb ' + cls, type: 'button', 'aria-label': { 'sl-u': '위', 'sl-d': '아래', 'sl-l': '왼쪽', 'sl-r': '오른쪽' }[cls] }, lab); pad.append(b);
      const on = e => { e.preventDefault(); padX = dx; padY = dy; b.classList.add('sl-hold'); try { b.setPointerCapture(e.pointerId); } catch (er) {} };
      const off = () => { if (padX === dx && padY === dy) { padX = padY = 0; } b.classList.remove('sl-hold'); };
      c.on(b, 'pointerdown', on); c.on(b, 'pointerup', off); c.on(b, 'pointercancel', off); c.on(b, 'lostpointercapture', off);
    }
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) pad.classList.add('sl-on');

    /* ---------- 상태 ---------- */
    let px = PZ.start[0], py = PZ.start[1], pdir = 'B', walkT = 0, idleT = 0, moving = false, diag = '', tG = 0, ended = false, endT = 0, result = '', caughtBy = -1;
    let door = 'IDLE', doorT = 0, doorOpen = 0, nearSaid = false, dangerK = 0, dangerAt = 0, tenseAt = 0, warnSec = 99, enterK = 0, stepAcc = 0;
    const doorSeen = new Set(['IDLE']), pAnim = new Set(), gAnim = new Set(), gStates = new Set(), envSeen = new Set(), layers = new Set();
    const parts = []; let msg = null, shake = 0, flashR = 0, flashG = 0;
    const exitBox = (() => { const X = IN[0] * TS, Y = IN[1] * TS; return exitTop ? [X + 2, Y - 2, X + TS - 2, Y + 12] : [X + 10, Y + 2, X + TS + 2, Y + TS - 2]; })();
    const auto = T && T.auto ? D.solve(PZ, Math.max(PZ.maxT, budget * .9), { path: true }) : null;

    /* ---------- 판정 ---------- */
    const guardNow = t => GD.map(q => D.guardAt(q.gd, t));
    let GS = guardNow(0), CONES = GS.map(s => D.cone(G, s, PZ.half, PZ.L));
    const check = () => {
      if (T && T.god) return -1;
      for (let i = 0; i < GS.length; i++) { if (Math.hypot(px - GS[i].x, py - GS[i].y) < D.TOUCH) return 100 + i; if (D.hit(CONES[i], px, py)) return i; }
      return -1;
    };
    const lightDist = () => { let m = 999; for (const C of CONES) { const d = Math.hypot(px - C.ox, py - C.oy); if (d > C.L + 60) continue; for (const p of C.pts) m = Math.min(m, Math.hypot(px - p[0], py - p[1])); for (let k = 0; k < 6; k++) { const u = k / 6; m = Math.min(m, Math.hypot(px - (C.ox + (C.pts[0][0] - C.ox) * u), py - (C.oy + (C.pts[0][1] - C.oy) * u)), Math.hypot(px - (C.ox + (C.pts[C.pts.length - 1][0] - C.ox) * u), py - (C.oy + (C.pts[C.pts.length - 1][1] - C.oy) * u))); } } return m; };

    const caught = (who) => {
      if (ended) return; ended = true; result = 'fail'; endT = 0; caughtBy = who; setState('DETECTED'); c.pause(true);
      const gi = who >= 100 ? who - 100 : who, q = GD[gi]; if (q) { q.alarm = 1; gStates.add('DETECTED'); }
      flashR = 1; shake = .35; play('found');
      msg = { t: '앗! 경비원에게 들켰어요!', s: who >= 100 ? '경비원과 부딪혔습니다' : '손전등 불빛에 닿았습니다', col: A.PAL.danger[1], k: 0 };
      c.after(420, () => play('fail'));
      c.after(1250, () => { if (!c.over) c.fail(who >= 100 ? '“어이쿠, 거기 누구요!”\n경비원과 정면으로 부딪혔습니다.' : '“거기 누구요!”\n경비원의 손전등에 딱 걸렸습니다.'); });
    };
    const escape = () => {
      if (ended) return; ended = true; result = 'win'; endT = 0; setState('ESCAPING'); c.pause(true); play('door'); door = 'OPENING'; doorT = 0; doorSeen.add('OPENING');
      c.after(420, () => { door = 'OPEN'; doorSeen.add('OPEN'); play('relief'); });
      c.after(760, () => { door = 'ENTER'; doorSeen.add('ENTER'); play('pass'); });
      c.after(1260, () => { door = 'SUCCESS'; doorSeen.add('SUCCESS'); setState('SUCCESS'); flashG = 1; play('success'); msg = { t: '몰래 퇴근 성공!', s: `${CHAR_NAME} 님, 오늘도 무사히 퇴근!`, col: A.PAL.exit[2], k: 0 };
        for (let i = 0; i < 46; i++) parts.push({ x: exitBox[0] + 10, y: exitBox[1] + 4, vx: (Math.random() - .5) * 220, vy: -Math.random() * 200 - 40, l: 1 + Math.random() * .6, c: ['#74FFAB', '#24C66D', '#FFE4A1', '#F6BF51', '#F3F5F7'][i % 5] }); });
      c.after(1700, () => { door = 'CLOSING'; doorSeen.add('CLOSING'); play('done'); });
      c.after(2050, () => { if (!c.over) c.win(); });
    };

    /* ---------- 한 걸음(1/60초 이하) ---------- */
    const SPD = D.PSPEED;
    const stepSim = dt => {
      tG += dt;
      /* 이동 방향 */
      let dx = 0, dy = 0;
      if (key.ArrowRight || key.KeyD) dx += 1; if (key.ArrowLeft || key.KeyA) dx -= 1; if (key.ArrowDown || key.KeyS) dy += 1; if (key.ArrowUp || key.KeyW) dy -= 1;
      if (!dx && !dy && (padX || padY)) { dx = padX; dy = padY; }
      if (!dx && !dy && down) { const ex = mx - px, ey = my - (py - 10), d = Math.hypot(ex, ey); if (d > 5) { dx = ex / d; dy = ey / d; } }
      if (auto && auto.ok && !dx && !dy) { autoOn = true; const k = Math.min(auto.path.length - 1, Math.floor(tG / D.DT) + 1), tx = auto.path[k][0], ty = auto.path[k][1], ex = tx - px, ey = ty - py, d = Math.hypot(ex, ey); if (k === auto.path.length - 1) { const bx = (exitBox[0] + exitBox[2]) / 2, by = (exitBox[1] + exitBox[3]) / 2; const fx = bx - px, fy = by - py, fd = Math.hypot(fx, fy); if (fd > 1) { dx = fx / fd; dy = fy / fd; } } else if (d > .01) { const sp = Math.min(1, d / (SPD * dt)); dx = ex / d * sp; dy = ey / d * sp; } }
      const n = Math.hypot(dx, dy); moving = n > .01;
      if (moving) {
        const k = Math.min(1, n), ux = dx / n * k, uy = dy / n * k;
        const nx = px + ux * SPD * dt, ny = py + uy * SPD * dt;
        if (!D.boxHit(G, nx, py)) px = nx; if (!D.boxHit(G, px, ny)) py = ny;
        pdir = Math.abs(ux) > Math.abs(uy) * 1.05 ? (ux > 0 ? 'R' : 'L') : (uy > 0 ? 'F' : 'B');
        diag = Math.abs(ux) > .3 && Math.abs(uy) > .3 ? (uy > 0 ? 'F' : 'B') + (ux > 0 ? 'R' : 'L') : '';
        walkT += dt; idleT = 0; stepAcc += dt;
      } else { idleT += dt; diag = ''; }
      /* 경비원 · 빛 */
      GS = guardNow(tG); CONES = GS.map(s => D.cone(G, s, PZ.half, PZ.L));
      const who = check(); if (who >= 0) { caught(who); return; }
      if (px >= exitBox[0] && px <= exitBox[2] && py >= exitBox[1] && py <= exitBox[3]) escape();
    };

    /* ---------- 그리기 도우미 ---------- */
    const sprite = (f, x, y, sc = 1, alpha = 1) => { if (!f) return; const w = 24 * sc, hh = 36 * sc; g.globalAlpha = alpha; g.drawImage(f, Math.round(x - w / 2), Math.round(y - hh + 2), w, hh); g.globalAlpha = 1; };
    const fallbackBody = (x, y, col) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, 7); g.fill(); g.fillStyle = col; g.fillRect(x - 6, y - 24, 12, 22); g.fillStyle = '#f2d2b6'; g.fillRect(x - 5, y - 32, 10, 9); };
    const shadow = (x, y, w = 9) => { g.fillStyle = 'rgba(4,5,12,.42)'; g.beginPath(); g.ellipse(x, y, w, 3.2, 0, 0, 7); g.fill(); };
    const dirOf = a => { const c2 = Math.cos(a), s = Math.sin(a); return Math.abs(c2) >= Math.abs(s) * .9 ? (c2 > 0 ? 'R' : 'L') : (s > 0 ? 'F' : 'B'); };
    const SUBS = ['idle', 'wait', 'radio', 'check', 'scratch', 'yawn', 'talk'];

    const drawGuard = (q, s, sx, sy, alpha) => {
      const gd = q.gd, big = D.GUARDS[gd.design].id === 'big', sc = big ? 1.14 : 1, t = tG;
      let dir = dirOf(s.a), pose = 'idle', walkF = -1, tt = 0, expr = 'normal', name;
      if (q.alarm) { dir = dirOf(Math.atan2(py - s.y, px - s.x)); if (endT > .55) { pose = 'found'; tt = Math.min(11, 3 + Math.floor((endT - .55) * 10)); name = 'point'; } else { pose = 'surprised'; expr = 'surprised'; name = 'detect_' + dir; } }
      else if (s.seg === 'move') { dir = dirOf(s.h); walkF = Math.floor(q.walkT * 9) % 8 & ~1; pose = 'walk'; name = s.st === 'PATROL_RESUME' ? 'resume' : 'walk_' + dir; }
      else if (s.seg === 'turn') { dir = dirOf(s.h); name = 'turn'; }
      else {
        if (s.st === 'PATROL_SCAN') { pose = 'look'; tt = Math.floor(t * 2.2) % 4; name = gd.rot === 4 || gd.rot === 9 ? 'sweep' : 'scan'; }
        else { const sub = q.sub; name = sub === 'idle' ? 'idle_' + dir : sub; pose = { idle: 'idle', wait: 'wait', radio: 'phone', check: 'doc', scratch: 'wrong', yawn: 'happy', talk: 'talk' }[sub]; tt = Math.floor(t * (pose === 'wrong' ? 10 : 2.2)) % (pose === 'wrong' ? 8 : 4); if (pose === 'talk') tt = Math.floor(t * 5) % 2; if (pose === 'happy') { tt = Math.floor(t * 2) % 4; expr = 'smile'; } }
      }
      if (q.notice > 0 && !q.alarm) name = 'notice';
      gAnim.add(name); if (!q.alarm) gStates.add(s.st);
      const f = q.frame ? q.frame(dir, walkF, pose, tt, expr) : null;
      /* 손전등: 손 → 렌즈 */
      const a = s.a, hx2 = sx + Math.cos(a) * 7, hy = sy - 13 * sc + Math.sin(a) * 3.5, behind = dir === 'B';
      shadow(sx, sy, big ? 11 : 9);
      if (behind) A.drawTorch(g, hx2, hy, a, true, t);
      g.globalAlpha = alpha; if (f) sprite(f, sx, sy, sc); else fallbackBody(sx, sy, '#365577'); g.globalAlpha = 1;
      if (!behind) A.drawTorch(g, hx2, hy, a, true, t);
      g.fillStyle = '#F2D2B6'; g.fillRect(Math.round(hx2 - 1), Math.round(hy - 1), 2, 2);   // 손
      q.lens = [hx2 + Math.cos(a) * 7, hy + Math.sin(a) * 7];
      if (q.alarm) { const k = Math.min(1, endT * 6); txt('!', sx, sy - 44 * sc - k * 4, 22, A.PAL.danger[1], 'center', '#14151E'); }
      else if (q.notice > 0) txt('?', sx, sy - 42 * sc, 14, '#FFE4A1', 'center', '#14151E');
      else if (pose === 'phone' && Math.floor(t * 2) % 2) txt('…', sx + 10, sy - 40, 11, '#73A9D0', 'center', '#14151E');
    };
    const drawPlayer = (sx, sy, alpha) => {
      let pose = 'idle', walkF = -1, tt = 0, expr = 'normal', dir = pdir, name;
      const ld = lightDist(), rem = (c.limit - c.elapsed()) / 1000;
      if (result === 'fail') { const gs = GS[caughtBy >= 100 ? caughtBy - 100 : caughtBy]; if (gs) dir = dirOf(Math.atan2(gs.y - py, gs.x - px)); pose = 'surprised'; expr = 'surprised'; tt = Math.floor(endT * 6) % 2; name = 'caught_' + dir; }
      else if (result === 'win') { if (door === 'ENTER') { dir = exitTop ? 'B' : 'R'; pose = 'walk'; walkF = Math.floor(endT * 10) % 8; expr = 'smile'; name = 'enter_door'; } else if (door === 'OPENING') { pose = 'found'; dir = 'F'; tt = Math.min(11, Math.floor(endT * 26)); name = 'success_jump'; } else { pose = 'happy'; expr = 'smile'; tt = Math.floor(endT * 6) % 4; dir = 'F'; name = 'relief'; } }
      else if (moving) { pose = 'walk'; walkF = Math.floor(walkT * 10) % 8; if (door === 'APPROACH') { expr = 'smile'; name = 'exit_smile_walk'; } else if (rem <= 5) { expr = 'surprised'; name = 'time_panic'; } else if (diag) name = 'diag_' + diag; else name = 'walk_' + dir; if (diag) dir = diag[1]; }
      else if (ld < 30) { name = 'hold_breath'; }
      else if (idleT > 2.5) { pose = 'look'; tt = Math.floor(idleT * 1.6) % 4; dir = ['L', 'F', 'R', 'F'][tt]; name = 'look_around'; }
      else name = 'idle_' + dir;
      if (!ended && moving && ld < 30) pAnim.add('nervous');
      pAnim.add(name);
      shadow(sx, sy);
      if (alpha >= 1 && result !== 'win') { g.strokeStyle = `rgba(140,225,255,${.32 + .12 * Math.sin(tG * 4)})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(sx, sy, 11, 4.2, 0, 0, 7); g.stroke(); }
      const f = pFrame ? pFrame(dir, walkF, pose, tt, expr) : null;
      if (f) sprite(f, sx, sy, 1, alpha); else fallbackBody(sx, sy, '#2A2D3A');
      if (alpha < 1) return;
      if (tG < 3 && !ended) { const k = Math.min(1, (3 - tG) * 2); g.globalAlpha = k; rr(sx - 11, sy - 58, 22, 15, 5, '#F6BF51', '#8A5A18'); g.fillStyle = '#F6BF51'; g.beginPath(); g.moveTo(sx - 4, sy - 43.5); g.lineTo(sx + 4, sy - 43.5); g.lineTo(sx, sy - 39); g.fill(); txt('나', sx, sy - 50.5, 10, '#18243D', 'center'); g.globalAlpha = 1; }
      if (!ended && ld < 30) { g.fillStyle = '#9AD8FF'; g.fillRect(Math.round(sx + 7), Math.round(sy - 33 + Math.sin(tG * 6) * 1.5), 2, 3); if (!moving) txt('…', sx, sy - 42, 11, '#F3F5F7', 'center', '#14151E'); }
    };

    /* ---------- 한 프레임 ---------- */
    let fc = 0, lastFr = 0; const frT = [];
    const render = dt => {
      fc++;
      const sx0 = MX + (shake > 0 ? (Math.random() - .5) * 6 * shake : 0), sy0 = MY + (shake > 0 ? (Math.random() - .5) * 4 * shake : 0);
      g.fillStyle = '#0D1020'; g.fillRect(0, 0, W, H);
      g.drawImage(ART.floor, sx0, sy0 - TOP); layers.add('ambient');
      /* 손전등 빛(바닥) */
      g.save(); g.translate(sx0, sy0);
      CONES.forEach((C, i) => { const q = GD[i]; A.drawCone(g, C, q.lens ? [q.lens[0] - sx0, q.lens[1] - sy0] : null, 1, !!q.alarm); });
      g.restore(); layers.add('torch');
      /* 줄마다: 벽 · 가구 → 움직이는 것 → 문 → 사람 */
      const ents = GD.map((q, i) => ({ y: GS[i].y, q, s: GS[i] }));
      const pEnt = { y: py, me: true }; if (!(result === 'win' && door === 'CLOSING')) ents.push(pEnt);
      ents.sort((a, b) => a.y - b.y);
      let ei = 0;
      for (let row = 0; row < D.H; row++) {
        g.drawImage(ART.rows[row].c, sx0, sy0 + row * TS - TOP);
        g.save(); g.translate(sx0, sy0 - TOP);
        for (const a of ART.anims) if (a.row === row) { A.anim(g, a, tG + fc * 0); envSeen.add(a.k); }
        if (row === EX[1]) { A.drawDoor(g, EX[0], EX[1], exitTop, door, doorOpen, tG + endT); envSeen.add('exit_sign'); envSeen.add('exit_glow'); }
        g.restore();
        if (row === 0 && hasClock && !ended) { clockAt -= dt; if (clockAt <= 0) { clockAt = 1; tone(2400, .01, 'square', .004); ambSeen.add('clock'); } }
        while (ei < ents.length && Math.floor(ents[ei].y / TS) <= row) { const e = ents[ei++]; if (e.me) { if (!(result === 'win' && (door === 'SUCCESS'))) drawPlayer(sx0 + px, sy0 + py, result === 'win' ? Math.max(0, 1 - enterK) : 1); } else drawGuard(e.q, e.s, sx0 + e.s.x, sy0 + e.s.y, 1); }
      }
      while (ei < ents.length) { const e = ents[ei++]; if (e.me) drawPlayer(sx0 + px, sy0 + py, 1); else drawGuard(e.q, e.s, sx0 + e.s.x, sy0 + e.s.y, 1); }
      layers.add('lamp').add('desk_lamp').add('screen').add('window').add('shadow');
      /* 가구 위로 넘어가는 빛(약하게) — 판정 모양 그대로 */
      g.save(); g.translate(sx0, sy0); CONES.forEach((C, i) => A.drawCone(g, C, null, .28, !!GD[i].alarm)); g.restore();
      /* 가려진 주인공 윤곽(반투명) */
      if (!ended || result === 'fail') drawPlayer(sx0 + px, sy0 + py, .28);
      /* 비상구 이름표(실제 위치) */
      { const pul = .5 + .5 * Math.sin(tG * (door === 'APPROACH' ? 7 : 2.6)), lx = exitTop ? sx0 + EX[0] * TS + 12 : sx0 + EX[0] * TS - 26, ly = exitTop ? sy0 - 13 : sy0 + EX[1] * TS - 34;
        g.save(); g.shadowColor = 'rgba(60,255,150,.9)'; g.shadowBlur = 8 + pul * 8; rr(lx - 25, ly - 8, 50, 16, 5, door === 'IDLE' ? A.PAL.exit[0] : A.PAL.exit[1], A.PAL.exit[2]); g.restore();
        txt('비상구', lx, ly + .5, 11, '#F3F5F7', 'center'); }
      layers.add('exit');
      g.drawImage(ART.vignette, sx0, sy0 - TOP);
      /* 입자 */
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.l -= dt; if (p.l <= 0) { parts.splice(i, 1); continue; } p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle = p.c; g.fillRect(Math.round(sx0 + p.x), Math.round(sy0 + p.y), 3, 3); }
      /* 위험: 빛이 가까우면 붉은 테두리 */
      const dk2 = Math.max(dangerK, flashR); if (dk2 > .01) { const gr = g.createRadialGradient(W / 2, H / 2 + 30, H * .3, W / 2, H / 2 + 30, W * .6); gr.addColorStop(0, 'rgba(228,72,67,0)'); gr.addColorStop(1, `rgba(228,72,67,${.5 * dk2})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      if (flashG > .01) { const gr = g.createRadialGradient(W / 2, H / 2 + 30, H * .3, W / 2, H / 2 + 30, W * .6); gr.addColorStop(0, 'rgba(36,198,109,0)'); gr.addColorStop(1, `rgba(36,198,109,${.45 * flashG})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
      hud();
      if (msg) { msg.k = Math.min(1, msg.k + dt * 5); const s = .7 + .3 * msg.k, y = 300; g.save(); g.translate(W / 2, y); g.scale(s, s); rr(-200, -40, 400, 80, 18, 'rgba(14,18,34,.88)', msg.col); txt(msg.t, 0, -10, 28, msg.col, 'center', '#0A0C16'); txt(msg.s, 0, 20, 13, '#F3F5F7', 'center'); g.restore(); }
    };
    /* 위 배너 + HUD(비상구 위치 · 맵 · 남은 시간) */
    const banner = (() => { const [bc, bq] = A.mk(W * 2, 112); bq.scale(2, 2); const gr = bq.createLinearGradient(0, 4, 0, 50); gr.addColorStop(0, A.PAL.gold[2]); gr.addColorStop(.5, A.PAL.gold[1]); gr.addColorStop(1, A.PAL.gold[0]);
      bq.fillStyle = 'rgba(0,0,0,.35)'; bq.beginPath(); bq.roundRect ? bq.roundRect(112, 7, 628, 44, 12) : bq.rect(112, 7, 628, 44); bq.fill(); bq.fillStyle = gr; bq.beginPath(); bq.roundRect ? bq.roundRect(110, 4, 632, 44, 12) : bq.rect(110, 4, 632, 44); bq.fill();
      bq.strokeStyle = '#8A5A18'; bq.lineWidth = 2; bq.stroke(); bq.fillStyle = '#18243D'; bq.textAlign = 'center'; bq.textBaseline = 'middle'; bq.font = `bold 19px ${FNT}`; bq.fillText('손전등 불빛을 피해 비상구까지 가라', W / 2, 19);
      bq.font = `bold 10.5px ${FNT}`; bq.fillStyle = '#3A2A10'; bq.fillText('방향키로 이동(가려는 곳을 누르고 있어도 됩니다) · 불빛에 닿으면 실패', W / 2, 38); return bc; })();
    const hud = () => {
      g.fillStyle = 'rgba(13,16,32,.92)'; g.fillRect(0, 0, W, 92);
      g.drawImage(banner, 0, 0, W, 56);
      /* 왼쪽: 비상구 칩(실제 위치) */
      rr(18, 60, 184, 26, 9, A.PAL.hud[0], A.PAL.hud[2]); rr(24, 64, 18, 18, 4, A.PAL.exit[0]); g.fillStyle = '#F3F5F7'; g.fillRect(29, 67, 3, 3); g.fillRect(31, 70, 4, 1); g.fillRect(30, 72, 3, 3); g.fillRect(36, 67, 3, 12);
      txt(`비상구는 ${exitWord}`, 48, 73.5, 13, '#F3F5F7', 'left', null, 148);
      /* 가운데: 맵 · 난이도 · 주인공 */
      txt(`${DEF.name} · ${'★'.repeat(DEF.star)} · ${D.DIFF[diff].name}`, W / 2, 66, 11, '#FFE4A1', 'center', null, 360);
      txt(`${CHAR_NAME} 퇴근 작전 · 경비원 ${GD.length}명 순찰 중`, W / 2, 81, 10, '#9AB0D0', 'center', null, 360);
      /* 오른쪽: 남은 시간(10초 이하 주황, 5초 이하 빨강) */
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), col = rem <= 5 ? A.PAL.danger[1] : rem <= 10 ? '#FF9A3C' : '#F3F5F7';
      rr(650, 60, 184, 26, 9, A.PAL.hud[0], rem <= 10 ? col : A.PAL.hud[2]);
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(668, 73, 7, 0, 7); g.stroke(); g.beginPath(); g.moveTo(668, 73); g.lineTo(668, 68); g.moveTo(668, 73); g.lineTo(672, 75); g.stroke();
      const mm = Math.floor(Math.ceil(rem) / 60), ss = Math.ceil(rem) % 60; txt(`제한 시간 ${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`, 682, 73.5, 13, col, 'left');
      layers.add('hud');
    };

    /* ---------- 주 루프 ---------- */
    setState('PLAYING'); play('start'); c.after(150, () => play('torch'));
    let wasNear = false;
    c.frame(dt => {
      const now = performance.now(); if (lastFr) frT.push(now - lastFr); lastFr = now; if (frT.length > 600) frT.shift();
      /* 미리 그리기(프레임당 2장) */
      for (let k = 0; k < 2 && PRE.length; k++) { const [who, dr, w, pose, tt, ex] = PRE.shift(); (who === 'p' ? pFrame : GD[who].frame)(dr, w, pose, tt, ex); }
      if (!ended) {
        const n = Math.max(1, Math.ceil(dt * 60 - 1e-6)), sub = dt / n;
        for (let i = 0; i < n && !ended; i++) stepSim(sub);
      }
      if (!ended) {
        /* 경비원 동작 · 소리 */
        GD.forEach((q, i) => { const s = GS[i]; if (s.seg === 'move') q.walkT += dt * (q.gd.k || 1); const segKey = s.seg + Math.round(s.x) + ',' + Math.round(s.y);
          if (segKey !== q.lastSeg) { const prev = q.lastSeg; q.lastSeg = segKey; if (s.seg === 'wait') { q.sub = SUBS[Math.floor(Math.abs(Math.sin(s.x * 12.9 + s.y * 78.2 + q.i * 3.1 + Math.floor(tG / 7))) * 7) % 7]; if (prev) play('gstop'); if (s.st === 'PATROL_SCAN') play('scan'); if (q.sub === 'radio') play('radio'); }
            else if (s.seg === 'turn' && Math.hypot(s.x - px, s.y - py) < 260) play('turn'); }
          const d = Math.hypot(s.x - px, s.y - py), front = Math.abs(D.wrapA(Math.atan2(py - s.y, px - s.x) - s.a)) < 1.2;
          /* '?' 표시만(행동은 그대로 — 추격 · 가속 없음) */
          if (q.notice > 0) q.notice = Math.max(0, q.notice - dt); else if (!ended && d < 70 && front) q.notice = .6;
          if (s.seg === 'move' && Math.floor(q.walkT * 4.5) !== Math.floor((q.walkT - dt * (q.gd.k || 1)) * 4.5)) { const v = Math.max(0, 1 - d / 420); if (v > .05) play('gstep', v); } });
        /* 내 발소리 */
        const rem = (c.limit - c.elapsed()) / 1000;
        if (moving && stepAcc >= (rem <= 10 ? .24 : .32)) { stepAcc = 0; play(rem <= 10 ? 'stepFast' : 'step'); }
        /* 위험 · 긴장 */
        const ld = lightDist(); dangerK += ((ld < 40 ? 1 - ld / 40 : 0) - dangerK) * Math.min(1, dt * 8);
        if (ld < 40) { dangerAt -= dt; if (dangerAt <= 0) { dangerAt = .5; play('danger'); } } else dangerAt = 0;
        if (ld < 90) { tenseAt -= dt; if (tenseAt <= 0) { tenseAt = 1.6; play('tense'); } }
        if (rem <= 10 && Math.ceil(rem) < warnSec) { warnSec = Math.ceil(rem); if (warnSec > 3) play('warn'); }
        /* 무전 잡음(환경음) */
        chatterAt -= dt; if (chatterAt <= 0) { chatterAt = 7 + Math.random() * 6; noise(.12, 'bandpass', 2400, .006, 6); ambSeen.add('radio'); }
        /* 비상구 접근 */
        const near = Math.hypot(px - (exitBox[0] + exitBox[2]) / 2, py - (exitBox[1] + exitBox[3]) / 2) < TS * 3.2;
        if (near && !wasNear) { door = 'APPROACH'; doorSeen.add('APPROACH'); if (!nearSaid) { nearSaid = true; play('near'); } } else if (!near && wasNear && door === 'APPROACH') door = 'IDLE';
        wasNear = near;
      } else {
        endT += dt; flashR = Math.max(0, flashR - dt * 1.2); flashG = Math.max(0, flashG - dt * .9); shake = Math.max(0, shake - dt); dangerK = Math.max(0, dangerK - dt * 2);
        if (result === 'win') { if (door === 'OPENING' || door === 'OPEN') doorOpen = Math.min(1, doorOpen + dt / .4); if (door === 'ENTER') { enterK = Math.min(1, enterK + dt / .5); const tx = exitTop ? (exitBox[0] + exitBox[2]) / 2 : exitBox[2] + 6, ty = exitTop ? exitBox[1] - 8 : (exitBox[1] + exitBox[3]) / 2; px += (tx - px) * Math.min(1, dt * 6); py += (ty - py) * Math.min(1, dt * 6); } if (door === 'CLOSING') doorOpen = Math.max(0, doorOpen - dt / .3); }
        if (result === 'fail') { const q = GD[caughtBy >= 100 ? caughtBy - 100 : caughtBy]; if (q) { /* 들킨 경비원은 손전등을 주인공 쪽으로 천천히(0.25초) */ const s = GS[q.i], want = Math.atan2(py - s.y, px - s.x), da = D.wrapA(want - s.a); s.a += da * Math.min(1, dt / .25); CONES[q.i] = D.cone(G, s, PZ.half, PZ.L); } }
      }
      render(dt);
    });

    /* ---------- 테스트 연결 · 사용 기록 ---------- */
    window.__toegun = window.__toegun || {};
    window.__toegun.stealth = {
      info: () => ({ caughtBy, remain: (c.limit - c.elapsed()) / 1000, map: DEF.id, mi, diff, budget, maxT: PZ.maxT, bestT: PZ.bestT, tries: PZ.tries, fallback: PZ.fallback, genMs, char: CI, charName: CHAR_NAME, exit: EX, exitWord, start: PZ.start, inner: IN, px, py, tG, state, result, door, ended,
        guards: PZ.guards.map((gd, i) => ({ route: gd.ri, pat: gd.pat, patName: D.PATROL[gd.pat], design: D.GUARDS[gd.design].id, rot: gd.rot, rotName: D.ROT[gd.rot], k: +gd.k.toFixed(3), P: +gd.S.P.toFixed(2), st: GS[i] && GS[i].st, x: GS[i] && GS[i].x, y: GS[i] && GS[i].y, a: GS[i] && GS[i].a })),
        cones: CONES.map(C => ({ ox: C.ox, oy: C.oy, a: C.a, half: C.half, pts: C.pts.map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]) })), auto: auto ? { ok: auto.ok, t: auto.t, n: auto.path && auto.path.length, p: auto.path && auto.path.slice(0, 30) } : null, autoOn,
        frames: frT.slice(), mz: { W, H, MX, MY } }),
      hitAt: (x, y) => CONES.some(C => D.hit(C, x, y)),
      teleport: (x, y) => { px = x; py = y; },
      states: () => [...states]
    };
    c.cleanup(() => { setState('DISPOSED'); });
    c.cleanup(() => {
      const cv2 = window.__stealthCov = window.__stealthCov || { maps: [], patrols: [], rots: [], designs: [], gStates: [], gAnims: [], pAnims: [], env: [], props: [], snd: {}, amb: [], doors: [], layers: [], states: [], chars: [], results: [] };
      const add2 = (arr, it) => { for (const v of it) if (!arr.includes(v)) arr.push(v); };
      add2(cv2.maps, [DEF.id]); add2(cv2.patrols, PZ.guards.map(gd => gd.pat)); add2(cv2.rots, PZ.guards.map(gd => gd.rot)); add2(cv2.designs, PZ.guards.map(gd => D.GUARDS[gd.design].id));
      add2(cv2.gStates, gStates); add2(cv2.gAnims, gAnim); add2(cv2.pAnims, pAnim); add2(cv2.env, envSeen); add2(cv2.props, A.USED); add2(cv2.amb, ambSeen); add2(cv2.doors, doorSeen); add2(cv2.layers, layers); add2(cv2.states, states); add2(cv2.chars, [CI]); cv2.results.push(result || 'timeout');
      for (const k in snd) cv2.snd[k] = (cv2.snd[k] || 0) + snd[k];
      if (window.__toegun && window.__toegun.stealth) delete window.__toegun.stealth;
    });
    const P_ANIMS = [['idle_F', 'F', -1, 'idle', 0, 'normal'], ['idle_B', 'B', -1, 'idle', 0, 'normal'], ['idle_L', 'L', -1, 'idle', 0, 'normal'], ['idle_R', 'R', -1, 'idle', 0, 'normal'],
      ['walk_F', 'F', 2, 'walk', 0, 'normal'], ['walk_B', 'B', 2, 'walk', 0, 'normal'], ['walk_L', 'L', 2, 'walk', 0, 'normal'], ['walk_R', 'R', 2, 'walk', 0, 'normal'],
      ['diag_FL', 'L', 5, 'walk', 0, 'normal'], ['diag_FR', 'R', 5, 'walk', 0, 'normal'], ['diag_BL', 'L', 6, 'walk', 0, 'normal'], ['diag_BR', 'R', 6, 'walk', 0, 'normal'],
      ['look_around', 'L', -1, 'look', 1, 'normal'], ['nervous', 'F', 3, 'walk', 0, 'normal'], ['hold_breath', 'F', -1, 'idle', 2, 'normal'],
      ['caught_F', 'F', -1, 'surprised', 0, 'surprised'], ['caught_B', 'B', -1, 'surprised', 0, 'surprised'], ['caught_L', 'L', -1, 'surprised', 0, 'surprised'], ['caught_R', 'R', -1, 'surprised', 0, 'surprised'],
      ['exit_smile_walk', 'B', 4, 'walk', 0, 'smile'], ['enter_door', 'B', 1, 'walk', 0, 'smile'], ['relief', 'F', -1, 'happy', 1, 'smile'], ['success_jump', 'F', -1, 'found', 5, 'normal'], ['time_panic', 'R', 3, 'walk', 0, 'surprised']];
    const G_ANIMS = [['idle_F', 'F', -1, 'idle', 0, 'normal'], ['idle_B', 'B', -1, 'idle', 0, 'normal'], ['idle_L', 'L', -1, 'idle', 0, 'normal'], ['idle_R', 'R', -1, 'idle', 0, 'normal'],
      ['walk_F', 'F', 2, 'walk', 0, 'normal'], ['walk_B', 'B', 2, 'walk', 0, 'normal'], ['walk_L', 'L', 2, 'walk', 0, 'normal'], ['walk_R', 'R', 2, 'walk', 0, 'normal'],
      ['turn', 'L', -1, 'idle', 0, 'normal'], ['scan', 'F', -1, 'look', 2, 'normal'], ['sweep', 'R', -1, 'look', 3, 'normal'], ['wait', 'F', -1, 'wait', 0, 'normal'], ['radio', 'F', -1, 'phone', 0, 'normal'],
      ['check', 'F', -1, 'doc', 0, 'normal'], ['scratch', 'F', -1, 'wrong', 2, 'normal'], ['yawn', 'F', -1, 'happy', 2, 'smile'], ['talk', 'F', -1, 'talk', 1, 'normal'], ['notice', 'F', -1, 'look', 0, 'normal'], ['resume', 'R', 0, 'walk', 0, 'normal'],
      ['detect_F', 'F', -1, 'surprised', 0, 'surprised'], ['detect_B', 'B', -1, 'surprised', 0, 'surprised'], ['detect_L', 'L', -1, 'surprised', 0, 'surprised'], ['detect_R', 'R', -1, 'surprised', 0, 'surprised'], ['point', 'F', -1, 'found', 6, 'normal']];
    if (T && T.sheet === 'anims' && hasSpot) {
      const sh = document.createElement('canvas'), cols = 12, cw = 56, chh = 66; sh.width = cols * cw; sh.height = 8 * chh + 30 + 9 * 50; const q = sh.getContext('2d'); q.fillStyle = '#1A1D2A'; q.fillRect(0, 0, sh.width, sh.height); q.imageSmoothingEnabled = false;
      q.fillStyle = '#F6BF51'; q.font = 'bold 12px sans-serif'; q.fillText(`주인공(${CHAR_NAME}) 동작 24 · 경비원 동작 24 · 경비원 디자인 8 · 직원 9`, 6, 16);
      const cell = (f, i, row, name, sc = 1) => { const x = (i % cols) * cw, y = 26 + row * chh; q.fillStyle = '#2A2E40'; q.fillRect(x + 1, y + 1, cw - 2, chh - 2); q.drawImage(f, x + cw / 2 - 18 * sc, y + 2, 36 * sc, 54 * sc); q.fillStyle = '#E4E8F4'; q.font = '8px sans-serif'; q.fillText(name, x + 3, y + chh - 4); };
      P_ANIMS.forEach((a, i) => cell(pFrame(a[1], a[2], a[3], a[4], a[5]), i, Math.floor(i / cols), a[0]));
      const gl0 = mkFrames(guardLook(0)); G_ANIMS.forEach((a, i) => cell(gl0(a[1], a[2], a[3], a[4], a[5]), i, 2 + Math.floor(i / cols), a[0]));
      D.GUARDS.forEach((gd, i) => cell(mkFrames(guardLook(i))('F', -1, 'idle', 0, 'normal'), i, 4, gd.name.replace(' 경비원', '')));
      for (let k = 1; k <= 9; k++) { const L = SPOT.spotLook(SPOT.spotStaff(k, 0)); delete L.held; cell(mkFrames(L)('F', -1, 'idle', 0, 'normal'), k - 1, 5, SPOT.SPOT_CHARACTERS[k].name); }
      sh.className = 'sl-sheet'; sh.style.cssText = 'position:absolute;left:0;top:0;z-index:20;width:' + sh.width + 'px'; root.append(sh);
    }
    if (T && T.sheet === 'props') { const sc = A.sheetProps(); sc.className = 'sl-sheet'; sc.style.cssText = 'position:absolute;left:0;top:0;z-index:20;width:' + sc.width + 'px;background:#222'; root.append(sc); }
  } });
