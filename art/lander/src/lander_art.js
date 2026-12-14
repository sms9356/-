/* 드론 택배(lander) v5.8 — 16비트풍 도트 그림(코드로 한 칸씩 그림). 화면 426×180칸, 게임이 2배(내부 4배)로 키워 그린다 */
const LANDER_ART = (() => {
  const L = LANDER, C = L.C, VW = 426, VH = 180;
  const PAL = {
    sky: ['#17163F', '#25245E', '#47306D', '#704080', '#B55D91'], city: ['#24233E', '#353355', '#4B4568', '#5F527A'], win: ['#FFD27A', '#F7B84C', '#FFF1C1'],
    metal: ['#252934', '#596273', '#A8B4C1', '#E7EAF1'], jet: ['#00C8FF', '#36E4FF', '#9BF8FF'], pad: ['#262B3B', '#EFBF35', '#FFE66D', '#F5F5F5'],
    ok: ['#67E52C', '#9EF657'], bad: ['#FF9D29', '#E94444', '#FF6565'], hud: ['#15162B', '#292A48', '#66618A', '#D6D4EB'], ink: '#121226'
  };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; return [c, q]; };
  const R = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  /* 두 색 사이를 4×4 배열 디더링으로 채움(f = 0~1, 칸마다 다를 수 있게 함수도 가능) */
  function dither(q, x, y, w, h, c1, c2, f) { q.fillStyle = c1; q.fillRect(x, y, w, h); q.fillStyle = c2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = typeof f === 'function' ? f(i, j) : f; if (BAY[(y + j) & 3][(x + i) & 3] < v * 16) q.fillRect(x + i, y + j, 1, 1); } }
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  /* 작은 한글 글자: 임시 캔버스에 그린 뒤 반투명 칸을 잘라 또렷한 도트로 */
  const FONT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
  function pixText(q, s, x, y, size, col, al = 'left', glow) {
    const [c, g] = mk(Math.ceil(s.length * size * 1.2) + 8, size + 8); g.font = `bold ${size}px ${FONT}`; g.textBaseline = 'top'; g.fillStyle = '#fff'; g.fillText(s, 4, 3);
    const w = Math.ceil(g.measureText(s).width), d = g.getImageData(0, 0, c.width, c.height).data, x0 = al === 'center' ? Math.round(x - w / 2) : al === 'right' ? Math.round(x - w) : Math.round(x);
    for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 110) { if (glow) { q.fillStyle = glow; q.fillRect(x0 + i - 5, y + j - 4, 3, 3); } }
    q.fillStyle = col; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (d[(j * c.width + i) * 4 + 3] > 110) q.fillRect(x0 + i - 4, y + j - 3, 1, 1);
    return w;
  }

  /* ---------------- 하늘 · 별 · 달 · 구름 · 먼 도시 ---------------- */
  function sky() {
    const [c, q] = mk(VW, VH), S = PAL.sky, stops = [0, 34, 70, 108, 150, 180];
    for (let k = 0; k < 4; k++) { const y0 = stops[k], y1 = stops[k + 1] + 8; dither(q, 0, y0, VW, y1 - y0, S[k], S[k + 1], (i, j) => Math.max(0, (j - (y1 - y0) * .45) / ((y1 - y0) * .55))); }
    dither(q, 0, 150, VW, 30, S[3], S[4], (i, j) => .25 + j / 40);
    return c;
  }
  function starsLayer() {
    const w = Math.ceil(VW + (C.W - VW) * .03) + 4, [c, q] = mk(w, 110), r = rng(77), list = [];
    for (let k = 0; k < 90; k++) { const x = Math.floor(r() * w), y = Math.floor(r() * 100), b = r(); P(q, x, y, b > .8 ? '#FFF1C1' : b > .4 ? '#D6D4EB' : '#8F86B8'); if (b > .9) { P(q, x - 1, y, '#8F86B8'); P(q, x + 1, y, '#8F86B8'); P(q, x, y - 1, '#8F86B8'); P(q, x, y + 1, '#8F86B8'); } if (b > .75) list.push([x, y, r() * 6]); }
    /* 초승달(오른쪽 위) */
    const mx = w - 70, my = 22;
    for (let j = -10; j <= 10; j++) for (let i = -10; i <= 10; i++) { const a = i * i + j * j <= 100, b = (i - 5) * (i - 5) + (j + 3) * (j + 3) <= 80; if (a && !b) P(q, mx + i, my + j, (i + j) < -4 ? '#FFF1C1' : '#F7D9A0'); }
    for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) { const d = i * i + j * j; if (d > 110 && d <= 169 && (i + j + 40) % 2 === 0 && i < 4) P(q, mx + i, my + j, 'rgba(255,241,193,.25)'); }
    return { c, twinkle: list };
  }
  function cloudsLayer() {
    const w = 700, [c, q] = mk(w, 120), r = rng(31);
    const blob = (x, y, n, cols) => { for (let k = 0; k < n; k++) { const bx = x + k * 9 + Math.floor(r() * 4), by = y - Math.floor(Math.sin(k / (n - 1) * Math.PI) * 7) - Math.floor(r() * 3), rr = 6 + Math.floor(r() * 4);
      for (let j = -rr; j <= rr; j++) for (let i = -rr - 2; i <= rr + 2; i++) if (i * i * .7 + j * j <= rr * rr && by + j < y + 4) P(q, bx + i, by + j, j < -rr * .3 ? cols[2] : j < rr * .3 ? cols[1] : cols[0]); } };
    blob(20, 40, 6, ['#5A3A78', '#7A4C8C', '#A0609A']); blob(190, 70, 8, ['#6A3F7E', '#8E5590', '#C06E9E']); blob(380, 30, 5, ['#4A3270', '#6A4486', '#8C5698']); blob(520, 84, 7, ['#7A4682', '#A45E94', '#CF7CA4']); blob(640, 50, 3, ['#4A3270', '#6A4486', '#8C5698']);
    return c;
  }
  function cityLayer(k, cols, tall, seed, tower) {
    const w = Math.ceil(VW + (C.W - VW) * k) + 4, [c, q] = mk(w, VH), r = rng(seed), lights = [];
    let x = -4;
    while (x < w) {
      const bw = 14 + Math.floor(r() * 26), top = VH - tall[0] - Math.floor(r() * tall[1]), col = cols[Math.floor(r() * cols.length)];
      R(q, x, top, bw, VH - top, col); R(q, x, top, 1, VH - top, cols[0]);
      if (r() < .4) { R(q, x + 3, top - 4, bw - 6, 4, col); }
      if (r() < .3) { R(q, x + Math.floor(bw / 2), top - 10, 1, 10, col); lights.push([x + Math.floor(bw / 2), top - 11]); }
      for (let yy = top + 4; yy < VH - 6; yy += 5) for (let xx = x + 3; xx < x + bw - 3; xx += 4) if (r() < (k > .3 ? .22 : .12)) P(q, xx, yy, PAL.win[Math.floor(r() * 3)] + (k > .3 ? '' : 'AA'));
      x += bw + Math.floor(r() * 3);
    }
    if (tower) { /* 통신탑 */
      const tx = Math.floor(w * .52), base = VH - 30;
      for (let j = 0; j < 86; j++) { const half = Math.max(1, Math.floor((86 - j) / 14)); R(q, tx - half, base - j, half * 2 + 1, 1, j % 6 === 0 ? cols[3] : cols[2]); if (j % 6 === 3) { P(q, tx - half, base - j, cols[3]); P(q, tx + half, base - j, cols[3]); } }
      R(q, tx - 4, base - 60, 9, 4, cols[3]); R(q, tx - 3, base - 59, 7, 2, '#FFD27A'); R(q, tx, base - 100, 1, 14, cols[3]); lights.push([tx, base - 101]);
    }
    if (k > .3) { /* 먼 네온 간판 */
      for (const [nx, ny, nc] of [[Math.floor(w * .18), 112, '#FF6FA8'], [Math.floor(w * .7), 104, '#36E4FF'], [Math.floor(w * .9), 118, '#FFD27A']]) { R(q, nx, ny, 12, 5, '#24233E'); R(q, nx + 1, ny + 1, 10, 3, nc); lights.push([nx, ny, 'neon', nc]); }
    }
    return { c, lights };
  }

  /* ---------------- 소품(64종) — PROPS[k](q, x, base[, t]) : base = 바닥 y ---------------- */
  const M = PAL.metal, ink = PAL.ink;
  const box3 = (q, x, y, w, h, c, hi, lo) => { R(q, x, y, w, h, ink); R(q, x + 1, y + 1, w - 2, h - 2, c); R(q, x + 1, y + 1, w - 2, 1, hi); R(q, x + 1, y + h - 2, w - 2, 1, lo); R(q, x + w - 2, y + 1, 1, h - 2, lo); };
  const PROPS = {
    ac_s: (q, x, b) => { box3(q, x, b - 8, 12, 8, '#9AA3B2', '#C7CEDA', '#6B7383'); for (let j = 0; j < 3; j++) R(q, x + 2, b - 6 + j * 2, 5, 1, '#59616F'); R(q, x + 8, b - 7, 3, 3, '#4A5160'); },
    ac_m: (q, x, b) => { box3(q, x, b - 10, 16, 10, '#A3ACBA', '#D1D7E1', '#6B7383'); q.fillStyle = '#3E4552'; q.beginPath(); q.arc(x + 11, b - 5, 3.2, 0, 7); q.fill(); for (let j = 0; j < 4; j++) R(q, x + 2, b - 8 + j * 2, 5, 1, '#5E6674'); },
    hvac: (q, x, b) => { box3(q, x, b - 14, 24, 14, '#8C96A6', '#BCC4D0', '#5D6676'); for (let i = 0; i < 2; i++) { R(q, x + 3 + i * 10, b - 12, 8, 8, '#3E4552'); R(q, x + 4 + i * 10, b - 11, 6, 6, '#2A2F3A'); } R(q, x + 1, b - 2, 22, 1, '#4A5160'); },
    fan: (q, x, b, t = 0) => { box3(q, x, b - 8, 12, 8, '#7E8898', '#AAB2BF', '#545C6A'); R(q, x + 2, b - 7, 8, 6, '#2A2F3A'); const a = Math.floor(t * 12) % 2; R(q, x + 5, b - 7, 2, 6, a ? '#9AA3B2' : '#596273'); R(q, x + 2, b - 5, 8, 2, a ? '#596273' : '#9AA3B2'); },
    vent_sq: (q, x, b) => { box3(q, x, b - 6, 8, 6, '#8A93A2', '#B6BEC9', '#5A6270'); R(q, x + 2, b - 4, 4, 1, '#3E4552'); R(q, x + 2, b - 2, 4, 1, '#3E4552'); },
    vent_round: (q, x, b) => { R(q, x + 2, b - 7, 4, 7, ink); R(q, x + 3, b - 6, 2, 6, '#A3ACBA'); R(q, x, b - 9, 8, 3, ink); R(q, x + 1, b - 8, 6, 1, '#C7CEDA'); },
    stack: (q, x, b) => { R(q, x, b - 24, 6, 24, ink); R(q, x + 1, b - 23, 4, 23, '#7E8898'); R(q, x + 1, b - 23, 1, 23, '#AAB2BF'); R(q, x, b - 16, 6, 1, '#E94444'); R(q, x, b - 10, 6, 1, '#E94444'); },
    pipe_l: (q, x, b) => { R(q, x, b - 4, 22, 3, '#6E7A8C'); R(q, x, b - 4, 22, 1, '#A3ACBA'); R(q, x + 20, b - 12, 3, 9, '#6E7A8C'); R(q, x + 20, b - 12, 1, 9, '#A3ACBA'); },
    pipe_t: (q, x, b) => { R(q, x, b - 5, 14, 3, '#6E7A8C'); R(q, x, b - 5, 14, 1, '#A3ACBA'); R(q, x + 6, b - 8, 3, 8, '#6E7A8C'); R(q, x + 5, b - 9, 5, 2, '#596273'); },
    tank: (q, x, b) => { R(q, x + 1, b - 4, 2, 4, '#4A5160'); R(q, x + 11, b - 4, 2, 4, '#4A5160'); box3(q, x, b - 18, 14, 14, '#6F9CC8', '#9CC2E4', '#4D7298'); R(q, x + 1, b - 13, 12, 1, '#4D7298'); R(q, x + 1, b - 9, 12, 1, '#4D7298'); },
    tank_s: (q, x, b) => { box3(q, x, b - 12, 10, 12, '#8FB0CF', '#B9D2E8', '#5F81A3'); R(q, x + 3, b - 14, 4, 2, '#596273'); },
    door: (q, x, b) => { box3(q, x, b - 14, 10, 14, '#59616F', '#7E8898', '#3E4552'); R(q, x + 2, b - 12, 6, 11, '#3A3F4C'); P(q, x + 7, b - 7, '#FFD27A'); R(q, x - 1, b - 15, 12, 1, ink); },
    roof_door: (q, x, b) => { box3(q, x, b - 16, 16, 16, '#C9CCD8', '#ECEEF4', '#9599A8'); R(q, x + 4, b - 12, 7, 12, '#4B5163'); P(q, x + 9, b - 6, '#FFD27A'); R(q, x + 3, b - 15, 9, 2, '#36E4FF'); },
    ladder: (q, x, b) => { const h = b - L.roofAt(x - 3) < 0 ? 26 : 26; for (let j = 0; j < h; j += 3) R(q, x, b - h + j, 5, 1, '#A8B4C1'); R(q, x, b - h, 1, h, '#A8B4C1'); R(q, x + 4, b - h, 1, h, '#A8B4C1'); },
    rail: (q, x, b) => { const bw = (L.B.find(o => x >= o.x && x < o.x + o.w) || { w: 40 }).w; R(q, x + 1, b - 6, bw - 2, 1, '#A8B4C1'); for (let i = 1; i < bw - 1; i += 8) R(q, x + i, b - 6, 1, 6, '#7E8898'); },
    fence: (q, x, b) => { for (let i = 0; i < 64; i += 1) for (let j = 0; j < 14; j++) if ((i + j) % 4 === 0 || (i - j + 64) % 4 === 0) P(q, x + i, b - 14 + j, '#6E7A8C'); R(q, x, b - 15, 64, 1, '#A8B4C1'); for (let i = 0; i < 64; i += 16) R(q, x + i, b - 15, 1, 15, '#A8B4C1'); },
    jbox: (q, x, b) => { box3(q, x, b - 8, 8, 8, '#B7BFCB', '#DCE1E9', '#7E8898'); R(q, x + 3, b - 6, 2, 3, '#EFBF35'); },
    ebox: (q, x, b) => { box3(q, x, b - 10, 8, 10, '#9AA3B2', '#C7CEDA', '#6B7383'); R(q, x + 2, b - 8, 4, 3, '#EFBF35'); P(q, x + 3, b - 7, ink); P(q, x + 6, b - 3, '#67E52C'); },
    antenna_s: (q, x, b) => { R(q, x + 1, b - 12, 1, 12, '#A8B4C1'); R(q, x, b - 9, 3, 1, '#A8B4C1'); R(q, x, b - 5, 3, 1, '#A8B4C1'); R(q, x, b - 1, 3, 1, '#596273'); },
    antenna_l: (q, x, b) => { R(q, x + 1, b - 22, 1, 22, '#A8B4C1'); for (let j = 4; j < 20; j += 4) R(q, x - 1, b - 22 + j, 5, 1, '#A8B4C1'); R(q, x, b - 2, 3, 2, '#596273'); },
    dish: (q, x, b) => { R(q, x + 6, b - 5, 2, 5, '#596273'); for (let j = 0; j < 8; j++) { const w = 4 + Math.round(Math.sin((j / 7) * Math.PI) * 6); R(q, x + 7 - w / 2 - 2 + j, b - 12 + j, w, 1, j < 3 ? '#E7EAF1' : '#A8B4C1'); } R(q, x + 9, b - 11, 1, 5, '#596273'); P(q, x + 9, b - 12, '#E94444'); },
    dish_s: (q, x, b) => { R(q, x + 3, b - 3, 1, 3, '#596273'); R(q, x, b - 8, 6, 5, ink); R(q, x + 1, b - 7, 4, 3, '#C7CEDA'); },
    relay: (q, x, b) => { R(q, x + 2, b - 14, 2, 14, '#7E8898'); box3(q, x, b - 14, 6, 6, '#B7BFCB', '#DCE1E9', '#7E8898'); P(q, x + 2, b - 12, '#36E4FF'); },
    sensor: (q, x, b) => { R(q, x + 1, b - 6, 1, 6, '#7E8898'); R(q, x, b - 8, 3, 2, '#E7EAF1'); },
    cable: (q, x, b) => { for (let i = 0; i < 40; i++) { const y = b - 20 + Math.round(Math.sin(i / 39 * Math.PI) * 6); P(q, x + i, y, '#2A2530'); P(q, x + i, y + 4 + Math.round(Math.sin(i / 39 * Math.PI) * 2), '#2A2530'); } },
    beacon: (q, x, b) => { R(q, x + 1, b - 4, 1, 4, '#596273'); },
    work_light: (q, x, b) => { R(q, x + 2, b - 10, 1, 10, '#596273'); R(q, x, b - 13, 5, 3, '#3E4552'); R(q, x + 1, b - 12, 3, 1, '#FFF1C1'); },
    lamp_post: (q, x, b) => { R(q, x + 1, b - 30, 2, 30, '#3E4552'); R(q, x + 1, b - 30, 7, 2, '#3E4552'); R(q, x + 6, b - 29, 3, 2, '#FFF1C1'); },
    lamp_wall: (q, x, b) => { R(q, x, b - 4, 4, 3, '#3E4552'); R(q, x + 1, b - 2, 2, 1, '#FFF1C1'); },
    box_s: (q, x, b) => { box3(q, x, b - 5, 6, 5, '#C9945A', '#E2B47C', '#9B6B3C'); },
    box_m: (q, x, b) => { box3(q, x, b - 8, 10, 8, '#C9945A', '#E2B47C', '#9B6B3C'); R(q, x + 4, b - 7, 2, 6, '#E8D7A8'); },
    box_l: (q, x, b) => { box3(q, x, b - 11, 14, 11, '#BC874E', '#D9A872', '#8E6035'); R(q, x + 6, b - 10, 2, 9, '#E8D7A8'); },
    box_jr: (q, x, b) => { box3(q, x, b - 8, 10, 8, '#2E5A9A', '#4D7CC0', '#1F3F70'); R(q, x + 3, b - 6, 4, 2, '#FFD27A'); },
    box_fragile: (q, x, b) => { box3(q, x, b - 8, 10, 8, '#C9945A', '#E2B47C', '#9B6B3C'); R(q, x + 2, b - 6, 6, 3, '#E94444'); P(q, x + 4, b - 5, '#fff'); },
    plastic_box: (q, x, b) => { box3(q, x, b - 6, 10, 6, '#3F8FD0', '#6CB2E6', '#2A6596'); },
    pallet: (q, x, b) => { R(q, x, b - 3, 16, 1, '#A87A4A'); R(q, x, b - 1, 16, 1, '#A87A4A'); for (let i = 0; i < 16; i += 5) R(q, x + i, b - 3, 2, 3, '#7E5634'); },
    locker: (q, x, b) => { box3(q, x, b - 14, 12, 14, '#4D7CC0', '#7AA4DA', '#2E5A9A'); for (let j = 0; j < 3; j++) { R(q, x + 2, b - 12 + j * 4, 8, 3, '#2E5A9A'); P(q, x + 8, b - 11 + j * 4, '#FFD27A'); } },
    cart: (q, x, b) => { box3(q, x, b - 9, 12, 6, '#7E8898', '#AAB2BF', '#545C6A'); R(q, x + 10, b - 13, 1, 5, '#545C6A'); R(q, x + 1, b - 3, 2, 3, ink); R(q, x + 8, b - 3, 2, 3, ink); },
    cart2: (q, x, b) => { box3(q, x, b - 9, 12, 6, '#2E5A9A', '#4D7CC0', '#1F3F70'); R(q, x + 1, b - 3, 2, 3, ink); R(q, x + 8, b - 3, 2, 3, ink); box3(q, x + 2, b - 14, 8, 6, '#C9945A', '#E2B47C', '#9B6B3C'); },
    shelf: (q, x, b) => { R(q, x, b - 12, 1, 12, '#596273'); R(q, x + 9, b - 12, 1, 12, '#596273'); for (let j = 0; j < 3; j++) R(q, x, b - 12 + j * 5, 10, 1, '#A8B4C1'); box3(q, x + 1, b - 11, 4, 4, '#C9945A', '#E2B47C', '#9B6B3C'); box3(q, x + 4, b - 6, 5, 5, '#3F8FD0', '#6CB2E6', '#2A6596'); },
    steel_pile: (q, x, b) => { for (let j = 0; j < 3; j++) R(q, x + j, b - 2 - j * 2, 18 - j * 2, 2, j % 2 ? '#7E8898' : '#A8B4C1'); },
    cone: (q, x, b) => { R(q, x, b - 1, 7, 1, ink); R(q, x + 1, b - 3, 5, 2, '#FF9D29'); R(q, x + 2, b - 5, 3, 2, '#F5F5F5'); R(q, x + 2, b - 7, 3, 2, '#FF9D29'); P(q, x + 3, b - 8, '#FF9D29'); },
    site_sign: (q, x, b) => { R(q, x + 5, b - 10, 1, 10, '#596273'); R(q, x, b - 18, 11, 9, ink); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) P(q, x + 1 + i, b - 17 + j, ((i + j) >> 1) % 2 ? '#EFBF35' : '#252934'); },
    tools: (q, x, b) => { box3(q, x, b - 6, 10, 6, '#E94444', '#FF6565', '#A42F2F'); R(q, x + 3, b - 8, 4, 2, '#252934'); },
    cement: (q, x, b) => { for (let k = 0; k < 2; k++) box3(q, x + k * 6, b - 6, 7, 6, '#D8D0BC', '#ECE6D6', '#A69E8A'); },
    generator: (q, x, b) => { box3(q, x, b - 10, 14, 10, '#EFBF35', '#FFE66D', '#B48A1E'); R(q, x + 2, b - 8, 6, 5, '#252934'); P(q, x + 11, b - 7, '#67E52C'); },
    plant_sq: (q, x, b) => { box3(q, x, b - 6, 8, 6, '#8A5A3A', '#A87A52', '#6A4028'); for (let k = 0; k < 9; k++) P(q, x + 1 + (k * 3) % 6, b - 7 - (k % 3), k % 2 ? '#4FA046' : '#3B7A3A'); },
    plant_round: (q, x, b) => { R(q, x + 1, b - 4, 6, 4, '#B86B48'); for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) if (i * i + (j - 3) * (j - 3) <= 9) P(q, x + 4 + i, b - 10 + j, (i + j) % 3 ? '#4FA046' : '#6CC060'); },
    tree_s: (q, x, b) => { R(q, x + 3, b - 6, 2, 6, '#6A4028'); for (let j = 0; j < 9; j++) for (let i = -4; i <= 4; i++) if (i * i + (j - 4) * (j - 4) <= 17) P(q, x + 4 + i, b - 14 + j, (i * j) % 3 ? '#3B7A3A' : '#4FA046'); },
    pot: (q, x, b) => { R(q, x, b - 4, 8, 4, '#C9CCD8'); R(q, x + 1, b - 7, 6, 3, '#4FA046'); P(q, x + 3, b - 8, '#6CC060'); },
    bench: (q, x, b) => { R(q, x, b - 4, 14, 1, '#A87A4A'); R(q, x, b - 6, 14, 1, '#A87A4A'); R(q, x + 1, b - 3, 1, 3, '#3E4552'); R(q, x + 12, b - 3, 1, 3, '#3E4552'); },
    bin: (q, x, b) => { box3(q, x, b - 8, 7, 8, '#3F7A5A', '#5C9C78', '#2A5A40'); },
    clock: (q, x, b) => { q.fillStyle = ink; q.beginPath(); q.arc(x + 4, b - 4, 4.5, 0, 7); q.fill(); q.fillStyle = '#F5F5F5'; q.beginPath(); q.arc(x + 4, b - 4, 3.4, 0, 7); q.fill(); R(q, x + 4, b - 7, 1, 3, ink); R(q, x + 4, b - 4, 2, 1, ink); },
    sign_shop: (q, x, b) => { R(q, x, b - 9, 34, 9, ink); R(q, x + 1, b - 8, 32, 7, '#F7B84C'); },
    roof_info: (q, x, b) => { R(q, x + 5, b - 6, 1, 6, '#596273'); R(q, x, b - 13, 12, 7, ink); R(q, x + 1, b - 12, 10, 5, '#2E7D4F'); R(q, x + 3, b - 10, 6, 1, '#F5F5F5'); },
    warn_sign: (q, x, b, t = 0) => { R(q, x + 4, b - 8, 1, 8, '#596273'); const sw = Math.round(Math.sin(t * 2.2) * .7); for (let j = 0; j < 8; j++) R(q, x + 4 - j / 2 + (j < 4 ? sw : 0), b - 16 + j, j + 1, 1, j === 0 || j === 7 ? ink : '#EFBF35'); R(q, x + 4, b - 13, 1, 3, ink); P(q, x + 4, b - 9, ink); },
    windsock: (q, x, b, t = 0) => { R(q, x, b - 18, 1, 18, '#A8B4C1'); const s = Math.sin(t * 3) * 1.5; for (let i = 0; i < 10; i++) { const y = b - 18 + Math.round(i * .25 + Math.sin(t * 6 + i * .7) * .8 + s * (i / 10)); R(q, x + 1 + i, y, 1, 4 - Math.floor(i / 4), Math.floor(i / 2) % 2 ? '#F5F5F5' : '#FF9D29'); } },
    guide_light: (q, x, b, t = 0) => { R(q, x, b - 2, 4, 2, '#3E4552'); R(q, x + 1, b - 3, 2, 1, t >= 0 ? '#2A6596' : '#36E4FF'); },
    arrow_floor: (q, x, b) => { for (let i = 0; i < 3; i++) { R(q, x + i * 6, b - 1, 4, 1, '#36E4FF'); P(q, x + i * 6 + 4, b - 2, '#36E4FF'); } },
    safe_zone: (q, x, b) => { for (let i = 0; i < 22; i++) P(q, x + i, b - 1, Math.floor(i / 2) % 2 ? '#EFBF35' : '#252934'); },
    start_sign: (q, x, b) => { R(q, x + 6, b - 15, 2, 3, '#596273'); R(q, x + 32, b - 15, 2, 3, '#596273'); R(q, x, b - 13, 40, 13, '#36E4FF'); R(q, x + 1, b - 12, 38, 11, '#15162B'); },   /* 사옥 벽에 단 간판 */
    goal_sign: (q, x, b) => { R(q, x + 6, b - 12, 1, 12, '#596273'); R(q, x - 4, b - 26, 18, 14, '#67E52C'); R(q, x - 3, b - 25, 16, 12, '#15162B'); },
    vent_window: (q, x, b) => { R(q, x, b - 8, 12, 8, ink); R(q, x + 1, b - 7, 10, 6, '#3E4552'); for (let j = 0; j < 3; j++) R(q, x + 1, b - 6 + j * 2, 10, 1, '#7E8898'); },
    h_tile: (q, x, b) => { for (let k = 0; k < 3; k++) { R(q, x + k, b - 3 - k * 3, 14, 3, ink); R(q, x + k + 1, b - 2 - k * 3, 12, 1, k === 2 ? '#EFBF35' : '#596273'); } R(q, x + 6, b - 9, 1, 1, '#F5F5F5'); R(q, x + 9, b - 9, 1, 1, '#F5F5F5'); },
    startpad: () => {}, pad: () => {}
  };
  /* 움직이는 소품: 매 프레임 덧그림 */
  const ANIM = { fan: 1, windsock: 1, guide_light: 1, warn_sign: 1 };   // 통째로 매 프레임 그리는 소품(나머지는 정적 그림 + 게임이 불빛 · 연기만 덧그림)

  /* ---------------- 건물 ---------------- */
  const STY = {
    hq: { base: '#2E3A5C', hi: '#40507A', lo: '#1F2744', win: 'band' }, brick: { base: '#7A3B35', hi: '#94514A', lo: '#5C2A26', win: 'shop' }, tile: { base: '#3F6B5C', hi: '#55867A', lo: '#2C4E42', win: 'shop2' },
    concrete: { base: '#5F6370', hi: '#787C8A', lo: '#474A55', win: 'small' }, apart: { base: '#8A7A68', hi: '#A49482', lo: '#6A5C4E', win: 'balcony' }, office: { base: '#6A6F86', hi: '#82879E', lo: '#50546A', win: 'grid' },
    glass: { base: '#2B4E7A', hi: '#3F6A9C', lo: '#1E3758', win: 'glass' }, tower: { base: '#384466', hi: '#4E5C84', lo: '#262F4A', win: 'fins' }, steel: { base: '#3A3F4C', hi: '#525866', lo: '#272B35', win: 'xbeam' },
    build: { base: '#7A7468', hi: '#958E80', lo: '#5A554C', win: 'site' }, plant: { base: '#4E5A66', hi: '#66737F', lo: '#38424C', win: 'corr' }, concrete2: { base: '#6B5E5A', hi: '#857773', lo: '#4E4441', win: 'small2' },
    office2: { base: '#2F6670', hi: '#43828C', lo: '#214B52', win: 'grid2' }, modern: { base: '#B9BDCB', hi: '#D6D9E3', lo: '#8E92A2', win: 'panel' }, final: { base: '#2C3350', hi: '#3E476A', lo: '#1D2238', win: 'final' }
  };
  function building(q, b, r, wins) {
    const s = STY[b.style], x = b.x, y = b.roof, w = b.w, h = C.GROUND - y;
    R(q, x, y, w, h, s.base); R(q, x, y, 2, h, s.hi); R(q, x + w - 3, y, 3, h, s.lo); R(q, x - 1, y - 1, 1, h + 1, ink); R(q, x + w, y - 1, 1, h + 1, ink);
    /* 그림자 · 오염: 아래로 갈수록 어둡게(디더링) */
    dither(q, x + 2, C.GROUND - 18, w - 5, 18, s.base, s.lo, (i, j) => j / 26);
    const win = (wx, wy, ww, wh, lit) => { R(q, wx, wy, ww, wh, ink); const on = lit != null ? lit : r() < .42, col = on ? PAL.win[Math.floor(r() * 3)] : '#24233E'; R(q, wx + 1, wy + 1, ww - 2, wh - 2, col); if (!on && ww > 3) P(q, wx + 1, wy + 1, '#4B4568'); wins.push({ x: wx + 1, y: wy + 1, w: ww - 2, h: wh - 2, on }); };
    const st = s.win;
    if (st === 'band' || st === 'final') {
      for (let yy = y + 8; yy < C.GROUND - 14; yy += 9) { R(q, x + 2, yy + 6, w - 5, 1, s.lo); for (let xx = x + 5; xx < x + w - 8; xx += 8) win(xx, yy, 6, 5); }
      R(q, x + 2, C.GROUND - 14, w - 5, 14, '#1B2138'); for (let xx = x + 6; xx < x + w - 10; xx += 12) { R(q, xx, C.GROUND - 11, 9, 11, '#36E4FF'); R(q, xx + 1, C.GROUND - 10, 7, 10, '#1E3A5A'); }
    } else if (st === 'shop' || st === 'shop2') {
      if (st === 'shop') for (let yy = y + 4; yy < C.GROUND - 16; yy += 3) for (let xx = x + 2 + ((yy >> 1) % 2) * 3; xx < x + w - 3; xx += 6) R(q, xx, yy, 1, 1, s.lo);
      else for (let yy = y + 4; yy < C.GROUND - 16; yy += 4) R(q, x + 2, yy, w - 5, 1, s.lo);
      for (let yy = y + 6; yy < C.GROUND - 22; yy += 11) for (let xx = x + 6; xx < x + w - 10; xx += 11) win(xx, yy, 7, 6);
      const aw = C.GROUND - 18; for (let i = 0; i < w - 4; i++) R(q, x + 2 + i, aw, 1, 4, Math.floor(i / 4) % 2 ? '#F5F5F5' : (st === 'shop' ? '#E94444' : '#2E8A5A')); R(q, x + 2, aw + 4, w - 4, 1, ink);
      R(q, x + 4, C.GROUND - 13, w - 10, 13, '#3E4552'); for (let j = 0; j < 13; j += 2) R(q, x + 4, C.GROUND - 13 + j, w - 10, 1, '#59616F'); R(q, x + 8, C.GROUND - 10, 10, 8, '#FFD27A');
    } else if (st === 'small' || st === 'small2') {
      for (let yy = y + 6; yy < C.GROUND - 10; yy += 10) for (let xx = x + 5; xx < x + w - 7; xx += 9) win(xx, yy, 4, 5);
      for (let k = 0; k < 5; k++) { const cx = x + 4 + Math.floor(r() * (w - 8)), cy = y + 6 + Math.floor(r() * (h - 20)); P(q, cx, cy, s.lo); P(q, cx + 1, cy + 1, s.lo); P(q, cx + 1, cy + 2, s.lo); }
      R(q, x + w - 6, y + 2, 2, h - 2, '#596273'); /* 배수관 */
    } else if (st === 'balcony') {
      for (let yy = y + 6; yy < C.GROUND - 8; yy += 12) { for (let xx = x + 4; xx < x + w - 8; xx += 10) win(xx, yy, 7, 6); R(q, x + 2, yy + 8, w - 5, 1, '#C7CEDA'); for (let xx = x + 3; xx < x + w - 3; xx += 3) R(q, xx, yy + 8, 1, 3, '#9AA3B2'); if (r() < .6) { const lx = x + 5 + Math.floor(r() * (w - 14)); R(q, lx, yy + 9, 2, 2, '#E94444'); R(q, lx + 3, yy + 9, 2, 2, '#F5F5F5'); } }
    } else if (st === 'grid' || st === 'grid2') {
      for (let yy = y + 5; yy < C.GROUND - 8; yy += 8) { R(q, x + 2, yy + 6, w - 5, 1, s.lo); for (let xx = x + 4; xx < x + w - 6; xx += 6) win(xx, yy, 5, 5); }
    } else if (st === 'glass') {
      dither(q, x + 2, y + 1, w - 5, h - 1, s.base, s.hi, (i, j) => ((i + j * .6) % 22) < 6 ? .55 : .08);
      for (let yy = y + 4; yy < C.GROUND; yy += 7) R(q, x + 2, yy, w - 5, 1, s.lo); for (let xx = x + 6; xx < x + w - 3; xx += 8) R(q, xx, y + 1, 1, h - 1, s.lo);
      for (let k = 0; k < 14; k++) { const wx = x + 7 + 8 * Math.floor(r() * ((w - 10) / 8)), wy = y + 5 + 7 * Math.floor(r() * ((h - 8) / 7)); if (wx + 6 < x + w - 3) { R(q, wx, wy, 6, 5, PAL.win[Math.floor(r() * 3)]); wins.push({ x: wx, y: wy, w: 6, h: 5, on: true }); } }
    } else if (st === 'fins') {
      for (let xx = x + 4; xx < x + w - 4; xx += 6) { R(q, xx, y + 1, 1, h - 1, s.hi); for (let yy = y + 5; yy < C.GROUND - 4; yy += 7) win(xx + 1, yy, 4, 5); }
      R(q, x + 2, y + 1, w - 5, 2, '#36E4FF'); /* 꼭대기 띠 조명 */
    } else if (st === 'xbeam') {
      for (let yy = y + 2; yy < C.GROUND - 4; yy += 14) { R(q, x + 2, yy, w - 5, 1, s.hi); for (let k = 0; k < 13; k++) { const f = k / 13; P(q, x + 3 + f * (w - 7), yy + 1 + k, s.hi); P(q, x + w - 4 - f * (w - 7), yy + 1 + k, s.hi); } }
      for (let yy = y + 5; yy < C.GROUND - 6; yy += 14) for (let xx = x + 6; xx < x + w - 10; xx += 14) win(xx, yy + 3, 6, 4);
    } else if (st === 'site') {
      for (let yy = y; yy < C.GROUND; yy += 12) { R(q, x, yy, w, 3, '#9A9384'); R(q, x, yy, w, 1, '#B8B1A2'); if (yy + 3 < C.GROUND) R(q, x + 2, yy + 3, w - 4, 9, '#2E2A2A'); for (let xx = x + 2; xx < x + w; xx += 14) R(q, xx, yy + 3, 3, 9, '#7A7468'); }
      for (let xx = x - 3; xx < x + w + 3; xx += 8) R(q, xx, y - 6, 1, C.GROUND - y + 6, '#FF9D29'); for (let yy = y - 6; yy < C.GROUND; yy += 8) R(q, x - 3, yy, w + 6, 1, '#FF9D29');
      dither(q, x + w - 18, y + 4, 16, h - 10, '#2E6E3A', '#46904F', .3);
    } else if (st === 'corr') {
      for (let xx = x + 2; xx < x + w - 3; xx += 2) R(q, xx, y + 1, 1, h - 1, s.lo);
      for (let k = 0; k < 4; k++) { const lx = x + 12 + k * 30; R(q, lx, y + 10, 14, 10, ink); for (let j = 0; j < 4; j++) R(q, lx + 1, y + 11 + j * 2, 12, 1, '#7E8898'); }
      for (let xx = x + 8; xx < x + w - 10; xx += 22) win(xx, y + 30, 10, 6); R(q, x + 30, C.GROUND - 20, 26, 20, '#3E4552'); for (let j = 0; j < 20; j += 2) R(q, x + 30, C.GROUND - 20 + j, 26, 1, '#59616F');
    } else if (st === 'panel') {
      for (let yy = y + 4; yy < C.GROUND; yy += 10) R(q, x + 2, yy, w - 5, 1, s.lo); for (let xx = x + 12; xx < x + w; xx += 20) R(q, xx, y + 1, 1, h - 1, s.lo);
      R(q, x + 2, y + 6, w - 5, 2, '#36E4FF'); for (let yy = y + 14; yy < C.GROUND - 8; yy += 10) for (let xx = x + 6; xx < x + w - 10; xx += 10) win(xx, yy, 7, 5);
    }
    /* 옥상 턱(파라펫) · 방수층 · 안전띠 */
    R(q, x - 1, y - 3, w + 2, 3, s.hi); R(q, x - 1, y - 4, w + 2, 1, ink); R(q, x - 1, y - 3, w + 2, 1, '#E7EAF1'); R(q, x, y, w, 1, s.lo);
    if (b.style === 'final' || b.style === 'modern' || b.style === 'hq') for (let i = 0; i < w; i++) P(q, x + i, y - 2, Math.floor(i / 3) % 2 ? '#EFBF35' : '#252934');
  }
  function street(q) {
    R(q, 0, C.GROUND, C.W, 4, '#2A2838'); R(q, 0, C.GROUND, C.W, 1, '#4B4568'); for (let x = 6; x < C.W; x += 18) R(q, x, C.GROUND + 2, 8, 1, '#F7B84C');
  }
  function crane(q) {
    const K = L.CRANE, col = '#4B4568', hi = '#66618A';
    /* 기둥(격자) · 운전실 · 붐 · 카운터 지브 — 뒤쪽 면이라 한 톤 어둡게 */
    for (let yy = K.top + 6; yy < C.GROUND; yy += 6) { R(q, K.mast, yy, 8, 1, col); for (let k = 0; k < 6; k++) { P(q, K.mast + k * 8 / 6, yy + k, hi); P(q, K.mast + 7 - k * 8 / 6, yy + k, col); } }
    R(q, K.mast, K.top + 6, 1, C.GROUND - K.top - 6, hi); R(q, K.mast + 7, K.top + 6, 1, C.GROUND - K.top - 6, col);
    R(q, K.mast - 3, K.top + 6, 14, 8, '#3A3F4C'); R(q, K.mast - 2, K.top + 7, 6, 4, '#36E4FF'); R(q, K.mast + 5, K.top + 8, 5, 5, '#EFBF35');
    R(q, K.mast + 2, K.top - 10, 3, 16, col); for (let i = 0; i < 40; i++) { P(q, K.mast + 3 + i, K.top - 10 + i / 4, hi); P(q, K.mast + 2 - i * .8, K.top - 10 + i / 4, hi); }
    R(q, K.boom0, K.top, K.boom1 - K.boom0, 1, hi); R(q, K.boom0, K.top + 5, K.boom1 - K.boom0, 1, col);
    for (let xx = K.boom0; xx < K.boom1; xx += 6) for (let k = 0; k < 5; k++) P(q, xx + k * 1.2, K.top + k, k % 2 ? col : hi);
    R(q, K.boom0 + 2, K.top + 6, 18, 9, '#5F527A'); R(q, K.boom0 + 3, K.top + 7, 16, 1, hi); /* 평형추 */
  }
  /* 맵 위 정적인 그림 한 장(1440×180) + 창문 목록 */
  function world() {
    const [c, q] = mk(C.W, VH), r = rng(2026), wins = [];
    street(q);
    crane(q);
    for (const b of L.B) building(q, b, r, wins);
    /* 연결 다리 */
    R(q, 1060, 98, 40, 4, '#596273'); R(q, 1060, 98, 40, 1, '#A8B4C1'); R(q, 1060, 102, 40, 1, ink); for (let i = 0; i < 40; i += 4) { R(q, 1060 + i, 92, 1, 6, '#A8B4C1'); for (let k = 0; k < 4; k++) P(q, 1060 + i + k, 102 + k, '#596273'); } R(q, 1060, 92, 40, 1, '#A8B4C1');
    /* 출발 받침 */
    const S = L.STARTPAD; R(q, S.x, S.y, S.w, 4, ink); R(q, S.x + 1, S.y + 1, S.w - 2, 2, '#596273'); R(q, S.x + 1, S.y, S.w - 2, 1, '#A8B4C1'); for (let i = 2; i < S.w - 2; i += 6) R(q, S.x + i, S.y + 1, 3, 1, '#36E4FF');
    /* 착륙장 받침(앞면) */
    const PD = L.PAD, px = PD.x - PD.w / 2; R(q, px - 2, PD.y, PD.w + 4, 4, '#596273'); R(q, px - 2, PD.y, PD.w + 4, 1, '#A8B4C1'); for (let i = 0; i < PD.w + 4; i++) P(q, px - 2 + i, PD.y + 2, Math.floor(i / 3) % 2 ? '#EFBF35' : '#252934'); R(q, px - 2, PD.y + 4, PD.w + 4, 1, ink);
    for (const p of L.PROPS) if (PROPS[p.k] && !ANIM[p.k]) PROPS[p.k](q, p.x, p.base, 0);
    /* 간판 글자(진짜 글자) */
    signs(q);
    return { c, wins };
  }
  function signs(q) {
    const hq = L.B[0];
    R(q, hq.x + 26, hq.roof + 30, 70, 16, ink); R(q, hq.x + 27, hq.roof + 31, 68, 14, '#15162B');
    /* 지력상사 로고(빌딩 세 개) + 글자 */
    R(q, hq.x + 31, hq.roof + 37, 3, 6, '#FFD27A'); R(q, hq.x + 35, hq.roof + 34, 3, 9, '#FFD27A'); R(q, hq.x + 39, hq.roof + 38, 3, 5, '#FFD27A'); R(q, hq.x + 30, hq.roof + 43, 13, 1, '#F7B84C');
    pixText(q, '지력상사', hq.x + 46, hq.roof + 33, 11, '#9BF8FF', 'left', 'rgba(0,200,255,.35)');
    const f = L.B[L.B.length - 1]; R(q, f.x + 40, f.roof + 16, 60, 13, ink); R(q, f.x + 41, f.roof + 17, 58, 11, '#1B2138');
  }
  /* 2배 화면에 진짜 글자로 덧쓰는 작은 간판: [글자, 가운데 x, 가운데 y(맵 좌표), 크기(화면 px), 색] */
  function labels() {
    const out = [], ss = L.PROPS.find(p => p.k === 'start_sign'), gs = L.PROPS.find(p => p.k === 'goal_sign'), sh = L.PROPS.find(p => p.k === 'sign_shop'), f = L.B[L.B.length - 1];
    if (ss) out.push(['START →', ss.x + 20, ss.base - 6.5, 10, '#9BF8FF']);
    if (gs) out.push(['GOAL', gs.x + 5, gs.base - 19, 9, '#9EF657']);
    if (sh) out.push(['24시 마트', sh.x + 17, sh.base - 4.5, 10, '#252934']);
    out.push(['택배 수령', f.x + 70, f.roof + 22.5, 12, '#FFE66D']);
    return out;
  }
  /* 앞쪽 전경(1.12배로 움직임): 아래쪽에만 어두운 난간 · 전선 · 나무 윗부분 */
  function foreground() {
    const w = Math.ceil(VW + (C.W - VW) * 1.12) + 8, [c, q] = mk(w, VH), r = rng(9);
    for (let x = 30; x < w; x += 150 + Math.floor(r() * 80)) {
      const k = r();
      if (k < .35) { for (let j = 0; j < 10; j++) for (let i = -9; i <= 9; i++) if (i * i + (j - 9) * (j - 9) * 1.6 <= 81) P(q, x + i, VH - 10 + j, j < 3 ? '#1C2A2A' : '#101818'); }
      else if (k < .7) { R(q, x, VH - 9, 46, 1, '#0E0E1C'); for (let i = 0; i < 46; i += 6) R(q, x + i, VH - 9, 1, 9, '#0E0E1C'); }
      else { R(q, x, VH - 34, 2, 34, '#0E0E1C'); for (let i = 0; i < 60; i++) P(q, x + 2 + i, VH - 33 + Math.round(Math.sin(i / 59 * Math.PI) * 5), '#0E0E1C'); }
    }
    return c;
  }

  /* ---------------- 드론(플레이어) ---------------- */
  /* st: { t, thr, tilt(-1~1), led('normal'|'happy'|'tense'|'danger'|'off'|'win'|'hurt'), lamp, swing(라디안), spin(추락 회전), noCargo } */
  function drone(q, x, y, st) {
    x = Math.round(x); y = Math.round(y);
    const t = st.t || 0, f = Math.floor(t * 30) % 3, tl = Math.round((st.tilt || 0) * 1.4);
    /* 화물(진자) */
    if (!st.noCargo) {
      const sw = st.swing || 0, cx = x + Math.round(Math.sin(sw) * 10), cy = y + 14;
      for (let k = 0; k <= 4; k++) { P(q, x - 3 + (cx - x) * k / 4 - k * .3, y + 10 + k, ink); P(q, x + 3 + (cx - x) * k / 4 + k * .3, y + 10 + k, ink); }
      box3(q, cx - 6, cy, 12, 10, '#C9945A', '#E2B47C', '#9B6B3C'); R(q, cx - 1, cy + 1, 2, 8, '#E8D7A8'); R(q, cx + 2, cy + 6, 3, 2, '#2E5A9A');
    }
    /* 팔 · 모터 · 프로펠러 */
    const arm = (sx) => { const ay = y + 3 + (sx < 0 ? -tl : tl); R(q, x + sx * 4 - (sx < 0 ? 9 : 0), ay, 10, 3, ink); R(q, x + sx * 4 - (sx < 0 ? 8 : -1), ay + 1, 8, 1, '#C8452F'); P(q, x + sx * 4 - (sx < 0 ? 8 : -1), ay + 1, '#F07A3A');
      const mx = x + sx * 13; R(q, mx - 2, ay - 2, 5, 5, ink); R(q, mx - 1, ay - 1, 3, 3, '#596273'); P(q, mx - 1, ay - 1, '#A8B4C1');
      const pw = [10, 6, 2][f], pc = st.off ? '#596273' : f === 0 ? 'rgba(231,234,241,.85)' : 'rgba(168,180,193,.7)'; R(q, mx - pw / 2, ay - 3, pw, 1, pc); if (f === 2 && !st.off) R(q, mx - 4, ay - 3, 8, 1, 'rgba(168,180,193,.35)');
      if (st.thr) { const n = 2 + (Math.floor(t * 40) % 2); for (let k = 0; k < n; k++) P(q, mx, ay + 3 + k, PAL.jet[Math.min(2, k)]); P(q, mx - 1, ay + 3, PAL.jet[1]); P(q, mx + 1, ay + 3, PAL.jet[1]); } };
    arm(-1); arm(1);
    /* 몸체 */
    R(q, x - 7, y + 1, 15, 9, ink); R(q, x - 6, y, 13, 1, ink); R(q, x - 6, y + 1, 13, 8, '#A8B4C1'); R(q, x - 6, y + 1, 13, 1, '#E7EAF1'); R(q, x - 6, y + 7, 13, 2, '#596273'); R(q, x + 5, y + 2, 1, 5, '#7E8898');
    /* LED 화면(표정) */
    const led = st.led || 'normal', scr = led === 'off' ? '#141824' : '#0B2233';
    R(q, x - 5, y + 2, 11, 5, scr);
    const ec = led === 'danger' || led === 'tense' ? '#FF9D29' : led === 'win' ? '#67E52C' : led === 'hurt' ? '#FF6565' : PAL.jet[1];
    if (led !== 'off') {
      if (led === 'happy' || led === 'win') { P(q, x - 3, y + 4, ec); P(q, x - 2, y + 3, ec); P(q, x - 1, y + 4, ec); P(q, x + 1, y + 4, ec); P(q, x + 2, y + 3, ec); P(q, x + 3, y + 4, ec); if (led === 'win') { P(q, x - 1, y + 6, ec); P(q, x, y + 6, ec); P(q, x + 1, y + 6, ec); } }
      else if (led === 'tense' || led === 'danger') { P(q, x - 3, y + 3, ec); P(q, x - 2, y + 4, ec); P(q, x - 3, y + 5, ec); P(q, x + 3, y + 3, ec); P(q, x + 2, y + 4, ec); P(q, x + 3, y + 5, ec); }
      else if (led === 'hurt') { P(q, x - 3, y + 3, ec); P(q, x - 1, y + 5, ec); P(q, x - 1, y + 3, ec); P(q, x - 3, y + 5, ec); P(q, x + 1, y + 3, ec); P(q, x + 3, y + 5, ec); P(q, x + 3, y + 3, ec); P(q, x + 1, y + 5, ec); }
      else { const blink = (t % 3.1) < .12; R(q, x - 3, y + (blink ? 4 : 3), 2, blink ? 1 : 2, ec); R(q, x + 2, y + (blink ? 4 : 3), 2, blink ? 1 : 2, ec); }
    }
    /* 상태등 */
    P(q, x, y - 1, st.lamp || '#67E52C');
  }
  function patrol(q, x, y, t, dir) {
    x = Math.round(x); y = Math.round(y); const f = Math.floor(t * 28) % 2;
    R(q, x - 10, y - 1, 20, 3, ink); R(q, x - 9, y, 18, 1, '#3E4552');
    for (const sx of [-1, 1]) { const mx = x + sx * 9; R(q, mx - 1, y - 3, 3, 3, ink); R(q, mx - (f ? 4 : 2), y - 4, f ? 8 : 4, 1, 'rgba(168,180,193,.6)'); }
    R(q, x - 5, y - 3, 10, 7, ink); R(q, x - 4, y - 2, 8, 5, '#3A3F4C'); R(q, x - 4, y - 2, 8, 1, '#596273');
    const on = Math.floor(t * 3) % 2 === 0; P(q, x + (dir < 0 ? -3 : 2), y, on ? '#FF6565' : '#A42F2F'); P(q, x - 10, y + 2, on ? '#E94444' : '#5A1E1E'); P(q, x + 9, y + 2, on ? '#5A1E1E' : '#E94444');
    R(q, x - 2, y + 4, 4, 1, '#252934');
  }
  /* 크레인의 움직이는 부분: 트롤리 · 와이어 · 갈고리 · 화물 */
  function craneLive(q, k, t) {
    const tx = Math.round(k.tx), hy = k.hy;
    R(q, tx - 4, hy - 2, 9, 3, ink); R(q, tx - 3, hy - 2, 7, 2, '#EFBF35');
    const ex = k.hook.x, ey = k.hook.y, n = Math.max(1, Math.round(ey - hy));
    for (let i = 0; i <= n; i++) P(q, tx + (ex - tx) * i / n, hy + i * (ey - hy) / n, '#1A1A28');
    R(q, ex - 2, ey, 5, 2, '#EFBF35'); P(q, ex, ey + 2, '#EFBF35'); P(q, ex + 1, ey + 3, '#EFBF35');
    const c = k.cargo; box3(q, c.x, c.y, c.w, c.h, '#D9822B', '#F0A048', '#A35E1A'); for (let i = 2; i < c.w - 2; i += 4) R(q, c.x + i, c.y + 2, 2, c.h - 4, '#B66A22'); R(q, c.x + 1, c.y + c.h - 3, c.w - 2, 1, '#252934');
    if (Math.floor(t * 2.5) % 2) { P(q, c.x + c.w / 2, c.y - 1, '#FF6565'); }
  }
  /* 착륙장 윗면(뒤로 누운 면) — 상태 색 */
  function padTop(q, t, mode) {
    const PD = L.PAD, px = PD.x - PD.w / 2, y = PD.y - 7;
    R(q, px, y, PD.w, 7, '#262B3B'); R(q, px, y, PD.w, 1, '#3A4058');
    q.fillStyle = mode === 'ok' || mode === 'win' ? '#67E52C' : mode === 'bad' ? '#E94444' : '#EFBF35';
    for (let i = 0; i < PD.w - 8; i++) { const u = (i - (PD.w - 8) / 2) / ((PD.w - 8) / 2), hgt = Math.sqrt(Math.max(0, 1 - u * u)) * 2.6; q.fillRect(px + 4 + i, Math.round(y + 3.5 - hgt), 1, 1); q.fillRect(px + 4 + i, Math.round(y + 3.5 + hgt), 1, 1); }
    /* 흰 H */
    R(q, PD.x - 6, y + 1, 2, 5, '#F5F5F5'); R(q, PD.x + 4, y + 1, 2, 5, '#F5F5F5'); R(q, PD.x - 4, y + 3, 8, 1, '#F5F5F5');
    /* 네 모서리 등 */
    const blink = mode === 'bad' ? Math.floor(t * 8) % 2 : mode === 'idle' ? Math.floor(t * 1.5) % 2 : 1, lc = mode === 'ok' || mode === 'win' ? '#9EF657' : mode === 'bad' ? '#FF6565' : '#FFE66D';
    for (const [lx, ly] of [[px, y], [px + PD.w - 2, y], [px - 2, PD.y], [px + PD.w, PD.y]]) R(q, lx, ly - 1, 2, 2, blink ? lc : '#3A3F4C');
  }
  return { PAL, VW, VH, mk, R, P, dither, pixText, labels, sky, starsLayer, cloudsLayer, cityLayer, world, foreground, drone, patrol, craneLive, padTop, PROPS, ANIM, STY, rng };
})();
