/* ==== 대리 서명(trace) v8.2 리마스터 — 책상 위 결재 서류 5종 · 지부장 필기체 서명(고리 포함) · 만년필 잉크 · 직원 9명(사용자 전신 그림) ==== */
/* 규칙은 그대로(×4 좌표): 초록 점에서 누른 채 연필 자국을 따라 끝까지, 선에서 32px(완화 44) 넘게 벗어나거나 손을 떼면 실패, 18초. 달라진 것: 서명이 필기체(글자 조각 5개 · 고리 1~2개 · 밑줄 꼬리)라 조금 더 길고 어려움 */
const TR_MAPS = [
  { id: 'expense', doc: '지 출 결 의 서', name: '지출결의서', desk: ['#b07a46', '#8a5a30'], grain: 'rgba(60,30,10,.16)', paper: '#fffdf6', head: '#22355f', rows: ['품목', '금액', '사유', '지급일'] },
  { id: 'leave', doc: '휴 가 신 청 서', name: '휴가신청서', desk: ['#6e4a2e', '#4a2f1c'], grain: 'rgba(20,10,4,.2)', paper: '#fbf7ee', head: '#2f6a45', rows: ['기간', '종류', '사유', '비상연락'] },
  { id: 'trip', doc: '출 장 보 고 서', name: '출장보고서', desk: ['#8e9499', '#6d7378'], grain: 'rgba(255,255,255,.07)', paper: '#fdfdfb', head: '#7a3a2a', rows: ['출장지', '일정', '결과', '경비'] },
  { id: 'buy', doc: '구 매 요 청 서', name: '구매요청서', desk: ['#ddd6c8', '#c4bcab'], grain: 'rgba(90,70,40,.1)', paper: '#ffffff', head: '#3a4a8a', rows: ['품명', '수량', '단가', '납기'], mat: '#2f3a33' },
  { id: 'mou', doc: '업 무 협 약 서', name: '업무협약서', desk: ['#6a2f26', '#4a1d18'], grain: 'rgba(0,0,0,.18)', paper: '#fffaf0', head: '#5a2a5a', rows: ['협약 기관', '기간', '내용', '담당'], mat: '#2f5a44' }
];
const TR_NAMES = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
const TR_BAG = { map: -1, staff: -1 };
/* 서명 길 만들기(시드 → 같은 길). 글자 조각 5개를 이어 붙인 뒤 밑줄 꼬리, 6px 간격 점으로 다시 나눔 · 길이는 글자 높이로 맞춤 */
const TR_SIG = (R, box) => { const [BX, BY, BW, BH] = box, base = BY + 156;
  const G = { peak: [[14, -82], [30, -4]], loop: [[18, -46], [38, -100], [28, -124], [12, -108], [20, -52], [40, -4]], eloop: [[16, -26], [40, -64], [26, -82], [8, -60], [22, -10], [46, -2]], zig: [[12, -72], [26, 8], [40, -28]], wave: [[14, -36], [28, -12], [42, -42], [56, -10]] };
  const W = { peak: 34, loop: 46, eloop: 50, zig: 44, wave: 60 };
  let hs = 1;
  for (let tries = 0; tries < 60; tries++) {
    const kinds = ['loop', 'eloop', 'peak', 'zig', 'wave', ['peak', 'zig', 'wave'][Math.floor(R() * 3)]]; for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    const seq = kinds.slice(0, 5); if (!seq.some(k => k === 'loop' || k === 'eloop')) continue; if (seq.filter(k => k === 'loop' || k === 'eloop').length > 2) continue;
    let x = 0; const cp = [[-16, -26 - R() * 24]];
    for (const k of seq) { const sx = .95 + R() * .35, sy = (.76 + R() * .24) * hs; for (const [dx, dy] of G[k]) cp.push([x + dx * sx, dy * sy]); x += W[k] * sx + 8 + R() * 10; }
    const lx = cp[cp.length - 1][0]; cp.push([lx + 26, 24], [lx + 42, 46], [lx + 24, 62]); const ux = lx * (.05 + R() * .2); cp.push([(lx + ux) * .5, 58 + R() * 6], [ux + 14, 54], [ux - 6, 40 + R() * 8]);
    const xs = cp.map(p => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), room = BW - 90, sc = Math.min(1.4, room / (x1 - x0)), ox = BX + 45 + (room - (x1 - x0) * sc) / 2 - x0 * sc;
    const P = cp.map(([px, py]) => [ox + px * sc, base + py]);
    /* 구심 캣멀-롬(고리에서 꼬이지 않게) */
    const dense = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const tj = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), .5) || 1e-3, t1 = tj(p0, p1), t2 = t1 + tj(p1, p2), t3 = t2 + tj(p2, p3), t0 = 0;
      for (let s = 1; s <= 24; s++) { const t = t1 + (t2 - t1) * s / 24, L = (a, b, ta, tb) => [(tb - t) / (tb - ta) * a[0] + (t - ta) / (tb - ta) * b[0], (tb - t) / (tb - ta) * a[1] + (t - ta) / (tb - ta) * b[1]];
        const A1 = i === 0 ? L(p1, p1, t0, t1 + 1e-3) : L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = i + 2 >= P.length ? p2 : L(p2, p3, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3); dense.push(L(B1, B2, t1, t2)); } }
    const pts = [dense[0]]; let px = dense[0][0], py = dense[0][1], acc = 0; for (let i = 1; i < dense.length; i++) { const [bx, by] = dense[i]; let seg = Math.hypot(bx - px, by - py);
      while (acc + seg >= 6) { const u = (6 - acc) / seg; px += (bx - px) * u; py += (by - py) * u; pts.push([px, py]); seg = Math.hypot(bx - px, by - py); acc = 0; } acc += seg; px = bx; py = by; }
    if (acc > 1) pts.push(dense[dense.length - 1]);
    if (pts.some(([qx, qy]) => qx < BX + 12 || qx > BX + BW - 12 || qy < BY + 28 || qy > BY + BH - 8)) { hs *= .97; continue; }
    /* 길이 1450~1900px(원래 약 1600px): 벗어나면 글자 높이를 줄이거나 키워 다시 */
    const len = (pts.length - 1) * 6; if (len > 1900) { hs *= .94; continue; } if (len < 1450) { hs = Math.min(1.15, hs * 1.05); continue; }
    return pts; }
  return null; };
add({ id: 'trace', name: '대리 서명', cmd: '지부장의 서명을 선을 따라 그대로 그려라', hint: '초록 점에서 누른 채 연필 자국을 따라 빨간 점까지 · 벗어나거나 손을 떼면 실패', boss: '결재는 자네가 대신 사인하게. 똑같이.', time: 18, lv: 2, icon: '✍️',
  setup(root, c) {
    const TST = window.__traceTest || null, W = 852, H = 548, PX = 150, PW = 540, PY = 40, BOX = [178, 272, 484, 232], tol = c.relax ? 44 : 32, ADV = 20, WIN = 14;
    const STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
    let si = TST && TST.staff != null ? Math.max(0, STAFF.indexOf(String(TST.staff))) : Math.floor(Math.random() * 9); if (!(TST && TST.staff != null) && si === TR_BAG.staff) si = (si + 1 + Math.floor(Math.random() * 8)) % 9; TR_BAG.staff = si;
    let mi = TST && TST.map != null ? Math.max(0, TR_MAPS.findIndex((m, i) => m.id === TST.map || i === TST.map)) : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mi === TR_BAG.map) mi = (mi + 1 + Math.floor(Math.random() * 4)) % 5; TR_BAG.map = mi;
    const sid = STAFF[si], M = TR_MAPS[mi]; let PARTS = null; staffParts(sid, 520, p => { PARTS = p; });
    let sd = TST && TST.seed ? TST.seed : 1 + Math.floor(Math.random() * 2147483000); const R = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    let pts = null; for (let k = 0; !pts && k < 6; k++) pts = TR_SIG(R, BOX); if (!pts) { pts = []; for (let x = 230; x <= 610; x += 6) pts.push([x, 400 + Math.sin(x / 30) * 50]); } const N = pts.length;
    let ds = 7 + mi * 131; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; };
    const lead = STAFF[(si + 1 + Math.floor(rr() * 8)) % 9], dd = 1 + Math.floor(rr() * 28);
    if (!document.getElementById('tr-css')) document.head.append(h('style', { id: 'tr-css' }, `
.tr{position:absolute;inset:0;overflow:hidden;background:#3a2616;font-family:'Galmuri11','Galmuri Display',sans-serif;user-select:none;-webkit-user-select:none;touch-action:none;color:#fff}
.tr-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block;cursor:none;touch-action:none}
.tr-tag{position:absolute;left:12px;top:10px;padding:5px 10px;border-radius:8px;background:rgba(20,14,10,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:12px;line-height:1.3;pointer-events:none}
.tr-tag b{display:block;font-size:15px;color:#ffd36b}
.tr-hud{position:absolute;right:12px;top:10px;padding:7px 12px;border-radius:8px;background:rgba(20,14,10,.74);box-shadow:0 0 0 2px rgba(255,255,255,.14) inset;font-size:13px;pointer-events:none;min-width:132px}
.tr-hud b{color:#ffe08a}
.tr-bar{margin-top:5px;height:7px;border-radius:4px;background:#3a3028;overflow:hidden}
.tr-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5aa86a,#F2BB66);border-radius:4px}
`));
    root.classList.add('tr');
    const cv = h('canvas', { class: 'tr-cv', width: W * 2, height: H * 2 }), g = cv.getContext('2d');
    const pB = h('b', null, '초록 점에서 시작'), bar = h('i');
    root.append(cv, h('div', { class: 'tr-tag' }, h('b', null, '결재 서류 · ' + M.name), '지부장 서명란'), h('div', { class: 'tr-hud' }, '서명 ', pB, h('div', { class: 'tr-bar' }, bar)));
    const mk = (w, hh) => { const k = document.createElement('canvas'); k.width = w * 2; k.height = hh * 2; const q = k.getContext('2d'); q.scale(2, 2); return [k, q]; };
    const F = (q, px, wt) => { q.font = `${wt || 700} ${px}px 'Galmuri11',sans-serif`; };
    const sigPath = (q, s, ox, oy) => { q.beginPath(); pts.forEach(([x, y], i) => { const X = ox + (x - BOX[0]) * s, Y = oy + (y - BOX[1]) * s; if (i) q.lineTo(X, Y); else q.moveTo(X, Y); }); };
    const seal = (q, x, y, r, name, col) => { q.strokeStyle = col; q.lineWidth = 2.2; q.beginPath(); q.arc(x, y, r, 0, 7); q.stroke(); q.lineWidth = 1; q.beginPath(); q.arc(x, y, r - 3.5, 0, 7); q.stroke(); q.fillStyle = col; F(q, name.length > 2 ? 9 : 11); q.textAlign = 'center'; q.textBaseline = 'middle'; const a = [...name]; if (a.length <= 2) q.fillText(name, x, y + 1); else { q.fillText(a.slice(0, 2).join(''), x, y - 5); q.fillText(a.slice(2).join(''), x, y + 7); } };

    /* ---------- 책상 · 서류(한 번만 그림) ---------- */
    const [bgC, q] = mk(W, H); {
      const dg = q.createLinearGradient(0, 0, W, H); dg.addColorStop(0, M.desk[0]); dg.addColorStop(1, M.desk[1]); q.fillStyle = dg; q.fillRect(0, 0, W, H);
      q.strokeStyle = M.grain; for (let i = 0; i < 70; i++) { const y = rr() * H, a = 2 + rr() * 6; q.lineWidth = .6 + rr() * 1.6; q.beginPath(); for (let x = -10; x <= W + 10; x += 24) q.lineTo(x, y + Math.sin(x / (60 + a * 10) + i) * a); q.stroke(); }
      if (M.id === 'trip') { q.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 3) q.fillRect(0, y, W, 1); }
      if (M.mat) { q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.roundRect(PX - 30, 14, PW + 60, H, 10); q.fill(); q.fillStyle = M.mat; q.beginPath(); q.roundRect(PX - 34, 10, PW + 60, H, 10); q.fill(); q.strokeStyle = 'rgba(255,255,255,.18)'; q.setLineDash([5, 5]); q.lineWidth = 1.5; q.beginPath(); q.roundRect(PX - 26, 18, PW + 44, H, 6); q.stroke(); q.setLineDash([]); }
      /* 소품: 왼쪽 */
      { const x = 22, y = 64; q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x + 4, y + 4, 110, 84); q.fillStyle = '#fffef8'; q.fillRect(x, y, 110, 84); q.fillStyle = '#c8463a'; q.fillRect(x, y, 110, 16); q.fillStyle = '#fff'; F(q, 10); q.textAlign = 'left'; q.textBaseline = 'middle'; q.fillText('서명 견본 · 지피티', x + 6, y + 8.5);
        q.strokeStyle = '#1a2a5a'; q.lineWidth = 1.4; q.lineJoin = q.lineCap = 'round'; sigPath(q, .2, x + 6, y + 18); q.stroke();
        q.fillStyle = '#8a8f9a'; q.fillRect(x + 44, y - 8, 22, 12); q.fillStyle = '#b9bec8'; q.fillRect(x + 46, y - 6, 18, 4); }
      { const x = 76, y = 238; q.fillStyle = 'rgba(0,0,0,.28)'; q.beginPath(); q.arc(x + 5, y + 6, 36, 0, 7); q.fill(); q.fillStyle = '#f4f0e8'; q.beginPath(); q.arc(x, y, 36, 0, 7); q.fill(); q.fillStyle = '#e0dbd0'; q.beginPath(); q.arc(x, y, 29, 0, 7); q.fill(); q.fillStyle = '#5a3518'; q.beginPath(); q.arc(x, y, 26, 0, 7); q.fill(); q.fillStyle = 'rgba(255,230,190,.35)'; q.beginPath(); q.ellipse(x - 8, y - 9, 10, 5, -.6, 0, 7); q.fill(); q.fillStyle = '#f4f0e8'; q.beginPath(); q.roundRect(x + 32, y - 9, 22, 18, 7); q.fill(); q.fillStyle = M.desk[1]; q.beginPath(); q.roundRect(x + 37, y - 4, 12, 8, 4); q.fill();
        q.strokeStyle = 'rgba(90,50,20,.25)'; q.lineWidth = 3; q.beginPath(); q.arc(x - 6, y + 58, 30, .3, 2.6); q.stroke(); }
      { const x = 24, y = 336; q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x + 4, y + 4, 100, 34); q.fillStyle = '#2c2c34'; q.beginPath(); q.roundRect(x, y, 100, 34, 6); q.fill(); q.fillStyle = '#4a4a56'; q.fillRect(x + 6, y + 6, 88, 12); q.fillStyle = '#c8463a'; q.beginPath(); q.roundRect(x + 70, y + 20, 26, 10, 3); q.fill(); q.fillStyle = '#9aa0aa'; q.fillRect(x + 8, y + 22, 50, 6); }
      { const x = 30, y = 410; q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(x + 4, y + 4, 92, 92); q.fillStyle = '#ffe680'; q.fillRect(x, y, 92, 92); q.fillStyle = 'rgba(0,0,0,.06)'; q.fillRect(x, y, 92, 14); q.fillStyle = '#5a4a1a'; F(q, 11); q.textAlign = 'left'; q.fillText('오늘 할 일', x + 8, y + 26); F(q, 10, 400); q.fillText('□ 결재 올리기', x + 8, y + 46); q.fillText('□ 서명 받기', x + 8, y + 62); q.fillText('□ 칼퇴!!', x + 8, y + 78); q.strokeStyle = '#c8463a'; q.lineWidth = 2; q.beginPath(); q.moveTo(x + 10, y + 42); q.lineTo(x + 14, y + 48); q.lineTo(x + 22, y + 36); q.stroke(); }
      /* 소품: 오른쪽 위 */
      { const x = 722, y = 40; q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.roundRect(x + 4, y + 4, 104, 50, 6); q.fill(); q.fillStyle = '#3a2a1a'; q.beginPath(); q.roundRect(x, y, 104, 50, 6); q.fill(); q.fillStyle = '#c9a24a'; q.beginPath(); q.roundRect(x + 4, y + 4, 96, 42, 4); q.fill(); q.fillStyle = '#3a2a1a'; F(q, 9); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('지력상사 지부장', x + 52, y + 17); F(q, 15); q.fillText('지 피 티', x + 52, y + 33); }
      { const x = 772, y = 128; q.fillStyle = 'rgba(0,0,0,.28)'; q.beginPath(); q.arc(x + 4, y + 5, 26, 0, 7); q.fill(); q.fillStyle = '#7a4a2a'; q.beginPath(); q.arc(x, y, 26, 0, 7); q.fill(); q.fillStyle = '#4a7a3a'; for (let i = 0; i < 9; i++) { const a = i * .7; q.beginPath(); q.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 15, 7, a, 0, 7); q.fill(); } q.fillStyle = '#6aa04a'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .4; q.beginPath(); q.ellipse(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 10, 5, a, 0, 7); q.fill(); } }
      { const x = 732, y = 186; q.fillStyle = 'rgba(0,0,0,.25)'; q.beginPath(); q.roundRect(x + 3, y + 3, 56, 40, 6); q.fill(); q.fillStyle = '#2a2a30'; q.beginPath(); q.roundRect(x, y, 56, 40, 6); q.fill(); q.fillStyle = '#c8463a'; q.beginPath(); q.ellipse(x + 28, y + 20, 21, 14, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,255,255,.18)'; q.beginPath(); q.ellipse(x + 22, y + 15, 8, 4, 0, 0, 7); q.fill(); }
      /* 서류 */
      q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(PX + 6, PY + 8, PW, H); q.fillStyle = M.paper; q.fillRect(PX, PY, PW, H);
      q.fillStyle = 'rgba(0,0,0,.035)'; q.fillRect(PX + PW - 3, PY, 3, H);
      q.fillStyle = M.head; F(q, 26); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(M.doc, PX + 172, PY + 40);
      q.fillStyle = '#6a6458'; F(q, 10, 400); q.textAlign = 'left'; q.fillText(`문서 번호 지력-2026-${String(100 + Math.floor(rr() * 800))}`, PX + 28, PY + 74); q.fillText(`작성일 2026. 12. ${String(dd).padStart(2, '0')}.  ·  작성자 ${TR_NAMES[sid]}`, PX + 28, PY + 90);
      /* 결재란 */
      { const gx = PX + PW - 250, gy = PY + 16, cw = 74; q.strokeStyle = '#3a3a3a'; q.lineWidth = 1.2; q.strokeRect(gx - 22, gy, 22 + cw * 3, 82); q.fillStyle = '#f0ece2'; q.fillRect(gx - 21.4, gy + .6, 21, 81); q.beginPath(); q.moveTo(gx, gy); q.lineTo(gx, gy + 82); q.stroke(); q.fillStyle = '#3a3a3a'; F(q, 10); q.textAlign = 'center'; q.fillText('결', gx - 11, gy + 30); q.fillText('재', gx - 11, gy + 52);
        ['담당', '팀장', '지부장'].forEach((t, i) => { const x = gx + i * cw; q.strokeStyle = '#3a3a3a'; q.beginPath(); q.moveTo(x, gy); q.lineTo(x, gy + 82); q.moveTo(x, gy + 20); q.lineTo(x + cw, gy + 20); q.stroke(); q.fillStyle = '#3a3a3a'; F(q, 10); q.fillText(t, x + cw / 2, gy + 10.5); });
        seal(q, gx + cw / 2, gy + 51, 19, TR_NAMES[sid], '#c8463a'); seal(q, gx + cw * 1.5, gy + 51, 19, TR_NAMES[lead], '#c8463a'); q.strokeStyle = '#3a3a3a'; q.lineWidth = 1.2; q.strokeRect(gx - 22, gy, 22 + cw * 3, 82); }
      /* 본문 표 */
      { const tx = PX + 28, ty = PY + 110, rw = PW - 56; q.strokeStyle = '#8a8478'; q.lineWidth = 1; M.rows.forEach((r, i) => { const y = ty + i * 28; q.fillStyle = '#f1ede2'; q.fillRect(tx, y, 88, 28); q.strokeRect(tx, y, rw, 28); q.beginPath(); q.moveTo(tx + 88, y); q.lineTo(tx + 88, y + 28); q.stroke(); q.fillStyle = '#4a463e'; F(q, 11); q.textAlign = 'center'; q.fillText(r, tx + 44, y + 14.5);
          q.fillStyle = '#b9b2a4'; let x = tx + 102; while (x < tx + rw - 40) { const w = 16 + rr() * 54; if (x + w > tx + rw - 14) break; q.fillRect(x, y + 11, w, 6); x += w + 8; } }); }
      /* 서명란 */
      { const [bx, by, bw, bh] = BOX; q.fillStyle = 'rgba(242,187,102,.08)'; q.fillRect(bx, by, bw, bh); q.strokeStyle = '#8a8478'; q.lineWidth = 1.2; q.strokeRect(bx, by, bw, bh); q.fillStyle = '#f1ede2'; q.fillRect(bx + .6, by + .6, 118, 20); q.fillStyle = '#4a463e'; F(q, 10); q.textAlign = 'left'; q.fillText('지부장 서명 (견본과 같이)', bx + 8, by + 11);
        q.strokeStyle = '#c9c2b2'; q.setLineDash([2, 4]); q.beginPath(); q.moveTo(bx + 30, by + bh - 28); q.lineTo(bx + bw - 30, by + bh - 28); q.stroke(); q.setLineDash([]);
        /* 연필 자국(안내선) */
        q.strokeStyle = 'rgba(90,90,96,.5)'; q.lineWidth = 2.6; q.lineJoin = q.lineCap = 'round'; q.setLineDash([7, 6]); sigPath(q, 1, bx, by); q.stroke(); q.setLineDash([]);
        q.strokeStyle = 'rgba(90,90,96,.16)'; q.lineWidth = 9; sigPath(q, 1, bx, by); q.stroke(); }
      q.fillStyle = '#a8a294'; F(q, 9, 400); q.textAlign = 'right'; q.fillText('지력상사 주식회사', PX + PW - 24, BOX[1] + BOX[3] + 22);
    }
    const [inkC, iq] = mk(W, H); iq.lineCap = iq.lineJoin = 'round';

    /* ---------- 상태 · 판정(원래 식: 앞쪽 몇 점 중 가장 가까운 점까지 거리 > 허용치면 실패. 점 간격 6px · 앞쪽 14점(84px)만 봄. 진행은 '가장 가까운 점'으로 — 고리 목에서 건너뛰지 않게) ---------- */
    let idx = 0, drawing = false, st = 'ready', t = 0, endT = 0, warn = 0, mx = W / 2, my = H / 2, inside = false, last = null, why = '', pop = '', popC = '#ffe08a', stampT = -1;
    const show = () => { const p = Math.round(idx / (N - 1) * 100); pB.textContent = st === 'ready' ? '초록 점에서 시작' : p + '%'; bar.style.width = p + '%'; };
    const toStage = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const end = (ok, msg, word) => { drawing = false; st = ok ? 'won' : 'bad'; endT = 0; c.pause(true);
      if (ok) { pop = ''; stampT = 0; sfx.ok(); c.after(1100, () => c.win()); } else { pop = word; popC = '#ff8a7a'; why = msg; sfx.tap(); c.after(1000, () => c.fail(msg)); } };
    const feed = (x, y, tm) => { mx = x; my = y; if (!drawing || c.over || st !== 'draw') return;
      let best = 1e9, bi = idx; for (let i = idx; i < Math.min(N, idx + WIN); i++) { const d = Math.hypot(x - pts[i][0], y - pts[i][1]); if (d < best) { best = d; bi = i; } } if (best <= ADV) idx = Math.max(idx, bi);
      warn = Math.min(1, best / tol);
      if (last) { const dist = Math.hypot(x - last[0], y - last[1]), sp = dist / Math.max(1, tm - last[2]) * 1000, w = Math.max(1.8, Math.min(4.4, 4.6 - sp * .0035)); iq.strokeStyle = best > tol * .75 ? '#7a2a5a' : '#1c2a66'; iq.lineWidth = (last[3] + w) / 2; iq.beginPath(); iq.moveTo(last[0], last[1]); iq.lineTo(x, y); iq.stroke(); last = [x, y, tm, w]; } else last = [x, y, tm, 3.2];
      show();
      if (best > tol) { end(false, '서명이 선을 벗어나 삐뚤어졌습니다.\n누가 봐도 위조입니다.', '삐뚤어짐!'); return; }
      if (idx >= N - 3) end(true); };
    c.on(cv, 'pointerdown', e => { e.preventDefault(); const [x, y] = toStage(e); mx = x; my = y; inside = true; if (c.over || st !== 'ready') return;
      if (Math.hypot(x - pts[0][0], y - pts[0][1]) <= 36) { try { cv.setPointerCapture(e.pointerId); } catch (er) {} drawing = true; st = 'draw'; idx = 0; last = null; tone(880, .04, 'sine', .03); feed(x, y, performance.now()); } });
    c.on(cv, 'pointermove', e => { inside = true; const list = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (list && list.length) for (const ev of list) { const [x, y] = toStage(ev); feed(x, y, ev.timeStamp || performance.now()); if (st !== 'draw') break; } else { const [x, y] = toStage(e); feed(x, y, performance.now()); } });
    c.on(cv, 'pointerleave', () => { if (!drawing) inside = false; });
    const up = () => { if (drawing && st === 'draw' && !c.over) end(false, '서명 도중에 펜을 뗐습니다.\n한 번에 끝까지 그려야 합니다.', '펜을 뗐음!'); };
    c.on(window, 'pointerup', up); c.on(window, 'pointercancel', up);
    window.__toegun.trace = { st: () => ({ t: +t.toFixed(3), st, idx, n: N, drawing, warn: +warn.toFixed(2), tol, map: M.id, staff: sid, why }), pts: () => pts.map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]) };
    c.cleanup(() => { window.__traceLast = { st, idx, n: N, map: M.id, staff: sid, len: (N - 1) * 6 }; delete window.__toegun.trace; });

    const pen = (x, y) => { g.save(); g.translate(x, y); g.rotate(-.62); g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(10, 6, 96, 13, 6); g.fill();
      g.fillStyle = '#c9a24a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(16, -5); g.lineTo(16, 5); g.closePath(); g.fill(); g.strokeStyle = '#6a5020'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(14, 0); g.stroke();
      g.fillStyle = '#1a1a22'; g.beginPath(); g.roundRect(15, -6.5, 34, 13, 3); g.fill(); g.fillStyle = '#c9a24a'; g.fillRect(48, -7, 4, 14); g.fillStyle = '#22223a'; g.beginPath(); g.roundRect(51, -7, 48, 14, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(20, -4.5, 76, 2.5); g.fillStyle = '#c9a24a'; g.fillRect(62, -9, 26, 3); g.restore(); };

    c.frame(dt => {
      t += dt; if (st === 'won' || st === 'bad') endT += dt; if (stampT >= 0) stampT += dt;
      g.setTransform(2, 0, 0, 2, 0, 0); g.drawImage(bgC, 0, 0, W, H); g.drawImage(inkC, 0, 0, W, H);
      /* 시작 · 끝 점, 앞쪽 안내 */
      const s0 = pts[0], e0 = pts[N - 1], pulse = .5 + .5 * Math.sin(t * 5);
      if (st === 'ready') { g.strokeStyle = `rgba(61,140,93,${.35 + pulse * .5})`; g.lineWidth = 3; g.beginPath(); g.arc(s0[0], s0[1], 16 + pulse * 6, 0, 7); g.stroke(); g.fillStyle = '#2f6a45'; F(g, 12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('여기서 시작', s0[0], s0[1] - 34); }
      g.fillStyle = '#3D8C5D'; g.beginPath(); g.arc(s0[0], s0[1], 10, 0, 7); g.fill(); g.fillStyle = '#B8402F'; g.beginPath(); g.arc(e0[0], e0[1], 10, 0, 7); g.fill(); g.fillStyle = '#FFFDF8'; g.beginPath(); g.arc(s0[0], s0[1], 3.5, 0, 7); g.arc(e0[0], e0[1], 3.5, 0, 7); g.fill();
      if (st === 'draw') { const a = pts[Math.min(N - 1, idx + 8)]; g.fillStyle = `rgba(242,187,102,${.45 + pulse * .45})`; g.beginPath(); g.arc(a[0], a[1], 6, 0, 7); g.fill(); g.strokeStyle = 'rgba(242,187,102,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(a[0], a[1], 9 + pulse * 3, 0, 7); g.stroke();
        if (warn > .7) { g.strokeStyle = `rgba(224,80,58,${(warn - .7) / .3 * .8})`; g.lineWidth = 3; g.beginPath(); g.arc(mx, my, tol * .9, 0, 7); g.stroke(); } }
      /* 끝났을 때: 결재란에 작은 서명 · 결재 완료 도장 */
      if (st === 'won') { const gx = PX + PW - 250 + 148, gy = PY + 36; g.strokeStyle = '#1c2a66'; g.lineWidth = 1.2; g.lineJoin = g.lineCap = 'round'; const s = Math.min(1, endT / .3); g.globalAlpha = s; sigPath(g, .13, gx + 6, gy + 4); g.stroke(); g.globalAlpha = 1;
        const u = Math.min(1, stampT / .22), sc = 1.8 - .8 * u * u; g.save(); g.translate(PX + PW - 150, PY + 214); g.rotate(-.18); g.scale(sc, sc); g.globalAlpha = Math.min(1, u * 1.5) * .9; g.strokeStyle = '#c8463a'; g.lineWidth = 4; g.beginPath(); g.roundRect(-82, -30, 164, 60, 8); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.roundRect(-75, -23, 150, 46, 5); g.stroke(); g.fillStyle = '#c8463a'; F(g, 24); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('결재 완료', 0, 1); g.restore(); g.globalAlpha = 1; }
      /* 직원(오른쪽 아래, 서명을 지켜봄) */
      if (PARTS) { const fx0 = 774, fy = 604, bob = st === 'draw' ? (Math.floor(t * 4) % 2) : 0; g.setTransform(1, 0, 0, 1, 0, 0); for (const k of ['l', 'r', 'u']) { const p = PARTS[k]; g.drawImage(p.c, Math.round(fx0 * 2 + p.x), Math.round(fy * 2 + p.y - (k === 'u' ? bob * 2 : 0))); } g.setTransform(2, 0, 0, 2, 0, 0);
        const hx = fx0 + 40, hy = fy - 226; if (st === 'draw' && warn > .55 || st === 'bad') { for (let i = 0; i < 2; i++) { const p = (t * 1.4 + i * .5) % 1; g.globalAlpha = 1 - p; g.fillStyle = '#7ac8ff'; g.beginPath(); g.moveTo(hx + i * 12, hy + p * 26 - 6); g.quadraticCurveTo(hx + i * 12 + 6, hy + p * 26 + 4, hx + i * 12, hy + p * 26 + 6); g.quadraticCurveTo(hx + i * 12 - 6, hy + p * 26 + 4, hx + i * 12, hy + p * 26 - 6); g.fill(); } g.globalAlpha = 1; }
        if (st === 'bad' || st === 'won') { F(g, 26, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 5; g.strokeStyle = '#1a120c'; const s = st === 'bad' ? '!' : '♪'; g.strokeText(s, fx0 - 44, fy - 250); g.fillStyle = st === 'bad' ? '#ff6a55' : '#ffe08a'; g.fillText(s, fx0 - 44, fy - 250); } }
      if (pop) { F(g, 34, 900); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#1a120c'; g.strokeText(pop, 420, BOX[1] - 26); g.fillStyle = popC; g.fillText(pop, 420, BOX[1] - 26); }
      if (inside || drawing) pen(mx, my);
      g.textAlign = 'left';
    });
  } });
