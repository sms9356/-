G.dinner = { id: 'dinner', name: '갑작스러운 회식', cmd: '모두가 되는 날로 회식을 미뤄라', hint: '여섯 명이 전부 가능한 요일은 하루뿐!', boss: '오늘 회식 어떤가? 안 되면 다음 주에 다 되는 날로 잡게.', time: 13,
  setup(root, c) {
    /* v6.4: 참석자 6명(지부장 고정 첫 행 + 직원 9명 중 5명) × 월~금 30칸, 모두 되는 요일은 정확히 하루(만든 뒤 다시 검증).
       규칙은 기존 그대로: 요일 버튼 한 번 · 맞으면 성공 · 틀리면 바로 실패 · 공통 시간 10초. 일정 생성 연출(약 0.7초) 동안만 시간 멈춤. */
    const D = DN_DATA, A = DN_ART, TST = window.__dinnerTest || null, DAYS = D.DAYS;
    root.append(h('style', { id: 'dn-css' }, DINNER_CSS));
    root.classList.add('dn-root');
    const W = 852, H = 548;
    /* ---------- v12.8: 스타일 · 그림 도구 · 효과 층 ---------- */
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), TAU = 6.2832, flat = true, cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v, ease = v => 1 - Math.pow(1 - cl01(v), 3), back = v => { v = cl01(v); const u = v - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };
    root.classList.remove('dn-fin', 'dn-lost');
    const css2 = h('style', { id: 'dn-css2' }, `.work.low:has(.dn-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.dn-root) #lowfx{display:none}.work.low:has(.dn-fin){box-shadow:none}
.dn-root{background:#241a30}.dn-room{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}.dn-view{position:absolute;z-index:0;pointer-events:none}.dn-deco{position:absolute;z-index:4;pointer-events:none}.dn-deco.b{animation:dnxBlink 1.1s steps(1) infinite}
.dn-board{background:linear-gradient(var(--bf1),var(--bf2))}.dn-emb{background:linear-gradient(160deg,var(--em1),var(--em2))}
.dn-cell{transform:perspective(260px) rotateX(-92deg);transform-origin:50% 0;opacity:0;transition:opacity .06s,transform .17s cubic-bezier(.3,1.35,.5,1)}.dn-cell.dn-in{opacity:1;transform:none}
.dn-memo{top:122px;padding:9px 7px 8px;transform:rotate(1.4deg)}.dn-memo li{margin:5px 0;white-space:nowrap;gap:5px}.dn-memo li.dn-on i{animation:dnxTick .3s}
.dn-photo{top:244px;left:747px;width:97px;padding:5px 5px 18px;transform:none;border-radius:3px;box-shadow:0 6px 12px rgba(0,0,0,.45),inset 0 0 0 1px rgba(120,90,60,.35)}.dn-photo.dn-hot{animation:none}
.dn-photo b{font-size:11px;letter-spacing:-.4px;bottom:1px}.dn-pg{display:grid;grid-template-columns:42px 42px;gap:3px}.dn-pg div{position:relative;height:45px;overflow:hidden;border-radius:3px;background:linear-gradient(#7d62b4,#3a2a55)}.dn-pg div.m{background:linear-gradient(#f6cf72,#a8701c)}.dn-pg img{position:absolute;left:0;top:2px;width:42px;height:42px}
.dn-pg div.x img{opacity:.45;filter:grayscale(1)}.dn-pg div.x:after{content:"";position:absolute;inset:0;background:linear-gradient(45deg,transparent 46%,#E44843 46%,#E44843 54%,transparent 54%),linear-gradient(-45deg,transparent 46%,#E44843 46%,#E44843 54%,transparent 54%)}
.dn-card{transition:opacity .22s,transform .26s cubic-bezier(.2,1.4,.4,1)}.dn-card.dn-dim{opacity:.5}.dn-card.dn-cant{border-color:#ff6a5c;background:linear-gradient(170deg,#8a1f28,#30131c 75%);box-shadow:0 0 0 3px rgba(228,72,67,.55),0 5px 10px rgba(0,0,0,.45);animation:none}
.dn-card .dn-tag{position:absolute;left:5px;right:5px;top:98px;height:23px;border-radius:6px;background:linear-gradient(#ff7a6c,#c92f35);border:2px solid #fff1ea;color:#fff;font-size:12.5px;font-weight:900;line-height:19px;text-align:center;z-index:4;animation:dnPop .3s;box-shadow:0 3px 6px rgba(0,0,0,.4)}
.dn-card.dn-boss.dn-in{animation:none}.dn-card.dn-boss .dn-pf{background:radial-gradient(circle at 50% 35%,#c98f35,#4a2c18)}
.dn-cell.dn-why{font-size:13.5px;letter-spacing:-.3px;gap:3px;background:linear-gradient(#ff8d82,#d93a3c);color:#fff}.dn-cell.dn-why svg{width:13px;height:13px;flex:0 0 13px}.dn-cell.dn-okx{background:linear-gradient(#5fe0ac,#23a06c);color:#fff;box-shadow:0 0 0 2px #eafff4}
.dn-say{position:absolute;left:5px;top:122px;width:108px;z-index:12;padding:8px 8px 9px;border-radius:12px;background:#fffaf0;border:2.5px solid #30233F;font-size:14px;font-weight:800;line-height:1.35;text-align:center;word-break:keep-all;white-space:pre-line;box-shadow:0 5px 12px rgba(0,0,0,.45);animation:dnPop .28s}.dn-say:before{content:"";position:absolute;right:8px;top:-14px;border:7px solid transparent;border-bottom-color:#30233F}
.dn-head{transition:opacity .2s}.dn-lost .dn-head{opacity:0}.dn-lost .dn-cards{z-index:5}.dn-fin .dn-pick{pointer-events:none}.dn-fin .dn-gen,.dn-fin .dn-tip{display:none}
.dn-card.a-idle img{animation:none}.dn-card.a-breath img{animation:dnHop 1.2s 1}.dn-card.a-think img{animation:dnxDip 1.1s 1}.dn-card.a-check img{animation:dnxDip .9s 1}.dn-card.a-worry img{animation:dnxSide 1.1s 1}.dn-card.a-surprise img{animation:dnxUp .35s 1}.dn-card.a-pout img{animation:dnxDip .7s 1}.dn-card.a-nod img{animation:dnxDip .32s 3}.dn-card.a-shake img{animation:dnxSide .3s 3}.dn-card.a-sigh img{animation:dnxDip 1.2s 1}.dn-card.a-joy img{animation:dnxUp .42s 3}.dn-card.a-party img{animation:dnxUp .5s infinite}.dn-card.a-panic img{animation:dnxSide .16s 6}.dn-card.a-down img{animation:none;transform:translateY(4px)}
@keyframes dnxDip{0%,100%{transform:translateY(0)}50%{transform:translateY(4px)}}@keyframes dnxSide{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}@keyframes dnxUp{0%,100%{transform:translateY(0)}35%{transform:translateY(-8px)}}@keyframes dnxTick{0%{transform:scale(1.7)}}@keyframes dnxBlink{0%{opacity:1}50%{opacity:0}}
@keyframes dnxShk{0%,100%{transform:none}20%{transform:translateX(-6px)}40%{transform:translateX(5px)}60%{transform:translateX(-4px)}80%{transform:translateX(2px)}}.dn-board.dn-shk{animation:dnxShk .34s}
@media (prefers-reduced-motion:reduce){.dn-root .dn-card img,.dn-board.dn-shk,.dn-deco.b,.dn-card.dn-boss.dn-in{animation:none!important}}`);
    root.append(css2);   /* 업무 화면 안에 넣어, 결과 알림이 떠 있는 동안은 남고 다음 화면으로 바뀔 때 함께 사라짐 */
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
    const mkc = (w, hh, s) => FXL.mk(w, hh, s || 2), FNT = "'IBM Plex Sans KR','Malgun Gothic',sans-serif";
    const LG = (q, x0, y0, x1, y1, ...st) => { const gr = q.createLinearGradient(x0, y0, x1, y1); st.forEach((v, i) => gr.addColorStop(st.length < 2 ? 0 : i / (st.length - 1), v)); return gr; };
    const RG = (q, x, y, r, ...st) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); st.forEach((v, i) => gr.addColorStop(i / (st.length - 1), v)); return gr; };
    const RR = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const BX = (q, x, y, w, hh, f) => { q.fillStyle = f; q.fillRect(x, y, w, hh); };
    const CI = (q, x, y, r, f, s, lw) => { q.beginPath(); q.arc(x, y, r, 0, TAU); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const EL = (q, x, y, a, b, f, s, lw) => { q.beginPath(); q.ellipse(x, y, a, b, 0, 0, TAU); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const PG = (q, pts, f, s, lw) => { q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.lineJoin = 'round'; q.stroke(); } };
    const LN = (q, pts, s, lw) => { q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.strokeStyle = s; q.lineWidth = lw || 2; q.lineCap = q.lineJoin = 'round'; q.stroke(); };
    const TX = (q, s, x, y, px, col, o) => { o = o || {}; q.font = `${o.w || 700} ${px}px ${FNT}`; q.textAlign = o.al || 'center'; q.textBaseline = 'middle'; if (o.st) { q.lineJoin = 'round'; q.lineWidth = o.lw || px * .24; q.strokeStyle = o.st; q.strokeText(s, x, y); } q.fillStyle = col; q.fillText(s, x, y); };
    /* 네온 선: 번진 빛 + 색 + 흰 심(구울 때만 그림자 사용) */
    const NEON = (q, col, lw, path) => { q.save(); q.lineCap = q.lineJoin = 'round'; q.shadowColor = col; q.shadowBlur = 14; q.strokeStyle = col; q.lineWidth = lw; q.beginPath(); path(q); q.stroke(); q.stroke(); q.shadowBlur = 0; q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = lw * .36; q.beginPath(); path(q); q.stroke(); q.restore(); };
    /* ---------- 이번 판(시작 전에 한 번 정함) ---------- */
    const seed = TST && TST.seed ? TST.seed : 1 + Math.floor(Math.random() * 2e9);
    const MI = TST && TST.map !== undefined ? TST.map : (DN_MLAST = D.bagNext(DN_MBAG, DN_MLAST, 5, Math.random)), MAP = D.MAPS[MI];
    const dk = TST && TST.diff ? TST.diff : D.diffOf(c.tier || 0, !!c.relax);
    const S = D.make({ seed, diff: dk, breakTry: TST && TST.breakTry });
    const P = S.people, N = P.length;
    const states = [];
    let state = '';
    const setState = s => { state = s; states.push(s); };
    setState('INITIALIZING');
    c.pause(true);                                                                       // 생성 연출 동안 시간 멈춤

    /* ---------- 기록(검사용) ---------- */
    const envSeen = new Set(), animSeen = new Set(), charSeen = new Set(), bossSeen = new Set(), snd = {}, emoSeen = new Set();
    let tipSeen = 0, bubMax = 0, bubTexts = [];

    /* ---------- 배경 5곳: 창밖 가게(간판) · 날씨 · 방 안 그림. 창(왼쪽 104×300 · 오른쪽 위 96×100)만 매 프레임 움직이고 방은 한 장으로 구움 ---------- */
    const WL = { x: 8, y: 126, w: 104, h: 300 }, WR = { x: 749, y: 9, w: 94, h: 98 };
    const VEN = {
      A: { shop: '숯불갈비집', sign: '숯불갈비', sc: '#ff6a3a', sbg: '#3a1016', wall: ['#6a4892', '#3c2759'], pat: 1, desk: ['#b2734a', '#7d4727', '#4d2a17'], fr: ['#e8b654', '#8a5a1c'], cur: ['#b2354a', '#6c1a2e'], bf: ['#e2b04e', '#7d5218'], em: ['#7a4fb4', '#2f2044'] },
      B: { shop: '해물파전집', sign: '해물파전', sc: '#7dffb0', sbg: '#12302a', wall: ['#cbd5e0', '#97a5b7'], pat: 2, desk: ['#9aa7b7', '#6a7888', '#414c5a'], fr: ['#5d6c7e', '#2f3946'], cur: null, bf: ['#a9b7c8', '#4f5f72'], em: ['#3f6d9c', '#1d3048'] },
      C: { shop: '치킨 호프집', sign: '치킨호프', sc: '#ff5ec0', sbg: '#1a1038', wall: ['#f3e2c1', '#d9bd8f'], pat: 3, desk: ['#cf975f', '#935f37', '#5c3a20'], fr: ['#9a6238', '#573218'], cur: null, bf: ['#c98d57', '#6d4122'], em: ['#2d6f78', '#173840'] },
      D: { shop: '얼큰국밥집', sign: '얼큰국밥', sc: '#ffd27a', sbg: '#4a2412', wall: ['#6b452c', '#402716'], pat: 4, desk: ['#7f4a2b', '#4b2917', '#2c170c'], fr: ['#7a5230', '#352010'], cur: ['#2f5a48', '#17332a'], bf: ['#8d5c35', '#3c2314'], em: ['#8a2f38', '#3c141c'] },
      E: { shop: '옥상 포차', sign: '옥상포차', sc: '#ffe07a', sbg: '#6a2a3a', wall: ['#eec4ae', '#bb8a93'], pat: 5, desk: ['#c8966a', '#8f6443', '#5e4029'], fr: ['#7a5a80', '#443050'], cur: null, bf: ['#ee9a78', '#8c4a5e'], em: ['#c2566a', '#54264a'] } }[MAP.id];
    const lcg = s => () => (s = s * 16807 % 2147483647) / 2147483647, rs = lcg(77 + MI * 131);
    const bld = (q, x, y, w, hh, col, lit, den, wc) => { BX(q, x, y, w, hh, col); BX(q, x, y, 1.6, hh, 'rgba(255,255,255,.1)'); BX(q, x + w - 2, y, 2, hh, 'rgba(0,0,0,.18)'); for (let yy = y + 6; yy < y + hh - 6; yy += 10) for (let xx = x + 4; xx < x + w - 6; xx += 8) { const on = rs() < den; BX(q, xx, yy, 4.4, 6, on ? (rs() < .7 ? lit : wc || '#fff2c4') : 'rgba(0,0,0,.22)'); } };
    /* 세로 간판(꺼짐 · 켜짐 두 장) */
    const vsign = on => { const n = VEN.sign.length, [k, q] = mkc(52, n * 27 + 32); q.translate(10, 10); const hh = n * 27 + 12; if (on) { q.shadowColor = VEN.sc; q.shadowBlur = 16; } RR(q, 0, 0, 32, hh, 6, VEN.sbg, on ? VEN.sc : '#1c1420', 3); q.shadowBlur = 0; RR(q, 3, 3, 26, hh - 6, 4, LG(q, 0, 0, 0, hh, 'rgba(255,255,255,.14)', 'rgba(255,255,255,0)'));
      [...VEN.sign].forEach((s, i) => { if (on) { q.shadowColor = VEN.sc; q.shadowBlur = 9; } TX(q, s, 16, 20 + i * 27, 22, on ? '#fff6dc' : 'rgba(255,255,255,.22)', on ? { st: VEN.sc, lw: 2.4 } : {}); q.shadowBlur = 0; }); return k; };
    const softPuff = (v, r) => { const [k, q] = mkc(r * 2, r * 2); q.fillStyle = RG(q, r, r, r, `rgba(${v},.55)`, `rgba(${v},.25)`, `rgba(${v},0)`); q.fillRect(0, 0, r * 2, r * 2); return k; };
    const STEAM = softPuff('255,250,240', 16);
    const lantern = (q, x, y, c1, c2) => { LN(q, [[x, y - 14], [x, y - 8]], '#2a1a16', 1.4); EL(q, x, y, 8, 9.5, RG(q, x, y - 1, 11, '#fff0b0', c1, c2), '#3a1410', 1.4); BX(q, x - 4.5, y - 10.5, 9, 2.6, '#3a1410'); BX(q, x - 4.5, y + 8, 9, 2.6, '#3a1410'); for (const d of [-3, 0, 3]) LN(q, [[x + d, y - 8], [x + d * 1.5, y], [x + d, y + 8]], 'rgba(80,10,10,.35)', .8); };
    const shopFront = (q, y, aw1, aw2, lit) => {   // 1층 가게: 차양 + 불 켜진 유리창 + 손님 그림자
      BX(q, 0, y, 104, 300 - y, '#2a1c1e'); RR(q, 6, y + 20, 62, 38, 3, LG(q, 0, y + 20, 0, y + 58, lit[0], lit[1]), '#2a1712', 2.4); BX(q, 36, y + 20, 2, 38, '#2a1712');
      for (const [x, hh] of [[16, 15], [28, 13], [46, 15], [58, 12]]) { q.fillStyle = 'rgba(70,24,20,.72)'; q.beginPath(); q.arc(x, y + 58 - hh, 4.4, 0, TAU); q.fill(); RR(q, x - 6, y + 62 - hh, 12, hh - 4, [5, 5, 0, 0], 'rgba(70,24,20,.72)'); } BX(q, 8, y + 53, 58, 4, 'rgba(60,20,16,.85)');
      RR(q, 74, y + 18, 24, 46, 2, LG(q, 0, y + 18, 0, y + 64, '#7a4a2a', '#4a2816'), '#2a1712', 2); RR(q, 78, y + 23, 16, 20, 2, lit[0]); CI(q, 78.5, y + 46, 1.6, '#ffe08a');
      for (let i = 0; i < 9; i++) { const x = -2 + i * 12; PG(q, [[x, y - 2], [x + 12, y - 2], [x + 13, y + 11], [x - 1, y + 11]], i % 2 ? aw1 : aw2); q.beginPath(); q.arc(x + 6, y + 11, 6.8, 0, Math.PI); q.fill(); } BX(q, 0, y - 5, 104, 4, 'rgba(0,0,0,.4)'); BX(q, 0, 292, 104, 8, 'rgba(0,0,0,.35)'); };
    const brick = (q, x, y, w, hh, c0, ln) => { BX(q, x, y, w, hh, c0); q.fillStyle = ln; for (let r = 0, yy = y; yy < y + hh; yy += 6, r++) { q.fillRect(x, yy, w, 1); for (let xx = x + (r % 2) * 6; xx < x + w; xx += 12) q.fillRect(xx, yy, 1, 6); } };
    const cloudSp = (c1, c2, w) => { const [k, q] = mkc(w, w * .45); for (const [x, y, r] of [[.28, .62, .17], [.45, .45, .22], [.64, .5, .19], [.8, .66, .13], [.14, .72, .1]]) { q.fillStyle = LG(q, 0, 0, 0, w * .45, c1, c2); q.beginPath(); q.arc(x * w, y * w * .45 / .9 + 1, r * w * .8, 0, TAU); q.fill(); } q.globalCompositeOperation = 'destination-out'; BX(q, 0, w * .38, w, w, '#000'); return k; };
    const birdSp = (() => { const a = []; for (const u of [-3, 0, 3]) { const [k, q] = mkc(16, 12); q.strokeStyle = '#3b2340'; q.lineWidth = 1.7; q.lineCap = 'round'; q.beginPath(); q.moveTo(1, 6 + u); q.quadraticCurveTo(5, 4 - u * .4, 8, 7); q.quadraticCurveTo(11, 4 - u * .4, 15, 6 + u); q.stroke(); a.push(k); } return a; })();
    const mugNeon = (col, foam) => p => { p.moveTo(-9, -8); p.lineTo(-8, 13); p.lineTo(8, 13); p.lineTo(9, -8); p.moveTo(9, -3); p.quadraticCurveTo(17, -3, 16, 3); p.quadraticCurveTo(15, 9, 8.5, 8); p.moveTo(-10, -9); p.quadraticCurveTo(-10, -16, -4, -14); p.quadraticCurveTo(0, -20, 5, -14); p.quadraticCurveTo(11, -15, 10, -8); };
    const VIEW = (() => {
      const [BL, l] = mkc(WL.w, WL.h), [BR, r] = mkc(WR.w, WR.h), L = {}; let ON = vsign(true), OFF = vsign(false), live = () => {}, liveR = () => {};
      const signAt = (g, x, y, t) => { const n = VEN.sign.length, cy = (t * 2.4) % (n + 6), fl = (t * 7 | 0) % 37 === 0 && !RM; g.drawImage(OFF, x - 10, y - 10, 52, n * 27 + 32); const k = cy < n ? Math.floor(cy) + 1 : n, hh = 10 + 6 + 27 * k + (k === n ? 16 : 0); if (!fl) g.drawImage(ON, 0, 0, 104, hh * 2, x - 10, y - 10, 52, hh); };
      if (MAP.id === 'A') {   // 초저녁 고깃집 골목
        BX(l, 0, 0, 104, 300, LG(l, 0, 0, 0, 230, '#251a4e', '#6a2f6c', '#d9605a', '#f7a65a')); for (let i = 0; i < 14; i++) CI(l, rs() * 104, rs() * 70, .5 + rs() * .7, 'rgba(255,240,210,.8)');
        bld(l, 0, 74, 30, 160, '#3a2248', '#ffc46a', .4); bld(l, 30, 96, 26, 140, '#4b2a4e', '#ffb45a', .4); brick(l, 0, 138, 104, 100, '#8a4333', 'rgba(50,16,14,.4)');
        for (const x of [7, 33]) { RR(l, x, 154, 20, 26, 2, LG(l, 0, 154, 0, 180, '#ffe6a0', '#f2a04a'), '#3a1a16', 2.4); BX(l, x + 9, 154, 2, 26, '#3a1a16'); BX(l, x - 2, 181, 24, 3, '#5a2a20'); } BX(l, 0, 136, 104, 5, '#b0604a');
        RR(l, 24, 116, 9, 110, 2, LG(l, 24, 0, 33, 0, '#c8ccd2', '#6a7078')); RR(l, 21, 110, 15, 8, 3, '#8c939c', '#3a3f46', 1.4); shopFront(l, 228, '#d8393c', '#fff0dc', ['#ffe9a6', '#ff9a42']);
        const smk = softPuff('240,214,214', 17), lan = (() => { const [k, q] = mkc(24, 34); lantern(q, 12, 18, '#ff7a3a', '#c4231e'); return k; })(), bul = []; for (let i = 0; i < 7; i++) { bul.push([62, 104 + i * 19], [98, 104 + i * 19]); }
        live = (g, t) => { for (let i = 0; i < 6; i++) { const u = (t * .22 + i / 6) % 1, s = 9 + u * 22; g.globalAlpha = Math.sin(u * 3.1) * .8; g.drawImage(smk, 28 + Math.sin(u * 5 + i) * 7 + u * 10 - s, 108 - u * 96 - s, s * 2, s * 2); } g.globalAlpha = 1; signAt(g, 64, 98, t);
          bul.forEach(([x, y], i) => { const on = ((i >> 1) + (i & 1) * 2 + (t * 7 | 0)) % 3 === 0; FXL.spr(g, 'glow', 'gold', x, y, on ? 7 : 3.2, on ? 1 : .5); });
          [[12, 250], [92, 250]].forEach(([x, y], i) => g.drawImage(lan, x - 12 + Math.round(Math.sin(t * 1.6 + i) * 2), y - 18, 24, 34)); for (let i = 0; i < 5; i++) { const u = (t * .7 + i * .2) % 1; FXL.spr(g, 'glow', i % 2 ? 'orange' : 'gold', 36 + Math.sin(i * 9 + u * 6) * 22, 284 - u * 46, 2.6, 1 - u); } FXL.spr(g, 'glow', 'orange', 38, 274, 34, .28 + .1 * Math.sin(t * 9) * Math.sin(t * 5.3)); };
        BX(r, 0, 0, 94, 98, LG(r, 0, 0, 0, 98, '#3a2060', '#a8486c', '#f09a5a')); brick(r, 0, 70, 94, 28, '#8a4333', 'rgba(50,16,14,.4)'); BX(r, 45, 60, 4, 38, '#3a2a30'); CI(r, 47, 44, 35, RG(r, 47, 36, 40, '#8a2422', '#4a0e14'), '#ffcf6a', 3); CI(r, 47, 44, 27, null, 'rgba(255,207,106,.5)', 1.2);
        PG(r, [[25, 48], [69, 48], [65, 55], [29, 55]], '#2c2428', '#120c10', 1.6); for (let i = 0; i < 8; i++) LN(r, [[29 + i * 5.2, 45], [29 + i * 5.2, 48]], '#c8ccd2', 1.6); for (const [x, y] of [[33, 40], [47, 38], [61, 40]]) { RR(r, x - 7, y - 4, 14, 8, 3, '#c8503e', '#5a1a16', 1.4); LN(r, [[x - 4, y - 1.5], [x + 4, y - 1.5]], '#ffc0a8', 1.8); } LN(r, [[38, 55], [34, 66]], '#120c10', 2.4); LN(r, [[56, 55], [60, 66]], '#120c10', 2.4);
        const flm = [0, 1].map(j => { const [k, q] = mkc(40, 20); for (let i = 0; i < 4; i++) { const x = 6 + i * 9.4, hh = 9 + ((i + j) % 2) * 7; q.fillStyle = LG(q, 0, 20 - hh, 0, 20, '#fff0a0', '#ff8a2a', '#e8331c'); q.beginPath(); q.moveTo(x - 4.5, 19); q.quadraticCurveTo(x - 5, 20 - hh * .6, x + (j ? 1.5 : -1.5), 20 - hh); q.quadraticCurveTo(x + 5, 20 - hh * .5, x + 4.5, 19); q.fill(); } return k; });
        liveR = (g, t) => { g.drawImage(flm[(t * 8 | 0) % 2], 27, 55, 40, 14); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, on = (i + (t * 8 | 0)) % 4 === 0; FXL.spr(g, 'glow', on ? 'white' : 'gold', 47 + Math.cos(a) * 35, 44 + Math.sin(a) * 35, on ? 6 : 3, on ? 1 : .6); } for (let i = 0; i < 3; i++) { const u = (t * .4 + i / 3) % 1, s = 6 + u * 10; g.globalAlpha = Math.sin(u * 3.1) * .7; g.drawImage(smk, 47 + (i - 1) * 12 - s, 34 - u * 30 - s, s * 2, s * 2); } g.globalAlpha = 1; };
      }
      if (MAP.id === 'B') {   // 비 오는 저녁, 파전집
        BX(l, 0, 0, 104, 300, LG(l, 0, 0, 0, 240, '#33425a', '#5a6d84', '#8c9aa8')); bld(l, 0, 60, 34, 180, '#42526a', '#ffe0a0', .34); bld(l, 36, 88, 30, 150, '#51637a', '#ffd68a', .3); bld(l, 68, 50, 36, 190, '#3b4a60', '#ffe0a0', .3);
        BX(l, 0, 150, 104, 82, '#5e7083'); for (let y = 150; y < 232; y += 14) BX(l, 0, y, 104, 1.4, 'rgba(20,30,44,.35)'); BX(l, 0, 147, 104, 5, '#8496a8'); for (const x of [48, 76]) { RR(l, x, 164, 20, 28, 2, LG(l, 0, 164, 0, 192, '#ffeab4', '#e8ae5a'), '#2a3848', 2.4); BX(l, x + 9, 164, 2, 28, '#2a3848'); } shopFront(l, 224, '#2f7fb4', '#eaf4fa', ['#fff0b8', '#ffb858']);
        BX(l, 0, 286, 104, 14, LG(l, 0, 286, 0, 300, '#55697e', '#8a9cae')); EL(l, 30, 293, 22, 3, 'rgba(255,220,150,.45)'); EL(l, 80, 296, 18, 2.6, 'rgba(200,230,255,.4)');
        const drop = (() => { const [k, q] = mkc(6, 26); q.strokeStyle = LG(q, 0, 0, 0, 26, 'rgba(220,240,255,0)', 'rgba(225,242,255,.85)'); q.lineWidth = 1.3; q.lineCap = 'round'; q.beginPath(); q.moveTo(5, 1); q.lineTo(1, 25); q.stroke(); return k; })(), bead = (() => { const [k, q] = mkc(8, 10); EL(q, 4, 5, 3, 3.8, RG(q, 3, 4, 4.5, 'rgba(255,255,255,.95)', 'rgba(190,215,235,.55)', 'rgba(90,120,150,.5)')); return k; })();
        const umb = ['#e8505a', '#ffd15a', '#5ac0e8'].map(cc => { const [k, q] = mkc(34, 42); LN(q, [[17, 15], [17, 30]], '#2a2430', 1.6); RR(q, 12, 21, 10, 13, 4, '#34405a', '#1a2030', 1.4); LN(q, [[15, 34], [14, 40]], '#1a2030', 2.4); LN(q, [[19, 34], [20, 40]], '#1a2030', 2.4); q.beginPath(); q.moveTo(2, 17); q.quadraticCurveTo(4, 2, 17, 2); q.quadraticCurveTo(30, 2, 32, 17); q.quadraticCurveTo(27, 13, 22, 17); q.quadraticCurveTo(17, 13, 12, 17); q.quadraticCurveTo(7, 13, 2, 17); q.fillStyle = cc; q.fill(); q.strokeStyle = '#2a2430'; q.lineWidth = 1.5; q.stroke(); LN(q, [[17, 2], [12, 16]], 'rgba(255,255,255,.4)', 1); return k; });
        const DR = Array.from({ length: 22 }, () => [rs() * 120, rs(), .8 + rs() * .5]), BD = Array.from({ length: 22 }, () => [4 + rs() * 96, 6 + rs() * 270, .5 + rs() * .8]), RUN = Array.from({ length: 4 }, (_, i) => [14 + i * 25 + rs() * 8, rs(), .1 + rs() * .1]);
        const glass = (w, hh, f) => { const [k, q] = mkc(w, hh); f(q); return k; }, GL1 = glass(104, 300, q => { for (const [x, y, s] of BD) q.drawImage(bead, x - 4 * s, y - 5 * s, 8 * s, 10 * s); }), GL2 = glass(94, 98, q => { for (const [x, y, s] of BD.slice(0, 11)) q.drawImage(bead, x * .9 - 3, y * .34 - 3, 7 * s, 9 * s); });
        live = (g, t) => { const li = flashAt(t); signAt(g, 8, 96, t); [[0, 7.5, 0], [1, 9.5, .45], [2, 8.3, .75]].forEach(([i, d, o]) => { const u = (t / d + o) % 1, x = i === 1 ? 118 - u * 134 : -16 + u * 134; g.drawImage(umb[i], x - 17, 252 + Math.abs(Math.sin(t * 6 + i)) * -1.6 + i, 34, 42); });
          for (const [x, o, s] of DR) { const u = (t * 1.7 * s + o) % 1; g.globalAlpha = .75; g.drawImage(drop, x - u * 20, u * 330 - 26, 6, 26 * s); } g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i * .27) % 1; g.strokeStyle = `rgba(235,246,255,${(.7 * (1 - u)).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(14 + i * 26, 292 + (i % 2) * 4, 2 + u * 8, .6 + u * 1.6, 0, 0, TAU); g.stroke(); }
          g.drawImage(GL1, 0, 0, 104, 300); for (const [x, o, v] of RUN) { const u = (t * v + o) % 1, y = u * 320 - 10; g.globalAlpha = .32; g.drawImage(drop, x - 2, y - 46, 5, 48); g.globalAlpha = 1; g.drawImage(bead, x - 5, y - 6, 9, 12); } if (li > 0) { g.globalAlpha = li * .5; BX(g, 0, 0, 104, 300, '#eaf2ff'); g.globalAlpha = 1; } };
        BX(r, 0, 0, 94, 98, LG(r, 0, 0, 0, 98, '#28344a', '#566a82', '#8497a8')); bld(r, 4, 62, 26, 40, '#33435a', '#ffe0a0', .4); bld(r, 60, 54, 30, 48, '#3a4b62', '#ffd68a', .35); PG(r, [[42, 98], [47, 38], [52, 98]], '#2b384c'); CI(r, 47, 52, 6, '#3c4d66', '#1f2a3a', 1.4);
        const c1 = cloudSp('#9aa9ba', '#5a6a7e', 76), c2 = cloudSp('#7c8c9f', '#43526a', 62), bolt = (() => { const [k, q] = mkc(30, 56); q.shadowColor = '#cfe6ff'; q.shadowBlur = 9; PG(q, [[17, 2], [7, 28], [14, 27], [9, 52], [24, 21], [16, 22], [22, 3]], '#fffbe0'); return k; })();
        liveR = (g, t) => { const li = flashAt(t); if (li > .35) g.drawImage(bolt, 24 + (Math.floor(t / 4.6) % 3) * 14, 26, 24, 46); for (const [x, o, s] of DR.slice(0, 12)) { const u = (t * 2 * s + o) % 1; g.globalAlpha = .7; g.drawImage(drop, x * .85 - u * 8, 22 + u * 90 - 14, 4.5, 18); } g.globalAlpha = 1; g.drawImage(c2, 40 + Math.sin(t * .22) * 16, 8, 62, 28); g.drawImage(c1, -10 + Math.sin(t * .16 + 2) * 14, 0, 76, 34); FXL.spr(g, 'glow', 'red', 47, 37, 5, .5 + .5 * Math.sin(t * 3)); g.drawImage(GL2, 0, 0, 94, 98); if (li > 0) { g.globalAlpha = li * .4; BX(g, 0, 0, 94, 98, '#eaf2ff'); g.globalAlpha = 1; } };
      }
      if (MAP.id === 'C') {   // 한밤 네온 거리, 치킨 호프
        BX(l, 0, 0, 104, 300, LG(l, 0, 0, 0, 260, '#060922', '#171a4e', '#4a2470')); for (let i = 0; i < 26; i++) CI(l, rs() * 104, rs() * 90, .4 + rs() * .8, 'rgba(255,255,255,.75)'); CI(l, 24, 34, 13, '#fff0c0'); CI(l, 30, 30, 11.5, '#0b0f30');
        bld(l, 0, 76, 28, 160, '#141b48', '#ffd86a', .45, '#7de0ff'); bld(l, 30, 56, 32, 180, '#1b1a50', '#8ad8ff', .4, '#ffb0e0'); bld(l, 64, 88, 40, 150, '#12153c', '#ffd86a', .4, '#ff9ad8'); BX(l, 0, 166, 104, 7, '#39406e'); BX(l, 0, 173, 104, 3, '#1c2146'); for (const x of [16, 84]) BX(l, x, 176, 7, 60, '#2a3060'); shopFront(l, 228, '#7a2ac0', '#ff5ec0', ['#ffe2f4', '#ff8ac0']);
        const trn = (() => { const [k, q] = mkc(124, 18); for (let i = 0; i < 3; i++) { RR(q, 1 + i * 41, 1, 40, 16, 4, LG(q, 0, 0, 0, 18, '#dfe8f6', '#8a9ac0'), '#1a2050', 1.4); for (let j = 0; j < 4; j++) RR(q, 5 + i * 41 + j * 9, 4, 7, 6, 1, '#ffe89a'); BX(q, 2 + i * 41, 12, 38, 2, '#ff5ec0'); } return k; })(), mg = [['#ffb53a', '#7de8ff'], ['#5a4030', '#33506a']].map(([a, b]) => { const [k, q] = mkc(52, 52); q.translate(24, 28); NEON(q, a, 2.6, mugNeon()); NEON(q, b, 2, p => { p.moveTo(-3, -2); p.lineTo(-3, 8); p.moveTo(3, -2); p.lineTo(3, 8); }); return k; });
        const TW = Array.from({ length: 12 }, () => [6 + rs() * 92, 66 + rs() * 90, rs() * 6]);
        live = (g, t) => { for (const [x, y, p] of TW) FXL.spr(g, 'glow', p < 2 ? 'blue' : p < 4 ? 'pink' : 'gold', x, y, 3.6, .5 + .5 * Math.sin(t * 2 + p)); const u = (t / 5.2) % 1; if (u < .62) g.drawImage(trn, 116 - u / .62 * 250, 149, 124, 18); signAt(g, 64, 98, t); g.drawImage(mg[(t * 2.2 | 0) % 4 === 3 ? 1 : 0], 6, 178, 52, 52); FXL.spr(g, 'glow', 'pink', 80, 170, 60, .16 + .06 * Math.sin(t * 3)); FXL.spr(g, 'glow', 'violet', 34, 282, 46, .3); for (let i = 0; i < 5; i++) { const w = (t * .13 + i * .2) % 1; FXL.spr(g, 'glow', i % 2 ? 'red' : 'white', i % 2 ? w * 110 : 108 - w * 112, 295, 6, .85); } };
        BX(r, 0, 0, 94, 98, LG(r, 0, 0, 0, 98, '#0a0c2c', '#2a1a5c')); brick(r, 0, 0, 94, 98, 'rgba(30,20,70,.5)', 'rgba(0,0,20,.35)'); RR(r, 5, 7, 84, 84, 10, 'rgba(8,6,28,.55)', '#3a3470', 2);
        const ch = [0, 1].map(j => { const [k, q] = mkc(94, 98); for (const s of [-1, 1]) { q.save(); q.translate(47 + s * (j ? 15 : 22), 46 + (j ? 0 : 3)); q.scale(s < 0 ? -1 : 1, 1); q.rotate(j ? -.24 : 0); NEON(q, s < 0 ? '#ffb53a' : '#ffd84a', 3, mugNeon()); q.restore(); } if (j) for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .42; NEON(q, '#7de8ff', 2, p => { p.moveTo(47 + Math.cos(a) * 14, 30 + Math.sin(a) * 9); p.lineTo(47 + Math.cos(a) * 24, 30 + Math.sin(a) * 18); }); } NEON(q, '#ff5ec0', 2.2, p => { p.moveTo(18, 80); p.lineTo(76, 80); }); return k; });
        liveR = (g, t) => { g.drawImage(ch[(t * 1.8 | 0) % 2], 0, 0, 94, 98); FXL.spr(g, 'glow', 'pink', 47, 60, 52, .18); };
      }
      if (MAP.id === 'D') {   // 눈 오는 밤, 기와집 국밥집
        BX(l, 0, 0, 104, 300, LG(l, 0, 0, 0, 230, '#141c38', '#33436e', '#7a88aa')); PG(l, [[0, 176], [24, 132], [46, 160], [74, 118], [104, 156], [104, 240], [0, 240]], '#26325a'); LN(l, [[0, 176], [24, 132], [46, 160], [74, 118], [104, 156]], '#a9badd', 1.8); PG(l, [[24, 132], [16, 147], [24, 143], [31, 149], [35, 146]], '#e8f0fb'); PG(l, [[74, 118], [62, 137], [72, 131], [80, 139], [90, 136]], '#e8f0fb'); PG(l, [[0, 206], [40, 176], [70, 196], [104, 180], [104, 240], [0, 240]], '#1a2342');
        shopFront(l, 232, '#6a4028', '#7e5034', ['#ffeab0', '#f0a048']); PG(l, [[-6, 236], [12, 206], [92, 206], [110, 236]], '#3a4252', '#1c2230', 2); for (let i = 0; i < 9; i++) LN(l, [[18 + i * 8.5, 208], [2 + i * 12.6, 234]], '#232a38', 2); q_snow(l, [[-6, 236], [14, 203]], 1); BX(l, 0, 290, 104, 10, '#eef4fc'); EL(l, 84, 291, 24, 5, '#f8fbff'); EL(l, 20, 292, 26, 4, '#f8fbff');
        CI(l, 86, 284, 9, RG(l, 83, 281, 10, '#ffffff', '#cddcf0')); CI(l, 86, 270, 6.4, RG(l, 84, 268, 7, '#ffffff', '#cddcf0')); CI(l, 84, 269, .9, '#222'); CI(l, 88, 269, .9, '#222'); PG(l, [[86, 271], [93, 272.5], [86, 273]], '#ff8a3a'); BX(l, 80, 275, 12, 2.6, '#d8393c'); RR(l, 82, 259, 8, 6, 1, '#2a2430'); BX(l, 79.5, 264, 13, 1.8, '#2a2430');
        const lan = (() => { const [k, q] = mkc(24, 34); lantern(q, 12, 18, '#ff8a4a', '#c4231e'); return k; })(), fl = (() => { const [k, q] = mkc(10, 10); CI(q, 5, 5, 4, RG(q, 5, 5, 4.6, '#ffffff', 'rgba(255,255,255,.9)', 'rgba(255,255,255,0)')); return k; })(), SN = Array.from({ length: 58 }, (_, i) => [rs() * 104, rs(), [1.3, 2.2, 3.6][i % 3], rs() * 6]);
        live = (g, t) => { signAt(g, 10, 84, t); [[56, 246], [72, 246]].forEach(([x, y], i) => { FXL.spr(g, 'glow', 'orange', x, y + 4, 20, .4 + .08 * Math.sin(t * 5 + i)); g.drawImage(lan, x - 12 + Math.round(Math.sin(t * 1.3 + i) * 1.6), y - 14, 24, 34); }); for (let i = 0; i < 4; i++) { const u = (t * .32 + i / 4) % 1, s = 5 + u * 12; g.globalAlpha = Math.sin(u * 3.1) * .75; g.drawImage(STEAM, 36 + Math.sin(u * 5 + i) * 5 - s, 262 - u * 50 - s, s * 2, s * 2); } g.globalAlpha = 1; for (const [x, o, s, p] of SN) { const u = (t * (.05 + s * .028) + o) % 1; g.globalAlpha = .55 + s * .12; g.drawImage(fl, (x + Math.sin(t * .8 + p) * 7 * s * .5 + 104) % 104 - s, u * 312 - 6, s * 2, s * 2); } g.globalAlpha = 1; };
        BX(r, 0, 0, 94, 98, LG(r, 0, 0, 0, 98, '#141c38', '#3a4a76', '#8593b4')); BX(r, 0, 86, 94, 12, '#eef4fc'); EL(r, 30, 87, 34, 6, '#f6faff'); LN(r, [[66, 90], [66, 34], [54, 26]], '#1c2230', 4); PG(r, [[46, 26], [60, 26], [57, 18], [49, 18]], '#2a3244', '#141a28', 1.6); BX(r, 47, 26, 12, 4, '#ffeab0'); q_snow(r, [[45, 18], [61, 16]], 0); for (const [x0, y0, x1, y1] of [[-4, 40, 24, 50], [-4, 10, 34, 26]]) { LN(r, [[x0, y0], [x1, y1]], '#4a2f24', 3); const n = 9; for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, l = 11 - u * 5; LN(r, [[x, y], [x + 5, y + l]], i % 2 ? '#2f6a50' : '#1f4a3c', 2.4); LN(r, [[x, y], [x + 7, y - l * .55]], i % 2 ? '#1f4a3c' : '#2f6a50', 2.4); } for (const [u, w] of [[.2, 7], [.55, 8], [.88, 5]]) EL(r, x0 + (x1 - x0) * u + 3, y0 + (y1 - y0) * u - 4, w, 3.2, '#f4f8ff'); }
        liveR = (g, t) => { FXL.spr(g, 'glow', 'gold', 53, 34, 40, .5 + .04 * Math.sin(t * 7)); for (const [x, o, s, p] of SN.slice(0, 34)) { const u = (t * (.09 + s * .05) + o) % 1; g.globalAlpha = .6 + s * .1; g.drawImage(fl, (x * .9 + Math.sin(t * .8 + p) * 5 + 94) % 94 - s, u * 104 - 4, s * 2, s * 2); } g.globalAlpha = 1; };
      }
      if (MAP.id === 'E') {   // 노을, 옥상 포차
        BX(l, 0, 0, 104, 300, LG(l, 0, 0, 0, 250, '#4a3a8a', '#b04a8a', '#ff7a5a', '#ffc05a', '#fff0a0')); CI(l, 40, 176, 21, RG(l, 40, 172, 22, '#fffbe0', '#ffe07a', '#ffb84a'));
        const sil = (x, y, w, c2) => { BX(l, x, y, w, 300 - y, c2); BX(l, x, y, 2, 300 - y, 'rgba(255,200,120,.5)'); for (let yy = y + 7; yy < 236; yy += 9) for (let xx = x + 5; xx < x + w - 5; xx += 7) if (rs() < .3) BX(l, xx, yy, 3.4, 4, '#ffd98a'); }; sil(-2, 172, 20, '#7a3a6a'); sil(20, 190, 16, '#8a4470'); sil(38, 200, 22, '#6e3464'); sil(62, 182, 16, '#824070'); sil(80, 168, 26, '#6a3060');
        BX(l, 0, 246, 104, 54, LG(l, 0, 246, 0, 300, '#a8626a', '#6a3a50')); BX(l, 0, 243, 104, 5, '#d08a80'); for (let x = 3; x < 104; x += 11) BX(l, x, 230, 2.4, 14, '#5a2f4a'); BX(l, 0, 228, 104, 3, '#7a4560');
        PG(l, [[34, 262], [44, 238], [96, 238], [106, 262]], LG(l, 0, 238, 0, 262, '#ff9a3a', '#e8602a'), '#6a2416', 2); for (let i = 1; i < 5; i++) LN(l, [[44 + i * 10.4, 239], [34 + i * 14.4, 262]], 'rgba(255,240,200,.6)', 2.4); BX(l, 38, 263, 64, 28, LG(l, 0, 263, 0, 291, '#ffe9a0', '#ffab4a')); for (const x of [38, 68, 99]) BX(l, x, 262, 3, 32, '#6a2416'); BX(l, 40, 279, 60, 4, '#7a3a20'); for (const x of [52, 84]) { CI(l, x, 271, 4, 'rgba(90,30,30,.8)'); RR(l, x - 5, 275, 10, 8, [4, 4, 0, 0], 'rgba(90,30,30,.8)'); }
        const c1 = cloudSp('#ffd0b0', '#e0708a', 58), c2 = cloudSp('#ffb0a0', '#b0508a', 44), BU = Array.from({ length: 7 }, (_, i) => [4 + i * 16, 222 + Math.sin(i * 1.05) * 6]); LN(l, BU, '#4a2436', 1.2);
        live = (g, t) => { if (!RM) FXL.rays(g, 40, 176, 120, 'gold', .3, t * .06); FXL.spr(g, 'glow', 'gold', 40, 176, 56 + Math.sin(t) * 3, .55); g.drawImage(c1, (t * 3.4 + 20) % 170 - 60, 118, 58, 26); g.drawImage(c2, (t * 2.2 + 110) % 160 - 50, 84, 44, 20); g.drawImage(c1, (t * 1.6 + 60) % 180 - 62, 40, 58, 26); for (let i = 0; i < 5; i++) { const u = (t * .055 + i * .025 + (i > 2 ? .4 : 0)) % 1; g.drawImage(birdSp[[0, 1, 2, 1][(t * 6 + i * 1.7 | 0) % 4]], u * 130 - 16, 148 - u * 60 + (i % 3) * 8, 13, 10); } signAt(g, 66, 98, t); BU.forEach(([x, y], i) => FXL.spr(g, 'glow', i % 2 ? 'gold' : 'orange', x, y + 3, 6.5, .65 + .35 * Math.sin(t * 2.4 + i))); for (let i = 0; i < 4; i++) { const u = (t * .3 + i / 4) % 1, s = 4 + u * 9; g.globalAlpha = Math.sin(u * 3.1) * .6; g.drawImage(STEAM, 68 + Math.sin(u * 5 + i) * 5 - s, 274 - u * 40 - s, s * 2, s * 2); } g.globalAlpha = 1; };
        BX(r, 0, 0, 94, 98, LG(r, 0, 0, 0, 98, '#5a3f94', '#d05a84', '#ff9a5a', '#ffe08a')); CI(r, 52, 62, 24, RG(r, 52, 58, 26, '#fffce8', '#ffe88a', '#ffb84a')); PG(r, [[0, 98], [0, 82], [14, 82], [14, 74], [28, 74], [28, 86], [44, 86], [44, 78], [58, 78], [58, 88], [74, 88], [74, 72], [94, 72], [94, 98]], '#6a3060');
        const pl = (() => { const [k, q] = mkc(62, 12); q.fillStyle = LG(q, 0, 0, 48, 0, 'rgba(255,255,255,0)', 'rgba(255,240,220,.9)'); q.fillRect(0, 5, 48, 2.6); PG(q, [[46, 4], [58, 5], [61, 6.5], [58, 8], [46, 8]], '#fff6ec', '#7a4a6a', 1); PG(q, [[52, 6], [47, 11], [50, 11], [56, 6]], '#e8d0d8'); return k; })();
        liveR = (g, t) => { if (!RM) FXL.rays(g, 52, 62, 92, 'gold', .4, t * .08); g.drawImage(c1, (t * 4 + 30) % 160 - 60, 44, 58, 26); g.drawImage(c2, (t * 2.6 + 90) % 150 - 48, 16, 44, 20); const u = (t * .09) % 1; g.drawImage(pl, u * 190 - 66, 34 - u * 16, 62, 12); for (let i = 0; i < 3; i++) { const v = (t * .07 + i * .04) % 1; g.drawImage(birdSp[[0, 1, 2, 1][(t * 6 + i | 0) % 4]], 100 - v * 120, 60 - v * 26 + i * 7, 13, 10); } };
      }
      function q_snow(q, [[x0, y0], [x1, y1]], roof) { q.fillStyle = '#f2f7ff'; if (roof) { q.beginPath(); q.moveTo(8, 212); q.lineTo(14, 203); q.quadraticCurveTo(52, 198, 90, 203); q.lineTo(96, 212); q.quadraticCurveTo(86, 218, 78, 211); q.quadraticCurveTo(66, 219, 54, 211); q.quadraticCurveTo(42, 220, 30, 211); q.quadraticCurveTo(20, 219, 8, 212); q.fill(); } else { q.beginPath(); q.ellipse((x0 + x1) / 2, y0, (x1 - x0) / 2, 3.4, 0, Math.PI, TAU); q.fill(); } }
      function flashAt(t) { if (RM) return 0; const u = t % 4.6; return u < .06 ? 1 : u < .13 ? .15 : u < .32 ? .8 * (1 - (u - .13) / .19) : 0; }
      const el = R => { const cv = h('canvas', { class: 'dn-view', width: R.w * 2, height: R.h * 2 }); cv.style.cssText = `left:${R.x}px;top:${R.y}px;width:${R.w}px;height:${R.h}px`; const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingQuality = 'low'; return [cv, g]; };
      const [cl, gl] = el(WL), [cr, gr] = el(WR);
      return { els: [cl, cr], fonts: () => { ON = vsign(true); OFF = vsign(false); }, draw: t => { gl.drawImage(BL, 0, 0, WL.w, WL.h); live(gl, t); gr.drawImage(BR, 0, 0, WR.w, WR.h); liveR(gr, t); } };
    })();
    /* 방 안(벽지 · 창틀 · 책상 · 소품) — 창 자리만 뚫린 한 장 */
    const DY = 452, ROOM = (() => { const [k, q] = mkc(W, H), V = VEN;
      BX(q, 0, 0, W, H, LG(q, 0, 0, 0, DY, V.wall[0], V.wall[1]));
      if (V.pat === 1) for (let y = 14, r = 0; y < DY; y += 30, r++) for (let x = (r % 2) * 20; x < W; x += 40) { q.fillStyle = 'rgba(255,206,110,.13)'; q.beginPath(); q.moveTo(x, y - 11); q.quadraticCurveTo(x + 9, y - 3, x, y + 11); q.quadraticCurveTo(x - 9, y - 3, x, y - 11); q.fill(); CI(q, x, y, 2, 'rgba(255,220,150,.25)'); }
      if (V.pat === 2) for (let x = 0; x < W; x += 62) { BX(q, x, 0, 2, DY, 'rgba(40,56,76,.28)'); BX(q, x + 2, 0, 2, DY, 'rgba(255,255,255,.4)'); }
      if (V.pat === 3) { for (let y = 0; y < DY; y += 24) for (let x = 0; x < W; x += 24) { RR(q, x + 1, y + 1, 22, 22, 3, `rgba(255,255,255,${(.1 + rs() * .2).toFixed(2)})`); BX(q, x, y + 23, 24, 1.4, 'rgba(140,96,50,.3)'); BX(q, x + 23, y, 1.4, 24, 'rgba(140,96,50,.3)'); } }
      if (V.pat === 4) for (let x = 0; x < W; x += 36) { BX(q, x, 0, 36, DY, `rgba(${rs() < .5 ? '255,190,120' : '20,8,2'},${(rs() * .12).toFixed(3)})`); BX(q, x, 0, 2, DY, 'rgba(0,0,0,.4)'); BX(q, x + 2, 0, 1.4, DY, 'rgba(255,210,150,.16)'); for (let i = 0; i < 4; i++) LN(q, [[x + 6 + i * 8, 0], [x + 8 + i * 8 + rs() * 4, DY]], 'rgba(20,8,2,.16)', 1); }
      if (V.pat === 5) { for (let y = 10, r = 0; y < DY; y += 22, r++) for (let x = (r % 2) * 13; x < W; x += 26) CI(q, x, y, 2.6, 'rgba(255,250,235,.28)'); for (const x of [150, 420, 640]) PG(q, [[x, 0], [x + 90, 0], [x - 60, DY], [x - 190, DY]], 'rgba(255,214,130,.16)'); }
      BX(q, 0, DY - 14, W, 14, LG(q, 0, DY - 14, 0, DY, V.fr[0], V.fr[1])); BX(q, 0, DY - 14, W, 2, 'rgba(255,255,255,.3)');
      /* 책상 */
      BX(q, 0, DY, W, 52, LG(q, 0, DY, 0, DY + 52, V.desk[1], V.desk[0])); for (let i = 0; i < 26; i++) { const y = DY + 2 + rs() * 48, x = rs() * W; LN(q, [[x, y], [x + 60 + rs() * 90, y + rs() * 2]], 'rgba(40,16,6,.16)', 1); } BX(q, 0, DY + 50, W, 5, 'rgba(255,255,255,.28)'); BX(q, 0, DY + 54, W, 44, LG(q, 0, DY + 54, 0, H, V.desk[1], V.desk[2])); BX(q, 0, DY + 54, W, 3, 'rgba(0,0,0,.35)');
      /* 창 두 개 */
      for (const R of [WL, WR]) { q.fillStyle = 'rgba(0,0,0,.28)'; q.beginPath(); q.roundRect(R.x - 5, R.y - 3, R.w + 12, R.h + 12, 6); q.fill(); RR(q, R.x - 6, R.y - 6, R.w + 12, R.h + 12, 5, LG(q, R.x - 6, 0, R.x + R.w + 6, 0, V.fr[0], V.fr[1]), 'rgba(20,10,14,.75)', 1.6); RR(q, R.x - 3.5, R.y - 3.5, R.w + 7, R.h + 7, 3, null, 'rgba(255,255,255,.3)', 1.2); q.clearRect(R.x, R.y, R.w, R.h);
        q.save(); q.beginPath(); q.rect(R.x, R.y, R.w, R.h); q.clip(); PG(q, [[R.x + R.w * .15, R.y], [R.x + R.w * .42, R.y], [R.x - 10, R.y + R.w * .9], [R.x - 10, R.y + R.w * .45]], 'rgba(255,255,255,.13)'); PG(q, [[R.x + R.w * .54, R.y], [R.x + R.w * .62, R.y], [R.x - 10, R.y + R.w * 1.4], [R.x - 10, R.y + R.w * 1.25]], 'rgba(255,255,255,.1)'); q.restore(); }
      BX(q, WL.x, WL.y + 84, WL.w, 5, V.fr[1]); BX(q, WL.x, WL.y + 84, WL.w, 1.6, V.fr[0]);
      if (V.cur) for (const R of [WL]) for (const s of [0, 1]) { const x = s ? R.x + R.w + 5 : R.x - 6, d = s ? -1 : 1; q.beginPath(); q.moveTo(x, R.y - 5); q.lineTo(x + d * 17, R.y - 5); q.quadraticCurveTo(x + d * 14, R.y + 120, x + d * 5, R.y + 176); q.quadraticCurveTo(x + d * 9, R.y + 240, x + d * 8, R.y + R.h + 4); q.lineTo(x, R.y + R.h + 4); q.closePath(); q.fillStyle = LG(q, x, 0, x + d * 17, 0, V.cur[1], V.cur[0], V.cur[1], V.cur[0]); q.fill(); q.strokeStyle = 'rgba(20,6,10,.5)'; q.lineWidth = 1.4; q.stroke(); BX(q, Math.min(x, x + d * 8), R.y + 172, 8, 6, V.fr[0]); }
      if (V.cur) RR(q, 1, WL.y - 10, 118, 9, 4, LG(q, 0, WL.y - 10, 0, WL.y - 1, V.fr[0], V.fr[1]), 'rgba(20,10,14,.7)', 1.4);
      if (MAP.id === 'D') { q.fillStyle = '#f6faff'; q.beginPath(); q.ellipse(WL.x + 50, WL.y + 84, 48, 4, 0, Math.PI, TAU); q.fill(); q.beginPath(); q.moveTo(WL.x, WL.y + WL.h); q.quadraticCurveTo(WL.x + 50, WL.y + WL.h - 13, WL.x + WL.w, WL.y + WL.h); q.fill(); q.beginPath(); q.moveTo(WR.x, WR.y + WR.h); q.quadraticCurveTo(WR.x + 40, WR.y + WR.h - 9, WR.x + WR.w, WR.y + WR.h); q.fill(); }
      RR(q, 0, WL.y + WL.h + 3, 120, 11, 3, LG(q, 0, WL.y + WL.h, 0, WL.y + WL.h + 14, V.fr[0], V.fr[1]), 'rgba(20,10,14,.7)', 1.4);
      /* 책상 왼쪽 소품 */
      const sh = (x, y, w) => EL(q, x, y, w, 4, 'rgba(0,0,0,.3)'), INK = '#241a20', mug = (x, y, c1, c2) => { sh(x, y + 1, 13); q.beginPath(); q.ellipse(x + 11, y - 9, 6, 7, 0, 0, TAU); q.strokeStyle = INK; q.lineWidth = 5; q.stroke(); q.strokeStyle = c1; q.lineWidth = 2.6; q.stroke(); RR(q, x - 10, y - 20, 20, 21, [2, 2, 6, 6], LG(q, x - 10, 0, x + 10, 0, c1, c2), INK, 1.8); EL(q, x, y - 20, 10, 3, '#5a3420', INK, 1.4); };
      const B = 486;
      if (MAP.id === 'A') { sh(38, B, 32); for (let i = 0; i < 3; i++) RR(q, 8 + i * 2, B - 12 - i * 11, 56 - i * 3, 11, 2, LG(q, 8, 0, 60, 0, ['#7a4fb4', '#c23a44', '#2f8a6a'][i], ['#50307e', '#8a1f2c', '#1c5a44'][i]), INK, 1.6); RR(q, 18, B - 31, 34, 7, 1, '#fff4d8'); TX(q, '회식 기획', 35, B - 27.4, 7.5, '#4a2a30'); LN(q, [[90, B], [90, B - 50]], '#b8862e', 3); sh(90, B, 13); EL(q, 90, B - 1, 11, 3.6, '#d8a63e', INK, 1.4); PG(q, [[91, B - 50], [116, B - 46], [114, B - 28], [91, B - 31]], LG(q, 91, 0, 116, 0, '#8a5ad0', '#5a3496'), INK, 1.4); CI(q, 103, B - 39, 5, '#ffd36b'); }
      if (MAP.id === 'B') { sh(44, B + 2, 40); PG(q, [[8, B], [80, B], [72, B - 8], [16, B - 8]], LG(q, 0, B - 8, 0, B, '#c8d0da', '#8a95a4'), INK, 1.6); RR(q, 14, B - 50, 60, 42, 4, '#2a3444', INK, 1.8); RR(q, 18, B - 46, 52, 34, 2, LG(q, 0, B - 46, 0, B - 12, '#e8f4ff', '#b8d4ee')); [10, 18, 14, 25].forEach((v, i) => BX(q, 24 + i * 11, B - 15 - v, 7, v, ['#3f7fc0', '#e8a03a', '#4aa878', '#d8505a'][i])); mug(98, B, '#f4f7fa', '#b8c4d2'); }
      if (MAP.id === 'C') { sh(34, B, 30); RR(q, 8, B - 62, 52, 62, 6, LG(q, 8, 0, 60, 0, '#3f8a92', '#235a62'), INK, 2); RR(q, 14, B - 42, 40, 32, 3, '#17343a', INK, 1.4); RR(q, 26, B - 42, 16, 8, 2, '#c8d0d6', INK, 1.2); RR(q, 27, B - 25, 14, 14, [1, 1, 4, 4], '#fff4e4', INK, 1.2); CI(q, 16, B - 53, 2.6, '#7dffb0'); CI(q, 25, B - 53, 2.6, '#ffd36b'); RR(q, 34, B - 56, 20, 6, 2, '#17343a'); sh(94, B, 24); EL(q, 94, B - 4, 23, 7, '#fff8ea', INK, 1.6); for (const [x, y, s] of [[84, -10, 8], [103, -10, 8], [94, -17, 9]]) { CI(q, x, B + y, s, RG(q, x - 2, B + y - 3, s + 2, '#f8c070', '#d8842e', '#a8561a'), INK, 1.4); LN(q, [[x - 3, B + y - 3], [x + 1, B + y - 4]], 'rgba(255,240,200,.7)', 1.6); } }
      if (MAP.id === 'D') { sh(30, B, 20); RR(q, 14, B - 7, 32, 7, 3, LG(q, 14, 0, 46, 0, '#f0c860', '#9a6a1c'), INK, 1.6); LN(q, [[30, B - 7], [30, B - 42]], '#6a4812', 5); LN(q, [[30, B - 7], [30, B - 42]], '#e0b04a', 2.6); PG(q, [[12, B - 38], [48, B - 38], [40, B - 60], [20, B - 60]], LG(q, 12, 0, 48, 0, '#3f9a74', '#1f5a42'), INK, 2); LN(q, [[18, B - 42], [23, B - 57]], 'rgba(255,255,255,.4)', 2); EL(q, 30, B - 37, 17, 3, '#fff0b0'); RR(q, 56, B - 20, 60, 21, 3, LG(q, 0, B - 20, 0, B, '#a8652e', '#6a3816'), INK, 1.8); RR(q, 59, B - 17, 54, 15, 2, LG(q, 0, B - 17, 0, B - 2, '#ffe9a8', '#dcae48')); TX(q, '지부장', 86, B - 9.2, 11, '#4a2810'); }
      if (MAP.id === 'E') { sh(30, B, 20); RR(q, 14, B - 24, 32, 25, [2, 2, 8, 8], LG(q, 14, 0, 46, 0, '#fff4e8', '#d8b8a8'), INK, 1.8); for (const [a, s, cc] of [[-1.1, 26, '#3f9a5a'], [-.55, 34, '#58b86a'], [0, 38, '#3f9a5a'], [.55, 34, '#58b86a'], [1.1, 26, '#3f9a5a']]) { q.save(); q.translate(30, B - 22); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(9, -s * .55, 0, -s); q.quadraticCurveTo(-9, -s * .55, 0, 0); q.fillStyle = cc; q.fill(); q.strokeStyle = INK; q.lineWidth = 1.4; q.stroke(); LN(q, [[0, -3], [0, -s + 5]], 'rgba(230,255,210,.5)', 1.2); q.restore(); } mug(88, B, '#ffd15a', '#d8902a'); }
      BX(q, 0, 0, W, 5, 'rgba(0,0,0,.25)'); const vg = q.createRadialGradient(W / 2, H * .45, 300, W / 2, H * .5, 560); vg.addColorStop(0, 'rgba(20,8,20,0)'); vg.addColorStop(1, 'rgba(20,8,20,.4)'); q.globalCompositeOperation = 'source-atop'; BX(q, 0, 0, W, H, vg); k.className = 'dn-room'; return k; })();
    /* 게시판 테두리 장식(판 104~750 × 104~544, 글자가 없는 테두리에만) */
    const DECO = (() => { const X = 14, Y = 18, BW = 618, BH = 412, on = [], mkD = b => { const [k, q] = mkc(646, 440); on.push(k); return q; }, P0 = []; for (let x = X + 24; x < X + BW - 20; x += 26) P0.push([x, Y + 3.4], [x, Y + BH - 3.4]); for (let y = Y + 26; y < Y + BH - 20; y += 26) P0.push([X + 3.4, y], [X + BW - 3.4, y]);
      if (MAP.id === 'A') { const bulb = (q, j) => P0.forEach(([x, y], i) => { const l = i % 2 === j; if (l) { q.fillStyle = RG(q, x, y, 9, 'rgba(255,230,140,.95)', 'rgba(255,190,80,.35)', 'rgba(255,190,80,0)'); q.fillRect(x - 9, y - 9, 18, 18); } CI(q, x, y, 2.7, l ? '#fffbe6' : '#9a5a2a', '#5a3410', .8); }); bulb(mkD(0), 0); bulb(mkD(0), 1); }
      if (MAP.id === 'B') { const q = mkD(0); for (let i = 0; i < 46; i++) { const s = 1.2 + rs() * 2.2, e = i % 4, x = e < 2 ? X + 18 + rs() * (BW - 36) : e === 2 ? X + 3.5 : X + BW - 3.5, y = e === 0 ? Y + 3.5 : e === 1 ? Y + BH - 3.5 : Y + 18 + rs() * (BH - 36); EL(q, x, y, s, s * 1.2, 'rgba(235,247,255,.9)', 'rgba(60,84,110,.6)', .7); CI(q, x - s * .3, y - s * .4, s * .3, '#fff'); } }
      if (MAP.id === 'C') { const nl = (q, a) => { q.save(); q.shadowColor = '#ff5ec0'; q.shadowBlur = 12; RR(q, X + 3.5, Y + 3.5, BW - 7, BH - 7, 17, null, `rgba(255,94,192,${a})`, 3); q.shadowBlur = 0; RR(q, X + 3.5, Y + 3.5, BW - 7, BH - 7, 17, null, `rgba(255,235,250,${a})`, 1.1); q.restore(); }; nl(mkD(0), .55); nl(mkD(0), 1); }
      if (MAP.id === 'D') { const q = mkD(0); q.beginPath(); q.moveTo(X + 6, Y + 7); let x = X + 6; q.quadraticCurveTo(X + 6, Y - 5, X + 24, Y - 6); q.lineTo(X + BW - 24, Y - 6); q.quadraticCurveTo(X + BW - 6, Y - 5, X + BW - 6, Y + 7); x = X + BW - 6; while (x > X + 20) { const w = 12 + rs() * 16; q.quadraticCurveTo(x - w / 2, Y + 7 + rs() * 7, x - w, Y + 5); x -= w; } q.closePath(); q.fillStyle = LG(q, 0, Y - 6, 0, Y + 12, '#ffffff', '#d4e2f4'); q.fill(); for (let i = 0; i < 13; i++) { const xx = X + 30 + i * 45 + rs() * 16; PG(q, [[xx, Y + 6], [xx + 5, Y + 6], [xx + 2.4, Y + 13 + rs() * 5]], 'rgba(214,232,250,.95)'); } }
      if (MAP.id === 'E') { const q = mkD(0); q.save(); q.beginPath(); q.roundRect(X, Y, BW, BH, 20); q.roundRect(X + 7, Y + 7, BW - 14, BH - 14, 14); q.clip('evenodd'); for (let i = 0; i < 9; i++) PG(q, [[X + i * 90 - 60, Y], [X + i * 90 - 24, Y], [X + i * 90 - 210, Y + BH], [X + i * 90 - 246, Y + BH]], 'rgba(255,240,190,.5)'); q.restore(); [[40, -2], [600, 8], [618, 200], [16, 330]].forEach(([x, y]) => { FXL.spr(q, 'star', 'gold', x, y + Y, 11, .9); }); }
      /* 가운데가 빈 큰 그림 대신 네 변만 잘라 씀(합성 비용을 줄임) */
      return on.flatMap((K, j) => [[0, 0, 646, 40], [0, 418, 646, 22], [0, 40, 34, 378], [618, 40, 28, 378]].map(([x, y, w, hh]) => { const e = h('canvas', { class: 'dn-deco' + (j ? ' b' : ''), width: w * 2, height: hh * 2 }); e.style.cssText = `left:${104 + x}px;top:${104 + y}px;width:${w}px;height:${hh}px`; e.getContext('2d').drawImage(K, -x * 2, -y * 2); return e; })); })();
    /* 책상 위 자명종: 남은 시간(모든 판에서 똑같이 움직임) */
    const CX = 796, CY = 499, CR = 34, CLK = (() => { const [k, q] = mkc(104, 108), col = { A: ['#b07ae0', '#6a3aa0'], B: ['#5a9ad8', '#2a5a94'], C: ['#4ab8b0', '#1f6e70'], D: ['#e0b04a', '#8a5c18'], E: ['#ff8a70', '#b8405a'] }[MAP.id]; q.translate(52, 56); EL(q, 0, 42, 34, 5, 'rgba(0,0,0,.35)'); LN(q, [[-20, 28], [-27, 41]], '#241a20', 8); LN(q, [[20, 28], [27, 41]], '#241a20', 8); LN(q, [[-20, 28], [-27, 41]], col[0], 4.4); LN(q, [[20, 28], [27, 41]], col[1], 4.4);
      CI(q, 0, 0, CR + 6, LG(q, -30, -30, 30, 34, col[0], col[1]), '#241a20', 2.4); q.beginPath(); q.arc(0, 0, CR + 3.4, 3.6, 5); q.strokeStyle = 'rgba(255,255,255,.55)'; q.lineWidth = 2.4; q.lineCap = 'round'; q.stroke(); CI(q, 0, 0, CR, RG(q, -6, -8, CR + 8, '#ffffff', '#f6ecd8'), '#241a20', 1.8); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; LN(q, [[Math.cos(a) * 21, Math.sin(a) * 21], [Math.cos(a) * 18.6, Math.sin(a) * 18.6]], '#b8a890', i % 3 ? 1 : 1.8); } CI(q, 0, 0, 27, null, '#e2d5bf', 6);
      const bell = (() => { const [b, z] = mkc(34, 26); z.translate(17, 22); z.beginPath(); z.arc(0, 0, 13.5, Math.PI, TAU); z.closePath(); z.fillStyle = LG(z, -13, -13, 13, 0, '#fff2b8', '#e8b83a', '#a8741a'); z.fill(); z.strokeStyle = '#241a20'; z.lineWidth = 2; z.stroke(); CI(z, 0, -14.5, 2.6, '#e8b83a', '#241a20', 1.4); return b; })(); return { k, bell }; })();
    const drawClock = (g, t, rem, late, face) => { const hot = rem < 4 || late, whole = Math.ceil(rem), pu = hot && !late ? Math.max(0, 1 - (whole - rem) * 3.4) : late ? 1 : 0, rg = hot && !RM ? Math.sin(t * 58) * (late ? 2.2 : .5 + pu * 1.6) : 0, x = CX + rg, fr = cl01(rem * 1000 / c.limit);
      if (hot) FXL.spr(g, 'glow', 'red', CX, CY - 4, 66, .3 + pu * .45); for (const s of [-1, 1]) { g.save(); g.translate(x + s * 21, CY - 33 - (hot && !RM ? Math.abs(Math.sin(t * 40 + s)) * 2 : 0)); g.rotate(s * .52); g.drawImage(CLK.bell, -17, -18, 34, 26); g.restore(); } g.drawImage(CLK.k, x - 52, CY - 56, 104, 108);
      g.strokeStyle = hot ? '#e0302c' : fr > .5 ? '#2fae78' : '#eba22c'; g.lineWidth = 6; g.lineCap = 'butt'; g.beginPath(); g.arc(x, CY, 27, -Math.PI / 2, -Math.PI / 2 + TAU * fr); g.stroke(); const z = 1 + pu * .22; TX(g, String(whole), x, CY + 1, 24 * z, hot ? '#d0201c' : '#3a2a38', { w: 700 });
      if (hot && !RM) { g.strokeStyle = `rgba(255,225,120,${(.35 + pu * .6).toFixed(2)})`; g.lineWidth = 3; g.lineCap = 'round'; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(x + s * 22, CY - 34, 22 + i * 7 + pu * 3, s < 0 ? 3.3 : 5.1, s < 0 ? 4.3 : 6.1); g.stroke(); } } };
    root.append(...VIEW.els, ROOM); for (const [p, v] of [['--bf1', VEN.bf[0]], ['--bf2', VEN.bf[1]], ['--em1', VEN.em[0]], ['--em2', VEN.em[1]]]) root.style.setProperty(p, v);

    /* ---------- 아이콘(SVG) ---------- */
    const SV = {
      cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="#FFF8E9"/><rect x="3" y="5" width="18" height="5" rx="2" fill="#F6BD45"/><path d="M8 3v4M16 3v4" stroke="#FFE18A" stroke-width="2.4" stroke-linecap="round"/><path d="M7 14l3 3 6-6" stroke="#176447" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
      dice: '<svg class="dn-d" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="#FFF8E9" stroke="#3d1f86" stroke-width="1.5"/><g fill="#6535CB"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/></g></svg>',
      ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
      no: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
      chk: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#B5F2DD" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      crown: '<svg viewBox="0 0 20 16"><path d="M2 13L1 3l5 4 4-6 4 6 5-4-1 10z" fill="#30233F"/><circle cx="10" cy="9" r="1.6" fill="#FFE18A"/></svg>',
      beer: '<svg viewBox="0 0 24 24"><g stroke="#30233F" stroke-width="1.6" stroke-linejoin="round"><path d="M16 10h2.4a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H16" fill="none"/><path d="M4.5 7h11.5v13a2 2 0 0 1-2 2H6.500a2 2 0 0 1-2-2z" fill="#F6BD45"/><path d="M4 8.500a2.600 2.600 0 0 1 1.500-4.800a3.600 3.600 0 0 1 6.200-1a3 3 0 0 1 4.800 3.300a1.800 1.800 0 0 1-.5 2.500z" fill="#FFFDF4"/></g><path d="M8 12v6M12 12v6" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/></svg>',
      day: '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="3" fill="#30233F"/><rect x="4" y="6" width="16" height="4" rx="2" fill="#B72D38"/><rect x="8" y="13" width="3" height="3" fill="#FFF8E9"/></svg>',
      bigok: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#176447" stroke="#FFE18A" stroke-width="3"/><path d="M14 25l7 7 13-15" stroke="#FFF8E9" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      bigno: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#B72D38" stroke="#FFD0CD" stroke-width="3"/><path d="M16 16l16 16M32 16L16 32" stroke="#FFF8E9" stroke-width="5" stroke-linecap="round"/></svg>'
    };
    const EMO = {   // 머리 위 감정 표시 9종(얼굴 그림은 바꾸지 않고 덧그림)
      heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#F49A98" stroke="#B72D38" stroke-width="1.5"/></svg>',
      sweat: '<svg viewBox="0 0 24 24"><path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#9fd6ff" stroke="#2a6ea8" stroke-width="1.5"/></svg>',
      note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#FFE18A" stroke-width="2.4" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#FFE18A"/><circle cx="17.5" cy="16" r="3" fill="#FFE18A"/></svg>',
      quest: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFF8E9" stroke="#6947A5" stroke-width="2"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2.2" stroke="#6947A5" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.4" fill="#6947A5"/></svg>',
      excl: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFE18A" stroke="#D49A26" stroke-width="2"/><path d="M12 6v8" stroke="#30233F" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.6" fill="#30233F"/></svg>',
      spark: '<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#FFE18A" stroke="#D49A26" stroke-width="1.2"/></svg>',
      anger: '<svg viewBox="0 0 24 24"><path d="M4 9c3 0 5-2 5-5M20 9c-3 0-5-2-5-5M4 15c3 0 5 2 5 5M20 15c-3 0-5 2-5 5" stroke="#E44843" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
      thumb: '<svg viewBox="0 0 24 24"><path d="M7 11h-3v10h3zM7 11l4-8c2 0 3 1 2.5 3L13 10h6a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.5 21H7" fill="#FFE18A" stroke="#D49A26" stroke-width="1.5"/></svg>',
      clap: '<svg viewBox="0 0 24 24"><path d="M8 20l-4-7 3-2 3 4V5a1.5 1.5 0 0 1 3 0v6h1V4a1.5 1.5 0 0 1 3 0v7h1V6a1.5 1.5 0 0 1 3 0v8c0 4-3 6-6 6z" fill="#FFE18A" stroke="#D49A26" stroke-width="1.3"/><path d="M3 4l2 2M2 9h2.5" stroke="#FFE18A" stroke-width="2" stroke-linecap="round"/></svg>'
    };

    /* ---------- 화면 ---------- */
    const emb = h('div', { class: 'dn-emb' }); emb.innerHTML = SV.cal + '회식 일정<br>조율';
    const cardsEl = h('div', { class: 'dn-cards' });
    const faceOf = p => p.manager ? BOSS_FACE.idle : DN_FACES[p.no].p256;
    const rowFace = p => p.manager ? BOSS_FACE.idle : DN_FACES[p.no].p256;
    const cards = P.map((p, i) => {
      const el = h('div', { class: 'dn-card a-idle' + (p.manager ? ' dn-boss' : '') }), pf = h('div', { class: 'dn-pf' }), img = h('img', { alt: p.name, src: faceOf(p), draggable: 'false' });
      img.style.animationDelay = (-i * .43) + 's'; pf.append(img);
      const emo = h('div', { class: 'dn-emo' }), ck = h('div', { class: 'dn-ck' }); ck.innerHTML = SV.chk;
      el.append(pf, h('div', { class: 'dn-nm' }, p.name), emo, ck, h('div', { class: 'dn-shine' }));
      if (p.manager) { const cr = h('div', { class: 'dn-crown' }); cr.innerHTML = SV.crown + '고정'; el.append(cr); }
      cardsEl.append(el); return { el, img, emo, p };
    });
    const board = h('div', { class: 'dn-board' }), panel = h('div', { class: 'dn-panel' });
    const dice = h('button', { class: 'dn-dice', type: 'button', 'aria-disabled': 'false' }); dice.innerHTML = SV.dice + '<span>랜덤 일정 생성</span>';
    const head = h('div', { class: 'dn-head' }), sub = h('div', { class: 'dn-s' }); sub.innerHTML = '6명 모두 <b>○ 가능</b>한 요일을 찾아 회식 날짜를 정하세요';
    head.append(h('div', { class: 'dn-t' }, '일정 관리'), sub, dice);
    const grid = h('div', { class: 'dn-grid' });
    const dh0 = h('div', { class: 'dn-dh dn-who' }, '다음 주'); grid.append(dh0);
    DAYS.forEach(d => { const e = h('div', { class: 'dn-dh' }); e.innerHTML = SV.day + d + '요일'; grid.append(e); });
    const rowH = [], cells = [];
    P.forEach((p, pi) => {
      const rh = h('div', { class: 'dn-rh' + (p.manager ? ' dn-boss' : '') }); rh.append(h('img', { src: rowFace(p), alt: '' }), p.name); grid.append(rh); rowH.push(rh);
      cells.push(DAYS.map((_, d) => { const y = S.grid[pi][d], e = h('div', { class: 'dn-cell ' + (y ? 'dn-y' : 'dn-n'), 'data-p': pi, 'data-d': d }); e.innerHTML = (y ? SV.ok : SV.no) + (y ? '가능' : '불가'); grid.append(e); return e; }));
    });
    const rl = h('div', { class: 'dn-rl' }); rl.innerHTML = SV.beer + '회식 날짜'; grid.append(rl);
    const picks = DAYS.map((d, di) => { const b = h('button', { class: 'dn-pick dn-wait', type: 'button', disabled: 'disabled', 'data-d': di }); b.innerHTML = SV.cal + d + '요일로'; grid.append(b); return b; });
    panel.append(head, grid); board.append(panel);
    const memo = h('div', { class: 'dn-side dn-memo' }), ul = h('ul');
    const CHK = ['인원 6명 확인', '일정표 받기', '되는 날 찾기', '날짜 확정'];
    const chkLi = CHK.map(t => { const li = h('li'); li.append(h('i'), h('span', null, t)); ul.append(li); return li; });
    memo.append(h('h4', null, '체크리스트'), ul);
    const photo = h('div', { class: 'dn-side dn-photo' }), tiles = P.map(p => { const e = h('div', { class: p.manager ? 'm' : '' }); e.append(h('img', { src: faceOf(p), alt: '', draggable: 'false' })); return e; }), pg = h('div', { class: 'dn-pg' }); pg.append(...tiles); photo.append(pg, h('b', null, '회식 참석자'));
    const ov = h('canvas', { class: 'dn-ov' }); ov.width = W * 2; ov.height = H * 2; const og = ov.getContext('2d'); og.scale(2, 2); og.imageSmoothingQuality = 'low';
    const tip = h('div', { class: 'dn-tip' }), gen = h('div', { class: 'dn-gen' }, '일정 생성 중…');
    root.append(emb, cardsEl, board, ...DECO, memo, photo, gen, tip, ov);

    const pimgs = P.map(p => { const im = new Image(); im.src = faceOf(p); return im; });

    /* ---------- v12.8: 줄 · 칸 자리(실제 화면에서 잼) · 강조 띠 · 찢어지는 달력 장 ---------- */
    const at = el => { let x = 0, y = 0, e = el; while (e && e !== root) { x += e.offsetLeft + (e === el ? 0 : e.clientLeft); y += e.offsetTop + (e === el ? 0 : e.clientTop); e = e.offsetParent; } return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 }; };
    const RC = cells.map(r => r.map(at)), RP = picks.map(at), RN = rowH.map(at), RD = [...grid.querySelectorAll('.dn-dh')].slice(1).map(at), RK = cards.map(o => at(o.el)), COL = RD.map((o, d) => ({ x: o.x - 4, y: o.y - 4, w: o.w + 8, h: RP[d].y + RP[d].h - o.y + 9, cx: o.cx }));
    const colSp = (v, v2, z) => { z = z || 1; const w = COL[0].w, hh = COL[0].h, [k, q] = mkc(w + 24, hh + 24); q.translate(12, 12); for (const [lw, a] of [[13, .1], [8, .18], [4, .5]]) RR(q, 0, 0, w, hh, 12, null, `rgba(${v},${a})`, lw); RR(q, 0, 0, w, hh, 12, LG(q, 0, 0, 0, hh, `rgba(${v},${.26 * z})`, `rgba(${v},${.05 * z})`, `rgba(${v},${.22 * z})`), `rgba(${v2},.95)`, 2); return k; };
    const HOV = colSp('255,190,60', '255,214,110', .4), GRN = colSp('60,226,142', '226,255,238'), REDC = colSp('240,66,58', '255,220,212'), putCol = (g, k, d, a) => { if (a <= .01) return; g.globalAlpha = a; g.drawImage(k, COL[d].x - 12, COL[d].y - 12, COL[d].w + 24, COL[d].h + 24); g.globalAlpha = 1; };
    const hv = DAYS.map(() => 0); let hovD = -1;
    /* 달력 한 장(두 조각) */
    const LEAFW = 84, LEAFH = 92, leaf = d => { const zig = []; for (let i = 0; i <= 9; i++) zig.push([LEAFW * (.5 + (i % 2 ? .07 : -.06) + (i - 4.5) * -.035), LEAFH * i / 9]); return [0, 1].map(s => { const [k, q] = mkc(LEAFW + 8, LEAFH + 8); q.translate(4, 4); const cut = o => { q.beginPath(); zig.forEach(([x, y], i) => i ? q.lineTo(x + o, y) : q.moveTo(x + o, y)); q.lineTo(s ? LEAFW + 4 : -4, LEAFH + 4); q.lineTo(s ? LEAFW + 4 : -4, -4); q.closePath(); };
      q.save(); cut(s ? -2.4 : 2.4); q.clip(); RR(q, 0, 0, LEAFW, LEAFH, 7, '#ffffff'); q.restore(); q.save(); cut(0); q.clip(); RR(q, 0, 0, LEAFW, LEAFH, 7, LG(q, 0, 0, 0, LEAFH, '#fffaf0', '#f0e2cc'), '#4a3440', 2.4); RR(q, 1, 1, LEAFW - 2, 23, [6, 6, 0, 0], '#c8343c'); TX(q, '다음 주', LEAFW / 2, 13, 12.5, '#fff'); TX(q, DAYS[d], LEAFW / 2, 53, 42, '#30233f'); TX(q, '요일', LEAFW / 2, 80, 12.5, '#7a6870'); q.restore(); return k; }); };
    let LEAVES = null, TEAR = null;
    const drawTear = (g, tt) => { if (!TEAR || tt > .85) return; const u = cl01(tt / .1), y0 = RP[TEAR.d].y - 18, x = clamp(RP[TEAR.d].cx, 60, W - 60), z = .7 + .3 * back(u), v = Math.max(0, tt - .1); g.save(); g.globalAlpha = cl01((.85 - tt) * 5); [-1, 1].forEach((s, i) => { g.save(); g.translate(x + s * v * 150, y0 - 90 * v + 620 * v * v); g.rotate(RM ? 0 : s * v * 1.7); g.scale(z, z); g.drawImage(TEAR.k[i], -LEAFW / 2 - 4, -LEAFH / 2 - 4, LEAFW + 8, LEAFH + 8); g.restore(); }); g.restore(); };

    /* ---------- 음식 그림(장소마다 다른 안주) · 맥주잔 ---------- */
    const INK2 = '#2a1c22', beer = (q, x, y, s) => { q.save(); q.translate(x, y); q.scale(s, 1); q.beginPath(); q.ellipse(15, 1, 8, 10, 0, 0, TAU); q.strokeStyle = INK2; q.lineWidth = 6.6; q.stroke(); q.strokeStyle = '#e8f2f8'; q.lineWidth = 3.4; q.stroke(); RR(q, -13, -17, 27, 37, [3, 3, 7, 7], LG(q, -13, 0, 14, 0, '#ffd45a', '#f2a21e', '#d47e12'), INK2, 2.2); for (const xx of [-7, 0, 7]) BX(q, xx - 1, -8, 2.4, 23, 'rgba(255,255,255,.35)'); for (const [a, b, r] of [[-9, -18, 6.4], [-2, -21, 7.6], [6, -20, 6.8], [11, -16, 5]]) CI(q, a, b, r, '#fffdf4', INK2, 1.6); for (const [a, b, r] of [[-9, -17, 5.4], [-2, -19, 6.6], [6, -18.4, 5.8], [11, -15.4, 4]]) CI(q, a, b, r, '#fffdf4'); BX(q, -12, -15, 25, 5, '#fffdf4'); q.restore(); };
    const toast = () => { const [k, q] = mkc(120, 48); TX(q, '건배!', 60, 24, 30, '#ffe27a', { st: '#2a1424', lw: 8 }); return k; }; let TOAST = toast();
    const MUG = (() => { const [k, q] = mkc(56, 60); beer(q, 24, 34, 1); return k; })();
    const food = (q, x, y, w, hh) => { q.save(); RR(q, x, y, w, hh, 10, LG(q, x, y, x, y + hh, VEN.sbg, '#7a4a34'), '#4a2c24', 2.4); q.beginPath(); q.roundRect(x + 1, y + 1, w - 2, hh - 2, 9); q.clip(); q.fillStyle = RG(q, x + w / 2, y + hh * .5, w * .62, 'rgba(255,214,130,.75)', 'rgba(255,170,90,.2)', 'rgba(255,170,90,0)'); q.fillRect(x, y, w, hh); const tb = hh * .4; BX(q, x, y + hh - tb, w, tb, LG(q, 0, y + hh - tb, 0, y + hh, '#8a4e2c', '#b8763f')); BX(q, x, y + hh - tb, w, 2, 'rgba(255,230,180,.5)'); q.translate(x + w / 2, y + hh * .74); { const z = Math.min(1.28, w / 108); q.scale(z, z); }
      const stm = (a, b) => { q.globalAlpha = .8; q.drawImage(STEAM, a - 13, b - 13, 26, 26); q.drawImage(STEAM, a - 4, b - 27, 22, 22); q.globalAlpha = 1; };
      if (MAP.id === 'A') { EL(q, 0, 4, 46, 12, 'rgba(0,0,0,.35)'); PG(q, [[-44, -14], [44, -14], [32, 6], [-32, 6]], LG(q, 0, -14, 0, 6, '#5a5058', '#2a2228'), INK2, 2.2); EL(q, 0, -14, 44, 11, '#ff7a2a', INK2, 2.2); EL(q, 0, -14, 36, 8, RG(q, 0, -14, 36, '#ffe07a', '#ff8a2a', '#c4341a')); for (let i = -4; i < 5; i++) LN(q, [[i * 9, -14 - 10 * Math.sqrt(1 - (i / 5) ** 2)], [i * 9, -14 + 10 * Math.sqrt(1 - (i / 5) ** 2)]], '#3a3038', 1.5); for (const [a, b] of [[-21, -17], [1, -21], [21, -15], [-3, -9]]) { RR(q, a - 11, b - 5, 22, 10, 4, LG(q, 0, b - 5, 0, b + 5, '#e87a5a', '#a83a2a'), INK2, 1.6); LN(q, [[a - 7, b - 1.5], [a + 7, b - 1.5]], '#ffd8c0', 2.2); LN(q, [[a - 6, b + 2], [a + 4, b + 2]], '#7a2418', 1.4); } stm(-20, -36); stm(16, -40); }
      if (MAP.id === 'B') { EL(q, -8, 6, 44, 10, 'rgba(0,0,0,.35)'); EL(q, -8, -2, 43, 13, '#f4f0e6', INK2, 2.2); EL(q, -8, -5, 35, 10, RG(q, -8, -6, 36, '#ffe08a', '#f0b040', '#c87a22'), INK2, 1.6); for (let i = 0; i < 9; i++) LN(q, [[-34 + i * 6.4, -7 + (i % 3) * 3], [-28 + i * 6.4, -9 + (i % 2) * 5]], i % 3 ? '#3f9a4a' : '#5ac05a', 2.6); for (const [a, b] of [[-22, -8], [-4, -3], [10, -8]]) { q.beginPath(); q.arc(a, b, 4, .6, 4.4); q.strokeStyle = '#ff7a5a'; q.lineWidth = 3; q.stroke(); } EL(q, 38, 4, 15, 4, 'rgba(0,0,0,.3)'); q.beginPath(); q.moveTo(23, -14); q.quadraticCurveTo(26, 5, 38, 5); q.quadraticCurveTo(50, 5, 53, -14); q.closePath(); q.fillStyle = LG(q, 23, 0, 53, 0, '#f0c860', '#a87a24'); q.fill(); q.strokeStyle = INK2; q.lineWidth = 2; q.stroke(); EL(q, 38, -14, 15, 4.4, '#fffdf4', INK2, 1.8); stm(-14, -24); }
      if (MAP.id === 'C') { EL(q, -12, 6, 40, 9, 'rgba(0,0,0,.35)'); EL(q, -12, 0, 39, 11, '#fff8ea', INK2, 2.2); for (const [a, b, s] of [[-32, -9, 11], [8, -9, 11], [-12, -10, 12], [-22, -21, 11], [-2, -22, 11]]) { CI(q, a, b, s, RG(q, a - 3, b - 4, s + 3, '#ffd084', '#e0903a', '#a8581c'), INK2, 1.8); for (let i = 0; i < 4; i++) CI(q, a - 5 + i * 3.4, b - 3 + (i % 2) * 5, 1.2, 'rgba(255,240,200,.75)'); } LN(q, [[-34, -31], [-24, -24]], INK2, 7); LN(q, [[-34, -31], [-24, -24]], '#fff4e0', 4); CI(q, -36, -33, 3.6, '#fff4e0', INK2, 1.4); beer(q, 38, -14, 1); }
      if (MAP.id === 'D') { EL(q, 0, 6, 42, 10, 'rgba(0,0,0,.4)'); EL(q, 0, 3, 41, 9, '#a8683c', INK2, 2); q.beginPath(); q.moveTo(-34, -18); q.quadraticCurveTo(-34, 6, -14, 6); q.lineTo(14, 6); q.quadraticCurveTo(34, 6, 34, -18); q.closePath(); q.fillStyle = LG(q, -34, 0, 34, 0, '#4a4048', '#2c2228', '#1c1418'); q.fill(); q.strokeStyle = INK2; q.lineWidth = 2.2; q.stroke(); EL(q, 0, -18, 35, 10, '#5a5058', INK2, 2.2); EL(q, 0, -18, 30, 7.6, RG(q, 0, -19, 31, '#ff9a5a', '#e0502a', '#a82a1a')); for (const [a, b, cc] of [[-16, -19, '#5ac05a'], [-5, -21, '#fff0d8'], [8, -16, '#5ac05a'], [16, -20, '#fff0d8'], [-9, -14, '#a85a3a'], [3, -17, '#a85a3a']]) RR(q, a - 4, b - 2, 8, 4.4, 2, cc); LN(q, [[22, -20], [42, -44]], INK2, 5.6); LN(q, [[22, -20], [42, -44]], '#e0c06a', 3); stm(-16, -36); stm(6, -42); }
      if (MAP.id === 'E') { EL(q, 0, 6, 46, 10, 'rgba(0,0,0,.35)'); RR(q, -46, -6, 92, 12, 4, LG(q, 0, -6, 0, 6, '#f4f0e6', '#c8bca8'), INK2, 2.2); for (let i = 0; i < 4; i++) { const a = -32 + i * 21; q.save(); q.translate(a, -8); q.rotate(-.5); LN(q, [[0, 10], [0, -40]], '#7a4a24', 2.6); for (let j = 0; j < 4; j++) RR(q, -6, -36 + j * 10, 12, 9, 3, j % 2 ? '#4aa85a' : LG(q, -6, 0, 6, 0, i % 2 ? '#ff9a4a' : '#e87048', '#a8441c'), INK2, 1.6); q.restore(); } stm(10, -40); }
      q.restore(); };
    /* 둥근 도장 */
    const stampSp = (a, b, col) => { const [k, q] = mkc(100, 100); q.translate(50, 50); CI(q, 0, 0, 43, 'rgba(255,250,240,.9)', col, 5); CI(q, 0, 0, 35.5, null, col, 1.8); TX(q, a, 0, -13, 25, col); TX(q, b, 0, 14, 25, col); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) CI(q, -44 + Math.random() * 88, -44 + Math.random() * 88, .5 + Math.random() * 1.1, 'rgba(0,0,0,.7)'); return k; };
    const faceTile = (q, i, x, y, s) => { const m = P[i].manager; RR(q, x, y, s, s, 7, LG(q, x, y, x, y + s, m ? '#f6cf72' : '#8a70c0', m ? '#a8701c' : '#46336a')); q.save(); q.beginPath(); q.roundRect(x, y, s, s, 7); q.clip(); const im = pimgs[i]; if (im.complete && im.naturalWidth) { q.imageSmoothingQuality = 'high'; q.drawImage(im, x, y + 2, s, s); } q.restore(); RR(q, x, y, s, s, 7, null, m ? '#c8902a' : '#5a4480', 2.4); };

    /* 회식 안내장 */
    const IW = 500, IH = 334, IX = 177, IY = 150, invite = (d, line) => { const [k, q] = mkc(IW + 20, IH + 24), T1 = VEN.em; q.translate(10, 8); RR(q, 4, 9, IW, IH, 16, 'rgba(20,8,20,.42)'); RR(q, 0, 0, IW, IH, 16, LG(q, 0, 0, 0, IH, '#fffcf2', '#f8ecd4'), '#3a2632', 3); RR(q, 7, 7, IW - 14, IH - 14, 11, null, '#d4a23c', 2); RR(q, 11, 11, IW - 22, IH - 22, 9, null, 'rgba(212,162,60,.45)', 1);
      PG(q, [[92, 14], [408, 14], [396, 32], [408, 50], [92, 50], [104, 32]], LG(q, 0, 14, 0, 50, T1[0], T1[1]), '#3a2632', 2); LN(q, [[108, 18.5], [392, 18.5]], 'rgba(255,236,180,.6)', 1.4); TX(q, '회식 안내장', IW / 2, 33, 22, '#fff3cf');
      RR(q, 22, 62, 108, 128, 10, '#ffffff', '#4a3440', 2.6); RR(q, 23.4, 63.4, 105, 30, [8, 8, 0, 0], LG(q, 0, 63, 0, 93, '#e4525a', '#b72d38')); TX(q, '다음 주', 76, 79, 15, '#fff'); for (const x of [46, 106]) RR(q, x - 3, 55, 6, 15, 3, '#c8ccd4', '#4a3440', 1.4); TX(q, DAYS[d], 76, 129, 54, '#30233f'); TX(q, '요일', 76, 174, 16, '#6a5862');
      food(q, 142, 62, 134, 128); [['장소', VEN.shop], ['시간', '저녁 7시'], ['참석', '6명 전원']].forEach(([a, b], i) => { const y = 78 + i * 43; RR(q, 287, y - 10, 34, 19, 6, T1[0]); TX(q, a, 304, y, 11.5, '#fff'); TX(q, b, 287, y + 20, 17, '#30233f', { al: 'left' }); });
      P.forEach((p, i) => { const x = 27 + i * 76; faceTile(q, i, x, 202, 60); TX(q, p.name, x + 30, 273, 13, p.manager ? '#8a5a1a' : '#30233f'); });
      RR(q, 24, 286, IW - 48, 32, 9, '#fff', '#c9a45a', 1.8); q.font = `700 15px ${FNT}`; const w1 = q.measureText('“' + line + '”').width; TX(q, '지부장', IW / 2 - w1 / 2 - 14, 302.5, 13, '#a8701c'); TX(q, '“' + line + '”', IW / 2 + 22, 302.5, 15, '#30233f'); return k; };
    /* 시간 초과: 매달린 나무 간판 */
    const SW2 = 262, SH2 = 196, plank = () => { const [k, q] = mkc(SW2 + 16, SH2 + 78); q.translate(8, 68); for (const x of [38, SW2 - 38]) { LN(q, [[x, -58], [x, 8]], '#2a1812', 5); LN(q, [[x, -58], [x, 8]], '#c8a060', 2.4); CI(q, x, -60, 6, RG(q, x - 2, -62, 8, '#ffe9a8', '#d8a03a', '#8a5a18'), '#2a1812', 1.8); } RR(q, 3, 6, SW2, SH2, 12, 'rgba(10,4,8,.45)'); RR(q, 0, 0, SW2, SH2, 12, LG(q, 0, 0, 0, SH2, '#a8683a', '#7a4422'), '#2a1812', 3.4); for (let i = 1; i < 4; i++) { LN(q, [[3, i * SH2 / 4], [SW2 - 3, i * SH2 / 4]], 'rgba(40,16,6,.5)', 2); LN(q, [[3, i * SH2 / 4 + 2], [SW2 - 3, i * SH2 / 4 + 2]], 'rgba(255,214,150,.2)', 1.2); } RR(q, 9, 9, SW2 - 18, SH2 - 18, 8, 'rgba(255,246,224,.93)', '#5a3018', 2); for (const [x, y] of [[38, 5], [SW2 - 38, 5]]) CI(q, x, y, 4, '#e0b04a', '#2a1812', 1.4);
      RR(q, SW2 / 2 - 58, 17, 116, 24, 8, '#c8303a'); TX(q, '시간 초과', SW2 / 2, 29.5, 15, '#fff'); food(q, 18, 50, 104, 98); TX(q, '오늘', 188, 74, 34, '#b0202c'); TX(q, '회식 확정', 188, 108, 23, '#30233f'); TX(q, '6시 출발', 188, 134, 15, '#7a4a20'); RR(q, 18, 156, SW2 - 36, 24, 7, '#30233f'); TX(q, '장소 · ' + VEN.shop, SW2 / 2, 168.5, 14, '#ffe9b0'); return k; };
    /* 요일 이름표(고른 날 · 다 되는 날): 표 위쪽 빈 자리에, 자기 열을 가리킴 */
    const pill = (w, col, px, a, b, big) => { const hh = 42, [k, q] = mkc(w + 12, hh + 14), g1 = col === 'r' ? ['#ff8a7c', '#c62f38'] : ['#4fd69c', '#15885a']; q.translate(6, 4); const p = () => { q.beginPath(); q.roundRect(0, 0, w, hh, 11); }; p(); q.strokeStyle = '#2a1a24'; q.lineWidth = 5; q.stroke(); PG(q, [[px - 11, hh - 3], [px + 11, hh - 3], [px, hh + 7]], g1[1], '#2a1a24', 4.4); p(); q.fillStyle = LG(q, 0, 0, 0, hh, g1[0], g1[1]); q.fill(); PG(q, [[px - 9, hh - 4], [px + 9, hh - 4], [px, hh + 4.5]], g1[1]); RR(q, 3, 3, w - 6, 18, 8, 'rgba(255,255,255,.18)'); q.font = `700 14px ${FNT}`; const tw = Math.max(q.measureText(b).width, 60), tx = clamp(px, tw / 2 + 9, w - tw / 2 - 9); TX(q, a, tx, 13.5, 16, '#fff'); TX(q, b, tx, 30.5, 13.5, '#fff'); return { k, w: w + 12, h: hh + 14 }; };
    let STP = stampSp('회식', '확정', '#c8303a'); LEAVES = DAYS.map((_, d) => leaf(d));
    /* 웹 글꼴이 늦게 오면 글자가 든 그림만 다시 구움 */
    { const fk = `700 20px 'IBM Plex Sans KR'`, ch = VEN.sign + VEN.shop + '회식확정안내장다음주월화수목금요일오늘출발시간초과장소참석명전원저녁가능못가요여섯모두지부장건배' + P.map(p => p.name).join('') + D.LINES.bossWin.join(''); if (document.fonts && document.fonts.load && !document.fonts.check(fk, ch)) document.fonts.load(fk, ch).then(() => { if (c.over || ended) return; VIEW.fonts(); STP = stampSp('회식', '확정', '#c8303a'); TOAST = toast(); LEAVES = DAYS.map((_, d) => leaf(d)); }, () => {}); }

    /* ---------- 소리(전용 합성 16종 + 환경음 · 공통 음량 · 끝나면 정지) ---------- */
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(out()); s.start(); const L = { s, g }; loops.push(L); return L; } catch (e) { return null; } };
    const SFX = {
      start: () => { [392, 523, 659].forEach((f, i) => tone(f, .1, 'triangle', .035, i * .06)); },                               // 1 시작
      dice: () => { for (let i = 0; i < 6; i++) noise(.05, 'bandpass', 1800 + i * 200, .05, 3, i * .07); },                     // 2 주사위 굴림
      card: i => { tone(660 + i * 60, .05, 'triangle', .025); noise(.04, 'highpass', 4000, .02, 1); },                          // 3 카드 등장
      cell: d => { tone(880 + d * 90, .03, 'square', .01); },                                                                  // 4 일정 칸 등장
      ready: () => { [784, 1046].forEach((f, i) => tone(f, .09, 'triangle', .035, i * .07)); },                                 // 5 준비 완료
      hover: () => { tone(1500, .012, 'sine', .008); },                                                                         // 6 버튼 올림
      locked: () => { tone(220, .06, 'square', .02); },                                                                         // 7 잠긴 주사위
      pick: () => { noise(.05, 'bandpass', 1200, .07, 2); tone(523, .06, 'triangle', .03); },                                   // 8 날짜 선택
      cellOk: i => { tone(784 + i * 98, .08, 'triangle', .03); },                                                              // 9 칸 확인
      check: () => { tone(1318, .05, 'sine', .03); tone(1760, .07, 'sine', .025, .04); },                                       // 10 체크
      success: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .18, 'triangle', .05, i * .08)); },                // 11 성공
      cheer: () => { for (let i = 0; i < 10; i++) noise(.04, 'bandpass', 2200, .05, 1.5, .1 + i * .07 + Math.random() * .03); }, // 12 박수
      wrong: () => { tone(196, .25, 'sawtooth', .04); tone(185, .3, 'sawtooth', .03, .05); },                                    // 13 오답
      buzz: () => { tone(110, .35, 'square', .02, .05); },                                                                      // 14 경고
      boss: () => { tone(147, .14, 'sine', .05); tone(123, .2, 'sine', .04, .12); },                                           // 15 지부장 헛기침
      tick: () => { tone(1400, .03, 'square', .015); }                                                                          // 16 남은 시간
    };
    const play = (n, a) => { snd[n] = (snd[n] || 0) + 1; SFX[n](a); };
    const amb = { ac: loop('lowpass', 170, .7, .009) };                                                                         // 에어컨
    if (MAP.id === 'C') amb.pantry = loop('lowpass', 90, 1.2, .012);                                                           // 탕비실 냉장고 웅웅
    if (MAP.id === 'E' || MAP.id === 'A') amb.city = loop('bandpass', 640, .4, .004);                                          // 창밖 도시
    c.cleanup(() => { loops.forEach(L => { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); } catch (e) {} }); loops.length = 0; });
    const ambSeen = new Set(Object.keys(amb).filter(n => amb[n]));
    let clockAt = 1, keyAt = .7, tickAt = 4;

    /* ---------- 말풍선(동시에 2개까지 · 정답 요일은 절대 말하지 않음) ---------- */
    const bubs = [];
    const bubble = (ci, txt, force) => {
      for (let i = bubs.length - 1; i >= 0; i--) if (!bubs[i].el.isConnected) bubs.splice(i, 1);
      if (bubs.some(b => b.ci === ci)) return;
      if (bubs.length >= 2) { if (!force) return; const o = bubs.shift(); o.el.remove(); }
      const x = Math.min(W - 160, 122 + ci * 104 + 6), el = h('div', { class: 'dn-bub' }, txt), low = bubs.some(o => Math.abs(o.x - x) < 165 && !o.low);
      el.style.left = x + 'px'; if (low) el.style.top = '146px'; root.append(el);                                   // 옆 말풍선과 겹치면 한 줄 아래로
      const b = { ci, el, x, low }; bubs.push(b); bubMax = Math.max(bubMax, bubs.length); bubTexts.push(txt);
      c.after(1800, () => { el.remove(); const j = bubs.indexOf(b); if (j >= 0) bubs.splice(j, 1); });
    };
    /* ---------- 캐릭터 동작 18종(CSS) · 지부장 표정 ---------- */
    const CHAR = { idle: '대기', breath: '숨쉬기', smile: '미소', think: '고민', check: '일정 확인', worry: '걱정', surprise: '놀람', pout: '삐침', nod: '끄덕임', shake: '고개 젓기', sigh: '한숨', joy: '기쁨', clap: '박수', thumb: '엄지척', party: '축하', panic: '당황', down: '실망', appear: '등장' };
    const act = (ci, a, emo) => { const cd = cards[ci]; cd.el.className = cd.el.className.replace(/\ba-\w+/g, '').trim() + ' a-' + a; charSeen.add(CHAR[a]);
      if (emo) { cd.emo.innerHTML = EMO[emo]; cd.emo.classList.remove('dn-on'); void cd.emo.offsetWidth; cd.emo.classList.add('dn-on'); emoSeen.add(emo); } };
    const BOSSX = { idle: '평소', sus: '일정 확인', smug: '흡족', angry: '불만', shock: '놀람', down: '한숨' };
    const bossFace = f => { cards[0].img.src = BOSS_FACE[f] || BOSS_FACE.idle; bossSeen.add(BOSSX[f]); };
    bossFace('idle');

    /* ---------- 상태 · 결과 ---------- */
    let late = false, ended = false, result = null, cbN = 0, pickD = -1, failMsg = '', gt = 0, fc = 0, idleAt = 1.2, fidgetAt = .9, bossAt = 2.6;
    let pt = 0, viewAt = -1; const STM = { B: [[98, 462]], C: [[34, 456]], E: [[88, 462]] };
    const finish = () => { if (cbN || c.over) return; cbN++; if (result === 'win') c.win(); else c.fail(failMsg); setState('DISPOSED'); };
    const lock = () => { picks.forEach(b => { b.disabled = true; }); dice.setAttribute('aria-disabled', 'true'); };
    const checkItem = i => { if (chkLi[i].classList.contains('dn-on')) return; chkLi[i].classList.add('dn-on'); play('check'); animSeen.add('체크리스트 체크'); };
    /* ---------- 끝 장면(고른 뒤에만 정답과 관계있는 빛이 나옴): 시각표대로 한 번씩 실행 ---------- */
    let END = null, endClock = 0; const NB = n => RM ? Math.ceil(n * .35) : n;
    const say = (s, x) => { const o = root.querySelector('.dn-say'); if (o) o.remove(); root.append(h('div', { class: 'dn-say' }, s)); };
    const begin = (kind, d, q) => { END = { kind, d, at: performance.now(), q: q.sort((a, b) => a[0] - b[0]), lit: 0, bad: [], shake: 0 }; root.classList.add('dn-fin'); bubs.forEach(x => x.el.remove()); bubs.length = 0; hovD = -1; if (kind !== 'win') root.classList.add('dn-lost'); tip.classList.remove('dn-on'); gen.classList.remove('dn-on'); };
    const shakeB = () => { board.classList.remove('dn-shk'); void board.offsetWidth; board.classList.add('dn-shk'); };
    /* 다 되는 날의 칸 여섯 개를 위에서 아래로 초록으로 켬 */
    const litRow = (d, p, soft) => { const o = RC[p][d]; cells[p][d].classList.add('dn-okx'); END.lit = p + 1; FXL.flare(o.cx, o.cy, soft ? 40 : 62, 'green', .4, soft ? .7 : 1); if (!soft) { FXL.ring(o.cx, o.cy, 44, 'gold', 5, .4); FXL.burst(o.cx, o.cy, NB(7), { c: ['gold', 'white', 'green'], sp: 190, g: 220, s: 2.6, life: .5 }); FXL.burst(o.cx, o.cy, NB(3), { k: 'star', c: 'gold', sp: 90, g: 40, s: 7, life: .6 }); } };

    function pick(d) {
      if (state !== 'PLAYING' || ended || c.over) return;
      ended = true; pickD = d; setState('ANSWER_SELECTED'); c.pause(true); lock(); play('pick');
      const b = picks[d]; b.classList.remove('dn-wait'); b.classList.add('dn-press'); c.after(120, () => b.classList.remove('dn-press'));
      const r = D.judge(S, d);
      if (r.ok) {
        result = 'win'; setState('SUCCESS'); const line = D.LINES.bossWin[irand(0, 1)], q = [];
        q.push([.1, () => { b.classList.add('dn-win'); const mk = h('span', { class: 'dn-mk' }); mk.innerHTML = SV.bigok; b.append(mk); checkItem(2); }]);
        for (let p = 0; p < N; p++) q.push([.1 + p * .085, () => { litRow(d, p); cards[p].el.classList.add('dn-ok'); play('cellOk', p); FXL.flare(RK[p].cx, RK[p].cy, 60, 'gold', .35, .7); }]);
        q.push([.62, () => { END.card = invite(d, line); photo.classList.add('dn-hot'); play('success'); FXL.flare(COL[d].cx, 330, 240, 'gold', .5, .9); bossFace('smug'); act(0, 'nod', 'thumb'); const acts = [['joy', 'note'], ['clap', 'clap'], ['thumb', 'thumb'], ['party', 'heart'], ['smile', 'spark']]; for (let p = 1; p < N; p++) { const [a, e] = acts[(p - 1) % acts.length]; act(p, a, e); } }]);
        q.push([1.12, () => { END.st = performance.now(); checkItem(3); tone(110, .12, 'sine', .12); noise(.09, 'lowpass', 700, .12, 1); FXL.ring(IX + 440, IY + 126, 66, 'red', 7, .4); FXL.burst(IX + 440, IY + 126, NB(16), { k: 'ink', c: '#c8303a', sp: 190, g: 260, s: 2.4, life: .5 }); }]);
        q.push([1.42, () => { play('cheer'); tone(1760, .16, 'sine', .05); tone(2349, .2, 'sine', .04, .03); FXL.flare(426, 142, 130, 'white', .3); FXL.ring(426, 142, 92, 'gold', 7, .5); FXL.burst(426, 138, NB(22), { c: ['gold', 'white'], sp: 300, ang: -1.57, spread: 1.4, g: 420, s: 3.4, life: .8 }); for (let i = 0; i < NB(12); i++) FXL.put({ k: 'ink', c: '#fff8e4', x: 426, y: 134, vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 160, g: 520, s: 2 + Math.random() * 2.4, life: .8 }); END.gb = performance.now(); FXL.confetti(150, 120, NB(34), 240, 120); FXL.confetti(700, 120, NB(34), 240, 120); }]);
        for (const [t0, x, y, cc] of [[1.5, 92, 190, 'gold'], [1.72, 764, 210, 'pink'], [1.96, 110, 380, 'blue'], [2.16, 752, 400, 'green']]) q.push([t0, () => { if (!RM) FXL.firework(x, y, cc); tone(300 + x * .5, .12, 'triangle', .02); }]);
        begin('win', d, q); c.after(2750, finish);
      } else {
        result = 'fail'; setState('FAILURE'); play('wrong'); play('buzz');
        const bad = []; for (let p = 0; p < N; p++) if (!S.grid[p][d]) bad.push(p);
        failMsg = `${DAYS[d]}요일은 ${P[bad[0]].name}${bad.length > 1 ? ` 외 ${bad.length - 1}명` : ''} 일정과 겹칩니다.\n모두 되는 날은 ${DAYS[S.ans]}요일! 결국 오늘 회식입니다.`;
        const q = [[.06, () => { b.classList.add('dn-lose'); const mk = h('span', { class: 'dn-mk' }); mk.innerHTML = SV.bigno; b.append(mk); bossFace('shock'); act(0, 'surprise', 'excl'); play('boss'); shakeB(); }]];
        bad.forEach((p, i) => q.push([.16 + i * .13, () => { const el = cells[p][d], o = RC[p][d]; el.classList.add('dn-bad', 'dn-why'); { const w = D.REASONS[S.why[p][d]]; el.innerHTML = w.length > 5 ? w : SV.no + w; } END.bad.push([p, performance.now()]);
          FXL.ring(o.cx, o.cy, 56, 'red', 7, .45); FXL.flare(o.cx, o.cy, 70, 'red', .4); FXL.burst(o.cx, o.cy, NB(12), { k: 'shard', c: ['#ff7a6c', '#ffd0c8', '#c62f38'], sp: 210, g: 420, s: 4, life: .7 }); tone(196 - i * 14, .14, 'sawtooth', .035);
          const cd = cards[p]; cd.el.classList.add('dn-cant'); cd.el.append(h('div', { class: 'dn-tag' }, '못 갑니다')); FXL.ring(RK[p].cx, RK[p].cy, 70, 'red', 6, .4); act(p, 'panic', p ? 'sweat' : 'anger'); if (tiles[p]) tiles[p].classList.add('x'); }]));
        q.push([.3, () => cards.forEach((cd, p) => { if (!bad.includes(p)) { if (p) cd.el.classList.add('dn-dim'); } })]);
        q.push([.62, () => { bossFace('angry'); act(0, 'shake', 'anger'); say(bad.length === 1 && !bad[0] ? '그날은 내가 안 되네.' : D.LINES.bossNo[irand(0, 1)]); }]);
        for (let p = 0; p < N; p++) q.push([1.0 + p * .05, () => { litRow(S.ans, p, true); tone(660 + p * 70, .05, 'triangle', .02); }]);
        q.push([1.32, () => { END.ar = performance.now(); FXL.ring(COL[S.ans].cx, COL[S.ans].y + 14, 60, 'green', 6, .5); }]);
        q.push([1.75, () => { bossFace('smug'); act(0, 'nod'); say('됐네.\n오늘 가지!'); play('boss'); }]);
        { const a = Math.min(d, S.ans), e = Math.max(d, S.ans), m = clamp((COL[a].cx + COL[e].cx) / 2, 137 + 128, 608), mkp = (dd, x0, x1) => { x0 = Math.max(x0, COL[dd].cx - 104); x1 = Math.min(x1, COL[dd].cx + 104); return [pill(x1 - x0, dd === d ? 'r' : 'g', COL[dd].cx - x0, `${DAYS[dd]}요일`, dd === d ? `${bad.length}명이 못 가요` : '여섯 명 모두 가능', 1), x0 - 6, dd === d ? .4 : 1.05]; }; END = null; begin('bad', d, q); END.pl = [mkp(a, 137, m - 3), mkp(e, m + 3, 726)]; }
        c.after(2700, finish);
      }
      TEAR = { d, k: LEAVES ? LEAVES[d] : leaf(d) }; const o = RP[d]; FXL.flare(o.cx, o.cy, 80, r.ok ? 'gold' : 'red', .3, .8); FXL.burst(o.cx, o.cy - 20, NB(14), { k: 'chip', c: ['#fffaf0', '#f0e2cc', '#c8343c'], sp: 230, ang: -1.57, spread: 1.7, g: 420, s: 3.4, life: .75 }); noise(.16, 'highpass', 2600, .09, 1, .08);
    }
    /* 시간 초과: 공통 처리(남은 시간 0)보다 60ms 먼저 잡아 끝 장면을 보여 줌. 결과는 그대로 실패 */
    function late_() {
      if (state !== 'PLAYING' || ended || c.over) return;
      ended = true; result = 'fail'; setState('FAILURE'); c.pause(true); lock(); const a = S.ans; TEAR = null;
      failMsg = `시간 초과! 모두 되는 날은 ${DAYS[a]}요일이었습니다.\n결국 회식은 오늘로 정해졌습니다.`;
      const reg = [[137, COL[a].x - 6], [COL[a].x + COL[a].w + 6, 717]].sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))[0], x = (reg[0] + reg[1]) / 2, pw = 148, px = clamp(COL[a].cx - pw / 2, 137, 717 - pw);
      const q = [[0, () => { for (let i = 0; i < 5; i++) { tone(1320, .06, 'square', .035, i * .12); tone(1050, .06, 'square', .03, .06 + i * .12); } FXL.ring(CX, CY, 90, 'red', 8, .5); FXL.burst(CX, CY - 30, NB(18), { c: ['gold', 'red'], sp: 260, g: 160, s: 3, life: .6 }); shakeB(); picks.forEach(b => b.classList.add('dn-wait')); bossFace('sus'); }],
        [.42, () => { END.sg = performance.now(); END.sgk = plank(); END.sgx = x; }], [.62, () => { tone(98, .2, 'sine', .14); noise(.14, 'lowpass', 500, .13, 1); FXL.burst(x, 398, NB(16), { k: 'chip', c: ['#c8a060', '#a8683a', '#f0dcb0'], sp: 190, ang: -1.57, spread: 1.5, g: 480, s: 3, life: .7 }); shakeB(); bossFace('smug'); act(0, 'joy', 'note'); say('시간 다 됐네.\n오늘 가지!'); play('boss'); for (let p = 1; p < N; p++) act(p, p % 2 ? 'down' : 'sigh', 'sweat'); }]];
      for (let p = 0; p < N; p++) q.push([1.0 + p * .05, () => { litRow(a, p, true); tone(660 + p * 70, .05, 'triangle', .02); }]);
      q.push([1.3, () => { END.ar = performance.now(); FXL.ring(COL[a].cx, COL[a].y + 14, 60, 'green', 6, .5); }]);
      begin('late', a, q); END.pl = [[pill(pw, 'g', COL[a].cx - px, `${DAYS[a]}요일`, '여섯 명 모두 가능', 1), px - 6, 1.05]]; c.after(2700, finish);
    }
    const drawEnd = (g, t) => { const e = END; if (!e) return; const T_ = (performance.now() - e.at) / 1000, d = e.d; endClock = T_;
      while (e.q.length && e.q[0][0] <= T_) e.q.shift()[1]();
      if (e.kind === 'win') { const dim = cl01((T_ - .62) / .25); if (dim > 0) { g.globalAlpha = dim * .54; BX(g, 0, 0, W, H, '#1c1024'); g.globalAlpha = 1; } if (!RM && T_ > .62) FXL.rays(g, 427, IY + 160, 470, 'gold', .6 * dim, t * .22); putCol(g, GRN, d, cl01(T_ * 5) * (1 - dim * .8)); FXL.draw(g);
        if (e.card) { const u = cl01((T_ - .64) / .34), z = RM ? 1 : .55 + .45 * back(u), y = IY + (1 - ease(u)) * 190; g.save(); g.globalAlpha = cl01(u * 3); g.translate(IX + IW / 2, y + IH / 2); g.scale(z, z); g.drawImage(e.card, -IW / 2 - 10, -IH / 2 - 8, IW + 20, IH + 24); if (e.st) { const v = cl01((performance.now() - e.st) / 130), s = 2.1 - 1.1 * ease(v); g.globalAlpha = cl01(v * 2); g.translate(440 - IW / 2, 126 - IH / 2); g.rotate(-.2); g.scale(s, s); g.drawImage(STP, -50, -50, 100, 100); } g.restore(); }
        if (T_ > 1.05) { const u = ease((T_ - 1.05) / .37), cl = T_ > 1.42 ? Math.max(0, 1 - (T_ - 1.42) / .3) : 0; for (const s of [-1, 1]) { g.save(); g.translate(426 + s * (24 + (1 - u) * 330 + cl * 5), 144 - Math.sin(u * 3.1) * 20); g.scale(s < 0 ? -1 : 1, 1); if (!RM) g.rotate((1 - u) * .7 - .16); g.drawImage(MUG, -24, -34, 56, 60); g.restore(); } } if (e.gb) { const v = (performance.now() - e.gb) / 1000, z = .5 + .5 * back(v / .22); g.save(); g.globalAlpha = cl01(v * 8); g.translate(426, 92); g.scale(z, z); g.drawImage(TOAST, -60, -24, 120, 48); g.restore(); } }
      else { const dark = cl01(T_ / .3); const keep = e.kind === 'bad' ? [d, S.ans] : [d]; g.globalAlpha = dark * (e.kind === 'bad' ? .5 : .62); for (let i = 0; i < 5; i++) if (!keep.includes(i) || (e.kind === 'bad' && i === S.ans && T_ < .95) || (e.kind === 'late' && T_ < .95)) RR(g, COL[i].x + 1, COL[i].y, COL[i].w - 2, COL[i].h, 9, '#2c1a30'); if (e.kind === 'late') { RR(g, 134, COL[0].y, 122, COL[0].h, 9, '#2c1a30'); } g.globalAlpha = 1;
        if (e.kind === 'bad') { putCol(g, REDC, d, cl01(T_ * 6)); for (const [p, t0] of e.bad) { const u = ease((performance.now() - t0) / 220), n = RN[p], o = RC[p][d], x0 = n.x - 2, x1 = o.x + o.w + 3, hh = o.h + 5; g.strokeStyle = '#ffe3dc'; g.lineWidth = 5; g.beginPath(); g.roundRect(x0, o.y - 2.5, (x1 - x0) * u, hh, 10); g.stroke(); g.strokeStyle = '#e0383c'; g.lineWidth = 2.8; g.stroke(); } }
        putCol(g, GRN, S.ans, cl01((T_ - 1) * 5) * (.82 + .18 * Math.sin(t * 7)));
        if (e.sg) { const u = (performance.now() - e.sg) / 1000, y = u < .2 ? -260 * (1 - (u / .2) ** 2) : RM ? 0 : -Math.abs(Math.sin((u - .2) * 13)) * 20 * Math.exp(-(u - .2) * 7), x0 = clamp(e.sgx - SW2 / 2, 134, 718 - SW2); g.save(); g.beginPath(); g.rect(0, 131, W, H); g.clip(); g.drawImage(e.sgk, x0 - 8, 214 - 68 + y, SW2 + 16, SH2 + 78); g.restore(); }
        for (const [pl, x, t0] of e.pl) { const u = cl01((T_ - t0) / .2); if (u > 0) { const z = .6 + .4 * back(u); g.save(); g.globalAlpha = cl01(u * 2); g.translate(x + pl.w / 2, 131 + pl.h / 2); g.scale(z, z); g.drawImage(pl.k, -pl.w / 2, -pl.h / 2, pl.w, pl.h); g.restore(); } }
        FXL.edge(g, '226,34,40', (RM ? .35 : .85) * (1 - cl01(T_ / .5)) + .2); FXL.draw(g); }
    };
    const pick_ = arr => arr[Math.floor(Math.random() * arr.length)];

    /* ---------- 입력: 버튼(마우스 · 터치) · 키보드 1~5 · 중복 입력 한 번만 ---------- */
    picks.forEach((b, d) => { c.on(b, 'click', e => { e.preventDefault(); pick(d); }); const hov = () => { if (state !== 'PLAYING' || ended || hovD === d) return; hovD = d; play('hover'); FXL.burst(RP[d].cx, RP[d].y + 2, NB(6), { k: 'star', c: 'gold', sp: 70, ang: -1.57, spread: 1.2, g: 30, s: 5, life: .5, w: RP[d].w }); }, off = () => { if (hovD === d) hovD = -1; }; c.on(b, 'pointerenter', hov); c.on(b, 'focus', hov); c.on(b, 'pointerleave', off); c.on(b, 'blur', off); });
    c.on(document, 'keydown', e => { if (e.repeat) return; const n = '12345'.indexOf(e.key); if (n >= 0) { e.preventDefault(); pick(n); } });
    c.on(dice, 'click', e => { e.preventDefault(); if (dice.getAttribute('aria-disabled') === 'true' || state !== 'GENERATING_SCHEDULE') { play('locked'); dice.classList.remove('dn-roll'); void dice.offsetWidth; } });
    /* 일정 칸 사유: 올리면(터치는 누르면) 말풍선 — 몰라도 풀 수 있는 덤 정보 */
    let tipT = 0;
    const showTip = el => { const pi = +el.dataset.p, d = +el.dataset.d, ok = S.grid[pi][d];
      tip.textContent = `${P[pi].name} · ${DAYS[d]}요일 — ${ok ? '참석 가능' : D.REASONS[S.why[pi][d]]}`;
      const rr = root.getBoundingClientRect(), er = el.getBoundingClientRect(), sx = W / (rr.width || W), sy = H / (rr.height || H);
      const x = (er.left - rr.left) * sx + (er.width * sx) / 2, y = (er.top - rr.top) * sy;
      tip.style.left = Math.max(4, Math.min(W - 200, x - 80)) + 'px'; tip.style.top = Math.max(4, y - 30) + 'px'; tip.classList.add('dn-on'); tipSeen++; tipT = 0; if (state === 'PLAYING') { const o = RC[pi][d]; FXL.burst(o.cx, o.cy, NB(4), { k: 'star', c: 'white', sp: 60, g: 0, s: 5, life: .35, w: o.w * .8, h: 20 }); } };
    cells.flat().forEach(el => {
      c.on(el, 'pointerenter', e => { if (e.pointerType !== 'touch' && el.classList.contains('dn-in')) showTip(el); });
      c.on(el, 'pointerleave', e => { if (e.pointerType !== 'touch') tip.classList.remove('dn-on'); });
      c.on(el, 'pointerdown', e => { if (e.pointerType === 'touch' && el.classList.contains('dn-in')) { showTip(el); tipT = 1.6; } });
    });

    /* ---------- 일정 생성 연출(약 0.72초, 시간 멈춤): 주사위 → 카드 6장 → 요일 순서대로 칸 ---------- */
    const GX = TST && TST.genX ? TST.genX : 1;                                         // 검사용 느린 재생(스크린샷)
    setState('SELECTING_EMPLOYEES'); play('start');
    dice.classList.add('dn-roll'); gen.classList.add('dn-on'); play('dice'); animSeen.add('주사위 회전'); { const o = at(dice); FXL.flare(o.cx, o.cy, 90, 'violet', .5); FXL.burst(o.cx, o.cy, NB(18), { c: ['violet', 'gold', 'white'], sp: 330, ang: 2.5, spread: 1, g: 60, s: 3.4, life: .6 }); }
    cards.forEach((cd, i) => c.after((40 + i * 55) * GX, () => { cd.el.classList.add('dn-in'); rowH[i].classList.add('dn-in'); play('card', i); FXL.flare(RK[i].cx, RK[i].cy, i ? 62 : 84, 'gold', .35, i ? .6 : 1); FXL.burst(RK[i].cx, RK[i].y + RK[i].h - 6, NB(i ? 5 : 10), { k: 'star', c: ['gold', 'white'], sp: 110, ang: -1.57, spread: 1.3, g: 80, s: 6, life: .5, w: 80 }); charSeen.add(CHAR.appear); if (i === 0) animSeen.add('지부장 카드 빛'); animSeen.add('카드 반짝임'); }));
    c.after(380 * GX, () => { setState('GENERATING_SCHEDULE'); checkItem(0); animSeen.add('일정표 등장'); });
    DAYS.forEach((_, d) => c.after((380 + d * 60) * GX, () => { for (let p = 0; p < N; p++) { cells[p][d].style.transitionDelay = p * 12 + 'ms'; cells[p][d].classList.add('dn-in'); FXL.P.length < 380 && FXL.put({ k: 'glow', c: 'gold', x: RC[p][d].cx, y: RC[p][d].cy, s: 46, life: .3 + p * .02, a: .85 }); } if (!RM) for (let i = 0; i < 4; i++) FXL.put({ k: 'streak', c: 'gold', x: COL[d].cx - 30 + i * 20, y: COL[d].y + 24, vy: 900, vx: 60, s: 4, life: .32 }); play('cell', d); }));
    c.after(720 * GX, () => {
      setState('READY'); gen.classList.remove('dn-on'); dice.classList.remove('dn-roll'); dice.setAttribute('aria-disabled', 'true'); dice.querySelector('span').textContent = '생성 완료';
      picks.forEach((b, d) => { b.disabled = false; b.classList.remove('dn-wait'); FXL.ring(RP[d].cx, RP[d].cy, 46, 'gold', 4, .35); }); checkItem(1); play('ready');
      setState('PLAYING'); c.pause(false); bossFace('sus');
    });

    c.cleanup(() => { ended = true; if (!states.includes('DISPOSED')) setState('DISPOSED'); });
    /* ---------- 테스트 훅 ---------- */
    c.cleanup(() => { FXL.clear(); window.__dinnerLast = { st: result === 'win' ? 'won' : result === 'fail' ? 'fail' : 'play', map: MI, why: failMsg, t: +pt.toFixed(2), pick: pickD, ans: S.ans, relax: !!c.relax }; });
    if (window.__toegun) {
      const T_ = window.__toegun.dinner = {
        st: () => ({ st: result === 'win' ? 'won' : result === 'fail' ? 'fail' : 'play', t: +pt.toFixed(2), endT: +endClock.toFixed(2), ready: states.includes('PLAYING'), map: MI, left: c.limit - c.elapsed(), limit: c.limit, hov: hovD, parts: FXL.P.length }),
        info: () => ({ map: MAP.id, mapName: MAP.name, diff: dk, seed, state, states: states.slice(), ans: S.ans, grid: S.grid.map(r => r.slice()), people: P.map(p => p.name), boss0: P[0].manager, tries: S.tries, fallback: !!S.fallback,
          pickD, result, ended, cb: cbN, flat, relax: c.relax, tier: c.tier, limit: c.limit, elapsed: c.elapsed(), over: c.over, why: S.why.map(r => r.slice()), shop: VEN.shop, cmd: (document.getElementById('cmd') || {}).textContent,
          env: [...envSeen], anims: [...animSeen], chars: [...charSeen], boss: [...bossSeen], emo: [...emoSeen], amb: [...ambSeen], snd: Object.assign({}, snd), used: [], tipSeen, bubMax, bubTexts: bubTexts.slice(), checks: chkLi.map(l => l.classList.contains('dn-on')), parts: FXL.P.length, diceLocked: dice.getAttribute('aria-disabled') === 'true' }),
        pick, tipText: () => tip.classList.contains('dn-on') ? tip.textContent : ''
      };
      c.cleanup(() => { if (TST) { const cv = window.__dinnerCov = window.__dinnerCov || { env: [], anims: [], chars: [], boss: [], emo: [], amb: [], snd: {}, used: [], maps: [], cbs: [], states: [] };
        for (const [a, b] of [[cv.env, envSeen], [cv.anims, animSeen], [cv.chars, charSeen], [cv.boss, bossSeen], [cv.emo, emoSeen], [cv.amb, ambSeen], [cv.states, states]]) for (const v of b) if (!a.includes(v)) a.push(v);
        for (const n in snd) cv.snd[n] = (cv.snd[n] || 0) + snd[n]; if (!cv.maps.includes(MAP.id)) cv.maps.push(MAP.id); cv.cbs.push(cbN); }
        if (window.__toegun && window.__toegun.dinner === T_) delete window.__toegun.dinner; });
    }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      gt += dt; fc++; if (!ended && state === 'PLAYING') pt += dt;
      /* 평소 동작: 정답을 드러내지 않는 것만(숨쉬기 · 고민 · 일정 확인 · 미소) */
      if (state === 'PLAYING') {
        fidgetAt -= dt; if (fidgetAt <= 0) { fidgetAt = 1.1 + Math.random() * .8; const ci = 1 + irand(0, N - 2); act(ci, pick_(['breath', 'think', 'check', 'smile', 'pout', 'idle'])); c.after(1300, () => { if (state === 'PLAYING') act(ci, 'idle'); }); }
        idleAt -= dt; if (idleAt <= 0) { idleAt = 2.2 + Math.random(); bubble(1 + irand(0, N - 2), pick_(D.LINES.idle)); }
        bossAt -= dt; if (bossAt <= 0) { bossAt = 2.4 + Math.random(); const f = pick_(['idle', 'sus']); bossFace(f); if (Math.random() < .35) play('boss'); }
        const rem = Math.max(0, (c.limit - c.elapsed()) / 1000); if (rem < tickAt && rem > 0) { tickAt = Math.floor(rem); play('tick'); if (rem < 4) { FXL.ring(CX, CY, 58, 'red', 5, .45); tone(88, .12, 'sine', .09); tone(74, .12, 'sine', .07, .15); } }
        if (c.limit - c.elapsed() <= 60) late_();
        if (!ended && rem < 3 && !late) { late = true; bossAt = 99; bossFace('down'); act(0, 'sigh'); }                       // 시간이 거의 없으면 지부장 한숨
      }
      /* 환경음: 벽시계 째깍(A · D) · 키보드(A · B · E) */
      clockAt -= dt; if (clockAt <= 0) { clockAt = 1; if (MAP.id === 'A' || MAP.id === 'D') { tone(2600, .012, 'square', .004); ambSeen.add('clock'); } }
      keyAt -= dt; if (keyAt <= 0) { keyAt = .15 + Math.random() * .9; if ('ABE'.includes(MAP.id)) { noise(.025, 'bandpass', 2400 + Math.random() * 1200, .012, 3); ambSeen.add('keyboard'); } }
      if (tipT > 0) { tipT -= dt; if (tipT <= 0) tip.classList.remove('dn-on'); }
      /* 창밖(작은 캔버스 두 장) */
      if (gt - viewAt > .028 || fc < 3) { viewAt = gt; VIEW.draw(gt + 1.5); }
      /* 효과 캔버스 */
      og.clearRect(0, 0, W, H); FXL.step(dt);
      if (STM[MAP.id]) for (const [x, y] of STM[MAP.id]) for (let i = 0; i < 3; i++) { const u = (gt * .4 + i / 3) % 1, s = 4 + u * 9; og.globalAlpha = Math.sin(u * 3.1) * .6; og.drawImage(STEAM, x + Math.sin(u * 6 + i * 2) * 3 - s, y - u * 34 - s, s * 2, s * 2); } og.globalAlpha = 1;
      if (MAP.id === 'D') FXL.spr(og, 'glow', 'gold', 30, 456, 44, .3);
      if (MAP.id === 'E' && !RM) for (let i = 0; i < 7; i++) { const u = (gt * .07 + i / 7) % 1; FXL.spr(og, 'glow', 'gold', 14 + (i * 37) % 96 + Math.sin(gt + i) * 6, 440 - u * 60, 2.4, Math.sin(u * 3.1) * .8); }
      const rem = END && END.kind === 'late' ? 0 : Math.max(0, (c.limit - c.elapsed()) / 1000), hot = state === 'PLAYING' && rem < 4;
      drawClock(og, gt, rem, !!(END && END.kind === 'late'), 0);
      for (let d = 0; d < 5; d++) { hv[d] += ((hovD === d && !ended ? 1 : 0) - hv[d]) * Math.min(1, dt * 14); putCol(og, HOV, d, hv[d] * .8); }
      if (hot) { const pu = Math.max(0, 1 - (Math.ceil(rem) - rem) * 2.6); FXL.edge(og, '232,40,34', .22 + (4 - rem) * .08 + (RM ? 0 : pu * .28)); }
      if (END) drawEnd(og, gt); else FXL.draw(og);
      if (TEAR && END) drawTear(og, endClock); FXL.drawPop(og);
    });
  } };
