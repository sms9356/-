/* 지부장님, 먼저 퇴근하겠습니다! v7.5 — 그림(배경 5 · 아이콘 · 도장 · 비상구 · 고양이). 모두 코드로 그림(외부 이미지 없음, 지부장 얼굴은 BOSS_FACE 그대로) */
const FN_ART = (() => {
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',')})`; };
  /* 배경 5종: 하늘 띠 · 건물 색 · 불빛 비율 · 소품 */
  const TH = {
    sunset:   { name: '저녁 노을 지부장실', sky: ['#2a2350', '#4b3a7e', '#9a5a92', '#e3876f', '#f6b36a'], far: '#3a2f62', near: '#241d45', lit: .5, litC: ['#ffd36a', '#ffb54a', '#ffe9a8'], wall: '#2b2450', wallHi: '#3a3166', frame: '#1c1838', sun: [330, 150, 18, '#ffd88a'] },
    night:    { name: '야근 중', sky: ['#070b22', '#0e1534', '#18204a', '#232c5e', '#2c3670'], far: '#161c3e', near: '#0d1230', lit: .32, litC: ['#ffd36a', '#9fd4ff', '#ffe9a8'], wall: '#1b1a36', wallHi: '#26244a', frame: '#100f24', moon: [352, 34, 13] },
    rain:     { name: '비 오는 퇴근 시간', sky: ['#2c3446', '#3a4458', '#4a556c', '#5a6680', '#6a7690'], far: '#323a50', near: '#232a3c', lit: .42, litC: ['#ffd36a', '#c9e4ff', '#ffe9a8'], wall: '#262a40', wallHi: '#323752', frame: '#171a2a', rain: 1 },
    friday:   { name: '금요일 오후', sky: ['#5d77c4', '#7f98d6', '#b9b7d8', '#f2c48e', '#f8dca6'], far: '#6a74a6', near: '#4b5384', lit: .12, litC: ['#fff2c0', '#ffe9a8', '#fff'], wall: '#3b3866', wallHi: '#4c4880', frame: '#262446', sun: [90, 120, 16, '#fff0b8'] },
    monthend: { name: '월말 마감', sky: ['#241e44', '#3d3068', '#7a4f86', '#c56f74', '#e8966a'], far: '#33295a', near: '#211b40', lit: .62, litC: ['#ffd36a', '#ffb54a', '#fff'], wall: '#2a2348', wallHi: '#382f5e', frame: '#191532', sun: [380, 152, 15, '#ffc07a'] } };
  const BGS = Object.keys(TH);

  /* 픽셀 배경(426×274)을 2배로 — 고정 시드라 매번 같은 그림 */
  const cache = {};
  function bg(id) {
    if (cache[id]) return cache[id];
    const T = TH[id] || TH.sunset, W = 426, H = 274, c = cv(W, H), g = c.getContext('2d'), r = FN_DATA.rng(id.length * 977 + id.charCodeAt(0) * 31);
    /* 하늘 */
    for (let y = 0; y < 200; y++) { const t = y / 200, k = Math.min(3, Math.floor(t * 4)), u = t * 4 - k; R(g, 0, y, W, 1, mix(T.sky[k], T.sky[k + 1], u)); }
    if (id === 'night' || id === 'rain' || id === 'monthend') for (let i = 0; i < 60; i++) R(g, r() * W, r() * 110, 1, 1, id === 'night' ? (r() < .3 ? '#fff' : '#9aa6d8') : 'rgba(255,255,255,.35)');
    if (T.sun) { const [x, y, s, col] = T.sun; for (let k = 3; k >= 0; k--) { g.globalAlpha = k ? .12 : 1; g.fillStyle = k ? col : col; g.beginPath(); g.arc(x, y, s + k * 9, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (T.moon) { const [x, y, s] = T.moon; g.fillStyle = 'rgba(255,240,200,.12)'; g.beginPath(); g.arc(x, y, s + 10, 0, 7); g.fill(); g.fillStyle = '#fff4cf'; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); g.fillStyle = '#e8d9a8'; R(g, x - 5, y - 3, 3, 3, '#e8d9a8'); R(g, x + 3, y + 4, 4, 2, '#e8d9a8'); }
    if (id === 'rain' || id === 'friday') for (let i = 0; i < 7; i++) { const x = r() * W, y = 14 + r() * 60, w = 40 + r() * 60; g.fillStyle = id === 'rain' ? 'rgba(30,36,52,.55)' : 'rgba(255,255,255,.45)'; for (let k = 0; k < 4; k++) R(g, x + k * w / 5, y - k % 2 * 3, w * .5, 6 + k % 2 * 3, g.fillStyle); }
    /* 먼 건물 · 가까운 건물(불 켜진 창) */
    const city = (base, col, hMin, hMax, lit, win) => { let x = -4; while (x < W) { const w = 18 + Math.floor(r() * 30), h = hMin + Math.floor(r() * (hMax - hMin)); R(g, x, base - h, w, h, col);
      if (r() < .3) R(g, x + w / 2 - 1, base - h - 8, 2, 8, col);
      if (win) for (let yy = base - h + 5; yy < base - 4; yy += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (r() < lit) R(g, xx, yy, 2, 3, T.litC[Math.floor(r() * 3)]); else if (r() < .3) R(g, xx, yy, 2, 3, 'rgba(255,255,255,.06)');
      x += w + Math.floor(r() * 4); } };
    city(200, T.far, 50, 110, T.lit * .5, true); city(200, T.near, 25, 80, T.lit, true);
    /* 지력상사 본사(왼쪽 앞 건물 + 간판 틀 — 글씨는 2배 그림에서) */
    R(g, 14, 70, 72, 130, T.near); R(g, 14, 70, 72, 2, T.wallHi);
    for (let yy = 98; yy < 196; yy += 8) for (let xx = 20; xx < 82; xx += 8) R(g, xx, yy, 4, 5, r() < T.lit + .15 ? T.litC[0] : 'rgba(255,255,255,.07)');
    R(g, 22, 76, 56, 16, '#6b4a1e'); R(g, 23, 77, 54, 14, '#2a1d12'); R(g, 22, 76, 56, 1, '#e7b64c'); R(g, 22, 91, 56, 1, '#e7b64c');
    if (T.rain) { g.strokeStyle = 'rgba(200,220,255,.28)'; g.lineWidth = 1; for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * 200; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y + 7); g.stroke(); }
      for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * 190; R(g, x, y, 2, 2, 'rgba(220,235,255,.5)'); R(g, x, y + 2, 1, 3 + r() * 4, 'rgba(220,235,255,.3)'); } }
    /* 창틀 · 벽 · 책상 */
    for (let x = 0; x <= W; x += 106) R(g, x - 3, 0, 6, 200, T.frame); R(g, 0, 0, W, 4, T.frame); R(g, 0, 196, W, 6, T.frame); R(g, 0, 101, W, 3, T.frame);
    for (let x = 0; x <= W; x += 106) R(g, x - 3, 0, 1, 200, T.wallHi);
    R(g, 0, 202, W, 72, T.wall); R(g, 0, 202, W, 2, T.wallHi);
    for (let x = 0; x < W; x += 34) R(g, x, 210, 1, 64, 'rgba(0,0,0,.18)');
    R(g, 0, 248, W, 26, '#5a3a24'); R(g, 0, 248, W, 3, '#a8743f'); R(g, 0, 251, W, 1, '#7a4f2e'); R(g, 0, 262, W, 12, '#4a2f1c');
    /* 왼쪽 선반 + 화분 */
    R(g, 0, 186, 54, 6, '#6e4a2c'); R(g, 0, 186, 54, 1, '#b4844f');
    const plant = (px, py, s) => { R(g, px + 4 * s, py + 14 * s, 14 * s, 12 * s, '#e9e1d2'); R(g, px + 4 * s, py + 14 * s, 14 * s, 2 * s, '#fff'); R(g, px + 5 * s, py + 24 * s, 12 * s, 2 * s, '#b9ae9a');
      const L = [[-6, 2, 9, 4], [10, 0, 10, 4], [-2, -6, 8, 4], [6, -8, 8, 4], [0, 6, 7, 3], [12, 6, 8, 3], [2, -2, 6, 3]];
      for (const [lx, ly, lw, lh] of L) { R(g, px + 6 * s + lx * s, py + 6 * s + ly * s, lw * s, lh * s, '#2f8a4a'); R(g, px + 6 * s + lx * s, py + 6 * s + ly * s, lw * s, s, '#5cc070'); }
      R(g, px + 10 * s, py + 6 * s, s, 9 * s, '#236b38'); };
    plant(6, 152, 1.3);
    /* 오른쪽: 스탠드 · 머그 · 서류철 */
    R(g, 394, 0, 3, 26, '#2a2440'); R(g, 372, 24, 26, 3, '#2a2440'); g.fillStyle = '#3a3358'; g.beginPath(); g.moveTo(360, 26); g.lineTo(384, 26); g.lineTo(378, 36); g.lineTo(366, 36); g.fill(); R(g, 366, 36, 12, 2, '#ffe7a0');
    g.fillStyle = 'rgba(255,226,150,.16)'; g.beginPath(); g.moveTo(366, 38); g.lineTo(378, 38); g.lineTo(404, 120); g.lineTo(340, 120); g.fill();
    R(g, 330, 186, 96, 6, '#6e4a2c'); R(g, 330, 186, 96, 1, '#b4844f');
    const binder = (x, col) => { R(g, x, 150, 9, 36, col); R(g, x, 150, 9, 2, 'rgba(255,255,255,.3)'); R(g, x + 3, 170, 3, 6, '#f4ecd8'); };
    ['#e7b64c', '#3b6fb0', '#c24b3a', '#2f8a4a'].forEach((col, i) => binder(392 + i * 9, col));
    R(g, 352, 176, 14, 10, '#f4ecd8'); R(g, 366, 178, 4, 5, '#f4ecd8'); R(g, 352, 176, 14, 2, '#fff'); R(g, 356, 180, 2, 1, '#2a1d14'); R(g, 361, 180, 2, 1, '#2a1d14'); R(g, 357, 183, 5, 1, '#c76b6b');
    for (let k = 0; k < 4; k++) R(g, 340 + k * 2, 172 + k * 3, 30 - k * 4, 3, k % 2 ? '#e8e0cc' : '#fffaf0');
    /* 배경별 소품 */
    if (id === 'monthend') { for (let k = 0; k < 6; k++) R(g, 300 - k, 150 + k * 6, 26, 6, k % 2 ? '#e8e0cc' : '#fffaf0'); R(g, 300, 150, 26, 1, '#c24b3a'); }
    if (id === 'night') { g.fillStyle = 'rgba(120,170,255,.08)'; g.fillRect(0, 202, W, 72); }
    /* 고양이 자리(방석) */
    R(g, 8, 258, 48, 8, '#9a4a6a'); R(g, 8, 258, 48, 2, '#c46a8c'); R(g, 6, 264, 52, 3, '#7a3a54');
    /* 2배 확대 + 글씨 */
    const big = cv(852, 548), q = big.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0, 852, 548);
    q.font = "bold 18px 'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffd36a'; q.shadowColor = '#ff9a3a'; q.shadowBlur = 8; q.fillText('지력상사', 100, 168); q.shadowBlur = 0;
    if (id === 'friday' || id === 'monthend') { /* 벽 달력 / 일정표(창틀 위에 걸림) */
      const x = id === 'friday' ? 560 : 548, y = 232; q.fillStyle = '#fffaf0'; q.fillRect(x, y, 96, 84); q.fillStyle = id === 'friday' ? '#3b6fb0' : '#c24b3a'; q.fillRect(x, y, 96, 18);
      q.fillStyle = '#fff'; q.font = "bold 11px 'Galmuri11','Malgun Gothic',sans-serif"; q.fillText(id === 'friday' ? '12월 · 주말!' : '월말 마감', x + 48, y + 10);
      q.font = "9px 'Galmuri11','Malgun Gothic',sans-serif"; const days = ['월', '화', '수', '목', '금', '토', '일'];
      days.forEach((d, i) => { q.fillStyle = i >= 5 ? '#c24b3a' : '#2a1d14'; q.fillText(d, x + 8 + i * 13.3, y + 27); });
      for (let wk = 0; wk < 4; wk++) for (let i = 0; i < 7; i++) { const cx = x + 8 + i * 13.3, cy = y + 40 + wk * 12; q.fillStyle = i >= 5 ? '#c24b3a' : '#5a4a3a'; q.fillText(String(wk * 7 + i + 1), cx, cy); }
      q.strokeStyle = '#e23b3b'; q.lineWidth = 2; if (id === 'friday') { q.beginPath(); q.arc(x + 8 + 5 * 13.3, y + 64, 6, 0, 7); q.stroke(); q.beginPath(); q.arc(x + 8 + 6 * 13.3, y + 64, 6, 0, 7); q.stroke(); }
      else { q.beginPath(); q.moveTo(x + 4, y + 76); q.lineTo(x + 92, y + 76); q.stroke(); q.fillStyle = '#e23b3b'; q.fillText('마감!!', x + 70, y + 76 - 6); } }
    return cache[id] = big;
  }

  /* 16×16 아이콘 — 글자 뜻으로 고름(정답·함정 같은 규칙이라 아이콘으로 정답을 알 수 없음) */
  const PAL = { k: '#2a1d14', w: '#fffaf0', y: '#f2b93a', Y: '#ffe08a', r: '#d94a3a', g: '#3a9a5a', G: '#7fd08f', b: '#3b6fb0', B: '#9fc4f0', n: '#8a5a30', N: '#c99a5e', p: '#8a5ab0', s: '#c9c3b5', o: '#e8873a', c: '#f4d3b0' };
  const ICON_SRC = {
    cal:    ['kkkkkkkkkkkkkk', 'krrrrrrrrrrrrk', 'krkrrrrrrrrkrk', 'kwwwwwwwwwwwwk', 'kwkwkwkwkwkwwk', 'kwwwwwwwwwwwwk', 'kwkwkwkwkwrwrk', 'kwwwwwwwwwwwwk', 'kwkwkwkwkwrwrk', 'kwwwwwwwwwwwwk', 'kkkkkkkkkkkkkk'],
    clock:  ['....kkkkk....', '..kkwwwwwkk..', '.kwwwwkwwwwk.', '.kwwwwkwwwwk.', 'kwwwwwkwwwwwk', 'kwwwwwkwwwwwk', 'kwwwwwkkkkwwk', 'kwwwwwwwwwwwk', '.kwwwwwwwwwk.', '.kwwwwwwwwwk.', '..kkwwwwwkk..', '....kkkkk....'],
    door:   ['kkkkkkkkkk', 'kNNNNNNNNk', 'kNnnnnnnNk', 'kNnNNNNnNk', 'kNnNNNNnNk', 'kNnnnnnnNk', 'kNNNNNNyNk', 'kNnnnnnnNk', 'kNnNNNNnNk', 'kNnNNNNnNk', 'kNnnnnnnNk', 'kNNNNNNNNk', 'kkkkkkkkkk'],
    bag:    ['....kkkkk....', '....k...k....', 'kkkkkkkkkkkkk', 'knNNNNNNNNNnk', 'knNNNNNNNNNnk', 'kkkkkkykkkkkk', 'knNNNNyNNNNnk', 'knNNNNNNNNNnk', 'knNNNNNNNNNnk', 'kkkkkkkkkkkkk'],
    doc:    ['kkkkkkkkk...', 'kwwwwwwwkk..', 'kwkkkkkwwkk.', 'kwwwwwwwwwk.', 'kwkkkkkkkwk.', 'kwwwwwwwwwk.', 'kwkkkkkkkwk.', 'kwwwwwwwwwk.', 'kwkkkkkwwwk.', 'kwwwwwwwwwk.', 'kkkkkkkkkkk.'],
    check:  ['...........gg', '..........ggk', '.........ggk.', 'gg......ggk..', 'kgg....ggk...', '.kgg..ggk....', '..kggggk.....', '...kggk......', '....kk.......'],
    mail:   ['kkkkkkkkkkkkk', 'kwkwwwwwwwkwk', 'kwwkwwwwwkwwk', 'kwwwkwwwkwwwk', 'kwwwwkkkwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kkkkkkkkkkkkk'],
    cup:    ['..w..w...', '...w..w..', 'kkkkkkkk.', 'kwwwwwwkkk', 'kwwnnwwk.k', 'kwnnnnwk.k', 'kwwnnwwkkk', 'kwwwwwwk..', '.kkkkkk...'],
    moon:   ['....kkkk..', '..kkYYk...', '.kYYYk....', 'kYYYk.....', 'kYYYk.....', 'kYYYk.....', 'kYYYYk....', '.kYYYYkkk.', '..kkYYYYYk', '....kkkkk.'],
    beer:   ['.wwwwww...', 'kwwwwwwk..', 'kyyyyyykkk', 'kyYyyyyk.k', 'kyYyyyyk.k', 'kyYyyyyk.k', 'kyyyyyykkk', 'kyyyyyyk..', 'kkkkkkkk..'],
    star:   ['.....k.....', '....kyk....', '....kyk....', 'kkkkyyykkkk', '.kyyYyyyyk.', '..kyyyyyk..', '..kyyyyyk..', '.kyyk.kyyk.', '.kkk...kkk.'],
    chat:   ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwkwkwkwkwk', 'kwwwwwwwwwk', '.kkkwkkkkk.', '...kk......'],
    person: ['...kkkk...', '..kccccw..', '..kcckck..', '..kcccck..', '...kkkk...', '.kbbbbbbk.', 'kbbbwwbbbk', 'kbbbwwbbbk', 'kkkkkkkkkk'],
    people: ['.kkk...kkk.', 'kccck.kccck', 'kccck.kccck', '.kkk...kkk.', 'kbbbk.kpppk', 'kbbbbkppppk', 'kkkkkkkkkkk'],
    hand:   ['....kk....', '...kck....', '...kck....', '.kkkcckkk.', 'kcccccccck', 'kcccccccck', 'kcccccccck', '.kcccccck.', '..kkkkkk..'],
    heart:  ['.kk...kk.', 'krrk.krrk', 'krrrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'],
    plane:  ['....kk.....', '....kBk....', 'kk..kBBk...', 'kBkkkBBBkkk', 'kBBBBBBBBBk', 'kBkkkBBBkkk', 'kk..kBBk...', '....kBk....', '....kk.....'],
    sun:    ['....y....', '.y..y..y.', '..kkkkk..', 'y.kYYYk.y', '.ykYYYky.', 'y.kYYYk.y', '..kkkkk..', '.y..y..y.', '....y....'],
    folder: ['kkkk.......', 'kyyyk......', 'kkkkkkkkkkk', 'kyYYYYYYYyk', 'kyyyyyyyyyk', 'kyyyyyyyyyk', 'kyyyyyyyyyk', 'kkkkkkkkkkk'],
    stamp:  ['...kkk...', '...krk...', '...krk...', '.kkkkkkk.', 'krrrrrrrk', 'kkkkkkkkk', '.........', 'r.r.r.r.r'],
    arrow:  ['k...k....', 'kk..kk...', 'kyk.kyk..', 'kyykkyyk.', 'kyyykyyyk', 'kyykkyyk.', 'kyk.kyk..', 'kk..kk...', 'k...k....'],
    phone:  ['kkkkkkk', 'kBBBBBk', 'kBBBBBk', 'kBBBBBk', 'kBBBBBk', 'kBBBBBk', 'kkkkkkk', 'kkkwkkk', 'kkkkkkk'],
    board:  ['kkkkkkkkkkkk', 'kwwwwwwwwwwk', 'kwgwwrrwwwwk', 'kwggwrrwbbwk', 'kwggwrrwbbwk', 'kwwwwwwwwwwk', 'kkkkkkkkkkkk', '.....kk.....', '....k..k....'],
    pen:    ['.......kk', '......kok', '.....kok.', '....kok..', '...kok...', '..kok....', '.kwk.....', 'kkk......'],
    bed:    ['k.........', 'k..kkk....', 'kkkwwwkkkk', 'kwwwwwbbbk', 'kbbbbbbbbk', 'kkkkkkkkkk', 'k........k'],
    exit:   ['kkkkkkkkkkkkk', 'kgggggggggwgk', 'kggggggggwwgk', 'kgggwwggggwgk', 'kggwwwwwgggwk', 'kgwgwwggwgggk', 'kgggwwgggggwk', 'kggwggwggggwk', 'kgwggggwgggwk', 'kkkkkkkkkkkkk'],
    sweat:  ['..B..', '.BBB.', 'BBwBB', 'BBBBB', '.BBB.'],
    bang:   ['krk', 'krk', 'krk', 'krk', '...', 'krk'] };
  const ICONS = {};
  const icon = (k, s) => { const key = k + '@' + (s || 2); if (ICONS[key]) return ICONS[key]; const rows = ICON_SRC[k] || ICON_SRC.chat, sc = s || 2, w = Math.max(...rows.map(r => r.length)), c = cv(w * sc, rows.length * sc), g = c.getContext('2d');
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (PAL[ch]) R(g, x * sc, y * sc, sc, sc, PAL[ch]); })); return ICONS[key] = c.toDataURL(); };
  const RULES = [[/퇴근|출근|칼퇴|들어가|나가|나와|들어와|가보|와보|가겠|일어나|안녕히/, 'door'], [/야근|밤|새벽|철야|자정|막차|잔업|연장/, 'moon'], [/회식|술|2차|3차|노래방|건배|소주|맥주|한잔|고기|삼겹살/, 'beer'],
    [/주말|토요일|일요일|휴일|연휴|공휴일|월요일|화요일|금요일|불금|달력/, 'cal'], [/내일|오늘|모레|아침|저녁|오전|오후|시$|시에|정시|정각|시간|지금|나중|늦게|일찍|벌써|이미|\d/, 'clock'],
    [/보고서|서류|자료|회의록|견적서|기획|문서|품의|수정본|정산|통계|엑셀|피피티|체크|목록|일지|영수증|인계|원본|사본/, 'doc'], [/메일|이메일|회신|답장|참조|연락/, 'mail'], [/결재|도장|상신|반려|승인/, 'stamp'],
    [/마쳤|끝|완료|제출|했습니다|됐습니다|드렸|두었|올렸|보냈|정리/, 'check'], [/먼저|빨리|바로|어서/, 'arrow'], [/지부장님|저는|저$|모두|후임|담당자|대리님|대신|혼자|가족/, 'person'], [/고생|수고|감사|부탁|고마|사랑|건강|편안/, 'heart'],
    [/출장|KTX|지방|다녀|복귀/, 'plane'], [/휴가|연차|쉬|충전|푹/, 'sun'], [/폴더|공유|캐비닛|파일/, 'folder'], [/회의/, 'board'], [/커피|배고파|야식/, 'cup'], [/휴대폰|전화/, 'phone'], [/졸려|피곤/, 'bed'],
    [/!|\?/, 'bang']];
  const NEUTRAL = ['chat', 'star', 'pen', 'hand', 'people'];
  const iconOf = text => { for (const [re, k] of RULES) if (re.test(text)) return k === 'bang' ? NEUTRAL[[...text].reduce((a, ch) => a + ch.charCodeAt(0), 0) % NEUTRAL.length] : k; return NEUTRAL[[...text].reduce((a, ch) => a + ch.charCodeAt(0), 0) % NEUTRAL.length]; };

  /* 퇴근 승인 도장(빨강 원) */
  let stampURL = null;
  const stamp = () => { if (stampURL) return stampURL; const c = cv(150, 150), g = c.getContext('2d'), r = FN_DATA.rng(77);
    g.translate(75, 75); g.rotate(-.18); g.strokeStyle = '#d23a2e'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 64, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 53, 0, 7); g.stroke();
    g.fillStyle = '#d23a2e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = "bold 30px 'Galmuri Display','Malgun Gothic',sans-serif"; g.fillText('퇴근', 0, -12); g.font = "bold 24px 'Galmuri Display','Malgun Gothic',sans-serif"; g.fillText('승인', 0, 20);
    g.font = "bold 10px 'Galmuri11','Malgun Gothic',sans-serif"; g.fillText('지력상사 지부장', 0, 43);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(0,0,0,${.3 + r() * .5})`; g.fillRect(r() * 150, r() * 150, 1 + r() * 3, 1 + r() * 2); }
    return stampURL = c.toDataURL(); };

  /* 잠자는 고양이(가로 2프레임: 숨쉬기) */
  let catURL = null;
  const cat = () => { if (catURL) return catURL; const rows = ['...k.k..................', '..kokok.................', '..kooook..kkkkkkkk......', '.koooooookoodoodooookk..', '.kowooooooooooooooooook.',
      '.kokkoooooodooodoooooook', 'kooooowwooooooooooooook.', 'kowwwwwwoooooooooooook..', '.kkwwwwkkkkoooooooook...', '...kkkkwwwwwwwwwwwkk....', '......kkkkkkkkkkkk......'];
    const P2 = { k: '#3a2418', o: '#e8913a', d: '#b8642a', w: '#fff1dc' }, sc = 3, c = cv(24 * sc * 2, 12 * sc), g = c.getContext('2d');
    for (let f = 0; f < 2; f++) rows.forEach((row, y) => [...row].forEach((ch, x) => { if (P2[ch]) R(g, f * 24 * sc + x * sc, (y + 1 - (f && x >= 9 && y < 7 ? 1 : 0)) * sc, sc, sc, P2[ch]); }));
    return catURL = c.toDataURL(); };

  return { TH, BGS, bg, icon, iconOf, ICON_SRC, stamp, cat, NEUTRAL };
})();
