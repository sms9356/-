/* 「복합기 폭주」 art (local): 복사실 — 연녹회색 벽과 판벽, 공지 게시판, 복사지 선반, 회색 비닐 타일 바닥, 큰 복합기(조작판·배출구·통풍구, 과열 연기).
   서류는 펄럭이는 A4, 반려 도장은 빨간 고무 도장, 결재함은 금속 트레이. 규칙·판정은 이전과 같다 */
let CATCH_KIT = null;
const catchKit = () => {
  if (CATCH_KIT) return CATCH_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const spr = (rows, pal) => { const [cv, q] = cvs(rows[0].length, rows.length); rows.forEach((rw, y) => { for (let x = 0; x < rw.length; x++) if (pal[rw[x]]) { q.fillStyle = pal[rw[x]]; q.fillRect(x, y, 1, 1); } }); return cv; };
  const [bg, q] = cvs(213, 137);
  q.fillStyle = '#d4d9d2'; q.fillRect(0, 0, 213, 126); q.fillStyle = '#c8cec6'; for (let x = 13; x < 213; x += 26) q.fillRect(x, 0, 1, 95);
  q.fillStyle = '#6a7a6c'; q.fillRect(0, 94, 213, 3); q.fillStyle = '#a9b4a8'; q.fillRect(0, 94, 213, 1); q.fillStyle = '#9aa59a'; q.fillRect(0, 97, 213, 29); q.fillStyle = '#8c978c'; for (let x = 0; x < 213; x += 12) q.fillRect(x, 97, 1, 29);
  /* notice board with pinned sheets */
  q.fillStyle = 'rgba(30,30,24,.2)'; q.fillRect(8, 36, 28, 26); q.fillStyle = '#5a4137'; q.fillRect(6, 34, 28, 26); q.fillStyle = '#b98a5e'; q.fillRect(7, 35, 26, 24);
  [[9, 37, 9, 11, '#FFFDF8'], [20, 38, 10, 8, '#f6e58d'], [12, 49, 10, 8, '#FFFDF8'], [24, 48, 7, 9, '#cfe3f3']].forEach(([x, y, w, hh, col]) => { q.fillStyle = col; q.fillRect(x, y, w, hh); q.fillStyle = 'rgba(36,28,26,.35)'; for (let l = y + 3; l < y + hh - 1; l += 2) q.fillRect(x + 1, l, w - 2, 1); q.fillStyle = '#B8402F'; q.fillRect(x + (w >> 1), y, 1, 1); });
  /* shelf with reams of copy paper */
  q.fillStyle = 'rgba(30,30,24,.2)'; q.fillRect(181, 32, 28, 60); q.fillStyle = '#5a4137'; q.fillRect(179, 30, 28, 60); q.fillStyle = '#3a2c28'; q.fillRect(181, 32, 24, 56);
  for (let s = 0; s < 3; s++) { const y = 46 + s * 18; q.fillStyle = '#8a6243'; q.fillRect(179, y, 28, 2); ['#FFFDF8', '#f6e58d', '#cfe3f3', '#FFFDF8'].forEach((col, i) => { if ((s + i) % 4 === 3) return; q.fillStyle = col; q.fillRect(181 + i * 6, y - 8 + (i & 1), 5, 8 - (i & 1)); q.fillStyle = 'rgba(0,0,0,.18)'; q.fillRect(185 + i * 6, y - 8 + (i & 1), 1, 8 - (i & 1)); q.fillStyle = '#3b5bbd'; q.fillRect(181 + i * 6, y - 5, 5, 1); }); }
  /* vinyl tile floor */
  for (let y = 126; y < 137; y++) { q.fillStyle = '#8a8f96'; q.fillRect(0, y, 213, 1); } q.fillStyle = '#7a7f86'; for (let x = 0; x < 213; x += 18) q.fillRect(x, 126, 1, 11); q.fillRect(0, 131, 213, 1); q.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 4; x < 213; x += 18) q.fillRect(x, 127, 8, 1);
  q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 126, 213, 1);
  /* the copier: body, scanner lid, control panel bezel, output slot, vent grille, screws */
  q.fillStyle = 'rgba(36,28,26,.22)'; q.fillRect(44, 22, 131, 4);
  DOT.bev(q, 40, -1, 133, 23, '#d8d2c6', '#f3eee4', '#a9a294'); q.fillStyle = '#c9c2b4'; q.fillRect(41, 0, 131, 2); q.fillStyle = '#bdb6a8'; q.fillRect(41, 20, 131, 1);
  q.fillStyle = '#241C1A'; q.fillRect(52, 15, 109, 5); q.fillStyle = '#3a2d28'; q.fillRect(53, 16, 107, 3); q.fillStyle = '#5c4d45'; q.fillRect(53, 16, 107, 1);
  DOT.bev(q, 46, 2, 44, 11, '#22331f', '#33482f', '#16210f'); DOT.bev(q, 96, 3, 9, 9, '#3D755D'); DOT.bev(q, 108, 3, 9, 9, '#F2BB66'); DOT.bev(q, 120, 3, 9, 9, '#8a94a6');
  q.fillStyle = '#a9a294'; for (let x = 136; x < 154; x += 3) q.fillRect(x, 4, 1, 8); q.fillStyle = '#8a8478'; [[43, 3], [169, 3], [43, 17], [169, 17]].forEach(([x, y]) => q.fillRect(x, y, 1, 1));
  { const gr = q.createLinearGradient(0, 0, 213, 137); gr.addColorStop(0, 'rgba(255,240,200,.06)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); q.fillStyle = gr; q.fillRect(0, 0, 213, 137); }
  const P = { O: '#241C1A', W: '#FFFDF8', w: '#c9b79a', d: '#ddd0b8', h: '#8a6243', M: '#5a4137', G: '#c9a24a', R: '#B8402F', r: '#7a2a1e', X: '#ffd9d2', s: '#8a94a6', S: '#5c6679', L: '#dfe5ee', Y: '#F2BB66' };
  const sheet = [spr(['OOOOOOO.', 'OWWWWWOO', 'OWwwwWWO', 'OWWWWWWO', 'OWwwwwWO', 'OWWWWWWO', 'OWwwWWWO', 'OWWWWWWO', 'OWWWWWdO', 'OOOOOOOO'], P),
    spr(['........', 'OOOOOO..', 'OWWWWOOO', 'OWwwWWdO', 'OWWWWWWO', 'OWwwwWWO', 'OWWWWWWO', 'OWwwWWWO', 'OWWWWWdO', 'OOOOOOOO'], P)];
  const bad = spr(['...OOO...', '..OhhhO..', '..OhMhO..', '..OhMhO..', '.OOGGGOO.', 'OrRRRRRrO', 'ORXRRRXRO', 'ORRXRXRRO', 'ORRRXRRRO', 'OOOOOOOOO'], P);
  const e = (ch, n) => ch.repeat(n), tray = spr([e('O', 28), 'O' + e('S', 26) + 'O', 'O' + e('S', 26) + 'O', 'O' + e('L', 26) + 'O', 'O' + e('s', 7) + e('O', 12) + e('s', 7) + 'O', 'O' + e('s', 7) + 'O' + e('Y', 10) + 'O' + e('s', 7) + 'O',
    'O' + e('s', 7) + 'OY' + e('O', 8) + 'YO' + e('s', 7) + 'O', 'O' + e('s', 7) + e('O', 12) + e('s', 7) + 'O', 'O' + e('S', 26) + 'O', e('O', 28)], P);
  return CATCH_KIT = { bg, sheet, bad, tray };
};
/* v3.4 「복합기 폭주」: 받을 것 = 일반 서류·체크 서류(성공 카운트), 피할 것 = 폭탄(−3장, 결재함 잠깐 멈춤)·야근 서류(−1장, 놓친 서류 +1)·출장 서류(−2장, 2.5초 동안 결재함이 느려짐).
   떨어지는 방식이 제각각(곧게·흔들리며·팔랑팔랑·멈칫했다 확·비스듬히 튕기며)이고, 가끔 복합기가 한꺼번에 뱉어 낸다. 15장(완화 11장) */
let CATCH_ICONS = null;
const catchIcons = () => CATCH_ICONS || (CATCH_ICONS = (() => {
  const mk = (w, hh, fn) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const q = cv.getContext('2d'); fn((x, y, ww, h2, c2) => { q.fillStyle = c2; q.fillRect(x, y, ww, h2); }); return cv; };
  const K = '#241C1A', W = '#FFFDF8', g = '#c9b79a', R = '#B8402F', G = '#3D755D';
  const doc = mk(12, 13, R2 => { R2(3, 0, 9, 11, K); R2(4, 1, 7, 9, '#ece4d4'); R2(0, 2, 9, 11, K); R2(1, 3, 7, 9, W); R2(2, 5, 5, 1, g); R2(2, 7, 4, 1, g); R2(2, 9, 5, 1, g); R2(6, 3, 2, 2, '#e6dccb'); });
  const chk = mk(11, 12, R2 => { R2(0, 0, 10, 12, K); R2(1, 1, 8, 10, W); R2(7, 1, 2, 2, '#e6dccb'); R2(2, 2, 4, 1, g); R2(2, 4, 6, 6, K); R2(3, 5, 4, 4, '#d8f0c8'); [[3, 7], [4, 8], [5, 7], [6, 6], [7, 5], [4, 7], [5, 6], [6, 5]].forEach(([x, y]) => R2(x, y, 1, 1, G)); });
  const bomb = [0, 1].map(f => mk(13, 14, R2 => { for (let y = 0; y < 14; y++) for (let x = 0; x < 13; x++) { const d = Math.hypot(x - 6, y - 8.5); if (d <= 5.4) R2(x, y, 1, 1, d > 4.4 ? K : '#2e2834'); }
    R2(4, 5, 1, 2, '#6a6478'); R2(5, 4, 1, 1, '#6a6478'); R2(5, 8, 3, 2, '#e6e2dc'); R2(5, 8, 1, 1, K); R2(7, 8, 1, 1, K); R2(5, 10, 1, 1, '#e6e2dc'); R2(7, 10, 1, 1, '#e6e2dc');
    R2(5, 2, 3, 2, K); R2(8, 1, 1, 2, '#c9a24a'); R2(9, 0, 1, 1, '#c9a24a');
    if (f) { R2(10, 0, 2, 1, '#F2BB66'); R2(11, 1, 1, 1, '#ff5a3c'); R2(9, 0, 1, 1, '#ffe9b8'); } else { R2(10, 1, 1, 1, '#ff5a3c'); R2(10, 0, 1, 1, '#F2BB66'); } }));
  const ya = mk(13, 14, R2 => { R2(0, 2, 12, 12, K); R2(1, 3, 10, 10, W); R2(4, 0, 4, 4, K); R2(5, 1, 2, 2, '#4a4a56'); R2(12, 5, 1, 2, '#F2BB66'); R2(12, 8, 1, 2, '#f09ab0');
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { const d = Math.hypot(x - 2, y - 2); if (d > 1.4 && d < 2.6) R2(4 + x, 4 + y, 1, 1, R); } R2(6, 5, 1, 2, R); R2(7, 6, 1, 1, R);
    R2(2, 10, 8, 3, R); R2(3, 11, 6, 1, W); });
  const trip = mk(13, 13, R2 => { R2(0, 2, 12, 10, K); R2(1, 3, 10, 8, '#e0b04a'); R2(2, 0, 8, 7, K); R2(3, 1, 6, 5, W); R2(1, 5, 10, 4, '#3b6fd6'); R2(1, 5, 10, 1, '#6f9ff0');
    [[3, 7], [4, 7], [5, 7], [6, 7], [7, 7], [8, 6], [5, 6], [5, 8], [4, 6], [4, 8]].forEach(([x, y]) => R2(x, y, 1, 1, W));
    R2(7, 8, 6, 5, K); R2(8, 9, 4, 3, '#8a5a3a'); R2(9, 7, 2, 1, K); R2(9, 10, 2, 1, '#c9a24a'); });
  return { doc, chk, bomb, ya, trip };
})());
/* 4배 해상도 스티커 아이콘(64×64, 2px 도트): 받을 것 — 일반 서류 묶음·체크 서류 / 피할 것 — 해골 폭탄(불꽃 2프레임)·야근 서류(집게·시계·"야근" 라벨·포스트잇)·출장 서류(파일철·비행기·"출장" 라벨·서류 가방).
   흰 테두리를 둘러 어떤 배경 위에서도 읽힌다 */
let CATCH_HI = null;
const catchHi = () => CATCH_HI || (CATCH_HI = (() => {
  const FONT = "'Galmuri Display','Malgun Gothic',sans-serif", K = '#241C1A', W = '#FFFDF8', L = '#cfc5b3', R = '#c0392b', G = '#3D755D';
  const base = draw => { const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false;
    const P = (x, y, w, hh, c2) => { q.fillStyle = c2; q.fillRect(x * 2, y * 2, w * 2, hh * 2); };
    const B = (x, y, w, hh, fill, edge) => { P(x, y, w, hh, edge || K); P(x + 1, y + 1, w - 2, hh - 2, fill); };
    draw(P, B, q);
    /* sticker rim: a white silhouette grown by 2px under the art */
    const out = document.createElement('canvas'); out.width = 64; out.height = 64; const o = out.getContext('2d'), sil = document.createElement('canvas'); sil.width = 64; sil.height = 64; const s = sil.getContext('2d');
    s.drawImage(cv, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = '#ffffff'; s.fillRect(0, 0, 64, 64);
    for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3], [-2, -2], [2, -2], [-2, 2], [2, 2]]) o.drawImage(sil, dx, dy);
    o.globalAlpha = .28; o.globalCompositeOperation = 'destination-over'; o.drawImage(sil, 2, 4); o.globalAlpha = 1; o.globalCompositeOperation = 'source-over';
    o.drawImage(cv, 0, 0); return out; };
  const label = (q, txt, x, y, col) => { q.font = `bold 13px ${FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(txt, x, y); };
  const doc = base((P, B) => { B(10, 4, 18, 22, '#ece4d4'); B(6, 7, 18, 22, '#f4efe4'); B(3, 10, 18, 21, W); [14, 17, 20, 23, 26].forEach((y, i) => P(6, y, i % 2 ? 9 : 12, 1, L)); P(16, 11, 4, 3, '#e6dccb'); P(4, 29, 16, 1, '#e6dccb'); });
  const chk = base((P, B) => { B(6, 3, 20, 26, W); P(21, 4, 4, 4, '#e6dccb'); P(9, 7, 9, 1, L); P(9, 10, 12, 1, L); B(9, 13, 13, 13, '#e3f4d8', K);
    [[11, 19], [12, 20], [13, 21], [14, 22], [15, 21], [16, 20], [17, 19], [18, 18], [19, 17], [20, 16]].forEach(([x, y]) => { P(x, y, 2, 2, G); }); P(9, 27, 14, 1, L); });
  const bomb = [0, 1].map(f => base((P, B, q) => { q.fillStyle = K; q.beginPath(); q.arc(30, 38, 22, 0, 7); q.fill(); q.fillStyle = '#2e2834'; q.beginPath(); q.arc(30, 38, 19, 0, 7); q.fill();
    P(8, 13, 2, 4, '#5a5468'); P(9, 11, 3, 2, '#5a5468'); P(8, 14, 1, 3, '#7a7488'); P(10, 12, 2, 1, '#7a7488');
    P(11, 17, 8, 5, '#ece8e2'); P(12, 22, 6, 2, '#ece8e2'); P(12, 18, 2, 2, K); P(16, 18, 2, 2, K); P(14, 21, 2, 1, K); P(12, 24, 1, 1, '#ece8e2'); P(14, 24, 1, 1, '#ece8e2'); P(16, 24, 1, 1, '#ece8e2');
    B(12, 6, 7, 4, '#3a3440'); P(18, 4, 2, 3, '#c9a24a'); P(20, 2, 2, 3, '#c9a24a'); P(22, 1, 2, 2, '#c9a24a');
    const sp = f ? [[24, 0, '#ffe9b8'], [26, 1, '#F2BB66'], [23, 2, '#ff5a3c'], [27, -1, '#ff5a3c'], [25, 3, '#F2BB66'], [28, 2, '#ffe9b8']] : [[24, 0, '#F2BB66'], [25, 1, '#ff5a3c'], [23, 1, '#ffe9b8'], [26, 0, '#F2BB66']];
    sp.forEach(([x, y, c2]) => P(x, Math.max(0, y), 2, 2, c2)); }));
  const ya = base((P, B, q) => { B(5, 8, 22, 22, '#ece4d4'); B(3, 6, 22, 23, W); [[3, 26], [4, 27]].forEach(([x, y]) => P(x, y, 21, 1, '#e3dac8'));
    B(10, 1, 10, 7, '#2a2a33'); P(11, 0, 2, 3, '#b9bcc4'); P(17, 0, 2, 3, '#b9bcc4'); P(12, 3, 6, 2, '#4a4a56');
    P(25, 10, 4, 4, '#F2BB66'); P(25, 16, 4, 4, '#f09ab0');
    q.strokeStyle = R; q.lineWidth = 2.5; q.beginPath(); q.arc(28, 26, 7, 0, 7); q.stroke(); q.fillStyle = R; q.fillRect(27, 20, 2, 7); q.fillRect(27, 25, 6, 2);
    B(6, 19, 18, 9, '#fff3ef', R); label(q, '야근', 30, 47, K); });
  const trip = base((P, B, q) => { B(1, 6, 26, 22, '#7fb0e6'); B(2, 9, 26, 21, '#e0b04a'); B(5, 3, 20, 22, W); P(8, 6, 10, 1, L); P(8, 8, 13, 1, L);
    q.fillStyle = '#3b6fd6'; q.beginPath(); q.moveTo(24, 26); q.lineTo(38, 18); q.lineTo(41, 19); q.lineTo(34, 26); q.lineTo(41, 33); q.lineTo(38, 34); q.closePath(); q.fill(); q.fillRect(16, 24, 10, 4); q.fillRect(15, 21, 3, 9);
    B(6, 17, 18, 8, '#eef4ff', '#3b6fd6'); label(q, '출장', 30, 43, K);
    P(21, 0, 2, 7, '#b9bcc4'); P(23, 1, 2, 7, '#8a8e98'); P(21, 0, 4, 1, '#b9bcc4');
    B(20, 22, 11, 9, '#8a5a3a'); P(23, 20, 5, 2, K); P(24, 21, 3, 1, '#8a5a3a'); P(25, 25, 2, 2, '#c9a24a'); P(21, 26, 9, 1, '#6a4028'); });
  return { doc, chk, bomb, ya, trip };
})());
/* 도장 타이밍 art (local to this job): the ink pad, name plate, pen, trays and paper were modelled and lit in Blender
   (art/seal/blender/seal_props.py) and reduced to dot sprites by art/seal/pixelize.py; the desk, mat, hand and seal are dot sprites drawn here.
   everything is built once and cached; nothing here touches the shared dot kit, CSS or timers */
const SEAL_ART = {"inkpad":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAeCAYAAABJ/8wUAAAD8UlEQVR4nK2W72tTVxzGn5uaRpu2mdcfSWjWNUihmNmqtNq1dnsz3ZjGDX27MYTNF3s12Fv9R0QQ9I0giCiCiDAsrIu0OKlGBNli60JbatOmTWLTND3yHHPqzc3NvbnqA+Hm5pyc8znP98e9GlxqJBYUvPZFSrbzBpq8uDgFfNLeglt/pzSndbe4heirAPT2dGLoy68QO9i9OZ6bX5TXqZevMDZ6H33lafT2BOD3x8TVe0lbGM0tRG9PJ379/Reg1Q/k8lVzFIiSAvqsK4JLt1Owg9HcQMS/HcKxH09XD9rAEIRSMFf/nMelmw8s9/S4ceKYGYKiMw5iCKde/I8/fh7EmZOHZY65zhFde3sAGY73VHr6X+kInXldsE5yW5DvPw+JU50CoaNDDZ3cKBUWoyafTePM8SF+rUlex9BQHZ178DHE8DJE+XzBnSMbbdtQ7A7Yr25IVnPVqLAY5Xs+A8+K9gF9JJe3H7aoFqPoBENDZYT3/UDGRu9XNS7zxlUbGiDMbtjJFmRpuYDJZ1kZ2+TD53Jhnoz2zj7ObM4L7dNR7A7LylD5ZITgf5RmH6/gtdbmvqGNxILip6/DWLyeRDBfRrDOP+Yq3UEb3IXQ0YEaCBWWxBNgIp3RXIF8E9FFdwzoH1+qC2AGUQqf/64G4kZiGd6t7UjNuQAZiQXFieUMegtlee/xvUuwjWKpCoCQZhAFc+vOmCOEXN+2rRfKEsAIoaDWdwcw2dKEdHEDD1c3ataY8zdh7cJf8vnkBGEJMlKB+PTpSg3AzGpJfpS2n4rBTploswzPD4PtiOysLVlbECUVEiUC8JR0YCJbRHO2gOYrk3Ksw1e7zN7WVnllhbHq+IJkJ4/VQ26gqToca4EWWQ10YIvuxT8BrwQLb/WiP+CzTOSnuZy8GsvcFUh6cc1yop5akyU8XgYOZEvYEXzX+s2JStfWM6VNCLry5L9s4w2tv0MXXWIFRdbso6VNN6jms8P4bfgwWqMRJEcfIXXushxbmMvKkFHc3Cje00GqtLqMaFAXDVXNRDqjvdDaZIfkJgqinpgndEYlLUNmFmHGyyXHqqkZiH8RFfFDAWknw8HNFBCrgK08fHdK5gA3YaLSEbMbSnSE4eQBrTqqpSPUzHQWd68lq9o0YSiCEYJAfL4oB9j66+nl3jYk8gIL63D30FtYB2ZXBUJ3xhA/OyybkizVCgwlElmZkAd44/PI71aaOaLLZtaILK2KBnXB5GIjYmckDJPSSo1AOOVHXRAjzKBfQ3y/Ln8TiXk4QaicYDgahaBsJ0QrMBSBQvvevkew/VvlAt81FIAbCEcQmGDcyA1EQyAKhtdGgAhAuYHg/DcFtwDqKxz/1gAAAABJRU5ErkJggg==","inkpad_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAeCAYAAABJ/8wUAAAAiklEQVR4nO2WMQrAIBAE1y1T5gF5R0qfdU/Isyx9VkgREInBJt6CmU7uwGHvEMO2LlCAEIEQgRCBEIEQgRCBEIGOd8fy8CdSM30iBiD9iRRpHHDeEQOQnwqjRXK9Gzdh1o9RVBHZW4VpR2Ot8Uz/xEskkrxF7K3IwRLZU8QKieQlYj0SX4t0S1zNJ8WcD9BaAxZ+AAAAAElFTkSuQmCC","nameplate":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAQCAYAAABQrvyxAAABTUlEQVR4nGNgGAWjgCLAiMzJiXf5//PrW5yKf3z9StDAT59/UuYiBgaGz5//4pT79ZuV4ci1+3B3syA7vqM2gOHNw1M4Nb988ICg5dfvvmGgFNy6/Q2n3MeP/Aw/f8v9P337EdgTjMiOB4G2yh4Gfw85BnEFBQZqAGI8TQzYuOMRmP74UYDh1cdvDA/e/WAAeQIeA+ihSC0PUMscNdU34JgBOf7lx28MP37/A4ujeKA8aw4DPz/DoAAvscQcKPRffkRNoigeuPzoDYONLgtVHQCKAWoko1vgfMHG8ObTNwYRPi64OIprYY6HKD7DQA1AjUyND6B4oKq9BJyM9l95xMBw9BPD4AOfMETApZCTvsx/CzUWjPRGLQDKeNQCYvxcmKXQ64//GI5c/oOmlLZRTy54CQ0MWCkEr9F0FaT+MwwhcPnBM5RWxChgGCAAAKa7kW4tuZezAAAAAElFTkSuQmCC","nameplate_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAQCAYAAABQrvyxAAAASklEQVR4nO3WoQ2AQAAEwf0NCkkB1EJZXwJlk/d4sgkjzpw6d+M8dsokTuIkTuIkTuKkbdYH8A/4msRJnHTNFdtLcdFwrxj1O/0ABpUCTdpV/ZoAAAAASUVORK5CYII=","pen":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAKCAYAAACqnE5VAAABJklEQVR4nGNgoBNgpLaBjhZG/2Hs/SfOwc1nodRgS32t/1++/QCzv33/xmBmoocs/R9mGUkW6aoq/f/9+zfD7z+/wfx/f/8xqKvKMzx48gJi0ZMvDIuWrmbg4uZmsLUwZvjxHeIAvEGnoSD7n5WVlYGHi4OBg5OD4c3bDwzCwvwMnz59Zvj46RNYza9fvxj+/IZYysLKCqaZmVgYmFlYGMSEhRiOX7zGiNUiUPg+f/Ea7GJ+Ph4GPj5eBgUZCQZxCXGGk2cuMty9dx/FYBZmNob///9BDGJkAtP3n7/C6nhGZEtA4bt73xEUF8OAAL8Qw5cvX1AMvo/DUGyABdkSEAD5AmIRE9jFMHD59j2KUigLiICmDHCyfPv2I9iSu09eUD3p0wUAAMQhcdV3sh9HAAAAAElFTkSuQmCC","pen_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABoAAAAKCAYAAACqnE5VAAAAPUlEQVR4nGOUE+JioAdgoostDKMWkQ4qYAxGGiQGByh9AFmQUoscsBmKDZBiEdGGMpBoEchgsgwl1SKqAgA/OQXjxMsUggAAAABJRU5ErkJggg==","tray_back":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAWCAYAAACG9x+sAAABcklEQVR4nNWXy06DQBRAb5EiKYZEXUiIwaorWxP/oprUhQv/1U1j0o+wpklpKzFNZWMG20pAxMy0tNQK8hgUzubO8Bjm5N6BAaDglLzGdePShZxj2zaJzqcDrXabzJ31Jt+8uYW8YxgGiaZp4uBiCSIwmU5hMHyC8UiDojB5m8sQgR1BgOPqEdy37uBZGy4vOlSqkDdqtTpIsgLaoL8SCMIvkyeB/b1d2OY40meg4LBBJxpXzcwe2uk8JL5XkpXfBXDt188vNo4vVn8kLMuKPIk44PLxE7oGvsPzfGQZblGjP4mU2S0S7Q8H0pJ4DWAZv1CYiCcTJBIHURTX+qkXcRwRWhJ+qL2F/kuCAYpEkQiinFCCiVprtAjKQiYZwBJxRdJkIbMSyiobNFjbjRYBXddB7XUBoddVBl7Go42daF6zoPa6ZCuCEAr/EtPIyF/8X5S8xtnpiTubTUm7UhHgQJJTD26+z8ejDUIIHtX+cu6F5gsgyHMJuRdCZAAAAABJRU5ErkJggg==","tray_back_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAWCAYAAACG9x+sAAAAVUlEQVR4nO3PoQ2AUBTF0FKJZADmQDIWIzIW+QkSD0044j7xVKd1mSmTOImTOImTOGnb6wFbPYA/4G0SJ3ESJ3ESJ3ESJ3ESJ13HmKeA/X6O+2XnmAtncwMWjmtFdgAAAABJRU5ErkJggg==","tray_front":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAWCAYAAACG9x+sAAAApElEQVR4nO2PsQrCQBBEx2Ar6B9YWPoHERH8czutLS38AxMsD27lNhy3G0iwSEBhXnO3s3O3OwAhhBBCCCGE/CmLfDkfaplzUAhh0v8u15vuvszL18cT5qRtm6m/lBRCU+x3W9msV5AYgaoynlgOp1u06f3KkH/sva37eumlpV/NG/fHswuQQ0AEKFIKWQ6nW7Tp/cqQf+w9TN3XvTct/+WA3+YD9F4voaXcl/YAAAAASUVORK5CYII=","tray_front_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAWCAYAAACG9x+sAAAAUElEQVR4nNXPoQ2AQADF0NKcQjIAszAWI95Y5DwKQdInqv/fzmOnTOIkTuIkTuIkTuIkTuIkTuIkTuIkTuIkTuIkTuIGXffK24Hr/y2fzJUHz98B6gaDnT4AAAAASUVORK5CYII=","sheet":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACoAAAAQCAYAAABgIu2QAAAAuUlEQVR4nGNgGAXUBYwwxv+/D/5TYtCfj59IUv/w3kOi1KmY+ILdyIIiysROvE3/fqJwWfj54Gx8jibWgadOnUV1GgO5AOQpHB5jQXI0OQDdkWDrKDIRj4NZKHQshjUMgwycwhKa1HMoWnrFlU4JpU9cjsTMTDALCWUqLA4jlJEeUuBITIcS4RBiHUYtB2I4lNRyEB94SEQRRKwD8YcoCYDYcpFcBxLtUFIdQk3HYXUoLaJrFDAMYgAAzIhPt5JuEXUAAAAASUVORK5CYII=","sheet_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACoAAAAQCAYAAABgIu2QAAAAO0lEQVR4nGOUE+JiGAqAiWGIACaGIQKYGAY/cBgqDgWDUYdSG4yGKLXBaIhSG4yG6IgNUcbR1hMDdQEAXz0A06no1V0AAAAASUVORK5CYII="};
const SEAL_IMG = {}; for (const key in SEAL_ART) { const im = new Image(); im.src = SEAL_ART[key]; SEAL_IMG[key] = im; }
let SEAL_KIT = null;
const sealKit = () => {
  if (SEAL_KIT) return SEAL_KIT;
  if (!Object.values(SEAL_IMG).every(im => im.complete && im.naturalWidth)) return null;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false; return [cv, q]; };
  const spr = (rows, pal) => { const [cv, q] = cvs(rows[0].length, rows.length); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const col = pal[r[x]]; if (col) { q.fillStyle = col; q.fillRect(x, y, 1, 1); } } }); return cv; };
  const P = { O: '#1c1410', W: '#FFFDF8', w: '#d6cfc2', B: '#c9a24a', H: '#f6cfa8', S: '#e4aa80', s: '#c58660', t: '#93603f', k: '#6b3b26', T: '#eab48a',
    h: '#c48d5e', m: '#9c6a45', M: '#74492f', D: '#4a2c1e', y: '#f2d48a', G: '#c9a24a', b: '#8a6a2a', R: '#b8402f', r: '#7e2419', i: '#e0634a' };
  /* the seal below the fist: turned walnut handle, brass collar, red rubber face */
  const stamp = spr(['...OhmMMDO..', '...OhmMMDO..', '..OhmmMMMDO.', '.OhmmmMMMMDO', '.OyyGGGGGbbO', '.ObbbbbbbbbO', 'OiRRRRRRRRrO', 'OrrrrrrrrrrO', '.OOOOOOOOOO.'], P);
  /* a man's right fist round the handle: back of the hand, the fold, three fingers and the little one */
  const fist = spr(['..OSSSSSSSSSSSSsO.', '.OHHSSSSSSSSSSSssO', 'OHHSSSSSSSSSSSSssO', 'OHSSSsSSSSsSSSSstO', 'OHSSSSSSSSSSSSSstO', 'OSSsttttttttttttsO',
    'OHTTOHSkHSkHSkHSsO', 'OTTTOSSkSSkSSkSSsO', 'OTTtOSskSskSskSstO', '.OOOOsskssksskssO.', '.....OOOOOOOOOOO..'], P);
  const cuff = spr(['OOOOOOOOOOOOOOOO', '.OWWWWWWWWWWWwO.', '.OWWWWWWBWWWwwO.', '.OwwwwwwwwwwwwO.'], P);
  /* navy sleeve: a twill weave, light on the left, shade on the right; drawn from the bottom so the weave rides with the arm */
  const [sleeve, sq] = cvs(16, 150);
  for (let y = 0; y < 150; y++) for (let x = 0; x < 16; x++) { const tw = (x + y) % 4 === 0;
    sq.fillStyle = x === 0 || x === 15 ? P.O : x <= 3 ? (tw ? '#33466a' : '#3d5078') : x >= 12 ? (tw ? '#18223a' : '#1f2a40') : (tw ? '#22304a' : '#2B3A55'); sq.fillRect(x, y, 1, 1); }
  /* the left tray's lip with its paper label, so filed forms can sit between the back and the lip */
  const I = SEAL_IMG, [front, fq] = cvs(48, 22);
  const plate = (q, x, y) => { q.fillStyle = P.O; q.fillRect(x, y, 26, 6); q.fillStyle = '#f4ecd8'; q.fillRect(x + 1, y + 1, 24, 4); q.fillStyle = '#fffaf0'; q.fillRect(x + 1, y + 1, 24, 1); q.fillStyle = '#c9b79a'; q.fillRect(x + 1, y + 4, 24, 1); };
  fq.drawImage(I.tray_front_shadow, 0, 0); fq.drawImage(I.tray_front, 0, 0); plate(fq, 11, 15);
  /* the backdrop: walnut planks, the green leather mat, then each prop on its own soft shadow */
  const [bg, q] = cvs(213, 137);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const PL = ['#6e4630', '#774d33', '#69422d', '#734a31'];
  for (let y = 0, i = 0; y < 137; i++) { const hh = 12 + Math.floor(rnd() * 5);
    q.fillStyle = PL[i % 4]; q.fillRect(0, y, 213, hh);
    for (let j = 0; j < 24; j++) { const gy = y + 1 + Math.floor(rnd() * (hh - 2)), gx = Math.floor(rnd() * 213) - 8, gl = 6 + Math.floor(rnd() * 28); q.fillStyle = rnd() < .65 ? 'rgba(48,26,14,.22)' : 'rgba(255,214,160,.09)'; q.fillRect(gx, gy, gl, 1); }
    q.fillStyle = 'rgba(255,220,170,.10)'; q.fillRect(0, y, 213, 1); q.fillStyle = '#3b2316'; q.fillRect(0, y + hh - 1, 213, 1);
    const jx = 16 + Math.floor(rnd() * 180); q.fillRect(jx, y, 1, hh - 1); q.fillStyle = 'rgba(255,220,170,.10)'; q.fillRect(jx + 1, y, 1, hh - 1);
    y += hh; }
  for (let j = 0; j < 9; j++) { const x = Math.floor(rnd() * 200), y = Math.floor(rnd() * 130), l = 3 + Math.floor(rnd() * 5); q.fillStyle = 'rgba(255,226,180,.16)'; for (let t = 0; t < l; t++) q.fillRect(x + t, y + (t >> 1), 1, 1); }
  { const gr = q.createLinearGradient(0, 0, 213, 137); gr.addColorStop(0, 'rgba(255,214,150,.10)'); gr.addColorStop(.55, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,8,0,.24)'); q.fillStyle = gr; q.fillRect(0, 0, 213, 137); }
  const rr = (x, y, w, hh) => { q.fillRect(x + 2, y, w - 4, hh); q.fillRect(x + 1, y + 1, w - 2, hh - 2); q.fillRect(x, y + 2, w, hh - 4); };
  const MX = 4, MY = 51, MW = 205, MH = 64;
  q.fillStyle = 'rgba(24,12,4,.38)'; rr(MX + 2, MY + 2, MW, MH);
  q.fillStyle = P.O; rr(MX, MY, MW, MH); q.fillStyle = '#1d3329'; rr(MX + 1, MY + 1, MW - 2, MH - 2);
  q.fillStyle = '#2f4a3c'; rr(MX + 1, MY + 1, MW - 2, MH - 4);
  /* a fine pebble grain in a fixed pattern, darker toward the rim, the centre left clean */
  for (let y = MY + 2; y < MY + MH - 4; y++) for (let x = MX + 2; x < MX + MW - 2; x++) {
    const rim = Math.min(x - MX, MX + MW - x, (y - MY) * 2, (MY + MH - y) * 2);
    if ((x * 3 + y * 5) % 11 === 0) { q.fillStyle = 'rgba(0,0,0,.10)'; q.fillRect(x, y, 1, 1); }
    if (rim < 6 && (x + y) % 2 === 0) { q.fillStyle = 'rgba(0,0,0,.10)'; q.fillRect(x, y, 1, 1); } }
  q.fillStyle = '#4a6b5a'; q.fillRect(MX + 3, MY + 1, MW - 6, 1); q.fillRect(MX + 1, MY + 3, 1, MH - 8);
  q.fillStyle = '#7fa08c'; for (let x = MX + 6; x < MX + MW - 6; x += 4) { q.fillRect(x, MY + 3, 2, 1); q.fillRect(x, MY + MH - 6, 2, 1); }
  for (let y = MY + 6; y < MY + MH - 7; y += 4) { q.fillRect(MX + 3, y, 1, 2); q.fillRect(MX + MW - 4, y, 1, 2); }
  q.fillStyle = 'rgba(160,190,170,.18)'; [[MX + 8, MY + MH - 9, 5], [MX + MW - 14, MY + 6, 4], [MX + MW - 12, MY + MH - 10, 6]].forEach(([x, y, l]) => { for (let t = 0; t < l; t++) q.fillRect(x + t, y + (t & 1), 1, 1); });
  /* brass aim notches above and below the stamping point */
  q.fillStyle = '#F2BB66'; q.fillRect(105, MY, 3, 1); q.fillRect(106, MY + 1, 1, 1); q.fillRect(105, MY + MH - 3, 3, 1); q.fillRect(106, MY + MH - 4, 1, 1);
  const prop = (n, x, y) => { q.drawImage(I[n + '_shadow'], x, y); q.drawImage(I[n], x, y); };
  prop('nameplate', 6, 25); prop('inkpad', 146, 10); prop('pen', 182, 36);
  q.fillStyle = 'rgba(24,12,4,.3)'; q.fillRect(74, 38, 10, 2); q.fillRect(82, 36, 2, 2); q.drawImage(SQ.cup, 72, 30);
  prop('tray_back', 3, 115); prop('tray_back', 162, 115);
  for (let i = 0; i < 4; i++) prop('sheet', 165 + (i & 1), 117 - i);
  prop('tray_front', 162, 115); plate(q, 173, 130);
  return SEAL_KIT = { bg, stamp, fist, cuff, sleeve, front };
};
/* 「머그컵 야바위」 art (local): 탕비실 테이블 — 벽지·징두리 판벽·벽시계·코르크 게시판, 오크 상판 위 자주색 펠트, 녹색 갓 전등의 따뜻한 빛.
   머그컵은 Blender로 만든 도자기 컵(art/batch1)을 도트로 줄인 것. 섞기·판정은 이전과 같다 */
const SHELL_ART = {"mug":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAeCAYAAABNChwpAAACFElEQVR4nGNgGOmAkRhFBZkp/3HJ/fn9A4U/Zc4SosyEARZiLO2f2IPTgC8fXqDwf/38Dtc3a/FaRrIckJMS8x+fpfhATWUOMvc/IUcwYbO8va2GLMvfv3mO4Zi02OD/JDmAXIuRLX/+8DbRepmoYTkucGz/boY3L18wxAa5/QdhkhIhMQA5AQqKSKI4CGQ5CIT52zMoKimA2V+/fP3PzcPNsHjdLkaiHPAFyQIeAQmMFI8Mrp09BGffv/cARQ7GhzkG5JB1u44ykhQCMMuxBTkpcQ5yDMghoBwCcgRFUUAMWLXxIAofajncEUwMdAAgn8KCHB0w0cMByA5BDxEmXIrxJThqAiZqlYK4ACiug9yscZaGLAx0AjBHwBIhXR0QhmYpCIDSAihNoETBr5/f8Rat1AIwy0FsuuYCdMtBgGAUgEIEVs6TCi71zAPTN1SV4WLo5QELMuf7188oxSqlFsPAh+v3GPY9fo61IGLBJngtqwBMi0uJMAjX1MBD4U5BNlzNy2dvUPQ8ef+ZLMeyIHM4uXkZJOVVGd4jib1taYHQZBnPwKBXksRwA1T6PX5O2AGzIO23/72rVoJ9DbOcXIuJAYzYBGElInKWBEUBMh8UTVrTJmCtimH1P6zcx1UR4XQAzBGgcgHWykVv8SADdEd09i8kaDHBbDgF0cEAF6Fs7JxgDshR6ACUe5ABMRaPAgYoAACDywDXWCFVDQAAAABJRU5ErkJggg==","mug_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAeCAYAAABNChwpAAAAcElEQVR4nGOUE+JiGEjANKC2M4w6gGE0ChhGEyHTaDZkGC2IBhgwjTqAYTQKBhgwjTqAYaRHAQsd7apgYGA4AWUfGAgHgIAFGs0w4FHARMfgxwpYBspiWjuggliFLFSwzAFKwxMWKYCRhp1TmMPwAgCp5wVJ5qpqPgAAAABJRU5ErkJggg=="};
const SHELL_IMG = {}; for (const key in SHELL_ART) { const im = new Image(); im.src = SHELL_ART[key]; SHELL_IMG[key] = im; }
let SHELL_KIT = null;
const shellKit = () => {
  if (SHELL_KIT) return SHELL_KIT;
  if (!Object.values(SHELL_IMG).every(im => im.complete && im.naturalWidth)) return null;
  const bg = document.createElement('canvas'); bg.width = 213; bg.height = 137; const q = bg.getContext('2d');
  /* wall: striped paper, a walnut rail and wainscot */
  q.fillStyle = '#e6dac3'; q.fillRect(0, 0, 213, 46); q.fillStyle = '#ddd0b6'; for (let x = 2; x < 213; x += 7) q.fillRect(x, 0, 2, 46);
  q.fillStyle = '#5a4137'; q.fillRect(0, 44, 213, 3); q.fillStyle = '#a87c56'; q.fillRect(0, 44, 213, 1);
  q.fillStyle = '#7a5338'; q.fillRect(0, 47, 213, 11); q.fillStyle = '#6a462f'; for (let x = 0; x < 213; x += 13) q.fillRect(x, 47, 1, 11); q.fillStyle = '#8f6646'; for (let x = 1; x < 213; x += 13) q.fillRect(x, 47, 1, 11);
  /* wall clock at 5:46, cork board with three notes */
  q.fillStyle = 'rgba(40,24,12,.25)'; q.beginPath(); q.arc(27, 19, 9, 0, 7); q.fill();
  q.fillStyle = '#241C1A'; q.beginPath(); q.arc(25, 17, 9, 0, 7); q.fill(); q.fillStyle = '#c9a24a'; q.beginPath(); q.arc(25, 17, 8, 0, 7); q.fill(); q.fillStyle = '#FFFDF8'; q.beginPath(); q.arc(25, 17, 7, 0, 7); q.fill();
  q.fillStyle = '#8a7f72'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.fillRect(Math.round(25 + Math.cos(a) * 6), Math.round(17 + Math.sin(a) * 6), 1, 1); }
  q.fillStyle = '#241C1A'; for (let r = 0; r < 4; r++) q.fillRect(Math.round(25 + Math.cos(2.2) * r), Math.round(17 + Math.sin(2.2) * r), 1, 1); for (let r = 0; r < 6; r++) q.fillRect(Math.round(25 + Math.cos(1.33) * r), Math.round(17 + Math.sin(1.33) * r), 1, 1); q.fillStyle = '#B8402F'; q.fillRect(25, 17, 1, 1);
  q.fillStyle = 'rgba(40,24,12,.25)'; q.fillRect(153, 9, 46, 29); DOT.bev(q, 151, 7, 46, 29, '#5a4137', '#8a6243', '#3a2c28'); q.fillStyle = '#b98a5e'; q.fillRect(153, 9, 42, 25);
  q.fillStyle = '#a57a50'; for (let y = 9; y < 34; y++) for (let x = 153; x < 195; x++) if ((x * 5 + y * 3) % 7 === 0) q.fillRect(x, y, 1, 1);
  [[156, 12, 12, 14, '#FFFDF8'], [171, 11, 11, 10, '#f6e58d'], [184, 14, 9, 13, '#f4c2c2']].forEach(([x, y, w, hh, col]) => { q.fillStyle = 'rgba(40,24,12,.3)'; q.fillRect(x + 1, y + 1, w, hh); q.fillStyle = col; q.fillRect(x, y, w, hh); q.fillStyle = 'rgba(36,28,26,.35)'; for (let l = y + 4; l < y + hh - 1; l += 3) q.fillRect(x + 2, l, w - 4, 1); q.fillStyle = '#B8402F'; q.fillRect(x + (w >> 1), y + 1, 2, 2); });
  /* oak table top, darker toward the front */
  for (let y = 58, i = 0; y < 137; y += 9, i++) { q.fillStyle = i % 2 ? '#c4955f' : '#cc9e69'; q.fillRect(0, y, 213, 9); q.fillStyle = 'rgba(110,70,36,.25)'; for (let j = 0; j < 10; j++) { const gx = (j * 53 + i * 29) % 213, gl = 10 + (j * 7 + i * 3) % 22; q.fillRect(gx, y + 2 + (j % 5), gl, 1); } q.fillStyle = 'rgba(80,50,24,.4)'; q.fillRect(0, y + 8, 213, 1); }
  q.fillStyle = 'rgba(30,16,6,.3)'; q.fillRect(0, 58, 213, 2);
  /* burgundy felt runner with brass piping; the cups play on it */
  q.fillStyle = '#45201f'; q.fillRect(0, 73, 213, 41); q.fillStyle = '#5e2a2a'; q.fillRect(0, 75, 213, 36);
  q.fillStyle = '#542525'; for (let y = 75; y < 111; y++) for (let x = 0; x < 213; x++) if ((x * 3 + y * 5) % 11 === 0) q.fillRect(x, y, 1, 1);
  q.fillStyle = '#c9a24a'; q.fillRect(0, 74, 213, 1); q.fillRect(0, 111, 213, 1); q.fillStyle = 'rgba(30,16,6,.35)'; q.fillRect(0, 114, 213, 2);
  /* number plates under the three places */
  [58, 106, 154].forEach(x => { q.fillStyle = 'rgba(30,16,6,.3)'; q.fillRect(x - 6, 116, 14, 12); DOT.bev(q, x - 7, 115, 14, 12, '#5a4137', '#8a6243', '#3a2c28'); });
  /* the lamp: cord, green enamel shade, a warm cone of light on the felt */
  q.fillStyle = '#241C1A'; q.fillRect(106, 0, 1, 5); q.fillRect(98, 5, 17, 1); q.fillRect(96, 6, 21, 6); q.fillStyle = '#2f4a3c'; q.fillRect(99, 6, 15, 5); q.fillRect(97, 9, 19, 2); q.fillStyle = '#4a6b5a'; q.fillRect(100, 6, 5, 1); q.fillStyle = '#c9a24a'; q.fillRect(96, 11, 21, 1); q.fillStyle = '#fff1c2'; q.fillRect(102, 12, 9, 1);
  q.fillStyle = 'rgba(255,224,160,.10)'; q.beginPath(); q.moveTo(96, 12); q.lineTo(117, 12); q.lineTo(196, 114); q.lineTo(16, 114); q.closePath(); q.fill();
  { const gr = q.createLinearGradient(0, 0, 213, 137); gr.addColorStop(0, 'rgba(255,214,150,.08)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,8,0,.2)'); q.fillStyle = gr; q.fillRect(0, 0, 213, 137); }
  return SHELL_KIT = { bg, mug: SHELL_IMG.mug, mugSh: SHELL_IMG.mug_shadow };
};
