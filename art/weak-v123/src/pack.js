G.pack = { id: 'pack', name: '퇴근 준비', cmd: '내 물건은 가방에, 회사 물건은 서랍에', hint: '물건을 끌어다 놓기 · 잘못 넣으면 실패', boss: '책상은 정리하고 가야지?', time: PACK_CONFIG.TIME_LIMIT,
  setup(root, c) {
    const PK_FX_CSS = () => [
      '.pk-amb,.pk-fxc{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none}', '.pk-amb{z-index:0}', '.pk-fxc{z-index:8}',
      '.pk-cont canvas,.pk-front canvas{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0}', '.pk-cont.near{filter:none}',
      '.pk-halo{position:absolute;pointer-events:none;z-index:1;opacity:0;transition:opacity .14s}', '.pk-halo.on{opacity:1}', '.pk-halo canvas{position:absolute;left:-20px;top:-20px;opacity:0}',
      '.pk-item.drag{z-index:9}', '.pk-item.pk-out{z-index:12;pointer-events:none}', '.pk-hud{z-index:10}', '.pk-hud b.hot{color:#d0342a}',
      '.pk-cells{display:flex;gap:4px}', '.pk-cell{position:relative;width:24px;height:20px;margin:-1px 0;box-sizing:border-box;border:2px solid #5d5346;border-radius:5px;background:#e4dccb;overflow:hidden;font-style:normal}', '.pk-cell u{position:absolute;inset:0;background:linear-gradient(#ffd98a,#f0a63c);transform:scaleY(0);transform-origin:50% 100%;transition:transform .2s}',
      '.pk-hud .pk-cell b{position:absolute;inset:0;font:400 14px/16px var(--display);color:#fffaf0;background:#d2342a;text-align:center;opacity:0}', '.pk-cell.on b{opacity:1!important;animation:pkCell .28s cubic-bezier(.2,1.7,.4,1)}', '.pk-cell.on{border-color:#7c1a14}', '@keyframes pkCell{from{transform:scale(1.8)}to{transform:none}}',
      '.pk-done{left:38%;top:39%}', '.pk-done small{font-size:14.5px}',
      '.pk-card{position:absolute;left:126px;top:62px;z-index:11;width:600px;height:206px;box-sizing:border-box;padding:12px 14px;display:flex;gap:12px;align-items:stretch;border:4px solid #2a2018;border-radius:12px;background:linear-gradient(#fffdf6,#f4e6cc);box-shadow:0 6px 0 rgba(20,12,8,.5);pointer-events:none;animation:pkCard .26s cubic-bezier(.2,1.4,.4,1)}', '@keyframes pkCard{from{transform:translateY(-26px) scale(.8);opacity:0}to{transform:none;opacity:1}}',
      '.pk-slot{width:156px;display:flex;flex-direction:column;gap:7px}', '.pk-slot i{flex:1;border:3px solid #d2342a;border-radius:9px;background:radial-gradient(circle,#fff 10%,#ffe3b4 60%,#f2bd78)}', '.pk-slot b{font-size:16px;font-weight:800;color:#2a2018;text-align:center;white-space:nowrap;line-height:1.25}',
      '.pk-way{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:2px 0 0}', '.pk-line{display:flex;align-items:center;gap:9px}', '.pk-line em{font-style:normal;font-weight:900;font-size:19px;line-height:1.2;padding:5px 10px 6px;border:3px solid #2a2018;border-radius:8px;color:#241808;white-space:nowrap}', '.pk-line em.bg{background:#ffc64a}', '.pk-line em.dr{background:#8fd0ff}',
      '.pk-arr{position:relative;width:46px;height:30px;animation:pkArr .5s ease-in-out infinite alternate}', '.pk-arr:before{content:"";position:absolute;inset:0;background:#d2342a;clip-path:polygon(0 30%,56% 30%,56% 0,100% 50%,56% 100%,56% 70%,0 70%)}', '@keyframes pkArr{from{transform:translateX(-4px)}to{transform:translateX(4px)}}',
      '.pk-boss{flex:none;text-align:center;color:#2a2018}', '.pk-boss img{display:block;box-sizing:content-box;object-fit:cover;object-position:50% 0;border:3px solid #2a2018;border-bottom:0;background:#dfe6f4}', '.pk-boss b{display:block;font-size:12px;line-height:19px;font-weight:800;color:#fff;background:#26386b;border:3px solid #2a2018;border-top:0}', '.pk-boss p{margin:5px 0 0;font-size:13px;line-height:1.28;font-weight:800;word-break:keep-all;text-wrap:balance}', '.pk-card .pk-boss p{margin:6px -6px 0}',
      '.pk-late{position:absolute;left:366px;top:304px;z-index:11;width:112px;box-sizing:border-box;padding:7px 5px 6px;display:flex;flex-direction:column;align-items:center;gap:6px;border:3px solid #2a2018;border-radius:9px;background:linear-gradient(#fffdf6,#f4e6cc);box-shadow:0 4px 0 rgba(20,12,8,.45);pointer-events:none;animation:pkCard .26s cubic-bezier(.2,1.4,.4,1)}', '.pk-late span{font-size:16px;line-height:1.2;font-weight:900;color:#c4281e;white-space:nowrap;text-align:center}', '.pk-late em{display:block;font-style:normal;font-size:12.5px;color:#2a2018}',
      '.pk-tag{z-index:1}', '.pk-tag.tb{background:#ffcf5e;border-color:#6a3e08;color:#2c1a04}', '.pk-tag.td{background:#9ad6ff;border-color:#123c66;color:#08233e}',
      '.work.low:has(.pk-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}', '.work.low:has(.pk-root) #lowfx{animation:none;opacity:.5}', '.work.low:has(.pk-over){box-shadow:none}', '.work.low:has(.pk-over) #lowfx{display:none}'
    ].join('');
    /* v4.3 remaster: 블렌더로 만든 소품 100종 중 개인 10 + 회사 10이 책상에 놓임. 들고 가까이 가면 가방·서랍이 열리고(가까운 쪽 하나만, 정답과 무관),
       놓는 순간 판정: 맞으면 안으로 들어가는 연출, 틀리면 즉시 실패. 20개를 모두 넣으면 성공 */
    if (!document.getElementById('pk-css')) document.head.append(h('style', { id: 'pk-css' }, PACK_CSS));
    const CFG = PACK_CONFIG, SC = PACK_SCENE, LW = 852, LH = 548, AS = CFG.ANIMATION_SPEED || 1, dur = v => v / AS;
    root.classList.add('pk-root');
    /* v12.3: 책상 분위기 5가지(노을 창빛 · 밤 스탠드 · 비 오는 창 · 눈 오는 밤 · 불 꺼지는 사무실) */
    const TST = window.__packTest || null, MOODS = ['dusk', 'lamp', 'rain', 'snow', 'off'];
    let mi = TST && TST.map != null ? clamp(+TST.map || 0, 0, 4) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === G.pack.lastMood) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.pack.lastMood = mi;
    root.append(h('style', null, PK_FX_CSS()));
    const mathRandom = Math.random; if (TST && TST.seed != null) { let sd = (+TST.seed * 7919 + 17) % 2147483647 || 1; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; }   // 시험에서만: 같은 씨앗 → 같은 출제
    packValidate();
    const round = generatePackRound(PACK_ITEMS.filter(i => i.destination === 'bag'), PACK_ITEMS.filter(i => i.destination === 'drawer'));
    const total = round.length; let placed = 0, ready = false, finished = false, drag = null;
    const imgs = [];
    const im = (src, cls, extra) => { const e = h('img', Object.assign({ class: cls, src, alt: '', draggable: 'false' }, extra || {})); imgs.push(e); return e; };

    /* LAYER 01~03: 사무실·책상·고정 장식(한 장으로 사전 렌더) */
    const deskIm = im(SC.desk, 'pk-desk'), amb = h('canvas', { width: LW, height: LH, class: 'pk-amb' }), ag = amb.getContext('2d'); root.append(deskIm, amb);

    /* ---------- 가방·서랍: 상태 CLOSED → OPENING → OPEN → ITEM_ENTERING → CLOSING ---------- */
    const mkCont = (key, openMs, closeMs, plq, sub, plqXY) => {
      const S = SC[key], [x0, y0, x1, y1] = S.box, W = x1 - x0, H = y1 - y0, pos = `left:${x0}px;top:${y0}px;width:${W}px;height:${H}px`;
      const back = h('div', { class: 'pk-cont pk-' + key, style: pos }), fr = S.frames.map(src => im(src, '')); back.append(...fr);
      // 앞면(입구선 아래) 레이어: 들어가는 물건을 가림. 프레임과 같은 비율로 전환
      const front = h('div', { class: 'pk-front', style: `left:${x0}px;top:${S.frontTop}px;width:${W}px;height:${(y1 - S.frontTop).toFixed(2)}px` }), fz = S.fronts.map(src => im(src, '')); front.append(...fz);
      const o = S.open, hit = key === 'bag' ? { x0: o[0] - 16, y0: o[1] - 46, x1: o[2] + 16, y1: LH } : { x0: o[0] - 12, y0: y0 + 18, x1: o[2] + 12, y1: LH };
      const p = h('div', { class: 'pk-plq' + (key === 'drawer' ? ' dr' : ''), style: `left:${plqXY[0]}px;top:${plqXY[1]}px` }, h('b', null, plq), h('small', null, sub));
      const halo = h('div', { class: 'pk-halo', style: pos }); root.append(halo, back, front, p);   // 가까운 쪽 테두리 빛(정답과 무관, 두 쪽 모두 같은 금색)
      return { key, S, halo, hl: [], plq: p, back, front, fr, fz, hit, w: hit.x1 - hit.x0, openMs, closeMs, p: 0, state: 'CLOSED', want: false, entering: 0, shown: -1,
        mouth: { x0: o[0], x1: o[2], y: (o[1] + o[3]) / 2, lip: o[3] } };
    };
    const bag = mkCont('bag', CFG.BAG_OPEN_DURATION, CFG.BAG_CLOSE_DURATION, '내 가방', '집에 가져갈 물건', [200, 521]);
    const drawer = mkCont('drawer', CFG.DRAWER_OPEN_DURATION, CFG.DRAWER_CLOSE_DURATION, '회사 서랍', '회사에 두고 갈 물건', [640, 392]);
    const conts = [bag, drawer];
    const showFrame = k => {
      const n = k.fr.length - 1, f = k.p * n, i0 = Math.floor(f + 1e-6), t = f - i0;
      for (let i = 0; i <= n; i++) { const o = i === i0 ? 1 : i === i0 + 1 ? t.toFixed(3) : 0; k.fr[i].style.opacity = o; k.fz[i].style.opacity = o; if (k.hl[i]) k.hl[i].style.opacity = o; }
    };
    conts.forEach(showFrame);

    /* ---------- 소리(공통 음량·음소거를 그대로 따름) ---------- */
    const nbuf = {};
    const noiseBuf = sec => { if (nbuf[sec]) return nbuf[sec]; const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (nbuf[sec] = b); };
    const burst = (sec, type, f, vol, q = 1, delay = 0) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(); s.buffer = noiseBuf(sec); const fl = actx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = actx.createGain(), t = actx.currentTime + delay; g.gain.setValueAtTime(0, actx.currentTime); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + sec); s.connect(fl).connect(g).connect(out()); s.start(t); s.stop(t + sec + .02); } catch (e) {} };
    const last = {};
    const SND = {
      pick: () => { tone(520, .035, 'triangle', .04); burst(.05, 'highpass', 2500, .02); },
      card: () => burst(.12, 'highpass', 3600, .06), key: () => { tone(2600, .05, 'triangle', .03); tone(3300, .06, 'triangle', .025, .05); tone(2900, .05, 'triangle', .02, .11); },
      leather: () => burst(.2, 'lowpass', 700, .1), paper: () => burst(.17, 'bandpass', 2300, .08, .7), thud: () => { tone(110, .09, 'sine', .09); burst(.06, 'lowpass', 400, .05); },
      fabric: () => burst(.22, 'lowpass', 900, .07), plastic: () => { tone(900, .03, 'square', .025); tone(1300, .03, 'square', .02, .03); },
      metal: () => { tone(1900, .08, 'triangle', .035); tone(2700, .1, 'triangle', .02, .02); }, slide: () => burst(.22, 'bandpass', 1500, .06, .6),
      clunk: () => { tone(150, .1, 'square', .05); tone(1800, .05, 'triangle', .025, .02); }, ceramic: () => { tone(1400, .12, 'triangle', .04); tone(2350, .1, 'sine', .025, .01); },
      glass: () => { tone(2100, .14, 'sine', .035); tone(3100, .1, 'sine', .02, .02); },
      bagOpen: () => { burst(.18, 'lowpass', 520, .09); tone(180, .12, 'triangle', .03); }, bagClose: () => { tone(120, .08, 'sine', .08); burst(.08, 'lowpass', 600, .06); },
      drawerOpen: () => { burst(.24, 'bandpass', 950, .06, .5); tone(230, .16, 'sawtooth', .01); }, drawerClose: () => { tone(170, .07, 'square', .04); tone(2200, .05, 'triangle', .03, .03); },
      done: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, .13, 'triangle', .05, i * .08))
    };
    const snd = k => { const now = performance.now(); if (last[k] && now - last[k] < 60) return; last[k] = now; try { (SND[k] || SND.plastic)(); } catch (e) {} };

    /* ---------- HUD ---------- */
    /* 진행 도장 4칸: 다섯 개마다 한 글자씩 찍힘 */
    const nEl = h('b', null, '0'), cells = [...'책상정리'].map(s => h('i', { class: 'pk-cell' }, h('u'), h('b', null, s))), tEl = h('b', null, '01:00'), doneSub = h('small', null, '');
    root.append(h('div', { class: 'pk-hud' }, h('span', null, '분류 완료 ', nEl, ` / ${total}`), h('span', { class: 'pk-cells' }, ...cells), h('span', null, '남은 시간 ', tEl)));
    const doneEl = h('div', { class: 'pk-done' }, h('b', null, '퇴근 준비 완료!'), doneSub);
    root.append(doneEl);
    let lastSec = -1;
    const updHud = () => { nEl.textContent = placed; cells.forEach((e, i) => { e.firstChild.style.transform = `scaleY(${clamp(placed / (total / 4) - i, 0, 1).toFixed(2)})`; }); };

    /* ---------- 책상 위 20개: 5×4 칸에 무작위 배정 + 작은 흔들림 ---------- */
    const COLS = 5, ROWS = 4, AX0 = 18, AX1 = 834, AY0 = 34, AY1 = 300, CWd = (AX1 - AX0) / COLS, CHt = (AY1 - AY0) / ROWS;
    const slots = []; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) slots.push([AX0 + (q + .5) * CWd, AY0 + (r + .5) * CHt - 6]);
    const order = CFG.RANDOM_ITEM_POSITION ? shufflePackItems(slots) : slots;
    Math.random = mathRandom;
    const MAXW = 118, MAXH = 54;
    const items = round.map((it, i) => {
      const A = PACK_IMG[it.id], [sx, sy] = order[i], use3d = CFG.ENABLE_3D_ASSETS && A;
      const k = use3d ? Math.min(MAXW / A.w, MAXH / A.h) * it.scale : 1, w = use3d ? A.w * k : 0, hh = use3d ? A.h * k : 0;
      const x = sx + rand(-14, 14), y = sy + rand(-3, 3), rot = rand(-6, 6);
      const el = h('div', { class: 'pk-item', style: `left:${x.toFixed(1)}px;top:${y.toFixed(1)}px` });
      const box = `width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;left:${(-w / 2).toFixed(1)}px;top:${(-hh / 2).toFixed(1)}px`;
      let imgEl = null, shEl = null;
      if (use3d) { shEl = im(A.s, 'pk-sh', { style: box }); imgEl = im(A.i, 'pk-img', { style: box + `;--r:${rot.toFixed(1)}deg` }); el.append(shEl, imgEl); }
      // 본체 영역(그림자 제외) 기준으로 잡기 범위·이름표 배치. 작은 물건도 최소 64×40은 잡히게
      const bb = use3d && A.b ? A.b : [0, 0, 1, 1], bx0 = -w / 2 + w * bb[0], bx1 = -w / 2 + w * bb[2], by0 = -hh / 2 + hh * bb[1], by1 = -hh / 2 + hh * bb[3];
      const cx = (bx0 + bx1) / 2, hw = Math.max(bx1 - bx0, 64) / 2 + 4, ht = Math.max(by1 - by0, 26);
      const tag = h('span', { class: 'pk-tag', style: `left:${cx.toFixed(1)}px;top:${(by1 + 1).toFixed(1)}px` }, it.name);
      const hit = h('i', { class: 'pk-hit', style: `left:${(cx - hw).toFixed(1)}px;top:${(by1 - ht - 4).toFixed(1)}px;width:${(hw * 2).toFixed(1)}px;height:${(ht + 22).toFixed(1)}px` });
      el.append(tag, hit); root.append(el);
      return { it, el, imgEl, shEl, tag, hit, x, y, ox: x, oy: y, w, hh, done: false };
    });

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
    /* ---------- v12.3 효과: 분위기 조명 · 꼬리 · 종류별 조각 · 입구에서 솟는 빛 · 연속 · 진행 도장 · 채움 계기 · 끝 장면 ---------- */
    const mkc = FXL.mk, FXS = 1.5, fxc = h('canvas', { width: LW * FXS, height: LH * FXS, class: 'pk-fxc' }), fg = fxc.getContext('2d'); root.append(fxc);
    const RM = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FS = { t: 0, t0: 0, at: performance.now(), win: -1, bad: -1, time: -1, trail: [], beams: [], stamps: [], combo: 0, comboT: 99, sweep: -1, fill: { bag: 0, drawer: 0 }, flashN: { bag: 9, drawer: 9 }, cues: [], orb: 0, wrong: null, home: 0, bolt: 5 + Math.random() * 3, boltA: 0, tubes: [1, 1, 1, 1, 1], tubeT: [0, 0, 0, 0, 0], lit: 5 };
    const cue = (s, fn) => FS.cues.push([s, fn]), PX = 422, MOUTH = k => [(k.mouth.x0 + k.mouth.x1) / 2, k.mouth.lip];
    Object.assign(SND, { latch: () => { tone(1500, .04, 'square', .05); tone(2300, .06, 'triangle', .05, .05); burst(.05, 'highpass', 2600, .07); }, lock: () => { tone(420, .05, 'square', .04); tone(260, .09, 'square', .05, .07); burst(.07, 'bandpass', 1700, .08, 1, .07); }, sw: () => { tone(980, .03, 'square', .045); tone(240, .06, 'square', .04, .03); },
      door: () => { burst(.42, 'lowpass', 520, .08, .6); tone(196, .3, 'sine', .04); [523, 659, 784].forEach((f, i) => tone(f, .3, 'sine', .035, .12 + i * .05)); }, stamp: () => { tone(92, .13, 'sine', .13); burst(.08, 'lowpass', 900, .1); }, wrong: () => { tone(196, .2, 'sawtooth', .05); tone(147, .32, 'sawtooth', .05, .16); burst(.2, 'lowpass', 500, .1); },
      over: () => { [784, 659, 523, 392].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .12)); tone(98, .4, 'sine', .07, .5); }, tube: () => { tone(1700, .02, 'square', .014); tone(120, .1, 'sine', .035, .02); }, thunder: () => burst(1.2, 'lowpass', 120, .05, .5) });

    /* 분위기: 곱하는 색(mul) + 창빛(light). 작게 그려 크게 붙여 가장자리를 부드럽게 */
    const soft = (d, fn) => { const k = document.createElement('canvas'); k.width = Math.ceil(LW / d); k.height = Math.ceil(LH / d); const q = k.getContext('2d'); q.scale(1 / d, 1 / d); fn(q); return k; };
    const LG = (q, a, s) => { const v = q.createLinearGradient(...a); s.forEach((x, i) => v.addColorStop(i / (s.length - 1), x)); return v; }, RG = (q, a, s) => { const v = q.createRadialGradient(...a); s.forEach(x => v.addColorStop(x[0], x[1])); return v; };
    const panes = (q, ox, oy, pw, ph, nx, ny, col) => { q.save(); q.transform(1, .1, -.46, 1, ox, oy); q.fillStyle = col; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) q.fillRect(i * (pw + 15), j * (ph + 13), pw, ph); q.restore(); };
    const MD = [
      { n: '노을 지는 창가', mul: q => LG(q, [0, 0, 852, 480], ['#ffc79c', '#e8906c', '#7d4a6c']), op: 'screen', la: .62, light: q => { panes(q, 250, -60, 128, 168, 4, 2, '#ff8a34'); panes(q, 90, 330, 118, 170, 5, 2, '#d8602c'); } },
      { n: '밤, 스탠드 하나', mul: q => RG(q, [322, 176, 30, 322, 176, 620], [[0, '#fff4da'], [.32, '#f2c890'], [.62, '#7f6678'], [1, '#20244a']]), op: 'screen', la: .5, light: q => { q.fillStyle = RG(q, [310, 160, 0, 310, 160, 320], [[0, '#8a5a1c'], [.6, '#4a2c0a'], [1, '#000']]); q.fillRect(0, 0, LW, LH); } },
      { n: '비 내리는 창가', mul: q => LG(q, [0, 0, 852, 548], ['#8fb2d6', '#6f8fb4', '#4c6488']), op: 'screen', la: .5, light: q => { panes(q, 250, -50, 150, 190, 4, 2, '#5f8cb0'); panes(q, 60, 360, 140, 170, 5, 1, '#3c6284'); } },
      { n: '눈 오는 밤', mul: q => LG(q, [0, 0, 300, 548], ['#9a90e0', '#6f6cc0', '#4a4690']), op: 'screen', la: .55, light: q => { q.fillStyle = RG(q, [560, 90, 0, 560, 90, 420], [[0, '#7888d8'], [.5, '#38449a'], [1, '#000']]); q.fillRect(0, 0, LW, LH); panes(q, 430, -30, 120, 150, 3, 2, '#5a6ab8'); } },
      { n: '불 꺼지는 사무실', mul: q => LG(q, [0, 0, 0, 548], ['#8ea6c0', '#7890a8', '#566a80']), op: 'screen', la: .3, light: q => { q.fillStyle = LG(q, [0, 0, 852, 0], ['#14304c', '#0a141c', '#0a4026']); q.fillRect(0, 0, LW, LH); } }
    ][mi], MOOD = MOODS[mi];
    const LIGHT = soft(6, q => { q.fillStyle = '#000'; q.fillRect(0, 0, LW, LH); MD.light(q); });
    const grade = (q, amt, la) => { q.save(); q.globalCompositeOperation = 'multiply'; q.globalAlpha = amt; q.fillStyle = MD.mul(q); q.fillRect(0, 0, LW, LH); q.globalCompositeOperation = MD.op; q.globalAlpha = (la == null ? amt : la) * MD.la; q.imageSmoothingQuality = 'high'; q.drawImage(LIGHT, 0, 0, LW, LH); q.restore(); };
    /* 그림 한 장에 조명을 입혀 캔버스로 구움(모양은 그대로) */
    const litCv = (e, x, y, w, hh, amt, la) => { if (!e.naturalWidth) return e; const k = document.createElement('canvas'); k.width = e.naturalWidth || 1; k.height = e.naturalHeight || 1; const q = k.getContext('2d', { willReadFrequently: true }); q.drawImage(e, 0, 0); q.save(); q.scale(k.width / w, k.height / hh); q.translate(-x, -y); grade(q, amt, la); q.restore(); q.globalCompositeOperation = 'destination-in'; q.drawImage(e, 0, 0); k.className = e.className; k.style.cssText = e.style.cssText; return k; };
    const hueOf = e => { const k = document.createElement('canvas'); k.width = k.height = 14; const q = k.getContext('2d', { willReadFrequently: true }); q.drawImage(e, 0, 0, 14, 14); const d = q.getImageData(0, 0, 14, 14).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { const w = .12 + (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])) / 255; for (let j = 0; j < 3; j++) s[j] += d[i + j] * w; n += w; } if (!n) return '255,240,210'; const v = s.map(x => x / n), f = Math.max(1, 210 / Math.max(...v, 1)); return v.map(x => Math.round(Math.min(255, x * f + 18))).join(','); };
    /* 고정 그림에 넣는 얼음 가지(눈 오는 밤) */
    const frost = q => { let sd = 77; const r1 = () => (sd = sd * 16807 % 2147483647) / 2147483647; q.lineCap = 'round'; const br = (x, y, a, l, w, dp) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; q.strokeStyle = `rgba(226,236,255,${(.22 + w * .14).toFixed(2)})`; q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.lineTo(X, Y); q.stroke(); if (dp > 0) for (let i = 1; i < 5; i++) for (const s of [-1, 1]) br(x + (X - x) * i / 5, y + (Y - y) * i / 5, a + s * 1.03, l * (.36 - i * .045), w * .62, dp - 1); };
      for (let i = 0; i < 34; i++) { const c0 = i % 4, x = c0 % 2 ? 852 : 0, y = c0 > 1 ? 548 : 0, al = r1(), ed = r1() < .5; br(ed ? x : Math.abs(x - al * 210), ed ? Math.abs(y - al * 170) : y, Math.atan2(274 - y, 426 - x) + (r1() - .5) * 1.2, 34 + r1() * 58, 1.2 + r1() * 1.2, 2); } };
    const bake = () => {
      if (deskIm.naturalWidth) { const k = document.createElement('canvas'); k.width = 1278; k.height = 822; k.className = 'pk-desk'; const q = k.getContext('2d', { willReadFrequently: true }); q.scale(1.5, 1.5); q.drawImage(deskIm, 0, 0, LW, LH); grade(q, 1); if (MOOD === 'snow') frost(q); if (MOOD === 'rain') for (let i = 0; i < 170; i++) { const x = Math.random() * 852, y = Math.random() * 548, s = 1.2 + Math.random() * Math.random() * 4.2; q.fillStyle = 'rgba(18,34,66,.32)'; q.beginPath(); q.ellipse(x + s * .3, y + s * .45, s, s * 1.15, .4, 0, 7); q.fill(); q.fillStyle = 'rgba(206,232,252,.34)'; q.beginPath(); q.ellipse(x, y, s * .8, s * .95, .4, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillRect(x - s * .4, y - s * .45, Math.max(.7, s * .28), Math.max(.7, s * .28)); } const vg = soft(6, v => { v.fillStyle = RG(v, [426, 250, 260, 426, 250, 560], [[0, 'rgba(12,8,24,0)'], [1, 'rgba(12,8,24,.5)']]); v.fillRect(0, 0, LW, LH); }); q.drawImage(vg, 0, 0, LW, LH); deskIm.replaceWith(k); }
      for (const k of conts) { const [x0, y0, x1, y1] = k.S.box, W = x1 - x0, H = y1 - y0;
        k.raw = k.fr[k.fr.length - 1]; k.fr = k.fr.map(e => { const cv = litCv(e, x0, y0, W, H, .6, .3); e.replaceWith(cv); const hl = document.createElement('canvas'); hl.width = W + 40; hl.height = H + 40; const q = hl.getContext('2d', { willReadFrequently: true }); q.shadowColor = 'rgba(255,214,110,1)'; q.shadowBlur = 15; for (let i = 0; i < 3; i++) q.drawImage(e, 20, 20, W, H); k.halo.append(hl); k.hl.push(hl); return cv; });
        k.fz = k.fz.map(e => { const cv = litCv(e, x0, k.S.frontTop, W, y1 - k.S.frontTop, .6, .3); e.replaceWith(cv); return cv; }); showFrame(k); }
      items.forEach((I, i) => { if (!I.imgEl) return; I.col = 'pk' + i; I.rgb = FXL.RGB[I.col] = hueOf(I.imgEl); FXL.spr(ag, 'glow', I.col, 0, 0, 1, 0); FXL.spr(ag, 'star', I.col, 0, 0, 1, 0); const cv = litCv(I.imgEl, I.x - I.w / 2, I.y - I.hh / 2, I.w, I.hh, .34); I.imgEl.replaceWith(cv); I.imgEl = cv; try { I.el.animate([{ transform: 'translateY(-16px)', opacity: 0 }, { transform: 'translateY(2px)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: (i % 5) * 26, fill: 'backwards', easing: 'ease-out' }); } catch (e) {} });
    };

    /* 떠다니는 것(책상 위, 물건 아래에만 그림) */
    const rN = (n, f) => Array.from({ length: n }, (_, i) => f(i)), R0 = (a, b) => a + Math.random() * (b - a);
    const motes = rN(MOOD === 'dusk' ? 34 : MOOD === 'lamp' ? 26 : 12, () => ({ x: R0(0, 852), y: R0(0, 548), s: R0(1.6, 4.4), p: R0(0, 6.3), v: R0(5, 15) }));
    const drops = MOOD === 'rain' ? rN(40, () => ({ x: R0(-40, 1080), y: R0(-60, 548), v: R0(50, 190), s: R0(.6, 1.25), p: R0(0, 6) })) : [], flakes = MOOD === 'snow' ? rN(52, i => ({ x: R0(0, 852), y: R0(0, 548), v: R0(26, 62), s: i < 28 ? R0(5, 12) : R0(2, 4.6), dk: i < 28, p: R0(0, 6) })) : [];
    const DROP = (() => { const [k, q] = mkc(16, 60); q.lineCap = 'round'; for (const [w, c0, dx] of [[7, 'rgba(22,40,74,.3)', 1.4], [3, 'rgba(204,230,250,.26)', -.6]]) { const v = q.createLinearGradient(0, 0, 0, 52); v.addColorStop(0, 'rgba(200,225,255,0)'); v.addColorStop(1, c0); q.strokeStyle = v; q.lineWidth = w; q.beginPath(); q.moveTo(8 + dx, 4); q.lineTo(8 + dx, 48); q.stroke(); } q.fillStyle = 'rgba(20,36,70,.4)'; q.beginPath(); q.ellipse(9, 50, 5.4, 7, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(196,224,248,.5)'; q.beginPath(); q.ellipse(7.8, 49.4, 3.8, 5.4, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.9)'; q.beginPath(); q.ellipse(6.4, 47.4, 1.1, 1.7, 0, 0, 7); q.fill(); return k; })();
    const DOT = (() => { const [k, q] = mkc(32, 32); q.fillStyle = RG(q, [16, 16, 0, 16, 16, 16], [[0, 'rgba(18,14,60,.55)'], [.5, 'rgba(18,14,60,.3)'], [1, 'rgba(18,14,60,0)']]); q.fillRect(0, 0, 32, 32); return k; })();
    const LEAFS = MOOD === 'dusk' ? soft(4, q => { let sd = 411; const r1 = () => (sd = sd * 16807 % 2147483647) / 2147483647; q.fillStyle = q.strokeStyle = 'rgb(70,24,44)'; q.lineCap = 'round'; for (const [ex, ey, bx, by] of [[560, 96, 700, -30], [610, 236, 760, 20], [742, 318, 826, 90], [500, 10, 640, -60]]) { const at = u => { const w = 1 - u; return [w * w * 880 + 2 * w * u * bx + u * u * ex, w * w * -20 + 2 * w * u * by + u * u * ey]; }; q.lineWidth = 3.4; q.beginPath(); for (let i = 0; i <= 12; i++) q.lineTo(...at(i / 12)); q.stroke();
      for (let i = 2; i <= 9; i++) { const u = i / 9, [x, y] = at(u), [x2, y2] = at(Math.max(0, u - .04)), dir = Math.atan2(y - y2, x - x2), n = i === 9 ? [0] : [i % 2 ? .8 : -.8]; for (const s of n) { const l = 25 - u * 6 + r1() * 7, an = dir + s + (r1() - .5) * .5; q.save(); q.translate(x, y); q.rotate(an); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(l * .8, -l * .62, l * 2, 0); q.quadraticCurveTo(l * .8, l * .62, 0, 0); q.fill(); q.restore(); } } } }) : null;
    const LEAFC = LEAFS && (() => { const k = document.createElement('canvas'); k.width = 98; k.height = 90; k.getContext('2d').drawImage(LEAFS, -115, 0); return k; })();
    const TUBE = MOOD === 'off' ? soft(5, q => { q.save(); q.transform(1, .06, -.34, 1, 0, 0); q.fillStyle = 'rgba(226,246,255,.3)'; q.fillRect(300, -20, 104, 540); q.fillStyle = 'rgba(248,253,255,.5)'; q.fillRect(324, -10, 56, 520); q.restore(); }) : null;
    const MOTH = (() => { const [k, q] = mkc(26, 20); q.fillStyle = '#5a4634'; q.beginPath(); q.ellipse(8, 9, 7, 5, .5, 0, 7); q.ellipse(18, 9, 7, 5, -.5, 0, 7); q.fill(); q.fillStyle = '#e8d2a6'; q.beginPath(); q.ellipse(8, 8.5, 5, 3.2, .5, 0, 7); q.ellipse(18, 8.5, 5, 3.2, -.5, 0, 7); q.fill(); q.fillStyle = '#33261c'; q.fillRect(12, 4, 2.4, 12); return k; })();
    const SWEEP = (() => { const [k, q] = mkc(180, 20, 1); q.fillStyle = LG(q, [0, 0, 180, 0], ['rgba(255,244,214,0)', 'rgba(255,244,214,.75)', 'rgba(255,244,214,0)']); q.fillRect(0, 0, 180, 20); return k; })();
    const BULBC = ['red', 'gold', 'green', 'blue', 'pink'];
    const ambFrame = dt => { const q = ag, T = FS.t; q.clearRect(0, 0, LW, LH); q.imageSmoothingQuality = 'low';
      if (LEAFC) { q.save(); q.translate(852, 0); q.rotate(Math.sin(T * .7) * .03); q.translate(-852, 0); q.globalAlpha = .4; q.drawImage(LEAFC, 460, 0, 392, 360); q.restore(); }
      if (MOOD === 'lamp') { FXL.spr(q, 'glow', 'gold', 300, 150, 330, .2 + .025 * Math.sin(T * 9) * Math.sin(T * 2.3)); const mx = 250 + Math.sin(T * 1.3) * 130, my = 120 + Math.cos(T * 1.9) * 70; q.globalAlpha = .3; q.drawImage(DOT, mx + 12, my + 26, 40, 30); q.globalAlpha = 1; q.save(); q.translate(mx, my); q.scale(.5 + .5 * Math.abs(Math.sin(T * 17)), 1); q.drawImage(MOTH, -13, -10, 26, 20); q.restore(); }
      if (MOOD === 'rain') { for (const d of drops) { const go = Math.max(.12, Math.sin(T * 1.7 + d.p) + .45); d.y += d.v * go * dt; d.x -= d.v * go * dt * .46; if (d.y > 570) { d.y = -50; d.x = R0(-40, 1100); } q.save(); q.translate(d.x, d.y); q.rotate(.43); q.globalAlpha = .9; q.drawImage(DROP, -8 * d.s, -50 * d.s, 16 * d.s, 60 * d.s); q.restore(); }
        FS.bolt -= dt; if (FS.bolt < 0 && !RM) { FS.bolt = 7 + Math.random() * 6; FS.boltA = 1; if (FS.win < 0 && FS.bad < 0) snd('thunder'); } if (FS.boltA > 0) { FS.boltA = Math.max(0, FS.boltA - dt * 2.6); q.globalAlpha = .34 * FS.boltA * (FS.boltA > .72 || FS.boltA < .55 ? 1 : .35); q.fillStyle = '#dcecff'; q.fillRect(0, 0, LW, LH); } }
      if (MOOD === 'snow') { for (const f of flakes) { f.y += f.v * dt; f.x += Math.sin(T * .9 + f.p) * 16 * dt; if (f.y > 560) { f.y = -14; f.x = R0(0, 852); } if (f.dk) { q.globalAlpha = .8; q.drawImage(DOT, f.x - f.s * 1.3, f.y - f.s, f.s * 2.6, f.s * 2.2); } else FXL.spr(q, 'glow', 'white', f.x, f.y, f.s * 1.9, .85); }
        q.globalAlpha = 1; q.strokeStyle = 'rgba(20,16,50,.75)'; q.lineWidth = 2; q.beginPath(); for (let i = 0; i <= 28; i++) q.lineTo(i * 31, 4 + 7 * Math.abs(Math.sin(i * .785))); q.stroke(); for (let i = 0; i < 18; i++) { const x = 20 + i * 48, y = 10 + (i % 3) * 3, a = .35 + .6 * Math.max(0, Math.sin(T * 2.4 + i * 2.1)); FXL.spr(q, 'glow', BULBC[i % 5], x, y, 24, a); q.fillStyle = `rgb(${FXL.RGB[BULBC[i % 5]]})`; q.beginPath(); q.ellipse(x, y, 3.4, 4.6, 0, 0, 7); q.fill(); } }
      if (MOOD === 'off') { const f = FS.t0 ? clamp(c.elapsed() / c.limit, 0, 1) : 0, off = Math.min(4, Math.max(Math.floor(placed / 5), Math.floor(f * 5))); if (5 - off < FS.lit) { FS.lit--; FS.tubeT[FS.lit] = .001; if (FS.win < 0) snd('tube'); }
        if (!FS.tubeK || FS.tubeN !== FS.lit) { FS.tubeN = FS.lit; FS.tubeK = soft(4, v => { const gn = (5 - FS.lit) / 5; v.globalCompositeOperation = 'lighter'; v.globalAlpha = .62; for (let i = 0; i < FS.lit; i++) v.drawImage(TUBE, i * 184 - 250, 0, LW, LH); FXL.spr(v, 'glow', 'green', 862, 240, 230, .14 + gn * .5); FXL.spr(v, 'glow', 'blue', 0, 300, 280, .08 + gn * .4); }); }
        q.drawImage(FS.tubeK, 0, 0, LW, LH); if (FS.lit < 5) { const u = FS.tubeT[FS.lit] += dt; if (!RM && u < .5 && Math.sin(u * 70) > 0) { q.globalCompositeOperation = 'lighter'; q.globalAlpha = .6; q.drawImage(TUBE, FS.lit * 184 - 250, 0, LW, LH); q.globalCompositeOperation = 'source-over'; } } }
      q.globalCompositeOperation = 'lighter'; const mc = MOOD === 'dusk' || MOOD === 'lamp' ? 'gold' : MOOD === 'off' ? 'green' : 'ice'; for (const m of motes) { m.x += Math.sin(T * .5 + m.p) * 7 * dt; m.y -= m.v * dt; if (m.y < -6) { m.y = 554; m.x = R0(0, 852); } if (MOOD === 'lamp' && Math.hypot(m.x - 310, m.y - 170) > 330) continue; FXL.spr(q, 'glow', mc, m.x, m.y, m.s * 2, .45 + .45 * Math.sin(T * 1.6 + m.p)); }
      if (FS.sweep >= 0) { FS.sweep += dt / .75; if (FS.sweep > 1) FS.sweep = -1; else { q.globalAlpha = .55 * Math.sin(FS.sweep * 3.1416); q.save(); q.transform(1, 0, -.46, 1, -200 + FS.sweep * 1400, 0); q.drawImage(SWEEP, -90, 0, 180, LH); q.restore(); } }
      q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; };

    /* 종류별 조각: 종이 · 금속 · 가죽/천 · 유리 · 플라스틱(물건 소리 갈래를 그대로 따름) */
    const MAT = { card: 'paper', paper: 'paper', key: 'metal', metal: 'metal', clunk: 'metal', leather: 'cloth', fabric: 'cloth', glass: 'glass', ceramic: 'glass' };
    const matFx = (I, x, y, n) => { const m = MAT[I.it.snd] || 'plastic', c0 = `rgb(${I.rgb || '255,240,210'})`, up = { ang: -1.57, spread: 1.5 };
      if (m === 'paper') FXL.burst(x, y, n, { k: 'paper', c: ['#fffdf4', '#eef4ff', c0], sp: 190, g: 260, drag: 2.2, life: .85, s: 4.6, ...up });
      else if (m === 'metal') { FXL.burst(x, y, n + 6, { c: ['gold', 'white'], sp: 300, g: 420, life: .45, s: 2.6 }); FXL.burst(x, y, 4, { k: 'star', c: 'white', sp: 110, g: 40, life: .5, s: 9 }); }
      else if (m === 'cloth') { FXL.burst(x, y, n, { k: 'smoke', c: `rgba(${I.rgb || '220,190,160'},.9)`, sp: 90, g: -20, drag: 2.6, life: .6, s: 9, a: .75 }); FXL.burst(x, y, 6, { k: 'ink', c: c0, sp: 170, g: 420, life: .55, s: 2.4, ...up }); }
      else if (m === 'glass') { FXL.burst(x, y, n, { k: 'shard', c: ['#e6f8ff', '#a9dcff', '#ffffff'], sp: 220, g: 460, life: .7, s: 5, ...up }); FXL.burst(x, y, 4, { k: 'star', c: 'ice', sp: 90, g: 20, life: .55, s: 10 }); }
      else FXL.burst(x, y, n, { k: 'chip', c: [c0, '#ffffff', c0], sp: 210, g: 520, life: .6, s: 3.4, ...up }); };
    const fxPick = I => { FXL.ring(I.x, I.y, 54, I.rgb || '255,240,210', 6, .34); FXL.ring(I.x, I.y, 34, 'white', 3, .24); if (I.col) FXL.flare(I.x, I.y, 62, I.col, .3, .85); FXL.burst(I.x, I.y + 12, 7, { k: 'smoke', c: 'rgba(255,240,214,.85)', sp: 80, g: -10, drag: 3, life: .45, s: 6, a: .6 }); FXL.burst(I.x, I.y, 6, { k: 'star', c: 'white', sp: 120, g: 0, life: .4, s: 6 }); FS.trail = []; };
    const fxHome = I => { FXL.burst(I.ox, I.oy + 12, 6, { k: 'smoke', c: 'rgba(255,240,214,.85)', sp: 70, g: -8, drag: 3, life: .4, s: 6, a: .55 }); FXL.ring(I.ox, I.oy, 36, 'white', 3, .28); };
    const fxDrop = (I, k) => { matFx(I, I.x, I.y, 9); FS.combo = FS.comboT < 4.5 ? FS.combo + 1 : 1; FS.comboT = 0; I.nth = placed; I.cb = FS.combo; };
    const fxIn = (I, k) => { const [mx, my] = MOUTH(k), cc = k.key === 'bag' ? 'gold' : 'ice', n = I.cb, pw = Math.min(1, .45 + n * .045), x = I.tx; FS.fill[k.key]++; FS.flashN[k.key] = 0;
      FS.beams.push({ x: mx, y: my, w: (k.mouth.x1 - k.mouth.x0) * .94, t: 0, c: cc, p: pw }); FXL.ring(x, my - 8, 46 + n * 3, cc, 6, .4); FXL.burst(x, my - 10, 8 + Math.min(14, n), { c: [cc, 'white'], ang: -1.57, spread: .8, sp: 230 + n * 9, life: .5, g: 340 }); if (n > 2) FXL.burst(x, my - 14, Math.min(9, n - 1), { k: 'star', c: n >= 15 ? 'pink' : n >= 10 ? 'gold' : cc, ang: -1.57, spread: 1, sp: 190, g: 120, life: .75, s: 8 }); if (I.col) FXL.flare(x, my - 8, 70, I.col, .3, .7);
      FXL.pop('+1', x, my - 40, k.key === 'bag' ? '#ffe28a' : '#c8ecff', 21, { life: .7, rise: 40 }); if (n > 1) tone(494 * Math.pow(1.0595, Math.min(19, n)), .09, 'triangle', .035, .04);
      if ([5, 10, 15].includes(n)) { FXL.firework(PX, 350, n >= 15 ? 'pink' : n >= 10 ? 'gold' : 'green'); }
      if (I.nth % 5 === 0) FS.stamps.push({ i: I.nth / 5 - 1, t: -.05 }); };

    /* 미리 굽는 것: 입구 빛기둥 · 도장 · 계기 · 열쇠 · 문 · 문 쪽 빛 · 화살표 */
    const BEAM = {}; for (const [n, v] of [['gold', '255,214,120'], ['ice', '170,226,255']]) BEAM[n] = (() => { const [k, q] = mkc(120, 100, 1); q.fillStyle = LG(q, [0, 100, 0, 0], [`rgba(${v},.95)`, `rgba(${v},.35)`, `rgba(${v},0)`]); q.beginPath(); q.moveTo(16, 100); q.lineTo(104, 100); q.lineTo(120, 0); q.lineTo(0, 0); q.fill(); q.globalCompositeOperation = 'destination-in'; q.fillStyle = LG(q, [0, 0, 120, 0], ['rgba(0,0,0,0)', '#000', '#000', '#000', 'rgba(0,0,0,0)']); q.fillRect(0, 0, 120, 100); return k; })();
    const STAMP = [...'책상정리'].map(s => { const [k, q] = mkc(92, 92); q.translate(46, 46); q.rotate(-.1); q.fillStyle = 'rgba(255,248,238,.95)'; q.beginPath(); q.roundRect(-37, -37, 74, 74, 12); q.fill(); q.strokeStyle = '#d2342a'; q.lineWidth = 6; q.stroke(); q.lineWidth = 2; q.beginPath(); q.roundRect(-29, -29, 58, 58, 7); q.stroke(); q.fillStyle = '#d2342a'; q.font = "400 44px 'Galmuri Display','Galmuri11',sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(s, 0, 2); return k; });
    const GPOS = { bag: [257, 485], drawer: [702, 355] }, [GPL, gq] = mkc(90, 37); { gq.fillStyle = 'rgba(20,16,22,.88)'; gq.beginPath(); gq.roundRect(1, 1, 88, 35, 7); gq.fill(); gq.strokeStyle = 'rgba(255,240,210,.55)'; gq.lineWidth = 1.6; gq.stroke(); for (let i = 0; i < 12; i++) { gq.fillStyle = 'rgba(255,255,255,.16)'; gq.fillRect(7 + i * 6.4, 31 - (7 + i * 1.6), 4.4, 7 + i * 1.6); } }
    const KEY = (() => { const [k, q] = mkc(64, 26); q.strokeStyle = '#3a4152'; q.fillStyle = '#e6ecf6'; q.lineWidth = 2.4; q.lineJoin = 'round'; q.beginPath(); q.rect(4, 10, 34, 6); q.rect(8, 15, 4, 6); q.rect(16, 15, 4, 5); q.stroke(); q.fill(); q.beginPath(); q.arc(49, 13, 11, 0, 7); q.arc(49, 13, 4.4, 0, 7, true); q.fill(); q.stroke(); return k; })();
    const DX = 650, DY = 46, DW = 164, DH = 272, [DOOR, dq] = mkc(DW, DH); { dq.fillStyle = LG(dq, [0, 0, 0, DH], ['#fff6d8', '#ffe3a0', '#f2b868']); dq.fillRect(0, 0, DW, DH); dq.fillStyle = '#fffdf0'; dq.beginPath(); dq.moveTo(0, 0); dq.lineTo(DW, 0); dq.lineTo(108, 62); dq.lineTo(56, 62); dq.fill(); dq.fillStyle = '#ffffff'; for (const [y, w] of [[10, 52], [32, 36], [48, 24]]) dq.fillRect(82 - w / 2, y, w, 8 - y * .08);
      dq.fillStyle = '#c98d52'; dq.beginPath(); dq.moveTo(0, DH); dq.lineTo(DW, DH); dq.lineTo(108, 178); dq.lineTo(56, 178); dq.fill(); dq.fillStyle = 'rgba(255,236,190,.55)'; dq.beginPath(); dq.moveTo(46, DH); dq.lineTo(118, DH); dq.lineTo(94, 178); dq.lineTo(70, 178); dq.fill(); dq.fillStyle = '#e8b878'; dq.fillRect(56, 62, 52, 116); dq.fillStyle = '#8fa4b8'; dq.fillRect(66, 92, 32, 86); dq.strokeStyle = '#5f7488'; dq.lineWidth = 2; dq.strokeRect(66, 92, 32, 86); dq.beginPath(); dq.moveTo(82, 92); dq.lineTo(82, 178); dq.stroke(); dq.strokeStyle = 'rgba(140,84,40,.45)'; dq.lineWidth = 1.5; for (const [a, b, e, f] of [[0, 0, 56, 62], [DW, 0, 108, 62], [0, DH, 56, 178], [DW, DH, 108, 178]]) { dq.beginPath(); dq.moveTo(a, b); dq.lineTo(e, f); dq.stroke(); } }
    const SPILL = soft(4, q => { q.fillStyle = RG(q, [DX + DW / 2, DY + DH - 10, 20, DX + DW / 2 - 120, DY + DH + 60, 640], [[0, 'rgba(255,226,150,.85)'], [.45, 'rgba(255,190,100,.36)'], [1, 'rgba(255,170,80,0)']]); q.beginPath(); q.moveTo(DX, DY + DH - 6); q.lineTo(DX + DW, DY + DH - 6); q.lineTo(790, 560); q.lineTo(-60, 560); q.lineTo(-60, 470); q.fill(); });
    const DARK = soft(4, q => { q.fillStyle = 'rgba(10,10,34,.74)'; q.fillRect(0, 0, LW, LH); q.globalCompositeOperation = 'destination-out'; q.drawImage(SPILL, 0, 0, LW, LH); });
    const arrow = (g, x, y, s, a, col) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.lineJoin = 'round'; g.beginPath(); g.moveTo(1, 0); g.lineTo(.05, -.86); g.lineTo(.05, -.36); g.lineTo(-.9, -.36); g.lineTo(-.9, .36); g.lineTo(.05, .36); g.lineTo(.05, .86); g.closePath(); g.lineWidth = .36; g.strokeStyle = 'rgba(24,18,24,.95)'; g.stroke(); g.fillStyle = col; g.fill(); g.restore(); };
    const SHADE = (() => { const [k, q] = mkc(8, LH / 2, 1); q.fillStyle = LG(q, [0, 0, 0, LH / 2], ['rgba(16,8,20,.62)', 'rgba(16,8,20,.58)', 'rgba(16,8,20,.2)', 'rgba(16,8,20,.08)']); q.fillRect(0, 0, 8, LH / 2); return k; })();
    const CCOL = { bag: '#ffc64a', drawer: '#7cc8ff' }, SIDS = ['02', '03', '04', '05', '06', '07', '08', '09', '10'], SNM = ['김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'];
    let si = TST && TST.staff != null && SIDS.includes(String(TST.staff)) ? SIDS.indexOf(String(TST.staff)) : Math.floor(Math.random() * 9), ACT = null; if (!(TST && TST.staff != null) && si === G.pack.lastStaff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; G.pack.lastStaff = si; staffParts(SIDS[si], 210 * FXS, p => { ACT = p; });
    const HELLO = pick(['내일 봬요!', '같이 내려가요!', '문 잡고 있을게요!', '오늘 고생했어요!']);
    const edgePt = u => { let d = ((u % 1) + 1) % 1 * 2784; if (d < 844) return [4 + d, 4]; d -= 844; if (d < 540) return [848, 4 + d]; d -= 540; if (d < 844) return [848 - d, 544]; return [4, 544 - (d - 844) * .97]; };
    const bez = (a, b, u) => { const w = 1 - u, cx = (a[0] + b[0]) / 2, cy = Math.min(a[1], b[1]) - 30; return [w * w * a[0] + 2 * w * u * cx + u * u * b[0], w * w * a[1] + 2 * w * u * cy + u * u * b[1]]; };
    const EM = { fg0: 0 };

    const drawBack = dt => {   // 채움 계기
      for (const k of conts) { const [gx, gy] = GPOS[k.key], n = FS.win >= 0 ? 12 : FS.fill[k.key], cc = k.key === 'bag' ? 'gold' : 'ice'; FS.flashN[k.key] += dt; fg.drawImage(GPL, gx, gy, 90, 37); fg.fillStyle = CCOL[k.key]; for (let i = 0; i < n; i++) { const hh = 7 + i * 1.6; fg.fillRect(gx + 7 + i * 6.4, gy + 31 - hh, 4.4, hh); } if (n && FS.flashN[k.key] < .5) { const u = 1 - FS.flashN[k.key] / .5, x = gx + 9 + (n - 1) * 6.4; fg.globalCompositeOperation = 'lighter'; FXL.spr(fg, 'glow', cc, x, gy + 22, 34 * u + 6, u); fg.globalCompositeOperation = 'source-over'; } } };
    const drawTrail = () => { const P = FS.trail; if (drag) { const I = drag.I, L = P[P.length - 1]; FS.tcol = I.col || 'white'; const nx = I.x, ny = I.y - 7; if (!L || Math.hypot(L[0] - nx, L[1] - ny) > 3) { if (L) { const d = Math.hypot(L[0] - nx, L[1] - ny), m = Math.min(12, Math.floor(d / 9)); for (let i = 1; i <= m; i++) P.push([L[0] + (nx - L[0]) * i / (m + 1), L[1] + (ny - L[1]) * i / (m + 1), FS.t]); FS.orb += d; if (FS.orb > 46) { FS.orb = 0; FXL.put({ k: 'star', c: FS.tcol, x: nx + R0(-14, 14), y: ny + R0(-10, 10), vy: 24, g: 60, s: 7, life: .55 }); } } P.push([nx, ny, FS.t]); } }
      while (P.length && (FS.t - P[0][2] > .32 || P.length > 70)) P.shift(); for (const p of P) { const a = 1 - (FS.t - p[2]) / .32; FXL.spr(fg, 'glow', FS.tcol, p[0], p[1], 8 + 17 * a, .42 * a); } fg.globalCompositeOperation = 'lighter'; for (const p of P) { const a = 1 - (FS.t - p[2]) / .32; FXL.spr(fg, 'glow', 'white', p[0], p[1], 5 + 7 * a, .26 * a); } fg.globalCompositeOperation = 'source-over'; };
    const drawBeams = dt => { fg.globalCompositeOperation = 'lighter'; for (let i = FS.beams.length - 1; i >= 0; i--) { const b = FS.beams[i]; b.t += dt; const u = b.t / .55; if (u >= 1) { FS.beams.splice(i, 1); continue; } const e = 1 - Math.pow(1 - Math.min(1, u * 2.2), 3), hh = (90 + 90 * b.p) * e, w = b.w * (1.06 + .1 * u); fg.globalAlpha = (1 - u) * (.55 + .4 * b.p); fg.drawImage(BEAM[b.c], b.x - w / 2, b.y - hh, w, hh); }
      for (const k of conts) if (k.p > .5 && FS.win < 0) { const [mx, my] = MOUTH(k); FXL.spr(fg, 'glow', 'gold', mx, my - 14, 60 + 8 * Math.sin(FS.t * 7), .3 * k.p); EM.fg0 += dt * 12; if (EM.fg0 > 1) { EM.fg0 = 0; FXL.put({ k: 'glow', c: 'gold', x: R0(k.mouth.x0 + 20, k.mouth.x1 - 20), y: my - 8, vy: -46, s: 4, life: .7, a: .8 }); } } fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1; };
    const drawCombo = () => { const n = FS.combo; if (n < 2 || FS.comboT > 4.5 || FS.bad >= 0 || FS.time >= 0 || FS.win > .3) return; const k = Math.max(0, 1 - FS.comboT / .2), px = Math.round(Math.min(27, 15 + n * .85) + k * 8), a = Math.min(1, (4.5 - FS.comboT) * 3), cc = n >= 15 ? 'pink' : n >= 10 ? 'gold' : n >= 5 ? 'green' : 'white', col = n >= 15 ? '#ffb0d4' : n >= 10 ? '#ffe07a' : n >= 5 ? '#b4ffc8' : '#ffffff';
      fg.globalCompositeOperation = 'lighter'; if (n >= 5) FXL.rays(fg, PX, 470, 40 + n * 2.4, cc === 'white' ? 'gold' : cc, .5 * a, FS.t * .8); if (n >= 3) { const m = Math.min(8, 1 + Math.floor(n / 3)); for (let i = 0; i < m; i++) for (let j = 0; j < 5; j++) { const [x, y] = edgePt(FS.t * .13 + i / m - j * .006); FXL.spr(fg, 'glow', cc === 'white' ? 'ice' : cc, x, y, 14 - j * 2, (.8 - j * .14) * a); } } fg.globalCompositeOperation = 'source-over';
      fg.globalAlpha = a; FXL.label(fg, `연속 ${n}`, PX, 470, px, col); fg.fillStyle = 'rgba(20,16,20,.8)'; fg.fillRect(PX - 36, 492, 72, 7); fg.fillStyle = col; fg.fillRect(PX - 34, 494, 68 * Math.max(0, 1 - FS.comboT / 4.5), 3); fg.globalAlpha = 1; };
    const drawStamps = dt => { const s = FS.stamps[0]; if (!s || FS.bad >= 0 || FS.time >= 0) return; s.t += dt * (FS.stamps.length > 1 ? 2 : 1); const t = s.t; if (t < 0) return; const R1 = () => { if (s.to) return s.to; const r = cells[s.i].getBoundingClientRect(), R = root.getBoundingClientRect(), k = LW / (R.width || LW); return s.to = [(r.left + r.width / 2 - R.left) * k, (r.top + r.height / 2 - R.top) * k]; };
      let x = PX, y = 378, z = 1, a = 1; if (t < .13) { z = 2.3 - 1.3 * t / .13; a = t / .13; } else { if (!s.hit) { s.hit = 1; snd('stamp'); FS.sweep = 0; FXL.ring(PX, 378, 100, 'red', 9, .4); FXL.ring(PX, 378, 150, 'gold', 5, .6); FXL.burst(PX, 378, 16, { k: 'ink', c: '#d2342a', sp: 240, g: 420, life: .5, s: 3 }); FXL.burst(PX, 378, 8 + s.i * 4, { k: 'star', c: ['gold', 'white'], sp: 200, g: 50, life: .8, s: 9 }); if (s.i) FXL.confetti(PX, 372, 10 + s.i * 9, 90, 70); }
        if (t > .55) { const u = Math.min(1, (t - .55) / .28), e = u * u * (3 - 2 * u), to = R1(); [x, y] = bez([PX, 378], to, e); z = 1 - .7 * e; fg.globalCompositeOperation = 'lighter'; for (let j = 1; j < 7; j++) { const q = bez([PX, 378], to, Math.max(0, e - j * .045)); FXL.spr(fg, 'glow', 'red', q[0], q[1], 26 - j * 3, .5 - j * .06); } fg.globalCompositeOperation = 'source-over'; if (u >= 1) { cells[s.i].classList.add('on'); FXL.ring(to[0], to[1], 34, 'gold', 4, .35); FXL.burst(to[0], to[1] + 8, 9, { c: ['gold', 'red'], sp: 150, life: .4 }); tone(784 + s.i * 130, .12, 'triangle', .04); FS.stamps.shift(); return; } } else z = 1 + .12 * Math.max(0, 1 - (t - .13) / .1); }
      fg.globalAlpha = a; fg.drawImage(STAMP[s.i], x - 46 * z, y - 46 * z, 92 * z, 92 * z); fg.globalAlpha = 1; };

    /* 성공: 잠금쇠 → 열쇠 → 불 꺼짐 → 문 쪽 빛과 직원 */
    const drawWin = () => { const w = FS.win, dk = clamp((w - .72) / .22, 0, 1), op = clamp((w - .82) / .34, 0, 1), oe = 1 - Math.pow(1 - op, 3);
      if (w > .4 && w < 1.4) { const u = clamp((w - .4) / .14, 0, 1), r = clamp((w - .56) / .12, 0, 1); fg.save(); fg.globalAlpha = Math.min(1, u * 2) * clamp((1.4 - w) * 5, 0, 1); fg.translate(773 + 34 * (1 - u), 457); fg.rotate(r * 1.57); fg.drawImage(KEY, -8, -13, 64, 26); fg.restore(); fg.globalAlpha = 1; }
      if (dk > 0) { fg.globalAlpha = dk; if (oe < 1) { fg.fillStyle = `rgba(10,10,34,${(.74 * (1 - oe)).toFixed(3)})`; fg.fillRect(0, 0, LW, LH); } if (oe > 0) { fg.globalAlpha = oe; fg.drawImage(DARK, 0, 0, LW, LH); } fg.globalAlpha = 1; }
      if (op > 0) { fg.globalAlpha = oe * .3; fg.drawImage(SPILL, 0, 0, LW, LH); fg.globalAlpha = 1; FXL.rays(fg, DX + DW / 2, DY + 150, 250, 'gold', .4 * oe, FS.t * .25); } };
    const drawWin2 = () => { const w = FS.win, op = clamp((w - .82) / .34, 0, 1), oe = 1 - Math.pow(1 - op, 3); if (clamp((w - .72) / .22, 0, 1) <= 0) return; const da = clamp((w - .72) / .14, 0, 1); fg.globalAlpha = da; fg.fillStyle = '#241812'; fg.beginPath(); fg.roundRect(DX - 11, DY - 11, DW + 22, DH + 14, 6); fg.fill(); fg.fillStyle = '#7a5236'; fg.fillRect(DX - 7, DY - 7, DW + 14, DH + 7); if (op > 0) fg.drawImage(DOOR, DX, DY, DW, DH);
      if (ACT && op > .25) { const t = Math.max(0, w - 1.12), hop = t < 1.1 ? Math.round(Math.abs(Math.sin(t * 6.2)) * 9 * FXS) : 0, bx = Math.round((DX + DW / 2) * FXS), by = Math.round((DY + DH - 8) * FXS); fg.save(); fg.globalAlpha = da * Math.min(1, (op - .25) * 3); FXL.spr(fg, 'glow', 'white', DX + DW / 2, DY + DH - 90, 112, .5 * fg.globalAlpha); fg.fillStyle = 'rgba(70,36,16,.4)'; fg.beginPath(); fg.ellipse(DX + DW / 2, DY + DH - 8, 40 - hop * .5, 7, 0, 0, 7); fg.fill(); fg.globalAlpha = da * Math.min(1, (op - .25) * 3); fg.setTransform(1, 0, 0, 1, 0, 0); for (const n of ['l', 'r', 'u']) fg.drawImage(ACT[n].c, bx + ACT[n].x, by + ACT[n].y - hop); fg.restore(); }
      if (oe < 1 || op > 0) { const lw = DW * (1 - .84 * oe), sk = 16 * oe; fg.fillStyle = '#8a5a38'; fg.beginPath(); fg.moveTo(DX, DY); fg.lineTo(DX + lw, DY + sk); fg.lineTo(DX + lw, DY + DH + sk * .7); fg.lineTo(DX, DY + DH); fg.fill(); fg.strokeStyle = '#33200f'; fg.lineWidth = 2.5; fg.stroke(); if (oe < .6) { fg.strokeStyle = 'rgba(50,28,12,.5)'; fg.strokeRect(DX + lw * .16, DY + 26, lw * .68, 92); fg.strokeRect(DX + lw * .16, DY + 140, lw * .68, 100); } fg.fillStyle = '#ffd86a'; fg.beginPath(); fg.arc(DX + lw * .88, DY + DH * .54, 4.5, 0, 7); fg.fill(); }
      fg.globalAlpha = 1; if (w > 1.2 && ACT) { const k = clamp((w - 1.2) / .12, 0, 1); fg.save(); fg.translate(DX - 22, DY + 46); fg.scale(k, k); fg.font = "700 16px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; const tw = Math.ceil(fg.measureText(HELLO).width) + 24; fg.fillStyle = '#fffaf0'; fg.strokeStyle = '#2a2018'; fg.lineWidth = 3; fg.beginPath(); fg.roundRect(-tw, -19, tw, 38, 10); fg.stroke(); fg.fill(); fg.beginPath(); fg.moveTo(-2, -5); fg.lineTo(15, 6); fg.lineTo(-2, 9); fg.stroke(); fg.fill(); fg.fillStyle = '#2a2018'; fg.textAlign = 'center'; fg.textBaseline = 'middle'; fg.fillText(HELLO, -tw / 2, 1); fg.restore();
        fg.globalAlpha = k; fg.fillStyle = '#2a2018'; fg.beginPath(); fg.roundRect(DX + DW / 2 - 34, DY + DH + 5, 68, 21, 5); fg.fill(); fg.fillStyle = '#ffe9b8'; fg.font = "700 13px 'IBM Plex Sans KR','Malgun Gothic',sans-serif"; fg.textAlign = 'center'; fg.textBaseline = 'middle'; fg.fillText(SNM[si], DX + DW / 2, DY + DH + 16); fg.globalAlpha = 1; } };
    const winScene = () => { FS.win = 0; root.classList.add('pk-over'); const left = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000)); doneSub.textContent = `${total}개 정리 끝 · ${left}초 남기고 퇴근`;
      cue(.27, () => { snd('latch'); FXL.ring(200, 468, 70, 'gold', 8, .45); FXL.flare(200, 468, 90, 'gold', .4); FXL.burst(200, 468, 14, { c: ['gold', 'white'], sp: 260, life: .45, g: 200 }); FXL.burst(200, 468, 5, { k: 'star', c: 'gold', sp: 120, g: 0, life: .7, s: 12 }); FXL.pop('찰칵', 200, 434, '#ffe28a', 22, { life: .7, rise: 20 }); });
      cue(.62, () => { snd('lock'); FXL.ring(773, 457, 60, 'ice', 7, .45); FXL.flare(773, 457, 80, 'ice', .4); FXL.burst(773, 457, 12, { c: ['ice', 'white'], sp: 230, life: .45, g: 200 }); FXL.pop('철컥', 768, 418, '#c8ecff', 22, { life: .7, rise: 20 }); });
      cue(.74, () => snd('sw')); cue(.84, () => { snd('door'); FXL.flare(DX + DW / 2, DY + 130, 230, 'gold', .7, .8); }); cue(.95, () => { snd('done'); root.classList.add('pk-fin'); FXL.ring(324, 214, 230, 'gold', 9, .6); FXL.confetti(324, 170, 46, 520); }); cue(1.45, () => FXL.firework(120, 130, 'gold')); cue(1.75, () => { FXL.firework(500, 330, 'green'); FXL.confetti(330, 90, 26, 560, 60); }); cue(2.05, () => FXL.firework(190, 360, 'pink'));
      c.after(2600, () => { lastOf('won', ''); c.win(); }); };

    /* 실패: 물건이 튕겨 나와 크게 보이고, 가야 할 곳을 화살표로 */
    const bossBox = (face, line, w) => h('div', { class: 'pk-boss', style: `width:${w}px` }, h('img', { src: BOSS_FACE[face] || BOSS_FACE.idle, alt: '', style: `width:${w - 6}px;height:${w - 6}px` }), h('b', null, '지부장'), h('p', null, line));
    const failWrong = (I, k, msg) => { finished = true; c.pause(true); FS.bad = 0; FS.wrong = k; FS.right = k === bag ? drawer : bag; root.classList.add('pk-over'); snd('wrong'); k.entering++; c.after(420, () => { k.entering--; FS.right.entering++; });
      const com = I.it.destination === 'drawer', [mx, my] = MOUTH(k); FXL.ring(mx, my - 10, 190, 'red', 12, .5); FXL.ring(mx, my - 10, 110, 'white', 5, .3); FXL.flare(mx, my - 10, 190, 'red', .5); FXL.burst(mx, my - 10, 26, { c: ['red', 'orange', 'white'], ang: -1.57, spread: 1.1, sp: 420, life: .6, g: 420 }); matFx(I, mx, my - 14, 10);
      const pic = h('canvas', { width: 340, height: 244, style: 'width:170px;height:122px' }), pq = pic.getContext('2d'); { const B = FS.right.S.box, e = FS.right.raw, W = B[2] - B[0], H = B[3] - B[1], s = Math.min(336 / W, 240 / H); pq.imageSmoothingQuality = 'high'; pq.drawImage(e, 170 - W * s / 2, 122 - H * s / 2, W * s, H * s); }
      const card = h('div', { class: 'pk-card' }, h('div', { class: 'pk-slot' }, h('i'), h('b', null, I.it.name)), h('div', { class: 'pk-way' }, h('div', { class: 'pk-line' }, h('em', { class: com ? 'dr' : 'bg' }, com ? '회사 물건' : '내 물건'), h('i', { class: 'pk-arr' }), h('em', { class: com ? 'dr' : 'bg' }, com ? '서랍' : '가방')), pic), bossBox('angry', com ? pick(['그건 회사 물건일세.', '회사 물건은 두고 가게.', '어허, 그걸 왜 챙기나?']) : pick(['자네 건 자네가 챙겨야지.', '그건 자네 물건 아닌가?', '개인 물건은 두고 가지 말게.']), 104));
      root.append(card); I.el.classList.add('pk-out'); I.tag.style.opacity = 0; if (I.shEl) I.shEl.style.opacity = 0; if (I.imgEl) I.imgEl.style.setProperty('--r', '0deg');
      const bb = I.w && PACK_IMG[I.it.id].b || [0, 0, 1, 1], z = I.w ? Math.min(132 / I.w, 100 / I.hh) : 1.6, sx = mx - I.x, sy = my - 26 - I.y, ex = 218 - I.x - ((bb[0] + bb[2]) / 2 - .5) * I.w * z, ey = 153 - I.y - ((bb[1] + bb[3]) / 2 - .5) * I.hh * z;
      try { I.el.animate([{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${sx}px,${sy}px) scale(.8)`, offset: .16, easing: 'cubic-bezier(.15,.7,.3,1)' }, { transform: `translate(${(sx + ex) / 2}px,${Math.min(sy, ey) - 70}px) rotate(${RM ? 0 : -200}deg) scale(${(1 + z) / 2})`, offset: .55, easing: 'cubic-bezier(.6,0,.9,.6)' }, { transform: `translate(${ex}px,${ey}px) rotate(${RM ? 0 : -360}deg) scale(${z * 1.14})`, offset: .84 }, { transform: `translate(${ex}px,${ey}px) rotate(${RM ? 0 : -360}deg) scale(${z})` }], { duration: 620, fill: 'forwards' }); } catch (e) {}
      cue(.52, () => { snd('thud'); FXL.ring(218, 153, 90, 'white', 5, .3); }); cue(.7, () => { const [x, y] = MOUTH(FS.right); snd('pick'); FXL.ring(x, y - 10, 150, 'gold', 8, .5); FXL.burst(x, y - 10, 14, { k: 'star', c: ['gold', 'white'], ang: -1.57, spread: 1.2, sp: 200, g: 60, life: .8, s: 9 }); });
      c.after(2600, () => { lastOf('fail', msg); c.fail(msg); }); };
    /* 시간 초과: 남은 물건마다 가야 할 곳을 공개 */
    const timeOver = () => { finished = true; c.pause(true); FS.time = 0; root.classList.add('pk-over'); snd('over'); tEl.textContent = '00:00'; if (drag) { const I = drag.I; drag = null; I.el.classList.remove('drag'); if (I.shEl) I.shEl.style.visibility = ''; I.x = I.ox; I.y = I.oy; I.el.style.left = I.ox.toFixed(1) + 'px'; I.el.style.top = I.oy.toFixed(1) + 'px'; } FS.trail = []; proximity();
      const rest = items.filter(I => !I.done), nb = rest.filter(I => I.it.destination === 'bag').length; FS.rest = rest; rest.forEach((I, i) => c.after(160 + i * 36, () => { const b = I.it.destination === 'bag'; I.tag.classList.add(b ? 'tb' : 'td'); I.tag.textContent = `${I.it.name} → ${b ? '가방' : '서랍'}`; FXL.flare(I.x, I.y, 50, b ? 'gold' : 'blue', .35, .8); tone(b ? 660 : 520, .03, 'triangle', .014); }));
      if (nb) bag.entering++; if (rest.length - nb) drawer.entering++;
      root.append(h('div', { class: 'pk-late' }, bossBox('sus', pick(['아직도 정리 중인가?', '이러다 막차 놓치겠네.', '밤새 챙길 셈인가?']), 96), h('span', null, '시간 초과', h('em', null, `${rest.length}개 남음`)))); FXL.ring(PX, 24, 190, 'red', 10, .6); FXL.flare(PX, 24, 200, 'red', .6);
      const msg = `시간 초과! 남은 물건 ${rest.length}개\n` + (nb ? `가방에 갈 물건 ${nb}개` : '') + (nb && rest.length - nb ? ' · ' : '') + (rest.length - nb ? `서랍에 갈 물건 ${rest.length - nb}개` : ''); c.after(2700, () => { lastOf('fail', msg); c.fail(msg); }); };
    const drawBad = () => { const b = FS.bad, a = Math.min(1, b * 5); fg.globalAlpha = a; fg.drawImage(SHADE, 0, 0, LW, LH); fg.globalAlpha = 1; FXL.edge(fg, '255,40,30', a * (.4 + .18 * Math.sin(FS.t * 9))); if (b > .12) { const k = Math.min(1, (b - .12) / .14), [x] = MOUTH(FS.wrong), y = FS.wrong === bag ? 420 : 476, s = 40 * (1.8 - .8 * k); fg.globalAlpha = k * .95; fg.lineCap = 'round'; for (const [w, cl] of [[20, 'rgba(255,250,240,.95)'], [12, '#e0322a']]) { fg.strokeStyle = cl; fg.lineWidth = w; fg.beginPath(); fg.moveTo(x - s, y - s); fg.lineTo(x + s, y + s); fg.moveTo(x + s, y - s); fg.lineTo(x - s, y + s); fg.stroke(); } fg.globalAlpha = 1; }
      if (b > .6) { const k = Math.min(1, (b - .6) / .15), [x, y] = MOUTH(FS.right), dy = Math.sin(FS.t * 8) * 9; fg.globalCompositeOperation = 'lighter'; FXL.spr(fg, 'glow', 'gold', x, y - 20, 130, .55 * k); fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = k; arrow(fg, x, y - (FS.right === bag ? 74 : 58) + dy, 42 * (1.5 - .5 * k), 1.5708, CCOL[FS.right.key]); fg.globalAlpha = 1; } };
    const drawTime = () => { const b = FS.time; FXL.edge(fg, '30,18,50', Math.min(.36, b * 1.4)); (FS.rest || []).forEach((I, i) => { const u = (b - .16 - i * .036) / .14; if (u <= 0) return; const k = Math.min(1, u), kc = I.it.destination === 'bag' ? bag : drawer, to = MOUTH(kc), an = Math.atan2(to[1] - I.y, to[0] - I.x), x = Math.min(834, I.x + 66), s = Math.sin(FS.t * 7 + i) * 3, v = (b * .8 + i * .13) % 1; if (b > .5) for (let j = 0; j < 4; j++) { const q = bez([I.x, I.y], [to[0], to[1] - 10], clamp(v - j * .025, 0, 1)); FXL.spr(fg, 'glow', kc === bag ? 'gold' : 'blue', q[0], q[1], 13 - j * 2.4, (.8 - j * .18) * Math.sin(v * 3.14)); } fg.globalAlpha = k; arrow(fg, x + Math.cos(an) * s, I.y + Math.sin(an) * s, 13 * (1.6 - .6 * k), an, CCOL[kc.key]); fg.globalAlpha = 1; }); };
    const lastOf = (st, why) => { if (window.__packTest) window.__packLast = { st, map: mi, mood: MOOD, why, placed, combo: FS.combo, t: +(FS.t - FS.t0).toFixed(1), left: +((c.limit - c.elapsed()) / 1000).toFixed(2) }; };

    const fxFrame = () => { const nw = performance.now(), dt = clamp((nw - FS.at) / 1000, 0, .2); FS.at = nw; FS.t += dt; FS.comboT += finished && FS.win < 0 ? 0 : dt; for (const k of ['win', 'bad', 'time']) if (FS[k] >= 0) FS[k] += dt; const et = Math.max(FS.win, FS.bad, FS.time); if (et >= 0) for (let i = FS.cues.length - 1; i >= 0; i--) if (et >= FS.cues[i][0]) FS.cues.splice(i, 1)[0][1]();
      if (ready && !finished && !c.over && c.limit - c.elapsed() <= 60) timeOver();
      for (const k of conts) k.halo.classList.toggle('on', (!!drag && k.want) || (FS.bad > .6 && k === FS.right) || (FS.time >= 0 && k.entering > 0));
      FS.ad = (FS.ad || 0) + dt; if (dt < .019 || (FS.odd = !FS.odd)) { ambFrame(FS.ad); FS.ad = 0; } FXL.step(dt); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, LW * FXS, LH * FXS); fg.setTransform(FXS, 0, 0, FXS, 0, 0); fg.imageSmoothingQuality = 'low';
      const rem = (c.limit - c.elapsed()) / 1000; if (ready && !finished && rem < 10) FXL.edge(fg, '255,70,40', .12 + .07 * Math.sin(FS.t * 7)); tEl.classList.toggle('hot', ready && rem < 10 && FS.win < 0);
      drawBack(dt); drawTrail(); drawBeams(dt); if (FS.win >= 0) drawWin(); if (FS.bad >= 0) drawBad(); if (FS.time >= 0) drawTime(); FXL.draw(fg); if (FS.win >= 0) drawWin2(); drawCombo(); drawStamps(dt); FXL.drawPop(fg); };
    c.cleanup(() => { Math.random = mathRandom; FXL.clear(); if (window.__toegun) delete window.__toegun.pack; });

    /* ---------- 판정 범위 · 근접 ---------- */
    const distTo = (k, x, y) => Math.hypot(Math.max(k.hit.x0 - x, 0, x - k.hit.x1), Math.max(k.hit.y0 - y, 0, y - k.hit.y1));
    const inside = (k, x, y) => x >= k.hit.x0 && x <= k.hit.x1 && y >= k.hit.y0 && y <= k.hit.y1;
    const proximity = () => {
      for (const k of conts) {
        if (!drag) { k.want = false; continue; }
        const d = distTo(k, drag.x, drag.y) / k.w;
        k.cand = CFG.ENABLE_PROXIMITY_OPEN ? d <= (k.want ? CFG.PROXIMITY_CLOSE_DISTANCE : CFG.PROXIMITY_OPEN_DISTANCE) : inside(k, drag.x, drag.y);
        k.d = d;
      }
      if (!drag) return;
      const cs = conts.filter(k => k.cand).sort((a, b) => a.d - b.d);
      for (const k of conts) k.want = cs.length > 0 && k === cs[0];
    };

    /* ---------- 입력: 마우스·터치 드래그 ---------- */
    const okPtr = e => (e.pointerType === 'touch' || e.pointerType === 'pen') ? CFG.ENABLE_TOUCH : CFG.ENABLE_MOUSE;
    for (const I of items) {
      c.on(I.hit, 'pointerdown', e => {
        if (!ready || finished || c.over || I.done || drag || !okPtr(e)) return;
        e.preventDefault(); e.stopPropagation(); try { I.hit.setPointerCapture(e.pointerId); } catch (er) {}
        const [px, py] = pt(e, root); drag = { I, id: e.pointerId, dx: I.x - px, dy: I.y - py, x: I.x, y: I.y, vx: 0 };
        I.el.classList.add('drag'); if (!CFG.ENABLE_DRAG_SHADOW && I.shEl) I.shEl.style.visibility = 'hidden'; snd('pick'); fxPick(I); proximity();
      });
      c.on(I.hit, 'pointermove', e => {
        if (!drag || drag.I !== I || e.pointerId !== drag.id) return;
        const [px, py] = pt(e, root), nx = clamp(px + drag.dx, 8, LW - 8), ny = clamp(py + drag.dy, 8, LH - 8);
        drag.vx = drag.vx * .7 + (nx - drag.x) * .3; drag.x = I.x = nx; drag.y = I.y = ny;
        I.el.style.left = nx.toFixed(1) + 'px'; I.el.style.top = ny.toFixed(1) + 'px'; I.el.style.setProperty('--tl', clamp(drag.vx * .8, -8, 8).toFixed(1) + 'deg');
        proximity();
      });
      const release = e => {
        if (!drag || drag.I !== I || (e && e.pointerId !== drag.id)) return;
        const x = drag.x, y = drag.y; drag = null; I.el.classList.remove('drag'); if (I.shEl) I.shEl.style.visibility = '';
        const tgt = !e || e.type === 'pointercancel' ? null : conts.find(k => inside(k, x, y));
        proximity();
        if (c.over || finished) return;
        if (!tgt) { goHome(I); return; }
        judge(I, tgt);
      };
      c.on(I.hit, 'pointerup', release); c.on(I.hit, 'pointercancel', release); c.on(I.hit, 'lostpointercapture', e => { if (drag && drag.I === I) release(e); });
    }
    const goHome = I => {
      const dx = I.x - I.ox, dy = I.y - I.oy; I.x = I.ox; I.y = I.oy; I.el.style.left = I.ox.toFixed(1) + 'px'; I.el.style.top = I.oy.toFixed(1) + 'px';
      try { I.el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'translate(0,0)' }], { duration: dur(180), easing: 'cubic-bezier(.2,.8,.3,1)' }); } catch (e) {}
      snd('plastic'); fxHome(I);
    };

    /* 놓는 순간 판정: 맞으면 수납 연출(판정은 이미 끝남), 틀리면 즉시 기존 실패 처리 */
    const judge = (I, k) => {
      const it = I.it;
      if (it.destination !== k.key) {
        k.back.classList.remove('bad'); void k.back.offsetWidth; k.back.classList.add('bad');
        if (CFG.INSTANT_FAIL_ON_WRONG_DROP) failWrong(I, k, it.destination === 'drawer' ? `가방에 넣은 물건: ${it.name}\n회사 물건은 서랍에 두고 가야 합니다.` : `서랍에 넣은 물건: ${it.name}\n내 물건은 가방에 챙겨야 합니다.`);
        else goHome(I);
        return;
      }
      I.done = true; placed++; updHud(); k.entering++; fxDrop(I, k);
      const lastOne = placed === total;
      if (lastOne) { finished = true; c.pause(true); }   // 마지막 정답에서 성공 확정: 남은 연출 중 시간이 다 돼도 뒤집히지 않음
      enter(I, k, () => {
        k.entering--; sfx.ok();
        if (CFG.ENABLE_DROP_EFFECT) fxIn(I, k);
        if (lastOne) winScene();
      });
    };

    /* 수납 연출: 입구 위로 이동 → 앞판 뒤로 내려감(앞쪽 레이어가 가림). 물건 종류마다 다른 움직임 */
    const enter = (I, k, done) => {
      const it = I.it, m = k.mouth, tx = m.x0 + (m.x1 - m.x0) * (it.pocket + rand(-.08, .08)), ty = m.y - 4;
      I.tx = tx; const dx = tx - I.x, dy = ty - I.y, sink = (m.lip - ty) + I.hh * .9 + 10;
      const A = { slide: ['rotate(0deg) scale(.86)', 'rotate(0deg) scale(.8,.5)'], spin: ['rotate(160deg) scale(.8)', 'rotate(330deg) scale(.7)'], tilt: ['rotate(-14deg) scale(.82)', 'rotate(-18deg) scale(.76)'],
        flat: ['scale(.86,.62)', 'scale(.8,.42)'], drop: ['scale(.86)', 'scale(.8)'], squash: ['scale(.94,.78)', 'scale(.84,.62)'], pocket: ['scale(.76)', 'scale(.6)'],
        upright: ['scale(.84)', 'scale(.8)'], turn: ['rotate(-8deg) scale(.82)', 'rotate(0deg) scale(.76)'], heavy: ['scale(.88)', 'scale(.86)'] }[it.anim] || ['scale(.85)', 'scale(.8)'];
      I.el.classList.add('in'); snd(it.snd);
      if (I.tag) I.tag.style.opacity = 0; if (I.shEl) I.shEl.style.opacity = 0;
      const D = dur(CFG.DROP_ANIMATION_DURATION) * (it.weightClass === 'heavy' ? 1.15 : 1);
      let fin = false; const end = () => { if (fin) return; fin = true; I.el.remove(); done(); };
      try {
        const an = I.el.animate([{ transform: 'translate(0,0)', offset: 0 }, { transform: `translate(${dx}px,${dy - (it.anim === 'spin' ? 10 : 4)}px) ${A[0]}`, offset: .5 },
          { transform: `translate(${dx}px,${dy + sink}px) ${A[1]}`, offset: 1 }], { duration: D, easing: it.anim === 'heavy' ? 'cubic-bezier(.5,0,.85,1)' : 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
        an.onfinish = end;
      } catch (e) { end(); }
      c.after(D + 120, end);
    };

    /* ---------- 매 프레임: 가방·서랍 애니메이션(실제 시간 기준 1.0배속) · 남은 시간 ---------- */
    const opened = { bag: 'bagOpen', drawer: 'drawerOpen' }, closed = { bag: 'bagClose', drawer: 'drawerClose' };
    c.frame(dtS => {
      const dt = dtS / (c.speed || 1) * CFG.GAME_SPEED;     // 공통 루프가 곱한 업무 가속을 되돌림 → 정배속
      for (const k of conts) {
        const target = (k.want || k.entering > 0) ? 1 : 0, p0 = k.p;
        if (!CFG.ENABLE_CONTAINER_ANIMATION) k.p = target;
        else if (target > k.p) k.p = Math.min(1, k.p + dt * 1000 / dur(k.openMs));
        else if (target < k.p) k.p = Math.max(0, k.p - dt * 1000 / dur(k.closeMs));
        const st0 = k.state;
        k.state = k.p >= 1 ? (k.entering > 0 ? 'ITEM_ENTERING' : 'OPEN') : k.p <= 0 ? 'CLOSED' : target ? 'OPENING' : 'CLOSING';
        if (k.state === 'OPENING' && (st0 === 'CLOSED' || st0 === 'CLOSING' && p0 < .35)) snd(opened[k.key]);
        if (k.state === 'CLOSED' && st0 !== 'CLOSED') { snd(closed[k.key]); k.back.classList.remove('thump'); void k.back.offsetWidth; k.back.classList.add('thump'); }
        if (k.p !== p0 || k.shown < 0) { showFrame(k); k.shown = 1; }
        k.back.classList.toggle('near', !!drag && k.want);
      }
      const sec = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000));
      if (sec !== lastSec && FS.time < 0) { lastSec = sec; tEl.textContent = `${String(sec / 60 | 0).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`; }
    });

    c.frame(fxFrame);

    /* 필수 그림이 모두 준비되기 전에는 시계를 멈춰 둠(데이터 URL 디코딩) */
    c.pause(true);
    const go = () => { if (ready || c.over) return; try { bake(); } catch (e) { console.error('pack 조명 굽기 실패', e); } ready = true; c.pause(false); root.classList.add('pk-ready'); FS.t0 = FS.t; FS.at = performance.now(); FS.sweep = 0; FXL.pop(MD.n, PX, 470, '#fff2cf', 13, { life: 1.7, rise: 6 }); };
    Promise.all(imgs.map(e => (e.decode ? e.decode() : Promise.resolve()).catch(() => {}))).then(go);
    c.after(4000, go);

    if (window.__packTest && window.__toegun) window.__toegun.pack = {
      st: () => ({ st: FS.bad >= 0 || FS.time >= 0 ? 'fail' : finished ? 'won' : 'play', t: ready ? FS.t - FS.t0 : 0, endT: Math.max(FS.win, FS.bad, FS.time, 0), ready, map: mi, mood: MOOD, placed, combo: FS.combo, left: c.limit - c.elapsed(), staff: SNM[si] }),
      info: () => ({ ready, placed, total, finished, valid: packValidate(), ids: round.map(r => r.id), personal: round.filter(r => r.destination === 'bag').length, company: round.filter(r => r.destination === 'drawer').length,
        states: conts.map(k => ({ key: k.key, state: k.state, p: +k.p.toFixed(2), want: k.want })), limit: c.limit, speed: c.speed }),
      items: () => items.filter(I => !I.done).map(I => ({ id: I.it.id, name: I.it.name, dest: I.it.destination, x: +I.x.toFixed(1), y: +I.y.toFixed(1), w: +I.w.toFixed(1), h: +I.hh.toFixed(1), tag: I.tag.textContent, hx: +(I.x + I.hit.offsetLeft + I.hit.offsetWidth / 2).toFixed(1), hy: +(I.y + I.hit.offsetTop + I.hit.offsetHeight / 2 - 8).toFixed(1) })),
      geo: () => ({ bag: { ...bag.hit, mouth: bag.mouth }, drawer: { ...drawer.hit, mouth: drawer.mouth } }),
      round: () => generatePackRound(PACK_ITEMS.filter(i => i.destination === 'bag'), PACK_ITEMS.filter(i => i.destination === 'drawer')).map(r => r.id)
    };
  } };
