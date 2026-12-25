add({ id: 'aircon', name: '에어컨 온도 전쟁', cmd: '온도를 초록 구간에 5~7초 동안 붙잡아라!', hint: '← 내리기 · → 올리기 · 18°C 또는 30°C 도달 시 실패', boss: '춥다는 사람, 덥다는 사람… 자네가 맞춰 봐.', time: 35, need: 46, lv: 2, icon: '❄️',
  setup(root, c) {
    /* v6.1: 사무실 5종(셔플 백) · 직원 10명 중 3명 · 반응 7상태(동작 24) · 벽걸이 에어컨 상태 10 · 환경 움직임 25 · 소품 76종 · 대사 60+ · 효과음 18 + 환경음.
       온도 시뮬레이션만 0.9배속(AC_DATA.SLOW, 공통 배속 c.speed 위에 한 번) · 유지는 연속(벗어나면 0) · 유지 시간 5~7초(지부장 난이도 가중치) · 기본 모드 제한 시간 실제 35초(공통 c.elapsed 기준, 배속 영향 없음).
       공통 러너는 시간을 난이도로 줄이므로 need 46으로 공통 한도를 35초보다 길게 두고, 35초 판정은 이 게임이 직접 함. 완화 모드는 공통 시간 그대로. */
    if (!document.getElementById('acw-css')) document.head.append(h('style', { id: 'acw-css' }, AIRCON_CSS));
    const D = AC_DATA, A = AC_ART, F = AC_FX, TT = window.__airconTest || null, W = 426, H = 274;
    const FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    root.classList.add('acw-root');
    const cv = h('canvas', { class: 'acw-cv', width: W * 4, height: H * 4 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false;
    const R = A.R, px = A.px;
    const txt = (s, x, y, sz, col, al, stroke) => { g.font = `bold ${sz}px ${FNT}`; g.textAlign = al || 'left'; g.textBaseline = 'middle'; if (stroke) { g.lineWidth = sz * .28; g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };

    /* ---------- 판 설정 ---------- */
    const rnd = Math.random;
    const mi = TT && TT.map != null ? TT.map : D.bagNext(AC_BAG, rnd, AC_LAST); AC_LAST = mi;
    const MAP = D.MAPS[mi];
    let diff = 1; try { if (typeof S !== 'undefined' && S && S.diff != null && !S.practice) diff = S.diff; } catch (e) {}
    if (TT && TT.diff != null) diff = TT.diff;
    const P = D.plan({ r: TT && TT.seed ? D.rng(TT.seed) : rnd, map: mi, diff: c.relax ? 0 : diff, start: TT && TT.start, hold: TT && TT.hold, relax: c.relax });
    const SIM = D.sim(P, c.speed || 1);
    const staff = TT && TT.staff ? TT.staff.slice(0, 3) : D.pickStaff(rnd, AC_PREV_STAFF); staff.forEach((v, i) => { if (!v) { const f = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !staff.includes(n)); staff[i] = f[Math.floor(rnd() * f.length)]; } }); AC_PREV_STAFF = staff.slice();   /* 0번 지피티는 지부장이라 직원 자리에 앉히지 않음 */
    const BASIC = !c.relax, LIM = D.TIME * 1000;
    try { $('#cmd').textContent = `온도를 초록 구간에 ${P.hold.toFixed(1)}초 동안 붙잡아라!`; } catch (e) {}
    const RM = A.room(MAP.id);
    /* v12.2: 직원은 사용자 전신 그림 그대로(윗몸 · 다리 두 조각, 정수 칸 이동만) · 추위/더위는 색 덧입힘과 옆의 표시로 */
    const kits = [], HP = 316, BODY = staff.map(() => null), TINT = { cold: ['#4f9bff', .24], hot: ['#ff4a2a', .2], gloom: ['#1c1c38', .4] };
    staff.forEach((ci, i) => staffParts(String(ci + 1).padStart(2, '0'), HP, p => { const o = {}; for (const tn of ['', 'cold', 'hot', 'gloom']) { const mk1 = L => { const k = document.createElement('canvas'); k.width = 400; k.height = HP + 8; const q = k.getContext('2d'); for (const n of L) q.drawImage(p[n].c, 200 + p[n].x, HP + 4 + p[n].y); if (tn) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = TINT[tn][1]; q.fillStyle = TINT[tn][0]; q.fillRect(0, 0, 400, HP + 8); } return k; }; o[tn] = { u: mk1(['u']), l: mk1(['l', 'r']) }; } BODY[i] = o; }));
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
    const CX = i => (SX[i] + 24) * 2, FT = 484, AT = f => { g.save(); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; f(); g.restore(); };
    /* 성에: 가장자리에서 자라는 얼음 가지(한 장으로 구움) */
    const frostCv = (n, len) => { const [k, q] = FXL.mk(852, 548, 1); let sd = 91; const r1 = () => { sd = sd * 16807 % 2147483647; return sd / 2147483647; }; q.lineCap = 'round';
      const br = (x, y, a, l, w, dp) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; q.strokeStyle = `rgba(228,247,255,${(.34 + w * .16).toFixed(2)})`; q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.lineTo(X, Y); q.stroke(); if (dp > 0) for (let i = 1; i < 5; i++) for (const s of [-1, 1]) br(x + (X - x) * i / 5, y + (Y - y) * i / 5, a + s * 1.02, l * (.36 - i * .045), w * .62, dp - 1); };
      for (let i = 0; i < n; i++) { const e = Math.floor(r1() * 4), v = r1(), a = [Math.PI / 2, -Math.PI / 2, 0, Math.PI][e] + (r1() - .5) * 1.1; br(e < 2 ? v * 852 : e === 2 ? -4 : 856, e < 2 ? (e ? 552 : -4) : v * 548, a, len * (.45 + r1() * .75), 1.4 + r1() * 1.4, 2); } return k; };
    const FROST = frostCv(64, 96); let DEEP = null;
    const ICE = (() => { const [k, q] = FXL.mk(150, 196); const p = [[14, 190], [6, 96], [24, 26], [66, 6], [112, 14], [142, 62], [146, 150], [136, 190]]; q.beginPath(); p.forEach((v, i) => i ? q.lineTo(...v) : q.moveTo(...v)); q.closePath(); const gr = q.createLinearGradient(0, 0, 150, 196); gr.addColorStop(0, 'rgba(226,248,255,.72)'); gr.addColorStop(.45, 'rgba(130,206,250,.4)'); gr.addColorStop(1, 'rgba(90,166,236,.62)'); q.fillStyle = gr; q.fill(); q.strokeStyle = 'rgba(240,252,255,.95)'; q.lineWidth = 3; q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; for (const v of [[[24, 40], [44, 22], [34, 128], [18, 118]], [[122, 60], [132, 70], [130, 132], [122, 126]]]) { q.beginPath(); v.forEach((w, i) => i ? q.lineTo(...w) : q.moveTo(...w)); q.fill(); } q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(66, 6); q.lineTo(78, 60); q.lineTo(60, 96); q.moveTo(78, 60); q.lineTo(118, 88); q.moveTo(146, 150); q.lineTo(108, 142); q.lineTo(92, 176); q.stroke(); return k; })();
    const EM = { leaf: 0, ember: 0, fire: 0, push: 0 }; let fxNext = 0, inA = 0;
    const markX = () => (112 + (SIM.T - D.LO) / (D.HI - D.LO) * 202) * 2;
    /* 뒤쪽 효과: 바람 리본 · 쾌적한 빛 */
    const fxBack = dt => AT(() => {
      const st = Math.min(1, Math.max(0, (Math.abs(rateS) - .5) / 3.2)); inA += ((SIM.inZone && phase === 'play' ? 1 : phase === 'win' ? 1 : 0) - inA) * Math.min(1, dt * 5);
      if (inA > .02) { FXL.rays(g, 426, 100, 430, phase === 'win' ? 'gold' : 'green', inA * (phase === 'win' ? .6 : .2), t * .16); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.globalAlpha = inA * (.34 + .1 * Math.sin(t * 3 + i)); g.drawImage(FXGR, CX(i) - 76, FT - 26, 152, 44); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      if (st > .02 && open > .4 && phase === 'play') { const cold = rateS < 0, im = FXL.streak(cold ? 'ice' : 'orange'); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const x0 = 312 + (i * 47 % 230), sp = .42 + (i % 5) * .07, k = (t * sp * (.7 + st * .6) + i * .173) % 1, dx = (x0 - 426) * 1.25, wob = cold ? 10 : 24, X = x0 + dx * k + Math.sin(k * 7 + i) * wob, Y = 154 + k * 316, A2 = Math.atan2(316, dx + Math.cos(k * 7 + i) * wob * 7), l = 60 + 60 * st; g.save(); g.globalAlpha = Math.sin(k * Math.PI) * (.25 + .5 * st); g.translate(X, Y); g.rotate(A2); g.drawImage(im, -l, -3.5, l, 7); g.restore(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } });
    const FXGR = FXL.mk(64, 64)[0]; FXL.spr(FXGR.getContext('2d'), 'glow', 'green', 32, 32, 32);
    /* 앞쪽 효과: 성에 · 열기 · 입자 · 얼음 덩어리 */
    const fxFront = dt => AT(() => {
      const cold = Math.max(0, Math.min(1, (21.8 - SIM.T) / 3.3)), hot = Math.max(0, Math.min(1, (SIM.T - 26.2) / 3.3)), fk = phase === 'fail' ? t - endT : 0;
      if (phase === 'play') {
        if (SIM.inZone) { EM.leaf += dt * 7; while (EM.leaf > 1) { EM.leaf--; FXL.put(Math.random() < .5 ? { k: 'leaf', c: FXL.LEAF[Math.floor(Math.random() * 3)], x: 300 + Math.random() * 250, y: 150, vx: (Math.random() - .5) * 150, vy: 30 + Math.random() * 30, g: 26, sway: 46, r: Math.random() * 6, vr: 2, s: 5 + Math.random() * 3, life: 2.8, drag: .3 } : { k: 'star', c: 'green', x: 180 + Math.random() * 500, y: 250 + Math.random() * 200, vy: -26, s: 6, life: .8 }); } }
        if (hot > 0) { EM.ember += dt * (6 + hot * 26); while (EM.ember > 1) { EM.ember--; FXL.put({ k: 'glow', c: Math.random() < .6 ? 'orange' : 'red', x: Math.random() * 852, y: 488, vx: (Math.random() - .5) * 30, vy: -70 - Math.random() * 90, g: -20, sway: 34, r: Math.random() * 6, s: 4 + Math.random() * 6 * hot + 2, life: 1.5, a: .8 }); } }
      }
      if (cold > 0 || why0 === 'cold') { g.globalAlpha = why0 === 'cold' ? 1 : cold * .95; g.drawImage(FROST, 0, 0); g.globalAlpha = 1; FXL.edge(g, '190,232,255', why0 === 'cold' ? .75 : cold * .5); }
      if (hot > 0 || why0 === 'hot') FXL.edge(g, '255,96,24', (why0 === 'hot' ? .8 : hot * .6) * (.86 + .14 * Math.sin(t * 9)));
      if (why0 === 'cold') { if (DEEP) { g.globalAlpha = Math.min(.9, fk * 1.3); g.drawImage(DEEP, 0, 0); g.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (fk - .15 - i * .14) / .16)); if (k > 0) { const hh = 196 * (.6 + .4 * k); g.globalAlpha = k; g.drawImage(ICE, CX(i) - 75, FT + 8 - hh, 150, hh); g.globalAlpha = 1; } } }
      if (why0 === 'hot' && fk < 1.9) { EM.fire += dt * 90; while (EM.fire > 1) { EM.fire--; FXL.put({ k: 'glow', c: ['orange', 'red', 'gold'][Math.floor(Math.random() * 3)], x: Math.random() * 852, y: 492, vy: -110 - Math.random() * 170, g: -60, sway: 30, r: Math.random() * 6, s: 12 + Math.random() * 18, life: .8 + Math.random() * .4, a: .75 }); if (Math.random() < .16) FXL.put({ k: 'smoke', c: '#5a4a48', x: 330 + Math.random() * 190, y: 150, vx: (Math.random() - .5) * 50, vy: -34, s: 9, life: 1.3, a: .8 }); } }
      if (why0 === 'time') FXL.edge(g, '20,16,40', Math.min(.85, fk * 1.4));
      if (phase === 'win' && t - endT > fxNext && fxNext < 1.7) { fxNext += .3; FXL.firework(Math.random() < .5 ? 60 + Math.random() * 180 : 612 + Math.random() * 180, 110 + Math.random() * 130, ['gold', 'green', 'blue', 'pink'][Math.floor(Math.random() * 4)]); }
      FXL.step(dt); FXL.draw(g); });
    /* 맨 위: 눈금 바늘의 빛 · 글자 */
    const fxTop = dt => AT(() => { const mx = markX(), cc = SIM.inZone ? 'green' : SIM.T < D.Z0 ? 'blue' : 'orange', u = ended ? 0 : input(); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', cc, mx, 516, 24 + 5 * Math.sin(t * 7), .75); if (inA > .05) { g.globalAlpha = inA * (.35 + .15 * Math.sin(t * 5)); g.drawImage(FXGR, markOf(D.Z0) - 26, 492, markOf(D.Z1) - markOf(D.Z0) + 52, 48); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (u) { EM.push += dt * 26; while (EM.push > 1) { EM.push--; FXL.put({ k: 'streak', c: u < 0 ? 'ice' : 'orange', x: mx, y: 506 + Math.random() * 20, vx: -u * (90 + Math.random() * 120), s: 2.6, life: .3 }); } }
      if (phase !== 'play' && t - endT > .35) FXL.label(g, phase === 'win' ? `초록 구간에서 ${P.hold.toFixed(1)}초 유지 성공` : `가장 오래 버틴 시간 ${SIM.best.toFixed(1)}초 / ${P.hold.toFixed(1)}초`, 426, 268, 17, '#fff6dc'); FXL.drawPop(g); });
    const markOf = v => (112 + (v - D.LO) / (D.HI - D.LO) * 202) * 2; let why0 = '';
    c.cleanup(() => FXL.clear());
    const PT = F.parts();

    /* ---------- 소리(전용 합성 18종 + 환경음 · 공통 음소거 · 끝나면 정지) ---------- */
    const lastS = {}, gate = (n, ms) => { const t = performance.now(); if (lastS[n] && t - lastS[n] < ms) return false; lastS[n] = t; return true; };
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 1; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gg.gain.value = vol; s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(); const L = { s, g: gg, fl }; loops.push(L); return L; } catch (e) { return null; } };
    const stopLoop = L => { if (!L) return; try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); } catch (e) {} const i = loops.indexOf(L); if (i >= 0) loops.splice(i, 1); };
    const SND_N = {};
    const SFX = {
      start: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, .08, 'square', .018, i * .07)); },                       // 1 시작
      power: () => { tone(1568, .06, 'square', .02); tone(2093, .05, 'square', .016, .07); },                               // 2 전원
      vent: () => { noise(.35, 'bandpass', 700, .02, 3); tone(140, .3, 'triangle', .012); },                                   // 3 송풍구 여닫힘
      cool: () => noise(.6, 'highpass', 2600, .012, .6),                                                                        // 4 냉방 바람
      heat: () => { noise(.6, 'lowpass', 420, .02, .8); tone(98, .4, 'triangle', .012); },                                     // 5 난방
      down: () => tone(880, .035, 'square', .014),                                                                              // 6 내리기
      up: () => tone(1175, .035, 'square', .014),                                                                               // 7 올리기
      enter: () => { tone(784, .06, 'triangle', .03); tone(1047, .09, 'triangle', .03, .06); },                                // 8 적정 진입
      leave: () => { tone(659, .06, 'triangle', .026); tone(494, .1, 'triangle', .026, .06); },                                // 9 적정 이탈
      hold: n => tone(660 + n * 70, .05, 'triangle', .02),                                                                     // 10 유지 진행(1초마다)
      lowWarn: () => { tone(220, .12, 'square', .022); tone(196, .14, 'square', .022, .13); },                               // 11 저온 경고
      highWarn: () => { tone(440, .1, 'sawtooth', .016); tone(466, .12, 'sawtooth', .016, .11); },                           // 12 고온 경고
      timeWarn: () => tone(1320, .05, 'square', .022),                                                                          // 13 시간 경고(5초 이하 1초마다)
      brr: () => { for (let i = 0; i < 5; i++) noise(.05, 'bandpass', 900 + i * 60, .012, 4, i * .05); },                   // 14 추위 반응
      phew: () => { noise(.4, 'bandpass', 1400, .016, 1.4); tone(520, .2, 'sine', .01); },                                   // 15 더위 반응
      win: () => { [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, .12, 'triangle', .03, i * .08)); },               // 16 성공
      fail: () => { tone(330, .18, 'sawtooth', .022); tone(247, .22, 'sawtooth', .022, .18); tone(165, .3, 'sawtooth', .02, .4); }, // 17 실패
      done: () => { tone(1568, .05, 'square', .016); tone(1568, .05, 'square', .016, .1); }                                    // 18 완료(에어컨 멈춤)
    };
    const play = (k, ...a) => { SND_N[k] = (SND_N[k] || 0) + 1; SFX[k](...a); };
    const amb = [loop('lowpass', 230, .6, .009)];                                                                               // 공조음
    if (MAP.id === 'A') amb.push(loop('bandpass', 720, 1.6, .0035));                                                           // 선풍기
    if (MAP.id === 'D') amb.push(loop('bandpass', 1500, .9, .006));                                                            // 서버 팬
    if (MAP.id === 'B' || MAP.id === 'E') amb.push(loop('lowpass', 380, .5, .004));                                           // 도시 소음
    let hum = null; if (MAP.id === 'D' && !opt.muted && actx) try { const o2 = actx.createOscillator(), g2 = actx.createGain(); o2.frequency.value = 120; g2.gain.value = .004; o2.connect(g2); g2.connect(out()); o2.start(); hum = { o2 }; } catch (e) {}
    c.cleanup(() => { [...loops].forEach(stopLoop); if (hum) try { hum.o2.stop(); } catch (e) {} });

    /* ---------- 입력: ←/A 내리기 · →/D 올리기 · 화면 왼쪽/오른쪽 누르고 있기(둘 다면 중립) ---------- */
    const key = { L: false, R: false }, ptr = new Map();
    const release = () => { key.L = key.R = false; ptr.clear(); };
    c.on(window, 'keydown', e => { const k = e.code === 'ArrowLeft' || e.code === 'KeyA' ? 'L' : e.code === 'ArrowRight' || e.code === 'KeyD' ? 'R' : null; if (!k) return; e.preventDefault(); key[k] = true; });
    c.on(window, 'keyup', e => { const k = e.code === 'ArrowLeft' || e.code === 'KeyA' ? 'L' : e.code === 'ArrowRight' || e.code === 'KeyD' ? 'R' : null; if (k) key[k] = false; });
    c.on(window, 'blur', release);
    c.on(document, 'visibilitychange', () => { if (document.hidden) release(); });
    const side = e => { const r = cv.getBoundingClientRect(); return (e.clientX - r.left) / r.width < .5 ? -1 : 1; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); ptr.set(e.pointerId, side(e)); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    c.on(cv, 'pointermove', e => { if (ptr.has(e.pointerId)) ptr.set(e.pointerId, side(e)); });
    const up = e => ptr.delete(e.pointerId);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up); c.on(cv, 'lostpointercapture', up);
    const input = () => { let d = key.L, u = key.R; for (const v of ptr.values()) { if (v < 0) d = true; else u = true; } return (u ? 1 : 0) - (d ? 1 : 0); };

    /* ---------- 상태 ---------- */
    let t = 0, phase = 'play', ended = false, result = null, endT = 0, prevE = c.elapsed(), rateS = 0, open = 0, acSt = 'IDLE', acPrev = 'IDLE', vane = 0, warnIn = 0, lastU = 0, pressT = 0, holdTick = 0, wasIn = SIM.inZone, pushedHint = false, timeHint = false, lastSec = 99, flash = 0, fbSeen = new Set(), acSeen = new Set(), animSeen = new Set(), envSeen = new Set();
    let toast = null; const say = (s, col, life, big) => { toast = { s, col, t: 0, life: life || 1.4, big: !!big }; fbSeen.add(s); };
    const emit = { cold: 0, heat: 0, spark: 0 };
    /* 직원 3명: 반응 상태는 실제 온도 단계(AC_DATA.band) — 사람마다 0.18~0.6초 늦게 따라감 */
    const SX = [86, 189, 292], SY = 170;
    const crew = staff.map((ci, i) => ({ ci, i, kit: kits[i], x: SX[i], band: D.band(P.start), shown: D.band(P.start), pend: -1, pendAt: 0, tr: null, trEnd: 0, cyc: rnd() * 6, blinkAt: 1 + i * .9 + rnd(), blink: 0, turnAt: 4 + i * 2 + rnd() * 3, turn: 0, turnDir: i === 0 ? 'R' : i === 2 ? 'L' : (rnd() < .5 ? 'L' : 'R'), delay: .18 + i * .12 + rnd() * .2, ph: rnd() * 10, speakAt: 1.2 + i * 1.4 + rnd(), puff: 0, sweat: 0 }));
    const bubbles = []; let lastBubble = -9; const recent = {};
    const pickLine = cat => { const L = AC_LINES[cat], used = recent[cat] || (recent[cat] = []); const pool = L.filter(s => !used.includes(s)); const s = (pool.length ? pool : L)[Math.floor(rnd() * (pool.length ? pool.length : L.length))]; used.push(s); if (used.length > Math.min(5, L.length - 2)) used.shift(); return s; };
    const BCOL = { vcold: PAL_C('#4588D7'), cold: PAL_C('#4588D7'), hot: PAL_C('#CC5539'), vhot: PAL_C('#CC5539'), ok: PAL_C('#337A43'), win: PAL_C('#b07a22'), fail: PAL_C('#7a2f2f') };
    function PAL_C(c) { return c; }
    const speak = (cr, cat, force) => {
      if (bubbles.some(b => b.cr === cr)) return false;
      if (!force && (bubbles.length >= 2 || t - lastBubble < .85)) return false;
      if (bubbles.length >= 2) bubbles.shift();
      const s = pickLine(cat); bubbles.push({ cr, s, cat, t: 0, life: 2.3 }); lastBubble = t; cr.speakAt = t + 3.4 + rnd() * 2.4; return true;
    };
    const catOf = b => ['vcold', 'cold', 'ok', 'hot', 'vhot'][b];
    const setTr = (cr, name, dur) => { cr.tr = name; cr.trEnd = t + dur; };

    /* ---------- 끝내기(콜백 한 번) ---------- */
    const finishWin = () => {
      if (ended) return; ended = true; phase = 'win'; result = 'win'; endT = t; c.pause(true); play('win'); say('완벽한 실내 온도!', '#FFD582', 9, true);
      for (let i = 0; i < 26; i++) PT.add({ k: 'star', x: 213 + (rnd() - .5) * 120, y: 70 + rnd() * 40, vx: (rnd() - .5) * 90, vy: -rnd() * 60 - 10, g: 70, life: 1 + rnd() * .6, c: rnd() < .5 ? '#FFD582' : '#B1ED73' });
      PT.add({ k: 'check', x: 206, y: 112, life: 1.6 });
      crew.forEach((cr, i) => { cr.tr = null; c.after(150 + i * 380, () => speak(cr, 'win', true)); });
      flash = .25; c.after(400, () => play('done')); FXL.ring(426, 110, 420, 'gold', 14, .8); FXL.flare(426, 110, 230, 'gold', .6, .4); FXL.confetti(426, 60, 80, 700, 60); c.after(800, () => { FXL.confetti(426, 60, 40, 760, 40); play('hold', 9); }); for (let i = 0; i < 3; i++) FXL.burst(CX(i), FT - 80, 9, { k: 'star', c: ['gold', 'green'], sp: 150, g: 30, life: .9, s: 9 });
      window.__airconLast = { st: 'won', map: MAP.id, why: '', t: +SIM.real.toFixed(1) };
      c.after(2300, () => c.win());
    };
    const finishFail = (why) => {
      if (ended) return; ended = true; phase = 'fail'; result = why0 = why; endT = t; bubbles.length = 0; fxFail(why); c.pause(true); play('fail'); say('온도 조절 실패!', '#ff6a5a', 9, true);
      for (let i = 0; i < 6; i++) PT.add({ k: 'warn', x: 120 + i * 36 + rnd() * 8, y: 100 + rnd() * 20, vy: -8, life: 1.2 });
      crew.forEach((cr, i) => { cr.tr = null; if (i < 2) c.after(200 + i * 420, () => speak(cr, 'fail', true)); });
      c.after(450, () => play('done'));
      const msg = D.FAIL_TEXT[why] + (why === 'time' ? `\n초록 구간에 ${P.hold.toFixed(1)}초 연속으로 머물러야 합니다.` : why === 'cold' ? '\n추워지면 오른쪽(온도 올리기)을 누르세요.' : '\n더워지면 왼쪽(온도 내리기)을 누르세요.');
      window.__airconLast = { st: 'fail', map: MAP.id, why: msg, t: +SIM.real.toFixed(1) };
      c.after(2600, () => c.fail(msg));
    };
    const fxFail = why => { const x = markX();
      if (why === 'cold') { DEEP = frostCv(46, 210); FXL.burst(x, 510, 26, { k: 'shard', c: ['#dff5ff', '#a8dcff', '#7fc2f5'], sp: 380, ang: -1.57, spread: 1.2, g: 520, life: .9, s: 8 }); FXL.ring(426, 274, 460, 'ice', 16, .7); for (let i = 0; i < 3; i++) c.after(170 + i * 140, () => { FXL.burst(CX(i), FT - 90, 16, { k: 'shard', c: ['#eafaff', '#a8dcff'], sp: 260, g: 420, life: .7, s: 6 }); FXL.flare(CX(i), FT - 80, 90, 'ice', .35); tone(2100 + i * 240, .09, 'triangle', .03); noise(.08, 'highpass', 3600, .04); }); for (let i = 0; i < 40; i++) FXL.put({ k: 'snow', x: Math.random() * 852, y: -20 - Math.random() * 200, vy: 110 + Math.random() * 90, g: 0, sway: 50, r: Math.random() * 6, vr: 1.6, s: 5 + Math.random() * 6, life: 2.8 }); }
      else if (why === 'hot') { FXL.ring(426, 274, 460, 'orange', 16, .7); FXL.flare(426, 480, 420, 'orange', .7); noise(.9, 'lowpass', 300, .09, .7); }
      else { FXL.ring(710, 36, 120, 'red', 9, .6); FXL.burst(710, 40, 18, { c: ['red', 'orange'], sp: 260, life: .6 }); } };

    /* ---------- 테스트 연결(검수용) ---------- */
    if (TT && window.__toegun) {
      const api = window.__toegun.aircon = {
        info: () => ({ map: MAP.id, mapName: MAP.name, env: MAP.env, staff: staff.map(i => D.STAFF[i]), staffIdx: staff, hold: P.hold, w: P.w, why: P.why, diff, start: P.start, T: +SIM.T.toFixed(3), held: +SIM.held.toFixed(3), best: +SIM.best.toFixed(3), inZone: SIM.inZone, real: +SIM.real.toFixed(3), elapsed: c.elapsed(), limit: c.limit, speed: c.speed, slow: D.SLOW, phase, result, ended, ac: acSt, acSeen: [...acSeen], anims: [...animSeen], env: [...envSeen], fb: [...fbSeen], snd: Object.assign({}, SND_N), shown: crew.map(cr => cr.shown), bubbles: bubbles.map(b => b.s), parts: PT.P.length, used: [...A.USED], kitPaints: kits.length, input: input(), relax: c.relax, cmd: (document.getElementById('cmd') || {}).textContent }),
        setT: v => { SIM.T = v; }, st: () => ({ st: phase === 'win' ? 'won' : phase, t, endT: ended ? t - endT : 0, ready: BODY.every(Boolean), map: MAP.id, T: SIM.T, held: SIM.held, hold: P.hold, rate: SIM.rate }), hold: d => { key.L = d < 0; key.R = d > 0; },
        sheet: () => { const P2 = ['hang', 'cross', 'hug', 'rub', 'fanHand', 'paperFan', 'wipe', 'tie', 'thumbs', 'clap', 'up', 'hips', 'surprise', 'chest', 'slump'], E2 = [['normal', ''], ['blink', ''], ['smile', ''], ['open', ''], ['sad', ''], ['surprised', ''], ['sad', 'cold'], ['open', 'hot'], ['sad', 'gloom']];
          const k2 = document.createElement('canvas'); k2.width = (P2.length + E2.length + 2) * 50; k2.height = kits.length * 74; const q2 = k2.getContext('2d'); q2.fillStyle = '#EAD5AC'; q2.fillRect(0, 0, k2.width, k2.height);
          kits.forEach((k, r) => { let x = 0; for (const e of E2) { q2.drawImage(k.body(e[0], e[1]), x, r * 74); x += 50; } for (const p of P2) { q2.drawImage(k.body('normal', ''), x, r * 74); q2.drawImage(k.arms(p, 1), x, r * 74); x += 50; } q2.drawImage(k.side('L'), x, r * 74); q2.drawImage(k.side('R'), x + 50, r * 74); });
          return k2.toDataURL(); },
        plan: () => P
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.aircon === api) delete window.__toegun.aircon; });
    }
    play('start');

    /* ---------- 직원 그리기 ---------- */
    function crewAnim(cr) {
      /* 반환: { arms, k, expr, tint, dx, dy, up, names[] } */
      const tt = t + cr.ph, o = { arms: 'hang', k: 0, expr: 'normal', tint: '', dx: 0, dy: 0, up: Math.floor(tt * 1.3) % 2 ? -1 : 0, names: ['대기', '호흡'] };
      if (phase === 'win') {
        const m = Math.floor((t - endT + cr.i * .4) / 1.1) % 3;
        if (m === 0) { o.arms = 'up'; o.k = Math.floor(tt * 6); o.dy = -[0, 2, 4, 6, 7, 6, 4, 2, 0, 0, 0, 0][Math.floor((t - endT) * 12 + cr.i * 3) % 12]; o.names = ['점프']; }
        else if (m === 1) { o.arms = 'clap'; o.k = Math.floor(tt * 8); o.names = ['박수']; }
        else { o.arms = 'thumbs'; o.names = ['엄지']; }
        o.expr = 'smile'; o.up = 0; return o;
      }
      if (phase === 'fail') { o.arms = 'slump'; o.expr = 'sad'; o.tint = result === 'cold' ? 'cold' : result === 'hot' ? 'hot' : 'gloom'; o.dy = 2; o.up = 0; o.names = ['좌절']; return o; }
      if (cr.tr && t < cr.trEnd) {
        if (cr.tr === '불만') { o.arms = 'hips'; o.expr = 'sad'; o.dx = [0, -1, 0, 1][Math.floor(tt * 10) % 4]; o.names = ['불만']; }
        else if (cr.tr === '놀람') { o.arms = 'surprise'; o.expr = 'surprised'; o.dy = -1; o.names = ['놀람']; }
        else if (cr.tr === '안도') { o.arms = 'chest'; o.expr = 'smile'; o.names = ['안도']; }
        else if (cr.tr === '엄지') { o.arms = 'thumbs'; o.expr = 'smile'; o.names = ['엄지']; }
        else if (cr.tr === '고개 돌리기') { o.side = cr.turnDir; o.names = ['고개 돌리기']; }
        return o;
      }
      const b = cr.shown, cyc = Math.floor((tt + cr.cyc) / (b === 2 ? 4 : 2.6)) % 3;
      if (b === 0) { o.arms = 'hug'; o.expr = 'sad'; o.tint = 'cold'; o.dx = [0, 1, 0, -1][Math.floor(tt * 20) % 4]; o.up = 0; o.names = ['몸 감싸기', '강한 떨림']; }
      else if (b === 1) { if (cyc === 1) { o.arms = 'rub'; o.k = Math.floor(tt * 7); o.names = ['손 비비기', '가벼운 떨림']; } else { o.arms = 'cross'; o.names = ['팔짱', '가벼운 떨림']; } o.dx = Math.floor(tt * 8) % 2; o.up = 0; }
      else if (b === 2) { o.expr = cyc === 1 ? 'smile' : 'normal'; o.names = cyc === 1 ? ['미소', '호흡'] : ['대기', '호흡']; }
      else if (b === 3) { if ((cyc + cr.i) % 2) { o.arms = 'paperFan'; o.names = ['종이 부채', '가벼운 땀']; } else { o.arms = 'fanHand'; o.names = ['부채질', '가벼운 땀']; } o.k = Math.floor(tt * 9); o.expr = 'open'; }
      else { if (cyc === 0) { o.arms = 'wipe'; o.k = Math.floor(tt * 6); o.names = ['땀 닦기', '많은 땀']; } else if (cyc === 1) { o.arms = 'tie'; o.k = Math.floor(tt * 5); o.names = ['넥타이 풀기', '많은 땀']; } else { o.arms = 'paperFan'; o.k = Math.floor(tt * 12); o.names = ['종이 부채', '많은 땀']; } o.expr = 'open'; o.tint = 'hot'; }
      if (t < cr.blink) { o.expr = 'blink'; o.names = o.names.concat('깜빡임'); }
      return o;
    }
    function drawCrew(cr) {
      const X = cr.x, o = crewAnim(cr), B = BODY[cr.i];
      o.names.forEach(n => animSeen.add(n)); if (cr.puff > 0) animSeen.add('입김');
      R(g, X + 10, SY + 70, 28, 2, 'rgba(36,26,23,.3)'); R(g, X + 14, SY + 72, 20, 1, 'rgba(36,26,23,.16)');
      if (!B) return;
      const T0 = B[o.tint] || B[''], bx = (X + 24) * 4 - 200 + (phase === 'fail' && result === 'cold' ? 0 : o.dx * 3), by = (SY + 72) * 4 - HP - 4 + (phase === 'win' ? o.dy * 4 : 0) - Math.round(cr.hop || 0) * 2;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(T0.l, bx, by); g.drawImage(T0.u, bx, by + (phase === 'fail' ? 3 : o.up * 2)); g.restore();
      /* 옆의 표시: 떨림 줄 · 김 · 음표 · 느낌표 */
      if (phase !== 'play') return;
      AT(() => { const hx = CX(cr.i), hy = FT - 118, b = cr.shown;
        if (b <= 1) { g.strokeStyle = b ? 'rgba(190,232,255,.8)' : '#e2f7ff'; g.lineWidth = b ? 2 : 3; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x0 = hx + s * (62 + i * 9) + (Math.floor(t * 16) % 2) * 2; g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(x0 + (j % 2 ? 4 : -4), hy + j * 9 + i * 5); g.stroke(); } }
        else if (b >= 3) for (const s of [-1, 1]) { const k2 = (t * .9 + cr.i * .3 + (s > 0 ? .5 : 0)) % 1; g.strokeStyle = `rgba(255,${b === 4 ? 120 : 176},90,${(1 - k2) * .85})`; g.lineWidth = b === 4 ? 4 : 2.6; g.lineCap = 'round'; g.beginPath(); for (let j = 0; j < 7; j++) g.lineTo(hx + s * 62 + Math.sin(j * 1.1 + t * 6) * 5, hy + 10 - k2 * 34 - j * 5); g.stroke(); }
        const tr = cr.tr && t < cr.trEnd ? cr.tr : ''; if (tr === '놀람') FXL.label(g, '!', hx + 58, hy - 30, 30, '#ffd86a'); else if (tr === '안도' || tr === '엄지') { FXL.label(g, '♪', hx + 60, hy - 24 - Math.abs(Math.sin(t * 6)) * 6, 24, '#9dffb8'); } else if (tr === '불만') FXL.label(g, '…', hx + 60, hy - 26, 26, '#ffffff'); });
    }

    /* ---------- HUD ---------- */
    function hud() {
      /* 왼쪽 위: 유지 x.x / y.y초 + 10칸 */
      const f = Math.min(1, SIM.held / P.hold);
      A.box(g, 4, 4, 138, 30, '#3a2c26'); R(g, 6, 6, 134, 26, '#241c19'); R(g, 6, 6, 134, 1, '#4a3a32');
      txt('유지', 11, 13, 7.5, '#E5AC55'); txt(`${SIM.held.toFixed(1)} / ${P.hold.toFixed(1)}초`, 135, 13, 8.5, f >= 1 ? '#B1ED73' : '#FFF0BE', 'right');
      for (let i = 0; i < 10; i++) { const on = f * 10 > i + .001, c = f >= 1 ? (Math.floor(t * 8) % 2 ? '#FFF0BE' : '#FFD582') : !on ? '#3a302b' : f < .5 ? '#337A43' : f < .8 ? '#62C65A' : '#E5AC55'; R(g, 10 + i * 13, 21, 11, 7, '#120e0c'); R(g, 11 + i * 13, 22, 9, 5, c); if (on) R(g, 11 + i * 13, 22, 9, 1, '#ffffff33'); }
      /* 오른쪽 위: 남은 시간 + 사무실 이름 */
      const rem = Math.max(0, BASIC ? LIM - c.elapsed() : c.limit - c.elapsed()) / 1000;
      const tc = ended ? '#FFF0BE' : rem <= 5 ? (Math.floor(t * 4) % 2 ? '#ff5a4a' : '#ff8a7a') : rem <= 10 ? (rem <= 7.5 ? '#FF8A4D' : '#FFD582') : '#FFF0BE';
      A.box(g, 284, 4, 138, 30, '#3a2c26'); R(g, 286, 6, 134, 26, '#241c19'); R(g, 286, 6, 134, 1, '#4a3a32');
      txt('남은 시간', 291, 13, 7.5, '#E5AC55'); txt(`${rem.toFixed(1)}초`, 415, 13.5, 10, tc, 'right');
      txt(MAP.name, 291, 25.5, 6.8, '#c8b89a'); txt(['난이도 하', '난이도 중', '난이도 상'][c.relax ? 0 : diff] + (c.relax ? ' · 완화' : ''), 415, 25.5, 6.2, '#8a7a6a', 'right');
      /* 아래: 18 — 게이지 — 30 + 버튼 */
      const GX = 112, GW = 202, GY = 252, GH = 13, tx = v => GX + (v - D.LO) / (D.HI - D.LO) * GW;
      A.box(g, GX - 24, GY - 6, GW + 48, GH + 12, '#3a2c26'); R(g, GX - 22, GY - 4, GW + 44, GH + 8, '#241c19');
      for (let i = 0; i < GW; i++) { const v = D.LO + i / GW * (D.HI - D.LO); let c2; if (v < D.Z0) { const k2 = (v - D.LO) / (D.Z0 - D.LO); c2 = k2 < .35 ? '#2f5f9f' : k2 < .7 ? '#4588D7' : '#7BC7EF'; } else if (v <= D.Z1) c2 = '#62C65A'; else { const k2 = (v - D.Z1) / (D.HI - D.Z1); c2 = k2 < .3 ? '#FFBD79' : k2 < .65 ? '#FF8A4D' : '#CC5539'; } R(g, GX + i, GY, 1, GH, c2); }
      R(g, tx(D.Z0), GY - 2, 1, GH + 4, '#B1ED73'); R(g, tx(D.Z1), GY - 2, 1, GH + 4, '#B1ED73'); R(g, tx(D.Z0) + 1, GY, tx(D.Z1) - tx(D.Z0) - 1, 2, '#B1ED73');
      for (let v = 19; v < 30; v++) R(g, tx(v), GY + GH - 3, 1, 3, 'rgba(20,16,14,.55)');
      R(g, GX, GY, 2, GH, '#C1EFFF'); R(g, GX + GW - 2, GY, 2, GH, '#ffd0a0');
      const mx = Math.round(tx(SIM.T)); R(g, mx - 2, GY - 4, 5, 2, '#fff'); R(g, mx - 1, GY - 2, 3, 1, '#fff'); R(g, mx - 1, GY - 1, 2, GH + 2, '#ffffff'); R(g, mx + 1, GY - 1, 1, GH + 2, '#c8c0b0');
      txt('18', GX - 12, GY + 6.5, 8, '#7BC7EF', 'center'); txt('30', GX + GW + 12, GY + 6.5, 8, '#FF8A4D', 'center');
      const u = input();
      btn(6, 246, 76, 24, '← 온도 내리기', '#2f5f9f', u < 0);
      btn(344, 246, 76, 24, '온도 올리기 →', '#a8442a', u > 0);
    }
    function btn(x, y, w, hh, s, c, on) { A.box(g, x, y + (on ? 1 : 0), w, hh - (on ? 1 : 0), on ? A.sh(c, 1.25) : c); if (!on) R(g, x + 1, y + hh - 1, w - 2, 1, '#120e0c'); txt(s, x + w / 2, y + hh / 2 + (on ? 1 : 0), 7.4, '#FFF0BE', 'center', '#241a17'); }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      const sp = c.speed || 1, dtr = dt / sp; t += dtr;
      const u = ended ? 0 : input();
      /* 시뮬레이션(0.9배속 · 고정 하위 단계) + 35초 판정(실제 시간 순서대로) */
      if (!ended) {
        const e0 = prevE, e1 = c.elapsed(); prevE = e1;
        const res = SIM.step(dt, u);
        if (res) {
          const at = e0 + res.at * 1000;
          if (BASIC && at > LIM) finishFail('time'); else if (res.k === 'win') finishWin(); else finishFail(res.k);
        } else if (BASIC && e1 >= LIM) finishFail('time');
      }
      /* 버튼 소리 */
      if (!ended) { if (u !== lastU && u) { play(u < 0 ? 'down' : 'up'); pressT = 0; FXL.ring(u < 0 ? 88 : 764, 516, 62, u < 0 ? 'ice' : 'orange', 5, .35); FXL.flare(u < 0 ? 88 : 764, 516, 70, u < 0 ? 'blue' : 'orange', .25, .6); } else if (u) { pressT += dtr; if (pressT > .3) { pressT = 0; play(u < 0 ? 'down' : 'up'); } } lastU = u; }
      /* 적정 진입 · 이탈 · 유지 */
      if (!ended) {
        if (SIM.inZone && !wasIn) { play('enter'); say('쾌적합니다!', '#B1ED73'); holdTick = 0; pushedHint = false; const mx = markX(); FXL.ring(mx, 516, 70, 'green', 7, .45); FXL.flare(mx, 510, 110, 'green', .4); FXL.burst(mx, 500, 16, { c: ['green', 'white'], ang: -1.57, spread: .9, sp: 250, life: .55 }); FXL.ring(426, 110, 220, 'green', 6, .6); crew.forEach(cr => { cr.hv = 60; }); }
        if (!SIM.inZone && wasIn) { play('leave'); { const mx = markX(), lo = SIM.T < D.Z0; FXL.burst(mx, 508, 12, { k: lo ? 'shard' : 'streak', c: lo ? ['#dff5ff', '#8fd0ff'] : ['orange', 'red'], ang: -1.57, spread: 1, sp: 200, life: .5, s: lo ? 5 : 3 }); FXL.ring(mx, 516, 46, lo ? 'blue' : 'orange', 5, .35); if (SIM.best > .8) FXL.pop('처음부터 다시', 426, 40, '#ffb48a', 17, { life: 1.1, rise: 10 }); } if (SIM.best > 1) say('온도를 다시 맞춰주세요!', '#FFBD79'); else say(SIM.T < D.Z0 ? '추워요!' : '더워요!', SIM.T < D.Z0 ? '#7BC7EF' : '#FF8A4D'); }
        wasIn = SIM.inZone;
        if (SIM.inZone) { const n = Math.floor(SIM.held); if (n > holdTick) { holdTick = n; play('hold', n); const mx = markX(); FXL.pop(n + '초!', 426, 38, '#c8ff9a', 20 + n * 2, { life: .8, rise: 10 }); FXL.ring(mx, 516, 44 + n * 8, 'green', 5, .4); FXL.burst(24 + Math.min(1, SIM.held / P.hold) * 248, 50, 8, { k: 'star', c: ['green', 'gold'], sp: 90, g: 60, life: .6, s: 6 }); crew.forEach(cr => { cr.hv = 40 + n * 5; }); } if (!pushedHint && SIM.held / P.hold >= .7) { pushedHint = true; say('조금만 더 유지하세요!', '#FFD582'); } }
        const rem = BASIC ? (LIM - c.elapsed()) / 1000 : (c.limit - c.elapsed()) / 1000, sec = Math.ceil(rem);
        if (rem <= 10 && !timeHint) { timeHint = true; say('시간이 얼마 남지 않았어요!', '#FFD582'); }
        if (rem <= 5 && sec < lastSec && sec > 0) play('timeWarn'); lastSec = sec;
        const w = SIM.T < 19.6 ? -1 : SIM.T > 28.4 ? 1 : (warnIn < 0 && SIM.T < 20.1) ? -1 : (warnIn > 0 && SIM.T > 27.9) ? 1 : 0;   /* 경고는 들어갈 때 19.6/28.4, 나올 때 20.1/27.9(깜박임 반복 방지) */
        if (w && w !== warnIn && gate('warn' + w, 1600)) { play(w < 0 ? 'lowWarn' : 'highWarn'); FXL.ring(markX(), 516, 90, w < 0 ? 'ice' : 'red', 9, .5); FXL.flare(w < 0 ? 0 : 852, 274, 260, w < 0 ? 'ice' : 'red', .5, .7); crew.forEach(cr => setTr(cr, '놀람', .6)); }
        warnIn = w;
      }
      /* 에어컨 상태 */
      rateS += (SIM.rate - rateS) * Math.min(1, dtr * 3.5);
      acPrev = acSt;
      acSt = phase === 'win' ? 'SUCCESS' : phase === 'fail' ? 'STOP' : t < .35 ? 'IDLE' : t < 1.05 ? 'START' : warnIn ? 'WARNING' : rateS < -2.6 ? 'STRONG_COOLING' : rateS < -.6 ? 'COOLING' : rateS > 2.6 ? 'STRONG_HEATING' : rateS > .6 ? 'HEATING' : 'STABLE';
      acSeen.add(acSt);
      if (acSt !== acPrev) { if (acSt === 'START') { play('power'); play('vent'); } else if (acSt === 'STOP') play('vent'); else if (acSt.indexOf('COOL') >= 0 && acPrev.indexOf('COOL') < 0 && gate('cool', 900)) play('cool'); else if (acSt.indexOf('HEAT') >= 0 && acPrev.indexOf('HEAT') < 0 && gate('heat', 900)) play('heat'); }
      open += ((acSt === 'IDLE' || acSt === 'STOP' ? 0 : 1) - open) * Math.min(1, dtr * 4);
      vane += dtr * (acSt.indexOf('STRONG') === 0 ? 4 : 1.6);
      /* 입자 */
      const AX = 149, AY = 28;
      if (open > .5 && phase === 'play') {
        const cool = acSt.indexOf('COOL') >= 0, heat = acSt.indexOf('HEAT') >= 0, strong = acSt.indexOf('STRONG') === 0;
        if (cool) { emit.cold += dtr * (strong ? 46 : 22); while (emit.cold > 1) { emit.cold--; const r2 = rnd(); PT.add(r2 < .12 ? { k: 'flake', x: AX + 10 + rnd() * 108, y: AY + 46, vx: (rnd() - .5) * 10, vy: 22 + rnd() * 18, life: 2.2 } : r2 < .3 ? { k: 'cline', x: AX + 10 + rnd() * 108, y: AY + 46, vy: 60 + rnd() * 30, life: 1.1 } : { k: 'cold', x: AX + 8 + rnd() * 112, y: AY + 46, vx: (rnd() - .5) * 14, vy: 30 + rnd() * 30, life: 1.4 + rnd() * .8, s: rnd() < .3 ? 2 : 1 }); } }
        else if (heat) { emit.heat += dtr * (strong ? 40 : 18); while (emit.heat > 1) { emit.heat--; PT.add(rnd() < .25 && strong ? { k: 'ember', x: AX + 10 + rnd() * 108, y: AY + 46, vx: (rnd() - .5) * 20, vy: 16 + rnd() * 18, life: 1.2 } : { k: 'heat', x: AX + 8 + rnd() * 112, y: AY + 46, vx: (rnd() - .5) * 8, vy: 22 + rnd() * 20, life: 1.6, ph: rnd() * 6 }); } }
        else if (SIM.inZone) { emit.spark += dtr * 5; while (emit.spark > 1) { emit.spark--; PT.add({ k: 'spark', x: AX + 10 + rnd() * 108, y: AY + 50 + rnd() * 20, vy: 8, life: .9 }); } }
        if (SIM.T > D.Z1 && rnd() < dtr * (SIM.T > 27.5 ? 14 : 6)) PT.add({ k: 'heat', x: 20 + rnd() * 386, y: 236, vy: -18 - rnd() * 14, life: 2, ph: rnd() * 6 });
        if (SIM.T < D.Z0 && rnd() < dtr * (SIM.T < 20.5 ? 10 : 4)) PT.add({ k: 'flake', x: rnd() * W, y: 40 + rnd() * 30, vx: (rnd() - .5) * 8, vy: 12, life: 3.4 });
        if (SIM.inZone && rnd() < dtr * 3) { const cr = crew[Math.floor(rnd() * 3)]; PT.add({ k: 'spark', x: cr.x + 8 + rnd() * 32, y: SY + 4 + rnd() * 30, vy: -6, life: .8 }); }
      }
      /* 직원 반응 갱신 */
      for (const cr of crew) {
        if (phase !== 'play') continue;
        const b = D.band(SIM.T); if (b !== cr.band) { cr.band = b; cr.pend = b; cr.pendAt = t + cr.delay; }
        if (cr.pend >= 0 && t >= cr.pendAt) {
          const prev = cr.shown; cr.shown = cr.pend; cr.pend = -1;
          if (cr.shown !== 2 && prev === 2) setTr(cr, '불만', .8); else if (cr.shown === 2 && prev !== 2) setTr(cr, '안도', 1);
          if (rnd() < .75 && speak(cr, catOf(cr.shown))) { if (cr.shown <= 1 && gate('brr', 1200)) play('brr'); if (cr.shown >= 3 && gate('phew', 1200)) play('phew'); }
        }
        if (t >= cr.speakAt && !(cr.shown === 2 && rnd() < .5)) { if (speak(cr, catOf(cr.shown))) { if (cr.shown <= 1 && gate('brr', 1500)) play('brr'); if (cr.shown >= 3 && gate('phew', 1500)) play('phew'); } else cr.speakAt = t + .6; }
        else if (t >= cr.speakAt) cr.speakAt = t + 2 + rnd() * 2;
        if (t >= cr.blinkAt) { cr.blink = t + .12; cr.blinkAt = t + 2.4 + rnd() * 2.6; }
        if (cr.shown === 2 && !cr.tr && t >= cr.turnAt) { if (rnd() < .5) setTr(cr, '고개 돌리기', .7); else setTr(cr, '엄지', .9); cr.turnAt = t + 5 + rnd() * 5; }
        if (cr.tr && t >= cr.trEnd) cr.tr = null;
        if (cr.shown <= 1) { cr.puff -= dtr; if (cr.puff <= 0) { cr.puff = cr.shown === 0 ? .9 + rnd() * .6 : 2.2 + rnd() * 1.6; PT.add({ k: 'breath', x: cr.x + 23 + (rnd() - .5) * 2, y: SY + 28, vx: (rnd() - .5) * 6, vy: -7, life: 1 }); } }
        if (cr.shown >= 3) { cr.sweat -= dtr; if (cr.sweat <= 0) { cr.sweat = cr.shown === 4 ? .22 + rnd() * .2 : .8 + rnd() * .7; PT.add({ k: 'sweat', x: cr.x + (rnd() < .5 ? 11 : 36), y: SY + 12 + rnd() * 6, vy: 6, g: 40, life: .8 }); } }
      }
      PT.step(dtr); for (const cr of crew) if (cr.hv || cr.hop) { cr.hv = (cr.hv || 0) - 420 * dtr; cr.hop = Math.max(0, (cr.hop || 0) + cr.hv * dtr); if (!cr.hop && cr.hv < 0) cr.hv = 0; }
      if (toast) { toast.t += dtr; if (toast.t > toast.life) toast = null; }
      for (let i = bubbles.length - 1; i >= 0; i--) { bubbles[i].t += dtr; if (bubbles[i].t > bubbles[i].life) bubbles.splice(i, 1); }
      flash = Math.max(0, flash - dtr);
      for (let i = 0; i < 2; i++) for (const k of kits) if (k.pre()) break;

      /* ---------- 그리기 ---------- */
      g.imageSmoothingEnabled = false;
      if (RM) g.drawImage(RM.cv, 0, 0);
      const ws = { wind: open * (acSt.indexOf('STRONG') === 0 ? 1 : .5) };
      if (RM) { for (const a of RM.anims) { a.fn(g, t, ws); envSeen.add(a.name); } for (const s of RM.texts) txt(s.s, s.x, s.y, s.sz, s.c, 'center'); }
      envSeen.add('송풍구 개폐'); if (open > .5) envSeen.add('공기 흐름');
      F.drawAC(g, AX, AY, { st: acSt, open, t, T: SIM.T, vane });
      /* 공기 흐름(바람 선) */
      if (open > .5 && phase === 'play') { const cool = rateS < 0, a = Math.min(.5, .12 + Math.abs(rateS) * .08); for (let i = 0; i < 6; i++) { const x0 = AX + 14 + i * 20, k2 = (t * 1.4 + i * .17) % 1; for (let j = 0; j < 4; j++) px(g, x0 + Math.round(Math.sin((k2 + j * .08) * 8 + i) * 2), AY + 50 + Math.floor((k2 * 40 + j * 3)), cool ? `rgba(193,239,255,${a})` : `rgba(255,189,121,${a})`); } }
      /* 열기 왜곡(도트 줄) */
      if (SIM.T > D.Z1 + .6 && phase === 'play') { const a = Math.min(.12, (SIM.T - D.Z1) * .02); for (let y = 120; y < 236; y += 5) R(g, Math.round(Math.sin(t * 5 + y * .3) * 2), y, W, 1, `rgba(255,138,77,${a})`); envSeen.add('열기 왜곡'); }
      PT.draw(g); fxBack(dtr);
      crew.forEach(drawCrew);
      /* 온도별 실내 색온도 */
      const cool = SIM.T < D.Z0 ? Math.min(.16, (D.Z0 - SIM.T) * .03) : 0, warm = SIM.T > D.Z1 ? Math.min(.16, (SIM.T - D.Z1) * .03) : 0;
      if (cool) R(g, 0, 0, W, 244, `rgba(69,136,215,${cool})`); if (warm) R(g, 0, 0, W, 244, `rgba(255,138,77,${warm})`); envSeen.add('온도별 실내 색온도');
      if (phase === 'win') { const k2 = .1 + .08 * Math.sin(t * 6); R(g, 0, 0, W, 244, `rgba(255,240,190,${k2})`); envSeen.add('성공 조명 강조'); }
      fxFront(dtr);
      if (flash > 0) R(g, 0, 0, W, H, `rgba(255,250,230,${flash * .5})`);
      /* 말풍선 */
      for (const b of bubbles) { g.font = `bold 7.2px ${FNT}`; const w2 = Math.ceil(g.measureText(b.s).width) + 10, bx = Math.max(3, Math.min(W - w2 - 3, b.cr.x + 24 - w2 / 2)), by = SY - 20 + (b.t < .12 ? Math.round((1 - b.t / .12) * 3) : 0); F.bubble(g, bx, by, w2, 15, b.cr.x + 24, BCOL[b.cat]); txt(b.s, bx + w2 / 2, by + 7.8, 7.2, BCOL[b.cat] === '#337A43' ? '#2a6a38' : BCOL[b.cat], 'center'); }
      /* 가운데 안내 */
      if (toast) { const a = Math.min(1, (toast.life - toast.t) / .25, toast.t / .08); g.globalAlpha = Math.max(0, a); txt(toast.s, 213, toast.big ? 116 : 104, toast.big ? 15 : 10.5, toast.col, 'center', '#241a17'); g.globalAlpha = 1; }
      hud(); fxTop(dtr);
    });
  } });
