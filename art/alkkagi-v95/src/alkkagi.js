/* ==== 책상 알까기(alkkagi) v9.5 리마스터 — 사무실 5곳 · 비스듬히 내려다본 책상(원근) · 맞은편에 앉은 지부장(BOSS_FACE 상반신) · 구경하는 동료(사용자 전신 그림) · 입체 바둑돌 ==== */
/* 규칙은 그대로(도트 단위, 책상 34~179 × 26~124, 돌 반지름 6): 흰 돌 근처(14 이내)를 눌러 뒤로 끌었다 놓으면 발사 · 힘 = min(끈 거리, 46) × 6.2 · 5 미만은 취소 · 기회 4번 ·
   마찰 (1 − 1.7dt) · 속도 7 미만이면 멈춤 · 돌 중심이 책상 밖이면 떨어짐 · 다 멈춘 뒤 내 돌이 떨어졌으면 실패 → 검은 돌이 없으면 성공 → 기회가 없으면 실패 · 검은 돌 3개(완화 2) · 26초
   바뀐 것(조금 어렵게): 보통에서는 가운데 검은 돌이 '지부장 돌'(금테, 무게 1.6배) — 정면으로 맞혀도 77%만 밀리고 내 돌은 살짝 튕겨 나옴. 완화는 그대로
   효과: 원근 책상 · 탁상 조명 · 입체 돌(옆면 · 반사광 · 그림자) · 조준 고무줄 · 힘 고리 · 예상 방향 점선 · 발사 '딱!' · 움직이는 돌 잔상 · 부딪힐 때 불꽃 · 고리 · '탁!' · 센 충돌은 화면 흔들림 · 책상 끝에서 떨어지는 돌 · '아웃!' · 두 개 이상 한 번에 '더블!' '트리플!' · 동료 환호 점프 · 지부장 표정 · 맵마다 먼지 빛 · 모니터 글자 · 커피 김 · 낙엽 · 성공 색종이 */
const AKG_MAPS = [
  { id: 'sales', name: '영업팀 사무실', bg: '#e8eef2', desk: ['#d8aa74', '#c0915f', '#8a6243'], amb: 'mote' },
  { id: 'dev', name: '개발팀 야근', bg: '#141a2c', desk: ['#9a6a46', '#7a4e32', '#4a2c1a'], amb: 'code' },
  { id: 'meet', name: '대회의실', bg: '#dfe8ee', desk: ['#f2efe8', '#dcd6ca', '#a8a090'], amb: 'mote' },
  { id: 'lounge', name: '탕비실', bg: '#f2e6d2', desk: ['#b4d0c0', '#94b4a4', '#5a7a6a'], amb: 'steam' },
  { id: 'roof', name: '노을 옥상 정원', bg: '#f0a070', desk: ['#c89058', '#a6743e', '#6a4424'], amb: 'leaf' }
];
const AKG_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const AKG_BAG = { map: -1 };
add({ id: 'alkkagi', name: '책상 알까기', cmd: '검은 돌을 전부 책상 밖으로 튕겨 내라', hint: '흰 돌을 뒤로 끌었다 놓으면 발사 · 네 번 · 흰 돌이 떨어지면 실패 · 금테 지부장 돌은 무거움', boss: '점심 내기 알까기 한 판. 지면 야근이야.', time: 26, lv: 3, icon: '⚫',
  setup(root, c) {
    const TST = window.__alkkagiTest || null, W = 852, H = 548, B = { x0: 34, y0: 26, x1: 179, y1: 124 }, R = 6, CXd = (B.x0 + B.x1) / 2;
    let mi = TST && TST.map != null ? Math.max(0, AKG_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === AKG_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; AKG_BAG.map = mi;
    const M = AKG_MAPS[mi], SIDS = Object.keys(AKG_NAMES);
    let sd = TST && TST.seed ? TST.seed : 0; const Rn = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) Rn();
    const rnd = (a, b) => a + Rn() * (b - a);
    const me = TST && TST.staff && AKG_NAMES[TST.staff] ? TST.staff : SIDS[Math.floor(Rn() * 9)], rest = SIDS.filter(s => s !== me); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(Rn() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    /* 원근: 책상 먼 쪽 y 196 → 가까운 쪽 486, 폭 배율 0.78 → 1.12 (세로 간격은 배율² 비례 = 멀수록 납작) */
    const Y0 = 196, HD = 290, A0 = .78, A1 = .34, KY = HD / (A0 * A0 + A0 * A1 + A1 * A1 / 3), DY = B.y1 - B.y0;
    const scV = v => A0 + A1 * v, yOfV = v => Y0 + KY * (A0 * A0 * v + A0 * A1 * v * v + A1 * A1 * v * v * v / 3);
    const P = (x, y) => { const v = (y - B.y0) / DY, s = Math.max(.3, scV(v)); return [426 + (x - CXd) * 4 * s, yOfV(v), s]; };
    const unP = (X, Y) => { let v = (Y - Y0) / HD; for (let i = 0; i < 8; i++) v -= (yOfV(v) - Y) / (KY * Math.max(.3, scV(v)) ** 2); v = Math.max(-1.2, Math.min(2.2, v)); const s = Math.max(.3, scV(v)); return [CXd + (X - 426) / (4 * s), B.y0 + v * DY]; };
    const SQ = s => KY * s / (DY * 4);
    /* 구경꾼: 뒤 왼 · 뒤 오 · 앞 오, 나는 앞 왼 */
    const WATCH = [{ sid: rest[0], x: 104, f: 320, hp: 176 }, { sid: rest[1], x: 748, f: 320, hp: 176 }, { sid: rest[2], x: 792, f: 548, hp: 250 }, { sid: me, x: 60, f: 548, hp: 250, me: 1 }].map(o => ({ ...o, j: 0, jv: 0 }));
    const PART = {}; for (const o of WATCH) staffParts(o.sid, o.hp, p => { PART[o.sid] = p; });
    const FACES = {}; for (const f of ['idle', 'sus', 'smug', 'shock']) { const im = new Image(); im.src = BOSS_FACE[f] || BOSS_FACE.idle; FACES[f] = im; }
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색(파란 티셔츠 · 목 · 회색 깃)으로 이어 그림. 이음새는 셔츠 결을 몸통 색으로 서서히 바꿔 감춤 */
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
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s };
    };
    const BUST = {}, bustOf = (im, key, D, BH) => { if (BUST[key]) return BUST[key]; if (!(im && im.complete && im.naturalWidth)) return null; return BUST[key] = mkBust(im, D, BH); };
    for (const f in FACES) { const go = () => bustOf(FACES[f], f, 104, 66); if (FACES[f].complete && FACES[f].naturalWidth) go(); else FACES[f].addEventListener('load', go, { once: true }); }
    let ds = 23 + mi * 71; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    if (!document.getElementById('akg-css')) document.head.append(h('style', { id: 'akg-css' }, `
.akg{position:absolute;inset:0;overflow:hidden;background:#e8eef2;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.akg-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.akg-vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 62%,rgba(0,0,0,0) 50%,rgba(10,8,20,.36) 100%)}
.akg-flash{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(255,60,40,0) 40%,rgba(255,40,30,.4) 100%);opacity:0;transition:opacity .25s}
.akg-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.akg-tag b{display:block;font-size:15px;color:#ffd36b}
.akg-cnt{position:absolute;right:12px;top:10px;padding:6px 12px 8px;border-radius:12px;background:rgba(16,14,12,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;pointer-events:none;font-size:12px;line-height:1.5}
.akg-row{display:flex;align-items:center;gap:6px}
.akg-row span{width:58px;color:#d8d2c6}
.akg-st{width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#6a6470,#141218 70%);box-shadow:0 1px 0 rgba(255,255,255,.2)}
.akg-st.hv{box-shadow:0 0 0 2px #e8c048}
.akg-st.out{opacity:.18}
.akg-sh{width:12px;height:12px;border-radius:3px;background:#ffd36b;box-shadow:0 0 0 2px #a87a10 inset}
.akg-sh.used{background:rgba(255,255,255,.14);box-shadow:0 0 0 2px rgba(255,255,255,.3) inset}
`));
    root.classList.add('akg'); root.style.background = M.bg;
    const cv = h('canvas', { class: 'akg-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d'), flashEl = h('div', { class: 'akg-flash' });
    const nb = c.relax ? 2 : 3, HV = !c.relax && !(TST && TST.nohvy) ? 1 : -1;
    const stones = [{ x: 60, y: 75, vx: 0, vy: 0, me: true, m: 1 }]; for (let i = 0; i < nb; i++) stones.push({ x: rnd(112, 160), y: 40 + i * (70 / (nb - 1 || 1)) + rnd(-6, 6), vx: 0, vy: 0, m: i === HV ? 1.6 : 1, hv: i === HV });
    const stEls = stones.slice(1).map(s => h('i', { class: 'akg-st' + (s.hv ? ' hv' : '') })), shEls = [0, 1, 2, 3].map(() => h('i', { class: 'akg-sh' }));
    root.append(cv, h('div', { class: 'akg-vig' }), flashEl, h('div', { class: 'akg-tag' }, h('b', null, M.name), `점심 내기 알까기 · 나: ${AKG_NAMES[me]}`), h('div', { class: 'akg-cnt' }, h('div', { class: 'akg-row' }, h('span', null, '검은 돌'), ...stEls), h('div', { class: 'akg-row' }, h('span', null, '남은 기회'), ...shEls)));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const edge = (q, a, b, n, first) => { for (let i = first ? 0 : 1; i <= n; i++) { const u = i / n, [X, Y] = P(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u); if (i || !first) q.lineTo(X, Y); else q.moveTo(X, Y); } };
    const deskPath = q => { q.beginPath(); edge(q, [B.x0, B.y0], [B.x1, B.y0], 4, 1); edge(q, [B.x1, B.y0], [B.x1, B.y1], 24); edge(q, [B.x1, B.y1], [B.x0, B.y1], 4); edge(q, [B.x0, B.y1], [B.x0, B.y0], 24); q.closePath(); };

    /* ---------- 배경(맵마다 한 번 구움) ---------- */
    const HZ = 250, [bgC, q] = mk(W, H); {
      const grad = (y0, y1, st) => { const gg = q.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => gg.addColorStop(i / (st.length - 1), c)); return gg; };
      const glow = (x, y, r, col) => { const gg = q.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, col); gg.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gg; q.fillRect(x - r, y - r, r * 2, r * 2); };
      const floorGrid = (a, b, line) => { q.fillStyle = grad(HZ, H, [a, b]); q.fillRect(0, HZ, W, H - HZ); q.strokeStyle = line; q.lineWidth = 1.2; for (let k = -14; k <= 14; k++) { q.beginPath(); q.moveTo(426 + k * 40, HZ); q.lineTo(426 + k * 150, H); q.stroke(); } for (let y = HZ + 8, d = 8; y < H; d *= 1.32, y += d) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } };
      const plant = (x, y, s) => { q.fillStyle = '#8a5a3a'; q.beginPath(); q.moveTo(x - 18 * s, y - 34 * s); q.lineTo(x + 18 * s, y - 34 * s); q.lineTo(x + 13 * s, y); q.lineTo(x - 13 * s, y); q.closePath(); q.fill(); q.fillStyle = 'rgba(255,255,255,.15)'; q.fillRect(x - 18 * s, y - 34 * s, 36 * s, 4 * s);
        for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .32; q.fillStyle = k % 2 ? '#3f8a4a' : '#56a65a'; q.beginPath(); q.ellipse(x + Math.cos(a) * 26 * s, y - 34 * s + Math.sin(a) * 34 * s, 9 * s, 22 * s, a + Math.PI / 2, 0, 7); q.fill(); } };
      const windowBox = (x, y, w, hh, skyCols, frame) => { q.fillStyle = frame; q.fillRect(x - 5, y - 5, w + 10, hh + 10); q.fillStyle = grad(y, y + hh, skyCols); q.fillRect(x, y, w, hh); };
      const skyline = (x0, x1, base, cols, lit) => { for (let x = x0; x < x1;) { const w = 24 + Math.floor(rr() * 34), top = base - 30 - Math.floor(rr() * 90); q.fillStyle = cols[Math.floor(rr() * cols.length)]; q.fillRect(x, top, w, base - top); if (lit) { q.fillStyle = lit; for (let yy = top + 6; yy < base - 4; yy += 9) for (let xx = x + 4; xx < x + w - 4; xx += 7) if (rr() < .45) q.fillRect(xx, yy, 3, 4); } x += w + 3; } };
      if (M.id === 'sales') {
        q.fillStyle = grad(0, HZ, ['#eef3f6', '#dfe7ec']); q.fillRect(0, 0, W, HZ);
        for (const x of [20, 640]) { windowBox(x, 40, 190, 150, ['#7fc0ec', '#cfe8f6'], '#b8c4cc'); q.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 3; k++) { q.beginPath(); q.arc(x + 40 + k * 60, 90 - k * 6, 12, 0, 7); q.fill(); } q.fillStyle = 'rgba(120,130,140,.35)'; for (let y = 46; y < 190; y += 9) q.fillRect(x, y, 190, 3); q.fillStyle = 'rgba(255,250,220,.12)'; q.beginPath(); q.moveTo(x, 190); q.lineTo(x + 190, 190); q.lineTo(x + 290, 420); q.lineTo(x + 60, 420); q.closePath(); q.fill(); }
        q.fillStyle = '#2d5a8a'; q.fillRect(300, 26, 252, 34); q.fillStyle = '#fff'; F(q, 15, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('영업 1팀 · 이번 달 목표 120%', 426, 43.5);
        q.fillStyle = '#fff'; q.fillRect(250, 70, 90, 70); q.strokeStyle = '#aab4bc'; q.lineWidth = 2; q.strokeRect(250, 70, 90, 70); for (let k = 0; k < 5; k++) { q.fillStyle = ['#e8453c', '#3a8ae0', '#3fae5a', '#ffb02a', '#a05ae0'][k]; const hgt = 14 + ((k * 13) % 5) * 9; q.fillRect(262 + k * 15, 132 - hgt, 10, hgt); }
        floorGrid('#9aa6b8', '#6a7688', 'rgba(255,255,255,.12)'); plant(166, 256, 1.05); plant(686, 256, 1.05);
      } else if (M.id === 'dev') {
        q.fillStyle = grad(0, HZ, ['#0e1322', '#1c2440']); q.fillRect(0, 0, W, HZ);
        windowBox(30, 30, 200, 130, ['#0a0e22', '#1a2248'], '#2a3048'); skyline(30, 230, 160, ['#141a34', '#1a2040'], 'rgba(255,220,140,.7)');
        q.fillStyle = 'rgba(255,255,255,.06)'; q.fillRect(0, 0, W, 8); q.fillStyle = '#dfe8ff'; q.fillRect(330, 6, 192, 6); glow(426, 14, 150, 'rgba(200,220,255,.12)');
        for (const x of [262, 360, 494, 592, 690]) { q.fillStyle = '#20263a'; q.fillRect(x - 6, 196, 100, 54); q.fillStyle = '#0c1020'; q.fillRect(x, 140, 80, 54); glow(x + 40, 167, 70, 'rgba(90,170,255,.14)'); q.fillStyle = '#122a44'; q.fillRect(x + 4, 144, 72, 46); for (let k = 0; k < 6; k++) { q.fillStyle = ['#7dff9a', '#6ad0ff', '#ffd36b', '#ff8fb1'][(k + x) % 4]; q.fillRect(x + 8 + (k % 2) * 6, 149 + k * 7, 18 + ((k * 17 + x) % 40), 3); } q.fillStyle = '#2a3048'; q.fillRect(x + 36, 194, 8, 4); }
        q.fillStyle = '#ffd36b'; F(q, 12, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = 'rgba(255,211,107,.2)'; q.fillRect(70, 172, 120, 24); q.fillStyle = '#ffd36b'; q.fillText('개발팀 · 배포 D-1', 130, 184);
        floorGrid('#2a3246', '#181e2c', 'rgba(120,160,255,.1)');
      } else if (M.id === 'meet') {
        q.fillStyle = grad(0, HZ, ['#cfe4f2', '#eef6fb']); q.fillRect(0, 0, W, HZ); skyline(0, W, HZ - 6, ['#b8c8d8', '#a8bacc', '#c4d2e0'], null);
        q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(0, 0, W, HZ); q.fillStyle = '#8c98a4'; for (let x = 0; x <= W; x += 142) q.fillRect(x - 3, 0, 6, HZ); q.fillRect(0, HZ - 8, W, 8);
        q.fillStyle = '#fafafa'; q.fillRect(296, 14, 260, 62); q.strokeStyle = '#6a7480'; q.lineWidth = 3; q.strokeRect(296, 14, 260, 62); q.fillStyle = '#2d5a8a'; F(q, 16, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('점심 내기 알까기 대회', 426, 38); F(q, 11, 700); q.fillStyle = '#6a7480'; q.fillText('지면 야근 · 이기면 칼퇴', 426, 60);
        q.fillStyle = 'rgba(255,255,240,.08)'; q.beginPath(); q.moveTo(426, 0); q.lineTo(296, 76); q.lineTo(556, 76); q.closePath(); q.fill();
        floorGrid('#c8ccd0', '#9ea4aa', 'rgba(80,90,100,.12)'); plant(30, 300, 1); plant(822, 300, 1);
      } else if (M.id === 'lounge') {
        q.fillStyle = '#f6f2ea'; q.fillRect(0, 0, W, HZ); q.strokeStyle = 'rgba(120,160,150,.25)'; q.lineWidth = 1; for (let y = 120; y < HZ; y += 16) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } for (let x = 0; x < W; x += 16) { q.beginPath(); q.moveTo(x, 120); q.lineTo(x, HZ); q.stroke(); }
        q.fillStyle = '#d8c8a8'; q.fillRect(0, 0, W, 70); q.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < W; x += 106) q.fillRect(x, 0, 2, 70); q.fillStyle = '#b8a888'; q.fillRect(0, 68, W, 4);
        q.fillStyle = '#e4e8ea'; q.fillRect(30, 60, 120, 190); q.fillStyle = '#c8ced2'; q.fillRect(30, 130, 120, 3); q.fillRect(136, 80, 4, 40); q.fillRect(136, 150, 4, 60); q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect(34, 64, 8, 180);
        q.fillStyle = '#9a7a5a'; q.fillRect(600, 176, 252, 74); q.fillStyle = '#7a5a3a'; q.fillRect(600, 176, 252, 6);
        q.fillStyle = '#2a2a30'; q.fillRect(700, 112, 64, 66); q.fillStyle = '#3a3a44'; q.fillRect(706, 118, 52, 20); q.fillStyle = '#7dff9a'; q.fillRect(712, 124, 14, 6); q.fillStyle = '#fff'; q.fillRect(722, 150, 22, 24); q.fillStyle = '#6a3a1a'; q.fillRect(724, 158, 18, 14);
        q.fillStyle = '#2d5a4a'; q.fillRect(176, 92, 176, 86); q.strokeStyle = '#9a7a5a'; q.lineWidth = 5; q.strokeRect(176, 92, 176, 86); q.fillStyle = '#fff'; F(q, 13, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('오늘의 간식', 264, 110); F(q, 11, 700); q.fillStyle = '#ffd36b'; q.fillText('붕어빵 · 귤 · 믹스커피', 264, 134); q.fillStyle = 'rgba(255,255,255,.7)'; q.fillText('컵은 씻어서 제자리!', 264, 158);
        q.fillStyle = grad(HZ, H, ['#e8dcc4', '#c8b898']); q.fillRect(0, HZ, W, H - HZ); for (let r = 0, y = HZ, d = 12; y < H; r++, y += d, d *= 1.25) for (let k = -16; k < 16; k++) { if ((k + r) % 2) continue; const x0 = 426 + k * 40 * (1 + (y - HZ) / 110), x1 = 426 + (k + 1) * 40 * (1 + (y - HZ) / 110); q.fillStyle = 'rgba(120,100,70,.14)'; q.fillRect(x0, y, x1 - x0, d); }
      } else {
        q.fillStyle = grad(0, HZ, ['#4a3a7a', '#c0607a', '#f09a6a', '#ffd8a0']); q.fillRect(0, 0, W, HZ); glow(640, 200, 150, 'rgba(255,220,150,.45)'); q.fillStyle = '#fff0c0'; q.beginPath(); q.arc(640, 206, 30, 0, 7); q.fill();
        skyline(0, W, HZ - 20, ['#4a3050', '#5a3a5a', '#3a2848'], 'rgba(255,210,140,.55)');
        q.fillStyle = '#8c9298'; q.fillRect(0, HZ - 26, W, 4); for (let x = 0; x < W; x += 36) q.fillRect(x, HZ - 26, 3, 26); q.fillRect(0, HZ - 4, W, 4);
        q.strokeStyle = 'rgba(30,20,30,.8)'; q.lineWidth = 1.4; q.beginPath(); for (let x = 0; x <= W; x += 8) { const u = x / W * 2 - 1, y = 52 + 30 * (1 - u * u); x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke();
        for (let x = 24, i = 0; x < W; x += 44, i++) { const u = x / W * 2 - 1, y = 58 + 30 * (1 - u * u); glow(x, y, 18, 'rgba(255,220,150,.35)'); q.fillStyle = ['#ffd36b', '#ff9a6a', '#fff2c0'][i % 3]; q.beginPath(); q.arc(x, y, 3.5, 0, 7); q.fill(); }
        q.fillStyle = grad(HZ, H, ['#b07a4a', '#7a4e2a']); q.fillRect(0, HZ, W, H - HZ); q.strokeStyle = 'rgba(50,25,10,.35)'; q.lineWidth = 1.5; for (let k = -20; k <= 20; k++) { q.beginPath(); q.moveTo(426 + k * 22, HZ); q.lineTo(426 + k * 90, H); q.stroke(); }
        const wl = q.createLinearGradient(0, HZ, 0, H); wl.addColorStop(0, 'rgba(255,170,110,.3)'); wl.addColorStop(1, 'rgba(255,170,110,0)'); q.fillStyle = wl; q.fillRect(0, HZ, W, H - HZ); plant(162, 262, 1.1); plant(690, 262, 1.1);
      }
    }
    /* 책상(원근 판 · 결 · 조명 · 앞면) */
    const [deskC, dq] = mk(W, H); {
      const [nlX, nlY] = P(B.x0, B.y1), [nrX] = P(B.x1, B.y1), [flX, flY] = P(B.x0, B.y0), [frX] = P(B.x1, B.y0);
      dq.fillStyle = 'rgba(0,0,0,.28)'; dq.beginPath(); dq.moveTo(flX - 10, flY + 8); dq.lineTo(frX + 10, flY + 8); dq.lineTo(nrX + 26, nlY + 56); dq.lineTo(nlX - 26, nlY + 56); dq.closePath(); dq.fill();
      dq.fillStyle = M.desk[2]; dq.fillRect(nlX - 8, nlY, nrX - nlX + 16, 40); dq.fillStyle = 'rgba(0,0,0,.2)'; dq.fillRect(nlX - 8, nlY + 30, nrX - nlX + 16, 10); dq.fillStyle = 'rgba(255,255,255,.12)'; dq.fillRect(nlX - 8, nlY, nrX - nlX + 16, 3);
      dq.save(); deskPath(dq); dq.lineWidth = 14; dq.strokeStyle = M.desk[2]; dq.lineJoin = 'round'; dq.stroke(); dq.lineWidth = 6; dq.strokeStyle = M.desk[1]; dq.stroke(); dq.restore();
      dq.save(); deskPath(dq); dq.clip(); const gg = dq.createLinearGradient(0, flY, 0, nlY); gg.addColorStop(0, M.desk[1]); gg.addColorStop(1, M.desk[0]); dq.fillStyle = gg; dq.fillRect(0, 0, W, H);
      dq.strokeStyle = 'rgba(70,40,20,.13)'; dq.lineWidth = 1.2; for (let y = B.y0 + 3; y < B.y1; y += 3.2) { dq.beginPath(); for (let x = B.x0; x <= B.x1; x += 4) { const [X, Y] = P(x, y + Math.sin(x * .09 + y) * .8); x === B.x0 ? dq.moveTo(X, Y) : dq.lineTo(X, Y); } dq.stroke(); }
      for (let k = 0; k < 7; k++) { const x = B.x0 + 10 + rr() * (B.x1 - B.x0 - 20), y = B.y0 + 8 + rr() * (DY - 16), [X, Y, s] = P(x, y); dq.strokeStyle = 'rgba(70,40,20,.12)'; dq.lineWidth = 1; for (let r = 1; r < 4; r++) { dq.beginPath(); dq.ellipse(X, Y, r * 7 * s, r * 2.2 * s, 0, 0, 7); dq.stroke(); } }
      const lg = dq.createRadialGradient(426, 330, 10, 426, 330, 320); lg.addColorStop(0, M.id === 'dev' ? 'rgba(255,240,200,.28)' : 'rgba(255,255,240,.22)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); dq.fillStyle = lg; dq.fillRect(0, 0, W, H);
      if (M.id === 'dev' || M.id === 'roof') { const dg = dq.createLinearGradient(0, flY, 0, nlY); dg.addColorStop(0, 'rgba(10,10,30,.25)'); dg.addColorStop(1, 'rgba(10,10,30,0)'); dq.fillStyle = dg; dq.fillRect(0, 0, W, H); }
      /* 출발점 표시 · 책상 위 소품(판정 밖 장식) */
      const [sx, sy, ss] = P(60, 75); dq.strokeStyle = 'rgba(255,255,255,.35)'; dq.setLineDash([4, 4]); dq.lineWidth = 1.5; dq.beginPath(); dq.ellipse(sx, sy, R * 4 * ss + 6, (R * 4 * ss + 6) * SQ(ss), 0, 0, 7); dq.stroke(); dq.setLineDash([]);
      dq.restore();
      dq.save(); deskPath(dq); dq.strokeStyle = 'rgba(255,255,255,.35)'; dq.lineWidth = 1.5; dq.stroke(); dq.restore();
      /* 먼 쪽 모서리에 명패 */
      dq.fillStyle = '#2a2420'; dq.fillRect(236, flY - 20, 76, 18); dq.fillStyle = '#e8c870'; F(dq, 10, 900); dq.textAlign = 'center'; dq.textBaseline = 'middle'; dq.fillText('지부장 지피티', 274, flY - 10.5); dq.fillStyle = 'rgba(0,0,0,.25)'; dq.fillRect(236, flY - 2, 76, 3);
    }
    /* 바둑돌 그림(미리 구움): 흰 돌 · 검은 돌 · 지부장 돌 */
    const stoneSpr = kind => { const [k, s] = mk(64, 64); const gr = s.createRadialGradient(24, 20, 2, 32, 32, 31);
      if (kind === 'w') { gr.addColorStop(0, '#ffffff'); gr.addColorStop(.6, '#f2ede2'); gr.addColorStop(1, '#bfb6a4'); } else { gr.addColorStop(0, '#6a6470'); gr.addColorStop(.45, '#2a2630'); gr.addColorStop(1, '#0e0c12'); }
      s.fillStyle = gr; s.beginPath(); s.arc(32, 32, 31, 0, 7); s.fill(); s.fillStyle = kind === 'w' ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.35)'; s.beginPath(); s.ellipse(22, 18, 9, 5, -.5, 0, 7); s.fill();
      if (kind === 'hv') { s.strokeStyle = '#e8c048'; s.lineWidth = 5; s.beginPath(); s.arc(32, 32, 27, 0, 7); s.stroke(); s.strokeStyle = '#fff2b0'; s.lineWidth = 1.5; s.beginPath(); s.arc(32, 32, 27, -2.4, -1.4); s.stroke(); s.fillStyle = '#e8c048'; F(s, 22, 900); s.textAlign = 'center'; s.textBaseline = 'middle'; s.fillText('장', 32, 34); }
      return k; };
    const SPR = { w: stoneSpr('w'), b: stoneSpr('b'), hv: stoneSpr('hv') };

    /* ---------- 상태(원래 식 + 무게) ---------- */
    let shots = 4, aim = false, moving = false, st = 'play', endT = 0, T = 0, why = null, px = 0, py = 0, shk = 0, outT = 0, shotOuts = 0, flick = 0, hits = 0;
    const log = [], trails = new Map(), sparks = [], rings = [], pops = [], falls = [], conf = [], amb = [];
    const left = () => stones.filter(s => !s.me && !s.out).length;
    const hud = () => { stones.slice(1).forEach((s, i) => stEls[i].classList.toggle('out', !!s.out)); shEls.forEach((e, i) => e.classList.toggle('used', i >= shots)); };
    const toStage = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const [X, Y] = toStage(e), [x, y] = unP(X, Y), m = stones[0]; px = x; py = y; if (!moving && st === 'play' && shots > 0 && Math.hypot(x - m.x, y - m.y) < 14) { aim = true; tone(420, .03, 'triangle', .03); } });
    c.on(window, 'pointermove', e => { if (!aim) return; const [X, Y] = toStage(e); [px, py] = unP(X, Y); });
    c.on(window, 'pointerup', e => { if (!aim) return; aim = false; const [X, Y] = toStage(e); [px, py] = unP(X, Y); const m = stones[0], dx = m.x - px, dy = m.y - py, d = Math.hypot(dx, dy); if (d < 5) return;
      const p = Math.min(d, 46) * 6.2; m.vx = dx / d * p; m.vy = dy / d * p; shots--; moving = true; shotOuts = 0; hud(); tone(220, .06, 'square', .05); flick = .25; const [SX, SY] = P(m.x, m.y); pops.push({ s: '딱!', x: SX - 30, y: SY - 30, t: 0, col: '#fff', sz: 20 }); if (p > 200) shk = .08; log.push({ shot: 4 - shots, p: Math.round(p) }); });
    const end = (s, msg) => { st = s; endT = 0; c.pause(true);
      if (s === 'won') { sfx.ok(); pops.push({ s: '알까기 완승!', x: 426, y: 150, t: 0, col: '#7dff9a', big: 1 }); for (let i = 0; i < 90; i++) conf.push({ x: 100 + Math.random() * 652, y: -10 - Math.random() * 160, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 90, c: ['#ffd34a', '#ff6a8a', '#6ad0ff', '#7dff9a', '#fff'][i % 5], r: Math.random() * 6 }); for (const o of WATCH) o.jv = 90; c.after(1000, () => c.win()); }
      else { why = msg; tone(160, .3, 'sawtooth', .05); flashEl.style.opacity = '1'; c.after(300, () => { flashEl.style.opacity = '0'; }); c.after(1000, () => c.fail(msg)); } };
    /* 시험용: 같은 식으로 미리 굴려 봄(1/60초 단위) */
    const simulate = (dx, dy) => { const S = stones.map(s => ({ ...s })), m = S[0], d = Math.hypot(dx, dy); if (d < 5) return null; const p = Math.min(d, 46) * 6.2; m.vx = dx / d * p; m.vy = dy / d * p; const dt = 1 / 60;
      for (let it = 0; it < 900; it++) { let any = false; for (const s of S) { if (s.out) continue; s.x += s.vx * dt; s.y += s.vy * dt; const f = Math.max(0, 1 - 1.7 * dt); s.vx *= f; s.vy *= f; if (Math.hypot(s.vx, s.vy) < 7) s.vx = s.vy = 0; else any = true; if (s.x < B.x0 || s.x > B.x1 || s.y < B.y0 || s.y > B.y1) { s.out = true; s.vx = s.vy = 0; } } collide(S, null); if (!any) break; }
      return { left: S.filter(s => !s.me && !s.out).length, meOut: !!m.out, stones: S.map(s => ({ x: +s.x.toFixed(1), y: +s.y.toFixed(1), out: !!s.out })) }; };
    function collide(S, fx) { for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j]; if (a.out || b.out) continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < R * 2) { const nx = dx / d, ny = dy / d, rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (rel > 0) { const jj = 2 * rel / (1 / a.m + 1 / b.m); a.vx -= jj / a.m * nx; a.vy -= jj / a.m * ny; b.vx += jj / b.m * nx; b.vy += jj / b.m * ny; if (fx) fx(a, b, nx, ny, rel); } const ov = R * 2 - d; a.x -= nx * ov / 2; a.y -= ny * ov / 2; b.x += nx * ov / 2; b.y += ny * ov / 2; } } }
    const hitFx = (a, b, nx, ny, rel) => { tone(700, .02, 'square', .04); hits++; const cx = a.x + nx * R, cy = a.y + ny * R, [X, Y, s] = P(cx, cy), n = Math.min(14, 4 + Math.round(rel / 25));
      for (let i = 0; i < n; i++) { const an = Math.random() * Math.PI * 2, sp = 60 + Math.random() * rel * .9; sparks.push({ x: X, y: Y, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp * .6 - 30, t: 0, life: .3 + Math.random() * .2, c: ['#fff', '#ffe9a8', '#ffd34a'][i % 3] }); }
      rings.push({ x: X, y: Y, s, t: 0, big: rel > 150 }); if (rel > 90) pops.push({ s: b.hv || a.hv ? '쿵!' : '탁!', x: X + 22, y: Y - 26, t: 0, col: b.hv || a.hv ? '#ffd34a' : '#fff', sz: rel > 180 ? 22 : 17 }); if (rel > 170) shk = Math.max(shk, .14); };
    window.__toegun.alkkagi = { st: () => ({ stones: stones.map(s => { const [X, Y] = P(s.x, s.y); return { x: +s.x.toFixed(2), y: +s.y.toFixed(2), out: !!s.out, me: !!s.me, hv: !!s.hv, sx: +X.toFixed(1), sy: +Y.toFixed(1) }; }), shots, moving, aim, st, t: +T.toFixed(2), map: M.id, sid: me, left: left() }),
      sim: (dx, dy) => simulate(dx, dy), toStage: (x, y) => P(x, y).slice(0, 2).map(v => +v.toFixed(2)) };
    c.cleanup(() => { window.__alkkagiLast = { st, shots, left: left(), map: M.id, staff: me, relax: !!c.relax, why, log, hits, t: +T.toFixed(2), hv: stones.some(s => s.hv) }; delete window.__toegun.alkkagi; });

    /* ---------- 맵마다 떠다니는 것 ---------- */
    const AN = { mote: 30, code: 22, steam: 14, leaf: 16 }[M.amb];
    const spawn = (p, first) => { const r = Math.random;
      if (M.amb === 'mote') Object.assign(p, { x: r() * W, y: r() * H, vx: (r() - .5) * 8, vy: -4 - r() * 6, ph: r() * 6, sz: 1 + r() * 1.8 });
      else if (M.amb === 'code') Object.assign(p, { x: 260 + r() * 520, y: first ? 140 + r() * 110 : 196, vy: -(10 + r() * 16), life: 0, max: 2 + r() * 2.5, c: ['#7dff9a', '#6ad0ff', '#ffd36b'][Math.floor(r() * 3)], s: ['{', '}', ';', '0', '1', '<>', '=>'][Math.floor(r() * 7)] });
      else if (M.amb === 'steam') Object.assign(p, { x: 732 + (r() - .5) * 8, y: first ? 150 - r() * 90 : 150, vy: -(16 + r() * 14), life: first ? r() * 3 : 0, max: 3 + r(), ph: r() * 6 });
      else Object.assign(p, { x: r() * (W + 200) - 100, y: first ? r() * H : -10, vy: 26 + r() * 26, vx: 24 + r() * 26, rot: r() * 6, vr: (r() - .5) * 5, c: ['#e2672f', '#f2a33a', '#c9452f'][Math.floor(r() * 3)] }); };
    for (let i = 0; i < AN; i++) { const p = {}; spawn(p, true); amb.push(p); }
    const drawAmb = dt => {
      if (M.amb === 'mote') { g.fillStyle = M.id === 'meet' ? 'rgba(255,255,255,.7)' : 'rgba(255,248,220,.75)'; g.beginPath(); for (const p of amb) { p.x += (p.vx + Math.sin(T + p.ph) * 4) * dt; p.y += p.vy * dt; if (p.y < -4) { spawn(p); p.y = H + 2; } const a = .5 + .5 * Math.sin(T * 2 + p.ph); if (a < .3) continue; g.moveTo(p.x + p.sz, p.y); g.arc(p.x, p.y, p.sz * a, 0, 7); } g.fill(); }
      else if (M.amb === 'code') { F(g, 10, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const p of amb) { p.life += dt; p.y += p.vy * dt; if (p.life > p.max) spawn(p); const a = Math.min(1, p.life * 2) * Math.max(0, 1 - p.life / p.max); g.globalAlpha = a * .6; g.fillStyle = p.c; g.fillText(p.s, p.x, p.y); } g.globalAlpha = 1; }
      else if (M.amb === 'steam') { for (const p of amb) { p.life += dt; p.y += p.vy * dt; p.x += Math.sin(T * 2 + p.ph) * 10 * dt; if (p.life > p.max) spawn(p); const k = p.life / p.max; g.fillStyle = `rgba(255,255,255,${.4 * (1 - k)})`; g.beginPath(); g.arc(p.x, p.y, 4 + k * 14, 0, 7); g.fill(); } }
      else { for (const p of amb) { p.y += p.vy * dt; p.x += (p.vx + Math.sin(T * 2 + p.rot) * 16) * dt; p.rot += p.vr * dt; if (p.y > H + 8 || p.x > W + 20) spawn(p); g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, 5.5, 3.4 * (.4 + .6 * Math.abs(Math.sin(p.rot))), p.rot, 0, 7); g.fill(); } }
    };

    /* ---------- 그리기 도구 ---------- */
    let OX = 0, OY = 0;
    const person = (P2, fx, foot, lift) => { if (!P2) return; g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round((fx + OX) * 2), oy = Math.round((foot - lift + OY) * 2);
      g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y); g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); };
    const watcher = o => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(o.x, o.f + 2, o.hp * .13 * Math.max(.6, 1 - o.j / 60), o.hp * .03, 0, 0, 7); g.fill(); person(PART[o.sid], o.x, o.f, Math.round(o.j));
      if (o.me) { const y = Math.round(o.f - o.hp - 14 - o.j); g.fillStyle = '#ffd34a'; g.strokeStyle = '#1d1b22'; g.lineWidth = 2; g.beginPath(); g.roundRect(o.x - 14, y - 11, 28, 18, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(o.x - 5, y + 7); g.lineTo(o.x, y + 13); g.lineTo(o.x + 5, y + 7); g.fill(); g.stroke(); g.fillStyle = '#ffd34a'; g.fillRect(o.x - 4, y + 5, 8, 3); g.fillStyle = '#1d1b22'; F(g, 11, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('나', o.x, y - 1.5); } };
    const stoneAt = (s, X, Y, sc, a, drop) => { const rx = R * 4 * sc, ry = rx * SQ(sc), th = rx * .26; g.globalAlpha = a;
      if (!drop) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(X + rx * .22, Y + th + ry * .3, rx * 1.04, ry * 1.04, 0, 0, 7); g.fill(); }
      g.fillStyle = s.me ? '#b8ae9c' : '#0a080e'; g.beginPath(); g.ellipse(X, Y + th * .6, rx, ry, 0, 0, 7); g.fill(); g.fillRect(X - rx, Y - th * .4, rx * 2, th); g.beginPath(); g.ellipse(X, Y - th * .4, rx, ry, 0, 0, 7); g.fill();
      g.drawImage(SPR[s.me ? 'w' : s.hv ? 'hv' : 'b'], X - rx, Y - th * .4 - ry, rx * 2, ry * 2); g.globalAlpha = 1; };
    const bubble = (s, x, y, col) => { F(g, 15, 900); const w = g.measureText(s).width + 24; g.fillStyle = '#fffdf6'; g.strokeStyle = '#1d1b22'; g.lineWidth = 3; g.beginPath(); g.roundRect(x - w / 2, y - 16, w, 32, 10); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 30, y + 15); g.lineTo(x - 44, y + 27); g.lineTo(x - 18, y + 15); g.fill(); g.stroke(); g.fillStyle = '#fffdf6'; g.fillRect(x - 32, y + 12, 16, 4); g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y + 1); };
    let says = null; const say = (s, col, t) => { says = { s, col, t }; };

    c.frame(dt => {
      T += dt;
      if (st === 'play' && moving) { let any = false;
        for (const s of stones) { if (s.out) continue; s.x += s.vx * dt; s.y += s.vy * dt; const f = Math.max(0, 1 - 1.7 * dt); s.vx *= f; s.vy *= f; if (Math.hypot(s.vx, s.vy) < 7) s.vx = s.vy = 0; else any = true;
          if (s.x < B.x0 || s.x > B.x1 || s.y < B.y0 || s.y > B.y1) { const vx = s.vx, vy = s.vy; s.out = true; s.vx = s.vy = 0; tone(s.me ? 140 : 620, .08, 'square', .05); hud(); falls.push({ s, x: s.x, y: s.y, vx: vx * .6, vy: vy * .6, t: 0, far: s.y < B.y0 });
            const [X, Y] = P(s.x, s.y); if (s.me) { pops.push({ s: '앗!', x: X, y: Y - 34, t: 0, col: '#ff6a55', sz: 24 }); } else { shotOuts++; outT = .9; log.push({ out: s.hv ? 'hv' : 'b' }); pops.push({ s: s.hv ? '지부장 돌 아웃!' : '아웃!', x: X, y: Y - 34, t: 0, col: s.hv ? '#ffd34a' : '#7dff9a', sz: 22 }); for (const o of WATCH) if (!o.j) o.jv = 80 + Math.random() * 50; } } }
        collide(stones, hitFx);
        if (!any) { moving = false; const l = left();
          if (shotOuts >= 2) { pops.push({ s: shotOuts >= 3 ? '트리플!' : '더블!', x: 426, y: 168, t: 0, col: '#ffb04a', big: 1, short: 1 }); for (let i = 0; i < 30; i++) conf.push({ x: 300 + Math.random() * 252, y: 120 + Math.random() * 30, vx: (Math.random() - .5) * 180, vy: -80 - Math.random() * 120, c: ['#ffd34a', '#ff6a8a', '#6ad0ff', '#7dff9a'][i % 4], r: Math.random() * 6, g: 1 }); }
          if (stones[0].out) end('fail', '내 돌이 책상 밖으로 떨어졌습니다.'); else if (!l) end('won'); else if (shots <= 0) end('fail', `기회를 다 썼습니다.\n검은 돌이 ${l}개 남았습니다.`); else if (l === 1) say('마지막 하나…!', '#6a4a8a', 1.6); } }
      else if (st !== 'play') endT += dt;
      shk = Math.max(0, shk - dt); outT = Math.max(0, outT - dt); flick = Math.max(0, flick - dt); if (says) { says.t -= dt; if (says.t <= 0) says = null; }
      for (const o of WATCH) if (o.jv || o.j) { o.jv -= 560 * dt; o.j += o.jv * dt; if (o.j <= 0) { o.j = 0; o.jv = st === 'won' ? 70 + Math.random() * 60 : 0; } }
      OX = shk > 0 ? (Math.floor(T * 60) % 2 ? 2 : -2) : 0; OY = shk > .07 ? (Math.floor(T * 50) % 2 ? 2 : -1) : 0;
      g.setTransform(2, 0, 0, 2, OX * 2, OY * 2); g.drawImage(bgC, 0, 0, W, H);
      /* 지부장(맞은편) */
      const face = st === 'won' || outT > 0 ? 'shock' : st === 'fail' ? 'smug' : aim ? 'sus' : 'idle', bu = bustOf(FACES[face], face, 104, 66);
      if (bu) g.drawImage(bu.c, 426 - 52 - bu.x, 84, bu.w, bu.h);
      for (const o of WATCH) if (o.f < 400) watcher(o);
      g.drawImage(deskC, 0, 0, W, H);
      /* 잔상 */
      for (const s of stones) { if (s.out) continue; const sp = Math.hypot(s.vx, s.vy), tr = trails.get(s) || []; if (sp > 20) { const [X, Y, sc] = P(s.x, s.y); tr.push([X, Y, sc]); if (tr.length > 6) tr.shift(); } else tr.length = 0; trails.set(s, tr);
        for (let i = 0; i < tr.length - 1; i++) { const [X, Y, sc] = tr[i], rx = R * 4 * sc; g.fillStyle = s.me ? `rgba(255,255,255,${.1 + i * .04})` : `rgba(30,26,36,${.08 + i * .035})`; g.beginPath(); g.ellipse(X, Y - rx * .1, rx, rx * SQ(sc), 0, 0, 7); g.fill(); } }
      /* 조준: 힘 고리 · 고무줄 · 예상 방향 */
      const m = stones[0];
      if (aim && st === 'play') { const dx = m.x - px, dy = m.y - py, d = Math.hypot(dx, dy) || 1, p = Math.min(d, 46), k = p / 46, [MX, MY, ms] = P(m.x, m.y), [QX, QY] = P(m.x - dx / d * p, m.y - dy / d * p), hue = 120 - 120 * k;
        g.strokeStyle = 'rgba(40,30,20,.55)'; g.lineWidth = 4; g.beginPath(); g.moveTo(MX, MY); g.lineTo(QX, QY); g.stroke(); g.strokeStyle = `hsl(${hue},85%,60%)`; g.lineWidth = 2; g.stroke();
        g.fillStyle = `hsl(${hue},85%,60%)`; g.beginPath(); g.arc(QX, QY, 5, 0, 7); g.fill();
        for (let i = 1; i <= 8; i++) { const [X, Y, s2] = P(m.x + dx / d * p * i * .42, m.y + dy / d * p * i * .42); g.globalAlpha = 1 - i / 10; g.fillStyle = '#fffdf6'; g.beginPath(); g.ellipse(X, Y, 3 * s2, 3 * s2 * SQ(s2), 0, 0, 7); g.fill(); } g.globalAlpha = 1;
        const rx = R * 4 * ms + 10; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 6; g.beginPath(); g.ellipse(MX, MY, rx, rx * SQ(ms), 0, 0, 7); g.stroke(); g.strokeStyle = `hsl(${hue},85%,60%)`; g.lineWidth = 4; g.beginPath(); g.ellipse(MX, MY, rx, rx * SQ(ms), 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke();
        F(g, 12, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 4; g.strokeStyle = '#141210'; const lab = `힘 ${Math.round(k * 100)}%`; g.strokeText(lab, MX, MY - rx * SQ(ms) - 14); g.fillStyle = `hsl(${hue},85%,65%)`; g.fillText(lab, MX, MY - rx * SQ(ms) - 14); }
      else if (st === 'play' && !moving && shots > 0) { const [MX, MY, ms] = P(m.x, m.y), rx = R * 4 * ms + 6 + Math.sin(T * 5) * 3; g.strokeStyle = 'rgba(255,211,74,.75)'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(MX, MY, rx, rx * SQ(ms), 0, 0, 7); g.stroke(); }
      /* 돌(먼 것부터) */
      const order = stones.filter(s => !s.out).sort((a, b) => a.y - b.y); for (const s of order) { const [X, Y, sc] = P(s.x, s.y); stoneAt(s, X, Y, sc, 1); if (s.hv && Math.sin(T * 3) > .6) { const rx = R * 4 * sc; g.fillStyle = 'rgba(255,248,200,.7)'; g.beginPath(); g.ellipse(X - rx * .3 + Math.sin(T * 3) * rx * .4, Y - rx * .45, 2.5, 2.5, 0, 0, 7); g.fill(); } }
      /* 발사 바람 */
      if (flick > 0) { const [MX, MY] = P(m.x, m.y), k = 1 - flick / .25; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; g.lineWidth = 3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(MX - 30 - k * 30, MY + i * 8); g.lineTo(MX - 60 - k * 40, MY + i * 10); g.stroke(); } }
      /* 떨어지는 돌 */
      for (let i = falls.length - 1; i >= 0; i--) { const f = falls[i]; f.t += dt; if (f.t > .6) { falls.splice(i, 1); continue; } f.x += f.vx * dt; f.y += f.vy * dt; const [X, Y, sc] = P(f.x, f.y), drop = f.far ? -40 * f.t : 360 * f.t * f.t; stoneAt(f.s, X, Y + drop, sc * (1 - f.t * .3), f.far ? Math.max(0, 1 - f.t / .35) : Math.max(0, 1 - f.t / .6), true);
        if (!f.far && f.t > .3 && !f.puff) { f.puff = 1; for (let k = 0; k < 6; k++) sparks.push({ x: X, y: Y + drop, vx: (k - 2.5) * 30, vy: -40 - Math.random() * 30, t: 0, life: .35, c: 'rgba(255,255,255,.8)' }); } }
      /* 불꽃 · 고리 */
      for (let i = rings.length - 1; i >= 0; i--) { const r2 = rings[i]; r2.t += dt; if (r2.t > .3) { rings.splice(i, 1); continue; } const k = r2.t / .3, rx = (12 + k * (r2.big ? 50 : 32)) * r2.s; g.strokeStyle = `rgba(255,255,255,${.85 * (1 - k)})`; g.lineWidth = (r2.big ? 4 : 2.5) * (1 - k) + 1; g.beginPath(); g.ellipse(r2.x, r2.y, rx, rx * SQ(r2.s), 0, 0, 7); g.stroke(); }
      for (let i = sparks.length - 1; i >= 0; i--) { const p = sparks[i]; p.t += dt; if (p.t > p.life) { sparks.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; g.globalAlpha = 1 - p.t / p.life; g.fillStyle = p.c; g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); } g.globalAlpha = 1;
      for (const o of WATCH) if (o.f >= 400) watcher(o);
      /* 글자 */
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; const L = p.big ? (p.short ? 1.2 : 9) : .8; if (p.t > L) { pops.splice(i, 1); continue; } const k = Math.min(1, p.t / .14); F(g, p.big ? 34 * (1.3 - .3 * k) : p.sz * (1.25 - .25 * k), 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = p.big ? 7 : 5; g.strokeStyle = '#141210';
        g.globalAlpha = p.big && !p.short ? k : Math.max(0, Math.min(k, 1 - (p.t - L * .6) / (L * .4))); const yy = p.y - (p.big ? 0 : p.t * 34); g.strokeText(p.s, p.x, yy); g.fillStyle = p.col; g.fillText(p.s, p.x, yy); g.globalAlpha = 1; }
      drawAmb(dt);
      for (let i = conf.length - 1; i >= 0; i--) { const p = conf[i]; if (p.g) { p.vy += 300 * dt; if (p.y > H + 10) { conf.splice(i, 1); continue; } } p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 6; g.fillStyle = p.c; g.fillRect(p.x, p.y, 7, 4 + Math.abs(Math.sin(p.r)) * 4); }
      /* 지부장 말풍선 */
      if (st === 'won') bubble('졌다… 점심은 내가 산다!', 600, 108, '#7a5a10'); else if (st === 'fail') bubble(stones[0].out ? '자살골이네~ 야근 확정!' : '야근 확정~', 590, 108, '#c8302a');
      else if (T < 1.8) bubble('점심 내기 한 판! 지면 야근이야.', 620, 108, '#2d5a8a'); else if (says) bubble(says.s, 580, 108, says.col);
      g.textAlign = 'left';
    });
  } });
