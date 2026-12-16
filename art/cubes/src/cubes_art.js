/* 지력상사 재고 실사 v7.1 — 픽셀 그림(배경 5종 반해상도 426×274 · 상자 면 32×32 · 팔레트 나무) */
const IV_ART = (() => {
  const FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif", BW = 426, BH = 274, HY = 102;
  const mk = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.imageSmoothingEnabled = false; return [k, g]; };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dth = (x, y, v) => v * 16 > BAY[(y & 3) * 4 + (x & 3)];
  const rnd = s => () => { s = (s * 1103515245 + 12345) >>> 0; return (s >>> 8) / 16777216; };
  const T = (g, s, x, y, col, size, bold) => { g.font = `${bold ? 'bold ' : ''}${size}px ${FNT}`; g.textBaseline = 'top'; g.fillStyle = col; g.fillText(s, Math.round(x), Math.round(y)); };
  const TC = (g, s, cx, y, col, size, bold) => { g.font = `${bold ? 'bold ' : ''}${size}px ${FNT}`; g.textBaseline = 'top'; g.fillStyle = col; g.fillText(s, Math.round(cx - g.measureText(s).width / 2), Math.round(y)); };

  /* 맵 색 */
  const TH = {
    B03: { ceil: '#2f3546', beam: '#262b3a', wall: '#7d899e', wall2: '#74809a', seam: '#5f6a80', base: '#4a5366', fl: ['#8d929b', '#878c95'], fline: '#70757e', speck: '#7b8089', lamp: '#ffd98a', spot: [255, 236, 196], vig: .5 },
    A01: { ceil: '#3e3a36', beam: '#332f2b', wall: '#a39684', wall2: '#998c7a', seam: '#857867', base: '#5e554a', fl: ['#9b978e', '#958f86'], fline: '#7d786f', speck: '#8a857c', lamp: '#fff1c8', spot: [255, 244, 214], vig: .4 },
    C07: { ceil: '#4b5d6c', beam: '#3f505e', wall: '#c3d4e1', wall2: '#b8cad8', seam: '#94aabb', base: '#7c92a4', fl: ['#b4c5d0', '#adbfcb'], fline: '#93a7b5', speck: '#a1b4c1', lamp: '#e9f7ff', spot: [232, 246, 255], vig: .38 },
    D12: { ceil: '#12141d', beam: '#0c0e15', wall: '#2b3043', wall2: '#272c3d', seam: '#1d2131', base: '#191c28', fl: ['#474b57', '#434752'], fline: '#363a45', speck: '#3e424d', lamp: '#ffd27a', spot: [255, 226, 160], vig: .72 },
    E05: { ceil: '#4a4436', beam: '#3e392d', wall: '#b8ac93', wall2: '#aea28a', seam: '#958a72', base: '#6e6553', fl: ['#90887a', '#8a8274'], fline: '#766f62', speck: '#817a6d', lamp: '#f4fbff', spot: [246, 250, 240], vig: .42 } };

  /* ---------- 배경 소품 ---------- */
  const DIMBOX = ['#7a6248', '#6e573f', '#866b4d', '#5f4c38', '#8a7458'], CRATE = ['#3f5f86', '#55657a', '#4b6f97'];
  const shelf = (g, x, y, w, h, frame, beam, lv, r, kind) => {
    R(g, x, y, 3, h, frame); R(g, x + w - 3, y, 3, h, frame); if (w > 70) R(g, x + (w >> 1) - 1, y, 3, h, frame);
    for (let i = 0; i < lv; i++) { const by = y + Math.round(i * h / lv);
      R(g, x, by + Math.round(h / lv) - 3, w, 3, beam); R(g, x, by + Math.round(h / lv) - 1, w, 1, 'rgba(0,0,0,.35)');
      let cx = x + 4; const top = by + 3, bh = Math.round(h / lv) - 7;
      while (cx < x + w - 8) { const bw = 8 + Math.floor(r() * 10), hh = Math.max(5, Math.round(bh * (.55 + r() * .45)));
        if (cx + bw > x + w - 4) break;
        if (kind === 'doc') { R(g, cx, top + bh - hh, bw, hh, r() < .5 ? '#cfc8b8' : '#bdb5a3'); R(g, cx + 2, top + bh - hh + 2, bw - 4, 3, '#efe9da'); R(g, cx + (bw >> 1) - 1, top + bh - 5, 3, 2, '#5d564a'); }
        else if (kind === 'steel') { R(g, cx, top + bh - hh, bw, hh, r() < .5 ? '#8ea2b0' : '#7d92a2'); R(g, cx, top + bh - hh, bw, 1, '#c5d4de'); }
        else if (r() < .3) { const c = CRATE[Math.floor(r() * 3)]; R(g, cx, top + bh - hh, bw, hh, c); for (let k = cx + 2; k < cx + bw - 1; k += 3) R(g, k, top + bh - hh + 2, 1, hh - 3, 'rgba(0,0,0,.25)'); }
        else { const c = DIMBOX[Math.floor(r() * 5)]; R(g, cx, top + bh - hh, bw, hh, c); R(g, cx + (bw >> 1) - 1, top + bh - hh, 2, hh, 'rgba(220,200,160,.35)'); R(g, cx, top + bh - hh, bw, 1, 'rgba(255,240,210,.2)'); }
        cx += bw + 1 + Math.floor(r() * 3); }
    }
  };
  const lamp = (g, x, y, th, cold) => {
    R(g, x, 0, 1, y, '#15171f'); R(g, x - 6, y, 13, 3, cold ? '#d8e2ea' : '#39404f'); R(g, x - 8, y + 3, 17, 2, cold ? '#b9c6d0' : '#2a2f3b');
    R(g, x - 3, y + 5, 7, 2, th.lamp);
    for (let yy = 0; yy < 46; yy++) { const half = 4 + yy * .55; for (let xx = -half; xx <= half; xx++) if (dth(x + xx | 0, y + 7 + yy, .16 * (1 - yy / 46))) R(g, x + xx, y + 7 + yy, 1, 1, th.lamp); }
  };
  const tube = (g, x, y, w) => { R(g, x, y, w, 4, '#cfd8de'); R(g, x + 2, y + 4, w - 4, 2, '#f4fbff'); R(g, x + 3, y + 6, w - 6, 1, 'rgba(244,251,255,.4)'); R(g, x + 4, 0, 1, y, '#4b4f57'); R(g, x + w - 5, 0, 1, y, '#4b4f57'); };
  const sign = (g, cx, y, txt) => { const w = 76; R(g, cx - w / 2 - 1, y - 1, w + 2, 18, '#13281f'); R(g, cx - w / 2, y, w, 16, '#2f6b52'); R(g, cx - w / 2 + 3, y + 3, 10, 10, '#f2bb66'); R(g, cx - w / 2 + 5, y + 5, 6, 6, '#2f6b52'); R(g, cx - w / 2 + 7, y + 5, 2, 4, '#f2bb66');
    TC(g, txt || '지력상사', cx + 6, y + 3, '#fff8e6', 10, true); };
  const plate = (g, cx, y, txt, bg, fg) => { g.font = `bold 9px ${FNT}`; const w = Math.ceil(g.measureText(txt).width) + 10; R(g, cx - w / 2 - 1, y - 1, w + 2, 14, '#11131a'); R(g, cx - w / 2, y, w, 12, bg); TC(g, txt, cx, y + 2, fg, 9, true); };
  const post = (g, x, yb, h) => { h = h || 20; R(g, x, yb - h, 6, h, '#f2c230'); for (let i = 0; i < h; i += 6) R(g, x, yb - h + i + 3, 6, 3, '#1d1f26'); R(g, x - 1, yb - h - 2, 8, 2, '#c99a18'); R(g, x + 1, yb - h, 1, h, 'rgba(255,255,255,.3)'); R(g, x - 2, yb, 10, 1, 'rgba(0,0,0,.35)'); };
  const jack = (g, x, yb, flip) => { const s = flip ? -1 : 1, X = v => flip ? x - v : x + v;
    R(g, Math.min(X(0), X(34)), yb - 4, 34, 3, '#e0a91c'); R(g, Math.min(X(0), X(34)), yb - 1, 34, 1, '#1d1f26'); R(g, Math.min(X(2), X(32)), yb - 6, 30, 2, '#f6c84a');
    R(g, Math.min(X(30), X(38)), yb - 12, 8, 9, '#e0a91c'); R(g, Math.min(X(30), X(38)), yb - 12, 8, 2, '#f6c84a');
    for (let i = 0; i < 14; i++) R(g, X(36 + i * .55 * s * s), yb - 13 - i, 2, 1, '#2b2e38'); R(g, X(43) - 3, yb - 28, 7, 2, '#2b2e38');
    R(g, Math.min(X(4), X(8)), yb - 2, 4, 3, '#24262e'); R(g, Math.min(X(33), X(37)), yb - 2, 4, 3, '#24262e'); };
  const emptyPallets = (g, x, yb, n) => { for (let i = 0; i < n; i++) { const y = yb - 5 - i * 5; R(g, x, y, 44, 2, '#a07a4c'); R(g, x, y + 2, 4, 3, '#7a5a36'); R(g, x + 20, y + 2, 4, 3, '#7a5a36'); R(g, x + 40, y + 2, 4, 3, '#7a5a36'); R(g, x, y, 44, 1, '#c09460'); } R(g, x - 1, yb, 46, 1, 'rgba(0,0,0,.35)'); };
  const boxPile = (g, x, yb, r, dark) => { const cols = [[0, 0], [12, 0], [24, 0], [6, 1], [18, 1], [12, 2]]; for (const [dx, lv] of cols) { if (lv && r() < .25) continue; const c = DIMBOX[Math.floor(r() * 5)]; R(g, x + dx, yb - 11 - lv * 11, 11, 11, c); R(g, x + dx + 4, yb - 11 - lv * 11, 3, 11, 'rgba(225,205,165,.3)'); R(g, x + dx, yb - 11 - lv * 11, 11, 1, 'rgba(255,240,210,.18)'); if (dark) R(g, x + dx, yb - 11 - lv * 11, 11, 11, 'rgba(10,12,22,.35)'); } };
  const ext = (g, x, yb) => { R(g, x, yb - 18, 7, 16, '#c9302c'); R(g, x + 1, yb - 18, 2, 16, '#e65a50'); R(g, x + 1, yb - 22, 5, 4, '#2b2e38'); R(g, x + 5, yb - 21, 4, 2, '#2b2e38'); R(g, x + 1, yb - 13, 5, 4, '#f3ead8'); };

  /* ---------- 맵별 벽 ---------- */
  const WALLS = {
    B03(g, th, r) {
      for (let x = 0; x < BW; x += 22) R(g, x, 26, 1, HY - 26, th.seam);
      shelf(g, 6, 36, 96, 60, '#2d5fa8', '#e08a2e', 3, r); shelf(g, 324, 36, 96, 60, '#2d5fa8', '#e08a2e', 3, r);
      R(g, 150, 42, 126, HY - 42, '#3a4152'); for (let y = 45; y < HY - 2; y += 4) { R(g, 153, y, 120, 3, '#9aa3b1'); R(g, 153, y + 2, 120, 1, '#7c8594'); }
      R(g, 150, HY - 4, 126, 4, '#5a6170'); R(g, 207, HY - 10, 12, 3, '#2b2f3a');
      sign(g, 213, 23); plate(g, 213, 46, '창고 B-03', '#f3ead8', '#1d2233'); plate(g, 372, 24, '안전 제일', '#f2c230', '#1d1f26');
      lamp(g, 126, 30, th); lamp(g, 300, 30, th);
      R(g, 0, HY - 6, BW, 6, th.base); for (let x = 0; x < BW; x += 12) R(g, x, HY - 6, 6, 6, '#e2b62a');
    },
    A01(g, th, r) {
      for (let x = 0; x < BW; x += 30) R(g, x, 26, 1, HY - 26, th.seam);
      for (const dx of [54, 270]) { R(g, dx, 34, 102, HY - 34, '#2a2622');
        const sky = g.createLinearGradient(0, 38, 0, HY); sky.addColorStop(0, '#7fb6e6'); sky.addColorStop(1, '#cfe6f6'); g.fillStyle = sky; g.fillRect(dx + 4, 38, 94, HY - 42);
        R(g, dx + 4, 62, 94, HY - 66, '#8e9aa6'); R(g, dx + 10, 50, 82, HY - 54, '#e8ecef'); R(g, dx + 10, 50, 82, 3, '#c7ccd1'); TC(g, 'JIRYEOK', dx + 51, 60, '#2f6b52', 9, true); R(g, dx + 46, 72, 10, HY - 76, '#b9c0c7');
        R(g, dx + 4, 38, 94, 7, '#5d554b'); for (let x = dx + 4; x < dx + 98; x += 4) R(g, x, 38, 2, 7, '#7a7064');
        R(g, dx - 6, HY - 26, 6, 18, '#1b1c20'); R(g, dx + 102, HY - 26, 6, 18, '#1b1c20'); }
      plate(g, 105, 26, '입고 1번', '#f2c230', '#1d1f26'); plate(g, 321, 26, '입고 2번', '#f2c230', '#1d1f26');
      sign(g, 213, 25, '입고장 A-01'); tube(g, 176, 52, 30); tube(g, 220, 52, 30);
      R(g, 0, HY - 6, BW, 6, th.base); R(g, 0, HY - 2, BW, 2, '#3e3830');
    },
    C07(g, th, r) {
      for (let x = 0; x < BW; x += 18) { R(g, x, 26, 1, HY - 26, th.seam); R(g, x + 1, 26, 1, HY - 26, '#dbe7f0'); }
      shelf(g, 8, 40, 92, 56, '#9aabb8', '#c6d3dc', 3, r, 'steel'); shelf(g, 326, 40, 92, 56, '#9aabb8', '#c6d3dc', 3, r, 'steel'); sign(g, 54, 24);
      R(g, 158, 36, 110, HY - 36, '#263642');
      for (let i = 0; i < 11; i++) { const x = 160 + i * 10; R(g, x, 38, 9, HY - 40, i % 2 ? 'rgba(200,228,245,.55)' : 'rgba(225,242,252,.6)'); R(g, x + 1, 38, 1, HY - 40, 'rgba(255,255,255,.55)'); }
      R(g, 156, 34, 114, 4, '#8193a2');
      R(g, 286, 42, 30, 16, '#1d2630'); R(g, 288, 44, 26, 12, '#0f1a14'); T(g, '2°C', 291, 45, '#6dff9a', 9, true);
      plate(g, 213, 23, '냉장 창고 C-07', '#e8f6ff', '#1d3550'); plate(g, 301, 62, '문 닫아 주세요', '#1d3550', '#e8f6ff');
      tube(g, 106, 31, 40); tube(g, 280, 31, 40);
      for (let i = 0; i < 70; i++) R(g, Math.floor(r() * BW), 30 + Math.floor(r() * 8), 1 + Math.floor(r() * 3), 1, 'rgba(255,255,255,.7)');
      R(g, 0, HY - 6, BW, 6, th.base); R(g, 0, HY - 6, BW, 1, '#a8bccb');
    },
    D12(g, th, r) {
      for (let x = 0; x < BW; x += 26) R(g, x, 26, 1, HY - 26, th.seam);
      for (const wx of [40, 140, 252, 352]) { R(g, wx, 30, 34, 20, '#0d1020'); R(g, wx + 2, 32, 30, 16, '#1c2a52'); R(g, wx + 16, 32, 2, 16, '#0d1020'); R(g, wx + 2, 39, 30, 2, '#0d1020');
        for (let i = 0; i < 4; i++) R(g, wx + 4 + Math.floor(r() * 26), 33 + Math.floor(r() * 5), 1, 1, '#e8ecff'); }
      R(g, 266, 33, 6, 6, '#f4ecd2'); R(g, 268, 33, 4, 4, '#1c2a52');
      for (let y = 50; y < HY; y++) for (let x = 252; x < 286; x++) if (dth(x, y, .07 * (1 - (y - 50) / 52))) R(g, x + (y - 50) * .4, y, 1, 1, '#9fb4ff');
      shelf(g, 4, 54, 100, 44, '#1e2538', '#3a4562', 2, r); shelf(g, 322, 54, 100, 44, '#1e2538', '#3a4562', 2, r);
      R(g, 4, 54, 100, 44, 'rgba(6,8,16,.45)'); R(g, 322, 54, 100, 44, 'rgba(6,8,16,.45)');
      R(g, 190, 56, 46, 14, '#0c2a17'); R(g, 191, 57, 44, 12, '#1fa84f'); T(g, '비상구', 198, 58, '#e9fff0', 9, true); R(g, 228, 59, 4, 7, '#e9fff0');
      plate(g, 213, 74, '야간 창고 D-12', '#2b3043', '#ffd27a'); sign(g, 213, 24);
      lamp(g, 108, 30, th); lamp(g, 318, 30, th);
      R(g, 0, HY - 6, BW, 6, th.base);
    },
    E05(g, th, r) {
      for (let x = 0; x < BW; x += 40) R(g, x, 26, 1, HY - 26, th.seam);
      R(g, 0, 70, BW, 2, '#8d826b');
      shelf(g, 4, 38, 120, 60, '#7c8189', '#9aa0a8', 4, r, 'doc'); shelf(g, 302, 38, 120, 60, '#7c8189', '#9aa0a8', 4, r, 'doc');
      R(g, 168, 44, 90, 34, '#7c8189'); R(g, 170, 46, 86, 30, '#5f646c'); for (let i = 0; i < 3; i++) { R(g, 172, 48 + i * 10, 82, 8, '#9aa0a8'); R(g, 207, 50 + i * 10, 12, 3, '#d8dde2'); }
      R(g, 140, 40, 3, HY - 40, '#a36a3a'); R(g, 152, 40, 3, HY - 40, '#a36a3a'); for (let y = 46; y < HY; y += 9) R(g, 140, y, 15, 2, '#a36a3a');
      plate(g, 213, 82, '문서 보관실 E-05', '#f3ead8', '#3b3426'); sign(g, 213, 24, '보존 문서');
      tube(g, 64, 31, 46); tube(g, 316, 31, 46);
      R(g, 0, HY - 6, BW, 6, th.base); R(g, 0, HY - 6, BW, 1, '#a99d84');
    } };
  /* 바닥 옆 소품 */
  const PROPS = {
    B03(g, r) { post(g, 22, 150); post(g, 398, 150); jack(g, 8, 188); boxPile(g, 384, 198, r); ext(g, 112, 116); },
    A01(g, r) { emptyPallets(g, 8, 200, 5); emptyPallets(g, 374, 196, 3); post(g, 116, 132, 16); post(g, 304, 132, 16); for (const y of [150, 196, 242]) { R(g, 26, y, 10, 3, '#f2f0e6'); R(g, 24, y + 3, 14, 2, '#f2f0e6'); } },
    C07(g, r) { boxPile(g, 8, 192, r); boxPile(g, 384, 196, r); R(g, 380, 130, 30, 30, '#7d92a2'); R(g, 382, 132, 26, 26, '#9fb2c0'); R(g, 382, 132, 26, 2, '#d8e4ec'); },
    D12(g, r) { boxPile(g, 6, 196, r, true); boxPile(g, 386, 200, r, true); post(g, 26, 150); post(g, 394, 150); jack(g, 418, 178, true); },
    E05(g, r) { R(g, 14, 168, 40, 26, '#7c8189'); R(g, 16, 170, 36, 22, '#8f949b'); R(g, 31, 175, 6, 2, '#d8dde2'); R(g, 31, 185, 6, 2, '#d8dde2'); R(g, 380, 176, 32, 22, '#cfc8b8'); R(g, 384, 172, 24, 4, '#efe9da'); R(g, 392, 184, 8, 3, '#5d564a'); } };

  /* 배경 한 장: P = { fx(x), fy(z), rad } 바닥 좌표 → 반해상도 화면(카메라에 맞춘 직교 투영) */
  const cache = new Map();
  const bg = (id, P) => {
    const key = id + ':' + P.key; if (cache.has(key)) return cache.get(key);
    const th = TH[id], [k, g] = mk(BW, BH), r = rnd(id.charCodeAt(0) * 977 + 13);
    R(g, 0, 0, BW, BH, th.wall); R(g, 0, 0, BW, 30, th.ceil); for (let x = 8; x < BW; x += 40) R(g, x, 0, 4, 30, th.beam); R(g, 0, 28, BW, 2, th.beam);
    R(g, 0, 30, BW, HY - 30, th.wall); for (let y = 34; y < HY; y += 14) R(g, 0, y, BW, 1, th.wall2);
    WALLS[id](g, th, r);
    /* 바닥: 카메라와 같은 직교 투영으로 1칸 = 1m */
    R(g, 0, HY, BW, BH - HY, th.fl[0]);
    const z0 = Math.floor(P.zAt(HY)) - 1, z1 = Math.ceil(P.zAt(BH)) + 1;
    for (let z = z0; z <= z1; z++) { const ya = Math.max(HY, Math.round(P.fy(z))), yb = Math.min(BH, Math.round(P.fy(z + 1)));
      for (let x = -12; x <= 12; x++) { if ((x + z) & 1) continue; const xa = Math.round(P.fx(x)), xb = Math.round(P.fx(x + 1)); if (yb > ya) R(g, xa, ya, xb - xa, yb - ya, th.fl[1]); } }
    for (let z = z0; z <= z1; z++) { const y = Math.round(P.fy(z)); if (y >= HY && y < BH) R(g, 0, y, BW, 1, th.fline); }
    for (let x = -12; x <= 12; x++) { const xx = Math.round(P.fx(x)); if (xx >= 0 && xx < BW) R(g, xx, HY, 1, BH - HY, th.fline); }
    for (let i = 0; i < 260; i++) R(g, Math.floor(r() * BW), HY + Math.floor(r() * (BH - HY)), 1 + Math.floor(r() * 2), 1, th.speck);
    R(g, 0, HY, BW, 2, 'rgba(0,0,0,.25)');
    /* 노란 안전선(팔레트 구역) */
    const q = P.rad + .45, xa = P.fx(-q), xb = P.fx(q), ya = Math.max(HY + 3, P.fy(-q)), yb = Math.min(BH - 2, P.fy(q));
    R(g, xa, ya, xb - xa, 2, '#e9b92a'); R(g, xa, yb, xb - xa, 2, '#e9b92a'); R(g, xa, ya, 2, yb - ya + 2, '#e9b92a'); R(g, xb - 2, ya, 2, yb - ya + 2, '#e9b92a');
    for (const [cx, cy] of [[xa, ya], [xb - 8, ya], [xa, yb - 6], [xb - 8, yb - 6]]) R(g, cx, cy, 8, 8, 'rgba(233,185,42,.25)');
    PROPS[id](g, r);
    /* 팔레트 위 조명 웅덩이 + 가장자리 어둡게(디더링) */
    const im = g.getImageData(0, 0, BW, BH), d = im.data, cx = P.fx(0), cy = P.fy(0), rx = (P.rad + 1.1) * P.sx, ry = rx * P.sinE, [sr, sg, sb] = th.spot;
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
      const i = (y * BW + x) * 4;
      if (y >= HY) { const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (e < 1) { const lv = Math.ceil((1 - e) * 3) / 3 * .3; if (dth(x, y, .85)) { d[i] += (sr - d[i]) * lv; d[i + 1] += (sg - d[i + 1]) * lv; d[i + 2] += (sb - d[i + 2]) * lv; } } }
      const vx = (x - BW / 2) / (BW / 2), vy = (y - BH * .52) / (BH * .62), v = Math.max(0, Math.hypot(vx, vy) - .72) * th.vig * 1.1;
      if (v > 0) { const s = Math.min(.6, Math.round(v * 5) / 5); if (dth(x, y, .96)) { d[i] *= 1 - s; d[i + 1] *= 1 - s; d[i + 2] *= 1 - s * .85; } }
    }
    g.putImageData(im, 0, 0);
    cache.set(key, k); if (cache.size > 12) cache.delete(cache.keys().next().value);
    return k;
  };

  /* ---------- 상자 면(32×32) ---------- */
  const KR = { base: '#c8955a', dark: '#b07e47', grain: '#bd8a50', edge: '#7a4e26', hi: '#dcae76' };
  const DOC = { base: '#e4dfd2', dark: '#cfc9b9', grain: '#dcd6c7', edge: '#8c8672', hi: '#f4f0e6' };
  const SUP = { base: '#d9b27c', dark: '#c49c66', grain: '#d0a872', edge: '#87603a', hi: '#ebc898' };
  const TAPE = { kraft: '#d8ae72', white: '#f1ece0', yellow: '#f2c230', logo: '#d8ae72', fragile: '#e8dcc6', doc: null, supplier: '#7a9cc6', blueWb: '#d8ae72', redWb: '#d8ae72', inv: '#d8ae72' };
  const pal = look => look === 'doc' ? DOC : look === 'supplier' ? SUP : KR;
  const card = (g, P) => { R(g, 0, 0, 32, 32, P.base); for (let i = 0; i < 9; i++) R(g, (i * 7 + 3) % 30 + 1, 1, 1, 30, P.grain); R(g, 0, 0, 32, 1, P.hi); R(g, 0, 0, 1, 32, P.hi); R(g, 0, 31, 32, 1, P.edge); R(g, 31, 0, 1, 32, P.edge); R(g, 1, 30, 30, 1, P.dark); };
  const barcode = (g, x, y, w, h) => { R(g, x, y, w, h, '#fbfaf5'); for (let i = 1; i < w - 1; i++) if ((i * 7 + 3) % 5 < 3) R(g, x + i, y + 1, 1, h - 2, '#1d1f26'); };
  const arrows = (g, x, y) => { for (const dx of [0, 5]) { R(g, x + dx + 1, y + 2, 1, 5, '#2b2016'); R(g, x + dx, y + 2, 3, 1, '#2b2016'); R(g, x + dx + 1, y + 1, 1, 1, '#2b2016'); } R(g, x - 1, y + 8, 9, 1, '#2b2016'); };
  const logo = (g, x, y) => { R(g, x, y, 8, 8, '#2f6b52'); R(g, x + 2, y + 2, 4, 4, '#f2bb66'); R(g, x + 3, y + 3, 2, 3, '#2f6b52'); };
  const glass = (g, x, y) => { R(g, x, y, 7, 4, '#c9302c'); R(g, x + 1, y + 4, 5, 1, '#c9302c'); R(g, x + 3, y + 5, 1, 3, '#c9302c'); R(g, x + 1, y + 8, 5, 1, '#c9302c'); R(g, x + 2, y + 1, 1, 2, '#f3ead8'); };
  const waybill = (g, x, y, col) => { R(g, x, y, 14, 11, '#fbfaf5'); R(g, x, y, 14, 3, col); R(g, x + 1, y + 4, 8, 1, '#8a8f99'); R(g, x + 1, y + 6, 6, 1, '#8a8f99'); barcode(g, x + 1, y + 7, 12, 4); R(g, x, y + 11, 14, 1, 'rgba(0,0,0,.25)'); };
  const face = (look, kind) => {
    const [k, g] = mk(32, 32), P = pal(look), tp = TAPE[look];
    card(g, P);
    if (kind === 'top') {
      if (look === 'doc') { R(g, 2, 2, 28, 28, P.dark); R(g, 3, 3, 26, 26, P.base); R(g, 12, 14, 8, 4, '#5d564a'); R(g, 3, 3, 26, 1, P.hi); return k; }
      R(g, 13, 0, 6, 32, tp); R(g, 13, 0, 1, 32, 'rgba(0,0,0,.18)'); R(g, 18, 0, 1, 32, 'rgba(255,255,255,.25)'); R(g, 16, 0, 1, 32, 'rgba(60,35,15,.35)');
      if (look === 'yellow') for (let y = 2; y < 32; y += 6) R(g, 14, y, 4, 2, '#1d1f26');
      if (look === 'fragile') { R(g, 0, 13, 32, 6, '#e8dcc6'); for (let x = 2; x < 32; x += 7) glass(g, x, 13); }
      if (look === 'inv') { R(g, 3, 4, 8, 6, '#f2d84a'); R(g, 4, 6, 6, 1, '#1d1f26'); }
      if (look === 'logo') logo(g, 3, 3);
      return k;
    }
    if (kind === 'bottom') { R(g, 0, 0, 32, 32, P.dark); return k; }
    /* 옆면: 위에서 내려오는 테이프 끝 + 면마다 장식 */
    if (tp && look !== 'supplier') { R(g, 13, 0, 6, 7, tp); R(g, 13, 7, 6, 1, 'rgba(0,0,0,.2)'); if (look === 'yellow') R(g, 14, 2, 4, 2, '#1d1f26'); }
    const A = kind === 'a';
    switch (look) {
      case 'kraft': if (A) arrows(g, 3, 4); else barcode(g, 4, 20, 12, 6); break;
      case 'white': if (A) { R(g, 4, 18, 12, 8, '#fbfaf5'); R(g, 5, 20, 9, 1, '#9aa0a8'); R(g, 5, 23, 6, 1, '#9aa0a8'); } else arrows(g, 22, 4); break;
      case 'yellow': if (A) { R(g, 0, 22, 32, 4, '#f2c230'); for (let x = 1; x < 32; x += 5) R(g, x, 23, 2, 2, '#1d1f26'); } else arrows(g, 3, 4); break;
      case 'logo': if (A) { logo(g, 4, 16); R(g, 14, 18, 14, 2, '#2f6b52'); R(g, 14, 22, 10, 1, '#2f6b52'); } else logo(g, 20, 20); break;
      case 'fragile': if (A) { glass(g, 4, 14); R(g, 13, 16, 15, 2, '#c9302c'); R(g, 13, 20, 11, 2, '#c9302c'); } else { R(g, 0, 24, 32, 3, '#c9302c'); arrows(g, 22, 4); } break;
      case 'doc': R(g, 11, 6, 10, 4, '#5d564a'); R(g, 11, 6, 10, 1, '#3a352c'); if (A) { R(g, 5, 15, 22, 11, '#fbfaf5'); R(g, 5, 15, 22, 1, '#9aa0a8'); R(g, 7, 18, 14, 1, '#9aa0a8'); R(g, 7, 21, 10, 1, '#9aa0a8'); R(g, 7, 24, 16, 1, '#9aa0a8'); } break;
      case 'supplier': R(g, 0, 4, 32, 6, '#3f6fb0'); for (let x = 3; x < 30; x += 5) R(g, x, 6, 3, 2, '#e8f0fa'); if (A) { R(g, 4, 18, 18, 2, '#3f6fb0'); R(g, 4, 22, 12, 2, '#3f6fb0'); } else barcode(g, 16, 20, 12, 6); break;
      case 'blueWb': if (A) waybill(g, 4, 15, '#2f6fd6'); else arrows(g, 3, 4); break;
      case 'redWb': if (A) waybill(g, 14, 15, '#d23b32'); else barcode(g, 4, 20, 12, 6); break;
      case 'inv': if (A) { R(g, 4, 14, 16, 12, '#f2d84a'); R(g, 4, 14, 16, 2, '#c9a21c'); R(g, 6, 17, 7, 1, '#1d1f26'); barcode(g, 6, 20, 12, 5); } else arrows(g, 22, 4); break;
    }
    return k;
  };

  /* 팔레트 나무(판 64×8 · 받침 16×16) */
  const plank = s => { const [k, g] = mk(64, 8), r = rnd(s); R(g, 0, 0, 64, 8, '#b98a58'); for (let i = 0; i < 7; i++) R(g, Math.floor(r() * 60), 1 + Math.floor(r() * 6), 6 + Math.floor(r() * 14), 1, '#a5774a'); R(g, 0, 0, 64, 1, '#d4a674'); R(g, 0, 7, 64, 1, '#7d5430');
    for (const x of [3, 30, 58]) { R(g, x, 2, 1, 1, '#4a3826'); R(g, x, 5, 1, 1, '#4a3826'); } return k; };
  const block = () => { const [k, g] = mk(16, 16); R(g, 0, 0, 16, 16, '#a77a4a'); R(g, 3, 3, 10, 10, '#b68858'); R(g, 6, 6, 4, 4, '#9a6e40'); R(g, 0, 15, 16, 1, '#6e4a2a'); R(g, 0, 0, 16, 1, '#c99a68'); return k; };

  return { FNT, BW, BH, HY, mk, R, bg, face, plank, block, TH };
})();
