/* 「야근 벽 깨기」 art (local): 밤의 사무실 창 — 창틀 너머 야경(층마다 다른 불빛), 달, 유리 반사. 벽돌은 색 띠로 급을 나눈 야근 서류 상자,
   받침대는 황동 자, 공은 구겨진 종이. 규칙·판정은 이전과 같다 */
let BRICK_KIT = null;
const brickKit = () => {
  if (BRICK_KIT) return BRICK_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const [bg, q] = cvs(213, 137);
  ['#151b2c', '#192034', '#1d253c', '#222a45', '#28304f', '#2f355a'].forEach((col, i) => { q.fillStyle = col; q.fillRect(0, 14 + i * 20, 213, 20); if (i) { q.fillStyle = ['#151b2c', '#192034', '#1d253c', '#222a45', '#28304f'][i - 1]; for (let x = i % 2 * 2; x < 213; x += 4) q.fillRect(x, 14 + i * 20, 2, 1); } });
  q.fillStyle = '#5a6aa0'; for (let i = 0; i < 40; i++) q.fillRect((i * 53 + 17) % 213, 16 + (i * 37) % 70, 1, 1); q.fillStyle = '#c9d3f2'; for (let i = 0; i < 8; i++) q.fillRect((i * 71 + 30) % 213, 18 + (i * 23) % 50, 1, 1);
  q.fillStyle = 'rgba(244,236,210,.12)'; q.beginPath(); q.arc(180, 74, 9, 0, 7); q.fill(); q.fillStyle = '#f4ecd2'; q.beginPath(); q.arc(180, 74, 5, 0, 7); q.fill(); q.fillStyle = '#d9cfb0'; q.fillRect(178, 72, 2, 2); q.fillRect(182, 76, 1, 1);
  [[0, 100, 22, 0], [20, 110, 18, 1], [36, 94, 26, 2], [60, 114, 16, 0], [74, 102, 24, 1], [96, 116, 20, 2], [114, 96, 26, 0], [138, 110, 20, 1], [156, 92, 28, 2], [182, 106, 31, 0]].forEach(([x, y, w, k], i) => {
    q.fillStyle = i % 2 ? '#121829' : '#0e1325'; q.fillRect(x, y, w, 137 - y); q.fillStyle = '#1a2136'; q.fillRect(x, y, w, 1); if (k === 2) { q.fillStyle = '#B8402F'; q.fillRect(x + (w >> 1), y - 3, 1, 3); }
    for (let rr = 0; rr < 6; rr++) for (let kk = 0; kk < (w - 4) / 5; kk++) { const v = (i * 7 + rr * 5 + kk * 3) % 9; if (v > 3) continue; q.fillStyle = v === 0 ? '#9fc4e8' : v === 1 ? '#fff1c2' : '#F2BB66'; q.fillRect(x + 3 + kk * 5, y + 4 + rr * 6, 2, 3); } });
  /* window glass: two faint diagonal reflections, then the frame */
  q.fillStyle = 'rgba(200,215,255,.05)'; for (const x0 of [20, 120]) for (let y = 14; y < 137; y++) q.fillRect(x0 + Math.floor((137 - y) * .5), y, 10, 1);
  q.fillStyle = '#2b3566'; q.fillRect(0, 0, 213, 14); q.fillStyle = '#3c4a8a'; q.fillRect(0, 13, 213, 1);
  q.fillStyle = '#0d1120'; q.fillRect(0, 14, 2, 123); q.fillRect(211, 14, 2, 123); q.fillStyle = 'rgba(13,17,32,.55)'; q.fillRect(70, 14, 2, 123); q.fillRect(141, 14, 2, 123); q.fillStyle = 'rgba(80,96,150,.25)'; q.fillRect(72, 14, 1, 123); q.fillRect(143, 14, 1, 123);
  const box = ['#B8402F', '#BD7A5F', '#F2BB66', '#3D755D'].map(col => { const [cv, b] = cvs(27, 7);
    b.fillStyle = '#241C1A'; b.fillRect(0, 0, 27, 7); b.fillStyle = col; b.fillRect(1, 1, 25, 5); b.fillStyle = 'rgba(255,255,255,.3)'; b.fillRect(1, 1, 25, 1); b.fillStyle = 'rgba(0,0,0,.25)'; b.fillRect(1, 5, 25, 1);
    b.fillStyle = '#FFFDF8'; b.fillRect(3, 2, 6, 3); b.fillStyle = '#8a94a6'; b.fillRect(4, 3, 4, 1); b.fillStyle = '#241C1A'; b.fillRect(14, 3, 6, 1); b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(14, 4, 6, 1);
    b.fillStyle = 'rgba(0,0,0,.3)'; b.fillRect(23, 1, 1, 5); return cv; });
  const pad = pw => { const [cv, b] = cvs(pw, 6); b.fillStyle = '#241C1A'; b.fillRect(0, 0, pw, 6); b.fillStyle = '#F2BB66'; b.fillRect(1, 1, pw - 2, 4); b.fillStyle = '#ffe9b8'; b.fillRect(1, 1, pw - 2, 1); b.fillStyle = '#c98a1e'; b.fillRect(1, 4, pw - 2, 1);
    b.fillStyle = '#7a5520'; for (let x = 3; x < pw - 2; x += 3) b.fillRect(x, 1, 1, x % 6 === 0 ? 2 : 1); b.fillStyle = '#241C1A'; b.fillRect((pw >> 1) - 3, 3, 6, 1); return cv; };
  const ball = (() => { const [cv, b] = cvs(5, 5); [['.OOO.'], ['OWwWO'], ['OWWdO'], ['OdWWO'], ['.OOO.']].forEach(([rw], y) => { for (let x = 0; x < 5; x++) { const col = { O: '#6a625c', W: '#FFFDF8', w: '#c9b79a', d: '#ddd0b8' }[rw[x]]; if (col) { b.fillStyle = col; b.fillRect(x, y, 1, 1); } } }); return cv; })();
  return BRICK_KIT = { bg, box, pad, ball };
};
/* 「연차 신청서 날리기」 art (local): 저녁 사무실 — 흡음 천장 타일, 칠한 벽 + 걸레받이 레일, 노을 창(먼 층), 파티션·모니터 줄(가운데 층), 카펫 바닥.
   캐비닛은 서랍 앞판·라벨 카드·손잡이·열쇠 구멍이 있는 강철 서류함(가로 14px 판정 그대로). 비행기와 판정은 이전과 같다 */
let PLANE_KIT = null;
const planeKit = () => {
  if (PLANE_KIT) return PLANE_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const [bg, q] = cvs(213, 137);
  q.fillStyle = '#d9cdb5'; q.fillRect(0, 0, 213, 13);
  for (let x = 0; x < 213; x += 18) { q.fillStyle = '#c9bda4'; q.fillRect(x, 0, 1, 13); for (let k = 0; k < 6; k++) { q.fillStyle = '#c3b69b'; q.fillRect(x + 3 + (k * 7) % 14, 2 + (k * 5) % 9, 1, 1); } }
  q.fillStyle = '#b0a389'; q.fillRect(0, 12, 213, 1);
  for (let y = 13; y < 129; y++) { const t = (y - 13) / 116; q.fillStyle = `rgb(${Math.round(233 - t * 16)},${Math.round(220 - t * 18)},${Math.round(195 - t * 20)})`; q.fillRect(0, y, 213, 1); }
  q.fillStyle = '#b98a5e'; q.fillRect(0, 98, 213, 3); q.fillStyle = '#d6a878'; q.fillRect(0, 98, 213, 1); q.fillStyle = '#946a48'; q.fillRect(0, 101, 213, 1);
  q.fillStyle = '#5a4137'; q.fillRect(0, 125, 213, 4); q.fillStyle = '#6e5246'; q.fillRect(0, 125, 213, 1);
  for (let x = 0; x < 213; x += 8) for (let y = 129; y < 137; y += 4) { q.fillStyle = ((x / 8 + y / 4) % 2) ? '#4e5b74' : '#465269'; q.fillRect(x, y, 8, 4); }
  const [win, w] = cvs(32, 27);
  w.fillStyle = '#241C1A'; w.fillRect(0, 0, 32, 27); ['#553561', '#7a4468', '#9a566b', '#c2705f', '#e59a5f', '#F2BB66'].forEach((col, i) => { w.fillStyle = col; w.fillRect(2, 2 + i * 4, 28, 4); });
  w.fillStyle = '#2a2140'; [[3, 14, 5], [9, 10, 4], [14, 16, 6], [21, 12, 4], [26, 15, 4]].forEach(([x, y, ww]) => w.fillRect(x, y, ww, 25 - y)); w.fillStyle = '#F2BB66'; [[10, 13], [15, 19], [22, 15], [4, 18]].forEach(([x, y]) => w.fillRect(x, y, 1, 1));
  w.fillStyle = '#FFFDF8'; w.fillRect(15, 2, 2, 23); w.fillRect(2, 12, 28, 1); w.fillStyle = '#d9c7a8'; w.fillRect(0, 25, 32, 2);
  const [cub, u] = cvs(120, 26);
  for (let x = 0; x < 120; x += 40) {
    u.fillStyle = '#241C1A'; u.fillRect(x + 6, 4, 14, 10); u.fillStyle = '#3b4a6b'; u.fillRect(x + 7, 5, 12, 8); u.fillStyle = '#6f86b8'; u.fillRect(x + 8, 6, 5, 1); u.fillRect(x + 8, 8, 8, 1); u.fillStyle = '#241C1A'; u.fillRect(x + 12, 14, 2, 3);
    u.fillStyle = '#3D755D'; u.fillRect(x + 27, 6, 5, 6); u.fillStyle = '#5c9a7e'; u.fillRect(x + 28, 6, 2, 3); u.fillStyle = '#BD7A5F'; u.fillRect(x + 28, 12, 3, 4);
  }
  u.fillStyle = '#241C1A'; u.fillRect(0, 15, 120, 11); u.fillStyle = '#7d8aa3'; u.fillRect(0, 16, 120, 10); u.fillStyle = '#909cb3'; u.fillRect(0, 16, 120, 1); u.fillStyle = '#6c7890'; for (let x = 0; x < 120; x += 2) u.fillRect(x, 18 + (x % 4 ? 0 : 3), 1, 1); u.fillStyle = '#241C1A'; for (let x = 39; x < 120; x += 40) u.fillRect(x, 15, 2, 11);
  /* one tall steel cabinet column, sliced to any height; a drawer every 10px with a label card and a recessed pull */
  const col = (fromTop) => { const [cv, c2] = cvs(14, 120); c2.fillStyle = '#241C1A'; c2.fillRect(0, 0, 14, 120); c2.fillStyle = '#8a94a6'; c2.fillRect(1, 0, 12, 120); c2.fillStyle = '#a7b0c0'; c2.fillRect(1, 0, 2, 120); c2.fillStyle = '#6b7588'; c2.fillRect(11, 0, 2, 120);
    for (let k = 0; k < 12; k++) { const y = fromTop ? 120 - (k + 1) * 10 : k * 10; c2.fillStyle = '#5c6679'; c2.fillRect(1, y + 9, 12, 1); c2.fillStyle = '#9aa3b3'; c2.fillRect(1, y, 12, 1); c2.fillStyle = '#FFFDF8'; c2.fillRect(3, y + 2, 5, 3); c2.fillStyle = '#c9b79a'; c2.fillRect(4, y + 3, 3, 1); c2.fillStyle = '#241C1A'; c2.fillRect(4, y + 6, 6, 2); c2.fillStyle = '#b3bccb'; c2.fillRect(4, y + 6, 6, 1); c2.fillStyle = '#c9a24a'; c2.fillRect(10, y + 2, 1, 2); }
    return cv; };
  return PLANE_KIT = { bg, win, cub, top: col(true), bot: col(false) };
};
/* 「스팸 메일 격추」 art (local): 받은편지함 화면 — 제목 표시줄, 보낸 사람·제목·날짜 열이 있는 메일 목록 줄무늬, 아래는 책상 위 키보드.
   스팸은 색 띠가 다른 봉투(날개가 들썩임), 발사대는 DEL 키캡. 규칙·판정은 이전과 같다 */
let INVADE_KIT = null;
const invadeKit = () => {
  if (INVADE_KIT) return INVADE_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const spr = (rows, pal) => { const [cv, q] = cvs(rows[0].length, rows.length); rows.forEach((rw, y) => { for (let x = 0; x < rw.length; x++) if (pal[rw[x]]) { q.fillStyle = pal[rw[x]]; q.fillRect(x, y, 1, 1); } }); return cv; };
  const [bg, q] = cvs(213, 137);
  q.fillStyle = '#161c2c'; q.fillRect(0, 0, 213, 137);
  for (let y = 16, i = 0; y < 112; y += 13, i++) { q.fillStyle = i % 2 ? '#1a2133' : '#182030'; q.fillRect(0, y, 213, 13); q.fillStyle = '#2a3450'; q.fillRect(6, y + 6, 26 + (i * 7) % 12, 2); q.fillRect(182, y + 6, 22, 2); q.fillStyle = '#232c45'; q.fillRect(52, y + 6, 70 + (i * 13) % 50, 2); q.fillStyle = '#20283c'; q.fillRect(0, y + 12, 213, 1); }
  q.fillStyle = '#222a40'; q.fillRect(46, 16, 1, 96); q.fillRect(176, 16, 1, 96);
  q.fillStyle = '#2b3566'; q.fillRect(0, 0, 213, 14); q.fillStyle = '#3c4a8a'; q.fillRect(0, 13, 213, 1); q.fillStyle = '#4a5aa0'; q.fillRect(0, 0, 213, 1);
  [[186, '#8a94a6'], [194, '#8a94a6'], [202, '#B8402F']].forEach(([x, col]) => { q.fillStyle = '#141a2b'; q.fillRect(x, 3, 7, 7); q.fillStyle = col; q.fillRect(x + 1, 4, 5, 5); });
  q.fillStyle = '#1f1a17'; q.fillRect(0, 113, 213, 24); q.fillStyle = '#2a2420'; for (let x = 0; x < 213; x += 9) q.fillRect(x, 113, 4, 24); q.fillStyle = '#B8402F'; for (let x = 0; x < 213; x += 8) q.fillRect(x, 112, 4, 1);
  q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(22, 132, 173, 6); q.fillStyle = '#241C1A'; q.fillRect(20, 129, 173, 9); q.fillStyle = '#bdb6a8'; q.fillRect(21, 130, 171, 8);
  for (let x = 23; x < 189; x += 7) { q.fillStyle = '#8a8478'; q.fillRect(x, 132, 6, 4); q.fillStyle = '#e4ded2'; q.fillRect(x, 131, 6, 3); }
  const P = { K: '#241C1A', W: '#FFFDF8', w: '#ddd0b8', R: '#B8402F', B: '#3b5bbd', U: '#6B4A72', Y: '#F2BB66', y: '#c98a1e', L: '#ffe9b8' };
  const env = (c1, open) => spr(open ? ['...KKKKKK...', '..K' + c1 + c1 + c1 + c1 + c1 + c1 + 'K..', 'KKKKKKKKKKKK', 'KWKwwwwwwKWK', 'KWWKwwwwKWWK', 'KWWWKRRKWWWK', 'KWWWWKKWWWWK', 'KWWWWWWWWWWK', 'KKKKKKKKKKKK'].map(r => r.slice(0, 12))
    : ['............', 'KKKKKKKKKKKK', 'K' + c1 + 'KwwwwwwK' + c1 + 'K', 'KWWKwwwwKWWK', 'KWWWKwwKWWWK', 'KWWWWRRWWWWK', 'KWWWWWWWWWWK', 'K' + c1 + c1 + c1 + c1 + c1 + c1 + c1 + c1 + c1 + c1 + 'K', 'KKKKKKKKKKKK'], P);
  const mail = ['R', 'B', 'U'].map(c1 => [env(c1, false), env(c1, true)]);
  const del = spr(['......KKKK......', '......KYYK......', '......KYyK......', '......KYyK......', '......KyyK......', 'KKKKKKKKKKKKKKKK', 'KLLLLLLLLLLLLLLK', 'KLYYYYYYYYYYYYyK', 'KLYKKYYKKKYKYYyK', 'KLYKYKYKYYYKYYyK', 'KLYKYKYKKYYKYYyK', 'KLYKYKYKYYYKYYyK', 'KLYKKYYKKKYKKKyK', 'KyyyyyyyyyyyyyyK', 'KKKKKKKKKKKKKKKK'], P);
  return INVADE_KIT = { bg, mail, del };
};

/* 「업무 떠넘기기」 art (local): 회의실 — 화이트보드가 걸린 벽, 광택 나는 호두나무 회의 테이블(놋쇠 테두리), 가운데 서류 칸막이.
   받침대는 결재 바인더(내 것 노랑, 지부장 빨강), 공은 돌며 날아가는 서류 한 장. 규칙·판정은 이전과 같다 */
let PONG_KIT = null;
const pongKit = () => {
  if (PONG_KIT) return PONG_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const T = 17, B = 134, [bg, q] = cvs(213, 137);
  let sd = 33; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  q.fillStyle = '#d9cfbd'; q.fillRect(0, 0, 213, 15); q.fillStyle = '#cfc4b0'; for (let x = 4; x < 213; x += 10) q.fillRect(x, 0, 1, 15);
  q.fillStyle = '#8a94a6'; q.fillRect(58, 1, 98, 13); q.fillStyle = '#FFFDF8'; q.fillRect(59, 2, 96, 11); q.fillStyle = '#eef1f5'; q.fillRect(59, 2, 96, 1); q.fillStyle = '#5c6679'; q.fillRect(58, 14, 98, 1);
  q.fillStyle = '#3b5bbd'; [[64, 3], [68, 5], [72, 7]].forEach(([x, hh]) => q.fillRect(x, 12 - hh, 3, hh));
  q.fillStyle = '#B8402F'; for (let i = 0; i < 14; i++) q.fillRect(80 + i, 11 - (i >> 1), 1, 1); q.fillRect(92, 4, 3, 1); q.fillRect(94, 5, 1, 2);
  q.fillStyle = '#241C1A'; [[102, 4, 20], [102, 7, 28], [102, 10, 14], [134, 4, 16], [134, 10, 12]].forEach(([x, y, w]) => { for (let i = 0; i < w; i += 3) q.fillRect(x + i, y, 2, 1); });
  q.fillStyle = '#241C1A'; q.beginPath(); q.arc(26, 7, 6, 0, 7); q.fill(); q.fillStyle = '#FFFDF8'; q.beginPath(); q.arc(26, 7, 5, 0, 7); q.fill(); q.fillStyle = '#241C1A'; q.fillRect(26, 3, 1, 4); q.fillRect(26, 7, 3, 1);
  q.fillStyle = '#2e1c14'; q.fillRect(0, 15, 213, 2); q.fillRect(0, B, 213, 3); q.fillStyle = '#c9a24a'; q.fillRect(0, 16, 213, 1); q.fillRect(0, B + 1, 213, 1);
  for (let y = T; y < B; y++) { q.fillStyle = Math.floor((y - T) / 13) % 2 ? '#5e3b27' : '#664029'; q.fillRect(0, y, 213, 1); }
  for (let i = 0; i < 150; i++) { q.fillStyle = r() < .7 ? 'rgba(30,16,8,.22)' : 'rgba(255,220,180,.06)'; q.fillRect(Math.floor(r() * 220) - 10, T + Math.floor(r() * (B - T)), 8 + Math.floor(r() * 30), 1); }
  q.fillStyle = 'rgba(255,236,200,.06)'; for (const x0 of [24, 128]) for (let y = T; y < B; y++) q.fillRect(x0 + Math.floor((y - T) * .6), y, 22, 1);
  q.fillStyle = 'rgba(242,187,102,.06)'; q.fillRect(3, T, 101, B - T); q.fillStyle = 'rgba(184,64,47,.07)'; q.fillRect(110, T, 100, B - T);
  q.fillStyle = 'rgba(255,253,248,.5)'; q.fillRect(2, T, 1, B - T); q.fillRect(210, T, 1, B - T); q.fillStyle = 'rgba(255,253,248,.18)'; q.fillRect(0, 75, 213, 1);
  q.fillStyle = 'rgba(0,0,0,.28)'; q.fillRect(107, T, 3, B - T); q.fillStyle = '#241C1A'; q.fillRect(104, T, 3, B - T);
  for (let y = T + 1; y < B - 3; y += 6) { q.fillStyle = '#FFFDF8'; q.fillRect(104, y, 3, 4); q.fillStyle = '#c9b79a'; q.fillRect(104, y + 3, 3, 1); }
  { const gr = q.createLinearGradient(0, 0, 213, 137); gr.addColorStop(0, 'rgba(255,214,150,.07)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(20,8,0,.18)'); q.fillStyle = gr; q.fillRect(0, 0, 213, 137); }
  /* paddles: binder spines with ring holes and a label */
  const binder = (hh, mine) => { const P = mine ? ['#F2BB66', '#ffe9b8', '#c98a1e'] : ['#B8402F', '#e06a55', '#7a2a1e'], [cv, b] = cvs(6, hh);
    b.fillStyle = '#241C1A'; b.fillRect(0, 0, 6, hh); b.fillStyle = P[0]; b.fillRect(1, 1, 4, hh - 2); b.fillStyle = P[1]; b.fillRect(1, 1, 1, hh - 2); b.fillStyle = P[2]; b.fillRect(4, 1, 1, hh - 2);
    b.fillStyle = '#FFFDF8'; b.fillRect(2, (hh >> 1) - 4, 2, 8); b.fillStyle = '#8a94a6'; b.fillRect(2, (hh >> 1) - 2, 2, 1); b.fillRect(2, (hh >> 1) + 1, 2, 1); b.fillStyle = '#241C1A'; b.fillRect(2, 3, 2, 2); b.fillRect(2, hh - 5, 2, 2); return cv; };
  /* the flying sheet, turned a quarter at a time (hard-edged after rotation) */
  const sheet = [0, 1, 2, 3].map(i => { const [cv, s] = cvs(11, 11); s.translate(5.5, 5.5); s.rotate(i * Math.PI / 4); s.fillStyle = '#241C1A'; s.fillRect(-4, -5, 8, 10); s.fillStyle = '#FFFDF8'; s.fillRect(-3, -4, 6, 8); s.fillStyle = '#c9b79a'; s.fillRect(-2, -2, 4, 1); s.fillRect(-2, 0, 4, 1); s.fillStyle = '#B8402F'; s.fillRect(0, 2, 2, 2);
    const d = s.getImageData(0, 0, 11, 11); for (let p = 3; p < d.data.length; p += 4) d.data[p] = d.data[p] > 110 ? 255 : 0; s.setTransform(1, 0, 0, 1, 0, 0); s.putImageData(d, 0, 0); return cv; });
  return PONG_KIT = { bg, binder, sheet };
};
