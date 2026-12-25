# v12.3 빈 택시 잡기 효과 보강: (찾을 글, 바꿀 글)
E = [
(r"""    const cv = h('canvas', { class: 'lowres tx-cv', width: W, height: H }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
""",
 r"""    /* v12.3: 화면은 1704×1096(도트 네 배) — 차 · 배경은 426 좌표 그대로, 직원 · 글자 · 빛은 또렷하게 */
    const cv = h('canvas', { class: 'lowres hires tx-cv', width: W * 4, height: H * 4 }), g = cv.getContext('2d'); g.scale(4, 4); g.imageSmoothingEnabled = false;
"""),
(r"""    /* ---- 김사원 on the pavement ---- */
    const kim = { x: 236, y: 186, mode: 'wait', t: 0, look: rand(2.5, 4), alpha: 1, tx: 0, ty: 0 };
""",
 r"""    /* ---- v12.3 장소 다섯 곳: 하늘 · 건물과 앞 소품 · 도로 재질을 426×274 도트로 새로 그려 네 배로 구움(글자만 또렷하게) ---- */
    const TS = window.__taxiTest || {}, PREV = window.__taxiPrev || {}, roll = (n, want, last) => { if (want != null) return want % n; let v = Math.floor(Math.random() * n); if (v === last) v = (v + 1 + Math.floor(Math.random() * (n - 1))) % n; return v; };
    const MI = roll(5, TS.map, PREV.map), SI = roll(9, TS.staff, PREV.staff); window.__taxiPrev = { map: MI, staff: SI };
    const MAP = [{ id: 'cherry', name: '봄밤 벚꽃길', tint: ['#1a1440', .14], say: ['벚꽃은 예쁜데…', '꽃길로 퇴근하자!'], beam: 1 }, { id: 'rain', name: '비 오는 사거리', tint: ['#0e2040', .2], say: ['비가 많이 오네…', '신발 다 젖겠다…'], beam: 1.5 }, { id: 'snow', name: '첫눈 내리는 회사 앞', tint: ['#33507e', .12], say: ['첫눈이다!', '손 시려…'], beam: 1 }, { id: 'neon', name: '네온 먹자골목', tint: ['#4a1050', .14], say: ['치킨 냄새…', '참자, 집밥이다!'], beam: 1 }, { id: 'river', name: '안개 낀 강변', tint: ['#a08aa8', .1], say: ['안개가 자욱하네…', '공기 좋다~'], beam: 1.35 }][MI];
    const lowCv = (w, hh) => { const k = document.createElement('canvas'); k.width = w; k.height = hh; return k; };
    const up4 = src => { const k = lowCv(src.width * 4, src.height * 4), q = k.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(src, 0, 0, k.width, k.height); q.scale(4, 4); return [k, q]; };
    const FONT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
    const SCN = (() => {
      const L = lowCv(W, H), q = L.getContext('2d'), K = lowCv(W, 200), k0 = K.getContext('2d'); let sd = 4201 + MI * 977; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
      const r = (x, y, w, hh, col) => { q.fillStyle = col; q.fillRect(x | 0, y | 0, w | 0, hh | 0); }, k = (x, y, w, hh, col) => { k0.fillStyle = col; k0.fillRect(x | 0, y | 0, w | 0, hh | 0); };
      const disc = (f, cx, cy, rad, col, sx) => { sx = sx || 1; for (let y = -rad; y <= rad; y++) { const w = Math.round(Math.sqrt(Math.max(0, rad * rad - y * y)) * sx); f(cx - w, cy + y, w * 2 + 1, 1, typeof col === 'function' ? col(y / rad) : col); } };
      const bands = (cols, hh) => cols.forEach((v, j) => { k(0, j * hh, W, hh + 2, v); if (j) for (let x = (j % 2) * 2; x < W; x += 4) { k(x, j * hh - 1, 2, 1, v); if (x % 8 < 4) k(x + 1, j * hh - 3, 1, 1, v); } });
      const TXT = [], GLO = [], blink = [], flk = [], NEON = [], tx = (s, x, y, px, col, o) => TXT.push(Object.assign({ s, x, y, px, col }, o)), glo = (x, y, w, hh, rgb, a) => GLO.push([x, y, w, hh, rgb, a]);
      const wins = (x, y, w, hh, sx, sy, ww, wh, p, on, off) => { for (let wy = y; wy + wh <= y + hh; wy += sy) for (let wx = x; wx + ww <= x + w; wx += sx) { const lit = R() < p; r(wx, wy, ww, wh, lit ? on[R() * on.length | 0] : off); if (lit && R() < .06 && flk.length < 18) flk.push([wx, wy, ww, wh, off]); } };
      const grain = (n, cols, y0) => { for (let i = 0; i < n; i++) r(R() * W, y0 + R() * (H - y0), 1 + (R() < .2 ? 1 : 0), 1, cols[R() * cols.length | 0]); };
      const tiles = (a, b, line, w) => { for (let y = 172; y < 188; y += 4) for (let x = (y / 4 % 2) * (w >> 1) - w; x < W; x += w) { r(x, y, w, 4, R() < .6 ? a : b); r(x, y, w, 1, line); r(x, y, 1, 4, line); } };
      const curb = (hi, mid, lo) => { r(0, 188, W, 2, mid); r(0, 190, W, 2, lo); r(0, 188, W, 1, hi); };
      const lamp = (x, y0, pole, hi, head, rgb) => { r(x, y0, 3, 186 - y0, pole); r(x + 1, y0, 1, 186 - y0, hi); r(x - 2, 182, 7, 4, pole); r(x, y0 - 2, 12, 2, pole); r(x + 9, y0 - 2, 8, 4, pole); r(x + 10, y0 + 1, 6, 2, head); glo(x + 13, y0 + 4, 86, 66, rgb, .34); glo(x + 13, 184, 74, 18, rgb, .3); };
      /* 젖은 길: 윗부분을 뒤집어 눌러 비추고 줄마다 살짝 어긋나게 */
      const mirror = (a, sq, wob) => { q.save(); q.globalAlpha = a; for (let y = 192; y < H; y++) { const sy = Math.round(187 - (y - 192) * sq); if (sy < 0) break; q.drawImage(L, 0, sy, W, 1, Math.round(Math.sin(y * 1.7) * wob + (R() - .5) * wob), y, W, 1); } q.restore(); };
      const skyline = (x, step, y0, cols, on, off, p) => { while (x < W) { const w = 16 + R() * step | 0, hh = y0 + R() * y0 * 1.1 | 0, y = 172 - hh, col = cols[R() * cols.length | 0]; r(x, y, w, hh, col); r(x, y, w, 1, 'rgba(255,255,255,.12)'); r(x + w - 2, y, 2, hh, 'rgba(0,0,0,.2)'); const t = R(); if (t < .35) wins(x + 2, y + 4, w - 4, hh - 8, 3, 4, 1, 3, p, on, off); else if (t < .7) wins(x + 2, y + 4, w - 4, hh - 8, 4, 5, 2, 2, p, on, off); else wins(x + 2, y + 4, w - 4, hh - 8, 6, 6, 5, 3, p, on, off); if (R() < .4) { r(x + (w >> 1), y - 9, 1, 9, col); blink.push([x + (w >> 1) - 1, y - 11, 2, '#ff4040']); } else if (R() < .5) r(x + 3, y - 4, 8, 4, col); x += w + (R() * 3 | 0); } };
      const V = {};
      if (MI === 0) {
        k0.drawImage(A.sky, 0, 0); q.drawImage(A.city, 0, 0);
        /* 등불 줄과 떨어진 꽃잎 */
        for (let x = 0; x < W; x++) { const y = 118 + Math.round(Math.sin((x % 117) / 117 * Math.PI) * 9); if (x > 97 && x < 331) r(x, y, 1, 1, '#4a3658'); }
        for (let i = 0; i < 9; i++) { const x = 109 + i * 26, y = 119 + Math.round(Math.sin((x % 117) / 117 * Math.PI) * 9), col = i % 2 ? ['#ff9ab8', '#ffd0de', '#c4638e'] : ['#ffc46a', '#ffe9b0', '#c4803a']; r(x - 2, y, 6, 7, col[0]); r(x - 1, y, 3, 7, col[1]); r(x - 2, y + 6, 6, 1, col[2]); r(x, y + 7, 1, 2, col[2]); glo(x + 1, y + 3, 34, 30, i % 2 ? '255,150,190' : '255,200,120', .3); }
        for (let i = 0; i < 150; i++) { const e = R() < .7; r(R() * W, e ? 183 + R() * 9 : 194 + R() * 76, 1 + (R() < .4 ? 1 : 0), 1, ['#f6b8d0', '#e88ab0', '#ffd6e6'][R() * 3 | 0]); }
      }
      if (MI === 1) {
        bands(['#0b1220', '#0f1929', '#142236', '#1a2b43', '#213651', '#2a425f', '#36506d', '#445f7b'], 22);
        for (let i = 0; i < 34; i++) { const x = R() * W, y = R() * 62, rad = 5 + R() * 11 | 0; disc(k, x | 0, y | 0, rad, v => v > .35 ? '#223550' : v < -.3 ? '#0f1a2b' : '#182740', 2.1); }
        let x = -4; while (x < W) { const w = 14 + R() * 20 | 0, hh = 40 + R() * 44 | 0; r(x, 172 - hh, w, hh, '#2b4059'); r(x, 172 - hh, w, 1, '#3d5670'); for (let i = 0; i < 8; i++) if (R() < .5) r(x + 2 + R() * (w - 4), 174 - hh + R() * (hh - 6), 1, 2, '#7f9fb8'); x += w + 2; }
        skyline(-6, 16, 52, ['#16233a', '#1a2942', '#132036'], ['#cfe8ff', '#8fc4e8', '#ffd98a', '#e8f6ff'], '#0f1a2c', .34);
        /* 모퉁이 건물의 전광판 */
        r(286, 46, 64, 126, '#1c2c46'); r(286, 46, 64, 1, '#48627e'); r(348, 46, 2, 126, '#0f1a2c'); wins(290, 102, 56, 40, 5, 6, 3, 3, .5, ['#cfe8ff', '#ffd98a'], '#0f1a2c'); r(290, 54, 56, 40, '#0c1420'); r(292, 56, 52, 36, '#1f7fb8'); r(292, 56, 52, 12, '#48b4e0'); r(292, 84, 52, 8, '#155a88'); disc(r, 318, 68, 8, '#ffe07a'); r(306, 68, 26, 9, '#1f7fb8'); disc(r, 312, 70, 5, '#f2f8ff'); disc(r, 321, 69, 6, '#f2f8ff'); r(308, 71, 22, 4, '#f2f8ff'); for (let i = 0; i < 5; i++) r(309 + i * 5, 77 + i % 2 * 2, 1, 3, '#bfeaff'); tx('오늘 밤 비', 318, 87, 6.5, '#fff'); glo(318, 74, 110, 84, '80,190,255', .3);
        /* 편의점 */
        r(34, 118, 92, 54, '#dfe9ef'); r(34, 118, 92, 1, '#fff'); r(34, 120, 92, 13, '#1f9b6a'); r(34, 120, 92, 2, '#4fd39c'); r(34, 131, 92, 2, '#f2f8ff'); tx('편의점 24', 80, 126.5, 9, '#fff'); r(37, 136, 86, 36, '#eefaff'); for (let i = 0; i < 3; i++) { r(39, 144 + i * 9, 52, 1, '#8fa4b4'); for (let j = 0; j < 16; j++) r(40 + j * 3, 139 + i * 9, 2, 5, ['#ef5a5a', '#f2bb44', '#4aa3df', '#5fd08a', '#fff', '#c98ae0'][R() * 6 | 0]); } r(95, 138, 13, 34, '#bfe0ee'); r(109, 138, 13, 34, '#bfe0ee'); r(95, 138, 13, 1, '#fff'); r(106, 153, 1, 6, '#5a7080'); r(110, 153, 1, 6, '#5a7080'); glo(80, 152, 130, 64, '200,240,255', .34); glo(80, 186, 120, 16, '200,240,255', .3);
        /* 커피집 */
        r(356, 126, 70, 46, '#3a2620'); r(356, 126, 70, 1, '#6a4a3a'); r(360, 143, 62, 29, '#ffd898'); r(360, 143, 62, 2, '#fff0c8'); for (const v of [380, 401]) r(v, 143, 1, 29, '#5a3a2a'); disc(r, 370, 156, 3, '#6a4030'); r(366, 160, 8, 12, '#6a4030'); disc(r, 412, 157, 3, '#4a3040'); r(408, 161, 8, 11, '#4a3040'); for (let i = 0; i < 12; i++) { r(355 + i * 6, 136, 6, 6, i % 2 ? '#f6ead8' : '#b8443a'); r(356 + i * 6, 142, 4, 1, i % 2 ? '#d8c8b0' : '#8a2c28'); } tx('커피', 391, 131.5, 8, '#ffd98a'); glo(391, 158, 96, 54, '255,200,120', .34); glo(391, 186, 90, 16, '255,200,120', .28);
        /* 신호등 */
        r(352, 104, 3, 82, '#2c3a4e'); r(353, 104, 1, 82, '#5a7088'); r(320, 104, 34, 2, '#2c3a4e'); r(318, 100, 26, 9, '#0c121c'); r(318, 100, 26, 1, '#48586c'); disc(r, 323, 104, 2, '#5a2a26'); disc(r, 331, 104, 2, '#ffc04a'); disc(r, 339, 104, 2, '#1c4a38'); blink.push([329, 102, 5, '#ffe08a']); glo(331, 104, 30, 26, '255,190,80', .5);
        tiles('#33435c', '#2b3a52', '#22304a', 10); for (let i = 0; i < 60; i++) r(R() * W, 174 + R() * 13, 3 + R() * 6, 1, 'rgba(160,200,235,.28)'); r(0, 183, W, 3, '#8a7a3c'); for (let x2 = 0; x2 < W; x2 += 4) r(x2, 184, 2, 1, '#b8a452');
        /* 버스 정류장 지붕 아래에서 기다림 */
        q.globalAlpha = .34; r(204, 140, 66, 38, '#8fc0e0'); q.globalAlpha = 1; for (const v of [204, 236, 268]) r(v, 138, 2, 47, '#3f5268'); r(196, 133, 84, 2, '#7f98ae'); r(194, 135, 88, 4, '#31465c'); r(194, 135, 88, 1, '#a8c2d6'); r(208, 141, 22, 26, '#e8f4ff'); r(209, 142, 20, 9, '#4aa3df'); r(211, 154, 14, 1, '#8aa0b4'); r(211, 157, 16, 1, '#8aa0b4'); r(211, 160, 11, 1, '#8aa0b4'); r(250, 170, 20, 2, '#c08a4a'); r(252, 172, 2, 9, '#31465c'); r(265, 172, 2, 9, '#31465c'); r(198, 139, 80, 1, '#eaf8ff'); glo(238, 146, 104, 50, '190,230,255', .34);
        curb('#8fa8c0', '#5d7288', '#2c3a4e'); r(0, 192, W, H - 192, '#161d2b'); mirror(.46, 1.9, 2.4); grain(1100, ['rgba(10,14,24,.5)', 'rgba(90,120,150,.22)'], 193); r(0, 192, W, 4, 'rgba(6,10,18,.6)');
        r(0, 198, W, 1, '#7f90a6'); for (let i = 0; i < W; i += 24) if (i < 296 || i > 344) r(i, 231, 14, 2, '#d8b05a'); r(0, 268, W, 1, '#7f90a6'); for (let y = 201; y < 266; y += 9) r(304, y, 40, 5, 'rgba(214,226,240,.62)'); r(294, 200, 3, 30, 'rgba(214,226,240,.7)'); r(351, 234, 3, 33, 'rgba(214,226,240,.7)');
        for (const [a, b, w] of [[70, 214, 30], [196, 254, 38], [392, 218, 22], [134, 264, 18]]) { disc(r, a, b, 3, v => v < 0 ? 'rgba(120,160,195,.34)' : 'rgba(170,215,245,.26)', w / 3); V.pud = (V.pud || []).concat([[a, b, w]]); }
      }
      if (MI === 2) {
        bands(['#26406a', '#30507c', '#3e628e', '#50769f', '#668bb0', '#7e9fc0', '#98b4cf', '#b4c9dc'], 22);
        for (let i = 0; i < 16; i++) disc(k, R() * W | 0, 8 + R() * 60 | 0, 3 + R() * 6 | 0, v => v < -.2 ? '#8fb0cd' : '#6c90b4', 3.4);
        let x = -4; while (x < 170) { const w = 14 + R() * 18 | 0, hh = 40 + R() * 46 | 0, y = 172 - hh; r(x, y, w, hh, '#5a7ba0'); wins(x + 2, y + 4, w - 4, hh - 20, 4, 5, 2, 2, .3, ['#ffe6a8', '#d8ecff'], '#4d6d92'); r(x - 1, y - 2, w + 2, 3, '#f2f8ff'); x += w + 1; }
        /* 지력상사 사옥 */
        r(146, 58, 280, 114, '#2b3d60'); r(146, 58, 280, 2, '#4f6a94'); for (let i = 0; i < 11; i++) { r(146 + i * 28, 58, 3, 84, '#3a5078'); r(147 + i * 28, 58, 1, 84, '#5a769f'); } for (let y = 66; y < 136; y += 15) for (let i = 0; i < 10; i++) { const x0 = 151 + i * 28, lit = R() < .56, v = lit ? ['#ffe2a0', '#fff0c4', '#ffd488'][R() * 3 | 0] : '#405a86'; r(x0, y, 21, 10, v); r(x0 + 10, y, 1, 10, '#2b3d60'); if (lit) { r(x0, y, 21, 2, '#fffbe6'); if (R() < .5) { r(x0 + 3 + R() * 5, y + 5, 3, 5, '#8a6a5a'); } } else r(x0 + 2, y + 1, 3, 5, '#5a78a6'); if (lit && R() < .25) flk.push([x0, y, 21, 10, '#405a86']); r(x0 - 2, y + 11, 25, 1, '#e8f2ff'); }
        r(143, 54, 286, 5, '#f4faff'); r(143, 58, 286, 1, '#b8cfe6'); for (let i = 0; i < 26; i++) r(146 + i * 11 + R() * 5, 59, 2, 2 + R() * 3, '#dcebfa');
        r(196, 30, 116, 24, '#1a2744'); r(196, 30, 116, 1, '#5a769f'); r(194, 27, 120, 3, '#f4faff'); for (const v of [206, 300]) r(v, 54, 3, 4, '#1a2744'); tx('지력상사', 254, 42.5, 18, '#ffe9b0', { glow: '#ffb84a' }); glo(254, 42, 150, 60, '255,206,120', .34);
        r(300, 138, 96, 34, '#1d2b48'); r(294, 134, 108, 5, '#3a5078'); r(292, 131, 112, 4, '#f4faff'); r(304, 142, 88, 30, '#ffe6ac'); r(304, 142, 88, 3, '#fff6d8'); for (const v of [325, 347, 369]) r(v, 142, 2, 30, '#5a769f'); r(344, 156, 1, 6, '#3a5078'); r(351, 156, 1, 6, '#3a5078'); r(311, 158, 9, 14, '#c89a5a'); disc(r, 315, 154, 3, '#6fae6a'); r(376, 162, 14, 10, '#a8683c'); disc(r, 383, 157, 2, '#6a4a3a'); glo(348, 158, 130, 60, '255,214,140', .4); glo(348, 186, 130, 18, '255,214,140', .34);
        /* 전구를 감은 눈 쌓인 나무 · 눈사람 */
        const pine = (cx, top, s) => { r(cx - 1, 164, 4, 10, '#4a3a3a'); for (let j = 0; j < 4; j++) for (let y = 0; y < 14 * s; y++) { const w = Math.round((3 + y * .62) * (1 + j * .42) * s), yy = top + j * 12 * s + y; if (yy < 170) { r(cx - w, yy, w * 2 + 2, 1, y < 4 * s ? '#eef7ff' : (y % 3 ? '#2f6450' : '#265242')); } } for (let i = 0; i < 20; i++) { const y = top + 8 + R() * (158 - top), w = 3 + (y - top) * .2; const lx = cx + (R() - .5) * 2 * w | 0, col = ['#ffd86a', '#ff8a8a', '#8adfff'][i % 3]; r(lx, y, 2, 2, col); blink.push([lx, y | 0, 2, '#fff6d8']); } glo(cx, 130, 54, 84, '255,220,140', .22); }; pine(112, 104, 1); pine(20, 96, 1.1);
        lamp(176, 104, '#3a4a66', '#6a80a4', '#fff6d0', '255,226,160'); r(174, 100, 20, 2, '#f4faff'); lamp(276, 104, '#3a4a66', '#6a80a4', '#fff6d0', '255,226,160'); r(274, 100, 20, 2, '#f4faff');
        for (let y = 170; y < 189; y++) { r(0, y, W, 1, y < 173 ? '#f6fbff' : y % 5 === 0 ? '#d2e1f0' : '#e2edf8'); } for (let i = 0; i < 90; i++) r(R() * W, 173 + R() * 14, 3 + R() * 9, 1, R() < .5 ? '#ffffff' : '#c6d8ea'); for (let i = 0; i < 26; i++) { r(256 + i * 6, 179 + (i % 2) * 3, 3, 2, '#a9c0d8'); }
        disc(r, 74, 178, 8, v => v > .4 ? '#b8cde2' : '#f8fcff'); disc(r, 74, 166, 6, v => v > .5 ? '#c4d6e8' : '#ffffff'); r(71, 164, 2, 2, '#1c2434'); r(76, 164, 2, 2, '#1c2434'); r(74, 167, 5, 1, '#f08a3a'); r(68, 170, 13, 3, '#d8453c'); r(78, 172, 3, 7, '#d8453c'); r(69, 158, 11, 2, '#26344e'); r(71, 152, 7, 7, '#26344e'); r(71, 156, 7, 1, '#d8453c'); r(63, 172, 4, 1, '#6a4a3a'); r(82, 171, 5, 1, '#6a4a3a');
        curb('#ffffff', '#dfeaf5', '#93aac4'); for (let x2 = 0; x2 < W; x2 += 3) r(x2, 186 - (Math.sin(x2 / 9) + Math.sin(x2 / 4.3)) * 1.1, 3, 5, x2 % 2 ? '#f6fbff' : '#eaf3fb');
        r(0, 192, W, H - 192, '#71849f'); for (let i = 0; i < 520; i++) { const y = 194 + R() * 80; r(R() * W, y, 4 + R() * 18, 1, ['#8da1b9', '#a5b7cb', '#c3d2e2', '#627793', '#7a8da8'][R() * 5 | 0]); } r(0, 192, W, 3, '#6a7f9c');
        for (const y0 of [220, 226, 256, 262]) for (let x2 = 0; x2 < W; x2 += 3) r(x2, y0 + Math.round(Math.sin(x2 / 31 + y0)), 3, 3, R() < .8 ? '#465873' : '#586b87'); for (let i = 0; i < W; i += 24) { r(i, 231, 14, 2, '#e8c070'); if (R() < .6) r(i + R() * 8, 230, 5 + R() * 6, 3, '#dfe9f4'); } for (let i = 0; i < 170; i++) { r(R() * W, 266 + R() * 8, 6 + R() * 16, 2, R() < .5 ? '#f2f8ff' : '#dbe7f3'); r(R() * W, 193 + R() * 4, 5 + R() * 12, 1, '#e6f0fa'); }
      }
      if (MI === 3) {
        bands(['#0d0719', '#140a24', '#1c0e30', '#26123c', '#341749', '#431c55'], 13); disc(k, 60, 20, 6, '#f2e6c8'); disc(k, 63, 18, 5, '#140a24');
        for (let i = 0; i < 40; i++) k(R() * W, R() * 40, 1, 1, 'rgba(255,240,255,.5)');
        const SH = [['국밥', 70, '#ff6a50', '255,100,70', '#5a2a2c', '#ffcf9a'], ['노래방', 66, '#ff6ad8', '255,90,210', '#3e2450', '#ffb0ee'], ['치킨 호프', 78, '#ffc23a', '255,180,50', '#5a3a26', '#ffe6a0'], ['분식', 62, '#54f0d0', '80,240,210', '#24464e', '#c8fff2'], ['오락실', 74, '#7a9aff', '110,140,255', '#2a2c5a', '#c0d0ff'], ['포차', 78, '#ff8a3c', '255,140,60', '#54302a', '#ffd8a8']]; let x = 0;
        SH.forEach(([nm, w, col, rgb, wall, inn], i) => { const top = 52 + [6, 0, 12, 4, 10, 2][i]; r(x, top, w, 172 - top, wall); r(x, top, w, 2, 'rgba(255,255,255,.2)'); r(x + w - 2, top, 2, 172 - top, 'rgba(0,0,0,.4)'); for (let y = top + 4; y < 122; y += 4) for (let xx = x + (y / 4 % 2) * 4; xx < x + w - 4; xx += 8) if (R() < .5) r(xx, y, 6, 1, 'rgba(0,0,0,.2)');
          for (let j = 0; j < 3; j++) { const wx = x + 7 + j * (w - 14) / 3, lit = R() < .6; r(wx, 78, 13, 17, '#170d24'); r(wx + 1, 79, 11, 15, lit ? inn : '#2c2038'); r(wx + 6, 79, 1, 15, '#170d24'); if (lit) { r(wx + 1, 79, 11, 3, '#fff8e8'); if (R() < .5) flk.push([wx + 1, 79, 11, 15, '#2c2038']); } r(wx - 1, 95, 15, 2, 'rgba(0,0,0,.45)'); }
          r(x + w - 20, 101, 13, 9, '#8d8fa0'); r(x + w - 20, 101, 13, 1, '#c9cbd6'); disc(r, x + w - 14, 105, 3, '#5d6070');
          r(x + 3, 113, w - 6, 18, '#120a1c'); r(x + 3, 113, w - 6, 1, col); r(x + 3, 130, w - 6, 1, col); r(x + 3, 113, 1, 18, col); r(x + w - 4, 113, 1, 18, col); tx(nm, x + w / 2, 122.5, 12, '#fff', { neon: col }); NEON.push([x + w / 2, 122, w + 34, 46, rgb]); glo(x + w / 2, 122, w + 40, 54, rgb, .4);
          for (let j = 0; j < w - 4; j += 6) { r(x + 2 + j, 132, 6, 6, (j / 6) % 2 ? '#f4e8dc' : col); r(x + 3 + j, 138, 4, 1, 'rgba(0,0,0,.35)'); }
          r(x + 5, 142, w - 10, 30, '#170d24'); r(x + 6, 143, w - 12, 29, inn); r(x + 6, 143, w - 12, 3, '#fff8e8'); r(x + (w >> 1), 143, 2, 29, '#170d24'); for (let j = 0; j < 3; j++) { const px = x + 12 + j * (w - 24) / 3 + R() * 5; disc(r, px | 0, 156, 3, '#3a2430'); r(px - 4, 160, 9, 12, ['#4a3a5a', '#5a3040', '#30405a'][j]); } r(x + 6, 164, w - 12, 2, 'rgba(120,70,40,.7)'); glo(x + w / 2, 158, w + 20, 50, rgb, .2); glo(x + w / 2, 186, w, 16, rgb, .3); x += w; });
        /* 지붕 물탱크 · 전깃줄 · 전구 줄 · 입간판 */
        for (const [a, b] of [[30, 40], [180, 46], [330, 44]]) { r(a, b, 18, 12, '#3a5a8a'); r(a, b, 18, 2, '#6a8aba'); r(a + 2, b + 12, 2, 8, '#2a1a34'); r(a + 14, b + 12, 2, 8, '#2a1a34'); }
        for (let x2 = 0; x2 < W; x2++) { r(x2, 30 + Math.sin(x2 / W * Math.PI) * 14, 1, 1, '#0a0512'); r(x2, 22 + Math.sin(x2 / W * Math.PI * 2 + 1) * 6 + 8, 1, 1, '#0a0512'); r(x2, 104 + Math.abs(Math.sin(x2 / 71 * Math.PI)) * 7, 1, 1, '#0a0512'); }
        for (let i = 0; i < 48; i++) { const x2 = 4 + i * 9, y = 105 + Math.abs(Math.sin(x2 / 71 * Math.PI)) * 7 | 0; r(x2, y, 2, 3, '#ffd88a'); if (i % 3 === 0) blink.push([x2, y, 2, '#fff8e0']); glo(x2 + 1, y + 1, 12, 12, '255,214,130', .4); }
        tiles('#4e3040', '#43293a', '#30202e', 8); for (const [a, col, s] of [[112, '#ffe6a0', '안주'], [300, '#c8fff2', '세트']]) { r(a - 1, 163, 20, 22, '#2a1a24'); r(a, 164, 18, 18, '#1c3a34'); r(a, 164, 18, 1, '#8a6a4a'); r(a + 3, 176, 12, 1, col); r(a + 3, 179, 8, 1, col); tx(s, a + 9, 170.5, 7, col); }
        for (const a of [160, 170, 392]) { disc(r, a, 178, 4, '#2c2c3a'); r(a - 1, 172, 3, 2, '#4a4a5a'); } for (const a of [346, 362, 378]) { r(a, 176, 9, 2, '#d8453c'); r(a + 1, 178, 1, 7, '#8a8a9a'); r(a + 7, 178, 1, 7, '#8a8a9a'); }
        curb('#c08aa8', '#7a5468', '#40283a'); r(0, 192, W, H - 192, '#1c1426'); mirror(.62, 1.55, 3); x = 0; for (const [, w, , rgb] of SH) { for (let y = 194; y < H; y++) for (let j = 0; j < 7; j++) if (R() < .55) r(x + 6 + R() * (w - 12), y, 2 + R() * 7, 1, `rgba(${rgb},${(.3 - (y - 194) / 380).toFixed(2)})`); x += w; }
        for (let y = 200; y < H; y += 7) for (let x2 = (y % 2) * 7; x2 < W; x2 += 14) { r(x2, y, 14, 1, 'rgba(0,0,0,.2)'); r(x2, y, 1, 7, 'rgba(0,0,0,.16)'); } r(0, 192, W, 4, 'rgba(8,4,14,.6)'); for (let i = 0; i < W; i += 24) r(i, 231, 14, 2, '#e8b85a'); r(0, 198, W, 1, 'rgba(255,220,240,.4)'); r(0, 268, W, 1, 'rgba(255,220,240,.4)'); disc(r, 150, 250, 4, v => Math.abs(v) > .7 ? '#5a4a66' : '#3a2e46', 2.3); for (let i = 0; i < 6; i++) r(143 + i * 3, 248, 1, 5, '#1c1426');
      }
      if (MI === 4) {
        bands(['#7484b4', '#8a90c0', '#a49dca', '#c0a9cc', '#d8b6c8', '#eac4c0', '#f5d3bc', '#fbe2c4', '#fdeed6'], 15); disc(k, 104, 92, 11, '#fff6de'); disc(k, 104, 92, 9, '#fffdf2');
        for (let i = 0; i < 9; i++) { const y = 26 + i * 9; disc(k, R() * W | 0, y, 2, i % 2 ? '#f6d6cc' : '#e6c4d0', 14 + R() * 16); }
        const hill = (y0, a, f, ph, col) => { for (let x = 0; x < W; x++) { const y = y0 - Math.sin(x / f + ph) * a - Math.sin(x / f * 2.7 + ph) * a * .4; k(x, y, 1, 200 - y, col); } }; hill(112, 9, 52, 0, '#c6b3cc'); hill(120, 7, 34, 2, '#ab9fc4');
        for (let x = 6; x < W; x += 9 + R() * 14 | 0) { const hh = 10 + R() * 26 | 0; k(x, 134 - hh, 8, hh, '#988fb8'); k(x, 134 - hh, 8, 1, '#c4b8d4'); if (R() < .4) k(x + 2, 138 - hh, 1, 1, '#ffe8b0'); }
        /* 강물 · 다리 */
        r(0, 134, W, 40, '#8f97c0'); for (let y = 134; y < 172; y++) { r(0, y, W, 1, y < 142 ? '#c4b8cf' : y < 152 ? '#a7a8c8' : '#8a93ba'); for (let j = 0; j < 9; j++) r(R() * W, y, 5 + R() * 20, 1, R() < .5 ? 'rgba(255,240,220,.35)' : 'rgba(110,120,170,.35)'); } for (let y = 135; y < 170; y++) { const w = 6 + (y - 134) * .7; r(104 - w / 2 + (R() - .5) * 6, y, w * (.5 + R() * .5), 1, 'rgba(255,248,222,.75)'); }
        r(176, 113, 250, 6, '#6f6e9c'); r(176, 113, 250, 1, '#b4add0'); r(176, 119, 250, 1, '#54537f'); for (let i = 0; i < 6; i++) { const x = 188 + i * 44; r(x, 119, 7, 26, '#65648f'); r(x, 119, 2, 26, '#8d8ab4'); r(x - 2, 143, 11, 3, '#54537f'); r(x + 1, 146, 5, 14, 'rgba(84,83,127,.35)'); for (let a = 0; a < 38; a++) { const y = 119 + Math.pow(Math.abs(a - 18.5) / 18.5, 2) * 9; r(x + 7 + a, 119, 1, y - 119, '#7a78a4'); } } for (const x of [232, 364]) { r(x, 66, 4, 48, '#7a78a4'); r(x, 66, 1, 48, '#c0b8d8'); for (let j = 1; j < 8; j++) for (const s of [-1, 1]) for (let t2 = 0; t2 <= 1; t2 += .02) r(x + 2 + s * j * 8 * t2, 68 + (45 * t2), 1, 1, 'rgba(120,116,164,.55)'); blink.push([x + 1, 63, 2, '#ff6a5a']); } for (let i = 0; i < 9; i++) blink.push([184 + i * 28, 111, 1, '#fff2c0']);
        /* 갈대 · 버드나무 · 난간 */
        const reeds = (a, b, n) => { for (let i = 0; i < n; i++) { const x = a + R() * (b - a), hh = 10 + R() * 22, lean = (R() - .5) * 6, col = ['#6f7a5c', '#8a8a5c', '#5c6a58', '#a8975e'][R() * 4 | 0]; for (let j = 0; j < hh; j++) r(x + lean * j / hh, 172 - j, 1, 1, col); if (R() < .5) r(x + lean - 1, 172 - hh - 4, 2, 5, R() < .5 ? '#d8bd86' : '#b8925c'); } }; reeds(0, 84, 120); reeds(286, 350, 80); reeds(120, 200, 50);
        r(396, 92, 7, 82, '#5a4c58'); r(397, 92, 2, 82, '#7e6c78'); r(384, 98, 16, 3, '#5a4c58'); r(400, 94, 18, 3, '#5a4c58'); for (let i = 0; i < 64; i++) { const x = 362 + R() * 64, y0 = 72 + Math.abs(x - 398) * .3 + R() * 14, hh = 34 + R() * 34; for (let j = 0; j < hh; j++) r(x + Math.sin(j / 9 + i) * 1.4, y0 + j, 1, 1, ['#6f8f6c', '#86a578', '#a3bd88', '#5a7a62'][(i + (j >> 3)) % 4]); } for (let i = 0; i < 46; i++) { const a = R() * 6.28, e = Math.sqrt(R()), bx = 398 + Math.cos(a) * e * 27 | 0, by = 82 + Math.sin(a) * e * 12 | 0; disc(r, bx, by, 3 + R() * 4 | 0, v => v < -.3 ? '#b4cc94' : v > .4 ? '#6a8a66' : '#8aa87a', 1.3); } for (let i = 0; i < 70; i++) r(370 + R() * 56, 70 + R() * 26, 2, 1, R() < .5 ? '#cfe0a8' : '#5f805e');
        for (let x = 4; x < W; x += 38) { r(x, 157, 4, 18, '#7a6250'); r(x, 157, 1, 18, '#a88c70'); r(x - 1, 155, 6, 2, '#b89c7e'); } r(0, 160, W, 3, '#8f745e'); r(0, 160, W, 1, '#c4a688'); r(0, 167, W, 2, '#8f745e'); r(286, 142, 2, 32, '#6a5648'); r(272, 136, 34, 13, '#4f7a6a'); r(272, 136, 34, 1, '#9cc8b0'); tx('강변길', 289, 142.8, 8, '#fff6e1');
        for (let y = 172; y < 188; y += 4) { r(0, y, W, 4, y % 8 ? '#a08872' : '#968068'); r(0, y, W, 1, '#7a6654'); for (let x = (y * 7) % 40; x < W; x += 40) r(x, y, 1, 4, '#6e5b4a'); } for (let i = 0; i < 40; i++) r(R() * W, 173 + R() * 14, 6 + R() * 10, 1, 'rgba(255,236,210,.2)');
        curb('#efe4dc', '#c4b8b8', '#7a7488'); r(0, 192, W, H - 192, '#666c86'); grain(1500, ['#5c627c', '#727892', '#7d829a'], 193); r(0, 192, W, 4, '#4f546e'); r(0, 198, W, 1, '#f2ecec'); for (let i = 0; i < W; i += 24) r(i, 231, 14, 2, '#f2c76a'); for (let i = 0; i < 26; i++) r(R() * W, 200 + R() * 62, 20 + R() * 40, 1, 'rgba(255,232,214,.13)'); for (const [a, b, w] of [[104, 214, 26], [330, 258, 30]]) disc(r, a, b, 2, 'rgba(255,226,206,.24)', w / 2);
        r(0, 268, W, 1, '#f2ecec'); r(0, 270, W, 4, '#6f8a66'); for (let i = 0; i < 180; i++) { r(R() * W, 268 + R() * 4, 1, 3, ['#8aa878', '#5c7858', '#a8c088'][R() * 3 | 0]); if (i < 26) r(R() * W, 269 + R() * 3, 2, 2, ['#fff', '#ffd86a', '#f6b8d0'][i % 3]); }
      }
      const [F4, f] = up4(L), [S4, s4] = up4(K);
      f.globalCompositeOperation = 'lighter'; for (const [x, y, w, hh, rgb, a] of GLO) { f.save(); f.translate(x, y); f.scale(1, hh / w); const gr = f.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.5, `rgba(${rgb},${a * .35})`); gr.addColorStop(1, `rgba(${rgb},0)`); f.fillStyle = gr; f.fillRect(-w / 2, -w / 2, w, w); f.restore(); } f.globalCompositeOperation = 'source-over';
      if (MI === 4) { s4.globalCompositeOperation = 'lighter'; const gr = s4.createRadialGradient(104, 92, 4, 104, 92, 74); gr.addColorStop(0, 'rgba(255,226,170,.3)'); gr.addColorStop(.4, 'rgba(255,220,170,.12)'); gr.addColorStop(1, 'rgba(255,220,180,0)'); s4.fillStyle = gr; s4.fillRect(0, 0, W, 190); }
      const words = () => { for (const o of TXT) { f.font = `700 ${o.px}px ${FONT}`; f.textAlign = 'center'; f.textBaseline = 'middle'; f.lineJoin = 'round'; if (o.neon) { f.save(); f.shadowColor = o.neon; f.shadowBlur = 22; f.strokeStyle = o.neon; f.lineWidth = 2.2; f.strokeText(o.s, o.x, o.y); f.strokeText(o.s, o.x, o.y); f.restore(); } if (o.glow) { f.save(); f.shadowColor = o.glow; f.shadowBlur = 26; f.fillStyle = o.col; f.fillText(o.s, o.x, o.y); f.restore(); } f.fillStyle = o.col; f.fillText(o.s, o.x, o.y); } };
      const fk = `700 12px 'Galmuri Display'`; if (!document.fonts || document.fonts.check(fk, '빈차')) words(); else document.fonts.load(fk, '빈차').then(words, words);
      /* 하늘은 도로에 가려지니 위쪽만, 앞 그림은 위(비치는 부분)와 아래(길)로 나눠 붙임 */
      return { sky: S4, front: F4, blink, flk, NEON, pud: V.pud || [] };
    })();
    /* 길에 어리는 빛줄기 두 장(번갈아) */
    const REFL = MI === 0 ? A.refl : [0, 1].map(fi => { const k = lowCv(W, H), q = k.getContext('2d'); let sd = 911 + fi * 37 + MI; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, col = [null, ['190,230,255', '255,200,120', '120,200,255'], ['255,236,190'], ['255,110,90', '255,110,220', '255,200,80', '90,240,210', '130,160,255'], ['255,240,214']][MI], n = [0, 26, 7, 34, 12][MI]; for (let i = 0; i < n; i++) { const x = R() * W, y0 = 198 + R() * 40, v = col[i % col.length], len = 10 + R() * 30; for (let y = y0; y < y0 + len; y += MI === 4 ? 6 : 2) { q.fillStyle = `rgba(${v},${(.24 * (1 - (y - y0) / len)).toFixed(2)})`; q.fillRect(Math.round(x + (R() - .5) * 2), y | 0, (MI === 4 ? 10 : 1) + (R() * 3 | 0), 1); } } return k; });
    /*@FX*/
    /* ---- 효과 층은 852×548 좌표, 직원은 기기 픽셀 좌표(1704×1096)에 그린다 ---- */
    const AT = f => { g.save(); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; f(); g.restore(); };
    const box = (q, x, y, w, hh, rr, fill, st, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, rr); if (fill) { q.fillStyle = fill; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 2; q.stroke(); } };
    const put2 = (q, s, x, y, px, col, al) => { q.font = `700 ${px}px ${FONT}`; q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    const dotImg = (q, im, x, y, k) => { q.save(); q.imageSmoothingEnabled = false; q.drawImage(im, x, y, im.width * k, im.height * k); q.restore(); };
    /* 연기 · 물안개 · 눈가루 구름: 가장자리가 검게 뜨지 않도록 같은 색으로 사라짐(80개까지) */
    const SMK = [], PF = {}, puffOf = col => PF[col] || (PF[col] = (() => { const [k, q] = FXL.mk(32, 32), v = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)).join(','); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},.55)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); } return k; })());
    const smoke = o => { if (SMK.length < 80) SMK.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, s: 8, life: .6, a: .6 }, o)); };
    const drawSmoke = dt => { for (let i = SMK.length - 1; i >= 0; i--) { const p = SMK[i]; p.t += dt; if (p.t >= p.life) { SMK.splice(i, 1); continue; } p.vx *= 1 - 1.4 * dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const u = p.t / p.life, s = p.s * (1.3 + u * 2); g.globalAlpha = p.a * (1 - u) * Math.min(1, u * 8); g.drawImage(puffOf(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; };
    const NAMES = ['김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'], HAIR = ['#b06ad0', '#3f4aa0', '#f2981e', '#f0cf8a', '#7a4a34', '#2a2c38', '#2e2a30', '#3a2830', '#f2bfae'], NM = NAMES[SI];
    const noise = (sec, type, f, vol, when, f2) => { if (typeof actx === 'undefined' || !actx || opt.muted) return; try { const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4); const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = b; fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); gn.gain.value = vol; s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t0); } catch (e) {} };
    /* ---- 기다리는 직원: 사용자 전신 그림 그대로(윗몸 · 두 다리 세 조각, 정수 칸 이동만) ---- */
    const kim = { x: 236, y: 186, mode: 'wait', t: 0, alpha: 1, hop: 0, hv: 0, jit: 0, phone: 0 }, HP = 180; let BODY = null;
    staffParts(String(SI + 2).padStart(2, '0'), HP, p => { const tn = o => { const k = lowCv(o.c.width, o.c.height), q = k.getContext('2d'); q.drawImage(o.c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = MAP.tint[1]; q.fillStyle = MAP.tint[0]; q.fillRect(0, 0, k.width, k.height); return { c: k, x: o.x, y: o.y }; }; BODY = { u: tn(p.u), l: tn(p.l), r: tn(p.r) }; });
    const jump = v => { if (!RM) kim.hv = v; };
    const drawKim = dt => {
      kim.t += dt; if (kim.hv || kim.hop) { kim.hv -= 420 * dt; kim.hop = Math.max(0, kim.hop + kim.hv * dt); if (!kim.hop && kim.hv < 0) kim.hv = 0; } kim.jit = Math.max(0, kim.jit - dt); kim.phone = Math.max(0, kim.phone - dt);
      if (!BODY || kim.alpha <= 0) return;
      const st = kim.mode === 'walk' ? Math.floor(kim.t * 9) % 4 : -1, X = Math.round(kim.x * 4 + (kim.jit > 0 && !RM ? (Math.floor(kim.t * 30) % 2 ? 3 : -3) : 0)), Y = Math.round(kim.y * 4 - kim.hop * 4), up = kim.mode === 'sad' ? 3 : st >= 0 ? (st % 2 ? -4 : 0) : Math.sin(t * 2.6) > .2 ? -2 : 0;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.globalAlpha = kim.alpha; g.fillStyle = 'rgba(8,8,20,.42)'; if (kim.y < 190) { g.fillRect(X - 34, kim.y * 4, 68, 6); g.fillRect(X - 26, kim.y * 4 + 6, 52, 4); }
      const P = [[BODY.l, st === 1 ? -10 : 0], [BODY.r, st === 3 ? -10 : 0], [BODY.u, up]]; for (const [o, dy] of P) g.drawImage(o.c, X + o.x, Y + o.y + dy); g.restore();
      if (kim.phone > 0) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'blue', kim.x, kim.y - 22, 17, Math.min(1, kim.phone * 3) * (.34 + .08 * Math.sin(t * 9))); g.globalCompositeOperation = 'source-over'; }
    };
    /* ---- 말풍선(글자는 한 번만 굽는다) ---- */
    let talk = null; const say = (s, life, o) => { o = o || {}; const px = 15, [m, mq] = FXL.mk(4, 4); mq.font = `700 ${px}px ${FONT}`; const w = Math.ceil(mq.measureText(s).width) + 24 + (o.icon ? 24 : 0), sh = o.end ? Math.max(0, Math.min(w / 2 - 22, 428 + w / 2 - 472)) : 0, tl = w / 2 - sh, [k, q] = FXL.mk(w + 8, 46); box(q, 4, 3, w, 29, 8, o.bg || '#fffdf4', '#241c1a', 3); q.beginPath(); q.moveTo(tl - 5, 31); q.lineTo(tl + 4, 43); q.lineTo(tl + 11, 31); q.fillStyle = o.bg || '#fffdf4'; q.fill(); q.strokeStyle = '#241c1a'; q.lineWidth = 3; q.beginPath(); q.moveTo(tl - 5, 32); q.lineTo(tl + 4, 43); q.lineTo(tl + 11, 32); q.stroke(); if (o.icon) dotImg(q, A.icon[o.icon], 12, 7, 1.375); put2(q, s, 4 + w / 2 + (o.icon ? 12 : 0), 18.5, px, o.col || '#241c1a'); talk = { k, sh, w: w + 8, t: 0, life: life || 1.6 }; };
    const drawTalk = dt => { if (!talk || kim.alpha < .5) return; talk.t += dt; if (talk.t > talk.life) { talk = null; return; } const u = Math.min(1, talk.t / .14), z = .5 + .5 * u + (u < 1 ? .12 * Math.sin(u * 3.1) : 0), x = clamp(kim.x * 2 + talk.sh, talk.w / 2 + 4, 848 - talk.w / 2), y = kim.y * 2 - 94 - kim.hop * 2; g.save(); g.globalAlpha = Math.min(1, (talk.life - talk.t) * 6); g.translate(x, y); g.scale(z, z); g.drawImage(talk.k, -talk.w / 2, -44, talk.w, 46); g.restore(); };
    let idleT = 1.1, idleN = 0; const IDLE = [['배차 중…', 'phone'], [MAP.say[0], ''], ['다리 아프다…', ''], ['또 배차 실패…', 'phone'], [MAP.say[1], ''], ['오늘은 꼭 제시간에!', '']];
    /* ---- 지나간 택시 기록판: 화면을 완전히 벗어난 뒤에만 적는다 ---- */
    const log = []; let missed = 0, logPop = 9, LOGK = null;
    const drawLog = () => { if (!LOGK) { const [k, q] = FXL.mk(196, 54); box(q, 2, 2, 192, 50, 4, 'rgba(20,22,48,.84)', '#241c1a', 3); put2(q, '지나간 택시', 12, 15, 12, '#fff6e1', 'left'); put2(q, `놓친 빈차 ${missed}`, 184, 15, 12, missed ? '#ff9a8a' : '#aeb4cc', 'right'); for (let i = 0; i < 6; i++) { const v = log[log.length - 6 + i] != null && log.length >= 6 ? log[log.length - 6 + i] : log.length < 6 ? log[i] : null; box(q, 9 + i * 30, 27, 28, 19, 3, 'rgba(255,255,255,.08)'); if (v != null) { q.save(); q.imageSmoothingEnabled = true; q.drawImage(A.sign[v], 10 + i * 30, 29, 26, 14.9); q.restore(); } } LOGK = k; } g.drawImage(LOGK, 646, 60, 196, 54); if (logPop < .4) { const i = Math.min(5, log.length - 1); g.strokeStyle = `rgba(255,236,160,${1 - logPop / .4})`; g.lineWidth = 3; g.strokeRect(655 + i * 30 - logPop * 10, 87 - logPop * 10, 28 + logPop * 20, 19 + logPop * 20); } };
    const gone = q => { if (done) return; log.push(q.type); LOGK = null; logPop = 0; if (q.type !== 0) return; missed++; kim.jit = .35; const x = q.dir > 0 ? 846 : 6, y = q.y * 2 + 20; FXL.pop('빈차 놓침', q.dir > 0 ? 778 : 74, 360, '#ffb4a4', 18, { life: 1.1, rise: 14 }); FXL.ring(x, y, 54, 'red', 5, .45); FXL.burst(x, y, 10, { c: ['red', 'orange'], ang: q.dir > 0 ? Math.PI : 0, spread: .8, sp: 170, life: .5 }); tone(330, .1, 'triangle', .035); tone(247, .16, 'triangle', .035, .1); say(missed > 1 ? '또 놓쳤다…!' : '어, 방금 빈차였는데!', 1.5, { bg: '#ffe9e2' }); idleT = 2.6; };
    /* ---- 달리는 차가 남기는 것: 물보라 · 눈가루 · 꽃잎 · 안개 · 바람 줄 (표시등 종류와 상관없음) ---- */
    const trail = (q, dt) => { if (RM || q.v < 20) return; const k = q.v / 224, bx = (q.dir > 0 ? q.x + 12 : q.x + 54) * 2, by = q.y * 2 + 52, dx = -q.dir, ch = n => Math.random() < n * dt * k; const fast = q.v > (c.relax ? 142 : 176);
      const splash = (n, col, s, sm) => { if (ch(n)) FXL.put({ c: col[Math.floor(Math.random() * col.length)], x: bx + (Math.random() < .5 ? 0 : q.dir * 72), y: by, vx: dx * (50 + Math.random() * 150), vy: -50 - Math.random() * 130 * k, g: 520, r: Math.random() * 6, vr: 6, s: s * (.7 + Math.random() * .7), life: .4, a: .9 }); if (sm && ch(sm[1])) smoke({ c: sm[0], x: bx, y: by - 2, vx: dx * 46, vy: -16, s: 8 + Math.random() * 5, life: .5, a: sm[2] }); };
      if (MI === 0) { if (ch(fast ? 11 : 5)) FXL.put({ k: 'leaf', c: ['#f6b8d0', '#e88ab0', '#ffd6e6'][Math.floor(Math.random() * 3)], x: bx, y: by - Math.random() * 30, vx: dx * (30 + Math.random() * 90), vy: -40 - Math.random() * 60, g: 90, sway: 26, r: Math.random() * 6, vr: 5, s: 3 + Math.random() * 2, life: 1 }); }
      else if (MI === 1) splash(fast ? 46 : 32, ['#d8f0ff', '#a8d4f4', '#ffffff'], 1.8, ['#a8c8e2', 9, .5]); else if (MI === 2) splash(fast ? 34 : 22, ['#ffffff', '#dcebfa'], 2, ['#ffffff', 10, .7]); else if (MI === 3) splash(16, ['#ffb0ee', '#9adfff', '#ffd8a0'], 1.5, ['#7a5a90', 4, .4]); else { splash(9, ['#8aa878', '#d8bd86'], 1.8); if (ch(9)) smoke({ c: '#fff4ea', x: bx, y: by - 14, vx: dx * 60, vy: -10, s: 12, life: .8, a: .4 }); }
      if (fast && ch(20)) FXL.put({ k: 'streak', c: 'white', x: q.x * 2 + (q.dir > 0 ? 4 : 128), y: q.y * 2 + 6 + Math.random() * 44, vx: q.dir * 210, s: 1.7, life: .3, a: .42, drag: 0 });
      /* 직원 앞을 지날 때 바람 */
      const mid = q.x + 33; if (!q.wind && (mid - kim.x) * q.dir > 0) { q.wind = 1; if (fast && !done) { noise(.32, 'bandpass', 700, .05, 0, 240); for (let i = 0; i < 6; i++) FXL.put({ k: 'streak', c: 'white', x: kim.x * 2 - q.dir * (30 + Math.random() * 40), y: kim.y * 2 - 12 - Math.random() * 70, vx: q.dir * (190 + Math.random() * 120), s: 1.6, life: .32, a: .5, drag: 0 }); } } };
    /* 앞 유리등 빛줄기: 비 · 안개에서는 더 길게 보임(모든 차 똑같이) */
    const BEAM = (() => { const [k, q] = FXL.mk(92, 40, 4), gr = q.createLinearGradient(0, 0, 92, 0), a = [.3, .4, .24, .3, .3][MI]; gr.addColorStop(0, `rgba(255,240,190,${a})`); gr.addColorStop(.4, `rgba(255,238,190,${a * .4})`); gr.addColorStop(1, 'rgba(255,236,170,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 17); q.lineTo(92, 4); q.lineTo(92, 40); q.lineTo(0, 21); q.fill(); return k; })();
    const skid = []; let hov = null;
"""),
(r"""    for (let i = 0; i < (RM ? 4 : 14); i++) petals.push({ x: Math.random() * W, y: 80 + Math.random() * 190, vx: rand(8, 20), vy: rand(10, 22), ph: Math.random() * 6, leaf: i < 2 });
""",
 r"""    for (let i = 0; i < (MI ? 0 : RM ? 4 : 34); i++) petals.push({ x: Math.random() * W, y: 80 + Math.random() * 190, vx: rand(8, 20), vy: rand(10, 22), ph: Math.random() * 6, leaf: i < 2 });
"""),
(r"""    let shoot = rand(3, 7), shootT = -1, sx0 = 0, sy0 = 0;
    const flick = A.flick.map(f => ({ f, off: false, t: rand(1, 6) }));
""",
 r"""    let shoot = rand(3, 7), shootT = -1, sx0 = 0, sy0 = 0;
    const flick = (MI ? SCN.flk : A.flick).map(f => ({ f, off: false, t: rand(1, 6) }));
"""),
(r"""    const snd = { brake: () => { tone(880, .18, 'sawtooth', .025); tone(620, .14, 'sawtooth', .02, .1); }, door: () => { tone(220, .05, 'square', .04); tone(330, .05, 'square', .035, .08); }, ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, .25 + i * .07)), honk: () => { tone(392, .16, 'square', .05); tone(330, .2, 'square', .05, .18); }, tap: () => tone(660, .03, 'square', .025) };
""",
 r"""    const snd = { brake: () => { tone(880, .18, 'sawtooth', .025); tone(620, .14, 'sawtooth', .02, .1); }, door: () => { tone(220, .05, 'square', .04); tone(330, .05, 'square', .035, .08); }, ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .1, 'triangle', .05, .25 + i * .07)), honk: () => { tone(392, .16, 'square', .05); tone(330, .2, 'square', .05, .18); }, tap: () => tone(660, .03, 'square', .025) };
    /* ---- 날씨 ---- */
    const DROP = []; const nD = RM ? 10 : [0, 84, 92, 0, 22][MI]; for (let i = 0; i < nD; i++) DROP.push({ x: Math.random() * W, y: Math.random() * H, z: .5 + Math.random() * .5, ph: Math.random() * 6, f: 0 });
    const FOG = MI === 4 ? [0, 1, 2].map(i => { const [k, q] = FXL.mk(300, 60, 1); let s = 7 + i * 13; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let j = 0; j < 16; j++) { const x = 40 + R() * 220, y = 22 + R() * 16, rr = 20 + R() * 22; q.save(); q.translate(x, y); q.scale(1.8, .6); const gr = q.createRadialGradient(0, 0, 0, 0, 0, rr); gr.addColorStop(0, 'rgba(255,244,238,.34)'); gr.addColorStop(1, 'rgba(255,240,236,0)'); q.fillStyle = gr; q.fillRect(-rr, -rr, rr * 2, rr * 2); q.restore(); } return k; }) : null;
    const fogBand = (i, y, w, hh, sp, a) => { const x = ((t * (RM ? 0 : sp) + i * 170) % (W + w)) - w; g.save(); g.imageSmoothingEnabled = true; g.globalAlpha = a; g.drawImage(FOG[i % 3], x, y, w, hh); g.restore(); };
    const NG = MI === 3 ? SCN.NEON.map(([x, y, w, hh, rgb]) => { const [k, q] = FXL.mk(w, hh, 1); q.scale(1, hh / w); const gr = q.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, `rgba(${rgb},.55)`); gr.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = gr; q.fillRect(0, 0, w, w); return { k, x: x - w / 2, y: y - hh / 2, w, hh, ph: Math.random() * 6 }; }) : [];
    let bolt = rand(4, 8), boltT = 9; const gull = [0, 1, 2].map(i => ({ x: -20 - i * 16, y: 40 + i * 9 })), folk = MI === 1 ? [{ x: 40, v: 13, c: '#e0524a' }, { x: 300, v: -10, c: '#4a8ad0' }, { x: 380, v: 11, c: '#e8b84a' }] : [];
    const weatherBack = dt => {
      if (MI === 1) { for (const f of folk) { f.x += f.v * dt; if (f.x > W + 14) f.x = -14; if (f.x < -14) f.x = W + 14; const x = Math.round(f.x), s = Math.floor(t * 5 + f.v) % 2; g.fillStyle = '#101826'; g.fillRect(x - 3, 162, 6, 12); g.fillRect(x - 2, 158, 4, 4); g.fillRect(x - 3 + s, 174, 2, 7); g.fillRect(x + 1 - s, 174, 2, 7); g.fillRect(x, 150, 1, 12); g.fillStyle = f.c; g.fillRect(x - 5, 149, 11, 2); g.fillRect(x - 8, 151, 17, 3); g.fillRect(x - 9, 154, 19, 1); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x - 5, 149, 6, 1); }
        g.fillStyle = 'rgba(178,212,240,.3)'; for (let i = 0; i < 34; i++) { const z = (i * 53 % 97) / 97, y = (t * (RM ? 0 : 330) + i * 71) % 190, x = (i * 97 + Math.floor((t * (RM ? 0 : 330) + i * 71) / 190) * 53) % W; g.fillRect(x | 0, y | 0, 1, 4 + z * 3); }
        /* 지붕 끝에서 떨어지는 물 */
        g.fillStyle = '#cfe8ff'; for (let i = 0; i < 6; i++) { const y = 139 + ((t * 70 + i * 19) % 47); g.fillRect(196 + i * 17, y | 0, 1, 2); }
        for (const [a, b, w] of SCN.pud) for (let i = 0; i < 2; i++) { const k = (t * 1.3 + i * .5 + a * .01) % 1, rw = 2 + k * 7, cx = a + Math.sin(Math.floor(t * 1.3 + i * .5 + a * .01) * 7) * w * .6; g.fillStyle = `rgba(200,232,255,${(.5 * (1 - k)).toFixed(2)})`; g.fillRect(cx - rw | 0, b, 2, 1); g.fillRect(cx + rw | 0, b, 2, 1); g.fillRect(cx - rw * .6 | 0, b - 1, rw * 1.2 | 0, 1); g.fillRect(cx - rw * .6 | 0, b + 1, rw * 1.2 | 0, 1); }
      } else if (MI === 3) { g.globalCompositeOperation = 'lighter'; for (const n of NG) { const f = Math.sin(t * 2 + n.ph) > -.96 ? 1 : .2; g.globalAlpha = .3 * f * (.75 + .25 * Math.sin(t * 5 + n.ph)); g.drawImage(n.k, n.x, n.y, n.w, n.hh); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (!RM && Math.random() < dt * 5) { const j = Math.random() < .5; smoke({ c: '#cdb8dc', x: j ? 300 : [70, 420, 772][Math.floor(Math.random() * 3)], y: j ? 500 : 276, vx: 8, vy: -34, g: -6, s: 9 + Math.random() * 5, life: 1.7, a: j ? .32 : .5 }); }
      } else if (MI === 4) { for (const b of gull) { b.x += 15 * dt; if (b.x > W + 60) b.x = -40 - Math.random() * 60; const w = Math.floor(t * 4 + b.y) % 2; g.fillStyle = '#6f6a90'; g.fillRect(b.x | 0, b.y, 2, 1); g.fillRect((b.x | 0) - 3, b.y - (w ? 1 : -1), 3, 1); g.fillRect((b.x | 0) + 2, b.y - (w ? 1 : -1), 3, 1); } g.fillStyle = 'rgba(255,252,236,.8)'; for (let i = 0; i < 14; i++) if (Math.sin(t * 3 + i * 2.1) > .4) g.fillRect(84 + (i * 29) % 44, 136 + i * 2, 4, 1); fogBand(0, 96, 330, 62, 7, .85); fogBand(1, 116, 300, 56, -5 + 14, .8); fogBand(2, 104, 360, 66, 4, .7); }
    };
    const weatherFront = dt => {
      if (MI === 1) { g.fillStyle = 'rgba(206,230,252,.42)'; for (const d of DROP) { if (!RM) { d.y += 420 * d.z * dt; d.x -= 34 * d.z * dt; } if (d.y > 196 + d.z * 74) { if (!RM && d.f++ % 2 === 0) addFx({ k: 'splash', x: d.x, y: d.y, life: .18 }); d.y = -10 - Math.random() * 30; d.x = Math.random() * (W + 30); } if (d.x > 198 && d.x < 280 && d.y > 130 && d.y < 187) continue; g.fillRect(d.x | 0, d.y | 0, 1, 3 + d.z * 5 | 0); } bolt -= dt; if (bolt <= 0 && !RM) { bolt = rand(6, 11); boltT = 0; if (!done) noise(1.1, 'lowpass', 130, .07, .4); } boltT += dt; if (boltT < .3) { g.fillStyle = `rgba(200,220,255,${(.2 * (1 - boltT / .3) * (Math.floor(boltT * 20) % 3 ? 1 : .4)).toFixed(2)})`; g.fillRect(0, 0, W, 172); } }
      else if (MI === 2) { for (const d of DROP) { if (!RM) { d.ph += dt * 1.6; d.y += (16 + 26 * d.z) * dt; d.x += (Math.sin(d.ph) * 9 - 5) * dt; } if (d.y > H) { d.y = -4; d.x = Math.random() * (W + 20); } if (d.x < -2) d.x = W; g.fillStyle = d.z > .75 ? '#ffffff' : 'rgba(240,248,255,.75)'; const s = d.z > .84 ? 2 : 1; g.fillRect(d.x | 0, d.y | 0, s, s); } }
      else if (MI === 4) { for (const d of DROP) { if (!RM) { d.ph += dt; d.x += (6 + 8 * d.z) * dt; d.y += Math.sin(d.ph) * 3 * dt; } if (d.x > W) { d.x = -2; d.y = Math.random() * H; } g.fillStyle = `rgba(255,248,226,${(.4 + .4 * Math.sin(d.ph * 2)).toFixed(2)})`; g.fillRect(d.x | 0, d.y | 0, 1, 1); } fogBand(1, 238, 380, 50, 9, .34); }
    };
    /* ---- 끝 장면: 시계(c.pause)는 멈추고 실제 시각으로 흘러감 ---- */
    let END = null, LINES = null; const now = () => performance.now(), U = () => END ? (now() - END.t0) / 1000 : 0, ease = u => { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u) * (1 - u); }, pop1 = u => { u = clamp(u, 0, 1); return u < 1 ? 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2) : 1; };
    const BOSSIM = {}; for (const f of ['smug', 'shock', 'angry', 'sus']) { BOSSIM[f] = new Image(); BOSSIM[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const CSS2 = h('style', { id: 'tx-css2' }, '.work.low:has(.tx-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.tx-cv) #lowfx{animation:none;opacity:.6}.work.low:has(.tx-end){box-shadow:none}.work.low:has(.tx-end) #lowfx{display:none}'); document.head.append(CSS2);
    const pm = `PM 5:${String(mm).padStart(2, '0')}`;
    /* 지부장 화상 통화 창(네모) */
    const bossWin = (face, s1, s2) => { const [k, q] = FXL.mk(196, 214); box(q, 3, 3, 190, 206, 8, '#1a1f38', '#241c1a', 4); box(q, 8, 8, 180, 24, 4, '#2b4f8f'); q.fillStyle = '#ff5a4a'; q.beginPath(); q.arc(20, 20, 4.5, 0, 6.3); q.fill(); put2(q, '영상 전화 · 지부장', 32, 20.5, 13, '#fff', 'left'); const gr = q.createLinearGradient(0, 36, 0, 152); gr.addColorStop(0, '#dfe9f4'); gr.addColorStop(1, '#a9bdd6'); q.fillStyle = gr; q.fillRect(9, 36, 178, 118); for (let i = 0; i < 9; i++) { q.fillStyle = i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(110,140,180,.22)'; q.fillRect(9 + i * 20, 36, 12, 118); } q.fillStyle = '#7a5a40'; q.fillRect(9, 96, 28, 58); for (let i = 0; i < 4; i++) { q.fillStyle = ['#c0504a', '#4a7ac0', '#e0b04a', '#5aa070'][i]; q.fillRect(12 + i * 6, 102, 5, 20); } const im = BOSSIM[face]; if (im.complete && im.naturalWidth) { q.save(); q.beginPath(); q.rect(9, 36, 178, 118); q.clip(); q.drawImage(im, 38, 34, 120, 120); q.restore(); } q.strokeStyle = '#0e1226'; q.lineWidth = 2; q.strokeRect(9, 36, 178, 118); put2(q, s1, 98, 170, 14, '#fff6dc'); put2(q, s2, 98, 190, 14, '#ffd98a'); return k; };
    const winCard = () => { const [k, q] = FXL.mk(380, 224); box(q, 4, 6, 372, 214, 10, '#241c1a'); box(q, 7, 7, 366, 206, 8, '#2a3050', '#f5b932', 4); box(q, 13, 13, 354, 38, 5, '#f5b932'); for (let i = 0; i < 30; i++) { q.fillStyle = i % 2 ? '#241c1a' : '#fff6de'; q.fillRect(13 + i * 11.8, 51, 11.8, 5); } put2(q, '집으로 출발!', 190, 33, 24, '#241c1a'); dotImg(q, A.icon.home, 28, 17, 1.8); dotImg(q, A.icon.taxi, 324, 17, 1.8); box(q, 20, 64, 206, 90, 6, '#0a0c16', '#5a6078', 3); put2(q, '요금', 36, 80, 13, '#8a92b0', 'left'); put2(q, '주행', 208, 80, 13, '#5a6078', 'right'); [['승객', NM], ['목적지', '우리 집'], ['탑승', pm]].forEach(([a, b], i) => { put2(q, a, 242, 78 + i * 30, 13, '#a9b2d0', 'left'); put2(q, b, 358, 78 + i * 30, 15, '#fff', 'right'); q.fillStyle = 'rgba(255,255,255,.14)'; q.fillRect(242, 93 + i * 30, 116, 1.5); }); q.fillStyle = '#4a4f66'; q.fillRect(24, 186, 332, 6); for (let i = 0; i < 14; i++) { q.fillStyle = '#f2c76a'; q.fillRect(28 + i * 24, 188, 12, 2); } put2(q, '회사', 40, 172, 13, '#a9b2d0'); return k; };
    /* 표시등 비교표: 내가 잡은 택시 | 잡아야 할 택시 */
    const failCard = ty => { const [k, q] = FXL.mk(400, 236); box(q, 3, 5, 394, 229, 10, '#241c1a'); box(q, 6, 6, 388, 222, 8, '#fff6e1', '#241c1a', 4); [[14, ty, '내가 잡은 택시', '#ffe0da', '#c0302c', ty === 1 ? ['초록 불 = 예약', '다른 손님이 부른 차'] : ['꺼진 등 = 탑승 중', '빈자리가 없는 차']], [204, 0, '잡아야 할 택시', '#e0f6e6', '#1f7a48', ['빨간 불 = 빈차', '바로 탈 수 있는 차']]].forEach(([x, sg, a, bg, col, b], i) => { box(q, x, 14, 182, 206, 6, bg); box(q, x, 14, 182, 28, 6, col); put2(q, a, x + 91, 28.5, 15, '#fff'); box(q, x + 9, 50, 164, 104, 5, '#1b2038', '#241c1a', 3); q.fillStyle = '#f5b932'; q.fillRect(x + 24, 140, 134, 13); q.fillStyle = '#ffe083'; q.fillRect(x + 24, 140, 134, 3); q.fillStyle = '#191b2b'; q.fillRect(x + 66, 135, 50, 5); dotImg(q, A.sign[sg], x + 17.5, 53, 7); put2(q, b[0], x + 91, 175, 16, col); put2(q, b[1], x + 91, 199, 13, '#4a3c34'); }); return k; };
    const mark = (ok, x, y, s) => { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, col] of [[14, '#241c1a'], [8, ok ? '#4fe08a' : '#ff5a4a']]) { g.strokeStyle = col; g.lineWidth = w * s / 24; g.beginPath(); if (ok) g.arc(x, y, s * .8, 0, 6.3); else { g.moveTo(x - s * .7, y - s * .7); g.lineTo(x + s * .7, y + s * .7); g.moveTo(x + s * .7, y - s * .7); g.lineTo(x - s * .7, y + s * .7); } g.stroke(); } };
    const timeCard = n => { const w = 400, [k, q] = FXL.mk(w, 190); box(q, 3, 5, 394, 183, 10, '#241c1a'); box(q, 6, 6, 388, 176, 8, '#252b4a', '#8a92b8', 4); box(q, 13, 13, 374, 34, 5, '#3a4270'); put2(q, n ? `놓친 빈차 ${n}대` : '빈차가 지나가기 전에 끝', 200, 30.5, 19, '#fff6dc'); const m = Math.min(6, Math.max(1, n)), sc = m > 4 ? 2.6 : 3.4, gw = 21 * sc + 10; for (let i = 0; i < m; i++) { const x = 200 - m * gw / 2 + i * gw + 5; box(q, x - 3, 62, 21 * sc + 6, 12 * sc + 8, 4, '#12162c'); dotImg(q, A.sign[0], x, 66, sc); } put2(q, '빨간 “빈차” 등이 보이면', 200, 132, 15, '#fff'); put2(q, '지나가기 전에 바로 누르세요', 200, 155, 15, '#ffd98a'); return k; };
    const over = () => { cv.classList.add('tx-end'); cv.classList.remove('over'); hov = null; };
    const report = (st, why) => { window.__taxiLast = { st, map: MI, staff: SI, why, t: +t.toFixed(2), missed }; };
    const goWin = car => { over(); const d = car.dir, v0 = car.v, ts = v0 / 430, x1 = car.x + d * v0 * ts / 2, xs = clamp(x1, 22, W - 92), te = ts + (Math.abs(xs - x1) > 1 ? .36 : 0), px = xs + (d > 0 ? 25 : 41), py = car.lane ? 240 : 204, tw = clamp(Math.hypot(px - kim.x, py - kim.y) / 250, .3, .95), tb = Math.max(te + .06, .3 + tw);
      END = { k: 'won', t0: now(), car, v0, ts, x0: car.x, x1, xs, te, px, py, tw, tb, tg: tb + .42, bx: car.x, ev: {}, card: winCard(), boss: bossWin('shock', '아니, 그 택시는…', '나 먼저 타고 가려 했네!') };
      noise(.5, 'bandpass', 2400, .07, 0, 900); FXL.ring(car.x * 2 + 66, car.y * 2 + 22, 120, 'gold', 9, .5); FXL.flare(car.x * 2 + 66, car.y * 2 + 10, 120, 'gold', .4, .7); FXL.burst(car.x * 2 + 66, car.y * 2 + 10, 22, { c: ['gold', 'white', 'green'], sp: 300, life: .6 }); FXL.burst(car.x * 2 + 66, car.y * 2, 8, { k: 'star', c: 'gold', sp: 150, g: 40, life: .9, s: 9 }); jump(70); say('여기요, 여기!', 1.1, { bg: '#e8ffe8' }); report('won', ''); c.after(2800, () => c.win()); };
    const goFail = (car, why) => { over(); END = { k: 'fail', t0: now(), car, ty: car.type, ev: {}, card: failCard(car.type), boss: bossWin('smug', car.type === 1 ? '택시 하나 못 잡나?' : '눈이 침침한가?', '자리로 돌아오게.') }; const x = car.x * 2 + 66, y = car.y * 2; noise(.2, 'lowpass', 300, .12); FXL.ring(x, y + 24, 130, 'red', 10, .5); FXL.flare(x, y + 20, 130, 'red', .4, .6); FXL.burst(x, y + 10, 20, { c: ['red', 'orange'], sp: 290, life: .6 }); for (let i = 0; i < 3; i++) FXL.ring(x + car.dir * 60, y + 26, 50 + i * 34, 'orange', 4, .35 + i * .14); kim.jit = .6; say(car.type === 1 ? '초록 불이었네…' : '앗, 죄송합니다…!', 2.6, { bg: '#ffe9e2', end: 1 }); report('fail', why); c.after(2600, () => c.fail(why)); };
    const goTime = () => { if (done) return; done = true; over(); c.pause(true); const n = missed + cars.filter(q => q.type === 0).length, why = n ? `시간이 다 됐습니다. 놓친 빈차가 ${n}대였습니다.\n빨간 “빈차” 등이 보이면 지나가기 전에 누르세요.` : '시간이 다 됐습니다.\n빨간 “빈차” 등이 켜진 택시를 기다렸다가 누르세요.';
      END = { k: 'time', t0: now(), ev: {}, n, card: timeCard(n), boss: bossWin('sus', '아직도 못 잡았나?', '그럼 야근이나 하게.') }; plate.classList.add('bad'); msgEl.textContent = '시간이 다 됐어요!'; kim.mode = 'sad'; for (let i = 0; i < 4; i++) tone([392, 330, 262, 196][i], .2, 'triangle', .05, i * .16); FXL.ring(744, 36, 110, 'red', 8, .6); FXL.burst(744, 38, 16, { c: ['red', 'orange'], sp: 220, life: .6 }); missed = n; LOGK = null; say('퇴근이 늦어졌네…', 2.6, { bg: '#e4e6f4', end: 1 }); report('fail', why); c.after(2600, () => c.fail(why)); };
    const once = (k, f) => { if (END && !END.ev[k]) { END.ev[k] = 1; f(); } };
    /* 잡은 택시와 직원의 움직임(시각의 함수라 느린 기기에서도 같은 순서) */
    const winMove = dt => { const E = END, u = U(), q = E.car, d = q.dir, px0 = q.x; q.brake = u < E.tg ? 1 : 0;
      if (u < E.ts) { q.x = E.x0 + d * (E.v0 * u - 215 * u * u); q.v = E.v0 - 430 * u; if (Math.random() < dt * 60) for (const w of [14, 50]) smoke({ c: MI === 1 ? '#cfe4f4' : '#e8e4ec', x: (d > 0 ? q.x + w : q.x + 66 - w) * 2, y: q.y * 2 + 52, vx: d * 40, vy: -22 - Math.random() * 20, s: 8 + Math.random() * 5, life: .6, a: MI === 2 ? .5 : .65 }); if (Math.random() < dt * 40) FXL.put({ k: 'streak', c: 'orange', x: (q.x + 33 - d * 19) * 2, y: q.y * 2 + 54, vx: d * (90 + Math.random() * 120), vy: -30 - Math.random() * 60, s: 2, life: .3 }); }
      else if (u < E.tg) { q.x = E.x1 + (E.xs - E.x1) * ease((u - E.ts) / .34); q.v = 0; once('stop', () => { FXL.ring(q.x * 2 + 66, q.y * 2 + 54, 64, 'white', 3, .3); tone(180, .08, 'square', .03); }); }
      else { const s = u - E.tg; q.x = E.xs + d * 520 * s * s; q.v = 1040 * s; once('go', () => { FXL.flare(q.x * 2 + (d > 0 ? 8 : 124), q.y * 2 + 28, 90, 'red', .5, .8); FXL.burst(q.x * 2 + (d > 0 ? 8 : 124), q.y * 2 + 44, 18, { c: ['orange', 'gold', 'red'], ang: d > 0 ? Math.PI : 0, spread: .5, sp: 330, life: .6 }); for (let i = 0; i < 6; i++) smoke({ c: '#e8e4ec', x: q.x * 2 + (d > 0 ? 10 : 122), y: q.y * 2 + 48, vx: -d * (30 + i * 16), vy: -14, s: 9 + i, life: .9, a: .7 }); noise(.9, 'lowpass', 220, .13, 0, 900); if (!RM) FXL.confetti(426, 40, 60, 760, 30); }); once('f1' , () => !RM && c.after(200, () => { FXL.firework(560, 130, 'pink'); tone(1320, .08, 'triangle', .03); })); once('f2', () => !RM && c.after(480, () => FXL.firework(500, 210, 'gold'))); if (Math.random() < dt * 70) FXL.put({ k: 'glow', c: Math.random() < .7 ? 'red' : 'orange', x: q.x * 2 + (d > 0 ? 8 : 124), y: q.y * 2 + 28 + Math.random() * 6, vx: -d * 30, vy: -6, g: 0, s: 6 + Math.random() * 6, life: .7, a: .8 }); }
      if (Math.abs(q.x - px0) > .01) q.wph += Math.abs(q.x - px0) / 7;
      if (u < .3) kim.mode = 'hail'; else if (u < .3 + E.tw) { if (kim.mode !== 'walk') { kim.mode = 'walk'; kim.t = 0; } const s = (u - .3) / E.tw; kim.x = Math.round((236 + (E.px - 236) * s) * 4) / 4; kim.y = Math.round((186 + (E.py - 186) * s) * 4) / 4; if (Math.floor(u * 9) !== E.st) { E.st = Math.floor(u * 9); tone(E.st % 2 ? 300 : 260, .03, 'square', .016); smoke({ c: '#d8d4e0', x: kim.x * 2, y: kim.y * 2, vy: -10, s: 5, life: .35, a: .5 }); } }
      else if (u < E.tb) { kim.mode = 'board'; kim.x = E.px; kim.y = E.py; } else { const s = clamp((u - E.tb) / .18, 0, 1); kim.alpha = 1 - s; kim.y = E.py + Math.round(s * 9); once('in', () => { snd.door(); talk = null; }); if (s >= 1) once('shut', () => { q.off = 1; q.lit = 1; snd.door(); snd.ok(); FXL.ring(q.x * 2 + 66, q.y * 2 + 24, 86, 'green', 6, .45); FXL.burst(q.x * 2 + 66, q.y * 2 + 8, 12, { k: 'star', c: ['gold', 'green'], sp: 150, g: 60, life: .8, s: 8 }); FXL.pop('탑승 완료!', clamp(q.x * 2 + 66, 70, 780), q.y * 2 - 24, '#c8ffb0', 22, { life: .9, rise: 26 }); }); } };
    /* 다른 차들은 서 있는 택시와 건너는 직원 앞에서 멈춰 줌 */
    const others = (q, dt) => { const E = END, d = q.dir, C = E.car; let lim = 1e9; if (q.lane === C.lane) { const gap = (C.x - q.x) * d - 70; if (gap > -8) lim = gap; } else if (C.lane === 1 && q.lane === 0 && kim.alpha > 0) { const gap = Math.min(236, E.px) - 16 - (q.x + 66); if (gap > -4) lim = gap; } const vm = Math.sqrt(Math.max(0, 2 * 900 * Math.max(0, lim))); q.v0 = q.v0 || q.v; if (vm < q.v) { q.v = vm; q.brake = 1; } else if (q.v < q.v0 && lim > 40) { q.v = Math.min(q.v0, q.v + 260 * dt); q.brake = 0; } };
    const winBack = () => { const E = END, u = U(), q = E.car, d = q.dir, y = q.y; if (u < E.tg + 1.2) { const a = .55, xa = d > 0 ? E.x0 + 14 : E.x0 + 52, w = Math.abs((u < E.ts ? q.x : E.x1) - E.x0); g.fillStyle = `rgba(${MI === 2 ? '60,74,96' : '8,8,14'},${a})`; for (const o of [0, 36]) for (const yy of [26, 23]) g.fillRect(d > 0 ? xa + o : xa - o - w, y + yy, w, yy > 24 ? 2 : 1); } if (u > E.tg) { const xa = d > 0 ? E.xs + 4 : E.xs + 62, xb = d > 0 ? q.x + 4 : q.x + 62, len = Math.abs(xb - xa); g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = clamp(3.4 - (u - E.tg) * 1.4, 0, 1) * .9; g.translate(xa, y); g.scale(d, 1); for (const [yy, hh, cc] of [[11, 7, 'red'], [13, 3, 'orange'], [25, 4, 'red']]) g.drawImage(FXL.streak(cc), 0, yy, len, hh); g.restore(); } };
    const slide = (k, x, y, w, hh, u, dx) => { const p = ease(u / .28); if (p <= 0) return; g.globalAlpha = p; g.drawImage(k, x + dx * (1 - p), y, w, hh); g.globalAlpha = 1; };
    const popCard = (k, x, y, w, hh, u) => { if (u <= 0) return; const z = pop1(u / .26); g.save(); g.globalAlpha = Math.min(1, u * 8); g.translate(x + w / 2, y + hh / 2); g.scale(z, z); g.drawImage(k, -w / 2, -hh / 2, w, hh); g.restore(); };
    const drawEnd = () => { const E = END, u = U();
      if (E.k === 'won') { const v = u - E.tb - .16; if (v > 0) FXL.rays(g, 212, 226, 300, 'gold', Math.min(.32, v), RM ? 0 : t * .25); popCard(E.card, 22, 112, 380, 224, v); if (v > .3) { const on = v > .38, bl = v < .62 && Math.floor(v * 20) % 2; once('meter', () => { FXL.ring(146, 224, 80, 'orange', 5, .4); tone(988, .06, 'square', .035); tone(1319, .1, 'square', .035, .07); }); if (on && !bl) { put2(g, '0', 136, 233, 54, '#ff6a3a'); put2(g, '원', 196, 240, 24, '#ffb08a'); put2(g, '주행', 230, 192, 13, '#7affa0', 'right'); } const m = ease((v - .3) / 1.3); g.save(); g.imageSmoothingEnabled = false; g.drawImage(A.icon.taxi, 62 + m * 256, 280, 28, 28); g.drawImage(A.icon.home, 352, 276, 26, 26); g.restore(); } else if (v > .1) put2(g, '- - -', 146, 233, 34, '#5a3226'); slide(E.boss, 634, 122, 196, 214, v - .2, 60); }
      else { if (E.k === 'time') { g.fillStyle = `rgba(10,10,30,${Math.min(.5, u * .8)})`; g.fillRect(0, 0, 852, 548); AT4(() => drawKim(0)); popCard(E.card, 16, 122, 400, 190, u - .2); }
        else { const q = E.car, k = Math.min(1, u * 5) * clamp((1.9 - u) * 4, 0, 1); if (k > 0) { g.fillStyle = `rgba(8,8,24,${.6 * k})`; g.fillRect(0, 0, 852, 548); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'white', q.x * 2 + 66, q.y * 2 + 20, 150, .34 * k); g.globalCompositeOperation = 'source-over'; const sx = q.x * 2 + (q.dir > 0 ? 42 : 48), sy = q.y * 2 - 16, cu = ease((u - .16) / .24); if (cu > 0) { g.fillStyle = `rgba(255,244,200,${.2 * k * cu})`; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 42, sy); g.lineTo(46 + 152 + 4, 164 + 90); g.lineTo(42, 164 + 90); g.fill(); g.strokeStyle = `rgba(255,236,160,${.8 * k * cu})`; g.lineWidth = 2; g.beginPath(); g.moveTo(sx, sy); g.lineTo(42, 254); g.moveTo(sx + 42, sy); g.lineTo(202, 254); g.stroke(); } AT4(() => { drawCar(q); drawKim(0); }); g.strokeStyle = `rgba(255,236,160,${k})`; g.lineWidth = 3; g.setLineDash([9, 6]); g.lineDashOffset = -u * 40; g.strokeRect(sx - 5, sy - 5, 52, 34); g.setLineDash([]); }
          popCard(E.card, 16, 108, 400, 236, u - .3); if (u > .62) { once('x', () => { tone(150, .16, 'sawtooth', .05); FXL.ring(182, 176, 50, 'red', 6, .35); }); const z = pop1((u - .62) / .18); mark(false, 196, 164, 16 * Math.max(.1, z)); } if (u > .95) { once('o', () => { tone(880, .08, 'triangle', .04); tone(1175, .1, 'triangle', .04, .08); FXL.ring(378, 176, 50, 'green', 6, .4); FXL.burst(378, 176, 8, { k: 'star', c: 'green', sp: 110, g: 40, life: .6, s: 6 }); }); const z = pop1((u - .95) / .18); mark(true, 387, 164, 16 * Math.max(.1, z)); } }
        slide(E.boss, 634, 122, 196, 214, u - .45, 60); } };
    const AT4 = f => { g.save(); g.setTransform(4, 0, 0, 4, 0, 0); g.imageSmoothingEnabled = false; f(); g.restore(); };
    c.cleanup(() => { FXL.clear(); SMK.length = 0; CSS2.remove(); if (window.__toegun) delete window.__toegun.taxi; });
    /* 빈 길을 눌렀을 때: 장소에 맞는 작은 튐 */
    const tapFx = (x, y) => { const X = x * 2, Y = y * 2; FXL.ring(X, Y, 30, 'white', 3, .3); if (y > 188) FXL.burst(X, Y, 9, { k: MI === 1 ? 'ink' : 'dot', c: [['#f6b8d0', '#ffd6e6'], ['#d8f0ff', '#a8d4f4'], ['#fff', '#dcebfa'], ['#ffb0ee', '#ffd8a0'], ['#fff4ea', '#d8c8c0']][MI], ang: -Math.PI / 2, spread: 1, sp: 150, g: 420, life: .4, s: 2 }); else if (Math.abs(x - kim.x) < 16 && y > 140) { jump(60); say('빈차를 눌러 주세요!', 1.1); } };
"""),
(r"""    c.on(root, 'pointermove', e => { const [x, y] = pxOf(e); cv.classList.toggle('over', !done && !!carAt(x, y)); });
""",
 r"""    c.on(root, 'pointermove', e => { const [x, y] = pxOf(e); cv.classList.toggle('over', !done && !!carAt(x, y)); hov = done || e.pointerType === 'touch' ? null : [x, y]; });
"""),
(r"""      const car = carAt(x, y); if (!car) { snd.tap(); return; }
""",
 r"""      const car = carAt(x, y); if (!car) { snd.tap(); tapFx(x, y); return; }
"""),
(r"""        /* success: brake → stop → check → 김사원 waves, walks over, gets in → door shuts → win */
        car.brake = 1; car.hit = true; snd.brake(); kim.mode = 'hail'; kim.t = 0; msgEl.textContent = pick(['택시 잡기 성공!', '드디어 집에 간다!', '오늘도 무사히 퇴근!', '야근 탈출 성공!', '기사님, 집으로 가주세요!']); plate.classList.add('ok');
        addFx({ k: 'icon', icon: 'ok', x: car.x + 33, y: car.y - 14, life: 1.1 }); for (let i = 0; i < 10; i++) addFx({ k: 'spark', x: car.x + 33, y: car.y + 4, vx: rand(-60, 60), vy: rand(-70, -10), life: rand(.4, .7), col: pick(['#8CEB9B', '#FFF0AB', '#FFFDF8']) });
""",
 r"""        /* success: brake → stop → the waiting colleague walks to the far-side door, gets in → the taxi drives home */
        car.brake = 1; car.hit = true; snd.brake(); kim.mode = 'hail'; kim.t = 0; msgEl.textContent = '택시 잡기 성공!'; plate.classList.add('ok'); goWin(car);
"""),
(r"""        /* wrong taxi: red X, the car keeps going, then the usual fail */
        snd.honk(); kim.mode = 'panic'; kim.t = 0; plate.classList.add('bad'); msgEl.textContent = car.type === 1 ? '손님, 예약 차량입니다!' : '이미 손님이 타고 있습니다.';
        addFx({ k: 'icon', icon: 'fail', x: car.x + 33, y: car.y - 14, life: .8, follow: car }); addFx({ k: 'icon', icon: 'exclaim', x: kim.x + 6, y: kim.y - 34, life: .8 });
        c.after(620, () => c.fail(car.type === 1 ? '예약 택시였습니다.\n“손님, 예약 차량입니다!” 기사님이 손을 저으며 지나갔습니다.' : '이미 손님이 탄 택시였습니다.\n빈차 표시등이 꺼져 있었습니다. 기사님이 그냥 지나갔습니다.'));
""",
 r"""        /* wrong taxi: the world slows down, that car is lit up and its roof sign is compared with an empty one */
        snd.honk(); kim.mode = 'panic'; kim.t = 0; plate.classList.add('bad'); msgEl.textContent = car.type === 1 ? '손님, 예약 차량입니다!' : '이미 손님이 타고 있습니다.';
        goFail(car, car.type === 1 ? '초록 “예약” 등이 켜진 예약 택시였습니다.\n다음에는 빨간 “빈차” 등이 켜진 택시를 잡으세요.' : '이미 손님이 탄 택시였습니다. 표시등이 꺼져 있었습니다.\n다음에는 빨간 “빈차” 등이 켜진 택시를 잡으세요.');
"""),
(r"""      force: type => spawn(type), art: () => TXA };
""",
 r"""      force: type => spawn(type), art: () => TXA };
    if (window.__toegun) window.__toegun.taxi = {
      st: () => ({ st: END ? (END.k === 'won' ? 'won' : 'fail') : 'play', t, endT: U(), ready: !!BODY, map: MI, staff: SI, missed, cars: cars.map(q => ({ id: q.id, type: q.type, x: q.x, lane: q.lane, dir: q.dir, v: q.v })) }),
      at: cid => { const q = cars.find(k => k.id === cid); if (!q) return null; const r = cv.getBoundingClientRect(); return [r.left + (q.x + 33) / W * r.width, r.top + (q.y + 12) / H * r.height]; }, el: () => cv, force: type => spawn(type) };
"""),
(r"""      const sc = q.type === 0 ? '239,52,57' : q.type === 1 ? '57,217,119' : null;
""",
 r"""      const ty = q.off ? 2 : q.type, sc = ty === 0 ? '239,52,57' : ty === 1 ? '57,217,119' : null;
"""),
(r"""      if (R) g.drawImage(A.beam, X + 63, Y + 7); else { g.save(); g.translate(X + 3, 0); g.scale(-1, 1); g.drawImage(A.beam, 0, Y + 7); g.restore(); }
""",
 r"""      { const bw = 46 * MAP.beam, bh = 20 * MAP.beam, by = Y + 16 - bh * .475; if (R) g.drawImage(BEAM, X + 63, by, bw, bh); else { g.save(); g.translate(X + 3, 0); g.scale(-1, 1); g.drawImage(BEAM, 0, by, bw, bh); g.restore(); } }
"""),
(r"""      if (q.type === 2) { g.fillStyle = '#1c1f2e'; g.fillRect(24, Y + 8, 3, 2); g.fillRect(23, Y + 10, 5, 1); }
""",
 r"""      if (q.lit) { g.fillStyle = 'rgba(255,206,120,.42)'; g.fillRect(19, Y + 6, 12, 6); g.fillRect(33, Y + 6, 10, 6); g.fillStyle = HAIR[SI]; g.fillRect(23, Y + 7, 6, 5); g.fillStyle = '#f6cba8'; g.fillRect(25, Y + 9, 4, 3); }
      else if (ty === 2) { g.fillStyle = '#1c1f2e'; g.fillRect(24, Y + 8, 3, 2); g.fillRect(23, Y + 10, 5, 1); }
"""),
(r"""      if (q.type !== 2) { g.globalCompositeOperation = 'lighter'; g.drawImage(q.type === 0 ? A.glowR : A.glowG, sx - 10, sy - 5); g.globalCompositeOperation = 'source-over'; }
      g.drawImage(A.sign[q.type], sx, sy);
""",
 r"""      if (ty !== 2) { g.globalCompositeOperation = 'lighter'; g.drawImage(ty === 0 ? A.glowR : A.glowG, sx - 10, sy - 5); g.globalCompositeOperation = 'source-over'; }
      g.drawImage(A.sign[ty], sx, sy);
"""),
(r"""    const drawKim = dt => {
      kim.t += dt; let spr = A.kim.wait;
      if (kim.mode === 'wait') { kim.look -= dt; spr = kim.look < 0 ? A.kim.tired : A.kim.wait; if (kim.look < -1.2) kim.look = rand(2.5, 4.5); }
      else if (kim.mode === 'hail') spr = A.kim.hail;
      else if (kim.mode === 'panic') spr = A.kim.panic;
      else if (kim.mode === 'happy') spr = A.kim.happy;
      else if (kim.mode === 'walk') spr = A.kim.walk[Math.floor(kim.t * 8) % 2];
      if (kim.alpha <= 0) return;
      const x = Math.round(kim.x - 9), y = Math.round(kim.y - 24) - (kim.mode === 'happy' && Math.floor(kim.t * 6) % 2 ? 1 : 0);
      g.globalAlpha = kim.alpha; g.fillStyle = 'rgba(8,8,20,.4)'; g.fillRect(x + 3, kim.y, 12, 2);
      g.drawImage(spr, x, y); if (kim.mode !== 'happy' && kim.mode !== 'walk') g.drawImage(A.case, x - 3, y + 15); g.globalAlpha = 1;
    };
""",
 r""""""),
(r"""    c.frame(dt => {
      t += dt;
""",
 r"""    c.frame(dt0 => {
      /* 잘못 잡은 순간은 느리게, 시간이 끝난 뒤는 조금 느리게 흐름 */
      const u0 = U(), dt = dt0 * (!END || END.k === 'won' ? 1 : END.k === 'time' ? .45 : u0 < 1.7 ? .04 : 1.15);
      t += dt; if (!done && c.limit - c.elapsed() <= 60) goTime();
      if (!done) { idleT -= dt; if (idleT <= 0 && !talk) { const [s, ic] = IDLE[idleN++ % IDLE.length]; idleT = rand(2.7, 3.6); say(s, 1.5, { icon: ic }); if (ic) kim.phone = 1.6; } }
"""),
(r"""      for (let i = cars.length - 1; i >= 0; i--) { const q = cars[i]; if (q.brake && q.v > 0) q.v = Math.max(0, q.v - 430 * dt); q.x += q.v * q.dir * dt; q.wph += q.v * dt / 7; q.bobT += dt; if (q.x < -80 || q.x > W + 14) { cars.splice(i, 1); continue; }
""",
 r"""      for (let i = cars.length - 1; i >= 0; i--) { const q = cars[i]; if (q.hit) { winMove(dt0); continue; } if (END && END.k === 'won') others(q, dt);
        if (q.brake && q.v > 0) q.v = Math.max(0, q.v - 430 * dt); q.x += q.v * q.dir * dt; q.wph += q.v * dt / 7; q.bobT += dt; if (q.x < -80 || q.x > W + 14) { cars.splice(i, 1); gone(q); continue; }
"""),
(r"""        if (q.v > 20 && !RM) { q.puff -= dt; if (q.puff <= 0) { q.puff = rand(.25, .45); addFx({ k: 'puff', x: q.dir > 0 ? q.x - 2 : q.x + 62, y: q.y + 21, vx: -q.dir * rand(10, 22), vy: rand(-6, -2), life: .6 }); } } }
""",
 r"""        trail(q, dt);
        if (q.v > 20 && !RM) { q.puff -= dt; if (q.puff <= 0) { q.puff = rand(.25, .45); addFx({ k: 'puff', x: q.dir > 0 ? q.x - 2 : q.x + 62, y: q.y + 21, vx: -q.dir * rand(10, 22), vy: rand(-6, -2), life: .6 }); } } }
"""),
(r"""      /* success choreography once the taxi has stopped */
      const hit = cars.find(q => q.hit);
      if (hit && hit.v === 0 && !hit.shut) {
        if (hit.door === 0) { hit.door = .01; snd.door(); kim.mode = 'happy'; kim.t = 0; addFx({ k: 'icon', icon: 'exclaim', x: kim.x + 6, y: kim.y - 36, life: .5 }); }
        hit.door += dt * 5;
        if (kim.mode === 'happy' && kim.t > .35) { kim.mode = 'walk'; kim.t = 0; kim.tx = hit.x + (hit.dir > 0 ? 25 : 41); kim.ty = hit.y + 22; }
        if (kim.mode === 'walk') { const dx = kim.tx - kim.x, dy = kim.ty - kim.y, d = Math.hypot(dx, dy), s = 250 * dt; if (d > s) { kim.x += dx / d * s; kim.y += dy / d * s; } else { kim.mode = 'in'; kim.t = 0; } }
        if (kim.mode === 'in') { kim.alpha = Math.max(0, kim.alpha - dt * 5); if (kim.alpha === 0 && !hit.shut) { hit.shut = true; hit.door = 0; snd.door(); snd.ok(); for (let i = 0; i < 14; i++) addFx({ k: 'spark', x: hit.x + 33, y: hit.y + 2, vx: rand(-80, 80), vy: rand(-90, -20), life: rand(.5, .8), col: pick(['#8CEB9B', '#FFF0AB', '#FFD477']) }); c.after(520, () => c.win()); } }
      }
      /* sky */
      g.drawImage(A.sky, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(A.moonGlow, 352 - 35, 32 - 35); g.globalCompositeOperation = 'source-over';
""",
 r"""      /* sky */
      g.drawImage(SCN.sky, 0, 0, W, 200); if (MI === 0) { g.globalCompositeOperation = 'lighter'; g.drawImage(A.moonGlow, 352 - 35, 32 - 35); g.globalCompositeOperation = 'source-over'; }
"""),
(r"""      if (!RM) for (let i = 0; i < A.stars.length; i++) if (Math.sin(t * 2.3 + i * 1.7) > .55) { g.fillStyle = '#fff3c8'; g.fillRect(A.stars[i][0], A.stars[i][1], 1, 1); g.fillStyle = 'rgba(255,243,200,.4)'; g.fillRect(A.stars[i][0] - 1, A.stars[i][1], 3, 1); }
      for (const k of clouds) { if (!RM) k.x += k.v * dt; if (k.x > W + 10) k.x = -k.cl.width - 10; g.drawImage(k.cl, Math.round(k.x), k.y); }
      shoot -= dt; if (shoot <= 0 && !RM) { shoot = rand(6, 10); shootT = 0; sx0 = rand(60, 300); sy0 = rand(8, 40); }
""",
 r"""      if (!RM && !MI) for (let i = 0; i < A.stars.length; i++) if (Math.sin(t * 2.3 + i * 1.7) > .55) { g.fillStyle = '#fff3c8'; g.fillRect(A.stars[i][0], A.stars[i][1], 1, 1); g.fillStyle = 'rgba(255,243,200,.4)'; g.fillRect(A.stars[i][0] - 1, A.stars[i][1], 3, 1); }
      if (!MI) for (const k of clouds) { if (!RM) k.x += k.v * dt; if (k.x > W + 10) k.x = -k.cl.width - 10; g.drawImage(k.cl, Math.round(k.x), k.y); }
      shoot -= dt; if (shoot <= 0 && !RM) { shoot = rand(6, 10); shootT = MI % 3 ? -1 : 0; sx0 = rand(60, 300); sy0 = rand(8, 40); }
"""),
(r"""      g.drawImage(A.city, 0, 0);
      for (const w2 of flick) { w2.t -= dt; if (w2.t <= 0) { w2.off = !w2.off; w2.t = w2.off ? rand(.4, 2) : rand(2, 7); } if (w2.off) { g.fillStyle = '#221f37'; g.fillRect(...w2.f); } }
      for (let i = 0; i < A.avi.length; i++) { const [ax, ay, s] = A.avi[i]; if ((t + i * .37) % 1.4 < .7) { g.fillStyle = '#ff3b3b'; g.fillRect(ax, ay, s, s); g.fillStyle = 'rgba(255,59,59,.3)'; g.fillRect(ax - 1, ay - 1, s + 2, s + 2); } }
      g.globalCompositeOperation = 'lighter'; g.drawImage(A.refl[Math.floor(t * 3) % 2], 0, 0); g.globalCompositeOperation = 'source-over';
""",
 r"""      g.drawImage(SCN.front, 0, 0, W, H);
      for (const w2 of flick) { w2.t -= dt; if (w2.t <= 0) { w2.off = !w2.off; w2.t = w2.off ? rand(.4, 2) : rand(2, 7); } if (w2.off) { g.fillStyle = w2.f[4] || '#221f37'; g.fillRect(...w2.f); } }
      if (MI) for (let i = 0; i < SCN.blink.length; i++) { const [ax, ay, s, col] = SCN.blink[i]; if ((t + i * .37) % 1.4 < .7) { g.fillStyle = col; g.fillRect(ax, ay, s, s); } }
      else for (let i = 0; i < A.avi.length; i++) { const [ax, ay, s] = A.avi[i]; if ((t + i * .37) % 1.4 < .7) { g.fillStyle = '#ff3b3b'; g.fillRect(ax, ay, s, s); g.fillStyle = 'rgba(255,59,59,.3)'; g.fillRect(ax - 1, ay - 1, s + 2, s + 2); } }
      g.globalCompositeOperation = 'lighter'; g.drawImage(REFL[Math.floor(t * 3) % 2], 0, 0); g.globalCompositeOperation = 'source-over';
"""),
(r"""      drawKim(dt);
      for (const q of drawOrder()) drawCar(q);
""",
 r"""      weatherBack(dt); const mid = END && END.k === 'won' && END.car.lane === 1 && kim.y > 206; if (!mid) drawKim(dt0); if (END && END.k === 'won') winBack();
      { const o = drawOrder(); if (END && END.k === 'won') { o.splice(o.indexOf(END.car), 1); o.push(END.car); } for (const q of o) if (!q.lane) drawCar(q); if (SMK.length) AT(() => drawSmoke(dt0)); if (mid) drawKim(dt0); for (const q of o) if (q.lane) drawCar(q); }
      if (hov && !done) { const q = carAt(hov[0], hov[1]); if (q) { const a = q.x - 2, b = q.y - 12, w = 70, hh = 42; g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s1, s2] of [[a, b, 1, 1], [a + w, b, -1, 1], [a, b + hh, 1, -1], [a + w, b + hh, -1, -1]]) { g.fillRect(s1 > 0 ? x : x - 7, s2 > 0 ? y : y - 1.5, 7, 1.5); g.fillRect(s1 > 0 ? x : x - 1.5, s2 > 0 ? y : y - 7, 1.5, 7); } } }
"""),
(r"""      for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; if (e.t >= e.life) { fx.splice(i, 1); continue; } const k = e.t / e.life;
        if (e.k === 'ring') { const rr = 3 + k * 9; g.fillStyle = `rgba(255,246,200,${(1 - k).toFixed(2)})`; for (let a = 0; a < 6.28; a += .5) g.fillRect(Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr * .8), 1, 1); }
""",
 r"""      for (let i = fx.length - 1; i >= 0; i--) { const e = fx[i]; e.t += dt; if (e.t >= e.life) { fx.splice(i, 1); continue; } const k = e.t / e.life;
        if (e.k === 'splash') { g.fillStyle = 'rgba(214,236,255,.7)'; g.fillRect(Math.round(e.x) - 1 - (k * 2 | 0), Math.round(e.y) - (k * 2 | 0), 1, 1); g.fillRect(Math.round(e.x) + 1 + (k * 2 | 0), Math.round(e.y) - (k * 2 | 0), 1, 1); }
        else if (e.k === 'ring') { const rr = 3 + k * 9; g.fillStyle = `rgba(255,246,200,${(1 - k).toFixed(2)})`; for (let a = 0; a < 6.28; a += .5) g.fillRect(Math.round(e.x + Math.cos(a) * rr), Math.round(e.y + Math.sin(a) * rr * .8), 1, 1); }
"""),
(r"""      }
      colon.classList.toggle('off', Math.floor(t * 2) % 2 === 1);
""",
 r"""      }
      weatherFront(dt);
      AT(() => { logPop += dt0; FXL.step(dt0); if (END) { FXL.draw(g); drawEnd(); drawTalk(dt0); drawLog(); FXL.drawPop(g); } else { FXL.draw(g); drawLog(); drawTalk(dt0); FXL.drawPop(g); } });
      colon.classList.toggle('off', Math.floor(t * 2) % 2 === 1);
"""),
]
