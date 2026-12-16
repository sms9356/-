/* 낙하산 퇴근 작전 v7.3 — 도트 그림(전부 코드로 찍음, 외부 이미지 없음): 건물 벽 5종 · 옆 도시 · 옥상 · 착지장 · 장애물 25종 · 낙하산 10종 · 효과 */
const PA_ART = (() => {
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  const rnd = seed => { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const K = '#1d1826';
  /* 지도 팔레트 */
  const PAL = {
    purple: { wall: '#5b4a78', wall2: '#4c3d68', mort: '#3f3358', hi: '#6c5b8c', frame: '#2a2338', sill: '#8a7aa6', slab: '#3a2f52', slabHi: '#55467a', lit: ['#f6c46a', '#eaa456', '#f2d08a'], lamp: '#ffd27a',
      sky: ['#1f1a40', '#3a2c66', '#6a4688', '#b06a8a'], city: '#231c3e', city2: '#33295a', cityLit: '#ffd36b', brick: 1, ivy: 1 },
    glass: { wall: '#3d5b7c', wall2: '#33506e', mort: '#22344a', hi: '#7fa3c6', frame: '#1c2a3c', sill: '#9fb8d2', slab: '#243548', slabHi: '#3d5574', lit: ['#f8deaa', '#f2c98a', '#fbe8c4'], lamp: '#d6f0ff',
      sky: ['#18213e', '#2d3a66', '#556a9a', '#9a7aa6'], city: '#18203a', city2: '#24305a', cityLit: '#bfe3ff', glass: 1 },
    concrete: { wall: '#8b8a85', wall2: '#7c7b76', mort: '#64635f', hi: '#a4a39d', frame: '#3b3a38', sill: '#b8b6ae', slab: '#5e5d59', slabHi: '#7a7974', lit: ['#f0c070', '#e2a458', '#f4d496'], lamp: '#ffe6a0',
      sky: ['#2b2a3c', '#4c4658', '#8a6e6c', '#c99a7a'], city: '#2c2b36', city2: '#3e3c4a', cityLit: '#ffcf7a', concrete: 1 },
    rain: { wall: '#4a3e63', wall2: '#40355a', mort: '#342b4a', hi: '#5e5080', frame: '#211b2e', sill: '#76699a', slab: '#2e2643', slabHi: '#47396a', lit: ['#f2bf6a', '#e09a50', '#f4cf86'], lamp: '#ffd27a',
      sky: ['#131628', '#1f2440', '#2e3558', '#46507a'], city: '#151830', city2: '#20264a', cityLit: '#ffd88a', brick: 1, wet: 1 },
    sunset: { wall: '#9a4a3a', wall2: '#8a4032', mort: '#6e3228', hi: '#b45c48', frame: '#3a2420', sill: '#d08a6a', slab: '#6a3026', slabHi: '#8e4a3a', lit: ['#ffc070', '#f5a050', '#ffd896'], lamp: '#ffe0a0',
      sky: ['#3a2a5a', '#8a4a7a', '#e2786a', '#f6b26a'], city: '#4a2a4a', city2: '#6a3a5a', cityLit: '#ffe08a', brick: 1, ivy: 1 } };

  /* ---------- 층 벽 한 장(480×175): 벽 · 창문 3개(불 켜진 사무실) · 벽등 · 층 바닥 띠 · 층 번호 ---------- */
  const WALLW = 480, FH = 175;
  const office = (g, x, y, w, h, P, r, kind) => {
    const R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, c, d); };
    const lit = P.lit[Math.floor(r() * P.lit.length)];
    if (kind === 5) { R(0, 0, w, h, '#1c1a2a'); R(2, 2, w - 4, 10, '#262338'); R(w - 22, h - 24, 14, 20, '#2c2940'); return; }   // 불 꺼진 사무실
    R(0, 0, w, h, lit); R(0, 0, w, 10, 'rgba(255,255,255,.18)');
    R(0, h - 18, w, 18, 'rgba(70,40,30,.28)');                         // 바닥 그늘
    R(w / 2 - 10, 4, 20, 3, '#fff6d8'); R(w / 2 - 10, 7, 20, 1, 'rgba(0,0,0,.15)');   // 천장등
    if (kind === 0 || kind === 3) {   // 책상 · 모니터 · 의자
      for (const dx of kind === 3 ? [8, w - 46] : [Math.floor(w / 2 - 20)]) {
        R(dx, h - 30, 38, 4, '#7a4e32'); R(dx + 2, h - 26, 3, 12, '#5a3824'); R(dx + 33, h - 26, 3, 12, '#5a3824');
        R(dx + 10, h - 44, 18, 13, '#2a2a3a'); R(dx + 12, h - 42, 14, 9, r() < .5 ? '#7fd0ff' : '#9ef0c0'); R(dx + 17, h - 31, 4, 2, '#2a2a3a');
        R(dx + 30, h - 34, 4, 4, '#f4f4f4'); R(dx - 6, h - 24, 10, 8, '#3a4a7a'); R(dx - 5, h - 32, 8, 8, '#4a5a8a'); }
    }
    if (kind === 1) { for (let i = 0; i < 4; i++) { R(6, 14 + i * 13, 30, 2, '#6a4430'); for (let j = 0; j < 6; j++) R(8 + j * 5, 6 + i * 13, 3, 8, ['#c94a3a', '#3a7ac9', '#e2b03a', '#4aa060'][(i + j) % 4]); } R(w - 40, h - 30, 34, 4, '#7a4e32'); R(w - 30, h - 42, 14, 11, '#2a2a3a'); R(w - 28, h - 40, 10, 7, '#7fd0ff'); }
    if (kind === 2) { R(10, h - 22, w - 20, 4, '#6a4430'); for (let i = 0; i < 4; i++) R(16 + i * ((w - 40) / 3), h - 30, 8, 8, '#4a5a8a'); R(w / 2 - 14, 14, 28, 18, '#eef2f8'); R(w / 2 - 12, 16, 24, 2, '#3a7ac9'); R(w / 2 - 12, 20, 16, 2, '#c94a3a'); }
    if (kind === 4) { R(w - 18, h - 36, 12, 32, '#cfe8f6'); R(w - 16, h - 46, 8, 10, '#7fc8f0'); R(8, h - 34, 34, 4, '#7a4e32'); R(16, h - 46, 16, 12, '#2a2a3a'); R(18, h - 44, 12, 8, '#9ef0c0'); }
    /* 화분 */
    if (r() < .6) { const px = r() < .5 ? 3 : w - 15; R(px, h - 14, 12, 10, '#b8643c'); R(px + 1, h - 26, 4, 12, '#3f9a55'); R(px + 5, h - 30, 3, 16, '#4cb868'); R(px + 8, h - 24, 3, 10, '#3f9a55'); }
  };
  const floorTile = (mapId, fl, seed) => {
    const P = PAL[mapId], [c, g] = mk(WALLW, FH), r = rnd(seed * 31 + fl * 977 + mapId.length);
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(0, 0, WALLW, FH, P.wall);
    if (P.brick) { for (let y = 0, row = 0; y < FH; y += 7, row++) { R(0, y + 6, WALLW, 1, P.mort); for (let x = (row % 2) * 9 - 9; x < WALLW; x += 18) { R(x + 17, y, 1, 6, P.mort); if (r() < .18) R(x + 1, y + 1, 15, 1, P.hi); if (r() < .12) R(x + 2, y + 3, 12, 2, P.wall2); } } }
    if (P.glass) { for (let x = 0; x < WALLW; x += 40) R(x, 0, 2, FH, P.mort); R(0, 0, WALLW, 2, P.mort); for (let x = 0; x < WALLW; x += 40) for (let k = 0; k < 6; k++) R(x + 6 + k * 3, 6 + k * 9, 2, 30, 'rgba(255,255,255,.08)'); }
    if (P.concrete) { for (let x = 0; x < WALLW; x += 60) R(x, 0, 1, FH, P.mort); R(0, 80, WALLW, 1, P.mort); for (let i = 0; i < 24; i++) { const x = Math.floor(r() * WALLW), y = Math.floor(r() * 150), hh = 6 + Math.floor(r() * 26); R(x, y, 2, hh, 'rgba(40,40,40,.18)'); } }
    /* 창문 3개(1층 가운데는 입구 자리라 비움) */
    [40, 192, 344].forEach((wx, i) => {
      if (fl === 1 && i === 1) return;
      const wy = 30, ww = 96, wh = 80, kind = Math.floor(r() * 6);
      R(wx - 4, wy - 4, ww + 8, wh + 8, P.frame); office(g, wx, wy, ww, wh, P, r, kind);
      R(wx + ww / 2 - 1, wy, 2, wh, P.frame); R(wx, wy + 28, ww, 2, P.frame);
      R(wx + 4, wy + 4, 10, 2, 'rgba(255,255,255,.35)'); R(wx + 4, wy + 6, 2, 8, 'rgba(255,255,255,.25)');   // 유리 반사
      R(wx - 6, wy + wh + 4, ww + 12, 5, P.sill); R(wx - 6, wy + wh + 9, ww + 12, 2, P.slab);
      if (mapId === 'sunset') { g.fillStyle = 'rgba(255,150,90,.18)'; g.fillRect(wx, wy, ww, 28); }
    });
    /* 벽등 2개(따뜻한 빛 원뿔) */
    for (const lx of [162, 314]) { R(lx, 46, 4, 8, '#2a2230'); R(lx - 3, 44, 10, 4, P.lamp); g.fillStyle = 'rgba(255,214,120,.13)'; for (let k = 0; k < 6; k++) g.fillRect(lx - 3 - k, 48 + k, 10 + k * 2, 1); }
    /* 담쟁이(장식, 판정 없음) */
    if (P.ivy && r() < .5) { const ix = r() < .5 ? 0 : WALLW - 26; for (let k = 0; k < 40; k++) { const x = ix + Math.floor(r() * 26), y = Math.floor(r() * 120); R(x, y, 3, 3, r() < .5 ? '#3f7a4a' : '#5a9a5a'); } }
    /* 건물 모서리 기둥 · 층 바닥 띠 · 층 번호판 */
    R(0, 0, 6, FH, P.slab); R(WALLW - 6, 0, 6, FH, P.slab); R(6, 0, 1, FH, P.slabHi); R(WALLW - 7, 0, 1, FH, P.slabHi);
    R(0, FH - 12, WALLW, 12, P.slab); R(0, FH - 12, WALLW, 2, P.slabHi); R(0, FH - 1, WALLW, 1, K);
    R(12, 8, 30, 16, '#f2ead8'); R(12, 8, 30, 1, '#fff'); R(12, 23, 30, 1, '#9a8f7a'); g.fillStyle = '#2a2338'; g.font = 'bold 11px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(fl + 'F', 27, 16);
    if (P.wet) { g.fillStyle = 'rgba(180,200,255,.06)'; for (let i = 0; i < 30; i++) g.fillRect(Math.floor(r() * WALLW), Math.floor(r() * FH), 1, 6 + Math.floor(r() * 14)); }
    return c;
  };
  /* 옥상(지력상사 간판) 480×110 · 착지장 600×260 */
  const roof = mapId => {
    const P = PAL[mapId], [c, g] = mk(WALLW, 110), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    R(0, 60, WALLW, 50, P.wall); R(0, 56, WALLW, 6, P.slabHi); R(0, 62, WALLW, 2, P.slab);
    for (let x = 0; x < WALLW; x += 24) R(x, 50, 3, 8, P.frame);
    R(0, 50, WALLW, 2, P.frame);
    R(150, 4, 180, 44, '#1d1830'); R(152, 6, 176, 40, '#2a2448'); R(150, 48, 4, 10, '#1d1830'); R(326, 48, 4, 10, '#1d1830');
    g.fillStyle = '#ffd34d'; g.font = 'bold 26px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('지력상사', 240, 27);
    g.fillStyle = 'rgba(255,211,77,.12)'; g.fillRect(140, 0, 200, 4);
    R(30, 30, 40, 20, '#6a6a7a'); R(32, 32, 36, 4, '#8a8a9a'); R(400, 26, 50, 24, '#6a6a7a'); R(404, 30, 18, 16, '#4a4a5a'); R(426, 30, 18, 16, '#4a4a5a');
    R(0, 100, WALLW, 10, P.slab);
    return c;
  };
  /* 착지장 600×200: 위 0~64는 건물 1층 벽 위에 겹쳐 그리는 입구 · 간판(나머지는 투명) · 64~ 보도 · 잔디 · 매트. 매트 가운데(104) = 착지 높이 */
  const ground = mapId => {
    const P = PAL[mapId], [c, g] = mk(600, 200), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    /* 입구(유리문) · 지력상사 간판 · 퇴근 표지 · 화단 */
    R(248, 6, 104, 58, P.frame); R(252, 12, 46, 52, '#9fd0e8'); R(302, 12, 46, 52, '#9fd0e8'); R(252, 12, 46, 6, '#cdeaf6'); R(302, 12, 46, 6, '#cdeaf6'); R(298, 12, 4, 52, P.frame);
    R(290, 34, 3, 10, '#c9ced8'); R(307, 34, 3, 10, '#c9ced8'); g.fillStyle = 'rgba(255,240,200,.35)'; g.fillRect(256, 40, 38, 24); g.fillRect(304, 40, 40, 24);
    R(226, -4 + 4, 148, 14, '#1d1830'); R(228, 2, 144, 10, '#2a2448'); g.fillStyle = '#ffd34d'; g.font = 'bold 10px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('지력상사 본사', 300, 7);
    R(368, 16, 44, 20, K); R(369, 17, 42, 18, '#2fae66'); R(372, 20, 8, 12, '#e9fff0'); R(374, 22, 4, 8, '#2fae66'); g.fillStyle = '#fff'; g.font = 'bold 9px "Galmuri Display", monospace'; g.fillText('퇴근', 396, 26);
    for (const x of [150, 424]) { R(x, 40, 30, 24, K); R(x + 1, 41, 28, 22, '#4a8a4a'); R(x + 3, 36, 24, 8, '#5aa85a'); R(x + 6, 33, 6, 4, '#e2483d'); R(x + 18, 34, 5, 4, '#f2d23a'); }
    /* 보도 · 잔디 · 착지 매트(노랑 · 흰 표시) */
    R(0, 64, 600, 12, '#8a8a96'); R(0, 64, 600, 2, '#b8b8c4'); for (let x = 0; x < 600; x += 30) R(x, 66, 1, 10, '#74747e');
    R(0, 76, 600, 124, '#4c9a4a'); for (let i = 0; i < 260; i++) R((i * 97) % 600, 78 + (i * 53) % 120, 2, 3, i % 3 ? '#3f8a40' : '#62b05a');
    R(166, 84, 268, 44, K); R(168, 86, 264, 40, '#3a6ad0'); R(168, 86, 264, 2, '#ffd34d'); R(168, 124, 264, 2, '#ffd34d'); R(168, 86, 2, 40, '#ffd34d'); R(430, 86, 2, 40, '#ffd34d');
    for (let x = 176; x < 424; x += 16) R(x, 105, 8, 2, '#fff');
    R(286, 94, 28, 24, '#ffd34d'); R(289, 97, 22, 18, '#3a6ad0'); g.fillStyle = '#fff'; g.font = 'bold 12px "Galmuri Display", monospace'; g.fillText('H', 300, 107);
    R(166, 128, 268, 3, 'rgba(0,0,0,.25)');
    return c;
  };
  /* 옆 도시(60×600, 세로로 이어짐 · 천천히 움직임) */
  const side = (mapId, seed) => {
    const P = PAL[mapId], [c, g] = mk(60, 600), r = rnd(seed + 5), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const band = 600 / P.sky.length; P.sky.forEach((col, i) => R(0, Math.floor(i * band), 60, Math.ceil(band) + 1, col));
    for (let i = 0; i < 40; i++) { const x = Math.floor(r() * 60), y = Math.floor(r() * 300); R(x, y, 1, 1, 'rgba(255,255,240,.7)'); }
    for (let y = 0; y < 600; y += 36 + Math.floor(r() * 20)) { const w = 16 + Math.floor(r() * 26), x = Math.floor(r() * (60 - w)), hh = 30 + Math.floor(r() * 50); R(x, y, w, hh, r() < .5 ? P.city : P.city2); for (let yy = y + 4; yy < y + hh - 3; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (r() < .4) R(xx, yy, 2, 2, P.cityLit); }
    return c;
  };

  /* ---------- 장애물(실제 판정 있는 것은 그림자 + 노랑 · 검정 안전띠) ---------- */
  const stripe = (g, x, y, w, h) => { for (let i = 0; i < w; i++) { g.fillStyle = Math.floor((i + y) / 3) % 2 ? '#2a2430' : '#f2c02e'; g.fillRect(x + i, y, 1, h); } };
  const box = (g, x, y, w, h, base, hi, lo) => { g.fillStyle = K; g.fillRect(x, y, w, h); g.fillStyle = base; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = hi; g.fillRect(x + 1, y + 1, w - 2, 2); g.fillRect(x + 1, y + 1, 2, h - 2); g.fillStyle = lo; g.fillRect(x + 1, y + h - 3, w - 2, 2); g.fillRect(x + w - 3, y + 1, 2, h - 2); };
  const SP = {};
  const DRAW = {
    ac: (g, w, h) => { box(g, 0, 0, w, h - 4, '#c9ced8', '#eef1f6', '#9aa0ae'); g.fillStyle = '#3a3f4e'; for (let a = 0; a < 7; a++) g.fillRect(6 + a * 2, 6, 1, 14); g.fillStyle = '#2a2f3a'; g.fillRect(22, 5, 14, 15); g.fillStyle = '#6a7080'; g.fillRect(28, 11, 2, 2); g.fillRect(24, 7, 10, 1); g.fillRect(24, 17, 10, 1); g.fillStyle = '#5a5f6e'; g.fillRect(4, h - 4, 4, 4); g.fillRect(w - 8, h - 4, 4, 4); stripe(g, 2, h - 6, w - 4, 2); },
    hvac: (g, w, h) => { box(g, 0, 0, w, h - 4, '#a8afbe', '#d4d9e2', '#7e8596'); for (const cx of [17, 48]) { g.fillStyle = K; g.fillRect(cx - 12, 6, 24, 24); g.fillStyle = '#3a3f4e'; g.fillRect(cx - 11, 7, 22, 22); g.fillStyle = '#5a6070'; g.fillRect(cx - 1, 7, 2, 22); g.fillRect(cx - 11, 17, 22, 2); g.fillStyle = '#8a90a0'; g.fillRect(cx - 2, 16, 4, 4); } g.fillStyle = '#5a5f6e'; g.fillRect(6, h - 4, 6, 4); g.fillRect(w - 12, h - 4, 6, 4); stripe(g, 2, h - 6, w - 4, 2); },
    psign: (g, w, h) => { box(g, 0, 0, w, h, '#d8433a', '#f07a6a', '#a8302a'); g.fillStyle = '#fff4d8'; g.font = 'bold 11px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['커', '피', '숍'].forEach((ch, i) => g.fillText(ch, w / 2, 14 + i * 16)); stripe(g, 1, h - 3, w - 2, 2); },
    led: (g, w, h, t) => { box(g, 0, 0, w, h, '#1d1a2e', '#3a3458', '#0e0c18'); const on = Math.floor((t || 0) * 3) % 2; g.fillStyle = on ? '#ff5ac8' : '#7a3a6a'; g.font = 'bold 12px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('야근 NO', w / 2, h / 2); for (let i = 3; i < w - 3; i += 4) { g.fillStyle = (i / 4 + Math.floor((t || 0) * 6)) % 2 ? '#ffd34d' : '#6a5a3a'; g.fillRect(i, 2, 2, 2); g.fillRect(i, h - 4, 2, 2); } },
    awning: (g, w, h) => { for (let i = 0; i < w; i += 8) { g.fillStyle = (i / 8) % 2 ? '#e9ecf2' : '#3f7be0'; g.fillRect(i, 0, 8, h - 4); } g.fillStyle = K; g.fillRect(0, 0, w, 1); g.fillRect(0, h - 5, w, 1); for (let i = 0; i < w; i += 8) { g.fillStyle = (i / 8) % 2 ? '#e9ecf2' : '#3f7be0'; g.fillRect(i + 1, h - 4, 6, 3); } g.fillStyle = '#5a5f6e'; g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h); },
    rail: (g, w, h) => { g.fillStyle = K; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); g.fillStyle = '#8a90a0'; g.fillRect(1, 1, w - 2, 1); g.fillRect(1, h - 2, w - 2, 1); for (let x = 2; x < w; x += 6) { g.fillStyle = K; g.fillRect(x, 3, 2, h - 6); g.fillStyle = '#a8afbe'; g.fillRect(x, 3, 1, h - 6); } stripe(g, 0, h - 1, w, 1); },
    vent: (g, w, h) => { box(g, 0, 0, w, h, '#9aa0ae', '#c4c9d4', '#6e7484'); g.fillStyle = '#2a2f3a'; for (let y = 6; y < h - 5; y += 4) g.fillRect(5, y, w - 10, 2); stripe(g, 1, h - 3, w - 2, 2); },
    ebox: (g, w, h) => { box(g, 0, 0, w, h, '#7a8a70', '#9aaa90', '#5a6a52'); g.fillStyle = '#f2c02e'; g.fillRect(9, 8, 10, 9); g.fillStyle = K; g.fillRect(13, 9, 2, 4); g.fillRect(12, 12, 3, 2); g.fillRect(13, 14, 2, 2); g.fillStyle = '#3a4434'; g.fillRect(w - 6, h / 2 - 3, 2, 6); stripe(g, 1, h - 3, w - 2, 2); },
    drain: (g, w, h) => { g.fillStyle = K; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8f9c'; g.fillRect(1, 0, w - 2, h); g.fillStyle = '#b0b5c2'; g.fillRect(2, 0, 2, h); g.fillStyle = '#5a5f6c'; for (let y = 10; y < h; y += 26) { g.fillRect(0, y, w, 3); } stripe(g, 0, h - 3, w, 3); },
    duct: (g, w, h) => { box(g, 0, 0, w, h, '#b8bcc6', '#dde0e6', '#8a8f9c'); g.fillStyle = '#8a8f9c'; for (let x = 18; x < w; x += 24) g.fillRect(x, 1, 2, h - 2); g.fillStyle = '#e8ebf0'; g.fillRect(4, 5, w - 8, 1); stripe(g, 1, h - 3, w - 2, 2); },
    scaffold: (g, w, h) => { g.fillStyle = '#c98a2e'; for (let x = 0; x < w; x += 30) g.fillRect(x, 0, 3, h); g.fillRect(w - 3, 0, 3, h); for (let y = 0; y < h; y += 18) g.fillRect(0, y, w, 3); g.fillRect(0, h - 3, w, 3); g.fillStyle = '#8a5a1a'; for (let x = 0; x < w - 20; x += 30) for (let k = 0; k < 18; k++) g.fillRect(x + 3 + Math.floor(k * 27 / 18), 3 + k, 2, 1); g.fillStyle = '#6a7a8a'; g.fillRect(2, 18, w - 4, 4); g.fillRect(2, 36, w - 4, 4); stripe(g, 0, h - 3, w, 3); },
    planter: (g, w, h) => { g.fillStyle = '#4cb868'; for (let i = 0; i < 9; i++) g.fillRect(4 + i * 4, 0 + (i % 3), 3, 8); g.fillStyle = '#e2483d'; g.fillRect(10, 2, 3, 3); g.fillRect(30, 1, 3, 3); g.fillStyle = '#f2d23a'; g.fillRect(20, 1, 3, 3); box(g, 0, 7, w, h - 7, '#b8643c', '#d8845c', '#8a4426'); stripe(g, 1, h - 3, w - 2, 2); },
    dish: (g, w, h) => { g.fillStyle = K; g.fillRect(2, 2, 26, 24); g.fillStyle = '#e9ecf2'; g.fillRect(3, 3, 24, 22); g.fillStyle = '#c4c9d4'; g.fillRect(3, 18, 24, 7); g.fillStyle = '#9aa0ae'; g.fillRect(12, 10, 6, 6); g.fillStyle = '#5a5f6e'; g.fillRect(14, 13, 2, 12); g.fillRect(26, 10, 6, 4); g.fillRect(28, 14, 2, 14); stripe(g, 2, h - 3, w - 4, 2); },
    cctv: (g, w, h) => { box(g, 0, 2, 18, 10, '#e9ecf2', '#fff', '#b8bcc6'); g.fillStyle = K; g.fillRect(1, 5, 4, 4); g.fillStyle = '#e2483d'; g.fillRect(2, 6, 2, 2); g.fillStyle = '#5a5f6e'; g.fillRect(18, 5, 6, 3); g.fillRect(21, 0, 3, 16); stripe(g, 0, h - 2, w, 2); },
    bboard: (g, w, h, t) => { box(g, 0, 0, w, h - 8, '#fbf3dc', '#fff', '#d8ccae'); g.fillStyle = '#2f5fb5'; g.fillRect(4, 4, w - 8, 12); g.fillStyle = '#fff'; g.font = 'bold 10px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('지력상사 채용 중', w / 2, 10); g.fillStyle = '#e2483d'; g.fillText('칼퇴 보장(?)', w / 2, 26); g.fillStyle = '#5a5f6e'; g.fillRect(10, h - 8, 3, 8); g.fillRect(w - 13, h - 8, 3, 8); for (let i = 0; i < 4; i++) { g.fillStyle = '#2a2430'; g.fillRect(8 + i * 24, -2, 8, 4); g.fillStyle = Math.floor((t || 0) * 2 + i) % 3 ? '#fff1a8' : '#ffd34d'; g.fillRect(10 + i * 24, 2, 4, 2); } stripe(g, 0, h - 10, w, 2); },
    eqbox: (g, w, h) => { box(g, 0, 0, w, h, '#3a6ad0', '#6a92e8', '#2a4a9a'); g.fillStyle = '#ffd34d'; g.fillRect(4, 10, w - 8, 4); g.fillStyle = K; g.fillRect(w / 2 - 3, 4, 6, 3); stripe(g, 1, h - 3, w - 2, 2); }
  };
  const sprite = (id, t) => { const T = PA_DATA.OBI[id]; if (!DRAW[id]) return null; if (!T.blink && id !== 'bboard' && SP[id]) return SP[id]; const [c, g] = mk(T.w, T.h); DRAW[id](g, T.w, T.h, t); if (!T.blink && id !== 'bboard') SP[id] = c; return c; };
  /* 움직이는 것 · 폭이 변하는 것은 매 프레임 그림 */
  const drawObs = (g, o, r, t, warn, sx, sy) => {
    const T = PA_DATA.OBI[o.id], x = Math.round(r[0] - sx), y = Math.round(r[1] - sy), w = Math.round(r[2]), h = Math.round(r[3]);
    /* 그림자(실제 장애물 표시) */
    g.fillStyle = 'rgba(10,6,20,.32)'; g.fillRect(x + 4, y + 5, w, h);
    const R = (a, b, c, d, col) => { g.fillStyle = col; g.fillRect(x + a, y + b, c, d); };
    switch (o.id) {
      case 'fold': { for (let i = 0; i < w; i += 8) R(i, 0, Math.min(8, w - i), h - 4, (i / 8) % 2 ? '#fff4e0' : '#e2483d'); R(0, 0, w, 1, K); R(0, h - 5, w, 1, K); R(o.right ? w - 3 : 0, 0, 3, h, '#5a5f6e'); if (warn && Math.floor(t * 8) % 2) R(o.right ? w - 6 : 3, 3, 3, 3, '#ffd34d'); stripe(g, x, y + h - 2, w, 2); break; }
      case 'window': { R(0, 0, w, h, K); R(1, 1, w - 2, h - 2, '#9fd0e8'); R(2, 2, w - 4, 4, '#d6f0fa'); R(1, h / 2, w - 2, 1, K); if (warn) R(Math.floor(t * 20) % 2, 0, 1, h, '#fff'); stripe(g, x, y + h - 2, w, 2); break; }
      case 'gondola': { g.fillStyle = '#2a2430'; g.fillRect(x + 6, y - 200, 1, 200); g.fillRect(x + w - 7, y - 200, 1, 200); R(0, 0, w, h, K); R(1, 1, w - 2, h - 2, '#e2b03a'); R(1, 1, w - 2, 3, '#f6d46a'); for (let i = 4; i < w - 4; i += 8) R(i, 6, 2, h - 10, '#8a6a1a'); R(0, h - 4, w, 4, '#5a5f6e'); R(w / 2 - 6, -8, 12, 8, '#3f7be0'); R(w / 2 - 4, -12, 8, 5, '#f1c99b'); stripe(g, x, y + h - 2, w, 2); break; }
      case 'lift': { g.fillStyle = '#5a5f6e'; g.fillRect(x - 3, y - 80, 2, 200); g.fillRect(x + w + 1, y - 80, 2, 200); R(0, 0, w, h, K); R(1, 1, w - 2, h - 2, '#f07a2e'); R(1, 1, w - 2, 3, '#ffa05a'); for (let i = 3; i < w - 3; i += 5) R(i, -8, 1, 8, '#5a5f6e'); R(0, -9, w, 2, '#5a5f6e'); stripe(g, x, y + h - 3, w, 3); break; }
      case 'banner': { g.fillStyle = '#2a2430'; g.fillRect(x + w / 2, y - 14, 1, 14); R(0, 0, w, h, K); R(1, 1, w - 2, h - 2, '#ffd34d'); g.fillStyle = '#2a2338'; g.font = 'bold 10px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['정', '시', '퇴', '근'].forEach((ch, i) => g.fillText(ch, x + w / 2, y + 10 + i * 14)); stripe(g, x, y + h - 3, w, 3); break; }
      case 'bucket': { const ax = Math.round(o.x - sx + T.w / 2), ay = Math.round(o.y - sy); g.fillStyle = '#4a4458'; const n = 24; for (let i = 0; i <= n; i++) g.fillRect(Math.round(ax + (x + w / 2 - ax) * i / n), Math.round(ay + (y - ay) * i / n), 1, 1); R(0, 0, w, h, K); R(1, 2, w - 2, h - 3, '#9aa0ae'); R(1, 2, w - 2, 2, '#c4c9d4'); R(3, 5, 4, 8, '#7fd0ff'); stripe(g, x, y + h - 2, w, 2); break; }
      case 'drone': { const f = Math.floor(t * 30) % 2; R(4, 4, w - 8, 6, K); R(5, 5, w - 10, 4, '#e9ecf2'); R(w / 2 - 3, 6, 6, 2, '#2fae66'); R(0, 2, 8, 2, K); R(w - 8, 2, 8, 2, K); R(f ? -2 : 1, 0, f ? 12 : 6, 1, '#8a90a0'); R(w - (f ? 10 : 7), 0, f ? 12 : 6, 1, '#8a90a0'); R(w / 2 - 4, 10, 8, 4, '#c98b55'); stripe(g, x, y + h - 1, w, 1); break; }
      case 'pigeons': { for (let k = 0; k < 3; k++) { const px = k * 15, py = (k % 2) * 5, f = Math.floor(t * 9 + k) % 2; R(px, py + 3, 12, 5, K); R(px + 1, py + 4, 10, 3, '#9aa0ae'); R(px + 9, py + 2, 4, 3, '#6a7080'); R(px + 12, py + 3, 2, 1, '#f2a65a'); R(px + 3, f ? py : py + 6, 6, 2, '#c4c9d4'); } break; }
      case 'adx': { R(0, 0, w, h, K); R(1, 1, w - 2, h - 2, '#8f62d9'); for (let i = 3; i < w - 3; i += 10) R(i, 3, 5, h - 6, '#a47ce6'); if (w > 50) { g.fillStyle = '#fff'; g.font = 'bold 11px "Galmuri Display", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('주말 특근!', x + w / 2, y + h / 2); } R(o.right ? w - 4 : 0, 0, 4, h, '#5a5f6e'); if (warn && Math.floor(t * 8) % 2) { R(o.right ? w - 10 : 4, 4, 6, 6, '#ffd34d'); R(o.right ? w - 10 : 4, h - 10, 6, 6, '#ffd34d'); } stripe(g, x, y + h - 2, w, 2); break; }
      default: { const s = sprite(o.id, t); if (s) g.drawImage(s, x, y); }
    }
  };
  /* 장식(판정 없음 — 그림자 · 안전띠 없음): 벽등 · 담쟁이는 벽 그림에 들어 있음 */

  /* ---------- 낱하산 덮개: 기울기 · 흔들림을 픽셀 단위로 바로 그림(회전한 그림을 늘리지 않음) ---------- */
  const CAN = {};
  const canopy = (ci, tilt, wave, open) => {
    const key = ci + ':' + tilt + ':' + wave + ':' + (open == null ? 1 : open); if (CAN[key]) return CAN[key];
    const C = PA_DATA.CHUTES[ci], cw = 96, ch = 64, [c, g] = mk(cw, ch), img = g.createImageData(cw, ch), d = img.data;
    const cx = cw / 2, cy = 46, rx = 36 * (open == null ? 1 : open), ry = 24 * (open == null ? 1 : Math.max(.3, open)), th = tilt * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
    const hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
    const cols = C.c.map(hex), ink = hex(K), NG = 8;
    const inside = (x, y) => { const dx = x + .5 - cx, dy = y + .5 - cy, u = dx * cs + dy * sn, v = -dx * sn + dy * cs; if (u < -rx || u > rx) return null;
      const sc = 2.2 * Math.abs(Math.sin((u / rx) * NG / 2 * Math.PI + wave * .6)); if (v > -sc + 1) return null; if ((u / rx) ** 2 + (v / ry) ** 2 > 1) return null; return [u, v]; };
    const M = new Array(cw * ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) M[y * cw + x] = inside(x, y);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const p = M[y * cw + x]; if (!p) continue; const i = (y * cw + x) * 4;
      const edge = !M[y * cw + x - 1] || !M[y * cw + x + 1] || !M[(y - 1) * cw + x] || !M[(y + 1) * cw + x];
      let col;
      if (edge) col = ink;
      else { const [u, v] = p, gi = Math.min(NG - 1, Math.floor((u / rx + 1) / 2 * NG)); col = cols[gi % cols.length];
        const sh = 1 - .28 * Math.abs(u / rx) ** 2 + (v < -ry * .62 ? .1 : 0) - (v > -3.5 ? .22 : 0);
        col = col.map(q => Math.max(0, Math.min(255, Math.round(q * sh))));
        if (C.logo && Math.abs(u) < 7 && v > -ry * .7 && v < -ry * .3) col = (Math.abs(u) < 5 && v > -ry * .66 && v < -ry * .34) ? hex('#2f5fb5') : hex('#ffd34d'); }
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
    g.putImageData(img, 0, 0);
    /* 줄이 달리는 아래 가장자리 점(덮개 좌표 → 캔버스) */
    const pts = [-1, -.5, .5, 1].map(k => { const u = k * rx * .92, v = -1; return [cx + u * cs - v * sn, cy + u * sn + v * cs]; });
    return (CAN[key] = { c, pts, cx, cy });
  };

  /* 착지 뒤 땅에 내려앉은 낙하산(납작한 천 더미) 84×18 */
  const HEAP = {};
  const heap = ci => {
    if (HEAP[ci]) return HEAP[ci];
    const C = PA_DATA.CHUTES[ci], [c, g] = mk(84, 18), hex = s => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)], cols = C.c.map(hex), ink = hex(K), img = g.createImageData(84, 18), d = img.data;
    const topAt = x => Math.round(9 - 7 * Math.sin(Math.PI * x / 83) + 1.6 * Math.sin(x * .45));
    for (let x = 0; x < 84; x++) { const t = Math.max(1, topAt(x)); for (let y = t; y < 18; y++) { const i = (y * 84 + x) * 4, edge = y === t || y === 17 || x === 0 || x === 83 || topAt(x - 1) > y || topAt(x + 1) > y;
        let col = edge ? ink : cols[Math.floor(x / 10.5) % cols.length]; if (!edge) col = col.map(q => Math.round(q * (y > 13 ? .78 : y < t + 3 ? 1.05 : .95)) > 255 ? 255 : Math.round(q * (y > 13 ? .78 : y < t + 3 ? 1.05 : .95)));
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; } }
    g.putImageData(img, 0, 0); return (HEAP[ci] = c); };
  /* ---------- 작은 효과: 경고 ! · 별 · 먼지 · 바람줄 ---------- */
  const bang = (g, x, y, t) => { const b = Math.floor(t * 8) % 2; g.fillStyle = K; g.fillRect(x - 5, y - 9, 10, 18); g.fillStyle = b ? '#ffd34d' : '#ffb02e'; g.fillRect(x - 4, y - 8, 8, 16); g.fillStyle = K; g.fillRect(x - 1, y - 6, 2, 8); g.fillRect(x - 1, y + 4, 2, 2); };
  const star = (g, x, y, col) => { g.fillStyle = col; g.fillRect(x - 1, y - 3, 2, 6); g.fillRect(x - 3, y - 1, 6, 2); g.fillStyle = '#fff'; g.fillRect(x - 1, y - 1, 2, 2); };
  return { mk, PAL, WALLW, floorTile, roof, ground, side, sprite, drawObs, canopy, heap, bang, star, stripe, K };
})();
