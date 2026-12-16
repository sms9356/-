/* ==== 퇴근길 비상계단 v7.0 — 코드로 찍은 도트(배경 5종 · 3겹 시차 · 계단 10종 · 출구 문 · 층 표지) ==== */
const ST_ART = (() => {
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const mk = (w, h) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.imageSmoothingEnabled = false; return [k, g]; };
  const rng = s => { let a = s >>> 0 || 1; return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; }; };
  const FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
  const FW = 320, FH = 250, MW = 320, MH = 350;       // 먼 배경 · 중간 배경(반 해상도, 화면에서 2배)
  const bands = (g, w, y0, y1, cols) => { const n = cols.length, hh = (y1 - y0) / n; cols.forEach((c, i) => { R(g, 0, Math.round(y0 + i * hh), w, Math.ceil(hh) + 1, c); if (i) for (let x = (i % 2); x < w; x += 2) R(g, x, Math.round(y0 + i * hh) - 1, 1, 1, c); }); };
  const cloud = (g, x, y, s, c, sh) => { R(g, x + 2 * s, y, 6 * s, 2 * s, c); R(g, x, y + 2 * s, 12 * s, 2 * s, c); R(g, x + 4 * s, y - 2 * s, 3 * s, 2 * s, c); R(g, x + 1 * s, y + 4 * s, 10 * s, 1 * s, sh); };
  const skyline = (g, r, y, h0, h1, col, win, dens) => { let x = -4; while (x < FW) { const w = 10 + Math.floor(r() * 22), h = h0 + Math.floor(r() * (h1 - h0)); R(g, x, y - h, w, h + 80, col); if (win) for (let yy = y - h + 3; yy < y + 60; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (r() < dens) R(g, xx, yy, 1, 2, win[Math.floor(r() * win.length)]); if (r() < .3) R(g, x + Math.floor(w / 2), y - h - 4, 1, 4, col); x += w + Math.floor(r() * 3); } };
  const brick = (g, x0, y0, w, h, cs, mortar) => { R(g, x0, y0, w, h, mortar); const r = rng(77); for (let y = y0; y < y0 + h; y += 6) for (let x = x0 - (((y - y0) / 6) % 2 ? 8 : 0); x < x0 + w; x += 16) { const a = Math.max(x0, x), e = Math.min(x + 15, x0 + w); R(g, a, y, e - a, 5, cs[Math.floor(r() * cs.length)]); } };
  const tree = (g, x, y, r, pink) => { R(g, x - 1, y - 18, 3, 18, '#6b4a3a'); R(g, x - 5, y - 14, 4, 1, '#6b4a3a'); R(g, x + 2, y - 12, 4, 1, '#6b4a3a');
    const cs = pink ? ['#f7b6cf', '#fbd3e2', '#e889ad', '#f39cbf'] : ['#5fae5a', '#79c56c', '#4a8f4a']; for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = r() * 11; R(g, Math.round(x + Math.cos(a) * d * 1.3) - 2, Math.round(y - 22 + Math.sin(a) * d * .8) - 2, 4 + Math.floor(r() * 3), 3 + Math.floor(r() * 2), cs[Math.floor(r() * cs.length)]); } };
  const exitPic = (g, x, y, s) => {   // 초록 비상구 그림(달리는 사람 + 문) s=1이면 14×8
    R(g, x, y, 14 * s, 8 * s, '#17a34a'); R(g, x + s, y + s, 4 * s, 6 * s, '#e9fff1'); R(g, x + 2 * s, y + 2 * s, 2 * s, 4 * s, '#17a34a');
    R(g, x + 8 * s, y + s, 2 * s, 2 * s, '#e9fff1'); R(g, x + 7 * s, y + 3 * s, 3 * s, 2 * s, '#e9fff1'); R(g, x + 6 * s, y + 5 * s, 2 * s, 2 * s, '#e9fff1'); R(g, x + 10 * s, y + 5 * s, 2 * s, 2 * s, '#e9fff1'); R(g, x + 10 * s, y + 3 * s, 2 * s, s, '#e9fff1'); };

  /* ---------- 배경 5종: far(먼 하늘 · 도시) · mid(건물 · 벽) — near(층 표지 · 움직이는 것)는 게임에서 매 프레임 ---------- */
  const BG = {};
  BG.M01 = () => {   // 사옥 외벽 비상계단 · 낮
    const [f, a] = mk(FW, FH), r = rng(101);
    bands(a, FW, 0, FH, ['#4f9fe0', '#5aaae6', '#66b4ea', '#73bdee', '#82c7f2', '#93d1f5', '#a6dbf8', '#bce5fa']);
    R(a, 30, 20, 14, 14, '#fff6c8'); R(a, 27, 23, 20, 8, '#fff6c8'); R(a, 33, 17, 8, 20, '#fff6c8'); R(a, 32, 22, 10, 10, '#fffdf0');
    for (let i = 0; i < 7; i++) cloud(a, Math.floor(r() * 300), 30 + Math.floor(r() * 120), r() < .4 ? 2 : 1, '#fbfdff', '#d6e9f7');
    skyline(a, r, 205, 14, 60, '#a3c6e2', ['#cfe4f4', '#bcd7ec'], .35);
    skyline(a, r, 230, 8, 40, '#8db5d6', ['#d6e8f5'], .3);
    const [m, b] = mk(MW, MH);
    // 오른쪽: 지력상사 사옥 유리 외벽
    R(b, 214, 0, 106, MH, '#2f5d96'); for (let y = 6; y < MH; y += 28) { R(b, 214, y, 106, 3, '#dfe8f1'); for (let x = 220; x < 318; x += 12) { R(b, x, y + 5, 10, 19, '#86bfe9'); R(b, x, y + 5, 10, 2, '#b9def6'); R(b, x + 1, y + 20, 8, 2, '#6aa7d8'); } }
    for (let i = 0; i < 9; i++) { const x0 = 214 + i * 14 - 40; for (let k = 0; k < MH; k += 1) { const x = x0 + Math.floor(k * .5); if (x > 214 && x < 318 && (k % 28) > 6) R(b, x, k, 2, 1, 'rgba(255,255,255,.18)'); } }
    R(b, 222, 40, 92, 30, '#fbfcfe'); R(b, 222, 68, 92, 2, '#c9d6e6'); b.fillStyle = '#20408a'; b.font = `bold 13px ${FNT}`; b.textBaseline = 'top'; b.fillText('지력상사', 246, 44); b.font = `7px ${FNT}`; b.fillText('JIRYEOK Corp.', 247, 59);
    R(b, 228, 46, 12, 16, '#2a55b5'); R(b, 231, 43, 6, 4, '#2a55b5'); R(b, 230, 50, 2, 3, '#fff'); R(b, 235, 50, 2, 3, '#fff'); R(b, 232, 56, 3, 6, '#fff');
    // 왼쪽: 철제 비상계단 기둥 · 바닥 근처 벚꽃 · 화단
    for (const x of [6, 196]) { R(b, x, 0, 4, MH, '#7d8796'); R(b, x, 0, 1, MH, '#a9b3c0'); }
    for (let y = 30; y < MH; y += 56) { R(b, 6, y, 194, 2, '#8f99a7'); for (let x = 10; x < 196; x += 12) R(b, x, y - 9, 1, 9, '#9aa4b1'); R(b, 6, y - 10, 194, 1, '#9aa4b1'); }
    const tr = rng(55); tree(b, 26, 330, tr, true); tree(b, 170, 336, tr, true); tree(b, 300, 338, tr, true); tree(b, 120, 342, tr, false);
    R(b, 0, 334, MW, 16, '#9aa1a9'); R(b, 0, 334, MW, 2, '#c4c9ce'); for (let x = 0; x < MW; x += 9) R(b, x, 340, 1, 10, '#8a9098'); R(b, 0, 330, 120, 5, '#4f9a4f'); R(b, 0, 329, 120, 1, '#6fbf62');
    return { far: f, mid: m, sign: ['#e9eef3', '#20408a', '#7d8796'], dust: '#c9cfd8', fx: 'petal' };
  };
  BG.M02 = () => {   // 야간 외부 비상계단
    const [f, a] = mk(FW, FH), r = rng(202);
    bands(a, FW, 0, FH, ['#070c22', '#0a1129', '#0d1631', '#111b3a', '#162143', '#1b284e', '#21305a', '#283a66']);
    for (let i = 0; i < 70; i++) R(a, Math.floor(r() * FW), Math.floor(r() * 150), 1, 1, r() < .2 ? '#fff6c8' : '#c9d4ff');
    R(a, 262, 22, 14, 14, '#f4f0d6'); R(a, 259, 25, 20, 8, '#f4f0d6'); R(a, 266, 20, 10, 14, '#0d1631'); R(a, 268, 24, 10, 10, '#0d1631');
    skyline(a, r, 200, 20, 80, '#111a38', ['#ffd76a', '#ffcf4a', '#8fd3ff', '#ffe9a8'], .22);
    skyline(a, r, 232, 10, 50, '#0b1230', ['#ffd76a', '#ff9f5a'], .18);
    const [m, b] = mk(MW, MH);
    R(b, 0, 0, 84, MH, '#1a2244'); for (let y = 8; y < MH; y += 30) { R(b, 0, y, 84, 2, '#262f57'); for (let x = 6; x < 80; x += 14) R(b, x, y + 7, 9, 14, r() < .35 ? '#ffd76a' : '#212a50'); }
    for (let y = 18; y < MH; y += 92) { R(b, 60, y, 20, 12, '#0e5f2c'); exitPic(b, 63, y + 2, 1); R(b, 58, y + 12, 24, 2, '#2fd16b'); }
    for (const x of [252, 300]) { R(b, x, 0, 4, MH, '#2b3766'); R(b, x, 0, 1, MH, '#3f4d85'); }
    for (let y = 0; y < MH; y += 40) { for (let k = 0; k < 48; k++) { R(b, 254 + k, y + Math.floor(k * .8), 1, 1, '#2b3766'); R(b, 254 + k, y + 38 - Math.floor(k * .8), 1, 1, '#2b3766'); } R(b, 252, y, 52, 2, '#34406f'); }
    R(b, 0, 336, MW, 14, '#151b33'); for (let x = 0; x < MW; x += 20) R(b, x + 4, 338, 8, 2, '#ffd76a');
    return { far: f, mid: m, sign: ['#0f5c2b', '#d9ffe6', '#2fd16b'], dust: '#56607e', fx: 'night' };
  };
  BG.M03 = () => {   // 건물 내부 계단실
    const [f, a] = mk(FW, FH); R(a, 0, 0, FW, FH, '#55585f');
    const [m, b] = mk(MW, MH);
    brick(b, 0, 0, MW, MH, ['#7d8088', '#888b93', '#73767e', '#80838b'], '#5f626a');
    for (let y = 0; y < MH; y += 110) { R(b, 40, y + 10, 70, 6, '#cfd5dc'); R(b, 42, y + 12, 66, 2, '#f4fbff'); R(b, 200, y + 64, 70, 6, '#cfd5dc'); R(b, 202, y + 66, 66, 2, '#f4fbff'); }
    R(b, 296, 0, 5, MH, '#b8433a'); R(b, 296, 0, 1, MH, '#d8665c'); for (let y = 40; y < MH; y += 90) R(b, 294, y, 9, 3, '#8f3029');
    for (let y = 70; y < MH; y += 150) { R(b, 12, y, 16, 22, '#c0392b'); R(b, 14, y + 2, 12, 18, '#e8e2d6'); R(b, 17, y + 5, 6, 12, '#c0392b'); }
    for (let y = 0; y < MH; y += 2) R(b, 150 + Math.floor((y % 140) * .9 - 60), y, 2, 1, 'rgba(40,40,46,.28)');
    return { far: f, mid: m, sign: ['#3b3e45', '#f2f2f2', '#2b2d33'], dust: '#9a9da4', fx: 'tube', stencil: 1 };
  };
  BG.M04 = () => {   // 노을 옥상 계단
    const [f, a] = mk(FW, FH), r = rng(404);
    bands(a, FW, 0, FH, ['#4b3b86', '#6a4592', '#8d4f97', '#b25993', '#d4667f', '#ee7f6b', '#f99c5f', '#ffbb63', '#ffd78a']);
    for (let k = 0; k < 4; k++) { const rr = 40 - k * 6; for (let y = -rr; y < 0; y++) { const w = Math.floor(Math.sqrt(rr * rr - y * y)); R(a, 250 - w, 214 + y, w * 2, 1, ['#ffcf86', '#ffdc9c', '#ffe7b4', '#fff1cf'][k]); } }
    for (let i = 0; i < 6; i++) { const x = 40 + Math.floor(r() * 240), y = 40 + Math.floor(r() * 70); R(a, x, y, 2, 1, '#3a2a5a'); R(a, x + 2, y + 1, 1, 1, '#3a2a5a'); R(a, x + 3, y, 2, 1, '#3a2a5a'); }
    for (let i = 0; i < 4; i++) cloud(a, Math.floor(r() * 290), 50 + Math.floor(r() * 90), 1, '#ffb59a', '#d9708a');
    skyline(a, r, 222, 10, 50, '#6b3f6e', ['#ffcf86'], .08); skyline(a, r, 240, 6, 30, '#53305a', null, 0);
    const [m, b] = mk(MW, MH);
    R(b, 0, 64, 196, MH, '#b97a62'); R(b, 196, 64, 4, MH, '#8c5a4c'); for (let y = 96; y < MH; y += 30) { R(b, 0, y, 196, 3, '#d9a289'); for (let x = 6; x < 190; x += 16) { R(b, x, y + 7, 11, 16, '#ffd9a0'); R(b, x, y + 7, 11, 3, '#fff0d2'); R(b, x + 1, y + 19, 9, 2, '#e9a978'); } }
    R(b, 0, 60, 200, 6, '#8c5a4c'); R(b, 0, 58, 200, 2, '#e5b29a');
    for (let x = 0; x < 200; x += 10) R(b, x, 40, 1, 18, '#5b3f4f'); R(b, 0, 40, 200, 2, '#5b3f4f');
    for (const x of [14, 136]) { R(b, x, 44, 56, 14, '#7a5a44'); R(b, x, 44, 56, 2, '#9d775a'); const tr = rng(x); for (let i = 0; i < 18; i++) R(b, x + 2 + Math.floor(tr() * 50), 36 + Math.floor(tr() * 9), 5, 4, ['#3f8f4f', '#4fa35c', '#2f7a43'][i % 3]); }
    R(b, 84, 48, 34, 3, '#8a5f43'); R(b, 86, 51, 2, 7, '#5b3f2f'); R(b, 114, 51, 2, 7, '#5b3f2f');
    return { far: f, mid: m, sign: ['#ffd23f', '#2b2118', '#2b2118'], dust: '#e2b49b', fx: 'sun', safety: 1 };
  };
  BG.M05 = () => {   // 지하 주차장 계단
    const [f, a] = mk(FW, FH); R(a, 0, 0, FW, FH, '#33363d'); for (let x = 0; x < FW; x += 40) R(a, x, 0, 6, FH, '#2a2d33');
    const [m, b] = mk(MW, MH);
    R(b, 0, 0, MW, MH, '#7e8188'); for (let y = 0; y < MH; y += 120) { R(b, 0, y, MW, 10, '#62656c'); R(b, 0, y + 10, MW, 2, '#9a9da3'); R(b, 0, y + 92, MW, 28, '#6a6d74');
      for (let x = 12; x < MW; x += 46) { R(b, x, y + 96, 2, 22, '#e8e8e2'); R(b, x + 2, y + 116, 30, 2, '#e8e8e2'); }
      R(b, 8, y + 26, 34, 18, '#2f6fd6'); b.fillStyle = '#fff'; b.font = `bold 14px ${FNT}`; b.textBaseline = 'top'; b.fillText('P', 19, y + 28); }
    for (const x of [70, 230]) { R(b, x, 0, 26, MH, '#a3a6ab'); R(b, x, 0, 3, MH, '#bfc2c6'); R(b, x + 23, 0, 3, MH, '#86898f'); for (let y = 0; y < MH; y += 120) for (let k = 0; k < 26; k += 6) R(b, x + k, y + 80, 3, 12, '#f2c230'), R(b, x + k + 3, y + 80, 3, 12, '#2b2b2b'); }
    for (let y = 4; y < MH; y += 120) { R(b, 0, y + 14, MW, 3, '#5b6068'); R(b, 0, y + 19, MW, 2, '#8c4f3a'); }
    return { far: f, mid: m, sign: ['#f2c230', '#1f1f1f', '#2b2b2b'], dust: '#a9acb1', fx: 'siren', safety: 1 };
  };
  const cache = {};
  const bg = id => cache[id] || (cache[id] = BG[id]());

  /* ---------- 계단 블록(반 해상도 24×12: 윗면 5줄 · 앞면 6줄 · 테두리) ---------- */
  const BW = 24, BH = 12;
  const STY = {
    concrete: { top: '#dfe3e8', hi: '#f6f7f9', front: '#aab0ba', dk: '#8a909a', ol: '#4a4f58', spk: '#c4c9d0' },
    steel: { top: '#9aa4b2', hi: '#c2cad5', front: '#677184', dk: '#525b6c', ol: '#252b36', tread: '#7f8999', rivet: '#c9d1dc' },
    antislip: { top: '#c3c7cd', hi: '#dfe2e6', front: '#979ca5', dk: '#7c818a', ol: '#3d4149', strip: '#3a3d43', dot: '#e7c94a' },
    marble: { top: '#f4efe7', hi: '#fffdf8', front: '#d9cfc2', dk: '#bdb1a2', ol: '#6c5f50', vein: '#d6c6c9', gold: '#d9b14a' },
    roof: { top: '#cdc6b8', hi: '#e4dfd3', front: '#a39b8c', dk: '#8a8273', ol: '#4c463d', moss: '#7fa36a' },
    glow: { top: '#9aa4b2', hi: '#c2cad5', front: '#677184', dk: '#525b6c', ol: '#252b36', tread: '#7f8999', edge: '#7dffb0' },
    safety: { top: '#d5d8dc', hi: '#eceef0', front: '#a4a9b0', dk: '#8b9097', ol: '#43474e', y: '#f2c230', k: '#2b2b2b' },
    metal: { top: '#8f98a3', hi: '#b7c0ca', front: '#5d6570', dk: '#4a515b', ol: '#22272e', dia: '#c3cbd4' },
    final: { top: '#e9f5ec', hi: '#ffffff', front: '#b9d6c1', dk: '#97bba0', ol: '#2f5a3b', gold: '#3fbf6a' }
  };
  function block(style, wide) {
    const P = STY[style], w = BW * (wide || 1), [k, g] = mk(w, BH), r = rng(style.length * 31 + (wide || 1));
    R(g, 0, 0, w, BH, P.ol); R(g, 1, 1, w - 2, 4, P.top); R(g, 1, 1, w - 2, 1, P.hi); R(g, 1, 5, w - 2, 5, P.front); R(g, 1, 9, w - 2, 1, P.dk); R(g, 1, 5, w - 2, 1, P.dk);
    if (style === 'concrete' || style === 'roof') for (let i = 0; i < w / 3; i++) R(g, 1 + Math.floor(r() * (w - 2)), 2 + Math.floor(r() * 7), 1, 1, style === 'roof' && r() < .5 ? P.moss : P.spk || P.dk);
    if (style === 'steel' || style === 'glow') { for (let x = 2; x < w - 2; x += 3) R(g, x, 2, 1, 3, P.tread); if (P.rivet) for (const x of [3, w - 4]) R(g, x, 7, 1, 1, P.rivet); if (P.edge) R(g, 1, 4, w - 2, 1, P.edge); }
    if (style === 'antislip') { R(g, 1, 3, w - 2, 2, P.strip); for (let x = 2; x < w - 2; x += 3) R(g, x, 3, 1, 1, P.dot); }
    if (style === 'marble') { for (let i = 0; i < 4; i++) { const x = 2 + Math.floor(r() * (w - 6)); R(g, x, 2, 3, 1, P.vein); R(g, x + 2, 3, 2, 1, P.vein); } R(g, 1, 5, w - 2, 1, P.gold); }
    if (style === 'safety') for (let x = 1; x < w - 1; x += 4) { R(g, x, 6, 2, 3, P.y); R(g, x + 2, 6, 2, 3, P.k); }
    if (style === 'safety') R(g, 1, 4, w - 2, 1, P.y);
    if (style === 'metal') for (let y = 2; y < 5; y++) for (let x = 2 + (y % 2) * 2; x < w - 2; x += 4) R(g, x, y, 1, 1, P.dia);
    if (style === 'final') { for (let x = 3; x < w - 3; x += 6) R(g, x, 2, 4, 2, '#d4ebdb'); R(g, 1, 5, w - 2, 1, P.gold); }
    return k;
  }
  const BLK = {};
  const blk = (s, wide) => BLK[s + (wide || 1)] || (BLK[s + (wide || 1)] = block(s, wide));

  /* ---------- 층 표지(반 해상도) ---------- */
  function floorSign(g, x, y, f, S, stencil) {
    if (stencil) { g.font = `bold 17px ${FNT}`; g.textBaseline = 'top'; g.fillStyle = 'rgba(236,238,242,.5)'; g.fillText(f + 'F', x, y); return; }
    R(g, x, y, 22, 12, S[2]); R(g, x + 1, y + 1, 20, 10, S[0]); g.font = `bold 9px ${FNT}`; g.textBaseline = 'top'; g.fillStyle = S[1]; g.fillText(f + 'F', x + 3, y + 2);
  }
  /* ---------- 1층 지면(반 해상도): 마지막 계단 높이부터 화면 아래까지 화면 너비 전체 — 끝 구간은 땅 위 ---------- */
  const GROUND = {
    M01: { top: '#d3d8dc', edge: '#8a9098', body: '#a7adb4', line: '#959ba3', deco: 'tree' },
    M02: { top: '#4a5378', edge: '#161c36', body: '#2a3152', line: '#343c60', deco: 'lamp' },
    M03: { top: '#f4efe7', edge: '#9d927e', body: '#ddd5c8', line: '#c9bfae', deco: 'plant' },
    M04: { top: '#ecc2a8', edge: '#9a604b', body: '#c98f74', line: '#b77e64', deco: 'planter' },
    M05: { top: '#b2b5b9', edge: '#5f6268', body: '#8a8d93', line: '#7c7f85', deco: 'cone' } };
  function ground(g, id, y, w, h, avoid) {
    const G = GROUND[id];
    R(g, 0, y, w, h, G.body); R(g, 0, y, w, 2, G.top); R(g, 0, y + 2, w, 1, G.edge);
    for (let yy = y + 9; yy < y + h; yy += 8) R(g, 0, yy, w, 1, G.line);
    for (let yy = y + 3, r = 0; yy < y + h; yy += 8, r++) for (let x = (r % 2) * 8; x < w; x += 16) R(g, x, yy, 1, 6, G.line);
    if (id === 'M05') { for (let x = 0; x < w; x += 8) R(g, x, y + 3, 4, 2, '#f2c230'), R(g, x + 4, y + 3, 4, 2, '#2b2b2b'); for (let x = 20; x < w; x += 46) R(g, x, y + 10, 2, h, '#e8e8e2'); }
    const free = x => !avoid.some(a => x > a[0] - 10 && x < a[1] + 10);
    for (const x of [14, 46, 254, 286, 118, 182]) { if (!free(x)) continue; const b = y;
      if (G.deco === 'tree') { const r = rng(x); R(g, x - 6, b - 4, 13, 4, '#7a5a44'); tree(g, x, b - 3, r, x % 3 !== 1); }
      else if (G.deco === 'lamp') { R(g, x, b - 34, 2, 34, '#5b6488'); R(g, x - 3, b - 37, 8, 3, '#3a4266'); R(g, x - 2, b - 34, 6, 2, '#ffe08a'); R(g, x - 6, b - 32, 14, 4, 'rgba(255,224,138,.22)'); }
      else if (G.deco === 'plant') { R(g, x - 4, b - 8, 9, 8, '#c9a27a'); R(g, x - 4, b - 8, 9, 1, '#e3c49c'); for (let i = 0; i < 6; i++) R(g, x - 5 + (i * 3) % 10, b - 15 + (i * 5) % 7, 4, 5, ['#4f9a4f', '#6fbf62', '#3f7f43'][i % 3]); }
      else if (G.deco === 'planter') { R(g, x - 8, b - 7, 17, 7, '#8c5a4c'); R(g, x - 8, b - 7, 17, 1, '#b97a62'); for (let i = 0; i < 7; i++) R(g, x - 8 + i * 2 + (i % 2), b - 12 + (i % 3), 4, 5, ['#3f8f4f', '#4fa35c', '#f39cbf'][i % 3]); }
      else { R(g, x - 4, b - 2, 9, 2, '#2b2b2b'); R(g, x - 3, b - 10, 7, 8, '#ff7a2e'); R(g, x - 1, b - 14, 3, 4, '#ff7a2e'); R(g, x - 3, b - 7, 7, 2, '#fff'); } }
  }
  /* ---------- 1층 출구 문(반 해상도 28×36, open 0~1) · 사원증 단말기는 계단 쪽(tside) 기둥 위 ---------- */
  function door(g, x, y, open, lit, tside) {
    R(g, x, y, 28, 36, '#2e5a3c'); R(g, x + 2, y + 6, 24, 30, '#1a2a20');
    const w = Math.round(11 * (1 - open));
    R(g, x + 2, y + 6, w + 1, 30, '#9fb4a6'); R(g, x + 26 - w - 1, y + 6, w + 1, 30, '#9fb4a6');
    if (w > 2) { R(g, x + 2 + w - 1, y + 18, 1, 4, '#4a5a50'); R(g, x + 26 - w, y + 18, 1, 4, '#4a5a50'); }
    if (open > .2) R(g, x + 3 + w, y + 7, 22 - 2 * w, 28, `rgba(255,244,200,${(.25 + open * .5).toFixed(2)})`);
    R(g, x + 3, y, 22, 6, '#0e5f2c'); exitPic(g, x + 5, y - 1, 1);
    const tx = tside < 0 ? x - 9 : x + 31;
    R(g, tx + 2, y + 22, 2, 14, '#4a4f58'); R(g, tx, y + 35, 6, 1, '#4a4f58'); R(g, tx, y + 14, 6, 9, '#30343c'); R(g, tx + 1, y + 15, 4, 4, '#1c2a38'); R(g, tx + 2, y + 20, 2, 2, lit ? '#3dff7a' : '#ff4d4d');
  }
  return { R, mk, FW, FH, MW, MH, BW, BH, bg, blk, floorSign, door, ground, exitPic, FNT };
})();
