/* 지부장님의 메시지 v7.2 — 도트 그림(코드로 찍음, 외부 이미지 없음): 책상 배경 5종 · 아이콘 · 지부장 표정 덧그림 */
const JM_ART = (() => {
  /* 글자 격자 → 캔버스(팔레트 글자: . = 투명) */
  const grid = (rows, pal, sc) => {
    sc = sc || 1; const w = rows[0].length, hh = rows.length, cv = document.createElement('canvas'); cv.width = w * sc; cv.height = hh * sc;
    const g = cv.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x * sc, y * sc, sc, sc); } }));
    return cv; };
  const P = { k: '#1d2233', w: '#ffffff', g: '#9aa3b8', d: '#5a6178', b: '#3f7be0', B: '#a9c6ff', y: '#ffd34d', Y: '#fff1a8', o: '#ff8a3d', r: '#e2483d', R: '#ffb3a8', n: '#2fae66', N: '#a6e8bf', p: '#8f62d9', s: '#6ec6ff', c: '#c98b55', C: '#f1c99b', l: '#e9edf6' };
  const ICONS = {
    msg: ['................', '..kkkkkkkkkkkk..', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '.kwkkkwkkkkkwwk.', '.kwwwwwwwwwwwwk.', '.kwkkkkkwkkkwwk.', '.kwwwwwwwwwwwwk.', '.kwwwwwwwwwwwwk.', '..kkkwwkkkkkkk..', '....kwk.........', '....kk..........', '................'],
    notice: ['................', '..........kk....', '........kkyk....', '......kkyyyk....', '.kkkkkyyyyyk.kk.', '.kwwkyyyyyyk....', '.kwwkyyyyyyk.kkk', '.kwwkyyyyyyk....', '.kkkkkyyyyyk.kk.', '..kk..kkyyyk....', '..kk....kkyk....', '..kk......kk....', '................'],
    org: ['................', '......kkkk......', '.....kCCCCk.....', '.....kCCCCk.....', '......kkkk......', '.....kbbbbk.....', '.......kk.......', '..kkkkkkkkkkkk..', '..k....kk....k..', '.kkk..kkkk..kkk.', 'kCCCk.kCCk.kCCCk', 'kbbbk.kbbk.kbbbk', '................'],
    docs: ['................', '.kkkkk..........', '.kyyyyk.........', '.kyyyyykkkkkkkk.', '.kyyyyyyyyyyyyk.', '.kkkkkkkkkkkkkk.', '.kYYYYYYYYYYYYk.', '.kYYYYYYYYYYYYk.', '.kYYYYYYYYYYYYk.', '.kYYYYYYYYYYYYk.', '.kYYYYYYYYYYYYk.', '.kkkkkkkkkkkkkk.', '................'],
    search: ['..........', '..kkkk....', '.kBBBBk...', 'kBwBBBBk..', 'kBBBBBBk..', 'kBBBBBBk..', '.kBBBBk...', '..kkkkkk..', '......kkk.', '.......kk.'],
    phone: ['..........', '.kk.......', 'kwwk......', 'kwwk......', '.kwk......', '.kwwk..kk.', '..kwwkkwwk', '...kwwwwwk', '....kkkkk.', '..........'],
    more: ['..........', '..........', '..........', '..........', 'kk..kk..kk', 'kk..kk..kk', '..........', '..........', '..........', '..........'],
    clip: ['..kkkk..', '.k....k.', '.k.kk.k.', '.k.kk.k.', '.k.kk.k.', '.k.kk.k.', '.k.kk.k.', '.k....k.', '.k...k..', '..kkk...'],
    xls: ['.kkkkkkk....', '.kwwwwwkk...', '.kwwwwwkwk..', '.kwwwwwkkkk.', '.kwnnnnnnwk.', '.kwnwnwnwwk.', '.kwnnnnnnwk.', '.kwnwnwnwwk.', '.kwnnnnnnwk.', '.kwwwwwwwwk.', '.kkkkkkkkkk.'],
    doc: ['.kkkkkkk....', '.kwwwwwkk...', '.kwwwwwkwk..', '.kwwwwwkkkk.', '.kwbbbbbbwk.', '.kwwwwwwwwk.', '.kwbbbbbwwk.', '.kwwwwwwwwk.', '.kwbbbbbbwk.', '.kwwwwwwwwk.', '.kkkkkkkkkk.'],
    check: ['..........', '........kk', '.......knk', '......knk.', 'kk...knk..', 'knk.knk...', '.knknk....', '..knk.....', '...k......', '..........'],
    box: ['..........', 'kkkkkkkkk.', 'kwwwwwwwk.', 'kwwwwwwwk.', 'kwwwwwwwk.', 'kwwwwwwwk.', 'kwwwwwwwk.', 'kwwwwwwwk.', 'kkkkkkkkk.', '..........'],
    clock: ['...kkkk...', '..kwwwwk..', '.kwwkwwwk.', 'kwwwkwwwwk', 'kwwwkkkwwk', 'kwwwwwwwwk', '.kwwwwwwk.', '..kwwwwk..', '...kkkk...', '..........'],
    cal: ['.k....k...', 'kkkkkkkkk.', 'krrrrrrrk.', 'kkkkkkkkk.', 'kwkwkwkwk.', 'kkkkkkkkk.', 'kwkwkrkwk.', 'kkkkkkkkk.', 'kwkwkwkwk.', 'kkkkkkkkk.'],
    car: ['..........', '...kkkk...', '..kBBBBk..', '.kBBkkBBk.', 'kbbbbbbbbk', 'kbYbbbbYbk', 'kkkkkkkkkk', '.kdk..kdk.', '.kkk..kkk.', '..........'],
    trip: ['....kk....', '...kwwk...', 'k..kwwk..k', 'kk.kwwk.kk', 'kwkkwwkkwk', 'kwwwwwwwwk', 'kk.kwwk.kk', '...kwwk...', '..kkwwkk..', '..kkkkkk..'],
    pin: ['...kkkk...', '..krrrRk..', '..krrrrk..', '..krrrrk..', '.kkkkkkkk.', '....kk....', '....kk....', '....k.....', '....k.....', '..........'],
    mega: ['......kk..', '....kkyk..', 'kkkkyyyk..', 'kwwkyyyk.k', 'kwwkyyyk..', 'kkkkyyyk.k', '.kk.kkyk..', '.kk...kk..', '..........', '..........'],
    dot: ['..........', '..........', '..........', '...kkkk...', '..kddddk..', '..kddddk..', '...kkkk...', '..........', '..........', '..........'],
    pen: ['........kk', '.......kok', '......kok.', '.....kok..', '....kok...', '...kok....', '..kCk.....', '.kCk......', '.kk.......', 'k.........'],
    plane: ['..........', '........kk', '......kkwk', '....kkwwk.', '..kkwwwwk.', 'kkwwwwwk..', '..kkkbwk..', '....kbk...', '....kk....', '..........'],
    bubble: ['..........', '.kkkkkkkk.', 'kwwwwwwwwk', 'kwkwwkwwwk', 'kwwwwwwwwk', 'kwwkwwkwwk', '.kkkwkkkk.', '...kk.....', '..........', '..........'],
    bell: ['....kk....', '...kyyk...', '..kyyyyk..', '..kyyyyk..', '.kyyyyyyk.', '.kyyyyyyk.', 'kkkkkkkkkk', '....kk....', '..........', '..........'] };
  const ic = {}; for (const k in ICONS) ic[k] = grid(ICONS[k], P, 2).toDataURL();
  /* 지부장 표정 덧그림 12×12(×3) */
  const OV = {
    sparkle: [['.....y......', '.....y......', '....yYy.....', 'yyyyYwYyyyy.', '....yYy.....', '.....y...y..', '.....y..yYy.', '.........y..', '............', '............', '............', '............'], P],
    anger: [['............', '.rr....rr...', 'rRr....rRr..', 'r.r....r.r..', '...rr.rr....', '............', '............', '...rr.rr....', 'r.r....r.r..', 'rRr....rRr..', '.rr....rr...', '............'], P],
    question: [['...kkkkk....', '..kwwwwwk...', '.kwwkkkwwk..', '.kkk...kwk..', '.......kwk..', '.....kkwk...', '....kwwk....', '....kwk.....', '....kkk.....', '............', '....kwk.....', '....kkk.....'], P],
    sweat: [['......k.....', '.....ksk....', '.....ksk....', '....kssBk...', '....ksssk...', '...kssssBk..', '...ksssssk..', '...kssssBk..', '....kssk....', '.....kk.....', '............', '............'], P],
    dots: [['............', '............', '............', '............', '............', '............', '............', 'kk..kk..kk..', 'kk..kk..kk..', '............', '............', '............'], P],
    note: [['.......kkkk.', '.......kkkk.', '.......k..k.', '.......k..k.', '.......k..k.', '.......k..k.', '..kkk..k..k.', '.kkkkk.k.kk.', '.kkkkk.kkkk.', '..kkk..kkkk.', '........kk..', '............'], { k: '#d9467a' }],
    wave: [['....kk.kk...', '...kCkkCk...', '...kCkkCkkk.', '.kkkCkkCkCk.', '.kCkCCCCkCk.', '.kCCCCCCCCk.', '..kCCCCCCk..', '..kCCCCCCk..', '...kCCCCk...', '...kkkkkk...', '............', '............'], P],
    gloom: [['.d..d..d..d.', '.d..d..d..d.', '.d..d..d..d.', '.d..d..d....', '....d.......', '....d.......', '............', '............', '............', '............', '............', '............'], P] };
  const ov = {}; for (const k in OV) ov[k] = grid(OV[k][0], OV[k][1], 3).toDataURL();
  /* 표정 12종 → 원래 지부장 얼굴(BOSS_FACE) 키 + 덧그림 · 색 보정(얼굴 모양은 그대로) */
  const FACES = {
    basic: ['idle'], smile: ['smug'], meaningful: ['sus', 'dots'], bright: ['smug', 'sparkle'], serious: ['idle', '', 'dark'], flustered: ['shock', 'sweat'],
    angry: ['angry', 'anger'], doubt: ['sus', 'question'], worried: ['down', 'sweat'], giveup: ['down', 'gloom', 'grey'], satisfied: ['smug', 'note'], bye: ['smug', 'wave'],
    grin: ['smug', 'sparkle'] };

  /* 메시지 목록 바닥의 옅은 도시 무늬 */
  const skyline = (() => { const cv = document.createElement('canvas'); cv.width = 160; cv.height = 40; const g = cv.getContext('2d'); let x = 0, s = 7;
    const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    while (x < 160) { const w = 10 + Math.floor(rnd() * 14), hh = 10 + Math.floor(rnd() * 28); g.fillStyle = '#dfe5f1'; g.fillRect(x, 40 - hh, w - 1, hh);
      g.fillStyle = '#eef2fa'; for (let yy = 40 - hh + 3; yy < 38; yy += 4) for (let xx = x + 2; xx < x + w - 3; xx += 3) if (rnd() < .5) g.fillRect(xx, yy, 1, 2); x += w; }
    return cv.toDataURL(); })();

  /* 책상 배경 426×274(화면에서 2배) — 왼쪽 위 창문 · 왼쪽 아래 책상 소품, 나머지는 메신저 창이 덮음 */
  const BGP = {
    sunset: { wall: '#ead2b6', wall2: '#dcc09f', sky: ['#ff8f5c', '#ffb36b', '#ffd685', '#fbe7b0'], city: '#7a4f62', city2: '#a06a74', lit: '#ffd36b', litP: .35, sun: '#fff3b8', star: 0 },
    night: { wall: '#2c3350', wall2: '#242a44', sky: ['#0b1230', '#142050', '#1d2b62', '#2a3a74'], city: '#141a35', city2: '#1f2850', lit: '#ffd66b', litP: .55, star: 1 },
    rain: { wall: '#aab3c0', wall2: '#9aa4b2', sky: ['#56637a', '#66748a', '#7a889c', '#8c99ab'], city: '#46505f', city2: '#566170', lit: '#ffe39a', litP: .3, rain: 1 },
    weekend: { wall: '#f1ebde', wall2: '#e4dccb', sky: ['#6cbcf0', '#8ccbf4', '#acdbf8', '#cdeafc'], city: '#93a9c2', city2: '#b0c2d6', lit: '#ffffff', litP: 0, cloud: 1 },
    morning: { wall: '#e5eef0', wall2: '#d5e1e4', sky: ['#ffd7c0', '#fde2cd', '#d9ecf2', '#bfe3f2'], city: '#a3b2c8', city2: '#bdc8d9', lit: '#fff7d6', litP: .08, sun: '#fff8dc' } };
  const paint = (g, id, t, mode) => {
    const Q = BGP[id] || BGP.sunset, R = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
    let s = 11; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    if (mode !== 'dyn') {
    R(0, 0, 426, 274, Q.wall);
    for (let y = 0; y < 274; y += 2) for (let x = (y / 2) % 2 ? 1 : 0; x < 426; x += 4) R(x, y, 1, 1, Q.wall2);   // 벽지 점무늬
    }
    if (mode !== 'static') {
    /* 창문 x 6~124, y 26~76 */
    const WX = 6, WY = 26, WW = 118, WH = 50;
    const band = WH / Q.sky.length;
    Q.sky.forEach((col, i) => R(WX, WY + Math.floor(i * band), WW, Math.ceil(band) + 1, col));
    for (let i = 1; i < Q.sky.length; i++) { const yb = WY + Math.floor(i * band); for (let x = WX + (i % 2); x < WX + WW; x += 2) R(x, yb - 1, 1, 1, Q.sky[i]); }   // 띠 경계 디더
    if (Q.star) for (let i = 0; i < 26; i++) { const x = WX + Math.floor(rnd() * WW), y = WY + Math.floor(rnd() * 24); if ((i + Math.floor(t * 2)) % 7) R(x, y, 1, 1, '#fff6c8'); }
    if (Q.sun) { const cx = WX + 82, cy = WY + 34; for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) if (x * x + y * y <= 64) R(cx + x, cy + y, 1, 1, Q.sun); }
    if (Q.cloud) { const off = (t * 3) % 140; [[10, 8], [60, 4], [100, 12]].forEach(([x0, y0]) => { const x = WX + ((x0 + off) % 140) - 12; R(x, WY + y0, 18, 4, '#fff'); R(x + 4, WY + y0 - 2, 9, 2, '#fff'); }); }
    /* 도시 두 겹 */
    s = 5; let x = WX;
    while (x < WX + WW) { const w = 8 + Math.floor(rnd() * 9), hh = 10 + Math.floor(rnd() * 14); R(x, WY + WH - hh, w - 1, hh, Q.city2); x += w; }
    s = 23; x = WX - 3;
    while (x < WX + WW) { const w = 9 + Math.floor(rnd() * 12), hh = 14 + Math.floor(rnd() * 20); R(x, WY + WH - hh, w - 1, hh, Q.city);
      for (let yy = WY + WH - hh + 3; yy < WY + WH - 2; yy += 4) for (let xx = x + 2; xx < x + w - 3; xx += 3) { const on = rnd() < Q.litP; if (on && !(Q.star && (xx * 7 + yy + Math.floor(t / 1.5)) % 29 === 0)) R(xx, yy, 1, 2, Q.lit); }
      x += w; }
    if (Q.rain) { g.globalAlpha = .55; for (let i = 0; i < 46; i++) { const rx = WX + ((i * 37 + Math.floor(t * 90)) % WW), ry = WY + ((i * 53 + Math.floor(t * 140)) % (WH - 4)); R(rx, ry, 1, 3, '#d8e4f2'); } g.globalAlpha = 1;
      for (let i = 0; i < 10; i++) R(WX + ((i * 29) % WW), WY + WH - 2 - (i % 3), 2, 1, '#cfdbea'); }
    /* 블라인드 · 창틀 */
    for (let y = 0; y < 5; y++) R(WX, WY + y * 2, WW, 1, '#f4f1ea'), R(WX, WY + y * 2 + 1, WW, 1, '#d3cdc2');
    R(WX - 2, WY - 2, WW + 4, 2, '#3b3330'); R(WX - 2, WY + WH, WW + 4, 3, '#3b3330'); R(WX - 2, WY, 2, WH, '#3b3330'); R(WX + WW, WY, 2, WH, '#3b3330'); R(WX + 58, WY + 10, 2, WH - 10, '#3b3330');
    R(WX - 4, WY + WH + 3, WW + 8, 2, '#5a4d47');
    }
    if (mode !== 'dyn') {
    g.save(); g.translate(0, 12);   // 책상 · 소품은 12px 아래(내 상황 카드와 덜 겹치게)
    /* 책상 y 252~274 */
    const wood = '#8d5c3d', wl = '#a9744f', wd = '#61402b';
    R(0, 240, 426, 34, wood); R(0, 240, 426, 2, wl); R(0, 242, 426, 1, wd);
    for (let i = 0; i < 14; i++) R((i * 31) % 426, 248 + (i % 4) * 6, 12 + (i % 3) * 5, 1, wd);
    /* 스탠드 */
    R(8, 236, 14, 4, '#2d3346'); R(13, 210, 2, 26, '#3a4158'); R(13, 210, 14, 2, '#3a4158'); R(22, 205, 10, 7, '#e9b23c'); R(22, 205, 10, 1, '#ffd36b');
    if (id === 'night' || id === 'rain') { g.globalAlpha = .1; for (let y = 0; y < 28; y++) R(Math.round(24 - y / 3), 212 + y, Math.round(8 + y / 1.5), 1, '#ffd36b'); g.globalAlpha = 1; }
    /* 화분 */
    R(38, 228, 14, 12, '#c4643c'); R(37, 226, 16, 3, '#a64f2e'); [[40, 214, 4, 12], [45, 210, 3, 16], [49, 216, 4, 10], [36, 220, 4, 3], [52, 218, 4, 3]].forEach(([a, b, c, d]) => R(a, b, c, d, '#3b9a5a')); R(45, 210, 1, 14, '#5fc07c');
    /* 지력상사 머그(파란 컵 · 흰 띠 · 노란 마크) */
    R(62, 226, 12, 14, '#3f7be0'); R(62, 230, 12, 3, '#fff'); R(66, 230, 3, 3, '#ffd34d'); R(74, 229, 3, 1, '#3f7be0'); R(76, 229, 1, 6, '#3f7be0'); R(74, 234, 3, 1, '#3f7be0'); R(62, 226, 12, 1, '#2f5fb5');
    g.restore();
    }
    if (mode !== 'static') if (t % 2 < 1.2) { g.globalAlpha = .5; R(66, 232 - Math.floor(t * 4) % 4, 1, 3, '#fff'); R(69, 230 - Math.floor(t * 3) % 4, 1, 3, '#fff'); g.globalAlpha = 1; }
    if (mode !== 'dyn') {
    g.save(); g.translate(0, 12);
    /* 고양이 장식 */
    R(84, 226, 14, 14, '#f2a65a'); R(84, 222, 4, 4, '#f2a65a'); R(94, 222, 4, 4, '#f2a65a'); R(85, 223, 2, 2, '#ffd9b3'); R(95, 223, 2, 2, '#ffd9b3');
    R(87, 229, 2, 2, '#1d2233'); R(93, 229, 2, 2, '#1d2233'); R(90, 232, 2, 1, '#c25a3a'); R(98, 232, 4, 2, '#f2a65a'); R(84, 238, 14, 2, '#d98a44');
    /* 연필꽂이 */
    R(108, 228, 10, 12, '#5a6178'); R(108, 228, 10, 1, '#7a829a'); R(109, 218, 2, 10, '#ffd34d'); R(109, 216, 2, 2, '#f1c99b'); R(112, 220, 2, 8, '#e2483d'); R(115, 217, 2, 11, '#2fae66'); R(115, 215, 2, 2, '#1d2233');
    /* 서류 더미 */
    R(122, 234, 8, 6, '#f4f6fb'); R(121, 236, 8, 1, '#c8cfe0');
    g.restore();
    }
  };
  /* 움직이지 않는 벽 · 책상 · 소품은 배경마다 한 번만 그려 두고, 창밖과 머그 김만 다시 그림 */
  const CACHE = {};
  const bg = (g, id, t) => {
    let st = CACHE[id];
    if (!st) { st = CACHE[id] = document.createElement('canvas'); st.width = 426; st.height = 274; paint(st.getContext('2d'), id, 0, 'static'); }
    g.drawImage(st, 0, 0); paint(g, id, t, 'dyn'); };
  return { grid, ic, ov, FACES, skyline, bg, BGP };
})();
