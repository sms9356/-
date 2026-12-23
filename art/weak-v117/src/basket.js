/* ==== 종이공 골인(basket) v11.7 효과 보강 — 물리 · 조준 · 힘 · 판정(BASKET_* 상수와 함수)은 그대로 · 방 5곳 공기 · 던지는 직원(사용자 전신 그림 그대로) · 칸막이 너머 지부장 · 빛기둥 · 불꽃 공 · 마지막 공 스포트라이트 ==== */
/* 규칙은 그대로: 여섯 번 던져 세 번(완화 두 번) 골인 · 40초 · 예상 점선과 실제 비행은 같은 계산(basketStep)
   종이공이 떠나는 3D 위치(BASKET_VIEW.RELEASE)도 그대로. 직원 그림은 움직이거나 늘이지 않고, 종이공이 직원 손에서 떠올라 그 자리에 머물다 날아감
   새로 보이는 것: 빗나가면 얼마나(cm) 어느 쪽으로 벗어났는지 · 연속 골인이면 불꽃 공 · 실패하면 던진 기록을 한 줄로 보여 준 뒤 끝 */
add({ id: 'basket', name: '종이공 골인', cmd: BASKET_TEXT.cmd, hint: BASKET_TEXT.hint, boss: '쓰레기는 쓰레기통에. 앉아서 던지지 말고.', time: BASKET_CONFIG.TIME_LIMIT, need: 14, lv: 2, icon: '🗑️',
  setup(root, c) {
    /* 화면 세 겹: Blender 사무실 그림 → three.js(휴지통 10종 · 종이공 10종 · 빛기둥, 같은 카메라) → 효과 캔버스(직원 · 지부장 · 점선 · 게이지 · 입자) */
    if (!document.getElementById('bk-css')) document.head.append(h('style', { id: 'bk-css' }, BASKET_CSS));
    if (!document.getElementById('bsk-x-css')) document.head.append(h('style', { id: 'bsk-x-css' }, `
.bk-root .bsk{z-index:2;opacity:0;transition:opacity .2s}
.bk-root.bk-ready .bsk{opacity:1}
.bk-root .bsk-cv{touch-action:none;cursor:crosshair}
.bk-root .bsk-vig{background:none}
.bk-root .bsk-vig.hurry{animation:none}
.bk-root .bsk-flash.ok{background:radial-gradient(ellipse at 55% 50%,rgba(255,240,180,.3),rgba(255,226,140,.1) 60%,rgba(255,226,140,0))}
.bk-root .bsk-flash.bad{background:rgba(255,50,40,.26)}
.work.low:has(.bk-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
`));
    const TS = window.__basketTest && typeof window.__basketTest === 'object' ? window.__basketTest : null;
    const C = BASKET_CONFIG, V = BASKET_VIEW, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1), CAM = basketCam(V), W = V.W, H = V.H;
    const FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    let sd0 = TS && TS.seed ? TS.seed % 2147483646 + 1 : 0; const rnd = sd0 ? () => (sd0 = sd0 * 16807 % 2147483647) / 2147483647 : Math.random; if (sd0) for (let i = 0; i < 5; i++) rnd();
    const bagPick = (k, keys, on) => { if (!on) return keys[0]; if (!BASKET_BAG[k].length) { BASKET_BAG[k] = shuffle(keys.slice()); if (BASKET_BAG[k][0] === BASKET_LAST[k]) BASKET_BAG[k].push(BASKET_BAG[k].shift()); } return BASKET_LAST[k] = BASKET_BAG[k].shift(); };
    const tRoom = TS && TS.map || window.__basketTest && window.__basketRoom, tBin = TS && TS.bin || window.__basketTest && window.__basketBin;
    const roomId = BASKET_ROOMS[tRoom] ? tRoom : bagPick('room', Object.keys(BASKET_ROOMS), C.RANDOM_BACKGROUND && C.BACKGROUND_VARIANTS > 1), ROOM = BASKET_ROOMS[roomId];
    const binId = BASKET_BINS[tBin] ? tBin : bagPick('bin', Object.keys(BASKET_BINS), C.RANDOM_BIN && C.BIN_VARIANTS > 1), BIND = BASKET_BINS[binId];
    const paperKeys = Object.keys(BASKET_PAPERS), paperOf = i => C.RANDOM_PAPER && C.PAPER_VARIANTS > 1 ? bagPick('paper', paperKeys, true) : 'PAPER01';
    const touchUI = !!((window.matchMedia && matchMedia('(pointer: coarse)').matches) || window.__basketTouch);
    const relax = !!c.relax, NEED = basketNeed(relax, C), SHOTS = basketShots(relax, C), IDEAL = basketIdeal(relax, C);
    root.classList.add('bk-root');
    const stage = h('div', { class: 'bk-stage' }), BP = 12, bgc = h('canvas', { class: 'bk-bg', width: (W + BP * 2) * 2, height: (H + BP * 2) * 2, style: `left:${-BP}px;top:${-BP}px;width:${W + BP * 2}px;height:${H + BP * 2}px` }), fxRoot = h('div', null);
    const bg = bgc.getContext('2d'); stage.append(bgc); root.append(stage, fxRoot);

    /* 공통 그림 도구: 이름이 겹치지 않게 안쪽에 가둠 */
    const FX = (root => { const MAPS = Object.keys(BASKET_ROOMS).map(id => ({ id, name: BASKET_ROOMS[id].name })), TAG = '', BUSTD = 84, BUSTH = 56;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__basketTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.basket.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.basket.lastMap = mi; const M = MAPS[mi];
    let ds = 37 + mi * 89; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'angry', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);
      const d = tq.getImageData(0, 0, P, P).data, A = (x, y) => d[(y * P + x) * 4 + 3], C = (x, y) => { const i = (y * P + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const yb = P - 2, isSkin = c => c[0] > 160 && c[0] - c[2] > 40, isBlue = c => c[2] > c[0] + 25; let xL = 0, xR = P - 1; while (xL < P - 1 && A(xL, yb) < 128) xL++; while (xR > 0 && A(xR, yb) < 128) xR--;
      let sL = -1, sR = -1, sk = [0, 0, 0], ns = 0; for (let x = xL + 12; x <= xR - 12; x++) { const c = C(x, yb); if (isSkin(c) && A(x, yb) > 200) { if (sL < 0) sL = x; sR = x; sk = sk.map((v, j) => v + c[j]); ns++; } }
      let n = 0, bs = [0, 0, 0]; for (let y = P - 16; y < P; y++) for (let x = xL; x <= xR; x++) { if (A(x, y) < 220) continue; const c = C(x, y); if (isBlue(c)) { bs = bs.map((v, j) => v + c[j]); n++; } }
      const base = n ? bs.map(v => v / n) : [67, 86, 148], col = (k2, a) => `rgba(${base.map(v => Math.round(Math.min(255, v * k2))).join(',')},${a == null ? 1 : a})`, skinRGB = ns ? sk.map(v => Math.round(v / ns)) : [228, 154, 117], skinC = `rgb(${skinRGB.join(',')})`, skinA = a => `rgba(${skinRGB.join(',')},${a})`;
      const cutAt = x => { for (let y = 150; y < P; y++) if (A(x, y) > 128) return y; return P; }, cR = xR >= P - 2 ? cutAt(P - 1) : P, cL = xL <= 1 ? cutAt(0) : P;
      const topAt = x => { for (let y = P - 46; y < P; y++) if (A(Math.max(0, Math.min(P - 1, x)), y) > 128) return y; return P - 4; };
      const s = D / P, pad = 34, bh = BH / s, Wp = P + pad * 2, Hp = P + bh, k = document.createElement('canvas'), sc = s * 2; k.width = Math.ceil(Wp * sc); k.height = Math.ceil(Hp * sc); const q = k.getContext('2d'); q.scale(sc, sc); q.translate(pad, 0);
      const yT = P - 6, yB = P + bh, L = cL < P ? [[0, cL + 2], [-18, cL + 12], [-26, cL + 40], [-28, yB]] : [[xL + 2, yT], [xL - 12, yT + 6], [xL - 18, yT + 30], [xL - 20, yB]], Rr = cR < P ? [[P - 1, cR + 2], [P + 17, cR + 12], [P + 25, cR + 40], [P + 27, yB]] : [[xR - 2, yT], [xR + 12, yT + 6], [xR + 18, yT + 30], [xR + 20, yB]];
      const side = (pts, first) => { if (first) q.moveTo(pts[0][0], pts[0][1]); else q.lineTo(pts[0][0], pts[0][1]); q.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); q.lineTo(pts[3][0], pts[3][1]); };
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]);
      for (let x = Rr[0][0]; x >= L[0][0]; x -= 3) q.lineTo(x, topAt(x) + 4); q.closePath();
      const gr = q.createLinearGradient(0, yT, 0, yB); gr.addColorStop(0, col(1)); gr.addColorStop(.55, col(.86)); gr.addColorStop(1, col(.7)); q.fillStyle = gr; q.fill();
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]); q.strokeStyle = '#1d1b22'; q.lineWidth = 3.5; q.lineJoin = 'round'; q.stroke();
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1) };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, BUSTD, BUSTH); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    if (!document.getElementById('bsk-css')) document.head.append(h('style', { id: 'bsk-css' }, `
.bsk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.bsk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.bsk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.bsk-vig.hurry{animation:bskHurry .7s ease-in-out infinite alternate}
@keyframes bskHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.bsk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.bsk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.bsk-flash.bad{background:rgba(255,50,40,.42)}
.bsk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.bsk-tag b{display:block;font-size:15px;color:#ffd36b}
.bsk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.bsk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.bsk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.bsk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.bsk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.bsk-b:focus{outline:none}.bsk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('bsk');
    const cv = h('canvas', { class: 'bsk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'bsk-flash' }), vigEl = h('div', { class: 'bsk-vig' }), stEl = h('div', { class: 'bsk-st' }, ''), tagEl = h('div', { class: 'bsk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'bsk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * 2); k.height = Math.ceil(hh * 2); const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 900} ${px}px 'Galmuri11',sans-serif`; };
    const G2 = (q, y0, y1, cols) => { const gr = q.createLinearGradient(0, y0, 0, y1); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; }, GX = (q, x0, x1, cols) => { const gr = q.createLinearGradient(x0, 0, x1, 0); cols.forEach((cc, i) => gr.addColorStop(i / (cols.length - 1), cc)); return gr; };
    const RR = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 2; q.stroke(); } };
    const TX = (q, s, x, y, px, col, al, wt) => { F(q, px, wt); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const OT = (q, s, x, y, px, col, lw) => { F(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = lw || 6; q.strokeStyle = '#141210'; q.strokeText(s, x, y); q.fillStyle = col; q.fillText(s, x, y); q.textBaseline = 'alphabetic'; };
    const glowOf = (r1, g1, b1) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},.95)`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const glowW = glowOf(255, 236, 180), glowG = glowOf(110, 255, 150), glowR = glowOf(255, 70, 50);
    let t = 0, endT = 0, shk = 0, OX = 0, OY = 0, hurry = false, lastSt = '';
    const sparks = [], rings = [], conf = [], pops = [], amb = []; for (let i = 0; i < 26; i++) amb.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6, v: 6 + Math.random() * 12 });
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'bsk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'bsk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
    const pop = (s, x, y, col, sz) => pops.push({ s, x, y, t: 0, col: col || '#fff', sz: sz || 22 });
    const burst2 = (x, y, n, col, sp0) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 80) * (.5 + Math.random()); sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, t: 0, life: .6, col: col || '#ffe08a' }); } };
    const ring = (x, y, r, col) => rings.push({ x, y, r: r || 40, t: 0, col: col || '255,220,120' });
    const party = (x, y, n) => { for (let i = 0; i < (n || 56); i++) conf.push({ x: x + (Math.random() - .5) * 320, y: y + (Math.random() - .5) * 130, vx: (Math.random() - .5) * 500, vy: -160 - Math.random() * 230, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] }); };
    /* 사람(원본 그림 그대로, 정수 칸 이동만) · 통통 튀기 */
    const PART = {}, need1 = (sid, hp) => { const k = sid + ':' + (hp || PH); if (!(k in PART)) { PART[k] = null; staffParts(sid, hp || PH, p => { PART[k] = p; }); } return PART[k]; };
    const person = (sid, fx, foot, lift, hp) => { const P2 = need1(sid, hp); if (!P2) return; g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = Math.round(fx * 2), oy = Math.round((foot - (lift || 0)) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.restore(); };
    const mkActor = (sid, x, foot) => ({ sid, x, foot: foot || PF, j: 0, jv: 0, say: '', sayT: 0, mark: '', markT: 0 }), hop = (a, v) => { a.jv = v || 110; }, talk = (a, s, d) => { a.say = s; a.sayT = d || 1.6; hop(a); }, markOf = (a, s, d) => { a.mark = s; a.markT = d || 1.3; };
    const shadow = a => { g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(a.x, a.foot - 1, Math.max(6, 36 - a.j * .3), 6, 0, 0, 7); g.fill(); };
    const actorStep = (a, dt) => { if (a.jv || a.j) { a.jv -= 600 * dt; a.j += a.jv * dt; if (a.j <= 0) { a.j = 0; a.jv = 0; } } a.sayT = Math.max(0, a.sayT - dt); a.markT = Math.max(0, a.markT - dt); };
    const bubble = (s, x, y, px, f, x0, x1) => { F(g, px || 14); const w = g.measureText(s).width + (px || 14) * 1.5, hh = (px || 14) * 2.3, bx = Math.max((x0 || 6) + w / 2, Math.min((x1 || W - 6) - w / 2, x)); RR(g, bx - w / 2, y - hh / 2, w, hh, 10, f || '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x - 7, y + hh / 2 - 1); g.lineTo(x, y + hh / 2 + 10); g.lineTo(x + 7, y + hh / 2 - 1); g.fillStyle = f || '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x - 6, y + hh / 2 - 4, 12, 4); TX(g, s, bx, y + 1, px || 14, '#1d1b22'); };
    const actorTop = a => { if (a.markT > 0) OT(g, a.mark, a.x + 48, a.foot - 200 - a.j, 24, /[?!]/.test(a.mark) ? '#ff9a8a' : '#ffd36b', 5); if (a.sayT > 0) bubble(a.say, a.x, a.foot - 242 - a.j, 13); };
    const boss = (face, x, y, w) => { const bu = bustOf(FACES[face], face, BUSTD, BUSTH); if (bu) g.drawImage(bu.c, x - BUSTD / 2 - bu.x, y, bu.w, bu.h); };
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'bsk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const drawFx = dt => {
      for (let i = rings.length - 1; i >= 0; i--) { const p = rings[i]; p.t += dt; if (p.t > .5) { rings.splice(i, 1); continue; } const k = p.t / .5; g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(p.x, p.y, p.r * (.5 + k), 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 180 * dt; const s2 = 3.6 * (1 - p.t / p.life); g.fillStyle = p.col; g.fillRect(p.x - s2, p.y - .9, s2 * 2, 1.8); g.fillRect(p.x - .9, p.y - s2, 1.8, s2 * 2); }
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; p.t += dt; if (p.t > 2) { conf.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= 1 - dt; p.r += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-4, -2.5, 8, 5); g.restore(); }
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .9) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .12); g.globalAlpha = Math.min(1, (1 - p.t / .9) * 1.6); OT(g, p.s, p.x, p.y - p.t * 34, Math.round(p.sz * (1.3 - .3 * k)), p.col, 5); g.globalAlpha = 1; } };
    const stamp = (s, ok, x, y, since) => { if (since < 0) return; const k = Math.min(1, since / .12), col = ok ? '#2a9a4a' : '#c8302a'; F(g, 32); const w = Math.max(200, g.measureText(s).width + 50); g.save(); g.translate(x, y); g.rotate(-.09); g.scale(1.6 - .6 * k, 1.6 - .6 * k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.93)'; g.fillRect(-w / 2, -32, w, 64); g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(-w / 2, -32, w, 64); TX(g, s, 0, 2, 32, col); g.restore(); g.globalAlpha = 1; };
    const dustFx = (col, x0, x1, y1) => { g.fillStyle = col; g.beginPath(); for (const p of amb) g.rect(x0 + p.x * (x1 - x0) + Math.sin(t + p.ph) * 9, (p.y * y1 + t * p.v) % y1, 1.8, 1.8); g.fill(); };
    const rainFx = (x, y, w, hh, col) => { g.save(); g.beginPath(); g.rect(x, y, w, hh); g.clip(); g.strokeStyle = col || 'rgba(190,215,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const p of amb) { const yy = y + ((p.y * hh + t * 260) % (hh + 14)) - 7, xx = x + p.x * w; g.moveTo(xx, yy); g.lineTo(xx - 3, yy + 11); } g.stroke(); g.restore(); };
    /* 방 한 칸: 벽 무늬 · 바닥 · 창문(날씨) · 칸막이와 명패 · 후광 */
    const SKYS = { day: ['#7ec4f0', '#e2f4ff'], sunset: ['#ff8a5a', '#ffe0a0'], night: ['#0c1230', '#2a3464'], rain: ['#4a5670', '#7a88a0'], snow: ['#8aa4cc', '#e4eefa'] };
    const room = (q, o) => { const fy = o.fy || 416; q.fillStyle = G2(q, 0, fy, o.wall); q.fillRect(0, 0, W, fy); q.save(); q.beginPath(); q.rect(0, 0, W, fy); q.clip(); q.fillStyle = o.line || 'rgba(0,0,0,.1)';
      if (o.pat === 'tile') { for (let y = 0; y < fy; y += 30) q.fillRect(0, y, W, 1.5); for (let x = 0; x < W; x += 42) q.fillRect(x, 0, 1.5, fy); } else if (o.pat === 'brick') { for (let y = 0; y < fy; y += 24) for (let x = (y / 24 % 2) * 26 - 26; x < W; x += 52) { q.fillRect(x + 1, y + 22, 50, 2); q.fillRect(x, y, 2, 22); } } else if (o.pat === 'wood') { for (let y = 0; y < fy; y += 36) q.fillRect(0, y, W, 3); } else if (o.pat === 'stripe') { for (let x = 0; x < W; x += 72) q.fillRect(x, 0, 36, fy); } else if (o.pat === 'panel') { for (let x = 0; x < W; x += 71) q.fillRect(x, 0, 2, fy); q.fillRect(0, fy - 92, W, 3); }
      q.restore(); for (const w of o.win || []) { RR(q, w[0], w[1], w[2], w[3], 3, G2(q, w[1], w[1] + w[3], SKYS[w[4]]), '#4e4038', 6); q.save(); q.beginPath(); q.rect(w[0] + 3, w[1] + 3, w[2] - 6, w[3] - 6); q.clip(); for (let x = w[0]; x < w[0] + w[2]; x += 19) { const b = w[3] * (.2 + rr() * .34); q.fillStyle = w[4] === 'day' || w[4] === 'snow' ? 'rgba(90,120,150,.55)' : 'rgba(24,30,58,.75)'; q.fillRect(x, w[1] + w[3] - b, 17, b); q.fillStyle = 'rgba(255,226,150,.85)'; if (w[4] !== 'day') for (let yy = w[1] + w[3] - b + 5; yy < w[1] + w[3] - 5; yy += 9) for (let xx = x + 3; xx < x + 15; xx += 6) if (rr() < .4) q.fillRect(xx, yy, 2.6, 3.6); } q.restore(); q.fillStyle = '#4e4038'; q.fillRect(w[0] + w[2] / 2 - 2, w[1], 4, w[3]); }
      q.fillStyle = G2(q, fy, H, o.floor); q.fillRect(0, fy, W, H - fy); q.fillStyle = 'rgba(255,255,255,.26)'; q.fillRect(0, fy, W, 3); q.fillStyle = 'rgba(0,0,0,.09)'; for (let y = fy + 24; y < H; y += 22) q.fillRect(0, y, W, 2); };
    const roomFx = o => { for (const w of o.win || []) { const [x, y, ww, hh, sk] = w; if (sk === 'rain') rainFx(x + 3, y + 3, ww - 6, hh - 6); else if (sk === 'snow') { g.fillStyle = '#fff'; for (const p of amb) g.fillRect(x + 4 + ((p.x * (ww - 10) + Math.sin(t + p.ph) * 6 + ww) % (ww - 10)), y + 4 + (p.y * hh + t * 22) % (hh - 10), 2.5, 2.5); } else if (sk === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { const p = amb[i]; g.globalAlpha = Math.max(0, .4 + .5 * Math.sin(t * 2 + p.ph)); g.fillRect(x + 6 + p.x * (ww - 14), y + 6 + p.y * hh * .4, 1.8, 1.8); } g.globalAlpha = 1; } else { g.save(); g.beginPath(); g.rect(x + 3, y + 3, ww - 6, hh - 6); g.clip(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 2; i++) { const cx = x + ((t * 6 + i * ww * .7) % (ww + 60)) - 30, cy = y + 24 + i * 20; g.beginPath(); g.ellipse(cx, cy, 20, 7, 0, 0, 7); g.ellipse(cx - 6, cy - 5, 10, 8, 0, 0, 7); g.fill(); } g.restore(); } } };
    const partition = (q, x, y) => { q.fillStyle = '#3a4456'; q.fillRect(x + 3, y + 4, W - x, 64); q.fillStyle = G2(q, y + 8, y + 68, ['#8290a6', '#5e6b80']); q.fillRect(x + 7, y + 14, W - x, 54); q.fillStyle = '#dfe6ee'; q.fillRect(x, y, W - x, 9); const cx = x + 68; RR(q, cx - 53, y + 23, 106, 25, 4, '#f2e2b0', '#4a3a1c', 2); TX(q, '지부장 지피티', cx, y + 36, 12.5, '#3a2a10'); };
    const bossBehind = (face, x, y, up) => { g.save(); g.beginPath(); g.rect(x, y - 200, W - x, 200); g.clip(); boss(face, x + 68, y + 2 - BUSTD * 1.262 + Math.sin(t * 1.5) * 2 - (up || 0)); g.restore(); };
    const rays = (x, y, rgb, a, mode) => { g.save(); g.globalCompositeOperation = mode || 'lighter'; g.translate(x, y); g.rotate(t * .55); g.fillStyle = `rgba(${rgb},${a})`; for (let i = 0; i < 11; i++) { g.rotate(Math.PI * 2 / 11); g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -78); g.lineTo(760, 78); g.fill(); } g.restore(); };
    const fitPx = (q, s, w, px) => { for (let p = px; ; p -= .5) { F(q, p); if (p <= 8 || q.measureText(s).width <= w) return p; } };
    const jingle = ok => { if (ok) [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, i * .07)); else { tone(140, .3, 'sawtooth', .06); c.after(170, () => tone(100, .32, 'sawtooth', .06)); } };
    /* 종이 날리기(v11.0): papers(x, y, 장수, 세기) 로 뿌리고 매 프레임 sheetFx(dt) */
    const SHEET = ['#8a94a6', '#c8302a', '#3b5bbd'].map(cc => { const [k, q] = mk(20, 25); RR(q, 1.5, 1.5, 17, 22, 1.5, '#fffdf6', '#1d1b22', 1.8); q.fillStyle = cc; q.fillRect(4.5, 5, 7, 2.6); q.fillStyle = '#b4bac6'; for (let i = 0; i < 4; i++) q.fillRect(4.5, 10 + i * 3, i === 3 ? 6 : 11, 1.4); return k; }), sheets = [];
    const papers = (x, y, n, sp0) => { for (let i = 0; i < n && sheets.length < 90; i++) { const a = Math.random() * Math.PI * 2, sp = (sp0 || 200) * (.35 + Math.random()); sheets.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (sp0 || 200) * .5, r: Math.random() * 6, vr: (Math.random() - .5) * 9, ph: Math.random() * 6, t: 0, life: 1.3 + Math.random() * .6, k: i % 3 }); } };
    const sheetFx = dt => { for (let i = sheets.length - 1; i >= 0; i--) { const p = sheets[i]; p.t += dt; if (p.t > p.life || p.y > H + 30) { sheets.splice(i, 1); continue; } p.vx *= 1 - 1.6 * dt; p.vy += (p.vy < 130 ? 420 : -200) * dt; p.x += (p.vx + Math.sin(p.t * 6 + p.ph) * 40) * dt; p.y += p.vy * dt; p.r += p.vr * dt; g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 3); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 5 + p.ph))); g.drawImage(SHEET[p.k], -10, -12.5, 20, 25); g.restore(); } };
    /* ---- 여기까지 공통 그림 도구 ---- */
      tagEl.remove(); stEl.remove();
      return { cv, g, mk, F, G2, GX, RR, TX, OT, glowW, glowG, glowR, flash2, pop, burst2, ring, party, papers, sheetFx, person, need1, mkActor, hop, actorStep, bossBehind, partition, beginFrame, drawFx, stamp, rays, amb, mixA, SIDS, SNAME, conf, clean: () => g.clearRect(-20, -20, W + 40, H + 40), kick: v => { shk = Math.max(shk, v); }, off: () => shk ? [Math.round(OX), Math.round(OY)] : null, isHurry: () => hurry };
    })(fxRoot);
    const { g, mk, G2, GX, RR, TX, OT } = FX, hud = FX.cv, INK = '#14110f';

    /* ---------- 소리(전용 합성 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const metal = BIND.kind === 'mesh' || BIND.metal > .5, woody = BIND.kind === 'wood', up2 = n => Math.pow(2, n / 12);
    const SND = {
      crumple: () => { for (let i = 0; i < 7; i++) noise(.07, 'bandpass', 2600 + Math.random() * 2200, .05, 1.6, i * .09); },
      ball: () => { if (gate('pb', 120)) noise(.05, 'bandpass', 2400, .05, 2); },
      pick: () => { noise(.06, 'bandpass', 3200, .04, 2); tone(520, .05, 'triangle', .025); tone(780, .06, 'triangle', .025, .06); },
      aim: () => { if (gate('aim', 120)) tone(1200, .015, 'triangle', .008); },
      lock: () => { if (gate('lock', 260)) { tone(1480, .04, 'triangle', .02); tone(1976, .05, 'triangle', .018, .04); } },
      charge: () => { tone(330, .08, 'triangle', .03); noise(.2, 'bandpass', 500, .03, 1.2); },
      rise: p => { if (gate('rise', 70)) tone(240 * up2(p * 22), .09, 'triangle', .014 + p * .014); if (gate('wind', 130)) noise(.18, 'bandpass', 420 + p * 1700, .016 + p * .034, 1.4); },
      sweet: () => { tone(1320, .05, 'sine', .035); tone(1760, .06, 'sine', .025, .03); },
      top: () => { if (gate('top', 900)) tone(990, .05, 'square', .015); },
      throw: p => { noise(.2, 'bandpass', 800 + p * 700, .11, 1.1); noise(.12, 'highpass', 3000, .035); tone(190, .12, 'sine', .07); tone(320 + p * 200, .1, 'triangle', .03); },
      flutter: () => { if (gate('flut', 200)) noise(.12, 'bandpass', 1800, .015, 3); },
      rim: s => { if (!gate('rim', 70)) return; const v = Math.min(1, s / 6);
        if (metal) { tone(1850, .16, 'triangle', .06 * v + .03); tone(2780, .2, 'sine', .035 * v + .015, .01); tone(4120, .1, 'sine', .014, .01); } else if (woody) { tone(420, .07, 'triangle', .06 * v + .03); tone(840, .05, 'triangle', .02); noise(.04, 'bandpass', 900, .05); } else { tone(620, .07, 'square', .028 * v + .012); tone(1240, .08, 'triangle', .02); noise(.04, 'bandpass', 1400, .05); } },
      wall: s => { if (gate('wall', 90)) { noise(.06, 'lowpass', metal ? 1500 : 700, .05 + Math.min(.05, s / 60)); if (metal) tone(900, .05, 'triangle', .015); } },
      bottom: () => { if (gate('bot', 120)) { noise(.09, 'bandpass', 1400, .08, 1.2); tone(180, .06, 'sine', .03); } },
      floor: s => { if (gate('fl', 110)) { noise(.07, 'bandpass', 1200, .05 + Math.min(.06, s / 50), 1.3); tone(140, .04, 'sine', .02); } },
      roll: () => { if (gate('roll', 260)) noise(.16, 'bandpass', 2200, .012, 2.5); },
      goal: n => { const k = up2(n * 2); [784, 988, 1175, 1568].forEach((f, i) => tone(f * k, .13, 'triangle', .05, i * .06)); noise(.3, 'highpass', 2600, .04, .8, .04); tone(98, .22, 'sine', .1); },
      perfect: () => { [1568, 1976, 2349].forEach((f, i) => tone(f, .08, 'sine', .03, .26 + i * .05)); },
      fire: () => { noise(.5, 'lowpass', 700, .08, .9); [392, 587, 880].forEach((f, i) => tone(f, .1, 'sawtooth', .016, i * .05)); },
      miss: () => { tone(392, .14, 'triangle', .04); tone(330, .2, 'triangle', .04, .12); },
      move: () => { noise(.3, 'lowpass', 500, .06, .8); tone(220, .1, 'sine', .02, .2); }, land: () => { noise(.12, 'lowpass', 380, .1); tone(84, .12, 'sine', .07); },
      last: () => { tone(110, .5, 'sine', .08); tone(165, .5, 'triangle', .03, .05); noise(.06, 'lowpass', 900, .12); }, beat: () => { tone(66, .1, 'sine', .1); tone(58, .11, 'sine', .08, .16); },
      stamp: () => { noise(.12, 'lowpass', 420, .2); tone(88, .12, 'sine', .1); },
      win: () => { [659, 784, 988, 1319, 1568].forEach((f, i) => tone(f, .16, 'triangle', .055, i * .09)); },
      lose: () => { [392, 349, 294, 220].forEach((f, i) => tone(f, .24, 'triangle', .045, i * .17)); noise(.5, 'lowpass', 300, .05, .8, .1); }
    };

    /* ---------- 상태 ---------- */
    let started = false, done = null, t = 0, endT = 0, goals = 0, shotsLeft = SHOTS, shotNo = 0, perfectN = 0, rimN = 0, streak = 0, bestStreak = 0, why = null;
    let state = 'PAPER_CRUMPLE', stT = 0, holdT = 0, power = .5, frozen = null, react = null, relocate = null, foldT = 0, heldT = 0, wasIdeal = false, wasLock = false;
    let prevTop = false; const balls = [], shots = [];   // balls: { o: 물리, m: 메시, paper, judged, inBin } · shots: 던진 기록 { ok, tag, cm }
    let binPos = basketPlace(rnd, 'A', relax, binId, C, V, null), BIN = basketBin(binId, binPos.x, binPos.z, relax, C);
    const aimT = [clamp(BIN.x - 1.4, -C.AIM_X, C.AIM_X), C.BIN_HEIGHT, BIN.z + 1.6], aim = aimT.slice();
    let curPaper = paperOf(0); const RELEASE = V.RELEASE.slice(), proj = p => basketProject(CAM, p[0], p[1], p[2]), RP = proj(RELEASE), BR = C.BALL_RADIUS / RP[2] / CAM.th * H / 2;
    const setState = s => { if (state !== s) { state = s; stT = 0; } };
    /* 화면 좌표와 카메라에서의 깊이 → 3D 점(손에서 떠오르는 종이공 자리) */
    const rayAt = (sx, sy, zc) => { const nx = (sx / W * 2 - 1) * CAM.th * CAM.asp * zc, ny = (1 - sy / H * 2) * CAM.th * zc; return [0, 1, 2].map(i => CAM.p[i] + CAM.f[i] * zc + CAM.r[i] * nx + CAM.u[i] * ny); };

    /* ---------- 사람: 던지는 직원(왼쪽 앞) · 칸막이 너머 지부장(오른쪽 아래) ---------- */
    const PX0 = 282, PFOOT = 496, SHP = 420, BX0 = 716, BY0 = 486, me = FX.mkActor(TS && TS.staff || FX.mixA(FX.SIDS.slice())[0], PX0, PFOOT), MYNAME = FX.SNAME[me.sid];
    let bSay = '', bSayT = 0, bFace = 'idle', bFaceT = 0, bossUp = 0;
    const bossSay = (s, f, d) => { bSay = s; bSayT = d || 1.6; if (f) { bFace = f; bFaceT = d || 1.6; } }, talk = (s, d, v) => { me.say = s; me.sayT = d || 1.5; if (v !== 0) FX.hop(me, v || 110); }, markOf = (s, d) => { me.mark = s; me.markT = d || 1.2; };

    /* ---------- 3D(전용 렌더러 · 카메라) — WebGL이 없으면 2.5D 캔버스로 같은 규칙 ---------- */
    const T = window.THREE; let R = null, scene = null, cam = null;
    const disp = [];                                   // 끝날 때 정리할 geometry · material · texture
    const keep = x => { disp.push(x); return x; };
    if (T && !window.__basketNo3D) try {
      R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      R.setPixelRatio(clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2)); R.setSize(W, H, false); R.setClearColor(0, 0);
      R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = ROOM.ex;
      R.shadowMap.enabled = !!C.ENABLE_DYNAMIC_SHADOWS; R.shadowMap.type = T.PCFSoftShadowMap;
      R.domElement.className = 'bk-gl'; stage.append(R.domElement);
    } catch (e) { R = null; }
    c.cleanup(() => { for (const x of disp) try { x.dispose(); } catch (e) {} disp.length = 0; if (R) try { R.dispose(); R.forceContextLoss(); } catch (e) {} });
    const lin = v => new T.Color(v).convertSRGBToLinear();
    const ctex = (w, hh, draw, rep) => { const cn = document.createElement('canvas'); cn.width = w; cn.height = hh; draw(cn.getContext('2d'), w, hh); const tx = keep(new T.CanvasTexture(cn)); tx.encoding = T.sRGBEncoding; tx.anisotropy = 8; if (rep) { tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(rep[0], rep[1]); } return tx; };
    const MAT = (col, o) => keep(new T.MeshStandardMaterial(Object.assign({ color: lin(col), roughness: .6, metalness: 0, envMapIntensity: .8 }, o)));
    if (R) {
      scene = new T.Scene(); cam = new T.PerspectiveCamera(V.FOV, W / H, .1, 80); cam.position.set(...V.POS); cam.lookAt(...V.TGT);
      /* 환경광: 사무실 색으로 칠한 작은 방을 흐린 큐브맵으로(금속 반사 · 채움광) */
      try {
        const es = new T.Scene(), [top, mid, hot] = ROOM.env;
        const sky = ctex(8, 64, (x, w, hh) => { const l = x.createLinearGradient(0, 0, 0, hh); l.addColorStop(0, top); l.addColorStop(.5, mid); l.addColorStop(1, '#2a2220'); x.fillStyle = l; x.fillRect(0, 0, w, hh); });
        es.add(new T.Mesh(keep(new T.SphereGeometry(20, 24, 12)), keep(new T.MeshBasicMaterial({ map: sky, side: T.BackSide }))));
        const pan = new T.Mesh(keep(new T.PlaneGeometry(16, 7)), keep(new T.MeshBasicMaterial({ color: new T.Color(hot).multiplyScalar(2.4), side: T.DoubleSide }))); pan.position.set(0, 5, -16); es.add(pan);
        const pm = new T.PMREMGenerator(R), et = pm.fromScene(es, .04).texture; pm.dispose(); keep(et); scene.environment = et;
      } catch (e) {}
      scene.add(new T.HemisphereLight(lin(ROOM.hemi[0]), lin(ROOM.hemi[1]), ROOM.hemi[2]));
      const key = new T.DirectionalLight(lin(ROOM.key[0]), ROOM.key[1]), kp = ROOM.key[2]; key.position.set(kp[0], kp[1], kp[2] - 8); key.target.position.set(.5, 0, -8); scene.add(key, key.target);
      if (C.ENABLE_DYNAMIC_SHADOWS) { key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 4; }
      const fill = new T.DirectionalLight(lin(ROOM.fill[0]), ROOM.fill[1]); fill.position.set(3, 6, 10); scene.add(fill);
      const rim = new T.DirectionalLight(0xffffff, .35); rim.position.set(-4, 5, -14); scene.add(rim);       // 휴지통 외곽 보조광
      const shadowFloor = new T.Mesh(keep(new T.PlaneGeometry(40, 40)), keep(new T.ShadowMaterial({ opacity: ROOM.shadow }))); shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.set(0, .002, -6); shadowFloor.receiveShadow = true; scene.add(shadowFloor);
    }
    /* 바닥 접지 그림자(부드러운 원) */
    const blobT = R && ctex(64, 64, (x) => { const r = x.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.75)'); r.addColorStop(.55, 'rgba(0,0,0,.32)'); r.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = r; x.fillRect(0, 0, 64, 64); });
    const blob = (w, d, op) => { const m = new T.Mesh(keep(new T.PlaneGeometry(w, d)), keep(new T.MeshBasicMaterial({ map: blobT, transparent: true, opacity: op, depthWrite: false }))); m.rotation.x = -Math.PI / 2; m.position.y = .004; m.renderOrder = 1; return m; };

    /* ---------- 휴지통 3D(충돌체와 같은 치수: 입구 안쪽 = basketSd 0선) ---------- */
    const outline = (b, s, off, n) => {                 // 높이 비율 s, 바깥쪽 오프셋 off → [x, z, nx, nz] n개
      const pts = [];
      if (b.shape === 'round') { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = b.R * s + off; pts.push([Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]); } return pts; }
      const hx = b.hx * s - b.rc, hz = b.hz * s - b.rc, rc = b.rc + off, P = 2 * (2 * hx + 2 * hz) + 2 * Math.PI * rc;
      for (let i = 0; i <= n; i++) {
        let d = i / n * P; const segs = [[2 * hz, 'R'], [Math.PI / 2 * rc, 'c1'], [2 * hx, 'B'], [Math.PI / 2 * rc, 'c2'], [2 * hz, 'L'], [Math.PI / 2 * rc, 'c3'], [2 * hx, 'F'], [Math.PI / 2 * rc, 'c4']];
        for (const [len, k] of segs) { if (d <= len + 1e-9) {
          let x, z, nx, nz; const u = len ? d / len : 0;
          if (k === 'R') { x = hx + rc; z = -hz + 2 * hz * u; nx = 1; nz = 0; } else if (k === 'B') { x = hx - 2 * hx * u; z = hz + rc; nx = 0; nz = 1; } else if (k === 'L') { x = -hx - rc; z = hz - 2 * hz * u; nx = -1; nz = 0; } else if (k === 'F') { x = -hx + 2 * hx * u; z = -hz - rc; nx = 0; nz = -1; }
          else { const a0 = { c1: 0, c2: Math.PI / 2, c3: Math.PI, c4: Math.PI * 1.5 }[k] + u * Math.PI / 2, cx = (k === 'c1' || k === 'c4') ? hx : -hx, cz = (k === 'c1' || k === 'c2') ? hz : -hz; nx = Math.cos(a0); nz = Math.sin(a0); x = cx + nx * rc; z = cz + nz * rc; }
          pts.push([x, z, nx, nz]); break; } d -= len; }
      }
      return pts;
    };
    const sAt = (b, y) => b.taper + (1 - b.taper) * clamp(y / b.H, 0, 1);
    const loft = (b, off, y0, y1, rows, n, inward, vRep) => {     // 벽 한 겹
      const P = [], N = [], U = [], I = [], cols = n + 1;
      for (let j = 0; j <= rows; j++) { const y = y0 + (y1 - y0) * j / rows, o = outline(b, sAt(b, y), off, n); for (let i = 0; i <= n; i++) { const p = o[i]; P.push(p[0], y, p[1]); N.push(inward ? -p[2] : p[2], 0, inward ? -p[3] : p[3]); U.push(i / n, (y / b.H) * (vRep || 1)); } }
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * cols + i, bb = a + 1, cc = a + cols, d = cc + 1; if (inward) I.push(a, bb, cc, bb, d, cc); else I.push(a, cc, bb, bb, cc, d); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); return keep(geo);
    };
    const sweep = (b, y, off, rt, n, k) => {           // 둥근 테(관)
      const P = [], N = [], U = [], I = [], o = outline(b, sAt(b, y), off, n); k = k || 10;
      for (let i = 0; i <= n; i++) { const p = o[i]; for (let q = 0; q <= k; q++) { const a = q / k * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a); P.push(p[0] + p[2] * rt * cx, y + rt * cy, p[1] + p[3] * rt * cx); N.push(p[2] * cx, cy, p[3] * cx); U.push(i / n, q / k); } }
      for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) { const a = i * (k + 1) + q, bb = a + 1, cc = a + k + 1, d = cc + 1; I.push(a, bb, cc, bb, d, cc); }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); return keep(geo);
    };
    const disk = (b, y, off, n) => { const o = outline(b, sAt(b, y), off, n), P = [0, y, 0], N = [0, 1, 0], U = [.5, .5], I = []; o.forEach((p, i) => { P.push(p[0], y, p[1]); N.push(0, 1, 0); U.push(.5 + p[0] * .4, .5 + p[1] * .4); if (i) I.push(0, i + 1, i); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); return keep(geo); };
    const meshAlpha = () => ctex(256, 128, (x, w, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#fff'; x.lineWidth = 9;
      for (let k = -hh; k < w + hh; k += 32) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + hh, hh); x.stroke(); x.beginPath(); x.moveTo(k + hh, 0); x.lineTo(k, hh); x.stroke(); } });
    const woodTex = () => ctex(512, 256, (x, w, hh) => { x.fillStyle = '#8a5634'; x.fillRect(0, 0, w, hh); let sd = 77; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(${rn() < .5 ? '60,32,16' : '180,120,70'},${(.08 + rn() * .14).toFixed(2)})`; x.fillRect(i * 32, 0, 32, hh); x.fillStyle = 'rgba(40,20,8,.55)'; x.fillRect(i * 32, 0, 2, hh); }
      for (let i = 0; i < 220; i++) { x.strokeStyle = `rgba(50,26,12,${(.08 + rn() * .2).toFixed(2)})`; x.lineWidth = 1 + rn(); const x0 = rn() * w; x.beginPath(); x.moveTo(x0, 0); for (let y = 0; y <= hh; y += 16) x.lineTo(x0 + Math.sin(y / 30 + i) * 3, y); x.stroke(); } });
    const labelTex = (text, bgc2, fg, gold) => ctex(512, 160, (x, w, hh) => { x.fillStyle = bgc2; x.fillRect(0, 0, w, hh); x.strokeStyle = gold || fg; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, hh - 20);
      x.fillStyle = fg; x.font = `bold ${text.length > 6 ? 50 : 70}px ${FNT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, hh / 2 + 4); });
    function makeBin(b) {
      const D = BASKET_BINS[b.id], grp = new T.Group(), envI = .9, n = b.shape === 'round' ? 64 : 72;
      const body = MAT(D.col, { metalness: D.metal, roughness: D.rough, envMapIntensity: envI });
      const inner = MAT(D.col, { metalness: D.metal * .8, roughness: Math.min(1, D.rough + .1), envMapIntensity: .5 }); inner.color.multiplyScalar(.72);
      const add3 = (geo, m, name, cast = true) => { const me = new T.Mesh(geo, m); me.name = name; me.castShadow = cast; me.receiveShadow = true; grp.add(me); return me; };
      if (D.kind === 'mesh') {
        const am = meshAlpha(); am.repeat.set(b.shape === 'round' ? 16 : 18, 4); am.wrapS = am.wrapT = T.RepeatWrapping;
        const wm = MAT(D.col, { metalness: D.metal, roughness: D.rough, alphaMap: am, alphaTest: .32, side: T.DoubleSide, envMapIntensity: envI });
        add3(loft(b, b.T / 2, .16, b.H - .1, 6, n, false), wm, 'bin_mesh_wall');
        add3(loft(b, b.T, b.H - .12, b.H, 1, n, false), body, 'bin_top_band'); add3(loft(b, 0, b.H - .12, b.H, 1, n, true), inner, 'bin_inner_wall');
        add3(loft(b, b.T, .04, .18, 1, n, false), body, 'bin_bottom_band'); add3(loft(b, 0, .04, .18, 1, n, true), inner, 'bin_bottom_inner');
        add3(sweep(b, b.H * .5, b.T * .6, .022, n, 6), body, 'bin_mid_ring');
      } else {
        const om = D.kind === 'wood' ? MAT('#ffffff', { map: (() => { const tx = woodTex(); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(2, 1); return tx; })(), roughness: D.rough, envMapIntensity: .5 }) : body;
        add3(loft(b, b.T, .02, b.H, 4, n, false), om, 'bin_outer_wall'); add3(loft(b, 0, b.bottom, b.H, 4, n, true), inner, 'bin_inner_wall');
        if (D.bands) for (const y of [.22, b.H - .26]) add3(sweep(b, y, b.T + .012, .022, n, 6), MAT('#c3c8cf', { metalness: .9, roughness: .25 }), 'bin_band');
        if (D.ribs) for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, s0 = sAt(b, .1), s1 = sAt(b, b.H - .1), r0 = b.R * s0 + b.T + .012, r1 = b.R * s1 + b.T + .012;
          const rib = new T.Mesh(keep(new T.CylinderGeometry(.018, .018, b.H - .3, 6)), body); rib.position.set(Math.cos(a) * (r0 + r1) / 2, b.H / 2 - .02, Math.sin(a) * (r0 + r1) / 2); rib.rotation.set(Math.sin(a) * (r1 - r0) / (b.H - .3) * -1, 0, Math.cos(a) * (r1 - r0) / (b.H - .3)); rib.castShadow = true; grp.add(rib); }
        if (D.label) { const s = sAt(b, .62), lw = b.hx * s * 1.5, lh = .34, pl = new T.Mesh(keep(new T.PlaneGeometry(lw, lh)), MAT('#ffffff', { map: labelTex(D.label, b.id === 'BIN10' ? '#1f2a40' : '#eef1f4', b.id === 'BIN10' ? '#f2bb66' : '#2f7a4a', b.id === 'BIN10' ? '#c9a24a' : null), roughness: .5 }));
          const tilt = Math.atan2(b.hz * (1 - b.taper), b.H); pl.position.set(0, .62, b.hz * s + b.T + .006); pl.rotation.x = -tilt; grp.add(pl); }
      }
      add3(sweep(b, b.H, b.T / 2, b.rt, n, 12), body, 'bin_top_rim');
      add3(sweep(b, .035, b.T + .015, .035, n, 8), MAT(metal ? '#1d1f24' : D.col, { metalness: metal ? .6 : D.metal, roughness: .4 }), 'bin_base_ring');
      add3(disk(b, b.bottom, 0, n), inner, 'bin_bottom', false);
      const sh = blob(b.shape === 'round' ? b.R * 2.9 : b.hx * 3, b.shape === 'round' ? b.R * 2.9 : b.hz * 3, .5); sh.name = 'bin_shadow'; grp.add(sh);
      grp.userData.collision = 'bin_collision(basketSd)'; return grp;
    }

    /* ---------- 구겨진 종이공(반지름 · 무게 같음, 그림만 10종) ---------- */
    const paperTex = {};
    const paperMap = id => paperTex[id] || (paperTex[id] = ctex(256, 256, (x, w, hh) => {
      const P = BASKET_PAPERS[id]; x.fillStyle = P.base; x.fillRect(0, 0, w, hh); x.fillStyle = P.ink; x.strokeStyle = P.ink; let sd = id.length * 97 + id.charCodeAt(6) * 13; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const lines = (y0, gap, n, a) => { x.globalAlpha = a; for (let i = 0; i < n; i++) x.fillRect(16 + rn() * 10, y0 + i * gap, 120 + rn() * 100, 4); x.globalAlpha = 1; };
      if (P.look === 'text') lines(20, 14, 16, .55);
      else if (P.look === 'approval') { lines(70, 14, 12, .5); x.lineWidth = 3; for (let i = 0; i < 3; i++) x.strokeRect(120 + i * 42, 10, 40, 46); x.fillStyle = '#c8302a'; x.globalAlpha = .8; x.beginPath(); x.arc(184, 36, 15, 0, 7); x.fill(); x.globalAlpha = 1; }
      else if (P.look === 'report') { x.fillRect(0, 0, w, 34); lines(50, 15, 13, .5); x.fillStyle = '#f2bb66'; x.fillRect(16, 12, 60, 10); }
      else if (P.look === 'lined') { x.globalAlpha = .45; for (let y = 24; y < hh; y += 18) x.fillRect(0, y, w, 2); x.globalAlpha = .7; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 4; i++) { x.moveTo(20, 40 + i * 36); for (let k = 0; k < 9; k++) x.lineTo(20 + k * 22, 36 + i * 36 + rn() * 9); } x.stroke(); x.globalAlpha = 1; }
      else if (P.look === 'note') { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 0, w, 30); x.globalAlpha = .8; x.lineWidth = 5; x.beginPath(); x.moveTo(30, 90); x.quadraticCurveTo(90, 50, 150, 110); x.quadraticCurveTo(190, 150, 220, 90); x.stroke(); x.globalAlpha = 1; }
      else if (P.look === 'chart') { lines(20, 14, 5, .5); for (let i = 0; i < 6; i++) { x.fillStyle = ['#2f6ab8', '#3d9a6a', '#f2bb66'][i % 3]; const v = 30 + rn() * 80; x.fillRect(24 + i * 36, 220 - v, 24, v); } }
      else if (P.look === 'bill') { x.globalAlpha = .55; for (let y = 20; y < hh; y += 16) { x.fillRect(16, y, 90, 3); x.fillRect(170, y, 60, 3); } x.globalAlpha = 1; x.font = `bold 30px ${FNT}`; x.fillText('₩', 200, 230); }
      else if (P.look === 'brand') { x.fillStyle = '#2b3a55'; x.fillRect(0, 0, w, 40); x.fillStyle = '#f2bb66'; x.font = `bold 22px ${FNT}`; x.textBaseline = 'middle'; x.fillText('지력상사', 14, 21); x.fillStyle = P.ink; lines(56, 14, 13, .5); }
      x.globalAlpha = .12; for (let i = 0; i < 40; i++) { x.strokeStyle = rn() < .5 ? '#000' : '#fff'; x.lineWidth = 1 + rn() * 2; x.beginPath(); x.moveTo(rn() * w, rn() * hh); x.lineTo(rn() * w, rn() * hh); x.stroke(); } x.globalAlpha = 1;
    }));
    const crumpleGeo = seed => {
      const geo = keep(new T.IcosahedronGeometry(C.BALL_RADIUS, 2)), p = geo.attributes.position, v = new T.Vector3(); let sd = seed * 7919 + 13; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const dirs = []; for (let k = 0; k < 7; k++) { const a = rn() * 6.283, z = rn() * 2 - 1, s = Math.sqrt(1 - z * z); dirs.push([Math.cos(a) * s, Math.sin(a) * s, z, 2.5 + rn() * 4.5, rn() * 6.28, .05 + rn() * .07]); }
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let d = 0; for (const q of dirs) d += q[5] * (Math.abs(Math.sin((v.x * q[0] + v.y * q[1] + v.z * q[2]) * q[3] + q[4])) - .62);
        v.multiplyScalar(C.BALL_RADIUS * (1.02 + d)); p.setXYZ(i, v.x, v.y, v.z); }
      geo.computeVertexNormals(); return geo;
    };
    let ballSeed = 1;
    const makeBall = id => { const m = new T.Mesh(crumpleGeo(ballSeed++), MAT('#ffffff', { map: paperMap(id), roughness: .82, flatShading: true, envMapIntensity: .4 })); m.castShadow = m.receiveShadow = true; return m; };

    /* ---------- 휴지통 · 조준 표시 · 빛기둥 ---------- */
    let binG = null, aimRing = null, aimGlow = null, gold = null, floorMark = null, shake = { t: 9, ax: 0, az: 0, a: 0 }, binPop = 9, beam = 9, beamK = 1, L3 = null; const waves = [];
    const buildBin = () => { binG = makeBin(BIN); binG.position.set(BIN.x, 0, BIN.z); if (binId === 'BIN04') for (const y of [.2, BIN.H - .2]) binG.add(new T.Mesh(sweep(BIN, y, BIN.T + .01, .03, 64, 6), MAT('#2b3a55', { roughness: .4 }))); /* 흰 휴지통이 밝은 바닥에 묻히지 않게 남색 띠 */ scene.add(binG); };
    const wave = (x, z, r, col, L) => { if (!L3) return; const w = L3.waves[L3.wi++ % L3.waves.length]; w.t = 0; w.L = L || .7; w.r = r; w.m.position.set(x, .02, z); w.m.material.color.set(col || '#ffd97a'); w.m.visible = true; };
    if (R) {
      buildBin();
      const basic = o => keep(new T.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide }, o)));
      const softT = ctex(128, 128, x => { const r = x.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.4, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, 128, 128); });
      gold = basic({ color: 0xF2BB66, opacity: .95, depthTest: false });
      aimRing = new T.Group(); aimRing.renderOrder = 10; const flat = (geo, m) => { const o = new T.Mesh(keep(geo), m); o.rotation.x = -Math.PI / 2; o.renderOrder = 10; return o; };
      aimGlow = flat(new T.PlaneGeometry(2.3, 2.3), basic({ map: softT, color: 0xffd97a, opacity: .5, depthTest: false })); aimGlow.renderOrder = 9; aimRing.add(aimGlow);
      aimRing.add(flat(new T.RingGeometry(.34, .44, 48), gold)); aimRing.add(flat(new T.RingGeometry(.58, .61, 48), gold));
      for (let i = 0; i < 4; i++) { const tk = flat(new T.PlaneGeometry(.09, .24), gold), a = i * Math.PI / 2; tk.position.set(Math.cos(a) * .6, 0, Math.sin(a) * .6); tk.rotation.z = a; aimRing.add(tk); }
      aimRing.add(flat(new T.CircleGeometry(.07, 20), gold)); scene.add(aimRing);
      floorMark = new T.Mesh(keep(new T.CircleGeometry(.2, 24)), basic({ color: 0x000000, opacity: .28 })); floorMark.rotation.x = -Math.PI / 2; floorMark.position.y = .006; scene.add(floorMark);
      /* 골인 빛기둥: 휴지통 안에서 솟음(앞쪽 벽은 3D로 가려짐) */
      const pilT = ctex(8, 128, (x, w, hh) => { const l = x.createLinearGradient(0, 0, 0, hh); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.45, 'rgba(255,255,255,.35)'); l.addColorStop(1, 'rgba(255,255,255,.95)'); x.fillStyle = l; x.fillRect(0, 0, w, hh); });
      const pil = new T.Group(), out3 = new T.Mesh(keep(new T.CylinderGeometry(1.02, .68, 4.6, 40, 1, true)), basic({ map: pilT, color: 0xffd36b, opacity: .6 })), in3 = new T.Mesh(keep(new T.CylinderGeometry(.5, .42, 4.2, 32, 1, true)), basic({ map: pilT, color: 0xfff6d8, opacity: .7 })), mouth = new T.Mesh(keep(new T.PlaneGeometry(2.6, 2.6)), basic({ map: softT, color: 0xffe9a0, opacity: .9 }));
      out3.position.y = 2.5; in3.position.y = 2.3; mouth.rotation.x = -Math.PI / 2; mouth.position.y = 1.02; pil.add(out3, in3, mouth); pil.visible = false; scene.add(pil);
      const pl = new T.PointLight(0xffd070, 0, 7, 1.6); pl.position.set(0, 1.5, 0); scene.add(pl);
      const wv = []; for (let i = 0; i < 5; i++) { const m = flat(new T.RingGeometry(.86, 1, 56), basic({ color: 0xffd97a, opacity: 0 })); m.renderOrder = 2; m.visible = false; scene.add(m); wv.push({ m, t: 9, L: .7, r: 1 }); }
      const xT = ctex(128, 128, x => { x.lineCap = 'round'; for (const [w, cc] of [[34, 'rgba(40,8,6,.85)'], [18, '#ff6a50']]) { x.strokeStyle = cc; x.lineWidth = w; x.beginPath(); x.moveTo(26, 26); x.lineTo(102, 102); x.moveTo(102, 26); x.lineTo(26, 102); x.stroke(); } }), xm = flat(new T.PlaneGeometry(.95, .95), basic({ map: xT, opacity: 0 })); xm.renderOrder = 2; xm.position.y = .012; xm.visible = false; scene.add(xm);
      L3 = { xm, pil, out3, in3, mouth, pl, waves: wv, wi: 0 };
    }

    /* ---------- 종이공: 손에서 떠올라 던지는 자리에 머묾 ---------- */
    let heldBall = null, sheet = null; const HANDP = [334, 404], HOLDP = [RP[0], RP[1]];
    const newHeld = first => { curPaper = paperOf(shotNo); heldT = first ? 9 : 0; if (R) { heldBall = makeBall(curPaper); scene.add(heldBall); } else heldBall = { paper: curPaper };
      if (first) { FX.ring(RP[0], RP[1], 34, '255,240,190'); FX.burst2(RP[0], RP[1], 14, '#fff6d8', 150); } else { FX.burst2(HANDP[0], HANDP[1], 8, '#fff6d8', 90); FX.hop(me, 90); }
      if (streak > 0) { c.after(first ? 0 : 260, () => { if (shotsLeft > 1) FX.pop(streak > 1 ? `${streak}연속! 불꽃 공!` : '불꽃 공!', 466, 150, '#ffb04a', 24); FX.burst2(RP[0], RP[1], 22, '#ff9a3a', 190); }); SND.fire(); }
      if (shotsLeft === 1) { SND.last(); FX.kick(4); c.after(60, () => FX.pop(goals === NEED - 1 ? '마지막 공! 넣으면 퇴근!' : '마지막 공!', 466, 150, '#ffe07a', 28)); talk('이걸로 끝내자!', 1.5); bossSay('그게 마지막이네.', 'smug', 1.8); }
      else if (goals === NEED - 1 && shots.length && shots[shots.length - 1].ok) bossSay('한 골 남았군.', 'sus', 1.5); };
    /* 들고 있는 종이공의 화면 자리와 깊이(그림만: 떠나는 순간에는 늘 RELEASE) */
    const pull = () => state === 'CHARGE_POWER' ? power : state === 'THROW_RELEASE' && frozen ? frozen.power * clamp(1 - stT / C.RELEASE_DELAY, 0, 1) : 0;
    const heldPx = () => { if (heldT < .34) { const u = heldT / .34, e = 1 - (1 - u) * (1 - u); return [HANDP[0] + (HOLDP[0] - HANDP[0]) * e, HANDP[1] + (HOLDP[1] - HANDP[1]) * e - Math.sin(u * Math.PI) * 26, RP[2]]; }
      const p = pull(), j = state === 'CHARGE_POWER' && p > .8 ? (p - .8) * 9 : 0; return [HOLDP[0] - p * 17 + (Math.random() - .5) * j, HOLDP[1] + p * 13 + (Math.random() - .5) * j + (p ? 0 : Math.sin(t * 3) * 1.6), RP[2] - p * .35]; };
    const statics = () => balls.filter(b => b.o.st === 'rest').map(b => b.o);
    let acc = 0;

    /* 빗나간 정도: 입구 높이를 지나는(또는 먼저 부딪힌) 자리에서 골인까지 모자란 거리 · 던진 방향 기준 앞뒤 · 좌우 */
    const missOf = B => { const m = B.mark || [B.o.x, B.o.z], dx = m[0] - BIN.x, dz = m[1] - BIN.z, ux0 = BIN.x - RELEASE[0], uz0 = BIN.z - RELEASE[2], ul = Math.hypot(ux0, uz0), ux = ux0 / ul, uz = uz0 / ul, fw = dx * ux + dz * uz, rt = -dx * uz + dz * ux;
      const cm = Math.max(1, Math.round((basketSd(BIN, m[0], m[1], BIN.H)[0] + C.BALL_RADIUS) * 30)), k = Math.abs(fw) >= Math.abs(rt) ? (fw > 0 ? 'L' : 'S') : rt > 0 ? 'R' : 'l'; return { k, cm, tag: { L: '길었음', S: '짧았음', R: '오른쪽', l: '왼쪽' }[k], rim: B.rim }; };
    const HINT = { L: '조금만 약하게!', S: '조금만 더 세게!', R: '왼쪽으로 조금!', l: '오른쪽으로 조금!' };
    let missFx = null, landFx = null;
    const launch = () => {
      const v = basketVel(RELEASE, frozen.aim, frozen.power, C), o = basketBall(RELEASE, v), B = { ev: null, o, paper: curPaper, judged: false, m: null, spin: [Math.random() - .5, Math.random() - .5, Math.random() - .5], w: 9 + Math.random() * 5, shot: shotNo, rim: false, mark: null, land: null, fire: streak > 0, log: TS && TS.log ? [] : null, tr: [], bitT: 0, py: o.y };
      if (R && heldBall) { heldBall.position.set(...RELEASE); B.m = heldBall; }
      B.ev = ev(B); heldBall = null; balls.push(B); SND.throw(frozen.power); shotNo++; shotsLeft--;
      if (C.ENABLE_CAMERA_EFFECTS) FX.kick(B.fire ? 5 : 3.4); const [x, y] = RP, col = B.fire ? '255,150,60' : '255,246,214'; FX.ring(x, y, 40, col); FX.ring(x, y, 72, col); FX.burst2(x, y, 16, B.fire ? '#ffa040' : '#fffbe8', 230); streaks(x, y, B); FX.hop(me, 150); bossUp = 5;
      if (!foldT) foldT = t;
    };
    const ev = B => (k, s) => {
      if (k === 'rim') { SND.rim(s); if (!B.mark && !B.o.entered) B.mark = [B.o.x, B.o.z]; B.rim = true; rimN++; const [x, y] = proj([B.o.x, B.o.y - .1, B.o.z]); FX.burst2(x, y, 10 + Math.round(s * 2), '#ffe9a0', 160 + s * 14); FX.burst2(x, y, 6, '#ff9a3a', 210); FX.ring(x, y, 26, '255,236,170'); if (gate('ting', 260)) FX.pop(metal ? '팅!' : woody ? '탁!' : '통!', x + (x < BINPX() ? -46 : 46), y + 18, '#fff2b8', 20); FX.kick(2.6);
        if (C.ENABLE_BIN_SHAKE) { const dx = B.o.x - BIN.x, dz = B.o.z - BIN.z, d = Math.hypot(dx, dz) || 1; shake = { t: 0, ax: dz / d, az: -dx / d, a: Math.min(.07, .012 + s * .008) }; } }
      else if (k === 'wall') { SND.wall(s); if (!B.mark && !B.o.goal && B.o.side === 'out') B.mark = [B.o.x, B.o.z]; if (B.o.side === 'out') { const [x, y] = proj([B.o.x, B.o.y, B.o.z]); FX.burst2(x, y, 7, '#e8e2d4', 110); } }
      else if (k === 'bottom') SND.bottom(); else if (k === 'ball') SND.ball();
      else if (k === 'floor') { SND.floor(s); const [x, y, z] = proj([B.o.x, .02, B.o.z]); if (B.o.side === 'out') { puff(x, y, 5, 60 / z * 10, 90 / z); if (!B.land) { B.land = [B.o.x, B.o.z]; wave(B.o.x, B.o.z, .9, '#e8dcc4', .45); if (!done) { FX.kick(1.6); scrap(x, y, 5, B, 80); } } } }
      else if (k === 'goal' && !B.judged) judge(B, true);
    };
    const BINPX = () => proj([BIN.x, BIN.H, BIN.z])[0], BOSS_G = ['흠, 들어갔군.', '오호, 제법인데?', '던지지 말라니까…'], BOSS_M = ['주워 담게.', '청소는 누가 하나?', '쯧쯧, 바닥이 엉망이군.'];
    const judge = (B, ok) => {
      B.judged = true; if (done) return; const [x, y] = proj([BIN.x, BIN.H, BIN.z]);
      if (ok) { goals++; B.inBin = true; const perfect = !B.rim; if (perfect) perfectN++; streak++; bestStreak = Math.max(bestStreak, streak); shots.push({ ok: true, tag: perfect ? '완벽' : '골인' });
        SND.goal(streak); if (perfect) SND.perfect();
        beam = 0; beamK = Math.min(1.5, .85 + streak * .22); binPop = 0; FX.kick(4 + streak * 1.5); wave(BIN.x, BIN.z, 2.4, streak > 1 ? '#ff9a3a' : '#ffd97a', .7); c.after(110, () => wave(BIN.x, BIN.z, 3.4, '#fff2c8', .8));
        FX.papers(x, y - 10, 13 + streak * 5, 300); FX.burst2(x, y, 26, '#ffd36b', 240); FX.burst2(x, y, 14, streak > 1 ? '#ff8a3a' : '#fffbe8', 330); FX.ring(x, y, 66, '255,220,120'); for (let i = 0; i < 16; i++) FX.conf.push({ x: x + (Math.random() - .5) * 40, y, vx: (Math.random() - .5) * 260, vy: -210 - Math.random() * 200, r: Math.random() * 6, vr: (Math.random() - .5) * 12, t: 0, c: ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff'][i % 5] });
        FX.pop(perfect ? BASKET_TEXT.goal[2] : BASKET_TEXT.goal[goals % 2], x, y - 46, '#ffe07a', 36); c.after(210, () => FX.pop(`${goals} / ${NEED}`, x + 4, y - 8, '#8affa0', 26)); if (streak > 1 && goals < NEED) c.after(330, () => { FX.pop(`${streak}연속 골인!`, x, y - 116, '#ffa84a', 28); FX.burst2(x, y - 90, 22, '#ff9a3a', 240); });
        if (goals < NEED) { talk(perfect ? '봤지? 깔끔해!' : ['들어갔다!', '좋았어!'][goals % 2], 1.3, 150); markOf('♪', 1.3); bossSay(BOSS_G[goals % 3], 'shock', 1.5); c.after(330, () => FX.hop(me, 110)); }
        react = { kind: 'goal', t: 0 }; setState('GOAL_REACTION');
      } else { const m = missOf(B); streak = 0; shots.push({ ok: false, tag: m.tag, cm: m.cm, k: m.k, rim: m.rim }); SND.miss(); missFx = { t: 0, x, y: basketBinRect(CAM, BIN)[1], m, title: m.rim || m.cm <= 12 ? BASKET_TEXT.miss[0] : m.cm <= 45 ? BASKET_TEXT.miss[1] : '빗나갔다!' };
        const L = B.land || B.mark; if (L) landFx = { t: 0, x: L[0], z: L[1] }; FX.kick(3); if (shotsLeft >= NEED - goals) { talk(HINT[m.k], 1.5, 0); markOf('!', 1); bossSay(BOSS_M[shots.length % 3], 'smug', 1.5); } react = { kind: 'miss', t: 0 }; setState('MISS_REACTION'); }
      if (goals >= NEED) c.after(10, win);
      else if (shotsLeft < NEED - goals) c.after(10, () => fail('shots'));
    };
    const drop = () => { charging = false; chargeSrc = null; };
    const win = () => { if (done) return; done = 'win'; endT = 0; drop(); c.pause(true); BASKET_FAILS = 0; setState('VICTORY'); SND.win();
      const all = shots.every(s => s.ok); talk(all ? '백발백중이다!' : '이제 퇴근이다!', 9, 170); markOf('♪', 9); bossSay(all ? '선수 출신인가…?' : '음, 깔끔하군!', 'shock', 9); [330, 700, 1080, 1500, 1950].forEach((ms, i) => c.after(ms, () => { FX.hop(me, 130); FX.burst2(380 + (i * 97) % 240, 120 + (i * 53) % 70, 22, ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#ffe07a'][i], 220); FX.ring(380 + (i * 97) % 240, 120 + (i * 53) % 70, 50, '255,236,170'); tone(1200 + i * 180, .08, 'triangle', .025); }));
      const cheer = (y, n) => { const k = FX.conf.length; FX.party(466, y, n); for (let i = k; i < FX.conf.length; i++) { FX.conf[i].y += (Math.random() - .5) * 90; FX.conf[i].t = Math.random() * .3; } }; c.after(240, () => { FX.flash2('ok'); cheer(250, 90); }); c.after(820, () => { SND.stamp(); FX.kick(6); FX.burst2(466, 140, 18, '#a4f5b0', 240); }); c.after(1250, () => cheer(200, 46));
      c.after(2700, () => { if (!c.over) c.win(); }); };
    const worst = () => { const n = {}; for (const s of shots) if (!s.ok) n[s.k] = (n[s.k] || 0) + 1; return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
    const fail = kind => { if (done) return; done = 'fail'; endT = 0; drop(); c.pause(true); BASKET_FAILS++; setState('FAILURE'); SND.lose(); FX.flash2('bad'); FX.kick(9);
      const w = worst(), W1 = { L: '주로 길었습니다', S: '주로 짧았습니다', R: '주로 오른쪽으로 갔습니다', l: '주로 왼쪽으로 갔습니다' }[w] || '던진 공이 없습니다', T1 = { L: '초록 칸에서 조금 일찍 놓으면 짧아집니다', S: '초록 칸까지 힘을 더 모았다가 놓으세요', R: '점선 끝을 휴지통 가운데에 맞추세요', l: '점선 끝을 휴지통 가운데에 맞추세요' }[w] || (goals ? '조준이 맞으면 바로 던져 시간을 아끼세요' : '꾹 눌렀다가 초록 칸에서 놓으면 날아갑니다');
      why = kind === 'time' ? `시간이 다 됐습니다. 골인 ${goals} / ${NEED}\n${T1}.` : `골인 ${goals} / ${NEED} — ${W1}.\n${T1}.`; failTip = T1; failKind = kind; if (heldBall) { /* 손에 든 공은 힘없이 떨어짐(판정 없음) */ const B = { ev: null, o: basketBall(RELEASE, [.5, .4, -.5]), paper: curPaper, judged: true, m: R ? heldBall : null, spin: [.4, .2, .3], w: 5, shot: -1, rim: false, mark: null, land: null, fire: false, log: null, tr: [], bitT: 0, py: RELEASE[1] }; B.ev = ev(B); heldBall = null; balls.push(B); }
      talk(kind === 'time' ? '벌써 시간이…' : !goals ? '다 빗나갔어…' : goals === NEED - 1 ? '한 골 모자라…' : '아쉽다…', 9, 0); markOf('?!', 9); bossSay(kind === 'time' ? '시간 다 됐네!' : '다 주워 담고 가게!', 'angry', 9); FX.papers(466, 60, 12, 200);
      c.after(520, () => { SND.stamp(); FX.kick(7); }); c.after(2900, () => { if (!c.over) c.fail(why); }); };
    let failTip = '', failKind = '';

    /* ---------- 휴지통 옮기기(골인 뒤 · 공이 멈춘 다음) ---------- */
    const startRelocate = () => {
      const np = basketPlace(rnd, basketStage(goals), relax, binId, C, V, [BIN.x, BIN.z]); relocate = { t: 0, from: [BIN.x, BIN.z], to: [np.x, np.z], zone: np.zone, moved: false }; SND.move(); const [x, y, z] = proj([BIN.x, .02, BIN.z]); puff(x, y, 9, 900 / z, 130 / z);
    };
    const finishMove = () => {
      const [ox, oz] = relocate.from, [nx, nz] = relocate.to; BIN = basketBin(binId, nx, nz, relax, C); binPos = { x: nx, z: nz };
      for (const B of balls) { if (B.inBin) { B.o.x += nx - ox; B.o.z += nz - oz; } else if (B.o.st === 'rest') {          // 새 자리와 겹친 바닥 종이공은 옆으로 치움
          const [sd, gx, gz] = basketSd(BIN, B.o.x, B.o.z, 0); if (sd < BIN.T + C.BALL_RADIUS + .1) { const push = BIN.T + C.BALL_RADIUS + .15 - sd; B.o.x += gx * push; B.o.z += gz * push; } } }
      SND.land(); FX.kick(3.5); wave(nx, nz, 1.9, '#fff2d0', .5); const [x, y, z] = proj([nx, .02, nz]); puff(x, y, 12, 1000 / z, 150 / z); binPop = .08;
    };

    /* ---------- 입력: 마우스 · 터치(조준 + 던지기 버튼) · 키보드 ---------- */
    const BTN = [748, 282, 92, 92]; let charging = false, chargeSrc = null, keyAim = false, ptrOnBtn = new Set();
    const lxy = e => { const r = hud.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const inBtn = p => p[0] >= BTN[0] && p[0] <= BTN[0] + BTN[2] && p[1] >= BTN[1] && p[1] <= BTN[1] + BTN[3];
    const setAimFromScreen = p => { if (!C.ENABLE_FREE_AIM) return; const w = basketUnproject(CAM, p[0], p[1], C.BIN_HEIGHT); if (!w) return;
      aimT[0] = clamp(w[0], -C.AIM_X, C.AIM_X); aimT[2] = clamp(w[2], C.AIM_MAX_Z, C.AIM_MIN_Z); };
    const canAim = () => started && !done && !c.over && (state === 'AIM' || state === 'HOLD_PAPER' || state === 'CHARGE_POWER' || state === 'IDLE');
    const canCharge = () => canAim() && !charging && heldBall && !relocate;
    const beginCharge = src => { if (!canCharge()) return; charging = true; chargeSrc = src; holdT = 0; power = 0; wasIdeal = false; setState('CHARGE_POWER'); SND.charge(); FX.ring(RP[0], RP[1], 30, '255,236,170'); };
    const release = () => { if (!charging) return; charging = false; chargeSrc = null; if (done || c.over) return; frozen = { aim: aim.slice(), power }; setState('THROW_RELEASE'); };
    const touchy = e => e.pointerType === 'touch' || e.pointerType === 'pen';
    c.on(hud, 'pointermove', e => { const p = lxy(e); if (ptrOnBtn.has(e.pointerId)) return; if (C.ENABLE_MOUSE || touchy(e)) { setAimFromScreen(p); keyAim = false; } });
    c.on(hud, 'pointerdown', e => { e.preventDefault(); if (!started || done || c.over) return; const p = lxy(e);
      if (touchUI && inBtn(p) && (touchy(e) || C.ENABLE_MOUSE)) { ptrOnBtn.add(e.pointerId); beginCharge('btn'); return; }
      if (touchy(e) && !C.ENABLE_TOUCH) return; setAimFromScreen(p); keyAim = false; beginCharge('ptr'); try { hud.setPointerCapture(e.pointerId); } catch (er) {} });
    const up = e => { const was = ptrOnBtn.delete(e.pointerId); if (charging && (chargeSrc === 'ptr' || (was && chargeSrc === 'btn'))) release(); };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', e => { ptrOnBtn.delete(e.pointerId); if (charging && chargeSrc !== 'key') { charging = false; chargeSrc = null; if (state === 'CHARGE_POWER') setState('AIM'); } });
    c.on(hud, 'contextmenu', e => e.preventDefault());
    const keys = {};
    c.on(window, 'keydown', e => { const k = e.code; if (/^(Arrow|Space|Key[WASD]|Enter)/.test(k)) e.preventDefault(); if (!C.ENABLE_KEYBOARD) return; keys[k] = true;
      if ((k === 'Space' || k === 'Enter') && !e.repeat) beginCharge('key'); });
    c.on(window, 'keyup', e => { keys[e.code] = false; if ((e.code === 'Space' || e.code === 'Enter') && chargeSrc === 'key') release(); });
    const resetInput = () => { for (const k in keys) keys[k] = false; ptrOnBtn.clear(); if (charging) { charging = false; chargeSrc = null; if (state === 'CHARGE_POWER') setState('AIM'); } };
    c.on(window, 'blur', resetInput); c.on(document, 'visibilitychange', () => { if (document.hidden) resetInput(); }); c.cleanup(resetInput);

    /* ---------- 미리 굽는 그림: 판(점수 · 시간 · 게이지) · 어둠과 조명 · 임박 테두리 · 던지기 단추 ---------- */
    const FL = (q, s, x, y, px, col, al) => TX(q, s, x, y, px, col, al), GX0 = 350, GY = 490, GW = 282, GH = 19;
    const glass = (q, x, y, w, hh, r, line) => { RR(q, x + 2, y + 4, w, hh, r, 'rgba(0,0,0,.3)'); RR(q, x, y, w, hh, r, G2(q, y, y + hh, ['rgba(46,40,58,.95)', 'rgba(22,18,30,.94)']), INK, 3); RR(q, x + 3, y + 3, w - 6, hh - 6, r - 3, null, line || 'rgba(242,187,102,.55)', 1.6); q.fillStyle = 'rgba(255,255,255,.16)'; q.beginPath(); q.roundRect(x + 8, y + 5, w - 16, 3, 2); q.fill(); };
    const [panK, pq] = mk(W, 124); { glass(pq, 8, 7, 262, 108, 13); RR(pq, 17, 16, 82, 90, 7, G2(pq, 16, 106, ['#8fc8e8', '#dff0f8']), INK, 2.6); pq.save(); pq.beginPath(); pq.rect(18.5, 17.5, 79, 87); pq.clip(); pq.fillStyle = 'rgba(255,255,255,.35)'; for (const x of [22, 52, 86]) { pq.beginPath(); pq.moveTo(x + 24, 16); pq.lineTo(x + 38, 16); pq.lineTo(x + 2, 106); pq.lineTo(x - 12, 106); pq.fill(); } pq.restore();
      FL(pq, MYNAME, 112, 28, 14, '#ffd36b', 'left'); FL(pq, '골인', 112, 52, 14, '#fbf3e4', 'left'); FL(pq, '남은 종이', 112, 82, 11.5, 'rgba(251,243,228,.75)', 'left'); glass(pq, 640, 7, 204, 56, 12); FL(pq, '남은 시간', 654, 31, 13, '#fbf3e4', 'left'); RR(pq, 654, 47, 176, 7, 3.5, 'rgba(0,0,0,.5)'); }
    const [gaK, gq] = mk(352, 92); { gq.translate(30 - GX0, 40 - GY); glass(gq, GX0 - 16, GY - 34, GW + 32, 78, 13); RR(gq, GX0 - 3, GY - 3, GW + 6, GH + 6, 6, '#0c0a10');
      const zones = [[0, IDEAL[0] - .14, '#6aa6f0', '#2f62b4'], [IDEAL[0] - .14, IDEAL[0], '#7fd8c4', '#2f8a78'], [IDEAL[0], IDEAL[1], '#8dffa0', '#25a848'], [IDEAL[1], IDEAL[1] + .14, '#ffcf72', '#d8841c'], [IDEAL[1] + .14, 1, '#ff8a72', '#c0301e']];
      gq.save(); gq.beginPath(); gq.roundRect(GX0, GY, GW, GH, 4); gq.clip(); for (const [a, b, c1, c2] of zones) { const x0 = GX0 + GW * Math.max(0, a), x1 = GX0 + GW * Math.min(1, b); gq.fillStyle = G2(gq, GY, GY + GH, [c1, c2]); gq.fillRect(x0, GY, x1 - x0, GH); } gq.fillStyle = 'rgba(255,255,255,.34)'; gq.fillRect(GX0, GY + 2, GW, 4); gq.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 1; i < 10; i++) gq.fillRect(GX0 + GW * i / 10 - .6, GY + GH - 6, 1.2, 6); gq.restore(); RR(gq, GX0 + GW * IDEAL[0], GY - 1, GW * (IDEAL[1] - IDEAL[0]), GH + 2, 3, null, '#eafff0', 2);
      FL(gq, '약하게', GX0, GY + GH + 14, 12, '#a9cbff', 'left'); FL(gq, '여기서 놓기', GX0 + GW * (IDEAL[0] + IDEAL[1]) / 2, GY + GH + 14, 12, '#9bffae'); FL(gq, '세게', GX0 + GW, GY + GH + 14, 12, '#ffb09e', 'right'); }
    const soft = (r1, g1, b1, a) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},${a})`); gr.addColorStop(.45, `rgba(${r1},${g1},${b1},${a * .42})`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; };
    const haloOf = (r1, g1, b1) => { const [k, q] = mk(64, 64), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r1},${g1},${b1},0)`); gr.addColorStop(.4, `rgba(${r1},${g1},${b1},.06)`); gr.addColorStop(.52, `rgba(${r1},${g1},${b1},.85)`); gr.addColorStop(.72, `rgba(${r1},${g1},${b1},.3)`); gr.addColorStop(1, `rgba(${r1},${g1},${b1},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; }, haloW = haloOf(255, 232, 170), haloG = haloOf(120, 255, 150), haloR = haloOf(255, 110, 60);
    const warmK = soft(255, 222, 150, .9), fireK = soft(255, 130, 40, .95), coreK = soft(255, 240, 180, 1), dustK = soft(roomId === 'open' ? 236 : 226, roomId === 'open' ? 240 : 212, roomId === 'open' ? 246 : 188, .8), greenK = soft(130, 255, 160, .9);
    const [darkK, dq] = mk(426, 274); { dq.fillStyle = 'rgba(5,6,20,.64)'; dq.fillRect(0, 0, 426, 274); dq.globalCompositeOperation = 'destination-out'; dq.translate(213, 137); dq.scale(82, 60); const gr = dq.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.3, 'rgba(0,0,0,.97)'); gr.addColorStop(.55, 'rgba(0,0,0,.6)'); gr.addColorStop(.8, 'rgba(0,0,0,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dq.fillStyle = gr; dq.fillRect(-1, -1, 2, 2); }
    const [coneK, cq] = mk(260, 380); { for (let i = 0; i < 9; i++) { cq.fillStyle = G2(cq, 0, 380, ['rgba(255,244,206,.17)', 'rgba(255,238,180,.075)', 'rgba(255,232,160,.03)']); cq.beginPath(); cq.moveTo(130 - 8 - i * 1.6, 0); cq.lineTo(130 + 8 + i * 1.6, 0); cq.lineTo(130 + 50 + i * 8, 380); cq.lineTo(130 - 50 - i * 8, 380); cq.fill(); } }
    const [memoK, mq] = mk(178, 116); { mq.fillStyle = 'rgba(0,0,0,.28)'; mq.fillRect(6, 8, 168, 106); mq.fillStyle = G2(mq, 2, 108, ['#fff0a0', '#ffdc6a']); mq.fillRect(2, 2, 168, 106); mq.strokeStyle = '#7a5a14'; mq.lineWidth = 2; mq.strokeRect(2, 2, 168, 106); mq.fillStyle = 'rgba(190,140,20,.4)'; mq.fillRect(3, 3, 166, 11); ['휴지통에 점선 맞추기', '꾹 눌러 힘 모으기', '초록 칸에서 놓기', `${SHOTS}번 중 ${NEED}번 넣으면 성공`].forEach((s, i) => { mq.fillStyle = '#c8402f'; mq.beginPath(); mq.arc(14, 28 + i * 22, 7.5, 0, 7); mq.fill(); FL(mq, String(i + 1), 14, 29 + i * 22, 11, '#fff'); FL(mq, s, 27, 29 + i * 22, 12.5, '#3a2a18', 'left'); }); }
    const btnK = [0, 1].map(on => { const [k, q] = mk(96, 100); q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.arc(48, 52, 44, 0, 7); q.fill(); q.fillStyle = G2(q, 4, 92, on ? ['#ffe9a0', '#f0a030'] : ['#5a4a6e', '#2a2236']); q.beginPath(); q.arc(48, on ? 50 : 47, 43, 0, 7); q.fill(); q.strokeStyle = INK; q.lineWidth = 3.4; q.stroke(); q.strokeStyle = on ? '#fff8dc' : '#f2bb66'; q.lineWidth = 2.4; q.beginPath(); q.arc(48, on ? 50 : 47, 38, 0, 7); q.stroke(); FL(q, '던지기', 48, on ? 45 : 42, 17, on ? '#2a1c0c' : '#fff6e0'); FL(q, '길게 누르기', 48, on ? 64 : 61, 11, on ? '#4a3214' : '#ffd99a'); return k; });
    /* 종이공 아이콘(남은 종이 · 던진 기록) */
    const icoK = (() => { const [k, q] = mk(20, 20); const gr = q.createRadialGradient(8, 7, 1, 10, 10, 9); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#cfc6b6'); q.fillStyle = gr; q.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = i % 2 ? 7.2 : 8.4; q.lineTo(10 + Math.cos(a) * r, 10 + Math.sin(a) * r); } q.closePath(); q.fill(); q.strokeStyle = INK; q.lineWidth = 1.7; q.stroke(); q.strokeStyle = 'rgba(110,100,90,.75)'; q.lineWidth = 1.1; q.beginPath(); q.moveTo(5, 9); q.lineTo(10, 7); q.lineTo(13, 11); q.lineTo(9, 14); q.moveTo(10, 7); q.lineTo(14, 5); q.stroke(); return k; })();

    /* ---------- 입자: 먼지 · 종이 부스러기 · 바람줄 ---------- */
    const pufs = [], bits = [], lines = [];
    function puff(x, y, n, sp, r) { for (let i = 0; i < n && pufs.length < 70; i++) { const s = i & 1 ? 1 : -1; pufs.push({ x: x + s * Math.random() * r, y: y + (Math.random() - .5) * 6, vx: s * sp * (.3 + Math.random()), vy: -6 - Math.random() * 14, r: r * (.7 + Math.random() * .7), t: 0, L: .4 + Math.random() * .35 }); } }
    function scrap(x, y, n, B, sp) { const P = BASKET_PAPERS[B.paper]; for (let i = 0; i < n && bits.length < 90; i++) { const a = Math.random() * 6.283, v = sp * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, r: Math.random() * 6, vr: (Math.random() - .5) * 14, t: 0, L: .5 + Math.random() * .5, s: 2 + Math.random() * 2.6, c: B.fire ? ['#ffb04a', '#ff7a2a', '#ffe9a0'][i % 3] : i % 4 ? P.base : P.ink }); } }
    function streaks(x, y, B) { for (let i = 0; i < 9; i++) { const a = -2.6 + Math.random() * 1.9 + (i % 3) * .5; lines.push({ x, y, a, t: 0, L: .24 + Math.random() * .1, r: 26 + Math.random() * 12, l: 26 + Math.random() * 30, c: B.fire ? '255,170,80' : '255,252,236' }); } }
    const partFx = dt => {
      for (let i = pufs.length - 1; i >= 0; i--) { const p = pufs[i]; p.t += dt; if (p.t > p.L) { pufs.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.6 * dt; const k = p.t / p.L, r = p.r * (1 + k * 1.5); g.globalAlpha = .75 * (1 - k); g.drawImage(dustK, p.x - r, p.y - r * .65, r * 2, r * 1.3); } g.globalAlpha = 1;
      for (let i = bits.length - 1; i >= 0; i--) { const p = bits[i]; p.t += dt; if (p.t > p.L) { bits.splice(i, 1); continue; } p.vx *= 1 - 2 * dt; p.vy += (p.vy < 70 ? 240 : -100) * dt; p.x += (p.vx + Math.sin(p.t * 9 + p.r) * 18) * dt; p.y += p.vy * dt; const a = p.r + p.vr * p.t, s = p.s, co = Math.cos(a) * s, si = Math.sin(a) * s, f = .35 + .65 * Math.abs(Math.cos(p.t * 8 + p.r)); g.globalAlpha = Math.min(1, (p.L - p.t) * 4); g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x - co - si * f, p.y - si + co * f); g.lineTo(p.x + co - si * f, p.y + si + co * f); g.lineTo(p.x + co + si * f, p.y + si - co * f); g.lineTo(p.x - co + si * f, p.y - si - co * f); g.fill(); } g.globalAlpha = 1;
      g.lineCap = 'round'; for (let i = lines.length - 1; i >= 0; i--) { const p = lines[i]; p.t += dt; if (p.t > p.L) { lines.splice(i, 1); continue; } const k = p.t / p.L, r0 = p.r + k * 46, l = p.l * (1 - k); g.strokeStyle = `rgba(${p.c},${(1 - k).toFixed(2)})`; g.lineWidth = 3 * (1 - k) + .6; g.beginPath(); g.moveTo(p.x + Math.cos(p.a) * r0, p.y + Math.sin(p.a) * r0); g.lineTo(p.x + Math.cos(p.a) * (r0 + l), p.y + Math.sin(p.a) * (r0 + l)); g.stroke(); } };
    const glow = (k, x, y, r, a, ry) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(k, x - r, y - (ry || r), r * 2, (ry || r) * 2); g.globalAlpha = 1; };

    /* ---------- 방마다 다른 공기(창밖 · 등 · 먼지) ---------- */
    const AIR = { dusk: { win: [[233, 30, 106, 118], [389, 30, 112, 118], [551, 30, 104, 118]], lamp: [[362, 60], [521, 60]] }, open: { win: [[174, 4, 162, 186], [358, 26, 168, 196], [550, 4, 172, 186]], lamp: [[180, 29], [262, 51], [614, 51], [678, 27]] }, night: { win: [[230, 40, 108, 108], [388, 40, 108, 108], [550, 40, 106, 108]], lamp: [[362, 60], [523, 60]] }, meeting: { win: [[352, 50, 184, 94]], lamp: [[253, 58], [637, 55]] }, winter: { win: [[234, 32, 102, 116], [392, 32, 104, 116], [550, 32, 106, 116]], lamp: [[362, 60], [522, 60]] } }[roomId];
    const rayK = roomId === 'dusk' || roomId === 'open' ? (() => { const [k, q] = mk(W, 330); for (const [x, y, w] of AIR.win) for (let i = 0; i < 3; i++) { q.fillStyle = G2(q, y, 330, roomId === 'dusk' ? ['rgba(255,196,110,.3)', 'rgba(255,190,110,0)'] : ['rgba(255,255,255,.26)', 'rgba(235,246,255,0)']); q.beginPath(); q.moveTo(x + 4 + i * w * .33, y); q.lineTo(x + 26 + i * w * .33, y); q.lineTo(x + 110 + i * w * .42, 330); q.lineTo(x + 52 + i * w * .42, 330); q.fill(); } return k; })() : null; /* 햇살은 배경 그림에 한 번만 얹음(매 프레임 다시 그리지 않음) */
    const birds = [0, 1, 2].map(i => ({ x: -40 - i * 22, y: 62 + i * 9, ph: i })); let starT = 3, star = null;
    const motes = (col, n, x0, x1, y0, y1, v, s) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const p = FX.amb[i % 26], hh = y1 - y0, x = x0 + ((p.x * 7.3 + i * .137) % 1) * (x1 - x0) + Math.sin(t * .8 + p.ph + i) * 10, y = y0 + (((p.y * 5.1 + i * .091) * hh + t * p.v * v) % hh + hh) % hh, z = s * (.6 + (i % 3) * .3); g.rect(x, y, z, z); } g.fill(); };
    const inWin = fn => { g.save(); g.beginPath(); for (const w of AIR.win) g.rect(...w); g.clip(); fn(); g.restore(); };
    const air = dt => {
      AIR.lamp.forEach(([x, y], i) => glow(warmK, x, y, 38, (roomId === 'open' ? .4 : .62) + .1 * Math.sin(t * 2.2 + i * 2) - (roomId === 'night' && i && (t % 6.1) < .4 ? .5 * Math.abs(Math.sin(t * 38)) : 0)));
      if (roomId === 'dusk' || roomId === 'open') {
        inWin(() => { g.strokeStyle = roomId === 'dusk' ? 'rgba(60,30,60,.8)' : 'rgba(50,70,96,.8)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (const b of birds) { b.x += (30 + b.ph * 3) * dt; if (b.x > W + 60) { b.x = 120 - b.ph * 24; b.y = 52 + b.ph * 9 + Math.random() * 18; } const f = Math.sin(t * 9 + b.ph) * 3.4; g.moveTo(b.x - 7, b.y - f); g.quadraticCurveTo(b.x - 3, b.y - 2, b.x, b.y); g.quadraticCurveTo(b.x + 3, b.y - 2, b.x + 7, b.y - f); } g.stroke(); if (roomId === 'open') { const sx = (t * 150) % 1500 - 200; g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 46, 0); g.lineTo(sx - 40, 232); g.lineTo(sx - 86, 232); g.fill(); } });
        motes(roomId === 'dusk' ? 'rgba(255,226,160,.75)' : 'rgba(255,255,255,.8)', 30, 210, 720, 170, 540, -.7, 2.3); }
      else if (roomId === 'night') { inWin(() => { g.fillStyle = '#ffe9a8'; for (let i = 0; i < 20; i++) { const p = FX.amb[i % 26]; if (Math.sin(t * (.5 + p.ph * .12) + p.ph * 9) < .35) continue; const w = AIR.win[i % 3]; g.fillRect(w[0] + 6 + p.x * (w[2] - 14), w[1] + w[3] - 8 - p.y * 44, 2.4, 3.2); } g.fillStyle = '#fff'; for (let i = 0; i < 18; i++) { const p = FX.amb[i], w = AIR.win[i % 3]; g.globalAlpha = Math.max(0, .35 + .5 * Math.sin(t * 2 + p.ph * 3)); g.fillRect(w[0] + p.y * w[2], w[1] + 14 + p.x * 34, 1.8, 1.8); } g.globalAlpha = 1; starT -= dt; if (starT <= 0) { starT = 4 + Math.random() * 4; star = { x: 260 + Math.random() * 320, y: 48, t: 0 }; } if (star) { star.t += dt; const k = star.t / .7; if (k > 1) star = null; else { g.strokeStyle = `rgba(255,255,255,${(1 - k).toFixed(2)})`; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(star.x + k * 90, star.y + k * 40); g.lineTo(star.x + k * 90 - 26, star.y + k * 40 - 11); g.stroke(); } } });
        for (const [x, y] of [[66, 172], [766, 172]]) glow(warmK, x, y, 62, .42 + .05 * Math.sin(t * 3 + x), 40); g.fillStyle = '#ffe9b8'; for (let i = 0; i < 4; i++) { const L = AIR.lamp[i % 2], a = t * (2.6 + i * .5) + i * 2; g.fillRect(L[0] + Math.cos(a) * (15 + i * 3), L[1] + Math.sin(a * 1.3) * 12, 2.4, 2); } motes('rgba(255,226,170,.42)', 22, 120, 740, 180, 540, .5, 2); }
      else if (roomId === 'meeting') { inWin(() => { for (let i = 0; i < 6; i++) { const y0 = 138, hh = [18, 30, 24, 40, 53, 60][i] * (.5 + .5 * Math.abs(Math.sin(t * 1.4 + i))); g.fillStyle = i === 5 ? 'rgba(255,140,110,.5)' : 'rgba(170,230,255,.5)'; g.fillRect(369 + i * 16, y0 - hh * .9, 10, hh * .9); } const sx = (t * 90) % 420 + 300; g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.moveTo(sx, 48); g.lineTo(sx + 26, 48); g.lineTo(sx - 6, 146); g.lineTo(sx - 32, 146); g.fill(); }); g.globalAlpha = .5 + .12 * Math.sin(t * 5); g.fillStyle = 'rgba(200,230,255,.16)'; g.beginPath(); g.moveTo(430, 2); g.lineTo(442, 2); g.lineTo(540, 146); g.lineTo(350, 146); g.fill(); g.globalAlpha = 1; motes('rgba(235,246,255,.75)', 26, 340, 550, 10, 240, 1, 2.1); motes('rgba(255,244,224,.4)', 18, 200, 740, 230, 540, -.5, 2); }
      else { inWin(() => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 54; i++) { const p = FX.amb[i % 26], w = AIR.win[i % 3], z = 2 + (i % 3) * .8; g.rect(w[0] + ((p.x * 3.7 + i * .21) % 1) * w[2] + Math.sin(t * 1.4 + p.ph + i) * 7, w[1] + ((p.y + i * .17) * w[3] + t * (22 + (i % 5) * 6)) % (w[3] + 6) - 4, z, z); } g.fill(); });
        const cols = ['#ff7a5a', '#ffe07a', '#7affa0', '#8ad0ff']; for (const w of AIR.win) for (let i = 0; i < 9; i++) { const on = Math.sin(t * 3 + i * 1.7 + w[0]) > 0; glow(warmK, w[0] + i * w[2] / 8, 27 + Math.sin(i * 1.4) * 2, 8, on ? .8 : .2); g.fillStyle = on ? cols[i % 4] : '#8a7a6a'; g.fillRect(w[0] + i * w[2] / 8 - 1.8, 25 + Math.sin(i * 1.4) * 2, 3.6, 3.6); } glow(fireK, 680, 238, 40, .32 + .12 * Math.sin(t * 5) + .06 * Math.sin(t * 13), 24); motes('rgba(255,244,214,.55)', 24, 200, 740, 180, 540, -.6, 2.1); } };

    /* 2.5D 대체 그림(WebGL 없음): 같은 카메라 투영으로 휴지통 · 종이공 */
    const drawBall2D = B => { const p = proj([B.o.x, B.o.y, B.o.z]); ball2D(p[0], p[1], C.BALL_RADIUS / p[2] / CAM.th * H / 2, B.paper); };
    const ball2D = (x, y, r, id) => { const gr = g.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, BASKET_PAPERS[id].base); gr.addColorStop(1, 'rgba(90,80,70,.9)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    const draw2D = () => {
      const b = BIN, n = 40, D = BASKET_BINS[b.id], ring = (y, off) => { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; let x, z;
        if (b.shape === 'round') { const r = b.R * sAt(b, y) + off; x = Math.cos(a) * r; z = Math.sin(a) * r; } else { const s = sAt(b, y), c2 = Math.cos(a), s2 = Math.sin(a), k = 1 / Math.max(Math.abs(c2) / (b.hx * s + off), Math.abs(s2) / (b.hz * s + off)); x = c2 * k; z = s2 * k; }
        pts.push(proj([b.x + x, y, b.z + z])); } return pts; };
      const top = ring(b.H, b.T), bot = ring(0, b.T), poly = (pts, fill, stroke, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); } };
      const sh = proj([b.x, 0, b.z]); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(sh[0], sh[1] + 2, (bot[0][0] - bot[n / 2][0]) * .62, 9, 0, 0, 7); g.fill();
      const xs = top.map(p => p[0]), Lx = Math.min(...xs), Rx = Math.max(...xs), bl = bot.map(p => p[0]), bL = Math.min(...bl), bR = Math.max(...bl), yT = top.reduce((a, p) => a + p[1], 0) / top.length, yB = bot.reduce((a, p) => a + p[1], 0) / bot.length;
      poly(top, '#1d1a1a'); for (const B of balls) if (B.inBin) drawBall2D(B);
      g.beginPath(); g.moveTo(Lx, yT); g.lineTo(Rx, yT); g.lineTo(bR, yB); g.lineTo(bL, yB); g.closePath(); g.fillStyle = D.col; g.globalAlpha = D.kind === 'mesh' ? .55 : 1; g.fill(); g.globalAlpha = 1;
      poly(top, null, '#2b2e35', 3.4); poly(top, null, 'rgba(255,255,255,.3)', 1.2);
      const ap = proj(aim); if (heldBall && !done) { g.strokeStyle = '#F2BB66'; g.lineWidth = 3; g.beginPath(); g.ellipse(ap[0], ap[1], 16, 6, 0, 0, 7); g.stroke(); }
    };

    /* ---------- 그리기 ---------- */
    let pv = null, spot = 0, sx = 0, sy = 0, sheetT = 0;
    const sayBox = (s, x, y, a) => { FX.F(g, 13); const w = Math.ceil(g.measureText(s).width) + 22, x0 = Math.round(x - 9 - w); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(x0 + 2, y - 12, w, 30, 9); g.fill(); RR(g, x0, y - 15, w, 30, 9, '#fffdf6', '#1d1b22', 2.4); g.beginPath(); g.moveTo(x0 + w - 1, y - 6); g.lineTo(x, y + 2); g.lineTo(x0 + w - 1, y + 7); g.fillStyle = '#fffdf6'; g.fill(); g.stroke(); g.fillRect(x0 + w - 4, y - 5, 4, 11); TX(g, s, x0 + w / 2, y + 1, 13, '#1d1b22'); g.globalAlpha = 1; };
    /* 공 뒤 꼬리: 빛 띠(불꽃 공은 불길) */
    const trail = (B, dt) => { const T1 = B.tr; if (!B.inBin && B.o.st === 'fly' && !B.land && !B.o.entered) { const p = proj([B.o.x, B.o.y, B.o.z]); T1.push([p[0], p[1], C.BALL_RADIUS / p[2] / CAM.th * H / 2]); if (T1.length > 22) T1.shift(); B.bitT -= dt; if (B.bitT <= 0) { B.bitT = .045; scrap(p[0], p[1], B.fire ? 2 : 1, B, 46); } } else if (T1.length) T1.shift();
      const n = T1.length; if (n < 2) return; g.lineCap = 'round'; g.lineJoin = 'round';
      if (B.fire) { for (let i = 0; i < n; i++) { const [x, y, r] = T1[i], k = (i + 1) / n, z = r * (.7 + 1.5 * k), w = Math.sin(t * 40 + i * 2) * 2; glow(fireK, x + w, y - (1 - k) * 8, z * 1.5, .75 * k); } for (let i = Math.floor(n * .4); i < n; i++) { const [x, y, r] = T1[i], k = (i + 1) / n; glow(coreK, x, y, r * (.4 + .9 * k), .7 * k); } if (!B.judged && B.o.st === 'fly') { const [x, y, r] = T1[n - 1]; g.drawImage(icoK, x - r * 1.15, y - r * 1.15, r * 2.3, r * 2.3); } if (!B.judged && B.o.st === 'fly' && Math.random() < dt * 50) { const p = T1[n - 1]; FX.burst2(p[0], p[1], 1, '#ffc060', 70); } return; }
      for (const pass of [0, 1]) for (let i = 1; i < n; i++) { const a = T1[i - 1], b = T1[i], k = i / n; g.strokeStyle = pass ? `rgba(255,255,255,${(.75 * k).toFixed(2)})` : `rgba(255,224,130,${(.55 * k).toFixed(2)})`; g.lineWidth = Math.max(3, b[2]) * (pass ? .6 : 2) * k; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } if (B.o.st === 'fly' && !B.judged) { const p = T1[n - 1]; glow(haloW, p[0], p[1], p[2] * 2.3, .7); } };
    const ZC = p => p < IDEAL[0] - .14 ? '#7ab4ff' : p < IDEAL[0] ? '#7fe0cc' : p <= IDEAL[1] ? '#7dff96' : p <= IDEAL[1] + .14 ? '#ffc860' : '#ff7a60';
    /* 힘 모으기: 공 둘레 바람과 힘 고리 */
    const windFx = () => { const [x, y] = heldPx(), p = power, col = ZC(p), good = p >= IDEAL[0] && p <= IDEAL[1]; glow(good ? haloG : p > IDEAL[1] ? haloR : haloW, x, y, BR * (2.1 + .16 * Math.sin(t * 20)), .7 + p * .3); g.lineCap = 'round';
      for (const pass of [0, 1]) { g.strokeStyle = pass ? 'rgba(255,255,255,.85)' : 'rgba(255,240,200,.4)'; g.lineWidth = pass ? 1.5 : 2.8; g.beginPath(); const n = 5 + Math.round(p * 8); for (let i = pass; i < n; i += 2) { const u = (t * (1.5 + p * 1.6) + i * .381) % 1, r = BR + 6 + (1 - u) * (30 + p * 34), a = i * 2.4 + t * 1.2 + u * 1.7, L = .3 + p * .45; g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r * .9); g.arc(x, y, r, a, a + L); } g.stroke(); }
      g.strokeStyle = 'rgba(20,16,24,.6)'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, BR + 9, 0, 7); g.stroke(); g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.arc(x, y, BR + 9, -1.571, -1.571 + p * 6.283); g.stroke(); if (good) { g.strokeStyle = 'rgba(200,255,210,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, BR + 15 + Math.sin(t * 22) * 2, 0, 7); g.stroke(); } };
    const dots = () => { const pts = pv.pts, lock = pv.clean, m = Math.floor(t * 26) % 24; for (let i = 8; i < pts.length; i += 4) { const p = proj(pts[i]); if (p[2] < .5) continue; const hot = ((i / 4 - m) % 24 + 24) % 24 < 2, r = clamp(30 / p[2], 1.7, 4.6) * (hot ? 1.45 : 1); g.globalAlpha = (1 - .45 * i / pts.length) * (hot ? 1 : .92); g.fillStyle = hot ? '#fffef0' : lock ? '#8affa0' : charging ? '#ffe08a' : '#F2BB66'; g.strokeStyle = 'rgba(40,24,10,.7)'; g.lineWidth = 1.3; g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1;
      if (C.ENABLE_LANDING_MARKER) { const e = pv.end, y = Math.max(.01, e[1] < .35 ? .01 : e[1]), s = .24 + .05 * Math.sin(t * 7); for (const pass of [0, 1]) { g.strokeStyle = pass ? (lock ? '#b8ffc8' : 'rgba(255,248,220,.98)') : 'rgba(40,24,10,.6)'; g.lineWidth = pass ? 2.4 : 5; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, p = proj([e[0] + Math.cos(a) * s, y, e[2] + Math.sin(a) * s]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); } } };
    const panel = () => { g.drawImage(panK, 0, 0, W, 124); g.save(); g.beginPath(); g.rect(18.5, 17.5, 79, 87); g.clip(); FX.person(me.sid, 58, 214, 0, 392); g.restore();
      OT(g, `${goals} / ${NEED}`, 218, 50, 25 + Math.round(6 * Math.max(0, 1 - binPop * 2.4) * (shots.length && shots[shots.length - 1].ok ? 1 : 0)), goals >= NEED ? '#8affa0' : '#ffd36b', 4);
      for (let i = 0; i < SHOTS; i++) { const x = 122 + i * 24, y = 100, s = shots[i], last1 = !s && i === SHOTS - 1 && shotNo === SHOTS - 1 && !done; g.globalAlpha = s ? .32 : i < shotNo ? .5 : 1; const k = last1 ? 1 + .14 * Math.sin(t * 8) : 1; g.drawImage(icoK, x - 9 * k, y - 9 * k, 18 * k, 18 * k); g.globalAlpha = 1; if (s) { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, cc] of [[6, INK], [3, s.ok ? '#7dff96' : '#ff7a66']]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); if (s.ok) { g.moveTo(x - 6, y); g.lineTo(x - 1.5, y + 5); g.lineTo(x + 7, y - 5); } else { g.moveTo(x - 5, y - 5); g.lineTo(x + 5, y + 5); g.moveTo(x + 5, y - 5); g.lineTo(x - 5, y + 5); } g.stroke(); } } }
      TX(g, `${shotsLeft}개`, 178, 82, 13, shotsLeft === 1 ? '#ff9a8a' : '#fbf3e4', 'left');
      const sec = failKind === 'time' ? 0 : Math.max(0, (c.limit - c.elapsed()) / 1000), low = sec < 10 && !done, k = clamp(sec * 1000 / c.limit, 0, 1); TX(g, `${sec.toFixed(1)}초`, 830, 30, low ? 25 + Math.round(Math.abs(Math.sin(t * 6)) * 3) : 25, low ? '#ff8a7a' : '#fbf3e4', 'right'); g.fillStyle = low ? '#ff6a54' : '#ffd36b'; if (k > 0) { g.beginPath(); g.roundRect(655, 48, Math.max(5, 174 * k), 5, 2.5); g.fill(); } };
    const gauge = () => { g.drawImage(gaK, GX0 - 30, GY - 40, 352, 92); const rel = state === 'THROW_RELEASE' || state === 'THROW_FOLLOW_THROUGH' || state === 'WATCH_BALL';
      const s = done ? (done === 'win' ? '골인 성공!' : '던지기 끝') : charging ? (power > IDEAL[1] ? (holdT / C.POWER_CHARGE_DURATION % 2 < 1 ? '너무 셉니다 · 돌아올 때 놓으세요' : '돌아오는 중 · 초록 칸에서 놓기') : power >= IDEAL[0] ? '지금 놓으세요!' : '초록 칸에서 놓으세요!') : rel ? '던졌습니다!' : relocate ? '휴지통 자리 옮기는 중' : react ? (react.kind === 'goal' ? '골인!' : '빗나갔습니다') : heldBall ? (pv && pv.clean ? '조준 완료 · 꾹 눌러 힘 모으기' : '휴지통에 점선을 맞추세요') : '새 종이공 준비 중';
      TX(g, s, GX0, GY - 16, 13, charging ? ZC(power) : pv && pv.clean ? '#9bffae' : '#fbf3e4', 'left');
      const pw = charging ? power : rel && frozen ? frozen.power : null; if (pw === null) return; const mx = GX0 + GW * pw, good = pw >= IDEAL[0] && pw <= IDEAL[1]; if (good) { g.globalAlpha = .45 + .3 * Math.sin(t * 24); g.fillStyle = '#fff'; g.fillRect(GX0 + GW * IDEAL[0], GY, GW * (IDEAL[1] - IDEAL[0]), GH); g.globalAlpha = 1; }
      glow(good ? greenK : warmK, mx, GY + GH / 2, 24, .7); g.beginPath(); g.moveTo(mx, GY + 1); g.lineTo(mx - 8, GY - 10); g.lineTo(mx + 8, GY - 10); g.closePath(); g.fillStyle = ZC(pw); g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); RR(g, mx - 2.4, GY - 1, 4.8, GH + 2, 2, '#fff', INK, 1.6); TX(g, `${Math.round(pw * 100)}%`, GX0 + GW, GY - 16, 14, ZC(pw), 'right'); };
    const missTag = dt => { if (done === 'fail' && endT > .4) missFx = null; if (!missFx) return; const F1 = missFx; F1.t += dt; if (F1.t > 1.5) { missFx = null; return; } const k = Math.min(1, F1.t / .13), a = Math.min(1, (1.5 - F1.t) / .25), x = clamp(F1.x, 420, 600), y = Math.max(176, F1.y - 46), m = F1.m, near = F1.title === BASKET_TEXT.miss[0]; g.globalAlpha = a; OT(g, F1.title, x, y - 24 - (1 - k) * 14, Math.round(30 * (1.35 - .35 * k)), near ? '#ffd36b' : '#ff9a8a', 6);
      const s = m.rim ? `테두리 맞고 튕김 · ${m.tag}` : `${m.tag} · ${m.cm}cm`; FX.F(g, 15); const w = g.measureText(s).width + 48; RR(g, x - w / 2, y - 3, w, 27, 9, 'rgba(26,20,32,.93)', near ? '#ffd36b' : '#ff9a8a', 2.2); TX(g, s, x + 13, y + 11.5, 15, '#fff6e4'); g.save(); g.translate(x - w / 2 + 18, y + 10.5); g.rotate({ L: -1.571, S: 1.571, R: 0, l: 3.1416 }[m.k]); const b = Math.sin(t * 12) * 1.6; g.beginPath(); g.moveTo(9 + b, 0); g.lineTo(1 + b, -7); g.lineTo(1 + b, -2.6); g.lineTo(-8 + b, -2.6); g.lineTo(-8 + b, 2.6); g.lineTo(1 + b, 2.6); g.lineTo(1 + b, 7); g.closePath(); g.fillStyle = '#ff8a72'; g.fill(); g.restore(); g.globalAlpha = 1; };
    /* 떨어진 자리 표시: 바닥 X와 휴지통까지 점선 */
    const landMark = dt => { if (L3) L3.xm.visible = !!landFx; if (!landFx) return; const L = landFx; L.t += dt; if (L.t > 1.4) { landFx = null; return; } const a = Math.min(1, (1.4 - L.t) / .3); if (L3) { L3.xm.position.set(L.x, .012, L.z); L3.xm.scale.setScalar(1 + .8 * Math.max(0, 1 - L.t / .12)); L3.xm.material.opacity = a; return; } const P = (dx, dz) => proj([L.x + dx, .02, L.z + dz]), s = .3; g.globalAlpha = a; g.lineCap = 'round'; for (const [w, cc] of [[7, 'rgba(30,8,8,.7)'], [3.4, '#ff6a56']]) { g.strokeStyle = cc; g.lineWidth = w; g.beginPath(); let p = P(-s, -s); g.moveTo(p[0], p[1]); p = P(s, s); g.lineTo(p[0], p[1]); p = P(s, -s); g.moveTo(p[0], p[1]); p = P(-s, s); g.lineTo(p[0], p[1]); g.stroke(); } g.globalAlpha = 1; };
    /* 실패 기록판: 던진 공마다 결과 · 다음에 할 일 */
    const report = () => { const k = clamp((endT - .75) / .25, 0, 1); if (k <= 0) return; const w = 408, x = 562 - w / 2, y = Math.round(222 + (1 - k) * 22); g.globalAlpha = k; RR(g, x + 3, y + 5, w, 132, 13, 'rgba(0,0,0,.4)'); RR(g, x, y, w, 132, 13, '#fffaf0', '#1d1b22', 3); g.fillStyle = '#c8402f'; g.beginPath(); g.roundRect(x + 1.5, y + 1.5, w - 3, 27, [11, 11, 0, 0]); g.fill(); TX(g, `${failKind === 'time' ? '시간 끝' : '던진 기록'} · 골인 ${goals} / ${NEED}`, 562, y + 16, 14, '#fff');
      const n = SHOTS, cw = (w - 20) / n; for (let i = 0; i < n; i++) { const cx = x + 10 + cw * (i + .5), s = shots[i], on = endT > .85 + i * .09; RR(g, cx - cw / 2 + 3, y + 36, cw - 6, 56, 7, s && on ? (s.ok ? '#d9f7dd' : '#fbe0da') : '#eee6d8', s && on ? (s.ok ? '#2f9a4a' : '#c8402f') : '#b8ac98', 1.8); if (!s) { TX(g, '–', cx, y + 64, 16, '#9a8e7c'); continue; } if (!on) continue; g.drawImage(icoK, cx - 10, y + 41, 20, 20); TX(g, s.ok ? s.tag : s.rim ? '튕김' : s.tag, cx, y + 71, 12.5, s.ok ? '#1f7a38' : '#a82c1e'); if (!s.ok) TX(g, s.rim ? s.tag : `${s.cm}cm`, cx, y + 84, 11, '#7a4a40'); else TX(g, '성공', cx, y + 84, 11, '#3f7a50'); }
      TX(g, failTip, 562, y + 112, FX.F(g, 13.5) || g.measureText(failTip).width > w - 24 ? 12 : 13.5, '#3a2a18'); g.globalAlpha = 1; };

    const drawHUD = dt => {
      air(dt);
      if (!R) { draw2D(); for (const B of balls) if (!B.inBin) drawBall2D(B); if (heldBall) { const p = heldPx(); ball2D(p[0], p[1], BR, curPaper); } }
      /* 마지막 공: 어두워지고 휴지통에 조명 */
      const want = !done && started && ((shotsLeft === 1 && heldBall) || (shotsLeft === 0 && (state === 'THROW_FOLLOW_THROUGH' || state === 'WATCH_BALL'))) ? 1 : 0; spot += (want - spot) * Math.min(1, dt * 5); const bp = proj([BIN.x, .7, BIN.z]); if (spot < .02) { sx = bp[0]; sy = bp[1]; } sx += (bp[0] - sx) * Math.min(1, dt * 8); sy += (bp[1] - sy) * Math.min(1, dt * 8);
      if (spot > .02) { g.globalAlpha = spot; g.drawImage(darkK, sx - W, sy - H, W * 2, H * 2); g.globalAlpha = spot * (.62 + .08 * Math.sin(t * 3)); g.drawImage(coneK, sx - 130, sy + 34 - 380, 260, 380); g.globalAlpha = 1; if (want && heldBall && gate('beat', 900)) SND.beat(); }
      if (done === 'fail') { g.fillStyle = `rgba(12,14,38,${(.42 * Math.min(1, endT * 2.4)).toFixed(3)})`; g.fillRect(-10, -10, W + 20, H + 20); }
      if (done === 'win') { glow(warmK, 466, 250, 420, .4 * Math.min(1, endT * 3), 300); FX.rays(sx, sy, '255,224,130', .1 * Math.min(1, endT * 3)); }
      /* 골인 순간: 휴지통에서 솟는 빛의 번짐 */ if (beam < .7 && done !== 'win') { const q = proj([BIN.x, BIN.H, BIN.z]), k = 1 - beam / .7; glow(streak > 1 ? fireK : warmK, q[0], q[1] - 20, 120, .75 * k * k, 150); }
      gauge(); landMark(dt);
      if (pv && C.ENABLE_TRAJECTORY_PREVIEW && heldT > .3) dots();
      for (const B of balls) if (B.tr.length || !B.judged) trail(B, dt);
      partFx(dt);
      /* 직원(원본 그림 그대로) */ if (spot > .02) glow(warmK, PX0, PFOOT - 96, 130, .3 * spot, 150); const hopY = Math.round(me.j); g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(PX0, PFOOT - 2, Math.max(20, 42 - hopY * .4), 7, 0, 0, 7); g.fill(); FX.person(me.sid, PX0, PFOOT, hopY, SHP);
      if (heldBall) { const [hx, hy] = heldPx(); if (heldT < .34) { glow(warmK, hx, hy, 30, .7); g.strokeStyle = 'rgba(255,240,190,.5)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(HANDP[0], HANDP[1]); g.quadraticCurveTo(HANDP[0] + 4, hy + 20, hx, hy + 14); g.stroke(); } if (streak > 0) { glow(haloR, hx, hy, BR * (2.2 + .14 * Math.sin(t * 17)), .95); for (let i = 0; i < 12; i++) { const u = (t * 2 + i * .387) % 1, a = i * .5236, w = Math.sin(t * 9 + i * 2) * 3 * u; glow(i % 3 ? fireK : coreK, hx + Math.cos(a) * BR * (1.12 - u * .5) + w, hy + Math.sin(a) * BR * .85 - 4 - u * 34, BR * (1.05 - u * .6), .95 * (1 - u)); } } if (state === 'CHARGE_POWER') windFx(); else if (heldT > .34 && !done) { if (!streak) glow(haloW, hx, hy, BR * (2.05 + .1 * Math.sin(t * 4)), .62); g.strokeStyle = 'rgba(255,248,220,.5)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.094; g.moveTo(hx + Math.cos(a) * (BR + 7), hy + Math.sin(a) * (BR + 7)); g.arc(hx, hy, BR + 7, a, a + 1.1); } g.stroke(); } }
      bossUp += ((done ? 7 : 0) - bossUp) * Math.min(1, dt * 7); const fly = balls.length && !balls[balls.length - 1].judged; FX.bossBehind(bFaceT > 0 ? bFace : FX.isHurry() ? 'angry' : fly ? 'sus' : charging ? 'sus' : 'idle', BX0, BY0, Math.round(bossUp)); FX.partition(g, BX0, BY0);
      panel();
      /* 안내 쪽지(첫 투척 뒤 접힘): 조준하는 자리와 겹치지 않는 왼쪽 */
      const fold = foldT ? clamp((t - foldT) / .3, 0, 1) : 0; if (fold < 1) { const s = 1 - fold; g.globalAlpha = s; g.drawImage(memoK, 12, 124 - fold * 16, 178, 116); g.globalAlpha = 1; }
      if (touchUI && !done) g.drawImage(btnK[charging && chargeSrc === 'btn' ? 1 : 0], BTN[0] - 2, BTN[1] - 2, 96, 100);
      FX.sheetFx(dt); FX.drawFx(dt); missTag(dt);
      if (done === 'win') FX.stamp(shots.every(s => s.ok) ? '백발백중!' : '골인 성공!', true, 466, 140, endT - .8);
      if (done === 'fail') { FX.stamp(failKind === 'time' ? '시간 초과!' : '골인 실패!', false, 562, 158, endT - .5); report(); }
      if (me.markT > 0) OT(g, me.mark, PX0 - 58, PFOOT - 196 - hopY, 23, /[?!]/.test(me.mark) ? '#ff9a8a' : '#ffd36b', 5);
      if (me.sayT > 0) sayBox(me.say, PX0 - 52, PFOOT - 156, Math.min(1, me.sayT * 5)); if (bSayT > 0) sayBox(bSay, BX0 + 22, 424, Math.min(1, bSayT * 5));
      if (!started) { const u = clamp(stT / C.CRUMPLE_TIME, 0, 1); OT(g, '서류를 구기는 중' + '.'.repeat(1 + Math.floor(u * 2.9)), 466, 150, 20, '#fff6e0', 5); }
      g.textAlign = 'left';
    };

    /* ---------- 매 프레임 ---------- */
    let flutterT = 0, tfWas = '', timeSaid = false; const VA = R ? new T.Vector3() : null, colA = R ? new T.Color(0xF2BB66) : null, colB = R ? new T.Color(0x6affa0) : null;
    c.frame(dt0 => {
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; stT += dt; heldT += dt; if (done) endT += dt; bSayT = Math.max(0, bSayT - dt); bFaceT -= dt; binPop += dt; beam += dt;
      FX.beginFrame(dt, !!done, 8); FX.clean(); FX.actorStep(me, dt);
      /* 조준: 키보드 이동 · 부드러운 따라가기 */
      if (canAim() && C.ENABLE_KEYBOARD) { const ax = ((keys.ArrowRight || keys.KeyD) ? 1 : 0) - ((keys.ArrowLeft || keys.KeyA) ? 1 : 0), az = ((keys.ArrowDown || keys.KeyS) ? 1 : 0) - ((keys.ArrowUp || keys.KeyW) ? 1 : 0);
        if (ax || az) { aimT[0] = clamp(aimT[0] + ax * C.KEY_AIM_SPEED * dt, -C.AIM_X, C.AIM_X); aimT[2] = clamp(aimT[2] + az * C.KEY_AIM_SPEED * dt, C.AIM_MAX_Z, C.AIM_MIN_Z); keyAim = true; SND.aim(); } }
      const ka = 1 - Math.exp(-C.AIM_SMOOTHING * dt); aim[0] += (aimT[0] - aim[0]) * ka; aim[2] += (aimT[2] - aim[2]) * ka;
      /* 강도 게이지 */
      if (charging) { holdT += dt; power = basketPower(holdT, C); const top = power > .97, good = power >= IDEAL[0] && power <= IDEAL[1]; SND.rise(power); if (top && !prevTop) SND.top(); prevTop = top; if (good && !wasIdeal) SND.sweet(); wasIdeal = good; if (power > .9) FX.kick(1.2); }
      /* 상태 */
      if (state === 'PAPER_CRUMPLE' && bgDone && stT >= C.CRUMPLE_TIME && !started) { started = true; c.pause(false); newHeld(true); SND.pick(); setState('HOLD_PAPER'); talk('구겨서… 던진다!', 1.3); }
      if (state === 'HOLD_PAPER' && stT > .25) setState('AIM');
      if (state === 'THROW_RELEASE' && stT >= C.RELEASE_DELAY) { launch(); setState('THROW_FOLLOW_THROUGH'); }
      if (state === 'THROW_FOLLOW_THROUGH' && stT > .32) setState('WATCH_BALL');
      if (react && !done) { react.t += dt;
        if (react.t >= C.SHOT_RECOVERY_TIME) {
          if (react.kind === 'goal') { const flying = balls.some(B => B.inBin && B.o.st !== 'rest'); if (!flying && !relocate) { react = null; startRelocate(); } }
          else { react = null; setState('PREPARE_NEXT'); }
        } }
      if (relocate) { relocate.t += dt; if (!relocate.moved && relocate.t >= .55) { relocate.moved = true; finishMove(); } if (relocate.t >= .62) { relocate = null; setState('PREPARE_NEXT'); } }
      if (state === 'PREPARE_NEXT' && stT >= C.PREPARE_TIME && !done) { if (!heldBall && shotsLeft > 0) { newHeld(); SND.pick(); } setState('AIM'); }
      /* 물리(고정 걸음) */
      acc = Math.min(acc + dt, .25); const stp = C.PHYSICS_STEP;
      while (acc >= stp) { acc -= stp; const S = statics();
        for (const B of balls) { if (B.o.st === 'rest') continue; const others = S.filter(s => s !== B.o); B.py = B.o.y; basketStep(B.o, BIN, others, C, B.ev); if (B.log) B.log.push([B.o.x, B.o.y, B.o.z]);
          if (!B.mark && !B.judged && B.py >= BIN.H && B.o.y < BIN.H && !B.o.goal) B.mark = [B.o.x, B.o.z];
          if (!B.judged && !done && (B.o.st === 'rest' || (B.o.side === 'out' && B.o.y < BIN.H * .5 && B.o.vy <= .01))) judge(B, false);
          if (B.o.st === 'rest' && B.o.side === 'in' && !B.inBin && B.o.goal) B.inBin = true; } }
      /* 종이공 메시: 위치 · 회전(공중 각속도 · 바닥에서 구르기) */
      for (const B of balls) { if (!B.m) continue; B.m.position.set(B.o.x, B.o.y, B.o.z);
        if (B.o.st !== 'rest' && C.ENABLE_PAPER_ROTATION) { const onF = B.o.y < C.BALL_RADIUS + .01, sp = Math.hypot(B.o.vx, B.o.vz);
          if (onF && sp > .05) { B.m.rotateOnWorldAxis(VA.set(B.o.vz, 0, -B.o.vx).normalize(), sp / C.BALL_RADIUS * dt); if (sp > .4) SND.roll(); }
          else if (!onF) { B.m.rotateOnAxis(VA.set(...B.spin).normalize(), B.w * dt); flutterT += dt; if (flutterT > .25) { flutterT = 0; SND.flutter(); } } } }
      if (heldBall && R) { const p = heldPx(), w = rayAt(p[0], p[1], p[2]); heldBall.position.set(w[0], w[1], w[2]); heldBall.rotation.x += dt * (1 + pull() * 14); heldBall.rotation.y += dt * (1.4 + pull() * 9); }
      /* 예상 궤적 */
      if (heldBall && !relocate && !done && (state === 'AIM' || state === 'CHARGE_POWER' || state === 'HOLD_PAPER')) pv = basketPreview(RELEASE, basketVel(RELEASE, aim, charging ? power : .5, C), BIN, statics(), C, 2.4); else pv = null;
      const lock = !!(pv && pv.clean); if (lock && !wasLock && !charging) SND.lock(); wasLock = lock;
      /* 시작 연출: 서류 한 장 → 구겨서 종이공 */
      if (R) { if (state === 'PAPER_CRUMPLE') { if (!sheet) { sheet = new T.Mesh(keep(new T.PlaneGeometry(.9, 1.2, 6, 8)), MAT('#ffffff', { map: paperMap(curPaper), side: T.DoubleSide, roughness: .8 })); scene.add(sheet); }
          const u = clamp(stT / C.CRUMPLE_TIME, 0, 1), s = 1 - u * .72; sheet.position.set(...RELEASE); sheet.scale.set(s, s * (1 - u * .2), s); sheet.rotation.set(-.3 + u * 2, u * 3, u * 1.5 + Math.sin(stT * 40) * .12); if (bgDone && Math.random() < dt * 26) scrap(RP[0], RP[1], 1, { paper: curPaper }, 90); }
        else if (sheet) { scene.remove(sheet); sheet = null; } }
      /* 휴지통: 흔들림 · 튕김 · 옮기기 연출 */
      let px = BIN.x, pz = BIN.z;
      if (binG) { shake.t += dt; const a = shake.t < 1.2 ? shake.a * Math.exp(-shake.t * 4) * Math.sin(shake.t * 28) : 0; binG.rotation.set(shake.ax * a, 0, shake.az * a);
        let y = 0, tilt = 0; if (relocate) { const u = clamp(relocate.t / .55, 0, 1), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, [fx, fz] = relocate.from, [tx, tz] = relocate.to;   // 바닥을 끌어 옮기듯 미끄러짐
          px = fx + (tx - fx) * e; pz = fz + (tz - fz) * e; y = Math.sin(u * Math.PI) * .06; tilt = Math.sin(u * Math.PI) * .1 * Math.sign(tx - fx || 1); if (Math.random() < dt * 40) { const q = proj([px, .02, pz]); puff(q[0], q[1], 1, 300 / q[2], 90 / q[2]); } }
        binG.position.set(px, y, pz); if (relocate) binG.rotation.z = -tilt; const s = binPop < .5 ? Math.exp(-binPop * 9) * Math.cos(binPop * 26) * .1 : 0; binG.scale.set(1 + s * .7, 1 - s, 1 + s * .7);
        for (const B of balls) if (B.inBin && B.m && relocate) { const bx = relocate.moved ? BIN.x : relocate.from[0], bz = relocate.moved ? BIN.z : relocate.from[1]; B.m.position.set(B.o.x - bx + px, B.o.y + y, B.o.z - bz + pz); } }
      if (L3) { const hold = done === 'win' ? 9 : .95, on = beam < hold, k = on ? Math.min(1, beam / .09) * (done === 'win' ? .72 + .14 * Math.sin(t * 7) : 1 - Math.pow(beam / hold, 2.4)) * Math.min(1.2, beamK) : 0; L3.pil.visible = on; if (on) { L3.pil.position.set(px, 0, pz); const z = (.75 + Math.min(1, beam / .16) * .25) * (BIN.shape === 'round' ? BIN.R / .8 : .92 * BIN.hx / .8); L3.pil.scale.set(z, .5 + Math.min(1, beam / .2) * .5 * beamK, z); L3.out3.rotation.y = t; L3.out3.material.opacity = Math.min(1, .85 * k); L3.in3.material.opacity = Math.min(1, .95 * k); L3.mouth.material.opacity = Math.min(1, .95 * k); } L3.pl.position.set(px, 1.7, pz + .3); L3.pl.intensity = 2.6 * k + spot * 1.1;
        for (const w of L3.waves) { if (!w.m.visible) continue; w.t += dt; const u = w.t / w.L; if (u >= 1) { w.m.visible = false; continue; } const e = 1 - (1 - u) * (1 - u); w.m.scale.setScalar(.5 + w.r * e); w.m.material.opacity = .85 * (1 - u); } }
      if (aimRing) { const show = !!pv; aimRing.visible = floorMark.visible = show;
        aimRing.position.set(aim[0], C.BIN_HEIGHT + .01, aim[2]); aimRing.rotation.y = t * (lock ? 1.8 : .6); aimRing.scale.setScalar((lock ? 1.12 : 1) + Math.sin(t * (lock ? 9 : 5)) * .05); gold.color.lerp(lock ? colB : colA, Math.min(1, dt * 14)); aimGlow.material.color.copy(gold.color); aimGlow.material.opacity = (lock ? .62 : .42) + .14 * Math.sin(t * 6); floorMark.position.set(aim[0], .006, aim[2]); }
      /* 시간: 임박 말 한마디 · 다 되면 연출 뒤 실패 */
      const rem = (c.limit - c.elapsed()) / 1000; if (started && !done && !c.over) { if (rem < 8 && !timeSaid) { timeSaid = true; talk('서둘러야 해!', 1.3); markOf('!', 1.3); bossSay('시간 없네.', 'smug', 1.5); } if (rem < 8 && gate('hb', rem < 4 ? 480 : 900)) SND.beat(); if (rem <= .07 && goals < NEED) fail('time'); }
      const sh = FX.off(), tf = sh ? `translate(${sh[0]}px,${sh[1]}px)` : ''; if (tfWas !== tf) { tfWas = tf; stage.style.transform = tf; }
      if (R) R.render(scene, cam);
      drawHUD(dt);
    });

    /* ---------- 배경: 이번 판 사무실만 불러오고, 다 될 때까지 시계 정지(4초 넘으면 그냥 시작) ---------- */
    c.pause(true);
    const im = new Image(); let bgDone = false;
    const drawBg = () => { if (bgDone) return; bgDone = true; root.classList.add('bk-ready'); if (im.width) bg.drawImage(im, BP * 2, BP * 2, W * 2, H * 2); else { const l = bg.createLinearGradient(0, 0, 0, H * 2); l.addColorStop(0, '#5a4a60'); l.addColorStop(.5, '#e9c9a0'); l.addColorStop(.52, '#7a4a2a'); l.addColorStop(1, '#4a2a14'); bg.fillStyle = l; bg.fillRect(0, 0, bgc.width, bgc.height); }
      bg.save(); bg.scale(2, 2); bg.translate(BP, BP); if (rayK) { bg.globalAlpha = .85; bg.drawImage(rayK, 0, 0, W, 330); bg.globalAlpha = 1; } bg.fillStyle = 'rgba(0,0,0,.34)'; bg.beginPath(); bg.ellipse(BX0 + 70, H - 4, 92, 12, 0, 0, 7); bg.fill(); bg.restore(); /* 가장자리 여분: 맨 끝 줄을 바깥으로 늘임(흔들릴 때만 보임) */ { const p = BP * 2, w = bgc.width, hh = bgc.height; for (const a of [[p, 0, 1, hh, 0, 0, p, hh], [w - p - 1, 0, 1, hh, w - p, 0, p, hh], [0, p, w, 1, 0, 0, w, p], [0, hh - p - 1, w, 1, 0, hh - p, w, p]]) bg.drawImage(bgc, ...a); } SND.crumple(); stT = 0; };
    im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(drawBg); im.onerror = drawBg; im.src = BASKET_IMG[roomId];
    c.after(4000, drawBg);

    /* ---------- 시험용 연결 ---------- */
    window.__toegun = window.__toegun || {};
    window.__toegun.basket = {
      st: () => ({ st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'play', t: +t.toFixed(2), endT: done ? +endT.toFixed(2) : 0, ready: started, map: roomId, staff: me.sid, goals, shotsLeft, streak, shots: shots.slice(), state, spot: +spot.toFixed(2), why }),
      info: () => ({ room: roomId, bin: binId, paper: curPaper, relax, need: NEED, shots: SHOTS, goals, shotsLeft, state, started, done, three: !!R, release: RELEASE.map(v => +v.toFixed(3)), aim: aim.map(v => +v.toFixed(2)), power: +power.toFixed(3), charging,
        bin3: { x: +BIN.x.toFixed(2), z: +BIN.z.toFixed(2), shape: BIN.shape, R: BIN.R, hx: BIN.hx, hz: BIN.hz }, balls: balls.map(B => ({ x: +B.o.x.toFixed(2), y: +B.o.y.toFixed(2), z: +B.o.z.toFixed(2), st: B.o.st, goal: B.o.goal, judged: B.judged, inBin: !!B.inBin, rim: B.rim, side: B.o.side })),
        perfect: perfectN, rims: rimN, relocate: !!relocate, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), cover: c.over, fails: BASKET_FAILS, pv: pv ? { kind: pv.kind, n: pv.pts.length, end: pv.end.map(v => +v.toFixed(2)), pts: pv.pts } : null, held: !!heldBall, binScreen: basketBinRect(CAM, BIN).map(v => Math.round(v)), calls: R ? R.info.render.calls : 0, tris: R ? R.info.render.triangles : 0 }),
      screen: (x, y, z) => basketProject(CAM, x, y, z).map(v => +v.toFixed(1)),
      aimAt: (x, z) => { aimT[0] = x; aimT[2] = z; aim[0] = x; aim[2] = z; },
      throwAt: (x, z, p) => { if (!canCharge()) return false; aimT[0] = aim[0] = x; aimT[2] = aim[2] = z; holdT = p * C.POWER_CHARGE_DURATION; power = p; frozen = { aim: aim.slice(), power: p }; charging = false; chargeSrc = null; setState('THROW_RELEASE'); return true; },
      hold: () => beginCharge('test'), letGo: () => release(), log: () => balls.length ? balls[balls.length - 1].log : null,
      predict: (x, z, p) => { const r = basketPreview(RELEASE, basketVel(RELEASE, [x, C.BIN_HEIGHT, z], p, C), BIN, statics(), C, 2.4); return { kind: r.kind, clean: r.clean, pts: r.pts }; },
      place: (x, z) => { BIN = basketBin(binId, x, z, relax, C); binPos = { x, z }; }, fail: () => fail('shots'), win
    };
    c.cleanup(() => { window.__basketLast = { st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'play', map: roomId, why, relax, t: +t.toFixed(2), goals, shots: shots.map(s => s.ok ? 'O' : s.tag + s.cm).join(' '), el: Math.round(c.elapsed()) }; if (window.__toegun) delete window.__toegun.basket; });
  } });
