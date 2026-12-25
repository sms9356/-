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
    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
      const streak = c0 => STREAK[c0] || (STREAK[c0] = (() => { const [k, q] = mk(48, 8), v = RGB[c0], gr = q.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.75, `rgba(${v},.85)`); gr.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 4); q.lineTo(42, 1); q.arc(44, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })());
      const star = c0 => STAR[c0] || (STAR[c0] = (() => { const [k, q] = mk(32, 32), v = RGB[c0]; q.translate(16, 16); for (const [r, w, a] of [[15, 3.6, .55], [13, 2, 1]]) { q.fillStyle = `rgba(${a === 1 ? '255,255,255' : v},${a})`; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })());
      /* 돌아가는 빛살(한 장으로 구움, 바깥은 부드럽게 사라짐) */
      const rayCv = c0 => RAY[c0] || (RAY[c0] = (() => { const [k, q] = mk(512, 512, 1), v = RGB[c0], gr = q.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${v},.75)`); gr.addColorStop(.5, `rgba(${v},.28)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.translate(256, 256); for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); q.translate(-256, -256); q.beginPath(); q.moveTo(256, 256); q.lineTo(512, 226); q.lineTo(512, 286); q.fill(); q.restore(); } return k; })());
      /* 가장자리 빛 테(색마다 한 장) */
      const edgeCv = v => EDGE[v] || (EDGE[v] = (() => { const [k, q] = mk(284, 183, 1), gr = q.createRadialGradient(142, 92, 74, 142, 92, 172); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(1, `rgba(${v},1)`); q.fillStyle = gr; q.fillRect(0, 0, 284, 183); return k; })());
      const P = [], RI = [], GL = [], PO = [], pick1 = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a, F = (q, px) => { q.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; };
      const CONF = ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff', '#c9a2ff'], LEAF = ['#8fd46a', '#6cc05a', '#cfe88a'];
      const put = o => { if (P.length < 420) P.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 0, r: 0, vr: 0, s: 3, life: .7, k: 'dot', a: 1 }, o)); };
      /* 뿌리기: 부채꼴(ang ± spread) */
      const burst = (x, y, n, o) => { o = o || {}; const sp = o.sp || 160, wide = o.spread == null ? Math.PI : o.spread; for (let i = 0; i < n; i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * wide, v = sp * (.35 + Math.random() * .8); put({ k: o.k || 'streak', c: pick1(o.c || 'gold'), x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.6 : o.drag, s: (o.s || 3) * (.7 + Math.random() * .6), life: (o.life || .6) * (.7 + Math.random() * .5), r: Math.random() * 6.28, vr: (Math.random() - .5) * 10, a: o.a || 1 }); } };
      const ring = (x, y, r, c0, w, life) => RI.push({ x, y, r, c: RGB[c0] || c0, w: w || 6, t: 0, life: life || .5 });
      const flare = (x, y, r, c0, life, a) => GL.push({ x, y, r, c: c0, t: 0, life: life || .4, a: a || 1 });
      const pop = (s, x, y, c0, px, o) => PO.push(Object.assign({ s, x, y, c: c0 || '#fff', px: px || 22, t: 0, life: 1, rise: 34 }, o));
      const confetti = (x, y, n, w, up) => { for (let i = 0; i < n; i++) put({ k: 'conf', c: CONF[i % 6], x: x + (Math.random() - .5) * (w || 300), y: y + (Math.random() - .5) * 90, vx: (Math.random() - .5) * 380, vy: -(up == null ? 170 : up) - Math.random() * 220, g: 330, drag: .9, life: 2 + Math.random() * .6, r: Math.random() * 6, vr: (Math.random() - .5) * 13, s: 4 + Math.random() * 3 }); };
      const firework = (x, y, c0) => { flare(x, y, 90, c0, .45); ring(x, y, 74, c0, 5, .5); burst(x, y, 26, { c: [c0, 'white'], sp: 210, g: 130, life: .9, drag: 1.9 }); burst(x, y, 8, { k: 'star', c: c0, sp: 120, g: 60, life: .9, s: 9 }); };
      const step = dt => { const go = (A, f) => { for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t >= p.life) A.splice(i, 1); else if (f) f(p); } };
        go(P, p => { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 4 + p.r) * p.sway : 0)) * dt; p.y += p.vy * dt; if (p.k !== 'streak') p.r += p.vr * dt; }); go(RI); go(GL); go(PO); };
      const drawP = (g, p) => { const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.8) * p.a; g.globalAlpha = a;
        if (p.k === 'streak') { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, 8 + v * .11); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(streak(p.c), -l, -p.s * .8, l, p.s * 1.6); g.restore(); }
        else if (p.k === 'glow') { const s = p.s * (1 - u * .5); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'star') { const s = p.s * (.6 + .4 * Math.sin(p.t * 14 + p.r)); g.drawImage(star(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'smoke') { const s = p.s * (1 + u * 1.8); g.globalAlpha = a * .8; g.drawImage(puff(p.c), p.x - s * 1.3, p.y - s * 1.3, s * 2.6, s * 2.6); }
        else if (p.k === 'ink') { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.25, p.s * .8, Math.atan2(p.vy, p.vx), 0, 6.29); g.fill(); }
        else if (p.k === 'snow') { g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, p.s * .2); const s = p.s, ca = Math.cos(p.r), sa = Math.sin(p.r); g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.r + i * Math.PI / 3, X = Math.cos(an) * s, Y = Math.sin(an) * s; g.moveTo(p.x - X, p.y - Y); g.lineTo(p.x + X, p.y + Y); } g.stroke(); }
        else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); const fl = p.k === 'chip' || p.k === 'shard' ? 1 : .25 + .75 * Math.abs(Math.cos(p.t * 6 + p.s)); g.scale(1, fl); g.fillStyle = p.c;
          if (p.k === 'conf') g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); else if (p.k === 'paper') { g.fillRect(-p.s, -p.s * 1.25, p.s * 2, p.s * 2.5); g.fillStyle = '#a9b0be'; for (let i = 0; i < 3; i++) g.fillRect(-p.s * .65, -p.s * .8 + i * p.s * .55, p.s * (i === 2 ? .7 : 1.3), Math.max(1, p.s * .14)); }
          else if (p.k === 'leaf') { g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
          else if (p.k === 'shard') { g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(p.s * .8, p.s * .7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(-p.s * .1, p.s * .5); g.fill(); }
          else g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } g.globalAlpha = 1; };
      const LIT = { streak: 1, glow: 1, star: 1 };
      /* 그리기: 빛은 더하기 합성, 나머지는 보통 합성 */
      const draw = g => { g.save(); g.lineCap = 'round'; for (const p of P) if (!LIT[p.k]) drawP(g, p);
        g.globalCompositeOperation = 'lighter'; for (const p of GL) { const u = p.t / p.life, s = p.r * (.6 + .5 * u); g.globalAlpha = (1 - u) * (1 - u) * p.a; g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; for (const p of P) if (LIT[p.k]) drawP(g, p); g.globalCompositeOperation = 'source-over';
        for (const p of RI) { const u = p.t / p.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(${p.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.6, p.w * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + .75 * e), 0, 6.29); g.stroke(); } g.restore(); };
      const label = (g, s, x, y, px, col, lw) => { F(g, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || px * .26; g.strokeStyle = 'rgba(20,16,20,.94)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
      const drawPop = g => { for (const p of PO) { const k = Math.min(1, p.t / .14), z = k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); label(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
      const rays = (g, x, y, r, c0, a, rot) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(rayCv(c0), -r, -r, r * 2, r * 2); g.restore(); };
      const edge = (g, v, a, W, H) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(edgeCv(v), 0, 0, W || 852, H || 548); g.globalAlpha = 1; };
      const spr = (g, kind, c0, x, y, s, a) => { g.globalAlpha = a == null ? 1 : a; g.drawImage(kind === 'star' ? star(c0) : glow(c0), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
      return { P, mk, put, burst, ring, flare, pop, confetti, firework, step, draw, drawPop, rays, edge, spr, label, streak, LEAF, CONF, RGB, clear: () => { P.length = RI.length = GL.length = PO.length = 0; } };
    })();
    /* ---- 여기까지 효과 층 ---- */
    /* v12.2 효과(놀이 화면 600×386 위의 고운 캔버스, 판정과 무관): 낙하산 끝 바람 꼬리 · 스치듯 피한 불꽃 · 층 통과 빛 · 돌풍 · 착지 충격파 · 축포 */
    const fxc = h('canvas', { width: 1200, height: 772, style: 'position:absolute;left:0;top:0;width:600px;height:386px;pointer-events:none;image-rendering:auto' }), fg = fxc.getContext('2d');
    const FS = { t: 0, tips: [[], []], line: null, near: new Map(), n: 0, ev: 0, hurt: null, wave: 0, dep: false, next: 1, warm: 0 };
    const plq = el('div', 'pc-plq', [h('small', null, '지상까지'), h('b', null, '10층')]);
    const tmEl = el('div', 'pc-time', '0.0'), tbar = el('div', 'pc-tbar', h('i')), stEl = el('div', 'pc-st', '낙하산 준비'), evEl = el('div', 'pc-ev', [h('b', null, '이벤트 없음'), h('span', null, '바람 잔잔')]);
    const halfL = el('div', 'pc-half l'), halfR = el('div', 'pc-half r'), edgeL = el('div', 'pc-edge l'), edgeR = el('div', 'pc-edge r'), warnEl = el('div', 'pc-warn', h('b')), bub = el('div', 'pc-bub'), flashEl = el('div', 'pc-flash');
    const play = el('div', 'pc-play', [cv, fxc, halfL, halfR, edgeL, edgeR, warnEl, bub, flashEl]);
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
      snd('land'); { const y = scrY(st.d) + 34; FXL.ring(st.x, y, 190, 'white', 10, .55); FXL.ring(st.x, y, 120, 'blue', 7, .4); FXL.flare(st.x, y, 150, 'gold', .5); for (const s of [0, Math.PI]) { FXL.burst(st.x, y, 14, { c: ['white', 'gold'], ang: s, spread: .35, sp: 380, g: 60, life: .5 }); for (let i = 0; i < 7; i++) FXL.put({ k: 'smoke', c: '#efe6d0', x: st.x, y: y - 4, vx: (s ? -1 : 1) * (60 + i * 34), vy: -12 - i * 3, drag: 2, s: 8, life: .8, a: .8 }); } camShake = .2; }
      window.__paraFx = FS.n; c.after(900, () => { FXL.confetti(300, 80, 60, 520); FXL.flare(300, 120, 260, 'gold', .6); }); for (let i = 0; i < 6; i++) c.after(950 + i * 240, () => FXL.firework(i % 2 ? 470 + Math.random() * 90 : 40 + Math.random() * 90, 60 + Math.random() * 100, ['gold', 'green', 'pink', 'blue'][i % 4]));
      for (let i = 0; i < 14; i++) parts.push({ k: 'dust', x: st.x + (Math.random() * 2 - 1) * 20, y: G - 2, vx: (Math.random() * 2 - 1) * 70, vy: -30 - Math.random() * 50, life: .5 + Math.random() * .3, t: 0, s: 2 + Math.floor(Math.random() * 3) });
      c.after(900, () => { snd('win'); say(pickL(LINES.win), 1.4); for (let i = 0; i < 60; i++) parts.push({ k: 'conf', x: Math.random() * W, y: cam - PY - 20 - Math.random() * 100, vx: (Math.random() * 2 - 1) * 40, vy: 60 + Math.random() * 90, life: 3, t: 0, s: 3 + Math.floor(Math.random() * 3), c: ['#ffd34d', '#ff6b6b', '#7dff8a', '#7fd6ff', '#c58bff', '#fff'][i % 6], r: Math.random() * 6 });
        big('ok', [h('b', null, '퇴근 성공!'), h('div', null, '지력상사 1층 착지장 착지 완료!'), h('div', null, FS.n ? `아슬아슬하게 피한 장애물 ${FS.n}개` : '오늘도 고생하셨습니다!')]); });
      c.after(1250, () => { snd('stamp'); play.append(el('div', 'pc-stamp', [h('small', null, '지력상사'), '퇴근 완료', h('small', null, `10층 · ${D.DIFF[dk].name}`)])); });
      c.after(2900, () => c.win());
    }
    function startFail(o) {
      state = 'FAIL'; ft = 0; failObs = o; failKind = D.OBI[o.id].kind; c.pause(true); keys.L = keys.R = false; ptrs.clear(); showHold(); bub.classList.remove('on');
      stEl.textContent = '실패…'; stEl.className = 'pc-st warn'; snd('crash'); camShake = .35; flashEl.classList.add('on'); faceK = 'fail';
      { const r = D.rectAt(o, st.t, st.evT), hx = Math.max(r[0], Math.min(r[0] + r[2], st.x)), hy = scrY(Math.max(r[1], Math.min(r[1] + r[3], st.d - 6))); FS.hurt = { x: hx, y: hy, t: 0, r: [r[0], scrY(r[1]), r[2], r[3]] }; FXL.flare(hx, hy, 130, 'red', .4); FXL.ring(hx, hy, 110, 'red', 10, .45); FXL.ring(hx, hy, 70, 'white', 5, .3); FXL.burst(hx, hy, 26, { c: ['gold', 'red', 'white'], sp: 360, life: .6 }); FXL.burst(hx, hy, 14, { k: 'chip', c: ['#c9c2d8', '#7a7390', '#ffd34d'], sp: 230, lift: 90, g: 700, life: 1, s: 3.4 }); for (let i = 0; i < 10; i++) FXL.put({ k: 'leaf', c: ['#ffffff', '#ffd0d0', '#ffe9a8'][i % 3], x: st.x + (Math.random() - .5) * 60, y: hy - 60, vx: (Math.random() - .5) * 120, vy: -20 - Math.random() * 40, g: 60, sway: 40, r: Math.random() * 6, vr: 3, s: 6, life: 1.9 }); }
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
        if (it > .35 && !cov.snd.deploy) { snd('deploy'); const y = scrY(st.d) - 78; FXL.ring(st.x, y, 96, 'white', 7, .45); FXL.flare(st.x, y, 110, 'gold', .4); FXL.burst(st.x, y, 20, { c: ['white', 'gold'], sp: 300, g: 0, life: .5 }); for (let i = 0; i < 8; i++) FXL.put({ k: 'smoke', c: '#ffffff', x: st.x, y, vx: Math.cos(i * .785) * 130, vy: Math.sin(i * .785) * 70, drag: 3, s: 8, life: .6, a: .7 }); FXL.pop('활짝!', st.x, y - 24, '#ffe28a', 22, { life: .8, rise: 16 }); } if (it < .05 && !cov.snd.jump) snd('jump');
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
      const left = D.leftFloors(st.d); if (left !== lastFloor) { lastFloor = left; plq.lastChild.textContent = left ? left + '층' : '착지!'; plq.classList.toggle('low', left <= 2); if (left > 0) snd('floor'); if (left > 0) FS.line = { y: D.TOP + (D.NF - left) * D.FH, t: 0, s: left + '층' }; if (LINES.mid[left] && lineT <= 0) say(LINES.mid[left], 1.3); drawGauge(st.d); }
      else if (Math.floor(at * 4) !== Math.floor((at - dt) * 4)) drawGauge(st.d);
      /* 이벤트 예고 · 진행 */
      if (st.warn >= 0 && st.warn !== lastWarnEv) { lastWarnEv = st.warn; const e = M.events[st.warn], E = D.EV[e.type]; snd('evwarn'); const dir = e.force ? (e.force < 0 ? ' ←' : ' →') : '';
        warnEl.firstChild.textContent = `⚠ ${E.name}${dir} 주의!`; warnEl.classList.remove('on'); void warnEl.offsetWidth; warnEl.classList.add('on'); evEl.className = 'pc-ev on'; evEl.firstChild.textContent = '곧 ' + E.name; evEl.lastChild.textContent = '잠시 뒤 시작'; }
      if (st.evOn >= 0 && st.evOn !== lastEv) { lastEv = st.evOn; const e = M.events[st.evOn], E = D.EV[e.type]; cov.ev.push(e.type); warnEl.classList.remove('on');
        evEl.className = 'pc-ev act'; evEl.firstChild.textContent = E.name; evEl.lastChild.textContent = e.force ? `바람 ${Math.abs(e.force)} · ${e.force < 0 ? '왼쪽' : '오른쪽'}` : e.fall ? (e.fall < 1 ? '조금 천천히 떨어짐' : '조금 빨리 떨어짐') : e.acc ? '조작이 부드러워짐' : '조심!';
        FXL.ring(st.x, scrY(st.d) - 40, 120, e.force ? 'ice' : 'gold', 5, .4);
        if (e.force) { snd('gust'); for (let i = 0; i < 16; i++) FXL.put({ k: i % 3 ? 'leaf' : 'paper', c: i % 3 ? FXL.LEAF[i % 3] : '#fffdf6', x: e.force > 0 ? -20 - Math.random() * 160 : 620 + Math.random() * 160, y: Math.random() * 380, vx: Math.sign(e.force) * (300 + Math.random() * 190), vy: -20 + Math.random() * 40, g: 10, sway: 30, r: Math.random() * 6, vr: 8, s: 4 + Math.random() * 3, life: 2.2 }); }
        if (e.force) { if (lineT <= 0) say(pickL(LINES.wind), 1.3); } else if (e.fall) snd('updraft'); else if (e.type === 'pigeons') { snd('coo'); for (let k = 0; k < 6; k++) pigeons.push({ x: -40 - k * 22, y: 40 + (k % 3) * 14 + Math.random() * 30, vx: 160 + k * 6 }); }
        else if (e.type === 'window' || e.type === 'gondola') snd('creak'); else if (e.type === 'wobble') { wobble = 1; snd('flap'); } else if (e.type === 'tail') snd('flap'); }
      if (st.evOn < 0 && lastEv >= 0 && st.warn < 0) { lastEv = -1; evEl.className = 'pc-ev'; evEl.firstChild.textContent = '이벤트 없음'; evEl.lastChild.textContent = '바람 잔잔'; }
      /* 스치듯 피하기(점수 · 판정 없음, 보기만): 옆을 지나는 동안 가장 좁았던 틈 */
      for (let i = 0; i < M.obs.length; i++) { const o = M.obs[i], r = D.hitOf(D.rectAt(o, st.t, st.evT)), a = st.d + D.PT, b = st.d + D.PB; if (r[1] > b || r[1] + r[3] < a - 60) continue;
        if (r[1] < b && r[1] + r[3] > a) { const gap = Math.max(r[0] - (st.x + 27), (st.x - 27) - (r[0] + r[2])), was = FS.near.get(i); if (!was || gap < was.g) FS.near.set(i, { g: gap, s: r[0] > st.x ? 1 : -1 }); }
        else if (r[1] + r[3] <= a) { const q = FS.near.get(i); if (q && !q.done) { q.done = true; if (q.g < 13) { FS.n++; const y = scrY(st.d) - 70, x = st.x + q.s * 34; FXL.burst(x, y, 16, { c: ['gold', 'white'], ang: -1.57, spread: .7, sp: 260, g: 260, life: .5 }); FXL.flare(x, y, 60, 'gold', .3); FXL.pop('아슬아슬!', Math.max(60, Math.min(540, st.x - q.s * 30)), y - 34, '#ffe28a', 19, { life: .8, rise: 30 }); tone(1480, .05, 'triangle', .03); tone(1976, .07, 'triangle', .03, .05); } } } }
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
      if (state === 'WIN' && wt > .9) FXL.rays(g, Math.round(st.x), Math.round(scrY(st.d)), 330, 'gold', Math.min(.55, (wt - .9) * 2), FS.t * .35);   /* 빛살은 사람 뒤에 */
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

    /* ---------- v12.2 효과 그리기 ---------- */
    const [VEIL, vq] = FXL.mk(120, 8); { const gr = vq.createLinearGradient(0, 0, 120, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(230,246,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); vq.fillStyle = gr; vq.beginPath(); vq.ellipse(60, 4, 60, 2.6, 0, 0, 7); vq.fill(); }
    const drawFxs = dt => { FS.t += dt; FXL.step(dt); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, 1200, 772); fg.setTransform(2, 0, 0, 2, 0, 0); const px = st.x, py = scrY(st.d), play1 = state === 'PLAY';
      /* 옆 하늘의 구름과 속도 줄(건물 앞은 비움) */
      if (state !== 'FAIL') { fg.globalAlpha = .3; for (let i = 0; i < 8; i++) { const L = i % 2, y = ((i * 97 - cam * (.7 + (i % 3) * .15)) % 460 + 460) % 460 - 40; fg.drawImage(VEIL, (L ? 548 : -66) + (i % 3) * 7, y, 110, 9 + (i % 3) * 4); } if (play1) { fg.globalAlpha = .55; fg.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const y = ((i * 131 - cam * 2.6) % 470 + 470) % 470 - 50; fg.fillRect(i % 2 ? 546 + (i * 7) % 50 : 4 + (i * 11) % 50, y, 1.4, 26 + (i % 4) * 8); } } fg.globalAlpha = 1; }
      /* 사람 둘레의 은은한 빛(어두운 배경에서 위치가 잘 보이게) */
      if (state !== 'FAIL') { fg.globalCompositeOperation = 'lighter'; FXL.spr(fg, 'glow', state === 'WIN' ? 'gold' : 'white', px, py - 34, state === 'WIN' ? 120 : 84, .2); fg.globalCompositeOperation = 'source-over'; }
      /* 층 통과 빛 */
      if (FS.line) { const L = FS.line; L.t += dt; const u = L.t / .7, y = scrY(L.y); if (u >= 1) FS.line = null; else { fg.globalCompositeOperation = 'lighter'; fg.globalAlpha = (1 - u) * .85; fg.drawImage(FXL.streak('gold'), 60, y - 3, 480 * Math.min(1, u * 3), 6); fg.globalAlpha = 1; for (const x of [62, 538]) FXL.spr(fg, 'glow', 'gold', x, y, 22, 1 - u); fg.globalCompositeOperation = 'source-over'; FXL.label(fg, L.s, 30, Math.max(20, Math.min(366, y)), 16, '#ffe28a'); } }
      /* 낙하산 양 끝의 바람 꼬리 */
      const tl = tilt * Math.PI / 180; FS.tips.forEach((A2, i) => { if (play1 || (state === 'INTRO' && it > .8)) { const s = i ? 1 : -1; A2.push([px + s * 42 * Math.cos(tl), st.d - 74 + s * 42 * Math.sin(tl)]); } else A2.shift(); while (A2.length > 26) A2.shift(); if (A2.length > 2) { fg.lineCap = 'round'; for (let j = 1; j < A2.length; j++) { const a = j / A2.length; fg.strokeStyle = `rgba(${st.wind ? '170,226,255' : '255,255,255'},${(a * .5).toFixed(2)})`; fg.lineWidth = .6 + a * 2; fg.beginPath(); fg.moveTo(A2[j - 1][0], scrY(A2[j - 1][1])); fg.lineTo(A2[j][0], scrY(A2[j][1])); fg.stroke(); } } });
      if (play1 && uNow()) { FS.wave += dt * 34; while (FS.wave > 1) { FS.wave--; FXL.put({ k: 'streak', c: 'ice', x: px - uNow() * 30, y: py - 74 + Math.random() * 90, vx: -uNow() * (110 + Math.random() * 90), vy: -90, s: 2, life: .28, a: .8 }); } }
      if (play1 && st.wind) { const s = Math.sign(st.wind); for (let i = 0; i < 9; i++) { const x = ((i * 83 + FS.t * 430 * s * (.8 + i % 3 * .2)) % 760 + 760) % 760 - 110, y = 24 + (i * 47) % 350; fg.globalAlpha = .6; fg.save(); fg.translate(x + 60, y + Math.sin(FS.t * 5 + i) * 7); fg.scale(s, 1); fg.drawImage(VEIL, -60, -5, 120, 10); fg.restore(); } fg.globalAlpha = 1; }
      if (play1 && st.fallMul !== 1) { FS.ev += dt * 30; while (FS.ev > 1) { FS.ev--; const up = st.fallMul < 1; FXL.put({ k: up ? 'glow' : 'streak', c: up ? 'ice' : 'white', x: px + (Math.random() - .5) * 120, y: up ? py + 70 : -10, vy: up ? -190 : 420, vx: 0, s: up ? 5 : 2.4, life: up ? .8 : .7, a: .7 }); } }
      /* 착지장 빛기둥 */
      const gy = scrY(G) - 2; if (gy < H + 30 && state !== 'FAIL') { const k = .5 + .5 * Math.sin(FS.t * 5); fg.globalCompositeOperation = 'lighter'; FXL.spr(fg, 'glow', 'blue', px, gy, 60 + k * 10, .5); fg.globalAlpha = .5 + .3 * k; fg.drawImage(VEIL, 90, gy - 5, 420, 11); fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1; }
      if (FS.hurt) { const q = FS.hurt; q.t += dt; FXL.edge(fg, '150,14,20', Math.min(.7, q.t * 3), 600, 386); if (q.t > .3) { const p = 3 + 2 * Math.sin(FS.t * 9); fg.strokeStyle = '#ff5a48'; fg.lineWidth = 3; fg.setLineDash([9, 6]); fg.lineDashOffset = -FS.t * 30; fg.beginPath(); fg.roundRect(q.r[0] - p, q.r[1] - p, q.r[2] + p * 2, q.r[3] + p * 2, 6); fg.stroke(); fg.setLineDash([]); FXL.label(fg, '여기 부딪힘', Math.max(56, Math.min(544, q.r[0] + q.r[2] / 2)), q.r[1] > 34 ? q.r[1] - 16 : q.r[1] + q.r[3] + 18, 15, '#ffb0a4'); } }
      const rem = (c.limit - c.elapsed()) / 1000; FS.warm += ((play1 && rem < 4 ? 1 : 0) - FS.warm) * Math.min(1, dt * 4); if (FS.warm > .02) FXL.edge(fg, '255,70,40', FS.warm * (.3 + .14 * Math.sin(FS.t * 9)), 600, 386);
      FXL.draw(fg); FXL.drawPop(fg); };
    c.cleanup(() => FXL.clear());

    /* ---------- 자동 조종(검사 전용: 데이터 쪽 봇과 같은 규칙, 반응 0) ---------- */
    if (TST && TST.auto) c.frame(() => { if (state !== 'PLAY') return; const tgt = D.pathAt(M.path.cx, Math.min(st.d + 34, D.DEND)), e = tgt - st.x; testU = Math.abs(e) < 5 ? 0 : Math.sign(e) * (Math.abs(e) < 18 ? .5 : 1); });
    c.frame(dt => { update(dt); draw(); drawFxs(dt); });

    const info = () => ({ state, dk, seed, map: MAP.id, mapName: MAP.name, char: ME.name, charId: ME.id, chute: CH.id, chuteName: CH.name, d: Math.round(st.d), x: Math.round(st.x), vx: Math.round(st.vx), t: +st.t.toFixed(2), done: st.done,
      hit: st.hit && st.hit.id, kind: failKind, left: D.leftFloors(st.d), obs: M.obs.length, events: M.events.map(e => e.type), tries: M.tries, fallback: !!M.fallback, pats: M.path.pats.slice(), genMs: +genMs.toFixed(1), paints, pre: PRE.length, cov: JSON.parse(JSON.stringify(cov)), limit: c.limit, face: faceK, has: HAS, cam: Math.round(cam) });
    window.__toegun = window.__toegun || {};
    window.__toegun.para = { st: info, setU: u => { testU = u; }, M: () => ({ obs: M.obs.map(o => Object.assign({}, o)), events: M.events.slice(), pats: M.path.pats.slice() }),
      /* 화면 확인용: 지금 보이는 장애물의 화면 상자(판정에는 쓰지 않음) */
      view: () => ({ player: { x: Math.round(st.x), y: Math.round(scrY(st.d)) }, obs: visibleObs().map(o => { const r = D.rectAt(o, st.t, st.evT); return { id: o.id, x: Math.round(r[0]), y: Math.round(scrY(r[1])), w: Math.round(r[2]), h: Math.round(r[3]) }; }) }) };
    c.cleanup(() => { window.__paraLast = info(); if (window.__toegun && window.__toegun.para) delete window.__toegun.para; });
  } });
