add({ id: 'darts', name: '2차 내기 다트', cmd: '다트 세 발로 60점 이상 맞혀라!', hint: '움직이는 조준점이 과녁에 왔을 때 클릭 · 스페이스 · 터치! 가운데일수록 고득점', boss: '다트로 2차 계산 내기지. 60점 못 넘기면 자네가 쏘는 거야.', time: 15, lv: 2, icon: '🎯',
  setup(root, c) {
    /* v6.3: 원목 과녁 3D · 다트 10종 · 맵 5종 · 조준 패턴 12(조준만 0.9배속) · 다음 투척 패턴만 고르는 보정.
       점수는 기존 그대로(빨강 5 · 노랑 14 · 초록 26 · 흰 38 반지름 안 50/30/20/10, 밖 0), 3발 · 60점 이상(편하게 40), 공통 시간 15초. */
    const D = DA_DATA, A = DA_ART, TST = window.__dartsTest || null, relax = !!c.relax, goal = relax ? 40 : 60, K = D.AIM * (relax ? D.RELAX : 1);
    if (!document.getElementById('dw-css')) document.head.append(h('style', { id: 'dw-css' }, DARTS_CSS));
    root.classList.add('dw-root');
    if (relax) { const cm = document.getElementById('cmd'); if (cm) cm.textContent = '다트 세 발로 40점 이상 맞혀라!'; }
    const W = 852, H = 548, CAMZ = 9, PXU = 3, TANH = (H / 2) / (40 * PXU) / CAMZ, FOV = 2 * Math.atan(TANH) * 180 / Math.PI;
    /* ---------- 이번 판(시작 후 바뀌지 않음) ---------- */
    const seed = TST && TST.seed ? TST.seed : 1 + Math.floor(Math.random() * 2e9);
    const MI = TST && TST.map !== undefined ? TST.map : (DA_MLAST = D.bagNext(DA_MBAG, DA_MLAST, 5, Math.random)), MAP = D.MAPS[MI];
    const LI = TST && TST.dart !== undefined ? TST.dart : (DA_DLAST = D.bagNext(DA_DBAG, DA_DLAST, 10, Math.random)), LOOK = A.LOOKS[LI];
    const cr = D.rng(seed * 7 + 3), ch0 = D.choose(cr, 0, 0, goal);
    const aim = D.Aim({ seed, pat: TST && TST.pat !== undefined ? TST.pat : ch0.pat });
    const ai = [Object.assign({ dart: 1 }, ch0)];
    if (TST && TST.pat !== undefined) aim.setPat(TST.pat);

    /* ---------- 기록(검사용) ---------- */
    const envSeen = new Set(), animSeen = new Set(), snd = {};
    const seeA = n => animSeen.add(n);

    /* ---------- 3D 장면(WebGL 없으면 2D 그림으로) ---------- */
    const k = TST && TST.flat ? null : g3(root, c), flat = !k;
    let T = null, scene = null, cam = null, SC = null, B = null, Q = null;
    const api = {};
    if (k) {
      ({ T, scene, cam } = k); cam.fov = FOV; cam.aspect = W / H; cam.near = .1; cam.far = 60; cam.position.set(0, 0, CAMZ); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      if (TST && TST.sheet) { const sh = TST.sheet === 'props' ? A.sheetProps(k) : A.sheetDarts(k); if (TST.sheet === 'props') { cam.fov = 40; cam.position.set(0, 0, 26); cam.updateProjectionMatrix(); } else { cam.fov = 30; cam.position.set(0, 0, 4.4); cam.updateProjectionMatrix(); }
        window.__toegun && (window.__toegun.darts = { sheet: TST.sheet, cells: sh.cells || null, info: () => ({ sheet: true }) }); c.frame(() => k.render()); k.render(); return; }
      SC = A.build(k, { map: MAP.id, api }); B = SC.board; Q = SC.q;
      SC.anims.forEach(a => envSeen.add(a.n));
    }
    const ov = h('canvas', { class: 'dw-ov' }), dpr = Math.min(2, window.devicePixelRatio || 1); ov.width = W * dpr; ov.height = H * dpr; root.append(ov); const og = ov.getContext('2d'); og.scale(dpr, dpr);
    let fc = null, fg = null; if (flat) { fc = h('canvas', { class: 'dw-flat' }); fc.width = W * dpr; fc.height = H * dpr; root.append(fc); fg = fc.getContext('2d'); fg.scale(dpr, dpr); }
    const proj = (x, y) => [W / 2 + x * PXU, H / 2 + y * PXU];               // 과녁 단위 → 화면(정면 카메라라 원은 원 그대로)
    const world = (x, y) => [x * A.S, -y * A.S];

    /* ---------- HUD ---------- */
    const sc = h('div', { class: 'dw-chip dw-score' }), scB = h('strong'), leftEl = h('div', { class: 'dw-left' });
    sc.append(h('b', null, '점수'), scB, leftEl);
    const inf = h('div', { class: 'dw-chip dw-info' }), tEl = h('strong'), stEl = h('span');
    inf.append(h('b', null, '남은 시간'), tEl, stEl);
    const bar = h('div', { class: 'dw-bar' }), dartsEl = h('div', { class: 'dw-darts' }), recent = h('div', { class: 'dw-recent' }), guide = h('div', { class: 'dw-guide' });
    guide.innerHTML = '<b>클릭 · 스페이스 · 터치</b>로 던지기<br>가운데일수록 고득점 · <b>' + goal + '점 이상</b>이면 성공';
    const btn = h('button', { class: 'dw-throw', type: 'button' }); btn.append('던지기', h('small', null, 'THROW'));
    const icons = [0, 1, 2].map(() => { const cv = h('canvas'); cv.width = 44; cv.height = 92; const x = cv.getContext('2d'); const [a, b] = LOOK.fl;
      x.fillStyle = a; x.beginPath(); x.moveTo(22, 4); x.lineTo(38, 20); x.lineTo(38, 30); x.lineTo(22, 26); x.lineTo(6, 30); x.lineTo(6, 20); x.fill(); x.fillStyle = b; x.fillRect(19, 8, 6, 18);
      x.fillStyle = '#' + LOOK.shaft.toString(16).padStart(6, '0'); x.fillRect(19, 26, 6, 18); x.fillStyle = '#' + LOOK.barrel.toString(16).padStart(6, '0'); x.fillRect(16, 44, 12, 26); x.fillStyle = '#' + LOOK.groove.toString(16).padStart(6, '0'); for (let i = 0; i < 4; i++) x.fillRect(16, 48 + i * 6, 12, 2);
      x.fillStyle = '#dfe3ea'; x.beginPath(); x.moveTo(18, 70); x.lineTo(26, 70); x.lineTo(22, 90); x.fill(); dartsEl.append(cv); return cv; });
    bar.append(dartsEl, recent, guide, btn);
    const toast = h('div', { class: 'dw-toast' }), flash = h('div', { class: 'dw-flash' });
    root.append(sc, inf, bar, toast, flash);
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
    /* v12.2 효과: 과녁 둘레 전구 28개 · 날아가는 빛 꼬리 · 구간마다 다른 충격 · 점수판으로 가는 빛 · 마지막 한 발 조명 · 2차 계산서와 건배 */
    const FS = { t: 0, trails: [], orbs: [], hit: null, zoom: 0, punch: 0, end: -1, next: .1, clink: false, beat: 0, landT: 9 }, BC = [W / 2, H / 2], NL = 28;
    const ZCOL = { red: 'red', yellow: 'gold', green: 'green', white: 'white' };
    const [BULB, bq] = FXL.mk(16, 16); { bq.fillStyle = '#2a1a10'; bq.beginPath(); bq.arc(8, 8, 5.4, 0, 7); bq.fill(); bq.fillStyle = '#8a6a44'; bq.beginPath(); bq.arc(8, 8, 4, 0, 7); bq.fill(); bq.fillStyle = 'rgba(255,255,255,.55)'; bq.beginPath(); bq.arc(6.6, 6.4, 1.3, 0, 7); bq.fill(); }
    const BOSSIM = {}; for (const f of ['shock', 'smug']) { BOSSIM[f] = new Image(); BOSSIM[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const FT_ = (q, s, x, y, px, col, al) => { q.font = `900 ${px}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`; q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    /* 2차 계산서(한 장으로 구움) */
    const billOf = win => { const [k, q] = FXL.mk(196, 272); q.fillStyle = '#fffaf0'; q.beginPath(); q.moveTo(4, 4); q.lineTo(192, 4); q.lineTo(192, 262); for (let i = 0; i < 12; i++) q.lineTo(192 - (i + .5) * 15.67, i % 2 ? 262 : 268), q.lineTo(192 - (i + 1) * 15.67, 262); q.closePath(); q.fill(); q.strokeStyle = '#3a2618'; q.lineWidth = 3; q.stroke();
      FT_(q, '2차 계산서', 98, 25, 20, '#3a2618', 'center'); q.fillStyle = '#c9b89a'; q.fillRect(14, 42, 168, 2); [['치킨 한 마리', '1'], ['시원한 맥주', '2'], ['감자튀김', '1']].forEach((r, i) => { FT_(q, r[0], 18, 58 + i * 19, 13, '#5a4634'); FT_(q, r[1] + '개', 178, 58 + i * 19, 13, '#5a4634', 'right'); }); q.fillRect(14, 110, 168, 2); FT_(q, win ? '계산할 사람' : '지부장님 한마디', 98, 125, 13, '#8a6a4a', 'center');
      q.fillStyle = win ? '#dce8f8' : '#f8e4d8'; q.fillRect(56, 138, 84, 84); const im = BOSSIM[win ? 'shock' : 'smug']; if (im.complete && im.naturalWidth) { const s = Math.min(im.naturalWidth, im.naturalHeight); q.imageSmoothingQuality = 'high'; q.drawImage(im, (im.naturalWidth - s) / 2, 0, s, s, 56, 138, 84, 84); } q.strokeRect(56, 138, 84, 84);
      FT_(q, win ? '지부장 지피티' : '“잘 먹겠네!”', 98, 240, 16, win ? '#2f7a4c' : '#b8402f', 'center'); return k; };
    const MUG = (() => { const [k, q] = FXL.mk(92, 112); q.lineJoin = 'round'; q.strokeStyle = '#4a3018'; q.lineWidth = 10; q.beginPath(); q.roundRect(56, 42, 28, 42, 12); q.stroke(); q.strokeStyle = '#e8f2f8'; q.lineWidth = 5; q.stroke(); const gr = q.createLinearGradient(8, 0, 66, 0); gr.addColorStop(0, '#ffcf52'); gr.addColorStop(.4, '#ffe48a'); gr.addColorStop(1, '#e89a20'); q.fillStyle = gr; q.beginPath(); q.roundRect(8, 24, 58, 80, 8); q.fill(); q.strokeStyle = '#4a3018'; q.lineWidth = 4; q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [18, 33, 48]) { q.beginPath(); q.roundRect(x, 40, 7, 54, 3); q.fill(); } q.fillStyle = '#fffdf4'; q.beginPath(); for (const [x, y, r] of [[14, 22, 10], [28, 15, 12], [44, 17, 11], [58, 23, 10]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, 7); } q.rect(6, 22, 62, 10); q.fill(); return k; })();
    let bill = null;
    const fxHit = (th, x, y) => { const z = th.d <= D.BOARD ? th.zone : 'miss', cc = ZCOL[z]; FS.hit = { z, t: 0, x, y }; FS.punch = z === 'red' ? 1 : z === 'yellow' ? .7 : z === 'miss' ? .2 : .4; FS.landT = 0;
      if (z === 'miss') { FXL.ring(x, y, 40, 'white', 4, .3); FXL.burst(x, y, 10, { c: ['white', 'orange'], sp: 260, life: .35 }); for (let i = 0; i < 6; i++) FXL.put({ k: 'smoke', c: '#cfc6ba', x, y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 40, drag: 2, s: 6, life: .7, a: .7 }); return; }
      const n = { red: 34, yellow: 24, green: 16, white: 10 }[z]; FXL.flare(x, y, { red: 230, yellow: 160, green: 110, white: 76 }[z], cc, .45); FXL.ring(x, y, { red: 170, yellow: 120, green: 84, white: 56 }[z], cc, 9, .5); FXL.burst(x, y, n, { c: [cc, 'white'], sp: 170 + n * 9, life: .6, g: 220 }); FXL.burst(x, y, 7, { k: 'chip', c: ['#d8a878', '#8a5a36', '#f4e2c0'], sp: 170, lift: 60, g: 620, life: .8, s: 2.6 });
      if (z === 'red') { FXL.ring(x, y, 260, 'gold', 7, .75); FXL.burst(x, y, 14, { k: 'star', c: ['gold', 'red'], sp: 230, g: 60, life: 1, s: 11 }); } else if (z === 'yellow') FXL.burst(x, y, 8, { k: 'star', c: 'gold', sp: 170, g: 60, life: .8, s: 8 });
      for (let i = 0; i < th.pts / 10; i++) FS.orbs.push({ x, y, t: -i * .06, c: cc === 'white' ? 'ice' : cc, a: Math.random() * 90 - 45 }); };
    const fxEnd = win => { FS.end = 0; bill = billOf(win); toastT = 9; window.__dartsLast = { st: win ? 'won' : 'fail', map: MAP.id, why: failMsg, score }; if (win) { FXL.confetti(BC[0], 90, 70, 620); FXL.flare(BC[0], BC[1], 330, 'gold', .6); } };
    /* 과녁과 함께 커지는 것: 전구 · 빛살(배율 = 카메라 거리) */
    const fxBoard = dt => { FS.t += dt; FS.landT += dt; const zf = flat ? 1 : CAMZ / cam.position.z, H1 = FS.hit; if (H1) { H1.t += dt; if (H1.t > 1.1) FS.hit = null; }
      og.save(); og.translate(BC[0], BC[1]); og.scale(zf, zf);
      const win = FS.end >= 0 && result === 'win', lose = FS.end >= 0 && !win; if (win) FXL.rays(og, 0, 0, 420, 'gold', Math.min(.5, FS.end), FS.t * .35); else if (H1 && H1.z === 'red') FXL.rays(og, 0, 0, 360, 'gold', .7 * (1 - H1.t / 1.1), FS.t * .9);
      const last = left === 1 && !ended; for (let i = 0; i < NL; i++) { const an = i / NL * 6.2832 - 1.5708, x = Math.cos(an) * 142, y = Math.sin(an) * 142; og.drawImage(BULB, x - 8, y - 8, 16, 16); let c0 = 'gold', a = .3 + .25 * Math.sin(FS.t * 2 + i * 1.7);
        if (win) { c0 = ['gold', 'green', 'pink', 'blue'][(i + Math.floor(FS.t * 9)) % 4]; a = 1; } else if (lose) { c0 = 'red'; a = Math.max(0, .9 - FS.end * .7) * (Math.sin(FS.t * 40 + i) > 0 ? 1 : .2); } else if (H1) { const k = 1 - H1.t / 1.1; c0 = H1.z === 'miss' ? 'red' : ZCOL[H1.z]; a = H1.z === 'miss' ? k * (Math.floor(FS.t * 12) % 2) : Math.max(.2, k * ((i + Math.floor(FS.t * 22)) % 4 < 2 ? 1 : .35)); } else if (last) { c0 = 'red'; a = .3 + .6 * Math.pow(Math.max(0, Math.sin(FS.t * 5.2)), 3); } else if ((i + Math.floor(FS.t * 7)) % NL < 3) a = 1;
        og.globalCompositeOperation = 'lighter'; FXL.spr(og, 'glow', c0, x, y, 13, a); if (a > .7) FXL.spr(og, 'glow', 'white', x, y, 6, a); og.globalCompositeOperation = 'source-over'; }
      og.restore();
      if (last) { FXL.edge(og, '10,4,14', .62 + .1 * Math.sin(FS.t * 5.2)); FS.beat += dt; if (FS.beat > 1.2) { FS.beat = 0; tone(62, .09, 'sine', .07); tone(52, .1, 'sine', .06, .16); } } };
    const fxOver = dt => {
      for (const L of FS.trails) { L.t += dt; const n = L.p.length; og.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const q = L.p[i], a = (i + 1) / n * Math.max(0, 1 - L.t / .3); if (a > .02) FXL.spr(og, 'glow', L.c, q[0], q[1], 5 + q[2] * 15, a * .75); } og.globalCompositeOperation = 'source-over'; } FS.trails = FS.trails.filter(L => L.t < .3);
      for (let i = FS.orbs.length - 1; i >= 0; i--) { const o = FS.orbs[i]; o.t += dt; if (o.t < 0) continue; const u = Math.min(1, o.t / .42), e = u * u * (3 - 2 * u), tx = 58, ty = 44; og.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) { const v = Math.max(0, e - j * .035), w = Math.sin(v * 3.14); FXL.spr(og, 'glow', o.c, o.x + (tx - o.x) * v, o.y + (ty - o.y) * v + o.a * w, 14 - j * 1.6, .85 - j * .12); } og.globalCompositeOperation = 'source-over'; if (u >= 1) { FS.orbs.splice(i, 1); FXL.burst(172, 44, 6, { c: ['gold', 'white'], ang: 0, spread: 1, sp: 150, life: .4 }); } }
      if (FS.end >= 0) { FS.end += dt; const win = result === 'win', u = Math.min(1, FS.end / .4), by = -290 + (108 + 290) * (1 - Math.pow(1 - u, 3)) + (u >= 1 ? Math.sin(FS.t * 2) * 2 : 0); if (!win) FXL.edge(og, '40,6,10', Math.min(.75, FS.end)); og.save(); og.translate(728, by + 136); og.rotate(.035); og.fillStyle = 'rgba(0,0,0,.35)'; og.fillRect(-90, -126, 196, 266); og.drawImage(bill, -98, -136, 196, 272);
        if (FS.end > .75) { const k = Math.min(1, (FS.end - .75) / .12); og.globalAlpha = k; og.translate(28, -56); og.rotate(-.2); og.scale(1.7 - .7 * k, 1.7 - .7 * k); og.strokeStyle = win ? '#2a9a4a' : '#c8302a'; og.lineWidth = 4; og.fillStyle = 'rgba(255,255,255,.88)'; og.beginPath(); og.roundRect(-44, -17, 88, 34, 6); og.fill(); og.stroke(); FT_(og, win ? '결제 완료' : '외상 불가', 0, 1, 17, win ? '#2a9a4a' : '#c8302a', 'center'); } og.restore(); og.globalAlpha = 1; if (FS.end > .75 && !FS.stamped) { FS.stamped = true; play('impact'); tone(90, .1, 'sine', .08); FXL.ring(768, by + 112, 70, win ? 'green' : 'red', 5, .35); }
        if (win) { const m = Math.min(1, Math.max(0, (FS.end - .25) / .3)), gap = 210 * (1 - m * m) + (FS.end > .55 ? Math.sin(Math.min(1, (FS.end - .55) / .3) * 3.14) * 9 : 0); og.drawImage(MUG, 124 + gap * .5, 268, 92, 112); og.save(); og.translate(130 - gap * .5, 268); og.scale(-1, 1); og.drawImage(MUG, -8, 0, 92, 112); og.restore();
          if (FS.end > .55 && !FS.clink) { FS.clink = true; tone(2093, .25, 'sine', .05); tone(2637, .3, 'sine', .04, .03); FXL.ring(130, 292, 76, 'gold', 6, .45); FXL.flare(130, 292, 100, 'white', .3); FXL.burst(130, 284, 18, { k: 'ink', c: ['#fffdf4', '#ffe08a'], ang: -1.57, spread: .9, sp: 250, g: 560, life: .8, s: 4 }); FXL.pop('짠!', 130, 236, '#ffe28a', 32, { life: 1.4, rise: 12 }); }
          if (FS.end > FS.next && FS.end < 2) { FS.next += .34; FXL.firework(Math.random() < .5 ? 180 + Math.random() * 130 : 540 + Math.random() * 90, 60 + Math.random() * 60, ['gold', 'green', 'pink', 'blue'][Math.floor(Math.random() * 4)]); } } }
      FXL.step(dt); FXL.draw(og); };
    c.cleanup(() => FXL.clear());
    let toastT = 0; const say = (txt, kind, sub) => { toast.textContent = txt; if (sub) toast.append(h('small', null, sub)); toast.className = 'dw-toast show ' + (kind || ''); toastT = 1.3; };

    /* ---------- 소리(전용 합성 18종 + 환경음 4종 · 공통 음량 · 끝나면 정지) ---------- */
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(out()); s.start(); const L = { s, g }; loops.push(L); return L; } catch (e) { return null; } };
    const SFX = {
      start: () => { [523, 659, 784].forEach((f, i) => tone(f, .1, 'triangle', .04, i * .07)); },                        // 1 시작
      ready: () => { tone(1200, .03, 'square', .012); noise(.04, 'bandpass', 2600, .03, 3); },                          // 2 준비(다트 집기)
      throw: () => { noise(.2, 'bandpass', 900, .09, 1.2, 0, 2600); },                                                 // 3 투척
      fly: () => { noise(.22, 'highpass', 3200, .03, .7, .03); },                                                      // 4 비행
      hit10: () => { noise(.09, 'lowpass', 700, .16, 1); tone(150, .06, 'sine', .05); },                              // 5 일반 명중
      hit20: () => { noise(.1, 'lowpass', 800, .17, 1); tone(180, .07, 'sine', .06); tone(660, .06, 'triangle', .025, .04); },   // 6 중간 명중
      hit30: () => { noise(.1, 'lowpass', 900, .18, 1); tone(200, .07, 'sine', .06); [880, 1175].forEach((f, i) => tone(f, .1, 'triangle', .035, .04 + i * .06)); },  // 7 고득점 명중
      bull: () => { noise(.12, 'lowpass', 1000, .2, 1); tone(110, .2, 'sine', .08); [784, 988, 1175, 1568, 2093].forEach((f, i) => tone(f, .16, 'triangle', .045, .05 + i * .06)); },  // 8 불스아이
      vibe: () => { tone(96, .25, 'sine', .04); tone(102, .25, 'sine', .03); },                                       // 9 과녁 진동
      impact: () => { noise(.06, 'bandpass', 1800, .07, 2); },                                                         // 10 충격
      miss: () => { tone(1850, .08, 'square', .03); tone(2460, .1, 'sine', .03, .02); noise(.08, 'bandpass', 3000, .05, 4); },  // 11 빗나감(튕김)
      fall: () => { noise(.12, 'lowpass', 500, .1, 1, .35); tone(220, .05, 'sine', .03, .35); },                        // 12 낙하
      count: n => { for (let i = 0; i < Math.min(5, n / 10); i++) tone(900 + i * 120, .03, 'square', .015, i * .045); },   // 13 점수 증가
      lastDart: () => { tone(740, .09, 'square', .03); tone(740, .09, 'square', .03, .16); },                          // 14 1발 경고
      near: () => { [659, 880].forEach((f, i) => tone(f, .12, 'triangle', .035, i * .08)); },                         // 15 목표 임박
      success: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .18, 'triangle', .05, i * .08)); },        // 16 성공
      fail: () => { tone(392, .2, 'sawtooth', .035); tone(330, .22, 'sawtooth', .03, .18); tone(262, .32, 'sawtooth', .03, .38); },   // 17 실패
      done: () => { [523, 659, 784].forEach(f => tone(f, .5, 'sine', .02, .5)); }                                     // 18 완료
    };
    const play = (n, a) => { snd[n] = (snd[n] || 0) + 1; SFX[n](a); };
    const amb = { lounge: loop('lowpass', 380, .5, .006), ac: loop('lowpass', 170, .7, .009) };
    if (MAP.id === 'C' || MAP.id === 'E') amb.city = loop('bandpass', 640, .4, .004);
    c.cleanup(() => { loops.forEach(L => { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); } catch (e) {} }); loops.length = 0; });
    let tickAt = 1;

    /* ---------- 상태 ---------- */
    let shF = 0, state = 'ready', ended = false, result = null, score = 0, shown = 0, left = 3, tau = 0, gt = 0, readyAt = .45, aimNow = aim.to(0), shrink = 0, redFlash = 0, wasZone = '', cbN = 0, failMsg = '';
    const thrown = [], stuck = [], flights = [], parts = [], pops = [];
    const finish = kind => { if (cbN) return; cbN++; if (kind === 'win') c.win(); else c.fail(failMsg); };

    /* 다트 3D: 손에 든 다트(오른쪽 아래) → 던지면 그 자리에서 날아감 */
    const HOLD = { x: .62, y: -.6, z: 5.3 };
    let held = null;
    const newHeld = () => { if (flat) { held = { flat: true, rise: 0 }; return; } const d = A.dart(Q, LOOK); d.g.position.set(HOLD.x, HOLD.y - .5, HOLD.z); scene.add(d.g); held = Object.assign(d, { rise: 0 }); };
    newHeld(); seeA('READY'); if (api.board) api.board.goal = goal;
    const zoneMesh = {};
    if (!flat) for (const [n, r0, r1] of [['red', 0, 5], ['yellow', 5, 14], ['green', 14, 26], ['white', 26, 38]]) { const m = new T.Mesh(new T.RingGeometry(r0 * A.S, r1 * A.S, 96, 1), new T.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); m.position.z = .007; B.g.add(m); zoneMesh[n] = m; }
    let glint = null; if (!flat) { glint = K3.glow(0xffffff, .22, .5); scene.add(glint); }

    /* ---------- 던지기: 입력 → 좌표 기록 → 점수 계산 → 잔여 차감 → 비행 → 확정 좌표 도달 → 점수 표시 → 성공 확인 → 다음 준비 ---------- */
    const fire = src => {
      if (state !== 'aim' || ended || left <= 0) return false;
      const p = aimNow.slice(), d = Math.hypot(p[0], p[1]), pts = D.scoreOf(d), zone = D.zoneOf(d);
      const th = { n: thrown.length + 1, x: p[0], y: p[1], d, pts, zone, t: c.elapsed(), tau: aim.tau(), src, pat: aim.pat(), order: ['입력', '좌표 기록'] };
      score += pts; th.order.push('점수 계산'); left--; th.order.push('잔여 차감'); thrown.push(th);
      icons[2 - left].classList.add('used'); envSeen.add('잔여 변화');
      if (score >= goal || left === 0) { ended = true; result = score >= goal ? 'win' : 'fail'; c.pause(true); }   // 결과가 정해지면 공통 시계 멈춤(비행 중 시간 초과로 뒤집히지 않게)
      else { const ch = D.choose(cr, thrown.length, score, goal); aim.setPat(ch.pat, ch.tight); ai.push(Object.assign({ dart: thrown.length + 1 }, ch)); }
      state = 'throw'; shrink = 1; th.order.push('비행'); btn.disabled = true;
      { const [hx, hy] = [610, 500]; FXL.burst(hx, hy, 12, { c: ['white', 'ice'], ang: Math.atan2(H / 2 - hy, W / 2 - hx), spread: .5, sp: 420, g: 0, life: .3 }); const [ax, ay] = proj(p[0], p[1]); FXL.ring(ax, ay, 30, 'white', 3, .25); }
      play('throw'); play('fly'); seeA('THROW_START'); seeA('FLYING'); seeA('FLIGHT_ROTATION');
      const F = D.flightOf(p[0], p[1]); th.flight = F;
      const [X, Y] = world(p[0], p[1]);
      if (flat) flights.push({ th, t: 0, F, from: [W * .72, H * .95], to: proj(p[0], p[1]) });
      else { const g = held; held = null; flights.push({ th, t: 0, F, g, from: g.g.position.clone(), to: new T.Vector3(X, Y, 0) }); }
      return true;
    };
    const land = f => {
      const th = f.th; th.order.push('확정 좌표 도달'); state = 'resolve';
      const [sx, sy] = proj(th.x, th.y), hitOk = th.d <= D.BOARD; if (f.sp) FS.trails.push({ p: f.sp, t: 0, c: ZCOL[th.zone] || 'white' }); fxHit(th, sx, sy);
      if (hitOk) {
        seeA({ white: 'OUTER_HIT', green: 'GREEN_HIT', yellow: 'GOLD_HIT', red: 'BULLSEYE' }[th.zone]);
        play({ white: 'hit10', green: 'hit20', yellow: 'hit30', red: 'bull' }[th.zone]); play('impact'); play('vibe');
        if (!flat) { /* 꼬리 방향: 아래·앞쪽(겹치면 표시만 살짝 다르게 — 촉 좌표는 그대로) */
          let ox = (Math.sin(th.n * 2.3 + seed) * .16); for (const s of stuck) if (Math.hypot(s.th.x - th.x, s.th.y - th.y) < 3.5) ox += (th.x >= s.th.x ? .32 : -.32);
          const dir = new T.Vector3(ox, -.34, 1).normalize(); f.g.g.position.copy(f.to); f.g.g.lookAt(f.to.clone().add(dir)); f.g.spin.rotation.z = th.n * .7;
          stuck.push({ th, g: f.g, dir, t0: gt }); }
        else stuck.push({ th, t0: gt });
        bvib = .35; seeA('BOARD_VIBRATION'); seeA('DART_WOBBLE'); envSeen.add('과녁 진동'); envSeen.add('다트 꼬리 진동');
        if (zoneMesh[th.zone]) { zoneMesh[th.zone].userData.t = .7; } zoneHl = { z: th.zone, t: .7 }; envSeen.add('구간 강조');
        const n = th.zone === 'red' ? 46 : th.zone === 'yellow' ? 22 : 10;
        for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * (th.zone === 'red' ? 170 : 90); parts.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: .5 + Math.random() * .5, t: 0, col: th.zone === 'red' || th.zone === 'yellow' ? (Math.random() < .5 ? '#F2BB66' : '#fff3c8') : 'rgba(240,226,200,.8)', star: th.zone === 'red' && i % 4 === 0, s: th.zone === 'red' ? 2.6 : 1.8 }); }
        if (th.zone === 'red' || th.zone === 'yellow') envSeen.add('골드 입자');
      } else {
        seeA('MISS'); seeA('FALL'); play('miss'); play('fall');
        if (!flat) { const g = f.g; falling.push({ g, v: new T.Vector3((th.x > 0 ? 1 : -1) * (.4 + Math.random() * .5), 1.2, 1.8), w: new T.Vector3(6 + Math.random() * 4, 3, 2), t: 0 }); }
        for (let i = 0; i < 8; i++) { const a = Math.random() * 6.283; parts.push({ x: sx, y: sy, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60, life: .35, t: 0, col: '#d8d2c8', s: 1.5 }); }
      }
      th.order.push('점수 표시'); shown += th.pts; if (api.board) { api.board.score = shown; api.board.left = left; api.board.goal = goal; api.board.flash = .8; } scB.parentNode.classList.remove('bump'); void scB.offsetWidth; scB.parentNode.classList.add('bump'); if (th.pts) play('count', th.pts);
      pops.push({ x: sx, y: sy, t: 0, txt: th.zone === 'red' ? 'BULLSEYE! +50' : hitOk ? '+' + th.pts : 'MISS', col: th.zone === 'red' ? '#FFD86B' : th.zone === 'yellow' ? '#F7C877' : th.zone === 'green' ? '#7fe0a8' : hitOk ? '#ffffff' : '#c9c2b8', big: th.zone === 'red' }); seeA('SCORE_POPUP'); envSeen.add('점수 팝업');
      const chip = h('span', { class: 'z' + th.pts }, th.pts ? '+' + th.pts : '0'); recent.append(chip); while (recent.children.length > 3) recent.firstChild.remove();
      th.order.push('성공 확인');
      if (result === 'win') { state = 'success'; seeA('SUCCESS'); envSeen.add('성공 조명'); flash.className = 'dw-flash ok'; play('success'); play('done'); say('2차는 지부장님이 쏘십니다!', 'good', `${score}점 · 목표 ${goal}점 달성`); fxEnd(true);
        for (let i = 0; i < 90; i++) parts.push({ x: W / 2 + (Math.random() - .5) * 300, y: -10, vx: (Math.random() - .5) * 120, vy: 60 + Math.random() * 120, life: 1.6, t: 0, col: ['#F2BB66', '#B8402F', '#3D755D', '#fff', '#7A4FB5'][i % 5], s: 3, conf: true });
        c.after(2700, () => finish('win')); }
      else if (result === 'fail') { state = 'failure'; seeA('FAILURE'); envSeen.add('실패 경고'); flash.className = 'dw-flash bad'; play('fail'); failMsg = `${score}점으로 끝났습니다.\n${goal}점에 ${goal - score}점 모자랍니다.`; say(`${score}점 · ${goal - score}점 모자람`, 'bad', '이번 2차는 제가 냅니다…'); fxEnd(false); c.after(2700, () => finish('fail')); }
      else { state = 'next'; readyAt = gt + D.READY; th.order.push('다음 준비'); if (left === 1) { play('lastDart'); say('마지막 한 발!', '', `${goal - score}점 더 필요`); } else if (goal - score <= 30) play('near'); }
    };
    const falling = []; let bvib = 0, zoneHl = null;

    /* ---------- 입력(클릭 · 탭 · 스페이스/엔터 · 투척 버튼 — 한 번 누르면 한 발) ---------- */
    c.on(root, 'pointerdown', e => { if (e.target.closest && e.target.closest('.dw-bar,.dw-chip')) return; e.preventDefault(); fire(e.pointerType === 'touch' ? 'touch' : 'pointer'); });
    c.on(btn, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); btn.classList.add('on'); fire('button'); });
    c.on(window, 'pointerup', () => btn.classList.remove('on')); c.on(window, 'pointercancel', () => btn.classList.remove('on'));
    c.on(window, 'keydown', e => { if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'NumpadEnter') return; e.preventDefault(); if (e.repeat) return; fire('key'); });
    play('start');

    /* ---------- 2D 그림(WebGL 없을 때) ---------- */
    const drawFlat = () => {
      const x = fg, col = { A: '#3b2559', B: '#4a2e1c', C: '#cfc9bf', D: '#e2e6ec', E: '#18213f' }[MAP.id];
      x.fillStyle = col; x.fillRect(0, 0, W, H); x.fillStyle = '#8a5a36'; x.fillRect(W / 2 - 150, H / 2 - 150, 300, 300); x.fillStyle = '#1c1614'; x.beginPath(); x.arc(W / 2, H / 2, 44 * PXU, 0, 7); x.fill();
      for (const [u, cc] of [[38, '#F6F0E2'], [26, '#3D755D'], [14, '#F2BB66'], [5, '#B8402F']]) { x.fillStyle = cc; x.beginPath(); x.arc(W / 2, H / 2, u * PXU, 0, 7); x.fill(); }
      for (const s of stuck) { const [px, py] = proj(s.th.x, s.th.y); x.strokeStyle = '#2a2a2e'; x.lineWidth = 3; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 6, py + 20); x.stroke(); x.fillStyle = LOOK.fl[0]; x.fillRect(px + 3, py + 18, 8, 10); }
      for (const f of flights) { const u = Math.min(1, f.t / f.F), px = f.from[0] + (f.to[0] - f.from[0]) * u, py = f.from[1] + (f.to[1] - f.from[1]) * u - Math.sin(Math.PI * u) * 40, s = 1.8 - u; x.strokeStyle = '#2a2a2e'; x.lineWidth = 3 * s; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 10 * s, py + 30 * s); x.stroke(); x.fillStyle = LOOK.fl[0]; x.fillRect(px + 6 * s, py + 26 * s, 10 * s, 12 * s); }
    };

    /* ---------- 조준점(흰 십자 + 빨간 점 + 은은한 빛 + 어두운 외곽선) ---------- */
    const drawReticle = (x, y, zone) => {
      const s = 1 - shrink * .32, g = og, gold = zone === 'yellow', red = zone === 'red';
      const rg = g.createRadialGradient(x, y, 0, x, y, 26 * s); rg.addColorStop(0, gold || red ? 'rgba(255,226,150,.38)' : 'rgba(255,255,255,.28)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 26 * s, 0, 7); g.fill();
      const arms = (w, colr) => { g.strokeStyle = colr; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(x + dx * 6 * s, y + dy * 6 * s); g.lineTo(x + dx * 17 * s, y + dy * 17 * s); } g.stroke(); g.beginPath(); g.arc(x, y, 10.5 * s, 0, 7); g.stroke(); };
      arms(4.6, 'rgba(24,14,8,.78)'); arms(2, gold ? '#FFE3A0' : '#ffffff');
      if (red || redFlash > 0) { g.strokeStyle = `rgba(255,90,70,${(.5 + redFlash).toFixed(2)})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, (14 + redFlash * 10) * s, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(24,14,8,.85)'; g.beginPath(); g.arc(x, y, 3.8, 0, 7); g.fill(); g.fillStyle = '#ff3b2a'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill();
    };

    /* ---------- 테스트 훅 ---------- */
    const advise = () => { const g = aim.clone(); let t = 0, prev = 1e9, dec = false; for (let i = 0; i < 2400; i++) { t += 1 / 240; const p = g.to(aim.tau() + t * K), d = Math.hypot(p[0], p[1]); if (d < prev) dec = true; else { if (dec && prev <= 6) return { wait: (t - 1 / 240) / (c.speed || 1), d: prev }; dec = false; } prev = d; } return null; };
    const findZone = zn => { const g = aim.clone(); let t = 0, run = 0; for (let i = 0; i < 2400; i++) { t += 1 / 240; const p = g.to(aim.tau() + t * K), z = D.zoneOf(Math.hypot(p[0], p[1])); if (z === zn) run++; else { if (run >= 14) return (t - run / 2 / 240) / (c.speed || 1); run = 0; } } return null; };
    if (TST && window.__toegun) {
      const T_ = window.__toegun.darts = {
        st: () => ({ st: FS.end >= 0 ? (result === 'win' ? 'won' : 'fail') : 'play', t: gt, endT: Math.max(0, FS.end), ready: true, map: MAP.id, score, left, state }),
        info: () => ({ map: MAP.id, mapName: MAP.name, dart: LOOK.name, li: LI, state, score, shown, goal, left, ended, result, cb: cbN, flat, seed,
          throws: thrown.map(t => ({ n: t.n, x: t.x, y: t.y, d: t.d, pts: t.pts, zone: t.zone, src: t.src, order: t.order.slice(), flight: t.flight, pat: t.pat })),
          aim: aimNow.slice(), zone: D.zoneOf(Math.hypot(aimNow[0], aimNow[1])), pat: aim.pat(), patName: D.PAT[aim.pat()], patBase: aim.patBase(), cycle: aim.cycle(), ai: ai.slice(), tau: aim.tau(), speed: c.speed, limit: c.limit, elapsed: c.elapsed(),
          env: [...envSeen], anims: [...animSeen], snd: { ...snd }, used: SC ? [...SC.used] : [], stuck: stuck.length, falling: falling.length }),
        advise, findZone, proj,
        project3d: (x, y) => { if (flat) return proj(x, y); const [X, Y] = world(x, y), v = new T.Vector3(X, Y, 0).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; },
        holdTip: () => { if (flat || !held) return null; const v = held.g.position.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
      };
      c.cleanup(() => { const cv = window.__dartsCov = window.__dartsCov || { env: [], anims: [], snd: {}, used: [], maps: [], darts: [], pats: [], cbs: [] };
        for (const [a, b] of [[cv.env, envSeen], [cv.anims, animSeen], [cv.used, SC ? SC.used : []]]) for (const v of b) if (!a.includes(v)) a.push(v);
        for (const n in snd) cv.snd[n] = (cv.snd[n] || 0) + snd[n]; if (!cv.maps.includes(MAP.id)) cv.maps.push(MAP.id); if (!cv.darts.includes(LI)) cv.darts.push(LI); cv.cbs.push(cbN);
        for (const cy of aim.cycles()) if (cy.pat !== null && !cv.pats.includes(cy.pat)) cv.pats.push(cy.pat);
        if (window.__toegun && window.__toegun.darts === T_) delete window.__toegun.darts; });
    }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      gt += dt;
      if (!ended || flights.length) { tau += dt * K; aimNow = aim.to(tau); }
      const aimD = Math.hypot(aimNow[0], aimNow[1]), zone = D.zoneOf(aimD);
      if (zone === 'red' && wasZone !== 'red') redFlash = .5; wasZone = zone; redFlash = Math.max(0, redFlash - dt * 2); shrink = Math.max(0, shrink - dt * 4);
      if (state === 'ready' && gt >= readyAt) { state = 'aim'; btn.disabled = false; seeA('AIMING'); }
      if (state === 'next' && gt >= readyAt) { state = 'aim'; btn.disabled = false; newHeld(); play('ready'); seeA('READY'); seeA('AIMING'); }
      toastT -= dt; if (toastT <= 0 && toast.classList.contains('show')) toast.classList.remove('show');
      /* HUD */
      scB.innerHTML = `${shown} <small>/ ${goal}</small>`;
      leftEl.innerHTML = '남은 다트 ' + [0, 1, 2].map(i => `<i class="${i < left ? '' : 'off'}"></i>`).join('');
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000); tEl.textContent = rem.toFixed(1) + '초'; tEl.className = rem < 4 && !ended ? 'warn' : '';
      stEl.textContent = `투척 ${Math.min(3, thrown.length + (state === 'aim' ? 1 : 0))} / 3 · ${MAP.name}`;
      if (!ended && rem < tickAt && rem > 0) { tickAt = Math.floor(rem); if (rem < 3) tone(1400, .03, 'square', .015); }
      /* 3D 갱신 */
      if (!flat) {
        const t = gt;
        /* 맞는 순간 카메라가 살짝 다가갔다 돌아옴(다음 조준 전에 끝남) · 끝나면 천천히 다가감 */
        FS.punch = Math.max(0, FS.punch - dt * 6); FS.zoom += ((FS.end >= 0 ? (result === 'win' ? 1 : .5) : 0) - FS.zoom) * Math.min(1, dt * 2.2); cam.position.z = CAMZ - Math.sin(Math.min(1, FS.punch) * 3.1416) * .22 - FS.zoom * .7;
        for (const a of SC.anims) a.f(t, dt);
        if (held) { held.rise = Math.min(1, held.rise + dt * 5); const [X, Y] = world(aimNow[0], aimNow[1]), y = HOLD.y - (1 - held.rise) * .5 + Math.sin(t * 2.2) * .008;
          held.g.position.set(HOLD.x, y, HOLD.z); const dir = new T.Vector3(HOLD.x - X, y - Y, HOLD.z).normalize(); held.g.lookAt(held.g.position.clone().add(dir)); held.spin.rotation.z = Math.sin(t * 1.3) * .2; }
        for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t += dt; const u = Math.min(1, f.t / f.F), e = 1 - Math.pow(1 - u, 1.25), pb = u < .14 ? Math.sin(u / .14 * Math.PI) * .12 : 0;
          const p = f.from.clone().lerp(f.to, e); p.y += Math.sin(Math.PI * e) * .3; p.z += pb;
          const u2 = Math.min(1, u + .02), e2 = 1 - Math.pow(1 - u2, 1.25), p2 = f.from.clone().lerp(f.to, e2); p2.y += Math.sin(Math.PI * e2) * .3;
          const vel = p2.sub(p); if (u >= 1 || vel.lengthSq() < 1e-10) vel.copy(f.to).sub(f.from);
          { const sv = p.clone().project(cam); (f.sp || (f.sp = [])).push([(sv.x + 1) / 2 * W, (1 - sv.y) / 2 * H, 1 - e]); }
          f.g.g.position.copy(p); f.g.g.lookAt(p.clone().sub(vel.normalize())); f.g.spin.rotation.z += dt * 30;
          if (u >= 1) { flights.splice(i, 1); land(f); } }
        for (const s of stuck) { const a = gt - s.t0, w = a < 1.2 ? Math.sin(a * 38) * Math.exp(-a * 4) * .05 : 0; const dir = s.dir.clone(); dir.x += w; dir.y += w * .6; s.g.g.lookAt(s.g.g.position.clone().add(dir)); }
        for (let i = falling.length - 1; i >= 0; i--) { const f = falling[i]; f.t += dt; f.v.y -= 9.8 * dt; f.g.g.position.addScaledVector(f.v, dt); f.g.g.rotation.x += f.w.x * dt; f.g.g.rotation.y += f.w.y * dt; if (f.t > 1.4) { scene.remove(f.g.g); falling.splice(i, 1); } }
        bvib = Math.max(0, bvib - dt); B.g.position.z = bvib > 0 ? Math.sin(gt * 70) * .006 * (bvib / .35) : 0;
        for (const n in zoneMesh) { const m = zoneMesh[n]; m.userData.t = Math.max(0, (m.userData.t || 0) - dt); m.material.opacity = m.userData.t > 0 ? m.userData.t / .7 * .42 * (.75 + .25 * Math.sin(gt * 20)) : 0; }
        const ga = gt * .35; glint.position.set(Math.cos(ga) * 1.04, Math.sin(ga) * 1.04, .06); glint.material.opacity = .22 + Math.sin(gt * 1.7) * .12; envSeen.add('반사광');
        if (bvib > 0 && !SC._sh) { SC._sh = true; }
        /* 그림자 지도는 움직이는 다트가 있을 때만 매 프레임, 평소엔 8프레임마다(내장 그래픽 부담 절반 이하) */
        shF++; if (k.R.shadowMap.autoUpdate) k.R.shadowMap.autoUpdate = false;
        if (shF < 4 || shF % 8 === 0 || (TST && TST.shAll) || flights.length || falling.length || bvib > 0 || stuck.some(s => gt - s.t0 < 1.3)) k.R.shadowMap.needsUpdate = true;
        k.render();
      } else {
        for (let i = flights.length - 1; i >= 0; i--) { const f = flights[i]; f.t += dt; if (f.t >= f.F) { flights.splice(i, 1); land(f); } }
        drawFlat();
      }
      /* 오버레이: 구간 강조(2D 판) · 조준점 · 입자 · 점수 팝업 */
      og.clearRect(0, 0, W, H); fxBoard(dt); for (const f of flights) if (f.sp && f.sp.length) { og.globalCompositeOperation = 'lighter'; const n = f.sp.length; f.sp.forEach((q, i) => FXL.spr(og, 'glow', 'white', q[0], q[1], 4 + q[2] * 15, (i + 1) / n * .7)); og.globalCompositeOperation = 'source-over'; }
      if (flat && zoneHl && zoneHl.t > 0) { zoneHl.t -= dt; const r = { red: [0, 5], yellow: [5, 14], green: [14, 26], white: [26, 38] }[zoneHl.z]; og.fillStyle = `rgba(255,242,192,${(zoneHl.t * .5).toFixed(2)})`; og.beginPath(); og.arc(W / 2, H / 2, r[1] * PXU, 0, 7); og.arc(W / 2, H / 2, r[0] * PXU, 0, 7, true); og.fill(); }
      fxOver(dt);
      if (!ended && left > 0) { const [x, y] = proj(aimNow[0], aimNow[1]); drawReticle(x, y, zone); }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.conf ? 40 : 160) * dt; const a = 1 - p.t / p.life; og.globalAlpha = a; og.fillStyle = p.col;
        if (p.star) { og.save(); og.translate(p.x, p.y); og.rotate(p.t * 6); og.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 2 : 5, an = j * Math.PI / 5; og.lineTo(Math.cos(an) * r, Math.sin(an) * r); } og.fill(); og.restore(); } else og.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.conf ? p.s * 1.6 : p.s); }
      og.globalAlpha = 1;
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > 1.1) { pops.splice(i, 1); continue; } const a = p.t < .8 ? 1 : 1 - (p.t - .8) / .3, y = p.y - 26 - p.t * 30, sc_ = p.t < .12 ? .6 + p.t / .12 * .5 : 1.1 - Math.min(.1, (p.t - .12));
        og.save(); og.translate(p.x, y); og.scale(sc_, sc_); og.globalAlpha = a; og.font = `900 ${p.big ? 26 : 22}px "IBM Plex Sans KR", sans-serif`; og.textAlign = 'center'; og.lineWidth = 5; og.strokeStyle = 'rgba(24,14,8,.9)'; og.strokeText(p.txt, 0, 0); og.fillStyle = p.col; og.fillText(p.txt, 0, 0); og.restore(); }
      og.globalAlpha = 1;
    });
  } });
