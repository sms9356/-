add({ id: 'spot', name: '지력상사 인물 찾기', cmd: SPOT.SPOT_TEXT.cmd, hint: SPOT.SPOT_TEXT.hint, boss: SPOT.SPOT_TEXT.boss, time: SPOT.SPOT_CONFIG.TIME_LIMIT, need: 16, lv: 2, icon: '🔍',
  setup(root, c) {
    /* v5.6 remaster: Blender로 만든 지력상사 공간 8종(도트로 줄여 2배 확대) 위를 48×72 도트 인물들이 걸어 다닌다.
       인상착의 카드의 단서를 모두 가진 사람은 이번 라운드에 딱 한 명(spot_data.js가 만들 때 확인). 그 사람을 눌러 찾는다.
       지부장 = 공식 캐릭터 01 지피티(프로젝트 STAFF 표). 지부장 찾기 · 직원 찾기가 한 판에 섞인다. */
    if (!document.getElementById('sp-css')) document.head.append(h('style', { id: 'sp-css' }, SPOT_CSS));
    const S = SPOT, C = S.SPOT_CONFIG, TX = S.SPOT_TEXT, PT = SPOT_PAINT, W = 852, H = 548, FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    const AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1), relax = !!c.relax, T = window.__spotTest || null;
    const rng = S.spotRng(T && T.seed ? T.seed : (Math.random() * 4294967295) >>> 0);
    const ALLOW = relax ? C.RELAXED_ALLOWED_MISTAKES : C.NORMAL_ALLOWED_MISTAKES, SPEED = (relax ? C.RELAXED_MOVE_SPEED : C.NORMAL_MOVE_SPEED) * S.SPOT_LOGIC;
    const touchUI = !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || (T && T.touch));
    root.classList.add('sp-root');
    const stage = h('div', { class: 'sp-stage' }), cv = h('canvas', { class: 'sp-cv', width: W * 2, height: H * 2 }); stage.append(cv); root.append(stage);
    const G1 = cv.getContext('2d'), lens = document.createElement('canvas'); lens.width = 240; lens.height = 240; const lg = lens.getContext('2d'); let g = G1;
    { const o = document.getElementById('sp-fx'); if (o) o.remove(); } const cssEl = h('style', { id: 'sp-fx' }, `
.work.low:has(.sp-stage){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.sp-stage) #lowfx{animation:none;opacity:.28}.work.low:has(.sp-fin){box-shadow:none}.work.low:has(.sp-fin) #lowfx{display:none}`); document.head.append(cssEl);
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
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
    const clamp01 = v => Math.max(0, Math.min(1, v)), rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const txt = (s, x, y, sz, col, al = 'center', st = null, sw = 0, wt = 'bold', maxW = 0) => { g.font = `${wt} ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 9 && g.measureText(s).width > maxW) { k -= .5; g.font = `${wt} ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; if (st) { g.lineJoin = 'round'; g.strokeStyle = st; g.lineWidth = sw; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rnd = (a, b) => a + rng() * (b - a), pick = a => a[Math.floor(rng() * a.length)];
    /* ---------- v12.7 그림 도구: 구운 조각 · 층(값이 바뀔 때만 다시 그림) · 본문 글꼴. 효과의 무작위는 출제 난수(rng)를 쓰지 않음 ---------- */
    const mk = FXL.mk, BF = '"IBM Plex Sans KR","Noto Sans KR","Malgun Gothic",sans-serif', MR = (a, b) => a + Math.random() * (b - a), ease = v => { v = clamp01(v); return 1 - (1 - v) ** 3; }, back = v => { v = clamp01(v) - 1; return 1 + v * v * (2.7 * v + 1.7); };
    const LG = (q, x0, y0, x1, y1, ...st) => { const v = q.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? v.addColorStop(s[0], s[1]) : v.addColorStop(i / (st.length - 1), s)); return v; };
    const wrapW = (s, sz, maxW, wt) => { g.font = `${wt || 700} ${sz}px ${BF}`; const L = []; let line = ''; for (const w of String(s).split(' ')) { const n = line ? line + ' ' + w : w; if (line && g.measureText(n).width > maxW) { L.push(line); line = w; } else line = n; } L.push(line); return L; };
    const btx = (s, x, y, sz, col, al, wt, maxW) => { let k = sz; g.font = `${wt || 700} ${k}px ${BF}`; if (maxW) while (k > 10.5 && g.measureText(s).width > maxW) { k -= .5; g.font = `${wt || 700} ${k}px ${BF}`; } g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const layers = {}; let fontGen = 0; if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { fontGen++; });
    const layer = (id, w, hh, key, fn) => { let L = layers[id]; if (!L) L = layers[id] = { c: mk(w, hh)[0], key: null }; key = key + '|' + fontGen; if (L.key !== key) { L.key = key; const q = L.c.getContext('2d'), o = g; q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, w, hh); q.globalAlpha = 1; g = q; try { fn(q); } finally { g = o; } } return L.c; };
    const SOFT = {}, soft = rgb => SOFT[rgb] || (SOFT[rgb] = (() => { const [k, q] = mk(64, 64, 1), v = q.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, `rgba(${rgb},1)`); v.addColorStop(.35, `rgba(${rgb},.42)`); v.addColorStop(.7, `rgba(${rgb},.1)`); v.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = v; q.fillRect(0, 0, 64, 64); return k; })());
    const glowAt = (rgb, x, y, rx, ry, a) => { if (a <= .004) return; g.globalAlpha = Math.min(1, a); g.drawImage(soft(rgb), x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = 1; };
    /* 위에서 내려오는 조명(사다리꼴 빛): 가장자리는 겹쳐서 부드럽게, 아래는 서서히 사라짐 */
    const BEAM = {}, beamOf = rgb => BEAM[rgb] || (BEAM[rgb] = (() => { const [k, q] = mk(160, 320, 1); q.fillStyle = LG(q, 0, 0, 0, 320, `rgba(${rgb},.12)`, [.7, `rgba(${rgb},.055)`], `rgba(${rgb},.035)`); for (let i = 0; i < 11; i++) { const a = 16 * (1 - i / 12), b = 76 * (1 - i / 12); q.beginPath(); q.moveTo(80 - a, 0); q.lineTo(80 + a, 0); q.lineTo(80 + b, 296); q.ellipse(80, 296, b, b * .3, 0, 0, Math.PI); q.closePath(); q.fill(); } return k; })());
    /* 발밑에서 도는 바람 · 불꽃 · 금빛 결(호 세 가닥) */
    const SWIRL = {}, swirlOf = rgb => SWIRL[rgb] || (SWIRL[rgb] = (() => { const [k, q] = mk(120, 120); q.translate(60, 60); q.lineCap = 'round'; for (let i = 0; i < 3; i++) for (let j = 0; j < 16; j++) { const a = i * 2.094 + j * .1; q.strokeStyle = `rgba(${rgb},${(j / 16) ** 1.6 * .9})`; q.lineWidth = 1 + j * .3; q.beginPath(); q.arc(0, 0, 40 + i * 6, a, a + .13); q.stroke(); } return k; })());
    const [markC] = (() => { const [k, q] = mk(20, 30); q.lineJoin = 'round'; q.beginPath(); q.moveTo(5.5, 3); q.lineTo(14.5, 3); q.lineTo(12.4, 18); q.lineTo(7.6, 18); q.closePath(); q.moveTo(13, 24); q.arc(10, 24, 3, 0, 6.3); q.strokeStyle = '#2a1a14'; q.lineWidth = 5; q.stroke(); q.fillStyle = LG(q, 0, 2, 0, 28, '#fff3a8', '#ffb52a'); q.fill(); return [k]; })();
    const FIMG = {}; for (const f of ['idle', 'smug', 'shock', 'sus', 'angry', 'down']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FIMG[f] = im; }
    /* 지부장 네모 액자(그림 아래쪽은 액자 틀이 가림) */
    const bossFrame = (f, x, y, s) => { g.fillStyle = 'rgba(0,0,0,.35)'; rr(x - 4, y - 1, s + 14, s + 14, 8); g.fill(); g.fillStyle = LG(g, x, y - 7, x, y + s + 7, '#f6d886', '#b98330', '#7a4c16'); rr(x - 7, y - 7, s + 14, s + 14, 7); g.fill(); g.strokeStyle = '#3a220c'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = LG(g, 0, y, 0, y + s, '#dcebf6', '#8fb0cc'); g.fillRect(x, y, s, s); const im = FIMG[f]; if (im && im.complete && im.naturalWidth) { g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); g.imageSmoothingEnabled = true; g.drawImage(im, x - s * .05, y - s * .02, s * 1.1, s * 1.1); g.restore(); } g.strokeStyle = 'rgba(40,20,8,.75)'; g.lineWidth = 1.4; g.strokeRect(x, y, s, s); };
    /* 도장: 두 줄 테 · 살짝 바랜 붉은 잉크 */
    const STAMP = {}, stampOf = (s, w, hh, px, col) => STAMP[s] || (STAMP[s] = (() => { const [k, q] = mk(w, hh); q.fillStyle = 'rgba(255,250,240,.9)'; q.beginPath(); q.roundRect(2, 2, w - 4, hh - 4, 8); q.fill(); q.strokeStyle = col; q.lineWidth = 3.4; q.beginPath(); q.roundRect(4, 4, w - 8, hh - 8, 7); q.stroke(); q.lineWidth = 1.3; q.beginPath(); q.roundRect(9, 9, w - 18, hh - 18, 4); q.stroke(); q.fillStyle = col; q.font = `800 ${px}px ${BF}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, w / 2, hh / 2 + 1); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < w * hh / 90; i++) { q.globalAlpha = Math.random() * .45; q.beginPath(); q.arc(Math.random() * w, Math.random() * hh, Math.random() * 1.1, 0, 6.3); q.fill(); } return { c: k, w, h: hh }; })());
    const drawStamp = (S0, x, y, rot, k) => { if (k <= 0) return; const z = 1 + (1 - clamp01(k)) * 1.6; g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); g.globalAlpha = clamp01(k * 1.6); g.drawImage(S0.c, -S0.w / 2, -S0.h / 2, S0.w, S0.h); g.restore(); };

    /* ---------- 소리(전용 합성 18종 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const SND = {
      start: () => { [523, 659, 784].forEach((f, i) => tone(f, .09, 'triangle', .035, i * .07)); },                                     // 1 라운드 시작
      card: () => { noise(.12, 'bandpass', 2400, .05, 1.4); tone(880, .04, 'triangle', .015, .05); },                                  // 2 인상착의 카드 넘김
      hover: () => { if (gate('hov', 90)) tone(1500, .012, 'triangle', .006); },                                                       // 3 사람 위에 올림
      hint: () => { tone(1046, .08, 'sine', .035); tone(1318, .1, 'sine', .03, .08); },                                                // 4 추가 단서
      zone: () => { tone(740, .07, 'triangle', .03); tone(988, .09, 'triangle', .03, .09); noise(.08, 'highpass', 4000, .015, 1, .05); }, // 5 위치 힌트
      found: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .07)); },                               // 6 발견
      boss: () => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, .14, 'square', .025, i * .06)); tone(1568, .3, 'sine', .03, .32); }, // 7 지부장 발견
      jump: () => { tone(330, .06, 'sine', .04); tone(660, .08, 'sine', .03, .05); },                                                    // 8 깡충
      gasp: () => { noise(.35, 'bandpass', 900, .04, .8); noise(.25, 'bandpass', 1500, .025, 1.2, .05); },                              // 9 주변 술렁임
      wrong: () => { tone(220, .16, 'sawtooth', .035); tone(185, .22, 'sawtooth', .03, .1); },                                          // 10 오답
      again: () => { tone(300, .06, 'triangle', .02); },                                                                                // 11 이미 확인한 사람
      pop: () => { if (gate('pop', 160)) tone(1200 + Math.random() * 300, .035, 'sine', .012); },                                       // 12 말풍선
      lens: () => { tone(1700, .03, 'triangle', .02); tone(2200, .03, 'triangle', .015, .04); },                                         // 13 돋보기
      fold: () => { noise(.08, 'bandpass', 1800, .04, 1.2); },                                                                           // 14 카드 접기
      whoosh: () => { noise(.3, 'bandpass', 700, .05, .7); },                                                                            // 15 라운드 전환
      ding: () => { if (gate('ding', 2500)) { tone(1318, .3, 'sine', .02); tone(1046, .4, 'sine', .018, .18); } },                       // 16 엘리베이터 도착(로비)
      win: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .09)); },                             // 17 완료
      lose: () => { tone(392, .14, 'triangle', .04); tone(311, .24, 'triangle', .04, .14); tone(262, .3, 'triangle', .035, .3); },      // 18 실패
      stamp: () => { noise(.09, 'lowpass', 420, .22, .8); tone(96, .13, 'sine', .11); noise(.05, 'bandpass', 2200, .04, 1.2, .01); },     // 19 도장 쾅
      shut: () => { noise(.16, 'bandpass', 520, .09, 1.1); tone(88, .14, 'triangle', .07); },                                            // 20 셔터 닿음
      pin: i => { noise(.05, 'bandpass', 1700, .07, 1.3); tone(660 + i * 110, .08, 'triangle', .035, .02); },                              // 21 전단 꽂기
      spotOn: () => { noise(.04, 'highpass', 2600, .06, 1); tone(140, .2, 'sine', .05); },                                                // 22 조명 켜짐
      streak: n => { for (let i = 0; i <= n; i++) tone([1046, 1318, 1568, 2093, 2637][i % 5], .09, 'sine', .028, .3 + i * .055); },        // 23 연속으로 찾음
      badge: () => { tone(1760, .07, 'triangle', .03); tone(2349, .1, 'sine', .022, .05); },                                               // 24 사원증 채움
      tap: () => { if (gate('tap', 70)) tone(420, .03, 'triangle', .012); }                                                                 // 25 빈 곳 누름
    };

    /* ---------- 판 계획: 라운드 5(완화 3) · 지부장/직원 섞기 · 배경 8종 순서 ---------- */
    const plan = S.spotPlan(rng, relax, T && T.mode ? T.mode : C.DEFAULT_MODE);
    if (C.PREVENT_CONSECUTIVE_TARGET_REPEAT && plan[0].mode === 'FIND_EMPLOYEE' && plan[0].ci === SPOT_LASTCI) { const alt = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => i !== SPOT_LASTCI && (!plan[1] || i !== plan[1].ci)); plan[0].ci = pick(alt); }
    if (T && T.plan) T.plan.forEach((q, i) => plan[i] && Object.assign(plan[i], q));
    const ROOMS = Object.keys(SPOT_BG), roomOf = () => { if (T && T.map != null) return ROOMS[(+T.map + ri) % ROOMS.length]; if (!C.RANDOM_BACKGROUND) return ROOMS[0]; if (!SPOT_ROOMBAG.length) { SPOT_ROOMBAG = S.rshuffle(rng, ROOMS); if (SPOT_ROOMBAG[0] === SPOT_LASTROOM) SPOT_ROOMBAG.push(SPOT_ROOMBAG.shift()); } return SPOT_LASTROOM = SPOT_ROOMBAG.shift(); };
    const IMG = {}; let loaded = 0, ready = false;

    /* ---------- 도트 인물 그림 캐시 ---------- */
    const toCanvas = d => { const k = document.createElement('canvas'); k.width = PT.W; k.height = PT.H; k.getContext('2d').putImageData(new ImageData(d, PT.W, PT.H), 0, 0); return k; };
    /* 한 프레임에 새로 그리는 장수 제한(많은 사람이 동시에 걷기 시작해도 끊기지 않게): 넘치면 직전 그림을 한 프레임 더 씀 */
    let paintN = 0, paintCap = 99;
    const sprite = (sp, F) => { const key = F.dir + F.walk + F.pose + F.t + F.expr + (F.blink ? 'b' : ''); let e = sp.cache[key];
      if (!e) { if (paintN >= paintCap && sp.cache[sp.key]) return sp.cache[sp.key]; paintN++; const d = PT.paint(sp.L, F); e = sp.cache[key] = { d, c: toCanvas(d) }; } sp.key = key; return e; };

    /* ---------- 상태 ---------- */
    let ri = -1, R = null, room = null, meta = null, crowd = [], phase = 'load', rt = 0, still = 0, hintLv = 0, mistakes = 0, t = 0, shake = 0, flash = null, done = null, endT = 0;
    let collapsed = false, loupe = false, mouse = null, hover = null, fade = 0, fadeDir = 0, banner = null, bubbleT = rnd(1, 2), foundList = [], fx = [], zone = '', ringAt = null, reveal = null, hintClues = [];
    const UI = []; let fdt = 0, FD = null, streak = 0, lastWrong = null, marks = [], cardAt = -9, prevCard = null, hintAt = 0, failWhy = '', badAt = -9; const X0C = 750;

    /* ---------- 라운드 만들기 ---------- */
    function mkPerson(p) {
      const sp = { p, L: S.spotLook(p), x: p.x, y: p.y, dir: rng() < .6 ? 'F' : pick(['L', 'R', 'B', 'F']), mv: null, wait: rnd(.2, C.MOVE_INTERVAL_MAX), walkT: rng() * 8, pose: 'idle', poseT: 0, poseDur: 0, cache: {}, key: '',
        ph: rng() * 4, blinkAt: rnd(1, 4), blink: 0, wrong: false, react: 0, tag: null, held: !!S.spotLook(p).held, uid: p.uid };
      if (p.target && sp.dir === 'B') sp.dir = 'F';
      return sp;
    }
    function newRound() {
      ri++; const pl = plan[ri]; room = roomOf(); meta = SPOT_BG[room];
      for (let k = 0; k < 6; k++) {
        R = S.spotRound(rng, pl, relax); let ok = false;
        for (let a = 0; a < 10 && !ok; a++) ok = S.spotPlace(rng, R.people, meta.walk) && S.spotFaceClear(R.people, R.target);
        if (ok) break;
      }
      for (const o of crowd) for (const k in o.cache) o.cache[k].c.width = 0;   /* 지난 라운드 그림 메모리 바로 돌려주기 */
      crowd = R.people.map(mkPerson); reveal = R.reveal;
      /* 시간이 지나면 더해 줄 단서: 1) 아직 안 보인 가장 눈에 띄는 특징 2) 손에 든 물건(없으면 다음 특징) */
      const TT = S.spotTraits(R.target), shown = new Set(R.clues.map(q => q.slot)), rest = Object.keys(TT).filter(k => !shown.has(k)).sort((a, b) => TT[b].w - TT[a].w);
      const h1 = R.hintClue ? R.hintClue.slot : rest[0], rest2 = rest.filter(k => k !== h1), h3 = rest2.includes('held') ? 'held' : rest2[0];
      hintClues = [h1, h3].map(k => k && Object.assign({ slot: k }, TT[k]));
      SPOT_LASTCI = pl.ci; rt = 0; still = C.ROUND_START_STILL_TIME; hintLv = 0; zone = ''; hover = null; flash = null; ringAt = null; bubbleT = rnd(1.2, 2.4); fx = [];
      paintCap = 99;
      for (const sp of crowd) sprite(sp, { dir: sp.dir, walk: -1, pose: 'idle', t: 0, expr: 'normal' });
      if (ri > 0 && layers.card) { prevCard = mk(196, 372)[0]; const pq = prevCard.getContext('2d'), o = g; pq.drawImage(layers.card.c, 0, 0, 196, 372); g = pq; try { drawStamp(stampOf('찾음', 112, 50, 30, '#cf2f28'), 98, collapsed ? 58 : 138, -.17, 1); } finally { g = o; } } cardAt = t; FD = null; marks = []; hintAt = 0; FXL.clear();
      portrait = null; banner = { s: `${ri + 1}라운드 · ${pl.mode === 'FIND_BOSS' ? TX.modeBoss : TX.modeEmp}`, t: 0, col: pl.mode === 'FIND_BOSS' ? '#ffcf7a' : '#9fd4ff' };
      phase = 'play'; SND.start(); SND.card();
    }
    /* 인상착의 카드 초상(정면 · 웃는 얼굴) */
    let portrait = null;
    const getPortrait = () => portrait || (portrait = toCanvas(PT.paint(S.spotLook(R.target), { dir: 'F', walk: -1, pose: 'idle', t: 0, expr: 'normal' })));

    /* ---------- 움직임 ---------- */
    const WK = () => meta.walk, near2 = (a, x, y) => crowd.some(o => o !== a && Math.abs((o.mv ? o.mv[0] : o.x) - x) < S.SPOT_GAP.dx && Math.abs((o.mv ? o.mv[1] : o.y) - y) < S.SPOT_GAP.dy * .8);
    function think(sp) {
      const w = WK();
      if (rng() < .68) {
        for (let k = 0; k < 7; k++) {
          const x = Math.max(w.x0 + 18, Math.min(w.x1 - 18, sp.x + (rng() < .5 ? -1 : 1) * rnd(40, 150))), y = Math.max(w.y0 + 4, Math.min(w.y1 - 6, sp.y + rnd(-90, 90)));
          if (!near2(sp, x, y)) { sp.mv = [x, y]; sp.pose = 'idle'; return; }
        }
      }
      sp.wait = rnd(C.MOVE_INTERVAL_MIN, C.MOVE_INTERVAL_MAX);
      const acts = sp.held ? ['idle', 'look', 'talk'] : ['idle', 'look', 'talk', 'phone', 'doc', 'coffee'];
      sp.pose = rng() < .45 ? pick(acts) : 'idle'; sp.poseT = 0; sp.poseDur = sp.wait;
      if (rng() < .55) sp.dir = 'F'; else if (rng() < .5) sp.dir = pick(['L', 'R']);
    }
    function step(sp, dt) {
      if (sp.react > 0) { sp.react -= dt; if (sp.react <= 0 && (sp.pose === 'surprised' || sp.pose === 'wrong')) sp.pose = 'idle'; return; }
      if (still > 0 || phase !== 'play' || !C.ENABLE_CROWD_MOVEMENT) return;
      if (sp.mv) {
        const dx = sp.mv[0] - sp.x, dy = sp.mv[1] - sp.y, d = Math.hypot(dx, dy), v = SPEED * dt;
        if (Math.abs(dx) > Math.abs(dy) * 1.15) sp.dir = dx < 0 ? 'L' : 'R'; else sp.dir = dy > 0 ? 'F' : 'B';
        if (d <= v) { sp.x = sp.mv[0]; sp.y = sp.mv[1]; sp.mv = null; sp.wait = rnd(C.MOVE_INTERVAL_MIN, C.MOVE_INTERVAL_MAX); if (rng() < .6) sp.dir = 'F'; }
        else { sp.x += dx / d * v; sp.y += dy / d * v; sp.walkT += dt * 10 * (SPEED / 48); }
      } else { sp.wait -= dt; sp.poseT += dt; if (sp.wait <= 0) think(sp); }
    }
    function frameOf(sp) {
      const walking = !!sp.mv && still <= 0 && phase === 'play' && sp.react <= 0;
      let pose = walking ? 'idle' : sp.pose, tt = 0;
      if (pose === 'found') tt = Math.min(11, Math.floor(sp.poseT * 10)); else if (pose === 'wrong') tt = Math.floor(sp.poseT * 10) % 8; else if (pose === 'talk') tt = Math.floor(t * 5 + sp.ph) % 2; else tt = Math.floor(t * 2.2 + sp.ph) % 4;
      return { dir: sp.dir, walk: walking ? Math.floor(sp.walkT) % 8 : -1, pose, t: tt, expr: 'normal', blink: sp.blink > 0 && !walking && sp.dir !== 'B' };
    }

    /* ---------- 고르기: 앞사람부터 도트 알파로, 터치는 여유 반경 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    function pickAt(x, y, tol) {
      const order = crowd.slice().sort((a, b) => b.y - a.y);
      for (const sp of order) { const e = sp.cache[sp.key]; if (!e) continue; const ix = Math.floor(x - (Math.round(sp.x) - 24)), iy = Math.floor(y - (Math.round(sp.y) - 70)); if (ix < 0 || iy < 0 || ix >= PT.W || iy >= PT.H) continue; if (e.d[(iy * PT.W + ix) * 4 + 3]) return sp; }
      if (!tol) return null;
      let best = null, bd = tol;
      for (const sp of order) { const dx = Math.max(Math.abs(x - sp.x) - 14, 0), dy = Math.max(Math.abs(y - (sp.y - 38)) - 32, 0), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = sp; } }
      return best;
    }
    const inPlay = (x, y) => x < 648 && y > 50;
    function press(e) {
      e.preventDefault(); initAudio(); const [x, y] = lxy(e);
      if (done) return; for (const b of UI) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
      if (phase !== 'play' || done || c.over || !ready || !inPlay(x, y)) return;
      const sp = pickAt(x, y, e.pointerType === 'touch' || e.pointerType === 'pen' || touchUI ? 16 : 3); if (sp) choose(sp); else { SND.tap(); FXL.ring(x, y, 15, '255,255,255', 3, .3); }
    }
    function choose(sp) {
      if (sp.p.target) return foundIt(sp);
      if (sp.wrong) { FXL.ring(sp.x, sp.y - 36, 34, 'orange', 3, .3); SND.again(); say(sp, '아까 아니라고 했잖아요!', 1.4, true); return; }
      sp.wrong = true; mistakes++; sp.pose = 'wrong'; sp.poseT = 0; sp.react = .9; sp.mv = null; if (sp.dir === 'B') sp.dir = 'F';
      SND.wrong(); shake = .28; flash = { x: sp.x, y: sp.y - 40, t: 0 }; say(sp, pick(R.mode === 'FIND_BOSS' ? TX.wrong : TX.wrong.filter(s => !s.includes('지부장'))), 1.6, true); streak = 0; lastWrong = sp; badAt = t;
      FXL.ring(sp.x, sp.y - 36, 62, 'red', 9, .5); FXL.ring(sp.x, sp.y - 36, 40, 'red', 5, .35); FXL.flare(sp.x, sp.y - 36, 74, 'red', .32, .7); FXL.burst(sp.x, sp.y - 40, 12, { c: 'red', sp: 170, g: 200, life: .45 }); FXL.burst(sp.x, sp.y - 62, 7, { k: 'ink', c: ['#bfe6ff', '#e8f8ff'], ang: -1.57, spread: 1, sp: 120, g: 420, s: 2.4, life: .6 }); if (typeof buzz === 'function') buzz(30, .4);
      if (mistakes > ALLOW) fail('miss');
    }
    function foundIt(sp) {
      phase = 'found'; c.pause(true); streak++; const tier = relax ? Math.min(2, streak - 1) : streak >= 5 ? 2 : streak >= 3 ? 1 : 0; FD = { sp, at: t, boss: R.mode === 'FIND_BOSS', streak, tier }; bubbles = []; hover = null; const boss = R.mode === 'FIND_BOSS', nm = boss ? S.SPOT_BOSS.display : R.target.name;
      sp.mv = null; sp.dir = 'F'; sp.pose = 'found'; sp.poseT = 0; sp.react = 0; ringAt = { sp, t: 0 };
      boss ? SND.boss() : SND.found(); c.after(150, () => SND.jump()); SND.spotOn(); if (streak > 1) SND.streak(streak);
      banner = { s: boss ? pick(TX.foundBoss) : pick(TX.foundStaff)(R.target.name), t: 0, col: '#ffe08a', big: true };
      say(sp, reactLine(R.target, boss), 1.8, true);
      let n = 0; for (const o of crowd) if (o !== sp && Math.hypot(o.x - sp.x, o.y - sp.y) < 120) { o.mv = null; o.pose = 'surprised'; o.react = 1; o.dir = Math.abs(o.x - sp.x) < 12 ? 'F' : o.x < sp.x ? 'R' : 'L'; n++; }
      /* 옆 사람 한마디: 남의 머리나 찾은 사람 말풍선을 덮지 않는 자리만 */
      { const s1 = boss ? '저분이 지부장님이었어?' : '와, 진짜였어?', near = crowd.filter(o => o !== sp && Math.hypot(o.x - sp.x, o.y - sp.y) < 200).sort((a, b) => Math.hypot(a.x - sp.x, a.y - sp.y) - Math.hypot(b.x - sp.x, b.y - sp.y)); c.after(380, () => { const b0 = bubbles.find(b => b.sp === sp), r0 = b0 && bubbleRect(sp, b0.s); near.some(o => { const r = bubbleRect(o, s1); return r[1] > 52 && !(r0 && hitBox(r, r0)) && !hitBox(r, [sp.x - 26, sp.y - 74, 52, 108]) && !(FD && FD.streak > 1 && hitBox(r, [Math.max(80, Math.min(560, sp.x)) - 84, Math.min(516, sp.y + 20) - 28, 168, 48])) && !hitBox(r, [154, (sp.y < 236 ? 470 : 82) - 26, 340, 52]) && say(o, s1, 1.1); }); }); }
      if (n) c.after(220, () => SND.gasp());
      /* 놀람이 물결처럼 번짐: 가까운 사람부터 "!" 하고 그쪽을 돌아봄 */
      for (const o of crowd) { if (o === sp) continue; const d = Math.hypot(o.x - sp.x, o.y - sp.y); if (d < 230) { marks.push({ o, at: t + .1 + d / 620 }); if (d >= 120) c.after(100 + d * 1.6, () => { if (phase === 'found') { o.mv = null; o.dir = Math.abs(o.x - sp.x) < 12 ? 'F' : o.x < sp.x ? 'R' : 'L'; } }); } }
      const cx = sp.x, cy = sp.y - 40, K0 = TIER[tier][2]; FXL.ring(cx, cy, 78 + tier * 18, tier === 2 ? 'gold' : tier ? 'orange' : 'white', 9, .5); FXL.ring(cx, cy, 46, 'gold', 5, .36); FXL.flare(cx, cy, 90, K0, .35, .55); FXL.burst(cx, cy, 16 + tier * 10, { c: [K0, 'white', 'gold'], sp: 210, life: .6 }); FXL.burst(cx, cy, 7 + tier * 4, { k: 'star', c: [K0, 'gold'], sp: 150, g: 90, s: 9, life: .8 });
      if (!RM || streak > 2) FXL.confetti(cx, cy - 30, (RM ? 8 : 14) + streak * 5, 90, 60); if (streak > 1) FXL.pop(`연속 ${streak}명!`, Math.max(80, Math.min(560, cx)), sp.y + 20 > 524 ? 516 : sp.y + 20, tier === 2 ? '#ffe27a' : tier ? '#ffb066' : '#d4f2ff', 20 + tier * 3, { rise: 6, life: 1.15 });
      if (tier === 2) for (const [q, dx] of [[260, -110], [430, 110], [600, 0]]) c.after(q, () => { if (!RM) FXL.firework(Math.max(60, Math.min(590, cx + dx)), Math.max(96, cy - 70), dx ? 'gold' : 'pink'); });
      const bi = foundList.length; c.after(340, () => SND.stamp()); c.after(330, () => { for (let i = 0; i < 9; i++) FXL.put({ k: 'star', c: 'gold', x: cx, y: cy, vx: (BDX(bi) - cx) * 3 + MR(-40, 40), vy: (27 - cy) * 3 + MR(-40, 40), life: .33, s: 7 }); }); c.after(640, () => { badgePop[bi] = t; SND.badge(); });
      foundList.push({ c: getPortrait(), name: nm, boss, sec: rt, tier });
      c.after(1500, () => { if (ri + 1 >= plan.length) win(); else { phase = 'trans'; fade = 0; fadeDir = 1; SND.whoosh(); } });
    }
    const reactLine = (p, boss) => {
      const cn = p.costumeName || '';
      if (/산타/.test(cn)) return '메리 크리스마스!'; if (/해적/.test(cn)) return '들켰다, 이 녀석!'; if (/마법사/.test(cn)) return '마법이 풀렸어!'; if (/탐정/.test(cn)) return '탐정이 탐정에게 잡히다니!';
      if (/아이돌/.test(cn)) return '사인해 드릴까요?'; if (/우주/.test(cn)) return '여기는 지구… 들켰다!'; if (/잠옷/.test(cn)) return '퇴근하고 바로 자려고 했는데…'; if (cn === '왕') return '짐을 알아보다니!';
      return boss ? pick(['흠흠… 들켰군.', '오늘은 일찍 퇴근한 걸로 해 주게.', '변장이 완벽했는데!']) : pick(['들켰다!', '어떻게 알았어요?', '역시 눈썰미가 좋네요!']);
    };
    function win() {
      if (done) return; done = 'win'; endT = t; phase = 'end'; c.pause(true); SPOT_FAILS = 0; SND.win(); FXL.clear(); bubbles = []; stage.classList.add('sp-fin'); cv.classList.remove('sp-hand', 'sp-loupe'); c.after(2800, () => { if (!c.over) c.win(); });
      try { setupWin(); } catch (e) { console.error('spot win board', e); }
    }
    function fail(kind) {
      if (done) return; done = kind; endT = t; phase = 'end'; c.pause(true); SPOT_FAILS++; SND.lose(); cv.classList.remove('sp-hand', 'sp-loupe');
      try { setupFail(kind); } catch (e) { console.error('spot fail card', e); }
      c.after(2700, () => { if (!c.over) c.fail(failWhy || (kind === 'miss' ? TX.failMiss : TX.timeUp)); });
    }

    /* ---------- 말풍선(최대 2개 · 모두 같은 빈도 · 다른 사람 머리를 덮지 않게) ---------- */
    let bubbles = [];
    const headBox = o => [o.x - 15, o.y - 72, 30, 30];
    const hitBox = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    function bubbleRect(sp, s) { g.font = `bold 11px ${FNT}`; const w = Math.min(170, g.measureText(s).width + 16); return [Math.max(4, Math.min(640 - w, sp.x - w / 2)), sp.y - 98, w, 20]; }
    function say(sp, s, dur, force) {
      if (!force && bubbles.length >= 2) return false;
      const r = bubbleRect(sp, s); if (!force && crowd.some(o => o !== sp && hitBox(r, headBox(o)))) return false;
      bubbles = bubbles.filter(b => b.sp !== sp); if (force && bubbles.length >= 2) bubbles.shift();
      bubbles.push({ sp, s, t: 0, dur }); SND.pop(); return true;
    }

    /* ---------- 입력 ---------- */
    c.on(cv, 'pointerdown', press);
    c.on(cv, 'pointermove', e => { const [x, y] = lxy(e); mouse = e.pointerType === 'mouse' ? [x, y] : null; const sp = phase === 'play' && inPlay(x, y) ? pickAt(x, y, 0) : null; if (sp !== hover) { hover = sp; if (sp) SND.hover(); }
      if (done) { hover = null; cv.classList.remove('sp-hand', 'sp-loupe'); return; } const overBtn = UI.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h); cv.classList.toggle('sp-hand', !!sp || overBtn); cv.classList.toggle('sp-loupe', loupe && !!mouse && inPlay(x, y) && !overBtn); });
    c.on(cv, 'pointerleave', () => { mouse = null; hover = null; cv.classList.remove('sp-hand', 'sp-loupe'); });
    const toggleLoupe = () => { if (touchUI) return; loupe = !loupe; SND.lens(); }, toggleCard = () => { collapsed = !collapsed; SND.fold(); };
    c.on(window, 'keydown', e => { if (e.repeat || done) return; if (e.code === 'KeyQ') { toggleLoupe(); e.preventDefault(); } else if (e.code === 'KeyC') { toggleCard(); e.preventDefault(); } });

    /* ---------- 그리기: 배경 · 공간마다 다른 분위기(모두 사람 뒤에 그림, 찾을 사람과 상관없이 움직임) ---------- */
    const ROOMN = { lobby: ['1층 로비', '해 질 녘'], office: ['영업 · 개발팀', '햇살 드는 오후'], cafeteria: ['구내식당', '비 오는 날'], breakroom: ['탕비실', '늦은 밤'], parking: ['지하 주차장', '차가 오가는 저녁'], plaza: ['회사 앞 광장', '바람 부는 날'], workshop: ['워크숍 행사장', '축하 무대'], christmas: ['12월 로비', '눈 오는 밤'] };
    /* 배경 한 장: 원본 그림 + 제목 띠에 걸려 잘리던 간판 · 시계 지우기 + 멈춘 빛 */
    const ROOMC = {}, SIGN = {};
    function bakeRoom(r) {
      const im = IMG[r], [k, q] = mk(W, H, 1); q.imageSmoothingEnabled = false; if (im && im.width) q.drawImage(im, 0, 0, W, H); else { q.fillStyle = '#3a3440'; q.fillRect(0, 0, W, H); }
      const cp = (sx, sy, w, hh, dx, dy) => q.drawImage(k, sx, sy, w, hh, dx, dy, w, hh), light = (pts, c0, c1) => { let y0 = 1e9, y1 = 0; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } q.fillStyle = LG(q, 0, y0, 0, y1, c0, c1); q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.fill(); };
      const S1 = SIGN[r] = [], sign = (x, y, w, hh, fn) => { const [c1, p] = mk(w, hh); fn(p, w, hh); S1.push([c1, x, y, w, hh]); };
      const plate = (p, w, hh, c0, c1, bd, rad) => { p.fillStyle = 'rgba(0,0,0,.35)'; p.beginPath(); p.roundRect(2, 3, w - 3, hh - 3, rad || 3); p.fill(); p.fillStyle = LG(p, 0, 0, 0, hh, c0, c1); p.beginPath(); p.roundRect(1, 1, w - 4, hh - 5, rad || 3); p.fill(); p.strokeStyle = bd; p.lineWidth = 1.6; p.stroke(); };
      const word = (p, s, x, y, px, col, al, wt) => { p.font = `${wt || 700} ${px}px ${BF}`; p.textAlign = al || 'center'; p.textBaseline = 'middle'; p.fillStyle = col; p.fillText(s, x, y); };
      if (r === 'lobby') {
        light([[20, 158], [176, 158], [300, 420], [96, 420]], 'rgba(255,120,170,.12)', 'rgba(255,140,110,0)'); light([[572, 158], [650, 158], [650, 400], [470, 400]], 'rgba(255,120,170,.11)', 'rgba(255,140,110,0)');
        sign(326, 64, 92, 25, (p, w, hh) => { plate(p, w, hh, '#3a2c34', '#1c141a', '#d8a24a'); p.fillStyle = '#ffb45a'; [6, 10, 7].forEach((v, i) => p.fillRect(11 + i * 5, 16 - v, 3.4, v)); word(p, '지력상사', 57, 11, 12.5, '#ffd9a0'); });
      } else if (r === 'office') {
        cp(310, 0, 136, 20, 163, 0); q.fillStyle = '#fff'; q.fillRect(476, 44, 33, 31);
        for (let i = 0; i < 4; i++) light([[22 + i * 107, 178], [118 + i * 107, 178], [222 + i * 107, 500], [96 + i * 107, 500]], 'rgba(255,246,206,.2)', 'rgba(255,246,206,0)');
        sign(538, 62, 106, 56, (p, w, hh) => { plate(p, w, hh, '#ffffff', '#e9eff5', '#8794a4', 2); word(p, '이번 주 실적', 50, 12, 11.5, '#2f4668'); p.strokeStyle = '#a9b6c6'; p.lineWidth = 1; p.beginPath(); p.moveTo(10, 44.5); p.lineTo(94, 44.5); p.stroke(); ['#6aa8e8', '#6aa8e8', '#6aa8e8', '#f2a03a', '#6aa8e8'].forEach((c0, i) => { const v = [9, 13, 11, 21, 16][i]; p.fillStyle = c0; p.fillRect(16 + i * 16, 44 - v, 10, v); }); });
      } else if (r === 'cafeteria') {
        cp(410, 36, 104, 22, 302, 36); cp(250, 38, 106, 14, 137, 38); q.fillStyle = 'rgba(24,44,66,.13)'; q.fillRect(0, 0, W, H); light([[582, 206], [650, 206], [650, 470], [440, 470]], 'rgba(170,214,255,.13)', 'rgba(170,214,255,0)');
        sign(132, 50, 112, 56, (p, w, hh) => { plate(p, w, hh, '#2c3a30', '#18221c', '#a87848'); word(p, '오늘의 메뉴', 54, 12, 12, '#ffe08a'); word(p, '제육볶음 · 된장국', 54, 28, 11, '#f4f2e6'); word(p, '후식은 귤 두 개', 54, 42, 11, '#ffc48a'); });
        sign(298, 56, 110, 24, (p, w, hh) => { plate(p, w, hh, '#3a8a5c', '#22603c', '#d8f0d8'); word(p, '지력상사 구내식당', 53, 11, 11.5, '#fff'); });
      } else if (r === 'breakroom') {
        cp(394, 26, 14, 36, 378, 26); q.fillStyle = LG(q, 0, 44, 0, 92, '#f2d3a0', '#d8b078'); q.fillRect(158, 44, 220, 48); q.fillStyle = 'rgba(90,50,20,.55)'; q.fillRect(158, 90, 220, 2); for (let i = 0; i < 4; i++) { q.strokeStyle = 'rgba(110,64,26,.55)'; q.lineWidth = 2; q.strokeRect(162 + i * 55, 47, 47, 40); q.fillStyle = 'rgba(255,248,220,.5)'; q.fillRect(163 + i * 55, 48, 45, 2); q.fillStyle = '#8a5a2a'; q.fillRect(i % 2 ? 167 + i * 55 : 200 + i * 55, 70, 4, 12); }
        q.fillStyle = 'rgba(30,12,50,.12)'; q.fillRect(0, 0, W, H);
      } else if (r === 'parking') {
        cp(173, 3, 76, 30, 3, 3); cp(173, 3, 76, 30, 79, 3); cp(173, 3, 14, 30, 153, 3); cp(668, 21, 100, 21, 565, 21); q.fillStyle = 'rgba(10,20,40,.12)'; q.fillRect(0, 0, W, H);
      } else if (r === 'plaza') { q.fillStyle = 'rgba(255,190,110,.07)'; q.fillRect(0, 0, W, H); }
      else if (r === 'workshop') {
        const [lc, lq] = mk(40, 12, 1); lq.drawImage(k, 309, 90, 40, 12, 0, 0, 40, 12);
        sign(174, 50, 312, 51, (p, w, hh) => { plate(p, w, hh, '#263258', '#131a34', '#ffd66a', 4); p.fillStyle = '#ffd66a'; [9, 15, 11].forEach((v, i) => p.fillRect(16 + i * 7, 26 - v, 5, v)); word(p, '2026 지력상사 하반기 워크숍', 168, 16, 16, '#fff', 'center', 800); word(p, '함께 달려온 우리, 오늘은 쉬어 갑니다', 154, 35, 11.5, '#ffe08a'); p.imageSmoothingEnabled = false; p.drawImage(lc, 309 - 174, 40, 40, 12); });
        sign(20, 120, 46, 58, (p, w, hh) => { plate(p, w, hh, '#fffdf4', '#e8e2d2', '#8a8478', 2); p.fillStyle = '#2b3a68'; p.fillRect(2, 2, 40, 15); word(p, '접수', 21.5, 10, 11, '#fff'); p.fillStyle = '#e0402f'; p.beginPath(); p.moveTo(10, 26); p.lineTo(25, 26); p.lineTo(25, 22.5); p.lineTo(34, 28.5); p.lineTo(25, 34.5); p.lineTo(25, 31); p.lineTo(10, 31); p.fill(); word(p, '이쪽', 21.5, 43, 11, '#3a3448'); });
      } else {
        q.fillStyle = 'rgba(20,16,60,.1)'; q.fillRect(0, 0, W, H); light([[246, 164], [424, 164], [520, 440], [170, 440]], 'rgba(170,205,255,.09)', 'rgba(170,205,255,0)');
        sign(496, 76, 154, 31, (p, w, hh) => { plate(p, w, hh, '#b8242c', '#7a1018', '#f2cf72', 4); word(p, 'Merry Christmas', 75, 14, 14, '#fff3d0', 'center', 800); });
        sign(478, 116, 44, 54, (p, w, hh) => { plate(p, w, hh, '#fff8e6', '#ead9b8', '#8a5a2a', 2); word(p, '송년회', 20.5, 11, 11.5, '#a01c24'); word(p, '오늘', 20.5, 25, 11, '#3a2a1a'); word(p, '6시', 20.5, 39, 12, '#3a2a1a'); });
      }
      ROOMC[r] = k;
    }
    /* 떠다니는 먼지 · 입자(자리는 판마다 무작위) */
    const MO = Array.from({ length: 34 }, () => ({ x: MR(0, 668), y: MR(60, 540), p: MR(0, 6.28), s: MR(1.4, 3.4), v: MR(3, 11) }));
    const motes = (rgb, n, a, vy) => { const im = soft(rgb); for (let i = 0; i < n; i++) { const m = MO[i], x = (m.x + t * m.v + Math.sin(t * .6 + m.p) * 8) % 668, y = 56 + (((m.y - 56 + t * m.v * (vy || -.4)) % 490) + 490) % 490, r = m.s * 1.7; g.globalAlpha = a * (.35 + .65 * Math.abs(Math.sin(t * .8 + m.p))); g.drawImage(im, x - r, y - r, r * 2, r * 2); } g.globalAlpha = 1; };
    const lit = fn => { g.globalCompositeOperation = 'lighter'; fn(); g.globalCompositeOperation = 'source-over'; };
    const steamAt = (x, y, i, k0) => { const im = soft('255,255,255'); for (let k = 0; k < 4; k++) { const p = (t * .32 + k / 4 + i * .17) % 1, r = (3 + p * 9) * k0; g.globalAlpha = .34 * Math.sin(p * 3.14); g.drawImage(im, x + Math.sin(p * 5 + i * 2) * 5 - r, y - p * 34 * k0 - r, r * 2, r * 2); } g.globalAlpha = 1; };
    const [blotC] = (() => { const [k, q] = mk(220, 130, 1); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46); q.globalAlpha = .5; q.fillStyle = '#4a3420'; q.beginPath(); q.ellipse(110 + Math.cos(a) * r * 84, 65 + Math.sin(a) * r * 46, 15 - r * 5, 8 - r * 3, a, 0, 6.3); q.fill(); } return [k]; })();
    const [cloudC] = (() => { const [k, q] = mk(300, 160, 1); for (const [x, y, r] of [[90, 90, 70], [150, 70, 70], [210, 92, 72], [130, 104, 56], [180, 108, 56]]) { const v = q.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, 'rgba(40,40,70,.6)'); v.addColorStop(1, 'rgba(40,40,70,0)'); q.fillStyle = v; q.fillRect(x - r, y - r, r * 2, r * 2); } return [k]; })();
    const LEAFC = ['#7fb04a', '#c89a3a', '#d8743a'], elev = [{ at: 1.2, op: 0 }, { at: 5.5, op: 0 }]; let nextCar = 1.2, carT = -1, carD = 1;
    /* 벽시계(제목 띠 아래로 내려 온전히 보이게) */
    const clockAt = (x, y, c1, a1, a2) => { g.fillStyle = 'rgba(40,26,14,.3)'; g.beginPath(); g.arc(x + 2, y + 3, 13, 0, 7); g.fill(); g.fillStyle = c1; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(x, y, 10.6, 0, 7); g.fill(); g.lineCap = 'round'; const hd = (a, l, w, c0) => { g.strokeStyle = c0; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); }; hd(a1, 5.6, 2, c1); hd(a2, 8, 1.6, c1); hd(t * .628, 8.6, .9, '#d0342c'); };
    const AMB = {
      lobby() {
        /* 엘리베이터 두 대가 번갈아 열리며 안쪽 불빛이 바닥으로 */
        meta.elev.forEach(([[a], [c2]], i) => { const E = elev[i], u = t - E.at; if (u > 4.4) { E.at = t + 3.5 + ((i * 7 + Math.floor(t)) % 4); return; } if (u < 0) return; if (!E.rang) { E.rang = 1; SND.ding(); } const o = ease(u / .7) * (1 - ease((u - 3.4) / .7)); if (u > 4.2) E.rang = 0; if (o < .01) return; const cx = (a + c2) / 2, w = o * 27;
          lit(() => { g.globalAlpha = .6 * o; g.drawImage(beamOf('255,214,140'), cx - 70 * o, 150, 140 * o, 150); g.globalAlpha = 1; }); g.fillStyle = LG(g, 0, 52, 0, 156, '#fffbe6', '#ffdf9a', '#c98a4a'); g.fillRect(cx - w, 52, w * 2, 104); g.fillStyle = 'rgba(120,70,30,.5)'; g.fillRect(cx - w, 112, w * 2, 2.4); g.fillStyle = '#4a3428'; g.fillRect(cx - w - 1.6, 52, 1.6, 104); g.fillRect(cx + w, 52, 1.6, 104); });
        lit(() => { for (const [x, i] of [[190, 0], [544, 1]]) glowAt('255,216,150', x, 58, 58, 46, .34 + .05 * Math.sin(t * 2.1 + i * 2) + (Math.sin(t * 13 + i) > .96 ? -.12 : 0)); motes('255,214,160', 22, .5); });
      },
      office() {
        /* 블라인드 사이로 드는 볕(구름이 지나며 밝아졌다 어두워짐) · 모니터 화면 */
        const k = .5 + .5 * Math.sin(t * .5); lit(() => { for (let i = 0; i < 4; i++) { g.save(); g.transform(1, 0, .32, 1, 22 + i * 107 - 56, 0); g.globalAlpha = .05 + .07 * (.5 + .5 * Math.sin(t * .5 - i * .5)); g.fillStyle = '#fff2c4'; for (let j = 0; j < 7; j++) g.fillRect(j * 13, 176, 8, 300 - j * 8); g.restore(); } glowAt('255,250,226', 232, 66, 240, 60, .1 + .12 * k); motes('255,244,206', 26, .62); });
        for (let i = 0; i < 4; i++) { const x = [55, 159, 263, 366][i]; g.fillStyle = ['#cfe6ff', '#d8f2e2', '#ffe8cc', '#e2dcff'][i]; for (let j = 0; j < 4; j++) { const w = 8 + ((j * 7 + Math.floor(t * 1.4 + i) * 5) % 22); g.fillRect(x + 3, 116 + j * 4, w, 2); } if (Math.sin(t * 5 + i) > 0) { g.fillStyle = '#2b4a7a'; g.fillRect(x + 28, 128, 2, 3); } }
      },
      cafeteria() {
        /* 창밖 비 · 배식대 김과 보온등 */
        const [x0, y0, w, hh] = [580, 46, 72, 62]; g.save(); g.beginPath(); g.rect(x0, y0, w, hh); g.clip(); g.fillStyle = 'rgba(40,70,110,.25)'; g.fillRect(x0, y0, w, hh); g.strokeStyle = 'rgba(220,238,255,.75)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 26; i++) { const u = (t * (1.5 + (i % 5) * .22) + i * .137) % 1, x = x0 + (i * 29.3) % (w + 20) - u * 12, y = y0 - 14 + u * (hh + 24); g.moveTo(x, y); g.lineTo(x - 2.4, y + 11); } g.stroke(); g.restore();
        lit(() => { for (let i = 0; i < 6; i++) glowAt('255,190,110', 48 + i * 55, 126, 30, 20, .22 + .05 * Math.sin(t * 2 + i)); glowAt('170,214,255', 606 + Math.sin(t * .9) * 5, 236, 70, 26, .14 + .06 * Math.sin(t * 1.7)); motes('220,236,255', 12, .35); }); meta.steam.forEach(([x, y], i) => steamAt(x, y + 2, i, 1));
      },
      breakroom() {
        /* 자판기 불빛 · 커피 김 · 창밖 밤비행기 */
        lit(() => { const a = .24 + .07 * Math.sin(t * 2.2), b = .24 + .07 * Math.sin(t * 1.7 + 2); glowAt('255,96,76', 28, 146, 64, 80, a); glowAt('96,150,255', 98, 146, 64, 80, b); glowAt('255,80,60', 34, 230, 90, 44, a * .7); glowAt('90,140,255', 118, 230, 90, 44, b * .7); glowAt('255,206,140', 268, 104, 150, 34, .16); });
        for (let i = 0; i < 12; i++) { const s = Math.sin(t * (1 + i * .23) + i * 5); if (s > .5) { g.fillStyle = `rgba(255,232,160,${(s - .5) * 1.8})`; g.fillRect(534 + (i * 37) % 112, 60 + (i * 11) % 22, 2, 2); } } { const u = (t * .06) % 1, x = 530 + u * 126; g.fillStyle = Math.sin(t * 7) > 0 ? '#ff6a5a' : '#fff'; if (x < 652) g.fillRect(x, 53 - u * 3, 2.4, 2.4); }
        clockAt(395, 72, '#4a2c18', 5.9, 4.7);
        steamAt(206, 118, 1, 1.1); steamAt(214, 116, 3, .8); lit(() => motes('255,206,140', 14, .4));
      },
      parking() {
        /* 형광등 깜빡임 · 지나가는 차 불빛 · 바닥 안개 · 비상구 초록 불 */
        const fl = (t % 5.3) < .3 && Math.sin(t * 60) > 0; lit(() => { [[121, 0], [365, fl ? 1 : 0]].forEach(([x, off]) => { if (!off) glowAt('226,240,255', x, 58, 96, 34, .4); }); glowAt('90,255,170', 650, 60, 60, 60, .18 + .06 * Math.sin(t * 2)); }); if (fl) { g.fillStyle = 'rgba(20,24,30,.6)'; g.fillRect(316, 48, 98, 14); }
        if (carT < 0 && t > nextCar) { carT = 0; carD = -carD; } if (carT >= 0) { carT += fdt * (RM ? .6 : 1); if (carT > 1) { carT = -1; nextCar = t + 3.2; } else { const x = carD > 0 ? -160 + carT * 980 : 820 - carT * 980, a = Math.sin(carT * 3.14); lit(() => { glowAt('255,240,196', x, 150, 170, 84, .42 * a); glowAt('255,240,196', x + carD * 60, 252, 230, 38, .24 * a); }); } }
        for (let i = 0; i < 4; i++) { g.globalAlpha = .11 + .04 * Math.sin(t * .7 + i); g.drawImage(soft('214,226,240'), ((i * 250 + t * (9 + i * 3)) % 1000) - 230, 250 + i * 62, 340, 110); } g.globalAlpha = 1;
        meta.carlights.forEach(([[x, y]], i) => { if (x < 0 || x > 640) return; lit(() => glowAt('255,236,170', x, y, 26, 22, .3 + .25 * Math.max(0, Math.sin(t * 1.3 + i * 2)))); });
      },
      plaza() {
        /* 흔들리는 나무 그늘 · 지나가는 구름 그늘 · 낙엽 */
        g.globalAlpha = .13; g.drawImage(cloudC, ((t * 26) % 1300) - 420, 190, 420, 240); g.drawImage(cloudC, ((t * 26 + 640) % 1300) - 420, 330, 380, 190); const sw = Math.sin(t * 1.1) * 6 + Math.sin(t * 2.7) * 2; g.globalAlpha = .2; g.drawImage(blotC, 10 + sw, 196, 220, 120); g.drawImage(blotC, 470 - sw * .8, 200, 220, 116); g.globalAlpha = 1;
        lit(() => { glowAt('255,226,160', 352, 100, 120, 66, .16 + .04 * Math.sin(t)); motes('255,236,180', 16, .5); });
        for (let k = 0; k < 13; k++) { const p = (t * (.07 + (k % 4) * .012) + k * .0769) % 1, x = -20 + ((k * 97) % 640) + p * 120 + Math.sin(t * 1.6 + k) * 16, y = 54 + p * 470, s = 3.4 + k % 3; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 2 + k) * 1.2 + k); g.scale(1, .35 + .65 * Math.abs(Math.sin(t * 2.4 + k))); g.globalAlpha = .9 * Math.min(1, (1 - p) * 4); g.fillStyle = LEAFC[k % 3]; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .85, s, 0); g.quadraticCurveTo(0, s * .85, -s, 0); g.fill(); g.restore(); } g.globalAlpha = 1;
      },
      workshop() {
        /* 색 조명 세 줄기가 무대를 훑고, 미러볼 빛점이 바닥을 천천히 돎 */
        lit(() => { [['255,120,190', 128, 0], ['255,226,140', 328, 2.1], ['120,190,255', 530, 4.2]].forEach(([c0, x, p]) => { const a = Math.sin(t * .8 + p) * (RM ? .1 : .42); g.save(); g.translate(x, 48); g.rotate(a); g.globalAlpha = .62; g.drawImage(beamOf(c0), -78, 0, 156, 176); g.restore(); glowAt(c0, x - Math.sin(a) * 190 + Math.sin(t * .37 + p) * 60, 330 + Math.sin(t * .53 + p * 2) * 90, 120, 48, .16); });
          const im = soft('255,255,255'); for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * (RM ? .04 : .16), r = 60 + (i * 53) % 270, x = 328 + Math.cos(a) * r * 1.1, y = 350 + Math.sin(a) * r * .5; if (x < 4 || x > 646 || y < 206) continue; g.globalAlpha = .2 + .12 * Math.sin(t * 2 + i); g.drawImage(im, x - 6, y - 3.4, 12, 6.8); } g.globalAlpha = 1; });
        meta.balloons.forEach(([x, y], i) => { if (x > 650) return; const by = y + 14 + Math.sin(t * 1.4 + i) * 3; for (let k = 0; k < 3; k++) { const bx = x + (k - 1) * 11 + Math.sin(t * .9 + i + k) * 1.5, yy = by + (k === 1 ? -7 : 0), c0 = [['#ff8a80', '#c8302a'], ['#ffe07a', '#d89a1a'], ['#86b8f8', '#2f68b8']][(k + i) % 3]; g.strokeStyle = 'rgba(240,240,240,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(bx, yy + 9); g.lineTo(x, y + 44); g.stroke(); g.fillStyle = c0[1]; g.beginPath(); g.ellipse(bx, yy, 7.6, 9.4, 0, 0, 7); g.fill(); g.fillStyle = c0[0]; g.beginPath(); g.ellipse(bx - 1.6, yy - 2, 5, 6.2, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(bx - 3, yy - 4.4, 1.4, 2.4, .4, 0, 7); g.fill(); } });
      },
      christmas() {
        /* 창밖 눈 · 전구 줄 · 트리 불 */
        const [[a, b0], [c2, d]] = meta.snow, b = Math.max(46, b0); g.save(); g.beginPath(); g.rect(a, b, c2 - a, d - b); g.clip(); g.fillStyle = '#fff'; for (let k = 0; k < 34; k++) { const x = a + ((k * 53.3 + Math.sin(t + k) * 8 + t * 5) % (c2 - a)), y = b + ((k * 31.7 + t * (13 + k % 5 * 5)) % (d - b)), s = 1.3 + (k % 3) * .7; g.globalAlpha = .9; g.fillRect(x, y, s, s); } g.restore(); g.globalAlpha = 1;
        g.strokeStyle = '#28402c'; g.lineWidth = 1.4; g.beginPath(); for (let i = 0; i < 5; i++) { const x = i * 132 - 6; g.moveTo(x, 47); g.quadraticCurveTo(x + 66, 73, x + 132, 47); } g.stroke(); const BC = ['255,206,90', '255,110,96', '120,204,255', '150,255,140'];
        for (let i = 0; i < 25; i++) { const u = (i % 5 + .5) / 5, x = Math.floor(i / 5) * 132 - 6 + u * 132, y = 47 + 4 * 13 * u * (1 - u) + 3, s = .5 + .5 * Math.sin(t * 2.6 + i * 1.9), c0 = BC[i % 4]; g.fillStyle = `rgb(${c0})`; g.beginPath(); g.ellipse(x, y, 2.4, 3.2, 0, 0, 7); g.fill(); g.globalCompositeOperation = 'lighter'; glowAt(c0, x, y, 13, 13, .25 + .65 * s); g.globalCompositeOperation = 'source-over'; }
        lit(() => { meta.lights.forEach(([x, y], i) => { if (y < 47 || x > 200) return; glowAt(BC[i % 4], x, y, 11, 11, Math.max(0, Math.sin(t * 3 + i * 1.7)) * .9); }); glowAt('255,226,150', 92, 120, 110, 100, .16 + .05 * Math.sin(t * 1.9)); glowAt('255,170,90', 330, 420, 330, 120, .08 + .03 * Math.sin(t * 1.3)); motes('214,232,255', 18, .5, .9); });
      }
    };
    function drawBg() {
      const im = ROOMC[room]; g.imageSmoothingEnabled = false; if (im) g.drawImage(im, 0, 0, W, H); else { g.fillStyle = '#3a3440'; g.fillRect(0, 0, W, H); }
      g.imageSmoothingEnabled = true; const m = meta, signs = () => { for (const s of SIGN[room] || []) g.drawImage(s[0], s[1], s[2], s[3], s[4]); }; if (room !== 'workshop') signs();
      if (m.win) m.win.forEach(([[a, b], [c2, d]]) => { for (let k = 0; k < 9; k++) { const s = Math.sin(t * (1.3 + k * .4) + k * 7), y = b + ((k * 23) % (d - b - 30)) + 6; if (s > .5 && y > 46) { g.fillStyle = `rgba(255,224,140,${(s - .5) * 1.7})`; g.fillRect(a + ((k * 37) % (c2 - a - 6)) + 3, y, 2, 2); } } });
      if (room === 'office') clockAt(492, 71, '#2a3038', 4.1, 5.6);
      AMB[room](); if (room === 'workshop') signs(); g.imageSmoothingEnabled = false;
    }

    /* ---------- 그리기: 사람들 ---------- */
    function drawOne(sp, F) { const e = sprite(sp, F || frameOf(sp)); let ox = 0;
      if (sp.pose === 'wrong' && sp.react > 0) ox = Math.round(Math.sin(sp.poseT * 40) * 1.5);
      g.drawImage(e.c, Math.round(sp.x) - 24 + ox, Math.round(sp.y) - 70); }
    function drawPeople() {
      const order = crowd.slice().sort((a, b) => a.y - b.y);
      g.fillStyle = 'rgba(20,14,10,.26)'; for (const sp of order) { g.beginPath(); g.ellipse(sp.x, sp.y - 1, 13, 4, 0, 0, 7); g.fill(); }
      if (hover && phase === 'play') { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(hover.x, hover.y - 1, 17, 6, 0, 0, 7); g.stroke(); }
      for (const sp of order) {
        drawOne(sp);
        if (sp.wrong && phase === 'play') { const x = sp.x + 15, y = sp.y - 70; g.fillStyle = '#7a1c1c'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.strokeStyle = '#ffd8cc'; g.lineWidth = 1.2; g.stroke(); g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 2.6, y - 2.6); g.lineTo(x + 2.6, y + 2.6); g.moveTo(x + 2.6, y - 2.6); g.lineTo(x - 2.6, y + 2.6); g.stroke(); }
      }
    }
    /* 놀란 사람 머리 위 "!"(찾은 뒤에만) */
    function drawMarks() { const BR = bubbles.map(b => bubbleRect(b.sp, b.s)), fs = FD.sp; g.imageSmoothingEnabled = true; for (const m of marks) { const u = t - m.at; if (u < 0 || u > 1.15) continue; const mb = [m.o.x - 9, m.o.y - 106, 18, 30]; if (hitBox(mb, [fs.x - 24, fs.y - 74, 48, 76]) || BR.some(r => hitBox(mb, [r[0], r[1], r[2], r[3] + 5]))) continue; const z = back(u / .16) * (u > .95 ? 1 - (u - .95) / .2 : 1), y = m.o.y - 78 - Math.abs(Math.sin(u * 7)) * 4 * Math.max(0, 1 - u * 1.4); if (z <= 0) continue; g.drawImage(markC, m.o.x - 8 * z, y - 24 * z, 16 * z, 24 * z); } }
    const TIER = [['바람', '200,240,255', 'ice'], ['불꽃', '255,150,70', 'orange'], ['금빛', '255,214,110', 'gold']];
    /* 발견: 조명이 내려오고 주변이 어두워짐 → 연속으로 찾을수록 바람 · 불꽃 · 금빛 결이 감쌈 */
    function drawFound() {
      const u = t - FD.at, sp = FD.sp, k = ease(u / .16), T0 = TIER[FD.tier], cy = sp.y - 36, a = clamp01(u / .2) * (u > 1.3 ? clamp01(1 - (u - 1.3) / .3) : 1);
      g.imageSmoothingEnabled = true; g.fillStyle = `rgba(12,8,26,${.44 * k})`; g.fillRect(-12, 0, W + 24, H);
      lit(() => { g.globalAlpha = k; const bw = (FD.boss ? 210 : 176) * (.5 + .5 * k), by = 30, bh = (sp.y - by) / .925; g.drawImage(beamOf('255,240,200'), sp.x - bw / 2, by, bw, bh); if (FD.tier === 2) { g.globalAlpha = .55 * k; g.drawImage(beamOf('255,206,96'), sp.x - bw * .7, by, bw * 1.4, bh); } g.globalAlpha = 1; glowAt(FD.tier === 2 ? '255,214,110' : '255,240,200', sp.x, sp.y - 2, 78 * k, 24 * k, .8); });
      if (FD.tier === 2) FXL.rays(g, sp.x, cy, 190, 'gold', .34 * a, RM ? .3 : t * .7); else if (FD.tier === 1) FXL.rays(g, sp.x, cy, 130, 'orange', .2 * a, RM ? .3 : -t * .6);
      const ring = front => { const n = 2 + FD.tier + (FD.streak > 1 ? 1 : 0), im = swirlOf(T0[1]); for (let i = 0; i < n; i++) { const v = (u * 1.5 + i / n) % 1, r = (30 + i * 5 + FD.tier * 5) * (.7 + .3 * k), y = sp.y - 4 - v * 74; g.save(); g.beginPath(); g.rect(sp.x - 90, front ? y : y - 60, 180, 60); g.clip(); g.globalAlpha = a * Math.sin(v * 3.14) * .95; g.translate(sp.x, y); g.scale(1, .32); g.rotate((RM ? 1 : 1 + u * 7) + i * 2); g.drawImage(im, -r * 1.1, -r * 1.1, r * 2.2, r * 2.2); g.restore(); } };
      ring(false); g.imageSmoothingEnabled = false; drawOne(sp); g.imageSmoothingEnabled = true; ring(true);
      if (!RM && u < 1.2 && Math.random() < .3 + FD.tier * .25) { const x = sp.x + MR(-34, 34), y = sp.y - MR(0, 60); if (FD.tier === 1) FXL.put({ k: 'glow', c: Math.random() < .5 ? 'orange' : 'gold', x, y: sp.y - 4, vx: MR(-14, 14), vy: -MR(60, 130), g: -90, s: MR(5, 10), life: .6 }); else FXL.put({ k: 'star', c: FD.tier ? 'gold' : 'ice', x, y, vx: MR(-20, 20), vy: -MR(20, 70), s: MR(5, 9), life: .6 }); }
    }
    /* 지부장을 찾은 순간: 찾은 사람 반대쪽에 네모 액자가 끼어듦 */
    function drawCutin() { const u = t - FD.at; if (!FD.boss || u < .25) return; const k = back((u - .25) / .24), out = clamp01((u - 1.35) / .2), left = FD.sp.x > 324, x = left ? 26 - 170 * (1 - k) - 170 * out : 500 + 170 * (1 - k) + 170 * out; bossFrame(FD.streak > 2 ? 'down' : 'shock', x, 396, 112); }
    function drawFx(dt) {
      /* 위치 힌트(완화): 넓은 범위에 희미한 빛 */
      if (relax && hintLv >= 2 && phase === 'play') { const tg = crowd.find(q => q.p.target), ox = Math.sin(R.target.uid * 1.7) * 60, oy = Math.cos(R.target.uid * 2.3) * 40; const a = .1 + .05 * Math.sin(t * 3); const gr = g.createRadialGradient(tg.x + ox, tg.y - 40 + oy, 10, tg.x + ox, tg.y - 40 + oy, 150); gr.addColorStop(0, `rgba(255,240,170,${a})`); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; g.fillRect(0, 50, 648, 498); }
      if (FD && (phase === 'found' || phase === 'trans')) { drawFound(); drawMarks(); }
      if (done && done !== 'win') drawWhere();
      FXL.draw(g); if (FD && phase === 'found') drawCutin();
      if (flash) { flash.t += dt; const a = Math.max(0, 1 - flash.t / .5); if (a > 0) { const z = 11 + 8 * (1 - back(flash.t / .16)); g.lineCap = 'round'; for (const [w, c0] of [[8, `rgba(60,10,10,${a})`], [4.4, `rgba(255,90,72,${a})`]]) { g.strokeStyle = c0; g.lineWidth = w; g.beginPath(); g.moveTo(flash.x - z, flash.y - z); g.lineTo(flash.x + z, flash.y + z); g.moveTo(flash.x + z, flash.y - z); g.lineTo(flash.x - z, flash.y + z); g.stroke(); } } }
      if (!done) drawBubbles(); FXL.drawPop(g);
    }
    function drawBubbles() {
      for (const b of bubbles) { const r = bubbleRect(b.sp, b.s), a = clamp01(Math.min(b.t / .12, (b.dur - b.t) / .25)), cover = crowd.some(o => o !== b.sp && hitBox(r, headBox(o))), lead = FD && phase === 'found' && b.sp === FD.sp;
        g.save(); const px = b.sp.x, py = r[1] + r[3] + 5, z = back(b.t / .15); g.translate(px, py); g.scale(z, z); g.translate(-px, -py); g.globalAlpha = a * (cover && !lead ? .45 : 1); g.fillStyle = 'rgba(20,12,10,.28)'; rr(r[0] + 1, r[1] + 2.5, r[2], r[3], 9); g.fill();
        g.fillStyle = lead ? '#fff1b8' : '#fffdf6'; g.strokeStyle = lead ? '#a86a14' : 'rgba(60,44,40,.75)'; g.lineWidth = 1.4; rr(r[0], r[1], r[2], r[3], 9); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(b.sp.x - 4.5, r[1] + r[3] - .8); g.lineTo(b.sp.x, r[1] + r[3] + 5); g.lineTo(b.sp.x + 4.5, r[1] + r[3] - .8); g.fill(); g.beginPath(); g.moveTo(b.sp.x - 4.5, r[1] + r[3] + .2); g.lineTo(b.sp.x, r[1] + r[3] + 5); g.lineTo(b.sp.x + 4.5, r[1] + r[3] + .2); g.stroke(); btx(b.s, r[0] + r[2] / 2, r[1] + 10.5, 11.5, '#3a2a22', 'center', 700, r[2] - 10); g.restore(); }
    }

    /* ---------- 그리기: 제목 띠(위) · 인상착의 카드(오른쪽) · 힌트 칸 ---------- */
    const BDX = i => 178 + i * 27, badgePop = [];
    function drawHud() {
      UI.length = 0; const pl = plan[ri] || plan[0], boss = pl.mode === 'FIND_BOSS', sec = done === 'time' ? 0 : Math.max(0, (c.limit - c.elapsed()) / 1000), low = sec < 10;
      const rn = ROOMN[room] || ['', ''];
      g.drawImage(layer('band', 640, 50, [room, mistakes].join(), () => {
        g.fillStyle = 'rgba(0,0,0,.4)'; rr(6, 9, 632, 40, 12); g.fill(); g.fillStyle = LG(g, 0, 8, 0, 46, '#3b3149', '#221b2e', '#17121f'); rr(4, 6, 632, 40, 12); g.fill(); g.strokeStyle = '#d8a24a'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = 'rgba(255,255,255,.13)'; rr(12, 8.5, 616, 1.6, .8); g.fill();
        btx(rn[0], 20, 19.5, 14.5, '#ffd486', 'left', 800); btx(rn[1], 20, 36, 11.5, '#d8cfe4', 'left', 600);
        g.fillStyle = mistakes ? 'rgba(200,50,44,.4)' : 'rgba(255,255,255,.08)'; rr(326, 14, 108, 24, 12); g.fill(); if (mistakes) { g.strokeStyle = '#ff9a86'; g.lineWidth = 1.2; g.stroke(); } btx(mistakes > ALLOW ? `실수 ${mistakes}번 · 끝` : `실수 ${mistakes} / ${ALLOW}번`, 380, 26.5, 13, mistakes ? '#ffd2c6' : '#efe8f6', 'center');
        btx('남은 시간', 470, 26.5, 12.5, '#d8cfe4', 'left', 600);
      }), 4, 2, 640, 50);
      /* 진행 점 = 사원증: 찾으면 그 사람 얼굴이 들어감 */
      for (let i = 0; i < plan.length; i++) { const x = BDX(i), f = foundList[i], filled = f && !(FD && phase === 'found' && i === foundList.length - 1 && t - FD.at < .62), cur = i === ri && !f, z = badgePop[i] ? 1 + .5 * Math.max(0, 1 - (t - badgePop[i]) / .3) : 1;
        g.drawImage(layer('bd' + i, 28, 38, [filled ? 1 : 0, cur ? 1 : 0].join(), () => { const TC = filled ? ['#9ad0f0', '#ffa04a', '#ffd86a'][f.tier] : cur ? '#ffe9b0' : 'rgba(255,255,255,.3)'; g.fillStyle = filled ? '#fffaf0' : 'rgba(255,255,255,.1)'; rr(3, 6, 22, 29, 4); g.fill(); g.strokeStyle = TC; g.lineWidth = filled || cur ? 2 : 1.3; g.stroke(); g.fillStyle = TC; rr(10, 3, 8, 5, 2); g.fill(); if (filled) { g.imageSmoothingEnabled = false; g.drawImage(f.c, 6, 0, 36, 34, 5, 9, 18, 17); g.fillStyle = '#4a8a5a'; rr(6, 28.5, 16, 4, 1.5); g.fill(); } else { btx(String(i + 1), 14, 21, 12.5, cur ? '#ffe9b0' : 'rgba(255,255,255,.55)', 'center', 800); } }), x - 14 * z, 27 - 19 * z, 28 * z, 38 * z); }
      const pu = low && !done && !RM ? 1 + .06 * Math.max(0, Math.sin(t * 9)) : 1; g.save(); g.translate(630, 27.5); g.scale(pu, pu); txt(`${sec.toFixed(1)}초`, 0, 0, 20, low ? '#ff8a7a' : '#fff6e2', 'right', 'rgba(16,10,20,.9)', 4); g.restore();
      /* 오른쪽: 인상착의 카드(전단) */
      if (!R) return; if (done) { const v = 1 - clamp01((t - endT) / .26); if (v <= 0) return; g.globalAlpha = v; g.drawImage(layers.card.c, 652, 4, 196, 372); if (layers.stat && !collapsed) g.drawImage(layers.stat.c, 656, 376, 192, 460); g.globalAlpha = 1; return; }
      const X = 656, Y = 8, CWd = 188, CH = collapsed ? 98 : 360, u = t - cardAt;
      const key = [ri, hintLv, collapsed].join(), im = layer('card', CWd + 8, 372, key, () => drawCard(4, 4, CWd, CH, boss));
      let sx = 0, sy = 0; if (FD && phase === 'found' && !RM) { const v = t - FD.at - .36; if (v > 0 && v < .22) { sx = Math.sin(v * 90) * 3 * (1 - v / .22); sy = 2 * (1 - v / .22); } }
      g.drawImage(im, X - 4 + sx, Y - 4 + sy, CWd + 8, 372); UI.push({ x: X + 156, y: Y + 2, w: 30, h: 27, fn: toggleCard });
      if (FD && (phase === 'found' || phase === 'trans')) { const k = (t - FD.at - .24) / .14; if (k > 0) drawStamp(stampOf('찾음', 112, 50, 30, '#cf2f28'), X + CWd / 2 + sx, (collapsed ? Y + 62 : Y + 142) + sy, -.17, k); }
      if (hintAt && t - hintAt < 1 && !collapsed) { const v = (t - hintAt); g.save(); g.beginPath(); g.rect(X, Y, CWd, CH); g.clip(); lit(() => glowAt('255,226,140', X + CWd * v, Y + 250, 60, 110, .6 * (1 - v))); g.restore(); }
      /* 앞 전단이 뜯겨 날아감 */
      if (prevCard && u < .42) { const v = ease(u / .42); g.save(); g.translate(X + 10, Y + 6); g.rotate((RM ? 0 : .55) * v); g.translate(-X - 10 + 60 * v, -Y - 6 - 430 * v * v); g.globalAlpha = 1 - v * .6; g.drawImage(prevCard, X - 4, Y - 4, CWd + 8, 372); g.restore(); }
      drawStatus(X, Y + CH + 8, CWd, boss);
    }
    function drawCard(X, Y, CWd, CH, boss) {
      const full = reveal.body, ac = boss ? '#d8a83a' : '#4f8fd8';
      g.fillStyle = 'rgba(0,0,0,.32)'; rr(X + 2, Y + 3, CWd, CH, 12); g.fill(); g.fillStyle = LG(g, 0, Y, 0, Y + CH, '#fffaee', '#f6ecd6'); rr(X, Y, CWd, CH, 12); g.fill();
      g.save(); rr(X, Y, CWd, CH, 12); g.clip(); g.fillStyle = 'rgba(140,100,50,.06)'; for (let i = 0; i < 60; i++) g.fillRect(X + (i * 47) % CWd, Y + 34 + (i * 89) % CH, 14, 1); g.fillStyle = LG(g, 0, Y, 0, Y + 31, boss ? '#4a3a62' : '#33507e', boss ? '#231a38' : '#1a2b4a'); g.fillRect(X, Y, CWd, 31); g.fillStyle = ac; g.fillRect(X, Y + 30, CWd, 2.4); g.restore(); rr(X, Y, CWd, CH, 12); g.strokeStyle = ac; g.lineWidth = 2.5; g.stroke();
      btx('인상착의', X + 12, Y + 16.5, 15.5, '#fff6e2', 'left', 800); g.fillStyle = LG(g, 0, Y + 6, 0, Y + 25, boss ? '#ffd97a' : '#a8d2ff', ac); rr(X + 82, Y + 6, 72, 19, 9.5); g.fill(); btx(boss ? TX.modeBoss : TX.modeEmp, X + 118, Y + 16, 11.5, '#1d1a24', 'center', 800);
      g.fillStyle = 'rgba(255,255,255,.18)'; rr(X + 160, Y + 6, 22, 19, 6); g.fill(); g.fillStyle = '#fff6e2'; g.beginPath(); if (collapsed) { g.moveTo(X + 166, Y + 13); g.lineTo(X + 176, Y + 13); g.lineTo(X + 171, Y + 19); } else { g.moveTo(X + 166, Y + 18); g.lineTo(X + 176, Y + 18); g.lineTo(X + 171, Y + 12); } g.fill();
      const nm = boss ? S.SPOT_BOSS.display : R.target.name; btx('찾을 인물', X + 12, Y + 45, 11.5, '#8a7a6a', 'left', 600); btx(nm, X + 12, Y + 63.5, 17.5, '#2b2340', 'left', 800, CWd - (collapsed ? 80 : 24));
      const lines = R.clues.map(q => [q.word, false]); if (hintLv >= 1 && hintClues[0]) lines.push([hintClues[0].word, true]); if (hintLv >= 3 && hintClues[1]) lines.push([hintClues[1].word, true]);
      /* 초상: 1 · 2라운드(완화는 늘) 전신, 이후 얼굴만 */
      const pc = getPortrait(); g.imageSmoothingEnabled = false;
      if (collapsed) { g.fillStyle = '#efe2c8'; rr(X + 128, Y + 38, 50, 52, 8); g.fill(); g.drawImage(pc, 6, 0, 36, 34, X + 135, Y + 47, 36, 34); btx(`특징 ${lines.length}개`, X + 12, Y + 84, 12, '#6a5a4a'); return; }
      g.fillStyle = LG(g, 0, Y + 76, 0, Y + 208, '#e2d6bf', '#f4ead6'); rr(X + 12, Y + 76, CWd - 24, 132, 8); g.fill(); g.strokeStyle = 'rgba(120,90,50,.35)'; g.lineWidth = 1.2; g.stroke();
      g.strokeStyle = 'rgba(120,90,50,.16)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 5; i++) { g.moveTo(X + 14, Y + 76 + i * 26.4); g.lineTo(X + CWd - 14, Y + 76 + i * 26.4); } g.stroke();
      if (full) g.drawImage(pc, 0, 0, 48, 72, X + CWd / 2 - 42, Y + 78, 84, 126);
      else { g.drawImage(pc, 6, 0, 36, 34, X + CWd / 2 - 54, Y + 80, 108, 102); btx('얼굴만 공개', X + CWd / 2, Y + 196, 12, '#8a7a6a', 'center'); }
      g.imageSmoothingEnabled = true;
      /* 단서 줄: 긴 말은 두 줄로 */
      btx('특징', X + 12, Y + 223, 12, '#8a7a6a', 'left'); const rows = []; for (const [w, extra] of lines) wrapW(w, 13, CWd - 38, 700).forEach((l, i) => rows.push([l, extra, i === 0]));
      /* 아직 안 열린 추가 단서 칸 */
      const wait = hintClues.filter((q, i) => q && hintLv < (i ? 3 : 1)).length; for (let i = 0; i < wait && rows.length < 6; i++) rows.push(null);
      const gap = Math.min(20, 106 / Math.max(1, rows.length - 1)); rows.forEach((q, i) => { const y = Y + 242 + i * gap; if (!q) { g.strokeStyle = 'rgba(120,90,50,.45)'; g.lineWidth = 1.2; g.setLineDash([4, 3]); rr(X + 12, y - gap / 2 + 2, CWd - 24, gap - 4, 4); g.stroke(); g.setLineDash([]); btx('추가 단서', X + CWd / 2, y, 11, 'rgba(110,84,50,.8)', 'center', 600); return; } const [w, extra, head] = q; if (extra) { g.fillStyle = 'rgba(255,196,80,.35)'; rr(X + 10, y - gap / 2 + .5, CWd - 20, gap - 1, 4); g.fill(); } if (head) { g.fillStyle = extra ? '#d88a1a' : ac; g.beginPath(); g.arc(X + 17, y, 3, 0, 7); g.fill(); } btx(w, X + 26, y, gap < 15 ? 12 : 13, extra ? '#9a5206' : '#2b2340', 'left', 700, CWd - 36); });
    }
    function drawStatus(X, Y, CWd, boss) {
      const hh = H - 8 - Y; if (hh < 40) return;
      const nxt = hintLv === 0 ? C.FIRST_HINT_TIME : hintLv === 1 ? C.SECOND_HINT_TIME : hintLv === 2 ? C.FINAL_HINT_TIME : 0, prv = hintLv === 1 ? C.FIRST_HINT_TIME : hintLv === 2 ? C.SECOND_HINT_TIME : 0, left = Math.max(0, nxt - rt).toFixed(0);
      const msg = phase === 'found' || phase === 'trans' ? (ri + 1 < plan.length ? '발견! 다음 전단으로 넘어갑니다.' : '발견! 모두 찾았습니다.') : hintLv >= 2 && zone ? zone : hintLv >= 1 ? '카드에 추가 단서가 생겼습니다.' : '카드와 같은 사람을 찾아 누르세요.', warn = phase === 'play' && mistakes >= ALLOW;
      g.drawImage(layer('stat', CWd + 4, 460, [hh, nxt ? left : 'x', msg, warn, loupe].join(), () => {
        g.fillStyle = LG(g, 0, 0, 0, hh, '#322a40', '#1a1524'); rr(1, 1, CWd - 2, hh - 2, 12); g.fill(); g.strokeStyle = 'rgba(216,162,74,.7)'; g.lineWidth = 1.4; g.stroke();
        btx('힌트', 12, 18, 13, '#ffcf7a', 'left', 800); btx(nxt ? `다음 힌트 ${left}초` : '힌트 모두 공개', CWd - 12, 18, 11.5, '#d8cfe4', 'right', 600);
        let y = 50; for (const l of wrapW(msg, 13, CWd - 24, 700)) { btx(l, 12, y, 13, hintLv >= 2 && zone && phase === 'play' ? '#ffe08a' : '#fbf3e4'); y += 18; } if (warn && y < hh - 44) btx('한 번 더 틀리면 끝나요.', 12, y + 2, 12.5, '#ff9f8c');
        if (!touchUI && hh > 90) { const by = hh - 34; g.fillStyle = loupe ? LG(g, 0, by, 0, by + 24, '#ffdc8a', '#e0982a') : 'rgba(255,255,255,.14)'; rr(12, by, CWd - 24, 24, 8); g.fill(); btx(loupe ? '돋보기 켜짐 (Q)' : '돋보기 (Q)', CWd / 2, by + 12.5, 12.5, loupe ? '#1d1a24' : '#fbf3e4', 'center'); }
      }), X, Y, CWd + 4, 460);
      /* 다음 힌트까지 차오르는 줄 */
      g.fillStyle = 'rgba(255,255,255,.14)'; rr(X + 12, Y + 30, CWd - 24, 5, 2.5); g.fill(); const k = nxt ? clamp01((rt - prv) / (nxt - prv)) : 1; if (k > .03) { g.fillStyle = nxt ? '#ffc85a' : '#8fd49a'; rr(X + 12, Y + 30, (CWd - 24) * k, 5, 2.5); g.fill(); }
      if (!touchUI && hh > 90) UI.push({ x: X + 12, y: Y + hh - 34, w: CWd - 24, h: 24, fn: toggleLoupe });
    }
    /* ---------- 셔터(라운드 사이) ---------- */
    const [shutC] = (() => { const [k, q] = mk(W, H, 1); for (let y = 0; y < H - 26; y += 18) { q.fillStyle = LG(q, 0, y, 0, y + 18, '#8b94a4', [.18, '#c6cedb'], [.55, '#7c8696'], '#4a5362'); q.fillRect(0, y, W, 18); q.fillStyle = 'rgba(20,24,36,.6)'; q.fillRect(0, y + 16.6, W, 1.4); } q.fillStyle = LG(q, 0, H - 26, 0, H, '#5a6474', '#2c3340'); q.fillRect(0, H - 26, W, 26); for (let x = -20; x < W; x += 40) { q.fillStyle = '#e8b030'; q.beginPath(); q.moveTo(x, H - 4); q.lineTo(x + 18, H - 4); q.lineTo(x + 34, H - 20); q.lineTo(x + 16, H - 20); q.fill(); }
      q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(188, 226, 284, 92); q.fillStyle = LG(q, 0, 218, 0, 312, '#33507e', '#16243f'); q.fillRect(184, 220, 280, 90); q.strokeStyle = '#ffd486'; q.lineWidth = 3; q.strokeRect(188, 224, 272, 82); q.fillStyle = '#ffd486'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `800 27px ${BF}`; q.fillText('다음 전단 준비 중', 324, 252); q.fillStyle = '#e6eefb'; q.font = `600 15px ${BF}`; q.fillText('지력상사 총무팀', 324, 284); return [k]; })();
    let shutHit = false;
    function drawShutter() {
      let k = 0; if (FD && (phase === 'found' || phase === 'trans') && ri + 1 < plan.length) k = clamp01((t - FD.at - 1.22) / .4); else if (fadeDir < 0) k = fade; if (k <= 0) { shutHit = false; return; }
      const e = fadeDir < 0 ? ease(k) : k * k * k, y = -H * (1 - e); g.drawImage(shutC, 0, y, W, H); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + H, W, 7);
      if (e > .985 && !shutHit && fadeDir >= 0) { shutHit = true; SND.shut(); if (!RM) shake = .16; }
    }
    /* ---------- 끝 장면 ---------- */
    const FACE = p => toCanvas(PT.paint(S.spotLook(p), { dir: 'F', walk: -1, pose: 'idle', t: 0, expr: 'normal' }));
    const whereOf = tg => { let best = meta.landmarks[0]; for (const L of meta.landmarks) if (Math.abs(L[1] - tg.x) < Math.abs(best[1] - tg.x)) best = L; const w = meta.walk, f = (tg.y - w.y0) / (w.y1 - w.y0); return `${best[0].replace(/ (앞|옆)$/, '')} 쪽 ${f < .34 ? '뒤편' : f < .67 ? '가운데' : '앞편'}`; };
    /* 성공: 코르크판에 찾은 사람 전단이 한 장씩 */
    function posterOf(f, i) {
      const w = 122, hh = 184, [k] = mk(w + 8, hh + 8), o = g; g = k.getContext('2d'); try { const ac = f.boss ? '#c8932c' : '#3f78bd'; g.fillStyle = 'rgba(30,12,4,.35)'; g.fillRect(5, 7, w, hh); g.fillStyle = LG(g, 0, 0, 0, hh, '#fffaec', '#f3e4c4'); g.fillRect(1, 2, w, hh); g.strokeStyle = 'rgba(120,80,30,.45)'; g.lineWidth = 1; g.strokeRect(1.5, 2.5, w - 1, hh - 1); g.fillStyle = ac; g.fillRect(7, 14, w - 12, 20); btx(`${i + 1}라운드`, w / 2 + 1, 24.5, 13, '#fff', 'center', 800);
        g.fillStyle = '#e4d6ba'; g.fillRect(12, 39, w - 22, 78); g.imageSmoothingEnabled = false; g.drawImage(f.c, 6, 0, 36, 34, 21, 44, 81, 76.5 - 4); g.imageSmoothingEnabled = true; btx(f.name, w / 2 + 1, 131, 14.5, '#2b2340', 'center', 800, w - 12); btx(`${f.sec.toFixed(1)}초`, w / 2 + 1, 157, 22, '#c8322a', 'center', 800); if (f.fast) btx('가장 빨리 찾음', w / 2 + 1, 176, 11.5, '#a8650a', 'center', 700); } finally { g = o; } return k;
    }
    const [corkC] = (() => { const [k, q] = mk(784, 512, 1); q.fillStyle = 'rgba(0,0,0,.45)'; q.beginPath(); q.roundRect(6, 10, 774, 500, 10); q.fill(); q.fillStyle = LG(q, 0, 0, 0, 500, '#9a6232', '#6a3c1a', '#4a2710'); q.beginPath(); q.roundRect(0, 0, 774, 500, 10); q.fill(); q.fillStyle = 'rgba(255,220,160,.35)'; q.fillRect(8, 2, 758, 2); q.fillStyle = LG(q, 0, 14, 774, 486, '#d8a468', '#c68e52', '#b27a40'); q.fillRect(14, 14, 746, 472); for (let i = 0; i < 2600; i++) { q.fillStyle = Math.random() < .55 ? 'rgba(110,64,24,.28)' : 'rgba(255,226,170,.25)'; q.fillRect(14 + Math.random() * 744, 14 + Math.random() * 470, 1 + Math.random() * 2, 1 + Math.random() * 1.6); } q.fillStyle = LG(q, 0, 14, 0, 40, 'rgba(40,16,4,.5)', 'rgba(40,16,4,0)'); q.fillRect(14, 14, 746, 26); q.fillStyle = LG(q, 14, 0, 34, 0, 'rgba(40,16,4,.35)', 'rgba(40,16,4,0)'); q.fillRect(14, 14, 20, 472); return [k]; })();
    const PIN = ['#e0403a', '#3f8ae0', '#f0b428', '#4aa85a', '#b05ad0']; let posters = [], endC = null, whoC = null, side = 'R', endSay = '';
    const wx = i => { const n = posters.length, p = n > 4 ? 142 : 176; return 426 + (i - (n - 1) / 2) * p; };
    function setupWin() {
      const best = Math.min(...foundList.map(f => f.sec)), sum = foundList.reduce((a, f) => a + f.sec, 0); { const b1 = foundList.filter(f => f.sec.toFixed(1) === best.toFixed(1)); foundList.forEach(f => { f.fast = foundList.length > 1 && b1.length === 1 && f === b1[0]; }); } posters = foundList.map(posterOf);
      endSay = mistakes ? '한 번 헛짚고도 다 찾았군. 퇴근하게.' : sum < 14 ? '벌써 다 찾았나? 눈이 아주 매섭군!' : sum < 32 ? '변장까지 했는데 소용없군. 통과!' : '끈기가 대단하군. 다 찾았으니 가게.';
      endC = mk(470, 150)[0]; const o = g; g = endC.getContext('2d'); try { g.fillStyle = 'rgba(30,12,4,.35)'; g.fillRect(6, 8, 460, 138); g.fillStyle = LG(g, 0, 0, 0, 140, '#ffffff', '#f2eee4'); g.fillRect(2, 2, 460, 138); g.fillStyle = '#33507e'; g.fillRect(2, 2, 460, 28); btx('인물 찾기 보고서', 18, 17, 15.5, '#fff', 'left', 800); const rows = [['찾은 사람', `${foundList.length}명`], ['찾는 데 걸린 시간', `${sum.toFixed(1)}초`], ['잘못 누름', mistakes ? `${mistakes}번` : '없음']]; rows.forEach(([a, b], i) => { const y = 50 + i * 33; btx(a, 18, y, 13.5, '#6a6272', 'left', 600); btx(b, 258, y, 18, i === 2 && mistakes ? '#c8322a' : '#2b2340', 'right', 800); g.fillStyle = 'rgba(60,50,80,.18)'; if (i < 2) g.fillRect(18, y + 16, 240, 1); }); } finally { g = o; }
      foundList.forEach((f, i) => c.after(180 + i * 190, () => { SND.pin(i); FXL.burst(wx(i), 112, 7, { c: ['white', 'gold'], sp: 110, life: .35, s: 2.4 }); if (f.boss) FXL.ring(wx(i), 170, 70, 'gold', 5, .4); }));
      const at = 180 + foundList.length * 190 + 160; c.after(at, () => { SND.stamp(); if (!RM) shake = .22; FXL.flare(682, 416, 110, 'red', .3, .5); FXL.burst(682, 416, 18, { k: 'ink', c: ['#d0342c', '#a82018'], sp: 170, g: 300, s: 2.6, life: .5 }); }); c.after(at + 220, () => { for (const x of RM ? [426] : [150, 426, 700]) FXL.confetti(x, 60, RM ? 14 : 24, 240, 60); if (!mistakes && !RM) { FXL.firework(90, 90, 'gold'); FXL.firework(764, 100, 'pink'); } });
    }
    function drawWin() {
      const u = t - endT, k = ease(u / .26), y0 = 22 - 540 * (1 - k); g.fillStyle = `rgba(14,8,22,${.66 * k})`; g.fillRect(-12, 0, W + 24, H); if (!RM) FXL.rays(g, 426, 250, 520, 'gold', .3 * k, t * .16);
      g.imageSmoothingEnabled = true; g.drawImage(corkC, 39, y0, 784, 512);
      const ribbon = () => { g.save(); g.translate(0, y0 - 22); g.fillStyle = 'rgba(40,16,4,.4)'; rr(246, 44, 366, 44, 6); g.fill(); g.fillStyle = LG(g, 0, 38, 0, 82, '#fff3c4', '#ffd36a', '#eeac34'); rr(242, 39, 366, 44, 6); g.fill(); g.strokeStyle = '#7a4a10'; g.lineWidth = 2; g.stroke(); btx('숨은 사람을 모두 찾았습니다!', 425, 62, 21, '#4a2408', 'center', 800); g.restore(); };
      posters.forEach((p, i) => { const v = (u - .1 - i * .19) / .2; if (v <= 0) return; const z = 1 + (1 - ease(v)) * .7, x = wx(i), rot = [-.035, .02, -.015, .03, -.025][i]; g.save(); g.globalAlpha = clamp01(v * 2); g.translate(x, 104); g.rotate(rot * ease(v)); g.scale(z, z); g.drawImage(p, -62, -4, 130, 192); g.restore(); if (v > .8) { g.fillStyle = 'rgba(30,10,4,.4)'; g.beginPath(); g.ellipse(x + 3, 111, 6, 4, 0, 0, 7); g.fill(); g.fillStyle = PIN[i]; g.beginPath(); g.arc(x, 107, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 2, 105, 2, 0, 7); g.fill(); } });
      const v = ease((u - .3) / .3); if (v > 0) { g.globalAlpha = v; g.drawImage(endC, 329, 334 + 30 * (1 - v), 470, 150); g.globalAlpha = 1; bossFrame(mistakes ? 'smug' : foundList.reduce((a, f) => a + f.sec, 0) < 14 ? 'shock' : 'smug', 76, 356 + 30 * (1 - v), 116); g.fillStyle = '#4a2a10'; rr(80, 474 + 30 * (1 - v), 108, 20, 4); g.fill(); btx('지부장 지피티', 134, 484.5 + 30 * (1 - v), 12.5, '#ffe2a0', 'center', 700); }
      const w = back((u - .75) / .22); if (w > 0) { g.save(); g.translate(204, 392); g.scale(w, w); g.fillStyle = '#fffdf6'; g.strokeStyle = '#4a2a18'; g.lineWidth = 1.8; rr(8, -38, 108, 84, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(9, -8); g.lineTo(-3, 0); g.lineTo(9, 8); g.fill(); g.beginPath(); g.moveTo(8, -8); g.lineTo(-3, 0); g.lineTo(8, 8); g.stroke(); const L = wrapW(endSay, 13, 96, 700); L.forEach((l, i) => btx(l, 62, 4.5 + (i - (L.length - 1) / 2) * 18, 13, '#2a1a14', 'center', 700)); g.restore(); }
      drawStamp(stampOf('전원 검거', 184, 72, 34, '#cf2f28'), 688, 420, -.12, (u - .32 - posters.length * .19) / .14); FXL.draw(g); ribbon();
    }
    /* 실패: 찾던 사람이 있던 자리에 조명, 옆에는 왜 놓쳤는지 카드 */
    const SLOT = { hair: '머리', top: '윗옷', bottom: '아래옷', hat: '모자', held: '소지품', back: '등', glasses: '안경', goggles: '고글', beard: '수염', patch: '안대', mask: '마스크' };
    function setupFail(kind) {
      const tg = crowd.find(q => q.p.target); if (!tg) return; side = tg.x >= 400 ? 'L' : 'R'; const PW = 330, PH = 446, tn = R.mode === 'FIND_BOSS' ? S.SPOT_BOSS.display : R.target.name, miss = kind === 'miss' && lastWrong; const FT = FACE(R.target), FW = miss ? FACE(lastWrong.p) : null;
      endC = mk(PW + 10, PH + 10)[0]; const o = g; g = endC.getContext('2d'); try {
        g.fillStyle = 'rgba(0,0,0,.45)'; rr(5, 7, PW, PH, 14); g.fill(); g.fillStyle = LG(g, 0, 0, 0, PH, '#fffbf0', '#f3e8d2'); rr(2, 2, PW, PH, 14); g.fill(); g.save(); rr(2, 2, PW, PH, 14); g.clip(); g.fillStyle = miss ? LG(g, 0, 0, 0, 44, '#e2574a', '#a82a22') : LG(g, 0, 0, 0, 44, '#4a689c', '#22355e'); g.fillRect(0, 0, PW + 4, 44); g.restore(); rr(2, 2, PW, PH, 14); g.strokeStyle = miss ? '#7a1812' : '#16243f'; g.lineWidth = 3; g.stroke();
        btx(miss ? '다른 사람을 눌렀습니다' : `${ri + 1}라운드에서 시간 끝`, PW / 2 + 2, 24, 18.5, '#fff', 'center', 800);
        const card = (x, w, f, head, nm, c0) => { g.fillStyle = '#fffef8'; rr(x, 54, w, 164, 8); g.fill(); g.strokeStyle = c0; g.lineWidth = 2.4; g.stroke(); g.fillStyle = c0; rr(x, 54, w, 24, 8); g.fill(); g.fillRect(x, 68, w, 10); btx(head, x + w / 2, 66.5, 12.5, '#fff', 'center', 700); g.imageSmoothingEnabled = false; g.drawImage(f, x + w / 2 - 36, 82, 72, 108); g.imageSmoothingEnabled = true; btx(nm, x + w / 2, 204, 13.5, '#2b2340', 'center', 800, w - 10); };
        const TT = S.spotTraits(R.target), cl = R.clues.concat(hintLv >= 1 && hintClues[0] ? [hintClues[0]] : [], hintLv >= 3 && hintClues[1] ? [hintClues[1]] : []);
        if (miss) {
          card(16, 146, FW, '내가 누른 사람', lastWrong.p.name, '#c23a30'); card(172, 146, FT, '찾던 사람', tn, '#2f8a56');
          const WT = S.spotTraits(lastWrong.p), rows = cl.map(q => { const hit = Object.values(WT).some(w => w.key === q.key), mine = WT[q.slot]; return { ok: hit, slot: SLOT[q.slot] || '장식', a: hit ? q.word : mine ? mine.word.replace(/^.*색 민머리$/, '민머리') : '없음', b: q.word }; }).sort((a, b) => a.ok - b.ok), bad = rows.filter(q => !q.ok).length, show = rows.slice(0, 4);
          btx(bad === rows.length ? `카드의 특징 ${bad}개가 모두 달랐어요` : bad ? `카드의 특징 ${rows.length}개 가운데 ${bad}개가 달랐어요` : '닮았지만 다른 사람이었어요', PW / 2 + 2, 236, 13.5, '#5a3a2a', 'center', 700);
          const rh = 194 / Math.max(3, show.length); show.forEach((q, i) => { const y = 250 + i * rh, m = y + rh / 2 - 2; g.fillStyle = q.ok ? 'rgba(60,140,90,.1)' : 'rgba(210,60,48,.12)'; rr(12, y, PW - 20, rh - 5, 7); g.fill(); g.fillStyle = q.ok ? '#6a9a7a' : '#c23a30'; rr(PW / 2 - 25, m - 11, 54, 22, 11); g.fill(); btx(q.slot, PW / 2 + 2, m + .5, 12, '#fff', 'center', 700); [[q.a, 72, q.ok ? '#3f6a4e' : '#b02a20'], [q.b, 262, '#2a6a44']].forEach(([s, x, c0]) => { const L = wrapW(s, 12.5, 108, 700); L.slice(0, 2).forEach((l, j) => btx(l, x, m + .5 + (j - (Math.min(2, L.length) - 1) / 2) * 16, 12.5, c0, 'center', 700, 116)); }); });
        } else {
          card(16, 120, FT, '못 찾은 사람', tn, '#33507e'); btx('이런 사람이었어요', 150, 68, 13.5, '#5a4a3a', 'left', 700); let y = 92; for (const q of cl.slice(0, 5)) for (const [j, l] of wrapW(q.word, 13, 158, 700).entries()) { if (!j) { g.fillStyle = '#4f8fd8'; g.beginPath(); g.arc(155, y, 3, 0, 7); g.fill(); } if (y < 216) btx(l, 164, y, 13, '#2b2340', 'left', 700); y += 19; }
          /* 라운드마다 쓴 시간 줄 */
          btx('시간을 쓴 곳', 18, 240, 13.5, '#5a4a3a', 'left', 700); const secs = foundList.map(f => f.sec).concat([rt]), tot = secs.reduce((a, b) => a + b, 0) || 1, mx = Math.max(...secs, 1), bh = Math.min(38, 158 / plan.length); for (let i = secs.length; i < plan.length; i++) { const yy = 256 + i * bh; btx(`${i + 1}라운드`, 18, yy + 11, 12.5, '#8f8798', 'left', 700); g.strokeStyle = 'rgba(60,60,100,.35)'; g.lineWidth = 1.2; g.setLineDash([4, 3]); rr(74.5, yy + 2.5, 175, 17, 5); g.stroke(); g.setLineDash([]); btx('못 가 본 라운드', 162, yy + 11.2, 11.5, '#7d758a', 'center', 600); } secs.forEach((s, i) => { const yy = 256 + i * bh, last = i === secs.length - 1, w = Math.max(6, 172 * s / mx); btx(`${i + 1}라운드`, 18, yy + 11, 12.5, '#4a4254', 'left', 700); g.fillStyle = 'rgba(40,40,80,.1)'; rr(74, yy + 2, 176, 18, 5); g.fill(); g.fillStyle = last ? LG(g, 0, yy, 0, yy + 20, '#f07a66', '#c23a30') : LG(g, 0, yy, 0, yy + 20, '#7ac0ee', '#3f7ec0'); rr(75, yy + 2.5, w, 17, 4.5); g.fill(); btx(`${s.toFixed(1)}초`, 318, yy + 11, 13, last ? '#b02a20' : '#2b2340', 'right', 800); if (last) btx('못 찾음', w > 60 ? 76 + w / 2 : 84 + w, yy + 11.2, 11.5, w > 60 ? '#fff' : '#b02a20', w > 60 ? 'center' : 'left', 700); });
          btx(foundList.length ? `${plan.length}명 중 ${foundList.length}명까지 찾았어요` : '아직 한 명도 찾지 못했어요', PW / 2 + 2, PH - 18, 14, '#5a3a2a', 'center', 800);
        }
      } finally { g = o; }
      whoC = tn; bubbles = []; stage.classList.add('sp-fin'); if (kind === 'time') { tg.pose = 'found'; tg.dir = 'F'; tg.mv = null; tg.poseT = 0; } else { tg.dir = 'F'; tg.mv = null; tg.pose = 'idle'; } if (lastWrong && kind === 'miss') { lastWrong.dir = 'F'; }
      failWhy = kind === 'miss' ? `다른 사람을 눌렀습니다.\n${S.josa(tn, '은', '는')} ${whereOf(tg)}에 있었습니다.` : `시간 안에 찾지 못했습니다.\n${S.josa(tn, '은', '는')} ${whereOf(tg)}에 있었습니다.`;
      c.after(420, () => { SND.spotOn(); FXL.ring(tg.x, tg.y - 36, 84, kind === 'miss' ? 'green' : 'blue', 7, .6); FXL.burst(tg.x, tg.y - 36, 12, { c: ['white', 'gold'], sp: 120, life: .5 }); });
    }
    function tagAt(s, x, y, c0, c1, up) { g.font = `800 12.5px ${BF}`; const w = g.measureText(s).width + 18, X = Math.max(side === 'L' ? 350 : 6, Math.min((side === 'L' ? 648 : 502) - w, x - w / 2)); g.fillStyle = 'rgba(0,0,0,.35)'; rr(X + 1, y - 10, w, 23, 8); g.fill(); g.fillStyle = c0; rr(X, y - 12, w, 23, 8); g.fill(); g.strokeStyle = c1; g.lineWidth = 1.6; g.stroke(); g.fillStyle = c1; g.beginPath(); if (up) { g.moveTo(x - 5, y - 13); g.lineTo(x, y - 19); g.lineTo(x + 5, y - 13); } else { g.moveTo(x - 5, y + 12); g.lineTo(x, y + 18); g.lineTo(x + 5, y + 12); } g.fill(); btx(s, X + w / 2, y, 12.5, '#fff', 'center', 800); }
    function drawWhere() {
      const u = t - endT, tg = crowd.find(q => q.p.target); if (!tg) return; const miss = done === 'miss', k = ease((u - .38) / .22), d = ease(u / .3); let swap = false; g.fillStyle = miss ? `rgba(30,8,10,${.6 * d})` : `rgba(6,12,36,${.68 * d})`; g.fillRect(-12, 0, W + 24, H); g.imageSmoothingEnabled = true;
      if (k > 0) { lit(() => { g.globalAlpha = k; const c0 = miss ? '220,255,220' : '206,226,255'; g.drawImage(beamOf(c0), tg.x - 92, 30, 184, (tg.y - 30) / .925); g.drawImage(beamOf(c0), tg.x - 60, 30, 120, (tg.y - 30) / .925); g.globalAlpha = 1; glowAt(c0, tg.x, tg.y - 2, 76, 22, .8 * k); }); const z = 1 + (1 - k) * .8 + .04 * Math.sin(t * 5); g.strokeStyle = miss ? '#8df0ac' : '#a8d0ff'; g.lineWidth = 3; g.globalAlpha = k; g.beginPath(); g.ellipse(tg.x, tg.y - 36, 30 * z, 50 * z, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      g.imageSmoothingEnabled = false; if (miss && lastWrong && !(side === 'L' ? lastWrong.x < 380 : lastWrong.x > 470)) { drawOne(lastWrong); g.strokeStyle = '#ff7a66'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(lastWrong.x, lastWrong.y - 36, 28, 47, 0, 0, 7); g.stroke(); } drawOne(tg); g.imageSmoothingEnabled = true;
      if (miss && lastWrong) { const cov = side === 'L' ? lastWrong.x < 380 : lastWrong.x > 470; swap = !cov && Math.abs(lastWrong.x - tg.x) < 124 && tg.y - lastWrong.y > 12 && tg.y - lastWrong.y < 156; if (!cov) tagAt('내가 누른 사람', lastWrong.x, swap ? lastWrong.y - 102 : Math.min(H - 14, lastWrong.y + 24), '#a82a22', '#ffb0a0', !swap); } if (k > .6) tagAt(miss ? '찾던 사람은 여기' : '저 여기 있었는데요…', tg.x, swap ? Math.min(H - 14, tg.y + 28) : tg.y - 102, miss ? '#22724a' : '#2f4f8a', miss ? '#a8f0c0' : '#b8d8ff', swap);
    }
    function drawFail() { if (!endC) return; const u = t - endT, k = ease((u - .15) / .3); if (k <= 0) return; const x = side === 'L' ? 10 - 360 * (1 - k) : 510 + 360 * (1 - k); g.imageSmoothingEnabled = true; g.drawImage(endC, x, 74, 340, 456); if (done === 'miss' && u > .55) { const v = back((u - .55) / .16), X = x + 144, Y = 74 + 92; g.save(); g.translate(X, Y); g.scale(v, v); g.fillStyle = '#c23a30'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.stroke(); g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, -4); g.lineTo(4, 4); g.moveTo(4, -4); g.lineTo(-4, 4); g.stroke(); g.translate(156, 0); g.fillStyle = '#2f8a56'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 12, 0, 7); g.fill(); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 5, 0, 7); g.stroke(); g.restore(); } }
    function drawBanner() {
      if (!banner || done) return; const d = banner.big ? 1.25 : 1.3; if (banner.t >= d) return; const a = clamp01(Math.min(banner.t / .12, (d - banner.t) / .25)), z = back(banner.t / .2), low = banner.big && FD && FD.sp.y < 236, y = banner.big ? (low ? 470 : 82) : room === 'workshop' ? 121 : 82; g.save(); g.globalAlpha = a; g.translate(324, y); g.scale(z, z); g.font = `800 ${banner.big ? 25 : 19}px ${BF}`; const w = g.measureText(banner.s).width + 56, hh = banner.big ? 44 : 34;
      g.fillStyle = 'rgba(0,0,0,.4)'; rr(-w / 2 + 2, -hh / 2 + 4, w, hh, hh / 2); g.fill(); g.fillStyle = banner.big ? LG(g, 0, -hh / 2, 0, hh / 2, '#fff4c4', '#ffcf5a', '#e8982a') : LG(g, 0, -hh / 2, 0, hh / 2, '#3b3149', '#1b1524'); rr(-w / 2, -hh / 2, w, hh, hh / 2); g.fill(); g.strokeStyle = banner.big ? '#5a2c08' : banner.col; g.lineWidth = 2; g.stroke(); btx(banner.s, 0, 1, banner.big ? 25 : 19, banner.big ? '#4a2006' : banner.col, 'center', 800); g.restore();
    }
    function drawOverlay() {
      if (phase === 'load') { g.fillStyle = '#1d1a24'; g.fillRect(0, 0, W, H); btx('지력상사 사람들이 모이는 중…', W / 2, H / 2, 18, '#fbf3e4', 'center'); }
    }
    function zoneText() {
      const tg = crowd.find(q => q.p.target); if (!tg || !meta.landmarks) return '';
      let best = meta.landmarks[0]; for (const L of meta.landmarks) if (Math.abs(L[1] - tg.x) < Math.abs(best[1] - tg.x)) best = L;
      const w = meta.walk, f = (tg.y - w.y0) / (w.y1 - w.y0), depth = f < .34 ? '뒤쪽' : f < .67 ? '가운데' : '앞쪽';
      return `위치 힌트: ${best[0]} 쪽 · ${depth}에 있어요.`;
    }
    function drawLoupe() {
      if (!loupe || !mouse || touchUI || done || !inPlay(mouse[0], mouse[1]) || phase === 'load') return;
      const [x, y] = mouse, r = 58, z = 2;
      lg.imageSmoothingEnabled = false; lg.clearRect(0, 0, 240, 240); lg.drawImage(cv, (x - r / z) * 2, (y - r / z) * 2, r * 2 / z * 2, r * 2 / z * 2, 0, 0, 240, 240);
      g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(lens, 0, 0, 240, 240, x - r, y - r, r * 2, r * 2); g.restore();
      g.strokeStyle = '#2b2340'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = '#F2BB66'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = '#2b2340'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + r * .72, y + r * .72); g.lineTo(x + r * 1.05, y + r * 1.05); g.stroke();
    }


    /* ---------- 매 프레임 ---------- */
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; fdt = dt; FXL.step(dt);
      paintN = 0; paintCap = 5;
      if (phase === 'play' && !done && c.limit - c.elapsed() <= 60) fail('time');
      if (phase === 'play') {
        if (still > 0) still -= dt; rt += dt;
        if (C.ENABLE_HINTS) {
          const h0 = hintLv;
          if (hintLv < 1 && rt >= C.FIRST_HINT_TIME) { hintLv = 1; if (hintClues[0]) SND.hint(); }
          if (hintLv < 2 && rt >= C.SECOND_HINT_TIME) { hintLv = 2; SND.zone(); }
          if (hintLv < 3 && rt >= C.FINAL_HINT_TIME) { hintLv = 3; if (hintClues[1]) SND.hint(); }
          if (hintLv !== h0) { hintAt = t; FXL.burst(X0C, 268, 12, { k: 'star', c: 'gold', sp: 90, g: 60, w: 150, h: 80, s: 7, life: .7 }); }
          if (hintLv >= 2) zone = zoneText();
        }
        bubbleT -= dt; if (bubbleT <= 0) { bubbleT = rnd(1.6, 3.2); const order = S.rshuffle(rng, crowd); for (const sp of order) if (!sp.mv && sp.react <= 0 && say(sp, pick(['cafeteria', 'breakroom', 'christmas'].includes(room) ? TX.chatter.filter(s => !s.includes('날씨')) : TX.chatter), 1.9)) break; }
      }
      if (phase === 'trans') { fade = Math.min(1, fade + dt / (C.ROUND_TRANSITION_MS / 2000)); if (fade >= 1) { newRound(); phase = 'play'; fadeDir = -1; c.pause(false); } }
      else if (fadeDir < 0) { fade = Math.max(0, fade - dt / (C.ROUND_TRANSITION_MS / 2000)); if (!fade) fadeDir = 0; }
      for (const sp of crowd) { step(sp, dt); if (sp.pose !== 'idle') sp.poseT += sp.mv ? 0 : dt * (sp.react > 0 || sp.pose === 'found' ? 1 : 0); sp.blinkAt -= dt; if (sp.blinkAt <= 0) { sp.blink = .12; sp.blinkAt = rnd(2.5, 5); } if (sp.blink > 0) sp.blink -= dt; }
      bubbles = bubbles.filter(b => (b.t += dt) < b.dur);
      if (banner) banner.t += dt; if (ringAt) ringAt.t += dt; if (shake > 0) shake = Math.max(0, shake - dt);
      g.setTransform(2, 0, 0, 2, 0, 0);
      if (shake > 0) g.translate(Math.sin(t * 90) * 3 * shake / .28, 0);
      if (ready && room) { if (done === 'win' && t - endT > .3) drawWin(); else { drawBg(); drawPeople(); drawFx(dt); if (done === 'win') drawWin(); } drawShutter(); }
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true;
      const low1 = (c.limit - c.elapsed()) / 1000; if (!done && phase === 'play' && low1 < 10) FXL.edge(g, '255,70,50', .2 + (RM ? 0 : .1 * Math.sin(t * 6))); if (t - badAt < .55) FXL.edge(g, '255,40,30', .8 * (1 - (t - badAt) / .55)); if (FD && phase === 'found' && t - FD.at < .5) FXL.edge(g, TIER[FD.tier][1], (.2 + FD.tier * .12) * (1 - (t - FD.at) / .5));
      drawLoupe(); if (done !== 'win') { drawHud(); g.imageSmoothingEnabled = true; drawBanner(); if (done) drawFail(); } drawOverlay();
    });

    /* ---------- 배경 8장을 먼저 풀고(최대 4초) 시작 ---------- */
    c.pause(true);
    const begin = () => { if (ready) return; for (const k of ROOMS) if (!ROOMC[k]) bakeRoom(k); for (const [c0] of [['255,240,200'], ['255,206,96'], ['220,255,220'], ['206,226,255']]) beamOf(c0); TIER.forEach(q => swirlOf(q[1])); stampOf('찾음', 112, 50, 30, '#cf2f28'); stampOf('전원 검거', 184, 72, 34, '#cf2f28'); ready = true; root.classList.add('sp-ready'); newRound(); c.pause(false); };
    for (const k of ROOMS) { const im = new Image(); IMG[k] = im; im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => { try { bakeRoom(k); } catch (e) { console.error('spot room', k, e); } if (++loaded >= ROOMS.length) begin(); }); im.onerror = () => { if (++loaded >= ROOMS.length) begin(); }; im.src = SPOT_BG[k].src; }
    c.after(4000, begin);

    /* ---------- 시험용 고리 ---------- */
    if (T && window.__toegun) window.__toegun.spot = {
      st: () => ({ st: done === 'win' ? 'won' : done ? 'fail' : 'play', t: +t.toFixed(2), endT: +endT.toFixed(2), ready: ready && phase !== 'load', map: room, phase, round: ri, streak, tier: FD ? FD.tier : -1, parts: FXL.P.length }),
      info: () => ({ ready, phase, round: ri, rounds: plan.length, mode: R && R.mode, room, relax, mistakes, allow: ALLOW, hintLv, zone, rt: +rt.toFixed(2), still: +still.toFixed(2), done, found: foundList.length, collapsed, loupe, limit: c.limit, elapsed: c.elapsed(), over: c.over,
        target: R && { name: R.target.name, costume: R.target.costumeName, id: R.target.costumeId }, clues: R && R.clues.map(q => q.word), crowd: crowd.length, bubbles: bubbles.length, plan: plan.map(p => p.mode[5] + p.ci + ':' + p.cos), fails: SPOT_FAILS,
        matches: R ? R.people.filter(q => S.spotMatch(q, R.clues)).length : 0, walk: meta && meta.walk }),
      people: () => crowd.map(sp => ({ x: +sp.x.toFixed(1), y: +sp.y.toFixed(1), target: !!sp.p.target, dir: sp.dir, pose: sp.pose, mv: !!sp.mv, wrong: sp.wrong, kind: sp.p.kind, name: sp.p.name })),
      client: (lx, ly) => { const r = cv.getBoundingClientRect(); return [r.left + lx / W * r.width, r.top + ly / H * r.height]; },
      /* 목표 · 오답 사람의 클릭 좌표(다른 사람에 가려지지 않은 도트 한 칸) */
      spotOf: which => { const sp = which === 'target' ? crowd.find(q => q.p.target) : crowd.filter(q => !q.p.target && !q.wrong).sort((a, b) => b.y - a.y)[0]; if (!sp) return null;
        for (let dy = 50; dy <= 66; dy += 2) for (let dx = -8; dx <= 8; dx += 2) { const x = sp.x + dx, y = sp.y - dy; if ([[0, 0], [-4, -4], [4, -4], [-4, 4], [4, 4]].every(([u, v]) => pickAt(x + u, y + v, 0) === sp)) { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; } } return null; },
      freeze: b => { for (const sp of crowd) sp.mv = null; still = b ? 999 : 0; },
      setRt: v => { rt = v; },
      skipToRound: n => { while (ri < n && ri + 1 < plan.length) { foundList.push({ c: getPortrait(), name: R.target.name, boss: R.mode === 'FIND_BOSS', sec: rt, tier: 0 }); newRound(); } }
    };
    c.cleanup(() => { window.__spotLast = { st: done === 'win' ? 'won' : done ? 'fail' : 'play', map: room, why: done && done !== 'win' ? failWhy : '', t: +t.toFixed(2), kind: done, found: foundList.length, secs: foundList.map(f => +f.sec.toFixed(1)), mistakes, relax, limit: c.limit }; if (window.__toegun) delete window.__toegun.spot; FXL.clear(); marks = []; cssEl.remove(); });
  } });
