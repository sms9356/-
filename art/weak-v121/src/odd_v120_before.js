add({ id: 'odd', name: '조는 동료 깨우기', cmd: '지부장이 보기 전에 조는 동료를 깨워라', hint: '“Zz”가 뜬 동료를 클릭 · 터치 · 숫자키 1~9 · 게이지가 다 차면 들킵니다', boss: '다들 열심히 하고 있겠지? 한 바퀴 돌아볼까.', time: ODD_CONFIG.TIME_LIMIT, need: ODD_CONFIG.NEED_SECONDS, lv: 1, icon: '😴',
  setup(root, c) {
    /* v4.9 remaster: 직원 9명(02~10, 01 지피티 제외)이 3×3 책상에서 일하다가 피곤함 → 하품 → 꾸벅꾸벅 → 잠듦(Zz · 게이지).
       Zz가 뜬 직원을 깨우면 놀라서 다시 일함. 게이지(일반 3.6초 · 완화 4.6초)가 다 차면 지부장에게 들켜 실패.
       판정 상태(z: 잠든 시간, -1이면 깨어 있음)와 그림 상태(st)를 따로 둠 */
    if (!document.getElementById('od-css')) document.head.append(h('style', { id: 'od-css' }, ODD_CSS));
    const C = ODD_CONFIG, IMG = ODD_IMG, MT = ODD_META, SM = MT.staff, BM = MT.boss, PM = MT.prop, GM = MT.bg;
    const AW = 426, AH = 274, INK = '#241C1A', AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    const need = c.relax ? C.RELAXED_WAKE_TARGET : C.WAKE_TARGET, LIM = c.relax ? C.RELAXED_SLEEP_LIMIT : C.SLEEP_LIMIT;
    if (!ODD_BAG.length) { ODD_BAG = shuffle(Object.keys(IMG.bg)); if (ODD_BAG[0] === ODD_LAST_BG) ODD_BAG.push(ODD_BAG.shift()); }
    const bgId = C.RANDOM_BACKGROUND ? ODD_BAG.shift() : 'sunset'; ODD_LAST_BG = bgId;
    root.classList.add('od-root');

    /* ---------- 화면 · DOM ---------- */
    const cv = h('canvas', { class: 'od-cv', width: AW * 2, height: AH * 2 }), g = cv.getContext('2d');
    const cnt = h('b', null, '0'), pips = h('span', { class: 'od-pips' }, ...Array.from({ length: need }, () => h('i')));
    const chip = h('div', { class: 'od-chip' }, h('span', { class: 'od-zz' }, 'Zz'), h('span', null, '동료 깨우기 ', cnt, ` / ${need}`), pips);
    const tmB = h('b', null, '01:00'), tm = h('div', { class: 'od-tm' }, h('i', { class: 'od-watch' }), tmB);
    const ph = h('div', { class: 'od-ph' }, '');
    root.append(cv, chip, ph, tm);
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { prop: {} }; c.pause(true);
    const seats = (C.RANDOM_SEATING ? shuffle(ODD_SEATING.slice()) : ODD_SEATING).filter(id => !C.EXCLUDED_EMPLOYEE_IDS.includes(id));
    const used = new Set();
    seats.forEach(id => { const S = ODD_STYLE[id]; [S.desk, S.chair, S.laptop, S.mug].forEach(n => used.add(n)); S.props.forEach(([n]) => used.add(n)); });
    const needs = [load(IMG.bg[bgId]).then(i => IM.bg = i), load(IMG.staff).then(i => IM.staff = i), load(IMG.boss).then(i => IM.boss = i)];
    used.forEach(n => needs.push(load(IMG.prop[n]).then(i => IM.prop[n] = i)));

    /* ---------- 소리(전용 · 공통 음소거 따름 · 동시에 너무 많이 나지 않게) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const loopNoise = (type, f, q) => { if (opt.muted || !actx) return null; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = 0;
      s.connect(fl).connect(gn).connect(out()); s.start(); const L = { s, gn }; loops.add(L); return L; } catch (e) { return null; } };
    const lset = (L, v, t = .1) => { if (!L) return; try { L.gn.gain.setTargetAtTime(v, actx.currentTime, t); } catch (e) {} };
    c.cleanup(() => { loops.forEach(L => { try { L.gn.gain.value = 0; L.s.stop(); } catch (e) {} }); loops.clear(); });
    const last = {}; const gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const SND = {
      key: () => { if (gate('key', 70)) tone(1700 + Math.random() * 900, .012, 'square', .006); },
      click: () => { if (gate('click', 120)) tone(2600, .01, 'square', .008); },
      paper: () => { if (gate('paper', 300)) noise(.16, 'bandpass', 3200, .03, .8); },
      pen: () => { if (gate('pen', 260)) noise(.12, 'highpass', 4200, .012, .6); },
      cup: () => { if (gate('cup', 300)) { tone(1250, .05, 'sine', .02); tone(830, .07, 'sine', .015, .03); } },
      ring: () => { if (gate('ring', 2500)) { tone(1320, .06, 'square', .008); tone(1320, .06, 'square', .008, .1); } },
      yawn: () => { if (!gate('yawn', 700)) return; noise(.5, 'bandpass', 700, .025, 2); try { const o = actx.createOscillator(), gn = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, actx.currentTime); o.frequency.exponentialRampToValueAtTime(260, actx.currentTime + .5); gn.gain.setValueAtTime(.012, actx.currentTime); gn.gain.linearRampToValueAtTime(0, actx.currentTime + .55); o.connect(gn).connect(out()); o.start(); o.stop(actx.currentTime + .6); } catch (e) {} },
      sleepy: () => { if (gate('sleepy', 400)) { tone(392, .12, 'sine', .022); tone(330, .16, 'sine', .02, .12); tone(262, .22, 'sine', .018, .26); } },
      snore: () => { if (gate('snore', 900)) noise(.45, 'lowpass', 260, .03, 3); },
      wake: k => { tone(660 + k * 30, .05, 'square', .035); tone(990 + k * 30, .08, 'square', .03, .05); noise(.05, 'highpass', 3000, .02); },
      resume: () => { for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 700, .012, 'square', .008, .2 + i * .05); },
      huh: () => { tone(500, .07, 'triangle', .03); tone(740, .1, 'triangle', .03, .07); },
      step: () => { if (gate('step', 200)) noise(.05, 'lowpass', 320, .02); },
      sus: () => { if (gate('sus', 1200)) { tone(587, .09, 'triangle', .025); tone(554, .12, 'triangle', .025, .1); } },
      warn: () => { if (gate('warn', 380)) tone(1100, .06, 'square', .016); },
      caught: () => { tone(220, .18, 'sawtooth', .04); tone(165, .3, 'sawtooth', .04, .15); noise(.25, 'lowpass', 900, .05); },
      win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'triangle', .045, .1 + i * .09)),
      tick: () => { if (gate('tick', 900)) tone(3200, .006, 'square', .004); }
    };
    let amb = null;

    /* ---------- 배치 ---------- */
    const COLX = [71, 213, 355], ROWB = [100, 158, 216], FEET = 268;
    const emps = seats.map((id, i) => {
      const S = ODD_STYLE[id], M = SM.staff[id], col = i % 3, row = Math.floor(i / 3), cx = COLX[col], B = ROWB[row], chinY = B - 15;
      const acts = Object.entries(S.acts);
      return { i, id, name: M.name, S, M, cx, B, chinY, row, col, acts,
        st: 'work', act: 'type', actT: 0, actDur: rand(.8, 3), ph: C.RANDOM_IDLE_PHASE ? rand(0, 6) : 0, blink: rand(1, 4), blinkT: 0,
        z: -1, preT: 0, tired: pick(S.tired), pose: S.sleep[0], wakeT: 0, huh: 0, line: '', rest: rand(.4, 2.2), caughtT: 0, slept: 0, woke: 0, actsSeen: new Set(['type']), alarm: 0 };
    });
    const pickAct = e => { if (!C.RANDOM_WORK_ACTION) return 'type'; let tot = 0; e.acts.forEach(([, w]) => tot += w); let r = Math.random() * tot;
      for (const [a, w] of e.acts) { if ((r -= w) <= 0) return a === e.act && Math.random() < .6 ? pickAct(e) : a; } return e.acts[0][0]; };
    const ACT_LEN = { coffee: [2.4, 2.8], stretch: [1.4, 1.8], phone: [2.6, 3.6], headset: [2.4, 3.6], flip: [1.8, 2.8], read: [1.8, 3.4], tablet: [2, 3.4], files: [1.6, 2.4], calc: [1.4, 2.6], write: [1.6, 3], mouse: [1.2, 2.6], type: [1.2, 3.4], fast: [1.2, 2.8] };
    const nextAct = e => { const a = pickAct(e); e.act = a; e.actT = 0; const L = ACT_LEN[a] || [.8, 4]; e.actDur = clamp(rand(L[0], L[1]), .8, 4); e.actsSeen.add(a); if (a === 'phone') SND.ring(); };

    /* ---------- 상태 ---------- */
    let n = 0, t = 0, next = 1.1, done = false, result = '', started = false, flash = 0, caughtE = null;
    const fx = [], pops = [];
    const boss = { x: 40, dir: 1, st: 'walk', tx: 200, t: 0, face: 'idle', look: 0, frame: 0, ft: 0, bub: '', bubT: 0, lineT: rand(3, 6), susSaid: false, mark: '' };
    const phaseCap = () => c.relax ? C.RELAXED_MAX_SLEEPING_EMPLOYEES : n >= C.PHASE_C_AT ? 3 : n >= C.PHASE_B_AT ? 2 : 1;
    const phaseName = () => c.relax ? '완화 모드 · 한 번에 한 명' : n >= C.PHASE_C_AT ? '후반 · 최대 3명이 졸아요' : n >= C.PHASE_B_AT ? '중반 · 최대 2명이 졸아요' : '초반 · 한 명씩 졸아요';
    const show = () => { cnt.textContent = n; [...pips.children].forEach((p, k) => p.classList.toggle('on', k < n)); ph.textContent = phaseName(); };
    show();
    const busy = () => emps.filter(e => e.st === 'pre' || e.z >= 0).length;

    const boom = (x, y, cols, k, sp = 40, life = .5) => { if (!C.ENABLE_PARTICLES) return; for (let j = 0; j < k && fx.length < 140; j++) { const a = rand(0, 6.28), v = rand(sp * .4, sp); fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, life, t: 0, col: pick(cols), s: Math.random() < .3 ? 2 : 1 }); } };

    const wake = (i, how) => {
      const e = emps[i]; if (!e || done || !started || c.over) return;
      if (e.z >= 0) {
        e.z = -1; e.st = 'wake'; e.wakeT = 0; e.woke++; e.rest = rand(C.RESLEEP_MIN, C.RESLEEP_MAX); n++; show(); SND.wake(n);
        boom(e.cx, e.chinY - 18, ['#F2BB66', '#FFFDF8', '#9fd4ff'], 10, 46);
        if (n >= need) winNow();
      } else if (e.st !== 'wake' && e.huh <= 0 && e.st !== 'caught') {
        e.huh = C.CONFUSED_TIME; e.line = pick(e.S.lines); c.penalty(C.WRONG_CLICK_PENALTY); SND.huh();
        pops.push({ x: e.cx + 26, y: e.chinY - 10, t: 0, txt: `−${C.WRONG_CLICK_PENALTY}초` });
      }
    };
    const winNow = () => {
      done = true; result = 'win'; c.pause(true);
      emps.forEach(e => { if (e.z >= 0) { e.z = -1; e.st = 'wake'; e.wakeT = 0; } else if (e.st === 'pre') { e.st = 'work'; e.act = 'type'; } e.relief = 1.2; });
      boss.face = 'down'; boss.bub = pick(ODD_BOSS_LINES.win); boss.bubT = 2; boss.mark = '';
      for (let k = 0; k < 4; k++) c.after(k * 120, () => boom(rand(60, 366), rand(60, 200), ['#F2BB66', '#FFFDF8', '#7dd3a0', '#9fd4ff', '#f08aa0'], 14, 60, .9));
      SND.win(); c.after(1250, () => c.win());
    };
    const caught = e => {
      done = true; result = 'caught'; caughtE = e; c.pause(true); e.st = 'caught'; e.caughtT = 0; SND.caught(); flash = 1;
      boss.face = 'angry'; boss.mark = '!'; boss.bub = '거기!'; boss.bubT = 2; boss.dir = e.cx > boss.x ? 1 : -1; boss.st = 'look';
      emps.forEach(o => { if (o !== e) o.shock = .8; });
      c.after(700, () => c.fail(`${e.name} 님이 조는 걸 지부장에게 들켰습니다.\n“피곤한가? 그럼 남아서 푹 쉬다 가게.”`));
    };

    /* ---------- 입력 ---------- */
    const hitAt = (x, y) => emps.findIndex(e => Math.abs(x - e.cx) <= 21 && y >= e.chinY - 27 && y <= e.B + 8);
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || ((e.pointerType === 'mouse' || !e.pointerType) && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', ev => { ev.preventDefault(); if (!okPtr(ev)) return; const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * AW, y = (ev.clientY - r.top) / r.height * AH;
      const i = hitAt(x, y); if (i >= 0) { boom(x, y, ['#FFFDF8', '#F2BB66'], 5, 26, .25); wake(i, 'ptr'); } });
    c.on(window, 'keydown', ev => { const m = /^(?:Digit|Numpad)([1-9])$/.exec(ev.code); if (!m) return; ev.preventDefault(); if (!C.ENABLE_KEYBOARD || ev.repeat) return; wake(+m[1] - 1, 'key'); });

    /* ---------- 갱신 ---------- */
    const PRE = C.PRE_SLEEP, PRE_T = PRE[0] + PRE[1] + PRE[2];
    const step = dt => {
      t += dt; flash = Math.max(0, flash - dt * 2);
      if (!done) {
        next -= dt;
        if (next <= 0) {
          const free = emps.filter(e => e.st === 'work' && e.rest <= 0 && e.huh <= 0);
          if (busy() < phaseCap() && n + busy() < need && free.length) {
            /* 같은 직원만 자꾸 졸지 않게: 많이 존 직원일수록 덜 뽑힘 */
            const w = free.map(e => 1 / (1 + e.slept * 1.4)); let tot = w.reduce((a, b) => a + b, 0), r = Math.random() * tot, e = free[0];
            if (C.RANDOM_SLEEP_EMPLOYEE) { for (let k = 0; k < free.length; k++) if ((r -= w[k]) <= 0) { e = free[k]; break; } }
            e.st = 'pre'; e.preT = 0; e.tired = pick(e.S.tired); e.slept++; e.yawned = false;
            next = rand(C.SLEEP_SPAWN_MIN, C.SLEEP_SPAWN_MAX) * (c.relax ? 1.2 : 1);
          } else next = .25;
        }
      }
      for (const e of emps) {
        e.rest -= dt; e.huh = Math.max(0, e.huh - dt); e.shock = Math.max(0, (e.shock || 0) - dt); e.relief = Math.max(0, (e.relief || 0) - dt);
        e.blink -= dt; if (e.blink <= 0) { e.blinkT = .12; e.blink = rand(2, 6); } e.blinkT = Math.max(0, e.blinkT - dt);
        if (e.st === 'work') { e.actT += dt; if (e.actT >= e.actDur) nextAct(e); }
        else if (e.st === 'pre') {
          e.preT += dt;
          if (e.preT >= PRE[0] && !e.yawned) { e.yawned = true; if (e.tired === 'yawn') SND.yawn(); }
          if (e.preT >= PRE_T && !done) { e.st = 'sleep'; e.z = 0; e.pose = C.RANDOM_SLEEP_POSE && Math.random() < .3 ? pick(e.S.sleep) : e.S.sleep[0]; SND.sleepy(); }
        } else if (e.st === 'sleep') {
          if (!done) { e.z += dt; if (e.z / LIM > .85) SND.warn(); if (e.z >= LIM) { e.z = LIM; caught(e); } }
          if (Math.random() < dt * .7) SND.snore();
        } else if (e.st === 'wake') {
          e.wakeT += dt; const W = C.WAKE_ANIM.reduce((a, b) => a + b, 0) * 1.6;
          if (e.wakeT >= W) { e.st = 'work'; e.act = e.id === '04' ? 'fast' : 'type'; e.actT = 0; e.actDur = rand(1.2, 2.2); SND.resume(); }
        } else if (e.st === 'caught') e.caughtT += dt;
        // 업무 소리(전체에서 하나씩만)
        if (e.st === 'work' && e.huh <= 0) {
          const a = e.act;
          if ((a === 'type' || a === 'fast') && Math.random() < dt * (a === 'fast' ? 9 : 5)) SND.key();
          else if ((a === 'mouse') && Math.random() < dt * 1.5) SND.click();
          else if (a === 'flip' && Math.random() < dt * .8) SND.paper();
          else if (a === 'write' && Math.random() < dt * 1.2) SND.pen();
          else if (a === 'calc' && Math.random() < dt * 4) SND.click();
        }
      }
      if (!done || result === 'win') bossStep(dt);
      fx.forEach(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; }); for (let k = fx.length - 1; k >= 0; k--) if (fx[k].t >= fx[k].life) fx.splice(k, 1);
      pops.forEach(p => p.t += dt); for (let k = pops.length - 1; k >= 0; k--) if (pops[k].t > .9) pops.splice(k, 1);
      if (boss.bubT > 0) boss.bubT -= dt;
      if (started && !done && Math.floor(t) !== Math.floor(t - dt)) SND.tick();
    };
    const bossStep = dt => {
      const B = boss; B.t += dt;
      if (!C.ENABLE_BOSS_PATROL) return;
      const sl = emps.filter(e => e.z >= 0).sort((a, b) => b.z - a.z)[0], fr = sl ? sl.z / LIM : 0;
      let moving = false;
      if (result === 'win') { B.st = 'look'; }
      else if (C.ENABLE_BOSS_SUSPICION && sl && fr > .3) {
        const dx = sl.cx - B.x; B.face = fr > .8 ? 'sus' : 'sus'; B.mark = fr > .8 ? '!' : '?';
        if (!B.susSaid) { B.susSaid = true; B.bub = pick(ODD_BOSS_LINES.sus); B.bubT = 1.6; SND.sus(); }
        if (Math.abs(dx) > 3) { const v = Math.sign(dx) * Math.min(Math.abs(dx), C.BOSS_HURRY * dt); B.x += v; B.dir = Math.sign(dx); moving = true; B.st = 'walk'; }
        else { B.st = 'inspect'; }
      } else {
        B.mark = ''; if (!sl) B.susSaid = false;
        if (B.face === 'sus' && !sl) B.face = 'idle';
        if (B.st === 'walk') { const dx = B.tx - B.x; if (Math.abs(dx) < 2) { B.st = 'look'; B.t = 0; B.lookDur = rand(.9, 1.8); B.face = 'idle'; } else { B.x += Math.sign(dx) * Math.min(Math.abs(dx), C.BOSS_WALK * dt); B.dir = Math.sign(dx); moving = true; } }
        else { if (B.t > B.lookDur * .5 && !B.flipped) { B.flipped = true; B.dir = -B.dir; } if (B.t >= B.lookDur) { B.st = 'walk'; B.flipped = false; let tx; do tx = rand(28, 398); while (Math.abs(tx - B.x) < 70); B.tx = tx; } }
        B.lineT -= dt; if (B.lineT <= 0) { B.lineT = rand(6, 10); B.bub = pick(ODD_BOSS_LINES.patrol); B.bubT = 1.8; }
        if (B.st === 'inspect') B.st = 'look';
      }
      if (moving) { B.ft += dt; if (B.ft > .13) { B.ft = 0; B.frame = (B.frame + 1) % 4; if (B.frame % 2) SND.step(); } } else B.frame = 0;
      B.moving = moving;
    };

    /* ---------- 그리기 도우미 ---------- */
    const R = Math.round;
    const rect = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(R(x), R(y), w, hh); };
    const spr = (name, x, y) => { const im = IM.prop[name]; if (im) g.drawImage(im, R(x), R(y)); };
    const sprAt = (name, x, y) => { const m = PM[name]; if (!m) return; const b = m.base ? m.base[0] : [m.w / 2, m.h]; spr(name, x - b[0], y - b[1]); };
    const face = (e, expr, x, y, tilt) => {
      const M = e.M, cw = SM.cw, ch = SM.ch; let col = tilt ? SM.tilt[tilt === 'L' ? 0 : 1] : SM.order.indexOf(expr); if (col < 0) col = 0;
      if (tilt) g.drawImage(IM.staff, col * cw, M.row * ch, cw, ch, R(x) - 4, R(y) - 4, cw, ch);
      else g.drawImage(IM.staff, col * cw, M.row * ch, cw, ch, R(x), R(y), cw, ch);
    };
    const bodyImg = (e, x, y) => g.drawImage(IM.staff, SM.body * SM.cw, e.M.row * SM.ch, SM.cw, SM.ch, R(x), R(y), SM.cw, SM.ch);
    const J = e => e.M.jacket;   // [본색, 밝은, 어두운]
    /* 팔: 어깨 → 팔꿈치 → 손. 소매(재킷색) 2칸 굵기 + 먹선, 손은 2×2 살색 */
    const line = (x0, y0, x1, y1, w, col) => { const d = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); g.fillStyle = col; for (let k = 0; k <= d; k++) { const x = x0 + (x1 - x0) * k / d, y = y0 + (y1 - y0) * k / d; g.fillRect(R(x - w / 2), R(y - w / 2), w, w); } };
    const arm = (e, side, hx, hy, ex, ey) => {
      const sx = e.cx + side * 9, sy = e.chinY + 4; if (ex == null) { ex = sx + side * 2; ey = (sy + hy) / 2 + 1; }
      line(sx, sy, ex, ey, 5, INK); line(ex, ey, hx, hy, 5, INK);
      line(sx, sy, ex, ey, 3, J(e)[0]); line(ex, ey, hx, hy, 3, J(e)[0]);
      g.fillStyle = J(e)[2]; g.fillRect(R(ex - 1), R(ey), 2, 1);
      rect(hx - 2, hy - 2, 4, 4, INK); rect(hx - 1, hy - 1, 2, 2, '#fde6d6'); rect(hx - 1, hy, 2, 1, '#f4cdb8');
    };
    const paper = (x, y, w, hh, fold) => { rect(x - 1, y - 1, w + 2, hh + 2, INK); rect(x, y, w, hh, '#fbfaf3'); g.fillStyle = '#b7bcc6'; for (let k = 2; k < hh - 1; k += 2) g.fillRect(R(x + 1), R(y + k), w - 3 - (k % 3), 1);
      if (fold) { g.fillStyle = '#e4e0d4'; for (let k = 0; k < 3; k++) g.fillRect(R(x + w - 3 + k), R(y), 3 - k, 1 + k); } };
    const zGlyph = (x, y, s, a) => { g.globalAlpha = a; x = R(x); y = R(y);
      const plot = col => { g.fillStyle = col; g.fillRect(x, y, s, 1); g.fillRect(x, y + s - 1, s, 1); for (let j = 1; j < s - 1; j++) g.fillRect(x + s - 1 - j, y + j, 1, 1); };
      g.save(); for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { g.translate(dx, dy); plot('#FFFDF8'); g.translate(-dx, -dy); } g.restore(); plot('#3b5bbd'); g.globalAlpha = 1; };
    const txt = (s, x, y, size, col, al = 'center', w = 400) => { g.font = `${w} ${size}px 'Galmuri Display','Malgun Gothic',sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const bubble = (s, x, y, col = '#FFFDF8', tc = INK) => { g.font = `400 7px 'Galmuri Display','Malgun Gothic',sans-serif`; const w = Math.ceil(g.measureText(s).width) + 8, bx = clamp(R(x - w / 2), 2, AW - w - 2), by = R(y - 11);
      rect(bx - 1, by - 1, w + 2, 12, INK); rect(bx, by, w, 10, col); rect(clamp(R(x) - 1, bx + 2, bx + w - 4), by + 10, 3, 2, INK); rect(clamp(R(x), bx + 3, bx + w - 3), by + 10, 1, 1, col); txt(s, bx + w / 2, by + 5.5, 7, tc); };

    /* 직원 한 명의 이번 프레임 자세 */
    const pose = e => {
      const P = { face: 'focus', hx: 0, hy: 0, tilt: null, by: 0, L: null, R: null, low: true, hold: null, mugUp: false, mark: '', zz: false, sweat: false, paperDesk: false, armsOver: false };
      const tt = t + e.ph, L = [e.cx - 8, e.B + 1], Rr = [e.cx + 8, e.B + 1];
      const typing = rate => { const f = Math.floor(tt * rate) % 2; P.L = [L[0], L[1] - (f ? 1 : 0)]; P.R = [Rr[0], Rr[1] - (f ? 0 : 1)]; };
      const blink = e.blinkT > 0;
      if (e.st === 'caught') { P.face = 'caught'; P.hy = -3; P.by = -1; P.L = [e.cx - 12, e.chinY + 3]; P.R = [e.cx + 12, e.chinY + 3]; P.mark = 'red'; return P; }
      if (e.st === 'wake') {
        const w = C.WAKE_ANIM, k = 1.6, a = (w[0] + w[1]) * k, b = a + w[2] * k;
        if (e.wakeT < a) { P.face = 'startled'; P.hy = -2; P.L = L; P.R = Rr; P.mark = '!'; }
        else if (e.wakeT < b) { P.face = 'fluster'; P.hy = -1; P.L = L; P.R = Rr; P.mark = '!'; }
        else { P.face = 'resume'; typing(14); }
        return P;
      }
      if (e.st === 'sleep') {
        const fr = e.z / LIM, br = Math.sin(tt * 2.1) > 0 ? 1 : 0; P.face = fr >= C.DEEP_SLEEP_AT ? 'deep' : 'sleep'; P.zz = true; P.L = L; P.R = Rr;
        switch (e.pose) {
          case 'chin': P.hy = 1 + br; P.hx = 1; P.R = [e.cx + 3, e.chinY + 1]; P.Re = [e.cx + 10, e.B - 1]; P.low = false; break;
          case 'bow': P.hy = 4 + br; break;
          case 'nod': { const s = (tt * .9) % 1; P.hy = s < .85 ? 1 + Math.floor(s / .85 * 4) : 1; P.face = 'deep'; break; }
          case 'cheeks': P.hy = 1 + br; P.L = [e.cx - 8, e.chinY - 3]; P.Le = [e.cx - 10, e.B - 1]; P.R = [e.cx + 8, e.chinY - 3]; P.Re = [e.cx + 10, e.B - 1]; P.low = false; break;
          case 'tiltL': P.tilt = 'L'; P.hx = -1; P.hy = 2 + br; break;
          case 'tiltR': P.tilt = 'R'; P.hx = 1; P.hy = 2 + br; break;
          case 'lean': P.tilt = 'L'; P.hy = -1 + br; P.by = -1; P.L = [e.cx - 12, e.B + 3]; P.R = [e.cx + 12, e.B + 3]; break;
          case 'paper': P.hy = 4 + br; P.paperDesk = true; P.L = [e.cx - 10, e.B + 2]; P.R = [e.cx + 10, e.B + 2]; break;
          case 'desk': P.hy = 8; P.L = [e.cx + 6, e.B - 3]; P.Le = [e.cx - 13, e.B - 1]; P.R = [e.cx - 6, e.B - 2]; P.Re = [e.cx + 13, e.B - 1]; P.armsOver = true; P.low = false; break;
        }
        if (P.tilt) P.face = 'sleep';
        return P;
      }
      if (e.st === 'pre') {
        const p = e.preT;
        if (p < PRE[0]) { P.face = blink || Math.floor(tt * 1.5) % 3 === 0 ? 'blink' : 'tired'; P.hy = 1; typing(3); }
        else if (p < PRE[0] + PRE[1]) {
          if (e.tired === 'yawn') { P.face = 'yawn'; P.hy = -1; P.L = L; P.R = [e.cx + 2, e.chinY - 2]; P.Re = [e.cx + 11, e.chinY + 7]; P.low = false; }
          else { P.face = 'tired'; P.L = L; const rub = Math.floor(tt * 6) % 2; P.R = [e.cx + 5 + rub, e.chinY - 8]; P.Re = [e.cx + 11, e.chinY + 6]; P.low = false; }
        } else { const s = ((p - PRE[0] - PRE[1]) * 2.2) % 1; P.face = 'drowsy'; P.hy = s < .8 ? Math.floor(s / .8 * 4) : 0; P.L = L; P.R = Rr; }
        return P;
      }
      // 일하는 중
      if (e.relief > 0) { P.face = 'relief'; typing(4); return P; }
      if (e.shock > 0) { P.face = 'fluster'; P.hy = -1; P.L = L; P.R = Rr; P.sweat = true; return P; }
      if (e.huh > 0) { P.face = 'puzzled'; P.hy = -1; P.L = L; P.R = Rr; P.mark = '?'; return P; }
      const a = e.act, at = e.actT;
      P.face = blink ? 'blink' : 'focus';
      switch (a) {
        case 'type': typing(7); if (Math.floor(tt * 2) % 5 === 0) P.hy = 1; break;
        case 'fast': typing(12); P.face = blink ? 'blink' : 'focus'; break;
        case 'mouse': { P.L = L; const mx = e.cx + (e.S.mouse || 22), wob = Math.sin(tt * 2.3) * 1.5; P.R = [mx + wob, e.B + 4 - (Math.floor(tt * 3) % 4 === 0 ? 1 : 0)]; P.Re = [e.cx + 14, e.B - 1]; P.mouse = [mx + wob, e.B + 5]; break; }
        case 'read': case 'flip': { P.hy = 1; P.L = [e.cx - 7, e.chinY + 6]; P.R = [e.cx + 7, e.chinY + 6]; P.Le = [e.cx - 12, e.B - 1]; P.Re = [e.cx + 12, e.B - 1]; P.low = false;
          P.hold = { kind: 'paper', x: e.cx - 7, y: e.chinY + 1, fold: a === 'flip' && (at % 1) < .35 }; if (a === 'flip' && (at % 1) < .05) SND.paper(); break; }
        case 'write': { P.hy = 1; P.L = L; const wx = e.cx + 19 + Math.sin(tt * 9) * 2, wy = e.B + 4 + (Math.floor(tt * 5) % 2); P.R = [wx, wy]; P.Re = [e.cx + 14, e.B]; P.pen = [wx, wy]; P.paperSide = true; break; }
        case 'files': { const s = (at / e.actDur); const k = s < .5 ? s * 2 : 2 - s * 2; P.L = [e.cx - 30 + k * 18, e.B + 4 - k * 4]; P.Le = [e.cx - 16, e.B]; P.R = Rr; P.folder = [P.L[0], P.L[1]]; break; }
        case 'calc': { P.L = L; P.R = [e.cx + 25 + (Math.floor(tt * 6) % 3) - 1, e.B + 3 - (Math.floor(tt * 8) % 2)]; P.Re = [e.cx + 15, e.B]; break; }
        case 'phone': { P.face = Math.floor(tt * 5) % 2 ? 'talk' : 'neutral'; P.hy = Math.floor(tt * 1.4) % 2; P.R = Rr; P.L = [e.cx - 10, e.chinY - 4]; P.Le = [e.cx - 13, e.B - 2]; P.low = false; P.hold = { kind: 'receiver', x: e.cx - 12, y: e.chinY - 8 }; break; }
        case 'headset': { P.face = Math.floor(tt * 5) % 2 ? 'talk' : 'neutral'; P.hy = Math.floor(tt * 1.4) % 2; P.L = L; P.R = [e.cx + 12, e.chinY - 9]; P.Re = [e.cx + 15, e.chinY + 6]; P.low = false; break; }
        case 'coffee': {
          const d = e.actDur, s = at / d, mug = e.S.mug, mp = e.S.props.find(p => p[0] === mug), mx = e.cx + (mp ? mp[1] : 26), my = e.B + 6;
          const up = [e.cx + 4, e.chinY + 1]; let k;
          if (s < .2) k = s / .2; else if (s < .7) k = 1; else if (s < .88) k = 1 - (s - .7) / .18; else k = 0;
          const hxp = mx + (up[0] - mx) * k, hyp = my - 2 + (up[1] - my + 2) * k; P.L = L; P.R = [hxp, hyp]; P.Re = [e.cx + 13, e.B - 1 - k * 4]; P.low = k < .2;
          if (k > 0) { P.mugUp = true; P.hold = { kind: 'mug', name: mug, x: hxp, y: hyp + 3 }; }
          if (s >= .2 && s < .7) { P.face = 'relief'; P.hy = -1; }
          if (s >= .86 && !e.cupSnd) { e.cupSnd = true; SND.cup(); } if (s < .5) e.cupSnd = false;
          break; }
        case 'tablet': { P.hy = 1; P.L = [e.cx - 7, e.chinY + 7]; P.R = [e.cx + 7 + (Math.floor(tt * 1.5) % 3 === 0 ? -3 : 0), e.chinY + 7]; P.Le = [e.cx - 12, e.B - 1]; P.Re = [e.cx + 12, e.B - 1]; P.low = false; P.hold = { kind: 'tablet', x: e.cx, y: e.chinY + 11 }; break; }
        case 'stretch': { const s = at / e.actDur, k = s < .25 ? s / .25 : s > .8 ? (1 - s) / .2 : 1; P.face = k > .5 ? 'relief' : 'focus'; P.hy = -R(k);
          P.L = [e.cx - 9 - k * 3, e.B + 1 - k * 40]; P.R = [e.cx + 9 + k * 3, e.B + 1 - k * 40]; P.Le = [e.cx - 13, e.chinY - k * 6]; P.Re = [e.cx + 13, e.chinY - k * 6]; P.low = false; break; }
        default: typing(7);
      }
      return P;
    };

    const drawEmp = (e, layer) => {
      const P = e._P, M = e.M, hx = e.cx - Math.round(M.cx) + P.hx, hy = e.chinY - M.yc + P.hy;
      if (layer === 'back') {
        // 의자 → 몸통 → 머리 → (책상은 따로)
        const cm = PM[e.S.chair]; spr(e.S.chair, e.cx - cm.w / 2, e.chinY - 22);
        bodyImg(e, e.cx - Math.round(M.cx) - 1, e.chinY + P.by);
        if (!P.armsOver) face(e, P.face, hx, hy, P.tilt);
        else { g.save(); g.beginPath(); g.rect(0, 0, AW, e.B - 4); g.clip(); face(e, P.face, hx, hy, null); g.restore(); }
        // 김쿼카 헤드셋 불빛
        if (e.id === '07') { const on = P.zz ? Math.sin(t * 3) > 0 : true; rect(hx + (P.tilt ? -2 : 0) + 29, hy + 18, 1, 2, on ? (P.zz ? '#58e0ff' : '#7dffb9') : '#2a5a66'); }
      } else if (layer === 'desk') {
        const dm = PM[e.S.desk]; spr(e.S.desk, e.cx - dm.w / 2, e.B - dm.top_back[0][1]);
        if (P.low) { if (P.L) arm(e, -1, P.L[0], P.L[1], P.Le && P.Le[0], P.Le && P.Le[1]); if (P.R) arm(e, 1, P.R[0], P.R[1], P.Re && P.Re[0], P.Re && P.Re[1]); }
        else { if (P.L && P.L[1] > e.B - 3 && !P.armsOver) arm(e, -1, P.L[0], P.L[1], P.Le && P.Le[0], P.Le && P.Le[1]); if (P.R && P.R[1] > e.B - 3 && !P.armsOver) arm(e, 1, P.R[0], P.R[1], P.Re && P.Re[0], P.Re && P.Re[1]); }
        // 책상 위 소품
        for (const [nm, dx] of e.S.props) { if (P.mugUp && nm === e.S.mug) continue; if (nm === 'phone' && P.hold && P.hold.kind === 'receiver') { sprAt(nm, e.cx + dx, e.B + 7); rect(e.cx + dx - 7, e.B + 1, 4, 3, '#2e3138'); continue; } sprAt(nm, e.cx + dx, e.B + 7); }
        if (P.paperSide) paper(e.cx + 14, e.B + 2, 11, 6);
        if (P.mouse) { rect(P.mouse[0] - 2, P.mouse[1] - 1, 5, 4, INK); rect(P.mouse[0] - 1, P.mouse[1], 3, 2, '#f1f2f4'); }
        const lm = PM[e.S.laptop]; spr(e.S.laptop, e.cx - lm.w / 2, e.B + 6 - lm.base[0][1]);
        // 야근 · 비 오는 밤: 화면 불빛이 얼굴에 은은하게
        if (bgId === 'night' || bgId === 'rain') { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(70,110,170,.08)'; g.fillRect(e.cx - 12, e.chinY - 14, 24, 14); g.globalCompositeOperation = 'source-over'; }
        if (P.paperDesk) { paper(e.cx - 12, e.B + 1, 10, 6); paper(e.cx + 2, e.B + 2, 10, 6); }
        if (P.pen) { rect(P.pen[0] - 1, P.pen[1] - 5, 1, 5, '#2a63c9'); }
        if (P.folder) { rect(P.folder[0] - 4, P.folder[1] - 3, 8, 5, INK); rect(P.folder[0] - 3, P.folder[1] - 2, 6, 3, '#d23a2a'); }
        // 들어 올린 팔(책상 위)
        if (!P.low) { if (P.L && (P.L[1] <= e.B - 3 || P.armsOver)) arm(e, -1, P.L[0], P.L[1], P.Le && P.Le[0], P.Le && P.Le[1]); if (P.R && (P.R[1] <= e.B - 3 || P.armsOver)) arm(e, 1, P.R[0], P.R[1], P.Re && P.Re[0], P.Re && P.Re[1]); }
        if (P.hold) {
          const H = P.hold;
          if (H.kind === 'paper') paper(H.x, H.y, 14, 10, H.fold);
          else if (H.kind === 'mug') sprAt(H.name, H.x, H.y);
          else if (H.kind === 'tablet') { rect(H.x - 8, H.y - 6, 16, 10, INK); rect(H.x - 7, H.y - 5, 14, 8, '#2b2e35'); rect(H.x - 6, H.y - 4, 12, 6, '#8fd0ff'); rect(H.x - 5, H.y - 3, 6, 1, '#ffffff'); rect(H.x - 5, H.y - 1, 8, 1, '#5aa0d8'); }
          else if (H.kind === 'receiver') { rect(H.x - 1, H.y - 1, 4, 11, INK); rect(H.x, H.y, 2, 9, '#3a3d44'); rect(H.x, H.y - 1, 3, 2, INK); rect(H.x, H.y + 8, 3, 2, INK); }
        }
        // 명패(좌석 번호 = 숫자키)
        const px = e.cx - 50, py = e.B + 13; rect(px, py, 10, 10, INK); rect(px + 1, py + 1, 8, 8, '#2b3a55'); txt(String(e.i + 1), px + 5, py + 5.5, 8, '#fbe7b8');
        rect(px + 10, py, 33, 10, INK); rect(px + 10, py + 1, 32, 8, '#fbf6e9'); txt(e.name, px + 26, py + 5.5, 8, INK);
      }
    };
    const drawMarks = e => {
      const P = e._P, M = e.M, hx = e.cx - Math.round(M.cx) + P.hx, hy = e.chinY - M.yc + P.hy, top = Math.min(e.chinY - 26, hy + 1);
      if (e.st === 'sleep' && C.ENABLE_SLEEP_GAUGE) {
        const fr = clamp(e.z / LIM, 0, 1), col = fr < .3 ? '#58b86a' : fr < .65 ? '#f2c94c' : fr < .85 ? '#f08a3a' : '#d8453a', blinkOn = fr < .85 || Math.floor(t * 8) % 2;
        const gx = e.cx - 12, gy = top - 6; rect(gx - 1, gy - 1, 26, 7, INK); rect(gx, gy, 24, 5, '#3a3340');
        rect(gx + 6, gy + 1, Math.round(17 * fr), 3, blinkOn ? col : '#ffffff');
        // 달 아이콘 · 위험 아이콘
        if (fr < .85) { rect(gx + 1, gy + 1, 3, 3, '#f2c94c'); rect(gx + 2, gy + 1, 2, 2, '#3a3340'); } else { rect(gx + 2, gy, 1, 3, '#FFFDF8'); rect(gx + 2, gy + 4, 1, 1, '#FFFDF8'); }
      }
      if (P.zz && C.ENABLE_ZZZ_EFFECT) for (let k = 0; k < 3; k++) { const s = ((t * .7 + k / 3) % 1); zGlyph(hx + M.w - 5 + s * 8, hy + 8 - s * 18, s < .33 ? 4 : s < .66 ? 5 : 6, s < .75 ? 1 : (1 - s) * 4); }
      if (P.mark === '!' ) { rect(e.cx - 2, top - 10, 4, 8, INK); rect(e.cx - 1, top - 9, 2, 4, '#F2BB66'); rect(e.cx - 1, top - 4, 2, 1, '#F2BB66'); }
      if (P.mark === 'red') { rect(e.cx - 3, top - 12, 6, 11, INK); rect(e.cx - 2, top - 11, 4, 6, '#d8453a'); rect(e.cx - 2, top - 4, 4, 2, '#d8453a'); }
      if (P.mark === '?' && e.line) { bubble(e.line, e.cx + 6, top - 2); }
      if (P.sweat) { rect(hx + M.w - 6, hy + 8, 2, 3, '#9fd4ff'); }
    };
    const drawBoss = () => {
      if (!IM.boss) return;
      const B = boss, bodyK = B.st === 'inspect' ? 5 : B.moving ? 1 + B.frame : 0, faceK = Math.max(0, BM.faces.indexOf(B.face));
      const flip = B.dir > 0, bx = R(B.x), top = FEET - BM.bh + 1, bob = B.moving && B.frame % 2 ? 1 : 0;
      g.fillStyle = 'rgba(20,14,12,.28)'; g.fillRect(bx - 12, FEET, 24, 2); g.fillRect(bx - 9, FEET + 2, 18, 1);
      g.save(); g.translate(bx, 0); if (flip) g.scale(-1, 1);
      g.drawImage(IM.boss, bodyK * 36, 36, 36, BM.bh, -18, top, 36, BM.bh);
      g.drawImage(IM.boss, faceK * 36, 0, 36, 36, -18, top - BM.neck - bob + (B.st === 'inspect' ? 1 : 0), 36, 36);
      g.restore();
      /* 표시는 머리 옆에(뒷줄 직원 얼굴을 가리지 않게) */
      const side = B.x < AW / 2 ? 1 : -1, my = top - 18;
      if (B.mark) { const red = B.mark === '!', mx = bx + side * 15; rect(mx - 3, my - 5, 7, 11, INK); rect(mx - 2, my - 4, 5, 9, '#FFFDF8'); txt(B.mark, mx + .5, my + 1, 8, red ? '#d8453a' : '#3b5bbd', 'center', 700); }
      if (B.bubT > 0 && B.bub) { g.font = `400 7px 'Galmuri Display','Malgun Gothic',sans-serif`; const w = Math.ceil(g.measureText(B.bub).width) + 8; bubble(B.bub, bx + side * (24 + w / 2), my + 12, '#fbf6e9'); }
    };
    const drawClock = () => {
      const [cx, cy] = GM.clock, f = clamp(c.elapsed() / c.limit, 0, 1), mins = 50 + f * 10, ma = mins / 60 * Math.PI * 2, ha = (17 + mins / 60) / 12 * Math.PI * 2;
      g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(cx + .5, cy + .5); g.lineTo(cx + .5 + Math.sin(ma) * 5.5, cy + .5 - Math.cos(ma) * 5.5); g.stroke();
      g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx + .5, cy + .5); g.lineTo(cx + .5 + Math.sin(ha) * 3.6, cy + .5 - Math.cos(ha) * 3.6); g.stroke();
      rect(cx, cy, 1, 1, '#d8453a');
    };
    const TINT = GM.tint[bgId];
    const draw = () => {
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
      if (IM.bg) g.drawImage(IM.bg, 0, 0); else { g.fillStyle = '#3a3040'; g.fillRect(0, 0, AW, AH); }
      const [qx, qy, qw, qh] = GM.plaque; txt('지력상사', qx + qw / 2 + .5, qy + qh / 2 + 1, 6.5, '#fbe7b8');
      drawClock();
      if (IM.staff) for (const row of [0, 1, 2]) {
        const es = emps.filter(e => e.row === row);
        es.forEach(e => { e._P = pose(e); drawEmp(e, 'back'); });
        es.forEach(e => drawEmp(e, 'desk'));
      }
      if (TINT) { g.fillStyle = `rgba(${TINT[0]},${TINT[1]},${TINT[2]},${TINT[3]})`; g.fillRect(0, 0, AW, AH); }
      drawBoss();
      if (IM.staff) emps.forEach(drawMarks);
      fx.forEach(p => { g.globalAlpha = clamp(1 - p.t / p.life, 0, 1); g.fillStyle = p.col; g.fillRect(R(p.x), R(p.y), p.s, p.s); }); g.globalAlpha = 1;
      pops.forEach(p => txt(p.txt, p.x, p.y - p.t * 12, 8, `rgba(216,69,58,${clamp(1.4 - p.t * 1.5, 0, 1).toFixed(2)})`, 'center', 700));
      if (flash > 0) { g.fillStyle = `rgba(216,40,40,${(flash * .22).toFixed(2)})`; g.fillRect(0, 0, AW, AH); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000); tmB.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('warn', s <= 10 && !done);
    };
    c.frame(dt => { if (!started) return; const d = Math.min(.05, dt / (c.speed || 1)) * AS; step(d); draw(); });

    /* ---------- 시작 ---------- */
    const go = () => { if (started || c.over) return; started = true; root.classList.add('od-ready'); c.pause(false); amb = loopNoise('lowpass', 380, .5); lset(amb, .01, .6); boss.bub = '다들 열심히 일하고 있겠지?'; boss.bubT = 2; draw(); };
    Promise.all(needs).then(go); c.after(4000, go);

    if (window.__oddTest) window.__toegun.odd = {
      info: () => ({ started, done, result, n, need, LIM, bg: bgId, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), relax: c.relax, caughtName: caughtE && caughtE.name, speed: c.speed, over: c.over, loops: loops.size, cap: phaseCap(), busy: busy(),
        emps: emps.map(e => ({ i: e.i, id: e.id, name: e.name, st: e.st, act: e.act, z: +e.z.toFixed(2), pre: +e.preT.toFixed(2), pose: e.pose, huh: +e.huh.toFixed(2), rest: +e.rest.toFixed(2), slept: e.slept, woke: e.woke, acts: [...e.actsSeen], face: e._P && e._P.face })),
        boss: { x: +boss.x.toFixed(1), st: boss.st, face: boss.face, mark: boss.mark, dir: boss.dir } }),
      wake: i => wake(i, 'test'),
      sleepNow: i => { const e = emps[i]; if (e && e.z < 0 && !done) { e.st = 'sleep'; e.z = 0; e.pose = e.S.sleep[0]; } },
      preNow: i => { const e = emps[i]; if (e && e.z < 0 && !done) { e.st = 'pre'; e.preT = 0; } },
      setPose: (i, p) => { emps[i].pose = p; }, setAct: (i, a) => { const e = emps[i]; e.st = 'work'; e.act = a; e.actT = 0; e.actDur = 99; },
      hold: b => { next = b ? 1e9 : .5; },
      center: i => { const e = emps[i], r = cv.getBoundingClientRect(); return [r.left + e.cx / AW * r.width, r.top + (e.chinY - 10) / AH * r.height]; },
      floor: () => { const r = cv.getBoundingClientRect(); return [r.left + 140 / AW * r.width, r.top + 262 / AH * r.height]; }
    };
  } });