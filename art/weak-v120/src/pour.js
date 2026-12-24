/* ==== 탕비실 커피 심부름(pour) v12.0 효과 보강 — OFFICE COFFEE BREAK · 판정은 PO_DATA 데이터(화면 아님) · 정수기 5 · 컵 10 · 탕비실 5 · 변칙 8 의 3D 는 그대로 ==== */
/* 규칙 · 수치 · 출제 · 물 세기 · 허용 오차는 v7.4 그대로. 바뀐 것은 그림과 효과뿐
   효과: 살아 있는 탕비실(창밖 불빛 · 구름 · 조명 · 전자레인지) / 굴절하는 물줄기 · 물방울 · 물결 · 컵 속 기포 / 찰수록 짙어지는 김과 커피 향 / 표시선이 숨 쉬듯 빛나고 심장 박동
        / 떼는 순간 짧은 멈춤 · 마지막 방울 → '딱 맞음!' 금빛 고리와 라떼 무늬, '완벽!' 은 따로 / 잔이 쟁반으로 반짝이며 이동 · 연속 성공 / 변칙 알림판 / 마지막 잔은 조명이 어두워짐
        / 성공은 커피 3잔 · 빛줄기 · 도장 · 꽃가루 · 지부장이 한 모금 / 실패는 모자람 · 표시선 넘김 · 넘침 · 시간 초과가 서로 다른 장면 + 3D 화면을 확대해 얼마나 차이였는지 보여 줌
   난이도: 표시선 빛과 박동은 시작 높이가 잔마다 무작위이고, 성공 구간에 들기 전에 이미 끝까지 커져 그 뒤로는 변하지 않음 — 언제 떼야 하는지 새로 알려 주지 않음. 효과는 수위와 표시선 위에 그리지 않음 */
const PO_BAG = { map: [], lastMap: -1, disp: [], lastDisp: -1 };
/* WebGL이 없을 때 쓰는 예전 2D 판(규칙 동일: 3잔 · 누르고 떼면 판정 · 틀리면 바로 실패) */
function pourOld(root, c) {
    const k = KD(root, c), g = k.g, need = 3, tol = c.relax ? 5 : 3.4, CX = 106, BOT = 118, IH = 58;
    const bg = DOT.pre(q => { DOT.wall(q, 0, 104); DOT.win(q, 162, 22, 34, 26); q.fillStyle = '#8a6243'; q.fillRect(0, 104, 213, 33); q.fillStyle = '#b98a5e'; q.fillRect(0, 104, 213, 5); q.fillStyle = '#cda273'; q.fillRect(0, 104, 213, 1);
      DOT.bev(q, 82, 14, 48, 32, '#c9d0dc'); DOT.bev(q, 88, 19, 36, 10, '#2B3A55'); q.fillStyle = '#B8402F'; q.fillRect(92, 22, 5, 4); q.fillStyle = '#9fd4ff'; q.fillRect(115, 22, 5, 4); q.fillStyle = '#8a94a6'; q.fillRect(101, 46, 10, 6); q.fillStyle = '#241C1A'; q.fillRect(104, 52, 4, 2);
      q.drawImage(SQ.plant, 18, 94); DOT.bev(q, 40, 92, 14, 12, '#F2BB66'); q.fillStyle = '#B8402F'; q.fillRect(43, 95, 8, 2); q.drawImage(SQ.cup, 176, 96); });
    let n = 0, lv = 0, tgt = 0, state = 'wait', hold = 0, flash = 0;
    const next = () => { lv = 0; tgt = irand(20, 46); state = 'wait'; k.hud(`커피 ${n} / ${need}`); }; next();
    const half = r => 13 + r / IH * 6;
    c.frame(dt => {
      const on = (k.down || k.key.Space) && state !== 'done';
      if (on) { state = 'pour'; lv += (22 + n * 7) * dt; hold += dt; if (hold > .08) { hold = 0; tone(260 + lv * 9, .05, 'sine', .02); } }
      else if (state === 'pour') { state = 'done'; const d = lv - tgt;
        if (Math.abs(d) <= tol) { n++; sfx.ok(); flash = .4; k.fx.add(CX, BOT - lv, ['#FFFDF8', '#F2BB66'], 12, 50); k.hud(`커피 ${n} / ${need}`); if (n >= need) c.after(380, () => c.win()); else c.after(700, next); }
        else { c.fail(d < 0 ? '물이 모자랍니다.\n표시선에 닿기 전에 손을 뗐습니다.' : '물이 너무 많습니다.\n표시선을 넘겨 싱거워졌습니다.'); return; } }
      if (lv > IH - 3) { c.fail('물이 넘쳐 탕비실이 물바다가 됐습니다.'); return; }
      flash = Math.max(0, flash - dt);
      g.drawImage(bg, 0, 0);
      if (on) { g.fillStyle = '#9fd4ff'; g.fillRect(CX - 1, 54, 2, BOT - lv - 54); g.fillStyle = '#FFFDF8'; g.fillRect(CX - 1, 54 + (Math.floor(performance.now() / 60) % 6), 1, 3); }
      for (let r = 0; r <= IH; r++) { const hw = Math.round(half(r)), y = BOT - r; g.fillStyle = '#241C1A'; g.fillRect(CX - hw - 1, y, hw * 2 + 2, 1); g.fillStyle = r < 4 ? '#7a5a44' : r < lv ? (r > lv - 2 ? '#c98a4a' : '#9a5f2c') : '#FFFDF8'; g.fillRect(CX - hw, y, hw * 2, 1); if (r >= lv) { g.fillStyle = '#e9dcc3'; g.fillRect(CX + hw - 3, y, 3, 1); } }
      g.fillStyle = '#241C1A'; g.fillRect(CX - 15, BOT + 1, 30, 1); g.fillRect(CX - 21, BOT - IH - 1, 42, 2);
      g.fillStyle = flash ? '#3D755D' : '#B8402F'; for (let x = -Math.round(half(tgt)); x < half(tgt); x += 4) g.fillRect(CX + x, BOT - tgt, 2, 1);
      const bx = CX + 24; g.fillStyle = '#3D755D'; g.fillRect(bx, Math.round(BOT - tgt - tol), 3, Math.round(tol * 2)); g.fillStyle = '#241C1A'; g.fillRect(bx + 3, BOT - tgt, 4, 1); k.txt('여기', bx + 20, BOT - tgt + 4, '#241C1A');
      if (lv > 4 && !on) { g.fillStyle = 'rgba(255,253,248,.6)'; const t = performance.now() / 300; for (let i = 0; i < 3; i++) g.fillRect(CX - 8 + i * 8 + Math.round(Math.sin(t + i) * 2), BOT - IH - 8 - ((t * 6 + i * 5) % 10), 1, 3); }
      k.fx.draw(g, dt);
    });
}
add({ id: 'pour', name: '탕비실 커피 심부름', cmd: '표시선까지만 뜨거운 물을 부어라!', hint: '누르고 있으면 물이 나옵니다 · 떼는 순간 판정 · 커피 3잔 완성!', boss: '커피 세 잔 타 오게. 물은 딱 표시선까지.', time: 16, need: 15, lv: 1, icon: '☕',
  setup(root, c) {
    /* v7.4: 규칙(16초 · 3잔 · 누르는 동안 물 · 떼는 순간 판정 · 한 번 틀리면 실패)은 그대로. 정수기 5 · 컵 10 · 탕비실 5 · 변칙 8을 3D로.
       컵 교체(약 1초)와 시작 · 판정 연출 동안은 시계가 멈춤. 수위·표시선은 같은 3D 좌표(PO_DATA 컵 단면)로 그림. WebGL이 없으면 예전 2D 판. */
    const T = window.THREE, D = PO_DATA, A = PO_ART, TST = window.__pourTest || null;
    if (!T || !K3 || (TST && TST.flat)) return pourOld(root, c);
    let REN; try { REN = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return pourOld(root, c); }
    if (!document.getElementById('po-css')) document.head.append(h('style', { id: 'po-css' }, POUR_CSS));
    const SW = 852, SH = 548, low = !!(TST && TST.low);
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax, Math.random()), DF = D.DIFF[dk];
    const seed = TST && TST.seed != null ? TST.seed : (Math.random() * 4294967296) >>> 0;
    /* 시험용 map 은 번호(0~4)와 이름(base · cafe · retro · night · morning) 모두 받음 */
    const mapT = TST && TST.map != null ? (typeof TST.map === 'string' ? Math.max(0, D.MAPS.findIndex(m => m.id === TST.map)) : TST.map) : null;
    const mi = mapT != null ? mapT : D.bagNext(PO_BAG.map, 5, PO_BAG.lastMap, Math.random); PO_BAG.lastMap = mi;
    const di = TST && TST.disp != null ? TST.disp : D.bagNext(PO_BAG.disp, 5, PO_BAG.lastDisp, Math.random); PO_BAG.lastDisp = di;
    const GEN = D.generate(seed, dk, Object.assign({ relax: !!c.relax }, TST || {}, { disp: di }));
    const MAP = D.MAPS[mi], DISP = D.DISP[di], TH = A.TH[MAP.id];

    /* ================= 그림과 효과(공통 도구는 이 함수 안에만) ================= */
    const FX = (() => {
      const MAPS = [MAP, MAP, MAP, MAP, MAP], TAG = '', BUSTD = 84, BUSTH = 46;
    /* ---- 공통 그림 도구(art/p3-kit/kit.js 를 블록마다 끼워 넣음 · 이 업무 안에서만 쓰는 지역 이름) ---- */
    const W = 852, H = 548, PH = 430, PF = 538, TST = window.__pourTest || null;
    let sd = TST && TST.seed ? TST.seed : 0; const R = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) R();
    const RI = (a, b) => a + Math.floor(R() * (b - a + 1)), mixA = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const SNAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }, SIDS = Object.keys(SNAME);
    let mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map) && mi === G.pour.lastMap) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; G.pour.lastMap = mi; const M = MAPS[mi];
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
    if (!document.getElementById('puk-css')) document.head.append(h('style', { id: 'puk-css' }, `
.puk{position:absolute;inset:0;overflow:hidden;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;color:#fff}
.puk-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.puk-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 52%,rgba(0,0,0,0) 58%,rgba(8,8,16,.42) 100%)}
.puk-vig.hurry{animation:pukHurry .7s ease-in-out infinite alternate}
@keyframes pukHurry{from{box-shadow:inset 0 0 0 0 rgba(255,40,40,0)}to{box-shadow:inset 0 0 70px 10px rgba(255,40,40,.55)}}
.puk-flash{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .4s}
.puk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,244,200,.95),rgba(255,230,150,.25) 60%,rgba(255,230,150,0))}
.puk-flash.bad{background:rgba(255,50,40,.42)}
.puk-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.puk-tag b{display:block;font-size:15px;color:#ffd36b}
.puk-st{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:10px;background:rgba(16,14,12,.78);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:14px;white-space:nowrap;pointer-events:none}
.puk-st.hot{background:rgba(160,110,10,.92);color:#fff6c8;box-shadow:0 0 0 2px #ffd36b inset}
.puk-st.ok{background:rgba(30,120,60,.92);color:#eaffe8;box-shadow:0 0 0 2px #8affa0 inset}
.puk-st.bad{background:rgba(150,30,30,.92);color:#ffe8e8;box-shadow:0 0 0 2px #ff8a8a inset}
.puk-b{position:absolute;margin:0;padding:0;border:0;border-radius:12px;background:transparent;color:transparent;cursor:pointer;font-size:1px;touch-action:manipulation}
.puk-b:focus{outline:none}.puk-b:focus-visible{outline:3px solid #ffd36b;outline-offset:1px}
`));
    root.classList.add('puk');
    const cv = h('canvas', { class: 'puk-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'puk-flash' }), vigEl = h('div', { class: 'puk-vig' }), stEl = h('div', { class: 'puk-st' }, ''), tagEl = h('div', { class: 'puk-tag' }, h('b', null, M.name), TAG);
    root.append(cv, vigEl, flashEl, tagEl, stEl);
    const hot = (x, y, w, hh, label, attr) => { const b = h('button', Object.assign({ class: 'puk-b', type: 'button', 'aria-label': label, style: `left:${x}px;top:${y}px;width:${w}px;height:${hh}px` }, attr || {}), label); root.append(b); return b; };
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
    const setSt = (s, cl) => { const k = s + '|' + (cl || ''); if (k === lastSt) return; lastSt = k; stEl.textContent = s; stEl.className = 'puk-st' + (cl ? ' ' + cl : ''); };
    const flash2 = cl => { flashEl.className = 'puk-flash ' + cl; flashEl.style.opacity = '1'; c.after(200, () => { flashEl.style.opacity = '0'; }); };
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
    const beginFrame = (dt, end, hurryAt) => { t += dt; if (end) endT += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? (Math.random() - .5) * shk * 2 : 0; OY = shk ? (Math.random() - .5) * shk * 1.4 : 0; const hu = !end && (c.limit - c.elapsed()) / 1000 < hurryAt; if (hu !== hurry) { hurry = hu; vigEl.className = 'puk-vig' + (hu ? ' hurry' : ''); } g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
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
      tagEl.remove(); stEl.remove(); vigEl.remove(); flashEl.style.zIndex = 6;
      const x0css = document.getElementById('puk-x-css'); if (x0css) x0css.remove();
      document.head.append(h('style', { id: 'puk-x-css' }, `
#game:has(.puk-cam)::after{background:radial-gradient(ellipse at center,transparent 70%,rgba(21,28,40,.22))}
.stage-wrap:has(.puk-cam)>#atmo,.stage-wrap:has(.puk-cam)>#lens,.stage-wrap:has(.puk-cam)>#loom{display:none}
.work.low:has(.puk-cam){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}
.work.low:has(.puk-cam) #lowfx{display:none}
.work.low:has(.puk-fin){box-shadow:none}
.puk-cam{position:absolute;left:0;top:0;width:852px;height:548px;transform-origin:426px 330px}
.puk-cam>canvas{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none}
.puk-dim{opacity:0}
.puk-hur{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;z-index:3}
.puk-hur.on{animation:pukHur .5s ease-in-out infinite alternate}
@keyframes pukHur{from{opacity:.2}to{opacity:.95}}
.puk-flash.ok{background:radial-gradient(ellipse at 50% 55%,rgba(255,240,190,.55),rgba(255,214,120,.2) 60%,rgba(255,214,120,0))}
.puk-flash.bad{background:rgba(255,50,40,.3)}
.puk .po{color:#3a1f0a}
.puk .po-top{height:48px;background:linear-gradient(#5a3820,#33200f);border-bottom:3px solid #d9a441;box-shadow:0 3px 10px rgba(0,0,0,.4)}
.puk .po-top::after{content:'';position:absolute;left:0;right:0;top:0;height:50%;background:linear-gradient(rgba(255,255,255,.16),rgba(255,255,255,.02));pointer-events:none}
.puk .po-logo{color:#e8cfa6;border-right-color:#8a5f34;font-size:12px}
.puk .po-logo b{color:#ffd36b;font-size:14px}
.puk .po-mis b{color:#fff4d8;text-shadow:0 2px 0 #1c0f05,0 0 12px rgba(255,190,90,.35);font-size:18px;line-height:1.2}
.puk .po-mis span{color:#e9cfa4;font-size:12px;line-height:1.2}
.puk .po-tag{font-size:12px;border-radius:6px;background:#7a4a22;box-shadow:0 0 0 1px #d9a441 inset;padding:4px 8px}
.puk .po-time{color:#fff;font-size:18px;min-width:70px}
.puk .po-time.warn{color:#ff8a70;animation:pukTm .4s ease-in-out infinite alternate}
@keyframes pukTm{to{transform:scale(1.14)}}
.puk .po-cnt,.puk .po-card{background:linear-gradient(#fffaf0,#f3e2c4);border:2px solid #4a2a12;border-radius:12px;box-shadow:0 0 0 2px #e2b45c inset,0 4px 10px rgba(0,0,0,.35);transition:opacity .3s,transform .3s}
.puk .po-cnt{padding:7px 12px}
.puk .po-cnt b{font-size:17px}
.puk .po-cnt i{width:20px;height:24px}
.puk .po-cnt i.pop{animation:pukCup .5s cubic-bezier(.2,2,.4,1)}
@keyframes pukCup{0%{transform:scale(.4) rotate(-20deg)}60%{transform:scale(1.35)}100%{transform:none}}
.puk .po-card{width:206px}
.puk .po-card small{font-size:12px}
.puk .po-card b{font-size:15px;margin-top:2px}
.puk .po-card.in{animation:pukCard .34s cubic-bezier(.2,1.4,.4,1)}
@keyframes pukCard{from{transform:translateX(60px);opacity:0}}
.puk .po-chip{border-radius:6px;font-size:12px;padding:3px 8px}
.puk .po-chip.ev{background:linear-gradient(#f0643a,#b8261c);animation:none;font-size:11.5px;padding:3px 7px}
.puk .po-here{z-index:2;transition:opacity .15s}
.puk .po-here b{border-radius:8px;background:linear-gradient(#46cf74,#1f8a44);border-color:#0f4a22;font-size:14px;box-shadow:0 2px 6px rgba(0,0,0,.4),0 1px 0 rgba(255,255,255,.5) inset}
.puk .po-here.ok b{background:linear-gradient(#ffe88a,#f0b030)}
.puk .po-here.ng b{background:linear-gradient(#ff8a70,#c8302a);border-color:#5a0f0a}
.puk .po-here.ng i{border-right-color:#ff8a70}
.puk .po-warn{border-radius:10px;top:128px;border-width:2px;background:linear-gradient(#ff5a3a,#b81a14)}
.puk .po-bar{z-index:7;transition:opacity .25s}
.puk .po-hold{border-radius:18px;border:3px solid #3a0f0a;background:linear-gradient(#ff7a5e,#e2402f 48%,#b3221a);box-shadow:0 2px 0 rgba(255,255,255,.45) inset,0 -4px 0 rgba(90,10,6,.45) inset,0 6px 0 #4a120c,0 10px 16px rgba(0,0,0,.4);font-size:21px;text-shadow:0 2px 0 rgba(80,10,6,.7);transition:transform .06s}
.puk .po-hold small{font-size:12.5px;color:#ffeadf;text-shadow:none}
.puk .po-hold::before{content:'';position:absolute;inset:-7px;border-radius:24px;pointer-events:none;opacity:0;box-shadow:0 0 0 3px rgba(255,214,130,.95),0 0 26px 6px rgba(255,150,70,.85);will-change:opacity}
.puk .po-hold.idle::before{animation:pukIdle .8s ease-in-out infinite alternate}
@keyframes pukIdle{from{opacity:.05}to{opacity:.75}}
.puk .po-hold.on{background:linear-gradient(#d23a2a,#f05a3e);box-shadow:0 3px 8px rgba(80,10,6,.7) inset,0 1px 0 #4a120c}
.puk .po-hold.on::before{animation:none;opacity:1}
.puk .po-hold[disabled]{background:linear-gradient(#a99a88,#7d6f60);border-color:#3a2a1c;box-shadow:0 2px 0 rgba(255,255,255,.3) inset,0 6px 0 #3a2a1c;text-shadow:none}
.puk .po-msg{border-radius:14px;background:rgba(28,16,8,.82);box-shadow:0 0 0 1px rgba(255,211,107,.4) inset;bottom:84px;z-index:7;padding:5px 14px;transition:opacity .2s}
.puk .po-msg.tip{bottom:26px;font-size:17px;padding:10px 22px;color:#eaffe8;background:rgba(18,92,46,.96);box-shadow:0 0 0 2px #8affa0 inset,0 6px 16px rgba(0,0,0,.45);animation:pukTip .3s cubic-bezier(.2,1.6,.4,1)}
@keyframes pukTip{from{transform:translateX(-50%) scale(.7);opacity:0}}
.puk-call{position:absolute;left:14px;bottom:12px;z-index:5;width:158px;border-radius:12px;border:3px solid #17181f;background:#17181f;box-shadow:0 8px 14px rgba(0,0,0,.45);overflow:hidden;pointer-events:none;transition:opacity .25s}
.puk-call.hit{animation:pukCall .45s ease-out}
@keyframes pukCall{30%{transform:scale(1.07)}}
.puk-call h5{margin:0;height:20px;display:flex;align-items:center;gap:6px;padding:0 8px;color:#fff;font-size:12px;font-weight:700;background:linear-gradient(#3a4a78,#222c4c)}
.puk-call h5 u{width:8px;height:8px;border-radius:50%;background:#ff5a4a}
.puk-call canvas{display:block;width:152px;height:84px}
.puk-call p{margin:0;height:25px;font-size:12.5px;line-height:25px;text-align:center;color:#ffe9b0;white-space:nowrap;background:#17181f}
.puk-won .po-cnt,.puk-won .po-card,.puk-ng .po-card{opacity:0}
.puk-won .po-cnt{transform:translateX(-40px)}
.puk-won .po-card,.puk-ng .po-card{transform:translateX(40px)}
.puk-won .po-msg,.puk-won .po-bar,.puk-ng .po-bar,.puk-won .puk-call{opacity:0}
@media (prefers-reduced-motion:reduce){.puk-hur.on{animation:none;opacity:.6}.puk .po-time.warn{animation:none}}
`));
      c.cleanup(() => { const x = document.getElementById('puk-x-css'); if (x) x.remove(); });
      const cl01 = v => Math.max(0, Math.min(1, v)), eOut = k => 1 - (1 - cl01(k)) * (1 - cl01(k)), eBack = k => { k = cl01(k); const s = 1.9, q = k - 1; return 1 + (s + 1) * q * q * q + s * q * q; }, rs = (a, b) => a + Math.random() * (b - a);
      const EL = (q, x, y, rx, ry, f) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, 7); q.fill(); }, LN = (q, pts, col, lw) => { q.strokeStyle = col; q.lineWidth = lw || 2; q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); };
      const IMG = (q, k, x, y, r, a, ry) => { q.globalAlpha = a == null ? 1 : cl01(a); q.drawImage(k, x - r, y - (ry || r), r * 2, (ry || r) * 2); q.globalAlpha = 1; };
      const glowGold = glowOf(255, 206, 96), DARK = MAP.id === 'night';

      /* ---------- 살아 있는 탕비실: 벽 그림(PO_ART) 위에 전자레인지 · 그늘을 굽고, 창밖 · 조명 · 전자레인지 불빛은 1배 캔버스에 초당 20번 ---------- */
      const MW = { base: [606, 214], cafe: [606, 204], retro: [612, 208], night: [606, 214], morning: [66, 196] }[MAP.id];
      const bake = (wall, yC) => { const [k, q] = mk(W, H); q.imageSmoothingQuality = 'high'; q.drawImage(wall, 0, 0, W, H); const [x, y] = MW, S = 78;
        q.fillStyle = G2(q, 48, 150, ['rgba(20,10,4,.34)', 'rgba(20,10,4,0)']); q.fillRect(0, 48, W, 102); { const e = q.createRadialGradient(426, 250, 220, 426, 250, 560); e.addColorStop(0, 'rgba(30,14,6,0)'); e.addColorStop(1, DARK ? 'rgba(4,6,20,.55)' : 'rgba(50,24,8,.42)'); q.fillStyle = e; q.fillRect(0, 0, W, H); }
        /* 선반 + 전자레인지 */
        q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(x - 8, y + S + 9, 160, 9); for (const bx of [x + 10, x + 122]) { q.fillStyle = '#4a3524'; q.beginPath(); q.moveTo(bx, y + S + 8); q.lineTo(bx + 12, y + S + 8); q.lineTo(bx + 12, y + S + 12); q.lineTo(bx + 4, y + S + 26); q.lineTo(bx, y + S + 26); q.fill(); }
        RR(q, x - 12, y + S, 164, 9, 2, G2(q, y + S, y + S + 9, ['#b98656', '#7c5430']), '#3a2414', 2); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(x - 10, y + S + 1.6, 160, 1.6);
        for (const fx of [x + 10, x + 118]) RR(q, fx, y + S - 4, 12, 5, 1, '#222'); RR(q, x, y, 140, S - 3, 7, G2(q, y, y + S, ['#eceff4', '#b4bcc8', '#8a94a4']), '#22252e', 2.6); q.fillStyle = 'rgba(255,255,255,.75)'; q.fillRect(x + 6, y + 3, 128, 2.4);
        RR(q, x + 8, y + 9, 90, S - 21, 5, '#15161d', '#3a3f4c', 2); RR(q, x + 104, y + 9, 28, S - 21, 4, '#262a35', '#3a3f4c', 1.6); RR(q, x + 106, y + 13, 24, 13, 2, '#06120e'); for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) RR(q, x + 107.5 + i * 11.5, y + 31 + r * 9, 9.5, 7, 2, r === 2 && i ? '#e8604a' : '#5a6272'); RR(q, x + 98.5, y + 14, 3.6, S - 31, 1.8, '#e8ecf2', '#555d6c', 1);
        return k; };
      const live = h('canvas', { width: W, height: H }), lq = live.getContext('2d'), lwin = []; let lAcc = 1;
      { const wr = { base: [44, 136, 192, 82], night: [54, 140, 222, 88] }[MAP.id]; if (wr) for (let i = 0; i < 46; i++) lwin.push({ x: Math.round(wr[0] + rr() * wr[2]), y: Math.round(wr[1] + rr() * wr[3]), p: rr() * 30, s: .3 + rr() * .8 }); }
      const cloudK = (() => { const [k, q] = mk(90, 34); for (const [x, y, rx, ry] of [[44, 22, 40, 9], [30, 16, 17, 11], [52, 13, 20, 12], [68, 19, 15, 8]]) EL(q, x, y, rx, ry, 'rgba(255,255,255,.92)'); return k; })();
      const birdAt = (q, x, y, f) => { q.strokeStyle = 'rgba(40,50,70,.75)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(x - 5, y - f * 3); q.quadraticCurveTo(x - 2, y - 2, x, y); q.quadraticCurveTo(x + 2, y - 2, x + 5, y - f * 3); q.stroke(); };
      const netK = (() => { const [k, q] = mk(84, 51); q.fillStyle = 'rgba(20,10,4,.28)'; for (let x = 0; x < 84; x += 4) q.fillRect(x, 0, 1, 51); for (let y = 0; y < 51; y += 4) q.fillRect(0, y, 84, 1); q.fillStyle = 'rgba(255,255,255,.16)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(30, 0); q.lineTo(8, 51); q.lineTo(0, 51); q.fill(); return k; })();
      const [numK, numQ] = mk(26, 14); let mwLeft = 88, numS = -1;
      const liveStep = (dt, yC) => { lAcc += dt; mwLeft -= dt; if (mwLeft < 0) mwLeft = 88; if (lAcc < .046) return; lAcc = 0; const q = lq, [mx, my] = MW; q.clearRect(0, 0, W, H);
        if (MAP.id === 'base' || DARK) { q.fillStyle = DARK ? '#ffe49a' : '#ffd890'; for (const w of lwin) { const on = Math.sin(t * w.s + w.p); if (on > .1) { q.globalAlpha = cl01(on * 1.6); q.fillRect(w.x, w.y, 3, 3); } } q.globalAlpha = 1;
          const [wx, wy, ww, wh] = DARK ? [50, 70, 230, 160] : [40, 70, 200, 150]; q.save(); q.beginPath(); q.rect(wx, wy + wh * .43, ww, wh * .57); q.clip(); for (let i = 0; i < 5; i++) { const x = wx + ((t * (26 + i * 7) + i * 71) % (ww + 40)) - 20; IMG(q, i % 2 ? glowR : glowW, i % 2 ? wx + ww - (x - wx) : x, wy + wh - 5 - (i % 2) * 4, 9, .95); }
          if (DARK) { const s = t % 7; if (s < .6) { q.globalAlpha = 1 - s / .6; LN(q, [[wx + 40 + s * 240, wy + 74 + s * 60], [wx + 14 + s * 240, wy + 67 + s * 60]], '#fff', 1.6); q.globalAlpha = 1; } const x = wx + (t * 17) % (ww + 60) - 30; if (Math.sin(t * 5) > .2) IMG(q, glowR, x, wy + 78, 7, 1); q.fillStyle = '#dfe6ff'; q.fillRect(x - 1, wy + 77, 2.4, 2); } else IMG(q, glowGold, wx + 130, wy + 96, 80, .28 + Math.sin(t * .7) * .06, 46); q.restore(); }
        if (MAP.id === 'morning') { q.save(); q.beginPath(); q.rect(470, 48, 330, 180); q.clip(); for (let i = 0; i < 3; i++) q.drawImage(cloudK, 470 + ((t * (7 + i * 3) + i * 160) % 440) - 100, 58 + i * 17, 90 - i * 12, 34 - i * 5); for (let i = 0; i < 3; i++) birdAt(q, 470 + ((t * 24 + i * 17) % 420) - 40, 104 + i * 8 + Math.sin(t * 2 + i) * 3, Math.sin(t * 11 + i * 2)); q.fillStyle = '#f4efe6'; q.fillRect(633, 48, 4, 180); q.restore(); }
        /* 햇살 · 조명 */
        q.globalCompositeOperation = 'lighter'; if (MAP.id === 'morning' || MAP.id === 'base') { const mo = MAP.id === 'morning', x0 = mo ? 490 : 60, st = mo ? 80 : 50, d = mo ? -190 : 190; for (let i = 0; i < 4; i++) { const x = x0 + i * st, a = .07 + .045 * Math.sin(t * .6 + i * 1.7); q.fillStyle = mo ? `rgba(255,236,170,${a})` : `rgba(255,150,80,${a})`; q.beginPath(); q.moveTo(x, 62); q.lineTo(x + 34, 62); q.lineTo(x + 34 + d, yC); q.lineTo(x - 30 + d, yC); q.fill(); } }
        const lamps = { base: [330, 560], cafe: [210, 650], night: [420], retro: [410] }[MAP.id] || []; lamps.forEach((x, i) => { const re = MAP.id === 'retro', fl = re ? (t % 6.4 < .1 || Math.sin(t * 1.3) > .985 ? .1 : 1) : .86 + .14 * Math.sin(t * 2.1 + i * 2); IMG(q, glowW, x, MAP.id === 'cafe' ? 100 : 62, re ? 300 : 120, (DARK ? .34 : .26) * fl, re ? 90 : 110); });
        if (MAP.id === 'retro') { IMG(q, glowR, 122, 110, 20 + Math.sin(t * 3) * 4, .8); IMG(q, glowR, 85, 102, 26, .3 + .25 * Math.sin(t * 2.2)); }
        q.globalCompositeOperation = 'source-over';
        /* 떠다니는 먼지 */
        q.fillStyle = DARK ? 'rgba(255,226,170,.5)' : 'rgba(255,252,236,.8)'; q.beginPath(); for (const p of amb) q.rect(p.x * W + Math.sin(t * .7 + p.ph) * 14, 60 + (p.y * 300 + t * p.v * .5) % 300, 1.8, 1.8); q.fill();
        /* 전자레인지: 안에서 도는 컵 · 노란 불 · 남은 시간 */
        const hum = .8 + .2 * Math.sin(t * 9), wx = mx + 11, wy = my + 12, ww = 84, wh = 51; q.save(); q.beginPath(); q.rect(wx, wy, ww, wh); q.clip(); q.fillStyle = '#5a3208'; q.fillRect(wx, wy, ww, wh); IMG(q, glowGold, wx + 42, wy + 26, 62, hum); const r1 = Math.cos(t * 1.5), cx = wx + 42 + r1 * 9; EL(q, wx + 42, wy + 44, 32, 5, '#8a5a1c'); EL(q, wx + 42, wy + 43, 30, 4, '#e8c070'); q.strokeStyle = '#f0dcb8'; q.lineWidth = 3; q.beginPath(); q.arc(cx + 10 * Math.sin(t * 1.5), wy + 31, 5, 0, 7); q.stroke(); RR(q, cx - 9, wy + 21, 18, 21, 3, GX(q, cx - 9, cx + 9, ['#fff8e6', '#d8b888']));
          q.fillStyle = 'rgba(255,246,220,.7)'; for (let i = 0; i < 3; i++) q.fillRect(cx - 6 + i * 5 + Math.sin(t * 4 + i) * 1.5, wy + 14 - (t * 9 + i * 3) % 8, 1.6, 6); q.drawImage(netK, wx, wy, ww, wh); q.restore();
        q.globalCompositeOperation = 'lighter'; IMG(q, glowGold, mx + 52, my + 92, 96, (DARK ? .3 : .16) * hum, 34); q.globalCompositeOperation = 'source-over'; const s = Math.ceil(mwLeft); if (s !== numS) { numS = s; numQ.clearRect(0, 0, 26, 14); TX(numQ, `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 13, 7.5, 11, '#6affb8', 'center', 700); } q.drawImage(numK, mx + 105, my + 12.5, 26, 14); };
      /* 어둠(마지막 잔 · 결과) · 시간 임박 테두리: 한 번만 구움 */
      const [dimK, dq] = mk(W, H); dimK.className = 'puk-dim'; { const e = dq.createRadialGradient(426, 270, 70, 426, 270, 470); e.addColorStop(0, 'rgba(10,6,16,.12)'); e.addColorStop(.35, 'rgba(10,6,16,.58)'); e.addColorStop(1, 'rgba(6,4,12,.92)'); dq.fillStyle = e; dq.fillRect(0, 0, W, H); }
      const hurK = h('canvas', { class: 'puk-hur', width: 426, height: 274 }); { const q = hurK.getContext('2d'); q.scale(.5, .5); for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 48, 0, 96, 0, 48, W, 48], [0, H, 0, H - 44, 0, H - 44, W, 44], [0, 0, 60, 0, 0, 48, 60, H], [W, 0, W - 60, 0, W - 60, 48, 60, H]]) { const gr = q.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,50,40,.6)'); gr.addColorStop(1, 'rgba(255,50,40,0)'); q.fillStyle = gr; q.fillRect(rx, ry, rw, rh); } }

      /* ---------- 구워 두는 조각: 별 · 물방울 · 글자 ---------- */
      const starK = (() => { const [k, q] = mk(48, 48); IMG(q, glowGold, 24, 24, 22, .7); q.fillStyle = '#fffdf0'; q.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? 3.4 : 20; q.lineTo(24 + Math.cos(a) * r, 24 + Math.sin(a) * r); } q.closePath(); q.fill(); return k; })();
      const flakeK = (() => { const [k, q] = mk(30, 30); q.translate(15, 15); q.lineCap = 'round'; for (const [cc, lw] of [['#2a5a8a', 5], ['#e8f8ff', 2.4]]) for (let i = 0; i < 6; i++) { q.rotate(Math.PI / 3); LN(q, [[0, 0], [0, -11]], cc, lw); LN(q, [[-3.6, -10], [0, -6.4], [3.6, -10]], cc, lw); } return k; })();
      const dropK = [['#f4fcff', '#5ab4ee', '#1a4a7a'], ['#ffe6c0', '#a8703f', '#3a1f0c']].map(cc => { const [k, q] = mk(20, 26); q.beginPath(); q.moveTo(10, 2); q.bezierCurveTo(12, 9, 18, 12, 18, 17); q.arc(10, 17, 8, 0, Math.PI); q.bezierCurveTo(2, 12, 8, 9, 10, 2); q.closePath(); q.fillStyle = G2(q, 2, 25, cc.slice(0, 2)); q.fill(); q.strokeStyle = cc[2]; q.lineWidth = 1.6; q.stroke(); EL(q, 7, 16, 1.8, 3.2, 'rgba(255,255,255,.9)'); return k; });
      const beanK = (() => { const [k, q] = mk(22, 28); EL(q, 11, 14, 8.6, 11.6, '#2a1408'); EL(q, 11, 14, 7, 10, '#7a4520'); EL(q, 8.6, 9.6, 2.2, 3.6, 'rgba(255,220,170,.55)'); q.strokeStyle = '#2a1408'; q.lineWidth = 2.2; q.beginPath(); q.moveTo(11.5, 4.6); q.bezierCurveTo(6.6, 11, 15.6, 16, 10.6, 23.4); q.stroke(); return k; })();
      const txtK = (s, px, col, lw, glow) => { const q0 = lq; F(q0, px); const w = q0.measureText(s).width + 44, hh = px * 2, [k, q] = mk(w, hh); if (glow) q.drawImage(glowGold, 0, 0, w, hh); F(q, px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = '#1c0f06'; q.lineWidth = lw || 7; q.strokeText(s, w / 2, hh / 2 + 2); q.strokeText(s, w / 2, hh / 2); q.fillStyle = Array.isArray(col) ? G2(q, hh / 2 - px * .5, hh / 2 + px * .5, col) : col; q.fillText(s, w / 2, hh / 2); return { k, w, hh }; };
      const labs = [], stars = [], ells = [], drops2 = [], beans = [];
      const lab = (s, x, y, px, col, life, o) => { o = o || {}; const b = txtK(s, px, col, o.lw, o.glow); labs.push(Object.assign(b, { x, y, t: 0, life: life || 1.2, dl: o.dl || 0 })); };
      const star = (x, y, s, dl, life) => { if (stars.length < 70) stars.push({ x, y, s: s || 12, t: -(dl || 0), life: life || .6, r: rs(-.3, .3) }); };
      const ell = (x, y, rx, col, dl, life, w2) => ells.push({ x, y, rx, col: col || '255,214,110', t: -(dl || 0), life: life || .7, w: w2 || 7 });
      const bean = (x, y) => { if (beans.length < 24) beans.push({ x, y, vx: rs(-60, 60), vy: rs(-210, -130), t: 0, r: rs(0, 6), vr: rs(-5, 5) }); };
      const drop2 = (x, y, vx, vy, k, s) => { if (drops2.length < 80) drops2.push({ x, y, vx, vy, k: k || 0, s: s || 1 }); };

      /* ---------- 커피 향 곡선(컵 입구보다 위에만) ---------- */
      const AR = DARK ? '255,232,190' : '150,92,44';
      const aroma = (x, y, a, s, ph, lit) => { if (a < .03) return; const hh = 62 * s; g.lineCap = 'round'; for (const [rgb, al, lw] of lit ? [['255,236,204', .34, 5], ['255,250,240', .7, 1.8]] : [[AR, .62, 4.4], ['255,255,255', .5, 1.6]]) { const gr = g.createLinearGradient(0, y, 0, y - hh); gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(.32, `rgba(${rgb},${al * cl01(a)})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.strokeStyle = gr; g.lineWidth = lw * s; g.beginPath(); for (let i = -1; i < 2; i++) if (i || !lit) for (let k = 0; k <= 12; k++) { const u = k / 12, px = x + i * (lit ? 34 : 19) * s + Math.sin(u * 5.6 - t * 2.4 + i * 1.9 + (ph || 0)) * (3 + u * 9) * s, py = y - u * hh * (i ? .82 : 1); if (k) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); } g.lineCap = 'butt'; };

      /* ---------- 라떼 무늬 3종(위에서 본 커피 · 3D 수면에도 같은 그림) ---------- */
      const latteK = [0, 1, 2].map(n => { const [k, q] = mk(128, 128); q.beginPath(); q.arc(64, 64, 64, 0, 7); q.clip(); const e = q.createRadialGradient(64, 60, 6, 64, 64, 64); e.addColorStop(0, '#b87a42'); e.addColorStop(.62, '#8f5526'); e.addColorStop(.9, '#c89258'); e.addColorStop(1, '#ecd0a0'); q.fillStyle = e; q.fillRect(0, 0, 128, 128);
        q.strokeStyle = 'rgba(240,208,160,.35)'; q.lineWidth = 2; for (let i = 0; i < 5; i++) { q.beginPath(); q.arc(64, 64, 46 + i * 3.4, i, i + 3.6); q.stroke(); } q.fillStyle = '#fff3dc'; q.strokeStyle = '#fff3dc'; q.lineJoin = 'round'; q.lineCap = 'round';
        const heart = (x, y, s) => { q.beginPath(); q.moveTo(x, y + 24 * s); q.bezierCurveTo(x - 40 * s, y - 4 * s, x - 22 * s, y - 34 * s, x, y - 13 * s); q.bezierCurveTo(x + 22 * s, y - 34 * s, x + 40 * s, y - 4 * s, x, y + 24 * s); q.fill(); };
        if (n === 0) { heart(64, 68, 1.25); q.fillStyle = 'rgba(176,112,58,.55)'; heart(64, 66, .74); q.fillStyle = '#fff3dc'; heart(64, 65, .46); }
        else if (n === 1) { q.lineWidth = 6.4; for (let i = 0; i < 6; i++) { const y = 98 - i * 13, w = 34 - i * 4; q.beginPath(); q.moveTo(64 - w, y - 15); q.quadraticCurveTo(64 - w * .5, y + 1, 64, y + 3); q.quadraticCurveTo(64 + w * .5, y + 1, 64 + w, y - 15); q.stroke(); } q.lineWidth = 3; q.beginPath(); q.moveTo(64, 24); q.lineTo(64, 108); q.stroke(); heart(64, 26, .42); }
        else { for (let i = 0; i < 4; i++) { const y = 92 - i * 17, r = 33 - i * 6; q.lineWidth = 8; q.beginPath(); q.arc(64, y - 12, r, .25, Math.PI - .25); q.stroke(); } heart(64, 32, .55); }
        return k; });
      let art = null; const latte = (n, x, y, perfect, rim) => { art = { n: n % 3, x, y, t: 0, p: perfect, rim: rim || '#fff', off: 0 }; };
      const drawArt = dt => { if (!art) return; art.t += dt; const a = art, out = a.off ? cl01((a.t - a.off) / .22) : 0; if (out >= 1) { art = null; return; } const k = eBack(a.t / .28) * (1 - out), R0 = 56, rv = eOut((a.t - .12) / .5); if (k <= .01) return; g.save(); g.translate(a.x, a.y - out * 20); g.scale(k, k); EL(g, 3, 8, R0 + 10, R0 + 8, 'rgba(0,0,0,.35)'); if (a.p) { g.save(); g.rotate(t * .7); g.fillStyle = 'rgba(255,214,110,.75)'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-5, R0 + 6); g.lineTo(5, R0 + 6); g.lineTo(0, R0 + 22 + Math.sin(t * 6 + i) * 4); g.fill(); } g.restore(); }
        EL(g, 0, 0, R0 + 9, R0 + 9, a.p ? '#8a5a12' : '#2c1a0e'); EL(g, 0, 0, R0 + 6.5, R0 + 6.5, a.p ? '#ffd76a' : a.rim); EL(g, 0, 0, R0, R0, '#5a3214'); g.save(); g.beginPath(); g.arc(0, 0, Math.max(.1, (R0 - 1) * rv), 0, 7); g.clip(); g.rotate((1 - rv) * -2.4); g.drawImage(latteK[a.n], -R0, -R0, R0 * 2, R0 * 2); g.restore(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R0 - 5, -2.5, -1.7); g.stroke(); g.restore(); };

      /* ---------- 변칙 알림판(정수기 머리 자리 — 컵과 표시선은 가리지 않음) ---------- */
      const evIcon = (q, k) => { const dropP = (x, y, s, f) => { q.beginPath(); q.moveTo(x, y - 14 * s); q.bezierCurveTo(x + 3 * s, y - 5 * s, x + 11 * s, y, x + 11 * s, y + 5 * s); q.arc(x, y + 5 * s, 11 * s, 0, Math.PI); q.bezierCurveTo(x - 11 * s, y, x - 3 * s, y - 5 * s, x, y - 14 * s); q.closePath(); q.fillStyle = f || G2(q, y - 14 * s, y + 16 * s, ['#e8f8ff', '#3f9ae6']); q.fill(); q.strokeStyle = '#16304e'; q.lineWidth = 2; q.stroke(); };
        const cupP = (x, y, s, dash) => { q.beginPath(); q.moveTo(x - 11 * s, y - 13 * s); q.lineTo(x + 11 * s, y - 13 * s); q.lineTo(x + 8 * s, y + 13 * s); q.lineTo(x - 8 * s, y + 13 * s); q.closePath(); if (dash) q.setLineDash([3, 3]); else { q.fillStyle = G2(q, y - 13 * s, y + 13 * s, ['#fff', '#e0c8a0']); q.fill(); } q.strokeStyle = dash ? '#fff' : '#3a1f0a'; q.lineWidth = 2; q.stroke(); q.setLineDash([]); };
        const chev = (x, y, d, col) => { q.strokeStyle = col; q.lineWidth = 4; q.lineCap = 'round'; for (let i = 0; i < 2; i++) { q.beginPath(); q.moveTo(x - 6, y + i * 9 * d + 4 * d); q.lineTo(x, y + i * 9 * d - 3 * d); q.lineTo(x + 6, y + i * 9 * d + 4 * d); q.stroke(); } q.lineCap = 'butt'; };
        if (k === 'up') { dropP(-6, 0, .95); chev(14, -2, 1, '#ffe27a'); } else if (k === 'down') { dropP(-6, 0, .8); chev(14, 2, -1, '#bfe6ff'); } else if (k === 'small') { cupP(0, 0, 1.5, true); cupP(0, 5, .95); } else if (k === 'big') { cupP(0, 0, 1.55); cupP(0, 6, .95, true); }
        else if (k === 'tgt') { cupP(0, 0, 1.45); LN(q, [[-13, -7], [13, -7]], '#c8b8a0', 3); LN(q, [[-12, 7], [12, 7]], '#ff3426', 3.6); chev(20, 0, -1, '#ffe27a'); } else if (k === 'conc') { cupP(0, 0, 1.45); q.fillStyle = '#3a1c0a'; q.beginPath(); q.moveTo(-13, 6); q.lineTo(13, 6); q.lineTo(11, 18); q.lineTo(-11, 18); q.fill(); dropP(0, -13, .55, '#5a2e12'); } else if (k === 'preheat') { q.lineCap = 'round'; LN(q, [[-8, -14], [-8, 8]], '#fff', 9); LN(q, [[-8, -4], [-8, 8]], '#ff5a3a', 5); EL(q, -8, 12, 8, 8, '#fff'); EL(q, -8, 12, 6, 6, '#ff5a3a'); q.beginPath(); q.moveTo(12, -14); q.bezierCurveTo(24, 0, 20, 12, 11, 13); q.bezierCurveTo(2, 12, 6, 0, 12, -14); q.fillStyle = G2(q, -14, 13, ['#ffe27a', '#ff6a2a']); q.fill(); q.lineCap = 'butt'; }
        else { q.lineCap = 'round'; for (const [y, cc] of [[-9, '#e8f8ff'], [1, '#8fd4ff'], [11, '#ffe27a']]) { q.strokeStyle = cc; q.lineWidth = 4; q.beginPath(); for (let x = -18; x <= 18; x += 2) q.lineTo(x, y + Math.sin(x / 4.4) * 4); q.stroke(); } q.lineCap = 'butt'; } };
      let ban = null; const banner = (k, title, line, hot2) => { const [cc, q] = mk(424, 66); RR(q, 5, 7, 414, 54, 13, 'rgba(0,0,0,.35)'); RR(q, 4, 4, 416, 54, 13, G2(q, 4, 58, hot2 ? ['#ffb14a', '#e0542a', '#8a1f14'] : ['#6a4a8a', '#3a2a5a', '#22183c']), '#1c0d08', 3); q.save(); q.beginPath(); q.roundRect(6, 6, 412, 50, 11); q.clip(); q.fillStyle = 'rgba(0,0,0,.2)'; for (let x = 350; x < 450; x += 22) { q.beginPath(); q.moveTo(x, 6); q.lineTo(x + 11, 6); q.lineTo(x - 15, 58); q.lineTo(x - 26, 58); q.fill(); } q.fillStyle = 'rgba(255,255,255,.2)'; q.fillRect(6, 6, 412, 18); q.restore(); RR(q, 10, 9, 56, 44, 9, 'rgba(20,10,20,.5)', 'rgba(255,255,255,.35)', 1.6); q.save(); q.translate(38, 31); if (k) evIcon(q, k); else { EL(q, 0, 0, 16, 16, '#ffd36b'); TX(q, '3', 0, 1, 22, '#3a1f0a'); } q.restore();
          const w1 = fitPx(q, title, 336, 19), w2 = fitPx(q, line, 336, 14); q.textAlign = 'left'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = 'rgba(40,10,6,.85)'; F(q, w1); q.lineWidth = 4; q.strokeText(title, 78, 20); q.fillStyle = '#fff6c8'; q.fillText(title, 78, 20); F(q, w2); q.lineWidth = 3; q.strokeText(line, 78, 42); q.fillStyle = '#fff'; q.fillText(line, 78, 42); ban = { k: cc, t: 0, off: 0, hot: hot2 }; };
      const banOff = () => { if (ban && !ban.off) ban.off = ban.t; };
      const drawBan = dt => { if (!ban) return; ban.t += dt; const o = ban.off ? cl01((ban.t - ban.off) / .25) : 0; if (o >= 1) { ban = null; return; } const k = eBack(ban.t / .26), sh = ban.hot && ban.t < .5 ? Math.sin(ban.t * 70) * 3 * (1 - ban.t * 2) : 0; g.save(); g.globalAlpha = 1 - o; g.translate(426 + sh, 85 - o * 16); g.scale(k, k); g.drawImage(ban.k, -204, -32, 408, 63.5); g.restore(); };

      /* ---------- 지부장 화상 화면(작은 태블릿) ---------- */
      const vcv = h('canvas', { width: 304, height: 168 }), vq = vcv.getContext('2d'), cap = h('p', null, '물은 딱 표시선까지'), callEl = h('div', { class: 'puk-call' }, h('h5', null, h('u'), '지부장 화상 대기'), vcv, cap); let face = 'idle', faceT = 0, vAcc = 9, vj = 0;
      const callBg = (ww, hh, red) => { const [k, q] = mk(ww, hh); q.fillStyle = G2(q, 0, hh, red ? ['#6a2622', '#a04a34'] : ['#33507e', '#7a9cc4']); q.fillRect(0, 0, ww, hh); for (let i = 0; i < 5; i++) { q.fillStyle = 'rgba(255,255,255,.1)'; q.fillRect(6 + i * ww / 5, 0, ww / 5 - 5, hh * .78); } for (const x of [6, ww - 30]) { q.fillStyle = 'rgba(30,20,20,.55)'; q.fillRect(x, hh * .2, 24, hh * .8); for (let i = 0; i < 4; i++) { q.fillStyle = ['#c0504d', '#e0a94a', '#4f81bd', '#7fb069'][i]; q.fillRect(x + 3 + i * 5, hh * .3, 4, 14); q.fillRect(x + 3 + i * 5, hh * .55, 4, 14); } } return k; }, bgA = callBg(152, 84), bgB = callBg(152, 84, true);
      const say = (s, f, d) => { cap.textContent = s; face = f || 'idle'; faceT = d || 2; vj = 1; vAcc = 9; callEl.classList.remove('hit'); void callEl.offsetWidth; callEl.classList.add('hit'); };
      const callStep = dt => { faceT -= dt; vj = Math.max(0, vj - dt * 2.4); if (faceT <= 0 && face !== 'idle') { face = 'idle'; vAcc = 9; } vAcc += dt; if (vAcc < .06) return; vAcc = 0; const q = vq, bu = bustOf(FACES[face], face, BUSTD, BUSTH); q.setTransform(2, 0, 0, 2, 0, 0); q.drawImage(face === 'angry' || face === 'shock' ? bgB : bgA, 0, 0, 152, 84); if (bu) q.drawImage(bu.c, 76 - BUSTD / 2 - bu.x + (face === 'angry' ? Math.sin(t * 40) * 1.3 : 0), 3 + Math.sin(t * 1.6) - Math.abs(Math.sin(vj * 7)) * vj * 5, bu.w, bu.h); q.fillStyle = 'rgba(255,255,255,.08)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(60, 0); q.lineTo(20, 84); q.lineTo(0, 84); q.fill(); q.fillRect(0, (t * 30) % 84, 152, 5); };

      /* ---------- 성공: 지부장이 한 모금 · 기록 · 도장 ---------- */
      let win = null, mag = null, wave = null, cold = 0, bigBg = null;
      const mug = (() => { const [k, q] = mk(64, 54); q.lineWidth = 7; q.strokeStyle = '#1d1b22'; q.beginPath(); q.arc(47, 26, 11, -1.7, 1.7); q.stroke(); q.lineWidth = 3.6; q.strokeStyle = '#f4efe4'; q.stroke(); RR(q, 8, 6, 38, 42, 8, GX(q, 8, 46, ['#ffffff', '#f4ead8', '#c8b498']), '#1d1b22', 2.6); EL(q, 27, 8, 17, 3.6, '#7a4a22'); RR(q, 14, 20, 26, 15, 4, '#c8302a'); TX(q, '지력', 27, 28, 11, '#fff', 'center'); return k; })();
      const bossBig = wt => { const k = eBack((wt - .5) / .35); if (wt <= .5 || k <= 0) return; const x = 16, y = 70, up = eOut((wt - 1.15) / .4) - eOut((wt - 2.15) / .35), f = wt < 1.1 ? 'sus' : wt < 2.15 ? 'idle' : 'smug', bu = bustOf(FACES[f], f + 'L', 112, 64), bob = Math.sin(t * 2) * 1.2 - (wt > 2.3 ? Math.abs(Math.sin(t * 8)) * 3 : 0);
        g.save(); g.translate(x + 98, y + 94); g.scale(k, k); g.translate(-98, -94); RR(g, 4, 7, 196, 190, 12, 'rgba(0,0,0,.4)'); RR(g, 0, 0, 196, 190, 12, '#17181f', '#ffd36b', 3); if (!bigBg) bigBg = callBg(188, 136); g.save(); g.beginPath(); g.rect(4, 24, 188, 134); g.clip(); g.drawImage(bigBg, 4, 24, 188, 136); if (wt > 2.15) IMG(g, glowGold, 98, 90, 100, .5); if (bu) g.drawImage(bu.c, 98 - 56 - bu.x, 34 + bob, bu.w, bu.h);
        { const mx = 103, my = 194 - up * 62 + (wt > 2.3 ? bob : 0); g.lineCap = 'round'; for (const [cc, lw] of [['#1d1b22', 32], [bu ? bu.shirt : '#43569a', 27]]) { g.strokeStyle = cc; g.lineWidth = lw; g.beginPath(); g.moveTo(190, 192); g.quadraticCurveTo(168, 176 - up * 14, mx + 36, my + 10); g.stroke(); } g.lineCap = 'butt'; g.drawImage(mug, mx - 27, my - 27, 64, 54); RR(g, mx + 13, my - 9, 21, 23, 8, G2(g, my - 9, my + 14, ['#f0b48c', '#d8926c']), '#1d1b22', 2.4); g.strokeStyle = 'rgba(90,40,20,.6)'; g.lineWidth = 1.4; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(mx + 14, my - 9 + i * 5.7); g.lineTo(mx + 26, my - 9 + i * 5.7); g.stroke(); } if (up < .5) aroma(mx - 5, my - 24, .9, .5, 1); } g.restore();
        EL(g, 15, 14, 4.5, 4.5, '#ff5a4a'); TX(g, '지부장 화상 연결', 26, 14.5, 13, '#fff', 'left'); TX(g, wt < 1.15 ? '어디 한번 볼까?' : wt < 2.15 ? '후루룩…' : '크으, 이 맛이야!', 98, 174.5, 15, '#ffe9b0'); g.restore(); };
      const listK = o => { const [k, q] = mk(200, 190); RR(q, 4, 7, 192, 182, 12, 'rgba(0,0,0,.35)'); RR(q, 2, 2, 192, 182, 12, G2(q, 2, 184, ['#fffaf0', '#f0dcb8']), '#3a1f0a', 3); RR(q, 2, 2, 192, 30, 12, '#4a2a12'); q.fillStyle = '#4a2a12'; q.fillRect(3.5, 20, 189, 12); TX(q, '오늘의 커피 기록', 98, 18, 15, '#ffe08a'); o.forEach((r, i) => { const y = 58 + i * 44; if (i) { q.fillStyle = 'rgba(90,50,20,.22)'; q.fillRect(14, y - 23, 168, 1.4); } EL(q, 25, y, 12, 12, r.p ? '#d8940c' : '#3a9a56'); TX(q, String(i + 1), 25, y + 1, 14, '#fff'); TX(q, r.p ? '완벽!' : '딱 맞음!', 46, y - 9, 16, r.p ? '#b87608' : '#1f7a3c', 'left'); TX(q, `오차 ${r.e}%p`, 46, y + 10, 12.5, '#6b4a2a', 'left'); for (let s = 0; s < (r.p ? 3 : 2); s++) TX(q, '★', 142 + s * 17, y, 16, '#f0b020'); }); return k; };
      const startWin = o => { win = { t: 0, list: listK(o.list), all: o.all }; labs.length = 0; ban = null; };
      const drawWin = dt => { const w = win; w.t += dt; bossBig(w.t); const k2 = eBack((w.t - .7) / .35); if (w.t > .7) { g.save(); g.translate(738, 165); g.scale(k2, k2); g.drawImage(w.list, -98, -95, 200, 190); g.restore(); } stamp(w.all ? '완벽한 커피 3잔!' : '커피 3잔 완성!', true, 426, 108, w.t - .95); };

      /* ---------- 실패 확대경: 3D 화면에서 표시선과 내 수위 근처를 그대로 떠서 키움 ---------- */
      const startMag = o => { const bw = 268, bh = 190, dy = Math.abs(o.yT - o.yF), ch = Math.max(62, Math.min(150, dy * 2.3)), cw = ch * bw / bh, cy = (o.yT + o.yF) / 2, sx = o.x - cw / 2, sy = cy - ch / 2, [k, q] = mk(bw, bh); q.imageSmoothingQuality = 'high'; const kb = o.bg.width / W, k3 = o.c3.width / W; q.fillStyle = '#2a1c14'; q.fillRect(0, 0, bw, bh); try { q.drawImage(o.bg, sx * kb, sy * kb, cw * kb, ch * kb, 0, 0, bw, bh); q.drawImage(o.c3, sx * k3, sy * k3, cw * k3, ch * k3, 0, 0, bw, bh); } catch (e) {} mag = Object.assign({ t: 0, k, bw, bh, z: bh / ch, sy }, o); };
      const drawMag = dt => { const m = mag; m.t += dt; if (m.t < .05) return; const k = eBack((m.t - .05) / .32), X = 22, Y = 132, { bw, bh } = m, yy = y => Math.max(4, Math.min(bh - 4, (y - m.sy) * m.z)), yT = yy(m.yT), yF = yy(m.yF), y1 = yy(m.yHi), y0 = yy(m.yLo), gk = eOut((m.t - .45) / .5);
        g.globalAlpha = cl01(k) * .42; g.fillStyle = '#ffe9b0'; g.beginPath(); g.moveTo(X + bw + 6, Y + 6); g.lineTo(m.x - m.r, Math.min(m.yT, m.yF) - 5); g.lineTo(m.x - m.r, Math.max(m.yT, m.yF) + 5); g.lineTo(X + bw + 6, Y + bh); g.fill(); g.globalAlpha = 1;
        g.save(); g.translate(X + bw / 2, Y + bh / 2); g.scale(k, k); g.translate(-bw / 2, -bh / 2); RR(g, -3, 1, bw + 14, bh + 42, 14, 'rgba(0,0,0,.4)'); RR(g, -8, -8, bw + 16, bh + 46, 14, G2(g, -8, bh + 38, ['#fff6e0', '#e8cfa0']), '#3a1f0a', 3); g.save(); g.beginPath(); g.roundRect(0, 0, bw, bh, 8); g.clip(); g.drawImage(m.k, 0, 0, bw, bh);
        g.fillStyle = `rgba(60,220,110,${.34 + .12 * Math.sin(m.t * 6)})`; g.fillRect(0, y1, bw, Math.max(3, y0 - y1)); g.setLineDash([12, 7]); LN(g, [[0, yT], [bw, yT]], '#5a0a06', 6); LN(g, [[0, yT], [bw, yT]], '#ff4030', 3.4); g.setLineDash([]); LN(g, [[0, yF], [bw * gk, yF]], '#06263e', 6); LN(g, [[0, yF], [bw * gk, yF]], '#7ad4ff', 3.4);
        const cyA = v => Math.max(14, Math.min(bh - 14, v)), chip = (s, x, y, a, b, al) => { F(g, 13); const w = g.measureText(s).width + 16; RR(g, al ? x - w : x, y - 11, w, 22, 7, a, b, 2); TX(g, s, al ? x - w / 2 : x + w / 2, y + 1, 13, '#fff'); };
        chip(`표시선 ${m.pT}%`, bw - 6, cyA(yT), '#c8302a', '#5a0a06', 1); if (gk > .5) chip(`내 커피 ${m.pF}%`, 6, cyA(yF), '#1a6ea8', '#06263e');
        if (gk >= 1 && Math.abs(yT - yF) > 18) { const x = bw / 2, a = yF < yT ? -1 : 1, b = 2 + Math.sin(m.t * 7) * 1.6; LN(g, [[x, yF], [x, yT + a * 8]], '#1c0f06', 9); LN(g, [[x, yF], [x, yT + a * 8]], '#ffd93a', 5); g.fillStyle = '#ffd93a'; g.strokeStyle = '#1c0f06'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, yT + a * b); g.lineTo(x - 9, yT + a * (b + 12)); g.lineTo(x + 9, yT + a * (b + 12)); g.closePath(); g.stroke(); g.fill(); }
        g.restore(); g.strokeStyle = '#3a1f0a'; g.lineWidth = 2; g.beginPath(); g.roundRect(0, 0, bw, bh, 8); g.stroke(); const dv = Math.abs(m.pT - m.pF); TX(g, `${dv}%p ${m.pF < m.pT ? '모자람' : '초과'}`, 6, bh + 19, 17, '#b8261c', 'left'); RR(g, bw - 128, bh + 10, 16, 16, 4, '#49d276', '#17592b', 1.6); TX(g, `성공 구간 ±${m.tol}%p`, bw - 107, bh + 19, 12, '#3a5a2a', 'left'); g.restore(); };
      const waveK = (() => { const [k, q] = mk(284, 160), Y = (x, o) => 16 + o + Math.sin(x / 284 * Math.PI * 4 + o) * 8; for (const [o, cc, a] of [[0, ['#d8a878', '#8a5530'], .55], [14, ['#c08a58', '#6a3c1c'], .92]]) { q.globalAlpha = a; q.beginPath(); q.moveTo(0, 160); for (let x = 0; x <= 284; x += 4) q.lineTo(x, Y(x, o)); q.lineTo(284, 160); q.fillStyle = G2(q, 10, 120, cc); q.fill(); q.strokeStyle = 'rgba(255,240,214,.95)'; q.lineWidth = 3; q.beginPath(); for (let x = 0; x <= 284; x += 4) q.lineTo(x, Y(x, o)); q.stroke(); } return k; })();
      const floatK = (() => { const [k, q] = mk(40, 44); q.beginPath(); q.moveTo(5, 6); q.lineTo(35, 6); q.lineTo(30, 40); q.lineTo(10, 40); q.closePath(); q.fillStyle = GX(q, 5, 35, ['#ffffff', '#e8dcc8']); q.fill(); q.strokeStyle = '#3a1f0a'; q.lineWidth = 2.4; q.stroke(); EL(q, 20, 7, 15, 3.4, '#cdbfa8'); q.fillStyle = '#c8302a'; q.fillRect(9, 20, 22, 6); return k; })();
      const drawWave = dt => { wave.t += dt; const hh = 92 * eOut(wave.t / 1.1), y = H - hh; for (let i = 0; i < 2; i++) { const o = ((t * (i ? -46 : 60)) % 284 + 284) % 284; g.globalAlpha = i ? 1 : .6; for (let x = o - 284; x < W; x += 284) g.drawImage(waveK, x, y - (i ? 0 : 12) + Math.sin(t * 2 + i) * 3, 284, 160); g.globalAlpha = 1; if (!i) for (const [x, s] of [[232, 1], [604, .8], [748, 1.1]]) { g.save(); g.translate(x + Math.sin(t * .9 + x) * 18, y + 2 + Math.sin(t * 2.4 + x) * 5); g.rotate(Math.sin(t * 1.7 + x) * .35); g.drawImage(floatK, -20 * s, -30 * s, 40 * s, 44 * s); g.restore(); } } };
      const drawCold = dt => { cold += dt; const a = cl01(cold / .5); for (let i = 0; i < 26; i++) { const p = amb[i], y = 60 + (p.y * 470 + t * (22 + p.v)) % 470; g.save(); g.translate(p.x * W + Math.sin(t + p.ph) * 16, y); g.rotate(t * .6 + p.ph); g.globalAlpha = a * .85; const s = 7 + (i % 3) * 3; g.drawImage(flakeK, -s, -s, s * 2, s * 2); g.restore(); } g.globalAlpha = 1; };

      /* ---------- 표시선 빛: 고리 양 끝 바깥에만(컵과 수위 위에는 안 그림) ---------- */
      const lineGlow = (x, y, r, near, beat) => { if (near <= 0) return; const s = 15 + 9 * beat * near, a = near * (.4 + .5 * beat); for (const d of [-1, 1]) { IMG(g, glowR, x + d * (r + 12), y, s, a, s * .6); const x1 = x + d * (r + 7 + 5 * beat); g.fillStyle = '#5a0a06'; g.globalAlpha = near; g.beginPath(); g.moveTo(x1 - d * 2.4, y); g.lineTo(x1 + d * 11, y - 7.6); g.lineTo(x1 + d * 11, y + 7.6); g.fill(); g.fillStyle = beat > .5 ? '#ffb08a' : '#ff5a3e'; g.beginPath(); g.moveTo(x1, y); g.lineTo(x1 + d * 9, y - 5); g.lineTo(x1 + d * 9, y + 5); g.fill(); g.globalAlpha = 1; } };

      const begin = dt => { t += dt; shk = Math.max(0, shk - dt * 10); OX = shk ? rs(-1, 1) * shk : 0; OY = shk ? rs(-.7, .7) * shk : 0; g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H); };
      const end = dt => { if (cold) drawCold(dt); if (wave) drawWave(dt); if (win) { sheetFx(dt); drawFx(dt); drawWin(dt); } if (mag) drawMag(dt); drawArt(dt); drawBan(dt);
        for (let i = ells.length - 1; i >= 0; i--) { const e = ells[i]; e.t += dt; if (e.t < 0) continue; if (e.t > e.life) { ells.splice(i, 1); continue; } const k = e.t / e.life, r = e.rx * (.8 + 1.5 * eOut(k)); g.strokeStyle = `rgba(${e.col},${1 - k})`; g.lineWidth = e.w * (1 - k) + 1; g.beginPath(); g.ellipse(e.x, e.y, r, r * .24, 0, 0, 7); g.stroke(); }
        for (let i = drops2.length - 1; i >= 0; i--) { const d = drops2[i]; d.vy += 620 * dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.y > H + 20) { drops2.splice(i, 1); continue; } g.save(); g.translate(d.x, d.y); g.rotate(Math.atan2(d.vy, d.vx) - Math.PI / 2); g.drawImage(dropK[d.k], -7 * d.s, -9 * d.s, 14 * d.s, 18 * d.s); g.restore(); }
        for (let i = beans.length - 1; i >= 0; i--) { const b = beans[i]; b.t += dt; if (b.t > 1) { beans.splice(i, 1); continue; } b.vy += 330 * dt; b.x += b.vx * dt; b.y += b.vy * dt; g.save(); g.globalAlpha = cl01((1 - b.t) * 4); g.translate(b.x, b.y); g.rotate(b.r + b.vr * b.t); g.drawImage(beanK, -11, -14, 22, 28); g.restore(); }
        if (!win) { sheetFx(dt); drawFx(dt); }
        for (let i = stars.length - 1; i >= 0; i--) { const s = stars[i]; s.t += dt; if (s.t < 0) continue; if (s.t > s.life) { stars.splice(i, 1); continue; } const k = Math.sin(s.t / s.life * Math.PI) * s.s; g.save(); g.translate(s.x, s.y); g.rotate(s.r + s.t * 2); g.drawImage(starK, -k, -k, k * 2, k * 2); g.restore(); }
        for (let i = labs.length - 1; i >= 0; i--) { const l = labs[i]; l.t += dt; const u = l.t - l.dl; if (u < 0) continue; if (u > l.life) { labs.splice(i, 1); continue; } const k = eBack(u / .22) * (1 + .03 * Math.sin(u * 9)), a = cl01((l.life - u) / .22); g.save(); g.globalAlpha = a; g.translate(l.x, l.y - (1 - a) * 14); g.scale(k, k); g.drawImage(l.k, -l.w / 2, -l.hh / 2, l.w, l.hh); g.restore(); } };
      return { cv, bake, live, liveStep, dimK, hurK, callEl, callStep, say, latteK, latte, latteOff: () => { if (art && !art.off) art.off = art.t; }, aroma, lineGlow, lab, star, ell, drop2, bean, banner, banOff, burst2, ring, party, papers, flash2, jingle, begin, end, startWin, startMag, startWave: () => { wave = { t: 0 }; }, startCold: () => { cold = .01; }, shake: v => { shk = Math.max(shk, v); }, view: () => [OX, OY, shk], clearLabs: () => { labs.length = 0; ban = null; }, mk };
    })();

    const el = (tag, cls, kids) => h(tag, { class: cls }, kids);
    const cov = { snd: {}, key: 0, mouse: 0, touch: 0, btn: 0, cancel: 0, rel: 0 };
    const st = { phase: 'intro', n: 0, ci: 0, grades: [], result: null, why: null, whyTxt: '', endT: 0 };

    /* ---------- 소리(음소거 연동, 공통 배경음은 그대로) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate * 2; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, when) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gg = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.value = f; gg.gain.setValueAtTime(vol, t0); gg.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(gg); gg.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const SND = {
      start: () => { tone(523, .07, 'triangle', .035); tone(659, .07, 'triangle', .03, .07); tone(784, .1, 'triangle', .03, .14); },
      press: () => { tone(1500, .025, 'square', .02); noise(.03, 'highpass', 3500, .04); tone(140, .06, 'sine', .06); },
      release: () => { tone(900, .025, 'square', .018); noise(.025, 'highpass', 3000, .03); },
      preheat: () => { noise(.35, 'bandpass', 2400, .04); tone(180, .3, 'sine', .02); },
      pourOn: () => { noise(.12, 'bandpass', 900, .09); tone(320, .05, 'sine', .02); },
      pourOff: () => noise(.1, 'lowpass', 700, .06),
      drip: () => { tone(1400 + Math.random() * 500, .04, 'sine', .035); tone(900, .05, 'sine', .02, .03); },
      cupIn: () => noise(.22, 'bandpass', 600, .06),
      place: () => { tone(220, .06, 'sine', .06); noise(.05, 'lowpass', 500, .1); },
      line: () => { tone(660, .05, 'triangle', .03); tone(880, .06, 'triangle', .03, .06); },
      event: () => { tone(988, .07, 'square', .03); tone(740, .09, 'square', .03, .09); tone(988, .07, 'square', .03, .2); noise(.2, 'bandpass', 1600, .04); },
      last: () => { tone(110, .5, 'sine', .09); tone(165, .5, 'triangle', .03, .05); tone(1568, .2, 'sine', .015, .12); },
      beat: v => { tone(62, .09, 'sine', .05 + .07 * v); tone(52, .11, 'sine', .04 + .05 * v, .12); },
      hush: () => tone(240, .16, 'sine', .02),
      perfect: () => { [1046, 1318, 1568, 2093, 2637].forEach((f, i) => tone(f, .11, 'triangle', .04, i * .06)); noise(.4, 'highpass', 6000, .025, .1); },
      great: n => { const k = Math.pow(1.122, n || 0); tone(880 * k, .08, 'triangle', .04); tone(1318 * k, .14, 'triangle', .04, .07); },
      land: () => { tone(1568, .05, 'triangle', .03); tone(2093, .09, 'triangle', .025, .05); noise(.05, 'lowpass', 500, .08); },
      fail: () => { tone(330, .14, 'sawtooth', .05); tone(247, .24, 'sawtooth', .05, .14); },
      overflow: () => { noise(.9, 'lowpass', 900, .16); tone(160, .4, 'sawtooth', .04); noise(1.4, 'lowpass', 400, .1, .3); },
      zoom: () => { noise(.14, 'bandpass', 2400, .03); tone(500, .06, 'triangle', .03); tone(760, .08, 'triangle', .03, .06); },
      stir: () => { for (let i = 0; i < 3; i++) tone(2400 + i * 300, .03, 'sine', .025, i * .09); },
      win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .1, 'triangle', .045, i * .08)),
      sip: () => { noise(.34, 'bandpass', 1900, .05); noise(.26, 'bandpass', 2500, .045, .4); },
      stamp: () => { noise(.09, 'lowpass', 420, .15); tone(90, .1, 'square', .05); } };
    const snd = (k, a) => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](a); };
    /* 물 붓는 소리: 걸러진 잡음 — 컵이 찰수록 높아짐(귀로도 수위를 느낌) · 정수기 웅웅 */
    const loops = []; let gPour = null, fPour = null, gHum = null;
    try { if (actx) {
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g1 = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = 'bandpass'; fl.frequency.value = 500; fl.Q.value = 2.2; g1.gain.value = 0; s.connect(fl); fl.connect(g1); g1.connect(out()); s.start(); loops.push(s); gPour = g1; fPour = fl;
      const o = actx.createOscillator(), g2 = actx.createGain(); o.type = 'sine'; o.frequency.value = 62; g2.gain.value = 0; o.connect(g2); g2.connect(out()); o.start(); loops.push(o); gHum = g2;
    } } catch (e) {}
    c.cleanup(() => { for (const s of loops) { try { s.stop(); } catch (e) {} } });
    const setLoop = (g, v, k) => { if (!g) return; try { g.gain.setTargetAtTime(opt.muted || c.over ? 0 : v, actx.currentTime, k || .04); } catch (e) {} };

    /* ---------- 카메라: 정면에서 조금 위 · 자동 회전 없음 · 판 내내 고정 ---------- */
    const cam = new T.PerspectiveCamera(25, SW / SH, .1, 60);
    cam.position.set(0, 2.25, 7.6); cam.lookAt(0, 1.02, 0); cam.updateMatrixWorld(true);
    const pv = new T.Vector3(), prj = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x + 1) / 2 * SW, (1 - pv.y) / 2 * SH]; }, proj = v => prj(v.x, v.y, v.z);
    const yC = prj(0, 0, -1.6)[1];

    /* ---------- 화면: 카메라 묶음(벽 · 살아 있는 배경 · 어둠 · 3D · 여기 표시 · 효과) 위에 글자판 ---------- */
    const bgEl = FX.bake(A.bg(MAP.id, { yC }), yC);
    REN.setPixelRatio(low ? 1 : clamp((window.devicePixelRatio || 1) * Math.min(innerWidth / 1280, innerHeight / 720), 1, 2));
    REN.setSize(SW, SH, false); REN.setClearColor(0x000000, 0); REN.domElement.className = 'po-3d';
    const EXPO = TH.exposure * (MAP.id === 'night' ? 1 : .9);
    REN.outputEncoding = T.sRGBEncoding; REN.toneMapping = T.ACESFilmicToneMapping; REN.toneMappingExposure = EXPO; REN.shadowMap.enabled = !low; REN.shadowMap.type = T.PCFSoftShadowMap; REN.shadowMap.autoUpdate = false;
    let shadowT = 9; /* 그림자는 컵이 움직일 때만 다시 계산(가볍게) */
    const timeEl = el('div', 'po-time', '⏱ 16.0');
    const cups3 = [0, 1, 2].map(() => h('i')), cntB = h('b', null, '커피 0 / 3');
    const cardN = h('small', null, '1번째 잔'), cardB = h('b', null, ''), cardC = h('span', { class: 'po-chip calm' }, '변칙 없음'), cardEl = el('div', 'po-card', [cardN, cardB, cardC]);
    const hereEl = el('div', 'po-here off', [h('i'), h('b', null, '여기')]), warnEl = el('div', 'po-warn', '넘친다!');
    const holdBtn = h('button', { type: 'button', class: 'po-hold', disabled: true }, ['꾹 누르기', h('small', null, '누르는 동안 물 · 떼면 판정 · Space')]);
    const msgEl = el('div', 'po-msg', '정수기 준비 중…');
    const camEl = el('div', 'puk-cam', [bgEl, FX.live, FX.dimK, REN.domElement, hereEl, FX.cv]);
    const wrap = el('div', 'po lock', [camEl, FX.hurK,
      el('div', 'po-top', [el('div', 'po-logo', [h('b', null, '지력상사'), h('span', null, '탕비실 커피 심부름')]), el('div', 'po-mis', [h('b', null, '표시선까지만 뜨거운 물을 부어라!'), h('span', null, '누르고 있으면 물이 나옵니다 · 떼는 순간 판정 · 커피 3잔 완성!')]), el('div', 'po-tag', MAP.name), timeEl]),
      el('div', 'po-cnt', [cntB, ...cups3]), cardEl, warnEl, FX.callEl, msgEl, el('div', 'po-bar', [holdBtn])]);
    root.prepend(wrap);
    c.cleanup(() => { try { REN.dispose(); REN.forceContextLoss(); } catch (e) {} });

    /* ---------- 3D: 조명 · 조리대 ---------- */
    const scene = new T.Scene(), lin = K3.lin, trash = [];
    const keep = o => { trash.push(o); return o; };
    try { const ev = low ? null : K3.env(REN); if (ev) scene.environment = keep(ev); } catch (e) {}
    const hemi = new T.HemisphereLight(new T.Color(TH.amb[1]), new T.Color(TH.amb[2]), TH.amb[0]); scene.add(hemi);
    const key = new T.DirectionalLight(new T.Color(TH.key[1]), TH.key[0]); key.position.set(-3.5, 7, 5); scene.add(key);
    if (!low) { key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2, near: 1, far: 20 }); key.shadow.bias = -.0006; key.shadow.normalBias = .02; key.shadow.radius = 3; }
    const fill = new T.DirectionalLight(new T.Color(TH.fill[1]), TH.fill[0]); fill.position.set(4, 3, 3); scene.add(fill);
    const texOf = (cnv, o) => { const t = new T.CanvasTexture(cnv); t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (o && o.rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.rep[0], o.rep[1]); } return keep(t); };
    const mCache = {}, newM = (col, o) => keep(new T.MeshStandardMaterial(Object.assign({ color: lin(col), roughness: .6, metalness: 0 }, o))), M = (col, o) => { if (o && (o.map || o.emissive || o.transparent || o.side)) return newM(col, o); const k = col + JSON.stringify(o || 0); return mCache[k] || (mCache[k] = newM(col, o)); };
    const bakeIn = (grp, skip, into) => { const out = [], root = new T.Group(); grp.updateMatrixWorld(true); grp.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && !skip.includes(o)) out.push(o); }); for (const o of out) root.attach(o); K3.bake(root, into); };
    const mesh = (geo, mat, x, y, z, par, sh) => { const m = new T.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); if (sh !== false) m.castShadow = m.receiveShadow = !low; (par || scene).add(m); return m; };
    const box = (w, hh, d) => keep(new T.BoxGeometry(w, hh, d));
    const cyl = (rt, rb, hh, n, open) => keep(new T.CylinderGeometry(rt, rb, hh, n || 32, 1, !!open));
    const rbox = (w, hh, d, r) => K3.rgeo(w, hh, d, r, 3);
    /* 조리대(윗면 y = 0) */
    const ctTop = M('#ffffff', { map: texOf(A.counterTop(MAP.id), { rep: [2, 1] }), roughness: TH.counter === 'marble' ? .25 : .55 });
    const ctFront = M('#ffffff', { map: texOf(A.counterFront(MAP.id), { rep: [2, 1] }), roughness: .7 });
    const ct = mesh(box(14, 1.4, 3.4), [ctFront, ctFront, ctTop, ctFront, ctFront, ctFront], 0, -.7, -.1); ct.castShadow = false;
    mesh(box(14, .05, .06), M(TH.counter === 'marble' ? '#d8d8d4' : '#3a2a1e', { roughness: .4 }), 0, -.02, 1.6, null, false);

    /* ---------- 정수기 5종(공통 기준점: 노즐 물 나오는 점 · 물받이 · 컵 놓는 자리) ---------- */
    const NOZ = new T.Vector3(0, 1.47, 0), CUPY = .075;
    const disp = new T.Group(); scene.add(disp);
    const DSN = {
      steel: { body: M('#c9cdd2', { metalness: .85, roughness: .32 }), trim: M('#8d949c', { metalness: .9, roughness: .25 }), w: 1.38, r: .05, ped: M('#2a2d33', { roughness: .4 }) },
      home:  { body: M('#f4f6f8', { roughness: .28 }), trim: M('#9fd4f5', { roughness: .3 }), w: 1.34, r: .16, ped: M('#6f9cc4', { roughness: .4 }) },
      black: { body: M('#16171b', { roughness: .18, metalness: .2 }), trim: M('#c9a24a', { metalness: .9, roughness: .25 }), w: 1.24, r: .06, ped: M('#0c0c0f', { roughness: .3 }) },
      touch: { body: M('#eceff3', { roughness: .45 }), trim: M('#5b6675', { roughness: .4, metalness: .3 }), w: 1.36, r: .1, ped: M('#56687e', { roughness: .4 }) },
      retro: { body: M('#efe2c2', { roughness: .4 }), trim: M('#d6dbe0', { metalness: .95, roughness: .18 }), w: 1.36, r: .12, ped: M('#b8402f', { roughness: .45 }) } }[DISP.id];
    const BW = DSN.w;
    mesh(rbox(BW, 1.6, .74, DSN.r), DSN.body, 0, .8, -.92, disp);                                  /* 뒤 몸통(아래) */
    mesh(rbox(.13, 1.58, .66, .05), DSN.body, -BW / 2 + .065, .79, -.27, disp); mesh(rbox(.13, 1.58, .66, .05), DSN.body, BW / 2 - .065, .79, -.27, disp); /* 양옆 볼 */
    mesh(rbox(BW, .98, 1.48, DSN.r), DSN.body, 0, 2.02, -.55, disp);                               /* 위 머리(패널 · 노즐) */
    mesh(box(BW - .26, 1.5, .02), DSN.ped, 0, .78, -.55, disp);                                     /* 컵 자리 안쪽 벽 */
    const pW = BW - .2, pH = .64, panelM = keep(new T.MeshStandardMaterial({ map: texOf(A.panel(DISP.id)), roughness: .3, transparent: true }));
    const panel = mesh(keep(new T.PlaneGeometry(pW, pH)), panelM, 0, 2.02, .195, disp, false);
    if (DISP.id === 'steel' || DISP.id === 'black') { mesh(box(BW + .01, .035, 1.49), DSN.trim, 0, 1.55, -.55, disp); mesh(box(BW + .01, .035, .75), DSN.trim, 0, .03, -.92, disp); }
    if (DISP.id === 'retro') { /* 위에 큰 물통(반투명 파랑) */
      const bot = keep(new T.MeshPhysicalMaterial({ color: lin('#7fc4ff'), roughness: .08, transmission: 0, transparent: true, opacity: .55, metalness: 0 }));
      mesh(cyl(.42, .42, .9, 40), bot, 0, 3.0, -.62, disp); mesh(cyl(.16, .42, .22, 40), bot, 0, 2.48, -.62, disp); mesh(cyl(.43, .43, .05, 40), DSN.trim, 0, 2.53, -.62, disp);
      mesh(cyl(.36, .36, .7, 40), M('#3f9ae0', { transparent: true, opacity: .5, roughness: .1 }), 0, 2.88, -.62, disp, false); }
    if (DISP.id === 'touch') { const scr = mesh(keep(new T.PlaneGeometry(pW * .42, pH * .3)), keep(new T.MeshBasicMaterial({ color: 0x7ef0c8, transparent: true, opacity: .0, toneMapped: false })), 0, 2.02 + pH * (.5 - 60 / 256), .197, disp, false); scr.userData.glow = 1; }
    /* 버튼(누르는 동안 온수 버튼 불빛) · 상태등 */
    const BY = { steel: 118, home: 118, retro: 118, black: 140, touch: 165 }[DISP.id];
    const toPan = (px, py) => [(px / 512 - .5) * pW, 2.02 + (.5 - py / 256) * pH];
    const btnGeo = DISP.id === 'touch' ? cyl(.075, .075, .012, 28) : DISP.id === 'retro' ? cyl(.08, .09, .07, 28) : rbox(.2, .13, .06, .03);
    const hotM = M('#e5533d', { emissive: lin('#ff3a20'), emissiveIntensity: 0, roughness: .35 }), coldM = M('#2f7fd8', { emissive: lin('#2a7fff'), emissiveIntensity: .05, roughness: .35 });
    const [hx, hy] = toPan(136, BY), [cx2] = toPan(376, BY);
    const hotB = mesh(btnGeo, hotM, hx, hy, .215, disp); const coldB = mesh(btnGeo, coldM, cx2, hy, .215, disp);
    if (DISP.id === 'touch' || DISP.id === 'retro') { hotB.rotation.x = coldB.rotation.x = Math.PI / 2; }
    const ledM = keep(new T.MeshBasicMaterial({ color: 0x45e07a, toneMapped: false })); const [lx, ly] = toPan(256, DISP.id === 'touch' ? 150 : BY);
    const led = mesh(keep(new T.SphereGeometry(.028, 16, 10)), ledM, lx, ly, .21, disp, false);
    const ledGlow = K3.glow(0x45e07a, .28, .5); ledGlow.position.set(lx, ly, .23); disp.add(ledGlow);
    /* 노즐 */
    mesh(cyl(.075, .075, .06, 24), DSN.trim, 0, 1.53, 0, disp); mesh(cyl(.042, .052, .1, 24), DSN.trim, 0, 1.46 + .04, 0, disp); mesh(cyl(.03, .03, .02, 16), M('#222', { roughness: .5 }), 0, 1.445, 0, disp, false);
    /* 물받이(구멍 뚫린 스테인리스) */
    const trayM = M('#ffffff', { map: texOf(A.tray()), metalness: .7, roughness: .3 });
    { const sm = M('#9aa2ab', { metalness: .8, roughness: .3 }); mesh(box(1.1, .07, 1.0), [sm, sm, trayM, sm, sm, sm], 0, .035, -.02, disp); }
    /* 옆면 로고 스티커 · 점검표 */
    const logM = keep(new T.MeshStandardMaterial({ map: texOf(A.label('log')), roughness: .8 }));
    const logP = mesh(keep(new T.PlaneGeometry(.42, .21)), logM, -BW / 2 - .002, .95, -.8, disp, false); logP.rotation.y = -Math.PI / 2;

    bakeIn(disp, [panel, hotB, coldB, led].concat(disp.children.filter(o => o.userData.glow)), disp);

    /* ---------- 소품(지도마다 다른 조합) · 완성 컵 쟁반 ---------- */
    const PROPS = {
      base:    [['bean', -1.15, -.82], ['stack', -1.75, -.8], ['mix', -2.35, -.72], ['coaster', 1.98, 1.12], ['kettle', 2.3, -1.32], ['stir', .98, -1.36]],
      cafe:    [['syrup', -1.12, -.85], ['milk', -1.7, -.8], ['bean', -2.3, -.72], ['spoon', 1.98, 1.12], ['sugar', 2.3, -1.32], ['stack', .98, -1.36]],
      retro:   [['kettle', -1.2, -.85], ['tea', -1.85, -.78], ['sugar', -2.4, -.7], ['tissue', 1.98, 1.12], ['mix', 2.3, -1.32], ['mugs', .98, -1.36]],
      night:   [['mix', -1.2, -.84], ['tissue', -1.85, -.8], ['mugs', -2.4, -.72], ['spoon', 1.98, 1.12], ['stack', 2.3, -1.32], ['stir', .98, -1.36]],
      morning: [['tea', -1.18, -.84], ['bean', -1.8, -.8], ['milk', -2.35, -.72], ['coaster', 1.98, 1.12], ['sleeves', 2.3, -1.32], ['syrup', .98, -1.36]] }[MAP.id];
    const glassM = keep(new T.MeshStandardMaterial({ color: lin('#e8f4f8'), roughness: .06, metalness: 0, transparent: true, opacity: .32 }));
    const PB = {
      bean: (g) => { mesh(cyl(.2, .2, .42, 32), glassM, 0, .21, 0, g); mesh(cyl(.185, .185, .32, 32), M('#4a2a14', { roughness: .85 }), 0, .17, 0, g); mesh(cyl(.21, .21, .07, 32), M('#3a2a22', { roughness: .5 }), 0, .45, 0, g);
        const lb = mesh(cyl(.202, .202, .14, 32, true), keep(new T.MeshStandardMaterial({ map: texOf(A.label('bean')), roughness: .7, side: T.FrontSide })), 0, .22, 0, g, false); lb.rotation.y = -Math.PI / 2; },
      stack: (g) => { mesh(cyl(.17, .17, .74, 28), M('#d6dbe0', { metalness: .8, roughness: .3 }), 0, .37, 0, g); for (let i = 0; i < 5; i++) mesh(cyl(.2, .19, .03, 28), M('#fbf8f2'), 0, .76 + i * .035, 0, g); },
      mix: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('mix')), roughness: .7 })), pl = M('#e8b24a'); mesh(box(.5, .36, .28), [pl, pl, pl, pl, mm, pl], 0, .18, 0, g); for (let i = 0; i < 4; i++) { const s = mesh(box(.05, .2, .012), M(i % 2 ? '#c62f2a' : '#e8b24a'), -.15 + i * .1, .44, .05, g); s.rotation.z = (i - 1.5) * .15; } },
      coaster: (g) => { mesh(cyl(.26, .26, .025, 32), M('#8a5c3a', { roughness: .8 }), 0, .012, 0, g); mesh(cyl(.17, .16, .36, 32), M('#d8e4f0', { roughness: .3 }), 0, .205, 0, g); const hd = mesh(keep(new T.TorusGeometry(.09, .025, 10, 20, Math.PI)), M('#d8e4f0', { roughness: .3 }), .17, .21, 0, g); hd.rotation.z = -Math.PI / 2; mesh(cyl(.15, .15, .01, 28), M('#6b3f22'), 0, .37, 0, g, false); },
      kettle: (g) => { const pts = [[0, 0], [.26, 0], [.3, .06], [.3, .36], [.22, .48], [.08, .52], [0, .52]].map(p => new T.Vector2(p[0], p[1])); mesh(keep(new T.LatheGeometry(pts, 32)), M('#d6dbe0', { metalness: .9, roughness: .2 }), 0, 0, 0, g);
        const sp = mesh(cyl(.03, .05, .3, 12), M('#d6dbe0', { metalness: .9, roughness: .2 }), -.33, .3, 0, g); sp.rotation.z = Math.PI / 3.2; const hd = mesh(keep(new T.TorusGeometry(.16, .03, 10, 24, Math.PI)), M('#2a2a2e', { roughness: .4 }), 0, .52, 0, g); mesh(cyl(.06, .06, .05, 16), M('#2a2a2e'), 0, .54, 0, g); },
      stir: (g) => { mesh(cyl(.11, .1, .3, 24), M('#2B3A55', { roughness: .5 }), 0, .15, 0, g); for (let i = 0; i < 9; i++) { const s = mesh(box(.012, .42, .012), M(i % 3 ? '#c9a26a' : '#f4f4f4', { roughness: .7 }), (i % 3 - 1) * .04, .38, (Math.floor(i / 3) - 1) * .04, g); s.rotation.z = (i % 3 - 1) * .12; s.rotation.x = (Math.floor(i / 3) - 1) * .12; } },
      syrup: (g) => { const pts = [[0, 0], [.14, 0], [.15, .05], [.15, .42], [.08, .5], [.05, .56], [0, .56]].map(p => new T.Vector2(p[0], p[1])); mesh(keep(new T.LatheGeometry(pts, 28)), M('#3a1e10', { roughness: .15, transparent: true, opacity: .9 }), 0, 0, 0, g);
        mesh(cyl(.02, .02, .14, 10), M('#111'), 0, .63, 0, g); mesh(box(.14, .04, .05), M('#111'), .06, .71, 0, g); const lb = mesh(cyl(.152, .152, .16, 28, true), keep(new T.MeshStandardMaterial({ map: texOf(A.label('syrup')), roughness: .6 })), 0, .22, 0, g, false); lb.rotation.y = -Math.PI / 2; },
      milk: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('milk')), roughness: .7 })), wh = M('#f6f8fb'); mesh(box(.28, .5, .28), [wh, wh, wh, wh, mm, mm], 0, .25, 0, g); const rf = mesh(keep(new T.CylinderGeometry(.0, .2, .14, 4, 1)), wh, 0, .57, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, .02 / .2 * 7); },
      sugar: (g) => { mesh(cyl(.16, .16, .26, 28), glassM, 0, .13, 0, g); for (let i = 0; i < 6; i++) mesh(box(.07, .07, .07), M('#ffffff', { roughness: .9 }), (i % 3 - 1) * .08, .05 + Math.floor(i / 3) * .075, (i % 2 - .5) * .06, g); mesh(cyl(.17, .17, .05, 28), M('#c0504d', { roughness: .4 }), 0, .285, 0, g); },
      tea: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('tea')), roughness: .7 })), gr = M('#7fb069'); mesh(box(.46, .26, .2), [gr, gr, gr, gr, mm, gr], 0, .13, 0, g); },
      tissue: (g) => { const mm = keep(new T.MeshStandardMaterial({ map: texOf(A.label('tissue')), roughness: .8 })), bl = M('#e5eef7'); mesh(box(.5, .2, .26), [bl, bl, bl, bl, mm, bl], 0, .1, 0, g); const t = mesh(keep(new T.ConeGeometry(.08, .14, 4)), M('#ffffff', { roughness: .95 }), 0, .26, 0, g); t.rotation.y = .3; },
      spoon: (g) => { mesh(cyl(.24, .19, .03, 32), M('#f4f2ee', { roughness: .3 }), 0, .015, 0, g); const s = mesh(box(.34, .012, .035), M('#d6dbe0', { metalness: .9, roughness: .2 }), .02, .04, .02, g); s.rotation.y = .5; const b = mesh(keep(new T.SphereGeometry(.05, 16, 8)), M('#d6dbe0', { metalness: .9, roughness: .2 }), -.13, .04, -.07, g); b.scale.set(1, .3, .7); },
      mugs: (g) => { for (const [x, z, col] of [[-.12, 0, '#f2a7b8'], [.14, .06, '#9fd4f5']]) { mesh(cyl(.13, .12, .28, 28), M(col, { roughness: .3 }), x, .14, z, g); const hd = mesh(keep(new T.TorusGeometry(.07, .02, 8, 16, Math.PI)), M(col, { roughness: .3 }), x + .13, .15, z, g); hd.rotation.z = -Math.PI / 2; } },
      sleeves: (g) => { for (let i = 0; i < 6; i++) { const s = mesh(cyl(.2, .19, .1, 28, true), M('#c79a62', { roughness: .85, side: T.DoubleSide }), (i % 2) * .02, .05 + i * .03, 0, g); s.scale.set(1, .6, .55); } } };
    const propG = new T.Group(); scene.add(propG);
    for (const [k, x, z] of PROPS) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = (x * 1.7) % .6 - .3; PB[k](g); propG.add(g); const sh = K3.ao(.7, .6, .35); sh.position.set(x, .003, z); scene.add(sh); }
    bakeIn(propG, [], scene);
    /* 완성 컵 쟁반 */
    const SLOT = [new T.Vector3(1.22, .045, -.02), new T.Vector3(1.98, .045, -.52)];
    mesh(rbox(1.72, .045, 1.12, .02), M(MAP.id === 'night' ? '#4a3a30' : '#a8744a', { roughness: .5 }), 1.62, .0225, -.27);

    /* ---------- 컵(PO_DATA 단면 그대로) ---------- */
    const tFoam = texOf(A.foam()), tSteam = texOf(A.steam()), latteT = FX.latteK.map(k => texOf(k));
    const spillT = texOf((() => { const k = document.createElement('canvas'); k.width = 512; k.height = 256; const q = k.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, 512, 118); let x = 0, i = 0; while (x < 512) { const w = 14 + (i * 37 % 26), l = 30 + (i * 53 % 74); q.beginPath(); q.roundRect(x, 100, w - 3, l, 8); q.fill(); x += w + (i % 3) * 5; i++; } return k; })()); spillT.repeat.set(1, .5);
    const bubG = keep(new T.CircleGeometry(.014, 12));
    function buildCup(cup) {
      const cp = D.cupById(cup.cup), g = new T.Group(), H = D.innerH(cp), NS = 56, glass = !cp.opaque;
      const tx = A.cupTex(cp), tex = texOf(tx.c);
      /* 바깥 벽(바닥~입구 · 고르게 나눠서 텍스처 v = 높이 비율) */
      const op = []; for (let i = 0; i <= 24; i++) { const y = cp.h * i / 24; op.push(new T.Vector2(D.outerR(cp, y), y)); }
      const outGeo = keep(new T.LatheGeometry(op, NS, -Math.PI, Math.PI * 2));
      const outM = keep(glass ? new T.MeshStandardMaterial({ map: tex, color: lin('#ffffff'), transparent: true, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false })
        : new T.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: .02, roughness: cp.kind === 'mug' ? .22 : .7, envMapIntensity: cp.kind === 'mug' ? 1 : .4 }));
      const outer = mesh(outGeo, outM, 0, 0, 0, g); outer.renderOrder = 2;
      /* 안쪽 벽: 먼 쪽만 보이게(BackSide) — 수위창 너머로 액체와 안쪽 벽이 보임 */
      const ip = []; for (let i = 0; i <= 16; i++) { const y = H * i / 16; ip.push(new T.Vector2(D.innerR(cp, y), cp.base + y)); }
      const inM = keep(glass ? new T.MeshStandardMaterial({ color: lin('#e8f4f8'), transparent: true, opacity: .26, roughness: .05, side: T.BackSide, depthWrite: false })
        : new T.MeshStandardMaterial({ color: lin(cp.inner), roughness: .75, side: T.BackSide }));
      const inner = mesh(keep(new T.LatheGeometry(ip, NS)), inM, 0, 0, 0, g, false); inner.receiveShadow = !low; inner.renderOrder = 1;
      const botM = glass ? keep(new T.MeshStandardMaterial({ color: lin('#dcecf2'), transparent: true, opacity: .45, roughness: .1 })) : inM.clone(); if (!glass) { botM.side = T.FrontSide; keep(botM); }
      const ib = mesh(keep(new T.CircleGeometry(D.innerR(cp, 0), NS)), botM, 0, cp.base + .001, 0, g, false); ib.rotation.x = -Math.PI / 2;
      if (glass) mesh(cyl(D.outerR(cp, 0) - .004, D.outerR(cp, 0) - .004, cp.base, NS), botM, 0, cp.base / 2, 0, g, false);
      else { const bb = mesh(keep(new T.CircleGeometry(D.outerR(cp, 0), NS)), M(cp.body), 0, .002, 0, g, false); bb.rotation.x = Math.PI / 2; }
      /* 입구 테두리 · 손잡이 */
      const rim = mesh(keep(new T.TorusGeometry(D.outerR(cp, cp.h) - cp.wall / 2, cp.kind === 'paper' ? .013 : Math.max(.012, cp.wall / 2), 8, NS)), glass ? M('#ffffff', { roughness: .05, transparent: true, opacity: .75 }) : M(cp.rim, { roughness: .4 }), 0, cp.h, 0, g); rim.rotation.x = Math.PI / 2;
      if (cp.handle) { const hd = mesh(keep(new T.TorusGeometry(.2, .05, 14, 28, Math.PI)), M(cp.body, { roughness: .22 }), D.outerR(cp, cp.h * .52) + .02, cp.h * .52, 0, g); hd.rotation.z = -Math.PI / 2; const pv0 = new T.Group(); pv0.rotation.y = -.46; g.add(pv0); pv0.add(hd); }
      /* 액체(옆면 + 윗면) — 매 프레임 높이만 바꿈 */
      const NL = 48, ROWS = 8, lp = new Float32Array((NL + 1) * (ROWS + 1) * 3), ln = new Float32Array(lp.length), idx = [];
      for (let j = 0; j < ROWS; j++) for (let i = 0; i < NL; i++) { const a = j * (NL + 1) + i, b = a + NL + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); lg.setAttribute('normal', new T.BufferAttribute(ln, 3)); lg.setIndex(idx); keep(lg); { const vc = new Float32Array(lp.length), CK = [.62, .72, .8, .88, .95, 1, 1.02, 1.2, 1.42]; for (let j = 0; j <= ROWS; j++) for (let i = 0; i <= NL; i++) vc.fill(CK[j], (j * (NL + 1) + i) * 3, (j * (NL + 1) + i) * 3 + 3); lg.setAttribute('color', new T.BufferAttribute(vc, 3)); }
      const liqM = keep(new T.MeshStandardMaterial({ vertexColors: true, color: lin('#3a2010'), roughness: .25, metalness: 0, transparent: glass, opacity: glass ? .93 : 1 }));
      const side = mesh(lg, liqM, 0, 0, 0, g, false); side.visible = false;
      const capM = keep(new T.MeshStandardMaterial({ color: lin('#3a2010'), roughness: .15, metalness: 0 }));
      const cap = mesh(keep(new T.CircleGeometry(1, NL)), capM, 0, 0, 0, g, false); cap.rotation.x = -Math.PI / 2; cap.visible = false;
      const foamM = keep(new T.MeshBasicMaterial({ map: tFoam, transparent: true, opacity: 0, depthWrite: false }));
      const foamD = mesh(keep(new T.CircleGeometry(1, NL)), foamM, 0, 0, 0, g, false); foamD.rotation.x = -Math.PI / 2; foamD.visible = false;
      /* 믹스 가루(첫 물에 녹음) */
      const powder = mesh(keep(new T.ConeGeometry(.13, .06, 20)), M('#8a5a32', { roughness: .95 }), 0, cp.base + .03, 0, g, false); powder.scale.set(1, 1, 1);
      /* 표시선(빨간 점선 고리) — 액체와 같은 좌표 */
      const ring = new T.Group(); g.add(ring); const dashM = keep(new T.MeshBasicMaterial({ color: 0xff3426, toneMapped: false }));
      const NDA = 36; for (let i = 0; i < NDA; i++) { if (i % 3 === 2) continue; const d = new T.Mesh(box(1, 1, 1), dashM); d.userData.a = (i / NDA) * Math.PI * 2; ring.add(d); }
      const setRing = f => { const y = cp.base + H * f, r = D.outerR(cp, y) + .006, al = 2 * Math.PI * r / NDA * .98;
        ring.children.forEach(d => { const a = d.userData.a; d.position.set(Math.sin(a) * r, y, Math.cos(a) * r); d.rotation.y = a; d.scale.set(al, .024, .008); }); ring.userData.y = y; ring.userData.r = r; };
      /* 넘침(바깥으로 흘러내림) */
      const spill = mesh(keep(new T.LatheGeometry(op.map(p => new T.Vector2(p.x + .006, p.y)), NS)), keep(new T.MeshStandardMaterial({ color: lin('#8a5530'), map: spillT, roughness: .2, transparent: true, opacity: .0, depthWrite: false })), 0, 0, 0, g, false); spill.visible = false;
      const setLevel = (f, col, foamA) => {
        const y1 = cp.base + H * Math.max(.0005, f), y0 = cp.base + .002, show = f > .004;
        side.visible = cap.visible = show; foamD.visible = show && foamA > .02;
        if (show) {
          for (let j = 0; j <= ROWS; j++) { const bd = Math.min(.045, (y1 - y0) * .4), y = j <= 6 ? y0 + (y1 - y0 - bd) * j / 6 : y1 - bd * (8 - j) / 2, r = D.innerR(cp, y - cp.base) - .003;
            for (let i = 0; i <= NL; i++) { const a = i / NL * Math.PI * 2, k = (j * (NL + 1) + i) * 3; lp[k] = Math.sin(a) * r; lp[k + 1] = y; lp[k + 2] = Math.cos(a) * r; ln[k] = Math.sin(a); ln[k + 1] = 0; ln[k + 2] = Math.cos(a); } }
          lg.attributes.position.needsUpdate = true; lg.attributes.normal.needsUpdate = true; lg.computeBoundingSphere();
          const rt = D.innerR(cp, y1 - cp.base) - .003; cap.position.y = y1; cap.scale.set(rt, rt, 1); foamD.position.y = y1 + .002; foamD.scale.set(rt * .98, rt * .98, 1); foamM.opacity = foamA; }
        liqM.color.copy(col); capM.color.copy(col); };
      const bubM = keep(new T.MeshBasicMaterial({ color: 0xffe9c8, transparent: true, opacity: .55, depthWrite: false })), bub = []; for (let i = 0; i < 9; i++) { const m = mesh(bubG, bubM, 0, 0, 0, g, false); m.visible = false; m.renderOrder = 1.5; bub.push({ m, a: (Math.random() - .5) * .66, u: Math.random(), v: .5 + Math.random() * .7, s: .5 + Math.random() * .8 }); }
      const bubbles = (t2, dt2, f, on) => { const y1 = H * f - .03; for (const b of bub) { if (!on || y1 < .06) { b.m.visible = false; continue; } b.u += dt2 * b.v; if (b.u >= 1) { b.u = 0; b.a = (Math.random() - .5) * .66; } const y = .02 + (y1 - .02) * b.u, r = D.innerR(cp, y) + .001, a = b.a + Math.sin(t2 * 7 + b.s * 9) * .02; b.m.visible = true; b.m.position.set(Math.sin(a) * r, cp.base + y, Math.cos(a) * r); b.m.rotation.y = a; b.m.scale.setScalar(b.s); } };
      return { bubbles, foamM, side, cap, inner, g, cp, H, setRing, setLevel, ring, dashM, outer, powder, spill, foamD, topY: () => cp.base + H, surfY: f => cp.base + H * f, rOut: y => D.outerR(cp, y), rIn: y => D.innerR(cp, y - cp.base) };
    }

    /* ---------- 물줄기(굴절 무늬 + 가운데 하이라이트) · 물방울 · 물결 · 김 ---------- */
    const strT = texOf((() => { const k = document.createElement('canvas'); k.width = 64; k.height = 128; const q = k.getContext('2d'), a = q.createLinearGradient(0, 0, 64, 0); a.addColorStop(0, 'rgba(120,180,225,.75)'); a.addColorStop(.25, 'rgba(236,249,255,.55)'); a.addColorStop(.5, 'rgba(90,150,205,.72)'); a.addColorStop(.75, 'rgba(240,251,255,.6)'); a.addColorStop(1, 'rgba(120,180,225,.75)'); q.fillStyle = a; q.fillRect(0, 0, 64, 128);
      for (let i = -2; i < 5; i++) { q.strokeStyle = i % 2 ? 'rgba(255,255,255,.95)' : 'rgba(50,110,170,.5)'; q.lineWidth = i % 2 ? 5 : 4; q.beginPath(); for (let y = -4; y <= 132; y += 4) q.lineTo(((i * 21 + y / 128 * 64 + Math.sin(y / 128 * Math.PI * 4) * 4) % 128 + 128) % 128 - 32, y); q.stroke(); } return k; })(), { rep: [1, 2] });
    const streamM = keep(new T.MeshStandardMaterial({ map: strT, color: lin('#eaf7ff'), transparent: true, opacity: .92, roughness: .05, metalness: 0, emissive: lin('#9fd4ff'), emissiveIntensity: .22, depthWrite: false }));
    const stream = mesh(cyl(1.12, .86, 1, 16, true), streamM, 0, 0, 0, scene, false); stream.visible = false; stream.renderOrder = 3;
    const coreM = keep(new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false, toneMapped: false })), core = mesh(cyl(.3, .22, 1, 8, true), coreM, 0, 0, 0, scene, false); core.visible = false; core.renderOrder = 4;
    const drops = [], dropG = keep(new T.SphereGeometry(.016, 10, 8)), dropM = keep(new T.MeshStandardMaterial({ color: lin('#dff3ff'), emissive: lin('#9fd4ff'), emissiveIntensity: .35, roughness: .05, transparent: true, opacity: .92 })), dropC = keep(new T.MeshStandardMaterial({ color: lin('#a8703f'), roughness: .1 }));
    for (let i = 0; i < 40; i++) { const m = mesh(dropG, dropM, 0, -5, 0, scene, false); m.visible = false; drops.push({ m, v: new T.Vector3(), life: 0, kind: 0 }); }
    const ripples = []; const ripG = keep(new T.RingGeometry(.86, 1, 40));
    for (let i = 0; i < 6; i++) { const m = mesh(ripG, keep(new T.MeshBasicMaterial({ color: 0xfff3e0, transparent: true, opacity: 0, depthWrite: false })), 0, -5, 0, scene, false); m.rotation.x = -Math.PI / 2; m.visible = false; ripples.push({ m, t: 1, a: .55 }); }
    const ripple = (y, r, a) => { const rp = ripples.find(o => o.t >= 1); if (rp) { rp.t = 0; rp.a = a || .55; rp.m.visible = true; rp.m.position.set(0, y, 0); rp.r = r; } };
    const hitGlow = K3.glow(0xfff2d8, .2, 0); scene.add(hitGlow);
    const steams = []; for (let i = 0; i < 12; i++) { const s = new T.Sprite(keep(new T.SpriteMaterial({ map: tSteam, transparent: true, opacity: 0, depthWrite: false }))); s.visible = false; scene.add(s); steams.push({ s, t: i / 12, x: (i % 3 - 1) * .12, w: Math.random() * 6 }); }
    const puddM = keep(new T.MeshStandardMaterial({ color: lin('#8a5530'), roughness: .08, transparent: true, opacity: .88 })), puddle = mesh(keep(new T.CircleGeometry(1, 40)), puddM, 0, .072, 0, scene, false); puddle.rotation.x = -Math.PI / 2; puddle.visible = false;
    const puddle2 = mesh(keep(new T.CircleGeometry(1, 48)), puddM, 0, .006, 1.0, scene, false); puddle2.rotation.x = -Math.PI / 2; puddle2.visible = false;
    const spawnDrop = (x, y, z, vx, vy, vz, kind, sz) => { const d = drops.find(o => o.life <= 0); if (!d) return; d.m.position.set(x, y, z); d.v.set(vx, vy, vz); d.life = 1.2; d.kind = kind || 0; d.m.material = kind === 2 ? dropC : dropM; d.m.scale.setScalar(sz || 1); d.m.visible = true; };
    /* 조명 분위기: 평소 1 · 마지막 잔은 어둡게 + 컵만 비춤 · 결과 */
    const spot = new T.SpotLight(0xffe2b4, 0, 0, .2, .9, 1); spot.position.set(-.6, 5.4, 4.6); spot.target.position.set(0, .55, 0); scene.add(spot, spot.target);
    const nozGlow = K3.glow(0xff6a3a, .5, 0); nozGlow.position.set(0, 1.5, .1); scene.add(nozGlow);
    const mood = { dim: 0, amb: 1, spot: 0 }, moodT = { dim: 0, amb: 1, spot: 0 }, setMood = (dim, amb, sp) => { moodT.dim = dim; moodT.amb = amb; moodT.spot = sp; };
    /* 성공: 금빛 큰 쟁반 + 컵 뒤에서 도는 빛줄기 */
    const bigTray = new T.Group(); mesh(rbox(3.0, .05, 1.2, .02), M('#c8963a', { metalness: .55, roughness: .3 }), 0, .025, 0, bigTray); mesh(rbox(2.84, .02, 1.04, .01), M('#5a2f1c', { roughness: .5 }), 0, .052, 0, bigTray); bigTray.position.set(0, .004, .98); bigTray.visible = false; scene.add(bigTray);
    const rayT = texOf((() => { const k = document.createElement('canvas'); k.width = k.height = 256; const q = k.getContext('2d'); q.translate(128, 128); for (let i = 0; i < 14; i++) { q.rotate(Math.PI / 7); const e = q.createLinearGradient(0, 0, 124, 0); e.addColorStop(0, 'rgba(255,226,150,.95)'); e.addColorStop(.5, 'rgba(255,200,100,.4)'); e.addColorStop(1, 'rgba(255,190,80,0)'); q.fillStyle = e; q.beginPath(); q.moveTo(0, 0); q.lineTo(124, -13); q.lineTo(124, 13); q.fill(); } return k; })());
    const rayP = mesh(keep(new T.PlaneGeometry(6, 6)), keep(new T.MeshBasicMaterial({ map: rayT, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })), 0, .85, .34, scene, false); rayP.visible = false;

    /* ---------- 진행 상태 ---------- */
    const COL = { conc: lin('#2a160b'), mix: lin('#a8703f'), dark: lin('#3a2010'), burnt: lin('#120804'), thin: lin('#c99a58'), cold: lin('#6a7078') }, tmpC = new T.Color();
    let cur = null, P = null, cupObj = null, done = [];
    const ev0 = c2 => c2.event ? D.EV[c2.event] : null;
    const curCup = () => GEN.cups[st.ci];
    /* 입력 */
    const ptrs = new Set(); let keyOn = false, holdPrev = false, cancelled = false;
    const holding = () => keyOn || ptrs.size > 0;
    const canPour = () => st.phase === 'ready' || st.phase === 'pour';

    function setCard() {
      const cup = curCup(), cp = D.cupById(cup.cup), e = ev0(cup);
      cardN.textContent = `${st.ci + 1}번째 잔 · ${cp.opaque ? '수위창 확인' : '투명 컵'}`; cardB.textContent = cp.name + (cup.scale < 1 ? ' (작은 컵)' : cup.scale > 1 ? ' (큰 컵)' : ''); cardB.style.fontSize = cardB.textContent.length > 13 ? '12.5px' : '';
      cardC.textContent = e ? `⚠ ${e.name} · ${e.short}` : '변칙 없음'; cardC.className = 'po-chip ' + (e ? 'ev' : 'calm'); cardEl.classList.remove('in'); void cardEl.offsetWidth; cardEl.classList.add('in');
    }
    function updCount() { cntB.textContent = `커피 ${st.n} / 3`; cups3.forEach((x, i) => { x.classList.toggle('on', i < st.n); x.classList.toggle('pop', i === st.n - 1); }); }
    /* 세 잔을 미리 만들어 두고 셰이더 · 텍스처도 미리 올림(붓는 도중에 멈칫하지 않게) */
    const made = GEN.cups.map(cup => { const o = buildCup(cup); o.g.scale.setScalar(cup.scale); o.setLevel(.5, new T.Color(1, 1, 1), 1); o.g.position.set(-3.6, CUPY, 0); scene.add(o.g); return o; });
    const shown = { f: 0 };
    function mountCup(i) {
      const cup = GEN.cups[i]; cupObj = made[i]; cupObj.g.visible = true;
      P = D.newPour(cup); shown.f = P.f; cupObj.setRing(cup.target0 != null ? cup.target0 : cup.target); cupObj.ring.visible = false;
      cupObj.setLevel(P.f, cup.init > 0 ? COL.conc : COL.dark, 0); if (cup.init > 0) cupObj.powder.visible = false;
      cupObj.g.position.set(-3.6, CUPY, 0); return cupObj; }

    /* 컵 들어오기(시계 멈춤 · 입력 막음): 미끄러져 들어와 자리 잡고 → 표시선 → (선 변경 변칙이면 선이 옮겨 감) → 준비. 변칙 · 마지막 잔은 알림판을 읽을 시간을 조금 더 줌 */
    let anim = null, leave = null, lastOn = false;
    function enter(i) {
      st.ci = i; st.phase = 'swap'; c.pause(true); wrap.classList.add('lock'); holdBtn.disabled = true; if (cupObj) cupObj.foamM.opacity = 1; mountCup(i); setCard(); snd('cupIn');
      const cup = GEN.cups[i], e = ev0(cup); msgEl.textContent = '컵 놓는 중…';
      const quick = !!(TST && TST.noIntro);
      lastOn = i === 2; if (lastOn) { setMood(.8, .6, 1.5); snd('last'); }
      anim = { k: 'enter', t: 0, dur: quick ? .01 : .42, tgtT: cup.target0 != null ? (quick ? .01 : .55) : 0, wait: quick ? 0 : e ? .55 : lastOn ? .5 : .12, e };
      if (e) { FX.banner(cup.event, (lastOn ? '마지막 잔 · ' : '변칙! ') + e.name, e.line, true); FX.shake(4); snd('event'); if (cup.event === 'tgt') FX.say('이번 건 다르게!', 'sus', 2.6); else FX.say(lastOn ? '마지막 잔이군' : '어떻게 하나 보지', 'smug', 2.2); }
      else if (lastOn) { FX.banner(null, '마지막 잔!', '이 잔만 맞추면 심부름 완료', false); FX.say('마지막 잔이군', 'sus', 2.4); }
      else if (i) FX.say('다음 잔도 부탁하네', 'idle', 2);
    }
    function ready() {
      st.phase = 'ready'; c.pause(false); wrap.classList.remove('lock'); holdBtn.disabled = false; msgEl.textContent = '누르고 있으면 물이 나옵니다 · 떼는 순간 판정';
      cupObj.setRing(curCup().target); hereEl.classList.remove('off', 'ok'); c.after(1500, () => FX.banOff());
      /* 컵이 들어오는 동안 누르고 있던 손은 무시: 한 번 떼고 다시 눌러야 붓기 시작 */
      ptrs.clear(); keyOn = false; holdPrev = false; cancelled = false; holdBtn.classList.remove('on'); }

    /* 화면 좌표: 컵의 표시선 · 수면(판정과 같은 3D 좌표) */
    const cupXY = f => { const s = cupObj.g.scale.x, y = CUPY + cupObj.surfY(f) * s; return { front: prj(cupObj.g.position.x, y, cupObj.ring.userData.r * s), mid: prj(cupObj.g.position.x, y, 0), rx: prj(cupObj.g.position.x + cupObj.rOut(cupObj.surfY(f)) * s, y, 0)[0] - 426 }; };
    const pct = v => Math.round(v * 100), topXY = o => prj(o.g.position.x, o.g.position.y + (o.cp.h + .06) * o.g.scale.x, o.g.position.z);

    /* 판정(손을 뗀 그 순간의 수위) → 0.3초 멈칫 · 마지막 방울 → 결과 */
    let stopT = 0, artT = -1, hopT = -1, mood2 = null;
    function release() {
      const cup = curCup(), j = D.judge(cup, P.f, DF); st.grades.push({ cup: cup.cup, target: cup.target, f: +P.f.toFixed(4), grade: j.grade, d: +j.d.toFixed(4), ev: cup.event });
      st.phase = 'judge'; c.pause(true); wrap.classList.add('lock'); holdBtn.disabled = true; holdBtn.classList.remove('on'); FX.banOff(); warnEl.classList.remove('on');
      stopT = .13; spawnDrop(0, NOZ.y - .03, 0, 0, -2.4, 0, 3, 1.7); snd('hush'); msgEl.textContent = '…';
      if (!j.ok) { st.phase = 'end'; st.result = 'fail'; st.why = j.grade; }
      c.after(330, () => { snd('drip'); const q = cupXY(P.f); ripple(CUPY + cupObj.surfY(P.f) * cup.scale + .004, cupObj.rIn(cupObj.surfY(P.f)) * cup.scale, .9);
        if (j.ok) judgeOk(j, cup, q); else failOut(j.grade); });
    }
    function judgeOk(j, cup, q) {
      const pf = j.grade === 'PERFECT', y = q.mid[1]; st.n++; updCount(); snd(pf ? 'perfect' : 'great', st.n - 1); c.after(260, () => snd('stir')); cupObj.dashM.color.set(pf ? 0xffc83a : 0x35d06a); hereEl.classList.add('ok'); msgEl.textContent = `표시선 ${pct(cup.target)}% · 내 커피 ${pct(P.f)}%`;
      artT = 0; hopT = 0; cupObj.foamM.map = latteT[st.ci % 3]; FX.latte(st.ci, 214, 300, pf, cupObj.cp.kind === 'glass' || cupObj.cp.kind === 'plastic' ? '#e8f4f8' : cupObj.cp.rim);
      const allP = st.grades.every(g => g.grade === 'PERFECT');
      if (pf) { FX.flash2('ok'); FX.lab('완벽!', 426, 150, 50, ['#fffbe0', '#ffd23a', '#ff9a1a'], 1.1, { glow: 1, lw: 10 }); for (let i = 0; i < 3; i++) FX.ell(426, y, q.rx, i % 2 ? '255,255,235' : '255,206,80', i * .13, .8, 10); for (let i = 0; i < 12; i++) FX.star(426 + (i % 2 ? 1 : -1) * (q.rx + 16 + Math.random() * 70), y - 90 + Math.random() * 150, 10 + Math.random() * 12, i * .05, .7); FX.burst2(426, 150, 26, '#ffd23a', 190); FX.shake(5); }
      else { FX.lab('딱 맞음!', 426, 152, 38, ['#fffdf0', '#ffe27a', '#f0a82a'], .85, { lw: 8 }); FX.ell(426, y, q.rx, '255,214,110', 0, .7, 8); FX.ell(426, y, q.rx, '255,240,190', .12, .6, 4); for (let i = 0; i < 6; i++) FX.star(426 + (i % 2 ? 1 : -1) * (q.rx + 14 + Math.random() * 50), y - 60 + Math.random() * 100, 9, i * .05); FX.burst2(426, 152, 12, '#ffe08a', 130); }
      if (st.n > 1) FX.lab(allP ? `완벽 ${st.n}잔 연속!` : `${st.n}잔 연속!`, 426, pf ? 194 : 190, 19, allP ? '#ffe27a' : '#b8ffcc', 1, { dl: .18, lw: 6 });
      for (const d of [-1, 1]) for (let i = 0; i < 7; i++) spawnDrop(d * .1, CUPY + cupObj.topY() * cup.scale + .02, 0, d * (.4 + Math.random() * .8), .9 + Math.random() * 1.1, (Math.random() - .5) * .8, 2);
      FX.say(pf ? (st.n > 1 && allP ? '또 완벽하군!' : '자로 쟀나? 완벽해!') : st.n === 2 ? '좋아, 한 잔 남았네' : '음, 딱 좋군', pf ? 'shock' : 'smug', 1.8);
      c.after(pf ? 980 : 680, () => {
        FX.latteOff(); cupObj.ring.visible = false; hereEl.classList.add('off'); snd('cupIn');
        if (st.n >= 3) { startWin(); return; }
        leave = { t: 0, dur: .5, from: cupObj.g.position.clone(), to: SLOT[st.n - 1].clone(), obj: cupObj, sp: 0 }; done.push(cupObj); c.after(240, () => enter(st.ci + 1)); });
    }

    /* 성공: 세 잔이 금빛 쟁반으로 모이고, 지부장이 한 모금 */
    let winT = -1; const WPOS = [[-.92, .92], [.0, 1.06], [.92, .92]];
    function startWin() {
      st.phase = 'end'; st.result = 'win'; winT = 0; c.pause(true); done.push(cupObj); wrap.classList.add('puk-won'); wrap.parentElement.classList.add('puk-fin'); setMood(1, .5, 1.7); FX.hurK.classList.remove('on');
      done.forEach((o, i) => { o.ring.visible = false; o.w0 = o.g.position.clone(); }); bigTray.visible = true; bigTray.scale.setScalar(.01);
      FX.startWin({ list: st.grades.map(g => ({ p: g.grade === 'PERFECT', e: Math.abs(pct(g.f) - pct(g.target)) })), all: st.grades.every(g => g.grade === 'PERFECT') });
      c.after(720, () => { snd('win'); FX.flash2('ok'); FX.shake(5); FX.party(426, 230, 70); for (let i = 0; i < 12; i++) FX.star(210 + Math.random() * 430, 290 + Math.random() * 190, 10 + Math.random() * 10, Math.random() * .8, .8); });
      c.after(980, () => { snd('stamp'); FX.shake(7); FX.burst2(426, 108, 26, '#ffd36b', 260); });
      c.after(1300, () => snd('sip')); c.after(2200, () => { snd('great', 3); FX.party(230, 230, 20); FX.party(620, 230, 20); for (let i = 0; i < 6; i++) FX.star((i % 2 ? 176 : 32) + Math.random() * 16, 104 + Math.random() * 60, 10, i * .08); });
      c.after(3500, () => c.win());
    }

    /* 실패: 무엇이 얼마나 달랐는지 확대해서 보여 준 뒤(약 2.9초) 끝냄 */
    let overT = -1, badK = null, badT = 0;
    const LIM = Math.round(c.limit / 1000);
    function failOut(k) {
      const cup = curCup(), pT = pct(cup.target), pF = pct(P.f), tm = k === 'TIMEOUT', full = GEN.cups.length - st.n;
      st.phase = 'end'; st.result = 'fail'; st.why = k; badK = k; badT = 0; c.pause(true); wrap.classList.add('lock', 'puk-ng'); wrap.parentElement.classList.add('puk-fin'); holdBtn.disabled = true; hereEl.classList.add('ng'); warnEl.classList.remove('on'); FX.clearLabs(); FX.hurK.classList.remove('on'); msgEl.textContent = '심부름 실패…'; keyOn = false; ptrs.clear();
      st.whyTxt = k === 'UNDERFILL' ? `물이 모자랍니다. 표시선 ${pT}%인데 ${pF}%에서 손을 뗐습니다.\n물이 표시선에 닿는 순간 손을 떼면 됩니다.`
        : k === 'OVERFILL' ? `물이 너무 많아 싱거워졌습니다. 표시선 ${pT}%인데 ${pF}%까지 부었습니다.\n물이 표시선에 닿는 순간 손을 떼면 됩니다.`
        : k === 'OVERFLOW' ? `물이 넘쳐 탕비실이 물바다가 됐습니다.\n표시선은 ${pT}%였습니다. 그 선에 닿는 순간 손을 떼면 됩니다.`
        : `시간이 다 됐습니다. (완성한 커피 ${st.n}잔)\n${LIM}초 안에 3잔을 모두 표시선까지 채우면 통과입니다.`;
      const T1 = { UNDERFILL: ['물이 모자랍니다!', ['#ffe2c0', '#d8783a']], OVERFILL: ['표시선을 넘겼습니다!', ['#e8f8ff', '#5ab4ee']], OVERFLOW: ['물이 넘쳤습니다!', ['#ffd8c8', '#ff5a3a']], TIMEOUT: ['시간이 다 됐습니다!', ['#e8f4ff', '#8ab8e8']] }[k];
      setMood(tm ? .9 : .72, tm ? .55 : .75, tm ? .5 : 1); FX.shake(k === 'OVERFLOW' ? 14 : 8); FX.flash2('bad'); snd(k === 'OVERFLOW' ? 'overflow' : 'fail'); FX.lab(T1[0], 426, 92, 30, T1[1], 5, { lw: 9 });
      if (k === 'UNDERFILL') { FX.say('으악, 써! 이게 뭔가!', 'shock', 9); FX.lab('쓴맛!', 690, 146, 26, ['#fff0d8', '#e8954a'], 3, { dl: .3 }); FX.lab('물이 적어 너무 진해요', 690, 180, 14, '#ffe9c8', 3, { dl: .4, lw: 5 }); }
      else if (k === 'OVERFILL') { FX.say('이건 보리차 아닌가?', 'sus', 9); FX.lab('싱거워요…', 690, 146, 26, ['#ffffff', '#9ad4f4'], 3, { dl: .3 }); FX.lab('물이 많아 커피 맛이 사라졌어요', 690, 180, 14, '#e8f6ff', 3, { dl: .4, lw: 5 }); }
      else if (k === 'OVERFLOW') { FX.say('탕비실이 물바다잖아!', 'shock', 9); FX.startWave(); FX.lab('콸콸콸', 690, 158, 28, ['#fff', '#d89a5a'], 3, { dl: .15 }); }
      else { FX.say('커피가 다 식었네…', 'angry', 9); FX.startCold(); snd('hush'); FX.lab(`완성 ${st.n}잔 · ${full}잔 부족`, 426, 134, 18, '#fff', 5, { dl: .2, lw: 6 }); }
      if (!tm) c.after(420, () => { mag0 = true; snd('zoom'); });
      c.after(1250, () => { msgEl.textContent = tm ? `${LIM}초 안에 3잔 모두 표시선까지!` : '물이 표시선에 닿는 순간 손을 떼면 성공!'; msgEl.classList.add('tip'); });
      c.after(tm ? 2700 : 3050, () => c.fail(st.whyTxt)); }
    let mag0 = false;
    const openMag = () => { mag0 = false; const cup = curCup(), a = cupXY(cup.target), b = cupXY(Math.min(1, P.f)), lo = cupXY(cup.target - cup.tol), hi = cupXY(Math.min(1, cup.target + cup.tol)); FX.startMag({ x: 426, r: a.rx + 4, yT: a.front[1], yF: b.front[1], yLo: lo.front[1], yHi: hi.front[1], pT: pct(cup.target), pF: pct(P.f), tol: +(cup.tol * 100).toFixed(1), bg: bgEl, c3: REN.domElement }); };

    /* 입력: Space(자동 반복 무시) · 마우스/터치(포인터 하나로 묶음) · 창 밖에서 떼도 판정 · 취소/창 전환은 판정 없이 멈춤 */
    const isSpace = e => e.code === 'Space' || e.key === ' ';
    c.on(window, 'keydown', e => { if (!isSpace(e)) return; e.preventDefault(); if (e.repeat || keyOn) return; if (!canPour()) return; keyOn = true; cov.key++; });
    c.on(window, 'keyup', e => { if (!isSpace(e)) return; e.preventDefault(); keyOn = false; });
    const down = e => { if (e.button > 0) return; if (!canPour() || c.over) return; if (ptrs.has(e.pointerId)) return; ptrs.add(e.pointerId); e.pointerType === 'touch' ? cov.touch++ : cov.mouse++; if (e.currentTarget === holdBtn) cov.btn++; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); };
    const up = e => { if (ptrs.delete(e.pointerId)) cov.rel++; };
    const cancel = e => { if (ptrs.delete(e.pointerId)) { cancelled = true; cov.cancel++; } };
    c.on(holdBtn, 'pointerdown', e => { e.stopPropagation(); down(e); }); c.on(wrap, 'pointerdown', down);
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', cancel);
    c.on(window, 'blur', () => { if (keyOn || ptrs.size) { cancelled = true; cov.cancel++; } keyOn = false; ptrs.clear(); });
    c.on(document, 'visibilitychange', () => { if (document.hidden && (keyOn || ptrs.size)) { cancelled = true; cov.cancel++; keyOn = false; ptrs.clear(); } });
    c.on(holdBtn, 'contextmenu', e => e.preventDefault());

    /* ---------- 매 프레임 ---------- */
    let t = 0, ripT = 0, streamTop = NOZ.y, streamOn = false, dripQ = [], pourSndOn = false, steamA = 0, beatT = 0, beat = 0, near = 0, nearAt = .34, nearCi = -1, wasOn = false, clk = 0, leftTx = '';
    const autoCfg = TST && TST.auto ? Object.assign({ react: 0, lead: 0, start: .25 }, TST.auto) : null; let autoT = 0, autoSeen = -1;
    c.pause(true); snd('start');
    const quick = !!(TST && TST.noIntro);
    let introT = 0; disp.position.y = 0;
    st.phase = 'intro';
    c.frame(dt0 => {
      let dt = dt0; t += dt; clk += dt; shadowT += dt; FX.begin(dt); if (st.result) st.endT += dt;
      if (stopT > 0) { stopT -= dt; dt *= .12; } /* 떼는 순간의 짧은 멈춤(판정은 이미 끝난 뒤라 규칙과 무관) */
      /* 시작: 정수기 켜짐 → 첫 컵 */
      if (st.phase === 'intro') { introT += dt; ledM.color.set(introT % .3 < .15 ? 0x45e07a : 0x1a5a2c); if (introT > (quick ? 0 : .55)) { ledM.color.set(0x45e07a); enter(0); } }
      /* 컵 들어오기/나가기 */
      if (anim) { anim.t += dt / (c.speed || 1); shadowT = 0;
        if (anim.k === 'enter') { const u = Math.min(1, anim.t / anim.dur), e = 1 - Math.pow(1 - u, 3); cupObj.g.position.x = -3.6 * (1 - e); cupObj.g.position.y = CUPY + Math.sin(u * Math.PI) * .05;
          if (u >= 1 && !anim.placed) { anim.placed = true; cupObj.g.position.set(0, CUPY, 0); snd('place'); cupObj.ring.visible = true; snd('line'); const q = cupXY(curCup().target0 || curCup().target); FX.ell(426, prj(0, CUPY, .3)[1], 62, '255,240,210', 0, .45, 6); for (const d of [-1, 1]) { FX.star(426 + d * (q.rx + 10), q.mid[1], 11, .05); FX.burst2(426 + d * 60, prj(0, CUPY, .3)[1], 5, '#fff2d8', 90); } FX.shake(2.5);
            if (curCup().event === 'small' || curCup().event === 'big') anim.sq = 0; }
          if (anim.sq != null) { anim.sq += dt; const s = curCup().scale, k = Math.min(1, anim.sq / .4); cupObj.g.scale.setScalar(s * (1 + (1 / s - 1) * (1 - k) * Math.cos(k * 9))); if (k >= 1) { anim.sq = null; cupObj.g.scale.setScalar(s); } }
          if (anim.placed) { const cup = curCup(); if (anim.tgtT > 0) { anim.lt = (anim.lt || 0) + dt / (c.speed || 1); const v = Math.min(1, anim.lt / anim.tgtT), ee = v * v * (3 - 2 * v), f = cup.target0 + (cup.target - cup.target0) * ee; cupObj.setRing(f); if (v < 1 && Math.random() < .5) { const q = cupXY(f); for (const d of [-1, 1]) FX.star(426 + d * (q.rx + 8), q.mid[1], 8, 0, .4); } if (v >= 1) { anim.hold = (anim.hold || 0) + dt / (c.speed || 1); if (anim.hold > (quick ? 0 : .3)) { cupObj.g.scale.setScalar(cup.scale); anim = null; ready(); } } }
            else { anim.hold = (anim.hold || 0) + dt / (c.speed || 1); if (anim.hold > anim.wait) { cupObj.g.scale.setScalar(cup.scale); anim = null; ready(); } } } }
      }
      if (leave) { shadowT = 0; leave.t += dt / (c.speed || 1); const u = Math.min(1, leave.t / leave.dur), e = u * u * (3 - 2 * u); leave.obj.g.position.lerpVectors(leave.from, leave.to, e); leave.obj.g.position.y += Math.sin(u * Math.PI) * .28; leave.sp -= dt; if (leave.sp <= 0) { leave.sp = .035; const q = topXY(leave.obj); FX.star(q[0] + (Math.random() - .5) * 60, q[1] + 20 + Math.random() * 60, 9 + Math.random() * 6, 0, .5); } if (u >= 1) { leave.obj.ring.visible = false; snd('land'); const q = topXY(leave.obj), b = prj(leave.to.x, leave.to.y, leave.to.z); FX.ell(b[0], b[1], 48, '255,226,150', 0, .5, 7); FX.star(q[0] + 26, q[1] + 14, 20, .02, .55); FX.star(q[0] - 30, q[1] + 46, 13, .12, .5); leave = null; } }
      if (hopT >= 0 && cupObj) { hopT += dt; shadowT = 0; const u = Math.min(1, hopT / .34); cupObj.g.position.y = CUPY + Math.sin(u * Math.PI) * .1; if (u >= 1) { cupObj.g.position.y = CUPY; hopT = -1; } }

      /* 붓기 */
      const on = holding() && canPour() && !c.over;
      if (autoCfg && canPour() && !c.over) { const cup = curCup(); autoT += dt;
        if (st.phase === 'ready' && autoT > autoCfg.start) { keyOn = true; autoSeen = -1; }
        if (st.phase === 'pour') { if (autoSeen < 0 && P.f >= cup.target - autoCfg.lead) autoSeen = 0; if (autoSeen >= 0) { autoSeen += dt; if (autoSeen >= autoCfg.react) keyOn = false; } } }
      else autoT = 0;
      if (canPour()) {
        const cup = curCup();
        if (on) { if (st.phase === 'ready') { st.phase = 'pour'; snd('press'); if (cup.preheat > 0 && P.wait < cup.preheat) snd('preheat'); } D.stepPour(P, cup, true, dt); }
        else if (st.phase === 'pour') {
          D.stepPour(P, cup, false, dt);
          if (cancelled) { st.phase = 'ready'; cancelled = false; msgEl.textContent = '손이 떨어졌어요(취소) · 다시 누르면 이어서 붓기'; }
          else { snd('release'); release(); } }
        cancelled = false;
        if (st.phase === 'pour' && P.f >= .999) { /* 넘침 */
          P.f = 1; st.grades.push({ cup: cup.cup, target: cup.target, f: 1, grade: 'OVERFLOW', d: 1 - cup.target, ev: cup.event }); overT = 0;
          cupObj.spill.visible = true; puddle.visible = puddle2.visible = true; puddle.position.set(0, .073, .1); failOut('OVERFLOW'); }
        else if (canPour() && c.limit - c.elapsed() <= 56) { timeEl.textContent = '⏱ 0.0'; failOut('TIMEOUT'); }
      }
      /* 버튼 · 불빛 · 소리 */
      const pouring = st.phase === 'pour' && on, flowing = pouring && P && P.wait >= curCup().preheat, heating = pouring && P && P.wait < curCup().preheat;
      hotM.emissiveIntensity = pouring ? 1.4 + Math.sin(t * 20) * .2 : 0; hotB.position.z = pouring ? .2 : .215;
      if (st.phase !== 'intro') ledM.color.set(heating ? (t % .2 < .1 ? 0xffa21a : 0x7a4a0a) : flowing ? 0xff5a3a : st.result === 'fail' ? 0xff3a2a : 0x45e07a);
      ledGlow.material.color.copy(ledM.color); nozGlow.material.opacity += ((heating ? .85 + Math.sin(t * 24) * .15 : flowing ? .22 : 0) - nozGlow.material.opacity) * Math.min(1, dt * 14);
      if (pouring !== wasOn) { wasOn = pouring; holdBtn.classList.toggle('on', pouring); if (pouring) { FX.shake(1.6); const n = prj(hx, hy, .23); FX.ell(n[0], n[1], 20, '255,150,90', 0, .4, 5); } }
      holdBtn.classList.toggle('idle', st.phase === 'ready' && !pouring);
      if (flowing && !streamOn) { streamOn = true; streamTop = NOZ.y; snd('pourOn'); }
      if (!flowing && streamOn) { streamOn = false; snd('pourOff'); if (st.phase !== 'ready' && st.why !== 'OVERFLOW') dripQ = [.62]; }
      disp.position.x = flowing ? Math.sin(t * 90) * .0016 : 0;
      /* 화면 수위(판정과 같은 값, 넘침 뒤엔 가득) */
      if (cupObj && P) {
        const cup = curCup(), f = P.f, cupScale = cupObj.g.scale.x;
        const mixU = clamp((f - cup.init) / Math.max(.05, cup.target - cup.init), 0, 1), base = cup.init > 0 ? COL.conc : COL.dark;
        tmpC.copy(base).lerp(COL.mix, mixU * .92 + (f > .02 ? .08 : 0));
        if (badK) { badT += dt; tmpC.lerp(badK === 'UNDERFILL' ? COL.burnt : badK === 'TIMEOUT' ? COL.cold : COL.thin, Math.min(.85, badT * 1.1) * (badK === 'OVERFLOW' ? .4 : badK === 'TIMEOUT' ? .5 : 1)); }
        if (artT >= 0) artT += dt; const artA = artT >= 0 && st.phase !== 'swap' ? clamp(artT / .35, 0, 1) : 0; if (st.phase === 'swap' || canPour()) artT = -1;
        if (winT < 0 || artA > 0) cupObj.setLevel(f, tmpC, artA > 0 ? Math.max(.15, artA) : badK === 'OVERFILL' || badK === 'UNDERFILL' ? .12 : clamp((f - cup.init - .12) * 3, 0, .85));
        if (flowing) cupObj.foamD.rotation.z += dt * 1.7; else if (artA > 0) cupObj.foamD.rotation.z = (1 - artA) * 2;
        if (cupObj.powder.visible) { const s = clamp(1 - (f - cup.init) / .06, 0, 1); cupObj.powder.scale.set(s, s, s); if (s <= 0) cupObj.powder.visible = false; }
        cupObj.bubbles(t, dt, f, flowing);
        /* 물줄기: 노즐 → 지금 수면 */
        const surf = CUPY + cupObj.surfY(f) * cupScale, rIn = cupObj.rIn(cupObj.surfY(f)) * cupScale;
        if (streamOn) { const wob = Math.sin(t * 31) * .004 + Math.sin(t * 13) * .003, r = .029 * (cup.event === 'wave' ? 1 + .22 * Math.sin(t * 4.5) : cup.flow) * (1 + .05 * Math.sin(t * 47));
          stream.visible = core.visible = true; stream.scale.set(r, NOZ.y - surf, r); stream.position.set(wob, (NOZ.y + surf) / 2, 0); core.scale.copy(stream.scale); core.position.set(wob - r * .3, stream.position.y, r * .7); coreM.opacity = .6 + .3 * Math.sin(t * 26); strT.offset.y -= dt * 3.2; strT.offset.x = Math.sin(t * 3) * .08; stream.rotation.y += dt * 5;
          hitGlow.position.set(0, surf + .02, .02); hitGlow.material.opacity = .2 + .08 * Math.sin(t * 34);
          ripT -= dt; if (ripT <= 0) { ripT = .1; ripple(surf + .004, rIn, .6); }
          if (Math.random() < dt * 34) { const a = Math.random() * 6.3, v = .25 + Math.random() * .5; spawnDrop(Math.cos(a) * .03, surf + .01, Math.sin(a) * .03, Math.cos(a) * v, .6 + Math.random() * .75, Math.sin(a) * v, 1, .6 + Math.random() * .7); }
          if (!pourSndOn) pourSndOn = true; }
        else { hitGlow.material.opacity *= .8; if (stream.visible) { /* 멈춤: 위쪽 끝이 떨어져 내려가며 0.15초 안에 사라짐 */
          streamTop -= dt * 7; if (streamTop <= surf + .02) stream.visible = core.visible = false; else { stream.scale.y = core.scale.y = streamTop - surf; stream.position.y = core.position.y = (streamTop + surf) / 2; } } }
        if (pourSndOn && !flowing) pourSndOn = false;
        setLoop(gPour, flowing ? .11 : 0, flowing ? .02 : .05); if (fPour && flowing) try { fPour.frequency.setTargetAtTime(420 + f * 1300, actx.currentTime, .05); } catch (e) {}
        /* 남은 물방울(보이기만, 판정과 무관) */
        if (dripQ.length) { dripQ = dripQ.map(x => x - dt); if (dripQ[0] <= 0) { dripQ.shift(); spawnDrop(0, NOZ.y - .02, 0, 0, 0, 0, 3); } }
        /* 김: 찰수록 짙어짐 */
        const cold = badK === 'TIMEOUT'; steamA += ((cold ? 0 : f > .1 ? .3 + f * .75 : heating ? .3 : 0) - steamA) * Math.min(1, dt * 2);
        const topY = CUPY + cupObj.topY() * cupScale + .05;
        if (winT < 0) for (const s of steams) { s.t += dt * (.3 + f * .12); if (s.t >= 1) s.t -= 1; s.s.visible = steamA > .02; const u = s.t; s.s.position.set(cupObj.g.position.x + Math.sin(u * 6 + s.w + t * .8) * (.05 + u * .1) + s.x * cupScale, topY + u * .8, -.05); s.s.scale.set(.2 + u * .36, .26 + u * .5, 1); s.s.material.opacity = Math.min(.8, steamA * Math.sin(u * Math.PI) * .75); }
        /* 커피 향 곡선(입구 위) */
        if (winT < 0 && steamA > .3 && !badK && Math.abs(cupObj.g.position.x) < 2) { const q = topXY(cupObj); FX.aroma(q[0], q[1] - 12, clamp((steamA - .3) * 1.3, 0, 1), .85, 0, true); }
        /* 넘침: 흘러내림 → 물받이 → 조리대 */
        if (overT >= 0) { overT += dt; cupObj.spill.material.opacity = .92; spillT.offset.y = .34 * Math.min(1, overT / .8); puddle.scale.setScalar(.2 + clamp(overT / .6, 0, 1) * .5); const v = clamp((overT - .35) / 1.1, 0, 1), w = 1 - (1 - v) * (1 - v); puddle2.scale.set(.01 + w * 2.3, .01 + w * .62, 1);
          if (Math.random() < dt * 50) { const a = Math.random() * Math.PI, r = cupObj.rOut(cupObj.cp.h) * cupScale; spawnDrop(Math.cos(a) * r, CUPY + cupObj.topY() * cupScale, Math.sin(a) * r, Math.cos(a) * .6, .5 + Math.random() * .5, Math.sin(a) * .6, 2, 1.4); }
          if (overT < 1.6 && Math.random() < dt * 26) FX.drop2(200 + Math.random() * 460, 470, (Math.random() - .5) * 240, -200 - Math.random() * 160, 1, .7 + Math.random() * .7); }
        if (badK === 'OVERFILL' && badT < 1.4 && Math.random() < dt * 24) FX.drop2(560 + Math.random() * 200, 196, (Math.random() - .5) * 20, 30, 0, .6 + Math.random() * .6);
        if (badK === 'UNDERFILL' && badT < 1.6 && Math.random() < dt * 9) { const q = topXY(cupObj); FX.bean(q[0] + (Math.random() - .5) * 80, q[1] - 6); }
        /* 표시선: 숨 쉬듯 빛남 + 심장 박동. 시작하는 높이는 잔마다 30~40%p 아래에서 무작위, 20%p 를 더 차면 최대 → 성공 구간에 들기 전에 이미 최대라 그 뒤로는 그대로(박동 수를 세어도 떼는 때를 알 수 없음) */
        if (nearCi !== st.ci) { nearCi = st.ci; nearAt = .3 + Math.random() * .1; }
        const nearT = st.phase === 'pour' && !cold ? clamp((f - (cup.target - nearAt)) / .2, 0, 1) : 0; near += (nearT - near) * Math.min(1, dt * 8); beat = Math.max(0, beat - dt * 3.4);
        if (nearT > 0) { beatT -= dt; if (beatT <= 0) { beatT = .95 - .4 * nearT; beat = 1; snd('beat', nearT); } } else beatT = 0;
        if (cupObj.ring.visible) { const q = cupXY(0), ry = cupObj.ring.userData.y, rr = cupObj.ring.userData.r, m = prj(cupObj.g.position.x, CUPY + ry * cupScale, 0), e = prj(cupObj.g.position.x + rr * cupScale, CUPY + ry * cupScale, 0); void q;
          if (st.phase === 'ready' || st.phase === 'pour' || anim) { const w = .5 + .5 * Math.sin(t * 3.4), k = Math.max(w * .3, near * (.35 + .65 * beat)); cupObj.dashM.color.setRGB(1, .2 + .34 * k, .15 + .2 * k); }
          if (st.phase === 'pour' && near > .02) FX.lineGlow(m[0], m[1], e[0] - m[0], near, beat);
          const p = prj((rr + (cupObj.cp.handle ? .3 : .04)) * cupScale + cupObj.g.position.x, CUPY + ry * cupScale, 0); hereEl.style.left = Math.round(p[0] + 6 + near * 14) + 'px'; hereEl.style.top = Math.round(p[1]) + 'px'; }
        warnEl.classList.toggle('on', st.phase === 'pour' && f > Math.min(.97, cup.target + cup.tol + .07));
      }
      /* 완성한 잔에서도 김과 향이 오름 */
      if (winT < 0 && !badK) done.forEach((o, i) => { if (leave && leave.obj === o) return; const q = topXY(o); FX.aroma(q[0], q[1] - 6, .55, .55, i * 2 + 1); });
      /* 성공: 세 잔이 모임 */
      if (winT >= 0) { winT += dt; if (winT < 1.4) shadowT = 0; const a = clamp(winT / .35, 0, 1); bigTray.scale.setScalar(Math.max(.01, 1 - Math.pow(1 - a, 3)));
        done.forEach((o, i) => { const u = clamp((winT - .08 - i * .12) / .42, 0, 1), e = u * u * (3 - 2 * u), [x, z] = WPOS[i]; o.g.position.set(o.w0.x + (x - o.w0.x) * e, o.w0.y + (.066 - o.w0.y) * e + Math.sin(u * Math.PI) * .5 + (winT > .75 ? Math.max(0, Math.sin((winT - .75) * 5 - i * .7)) * .05 * Math.max(0, 1 - (winT - .75) / 1.6) : 0), o.w0.z + (z - o.w0.z) * e); if (u >= 1 && !o.w1) { o.w1 = 1; snd('land'); const q = topXY(o); FX.star(q[0] + 30, q[1] + 20, 18, 0, .6); }
          if (winT > .7) { const q = topXY(o); FX.aroma(q[0], q[1] - 6, clamp((winT - .7) * 2, 0, 1), .85, i * 2); } });
        steams.forEach((s, i) => { const o = done[i % 3]; s.t += dt * .4; if (s.t >= 1) s.t -= 1; const u = s.t; s.s.visible = winT > .5; s.s.position.set(o.g.position.x + Math.sin(u * 6 + s.w) * .1, o.g.position.y + (o.cp.h + .05) * o.g.scale.x + u * .7, o.g.position.z - .1); s.s.scale.set(.24 + u * .4, .3 + u * .5, 1); s.s.material.opacity = Math.sin(u * Math.PI) * .6; });
        rayP.visible = winT > .6; rayP.rotation.z += dt * .35; rayP.material.opacity = clamp((winT - .6) * 1.6, 0, .6); }
      /* 물방울 · 물결 */
      for (const d of drops) { if (d.life <= 0) continue; d.life -= dt; d.v.y -= 9.8 * dt * .55; d.m.position.addScaledVector(d.v, dt); if (d.m.position.y < .07 || d.life <= 0 || (d.kind === 3 && cupObj && P && d.m.position.y < CUPY + cupObj.surfY(P.f) * cupObj.g.scale.x)) { d.life = 0; d.m.visible = false; } }
      for (const rp of ripples) { if (rp.t >= 1) continue; rp.t = Math.min(1, rp.t + dt / .55); const s = Math.max(.02, rp.r * (.1 + rp.t * .86)); rp.m.scale.set(s, s, 1); rp.m.material.opacity = rp.a * (1 - rp.t); if (rp.t >= 1) rp.m.visible = false; }
      setLoop(gHum, st.phase === 'end' ? 0 : .01, .2);
      if (st.phase !== 'end') { const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), s = '⏱ ' + rem.toFixed(1); if (s !== leftTx) { leftTx = s; timeEl.textContent = s; timeEl.classList.toggle('warn', rem <= 4); FX.hurK.classList.toggle('on', rem <= 4); } }
      /* 조명 · 흔들림 · 그리기 */
      const mk2 = Math.min(1, dt0 * 4); mood.dim += (moodT.dim - mood.dim) * mk2; mood.amb += (moodT.amb - mood.amb) * mk2; mood.spot += (moodT.spot - mood.spot) * mk2; const da = mood.dim.toFixed(2); if (FX.dimK.style.opacity !== da) FX.dimK.style.opacity = da;
      const fl = MAP.id === 'retro' ? (t % 6.4 < .1 ? .8 : 1) : MAP.id === 'night' ? .96 + .04 * Math.sin(t * 2.1) : 1; hemi.intensity = TH.amb[0] * .88 * mood.amb; key.intensity = TH.key[0] * (.35 + .65 * mood.amb) * fl; fill.intensity = TH.fill[0] * mood.amb; spot.intensity = mood.spot; REN.toneMappingExposure = EXPO * (.72 + .28 * mood.amb);
      if (winT >= 0) spot.target.position.set(0, .5, .8), spot.angle = .34;
      FX.liveStep(dt0, yC); FX.callStep(dt0); if (shadowT < .2) REN.shadowMap.needsUpdate = true;
      REN.render(scene, cam); if (mag0) openMag(); FX.end(dt0);
      const v = FX.view(); camEl.style.transform = v[2] > .05 ? `translate(${v[0].toFixed(1)}px,${v[1].toFixed(1)}px) scale(${(1 + v[2] / 260).toFixed(4)})` : 'none';
    });
    REN.shadowMap.needsUpdate = true; REN.compile(scene, cam); for (const o of trash) if (o.isTexture && REN.initTexture) REN.initTexture(o); REN.render(scene, cam); made.forEach(o => { o.g.visible = false; });
    c.cleanup(() => { for (const o of trash) { try { o.dispose(); } catch (e) {} } });

    /* 테스트용 */
    window.__toegun = window.__toegun || {};
    window.__toegun.pour = {
      st: () => ({ st: st.result === 'win' ? 'won' : st.result === 'fail' ? 'fail' : 'play', t: +clk.toFixed(2), endT: +st.endT.toFixed(2), ready: canPour(), left: +((c.limit - c.elapsed()) / 1000).toFixed(2), phase: st.phase, n: st.n, ci: st.ci, grades: st.grades.slice(), result: st.result, why: st.why, dk, seed, map: MAP.id, disp: DISP.id, cups: GEN.cups.map(x => ({ cup: x.cup, target: x.target, target0: x.target0, ev: x.event, full: x.full, flow: x.flow, init: x.init, preheat: x.preheat, scale: x.scale, tol: x.tol })),
        f: P ? +P.f.toFixed(4) : 0, wait: P ? P.wait : 0, near: +near.toFixed(2), holding: holding(), keyOn, ptrs: ptrs.size, limit: c.limit, elapsed: c.elapsed(), over: c.over, cov, total: GEN.total, tries: GEN.tries, fallback: GEN.fallback, stream: stream.visible, ring: cupObj ? cupObj.ring.visible : false }),
      here: () => { const r = hereEl.getBoundingClientRect(), w = wrap.getBoundingClientRect(); return { x: (r.left - w.left) / (w.width / SW), y: (r.top + r.height / 2 - w.top) / (w.height / SH), off: hereEl.classList.contains('off') }; },
      ringScreen: () => { if (!cupObj) return null; const s = cupObj.g.scale.x, y = CUPY + cupObj.ring.userData.y * s; return { front: proj(new T.Vector3(cupObj.g.position.x, y, cupObj.ring.userData.r * s)), surf: P ? proj(new T.Vector3(cupObj.g.position.x, CUPY + cupObj.surfY(P.f) * s, cupObj.rIn(cupObj.surfY(P.f)) * s)) : null }; },
      dbg: () => cupObj && { side: cupObj.side.visible, cap: cupObj.cap.visible, capY: cupObj.cap.position.y, capS: cupObj.cap.scale.x, bs: cupObj.side.geometry.boundingSphere && [cupObj.side.geometry.boundingSphere.center.y, cupObj.side.geometry.boundingSphere.radius], col: '#' + cupObj.side.material.color.getHexString(), op: cupObj.side.material.opacity, kids: cupObj.g.children.map(o => o.type + (o.visible ? '' : '-h')).join(','), gpos: cupObj.g.position.toArray(), gs: cupObj.g.scale.x, inScene: !!cupObj.g.parent, info: REN.info.memory },
      setKey: b => { keyOn = !!b; }, holdBtn, canvas: REN.domElement, wrap };
    c.cleanup(() => { window.__pourLast = { st: st.result === 'win' ? 'won' : st.result === 'fail' ? 'fail' : 'quit', map: MAP.id, disp: DISP.id, dk, why: st.whyTxt, relax: !!c.relax, t: +(c.elapsed() / 1000).toFixed(2), n: st.n, grades: st.grades.map(g => g.grade), cups: GEN.cups.map(x => x.cup + (x.event ? ':' + x.event : '')) }; if (window.__toegun && window.__toegun.pour) delete window.__toegun.pour; });
  } });
