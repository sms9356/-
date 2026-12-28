add({ id: 'stealth', name: '야간 경비 피하기', cmd: '손전등 불빛을 피해 비상구까지 가라', hint: '방향키로 이동 (가려는 곳을 누르고 있어도 됩니다) · 불빛에 닿으면 실패', boss: '(퇴근 후의 사무실. 경비 아저씨가 순찰 중이다)', time: 45, lv: 3, icon: '🔦',
  setup(root, c) {
    /* v6.5: 213×137 도트 한 칸 방 → 2.5D 야간 사무실 맵 10종(셔플 백) · 경비원 3명(디자인 8 · 순찰 15 · 손전등 회전 10) · 직원 9명 중 주인공 무작위.
       규칙은 그대로: 방향키/WASD 또는 가려는 곳 누르기로 이동, 손전등 빛이나 경비원 몸에 닿으면 즉시 실패, 비상구에 닿으면 성공. 웅크리기 · 생명 · 추격 · 아이템 없음.
       한 판은 시작 전에 전부 정하고(SL_DATA.make), 0.125초 × 12px 시간-칸 BFS로 '제한 시간 안에 빛을 피해 나갈 수 있는지'를 검사한 조합만 씀.
       빛은 광선 25개로 만든 다각형 하나 — 같은 꼭짓점으로 그리고 같은 꼭짓점으로 판정. 프레임이 길면 1/60초 단위로 잘라 판정(30FPS여도 같음). */
    if (!document.getElementById('sl-css')) document.head.append(h('style', { id: 'sl-css' }, STEALTH_CSS));
    const D = SL_DATA, A = SL_ART, T = window.__stealthTest || null, TS = D.TS;
    const W = 852, H = 548, MX = 18, MY = 106, TOP = A.TOPPAD, FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    root.classList.add('sl-root');
    const cv = h('canvas', { class: 'sl-cv', width: W * 2, height: H * 2 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
    cv.style.imageRendering = 'auto'; g.imageSmoothingQuality = 'low';
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   /* 모션 줄이기: 흔들림 · 번개 · 번쩍임 · 색종이 · 회전 빛 줄임 */
    { const o = document.getElementById('sl-fx'); if (o) o.remove(); } const cssEl = h('style', { id: 'sl-fx' }, '.work.low:has(.sl-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.sl-root) #lowfx{animation:none;opacity:.45}.work.low:has(.sl-fin){box-shadow:none}.work.low:has(.sl-fin) #lowfx{display:none}.sl-fin .sl-pad{display:none}'); document.head.append(cssEl); c.cleanup(() => cssEl.remove());
    const txt = (s, x, y, sz, col, al = 'left', stroke, maxW) => { g.font = `bold ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 7 && g.measureText(s).width > maxW) { k -= .5; g.font = `bold ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rr = (x, y, w, hh, r, fill, line) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = 1.5; g.stroke(); } };

    /* ---------- 판 정하기(시작 전에 전부) ---------- */
    const states = new Set(['INIT']); let state = 'INIT';
    const setState = s => { state = s; states.add(s); };
    const rnd = Math.random;
    const mi = T && T.map != null ? T.map : D.bagNext(SL_BAG, rnd, SL_LAST); SL_LAST = mi;
    const diff = T && T.diff != null ? T.diff : D.diffOf(c.tier, c.relax);
    const budget = T && T.budget ? T.budget : c.limit / 1000 * (c.speed || 1);
    const t0 = performance.now();
    const PZ = D.make({ seed: T && T.seed != null ? T.seed : Math.floor(rnd() * 1e9) + 1, map: mi, diff, budget });
    const genMs = performance.now() - t0;
    if (T && T.noGuards) PZ.guards.length = 0;
    const G = PZ.G, DEF = PZ.def, EX = PZ.exit, IN = PZ.inner, exitTop = EX[1] === 0;
    const ART_SEED = (T && T.seed) || Math.floor(rnd() * 1e9) + 1, ART = A.build(PZ, ART_SEED);
    const exitWord = D.exitWord(EX);

    /* ---------- 주인공: 직원 9명(지피티 = 지부장이라 제외) 중 한 명 — 인물 찾기 그림을 빌려 씀(원본은 그대로) ---------- */
    const hasSpot = typeof SPOT !== 'undefined' && typeof SPOT_PAINT !== 'undefined';
    const CI = T && T.char != null ? T.char : 1 + Math.floor(rnd() * 9);
    const LOOK = hasSpot ? (() => { const L = SPOT.spotLook(SPOT.spotStaff(CI, 0)); delete L.held; return L; })() : null;
    const CHAR_NAME = hasSpot ? SPOT.SPOT_CHARACTERS[CI].name : '김사원';
    /* 경비원 8종 — 경비 직원 그림(S02)을 바탕으로 셔츠 · 모자 · 머리 · 안경만 바꿈(크기는 '큰 체격'만 그림을 키움, 판정과 무관) */
    const guardLook = di => {
      if (!hasSpot) return null;
      const ni = SPOT.SPOT_NPCS.findIndex(n => n[0] === 'S02'), base = SPOT.spotLook(SPOT.spotNpc(() => .5, ni, false));
      const L = JSON.parse(JSON.stringify(base)); L.skin = ['#f2d2b6', '#e8c4a4', '#d8b090', '#f6d8bc', '#efcaa8', '#e0b894', '#f0ccaa', '#e6bea0'][di];
      const top = c2 => Object.assign({}, SPOT.SPOT_TOP.guard(c2).paint), hat = (k, c2) => Object.assign({}, SPOT.SPOT_HAT[k](c2).paint);
      const glasses = (() => { try { return Object.assign({}, SPOT.SPOT_CHARACTERS[0].ident()[0].paint); } catch (e) { return {}; } })();
      L.top = top('sky'); L.bottom = { k: 'pants', c: '#26365e' }; L.hat = hat('police', 'navy');
      switch (D.GUARDS[di].id) {
        case 'glasses': L.face = Object.assign({}, L.face, glasses); break;
        case 'senior': L.hair = { style: 'side_m', c: '#8a8a90' }; L.top = top('navy'); break;
        case 'female': L.sex = 'f'; L.hair = { style: 'ponytail', c: '#2a2628' }; break;
        case 'rookie': L.hair = { style: 'short_m', c: '#6a4630' }; L.hat = hat('cap', 'navy'); break;
        case 'big': L.hair = { style: 'buzz', c: '#2a2628' }; break;
        case 'chief': L.top = top('navy'); L.top.tie = '#d8a830'; L.hat = hat('police', 'black'); break;
        case 'room': L.top = top('gray'); delete L.hat; L.hair = { style: 'side_m', c: '#4a3424' }; L.face = Object.assign({}, L.face, glasses); break;
      }
      return L;
    };
    const mkFrames = L => { const FR = new Map(); return (dir, walkF, pose, t, expr) => { const key = dir + walkF + pose + t + expr; let f = FR.get(key); if (f) return f;
      const d = SPOT_PAINT.paint(L, { dir, walk: walkF, pose, t, expr }); f = document.createElement('canvas'); f.width = SPOT_PAINT.W; f.height = SPOT_PAINT.H; f.getContext('2d').putImageData(new ImageData(d, SPOT_PAINT.W, SPOT_PAINT.H), 0, 0); FR.set(key, f); return f; }; };
    const pFrame = hasSpot ? mkFrames(LOOK) : null;
    const GD = PZ.guards.map((gd, i) => ({ gd, look: guardLook(gd.design), i, frame: null, st: '', sub: 'idle', lastSeg: null, bub: 0, notice: 0, radioAt: 0, pose: 'idle', dir: 'F', walkT: 0, alarm: 0 }));
    for (const q of GD) q.frame = hasSpot ? mkFrames(q.look) : null;
    /* 처음 쓰일 그림은 미리, 나머지는 프레임마다 2장씩(처음 쓸 때 한꺼번에 그리느라 멈칫하지 않게) */
    const PRE = [];
    if (hasSpot) {
      for (const dr of ['F', 'B', 'L', 'R']) pFrame(dr, -1, 'idle', 0, 'normal');
      for (const dr of ['F', 'B', 'L', 'R']) for (let w = 0; w < 8; w++) PRE.push(['p', dr, w, 'walk', 0, 'normal']);
      for (const q of GD) for (const dr of ['F', 'B', 'L', 'R']) { PRE.push([q.i, dr, -1, 'idle', 0, 'normal']); for (let w = 0; w < 8; w += 2) PRE.push([q.i, dr, w, 'walk', 0, 'normal']); }
      for (const dr of ['F', 'B', 'L', 'R']) PRE.push(['p', dr, -1, 'surprised', 0, 'surprised']);
      for (let k = 0; k < 4; k++) PRE.push(['p', ['L', 'F', 'R', 'F'][k], -1, 'look', k, 'normal']);
      for (const q of GD) { PRE.push([q.i, 'F', -1, 'look', 0, 'normal'], [q.i, 'F', -1, 'phone', 0, 'normal'], [q.i, 'F', -1, 'doc', 0, 'normal'], [q.i, 'F', -1, 'wait', 0, 'normal']); }
    }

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
    /* ---------- v12.7 밤 분위기 5 · 고해상도 바닥 · 빛 · 창밖 풍경(전부 시작 전에 한 번 구움. 판정 · 경로 · 맵 배치와 무관) ----------
       손전등만 노란빛. 나머지 빛은 파랑 · 초록 · 분홍 계열로 약하게, 가장자리는 흐리게. */
    const TF = (q, px, w) => { q.font = `${w || 800} ${px}px 'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif`; }, hsh = A.hash, TAU = 6.2832, cl1 = v => v < 0 ? 0 : v > 1 ? 1 : v, ez = u => 1 - Math.pow(1 - cl1(u), 3);
    const MOODS = [
      { id: 'moon', name: '달밤', sky: ['#050a26', '#14256a', '#3f66b8'], far: '#1c2f6c', near: '#0b1638', lit: ['#bfe0ff', '#ffe2a8', '#8fc4ff'], amb: '#8c9fe0', ink: '#070b24', shaft: ['150,190,255'], rim: '#a8c8ff', sd: [.75, 1], glow: ['110,170,255', '90,220,235', '150,140,255'], edge: '#26356e', wall: '#111a40', c: 'ice' },
      { id: 'storm', name: '비와 번개', sky: ['#04070c', '#12222e', '#355460'], far: '#1a3038', near: '#080f15', lit: ['#a8e8ec', '#d8f0e8', '#6fc8d8'], amb: '#7ca3ae', ink: '#03090d', shaft: ['120,195,210'], rim: '#a6dfe8', sd: [-.7, 1], glow: ['80,200,230', '110,235,190', '120,160,255'], edge: '#274650', wall: '#0c1a21', c: 'ice' },
      { id: 'snow', name: '눈 오는 밤', sky: ['#2a3560', '#6478b0', '#bccbe8'], far: '#6a7cae', near: '#2c3a68', lit: ['#fff2d0', '#d8ecff', '#ffd8c0'], amb: '#b3c2ea', ink: '#141c3e', shaft: ['214,230,255'], rim: '#f0f6ff', sd: [.35, 1], glow: ['140,190,255', '150,235,255', '190,180,255'], edge: '#8ea2cf', wall: '#33447a', c: 'white' },
      { id: 'neon', name: '네온 거리', sky: ['#0a0420', '#3a0e60', '#a0287e'], far: '#4a1870', near: '#14082c', lit: ['#ff8ad8', '#7af0ff', '#c9a2ff'], amb: '#ab7ed0', ink: '#0d0420', shaft: ['255,90,190', '70,220,255'], rim: '#ff9ade', sd: [-.45, 1], glow: ['255,90,190', '70,220,255', '180,110,255'], edge: '#6a2a86', wall: '#1e0c3a', c: 'pink' },
      { id: 'dawn', name: '새벽', sky: ['#2b2a66', '#8a5596', '#f0a0a0'], far: '#7c5290', near: '#382850', lit: ['#ffd9e2', '#cfe0ff', '#ffc4d4'], amb: '#c79fb8', ink: '#22143a', shaft: ['255,170,190'], rim: '#ffd0da', sd: [1.1, .85], glow: ['255,150,185', '150,170,255', '140,225,225'], edge: '#8e6a9c', wall: '#432f5e', c: 'pink' }];
    const NIGHT = (() => { if (T && T.mood != null) return T.mood % 5; if (T && T.map != null) return mi % 5; const a = SL_BAG.mb || (SL_BAG.mb = []); if (!a.length) { const b = D.shuffle(Math.random, [0, 1, 2, 3, 4]); if (b[0] === SL_BAG.lm) b.push(b.shift()); a.push(...b); } return SL_BAG.lm = a.shift(); })(), MD = MOODS[NIGHT];
    const mk = FXL.mk, rc = (q, x, y, w, hh, f) => { q.fillStyle = f; q.fillRect(x, y, w, hh); }, poly = (q, p, f) => { q.fillStyle = f; q.beginPath(); for (let i = 0; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.closePath(); q.fill(); }, elp = (q, x, y, rx, ry, f, r) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, rx, ry, r || 0, 0, TAU); q.fill(); };
    const vg = (q, y0, y1, st) => { const gr = q.createLinearGradient(0, y0, 0, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; }, rgl = (q, x, y, r, v, a) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${a})`); gr.addColorStop(.45, `rgba(${v},${a * .38})`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); }, rnr = (q, x, y, w, hh, r, f, st, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 1.5; q.stroke(); } };
    /* 작게 그려 크게 붙이면 가장자리가 부드러워짐(필터 없이) */
    const softly = (q, x, y, w, hh, s, fn, op, a) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * s); k.height = Math.ceil(hh * s); const u = k.getContext('2d'); u.scale(s, s); u.translate(-x, -y); fn(u); q.save(); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.globalCompositeOperation = op || 'source-over'; q.globalAlpha = a == null ? 1 : a; q.drawImage(k, x, y, w, hh); q.restore(); };
    const PW = D.PW, PH = D.PH, isW = (x, y) => x < 0 || y < 0 || x >= D.W || y >= D.H || D.WALLS.indexOf(G[y][x]) >= 0 || G[y][x] === 'X', OBJ = DEF.f.concat((DEF.opt || []).filter((o, i) => PZ.optOn[i])).filter(o => o[0] !== '#');

    /* 벽 · 가구 줄 그림 읽기: 한 번만, 다른 것을 굽기 전에(시작이 늦어지지 않게) */
    const RH = TS + TOP, TD = (() => { const k = document.createElement('canvas'); k.width = PW; k.height = RH * ART.rows.length; const u = k.getContext('2d', { willReadFrequently: true }); ART.rows.forEach((r, i) => u.drawImage(r.c, 0, i * RH)); return u.getImageData(0, 0, PW, k.height).data; })();

    /* ----- 바닥 무늬 10종(맵마다) ----- */
    const FLC = { A: ['#3d5594', '#4865a8', '#7d9ad8'], B: ['#6b4794', '#7c55a8', '#a884d4'], C: ['#5d7280', '#6a8090', '#93aab8'], D: ['#80503f', '#965f49', '#c48c6c'], E: ['#325c7c', '#3e6c8e', '#66a2c4'], F: ['#287478', '#34868a', '#5ab4b6'], G: ['#666a80', '#74788e', '#a0a4ba'], H: ['#58888c', '#86b0b2', '#c0e0e0'], I: ['#585f8c', '#8a90bc', '#c0c6ec'], J: ['#7a4a6c', '#8e5a7e', '#c088aa'] }[DEF.id];
    const [flC, fq] = mk(PW, PH);
    { const F = FLC, id = DEF.id, q = fq; rc(q, 0, 0, PW, PH, F[0]);
      for (let ty = 0; ty < D.H; ty++) for (let tx = 0; tx < D.W; tx++) { const X = tx * TS, Y = ty * TS, v = hsh(tx, ty, ART_SEED % 9999), odd = (tx + ty) % 2;
        if (id === 'A') { rc(q, X, Y, 24, 24, odd ? F[0] : F[1]); q.globalAlpha = .28; poly(q, odd ? [X, Y, X + 24, Y, X, Y + 24] : [X + 24, Y, X + 24, Y + 24, X, Y + 24], F[2]); q.globalAlpha = 1; }
        else if (id === 'B') { rc(q, X, Y, 24, 24, F[0]); for (const [a, b] of [[6, 6], [18, 18]]) { elp(q, X + a, Y + b, 6.4, 6.4, F[1]); elp(q, X + a, Y + b, 2, 2, F[2]); } for (const [a, b] of [[18, 6], [6, 18]]) elp(q, X + a, Y + b, 1.4, 1.4, F[1]); }
        else if (id === 'C') { rc(q, X, Y, 24, 24, v < .5 ? F[0] : F[1]); if (tx % 3 === 0) rc(q, X, Y, .8, 24, 'rgba(10,20,34,.4)'); if (ty % 3 === 0) rc(q, X, Y, 24, .8, 'rgba(10,20,34,.4)'); }
        else if (id === 'D') { rc(q, X, Y, 24, 24, F[1]); for (let i = 0; i < 4; i++) { const w = hsh(tx, ty * 4 + i, 3); if (odd) { rc(q, X + i * 6, Y, 6, 24, w < .34 ? F[0] : w < .7 ? F[1] : '#a86f56'); rc(q, X + i * 6, Y, .8, 24, 'rgba(40,14,8,.5)'); rc(q, X + i * 6 + 2 + w * 2, Y + 3, .5, 16, 'rgba(255,220,190,.22)'); } else { rc(q, X, Y + i * 6, 24, 6, w < .34 ? F[0] : w < .7 ? F[1] : '#a86f56'); rc(q, X, Y + i * 6, 24, .8, 'rgba(40,14,8,.5)'); rc(q, X + 3, Y + i * 6 + 2 + w * 2, 16, .5, 'rgba(255,220,190,.22)'); } } }
        else if (id === 'E') { rc(q, X, Y, 24, 24, v < .5 ? F[0] : F[1]); rc(q, X, Y, 24, 1, F[2]); rc(q, X, Y, 1, 24, F[2]); rc(q, X, Y + 23, 24, 1, '#17344c'); rc(q, X + 23, Y, 1, 24, '#17344c'); if (v < .3) for (let j = 5; j < 20; j += 3) rc(q, X + 5, Y + j, 14, 1.4, 'rgba(8,24,40,.55)'); else { for (const [a, b] of [[3, 3], [20, 3], [3, 20], [20, 20]]) elp(q, X + a, Y + b, 1, 1, 'rgba(8,24,40,.6)'); } }
        else if (id === 'F') { rc(q, X, Y, 24, 24, odd ? F[0] : F[1]); q.strokeStyle = 'rgba(150,235,230,.28)'; q.lineWidth = 1; q.beginPath(); q.arc(X, Y + 24, 17, -Math.PI / 2, 0); q.arc(X + 24, Y, 17, Math.PI / 2, Math.PI); q.stroke(); }
        else if (id === 'G') { rc(q, X, Y, 24, 24, v < .5 ? F[0] : F[1]); if (tx % 4 === 0) rc(q, X, Y, 1, 24, 'rgba(14,16,34,.45)'); if (ty % 4 === 0) rc(q, X, Y, 24, 1, 'rgba(14,16,34,.45)'); }
        else if (id === 'H') { const s = 12; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const o2 = (i + j) % 2; rc(q, X + i * s, Y + j * s, s, s, o2 ? F[0] : F[1]); rc(q, X + i * s, Y + j * s, s, .8, 'rgba(255,255,255,.22)'); rc(q, X + i * s, Y + j * s + s - .7, s, .7, 'rgba(10,40,44,.4)'); } }
        else if (id === 'I') { rc(q, X, Y, 24, 24, odd ? F[0] : F[1]); rc(q, X, Y, 24, .8, 'rgba(240,244,255,.4)'); rc(q, X, Y, .8, 24, 'rgba(240,244,255,.25)'); q.strokeStyle = odd ? 'rgba(190,200,240,.3)' : 'rgba(60,66,120,.3)'; q.lineWidth = .8; q.beginPath(); q.moveTo(X + v * 20, Y + 1); q.bezierCurveTo(X + 20 * hsh(ty, tx, 1), Y + 8, X + 22 * hsh(ty, tx, 4), Y + 14, X + 24 * hsh(tx, ty, 6), Y + 23); q.stroke(); if (tx % 4 === 0 && ty % 4 === 0) poly(q, [X, Y - 5, X + 5, Y, X, Y + 5, X - 5, Y], '#c8cdf2'); }
        else { rc(q, X, Y, 24, 24, F[0]); const p = [F[0], F[1], '#a56a90', '#6a3f66']; poly(q, [X, Y, X + 24, Y, X + 12, Y + 12], p[(v * 4) | 0]); poly(q, [X + 24, Y, X + 24, Y + 24, X + 12, Y + 12], p[(v * 16 | 0) % 4]); poly(q, [X, Y + 24, X + 24, Y + 24, X + 12, Y + 12], p[(v * 64 | 0) % 4]); poly(q, [X, Y, X, Y + 24, X + 12, Y + 12], p[(v * 256 | 0) % 4]); } }
      /* 결(카펫 올 · 콘크리트 얼룩) · 구역 표시 */
      { const [nc, nq] = mk(128, 128, 2), im = nq.createImageData(256, 256), dd = im.data; for (let i = 0; i < 65536; i++) { const v = Math.random(), k = i * 4; dd[k] = dd[k + 1] = dd[k + 2] = v < .5 ? 0 : 255; dd[k + 3] = v < .5 ? v * 58 : (v - .5) * 46; } nq.putImageData(im, 0, 0); q.save(); const pt = q.createPattern(nc, 'repeat'); pt.setTransform(new DOMMatrix([.5, 0, 0, .5, 0, 0])); q.globalAlpha = 'ABFJ'.includes(id) ? .75 : 'CG'.includes(id) ? .9 : .35; rc(q, 0, 0, PW, PH, pt); q.restore(); }
      if ('CG'.includes(id)) for (let i = 0; i < 26; i++) { const x = hsh(i, 1, 7) * PW, y = hsh(i, 2, 7) * PH; rgl(q, x, y, 18 + hsh(i, 3, 7) * 44, i % 2 ? '12,18,36' : '220,230,250', .13); if (i % 4 === 0) { q.strokeStyle = 'rgba(12,16,30,.4)'; q.lineWidth = .8; q.beginPath(); q.moveTo(x, y); for (let k = 1; k < 6; k++) q.lineTo(x + k * 9, y + (hsh(i, k, 9) - .5) * 16); q.stroke(); } }
      if (id === 'C') { q.fillStyle = 'rgba(150,225,240,.5)'; for (const x of [2.55, 25.4]) q.fillRect(x * TS, 2.6 * TS, 2, 10.8 * TS); q.fillRect(2.55 * TS, 13.4 * TS, 22.93 * TS, 2); TF(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; ['가', '나', '다', '라', '마'].forEach((s, i) => { q.fillStyle = 'rgba(200,240,250,.55)'; q.fillText(s, (6 + i * 4) * TS, 14.6 * TS); }); }
      if (id === 'G') { q.setLineDash([10, 7]); q.strokeStyle = 'rgba(210,225,255,.5)'; q.lineWidth = 2.4; q.strokeRect(10.4 * TS, 1.6 * TS, 12 * TS, 11.6 * TS); q.setLineDash([]); q.save(); q.beginPath(); q.rect(23.6 * TS, 3.6 * TS, 4.8 * TS, 2.9 * TS); q.clip(); for (let i = -4; i < 12; i++) poly(q, [23.6 * TS + i * 16, 6.6 * TS, 23.6 * TS + i * 16 + 8, 6.6 * TS, 23.6 * TS + i * 16 + 78, 3.6 * TS, 23.6 * TS + i * 16 + 70, 3.6 * TS], 'rgba(230,110,110,.28)'); q.restore(); }
      if (id === 'F') { rnr(q, 7 * TS, 3 * TS, 19 * TS, 11 * TS, 14, 'rgba(12,44,60,.28)', 'rgba(170,240,232,.5)', 2); rnr(q, 7.4 * TS, 3.4 * TS, 18.2 * TS, 10.2 * TS, 10, null, 'rgba(170,240,232,.28)', 1); }
      if (id === 'I') { for (const [r, a] of [[78, .5], [70, .35], [40, .5]]) { q.strokeStyle = `rgba(220,226,255,${a})`; q.lineWidth = 2; q.beginPath(); q.ellipse(16.5 * TS, 10.2 * TS, r * 1.5, r * .62, 0, 0, TAU); q.stroke(); } for (let k = 0; k < 8; k++) { const a = k * TAU / 8; poly(q, [16.5 * TS + Math.cos(a) * 100, 10.2 * TS + Math.sin(a) * 41, 16.5 * TS + Math.cos(a + .2) * 40, 10.2 * TS + Math.sin(a + .2) * 17, 16.5 * TS, 10.2 * TS, 16.5 * TS + Math.cos(a - .2) * 40, 10.2 * TS + Math.sin(a - .2) * 17], k % 2 ? 'rgba(210,216,250,.24)' : 'rgba(44,48,96,.3)'); } }
      /* 납작한 소품(예전과 같은 자리 · 같은 물건) */
      const ox = EX[0], P = A.PROPS, sw = ['trash_bin', 'recycle_bin', 'extinguisher', 'umbrella_stand', 'coat_rack']; let n = 0;
      for (let ty = 1; ty < D.H - 1; ty++) for (let tx = 1; tx < D.W - 1; tx++) { if (G[ty][tx] !== '.') continue; const v = hsh(tx, ty, ART_SEED + 11); if (ty === 1 && isW(tx, 0) && v < .07 && Math.abs(tx - ox) > 2) { P[sw[n++ % 5]].fn(q, tx * TS + 8, ty * TS + 1, {}); continue; } if ((tx === 1 || tx === D.W - 2) && v < .05) P[sw[n++ % 5]].fn(q, tx * TS + (tx === 1 ? 2 : 14), ty * TS + 6, {}); }
      if (id === 'I') { P.logo_mat.fn(q, 15 * TS, 15 * TS + 4, { w: 30 }); P.rug.fn(q, 3 * TS, 9 * TS + 4, { w: 30 }); } if (id === 'D') P.rug.fn(q, 2 * TS + 6, 4 * TS + 2, { w: 36 }); if (id === 'E') for (let y = 2; y < 16; y += 3) P.cable_cover.fn(q, 15 * TS + 4, y * TS + 10, { w: 16 }); if (id === 'G') { P.pallet.fn(q, 21 * TS + 2, 14 * TS + 6, {}); P.floor_sign.fn(q, 16 * TS + 6, 12 * TS + 4, {}); } if (id === 'H') P.rug.fn(q, 9 * TS, 9 * TS + 4, { w: 40 });
      /* 비상구 앞 발판 */
      { const X = IN[0] * TS, Y = IN[1] * TS, a = exitTop ? [X - 3, Y, 30, 5] : [X + 19, Y - 3, 5, 30]; q.save(); q.beginPath(); q.rect(...a); q.clip(); rc(q, ...a, '#0d3a24'); for (let i = -2; i < 9; i++) poly(q, exitTop ? [X - 3 + i * 7, Y + 5, X + i * 7, Y + 5, X + 5 + i * 7, Y, X + 2 + i * 7, Y] : [X + 19, Y + i * 7, X + 24, Y + 5 + i * 7, X + 24, Y + 2 + i * 7, X + 19, Y - 3 + i * 7], '#5cf0a0'); q.restore(); }
      /* 벽 · 가구 바로 밑 그림자 */
      for (let tx = 0; tx < D.W; tx++) for (let ty = 1; ty < D.H; ty++) if (G[ty][tx] === '.' && isW(tx, ty - 1)) rc(q, tx * TS, ty * TS, 24, 9, vg(q, ty * TS, ty * TS + 9, ['rgba(6,8,24,.6)', 'rgba(6,8,24,0)']));
      softly(q, 0, 0, PW, PH, .5, u => { for (const [ch, x, y, w, hh] of OBJ) if (ch !== 'g') rc(u, x * TS - 2, y * TS + 3, w * TS + 5, hh * TS, '#050818'); }, null, .5); }
    /* 천장등이 켜진 바닥(시간 초과 때만) */
    const OFFI = (() => { const [k, q] = mk(PW, PH, .75); q.drawImage(flC, 0, 0, PW, PH); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .16; rc(q, 0, 0, PW, PH, '#c4d4ff'); q.globalAlpha = 1; q.globalCompositeOperation = 'multiply'; rc(q, 0, 0, PW, PH, '#dfe6f6'); return k; })();
    /* 손전등을 비춘 곳에만 보이는 밝은 바닥: 무늬 · 발자국 · 떨어진 종이(바닥 색과 상관없이 늘 노란빛으로 보이게 색을 뺌) */
    const [litC, lq] = mk(PW, PH); { const q = lq; q.drawImage(flC, 0, 0, PW, PH); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .42; q.drawImage(flC, 0, 0, PW, PH); q.globalCompositeOperation = 'saturation'; q.globalAlpha = .8; rc(q, 0, 0, PW, PH, '#808080'); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 130; i++) { const tx = 1 + (hsh(i, 5, ART_SEED) * 32 | 0), ty = 1 + (hsh(i, 6, ART_SEED) * 16 | 0); if (G[ty][tx] !== '.') continue; const x = tx * TS + 4 + hsh(i, 7, 3) * 16, y = ty * TS + 4 + hsh(i, 8, 3) * 16, a = hsh(i, 9, 3) * TAU, k = i % 5; q.save(); q.translate(x, y); q.rotate(a);
        if (k < 2) { for (let s = 0; s < 3; s++) { const oy = s % 2 ? 2.4 : -2.4; elp(q, s * 8 - 8, oy, 2.5, 1.3, 'rgba(30,20,20,.4)'); elp(q, s * 8 - 11.4, oy, 1.1, 1.1, 'rgba(30,20,20,.4)'); } } else if (k === 2) { rc(q, -4, -3, 8, 6, '#fffdf4'); rc(q, -3, -1.6, 5, .8, '#8a94b0'); rc(q, -3, .4, 4, .8, '#8a94b0'); } else if (k === 3) { q.strokeStyle = '#e8ecf6'; q.lineWidth = .8; q.beginPath(); q.roundRect(-2.6, -1, 5.2, 2, 1); q.stroke(); elp(q, 7, 3, .8, .8, '#fff'); } else rgl(q, 0, 0, 9, '60,34,20', .5); q.restore(); }
      q.globalCompositeOperation = 'multiply'; rc(q, 0, 0, PW, PH, '#ffd98c'); q.globalCompositeOperation = 'source-over'; }

    /* ----- 어두운 바닥 = 무늬 × 밤 색 + 창으로 든 빛 + 가구의 긴 그림자 + 기계 불빛 ----- */
    { const q = fq, all = fn => { q.save(); q.beginPath(); q.rect(0, 0, PW, PH); fn(); q.restore(); };
      q.globalCompositeOperation = 'multiply'; rc(q, 0, 0, PW, PH, MD.amb); rc(q, 0, 0, PW, PH, '#a9abc4'); q.globalCompositeOperation = 'source-over'; void all; }
    const WINS = DEF.win || [], SHX = MD.sd[0], shaftLen = 132, SHAFT = [];   /* 창빛은 두 겹(네온은 색이 번갈아 숨 쉼) */
    for (let l = 0; l < MD.shaft.length; l++) { const [sc, sq] = mk(PW, 190, 1), v = MD.shaft[l]; softly(sq, 0, 0, PW, 190, .5, u => {
        for (const [a, b] of WINS) for (let x = a; x <= b; x++) { if (MD.shaft.length > 1 && (x >> 1) % 2 !== l) continue; for (const dx of [2.5, 13]) { const X = x * TS + dx, sk = SHX * shaftLen * .8; u.fillStyle = vg(u, 22, 22 + shaftLen, [`rgba(${v},.54)`, `rgba(${v},.29)`, `rgba(${v},0)`]); u.beginPath(); u.moveTo(X, 22); u.lineTo(X + 8.5, 22); u.lineTo(X + 12 + sk, 22 + shaftLen); u.lineTo(X - 1 + sk, 22 + shaftLen); u.fill(); } } }); SHAFT.push(sc); }
    /* 창이 없는 맵: 천창에서 떨어진 빛 조각 */
    if (!WINS.length) softly(fq, 0, 0, PW, PH, .5, u => { for (const [i, [tx, ty]] of (DEF.id === 'C' ? [[25.6, 7], [28.4, 12], [1.2, 13.6], [12, 14]] : [[14.2, 5], [14.2, 11], [29, 2.6], [1.1, 6]]).entries()) { const v = MD.shaft[i % MD.shaft.length], X = tx * TS, Y = ty * TS; for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) poly(u, [X + a * 18 + b * 8 * SHX, Y + b * 19, X + a * 18 + 15 + b * 8 * SHX, Y + b * 19, X + a * 18 + 15 + (b + .85) * 8 * SHX, Y + b * 19 + 16, X + a * 18 + (b + .85) * 8 * SHX, Y + b * 19 + 16], `rgba(${v},.5)`); rgl(u, X + 26, Y + 20, 74, v, .22); } }, 'lighter', .8);
    fq.save(); fq.globalCompositeOperation = 'lighter'; fq.imageSmoothingEnabled = true; if (MD.shaft.length === 1) fq.drawImage(SHAFT[0], 0, 0, PW, 190); else { fq.globalAlpha = .45; for (const s of SHAFT) fq.drawImage(s, 0, 0, PW, 190); } fq.restore();
    /* 가구 · 화분 · 기둥의 긴 그림자(한 장에 모아 겹쳐도 진해지지 않게) */
    softly(fq, 0, 0, PW, PH, .5, u => { u.fillStyle = MD.ink; for (const [ch, x, y, w, hh] of OBJ) { if (ch === 'g' || ch === 'G') continue; const r = (A.RISE[ch] || 8) * 1.75 + 6, ox = SHX * r, oy = MD.sd[1] * r, x0 = x * TS + (ch === 'p' || ch === 'w' ? 5 : 1), x1 = (x + w) * TS - (ch === 'p' || ch === 'w' ? 5 : 1), y0 = y * TS + 2, y1 = (y + hh) * TS - 1; u.beginPath(); if (ox >= 0) { u.moveTo(x0, y0); u.lineTo(x1, y0); u.lineTo(x1 + ox, y0 + oy); u.lineTo(x1 + ox, y1 + oy); u.lineTo(x0 + ox, y1 + oy); u.lineTo(x0, y1); } else { u.moveTo(x1, y0); u.lineTo(x0, y0); u.lineTo(x0 + ox, y0 + oy); u.lineTo(x0 + ox, y1 + oy); u.lineTo(x1 + ox, y1 + oy); u.lineTo(x1, y1); } u.fill(); } }, null, .55);
    /* 기계 불빛(모니터 · 자판기 · 서버 · 스탠드): 노란빛은 밤 색으로 바꿈 */
    { const q = fq; q.save(); q.globalCompositeOperation = 'lighter'; const LT = ART.lights; LT.forEach(([x, y0, r, col, a], i) => { const y = y0 - TOP, warm = col.startsWith('rgba(255'), win = r === 20 && a === .09; if (win) return; const v = warm ? MD.glow[2] : r === 20 ? MD.glow[i % 2] : hsh(i, 3, ART_SEED) < .62 ? MD.glow[0] : MD.glow[1 + (i % 2)], big = r === 20 ? 74 : r > 40 ? r * 1.1 : 34; q.save(); q.translate(x, y + (r === 20 ? 14 : 20)); q.scale(1, .62); rgl(q, 0, 0, big, v, r === 20 ? .55 : r > 40 ? .34 : .3); q.restore(); if (r === 20) { q.fillStyle = vg(q, y - 4, y + 56, [`rgba(${v},.4)`, `rgba(${v},0)`]); q.beginPath(); q.moveTo(x - 9, y - 4); q.lineTo(x + 9, y - 4); q.lineTo(x + 17, y + 56); q.lineTo(x - 17, y + 56); q.fill(); } });
      /* 윤나는 바닥에 비친 빛줄기 */
      if ('HIED'.includes(DEF.id)) for (let i = 0; i < 46; i++) { const x = hsh(i, 21, ART_SEED) * PW, y = 26 + hsh(i, 22, ART_SEED) * 330, hh = 26 + hsh(i, 23, ART_SEED) * 70, w = 2 + hsh(i, 24, 1) * 6, v = i % 3 ? MD.shaft[i % MD.shaft.length] : MD.glow[i % 3]; q.globalAlpha = .1; rc(q, x, y, w, hh, vg(q, y, y + hh, [`rgba(${v},0)`, `rgba(${v},1)`, `rgba(${v},0)`])); } q.globalAlpha = 1;
      const ex = IN[0] * TS + 12, ey = IN[1] * TS + 12; rgl(q, ex, ey, 74, '50,255,150', .34); q.restore();
      const gr = q.createRadialGradient(PW / 2, PH / 2, PH * .42, PW / 2, PH / 2, PW * .6); gr.addColorStop(0, 'rgba(3,4,16,0)'); gr.addColorStop(1, 'rgba(3,4,16,.55)'); q.fillStyle = gr; q.fillRect(0, 0, PW, PH); }

    /* ----- 창밖 풍경(건물 · 달 · 간판) ----- */
    const RS = D.rng(ART_SEED * 7 + NIGHT + 3), u2 = (a, b) => a + (b - a) * RS(), one = a => a[Math.floor(RS() * a.length)], NEON = [];
    const skyline = (q, x0, x1, base, k) => {
      for (let x = x0; x < x1;) { const w = u2(24, 54) * k, t = base - u2(22, 58) * k; rc(q, x, t, w, base - t, vg(q, t, base, [MD.far, MD.sky[1]])); for (let yy = t + 5 * k; yy < base - 4; yy += 6 * k) for (let xx = x + 3 * k; xx < x + w - 4 * k; xx += 5 * k) if (RS() < .26) { q.globalAlpha = .55; rc(q, xx, yy, 2 * k, 2.6 * k, one(MD.lit)); q.globalAlpha = 1; } x += w + u2(-6, 3) * k; }
      for (let x = x0 - 10; x < x1;) { const w = u2(34, 78) * k, t = base - u2(12, 44) * k; rc(q, x, t, w, base - t, vg(q, t, base, [MD.near, MD.near])); rc(q, x, t, w, 1.2 * k, MD.rim + '88'); if (RS() < .45) { const a = x + w * u2(.2, .7); rc(q, a, t - 8 * k, 10 * k, 8 * k, MD.near); rc(q, a, t - 8 * k, 10 * k, k, MD.rim + '66'); } if (RS() < .3) { rc(q, x + w * .5, t - 16 * k, k, 16 * k, MD.near); elp(q, x + w * .5 + .5, t - 16 * k, 1.6 * k, 1.6 * k, '#ff6a7a'); }
        if (MD.id === 'snow') { elp(q, x + w / 2, t + .5, w / 2 + 1, 3.2 * k, '#f2f6ff'); }
        for (let yy = t + 7 * k; yy < base - 4 * k; yy += 8 * k) for (let xx = x + 5 * k; xx < x + w - 7 * k; xx += 8 * k) { const on = RS() < .42; rc(q, xx, yy, 4 * k, 5 * k, on ? one(MD.lit) : 'rgba(255,255,255,.06)'); } x += w + u2(0, 8) * k; } };
    const paintSky = (q, w, hh, k, moon) => { rc(q, 0, 0, w, hh, vg(q, 0, hh, MD.sky)); if (MD.id === 'moon' || MD.id === 'neon' || MD.id === 'dawn') for (let i = 0; i < 90; i++) { q.globalAlpha = u2(.2, MD.id === 'moon' ? 1 : .5); elp(q, RS() * w, RS() * hh * .7, u2(.4, 1.1), u2(.4, 1.1), '#fff'); } q.globalAlpha = 1;
      if (MD.id === 'moon') { const [x, y, r] = moon; rgl(q, x, y, r * 5, '150,190,255', .7); elp(q, x, y, r, r, '#f4f6ff'); for (const [a, b, c2] of [[-.35, -.2, .22], [.3, .25, .28], [.1, -.5, .13], [-.2, .5, .16]]) elp(q, x + a * r, y + b * r, c2 * r, c2 * r, '#ccd6f2'); }
      if (MD.id === 'dawn') rgl(q, moon[0], hh, hh * 1.6, '255,190,170', .8);
      const cl = { moon: ['120,150,230', .16], storm: ['24,42,54', .85], snow: ['226,234,252', .32], neon: ['255,90,190', .16], dawn: ['255,170,180', .32] }[MD.id]; softly(q, 0, 0, w, hh, .25, u => { for (let i = 0; i < 9; i++) { const x = RS() * w, y = RS() * hh * .6, s = u2(20, 46) * k; for (let j = 0; j < 7; j++) elp(u, x + (j - 3) * s * .7, y + (RS() - .5) * s * .4, s * .7, s * .24, `rgba(${cl[0]},${cl[1]})`); } }); };
    const [panC, pq] = mk(W, 112); paintSky(pq, W, 112, 1, [612, 34, 17]); skyline(pq, 0, W, 112, 1);
    if (MD.id === 'neon') [['호프', 216, '#ff5ab4'], ['야식', 262, '#5af0ff'], ['노래방', 338, '#c48aff'], ['24시', 520, '#5affb0'], ['당구', 590, '#8aa8ff'], ['분식', 668, '#ff5ab4']].forEach(([s, x, col], i) => { const w = s.length * 14 + 12, y = 60 + (i % 3) * 6; const [k, q] = mk(w + 40, 60); q.globalCompositeOperation = 'lighter'; const v = [1, 3, 5].map(j => parseInt(col.slice(j, j + 2), 16)).join(','); rgl(q, w / 2 + 20, 30, 30 + w / 3, v, .7); q.globalCompositeOperation = 'source-over'; rnr(q, 20, 19, w, 22, 5, 'rgba(16,4,30,.92)', col, 2); TF(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText(s, w / 2 + 20, 30.5); NEON.push({ k, x: x - 20, y: y - 30, w: w + 40, ph: i * 1.7 }); });
    /* 번개 줄기 2장(비와 번개 밤에만 · 창밖에만 보임) */
    const BOLT = []; if (MD.id === 'storm') for (let b = 0; b < 2; b++) { const [k, q] = mk(90, 100); for (const [w, a] of [[7, .18], [3.4, .5], [1.4, 1]]) { q.strokeStyle = `rgba(214,244,255,${a})`; q.lineWidth = w; q.lineJoin = 'round'; q.beginPath(); let x = 46, y = 0; q.moveTo(x, y); for (let i = 1; i < 9; i++) { x += (hsh(i, b, 5) - .5) * 24; y += 12; q.lineTo(x, y); if (i === 4 + b) { q.lineTo(x + 18, y + 16); q.lineTo(x + 14, y + 26); q.moveTo(x, y); } } q.stroke(); } BOLT.push(k); }

    /* ----- 한 장짜리 배경: 창밖 + 건물 옥상 테두리 + 바닥 ----- */
    const [bgC, bq] = mk(W + 16, H + 16); { const q = bq; q.translate(8, 8); rc(q, -8, -8, W + 16, H + 16, MD.ink); q.drawImage(panC, -8, -8, W + 16, 120); rnr(q, 7, 100, W - 14, H - 105, 6, MD.wall, MD.edge, 2); rc(q, 9, 101.5, W - 18, 2, MD.rim + '99'); q.save(); q.beginPath(); q.rect(9, 104, W - 18, H - 110); q.clip(); for (let y = 104; y < H; y += 9) for (let x = (y / 9 | 0) % 2 * 11 - 4; x < W; x += 22) { q.strokeStyle = 'rgba(255,255,255,.05)'; q.lineWidth = 1; q.strokeRect(x, y, 22, 9); } q.restore(); if (MD.id === 'snow') { for (let x = 6; x < W - 8; x += 11) elp(q, x + 4, 101 + hsh(x, 1, 1) * 1.5, 8, 3.4, '#eef4ff'); } q.drawImage(flC, MX, MY, PW, PH); }

    /* ----- 벽 · 가구 줄: 밤 색 입히기 + 위쪽 모서리 빛 + 창유리 새 그림, 빈 칸은 잘라 냄 ----- */
    const ROWS = []; { const full = document.createElement('canvas'); full.width = PW; full.height = PH + TOP; const fu = full.getContext('2d'); ART.rows.forEach((r, i) => fu.drawImage(r.c, 0, i * TS));
      const [rim, rq] = mk(PW, PH + TOP, 1); rq.drawImage(full, 0, 0); rq.globalCompositeOperation = 'destination-out'; rq.drawImage(full, SHX > .3 ? 1 : SHX < -.3 ? -1 : 0, 1); rq.globalCompositeOperation = 'source-in'; rc(rq, 0, 0, PW, PH + TOP, MD.rim);
      ART.rows.forEach((r, i) => {
        const of = i * RH * PW * 4, col = new Uint8Array(PW); let y0 = RH, y1 = 0; for (let y = 0; y < RH; y++) for (let x = 0; x < PW; x++) if (TD[of + (y * PW + x) * 4 + 3]) { col[x] = 1; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const S = []; let a = -1, gap = 0; for (let x = 0; x <= PW; x++) { if (x < PW && col[x]) { if (a < 0) a = x; gap = 0; } else if (a >= 0 && (++gap > 20 || x === PW)) { S.push([a, x - gap + 1]); a = -1; gap = 0; } }
        if (y1 < y0) { ROWS.push({ k: null, y0: 0, hh: 0, S: [] }); return; } /* 그림이 있는 칸만 칠함 */ const [k, q] = mk(PW, RH), src = r.c; q.beginPath(); for (const [a2, b2] of S) q.rect(a2, y0, b2 - a2, y1 - y0 + 1); q.clip(); q.imageSmoothingEnabled = false; q.drawImage(src, 0, 0, PW, RH); q.globalCompositeOperation = 'multiply'; rc(q, 0, 0, PW, RH, MD.amb); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .5; q.drawImage(rim, 0, i * TS, PW, RH, 0, 0, PW, RH); q.globalAlpha = .2; q.globalCompositeOperation = 'lighter'; q.drawImage(src, 0, 0, PW, RH); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(src, 0, 0, PW, RH); q.globalCompositeOperation = 'source-over';
        if (i === 0) for (let tx = 0; tx < D.W; tx++) if (G[0][tx] === 'W') { const X = tx * TS, Y = TOP + 5; rc(q, X, Y - 1, 24, 20, MD.wall); q.save(); q.beginPath(); q.rect(X + 1.2, Y, 21.6, 16); q.clip(); rc(q, X, Y, 24, 16, vg(q, Y - 4, Y + 16, MD.sky)); for (let b = 0; b < 3; b++) { const bx = X + hsh(tx, b, 3) * 22 - 3, bh = 4 + hsh(b, tx, 5) * 8; rc(q, bx, Y + 16 - bh, 8, bh, b % 2 ? MD.near : MD.far); for (let z = 1; z < bh - 1; z += 2.4) if (hsh(tx, z * 9 | 0, b) < .5) rc(q, bx + 1.5 + (z | 0) % 3 * 1.8, Y + 16 - bh + z, 1.2, 1.2, MD.lit[(tx + b) % 3]); } poly(q, [X + 4, Y + 16, X + 11, Y, X + 14, Y, X + 7, Y + 16], 'rgba(255,255,255,.16)'); q.restore(); rc(q, X + 11.4, Y, 1.2, 16, '#6a7296'); q.strokeStyle = '#8a93b8'; q.lineWidth = 1; q.strokeRect(X + .8, Y - .4, 22.4, 16.6); rc(q, X, Y + 16.4, 24, 2.6, vg(q, Y + 16, Y + 19, [MD.rim, MD.edge])); }
        /* 둘째 줄 그림에 겹쳐 실린 첫 줄 벽은 지움(새 창유리가 보이게) */ if (i === 1) { const a1 = new ImageData(PW, TOP), z = a1.data, o0 = TS * PW * 4, o1 = RH * PW * 4; for (let j = 0; j < z.length; j += 4) if (TD[o1 + j + 3] && TD[o1 + j] === TD[o0 + j] && TD[o1 + j + 1] === TD[o0 + j + 1] && TD[o1 + j + 2] === TD[o0 + j + 2] && TD[o1 + j + 3] === TD[o0 + j + 3]) z[j + 3] = 255; const m = document.createElement('canvas'); m.width = PW; m.height = TOP; m.getContext('2d').putImageData(a1, 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(m, 0, 0, PW, TOP); q.globalCompositeOperation = 'source-over'; }
        ROWS.push({ k, y0, hh: y1 - y0 + 1, S }); }); }
    const drawRow = (r, x, y) => { const R = ROWS[r]; if (R.hh > 0) for (const [a, b] of R.S) g.drawImage(R.k, a * 2, R.y0 * 2, (b - a) * 2, R.hh * 2, x + a, y + R.y0, b - a, R.hh); };

    /* ----- 손전등 빛 조각: 가운데 밝고 고리 무늬, 모양은 판정 다각형 그대로 자름(가장자리 또렷) ----- */
    const BR = Math.ceil(PZ.L) + 6, beamOf = (v0, v1) => { const [k, q] = mk(BR * 2, BR * 2), gr = q.createRadialGradient(BR, BR, 2, BR, BR, PZ.L); [[0, .95], [.12, .62], [.4, .4], [.75, .24], [1, .15]].forEach(([p, a]) => gr.addColorStop(p, `rgba(${p < .2 ? v0 : v1},${a})`)); q.fillStyle = gr; q.fillRect(0, 0, BR * 2, BR * 2); for (const [r, a, w] of [[.5, .1, 9], [.72, .08, 5], [.9, .1, 3]]) { q.strokeStyle = `rgba(${v0},${a})`; q.lineWidth = w; q.beginPath(); q.arc(BR, BR, PZ.L * r, 0, TAU); q.stroke(); }
      const cg = q.createConicGradient(-PZ.half, BR, BR), hf = PZ.half * 2 / TAU; cg.addColorStop(0, 'rgba(0,0,0,.66)'); cg.addColorStop(hf * .28, 'rgba(0,0,0,.86)'); cg.addColorStop(hf * .5, 'rgba(0,0,0,1)'); cg.addColorStop(hf * .72, 'rgba(0,0,0,.86)'); cg.addColorStop(hf, 'rgba(0,0,0,.66)'); cg.addColorStop(1, 'rgba(0,0,0,.66)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = cg; q.fillRect(0, 0, BR * 2, BR * 2); const p = g.createPattern(k, 'no-repeat'); return p; };
    const BEAM = beamOf('255,244,206', '255,212,120'), BEAMR = beamOf('255,220,200', '255,120,90'), LITP = g.createPattern(litC, 'no-repeat'); LITP.setTransform(new DOMMatrix([.5, 0, 0, .5, 0, 0]));
    const DM = new DOMMatrix(), conePath = C => { g.beginPath(); g.moveTo(C.ox, C.oy); for (const p of C.pts) g.lineTo(p[0], p[1]); g.closePath(); };
    const drawBeam = (C, k, red, lens) => { const p = red ? BEAMR : BEAM, c2 = Math.cos(C.a) * .5, s2 = Math.sin(C.a) * .5; DM.a = c2; DM.b = s2; DM.c = -s2; DM.d = c2; DM.e = C.ox - (c2 - s2) * BR * 2; DM.f = C.oy - (s2 + c2) * BR * 2; p.setTransform(DM); conePath(C);
      if (k >= 1) { g.globalAlpha = .8; g.fillStyle = LITP; g.fill(); } g.globalCompositeOperation = 'lighter'; g.globalAlpha = k >= 1 ? .8 : k; g.fillStyle = p; g.fill(); if (lens) { g.globalAlpha = .3; g.fillStyle = red ? '#ffb09a' : '#ffe6a6'; g.beginPath(); g.moveTo(lens[0], lens[1] - 1); const n = C.pts.length, a = C.pts[2], b = C.pts[n - 3]; g.lineTo(a[0] * .15 + C.ox * .85, a[1] * .15 + C.oy * .85); g.lineTo(b[0] * .15 + C.ox * .85, b[1] * .15 + C.oy * .85); g.lineTo(lens[0], lens[1] + 1); g.fill(); conePath(C); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (k >= 1) { g.strokeStyle = red ? 'rgba(255,130,104,.95)' : 'rgba(255,226,150,.8)'; g.lineWidth = 1.2; g.lineJoin = 'round'; g.stroke(); } };
    /* 빛 속 먼지: 자리는 처음부터 있고 빛이 닿을 때만 보임 */
    const MOTE = Array.from({ length: 110 }, (_, i) => ({ x: hsh(i, 1, 77) * PW, y: hsh(i, 2, 77) * PH, p: i * 1.3, s: 1 + hsh(i, 3, 77) * 1.6 }));
    const drawMotes = () => { g.globalCompositeOperation = 'lighter'; for (const m of MOTE) { const x = m.x + Math.sin(tG * .5 + m.p) * 9, y = m.y - 10 + Math.cos(tG * .4 + m.p * 2) * 6; for (const C of CONES) { const dx = x - C.ox, dy = y - C.oy, d = Math.hypot(dx, dy); if (d > C.L || d < 8) continue; const da = D.wrapA(Math.atan2(dy, dx) - C.a); if (Math.abs(da) > C.half) continue; if (d > C.ds[Math.round((da + C.half) / (2 * C.half) * (C.ds.length - 1))]) continue; FXL.spr(g, 'glow', 'white', x, y, m.s * 1.7, .5 + .4 * Math.sin(tG * 3 + m.p)); break; } } g.globalCompositeOperation = 'source-over'; };

    /* ----- 작은 조각들: 사람 그림자 · 먼지 · 문빛 · 표지 · 글자 칩 · 말풍선 ----- */
    const softV = (v, w, hh, a) => { const [k, q] = mk(w, hh); q.save(); q.scale(w / 64, hh / 64); rgl(q, 32, 32, 32, v, a); q.restore(); return k; };
    const SHAD = (() => { const [k, q] = mk(80, 60); softly(q, 0, 0, 80, 60, 1, u => { u.translate(40, 14); u.transform(1, 0, SHX * .9, 1, 0, 0); u.fillStyle = vg(u, 0, 34, ['rgba(4,5,16,.55)', 'rgba(4,5,16,0)']); u.beginPath(); u.ellipse(0, 15, 6.5, 19, 0, 0, TAU); u.fill(); }); elp(q, 40, 14, 9.5, 3.6, 'rgba(4,5,14,.55)'); return k; })();
    const DUST = softV('226,232,255', 24, 24, .8), DUSTW = softV('255,240,214', 24, 24, .8), SWEAT = (() => { const [k, q] = mk(8, 11); q.fillStyle = '#8fdcff'; q.beginPath(); q.moveTo(4, .8); q.quadraticCurveTo(8, 6.4, 4, 10); q.quadraticCurveTo(0, 6.4, 4, .8); q.fill(); q.strokeStyle = '#1d5f8e'; q.lineWidth = .9; q.stroke(); elp(q, 3, 6.6, .9, 1.5, '#fff'); return k; })(), HEARTC = (() => { const [k, q] = mk(18, 17); q.fillStyle = '#ff5a72'; q.strokeStyle = '#4a0a1c'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(9, 15); q.bezierCurveTo(-2, 7.5, 3, 0, 9, 4.6); q.bezierCurveTo(15, 0, 20, 7.5, 9, 15); q.fill(); q.stroke(); elp(q, 5.6, 5.8, 1.5, 1.1, 'rgba(255,255,255,.85)', -.5); return k; })();
    const manIcon = (q, x, y, s, col) => { q.save(); q.translate(x, y); q.scale(s, s); q.strokeStyle = q.fillStyle = col; q.lineCap = q.lineJoin = 'round'; elp(q, 1.6, -5.2, 1.7, 1.7, col); q.lineWidth = 2; q.beginPath(); q.moveTo(.8, -2.6); q.lineTo(-.6, 1.2); q.stroke(); q.lineWidth = 1.5; q.beginPath(); q.moveTo(-.6, 1.2); q.lineTo(2, 3); q.lineTo(1.4, 6); q.moveTo(-.6, 1.2); q.lineTo(-2.4, 3.6); q.lineTo(-5, 3.6); q.moveTo(.8, -2.2); q.lineTo(3.4, -.6); q.lineTo(5, -1.8); q.moveTo(.6, -2.2); q.lineTo(-2.4, -1.6); q.lineTo(-3.4, .4); q.stroke(); q.restore(); };
    const signOf = on => { const [k, q] = mk(74, 26); rnr(q, 2, 3, 70, 21, 5, 'rgba(0,0,0,.45)'); rnr(q, 2, 1.5, 70, 21, 5, vg(q, 2, 23, on ? ['#3cf59a', '#0fae5c'] : ['#1fb868', '#087344']), on ? '#eafff2' : '#8affb8', 1.6); rnr(q, 5, 4, 17, 16, 3, '#f4fff8'); manIcon(q, 13.5, 12, 1.15, '#087344'); TF(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText('비상구', 46, 12.6); return k; }, SIGN = [signOf(0), signOf(1)];
    const SGX = Math.min(W - 40, exitTop ? MX + EX[0] * TS + 12 : MX + EX[0] * TS - 24), SGY = exitTop ? MY - 15 : MY + EX[1] * TS - 36, EXX = MX + IN[0] * TS + 12, EXY = MY + IN[1] * TS + 12;
    /* 문이 열리면 쏟아지는 밤거리 빛 */
    const POUR = (() => { const [k, q] = mk(170, 150), cs = MD.id === 'neon' ? ['255,110,200', '90,225,255'] : [MD.shaft[0], '120,255,190']; softly(q, 0, 0, 170, 150, .5, u => { u.globalCompositeOperation = 'lighter'; cs.forEach((v, i) => { u.fillStyle = vg(u, 0, 146, [`rgba(${v},.9)`, `rgba(${v},.4)`, `rgba(${v},0)`]); u.beginPath(); u.moveTo(74, 0); u.lineTo(96, 0); u.lineTo(i ? 128 : 158, 148); u.lineTo(i ? 42 : 12, 148); u.fill(); }); }); return k; })();
    const drawDoorFx = (x0, y0, open, part) => { /* part: 0 문 + 쏟아지는 빛, 1 문만, 2 빛만(오른쪽 벽의 문은 아래 줄 벽 그림에 덮이지 않게 나중에 그림) */ g.save(); g.translate(x0 + EX[0] * TS + 12, y0 + EX[1] * TS + 12); if (!exitTop) g.rotate(Math.PI / 2); /* 문은 안쪽을 (0, +12) 쪽으로 봄 */
      if (part !== 2) { rc(g, -15, -13, 30, 25, '#141826'); rc(g, -14, -12, 28, 24, '#7d879f'); rc(g, -12, -10, 24, 22, '#05140e'); if (open > 0) { g.globalAlpha = open; rc(g, -12, -10, 24, 22, MD.id === 'neon' ? '#ff9ae0' : MD.rim); g.globalAlpha = 1; } const lw = 24 * (1 - open * .82); rc(g, -12, -10, lw, 22, '#0a7a48'); rc(g, -12, -10, lw, 1.4, '#6affb0'); rc(g, -12, -10, 1.4, 22, '#2fcf86'); if (lw > 10) { rc(g, -8, -7, lw - 8, 5, 'rgba(190,255,220,.4)'); rc(g, -9, 2, lw - 5, 2.4, '#e4ecf4'); rc(g, -9, 4.2, lw - 5, .8, 'rgba(0,30,20,.6)'); } if (lockK > 0) { g.globalAlpha = Math.min(1, lockK * 1.4); const sh = 22 * Math.min(1, lockK * 1.3); for (let y = 0; y < sh; y += 3) rc(g, -13, -10 + y, 26, 2.4, y % 6 ? '#8a92a6' : '#6e768c'); if (lockK > .7) { if (!exitTop) g.rotate(-Math.PI / 2); g.strokeStyle = '#ffd0c8'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, -1, 3.4, Math.PI, 0); g.stroke(); rnr(g, -6, -1, 12, 9, 2, '#ff6a5a', '#4a0a12', 1); if (!exitTop) g.rotate(Math.PI / 2); } g.globalAlpha = 1; } }
      if (open > 0 && part !== 1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = open; g.drawImage(POUR, -85, 10, 170, 60 + 90 * open); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } g.restore(); };
    const BUB = new Map(), bubOf = (s, tone2, sd) => { const key = s + '|' + (tone2 || '') + '|' + (sd || 0); let b = BUB.get(key); if (b) return b; const px = tone2 === 'big' ? 17 : 11.5, [, m] = mk(4, 4); TF(m, px, 800); const w = Math.ceil(m.measureText(s).width) + (tone2 === 'big' ? 26 : 14), hh = tone2 === 'big' ? 32 : 19, [k, q] = mk(w + 6, hh + 12), red = tone2 === 'big', tl = sd > 0 ? 18 : sd < 0 ? w - 12 : w / 2 + 3; q.beginPath(); q.roundRect(3, 2, w, hh, red ? 10 : 7); q.moveTo(tl - 6, hh + 1.5); q.lineTo(tl, hh + 9); q.lineTo(tl + 6, hh + 1.5); q.fillStyle = red ? '#fff4ea' : 'rgba(236,241,255,.96)'; q.strokeStyle = red ? '#c22a22' : '#2a3560'; q.lineWidth = red ? 2.6 : 1.4; q.stroke(); q.fill(); TF(q, px, 800); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = red ? '#b01c18' : '#26305a'; q.fillText(s, w / 2 + 3, 2 + hh / 2 + .6); b = { k, w: w + 6, h: hh + 12, tl }; BUB.set(key, b); return b; };
    const bubble = (s, x, y, a, tone2, sd) => { const b = bubOf(s, tone2, sd), X = Math.max(4, Math.min(W - 4 - b.w, x - b.tl)); g.globalAlpha = a == null ? 1 : a; g.drawImage(b.k, Math.round(X * 2) / 2, Math.round((y - b.h) * 2) / 2, b.w, b.h); g.globalAlpha = 1; };
    /* 천장등(시간 초과 때 켜짐) · 끝 장면의 어둠 */
    const SPOTL = (() => { const [k, q] = mk(120, 70); q.save(); q.scale(1, .55); rgl(q, 60, 62, 60, '255,232,170', .95); q.restore(); return k; })(), BEAML = (() => { const [k, q] = mk(256, 72, 1); softly(q, 0, 0, 256, 72, .5, u => { const gr = u.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(255,240,190,.9)'); gr.addColorStop(1, 'rgba(255,220,140,.34)'); u.fillStyle = gr; u.beginPath(); u.moveTo(0, 34); u.lineTo(256, 8); u.lineTo(256, 64); u.lineTo(0, 38); u.fill(); }); return k; })();

    /* ---------- 소리(전용 합성 20종 + 환경음 6 · 공통 음량 · 끝나면 정지) ---------- */
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t1); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t1 + sec); fl.Q.value = q || 1; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol; s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(); const L = { s, g: gn }; loops.push(L); return L; } catch (e) { return null; } };
    const drone = (f, vol) => { if (opt.muted || !actx) return null; try { const o = actx.createOscillator(), lfo = actx.createOscillator(), lg = actx.createGain(), gn = actx.createGain(); o.type = 'sine'; o.frequency.value = f; lfo.frequency.value = .13; lg.gain.value = vol * .6; gn.gain.value = vol; lfo.connect(lg); lg.connect(gn.gain); o.connect(gn); gn.connect(out()); o.start(); lfo.start(); const L = { s: o, s2: lfo, g: gn }; loops.push(L); return L; } catch (e) { return null; } };
    const snd = {};
    const SFX = {
      start: () => { tone(330, .09, 'triangle', .03); tone(392, .09, 'triangle', .03, .1); tone(523, .14, 'triangle', .03, .2); },                    // 1 시작
      step: () => noise(.035, 'bandpass', 900 + Math.random() * 200, .022, 2.5),                                                                   // 2 조용한 발걸음
      stepFast: () => noise(.03, 'bandpass', 1300 + Math.random() * 200, .028, 2.5),                                                              // 3 빠른 발걸음
      gstep: v => noise(.05, 'lowpass', 420, .03 * v, 1.2),                                                                                       // 4 경비원 발걸음
      gstop: () => noise(.07, 'lowpass', 300, .025, 1.5),                                                                                          // 5 경비원 정지
      torch: () => { tone(2200, .02, 'square', .012); tone(1800, .02, 'square', .012, .05); },                                                    // 6 손전등 켜짐
      turn: () => noise(.12, 'bandpass', 1800, .012, .8, 0, 900),                                                                                  // 7 방향 바꿈
      radio: () => { noise(.18, 'bandpass', 1900, .03, 6); tone(1020, .05, 'square', .01, .2); noise(.1, 'bandpass', 2200, .025, 8, .26); },       // 8 무전기
      scan: () => tone(260, .3, 'sine', .012),                                                                                                     // 9 주변 확인
      tense: () => { tone(98, .4, 'sine', .035); tone(104, .4, 'sine', .02, .05); },                                                              // 10 긴장
      danger: () => { tone(880, .05, 'square', .012); tone(988, .05, 'square', .012, .08); },                                                     // 11 위험 접근
      found: () => { tone(1568, .08, 'square', .045); tone(1175, .12, 'square', .045, .08); noise(.25, 'highpass', 2000, .05, 1, .05); },          // 12 발견
      warn: () => tone(1400, .04, 'square', .016),                                                                                                 // 13 시간 경고
      near: () => { tone(784, .08, 'triangle', .025); tone(1046, .1, 'triangle', .025, .08); },                                                   // 14 비상구 접근
      door: () => { noise(.1, 'bandpass', 700, .04, 3); tone(147, .12, 'triangle', .03, .05); },                                                  // 15 문 열림
      pass: () => noise(.25, 'lowpass', 600, .03, 1, 0, 200),                                                                                      // 16 문 통과
      relief: () => noise(.5, 'bandpass', 500, .02, .7, 0, 250),                                                                                   // 17 안도
      success: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .16, 'triangle', .045, i * .08)); },                                // 18 성공
      fail: () => { tone(392, .2, 'sawtooth', .035); tone(330, .22, 'sawtooth', .035, .18); tone(262, .35, 'sawtooth', .035, .38); },             // 19 실패
      done: () => { noise(.06, 'bandpass', 600, .06, 2); tone(1318, .12, 'sine', .03, .05); }                                                    // 20 완료
    };
    const play = (n, a) => { snd[n] = (snd[n] || 0) + 1; SFX[n](a); };
    const amb = { hvac: loop('lowpass', 160, .7, .008), mood: drone(55, .012) };
    if (DEF.win && DEF.win.length) amb.city = loop('bandpass', 520, .4, .004);
    if (/[AEJB]/.test(DEF.id)) amb.pc = drone(120, .0035);
    c.cleanup(() => { loops.forEach(L => { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); if (L.s2) L.s2.stop(actx.currentTime + .2); } catch (e) {} }); loops.length = 0; });
    const ambSeen = new Set(Object.keys(amb).filter(n => amb[n]));
    let clockAt = 1, chatterAt = 6 + rnd() * 5;
    const hasClock = ART.anims.some(a => a.k === 'clock');

    /* ---------- 입력: 방향키/WASD · 가려는 곳 누르기 · 휴대폰 방향 버튼 ---------- */
    const key = {}; let down = false, mx = 0, my = 0, padX = 0, padY = 0, autoOn = false;
    const KEYS = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1, KeyA: 1, KeyD: 1, KeyW: 1, KeyS: 1 };
    c.on(window, 'keydown', e => { if (KEYS[e.code]) { e.preventDefault(); key[e.code] = true; } });
    c.on(window, 'keyup', e => { key[e.code] = false; });
    const clearInput = () => { for (const k in key) key[k] = false; down = false; padX = padY = 0; pad.querySelectorAll('.sl-hold').forEach(b => b.classList.remove('sl-hold')); };
    c.on(window, 'blur', clearInput); c.on(document, 'visibilitychange', () => { if (document.hidden) clearInput(); });
    const toWorld = e => { const r = root.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width - MX, (e.clientY - r.top) * H / r.height - MY]; };
    c.on(cv, 'pointerdown', e => { down = true; [mx, my] = toWorld(e); if (e.pointerType === 'touch') pad.classList.add('sl-on'); try { cv.setPointerCapture(e.pointerId); } catch (er) {} });
    c.on(cv, 'pointermove', e => { [mx, my] = toWorld(e); });
    c.on(cv, 'pointerup', () => { down = false; }); c.on(cv, 'pointercancel', () => { down = false; }); c.on(cv, 'lostpointercapture', () => { down = false; });
    const pad = h('div', { class: 'sl-pad' }); root.append(pad);
    for (const [cls, dx, dy, lab] of [['sl-u', 0, -1, '▲'], ['sl-d', 0, 1, '▼'], ['sl-l', -1, 0, '◀'], ['sl-r', 1, 0, '▶']]) {
      const b = h('button', { class: 'sl-pb ' + cls, type: 'button', 'aria-label': { 'sl-u': '위', 'sl-d': '아래', 'sl-l': '왼쪽', 'sl-r': '오른쪽' }[cls] }, lab); pad.append(b);
      const on = e => { e.preventDefault(); padX = dx; padY = dy; b.classList.add('sl-hold'); try { b.setPointerCapture(e.pointerId); } catch (er) {} };
      const off = () => { if (padX === dx && padY === dy) { padX = padY = 0; } b.classList.remove('sl-hold'); };
      c.on(b, 'pointerdown', on); c.on(b, 'pointerup', off); c.on(b, 'pointercancel', off); c.on(b, 'lostpointercapture', off);
    }
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) pad.classList.add('sl-on');

    /* ---------- 상태 ---------- */
    let px = PZ.start[0], py = PZ.start[1], pdir = 'B', walkT = 0, idleT = 0, moving = false, diag = '', tG = 0, ended = false, endT = 0, result = '', caughtBy = -1;
    let door = 'IDLE', doorT = 0, doorOpen = 0, nearSaid = false, dangerK = 0, dangerAt = 0, tenseAt = 0, warnSec = 99, enterK = 0, stepAcc = 0;
    const doorSeen = new Set(['IDLE']), pAnim = new Set(), gAnim = new Set(), gStates = new Set(), envSeen = new Set(), layers = new Set();
    const parts = []; let msg = null, shake = 0, flashR = 0, flashG = 0;
    const exitBox = (() => { const X = IN[0] * TS, Y = IN[1] * TS; return exitTop ? [X + 2, Y - 2, X + TS - 2, Y + 12] : [X + 10, Y + 2, X + TS + 2, Y + TS - 2]; })();
    const auto = T && T.auto ? D.solve(PZ, Math.max(PZ.maxT, budget * .9), { path: true }) : null;

    /* ---------- 판정 ---------- */
    const guardNow = t => GD.map(q => D.guardAt(q.gd, t));
    let GS = guardNow(0), CONES = GS.map(s => D.cone(G, s, PZ.half, PZ.L));
    const check = () => {
      if (T && T.god) return -1;
      for (let i = 0; i < GS.length; i++) { if (Math.hypot(px - GS[i].x, py - GS[i].y) < D.TOUCH) return 100 + i; if (D.hit(CONES[i], px, py)) return i; }
      return -1;
    };
    const lightDist = () => { let m = 999; for (const C of CONES) { const d = Math.hypot(px - C.ox, py - C.oy); if (d > C.L + 60) continue; for (const p of C.pts) m = Math.min(m, Math.hypot(px - p[0], py - p[1])); for (let k = 0; k < 6; k++) { const u = k / 6; m = Math.min(m, Math.hypot(px - (C.ox + (C.pts[0][0] - C.ox) * u), py - (C.oy + (C.pts[0][1] - C.oy) * u)), Math.hypot(px - (C.ox + (C.pts[C.pts.length - 1][0] - C.ox) * u), py - (C.oy + (C.pts[C.pts.length - 1][1] - C.oy) * u))); } } return m; };

    /* ---------- 끝 장면 준비: 약도 · 옥외 밤거리 · 직원 전신 그림 ---------- */
    const ROUTE = [[PZ.start[0], PZ.start[1]]], NEARS = []; let nearN = 0, nearChain = 0, nearBest = 0, nearAt = -99, nearArm = 0, nearCd = 0, steps = 0, finT0 = 0, ET = 0, kind = '', lockK = 0, lastWhy = '', hitSnap = null, cardO = null, finI = 0;
    const JOB = String(CI + 1).padStart(2, '0'), HPX = 330; let staff = null; try { staffParts(JOB, HPX, p => { staff = p; }); } catch (e) { console.error(e); }
    const thumbOf = s => { const [k, q] = mk(D.W * s, D.H * s); rnr(q, 0, 0, D.W * s, D.H * s, 4, '#141a3a'); rc(q, s, s, (D.W - 2) * s, (D.H - 2) * s, '#e9ecfa'); q.strokeStyle = 'rgba(70,84,150,.16)'; q.lineWidth = .6; for (let i = 2; i < D.W - 1; i += 2) { q.beginPath(); q.moveTo(i * s, s); q.lineTo(i * s, (D.H - 1) * s); q.stroke(); } for (let i = 2; i < D.H - 1; i += 2) { q.beginPath(); q.moveTo(s, i * s); q.lineTo((D.W - 1) * s, i * s); q.stroke(); }
      for (let y = 1; y < D.H - 1; y++) for (let x = 1; x < D.W - 1; x++) if (G[y][x] === '#') rc(q, x * s, y * s, s, s, '#4a5388'); for (const [ch, x, y, w, hh] of OBJ) { const c2 = ch === 'p' ? '#7cc49a' : ch === 'g' ? '#bfe4f4' : 'vwo'.includes(ch) ? '#8fb2ee' : '#a3abcf'; rnr(q, x * s + .6, y * s + .6, w * s - 1.2, hh * s - 1.2, 1.6, c2, 'rgba(40,50,110,.4)', .7); }
      rc(q, EX[0] * s - (exitTop ? 2 : 0), EX[1] * s - (exitTop ? 0 : 2), s + (exitTop ? 4 : 0), s + (exitTop ? 0 : 4), '#12b562'); return k; };
    const dot = (x, y, r, f, st) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = f; g.fill(); if (st) { g.strokeStyle = st; g.lineWidth = 1.6; g.stroke(); } };
    const drawRoute = (x, y, s, u, col) => { const n = Math.max(1, Math.floor((ROUTE.length - 1) * u)), P = i => [x + ROUTE[i][0] / TS * s, y + ROUTE[i][1] / TS * s]; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= n && i < ROUTE.length; i++) { const p = P(i); g.lineTo(p[0], p[1]); } g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 5; g.stroke(); g.strokeStyle = col; g.lineWidth = 2.6; g.stroke();
      const a = P(0); dot(a[0], a[1], 4.4, '#fff', col); for (const m of NEARS) if (m.i <= n) { const X = x + m.x / TS * s, Y = y + m.y / TS * s; g.drawImage(SWEAT, X - 5.5, Y - 17, 11, 15); } return P(Math.min(n, ROUTE.length - 1)); };
    const paper = (w, hh, c0, c1, title, sub) => { const [k, q] = mk(w + 14, hh + 16); q.translate(5, 4); rnr(q, 4, 6, w, hh, 14, 'rgba(0,0,0,.42)'); rnr(q, 0, 0, w, hh, 14, '#fffaf0', '#20264c', 3); q.save(); q.beginPath(); q.roundRect(1.5, 1.5, w - 3, hh - 3, 12.6); q.clip(); rc(q, 0, 0, w, 44, vg(q, 0, 44, [c0, c1])); rc(q, 0, 2, w, 2, 'rgba(255,255,255,.4)'); rc(q, 0, 44, w, 3, 'rgba(20,20,50,.2)'); q.restore(); TF(q, 21, 900); q.textBaseline = 'middle'; q.textAlign = 'left'; q.fillStyle = 'rgba(0,0,0,.3)'; q.fillText(title, 17, 25); q.fillStyle = '#fff'; q.fillText(title, 16, 23.5); TF(q, 12, 800); q.textAlign = 'right'; q.fillStyle = 'rgba(255,255,255,.94)'; q.fillText(sub, w - 16, 24.5); return { k, q, w: w + 14, h: hh + 16, W: w, H: hh }; };
    const stat = (q, x, y, w, lab, val, col) => { TF(q, 12, 700); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#6a7194'; q.fillText(lab, x + w / 2, y); let px = 20; TF(q, px, 900); while (px > 12 && q.measureText(val).width > w - 8) TF(q, --px, 900); q.fillStyle = col; q.fillText(val, x + w / 2, y + 21); };
    const secs = () => c.elapsed() / 1000, distM = () => Math.max(1, Math.round(Math.hypot(px - (IN[0] * TS + 12), py - (IN[1] * TS + 12)) / TS));
    const winCard = () => { const s = 11, C = paper(400, 338, '#1fc873', '#0a7f49', '무사 탈출', `${DEF.name} · ${MD.name}`), q = C.q, tw = D.W * s, x = (400 - tw) / 2, y = 56; rnr(q, x - 3, y - 3, tw + 6, D.H * s + 6, 6, '#20264c'); q.drawImage(thumbOf(s), x, y, tw, D.H * s); const Y = y + D.H * s + 22; stat(q, 10, Y, 122, '걸린 시간', `${secs().toFixed(1)}초`, '#1b3f9a'); stat(q, 139, Y, 122, '아슬아슬', `${nearN}번`, nearN ? '#d0432e' : '#2a7a52'); stat(q, 268, Y, 122, '오늘의 칭호', nearN >= 6 ? '간 큰 사원' : nearN >= 3 ? '강심장' : nearN >= 1 ? '눈치 백 단' : '그림자 사원', '#7a3cb0'); q.strokeStyle = '#d9d3c2'; q.lineWidth = 1; for (const a of [135, 264]) { q.beginPath(); q.moveTo(a, Y - 8); q.lineTo(a, Y + 30); q.stroke(); } return Object.assign(C, { s, tx: x + 5, ty: y + 4 }); };
    const dir8 = a => ['오른쪽', '오른쪽 아래', '아래쪽', '왼쪽 아래', '왼쪽', '왼쪽 위', '위쪽', '오른쪽 위'][((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
    const failCard = () => { const s = 9.6, H0 = kind === 'late' ? 288 : 325, C = paper(346, H0, kind === 'late' ? '#5c6fae' : '#ee5a46', kind === 'late' ? '#33427e' : '#a8221e', kind === 'light' ? '불빛에 걸린 자리' : kind === 'bump' ? '부딪힌 자리' : '문이 잠겼다', `${secs().toFixed(1)}초 버팀`), q = C.q, tw = D.W * s, x = (346 - tw) / 2, y = 55; rnr(q, x - 3, y - 3, tw + 6, D.H * s + 6, 6, '#20264c'); q.drawImage(thumbOf(s), x, y, tw, D.H * s); const Y = y + D.H * s + 12, m = distM(); q.textBaseline = 'middle';
      if (kind === 'late') { TF(q, 14, 900); q.textAlign = 'center'; q.fillStyle = '#33427e'; q.fillText(`비상구까지 ${m}m 남았어요`, 173, Y + 14); TF(q, 12, 700); q.fillStyle = '#6a7194'; q.fillText('기다릴 땐 짧게, 불빛이 돌아서면 바로 출발!', 173, Y + 34); }
      else { /* 그 순간을 크게: 주인공 가운데, 경비원 · 불빛 모양 그대로 */ const S = hitSnap, z = S.C ? .46 : 1.7, mr = 5 / z, bw = 118, bh = 74, bx = 12, by = Y; q.save(); q.beginPath(); q.roundRect(bx, by, bw, bh, 7); q.clip(); rc(q, bx, by, bw, bh, '#232c5c'); q.translate(bx + bw / 2, by + bh / 2); q.scale(z, z); q.translate(-S.x - (S.g.x - S.x) * .5, -S.y - (S.g.y - S.y) * .5); for (const [ch, ox, oy, w, hh] of OBJ) { q.fillStyle = ch === 'g' ? '#4a6c92' : '#5a659c'; q.fillRect(ox * TS + 1, oy * TS + 1, w * TS - 2, hh * TS - 2); } if (S.C) { q.beginPath(); q.moveTo(S.C.ox, S.C.oy); for (const p of S.C.pts) q.lineTo(p[0], p[1]); q.closePath(); q.fillStyle = 'rgba(255,220,120,.72)'; q.fill(); q.strokeStyle = '#fff2c0'; q.lineWidth = 2.4; q.stroke(); } if (!S.C) { elp(q, S.g.x, S.g.y, D.TOUCH, D.TOUCH, 'rgba(255,110,90,.34)'); q.strokeStyle = '#ffb0a0'; q.lineWidth = .8; q.stroke(); } elp(q, S.g.x, S.g.y, mr, mr, '#2a6fd0'); q.strokeStyle = '#fff'; q.lineWidth = 1.4 / z; q.stroke(); q.save(); q.translate(S.x, S.y); q.lineCap = 'round'; for (const [w, col] of [[5, '#fff'], [3, '#e02a22']]) { const m = 4.1 / z; q.strokeStyle = col; q.lineWidth = w / z; q.beginPath(); q.moveTo(-m, -m); q.lineTo(m, m); q.moveTo(m, -m); q.lineTo(-m, m); q.stroke(); } q.restore(); q.restore(); rnr(q, bx, by, bw, bh, 7, null, '#20264c', 2);
        const tX = bx + bw + 12, side = dir8(Math.atan2(S.g.y - S.y, S.g.x - S.x)); q.textAlign = 'left'; TF(q, 11.5, 700); q.fillStyle = '#6a7194'; q.fillText(kind === 'light' ? '불빛이 온 쪽' : '경비원이 있던 쪽', tX, by + 10); TF(q, 18, 900); q.fillStyle = '#c0281e'; q.fillText(side, tX, by + 31); TF(q, 11.5, 700); q.fillStyle = '#4a5278'; q.fillText(kind === 'light' ? '노란 부채꼴 밖으로 한 뼘 더!' : '불빛 뒤쪽도 바짝 붙으면 들켜요', tX, by + 53); q.fillStyle = '#6a7194'; q.fillText(`비상구까지 ${m}m`, tX, by + 69); }
      return Object.assign(C, { s, tx: x + 5, ty: y + 4 }); };
    /* 옥외: 건물 뒷문 · 밤거리(시작 전에 한 번 구움) */
    const GYW = 498, [outC, oq] = mk(W, H); { const q = oq; paintSky(q, W, 430, 1.6, [660, 64, 30]); skyline(q, 250, W, 440, 2.2); if (MD.id === 'neon') NEON.forEach((n, i) => { const x = i ? 344 + i * 76 : 290, y = 300 + (i % 3) * 26, a = x + 10, w = n.w - 20; /* 간판이 붙은 건물(허공에 떠 보이지 않게) */ rc(q, a, y + 6, w, 434 - y, MD.near); rc(q, a, y + 6, w, 2, MD.rim + '88'); for (let yy = y + 54; yy < 424; yy += 15) for (let xx = a + 7; xx < a + w - 8; xx += 13) rc(q, xx, yy, 7, 8, hsh(xx, yy, 5) < .45 ? MD.lit[(xx + yy | 0) % 3] : 'rgba(255,255,255,.07)'); q.drawImage(n.k, x, y, n.w, 60); });
      rc(q, 0, 430, W, H - 430, vg(q, 430, H, [MD.edge, MD.ink])); poly(q, [0, 452, W, 442, W, 456, 0, 470], MD.rim + '55'); for (let i = 0; i < 9; i++) poly(q, [i * 110 - 30, 530, i * 110 + 26, 529, i * 110 + 12, 536, i * 110 - 46, 537], 'rgba(255,255,255,.32)');
      for (let i = 0; i < 40; i++) { const x = 250 + RS() * 600, w = 3 + RS() * 9, v = i % 3 ? MD.shaft[i % MD.shaft.length] : MD.glow[i % 3]; q.save(); q.globalCompositeOperation = 'lighter'; rc(q, x, 446, w, 90, vg(q, 446, 536, [`rgba(${v},.34)`, `rgba(${v},0)`])); q.restore(); }
      /* 건물 벽 */ poly(q, [0, 0, 262, 0, 262, 452, 0, 464], vg(q, 0, 460, [MD.wall, MD.edge])); q.save(); q.beginPath(); q.rect(0, 0, 262, 456); q.clip(); for (let y = 0; y < 460; y += 13) for (let x = (y / 13 | 0) % 2 * 15 - 15; x < 262; x += 30) { rc(q, x + .8, y + .8, 28.4, 11.4, hsh(x, y, 3) < .4 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,10,.12)'); } q.restore(); rc(q, 255, 0, 7, 452, MD.rim + '88');
      for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) { const x = 34 + i * 116, y = 30 + r * 78, on = r === 1 && i === 1; rnr(q, x - 4, y - 4, 82, 54, 3, '#1a2040', MD.rim + '77', 1.4); rc(q, x, y, 74, 46, on ? vg(q, y, y + 46, ['#f2dc9a', '#b08a4a']) : vg(q, y, y + 46, [MD.sky[1], MD.sky[0]])); rc(q, x + 36, y, 2.4, 46, '#1a2040'); if (!on) poly(q, [x + 8, y + 46, x + 24, y, x + 32, y, x + 16, y + 46], 'rgba(255,255,255,.12)'); }
      /* 비상구 문(열린 채) */ rgl(q, 118, 390, 190, '80,255,170', .42); rc(q, 66, 286, 104, 176, '#0c1226'); rc(q, 71, 291, 94, 171, vg(q, 291, 462, ['#f0fff6', '#9affca', '#4ad890'])); for (let i = 0; i < 5; i++) poly(q, [80, 462 - i * 17, 156, 462 - i * 17, 150, 455 - i * 17, 86, 455 - i * 17], `rgba(10,90,54,${.4 - i * .06})`); poly(q, [71, 291, 40, 276, 40, 478, 71, 462], vg(q, 280, 470, ['#13a060', '#075c36'])); poly(q, [40, 276, 71, 291, 71, 294, 40, 279], '#8affc0'); poly(q, [44, 376, 66, 378, 66, 384, 44, 383], '#dfe8f0'); q.drawImage(SIGN[1], 66, 246, 111, 39); q.save(); q.globalCompositeOperation = 'lighter'; softly(q, 0, 440, 480, 108, .5, u => { u.fillStyle = 'rgba(110,255,180,.42)'; u.beginPath(); u.moveTo(72, 460); u.lineTo(166, 460); u.lineTo(420, 548); u.lineTo(60, 548); u.fill(); }, 'lighter'); q.restore();
      /* 가로등(분위기 색) */ const LX = 366; rc(q, LX, 212, 6, 244, '#0a0f24'); rc(q, LX + 1, 212, 1.6, 244, MD.rim + 'aa'); rc(q, LX - 4, 206, 44, 6, '#0a0f24'); q.save(); q.globalCompositeOperation = 'lighter'; rgl(q, LX + 32, 220, 110, MD.shaft[MD.shaft.length - 1], .55); q.restore(); elp(q, LX + 32, 216, 13, 5, '#fff');
      if (MD.id === 'snow') { poly(q, [0, 470, 120, 456, 300, 462, 520, 450, W, 454, W, H, 0, H], '#dfe8fb'); poly(q, [0, 500, W, 486, W, H, 0, H], '#c4d2f0'); for (let i = 0; i < 40; i++) elp(q, RS() * W, 466 + RS() * 80, 10 + RS() * 24, 2, 'rgba(255,255,255,.7)'); for (const [x, y] of [[262, 452], [700, 456]]) elp(q, x, y, 60, 13, '#f4f8ff'); } if (MD.id === 'storm' || MD.id === 'neon') for (const [x, y, w] of [[520, 512, 90], [340, 532, 70], [760, 490, 60]]) { elp(q, x, y, w, 8, MD.sky[1]); elp(q, x, y - 1, w * .9, 6, `rgba(${MD.shaft[0]},.4)`); } }
    const [vigC, vgq] = mk(W, H, .25); { const gr = vgq.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 520); gr.addColorStop(0, 'rgba(2,3,14,.5)'); gr.addColorStop(1, 'rgba(2,3,14,.86)'); rc(vgq, 0, 0, W, H, gr); }
    for (const s of ['거기 누구요!', '어이쿠!', '누구 있어요?', '문 잠급니다~']) bubOf(s, s === '문 잠급니다~' || s === '누구 있어요?' ? '' : 'big');
    const drawStaff = (x, y, sc) => { if (!staff) return; void sc; for (const k of ['l', 'r', 'u']) { const p = staff[k]; g.drawImage(p.c, x + p.x / 2, y + p.y / 2, p.c.width / 2, p.c.height / 2); } };
    const popCard = (C, x, y, t0, fn) => { const u = ET - t0; if (u <= 0) return; const z = RM ? 1 : u < .24 ? .7 + .36 * (u / .24) : 1 + .06 * Math.exp(-13 * (u - .24)) * Math.cos((u - .24) * 30); g.save(); g.globalAlpha = cl1(u * 7); g.translate(x + C.w / 2, y + C.h / 2); g.scale(z, z); g.translate(-C.w / 2, -C.h / 2); g.drawImage(C.k, 0, 0, C.w, C.h); if (u > .16) fn(u - .16); g.restore(); g.globalAlpha = 1; };
    const at = (k, t, fn) => { if (finI === k && ET >= t) { finI = k + 1; fn(); } };
    const drawOutside = u => { g.drawImage(outC, 0, 0, W, H); weather(1); const cx = 252, hopU = Math.max(0, u - .1), hop = RM ? 0 : Math.abs(Math.sin(hopU * 5.4)) * 30 * (hopU < 1.75 ? 1 : 0), fx = u < .1 ? 0 : 1; if (!RM) FXL.rays(g, cx, 400, 210, MD.id === 'neon' ? 'pink' : 'green', .26, u * .5); FXL.draw(g); /* 색종이는 직원 얼굴 뒤로 */ g.globalAlpha = .5 - hop * .008; g.drawImage(SHAD, cx - 80, GYW - 32, 170, 100); g.globalAlpha = 1; drawStaff(cx, Math.round(GYW - hop), fx);
      const gd = GD[0]; if (gd && gd.frame) { const X = 187 + Math.sin(u * 1.3) * 12; g.save(); g.beginPath(); g.rect(150, 108, 74, 46); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(gd.frame('F', -1, 'look', Math.floor(u * 2) % 4, 'normal'), X - 24, 104, 48, 72); g.imageSmoothingEnabled = true; g.restore(); }
      if (gd && gd.frame && u > .5) bubble('오늘도 이상 무!', 187, 106, cl1((u - .5) * 6)); if (cardO) popCard(cardO, 424, 96, 1.3, v => { const X = cardO.tx, Y = cardO.ty, u1 = ez(v / .85), p = drawRoute(X, Y, cardO.s, RM ? 1 : u1, '#12a45c'); dot(p[0], p[1], 5, '#ffcf3a', '#7a4a00'); if (u1 > .98) { dot(X + (EX[0] + .5) * cardO.s, Y + (EX[1] + .5) * cardO.s, 6 + Math.sin(ET * 8) * 1.2, 'rgba(40,240,140,.9)', '#fff'); } }); FXL.drawPop(g); };
    /* 실패 카드 자리: 주인공 · 경비원을 덜 가리는 쪽. 경비원 말풍선이 가려지면 조금 늦게 */
    let sayI = -1, bumpO = [0, 0]; const CARD = { x: 0, y: 0, t: .72 }, underCard = (x, y) => x + MX > CARD.x - 30 && x + MX < CARD.x + cardO.w + 30 && y + MY > CARD.y - 4 && y + MY - 62 < CARD.y + cardO.h;
    const placeCard = s => { CARD.y = kind === 'late' ? (EX[1] >= 9 ? 104 : 236) : Math.min(178, H - 10 - cardO.h); let bs = 9; const exR = kind === 'late' && !exitTop; /* 오른쪽 비상구가 잠기는 모습은 카드로 가리지 않음 */ for (const x of (px + MX > W / 2 ? [12, W - 12 - cardO.w] : [W - 12 - cardO.w, 12]).concat(exR ? [380] : [])) { const o = CARD.x; CARD.x = x; const v = (underCard(px, py) ? 2 : 0) + (s && underCard(s.x, s.y) ? 1 : 0) + (exR && CARD.x + cardO.w > SGX - 40 ? 1.5 : 0); if (v < bs) bs = v; else CARD.x = o; } CARD.t = s && underCard(s.x, s.y) ? 1.05 : .72; };
    const caught = (who) => {
      if (ended) return; ended = true; result = 'fail'; endT = 0; caughtBy = who; setState('DETECTED'); c.pause(true); finT0 = performance.now(); ET = 0; finI = 0; kind = who >= 100 ? 'bump' : 'light'; root.classList.add('sl-fin'); ROUTE.push([px, py]);
      const gi = who >= 100 ? who - 100 : who, q = GD[gi]; if (q) { q.alarm = 1; q.alT = 0; gStates.add('DETECTED'); }
      hitSnap = { x: px, y: py, g: { x: GS[gi].x, y: GS[gi].y, a: GS[gi].a }, C: who >= 100 ? null : { ox: CONES[gi].ox, oy: CONES[gi].oy, pts: CONES[gi].pts.map(p => [p[0], p[1]]) } }; cardO = failCard(); placeCard(GS[gi]); /* 두 번째로 말하는 경비원: 카드에 가리지 않는 사람 */ sayI = kind === 'light' ? GS.findIndex((s, i) => i !== gi && Math.hypot(s.x - GS[gi].x, s.y - GS[gi].y) > 150 && !(s.x + MX > CARD.x - 52 && s.x + MX < CARD.x + cardO.w + 52 && s.y + MY > CARD.y - 4 && s.y + MY - 76 < CARD.y + cardO.h)) : -1;
      if (kind === 'bump') { /* 튕겨 나는 자리: 앞뒤로 겹쳐 부딪혀도 두 사람이 다 보이게 옆으로 22px 넘게 벌림 */ const gs = GS[gi], ax = px - gs.x, aa = Math.atan2(py - gs.y, ax); bumpO = [Math.cos(aa) * 9, Math.sin(aa) * 6]; if (Math.abs(ax + bumpO[0]) < 22) bumpO[0] = (ax > 0 ? 22 : -22) - ax; }
      flashR = 1; shake = .35; play('found'); FXL.clear();
      { const X = MX + px, Y = MY + py - 14; if (kind === 'light') { FXL.ring(X, Y, 60, 'gold', 7, .5); FXL.burst(X, Y, RM ? 6 : 18, { c: ['gold', 'white'], sp: 190, g: 60, life: .5 }); } else { const bx = MX + (px + GS[gi].x) / 2, by = MY + (py + GS[gi].y) / 2 - 18; FXL.ring(bx, by, 54, 'white', 8, .4); FXL.ring(bx, by, 84, 'red', 5, .55); FXL.burst(bx, by, RM ? 6 : 20, { k: 'star', c: ['white', 'orange', 'red'], sp: 170, g: 120, life: .8, s: 7 }); FXL.pop('쿵!', bx, by - 34, '#ffb09a', 30, { life: .55, rise: 10 }); tone(74, .22, 'sine', .14); tone(150, .08, 'square', .05); } }
      c.after(420, () => play('fail'));
      if (kind === 'light') c.after(300, () => { GD.forEach((o, i) => { if (i !== gi) { o.alarm = 1; o.alT = ET; } }); play('torch'); tone(2000, .02, 'square', .014, .12); });
      lastWhy = who >= 100 ? '“어이쿠, 거기 누구요!”\n경비원과 정면으로 부딪혔습니다.' : '“거기 누구요!”\n경비원의 손전등에 딱 걸렸습니다.';
      c.after(2600, () => { if (!c.over) c.fail(who >= 100 ? '“어이쿠, 거기 누구요!”\n경비원과 정면으로 부딪혔습니다.' : '“거기 누구요!”\n경비원의 손전등에 딱 걸렸습니다.'); });
    };
    /* 시간 초과: 비상구가 잠기고 천장등이 켜짐(공통 시간 초과 직전에 잡음. 성공 판정이 먼저) */
    const tooLate = () => {
      if (ended) return; ended = true; result = 'fail'; kind = 'late'; endT = 0; setState('TIMEOUT'); c.pause(true); finT0 = performance.now(); ET = 0; finI = 0; root.classList.add('sl-fin'); ROUTE.push([px, py]); FXL.clear(); cardO = failCard(); placeCard(null); { let b = -1, bd = 1e9; GS.forEach((s, i) => { if (underCard(s.x, s.y)) return; const d = Math.hypot(s.x - IN[0] * TS, s.y - IN[1] * TS); if (d < bd) { bd = d; b = i; } }); if (GD[b]) GD[b].key = 1; }
      lastWhy = `시간 안에 비상구에 닿지 못했습니다.\n비상구까지 ${distM()}m 남기고 문이 잠겼습니다.`; for (let i = 0; i < 3; i++) tone(1240, .07, 'square', .03, i * .11);
      c.after(2600, () => { if (!c.over) c.fail(lastWhy); });
    };
    const OUTT = .85;
    const escape = () => {
      if (ended) return; ended = true; result = 'win'; endT = 0; setState('ESCAPING'); c.pause(true); play('door'); door = 'OPENING'; doorT = 0; doorSeen.add('OPENING'); finT0 = performance.now(); ET = 0; finI = 0; root.classList.add('sl-fin'); ROUTE.push([IN[0] * TS + 12, IN[1] * TS + 12]); FXL.clear(); cardO = winCard();
      FXL.ring(EXX, EXY, 70, 'green', 7, .55); FXL.burst(EXX, EXY, RM ? 6 : 20, { k: 'glow', c: ['green', 'white'], sp: 150, g: -20, life: .7, s: 6 });
      c.after(300, () => { door = 'OPEN'; doorSeen.add('OPEN'); play('relief'); });
      c.after(420, () => { door = 'ENTER'; doorSeen.add('ENTER'); play('pass'); });
      c.after(850, () => { door = 'SUCCESS'; doorSeen.add('SUCCESS'); setState('SUCCESS'); flashG = 1; play('success'); FXL.clear(); FXL.ring(252, 410, 130, 'green', 9, .6); if (!RM) { FXL.confetti(300, 120, 26, 420, 120); FXL.confetti(640, 70, 22, 420, 90); FXL.firework(560, 60, MD.c === 'pink' ? 'pink' : 'blue'); } });
      c.after(1450, () => { if (!RM) { FXL.firework(780, 74, 'green'); FXL.confetti(200, 90, 14, 260, 60); } tone(1046, .1, 'triangle', .03); });
      c.after(1950, () => { door = 'CLOSING'; doorSeen.add('CLOSING'); play('done'); if (!RM) FXL.firework(400, 74, 'violet'); });
      c.after(2850, () => { if (!c.over) c.win(); });
    };


    /* ---------- 한 걸음(1/60초 이하) ---------- */
    const SPD = D.PSPEED;
    const stepSim = dt => {
      tG += dt;
      /* 이동 방향 */
      let dx = 0, dy = 0;
      if (key.ArrowRight || key.KeyD) dx += 1; if (key.ArrowLeft || key.KeyA) dx -= 1; if (key.ArrowDown || key.KeyS) dy += 1; if (key.ArrowUp || key.KeyW) dy -= 1;
      if (!dx && !dy && (padX || padY)) { dx = padX; dy = padY; }
      if (!dx && !dy && down) { const ex = mx - px, ey = my - (py - 10), d = Math.hypot(ex, ey); if (d > 5) { dx = ex / d; dy = ey / d; } }
      if (auto && auto.ok && !dx && !dy) { autoOn = true; const k = Math.min(auto.path.length - 1, Math.floor(tG / D.DT) + 1), tx = auto.path[k][0], ty = auto.path[k][1], ex = tx - px, ey = ty - py, d = Math.hypot(ex, ey); if (k === auto.path.length - 1) { const bx = (exitBox[0] + exitBox[2]) / 2, by = (exitBox[1] + exitBox[3]) / 2; const fx = bx - px, fy = by - py, fd = Math.hypot(fx, fy); if (fd > 1) { dx = fx / fd; dy = fy / fd; } } else if (d > .01) { const sp = Math.min(1, d / (SPD * dt)); dx = ex / d * sp; dy = ey / d * sp; } }
      const n = Math.hypot(dx, dy); moving = n > .01;
      if (moving) {
        const k = Math.min(1, n), ux = dx / n * k, uy = dy / n * k;
        const nx = px + ux * SPD * dt, ny = py + uy * SPD * dt;
        if (!D.boxHit(G, nx, py)) px = nx; if (!D.boxHit(G, px, ny)) py = ny;
        pdir = Math.abs(ux) > Math.abs(uy) * 1.05 ? (ux > 0 ? 'R' : 'L') : (uy > 0 ? 'F' : 'B');
        diag = Math.abs(ux) > .3 && Math.abs(uy) > .3 ? (uy > 0 ? 'F' : 'B') + (ux > 0 ? 'R' : 'L') : '';
        walkT += dt; idleT = 0; stepAcc += dt;
      } else { idleT += dt; diag = ''; }
      /* 경비원 · 빛 */
      GS = guardNow(tG); CONES = GS.map(s => D.cone(G, s, PZ.half, PZ.L));
      const who = check(); if (who >= 0) { caught(who); return; }
      if (px >= exitBox[0] && px <= exitBox[2] && py >= exitBox[1] && py <= exitBox[3]) escape();
    };

    /* ---------- 그리기 도우미 ---------- */
    const sprite = (f, x, y, sc = 1, alpha = 1) => { if (!f) return; const w = 24 * sc, hh = 36 * sc; g.globalAlpha = alpha; g.imageSmoothingEnabled = false; g.drawImage(f, Math.round(x - w / 2), Math.round(y - hh + 2), w, hh); g.imageSmoothingEnabled = true; g.globalAlpha = 1; };
    const fallbackBody = (x, y, col) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 8, 3, 0, 0, 7); g.fill(); g.fillStyle = col; g.fillRect(x - 6, y - 24, 12, 22); g.fillStyle = '#f2d2b6'; g.fillRect(x - 5, y - 32, 10, 9); };
    const shadow = (x, y, w = 9) => { const k = w / 9; g.drawImage(SHAD, x - 40 * k, y - 14 * k, 80 * k, 60 * k); };
    const dirOf = a => { const c2 = Math.cos(a), s = Math.sin(a); return Math.abs(c2) >= Math.abs(s) * .9 ? (c2 > 0 ? 'R' : 'L') : (s > 0 ? 'F' : 'B'); };
    const SUBS = ['idle', 'wait', 'radio', 'check', 'scratch', 'yawn', 'talk'];
    /* 혼잣말: 멈춰 섰을 때만, 지금 하는 동작 이야기만(다음에 갈 곳은 말하지 않음) */
    const SAY = { idle: ['♪ 흠흠~', '♬ 랄라~'], wait: ['조용하군', '하나, 둘…'], radio: ['치직… 이상 무', '여기 이상 없음'], check: ['순찰 일지…', '볼펜이 어디…'], scratch: ['으음…', '긁적긁적'], yawn: ['하암…', '졸리다…'], talk: ['커피 마렵네', '무릎이 시려'] };
    const NOTES = [];

    const drawGuard = (q, s, sx, sy, alpha) => {
      const gd = q.gd, big = D.GUARDS[gd.design].id === 'big', sc = big ? 1.14 : 1, t = tG, aT = ET - (q.alT || 0);
      let dir = dirOf(s.a), pose = 'idle', walkF = -1, tt = 0, expr = 'normal', name;
      if (q.alarm) { dir = dirOf(Math.atan2(py - s.y, px - s.x)); if (aT > .5 && kind === 'light') { pose = 'found'; tt = Math.min(11, 3 + Math.floor((aT - .5) * 10)); name = 'point'; } else { pose = 'surprised'; expr = 'surprised'; name = 'detect_' + dir; } }
      else if (kind === 'late') { dir = 'F'; pose = 'wait'; name = 'wait'; }
      else if (s.seg === 'move') { dir = dirOf(s.h); walkF = Math.floor(q.walkT * 9) % 8 & ~1; pose = 'walk'; name = s.st === 'PATROL_RESUME' ? 'resume' : 'walk_' + dir; }
      else if (s.seg === 'turn') { dir = dirOf(s.h); name = 'turn'; }
      else {
        if (s.st === 'PATROL_SCAN') { pose = 'look'; tt = Math.floor(t * 2.2) % 4; name = gd.rot === 4 || gd.rot === 9 ? 'sweep' : 'scan'; }
        else { const sub = q.sub; name = sub === 'idle' ? 'idle_' + dir : sub; pose = { idle: 'idle', wait: 'wait', radio: 'phone', check: 'doc', scratch: 'wrong', yawn: 'happy', talk: 'talk' }[sub]; tt = Math.floor(t * (pose === 'wrong' ? 10 : 2.2)) % (pose === 'wrong' ? 8 : 4); if (pose === 'talk') tt = Math.floor(t * 5) % 2; if (pose === 'happy') { tt = Math.floor(t * 2) % 4; expr = 'smile'; } }
      }
      if (q.notice > 0 && !q.alarm) name = 'notice';
      gAnim.add(name); if (!q.alarm) gStates.add(s.st);
      const f = q.frame ? q.frame(dir, walkF, pose, tt, expr) : null;
      /* 손전등: 손 → 렌즈 */
      const a = s.a, hx2 = sx + Math.cos(a) * 7, hy = sy - 13 * sc + Math.sin(a) * 3.5, behind = dir === 'B', lit = kind !== 'late';
      shadow(sx, sy, big ? 11 : 9);
      if (behind) A.drawTorch(g, hx2, hy, a, lit, t);
      g.globalAlpha = alpha; if (f) sprite(f, sx, sy, sc); else fallbackBody(sx, sy, '#365577'); g.globalAlpha = 1;
      if (!behind) A.drawTorch(g, hx2, hy, a, lit, t);
      g.fillStyle = '#F2D2B6'; g.fillRect(Math.round(hx2 - 1), Math.round(hy - 1), 2, 2);   // 손
      q.lens = [hx2 + Math.cos(a) * 7, hy + Math.sin(a) * 7];
      if (lit) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', q.lens[0], q.lens[1], 9, .85); g.globalCompositeOperation = 'source-over'; }
      if (q.alarm) { const k = Math.min(1, aT * 6); if (kind === 'light' && q.i !== caughtBy && (q.i !== sayI || ET < .75)) txt('!', sx, sy - 44 * sc - k * 4, 22, A.PAL.danger[1], 'center', '#14151E'); }
      else if (q.notice > 0 && !ended) txt('?', sx, sy - 42 * sc, 14, '#dfe8ff', 'center', '#14151E');
    };
    /* 말풍선은 모든 가구 위에, 주인공이 가까우면 흐리게 */
    const guardTalk = (sx0, sy0) => { GD.forEach((q, i) => { const s = GS[i], X = sx0 + s.x, Y = sy0 + s.y - 38; if (ended) { const sd0 = px > s.x ? -1 : 1, fit = t => { /* 카드 · 화면 끝에 걸리지 않는 쪽으로 말꼬리를 옮김 */ const low = cardO && Y >= CARD.y && Y - 46 <= CARD.y + cardO.h; for (const v of [sd0, 0, -sd0]) { const k = bubOf(t, 'big', v), x0 = X - k.tl; if (x0 >= 3 && x0 + k.w <= W - 3 && (!low || x0 + k.w < CARD.x - 2 || x0 > CARD.x + cardO.w - 6)) return v; } return sd0; }, sd = fit(kind === 'bump' ? '어이쿠!' : '거기 누구요!'); if (kind === 'light' && i === caughtBy) bubble('거기 누구요!', X, Y - 2, cl1(ET * 9), 'big', sd); else if (kind === 'light' && ET > .75 && i === sayI) bubble('누구 있어요?', X, Y - 8, cl1((ET - .75) * 6)); else if (kind === 'bump' && i === caughtBy - 100) bubble('어이쿠!', X, Y - 2, cl1((ET - .58) * 9), 'big', sd); else if (kind === 'late' && q.key && ET > .55) bubble('문 잠급니다~', X, Y, cl1((ET - .55) * 6)); return; }
        if (s.seg !== 'wait' || s.st === 'PATROL_SCAN' || q.notice > 0) { q.sayT = 0; return; } q.sayT = (q.sayT || 0) + FDT; if (q.sayT > 1.7 || q.sayT < .12) return; const L = SAY[q.sub] || SAY.wait, near = Math.abs(px - s.x) < 60 && py < s.y + 6 && py > s.y - 78; bubble(L[(Math.floor(s.x) + i) % 2], X, Y, Math.min(1, (q.sayT - .12) * 8, (1.7 - q.sayT) * 5) * (near ? .22 : .94)); }); };
    const drawPlayer = (sx, sy, alpha) => {
      let pose = 'idle', walkF = -1, tt = 0, expr = 'normal', dir = pdir, name;
      const ld = LDV, rem = (c.limit - c.elapsed()) / 1000;
      if (result === 'fail') { const gs = GS[caughtBy >= 100 ? caughtBy - 100 : caughtBy]; if (gs) dir = dirOf(Math.atan2(gs.y - py, gs.x - px)); else dir = 'F'; if (kind === 'bump') { const k = RM ? 1 : Math.min(1, ET * 5); sx += Math.round(bumpO[0] * k); sy += Math.round(bumpO[1] * k - Math.sin(k * Math.PI) * 8); } pose = 'surprised'; expr = 'surprised'; tt = Math.floor(ET * 6) % 2; name = 'caught_' + dir; }
      else if (result === 'win') { if (door === 'ENTER') { dir = exitTop ? 'B' : 'R'; pose = 'walk'; walkF = Math.floor(ET * 10) % 8; expr = 'smile'; name = 'enter_door'; } else if (door === 'OPENING') { pose = 'found'; dir = 'F'; tt = Math.min(11, Math.floor(ET * 26)); name = 'success_jump'; } else { pose = 'happy'; expr = 'smile'; tt = Math.floor(ET * 6) % 4; dir = 'F'; name = 'relief'; } }
      else if (moving) { pose = 'walk'; walkF = Math.floor(walkT * 10) % 8; if (door === 'APPROACH') { expr = 'smile'; name = 'exit_smile_walk'; } else if (rem <= 5) { expr = 'surprised'; name = 'time_panic'; } else if (diag) name = 'diag_' + diag; else name = 'walk_' + dir; if (diag) dir = diag[1]; }
      else if (ld < 30) { name = 'hold_breath'; }
      else if (idleT > 2.5) { pose = 'look'; tt = Math.floor(idleT * 1.6) % 4; dir = ['L', 'F', 'R', 'F'][tt]; name = 'look_around'; }
      else name = 'idle_' + dir;
      if (!ended && moving && ld < 30) pAnim.add('nervous');
      pAnim.add(name);
      if (alpha >= 1) shadow(sx, sy);
      if (alpha >= 1 && result !== 'win') { g.strokeStyle = `rgba(140,225,255,${.42 + .14 * Math.sin(tG * 4)})`; g.lineWidth = 1.3; g.beginPath(); g.ellipse(sx, sy, 11, 4.2, 0, 0, 7); g.stroke(); }
      const f = pFrame ? pFrame(dir, walkF, pose, tt, expr) : null;
      if (f) sprite(f, sx, sy, 1, alpha); else fallbackBody(sx, sy, '#2A2D3A');
    };
    /* 주인공 머리 위: 이름표 · 땀방울 · 심장(가구에 가려지지 않게 맨 위에) */
    const playerTop = (sx, sy) => {
      if (tG < 3 && !ended) { const k = Math.min(1, (3 - tG) * 2), b = tG < .5 && !RM ? Math.abs(Math.sin(tG * 9)) * 5 : 0; g.globalAlpha = k; g.drawImage(METAG, sx - METAG.width / 4, sy - 62 - b, METAG.width / 2, METAG.height / 2); g.globalAlpha = 1; }
      if (ended && result === 'win') return; const k = ended ? 1 : cl1(1 - (LDV - 14) / 46); if (k <= .02 || kind === 'late') return;
      for (let i = 0; i < (k > .5 ? 3 : 2); i++) { const u = (tG * 1.5 + (ended ? ET * 1.6 : 0) + i * .37) % 1, sd = i % 2 ? 1 : -1; g.globalAlpha = k * (1 - u); g.drawImage(SWEAT, sx + sd * (8 + u * 7) - 3, sy - 36 + u * u * 20 - 4, 6, 8.2); } g.globalAlpha = 1;
      if (!ended) { const z = (.8 + .45 * beat) * (.75 + .25 * k); g.globalAlpha = cl1(k * 1.5); g.drawImage(HEARTC, sx + 15 - 9 * z, sy - 40 - 8 * z, 18 * z, 17 * z); g.globalAlpha = 1; }
    };
    const METAG = (() => { const [k, q] = mk(74, 26); TF(q, 12, 900); const w = Math.ceil(q.measureText(CHAR_NAME).width) + 14; k.width = (w + 4) * 2; q.scale(2, 2); q.beginPath(); q.roundRect(2, 1.5, w, 17, 6); q.moveTo(w / 2 - 3, 18); q.lineTo(w / 2 + 2, 24); q.lineTo(w / 2 + 7, 18); q.fillStyle = '#bdf0ff'; q.strokeStyle = '#123a5c'; q.lineWidth = 1.6; q.stroke(); q.fill(); TF(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#0f2c4a'; q.fillText(CHAR_NAME, w / 2 + 2, 10.6); return k; })();

    /* ---------- 창밖 날씨 · 번개 ---------- */
    const RAIN = (() => { const [k, q] = mk(5, 26); const gr = q.createLinearGradient(0, 0, 0, 26); gr.addColorStop(0, 'rgba(190,226,240,0)'); gr.addColorStop(1, 'rgba(214,240,250,.8)'); q.strokeStyle = gr; q.lineWidth = 1.3; q.beginPath(); q.moveTo(4.4, 0); q.lineTo(.8, 26); q.stroke(); return k; })(), FLAKE = softV('255,255,255', 8, 8, 1), FLX = Array.from({ length: 120 }, (_, i) => [hsh(i, 1, 41), hsh(i, 2, 41), hsh(i, 3, 41)]);
    let boltAt = 2.4, bolt = null, wT = 0; const boltK = () => bolt ? Math.max(0, Math.exp(-9 * bolt.t), bolt.t > .16 ? .8 * Math.exp(-7 * (bolt.t - .16)) : 0) : 0;
    const weather = out2 => { const R = out2 ? H + 20 : 112, n = out2 ? 120 : MD.id === 'snow' ? 60 : 54; g.save(); if (!out2) { g.beginPath(); g.rect(0, 0, W, 101); g.clip(); }
      if (MD.id === 'storm') { const b = boltK(); if (b > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = b * .3; g.fillStyle = '#8fc6da'; g.fillRect(0, 0, W, out2 ? H : 101); g.globalAlpha = Math.min(1, b * 1.4); const z = out2 ? 2 : 1; g.drawImage(bolt.k, bolt.x, 0, 90 * z, 100 * z); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } for (let i = 0; i < n; i++) { const f = FLX[i], y = (f[1] * R + wT * (420 + f[2] * 160)) % R - 26, z = out2 ? 1.5 : 1; g.drawImage(RAIN, ((f[0] * W - wT * 60) % W + W) % W, y, 5 * z, 26 * z); } }
      else if (MD.id === 'snow') for (let i = 0; i < n; i++) { const f = FLX[i], y = (f[1] * R + wT * (22 + f[2] * 26) * (out2 ? 2 : 1)) % R - 6, s = (2 + f[2] * 3) * (out2 ? 1.8 : 1); g.drawImage(FLAKE, f[0] * W + Math.sin(wT * .9 + i) * 10 - s, y, s * 2, s * 2); }
      else if (!out2) for (let i = 0; i < 12; i++) { const f = FLX[i], a = .5 + .5 * Math.sin(wT * (1.4 + f[2] * 2) + i * 2); FXL.spr(g, 'star', 'white', f[0] * W, f[1] * 44, 2 + a * 3, a * (MD.id === 'dawn' ? .4 : .9)); }
      if (MD.id === 'neon' && !out2) { g.globalCompositeOperation = 'lighter'; for (const n2 of NEON) { const a = RM ? .7 : Math.sin(wT * 2.1 + n2.ph) > -.86 ? .75 + .25 * Math.sin(wT * 3 + n2.ph) : .15; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(n2.k, n2.x, n2.y, n2.w, 60); if (a < .5) { g.globalAlpha = .6; g.fillStyle = '#12061f'; g.fillRect(n2.x + 20, n2.y + 19, n2.w - 40, 22); g.globalAlpha = 1; } } }
      g.restore(); };

    /* ---------- 움직이는 소품(줄마다 나눠 둠 · 번지는 빛은 구운 조각으로) ---------- */
    const ANR = Array.from({ length: D.H }, () => []); for (const a of ART.anims) { envSeen.add(a.k); if (!{ window: 1, blinds: 1, car: 1 }[a.k] && ANR[a.row]) ANR[a.row].push(a); }
    const gl2 = (c0, x, y, r, a) => { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', c0, x, y, r, a); g.globalCompositeOperation = 'source-over'; }, GA = { moon: 'blue', storm: 'ice', snow: 'ice', neon: 'pink', dawn: 'violet' }[MD.id];
    const anim2 = (a, t) => { const x = a.x, y = a.y; switch (a.k) {
      case 'screen': { const k = Math.floor(t * 3 + x) % 5; g.fillStyle = 'rgba(167,233,255,.55)'; for (let i = 0; i < 4; i++) if (i !== k % 4) g.fillRect(x + 1, y + 1 + i, ((i * 3 + k) % 5) + 2, 1); g.fillStyle = '#c8f4ff'; g.fillRect(x + 1, y + 1 + k % 4, ((k % 4 * 3 + k) % 5) + 2, 1); gl2('blue', x + 4, y + 3, 13, .3); break; }
      case 'saver': { const u = (t * .7 + x * .01) % 2; g.fillStyle = '#101A30'; g.fillRect(x, y, 8, 5); g.fillStyle = '#ff9ad0'; g.fillRect(x + Math.round(Math.abs(u - 1) * 5), y + Math.round(Math.abs(((t * .9) % 2) - 1) * 3), 3, 2); gl2('violet', x + 4, y + 3, 12, .24); break; }
      case 'flicker': gl2(GA, x, y, 34, Math.sin(t * 13) * Math.sin(t * 3.7 + x) > .85 ? .08 : .2); break;
      case 'sconce': gl2(GA, x, y + 3, 17 + Math.sin(t * 2 + x) * 1.5, .5); break;
      case 'lamp': gl2(GA, x, y + 3, 13, .5 + .05 * Math.sin(t * 5 + x)); break;
      case 'slides': { const k = Math.floor(t / 2.4) % 3; g.fillStyle = ['#2A4A78', '#2E5A48', '#5A3E7E'][k]; g.fillRect(x, y, 22, 12); g.fillStyle = '#F3F7FF'; g.fillRect(x + 2, y + 2, 12, 1); g.fillStyle = '#7ad8ff'; for (let i = 0; i < 4; i++) { const hh = (i + k) % 4 * 2 + 2; g.fillRect(x + 3 + i * 4, y + 10 - hh, 3, hh); } gl2('blue', x + 11, y + 8, 40, .34); break; }
      case 'reception': g.fillStyle = '#2A4A78'; g.fillRect(x, y, 8, 5); g.fillStyle = '#A7E9FF'; g.fillRect(x + 1, y + 1 + Math.floor(t * 1.5) % 3, 6, 1); gl2('blue', x + 4, y + 3, 16, .34); break;
      case 'vending': gl2(x % 48 < 24 ? 'pink' : 'blue', x + 5, y + 9, 20 + 2 * Math.sin(t * 2.2 + x), .34); break;
      default: A.anim(g, a, t); } };

    /* ---------- 발걸음(먼지 · 작은 소리 물결) ---------- */
    const STEPS = []; const footstep = () => { steps++; const sd = steps % 2 ? 1 : -1; STEPS.push({ x: px + (pdir === 'F' || pdir === 'B' ? sd * 3 : 0), y: py + (pdir === 'L' || pdir === 'R' ? sd * 1.6 : 0), t: 0, d: { L: [1, 0], R: [-1, 0], F: [0, -1], B: [0, 1] }[pdir] }); if (STEPS.length > 10) STEPS.shift(); };
    const drawSteps = (sx0, sy0, dt) => { for (let i = STEPS.length - 1; i >= 0; i--) { const p = STEPS[i]; p.t += dt; if (p.t > .62) { STEPS.splice(i, 1); continue; } const u = p.t / .62, X = sx0 + p.x, Y = sy0 + p.y; g.strokeStyle = `rgba(176,230,255,${(.55 * (1 - u)).toFixed(3)})`; g.lineWidth = 1.3 * (1 - u) + .3; g.beginPath(); g.ellipse(X, Y, 4 + u * 15, 1.8 + u * 6, 0, 0, TAU); g.stroke(); g.globalAlpha = .7 * (1 - u); for (let k = -1; k < 2; k++) { const s = 2.6 + u * 5 + k; g.drawImage(DUST, X + p.d[0] * u * 9 + k * (2 + u * 5) - s, Y + p.d[1] * u * 5 - u * 7 + k * k * 2 - s, s * 2, s * 2); } g.globalAlpha = 1; } };

    /* ---------- 아슬아슬(빛 끝이 가까이 왔다가 멀어질 때) ---------- */
    const NMT = ['휴…', '휴우…!', '아슬아슬!', '간이 콩알만…', '전설의 잠입!'], NMC = ['#dff4ff', '#a8ffd8', '#ffc4e6', '#d8c0ff', '#ffffff'], NMK = ['ice', 'green', 'pink', 'violet', 'white'];
    const SIGH = [], SGC = new Map(), sighOf = (s, col, px0) => { let k = SGC.get(s); if (k) return k; const [, m] = mk(4, 4); TF(m, px0, 900); const w = Math.ceil(m.measureText(s).width) + 14, r = mk(w, px0 + 14), q = r[1]; TF(q, px0, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 5; q.strokeStyle = 'rgba(16,18,48,.95)'; q.strokeText(s, w / 2, px0 / 2 + 7); q.fillStyle = col; q.fillText(s, w / 2, px0 / 2 + 7); k = r[0]; SGC.set(s, k); return k; };
    const drawSigh = dt => { for (let i = SIGH.length - 1; i >= 0; i--) { const p = SIGH[i]; p.t += dt; if (p.t > 1.15) { SIGH.splice(i, 1); continue; } const w = p.k.width / 2, hh = p.k.height / 2, z = p.t < .12 ? .6 + p.t * 4.2 : 1 + .1 * Math.max(0, 1 - (p.t - .12) * 8); g.globalAlpha = Math.min(1, (1.15 - p.t) * 4); g.drawImage(p.k, p.x - w * z / 2, p.y - p.t * p.v - hh * z / 2, w * z, hh * z); } g.globalAlpha = 1; };
    const nearMiss = () => { nearN++; nearChain = tG - nearAt < 7 ? nearChain + 1 : 1; nearBest = Math.max(nearBest, nearChain); nearAt = tG; lampK = 1; const L = Math.min(5, nearChain) - 1, X = MX + px, Y = MY + py - 16; NEARS.push({ i: ROUTE.length - 1, x: px, y: py }); FXL.ring(X, Y, 30 + L * 9, NMK[L], 4 + L, .5); if (L > 1) FXL.ring(X, Y, 48 + L * 12, 'white', 3, .62); for (let i = 0, n = RM ? 4 : 8 + L * 4; i < n; i++) { const a = i / n * TAU + L, v = 70 + L * 26 + Math.random() * 40; FXL.put({ k: 'streak', c: i % 3 ? NMK[L] : 'white', x: X + Math.cos(a) * 20, y: Y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, s: 2.2, life: .45, a: .9 }); } if (L > 1) for (let i = 0, n = RM ? 2 : 3 + L * 2; i < n; i++) { const a = i / n * TAU + Math.random(); FXL.put({ k: 'star', c: NMK[L], x: X + Math.cos(a) * 30, y: Y + Math.sin(a) * 30, vx: Math.cos(a) * (50 + L * 22), vy: Math.sin(a) * (50 + L * 22), g: 30, drag: 1.4, life: .75, s: 5 + L }); } /* 글자는 가까운 경비원의 반대쪽(위 또는 아래)에 */ let gy = 0, gd2 = 1e9; for (const q of GS) { const d = Math.hypot(q.x - px, q.y - py); if (d < gd2) { gd2 = d; gy = q.y; } } const dn = gd2 < 170 && gy < py - 6 && Y + 60 < H - 26; SIGH.length = 0; SIGH.push({ v: dn ? -10 : 16, k: sighOf(NMT[L] + (nearChain > 5 ? ` ×${nearChain}` : ''), NMC[L], 17 + L * 2), x: Math.max(80, Math.min(W - 80, X)), y: dn ? Y + 52 : Y - (tG < 3.2 ? 62 : 40), t: 0 }); play('relief'); [0, 1, 2].slice(0, 1 + (L >> 1)).forEach(i => tone(560 + L * 70 + i * 140, .07, 'triangle', .022, i * .06)); };

    /* ---------- 한 프레임 ---------- */
    let fc = 0, lastFr = 0, FDT = 0, LDV = 999, beatP = 0, beat = 0, tenseK = 0, lampK = 0, nearK = 0; const frT = [];
    const render = dt => {
      fc++; FDT = dt; wT += dt; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.setTransform(2, 0, 0, 2, 0, 0);
      if (MD.id === 'storm' && !RM) { if (bolt) { bolt.t += dt; if (bolt.t > .9) bolt = null; } else if ((boltAt -= dt) <= 0) { boltAt = 4.5 + Math.random() * 4; bolt = { t: 0, x: 230 + Math.random() * 420, k: BOLT[Math.random() * 2 | 0] }; noise(1.5, 'lowpass', 190, .05, .7, .5, 60); } }
      FXL.step(dt);
      if (result === 'win' && ET >= OUTT) { drawOutside(ET - OUTT); if (flashG > .3) { g.globalAlpha = (flashG - .3) * (RM ? .3 : 1.1); g.fillStyle = '#eafff2'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } return; }
      const shk = RM ? 0 : shake, sx0 = MX + (shk > 0 ? Math.round((Math.random() - .5) * 18 * shk) : 0), sy0 = MY + (shk > 0 ? Math.round((Math.random() - .5) * 12 * shk) : 0), late = kind === 'late' ? cl1((ET - .25) * 2.6) : 0;
      g.drawImage(bgC, sx0 - MX - 8, sy0 - MY - 8, W + 16, H + 16); layers.add('ambient'); weather(0);
      if (late > 0) { g.globalAlpha = late * (ET < .55 && Math.floor(ET * 22) % 2 && !RM ? .5 : 1); g.drawImage(OFFI, sx0, sy0, PW, PH); g.globalAlpha = 1; }
      else { g.globalCompositeOperation = 'lighter'; if (SHAFT.length > 1) SHAFT.forEach((s, i) => { g.globalAlpha = .28 + (RM ? 0 : .26 * Math.sin(wT * 1.7 + i * Math.PI)); g.drawImage(s, sx0, sy0, PW, 190); }); else if (WINS.length) { g.globalAlpha = .1 + .07 * Math.sin(wT * .8); g.drawImage(SHAFT[0], sx0, sy0, PW, 190); }
        /* 번개: 방 전체를 똑같이 살짝만 밝힘(사람 · 손전등은 늘 그대로 보임) */ const b = MD.id === 'storm' ? boltK() : 0; if (b > .02) { g.globalAlpha = b * .2; g.fillStyle = '#9fd4e6'; g.fillRect(sx0 + TS, sy0 + TS, PW - TS * 2, PH - TS * 2); if (WINS.length) { g.globalAlpha = b * .55; g.drawImage(SHAFT[0], sx0, sy0, PW, 190); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      /* 비상구 초록 숨 */ if (kind !== 'late') { const nk = door === 'APPROACH' ? 1 : 0; nearK += (nk - nearK) * Math.min(1, dt * 4); const br = .5 + .5 * Math.sin(wT * (2 + nearK * 1.4)); gl2('green', EXX + sx0 - MX, EXY + sy0 - MY, 34 + 16 * br + 26 * nearK, .26 + .16 * br + .3 * nearK * (.4 + .6 * br)); }
      /* 손전등 빛(바닥) */
      const showC = kind !== 'late' && !(kind === 'light' && ET > .34);
      if (showC) { g.save(); g.translate(sx0, sy0); CONES.forEach((C, i) => { const q = GD[i]; drawBeam(C, 1, !!q.alarm, q.lens ? [q.lens[0] - sx0, q.lens[1] - sy0] : null); }); g.restore(); } layers.add('torch');
      drawSteps(sx0, sy0, dt);
      /* 줄마다: 벽 · 가구 → 움직이는 것 → 문 → 사람 */
      const ents = GD.map((q, i) => ({ y: GS[i].y, q, s: GS[i] }));
      const pEnt = { y: py, me: true }; if (!(result === 'win' && door === 'CLOSING')) ents.push(pEnt);
      ents.sort((a, b) => a.y - b.y);
      let ei = 0;
      for (let row = 0; row < D.H; row++) {
        drawRow(row, sx0, sy0 + row * TS - TOP);
        if (ANR[row].length) { g.save(); g.translate(sx0, sy0 - TOP); for (const a of ANR[row]) anim2(a, tG); g.restore(); }
        if (row === EX[1]) { drawDoorFx(sx0, sy0, doorOpen, exitTop ? 0 : 2); envSeen.add('exit_sign'); envSeen.add('exit_glow'); }
        if (row === 0 && hasClock && !ended) { clockAt -= dt; if (clockAt <= 0) { clockAt = 1; tone(2400, .01, 'square', .004); ambSeen.add('clock'); } }
        while (ei < ents.length && Math.floor(ents[ei].y / TS) <= row) { const e = ents[ei++]; if (e.me) { if (!(result === 'win' && (door === 'SUCCESS' || !exitTop))) drawPlayer(sx0 + px, sy0 + py, result === 'win' ? Math.max(0, 1 - enterK) : 1); } else drawGuard(e.q, e.s, sx0 + e.s.x, sy0 + e.s.y, 1); }
      }
      while (ei < ents.length) { const e = ents[ei++]; if (e.me) drawPlayer(sx0 + px, sy0 + py, 1); else drawGuard(e.q, e.s, sx0 + e.s.x, sy0 + e.s.y, 1); }
      if (!exitTop) { drawDoorFx(sx0, sy0, doorOpen, 1); if (result === 'win' && door !== 'SUCCESS') drawPlayer(sx0 + px, sy0 + py, Math.max(0, 1 - enterK)); }
      layers.add('lamp').add('desk_lamp').add('screen').add('window').add('shadow');
      /* 가구 위로 넘어가는 빛(약하게) — 판정 모양 그대로 */
      if (showC) { g.save(); g.translate(sx0, sy0); CONES.forEach((C, i) => drawBeam(C, .24, !!GD[i].alarm, null)); drawMotes(); g.restore(); }
      /* 가려진 주인공 윤곽(반투명) */
      if (!ended || result === 'fail') drawPlayer(sx0 + px, sy0 + py, .28);
      if (late > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = late * .16; g.fillStyle = '#a8bce8'; g.fillRect(sx0, sy0, PW, PH); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      /* 걸린 순간: 어두워지고 손전등이 모두 주인공을 비춤 */
      if (kind === 'light' && ET > .3) { const k = cl1((ET - .3) * 5); g.globalAlpha = k; g.drawImage(vigC, 0, 0, W, H); const X = sx0 + px, Y = sy0 + py - 12; g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; g.drawImage(SPOTL, X - 62, Y - 24, 124, 72); GD.forEach((q, i) => { if (!q.alarm || !q.lens) return; const dx = X - q.lens[0], dy = Y - q.lens[1], d = Math.hypot(dx, dy); g.save(); g.translate(q.lens[0], q.lens[1]); g.rotate(Math.atan2(dy, dx)); g.globalAlpha = cl1((ET - q.alT) * 5) * (i === caughtBy ? .9 : .6); g.drawImage(BEAML, 0, -36 * Math.min(1, d / 200 + .35), d + 12, 72 * Math.min(1, d / 200 + .35)); g.restore(); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; GD.forEach((q, i) => drawGuard(q, GS[i], sx0 + GS[i].x, sy0 + GS[i].y, 1)); drawPlayer(X, sy0 + py, 1); }
      if (kind === 'bump') { const s = GS[caughtBy - 100]; if (s && !RM) for (let i = 0; i < 6; i++) { const w = i < 3 ? [s.x, s.y] : [px + bumpO[0], py + bumpO[1]], a = ET * 5 + i * 2.1; FXL.spr(g, 'star', i % 2 ? 'orange' : 'white', sx0 + w[0] + Math.cos(a) * 13, sy0 + w[1] - 38 + Math.sin(a) * 4, 5, cl1(ET * 4) * .95); } }
      /* 비상구 표지 */
      { const near = door !== 'IDLE', br = .5 + .5 * Math.sin(wT * (near ? 4 : 2.2)); if (kind !== 'late') gl2('green', SGX, SGY, 38 + br * 8, .5 + br * .25); g.drawImage(SIGN[near ? 1 : 0], SGX - 37, SGY - 12.5, 74, 26); if (lockK > .6) { g.globalAlpha = cl1((lockK - .6) * 4); g.drawImage(LOCKT, SGX - 37, SGY - 12.5, 74, 26); g.globalAlpha = 1; } } layers.add('exit');
      guardTalk(sx0, sy0); if (door !== 'ENTER') playerTop(sx0 + px + (kind === 'bump' ? Math.round(bumpO[0]) : 0), sy0 + py);
      /* 위험: 빛이 가까우면 가장자리가 두근두근 어두워지고 붉어짐 */
      if (!ended || result === 'fail') { FXL.edge(g, '4,4,20', tenseK * (.4 + .26 * beat)); FXL.edge(g, '232,52,60', Math.max(dangerK * (.28 + .3 * beat), flashR * .6)); }
      FXL.draw(g); if (kind) { popCard(cardO, CARD.x, CARD.y, CARD.t, v => { const X = cardO.tx, Y = cardO.ty, s = cardO.s, u1 = RM ? 1 : ez(v / .7), p = drawRoute(X, Y, s, u1, kind === 'late' ? '#4a68d8' : '#2f62d8'); if (u1 > .97) { if (kind === 'late') { g.setLineDash([4, 4]); g.lineDashOffset = -ET * 16; g.strokeStyle = '#e0483a'; g.lineWidth = 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(X + (IN[0] + .5) * s, Y + (IN[1] + .5) * s); g.stroke(); g.setLineDash([]); dot(p[0], p[1], 5, '#4a68d8', '#fff'); } else { const S = hitSnap; if (S.C) { g.beginPath(); g.moveTo(X + S.C.ox / TS * s, Y + S.C.oy / TS * s); for (const q of S.C.pts) g.lineTo(X + q[0] / TS * s, Y + q[1] / TS * s); g.closePath(); g.fillStyle = 'rgba(255,206,70,.6)'; g.fill(); g.strokeStyle = '#d89a10'; g.lineWidth = 1.2; g.stroke(); } dot(X + S.g.x / TS * s, Y + S.g.y / TS * s, 5, '#2a6fd0', '#fff'); const z = 5.5 + (RM ? 0 : Math.max(0, 1 - (v - .7) * 3) * 6), x2 = X + S.x / TS * s, y2 = Y + S.y / TS * s; g.lineCap = 'round'; for (const [w, col] of [[5.5, '#fff'], [3, '#e02a22']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x2 - z, y2 - z); g.lineTo(x2 + z, y2 + z); g.moveTo(x2 + z, y2 - z); g.lineTo(x2 - z, y2 + z); g.stroke(); } } } }); }
      if (!kind) { hud(dt); drawSigh(dt); } else timeChip(); FXL.drawPop(g);
      if (result === 'win') { const k = cl1((ET - .55) / .3); if (k > 0) { g.globalAlpha = k * k * (RM ? .5 : 1); g.fillStyle = '#eafff2'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; } }
      if (kind && ET < .12 && !RM) { g.globalAlpha = (1 - ET / .12) * .5; g.fillStyle = kind === 'late' ? '#dfe8ff' : '#fff2cc'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    };
    const LOCKT = (() => { const [k, q] = mk(74, 26); rnr(q, 2, 1.5, 70, 21, 5, vg(q, 2, 23, ['#e85a4e', '#a01e20']), '#ffd0c8', 1.6); TF(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText('잠김', 37, 12.6); return k; })();

    /* ---------- 계기판: 시작 3초 뒤 안내 띠가 작은 거리 칸으로 접힘(같은 안내는 무대 위 글줄에 그대로 있음) ---------- */
    const panel = (w, hh, line) => { const [k, q] = mk(w + 4, hh + 6); rnr(q, 2, 4.5, w, hh, 10, 'rgba(0,0,0,.4)'); rnr(q, 2, 2, w, hh, 10, vg(q, 2, hh, ['rgba(40,50,96,.95)', 'rgba(14,18,44,.95)']), line || 'rgba(190,206,255,.5)', 1.6); rc(q, 9, 4, w - 14, 1, 'rgba(255,255,255,.25)'); return [k, q]; };
    const NAMEP = (() => { const s1 = DEF.name, s2 = `${MD.name} · 경비원 ${GD.length}명 · ${D.DIFF[diff].name}`, [, m] = mk(4, 4); TF(m, 15, 900); let w = m.measureText(s1).width; TF(m, 12, 700); w = Math.ceil(Math.max(w, m.measureText(s2).width)) + 24; const [k, q] = panel(w, 44); q.textBaseline = 'middle'; TF(q, 15, 900); q.fillStyle = '#ffe9b0'; q.fillText(s1, 14, 17); TF(q, 12, 700); q.fillStyle = '#dbe4ff'; q.fillText(s2, 14, 35.5); return { k, w: w + 4 }; })();
    const BANW = 440, BANP = (() => { const [k, q] = mk(BANW + 4, 50); rnr(q, 2, 5, BANW, 43, 12, 'rgba(0,0,0,.4)'); rnr(q, 2, 2, BANW, 43, 12, vg(q, 2, 45, ['#ffe9a8', '#f8c451', '#dc9a34']), '#7a4c12', 2); rc(q, 12, 4.4, BANW - 20, 1.3, 'rgba(255,255,255,.7)'); q.textAlign = 'center'; q.textBaseline = 'middle'; TF(q, 18, 900); q.fillStyle = '#2a1a08'; q.fillText('손전등 불빛을 피해 비상구까지!', BANW / 2 + 2, 17.5); TF(q, 12, 800); q.fillStyle = '#4e3410'; q.fillText('방향키로 이동 · 가려는 곳을 누르고 있어도 돼요', BANW / 2 + 2, 35.5); return k; })();
    const GOP = (() => { const [k, q] = panel(236, 36, 'rgba(120,255,180,.55)'); rnr(q, 9, 8, 24, 24, 6, '#0f9a56', '#a8ffd0', 1.2); manIcon(q, 21, 20, 1.45, '#fff'); TF(q, 12.5, 800); q.textBaseline = 'middle'; q.fillStyle = '#e8fff2'; q.fillText(`비상구 ${exitWord}`, 41, 14.5); rnr(q, 41, 23.5, 186, 8, 4, 'rgba(0,0,0,.5)', 'rgba(255,255,255,.2)', 1); return k; })(), TIMP = panel(116, 58)[0], LAMPN = 5;
    const DIST0 = Math.hypot(PZ.start[0] - (IN[0] * TS + 12), PZ.start[1] - (IN[1] * TS + 12)); let barK = 0, padDim = 0;
    const timeChip = () => { const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), v = kind === 'late' ? 0 : Math.ceil(rem), col = v <= 5 ? '#ff7a68' : v <= 10 ? '#ffb45a' : '#f3f6ff', X = W - 128, pu = !kind && v <= 5 && !RM ? Math.max(0, 1 - (Math.ceil(rem) - rem) * 4) : 0; g.drawImage(TIMP, X, 6, 120, 64); g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(X + 20, 24, 8, 0, 7); g.moveTo(X + 20, 24); const a = -Math.PI / 2 + (1 - rem * 1000 / c.limit) * TAU; g.lineTo(X + 20 + Math.cos(a) * 6, 24 + Math.sin(a) * 6); g.stroke(); TF(g, 22 + pu * 4, 900); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(String(v), X + 36, 25); const w = g.measureText(String(v)).width; TF(g, 12, 700); g.fillStyle = '#c6d0f4'; g.fillText('초', X + 39 + w, 28);
      const on = Math.min(LAMPN, nearN); for (let i = 0; i < LAMPN; i++) { const L = i < on, z = L && i === on - 1 ? 1 + lampK * .7 : 1, x = X + 65 + i * 11.5, y = 51; g.globalAlpha = L ? 1 : .26; g.drawImage(SWEAT, x - 4 * z, y - 5.5 * z, 8 * z, 11 * z); } g.globalAlpha = 1; TF(g, 11.5, 700); g.textAlign = 'left'; g.fillStyle = nearN ? '#c8f0ff' : '#a9b4dc'; g.fillText(nearN > LAMPN ? `아슬 ×${nearN}` : '아슬아슬', X + 10, 51.5); layers.add('hud'); };
    const hud = dt => {
      /* 휴대폰 방향 단추 밑에 주인공이 있으면 단추를 옅게(누르는 자리는 그대로) */ { const v = px < 150 && py > 286 ? 1 : 0; if (v !== padDim) { padDim = v; pad.style.opacity = v ? '.5' : ''; } }
      lampK = Math.max(0, lampK - dt * 3); g.drawImage(NAMEP.k, 8, 6, NAMEP.w, 50); timeChip();
      const f = tG < 3.2 ? 0 : cl1((tG - 3.2) / .5);
      if (f < .5) { const s = 1 - f * .5, bx = Math.max(NAMEP.w + 14, (W - BANW) / 2 - 8); g.save(); g.globalAlpha = 1 - f * 2; g.translate(bx + BANW / 2, 29); g.scale(s, 1 - f * .3); const inn = RM ? 0 : Math.max(0, 1 - tG * 4); g.drawImage(BANP, -BANW / 2 - 2, -25 - inn * 40, BANW + 4, 50); g.restore(); }
      if (f > .5) { const d = distM(), X = (W - 240) / 2, u = cl1(1 - Math.hypot(px - (IN[0] * TS + 12), py - (IN[1] * TS + 12)) / DIST0); barK += (u - barK) * Math.min(1, dt * 6); g.globalAlpha = f * 2 - 1; g.drawImage(GOP, X, 6, 240, 42); const bw = 184 * barK; if (bw > 2) { g.fillStyle = door === 'APPROACH' ? '#8affc0' : '#35d987'; g.beginPath(); g.roundRect(X + 42, 30.5, bw, 6, 3); g.fill(); gl2('green', X + 42 + bw, 33.5, 9, .9); } TF(g, 13, 900); g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillStyle = '#8affc0'; g.fillText(`${d}m`, X + 228, 20.5); g.globalAlpha = 1; } g.textAlign = 'left';
    };


    /* ---------- 주 루프 ---------- */
    setState('PLAYING'); play('start'); c.after(150, () => play('torch'));
    let wasNear = false, exSeen = 0, stepV = 0, routeT = 0;
    c.frame(dt => {
      const now = performance.now(); if (lastFr) frT.push(now - lastFr); lastFr = now; if (frT.length > 600) frT.shift();
      if (result) ET = (now - finT0) / 1000;
      /* 미리 그리기(프레임당 2장) */
      for (let k = 0; k < 2 && PRE.length; k++) { const [who, dr, w, pose, tt, ex] = PRE.shift(); (who === 'p' ? pFrame : GD[who].frame)(dr, w, pose, tt, ex); }
      if (!ended) {
        const n = Math.max(1, Math.ceil(dt * 60 - 1e-6)), sub = dt / n;
        for (let i = 0; i < n && !ended; i++) stepSim(sub);
        if (!ended && c.limit - c.elapsed() <= 60) tooLate();
      }
      if (!ended) {
        /* 경비원 동작 · 소리 */
        GD.forEach((q, i) => { const s = GS[i]; if (s.seg === 'move') q.walkT += dt * (q.gd.k || 1); const segKey = s.seg + Math.round(s.x) + ',' + Math.round(s.y);
          if (segKey !== q.lastSeg) { const prev = q.lastSeg; q.lastSeg = segKey; if (s.seg === 'wait') { q.sub = SUBS[Math.floor(Math.abs(Math.sin(s.x * 12.9 + s.y * 78.2 + q.i * 3.1 + Math.floor(tG / 7))) * 7) % 7]; if (prev) play('gstop'); if (s.st === 'PATROL_SCAN') play('scan'); if (q.sub === 'radio') play('radio'); }
            else if (s.seg === 'turn' && Math.hypot(s.x - px, s.y - py) < 260) play('turn'); }
          const d = Math.hypot(s.x - px, s.y - py), front = Math.abs(D.wrapA(Math.atan2(py - s.y, px - s.x) - s.a)) < 1.2;
          /* '?' 표시만(행동은 그대로 — 추격 · 가속 없음) */
          if (q.notice > 0) q.notice = Math.max(0, q.notice - dt); else if (!ended && d < 70 && front) q.notice = .6;
          if (s.seg === 'move' && Math.floor(q.walkT * 4.5) !== Math.floor((q.walkT - dt * (q.gd.k || 1)) * 4.5)) { const v = Math.max(0, 1 - d / 420); if (v > .05) play('gstep', v); } });
        /* 내 발소리 */
        const rem = (c.limit - c.elapsed()) / 1000;
        if (moving && stepAcc >= (rem <= 10 ? .24 : .32)) { stepAcc = 0; play(rem <= 10 ? 'stepFast' : 'step'); }
        /* 위험 · 긴장 */
        const ld = lightDist(); dangerK += ((ld < 40 ? 1 - ld / 40 : 0) - dangerK) * Math.min(1, dt * 8);
        if (ld < 40) { dangerAt -= dt; if (dangerAt <= 0) { dangerAt = .5; play('danger'); } } else dangerAt = 0;
        if (ld < 90) { tenseAt -= dt; if (tenseAt <= 0) { tenseAt = 1.6; play('tense'); } }
        if (rem <= 10 && Math.ceil(rem) < warnSec) { warnSec = Math.ceil(rem); if (warnSec > 3) play('warn'); }
        /* 무전 잡음(환경음) */
        chatterAt -= dt; if (chatterAt <= 0) { chatterAt = 7 + Math.random() * 6; noise(.12, 'bandpass', 2400, .006, 6); ambSeen.add('radio'); }
        /* 비상구 접근 */
        const near = Math.hypot(px - (exitBox[0] + exitBox[2]) / 2, py - (exitBox[1] + exitBox[3]) / 2) < TS * 3.2;
        if (near && !wasNear) { door = 'APPROACH'; doorSeen.add('APPROACH'); if (!nearSaid) { nearSaid = true; play('near'); } } else if (!near && wasNear && door === 'APPROACH') door = 'IDLE';
        wasNear = near;
        /* 연출용 값: 심장 박동 · 아슬아슬 · 발자국 · 지나온 길(판정과 무관) */
        LDV = ld; tenseK += ((ld < 90 ? 1 - ld / 90 : 0) - tenseK) * Math.min(1, dt * 6); if (near && !exSeen) { exSeen = 1; FXL.ring(EXX, EXY, 64, 'green', 6, .7); FXL.burst(EXX, EXY, RM ? 4 : 14, { k: 'glow', c: ['green', 'white'], sp: 90, g: -40, life: .9, s: 5 }); }
        if (ld < 90) { const k = 1 - ld / 90, b0 = beatP; beatP += dt * (1.2 + 1.7 * k); if (Math.floor(beatP) !== Math.floor(b0)) { tone(60, .08, 'sine', .03 + .05 * k); tone(47, .1, 'sine', .025 + .04 * k, .15); } const f = beatP % 1; beat = Math.max(Math.exp(-9 * f), f > .22 ? .7 * Math.exp(-9 * (f - .22)) : 0); } else beat = 0;
        nearCd -= dt; if (ld < 30) nearArm = 1; else if (nearArm && ld > 46 && nearCd <= 0) { nearArm = 0; nearCd = .7; nearMiss(); }
        if (moving) { stepV += dt; if (stepV > .17) { stepV = 0; footstep(); } } routeT += dt; if (routeT >= .1) { routeT = 0; const l = ROUTE[ROUTE.length - 1]; if (Math.hypot(l[0] - px, l[1] - py) > 3) ROUTE.push([px, py]); }
      } else {
        endT += dt; flashR = Math.max(0, flashR - dt * 1.2); flashG = Math.max(0, flashG - dt * 2.6); shake = Math.max(0, shake - dt); dangerK = Math.max(0, dangerK - dt * 2); tenseK = Math.max(0, tenseK - dt * 2);
        if (result === 'win') { if (door !== 'IDLE') doorOpen = Math.min(1, doorOpen + dt / .28); if (door === 'ENTER') { enterK = Math.min(1, enterK + dt / .42); const tx = exitTop ? (exitBox[0] + exitBox[2]) / 2 : exitBox[2] + 6, ty = exitTop ? exitBox[1] - 8 : (exitBox[1] + exitBox[3]) / 2; px += (tx - px) * Math.min(1, dt * 7); py += (ty - py) * Math.min(1, dt * 7); } }
        if (kind === 'light' || kind === 'bump') for (const q of GD) if (q.alarm) { /* 손전등을 주인공 쪽으로 천천히(0.25초) */ const s = GS[q.i], want = Math.atan2(py - s.y, px - s.x), da = D.wrapA(want - s.a); s.a += da * Math.min(1, dt / .25); CONES[q.i] = D.cone(G, s, PZ.half, PZ.L); }
        if (kind === 'late') { const k0 = lockK; lockK = cl1((ET - .12) / .55); if (k0 < 1 && lockK === 1) { FXL.ring(EXX, EXY, 60, 'red', 7, .5); FXL.flare(EXX, EXY, 60, 'red', .5, .8); tone(96, .16, 'square', .08); noise(.14, 'bandpass', 900, .06, 2); if (!RM) shake = .22; } }
      }
      render(dt);
    });

    /* ---------- 테스트 연결 · 사용 기록 ---------- */
    window.__toegun = window.__toegun || {};
    window.__toegun.stealth = {
      info: () => ({ caughtBy, remain: (c.limit - c.elapsed()) / 1000, map: DEF.id, mi, diff, budget, maxT: PZ.maxT, bestT: PZ.bestT, tries: PZ.tries, fallback: PZ.fallback, genMs, char: CI, charName: CHAR_NAME, exit: EX, exitWord, start: PZ.start, inner: IN, px, py, tG, state, result, door, ended,
        guards: PZ.guards.map((gd, i) => ({ route: gd.ri, pat: gd.pat, patName: D.PATROL[gd.pat], design: D.GUARDS[gd.design].id, rot: gd.rot, rotName: D.ROT[gd.rot], k: +gd.k.toFixed(3), P: +gd.S.P.toFixed(2), st: GS[i] && GS[i].st, x: GS[i] && GS[i].x, y: GS[i] && GS[i].y, a: GS[i] && GS[i].a })),
        cones: CONES.map(C => ({ ox: C.ox, oy: C.oy, a: C.a, half: C.half, pts: C.pts.map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]) })), auto: auto ? { ok: auto.ok, t: auto.t, n: auto.path && auto.path.length, p: auto.path && auto.path.slice(0, 30) } : null, autoOn,
        frames: frT.slice(), mz: { W, H, MX, MY } }),
      hitAt: (x, y) => CONES.some(C => D.hit(C, x, y)),
      teleport: (x, y) => { px = x; py = y; },
      states: () => [...states],
      st: () => ({ st: !ended ? 'play' : result === 'win' ? 'won' : 'fail', t: tG, endT: ET, ready: true, map: mi, mood: MD.id, night: NIGHT, kind, px, py, near: nearN, chain: nearChain, ld: LDV, steps, el: c.elapsed(), limit: c.limit }),
      path: () => { const r = D.solve(PZ, Math.max(PZ.maxT, budget * .9), { path: true }); return r.ok ? r.path : null; }, box: exitBox, nearMiss, D
    };
    c.cleanup(() => { setState('DISPOSED'); });
    c.cleanup(() => {
      const cv2 = window.__stealthCov = window.__stealthCov || { maps: [], patrols: [], rots: [], designs: [], gStates: [], gAnims: [], pAnims: [], env: [], props: [], snd: {}, amb: [], doors: [], layers: [], states: [], chars: [], results: [] };
      const add2 = (arr, it) => { for (const v of it) if (!arr.includes(v)) arr.push(v); };
      add2(cv2.maps, [DEF.id]); add2(cv2.patrols, PZ.guards.map(gd => gd.pat)); add2(cv2.rots, PZ.guards.map(gd => gd.rot)); add2(cv2.designs, PZ.guards.map(gd => D.GUARDS[gd.design].id));
      add2(cv2.gStates, gStates); add2(cv2.gAnims, gAnim); add2(cv2.pAnims, pAnim); add2(cv2.env, envSeen); add2(cv2.props, A.USED); add2(cv2.amb, ambSeen); add2(cv2.doors, doorSeen); add2(cv2.layers, layers); add2(cv2.states, states); add2(cv2.chars, [CI]); cv2.results.push(result || 'timeout');
      for (const k in snd) cv2.snd[k] = (cv2.snd[k] || 0) + snd[k];
      window.__stealthLast = { st: result === 'win' ? 'won' : 'fail', map: mi, mood: MD.id, night: NIGHT, kind, why: lastWhy, t: +(c.elapsed() / 1000).toFixed(2), near: nearN };
      if (window.__toegun && window.__toegun.stealth) delete window.__toegun.stealth;
    });
    const P_ANIMS = [['idle_F', 'F', -1, 'idle', 0, 'normal'], ['idle_B', 'B', -1, 'idle', 0, 'normal'], ['idle_L', 'L', -1, 'idle', 0, 'normal'], ['idle_R', 'R', -1, 'idle', 0, 'normal'],
      ['walk_F', 'F', 2, 'walk', 0, 'normal'], ['walk_B', 'B', 2, 'walk', 0, 'normal'], ['walk_L', 'L', 2, 'walk', 0, 'normal'], ['walk_R', 'R', 2, 'walk', 0, 'normal'],
      ['diag_FL', 'L', 5, 'walk', 0, 'normal'], ['diag_FR', 'R', 5, 'walk', 0, 'normal'], ['diag_BL', 'L', 6, 'walk', 0, 'normal'], ['diag_BR', 'R', 6, 'walk', 0, 'normal'],
      ['look_around', 'L', -1, 'look', 1, 'normal'], ['nervous', 'F', 3, 'walk', 0, 'normal'], ['hold_breath', 'F', -1, 'idle', 2, 'normal'],
      ['caught_F', 'F', -1, 'surprised', 0, 'surprised'], ['caught_B', 'B', -1, 'surprised', 0, 'surprised'], ['caught_L', 'L', -1, 'surprised', 0, 'surprised'], ['caught_R', 'R', -1, 'surprised', 0, 'surprised'],
      ['exit_smile_walk', 'B', 4, 'walk', 0, 'smile'], ['enter_door', 'B', 1, 'walk', 0, 'smile'], ['relief', 'F', -1, 'happy', 1, 'smile'], ['success_jump', 'F', -1, 'found', 5, 'normal'], ['time_panic', 'R', 3, 'walk', 0, 'surprised']];
    const G_ANIMS = [['idle_F', 'F', -1, 'idle', 0, 'normal'], ['idle_B', 'B', -1, 'idle', 0, 'normal'], ['idle_L', 'L', -1, 'idle', 0, 'normal'], ['idle_R', 'R', -1, 'idle', 0, 'normal'],
      ['walk_F', 'F', 2, 'walk', 0, 'normal'], ['walk_B', 'B', 2, 'walk', 0, 'normal'], ['walk_L', 'L', 2, 'walk', 0, 'normal'], ['walk_R', 'R', 2, 'walk', 0, 'normal'],
      ['turn', 'L', -1, 'idle', 0, 'normal'], ['scan', 'F', -1, 'look', 2, 'normal'], ['sweep', 'R', -1, 'look', 3, 'normal'], ['wait', 'F', -1, 'wait', 0, 'normal'], ['radio', 'F', -1, 'phone', 0, 'normal'],
      ['check', 'F', -1, 'doc', 0, 'normal'], ['scratch', 'F', -1, 'wrong', 2, 'normal'], ['yawn', 'F', -1, 'happy', 2, 'smile'], ['talk', 'F', -1, 'talk', 1, 'normal'], ['notice', 'F', -1, 'look', 0, 'normal'], ['resume', 'R', 0, 'walk', 0, 'normal'],
      ['detect_F', 'F', -1, 'surprised', 0, 'surprised'], ['detect_B', 'B', -1, 'surprised', 0, 'surprised'], ['detect_L', 'L', -1, 'surprised', 0, 'surprised'], ['detect_R', 'R', -1, 'surprised', 0, 'surprised'], ['point', 'F', -1, 'found', 6, 'normal']];
    if (T && T.sheet === 'anims' && hasSpot) {
      const sh = document.createElement('canvas'), cols = 12, cw = 56, chh = 66; sh.width = cols * cw; sh.height = 8 * chh + 30 + 9 * 50; const q = sh.getContext('2d'); q.fillStyle = '#1A1D2A'; q.fillRect(0, 0, sh.width, sh.height); q.imageSmoothingEnabled = false;
      q.fillStyle = '#F6BF51'; q.font = 'bold 12px sans-serif'; q.fillText(`주인공(${CHAR_NAME}) 동작 24 · 경비원 동작 24 · 경비원 디자인 8 · 직원 9`, 6, 16);
      const cell = (f, i, row, name, sc = 1) => { const x = (i % cols) * cw, y = 26 + row * chh; q.fillStyle = '#2A2E40'; q.fillRect(x + 1, y + 1, cw - 2, chh - 2); q.drawImage(f, x + cw / 2 - 18 * sc, y + 2, 36 * sc, 54 * sc); q.fillStyle = '#E4E8F4'; q.font = '8px sans-serif'; q.fillText(name, x + 3, y + chh - 4); };
      P_ANIMS.forEach((a, i) => cell(pFrame(a[1], a[2], a[3], a[4], a[5]), i, Math.floor(i / cols), a[0]));
      const gl0 = mkFrames(guardLook(0)); G_ANIMS.forEach((a, i) => cell(gl0(a[1], a[2], a[3], a[4], a[5]), i, 2 + Math.floor(i / cols), a[0]));
      D.GUARDS.forEach((gd, i) => cell(mkFrames(guardLook(i))('F', -1, 'idle', 0, 'normal'), i, 4, gd.name.replace(' 경비원', '')));
      for (let k = 1; k <= 9; k++) { const L = SPOT.spotLook(SPOT.spotStaff(k, 0)); delete L.held; cell(mkFrames(L)('F', -1, 'idle', 0, 'normal'), k - 1, 5, SPOT.SPOT_CHARACTERS[k].name); }
      sh.className = 'sl-sheet'; sh.style.cssText = 'position:absolute;left:0;top:0;z-index:20;width:' + sh.width + 'px'; root.append(sh);
    }
    if (T && T.sheet === 'props') { const sc = A.sheetProps(); sc.className = 'sl-sheet'; sc.style.cssText = 'position:absolute;left:0;top:0;z-index:20;width:' + sc.width + 'px;background:#222'; root.append(sc); }
  } });
