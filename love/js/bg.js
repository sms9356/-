// 배경 그림 — 전부 코드로 그린 SVG (1600x900). 시간대(day/eve/night)에 따라 하늘·조명이 바뀐다.
'use strict';

const BG = (() => {
  const TIMES = {
    day: { sky: ['#5fb0ff', '#a9d6ff', '#e6f5ff'], city: '#9fbbd9', city2: '#bfd4ea', lit: 0, amb: 'rgba(255,255,255,0)', sun: '#fffbe6', star: 0 },
    eve: { sky: ['#4a3f8f', '#f0808c', '#ffc98a'], city: '#5b4a7e', city2: '#8a6a98', lit: .55, amb: 'rgba(255,140,70,.16)', sun: '#ffd27a', star: 0 },
    night: { sky: ['#060d26', '#14265a', '#2b4a8c'], city: '#0f1c3f', city2: '#1b2c58', lit: 1, amb: 'rgba(8,16,54,.34)', sun: '#dfe9ff', star: 1 },
  };
  let uid = 0;
  const rng = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const R = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
  const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const E = (x, y, rx, ry, f, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${e}/>`;
  const P = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const T = (x, y, s, size, f, e = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${f}" font-family="'Pretendard','Malgun Gothic',sans-serif" font-weight="800" ${e}>${s}</text>`;
  let glowCols = [];
  const glow = (x, y, r, col, o = .8) => { let i = glowCols.indexOf(col); if (i < 0) i = glowCols.push(col) - 1; return `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${uid}glow${i})" opacity="${o}"/>`; };
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

  // 하늘 + 스카이라인이 보이는 창(또는 야외 하늘). clip 안에 그린다.
  function sky(x, y, w, h, t, seed = 7, horizon = .72) {
    const r = rng(seed), id = `g${uid}c${seed}${x}${y}`;
    let s = `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">`;
    s += R(x, y, w, h, `url(#g${uid}sky)`);
    if (t.star) s += range(60, () => C(x + r() * w, y + r() * h * .7, .8 + r() * 1.6, '#fff', `opacity="${.3 + r() * .7}" class="tw" style="animation-delay:${(r() * 4).toFixed(1)}s"`));
    else s += range(5, i => E(x + r() * w, y + h * (.12 + r() * .3), 60 + r() * 90, 14 + r() * 14, '#fff', `opacity="${t.lit ? .25 : .7}" class="cloud" style="animation-duration:${60 + i * 20}s"`));
    s += C(x + w * .78, y + h * (t.lit && !t.star ? .62 : .22), t.star ? 26 : 44, t.sun, 'opacity=".95"') + glow(x + w * .78, y + h * (t.lit && !t.star ? .62 : .22), 150, t.sun, .5);
    const base = y + h * horizon;
    for (const [col, k, sc] of [[t.city2, .55, .7], [t.city, 1, 1]]) {
      let bx = x - 20;
      while (bx < x + w) {
        const bw = (28 + r() * 60) * sc, bh = (40 + r() * h * .42) * sc * (.6 + k * .4);
        s += R(bx, base - bh, bw, bh + h, col);
        if (t.lit && k === 1) for (let wy = base - bh + 8; wy < base + h * .2; wy += 13) for (let wx = bx + 5; wx < bx + bw - 6; wx += 10)
          if (r() < .32 * t.lit) s += R(wx, wy, 5, 7, r() < .8 ? '#ffd98a' : '#9fd6ff', `opacity="${.5 + r() * .5}"`);
        bx += bw + 2 + r() * 10;
      }
    }
    return s + '</g>';
  }
  const win = (x, y, w, h, t, seed, cols = 3) => sky(x, y, w, h, t, seed) + range(cols + 1, i => R(x + i * w / cols - 4, y, 8, h, '#dfe6ee')) + R(x - 4, y - 6, w + 8, 10, '#dfe6ee') + R(x - 4, y + h - 4, w + 8, 12, '#cfd8e3') + R(x, y, w, h, 'rgba(255,255,255,.07)');
  const plant = (x, y, s = 1, mono = '') => `<g transform="translate(${x},${y}) scale(${s})"><g class="sway">${range(7, i => E(0, -70, 16, 74, mono || ['#3f8f5a', '#4fa86a', '#2f7a4a'][i % 3], `transform="rotate(${-60 + i * 20} 0 -8)"`))}</g>${P('M-34 0h68l-10 62h-48z', mono || '#e7e2d8')}${R(-36, -6, 72, 12, mono || '#d4cdbf', 'rx="4"')}</g>`;
  const lamp = (x, y, len, t, col = '#ffe9b0') => R(x - 1.5, y, 3, len, '#5b6270') + P(`M${x - 30} ${y + len + 26}q30-48 60 0z`, '#f4f1ea') + glow(x, y + len + 30, 120, col, .35 + t.lit * .4);
  const shafts = (t, o = .12) => t.lit ? '' : range(4, i => P(`M${200 + i * 330} 0l160 0l-260 900l-230 0z`, '#fff', `opacity="${o}"`));
  const logo = (x, y, s, col, sub = true) => `<g transform="translate(${x},${y}) scale(${s})">${[[0, 34, 26], [18, 14, 46], [36, 0, 60], [54, 22, 38]].map(([bx, by, bh]) => R(bx, by, 13, bh, col)).join('')}${R(-6, 62, 80, 6, col)}${T(90, 48, '지력상사', 48, col)}${sub ? T(92, 68, 'JIRYEOK TRADING CO.', 13, col, 'font-weight="700" letter-spacing="1"') : ''}</g>`;
  const chair = (x, y, col = '#39414f') => R(x - 26, y - 70, 52, 62, col, 'rx="12"') + R(x - 3, y - 10, 6, 34, '#7d8592') + R(x - 28, y + 22, 56, 6, '#7d8592', 'rx="3"');
  const monitor = (x, y, w, t, pic = '') => R(x, y, w, w * .6, '#20252e', 'rx="5"') + R(x + 4, y + 4, w - 8, w * .6 - 8, t.lit > .9 ? '#bfe0ff' : '#dfeeff') + pic + R(x + w / 2 - 5, y + w * .6, 10, 16, '#6b7380') + R(x + w / 2 - 24, y + w * .6 + 14, 48, 5, '#6b7380', 'rx="2"') + (t.lit ? glow(x + w / 2, y + w * .3, w, '#9fd0ff', .3 * t.lit) : '');

  // 시간대별 색 고르기(낮, 저녁, 밤)
  const tc = (t, d, e, n) => t.star ? n : t.lit ? e : d;
  const tree = (x, y, s, cols) => `<g transform="translate(${x},${y}) scale(${s})">${R(-13, -240, 26, 240, '#6b4a34')}${P('M0 -130l-52-74M0 -160l58-84', 'none', 'stroke="#6b4a34" stroke-width="12" stroke-linecap="round"')}<g class="sway">${range(9, k => C([-84, -36, 24, 80, -58, 0, 56, -18, 32][k], -300 + [24, -36, -48, 12, 70, 36, 64, -80, -84][k], 72, cols[k % 3]))}</g></g>`;
  // 바닥·책상에 번지는 납작한 빛
  const pool = (x, y, rx, ry, col, o) => `<g transform="translate(${x} ${y}) scale(1 ${(ry / rx).toFixed(3)})">${glow(0, 0, rx, col, o)}</g>`;
  const a4box = (x, y, rot = 0) => `<g transform="rotate(${rot} ${x + 85} ${y + 54})">${R(x, y, 170, 108, '#d9b382', 'rx="4"')}${R(x, y, 170, 14, '#c9a36a', 'rx="4"')}${R(x + 84, y, 24, 108, '#ecd3a6', 'opacity=".8"')}${R(x + 12, y + 34, 62, 52, '#ffffff', 'rx="3"')}${T(x + 43, y + 71, 'A4', 30, '#1f3a6d', 'text-anchor="middle"')}${R(x + 118, y + 44, 40, 6, '#b98f55')}${R(x + 118, y + 58, 28, 6, '#b98f55')}</g>`;

  const S = {
    lobby: t => R(0, 0, 1600, 900, '#eef2f8') + win(40, 70, 880, 560, t, 11, 4)
      + R(980, 110, 560, 380, '#1f3a6d', 'rx="6"') + R(980, 110, 560, 380, 'url(#g' + uid + 'sheen)', 'rx="6"') + logo(1090, 230, 1.5, '#ffffff')
      + R(0, 630, 1600, 270, 'url(#g' + uid + 'floor)') + P('M120 900l260-270h120l-200 270z', '#fff', 'opacity=".25"') + P('M700 900l120-270h60l-60 270z', '#fff', 'opacity=".18"')
      + R(990, 520, 540, 170, '#f7f3ea', 'rx="8"') + R(970, 506, 580, 22, '#c9a36a', 'rx="6"') + R(1010, 560, 500, 6, '#e4dccb')
      + R(1100, 462, 70, 46, '#20252e', 'rx="4"') + C(1380, 480, 22, '#e9d9a8') + R(1376, 500, 8, 10, '#8a7a50')
      + plant(950, 640, 1.5) + plant(70, 660, 1.8) + R(300, 610, 360, 70, '#2f4f8f', 'rx="22"') + R(300, 575, 360, 50, '#3b61a8', 'rx="20"')
      + range(4, i => lamp(240 + i * 260, 0, 50, t)),

    office: t => R(0, 0, 1600, 900, '#e8edf4') + R(0, 0, 1600, 96, '#f6f8fb') + range(5, i => R(90 + i * 320, 40, 180, 16, t.lit ? '#fff7d6' : '#ffffff', 'rx="8"') + glow(180 + i * 320, 48, 150, '#fff3c4', .25 + t.lit * .25))
      + win(0, 120, 1600, 300, t, 23, 8) + R(0, 430, 1600, 60, '#d8dfe9')
      + R(0, 560, 1600, 340, '#b4bfcf') + R(0, 560, 1600, 8, '#9aa6b8')
      + range(5, i => `<g transform="translate(${40 + i * 320},0)">${R(0, 470, 280, 110, '#f3efe6', 'rx="4"')}${R(-6, 460, 292, 14, '#caa66e', 'rx="4"')}${monitor(40, 384, 110, t)}${monitor(160, 392, 90, t)}${R(10, 430, 22, 30, ['#ff8fa3', '#8ec5ff', '#ffd27a', '#9be0b0', '#c9a7ff'][i], 'rx="4"')}</g>`)
      + range(3, i => `<g transform="translate(${-60 + i * 640},0)">${R(0, 640, 520, 260, '#ece7dc', 'rx="6"')}${R(-10, 622, 540, 22, '#b98f55', 'rx="6"')}${R(40, 520, 440, 110, '#7f8ea6', 'rx="6" opacity=".92"')}${monitor(120, 496, 190, t)}${R(350, 590, 70, 40, '#f7f7f7', 'rx="4"')}${C(60, 600, 20, '#ffffff')}</g>`)
      + plant(1540, 560, 1.4) + plant(600, 470, .8) + shafts(t, .08),

    meeting: t => R(0, 0, 1600, 900, '#e6ebf2') + R(0, 0, 1600, 80, '#f4f6fa') + win(60, 120, 380, 420, t, 31, 2) + range(14, i => R(60, 132 + i * 30, 380, 5, '#f3f5f8', 'opacity=".85"'))
      + R(520, 130, 620, 360, '#1b2230', 'rx="10"') + R(532, 142, 596, 336, '#f7faff') + range(6, i => R(590 + i * 82, 420 - (60 + i * 34), 46, 60 + i * 34, ['#8ec5ff', '#6fa8f5', '#4f8be8', '#ff9fb2', '#ff7b96', '#ff5c7f'][i], 'rx="4"')) + P('M590 380L680 340L770 350L860 280L950 250L1060 180', 'none', 'stroke="#1f3a6d" stroke-width="5" stroke-linecap="round"') + T(570, 190, '3분기 실적', 28, '#1f3a6d')
      + R(1210, 150, 330, 300, '#ffffff', 'rx="6" stroke="#cfd6e0" stroke-width="6"') + P('M1240 220q60-40 120 0t120 0', 'none', 'stroke="#ff7b96" stroke-width="4"') + range(4, i => R(1240, 270 + i * 34, 200 + (i % 2) * 60, 6, '#8fa3bf', 'rx="3"')) + R(1250, 180, 60, 60, '#ffe27a', 'transform="rotate(-6 1280 210)"')
      + R(0, 600, 1600, 300, '#c3ccd9') + P('M240 900L420 640H1180L1360 900z', '#c79a62') + P('M240 900L420 640H1180L1360 900z', 'url(#g' + uid + 'sheen)') + P('M420 640H1180l12 18H408z', '#a57a44')
      + range(4, i => chair(470 + i * 220, 640)) + range(3, i => R(520 + i * 240, 700, 120, 80, '#ffffff', `rx="3" transform="rotate(${-4 + i * 4} ${580 + i * 240} 740)"`)) + lamp(800, 0, 40, t) + shafts(t, .06),

    pantry: t => R(0, 0, 1600, 900, '#eaf4ef') + range(8, i => R(0, 250 + i * 40, 1600, 2, '#d5e6dd')) + range(20, i => R(i * 80, 250, 2, 320, '#d5e6dd'))
      + R(0, 60, 1080, 180, '#f8f4ea', 'rx="4"') + range(4, i => R(20 + i * 265, 76, 245, 148, '#efe8d8', 'rx="6"') + C(240 + i * 265, 150, 6, '#b99b6a'))
      + win(1180, 90, 330, 300, t, 41, 2)
      + R(60, 270, 300, 220, '#c9a36a', 'rx="8"') + R(74, 284, 272, 192, '#e8c99a') + range(9, i => R(92 + (i % 3) * 86, 300 + Math.floor(i / 3) * 58, 64, 46, ['#fff27a', '#ff9fb2', '#9fe0ff', '#b6f0a6', '#ffd27a', '#d6b8ff'][i % 6], `transform="rotate(${-5 + (i * 7) % 11} ${124 + (i % 3) * 86} ${322 + Math.floor(i / 3) * 58})"`))
      + R(0, 560, 1600, 40, '#f6f1e6') + R(0, 600, 1600, 300, '#d9cfbd') + range(6, i => R(30 + i * 265, 630, 235, 250, '#e9e1d1', 'rx="8"') + R(240 + i * 265, 740, 8, 40, '#b99b6a', 'rx="4"'))
      + R(450, 400, 170, 160, '#2b303b', 'rx="12"') + R(470, 420, 130, 50, '#404858', 'rx="6"') + C(500, 500, 14, '#ff7b96') + C(570, 500, 14, '#8ec5ff') + R(505, 520, 60, 40, '#f4f1ea', 'rx="4"') + `<g class="steam">${P('M520 510q-14-20 0-40t0-40', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"')}${P('M548 510q14-20 0-40t0-40', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"')}</g>`
      + R(680, 430, 90, 130, '#eef3f8', 'rx="10"') + C(725, 470, 18, '#8ec5ff') + R(700, 520, 50, 8, '#c5cfdb')
      + range(5, i => R(820 + i * 46, 505, 36, 44, ['#ff9fb2', '#ffe27a', '#9fe0ff', '#ffffff', '#b6f0a6'][i], 'rx="6"')) + E(990, 548, 70, 16, '#b98f55') + range(6, i => C(950 + i * 16, 532 - (i % 2) * 8, 13, ['#ffb46b', '#ff7b96', '#ffe27a'][i % 3]))
      + R(1300, 430, 260, 470, '#f2f5f9', 'rx="12"') + R(1300, 640, 260, 6, '#c5cfdb') + R(1320, 520, 10, 80, '#aab5c4', 'rx="5"') + R(1320, 680, 10, 90, '#aab5c4', 'rx="5"')
      + plant(1150, 560, .9) + lamp(700, 0, 60, t),

    rooftop: t => sky(0, 0, 1600, 700, t, 53, .86) + R(0, 640, 1600, 260, '#b08b5e') + range(16, i => P(`M${i * 110 - 100} 900L${700 + (i - 7) * 30} 640h4L${i * 110 - 60} 900z`, '#8f6f48', 'opacity=".5"'))
      + R(0, 520, 1600, 8, '#e9eef5') + R(0, 528, 1600, 112, 'rgba(210,235,255,.28)') + range(9, i => R(i * 200 - 4, 516, 8, 128, '#e9eef5'))
      + R(60, 600, 420, 110, '#6b5237', 'rx="8"') + range(6, i => E(110 + i * 66, 590, 46, 40, ['#3f8f5a', '#4fa86a', '#58b876'][i % 3], 'class="sway"')) + range(8, i => C(100 + i * 50, 572 - (i % 3) * 14, 7, ['#ff9fb2', '#fff27a', '#ffffff'][i % 3]))
      + R(1100, 640, 380, 22, '#8a6a44', 'rx="6"') + R(1100, 560, 380, 16, '#8a6a44', 'rx="6"') + R(1100, 596, 380, 16, '#8a6a44', 'rx="6"') + R(1120, 560, 14, 150, '#5b452c') + R(1446, 560, 14, 150, '#5b452c')
      + P('M0 150Q400 250 800 150T1600 150', 'none', 'stroke="#4b4f5a" stroke-width="3"') + range(15, i => { const x = 55 + i * 107, y = 150 + Math.sin((x / 1600) * Math.PI * 2) * 50 + (x < 800 ? 0 : 0); const yy = 150 + 50 * Math.sin(Math.PI * (x % 800) / 800); return C(x, yy + 10, 9, ['#ffe27a', '#ff9fb2', '#9fe0ff'][i % 3]) + (t.lit ? glow(x, yy + 10, 50, '#ffe27a', .5 * t.lit) : ''); })
      + plant(1540, 660, 1.3),

    cafeteria: t => R(0, 0, 1600, 900, '#fbf3e4') + R(0, 0, 1600, 90, '#fffaf0') + win(1140, 130, 400, 330, t, 61, 3)
      + R(60, 120, 560, 170, '#2f3b2f', 'rx="8"') + T(90, 175, '오늘의 메뉴', 34, '#fff7d6') + T(90, 220, '제육볶음 · 계란말이 · 미역국', 24, '#d9f0d0', 'font-weight="600"') + T(90, 258, '샐러드바 · 요구르트', 24, '#d9f0d0', 'font-weight="600"')
      + R(0, 430, 1100, 120, '#e9e1d1') + R(0, 410, 1100, 26, '#c9a36a', 'rx="4"') + R(40, 330, 1020, 84, 'rgba(190,225,245,.5)', 'rx="6"') + range(6, i => R(70 + i * 168, 388, 140, 30, '#c5ccd6', 'rx="6"') + E(140 + i * 168, 392, 58, 12, ['#d9713f', '#ffd27a', '#5f9e62', '#f5f0e2', '#b8572e', '#ffe27a'][i]) + `<g class="steam">${P(`M${140 + i * 168} 380q-10-16 0-32t0-30`, 'none', 'stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"')}</g>`)
      + R(0, 550, 1600, 350, '#e2d3ba') + range(10, i => R(i * 160, 550, 2, 350, '#d2c2a6'))
      + range(3, i => `<g transform="translate(${80 + i * 520},0)">${R(0, 660, 400, 26, '#f7f3ea', 'rx="8"')}${R(30, 686, 14, 200, '#aab5c4')}${R(356, 686, 14, 200, '#aab5c4')}${R(60, 628, 110, 34, '#dfe6ee', 'rx="6"')}${C(100, 640, 12, '#d9713f')}${C(134, 642, 10, '#5f9e62')}${R(230, 632, 30, 30, '#8ec5ff', 'rx="6"')}${chair(60, 640, '#ff9b6b')}${chair(340, 640, '#6fa8f5')}</g>`)
      + lamp(400, 0, 50, t) + lamp(900, 0, 50, t) + shafts(t, .07),

    cafe: t => R(0, 0, 1600, 900, '#3e3229') + R(0, 0, 1600, 900, 'url(#g' + uid + 'sheen)') + win(50, 110, 430, 440, t, 71, 2) + R(50, 110, 430, 60, '#7a4b3a') + range(6, i => P(`M${50 + i * 72} 170q36 30 72 0z`, i % 2 ? '#fff3e0' : '#c9614a'))
      + R(580, 110, 520, 230, '#22281f', 'rx="8"') + R(580, 110, 520, 230, 'none', 'rx="8" stroke="#b98f55" stroke-width="8"') + T(612, 162, 'MENU', 30, '#fff7d6') + range(5, i => T(612, 204 + i * 28, ['아메리카노 ····· 2.5', '딸기라떼 ······· 3.8', '밀크티 ········· 3.5', '허니브레드 ····· 4.0', '사원증 할인 10%'][i], 20, i === 4 ? '#ffd27a' : '#e9efe2', 'font-weight="600"'))
      + range(3, i => R(1180 + i * 130, 150, 100, 150, '#5a473a', 'rx="4"') + range(3, j => R(1190 + i * 130, 170 + j * 46, 80, 6, '#b98f55') + range(3, k => R(1196 + i * 130 + k * 26, 146 + j * 46, 16, 24, ['#ffffff', '#ffd27a', '#c9614a'][(i + j + k) % 3], 'rx="3"'))))
      + R(520, 520, 1080, 380, '#8a5f3c') + R(500, 500, 1100, 30, '#d9b382', 'rx="6"') + range(9, i => R(540 + i * 118, 560, 100, 320, '#7a5233', 'rx="4"'))
      + R(640, 380, 190, 124, '#c9ccd2', 'rx="12"') + R(660, 400, 150, 40, '#2b303b', 'rx="6"') + C(700, 470, 12, '#2b303b') + C(770, 470, 12, '#2b303b') + `<g class="steam">${P('M735 380q-14-20 0-40t0-40', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"')}</g>`
      + R(900, 400, 330, 104, 'rgba(210,235,255,.35)', 'rx="10"') + range(6, i => C(940 + i * 50, 474, 18, ['#ffb46b', '#ff9fb2', '#fff27a', '#b6f0a6', '#d6b8ff', '#c9614a'][i])) + R(900, 446, 330, 5, '#e9eef5')
      + R(1300, 440, 60, 64, '#fff7ea', 'rx="6"') + R(1380, 452, 50, 52, '#fff7ea', 'rx="6"')
      + R(0, 760, 520, 140, '#2b221b') + E(250, 760, 170, 30, '#d9b382') + R(240, 780, 20, 120, '#5a473a')
      + range(4, i => lamp(640 + i * 240, 0, 110, { lit: 1 }, '#ffd27a')) + plant(520, 500, .7),

    server: t => R(0, 0, 1600, 900, '#0b1430') + R(0, 0, 1600, 900, 'url(#g' + uid + 'sheen)') + range(9, i => R(0, 60 + i * 8, 1600, 2, '#16224a')) + R(0, 30, 1600, 26, '#1b2a57') + range(12, i => P(`M${i * 140} 56q70 ${30 + (i % 3) * 20} 140 0`, 'none', `stroke="${['#ff7b96', '#8ec5ff', '#ffe27a'][i % 3]}" stroke-width="4" opacity=".7"`))
      + range(6, i => `<g transform="translate(${40 + i * 190},0)">${R(0, 150, 160, 560, '#131b33', 'rx="6"')}${R(8, 158, 144, 544, '#1c274a', 'rx="4"')}${range(13, j => R(16, 170 + j * 40, 128, 30, '#0e1630', 'rx="3"') + range(6, k => C(28 + k * 14, 185 + j * 40, 3.4, ['#5cff9d', '#5cc8ff', '#ffd25c', '#ff6b8b'][(i * 3 + j * 5 + k * 7) % 4], `class="blink" style="animation-delay:${((i * 7 + j * 3 + k * 5) % 23) / 10}s"`)) + R(112, 180, 26, 10, '#24345f', 'rx="2"'))}${glow(80, 430, 220, '#3f7bff', .22)}</g>`)
      + R(0, 710, 1600, 190, '#0e1836') + range(11, i => R(i * 160, 710, 2, 190, '#1b2a57')) + range(3, i => R(0, 760 + i * 50, 1600, 2, '#1b2a57'))
      + R(1190, 560, 410, 26, '#2a3355', 'rx="6"') + R(1210, 586, 14, 314, '#1b2342') + monitor(1210, 420, 170, { lit: 1 }, range(5, i => R(1222, 436 + i * 14, 60 + ((i * 37) % 80), 5, '#1f8f5a'))) + monitor(1400, 400, 190, { lit: 1 }, P('M1420 480l30-30 30 20 40-50 40 30', 'none', 'stroke="#ff5c7f" stroke-width="4"'))
      + R(1250, 540, 150, 18, '#1b2342', 'rx="4"') + C(1470, 548, 12, '#e9eef5'),

    studio: t => R(0, 0, 1600, 900, '#f4f1ee') + R(0, 0, 1600, 80, '#fbfaf8') + win(1200, 110, 360, 420, t, 83, 2)
      + R(70, 110, 620, 400, '#d8c3a0', 'rx="6"') + R(84, 124, 592, 372, '#e9d9bb') + range(14, i => { const x = 100 + (i % 5) * 114, y = 140 + Math.floor(i / 5) * 118; return R(x, y, 96, 100, ['#ff7b96', '#1f3a6d', '#ffd27a', '#8ec5ff', '#3c3c46', '#b6f0a6', '#d6b8ff', '#ffffff', '#ff9b6b'][i % 9], `transform="rotate(${-6 + (i * 5) % 12} ${x + 48} ${y + 50})"`) + C(x + 48, y + 6, 5, '#c9614a'); })
      + R(760, 130, 380, 20, '#b98f55') + range(9, i => R(772 + i * 40, 70 + (i % 3) * 8, 30, 60 - (i % 3) * 8, ['#ff7b96', '#8ec5ff', '#ffe27a', '#3c3c46', '#b6f0a6'][i % 5], 'rx="2"')) + R(760, 300, 380, 20, '#b98f55') + range(5, i => R(780 + i * 70, 232, 56, 68, '#ffffff', 'rx="3" stroke="#cfc8be" stroke-width="3"') + C(808 + i * 70, 262, 16, ['#ff9fb2', '#9fe0ff', '#fff27a', '#d6b8ff', '#b6f0a6'][i]))
      + R(0, 620, 1600, 280, '#d5cbbd') + R(120, 600, 1100, 30, '#f7f3ea', 'rx="8"') + R(150, 630, 20, 270, '#aab5c4') + R(1170, 630, 20, 270, '#aab5c4')
      + monitor(420, 380, 360, t, R(436, 396, 328, 184, '#1f3a6d') + C(520, 480, 60, '#ff7b96') + P('M600 560l80-120 80 120z', '#ffd27a') + T(450, 440, 'JR', 40, '#fff'))
      + R(840, 560, 260, 40, '#2b303b', 'rx="8" transform="rotate(-3 970 580)"') + R(860, 566, 200, 26, '#4a5262', 'rx="4" transform="rotate(-3 970 580)"') + range(7, i => R(200 + i * 14, 520, 26, 80, ['#ff5c7f', '#ff9b6b', '#ffe27a', '#b6f0a6', '#8ec5ff', '#6f7bf5', '#d6b8ff'][i], `rx="4" transform="rotate(${-30 + i * 10} 300 600)"`))
      + P('M1130 600l-30-170 60-40', 'none', 'stroke="#2b303b" stroke-width="8" stroke-linecap="round"') + P('M1130 380l70 30-30 40-60-30z', '#2b303b') + glow(1150, 440, 150, '#ffe9b0', .3 + t.lit * .4)
      + plant(60, 620, 1.2) + shafts(t, .07),

    store: t => R(0, 0, 1600, 900, '#f3f7fb') + R(0, 0, 1600, 70, '#ffffff') + range(4, i => R(80 + i * 400, 26, 260, 14, '#ffffff', 'rx="7" stroke="#e3ebf3" stroke-width="3"') + glow(210 + i * 400, 34, 200, '#ffffff', .6))
      + R(0, 80, 1600, 46, '#27a567') + T(40, 113, 'JR24 편의점', 30, '#ffffff') + R(0, 126, 1600, 8, '#ffd400')
      + range(5, i => `<g transform="translate(${420 + i * 236},0)">${R(0, 160, 220, 400, '#dfeaf5', 'rx="6"')}${R(8, 168, 204, 384, 'rgba(160,215,245,.45)', 'rx="4"')}${range(4, j => R(8, 250 + j * 96, 204, 6, '#c5d3e2') + range(7, k => R(16 + k * 28, 196 + j * 96, 20, 54, ['#ff5c7f', '#27a567', '#ffd400', '#5c8bff', '#ff9b6b', '#8a4fd0', '#ffffff'][(i + j * 2 + k * 3) % 7], 'rx="5"')))}${R(100, 168, 6, 384, '#eef5fb')}</g>`)
      + R(0, 600, 1600, 300, '#e6ecf2') + range(11, i => R(i * 160, 600, 2, 300, '#d5dde6')) + range(3, i => R(0, 680 + i * 80, 1600, 2, '#d5dde6'))
      + R(0, 420, 360, 480, '#ffffff', 'rx="8"') + R(0, 400, 380, 30, '#27a567', 'rx="6"') + R(60, 300, 150, 104, '#2b303b', 'rx="8"') + R(72, 312, 126, 60, '#9fe0ff') + R(250, 340, 90, 64, '#ffd400', 'rx="6"') + range(4, i => C(40 + i * 26, 392, 9, ['#ff5c7f', '#ffd400', '#5c8bff', '#27a567'][i]))
      + range(2, i => `<g transform="translate(${500 + i * 560},0)">${R(0, 640, 460, 260, '#ffffff', 'rx="6"')}${range(3, j => R(0, 700 + j * 70, 460, 8, '#d5dde6') + range(12, k => R(10 + k * 37, 652 + j * 70, 28, 48, ['#ff9b6b', '#ffe27a', '#ff5c7f', '#9fe0ff', '#b6f0a6', '#d6b8ff'][(i * 2 + j + k) % 6], 'rx="4"')))}</g>`),

    river: t => sky(0, 0, 1600, 560, t, 97, .93) + R(0, 520, 1600, 180, t.star ? '#0f2450' : t.lit ? '#7a6aa0' : '#7fc0ee') + range(26, i => { const r = rng(i + 5)(); return R(r * 1600, 532 + (i % 9) * 18, 40 + r * 120, 3, t.lit ? '#ffd98a' : '#ffffff', `opacity="${.25 + r * .5}" class="tw" style="animation-delay:${(r * 4).toFixed(1)}s"`); })
      + P('M-40 470Q180 330 400 470Q620 330 840 470Q1060 330 1280 470Q1500 330 1720 470', 'none', `stroke="${t.lit ? '#3a4f8f' : '#8fa3bf'}" stroke-width="14"`) + R(0, 466, 1600, 16, t.lit ? '#2b3c72' : '#7f93b0') + range(4, i => R(392 + i * 440 - 440, 470, 18, 70, t.lit ? '#2b3c72' : '#7f93b0'))
      + (t.lit ? range(32, i => C(20 + i * 50, 462, 4, '#ffe9a8') + glow(20 + i * 50, 462, 22, '#ffe9a8', .7 * t.lit)) : '')
      + R(0, 690, 1600, 210, t.star ? '#16361f' : '#4f9a5a') + E(800, 700, 1100, 46, t.star ? '#1c4427' : '#5fb06a') + P('M0 820Q800 760 1600 830V900H0z', t.star ? '#3d3a4a' : '#cfc8be')
      + R(1090, 700, 320, 18, '#8a6a44', 'rx="6"') + R(1090, 650, 320, 14, '#8a6a44', 'rx="6"') + R(1110, 650, 12, 110, '#5b452c') + R(1378, 650, 12, 110, '#5b452c')
      + R(300, 430, 10, 330, '#3a4050') + P('M300 430q0-30 50-30v14q-36 0-36 16z', '#3a4050') + glow(350, 414, 190, '#ffe9b0', .25 + t.lit * .55) + C(350, 414, 12, '#fff3c4')
      + range(5, i => E(120 + i * 30, 705 - (i % 2) * 10, 60, 50, t.star ? '#12301b' : '#3f8f5a', 'class="sway"')),

    pub: t => R(0, 0, 1600, 900, '#5a3a22') + range(12, i => R(i * 140, 0, 4, 560, '#4a2f1a')) + R(0, 0, 1600, 900, 'url(#g' + uid + 'sheen)')
      + range(7, i => R(120 + i * 190, 120, 130, 190, '#fff3d6', `rx="2" transform="rotate(${-3 + (i * 5) % 7} ${185 + i * 190} 215)"`) + T(140 + i * 190, 180, ['삼겹살', '목살', '항정살', '된장찌개', '냉면', '소주', '볶음밥'][i], 26, '#8a2a1a', `transform="rotate(${-3 + (i * 5) % 7} ${185 + i * 190} 215)"`) + T(140 + i * 190, 240, ['15.0', '15.0', '17.0', '7.0', '8.0', '5.0', '3.0'][i], 30, '#3e2a1a', `transform="rotate(${-3 + (i * 5) % 7} ${185 + i * 190} 215)"`))
      + R(0, 380, 1600, 30, '#3e2a1a') + range(14, i => R(40 + i * 110, 320, 26, 62, '#3f9a5a', 'rx="8"') + R(46 + i * 110, 304, 14, 20, '#3f9a5a', 'rx="4"') + R(44 + i * 110, 344, 18, 20, '#fff3d6'))
      + R(0, 560, 1600, 340, '#3a2416') + range(3, i => `<g transform="translate(${130 + i * 520},0)">${R(140, 0, 34, 430, '#9aa3ad')}${P('M90 430h134l40 60h-214z', '#b7bfc8')}${E(157, 640, 230, 54, '#c9ccd2')}${E(157, 634, 230, 50, '#e3e6ea')}${E(157, 630, 96, 24, '#2b2b2b')}${E(157, 628, 80, 18, '#ff8a3a', 'class="ember"')}${range(4, k => E(110 + k * 32, 626, 14, 7, '#c9614a'))}${glow(157, 610, 200, '#ff9b4a', .45)}${R(147, 680, 20, 220, '#8a929c')}${range(4, k => C(20 + k * 92, 600 + (k % 2) * 60, 16, '#eef3f8') + R(330 - k * 70, 640 + (k % 2) * 20, 16, 34, '#3f9a5a', 'rx="5"'))}<g class="steam">${P('M157 590q-20-30 0-60t0-60', 'none', 'stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"')}</g></g>`)
      + range(5, i => C(160 + i * 320, 70, 34, '#ffb46b') + R(150 + i * 320, 0, 20, 40, '#3e2a1a') + glow(160 + i * 320, 74, 220, '#ffb46b', .55)),

    street: t => sky(0, 0, 1600, 640, t, 113, .98) + range(7, i => { const x = [-40, 170, 420, 1010, 1220, 1420, 660][i], w = [220, 260, 230, 220, 210, 240, 300][i], h = [470, 380, 520, 440, 520, 400, 260][i]; return R(x, 640 - h, w, h, ['#c9b8a6', '#d9c8b4', '#b9a896', '#cdbcaa', '#bfae9c', '#d5c4b0', '#e2d2be'][i]) + range(Math.floor(h / 70), j => range(Math.floor(w / 60), k => R(x + 18 + k * 60, 640 - h + 24 + j * 70, 34, 44, t.lit && ((i + j * 3 + k) % 3) ? '#ffd98a' : '#8fb4d6', 'rx="3"'))) + (i < 6 ? R(x, 560, w, 80, ['#ff9b6b', '#6fa8f5', '#27a567', '#ff7b96', '#ffd27a', '#8a4fd0'][i], 'opacity=".9"') + R(x + 20, 580, w - 40, 60, t.lit ? '#fff3c4' : '#eaf3fb') : ''); })
      + R(0, 640, 1600, 60, '#d6d0c6') + R(0, 700, 1600, 200, '#5a5f6b') + range(9, i => R(60 + i * 190, 790, 110, 12, '#f4f1ea')) + range(7, i => R(640 + i * 50, 705, 30, 195, '#f4f1ea', 'opacity=".85"'))
      + range(5, i => { const x = 120 + i * 350; return R(x - 9, 440, 18, 220, '#6b4a34') + P(`M${x} 520l-40-60M${x} 500l46-70`, 'none', 'stroke="#6b4a34" stroke-width="10" stroke-linecap="round"') + `<g class="sway" style="transform-origin:${x}px 640px">${range(9, k => C(x + [-70, -30, 20, 66, -50, 0, 48, -16, 28][k], 400 + [20, -30, -40, 10, 60, 30, 56, -66, -70][k], 62, ['#ffc9d6', '#ffb3c6', '#ffd9e2'][k % 3], 'opacity=".95"'))}</g>`; })
      + range(3, i => R(300 + i * 520, 380, 10, 280, '#3a4050') + P(`M${305 + i * 520} 380q0-30 60-30v12q-48 0-48 18z`, '#3a4050') + C(365 + i * 520, 362, 11, '#fff3c4') + glow(365 + i * 520, 362, 170, '#ffe9b0', .15 + t.lit * .6)),

    elevator: t => R(0, 0, 1600, 900, '#9aa3ad') + R(0, 0, 1600, 900, 'url(#g' + uid + 'steel)') + R(0, 0, 1600, 70, '#e9eef5') + R(400, 16, 800, 34, '#fffdf2', 'rx="17"') + glow(800, 34, 500, '#fff7d6', .5)
      + R(470, 110, 660, 700, '#b7bfc8') + R(480, 120, 318, 690, 'url(#g' + uid + 'steel)') + R(802, 120, 318, 690, 'url(#g' + uid + 'steel)') + R(796, 120, 8, 690, '#5b6270')
      + R(700, 60, 200, 54, '#10151f', 'rx="8"') + T(748, 102, '▲ 5F', 34, '#ff7b5c')
      + R(1200, 300, 120, 330, '#c9ccd2', 'rx="10"') + range(10, i => C(1232 + (i % 2) * 56, 340 + Math.floor(i / 2) * 54, 17, '#eef1f5', `stroke="${i === 4 ? '#ffb46b' : '#8a929c'}" stroke-width="4"`)) + R(1226, 596, 68, 22, '#ff5c7f', 'rx="6"')
      + R(60, 520, 320, 16, '#e3e6ea', 'rx="8"') + R(1220, 700, 320, 16, '#e3e6ea', 'rx="8"') + R(0, 810, 1600, 90, '#4a505c') + R(0, 810, 1600, 6, '#2b303b'),

    bar: t => R(0, 0, 1600, 900, '#2a0f1c') + R(0, 0, 1600, 900, 'url(#g' + uid + 'sheen)') + P('M560 0h300l260 760h-820z', '#ffd98a', 'opacity=".13"') + P('M640 0h140l170 760h-480z', '#fff3c4', 'opacity=".12"')
      + R(1090, 120, 470, 360, '#1a0a12', 'rx="8"') + range(3, j => R(1100, 220 + j * 110, 450, 8, '#7a4b3a') + range(10, k => R(1112 + k * 44, 150 + j * 110, 22, 70, ['#ffb46b', '#7ad0a0', '#ff7b96', '#9fd6ff', '#ffe27a'][(j * 2 + k) % 5], 'rx="6" opacity=".85"') + R(1118 + k * 44, 134 + j * 110, 10, 20, '#e9eef5', 'opacity=".7"'))) + glow(1320, 300, 380, '#ffb46b', .35)
      + R(0, 640, 1600, 260, '#1a0a12') + E(700, 680, 520, 60, '#3a1626')
      + P('M400 600q-10-150 160-160h280q140 6 150 90q4 70-110 76h-120q-40 0-60 30q-20 34-80 30h-170z', '#0c0c10') + P('M440 462l420-120 30 10-430 124z', '#17171d') + R(420, 600, 16, 150, '#0c0c10') + R(900, 560, 16, 190, '#0c0c10') + R(660, 640, 14, 110, '#0c0c10') + R(380, 560, 250, 24, '#15151b', 'rx="4"') + range(20, i => R(388 + i * 12, 564, 9, 16, '#f4f1ea'))
      + R(250, 660, 110, 16, '#3e2a1a', 'rx="6"') + R(298, 676, 14, 90, '#0c0c10')
      + range(3, i => E(140 + i * 620 + (i === 1 ? 500 : 0), 800, 130, 26, '#4a2130') + C(140 + i * 620 + (i === 1 ? 500 : 0), 776, 9, '#ffd98a', 'class="ember"') + glow(140 + i * 620 + (i === 1 ? 500 : 0), 776, 90, '#ffb46b', .6))
      + T(120, 150, '♪ Blue Ledger', 44, '#ff7b96', 'opacity=".9" font-style="italic"') + glow(260, 136, 260, '#ff5c7f', .3),

    hall: t => R(0, 0, 1600, 900, '#1f2f5f') + R(0, 0, 1600, 900, 'url(#g' + uid + 'sheen)') + range(5, i => P(`M${120 + i * 340} 0l-120 620h240z`, ['#ffe27a', '#ff9fb2', '#9fe0ff', '#ffe27a', '#ff9fb2'][i], 'opacity=".12"'))
      + R(300, 110, 1000, 150, '#ffffff', 'rx="12"') + R(300, 110, 1000, 150, 'none', 'rx="12" stroke="#ffd27a" stroke-width="8"') + T(360, 180, '지력상사 창립 20주년 기념 파티', 54, '#1f3a6d') + T(520, 232, '함께 걸어온 스무 해, 함께 갈 내일', 28, '#ff5c7f', 'font-weight="600"')
      + P('M0 40Q400 150 800 40T1600 40', 'none', 'stroke="#fff" stroke-width="3" opacity=".7"') + range(21, i => { const x = 30 + i * 77, y = 40 + 55 * Math.sin(Math.PI * (x % 800) / 800); return P(`M${x - 18} ${y}h36l-18 40z`, ['#ff7b96', '#ffe27a', '#8ec5ff', '#b6f0a6'][i % 4]); })
      + R(200, 470, 1200, 120, '#2b3f7a', 'rx="6"') + R(180, 456, 1240, 22, '#ffd27a', 'rx="6"') + R(0, 590, 1600, 310, '#6b2a3a') + R(0, 590, 1600, 310, 'url(#g' + uid + 'floor)', 'opacity=".25"')
      + range(4, i => E(200 + i * 400, 760, 170, 40, '#ffffff') + P(`M${30 + i * 400} 760q170 60 340 0v140h-340z`, '#f4f1ea') + C(200 + i * 400, 730, 20, '#ff9fb2') + R(196 + i * 400, 700, 8, 40, '#3f8f5a') + range(3, k => R(120 + i * 400 + k * 60, 716, 14, 36, '#fff3c4', 'rx="4" opacity=".8"')))
      + range(8, i => `<g class="float" style="animation-delay:${i * .4}s">${E(90 + i * 205, 330 + (i % 3) * 40, 34, 42, ['#ff7b96', '#ffe27a', '#8ec5ff', '#b6f0a6'][i % 4])}${P(`M${90 + i * 205} ${372 + (i % 3) * 40}q10 60 0 120`, 'none', 'stroke="#fff" stroke-width="2" opacity=".6"')}</g>`),

    // 지부장실 — 통창·책장·큰 원목 책상. 밤에는 스탠드 불빛만 남는다.
    chief: t => {
      const fr = tc(t, '#e4e9ef', '#eadfce', '#2a3352'), r = rng(77), bc = ['#1f3a6d', '#8a2a3a', '#2f6a4f', '#c9a36a', '#3c3c46', '#6a4a8a', '#b85c3a', '#e9e1d1'];
      const seat = (a, b, c) => R(722, 330, 156, 290, a, 'rx="44"') + R(742, 352, 116, 112, b, 'rx="30"') + R(700, 500, 30, 110, c, 'rx="12"') + R(870, 500, 30, 110, c, 'rx="12"'), ink = '#060a24', sheet = 'M790 588l22-24h150l-22 24z';
      const books = (j, lim) => { let x = 1086, o = ''; for (; ;) { const w = 16 + r() * 20, h = 56 + r() * 40, y = 226 + j * 122 - h; if (x + w > lim) break; o += R(x, y, w, h, bc[Math.floor(r() * bc.length)], 'rx="2"') + R(x + 3, y + 12, w - 6, 4, '#f6c56b', 'opacity=".7"'); x += w + 2 + (r() < .18 ? 16 : 0); } return o; };
      return R(0, 0, 1600, 900, '#efe7da') + R(0, 0, 1600, 70, '#f8f3ea') + R(0, 66, 1600, 8, '#d9ccb6') + R(0, 596, 1600, 16, '#c9a36a')
        + range(4, i => E(250 + i * 370, 70, 54, 9, t.star ? '#b9b3a6' : '#fffbe8') + (t.star ? '' : glow(250 + i * 370, 80, 150, '#fff3c4', .25 + t.lit * .3)))
        + `<g transform="translate(920 0) scale(-1 1)">${sky(50, 84, 820, 520, t, 131, .78)}</g>` + range(5, i => R(45 + i * 205, 84, 10, 520, fr)) + R(40, 74, 840, 14, fr) + R(40, 598, 840, 16, fr) + R(50, 84, 820, 520, 'rgba(255,255,255,.06)')
        + C(966, 170, 46, '#fffdf5', 'stroke="#1f3a6d" stroke-width="8"') + P('M966 170V140M966 170l22 12', 'none', 'stroke="#1f3a6d" stroke-width="5" stroke-linecap="round"') + C(966, 170, 4, '#ff6f91')
        + R(914, 250, 104, 134, '#c9a36a', 'rx="4"') + R(922, 258, 88, 118, '#fffdf5') + T(966, 292, '표창장', 20, '#1f3a6d', 'text-anchor="middle"') + range(3, i => R(936, 306 + i * 12, 60, 4, '#c5ccd6')) + C(966, 356, 10, '#f6c56b')
        + R(1060, 100, 500, 520, '#7a5233', 'rx="8"') + R(1074, 114, 472, 492, '#4f3523', 'rx="4"') + range(4, j => R(1074, 226 + j * 122, 472, 12, '#7a5233') + books(j, [1400, 1536, 1380, 1536][j]))
        + P('M1440 150h60v20q0 30-30 34q-30-4-30-34z', '#f6c56b') + P('M1440 158q-18 0-15 16t18 13M1500 158q18 0 15 16t-18 13', 'none', 'stroke="#f6c56b" stroke-width="5"') + R(1464, 202, 12, 16, '#d9a84a') + R(1446, 216, 48, 10, '#8a5a30', 'rx="3"')
        + R(1400, 398, 58, 72, '#f6c56b', 'rx="3"') + R(1406, 404, 46, 60, '#dfeeff') + C(1429, 426, 10, '#ffd9c0') + P('M1411 464q18-30 36 0z', '#1f3a6d') + C(1500, 424, 30, '#6fa8f5') + E(1492, 416, 12, 9, '#7fc98a') + E(1510, 434, 9, 7, '#7fc98a') + R(1496, 452, 8, 14, '#8a5a30') + E(1500, 467, 24, 5, '#8a5a30')
        + plant(966, 612, 1.1) + seat('#2b3550', '#36425f', '#232c44') + plant(60, 640, 1.3)
        + R(90, 588, 1420, 30, '#b9824a', 'rx="8"') + R(90, 588, 1420, 7, '#d39d62', 'rx="4"') + R(120, 618, 1360, 282, '#8f5f34') + R(120, 618, 1360, 282, 'url(#g' + uid + 'sheen)') + range(3, i => R(160 + i * 440, 650, 400, 220, '#84562e', 'rx="8" stroke="#a06c3c" stroke-width="3"'))
        + P('M1080 588l16-58h280l16 58z', '#1f3a6d', 'stroke="#f6c56b" stroke-width="4" stroke-linejoin="round"') + T(1236, 572, '지부장 지피티', 32, '#f6c56b', 'text-anchor="middle"')
        + R(1402, 516, 6, 72, '#39414f') + R(1488, 516, 6, 72, '#39414f') + R(1398, 512, 100, 8, '#39414f', 'rx="3"') + R(1398, 566, 100, 22, '#39414f', 'rx="4"') + R(1406, 556, 84, 10, '#ffffff') + R(1408, 502, 80, 10, '#ffffff', 'transform="rotate(-2 1448 507)"')
        + R(1022, 554, 32, 34, '#39414f', 'rx="5"') + P('M1030 554l-6-30M1038 554v-34M1046 554l7-28', 'none', 'stroke="#ff6f91" stroke-width="5" stroke-linecap="round"')
        + P(sheet, '#ffffff') + range(2, i => R(826 + i * 6, 570 + i * 7, 60, 3, '#aab5c4')) + E(918, 576, 13, 6, 'none', 'stroke="#d8343f" stroke-width="3"')
        + (t.star ? P('M0 0H1600V900H0zM58 92h804v496h-804z', ink, 'fill-rule="evenodd" opacity=".56"') + `<clipPath id="g${uid}cw"><rect x="58" y="92" width="804" height="496"/></clipPath><g clip-path="url(#g${uid}cw)"><g opacity=".56">${seat(ink, ink, ink)}${plant(60, 640, 1.3, ink)}${P(sheet, ink)}</g></g>` : '')
        + (t.star ? P('M368 500H482L770 588H170z', '#ffe9b0', 'opacity=".16"') : '') + (t.lit ? pool(500, 598, 360, 40, '#ffd98a', t.star ? .6 : .25) : '')
        + range(10, i => R(496 + ((i * 7) % 5) * 3, 579 - i * 8, 176, 8, ['#ffffff', '#f4efe4', '#ffffff', '#f6c56b', '#ffffff', '#f1ede4', '#8ec5ff', '#ffffff'][i % 8], 'rx="1"')) + R(648, 520, 22, 8, '#ff6f91') + R(654, 552, 22, 8, '#b6f0a6')
        + R(688, 538, 20, 38, '#8a5a30', 'rx="8"') + R(684, 572, 28, 8, '#f6c56b', 'rx="2"') + R(686, 580, 24, 8, '#d8343f', 'rx="2"') + R(720, 572, 62, 16, '#2b303b', 'rx="4"') + R(726, 569, 50, 6, '#d8343f', 'rx="2"')
        + E(425, 586, 46, 9, '#c9a03f') + R(421, 498, 8, 88, '#d9b04f') + P('M365 500q60-56 120 0z', '#2f7a5a') + E(425, 500, 60, 7, t.lit ? '#fff3c4' : '#e9e4d0') + (t.lit ? glow(425, 520, 300, '#ffd98a', t.star ? .85 : .45) : '')
        + shafts(t, .06);
    },

    // 비상계단 — 콘크리트 계단, 비상구 표시등, 5F. 조용히 숨는 곳.
    stairs: t => {
      const sx = 980, sy = 660, sw = 78, sh = 36, n = 8;
      let steps = `M${sx} 900V${sy}`; for (let i = 1; i <= n; i++) steps += `V${sy - sh * i}H${sx + sw * i}`;
      return R(0, 0, 1600, 900, '#cdd1d6') + R(0, 0, 1600, 60, '#b7bcc4')
        + range(3, i => R(0, 190 + i * 130, 1600, 3, '#bfc4cb')) + range(22, i => C(60 + (i % 11) * 148, 125 + Math.floor(i / 11) * 260, 4, '#b9bec6'))
        + R(0, 452, 1600, 208, '#b3bfcc') + R(0, 446, 1600, 8, '#1f3a6d')
        + R(0, 82, 1600, 14, '#c8453f') + range(5, i => R(150 + i * 330, 78, 16, 22, '#a8342f', 'rx="3"'))
        + R(640, 52, 120, 16, t.lit ? '#fff7d6' : '#f4f1ea', 'rx="8"')
        + win(1190, 110, 260, 200, t, 137, 2) + R(1176, 314, 288, 14, '#aab0b9')
        + (t.star ? '' : P('M1190 316H1450L1120 900H620z', t.lit ? '#ffc98a' : '#ffffff', 'opacity=".13"'))
        + T(436, 330, '5F', 150, '#1f3a6d', 'opacity=".9"') + R(436, 348, 196, 10, '#ff6f91', 'rx="5"') + T(438, 392, '▲ 6F · 옥상', 24, '#5b6573') + T(438, 426, '▼ 4F', 24, '#5b6573')
        + R(84, 236, 300, 430, '#5b6573', 'rx="4"') + R(96, 248, 276, 418, '#7f93ad') + R(186, 290, 96, 130, tc(t, '#cfe2f2', '#ffe2b0', '#ffe9a8'), 'rx="4"') + P('M186 330h96M186 375h96M218 290v130M250 290v130', 'none', 'stroke="#5b6573" stroke-width="1.5" opacity=".5"')
        + R(170, 446, 128, 36, '#ffffff', 'rx="4"') + T(234, 472, '사무실', 22, '#1f3a6d', 'text-anchor="middle"') + R(300, 510, 54, 12, '#d5dae0', 'rx="6"')
        + R(392, 498, 46, 30, '#d8343f', 'rx="4"') + T(415, 518, '소화기', 13, '#ffffff', 'text-anchor="middle"') + R(398, 582, 30, 78, '#d8343f', 'rx="12"') + R(407, 568, 12, 16, '#2b303b', 'rx="2"') + P('M419 574q16 2 14 26', 'none', 'stroke="#2b303b" stroke-width="5" stroke-linecap="round"') + R(402, 606, 22, 16, '#ffffff', 'opacity=".85"')
        + R(0, 660, 1600, 240, '#959ca8') + R(0, 660, 1600, 6, '#7d8592')
        + R(456, 660, 200, 240, '#5d6470') + range(5, i => R(456, 690 + i * 44, 200, 6, '#737a86')) + R(450, 556, 212, 10, '#2f3a4f', 'rx="5"') + range(5, i => R(458 + i * 49, 564, 6, 98, '#4a5568'))
        + P(steps + 'V900z', '#a9afb8') + P(`M${sx} ${sy + 40}L${sx + sw * n} ${sy + 40 - sh * n}V900H${sx}z`, '#8b929d')
        + range(n, i => R(sx + sw * i, sy - sh * (i + 1), sw, 6, '#c9ced5') + R(sx + sw * i, sy - sh * (i + 1), 14, 6, '#f6c56b') + R(sx + sw * i + 36, 530 - sh * i, 6, 94, '#4a5568'))
        + P(`M${sx} 548L${sx + sw * n} ${548 - sh * n}`, 'none', 'stroke="#2f3a4f" stroke-width="12" stroke-linecap="round"') + R(sx - 8, 540, 14, 122, '#2f3a4f', 'rx="4"')
        + R(1100, 566, 14, 22, '#ff6f91', 'rx="3"') + R(1100, 566, 14, 4, '#d5dae0', 'rx="2"') + R(1148, 539, 58, 13, '#f6c56b', 'rx="6"')
        + (t.star ? R(0, 0, 1600, 900, 'rgba(6,10,34,.5)') + P('M1190 316H1450L1120 900H620z', '#9fb8ff', 'opacity=".07"') : '')
        + R(144, 150, 180, 64, '#1d9a55', 'rx="8"') + R(150, 156, 168, 52, 'none', 'rx="5" stroke="#ffffff" stroke-width="2" opacity=".7"') + C(176, 170, 6, '#ffffff') + P('M168 182l10-3 8 8h9M178 180l-3 13 8 7-2 9M175 193l-9 6', 'none', 'stroke="#ffffff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"') + T(250, 193, '비상구', 30, '#ffffff', 'text-anchor="middle"')
        + glow(234, 182, 300, '#3dff8f', .18 + t.lit * .42) + pool(234, 700, 280, 46, '#3dff8f', .08 + t.lit * .3)
        + glow(700, 70, 300, '#fff3c4', .15 + t.lit * .3) + (t.star ? glow(234, 355, 150, '#ffe9a8', .45) : '');
    },

    // 복사실 — 복합기(용지 걸림 경고등), A4 상자, 서류 선반, 게시판.
    copy: t => {
      const cols = ['#1f3a6d', '#ff6f91', '#f6c56b', '#8ec5ff', '#3c3c46', '#b6f0a6', '#ffffff', '#d6b8ff'], tilt = 'transform="rotate(-4 831 194)"';
      return R(0, 0, 1600, 900, '#e9eef3') + R(0, 0, 1600, 80, '#f6f8fb') + R(0, 78, 1600, 6, '#d5dde6')
        + range(3, i => { const on = !t.star || i === 1; return R(200 + i * 480, 34, 240, 16, on ? (t.lit ? '#fff7d6' : '#ffffff') : '#c5ccd6', 'rx="8"') + (on ? glow(320 + i * 480, 44, 190, '#fff3c4', .25 + t.lit * .3) : ''); })
        + win(80, 112, 360, 196, t, 139, 3) + range(6, i => R(80, 122 + i * 30, 360, 5, '#f3f5f8', 'opacity=".85"'))
        + R(548, 112, 484, 296, '#b98f55', 'rx="8"') + R(562, 126, 456, 268, '#dcb98a')
        + R(578, 146, 180, 228, '#ffffff', 'rx="2"') + T(668, 182, '복사실 이용 수칙', 20, '#1f3a6d', 'text-anchor="middle"') + range(5, i => C(596, 212 + i * 31, 5, '#ff6f91') + R(610, 208 + i * 31, 110 + (i * 37) % 30, 7, '#aab5c4', 'rx="3"')) + C(668, 152, 6, '#d8343f')
        + R(776, 146, 110, 96, '#fff27a', tilt) + T(831, 186, '이면지', 20, '#8a5a30', 'text-anchor="middle" ' + tilt) + T(831, 216, '재사용!', 20, '#8a5a30', 'text-anchor="middle" ' + tilt) + C(831, 152, 6, '#3b6fd0')
        + R(900, 140, 106, 132, '#ff8fa3', 'rx="2"') + T(953, 184, '토너 주문', 18, '#ffffff', 'text-anchor="middle"') + T(953, 216, '총무팀', 22, '#ffffff', 'text-anchor="middle"') + R(920, 232, 66, 5, '#ffffff', 'opacity=".7"') + R(920, 246, 46, 5, '#ffffff', 'opacity=".7"') + C(953, 146, 6, '#f6c56b')
        + R(776, 262, 110, 114, '#ffffff', 'rx="2"') + R(776, 262, 110, 24, '#1f3a6d') + range(15, i => R(786 + (i % 5) * 19, 296 + Math.floor(i / 5) * 24, 13, 13, i === 8 ? '#ff6f91' : '#e3e8ee', 'rx="3"')) + C(831, 266, 6, '#d8343f')
        + R(900, 288, 106, 88, '#bfe0ff', 'rx="2" transform="rotate(3 953 332)"') + T(953, 326, '분실물', 20, '#1f3a6d', 'text-anchor="middle" transform="rotate(3 953 332)"') + T(953, 354, '우산 1개', 16, '#1f3a6d', 'text-anchor="middle" transform="rotate(3 953 332)"') + C(953, 294, 6, '#27a567')
        + R(1120, 96, 460, 290, '#f7f3ea', 'rx="6"') + R(1132, 108, 436, 266, '#e3dccb') + range(3, j => R(1132, 184 + j * 94, 436, 10, '#c9a36a') + range(10, k => (j * 3 + k) % 7 === 5 ? '' : R(1142 + k * 42, 116 + j * 94, 34, 68, cols[(j * 3 + k) % 8], 'rx="3"') + R(1148 + k * 42, 126 + j * 94, 22, 26, '#ffffff', 'rx="2" opacity=".85"') + C(1159 + k * 42, 170 + j * 94, 5, 'rgba(0,0,0,.25)')))
        + R(0, 640, 1600, 260, '#b9c2cf') + R(0, 628, 1600, 14, '#aab5c4') + range(11, i => R(i * 160, 642, 2, 258, '#a9b3c2')) + range(3, i => R(0, 700 + i * 70, 1600, 2, '#a9b3c2'))
        + a4box(1096, 592) + a4box(1270, 592) + a4box(1444, 592) + a4box(1182, 484, -1) + a4box(1358, 484, 1.5)
        + R(1210, 452, 150, 32, '#ffffff', 'rx="3" stroke="#d5dde6" stroke-width="2"') + R(1262, 452, 34, 32, '#8ec5ff') + R(1224, 420, 150, 32, '#ffffff', 'rx="3" stroke="#d5dde6" stroke-width="2" transform="rotate(-3 1299 436)"') + R(1280, 420, 34, 32, '#ff8fa3', 'transform="rotate(-3 1299 436)"')
        + E(305, 728, 230, 14, 'rgba(0,0,0,.12)') + R(110, 524, 390, 200, '#e3e7ec', 'rx="6"') + range(3, i => R(124, 536 + i * 62, 362, 52, '#f4f6f8', 'rx="6"') + R(270, 556 + i * 62, 70, 9, '#aab5c4', 'rx="4"') + T(140, 569 + i * 62, ['A4', 'B4', 'A3'][i], 16, '#8a929c'))
        + R(104, 432, 402, 94, '#f4f6f8', 'rx="8"') + R(130, 452, 260, 46, '#2b303b', 'rx="8"') + P('M176 498v-28l28-12 22 14 30-16 26 12 36-8v38z', '#ffffff') + P('M204 458l8 40M256 456l-6 42M282 468l10 30', 'none', 'stroke="#c5ccd6" stroke-width="2"') + R(500, 474, 78, 10, '#c9d0d9', 'rx="4"') + P('M506 474l8-8h52l6 8z', '#ffffff') + R(410, 462, 76, 8, '#c5ccd6', 'rx="4"') + C(476, 500, 5, '#5cff9d')
        + R(96, 390, 418, 44, '#dfe4ea', 'rx="10"') + R(120, 356, 290, 38, '#c9d0d9', 'rx="8"') + P('M150 356l34-34h190l-24 34z', '#e3e8ee') + P('M178 350l26-24h150l-20 24z', '#ffffff')
        + R(424, 346, 96, 48, '#2b303b', 'rx="8"') + R(431, 353, 62, 34, '#ffb3a6', 'rx="3"') + T(462, 375, '용지 걸림', 13, '#7a1f1f', 'text-anchor="middle"')
        + R(542, 540, 80, 30, '#ffffff', 'transform="rotate(-6 582 555)"') + R(556, 536, 76, 30, '#f4efe4', 'transform="rotate(5 594 551)"') + R(528, 566, 116, 136, '#3b6fd0', 'rx="8"') + R(540, 578, 92, 40, '#ffffff', 'rx="4"') + T(586, 606, '이면지', 22, '#1f3a6d', 'text-anchor="middle"')
        + (t.star ? R(0, 0, 1600, 900, 'rgba(8,14,44,.3)') + P('M700 50h200l300 850h-800z', '#fff3c4', 'opacity=".07"') : '')
        + `<g class="blink">${C(506, 370, 7, '#ff4d4d')}${glow(506, 370, 44, '#ff4d4d', .8)}</g>`
        + shafts(t, .06);
    },

    // 회사 앞 버스 정류장 — 비 온 뒤처럼 젖은 도로와 보도에 불빛이 비친다.
    busstop: t => {
      const wet = tc(t, '#5d6370', '#55506a', '#232a45'), walk = tc(t, '#9aa0ab', '#8f8794', '#3a4060'), leaf = t.star ? ['#17402a', '#12301b', '#1e4a30'] : ['#4fa86a', '#3f8f5a', '#6cc47f'];
      const bx = [-40, 232, 470, 720, 1000, 1196, 1300, 1490], bw = [262, 228, 240, 270, 190, 100, 184, 150], bh = [300, 400, 250, 210, 300, 120, 350, 260];
      const bcol = t.star ? ['#3b4263', '#182654', '#353c5c', '#414869', '#383f60', '#3f4666', '#343b5a', '#3b4263'] : t.lit ? ['#c9a8a0', '#2a3a72', '#bd9c9a', '#d2b2a4', '#b99a98', '#c5a69c', '#af9290', '#c9a8a0'] : ['#d9c8b4', '#27447c', '#cdbcaa', '#e2d2be', '#c9b8a6', '#d5c4b0', '#bfae9c', '#d9c8b4'], shop = ['#ff9b6b', '', '#27a567', '#6fa8f5', '#ff7b96', '#ffd27a', '#8a4fd0', '#ff9b6b'];
      return sky(0, 0, 1600, 480, t, 149, .98)
        + range(8, i => { const x = bx[i], w = bw[i], h = bh[i], y = 470 - h, hq = i === 1, top = hq ? 78 : 22; return R(x, y, w, h, bcol[i]) + range(Math.floor((h - 60 - top) / 56), j => range(Math.floor((w - 20) / 50), k => R(x + 16 + k * 50, y + top + j * 56, 30, 36, t.lit && ((i * 2 + j * 3 + k) % 3) ? '#ffd98a' : hq ? '#9cc4f0' : '#8fb4d6', 'rx="3"'))) + (hq ? R(x + 44, 408, w - 88, 62, t.lit ? '#fff3c4' : '#cfe2f2') + R(x + 20, 400, w - 40, 10, '#16294f') : R(x, 414, w, 56, shop[i], 'opacity=".9"') + R(x + 14, 428, w - 28, 42, t.lit ? '#fff3c4' : '#eaf3fb')); })
        + logo(266, 88, .46, '#ffffff', false) + (t.lit ? glow(334, 104, 130, '#bfe0ff', .35 * t.lit) : '')
        + tree(690, 478, .46, leaf) + tree(970, 478, .5, leaf) + tree(1560, 478, .5, leaf)
        + R(0, 470, 1600, 22, tc(t, '#cfc9bf', '#b9a9a8', '#3a4060')) + R(0, 492, 1600, 130, wet) + range(9, i => R(40 + i * 190, 552, 110, 8, '#f4f1ea', 'opacity=".75"'))
        + range(8, i => range(Math.floor((bw[i] - 20) / 50), k => pool(bx[i] + 31 + k * 50, 548 + ((i + k * 2) % 3) * 8, 15, 56, t.lit ? ((i + k) % 3 ? '#ffd98a' : '#ff9fb2') : '#ffffff', t.lit ? .3 + ((i + k) % 3) * .15 : .22)))
        + R(0, 620, 1600, 12, tc(t, '#c5bfb4', '#a99a9c', '#4a5070')) + R(0, 632, 1600, 268, walk) + range(14, i => R(i * 120, 632, 2, 268, 'rgba(0,0,0,.08)')) + range(3, i => R(0, 700 + i * 70, 1600, 2, 'rgba(0,0,0,.08)')) + R(0, 644, 1600, 20, '#e9c04a', 'opacity=".8"')
        + E(300, 770, 190, 22, t.sky[1], 'opacity=".4"') + E(1330, 724, 150, 16, t.sky[1], 'opacity=".4"') + E(860, 840, 240, 26, t.sky[1], 'opacity=".35"')
        + range(3, i => R(150 + i * 390, 690, 14, 210, '#1b2233', 'opacity=".16"')) + R(1134, 690, 12, 210, '#1b2233', 'opacity=".16"')
        + (t.lit ? pool(742, 800, 190, 120, '#ff9fb2', .4 * t.lit) + pool(1360, 780, 70, 150, '#ffe9b0', .6 * t.lit) + pool(540, 716, 470, 44, '#fff3c4', .4 * t.lit) : '')
        + R(0, 492, 1600, 408, 'url(#g' + uid + 'sheen)', 'opacity=".55"')
        + R(164, 290, 376, 300, 'rgba(205,232,250,.2)') + R(554, 290, 376, 300, 'rgba(205,232,250,.2)') + range(3, i => R(150 + i * 390, 248, 14, 442, '#3a4050')) + R(150, 286, 794, 8, '#3a4050') + R(150, 590, 794, 8, '#3a4050')
        + R(104, 204, 912, 46, '#1f3a6d', 'rx="10"') + R(104, 204, 912, 9, '#ff6f91', 'rx="4"') + T(140, 241, '지력상사 앞', 26, '#ffffff') + R(120, 250, 880, 8, '#16294f') + R(170, 256, 740, 5, t.lit ? '#fff7d6' : '#e3e8ee', 'rx="2"') + (t.lit ? range(4, i => glow(250 + i * 200, 300, 200, '#fff3c4', .45 * t.lit)) : '')
        + R(184, 500, 330, 14, '#c79a62', 'rx="7"') + R(184, 526, 330, 10, '#b98f55', 'rx="5"') + R(204, 500, 12, 190, '#3a4050') + R(482, 500, 12, 190, '#3a4050') + R(178, 556, 342, 20, '#c79a62', 'rx="8"') + R(182, 572, 334, 6, '#a57a44', 'rx="3"')
        + R(580, 306, 324, 276, '#2b303b', 'rx="8"') + R(590, 316, 304, 256, '#ff6f91', 'rx="4"') + T(742, 414, '오늘도', 40, '#ffffff', 'text-anchor="middle"') + T(742, 466, '수고했어요', 40, '#ffffff', 'text-anchor="middle"') + P('M742 356c-10-16-34-8-26 12c5 12 26 24 26 24s21-12 26-24c8-20-16-28-26-12z', '#fff3c4') + T(742, 540, '지력상사 사내 캠페인', 16, '#ffe1ea', 'text-anchor="middle"') + (t.lit ? glow(742, 440, 300, '#ff9fb2', .45 * t.lit) : '')
        + R(1134, 270, 12, 420, '#3a4050') + C(1140, 236, 44, '#1f3a6d', 'stroke="#ffffff" stroke-width="6"') + R(1118, 214, 44, 32, '#ffffff', 'rx="7"') + R(1123, 220, 34, 12, '#1f3a6d', 'rx="2"') + C(1128, 248, 5, '#ffffff') + C(1152, 248, 5, '#ffffff')
        + R(1072, 296, 136, 200, '#ffffff', 'rx="10" stroke="#1f3a6d" stroke-width="5"') + T(1140, 326, '노선 안내', 20, '#1f3a6d', 'text-anchor="middle"') + R(1084, 336, 112, 3, '#1f3a6d')
        + range(4, i => R(1084, 348 + i * 36, 58, 26, ['#3b6fd0', '#27a567', '#8bbf3f', '#16294f'][i], 'rx="6"') + T(1113, 367 + i * 36, ['702', '5714', '마을3', 'N13'][i], 17, '#ffffff', 'text-anchor="middle"') + T(1150, 367 + i * 36, ['시청', '한강', '역앞', '심야'][i], 16, '#39414f'))
        + R(1072, 506, 136, 58, '#10151f', 'rx="6"') + T(1082, 529, '702 · 3분', 17, '#ffb46b') + T(1082, 553, '5714 곧 도착', 17, '#7dffb0')
        + R(1425, 130, 10, 560, '#3a4050') + P('M1430 132q0-32-70-32v12q58 0 58 20z', '#3a4050') + C(1360, 114, 12, '#fff3c4') + glow(1360, 114, 210, '#ffe9b0', .15 + t.lit * .6);
    },

    // 포장마차 — 주황 천막, 알전구, 김 나는 어묵 통. 뒤로 밤거리.
    pocha: t => {
      const far = tc(t, '#8d939e', '#6a6278', '#262c48'), gnd = tc(t, '#6b6660', '#5a5058', '#3a3440');
      const qy = (u, y0, sag) => y0 + sag * 4 * u * (1 - u);
      const stool = (x, y) => P(`M${x - 34} ${y}h68l14 130h-96z`, '#3b6fd0') + E(x, y, 36, 10, '#5c8bf0') + R(x - 9, y + 40, 18, 40, '#2f5bb0', 'rx="7"');
      return sky(300, 150, 1000, 430, t, 151, .8) + R(300, 512, 1000, 60, far)
        + R(600, 470, 190, 48, t.lit ? '#fff3c4' : '#eaf3fb') + R(606, 420, 178, 50, '#ff6f91', 'rx="8"') + T(695, 455, '24시 국밥', 26, '#ffffff', 'text-anchor="middle"') + (t.lit ? glow(695, 446, 130, '#ff6f91', .5 * t.lit) : '')
        + R(1146, 280, 8, 240, '#3a4050') + P('M1150 282q0-28-54-28v10q44 0 44 18z', '#3a4050') + C(1098, 262, 9, '#fff3c4') + glow(1098, 262, 130, '#ffe9b0', .15 + t.lit * .6)
        + R(0, 560, 1600, 340, gnd) + pool(800, 700, 820, 170, '#ffb46b', .15 + t.lit * .3)
        + P('M0 0L300 170V600L0 780z', '#e8671c') + P('M1600 0L1300 170V600L1600 780z', '#e06218') + range(2, i => P(`M${100 + i * 100} ${57 + i * 57}V${720 - i * 60}M${1500 - i * 100} ${57 + i * 57}V${720 - i * 60}`, 'none', 'stroke="#c85a1a" stroke-width="3"'))
        + P('M50 250L250 270V470L50 500z', 'rgba(255,236,200,.22)', 'stroke="#ffd9a8" stroke-width="4"') + P('M1550 250L1350 270V470L1550 500z', 'rgba(255,236,200,.14)', 'stroke="#ffd9a8" stroke-width="4"')
        + range(6, i => P(`M${300 + i * 1000 / 6} 170L${300 + (i + 1) * 1000 / 6} 170L${(i + 1) * 1600 / 6} 0L${i * 1600 / 6} 0z`, i % 2 ? '#ff9a4a' : '#f47b2a')) + range(7, i => P(`M${300 + i * 1000 / 6} 170L${i * 1600 / 6} 0`, 'none', 'stroke="#d9651a" stroke-width="3"'))
        + R(292, 162, 14, 450, '#9aa3ad') + R(1294, 162, 14, 450, '#9aa3ad') + R(292, 160, 1016, 10, '#9aa3ad') + range(10, i => P(`M${300 + i * 100} 168h100q-50 46-100 0z`, i % 2 ? '#ffb46b' : '#e8671c'))
        + P('M300 196Q800 276 1300 196', 'none', 'stroke="#3a3030" stroke-width="3"') + range(11, i => { const u = (i + .5) / 11, x = 300 + 1000 * u, y = qy(u, 196, 40) + 12; return R(x - 3, y - 14, 6, 8, '#3a3030') + C(x, y, 8, i % 3 ? '#fff3c4' : '#ffe27a') + glow(x, y, 46, '#ffd27a', .3 + t.lit * .4); })
        + range(4, i => R(1340 + i * 48, 250 + i * 5, 40, 172, '#fff7ea', 'rx="3"') + R(1340 + i * 48, 250 + i * 5, 40, 8, '#e0452f', 'rx="3"') + [...['떡볶이', '어묵탕', '순대', '우동'][i]].map((ch, j) => T(1360 + i * 48, 292 + i * 5 + j * 40, ch, 26, '#8a2a1a', 'text-anchor="middle"')).join(''))
        + range(8, i => { const x = 96 + i * 30, y = 338 + (i % 3) * 12; return R(x, y, 4, 96, '#d9b382') + P(`M${x + 2} ${y + 22}q-13 9 0 18t0 18t0 18`, 'none', 'stroke="#e9c48f" stroke-width="11" stroke-linecap="round"'); })
        + R(56, 442, 300, 10, '#8a929c', 'rx="5"') + R(70, 424, 270, 70, '#c5ccd6', 'rx="10"') + R(70, 424, 270, 10, '#e9edf1', 'rx="5"') + R(90, 446, 230, 6, '#aab2bd', 'rx="3"')
        + range(3, i => `<g class="steam" style="animation-delay:${i * .9}s">${P(`M${130 + i * 76} 336q-16-22 0-44t0-44`, 'none', `stroke="#fff" stroke-width="7" stroke-linecap="round" opacity="${.45 + t.lit * .2}"`)}</g>`)
        + R(366, 452, 26, 40, '#fff7ea', 'rx="3"') + R(366, 464, 26, 4, '#ff6f91') + R(366, 474, 26, 2, '#d9ccb6')
        + E(456, 484, 92, 14, '#2b2b2b') + E(456, 478, 82, 11, '#e0452f') + range(6, i => R(404 + i * 17, 471 + (i % 2) * 5, 15, 7, '#ffe1c0', 'rx="3"')) + P('M506 474l40-46', 'none', 'stroke="#8a929c" stroke-width="6" stroke-linecap="round"')
        + R(20, 490, 540, 22, '#d5dae0', 'rx="6"') + R(30, 512, 520, 388, '#c93a2a') + range(8, i => R(30 + i * 65, 512, 32, 388, '#f7eadc')) + R(30, 512, 520, 388, 'url(#g' + uid + 'sheen)') + R(30, 512, 520, 10, 'rgba(0,0,0,.14)')
        + R(1248, 588, 24, 312, '#b33a2a') + E(1260, 568, 172, 30, '#c93a2a') + E(1260, 560, 172, 30, '#f25c45')
        + R(1190, 488, 22, 62, '#3f9a5a', 'rx="7"') + R(1196, 466, 10, 26, '#3f9a5a', 'rx="4"') + R(1195, 462, 12, 7, '#d5dae0', 'rx="2"') + R(1190, 510, 22, 20, '#f4f1ea') + R(1228, 530, 16, 22, 'rgba(255,255,255,.6)', 'rx="3"') + R(1262, 536, 16, 22, 'rgba(255,255,255,.6)', 'rx="3"')
        + E(1330, 558, 56, 13, '#ffffff') + range(5, i => C(1302 + i * 14, 551 - (i % 2) * 4, 8, ['#e9c48f', '#e0452f'][i % 2])) + P('M1392 524h38l-5 38h-28z', '#fff7ea') + `<g class="steam">${P('M1411 516q-10-16 0-30t0-28', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"')}</g>`
        + stool(1040, 640) + stool(1476, 632)
        + P('M0 70Q800 210 1600 70', 'none', 'stroke="#3a3030" stroke-width="4"') + range(13, i => { const u = (i + .5) / 13, x = 1600 * u, y = qy(u, 70, 70) + 16; return R(x - 4, y - 19, 8, 10, '#3a3030') + C(x, y, 12, i % 3 ? '#fff3c4' : '#ffe27a') + glow(x, y, 74, '#ffd27a', .3 + t.lit * .4); })
        + (t.lit ? glow(800, 240, 640, '#ffb46b', .2 * t.lit) : '');
    },

    // 회사 앞 공원 — 분수, 산책로, 벤치. 멀리 지력상사 건물.
    park: t => {
      const g1 = tc(t, '#5fb06a', '#6f9a58', '#16361f'), g2 = tc(t, '#74c47c', '#86ab62', '#1c4427'), g3 = tc(t, '#3f8f5a', '#4f7f4a', '#12301b');
      const leaf = t.star ? ['#17402a', '#12301b', '#1e4a30'] : t.lit ? ['#6f9a58', '#5a8750', '#a9b062'] : ['#4fa86a', '#3f8f5a', '#6cc47f'];
      const path = tc(t, '#f1e6cf', '#eccfa6', '#4a4a62'), water = tc(t, '#8fd0f5', '#f2b3a0', '#1f3f7a'), stone = tc(t, '#dfe6ee', '#e6d6cc', '#5b6688');
      const post = (x, y0, y1) => R(x - 5, y0, 10, y1 - y0, '#3a4050') + R(x - 20, y0 - 46, 40, 48, t.lit ? '#fff3c4' : '#f4f1ea', 'rx="10"') + P(`M${x - 27} ${y0 - 44}h54l-11-15h-32z`, '#3a4050') + glow(x, y0 - 22, 200, '#ffe9b0', .1 + t.lit * .6);
      return `<g transform="translate(1600 0) scale(-1 1)">${sky(0, 0, 1600, 600, t, 157, .86)}</g>`
        + R(1254, 396, 124, 190, tc(t, '#bfd4ea', '#8a6a98', '#1b2c58')) + range(12, i => R(1266 + (i % 4) * 28, 412 + Math.floor(i / 4) * 40, 18, 24, t.lit && i % 3 ? '#ffd98a' : tc(t, '#8fb4d6', '#c9a0b0', '#24345f'), 'rx="2"'))
        + R(1090, 136, 164, 450, tc(t, '#3b63ad', '#4a4290', '#16224a')) + R(1090, 136, 164, 450, 'url(#g' + uid + 'sheen)') + range(13, j => range(5, k => R(1102 + k * 30, 160 + j * 30, 20, 18, t.lit && ((j * 5 + k * 3) % 4) ? '#ffd98a' : tc(t, '#bfe0ff', '#f6b9a8', '#24345f'), 'rx="2"')))
        + R(1082, 90, 180, 48, '#1f3a6d', 'rx="6"') + logo(1100, 99, .44, '#ffffff', false) + (t.lit ? glow(1172, 114, 150, '#bfe0ff', .35 * t.lit) : '')
        + (t.star ? '' : range(3, i => P(`M${640 + i * 70} ${150 + (i % 2) * 34}q11-11 22 0q11-11 22 0`, 'none', 'stroke="#5b6573" stroke-width="3" stroke-linecap="round" opacity=".7"')))
        + E(380, 640, 760, 112, g2) + E(1280, 652, 640, 104, g1) + range(11, i => E(40 + i * 156, 562 + (i % 3) * 8, 88, 40, g3))
        + tree(730, 592, .42, leaf) + tree(930, 598, .5, leaf)
        + R(0, 600, 1600, 300, g1) + E(800, 612, 1000, 40, g2)
        + P('M620 900Q740 740 600 664Q520 622 640 598L720 598Q640 626 760 670Q960 740 980 900z', path) + E(430, 606, 232, 34, path)
        + E(430, 598, 152, 26, tc(t, '#b9c2cf', '#c2aca6', '#3d4666')) + E(430, 591, 152, 26, stone) + E(430, 589, 132, 19, water) + E(400, 586, 40, 5, '#ffffff', 'opacity=".4"')
        + R(420, 520, 20, 70, stone) + E(430, 522, 58, 10, stone) + E(430, 519, 48, 6, water)
        + `<g class="tw">${P('M430 516q-10-78-60 6M430 516q10-78 60 6M430 516v-70', 'none', 'stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".85"')}${range(6, i => C(376 + i * 22, 470 + ((i * 5) % 3) * 16, 3, '#ffffff', 'opacity=".8"'))}</g>` + P('M376 526q-10 30-6 58M484 526q10 30 6 58', 'none', 'stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity=".55"')
        + (t.star ? glow(430, 560, 210, '#9fd6ff', .35) : '')
        + post(620, 440, 606) + post(1004, 350, 664)
        + range(18, i => C((i < 9 ? 30 : 1290) + (i % 9) * 34 + (i % 2) * 8, 628 + ((i * 7) % 4) * 9, 6, ['#ff9fb2', '#fff27a', '#ffffff', '#ff6f91'][i % 4]))
        + tree(110, 700, 1.25, leaf) + tree(1500, 690, 1.1, leaf)
        + R(1108, 540, 14, 150, '#5b452c') + R(1408, 540, 14, 150, '#5b452c') + R(1090, 544, 350, 16, '#8a6a44', 'rx="6"') + R(1090, 576, 350, 16, '#8a6a44', 'rx="6"') + R(1084, 610, 362, 22, '#9a7850', 'rx="7"') + R(1088, 628, 354, 6, '#6f5436', 'rx="3"');
    },
  };

  // 그림 배경: 그 시간대 그림이 없으면 가까운 시간대 그림에 색을 입혀 쓴다 ([파일 시간대, 덧입힐 색 종류])
  const NEAR = { day: [['day', ''], ['eve', ''], ['night', '']], eve: [['eve', ''], ['day', 'eve'], ['night', '']], night: [['night', ''], ['eve', 'night'], ['day', 'night']] };
  function pick(key, time) {
    const have = (typeof BG_IMG !== 'undefined' && BG_IMG[key]) || null;
    if (!have) return null;
    const hit = (NEAR[time] || NEAR.day).find(([t]) => have.includes(t));
    return hit ? { time: hit[0], tint: hit[1] } : null;
  }
  const img = (key, time = 'day', thumb) => { const p = pick(key, time); const src = p && `img/bg/${thumb ? 't_' : ''}${key}_${p.time}.webp`; return !p ? null : typeof art68 === 'function' ? art68(src) : src; };
  function render(key, time = 'day', thumb) {
    const p = pick(key, time);
    if (p) return `<div class="bgimg${p.tint ? ' t-' + p.tint : ''}" style="background-image:url(${img(key, time, thumb)})"></div>`;
    const t = TIMES[time] || TIMES.day;
    uid++; glowCols = [];
    const fn = S[key] || S.office, body = fn(t);
    const defs = `<defs>${glowCols.map((c, i) => `<radialGradient id="g${uid}glow${i}"><stop offset="0" stop-color="${c}" stop-opacity=".9"/><stop offset=".4" stop-color="${c}" stop-opacity=".3"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
      <linearGradient id="g${uid}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset=".6" stop-color="${t.sky[1]}"/><stop offset="1" stop-color="${t.sky[2]}"/></linearGradient>
      <linearGradient id="g${uid}floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd6e2"/><stop offset="1" stop-color="#eef2f8"/></linearGradient>
      <linearGradient id="g${uid}sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
      <linearGradient id="g${uid}steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f98a3"/><stop offset=".3" stop-color="#d5dae0"/><stop offset=".6" stop-color="#a7afb9"/><stop offset="1" stop-color="#c5cbd3"/></linearGradient>
      <radialGradient id="g${uid}vig"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>
    </defs>`;
    const indoor = !['rooftop', 'river', 'street', 'busstop', 'park'].includes(key);
    const amb = `<rect width="1600" height="900" fill="${indoor && time === 'night' ? 'rgba(8,16,54,.2)' : t.amb}"/><rect width="1600" height="900" fill="url(#g${uid}vig)"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${defs}${body}${amb}</svg>`;
  }
  return { render, img, get keys() { return [...new Set([...Object.keys(S), ...Object.keys(typeof BG_IMG !== 'undefined' ? BG_IMG : {})])]; } };
})();
