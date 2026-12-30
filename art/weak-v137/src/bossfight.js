G.bossfight = { id: 'bossfight', name: '지부장님, 이제 퇴근하겠습니다!', cmd: '업무 폭탄을 피하고, 빈틈에 반격해 퇴근하라!', hint: '← → 이동 · Z 발사(누르고 있기) · SPACE 점프 · X 구르기 · C 서류 폭탄 · ↑ 위로 조준', boss: '어이, 자네! 벌써 퇴근하려고?', time: 180,
  setup(root, c) {
    if (!document.getElementById('bs-css')) document.head.append(h('style', { id: 'bs-css' }, BOSS_CSS));
    const D = BS_DATA, A = BS_ART, TST = window.__bossTest || null, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = D.W, H = D.H, GY = D.G, PI = Math.PI, rnd = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const seed = TST && TST.seed != null ? TST.seed >>> 0 : (Math.random() * 4294967295) >>> 0;
    const F = D.create(seed, { relax: !!c.relax, hp: TST && TST.hp, god: TST && TST.god });
    /* 주인공: 지피티(지부장)를 뺀 직원 9명 중 한 명(연달아 같은 사람 안 나옴) */
    let si = TST && TST.staff != null ? TST.staff % 9 : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === BS_BAG.last) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; BS_BAG.last = si;
    const sid = BS_STAFF[si], SM = ODD_META.staff, SE = SM.staff[sid], NAME = SE.name;
    /* 직원 그림: 사용자 제공 전신 그림을 윗몸 · 두 다리로 나눠 내부 해상도로 미리 줄인 것(BS_STAFF_ART) */
    const ART = BS_STAFF_ART[sid], AIM = {}; for (const k of ['u', 'l', 'r']) { const im = new Image(); im.src = ART[k].src; AIM[k] = im; }
    const FIMG = {}; for (const m of ['idle', 'smug', 'shock', 'sus', 'angry', 'down']) { const im = new Image(); im.src = BOSS_FACE[m]; FIMG[m] = im; }
    root.classList.add('bs');
    const cv = h('canvas', { class: 'bs-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const BG = [A.bg(1)], bgOf = p => BG[p - 1] || (BG[p - 1] = A.bg(p)); c.after(400, () => bgOf(2)); c.after(900, () => bgOf(3));
    const SIGN = { p1: A.sign([1, 1, 1, 1], 1), p3: A.sign([1, 1, 1, 1], 3), p3b: A.sign([1, 0, 1, 1], 3), p3c: A.sign([1, 1, 0, 0], 3), off: A.sign([0, 0, 0, 0], 3) };
    const DESK = [1, 2, 3].map(p => ({ back: A.desk(p, D.BOSS.w[p - 1]), front: A.deskFront(p, D.BOSS.w[p - 1]) })), SP = A.sprites(), IC = A.icons();
    const bcv = document.createElement('canvas'); bcv.width = 900; bcv.height = 560; const bq = bcv.getContext('2d');
    const pcv = document.createElement('canvas'); pcv.width = 192; pcv.height = 240; const pq = pcv.getContext('2d');

    /* ---------- HUD ---------- */
    const hearts = Array.from({ length: 5 }, () => h('img', { src: IC.heartE, alt: '' })), lifeEl = h('div', { class: 'bs-life', role: 'img', 'aria-label': '정신력' }, h('b', null, '정신력'), ...hearts);
    const bombImgs = [0, 1, 2].map(() => h('img', { src: IC.bomb, alt: '' })), bombEl = h('div', { class: 'bs-bombs', 'aria-label': '서류 폭탄 3개' }, ...bombImgs, h('small', null, 'C 서류 폭탄'));
    const rollFill = h('b'), rollEl = h('div', { class: 'bs-roll ready' }, '구르기', h('i', null, rollFill));
    const barFill = h('i'), barLag = h('b'), sep1 = h('s'), sep2 = h('s'); sep1.style.left = (55 / 80 * 100) + '%'; sep2.style.left = (25 / 80 * 100) + '%';
    const bar = h('div', { class: 'bs-bar' }, barLag, barFill, sep1, sep2), hpTxt = h('em', null, '0.0 / 80');
    const bossEl = h('div', { class: 'bs-boss' }, h('header', null, h('b', null, '지부장 지피티'), hpTxt), bar);
    const phB = h('b', null, 'PHASE 1/3'), phS = h('small', null, '평온'), timeEl = h('em', null, ''), phEl = h('div', { class: 'bs-ph' }, phB, phS, timeEl);
    const kb = t => h('kbd', null, t), guide = h('div', { class: 'bs-guide' }, kb('← →'), '이동 ', kb('Z'), '발사(누르기) ', kb('SPACE'), '점프 ', kb('X'), '구르기 ', kb('C'), '서류 폭탄 ', kb('↑'), '위로 조준');
    const sayEl = h('div', { class: 'bs-say' }), meEl = h('div', { class: 'bs-me' }), banner = h('div', { class: 'bs-banner' }), pop = h('div', { class: 'bs-pop' });
    const skipEl = h('div', { class: 'bs-skip' }, '클릭 · 아무 키: 건너뛰기'), flashEl = h('div', { class: 'bs-flash' }), vig = h('div', { class: 'bs-vig' });
    const tHeld = {}, held = {}, edge = { jump: 0, dodge: 0, special: 0 };
    const tb = (label, k, cls) => { const b = h('button', { type: 'button', class: cls || '' }, label);
      c.on(b, 'pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); if (F.status === 'intro') F.skipIntro(); if (k in edge) edge[k] = .14; else tHeld[k] = true; });
      for (const ty of ['pointerup', 'pointercancel', 'lostpointercapture']) c.on(b, ty, () => { b.classList.remove('on'); if (!(k in edge)) tHeld[k] = false; }); return b; };
    const touchEl = h('div', { class: 'bs-touch' }, tb('발사', 'fire', 'fire'), tb('↑ 조준', 'up'), tb('구르기', 'dodge'), tb('폭탄', 'special'));
    root.append(cv, h('div', { class: 'bs-hud' }, lifeEl, bombEl, rollEl, bossEl, phEl, guide, sayEl, meEl, banner, pop, skipEl, vig, flashEl), touchEl);
    barFill.style.transform = barLag.style.transform = 'scaleX(0)';

    /* ---------- 소리(기존 음량 · 음소거를 따르는 tone) ---------- */
    const T = (f, d, ty, v, w) => tone(f, d, ty, v, w || 0);
    const snd = {
      fire: () => T(rnd(860, 940), .035, 'square', .014), hit: () => T(rnd(200, 240), .05, 'square', .028), weak: () => { T(988, .05, 'square', .03); T(1318, .08, 'square', .03, .05); },
      block: () => T(1560, .03, 'triangle', .018), stamp: () => { T(90, .18, 'sawtooth', .06); T(58, .24, 'square', .05, .03); }, warn: () => T(660, .06, 'square', .022),
      big: () => [0, .13, .26].forEach((d, i) => T(560 - i * 70, .1, 'sawtooth', .04, d)), copier: () => [0, .05, .1, .15].forEach((d, i) => T(300 + i * 40, .05, 'sawtooth', .02, d)),
      printer: () => [0, .08].forEach(d => T(1200, .04, 'square', .02, d)), missile: () => T(520, .2, 'sawtooth', .028), drone: () => [0, .04, .08].forEach(d => T(180, .03, 'square', .02, d)),
      boom: () => { T(110, .2, 'sawtooth', .06); T(70, .3, 'square', .05, .05); }, beam: () => T(1800, .35, 'sine', .022), bell: () => { T(1320, .1, 'triangle', .04); T(1760, .12, 'triangle', .03, .08); },
      jump: () => { T(440, .05, 'square', .022); T(660, .06, 'square', .018, .04); }, land: () => T(140, .04, 'triangle', .03), roll: () => [0, .04, .08].forEach((d, i) => T(300 + i * 120, .04, 'triangle', .025, d)),
      bomb: () => T(520, .1, 'triangle', .04), pboom: () => { T(150, .2, 'sawtooth', .06); T(880, .12, 'square', .03, .08); T(1320, .12, 'square', .025, .16); },
      hurt: () => { T(300, .08, 'sawtooth', .05); T(180, .16, 'sawtooth', .05, .07); }, heal: () => [0, .07, .14].forEach((d, i) => T(660 * [1, 1.25, 1.5][i], .08, 'triangle', .04, d)),
      phase: () => [0, .1, .2, .3].forEach((d, i) => T(220 * Math.pow(1.26, i), .14, 'sawtooth', .04, d)), crack: () => { T(900, .03, 'square', .03); T(140, .12, 'sawtooth', .04, .03); },
      spark: () => T(2400, .03, 'square', .012), unlock: () => { T(880, .08, 'square', .04); T(1320, .12, 'square', .04, .09); }, locked: () => { T(160, .08, 'square', .04); T(160, .08, 'square', .04, .13); },
      approve: () => { T(80, .25, 'sawtooth', .07); T(1046, .2, 'triangle', .05, .1); T(1568, .25, 'triangle', .04, .22); }, talk: () => T(rnd(500, 600), .03, 'square', .01), cup: () => T(740, .06, 'triangle', .03),
      thump: () => T(100, .1, 'square', .045), open: () => [0, .08, .16, .24].forEach((d, i) => T(523 * Math.pow(1.12, i), .1, 'triangle', .035, d)), fall: () => [0, .1, .2, .3, .4].forEach((d, i) => T(330 - i * 40, .12, 'sawtooth', .035, d)) };
    const music = bpm => { try { startMusic('boss', bpm); } catch (e) {} };
    music(136);

    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, v.replace(/[\d.]+\)$/, '0)')); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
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
    /* ---- 결과 카드 도구(art/weak-v137/src/xkit.js 를 네 업무에 끼워 넣음 · 852×548 좌표) ---- */
    const XK = (() => {
      const RDM = matchMedia('(prefers-reduced-motion: reduce)').matches, SF = "'IBM Plex Sans KR','Noto Sans KR','Malgun Gothic',sans-serif", PF2 = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
      let C = null, u = 0, dim = 0, pix = false; const cl = v => Math.max(0, Math.min(1, v)), back = v => { v = cl(v); const k = v - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };
      const font = (q, px, wt) => { q.font = pix ? `bold ${px}px ${PF2}` : `${wt || 700} ${px}px ${SF}`; }, bake = (w, hh, fn) => { const [k, q] = FXL.mk(w, hh); fn(q); return k; };
      const tx = (q, s, x, y, px, col, al, maxW, ol) => { font(q, px); while (maxW && px > 9 && q.measureText(s).width > maxW) font(q, px -= .5); q.textAlign = al || 'center'; q.textBaseline = 'middle'; if (ol) { q.lineJoin = 'round'; q.lineWidth = px * .26; q.strokeStyle = ol; q.strokeText(s, x, y); } q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
      const lg = (q, y0, y1, a, b) => { const gr = q.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, a); gr.addColorStop(1, b); return gr; };
      const box = (q, x, y, w, hh, a, b, ol, r, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, pix ? 0 : r == null ? 9 : r); q.fillStyle = b ? lg(q, y, y + hh, a, b) : a; q.fill(); if (ol) { q.strokeStyle = ol; q.lineWidth = lw || 2; q.stroke(); } };
      const line = (q, pts, col, lw) => { q.strokeStyle = col; q.lineWidth = lw; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); };
      const dot = (q, x, y, r, f, ol, lw) => { q.beginPath(); q.arc(x, y, r, 0, 6.29); if (f) { q.fillStyle = f; q.fill(); } if (ol) { q.strokeStyle = ol; q.lineWidth = lw || 2; q.stroke(); } };
      const HD = { ok: ['#ffd45a', '#e09a1a', '#4a2600'], bad: ['#e8584a', '#b02a24', '#ffffff'], time: ['#5a70bc', '#33437e', '#ffffff'] }, HP = { ok: ['#3f8f2c', '#2c6a20', '#f2ffe0'], bad: ['#b8342c', '#7e201c', '#fff0ea'], time: ['#3a4a9a', '#28336e', '#eef2ff'] };
      const open = (kind, o) => { pix = !!o.pix; u = 0; const w = o.w || 560, hh = o.h || 300; C = Object.assign({ kind, w, h: hh, x: 426 - w / 2, y: 112, rows: [] }, o); const H3 = (pix ? HP : HD)[kind];
        C.c = bake(w + 20, hh + 24, q => { q.translate(10, 8); box(q, 4, 7, w, hh, 'rgba(0,0,0,.45)', null, null, 14); if (pix) { box(q, 0, 0, w, hh, '#1a1b34', '#12132a', '#0b0c1a', 0, 4); q.strokeStyle = '#3a3c66'; q.lineWidth = 2; q.strokeRect(4, 4, w - 8, hh - 8); } else { box(q, 0, 0, w, hh, '#fffdf4', '#f4e8cc', '#2a1c12', 14, 3); q.strokeStyle = 'rgba(150,110,50,.35)'; q.lineWidth = 1.4; q.setLineDash([5, 4]); q.strokeRect(9, 48, w - 18, hh - 57); q.setLineDash([]); }
          q.beginPath(); q.roundRect(pix ? 6 : 1.5, pix ? 6 : 1.5, w - (pix ? 12 : 3), 38, pix ? 0 : [12, 12, 0, 0]); q.fillStyle = lg(q, 0, 40, H3[0], H3[1]); q.fill(); q.fillStyle = 'rgba(255,255,255,.28)'; q.fillRect(14, 6, w - 28, 3); tx(q, o.title, w / 2, 23, 21, H3[2], 'center', w - 60); });
        if (kind === 'ok') C.st = bake(92, 92, q => { q.translate(46, 46); q.rotate(-.18); dot(q, 0, 0, 40, 'rgba(255,255,255,.7)', '#d2301e', 4); dot(q, 0, 0, 33, null, '#d2301e', 1.6); const p0 = pix; pix = false; tx(q, '퇴근', 0, -10, 21, '#d2301e'); tx(q, '승인', 0, 13, 21, '#d2301e'); pix = p0; }); };
      const row = (x, y, w, hh, t, m, fn) => { const p0 = pix; C.rows.push({ x, y, w, h: hh, t, m, k: bake(w, hh, fn) }); pix = p0; };
      const cell = (x, y, w, t, a, b, col) => row(x, y, w, 56, t, 'z', q => { pix ? box(q, 1, 1, w - 2, 54, '#262848', '#1e2040', '#3a3c66') : box(q, 1, 1, w - 2, 54, '#ffffff', '#fbf4e2', '#d8c79c', 9, 1.8); tx(q, a, w / 2, 16, 12.5, pix ? '#a9a7cc' : '#6a5030', 'center', w - 12); tx(q, b, w / 2, 37, 20, col, 'center', w - 12); });
      const bar = (x, y, w, t, s, good) => row(x, y, w, 40, t, 'slam', q => { pix ? box(q, 1, 1, w - 2, 38, good ? '#234a22' : '#4a1e22', null, good ? '#67e52c' : '#e94444') : box(q, 1, 1, w - 2, 38, good ? '#eaffdf' : '#ffe6de', good ? '#cdf0bc' : '#ffc8b8', good ? '#4a9a3a' : '#d8483a'); tx(q, s, w / 2, 21, 17, pix ? (good ? '#c8ffa0' : '#ffb8b0') : good ? '#1e5a1a' : '#8a1c14', 'center', w - 24); });
      const draw = (g, dt) => { if (!C) return; u += dt; const k = C.kind; dim += ((k === 'ok' ? .42 : .54) - dim) * Math.min(1, dt * 8); g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = 1; g.fillStyle = k === 'time' ? `rgba(8,12,38,${dim})` : k === 'ok' ? `rgba(12,8,22,${dim})` : `rgba(40,6,8,${dim})`; g.fillRect(-12, -12, 876, 572); if (k === 'ok') FXL.rays(g, 426, 270, 470, 'gold', .45 * cl(u / .5), RDM ? 0 : u * .25);
        const k0 = RDM ? 1 : back(u / .32); g.translate(C.x, C.y + (1 - k0) * (k === 'time' ? 180 : -220)); g.globalAlpha = cl(u / .14); g.drawImage(C.c, -10, -8, C.w + 20, C.h + 24);
        C.rows.forEach((r, j) => { const v = (u - r.t) / (r.m === 'slam' ? .16 : .22); if (v <= 0) return; if (!r.hit) { r.hit = 1; k === 'ok' ? tone(560 + j * 62, .05, 'triangle', .035) : r.m === 'slam' ? tone(98, .18, 'sawtooth', .045) : tone(330 + j * 30, .05, 'triangle', .03); } const e = RDM ? 1 : back(v), z = r.m === 'slam' ? 1 + .6 * Math.pow(1 - cl(v), 2) : r.m === 'z' ? .8 + .2 * e : 1; g.globalAlpha = cl(v); const dx = r.m === 'x' ? (1 - e) * 40 : 0; g.drawImage(r.k, r.x + dx + r.w * (1 - z) / 2, r.y + r.h * (1 - z) / 2, r.w * z, r.h * z); });
        g.globalAlpha = 1; if (C.live) C.live(g, u); if (C.st) { const v = u - (C.stT || 1.1); if (v > 0) { const z = RDM ? 1 : 1 + 1.3 * Math.pow(1 - cl(v / .13), 2), sx = C.w - 42, sy = C.h - 34; if (!C.hit) { C.hit = 1; tone(130, .12, 'square', .055); } g.globalAlpha = cl(v / .08); g.drawImage(C.st, sx - 46 * z, sy - 46 * z, 92 * z, 92 * z); } } g.restore(); };
      const edge = (g, col, a) => FXL.edge(g, col, a);
      return { RDM, open, row, cell, bar, draw, edge, bake, tx, box, line, dot, lg, back, cl, get on() { return !!C; }, get kind() { return C ? C.kind : null; }, get u() { return u; } };
    })();
    /* ---- 여기까지 결과 카드 도구 ---- */
    const BX = { combo: 0, ct: 0, best: 0, ph: [0, 0, 0], hurt: [0, 0, 0], sum: 0 }, few = n => (V.low ? Math.ceil(n / 2) : n), PC = ['ice', 'orange', 'red'], CC = ['white', 'ice', 'orange', 'gold'];
    const cardOf = kind => { const ok = kind === 'ok', S1 = F.stats, hp = Math.max(0, Math.round(F.hp / 10) / 10), sec = v => Math.round(v) + '초'; V.sayT = V.meT = 0; pop.className = 'bs-pop'; banner.className = 'bs-banner';
      XK.open(kind, { title: ok ? '퇴근 결재서 · 최종 승인' : kind === 'time' ? '제한 시간이 끝났습니다' : '정신력이 바닥났습니다', y: 116, h: ok ? 268 : 292, stT: 1.5 });
      if (ok) [0, 1, 2].forEach(i => XK.cell(18 + i * 177, 54, 170, .2 + i * .1, `PHASE ${i + 1} · ${PH_NAME[i]}`, sec(BX.ph[i]), ['#2f5aa8', '#c8601c', '#c0281c'][i]));
      else XK.row(18, 54, 524, 74, .2, 'x', q2 => { XK.box(q2, 1, 1, 522, 72, '#fff', '#fbf4e2', '#d8c79c', 9, 1.8); XK.tx(q2, `남은 지부장 체력 ${hp.toFixed(1)} / 80`, 261, 20, 17, '#8a1c14'); XK.box(q2, 20, 38, 482, 22, '#3a2a30', null, '#1a1014', 6); XK.box(q2, 22, 40, Math.max(6, 478 * Math.min(1, hp / 80)), 18, '#ff7a5a', '#c8302a', null, 5); q2.fillStyle = '#fff'; for (const s2 of [sep1, sep2]) { const L2 = parseFloat(s2.style.left); if (L2 > 0) q2.fillRect(20 + 482 * L2 / 100 - 1, 38, 2, 22); } });
      const y = ok ? 118 : 136; XK.cell(18, y, 125, .5, '약점 명중', S1.weakHits + '번', '#c8861a'); XK.cell(151, y, 125, .57, '최고 연타', BX.best + '연타', '#c8601c'); XK.cell(284, y, 125, .64, ok ? '남은 정신력' : '버틴 시간', ok ? `${F.pl.hp}칸` : sec(BX.ph[0] + BX.ph[1] + BX.ph[2]), '#2a7a48'); XK.cell(417, y, 125, .71, '맞은 횟수', S1.taken + '번', S1.taken ? '#c0281c' : '#2a7a48');
      if (ok) XK.bar(18, 198, 416, .9, S1.taken ? `${sec(BX.ph[0] + BX.ph[1] + BX.ph[2])} 만에 퇴근을 쟁취했습니다` : '한 번도 맞지 않았습니다!', true); else { const w = BX.hurt.indexOf(Math.max(...BX.hurt)); XK.bar(18, 202, 524, .9, S1.taken ? `PHASE ${w + 1}(${PH_NAME[w]})에서 가장 많이 맞았습니다` : `PHASE ${F.phase}/3까지 갔습니다`, false); XK.row(18, 246, 524, 32, 1.1, 'z', q2 => XK.tx(q2, '서류 폭탄(C)은 서류철에 막히지 않고 그대로 맞습니다', 262, 17, 14.5, '#6a5030')); } };
    /* ---------- 상태(화면 쪽) ---------- */
    const V = { t: 0, shake: 0, sx: 0, sy: 0, bossFlash: 0, sayT: 0, meT: 0, lastSay: -9, popT: 0, faceHold: 0, face: null, blinkAt: 1.5, blink: 0, meBlinkAt: 2, meBlink: 0, bombT: 0, turnT: 0, lastFace: 1, lastPh: 1, transT: 0, transFrom: 1, defT: 0, door: 0, lock: 0,
      decals: [], parts: [], weakWas: 0, recWas: false, low: false, frameAvg: 16, lastBlock: -9, intro: { cup: 0 }, loseT: -1, timedOut: false, approveT: -1, winT: -1, hearts: 0, hpShown: 0, lastSnd: {} };
    const P = V.parts, maxParts = () => V.low ? 110 : 230;
    const part = o => { if (P.length < maxParts()) P.push(Object.assign({ t: 0, life: .6, vx: 0, vy: 0, g: 0, s: 2, col: '#fff', rot: 0, vr: 0, k: 'sq' }, o)); };
    const shards = (x, y, n, col) => { for (let i = 0; i < n; i++) part({ x, y, vx: rnd(-90, 90), vy: rnd(-120, -20), g: 300, life: rnd(.35, .7), k: 'paper', s: rnd(3, 5), col: col || (Math.random() < .7 ? '#fffaf0' : '#e8dcc4'), rot: rnd(0, 6), vr: rnd(-12, 12) }); };
    const sparks = (x, y, n, col) => { for (let i = 0; i < n; i++) { const a = rnd(0, 2 * PI), sp = rnd(80, 220); part({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 200, life: rnd(.15, .35), k: 'spark', col: col || (Math.random() < .5 ? '#ffe27a' : '#fff') }); } };
    const smoke = (x, y, n, col) => { for (let i = 0; i < n; i++) part({ x: x + rnd(-8, 8), y, vx: rnd(-14, 14), vy: rnd(-40, -20), life: rnd(.8, 1.3), k: 'smoke', s: rnd(5, 9), col: col || '80,76,96' }); };
    const dust = (x, y, n) => { for (let i = 0; i < n; i++) part({ x: x + rnd(-10, 10), y, vx: rnd(-60, 60), vy: rnd(-40, -10), g: 60, life: rnd(.3, .5), k: 'smoke', s: rnd(3, 5), col: '200,190,170' }); };
    const num = (x, y, txt, col, big) => part({ x: x + rnd(-10, 10), y, vy: -46, life: .7, k: 'num', txt, col, s: big ? 15 : 11 });
    const shake = s => { if (!RM) V.shake = Math.max(V.shake, s); };
    const flashScreen = red => { if (RM) return; flashEl.classList.remove('on', 'red'); void flashEl.offsetWidth; flashEl.classList.add('on'); if (red) flashEl.classList.add('red'); };
    const bossSay = (txt, sec) => { if (!txt) return; sayEl.textContent = txt; sayEl.classList.add('on'); sayEl.classList.toggle('p3', F.phase === 3); V.sayT = sec || 1.6; V.lastSay = V.t; snd.talk(); };
    const meSay = (txt, sec) => { if (!txt) return; meEl.textContent = txt; meEl.classList.add('on'); V.meT = sec || 1.4; };
    const showBanner = (txt, sub, cls) => { banner.className = 'bs-banner'; banner.replaceChildren(h('b', null, txt), sub ? h('small', null, sub) : ''); void banner.offsetWidth; banner.className = 'bs-banner on' + (cls ? ' ' + cls : ''); };
    const showPop = (txt, cls) => { pop.className = 'bs-pop'; pop.textContent = txt; void pop.offsetWidth; pop.className = 'bs-pop on' + (cls ? ' ' + cls : ''); };
    const PH_NAME = ['평온', '한계', '분노'];
    const setHearts = (n, ev) => { hearts.forEach((im, i) => { const was = im.dataset.on === '1', on = i < n; im.src = on ? (ev === 'heal' && i === n - 1 ? IC.heartG : IC.heart) : IC.heartE; im.dataset.on = on ? '1' : '0';
        if (ev === 'hurt' && was && !on) { im.classList.remove('lost'); void im.offsetWidth; im.classList.add('lost'); } if (ev === 'heal' && on && i === n - 1) { im.classList.remove('heal'); void im.offsetWidth; im.classList.add('heal'); c.after(500, () => { if (im.dataset.on === '1') im.src = IC.heart; }); } });
      lifeEl.classList.toggle('low', n === 1); lifeEl.setAttribute('aria-label', `정신력 ${n} / 5`); };
    const setBombs = n => { bombImgs.forEach((im, i) => { im.src = i < n ? IC.bomb : IC.bombE; }); bombEl.setAttribute('aria-label', `서류 폭탄 ${n}개`); };
    const setBar = (hp, slow) => { const u = cl(hp / 80, 0, 1); barFill.style.transform = barLag.style.transform = `scaleX(${u.toFixed(4)})`; bar.classList.toggle('fin', !!slow); hpTxt.textContent = `${(Math.round(hp * 10) / 10).toFixed(1)} / 80`; };
    const setPhaseHud = p => { phB.textContent = `PHASE ${p}/3`; phS.textContent = PH_NAME[p - 1]; phEl.className = 'bs-ph p' + p; };
    setBombs(3); setPhaseHud(F.phase); if (F.phase > 1) music([136, 152, 170][F.phase - 1]);

    /* ---------- 입력 ---------- */
    const KEY = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', KeyZ: 'fire', KeyJ: 'fire', Space: 'jump', KeyX: 'dodge', KeyK: 'dodge', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyC: 'special', KeyL: 'special' };
    c.on(window, 'keydown', e => { const k = KEY[e.code]; if (F.status === 'intro' && !e.repeat && e.key !== 'Escape' && e.key !== 'Tab') F.skipIntro(); if (!k) return; e.preventDefault(); if (!e.repeat && k in edge) edge[k] = .14; held[k] = true; });
    c.on(window, 'keyup', e => { const k = KEY[e.code]; if (k) held[k] = false; });
    c.on(window, 'blur', () => { for (const k in held) held[k] = false; for (const k in tHeld) tHeld[k] = false; });
    let mouseFire = false;
    c.on(cv, 'pointerdown', e => { if (F.status === 'intro') F.skipIntro(); if (e.pointerType === 'mouse' && e.button === 0) { mouseFire = true; e.preventDefault(); } });
    c.on(window, 'pointerup', () => { mouseFire = false; });
    let gpPrev = {}; const pad = () => { let p = null; try { p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.connected); } catch (e) {} if (!p) return {};
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed), st = { fire: b(2) || b(7), dodge: b(3) || b(5), special: b(4) || b(6) };
      for (const k of ['dodge', 'special']) if (st[k] && !gpPrev[k]) { edge[k] = .14; if (F.status === 'intro') F.skipIntro(); } gpPrev = st; return st; };
    const auto = TST && TST.auto ? BS_AUTO(D, TST.auto) : null;
    const input = gp => { if (auto) return auto(F); return { left: !!(held.left || tHeld.left), right: !!(held.right || tHeld.right), up: !!(held.up || tHeld.up), fire: !!(held.fire || tHeld.fire || mouseFire || gp.fire), jump: edge.jump > 0, dodge: edge.dodge > 0, special: edge.special > 0 }; };

    /* ---------- 사건 → 연출 ---------- */
    const PAT_SND = { p1_stamp: 'stamp', p2_stamp2: 'stamp', p3_stamp3: 'stamp', p2_copier: 'copier', p3_overload: 'copier', p2_printer: 'printer', p2_missile: 'missile', p2_drone: 'drone', p3_dronebomb: 'drone', p3_beam: 'beam', p1_meet: 'bell', p2_wave: 'stamp', p3_protocol: 'big', p3_barrage: 'big', p2_charge: 'big' };
    const handle = ev => { for (const e of ev) switch (e.type) {
      case 'start': c.pause(false); music(136); V.meT = 0; meEl.classList.remove('on'); skipEl.classList.add('off'); fillHud(true); showBanner('PHASE 1 — 평온', '빈틈(반격 시간)에 쏘세요 · 그 밖에는 서류철로 막습니다'); bossSay(e.line, 1.6); break;
      case 'pattern': { const s = PAT_SND[e.id]; if (s) snd[s](); else snd.warn(); if (e.ult) { showBanner('필살기 — 초과근무 프로토콜', '낙하 → 도장 → 탄막 → 빔 · 차례로 옵니다', 'big'); vig.classList.add('on'); c.after(2200, () => vig.classList.remove('on')); }
        if (e.say && V.t - V.lastSay > 3.2) bossSay(e.say, 1.4); if (e.needJump) showPop('낮은 공격 — 점프로 넘으세요!'); V.face = null; break; }
      case 'weak': FXL.flare(F.boss.x, F.boss.y + 10, 210, 'gold', .5, .8); FXL.ring(F.boss.x, F.boss.y + 10, 150, 'gold', 9, .55); showPop(e.line ? '과열! 약점 노출 — 지금이 기회!' : '약점 노출! 금색 부분을 맞히세요', 'weak'); snd.open(); bossEl.classList.add('weak'); if (e.line) bossSay(e.line, 1.3); break;
      case 'bossHit': { V.bossFlash = .07; const wk = e.kind === 'weak', sp = e.kind === 'special'; BX.combo++; BX.ct = 1.1; BX.best = Math.max(BX.best, BX.combo); { const lv = BX.combo >= 14 ? 3 : BX.combo >= 8 ? 2 : BX.combo >= 4 ? 1 : 0; if (sp) { FXL.flare(e.x, e.y, 200, 'orange', .5); FXL.ring(e.x, e.y, 150, 'gold', 11, .5); FXL.burst(e.x, e.y, few(34), { c: ['gold', 'orange', 'white'], sp: 430, g: 300, life: .8 }); FXL.burst(e.x, e.y, few(10), { k: 'smoke', c: 'rgba(120,110,140,.6)', sp: 120, g: -30, life: 1, s: 20 }); } else FXL.burst(e.x, e.y, few(wk ? 5 + lv * 2 : 2 + lv), { c: [wk ? 'gold' : CC[lv], 'white'], sp: 200 + lv * 40, ang: 1.57, spread: 1.7, g: 320, life: .4 }); if (BX.combo === 4 || BX.combo === 8 || BX.combo === 14 || (BX.combo > 14 && BX.combo % 10 === 0)) { FXL.pop(`${BX.combo}연타!`, F.boss.x + (F.boss.x > 426 ? -150 : 150), Math.max(130, F.boss.y - 10), ['#fff', '#c4eeff', '#ffb070', '#ffe27a'][lv], 20 + lv * 5); FXL.ring(e.x, e.y, 70 + lv * 25, CC[lv], 7, .4); } } if (sp) { snd.pboom(); sparks(e.x, e.y, 18); shards(e.x, e.y, 14); shake(6); } else if (wk) { snd.weak(); sparks(e.x, e.y, 6, '#ffd24a'); } else { snd.hit(); if (Math.random() < .5) shards(e.x, e.y, 2); }
        num(e.x, e.y - 8, '-' + (Math.round(e.d * 10) / 10), sp ? '#ff9a3a' : wk ? '#ffd24a' : '#fff', sp || wk); setBar(e.hp, e.hp <= 8); if (Math.random() < .12) V.faceHold = .25; break; }
      case 'block': if (e.kind !== 'special' && V.t - V.lastBlock > .22) { V.lastBlock = V.t; snd.block(); part({ x: e.x, y: e.y, life: .25, k: 'shield' }); if (V.t - (V.lastBlockTxt || -9) > 1.2) { V.lastBlockTxt = V.t; num(e.x, e.y - 10, '보류', '#9fd4ff'); } } break;
      case 'fin': bossSay(e.line, 1.5); snd.crack(); sparks(F.boss.x + rnd(-60, 60), F.boss.y + 20, 10); smoke(F.boss.x, F.boss.y + 60, 4); shake(3); if (e.k === 8) showPop('마지막 업무량! 피해가 줄어듭니다'); break;
      case 'phase': FXL.flare(F.boss.x, F.boss.y + 10, 300, PC[e.n - 1], .8); for (let i = 0; i < 4; i++) c.after(i * 170, () => { FXL.ring(F.boss.x, F.boss.y + 10, 160 + i * 90, PC[e.n - 1], 12, .75); FXL.burst(F.boss.x, F.boss.y + 10, few(16), { c: [PC[e.n - 1], 'white'], sp: 360, g: 120, life: .8 }); }); c.pause(true); V.transT = 0; V.transFrom = e.n - 1; snd.phase(); shake(8); flashScreen(); bossEl.classList.remove('weak'); setPhaseHud(e.n); for (const s of [sep1, sep2]) { s.classList.remove('blink'); void s.offsetWidth; s.classList.add('blink'); }
        if (e.out) bossSay(e.out, 1); c.after(e.out ? 1000 : 300, () => bossSay(e.lines[0], 1.2)); c.after(e.out ? 2100 : 1500, () => bossSay(e.lines[1], 1.2)); c.after(1700, () => showBanner(`PHASE ${e.n} — ${PH_NAME[e.n - 1]}`, e.n === 2 ? '공격이 두 겹으로 옵니다' : '마지막 단계 · 필살기 주의', 'p' + e.n));
        music([136, 152, 170][e.n - 1]); for (let i = 0; i < 6; i++) c.after(i * 160, () => sparks(F.boss.x + rnd(-120, 120), F.boss.y + rnd(-20, 50), 6)); break;
      case 'resume': c.pause(false); break;
      case 'cup': showPop('비서가 커피를 두고 갔다! (주우면 정신력 +1)'); snd.cup(); break;
      case 'heal': FXL.flare(F.pl.x, GY - 40, 120, 'green', .6); FXL.ring(F.pl.x, GY - 40, 74, 'green', 8, .55); FXL.burst(F.pl.x, GY - 30, 12, { k: 'star', c: 'green', sp: 90, ang: -1.57, spread: 1, g: -30, life: 1, s: 9 }); setHearts(F.pl.hp, 'heal'); snd.heal(); for (let i = 0; i < 8; i++) part({ x: F.pl.x + rnd(-14, 14), y: GY - rnd(20, 60), vy: -50, life: .6, k: 'sq', s: 3, col: i % 2 ? '#9be8a8' : '#fff' }); meSay('커피 감사합니다!', 1); break;
      case 'hurt': BX.combo = 0; BX.hurt[F.phase - 1]++; FXL.flare(F.pl.x, F.pl.y - 44, 130, 'red', .4); FXL.ring(F.pl.x, F.pl.y - 44, 84, 'red', 9, .45); FXL.burst(F.pl.x, F.pl.y - 44, few(18), { c: ['red', 'orange', 'white'], sp: 270, g: 360, life: .55 }); if (!e.god) setHearts(e.hp, 'hurt'); snd.hurt(); shake(5); flashScreen(true); shards(F.pl.x, F.pl.y - 40, 5, '#ffb0a0'); if (e.hp === 1) meSay('정신력이... 한 칸...!', 1.3); else if (Math.random() < .3) meSay(['으악!', '업무가...!', '아직 버틸 수 있어!'][Math.floor(Math.random() * 3)], .9); break;
      case 'lose': V.loseT = 0; c.pause(true); snd.fall(); bossSay(e.line, 2); V.loseLine = e.line; break;
      case 'defeat': FXL.flare(F.boss.x, F.boss.y, 340, 'gold', 1); [[170, 150, 'gold'], [680, 170, 'ice'], [330, 120, 'pink'], [560, 130, 'green'], [430, 190, 'violet'], [220, 210, 'orange']].forEach(([x, y, k], i) => c.after(500 + i * 420, () => FXL.firework(x, y, k))); c.after(2100, () => FXL.confetti(788, 380, few(40), 160)); c.pause(true); V.defT = 0; V.approveT = 0; snd.approve(); setBar(0, true); flashScreen(); shake(10); music(112); bossEl.classList.remove('weak'); for (let i = 0; i < 10; i++) c.after(i * 120, () => { sparks(F.boss.x + rnd(-140, 140), F.boss.y + rnd(-30, 60), 8); if (i % 3 === 0) snd.spark(); }); shards(F.boss.x, F.boss.y, 24); break;
      case 'win': V.winT = 0; break;
      case 'shoot': snd.fire(); V.muzzle = .06; break;
      case 'jump': snd.jump(); edge.jump = 0; dust(F.pl.x, GY, 3); break;
      case 'land': FXL.ring(F.pl.x, GY, 30, 'white', 3, .28); snd.land(); dust(F.pl.x, GY, 4); break;
      case 'roll': FXL.burst(F.pl.x, GY - 26, few(9), { c: ['ice', 'white'], sp: 190, ang: F.pl.face > 0 ? 3.14 : 0, spread: .5, life: .35 }); snd.roll(); edge.dodge = 0; dust(F.pl.x, GY, 5); break;
      case 'bomb': snd.bomb(); edge.special = 0; V.bombT = .35; setBombs(e.left); break;
      case 'boom': FXL.flare(e.x, e.y, 190, 'gold', .5); FXL.ring(e.x, e.y, 130, 'orange', 11, .5); FXL.burst(e.x, e.y, few(12), { k: 'paper', c: ['#fffaf0', '#ffe8b0'], sp: 260, g: 260, life: 1.2 }); part({ x: e.x, y: e.y, life: .5, k: 'burst' }); break;
      case 'line': bossSay(e.s, 1.2); break;
    } };
    const fillHud = now => { V.hearts = 5; setHearts(5); setBar(F.hp / 100); if (now) { barFill.style.transition = barLag.style.transition = 'none'; void bar.offsetWidth; barFill.style.transition = barLag.style.transition = ''; } };

    /* ---------- 그림: 배경 ---------- */
    const drawBg = () => {
      const ph = F.phase, from = V.transFrom, mix = F.status === 'trans' ? cl((F.trans - .5) / 1.2, 0, 1) : 1;
      g.drawImage(bgOf(F.status === 'trans' && mix < 1 ? from : ph), 0, 0, W, H);
      if (F.status === 'trans' && mix > 0 && mix < 1) { g.globalAlpha = mix; g.drawImage(bgOf(ph), 0, 0, W, H); g.globalAlpha = 1; }
      const t = V.t;
      /* 구름 · 서치라이트 · 불티 */
      if (!V.low) { g.fillStyle = ph === 3 ? 'rgba(60,20,24,.35)' : 'rgba(255,255,255,.06)'; for (let i = 0; i < 3; i++) { const x = ((t * (8 + i * 4) + i * 330) % (W + 300)) - 150, y = 60 + i * 52; g.beginPath(); g.ellipse(x, y, 90 - i * 10, 12, 0, 0, 7); g.ellipse(x + 50, y - 6, 50, 10, 0, 0, 7); g.fill(); } }
      if (ph === 2 && !V.low) { for (const [bx, sp, off] of [[180, .5, 0], [640, .37, 2]]) { const a = -PI / 2 + Math.sin(t * sp + off) * .5; g.save(); g.translate(bx, 380); g.rotate(a); g.fillStyle = 'rgba(255,220,180,.06)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(420, -40); g.lineTo(420, 40); g.fill(); g.restore(); } }
      if (ph === 3 && !V.low && Math.random() < .3) part({ x: rnd(0, W), y: 400, vx: rnd(-10, 10), vy: rnd(-60, -30), life: rnd(1, 2), k: 'ember', s: 2, col: Math.random() < .5 ? '#ff7a3a' : '#ffd24a' });
      /* 간판 */
      let sg = ph === 3 ? SIGN.p3 : SIGN.p1; if (ph === 3) { const f = Math.floor(t * 7) % 17; if (f === 3) sg = SIGN.p3b; else if (f === 9) sg = SIGN.p3c; } if (F.status === 'defeat' && V.defT < 1.2 && Math.floor(t * 12) % 2) sg = SIGN.off;
      g.drawImage(sg, 118, 300, 280, 46);
      /* 안테나 불빛 */
      g.fillStyle = Math.floor(t * 1.5) % 2 ? '#ff4a3a' : '#5a2020'; g.fillRect(638, 286, 4, 4);
      /* 퇴근 문: 표시등 · 자물쇠 */
      const open = V.door; g.fillStyle = open ? '#3fd46a' : (Math.floor(t * 2) % 2 ? '#e8433a' : '#8a2a24'); g.beginPath(); g.arc(762, 343, 5, 0, 7); g.fill();
      if (open) { g.fillStyle = 'rgba(63,212,106,.25)'; g.beginPath(); g.arc(762, 343, 11, 0, 7); g.fill(); }
      g.fillStyle = open ? '#b8ffcc' : '#ffd8c8'; g.font = `bold 15px ${A.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('퇴근', 796, 344);
      if (open) { g.fillStyle = `rgba(120,255,160,${.12 + Math.sin(t * 4) * .04})`; g.fillRect(756, 374, 64, 114); }
      const lx = 788, ly = 412, lu = cl(V.lock, 0, 1); g.strokeStyle = '#c8c8d4'; g.lineWidth = 3; g.beginPath(); g.arc(lx, ly - 6 - lu * 7, 7, PI, 0); g.lineTo(lx + 7, ly - 6 + (lu ? -lu * 7 : 2)); g.moveTo(lx - 7, ly - 6 - lu * 7); g.lineTo(lx - 7, ly - 2); g.stroke();
      g.fillStyle = open ? '#3fd46a' : '#e8b830'; A.rr(g, lx - 10, ly - 4, 20, 15, 3); g.fill(); g.fillStyle = '#2a1d14'; g.fillRect(lx - 1, ly + 1, 2, 5);
      if (F.status === 'intro' && F.introT > 1.15 && F.introT < 2.1 && Math.floor(t * 10) % 2) { g.strokeStyle = '#ff4a3a'; g.lineWidth = 2; g.strokeRect(lx - 14, ly - 18, 28, 32); }
      /* 바닥 자국(도장 · 탄흔) */
      for (const d of V.decals) { const a = 1 - d.t / d.life; if (a <= 0) continue; g.globalAlpha = a * .9; g.drawImage(SP.mark, d.x - 52, GY - 22, 104, 30); g.globalAlpha = 1; }
    };

    /* ---------- 그림: 지부장(BOSS_FACE 원형 + 덧그림 · 기울기 · 색) ---------- */
    const faceOf = () => {
      const B = F.boss, st = F.status, ph = F.phase, fin = B.fin;
      if (st === 'defeat' || st === 'win') return V.defT < .9 ? ['shock', ['lines']] : V.defT < 3.2 ? ['down', ['spiral', 'sweat'], 'grey'] : ['down', ['sweat']];
      if (st === 'lose') return ['smug', ['note']];
      if (st === 'intro') return F.introT < 2.6 ? ['smug', []] : ['idle', ['talk']];
      if (st === 'trans') return F.trans < 1.2 ? ['shock', ['lines', 'sweat']] : ph === 3 ? ['angry', ['steam', 'vein'], 'red'] : ['angry', ['vein']];
      if (B.hitT > 0 && V.faceHold > 0) return ['shock', []];
      if (fin && fin <= 1) return ['sus', ['sweat', 'qq']];
      if (B.ex === 'over') return ['shock', ['steam', 'spiral'], 'red'];
      if (B.state === 'rec') return ph === 1 ? ['sus', ['sweat']] : ph === 2 ? ['down', ['sweat', 'sweat2']] : ['down', ['sweat', 'steam'], 'dim'];
      if (ph === 1) return B.state === 'attack' ? ['idle', ['point']] : ['smug', []];
      if (ph === 2) return B.state === 'attack' ? ['angry', ['sweat', 'point']] : ['sus', ['sweat', 'tap']];
      return B.state === 'attack' ? ['angry', ['steam', 'vein'], 'red'] : ['angry', ['steam'], 'red'];
    };
    const drawFace = (q, cx, cy, sz) => {
      const [base, ov, md] = faceOf(), im = FIMG[base], t = V.t, s = sz / 240;
      let tilt = 0, dy = Math.round(Math.sin(t * 2) * 1);
      if (ov.includes('talk')) dy += Math.round(Math.sin(t * 18)); if (F.status === 'trans' && F.trans < 1.2 && !RM) tilt = Math.sin(t * 40) * .04;
      if (F.status === 'defeat' && V.defT > .9 && V.defT < 3.2) tilt = -.12;
      if (V.blink > 0 || t > V.blinkAt) { if (V.blink <= 0) { V.blink = .13; V.blinkAt = t + 2.4 + Math.random() * 2.4; } }
      q.save(); q.translate(cx, cy + dy); q.rotate(tilt);
      if (im.complete && im.naturalWidth) {
        q.filter = md === 'grey' ? 'grayscale(.7) brightness(1.04)' : md === 'red' ? 'saturate(1.35)' : md === 'dim' ? 'brightness(.9) saturate(.85)' : 'none';
        q.drawImage(im, -sz / 2, -sz / 2, sz, sz); q.filter = 'none';
        if (md === 'red') { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,50,30,.16)'; q.fillRect(-sz / 2, -sz / 2, sz, sz); q.globalCompositeOperation = 'source-over'; }
        const E = BS_EYE[base]; if (E && V.blink > 0) { q.save(); q.translate(-sz / 2, -sz / 2); q.scale(s, s); for (const [ex, ey, rx, ry] of E) { q.fillStyle = '#e3a47f'; q.beginPath(); q.ellipse(ex, ey, rx + 2, ry + 3, 0, 0, 7); q.fill(); q.strokeStyle = '#6a3f30'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(ex - rx, ey + 1); q.quadraticCurveTo(ex, ey + 4, ex + rx, ey + 1); q.stroke(); } q.restore(); }
      }
      q.restore();
      /* 덧그림(얼굴 바깥 · 위) */
      const L = cx - sz / 2, Tp = cy - sz / 2;
      if (ov.includes('sweat') || ov.includes('sweat2')) for (const [k, ox] of [['sweat', .78], ['sweat2', .2]]) if (ov.includes(k)) { const y = Tp + sz * .3 + (t * 22 + ox * 30) % 16; q.fillStyle = '#9fd4ff'; q.beginPath(); q.moveTo(L + sz * ox, y - 6); q.quadraticCurveTo(L + sz * ox + 5, y + 2, L + sz * ox, y + 4); q.quadraticCurveTo(L + sz * ox - 5, y + 2, L + sz * ox, y - 6); q.fill(); q.fillStyle = '#fff'; q.fillRect(L + sz * ox - 2, y - 1, 2, 2); }
      if (ov.includes('vein')) { const x = L + sz * .74, y = Tp + sz * .2, p = 1 + Math.sin(t * 10) * .12; q.strokeStyle = '#e8433a'; q.lineWidth = 2.5; q.beginPath(); for (const [a, b2] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { q.moveTo(x + a * 2 * p, y + b2 * 2 * p); q.lineTo(x + a * 7 * p, y + b2 * 7 * p); } q.stroke(); }
      if (ov.includes('steam')) for (let i = 0; i < 3; i++) { const p = (t * .9 + i / 3) % 1; q.fillStyle = `rgba(255,255,255,${.75 - p * .75})`; q.beginPath(); q.arc(L + sz * (.28 + i * .22) + Math.sin(p * 6) * 3, Tp + sz * .12 - p * 22, 4 + p * 5, 0, 7); q.fill(); }
      if (ov.includes('spiral')) { q.strokeStyle = 'rgba(90,70,150,.85)'; q.lineWidth = 2; for (const sx of [.36, .6]) { q.beginPath(); for (let a = 0; a < 12; a += .3) { const r2 = a * .9; q.lineTo(L + sz * sx + Math.cos(a + t * 6) * r2, Tp + sz * .12 + Math.sin(a + t * 6) * r2 * .6); } q.stroke(); } }
      if (ov.includes('lines')) { q.strokeStyle = 'rgba(60,60,100,.7)'; q.lineWidth = 2; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(L + sz * .3 + i * 9, Tp + 2); q.lineTo(L + sz * .3 + i * 9, Tp + 14 + (i % 2) * 5); q.stroke(); } }
      if (ov.includes('qq')) { q.font = `bold 18px ${A.FONT}`; q.textAlign = 'center'; q.lineWidth = 4; q.strokeStyle = '#fff'; const y = Tp + 8 + Math.sin(t * 6) * 2; q.strokeText('!?', L + sz * .86, y); q.fillStyle = '#7a3ad8'; q.fillText('!?', L + sz * .86, y); }
      if (ov.includes('note')) { q.font = `bold 18px ${A.FONT}`; q.fillStyle = '#ffd36a'; q.textAlign = 'center'; q.fillText('♪', L + sz * .9, Tp + 10 + Math.sin(t * 4) * 3); }
      if (ov.includes('point')) { const x = L + sz * 1.02, y = cy + 8 + Math.sin(t * 8) * 1.5; q.fillStyle = '#f0c8a0'; q.fillRect(x, y, 14, 7); q.fillRect(x + 12, y + 1, 10, 4); q.fillStyle = '#2a2a3a'; q.fillRect(x - 6, y - 1, 8, 9); q.strokeStyle = '#6a3f30'; q.lineWidth = 1; q.strokeRect(x, y, 14, 7); }
      if (ov.includes('tap')) { const up = Math.floor(t * 6) % 2; q.fillStyle = '#f0c8a0'; q.fillRect(L - 4, cy + 26 - up * 4, 12, 7); q.fillStyle = '#2a2a3a'; q.fillRect(L - 10, cy + 24 - up * 4, 8, 10); }
    };
    const drawMachines = (q, ph, w) => {
      const hw = w / 2, t = V.t, fin = F.boss.fin, B = F.boss, atk = B.state === 'attack', dead = F.status === 'defeat' || F.status === 'win';
      /* 문서 발사 모듈(왼쪽) — 6HP 이하 정지 */
      const off6 = fin && fin <= 6, lx = -hw + 16; q.fillStyle = off6 ? '#2a2a36' : '#3a4466'; A.rr(q, lx, -36, 36, 26, 5); q.fill(); q.fillStyle = '#1a1c28'; q.fillRect(lx + 30, -30, 6, 14);
      q.fillStyle = off6 ? '#7a2a24' : '#e8b830'; q.font = `bold 7px ${A.FONT}`; q.textAlign = 'center'; q.fillText(off6 ? '고장' : 'OUT', lx + 15, -20); q.fillStyle = off6 ? '#e8433a' : (atk && Math.floor(t * 8) % 2 ? '#7aff9a' : '#2a6a3a'); q.fillRect(lx + 4, -32, 4, 4);
      if (!off6 && atk) { q.fillStyle = '#fffaf0'; q.fillRect(lx + 36, -27 + Math.floor(t * 20) % 3, 6 + Math.floor(t * 30) % 5, 8); }
      if (off6 && !dead && Math.random() < .08) sparks(F.boss.x + lx + 18, F.boss.y - 24, 2);
      if (ph >= 2) {
        /* 복사기(오른쪽) — 4HP 이하 파손 */
        const br = fin && fin <= 4, cx = hw - 78, cy = -62;
        q.save(); if (br) { q.translate(cx + 30, cy + 50); q.rotate(.14); q.translate(-cx - 30, -cy - 50); }
        q.fillStyle = '#b8bccb'; A.rr(q, cx, cy, 60, 52, 5); q.fill(); q.fillStyle = '#9aa0b4'; q.fillRect(cx, cy + 40, 60, 12); q.fillStyle = '#d8dce6'; q.fillRect(cx + 4, cy + 4, 52, 6);
        q.fillStyle = br ? '#5a2a2a' : '#2a3a5a'; q.fillRect(cx + 6, cy + 16, 22, 12); q.fillStyle = br ? (Math.floor(t * 6) % 2 ? '#ff4a3a' : '#5a1a14') : '#7aff9a'; q.fillRect(cx + 8, cy + 18, 4, 3); q.fillRect(cx + 14, cy + 18, 4, 3);
        q.fillStyle = '#fffaf0'; q.fillRect(cx + 34, cy + 30, 22, 4); if (atk && !br) q.fillRect(cx + 56, cy + 26 + Math.floor(t * 16) % 4, 8, 6);
        q.fillStyle = '#7a8098'; q.fillRect(cx + 34, cy + 34, 24, 3);
        if (br) { q.strokeStyle = '#2a1d14'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(cx + 10, cy + 6); q.lineTo(cx + 22, cy + 22); q.lineTo(cx + 18, cy + 34); q.stroke(); q.fillStyle = '#9aa0b4'; q.save(); q.translate(cx + 2, cy); q.rotate(-.5); q.fillRect(0, -6, 56, 6); q.restore(); }
        q.restore();
        if (br && !dead) { if (Math.random() < .12) sparks(F.boss.x + cx + 30, F.boss.y + cy + 10, 2); if (Math.random() < .06) smoke(F.boss.x + cx + 30, F.boss.y + cy, 1); }
        /* 결재 팔(왼쪽 아래) */
        const ax = -hw + 30, ay = 30, sw = Math.sin(t * 2.2) * .25 + (atk ? Math.sin(t * 9) * .2 : 0), ex = ax - 26 + Math.sin(sw) * 10, ey = ay + 30 + Math.cos(sw) * 6;
        q.strokeStyle = '#5a6078'; q.lineWidth = 7; q.lineCap = 'round'; q.beginPath(); q.moveTo(ax, ay); q.lineTo(ax - 14, ay + 18); q.lineTo(ex, ey); q.stroke(); q.lineCap = 'butt';
        q.fillStyle = '#8a90a8'; q.beginPath(); q.arc(ax, ay, 6, 0, 7); q.arc(ax - 14, ay + 18, 5, 0, 7); q.fill();
        q.fillStyle = '#7a2a1c'; q.fillRect(ex - 5, ey, 10, 12); q.fillStyle = '#c8402e'; q.fillRect(ex - 11, ey + 11, 22, 7);
        /* 문서함 */
        q.fillStyle = '#4a5a8a'; q.fillRect(-hw + 62, -30, 30, 20); q.fillStyle = '#fffaf0'; for (let i = 0; i < 3; i++) q.fillRect(-hw + 66 + i * 8, -36 + (i % 2) * 2, 6, 8); q.fillStyle = '#e8b830'; q.fillRect(-hw + 62, -30, 30, 2);
      }
      if (ph >= 3) {
        /* 모니터 — 2HP 이하 깜빡임 */
        const mx = -hw + 14, my = -84, flick = fin && fin <= 2 && Math.random() < .3; q.fillStyle = '#1a1a24'; A.rr(q, mx, my, 50, 36, 4); q.fill(); q.fillStyle = '#2a2a34'; q.fillRect(mx + 21, my + 36, 8, 8);
        if (!flick && !dead) { q.fillStyle = '#7a0e0a'; q.fillRect(mx + 4, my + 4, 42, 28); q.fillStyle = '#ff5a3a'; q.font = `bold 9px ${A.FONT}`; q.textAlign = 'center'; q.fillText(fin && fin <= 2 ? '경고!!' : '결재!!', mx + 25, my + 15); q.fillStyle = 'rgba(255,90,58,.6)'; q.fillRect(mx + 6, my + 22 + Math.floor(t * 12) % 8, 38, 2); }
        /* 경광등 */
        const on = Math.floor(t * 5) % 2; const bx2 = hw - 48, by2 = -64; q.fillStyle = on || (fin && fin <= 2) ? '#ff3a2a' : '#7a1a14'; q.beginPath(); q.arc(bx2, by2, 8, PI, 0); q.fill(); q.fillStyle = '#3a3a48'; q.fillRect(bx2 - 10, by2, 20, 4);
        if (on && !dead) { q.fillStyle = 'rgba(255,58,42,.18)'; q.beginPath(); q.arc(bx2, by2, 22, 0, 7); q.fill(); }
      }
      /* 책상 위 커피잔(인트로에서 내려놓음) */
      if (F.status !== 'intro' || F.introT > 2.3) { const x = 62, y = -24; q.drawImage(SP.cup, x, y, 14, 16); if (!V.low) { const p = (t * .7) % 1; q.fillStyle = `rgba(255,255,255,${.5 - p * .5})`; q.fillRect(x + 5 + Math.sin(p * 7) * 2, y - 4 - p * 10, 2, 3); } }
      /* 약점(대형 공격 뒤 빈틈): 가운데 덮개가 열리고 금색 코어 */
      if (B.weakT > 0 && F.status === 'fight') { const p = .7 + Math.sin(t * 14) * .3; q.fillStyle = '#1a0e06'; A.rr(q, -38, 15, 76, 26, 5); q.fill(); const gr = q.createRadialGradient(0, 28, 2, 0, 28, 30); gr.addColorStop(0, `rgba(255,250,200,${p})`); gr.addColorStop(.5, `rgba(255,200,60,${p * .9})`); gr.addColorStop(1, 'rgba(255,160,20,0)'); q.fillStyle = gr; q.fillRect(-40, 10, 80, 38);
        q.strokeStyle = '#ffd24a'; q.lineWidth = 2; A.rr(q, -38, 15, 76, 26, 5); q.stroke(); if (Math.random() < .3) sparks(F.boss.x + rnd(-30, 30), F.boss.y + 26, 1, '#ffd24a'); }
    };
    const drawBoss = () => {
      const B = F.boss, ph = F.phase, w = D.BOSS.w[ph - 1], t = V.t, fin = B.fin, dead = F.status === 'defeat' || F.status === 'win';
      if (B.y < -150) return;
      let bx = B.x, by = B.y;
      if (fin && fin <= 3 && !dead && !RM) { bx += Math.round(Math.sin(t * 37) * (fin <= 2 ? 3 : 2)); by += Math.round(Math.cos(t * 29) * 1.5); }
      if (F.status === 'trans' && F.trans < 1 && !RM) bx += Math.round(Math.sin(t * 50) * 4);
      if (dead && V.defT < 2.2 && !RM) bx += Math.round(Math.sin(t * 40) * 3 * (1 - V.defT / 2.2));
      /* 그림자 */
      const hgt = GY - (by + 75), sa = cl(1 - hgt / 420, .15, .6); g.fillStyle = `rgba(10,6,20,${sa})`; g.beginPath(); g.ellipse(bx, GY + 4, w * (.32 + sa * .3), 8, 0, 0, 7); g.fill();
      /* 추진 불꽃 */
      if (!dead || V.defT < .6) for (const s of [-1, 1]) { const fx = bx + s * (w / 2 - 56), fy = by + 80, L = 16 + Math.random() * 10 + (B.state === 'move' ? 8 : 0), col = ph === 3 ? ['#ff3a2a', '#ffb03a'] : ph === 2 ? ['#ff8a3a', '#ffe27a'] : ['#3ad8ff', '#d8fbff'];
        g.fillStyle = col[0]; g.beginPath(); g.moveTo(fx - 9, fy); g.lineTo(fx, fy + L); g.lineTo(fx + 9, fy); g.fill(); g.fillStyle = col[1]; g.beginPath(); g.moveTo(fx - 4, fy); g.lineTo(fx, fy + L * .6); g.lineTo(fx + 4, fy); g.fill(); }
      if (fin && fin <= 8 && !dead && Math.random() < .12) smoke(bx + rnd(-w / 3, w / 3), by + 70, 1);
      /* 몸체 합성(얼굴 = 원본 그림 그대로) */
      const q = bq, ox = 225, oy = 150; q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, 450, 280);
      q.drawImage(DESK[ph - 1].back, ox - w / 2 - 40, oy - 140, w + 80, 260);
      drawFace(q, ox, oy - 63, 150);
      q.drawImage(DESK[ph - 1].front, ox - w / 2 - 40, oy - 80, w + 80, 200);
      q.save(); q.translate(ox, oy); drawMachines(q, ph, w); q.restore();
      /* 반격 시간 막대 */
      g.save(); g.translate(bx, by);
      if (dead && V.defT > .3) g.rotate(Math.min(.08, (V.defT - .3) * .05));
      if (B.hitT > 0 && V.bossFlash > 0) g.filter = 'brightness(1.8)';
      g.drawImage(bcv, -ox, -oy, 450, 280); g.filter = 'none'; g.restore();
      if (B.state === 'rec' && F.status === 'fight') { const u = cl(B.recT / D.BOSS.rec[ph - 1], 0, 1), x0 = bx - 60, y0 = by + 96; g.fillStyle = 'rgba(10,6,20,.6)'; g.fillRect(x0 - 2, y0 - 2, 124, 9); g.fillStyle = '#ffd24a'; g.fillRect(x0, y0, Math.round(120 * u), 5);
        g.fillStyle = '#ffe9a8'; g.font = `bold 10px ${A.FONT}`; g.textAlign = 'center'; g.fillText('반격 시간!', bx, y0 + 18); }
      /* 격파: 퇴근 승인 도장 */
      if (V.winT >= 0) { const p = cl(V.winT / .25, 0, 1), s = 1.6 - .6 * p; g.globalAlpha = p; g.drawImage(SP.approve, 788 - 50 * s, 380 - 50 * s, 100 * s, 100 * s); g.globalAlpha = 1; }
      if (V.approveT >= 0) { const p = cl(V.approveT / .3, 0, 1), s = 2.2 - 1.2 * (1 - Math.pow(1 - p, 3)); g.globalAlpha = Math.min(1, p * 2); g.drawImage(SP.approve, bx - 60 * s, by - 10 - 60 * s, 120 * s, 120 * s); g.globalAlpha = 1; }
    };

    /* ---------- 그림: 위험물 · 경고(판정 상자와 같은 자리 · 같은 크기) ---------- */
    const drawWarn = () => {
      const t = F.t;
      for (const w of F.wn) { if (t < w.t0) continue; const p = cl((t - w.t0) / Math.max(.01, w.t1 - w.t0), 0, 1), pulse = .5 + Math.sin(V.t * 18) * .5;
        g.save();
        if (w.k === 'zone') { const a = .1 + p * .18 + pulse * .05; g.fillStyle = `rgba(255,60,40,${a})`; g.fillRect(w.x - w.w / 2, 398, w.w, GY - 398); g.fillStyle = `rgba(255,90,60,${.5 + p * .4})`; for (let x = w.x - w.w / 2; x < w.x + w.w / 2 - 6; x += 14) { g.beginPath(); g.moveTo(x, GY); g.lineTo(x + 7, GY - 8); g.lineTo(x + 12, GY - 8); g.lineTo(x + 5, GY); g.fill(); }
          g.strokeStyle = `rgba(255,120,90,${.6 + pulse * .3})`; g.lineWidth = 2; g.setLineDash([6, 5]); g.strokeRect(w.x - w.w / 2 + 1, 399, w.w - 2, GY - 399); g.setLineDash([]);
          if (w.arrow) { g.fillStyle = 'rgba(255,230,200,.85)'; const ax = w.x + w.arrow * (w.w / 2 - 20) * (p * 2 - 1); g.beginPath(); g.moveTo(ax + w.arrow * 12, 440); g.lineTo(ax - w.arrow * 6, 430); g.lineTo(ax - w.arrow * 6, 450); g.fill(); }
          if (w.bomb) { g.drawImage(SP.bomb, w.x - 10, 410, 20, 20); }
          g.fillStyle = '#fff'; g.font = `bold 16px ${A.FONT}`; g.textAlign = 'center'; g.fillText('!', w.x, 420); }
        else if (w.k === 'circle') { const rx = w.w / 2; g.fillStyle = `rgba(255,40,30,${.14 + p * .2})`; g.beginPath(); g.ellipse(w.x, GY - 4, rx, 12, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(255,70,50,.9)`; g.lineWidth = 3; g.beginPath(); g.ellipse(w.x, GY - 4, rx * (1 - p) + 6, 12 * (1 - p) + 2, 0, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(w.x, GY - 4, rx, 12, 0, 0, 7); g.stroke();
          g.strokeStyle = `rgba(255,90,60,${.25 + p * .3})`; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(w.x - rx, GY - 4); g.lineTo(w.x - rx, 160); g.moveTo(w.x + rx, GY - 4); g.lineTo(w.x + rx, 160); g.stroke(); g.setLineDash([]); }
        else if (w.k === 'ray') { g.strokeStyle = w.lock && p > .75 ? `rgba(255,40,30,${.7 + pulse * .3})` : `rgba(255,140,90,${.35 + p * .4})`; g.lineWidth = w.lock && p > .75 ? 3 : 2; g.setLineDash(w.lock && p > .75 ? [] : [8, 6]); g.beginPath(); g.moveTo(w.x0, w.y0); g.lineTo(w.x, GY - 12); g.stroke(); g.setLineDash([]);
          g.strokeStyle = 'rgba(255,60,40,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(w.x, GY - 12, 10 + (1 - p) * 10, 0, 7); g.moveTo(w.x - 16, GY - 12); g.lineTo(w.x + 16, GY - 12); g.moveTo(w.x, GY - 28); g.lineTo(w.x, GY + 4); g.stroke(); }
        else if (w.k === 'mark') { g.strokeStyle = `rgba(255,60,40,${.6 + pulse * .4})`; g.lineWidth = 3; const s = w.w / 2; g.beginPath(); g.moveTo(w.x - s * .6, GY - 14); g.lineTo(w.x + s * .6, GY + 2); g.moveTo(w.x + s * .6, GY - 14); g.lineTo(w.x - s * .6, GY + 2); g.stroke(); g.strokeStyle = `rgba(255,120,90,${.2 + p * .3})`; g.setLineDash([4, 6]); g.beginPath(); g.moveTo(w.x, GY - 16); g.lineTo(w.x, 150); g.stroke(); g.setLineDash([]);
          g.fillStyle = `rgba(255,40,30,${.1 + p * .15})`; g.fillRect(w.x - s, 420, w.w, GY - 420); if (w.bell) g.drawImage(SP.meet, w.x - 11, 400 - p * 6, 22, 22); if (w.cup) g.drawImage(SP.cup, w.x - 7, 404, 14, 16); }
        else if (w.k === 'jump') { const a = .6 + pulse * .4; g.fillStyle = `rgba(255,214,74,${a})`; g.font = `bold 15px ${A.FONT}`; g.textAlign = 'center'; g.fillText('점프!', w.x, 432); g.beginPath(); g.moveTo(w.x - 9, 446); g.lineTo(w.x, 437); g.lineTo(w.x + 9, 446); g.fill(); if (w.dir) { g.fillStyle = `rgba(255,120,80,${a})`; g.beginPath(); g.moveTo(w.x + w.dir * 30, GY - 14); g.lineTo(w.x + w.dir * 14, GY - 22); g.lineTo(w.x + w.dir * 14, GY - 6); g.fill(); } }
        else if (w.k === 'ring') { for (let i = 0; i < 2; i++) { const r2 = (w.w / 2) * ((p + i * .5) % 1); g.strokeStyle = `rgba(255,80,50,${.8 - ((p + i * .5) % 1) * .7})`; g.lineWidth = 3; g.beginPath(); g.arc(w.x, w.y, 20 + r2, 0, PI); g.stroke(); } }
        else if (w.k === 'beam') { const bw = 2 + p * (w.w - 8), top = F.boss.y + 70; g.fillStyle = `rgba(255,60,40,${.12 + p * .2})`; g.fillRect(w.x - bw / 2, top, bw, GY - top); g.strokeStyle = `rgba(255,80,50,${.5 + pulse * .5})`; g.lineWidth = 1.5; g.setLineDash([10, 6]); g.beginPath(); g.moveTo(w.x - w.w / 2, top); g.lineTo(w.x - w.w / 2, GY); g.moveTo(w.x + w.w / 2, top); g.lineTo(w.x + w.w / 2, GY); g.stroke(); g.setLineDash([]);
          g.fillStyle = '#ffd8c8'; g.font = `bold 11px ${A.FONT}`; g.textAlign = 'center'; g.fillText('스캔', w.x, GY - 30); }
        g.restore(); }
    };
    const drawHz = () => {
      const t = F.t;
      /* 드론(최대 2) */
      for (const d of F.drones) { if (t < d.t0 || t > d.t1 + .5) continue; let x, y; if (t < d.ta) { const u = cl((t - d.t0) / Math.max(.05, d.ta - d.t0), 0, 1), e = 1 - Math.pow(1 - u, 2); x = d.from + (d.x - d.from) * e; y = 150 - 40 * (1 - e); } else if (t < d.td) { x = d.x + Math.sin(V.t * 6) * 2; y = 150 + Math.sin(V.t * 9) * 2; } else { const u = (t - d.td) / .9; x = d.x + u * 80 * (d.from < W / 2 ? -1 : 1); y = 150 - u * 200; }
        g.drawImage(SP.drone, x - 32, y - 40, 64, 26); g.fillStyle = 'rgba(255,255,255,.4)'; const sp = Math.floor(V.t * 30) % 2; g.fillRect(x - 32 + (sp ? 0 : 6), y - 38, 18 - (sp ? 0 : 12), 2); g.fillRect(x + 14 + (sp ? 0 : 6), y - 38, 18 - (sp ? 0 : 12), 2);
        if (t < d.td) { g.strokeStyle = '#8a5a2a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x, y - 6); g.stroke(); g.drawImage(d.bomb ? SP.bomb : SP.stack, d.bomb ? x - 12 : x - 23, y - 6 - (d.bomb ? 6 : 18), d.bomb ? 24 : 46, d.bomb ? 24 : 36); } }
      for (const z of F.hz) {
        const pre = z.k === 'stamp' ? .16 : z.grow || 0; if (t < z.t0 - pre || t > z.t1 + (z.k === 'stamp' ? .25 : 0)) continue;
        const live = t >= z.t0 && t <= z.t1, [x, y] = D.at(z, cl(t, z.t0 - pre, z.t1));
        g.save();
        switch (z.k) {
          case 'stamp': { let off; if (t < z.t0) off = -(1 - (t - (z.t0 - pre)) / pre) * 220; else if (t <= z.t1) off = 0; else off = -((t - z.t1) / .25) * 200; const sy = GY - 74 + off;
            if (t < z.t0) { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(z.x - 30, sy - 60, 60, 60); }
            g.drawImage(SP.stampTop, z.x - 52, sy, 104, 74); if (live) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(z.x - 40, GY - 96, 4, 22); g.fillRect(z.x + 36, GY - 96, 4, 22); }
            if (live && !z.fx) { z.fx = 1; snd.thump(); shake(z.big ? 6 : 4); dust(z.x, GY, 8); V.decals.push({ x: z.x, t: 0, life: 1.1 }); } break; }
          case 'report': case 'paper': case 'copy': { const s = z.k === 'report' ? SP.report : z.k === 'copy' ? SP.copy : (z.x % 2 < 1 ? SP.paper : SP.paper2); g.translate(x, y); g.rotate(Math.sin(V.t * 4 + z.x) * .35); g.drawImage(s, -z.w / 2, -z.h / 2, z.w, z.h); break; }
          case 'stapler': g.translate(x, y); g.rotate((t - z.t0) * 9); g.drawImage(SP.stapler, -15, -8, 30, 16); break;
          case 'staple': g.drawImage(SP.staple, z.x - 27, GY - 22, 54, 22); break;
          case 'cup': g.translate(x, y); g.rotate((t - z.t0) * 7); g.drawImage(SP.cup, -10, -11, 20, 22); break;
          case 'puddle': g.globalAlpha = t > z.t1 - .25 ? cl((z.t1 - t) / .25, 0, 1) : 1; g.drawImage(SP.puddle, z.x - 56, GY - 20, 112, 20); if (!V.low && Math.random() < .2) part({ x: z.x + rnd(-40, 40), y: GY - 10, vy: -30, life: .6, k: 'smoke', s: 3, col: '255,255,255' }); if (!z.fx) { z.fx = 1; snd.land(); } break;
          case 'meet': { const sh = live ? Math.round(Math.sin(V.t * 40) * 2) : 0; g.drawImage(SP.meet, z.x - 23 + sh, GY - 46, 46, 46); if (live) { g.strokeStyle = 'rgba(255,214,74,.8)'; g.lineWidth = 2; const r2 = 18 + ((t - z.t0) * 60) % 20; g.beginPath(); g.arc(z.x, GY - 26, r2, -PI * .9, -PI * .1); g.stroke(); if (!z.fx) { z.fx = 1; snd.bell(); } } break; }
          case 'missile': { g.translate(x, y); g.rotate(Math.atan2(z.vy, z.vx)); g.drawImage(SP.missile, -17, -9, 34, 18); if (!V.low && Math.random() < .5) part({ x: x - z.vx * .03, y: y - z.vy * .03, life: .35, k: 'smoke', s: 3, col: '220,210,200' }); break; }
          case 'boom': { const u = cl((t - z.t0) / (z.t1 - z.t0), 0, 1); g.globalAlpha = 1 - u * .6; const s = .8 + u * .3; g.drawImage(SP.boom, z.x - 46 * s * z.w / 92, GY - 46 * s * z.h / 46, 92 * s * z.w / 92, 46 * s * z.h / 46); if (!z.fx) { z.fx = 1; snd.boom(); shake(4); shards(z.x, GY - 20, 6, '#ffd24a'); } break; }
          case 'stack': g.drawImage(SP.stack, x - 23, y - 18, 46, 36); break;
          case 'bomb': g.translate(x, y); g.rotate((t - z.t0) * 6); g.drawImage(SP.bomb, -12, -12, 24, 24); break;
          case 'bullet': g.drawImage(SP.bullet, x - 10, y - 8, 20, 16); break;
          case 'printer': { const bob = Math.floor(V.t * 14) % 2; g.translate(x, y); if (z.vx < 0) g.scale(-1, 1); g.drawImage(SP.printer, -30, -15 - bob, 60, 30); if (!V.low && Math.random() < .4) dust(x - Math.sign(z.vx) * 26, GY, 1); break; }
          case 'wave': { const grow = t < z.t0, u = grow ? 1 - (z.t0 - t) / z.grow : 1, sc = grow ? .35 + .65 * u : 1, a = grow ? .35 : .95; g.globalAlpha = a; g.translate(x, GY); g.fillStyle = '#ff6a3a'; g.beginPath(); g.ellipse(0, 0, z.w / 2 * sc, z.h * sc, 0, PI, 0); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(0, 0, z.w / 2 * sc * .55, z.h * sc * .6, 0, PI, 0); g.fill(); if (!grow && !V.low && Math.random() < .5) dust(x, GY, 1); break; }
          case 'tornado': { const hgt = z.h, wd = z.w; g.translate(x, y); g.fillStyle = 'rgba(220,210,240,.12)'; g.beginPath(); g.moveTo(-wd / 2, hgt / 2); g.lineTo(-wd / 2 - 10, -hgt / 2); g.lineTo(wd / 2 + 10, -hgt / 2); g.lineTo(wd / 2, hgt / 2); g.fill();
            g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { const yy = -hgt / 2 + i * hgt / 6 + 10; g.beginPath(); g.ellipse(0, yy, wd / 2 - 4, 7, 0, 0, 7); g.stroke(); }
            for (let i = 0; i < 14; i++) { const a = V.t * 6 + i * 1.7, yy = -hgt / 2 + ((i * 37 + V.t * 60) % hgt), xx = Math.cos(a) * (wd / 2 - 10), front = Math.sin(a) > 0; g.globalAlpha = front ? 1 : .5; g.drawImage(i % 3 ? SP.paper : SP.report, xx - 9, yy - 6, 18, 13); } g.globalAlpha = 1; break; }
          case 'beam': { const top = y - z.h / 2, u = (t - z.t0) / (z.t1 - z.t0); g.fillStyle = 'rgba(255,60,40,.55)'; g.fillRect(z.x - z.w / 2, top, z.w, z.h); g.fillStyle = 'rgba(255,240,230,.9)'; g.fillRect(z.x - z.w / 4, top, z.w / 2, z.h); g.fillStyle = 'rgba(122,240,232,.7)'; for (let yy = top + ((V.t * 400) % 24); yy < GY; yy += 24) g.fillRect(z.x - z.w / 2, yy, z.w, 3);
            if (live && !z.fx) { z.fx = 1; shake(3); } if (live && Math.random() < .5) sparks(z.x, GY - 2, 1, '#ffd8c8'); g.globalAlpha = 1 - u; break; }
        }
        g.restore(); }
    };

    /* ---------- 그림: 주인공(직원 그림은 뒤집거나 늘이지 않음 · 내부 해상도 1:1 · 정수 위치 · 구르기는 90도 단위) ---------- */
    const JK = SE.jacket || ['#2b2a33', '#3d3c49', '#1d1c23'];
    /* 다리 움직임(게임 단위, 위로 = -): [왼다리 dx, dy, 오른다리 dx, dy] */
    const LEGS = { stand: [0, 0, 0, 0], run0: [1, -4, 0, 0], run1: [0, -1, 0, 0], run2: [0, 0, -1, -4], run3: [0, 0, 0, -1], jump: [0, -5, 0, -4], land: [0, 0, 0, 0] };
    const meFace = () => { const p = F.pl, st = F.status, a = p.anim;
      if (st === 'lose') return 'caught';
      if (st === 'defeat' || st === 'win') return V.defT > 4.3 ? (V.meT > 0 ? 'talk' : 'relief') : V.defT > 2.6 ? 'smile' : 'startled';
      if (st === 'intro') return F.introT < 1.2 ? 'neutral' : F.introT < 2.2 ? 'puzzled' : F.introT < 4.9 ? 'startled' : 'talk';
      if (a === 'hurt') return 'startled'; if (V.bombT > 0) return 'smile'; if (st === 'trans') return 'puzzled';
      if (p.hp <= 1 && a !== 'shoot' && a !== 'runShoot') return 'fluster';
      if (a === 'shoot' || a === 'runShoot' || a === 'shootUp' || a === 'jumpShoot' || a === 'aim') return 'focus';
      if (V.meBlink > 0) return 'blink'; return 'neutral'; };
    const drawMe = () => {
      const p = F.pl, st = F.status, t = V.t; let x = Math.round(p.x), y = Math.round(p.y), face = p.face, anim = p.anim;
      if (st === 'intro') { const u = cl(F.introT / 1.2, 0, 1); x = Math.round(-30 + (p.x + 30) * u); anim = u < 1 ? 'run' : 'idle'; face = 1; }
      if (st === 'lose') anim = 'down';
      if ((st === 'defeat' || st === 'win')) { anim = V.defT < 2.6 ? 'cheer' : anim; if (V.winT >= 0) anim = 'gone'; }
      if (V.bombT > 0 && anim !== 'roll') anim = 'bomb';
      if (anim === 'gone') return;
      if (t > V.meBlinkAt) { V.meBlink = .12; V.meBlinkAt = t + 2 + Math.random() * 3; }
      /* 그림자 */
      const air = GY - y; g.fillStyle = `rgba(10,6,20,${cl(.45 - air / 300, .12, .45)})`; g.beginPath(); g.ellipse(x, GY + 2, 15 - Math.min(6, air / 20), 4, 0, 0, 7); g.fill();
      if (p.inv > 0 && st === 'fight' && Math.floor(t * 14) % 2 && anim !== 'hurt') g.globalAlpha = .38;
      /* 2배 캔버스(192×240, 발 = 96,220 px = 단위 48,110)에 조립. 아래 사각형 코드는 예전 좌표(발 = 48,90)라 20단위 내림 */
      const q = pq; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 192, 240); q.imageSmoothingEnabled = true;
      const run = anim === 'run' || anim === 'runShoot', lf = run ? 'run' + (Math.floor(t * 10) % 4) : anim === 'jump' || anim === 'jumpShoot' || anim === 'roll' ? 'jump' : anim === 'land' || anim === 'down' ? 'land' : 'stand';
      let bdy = 0, bdx = 0; if (anim === 'land') bdy = 2; else if (anim === 'down') bdy = 12; else if (anim === 'bow') { bdy = 4; bdx = 0; } else if (anim === 'hurt') bdx = -2; else if ((anim === 'idle' || anim === 'panic') && Math.floor(t * 2) % 2) bdy = 1; else if (run && Math.floor(t * 10) % 2) bdy = -1;
      const flip = face < 0;
      const U = () => q.setTransform(2, 0, 0, 2, 0, 40);
      const body = fn => { U(); q.save(); if (flip) { q.translate(96, 0); q.scale(-1, 1); } fn(); q.restore(); };
      const up = anim === 'aimUp' || anim === 'shootUp', armsUp = anim === 'cheer', bomb = anim === 'bomb', recoil = V.muzzle > 0 ? 1 : 0;
      const piece = (k, dx, dy) => { const P = ART[k], im = AIM[k]; if (im.complete && im.naturalWidth) { q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(im, 96 + P.x + dx * 2, 220 + P.y + dy * 2, P.w, P.h); } };
      /* 뒤: (위로 쏠 때) 들어 올린 소매 */
      if (up) body(() => { q.fillStyle = JK[0]; q.fillRect(31 + bdx, -4 + bdy, 5, 48); q.fillRect(60 + bdx, -4 + bdy, 5, 48); q.fillStyle = JK[2]; q.fillRect(31 + bdx, -4 + bdy, 1, 48); q.fillRect(64 + bdx, -4 + bdy, 1, 48); });
      /* 다리(뒤) → 윗몸(사용자 그림 그대로, 뒤집지 않음) */
      const L = LEGS[lf]; piece('l', L[0], L[1]); piece('r', L[2], L[3]);
      piece('u', bdx, bdy);
      if (meFace() === 'fluster' && Math.floor(t * 3) % 2) { U(); q.fillStyle = '#9fd4ff'; q.fillRect(flip ? 26 : 68, 22 + bdy, 2, 3); q.fillRect(flip ? 26 : 68, 25 + bdy, 1, 1); }
      /* 앞: 팔 · 칼퇴 MK-01(휴대 프린터 + 문서함, 측면 '퇴근') */
      body(() => {
        const ax = bdx, ay = bdy;
        if (up) { const r2 = recoil; q.fillStyle = '#2a3566'; q.fillRect(35 + ax, -7 + ay + r2, 26, 9); q.fillStyle = '#c8ccd6'; q.fillRect(35 + ax, -7 + ay + r2, 26, 2); q.fillStyle = '#e8b830'; q.fillRect(35 + ax, -1 + ay + r2, 26, 1); q.fillRect(41 + ax, -4 + ay + r2, 3, 2);
          q.fillStyle = '#10121c'; q.fillRect(46 + ax, -8 + ay + r2, 5, 1); q.fillStyle = '#f0c8a0'; q.fillRect(33 + ax, 0 + ay + r2, 3, 3); q.fillRect(60 + ax, 0 + ay + r2, 3, 3);
          if (V.muzzle > 0) { q.fillStyle = '#fffdf6'; q.fillRect(46 + ax, -14 + ay, 5, 5); q.fillStyle = '#7af0e8'; q.fillRect(44 + ax, -12 + ay, 1, 2); q.fillRect(52 + ax, -13 + ay, 1, 2); } }
        else if (armsUp || bomb) { q.fillStyle = JK[0]; q.fillRect(54 + ax, 30 + ay, 4, 20); q.fillStyle = '#f0c8a0'; q.fillRect(54 + ax, 27 + ay, 4, 4); if (armsUp) { q.fillRect(38 + ax, 27 + ay, 4, 4); q.fillStyle = JK[0]; q.fillRect(38 + ax, 30 + ay, 4, 20); } if (bomb) { q.drawImage(SP.pbomb, 51 + ax, 16 + ay, 12, 12); }
          q.fillStyle = '#2a3566'; q.fillRect(56 + ax, 56 + ay, 16, 9); q.fillStyle = '#e8b830'; q.fillRect(56 + ax, 62 + ay, 16, 1); }
        else { const rc = recoil ? -1 : 0, low = anim === 'down' ? 6 : 0; q.fillStyle = JK[0]; q.fillRect(53 + ax, 50 + ay + low, 4, 6); q.fillRect(55 + ax, 55 + ay + low, 6, 4); q.fillStyle = JK[2]; q.fillRect(53 + ax, 55 + ay + low, 4, 1); q.fillStyle = '#f0c8a0'; q.fillRect(60 + ax + rc, 56 + ay + low, 3, 3);
          q.fillStyle = '#2a3566'; q.fillRect(57 + ax + rc, 53 + ay + low, 18, 10); q.fillStyle = '#c8ccd6'; q.fillRect(57 + ax + rc, 53 + ay + low, 18, 2); q.fillStyle = '#e8b830'; q.fillRect(57 + ax + rc, 60 + ay + low, 18, 1); q.fillRect(63 + ax + rc, 57 + ay + low, 3, 2);
          q.fillStyle = '#10121c'; q.fillRect(75 + ax + rc, 56 + ay + low, 1, 4); q.fillStyle = '#1d1c23'; q.fillRect(60 + ax + rc, 63 + ay + low, 3, 4);
          if (V.muzzle > 0) { q.fillStyle = '#fffdf6'; q.fillRect(76 + ax, 55 + ay + low, 5, 5); q.fillStyle = '#7af0e8'; q.fillRect(78 + ax, 53 + ay + low, 2, 1); q.fillRect(78 + ax, 61 + ay + low, 2, 1); q.fillStyle = '#e8b830'; q.fillRect(81 + ax, 57 + ay + low, 1, 1); } }
      });
      /* 화면에: 1:1(내부 2배 해상도) · 정수 위치 · 구르기는 90도 단위만 */
      if (anim === 'roll') { const k = Math.floor((1 - p.roll / D.PL.rollT) * 4) % 4, cx = x, cy = y - (k % 2 ? 24 : 32); g.save(); g.translate(cx, cy); g.rotate(k * PI / 2 * face); g.drawImage(pcv, -48, -78, 96, 120); g.restore(); }
      else g.drawImage(pcv, x - 48, y - 110, 96, 120);
      g.globalAlpha = 1;
      /* 구르기 무적 잔상 */
      if (anim === 'roll' && !V.low) { g.globalAlpha = .25; g.drawImage(pcv, x - 48 - face * 14, y - 110, 96, 120); g.globalAlpha = 1; }
    };

    /* ---------- 그림: 탄 · 폭탄 · 커피 · 파편 ---------- */
    const drawShots = () => {
      for (const s of F.shots) { s.tr = s.tr || []; s.tr.push(s.x, s.y); if (s.tr.length > 12) s.tr.splice(0, 2);
        for (let i = 2; i < s.tr.length; i += 2) { const a = i / s.tr.length; g.strokeStyle = i % 4 ? `rgba(122,240,232,${a * .7})` : `rgba(232,184,48,${a * .7})`; g.lineWidth = 1 + a * 3; g.beginPath(); g.moveTo(s.tr[i - 2], s.tr[i - 1]); g.lineTo(s.tr[i], s.tr[i + 1]); g.stroke(); }
        g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.drawImage(SP.shot, -9, -6.5, 18, 13); g.restore(); }
      for (const b of F.bombs) { g.save(); g.translate(b.x, b.y); g.rotate(b.t * 10); g.drawImage(SP.pbomb, -13, -13, 26, 26); g.restore(); if (Math.random() < .6) part({ x: b.x, y: b.y, life: .3, k: 'sq', s: 3, col: Math.random() < .5 ? '#7af0e8' : '#ffd24a' }); }
      for (const q of F.cups) { if (q.t > q.life - 2 && Math.floor(V.t * 8) % 2) continue; const y = GY - 30 + Math.round(Math.sin(V.t * 4) * 2); g.drawImage(SP.coffee, q.x - 12, y, 24, 30); g.fillStyle = '#c8ffd8'; g.font = `bold 10px ${A.FONT}`; g.textAlign = 'center'; g.fillText('커피 +1', q.x, y - 6); }
    };
    const drawParts = dt => {
      for (const o of P) { o.t += dt; o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt; const a = 1 - o.t / o.life; if (a <= 0) continue;
        if (o.k === 'paper') { g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.globalAlpha = a; g.fillStyle = o.col; g.fillRect(-o.s / 2, -o.s * .35, o.s, o.s * .7); g.restore(); }
        else if (o.k === 'spark') { g.strokeStyle = o.col; g.globalAlpha = a; g.lineWidth = 2; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * .03, o.y - o.vy * .03); g.stroke(); }
        else if (o.k === 'smoke') { g.fillStyle = `rgba(${o.col},${a * .45})`; g.beginPath(); g.arc(o.x, o.y, o.s * (1 + o.t * 1.2), 0, 7); g.fill(); }
        else if (o.k === 'ember') { g.fillStyle = o.col; g.globalAlpha = a; g.fillRect(o.x, o.y, 2, 2); }
        else if (o.k === 'num') { g.globalAlpha = a; g.font = `bold ${o.s}px ${A.FONT}`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,10,30,.85)'; g.strokeText(o.txt, o.x, o.y); g.fillStyle = o.col; g.fillText(o.txt, o.x, o.y); }
        else if (o.k === 'shield') { g.strokeStyle = `rgba(159,212,255,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(o.x, o.y + 10, 16 + o.t * 30, PI * 1.1, PI * 1.9); g.stroke(); }
        else if (o.k === 'burst') { const s = 1 + o.t * 3; g.globalAlpha = a; g.fillStyle = '#ffe27a'; g.beginPath(); for (let i = 0; i < 14; i++) { const an = i / 14 * 2 * PI, r2 = (i % 2 ? 18 : 36) * s; g.lineTo(o.x + Math.cos(an) * r2, o.y + Math.sin(an) * r2); } g.fill(); g.fillStyle = '#1aa6a0'; g.font = `bold ${Math.round(14 * s)}px ${A.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('퇴근!', o.x, o.y); g.textBaseline = 'alphabetic'; }
        else { g.globalAlpha = a; g.fillStyle = o.col; g.fillRect(o.x - o.s / 2, o.y - o.s / 2, o.s, o.s); }
        g.globalAlpha = 1; }
      for (let i = P.length - 1; i >= 0; i--) if (P[i].t >= P[i].life) P.splice(i, 1);
      for (let i = V.decals.length - 1; i >= 0; i--) { V.decals[i].t += dt; if (V.decals[i].t >= V.decals[i].life) V.decals.splice(i, 1); }
    };

    /* ---------- 말풍선 위치 ---------- */
    const placeBubbles = () => {
      if (V.sayT > 0) { const bw = sayEl.offsetWidth || 180, right = F.boss.x < W * .58; let x = right ? F.boss.x + 70 : F.boss.x - 70 - bw; x = cl(x, 8, W - bw - 8); sayEl.style.left = x + 'px'; sayEl.style.top = cl(F.boss.y - 40, 58, 300) + 'px'; } else sayEl.classList.remove('on');
      if (V.meT > 0) { const bw = meEl.offsetWidth || 160; let px = F.pl.x; if (F.status === 'intro') px = cl(-30 + (F.pl.x + 30) * F.introT / 1.2, 20, F.pl.x); meEl.style.left = cl(px - bw / 2, 8, W - bw - 8) + 'px'; meEl.style.top = (F.pl.y - 104 - (meEl.offsetHeight || 30) + 30) + 'px'; } else meEl.classList.remove('on');
    };

    /* ---------- 인트로 · 격파 · 실패 진행 ---------- */
    const introStep = () => { const it = F.introT;
      if (it >= F.introDur && (V.lastIt || 0) < 4.9 && V['i2.5'] == null) { for (const k of ['0.2', '1.25', '1', '2.3', '2.5', '3.45', '4.35', '5']) V['i' + k] = 1; V.intro.cup = 1; sayEl.classList.remove('on'); meEl.classList.remove('on'); }
      V.lastIt = it;
      const at = (s, f) => { if (V['i' + s] == null && it >= s) { V['i' + s] = 1; f(); } };
      at(.2, () => snd.talk()); at(1.25, () => { snd.locked(); meSay('...어? 잠겼다?', .9); }); at(1.0, () => snd.big()); at(2.3, () => { snd.cup(); V.intro.cup = 1; });
      at(2.5, () => bossSay(D.LINES.intro[0][1], .95)); at(3.45, () => bossSay(D.LINES.intro[1][1], .9)); at(4.35, () => bossSay(D.LINES.intro[2][1], .8)); at(5.0, () => meSay(D.LINES.intro[3][1], 1.3));
      at(5.0, () => { let i = 0; const fill = () => { if (i < 5) { V.hearts = ++i; setHearts(i); snd.talk(); c.after(70, fill); } }; fill(); setBar(F.hp / 100); });
    };
    const defeatStep = dt => { V.defT += dt; if (V.approveT >= 0) V.approveT += dt; const d = V.defT;
      const at = (s, f) => { if (V['d' + s] == null && d >= s) { V['d' + s] = 1; f(); } };
      at(.9, () => { bossEl.classList.add('gone'); snd.fall(); }); at(1.3, () => bossSay(D.LINES.defeat[0], 1.6)); at(2.0, () => { V.door = 1; snd.unlock(); showPop('퇴근 문 잠금 해제!'); for (let i = 0; i < 12; i++) part({ x: 788 + rnd(-30, 30), y: 410 + rnd(-30, 30), vx: rnd(-50, 50), vy: rnd(-70, -10), g: 60, life: .8, k: 'sq', s: 3, col: i % 2 ? '#9be8a8' : '#fff3c8' }); });
      at(3.3, () => bossSay(D.LINES.defeat[1], 1.6)); if (F.pl.anim === 'bow' && !V.bowed) { V.bowed = 1; meSay(D.LINES.meWin, 1.6); snd.talk(); }
      V.lock = cl((d - 2.0) / .3, 0, 1); if (V.approveT > .3 && V.approveT < .35) { shake(8); snd.thump(); } };

    /* ---------- 매 프레임 ---------- */
    c.pause(true);
    let tAcc = 0, frames = 0, perfT = 0;
    c.frame(dt => {
      V.t += dt; frames++; perfT += dt; if (perfT > 3) { const avg = perfT / frames * 1000; if (avg > 26) V.low = true; perfT = 0; frames = 0; }
      const gp = pad();
      if (F.status === 'intro') introStep();
      /* 시간 초과(기존 타이머) */
      if (F.status === 'fight' && !V.timedOut && c.limit - c.elapsed() < 80) { V.timedOut = true; F.status = 'lose'; c.pause(true); bossSay('허허, 오늘도 야근이군!', 1.2); snd.fall(); c.after(900, () => cardOf('time')); c.after(4200, () => c.fail('제한 시간이 끝났습니다!\n지부장: “허허, 오늘도 야근이군!”')); }
      /* 엔진은 1/60초 조각으로 */
      if (F.status !== 'win' && F.status !== 'lose') { let rem = dt; while (rem > 1e-6) { const d = Math.min(rem, 1 / 60); F.step(d, input(gp)); rem -= d; for (const k in edge) edge[k] = Math.max(0, edge[k] - d); if (F.ev.length) { const ev = F.ev.slice(); F.ev.length = 0; handle(ev); } if (F.status === 'win' || F.status === 'lose') break; } }
      if (F.status === 'trans') V.transT += dt;
      if (F.status === 'defeat' || F.status === 'win') defeatStep(dt);
      if (V.winT >= 0) { V.winT += dt; if (!V.winDone) { V.winDone = 1; snd.open(); showPop('퇴근 완료!', 'weak'); snd.approve(); if (!F.stats.cups) mission('nocup'); if (!F.stats.taken) mission('nohit'); c.after(450, () => cardOf('ok')); c.after(4300, () => c.win()); } }
      if (V.loseT >= 0) { V.loseT += dt; if (V.loseT > .9 && !V.loseCard) { V.loseCard = 1; cardOf('bad'); } if (V.loseT > 4.2 && !V.loseDone) { V.loseDone = 1; c.fail(`정신력이 바닥났습니다.\n지부장 체력 ${(Math.round(F.hp / 10) / 10).toFixed(1)} / 80 · PHASE ${F.phase}/3\n지부장: “${V.loseLine || D.LINES.lose[0]}”`); return; } }
      /* 타이머 · 구르기 게이지 · 반격 알림 */
      const left = Math.max(0, (c.limit - c.elapsed()) / 1000); timeEl.textContent = `남은 시간 ${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
      const rc = F.pl.rollCd / D.PL.rollCd; rollFill.style.transform = `scaleX(${(1 - rc).toFixed(3)})`; rollEl.classList.toggle('ready', rc <= 0);
      const rec = F.boss.state === 'rec' && F.status === 'fight'; if (rec && !V.recWas && !F.boss.weakT) showPop('반격 시간! 지금 쏘세요'); V.recWas = rec; if (!F.boss.weakT) bossEl.classList.remove('weak');
      V.sayT -= dt; V.meT -= dt; V.bossFlash -= dt; V.faceHold -= dt; V.blink -= dt; V.meBlink -= dt; V.bombT -= dt; V.muzzle = (V.muzzle || 0) - dt;
      V.shake = Math.max(0, V.shake - dt * 18); V.sx = V.shake > 0 ? Math.round(rnd(-1, 1) * V.shake) : 0; V.sy = V.shake > 0 ? Math.round(rnd(-1, 1) * V.shake * .6) : 0;
      /* 그리기 */
      g.setTransform(2, 0, 0, 2, Math.round(V.sx * 2), Math.round(V.sy * 2)); g.imageSmoothingEnabled = true;
      FXL.step(dt); if (F.status === 'fight') { BX.ph[F.phase - 1] += dt; if (BX.ct > 0 && (BX.ct -= dt) <= 0) BX.combo = 0; }
      drawBg(); if (F.boss.weakT > 0 && F.status === 'fight') FXL.rays(g, F.boss.x, F.boss.y + 14, 250, 'gold', .34, XK.RDM ? 0 : V.t * .5); drawWarn(); drawBoss(); drawHz(); drawShots(); drawMe(); drawParts(dt); FXL.draw(g); FXL.drawPop(g);
      if (F.status === 'fight') { if (F.pl.hp <= 1) FXL.edge(g, '255,40,40', .34 + (XK.RDM ? 0 : .16 * Math.sin(V.t * 6))); else if (BX.combo >= 8) FXL.edge(g, BX.combo >= 14 ? '255,206,90' : '255,130,50', .2); }
      g.setTransform(2, 0, 0, 2, 0, 0); XK.draw(g, dt);
      placeBubbles();
    });
    c.cleanup(() => { FXL.clear(); window.__bossLast = { kind: XK.kind, combo: BX.best, seed, staff: sid, name: NAME, status: F.status, hp: F.hp / 100, phase: F.phase, t: +F.t.toFixed(2), stats: JSON.parse(JSON.stringify(F.stats)), low: V.low }; if (window.__toegun && window.__toegun.boss) delete window.__toegun.boss; });
    if (window.__toegun) window.__toegun.boss = { F, D, V, sid, name: NAME, held, edge, state: () => F.state() };
  } };
