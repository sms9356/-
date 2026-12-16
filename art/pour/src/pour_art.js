/* 탕비실 커피 심부름 v7.4 — 2D 그림: 배경 5종(벽 · 창 · 벽 소품) · 3D에 입힐 텍스처(조리대 · 컵 무늬와 수위창 · 정수기 패널 · 소품 라벨)
   THREE 없이 캔버스만 만듦. 3D 모델은 pour_game.js가 이 캔버스를 입혀서 만듦. */
const PO_ART = (() => {
  const FNT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
  const cv = (w, hh) => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return [c, c.getContext('2d')]; };
  const rnd0 = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const R = (g, x, y, w, hh, c) => { g.fillStyle = c; g.fillRect(x, y, w, hh); };
  const lg = (g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const rg = (g, x, y, r0, r1, stops) => { const gr = g.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const rr = (g, x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const txt = (g, s, x, y, size, col, al, wt) => { g.font = `${wt || 700} ${size}px ${FNT}`; g.fillStyle = col; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); };

  /* ---------- 지도 테마 ---------- */
  const TH = {
    base:    { wall: ['#e9d3b4', '#d9bd98'], trim: '#b88c63', light: '#ffe1b0', amb: [.62, '#fff0dc', '#4a3c4a'], key: [1.25, '#ffd9a8'], fill: [.35, '#b9a8ff'], counter: 'wood', exposure: 1.05 },
    cafe:    { wall: ['#e8ece6', '#d5ddd5'], trim: '#5d7a6a', light: '#fff1d2', amb: [.72, '#ffffff', '#5a6058'], key: [1.15, '#fff3dc'], fill: [.3, '#cfe8ff'], counter: 'marble', exposure: 1.08 },
    retro:   { wall: ['#f1e6c8', '#e2d4ac'], trim: '#6aa894', light: '#f3fff4', amb: [.7, '#f4fff6', '#55604c'], key: [1.0, '#f0fff0'], fill: [.35, '#ffe7b0'], counter: 'tile', exposure: 1.05 },
    night:   { wall: ['#3a4566', '#283150'], trim: '#1e2540', light: '#ffd59a', amb: [.36, '#9fb0ff', '#151a2c'], key: [1.35, '#ffc98a'], fill: [.45, '#5f7cff'], counter: 'dark', exposure: 1.12 },
    morning: { wall: ['#fbf3e2', '#efe2c8'], trim: '#c8a77a', light: '#fff8e0', amb: [.85, '#fffbea', '#6d6450'], key: [1.3, '#fff0c8'], fill: [.3, '#cfeaff'], counter: 'birch', exposure: 1.0 } };

  /* ---------- 배경(852×548) — 벽 · 창 · 벽 소품. yC = 조리대 뒤 모서리가 화면에 닿는 높이(그 아래는 3D 조리대가 덮음) ---------- */
  function bg(id, P) {
    const W = 852, H = 548, [c, g] = cv(W, H), th = TH[id], yC = Math.round(P.yC), rnd = rnd0(id.length * 977 + 13);
    g.fillStyle = lg(g, 0, 0, 0, yC, [[0, th.wall[0]], [1, th.wall[1]]]); g.fillRect(0, 0, W, H);
    const plank = (y0, y1, cols, step) => { for (let x = 0, i = 0; x < W; x += step, i++) { R(g, x, y0, step, y1 - y0, cols[i % cols.length]); R(g, x, y0, 1, y1 - y0, 'rgba(0,0,0,.08)'); } };
    const shelf = (x, y, w, col) => { R(g, x, y, w, 8, col || '#8a5c3a'); R(g, x, y, w, 2, 'rgba(255,255,255,.25)'); R(g, x + 8, y + 8, 4, 10, 'rgba(0,0,0,.35)'); R(g, x + w - 12, y + 8, 4, 10, 'rgba(0,0,0,.35)'); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, y + 8, w, 6); };
    const plant = (x, y, s) => { /* 화분 + 잎 — 벽 선반 위 */
      g.fillStyle = '#c9744a'; g.beginPath(); g.moveTo(x - 14 * s, y - 22 * s); g.lineTo(x + 14 * s, y - 22 * s); g.lineTo(x + 10 * s, y); g.lineTo(x - 10 * s, y); g.fill(); R(g, x - 15 * s, y - 25 * s, 30 * s, 5 * s, '#b25e38');
      const lr = rnd0(Math.round(x * 7 + y));
      for (let i = 0; i < 11; i++) { const a = -Math.PI / 2 + (lr() - .5) * 2.4, l = (22 + lr() * 26) * s; g.strokeStyle = i % 3 ? '#3f8a4e' : '#2f6e3c'; g.lineWidth = 6 * s; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y - 24 * s); g.quadraticCurveTo(x + Math.cos(a) * l * .5, y - 24 * s + Math.sin(a) * l * .7, x + Math.cos(a) * l, y - 24 * s + Math.sin(a) * l); g.stroke(); } };
    const cork = (x, y, w, hh) => { /* 메모판 + 메모 · 공지 · 정수기 점검표 */
      R(g, x - 5, y - 5, w + 10, hh + 10, '#8b5a34'); R(g, x, y, w, hh, '#c79a62');
      for (let i = 0; i < 260; i++) R(g, x + rnd() * w, y + rnd() * hh, 2, 2, rnd() < .5 ? 'rgba(120,76,36,.35)' : 'rgba(255,230,180,.25)');
      const note = (nx, ny, nw, nh, col, lines, pin, rot) => { g.save(); g.translate(nx + nw / 2, ny + nh / 2); g.rotate(rot || 0); R(g, -nw / 2 + 3, -nh / 2 + 3, nw, nh, 'rgba(0,0,0,.18)'); R(g, -nw / 2, -nh / 2, nw, nh, col);
        lines.forEach((l, i) => typeof l === 'string' ? txt(g, l, -nw / 2 + 6, -nh / 2 + 10 + i * 12, 9, '#3a2c22') : R(g, -nw / 2 + 6, -nh / 2 + 8 + i * 9, l * (nw - 12), 2, 'rgba(60,44,30,.45)'));
        g.fillStyle = pin; g.beginPath(); g.arc(0, -nh / 2 + 4, 3.5, 0, 7); g.fill(); g.restore(); };
      note(x + 10, y + 10, 70, 58, '#fffaf0', ['탕비실 이용 안내', .9, .7, .8, .6], '#d8443a', -.04);
      note(x + 88, y + 12, 50, 44, '#ffe98a', ['물은 표시선', '까지만!', .7], '#3f7fd8', .06);
      note(x + 18, y + 74, 64, 50, '#e9f3ff', ['정수기 점검표', .9, .9, .9], '#3fae5a', .03);
      note(x + 92, y + 62, 46, 40, '#ffd1dc', ['믹스 2개', '= 1잔', .6], '#d8443a', -.08); };
    const winCity = (x, y, w, hh, mode) => { /* 창 + 블라인드 + 바깥 도시 */
      R(g, x - 8, y - 8, w + 16, hh + 16, mode === 'night' ? '#1b2138' : '#f4efe6'); R(g, x - 8, y + hh + 2, w + 16, 8, mode === 'night' ? '#141a2e' : '#d8cfbf');
      const sky = mode === 'dusk' ? [[0, '#5b4b8c'], [.55, '#c06f8e'], [1, '#f2a66a']] : mode === 'night' ? [[0, '#0b1026'], [1, '#22305e']] : mode === 'morning' ? [[0, '#8fcaf2'], [1, '#e9f6ff']] : [[0, '#9fd0ef'], [1, '#e0f1fb']];
      g.fillStyle = lg(g, 0, y, 0, y + hh, sky); g.fillRect(x, y, w, hh);
      if (mode === 'morning') { g.fillStyle = rg(g, x + w * .78, y + hh * .3, 4, 60, [[0, 'rgba(255,255,230,1)'], [.3, 'rgba(255,248,200,.6)'], [1, 'rgba(255,248,200,0)']]); g.fillRect(x, y, w, hh); }
      const br = rnd0(31 + w);
      for (let bx = x; bx < x + w;) { const bw = 14 + br() * 26, bh = hh * (.25 + br() * .5); const col = mode === 'night' ? '#141b33' : mode === 'dusk' ? '#4a3a62' : '#9db6c8';
        R(g, bx, y + hh - bh, bw, bh, col);
        for (let wy = y + hh - bh + 5; wy < y + hh - 4; wy += 7) for (let wx = bx + 3; wx < bx + bw - 3; wx += 6) if (br() < (mode === 'night' ? .45 : mode === 'dusk' ? .35 : .15)) R(g, wx, wy, 3, 3, mode === 'night' ? '#ffd77a' : mode === 'dusk' ? '#ffc98a' : 'rgba(255,255,255,.6)');
        bx += bw + 2; }
      R(g, x + w / 2 - 2, y, 4, hh, mode === 'night' ? '#1b2138' : '#f4efe6');
      if (mode !== 'morning') for (let by = y + 4; by < y + hh * .42; by += 7) { R(g, x, by, w, 4, mode === 'night' ? '#2b3352' : '#efe6d4'); R(g, x, by + 4, w, 1, 'rgba(0,0,0,.18)'); }
      R(g, x + 6, y, 2, hh * .42, 'rgba(0,0,0,.2)'); };
    const spot = (x, col) => { R(g, x - 14, 0, 28, 10, '#2b2b30'); R(g, x - 10, 10, 20, 8, '#44444c'); g.fillStyle = rg(g, x, 18, 2, 170, [[0, col.replace(')', ',.55)').replace('rgb', 'rgba')], [1, 'rgba(255,230,180,0)']]);
      g.beginPath(); g.moveTo(x - 10, 18); g.lineTo(x + 10, 18); g.lineTo(x + 90, yC); g.lineTo(x - 90, yC); g.fill(); };
    const clock = (x, y, hr, mn) => { g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); g.fillStyle = '#fffdf5'; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(g, x + Math.sin(a) * 16 - 1, y - Math.cos(a) * 16 - 1, 2, 2, '#333'); }
      const hand = (a, l, w) => { g.strokeStyle = '#222'; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); };
      hand((hr % 12 + mn / 60) / 12 * Math.PI * 2, 10, 3); hand(mn / 60 * Math.PI * 2, 15, 2); };
    const shelfItems = (x, y, kinds) => { let cx = x; for (const k of kinds) {
      if (k === 'jar') { R(g, cx, y - 26, 20, 26, 'rgba(220,235,240,.85)'); R(g, cx + 2, y - 18, 16, 16, '#6b3f22'); R(g, cx - 1, y - 30, 22, 5, '#c43'); cx += 28; }
      else if (k === 'tea') { R(g, cx, y - 22, 30, 22, '#7fb069'); R(g, cx, y - 22, 30, 6, '#5d8f4a'); txt(g, '녹차', cx + 15, y - 9, 9, '#fff', 'center'); cx += 36; }
      else if (k === 'mug') { R(g, cx, y - 18, 18, 18, '#d8e4f0'); g.strokeStyle = '#d8e4f0'; g.lineWidth = 3; g.beginPath(); g.arc(cx + 20, y - 10, 5, -1.4, 1.4); g.stroke(); cx += 30; }
      else if (k === 'box') { R(g, cx, y - 28, 34, 28, '#e8b24a'); R(g, cx, y - 28, 34, 6, '#c9902e'); txt(g, '믹스', cx + 17, y - 12, 10, '#5a2e12', 'center'); cx += 40; }
      else if (k === 'books') { ['#c0504d', '#4f81bd', '#9bbb59', '#8064a2'].forEach((col, i) => R(g, cx + i * 7, y - 26 + (i % 2) * 3, 6, 26 - (i % 2) * 3, col)); cx += 34; } } };

    if (id === 'base') {
      R(g, 0, yC - 70, W, 70, '#cfae86'); for (let x = 0; x < W; x += 24) R(g, x, yC - 70, 1, 70, 'rgba(90,60,30,.18)'); R(g, 0, yC - 72, W, 3, th.trim);
      winCity(40, 70, 200, 150, 'dusk');
      cork(620, 66, 150, 132);
      shelf(300, 150, 140); plant(332, 150, 1); shelfItems(360, 150, ['jar', 'mug']);
      spot(330, 'rgb(255,214,150)'); spot(560, 'rgb(255,214,150)');
      g.fillStyle = 'rgba(255,170,90,.10)'; g.fillRect(0, 0, W, H);
    } else if (id === 'cafe') {
      for (let y = 30; y < yC; y += 16) for (let x = (y / 16 % 2) * 16 - 16; x < W; x += 32) { R(g, x + 1, y + 1, 30, 14, '#eef2ec'); R(g, x + 1, y + 1, 30, 2, '#ffffff'); R(g, x + 1, y + 13, 30, 2, '#cfd8cf'); }
      R(g, 0, 0, W, 30, '#5d7a6a');
      for (const lx of [210, 430, 650]) { R(g, lx - 1, 0, 2, 70, '#333'); g.fillStyle = '#2f3a34'; g.beginPath(); g.moveTo(lx - 26, 96); g.lineTo(lx + 26, 96); g.lineTo(lx + 12, 70); g.lineTo(lx - 12, 70); g.fill();
        g.fillStyle = rg(g, lx, 100, 2, 120, [[0, 'rgba(255,236,190,.7)'], [1, 'rgba(255,236,190,0)']]); g.beginPath(); g.moveTo(lx - 26, 96); g.lineTo(lx + 26, 96); g.lineTo(lx + 110, yC); g.lineTo(lx - 110, yC); g.fill(); R(g, lx - 8, 94, 16, 4, '#fff6d8'); }
      R(g, 40, 120, 150, 110, '#3a2a22'); R(g, 46, 126, 138, 98, '#26302a'); txt(g, "TODAY'S", 115, 142, 12, '#f5e6c8', 'center'); txt(g, '오늘의 커피', 115, 162, 15, '#ffd98a', 'center');
      txt(g, '믹스커피 ··· 0원', 115, 186, 11, '#e9efe9', 'center'); txt(g, '아메리카노 ··· 0원', 115, 204, 11, '#e9efe9', 'center');
      shelf(620, 150, 180, '#6a4a32'); shelfItems(628, 150, ['jar', 'jar', 'tea', 'mug']); plant(770, 150, .8);
    } else if (id === 'retro') {
      R(g, 0, yC - 130, W, 130, '#9ad1bf'); for (let y = yC - 130; y < yC; y += 22) for (let x = 0; x < W; x += 22) { R(g, x, y, 21, 21, (x / 22 + y / 22) % 2 ? '#a5d8c6' : '#93ccb8'); R(g, x, y, 21, 2, 'rgba(255,255,255,.35)'); }
      R(g, 0, yC - 134, W, 5, '#5f9c88');
      R(g, 200, 8, 420, 10, '#e9e9e2'); R(g, 206, 18, 408, 6, '#fbfff8'); g.fillStyle = 'rgba(240,255,240,.22)'; g.beginPath(); g.moveTo(206, 24); g.lineTo(614, 24); g.lineTo(780, yC); g.lineTo(40, yC); g.fill();
      /* 오래된 순간온수기(벽걸이) + 배관 */
      R(g, 54, 70, 96, 130, '#e6dccb'); R(g, 54, 70, 96, 8, '#cfc3ad'); R(g, 66, 92, 72, 36, '#3b3b3b'); R(g, 70, 96, 30, 12, '#ff7b3a'); txt(g, '온수기', 102, 146, 12, '#6a5a48', 'center');
      g.fillStyle = '#e04b2f'; g.beginPath(); g.arc(122, 110, 7, 0, 7); g.fill(); R(g, 80, 200, 6, yC - 200, '#9aa0a6'); R(g, 118, 200, 6, yC - 200, '#b87333');
      /* 달력 */
      R(g, 650, 64, 120, 128, '#fffdf6'); R(g, 650, 64, 120, 26, '#d9534f'); txt(g, '12월', 710, 77, 14, '#fff', 'center');
      for (let i = 0; i < 31; i++) txt(g, String(i + 1), 662 + (i % 7) * 16, 100 + Math.floor(i / 7) * 18, 8, i % 7 === 0 ? '#d9534f' : '#444', 'center');
      shelf(330, 150, 150, '#a0764e'); shelfItems(340, 150, ['box', 'tea', 'mug']);
    } else if (id === 'night') {
      winCity(50, 70, 230, 160, 'night');
      g.fillStyle = rg(g, 420, 120, 10, 330, [[0, 'rgba(255,200,130,.30)'], [1, 'rgba(255,200,130,0)']]); g.fillRect(0, 0, W, H);
      R(g, 400, 0, 40, 14, '#20242e'); g.fillStyle = 'rgba(255,214,150,.18)'; g.beginPath(); g.moveTo(404, 14); g.lineTo(436, 14); g.lineTo(560, yC); g.lineTo(280, yC); g.fill();
      clock(700, 80, 22, 0); txt(g, 'PM 10:00', 700, 116, 11, '#ffd98a', 'center');
      R(g, 610, 140, 70, 58, '#ffe98a'); txt(g, '야근 화이팅!', 645, 160, 10, '#3a2c22', 'center'); txt(g, '커피는 셀프', 645, 178, 9, '#3a2c22', 'center');
      R(g, 700, 146, 60, 50, '#a8d8ff'); txt(g, '막차 11:40', 730, 168, 9, '#22304a', 'center');
      shelf(330, 150, 140, '#3a2e2a'); shelfItems(345, 150, ['jar', 'mug', 'mug']);
      g.fillStyle = 'rgba(30,40,90,.18)'; g.fillRect(0, 0, W, H);
    } else {
      winCity(470, 48, 330, 180, 'morning');
      g.fillStyle = 'rgba(255,250,220,.22)'; for (let i = 0; i < 4; i++) { const x0 = 480 + i * 80; g.beginPath(); g.moveTo(x0, 60); g.lineTo(x0 + 40, 60); g.lineTo(x0 - 160, yC); g.lineTo(x0 - 230, yC); g.fill(); }
      clock(120, 76, 8, 50); txt(g, 'AM 8:50', 120, 112, 11, '#7a5a3a', 'center');
      shelf(60, 160, 180, '#c8a77a'); plant(90, 160, .9); shelfItems(120, 160, ['books', 'mug', 'jar']);
      for (const hx of [300, 380]) { R(g, hx, 0, 2, 50, '#8a7a60'); plant(hx + 1, 80, .7); }
      R(g, 0, yC - 60, W, 60, '#f3e7cf'); R(g, 0, yC - 62, W, 3, th.trim);
    }
    /* 벽 아래 그늘(조리대 뒤) */
    g.fillStyle = lg(g, 0, yC - 40, 0, yC + 4, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.25)']]); g.fillRect(0, yC - 40, W, 44);
    return c;
  }

  /* ---------- 조리대 윗면 · 앞면 ---------- */
  function counterTop(id) {
    const [c, g] = cv(1024, 512), k = TH[id].counter, rnd = rnd0(k.length * 131 + 7);
    if (k === 'wood' || k === 'dark' || k === 'birch') {
      const base = k === 'wood' ? ['#a8744a', '#9c6a42', '#b07c50'] : k === 'dark' ? ['#5a3a28', '#4e3222', '#634030'] : ['#e2c79e', '#d8bc92', '#ead2ac'];
      for (let y = 0, i = 0; y < 512; y += 64, i++) { R(g, 0, y, 1024, 64, base[i % 3]); R(g, 0, y, 1024, 2, 'rgba(0,0,0,.18)');
        for (let j = 0; j < 40; j++) { const gy = y + 3 + rnd() * 58; g.fillStyle = rnd() < .7 ? 'rgba(60,30,10,.12)' : 'rgba(255,230,190,.10)'; g.fillRect(rnd() * 1024, gy, 60 + rnd() * 300, 1 + (rnd() < .3)); } }
    } else if (k === 'marble') {
      R(g, 0, 0, 1024, 512, '#f1f0ec');
      for (let i = 0; i < 26; i++) { let x = rnd() * 1024, y = rnd() * 512; g.strokeStyle = `rgba(120,120,130,${(.08 + rnd() * .18).toFixed(2)})`; g.lineWidth = .6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y);
        for (let s = 0; s < 8; s++) { x += 30 + rnd() * 60; y += (rnd() - .5) * 60; g.lineTo(x, y); } g.stroke(); }
    } else {
      for (let y = 0; y < 512; y += 64) for (let x = 0; x < 1024; x += 64) { R(g, x, y, 64, 64, '#f2efe6'); R(g, x + 2, y + 2, 60, 60, (x / 64 + y / 64) % 2 ? '#bfe3d6' : '#d3ede3'); R(g, x + 2, y + 2, 60, 3, 'rgba(255,255,255,.45)'); }
    }
    return c; }
  function counterFront(id) {
    const [c, g] = cv(1024, 256), k = TH[id].counter;
    const col = { wood: ['#7a5034', '#6a442c'], dark: ['#3a2618', '#2e1e14'], birch: ['#cdb08a', '#bfa27c'], marble: ['#3d4a44', '#34403a'], tile: ['#f2efe6', '#e2ddd0'] }[k];
    R(g, 0, 0, 1024, 256, col[0]); R(g, 0, 0, 1024, 18, 'rgba(255,255,255,.12)');
    for (let x = 0; x < 1024; x += 256) { R(g, x + 6, 30, 244, 200, col[1]); R(g, x + 6, 30, 244, 3, 'rgba(0,0,0,.25)'); R(g, x + 110, 50, 36, 8, k === 'tile' ? '#8a8a8a' : '#c9b48a'); }
    return c; }

  /* ---------- 컵 바깥 무늬 + 수위 확인창(불투명 컵은 정면에 세로 창 · 눈금) — u: 둘레(0.5 = 화면 정면), v: 아래→위 ---------- */
  function cupTex(cp) {
    const Wt = 512, Ht = 256, [c, g] = cv(Wt, Ht);
    const vy = y => Ht - (y / cp.h) * Ht;      /* 컵 높이 y → 텍스처 줄 */
    R(g, 0, 0, Wt, Ht, cp.body);
    if (cp.kind === 'glass' || cp.kind === 'plastic') {
      g.clearRect(0, 0, Wt, Ht); g.fillStyle = 'rgba(225,242,252,.26)'; g.fillRect(0, 0, Wt, Ht);
      if (cp.print === 'ribs') for (let y = 20; y < Ht - 30; y += 22) R(g, 0, y, Wt, 3, 'rgba(255,255,255,.28)');
      R(g, 0, 0, Wt, 6, 'rgba(255,255,255,.45)');
      /* 유리 반사 줄(정면 양옆) — 컵 윤곽이 보이게 */
      for (const [u, w, a] of [[.37, 12, .5], [.4, 4, .35], [.66, 7, .4], [.12, 20, .18], [.88, 20, .18]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(Math.round(u * Wt), 8, w, Ht - 16); }
      return { c, win: null }; }
    /* 종이 결 · 머그 광택 */
    const rnd = rnd0(cp.id.length * 41 + 3);
    if (cp.kind === 'paper') for (let i = 0; i < 900; i++) R(g, rnd() * Wt, rnd() * Ht, 2, 1, cp.print === 'kraft' ? 'rgba(90,55,25,.18)' : 'rgba(0,0,0,.04)');
    if (cp.print === 'kraft') { for (let i = 0; i < 1600; i++) R(g, rnd() * Wt, rnd() * Ht, 1, 1, rnd() < .5 ? 'rgba(80,45,20,.25)' : 'rgba(255,230,190,.2)'); }
    R(g, 0, 0, Wt, 10, cp.rim); R(g, 0, Ht - 6, Wt, 6, 'rgba(0,0,0,.12)');
    /* 무늬(창 피해서 양옆) */
    const deco = u => {
      const x = u * Wt;
      if (cp.print === 'logo') { g.fillStyle = '#2B3A55'; g.beginPath(); g.arc(x, 110, 26, 0, 7); g.fill(); txt(g, '지력', x, 104, 15, '#F2BB66', 'center'); txt(g, '상사', x, 120, 11, '#fff', 'center'); txt(g, 'JIRYEOK', x, 152, 12, '#2B3A55', 'center'); }
      else if (cp.print === 'kraft') { g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(x, 110, 16, 24, .4, 0, 7); g.fill(); g.strokeStyle = '#c99b67'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 8, 92); g.quadraticCurveTo(x + 6, 110, x - 2, 130); g.stroke(); txt(g, 'COFFEE', x, 150, 12, '#5a3418', 'center'); }
      else if (cp.print === 'wave') { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); for (let k = -50; k <= 50; k += 4) g.lineTo(x + k, 130 + Math.sin(k / 9) * 8); g.stroke(); txt(g, '☕', x, 96, 24, '#fff', 'center'); }
      else if (cp.print === 'heart') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x, 132); g.bezierCurveTo(x - 30, 108, x - 16, 86, x, 102); g.bezierCurveTo(x + 16, 86, x + 30, 108, x, 132); g.fill(); }
      else if (cp.print === 'navy') { txt(g, '지력상사', x, 104, 17, '#F2BB66', 'center'); R(g, x - 36, 118, 72, 3, '#F2BB66'); txt(g, 'SINCE 1998', x, 134, 10, '#cfd8ec', 'center'); }
      else if (cp.print === 'sleeve') { /* 홀더 띠 */ }
      else if (!cp.print && cp.kind === 'paper') { g.fillStyle = '#c9a26a'; g.beginPath(); g.arc(x, 118, 14, 0, 7); g.fill(); g.fillStyle = cp.body; g.beginPath(); g.arc(x + 4, 114, 10, 0, 7); g.fill(); }
    };
    deco(.25); deco(.75);
    if (cp.print === 'sleeve') { const y0 = vy(cp.h * .72), y1 = vy(cp.h * .3); R(g, 0, y0, Wt, y1 - y0, '#c79a62'); for (let i = 0; i < 1200; i++) R(g, rnd() * Wt, y0 + rnd() * (y1 - y0), 1, 1, 'rgba(90,55,25,.3)');
      for (const u of [.25, .75]) { g.fillStyle = '#5a3418'; g.beginPath(); g.arc(u * Wt, (y0 + y1) / 2, 14, 0, 7); g.fill(); txt(g, 'HOT', u * Wt, (y0 + y1) / 2, 9, '#f6e7cf', 'center'); }
      R(g, 0, y0, Wt, 3, 'rgba(0,0,0,.2)'); R(g, 0, y1 - 3, Wt, 3, 'rgba(0,0,0,.2)'); }
    if (cp.kind === 'mug') { g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(.58 * Wt, 0, 10, Ht); g.fillRect(.6 * Wt + 14, 0, 4, Ht); }
    /* 수위 확인창: 정면(u 0.44~0.56) 투명 + 테두리 + 10% 눈금 */
    const x0 = Math.round(.43 * Wt), x1 = Math.round(.57 * Wt), yT = Math.round(vy(cp.base + innerH(cp) * .985)), yB = Math.round(vy(cp.base + .01));
    g.clearRect(x0, yT, x1 - x0, yB - yT); g.fillStyle = 'rgba(230,244,250,.16)'; g.fillRect(x0, yT, x1 - x0, yB - yT);
    const edge = cp.print === 'navy' || cp.body === '#4f86c6' ? 'rgba(255,255,255,.9)' : 'rgba(60,70,90,.65)';
    R(g, x0 - 3, yT, 3, yB - yT, edge); R(g, x1, yT, 3, yB - yT, edge);
    for (let i = 1; i < 10; i++) { const y = Math.round(vy(cp.base + innerH(cp) * i / 10)); R(g, x0, y - 1, i % 5 ? 8 : 14, 2, edge); R(g, x1 - (i % 5 ? 8 : 14), y - 1, i % 5 ? 8 : 14, 2, edge); }
    return { c, win: [x0 / Wt, x1 / Wt] };
  }
  const innerH = cp => cp.h - cp.base;

  /* ---------- 거품 · 물줄기 · 김 · 물받이 ---------- */
  const foam = () => { const [c, g] = cv(128, 128), rnd = rnd0(77); g.fillStyle = rg(g, 64, 64, 10, 64, [[0, 'rgba(214,170,120,.0)'], [.55, 'rgba(222,184,138,.55)'], [.92, 'rgba(236,206,166,.95)'], [1, 'rgba(236,206,166,1)']]); g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 120; i++) { const a = rnd() * 7, r = 30 + rnd() * 34; g.fillStyle = `rgba(250,232,205,${(.3 + rnd() * .5).toFixed(2)})`; g.beginPath(); g.arc(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 1 + rnd() * 2.4, 0, 7); g.fill(); } return c; };
  const stream = () => { const [c, g] = cv(32, 128); for (let y = 0; y < 128; y++) { const a = .55 + .35 * Math.sin(y / 128 * Math.PI * 6) * Math.sin(y / 128 * Math.PI * 2 + 1); g.fillStyle = `rgba(235,248,255,${a.toFixed(2)})`; g.fillRect(0, y, 32, 1); }
    g.fillStyle = 'rgba(255,255,255,.9)'; for (let y = 0; y < 128; y += 16) g.fillRect(12, y, 4, 7); return c; };
  const steam = () => { const [c, g] = cv(64, 64); g.fillStyle = rg(g, 32, 32, 2, 32, [[0, 'rgba(255,255,255,.55)'], [.5, 'rgba(255,255,255,.22)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(0, 0, 64, 64); return c; };
  const tray = () => { const [c, g] = cv(256, 256); g.fillStyle = lg(g, 0, 0, 256, 256, [[0, '#d9dde2'], [1, '#aab1b9']]); g.fillRect(0, 0, 256, 256);
    for (let y = 26; y < 236; y += 22) { R(g, 24, y, 208, 10, '#3c4148'); R(g, 24, y + 10, 208, 2, 'rgba(255,255,255,.6)'); } return c; };

  /* ---------- 정수기 앞 패널(버튼 자리 · 글씨 · 로고 스티커) ---------- */
  function panel(id) {
    const [c, g] = cv(512, 256);
    const sticker = (x, y) => { rr(g, x, y, 92, 30, 6); g.fillStyle = '#2B3A55'; g.fill(); txt(g, '지력상사', x + 46, y + 11, 12, '#F2BB66', 'center'); txt(g, '탕비실 03', x + 46, y + 23, 8, '#fff', 'center'); };
    if (id === 'steel' || id === 'home' || id === 'retro') {
      const bgc = id === 'steel' ? '#1d2026' : id === 'home' ? '#e9f1f8' : '#efe4c8', fg = id === 'steel' ? '#e8eef5' : '#2b3a55';
      rr(g, 10, 10, 492, 236, 26); g.fillStyle = bgc; g.fill();
      if (id === 'steel') { g.fillStyle = lg(g, 0, 10, 0, 120, [[0, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]); rr(g, 10, 10, 492, 110, 26); g.fill(); }
      txt(g, '온수', 136, 196, 22, '#ff6b5a', 'center'); txt(g, 'HOT', 136, 222, 13, fg, 'center');
      txt(g, '냉수', 376, 196, 22, '#5ab0ff', 'center'); txt(g, 'COLD', 376, 222, 13, fg, 'center');
      txt(g, id === 'retro' ? '뜨거워요! 조심' : '꾹 누르면 나와요', 256, 40, 14, fg, 'center');
      txt(g, '● 전원', 236, 128, 11, fg, 'center'); sticker(404, 22);
    } else if (id === 'black') {
      rr(g, 10, 10, 492, 236, 18); g.fillStyle = '#0d0e11'; g.fill(); g.strokeStyle = '#c9a24a'; g.lineWidth = 3; rr(g, 16, 16, 480, 224, 14); g.stroke();
      txt(g, 'PREMIUM', 256, 40, 14, '#c9a24a', 'center'); txt(g, 'HOT', 136, 210, 15, '#ff8a6a', 'center'); txt(g, 'COLD', 376, 210, 15, '#7ec4ff', 'center'); sticker(404, 200);
    } else {
      rr(g, 10, 10, 492, 236, 22); g.fillStyle = '#f4f6f8'; g.fill(); rr(g, 150, 22, 212, 76, 10); g.fillStyle = '#10161f'; g.fill();
      txt(g, '85°C', 256, 62, 34, '#7ef0c8', 'center'); txt(g, 'HOT WATER', 256, 88, 10, '#7ef0c8', 'center');
      txt(g, '온수', 136, 214, 16, '#e5533d', 'center'); txt(g, '냉수', 376, 214, 16, '#2f7fd8', 'center'); txt(g, '터치해서 출수', 256, 128, 11, '#556', 'center'); sticker(22, 22);
    }
    return c; }

  /* ---------- 소품 라벨 ---------- */
  function label(kind) {
    const [c, g] = cv(256, 128);
    const L = {
      mix:   () => { R(g, 0, 0, 256, 128, '#e8b24a'); R(g, 0, 0, 256, 26, '#c62f2a'); txt(g, '지력 믹스커피', 128, 13, 15, '#fff', 'center'); txt(g, '100T', 128, 64, 34, '#5a2e12', 'center'); txt(g, '커피·크림·설탕', 128, 102, 13, '#5a2e12', 'center'); },
      tea:   () => { R(g, 0, 0, 256, 128, '#7fb069'); R(g, 0, 96, 256, 32, '#5d8f4a'); txt(g, '현미녹차', 128, 50, 26, '#fff', 'center'); txt(g, '티백 50', 128, 112, 13, '#eaf6e0', 'center'); },
      milk:  () => { R(g, 0, 0, 256, 128, '#f6f8fb'); R(g, 0, 84, 256, 44, '#3a7bd5'); txt(g, '우유', 128, 46, 34, '#3a7bd5', 'center'); txt(g, '1A 신선', 128, 106, 14, '#fff', 'center'); },
      tissue:() => { R(g, 0, 0, 256, 128, '#e5eef7'); for (let x = 0; x < 256; x += 32) R(g, x, 0, 16, 128, '#d4e2f0'); txt(g, '티슈', 128, 64, 22, '#4a6a8a', 'center'); },
      bean:  () => { R(g, 0, 0, 256, 128, '#f5ead6'); txt(g, 'COFFEE', 128, 46, 26, '#4a2a14', 'center'); txt(g, '원두', 128, 86, 18, '#7a4a24', 'center'); },
      sugar: () => { R(g, 0, 0, 256, 128, '#ffffff'); txt(g, 'SUGAR', 128, 64, 30, '#c0504d', 'center'); },
      syrup: () => { R(g, 0, 0, 256, 128, '#3a1e10'); txt(g, '바닐라', 128, 50, 24, '#f6d9a0', 'center'); txt(g, 'SYRUP', 128, 88, 16, '#f6d9a0', 'center'); },
      log:   () => { R(g, 0, 0, 256, 128, '#fffdf4'); txt(g, '정수기 점검표', 128, 18, 16, '#2b3a55', 'center'); for (let y = 36; y < 128; y += 16) { R(g, 10, y, 236, 1, '#99a'); txt(g, '✔', 230, y + 8, 11, '#3fae5a', 'center'); } } };
    L[kind](); return c; }

  return { TH, bg, counterTop, counterFront, cupTex, foam, stream, steam, tray, panel, label, FNT };
})();
