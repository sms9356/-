/* ==== 에어컨 온도 전쟁(aircon) v6.1 — 코드로 찍은 16비트풍 도트(426×274 격자, 화면에서 4배) : 소품 · 방 5종 · 환경 움직임 ==== */
const AC_ART = (() => {
  const W = 426, H = 274, WALL_B = 198, FLOOR = 205, OL = '#241a17';
  const PAL = {
    wall: ['#D8BE92', '#EAD5AC', '#B99A70'], floor: ['#59392C', '#825538', '#A97950'], wood: ['#60412D', '#94613B', '#C28B54'], frame: ['#302522', '#493732', '#806046'],
    gold: ['#E5AC55', '#FFD582', '#FFF0BE'], cold: ['#4588D7', '#7BC7EF', '#C1EFFF'], ok: ['#337A43', '#62C65A', '#B1ED73'], hot: ['#CC5539', '#FF8A4D', '#FFBD79'],
    disp: ['#1C1A19', '#302C29'], night: ['#30294D', '#50406D', '#A76172']
  };
  /* ---------- 색 · 도장 도구 ---------- */
  const hx = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const SHC = {};
  const sh = (c, k) => { const key = c + k; if (SHC[key]) return SHC[key]; const a = hx(c); return (SHC[key] = toHex(k < 1 ? a.map(v => v * k) : a.map(v => v + (255 - v) * (k - 1)))); };
  const mix = (a, b, k) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * k)); };
  const R = (q, x, y, w, h, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const px = (q, x, y, c) => R(q, x, y, 1, 1, c);
  /* 테두리 + 밝은 위 · 왼쪽, 어두운 아래 · 오른쪽 */
  function box(q, x, y, w, h, c, o) { R(q, x, y, w, h, o || OL); R(q, x + 1, y + 1, w - 2, h - 2, c); R(q, x + 1, y + 1, w - 2, 1, sh(c, 1.2)); R(q, x + 1, y + 2, 1, h - 3, sh(c, 1.1)); R(q, x + 1, y + h - 2, w - 2, 1, sh(c, .76)); R(q, x + w - 2, y + 2, 1, h - 4, sh(c, .86)); }
  function inset(q, x, y, w, h, c) { R(q, x, y, w, h, c); R(q, x, y, w, 1, sh(c, .7)); R(q, x, y, 1, h, sh(c, .78)); R(q, x, y + h - 1, w, 1, sh(c, 1.15)); R(q, x + w - 1, y, 1, h, sh(c, 1.08)); }
  function dither(q, x, y, w, h, c, m) { q.fillStyle = c; for (let j = 0; j < h; j++) for (let i = (j % 2); i < w; i += (m || 2)) q.fillRect(x + i, y + j, 1, 1); }
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function grain(q, x, y, w, h, c, r, n) { for (let i = 0; i < (n || w * h / 40); i++) { const gx = x + Math.floor(r() * w), gy = y + Math.floor(r() * h), L = 2 + Math.floor(r() * 6); R(q, gx, gy, Math.min(L, x + w - gx), 1, c); } }
  const shadow = (q, x, y, w) => { R(q, x + 1, y, w - 2, 2, 'rgba(36,26,23,.28)'); R(q, x + 3, y + 2, w - 6, 1, 'rgba(36,26,23,.16)'); };

  /* ---------- 소품 70+종(가구 15 · 전자기기 15 · 탕비실 15 · 실내 장식 15 · 업무 장식 10 + 추가) ---------- */
  const USED = new Set();
  const CAT = { furn: '사무 가구', elec: '전자기기', pantry: '탕비실', decor: '실내 장식', biz: '업무 장식', extra: '추가' };
  const BOOKC = ['#8f3b2e', '#2f5a8a', '#3d7a4a', '#c9a043', '#6a4a8a', '#a8572b', '#2d6f73', '#d8d0bc', '#7a2f45'];
  const PROPS = {
    /* --- 사무 가구 15 --- */
    file_cabinet: { n: '서류 캐비닛', c: 'furn', w: 36, h: 66, f(q, x, y) { box(q, x, y, 36, 66, '#7f8b78'); R(q, x + 1, y + 1, 34, 3, '#98a491'); for (let i = 0; i < 4; i++) { const yy = y + 5 + i * 15; box(q, x + 3, yy, 30, 14, '#8b9884'); R(q, x + 13, yy + 3, 10, 4, '#e9e1c8'); R(q, x + 13, yy + 3, 10, 1, '#c9bfa2'); R(q, x + 14, yy + 9, 8, 2, '#3b3f3a'); R(q, x + 14, yy + 9, 8, 1, '#c9cfc4'); } shadow(q, x, y + 66, 36); } },
    low_cabinet: { n: '낮은 목재 캐비닛', c: 'furn', w: 72, h: 34, f(q, x, y) { box(q, x, y + 3, 72, 31, PAL.wood[1]); box(q, x - 2, y, 76, 5, PAL.wood[2]); for (let i = 0; i < 2; i++) { const xx = x + 3 + i * 34; inset(q, xx, y + 7, 32, 23, sh(PAL.wood[1], .94)); R(q, xx + 2, y + 9, 28, 1, sh(PAL.wood[1], 1.12)); px(q, xx + (i ? 3 : 28), y + 18, PAL.gold[1]); px(q, xx + (i ? 3 : 28), y + 19, PAL.gold[0]); } grain(q, x + 2, y + 8, 68, 22, sh(PAL.wood[1], .86), rng(x + y), 24); shadow(q, x - 1, y + 34, 74); } },
    bookshelf: { n: '책장', c: 'furn', w: 52, h: 92, f(q, x, y, o) { const r = rng(o.seed || x * 7 + y); box(q, x, y, 52, 92, PAL.wood[0]); for (let s = 0; s < 4; s++) { const yy = y + 4 + s * 22; inset(q, x + 3, yy, 46, 19, '#3a271c'); let bx = x + 4; while (bx < x + 46) { const bw = 3 + Math.floor(r() * 3), bh = 12 + Math.floor(r() * 6), c = BOOKC[Math.floor(r() * BOOKC.length)]; if (bx + bw > x + 48) break; if (r() < .12 && bx < x + 40) { for (let k = 0; k < bh - 2; k++) R(q, bx + Math.floor(k / 4), yy + 19 - k - 1, bw, 1, c); bx += bw + 4; continue; } R(q, bx, yy + 19 - bh, bw, bh, c); R(q, bx, yy + 19 - bh, 1, bh, sh(c, 1.25)); R(q, bx + bw - 1, yy + 19 - bh, 1, bh, sh(c, .7)); R(q, bx, yy + 19 - bh + 3, bw, 1, sh(c, 1.45)); bx += bw; } R(q, x + 3, yy + 19, 46, 2, PAL.wood[1]); } shadow(q, x, y + 92, 52); } },
    meeting_table: { n: '목재 회의 테이블', c: 'furn', w: 160, h: 26, f(q, x, y) { R(q, x + 4, y + 7, 152, 3, 'rgba(36,26,23,.25)'); box(q, x, y, 160, 8, PAL.wood[2]); R(q, x + 2, y + 2, 156, 1, sh(PAL.wood[2], 1.25)); grain(q, x + 2, y + 3, 156, 3, PAL.wood[1], rng(9), 20); for (const lx of [x + 8, x + 146]) box(q, lx, y + 7, 6, 19, PAL.wood[0]); box(q, x + 6, y + 8, 148, 4, PAL.wood[1]); shadow(q, x + 4, y + 26, 152); } },
    meeting_chair: { n: '회의 의자', c: 'furn', w: 24, h: 30, f(q, x, y, o) { const c = o.c || '#3d3a44'; box(q, x + 2, y, 20, 18, c); R(q, x + 4, y + 2, 16, 1, sh(c, 1.35)); R(q, x + 5, y + 5, 14, 9, sh(c, 1.08)); box(q, x, y + 16, 24, 6, sh(c, .9)); R(q, x + 11, y + 22, 2, 5, '#55575e'); R(q, x + 3, y + 27, 18, 2, '#3a3b40'); px(q, x + 3, y + 29, OL); px(q, x + 20, y + 29, OL); } },
    office_chair: { n: '사무 의자', c: 'furn', w: 26, h: 40, f(q, x, y, o) { const c = o.c || '#2f4a5e'; box(q, x + 3, y, 20, 22, c); R(q, x + 6, y + 3, 14, 1, sh(c, 1.3)); dither(q, x + 5, y + 5, 16, 14, sh(c, .88), 3); box(q, x, y + 20, 26, 6, sh(c, .92)); R(q, x + 1, y + 16, 3, 8, '#454850'); R(q, x + 22, y + 16, 3, 8, '#454850'); R(q, x + 12, y + 26, 3, 8, '#5b5e66'); R(q, x + 2, y + 34, 22, 2, '#3a3b40'); for (const wx of [x + 2, x + 12, x + 22]) R(q, wx, y + 36, 3, 3, '#1d1d22'); } },
    desk_wood: { n: '원목 책상', c: 'furn', w: 96, h: 36, f(q, x, y) { box(q, x, y, 96, 7, PAL.wood[2]); R(q, x + 2, y + 1, 92, 1, sh(PAL.wood[2], 1.3)); grain(q, x + 2, y + 2, 92, 4, PAL.wood[1], rng(3), 14); box(q, x + 60, y + 6, 34, 30, PAL.wood[1]); for (let i = 0; i < 3; i++) { inset(q, x + 63, y + 9 + i * 9, 28, 7, sh(PAL.wood[1], .95)); R(q, x + 74, y + 12 + i * 9, 6, 1, PAL.gold[0]); } box(q, x + 3, y + 6, 5, 30, PAL.wood[0]); R(q, x + 8, y + 7, 52, 3, sh(PAL.wood[0], .8)); shadow(q, x, y + 36, 96); } },
    side_table: { n: '보조 테이블', c: 'furn', w: 30, h: 26, f(q, x, y) { box(q, x, y, 30, 5, PAL.wood[2]); box(q, x + 3, y + 4, 4, 22, PAL.wood[0]); box(q, x + 23, y + 4, 4, 22, PAL.wood[0]); R(q, x + 6, y + 15, 18, 2, PAL.wood[1]); shadow(q, x, y + 26, 30); } },
    coat_rack: { n: '옷걸이', c: 'furn', w: 20, h: 72, f(q, x, y) { R(q, x + 9, y + 4, 3, 64, OL); R(q, x + 10, y + 4, 1, 64, PAL.wood[1]); R(q, x + 4, y + 2, 13, 3, PAL.wood[0]); R(q, x + 3, y + 68, 15, 3, PAL.wood[0]); box(q, x + 1, y + 8, 12, 26, '#6b5a4a'); R(q, x + 3, y + 10, 8, 1, '#8a7762'); R(q, x + 6, y + 8, 2, 26, '#58493b'); box(q, x + 11, y + 1, 9, 5, '#3c3a40'); R(q, x + 9, y + 5, 13, 2, '#3c3a40'); shadow(q, x + 1, y + 71, 18); } },
    partition: { n: '파티션', c: 'furn', w: 64, h: 46, f(q, x, y) { box(q, x, y, 64, 46, '#8a8f99'); inset(q, x + 3, y + 3, 58, 40, '#5f6f86'); dither(q, x + 4, y + 4, 56, 38, '#6c7c93', 2); R(q, x + 3, y + 3, 58, 1, '#4c5a6e'); box(q, x + 30, y + 10, 16, 12, '#f2e08a'); R(q, x + 32, y + 13, 10, 1, '#a89a50'); R(q, x + 32, y + 16, 8, 1, '#a89a50'); shadow(q, x, y + 46, 64); } },
    drawer_unit: { n: '이동식 서랍', c: 'furn', w: 26, h: 32, f(q, x, y) { box(q, x, y, 26, 28, '#9aa2ac'); for (let i = 0; i < 3; i++) { inset(q, x + 3, y + 3 + i * 8, 20, 7, '#aab2bc'); R(q, x + 9, y + 5 + i * 8, 8, 1, '#4a4f56'); } for (const wx of [x + 3, x + 19]) R(q, wx, y + 28, 4, 4, '#1d1d22'); } },
    locker: { n: '개인 사물함', c: 'furn', w: 36, h: 76, f(q, x, y) { box(q, x, y, 36, 76, '#6f8796'); for (let i = 0; i < 2; i++) { const xx = x + 2 + i * 16; box(q, xx, y + 3, 16, 70, '#7c95a5'); for (let k = 0; k < 4; k++) R(q, xx + 4, y + 8 + k * 3, 8, 1, '#4d6170'); R(q, xx + (i ? 3 : 11), y + 38, 2, 6, '#d9dfe2'); R(q, xx + 4, y + 24, 8, 5, '#e9e1c8'); } shadow(q, x, y + 76, 36); } },
    sofa: { n: '휴게 소파', c: 'furn', w: 76, h: 32, f(q, x, y) { const c = '#7a4a3c'; box(q, x + 4, y, 68, 16, c); for (let i = 0; i < 3; i++) R(q, x + 7 + i * 22, y + 3, 18, 1, sh(c, 1.3)); box(q, x, y + 8, 10, 20, sh(c, .9)); box(q, x + 66, y + 8, 10, 20, sh(c, .9)); box(q, x + 8, y + 14, 60, 12, sh(c, 1.08)); R(q, x + 31, y + 15, 1, 10, sh(c, .8)); R(q, x + 49, y + 15, 1, 10, sh(c, .8)); R(q, x + 4, y + 28, 4, 4, PAL.wood[0]); R(q, x + 68, y + 28, 4, 4, PAL.wood[0]); shadow(q, x, y + 32, 76); } },
    stool: { n: '원형 스툴', c: 'furn', w: 18, h: 22, f(q, x, y) { box(q, x, y, 18, 5, '#c9a043'); R(q, x + 3, y + 5, 2, 16, '#5b5e66'); R(q, x + 13, y + 5, 2, 16, '#5b5e66'); R(q, x + 4, y + 13, 10, 1, '#5b5e66'); shadow(q, x, y + 21, 18); } },
    counter: { n: '탕비실 조리대', c: 'furn', w: 120, h: 40, f(q, x, y) { box(q, x - 2, y, 124, 6, '#d6cfc2'); R(q, x, y + 1, 120, 1, '#f2ece2'); box(q, x, y + 5, 120, 35, PAL.wood[1]); for (let i = 0; i < 4; i++) { const xx = x + 3 + i * 29; inset(q, xx, y + 8, 27, 29, sh(PAL.wood[1], .95)); R(q, xx + 2, y + 10, 23, 1, sh(PAL.wood[1], 1.15)); R(q, xx + (i % 2 ? 3 : 22), y + 18, 2, 6, PAL.gold[0]); } grain(q, x + 2, y + 8, 116, 30, sh(PAL.wood[1], .86), rng(41), 30); shadow(q, x - 2, y + 40, 124); } },

    /* --- 전자기기 15(벽걸이 에어컨 포함) --- */
    wall_ac: { n: '벽걸이 에어컨', c: 'elec', w: 128, h: 48, f() {} },
    stand_fan: { n: '스탠드 선풍기', c: 'elec', w: 28, h: 64, f(q, x, y) { R(q, x + 13, y + 26, 3, 34, '#c9cdd2'); R(q, x + 13, y + 26, 1, 34, '#eef0f2'); box(q, x + 4, y + 58, 20, 6, '#c9cdd2'); box(q, x + 10, y + 24, 8, 6, '#9aa0a8'); shadow(q, x + 3, y + 64, 22); } },
    crt_pc: { n: '전산 PC(CRT)', c: 'elec', w: 40, h: 34, f(q, x, y) { box(q, x + 2, y, 34, 26, '#d8d2c2'); inset(q, x + 6, y + 3, 26, 18, '#1c2a24'); R(q, x + 7, y + 4, 24, 1, '#2c3d35'); R(q, x + 28, y + 22, 3, 2, '#62C65A'); box(q, x + 12, y + 25, 14, 4, '#c9c3b3'); box(q, x, y + 29, 38, 5, '#d8d2c2'); for (let i = 0; i < 9; i++) R(q, x + 3 + i * 4, y + 30, 3, 1, '#a9a393'); } },
    laptop: { n: '노트북', c: 'elec', w: 28, h: 18, f(q, x, y) { box(q, x + 3, y, 22, 14, '#5a5f68'); inset(q, x + 5, y + 2, 18, 10, '#20283a'); box(q, x, y + 13, 28, 5, '#8a9099'); R(q, x + 3, y + 14, 22, 1, '#b8bec6'); } },
    printer: { n: '프린터', c: 'elec', w: 38, h: 22, f(q, x, y) { box(q, x, y + 4, 38, 18, '#d6d2c8'); box(q, x + 6, y, 26, 6, '#c2beb4'); R(q, x + 6, y + 12, 26, 2, '#3a3a40'); R(q, x + 4, y + 16, 30, 1, '#b5b1a7'); R(q, x + 30, y + 7, 4, 2, '#3a3a40'); shadow(q, x, y + 22, 38); } },
    projector: { n: '천장 프로젝터', c: 'elec', w: 22, h: 18, f(q, x, y) { R(q, x + 10, y, 2, 9, '#5b5e66'); box(q, x, y + 8, 22, 9, '#dcd8ce'); R(q, x + 2, y + 10, 18, 1, '#f2efe8'); R(q, x - 1, y + 10, 3, 5, '#3a3a40'); px(q, x + 18, y + 13, '#62C65A'); } },
    server_rack: { n: '서버 랙', c: 'elec', w: 40, h: 112, f(q, x, y) { box(q, x, y, 40, 112, '#2a2e36'); R(q, x + 2, y + 2, 36, 2, '#4a505c'); for (let i = 0; i < 12; i++) { const yy = y + 6 + i * 8.5; box(q, x + 3, yy, 34, 8, i % 3 === 2 ? '#3a3f4a' : '#323741'); for (let k = 0; k < 5; k++) R(q, x + 6 + k * 3, yy + 3, 2, 2, '#1a1d22'); R(q, x + 24, yy + 2, 10, 4, '#262a31'); } R(q, x + 2, y + 108, 36, 2, '#4a505c'); shadow(q, x, y + 112, 40); } },
    cooling_unit: { n: '항온항습기(냉각 장치)', c: 'elec', w: 48, h: 86, f(q, x, y) { box(q, x, y, 48, 86, '#c9ced4'); R(q, x + 2, y + 2, 44, 1, '#eef1f4'); inset(q, x + 6, y + 6, 36, 14, '#20262e'); R(q, x + 8, y + 9, 10, 2, '#62C65A'); R(q, x + 21, y + 9, 18, 2, '#7BC7EF'); R(q, x + 8, y + 13, 30, 1, '#3a4250'); inset(q, x + 6, y + 26, 36, 36, '#5b626c'); for (let i = 0; i < 6; i++) R(q, x + 7, y + 66 + i * 3, 34, 1, '#9aa1aa'); shadow(q, x, y + 86, 48); } },
    router: { n: '네트워크 공유기', c: 'elec', w: 24, h: 10, f(q, x, y) { box(q, x, y + 2, 24, 8, '#2b2f36'); R(q, x + 3, y, 1, 3, '#2b2f36'); R(q, x + 20, y, 1, 3, '#2b2f36'); } },
    desk_lamp: { n: '스탠드 조명', c: 'elec', w: 18, h: 26, f(q, x, y) { box(q, x + 2, y + 22, 14, 4, '#3a3a40'); R(q, x + 8, y + 8, 2, 15, '#3a3a40'); R(q, x + 9, y + 8, 5, 2, '#3a3a40'); box(q, x + 8, y + 2, 10, 8, '#2f5a4a'); R(q, x + 10, y + 9, 6, 1, '#FFF0BE'); } },
    desk_phone: { n: '사무실 전화기', c: 'elec', w: 18, h: 10, f(q, x, y) { box(q, x, y + 3, 18, 7, '#3c3d44'); box(q, x + 2, y, 14, 4, '#2b2c32'); for (let i = 0; i < 6; i++) px(q, x + 4 + (i % 3) * 3, y + 5 + Math.floor(i / 3) * 2, '#a9acb4'); } },
    wall_tv: { n: '벽걸이 모니터', c: 'elec', w: 46, h: 30, f(q, x, y) { box(q, x, y, 46, 30, '#26282e'); inset(q, x + 3, y + 3, 40, 22, '#1c2a3a'); R(q, x + 21, y + 26, 4, 2, '#3a3c44'); } },
    ups: { n: '무정전 전원 장치', c: 'elec', w: 20, h: 28, f(q, x, y) { box(q, x, y, 20, 28, '#25282f'); R(q, x + 4, y + 5, 12, 5, '#1a2630'); R(q, x + 5, y + 6, 6, 2, '#62C65A'); for (let i = 0; i < 5; i++) R(q, x + 4, y + 14 + i * 2, 12, 1, '#3a3e47'); shadow(q, x, y + 28, 20); } },
    thermostat: { n: '벽 온도 조절기', c: 'elec', w: 12, h: 16, f(q, x, y) { box(q, x, y, 12, 16, '#efe8d8'); inset(q, x + 2, y + 3, 8, 5, '#1C1A19'); R(q, x + 3, y + 10, 2, 2, '#7BC7EF'); R(q, x + 7, y + 10, 2, 2, '#FF8A4D'); } },
    wall_speaker: { n: '방송 스피커', c: 'elec', w: 14, h: 14, f(q, x, y) { box(q, x, y, 14, 14, '#dedad0'); for (let i = 0; i < 4; i++) R(q, x + 3, y + 3 + i * 2, 8, 1, '#8a867c'); } },

    /* --- 탕비실 15 --- */
    vending: { n: '음료 자판기', c: 'pantry', w: 50, h: 104, f(q, x, y) { box(q, x, y, 50, 104, '#b8322a'); R(q, x + 2, y + 2, 46, 2, '#d8584a'); inset(q, x + 5, y + 8, 30, 64, '#2a1d1a'); const CANS = ['#e8d84a', '#4a8fe8', '#e86a4a', '#5ac46a', '#f2f2ea', '#c84ad8']; for (let r2 = 0; r2 < 5; r2++) for (let k = 0; k < 4; k++) { const cx = x + 7 + k * 7, cy = y + 11 + r2 * 12; const c = CANS[(r2 * 4 + k) % CANS.length]; R(q, cx, cy, 5, 8, c); R(q, cx, cy, 1, 8, sh(c, 1.3)); R(q, cx + 4, cy, 1, 8, sh(c, .7)); R(q, cx, cy + 9, 5, 1, '#a8a29a'); } box(q, x + 37, y + 10, 10, 30, '#8a2620'); R(q, x + 39, y + 13, 6, 3, '#1C1A19'); for (let i = 0; i < 4; i++) R(q, x + 39, y + 19 + i * 4, 6, 2, '#e9e1c8'); inset(q, x + 8, y + 78, 34, 12, '#1a1412'); R(q, x + 6, y + 94, 38, 3, '#8a2620'); shadow(q, x, y + 104, 50); } },
    coffee_machine: { n: '커피 머신', c: 'pantry', w: 26, h: 30, f(q, x, y) { box(q, x, y, 26, 30, '#3a3836'); box(q, x + 2, y + 2, 22, 8, '#5a5754'); R(q, x + 5, y + 4, 6, 3, '#62C65A'); px(q, x + 18, y + 5, '#FF8A4D'); R(q, x + 9, y + 12, 8, 3, '#2a2826'); R(q, x + 12, y + 15, 2, 3, '#1a1918'); box(q, x + 8, y + 20, 10, 7, '#f2efe8'); R(q, x + 9, y + 21, 8, 1, '#c8a070'); R(q, x + 3, y + 27, 20, 2, '#5a5754'); } },
    water_dispenser: { n: '정수기', c: 'pantry', w: 22, h: 60, f(q, x, y) { box(q, x + 3, y, 16, 20, '#8fc4e8'); R(q, x + 5, y + 2, 4, 15, '#c8e6f8'); R(q, x + 6, y + 19, 10, 3, '#5a8ab0'); box(q, x, y + 21, 22, 39, '#e8e4dc'); R(q, x + 2, y + 23, 18, 1, '#fffaf2'); inset(q, x + 4, y + 26, 14, 12, '#c8c2b6'); R(q, x + 6, y + 27, 2, 3, '#4588D7'); R(q, x + 14, y + 27, 2, 3, '#CC5539'); R(q, x + 5, y + 36, 12, 2, '#8a867c'); shadow(q, x, y + 60, 22); } },
    mini_fridge: { n: '소형 냉장고', c: 'pantry', w: 32, h: 42, f(q, x, y) { box(q, x, y, 32, 42, '#eae6dc'); R(q, x + 2, y + 14, 28, 1, '#b8b2a6'); R(q, x + 26, y + 4, 2, 8, '#9a958a'); R(q, x + 26, y + 18, 2, 14, '#9a958a'); box(q, x + 5, y + 20, 12, 9, '#f2e08a'); R(q, x + 7, y + 23, 8, 1, '#a89a50'); shadow(q, x, y + 42, 32); } },
    microwave: { n: '전자레인지', c: 'pantry', w: 30, h: 18, f(q, x, y) { box(q, x, y, 30, 18, '#d4d0c6'); inset(q, x + 3, y + 3, 18, 12, '#2a2c30'); R(q, x + 4, y + 4, 6, 1, '#4a4e56'); R(q, x + 23, y + 4, 4, 2, '#1C1A19'); for (let i = 0; i < 3; i++) R(q, x + 23, y + 8 + i * 2, 4, 1, '#8a867c'); } },
    kettle: { n: '전기 주전자', c: 'pantry', w: 14, h: 14, f(q, x, y) { box(q, x + 1, y + 2, 11, 11, '#c9cdd2'); R(q, x + 3, y, 6, 3, '#3a3a40'); R(q, x + 11, y + 4, 3, 6, '#3a3a40'); R(q, x - 1, y + 4, 2, 3, '#c9cdd2'); R(q, x + 1, y + 13, 12, 1, '#3a3a40'); } },
    mug_set: { n: '머그컵 세트', c: 'pantry', w: 18, h: 8, f(q, x, y) { for (const [dx, c] of [[0, '#f2efe8'], [6, '#c84a3a'], [12, '#4a7ac8']]) { box(q, x + dx, y + 1, 5, 7, c); R(q, x + dx + 1, y + 1, 3, 1, '#5a3a2a'); } } },
    round_table: { n: '원형 테이블', c: 'pantry', w: 50, h: 30, f(q, x, y) { box(q, x, y, 50, 7, PAL.wood[2]); R(q, x + 3, y + 1, 44, 1, sh(PAL.wood[2], 1.3)); R(q, x + 23, y + 7, 4, 18, PAL.wood[0]); box(q, x + 14, y + 25, 22, 4, PAL.wood[0]); shadow(q, x + 10, y + 29, 30); } },
    cafe_chair: { n: '카페 의자', c: 'pantry', w: 18, h: 32, f(q, x, y, o) { const c = o.c || '#6a8a5a'; box(q, x + 2, y, 14, 14, c); R(q, x + 4, y + 2, 10, 1, sh(c, 1.3)); box(q, x, y + 13, 18, 5, sh(c, .9)); R(q, x + 2, y + 18, 2, 13, PAL.wood[0]); R(q, x + 14, y + 18, 2, 13, PAL.wood[0]); } },
    snack_shelf: { n: '간식 선반', c: 'pantry', w: 40, h: 42, f(q, x, y) { const r = rng(77), SN = ['#e8b84a', '#d84a4a', '#4a9ad8', '#f2efe8', '#8a5a3a', '#5ac46a']; for (let s = 0; s < 3; s++) { const yy = y + 12 + s * 14; R(q, x, yy, 40, 3, PAL.wood[1]); R(q, x, yy, 40, 1, PAL.wood[2]); let bx = x + 2; while (bx < x + 36) { const bw = 4 + Math.floor(r() * 4), bh = 5 + Math.floor(r() * 5), c = SN[Math.floor(r() * SN.length)]; if (bx + bw > x + 38) break; box(q, bx, yy - bh, bw, bh, c); bx += bw + 1; } } R(q, x + 2, y + 41, 2, 1, OL); } },
    sink: { n: '싱크대 수전', c: 'pantry', w: 36, h: 12, f(q, x, y) { inset(q, x, y + 8, 36, 4, '#a9b0b8'); R(q, x + 16, y, 3, 9, '#c9cdd2'); R(q, x + 16, y, 9, 2, '#c9cdd2'); R(q, x + 23, y + 2, 2, 2, '#c9cdd2'); R(q, x + 12, y + 6, 3, 2, '#8a9099'); R(q, x + 20, y + 6, 3, 2, '#8a9099'); } },
    toaster: { n: '토스터', c: 'pantry', w: 18, h: 12, f(q, x, y) { box(q, x, y + 2, 18, 10, '#c8b8a0'); R(q, x + 3, y + 1, 5, 2, '#3a3a40'); R(q, x + 10, y + 1, 5, 2, '#3a3a40'); R(q, x + 16, y + 6, 2, 3, '#3a3a40'); } },
    cup_dispenser: { n: '종이컵 디스펜서', c: 'pantry', w: 10, h: 26, f(q, x, y) { box(q, x, y, 10, 26, '#c9cdd2'); inset(q, x + 2, y + 2, 6, 18, '#e8e4dc'); for (let i = 0; i < 6; i++) R(q, x + 3, y + 3 + i * 3, 4, 1, '#c8c2b6'); R(q, x + 2, y + 22, 6, 3, '#f2efe8'); } },
    trash_bin: { n: '분리수거함', c: 'pantry', w: 30, h: 24, f(q, x, y) { for (const [dx, c] of [[0, '#4a8ac8'], [10, '#5ab45a'], [20, '#e8b84a']]) { box(q, x + dx, y + 2, 10, 22, c); R(q, x + dx + 2, y, 6, 3, sh(c, .8)); R(q, x + dx + 3, y + 8, 4, 4, '#f2efe8'); } shadow(q, x, y + 24, 30); } },
    menu_board: { n: '간식 메뉴판', c: 'pantry', w: 36, h: 26, f(q, x, y) { box(q, x, y, 36, 26, PAL.wood[0]); inset(q, x + 2, y + 2, 32, 22, '#2a3a30'); for (let i = 0; i < 4; i++) { R(q, x + 5, y + 6 + i * 4, 3, 2, ['#f2efe8', '#FFD582', '#FF8A4D', '#B1ED73'][i]); R(q, x + 10, y + 6 + i * 4, 12 + (i * 5) % 10, 1, '#c8d0c8'); } } },

    /* --- 실내 장식 15 --- */
    plant_small: { n: '작은 화분', c: 'decor', w: 16, h: 20, f(q, x, y) { box(q, x + 3, y + 10, 10, 10, '#c86a3a'); R(q, x + 3, y + 10, 10, 2, '#a85430'); for (const [dx, dy, c] of [[2, 4, '#3d7a4a'], [6, 0, '#4f9a5a'], [9, 3, '#3d7a4a'], [4, 6, '#62C65A'], [8, 6, '#4f9a5a']]) { R(q, x + dx, y + dy, 4, 5, c); px(q, x + dx + 1, y + dy, sh(c, 1.3)); } } },
    plant_big: { n: '대형 화분', c: 'decor', w: 34, h: 66, f(q, x, y) { box(q, x + 7, y + 46, 20, 20, '#d8d0c0'); R(q, x + 7, y + 46, 20, 3, '#b8ae9a'); R(q, x + 9, y + 50, 1, 14, '#f2ece2'); R(q, x + 16, y + 20, 2, 27, '#5a4a2a'); shadow(q, x + 6, y + 66, 22); } },
    plant_hang: { n: '행잉 화분', c: 'decor', w: 18, h: 34, f(q, x, y) { R(q, x + 8, y, 1, 14, '#5a4a3a'); box(q, x + 3, y + 13, 12, 8, '#e8dcc4'); for (let i = 0; i < 5; i++) { const dx = 2 + i * 3, L = 6 + (i * 7) % 9; for (let k = 0; k < L; k++) px(q, x + dx + (k % 3 === 0 ? 1 : 0), y + 19 + k, k % 2 ? '#4f9a5a' : '#3d7a4a'); } } },
    frame_land: { n: '풍경 액자', c: 'decor', w: 32, h: 24, f(q, x, y) { box(q, x, y, 32, 24, PAL.gold[0]); inset(q, x + 3, y + 3, 26, 18, '#9ac8e0'); R(q, x + 3, y + 12, 26, 9, '#5a9a5a'); for (let i = 0; i < 26; i++) R(q, x + 3 + i, y + 9 + Math.round(3 * Math.abs(Math.sin(i / 4))), 1, 4, '#3d7a4a'); R(q, x + 20, y + 5, 4, 4, '#FFF0BE'); } },
    frame_port: { n: '사옥 그림 액자', c: 'decor', w: 22, h: 28, f(q, x, y) { box(q, x, y, 22, 28, PAL.frame[1]); inset(q, x + 3, y + 3, 16, 22, '#e8dcc4'); R(q, x + 6, y + 9, 4, 14, '#4a5a8a'); R(q, x + 10, y + 6, 5, 17, '#3a4a7a'); R(q, x + 15, y + 12, 2, 11, '#4a5a8a'); R(q, x + 5, y + 22, 12, 2, PAL.gold[0]); } },
    wall_clock: { n: '벽시계', c: 'decor', w: 24, h: 24, f(q, x, y) { for (let j = 0; j < 24; j++) for (let i = 0; i < 24; i++) { const d = Math.hypot(i - 11.5, j - 11.5); if (d < 12) px(q, x + i, y + j, d > 10.5 ? OL : d > 9 ? PAL.wood[1] : '#f6f0e0'); } for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; px(q, x + 11.5 + Math.sin(a) * 7.5, y + 11.5 - Math.cos(a) * 7.5, k % 3 ? '#8a7a6a' : OL); } } },
    pendant: { n: '펜던트 조명', c: 'decor', w: 22, h: 16, f() {} },
    curtain: { n: '커튼', c: 'decor', w: 16, h: 84, f() {} },
    blinds: { n: '블라인드', c: 'decor', w: 0, h: 0, f() {} },
    rug: { n: '바닥 러그', c: 'decor', w: 150, h: 14, f(q, x, y) { R(q, x, y, 150, 14, '#7a2f2f'); R(q, x + 2, y + 2, 146, 10, '#a8443a'); for (let i = 0; i < 146; i += 4) { px(q, x + 2 + i, y + 6, '#E5AC55'); px(q, x + 3 + i, y + 7, '#E5AC55'); } R(q, x + 4, y + 3, 142, 1, '#c86a4a'); R(q, x + 4, y + 10, 142, 1, '#5a1f1f'); } },
    vase: { n: '꽃병', c: 'decor', w: 12, h: 20, f(q, x, y) { box(q, x + 3, y + 10, 7, 10, '#4a7ac8'); R(q, x + 4, y + 11, 1, 7, '#8ab0e8'); for (const [dx, dy, c] of [[2, 2, '#ff8aa0'], [6, 0, '#FFD582'], [8, 3, '#ff6a6a'], [4, 5, '#f2efe8']]) { R(q, x + dx, y + dy, 3, 3, c); px(q, x + dx + 1, y + dy + 3, '#3d7a4a'); R(q, x + dx + 1, y + dy + 4, 1, 4, '#3d7a4a'); } } },
    ceiling_lamp: { n: '천장 형광등', c: 'decor', w: 44, h: 6, f(q, x, y) { box(q, x, y, 44, 6, '#e8e4dc'); R(q, x + 3, y + 3, 38, 2, '#fffaf0'); } },
    sconce: { n: '벽 조명', c: 'decor', w: 12, h: 14, f(q, x, y) { R(q, x + 5, y + 8, 2, 6, PAL.gold[0]); box(q, x + 1, y, 10, 9, '#f6e6c0'); R(q, x + 3, y + 2, 6, 5, '#FFF0BE'); } },
    window: { n: '창문', c: 'decor', w: 0, h: 0, f() {} },
    globe: { n: '지구본', c: 'decor', w: 16, h: 22, f(q, x, y) { for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) { const d = Math.hypot(i - 6.5, j - 6.5); if (d < 7) px(q, x + 1 + i, y + j, ((i * 3 + j * 5) % 11 < 4) ? '#5a9a5a' : d > 5.8 ? '#2f5a8a' : '#4a8ac8'); } R(q, x + 7, y + 14, 2, 4, PAL.gold[0]); box(q, x + 2, y + 18, 12, 4, PAL.wood[0]); } },

    /* --- 업무 장식 10 --- */
    company_logo: { n: '지력상사 사명판', c: 'biz', w: 84, h: 24, f(q, x, y) { box(q, x, y, 84, 24, '#1f2a4a'); R(q, x + 2, y + 2, 80, 1, '#34406a'); for (const [dx, h2] of [[0, 10], [6, 14], [12, 8]]) { R(q, x + 6 + dx, y + 17 - h2, 5, h2, '#7a8ac8'); R(q, x + 6 + dx, y + 17 - h2, 1, h2, '#aab6e8'); for (let k = 2; k < h2 - 1; k += 3) px(q, x + 8 + dx, y + 17 - h2 + k, '#FFD582'); } R(q, x + 4, y + 17, 20, 2, PAL.gold[0]); R(q, x + 4, y + 17, 20, 1, PAL.gold[1]); } },
    chart_screen: { n: '프레젠테이션 화면', c: 'biz', w: 112, h: 80, f(q, x, y) { R(q, x - 2, y - 4, 116, 5, '#3a3a40'); box(q, x, y, 112, 76, '#f6f4ee'); R(q, x + 4, y + 4, 104, 8, '#2f5a8a'); R(q, x + 6, y + 6, 40, 3, '#e8eef8'); R(q, x + 8, y + 66, 96, 1, '#8a8f99'); R(q, x + 8, y + 18, 1, 48, '#8a8f99'); R(q, x + 54, y + 76, 4, 4, '#3a3a40'); } },
    bar_poster: { n: '실적 포스터', c: 'biz', w: 24, h: 32, f(q, x, y) { box(q, x, y, 24, 32, '#f2ece0'); R(q, x + 3, y + 3, 18, 4, '#c84a3a'); for (let i = 0; i < 4; i++) { const hh = 6 + i * 4; R(q, x + 4 + i * 4, y + 28 - hh, 3, hh, ['#4588D7', '#62C65A', '#E5AC55', '#CC5539'][i]); } R(q, x + 3, y + 28, 18, 1, '#5a5a5a'); } },
    calendar: { n: '벽 달력', c: 'biz', w: 22, h: 28, f(q, x, y) { box(q, x, y + 2, 22, 26, '#fbf6ec'); R(q, x + 1, y + 3, 20, 6, '#c84a3a'); R(q, x + 5, y, 2, 4, '#5a5a5a'); R(q, x + 15, y, 2, 4, '#5a5a5a'); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) px(q, x + 3 + i * 4, y + 12 + j * 4, i === 4 ? '#c84a3a' : '#5a5a5a'); R(q, x + 10, y + 19, 3, 3, 'rgba(200,74,58,.0)'); px(q, x + 11, y + 20, '#c84a3a'); } },
    memo_board: { n: '코르크 메모판', c: 'biz', w: 42, h: 30, f(q, x, y) { box(q, x, y, 42, 30, PAL.wood[1]); inset(q, x + 2, y + 2, 38, 26, '#c8a070'); dither(q, x + 3, y + 3, 36, 24, '#b88a5a', 3); for (const [dx, dy, c] of [[4, 4, '#f2e08a'], [16, 6, '#ff9aa8'], [28, 4, '#9ad8f2'], [8, 16, '#B1ED73'], [22, 17, '#f2efe8']]) { R(q, x + dx, y + dy, 10, 8, c); R(q, x + dx + 2, y + dy + 3, 6, 1, sh(c, .7)); px(q, x + dx + 4, y + dy, '#c84a3a'); } } },
    doc_stack: { n: '서류 더미', c: 'biz', w: 22, h: 12, f(q, x, y) { for (let i = 0; i < 4; i++) { box(q, x + (i % 2), y + 9 - i * 3, 20, 4, i === 2 ? '#f2e08a' : '#f6f2e8'); } R(q, x + 4, y, 8, 2, '#c84a3a'); } },
    plaque: { n: '공로 표창패', c: 'biz', w: 22, h: 18, f(q, x, y) { box(q, x, y, 22, 18, PAL.wood[0]); inset(q, x + 3, y + 3, 16, 12, PAL.gold[0]); R(q, x + 5, y + 5, 12, 1, PAL.gold[2]); R(q, x + 6, y + 8, 10, 1, PAL.wood[0]); R(q, x + 6, y + 11, 8, 1, PAL.wood[0]); } },
    safety_poster: { n: '안전 제일 포스터', c: 'biz', w: 24, h: 32, f(q, x, y) { box(q, x, y, 24, 32, '#f2e08a'); R(q, x + 2, y + 2, 20, 6, '#2f7a3a'); R(q, x + 9, y + 12, 6, 14, '#2f7a3a'); R(q, x + 5, y + 16, 14, 6, '#2f7a3a'); R(q, x + 2, y + 28, 20, 2, '#2f7a3a'); } },
    schedule_board: { n: '일정 화이트보드', c: 'biz', w: 54, h: 34, f(q, x, y) { box(q, x, y, 54, 34, '#c9cdd2'); inset(q, x + 2, y + 2, 50, 28, '#fbfbf8'); for (let i = 1; i < 5; i++) R(q, x + 2 + i * 10, y + 4, 1, 24, '#c8ccd4'); for (let j = 1; j < 3; j++) R(q, x + 4, y + 2 + j * 9, 46, 1, '#c8ccd4'); for (const [i, j, c] of [[0, 0, '#4588D7'], [2, 1, '#CC5539'], [3, 0, '#62C65A'], [1, 2, '#E5AC55']]) R(q, x + 4 + i * 10, y + 5 + j * 9, 8, 3, c); R(q, x + 8, y + 30, 38, 2, '#9aa0a8'); } },
    trophy: { n: '트로피', c: 'biz', w: 12, h: 18, f(q, x, y) { R(q, x + 1, y, 10, 7, PAL.gold[0]); R(q, x + 2, y + 1, 3, 5, PAL.gold[2]); R(q, x - 1, y + 1, 2, 4, PAL.gold[0]); R(q, x + 11, y + 1, 2, 4, PAL.gold[0]); R(q, x + 5, y + 7, 2, 5, PAL.gold[0]); box(q, x + 2, y + 12, 8, 6, PAL.wood[0]); } },

    /* --- 추가(배관 · 전선 · 안전 · 사무용품) --- */
    pipes: { n: '천장 배관', c: 'extra', w: 0, h: 0, f(q, x, y, o) { const w2 = o.w || 200; R(q, x, y, w2, 6, '#6a737e'); R(q, x, y + 1, w2, 1, '#9aa3ae'); R(q, x, y + 5, w2, 1, '#4a525c'); for (let i = 20; i < w2; i += 40) { R(q, x + i, y - 1, 4, 8, '#545c66'); } } },
    cable_tray: { n: '케이블 트레이', c: 'extra', w: 0, h: 0, f(q, x, y, o) { const w2 = o.w || 200; R(q, x, y, w2, 4, '#3a3e46'); for (let i = 0; i < w2; i += 3) R(q, x + i, y + 1, 1, 2, ['#c84a3a', '#4588D7', '#e8d84a', '#62C65A'][(i / 3) % 4]); } },
    extinguisher: { n: '소화기', c: 'extra', w: 10, h: 22, f(q, x, y) { box(q, x + 1, y + 5, 9, 17, '#c8322a'); R(q, x + 3, y + 7, 1, 12, '#e86a5a'); R(q, x + 3, y + 1, 5, 4, '#3a3a40'); R(q, x + 7, y + 2, 3, 2, '#3a3a40'); box(q, x + 2, y + 12, 7, 5, '#f2efe8'); } },
    binders: { n: '바인더 꽂이', c: 'extra', w: 26, h: 16, f(q, x, y) { for (let i = 0; i < 5; i++) { const c = ['#2f5a8a', '#c84a3a', '#3d7a4a', '#c9a043', '#6a4a8a'][i]; box(q, x + i * 5, y, 5, 16, c); R(q, x + i * 5 + 1, y + 4, 3, 3, '#f2efe8'); } } },
    warn_sign: { n: '고압 주의 표지', c: 'extra', w: 18, h: 16, f(q, x, y) { for (let j = 0; j < 16; j++) { const half = Math.floor(j * .58); R(q, x + 9 - half, y + j, half * 2 + 1, 1, j > 13 || Math.abs(half) === Math.floor(j * .58) && (j < 2) ? OL : '#f2d24a'); } R(q, x + 8, y + 5, 2, 6, OL); R(q, x + 8, y + 12, 2, 2, OL); } },
    coat_hook: { n: '벽 옷걸이 후크', c: 'extra', w: 30, h: 10, f(q, x, y) { box(q, x, y, 30, 5, PAL.wood[1]); for (let i = 0; i < 3; i++) { R(q, x + 5 + i * 10, y + 4, 2, 5, PAL.gold[0]); R(q, x + 5 + i * 10, y + 8, 4, 2, PAL.gold[0]); } } }
  };
  const put = (q, id, x, y, o) => { USED.add(id); PROPS[id].f(q, Math.round(x), Math.round(y), o || {}); };

  /* ---------- 공통 벽 · 바닥 ---------- */
  function wallpaper(q, base, stripe, r) {
    R(q, 0, 0, W, WALL_B, base);
    for (let x = 0; x < W; x += 12) { R(q, x, 9, 1, WALL_B - 9, stripe); }
    for (let y = 18; y < WALL_B; y += 16) for (let x = 6 + (y / 16 % 2) * 6; x < W; x += 12) { px(q, x, y, stripe); px(q, x - 1, y + 1, stripe); px(q, x + 1, y + 1, stripe); px(q, x, y + 2, stripe); }
    for (let i = 0; i < 260; i++) px(q, Math.floor(r() * W), 9 + Math.floor(r() * (WALL_B - 9)), sh(base, .96));
  }
  function ceiling(q, c) { R(q, 0, 0, W, 9, c); R(q, 0, 7, W, 1, sh(c, .75)); R(q, 0, 8, W, 1, sh(c, .6)); R(q, 0, 2, W, 1, sh(c, 1.15)); }
  function baseboard(q, c) { R(q, 0, WALL_B, W, 7, c); R(q, 0, WALL_B, W, 1, sh(c, 1.3)); R(q, 0, WALL_B + 6, W, 1, sh(c, .6)); }
  function woodFloor(q, base, r) {
    R(q, 0, FLOOR, W, H - FLOOR, base);
    for (let row = 0, y = FLOOR; y < H; row++, y += 7) {
      R(q, 0, y, W, 1, PAL.floor[0]); let x = -((row * 37) % 60);
      while (x < W) { const L = 44 + Math.floor(r() * 30), c = r() < .3 ? sh(base, 1.08) : r() < .5 ? sh(base, .93) : base; R(q, x + 1, y + 1, L - 1, 6, c); R(q, x + 1, y + 1, L - 1, 1, sh(c, 1.12)); R(q, x + L, y + 1, 1, 6, PAL.floor[0]); grain(q, x + 2, y + 2, L - 3, 4, sh(c, .88), r, 3); x += L; }
    }
    for (let y = FLOOR; y < FLOOR + 10; y++) R(q, 0, y, W, 1, `rgba(36,26,23,${.22 - (y - FLOOR) * .022})`);
  }
  function tileFloor(q, a, b, sz) { for (let y = FLOOR; y < H; y += sz) for (let x = 0; x < W; x += sz) { const c = (x / sz + (y - FLOOR) / sz) % 2 ? a : b; R(q, x, y, sz, sz, c); R(q, x, y, sz, 1, sh(c, 1.08)); R(q, x, y, 1, sz, sh(c, 1.05)); } for (let y = FLOOR; y < FLOOR + 10; y++) R(q, 0, y, W, 1, `rgba(20,18,26,${.25 - (y - FLOOR) * .025})`); }
  function wainscot(q, top, c) { R(q, 0, top, W, WALL_B - top, c); for (let x = 0; x < W; x += 34) { inset(q, x + 3, top + 6, 28, WALL_B - top - 10, sh(c, .96)); R(q, x + 5, top + 8, 24, 1, sh(c, 1.1)); } R(q, 0, top - 3, W, 4, PAL.wood[0]); R(q, 0, top - 3, W, 1, PAL.wood[2]); }

  /* ---------- 창밖(야경 · 노을 · 저녁) — 창 불빛 위치는 움직임용으로 돌려줌 ---------- */
  function view(q, x, y, w, h, kind, r) {
    const sky = kind === 'sunset' ? ['#4a3a6a', '#a76172', '#e8905a', '#f2c070'] : kind === 'dusk' ? ['#3a3a6a', '#6a5a8a', '#a07a9a'] : [PAL.night[0], PAL.night[1], '#6a4a7a'];
    for (let j = 0; j < h; j++) { const f = j / h, k = Math.min(sky.length - 1, Math.floor(f * sky.length)); R(q, x, y + j, w, 1, sky[k]); }
    for (let j = 0; j < h; j += 2) dither(q, x, y + Math.floor(j), w, 1, 'rgba(255,255,255,.03)', 2);
    const lights = [];
    let bx = x - Math.floor(r() * 8);
    while (bx < x + w) {
      const bw = 8 + Math.floor(r() * 14), bh = Math.floor(h * (.25 + r() * .55)), by = y + h - bh, c = kind === 'sunset' ? '#3a2a4a' : r() < .5 ? '#1f1a33' : '#262040';
      const xs = Math.max(x, bx), xe = Math.min(x + w, bx + bw);
      if (xe > xs) { R(q, xs, by, xe - xs, bh, c); R(q, xs, by, xe - xs, 1, sh(c, 1.3)); for (let wy = by + 3; wy < y + h - 2; wy += 4) for (let wx = bx + 2; wx < bx + bw - 2; wx += 3) if (wx >= x && wx < x + w - 1 && r() < .42) { const lc = r() < .75 ? '#FFD582' : '#C1EFFF'; R(q, wx, wy, 2, 2, lc); lights.push([wx, wy, lc, r() * 10]); } }
      bx += bw + Math.floor(r() * 3);
    }
    return lights;
  }
  function windowFrame(q, x, y, w, h, c, bars) { const fr = (X, Y, WW, HH, col) => { R(q, X, Y, WW, 1, col); R(q, X, Y + HH - 1, WW, 1, col); R(q, X, Y, 1, HH, col); R(q, X + WW - 1, Y, 1, HH, col); }; fr(x - 3, y - 3, w + 6, h + 6, OL); fr(x - 2, y - 2, w + 4, h + 4, c); fr(x - 1, y - 1, w + 2, h + 2, c); R(q, x, y, w, 1, 'rgba(20,16,30,.5)'); R(q, x, y, 1, h, 'rgba(20,16,30,.4)'); R(q, x - 2, y - 2, w + 4, 1, sh(c, 1.25)); for (const bx of bars || [w / 2]) R(q, x + bx - 1, y, 2, h, c); R(q, x, y + Math.floor(h / 2) - 1, w, 2, c); R(q, x - 4, y + h + 2, w + 8, 3, sh(c, 1.1)); R(q, x - 4, y + h + 5, w + 8, 1, sh(c, .7)); }

  /* ---------- 방 5종: 정적 배경(미리 그림) + 움직이는 것(anim) ---------- */
  function room(id) {
    const cv = typeof document !== 'undefined' ? document.createElement('canvas') : null; if (!cv) return null;
    cv.width = W; cv.height = H; const q = cv.getContext('2d'); q.imageSmoothingEnabled = false;
    const r = rng({ A: 11, B: 23, C: 37, D: 41, E: 53 }[id]), anims = [], texts = [], lightsAll = [];
    const A = (name, fn) => anims.push({ name, fn }); USED.add('wall_ac');
    if (id === 'A') {
      /* 기본 빈티지 사무실: 크림 벽지 · 목재 몰딩 · 창 2(저녁 야경) · 벽시계 · 액자 · 낮은 캐비닛 · 화분 */
      wallpaper(q, PAL.wall[1], PAL.wall[0], r); ceiling(q, PAL.wall[2]); wainscot(q, 136, PAL.wood[1]); baseboard(q, PAL.wood[0]); woodFloor(q, PAL.floor[1], r);
      const L1 = view(q, 24, 44, 78, 74, 'night', r), L2 = view(q, 324, 44, 78, 74, 'night', r); lightsAll.push(...L1, ...L2);
      windowFrame(q, 24, 44, 78, 74, PAL.wood[2]); windowFrame(q, 324, 44, 78, 74, PAL.wood[2]);
      put(q, 'frame_land', 286, 92); put(q, 'frame_port', 116, 96); put(q, 'thermostat', 282, 40); put(q, 'calendar', 136, 104);
      put(q, 'file_cabinet', 4, 140); put(q, 'low_cabinet', 176, 172); put(q, 'printer', 182, 154); put(q, 'plant_small', 226, 154); put(q, 'doc_stack', 206, 166); put(q, 'coat_rack', 300, 134); put(q, 'drawer_unit', 46, 174); put(q, 'rug', 138, 232); put(q, 'wall_speaker', 112, 18);
      put(q, 'plant_big', 384, 140); put(q, 'stand_fan', 344, 142); put(q, 'binders', 182, 146); put(q, 'mug_set', 236, 166); put(q, 'sconce', 154, 86); put(q, 'sconce', 260, 86);
      USED.add('curtain'); USED.add('window'); USED.add('wall_clock'); USED.add('ceiling_lamp');
      A('도시 불빛', (g, t) => blink(g, L1.concat(L2), t));
      A('커튼', (g, t, s) => { curtain(g, 14, 38, t, s.wind, '#a8443a'); curtain(g, 98, 38, t + 1, s.wind, '#a8443a', true); curtain(g, 314, 38, t + 2, s.wind, '#a8443a'); curtain(g, 398, 38, t + 3, s.wind, '#a8443a', true); });
      A('벽시계 초침', (g, t) => clock(g, 122, 52, t));
      A('천장 조명', (g, t) => { PROPS.ceiling_lamp.f(g, 60, 9, {}); PROPS.ceiling_lamp.f(g, 322, 9, {}); });
      A('선풍기', (g, t) => fan(g, 344, 142, t));
      A('프린터 출력', (g, t) => { const k = (t % 6) / 6; if (k < .4) { const n = Math.floor(k * 25); R(g, 188, 166 - Math.min(n, 8), 26, Math.min(n, 8), '#fbf9f2'); R(g, 188, 166 - Math.min(n, 8), 26, 1, '#e8e4dc'); } px(g, 213, 161, Math.floor(t * 2) % 2 ? '#62C65A' : '#2a5a2a'); });
      A('화분 잎', (g, t, s) => bigLeaves(g, 384, 140, t, s.wind));
      A('전원등', (g, t) => { px(g, 287, 45, Math.floor(t * 1.5) % 2 ? '#62C65A' : '#337A43'); });
    }
    if (id === 'B') {
      /* 사내 회의실: 프레젠테이션 화면 · 책장 · 회의 테이블 · 의자 · 펜던트 조명 · 서류 · 사명판 · 창 + 노을 */
      wallpaper(q, '#e2cfae', '#d2bc96', r); ceiling(q, '#a88e68'); wainscot(q, 146, PAL.wood[0]); baseboard(q, PAL.frame[1]); woodFloor(q, sh(PAL.floor[1], .9), r);
      const L1 = view(q, 300, 42, 104, 84, 'sunset', r); lightsAll.push(...L1); windowFrame(q, 300, 42, 104, 84, PAL.wood[1], [35, 69]);
      put(q, 'chart_screen', 18, 40); put(q, 'company_logo', 171, 112); put(q, 'bookshelf', 360, 112, { seed: 5 }); put(q, 'projector', 202, 9); put(q, 'plant_small', 342, 126); put(q, 'plaque', 140, 112); put(q, 'safety_poster', 268, 96); put(q, 'wall_tv', 150, 140);
      put(q, 'trophy', 382, 100); put(q, 'globe', 396, 96); put(q, 'low_cabinet', 270, 172);
      for (let i = 0; i < 5; i++) put(q, 'meeting_chair', 46 + i * 34, 180, { c: '#3d3a44' });
      put(q, 'meeting_table', 34, 196); put(q, 'doc_stack', 70, 190); put(q, 'doc_stack', 140, 190); put(q, 'desk_phone', 176, 192); put(q, 'laptop', 104, 184); put(q, 'vase', 280, 160);
      USED.add('pendant'); USED.add('window');
      texts.push({ s: '지력상사', x: 222, y: 124, sz: 8.5, c: '#FFD582' }, { s: 'JIRYEOK', x: 222, y: 131.5, sz: 4.2, c: '#aab6e8' });
      A('노을 변화', (g, t) => sunset(g, 300, 42, 104, 84, t));
      A('구름', (g, t) => clouds(g, 300, 42, 104, 40, t, '#f2b88a'));
      A('발표 화면 변화', (g, t) => bars(g, 18, 40, t));
      A('펜던트 흔들림', (g, t, s) => { pendant(g, 92, t, s.wind); pendant(g, 330, t + 1.3, s.wind); });
      A('바닥 그림자', (g, t, s) => { for (const [x0, ph] of [[92, 0], [330, 1.3]]) { const sw = Math.sin((t + ph) * 1.6) * (1 + s.wind * 2); R(g, x0 - 14 + sw * 2, 238, 28, 2, 'rgba(36,26,23,.14)'); } });
      A('PC 화면', (g, t) => screenGlow(g, 107, 186, 16, 8, t));
    }
    if (id === 'C') {
      /* 탕비실 · 휴게: 자판기 · 커피 머신 · 정수기 · 소형 냉장고 · 수납장 · 원형 테이블 · 머그 · 의자 */
      R(q, 0, 0, W, WALL_B, '#efe7d6'); for (let y = 9; y < 132; y += 10) for (let x = (y / 10 % 2) * 5; x < W; x += 10) { R(q, x, y, 10, 10, '#f4eee0'); R(q, x, y, 10, 1, '#d8ceb8'); R(q, x, y, 1, 10, '#d8ceb8'); }
      ceiling(q, PAL.wall[2]); wainscot(q, 136, '#7a8a6a'); baseboard(q, PAL.wood[0]); tileFloor(q, '#a98a6a', '#8f7258', 12);
      const L1 = view(q, 22, 44, 66, 62, 'dusk', r); lightsAll.push(...L1); windowFrame(q, 22, 44, 66, 62, '#f2ece0');
      put(q, 'vending', 366, 102); put(q, 'water_dispenser', 336, 146); put(q, 'counter', 118, 166); put(q, 'sink', 190, 156); put(q, 'coffee_machine', 128, 138); put(q, 'microwave', 160, 150); put(q, 'kettle', 232, 154); put(q, 'toaster', 252, 156);
      put(q, 'mini_fridge', 290, 164); put(q, 'snack_shelf', 196, 92); put(q, 'cup_dispenser', 248, 104); put(q, 'menu_board', 110, 92); put(q, 'memo_board', 272, 96); put(q, 'trash_bin', 4, 182);
      put(q, 'cafe_chair', 32, 176, { c: '#6a8a5a' }); put(q, 'round_table', 50, 180); put(q, 'cafe_chair', 98, 176, { c: '#c8784a' }); put(q, 'mug_set', 62, 174); put(q, 'plant_hang', 98, 9); 
      put(q, 'stool', 268, 184); put(q, 'extinguisher', 322, 176);
      USED.add('pendant'); USED.add('window');
      A('자판기 조명', (g, t) => { const f = .55 + .45 * Math.abs(Math.sin(t * 2.3)) * (Math.floor(t * 7) % 11 ? 1 : .3); R(g, 371, 110, 30, 64, `rgba(255,245,210,${.08 + .1 * f})`); R(g, 368, 104, 46, 2, `rgba(255,220,160,${.3 * f})`); });
      A('커피 증기 1', (g, t) => steam(g, 141, 136, t));
      A('커피 증기 2', (g, t) => steam(g, 68, 172, t + .7, 1));
      A('정수기 물방울', (g, t) => { const k = (t * 1.2) % 1; if (k < .6) px(g, 343, 175 + Math.floor(k * 10), '#7BC7EF'); });
      A('펜던트 흔들림', (g, t, s) => pendant(g, 74, t, s.wind));
      A('화분 잎', (g, t, s) => { const d = Math.round(Math.sin(t * 2.4) * (.5 + s.wind)); for (let i = 0; i < 5; i++) px(g, 101 + i * 3 + d, 50 + (i * 5) % 7, '#62C65A'); });
      A('도시 불빛', (g, t) => blink(g, L1, t));
    }
    if (id === 'D') {
      /* 서버실 · 전산실: 어두운 금속 벽 · 벽돌 · 서버 랙 4 · 냉각 장치 · 전산 PC · 배관 · 배선 */
      R(q, 0, 0, W, WALL_B, '#2f3440'); for (let x = 0; x < W; x += 30) { inset(q, x + 1, 10, 28, 100, '#353b48'); for (const yy of [14, 104]) { px(q, x + 4, yy, '#5a6272'); px(q, x + 26, yy, '#5a6272'); } }
      for (let y = 112; y < WALL_B; y += 6) for (let x = ((y / 6) % 2) * 9; x < W; x += 18) { R(q, x, y, 17, 5, r() < .5 ? '#4a2f2a' : '#553630'); R(q, x, y, 17, 1, '#6a443a'); }
      ceiling(q, '#23272f'); baseboard(q, '#1d2027');
      for (let y = FLOOR; y < H; y += 17) for (let x = 0; x < W; x += 17) { box(q, x, y, 17, 17, '#7a808a', '#4a4f58'); for (let k = 0; k < 9; k++) px(q, x + 4 + (k % 3) * 4, y + 4 + Math.floor(k / 3) * 4, '#5a5f68'); }
      for (let y = FLOOR; y < FLOOR + 10; y++) R(q, 0, y, W, 1, `rgba(10,12,16,${.3 - (y - FLOOR) * .03})`);
      put(q, 'pipes', 0, 12, { w: W }); put(q, 'cable_tray', 0, 22, { w: W });
      for (let i = 0; i < 2; i++) put(q, 'server_rack', 4 + i * 44, 94); for (let i = 0; i < 2; i++) put(q, 'server_rack', 336 + i * 44, 94);
      put(q, 'cooling_unit', 284, 120); put(q, 'desk_wood', 112, 170); put(q, 'crt_pc', 118, 136); put(q, 'router', 160, 162); put(q, 'ups', 214, 178); put(q, 'warn_sign', 98, 116); put(q, 'extinguisher', 248, 182); put(q, 'office_chair', 150, 170, { c: '#3a3f4a' }); put(q, 'schedule_board', 160, 92);
      put(q, 'locker', 242, 130, {}); USED.add('ceiling_lamp');
      A('서버 LED', (g, t) => { for (const x0 of [4, 48, 336, 380]) for (let i = 0; i < 12; i++) { const yy = 94 + 6 + i * 8.5 + 3; for (let k = 0; k < 3; k++) { const on = Math.sin(t * (3 + k * 2.1 + i * .7) + x0 + i * 1.7 + k) > .1; px(g, x0 + 26 + k * 3, Math.round(yy), on ? (k === 2 ? '#FF8A4D' : '#62C65A') : '#20402a'); } } });
      A('냉각팬', (g, t) => coolFan(g, 308, 164, t));
      A('PC 화면', (g, t) => crt(g, 124, 139, t));
      A('천장 조명', (g, t) => { const f = Math.floor(t * 9) % 37 === 0 ? .35 : 1; for (const x0 of [70, 300]) { R(g, x0, 9, 50, 4, '#d8e0e8'); R(g, x0 + 2, 11, 46, 1, `rgba(230,250,255,${f})`); R(g, x0 - 10, 13, 70, 16, `rgba(180,220,255,${.05 * f})`); } });
      A('전원등', (g, t) => { px(g, 222, 184, Math.floor(t * 2) % 2 ? '#62C65A' : '#2a5a2a'); px(g, 175, 166, Math.floor(t * 5) % 2 ? '#FFD582' : '#5a4a2a'); });
    }
    if (id === 'E') {
      /* 창가 야경 사무실: 대형 통유리 · 보라 도시 야경 · 책상 · 노트북 · 스탠드 조명 · 원목 바닥 · 블라인드 · 대형 화분 */
      R(q, 0, 0, W, 90, '#cbb795'); for (let x = 0; x < W; x += 12) R(q, x, 9, 1, 81, '#bda886'); ceiling(q, '#9a8466'); R(q, 0, 86, W, 4, PAL.wood[0]);
      const L1 = view(q, 0, 90, W, 108, 'night', r); lightsAll.push(...L1);
      for (let x = 0; x <= W; x += 71) { R(q, x - 2, 90, 4, 108, '#3a3540'); R(q, x - 1, 90, 1, 108, '#5a5560'); } R(q, 0, 90, W, 2, '#3a3540'); baseboard(q, '#3a3540'); woodFloor(q, PAL.floor[2], r);
      put(q, 'desk_wood', 26, 170); put(q, 'laptop', 40, 152); put(q, 'desk_lamp', 78, 144); put(q, 'office_chair', 62, 172, { c: '#5a3a3a' }); put(q, 'plant_big', 386, 140); put(q, 'plant_big', 6, 140); put(q, 'partition', 296, 158); put(q, 'side_table', 244, 178); put(q, 'vase', 252, 160); put(q, 'sofa', 150, 176);
      put(q, 'wall_speaker', 112, 30); put(q, 'sconce', 110, 50); put(q, 'sconce', 304, 50); put(q, 'coat_hook', 340, 54); put(q, 'bar_poster', 76, 40); put(q, 'frame_land', 316, 36);
      USED.add('blinds'); USED.add('window');
      A('도시 불빛', (g, t) => blink(g, L1, t));
      A('구름', (g, t) => clouds(g, 0, 92, W, 30, t, '#6a5a8a'));
      A('블라인드', (g, t) => blinds(g, 142, 90, 142, 108, .45 + .08 * Math.sin(t * .4)));
      A('PC 화면', (g, t) => screenGlow(g, 45, 154, 18, 10, t));
      A('스탠드 빛', (g, t) => { for (let j = 0; j < 14; j++) R(g, 82 - j * .6, 155 + j, 12 + j * 1.2, 1, `rgba(255,240,190,${.16 - j * .01})`); });
      A('화분 잎', (g, t, s) => { bigLeaves(g, 386, 140, t, s.wind); bigLeaves(g, 6, 140, t + 1, s.wind); });
    }
    return { cv, anims, texts, lights: lightsAll };
  }

  /* ---------- 움직이는 것들(프레임마다) ---------- */
  function blink(g, L, t) { for (const [x, y, c, ph] of L) { const k = Math.sin(t * .7 + ph * 3.1); if (k < -.86) R(g, x, y, 2, 2, '#1a1528'); else if (k > .93) R(g, x, y, 2, 2, '#fffbe8'); } }
  function curtain(g, x, y, t, wind, c, flip) { for (let j = 0; j < 84; j++) { const sw = Math.round(Math.sin(t * 1.3 + j / 14) * (j / 84) * (1 + wind * 3)); for (let i = 0; i < 12; i++) { const fold = Math.sin((i + (flip ? 3 : 0)) / 12 * Math.PI * 3) > 0; R(g, x + i + sw - (flip ? 0 : 0), y + j, 1, 1, fold ? c : sh(c, .78)); } } R(g, x - 2, y - 2, 16, 3, PAL.wood[0]); }
  function clock(g, x, y, t) { PROPS.wall_clock.f(g, x, y, {}); const cx = x + 11.5, cy = y + 11.5, s = (t % 60) / 60 * Math.PI * 2, m = .35 * Math.PI * 2, hh = (5.83 / 12) * Math.PI * 2; for (let k = 0; k < 6; k++) px(g, cx + Math.sin(hh) * k * .8, cy - Math.cos(hh) * k * .8, OL); for (let k = 0; k < 8; k++) px(g, cx + Math.sin(m) * k, cy - Math.cos(m) * k, OL); for (let k = 0; k < 9; k++) px(g, cx + Math.sin(s) * k, cy - Math.cos(s) * k, '#c84a3a'); px(g, cx, cy, OL); }
  function fan(g, x, y, t) { PROPS.stand_fan.f(g, x, y, {}); const cx = x + 14, cy = y + 13, a = t * 18; for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const d = Math.hypot(i, j); if (d > 12.4) continue; if (d > 11.2) { px(g, cx + i, cy + j, '#8a9099'); continue; } const ang = Math.atan2(j, i) - a, blade = Math.cos(ang * 3) > .35; if (d < 2.5) px(g, cx + i, cy + j, '#5a6068'); else if (blade) px(g, cx + i, cy + j, d > 8 ? '#8fc4e8' : '#b8daf0'); else if ((i + j) % 3 === 0) px(g, cx + i, cy + j, 'rgba(160,170,180,.5)'); } }
  function bigLeaves(g, x, y, t, wind) { const L = [[17, 2, -1], [9, 10, -1], [24, 9, 1], [6, 22, -1], [26, 21, 1], [13, 30, -1], [22, 33, 1], [15, 16, 1]]; L.forEach(([lx, ly, d], i) => { const sw = Math.round(Math.sin(t * (1.6 + i * .2) + i) * (.6 + wind * 1.8)); const c = i % 3 === 0 ? '#2f6a3a' : i % 3 === 1 ? '#3d7a4a' : '#4f9a5a'; const X = x + lx + sw, Y = y + ly; R(g, X - 3, Y, 7, 5, c); R(g, X - 2, Y - 1, 5, 7, c); R(g, X - 2, Y, 2, 1, sh(c, 1.35)); R(g, X + (d > 0 ? 3 : -4), Y + 2, 2, 2, c); px(g, X, Y + 3, sh(c, .7)); }); }
  function pendant(g, x, t, wind) { const sw = Math.sin(t * 1.6) * (1 + wind * 2.2); const L = 36; for (let k = 0; k < L; k++) px(g, x + sw * k / L, 9 + k, '#3a3530'); const X = Math.round(x + sw) - 10, Y = 9 + L; box(g, X, Y, 20, 9, '#2f5a4a'); R(g, X + 3, Y + 1, 14, 1, '#4f8a7a'); R(g, X + 4, Y + 9, 12, 2, '#FFF0BE'); R(g, X + 1, Y + 11, 18, 18, 'rgba(255,240,190,.06)'); }
  function sunset(g, x, y, w, h, t) { const k = (Math.sin(t * .25) + 1) / 2; R(g, x, y, w, h * .6, `rgba(255,170,110,${.05 + .1 * k})`); const sx = x + 60, sy = y + 50 + Math.round(k * 4); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) if (i * i + j * j < 37 && sy + j < y + h - 22) px(g, sx + i, sy + j, j < 0 ? '#ffe08a' : '#ffb870'); }
  function clouds(g, x, y, w, h, t, c) { for (let i = 0; i < 4; i++) { const cx = x + ((t * (3 + i) + i * 47) % (w + 60)) - 30, cy = y + 6 + (i * 11) % Math.max(8, h - 10); for (let k = 0; k < 5; k++) { const xx = Math.round(cx + k * 5), ww = 9 - Math.abs(k - 2) * 2; if (xx + ww < x || xx > x + w) continue; const xs = Math.max(x, xx), xe = Math.min(x + w, xx + ww); R(g, xs, cy - (k === 2 ? 2 : k % 2), xe - xs, 3 + (k === 2 ? 2 : 0), c); } } }
  function bars(g, x, y, t) { const k = Math.floor(t / 2.6) % 4; R(g, x + 10, y + 18, 96, 47, '#f6f4ee'); const H0 = [[14, 22, 30, 38, 26], [30, 18, 26, 40, 34], [10, 28, 20, 32, 44], [24, 34, 16, 28, 38]][k]; for (let i = 0; i < 5; i++) { const hh = H0[i], c = ['#4588D7', '#62C65A', '#E5AC55', '#CC5539', '#7a5ac8'][i]; R(g, x + 16 + i * 18, y + 66 - hh, 12, hh, c); R(g, x + 16 + i * 18, y + 66 - hh, 12, 1, sh(c, 1.4)); R(g, x + 27 + i * 18, y + 66 - hh, 1, hh, sh(c, .7)); } R(g, x + 6, y + 6, 40 + k * 8, 3, '#e8eef8'); R(g, x + 70, y + 6, 30, 3, '#FFD582'); }
  function steam(g, x, y, t, small) { for (let i = 0; i < (small ? 3 : 5); i++) { const k = ((t * .9 + i / 5) % 1), yy = y - Math.floor(k * (small ? 12 : 18)), xx = x + Math.round(Math.sin(k * 6 + i) * 2); if (k < .9) R(g, xx, yy, 2, 2, `rgba(250,250,250,${.5 * (1 - k)})`); } }
  function screenGlow(g, x, y, w, h, t) { R(g, x, y, w, h, '#20384a'); const k = Math.floor(t * 3) % 6; for (let j = 0; j < h - 2; j += 2) R(g, x + 1, y + 1 + j, Math.max(2, ((j * 7 + k * 3) % (w - 2))), 1, j / 2 === k % (h / 2) ? '#9ad8f2' : '#4a8ac8'); }
  function crt(g, x, y, t) { R(g, x, y, 24, 16, '#16281f'); for (let j = 0; j < 6; j++) { const L = (j * 5 + Math.floor(t * 4)) % 18; R(g, x + 2, y + 2 + j * 2, Math.max(2, L), 1, '#4fd06a'); } if (Math.floor(t * 2) % 2) R(g, x + 2 + ((Math.floor(t * 4) + 25) % 18), y + 12, 2, 1, '#b1ed73'); R(g, x, y + Math.floor(t * 20) % 16, 24, 1, 'rgba(120,255,160,.12)'); }
  function coolFan(g, x, y, t) { const a = t * 14; for (let j = -15; j <= 15; j++) for (let i = -15; i <= 15; i++) { const d = Math.hypot(i, j); if (d > 15.5) continue; const ang = Math.atan2(j, i) - a, blade = Math.cos(ang * 4) > .2; px(g, x + i, y + j, d < 3 ? '#3a3f48' : blade ? '#aab2bc' : '#4a525c'); } for (let i = -15; i <= 15; i += 3) R(g, x + i, y - 15, 1, 31, 'rgba(30,34,40,.55)'); }
  function blinds(g, x, y, w, h, k) { const n = Math.floor(h * k / 3); for (let i = 0; i < n; i++) { R(g, x, y + i * 3, w, 2, '#d8d2c6'); R(g, x, y + i * 3, w, 1, '#efeae0'); } R(g, x, y + n * 3, w, 3, '#b8b2a6'); for (const cx of [x + 20, x + w - 20]) R(g, cx, y, 1, n * 3 + 2, 'rgba(120,110,100,.6)'); }

  const props = () => Object.entries(PROPS).map(([id, p]) => ({ id, name: p.n, cat: p.c }));
  return { W, H, WALL_B, FLOOR, OL, PAL, sh, mix, R, px, box, inset, dither, rng, room, PROPS, USED, CAT, props, put };
})();
if (typeof module !== 'undefined') module.exports = AC_ART;
