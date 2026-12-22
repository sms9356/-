/* 「서류 수거」 art (local): 파티션 너머 책상들이 보이는 사무실, 결이 엇갈린 카펫 타일 바닥(칸 = 타일 한 장).
   머리는 위에서 본 김사원, 꼬리는 서류를 실은 손수레(앞 수레와 연결봉으로 이어짐). 이동·충돌·수거 판정은 이전과 같다 */
let SNAKE_KIT = null;
const snakeKit = (CW, CH, S, ox, oy) => {
  if (SNAKE_KIT) return SNAKE_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const spr = (rows, pal) => { const [cv, q] = cvs(rows[0].length, rows.length); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (pal[r[x]]) { q.fillStyle = pal[r[x]]; q.fillRect(x, y, 1, 1); } }); return cv; };
  const P = { O: '#241C1A', Y: '#F2BB66', y: '#c98f3e', H: '#3a2c28', h: '#5a4137', S: '#F1C9A5', s: '#D9A882', m: '#8a94a6', M: '#5c6679', W: '#FFFDF8', w: '#c9b79a', R: '#B8402F', B: '#3b5bbd', G: '#3D755D' };
  /* 김사원 from above, walking right: yellow shoulders, dark hair, face toward the way he goes */
  const base = spr(['..OOOO....', '.OYYYYO...', '.OYOOOOO..', '.OyOHHhSO.', '.OyOHHhSSO', '.OyOHHhSSO', '.OyOHHhSO.', '.OYOOOOO..', '.OYYYYO...', '..OOOO....'], P);
  const head = [0, 1, 2, 3].map(r => { const [cv, q] = cvs(10, 10); q.translate(5, 5); q.rotate(r * Math.PI / 2); q.drawImage(base, -5, -5); return cv; });
  const cart = ['R', 'B', 'G'].map(tab => spr(['.OOOOOOOO.', 'OmWWWWWWMO', 'OmWwwwwWMO', 'OmWWWWWWMO', 'OmWwwwWWMO', 'OmWWWWWWMO', 'OmWwwwwWMO', 'OmWWWW' + tab + tab + 'MO', 'OMMMMMMMMO', '.OOOOOOOO.'], P));
  const doc = spr(['OOOOOO..', 'OWWWWOO.', 'OWwwWWWO', 'OWWWWWWO', 'OWwwwWWO', 'OWWWWWWO', 'OWwwRRWO', 'OWWWRRWO', 'OOOOOOOO'], P);
  const [bg, q] = cvs(213, 137);
  /* partition run along the top, with the tops of what sits behind it */
  q.fillStyle = '#3a404c'; q.fillRect(0, 0, 213, 16);
  q.fillStyle = '#2a2f3a'; q.fillRect(30, 2, 18, 9); q.fillStyle = '#4a5262'; q.fillRect(31, 3, 16, 7);
  q.fillStyle = '#2f5a42'; [[88, 4], [91, 2], [94, 4], [90, 6], [93, 7]].forEach(([x, y]) => q.fillRect(x, y, 4, 4)); q.fillStyle = '#4a8a63'; q.fillRect(91, 3, 2, 2); q.fillRect(95, 5, 1, 1);
  ['#B8402F', '#3b5bbd', '#c9a24a', '#3D755D', '#8a6243'].forEach((col, i) => { q.fillStyle = col; q.fillRect(150 + i * 4, 4 + (i & 1), 3, 8 - (i & 1)); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(150 + i * 4, 4 + (i & 1), 1, 8 - (i & 1)); });
  q.fillStyle = '#59647c'; q.fillRect(0, 9, 213, 4); q.fillStyle = '#4b5569'; for (let x = 0; x < 213; x += 30) q.fillRect(x, 9, 1, 4);
  q.fillStyle = '#c9d0dc'; q.fillRect(0, 13, 213, 1); q.fillStyle = '#8a94a6'; q.fillRect(0, 14, 213, 1);
  /* the floor: one carpet tile per cell, the pile turned on every other tile */
  for (let x = 0; x < CW; x++) for (let y = 0; y < CH; y++) { const X = ox + x * S, Y = oy + y * S, odd = (x + y) % 2;
    q.fillStyle = odd ? '#76706a' : '#7e7870'; q.fillRect(X, Y, S, S); q.fillStyle = 'rgba(0,0,0,.06)';
    for (let i = 0; i < S; i += 2) if (odd) q.fillRect(X + i, Y, 1, S); else q.fillRect(X, Y + i, S, 1);
    q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(X, Y + S - 1, S, 1); q.fillRect(X + S - 1, Y, 1, S);
    if ((x * 7 + y * 3) % 5 === 0) { q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(X + 3, Y + 4, 1, 1); } }
  q.fillStyle = '#2a2f3a'; q.fillRect(ox - 1, oy - 1, CW * S + 2, 1); q.fillRect(ox - 1, oy - 1, 1, CH * S + 2); q.fillRect(ox + CW * S, oy - 1, 1, CH * S + 2); q.fillRect(ox - 1, oy + CH * S, CW * S + 2, 1);
  q.fillStyle = 'rgba(0,0,0,.22)'; q.fillRect(ox, oy, CW * S, 2);
  { const gr = q.createLinearGradient(0, 0, 213, 137); gr.addColorStop(0, 'rgba(255,230,190,.07)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); q.fillStyle = gr; q.fillRect(0, 0, 213, 137); }
  return SNAKE_KIT = { bg, head, cart, doc };
};
/* 「복도 건너기」 art (local): 퇴근길 복도 — 차선마다 광택 타일·진행 방향 화살표, 가운데 쉼터(화분·벤치·정수기), 출발 매트, 맨 위 엘리베이터 홀(층 표시·호출 버튼·명판).
   수레는 차선 색에 따라 우편·전산·청소·간식·서류 수레로 그리며 폭과 판정은 이전과 같다 */
const CROSS_CARTS = {};
const crossCart = (col, w) => {
  const key = col + w; if (CROSS_CARTS[key]) return CROSS_CARTS[key];
  const cv = document.createElement('canvas'); cv.width = w; cv.height = 13; const q = cv.getContext('2d');
  const R = (x, y, ww, hh, c) => { q.fillStyle = c; q.fillRect(x, y, ww, hh); };
  const body = { '#BD7A5F': ['#BD7A5F', '#dca084', '#9a5f47'], '#3b5bbd': ['#5c6679', '#8a94a6', '#3b4458'], '#3D755D': ['#3D755D', '#5c9a7e', '#2c5a45'], '#9a566b': ['#9a566b', '#c07a8f', '#74404f'], '#c98a1e': ['#8a6243', '#b98a5e', '#6a4a32'] }[col] || [col, col, col];
  R(0, 6, w, 5, '#241C1A'); R(1, 7, w - 2, 3, body[0]); R(1, 7, w - 2, 1, body[1]); R(1, 9, w - 2, 1, body[2]);
  R(2, 11, 3, 2, '#241C1A'); R(w - 5, 11, 3, 2, '#241C1A'); R(3, 11, 1, 1, '#8a94a6'); R(w - 4, 11, 1, 1, '#8a94a6');
  if (col === '#BD7A5F') for (let x = 2; x < w - 4; x += 5) { R(x, 1, 5, 5, '#241C1A'); R(x + 1, 2, 3, 4, '#FFFDF8'); R(x + 1, 2, 3, 1, '#e9dcc3'); R(x + 2, 3, 1, 1, '#B8402F'); }
  else if (col === '#3b5bbd') { for (let x = 2; x < w - 5; x += 8) { R(x, 0, 7, 6, '#241C1A'); R(x + 1, 1, 5, 5, '#c79a6a'); R(x + 3, 1, 1, 5, '#e9dcc3'); } R(w - 5, 1, 3, 5, '#241C1A'); R(w - 4, 2, 1, 3, '#6f86b8'); }
  else if (col === '#3D755D') { R(2, 1, 6, 5, '#241C1A'); R(3, 2, 4, 4, '#3b5bbd'); R(3, 2, 4, 1, '#9fc0da'); R(w - 6, -1, 1, 7, '#c9a24a'); R(w - 8, 0, 4, 2, '#8a8478'); R(10, 3, 4, 3, '#F2BB66'); }
  else if (col === '#9a566b') for (let x = 2; x < w - 3; x += 4) { R(x, 2, 3, 4, '#241C1A'); R(x + 1, 3, 1, 3, x % 8 < 4 ? '#FFFDF8' : '#F2BB66'); R(x + 1, 2, 1, 1, '#3a2c28'); }
  else for (let x = 2; x < w - 3; x += 4) { R(x, 0, 3, 6, '#241C1A'); R(x + 1, 1, 1, 5, ['#B8402F', '#3b5bbd', '#3D755D', '#F2BB66'][(x >> 2) % 4]); }
  return CROSS_CARTS[key] = cv;
};
/* 「택배 정리」 art (local): 우편실 — 콘크리트 바닥(신축 줄눈·얼룩), 벽 칸은 작은 상자가 꽂힌 철제 선반, 목표 칸은 노랑·검정 안전 테이프 + "택배" 표시.
   상자는 테이프·송장이 붙은 골판지 3종, 제자리에 놓이면 송장이 초록 확인 도장으로 바뀐다. 규칙은 이전과 같다 */
let BOXES_KIT = null;
const boxesKit = () => BOXES_KIT || (BOXES_KIT = (() => {
  const mk = (rows, pal) => { const cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length; const q = cv.getContext('2d'); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (pal[r[x]]) { q.fillStyle = pal[r[x]]; q.fillRect(x, y, 1, 1); } }); return cv; };
  const base = ['KKKKKKKKKK', 'KbbbTTbbbK', 'KbbbTTbbbK', 'KbbbTTbbbK', 'KbbbbbbbbK', 'KbLLLLbbbK', 'KbLllLbbbK', 'KbLLLLbbbK', 'KBBBBBBBBK', 'KKKKKKKKKK'];
  const pal = (b, B, L, l) => ({ K: '#241C1A', b, B, T: '#e9d6a8', L, l });
  const box = [pal('#c79a6a', '#9c6f48', '#FFFDF8', '#B8402F'), pal('#b98a5e', '#8a6243', '#FFFDF8', '#3b5bbd'), pal('#d1a877', '#a87c56', '#F2BB66', '#241C1A')].map(p => mk(base, p));
  const ok = box.map((_, i) => mk(base, pal(['#c79a6a', '#b98a5e', '#d1a877'][i], ['#9c6f48', '#8a6243', '#a87c56'][i], '#3D755D', '#eafff3')));
  return { box, ok };
})());
const boxesBg = (W, H, CS, ox, oy, wall, tg) => {
  const cv = document.createElement('canvas'); cv.width = 213; cv.height = 137; const q = cv.getContext('2d');
  q.fillStyle = '#4B3B35'; q.fillRect(0, 0, 213, 137); q.fillStyle = '#46362f'; for (let y = 14; y < 137; y += 6) for (let x = (y / 6 % 2) * 6; x < 213; x += 12) q.fillRect(x, y, 6, 6);
  q.fillStyle = '#2b3566'; q.fillRect(0, 0, 213, 14); q.fillStyle = '#3c4a8a'; q.fillRect(0, 13, 213, 1);
  q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(ox + 2, oy + 3, W * CS, H * CS);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const X = ox + x * CS, Y = oy + y * CS;
    if (wall(x, y)) { q.fillStyle = '#241C1A'; q.fillRect(X, Y, CS, CS); q.fillStyle = '#5c6679'; q.fillRect(X + 1, Y + 1, CS - 2, CS - 2); q.fillStyle = '#3a4152'; q.fillRect(X + 2, Y + 2, CS - 4, CS - 4);
      for (let s = 0; s < 2; s++) { const sy = Y + 2 + s * 6; q.fillStyle = '#8a94a6'; q.fillRect(X + 1, sy + 5, CS - 2, 1); for (let b = 0; b < 3; b++) { const bw = 2 + ((x + y + b + s) % 2); q.fillStyle = ['#c79a6a', '#b98a5e', '#FFFDF8', '#B8402F', '#d1a877'][(x * 3 + y + b * 2 + s) % 5]; q.fillRect(X + 2 + b * 3 + (s ? 1 : 0), sy + 5 - (3 + (b + s) % 2), bw, 3 + (b + s) % 2); } }
      q.fillStyle = '#b3bccb'; q.fillRect(X + 1, Y + 1, CS - 2, 1); }
    else { q.fillStyle = (x + y) % 2 ? '#9a978f' : '#a39f97'; q.fillRect(X, Y, CS, CS); q.fillStyle = '#8c8981'; for (let k = 0; k < 4; k++) q.fillRect(X + (x * 5 + k * 7 + y * 3) % 13, Y + (k * 5 + x * 3) % 13, 1, 1);
      q.fillStyle = 'rgba(60,56,50,.35)'; q.fillRect(X, Y, CS, 1); q.fillRect(X, Y, 1, CS); if ((x * 3 + y * 7) % 9 === 2) { q.fillStyle = 'rgba(70,60,50,.18)'; q.fillRect(X + 4, Y + 6, 6, 4); } } }
  tg.forEach(([x, y]) => { const X = ox + x * CS, Y = oy + y * CS;
    for (let i = 0; i < CS; i++) { const c2 = ((i >> 1) % 2) ? '#241C1A' : '#F2BB66'; q.fillStyle = c2; q.fillRect(X + i, Y, 1, 2); q.fillRect(X + i, Y + CS - 2, 1, 2); q.fillRect(X, Y + i, 2, 1); q.fillRect(X + CS - 2, Y + i, 2, 1); }
    q.fillStyle = 'rgba(242,187,102,.35)'; q.fillRect(X + 2, Y + 2, CS - 4, CS - 4); q.fillStyle = '#c98a1e'; q.fillRect(X + 4, Y + 6, 6, 1); q.fillRect(X + 4, Y + 8, 4, 1); });
  return cv;
};
/* 「로봇청소기 조종」 art (local): 회색 카펫 타일 사무실 바닥(타일마다 결 방향이 엇갈림), 걸레받이, 위쪽 벽의 충전 도크와 콘센트.
   청소기는 Blender로 위에서 16방향 렌더한 도트 시트(art/batch1), 옆솔이 돌고 앞쪽 LED가 깜박인다. 이동·튕김·먼지 판정은 이전과 같다 */
const VAC_ART = {"vac":"data:image/png;base64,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","vac_shadow":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAWAAAAAWCAYAAAD+bUYkAAAAtElEQVR4nO3c0Q1AQBAE0OXTpwLUoiwlKEtpmlgmznsFjGSzN7mImLZ1KQDeNweeCYACBshxAwYIUcAAIQoYIEQBA4QoYIAQBQwQooABBirg/YFMueZgH5yL4XrHDRggRAEDhEx+xgOQ4QYMMEgBf/JFuFxzsA/ORaIfOgv4qKqrMU+uOdgH52Lo3pkbQ8+mLLnmYB+ci1/0TkcBf34Ics3BPjgXiX7wFQRAiK8gAEIUMEBl3EZJPFjDw51lAAAAAElFTkSuQmCC"};
const VAC_IMG = {}; for (const key in VAC_ART) { const im = new Image(); im.src = VAC_ART[key]; VAC_IMG[key] = im; }
let VAC_KIT = null;
const vacKit = () => {
  if (VAC_KIT) return VAC_KIT;
  if (!Object.values(VAC_IMG).every(im => im.complete && im.naturalWidth)) return null;
  const spr = (rows, pal) => { const cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length; const q = cv.getContext('2d'); rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (pal[r[x]]) { q.fillStyle = pal[r[x]]; q.fillRect(x, y, 1, 1); } }); return cv; };
  const SH = 'rgba(20,14,12,.3)';
  const dust = [
    spr(['...a.....', '..aAAa...', '.aAAAAa..', 'aAAdAAAa.', '.aAAdAAas', '..aAAAash', '...aasshh', '......h..', '.........'], { a: '#8d877c', A: '#c9c3b6', d: '#6a645a', h: '#3a2c28', s: SH }),
    spr(['..C......', '.CcC..C..', '..C.CCc..', '.C.cCCs..', '..CCc.C..', '.c..CCcs.', '..C.ss...', '.........', '.........'], { c: '#8a6243', C: '#d9b07a', s: SH }),
    spr(['.........', '...OOO...', '..OWWwO..', '.OWwWWWO.', '.OWWWwWOs', '.OwWWWwOs', '..OWwWOss', '...OOOss.', '.........'], { O: '#8a8478', W: '#f3ede0', w: '#cfc6b4', s: SH })];
  const fl = document.createElement('canvas'); fl.width = 213; fl.height = 137; const q = fl.getContext('2d');
  /* carpet tiles, 16 dots square, the pile turned a quarter on every other tile */
  for (let ty = 0; ty < 137; ty += 16) for (let tx = 0; tx < 213; tx += 16) { const odd = ((tx + ty) / 16) % 2;
    q.fillStyle = odd ? '#4a5262' : '#4f5868'; q.fillRect(tx, ty, 16, 16); q.fillStyle = 'rgba(0,0,0,.07)';
    for (let i = 0; i < 16; i += 2) if (odd) q.fillRect(tx + i, ty, 1, 16); else q.fillRect(tx, ty + i, 16, 1);
    q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(tx, ty + 15, 16, 1); q.fillRect(tx + 15, ty, 1, 16); }
  q.fillStyle = '#5c6677'; for (let y = 0; y < 137; y++) for (let x = 0; x < 213; x++) if ((x * 7 + y * 13) % 29 === 0) q.fillRect(x, y, 1, 1);
  /* wall with a charging dock and an outlet, walnut skirting all round */
  q.fillStyle = '#d6ccb8'; q.fillRect(0, 0, 213, 13); q.fillStyle = '#cdc2ac'; for (let x = 3; x < 213; x += 9) q.fillRect(x, 0, 1, 13);
  q.fillStyle = '#5a4137'; q.fillRect(0, 13, 213, 4); q.fillRect(0, 13, 3, 124); q.fillRect(210, 13, 3, 124); q.fillRect(0, 134, 213, 3);
  q.fillStyle = '#8a6243'; q.fillRect(3, 16, 207, 1); q.fillRect(2, 17, 1, 117); q.fillRect(210, 17, 1, 117); q.fillRect(3, 134, 207, 1);
  q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(3, 17, 207, 2); q.fillRect(3, 17, 2, 117);
  q.fillStyle = '#FFFDF8'; q.fillRect(38, 4, 6, 7); q.fillStyle = '#241C1A'; q.fillRect(39, 6, 1, 2); q.fillRect(42, 6, 1, 2); q.fillStyle = '#c9c0ad'; q.fillRect(38, 10, 6, 1);
  q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(98, 9, 18, 9); q.fillStyle = '#241C1A'; q.fillRect(96, 6, 18, 11); q.fillStyle = '#3a3d44'; q.fillRect(97, 7, 16, 9); q.fillStyle = '#545a66'; q.fillRect(97, 7, 16, 2);
  q.fillStyle = '#5fd08a'; q.fillRect(104, 10, 2, 1); q.fillStyle = '#c9a24a'; q.fillRect(99, 15, 3, 1); q.fillRect(108, 15, 3, 1);
  { const gr = q.createLinearGradient(0, 0, 213, 137); gr.addColorStop(0, 'rgba(255,230,190,.07)'); gr.addColorStop(.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); q.fillStyle = gr; q.fillRect(0, 0, 213, 137); }
  return VAC_KIT = { floor: fl, dust, vac: VAC_IMG.vac, sh: VAC_IMG.vac_shadow };
};
