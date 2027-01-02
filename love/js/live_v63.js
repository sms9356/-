// v6.3 살아 있는 배경: 산책 장소 10곳의 배경 속 물건이 움직인다. 그림은 새로 만들지 않고,
//  pt = 같은 배경의 한 부분을 부드러운 테두리로 오려 살짝 흔든다(나무 · 깃발 · 보리), gl = 전구 빛, 나머지는 작은 조각.
//  위치는 배경 그림에서 잰 % 값(가운데 x, y · 너비 w · 높이 h). 배경 그림을 바꾸면 여기도 다시 재야 한다.
const LoveLive = (() => {
  const R = (a, b) => a + Math.random() * (b - a), f = n => +n.toFixed(2);
  const el = (c, x, y, w, h, st = '', inner = '') => `<i class="${c}" style="left:${f(x - w / 2)}%;top:${f(y - h / 2)}%;width:${w}%;height:${h}%;${st}">${inner}</i>`;
  // 배경 조각: 원래 자리와 정확히 겹치게 배경 크기·위치를 계산한다
  const pt = (x, y, w, h, mv, s, org = '50% 100%') => { const l = x - w / 2, t = y - h / 2;
    return el('pt ' + mv, x, y, w, h, `background-size:${f(1e4 / w)}% ${f(1e4 / h)}%;background-position:${f(l / (100 - w) * 100)}% ${f(t / (100 - h) * 100)}%;transform-origin:${org};animation-duration:${s}s;animation-delay:${f(-R(0, s))}s;`); };
  const gl = (x, y, r, c, s, k = 'gl') => el(k, x, y, r, f(r * 16 / 9), `--c:${c};animation-duration:${f(s * R(.8, 1.25))}s;animation-delay:${f(-R(0, s))}s;`);
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  // 납작하게 보이는 원판(레코드 · 물레): 바깥에서 눌러 놓고 안에서 돌린다
  const disc = (c, x, y, w, h, s) => el('ds ' + c, x, y, w, h, `--k:${f(h * 9 / (w * 16))};`, `<b><u style="animation-duration:${s}s"></u></b>`);
  const drum = (x, y, w, h, s, hue) => el('dr', x, y, w, h, `--hue:${hue}deg;`, `<u style="animation-duration:${s}s"></u>`);
  const bulbs = (l, r, c) => l.map(([x, y]) => gl(x, y, r, c, 3.4)).join('');
  const glints = (n, x0, x1, y0, y1, c) => many(n, () => el('gn', R(x0, x1), R(y0, y1), f(R(.5, 1.5)), .35, `--c:${c};animation-duration:${f(R(1.6, 3.6))}s;animation-delay:${f(-R(0, 4))}s;`));
  const birds = (y, s, d) => `<i class="bd" style="top:${y}%;animation-duration:${s}s;animation-delay:${d}s">${many(4, i => `<svg viewBox="0 0 24 10" style="left:${[0, 26, 50, 30][i]}px;top:${[0, 9, 2, 22][i]}px"><path d="M1 7Q6 0 12 6Q18 0 23 7" style="animation-delay:-${i * .17}s"/></svg>`)}</i>`;
  const fly = (x, y, c, s) => `<i class="bf" style="left:${x}%;top:${y}%;--c:${c};animation-duration:${s}s;animation-delay:${f(-R(0, s))}s"><b></b><b></b></i>`;
  const steam = (x, y, n = 3) => many(n, i => el('sm', x, y - 4, 1.8, 9, `animation-delay:${f(-i * 1.5)}s;`));
  const W = '#ffd890', B = '#ffb65c';
  const SET = {
    rose: () => pt(72, 32, 22, 34, 'sw', 7) + pt(86, 10, 26, 22, 'sw2', 5.5, '60% 0%') + pt(91, 74, 20, 24, 'sw', 4.6) + pt(6, 74, 18, 26, 'sw', 5.2) + pt(66, 45, 12, 34, 'sw2', 6.4, '50% 0%')
      + many(9, i => `<i class="pe" style="left:${f(R(2, 98))}%;--c:${['#e8506a', '#f7a3b4', '#fff0d8', '#d8263f'][i % 4]};animation-duration:${f(R(9, 15))}s;animation-delay:${f(-R(0, 15))}s"><b></b></i>`) + fly(68, 66, '#fff3c4', 13) + fly(26, 62, '#cfe4ff', 17),
    flea: () => pt(24, 21, 44, 17, 'fl', 3.4, '50% 0%') + pt(76, 24, 44, 20, 'fl', 4.1, '50% 0%') + pt(15, 55, 13, 21, 'sw2', 5, '50% 0%') + pt(88, 59, 13, 22, 'sw2', 5.8, '50% 0%') + pt(14, 76, 8, 14, 'sw', 4.4) + pt(66, 73, 9, 13, 'sw', 5)
      + glints(7, 57, 61, 52, 58, '#ffffff') + disc('vi', 97.3, 84.8, 5.2, 4.6, 2.4) + fly(40, 64, '#fff3c4', 15),
    record: () => bulbs([[12.5, 7], [21.5, 12], [27, 14.6], [31.7, 18], [50.6, 8], [62.4, 7]], 9, B) + gl(98, 45, 20, B, 5) + disc('vi', 77.1, 61, 6.9, 2.9, 1.8) + disc('vi', 85.4, 66.1, 8.8, 3.85, 1.8)
      + pt(58.5, 33, 9, 22, 'sw', 6) + pt(57.5, 14, 5, 10, 'sw2', 5, '50% 0%') + many(4, i => `<i class="nt" style="left:${76 + i * 3.4}%;animation-delay:${-i * 1.9}s">${'♪♫♩♪'[i]}</i>`),
    hanok: () => pt(79, 28, 30, 34, 'sw', 8) + pt(98, 20, 12, 40, 'sw2', 6, '100% 0%') + pt(39.2, 27, 6, 12, 'pd', 4.2, '50% 0%') + pt(52.6, 32.5, 4, 8, 'pd', 3.6, '50% 0%') + pt(11.5, 57, 8, 14, 'sw', 5)
      + gl(39.2, 27, 9, B, 4) + gl(52.6, 32.5, 6, B, 3.6) + gl(74.1, 58, 6, B, 3) + steam(9.1, 63, 3) + steam(13.6, 67, 2) + steam(17, 66, 2)
      + el('dp', 77.9, 66.7, .5, 3.4) + many(3, i => el('rp', 77.6, 68.4, 4.6, 1.5, `animation-delay:${-i * .8}s;`)),
    wash: () => drum(6.3, 60.9, 6.5, 13.9, 2.6, 0) + drum(24.9, 56.2, 3.7, 9.3, 2.1, 150) + drum(36.5, 40.9, 2.4, 7.2, 1.7, 40) + drum(36.5, 26, 2.4, 7.4, 2, 250) + [[6.5, 47.7], [25, 46.2]].map(([x, y]) => el('lc', x, y, 1.3, 1.6)).join('')
      + gl(90.4, 26, 12, '#ffd9a0', 5) + gl(21, 4, 40, '#fff6e4', 9, 'gl nn') + `<i class="cw"><u></u></i>`,
    ball: () => bulbs([[6, 20], [28, 29.5], [50.5, 33.5], [73.5, 31.5], [94.5, 25]], 17, '#dff0ff') + many(14, i => { const l = i % 2; return el('fs', l ? R(1, 34) : R(68, 99), R(36, 46), 1, 1.8, `animation-duration:${f(R(5, 11))}s;animation-delay:${f(-R(0, 11))}s;`); })
      + [[6, 20, 24], [94.5, 25, -24]].map(([x, y, a], i) => `<i class="bm" style="left:${x}%;top:${y}%;--a:${a}deg;animation-delay:${-i * 4}s"></i>`).join('') + many(5, () => `<i class="mt" style="left:${f(R(2, 12))}%;top:${f(R(16, 26))}%;animation-duration:${f(R(3, 6))}s;animation-delay:${f(-R(0, 6))}s"></i>`),
    barley: () => pt(22, 13, 44, 26, 'cd', 40, '50% 50%') + pt(70, 31, 26, 36, 'sw', 7) + pt(16, 74, 32, 34, 'gr', 3.6) + pt(38, 60, 26, 16, 'gr', 4.2) + pt(64, 74, 32, 36, 'gr', 3.9) + pt(88, 74, 26, 38, 'gr', 3.3) + `<i class="wv"></i><i class="wv" style="animation-delay:-4.5s"></i>`
      + gl(87.5, 46, 26, '#ffdf9a', 6) + birds(20, 34, -6),
    pottery: () => pt(73, 27, 7, 18, 'pd', 5, '50% 0%') + pt(94, 34, 13, 38, 'sw2', 6.5, '50% 100%') + pt(80, 28, 9, 20, 'sw2', 5.5, '50% 100%') + pt(45, 45, 5, 20, 'sw2', 6, '50% 0%') + pt(17, 56, 8, 14, 'sw', 5.4) + disc('wh', 17.8, 71, 8.3, 4.7, 1.5) + disc('wh', 25.7, 62.3, 6.3, 2.7, 2.2)
      + many(3, i => `<i class="ry" style="left:${58 + i * 11}%;animation-delay:${-i * 3}s"></i>`),
    ferry: () => bulbs([[.8, 11.5], [6, 9], [10.5, 6], [14, 2.6], [9.5, 14.5], [14, 19.5], [17.5, 23], [21, 26.8], [24, 29], [27.5, 31.4], [30, 33], [9, 29.5], [12.5, 33], [15.5, 35], [19, 37.5], [23, 38], [34.5, 33.5]], 4.4, W) + gl(23.2, 58, 6, B, 3) + gl(44, 61, 7, B, 3.4) + gl(74, 41, 22, '#ffe2a0', 6)
      + pt(74, 55, 50, 9, 'wt', 4.4, '50% 50%') + glints(22, 46, 99, 50.5, 57, '#fff0c0') + birds(17, 30, -14) + birds(27, 41, -30) + pt(14.5, 53, 5, 11, 'sw', 5),
    star: () => gl(15, 58, 13, B, 5) + gl(25, 65, 6, W, 3.4) + gl(87.4, 74, 7, W, 3.8) + gl(63, 20, 44, '#8fa8ff', 9) + pt(5, 40, 12, 30, 'sw', 7) + pt(84, 53, 12, 16, 'sw', 6.4) + glints(16, 58, 96, 50, 57, '#ffd28a')
      + many(3, i => `<i class="mt2" style="left:${[70, 45, 92][i]}%;top:${[4, 9, 14][i]}%;animation-duration:${[11, 17, 23][i]}s;animation-delay:${[-7.5, -4, -15][i]}s"></i>`),
  };
  return { keys: Object.keys(SET), html: key => (Object.hasOwn(SET, key) ? `<div class="lv lv-${key}" aria-hidden="true">${SET[key]()}</div>` : ''),
    // 배경 그림 칸(.bgimg) 안에 넣어 배경이 움직이면 같이 움직이고 빛 번짐도 똑같이 받는다
    wrap: (html, key) => { const m = /^<div class="bgimg([^"]*)" style="background-image:(url\([^)]*\))"><\/div>$/.exec(html); if (!m || !Object.hasOwn(SET, key)) return html;
      return `<div class="bgimg${m[1]} lvon lvb-${key}" style="background-image:${m[2]}">${LoveLive.html(key).replaceAll('class="pt ', `data-bi class="pt `).replace(/data-bi class="([^"]*)" style="/g, `class="$1" style="background-image:${m[2]};`)}</div>`; },
    camera: (name, on = true) => { const w = document.getElementById('world'); if (!w) return; w.classList.remove(name); if (on) { void w.offsetWidth; w.classList.add(name); } } };
})();
