add({ id: 'sign', name: '결재냐 반려냐', cmd: '서류를 보고 결재 또는 반려하라', hint: '서명 · 도장 · 날짜가 모두 있으면 → 결재, 하나라도 빠지면 ← 반려 (버튼 클릭도 가능) · 틀리면 실패', boss: '내 대신 결재 좀 하게. 빠진 게 있으면 반려야.', time: SIGN_CONFIG.TIME_LIMIT, lv: 2, icon: '🖋️',
  setup(root, c) {
    /* v4.6 remaster: 도트로 줄인 Blender 사무실 책상(3종) 위 모니터 속 '지력상사 전자결재' 프로그램.
       서류 50종 중 20장(완화 15장)을 중복 없이 뽑고, 결재/반려 정답 · 누락 조합 · 기안자 · 서명 · 도장 · 날짜를 시작할 때 확정.
       규칙은 그대로: 서명 · 도장 · 날짜가 모두 있으면 결재, 하나라도 빠지면 반려, 틀리면 바로 실패 */
    if (!document.getElementById('sg-css')) document.head.append(h('style', { id: 'sg-css' }, SIGN_CSS));
    const C = SIGN_CONFIG, AS = C.ANIMATION_SPEED || 1, IMG = SIGN_IMG, AW = 426, AH = 274;
    const T = { stamp: C.STAMP_ANIMATION_MS / AS, exit: C.DOCUMENT_EXIT_MS / AS, enter: C.DOCUMENT_ENTER_MS / AS };
    root.classList.add('sg-root'); root.style.setProperty('--stamp', T.stamp); root.style.setProperty('--exit', T.exit); root.style.setProperty('--enter', T.enter);
    const names = Object.keys(SIGN_SCENES); let sid; do { sid = pick(names); } while (names.length > 1 && sid === SIGN_LAST_SCENE); if (window.__signTest && names.includes(window.__signTest.map)) sid = window.__signTest.map; SIGN_LAST_SCENE = sid;
    const SCN = SIGN_SCENES[sid], LY = IMG.scenes[sid];
    const docs = signGenerateRound(c.relax), total = docs.length;
    let ready = false, finished = false, busy = false, idx = 0, okN = 0, noN = 0, streak = 0, t = 0;

    /* ---------- 캔버스(하늘 · 사무실 · 모니터 · 앞 소품 · 환경 움직임) ---------- */
    const cv = h('canvas', { class: 'sg-cv', width: AW, height: AH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; root.append(cv);
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = {}; c.pause(true);
    const need = ['sky', 'bg', 'mon', 'front'].map(k => load(LY[k].u).then(i => IM[k] = i)).concat([load(IMG.tool.u).then(i => IM.tool = i)]);
    const lights = (SCN.lights || []).map(([x, y, col]) => ({ x, y, col, ph: rand(0, 6.28), sp: rand(.3, 1.2) }));
    const steam = [];
    const draw = dt => {
      t += dt;
      if (IM.sky) g.drawImage(IM.sky, 0, 0);
      for (const L of lights) { const on = Math.sin(t * L.sp + L.ph) > -.55; g.fillStyle = on ? L.col : '#141a30'; g.fillRect(L.x, L.y, 2, 3); }
      if (IM.bg) g.drawImage(IM.bg, 0, 0);
      if (SCN.lamp) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .1 + .02 * Math.sin(t * 2.1); g.fillStyle = '#ffcf7a'; g.beginPath(); g.ellipse(SCN.lamp[0] + 6, SCN.lamp[1] + 34, 34, 14, 0, 0, 6.29); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (IM.mon) g.drawImage(IM.mon, LY.mon.x, LY.mon.y);
      if (SCN.led) { const a = .55 + .45 * Math.sin(t * 2.4); g.fillStyle = `rgba(150,255,170,${a.toFixed(2)})`; g.fillRect(Math.round(SCN.led[0]) - 1, Math.round(SCN.led[1]) - 1, 2, 2); }
      if (IM.front) g.drawImage(IM.front, LY.front.x, LY.front.y);
      if (SCN.steam) {
        if (Math.random() < dt * 5) steam.push({ x: SCN.steam[0] + rand(-6, 6), y: SCN.steam[1], a: 1, w: rand(.6, 1.4) });
        for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.y -= dt * 9; s.x += Math.sin(t * 3 + s.w * 5) * dt * 4; s.a -= dt * .7; if (s.a <= 0) { steam.splice(i, 1); continue; } g.fillStyle = `rgba(255,255,255,${(s.a * .45).toFixed(2)})`; g.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
      }
    };
    c.frame(dt => draw(dt / (c.speed || 1)));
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
    /* v12.2 효과: 도장 충격파 · 서류함으로 날아가는 빛 · 처리 표시등 · 연속 처리 테두리 빛 · 경보 · 축포. 서류 위에는 도장 찍는 순간만 그림 */
    const fxc = h('canvas', { width: 1704, height: 1096, style: 'position:absolute;left:0;top:0;width:852px;height:548px;z-index:9;pointer-events:none' }), fg = fxc.getContext('2d'); root.append(fxc);
    const FS = { log: [], t: 0, comets: [], comboT: 9, alarm: -1, win: -1, marks: null, shk: 0, next: 0 };
    const [LEDB, lq] = FXL.mk(total * 20 + 22, 26); { lq.fillStyle = '#15131f'; lq.beginPath(); lq.roundRect(1, 1, total * 20 + 20, 24, 12); lq.fill(); lq.strokeStyle = '#4a4668'; lq.lineWidth = 2; lq.stroke(); lq.fillStyle = 'rgba(255,255,255,.12)'; lq.beginPath(); lq.roundRect(6, 4, total * 20 + 10, 5, 3); lq.fill(); for (let i = 0; i < total; i++) { lq.fillStyle = '#2c2a3e'; lq.beginPath(); lq.arc(21 + i * 20, 13, 5.6, 0, 6.29); lq.fill(); } }
    const LX = 426 - total * 10 + 10, LY0 = 430, SCRB = [86, 36, 680, 372];
    const edgePt = u => { const [x, y, w, hh] = SCRB, L = 2 * (w + hh); let d = ((u % 1) + 1) % 1 * L; if (d < w) return [x + d, y]; d -= w; if (d < hh) return [x + w, y + d]; d -= hh; if (d < w) return [x + w - d, y + hh]; return [x, y + hh - (d - w)]; };
    const cometGo = yes => FS.comets.push({ yes, t: 0 });
    const fxFrame = dt => {
      FS.t += dt; FS.comboT += dt; FXL.step(dt); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, 1704, 1096); fg.setTransform(2, 0, 0, 2, 0, 0);
      FS.shk = Math.max(0, FS.shk - dt * 9); const sx = FS.shk ? Math.round((Math.random() - .5) * FS.shk * 2) : 0, sy = FS.shk ? Math.round((Math.random() - .5) * FS.shk) : 0, tf = sx || sy ? `translate(${sx}px,${sy}px)` : ''; if (scr.style.transform !== tf) scr.style.transform = tf;
      /* 처리 표시등: 한 장마다 하나씩 켜짐 */
      fg.drawImage(LEDB, 426 - total * 10 - 11, LY0 - 13, total * 20 + 22, 26);
      FS.log.forEach((v, i) => { const x = LX + i * 20, k = v.t = Math.min(1, v.t + dt * 4), cc = v.bad ? 'red' : v.yes ? 'green' : 'orange'; FXL.spr(fg, 'glow', cc, x, LY0, 15 - 4 * k, .95); fg.fillStyle = v.bad ? '#ff5a48' : v.yes ? '#5ff0a0' : '#ffa468'; fg.beginPath(); fg.arc(x, LY0, 5.6 + 5 * (1 - k), 0, 6.29); fg.fill(); fg.fillStyle = 'rgba(255,255,255,.75)'; fg.fillRect(x - 2.5, LY0 - 3.5, 3, 2); });
      if (ready && !finished && idx < total) { const x = LX + idx * 20; fg.globalAlpha = .45 + .4 * Math.sin(FS.t * 5); fg.strokeStyle = '#ffd86a'; fg.lineWidth = 2; fg.beginPath(); fg.arc(x, LY0, 7.5, 0, 6.29); fg.stroke(); fg.globalAlpha = 1; }
      /* 연속 처리: 화면 테두리를 도는 빛 */
      if (streak >= 3 && FS.alarm < 0) { const n = Math.min(10, 2 + Math.floor(streak / 2)), cc = streak >= 15 ? 'pink' : streak >= 10 ? 'gold' : streak >= 5 ? 'green' : 'blue'; fg.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const [x, y] = edgePt(FS.t * .16 + i / n - j * .007); FXL.spr(fg, 'glow', cc, x, y, 15 - j * 2, .8 - j * .14); } fg.globalCompositeOperation = 'source-over';
        const k = Math.max(0, 1 - FS.comboT / .22), px = Math.round(17 + k * 9); FXL.label(fg, `연속 ${streak}`, 716, LY0 + 1, px, streak >= 10 ? '#ffd86a' : '#c8ffe0'); }
      for (let i = FS.comets.length - 1; i >= 0; i--) { const m = FS.comets[i]; m.t += dt; const u = Math.min(1, m.t / .24), P0 = m.yes ? [600, 130, 745, 105, 722, 300] : [252, 130, 107, 105, 130, 300], q = v => { const w = 1 - v; return [w * w * P0[0] + 2 * w * v * P0[2] + v * v * P0[4], w * w * P0[1] + 2 * w * v * P0[3] + v * v * P0[5]]; };
        fg.globalCompositeOperation = 'lighter'; for (let j = 0; j < 9; j++) { const [x, y] = q(Math.max(0, u - j * .05)); FXL.spr(fg, 'glow', m.yes ? 'green' : 'orange', x, y, 20 - j * 1.8, .8 - j * .08); } fg.globalCompositeOperation = 'source-over'; const [x, y] = q(u); FXL.spr(fg, 'star', 'white', x, y, 10);
        if (u >= 1) { FS.comets.splice(i, 1); FXL.burst(x, y, 12, { c: m.yes ? ['green', 'gold'] : ['orange', 'white'], ang: -1.57, spread: 1.1, sp: 190, life: .5 }); FXL.ring(x, y, 34, m.yes ? 'green' : 'orange', 4, .35); FXL.pop('+1', x, y - 34, m.yes ? '#9dffc4' : '#ffc49a', 17, { life: .55 }); } }
      if (FS.win >= 0) { FS.win += dt; FXL.rays(fg, 426, 215, 470, 'gold', Math.min(.55, FS.win), FS.t * .3); if (FS.win > FS.next && FS.win < 1.9) { FS.next += .32; FXL.firework(rand(0, 1) < .5 ? rand(70, 180) : rand(672, 782), rand(70, 230), pick(['gold', 'green', 'pink', 'blue'])); } }
      if (FS.alarm >= 0) { FS.alarm += dt; const a = Math.min(1, FS.alarm * 6); for (const [x, d] of [[60, 1], [792, -1]]) { FXL.rays(fg, x, 26, 300, 'red', .5 * a, d * FS.t * 3.2); FXL.spr(fg, 'glow', 'red', x, 26, 46 + 14 * Math.sin(FS.t * 12), .9 * a); } FXL.edge(fg, '255,40,30', a * (.42 + .2 * Math.sin(FS.t * 9)));
        if (FS.marks && FS.alarm > .25) FS.marks.forEach((m, i) => { const k = Math.min(1, (FS.alarm - .25 - i * .1) / .18); if (k <= 0) return; const p = 2 * Math.sin(FS.t * 8); fg.globalAlpha = k; fg.strokeStyle = m.ok ? '#2fae66' : '#e0322a'; fg.lineWidth = 4; fg.beginPath(); fg.roundRect(m.x + 3 - p, m.y + 24 - p, m.w - 6 + p * 2, m.h - 28 + p * 2, 9); fg.stroke(); FXL.label(fg, m.ok ? '있음' : '빠짐', m.x + m.w / 2, m.y + m.h - 5, Math.round(17 * (1.5 - .5 * k)), m.ok ? '#8dffb8' : '#ff9a8c'); fg.globalAlpha = 1; }); }
      FXL.draw(fg); FXL.drawPop(fg);
    };
    c.frame(dt => fxFrame(dt / (c.speed || 1)));

    /* ---------- 전자결재 프로그램(모니터 화면) ---------- */
    const pendB = h('b'), okB = h('b', { class: 'ok' }, '0'), noB = h('b', { class: 'no' }, '0'), tmB = h('b', null, '01:00'), barI = h('i');
    const tray = (cls, label) => { const b = h('b', null, '0'), box = h('div', { class: 'sg-box' }); return { el: h('div', { class: 'sg-tray ' + cls }, box, h('span', null, label), b), b, box, n: 0 }; };
    const trL = tray('l', '반려함'), trR = tray('r', '완료함');
    const desk = h('div', { class: 'sg-desk' }, h('div', { class: 'sg-stk' }), h('div', { class: 'sg-stk b' }));
    const btnR = h('button', { class: 'sg-btn rej', type: 'button' }, h('span', { class: 'sg-bi' }), '← 반려', h('span', { class: 'sg-k' }, 'A'));
    const btnA = h('button', { class: 'sg-btn ok', type: 'button' }, h('span', { class: 'sg-k' }, 'D'), '결재 →', h('span', { class: 'sg-bi' }));
    const scr = h('div', { class: 'sg-scr' },
      h('div', { class: 'sg-title' }, h('span', { class: 'sg-app' }), '지력상사 전자결재', h('em', null, '· 결재냐 반려냐'), h('span', { class: 'sg-sp' }), h('i'), h('i'), h('i')),
      h('div', { class: 'sg-stat' }, h('span', null, '결재 대기 ', pendB), h('span', { class: 'sg-cnt' }, '결재 ', okB, '  ·  반려 ', noB), h('span', { class: 'sg-sp' }), h('span', { class: 'sg-tm' }, h('i', { class: 'sg-watch' }), '남은 시간 ', tmB)),
      h('div', { class: 'sg-bar' }, barI),
      h('div', { class: 'sg-body' }, trL.el, desk, trR.el),
      h('div', { class: 'sg-btns' }, btnR, btnA));
    const tool = h('img', { class: 'sg-tool', src: IMG.tool.u, alt: '', style: `width:${IMG.tool.w * 2}px;height:${IMG.tool.h * 2}px` });
    root.append(scr, tool);
    const pad = n => String(n).padStart(2, '0');
    const showStat = () => { pendB.textContent = `${pad(Math.min(idx + 1, total))} / ${pad(total)}`; okB.textContent = okN; noB.textContent = noN; barI.style.width = (okN + noN) / total * 100 + '%'; };
    const showTime = () => { const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000); tmB.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; tmB.classList.toggle('warn', s <= 10); };
    c.frame(showTime);

    /* 서류 꾸밈 값(정답과 무관, 서류마다 고정 난수) */
    const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
    const won = n => n.toLocaleString('ko-KR') + '원';
    const val = (rule, d, r) => {
      const ri = (a, b) => a + Math.floor(r() * (b - a + 1)), rp = a => a[Math.floor(r() * a.length)];
      const md = dd => `${pad(dd.getMonth() + 1)}.${pad(dd.getDate())}`, base = new Date(d.date.getTime() + ri(1, 20) * 864e5);
      if (Array.isArray(rule)) return rp(rule);
      if (SIGN_POOL[rule]) return rp(SIGN_POOL[rule]);
      if (rule[0] !== '#') return rule;
      const [k, a, b, u] = rule.slice(1).split(':');
      switch (k) {
        case 'period': { const e = new Date(base.getTime() + ri(1, 4) * 864e5); return `${md(base)} ~ ${md(e)}`; }
        case 'days': return ri(1, 5) + '일';
        case 'day': return `2026.${md(base)}`;
        case 'check': return '확인 대기';
        case 'phone': return `010-****-${ri(1000, 9999)}`;
        case 'time': return `${pad(ri(9, 17))}:${rp(['00', '30'])}`;
        case 'staff': return rp(SIGN_DRAFTERS);
        case 'team': return rp(['총무팀', '영업팀', '개발팀']);
        case 'num': return ri(+a, +b) + (u || '');
        case 'won': { const v = ri(+a, +b); return won(Math.round(v / (v > 1e6 ? 1e4 : 1e3)) * (v > 1e6 ? 1e4 : 1e3)); }
        case 'tax': return won(ri(10, 300) * 1000);
        case 'receipt': return `첨부 ${ri(1, 4)}매`;
        case 'empno': return (STAFF[d.drafter] && STAFF[d.drafter].no) ? 'JR-' + STAFF[d.drafter].no : 'JR-' + ri(1000, 3999);
        case 'vperson': return rp(['정 과장', '윤 대리', '서 팀장', '오 주임', '하 실장']);
        case 'month': return `2026년 ${d.date.getMonth() + 1}월`;
        case 'week': return `${d.date.getMonth() + 1}월 ${Math.ceil(d.date.getDate() / 7)}주차`;
        case 'pct': return ri(62, 128) + '%';
        case 'asset': return `JR-A-${ri(10000, 99999)}`;
      }
      return '-';
    };
    const dateText = d => { const y = d.date.getFullYear(), m = d.date.getMonth() + 1, dd = d.date.getDate();
      return [`${y}.${pad(m)}.${pad(dd)}`, `${y}-${pad(m)}-${pad(dd)}`, `${m} / ${dd}`, `${y}년 ${m}월 ${dd}일`][d.dateFmt]; };
    const mkDoc = d => {
      const cat = SIGN_CATS[d.cat], st = (typeof STAFF !== 'undefined' && STAFF[d.drafter]) || { rank: '', team: '' }, r = rngOf(d.seed);
      const face = typeof FACES !== 'undefined' && FACES[d.drafter];
      const sg = IMG.sig[d.drafter][d.sigVariant], se = IMG.seal[d.drafter][d.sealVariant];
      const fS = h('div', { class: 'sg-f' }, h('i', null, '서명'), h('div', null, d.signaturePresent ? h('img', { class: 'sg-sig', src: sg.u, alt: '', style: `width:${sg.w}px;height:${sg.h}px` }) : null));
      const fSe = h('div', { class: 'sg-f' }, h('i', null, '도장'), h('div', null, d.sealPresent ? h('img', { src: se.u, alt: '', style: `width:${se.w}px;height:${se.h}px;transform:rotate(${d.sealTilt}deg)` }) : null));
      const fD = h('div', { class: 'sg-f' }, h('i', null, '날짜'), h('div', null, d.datePresent ? h('span', { class: 'sg-date' }, dateText(d)) : null));
      const el = h('div', { class: 'sg-doc', style: `--c:${cat.color};--t:${cat.tint}` }, h('span', { class: 'sg-clip' }),
        h('div', { class: 'sg-dh' }, h('img', { class: 'sg-ic', src: IMG.icons[d.id], alt: '' }),
          h('div', { class: 'sg-tt' }, h('b', null, d.title), h('small', null, d.docNo + '  ·  ', h('em', null, cat.name + ' · ' + cat.dept))),
          C.ENABLE_EMPLOYEE_PORTRAIT ? h('div', { class: 'sg-dr' }, face ? h('img', { src: face, alt: '' }) : null, h('span', null, h('b', null, '기안 ' + d.drafter), `${st.team} · ${st.rank}`)) : null),
        h('div', { class: 'sg-dd' }, d.fields.map(([k, v]) => h('div', null, h('i', null, k), h('span', null, val(v, d, r))))),
        h('div', { class: 'sg-req' }, fS, fSe, fD));
      el.dataset.uid = d.uid; el._f = [fS, fSe, fD]; return el;
    };
    let cur = null;
    const showDoc = (anim) => {
      const d = docs[idx], el = mkDoc(d); cur = { uid: d.uid, el };
      if (anim && C.ENABLE_DOCUMENT_TRANSITION) el.classList.add('enter');
      desk.append(el); showStat(); SND.paper();
    };

    /* ---------- 소리(공통 음량 · 음소거, Web Audio 합성) ---------- */
    let amb = null;
    const noise = (sec, type, f, vol, q = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol;
      s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const ambOn = () => { if (opt.muted || !actx || amb) return; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) { last = (last + .05 * (Math.random() * 2 - 1)) / 1.05; dd[i] = last * 3; }
      const s = actx.createBufferSource(), lf = actx.createBiquadFilter(), ag = actx.createGain(); s.buffer = b; s.loop = true; lf.type = 'lowpass'; lf.frequency.value = 420; ag.gain.value = .016;
      const o = actx.createOscillator(), og = actx.createGain(); o.type = 'sine'; o.frequency.value = 120; og.gain.value = .004;          // 모니터 · 형광등 웅웅
      s.connect(lf).connect(ag).connect(out()); o.connect(og).connect(out()); s.start(); o.start(); amb = { s, o, ag, og };
    } catch (e) {} };
    const ambOff = () => { const a = amb; amb = null; if (!a) return; try { const t0 = actx.currentTime; a.ag.gain.setTargetAtTime(0, t0, .08); a.og.gain.setTargetAtTime(0, t0, .08); } catch (e) {} setTimeout(() => { try { a.s.stop(); a.o.stop(); } catch (e) {} }, 400); };
    c.cleanup(ambOff);
    const SND = {
      paper: () => noise(.08, 'highpass', 2600, .03),
      click: () => tone(1700, .025, 'square', .018),
      thump: () => { noise(.09, 'lowpass', 320, .14); tone(85, .1, 'sine', .09); },
      approve: () => { tone(988, .07, 'triangle', .04, .04); tone(1319, .12, 'triangle', .04, .11); },
      ret: () => { tone(740, .07, 'triangle', .035, .04); tone(554, .11, 'triangle', .035, .11); },
      tray: () => noise(.06, 'bandpass', 1300, .035, 1.5, .1),
      audit: () => { [880, 660, 880, 660].forEach((f, i) => tone(f, .09, 'square', .035, i * .11)); },
      streak: () => { tone(1047, .08, 'triangle', .035); tone(1568, .12, 'triangle', .035, .07); },
      done: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'triangle', .045, i * .085)); }
    };

    /* ---------- 효과 ---------- */
    const STAGE = (el) => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(), k = root.offsetWidth / R.width || 1; return { x: (r.left - R.left) * k, y: (r.top - R.top) * k, w: r.width * k, h: r.height * k }; };
    const particles = (x, y, cols) => { if (!C.ENABLE_PAPER_EFFECTS) return; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + rand(-.2, .2), v = rand(30, 64); const p = h('i', { class: 'sg-px', style: `left:${x - 3}px;top:${y - 3}px;background:${pick(cols)};--dx:${(Math.cos(a) * v).toFixed(0)}px;--dy:${(Math.sin(a) * v).toFixed(0)}px` }); root.append(p); c.after(480, () => p.remove()); } };
    const toast = (txt, cls) => { const el = h('div', { class: 'sg-toast ' + (cls || '') }, txt); root.append(el); c.after(950, () => el.remove()); };
    const press = b => { b.classList.add('dn'); c.after(60, () => b.classList.remove('dn')); };
    const stampOn = (el, yes, wrong) => {
      const box = STAGE(el), cx = box.x + box.w / 2, cy = box.y + box.h * .48;
      tool.style.left = (cx - IMG.tool.w) + 'px'; tool.style.top = (cy - IMG.tool.h * 2 + 6) + 'px';
      tool.classList.remove('go'); void tool.offsetWidth; tool.classList.add('go');
      const showImp = yes ? C.ENABLE_APPROVAL_STAMP : C.ENABLE_REJECTION_STAMP;
      c.after(T.stamp * .5, () => {
        SND.thump();
        if (showImp) { const s = pick(yes ? IMG.approve : IMG.reject), im = h('img', { class: 'sg-imp', src: s.u, alt: '', style: `width:${s.w}px;height:${s.h}px;--r:${irand(-14, 8)}deg` }); el.append(im); void im.offsetWidth; im.classList.add('on'); }
        if (C.ENABLE_PAPER_EFFECTS) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
        if (!wrong) particles(cx, cy, yes ? ['#f0b43c', '#ffd86a', '#4fb07a'] : ['#e0675c', '#f0a090', '#fff3e6']);
        FXL.ring(cx, cy, 175, wrong ? 'red' : yes ? 'gold' : 'orange', 9, .3); FXL.ring(cx, cy, 110, 'white', 4, .22); FXL.flare(cx, cy, 120, wrong ? 'red' : yes ? 'gold' : 'orange', .22, .8);
        FXL.burst(cx, cy, wrong ? 26 : 14, { c: wrong ? ['red', 'white'] : yes ? ['gold', 'green'] : ['orange', 'red'], sp: 520, g: 0, drag: 2.4, life: wrong ? .5 : .26, s: 4 }); FXL.burst(cx, cy, 10, { k: 'ink', c: yes ? '#3f9e6c' : '#c4453a', sp: 380, g: 500, life: .3, s: 3 }); FS.shk = wrong ? 9 : 2.2;
      });
    };

    /* ---------- 판정(누르는 순간 확정) ---------- */
    const act = (yes, btn) => {
      if (!ready || busy || finished || c.over || !cur) return;
      const d = docs[idx]; if (cur.uid !== d.uid) return;           // 이전 서류의 늦은 입력은 버림
      busy = true; root.classList.add('sg-lock'); press(btn); SND.click();
      const right = yes === signCanApprove(d), el = cur.el;
      if (!right && C.FAIL_ON_WRONG_DECISION) {
        finished = true; c.pause(true); stampOn(el, yes, true); FS.log.push({ yes, bad: true, t: 0 });
        const LACK = ['서명', '도장', '날짜'].filter((n, i) => ![d.signaturePresent, d.sealPresent, d.datePresent][i]).join(' · ');
        c.after(T.stamp * .5 + 60, () => { FS.alarm = 0; FS.marks = el._f.map((f, i) => Object.assign(STAGE(f), { ok: [d.signaturePresent, d.sealPresent, d.datePresent][i] })).filter(m => yes ? !m.ok : m.ok); for (const [x0, x1] of [[0, 150], [702, 852]]) for (let i = 0; i < 13; i++) FXL.put({ k: 'paper', c: '#fffdf6', x: x0 + Math.random() * (x1 - x0), y: -20 - Math.random() * 260, vy: 120 + Math.random() * 90, g: 60, drag: .6, sway: 50, vr: (Math.random() - .5) * 5, r: Math.random() * 6, s: 7 + Math.random() * 4, life: 2.6 }); });
        c.after(T.stamp * .5 + 45, () => root.querySelectorAll('.sg-err').forEach(x => { x.style.top = '108px'; }));
        for (const ms of [620, 1240, 1860]) c.after(ms, () => { SND.audit(); FS.shk = 3; });
        c.after(T.stamp * .5 + 40, () => {
          SND.audit();
          if (yes) {   // 누락 서류를 결재: 감사팀 경고 도장 + 빠진 칸 표시
            const a = h('img', { class: 'sg-imp', src: IMG.audit.u, alt: '', style: `width:${IMG.audit.w}px;height:${IMG.audit.h}px;--r:6deg;left:72%;top:30%` }); el.append(a); void a.offsetWidth; a.classList.add('on');
            el._f.forEach((f, i) => { if (![d.signaturePresent, d.sealPresent, d.datePresent][i]) f.classList.add('miss'); });
            root.append(h('div', { class: 'sg-err' }, h('b', null, '필수 항목이 누락된 서류입니다!'), h('span', null, `빠진 칸: ${LACK} · 감사팀에서 전화가 왔습니다.`)));
          } else {
            el.classList.add('bad');
            root.append(h('div', { class: 'sg-err' }, h('b', null, '정상 서류를 반려했습니다!'), h('span', null, '서명 · 도장 · 날짜가 모두 있는 서류였습니다.')));
          }
        });
        const why = yes ? `필수 항목이 누락된 서류를 결재했습니다.\n빠진 칸: ${LACK}` : '멀쩡한 서류를 반려했습니다.\n서명 · 도장 · 날짜가 모두 있었습니다.';
        window.__signLast = { st: 'fail', map: sid, why, n: okN + noN }; c.after(2700, () => c.fail(why));
        return;
      }
      const last = idx + 1 >= total;
      if (last) { finished = true; c.pause(true); }                // 마지막 정답 순간 성공 확정(시간이 다 돼도 뒤집히지 않음)
      if (right) streak++; else streak = 0;
      stampOn(el, yes, !right); FS.log.push({ yes, bad: !right, t: 0 }); FS.comboT = 0; c.after(T.stamp * .5 + 60, () => { if (C.ENABLE_PAPER_EFFECTS) cometGo(yes); }); if (right && streak > 2) tone(520 + Math.min(20, streak) * 34, .05, 'triangle', .022, .12);
      c.after(T.stamp * .5, () => { if (yes) { okN++; SND.approve(); } else { noN++; SND.ret(); } showStat(); });
      if (!right) toast(yes ? '누락 서류 결재(연습 설정)' : '정상 서류 반려(연습 설정)');
      c.after(T.stamp * .5 + 70, () => {
        const tr = yes ? trR : trL; el.classList.add(yes ? 'out-r' : 'out-l'); if (!C.ENABLE_DOCUMENT_TRANSITION) el.remove();
        c.after(T.exit, () => { el.remove(); tr.n++; tr.b.textContent = tr.n; if (tr.n <= 6) tr.box.prepend(h('i', { class: 'sg-pp', style: `bottom:${14 + tr.n * 4}px` })); tr.el.classList.remove('bump'); void tr.el.offsetWidth; tr.el.classList.add('bump'); SND.tray(); });
        if (last) { c.after(T.exit + 120, finale); return; }
        idx++; showDoc(true);
        if ([5, 10, 15].includes(streak) && right) { toast(streak === 5 ? '5장 연속 정확한 처리!' : streak === 10 ? '10장 연속 업무 처리!' : '15장 연속! 결재의 달인', 'g'); SND.streak(); for (const x of [70, 782]) { FXL.firework(x, 190, streak >= 15 ? 'pink' : streak >= 10 ? 'gold' : 'green'); FXL.confetti(x, 150, 16, 60); } }
        c.after(Math.max(T.enter * .7, 90), () => { busy = false; root.classList.remove('sg-lock'); });
      });
    };
    const finale = () => {
      ambOff(); SND.done(); FS.win = 0; FXL.confetti(426, 120, 70, 640); FXL.flare(426, 220, 330, 'gold', .6); c.after(700, () => { SND.streak(); FXL.confetti(426, 40, 50, 700, 60); });
      window.__signLast = { st: 'won', map: sid, why: '', n: okN + noN };
      root.append(h('div', { class: 'sg-done', style: 'width:570px' }, h('div', { style: 'position:absolute;left:16px;top:16px;width:78px;border:3px solid #2a2438;background:#fff;font:700 10px/16px var(--body);color:#fff;box-shadow:0 3px 0 #2a2438' }, h('img', { src: BOSS_FACE.smug || BOSS_FACE.idle, alt: '', style: 'display:block;width:78px;height:78px;object-fit:cover;background:#dfe6f4' }), h('div', { style: 'background:#26386b' }, '지부장 확인')), h('div', { class: 'sg-ck' }), h('b', null, '전자결재 처리 완료!'), h('span', null, '모든 서류를 정확하게 검토했습니다.'),
        h('div', { class: 'sg-fs' }, h('div', { class: 'a' }, '결재 완료 ', h('b', null, okN), '장'), h('div', { class: 'r' }, '반려 완료 ', h('b', null, noN), '장')),
        h('span', null, `처리 완료 ${okN + noN} / ${total}`)));
      particles(426, 150, ['#f0b43c', '#ffd86a', '#fff3c4']);
      c.after(2300, () => c.win());
    };

    /* ---------- 입력: 마우스 · 터치 · 키보드(자동 반복 무시) ---------- */
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(btnR, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) act(false, btnR); });
    c.on(btnA, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) act(true, btnA); });
    if (C.ENABLE_KEYBOARD) c.on(window, 'keydown', e => {
      if (e.repeat) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); act(false, btnR); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); act(true, btnA); }
    });

    /* ---------- 시작: 그림이 다 준비될 때까지 시계 정지 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; ready = true; draw(0); showDoc(true); showTime(); c.pause(false); root.classList.add('sg-ready'); ambOn(); };
    Promise.all(need).then(go); c.after(4000, go);

    c.cleanup(() => { FXL.clear(); if (window.__toegun) delete window.__toegun.sign; });
    if (window.__signTest) window.__toegun.sign = {
      st: () => ({ st: FS.alarm >= 0 || (finished && FS.win < 0 && FS.log.length && FS.log[FS.log.length - 1].bad) ? 'fail' : FS.win >= 0 ? 'won' : 'play', t: FS.t, endT: Math.max(FS.alarm, FS.win, 0), ready, map: sid, n: okN + noN }),
      info: () => ({ ready, scene: sid, idx, total, okN, noN, busy, finished, streak, limit: c.limit, speed: c.speed, amb: !!amb, cur: cur && cur.uid }),
      doc: () => { const d = docs[idx]; return d && { uid: d.uid, id: d.id, title: d.title, ok: d.ok, sig: d.signaturePresent, seal: d.sealPresent, date: d.datePresent, miss: d.missType, drafter: d.drafter, shown: cur && cur.uid === d.uid,
        dom: cur && { sig: !!cur.el._f[0].querySelector('img'), seal: !!cur.el._f[1].querySelector('img'), date: !!cur.el._f[2].querySelector('.sg-date'), checks: cur.el.querySelectorAll('.miss,.sg-imp').length } }; },
      docs: () => docs.map(d => ({ id: d.id, ok: d.ok, miss: d.missType, drafter: d.drafter })),
      validate: n => signValidate(n)
    };
  } });
