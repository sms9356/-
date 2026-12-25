add({ id: 'wipe', name: '화이트보드 지우기', cmd: '회의 낙서를 싹 지워라 · 빨간 칸은 건드리지 마라', hint: '마우스를 누른 채 문지르기 · “지우지 마시오” 칸을 지우면 실패', boss: '회의실 보드 좀 지우게. 내 메모는 빼고.', time: WIPE_CONFIG.BASE_TIME, lv: 1, icon: '🧽',
  setup(root, c) {
    /* v4.2 remaster: 회의 시안 5종(셔플 백) · 실제 글씨 레이어를 destination-out으로 지움 · 진행률은 남은 글씨 픽셀 기준 · 보호 메모는 별도 레이어와 손상 격자.
       규칙은 그대로: 일반 글씨 97% 이상 지우면 성공, "지우지 마시오" 칸을 문지르면 실패. */
    if (!document.getElementById('wp-css')) document.head.append(h('style', { id: 'wp-css' }, WIPE_CSS));
    /* v12.4: 회의실 분위기 5가지(아침 햇살 · 노을 · 비 오는 밤 · 눈 오는 날 · 형광등 하나만 켜진 야근). 회의 내용 5종과는 따로 무작위 */
    const TST = window.__wipeTest || null; let mi = TST && TST.map != null ? clamp(+TST.map || 0, 0, 4) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === window.__wipeMood) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; window.__wipeMood = mi;
    const RM = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, mathRandom = Math.random;
    if (TST && TST.seed != null) { let sd = (+TST.seed * 7919 + 17) % 2147483647 || 1; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; }   // 시험에서만: 같은 씨앗 → 같은 보드
    const CFG = WIPE_CONFIG, G = WIPE_GEO, M = WIPE_MARK, LW = 852, LH = 548, R = CFG.RES, TW = LW * R, TH = LH * R;
    const design = selectWipeDesign(), dens = CFG.RANDOM_INK_DENSITY ? rand(CFG.INK_DENSITY_MIN, CFG.INK_DENSITY_MAX) : 1, IM = wipeImgs();
    const mk = cls => { const cv = h('canvas', { class: 'wp-cv wp-' + cls, width: TW, height: TH }); return [cv, cv.getContext('2d', cls === 'ink' || cls === 'prot' ? { willReadFrequently: true } : undefined)]; };
    const [bgC, bg] = mk('bg'), [inkC, ink] = mk('ink'), [prC, pr] = mk('prot'), [topC, top] = mk('top'), [fxC, fx] = mk('fx');
    /* HUD · 아이템 바(DOM, 기존 HUD 위치) */
    const pctEl = h('span', null, '100'), barEl = h('u'), dmgBar = h('u'), dmgEl = h('p', { class: 'wp-dmg' }, '중요 메모 손상 ', h('i', null, dmgBar));
    const hud = h('div', { class: 'wp-hud' }, h('b', null, '남은 낙서 ', pctEl, '%'), h('i', { class: 'wp-pbar' }, barEl), dmgEl);
    const nameEl = h('small', null, '');
    const btns = {};
    const bar = h('div', { class: 'wp-bar' }, h('div', { class: 'wp-lab' }, h('b', null, '사용할 아이템 ▶'), nameEl),
      ...WIPE_TOOL_IDS.map(k => (btns[k] = h('button', { type: 'button', class: 'wp-tool', 'aria-label': WIPE_TOOLS[k].name, onpointerdown: e => { e.preventDefault(); e.stopPropagation(); setTool(k, true); } },
        h('img', { src: WIPE_TOOL_IMG[k].src, alt: '', draggable: 'false' }), h('b', null, WIPE_TOOLS[k].name.replace('화이트보드 ', '')), h('i', null, WIPE_TOOLS[k].key)))));
    const doneSub = h('small', null, ''), doneSay = h('p', null, ''), doneEl = h('div', { class: 'wpx-card wpx-win' });
    const ambC = h('canvas', { class: 'wp-cv', width: LW, height: LH }), ag = ambC.getContext('2d');
    root.append(bgC, ambC, inkC, prC, topC, fxC, hud, bar, doneEl); root.classList.add('wpx');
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
    /* ---------- v12.4 효과: 분위기 그림 · 도구별 반응 · 윤기 · 구역 별 · 속도계 · 경고 · 끝 장면 ---------- */
    const mkc = FXL.mk, R0 = (a, b) => a + mathRandom() * (b - a), LG = (q, a, s) => { const v = q.createLinearGradient(...a); s.forEach((x, i) => v.addColorStop(i / (s.length - 1), x)); return v; }, RG = (q, a, s) => { const v = q.createRadialGradient(...a); s.forEach(x => v.addColorStop(x[0], x[1])); return v; };
    const BODY = "'IBM Plex Sans KR','Malgun Gothic',sans-serif", FS = { t: 0, t0: 0, at: performance.now(), win: -1, bad: -1, time: -1, cues: [], regs: [], regN: 0, regT: 0, stage: 0, stT: 9, sv: 0, slv: 0, px: 0, py: 0, seg: [], dir: [0, 0], rubT: 0, comets: [], sweep: -1, alert: 0, shk: 0, ghost: null, memo: [], boxes: [], bolt: 5 + R0(0, 4), boltA: 0, flick: 4 + R0(0, 4), flA: 0, squeak: 0, left0: -1 };
    const cue = (s, fn) => FS.cues.push([s, fn]);
    const sty = h('style', { id: 'wpx-css' }, [
      '.stage.wpx .wp-hud{z-index:4}', '.wpx-over .wp-bar{opacity:0;transition:opacity .12s;pointer-events:none}', '.wpx-w .wp-hud{opacity:0;transition:opacity .12s}',
      '.wp-tool u{position:absolute;inset:-3px;border-radius:7px;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,214,90,.7) 60%,rgba(255,190,40,0));opacity:0;pointer-events:none}', '.wp-tool.go u{animation:wpxG .32s ease-out}', '.wp-tool.go img{animation:wpxI .32s cubic-bezier(.2,1.7,.4,1)}', '@keyframes wpxG{0%{opacity:.95}100%{opacity:0}}', '@keyframes wpxI{0%{transform:translateY(5px) scale(.72)}55%{transform:translateY(-7px) scale(1.16)}100%{transform:none}}',
      '.wpx-card{position:absolute;z-index:6;box-sizing:border-box;display:flex;gap:12px;align-items:center;padding:10px 14px;border:4px solid #2a2018;border-radius:12px;background:linear-gradient(#fffdf6,#f4e6cc);box-shadow:0 6px 0 rgba(20,12,8,.5);color:#2a2018;pointer-events:none;animation:wpxC .26s cubic-bezier(.2,1.4,.4,1)}', '@keyframes wpxC{from{transform:translateY(24px) scale(.85);opacity:0}to{transform:none;opacity:1}}',
      '.wpx-boss{flex:none;text-align:center;border:3px solid #2a2018;background:#dfe6f4;overflow:hidden}', '.wpx-boss img{display:block;object-fit:cover;object-position:50% 0}', '.wpx-boss b{display:block;font-size:12px;line-height:18px;font-weight:800;color:#fff;background:#26386b}',
      '.wpx-fig{margin:0;text-align:center}', '.wpx-fig canvas{display:block;width:176px;height:122px;border:3px solid #2a2018;border-radius:7px;background:#fff}', '.wpx-fig.no canvas{border-color:#d2342a}', '.wpx-fig figcaption{font-size:13.5px;font-weight:800;margin-top:4px;line-height:1.2}', '.wpx-fig.no figcaption{color:#c4281e}',
      '.wpx-arr{flex:none;width:30px;height:28px;background:#d2342a;clip-path:polygon(0 30%,50% 30%,50% 0,100% 50%,50% 100%,50% 70%,0 70%)}',
      '.wpx-tx{flex:1;min-width:0}', '.wpx-tx>b{display:block;font:400 27px/1.15 var(--display);color:#c4281e;white-space:nowrap}', '.wpx-tx p{margin:4px 0 0;font-size:15px;line-height:1.35;font-weight:800;word-break:keep-all}', '.wpx-tx small{display:block;margin-top:3px;font-size:12.5px;font-weight:700;color:#6a5a48;white-space:nowrap}',
      '.wpx-win{display:none}', '.wpx-w .wpx-win.on{display:flex;left:28px;top:404px;width:492px;height:124px}', '.wpx-win .wpx-tx>b{color:#2f8a43;font-size:30px}',
      '.work.low:has(.wpx){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}', '.work.low:has(.wpx) #lowfx{animation:none;opacity:.5}', '.work.low:has(.wpx-over){box-shadow:none}', '.work.low:has(.wpx-over) #lowfx{display:none}'
    ].join('')); document.head.append(sty);
    for (const k of WIPE_TOOL_IDS) btns[k].append(h('u'));
    const bossBox = (face, w) => h('div', { class: 'wpx-boss', style: `width:${w}px` }, h('img', { src: BOSS_FACE[face] || BOSS_FACE.idle, alt: '', style: `width:${w}px;height:${w}px` }), h('b', null, '지부장'));
    doneEl.append(bossBox('smug', 78), h('div', { class: 'wpx-tx' }, h('b', null, '청소 완료!'), doneSay, doneSub));

    /* 분위기 표: sky 하늘 · wall 벽 · wood 책상 · fr 보드 테에 곱하는 색 · board 보드 바탕 */
    const MD = [
      { n: '아침 햇살 회의실', wall: ['#f6ecd2', '#efe0bd', '#dcc79c'], ceil: '#d9cfb8', wood: ['#d9a566', '#b97f45'], fr: '#fff6e4', board: ['#eef1f5', '#e6eaf0'], tube: 0, clock: [-1.2, 1.9], sheen: '#fff6d2' },
      { n: '노을 지는 회의실', wall: ['#a8657a', '#d08a6a', '#e8a868'], ceil: '#7c4c62', wood: ['#a85c36', '#6e3426'], fr: '#ffd2a8', board: ['#fde3cf', '#fad9bf'], tube: 0, clock: [2.6, 3.5], sheen: '#fff0cf' },
      { n: '비 내리는 밤 회의실', wall: ['#51617e', '#61738f', '#4a5872'], ceil: '#35415a', wood: ['#55464e', '#33292f'], fr: '#b6c8e0', board: ['#dbe5ef', '#cbd8e5'], tube: 2, clock: [2.5, .6], sheen: '#e2f0ff' },
      { n: '눈 오는 날 회의실', wall: ['#c2cfe8', '#d3dcee', '#b5c1dc'], ceil: '#a2afcc', wood: ['#a3866e', '#7a6050'], fr: '#e6eeff', board: ['#e9f0fa', '#dde7f5'], tube: 1, clock: [-.5, 1.0], sheen: '#ffffff' },
      { n: '형광등 하나 켜진 야근', wall: ['#232838', '#2b3144', '#1d2230'], ceil: '#151926', wood: ['#372e36', '#1c171e'], fr: '#8d9ab2', board: ['#dce2e4', '#cdd5dd'], tube: 3, clock: [-1.9, 1.7], sheen: '#f4ffe6' }
    ][mi];
    const lcg = s => () => (s = s * 16807 % 2147483647) / 2147483647;
    /* 창밖 풍경: 크기에 맞춰 그림(가로 띠창 · 왼쪽 창 · 끝 장면의 큰 창에 함께 씀) */
    const paintSky = (q, x, y, w, hh, big, orb) => { const r = lcg(4711 + mi * 97); q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.translate(x, y);
      q.fillStyle = LG(q, [0, 0, 0, hh], [['#5fb4f0', '#a9dcfb', '#eefaff'], ['#55468c', '#d8667a', '#ff9d5c', '#ffd27a'], ['#0d1530', '#1c2a4a', '#33486c'], ['#7487ad', '#9db0d0', '#cddaec'], ['#04060f', '#0c1226', '#1a2442']][mi]); q.fillRect(0, 0, w, hh);
      const u = Math.min(1, hh / 150) * 1.25 + .25;
      if (mi === 0) { if (orb) { q.fillStyle = RG(q, [w * .8, hh * .26, 2, w * .8, hh * .26, 90 * u], [[0, 'rgba(255,255,230,1)'], [.2, 'rgba(255,246,190,.95)'], [.3, 'rgba(255,240,170,.5)'], [1, 'rgba(255,240,170,0)']]); q.fillRect(0, 0, w, hh); } q.fillStyle = 'rgba(255,255,255,.92)'; for (let i = 0; i < (big ? 4 : 9); i++) { const cx = r() * w, cy = hh * (.2 + r() * .4), s = (10 + r() * 8) * u; for (const [a, b, e] of [[0, 0, 1], [-1, .25, .7], [1, .2, .75], [.3, -.35, .75]]) { q.beginPath(); q.ellipse(cx + a * s, cy + b * s, s * e, s * e * .62, 0, 0, 7); q.fill(); } } }
      if (mi === 1) { if (orb) { q.fillStyle = RG(q, [w * .3, hh * .68, 1, w * .3, hh * .68, 100 * u], [[0, '#fffbe0'], [.16, '#fff0a8'], [.2, 'rgba(255,220,120,.75)'], [1, 'rgba(255,150,90,0)']]); q.fillRect(0, 0, w, hh); } q.fillStyle = 'rgba(120,52,96,.35)'; for (let i = 0; i < 7; i++) { q.beginPath(); q.ellipse(r() * w, hh * (.15 + r() * .4), 40 * u + r() * 40, 2.6 * u, 0, 0, 7); q.fill(); } }
      if (mi === 4) { q.fillStyle = '#dfe6ff'; for (let i = 0; i < (big ? 40 : 60); i++) { q.globalAlpha = .3 + r() * .7; q.fillRect(r() * w, r() * hh * .7, 1.3, 1.3); } q.globalAlpha = 1; if (orb) { const X = w * .74, Y = hh * .32, s = 13 * u; q.fillStyle = RG(q, [X, Y, s * .8, X, Y, s * 3], [[0, 'rgba(230,236,255,.4)'], [1, 'rgba(230,236,255,0)']]); q.fillRect(0, 0, w, hh); q.save(); q.beginPath(); q.arc(X, Y, s, 0, 7); q.clip(); q.fillStyle = '#f4f3dc'; q.fillRect(X - s, Y - s, s * 2, s * 2); q.fillStyle = '#0a1022'; q.beginPath(); q.arc(X + s * .55, Y - s * .3, s * .95, 0, 7); q.fill(); q.restore(); } }
      /* 건물 줄 */
      const cB = [['#b9d3e2', '#8fb6cc'], ['#8c4468', '#582c50'], ['#1e2a46', '#131c33'], ['#8193b6', '#66789c'], ['#101730', '#0a0f22']][mi];
      for (let l = 0; l < 2; l++) { let X = -r() * 20; while (X < w) { const bw = (13 + r() * 20) * (big ? 1.7 : 1), bh = hh * (.2 + r() * .3) * (l ? .8 : 1.15), Y = hh - bh; q.fillStyle = cB[l]; q.fillRect(X, Y, bw, bh); if (mi === 3) { q.fillStyle = '#ffffff'; q.fillRect(X - 1, Y - 2 * u, bw + 2, 3.2 * u); }
        if (mi !== 0) { q.fillStyle = mi === 3 ? '#fff0c4' : '#ffdc86'; const st = big ? 9 : 5.5, dens = [0, .3, .5, .25, .13][mi]; for (let a = X + 3; a < X + bw - 3; a += st) for (let b = Y + 4; b < hh - 2; b += st) if (r() < dens) q.fillRect(a, b, st * .45, st * .5); } else { q.fillStyle = 'rgba(255,255,255,.35)'; for (let b = Y + 4; b < hh; b += 6) q.fillRect(X + 2, b, bw - 4, 1.6); } X += bw + r() * 5; } }
      if (mi === 0) { for (let i = 0; i < w / 14; i++) { q.fillStyle = i % 2 ? '#62ab58' : '#83c46a'; q.beginPath(); q.arc(i * 14 + r() * 8, hh + 3 * u, (8 + r() * 6) * u, 0, 7); q.fill(); } }
      if (mi === 2) for (let i = 0; i < (big ? 90 : 70); i++) { const X = r() * w, Y = r() * hh, s = .8 + r() * r() * 2.6; q.fillStyle = 'rgba(190,215,245,.4)'; q.beginPath(); q.ellipse(X, Y, s, s * 1.2, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(X - s * .4, Y - s * .5, s * .5, s * .5); }
      if (mi === 3) { q.fillStyle = '#ffffff'; for (let X = 0; X < w; X += 9) { q.beginPath(); q.ellipse(X, hh, 9, (3 + r() * 3) * u, 0, 0, 7); q.fill(); } }
      q.fillStyle = 'rgba(255,255,255,.12)'; q.beginPath(); q.moveTo(w * .1, 0); q.lineTo(w * .24, 0); q.lineTo(w * .24 - hh * .5, hh); q.lineTo(w * .1 - hh * .5, hh); q.fill(); q.restore(); };
    /* 천장 등 상태: tube 0 = 낮이라 꺼짐, 1 · 2 = 둘 다, 3 = 오른쪽 하나만 */
    const lampOn = i => MD.tube === 3 ? i === 1 : MD.tube > 0, WINS = [[182, 18, 158, 34, 2], [512, 18, 296, 34, 4]];
    const paintRoom = g => { const v = i => MD.wall[i];
      g.fillStyle = LG(g, [0, 0, 0, 460], MD.wall); g.fillRect(0, 0, LW, LH); g.fillStyle = 'rgba(255,255,255,.05)'; for (let x = 0; x < LW; x += 24) for (let y = 20; y < 460; y += 24) { g.fillRect(x + 10, y + 6, 4, 1); g.fillRect(x + 11.5, y + 4.5, 1, 4); }
      g.fillStyle = MD.ceil; g.fillRect(0, 0, LW, 14); g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 13, LW, 2);
      /* 띠창 */
      for (const [x, y, w, hh, n] of WINS) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y - 2, w + 8, hh + 8); g.fillStyle = mi === 4 ? '#454d63' : mi === 2 ? '#8b9ab4' : '#f4f1ea'; g.fillRect(x - 4, y - 4, w + 8, hh + 8); paintSky(g, x, y, w, hh, false, n === 4); g.fillStyle = mi === 4 ? '#454d63' : mi === 2 ? '#8b9ab4' : '#f4f1ea'; for (let i = 1; i < n; i++) g.fillRect(x + w * i / n - 2, y, 4, hh); g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y, w, 2.4); }
      [250, 602].forEach((lx, i) => { const on = lampOn(i); g.fillStyle = mi === 4 ? '#3a4054' : '#8d8a84'; g.fillRect(lx - 104, 1, 208, 12); g.fillStyle = on ? '#ffffff' : mi === 4 ? '#262b3a' : '#d5d2c8'; g.fillRect(lx - 98, 3, 196, 8); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; const k = mi === 4 ? .8 : mi === 3 ? .25 : .5; g.fillStyle = RG(g, [lx, 12, 4, lx, 20, 250], [[0, `rgba(214,232,210,${k})`], [.4, `rgba(150,170,160,${k * .4})`], [1, 'rgba(120,140,150,0)']]); g.fillRect(lx - 250, 0, 500, 270); g.restore(); } });
      /* 왼쪽 창 + 블라인드 */
      paintSky(g, 0, 34, 30, 400); const bl = [['#fffdf2', '#e6d9b4'], ['#ffce94', '#a85a4c'], ['#8da0be', '#4a5a78'], ['#f4f8ff', '#b4c2dc'], ['#3c455c', '#1e2434']][mi], gap = mi === 0 ? 13 : mi === 3 ? 12 : 9;
      for (let y = 36; y < 432; y += gap) { g.fillStyle = LG(g, [0, y, 0, y + 7], bl); g.fillRect(0, y, 30, gap === 9 ? 6 : 5.5); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(9, 34, 1.4, 400); g.fillRect(22, 34, 1.4, 400); g.fillStyle = ['#cdbb93', '#6e3f48', '#33405a', '#8f9dba', '#12172a'][mi]; g.fillRect(29, 30, 5, 408);
      if (mi === 3) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(10, 434, 24, 7, 0, 0, 7); g.fill(); }
      /* 오른쪽 액자 · 시계 */
      g.fillStyle = '#6b4a2b'; g.fillRect(824, 150, 40, 120); g.fillStyle = '#9bb4c9'; g.fillRect(829, 156, 30, 108); g.fillStyle = '#6f8aa6'; g.fillRect(829, 220, 30, 44); g.fillStyle = '#e8ecef'; for (let i = 0; i < 4; i++) g.fillRect(833 + i * 6, 196 - i * 9, 4, 24 + i * 9); if (mi === 4 || mi === 2) { g.fillStyle = `rgba(14,18,34,${mi === 4 ? .5 : .28})`; g.fillRect(824, 150, 40, 120); }
      if (mi === 4) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = RG(g, [838, 88, 4, 838, 88, 60], [[0, 'rgba(60,220,140,.5)'], [1, 'rgba(60,220,140,0)']]); g.fillRect(776, 28, 76, 120); g.restore(); g.fillStyle = '#073d26'; g.fillRect(821, 76, 31, 25); g.fillStyle = '#63f0a4'; g.fillRect(823.5, 78.5, 26, 20); g.fillStyle = '#073d26'; g.fillRect(827, 82, 7, 13.5); g.fillStyle = '#d8ffe8'; g.fillRect(828.6, 83.6, 3.8, 10.4); g.fillStyle = '#073d26'; g.beginPath(); g.moveTo(847, 88.5); g.lineTo(841, 83.5); g.lineTo(841, 86.8); g.lineTo(836, 86.8); g.lineTo(836, 90.2); g.lineTo(841, 90.2); g.lineTo(841, 93.5); g.fill(); }
      g.fillStyle = '#2c2d33'; g.beginPath(); g.arc(832, 34, 18, 0, 7); g.fill(); g.fillStyle = mi === 4 ? '#c9d2cf' : '#fbf9f2'; g.beginPath(); g.arc(832, 34, 14.5, 0, 7); g.fill(); g.strokeStyle = '#222'; g.lineCap = 'round'; for (const [a, l, w] of [[MD.clock[0], 7, 2.2], [MD.clock[1], 11, 1.5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(832, 34); g.lineTo(832 + Math.sin(a) * l, 34 - Math.cos(a) * l); g.stroke(); }
      /* 앞쪽 회의 책상(도구가 놓인 자리) */
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 440, LW, 10); g.fillStyle = LG(g, [0, 452, 0, LH], MD.wood); g.fillRect(0, 452, LW, LH - 452);
      g.strokeStyle = 'rgba(30,12,6,.2)'; g.lineWidth = 1; for (let y = 462, k = 0; y < LH; y += 6 + k++ * .8) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= LW; x += 40) g.lineTo(x, y + Math.sin(x * .02 + y) * 1.6); g.stroke(); }
      g.save(); g.beginPath(); g.rect(0, 452, LW, LH - 452); g.clip(); g.globalCompositeOperation = 'lighter'; g.fillStyle = ['rgba(255,226,150,.34)', 'rgba(255,140,60,.3)', 'rgba(120,160,215,.16)', 'rgba(190,212,245,.2)', 'rgba(190,220,200,.16)'][mi]; const ps = mi === 4 ? [[520, 190]] : mi === 2 ? [[150, 170], [500, 170]] : [[-20, 90], [110, 90], [560, 90], [690, 90]]; for (const [x, w] of ps) { g.beginPath(); g.moveTo(x + 60, 452); g.lineTo(x + 60 + w, 452); g.lineTo(x + w, 548); g.lineTo(x, 548); g.fill(); } g.restore();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 450, LW, 2.5); g.fillStyle = 'rgba(20,8,4,.4)'; g.fillRect(0, 452.5, LW, 1.5);
      /* 화분 */
      const lf = [['#2f7a43', '#54ad58'], ['#4d5a34', '#8a8a44'], ['#1f4a44', '#356a5c'], ['#3c7462', '#62a08a'], ['#16302e', '#24463e']][mi]; g.fillStyle = lf[0]; for (let i = 0; i < 9; i++) { g.save(); g.translate(26, 486); g.rotate(-1.1 + i * .3); g.beginPath(); g.ellipse(0, -34, 7, 30, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = lf[1]; for (let i = 0; i < 6; i++) { g.save(); g.translate(26, 486); g.rotate(-.8 + i * .32); g.beginPath(); g.ellipse(0, -28, 4, 22, 0, 0, 7); g.fill(); g.restore(); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(30, 526, 30, 6, 0, 0, 7); g.fill(); g.fillStyle = LG(g, [4, 0, 48, 0], [['#fff6e2', '#d8c49c'], ['#f2a878', '#a4583c'], ['#7f8fa8', '#4c5a72'], ['#ffffff', '#b8c6de'], ['#4a5268', '#2a3042']][mi]); g.beginPath(); g.moveTo(3, 484); g.lineTo(49, 484); g.lineTo(43, 526); g.lineTo(9, 526); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(1, 481, 50, 6);
      paintProp(g, 108, 526); };
    /* 분위기마다 다른 책상 소품 */
    const paintProp = (g, x, y) => { g.save(); g.translate(x, y); g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(2, 0, 27, 6, 0, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#2a1e18'; g.lineJoin = 'round';
      const cup = (a, b, w, hh) => { g.fillStyle = LG(g, [-w / 2, 0, w / 2, 0], [a, a, b]); g.beginPath(); g.moveTo(-w / 2, -hh); g.lineTo(w / 2, -hh); g.lineTo(w / 2 - 3, 0); g.lineTo(-w / 2 + 3, 0); g.closePath(); g.fill(); g.stroke(); };
      if (mi === 0 || mi === 3) { g.strokeStyle = mi ? '#8c2f2a' : '#d79a2c'; g.lineWidth = 6; g.beginPath(); g.arc(17, -19, 8, -1.5, 1.5); g.stroke(); g.strokeStyle = '#2a1e18'; g.lineWidth = 2; cup(mi ? '#d64a40' : '#ffd36b', mi ? '#a2322a' : '#e8a93c', 36, 34); g.fillStyle = '#4a2c1c'; g.beginPath(); g.ellipse(0, -34, 17, 4.6, 0, 0, 7); g.fill(); g.stroke(); if (mi) { g.fillStyle = '#fff'; for (const [a, b] of [[-6, -36], [2, -34], [8, -36]]) { g.beginPath(); g.roundRect(a - 4, b - 3, 8, 6, 2); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(-14, -18, 28, 4); } else { g.fillStyle = '#fff8e0'; g.beginPath(); g.arc(0, -15, 7, 0, 7); g.fill(); } }
      if (mi === 1) { g.fillStyle = 'rgba(255,236,210,.55)'; g.beginPath(); g.moveTo(-15, -46); g.lineTo(15, -46); g.lineTo(12, 0); g.lineTo(-12, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(176,74,28,.85)'; g.beginPath(); g.moveTo(-14, -36); g.lineTo(14, -36); g.lineTo(11, -2); g.lineTo(-11, -2); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,248,232,.75)'; g.fillRect(-9, -34, 8, 8); g.fillRect(2, -28, 8, 8); g.beginPath(); g.moveTo(-15, -46); g.lineTo(15, -46); g.lineTo(12, 0); g.lineTo(-12, 0); g.closePath(); g.stroke(); g.strokeStyle = '#fff2dc'; g.lineWidth = 3; g.beginPath(); g.moveTo(3, -30); g.lineTo(11, -58); g.stroke(); }
      if (mi === 2) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = RG(g, [-4, -22, 3, -4, -14, 66], [[0, 'rgba(255,196,110,.75)'], [.5, 'rgba(255,150,60,.24)'], [1, 'rgba(255,140,50,0)']]); g.fillRect(-72, -70, 134, 96); g.restore(); g.fillStyle = '#3c4860'; g.beginPath(); g.roundRect(-4, -7, 32, 8, 4); g.fill(); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(16, -6); g.lineTo(20, -40); g.lineTo(0, -52); g.stroke(); g.strokeStyle = '#8fa2c4'; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = '#2a1e18'; g.lineWidth = 2; g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(-5, -33, 15, 5, 0, 0, 7); g.fill(); g.fillStyle = '#e0a43a'; g.beginPath(); g.moveTo(-9, -55); g.lineTo(3, -55); g.lineTo(13, -34); g.lineTo(-23, -34); g.closePath(); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-8, -52); g.lineTo(-4, -52); g.lineTo(-12, -37); g.lineTo(-18, -37); g.fill(); }
      if (mi === 4) { cup('#f4efe4', '#b8b2a6', 38, 34); g.fillStyle = '#d2342a'; g.beginPath(); g.moveTo(-18, -26); g.lineTo(18, -26); g.lineTo(16.5, -12); g.lineTo(-16.5, -12); g.fill(); g.fillStyle = '#fff'; g.font = `900 11px ${BODY}`; g.textAlign = 'center'; g.fillText('컵면', 0, -15); g.fillStyle = '#e8e2d4'; g.beginPath(); g.ellipse(0, -35, 20, 5, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#c69a5c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-16, -38); g.lineTo(24, -42); g.moveTo(-14, -41); g.lineTo(25, -47); g.stroke(); }
      g.restore(); };
    /* 보드에 비친 빛(글씨 아래) */
    const paintLight = g => { const X0 = G.BX0, Y0 = G.BY0, W0 = G.BX1 - G.BX0, H0 = G.BY1 - G.BY0;
      if (mi === 0) { const P = (x, w, a) => { g.fillStyle = LG(g, [0, Y0, 0, Y0 + H0], [`rgba(255,250,222,${a})`, `rgba(255,240,184,${a * .85})`, `rgba(255,242,200,${a * .4})`]); for (let i = 0; i < 2; i++) { const yy = Y0 - 10 + i * 178; g.beginPath(); g.moveTo(x - (yy - Y0) * .5, yy); g.lineTo(x + w - (yy - Y0) * .5, yy); g.lineTo(x + w - (yy + 166 - Y0) * .5, yy + 166); g.lineTo(x - (yy + 166 - Y0) * .5, yy + 166); g.fill(); } }; P(250, 120, .85); P(384, 120, .85); P(640, 120, .75); P(774, 120, .75); g.fillStyle = LG(g, [X0, 0, X0 + 160, 0], ['rgba(255,246,208,.8)', 'rgba(255,246,208,0)']); g.fillRect(X0, Y0, 160, H0); }
      if (mi === 1) { g.save(); g.transform(1, -.2, 0, 1, 0, 130); for (let y = -20; y < 470; y += 25) { g.fillStyle = LG(g, [X0, 0, X0 + W0, 0], ['rgba(255,238,184,.95)', 'rgba(255,228,170,.75)', 'rgba(255,220,176,.15)']); g.fillRect(X0, y, W0, 14); g.fillStyle = LG(g, [X0, 0, X0 + W0, 0], ['rgba(214,104,84,.17)', 'rgba(214,104,84,.1)', 'rgba(214,104,84,0)']); g.fillRect(X0, y + 14, W0, 11); } g.restore(); }
      if (mi === 2) { for (const cx of [250, 602]) { g.fillStyle = RG(g, [cx, Y0 - 20, 10, cx, Y0 + 40, 270], [[0, 'rgba(255,255,252,.95)'], [.5, 'rgba(250,252,255,.45)'], [1, 'rgba(240,248,255,0)']]); g.fillRect(X0, Y0, W0, H0); } const r = lcg(91); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { let x = X0 + r() * W0, y = Y0 + r() * 120; g.strokeStyle = `rgba(${i % 2 ? '255,255,255' : '96,132,176'},${i % 2 ? .4 : .1})`; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - .5) * 14; y += 20 + r() * 34; g.lineTo(x, y); } g.stroke(); } }
      if (mi === 3) { g.fillStyle = 'rgba(255,255,255,.8)'; for (const [x, w] of [[180, 96], [288, 96], [560, 96], [668, 96]]) for (const yy of [Y0 + 14, Y0 + 176]) { g.beginPath(); g.moveTo(x - (yy - Y0) * .22, yy); g.lineTo(x + w - (yy - Y0) * .22, yy); g.lineTo(x + w - (yy + 148 - Y0) * .22, yy + 148); g.lineTo(x - (yy + 148 - Y0) * .22, yy + 148); g.fill(); }
        const r = lcg(77), br = (x, y, a, l, w, dp) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = `rgba(150,184,232,${(.2 + w * .16).toFixed(2)})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); if (dp > 0) for (let i = 1; i < 5; i++) for (const s of [-1, 1]) br(x + (X - x) * i / 5, y + (Y - y) * i / 5, a + s * 1.03, l * (.36 - i * .045), w * .62, dp - 1); }; for (let i = 0; i < 40; i++) { const c0 = i % 4, x = c0 % 2 ? G.BX1 : X0, y = c0 > 1 ? G.BY1 : Y0, al = r(), ed = r() < .5; br(ed ? x : Math.abs(x - al * 130), ed ? Math.abs(y - al * 90) : y, Math.atan2(247 - y, 426 - x) + (r() - .5) * 1.1, 14 + r() * 26, .9 + r() * .8, 2); } }
      if (mi === 4) { g.fillStyle = RG(g, [602, Y0 - 30, 20, 602, Y0, 640], [[0, 'rgba(252,255,240,1)'], [.35, 'rgba(244,250,234,.8)'], [.7, 'rgba(214,222,222,.3)'], [1, 'rgba(150,164,186,.35)']]); g.fillRect(X0, Y0, W0, H0); g.fillStyle = RG(g, [640, 200, 330, 560, 230, 640], [[0, 'rgba(60,74,104,0)'], [1, 'rgba(60,74,104,.3)']]); g.fillRect(X0, Y0, W0, H0); } };
    /* 보드 테 · 받침대 · 집게를 분위기 색으로 */
    const tintFrame = g => { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = MD.fr; g.beginPath(); g.roundRect(G.FX0, G.FY0, G.FX1 - G.FX0, G.FY1 - G.FY0, 9); g.rect(G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0); g.fill('evenodd'); g.beginPath(); g.roundRect(G.FX0 + 26, G.FY1, G.FX1 - G.FX0 - 52, 14, 4); g.fill(); g.restore(); };

    /* ---- 미리 굽는 조각(하얀 보드 위에서도 보이도록 색 테두리를 넣고 보통 합성으로 그림) ---- */
    const SPK = {}; for (const [n, a, b] of [['gold', '#ffae00', '255,196,40'], ['sky', '#1f95f2', '90,180,255'], ['mint', '#16b26c', '80,220,150'], ['pink', '#f0508c', '255,130,180']]) SPK[n] = (() => { const [k, q] = mkc(40, 40); q.fillStyle = RG(q, [20, 20, 0, 20, 20, 20], [[0, `rgba(${b},.75)`], [.4, `rgba(${b},.28)`], [1, `rgba(${b},0)`]]); q.fillRect(0, 0, 40, 40); q.translate(20, 20); for (const [r, w, col] of [[18, 4.6, a], [14, 3, '#fff']]) { q.fillStyle = col; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })();
    const BUB = (() => { const [k, q] = mkc(32, 32); q.fillStyle = RG(q, [16, 16, 4, 16, 16, 14], [[0, 'rgba(210,240,255,.12)'], [.75, 'rgba(130,204,255,.42)'], [1, 'rgba(40,126,220,.9)']]); q.beginPath(); q.arc(16, 16, 14, 0, 7); q.fill(); q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = 1.6; q.beginPath(); q.arc(16, 16, 12, 0, 7); q.stroke(); q.strokeStyle = 'rgba(255,150,210,.6)'; q.lineWidth = 2; q.beginPath(); q.arc(16, 16, 9.6, .4, 1.7); q.stroke(); q.fillStyle = '#fff'; q.beginPath(); q.ellipse(11, 10.5, 3.8, 2.4, -.7, 0, 7); q.fill(); return k; })();
    const FOAM = (() => { const [k, q] = mkc(48, 36), r = lcg(33); for (let i = 0; i < 17; i++) { const a = r() * 6.3, d = r() * 13, s = 3.4 + r() * 5, x = 24 + Math.cos(a) * d * 1.2, y = 18 + Math.sin(a) * d * .75; q.fillStyle = RG(q, [x - s * .3, y - s * .35, .3, x, y, s], [[0, '#ffffff'], [.62, 'rgba(236,247,255,.97)'], [1, 'rgba(78,150,222,.95)']]); q.beginPath(); q.arc(x, y, s, 0, 7); q.fill(); } return k; })();
    const DROP = (() => { const [k, q] = mkc(16, 22); q.fillStyle = LG(q, [0, 2, 0, 20], ['rgba(150,210,255,.85)', 'rgba(60,140,225,.9)']); q.beginPath(); q.moveTo(8, 1); q.quadraticCurveTo(14.5, 11, 13.4, 15); q.arc(8, 14.6, 5.4, .1, 3.04); q.quadraticCurveTo(1.5, 11, 8, 1); q.fill(); q.fillStyle = 'rgba(255,255,255,.95)'; q.beginPath(); q.ellipse(6, 13, 1.5, 2.8, .3, 0, 7); q.fill(); return k; })();
    const softE = (c0, a) => { const [k, q] = mkc(64, 64, 1); q.fillStyle = RG(q, [32, 32, 0, 32, 32, 32], [[0, `rgba(${c0},${a})`], [.6, `rgba(${c0},${a * .75})`], [1, `rgba(${c0},0)`]]); q.fillRect(0, 0, 64, 64); return k; };
    const FILM = { eraser: softE('150,190,230', .26), largeEraser: softE('150,190,230', .3), spray: softE('110,186,250', .42), cloth: softE('120,206,255', .5), sponge: softE('226,244,255', .8) }, PUFF = ['150,164,194', '176,186,208', '132,152,200'].map(x => softE(x, .6)), WETS = softE('90,170,240', .5), BLUE = softE('60,160,255', .8);
    const STRK = (() => { const [k, q] = mkc(90, 8); q.fillStyle = LG(q, [0, 0, 90, 0], ['rgba(40,120,220,0)', 'rgba(40,130,230,.55)', 'rgba(255,255,255,.95)']); q.beginPath(); q.moveTo(0, 4); q.lineTo(84, 1); q.arc(86, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })();
    const BEAM = (() => { const [k, q] = mkc(120, 24, 1); for (const [y, hh, c0, a] of [[2, 20, '70,170,255', .2], [4, 16, '70,170,255', .3], [6, 12, '255,255,255', 1]]) { q.fillStyle = LG(q, [0, 0, 120, 0], [`rgba(${c0},0)`, `rgba(${c0},${a * .55})`, `rgba(${c0},${a})`]); q.beginPath(); q.roundRect(0, y, 119, hh, [0, hh / 2, hh / 2, 0]); q.fill(); } return k; })();
    const MIST = [0, 1].map(s => { const [k, q] = mkc(80, 84), r = lcg(55 + s * 7); q.fillStyle = LG(q, [0, 0, 80, 0], ['rgba(190,228,255,.85)', 'rgba(150,210,255,.4)', 'rgba(150,210,255,0)']); q.beginPath(); q.moveTo(0, 36); q.lineTo(74, 4); q.quadraticCurveTo(84, 42, 74, 80); q.lineTo(0, 42); q.fill(); for (let i = 0; i < 80; i++) { const u = Math.sqrt(r()), x = u * 74, y = 39 + (r() - .5) * 74 * u; q.fillStyle = i % 3 ? 'rgba(255,255,255,.95)' : 'rgba(70,150,230,.8)'; q.beginPath(); q.arc(x, y, .7 + r() * 1.3, 0, 7); q.fill(); } return k; });
    /* 윤 띠: 하늘빛 테 + 흰 심 + 옅은 무지개 */
    const GLOSS = (() => { const [k, q] = mkc(200, 8, 1); q.fillStyle = LG(q, [0, 0, 200, 0], ['rgba(120,200,255,0)', 'rgba(110,196,255,.34)', 'rgba(255,190,226,.36)', 'rgba(255,255,255,.98)', 'rgba(255,255,255,.98)', 'rgba(255,236,150,.4)', 'rgba(120,226,200,.32)', 'rgba(120,200,255,0)']); q.fillRect(0, 0, 200, 8); return k; })();
    const gloss = (q, x, y, w, hh, u, bw, a) => { q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.globalAlpha = a * Math.min(1, Math.sin(Math.PI * clamp(u, 0, 1)) * 2.2); q.transform(1, 0, -.42, 1, x - bw - 20 + (w + bw * 2 + hh * .42 + 20) * u, y); q.drawImage(GLOSS, 0, 0, bw, hh); q.restore(); };
    /* 구역 별판 */
    const PLX = 426, PLY = 34, LAMPX = i => PLX - 57.5 + i * 23, starP = (q, x, y, r) => { q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; q.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } q.closePath(); };
    const PLATE = (() => { const [k, q] = mkc(156, 32); q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.roundRect(3, 5, 150, 26, 7); q.fill(); q.fillStyle = LG(q, [0, 2, 0, 28], ['#3d455c', '#232938']); q.beginPath(); q.roundRect(3, 2, 150, 26, 7); q.fill(); q.strokeStyle = '#12151f'; q.lineWidth = 2; q.stroke(); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(8, 4, 140, 4); for (let i = 0; i < 6; i++) { q.fillStyle = '#12151f'; starP(q, 20.5 + i * 23, 16, 9); q.fill(); q.fillStyle = '#4b5470'; starP(q, 20.5 + i * 23, 15.4, 7.6); q.fill(); } return k; })();
    const STAR = (() => { const [k, q] = mkc(40, 40); q.fillStyle = RG(q, [20, 20, 4, 20, 20, 20], [[0, 'rgba(255,214,80,.8)'], [1, 'rgba(255,190,40,0)']]); q.fillRect(0, 0, 40, 40); q.fillStyle = '#7a4a00'; starP(q, 20, 20, 11.4); q.fill(); q.fillStyle = LG(q, [0, 9, 0, 31], ['#fff3a8', '#ffb81e']); starP(q, 20, 19.6, 9.4); q.fill(); return k; })();
    /* 속도계 */
    const SPX = 780, SPY = 520, GAUGE = (() => { const [k, q] = mkc(136, 88); q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.roundRect(4, 7, 128, 78, 9); q.fill(); q.fillStyle = LG(q, [0, 3, 0, 80], ['#3d455c', '#20263a']); q.beginPath(); q.roundRect(4, 3, 128, 78, 9); q.fill(); q.strokeStyle = '#12151f'; q.lineWidth = 2.4; q.stroke(); q.lineWidth = 11; q.lineCap = 'butt'; [['#4aa8f2', 0, .34], ['#46d08a', .35, .67], ['#ff9a3c', .68, 1]].forEach(([col, a, b]) => { q.strokeStyle = col; q.beginPath(); q.arc(68, 57, 38, Math.PI * (1 + a), Math.PI * (1 + b)); q.stroke(); }); q.strokeStyle = 'rgba(255,255,255,.35)'; q.lineWidth = 2; q.beginPath(); q.arc(68, 57, 42, Math.PI, 0); q.stroke(); return k; })();
    const GTX = ['문지르기', '쓱쓱', '쓱싹쓱싹', '번개 손!'].map((s, i) => { const [k, q] = mkc(110, 20); q.font = `900 14px ${BODY}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 3.4; q.strokeStyle = '#12151f'; q.strokeText(s, 55, 10); q.fillStyle = ['#c4cce0', '#9fd4ff', '#9dffc4', '#ffc07a'][i]; q.fillText(s, 55, 10); return k; });
    const SHADE = (() => { const [k, q] = mkc(8, 8, 1); q.fillStyle = 'rgba(20,8,16,1)'; q.fillRect(0, 0, 8, 8); return k; })();

    /* ---- 떠다니는 것(글씨 아래 층) ---- */
    const rN = (n, f) => Array.from({ length: n }, (_, i) => f(i)), MOTE = softE(mi === 1 ? '255,120,40' : '255,184,30', .85), SDOT = softE('70,96,150', .5), SNOW = softE('255,255,255', 1);
    const motes = mi < 2 ? rN(24, () => ({ x: R0(30, 852), y: R0(20, 440), s: R0(2, 5), p: R0(0, 6.3), v: R0(5, 14) })) : [], drops = mi === 2 ? rN(22, () => ({ x: R0(50, 800), y: R0(60, 430), v: R0(30, 120), s: R0(3, 6), p: R0(0, 6) })) : [], flakes = mi === 3 ? rN(26, () => ({ x: R0(46, 806), y: R0(60, 430), v: R0(20, 46), s: R0(5, 11), p: R0(0, 6) })) : [], wx = mi === 2 || mi === 3 ? rN(52, () => ({ u: R0(0, 1), y: R0(0, 1), v: mi === 2 ? R0(2.4, 4) : R0(.3, .8), s: mi === 2 ? R0(6, 12) : R0(1.6, 3.6), p: R0(0, 6) })) : [];
    const LEAFS = mi === 0 ? (() => { const [k, q] = mkc(330, 190, .5), r = lcg(411); q.fillStyle = q.strokeStyle = 'rgb(66,92,70)'; q.lineCap = 'round'; for (const [ex, ey, bx, by] of [[20, 60, 160, -20], [90, 150, 220, 40], [190, 180, 280, 70]]) { const at = u => { const w = 1 - u; return [w * w * 340 + 2 * w * u * bx + u * u * ex, w * w * -10 + 2 * w * u * by + u * u * ey]; }; q.lineWidth = 3; q.beginPath(); for (let i = 0; i <= 12; i++) q.lineTo(...at(i / 12)); q.stroke(); for (let i = 2; i <= 10; i++) { const u = i / 10, [x, y] = at(u), [x2, y2] = at(u - .04), d = Math.atan2(y - y2, x - x2) + (i === 10 ? 0 : i % 2 ? .8 : -.8), l = 15 + r() * 6; q.save(); q.translate(x, y); q.rotate(d); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(l * .8, -l * .6, l * 2, 0); q.quadraticCurveTo(l * .8, l * .6, 0, 0); q.fill(); q.restore(); } } return k; })() : null;
    const BULB = ['255,90,80', '255,200,70', '90,220,130', '90,170,255', '255,130,190'], BULBK = mi === 3 ? BULB.map(x => softE(x, .9)) : null;
    const skyFx = (q, x, y, w, hh, n) => { q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); if (mi === 2) { q.strokeStyle = 'rgba(200,224,255,.7)'; q.lineWidth = 1.1; q.beginPath(); for (let i = 0; i < n; i++) { const d = wx[i], X = x + d.u * (w + 20), Y = y + ((d.y + FS.t * d.v * 60 / hh) % 1.2 - .1) * hh; q.moveTo(X, Y); q.lineTo(X - d.s * .25, Y + d.s); } q.stroke(); } else if (mi === 3) { for (let i = 0; i < n; i++) { const d = wx[i], X = x + d.u * w + Math.sin(FS.t + d.p) * 8, Y = y + ((d.y + FS.t * d.v * 40 / hh) % 1.1 - .05) * hh; q.drawImage(SNOW, X - d.s, Y - d.s, d.s * 2, d.s * 2); } } q.restore(); };
    const ambFrame = dt => { const q = ag, T = FS.t; q.clearRect(0, 0, LW, LH); q.imageSmoothingQuality = 'low';
      if (mi === 0) { q.save(); q.translate(852, 40); q.rotate(Math.sin(T * .8) * .03); q.globalAlpha = .2; q.drawImage(LEAFS, -330, 0, 330, 190); q.restore(); q.globalAlpha = 1; }
      if (mi === 1) { q.fillStyle = 'rgba(70,30,60,.85)'; for (let i = 0; i < 4; i++) { const x = 512 + ((T * 13 + i * 26) % 330), y = 26 + (i % 2) * 6 + Math.sin(T + i) * 1.5, f = Math.sin(T * 7 + i * 2) * 3; if (x < 804) { q.beginPath(); q.moveTo(x - 5, y - f); q.lineTo(x, y); q.lineTo(x + 5, y - f); q.lineTo(x, y + 1.8); q.fill(); } } }
      for (const m of motes) { m.x += Math.sin(T * .5 + m.p) * 7 * dt; m.y -= m.v * dt; if (m.y < 16) { m.y = 440; m.x = R0(30, 852); } q.globalAlpha = .28 + .26 * Math.sin(T * 1.6 + m.p); q.drawImage(MOTE, m.x - m.s, m.y - m.s, m.s * 2, m.s * 2); }
      if (mi === 2 || mi === 3) { q.globalAlpha = 1; skyFx(q, 182, 18, 158, 34, 18); skyFx(q, 512, 18, 296, 34, 34); }
      if (mi === 2) { for (const d of drops) { d.y += d.v * Math.max(.15, Math.sin(T * 1.7 + d.p) + .5) * dt; if (d.y > 424) { d.y = 72; d.x = R0(50, 800); } q.globalAlpha = .3; q.drawImage(SDOT, d.x - d.s, d.y - d.s * 1.4, d.s * 2, d.s * 2.8); q.globalAlpha = .16; q.drawImage(SDOT, d.x - d.s * .5, d.y - d.s * 7, d.s, d.s * 7); }
        FS.bolt -= dt; if (FS.bolt < 0) { FS.bolt = 8 + R0(0, 6); if (!RM) FS.boltA = 1; if (FS.win < 0 && FS.bad < 0 && FS.time < 0) thunder(); } if (FS.boltA > 0) { FS.boltA = Math.max(0, FS.boltA - dt * 2.6); q.globalAlpha = .4 * FS.boltA * (FS.boltA > .72 || FS.boltA < .55 ? 1 : .35); q.fillStyle = '#eef6ff'; q.fillRect(0, 0, LW, LH); } }
      if (mi === 3) { for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(T * .9 + f.p) * 14 * dt; if (f.y > 426) { f.y = 66; f.x = R0(46, 806); } q.globalAlpha = .26; q.drawImage(SDOT, f.x - f.s, f.y - f.s, f.s * 2, f.s * 2); } for (const [x0, w] of [[178, 166], [508, 304]]) { const n = Math.round(w / 26); for (let i = 0; i <= n; i++) { const x = x0 + w * i / n, y = 53 + (i % 2) * 3; q.globalAlpha = .45 + .5 * Math.max(0, Math.sin(T * 2.4 + i * 2.1)); q.drawImage(BULBK[i % 5], x - 8, y - 8, 16, 16); } } }
      if (mi === 4) { FS.flick -= dt; if (FS.flick < 0) { FS.flick = 5 + R0(0, 5); if (!RM) FS.flA = .4; } if (FS.flA > 0) { FS.flA -= dt; if (Math.sin(FS.flA * 60) > .1) { q.globalAlpha = .22; q.fillStyle = '#0a1022'; q.fillRect(0, 0, LW, LH); } } const x = 602 + Math.sin(T * 1.7) * 70, y = 26 + Math.sin(T * 3.1) * 11, f = 3 + 2 * Math.abs(Math.sin(T * 22)); q.globalAlpha = 1; q.fillStyle = '#e6d8b4'; q.beginPath(); q.ellipse(x - 3, y, 3.4, f * .8, .5, 0, 7); q.ellipse(x + 3, y, 3.4, f * .8, -.5, 0, 7); q.fill(); q.fillStyle = '#4a3a28'; q.fillRect(x - .8, y - 3, 1.8, 7); }
      if (FS.sweep >= 0) { FS.sweep += dt / .8; if (FS.sweep > 1) FS.sweep = -1; else gloss(q, G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0, FS.sweep, 190, .95); }
      q.globalAlpha = 1; };

    /* ---- 입자(보드용): 종류마다 구운 조각 한 장 ---- */
    const QP = [], TR = [], RUN = [], GLN = [], PILE = new Float32Array(74); const qput = o => { if (QP.length < (RM ? 90 : 170)) QP.push(Object.assign({ t: 0, d: 0, vx: 0, vy: 0, g: 0, s: 4, life: .6, a: 1 }, o)); };
    const spark = (x, y, n, w, hh, c0, s, dl) => { for (let i = 0; i < n; i++) qput({ k: 'spk', c: Array.isArray(c0) ? c0[i % c0.length] : c0, x: x + R0(-w, w), y: y + R0(-hh, hh), s: (s || 9) * R0(.7, 1.3), life: R0(.4, .75), d: R0(0, dl || 0), vy: -8 }); };
    const thunder = () => { burst(.9, 60, .028); tone(54, .7, 'sine', .05); };
    const INKC = ['#1d4cab', '#cc2f28', '#1d7c47', '#22262e', '#5a6a9c'];
    /* 문지르는 동안: 도구마다 다른 반응. rem = 이번에 지운 글씨 양(0 이면 이미 깨끗한 자리) */
    const rubFx = (rem, dt) => { const T = WIPE_TOOLS[tool], hw = T.w / 2, hh = T.h / 2, dx = mx - FS.px, dy = my - FS.py, L = Math.hypot(dx, dy), on = inside(mx, my); if (!on) return; const k = Math.min(1, .35 + FS.sv / 1400), n = rem > 0 ? Math.min(3, 1 + (rem / 700 | 0)) : 0, ch = p => mathRandom() < p;
      const l = TR[TR.length - 1]; if (!l || Math.hypot(l.x - mx, l.y - my) > Math.max(9, T.w * .24)) { const m = l && FS.t - l.t < .06 ? Math.min(6, Math.floor(Math.hypot(l.x - mx, l.y - my) / Math.max(16, T.w * .36))) : 0; for (let i = 1; i <= m; i++) TR.push({ x: l.x + (mx - l.x) * i / (m + 1), y: l.y + (my - l.y) * i / (m + 1), t: FS.t, k: tool }); TR.push({ x: mx, y: my, t: FS.t, k: tool }); if (TR.length > 28) TR.splice(0, TR.length - 28); }
      if (tool === 'eraser' || tool === 'largeEraser') { for (let i = 0; i < n + 1 && n; i++) qput({ k: 'bit', c: INKC[Math.floor(R0(0, 5))], x: mx + R0(-hw, hw), y: my + hh * R0(.4, 1), vx: R0(-34, 34) - dx * 1.2, vy: R0(-46, 10), g: 520, s: R0(1.2, 2.6), life: 1.1 }); if (n && ch(.75)) qput({ k: 'puff', c: Math.floor(R0(0, 3)), x: mx + R0(-hw, hw), y: my + hh, vx: -dx * 2 + R0(-16, 16), vy: R0(-26, -6), s: R0(6, 12) * (tool === 'eraser' ? 1 : 1.35), life: R0(.4, .75), a: .5 }); }
      else if (tool === 'spray') { if (ch(.6 * k + .25)) qput({ k: 'drop', x: mx + R0(-hw, hw), y: my + R0(-hh, hh) * .8, vx: R0(-60, 90), vy: R0(-90, -20), g: 420, s: R0(3, 6), life: R0(.35, .6) }); if (ch(.4)) qput({ k: 'foam', x: mx + R0(-hw, hw) * .8, y: my + R0(-hh, hh) * .8, s: R0(9, 17), life: R0(.6, 1.1), vy: 5, a: .92 }); if (ch(dt * 5) && RUN.length < 14) RUN.push({ x: mx + R0(-22, 22), y: my + 10, y0: my + 10, v: R0(26, 60), t: 0, life: R0(1, 1.7), s: R0(3.4, 5) }); }
      else if (tool === 'cloth') { FS.rubT += L; if (FS.rubT > 26) { FS.rubT = 0; qput({ k: 'spk', c: ['sky', 'gold', 'sky'][Math.floor(R0(0, 3))], x: mx - dx * .6 + R0(-hw, hw), y: my - dy * .6 + R0(-hh, hh), s: R0(7, 13), life: R0(.35, .6), vy: -12 }); } }
      else { if (ch(.55 * k + .3)) qput({ k: 'bub', x: mx + R0(-hw, hw), y: my + R0(-hh, hh), vx: R0(-26, 26), vy: R0(-64, -18), s: R0(3.4, 9), life: R0(.6, 1.2) }); if (ch(.7)) qput({ k: 'foam', x: mx + R0(-hw, hw), y: my + R0(-hh, hh), s: R0(12, 23), life: R0(.45, .85), vy: 9, a: .95 }); }
      if (rem > 900 && ch(.4)) FXL.burst(mx, my + hh, 3, { k: 'ink', c: INKC, sp: 190, ang: -1.57, spread: 1.2, g: 560, life: .5, s: 2 });
      /* 방향을 바꿀 때마다: 방금 닦은 길을 따라 윤이 달림 + 도구 소리 */
      if (L > 1.5) { const ux = dx / L, uy = dy / L, turn = ux * FS.dir[0] + uy * FS.dir[1]; if (turn < -.2) endSeg(); FS.dir = [FS.dir[0] * .6 + ux * .4, FS.dir[1] * .6 + uy * .4]; const S0 = FS.seg, e = S0[S0.length - 1]; if (!e || Math.hypot(e[0] - mx, e[1] - my) > 12) S0.push([mx, my]); if (S0.length > 46) S0.shift(); } };
    const say = (s, col, px, life) => { FS.msg = { s, col, px, life, t: 0 }; };   // 받침대 앞 짧은 알림(한 번에 하나만)
    const pressFx = (x, y) => { FS.px = x; FS.py = y; FS.seg = [[x, y]]; FXL.ring(x, y, WIPE_TOOLS[tool].w * .8, 'blue', 4, .28); if (tool === 'cloth') spark(x, y, 4, 18, 14, 'sky', 9); else if (tool === 'sponge') for (let i = 0; i < 5; i++) qput({ k: 'bub', x: x + R0(-24, 24), y: y + R0(-14, 14), vy: R0(-60, -20), vx: R0(-40, 40), s: R0(4, 8), life: .7 }); else if (tool === 'spray') for (let i = 0; i < 6; i++) qput({ k: 'drop', x, y, vx: R0(-130, 130), vy: R0(-130, 10), g: 420, s: R0(3, 6), life: .5 }); else for (let i = 0; i < 4; i++) qput({ k: 'puff', c: i % 3, x: x + R0(-22, 22), y: y + 12, vx: R0(-40, 40), vy: R0(-20, 0), s: R0(7, 12), life: .45, a: .55 }); };
    const endSeg = () => { const P = FS.seg; FS.seg = []; if (P.length < 4) return; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (L < 70) return; if (GLN.length < 4) GLN.push({ P, t: 0, life: .26 + Math.min(.3, L / 2200), w: WIPE_TOOLS[tool].h * .28 }); if (FS.t - FS.squeak > .09) { FS.squeak = FS.t; const f = { eraser: 380, largeEraser: 300, spray: 1500, cloth: 1250, sponge: 560 }[tool] * R0(.94, 1.08); if (tool === 'cloth') { tone(f, .05, 'sine', .022); tone(f * 1.36, .05, 'sine', .018, .04); } else if (tool === 'sponge') { tone(f, .06, 'sine', .026); tone(f * .7, .05, 'sine', .02, .04); } else if (tool === 'spray') burst(.1, 4200, .02); else burst(.05, 900, .022); } };
    const pickFx = (k, was) => { const b = btns[k], i = WIPE_TOOL_IDS.indexOf(k); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); const x = 350 + i * 79, y = 470; FS.ghost = { k, x, y: 505, t: 0 }; const cl = { eraser: 'gold', largeEraser: 'gold', spray: 'sky', cloth: 'pink', sponge: 'mint' }[k]; spark(x, y - 6, 7, 38, 9, [cl, 'gold'], 10, .12); FXL.ring(x, y + 20, 62, cl === 'sky' ? 'blue' : cl === 'mint' ? 'green' : cl, 5, .35); for (let j = 0; j < 5; j++) { if (k === 'sponge') qput({ k: 'bub', x: x + R0(-28, 28), y: y - 4, vy: R0(-80, -40), s: R0(4, 9), life: R0(.5, .9) }); else if (k === 'spray') qput({ k: 'drop', x: x + R0(-24, 24), y: y - 4, vx: R0(-70, 70), vy: R0(-150, -80), g: 420, s: R0(4, 7), life: .6 }); else if (k !== 'cloth') qput({ k: 'puff', c: j % 3, x: x + R0(-26, 26), y: y - 2, vy: R0(-50, -20), s: R0(7, 13), life: .5, a: .6 }); } tone({ eraser: 440, largeEraser: 350, spray: 1180, cloth: 880, sponge: 620 }[k], .07, 'triangle', .035, .05); if (k === 'spray') burst(.1, 3600, .035); };

    /* ---- 진행: 구역(제목 · 칸 5개) 깨끗 · 25%마다 단계 ---- */
    let regOf = null; const regInit = () => { FS.regs = [{ n: '제목 줄', x: G.BX0, y: G.BY0, w: G.BX1 - G.BX0, h: G.GY - G.BY0 }, ...cells.map(([q, r]) => ({ n: ['왼쪽', '가운데', '오른쪽'][q] + (r ? ' 아래 칸' : ' 위 칸'), x: G.GX + q * G.CW, y: G.GY + r * G.CH, w: G.CW, h: G.CH }))]; regOf = new Int8Array(TXN * TYN).fill(-1); for (let ty = 0; ty < TYN; ty++) for (let tx = 0; tx < TXN; tx++) { const x = (tx + .5) * TS / R, y = (ty + .5) * TS / R; FS.regs.forEach((g, i) => { if (x >= g.x && x < g.x + g.w && y >= g.y && y < g.y + g.h) regOf[ty * TXN + tx] = i; }); } regSum(); for (const g of FS.regs) g.tot = g.left; };
    const regSum = () => { for (const g of FS.regs) g.left = 0; for (let i = 0; i < tileN.length; i++) if (tileN[i] && regOf[i] >= 0) FS.regs[regOf[i]].left += tileN[i]; };
    /* 「깨끗!」 글자(큰 도트 글꼴은 '끗'의 획이 뭉쳐서 본문 글꼴로 구움) */
    const CLN = [], CLK = [], clean = n => CLK[n] || (CLK[n] = (() => { const [k, q] = mkc(150, 60); q.font = `900 34px ${BODY}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; for (const [w, col] of [[13, '#ffffff'], [8, '#123a5c']]) { q.lineWidth = w; q.strokeStyle = col; q.strokeText('깨끗!', 75, 31); } q.fillStyle = LG(q, [0, 14, 0, 46], [['#ffffff', '#9fdcff'], ['#f2fdff', '#7fe6ff'], ['#f4fff8', '#8df2b4'], ['#fffce0', '#ffe27a'], ['#fff6d0', '#ffc64a'], ['#fff0f6', '#ff9cc4']][n]); q.fillText('깨끗!', 75, 31); return k; })());
    const regDone = (g, i) => { g.done = true; const n = FS.regN++, x = g.x + g.w / 2, y = g.y + g.h / 2 + 4, cc = ['blue', 'green', 'gold', 'gold', 'pink', 'pink'][n]; g.sw = 0; spark(x, y, 12 + n * 2, g.w * .42, g.h * .4, ['gold', 'sky', 'mint'], 13, .28); FXL.ring(x, y, 90, cc, 8, .5); FXL.ring(x, y, 60, 'gold', 4, .4); CLN.push({ x, y: y + 4, n, t: 0 }); FS.comets.push({ x, y, i: n, t: -.12 }); [784, 988, 1318].forEach((f, j) => tone(f * Math.pow(1.0595, n * 2), .11, 'triangle', .042, j * .055)); };
    const progress = () => { if (left === FS.left0 || FS.t < FS.regT) return; FS.regT = FS.t + .07; FS.left0 = left; regSum(); FS.regs.forEach((g, i) => { if (!g.done && g.tot > 150 && g.left <= g.tot * .03) regDone(g, i); });
      const s = left <= total * .25 ? 3 : left <= total * .5 ? 2 : left <= total * .75 ? 1 : 0; if (s > FS.stage) { FS.stage = s; FS.stT = 0; FS.sweep = 0; say(['', '4분의 1 지웠어요', '절반 지웠어요!', '조금만 더!'][s], ['', '#c8ecff', '#c4ffd4', '#ffe28a'][s], 17 + s * 2, 1.3); for (let i = 0; i < s; i++) { [523, 659, 784, 1046].slice(0, s + 1).forEach((f, j) => { if (!i) tone(f * (1 + s * .06), .13, 'triangle', .045, .1 + j * .07); }); } if (s > 1) for (const x of [70, 782]) spark(x < 426 ? 40 : 812, 250, 5 * s, 5, 160, ['gold', 'mint', 'pink'], 13, .4); hud.animate && !RM && hud.animate([{ transform: 'scale(1.09)' }, { transform: 'none' }], 240); } };

    /* ---- 그리기 ---- */
    const drawParts = (g, dt) => {
      for (let i = TR.length - 1; i >= 0; i--) { const p = TR[i], T = WIPE_TOOLS[p.k], u = (FS.t - p.t) / (p.k === 'sponge' || p.k === 'spray' ? .55 : .4); if (u >= 1) { TR.splice(0, i + 1); break; } g.globalAlpha = (1 - u) * .62; g.drawImage(FILM[p.k], p.x - T.w * .62, p.y - T.h * .62, T.w * 1.24, T.h * 1.24); }
      for (let i = RUN.length - 1; i >= 0; i--) { const p = RUN[i]; p.t += dt; const u = p.t / p.life; if (u >= 1) { RUN.splice(i, 1); continue; } p.y = Math.min(G.BY1 - 6, p.y + p.v * dt * (1 - u * .6)); g.globalAlpha = (1 - u) * .5; g.drawImage(WETS, p.x - p.s * .7, p.y0 - 4, p.s * 1.4, p.y - p.y0 + 8); g.globalAlpha = Math.min(1, (1 - u) * 2); g.drawImage(DROP, p.x - p.s, p.y - p.s * 1.6, p.s * 2, p.s * 2.75); }
      for (let i = GLN.length - 1; i >= 0; i--) { const G0 = GLN[i], P = G0.P; G0.t += dt; const u = G0.t / G0.life; if (u >= 1.25) { GLN.splice(i, 1); continue; } const n = P.length - 1, e = Math.min(n, u * n), b = Math.max(0, (u - .3) * n); if (e > b) { const p0 = P[Math.floor(b)], p1 = P[Math.min(n, Math.ceil(e))], L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L > 6) { const hh = G0.w + 12; g.save(); g.translate(p0[0], p0[1] - 3); g.rotate(Math.atan2(p1[1] - p0[1], p1[0] - p0[0])); g.globalAlpha = Math.min(1, (1.25 - u) * 3); g.drawImage(BEAM, 0, -hh / 2, L, hh); g.restore(); } } if (u < 1) { const h0 = P[Math.min(n, Math.round(e))], s = 17; g.globalAlpha = 1; g.drawImage(SPK.sky, h0[0] - s, h0[1] - 3 - s, s * 2, s * 2); } }
      for (let i = QP.length - 1; i >= 0; i--) { const p = QP[i]; if (p.d > 0) { p.d -= dt; continue; } p.t += dt; const u = p.t / p.life; if (u >= 1) { QP.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.k === 'bit') { if (p.y > 433 && p.x > 62 && p.x < 790 && p.vy > 0) { const b = Math.floor((p.x - 60) / 10); PILE[b] = Math.min(4.5, PILE[b] + .3); QP.splice(i, 1); continue; } g.globalAlpha = Math.min(1, (1 - u) * 3); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); }
        else if (p.k === 'puff') { const s = p.s * (1 + u * 1.5); g.globalAlpha = (1 - u) * p.a; g.drawImage(PUFF[p.c], p.x - s, p.y - s * .8, s * 2, s * 1.6); }
        else if (p.k === 'spk') { const s = p.s * Math.sin(Math.PI * Math.min(1, u * 1.1 + .06)); g.globalAlpha = 1; g.drawImage(SPK[p.c], p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'bub') { const pop = u > .86, s = p.s * (pop ? 1.35 : 1); g.globalAlpha = pop ? .45 : 1; const wx0 = Math.sin(FS.t * 5 + p.s * 9) * 3; g.drawImage(BUB, p.x - s + wx0, p.y - s, s * 2, s * 2); }
        else if (p.k === 'drop') { g.globalAlpha = Math.min(1, (1 - u) * 2.4); g.drawImage(DROP, p.x - p.s * .7, p.y - p.s, p.s * 1.4, p.s * 1.95); }
        else { const s = p.s * (.8 + .25 * Math.min(1, u * 5)) * (1 - .3 * u); g.globalAlpha = (1 - u) * p.a; g.drawImage(FOAM, p.x - s, p.y - s * .75, s * 2, s * 1.5); } }
      g.globalAlpha = 1; };
    const edgeAt = u => { const w = 772, hh = 366, L = 2 * (w + hh); let d = ((u % 1) + 1) % 1 * L; if (d < w) return [40 + d, 64]; d -= w; if (d < hh) return [812, 64 + d]; d -= hh; if (d < w) return [812 - d, 430]; return [40, 430 - (d - w)]; };
    const SCOL = ['', '#4ab4ff', '#3fd68a', '#ffc02e'];
    const drawHud = (g, dt) => {   // 별판 · 테두리 불빛 · 속도계 · 가루 더미
      g.fillStyle = 'rgba(96,104,124,.9)'; for (let i = 0; i < 74; i++) if (PILE[i] > .2) g.fillRect(60 + i * 10, 435 - PILE[i], 10.4, PILE[i] + 1);
      FS.stT += dt; if (FS.stage) { const a = .55 + .45 * Math.max(0, 1 - FS.stT) + .1 * Math.sin(FS.t * 4); g.globalAlpha = Math.min(1, a); g.strokeStyle = SCOL[FS.stage]; g.lineWidth = 3.4; g.strokeRect(40, 64, 772, 366); g.globalAlpha = 1; const n = FS.stage * 3, sp = FS.stT < 1.1 ? .7 : .09; FS.run = (FS.run || 0) + dt * sp; for (let i = 0; i < n; i++) { const [x, y] = edgeAt(FS.run + i / n), s = FS.stT < 1.1 ? 15 : 9; g.drawImage(SPK[['', 'sky', 'mint', 'gold'][FS.stage]], x - s, y - s, s * 2, s * 2); } }
      if (FS.msg) { const m = FS.msg; m.t += dt; if (m.t > m.life) FS.msg = null; else { const k = Math.min(1, m.t / .13), z = k < 1 ? .6 + .6 * k : 1 + .2 * Math.max(0, 1 - (m.t - .13) / .12); g.save(); g.globalAlpha = Math.min(1, (m.life - m.t) * 4); g.translate(426, 447); g.scale(z, z); FXL.label(g, m.s, 0, 0, m.px, m.col); g.restore(); } }
      g.drawImage(PLATE, PLX - 78, PLY - 16, 156, 32); for (let i = 0; i < FS.regN; i++) { const g0 = FS.lampT && FS.lampT[i]; if (g0 == null) continue; const k = Math.max(0, 1 - (FS.t - g0) / .3), s = 20 * (1 + k * .9); g.drawImage(STAR, LAMPX(i) - s, PLY - s, s * 2, s * 2); }
      for (let i = FS.comets.length - 1; i >= 0; i--) { const m = FS.comets[i]; m.t += dt; if (m.t < 0) continue; const u = Math.min(1, m.t / .34), e = u * u * (3 - 2 * u), X = LAMPX(m.i), q = v => { const w = 1 - v; return [w * w * m.x + 2 * w * v * (m.x + (X > m.x ? -60 : 60)) + v * v * X, w * w * m.y + 2 * w * v * (Math.min(m.y, 90) - 20) + v * v * PLY]; }; for (let j = 6; j >= 0; j--) { const [x, y] = q(Math.max(0, e - j * .05)), s = 15 - j * 1.6; g.globalAlpha = 1 - j * .13; g.drawImage(j ? BLUE : STAR, x - s, y - s, s * 2, s * 2); } g.globalAlpha = 1; if (u >= 1) { FS.comets.splice(i, 1); (FS.lampT = FS.lampT || [])[m.i] = FS.t; FXL.ring(X, PLY, 30, 'gold', 4, .35); spark(X, PLY, 5, 16, 10, 'gold', 8); tone(1046 + m.i * 120, .08, 'triangle', .035); } }
      const lv = !down || FS.sv < 160 ? 0 : FS.sv < 620 ? 1 : FS.sv < 1250 ? 2 : 3; if (lv >= FS.slv) { FS.slv = lv; FS.slT = FS.t; } else if (FS.t - (FS.slT || 0) > .32) { FS.slv = lv; FS.slT = FS.t; } g.drawImage(GAUGE, SPX - 68, SPY - 57, 136, 88); const a = Math.PI * (1 + clamp(FS.sv / 1900, 0, 1)) + (FS.slv === 3 ? Math.sin(FS.t * 60) * .03 : 0); g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(SPX, SPY); g.lineTo(SPX + Math.cos(a) * 33, SPY + Math.sin(a) * 33); g.stroke(); g.fillStyle = '#ffd86a'; g.beginPath(); g.arc(SPX, SPY, 5, 0, 7); g.fill(); g.drawImage(GTX[FS.slv], SPX - 55, SPY + 3, 110, 20); };
    /* 빨간 칸 경고: 가까울수록 진한 줄무늬 테두리 · 떨림선 · 화면 가장자리 붉은빛(글씨가 없는 간격 안에만 그림) */
    const drawAlert = (g, dt) => { let to = 0; if (!done && inBoard) { const T = WIPE_TOOLS[tool], ddx = Math.max(PX - (mx + T.w / 2), mx - T.w / 2 - PX - PW), ddy = Math.max(PY - (my + T.h / 2), my - T.h / 2 - PY - PH), d = Math.max(ddx, ddy); to = d < 0 ? 1 : clamp(1 - d / 34, 0, 1) * .75; } FS.alert += (to - FS.alert) * Math.min(1, dt * 14); const a = FS.alert; if (a < .03) return;
      const hot = to === 1, p = hot ? 1.6 * Math.sin(FS.t * 38) : 0, x = PX - 6 + p, y = PY - 6, w = PW + 12, hh = PH + 12; g.globalAlpha = Math.min(1, a * 1.25); g.lineWidth = 7; g.strokeStyle = '#ffcf2e'; g.strokeRect(x, y, w, hh); g.setLineDash([11, 11]); g.lineDashOffset = -FS.t * (hot ? 70 : 24); g.strokeStyle = '#c81e14'; g.strokeRect(x, y, w, hh); g.setLineDash([]); g.lineWidth = 1.6; g.strokeStyle = '#7a0f08'; g.strokeRect(x - 3.6, y - 3.6, w + 7.2, hh + 7.2);
      if (a > .35) { g.strokeStyle = '#e0261a'; g.lineWidth = 2.6; g.lineCap = g.lineJoin = 'round'; const n = hot ? 3 : 2; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const X = (s < 0 ? PX - 12.5 : PX + PW + 12.5) + s * (i * 2.4), Y = PY + PH * (.22 + .28 * i), j = Math.sin(FS.t * 40 + i * 2) * 2.4; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(X + (k % 2 ? 2.6 : -2.6), Y + k * 5 + j); g.stroke(); } }
      if (hot && down) { FXL.edge(g, '255,40,30', .28 + .12 * Math.sin(FS.t * 20)); if (FS.t - (FS.buzT || 0) > .16) { FS.buzT = FS.t; tone(330, .05, 'square', .018); } } g.globalAlpha = 1; };
    const drawTool = (g, dt) => { const T = WIPE_TOOLS[tool], hw = T.w / 2, hh = T.h / 2;
      if (tool === 'spray' && down) { const k = MIST[Math.floor(FS.t * 24) % 2]; g.globalAlpha = .92; g.drawImage(k, mx - hw - 14, my - 42, 80, 84); g.globalAlpha = 1; }
      if (down && FS.slv === 3 || FS.slv === 2 && down) { const an = Math.atan2(FS.dir[1], FS.dir[0]), n = FS.slv === 3 ? 6 : 3; g.save(); g.translate(mx, my); g.rotate(an); for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * (T.h * .8 / n + 2), l = 60 + 50 * Math.abs(Math.sin(i * 7 + FS.t * 17)); g.globalAlpha = .9; g.drawImage(STRK, -hw - l, o - 2.6, l, 5.2); } g.restore(); g.globalAlpha = 1; } };
    const drawGhost = (g, dt) => { const m = FS.ghost; if (!m) return; m.t += dt; const u = m.t / .2; if (u >= 1 || !inBoard) { FS.ghost = null; return; } const im = IM[m.k], w = WIPE_TOOL_IMG[m.k].dw, hh = im && im.naturalWidth ? w * im.naturalHeight / im.naturalWidth : 0; if (!hh) return; for (let j = 0; j < 3; j++) { const e = Math.max(0, u - j * .14), x = m.x + (mx - m.x) * e, y = m.y + (my - m.y) * e; g.globalAlpha = .55 - j * .16; g.drawImage(im, x - w / 2, y - hh / 2, w, hh); } g.globalAlpha = 1; };

    /* ---- 끝 장면 ---- */
    const lastOf = (st, why) => { if (TST) window.__wipeLast = { st, map: mi, mood: MD.n, why, t: +(FS.t - FS.t0).toFixed(1), pct: +(left / total * 100).toFixed(1), left: +((c.limit - c.elapsed()) / 1000).toFixed(2) }; };
    const SIDS = ['02', '03', '04', '05', '06', '07', '08', '09', '10'], SNM = ['김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양']; let si = TST && TST.staff != null && SIDS.includes(String(TST.staff)) ? SIDS.indexOf(String(TST.staff)) : Math.floor(mathRandom() * 9), ACT = null; if (!(TST && TST.staff != null) && si === window.__wipeWho) si = (si + 1 + Math.floor(mathRandom() * 8)) % 9; window.__wipeWho = si; staffParts(SIDS[si], 420, p => { ACT = p; });
    /* 성공: 윤 → 한 걸음 물러나 회의실 전체 → 손글씨 · 직원 인사 */
    const WK = .66, WO = [28 - G.FX0 * WK, 50 - G.FY0 * WK], WWIN = [584, 40, 244, 214], FEET = [708, 522]; let WIDE = null;
    const bakeWide = () => { const [k, g] = mkc(LW, LH); g.fillStyle = LG(g, [0, 0, 0, 380], MD.wall); g.fillRect(0, 0, LW, 384); g.fillStyle = MD.ceil; g.fillRect(0, 0, LW, 12); [170, 430].forEach((x, i) => { const on = lampOn(i); g.fillStyle = mi === 4 ? '#3a4054' : '#8d8a84'; g.fillRect(x - 70, 0, 140, 9); g.fillStyle = on ? '#fff' : mi === 4 ? '#262b3a' : '#d5d2c8'; g.fillRect(x - 66, 2, 132, 5); if (on) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = RG(g, [x, 8, 4, x, 14, 260], [[0, 'rgba(214,232,210,.55)'], [.4, 'rgba(120,140,130,.25)'], [1, 'rgba(120,140,150,0)']]); g.fillRect(0, 0, LW, 380); g.restore(); } });
      const fr = ['#fffaf0', '#8a4a44', '#8b9ab4', '#ffffff', '#454d63'][mi], [wx0, wy, ww, wh] = WWIN; g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(wx0 - 8, wy - 4, ww + 20, wh + 20); g.fillStyle = fr; g.fillRect(wx0 - 9, wy - 9, ww + 18, wh + 18); paintSky(g, wx0, wy, ww, wh, true, true); g.fillStyle = fr; g.fillRect(wx0 + ww / 2 - 4, wy, 8, wh); g.fillRect(wx0, wy + wh * .36, ww, 6); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(wx0, wy, ww, 3); g.fillStyle = fr; g.fillRect(wx0 - 16, wy + wh + 6, ww + 32, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(wx0 - 16, wy + wh + 15, ww + 32, 3); const bl = [['#fffdf2', '#e6d9b4'], ['#ffce94', '#a85a4c'], ['#8da0be', '#4a5a78'], ['#f4f8ff', '#b4c2dc'], ['#3c455c', '#1e2434']][mi]; for (let i = 0; i < 4; i++) { g.fillStyle = LG(g, [0, wy + i * 7, 0, wy + i * 7 + 6], bl); g.fillRect(wx0, wy + i * 7, ww, 5.6); }
      g.fillStyle = LG(g, [0, 384, 0, LH], [['#cfa06a', '#a87844'], ['#a05a3e', '#6a3228'], ['#4a5068', '#2c3042'], ['#a9a4b0', '#837c8c'], ['#262a3a', '#14161f']][mi]); g.fillRect(0, 384, LW, LH - 384); g.strokeStyle = 'rgba(20,10,8,.2)'; g.lineWidth = 1.4; for (const y of [398, 418, 446, 484, 530]) { g.beginPath(); g.moveTo(0, y); g.lineTo(LW, y); g.stroke(); } for (let i = -9; i <= 9; i++) { g.beginPath(); g.moveTo(426 + i * 62, 384); g.lineTo(426 + i * 118, LH); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 374, LW, 11); g.fillStyle = fr; g.fillRect(0, 370, LW, 10);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = ['rgba(255,232,160,.42)', 'rgba(255,150,70,.36)', 'rgba(110,150,210,.16)', 'rgba(200,220,250,.3)', 'rgba(120,140,190,.12)'][mi]; for (const x of [574, 694]) { g.beginPath(); g.moveTo(x, 392); g.lineTo(x + 104, 392); g.lineTo(x + 54, 540); g.lineTo(x - 62, 540); g.fill(); } g.restore();
      /* 지금 이 판의 보드를 그대로 줄여 벽에 */
      const bx = (x, y, w, hh, r) => { g.save(); if (r) { g.beginPath(); g.roundRect(WO[0] + x * WK, WO[1] + y * WK, w * WK, hh * WK, r * WK); g.clip(); } for (const im of [bgC, prC, topC]) g.drawImage(im, x * R, y * R, w * R, hh * R, WO[0] + x * WK, WO[1] + y * WK, w * WK, hh * WK); g.restore(); }; g.imageSmoothingQuality = 'high'; g.fillStyle = 'rgba(20,12,16,.28)'; g.beginPath(); g.roundRect(WO[0] + G.FX0 * WK + 5, WO[1] + G.FY0 * WK + 9, 784 * WK, 384 * WK, 8); g.fill(); bx(G.FX0 + 26, G.FY1 - 2, G.FX1 - G.FX0 - 52, 16, 4); bx(284, G.FY0 - 9, 32, 17, 3); bx(536, G.FY0 - 9, 32, 17, 3); bx(G.FX0, G.FY0, G.FX1 - G.FX0, G.FY1 - G.FY0, 9);
      bx(G.BX1, 107, 14, 82); /* 화분 */ g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(560, 428, 30, 7, 0, 0, 7); g.fill(); const lf = ['#4aa055', '#7c7a3c', '#2c5a52', '#4f8c78', '#1e3c38'][mi]; for (let i = 0; i < 9; i++) { g.save(); g.translate(560, 396); g.rotate(-1.15 + i * .29); g.fillStyle = lf; g.globalAlpha = i % 2 ? 1 : .8; g.beginPath(); g.ellipse(0, -36, 7, 32, 0, 0, 7); g.fill(); g.restore(); } g.fillStyle = LG(g, [540, 0, 582, 0], [['#fff6e2', '#d8c49c'], ['#f2a878', '#a4583c'], ['#7f8fa8', '#4c5a72'], ['#ffffff', '#b8c6de'], ['#5a6278', '#2a3042']][mi]); g.beginPath(); g.moveTo(538, 390); g.lineTo(583, 390); g.lineTo(577, 429); g.lineTo(544, 429); g.fill(); return k; };
    /* 손글씨 「퇴근!」: 획 순서대로 마커가 지나감(보드 좌표) */
    let HW = null, HWN = 0; const mkHand = () => { const cy = pc[1] === 0 ? 331 : 192, S0 = 1.04, r = lcg(29), out = [], ch = (ox, L) => L.forEach(p => { const q = []; for (let i = 0; i < p.length - 1; i++) { const n = Math.max(2, Math.round(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 6)); for (let j = i ? 1 : 0; j <= n; j++) { const u = j / n; q.push([ox + (p[i][0] + (p[i + 1][0] - p[i][0]) * u + (r() - .5) * 1.1) * S0, cy - 50 * S0 + (p[i][1] + (p[i + 1][1] - p[i][1]) * u + Math.sin(u * 3.14) * 1.6 + (r() - .5) * 1.1) * S0]); } } out.push({ q, col: M.B }); });
      ch(296, [[[10, 13], [49, 11]], [[12, 13], [11, 56], [51, 53]], [[12, 34], [47, 32]], [[31, 60], [31, 78]], [[4, 80], [63, 76]], [[78, 2], [79, 99]]]); ch(410, [[[18, 13], [80, 11], [73, 42]], [[4, 57], [96, 54]], [[24, 68], [24, 95], [84, 92]]]); ch(526, [[[14, 4], [12, 64]], [[11, 86], [13, 88]]]); const x = 292, y = cy + 60 * S0; out.push({ q: rN(34, i => [x + i * 7.9, y + Math.sin(i * .62) * 3.4 - i * .22]), col: M.R }); HW = out; HWN = HW.reduce((s, p) => s + p.q.length, 0); };
    const drawHand = (g, u) => { let n = Math.floor(HWN * u), tip = null; g.lineCap = g.lineJoin = 'round'; for (const p of HW) { if (n <= 0) break; const m = Math.min(p.q.length, n); g.strokeStyle = p.col; g.lineWidth = 9.5; g.beginPath(); g.moveTo(...p.q[0]); for (let i = 1; i < m; i++) g.lineTo(...p.q[i]); g.stroke(); tip = [p.q[m - 1], p.col]; n -= p.q.length; } if (tip && u < 1) { const [[x, y], col] = tip; g.save(); g.translate(x, y); g.rotate(.62); g.fillStyle = '#26282f'; g.fillRect(-2.5, -8, 5, 8); g.fillStyle = '#f6f5f0'; g.strokeStyle = '#33363f'; g.lineWidth = 2; g.beginPath(); g.roundRect(-8, -84, 16, 77, 4); g.fill(); g.stroke(); g.fillStyle = col; g.fillRect(-8, -40, 16, 14); g.beginPath(); g.roundRect(-8, -84, 16, 16, 4); g.fill(); g.restore(); } };
    const HELLO = ['새 보드 같아요!', '반짝반짝하네요!', '보드가 눈부셔요!', '이제 같이 퇴근해요!'][Math.floor(mathRandom() * 4)];
    const drawWin = (g, dt) => { const w = FS.win; if (w < .62) { g.globalAlpha = 1; gloss(g, G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0, w / .55, 300, 1); if (w > .08) gloss(g, G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0, w / .55 - .22, 110, .8); }
      if (w <= .44 || !WIDE) return; const u = clamp((w - .56) / .4, 0, 1), e = u * u * (3 - 2 * u), s = 1 / WK + (1 - 1 / WK) * e, tx = -WO[0] / WK * (1 - e), ty = -WO[1] / WK * (1 - e); if (u >= 1 && !FS.hid) { FS.hid = 1; for (const k of [bgC, ambC, inkC, prC, topC]) k.style.visibility = 'hidden'; }
      g.save(); g.setTransform(R * s, 0, 0, R * s, R * tx, R * ty); g.imageSmoothingQuality = 'low'; g.globalAlpha = Math.min(1, (w - .44) / .12); g.drawImage(WIDE, 0, 0, LW, LH); if (wx.length) skyFx(g, ...WWIN, 52);
      g.translate(...WO); g.scale(WK, WK); if (w > .95) drawHand(g, clamp((w - .95) / .8, 0, 1)); if (w > 1.75) { gloss(g, G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0, (w - 1.75) / .6, 220, .75); }
      if (w > 1.1) { const k = clamp((w - 1.1) / .16, 0, 1), z = 1.6 - .6 * k; g.globalAlpha = k; g.strokeStyle = '#1fa45c'; g.lineWidth = 6; g.beginPath(); g.roundRect(PX - 5, PY - 5, PW + 10, PH + 10, 8); g.stroke(); g.translate(PX + PW - 4, PY + 4); g.scale(z, z); g.fillStyle = '#1fa45c'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fill(); g.stroke(); g.lineWidth = 6; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-8, 1); g.lineTo(-2, 7); g.lineTo(9, -7); g.stroke(); } g.restore(); };
    const drawStaff = g => { const w = FS.win; if (w < .97 || !ACT) return; const a = clamp((w - .97) / .15, 0, 1), t = Math.max(0, w - 1.1), hop = !RM && t < 1.05 ? Math.round(Math.abs(Math.sin(t * 6)) * 18) : 0, bx = FEET[0] * R, by = FEET[1] * R; g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(14,8,14,.38)'; g.beginPath(); g.ellipse(FEET[0], FEET[1] - 1, 44 - hop * .5, 8, 0, 0, 7); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); for (const n of ['l', 'r', 'u']) g.drawImage(ACT[n].c, bx + ACT[n].x, by + ACT[n].y - hop); g.restore();
      if (w > 1.2) { const k = clamp((w - 1.2) / .12, 0, 1); g.save(); g.translate(FEET[0], 292); g.scale(k, k); g.font = `800 16px ${BODY}`; const tw = Math.ceil(g.measureText(HELLO).width) + 28; g.fillStyle = '#fffaf0'; g.strokeStyle = '#2a2018'; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.roundRect(-tw / 2, -37, tw, 34, 10); g.stroke(); g.fill(); g.beginPath(); g.moveTo(-9, -5); g.lineTo(0, 9); g.lineTo(9, -5); g.stroke(); g.fill(); g.fillStyle = '#2a2018'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(HELLO, 0, -19); g.restore(); g.globalAlpha = k; g.fillStyle = '#2a2018'; g.beginPath(); g.roundRect(FEET[0] + 66, FEET[1] - 22, 62, 22, 5); g.fill(); g.strokeStyle = '#ffe9b8'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#ffe9b8'; g.font = `800 13px ${BODY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(SNM[si], FEET[0] + 97, FEET[1] - 10.5); g.globalAlpha = 1; } };
    const overAll = k => { root.classList.add('wpx-over', k); down = false; endSeg(); FS.ghost = FS.msg = null; FS.comets.length = 0; FXL.clear(); GLN.length = QP.length = CLN.length = 0; };
    const winScene = () => { overAll('wpx-w'); FS.win = 0; FS.regs.forEach(g => { g.done = true; }); spark(426, 247, 34, 360, 160, ['gold', 'sky', 'mint', 'pink'], 15, .4); inkC.style.cssText = 'transition:opacity .3s;opacity:0'; [523, 784, 1046].forEach((f, i) => tone(f, .4, 'sine', .03, i * .04)); const sec = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000)); doneSay.textContent = dmgHit ? '“내 메모를 조금 스쳤군. 이번엔 봐주지.”' : '“내 메모는 한 글자도 안 건드렸군. 잘했네!”'; doneSub.textContent = `${sec}초 남기고 ${design.name} 보드 정리 끝`;
      cue(.06, () => { try { mkHand(); WIDE = bakeWide(); } catch (e) { console.error('wipe 넓은 방', e); } }); cue(.56, () => { burst(.3, 700, .03); tone(262, .22, 'sine', .03); }); for (let i = 0; i < 6; i++) cue(.97 + i * .13, () => { tone(1150 + R0(-120, 160), .05, 'sine', .018); burst(.05, 3000, .012); }); cue(1.12, () => { doneEl.classList.add('on'); tone(988, .1, 'triangle', .05); tone(1318, .16, 'triangle', .05, .08); }); cue(1.2, () => { FXL.confetti(300, 60, RM ? 8 : 34, 480, 40); FXL.confetti(700, 60, RM ? 4 : 18, 220, 40); }); cue(1.75, () => { snd.done(); spark(290, 180, 20, 235, 110, ['gold', 'sky', 'pink'], 12, .4); FXL.confetti(320, 40, RM ? 0 : 22, 520, 20); });
      c.after(2700, () => { lastOf('won', ''); c.win(); }); };
    /* 실패: 지운 자리를 확대(원래 메모 → 지금) + 화난 지부장 */
    const failScene = msg => { done = true; c.pause(true); overAll('wpx-b'); FS.bad = 0; FS.shk = 1; tone(196, .22, 'sawtooth', .05); tone(147, .34, 'sawtooth', .05, .16); burst(.25, 500, .06);
      const gw = Math.ceil(PIN[2] / 2), gh = Math.ceil(PIN[3] / 2), mk0 = document.createElement('canvas'); mk0.width = gw; mk0.height = gh; const mq = mk0.getContext('2d'), id = mq.createImageData(gw, gh); let sx = 0, sy = 0, n = 0; for (let i = 0; i < dmgGrid.length; i++) if (dmgGrid[i]) { id.data[i * 4] = 226; id.data[i * 4 + 1] = 34; id.data[i * 4 + 2] = 24; id.data[i * 4 + 3] = 255; sx += i % gw; sy += Math.floor(i / gw); n++; } mq.putImageData(id, 0, 0); FS.mask = mk0;
      const ex = PIN[0] + (n ? sx / n : gw / 2) * 2, ey = PIN[1] + (n ? sy / n : gh / 2) * 2, vw = 122, vh = vw * 122 / 176, X = clamp(ex - vw / 2, PX - 6, PX + PW + 6 - vw), Y = clamp(ey - vh / 2, PY - 6, PY + PH + 6 - vh); FS.hit0 = [ex, ey];
      const fig = (cap, now) => { const k = h('canvas', { width: 352, height: 244 }), q = k.getContext('2d'), z = 352 / vw; q.imageSmoothingQuality = 'high'; q.drawImage(bgC, X * R, Y * R, vw * R, vh * R, 0, 0, 352, 244); if (now) { q.globalAlpha = .3; q.drawImage(mk0, (PIN[0] - X) * z, (PIN[1] - Y) * z, gw * 2 * z, gh * 2 * z); q.globalAlpha = 1; } q.drawImage(now ? prC : FS.pr0, (now ? X : X - PX + 8) * R, (now ? Y : Y - PY + 8) * R, vw * R, vh * R, 0, 0, 352, 244); if (now) { q.strokeStyle = '#e0261a'; q.lineWidth = 7; q.setLineDash([16, 11]); q.beginPath(); q.ellipse((ex - X) * z, (ey - Y) * z, 64, 48, 0, 0, 7); q.stroke(); } return h('figure', { class: 'wpx-fig' + (now ? ' no' : '') }, k, h('figcaption', null, cap)); };
      const near = FS.memo.slice().sort((a, b) => Math.abs(a.y - ey) - Math.abs(b.y - ey))[0], what = near && ey > PY + 42 ? near.s : '지우지 마시오!'; const card = h('div', { class: 'wpx-card', style: `left:116px;top:${pc[1] === 0 ? 292 : 74}px;width:620px;height:178px` }, fig('원래 메모', false), h('i', { class: 'wpx-arr' }), fig('지워진 자리', true), h('div', { class: 'wpx-tx', style: 'text-align:center' }, h('div', { style: 'display:flex;justify-content:center' }, bossBox('angry', 92)), h('p', { style: 'font-size:14px;margin-top:6px' }, ['내 메모는 빼라고 했네!', '빨간 칸은 놔두랬지!', '그건 지우면 안 되네!'][Math.floor(mathRandom() * 3)])));
      cue(.42, () => { root.append(card); tone(330, .08, 'square', .04); tone(247, .12, 'square', .04, .08); }); for (const s of [.9, 1.5]) cue(s, () => tone(220, .1, 'square', .025)); const why = what === '지우지 마시오!' ? msg : `지부장의 중요 메모를 지웠습니다!\n지워진 메모: ${what}`; c.after(2600, () => { lastOf('fail', why); c.fail(why); }); };
    /* 시간 초과: 남은 낙서를 묶어 자리마다 표시 */
    const pctOf = v => { const p = v / total * 100; return p < 10 ? p.toFixed(1) : String(Math.round(p)); };
    const timeScene = () => { done = true; c.pause(true); overAll('wpx-t'); FS.time = 0; [784, 659, 523, 392].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .12)); tone(98, .4, 'sine', .07, .5); upd(); regSum(); const seen = new Uint8Array(tileN.length), out = []; for (let i = 0; i < tileN.length; i++) { if (seen[i] || tileN[i] < 8) continue; const st = [i]; seen[i] = 1; const b = { x0: 99, y0: 99, x1: 0, y1: 0, n: 0 }; while (st.length) { const j = st.pop(), tx = j % TXN, ty = Math.floor(j / TXN); b.n += tileN[j]; b.x0 = Math.min(b.x0, tx); b.y0 = Math.min(b.y0, ty); b.x1 = Math.max(b.x1, tx); b.y1 = Math.max(b.y1, ty); for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const a = tx + dx, e = ty + dy, k = e * TXN + a; if (a >= 0 && e >= 0 && a < TXN && e < TYN && !seen[k] && tileN[k] >= 8 && regOf[k] === regOf[i]) { seen[k] = 1; st.push(k); } } } out.push(b); }
      const s0 = TS / R; FS.boxes = out.sort((a, b) => b.n - a.n).slice(0, 14).map(b => ({ x: Math.max(48, b.x0 * s0 - 2), y: Math.max(72, b.y0 * s0 - 2), x1: Math.min(804, (b.x1 + 1) * s0 + 2), y1: Math.min(422, (b.y1 + 1) * s0 + 2), n: b.n, s: b.n / total >= .01 ? pctOf(b.n) + '%' : '' }));
      const big = FS.regs.slice().sort((a, b) => b.left - a.left)[0], card = h('div', { class: 'wpx-card', style: 'left:176px;top:446px;width:500px;height:98px;padding:6px 14px' }, bossBox('sus', 64), h('div', { class: 'wpx-tx' }, h('b', { style: 'font-size:24px' }, `시간 초과! ${pctOf(left)}% 남음`), h('p', { style: 'margin-top:3px;font-size:14px' }, ['아직 글씨가 보이는데?', '다음 회의가 코앞이네!', '이건 덜 지운 걸세.'][Math.floor(mathRandom() * 3)]), h('small', null, '남은 낙서가 3% 아래로 내려가야 끝납니다'))); root.append(card);
      const why = `시간 초과! 낙서가 ${pctOf(left)}% 남았습니다.\n가장 많이 남은 곳: ${big ? big.n : '보드'}`; c.after(2700, () => { lastOf('fail', why); c.fail(why); }); };
    const drawBad = g => { const b = FS.bad, a = Math.min(1, b * 6); g.globalAlpha = .5 * a; for (const [x, y, w, hh] of [[0, 0, LW, PY - 8], [0, PY + PH + 8, LW, LH - PY - PH - 8], [0, PY - 8, PX - 8, PH + 16], [PX + PW + 8, PY - 8, LW - PX - PW - 8, PH + 16]]) g.drawImage(SHADE, x, y, w, hh); g.globalAlpha = 1; if (FS.mask) { g.globalAlpha = .34 + .2 * Math.sin(FS.t * 9); g.imageSmoothingEnabled = true; g.drawImage(FS.mask, PIN[0], PIN[1], FS.mask.width * 2, FS.mask.height * 2); g.globalAlpha = 1; } const p = 2.5 * Math.sin(FS.t * 9); g.strokeStyle = '#ffcf2e'; g.lineWidth = 7; g.strokeRect(PX - 5 - p, PY - 5 - p, PW + 10 + p * 2, PH + 10 + p * 2); g.setLineDash([12, 12]); g.lineDashOffset = -FS.t * 40; g.strokeStyle = '#d2241a'; g.strokeRect(PX - 5 - p, PY - 5 - p, PW + 10 + p * 2, PH + 10 + p * 2); g.setLineDash([]);
      if (b > .1 && FS.hit0) { const k = Math.min(1, (b - .1) / .16), [x, y] = FS.hit0, s = 26 * (2 - k); g.globalAlpha = k; g.lineCap = 'round'; for (const [w, col] of [[14, '#fff'], [8, '#e0261a']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, s * 1.35, s, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; } FXL.edge(g, '255,40,30', a * (.42 + .16 * Math.sin(FS.t * 9))); };
    const drawTime = g => { const b = FS.time; FXL.edge(g, '60,20,40', Math.min(.4, b * 1.4)); FS.boxes.forEach((m, i) => { const k = clamp((b - .2 - i * .05) / .16, 0, 1); if (!k) return; if (!m.hit) { m.hit = 1; tone(520 + i * 30, .04, 'triangle', .02); } const p = 6 * (1 - k) + 1.6 * Math.sin(FS.t * 8 + i); g.globalAlpha = k; for (const [w, col] of [[6.5, 'rgba(255,255,255,.95)'], [3.6, i % 2 ? '#ff7a00' : '#f04a1a']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.roundRect(m.x - p, m.y - p, m.x1 - m.x + p * 2, m.y1 - m.y + p * 2, 8); g.stroke(); } g.globalAlpha = 1; }); FS.boxes.forEach((m, i) => { const k = clamp((b - .26 - i * .05) / .14, 0, 1); if (!k) return; g.globalAlpha = k; if (m.s) { const top = m.y < 96, x = clamp(top ? m.x1 + 34 : m.x1 - 20, 70, 776), y = top ? m.y + 14 : m.y - 3; g.fillStyle = '#c8300f'; g.beginPath(); g.roundRect(x - 26, y - 11, 52, 21, 6); g.fill(); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; g.font = `800 14px ${BODY}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m.s, x, y); } g.globalAlpha = 1; }); };

    const drawClean = (g, dt) => { for (let i = CLN.length - 1; i >= 0; i--) { const p = CLN[i]; p.t += dt; if (p.t > .95) { CLN.splice(i, 1); continue; } const k = Math.min(1, p.t / .14), z = (k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12)) * (.92 + p.n * .05); g.globalAlpha = Math.min(1, (.95 - p.t) * 5); g.drawImage(clean(p.n), p.x - 75 * z, p.y - 30 * z - p.t * 16, 150 * z, 60 * z); } g.globalAlpha = 1; };
    /* ---- 매 프레임 효과(실제 시계 기준) ---- */
    const fxClock = () => { const nw = performance.now(), dt = clamp((nw - FS.at) / 1000, 0, .1); FS.at = nw; FS.t += dt; FS.dt = dt; for (const k of ['win', 'bad', 'time']) if (FS[k] >= 0) FS[k] += dt; const et = Math.max(FS.win, FS.bad, FS.time); if (et >= 0) for (let i = FS.cues.length - 1; i >= 0; i--) if (et >= FS.cues[i][0]) FS.cues.splice(i, 1)[0][1](); const L = down ? Math.hypot(mx - FS.px, my - FS.py) / Math.max(.004, dt) : 0; FS.sv += (Math.min(2600, L) - FS.sv) * Math.min(1, dt * 9); return dt; };
    const fxUnder = (g, dt) => { FS.ad = (FS.ad || 0) + dt; if (!FS.hid && (FS.ad > (down ? .058 : .031))) { ambFrame(FS.ad); FS.ad = 0; } FXL.step(dt);
      if (FS.shk > 0) { FS.shk = Math.max(0, FS.shk - dt * 2.4); const s = RM ? 0 : FS.shk * 6, tf = FS.shk ? `translate(${Math.round(R0(-s, s))}px,${Math.round(R0(-s, s))}px) scale(1.02)` : ''; for (const k of [bgC, ambC, inkC, prC, topC]) k.style.transform = tf; }
      if (FS.win >= .5) return; const ov = Math.max(FS.win, FS.bad, FS.time) >= 0; if (FS.win < 0) drawHud(g, dt); if (!ov) { drawParts(g, dt); FXL.draw(g); } for (const r of FS.regs) if (r.sw >= 0) { r.sw += dt / .5; if (r.sw > 1) r.sw = -1; else gloss(g, r.x, r.y, r.w, r.h, r.sw, 120, .85 * Math.sin(Math.PI * r.sw)); } };
    const fxOver = (g, dt) => { drawGhost(g, dt); drawClean(g, dt); if (FS.win >= 0) drawWin(g, dt); if (FS.bad >= 0) drawBad(g); if (FS.time >= 0) drawTime(g); if (Math.max(FS.win, FS.bad, FS.time) >= 0) { drawParts(g, dt); FXL.draw(g); } if (FS.win >= 0) drawStaff(g); FXL.drawPop(g); const rem = (c.limit - c.elapsed()) / 1000; if (!done && rem < 6) FXL.edge(g, '255,70,40', .16 + .1 * Math.sin(FS.t * 7)); };
    const started = () => { if (!ready) return; const k = document.createElement('canvas'); k.width = (PW + 16) * R; k.height = (PH + 16) * R; k.getContext('2d').drawImage(prC, -(PX - 8) * R, -(PY - 8) * R); FS.pr0 = k; regInit(); FS.t0 = FS.t; FS.at = performance.now(); FS.left0 = left; FS.sweep = 0; say(MD.n, '#fff2cf', 15, 1.8); };
    c.cleanup(() => { Math.random = mathRandom; FXL.clear(); sty.remove(); root.classList.remove('wpx', 'wpx-over', 'wpx-w', 'wpx-b', 'wpx-t'); if (window.__toegun) delete window.__toegun.wipe; });

    /* ---------- 회의 내용 변수 ---------- */
    const staffAll = (() => { try { return Object.entries(STAFF).filter(([n]) => n !== '지피티').map(([n, v]) => `${n} ${v.rank}`); } catch (e) { return WIPE_STAFF_FALLBACK.slice(); } })();
    const teams = (() => { try { return ['총무팀', '영업팀', '개발팀'].map(t => { const mem = Object.entries(STAFF).filter(([, v]) => v.team === t); const lead = mem.find(([, v]) => v.rank === '팀장'); return { team: t, lead: lead ? lead[0] + ' 팀장' : '', mem: mem.filter(m => m !== lead).map(([n, v]) => `${n} ${v.rank}`) }; }); } catch (e) { return [{ team: '총무팀', lead: '한아련 팀장', mem: ['메루 대리', '모나양 사원'] }, { team: '영업팀', lead: '라무 팀장', mem: ['목츄리 대리', '이투 사원'] }, { team: '개발팀', lead: '김병살 팀장', mem: ['싱유 대리', '김쿼카 사원'] }]; } })();
    const DOW = ['일', '월', '화', '수', '목', '금', '토'];
    const day = (() => { const dt = new Date(2026, irand(0, 11), irand(1, 28)); while (dt.getDay() === 0 || dt.getDay() === 6) dt.setDate(dt.getDate() + 1); return dt; })();
    const month = day.getMonth() + 1;
    const V = { dens, month, teams, staff: staffAll,
      pickCol: () => pick([M.B, M.B, M.G, M.R, M.K]),
      fill: s => String(s).replace(/\{n\}/g, () => pick(staffAll)).replace(/\{p\}/g, () => irand(5, 35)).replace(/\{d\}/g, () => `${month}/${irand(2, 28)}`).replace(/\{m(\d)\}/g, (_, k) => (month + +k - 1) % 12 + 1).replace(/\{m\}/g, month).replace(/\{k\}/g, () => irand(2, 15)).replace(/\{c\}/g, () => pick(WIPE_CLIENTS)) };
    /* 칸 배치: 3열×2행, 보호 칸 1개(시안별 후보 좌표) + 회의 블록 5개 */
    const pc = CFG.RANDOM_PROTECTED_ZONE ? pick(design.protCells) : design.protCells[0];
    const cells = []; for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) if (q !== pc[0] || r !== pc[1]) cells.push([q, r]);
    const blocks = (CFG.RANDOM_NOTE_LAYOUT ? shuffle(design.blocks.slice()) : design.blocks.slice()).slice(0, cells.length);
    const cellRect = (q, r, pad) => [G.GX + q * G.CW + pad, G.GY + r * G.CH + pad, G.CW - pad * 2, G.CH - pad * 2];
    const [PX, PY, PW, PH] = cellRect(pc[0], pc[1], 8);
    const PIN = [PX + 3, PY + 3, PW - 6, PH - 6];          // 손상 판정 범위 = 빨간 점선 안쪽
    const SAFE = 18;                                         // 일반 글씨는 보호 칸에서 18 이상 떨어뜨림(가장 작은 도구로 안전하게 지울 수 있게)
    /* 고정 장식 위치 */
    const hit = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
    const protPad = [PX - 22, PY - 22, PW + 44, PH + 44];
    const postSpots = shuffle([[764, 228], [764, 302], [60, 384], [452, 392], [690, 388]]).filter(([x, y]) => !hit([x - 4, y - 4, 64, 60], protPad)).slice(0, dens > .93 ? 2 : 1);
    const posts = postSpots.map(([x, y]) => ({ x, y, rot: rand(-.1, .1), p: pick(WIPE_POSTITS) }));
    const mags = shuffle(WIPE_MAGNETS.slice()).slice(0, 3);
    const decor = [[G.BX0 + 8, G.BY0 + 6, 124, 30], ...posts.map(p => [p.x + 3, p.y + 3, 48, 44]), [G.BX1 - 9, 107, 20, 82]];

    /* ---------- LAYER 01~03 · 05 · 07: 회의실 · 프레임 · 깨끗한 보드 · 보호 칸 테두리 (한 번만 그림) ---------- */
    bg.setTransform(R, 0, 0, R, 0, 0);
    { const g = bg;
      paintRoom(g); let gr;
      /* 화이트보드: 그림자 → 알루미늄 테 → 안쪽 홈 → 표면 */
      g.save(); g.shadowColor = 'rgba(30,20,10,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 6; g.fillStyle = '#9aa1aa'; g.beginPath(); g.roundRect(G.FX0, G.FY0, G.FX1 - G.FX0, G.FY1 - G.FY0, 9); g.fill(); g.restore();
      gr = g.createLinearGradient(0, G.FY0, 0, G.FY1); gr.addColorStop(0, '#eef1f4'); gr.addColorStop(.08, '#b8bec7'); gr.addColorStop(.5, '#d7dbe1'); gr.addColorStop(.92, '#a5acb6'); gr.addColorStop(1, '#7c838e');
      g.fillStyle = gr; g.beginPath(); g.roundRect(G.FX0, G.FY0, G.FX1 - G.FX0, G.FY1 - G.FY0, 9); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.roundRect(G.FX0 + 1.5, G.FY0 + 1.5, G.FX1 - G.FX0 - 3, G.FY1 - G.FY0 - 3, 8); g.stroke();
      g.fillStyle = '#6f7680'; g.fillRect(G.BX0 - 3, G.BY0 - 3, G.BX1 - G.BX0 + 6, G.BY1 - G.BY0 + 6);
      gr = g.createLinearGradient(0, G.BY0, 0, G.BY1); gr.addColorStop(0, MD.board[0]); gr.addColorStop(1, MD.board[1]); g.fillStyle = gr; g.fillRect(G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0);
      g.save(); g.beginPath(); g.rect(G.BX0, G.BY0, G.BX1 - G.BX0, G.BY1 - G.BY0); g.clip();
      paintLight(g);
      g.globalAlpha = .05; for (let i = 0; i < 14; i++) { const x = rand(G.BX0 + 30, G.BX1 - 80), y = rand(G.BY0 + 20, G.BY1 - 20); WP.path(g, [[x, y], [x + rand(20, 70), y + rand(-6, 6)], [x + rand(40, 90), y + rand(-10, 10)]], pick(['#2a3a66', '#333']), rand(2, 6)); }
      g.globalAlpha = 1;
      gr = g.createLinearGradient(0, G.BY0, 0, G.BY0 + 10); gr.addColorStop(0, 'rgba(60,70,90,.22)'); gr.addColorStop(1, 'rgba(60,70,90,0)'); g.fillStyle = gr; g.fillRect(G.BX0, G.BY0, G.BX1 - G.BX0, 10);
      g.restore();
      for (const [x, y] of [[G.FX0, G.FY0], [G.FX1 - 16, G.FY0], [G.FX0, G.FY1 - 16], [G.FX1 - 16, G.FY1 - 16]]) { gr = g.createLinearGradient(x, y, x + 16, y + 16); gr.addColorStop(0, '#5a6069'); gr.addColorStop(1, '#2c3036'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, 16, 16, 5); g.fill(); }
      for (const cx of [300, 552]) { gr = g.createLinearGradient(0, G.FY0 - 10, 0, G.FY0 + 8); gr.addColorStop(0, '#4a4f57'); gr.addColorStop(1, '#23262b'); g.fillStyle = gr; g.beginPath(); g.roundRect(cx - 16, G.FY0 - 9, 32, 17, 3); g.fill(); g.fillStyle = '#9aa0a8'; g.fillRect(cx - 10, G.FY0 - 5, 20, 3); }
      /* 마커 받침대 + 마커(장식) */
      gr = g.createLinearGradient(0, G.FY1, 0, G.FY1 + 16); gr.addColorStop(0, '#dfe3e8'); gr.addColorStop(.5, '#aab1ba'); gr.addColorStop(1, '#6d747e'); g.fillStyle = gr; g.beginPath(); g.roundRect(G.FX0 + 26, G.FY1 - 2, G.FX1 - G.FX0 - 52, 16, 4); g.fill();
      const mx0 = [140, 196, 252, 600]; ['#1d4cab', '#cc2f28', '#1d7c47', '#22262e'].forEach((col, i) => { const x = mx0[i] + rand(-8, 8), y = G.FY1 - 4; g.fillStyle = '#f2f2ee'; g.beginPath(); g.roundRect(x, y, 46, 8, 3); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(x + 30, y - .5, 16, 9, 3); g.fill(); g.fillRect(x + 4, y + 2, 18, 4); });
      tintFrame(g);
      /* 보호 칸: 연분홍 바탕 + 빨간 점선 */
      g.fillStyle = 'rgba(255,92,92,.1)'; g.fillRect(PX, PY, PW, PH);
      g.strokeStyle = '#d4362e'; g.lineWidth = 2.6; g.setLineDash([9, 6]); g.strokeRect(PX, PY, PW, PH); g.setLineDash([]);
    }

    /* ---------- LAYER 05 위쪽: 지울 수 없는 고정 장식(로고 스티커 · 포스트잇 · 자석) ---------- */
    top.setTransform(R, 0, 0, R, 0, 0);
    { const g = top;
      g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(G.BX0 + 8, G.BY0 + 6, 124, 30, 4); g.fill(); g.restore();
      const lx = G.BX0 + 14, ly = G.BY0 + 11; g.fillStyle = '#c9a24a'; g.fillRect(lx, ly + 17, 24, 3); g.fillStyle = '#22355f'; g.fillRect(lx + 2, ly + 7, 6, 10); g.fillRect(lx + 9, ly + 2, 7, 15); g.fillRect(lx + 17, ly + 5, 6, 12);
      g.fillStyle = '#ecd696'; for (const [x, y] of [[lx + 3.5, ly + 9], [lx + 11, ly + 5], [lx + 11, ly + 10], [lx + 18.5, ly + 8]]) g.fillRect(x, y, 2, 2);
      g.fillStyle = '#22355f'; g.font = "800 14px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; g.fillText('지력상사', lx + 30, ly + 12); g.fillStyle = '#8a7f70'; g.font = "700 6.5px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; g.fillText('JIRYEOK CORPORATION', lx + 30, ly + 20);
      posts.forEach(p => { g.save(); g.translate(p.x + 27, p.y + 25); g.rotate(p.rot); g.shadowColor = 'rgba(0,0,0,.22)'; g.shadowBlur = 5; g.shadowOffsetY = 2; g.fillStyle = p.p[1]; g.fillRect(-27, -25, 54, 50); g.shadowColor = 'transparent';
        const sg = g.createLinearGradient(0, -25, 0, 25); sg.addColorStop(0, 'rgba(255,255,255,.25)'); sg.addColorStop(1, 'rgba(0,0,0,.06)'); g.fillStyle = sg; g.fillRect(-27, -25, 54, 50);
        p.p[0].split('\n').forEach((ln, i, a) => WP.text(g, ln, 0, 6 + (i - (a.length - 1) / 2) * 15, ln === '☺' ? 30 : 15, '#7a2b2b', 'center', 48));
        g.fillStyle = WIPE_MAGNETS[0]; g.beginPath(); g.arc(0, -22, 4, 0, 7); g.fill(); g.restore(); });
      mags.forEach((col, i) => { const x = G.BX1 + 2, y = 118 + i * 30; g.save(); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 4; g.shadowOffsetY = 2; const mg = g.createRadialGradient(x - 3, y - 3, 1, x, y, 10); mg.addColorStop(0, '#fff'); mg.addColorStop(.25, col); mg.addColorStop(1, col); g.fillStyle = mg; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.restore(); });
    }

    /* ---------- LAYER 04 · 06: 지울 수 있는 회의 글씨 · 지부장 중요 메모 ---------- */
    let ready = false, total = 1, left = 1, tileN = null, TS = 32, TXN = Math.ceil(TW / TS), TYN = Math.ceil(TH / TS), dmgGrid = null, dmgCells = 1, dmgHit = 0;
    const countTiles = (x0, y0, x1, y1) => {
      const tx0 = Math.max(0, Math.floor(x0 / TS)), ty0 = Math.max(0, Math.floor(y0 / TS)), tx1 = Math.min(TXN - 1, Math.floor((x1 - 1) / TS)), ty1 = Math.min(TYN - 1, Math.floor((y1 - 1) / TS));
      if (tx1 < tx0 || ty1 < ty0) return;
      const X = tx0 * TS, Y = ty0 * TS, Wd = Math.min(TW, (tx1 + 1) * TS) - X, Hd = Math.min(TH, (ty1 + 1) * TS) - Y, data = ink.getImageData(X, Y, Wd, Hd).data, A = CFG.INK_ALPHA_MIN;
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        let n = 0; const sx = tx * TS - X, sy = ty * TS - Y, ex = Math.min(sx + TS, Wd), ey = Math.min(sy + TS, Hd);
        for (let y = sy; y < ey; y++) { let o = (y * Wd + sx) * 4 + 3; for (let x = sx; x < ex; x++, o += 4) if (data[o] >= A) n++; }
        const k = ty * TXN + tx; left += n - tileN[k]; tileN[k] = n;
      }
    };
    const build = () => {
      if (c.over || !root.isConnected) return;
      ink.setTransform(R, 0, 0, R, 0, 0); pr.setTransform(R, 0, 0, R, 0, 0);
      const g = ink; g.globalAlpha = .94;
      /* 제목 줄: 회의 제목 · 날짜 */
      const ttl = V.fill(pick(design.titles)), tc = pick([M.B, M.B, M.K]);
      const tw = WP.text(g, ttl, 426, 104, 34, tc, 'center', 340); WP.under(g, 426 - tw / 2 - 6, 113, tw + 12, M.R, Math.random() < .5);
      WP.text(g, `'${String(day.getFullYear()).slice(2)}. ${month}. ${day.getDate()}. (${DOW[day.getDay()]})`, G.BX1 - 54, 98, 17, M.K, 'right');
      if (Math.random() < dens - .55) WP.star(g, 426 + tw / 2 + 24, 92, 9, M.R);
      /* 칸마다 블록 */
      blocks.forEach((b, i) => { const [x, y, w, hh] = cellRect(cells[i][0], cells[i][1], 12); g.save(); g.beginPath(); g.rect(x - 4, y - 4, w + 8, hh + 8); g.clip(); wipeBlock(g, b, x, y, w, hh, V); g.restore(); });
      /* 보호 칸 근처·장식 아래·보드 밖 글씨는 지움(안전 간격 보장) */
      g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
      g.fillRect(PX - SAFE, PY - SAFE, PW + SAFE * 2, PH + SAFE * 2); decor.forEach(r => g.fillRect(...r));
      g.fillRect(0, 0, LW, G.BY0 + 2); g.fillRect(0, G.BY1 - 2, LW, LH); g.fillRect(0, 0, G.BX0 + 2, LH); g.fillRect(G.BX1 - 2, 0, LW, LH);
      /* 마커가 마른 듯한 잔결 */
      g.globalAlpha = .22; for (let i = 0; i < 2600; i++) g.fillRect(rand(G.BX0, G.BX1), rand(G.BY0, G.BY1), rand(.6, 1.6), rand(.6, 1.2));
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      /* 지부장 중요 메모(별도 레이어) */
      { const q = pr, x = PX + 12, w = PW - 24; q.globalAlpha = .95;
        const t1 = WP.text(q, '※ 지우지 마시오!', PX + PW / 2, PY + 30, 25, M.R, 'center', PW - 20); WP.under(q, PX + PW / 2 - t1 / 2, PY + 37, t1, M.R);
        const items = [design.prot.head, ...shuffle(design.prot.items.filter(s => s !== design.prot.head)).slice(0, dens > .9 ? 2 : 1)].map(s => V.fill(s));
        const gap = Math.min(27, (PH - 52) / items.length); FS.memo = items.map((s, i) => ({ s, y: PY + 56 + i * gap }));
        items.forEach((s, i) => { const y = PY + 62 + i * gap; WP.box(q, x, y - 12, 13, M.R, Math.random() < .4, M.R); WP.text(q, s, x + 20, y, 17, i ? '#9e1f1a' : M.R, 'left', w - 22); });
        if (Math.random() < .5) { const sx = PX + PW - 34, sy = PY + PH - 24; WP.ell(q, sx, sy, 22, 14, M.R, 2.4, .3); WP.text(q, pick(['승인', '확정', '긴급']), sx, sy + 6, 15, M.R, 'center'); } }
      /* 픽셀 집계 */
      tileN = new Int32Array(TXN * TYN); left = 0; countTiles(0, 0, TW, TH); total = Math.max(1, left);
      const gw = Math.ceil(PIN[2] / 2), gh = Math.ceil(PIN[3] / 2); dmgGrid = new Uint8Array(gw * gh); dmgCells = gw * gh; dmgHit = 0;
      ready = true; upd();
    };
    const safeBuild = () => { try { build(); } catch (e) { console.error('wipe build', e); } Math.random = mathRandom; try { started(); } catch (e) { console.error('wipe started', e); } };
    if (document.fonts && document.fonts.check && document.fonts.check(`20px ${WIPE_FONT}`)) safeBuild(); else wipeFontLoad().then(safeBuild);

    /* ---------- 도구 · 지우기 ---------- */
    let tool = CFG.DEFAULT_TOOL, done = false, down = false, mx = 426, my = 260, lx = 0, ly = 0, carry = 0, still = 0, vx = 0, tilt = 0, press = 0, inBoard = false, speed = 0, wetT = 0, flash = 0, warnT = 0, removedT = 0;
    const path = [];
    const stampCv = {};
    const stampOf = k => {
      if (stampCv[k]) return stampCv[k];
      const T = WIPE_TOOLS[k], pad = 2, cw = (T.w + pad * 2) * R, ch = (T.h + pad * 2) * R, cv = document.createElement('canvas'); cv.width = Math.ceil(cw); cv.height = Math.ceil(ch); const q = cv.getContext('2d');
      const steps = 7, soft = T.soft * Math.min(T.w, T.h) / 2 * R;
      for (let i = 0; i < steps; i++) { const ins = soft * (1 - i / (steps - 1)); q.globalAlpha = i === steps - 1 ? 1 : 1 / steps; q.fillStyle = '#000'; q.beginPath();
        if (T.shape === 'circle') q.arc(cw / 2, ch / 2, Math.max(1, T.w / 2 * R - ins), 0, 7); else q.roundRect(pad * R + ins, pad * R + ins, Math.max(2, T.w * R - ins * 2), Math.max(2, T.h * R - ins * 2), Math.min(T.w, T.h) * R * .18); q.fill(); }
      return (stampCv[k] = cv);
    };
    const dirty = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    const stamp = (x, y) => {
      const T = WIPE_TOOLS[tool], s = stampOf(tool), X = (x - T.w / 2 - 2) * R, Y = (y - T.h / 2 - 2) * R;
      ink.setTransform(1, 0, 0, 1, 0, 0); ink.globalCompositeOperation = 'destination-out'; ink.globalAlpha = T.strength; ink.drawImage(s, X, Y); ink.globalAlpha = 1; ink.globalCompositeOperation = 'source-over';
      dirty.x0 = Math.min(dirty.x0, X); dirty.y0 = Math.min(dirty.y0, Y); dirty.x1 = Math.max(dirty.x1, X + s.width); dirty.y1 = Math.max(dirty.y1, Y + s.height);
      /* 보호 메모: 실제로 문지른 칸만 손상으로 셈(마우스를 올리기만 하면 셈하지 않음) */
      const core = T.shape === 'circle' ? T.w / 2 * (1 - T.soft * .5) : 0, hw = T.w / 2 * (1 - T.soft * .5), hh = T.h / 2 * (1 - T.soft * .5);
      if (x + hw > PIN[0] && x - hw < PIN[0] + PIN[2] && y + hh > PIN[1] && y - hh < PIN[1] + PIN[3]) {
        pr.setTransform(1, 0, 0, 1, 0, 0); pr.globalCompositeOperation = 'destination-out'; pr.globalAlpha = T.strength; pr.drawImage(s, X, Y); pr.globalAlpha = 1; pr.globalCompositeOperation = 'source-over';
        const gw = Math.ceil(PIN[2] / 2), gh = Math.ceil(PIN[3] / 2); let nw = 0;
        for (let gy = Math.max(0, Math.floor((y - hh - PIN[1]) / 2)); gy < Math.min(gh, Math.ceil((y + hh - PIN[1]) / 2)); gy++) for (let gx = Math.max(0, Math.floor((x - hw - PIN[0]) / 2)); gx < Math.min(gw, Math.ceil((x + hw - PIN[0]) / 2)); gx++) {
          const cx = PIN[0] + gx * 2 + 1, cy = PIN[1] + gy * 2 + 1; if (core && (cx - x) ** 2 + (cy - y) ** 2 > core * core) continue;
          const k = gy * gw + gx; if (!dmgGrid[k]) { dmgGrid[k] = 1; dmgHit++; nw++; } }
        if (nw) { flash = 1; if (warnT <= 0) { snd.warn(); warnT = .45; } }
      }
    };
    const inside = (x, y) => x > G.BX0 - 6 && x < G.BX1 + 6 && y > G.BY0 - 6 && y < G.BY1 + 6;
    const strokeTo = (x, y) => {
      const T = WIPE_TOOLS[tool], sp = Math.max(3, Math.min(T.w, T.h) * .3); let dx = x - lx, dy = y - ly, L = Math.hypot(dx, dy);
      if (L < 1e-3) return; let t = sp - carry;
      while (t <= L) { const px = lx + dx * t / L, py = ly + dy * t / L; if (inside(px, py)) stamp(px, py); t += sp; }
      carry = L - (t - sp); lx = x; ly = y;
    };
    const setTool = (k, byUser) => {
      if (!WIPE_TOOLS[k]) return; tool = k; for (const id of WIPE_TOOL_IDS) btns[id].classList.toggle('on', id === k); nameEl.textContent = `${WIPE_TOOLS[k].name} · ${WIPE_TOOLS[k].key}`;
      if (byUser) { snd.pick(); if (!done && ready) pickFx(k); } if (nz) nz.bp.frequency.setTargetAtTime(WIPE_TOOLS[k].snd, actx.currentTime, .03);
    };
    /* ---------- 소리(공통 음량·음소거 설정을 그대로 따름) ---------- */
    let nz = null;
    const noiseBuf = (sec, brown) => { const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; last = brown ? (last + .06 * w) / 1.06 : w; d[i] = brown ? last * 3.2 : w; } return b; };
    const ensureNoise = () => {
      if (nz || !CFG.ENABLE_CLEANING_SOUND || opt.muted || !actx) return;
      try { const src = actx.createBufferSource(); src.buffer = noiseBuf(1.2, false); src.loop = true; const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = WIPE_TOOLS[tool].snd; bp.Q.value = .8; const gn = actx.createGain(); gn.gain.value = 0; src.connect(bp).connect(gn).connect(out()); src.start(); nz = { src, bp, gn }; } catch (e) { nz = null; }
    };
    const burst = (sec, f, vol) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(); s.buffer = noiseBuf(sec, false); const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = f; const gn = actx.createGain(), t = actx.currentTime; gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(.0001, t + sec); s.connect(hp).connect(gn).connect(out()); s.start(); s.stop(t + sec + .02); } catch (e) {} };
    const snd = { pick: () => { tone(660, .04, 'triangle', .05); tone(990, .05, 'triangle', .035, .04); }, warn: () => { tone(196, .12, 'square', .05); tone(147, .16, 'square', .045, .1); },
      spray: () => burst(.22, 3200, .07), done: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .07)); burst(.5, 6000, .025); } };
    c.cleanup(() => { if (nz) { try { nz.src.stop(); nz.src.disconnect(); nz.gn.disconnect(); } catch (e) {} nz = null; } });

    /* ---------- 입력: 마우스 · 터치 · 숫자키 1~5 ---------- */
    const posOf = e => { const p = pt(e, root); return [p[0] * LW / root.offsetWidth, p[1] * LH / root.offsetHeight]; };
    c.on(root, 'pointerdown', e => {
      if (done || c.over || e.target.closest('.wp-bar')) return; const [x, y] = posOf(e); mx = x; my = y; inBoard = inside(x, y);
      if (!ready || !inBoard) return; e.preventDefault(); ensureNoise(); down = true; lx = x; ly = y; carry = 0; still = 0; path.length = 0; stamp(x, y);
      if (tool === 'spray') { snd.spray(); wetT = .25; } pressFx(x, y);
      try { root.setPointerCapture(e.pointerId); } catch (er) {}
    });
    c.on(window, 'pointermove', e => { const [x, y] = posOf(e); vx = vx * .6 + (x - mx) * .4; mx = x; my = y; inBoard = inside(x, y); if (down) path.push([x, y]); });
    const up = () => { if (down) endSeg(); down = false; path.length = 0; };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    c.on(window, 'keydown', e => { const i = '12345'.indexOf(e.key); if (i >= 0 && !e.repeat) setTool(WIPE_TOOL_IDS[i], true); });
    setTool(tool, false);

    const upd = () => {
      const pct = Math.max(0, Math.round(left / total * 100)); pctEl.textContent = pct; barEl.style.width = pct + '%';
      const dr = dmgHit / dmgCells; dmgEl.classList.toggle('on', dmgHit > 0); dmgBar.style.width = Math.min(100, dr / CFG.MAX_PROTECTED_DAMAGE_RATIO * 100) + '%';
    };
    const finish = () => {
      done = true; down = false; c.pause(true); winScene();
    };

    /* ---------- 매 프레임: 지우기 처리 · 집계 · 효과 · 커서 ---------- */
    c.frame(dt => {
      if (!ready) return;
      const fdt = fxClock(); warnT -= dt; flash = Math.max(0, flash - dt * 2.4); wetT -= dt;
      if (down && !done && !c.over) {
        const before = left;
        if (path.length) { for (const [x, y] of path) strokeTo(x, y); path.length = 0; still = 0; }
        else { still += dt; while (still > .07) { still -= .07; const jx = mx + rand(-2.5, 2.5), jy = my + rand(-1.5, 1.5); if (inside(jx, jy)) stamp(jx, jy); } lx = mx; ly = my; }
        if (dirty.x1 > dirty.x0) { countTiles(dirty.x0, dirty.y0, dirty.x1, dirty.y1); dirty.x0 = dirty.y0 = 1e9; dirty.x1 = dirty.y1 = -1e9; }
        const rem = before - left; removedT = rem > 0 ? .12 : Math.max(0, removedT - dt);
        if (CFG.ENABLE_ERASE_EFFECTS) rubFx(rem, fdt);
        upd();
        if (dmgHit / dmgCells > CFG.MAX_PROTECTED_DAMAGE_RATIO) { down = false; failScene('지부장의 중요 메모를 지웠습니다!\n“지우지 마시오”라고 적혀 있었습니다.'); return; }
        if (left <= total * (1 - CFG.TARGET_CLEAN_PERCENT / 100)) finish(); else progress();
      }
      if (!done && !c.over && c.limit - c.elapsed() <= 60) timeScene();
      /* 소리: 문지르는 속도·글씨 유무에 따라 */
      const sp = Math.hypot(mx - lx, my - ly); speed = speed * .8 + (down ? Math.min(1, Math.abs(vx) / 14 + sp / 30 + (still > 0 ? .25 : 0)) : 0) * .2;
      if (nz) nz.gn.gain.setTargetAtTime(down && !done ? (.012 + speed * .03) * (removedT > 0 ? 1 : .55) : 0, actx.currentTime, .05);
      tilt += ((down ? clamp(vx * .02, -.18, .18) : 0) - tilt) * Math.min(1, dt * 12); press += ((down ? 1 : 0) - press) * Math.min(1, dt * 18);
      /* 효과 레이어 */
      const g = fx; g.setTransform(R, 0, 0, R, 0, 0); g.clearRect(0, 0, LW, LH);
      fxUnder(g, fdt);
      if (flash > 0) { g.fillStyle = `rgba(230,40,30,${.28 * flash})`; g.fillRect(PX, PY, PW, PH); g.strokeStyle = `rgba(230,40,30,${flash})`; g.lineWidth = 4; g.strokeRect(PX - 2, PY - 2, PW + 4, PH + 4); }
      drawAlert(g, fdt);
      if (!done && inBoard) {
        const T = WIPE_TOOLS[tool], hw = T.w / 2, hh = T.h / 2, near = mx + hw > PX && mx - hw < PX + PW && my + hh > PY && my - hh < PY + PH;
        /* 지우는 범위 표시: 판정 범위와 같은 모양 · 보호 칸에 걸리면 빨강 */
        g.save(); g.setLineDash([4, 3]); g.lineWidth = 1.3; g.strokeStyle = near ? 'rgba(220,40,30,.9)' : 'rgba(40,60,110,.45)'; g.beginPath();
        if (T.shape === 'circle') g.arc(mx, my, hw, 0, 7); else g.roundRect(mx - hw, my - hh, T.w, T.h, Math.min(T.w, T.h) * .18); g.stroke(); g.restore();
        drawTool(g, fdt);
        /* 도구 그림(블렌더 사전 렌더): 누르면 보드에 밀착, 움직이는 방향으로 살짝 기울기 */
        const im = IM[tool], meta = WIPE_TOOL_IMG[tool];
        if (im && im.complete && im.naturalWidth) {
          const dw = meta.dw, dh = dw * im.naturalHeight / im.naturalWidth, ax = tool === 'spray' ? mx - hw - 6 : mx, ay = tool === 'spray' ? my - 12 : my;
          g.fillStyle = `rgba(30,35,50,${.16 - press * .06})`; g.beginPath(); g.ellipse(mx + 6 - press * 4, my + hh * .6 + 6 - press * 4, hw * .9, hh * .5 + 3, 0, 0, 7); g.fill();
          if (!FS.ghost) { g.save(); g.translate(ax + (1 - press) * 4, ay - (1 - press) * 5); g.rotate(tilt); g.scale(1 + press * .03, 1 - press * .06 + Math.sin(c.elapsed() * 40) * press * speed * .01); g.drawImage(im, -dw * meta.ax, -dh * meta.ay, dw, dh); g.restore(); }
        }
      }
      fxOver(g, fdt); FS.px = mx; FS.py = my;
    });

    if (window.__wipeTest && window.__toegun) window.__toegun.wipe = {
      st: () => ({ st: FS.win >= 0 ? 'won' : FS.bad >= 0 || FS.time >= 0 ? 'fail' : 'play', t: ready ? FS.t - FS.t0 : 0, endT: Math.max(FS.win, FS.bad, FS.time, 0), ready, map: mi, mood: MD.n, pct: left / total * 100, dmg: dmgHit / dmgCells, regs: FS.regN, stage: FS.stage, left: c.limit - c.elapsed(), staff: SNM[si], parts: QP.length }),
      rest: () => { const o = []; for (let i = 0; i < tileN.length; i++) if (tileN[i] > 0) o.push([(i % TXN + .5) * TS / R, (Math.floor(i / TXN) + .5) * TS / R, tileN[i]]); return o; },
      info: () => ({ ready, design: design.id, designName: design.name, tool, total, left, pct: Math.round(left / total * 100), dmg: dmgHit / dmgCells, prot: [PX, PY, PW, PH], cells: cells.slice(), blocks: blocks.map(b => b.t), pc, posts: posts.length, dens: +dens.toFixed(2), done }),
      setTool: k => setTool(k, true),
      bagSim(n) { const sb = wipeDesignBag.slice(), sl = lastWipeDesignId, c0 = {}; let prev = null, rep = 0; for (let i = 0; i < n; i++) { const d = selectWipeDesign().id; c0[d] = (c0[d] || 0) + 1; if (d === prev) rep++; prev = d; } wipeDesignBag = sb; lastWipeDesignId = sl; return { c: c0, rep }; },
      rub(pts, k) { if (k) setTool(k); lx = pts[0][0]; ly = pts[0][1]; carry = 0; stamp(lx, ly); for (const [x, y] of pts.slice(1)) strokeTo(x, y); if (dirty.x1 > dirty.x0) { countTiles(dirty.x0, dirty.y0, dirty.x1, dirty.y1); dirty.x0 = dirty.y0 = 1e9; dirty.x1 = dirty.y1 = -1e9; } upd(); return { pct: Math.round(left / total * 100), dmg: dmgHit / dmgCells }; },
      /* 보호 칸(안전 간격 포함)을 피해 보드 전체를 지그재그로 문지르는 경로 */
      sweep(k = 'largeEraser') { const T = WIPE_TOOLS[k], pts = [], hw = T.w / 2 + 2, hh = T.h / 2 + 2, bad = (x, y) => x + hw > PX - 1 && x - hw < PX + PW + 1 && y + hh > PY - 1 && y - hh < PY + PH + 1; const out = [];
        for (let y = G.BY0 + 4; y <= G.BY1 - 4; y += T.h * .5) { let seg = []; for (let x = G.BX0 + 4; x <= G.BX1 - 4; x += 4) { if (bad(x, y)) { if (seg.length > 1) out.push(seg); seg = []; } else seg.push([x, y]); } if (seg.length > 1) out.push(seg); }
        return out; },
      count: () => { const d = ink.getImageData(0, 0, TW, TH).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] >= CFG.INK_ALPHA_MIN) n++; return { exact: n, tracked: left }; },
      geo: { PX, PY, PW, PH, SAFE, G }
    };
  } });
