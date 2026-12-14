/* ==== 드론 택배(lander) v5.8 리마스터 ==== */
add({ id: 'lander', name: '드론 택배', cmd: '옥상 착륙장에 살살 내려앉혀라', hint: '스페이스·클릭으로 상승 분사 · ← → 이동 · 빠르게 닿으면 추락', boss: '옥상에 드론 택배가 온다는데, 받아 오게.', time: 18, need: 14, lv: 3, icon: '🚁',
  setup(root, c) {
    /* v5.8 remaster: 한 화면 착륙 → 지력상사 사옥에서 최종 착륙장까지 10구역 횡스크롤 배송. 조작(누르는 동안 분사 · ← →) · 착륙 판정(속도 · 위치) · 제한시간 18초는 그대로.
       맵 · 물리 · 충돌은 LANDER(node 검증과 같은 코드), 그림은 LANDER_ART(코드로 찍은 도트). 화면 = 안내 띠 · HUD · 본 화면(426×180칸을 2배) · 하단 3칸 */
    if (!document.getElementById('drn-css')) document.head.append(h('style', { id: 'drn-css' }, LANDER_CSS));
    const L = LANDER, A = LANDER_ART, C = L.C, PAL = A.PAL, T = window.__landerTest || null;
    const W = 852, H = 548, VW = A.VW, VH = A.VH, VY = 78, FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    const relax = !!c.relax, SAFE = relax ? C.SAFE_RELAX : C.SAFE, MPS = 14;   // 도트 14칸 = 1m(속도 표시용)
    root.classList.add('drn-root');
    const cv = h('canvas', { class: 'drn-cv', width: W * 2, height: H * 2 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    const [buf, q] = A.mk(VW, VH), [dc, dq] = A.mk(64, 48);
    const clampv = (v, a, b) => Math.max(a, Math.min(b, v));
    const txt = (s, x, y, sz, col, al = 'left', maxW = 0) => { g.font = `bold ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 7 && g.measureText(s).width > maxW) { k -= .5; g.font = `bold ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };

    /* ---------- 미리 그려 두는 그림(정적 배경 7겹) ---------- */
    const SKY = A.sky(), STARS = A.starsLayer(), CLOUD = A.cloudsLayer(), WORLD = A.world(), FG = A.foreground();
    const FAR = A.cityLayer(.2, ['#24233E', '#292848', '#2E2C50', '#4B4568'], [58, 56], 11, true), MID = A.cityLayer(.45, ['#353355', '#39375B', '#3F3C62', '#5F527A'], [24, 44], 23, false);
    const rr = A.rng(5), FLICK = []; for (let k = 0; k < 16 && WORLD.wins.length; k++) { const w = WORLD.wins[Math.floor(rr() * WORLD.wins.length)]; FLICK.push({ w, ph: rr() * 9, sp: .25 + rr() * .4 }); }
    const LABELS = A.labels(), PROPS_ANIM = L.PROPS.filter(p => A.ANIM[p.k]), GUIDES = L.PROPS.filter(p => p.k === 'guide_light');
    const BEACONS = L.PROPS.filter(p => p.k === 'beacon').map(p => [p.x + 1, p.base - 5]).concat(L.PROPS.filter(p => p.k === 'antenna_l').map(p => [p.x + 1, p.base - 23]), [[L.CRANE.mast + 3, L.CRANE.top - 11]]);
    const STEAM = L.PROPS.filter(p => p.k === 'vent_round').map(p => [p.x + 4, p.base - 9]), SMOKE = L.PROPS.filter(p => p.k === 'stack').map(p => [p.x + 3, p.base - 24]), LAMPS = L.PROPS.filter(p => p.k === 'work_light'), TREES = L.PROPS.filter(p => p.k === 'tree_s' || p.k === 'plant_round');

    /* ---------- 소리(전용 합성 · 공통 음소거 따름 · 모두 짧은 한 번짜리라 끝나면 잔음 없음) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.2);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const SND = {
      start: () => { tone(220, .07, 'square', .022); tone(330, .07, 'square', .022, .07); tone(494, .1, 'square', .022, .14); },          // 시동
      prop: () => tone(92 + Math.random() * 8, .08, 'sawtooth', .005),                                                                      // 프로펠러 기본
      accel: () => { tone(170, .05, 'sawtooth', .01); tone(230, .06, 'sawtooth', .008, .04); },                                             // 가속
      thrust: () => noise(.09, 'bandpass', 900, .028, .9),                                                                                  // 상승 분사
      brake: () => noise(.14, 'lowpass', 520, .03),                                                                                         // 감속
      low: () => { tone(988, .07, 'square', .022); tone(740, .09, 'square', .022, .1); },                                                   // 배터리 부족
      warn: () => { tone(1320, .04, 'square', .016); tone(1320, .04, 'square', .016, .08); },                                               // 장애물 경고
      check: () => { tone(1175, .05, 'triangle', .028); tone(1568, .08, 'triangle', .028, .05); },                                          // 체크포인트
      approach: () => { tone(660, .07, 'sine', .03); tone(880, .09, 'sine', .03, .08); },                                                   // 착륙장 접근
      soft: () => { noise(.18, 'lowpass', 300, .05); tone(523, .08, 'triangle', .03, .02); },                                               // 안전 착륙
      hard: () => { noise(.25, 'lowpass', 220, .08); tone(110, .2, 'sawtooth', .04); },                                                     // 위험 착륙
      hit: () => { noise(.2, 'highpass', 1200, .06); tone(160, .12, 'square', .04); },                                                      // 충돌
      crash: () => { noise(.5, 'lowpass', 400, .09, .7); tone(196, .2, 'sawtooth', .04, .05); tone(98, .32, 'sawtooth', .04, .2); },        // 추락
      done: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .034, i * .08)); },                                   // 배송 완료
      wind: () => noise(1, 'lowpass', 260, .012, .5),                                                                                       // 환경: 바람
      city: () => tone(392 + Math.random() * 40, .22, 'sine', .004),                                                                        // 환경: 먼 도시
      vent: () => noise(.5, 'bandpass', 180, .012, 2),                                                                                      // 환경: 환기 설비
      crane: () => { tone(140, .05, 'square', .01); tone(152, .05, 'square', .01, .12); }                                                   // 환경: 크레인
    };

    /* ---------- 상태 ---------- */
    const s = L.newState(); if (T && T.start) Object.assign(s, T.start);
    const ph = (T && T.ph) || Array.from({ length: 6 }, () => Math.random() * Math.PI * 2);
    const ACT = []; for (const th of [0, 1]) for (const ax of [-1, 0, 1]) ACT.push({ th: !!th, ax });
    let t = 0, simT = 0, acc = 0, steps = 0, ended = null, endT = 0, endWhy = '', perfect = false, camX = 0, shake = 0;
    let swing = 0, swingV = 0, lastVx = 0, tilt = 0, takeoff = 0, wasRest = s.rest, started = false, state = 'IDLE', lastState = '', danger = null, padMode = 'idle', warn = '', approachSaid = false;
    let lowSaid = 0, warnCd = 0, thrCd = 0, propCd = 0, envCd = [1.2, 3, 2, 1.5], lastAx = 0, crash = null, box = null, flash = 0;
    const passed = L.CHECKS.map(() => false); let nChk = 0;
    camX = clampv(s.x - VW * .38, 0, C.W - VW);

    /* ---------- 입력: 누르는 동안 분사(스페이스 · ↑ · 화면 아무 데나) · ← → / A D · 화면 아래 버튼(여러 손가락 동시) ---------- */
    const keys = {}, ptrs = new Map();
    const BTN = { L: { x: 16, y: 466, w: 58, h: 46, lab: '←' }, R: { x: 80, y: 466, w: 58, h: 46, lab: '→' }, T: { x: 146, y: 466, w: 108, h: 46, lab: '분사' } };
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const btnAt = (x, y) => { for (const k in BTN) { const b = BTN[k]; if (x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 3 && y <= b.y + b.h + 3) return k; } return null; };
    const release = () => { for (const k in keys) keys[k] = false; ptrs.clear(); };
    c.on(window, 'keydown', e => { if (/^(Arrow|Space|Key[WASD]$)/.test(e.code)) e.preventDefault(); keys[e.code] = true; });
    c.on(window, 'keyup', e => { keys[e.code] = false; });
    c.on(window, 'blur', release);
    c.on(document, 'visibilitychange', () => { if (document.hidden) release(); });
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const [x, y] = lxy(e); ptrs.set(e.pointerId, btnAt(x, y) || 'T'); });
    const up = e => { ptrs.delete(e.pointerId); };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    c.on(cv, 'contextmenu', e => e.preventDefault());
    const held = k => { for (const v of ptrs.values()) if (v === k) return true; return false; };
    const input = () => {
      if (T && T.plan) { const a = T.plan.acts[Math.floor(steps / Math.round(T.plan.dec / C.STEP))]; return a == null ? { th: false, ax: 0 } : ACT[a]; }
      const th = !!(keys.Space || keys.ArrowUp || keys.KeyW || held('T'));
      const ax = ((keys.ArrowRight || keys.KeyD || held('R')) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyA || held('L')) ? 1 : 0);
      return { th, ax };
    };
    let inp = { th: false, ax: 0 };

    /* ---------- 입자(최대 260개) ---------- */
    const PT = [], MAXP = 260;
    const emit = o => { if (PT.length >= MAXP) PT.shift(); o.age = 0; PT.push(o); };
    const burst = (n, f) => { for (let i = 0; i < n; i++) emit(f(i)); };
    const rnd = (a, b) => a + Math.random() * (b - a);

    /* ---------- 판단 도우미 ---------- */
    const craneNow = () => L.crane(simT, ph);
    /* 0.3초 뒤 지금 속도 그대로 가면 부딪히는가(경고만 — 판정에는 쓰지 않음) */
    function lookahead() {
      const dx = s.vx * .3, dy = s.vy * .3, br = L.bodyRect(s), cr = L.cargoRect(s);
      const sweep = r => ({ x: Math.min(r.x, r.x + dx), y: Math.min(r.y, r.y + dy), w: r.w + Math.abs(dx), h: r.h + Math.abs(dy) });
      const a = sweep(br), b = sweep(cr), hitAny = o => L.hit(a, o) || L.hit(b, o);
      const k = craneNow(); if (hitAny(k.cargo) || hitAny(k.hookBox)) return 'crane';
      for (const p of L.patrols(simT, ph)) if (hitAny({ x: p.x - 10, y: p.y - 5, w: 20, h: 9 })) return 'patrol';
      if (Math.abs(s.x - L.PAD.x) < 70) return null;   // 착륙장 위는 경고 대신 착륙 안내
      for (const o of L.solids) if (hitAny(o)) return o.kind;
      return null;
    }
    function stability() {
      if (ended === 'win') return { k: 0, lab: '착륙 성공', col: PAL.ok[0] };
      if (ended) return { k: 1.5, lab: '실패', col: PAL.bad[1] };
      if (s.rest) return { k: 0, lab: '대기 중', col: '#66618A' };
      /* 실제 착륙 판정과 같은 세 가지: 하강 속도(≤ 안전 속도) · 착륙장 근처에선 가로 속도(≤ SAFE_VX) · 착륙장 한가운데에서 벗어난 정도(≤ PAD_TOL) */
      const pb = s.y + C.CARGO.b, a = Math.max(0, s.vy) / SAFE, dxp = Math.abs(s.x - L.PAD.x), nearPad = dxp < 110;
      const b = nearPad ? Math.abs(s.vx) / C.SAFE_VX : 0, near = nearPad ? dxp / C.PAD_TOL * clampv(1 - (L.PAD.y - pb) / 60, 0, 1) : 0;
      const k = Math.max(a, b, near);
      return k < .5 ? { k, lab: '매우 안정', col: PAL.ok[0] } : k < .8 ? { k, lab: '안정', col: '#EFBF35' } : k <= 1 ? { k, lab: '주의', col: PAL.bad[0] } : { k, lab: '위험', col: PAL.bad[1] };
    }

    /* ---------- 끝: 성공(착륙장 녹색 · 웃는 LED · 별빛) / 실패(추락 · 상자 분리 · 연기 · 파편) ---------- */
    const NAME = { wall: '건물 벽', prop: '옥상 설비', bridge: '연결 다리', patrol: '순찰 드론', crane: '크레인 화물' };
    function finish(r) {
      if (ended) return;
      ended = r.ev; endWhy = r.why; endT = 0; c.pause(true); release();
      if (r.ev === 'win') {
        perfect = r.why === 'perfect'; s.y = L.PAD.y - C.CARGO.b; s.vy = 0; s.vx = 0; s.thr = false; padMode = 'win';
        SND.soft(); buzz(20, .25);
        burst(16, i => ({ k: 'dust', x: s.x + (i < 8 ? -1 : 1) * rnd(4, 14), y: L.PAD.y - 1, vx: (i < 8 ? -1 : 1) * rnd(14, 40), vy: -rnd(2, 10), life: rnd(.4, .7) }));
        emit({ k: 'ring', x: s.x, y: L.PAD.y - 2, life: .5, col: PAL.ok[1] });
        c.after(360, () => { SND.done(); emit({ k: 'check', x: s.x, y: s.y - 8, life: 1, col: PAL.ok[1] }); burst(18, () => ({ k: 'star', x: s.x + rnd(-30, 30), y: s.y + rnd(-26, 10), vx: rnd(-8, 8), vy: -rnd(6, 20), life: rnd(.6, 1.1) })); });
        c.after(1150, () => c.win());
        return;
      }
      /* 실패 */
      const hard = r.why === 'fast' || r.why === 'start', bump = ['wall', 'prop', 'bridge', 'patrol', 'crane'].includes(r.why);
      padMode = r.why === 'fast' || r.why === 'off' ? 'bad' : padMode;
      if (hard || r.why === 'off') SND.hard(); else if (bump) SND.hit(); else SND.crash();
      c.after(bump || hard ? 160 : 0, () => SND.crash());
      shake = .42; flash = .18; buzz([60, 40, 90], .6);
      const dir = bump ? -Math.sign(s.vx || 1) : 0;
      crash = { x: s.x, y: s.y, vx: dir * rnd(30, 50) + s.vx * .2, vy: bump ? -30 : -12, rot: 0, hit: false, kind: bump ? 'COLLISION' : hard || r.why === 'off' ? 'HARD_LANDING' : 'CRASH' };
      box = { x: s.x, y: s.y + 14, vx: s.vx * .4 + rnd(-20, 20), vy: -20, rest: false };
      burst(14, () => ({ k: 'spark', x: s.x + rnd(-8, 8), y: s.y + rnd(2, 20), vx: rnd(-70, 70), vy: -rnd(20, 80), life: rnd(.25, .5), g: 160 }));
      burst(9, () => ({ k: 'debris', x: s.x + rnd(-6, 6), y: s.y + rnd(2, 10), vx: rnd(-50, 50), vy: -rnd(30, 70), life: rnd(.6, 1), g: 200, col: Math.random() < .5 ? '#A8B4C1' : '#C8452F' }));
      emit({ k: 'ring', x: s.x, y: s.y + 10, life: .45, col: PAL.bad[2] });
      emit({ k: 'x', x: s.x, y: s.y - 10, life: 1, col: PAL.bad[2] });
      const fuelOut = s.fuel <= 0;
      const head = fuelOut ? '배터리가 소진되었습니다!' : hard ? '착륙 속도가 너무 빨랐습니다!' : bump ? '장애물에 충돌했습니다!' : '드론이 추락했습니다!';
      const body = r.why === 'fast' ? '너무 빠르게 내려앉아 택배가 박살 났습니다.\n초록 칸 안의 속도로 내려야 합니다.'
        : r.why === 'start' ? '출발 받침에 너무 세게 내려앉아 택배가 박살 났습니다.\n초록 칸 안의 속도로 내려야 합니다.'
        : r.why === 'off' ? '착륙장 H를 벗어난 자리에 내려앉았습니다.\n노란 원 한가운데에 내려야 합니다.'
        : r.why === 'roof' ? '착륙장을 벗어나 옥상 바닥에 떨어졌습니다.'
        : r.why === 'ground' ? '착륙장을 벗어나 건물 사이 길바닥에 떨어졌습니다.'
        : `${NAME[r.why] || '장애물'}에 부딪혀 택배가 떨어졌습니다.`;
      endWhy = r.why; failHead = head;
      c.after(1050, () => c.fail(head + '\n' + body));
    }
    let failHead = '';

    /* ---------- 한 프레임 ---------- */
    c.frame(dt => {
      dt = Math.min(dt, .07); t += dt;
      if (!ended) {
        acc += dt; inp = input();
        while (acc >= C.STEP) {
          acc -= C.STEP; inp = input();   // 칸마다 입력을 다시 읽음(기록 재생과 똑같이)
          const r = L.step(s, inp, C.STEP, simT, ph, relax); simT += C.STEP; steps++;
          if (r.ev && !(T && T.noclip)) { finish(r); break; }
        }
      } else endT += dt;
      update(dt);
      draw();
    });

    function update(dt) {
      /* 상태 · 화물 진자 · 기울기(그림만 — 판정 좌표는 그대로) */
      const accX = (s.vx - lastVx) / Math.max(dt, 1e-3); lastVx = s.vx;
      if (!ended) {
        if (wasRest && !s.rest) { takeoff = .5; if (!started) { started = true; SND.start(); } burst(10, i => ({ k: 'dust', x: s.x + (i < 5 ? -1 : 1) * rnd(3, 16), y: L.STARTPAD.y - 1, vx: (i < 5 ? -1 : 1) * rnd(16, 40), vy: -rnd(2, 8), life: rnd(.35, .6) })); }
        wasRest = s.rest; takeoff = Math.max(0, takeoff - dt);
        danger = s.rest ? null : lookahead();
        const k = craneNow(), nearCrane = !s.rest && Math.abs(s.x - (k.cargo.x + k.cargo.w / 2)) < 60 && s.x > 640 && s.x < 880;
        const dxPad = Math.abs(s.x - L.PAD.x), pb = s.y + C.CARGO.b, overPad = dxPad < 60 && pb > L.PAD.y - 54 && s.vy > 0;
        const low = s.fuel / C.BATTERY < C.LOW;
        /* 착륙장 상태 */
        padMode = s.x > 1180 ? (overPad ? (dxPad > C.PAD_TOL || s.vy > SAFE || Math.abs(s.vx) > C.SAFE_VX ? 'bad' : 'ok') : 'approach') : 'idle';
        if (padMode !== 'idle' && !approachSaid) { approachSaid = true; SND.approach(); }
        /* 경고 문구(우선순위) */
        warn = danger === 'crane' || (nearCrane && !overPad) ? '크레인 접근 중!' : danger ? '장애물 주의!'
          : overPad && dxPad > C.PAD_TOL ? '착륙 위치를 확인하세요!' : overPad && s.vy > SAFE ? '착륙 속도가 너무 빠릅니다!' : overPad && s.vy > SAFE * .7 ? '안전 속도를 유지하세요!'
          : low && !s.rest ? '배터리가 부족합니다!' : '';
        if (danger) { if (warnCd <= 0) { SND.warn(); warnCd = .9; emit({ k: 'bang', x: s.x, y: s.y - 6, life: .5, col: danger === 'crane' ? '#FF9D29' : '#FF6565' }); } }
        warnCd -= dt;
        if (low && s.fuel > 0) { lowSaid -= dt; if (lowSaid <= 0) { SND.low(); lowSaid = 2.4; burst(4, () => ({ k: 'spark', x: s.x + rnd(-8, 8), y: s.y + rnd(0, 8), vx: rnd(-14, 14), vy: -rnd(10, 30), life: .35, g: 60, col: '#FF6565' })); } }
        if (nearCrane && Math.random() < dt * 2) emit({ k: 'cring', x: k.cargo.x + k.cargo.w / 2, y: k.cargo.y + k.cargo.h / 2, life: .6, col: '#FF9D29' });
        /* 드론 상태 16가지 중 지금 것 */
        const brake = inp.ax && Math.sign(inp.ax) !== Math.sign(s.vx) && Math.abs(s.vx) > 40;
        state = s.rest ? 'IDLE' : s.fuel <= 0 ? 'POWER_OFF' : danger ? 'DANGER' : low ? 'LOW_BATTERY' : padMode !== 'idle' && s.x > 1290 ? 'APPROACH_LANDING' : takeoff > 0 ? 'TAKEOFF'
          : brake ? 'BRAKE' : s.thr ? 'THRUST' : inp.ax < 0 ? 'MOVE_LEFT' : inp.ax > 0 ? 'MOVE_RIGHT' : s.vy > 12 ? 'DESCEND' : 'IDLE';
        if (state === 'BRAKE' && lastState !== 'BRAKE') SND.brake();
        if (inp.ax && !lastAx && !s.rest) SND.accel();
        lastAx = inp.ax; lastState = state;
        /* 체크포인트(지나가면 반짝 — 모으지 않아도 됨) */
        L.CHECKS.forEach(([x, y], i) => { if (!passed[i] && s.x >= x) { passed[i] = true; nChk++; SND.check(); emit({ k: 'cp', x, y, life: .5, col: '#FFE66D' }); emit({ k: 'check', x, y: y - 6, life: .7, col: '#FFE66D' }); } });
        /* 소리: 분사 · 프로펠러 · 환경 */
        thrCd -= dt; propCd -= dt;
        if (s.thr && thrCd <= 0) { SND.thrust(); thrCd = .09; }
        if (!s.rest && propCd <= 0) { SND.prop(); propCd = .16; }
        envCd = envCd.map(v => v - dt);
        if (envCd[0] <= 0) { SND.wind(); envCd[0] = 2.6 + Math.random() * 1.5; }
        if (envCd[1] <= 0) { SND.city(); envCd[1] = 4 + Math.random() * 4; }
        if (envCd[2] <= 0) { if (camX > 760 && camX < 1100) SND.vent(); envCd[2] = 1.8; }
        if (envCd[3] <= 0) { if (camX > 360 && camX < 900) SND.crane(); envCd[3] = 1.5; }
        /* 추진 입자 · 하강 기류 · 잔상 */
        if (s.thr) {
          for (const sx of [-13, 13]) if (Math.random() < .7) emit({ k: 'jet', x: s.x + sx + rnd(-1, 1), y: s.y + 6, vx: rnd(-6, 6), vy: rnd(50, 80), life: rnd(.12, .22) });
          const below = L.roofAt(s.x), gap = below - (s.y + C.CARGO.b);
          if (gap < 34 && gap > -2 && Math.random() < .6) emit({ k: 'wash', x: s.x + rnd(-6, 6), y: below - 1, vx: (Math.random() < .5 ? -1 : 1) * rnd(20, 50), vy: -rnd(0, 6), life: rnd(.25, .45) });
        }
        if (Math.abs(s.vx) > 110 && Math.random() < .5) emit({ k: 'ghost', x: s.x, y: s.y, dir: Math.sign(s.vx), life: .16 });
      } else {
        state = ended === 'win' ? (endT < .4 ? 'SOFT_LANDING' : 'DELIVERY_SUCCESS') : crash && endT < .18 ? crash.kind : 'CRASH';
        warn = '';
      }
      /* 화물 흔들림: 평상 ±3° · 가속 ±8° · 급감속 최대 ±12° */
      const tgt = ended === 'win' || s.rest ? 0 : clampv(-accX * .0009, -.14, .14) + (s.rest ? 0 : .05 * Math.sin(t * 2.3));
      swingV += (-(swing - tgt) * 40 - swingV * 4.5) * dt; swing = clampv(swing + swingV * dt, -.21, .21);
      tilt += (clampv(s.vx / 140 + (ended ? 0 : inp.ax * .35), -1, 1) - tilt) * Math.min(1, dt * 8);
      /* 카메라: 앞쪽을 더 보여 주고, 착륙장이 가까우면 착륙장까지 보이게 · 맵 끝에서 멈춤 */
      let tx = s.x - VW * .38 + clampv(s.vx * .55, -60, 90); if (s.x > 1180) tx = Math.max(tx, L.PAD.x - VW * .62);
      camX += (clampv(tx, 0, C.W - VW) - camX) * (1 - Math.exp(-dt * 4.5));
      shake = Math.max(0, shake - dt); flash = Math.max(0, flash - dt);
      /* 추락 연출(그림만) */
      if (crash) {
        crash.vy += 220 * dt; crash.x += crash.vx * dt; crash.y += crash.vy * dt; crash.rot += dt;
        const floor = Math.min(L.roofAt(crash.x), C.GROUND) - 10;
        if (crash.y > floor) { crash.y = floor; if (!crash.hit) { crash.hit = true; burst(10, () => ({ k: 'dust', x: crash.x + rnd(-10, 10), y: floor + 9, vx: rnd(-40, 40), vy: -rnd(4, 14), life: rnd(.3, .6) })); } crash.vy *= -.25; crash.vx *= .5; }
        if (Math.random() < .5) emit({ k: 'smoke', x: crash.x + rnd(-3, 3), y: crash.y + 2, vx: rnd(-4, 4), vy: -rnd(10, 20), life: rnd(.6, 1) });
      }
      if (box && !box.rest) { box.vy += 220 * dt; box.x += box.vx * dt; box.y += box.vy * dt; const fl = Math.min(L.roofAt(box.x), C.GROUND) - 10; if (box.y > fl) { box.y = fl; box.vy *= -.3; box.vx *= .6; if (Math.abs(box.vy) < 8) box.rest = true; } }
      /* 환경 입자: 환기구 증기 · 배기 연기 · 나뭇잎 */
      if (Math.random() < dt * 5) { const v = STEAM[Math.floor(Math.random() * STEAM.length)]; if (v) emit({ k: 'steam', x: v[0] + rnd(-1, 1), y: v[1], vx: rnd(-2, 4), vy: -rnd(6, 12), life: rnd(.8, 1.3) }); }
      if (Math.random() < dt * 6) { const v = SMOKE[Math.floor(Math.random() * SMOKE.length)]; if (v) emit({ k: 'smoke', x: v[0] + rnd(-1, 1), y: v[1], vx: rnd(2, 8), vy: -rnd(6, 12), life: rnd(1, 1.6), light: true }); }
      if (Math.random() < dt * .8) { const v = TREES[Math.floor(Math.random() * TREES.length)]; if (v) emit({ k: 'leaf', x: v.x + rnd(0, 8), y: v.base - 12, vx: rnd(4, 10), vy: rnd(4, 8), life: rnd(1.2, 2) }); }
      if (ended === 'win' && endT > .4 && endT < 1 && Math.random() < .5) emit({ k: 'star', x: s.x + rnd(-34, 34), y: s.y + rnd(-30, 4), vx: 0, vy: -rnd(4, 12), life: rnd(.4, .8) });
      for (let i = PT.length - 1; i >= 0; i--) { const p = PT[i]; p.age += dt; if (p.age >= p.life) { PT.splice(i, 1); continue; } if (p.vx != null) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; if (p.k === 'leaf') p.vx = 6 + Math.sin((t + p.life) * 4) * 8; } }
    }

    /* ---------- 그리기: 본 화면(도트 버퍼 426×180) ---------- */
    const R = A.R, P = A.P;
    function drawView() {
      const sh = shake > 0 ? Math.round((Math.random() - .5) * 4 * shake / .42) : 0, cx = Math.round(camX) + sh;
      q.drawImage(SKY, 0, 0);
      /* 별 · 달(.03) */
      const sx = -Math.round(camX * .03); q.drawImage(STARS.c, sx, 0);
      for (const [x, y, p] of STARS.twinkle) if (Math.sin(t * 2.1 + p) > .55) { P(q, x + sx, y, '#FFFFFF'); P(q, x + sx - 1, y, 'rgba(255,241,193,.5)'); P(q, x + sx + 1, y, 'rgba(255,241,193,.5)'); }
      /* 구름(.10, 천천히 흐름) */
      const co = ((camX * .1 + t * 3) % 700 + 700) % 700; q.drawImage(CLOUD, -Math.round(co), 8); q.drawImage(CLOUD, 700 - Math.round(co), 8);
      /* 먼 도시(.20) · 중간 도시(.45) + 항공등 · 네온 */
      for (const [Ly, k] of [[FAR, .2], [MID, .45]]) {
        const ox = -Math.round(camX * k); q.drawImage(Ly.c, ox, 0);
        Ly.lights.forEach(([x, y, n, nc], i) => { if (n) { if (Math.sin(t * 3 + i * 2) > -.3) R(q, x + ox + 1, y + 1, 10, 3, nc); else R(q, x + ox + 1, y + 1, 10, 3, '#2A2946'); } else if ((Math.floor(t * 1.6) + i) % 2) { P(q, x + ox, y, '#FF6565'); P(q, x + ox, y - 1, 'rgba(255,101,101,.35)'); } });
      }
      /* 플레이 면(1.0) */
      q.save(); q.translate(-cx, 0);
      q.drawImage(WORLD.c, cx, 0, VW, VH, cx, 0, VW, VH);
      const vis = (x, m = 30) => x > cx - m && x < cx + VW + m;
      /* 창문 켜짐 · 꺼짐 */
      for (const f of FLICK) if (vis(f.w.x)) { const on = Math.sin(t * f.sp + f.ph) > -.2 ? f.w.on : !f.w.on; R(q, f.w.x, f.w.y, f.w.w, f.w.h, on ? '#FFD27A' : '#24233E'); }
      /* 지력상사 간판 빛 · 출발 받침 조명 · GOAL 강조 · 작업등 · 항공등 */
      const hq = L.B[0], pulse = .25 + .2 * Math.sin(t * 3);
      if (vis(hq.x + 60, 80)) { q.strokeStyle = `rgba(54,228,255,${pulse})`; q.lineWidth = 1; q.strokeRect(hq.x + 25.5, hq.roof + 29.5, 72, 18); }
      const S = L.STARTPAD; if (vis(S.x)) for (let i = 2, n = 0; i < S.w - 2; i += 6, n++) if (n === Math.floor(t * 8) % 10) R(q, S.x + i, S.y + 1, 3, 1, '#E7FFFF');
      const gs = L.PROPS.find(p => p.k === 'goal_sign'); if (gs && vis(gs.x) && Math.floor(t * 2.5) % 2) { q.strokeStyle = 'rgba(158,246,87,.8)'; q.strokeRect(gs.x - 5.5, gs.base - 27.5, 20, 16); }
      for (const p of LAMPS) if (vis(p.x)) { const fl = Math.sin(t * 13 + p.x) > -.85; if (fl) for (let j = 0; j < 12; j++) for (let i = -j * .6; i <= j * .6; i++) if (((i | 0) + j) % 2 === 0) P(q, p.x + 2 + i, p.base - 10 + j, 'rgba(255,241,193,.22)'); }
      BEACONS.forEach(([x, y], i) => { if (vis(x) && (Math.floor(t * 1.4) + i) % 2) { P(q, x, y, '#FF6565'); P(q, x - 1, y, 'rgba(233,68,68,.45)'); P(q, x + 1, y, 'rgba(233,68,68,.45)'); P(q, x, y - 1, 'rgba(233,68,68,.45)'); } });
      /* 움직이는 소품: 환풍기 · 풍향계 · 유도등(차례로) · 경고 표지 */
      for (const p of PROPS_ANIM) if (vis(p.x)) A.PROPS[p.k](q, p.x, p.base, p.k === 'guide_light' ? (Math.floor(t * 7) % 5 === GUIDES.indexOf(p) ? -1 : 1) : t + p.x * .01);
      /* 추천 경로(점선) · 체크포인트 */
      for (let i = 0; i < L.PATH.length - 1; i++) { const [x0, y0] = L.PATH[i], [x1, y1] = L.PATH[i + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 5); for (let k = 0; k < n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; if (vis(x, 4) && (k + Math.floor(t * 6)) % 3 !== 0) P(q, x, y + 18, 'rgba(255,230,109,.45)'); } }
      L.CHECKS.forEach(([x, y], i) => { if (!vis(x)) return; const on = passed[i], b = on || Math.floor(t * 3 + i) % 2; R(q, x - 2, y + 16, 5, 5, '#121226'); R(q, x - 1, y + 17, 3, 3, on ? '#9EF657' : b ? '#FFE66D' : '#B48A1E'); });
      /* 착륙장(상태 색) · 유도 화살표 */
      A.padTop(q, t, padMode === 'approach' ? 'idle2' : padMode);
      if (padMode === 'approach' || padMode === 'ok') { const by = L.PAD.y - 40 + Math.floor(t * 6) % 4; for (const k of [0, 6]) { R(q, L.PAD.x - 3, by + k, 7, 1, '#36E4FF'); R(q, L.PAD.x - 2, by + k + 1, 5, 1, '#36E4FF'); P(q, L.PAD.x, by + k + 2, '#36E4FF'); } }
      /* 순찰 드론 · 크레인 */
      for (const p of L.patrols(simT, ph)) if (vis(p.x)) A.patrol(q, p.x, p.y, t, p.dir);
      const k = craneNow(); if (vis(k.tx, 60)) A.craneLive(q, k, t);
      /* 드론 그림자 */
      if (!crash) { const fy = Math.min(L.roofAt(s.x), C.GROUND), d = fy - (s.y + C.CARGO.b); if (d >= 0 && d < 70) { const w = Math.round(12 - d / 8); R(q, s.x - w / 2, fy - 1, w, 1, 'rgba(0,0,0,.35)'); } }
      /* 입자(뒤쪽) */
      for (const p of PT) if (p.k === 'ghost') { const a = .5 * (1 - p.age / p.life), d = p.dir < 0 ? 1 : -1, x0 = Math.round(p.x) + d * 12; q.fillStyle = `rgba(155,248,255,${a})`; for (const [yy, ln] of [[3, 7], [6, 5], [19, 4]]) q.fillRect(d > 0 ? x0 : x0 - ln, Math.round(p.y) + yy, ln, 1); }
      /* 플레이어 드론 */
      const lowB = s.fuel / C.BATTERY < C.LOW, blink = Math.floor(t * 6) % 2;
      const led = ended === 'win' ? 'win' : crash ? 'hurt' : state === 'POWER_OFF' ? 'off' : state === 'DANGER' ? 'danger' : state === 'LOW_BATTERY' ? 'tense' : state === 'APPROACH_LANDING' ? (padMode === 'ok' ? 'happy' : 'tense') : state === 'IDLE' && s.rest ? 'normal' : 'normal';
      const lamp = ended === 'win' ? '#9EF657' : lowB ? (blink ? '#FF6565' : '#5A1E1E') : state === 'DANGER' ? (blink ? '#FF9D29' : '#7A4A10') : '#67E52C';
      if (crash) {
        dq.clearRect(0, 0, 64, 48); A.drone(dq, 32, 10, { t, thr: false, tilt: 0, led: 'hurt', lamp: '#FF6565', swing: 0, noCargo: true, off: true });
        q.save(); q.translate(Math.round(crash.x), Math.round(crash.y) + 5); q.rotate(Math.floor(crash.rot * 12) * Math.PI / 2); q.drawImage(dc, -32, -15); q.restore();
      } else {
        A.drone(q, s.x, s.y, { t: s.rest && !started ? t * .2 : t, thr: s.thr && !ended, tilt, led, lamp, swing, off: state === 'POWER_OFF' || (s.rest && !started) });
      }
      if (box) { const bx = Math.round(box.x), by = Math.round(box.y); R(q, bx - 6, by, 12, 10, '#121226'); R(q, bx - 5, by + 1, 10, 8, '#C9945A'); R(q, bx - 5, by + 1, 10, 1, '#E2B47C'); R(q, bx - 1, by + 1, 2, 8, '#E8D7A8'); }
      /* 입자(앞쪽) */
      for (const p of PT) drawP(p);
      if (T && T.debug) { q.strokeStyle = 'rgba(255,0,0,.8)'; for (const o of L.solids) if (vis(o.x, o.w)) q.strokeRect(o.x + .5, o.y + .5, o.w - 1, o.h - 1); q.strokeStyle = '#0f0'; for (const r of [L.bodyRect(s), L.cargoRect(s), k.cargo, k.hookBox]) q.strokeRect(r.x + .5, r.y + .5, r.w - 1, r.h - 1); }
      q.restore();
      /* 전경(1.12) */
      q.drawImage(FG, -Math.round(camX * 1.12), 0);
      if (flash > 0) { q.fillStyle = `rgba(255,101,101,${flash * 1.6})`; q.fillRect(0, 0, VW, VH); }
    }
    function drawP(p) {
      const f = 1 - p.age / p.life, x = Math.round(p.x), y = Math.round(p.y);
      switch (p.k) {
        case 'jet': P(q, x, y, f > .6 ? PAL.jet[2] : f > .3 ? PAL.jet[1] : PAL.jet[0]); break;
        case 'wash': case 'dust': P(q, x, y, `rgba(214,212,235,${.7 * f})`); if (f > .5) P(q, x + 1, y, `rgba(168,180,193,${.5 * f})`); break;
        case 'spark': P(q, x, y, p.col || (f > .5 ? '#FFF1C1' : '#FFD27A')); break;
        case 'debris': R(q, x, y, 2, 2, p.col); break;
        case 'smoke': case 'steam': { const r = Math.round((1 - f) * (p.k === 'steam' ? 2 : 3)) + 1; q.fillStyle = p.k === 'steam' ? `rgba(231,234,241,${.35 * f})` : p.light ? `rgba(120,116,140,${.4 * f})` : `rgba(60,58,72,${.7 * f})`; q.fillRect(x - r, y - r, r * 2, r * 2); break; }
        case 'leaf': P(q, x, y, Math.floor(p.age * 6) % 2 ? '#6CC060' : '#3B7A3A'); break;
        case 'star': { const c = f > .5 ? '#FFF1C1' : '#FFE66D'; P(q, x, y, c); if (f > .4) { P(q, x - 1, y, c); P(q, x + 1, y, c); P(q, x, y - 1, c); P(q, x, y + 1, c); } break; }
        case 'ring': case 'cring': case 'cp': { const r = (p.k === 'cp' ? 4 : 3) + (1 - f) * (p.k === 'ring' ? 26 : 12); q.strokeStyle = p.col; q.globalAlpha = f; if (p.k === 'cp') q.strokeRect(x - r + .5, y + 18 - r + .5, r * 2, r * 2); else { q.beginPath(); for (let a = 0; a < 24; a++) { const an = a / 24 * Math.PI * 2; q.rect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * (p.k === 'ring' ? .45 : 1)), 1, 1); } q.fillStyle = p.col; q.fill(); } q.globalAlpha = 1; break; }
        case 'check': { const yy = y - Math.round((1 - f) * 8); q.globalAlpha = f; for (const [i, j] of [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]]) R(q, x - 3 + i, yy + j, 1, 2, p.col); q.globalAlpha = 1; break; }
        case 'x': { const yy = y - Math.round((1 - f) * 6); q.globalAlpha = f; for (let i = 0; i < 6; i++) { R(q, x - 3 + i, yy + i, 2, 1, p.col); R(q, x + 2 - i, yy + i, 2, 1, p.col); } q.globalAlpha = 1; break; }
        case 'bang': if (Math.floor(p.age * 10) % 2 === 0) { R(q, x - 1, y - 12, 3, 5, p.col); R(q, x - 1, y - 6, 3, 2, p.col); } break;
      }
    }

    /* ---------- 그리기: 안내 띠 · HUD · 속도계 · 하단 3칸 ---------- */
    const ICON = {
      box: [['.#######.', '#ooooooo#', '#########', '#oooxooo#', '#oooxooo#', '#ooooooo#', '.#######.'], { '#': '#5A3A1A', o: '#C9945A', x: '#E8D7A8' }],
      bolt: [['....##', '...##.', '..##..', '.#####', '...##.', '..##..', '.##...'], { '#': '#FFE66D' }],
      pin: [['.###.', '#ooo#', '#o.o#', '#ooo#', '.#o#.', '..#..'], { '#': '#121226', o: '#36E4FF', '.': '#121226' }],
      pad: [['#######', '#.o.o.#', '#.ooo.#', '#.o.o.#', '#######'], { '#': '#EFBF35', o: '#F5F5F5', '.': '#262B3B' }],
      game: [['.#######.', '#ooooooo#', '#o#ooo.o#', '###oo.o.#', '#o#ooo.o#', '.##...##.'], { '#': '#121226', o: '#66618A', '.': '#36E4FF' }],
      map: [['#########', '#o#ooo#o#', '#o#o#o#o#', '#ooo#ooo#', '#########'], { '#': '#121226', o: '#9BF8FF' }],
      info: [['.#####.', '##o####', '#######', '##oo###', '###o###', '##ooo##', '.#####.'], { '#': '#36E4FF', o: '#15162B' }]
    };
    const icon = (k, x, y, s = 2) => { const [rows, col] = ICON[k]; rows.forEach((row, j) => [...row].forEach((ch, i) => { if (col[ch]) { g.fillStyle = col[ch]; g.fillRect(x + i * s, y + j * s, s, s); } })); };
    const panel = (x, y, w, hh, bd = '#292A48', fill = '#15162B') => { g.fillStyle = '#0B0C1A'; g.fillRect(x, y, w, hh); g.fillStyle = bd; g.fillRect(x + 2, y, w - 4, 2); g.fillRect(x + 2, y + hh - 2, w - 4, 2); g.fillRect(x, y + 2, 2, hh - 4); g.fillRect(x + w - 2, y + 2, 2, hh - 4); g.fillStyle = fill; g.fillRect(x + 2, y + 2, w - 4, hh - 4); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x + 2, y + 2, w - 4, 2); };
    const stripes = (x, y, w, hh, c1, c2) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.fillStyle = c1; g.fillRect(x, y, w, hh); g.fillStyle = c2; for (let i = -hh; i < w; i += 10) { g.beginPath(); g.moveTo(x + i, y + hh); g.lineTo(x + i + hh, y); g.lineTo(x + i + hh + 4, y); g.lineTo(x + i + 4, y + hh); g.fill(); } g.restore(); };
    function drawUI() {
      /* 안내 띠 */
      g.fillStyle = '#EFBF35'; g.fillRect(0, 0, W, 30); g.fillStyle = '#B48A1E'; g.fillRect(0, 28, W, 2); g.fillStyle = '#FFE66D'; g.fillRect(0, 0, W, 2);
      icon('box', 10, 8); txt('옥상 착륙장에 살살 내려앉혀라!', 34, 15, 14, '#15162B');
      g.fillStyle = '#B48A1E'; g.fillRect(292, 7, 2, 16);
      /* 공통 머리글에 업무 이름 · 조작 안내가 이미 있으니, 이 띠의 오른쪽은 배송 진행(착륙장까지 남은 거리)을 보여 줌 */
      const prog = clampv((s.x - L.START.x) / (L.PAD.x - L.START.x), 0, 1), left = Math.max(0, Math.round((L.PAD.x - s.x) / MPS));
      txt(ended === 'win' ? '배송 완료 · 택배 수령 확인' : `배송 진행 · 착륙장까지 ${left}m`, 306, 15, 11, '#292A48', 'left', 220);
      g.fillStyle = '#15162B'; g.fillRect(540, 9, 300, 12); g.fillStyle = '#B48A1E'; g.fillRect(542, 11, 296, 8);
      g.fillStyle = '#36E4FF'; g.fillRect(542, 11, Math.round(296 * prog), 8); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(542, 11, Math.round(296 * prog), 2);
      L.CHECKS.forEach(([x], i) => { const cx = 542 + Math.round(296 * clampv((x - L.START.x) / (L.PAD.x - L.START.x), 0, 1)); g.fillStyle = passed[i] ? '#9EF657' : '#FFE66D'; g.fillRect(cx - 1, 9, 3, 12); });
      g.fillStyle = '#F5F5F5'; g.fillRect(836, 7, 4, 16);
      /* HUD: 배터리(분할 10칸) */
      const pct = s.fuel / C.BATTERY, low = pct < C.LOW, bl = Math.floor(t * 4) % 2;
      const bcol = pct <= 0 ? '#3A3F4C' : pct >= .7 ? '#67E52C' : pct >= .4 ? '#9EF657' : pct >= .2 ? '#EFBF35' : '#E94444';
      panel(8, 34, 210, 40, low && bl && !ended ? '#E94444' : '#292A48');
      if (!(low && !bl && !ended)) icon('bolt', 16, 47); txt('배터리', 30, 54, 11, '#D6D4EB');
      for (let i = 0; i < 10; i++) { const on = i < Math.ceil(pct * 10 - 1e-6); g.fillStyle = '#0B0C1A'; g.fillRect(72 + i * 10, 45, 8, 18); g.fillStyle = on ? bcol : '#24233E'; g.fillRect(73 + i * 10, 46, 6, 16); if (on) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(73 + i * 10, 46, 6, 3); } }
      txt(pct <= 0 ? '소진' : `${Math.round(pct * 100)}%`, 211, 54, 11, pct <= 0 ? '#E94444' : '#D6D4EB', 'right');
      /* 착륙 안정도 */
      const st = stability(); panel(226, 34, 400, 40);
      txt('착륙 안정도', 238, 54, 12, '#D6D4EB'); txt(st.lab, 614, 54, 12, st.col, 'right');
      const gx = 322, gw = 236, fillW = Math.round(gw * (1 - Math.min(st.k, 1.5) / 1.5));
      g.fillStyle = '#0B0C1A'; g.fillRect(gx - 2, 45, gw + 4, 18); g.fillStyle = '#24233E'; g.fillRect(gx, 47, gw, 14);
      if (fillW > 0) stripes(gx, 47, fillW, 14, st.col, 'rgba(255,255,255,.22)');
      for (const f of [1 / 3, (1 - 1 / 1.5) + 0]) { g.fillStyle = 'rgba(214,212,235,.4)'; g.fillRect(gx + Math.round(gw * f), 44, 1, 20); }
      /* 구역 · 체크 */
      const z = L.zoneOf(s.x); panel(634, 34, 210, 40);
      icon('pin', 644, 47); txt(`${z}/10`, 662, 54, 13, '#FFE66D'); txt(L.ZONES[z - 1].name, 704, 54, 11, '#D6D4EB', 'left', 84);
      txt(`체크 ${nChk}/${L.CHECKS.length}`, 834, 54, 10, '#9EF657', 'right');
      /* 본 화면 테두리 */
      g.fillStyle = '#0B0C1A'; g.fillRect(0, VY - 2, W, 2); g.fillRect(0, VY + 360, W, 2);
    }
    function drawMeter() {
      /* 오른쪽 세로 속도계 "착륙 속도" — 경계 = 실제 착륙 판정(SAFE) */
      const x = 800, y = VY + 8, w = 46, hh = 344, bx = x + 22, bw = 12, top = y + 34, bot = y + hh - 40, vmin = -36, vmax = SAFE * 1.8;
      const Y = v => top + (clampv(v, vmin, vmax) - vmin) / (vmax - vmin) * (bot - top);
      g.fillStyle = 'rgba(11,12,26,.72)'; g.fillRect(x, y, w, hh); g.fillStyle = '#292A48'; g.fillRect(x, y, w, 2); g.fillRect(x, y + hh - 2, w, 2);
      txt('착륙', x + w / 2, y + 11, 10, '#D6D4EB', 'center'); txt('속도', x + w / 2, y + 23, 10, '#D6D4EB', 'center');
      const band = [[vmin, 0, '#2A6596'], [0, SAFE * .7, '#67E52C'], [SAFE * .7, SAFE, '#EFBF35'], [SAFE, SAFE * 1.35, '#FF9D29'], [SAFE * 1.35, vmax, '#E94444']];
      g.fillStyle = '#0B0C1A'; g.fillRect(bx - 2, top - 2, bw + 4, bot - top + 4);
      const okNow = !s.rest && s.vy > 0 && s.vy <= SAFE;
      for (const [a, b, col] of band) { g.fillStyle = col; g.globalAlpha = col === '#67E52C' && okNow && Math.floor(t * 5) % 2 ? 1 : .78; g.fillRect(bx, Y(a), bw, Y(b) - Y(a)); }
      g.globalAlpha = 1; g.fillStyle = '#F5F5F5'; g.fillRect(bx - 4, Y(SAFE) - 1, bw + 8, 2);
      txt('↑', bx + bw / 2, top - 8, 9, '#9BF8FF', 'center');
      /* 흰 삼각 포인터 */
      const py = Math.round(Y(s.vy)); g.fillStyle = '#F5F5F5'; g.beginPath(); g.moveTo(bx - 3, py); g.lineTo(bx - 12, py - 6); g.lineTo(bx - 12, py + 6); g.closePath(); g.fill(); g.fillStyle = '#0B0C1A'; g.fillRect(bx - 3, py, 1, 1);
      const ms = s.vy / MPS, lab = s.rest ? '대기' : s.vy < -2 ? '상승' : `${Math.abs(ms).toFixed(1)}`;
      txt(lab, x + w / 2, bot + 14, 11, s.vy > SAFE ? '#FF6565' : s.vy > SAFE * .7 ? '#EFBF35' : '#9EF657', 'center');
      txt(`≤${(SAFE / MPS).toFixed(1)}m/s`, x + w / 2, bot + 28, 8, '#66618A', 'center');
    }
    function drawBottom() {
      const Y0 = 442;
      /* 조작 방법(누르는 버튼 겸용) */
      panel(8, Y0, 254, 104); icon('game', 18, Y0 + 9); txt('조작 방법', 40, Y0 + 15, 11, '#D6D4EB');
      for (const k of ['L', 'R', 'T']) {
        const b = BTN[k], on = k === 'T' ? !!(inp.th && !ended) : k === 'L' ? inp.ax < 0 : inp.ax > 0;
        g.fillStyle = '#0B0C1A'; g.fillRect(b.x, b.y, b.w, b.h); g.fillStyle = on ? (k === 'T' ? '#00C8FF' : '#EFBF35') : '#292A48'; g.fillRect(b.x + 2, b.y + 2, b.w - 4, b.h - 4);
        g.fillStyle = on ? 'rgba(255,255,255,.3)' : '#3A3B60'; g.fillRect(b.x + 2, b.y + 2, b.w - 4, 3);
        txt(b.lab, b.x + b.w / 2, b.y + b.h / 2 - (k === 'T' ? 5 : 0), k === 'T' ? 15 : 20, on ? '#15162B' : '#F5F5F5', 'center');
        if (k === 'T') txt('SPACE', b.x + b.w / 2, b.y + 34, 9, on ? '#15162B' : '#9BF8FF', 'center');
      }
      txt('← → 이동 · SPACE 상승 분사', 16, Y0 + 82, 10, '#D6D4EB', 'left', 238);
      txt('클릭·터치 상승 분사(누르는 동안)', 16, Y0 + 95, 10, '#9BF8FF', 'left', 238);
      /* 전체 맵(측면도) — 실제 맵 데이터로 */
      panel(268, Y0, 316, 104); icon('map', 278, Y0 + 9); txt('전체 맵(측면도)', 300, Y0 + 15, 11, '#D6D4EB');
      const mx = 278, my = Y0 + 28, mw = 296, mh = 68, kx = mw / C.W, ky = mh / VH, MX = x => mx + x * kx, MY = y => my + y * ky;
      g.fillStyle = '#0F1430'; g.fillRect(mx, my, mw, mh); g.fillStyle = 'rgba(102,97,138,.25)'; for (let i = 0; i <= mw; i += 16) g.fillRect(mx + i, my, 1, mh); for (let j = 0; j <= mh; j += 12) g.fillRect(mx, my + j, mw, 1);
      g.strokeStyle = '#F5F5F5'; g.lineWidth = 1; g.beginPath(); let px = 0, py0 = C.GROUND; g.moveTo(MX(0), MY(C.GROUND));
      for (const b of L.B) { g.lineTo(MX(b.x), MY(C.GROUND)); g.lineTo(MX(b.x), MY(b.roof)); g.lineTo(MX(b.x + b.w), MY(b.roof)); g.lineTo(MX(b.x + b.w), MY(C.GROUND)); }
      g.lineTo(MX(C.W), MY(C.GROUND)); g.stroke();
      g.fillStyle = 'rgba(255,230,109,.7)'; for (let i = 0; i < L.PATH.length - 1; i++) { const [x0, y0] = L.PATH[i], [x1, y1] = L.PATH[i + 1]; for (let k = 0; k < 1; k += .12) g.fillRect(MX(x0 + (x1 - x0) * k), MY(y0 + (y1 - y0) * k + 18), 1, 1); }
      L.CHECKS.forEach(([x, y], i) => { g.fillStyle = passed[i] ? '#9EF657' : '#FFE66D'; g.fillRect(MX(x) - 1, MY(y + 18) - 1, 3, 3); });
      for (const p of L.patrols(simT, ph)) { g.fillStyle = '#E94444'; g.fillRect(MX(p.x) - 2, MY(p.y) - 1, 4, 2); }
      const k = craneNow(); g.fillStyle = '#FF9D29'; g.fillRect(MX(k.cargo.x), MY(k.cargo.y), Math.max(3, k.cargo.w * kx), Math.max(2, k.cargo.h * ky));
      txt('S', MX(L.START.x), MY(L.STARTPAD.y) - 6, 8, '#36E4FF', 'center');
      g.fillStyle = '#67E52C'; g.fillRect(MX(L.PAD.x - L.PAD.w / 2), MY(L.PAD.y) - 1, L.PAD.w * kx, 2); txt('H', MX(L.PAD.x), MY(L.PAD.y) - 7, 8, '#9EF657', 'center');
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { g.fillStyle = (i + j) % 2 ? '#F5F5F5' : '#15162B'; g.fillRect(MX(1426) + i * 2, MY(100) + j * 2, 2, 2); } g.fillStyle = '#F5F5F5'; g.fillRect(MX(1426) - 1, MY(100), 1, 14);
      g.strokeStyle = 'rgba(245,245,245,.55)'; g.strokeRect(MX(camX) + .5, my + .5, VW * kx, mh - 1);
      const dx = MX(crash ? crash.x : s.x), dy = MY(crash ? crash.y : s.y + 6); g.fillStyle = Math.floor(t * 4) % 2 ? '#36E4FF' : '#9BF8FF'; g.fillRect(dx - 2, dy - 2, 5, 4); g.fillStyle = '#121226'; g.fillRect(dx, dy - 1, 1, 1);
      /* 게임 안내 */
      panel(590, Y0, 254, 104); icon('info', 600, Y0 + 8); txt('게임 안내', 620, Y0 + 15, 11, '#D6D4EB');
      const lines = [['✔', '드론을 조작해 옥상 착륙장에 부드럽게 착륙하세요!', '#9EF657'], ['✔', '건물과 공중 장애물을 피하세요.', '#9EF657'], ['✔', '배터리 잔량을 확인하세요.', '#9EF657'], ['!', '착륙 전 하강 속도를 줄이세요.', '#FF9D29']];
      lines.forEach(([m, s2, col], i) => { txt(m, 602, Y0 + 36 + i * 17, 10, col, 'center'); txt(s2, 612, Y0 + 36 + i * 17, 10, '#D6D4EB', 'left', 224); });
    }
    function drawBanner() {
      /* 경고 · 결과 문구(실제 글자) */
      const cxp = W / 2 - 26;
      if (warn && Math.floor(t * 4) % 4 !== 3) {
        const red = /빠릅|부족|장애물/.test(warn); g.font = `bold 13px ${FNT}`; const w = g.measureText(warn).width + 36;
        g.fillStyle = 'rgba(11,12,26,.82)'; g.fillRect(cxp - w / 2, VY + 10, w, 26); g.fillStyle = red ? '#E94444' : '#FF9D29'; g.fillRect(cxp - w / 2, VY + 10, 4, 26); g.fillRect(cxp + w / 2 - 4, VY + 10, 4, 26);
        txt('⚠ ' + warn, cxp, VY + 23, 13, red ? '#FF6565' : '#FFE66D', 'center');
      }
      if (s.rest && !started && !ended) {
        const bx = (s.x - camX) * 2, by = VY + (s.y - 22) * 2, up = Math.floor(t * 3) % 2 * 2;
        g.fillStyle = 'rgba(11,12,26,.85)'; g.fillRect(bx - 74, by - 14 - up, 148, 24); g.fillStyle = '#36E4FF'; g.fillRect(bx - 74, by + 8 - up, 148, 2);
        txt('SPACE·클릭 = 이륙!', bx, by - 2 - up, 12, '#9BF8FF', 'center');
      }
      if (ended) {
        const a = Math.min(1, endT / .25), win = ended === 'win';
        const h1 = win ? (perfect ? '완벽한 착륙!' : '배송 완료!') : failHead, h2 = win ? (perfect ? '배송 완료! 칼퇴근까지 한 걸음!' : '칼퇴근까지 한 걸음!') : '';
        g.globalAlpha = a; g.fillStyle = 'rgba(11,12,26,.8)'; g.fillRect(W / 2 - 200, VY + 116, 400, h2 ? 82 : 56);
        g.fillStyle = win ? '#67E52C' : '#E94444'; g.fillRect(W / 2 - 200, VY + 116, 400, 3); g.fillRect(W / 2 - 200, VY + 116 + (h2 ? 79 : 53), 400, 3);
        txt(h1, W / 2, VY + 144, 24, win ? '#9EF657' : '#FF6565', 'center'); if (h2) txt(h2, W / 2, VY + 176, 13, '#FFE66D', 'center');
        g.globalAlpha = 1;
      }
    }
    function draw() {
      drawView();
      g.fillStyle = '#15162B'; g.fillRect(0, 0, W, H);
      g.imageSmoothingEnabled = false; g.drawImage(buf, 0, VY, VW * 2, VH * 2);
      const ox = Math.round(camX); for (const [s2, x, y, sz, col] of LABELS) if (x > ox - 40 && x < ox + VW + 40) txt(s2, (x - ox) * 2, VY + y * 2, sz, col, 'center');
      drawUI(); drawMeter(); drawBottom(); drawBanner();
    }
    draw();

    if (T && window.__toegun) {
      const api = window.__toegun.lander = {
        info: () => ({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, fuel: s.fuel, rest: s.rest, thr: s.thr, ended, why: endWhy, state, padMode, warn, zone: L.zoneOf(s.x), checks: nChk, camX, simT, steps, swing, safe: SAFE, stab: stability().lab, ptrs: [...ptrs.values()], inp }),
        client: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
        btn: k => { const b = BTN[k], r = cv.getBoundingClientRect(); return [r.left + (b.x + b.w / 2) / W * r.width, r.top + (b.y + b.h / 2) / H * r.height]; },
        world: (wx, wy) => { const r = cv.getBoundingClientRect(); return [r.left + (wx - camX) * 2 / W * r.width, r.top + (VY + wy * 2) / H * r.height]; },
        set: o => Object.assign(s, o), particles: () => PT.length
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.lander === api) delete window.__toegun.lander; });
    }
  } });
