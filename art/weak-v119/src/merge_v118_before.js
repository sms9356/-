G.merge = { id: 'merge', name: '직장인 필수템', cmd: '같은 것끼리 합쳐 텀블러를 만들어라', hint: '마우스·터치로 위치 잡고 눌러 떨어뜨리기 · 빨간 선 위로 쌓이면 실패', boss: '책상이 그게 뭔가. 좀 합쳐서 정리하게.', time: MERGE_CONFIG.TIME_LIMIT,
  setup(root, c) {
    /* v5.0 remaster: Blender로 만든 2.5D 소품 캡슐 6단계 × 외형 5종, 금속 퍼즐 보드 3종, 사무실 배경 5종.
       물리는 기존 수치·순서 그대로(mergePhysicsStep), 1/60초 고정 간격으로만 바꿈. 회전·눌림·합성 연출은 그림에만 적용 */
    if (!document.getElementById('me-css')) document.head.append(h('style', { id: 'me-css' }, MERGE_CSS));
    const C = MERGE_CONFIG, IT = MERGE_ITEMS, IMG = MERGE_IMG, MT = MERGE_META;
    const W = 852, H = 548, L = C.BOARD_LEFT, Rt = C.BOARD_RIGHT, TOP = C.BOARD_TOP, FL = C.BOARD_FLOOR, LINE = C.DANGER_LINE, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    const goal = c.relax ? C.RELAXED_GOAL_LEVEL : C.NORMAL_GOAL_LEVEL, INK = '#241C1A', FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    if (c.relax) $('#cmd').textContent = '같은 것끼리 합쳐 영양제를 만들어라';
    if (!MERGE_BAG.length) { MERGE_BAG = shuffle(Object.keys(IMG.bg)); if (MERGE_BAG[0] === MERGE_LAST_BG) MERGE_BAG.push(MERGE_BAG.shift()); }
    const bgId = C.RANDOM_BACKGROUND ? MERGE_BAG.shift() : 'night'; MERGE_LAST_BG = bgId;
    const BKEYS = Object.keys(IMG.board), boardId = BKEYS[Math.floor(Math.random() * BKEYS.length)];
    const rv = () => C.RANDOM_ITEM_APPEARANCE ? Math.floor(Math.random() * C.ITEM_DESIGN_VARIANTS) : 0;
    root.classList.add('me-root');
    const cv = h('canvas', { class: 'me-cv', width: W * 2, height: H * 2 }), g0 = cv.getContext('2d'); let g = g0; root.append(cv);

    /* ---------- 그림 불러오기(다 불러올 때까지 시계 정지) ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { shell: [], item: [], ui: {} }; c.pause(true);
    const needs = [load(IMG.bg[bgId]).then(i => IM.bg = i), load(IMG.board[boardId].panel).then(i => IM.panel = i), load(IMG.board[boardId].frame).then(i => IM.frame = i)];
    IMG.shell.forEach((s, k) => needs.push(load(s).then(i => IM.shell[k] = i)));
    IMG.item.forEach((row, k) => { IM.item[k] = []; row.forEach((s, v) => needs.push(load(s).then(i => IM.item[k][v] = i))); });
    ['pushpin', 'figure_base', 'figure'].forEach(n => needs.push(load(IMG.ui[n]).then(i => IM.ui[n] = i)));

    /* ---------- 소리(전용 · 공통 음소거 따름 · 한꺼번에 너무 많이 나지 않게) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const loopNoise = (type, f, q) => { if (opt.muted || !actx) return null; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = 0;
      s.connect(fl).connect(gn).connect(out()); s.start(); const Lp = { s, gn }; loops.add(Lp); return Lp; } catch (e) { return null; } };
    const lset = (Lp, v, tc = .2) => { if (!Lp) return; try { Lp.gn.gain.setTargetAtTime(v, actx.currentTime, tc); } catch (e) {} };
    const stopLoops = () => { loops.forEach(Lp => { try { Lp.gn.gain.value = 0; Lp.s.stop(); } catch (e) {} }); loops.clear(); };
    c.cleanup(stopLoops);
    const last = {}; let budget = 0, budgetT = 0;
    const gate = (k, ms) => { const n = performance.now(); if (n - budgetT > 1000) { budgetT = n; budget = 0; } if (budget > 14 || (last[k] && n - last[k] < ms)) return false; last[k] = n; budget++; return true; };
    const HIT = [
      v => tone(2100 + Math.random() * 500, .02, 'triangle', .01 * v),                                                  // 사탕: 톡
      v => { tone(360, .05, 'sine', .022 * v); noise(.04, 'lowpass', 900, .012 * v); },                               // 종이컵: 툭
      v => noise(.07, 'bandpass', 2600, .016 * v, .7),                                                                 // 파스 포장지: 바스락
      v => { tone(2500, .015, 'square', .007 * v); tone(1650, .02, 'square', .006 * v, .012); },                       // 영양제: 딸깍
      v => { tone(1250, .16, 'sine', .016 * v); tone(2680, .1, 'sine', .009 * v); },                                   // 텀블러: 쨍
      v => noise(.08, 'lowpass', 650, .02 * v)                                                                         // 연차 서류: 툭
    ];
    const SND = {
      drop: () => { tone(420, .04, 'triangle', .04); noise(.05, 'highpass', 2400, .008); },
      ready: () => { if (gate('ready', 300)) tone(1480, .02, 'sine', .008); },
      hit: (k, sp) => { if (gate('hit' + k, 70)) HIT[k](Math.min(1, .35 + sp / 1400)); },
      merge: k => { const f = 520 + k * 90; tone(f, .07, 'square', .04); tone(f * 1.5, .09, 'triangle', .032, .05); if (k >= 2) tone(f * 2, .12, 'sine', .02, .1); if (k >= 4) noise(.3, 'highpass', 5000, .015, .5, .05); },
      chain: n => { if (gate('chain', 120)) for (let i = 0; i < Math.min(5, n + 1); i++) tone(880 * Math.pow(1.26, i), .06, 'square', .02, .08 + i * .055); },
      warn: () => { if (gate('warn', 380)) tone(1100, .06, 'square', .016); },
      near: () => { if (gate('near', 1400)) tone(760, .05, 'triangle', .012); },
      goal: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'square', .042, i * .07)); noise(.6, 'highpass', 6000, .02, .5, .2); },
      fail: () => { tone(220, .18, 'sawtooth', .035); tone(165, .3, 'sawtooth', .035, .15); }
    };

    /* ---------- 상태 ---------- */
    const S = { balls: [], ev: [], over: 0, rng: Math.random, pickVariant: () => rv() };
    let ax = 426, next = C.RANDOM_ITEM ? mergeFirstItem() : 0, nextV = rv(), cd = .2, acc = 0, done = null, t = 0, started = false, wasReady = false;
    let drops = 0, merges = 0, maxK = 0, chainMax = 0, endT = 0, goalBall = null, amb = null, nearOn = false;
    const fx = [], parts = [], pops = [];
    const fig = { face: 'neutral', until: 0, blinkAt: 2.5, jump: 0, clap: 0, alarm: 0 };
    const figSet = (f, sec) => { fig.face = f; fig.until = t + sec; };
    const BK = [];   // 속 소품 + 그림자(한 번만 구워 둠)
    let GL = null;   // 캡슐 표면 반사
    const bake = () => {
      IM.item.forEach((row, k) => { BK[k] = row.map(img => { if (!img) return null; const R = Math.ceil(IT[k].radius * 2), cc = document.createElement('canvas'); cc.width = cc.height = R * 2;
        const q = cc.getContext('2d'), sz = R * 1.45, f = sz / img.width, p = Math.ceil(img.width * .08) * f; q.imageSmoothingQuality = 'high';
        q.beginPath(); q.arc(R, R, R * .86, 0, 7); q.clip(); q.shadowColor = 'rgba(25,12,30,.42)'; q.shadowBlur = p * .8; q.shadowOffsetX = p * .25; q.shadowOffsetY = p * .5;
        q.drawImage(img, R - sz / 2, R - sz / 2, sz, sz); return cc; }); });
      GL = document.createElement('canvas'); GL.width = GL.height = 256; const q = GL.getContext('2d');
      let gr = q.createRadialGradient(92, 78, 4, 100, 90, 92); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(.45, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = gr; q.beginPath(); q.ellipse(98, 84, 74, 54, -.5, 0, 7); q.fill();
      q.strokeStyle = 'rgba(255,255,255,.35)'; q.lineWidth = 7; q.beginPath(); q.arc(128, 128, 104, Math.PI * 1.05, Math.PI * 1.45); q.stroke();
      q.strokeStyle = 'rgba(255,255,255,.14)'; q.lineWidth = 5; q.beginPath(); q.arc(128, 128, 104, Math.PI * .15, Math.PI * .4); q.stroke();
    };
    let LY = null;   // 움직이지 않는 그림(배경·보드 판·목표·단계표·포스트잇 글씨)을 한 장으로 구워 둠
    const bakeLayer = () => { if (c.over) return; LY = LY || document.createElement('canvas'); LY.width = W * 2; LY.height = H * 2; g = LY.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      try { drawStatic(); } finally { g = g0; } };
    const go = () => { if (started || c.over) return; started = true; bake(); bakeLayer(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(bakeLayer); root.classList.add('me-ready'); c.pause(false);
      if (C.ENABLE_OFFICE_AMBIENCE) { amb = loopNoise('lowpass', 210, .6); lset(amb, .012, .8); } };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));

    /* ---------- 입력: 보드 위(좌우 40px 여유)만 떨어뜨림. 포스트잇 · 단계표를 눌러도 아무 일 없음 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const drop = () => {
      if (!started || c.over || done || cd > 0) return false;
      const r = IT[next].radius, b = mergeBall(next, clamp(ax, L + r, Rt - r) + rand(-.5, .5), C.DROP_Y, nextV); S.balls.push(b);
      next = C.RANDOM_ITEM ? mergeNextItem() : 0; nextV = rv(); cd = C.DROP_COOLDOWN; wasReady = false; drops++; SND.drop(); if (fig.until < t) figSet('focus', .45); return true;
    };
    c.on(cv, 'pointermove', e => { if (!done) ax = clamp(lxy(e)[0], L, Rt); });
    c.on(cv, 'pointerdown', e => { const p = lxy(e); if (p[0] < L - C.INPUT_MARGIN || p[0] > Rt + C.INPUT_MARGIN) return; e.preventDefault(); if (done) return; ax = clamp(p[0], L, Rt); drop(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) drop(); } });
    const lr = lrKeys(c);

    /* ---------- 사건: 합성 · 충돌 ---------- */
    const burst = (x, y, cols, n, sp, size = 2, life = .5, up = 0) => { for (let i = 0; i < n && parts.length < 170; i++) { const a = Math.random() * 6.283, s = sp * (.35 + Math.random() * .65);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, c: cols[i % cols.length], s: size * (.7 + Math.random() * .6), life: life * (.7 + Math.random() * .5), t: 0 }); } };
    const winNow = nb => {
      done = 'win'; endT = t; goalBall = nb; c.pause(true); SND.goal(); figSet('smile', 9); fig.jump = 1.2; fig.clap = .9; lset(amb, 0, .3);
      burst(nb.x, nb.y, ['#f6c33a', '#ffe18a', '#ffffff', IT[nb.k].fx[0]], 46, 260, 2.6, .9, 40);
      c.after(1350, () => { if (!c.over) c.win(); });
    };
    const failNow = () => {
      done = 'fail'; endT = t; c.pause(true); SND.fail(); figSet('startled', 9); fig.alarm = 1; lset(amb, 0, .3);
      c.after(650, () => { if (!c.over) c.fail('필수템이 책상 밖으로 넘쳤습니다.\n“그걸 정리라고 했나?”'); });
    };
    const events = () => {
      for (const e of S.ev) {
        if (e.t !== 'merge') continue;
        const { a, b, nb } = e, k = nb.k, F = IT[k].fx; merges++; maxK = Math.max(maxK, k); chainMax = Math.max(chainMax, nb.chain);
        fx.push({ a: { x: a.x, y: a.y, k: a.k, v: a.v, ang: a.ang }, b: { x: b.x, y: b.y, k: b.k, v: b.v, ang: b.ang }, x: nb.x, y: nb.y, k, r: nb.r, t: 0, dur: (k >= 4 ? 300 : C.MERGE_EFFECT_DURATION_MS) / 1000 });
        burst(nb.x, nb.y, IT[a.k].fx.concat(F), 8 + k * 4, 120 + k * 30, 2, .45 + k * .05);
        if (k === 2) for (let i = 0; i < 4; i++) parts.push({ x: nb.x + rand(-8, 8), y: nb.y - nb.r * .4, vx: rand(-8, 8), vy: -30, c: 'rgba(255,255,255,.7)', s: 5, life: .5, t: 0, steam: 1 });
        SND.merge(k);
        if (nb.chain >= 2 && C.ENABLE_CHAIN_MERGE_EFFECT) { pops.push({ s: nb.chain + ' CHAIN', x: nb.x, y: nb.y - nb.r - 8, t: 0, col: '#ffe18a' }); SND.chain(nb.chain); }
        if (!done) { figSet('smile', .55); fig.clap = Math.max(fig.clap, .45); }
        if (k >= goal && !done) winNow(nb);
      }
      S.ev.length = 0;
      for (const b of S.balls) if (b.hit > C.IMPACT_MIN_SPEED && b.sqT > .06) {
        b.sq = Math.min(C.SQUASH_MAX, b.hit / 9000 + .012); b.sqT = 0;
        if (C.ENABLE_IMPACT_ANIMATION && b.hit > 320) burst(b.x + b.nx * b.r, b.y + b.ny * b.r, [IT[b.k].fx[1], '#ffffff'], 3 + Math.min(4, b.hit / 300 | 0), 70, 1.5, .25, 20);
        SND.hit(b.k, b.hit);
      }
    };

    /* ---------- 그리기 도우미 ---------- */
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3) => { g.font = `${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rrect = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const item = (k, v, x, y, r, ang = 0, al = 1) => {     // 캡슐 + 속 소품 + 표면 반사(크기는 r로 정함)
      if (al <= 0) return; g.globalAlpha = al;
      const sh = IM.shell[k]; if (sh) g.drawImage(sh, x - r, y - r, r * 2, r * 2); else { g.fillStyle = IT[k].color; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      const ci = BK[k] && BK[k][v];
      if (ci) { if (ang) { g.translate(x, y); g.rotate(ang); g.drawImage(ci, -r, -r, r * 2, r * 2); g.rotate(-ang); g.translate(-x, -y); } else g.drawImage(ci, x - r, y - r, r * 2, r * 2); }
      if (GL) g.drawImage(GL, x - r, y - r, r * 2, r * 2);
      g.globalAlpha = 1;
    };
    const ease = q => 1 - Math.pow(1 - q, 3);
    const STEAM = { night: [655, 432], winter: [652, 430] };

    /* ---------- 장면 ---------- */
    const drawBall = (b, a) => {
      const x = b.px + (b.x - b.px) * a, y = b.py + (b.y - b.py) * a, r = b.r;
      const sq = b.sqT < C.IMPACT_EFFECT_DURATION_MS / 1000 ? b.sq * Math.sin(Math.PI * b.sqT / (C.IMPACT_EFFECT_DURATION_MS / 1000)) : 0;
      const ps = b.pop < 1 ? (b.pop < .55 ? .78 + .3 * ease(b.pop / .55) : 1.08 - .08 * ease((b.pop - .55) / .45)) : 1;
      g.save(); g.translate(x, y);
      if (sq) { const an = Math.atan2(b.ny, b.nx); g.rotate(an); g.scale(1 - sq, 1 + sq * .7); g.rotate(-an); }
      if (ps !== 1) g.scale(ps, ps);
      item(b.k, b.v, 0, 0, r, C.ENABLE_ITEM_ROTATION ? b.ang : 0);
      if (b === goalBall) { const q = Math.min(1, (t - endT) / .45); g.strokeStyle = `rgba(255,225,138,${(.9 - q * .4).toFixed(2)})`; g.lineWidth = 3 + 3 * Math.sin(t * 9) ** 2; g.beginPath(); g.arc(0, 0, r + 3 + q * 6, 0, 7); g.stroke(); }
      g.restore();
    };
    const drawFigure = () => {
      const base = IM.ui.figure_base, fi = IM.ui.figure, FM = MT.figure, bx = 176, by = 512;
      if (base) g.drawImage(base, bx - 38, by - 40 * base.height / base.width * .9, 76, 76 * base.height / base.width);
      if (!fi) return;
      const sc = 2, jump = fig.jump > 0 ? Math.abs(Math.sin(fig.jump * 9)) * 7 * Math.min(1, fig.jump) : 0, breathe = Math.sin(t * 2.2) > .6 ? 1 : 0;
      const bodyTop = by - 17 - FM.bh * sc - jump, x0 = bx - 17 * sc, prevS = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
      g.drawImage(fi, FM.faces.length * 46, 0, 46, FM.bh, x0, bodyTop + breathe * .5, 46 * sc, FM.bh * sc);
      let face = fig.until > t ? fig.face : 'neutral'; if (face === 'neutral' && t > fig.blinkAt) { face = 'blink'; if (t > fig.blinkAt + .13) fig.blinkAt = t + 2 + Math.random() * 3; }
      const fiI = Math.max(0, FM.faces.indexOf(face));
      g.drawImage(fi, fiI * 46, 0, 46, 36, bx - 16 * sc, bodyTop - (FM.yc - 2) * sc + breathe * .5, 46 * sc, 36 * sc);
      g.imageSmoothingEnabled = prevS;
      if (fig.clap > 0) { const k = Math.abs(Math.sin(fig.clap * 22)); g.fillStyle = '#f3d2b8'; g.strokeStyle = INK; g.lineWidth = 1;
        for (const s of [-1, 1]) { const hx = bx + s * (4 + k * 8), hy = bodyTop + 14; g.fillRect(hx - 3, hy - 3, 6, 6); g.strokeRect(hx - 3, hy - 3, 6, 6); }
        if (k > .9) txt('짝', bx + 18, bodyTop - 4, 11, '#ffe18a', 'center', INK, 3); }
      if (fig.alarm > 0 || nearOn) { txt('!', bx + 30, bodyTop - 40 + Math.sin(t * 14) * 1.5, 22, '#e0405a', 'center', '#fffdf8', 4); }
      if (done === 'win') for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; txt('♪', bx + Math.cos(a) * 30, bodyTop - 20 + Math.sin(a) * 8, 11, '#ffe18a', 'center', INK, 3); }
    };
    const drawExample = () => {
      const ex = Math.floor(t / 3.2) % 2, k0 = ex ? (goal >= 4 ? 3 : 2) : 0, sw = (t % 3.2) < .25 ? (t % 3.2) / .25 : (t % 3.2) > 2.95 ? (3.2 - t % 3.2) / .25 : 1;
      item(k0, 0, -58, -44, 14, 0, sw); g.globalAlpha = sw; txt('+', -36, -44, 16.5, INK); item(k0, 1, -14, -44, 14, 0, sw); g.globalAlpha = sw; txt('→', 12, -44, 16.5, '#b8402f'); item(k0 + 1, 0, 44, -44, 18, 0, sw); g.globalAlpha = 1;
    };
    const drawPostit = live => {
      g.save(); g.translate(118, 262); g.rotate(-.045);
      if (live) { drawExample(); g.restore(); return; }
      g.fillStyle = 'rgba(30,18,10,.28)'; g.fillRect(-84, -76, 178, 172);
      const gr = g.createLinearGradient(0, -80, 0, 92); gr.addColorStop(0, '#fbe08a'); gr.addColorStop(1, '#f2c45a'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-88, -80); g.lineTo(88, -80); g.lineTo(88, 70); g.lineTo(66, 92); g.lineTo(-88, 92); g.closePath(); g.fill();
      g.fillStyle = '#d9a640'; g.beginPath(); g.moveTo(88, 70); g.lineTo(66, 70); g.lineTo(66, 92); g.closePath(); g.fill();
      const pin = IM.ui.pushpin; if (pin) g.drawImage(pin, -10, -96, 20, 20 * pin.height / pin.width);
      txt('같은 것 둘이 닿으면', 0, -10, 16.5, INK); txt('한 단계 큰 것으로!', 0, 12, 16.5, INK);
      g.fillStyle = 'rgba(120,80,30,.35)'; g.fillRect(-70, 30, 140, 2);
      g.font = `11px ${FNT}`; const w1 = g.measureText('빨간 선').width, w2 = g.measureText('을 넘겨 쌓으면').width;
      txt('빨간 선', -(w1 + w2) / 2, 48, 11, '#c0392b', 'left'); txt('을 넘겨 쌓으면', -(w1 + w2) / 2 + w1, 48, 11, '#4B3B35', 'left'); txt('책상이 넘칩니다!', 0, 66, 11, '#4B3B35');
      g.restore();
    };
    const STX = 636, STY = 98;
    const drawStepsLive = () => { const yy = STY + 48 + goal * 50, p = .5 + .5 * Math.sin(t * 4); g.strokeStyle = `rgba(232,160,30,${(.35 + p * .55).toFixed(2)})`; g.lineWidth = 1.5 + p; rrect(STX + 14, yy - 21, 190 - 28, 42, 8); g.stroke(); };
    const drawSteps = () => {
      const x = STX, y = STY, w = 190, rows = goal + 1, hh = 46 + rows * 50;
      g.fillStyle = 'rgba(20,12,10,.35)'; rrect(x + 4, y + 6, w, hh, 10); g.fill();
      const gw = g.createLinearGradient(x, y, x + w, y + hh); gw.addColorStop(0, '#b27a48'); gw.addColorStop(1, '#7e5030'); g.fillStyle = gw; rrect(x, y, w, hh, 10); g.fill();
      g.strokeStyle = '#4a2e1c'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#fbf6ea'; rrect(x + 9, y + 18, w - 18, hh - 27, 5); g.fill();
      const gc = g.createLinearGradient(0, y - 8, 0, y + 22); gc.addColorStop(0, '#e9edf2'); gc.addColorStop(.5, '#a7b0bd'); gc.addColorStop(1, '#6d7684'); g.fillStyle = gc; rrect(x + w / 2 - 34, y - 8, 68, 28, 6); g.fill();
      g.fillStyle = '#c9a24a'; rrect(x + w / 2 - 20, y - 2, 40, 10, 3); g.fill(); g.strokeStyle = '#3a3d44'; g.lineWidth = 1.5; rrect(x + w / 2 - 34, y - 8, 68, 28, 6); g.stroke();
      for (let i = 0; i < rows; i++) {
        const yy = y + 48 + i * 50, isG = i === goal;
        if (i) { g.fillStyle = 'rgba(120,100,80,.22)'; g.fillRect(x + 18, yy - 25, w - 36, 1); txt('▼', x + 36, yy - 25, 11, '#9a8a7a'); }
        if (isG) { g.fillStyle = 'rgba(246,195,51,.27)'; rrect(x + 14, yy - 21, w - 28, 42, 8); g.fill(); }
        item(i, 0, x + 36, yy, 18);
        txt(IT[i].name, x + 62, yy - (isG ? 6 : 0), 16.5, isG ? '#b8402f' : INK, 'left');
        if (isG) txt('← 목표!', x + 62, yy + 12, 11, '#b8402f', 'left');
      }
    };
    const drawGoal = () => {
      const x = 14, y = 12, w = 196, hh = 42;
      g.fillStyle = 'rgba(20,12,10,.3)'; rrect(x + 3, y + 4, w, hh, 9); g.fill(); g.fillStyle = '#fbf6ea'; rrect(x, y, w, hh, 9); g.fill(); g.strokeStyle = '#2a2440'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = '#b8402f'; g.lineWidth = 2.5; g.beginPath(); g.arc(x + 22, y + hh / 2, 9, 0, 7); g.stroke(); g.beginPath(); g.arc(x + 22, y + hh / 2, 3, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(x + 22, y + 6); g.lineTo(x + 22, y + 11); g.moveTo(x + 22, y + hh - 6); g.lineTo(x + 22, y + hh - 11); g.moveTo(x + 7, y + hh / 2); g.lineTo(x + 12, y + hh / 2); g.moveTo(x + 32, y + hh / 2); g.lineTo(x + 37, y + hh / 2); g.stroke();
      txt('목표 · ' + IT[goal].name, x + 40, y + hh / 2 + 1, 16.5, INK, 'left'); item(goal, 0, x + w - 22, y + hh / 2, 16);
    };
    const drawStatic = () => {
      if (IM.bg) g.drawImage(IM.bg, 0, 0, W, H); else { g.fillStyle = '#5a4060'; g.fillRect(0, 0, W, H); }
      const bm = MT.bg[bgId], t = 2.73;
      if (bm) { g.globalCompositeOperation = 'lighter'; for (const [lx, ly] of bm.lamps) { const s = .16 + .02 * Math.sin(t * 2.3 + lx); const gr = g.createRadialGradient(lx, ly + 6, 2, lx, ly + 10, 70); gr.addColorStop(0, `rgba(255,214,150,${s.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = gr; g.fillRect(lx - 70, ly - 60, 140, 140); } g.globalCompositeOperation = 'source-over'; }
      if (IM.panel) g.drawImage(IM.panel, L, TOP, Rt - L, FL - TOP); else { g.fillStyle = '#3b3450'; g.fillRect(L, TOP, Rt - L, FL - TOP); }
      let gr = g.createLinearGradient(0, TOP, 0, TOP + 34); gr.addColorStop(0, 'rgba(10,6,20,.45)'); gr.addColorStop(1, 'rgba(10,6,20,0)'); g.fillStyle = gr; g.fillRect(L, TOP, Rt - L, 34);
      gr = g.createLinearGradient(L, 0, L + 16, 0); gr.addColorStop(0, 'rgba(10,6,20,.4)'); gr.addColorStop(1, 'rgba(10,6,20,0)'); g.fillStyle = gr; g.fillRect(L, TOP, 16, FL - TOP);
      gr = g.createLinearGradient(Rt, 0, Rt - 16, 0); gr.addColorStop(0, 'rgba(10,6,20,.4)'); gr.addColorStop(1, 'rgba(10,6,20,0)'); g.fillStyle = gr; g.fillRect(Rt - 16, TOP, 16, FL - TOP);
      drawGoal(); drawPostit(false); drawSteps();
    };
    const draw = a => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      if (LY) g.drawImage(LY, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0); if (!LY) drawStatic();
      const st = STEAM[bgId]; if (st) for (let i = 0; i < 3; i++) { const q = ((t * .45 + i / 3) % 1); g.strokeStyle = `rgba(255,255,255,${(.32 * Math.sin(q * Math.PI)).toFixed(3)})`; g.lineWidth = 2.2; g.beginPath(); const sx = st[0] + (i - 1) * 6, sy = st[1] - q * 34; g.moveTo(sx, sy); g.quadraticCurveTo(sx + 6 * Math.sin(t * 2 + i), sy - 8, sx, sy - 16); g.stroke(); }
      /* 위험선 */
      const ov = S.over > 0 || done === 'fail', blink = ov ? (Math.sin(t * 16) > 0 ? 1 : .45) : 1;
      if (ov || nearOn) { const ga = g.createLinearGradient(0, LINE - 18, 0, LINE + 18); const al = ov ? .35 * blink : .16; ga.addColorStop(0, 'rgba(255,60,60,0)'); ga.addColorStop(.5, `rgba(255,60,60,${al.toFixed(2)})`); ga.addColorStop(1, 'rgba(255,60,60,0)'); g.fillStyle = ga; g.fillRect(L, LINE - 18, Rt - L, 36); }
      g.fillStyle = ov ? `rgba(255,70,70,${blink})` : nearOn ? '#ff5a5a' : '#e64848'; const off = C.ENABLE_DANGER_LINE_ANIMATION ? (t * (ov ? 40 : 12)) % 22 : 0;
      for (let x = L - 22 + off; x < Rt; x += 22) { const x0 = Math.max(L, x), x1 = Math.min(Rt, x + 13); if (x1 > x0) g.fillRect(x0, LINE - 2, x1 - x0, 4); }
      /* 낙하 안내선(실제 벽 아님) */
      const nr = IT[next].radius, nxp = clamp(ax, L + nr, Rt - nr);
      if (!done && C.ENABLE_DROP_GUIDE) { g.fillStyle = cd > 0 ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.28)'; for (let y = TOP + 4; y < FL; y += 12) g.fillRect(nxp - .75, y, 1.5, 7); }
      /* 아이템 그림자 → 아이템 */
      if (C.ENABLE_DYNAMIC_SHADOWS) { g.fillStyle = 'rgba(12,6,24,.28)'; for (const b of S.balls) { const x = b.px + (b.x - b.px) * a, y = b.py + (b.y - b.py) * a; g.beginPath(); g.ellipse(x + b.r * .16, y + b.r * .2, b.r * .98, b.r * .96, 0, 0, 7); g.fill(); } }
      for (const b of S.balls) drawBall(b, a);
      /* 합성 연출: 두 아이템이 가운데로 모이며 빛 → 새 아이템 */
      for (const f of fx) { const q = Math.min(1, f.t / f.dur), qa = ease(Math.min(1, q / .6));
        for (const o of [f.a, f.b]) { const r0 = IT[o.k].radius; item(o.k, o.v, o.x + (f.x - o.x) * qa, o.y + (f.y - o.y) * qa, r0 * (1 - .35 * qa), o.ang, (1 - q) * .85); }
        g.globalCompositeOperation = 'lighter'; const fr = f.r * (.3 + q * (f.k >= 4 ? 1.6 : 1.0)); const fg = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, fr); fg.addColorStop(0, `rgba(255,250,230,${(.8 * (1 - q)).toFixed(2)})`); fg.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = fg; g.beginPath(); g.arc(f.x, f.y, fr, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
        g.strokeStyle = f.k >= 4 ? `rgba(120,180,255,${(1 - q).toFixed(2)})` : `rgba(255,240,200,${(.8 * (1 - q)).toFixed(2)})`; g.lineWidth = f.k >= 4 ? 4 : 2; g.beginPath(); g.arc(f.x, f.y, f.r * (.6 + q * (f.k >= 4 ? 1.3 : .7)), 0, 7); g.stroke();
        if (f.k === 3 && q < .7) { g.strokeStyle = `rgba(255,255,255,${(.7 * (1 - q / .7)).toFixed(2)})`; g.lineWidth = 3; g.beginPath(); g.moveTo(f.x - f.r * .6 + q * f.r, f.y - f.r * .5); g.lineTo(f.x - f.r * .2 + q * f.r, f.y + f.r * .5); g.stroke(); } }
      for (const p of parts) { const q = p.t / p.life; if (p.steam) { g.fillStyle = `rgba(255,255,255,${(.5 * (1 - q)).toFixed(2)})`; g.beginPath(); g.arc(p.x, p.y, p.s * (1 + q), 0, 7); g.fill(); continue; }
        g.globalAlpha = Math.max(0, 1 - q); g.fillStyle = p.c; const s = Math.max(1, Math.round(p.s * 2) / 2); g.fillRect(Math.round(p.x * 2) / 2 - s / 2, Math.round(p.y * 2) / 2 - s / 2, s, s); } g.globalAlpha = 1;
      /* 금속 프레임(앞) */
      if (IM.frame) g.drawImage(IM.frame, MT.board.x, MT.board.y, MT.board.w, MT.board.h);
      if (ov) { g.save(); g.strokeStyle = `rgba(255,60,60,${(.55 * blink).toFixed(2)})`; g.lineWidth = 5; g.shadowColor = 'rgba(255,40,40,.8)'; g.shadowBlur = 16; g.strokeRect(L - 10, TOP - 10, Rt - L + 20, FL - TOP + 20); g.restore(); }
      if (nearOn || ov) { const wx = L + 18, wy = LINE - 16; g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(wx, wy - 9); g.lineTo(wx + 10, wy + 8); g.lineTo(wx - 10, wy + 8); g.closePath(); g.fill(); g.stroke(); txt('!', wx, wy + 2, 11, INK); }
      if (S.over > 0 && done !== 'win' && C.ENABLE_OVERFLOW_WARNING) { const q = Math.min(1, S.over / C.OVERFLOW_LIMIT), bx = Rt - 132, by = LINE - 24;
        g.fillStyle = 'rgba(36,18,22,.85)'; rrect(bx, by - 8, 122, 16, 5); g.fill(); g.fillStyle = '#ff4d4d'; rrect(bx + 3, by - 5, 116 * q, 10, 3); g.fill(); txt('넘침 경고', bx + 61, by + 1, 11, '#fffdf8', 'center', INK, 3); }
      /* 다음 아이템 */
      if (!done) { const bob = Math.sin(t * 3.4) * 1.6, py = C.PREVIEW_Y + bob, al = cd > 0 ? .4 : 1;
        g.fillStyle = 'rgba(10,6,20,.25)'; g.beginPath(); g.ellipse(nxp + 3, py + nr * .9, nr * .8, nr * .25, 0, 0, 7); g.fill();
        item(next, nextV, nxp, py, nr, 0, al);
        g.globalAlpha = al; g.fillStyle = '#ffe18a'; g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(nxp - 6, py + nr + 4); g.lineTo(nxp + 6, py + nr + 4); g.lineTo(nxp, py + nr + 11); g.closePath(); g.fill(); g.stroke(); g.globalAlpha = 1; }
      drawPostit(true); drawStepsLive(); drawFigure();
      for (const p of pops) { const q = p.t / .9; txt(p.s, p.x, p.y - q * 26, 22, p.col, 'center', INK, 5); }
      if (done === 'win') { const q = Math.min(1, (t - endT) / .3), cy = 250;
        g.globalAlpha = q; g.fillStyle = 'rgba(30,18,40,.82)'; rrect(426 - 150, cy - 40 - (1 - q) * 10, 300, 80, 14); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 3; g.stroke();
        txt(IT[goal].name + ' 완성!', 426, cy - 14 - (1 - q) * 10, 22, '#ffe18a', 'center', INK, 5); txt('직장인 필수템 정리 완료!', 426, cy + 16 - (1 - q) * 10, 16.5, '#fffdf8', 'center', INK, 4); g.globalAlpha = 1; }
      if (done === 'fail') { const q = Math.min(1, (t - endT) / .25); g.fillStyle = `rgba(200,30,30,${(.18 * q).toFixed(2)})`; g.fillRect(0, 0, W, H); txt('넘쳤다!', 426, LINE - 40, 22, '#ff6b6b', 'center', INK, 5); }
    };

    /* ---------- 한 프레임 ---------- */
    c.frame(dt0 => {
      if (!started) return;
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt;
      if (!done) { cd -= dt; if (cd <= 0 && !wasReady && drops) { wasReady = true; SND.ready(); } ax = clamp(ax + lr() * C.AIM_SPEED * dt, L + 10, Rt - 10); }
      acc += dt; let n = 0;
      while (acc >= C.PHYSICS_STEP && n < C.MAX_STEPS_PER_FRAME) {
        mergePhysicsStep(S, C.PHYSICS_STEP); acc -= C.PHYSICS_STEP; n++;
        if (done === 'win') for (const b of S.balls) { b.vx *= .9; if (b.vy < 0) b.vy *= .9; }
        events();
        for (const b of S.balls) { b.sqT += C.PHYSICS_STEP; if (b.pop < 1) b.pop = Math.min(1, b.pop + C.PHYSICS_STEP / .22); }
        if (!done && S.over > C.OVERFLOW_LIMIT) { failNow(); break; }
      }
      if (n >= C.MAX_STEPS_PER_FRAME) acc = Math.min(acc, C.PHYSICS_STEP);
      const near = !done && S.balls.some(b => b.age > C.OVERFLOW_MIN_ITEM_AGE && b.y - b.r < LINE + C.NEAR_MARGIN);
      if (near && !nearOn) SND.near(); nearOn = near;
      if (!done && S.over > 0) { SND.warn(); if (fig.until < t + .1) figSet('startled', .3); } else if (!done && near && fig.until < t) figSet('focus', .3);
      for (let i = fx.length - 1; i >= 0; i--) if ((fx[i].t += dt) > fx[i].dur) fx.splice(i, 1);
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (!p.steam) { p.vy += 260 * dt; p.vx *= .98; } }
      for (let i = pops.length - 1; i >= 0; i--) if ((pops[i].t += dt) > .9) pops.splice(i, 1);
      if (fig.jump > 0) fig.jump = Math.max(0, fig.jump - dt); if (fig.clap > 0) fig.clap = Math.max(0, fig.clap - dt); if (fig.alarm > 0) fig.alarm = Math.max(0, fig.alarm - dt * .5);
      if (done === 'win' && Math.random() < dt * 12 && goalBall) burst(goalBall.x + rand(-goalBall.r, goalBall.r), goalBall.y + rand(-goalBall.r, goalBall.r), ['#f6c33a', '#ffe18a', '#ffffff'], 2, 60, 2, .6, 30);
      draw(acc / C.PHYSICS_STEP);
    });

    if (window.__mergeTest) window.__toegun.merge = {
      info: () => ({ started, done, goal, n: S.balls.length, balls: S.balls.map(b => ({ id: b.id, k: b.k, v: b.v, x: +b.x.toFixed(1), y: +b.y.toFixed(1), vx: +b.vx.toFixed(1), vy: +b.vy.toFixed(1), r: b.r, age: +b.age.toFixed(2), ang: +b.ang.toFixed(2), chain: b.chain })),
        next, nextV, cd: +cd.toFixed(2), over: +S.over.toFixed(2), ax, bg: bgId, board: boardId, t: +t.toFixed(2), merges, maxK, chainMax, drops, near: nearOn, limit: c.limit, elapsed: c.elapsed(), relax: c.relax, speed: c.speed, cover: c.over, loops: loops.size, fig: fig.face, parts: parts.length }),
      aim: x => { ax = x; }, drop: () => drop(), setNext: (k, v) => { next = k; if (v != null) nextV = v; },
      spawn: (k, x, y, v, age = 2) => { const b = mergeBall(k, x, y, v || 0); b.age = age; S.balls.push(b); return b.id; },
      clear: () => { S.balls.length = 0; S.over = 0; },
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; }
    };
  } };