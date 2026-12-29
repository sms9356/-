# bus v12.9 — parts/mk.py 가 만듦(고칠 때는 parts/*.js · map.txt 를 고치고 다시 만들기)
E = [
(r"""    /* v4.8 remaster: Blender로 만든 시내버스 15종(차체 · 차 안 · 문짝 · 바퀴 레이어)을 도트로 줄여 야경 5종 · 정류장 10종 · 날씨 5종 위에서 움직임.
       번호 외우기(2.6초) → 버스가 오른쪽에서 감속해 들어와 문을 열고(탈 수 있는 시간 1.25초 · 완화 1.7초 그대로) → 문 닫고 출발.
       노선 번호는 bus.no를 LED 도트로 그때그때 그림. 정답 버스도 모양 · 색 · 정차 시간 · 효과가 다른 버스와 똑같음 */""", r"""    /* v4.8 remaster: Blender로 만든 시내버스 15종(차체 · 차 안 · 문짝 · 바퀴 레이어)을 도트로 줄여 야경 5종 · 정류장 10종 · 날씨 5종 위에서 움직임.
       번호 외우기(2.6초) → 버스가 오른쪽에서 감속해 들어와 문을 열고(탈 수 있는 시간 1.25초 · 완화 1.7초 그대로) → 문 닫고 출발.
       노선 번호는 bus.no를 LED 도트로 한 번 구워 붙임. 정답 버스도 모양 · 색 · 정차 시간 · 효과 · 소리가 다른 버스와 똑같음
       v12.9: 화면을 4배(1704×1096)로 올려 도트는 정확히 4배, 효과는 852×548 좌표로 같은 캔버스에. 시간대 5가지 · 젖은 노면 · 번호 카드 접기 · 끝 장면 4가지(탐 · 다른 버스 · 놓침 · 시간 초과). 규칙 숫자는 그대로 */"""),
(r"""    if (!BUS_BAG.length) { BUS_BAG = shuffle(Object.keys(IMG.bg)); if (BUS_BAG[0] === BUS_LAST_BG) BUS_BAG.push(BUS_BAG.shift()); }
    const bgId = C.RANDOM_BACKGROUND ? BUS_BAG.shift() : 'downtown'; BUS_LAST_BG = bgId;
    const stopId = C.RANDOM_BUS_STOP ? pick(BUS_STOP_FOR[bgId]) : 'STOP_01', weather = C.RANDOM_WEATHER ? pick(BUS_WEATHER_FOR[bgId]) : 'clear';
    const stopName = stopId === 'STOP_06' ? '지력상사 앞' : stopId === 'STOP_10' ? '지력상사 통근' : pick(BUS_NAMES.stopName);
    const PLAN = busPlan(c.relax), tgt = PLAN.tgt, list = PLAN.list, BGM = MT.bg[bgId], SM = MT.stop[stopId];""", r"""    /* 시험 조건(map · seed · staff · weather)이 있을 때만 출제 난수를 고정하고, 출제가 끝나면 바로 되돌림 */
    const TST = window.__busTest || null, BGS = ['downtown', 'office', 'residential', 'nightlife', 'winter'], RND0 = Math.random;
    if (TST && TST.seed != null) { let sd = (TST.seed * 7919 + 17) % 2147483647 || 1; Math.random = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }; for (let k = 0; k < 4; k++) Math.random(); }
    if (!BUS_BAG.length) { BUS_BAG = shuffle(Object.keys(IMG.bg)); if (BUS_BAG[0] === BUS_LAST_BG) BUS_BAG.push(BUS_BAG.shift()); }
    const bgId = TST && TST.map != null ? BGS[TST.map % 5] : C.RANDOM_BACKGROUND ? BUS_BAG.shift() : 'downtown'; BUS_LAST_BG = bgId;
    const stopId = C.RANDOM_BUS_STOP ? pick(BUS_STOP_FOR[bgId]) : 'STOP_01', weather = TST && TST.weather || (C.RANDOM_WEATHER ? pick(BUS_WEATHER_FOR[bgId]) : 'clear');
    const stopName = stopId === 'STOP_06' ? '지력상사 앞' : stopId === 'STOP_10' ? '지력상사 통근' : pick(BUS_NAMES.stopName);
    const PLAN = busPlan(c.relax), tgt = PLAN.tgt, list = PLAN.list, BGM = MT.bg[bgId], SM = MT.stop[stopId]; Math.random = RND0;"""),
(r"""    /* ---------- 화면 · DOM ---------- */
    const cv = h('canvas', { class: 'bs-cv', width: AW * 3, height: AH * 3 }), g = cv.getContext('2d');
    const memCv = h('canvas', { width: 116, height: 40 });
    const bar = h('b'), card = h('div', { class: 'bs-card' }, h('div', { class: 'bs-ct' }, h('i'), '집에 가는 버스 번호'), memCv, h('div', { class: 'bs-bar' }, bar));
    const chip = h('div', { class: 'bs-chip' }, h('span', { class: 'bs-q' }, '?'), h('span', null, '몇 번이었더라?'));
    const tmB = h('b', null, '00:30'), tm = h('div', { class: 'bs-tm' }, h('i', { class: 'bs-watch' }), tmB);
    root.append(cv, card, chip, tm);
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { bus: {} }; c.pause(true);
    const need = [load(IMG.bg[bgId]).then(i => IM.scene = i), load(IMG.stop[stopId]).then(i => IM.stop = i)];
    /* 이번 판에 나올 차(최대 5대)만 풀어 둠 */
    list.forEach(b => { if (IM.bus[b.modelId]) return; const o = IM.bus[b.modelId] = {}; ['body', 'inside', 'doors', 'wheel'].forEach(k => need.push(load(IMG.bus[b.modelId][k]).then(i => o[k] = i))); });""", r"""    /* ---------- 화면 ---------- */
    const PX = 4, cv = h('canvas', { class: 'bs-cv', width: AW * PX, height: AH * PX }), g = cv.getContext('2d');
    root.append(cv);
    { const o = document.getElementById('bs-fx'); if (o) o.remove(); } const cssEl = h('style', { id: 'bs-fx' }, '.work.low:has(.bs-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.bs-root) #lowfx{animation:none;opacity:.35}.work.low:has(.bs-fin){box-shadow:none}.work.low:has(.bs-fin) #lowfx{display:none}.bs-fin .bs-cv{cursor:default}body:has(.bs-root) .tapfx{display:none}'); document.head.append(cssEl);
    c.cleanup(() => { cssEl.remove(); root.classList.remove('bs-fin'); if (window.__toegun) delete window.__toegun.bus; });
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { bus: {} }; c.pause(true);
    const need = [load(IMG.bg[bgId]).then(i => IM.scene = i), load(IMG.stop[stopId]).then(i => IM.stop = i)];
    /* 이번 판에 나올 차(최대 5대)만 풀어 둠 */
    list.forEach(b => { if (IM.bus[b.modelId]) return; const o = IM.bus[b.modelId] = {}; ['body', 'inside', 'doors', 'wheel'].forEach(k => need.push(load(IMG.bus[b.modelId][k]).then(i => o[k] = i))); });

    /*@FX*/
    /* ---------- 그림 도구(852×548 좌표, 2배로 구움) ---------- */
    const TAU = 6.2832, R = Math.round, INK = '#1b1730', cl1 = v => v < 0 ? 0 : v > 1 ? 1 : v, ez = u => 1 - Math.pow(1 - cl1(u), 3), back = u => { u = cl1(u); return 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); };
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), N_ = n => RM ? Math.ceil(n * .4) : n;   /* 모션 줄이기: 흔들림 · 번쩍임 · 색종이 · 회전 빛 줄임 */
    const TF = (q, s, w) => { q.font = `${w || 800} ${s}px 'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif`; };
    const lg = (q, x0, y0, x1, y1, a) => { const gr = q.createLinearGradient(x0, y0, x1, y1); a.forEach((v, i) => Array.isArray(v) ? gr.addColorStop(v[0], v[1]) : gr.addColorStop(i / (a.length - 1), v)); return gr; };
    const rg = (q, x, y, r0, r1, a) => { const gr = q.createRadialGradient(x, y, r0, x, y, r1); a.forEach((v, i) => Array.isArray(v) ? gr.addColorStop(v[0], v[1]) : gr.addColorStop(i / (a.length - 1), v)); return gr; };
    const rc = (q, x, y, w, hh, f) => { q.fillStyle = f; q.fillRect(x, y, w, hh); };
    const rr = (q, x, y, w, hh, r, f, s, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 1.5; q.stroke(); } };
    const el = (q, x, y, rx, ry, f, s, lw) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, TAU); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 1.5; q.stroke(); } };
    const pg = (q, P, f, s, lw) => { q.beginPath(); P.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (s) { q.strokeStyle = s; q.lineWidth = lw || 1.5; q.lineJoin = 'round'; q.stroke(); } };
    const ln = (q, P, s, lw) => { q.beginPath(); P.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.strokeStyle = s; q.lineWidth = lw || 1; q.lineCap = 'round'; q.stroke(); };
    const tx = (q, s, x, y, px, col, al, w, stroke) => { TF(q, px, w); q.textAlign = al || 'center'; q.textBaseline = 'middle'; if (stroke) { q.lineJoin = 'round'; q.lineWidth = px * .28; q.strokeStyle = stroke; q.strokeText(s, x, y); } q.fillStyle = col; q.fillText(s, x, y); };
    /* 한 장 굽기: 폭 · 높이 · 기준점. blit 은 기준점을 (x, y)에 맞춰 붙임(852 좌표) */
    /* 굽는 조각은 CPU 쪽 캔버스에 그림: 처음 열 때 그래픽 카드가 그리기 방식을 한꺼번에 준비하느라 멈추지 않게 */
    const CPU = { willReadFrequently: true }, bmk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d', CPU); q.scale(s || 2, s || 2); return [k, q]; };
    const spr = (w, hh, ax, ay, fn, s) => { const [k, q] = bmk(w, hh, s); q.translate(ax, ay); fn(q); return { k, w: k.width / (s || 2), h: k.height / (s || 2), ax, ay }; };
    const blit = (s, x, y, z, zy) => { z = z == null ? 1 : z; zy = zy == null ? z : zy; g.drawImage(s.k, x - s.ax * z, y - s.ay * zy, s.w * z, s.h * zy); };
    /* 색 → 둥근 빛 한 장(처음 한 번만 구움) */
    const GLW = {}, glw = rgb => GLW[rgb] || (GLW[rgb] = (() => { const [k, q] = bmk(64, 64, 2); q.fillStyle = rg(q, 32, 32, 0, 32, [`rgba(${rgb},1)`, [.3, `rgba(${rgb},.5)`], [.65, `rgba(${rgb},.13)`], `rgba(${rgb},0)`]); q.fillRect(0, 0, 64, 64); return k; })());
    const h2r = s => { const v = parseInt(s.slice(1), 16); return [v >> 16, v >> 8 & 255, v & 255]; }, mixc = (a, b, u) => { a = h2r(a); b = h2r(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
    /* 김 · 물안개: 같은 색으로 사라지는 조각 */
    const MIST = {}, mistCv = rgb => MIST[rgb] || (MIST[rgb] = (() => { const [k, q] = bmk(48, 48, 2); for (const [x, y, r, a] of [[24, 24, 22, .5], [17, 20, 14, .35], [31, 19, 13, .35], [27, 31, 14, .3]]) { q.fillStyle = rg(q, x, y, 0, r, [`rgba(${rgb},${a})`, [.55, `rgba(${rgb},${a * .45})`], `rgba(${rgb},0)`]); q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } return k; })());
    const MP = [], mist = (x, y, o) => { if (MP.length < 80) MP.push(Object.assign({ x, y, vx: 0, vy: -20, s: 12, gr: 30, t: 0, life: .9, a: .5, c: '236,242,255', drag: 1.4 }, o)); };
    /* 화면 흔들림(배경까지 함께) */
    let shk = 0, SHX = 0, SHY = 0; const shake = v => { if (!RM) shk = Math.max(shk, v); };
    const art = () => { g.setTransform(PX, 0, 0, PX, SHX, SHY); g.imageSmoothingEnabled = false; }, css = () => { g.setTransform(2, 0, 0, 2, SHX, SHY); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; };"""),
(r"""      show: () => { tone(988, .06, 'square', .02); tone(1318, .09, 'square', .02, .07); }
    };
    let amb = null, rainL = null;""", r"""      show: () => { tone(988, .06, 'square', .02); tone(1318, .09, 'square', .02, .07); },
      fold: () => { noise(.09, 'bandpass', 2400, .05, 1.2); noise(.08, 'bandpass', 3100, .04, 1.2, .16); noise(.22, 'bandpass', 1500, .025, .8, .34); tone(1560, .07, 'triangle', .03, .72); },
      gust: () => noise(.8, 'bandpass', weather === 'rain' ? 1500 : 620, weather === 'rain' ? .03 : .024, .7),
      hiss: () => noise(.42, 'highpass', 5200, .016, .6, .16),
      nope: () => { tone(300, .05, 'triangle', .04); tone(250, .06, 'triangle', .035, .06); },
      stamp: () => { noise(.12, 'lowpass', 420, .12); tone(120, .1, 'sine', .06); },
      slide: () => noise(.2, 'bandpass', 1800, .03, .8),
      far: () => { tone(330, .5, 'sine', .014); noise(1.1, 'lowpass', 300, .05, .6); }
    };
    let amb = null, rainL = null;"""),
(r"""    /* ---------- 하늘 · 구름 · 날씨(미리 그려 둠) ---------- */
    const mk = (w, hh) => { const q = document.createElement('canvas'); q.width = w; q.height = hh; const x = q.getContext('2d'); x.imageSmoothingEnabled = false; return [q, x]; };
    const SKY = { clear: ['#1b1440', '#231950', '#2e1f5c', '#3e2768', '#533071', '#6c3a77', '#8a4679'], cloudy: ['#191730', '#201e3b', '#292645', '#332e4f', '#3f385a', '#4c4366', '#594e70'],
      rain: ['#141426', '#1a1a31', '#22213b', '#2b2946', '#353251', '#403c5c', '#4b4666'], snow: ['#1d2346', '#252e55', '#303963', '#3b4570', '#48537c', '#566188', '#656f94'], fog: ['#2a2848', '#332f58', '#3d3862', '#48416c', '#544c76', '#625880', '#6f648a'] }[weather];
    const [skyC, sx] = mk(AW, 200);
    SKY.forEach((col, i) => { sx.fillStyle = col; sx.fillRect(0, i * 26, AW, 27); if (i) { sx.fillStyle = SKY[i - 1]; for (let x = 0; x < AW; x += 2) for (let y = 0; y < 4; y++) if ((x + y) % 4 === 0 || (y < 2 && (x + y) % 2 === 0)) sx.fillRect(x + (y % 2), i * 26 + y, 1, 1); } });
    const stars = [], nStar = { clear: 80, cloudy: 18, rain: 0, snow: 10, fog: 6 }[weather];
    for (let i = 0; i < nStar; i++) stars.push({ x: irand(0, AW - 1), y: irand(4, 150), b: Math.random(), big: Math.random() < .08, ph: rand(0, 6.28) });
    const moon = weather === 'clear' || weather === 'cloudy' || weather === 'fog';
    if (moon) { const mx = 356, my = 36; sx.fillStyle = 'rgba(255,240,190,.08)'; sx.beginPath(); sx.arc(mx, my, 16, 0, 6.29); sx.fill(); sx.fillStyle = '#fff1c4'; sx.beginPath(); sx.arc(mx, my, 8, 0, 6.29); sx.fill(); sx.fillStyle = SKY[1]; sx.beginPath(); sx.arc(mx + 4, my - 3, 7.5, 0, 6.29); sx.fill(); }
    const cloudSpr = (w, hh, dark) => { const [q, x] = mk(w, hh); const n = Math.round(w / 9);
      for (let k = 0; k < n; k++) { const cx = 6 + k * (w - 12) / Math.max(1, n - 1), r = rand(hh * .28, hh * .48), cy = hh - r - 1 - Math.sin(k / Math.max(1, n - 1) * 3.14) * hh * .18; x.fillStyle = dark ? '#2b2846' : '#5d4f8a'; x.beginPath(); x.arc(Math.round(cx), Math.round(cy), Math.round(r), 0, 6.29); x.fill(); x.fillStyle = dark ? '#3a3658' : '#7a69a8'; x.beginPath(); x.arc(Math.round(cx - 1), Math.round(cy - 1), Math.round(r * .75), 3.3, 5.3); x.fill(); }
      x.fillStyle = dark ? '#221f3a' : '#4d4278'; x.fillRect(0, hh - 2, w, 2); return q; };
    const nCloud = { clear: 4, cloudy: 9, rain: 10, snow: 7, fog: 5 }[weather], dark = weather === 'rain' || weather === 'cloudy';
    const clouds = Array.from({ length: nCloud }, (_, i) => ({ img: cloudSpr(irand(40, 90), irand(12, 22), dark), x: rand(-60, AW), y: rand(8, dark ? 110 : 90), v: rand(1.5, 4.5) * (C.ENABLE_PARALLAX ? 1 : 0), a: dark ? .9 : .55 }));
    const P = { rain: [], snow: [], splash: [] };
    if (C.ENABLE_WEATHER_EFFECTS && weather === 'rain') for (let i = 0; i < 110; i++) P.rain.push({ x: rand(0, AW + 40), y: rand(-AH, AH), v: rand(260, 330), l: irand(5, 8) });
    if (C.ENABLE_WEATHER_EFFECTS && weather === 'snow') for (let i = 0; i < 80; i++) P.snow.push({ x: rand(0, AW), y: rand(0, AH), v: rand(16, 38), ph: rand(0, 6.28), s: Math.random() < .25 ? 2 : 1 });
    const puddles = weather === 'rain' ? Array.from({ length: 6 }, () => ({ x: irand(10, AW - 40), y: irand(236, 266), w: irand(18, 40) })) : [];
    const farCars = Array.from({ length: 4 }, (_, i) => ({ x: rand(0, AW), v: rand(14, 26) * (i % 2 ? 1 : -1) }));
    const winOff = new Set(); let winT = 0;""", r"""    /* ---------- 하늘 · 시간대 · 구름 · 날씨(미리 그려 둠) ---------- */
    const mk = (w, hh) => { const q = document.createElement('canvas'); q.width = w; q.height = hh; const x = q.getContext('2d', CPU); x.imageSmoothingEnabled = false; return [q, x]; };
    const TOD = {
      downtown: { at: '저녁 8:20', nm: '남빛 도심', sky: ['#060a22', '#0a1336', '#12204e', '#213266', '#424a78', '#85657a', '#d6955e'], scr: ['#080e24', '#33241c'], gscr: '#0c0f1e', cl: ['#26366a', '#6f7cae', '#17224a'], rim: '255,196,120', kick: 'leaf', leaf: ['#e8b04a', '#d8744a', '#c9a05a', '#8fae5a'], lamp: '255,214,140' },
      office: { at: '오후 6:10', nm: '노을 지는 퇴근길', sky: ['#2c2b62', '#4a3a78', '#7d477e', '#bb566c', '#ea7a58', '#ffa556', '#ffd684'], scr: ['#281a34', '#66301f'], gscr: '#33180f', cl: ['#a3557a', '#ffb06e', '#6e3f70'], rim: '255,168,92', kick: 'leaf', leaf: ['#ffb03a', '#f2763a', '#d84f34', '#ffd25a'], lamp: '255,226,170' },
      residential: { at: '저녁 7:30', nm: '푸른 초저녁', sky: ['#081c3a', '#0c2f55', '#124b6c', '#1f6c7e', '#3f938f', '#86bb9d', '#dde3a8'], scr: ['#06202c', '#0f4a48'], gscr: '#04181c', cl: ['#2f6f82', '#7fb9ac', '#1f5268'], rim: '150,230,210', kick: 'leaf', leaf: ['#ffd84a', '#f5c02e', '#ffe88a', '#e0a82a'], lamp: '255,220,150' },
      nightlife: { at: '밤 11:40', nm: '네온 번화가', sky: ['#05040c', '#080713', '#0e0920', '#190d34', '#2e124c', '#57195f', '#96246f'], scr: ['#0c0614', '#4a0f46'], gscr: '#1a0818', cl: ['#2a1c4a', '#6a2f74', '#1a1232'], rim: '255,90,190', kick: 'leaf', leaf: ['#ff8ad0', '#8ae8ff', '#ffe27a', '#f4f0ff'], lamp: '255,190,220' },
      winter: { at: '저녁 6:50', nm: '은빛 겨울 거리', sky: ['#2d3f70', '#41588c', '#5f78a8', '#8399c2', '#a8b9d8', '#c9d5e8', '#eef2f8'], scr: ['#1c2c58', '#3f5480'], gscr: '#1c2a44', cl: ['#a9b9d6', '#f2f6fc', '#8295b8'], rim: '226,238,255', kick: 'snow', leaf: ['#ffffff'], lamp: '255,232,190' }
    }[bgId];
    const KICK = weather === 'rain' ? 'rain' : weather === 'snow' ? 'snow' : weather === 'fog' ? 'fog' : TOD.kick;   /* 버스가 지날 때 날리는 것 */
    const WXC = { rain: ['#171a2c', .46], cloudy: ['#4a4a5e', .3], fog: ['#8a88a2', .3], snow: ['#93a2c0', .16], clear: ['#000000', 0] }[weather];
    const SKY = TOD.sky.map(v => mixc(v, WXC[0], WXC[1]));
    const [skyC, sx] = mk(AW, 200);
    { const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], ST = []; for (let i = 0; i <= 36; i++) { const u = i / 36 * 6, k = Math.min(5, Math.floor(u)); ST.push(h2r(mixc(SKY[k], SKY[k + 1], u - k))); }
      const D0 = sx.createImageData(AW, 200), d = D0.data; for (let y = 0; y < 200; y++) { const u = Math.min(35.99, y / 188 * 36), i = Math.floor(u), f = (u - i) * 16; for (let x = 0; x < AW; x++) { const v = ST[BY[(y & 3) * 4 + (x & 3)] < f ? i + 1 : i], o = (y * AW + x) * 4; d[o] = v[0]; d[o + 1] = v[1]; d[o + 2] = v[2]; d[o + 3] = 255; } } sx.putImageData(D0, 0, 0); }
    const stars = [], nStar = R({ clear: 80, cloudy: 18, rain: 0, snow: 10, fog: 6 }[weather] * { downtown: .8, office: .25, residential: 1, nightlife: .5, winter: .15 }[bgId]);
    for (let i = 0; i < nStar; i++) stars.push({ x: irand(0, AW - 1), y: irand(4, bgId === 'residential' ? 110 : 80), b: Math.random(), big: Math.random() < .12, ph: rand(0, 6.28) });
    /* 해 · 달: 도심 초승달 / 노을 해 / 주택가 보름달 / 번화가 없음 / 겨울 낮은 달 */
    const moon = weather === 'clear' || weather === 'cloudy' || weather === 'fog', ORB = moon || weather === 'snow' ? { downtown: [350, 44, 9], office: [281, 128, 17], residential: [308, 62, 14], winter: [330, 40, 8] }[bgId] : null;
    if (ORB) { const [mx, my, mr] = ORB, disc = (r, f) => { sx.fillStyle = f; for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + .6)); sx.fillRect(mx - w, my + y, w * 2 + 1, 1); } };
      if (bgId === 'office') { disc(mr, '#ffcf6a'); disc(mr - 3, '#ffe9a4'); }
      else if (bgId === 'residential') { disc(mr, '#ffeebc'); sx.fillStyle = '#eed79a'; for (const [x, y, w, hh] of [[-6, -5, 5, 4], [2, 3, 6, 4], [-3, 6, 4, 2], [5, -7, 3, 3]]) sx.fillRect(mx + x, my + y, w, hh); }
      else { disc(mr, bgId === 'winter' ? '#fbfdff' : '#fff1c4'); const o = SKY[1], r = mr - 1; sx.fillStyle = mixc(SKY[1], SKY[2], .4); for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + .6)); sx.fillRect(mx + 4 - w, my - 3 + y, w * 2 + 1, 1); } } }
    const cloudSpr = (w, hh, dk) => { const H2 = Math.round(hh * 1.25), [q, x] = mk(w, H2), n = Math.max(5, Math.round(w / 11)), K = TOD.cl.map(v => mixc(v, WXC[0], dk ? .62 : WXC[1])); x.fillStyle = K[0]; for (let k = 0; k < n; k++) { const u = (k + .5) / n, s = Math.sin(u * 3.14), ry = hh * (.16 + .34 * s) * rand(.7, 1.1), rx = Math.max(ry * 1.3, w / n * 1.25); x.beginPath(); x.ellipse(rx + u * (w - rx * 2), H2 * .72 - ry * .62, rx, ry, 0, 0, 6.29); x.fill(); } x.beginPath(); x.ellipse(w / 2, H2 * .74, w * .47, hh * .13, 0, 0, 6.29); x.fill();
      x.globalCompositeOperation = 'source-atop'; x.fillStyle = lg(x, 0, H2 * .08, 0, H2 * .88, [K[1], [.42, K[0]], K[2]]); x.fillRect(0, 0, w, H2); x.globalCompositeOperation = 'destination-in'; x.fillStyle = lg(x, 0, 0, w, 0, ['rgba(0,0,0,0)', [.16, '#000'], [.84, '#000'], 'rgba(0,0,0,0)']); x.fillRect(0, 0, w, H2); return q; };
    const nCloud = { clear: 4, cloudy: 9, rain: 10, snow: 7, fog: 5 }[weather], dark = weather === 'rain' || weather === 'cloudy';
    const clouds = Array.from({ length: nCloud }, (_, i) => ({ img: cloudSpr(irand(60, 130), irand(12, 24), dark), x: rand(-60, AW), y: rand(8, dark ? 100 : 84), v: rand(1.5, 4.5) * (C.ENABLE_PARALLAX ? 1 : 0), a: dark ? .92 : .8 }));
    const P = { rain: [], snow: [], splash: [] };
    if (C.ENABLE_WEATHER_EFFECTS && weather === 'rain') for (let i = 0; i < 120; i++) P.rain.push({ x: rand(0, AW + 40), y: rand(-AH, AH), v: i % 3 ? rand(260, 330) : rand(360, 430), l: i % 3 ? irand(6, 9) : irand(12, 17), n: i % 3 ? 0 : 1 });
    if (C.ENABLE_WEATHER_EFFECTS && weather === 'snow') for (let i = 0; i < 120; i++) { const z = Math.random(); P.snow.push({ x: rand(0, AW), y: rand(0, AH), v: 16 + z * 34, ph: rand(0, 6.28), s: 1.5 + z * z * 4.2 }); }
    const AIR = [];   /* 맑은 날 천천히 떠다니는 잎(한두 장) */
    if (KICK === 'leaf' && !RM) for (let i = 0; i < 7; i++) AIR.push({ x: rand(0, 852), y: rand(120, 430), v: rand(14, 34), ph: rand(0, 6.28), s: rand(3, 5), c: pick(TOD.leaf) });
    const puddles = weather === 'rain' ? Array.from({ length: 6 }, (_, i) => ({ x: irand(10, AW - 60), y: irand(238, 266), w: irand(26, 56), rip: rand(0, 1) })) : [];
    const farCars = Array.from({ length: 6 }, (_, i) => ({ x: rand(0, AW), v: rand(14, 26) * (i % 2 ? 1 : -1) }));
    const winOff = new Set(); let winT = 0;
    const isNeon = L => bgId === 'nightlife' && ((L[2] >= 9 && L[3] >= 5) || L[3] >= 15), NEON = BGM.lights.filter(isNeon).map((L, i) => ({ L, rgb: h2r(L[4]).join(','), ph: rand(0, 6.28), off: 0, nx: rand(.4, 6), on: 1, bad: i % 4 === 1 }));

    /* ---------- 시간대를 입힌 건물 · 창문 번짐 · 젖은 노면(시작 때 한 번) ---------- */
    let sceneC = null, bloomC = null, reflC = null, stopC = null, SX0 = 0, SY0 = 0, signS = [];
    const WET = { rain: .95, fog: .5, snow: .4, clear: .34, cloudy: .34 }[weather] * (bgId === 'office' && weather === 'rain' ? .66 : 1);
    const bakeWorld = () => { const im = IM.scene; if (!im) return;
      const [k, x] = mk(AW, AH); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'screen'; x.fillStyle = lg(x, 0, 40, 0, 192, TOD.scr); x.fillRect(0, 0, AW, 192); x.fillStyle = TOD.gscr; x.fillRect(0, 192, AW, AH - 192);
      if (weather === 'rain') { x.globalCompositeOperation = 'multiply'; x.fillStyle = '#a9b0cc'; x.fillRect(0, 0, AW, AH); } x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over';
      /* 길: 가운데로 갈수록 밝은 띠 · 인도 가장자리 그림자 */
      x.fillStyle = lg(x, 0, 212, 0, AH, [`rgba(${TOD.rim},.20)`, [.35, `rgba(${TOD.rim},.05)`], 'rgba(0,0,0,.22)']); x.fillRect(0, 212, AW, AH - 212); x.fillStyle = 'rgba(0,0,10,.28)'; x.fillRect(0, 211, AW, 2);
      if (weather === 'snow') { x.fillStyle = '#e6eefc'; for (let i = 0; i < AW; i++) if ((i * 7) % 5) x.fillRect(i, 192 + ((i * 13) % 3 === 0 ? -1 : 0), 1, 1); for (let i = 0; i < 90; i++) { x.globalAlpha = rand(.2, .6); x.fillRect(irand(0, AW), irand(194, 209), irand(1, 6), 1); } x.globalAlpha = 1; }
      sceneC = k;
      const [b1, y] = mk(AW, AH); y.fillStyle = '#000'; y.fillRect(0, 0, AW, AH); y.drawImage(im, 0, 0); y.globalCompositeOperation = 'multiply'; y.drawImage(im, 0, 0); y.drawImage(im, 0, 0); y.globalCompositeOperation = 'source-over'; y.fillStyle = '#000'; y.fillRect(0, 191, AW, AH);
      const dn = (src, w, hh) => { const [d, z] = mk(w, hh); z.imageSmoothingEnabled = true; z.drawImage(src, 0, 0, w, hh); return d; }, b2 = dn(b1, 213, 137), b3 = dn(b2, 107, 69), b4 = dn(b3, 54, 35);
      const [bl, z] = mk(213, 137); z.imageSmoothingEnabled = true; z.fillStyle = '#000'; z.fillRect(0, 0, 213, 137); z.globalCompositeOperation = 'lighter'; z.globalAlpha = .6; z.drawImage(b3, 0, 0, 213, 137); z.globalAlpha = .95; z.drawImage(b4, 0, 0, 213, 137); bloomC = bl;
      const [rf, w] = mk(AW, 62); w.fillStyle = '#000'; w.fillRect(0, 0, AW, 62); w.imageSmoothingEnabled = true; w.globalCompositeOperation = 'lighter'; for (const [dx, a] of [[0, .5], [-2, .3], [2, .3], [-4, .15], [4, .15]]) { w.globalAlpha = a; w.setTransform(1, 0, 0, -1, dx, 62); w.drawImage(b1, 0, 100, AW, 92, 0, 0, AW, 62); w.drawImage(bl, 0, 50, 213, 46, 0, 0, AW, 62); }
      w.setTransform(1, 0, 0, 1, 0, 0); w.globalAlpha = .34; w.fillStyle = SKY[6]; w.fillRect(0, 0, AW, 62); w.globalAlpha = 1; w.globalCompositeOperation = 'multiply'; w.fillStyle = lg(w, 0, 0, 0, 62, ['#ffffff', [.5, '#7c7c7c'], '#141414']); w.fillRect(0, 0, AW, 62); reflC = rf; };
    /* 정류장 · 간판: 글자를 4배 크기로 구움(너무 작은 이름판은 줄무늬로) */
    const bakeStop = () => { const im = IM.stop; if (!im) return; SX0 = R(STOP_AX - SM.anchor[0]); SY0 = R(STOP_AY - SM.anchor[1]); const [k, x] = mk(im.width * 4, im.height * 4); x.scale(4, 4); x.drawImage(im, 0, 0);
      if (SM.name) { const [a, b, w, hh] = SM.name; x.fillStyle = '#2b3a66'; x.fillRect(a + 2, b + hh / 2 - .6, w - 4, 1.2); }
      if (SM.brand) { const [a, b, w, hh] = SM.brand; if (w > 30) { x.lineJoin = 'round'; x.lineWidth = 1.7; x.strokeStyle = 'rgba(30,18,44,.9)'; txtOn(x, '지력상사', a + w / 2, b + hh / 2 + .3, 6, '#fff3c4', 1); } else { txtOn(x, '지력', a + w / 2, b + hh / 2 - 2.6, 5.6, '#ffe08a'); txtOn(x, '상사', a + w / 2, b + hh / 2 + 3, 5.6, '#ffe08a'); } }
      if (SM.bis) { const [a, b, w, hh] = SM.bis; if (w > 30) txtOn(x, '버스 운행 중', a + w / 2, b + hh / 2 + .3, 5.6, '#ffb84a'); else { x.fillStyle = '#ffb84a'; x.fillRect(a + 1, b + hh / 2 - .5, w - 2, 1); } }
      stopC = k; signS = BGM.signs.map((s, i) => { const [q, y] = mk(s[2] * 4, (s[3] + 2) * 4); y.scale(4, 4); y.lineJoin = 'round'; y.lineWidth = 1.6; y.strokeStyle = 'rgba(20,16,40,.75)'; if (s[4] === 'brand') txtOn(y, '지력상사  JIRYEOK', s[2] / 2, s[3] / 2 + 1.2, 6.4, '#ffe08a'); else txtOn(y, ['편의점', '24시 마트', '분식', '카페'][i % 4], s[2] / 2, s[3] / 2 + 1.2, 5.8, '#ffffff', 1); return { k: q, x: s[0], y: s[1] - 1, w: s[2], h: s[3] + 2, brand: s[4] === 'brand' }; }); };
    const txtOn = (x, s, X, Y, px, col, st) => { TF(x, px, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; if (st) x.strokeText(s, X, Y); x.fillStyle = col; x.fillText(s, X, Y); };

    /* ---------- 빛 · 소품 조각(852 좌표) ---------- */
    const BEAM = spr(200, 96, 200, 30, q => { for (const [y0, y1, a] of [[-3, 62, .16], [-6, 56, .14], [-10, 48, .12], [-20, 58, .07]]) { q.fillStyle = lg(q, 0, 0, -196, 0, [`rgba(255,238,196,${a * 1.7})`, [.4, `rgba(255,232,180,${a * .7})`], 'rgba(255,226,160,0)']); q.beginPath(); q.moveTo(0, -3); q.lineTo(-196, y0); q.lineTo(-196, y1); q.lineTo(0, 4); q.fill(); } });
    const LAMPC = spr(96, 150, 48, 4, q => { for (const [w, a] of [[8, .16], [18, .14], [28, .12], [40, .1]]) { q.fillStyle = lg(q, 0, 0, 0, 140, [`rgba(${TOD.lamp},${a * 1.5})`, `rgba(${TOD.lamp},0)`]); q.beginPath(); q.moveTo(-3, 0); q.lineTo(3, 0); q.lineTo(w + 6, 142); q.lineTo(-w - 6, 142); q.fill(); } });
    const DOORL = spr(150, 74, 75, 0, q => { for (const [w0, w1, a] of [[20, 38, .34], [22, 50, .24], [24, 66, .16]]) { q.fillStyle = lg(q, 0, 0, 0, 70, [`rgba(255,226,160,${a * 1.6})`, 'rgba(255,214,130,0)']); q.beginPath(); q.moveTo(-w0, 0); q.lineTo(w0, 0); q.lineTo(w1, 70); q.lineTo(-w1, 70); q.fill(); } });
    const POOL = spr(200, 40, 100, 20, q => { q.scale(1, .2); q.fillStyle = rg(q, 0, 0, 0, 98, ['rgba(255,232,180,.8)', [.5, 'rgba(255,226,160,.26)'], 'rgba(255,220,150,0)']); q.beginPath(); q.arc(0, 0, 98, 0, TAU); q.fill(); });
    const STREAKV = rgb => { const k = 'v' + rgb; return GLW[k] || (GLW[k] = spr(16, 92, 8, 0, q => { q.fillStyle = lg(q, 0, 0, 0, 90, [`rgba(${rgb},.9)`, [.4, `rgba(${rgb},.4)`], `rgba(${rgb},0)`]); for (const [w, a] of [[2.5, .8], [5, .4], [7.5, .25]]) { q.globalAlpha = a; q.beginPath(); q.ellipse(0, 40, w, 48, 0, 0, TAU); q.fill(); } })); };
    const FOGB = weather === 'fog' ? spr(560, 120, 280, 60, q => { for (let i = 0; i < 16; i++) { const x = -230 + i * 31, y = (i * 37 % 30) - 15, r = 40 + i * 53 % 30; q.save(); q.translate(x, y); q.scale(1, .5); q.fillStyle = rg(q, 0, 0, 0, r, [`rgba(${TOD.rim},.05)`, [.3, 'rgba(214,214,236,.20)'], 'rgba(214,214,236,0)']); q.beginPath(); q.arc(0, 0, r, 0, TAU); q.fill(); q.restore(); } }, 1) : null;
    const SEARCH = bgId === 'nightlife' ? spr(90, 420, 45, 420, q => { for (const [w, a] of [[8, .16], [18, .1], [32, .06]]) { q.fillStyle = lg(q, 0, 0, 0, -418, [`rgba(190,170,255,${a})`, [.7, `rgba(190,150,255,${a * .35})`], 'rgba(190,150,255,0)']); q.beginPath(); q.moveTo(-2, 0); q.lineTo(2, 0); q.lineTo(w, -418); q.lineTo(-w, -418); q.fill(); } }, 1) : null;
    /* 화면 가장자리 어둠 + 시간대 물들임(한 장) */
    const VIG = spr(284, 183, 0, 0, q => { q.fillStyle = `rgba(${TOD.rim},.05)`; q.fillRect(0, 0, 284, 183); q.fillStyle = rg(q, 142, 96, 84, 190, ['rgba(6,4,18,0)', [.6, 'rgba(6,4,18,.12)'], 'rgba(6,4,18,.52)']); q.fillRect(0, 0, 284, 183); }, 1);
    /* 지나가는 차(앞 차선, 오른쪽으로): 1배로 부드럽게 그려 도트 4배로 */
    const CARS = [['#c8443c', 0], ['#e8e8ee', 0], ['#f2b632', 1], ['#3c6cc0', 2], ['#4a4e5c', 0], ['#e9e2d2', 2]], CARI = [];
    const carArt = i => CARI[i] || (CARI[i] = (() => { const [col, ty] = CARS[i], [k, x] = mk(66, 26), dk = mixc(col, '#0c0a1a', .42), lt = mixc(col, '#ffffff', .35); x.imageSmoothingEnabled = true; const top = ty === 2 ? 2 : 5;
      x.fillStyle = lg(x, 0, top, 0, 22, [lt, col, dk]); x.beginPath(); if (ty === 2) { x.moveTo(3, 20); x.lineTo(3, 5); x.quadraticCurveTo(3, 2, 7, 2); x.lineTo(44, 2); x.quadraticCurveTo(51, 4, 56, 11); x.lineTo(62, 13); x.lineTo(63, 20); } else { x.moveTo(2, 20); x.lineTo(3, 13); x.lineTo(13, 11.5); x.quadraticCurveTo(20, 5, 26, 5); x.lineTo(38, 5); x.quadraticCurveTo(44, 6, 50, 12); x.lineTo(61, 14); x.lineTo(64, 20); } x.closePath(); x.fill();
      x.fillStyle = '#1b2038'; x.beginPath(); if (ty === 2) { x.moveTo(7, 5); x.lineTo(43, 5); x.lineTo(51, 11); x.lineTo(7, 11); } else { x.moveTo(17, 11.5); x.quadraticCurveTo(22, 7, 27, 7); x.lineTo(37, 7); x.quadraticCurveTo(42, 8, 46, 12); } x.closePath(); x.fill(); x.fillStyle = 'rgba(160,190,255,.35)'; x.fillRect(ty === 2 ? 9 : 22, 7.5, 6, 2); x.fillStyle = col; x.fillRect(30, 5, 1.5, 7); if (ty === 2) x.fillRect(18, 4, 1.5, 8);
      if (ty === 1) { x.fillStyle = '#ffe9a0'; x.fillRect(27, 2, 9, 3); x.fillStyle = '#c9862a'; x.fillRect(27, 4, 9, 1); }
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(3, 18, 60, 2); for (const wx of [14, 51]) { el(x, wx, 20, 5, 5, '#0d0c14'); el(x, wx, 20, 2.4, 2.4, '#8f95a8'); } x.fillStyle = '#ff4a3a'; x.fillRect(2, 14, 2, 3); x.fillStyle = '#fff4cf'; x.fillRect(61, 15, 2.5, 2.5); return k; })());
    let nearCar = null, nearT = rand(1.6, 3.2);"""),
(r"""    const HSID = String(2 + Math.floor(Math.random() * 9)).padStart(2, '0'); let HP3 = null, HPB = null; staffParts(HSID, 120, p => { HP3 = p; });""", r"""    const HSID = TST && TST.staff ? String(TST.staff).padStart(2, '0') : String(2 + Math.floor(Math.random() * 9)).padStart(2, '0'); let HP4 = null, HPB = null, HBIG = null; staffParts(HSID, 160, p => { HP4 = p; });"""),
(r"""    let t = 0, phase = 'load', idx = -1, buses = [], done = false, result = null, pending = null, nextAt = C.MEMORY_DURATION, boardBus = null, flash = 0, missT = -1;""", r"""    let t = 0, phase = 'load', idx = -1, buses = [], done = false, result = null, pending = null, nextAt = C.MEMORY_DURATION, boardBus = null, flash = 0, missT = -1;
    /* 연출 상태: rt = 연출 시계(초), sent = 지나 보낸 버스 수, endT = 결과가 정해진 뒤 흐른 초 */
    let rt = 0, sent = 0, sentT = 9, endT = 0, endAt = 0, over2 = false, saidT = 0, said = '', foldT = -1, waitS = 0, missBus = null, bisT = 9, bisKey = '', whyTxt = '';
    const ENDS = { win: 2.9, wrong: 2.75, miss: 2.7, time: 2.7 };"""),
(r"""      if (st === 'STOPPED') { b.dip = 1; SND.brake(); SND.door(true); lset(b.eng, b.M.electric ? .004 : .014, .2); lfreq(b.eng, b.M.electric ? 300 : 38); }""", r"""      if (st === 'STOPPED') { b.dip = 1; SND.brake(); SND.door(true); lset(b.eng, b.M.electric ? .004 : .014, .2); lfreq(b.eng, b.M.electric ? 300 : 38); stopFx(b); }"""),
(r"""      if (st === 'DEPARTING') { b.v = 0; lset(b.eng, b.M.electric ? .016 : .04, .2); lfreq(b.eng, b.M.electric ? 700 : 70); if (!done && b === buses[buses.length - 1] && idx < list.length - 1) nextAt = t + GAP; }""", r"""      if (st === 'DEPARTING') { b.v = 0; lset(b.eng, b.M.electric ? .016 : .04, .2); lfreq(b.eng, b.M.electric ? 700 : 70); if (!done && b === buses[buses.length - 1] && idx < list.length - 1) nextAt = t + GAP; goFx(b); }"""),
(r"""    const failText = { wrong: b => `${b.no}번 버스에 올라탔습니다.\n집에 가는 버스는 ${tgt}번이었습니다.`, miss: () => `${tgt}번 버스를 그냥 보냈습니다.\n다음 차는 40분 뒤입니다.` };
    const board = () => {
      if (done || c.over || phase !== 'play') return;
      const b = buses.find(boardable); if (!b) return;
      done = true; boardBus = b;
      if (b.isTarget) { result = 'win'; c.pause(true); b.st = 'BOARDED'; b.t = 0; H.pose = 'walk'; H.target = 'win'; sfx.ok(); }
      else if (C.FAIL_ON_WRONG_BUS) { result = 'wrong'; c.pause(true); b.st = 'BOARDED'; b.t = 0; H.pose = 'walk'; H.target = 'wrong'; }
    };
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) board(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (C.ENABLE_KEYBOARD && !e.repeat) board(); } });""", r"""    const failText = { wrong: b => `${b.no}번 버스에 올라탔습니다.\n집에 가는 버스는 ${tgt}번이었습니다.`, miss: () => `${tgt}번 버스를 그냥 보냈습니다.\n다음 차는 40분 뒤입니다.`, time: () => `제한 시간 안에 버스를 타지 못했습니다.\n집에 가는 버스는 ${tgt}번이었습니다.` };
    const board = () => {
      if (done || c.over || phase !== 'play') return;
      const b = buses.find(boardable); if (!b) return;
      done = true; boardBus = b; waitS = Math.max(0, t - C.MEMORY_DURATION);
      if (b.isTarget) { result = 'win'; c.pause(true); b.st = 'BOARDED'; b.t = 0; H.pose = 'walk'; H.target = 'win'; }
      else if (C.FAIL_ON_WRONG_BUS) { result = 'wrong'; c.pause(true); b.st = 'BOARDED'; b.t = 0; H.pose = 'walk'; H.target = 'wrong'; }
      if (result === 'win') sfx.ok(); else sfx.tap(); boardFx(b); endBegin(result);
    };
    /* 결과가 정해지면: 남은 말풍선 · 지나가는 차 치우기, 입력 막기(done), 끝 장면 시계 시작 */
    const endBegin = r => { endT = 0; endAt = performance.now(); saidT = 0; root.classList.add('bs-fin'); lset(amb, .006, .4); };
    const endStep = () => { if (!done || over2) return; const n = performance.now(); endT += Math.min(.12, Math.max(0, n - endAt) / 1000); endAt = n; if (endT < ENDS[result]) return; over2 = true;
      whyTxt = result === 'win' ? '집으로 출발!' : result === 'wrong' ? failText.wrong(boardBus) : result === 'miss' ? failText.miss() : failText.time(); window.__busLast = { st: result === 'win' ? 'won' : 'fail', map: BGS.indexOf(bgId), why: whyTxt, relax: !!c.relax, t: +t.toFixed(2), kind: result };
      if (result === 'win') c.win(); else c.fail(whyTxt); };
    /* 제한 시간이 끝나는 순간: 공통 처리보다 먼저 잡아 이 업무의 끝 장면을 보여 줌(탑승 · 놓침이 먼저 정해졌으면 그대로) */
    const timeCheck = () => { if (done || c.over || phase === 'load' || c.limit - c.elapsed() > 60) return; done = true; result = 'time'; c.pause(true); hidden = true; foldT = 9; H.pose = 'sad'; SND.miss(); endBegin('time'); };
    /* 탈 수 없을 때 누르면 직원이 한마디(시간 · 결과에는 영향 없음) */
    const sayNo = () => { if (done || c.over || phase === 'load' || saidT > .75) return; const s = phase === 'memory' ? '번호부터 외우자!' : buses.some(b => b.st === 'APPROACHING') ? '아직 안 섰어!' : buses.some(b => b.st === 'DOOR_CLOSING') ? '문이 닫혔어!' : buses.some(b => b.st === 'DEPARTING' && b.t < .6) ? '벌써 떠났어!' : '아직 버스가 없어!'; said = s; saidT = 1; SND.nope(); FXL.ring(H.x * 2, 372, 34, 'white', 3, .3); FXL.burst(H.x * 2, 330, N_(5), { c: ['white', 'gold'], ang: -1.57, spread: 1, sp: 70, g: 60, life: .35, s: 2 }); };
    const press = e => { if (e) { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / Math.max(1, r.width) * 852, y = (e.clientY - r.top) / Math.max(1, r.height) * 548; if (!done && phase !== 'load' && isFinite(x)) { FXL.ring(x, y, 22, 'white', 3, .28); FXL.flare(x, y, 26, 'gold', .2, .6); } } if (!done && !(phase === 'play' && buses.some(boardable))) sayNo(); board(); };
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) press(e); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (C.ENABLE_KEYBOARD && !e.repeat) press(); } });

    /* ---------- 버스마다 똑같이 나오는 효과(정답 여부를 보지 않음) ---------- */
    const oxOf = b => (b.x - b.M.front) * 2;
    const kickUp = (b, n, spd) => { const x0 = oxOf(b), W = b.M.w * 2; for (let i = 0; i < n; i++) { const x = x0 + Math.max(200, W * (.45 + Math.random() * .6)), y = 452 + Math.random() * 8, k = Math.random(); if (x < -20 || x > 890) continue;
      if (KICK === 'rain') { FXL.put({ k: 'ink', c: k < .5 ? '#d6e8ff' : '#9fbce8', x, y, vx: 40 + spd * (.1 + k * .5), vy: -50 - Math.random() * 130, g: 520, s: 1 + k * 1.6, life: .5, a: .85 }); if (k < .3) mist(x, y, { vx: 50 + spd * .3, vy: -26, s: 10, gr: 60, a: .34, c: '196,216,250', life: .8 }); }
      else if (KICK === 'snow') { FXL.put({ k: 'snow', x, y, vx: 30 + spd * (.05 + k * .35), vy: -40 - Math.random() * 120, g: 70, drag: 1.2, s: 2 + k * 3.4, life: 1.2, vr: 3 }); if (k < .6) mist(x, y, { vx: 40 + spd * .25, vy: -24, s: 13, gr: 64, a: .55, c: '244,248,255', life: 1 }); }
      else if (KICK === 'fog') { if (k < .6) mist(x, y - 6, { vx: 30 + spd * .22, vy: -14, s: 16, gr: 70, a: .3, c: '220,220,240', life: 1.3 }); else FXL.put({ k: 'leaf', c: pick(TOD.leaf), x, y, vx: 30 + spd * k * .3, vy: -40 - Math.random() * 90, g: 70, drag: .8, s: 3 + k * 2, life: 1.3, vr: 6, sway: 24 }); }
      else { FXL.put({ k: 'leaf', c: pick(TOD.leaf), x, y, vx: 30 + spd * (.06 + k * .34), vy: -50 - Math.random() * 130, g: 80, drag: .9, s: 3.2 + k * 2.6, life: 1.5, r: k * 6, vr: 8, sway: 30 }); if (k < .16) mist(x, y, { vx: 40 + spd * .2, vy: -12, s: 9, gr: 40, a: .2, c: '216,200,190', life: .7 }); } } };
    const stopFx = b => { const x0 = oxOf(b); shake(1.6); SND.hiss(); for (const [wx] of b.M.wheels) for (let i = 0; i < N_(9); i++) mist(x0 + wx * 2 + (Math.random() - .5) * 70, 456 + Math.random() * 6, { vx: (Math.random() - .4) * 190, vy: -4 - Math.random() * 20, s: 6 + Math.random() * 9, gr: 34 + Math.random() * 26, a: .16 + Math.random() * .16, life: .7 + Math.random() * .6 });
      for (let i = 0; i < N_(8); i++) mist(x0 + b.M.doors[0][0] * 2 + 16 + Math.random() * 30, 450, { vx: (Math.random() - .5) * 60, vy: -8 - Math.random() * 14, s: 8, gr: 36, a: .34, life: .7 }); FXL.flare(x0 + (b.M.doors[0][0] + b.M.doors[0][2]), 400, 70, 'gold', .4, .5); bisT = 0; };
    const goFx = b => { sent++; sentT = 0; SND.gust(); const x0 = oxOf(b), tx0 = x0 + b.M.tail[0][0] * 2; for (let i = 0; i < N_(8); i++) mist(Math.min(846, tx0) - 8, 448, { vx: 20 + Math.random() * 60, vy: -10 - Math.random() * 22, s: 8, gr: 44, a: .36, c: '206,206,220', life: 1 }); };
    const boardFx = b => { const d = b.M.doors[0], x = oxOf(b) + d[0] + d[2], y = (GROUND - b.M.ground + (d[1] + d[3]) / 2) * 2; FXL.ring(x, y, 60, 'gold', 6, .4); FXL.flare(x, y, 80, 'gold', .4, .8); FXL.burst(x, y, N_(12), { c: ['gold', 'white'], sp: 150, g: 80, life: .45, s: 2.4 }); SND.slide(); };
    const busFx = (b, dt) => { const u = Math.min(1, b.t / TA), spd = b.st === 'APPROACHING' ? DIST * 2 * (1 - u) / TA : b.st === 'DEPARTING' ? b.v : 0; b.spd = spd; if (b.st === 'APPROACHING' && !b.gu) { b.gu = true; SND.gust(); }
      if (spd < 50) return; b.em = (b.em || 0) + dt * Math.min(1, spd / 380) * (RM ? 18 : 62); const n = Math.floor(b.em); b.em -= n; kickUp(b, n, spd);
      if (!RM && spd > 160 && Math.random() < dt * 16) FXL.put({ k: 'streak', c: 'white', x: oxOf(b) + b.M.w * 2 + Math.random() * 60, y: 330 + Math.random() * 110, vx: -spd * 1.1, vy: 0, s: 1.6, life: .3, a: .3 }); };"""),
(r"""    const R = Math.round;
    const glow = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const txt = (s, x, y, size, col, al = 'center', w = 400) => { g.font = `${w} ${size}px 'Galmuri Display','Malgun Gothic',sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const ledDraw = (q, no, x0, y0, w, hh, col, pitch, a = 1) => {
      const n = no.length, dw = 5 * pitch, gap = pitch, ds = pitch * .75, tw = n * dw + (n - 1) * gap - (pitch - ds);
      const sx0 = x0 + Math.round((w - tw) / 2 * 2) / 2, sy0 = y0 + Math.round((hh - 7 * pitch + (pitch - ds)) / 2 * 2) / 2;
      q.fillStyle = 'rgba(255,170,60,.08)'; for (let yy = 0; yy < 7; yy++) for (let gx = sx0 - Math.floor((sx0 - x0) / pitch) * pitch; gx + ds <= x0 + w; gx += pitch) q.fillRect(gx, sy0 + yy * pitch, ds, ds);
      [...no].forEach((ch, i) => { const F = BUS_LED_FONT[ch]; if (!F) return; const bx = sx0 + i * (dw + gap);
        q.globalAlpha = .28 * a; q.fillStyle = col; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch - pitch * .2, sy0 + yy * pitch - pitch * .2, ds + pitch * .4, ds + pitch * .4); }));
        q.globalAlpha = a; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch, sy0 + yy * pitch, ds, ds); }));
        q.globalAlpha = a * .9; q.fillStyle = '#fff6dc'; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch, sy0 + yy * pitch, pitch * .25, pitch * .25); })); q.globalAlpha = 1; });
    };
    /* 외우기 카드(진짜 교통카드 안내 화면처럼) */
    const mq = memCv.getContext('2d'); mq.fillStyle = '#07080c'; mq.fillRect(0, 0, 116, 40); ledDraw(mq, tgt, 2, 2, 112, 36, '#ffb02e', 4);
    const pax = (b, ox, oy) => {
      b.pax.forEach(p => { const [x0, y0, x1, y1] = p.w, px = R(ox + x0 + (x1 - x0) * p.ox), bob = C.ENABLE_PASSENGER_ANIMATION ? R(Math.sin(t * 2 + p.ph) * .5) : 0;
        const hy = R(oy + (p.stand ? y0 + 2 : y1 - 8)) + bob;
        g.fillStyle = p.shirt; g.fillRect(px - 3, hy + 4, 7, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + 2, hy + 4, 2, 9);
        g.fillStyle = '#e9c3a0'; g.fillRect(px - 1, hy, 4, 4); g.fillStyle = p.hair; g.fillRect(px - 1, hy - 1, 4, 2); g.fillRect(px - 1, hy, 1, 2);
        if (p.stand) { g.fillStyle = p.shirt; g.fillRect(px + 3, hy - 3, 1, 7); g.fillStyle = '#e9c3a0'; g.fillRect(px + 3, hy - 4, 1, 1); }
        if (p.phone) { g.fillStyle = '#9fd8ff'; g.fillRect(px + 2, hy + 5, 1, 2); } });
      const d = b.M.driver; if (d) { const x = R(ox + d[0]), y = R(oy + d[1]); g.fillStyle = '#2b3a55'; g.fillRect(x - 3, y + 4, 7, 8); g.fillStyle = '#e9c3a0'; g.fillRect(x - 1, y, 4, 4); g.fillStyle = '#1f2a40'; g.fillRect(x - 2, y - 1, 6, 2); g.fillRect(x - 2, y - 2, 4, 1); }
    };""", r"""    /* 빛(미리 구운 둥근 조각을 붙임, 도트 좌표) */
    const glow = (x, y, r, col, a) => { const k = col.slice(5, -3); g.globalAlpha = Math.max(0, Math.min(1, a)); g.imageSmoothingEnabled = true; g.drawImage(glw(k), x - r, y - r, r * 2, r * 2); g.imageSmoothingEnabled = false; g.globalAlpha = 1; };
    const lit = (rgb, x, y, r, a) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.drawImage(glw(rgb), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };   /* 852 좌표 */
    const ledDraw = (q, no, x0, y0, w, hh, col, pitch, a = 1) => {
      const n = no.length, dw = 5 * pitch, gap = pitch, ds = pitch * .75, tw = n * dw + (n - 1) * gap - (pitch - ds);
      const sx0 = x0 + Math.round((w - tw) / 2 * 2) / 2, sy0 = y0 + Math.round((hh - 7 * pitch + (pitch - ds)) / 2 * 2) / 2;
      q.fillStyle = 'rgba(255,170,60,.08)'; for (let yy = 0; yy < 7; yy++) for (let gx = sx0 - Math.floor((sx0 - x0) / pitch) * pitch; gx + ds <= x0 + w; gx += pitch) q.fillRect(gx, sy0 + yy * pitch, ds, ds);
      [...no].forEach((ch, i) => { const F = BUS_LED_FONT[ch]; if (!F) return; const bx = sx0 + i * (dw + gap);
        q.globalAlpha = .28 * a; q.fillStyle = col; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch - pitch * .2, sy0 + yy * pitch - pitch * .2, ds + pitch * .4, ds + pitch * .4); }));
        q.globalAlpha = a; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch, sy0 + yy * pitch, ds, ds); }));
        q.globalAlpha = a * .9; q.fillStyle = '#fff6dc'; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch, sy0 + yy * pitch, pitch * .25, pitch * .25); })); q.globalAlpha = 1; });
    };
    /* 전광판 번호판 한 장: 번호 · 색 · 도트 크기. 버스마다 한 번만 구움 */
    const ledBox = (no, col, pitch, w, hh, rim) => spr(w + 12, hh + 12, 6, 6, q => { rr(q, -5, -5, w + 10, hh + 10, 7, lg(q, 0, -5, 0, hh + 5, ['#5a6076', '#2a2e40', '#171a28'])); rr(q, -3.5, -3.5, w + 7, hh + 7, 5.5, null, rim || 'rgba(255,255,255,.16)', rim ? 3 : 1); rr(q, 0, 0, w, hh, 3, '#07070b'); if (no) ledDraw(q, no, 2, 2, w - 4, hh - 4, col || '#ffb02e', pitch); else { q.fillStyle = 'rgba(255,170,60,.09)'; for (let y = 4; y < hh - 4; y += pitch) for (let x = 4; x < w - 4; x += pitch) q.fillRect(x, y, pitch * .75, pitch * .75); } q.fillStyle = 'rgba(255,255,255,.05)'; q.beginPath(); q.moveTo(0, 0); q.lineTo(w * .4, 0); q.lineTo(w * .24, hh); q.lineTo(0, hh); q.fill(); });
    const pax = (b, ox, oy) => {
      b.pax.forEach(p => { const [x0, y0, x1, y1] = p.w, px = R(ox + x0 + (x1 - x0) * p.ox), bob = C.ENABLE_PASSENGER_ANIMATION ? R(Math.sin(t * 2 + p.ph) * .5) : 0;
        const hy = R(oy + (p.stand ? y0 + 2 : y1 - 8)) + bob;
        g.fillStyle = p.shirt; g.fillRect(px - 3, hy + 4, 7, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + 2, hy + 4, 2, 9);
        g.fillStyle = '#e9c3a0'; g.fillRect(px - 1, hy, 4, 4); g.fillStyle = p.hair; g.fillRect(px - 1, hy - 1, 4, 2); g.fillRect(px - 1, hy, 1, 2);
        if (p.stand) { g.fillStyle = p.shirt; g.fillRect(px + 3, hy - 3, 1, 7); g.fillStyle = '#e9c3a0'; g.fillRect(px + 3, hy - 4, 1, 1); }
        if (p.phone) { g.fillStyle = '#9fd8ff'; g.fillRect(px + 2, hy + 5, 1, 2); } });
      const d = b.M.driver; if (d) { const x = R(ox + d[0]), y = R(oy + d[1]); g.fillStyle = '#2b3a55'; g.fillRect(x - 3, y + 4, 7, 8); g.fillStyle = '#e9c3a0'; g.fillRect(x - 1, y, 4, 4); g.fillStyle = '#1f2a40'; g.fillRect(x - 2, y - 1, 6, 2); g.fillRect(x - 2, y - 2, 4, 1); }
    };"""),
(r"""    const busDraw = (b, layer) => {
      const M = b.M, I = IM.bus[b.L.modelId]; if (!I.body) return; const ox = R(b.x - M.front), oy = GROUND - R(M.ground) + (b.dip > .35 ? 1 : 0);
      if (layer === 'shadow') { g.fillStyle = 'rgba(8,6,18,.42)'; g.fillRect(ox + R(M.front) - 2, GROUND - 2, M.w - R(M.front) + 1, 4); g.fillStyle = 'rgba(8,6,18,.22)'; g.fillRect(ox + R(M.front) - 6, GROUND - 3, M.w - R(M.front) + 10, 6);
        if (C.ENABLE_ROAD_REFLECTION) { const a = weather === 'rain' ? .2 : weather === 'snow' ? .05 : .09; g.save(); g.beginPath(); g.rect(0, GROUND + 2, AW, AH); g.clip(); g.globalAlpha = a; g.translate(0, GROUND * 2 + 4); g.scale(1, -1); g.drawImage(I.body, ox, oy); g.restore(); }
        return; }
      if (layer === 'back') { if (I.inside) g.drawImage(I.inside, ox, oy); pax(b, ox, oy); return; }
      if (layer === 'front') {
        const W = M.wheel_img, n = W.n, rot = C.ENABLE_WHEEL_ANIMATION ? b.dist / Math.max(1, M.wr) : 0, fr = ((Math.floor(rot / (W.period * Math.PI / 180) * 8) % 8) + 8) % 8;
        if (I.wheel) M.wheels.forEach(([wx, wy]) => g.drawImage(I.wheel, fr * n, 0, n, n, R(ox + wx - W.c[0]), R(oy + wy - W.c[1]) - (b.dip > .35 ? 1 : 0), n, n));
        g.drawImage(I.body, ox, oy); doors(b, ox, oy);
        if (C.ENABLE_LED_DISPLAY) { const L = M.led; g.fillStyle = '#050507'; g.fillRect(ox + L.x + 1, oy + L.y + 1, L.w - 2, L.h - 2); ledDraw(g, b.no, ox + L.x + 1, oy + L.y + 1, L.w - 2, L.h - 2, M.led_color, 2); }
        /* 등: 전조등 · 브레이크등 · 방향지시등 */
        g.globalCompositeOperation = 'lighter';
        if (C.ENABLE_HEADLIGHTS) { const [hx, hy] = M.head; glow(ox + hx, oy + hy, 7, 'rgba(255,236,190,A)', .9);
          const gr = g.createLinearGradient(ox + hx, 0, ox + hx - 70, 0); gr.addColorStop(0, 'rgba(255,230,170,.22)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(ox + hx, oy + hy - 1); g.lineTo(ox + hx - 70, GROUND + 6); g.lineTo(ox + hx - 70, GROUND - 14); g.closePath(); g.fill();
          if (C.ENABLE_ROAD_REFLECTION) { g.fillStyle = `rgba(255,220,150,${weather === 'rain' ? .32 : .12})`; for (let k = 0; k < 7; k++) g.fillRect(R(ox + hx - 1 + Math.sin(t * 9 + k) * (weather === 'rain' ? 1 : 0)), GROUND + 3 + k * 3, 2, 2); } }
        const braking = C.ENABLE_BRAKE_LIGHTS && (b.st === 'APPROACHING' && b.t / TA > .32 || b.st === 'STOPPED' || b.st === 'DOOR_CLOSING' || b.st === 'BOARDED');
        const [t0, t1] = M.tail; g.fillStyle = braking ? 'rgba(255,60,50,.95)' : 'rgba(170,30,30,.5)'; g.fillRect(R(ox + t0[0]) - 2, R(oy + t0[1]), 2, Math.max(2, R(t1[1] - t0[1])));
        if (braking) glow(ox + t0[0], oy + (t0[1] + t1[1]) / 2, 9, 'rgba(255,50,40,A)', .5);
        if (C.ENABLE_TURN_SIGNALS && b.sig && Math.floor(t * 3) % 2 === 0) { glow(ox + M.indf[0], oy + M.indf[1], 5, 'rgba(255,170,40,A)', .9); glow(ox + M.indr[0], oy + M.indr[1], 5, 'rgba(255,170,40,A)', .9); }
        M.markers && M.markers.forEach(([mx, my]) => glow(ox + mx, oy + my, 2, 'rgba(255,170,60,A)', .5));
        g.globalCompositeOperation = 'source-over';
        /* 카드 단말기 초록 불 · 잘못 탔을 때 붉은 경고 */
        if (b === boardBus && H.cardT > 0) { const [cx, cy] = M.card; g.globalCompositeOperation = 'lighter'; glow(ox + cx, oy + cy, 8, 'rgba(90,255,140,A)', Math.min(1, H.cardT * 2)); g.globalCompositeOperation = 'source-over'; }
        if (b === boardBus && result === 'wrong' && flash > 0) { const L = M.led; g.strokeStyle = `rgba(255,70,60,${Math.min(1, flash * 2).toFixed(2)})`; g.lineWidth = 1; g.strokeRect(ox + L.x - .5, oy + L.y - .5, L.w + 1, L.h + 1); }
        /* 탑승? 안내(모든 정차 버스에 똑같이) */
        if (b.st === 'STOPPED' && !done) { const d = M.doors[0], px = R(ox + (d[0] + d[2]) / 2), py = R(oy + M.roof) - 14 + R(Math.sin(t * 6) * 1);
          g.fillStyle = '#2a2440'; g.fillRect(px - 21, py - 7, 42, 14); g.fillStyle = '#fbf6e9'; g.fillRect(px - 20, py - 6, 40, 12); g.fillStyle = '#2a2440'; g.fillRect(px - 2, py + 6, 4, 2); g.fillRect(px - 1, py + 8, 2, 1);
          txt('탑승?', px, py, 9, '#2a2440', 'center', 700);
          const pr = 1 - b.t / b.stopDur; g.fillStyle = '#ffb02e'; g.fillRect(px - 20, py + 5, R(40 * Math.max(0, pr)), 1);
          g.fillStyle = 'rgba(20,16,40,.78)'; g.fillRect(px - 25, py + 10, 50, 7); txt('클릭 또는 SPACE', px, py + 13.5, 5.5, '#fbf6e9'); }
      }
    };
    const heroDraw = () => { if (!H.show) return; const pose = H.pose === 'walk' ? 'walk' : H.pose, f = H.pose === 'walk' ? Math.floor(H.walkT * 8) % 2 : 0;
      const x = R(H.x - 8), y = R(H.y - 38), up = pose === 'happy' ? Math.abs(Math.sin(t * 10)) * 9 : pose === 'surprised' ? 3 : 0, dn = pose === 'sad' ? 2 : 0;
      const BM = boardBus && boardBus.M, bk = BM ? Math.max(0, Math.min(1, (H.x - 98) / 19)) : 0, fl = BM ? Math.min(BM.floor, BM.ground - 4) : 0, fy = BM ? Math.max(H.climbing ? H.y : 0, FEET + (GROUND - R(BM.ground) + fl - FEET) * bk) : H.y;
      if (BM && !HPB) staffParts(HSID, Math.min(120, Math.floor((fl - BM.doors[0][1]) * 3) - 4), p => { HPB = p; });
      if (!H.inBus) { g.fillStyle = 'rgba(10,8,20,.35)'; g.beginPath(); g.ellipse(H.x, fy, 10, 2.4, 0, 0, 7); g.fill(); }
      if (HP3) { const P2 = H.inBus && HPB || HP3, wk = pose === 'walk', ox = R(H.x * 3), oy = R(fy * 3 - Math.min(up, H.inBus ? 3 : 9)); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y - (wk && f ? 5 : 0)); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y - (wk && !f ? 5 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + dn - (wk && f ? 1 : 0)); g.setTransform(3, 0, 0, 3, 0, 0); }
      if (pose === 'surprised' && !H.inBus) { g.fillStyle = '#fbf6e9'; g.fillRect(x + 6, y - 11, 5, 9); g.fillStyle = '#d8453a'; g.fillRect(x + 7, y - 10, 3, 5); g.fillRect(x + 7, y - 4, 3, 1); }
      if (pose === 'sad') { g.fillStyle = '#9fd0ff'; g.fillRect(x + 17, y + 6, 1, 2); g.fillRect(x + 16, y + 8, 2, 1); }
      if (pose === 'look' && buses.some(b => b.st === 'APPROACHING')) { g.fillStyle = '#ffd84a'; [[16, 0], [18, 3], [17, -3]].forEach(([dx, dy]) => g.fillRect(x + dx, y + 4 + dy, 2, 1)); }
      if (H.spark > 0) { g.fillStyle = `rgba(255,236,140,${Math.min(1, H.spark).toFixed(2)})`; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + t * 2, r = 12 + (1 - H.spark) * 8; g.fillRect(R(H.x + Math.cos(a) * r), R(H.y - 16 + Math.sin(a) * r), 1, 1); } }
    };""", r"""    /* 화살표 말풍선 '탑승?' (모든 정차 버스에 똑같이, 한 번 구움) */
    const ASK = spr(150, 88, 75, 82, q => { rr(q, -61, -72, 122, 50, 11, 'rgba(8,6,20,.4)'); q.beginPath(); q.moveTo(-9, -26); q.lineTo(9, -26); q.lineTo(0, -12); q.closePath(); q.fillStyle = INK; q.fill(); rr(q, -62, -76, 124, 52, 11, lg(q, 0, -76, 0, -24, ['#fffdf4', '#f4e7c6']), INK, 3); q.beginPath(); q.moveTo(-6, -26); q.lineTo(6, -26); q.lineTo(0, -17); q.closePath(); q.fillStyle = '#f4e7c6'; q.fill(); tx(q, '탑승?', 0, -61, 20, INK, 'center', 900); tx(q, '클릭 또는 SPACE', 0, -42.5, 12, '#6a5a3c', 'center', 800); });
    /* 차 밑 그림자: 네 가장자리가 부드럽게 사라지는 조각을 차 길이에 맞춰 붙임 */
    const SHD = spr(240, 18, 0, 0, q => { q.fillStyle = lg(q, 0, 0, 0, 18, ['rgba(8,6,18,0)', [.35, 'rgba(8,6,18,.6)'], [.6, 'rgba(8,6,18,.5)'], 'rgba(8,6,18,0)']); q.fillRect(0, 0, 240, 18); q.globalCompositeOperation = 'destination-in'; q.fillStyle = lg(q, 0, 0, 240, 0, ['rgba(0,0,0,0)', [.05, '#000'], [.95, '#000'], 'rgba(0,0,0,0)']); q.fillRect(0, 0, 240, 18); }, 1);
    const busDraw = (b, layer) => {
      const M = b.M, I = IM.bus[b.L.modelId]; if (!I.body) return; const ox = R(b.x - M.front), oy = GROUND - R(M.ground) + (b.dip > .35 ? 1 : 0), X = ox * 2, Y = oy * 2;
      if (layer === 'shadow') { g.imageSmoothingEnabled = true; g.drawImage(SHD.k, ox + R(M.front) - 5, GROUND - 4, M.w - R(M.front) + 9, 9); g.imageSmoothingEnabled = false;
        if (C.ENABLE_ROAD_REFLECTION) { const a = weather === 'rain' ? .34 : weather === 'snow' ? .08 : .13, yR = GROUND * 2 + 4; g.save(); g.globalAlpha = a; g.translate(0, yR); g.scale(1, -1); if (weather === 'rain') for (let s = 0; s < 6; s++) { const sy = Math.max(0, R(M.ground) - 7 - s * 8); g.drawImage(I.body, 0, sy, M.w, 8, ox + R(Math.sin(rt * 5 + s * 1.6) * (1 + s * .3) * 4) / 4, oy + sy, M.w, 8); } else g.drawImage(I.body, 0, 14, M.w, R(M.ground) - 14, ox, oy + 14, M.w, R(M.ground) - 14); g.restore(); }
        return; }
      if (layer === 'back') { if (I.inside) g.drawImage(I.inside, ox, oy); pax(b, ox, oy); return; }
      if (layer === 'front') {
        const W = M.wheel_img, n = W.n, rot = C.ENABLE_WHEEL_ANIMATION ? b.dist / Math.max(1, M.wr) : 0, fr = ((Math.floor(rot / (W.period * Math.PI / 180) * 8) % 8) + 8) % 8;
        if (I.wheel) M.wheels.forEach(([wx, wy]) => g.drawImage(I.wheel, fr * n, 0, n, n, R(ox + wx - W.c[0]), R(oy + wy - W.c[1]) - (b.dip > .35 ? 1 : 0), n, n));
        g.drawImage(I.body, ox, oy); doors(b, ox, oy);
        if (C.ENABLE_LED_DISPLAY) { const L = M.led; g.fillStyle = '#050507'; g.fillRect(ox + L.x + 1, oy + L.y + 1, L.w - 2, L.h - 2);
          if (!b.led) { const [k, q] = mk((L.w - 2) * 4, (L.h - 2) * 4); q.scale(4, 4); ledDraw(q, b.no, 0, 0, L.w - 2, L.h - 2, M.led_color, 2); b.led = k; b.lrgb = h2r(M.led_color).join(','); }
          g.drawImage(b.led, R((ox + L.x + 1) * 4) / 4, R((oy + L.y + 1) * 4) / 4, L.w - 2, L.h - 2); }
        /* ---- 등 · 빛(852 좌표, 더하기 합성): 전조등 · 노면에 비친 빛 · 후미등 · 방향지시등 · 문에서 쏟아지는 빛 ---- */
        css(); g.globalCompositeOperation = 'lighter'; const wet = weather === 'rain' ? 1 : weather === 'fog' || weather === 'snow' ? .6 : .38, [hx, hy] = M.head, HX = X + hx * 2, HY = Y + hy * 2, sp = b.spd || 0;
        lit(b.lrgb, X + (M.led.x + M.led.w / 2) * 2, Y + (M.led.y + M.led.h / 2) * 2, 74, .16);
        if (C.ENABLE_HEADLIGHTS) { const fl = .94 + .06 * Math.sin(rt * 31); g.globalAlpha = (weather === 'fog' ? 1 : weather === 'rain' ? .95 : .82) * fl; blit(BEAM, HX, HY); g.globalAlpha = 1; lit('255,240,206', HX, HY, 26, .95); lit('255,226,170', HX, HY, 60 + sp * .05, .34 + sp * .0004); FXL.spr(g, 'star', 'white', HX, HY, 13 + Math.sin(rt * 6) * 1.5, .75);
          if (C.ENABLE_ROAD_REFLECTION) { g.globalAlpha = .55 + wet * .4; blit(POOL, HX - 86, 474, 1); g.globalAlpha = wet * .85; blit(STREAKV('255,230,176'), HX - 2 + (weather === 'rain' ? Math.sin(rt * 9) * 1.4 : 0), 462, 1.25, .95); g.globalAlpha = 1; } }
        const braking = C.ENABLE_BRAKE_LIGHTS && (b.st === 'APPROACHING' && b.t / TA > .32 || b.st === 'STOPPED' || b.st === 'DOOR_CLOSING' || b.st === 'BOARDED');
        const [t0, t1] = M.tail, TX = X + t0[0] * 2, TY = Y + (t0[1] + t1[1]); g.fillStyle = braking ? 'rgba(255,60,50,.95)' : 'rgba(190,34,34,.6)'; g.fillRect(TX - 4, Y + t0[1] * 2, 4, Math.max(4, (t1[1] - t0[1]) * 2));
        if (TX < 900) { lit('255,46,36', TX, TY, braking ? 46 : 24, braking ? .72 : .4); g.globalAlpha = wet * (braking ? .95 : .45); blit(STREAKV('255,50,40'), TX - 3, 460, 1.3, .95); g.globalAlpha = 1; if (sp > 180) { g.globalAlpha = Math.min(.5, sp * .0009); g.drawImage(FXL.streak('red'), TX + Math.min(120, sp * .2), TY - 5, -Math.min(120, sp * .2), 10); g.globalAlpha = 1; } }
        if (C.ENABLE_TURN_SIGNALS && b.sig && Math.floor(t * 3) % 2 === 0) for (const p of [M.indf, M.indr]) { lit('255,170,40', X + p[0] * 2, Y + p[1] * 2, 24, .95); g.globalAlpha = wet * .6; blit(STREAKV('255,170,40'), X + p[0] * 2, 460, .9, .7); g.globalAlpha = 1; }
        M.markers && M.markers.forEach(([mx, my]) => lit('255,170,60', X + mx * 2, Y + my * 2, 7, .5));
        /* 창에서 새는 빛이 노면에 길게 */
        g.globalAlpha = .28 + wet * .3; for (const w of M.windows) if (w[1] < 25) { const wx = X + (w[0] + w[2]); if (wx < 880) blit(STREAKV('196,214,255'), wx, 462, 1.6, .5); } g.globalAlpha = 1;
        if (b.door > .02) M.doors.forEach(d => { const dx = X + d[0] + d[2], o = b.door, z = (d[2] - d[0]) / 20; g.globalAlpha = o * .95; blit(DOORL, dx, Y + d[3] * 2 - 4, z * (.7 + .3 * o), 1); const q0 = b === boardBus ? .25 : 1; lit('255,214,140', dx, Y + (d[1] + d[3]), 58, .3 * o * q0); lit('255,232,180', dx, Y + d[3] * 2 - 4, 28, .42 * o * q0); });
        g.globalCompositeOperation = 'source-over';
        /* 카드 단말기 초록 불 · 잘못 탔을 때 붉은 경고 */
        if (b === boardBus && H.cardT > 0) { const [cx, cy] = M.card; g.globalCompositeOperation = 'lighter'; lit('90,255,140', X + cx * 2, Y + cy * 2, 26, Math.min(1, H.cardT * 2)); g.globalCompositeOperation = 'source-over'; }
        if (b === boardBus && result === 'wrong' && H.pose === 'surprised' && Math.floor(endT * 7) % 2 === 0) { const L = M.led; rr(g, X + L.x * 2 - 2, Y + L.y * 2 - 2, L.w * 2 + 4, L.h * 2 + 4, 4, null, '#ff4a3c', 3.5); }
        /* 탑승? 안내(모든 정차 버스에 똑같이) */
        if (b.st === 'STOPPED' && !done) { const d = M.doors[0], px = X + d[0] + d[2], py = Y + M.roof * 2 + 2 + Math.sin(rt * 6) * 2.5, z = back(b.t / .16), pr = Math.max(0, 1 - b.t / b.stopDur);
          blit(ASK, px, py, z); if (b.t > .12) { rr(g, px - 52, py - 34, 104, 5, 2.5, 'rgba(27,23,48,.25)'); if (pr > .03) rr(g, px - 52, py - 34, 104 * pr, 5, 2.5, pr > .35 ? '#f0922a' : '#e2453a'); } }
        art();
      }
    };
    /* 말풍선(글자마다 한 번 구움) */
    const BUB = {}, bub = s => BUB[s] || (BUB[s] = (() => { const [, q0] = FXL.mk(4, 4); TF(q0, 16, 800); const w = q0.measureText(s).width + 24; return spr(w + 10, 48, w / 2 + 5, 44, q => { rr(q, -w / 2, -40, w, 30, 10, 'rgba(8,6,20,.35)'); q.beginPath(); q.moveTo(-8, -14); q.lineTo(8, -14); q.lineTo(0, -1); q.closePath(); q.fillStyle = INK; q.fill(); rr(q, -w / 2, -42, w, 30, 10, '#fffdf6', INK, 2.5); q.beginPath(); q.moveTo(-5, -14); q.lineTo(5, -14); q.lineTo(0, -6); q.closePath(); q.fillStyle = '#fffdf6'; q.fill(); tx(q, s, 0, -26.5, 16, INK, 'center', 800); }); })());
    const heroDraw = () => { if (!H.show) return; const pose = H.pose === 'walk' ? 'walk' : H.pose, f = H.pose === 'walk' ? Math.floor(H.walkT * 8) % 2 : 0;
      const up = pose === 'happy' ? Math.abs(Math.sin(t * 10)) * 9 : pose === 'surprised' ? 3 : 0, dn = pose === 'sad' ? 2 : 0;
      const BM = boardBus && boardBus.M, bk = BM ? Math.max(0, Math.min(1, (H.x - 98) / 19)) : 0, fl = BM ? Math.min(BM.floor, BM.ground - 4) : 0, fy = BM ? Math.max(H.climbing ? H.y : 0, FEET + (GROUND - R(BM.ground) + fl - FEET) * bk) : H.y;
      if (BM && !HPB) staffParts(HSID, Math.min(160, Math.floor((fl - BM.doors[0][1]) * 4) - 5), p => { HPB = p; });
      css(); if (!H.inBus) { el(g, H.x * 2, fy * 2, 22, 5, 'rgba(10,8,20,.38)'); if (weather === 'rain') { g.globalAlpha = .5; el(g, H.x * 2, fy * 2 + 1, 30, 6, null, 'rgba(210,226,255,.55)', 1); g.globalAlpha = 1; } }
      if (HP4) { const P2 = H.inBus && HPB || HP4, wk = pose === 'walk', ox = R(H.x * 4) + SHX, oy = R(fy * 4 - Math.min(up * 1.34, H.inBus ? 4 : 12)) + SHY; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y - (wk && f ? 6 : 0)); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y - (wk && !f ? 6 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + dn - (wk && f ? 1 : 0)); css(); }
      const hx = H.x * 2, top = fy * 2 - 84;
      if (pose === 'sad') { const k = (rt * 1.1) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#9fd8ff'; g.beginPath(); g.moveTo(hx + 26, top + 8 + k * 16); g.quadraticCurveTo(hx + 32, top + 19 + k * 16, hx + 26, top + 21 + k * 16); g.quadraticCurveTo(hx + 20, top + 19 + k * 16, hx + 26, top + 8 + k * 16); g.fill(); g.globalAlpha = 1; }
      if (!done && pose === 'look' && buses.some(b => b.st === 'APPROACHING')) for (const [a, r0] of [[-.5, 40], [-.1, 42], [.3, 40]]) ln(g, [[hx + Math.cos(a) * r0, top + 26 + Math.sin(a) * r0], [hx + Math.cos(a) * (r0 + 9), top + 26 + Math.sin(a) * (r0 + 9)]], '#ffd84a', 3.5);
      art(); };
    /* 직원 말 · 놀람 표시는 버스보다 앞에 */
    const heroTalk = () => { if (saidT > 0 && !done) { const k = 1 - saidT; blit(bub(said), Math.max(96, H.x * 2), 322, back(k / .16)); }
      if (H.pose === 'surprised') { const z = back((endT - .54) / .2); blit(BANG, H.x * 2 - 40, (H.y - 27) * 2, z); } };
    const BANG = spr(30, 48, 15, 44, q => { q.save(); q.rotate(-.12); pg(q, [[-8, -42], [8, -42], [4, -15], [-4, -15]], '#ff4a3c', '#fff', 3); el(q, 0, -6, 4.6, 4.6, '#ff4a3c', '#fff', 3); q.restore(); });"""),
(r"""      if (phase === 'memory') { const k = Math.min(1, t / C.MEMORY_DURATION); bar.style.transform = `scaleX(${1 - k})`;
        if (t >= C.MEMORY_DURATION && !hidden) { hidden = true; phase = 'play'; card.remove(); chip.classList.add('on'); } }""", r"""      if (phase === 'memory') { if (t >= C.MEMORY_DURATION && !hidden) { hidden = true; phase = 'play'; foldT = 0; CB = CB || cardArt(1); CC = CC || cardArt(0); SND.fold(); } }
      if (foldT >= 0) { const k0 = foldT; foldT += dt; if (k0 < .74 && foldT >= .74 && !done) { FXL.burst(H.x * 2 - 4, 376, N_(12), { k: 'star', c: ['gold', 'white'], sp: 90, g: 60, life: .5, s: 6 }); FXL.ring(H.x * 2 - 4, 376, 26, 'gold', 4, .35); } }"""),
(r"""          lfreq(b.eng, b.M.electric ? 520 - u * 200 : 60 - u * 20); if (u > .55 && !b.sq) { b.sq = true; SND.squeal(); }""", r"""          lfreq(b.eng, b.M.electric ? 520 - u * 200 : 60 - u * 20); if (u > .55 && !b.sq) { b.sq = true; SND.squeal(); }"""),
(r"""          if (b.isTarget && !done && C.FAIL_ON_MISSED_TARGET_BUS && b.t >= C.MISS_FAIL_DELAY && missT < 0) { done = true; result = 'miss'; missT = t; H.pose = 'sad'; SND.miss(); c.pause(true); c.after(550, () => c.fail(failText.miss())); }""", r"""          if (b.isTarget && !done && C.FAIL_ON_MISSED_TARGET_BUS && b.t >= C.MISS_FAIL_DELAY && missT < 0) { done = true; result = 'miss'; missT = t; missBus = b; H.pose = 'sad'; SND.miss(); c.pause(true); endBegin('miss'); }"""),
(r"""          else if (result === 'wrong') { H.inBus = true; H.pose = 'surprised'; flash = .7; SND.wrong(); c.after(600, () => c.fail(failText.wrong(b))); }""", r"""          else if (result === 'wrong') { H.inBus = true; H.pose = 'surprised'; flash = .7; SND.wrong(); shake(5); FXL.flare(H.x * 2, 380, 90, 'red', .5, .8); FXL.ring(H.x * 2, 380, 70, 'red', 6, .45); }"""),
(r"""          if (H.climb >= 1 && !H.tapped) { H.tapped = true; H.pose = 'card'; H.cardT = .7; SND.card(); c.after(380, () => { H.pose = 'happy'; H.spark = 1; b.closing = true; SND.door(false); SND.win(); }); c.after(1250, () => c.win()); } }""", r"""          if (H.climb >= 1 && !H.tapped) { H.tapped = true; H.pose = 'happy'; H.cardT = .7; H.spark = 1; b.closing = true; SND.card(); SND.door(false); SND.win(); const [cx, cy] = M.card; FXL.ring(ox * 2 + cx * 2, oy * 2 + cy * 2, 40, 'green', 5, .4); FXL.burst(ox * 2 + cx * 2, oy * 2 + cy * 2, N_(14), { c: ['green', 'white'], sp: 140, g: 90, life: .5, s: 2.4 }); } }"""),
(r"""      /* 배경 움직임 */
      clouds.forEach(cl => { cl.x += cl.v * dt; if (cl.x > AW + 10) { cl.x = -cl.img.width - rand(0, 40); cl.y = rand(8, 100); } });
      winT -= dt; if (winT <= 0 && BGM.lights.length) { winT = rand(.8, 2); const k = irand(0, BGM.lights.length - 1); winOff.has(k) ? winOff.delete(k) : winOff.add(k); }
      farCars.forEach(fc => { fc.x += fc.v * dt; if (fc.x > AW + 10) fc.x = -10; if (fc.x < -10) fc.x = AW + 10; });
      P.rain.forEach(r => { r.y += r.v * dt; r.x -= r.v * .22 * dt; if (r.y > AH) { if (r.x > 0 && r.x < AW && P.splash.length < 30) P.splash.push({ x: r.x, y: rand(196, AH - 4), a: 1 }); r.y = rand(-40, 0); r.x = rand(0, AW + 60); } });
      P.splash.forEach(s => s.a -= dt * 4); P.splash = P.splash.filter(s => s.a > 0);
      P.snow.forEach(s => { s.y += s.v * dt; s.x += Math.sin(t * 1.3 + s.ph) * 8 * dt - 3 * dt; if (s.y > AH) { s.y = -3; s.x = rand(0, AW); } if (s.x < -2) s.x = AW; });""", r"""      /* 배경 움직임 */
      rt += dt; sentT += dt; bisT += dt; saidT = Math.max(0, saidT - dt); shk = Math.max(0, shk - dt * 9);
      SHX = shk > .05 ? R((Math.random() * 2 - 1) * shk * 2) : 0; SHY = shk > .05 ? R((Math.random() * 2 - 1) * shk * 2) : 0;
      if (!done || result !== 'win' || endT < 1.2) buses.forEach(b => busFx(b, dt));
      FXL.step(dt); for (let i = MP.length - 1; i >= 0; i--) { const p = MP[i], k = Math.max(0, 1 - p.drag * dt); p.t += dt; if (p.t >= p.life) { MP.splice(i, 1); continue; } p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.gr * dt; }
      clouds.forEach(cl => { cl.x += cl.v * dt; if (cl.x > AW + 10) { cl.x = -cl.img.width - rand(0, 40); cl.y = rand(8, 90); } });
      AIR.forEach(a => { a.x -= a.v * dt; a.y += (8 + Math.sin(rt * 1.4 + a.ph) * 16) * dt; if (a.x < -10 || a.y > 470) { a.x = 860; a.y = rand(110, 380); } });
      winT -= dt; if (winT <= 0 && BGM.lights.length) { winT = rand(.8, 2); const k = irand(0, BGM.lights.length - 1); if (!isNeon(BGM.lights[k])) winOff.has(k) ? winOff.delete(k) : winOff.add(k); }
      NEON.forEach(n => { n.nx -= dt; if (n.nx <= 0) { n.on = n.on > .5 ? (n.bad ? .15 : .35) : 1; n.nx = n.on > .5 ? rand(n.bad ? .3 : 2.5, n.bad ? 1.4 : 9) : rand(.04, n.bad ? .22 : .1); } });
      farCars.forEach(fc => { fc.x += fc.v * dt; if (fc.x > AW + 10) fc.x = -10; if (fc.x < -10) fc.x = AW + 10; });
      if (nearCar) { nearCar.x += nearCar.v * dt; if (nearCar.x > AW + 90) { nearCar = null; nearT = rand(2.2, 4.6); } } else if (!done && phase === 'play' && (nearT -= dt) <= 0) { nearCar = { k: irand(0, CARS.length - 1), x: -80, v: rand(210, 290) }; }
      if (nearCar && KICK === 'rain' && Math.random() < dt * 40) FXL.put({ k: 'ink', c: '#bcd2f6', x: nearCar.x * 2 + 20, y: 526, vx: -120 - Math.random() * 120, vy: -40 - Math.random() * 80, g: 500, s: 1.6, life: .4, a: .8 });
      P.rain.forEach(r => { r.y += r.v * dt; r.x -= r.v * .22 * dt; if (r.y > AH) { if (r.x > 0 && r.x < AW && P.splash.length < 36) P.splash.push({ x: r.x, y: rand(196, AH - 4), a: 1 }); r.y = rand(-40, 0); r.x = rand(0, AW + 60); } });
      if (P.rain.length) buses.forEach(b => { if (Math.random() < dt * 40 && P.splash.length < 44) P.splash.push({ x: b.x - b.M.front + rand(24, b.M.w - 14), y: GROUND - b.M.ground + b.M.roof - 1, a: .8, b }); });
      P.splash.forEach(s => s.a -= dt * 4); P.splash = P.splash.filter(s => s.a > 0); puddles.forEach(p => { p.rip += dt * .9; if (p.rip > 1) { p.rip = 0; p.rx = rand(.2, .8); } });
      P.snow.forEach(s => { s.y += s.v * dt; s.x += Math.sin(t * 1.3 + s.ph) * 8 * dt - 3 * dt; if (s.y > AH) { s.y = -3; s.x = rand(0, AW); } if (s.x < -2) s.x = AW; });"""),
(r"""    const draw = () => {
      g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false;
      g.drawImage(skyC, 0, 0);
      stars.forEach(s => { const a = .45 + .55 * Math.abs(Math.sin(t * (.6 + s.b) + s.ph)); g.fillStyle = `rgba(235,232,255,${a.toFixed(2)})`; g.fillRect(s.x, s.y, 1, 1); if (s.big && a > .8) { g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); } });
      clouds.forEach(cl => { g.globalAlpha = cl.a; g.drawImage(cl.img, R(cl.x), R(cl.y)); }); g.globalAlpha = 1;
      if (IM.scene) g.drawImage(IM.scene, 0, 0);
      /* 창문 불빛 깜빡임 · 간판 글씨 · 먼 차 불빛 */
      winOff.forEach(k => { const L = BGM.lights[k]; if (L) { g.fillStyle = '#100c22'; g.fillRect(L[0], L[1], L[2], L[3]); } });
      g.globalCompositeOperation = 'lighter'; BGM.lights.forEach((L, k) => { if (!winOff.has(k) && (k % 4 === 0)) glow(L[0] + L[2] / 2, L[1] + L[3] / 2, 4, 'rgba(255,210,120,A)', .12 + .06 * Math.sin(t * 2 + k)); });
      farCars.forEach(fc => { g.fillStyle = fc.v > 0 ? 'rgba(255,240,200,.55)' : 'rgba(255,80,60,.55)'; g.fillRect(R(fc.x), 186, 1, 1); g.fillRect(R(fc.x) + 3, 186, 1, 1); });
      g.globalCompositeOperation = 'source-over';
      BGM.signs.forEach((s, k) => { if (s[4] === 'brand') { txt('지력상사  JIRYEOK', s[0] + s[2] / 2, s[1] + s[3] / 2 + .5, 6, '#f0d27e', 'center', 700); } else txt(['편의점', '24시 마트', '분식', '카페'][k % 4], s[0] + s[2] / 2, s[1] + s[3] / 2, 5, '#ffffff', 'center', 700); });
      /* 가로등 빛 */
      g.globalCompositeOperation = 'lighter'; const fog = weather === 'fog';
      BGM.lamps.forEach(L => { glow(L[0], L[1], L[2] ? 7 : (fog ? 34 : 18), 'rgba(255,214,140,A)', L[2] ? .35 : (fog ? .3 : .26));
        if (!L[2]) { const gr = g.createLinearGradient(0, L[1], 0, 207); gr.addColorStop(0, 'rgba(255,214,140,.16)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(L[0] - 2, L[1]); g.lineTo(L[0] + 2, L[1]); g.lineTo(L[0] + 22, 207); g.lineTo(L[0] - 22, 207); g.closePath(); g.fill();
          if (C.ENABLE_ROAD_REFLECTION && (weather === 'rain' || weather === 'clear' || weather === 'fog')) { for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(255,200,120,${((weather === 'rain' ? .16 : .05) * (1 - k / 9)).toFixed(3)})`; g.fillRect(R(L[0] - 2 + Math.sin(t * 5 + k * 1.7) * (weather === 'rain' ? 1 : .3)), 213 + k * 5, 4, 3); } } } });
      g.globalCompositeOperation = 'source-over';
      puddles.forEach(p => { g.fillStyle = 'rgba(120,110,170,.28)'; g.fillRect(p.x, p.y, p.w, 2); g.fillStyle = 'rgba(200,190,255,.25)'; g.fillRect(p.x + 3 + R(Math.sin(t * 3 + p.x) * 2), p.y, R(p.w / 3), 1); });
      /* 정류장 */
      if (IM.stop) { const sx0 = R(STOP_AX - SM.anchor[0]), sy0 = R(STOP_AY - SM.anchor[1]); g.drawImage(IM.stop, sx0, sy0);
        if (SM.name) txt(stopName, sx0 + SM.name[0] + SM.name[2] / 2, sy0 + SM.name[1] + SM.name[3] / 2 + .5, 4, '#1e2a4a', 'center', 700);
        if (SM.brand) txt('지력상사', sx0 + SM.brand[0] + SM.brand[2] / 2, sy0 + SM.brand[1] + SM.brand[3] / 2 + .5, 5, '#f0d27e', 'center', 700);
        if (SM.bis) { const [bx, by, bw, bh] = SM.bis; txt(bw > 30 ? '곧 도착 · 차례로 들어옵니다' : '곧 도착', sx0 + bx + bw / 2 + Math.sin(t) * 0, sy0 + by + bh / 2 + .5, 4, '#ffb02e', 'center', 700); }
        g.globalCompositeOperation = 'lighter'; SM.lights.forEach(([lx, ly]) => glow(sx0 + lx, sy0 + ly + 2, 16, 'rgba(255,232,180,A)', .3)); g.globalCompositeOperation = 'source-over'; }
      if (weather === 'snow') { g.fillStyle = '#e6eefc'; for (let x = 0; x < AW; x += 1) if ((x * 7) % 5) g.fillRect(x, 192 + ((x * 13) % 3 === 0 ? -1 : 0), 1, 1); }
      /* 버스(그림자 → 차 안 · 승객 → (탑승 중인 캐릭터) → 바퀴 · 차체 · 문 · 전광판 · 등) */
      buses.forEach(b => busDraw(b, 'shadow'));
      if (!H.inBus) heroDraw();
      buses.forEach(b => { busDraw(b, 'back'); if (H.inBus && b === boardBus) heroDraw(); busDraw(b, 'front'); });
      if (H.show && H.inBus && H.pose === 'surprised') { const x = R(H.x - 24), y = R(H.y - 34); g.fillStyle = '#fbf6e9'; g.fillRect(x, y, 7, 13); g.fillStyle = '#d8453a'; g.fillRect(x + 2, y + 2, 3, 6); g.fillRect(x + 2, y + 9, 3, 2); }
      /* 날씨 */
      if (P.rain.length) { g.strokeStyle = 'rgba(190,210,255,.45)'; g.lineWidth = 1; g.beginPath(); P.rain.forEach(r => { g.moveTo(R(r.x) + .5, R(r.y)); g.lineTo(R(r.x - r.l * .22) + .5, R(r.y + r.l)); }); g.stroke();
        P.splash.forEach(s => { g.fillStyle = `rgba(200,220,255,${(s.a * .7).toFixed(2)})`; g.fillRect(R(s.x) - 1, R(s.y), 1, 1); g.fillRect(R(s.x) + 1, R(s.y), 1, 1); g.fillRect(R(s.x), R(s.y) - 1, 1, 1); });
        g.fillStyle = 'rgba(20,22,40,.12)'; g.fillRect(0, 0, AW, AH); }
      P.snow.forEach(s => { g.fillStyle = 'rgba(245,248,255,.9)'; g.fillRect(R(s.x), R(s.y), s.s, s.s); });
      if (fog) { const gr = g.createLinearGradient(0, 70, 0, 215); gr.addColorStop(0, 'rgba(160,150,200,0)'); gr.addColorStop(.6, 'rgba(160,150,200,.22)'); gr.addColorStop(1, 'rgba(160,150,200,.1)'); g.fillStyle = gr; g.fillRect(0, 60, AW, 160); }
      if (weather === 'cloudy') { g.fillStyle = 'rgba(10,10,24,.08)'; g.fillRect(0, 0, AW, AH); }
      if (flash > 0 && result === 'wrong') { g.fillStyle = `rgba(220,40,40,${(flash * .25).toFixed(2)})`; g.fillRect(0, 0, AW, AH); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000); tmB.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('warn', s <= 5 && !done);
    };
    c.frame(dt => { if (phase === 'load') return; const d = Math.min(.05, dt / (c.speed || 1)) * AS; step(d); draw(); });

    /* ---------- 시작 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; phase = 'memory'; t = 0; root.classList.add('bs-ready'); c.pause(false); SND.show();
      amb = loopNoise('lowpass', 420, .6); lset(amb, .012, .5); if (weather === 'rain') { rainL = loopNoise('highpass', 2600, .4); lset(rainL, .03, .5); } draw(); };
    Promise.all(need).then(go); c.after(4000, go);

    if (window.__busTest) window.__toegun.bus = {
      info: () => ({ phase, bg: bgId, stop: stopId, weather, stopName, tgt, at: PLAN.at, nos: list.map(b => b.routeNumber), models: list.map(b => b.modelId), idx, t: +t.toFixed(2), done, result,
        cur: buses.map(b => ({ no: b.no, st: b.st, x: +b.x.toFixed(1), door: +b.door.toFixed(2), target: b.isTarget, model: b.L.modelId, dist: +b.dist.toFixed(1), t: +b.t.toFixed(2) })),
        boardable: !!buses.find(boardable), cardInDom: !!card.isConnected, chip: chip.classList.contains('on'), hero: { x: +H.x.toFixed(1), y: +H.y.toFixed(1), pose: H.pose, inBus: H.inBus },
        limit: c.limit, speed: c.speed, over: c.over, loops: loops.size, memText: card.isConnected ? card.textContent : '', stopDur: list[0].stopDuration }),
      board: () => board(), validate: n => busValidate(n)
    };""", r"""    /* ---------- 계기: 왼쪽 메모 · 가운데 정류장 전광판 · 오른쪽 시계(값이 바뀔 때만 다시 구움) ---------- */
    const plate = (q, x, y, w, hh, rim) => { rr(q, x + 1, y + 4, w, hh, 11, 'rgba(4,2,14,.42)'); rr(q, x, y, w, hh, 11, lg(q, 0, y, 0, y + hh, ['#2c2650', '#1a1634']), rim || '#c9a45c', 2.5); rr(q, x + 3, y + 3, w - 6, hh * .4, 8, 'rgba(255,255,255,.07)'); };
    const busIco = (q, x, y, s, col) => { q.save(); q.translate(x, y); q.scale(s, s); rr(q, -11, -7, 22, 13, 3, col); rc(q, -9, -5, 8, 5, '#cfe6ff'); rc(q, 1, -5, 8, 5, '#cfe6ff'); el(q, -6, 6, 2.6, 2.6, '#12101e'); el(q, 6, 6, 2.6, 2.6, '#12101e'); q.restore(); };
    const HUD = {}, hudL = () => { const k = 'L' + sent; if (HUD.lk !== k) { HUD.lk = k; HUD.l = spr(240, 78, 4, 4, q => { plate(q, 0, 0, 212, 62); rr(q, 10, 9, 24, 24, 6, '#ffc861', INK, 2); tx(q, '?', 22, 21.5, 18, INK, 'center', 900); tx(q, '몇 번이었더라?', 42, 21.5, 19, '#fff6de', 'left', 800); tx(q, '보낸 버스', 12, 47, 13, '#b9b2dc', 'left', 700); for (let i = 0; i < Math.min(5, sent); i++) busIco(q, 86 + i * 24, 46, .86, ['#ffc861', '#ffb04e', '#ff945a', '#ff7a7a', '#ff70b0'][i]); if (!sent) tx(q, '없음', 76, 47, 13, '#8a83ae', 'left', 700); }); } return HUD.l; };
    const hudT = () => { const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000), warn = s <= 5 && !done, k = s + (warn ? 'w' : ''); if (HUD.tk !== k) { HUD.tk = k; HUD.t = spr(140, 56, 4, 4, q => { plate(q, 0, 0, 122, 42, warn ? '#ff6a55' : null); const col = warn ? '#ff8a76' : '#fff6de'; el(q, 22, 21, 10.5, 10.5, null, col, 2.6); ln(q, [[22, 15.5], [22, 21], [26.5, 24]], col, 2.4); tx(q, `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`, 76, 22, 23, col, 'center', 800); }); } return HUD.t; };
    /* 정류장 전광판: 정류장 · 시각 · 지금 상태. 번호나 정답은 나오지 않음 */
    const bisText = () => { if (phase !== 'play') return ['버스 번호를 확인하세요', '#ffd36b']; const b = buses.find(v => v.st === 'STOPPED' || v.st === 'BOARDED'), a = buses.find(v => v.st === 'APPROACHING'); return b ? ['문 열림 · 지금 탈 수 있어요', '#8affa0'] : a ? ['버스가 들어오고 있습니다', '#ffd36b'] : buses.some(v => v.st === 'DOOR_CLOSING') ? ['문이 닫힙니다', '#ff9a6a'] : buses.some(v => v.st === 'DEPARTING') ? ['출발합니다', '#ff9a6a'] : ['다음 버스를 기다리는 중', '#ffd36b']; };
    const hudB = () => { const [s, col] = bisText(); if (bisKey !== s) { bisKey = s; bisT = 0; HUD.b = spr(316, 84, 158, 4, q => { for (const x of [-112, 112]) { rc(q, x - 2.5, -4, 5, 18, '#4a4f66'); rc(q, x - 2.5, -4, 1.6, 18, '#8d94b4'); } rr(q, -149, 13, 300, 62, 9, 'rgba(4,2,14,.42)'); rr(q, -150, 10, 300, 62, 9, lg(q, 0, 10, 0, 72, ['#5b6180', '#30344c', '#1c1f30']), '#0c0c16', 2); rr(q, -144, 16, 288, 50, 5, '#08080c'); q.fillStyle = 'rgba(255,170,60,.05)'; for (let y = 18; y < 64; y += 4) for (let x = -142; x < 142; x += 4) q.fillRect(x, y, 2.6, 2.6);
        tx(q, stopName, -134, 28.5, 14, '#ffb84a', 'left', 800); tx(q, `${TOD.at} · ${WX}`, 134, 28.5, 13, '#d99a44', 'right', 700); rc(q, -138, 39, 276, 1, 'rgba(255,180,80,.25)'); el(q, -126, 53, 4.5, 4.5, col); tx(q, s, -112, 53.5, 17, col, 'left', 800); }); } return HUD.b; };
    const WX = { clear: '맑음', rain: '비', snow: '눈', cloudy: '흐림', fog: '안개' }[weather];

    /* ---------- 번호 카드: 튀어나옴 → 2.6초 동안 보임 → 전광판이 꺼지고 두 번 접혀 직원 주머니로 ---------- */
    const CARDW = 300, CARDH = 160, cardArt = on => spr(CARDW + 24, CARDH + 28, CARDW / 2 + 12, CARDH / 2 + 10, q => { const x = -CARDW / 2, y = -CARDH / 2; rr(q, x + 2, y + 7, CARDW, CARDH, 16, 'rgba(4,2,16,.45)'); rr(q, x, y, CARDW, CARDH, 16, lg(q, x, y, x + CARDW, y + CARDH, ['#4a6ad0', '#2c3f94', '#222a68']), '#ffd98a', 4); rr(q, x + 5, y + 5, CARDW - 10, CARDH - 10, 12, null, 'rgba(255,255,255,.18)', 1.5);
      q.save(); q.beginPath(); q.roundRect(x + 5, y + 5, CARDW - 10, CARDH - 10, 12); q.clip(); q.globalAlpha = .1; for (let i = 0; i < 6; i++) { q.strokeStyle = '#fff'; q.lineWidth = 9; q.beginPath(); q.arc(x + CARDW, y + CARDH, 40 + i * 34, 3.1, 4.8); q.stroke(); } q.restore(); if (!on) return;
      pg(q, [[x + 20, y + 28], [x + 32, y + 16], [x + 44, y + 28], [x + 41, y + 28], [x + 41, y + 40], [x + 23, y + 40], [x + 23, y + 28]], '#ffd98a', INK, 1.5); rc(q, x + 29, y + 31, 6, 9, INK); tx(q, '집에 가는 버스 번호', x + 54, y + 29, 20, '#ffffff', 'left', 800);
      rr(q, x + 18, y + 48, CARDW - 36, 78, 8, '#050509', '#10142c', 3); if (on > 1) ledDraw(q, tgt, x + 20, y + 50, CARDW - 40, 74, '#ffb02e', 8); else ledDraw(q, '', x + 20, y + 50, CARDW - 40, 74, '#ffb02e', 8); rr(q, x + 18, y + 136, CARDW - 36, 9, 4.5, '#141a40'); });
    let CA = null, CB = null, CC = null;
    const cardDraw = () => { if (phase === 'memory') { const u = t / C.MEMORY_DURATION, z = .72 + .28 * back(t / .26), X = 426, Y = 172 + Math.sin(rt * 2.2) * 2.5; FXL.rays(g, X, Y, 250, 'gold', .2 * cl1(t / .3), RM ? .3 : rt * .22); lit(TOD.lamp, X, Y, 230, .34); blit(CA, X, Y, z); g.fillStyle = u > .72 ? '#ff7a5a' : '#ffc24a'; if (u < .985) { g.beginPath(); g.roundRect(X + (-CARDW / 2 + 18) * z, Y + (-CARDH / 2 + 136) * z, (CARDW - 36) * z * (1 - u), 9 * z, 4.5); g.fill(); }
        const sw = (rt * .55) % 1.5; if (sw < 1 && !RM) { const sxx = X - CARDW / 2 + 12 + sw * (CARDW - 60); g.globalAlpha = .16 * Math.sin(sw * 3.14); pg(g, [[sxx + 22, Y - 74], [sxx + 42, Y - 74], [sxx + 22, Y + 74], [sxx, Y + 74]], '#fff'); g.globalAlpha = 1; }
        for (let i = 0; i < 5; i++) { const a = rt * .9 + i * 1.257, k = .5 + .5 * Math.sin(rt * 5 + i * 2); FXL.spr(g, 'star', 'gold', X + Math.cos(a) * 172, Y + Math.sin(a) * 94, 5 + k * 6, k); } }
      else if (foldT >= 0 && foldT < .76) { const a = cl1(foldT / .2), b = cl1((foldT - .2) / .17), m = cl1((foldT - .37) / .37), X = 426, Y = 172, hw = CARDW / 2, hh = CARDH / 2;
        const half = (s, sx0, sy0, sw, sh, dx, dy, dw, dh) => g.drawImage(s.k, (s.ax + sx0) * 2, (s.ay + sy0) * 2, sw * 2, sh * 2, dx, dy, dw, dh);
        if (b <= 0) { half(CB, -hw - 3, -hh - 3, CARDW + 6, hh + 3, X - hw - 3, Y - hh - 3, CARDW + 6, hh + 3); const k = Math.cos(a * 3.1416); if (k > 0) half(CB, -hw - 3, 0, CARDW + 6, hh + 3, X - hw - 3, Y, CARDW + 6, (hh + 3) * k); else { half(CC, -hw - 3, 0, CARDW + 6, hh + 3, X - hw - 3, Y + (hh + 3) * k, CARDW + 6, -(hh + 3) * k); g.globalAlpha = .3 * (1 + k); rc(g, X - hw, Y + hh * k, CARDW, -hh * k, '#000'); g.globalAlpha = 1; } }
        else if (m <= 0) { const k = Math.cos(b * 3.1416); half(CC, -hw - 3, 0, hw + 3, hh + 3, X - hw - 3, Y - hh - 3, hw + 3, hh + 3); if (k > 0) half(CC, 0, 0, hw + 3, hh + 3, X, Y - hh - 3, (hw + 3) * k, hh + 3); else half(CC, 0, 0, hw + 3, hh + 3, X + (hw + 3) * k, Y - hh - 3, -(hw + 3) * k, hh + 3); }
        else { const e = m * m * (3 - 2 * m), x0 = X - hw / 2, y0 = Y - hh / 2, x1 = H.x * 2 - 4, y1 = 376, x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e - Math.sin(m * 3.14) * 16, z = 1 - .8 * ez(m * 1.1); g.save(); g.translate(x, y); g.rotate(RM ? 0 : -m * 6.2832); half(CC, -hw - 3, 0, hw + 3, hh + 3, -hw / 2 * z, -hh / 2 * z, hw * z, hh * z); g.restore(); if (Math.random() < .8) FXL.put({ k: 'star', c: Math.random() < .6 ? 'gold' : 'white', x: x + (Math.random() - .5) * 20, y: y + (Math.random() - .5) * 16, vy: 20, s: 4 + Math.random() * 4, life: .45 }); } } };

    /* ================= 끝 장면 ================= */
    const TM = {};   /* 굽는 데 걸린 시간(시험에서만 봄) */
    const NM = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' }[HSID] || '';
    const PAINT = { BUS_01: ['#2a62e4', '#8fd0ff'], BUS_02: ['#2f9e3c', '#8af08a'], BUS_03: ['#d8281e', '#ff9a7a'], BUS_04: ['#eeb01c', '#fff0a0'], BUS_05: ['#eef2f8', '#2b50b8'], BUS_06: ['#12a090', '#c8fff0'], BUS_07: ['#f0f2ee', '#2a8a72'], BUS_08: ['#24389a', '#7a94f0'], BUS_09: ['#efe4c2', '#2c8a3c'], BUS_10: ['#e6ecf6', '#2f6ad8'], BUS_11: ['#36b03a', '#b8ff9a'], BUS_12: ['#86cc28', '#f4ffb0'], BUS_13: ['#e6dfd6', '#8a7460'], BUS_14: ['#1e2670', '#e88434'], BUS_15: ['#1c2a6c', '#d8ac50'] };
    const paint = b => PAINT[b.L.modelId] || ['#2a62e4', '#8fd0ff'], ART = {}, once = (k, f) => { if (ART[k]) return ART[k]; const n = performance.now(); ART[k] = f(); TM[k] = R(performance.now() - n); return ART[k]; };
    const BF = {}, bossOf = f => { if (!BF[f]) { BF[f] = new Image(); BF[f].src = BOSS_FACE[f] || BOSS_FACE.idle; } return BF[f]; };
    /* 지부장 네모 액자 + 말 */
    const bossFrame = (f, x, y, s, line, u, wB) => { const k = once('bf', () => spr(112, 112, 8, 8, q => { rr(q, -4, 0, 104, 104, 8, 'rgba(4,2,14,.4)'); rr(q, -5, -5, 106, 106, 8, lg(q, 0, 0, 100, 100, ['#ffe6a0', '#b8862c', '#ffe08a']), INK, 2); rr(q, 0, 0, 96, 96, 4, lg(q, 0, 0, 0, 96, ['#6a7ab8', '#2c3258'])); })), z = back(u / .22); if (u <= 0) return; g.save(); g.translate(x + s / 2, y + s / 2); g.scale(z * s / 96, z * s / 96); g.translate(-48, -48); g.drawImage(k.k, -8, -8, k.w, k.h); const im = bossOf(f); if (im.complete && im.naturalWidth) g.drawImage(im, 1, 1, 94, 94); g.restore();
      if (u > .16) { const b = once('bb' + line, () => { const [, q0] = FXL.mk(4, 4); TF(q0, 16, 800); const w = q0.measureText(line).width + 26; return spr(w + 26, 46, w + 14, 22, q => { rr(q, -w, -16, w, 36, 11, 'rgba(6,4,18,.35)'); rr(q, -w, -19, w, 36, 11, '#fffdf6', INK, 2.5); pg(q, [[-1, -7], [11, 0], [-1, 6]], '#fffdf6', INK, 2.5); rc(q, -4, -6, 5, 11, '#fffdf6'); tx(q, line, -w / 2, -.5, 16, INK, 'center', 800); }); }); blit(b, x - 12, y + s / 2, back((u - .16) / .2)); } };
    const titleArt = (s, c0, c1) => once('t' + s, () => spr(620, 64, 310, 32, q => { TF(q, 32, 900); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 10; q.strokeStyle = 'rgba(16,10,34,.96)'; q.strokeText(s, 0, 2); q.fillStyle = lg(q, 0, -16, 0, 18, [c0, c1]); q.fillText(s, 0, 0); }));
    const DIMT = lg(g, 0, 0, 0, 100, ['rgba(10,8,24,.95)', [.7, 'rgba(10,8,24,.9)'], 'rgba(10,8,24,0)']); const dimAll = a => { g.globalAlpha = cl1(a); rc(g, -8, -8, 868, 564, '#0a0818'); rc(g, -8, -8, 868, 108, DIMT); g.globalAlpha = 1; };
    const cityBand = (dx, y0, sy, hh) => { if (!sceneC) return; const x = ((dx % 852) + 852) % 852; g.imageSmoothingEnabled = false; g.drawImage(sceneC, 0, sy, AW, hh, x, y0, 852, hh * 2); g.drawImage(sceneC, 0, sy, AW, hh, x - 852, y0, 852, hh * 2); g.imageSmoothingEnabled = true; };

    /* ---- 탐: 달리는 버스 옆모습. 창가에 앉은 직원 원본 상반신 + 흐르는 도시 + 승차권 ---- */
    const WIN = [[236, 212], [462, 206], [682, 206]], WY = 214, WH = 160;   /* 창: 왼쪽 x · 폭 */
    const closeBus = b => once('close', () => spr(872, 372, 10, 0, q => { q.translate(0, -176); const [mc, sc] = paint(b), dk = mixc(mc, '#0a0820', .38), lt = mixc(mc, '#ffffff', .4), light = h2r(mc).reduce((a, v) => a + v, 0) > 560, lum = s => { const [r, g1, b1] = h2r(s); return r * .3 + g1 * .59 + b1 * .11; }, tcol = lum(mc) < 145 ? '#ffffff' : lum(sc) < 140 ? sc : '#2f2a18';   /* 밝은 차에는 어두운 글씨 */
      q.fillStyle = lg(q, 0, 178, 0, 204, ['#ffffff', '#dfe4ee', '#a2a9ba']); q.fillRect(-10, 178, 872, 24); rr(q, 300, 176, 360, 10, 4, '#f4f6fa'); q.fillStyle = lg(q, 0, 200, 0, 212, [lt, mc]); q.fillRect(-10, 200, 872, 10); q.fillStyle = '#12131c'; q.fillRect(-10, 208, 872, 174);
      /* 차 안: 창마다 천장 · 맞은편 창(뚫려서 바깥 도시가 흐름) · 벽 · 좌석 */
      for (const [i, [x, w]] of WIN.entries()) { q.fillStyle = lg(q, 0, WY, 0, WY + 34, ['#fff6da', '#e6c890', '#b8925e']); q.fillRect(x, WY, w, 34); rr(q, x + 24, WY + 7, w - 48, 7, 3.5, '#ffffff'); q.clearRect(x, WY + 34, w, 74); for (const px of [x + w * .32, x + w * .76]) rc(q, px, WY + 30, 9, 82, '#8a6a4c'); rc(q, x, WY + 30, w, 5, '#a07c56'); q.fillStyle = 'rgba(255,216,150,.10)'; q.fillRect(x, WY + 34, w, 74);
        q.fillStyle = lg(q, 0, WY + 106, 0, WY + WH, ['#d0aa78', '#9a7450']); q.fillRect(x, WY + 106, w, WH - 106); rc(q, x, WY + 40, w, 4, '#ffd25a'); for (let k = 0; k < 3; k++) { const sx0 = x + 26 + k * 74; if (i === 0 && k === 1) continue; ln(q, [[sx0, WY + 42], [sx0, WY + 56]], '#6a5238', 2.5); q.strokeStyle = '#fff4d8'; q.lineWidth = 3.5; q.beginPath(); q.arc(sx0, WY + 63, 7, 0, TAU); q.stroke(); }
        const seat = sx0 => { rr(q, sx0, WY + 78, 104, 100, 18, lg(q, sx0, 0, sx0 + 104, 0, ['#4c6cc0', '#33509c', '#22366e']), '#141a34', 3); rr(q, sx0 + 22, WY + 70, 60, 28, 12, '#f2f4fa', '#141a34', 3); }; seat(x + w / 2 - 52);
        if (i) { const cx = x + w / 2, sh = ['#7a5a8c', '#4a7a6a', '#b0603c'][i], hr = ['#33261e', '#33261e', '#5c4030'][i]; rr(q, cx - 36, WY + 106, 72, 70, 26, sh, INK, 3); pg(q, [[cx - 9, WY + 106], [cx + 9, WY + 106], [cx, WY + 122]], '#f0c8a4'); el(q, cx, WY + 80, 26, 27, hr, INK, 3); el(q, cx, WY + 87, 20, 18, '#f3cfae'); q.fillStyle = hr; q.beginPath(); q.moveTo(cx - 22, WY + 84); q.quadraticCurveTo(cx - 14, WY + 62, cx + 2, WY + 70); q.quadraticCurveTo(cx + 18, WY + 64, cx + 22, WY + 84); q.quadraticCurveTo(cx + 10, WY + 74, cx - 2, WY + 79); q.quadraticCurveTo(cx - 14, WY + 76, cx - 22, WY + 84); q.fill(); for (const s of [-1, 1]) { ln(q, [[cx + s * 8 - 3.5, WY + 89], [cx + s * 8, WY + 91], [cx + s * 8 + 3.5, WY + 89]], '#3a2a24', 2.2); el(q, cx + s * 13, WY + 96, 4, 2.4, 'rgba(240,120,110,.45)'); } ln(q, [[cx - 3, WY + 98], [cx + 3, WY + 98]], '#a05a48', 2); } }
      /* 왼쪽: 노선 번호 전광판 + 아래 작은 창 */
      rr(q, 14, 222, 204, 84, 6, '#06060a', '#30354c', 3); ledDraw(q, b.no, 18, 226, 196, 76, b.M.led_color, 7); q.fillStyle = lg(q, 0, 316, 0, 374, ['#caa878', '#8a6648']); q.fillRect(14, 316, 204, 58); for (const x of [40, 120]) rr(q, x, 326, 66, 60, 12, '#33509c', '#141a34', 3); rc(q, 112, 316, 6, 58, '#12131c');
      q.fillStyle = '#12131c'; q.fillRect(-10, 374, 872, 10);
      /* 차체 */
      q.fillStyle = lg(q, 0, 382, 0, 476, [lt, [.12, mc], [.7, mc], dk]); q.fillRect(-10, 382, 872, 94); q.save(); q.beginPath(); q.rect(-10, 384, 872, 90); q.clip(); pg(q, [[-10, 450], [300, 416], [872, 402], [872, 420], [320, 436], [-10, 474]], sc); q.globalAlpha = .5; pg(q, [[-10, 462], [330, 442], [872, 428], [872, 434], [330, 450], [-10, 482]], light ? mixc(sc, '#ffffff', .4) : '#ffffff'); q.globalAlpha = 1; q.restore(); rc(q, -10, 386, 872, 3, 'rgba(255,255,255,.55)'); tx(q, '지력교통', 344, 407, 23, tcol, 'center', 900);
      for (const x of [232, 456, 676]) rc(q, x, 384, 1.5, 90, 'rgba(0,0,0,.22)'); q.fillStyle = '#1a1c28'; q.fillRect(-10, 474, 872, 14); rc(q, -10, 474, 872, 2, 'rgba(255,255,255,.2)');
      for (const wx of [112, 772]) { q.fillStyle = '#0c0c14'; q.beginPath(); q.arc(wx, 482, 54, Math.PI, 0); q.fill(); } }));
    const wheelArt = () => once('wh', () => spr(92, 92, 46, 46, q => { el(q, 0, 0, 43, 43, '#14141c', '#000', 2); el(q, 0, 0, 36, 36, null, '#2c2e3a', 3); el(q, 0, 0, 25, 25, lg(q, -20, -20, 20, 20, ['#eef2fa', '#9aa2b6', '#5c6276']), '#2a2c38', 2); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; el(q, Math.cos(a) * 16, Math.sin(a) * 16, 3.6, 3.6, '#3a3e4e'); } el(q, 0, 0, 7, 7, '#2c303e'); }));
    const ticket = () => once('tk', () => spr(340, 340, 170, 160, q => { const W = 316, HH = 300, x = -W / 2, y = -HH / 2; rr(q, x + 3, y + 8, W, HH, 14, 'rgba(4,2,16,.45)'); rr(q, x, y, W, HH, 14, lg(q, 0, y, 0, y + HH, ['#fffdf2', '#f6ead0']), INK, 3); q.save(); q.beginPath(); q.roundRect(x + 1.5, y + 1.5, W - 3, HH - 3, 13); q.clip(); q.fillStyle = lg(q, x, 0, x + W, 0, ['#1f9a6e', '#167a72']); q.fillRect(x, y, W, 46); rc(q, x, y + 46, W, 3, '#ffd36b'); q.restore();
      tx(q, '지력교통 승차권', x + 18, y + 24, 20, '#ffffff', 'left', 800); tx(q, '집 방면', x + W - 18, y + 24, 15, '#d8ffe8', 'right', 700); rr(q, x + 40, y + 60, W - 80, 72, 7, '#07070b', '#3a4060', 3); ledDraw(q, tgt, x + 42, y + 62, W - 84, 68, boardBus.M.led_color, 7);
      const rows = [['승객', NM], ['탄 곳', stopName], ['기다린 시간', `${waitS.toFixed(1)}초`], ['보낸 버스', `${sent}대`]]; rows.forEach(([a, b], i) => { const yy = y + 152 + i * 25; tx(q, a, x + 22, yy, 15, '#8a7658', 'left', 700); tx(q, b, x + 118, yy, 17, i === 2 ? '#c2571c' : '#2a2440', 'left', 800); if (i < 3) { q.setLineDash([2, 4]); ln(q, [[x + 20, yy + 12.5], [x + W - 20, yy + 12.5]], '#d8c69c', 1); q.setLineDash([]); } });
      q.setLineDash([6, 5]); ln(q, [[x + 14, y + 250], [x + W - 14, y + 250]], '#b8a070', 2); q.setLineDash([]); q.globalCompositeOperation = 'destination-out'; el(q, x, y + 250, 9, 9, '#000'); el(q, x + W, y + 250, 9, 9, '#000'); q.globalCompositeOperation = 'source-over'; for (let i = 0, bx = x + 24; bx < x + W - 26; i++) { const w = 1.5 + (i * 7 % 4); rc(q, bx, y + 262, w, 24, '#2a2440'); bx += w + 2 + (i * 5 % 3); } }));
    const stampA = () => once('st', () => spr(100, 100, 50, 50, q => { q.rotate(-.2); q.globalAlpha = .92; el(q, 0, 0, 40, 40, 'rgba(255,240,230,.7)', '#d8342c', 4.5); el(q, 0, 0, 33, 33, null, '#d8342c', 1.8); tx(q, '승차', 0, -9, 21, '#d8342c', 'center', 900); tx(q, '확인', 0, 13, 21, '#d8342c', 'center', 900); }));
    const winScene = u => { const e = ez(u / .26), wx = R(852 * (1 - e)), go2 = rt * 330; g.save(); if (e < 1) { g.beginPath(); g.rect(wx, -8, 868, 564); g.clip(); }
      g.imageSmoothingEnabled = false; g.drawImage(skyC, 0, 0, AW, 170, -8, -8, 868, 346); g.imageSmoothingEnabled = true; if (ORB && bgId === 'office') { g.globalCompositeOperation = 'lighter'; lit('255,190,90', 560, 150, 220, .5); g.globalCompositeOperation = 'source-over'; }
      cityBand(go2 * .45, -8, 22, 170); if (bloomC) { const x = ((go2 * .45 % 852) + 852) % 852; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .6; for (const o of [0, -852]) g.drawImage(bloomC, 0, 11, 213, 85, x + o, -8, 852, 340); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      /* 길 */
      const road = once('rd', () => spr(872, 80, 10, 0, q => { q.fillStyle = lg(q, 0, 0, 0, 80, [mixc('#2a2838', SKY[4], .25), '#1a1826', '#100e18']); q.fillRect(-10, 0, 872, 80); rc(q, -10, 0, 872, 3, 'rgba(255,255,255,.16)'); })); blit(road, 0, 476); for (let i = 0; i < 7; i++) { const x = ((i * 150 + go2 * 2.1) % 1050) - 120; rr(g, x, 530, 74, 6, 2, 'rgba(255,246,214,.75)'); }
      /* 길가 가로등 기둥은 버스 뒤로 지나감(얼굴 · 번호를 가리지 않게) */
      if (!RM) for (let i = 0; i < 2; i++) { const x = ((i * 640 + go2 * 1.6) % 1280) - 214; rc(g, x, 84, 9, 396, '#0e0c1a'); rc(g, x + 6, 84, 2, 396, TOD.cl[1]); rr(g, x - 26, 80, 38, 8, 4, '#0e0c1a'); rr(g, x - 25, 87, 20, 5, 2.5, `rgb(${TOD.lamp})`); g.globalCompositeOperation = 'lighter'; lit(TOD.lamp, x - 15, 92, 46, .7); g.globalCompositeOperation = 'source-over'; }
      const bob = RM ? 0 : Math.sin(rt * 9) * 1.1; el(g, 420, 520, 460, 9, 'rgba(0,0,0,.42)');
      blit(closeBus(boardBus), 0, 176 + bob); for (const x of [112, 772]) { g.save(); g.translate(x, 490 + bob * .4); g.rotate(-rt * 9); blit(wheelArt(), 0, 0); g.restore(); }
      /* 창가의 직원: 시트의 얼굴 · 가슴(bust)을 원본 크기 그대로, 창틀 아래로는 자르기만 */
      const F = STAFF_FULL[HSID], im = staffImg(HSID); if (im.complete && im.naturalWidth) { const [bx, by, bs] = F.bust, Z = 1, cx = WIN[0][0] + WIN[0][1] / 2, sill = R((374 + bob) * 2), top = R((374 - 121 + 1 + bob + (RM ? 0 : Math.sin(rt * 4.4) * .9)) * 2), hh = Math.min(bs, sill - top); g.setTransform(1, 0, 0, 1, SHX, SHY); g.imageSmoothingEnabled = false; g.drawImage(im, bx, by, bs, hh, R(cx * 2 - bs / 2), top, bs * Z, hh * Z); css(); }
      /* 유리에 스치는 가로등 · 비스듬한 반사 */
      g.globalCompositeOperation = 'lighter'; for (const [x, w] of WIN) { g.globalAlpha = .07; pg(g, [[x + 16, WY + bob], [x + 58, WY + bob], [x + 6, WY + WH + bob], [x, WY + WH + bob], [x, WY + 58 + bob]], '#dcecff'); } g.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { const x = ((i * 640 + go2 * 2.4) % 1280) - 200; lit(TOD.lamp, x, 200, 150, .34); g.globalAlpha = .3; g.drawImage(FXL.streak('gold'), x + 120, 199, -240, 5); g.globalAlpha = 1; } lit('255,226,160', WIN[0][0] + 106, 300, 150, .16); g.globalCompositeOperation = 'source-over';
      FXL.draw(g); if (P.rain.length) { g.strokeStyle = 'rgba(200,220,255,.4)'; g.lineWidth = 1.4; g.beginPath(); P.rain.forEach(r => { const x = r.x * 2, y = r.y * 2; g.moveTo(x, y); g.lineTo(x + 26, y + 11); }); g.stroke(); } if (P.snow.length) P.snow.forEach(s => lit('255,255,255', ((s.x * 2 + go2 * 1.2) % 880) - 10, s.y * 2, s.s * 2.4, .9));
      g.drawImage(VIG.k, -8, -8, 868, 564);
      const u2 = u - .2; if (u2 > 0) { blit(titleArt('집에 가는 버스를 탔어요!', '#fffbe0', '#ffc84a'), 426, 52, back(u2 / .28)); const k = back(u2 / .34), X = 664 + (1 - k) * 260; if (u2 > .02) { FXL.rays(g, X, 278, 260, 'gold', .16, RM ? .2 : rt * .3); blit(ticket(), X, 278); } if (u - .72 > 0) { const s = cl1((u - .72) / .12); g.globalAlpha = s; blit(stampA(), X + 106, 322, 1.9 - .9 * s); g.globalAlpha = 1; } }
      g.restore(); if (e < 1) { g.globalCompositeOperation = 'lighter'; rc(g, wx - 3, -8, 6, 564, 'rgba(255,240,200,.85)'); g.globalCompositeOperation = 'source-over'; } };

    /* ---- 다른 버스: 외운 번호와 탄 번호를 위아래로 맞춰 놓고 다른 자리를 짚음 ---- */
    const diffOf = (a, b) => { const D = []; for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) D.push(i); return D; };
    const diffTxt = (a, b) => { const D = diffOf(a, b), n = i => ['첫', '두', '세', '네', '다섯'][i] + ' 번째'; if (D.length === 1) return `${n(D[0])} 숫자가 달라요 · ${a[D[0]]} 대신 ${b[D[0]]}`; if (D.length === 2 && a[D[0]] === b[D[1]] && a[D[1]] === b[D[0]]) return `${n(D[0])}와 ${n(D[1])} 숫자가 서로 바뀌었어요`; if (a.slice(1) + a[0] === b) return '숫자 순서가 한 칸씩 밀렸어요'; return `숫자 ${D.length}개가 달라요`; };
    const cmpPanel = no => once('cmp', () => spr(600, 300, 300, 10, q => { const W = 560, x = -W / 2; rr(q, x + 3, 7, W, 266, 16, 'rgba(4,2,16,.5)'); rr(q, x, 0, W, 266, 16, lg(q, 0, 0, 0, 266, ['#2d2858', '#1a1636']), '#ff8a72', 3.5); const p = 9, dw = p * 6, n = tgt.length, bw = n * dw + 30, bx = x + 150, D = diffOf(tgt, no), X0 = bx + (bw - (n * dw - p)) / 2;
      for (const [i, s, lab, ic, col] of [[0, tgt, '외운 번호', 'o', '#5fe08c'], [1, no, '탄 버스', 'x', '#ff6a58']]) { const y = 22 + i * 108; rr(q, bx, y, bw, 82, 8, '#07070b', '#4a5070', 3); ledDraw(q, s, bx + 2, y + 2, bw - 4, 78, '#ffb02e', p); el(q, x + 32, y + 41, 14, 14, col, '#fff', 2.5); if (ic === 'o') ln(q, [[x + 26, y + 41], [x + 30.5, y + 46], [x + 38.5, y + 36]], '#fff', 3.5); else { ln(q, [[x + 27, y + 36], [x + 37, y + 46]], '#fff', 3.5); ln(q, [[x + 37, y + 36], [x + 27, y + 46]], '#fff', 3.5); } tx(q, lab, x + 54, y + 41, 18, '#fff6de', 'left', 800); }
      for (const i of D) { const cx = X0 + i * dw + (dw - p) / 2 - 1; rr(q, cx - 27, 28, 54, 70, 8, null, '#5fe08c', 3.5); rr(q, cx - 27, 136, 54, 70, 8, null, '#ff6a58', 3.5); pg(q, [[cx - 8, 108], [cx + 8, 108], [cx, 122]], '#ffd36b'); }
      const RX = bx + bw + 14, rw = x + W - 14 - RX; if (rw > 60) { tx(q, '다른 자리', RX + rw / 2, 96, 13, '#b9b2dc', 'center', 700); tx(q, String(D.length), RX + rw / 2 - 8, 124, 34, '#ffd36b', 'center', 900); tx(q, '곳', RX + rw / 2 + 18, 128, 15, '#ffd36b', 'center', 800); }
      tx(q, diffTxt(tgt, no), 0, 241, 18, '#ffe6b0', 'center', 800); }));
    const wrongScene = () => { const u = endT - .72; if (u <= 0) return; dimAll(Math.min(.68, u * 3)); blit(titleArt('다른 버스에 탔어요!', '#fff0e4', '#ff8a6a'), 426, 44, back(u / .24)); const k = back(u / .3); blit(cmpPanel(boardBus.no), 426, 82 - (1 - k) * 60, 1);
      if (u > .4 && !RM) { const a = .5 + .5 * Math.sin(u * 9); g.globalCompositeOperation = 'lighter'; const n = tgt.length, bx = 426 - 280 + 150, bw = n * 54 + 30, X0 = bx + (bw - (n * 54 - 9)) / 2; for (const i of diffOf(tgt, boardBus.no)) lit('255,90,70', X0 + i * 54 + 21.5, 82 + 171, 52, .3 * a); g.globalCompositeOperation = 'source-over'; }
      bossFrame('sus', 732, 420, 96, '그 버스, 회사로 돌아오네!', u - .42); };

    /* ---- 놓침: 길 끝으로 멀어지는 버스의 뒷모습(번호 · 후미등) + 다음 차 안내 ---- */
    const VP = [330, 214];
    /* 큰 그림이라 여섯 번에 나눠 구움: roadView() 는 한 단계, roadView(1) 은 끝까지 */
    let RV = null; const roadView = all => { if (!RV) { const [k, q] = bmk(872, 568); q.translate(10, 10); RV = { s: { k, w: 872, h: 568, ax: 10, ay: 10 }, it: roadBake(q) }; } do { if (RV.it && RV.it.next().done) RV.it = null; } while (all && RV.it); return RV.s; };
    const roadBake = function* (q) { let sd = 77; const rn = () => (sd = sd * 16807 % 2147483647) / 2147483647, GY = VP[1] + 4, at = (L, H0, z) => [VP[0] + L * z, GY + (268 - H0) * z], ZN = 1.9;
      q.fillStyle = lg(q, 0, -10, 0, GY, SKY.slice(0, 7)); q.fillRect(-10, -10, 872, GY + 14); q.fillStyle = rg(q, VP[0], GY, 0, 260, [`rgba(${TOD.rim},.55)`, `rgba(${TOD.rim},0)`]); q.fillRect(-10, -10, 872, GY + 14);
      q.fillStyle = lg(q, 0, GY, 0, 556, [mixc('#5a5474', SKY[5], .3), '#4a4664', '#36324c']); q.fillRect(-10, GY, 872, 360);
      yield;
      /* 거리 양쪽 건물: 길 끝 한 점으로 모이는 벽 · 창문 · 밝은 1층 가게 */
      const wc = ['#ffd27a', '#ffe3a0', '#9fd0ff', '#ffb04e'], shop = ['#ff9a5a', '#ffe0a0', '#8ae0ff', '#ff8ab4', '#a8f0b8'];
      for (const [L, sg] of [[-330, -1], [505, 1]]) { let d = 1 / ZN; const B = []; while (d < 16) { const w = .34 + rn() * .3 + d * .16; B.push([d, d + w, 420 + rn() * 420, rn()]); d += w; }
        for (const [d0, d1, H0, r] of B.reverse()) { const z0 = 1 / d0, z1 = 1 / d1, base = mixc(mixc('#1a1534', '#2a2348', r), SKY[4], .12 + .1 * Math.min(1, d0 / 6)); pg(q, [at(L, 0, z0), at(L, H0, z0), at(L, H0, z1), at(L, 0, z1)], base); ln(q, [at(L, H0, z0), at(L, H0, z1)], `rgba(${TOD.rim},.6)`, 2.2 * z1 + .4);
          const nc = Math.max(2, Math.round((d1 - d0) / .085)), nr = Math.floor((H0 - 110) / 44); if (d0 < 9) for (let c0 = 0; c0 < nc; c0++) { const a = 1 / (d0 + (d1 - d0) * (c0 + .22) / nc), b = 1 / (d0 + (d1 - d0) * (c0 + .74) / nc); for (let k = 0; k < nr; k++) { if (rn() > .46) continue; const h0 = 100 + k * 44; q.globalAlpha = .5 + rn() * .45; pg(q, [at(L, h0, a), at(L, h0 + 25, a), at(L, h0 + 25, b), at(L, h0, b)], wc[Math.floor(rn() * 4)]); } } q.globalAlpha = 1;
          const sc = shop[Math.floor(r * 5)], pd = (d1 - d0) * .07, a = 1 / (d0 + pd), b = 1 / (d1 - pd); pg(q, [at(L, 4, a), at(L, 60, a), at(L, 60, b), at(L, 4, b)], sc); q.globalAlpha = .5; pg(q, [at(L, 4, a), at(L, 34, a), at(L, 34, b), at(L, 4, b)], '#fff6e0'); q.globalAlpha = 1; pg(q, [at(L, 60, a), at(L, 76, a), at(L, 76, b), at(L, 60, b)], mixc(sc, '#1a1030', .45)); q.globalAlpha = .2; pg(q, [at(L, 0, a), at(L, 0, b), at(L - sg * 90, 0, b), at(L - sg * 90, 0, a)], sc); q.globalAlpha = 1; } yield; }
      /* 길 · 연석 · 차선 */
      const strip = (L0, L1, z0, z1, f) => pg(q, [at(L0, 0, z0), at(L1, 0, z0), at(L1, 0, z1), at(L0, 0, z1)], f); strip(-216, 376, ZN, .02, lg(q, 0, GY, 0, 556, [mixc('#3a3450', SKY[5], .35), '#262236', '#14121f'])); strip(-224, -214, ZN, .02, '#a9a6c2'); strip(374, 384, ZN, .02, '#a9a6c2'); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .5; strip(-150, 300, ZN, .02, lg(q, 0, GY, 0, 470, [`rgba(${TOD.rim},.6)`, `rgba(${TOD.rim},0)`])); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; for (let i = 0; i < 16; i++) { const d0 = .55 + i * .62; strip(168, 176, 1 / d0, 1 / (d0 + .3), 'rgba(255,246,214,.8)'); }
      yield;
      /* 가로등 줄 */
      for (let i = 7; i >= 0; i--) for (const [L, sg] of [[-246, 1], [408, -1]]) { const z = 1 / (.86 + i * .95), p = at(L, 0, z), t0 = at(L, 330, z), t1 = at(L + sg * 62, 330, z); q.lineCap = 'round'; ln(q, [p, t0, t1], '#0e0c1a', 7 * z); q.globalCompositeOperation = 'lighter'; const r = 86 * z; q.fillStyle = rg(q, t1[0], t1[1] + 4 * z, 0, r, [`rgba(${TOD.lamp},.95)`, [.22, `rgba(${TOD.lamp},.34)`], `rgba(${TOD.lamp},0)`]); q.fillRect(t1[0] - r, t1[1] - r, r * 2, r * 2 + 8); q.globalCompositeOperation = 'source-over'; }
      yield; q.fillStyle = rg(q, 380, 270, 240, 600, ['rgba(6,4,18,0)', 'rgba(6,4,18,.5)']); q.fillRect(-10, -10, 872, 568); };
    const rearBus = b => once('rear', () => spr(240, 250, 120, 240, q => { const [mc, sc] = paint(b), dk = mixc(mc, '#0a0820', .42), lt = mixc(mc, '#ffffff', .35); el(q, 0, -2, 104, 9, 'rgba(0,0,0,.5)'); for (const x of [-78, 48]) rr(q, x, -24, 30, 24, 5, '#0c0c14'); rr(q, -98, -222, 196, 206, 18, lg(q, -98, 0, 98, 0, [dk, mc, [.4, lt], mc, dk]), INK, 4); rr(q, -88, -230, 176, 16, 8, '#e8ecf4', INK, 3); rr(q, -80, -206, 160, 50, 7, '#07070b', '#3a4060', 3); ledDraw(q, b.no, -78, -204, 156, 46, b.M.led_color, 5.6);
      rr(q, -82, -146, 164, 52, 9, lg(q, 0, -146, 0, -94, ['#3a4a70', '#1a2038']), INK, 3); q.globalAlpha = .5; pg(q, [[-70, -142], [-34, -142], [-58, -98], [-78, -98]], '#a8c4f0'); q.globalAlpha = 1; for (const x of [-46, 6, 42]) { el(q, x, -108, 9, 10, '#141a2e'); rr(q, x - 12, -102, 24, 8, 4, '#141a2e'); } rc(q, -96, -84, 192, 9, sc); rr(q, -46, -68, 92, 28, 4, dk, INK, 2); for (let i = 0; i < 4; i++) rc(q, -40, -63 + i * 6, 80, 2.4, '#0c0c18'); for (const x of [-92, 66]) { rr(q, x, -72, 26, 38, 6, '#5a0c10', INK, 2.5); rr(q, x + 4, -68, 18, 30, 4, lg(q, 0, -68, 0, -38, ['#ff9a80', '#ff2c24', '#c81414'])); } rr(q, -100, -32, 200, 14, 5, '#20222e', INK, 2.5); rr(q, -26, -37, 52, 17, 3, '#ffd23f', INK, 2); tx(q, '지력 70', 0, -28, 11, INK, 'center', 800); }));
    const missCard = () => once('mc', () => spr(340, 330, 170, 160, q => { const W = 312, HH = 292, x = -W / 2, y = -HH / 2; rr(q, x + 3, y + 8, W, HH, 14, 'rgba(4,2,16,.5)'); rr(q, x, y, W, HH, 14, lg(q, 0, y, 0, y + HH, ['#fffdf4', '#efe7da']), INK, 3); q.save(); q.beginPath(); q.roundRect(x + 1.5, y + 1.5, W - 3, HH - 3, 13); q.clip(); q.fillStyle = lg(q, x, 0, x + W, 0, ['#5a5fb8', '#3c3f88']); q.fillRect(x, y, W, 44); q.restore(); tx(q, '방금 떠난 버스', 0, y + 23, 19, '#ffffff', 'center', 800);
      rr(q, x + 34, y + 58, W - 68, 76, 7, '#07070b', '#5fe08c', 3.5); ledDraw(q, tgt, x + 36, y + 60, W - 72, 72, '#ffb02e', 7); tx(q, '처음에 외운 바로 그 번호', 0, y + 152, 15, '#2c8a56', 'center', 800);
      const sec = missBus.stopDur; tx(q, '문이 열려 있던 시간', x + 22, y + 183, 14, '#7a6c58', 'left', 700); tx(q, `${sec}초`, x + W - 22, y + 183, 18, '#c2571c', 'right', 900); rr(q, x + 22, y + 197, W - 44, 10, 5, '#d8cdb8'); rr(q, x + 22, y + 197, W - 44, 10, 5, lg(q, x, 0, x + W, 0, ['#ffc24a', '#e2553a'])); rr(q, x + 18, y + 226, W - 36, 50, 9, '#e6e4f6', '#8a8cc8', 2); el(q, x + 46, y + 251, 13, 13, '#fff', '#3c3f88', 3); ln(q, [[x + 46, y + 243], [x + 46, y + 251], [x + 52, y + 254]], '#3c3f88', 2.6); tx(q, '다음 차', x + 70, y + 251.5, 16, '#3c3f88', 'left', 700); tx(q, '40분 뒤', x + W - 34, y + 251.5, 21, '#2a2c70', 'right', 900); }));
    const missScene = () => { const u = endT - .16; if (u <= 0) return; g.globalAlpha = cl1(u / .2); blit(roadView(1), 0, 0); const k = ez(u / 2.6), s = .98 - .56 * k, bx = VP[0] + 64 * s, by = VP[1] + 4 + 268 * s; g.globalCompositeOperation = 'lighter'; const fl = Math.min(1, u / .2) * .9; for (const d of [-79, 79]) { g.globalAlpha = .6 * fl; blit(STREAKV('255,50,40'), bx + d * s, by - 4, 2.6 * s, 1.3 * s); } g.globalAlpha = cl1(u / .2); g.globalCompositeOperation = 'source-over'; blit(rearBus(missBus), bx, by, s); g.globalCompositeOperation = 'lighter'; for (const d of [-79, 79]) { lit('255,50,36', bx + d * s, by - 53 * s, 62 * s, .85 * fl); lit('255,190,160', bx + d * s, by - 53 * s, 20 * s, .8 * fl); } lit('255,176,60', bx, by - 181 * s, 110 * s, .22 * fl); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (!RM && Math.random() < .5) mist(bx - 60 * s + Math.random() * 20, by - 14 * s, { vx: -14, vy: -16, s: 9 * s, gr: 26, a: .3, c: '214,214,230', life: .9 }); mistDraw();
      if (HBIG) { const X = 92, Y = 528; el(g, X, Y, 42, 8, 'rgba(4,2,14,.5)'); g.setTransform(1, 0, 0, 1, SHX, SHY); g.imageSmoothingEnabled = false; const dn = R(Math.max(0, Math.sin(rt * 2.4)) * 2); for (const p of ['l', 'r']) g.drawImage(HBIG[p].c, X * 2 + HBIG[p].x, Y * 2 + HBIG[p].y); g.drawImage(HBIG.u.c, X * 2 + HBIG.u.x, Y * 2 + HBIG.u.y + dn); css(); if (u > .35) blit(bub('내 버스…!'), X + 34, 356, back((u - .35) / .2)); }
      weatherFx(); g.drawImage(VIG.k, -8, -8, 868, 564); blit(titleArt('버스를 그냥 보냈어요!', '#eef0ff', '#9aa8ff'), 426, 44, back((u - .1) / .24)); if (u > .24) { const z = back((u - .24) / .3); blit(missCard(), 678 + (1 - z) * 240, 262); } };

    /* ---- 시간 초과: 불 꺼지는 정류장 + 지나간 버스들 · 기다리던 번호 ---- */
    const timePanel = () => once('tp', () => spr(620, 300, 310, 10, q => { const W = 580, x = -W / 2, seen = list.slice(0, Math.max(0, idx + 1)).filter(v => !v.isTarget).slice(-4), came = idx >= PLAN.at; rr(q, x + 3, 7, W, 262, 16, 'rgba(4,2,16,.5)'); rr(q, x, 0, W, 262, 16, lg(q, 0, 0, 0, 262, ['#33304a', '#1c1a2e']), '#9aa2c4', 3.5);
      tx(q, '지금까지 온 버스', x + 24, 30, 16, '#c9c4e4', 'left', 800); if (!seen.length) tx(q, '아직 한 대도 오지 않았어요', x + 24, 72, 17, '#8f8ab0', 'left', 700); seen.forEach((v, i) => { const bx = x + 24 + i * 136; rr(q, bx, 48, 124, 48, 6, '#07070b', '#4a4f68', 2.5); ledDraw(q, v.routeNumber, bx + 2, 50, 120, 44, '#8a7a5c', 4.6); });
      q.setLineDash([6, 6]); ln(q, [[x + 20, 116], [x + W - 20, 116]], 'rgba(200,204,240,.35)', 2); q.setLineDash([]); tx(q, '기다리던 버스', x + 24, 140, 16, '#ffd98a', 'left', 800); rr(q, x + 24, 158, 250, 78, 8, '#07070b', '#5fe08c', 3.5); ledDraw(q, tgt, x + 26, 160, 246, 74, '#ffb02e', 7.4); tx(q, came ? '정류장에 와 있었지만' : '이 버스가 오기 전에', x + 300, 184, 19, '#fff6de', 'left', 800); tx(q, came ? '타기 전에 시간이 끝났어요' : '제한 시간이 끝났어요', x + 300, 212, 19, '#fff6de', 'left', 800); }));
    const timeScene = () => { const u = endT - .12; if (u <= 0) return; dimAll(Math.min(.66, u * 2.4)); blit(titleArt('시간이 다 됐어요!', '#f2f4ff', '#b0b8dc'), 426, 44, back(u / .24)); const k = back((u - .1) / .3); if (u > .1) blit(timePanel(), 426, 84 - (1 - k) * 50); bossFrame('smug', 732, 420, 96, '아직도 정류장인가?', u - .45); };

    /* ---------- 한 화면 그리기 ---------- */
    const mistDraw = () => { for (const p of MP) { const u = p.t / p.life; g.globalAlpha = Math.max(0, Math.min(1, (1 - u) * 1.5) * Math.min(1, p.t * 12) * p.a); g.drawImage(mistCv(p.c), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); } g.globalAlpha = 1; };
    const weatherFx = () => {
      if (P.rain.length) P.rain.forEach(r => { const y = r.y * 2; if (y > -40) g.drawImage(DROP.k, r.x * 2 - r.l * .44 - 1, y, r.l * .44 + 2, r.l * 2); });
      if (P.snow.length) { g.imageSmoothingEnabled = true; P.snow.forEach(s => { const r = s.s * 2.4; g.drawImage(FLK.k, s.x * 2 - r, s.y * 2 - r, r * 2, r * 2); }); } };
    const DROP = weather === 'rain' ? spr(8, 32, 0, 0, q => { q.fillStyle = lg(q, 0, 0, 0, 32, ['rgba(214,228,255,.12)', 'rgba(222,236,255,.72)']); q.beginPath(); q.moveTo(5.6, 0); q.lineTo(8, 0); q.lineTo(2.4, 32); q.lineTo(0, 32); q.fill(); }) : null, FLK = weather === 'snow' ? spr(24, 24, 12, 12, q => { q.fillStyle = rg(q, 0, 0, 0, 12, ['#ffffff', [.2, '#ffffff'], [.3, 'rgba(255,255,255,.5)'], 'rgba(255,255,255,0)']); q.fillRect(-12, -12, 24, 24); }) : null;
    const SPL = weather === 'rain' ? spr(24, 14, 12, 10, q => { el(q, 0, 0, 9, 2.6, null, 'rgba(214,230,255,.8)', 1.2); for (const [x, y] of [[-5, -5], [0, -8], [5, -5]]) el(q, x, y, 1.1, 1.6, 'rgba(230,240,255,.95)'); }) : null;
    const PUD = weather === 'rain' ? spr(120, 26, 60, 13, q => { q.fillStyle = lg(q, -58, 0, 58, 0, [`rgba(${TOD.rim},.05)`, `rgba(${TOD.rim},.34)`, `rgba(${TOD.rim},.05)`]); q.beginPath(); q.ellipse(0, 0, 56, 9, 0, 0, TAU); q.fill(); el(q, 4, 1.5, 42, 5.5, null, 'rgba(230,236,255,.22)', 1.2); rr(q, -34, -4.5, 30, 2, 1, 'rgba(255,255,255,.34)'); }) : null;
    /* 겨울 울타리 꼬마전구(색 두 벌을 번갈아) */
    const GAR = bgId === 'winter' ? [0, 1].map(v => spr(852, 40, 0, 6, q => { if (!v) { q.strokeStyle = 'rgba(20,24,44,.8)'; q.lineWidth = 1.6; } for (let i = -1; i < 10; i++) { const x0 = 2 + i * 88, f = u => 26 * u * (1 - u) * 1.0 + 2; if (!v) { q.beginPath(); for (let k = 0; k <= 12; k++) q.lineTo(x0 + k / 12 * 88, f(k / 12)); q.stroke(); } for (let k = 0; k < 6; k++) { if ((k + i + 10) % 2 !== v) continue; const u = (k + .5) / 6, x = x0 + u * 88, y = f(u) + 3, c0 = ['255,90,80', '110,230,140', '255,210,90', '110,180,255'][(k + i * 6 + 60) % 4]; q.fillStyle = rg(q, x, y, 0, 9, [`rgba(${c0},.8)`, `rgba(${c0},0)`]); q.fillRect(x - 9, y - 9, 18, 18); el(q, x, y, 2.4, 2.8, `rgb(${c0})`); } } })) : null;
    const BEAC = { downtown: [[77, 90], [410, 66], [271, 103], [378, 92]], office: [[169, 10], [97, 90], [309, 79]], residential: [[30, 135], [330, 114], [424, 114]], nightlife: [[82, 67]], winter: [[407, 78], [165, 101]] }[bgId];
    const air = { x: rand(0, 852), y: rand(30, 90) }; let star = { t: rand(1, 4), x: 0, y: 0, k: -1 }; const birds = Array.from({ length: 6 }, (_, i) => ({ x: i * 17 + (i % 2) * 6, y: Math.abs(i - 2) * 8, ph: i * .9 }));
    let fdt = .016;   /* 이번 프레임 길이(초): 장식 움직임이 화면 주사율에 따라 빨라지지 않게 */
    const draw = () => {
      if (result === 'win' && H.cut != null && endT - H.cut > .27) { css(); winScene(endT - H.cut); g.setTransform(1, 0, 0, 1, 0, 0); return; }
      const full = result === 'miss' && endT > .4; if (full) { css(); missScene(); g.setTransform(1, 0, 0, 1, 0, 0); return; }
      art(); g.drawImage(skyC, 0, 0);
      stars.forEach(s => { const a = .45 + .55 * Math.abs(Math.sin(t * (.6 + s.b) + s.ph)); g.fillStyle = `rgba(235,232,255,${a.toFixed(2)})`; g.fillRect(s.x, s.y, 1, 1); if (s.big && a > .8) { g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); } });
      css(); g.globalCompositeOperation = 'lighter';
      if (ORB) { const [ox, oy, r] = ORB, w = 1 + .04 * Math.sin(rt * 1.3); if (bgId === 'office') { lit('255,150,60', ox * 2, oy * 2, 330 * w, .5); lit('255,214,130', ox * 2, oy * 2, 120 * w, .7); if (weather !== 'fog') FXL.rays(g, ox * 2, oy * 2, 400, 'gold', .13, RM ? 0 : rt * .035); } else lit(TOD.lamp, ox * 2, oy * 2, r * 9 * w, .5); }
      if (bgId === 'downtown') { air.x += fdt * 21; if (air.x > 900) air.x = -40; lit('255,255,255', air.x, air.y, 5, .8); if ((rt * 1.4 % 1) < .22) lit('255,70,60', air.x - 5, air.y + 1, 12, .9); lit('255,90,150', 426, 400, 420, .16); }
      if (bgId === 'residential' && weather === 'clear' && !RM) { star.t -= fdt; if (star.t < 0) { star = { t: rand(3.5, 7), x: rand(200, 700), y: rand(80, 150), k: 0 }; } if (star.k >= 0 && star.k < 1) { star.k += fdt * 1.8; g.save(); g.translate(star.x - star.k * 240, star.y + star.k * 90); g.rotate(2.78); g.globalAlpha = Math.sin(star.k * 3.14); g.drawImage(FXL.streak('white'), -90, -3, 90, 6); g.restore(); g.globalAlpha = 1; } }
      if (SEARCH) for (const [x, a0, sp] of [[210, -.35, .5], [640, .3, .38]]) { g.save(); g.translate(x, 380); g.rotate(a0 + Math.sin(rt * sp + x) * .42); blit(SEARCH, 0, 0); g.restore(); }
      g.globalCompositeOperation = 'source-over'; art();
      g.imageSmoothingEnabled = true; clouds.forEach(cl => { g.globalAlpha = cl.a; g.drawImage(cl.img, cl.x, cl.y); }); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
      if (bgId === 'office' && weather !== 'rain') { css(); const bx = (rt * 26 + 120) % 1100 - 140; g.strokeStyle = 'rgba(48,22,52,.8)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); birds.forEach(b => { const w = Math.sin(rt * 7 + b.ph) * 3.4, x = bx + b.x, y = 116 + b.y; g.moveTo(x - 7, y - 3 - w); g.quadraticCurveTo(x - 3, y - 4, x, y); g.quadraticCurveTo(x + 3, y - 4, x + 7, y - 3 - w); }); g.stroke(); art(); }
      if (sceneC) g.drawImage(sceneC, 0, 0);
      /* 창문 불빛 깜빡임 · 네온 · 번짐 · 먼 차 불빛 */
      g.fillStyle = mixc('#100c22', TOD.scr[1], .5); winOff.forEach(k => { const L = BGM.lights[k]; if (L) g.fillRect(L[0], L[1], L[2], L[3]); });
      NEON.forEach(n => { if (n.on < .5) { g.globalAlpha = .78; g.fillStyle = '#180c24'; g.fillRect(n.L[0], n.L[1], n.L[2], n.L[3]); g.globalAlpha = 1; } });
      css(); g.globalCompositeOperation = 'lighter'; if (bloomC) { g.globalAlpha = (weather === 'fog' ? .8 : bgId === 'office' ? .36 : bgId === 'winter' ? .3 : .52) + .06 * Math.sin(rt * 1.7); g.drawImage(bloomC, 0, 0, 852, 548); g.globalAlpha = 1; }
      NEON.forEach(n => { const L = n.L, x = L[0] * 2 + L[2], y = L[1] * 2 + L[3], v = n.on * (.42 + .1 * Math.sin(rt * 3 + n.ph)); lit(n.rgb, x, y, Math.max(L[2], L[3]) * 1.6 + 16, v); });
      signS.forEach(s => { if (s.brand) lit('255,214,110', (s.x + s.w / 2) * 2, (s.y + s.h / 2) * 2, 96, .26 + .06 * Math.sin(rt * 2)); });
      BEAC.forEach(([x, y], i) => { const k = Math.max(0, Math.sin(rt * 2.2 + i * 1.7)); if (k > .02) lit('255,60,50', x * 2, y * 2, 13, k * .95); });
      farCars.forEach(fc => { const c0 = fc.v > 0 ? '255,240,200' : '255,80,60', x = fc.x * 2; lit(c0, x, 373, 7, .8); lit(c0, x + 7, 373, 7, .8); });
      g.globalCompositeOperation = 'source-over'; art(); signS.forEach(s => g.drawImage(s.k, s.x, s.y, s.w, s.h)); css(); g.globalCompositeOperation = 'lighter';
      /* 가로등 빛 */
      const fog = weather === 'fog', LK = bgId === 'winter' ? .42 : bgId === 'nightlife' || bgId === 'residential' ? .5 : 1;   /* 이미 밝은 거리에서는 가로등이 하얗게 뭉치지 않게 */
      BGM.lamps.forEach(L => { const x = L[0] * 2, y = L[1] * 2; if (L[2]) { lit(TOD.lamp, x, y, 20, .5); return; } g.globalAlpha = (fog ? 1 : .85) * LK; blit(LAMPC, x, y); g.globalAlpha = 1; lit(TOD.lamp, x, y, fog ? 92 : 54, .46 * (LK < 1 ? .6 : 1)); lit('255,255,240', x, y, LK < 1 ? 10 : 14, .9 * (LK < 1 ? .7 : 1)); g.globalAlpha = .5; blit(POOL, x, 414, .62); g.globalAlpha = WET * .8; if (C.ENABLE_ROAD_REFLECTION) blit(STREAKV(TOD.lamp), x + (weather === 'rain' ? Math.sin(rt * 5) * 1.5 : 0), 428, 1.3, 1.1); g.globalAlpha = 1; });
      if (GAR) { g.globalCompositeOperation = 'source-over'; const a = .5 + .5 * Math.sin(rt * 2.6); g.globalAlpha = .55 + .45 * a; blit(GAR[0], 0, 364); g.globalAlpha = 1 - .5 * a; blit(GAR[1], 0, 364); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; }
      /* 젖은 노면: 건물 불빛이 뒤집혀 비침(비 오는 날은 물결) */
      art(); g.globalCompositeOperation = 'lighter'; if (reflC && C.ENABLE_ROAD_REFLECTION) { g.globalAlpha = WET; g.imageSmoothingEnabled = true; if (weather === 'rain' && !RM) for (let i = 0; i < 7; i++) g.drawImage(reflC, 0, i * 8, AW, 8, R(Math.sin(rt * 3 + i * 1.3) * (1 + i * .2) * 4) / 4, 213 + i * 8, AW, 8); else g.drawImage(reflC, 0, 213); g.globalAlpha = 1; g.imageSmoothingEnabled = false; }
      g.globalCompositeOperation = 'source-over'; if (PUD) { css(); puddles.forEach(p => { const z = p.w / 56 * .9; blit(PUD, p.x * 2 + p.w, p.y * 2, z, Math.min(1, z)); if (p.rx) { g.globalAlpha = 1 - p.rip; el(g, p.x * 2 + p.w * 2 * p.rx, p.y * 2, 3 + p.rip * 15, 1 + p.rip * 4, null, '#dfe9ff', 1.2); g.globalAlpha = 1; } }); art(); }
      /* 정류장 */
      if (stopC) { g.drawImage(stopC, SX0, SY0, IM.stop.width, IM.stop.height); if (SM.lights.length) { css(); g.globalCompositeOperation = 'lighter'; SM.lights.forEach(([lx, ly]) => { lit('255,232,180', (SX0 + lx) * 2, (SY0 + ly + 3) * 2, 52, .5); g.globalAlpha = .5; blit(POOL, (SX0 + lx) * 2, 402, .7); g.globalAlpha = 1; }); g.globalCompositeOperation = 'source-over'; art(); } }
      if (AIR.length) { css(); for (const a of AIR) { g.save(); g.translate(a.x, a.y); g.rotate(rt * 1.6 + a.ph); g.scale(1, .3 + .7 * Math.abs(Math.sin(rt * 2 + a.ph))); g.fillStyle = a.c; g.beginPath(); g.moveTo(-a.s, 0); g.quadraticCurveTo(0, -a.s * .8, a.s, 0); g.quadraticCurveTo(0, a.s * .8, -a.s, 0); g.fill(); g.restore(); } art(); }
      /* 버스(그림자 → 차 안 · 승객 → (탑승 중인 캐릭터) → 바퀴 · 차체 · 문 · 전광판 · 등) */
      buses.forEach(b => busDraw(b, 'shadow'));
      if (!H.inBus) heroDraw();
      buses.forEach(b => { busDraw(b, 'back'); if (H.inBus && b === boardBus) heroDraw(); busDraw(b, 'front'); });
      /* 앞 차선을 지나가는 차 */
      if (nearCar) { const x = R(nearCar.x), im = carArt(nearCar.k); g.fillStyle = 'rgba(6,4,16,.4)'; g.fillRect(x + 2, 265, 62, 3); g.drawImage(im, x, 242); css(); g.globalCompositeOperation = 'lighter'; lit('255,240,206', x * 2 + 126, 516, 26, .9); g.save(); g.translate(x * 2 + 126, 516); g.scale(-1, 1); g.globalAlpha = .7; blit(BEAM, 0, 0, .9, .5); g.restore(); lit('255,50,40', x * 2 + 4, 514, 24, .6); g.globalCompositeOperation = 'source-over'; art(); }
      css(); if (P.splash.length && SPL) P.splash.forEach(s => { g.globalAlpha = s.a * .8; blit(SPL, s.x * 2, s.y * 2, s.b ? .55 : .8); }); g.globalAlpha = 1;
      if (FOGB) for (const [y, v, z, a] of [[330, 9, 1.3, .75], [410, -14, 1.1, .85], [250, 6, 1.2, .5]]) for (let i = 0; i < 2; i++) { const x = (((i * 700 + rt * v) % 1400) + 1400) % 1400 - 280; g.globalAlpha = a; blit(FOGB, x, y, z); } g.globalAlpha = 1;
      mistDraw(); FXL.draw(g); weatherFx();
      g.drawImage(VIG.k, -8, -8, 868, 564); heroTalk();
      if (flash > 0 && result === 'wrong') { g.globalAlpha = flash * .34; rc(g, -8, -8, 868, 564, '#dc2828'); g.globalAlpha = 1; }
      const fin = done && endT > (result === 'time' ? .12 : .55); if (!fin) { if (phase === 'play' || done) { const z = 1 + .06 * Math.max(0, 1 - sentT / .22); blit(hudL(), 16, 14, (hidden ? back((t - C.MEMORY_DURATION) / .25) : 1) * z); if (sent && sentT < .5) { g.globalAlpha = 1 - sentT * 2; rr(g, 16, 14, 212, 62, 11, null, '#ffe08a', 4); g.globalAlpha = 1; } } blit(hudT(), 714, 14); blit(hudB(), 426, 0); if (bisT < .3) { g.globalAlpha = (1 - bisT / .3) * .5; rr(g, 282, 16, 288, 50, 5, '#ffe6b0'); g.globalAlpha = 1; } }
      cardDraw(); FXL.drawPop(g);
      if (result === 'win' && H.cut != null && endT > H.cut) winScene(endT - H.cut); if (result === 'wrong') wrongScene(); if (result === 'miss') missScene(); if (result === 'time') timeScene();
      g.setTransform(1, 0, 0, 1, 0, 0);
    };
    c.frame(dt => { if (phase === 'load') return; fdt = Math.min(.05, dt / (c.speed || 1)); timeCheck(); const d = Math.min(.05, dt / (c.speed || 1)) * AS; if (H.tapped && H.cut == null) { H.cut = endT + .06; } step(d); if (H.cut != null && !H.fx2 && endT > H.cut) { H.fx2 = true; FXL.clear(); MP.length = 0; shk = 0; SND.slide(); FXL.confetti(330, 20, N_(26), 560, 20); c.after(720, () => SND.stamp()); } draw(); endStep(); });

    /* ---------- 시작 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; const tm = performance.now(); bakeWorld(); TM.world = R(performance.now() - tm); bakeStop(); CA = cardArt(2); TM.go = R(performance.now() - tm); phase = 'memory'; t = 0; root.classList.add('bs-ready'); c.pause(false); SND.show(); FXL.flare(426, 172, 200, 'gold', .5, .9); FXL.burst(426, 172, N_(26), { c: ['gold', 'white'], sp: 330, g: 80, life: .6, s: 3 });
      amb = loopNoise('lowpass', 420, .6); lset(amb, .012, .5); if (weather === 'rain') { rainL = loopNoise('highpass', 2600, .4); lset(rainL, .03, .5); } const td = performance.now(); draw(); TM.draw = R(performance.now() - td);
      /* 끝 장면에 쓸 것은 게임 중 조금씩(40ms 넘게 띄워) 준비 */
      [() => { CB = CB || cardArt(1); }, () => { CC = CC || cardArt(0); }, () => bossOf('sus'), () => bossOf('smug'), () => staffParts(HSID, 320, p => { HBIG = p; }), () => wheelArt(), () => roadView(), () => roadView(), () => roadView(), () => roadView(), () => roadView(), () => roadView(), () => stampA(), () => titleArt('집에 가는 버스를 탔어요!', '#fffbe0', '#ffc84a'), () => titleArt('다른 버스에 탔어요!', '#fff0e4', '#ff8a6a'), () => titleArt('버스를 그냥 보냈어요!', '#eef0ff', '#9aa8ff'), () => carArt(0), () => carArt(1), () => carArt(2), () => carArt(3), () => carArt(4), () => carArt(5)].forEach((f, i) => c.after(300 + i * 115, f)); };
    /* 그림이 4초보다 늦게 풀려 먼저 시작했으면, 다 풀린 뒤 배경 · 정류장을 다시 구움 */
    Promise.all(need).then(() => { if (started && !c.over && (!sceneC || !stopC)) { bakeWorld(); bakeStop(); } go(); }); c.after(4000, go);

    if (window.__busTest) { window.__toegun = window.__toegun || {}; window.__toegun.bus = {
      st: () => ({ st: done ? (result === 'win' ? 'won' : 'fail') : 'play', t: +t.toFixed(3), endT: +endT.toFixed(3), ready: started, map: BGS.indexOf(bgId), kind: result }),
      info: () => ({ phase, bg: bgId, stop: stopId, weather, stopName, tgt, at: PLAN.at, nos: list.map(b => b.routeNumber), models: list.map(b => b.modelId), idx, t: +t.toFixed(2), done, result, sent,
        cur: buses.map(b => ({ no: b.no, st: b.st, x: +b.x.toFixed(1), door: +b.door.toFixed(2), target: b.isTarget, model: b.L.modelId, dist: +b.dist.toFixed(1), t: +b.t.toFixed(2) })),
        boardable: !!buses.find(boardable), cardInDom: phase === 'memory', chip: phase === 'play', hero: { x: +H.x.toFixed(1), y: +H.y.toFixed(1), pose: H.pose, inBus: H.inBus },
        limit: c.limit, speed: c.speed, over: c.over, loops: loops.size, memText: phase === 'memory' ? tgt : '', stopDur: list[0].stopDuration, fx: FXL.P.length, mp: MP.length, tm: TM }),
      board: () => board(), validate: n => busValidate(n)
    }; }"""),
]
