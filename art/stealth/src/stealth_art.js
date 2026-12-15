/* 야간 경비 피하기(stealth) v6.5 — 2.5D 야간 사무실 도트(코드로 한 칸씩 그림). 칸 24×24, 그림 1px = 화면 1px(게임이 2배 해상도 캔버스에 그림).
   바닥 한 장 + 줄(행)마다 벽 · 가구 한 장(가구는 줄 단위로 잘라 Y 정렬), 움직이는 것(화면 · LED · 문 · 창밖)은 매 프레임 그 줄 위에 덧그림.
   작은 소품 일부는 「파티션 미로」의 소품 화가(MZ_ART.PROPS)를 읽기만 해서 빌려 쓰고(사용 기록은 원래대로 되돌림), 밤 색으로 덮음 */
const SL_ART = (() => {
  const D = SL_DATA, TS = 24, W = D.PW, H = D.PH, TOPPAD = 34;
  const PAL = {
    floor: ['#292A37', '#414351', '#646574'], wall: ['#454752', '#686875', '#92909A'], wood: ['#79543B', '#AD7950', '#D3A777'],
    uni: ['#182C48', '#365577', '#73A9D0'], torch: ['#FFE4A0', '#FFD16E', '#F8B94A'], exit: ['#087344', '#24C66D', '#74FFAB'], danger: ['#E44843', '#FF6C59'],
    hud: ['#18243D', '#2A4162', '#456488', '#F3F5F7'], gold: ['#C58C30', '#F6BF51', '#FFE4A1'], ink: '#14151E', night: 'rgba(16,20,46,.40)'
  };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); const q = c.getContext('2d'); q.imageSmoothingEnabled = false; return [c, q]; };
  const hx = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const MIX = new Map();
  const mix = (a, b, t) => { const k = a + b + t; let v = MIX.get(k); if (v) return v; const A = hx(a), B = hx(b); v = '#' + A.map((n, i) => Math.round(n + (B[i] - n) * t).toString(16).padStart(2, '0')).join(''); MIX.set(k, v); return v; };
  const dk = (c, t) => mix(c, '#000000', t), lt = (c, t) => mix(c, '#ffffff', t);
  const R = (q, x, y, w, h, c) => { if (w <= 0 || h <= 0) return; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  const box = (q, x, y, w, h, c, o) => { R(q, x, y, w, h, o || dk(c, .55)); R(q, x + 1, y + 1, w - 2, h - 2, c); R(q, x + 1, y + 1, w - 2, 1, lt(c, .28)); R(q, x + 1, y + h - 2, w - 2, 1, dk(c, .18)); };
  const ell = (q, cx, cy, rx, ry, c) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + .01)))); R(q, cx - w, cy + j, w * 2 + 1, 1, c); } };
  const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const glow = (q, x, y, r, col, a) => { const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); const o = q.globalCompositeOperation; q.globalCompositeOperation = 'lighter'; q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); q.globalCompositeOperation = o; };

  /* ======================= 소품 100종(5분류 × 20) ======================= */
  const PROPS = {}, USED = new Set();
  const CATS = { F: '업무 가구', E: '전자기기', W: '업무 소품', O: '장식', S: '시설 · 운반' };
  const prop = (name, cat, fn) => { PROPS[name] = { cat, fn: (...a) => { USED.add(name); return fn(...a); } }; };
  /* 「파티션 미로」 소품 화가 빌리기(있을 때만) — 미로의 사용 기록은 건드리지 않음 */
  const mzp = name => (q, x, y, v) => { const M = typeof MZ_ART !== 'undefined' ? MZ_ART : null; if (!M || !M.PROPS[name] || !M.PROPS[name].fn) { R(q, x, y, 5, 4, '#767C8B'); return; } const had = M.USED.has(name); M.PROPS[name].fn(q, x, y, v || {}); if (!had) M.USED.delete(name); };
  /* --- F 업무 가구 20 (큰 가구는 아래 FURN이 칸 크기에 맞춰 그림) --- */
  const chair = (q, x, y, c, back) => { R(q, x + 1, y + 7, 8, 2, 'rgba(10,10,20,.35)'); box(q, x + 1, y + 2, 8, 5, c); if (back) box(q, x, y - 3, 10, 5, dk(c, .1)); R(q, x + 4, y + 7, 2, 2, '#2A2D3A'); };
  prop('desk', 'F', (q, x, y, v) => { const w = v.w || 24; box(q, x, y, w, 10, PAL.wood[1]); R(q, x + 1, y + 10, w - 2, 5, PAL.wood[0]); R(q, x + 2, y + 15, 2, 2, dk(PAL.wood[0], .3)); R(q, x + w - 4, y + 15, 2, 2, dk(PAL.wood[0], .3)); });
  prop('exec_desk', 'F', (q, x, y, v) => { const w = v.w || 40; box(q, x, y, w, 12, '#6E4630'); R(q, x + 1, y + 12, w - 2, 6, '#4E3020'); R(q, x + 3, y + 13, w - 6, 1, '#8A5A3E'); });
  prop('office_chair', 'F', (q, x, y) => chair(q, x, y, '#3A4256', true));
  prop('exec_chair', 'F', (q, x, y) => { chair(q, x, y, '#4A2A22', true); R(q, x + 1, y - 2, 8, 1, '#6A3A2E'); });
  prop('meeting_table', 'F', (q, x, y, v) => { box(q, x, y, v.w || 40, v.h || 20, '#6B5544'); R(q, x + 3, y + 3, (v.w || 40) - 6, 1, '#8E7460'); });
  prop('meeting_chair', 'F', (q, x, y) => chair(q, x, y, '#3E4A66', false));
  prop('partition', 'F', (q, x, y, v) => { const w = v.w || 24; R(q, x, y, w, 14, '#4F5C72'); R(q, x, y, w, 2, '#9AA6BA'); for (let i = 4; i < w; i += 6) R(q, x + i, y + 3, 1, 10, '#46526A'); R(q, x, y + 14, w, 1, '#2A2F3C'); });
  prop('low_partition', 'F', (q, x, y, v) => { const w = v.w || 24; R(q, x, y + 2, w, 7, '#5C6A80'); R(q, x, y, w, 2, 'rgba(170,210,240,.55)'); R(q, x, y + 9, w, 1, '#2A2F3C'); });
  prop('glass_partition', 'F', (q, x, y, v) => { const w = v.w || 24, h = v.h || 18; R(q, x, y, w, h, 'rgba(120,170,210,.22)'); R(q, x, y, w, 1, '#B8D8F0'); R(q, x, y + h - 1, w, 1, '#7A8CA0'); for (let i = 3; i < w; i += 9) R(q, x + i, y + 2, 2, h - 6, 'rgba(230,245,255,.18)'); });
  prop('cabinet', 'F', (q, x, y, v) => { const w = v.w || 22; box(q, x, y, w, 18, '#8D93A3'); for (let i = 0; i < 3; i++) { R(q, x + 2, y + 2 + i * 5, w - 4, 4, '#A6ACBA'); R(q, x + w / 2 - 2, y + 4 + i * 5, 4, 1, '#5A5F6E'); } });
  prop('bookshelf', 'F', (q, x, y, v) => { const w = v.w || 22; box(q, x, y, w, 26, '#6A4A34'); const cs = ['#1D65B9', '#D84B4B', '#27C96F', '#E4A529', '#8A70B8', '#F3F7FF']; for (let r = 0; r < 3; r++) { R(q, x + 1, y + 8 + r * 8, w - 2, 1, '#3E2A1E'); for (let i = 2; i < w - 2; i += 2) R(q, x + i, y + 3 + r * 8, 2, 5 - (hash(x + i, r, y) * 2 | 0), cs[(hash(i, r, x) * 6) | 0]); } });
  prop('metal_shelf', 'F', (q, x, y, v) => { const w = v.w || 22; R(q, x, y, 2, 26, '#8D93A3'); R(q, x + w - 2, y, 2, 26, '#8D93A3'); for (let r = 0; r < 4; r++) R(q, x, y + 3 + r * 7, w, 2, '#B7BCC8'); });
  prop('locker', 'F', (q, x, y, v) => { const w = v.w || 22; box(q, x, y, w, 26, '#5C7A92'); for (let i = 0; i < w - 2; i += 7) { R(q, x + 1 + i, y + 1, 1, 24, '#3E5468'); R(q, x + 3 + i, y + 4, 3, 1, '#2E3C4C'); R(q, x + 3 + i, y + 6, 3, 1, '#2E3C4C'); P(q, x + 5 + i, y + 13, '#D7D9E2'); } });
  prop('reception_desk', 'F', (q, x, y, v) => { const w = v.w || 60; box(q, x, y, w, 12, '#E4E6EE'); R(q, x + 1, y + 12, w - 2, 10, '#8A6A50'); R(q, x + 1, y + 12, w - 2, 1, '#C89A70'); for (let i = 6; i < w - 4; i += 10) R(q, x + i, y + 14, 1, 7, '#6E5440'); });
  prop('sofa', 'F', (q, x, y, v) => { const w = v.w || 40, c = v.c || '#4A5E8A'; box(q, x, y, w, 6, dk(c, .15)); box(q, x, y + 5, w, 8, c); for (let i = 1; i < w / 12; i++) R(q, x + i * 12, y + 6, 1, 6, dk(c, .25)); box(q, x - 1, y + 3, 4, 10, dk(c, .1)); box(q, x + w - 3, y + 3, 4, 10, dk(c, .1)); });
  prop('coffee_table', 'F', (q, x, y, v) => { box(q, x, y, v.w || 20, 8, '#855733'); R(q, x + 1, y + 8, (v.w || 20) - 2, 3, '#5E3A22'); });
  prop('round_table', 'F', (q, x, y) => { ell(q, x + 11, y + 8, 10, 7, '#5E3A22'); ell(q, x + 11, y + 7, 10, 6, '#B78149'); ell(q, x + 9, y + 5, 4, 2, '#E0B878'); R(q, x + 10, y + 14, 2, 4, '#3A2A20'); });
  prop('packing_table', 'F', (q, x, y, v) => { const w = v.w || 48; box(q, x, y, w, 12, '#B7BCC8'); R(q, x + 1, y + 12, w - 2, 6, '#767C8B'); R(q, x + 4, y + 3, 10, 6, '#C8A070'); R(q, x + 18, y + 4, 8, 1, '#D8C070'); R(q, x + w - 12, y + 2, 8, 8, '#E9EBF2'); });
  prop('whiteboard', 'F', (q, x, y, v) => { const w = v.w || 40; box(q, x, y, w, 18, '#F3F7FF', '#8D93A3'); R(q, x + 4, y + 5, 12, 1, '#2F6FD0'); R(q, x + 4, y + 8, 18, 1, '#D84B4B'); R(q, x + 6, y + 11, 8, 1, '#2F8A4A'); R(q, x + 2, y + 18, w - 4, 2, '#B7BCC8'); });
  prop('side_table', 'F', (q, x, y) => { box(q, x, y, 8, 8, '#855733'); R(q, x + 1, y + 8, 6, 3, '#5E3A22'); });
  /* --- E 전자기기 20 --- */
  ['monitor', 'monitor_dual', 'laptop', 'keyboard', 'desk_phone', 'cctv', 'projector', 'wall_tv', 'card_reader', 'ac_unit', 'coffee_machine', 'microwave'].forEach(n => prop(n, 'E', mzp(n)));
  prop('desk_lamp', 'E', (q, x, y) => { R(q, x, y + 7, 5, 2, '#2A2D3A'); R(q, x + 2, y + 2, 1, 5, '#454857'); R(q, x + 1, y, 5, 3, '#2E3140'); R(q, x + 2, y + 2, 3, 1, '#FFE4A0'); });
  prop('copier', 'E', (q, x, y, v) => { const w = v.w || 22; box(q, x, y + 4, w, 14, '#D7D9E2'); box(q, x + 2, y, w - 4, 6, '#B7BCC8'); R(q, x + 3, y + 7, w - 10, 3, '#2A2D3A'); R(q, x + w - 6, y + 7, 3, 2, '#3E6E9E'); R(q, x + 3, y + 12, w - 6, 2, '#F3F7FF'); });
  prop('printer', 'E', (q, x, y) => { box(q, x, y + 2, 12, 7, '#D7D9E2'); R(q, x + 2, y, 8, 3, '#F3F7FF'); R(q, x + 2, y + 5, 8, 1, '#2A2D3A'); P(q, x + 10, y + 4, '#4ADE80'); });
  prop('server_rack', 'E', (q, x, y, v) => { const w = v.w || 22; box(q, x, y, w, 28, '#262A36', '#101218'); for (let i = 0; i < 6; i++) { R(q, x + 2, y + 3 + i * 4, w - 4, 3, '#323848'); R(q, x + 3, y + 4 + i * 4, w - 10, 1, '#1A1D26'); } });
  prop('vending_machine', 'E', (q, x, y, v) => { const c = v.c || '#C8343A'; box(q, x, y, 20, 30, c); R(q, x + 2, y + 3, 11, 18, '#1A2A3A'); for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) R(q, x + 3 + i * 3, y + 4 + r * 4, 2, 3, ['#F2C230', '#4ADE80', '#7CC4F0', '#F08CB4'][(r + i) % 4]); R(q, x + 14, y + 6, 4, 6, '#D7D9E2'); R(q, x + 3, y + 24, 12, 3, '#101218'); });
  prop('water_cooler', 'E', (q, x, y) => { ell(q, x + 6, y + 4, 5, 4, '#7CC4F0'); R(q, x + 2, y + 6, 9, 3, '#5AA0D8'); box(q, x + 1, y + 9, 11, 14, '#E9EBF2'); P(q, x + 4, y + 13, '#2F6FD0'); P(q, x + 8, y + 13, '#D84B4B'); });
  prop('elevator_panel', 'E', (q, x, y) => { box(q, x, y, 5, 8, '#B7BCC8'); ell(q, x + 2, y + 2, 1, 1, '#2A2D3A'); ell(q, x + 2, y + 5, 1, 1, '#2A2D3A'); });
  prop('switch_box', 'E', mzp('switch_rack'));
  /* --- W 업무 소품 20 --- */
  ['paper_stack', 'folder', 'binders', 'sticky', 'calculator', 'pen_cup', 'stapler', 'mug', 'nameplate', 'calendar', 'tray', 'clipboard', 'briefcase', 'book_stack', 'doc_open', 'cup_paper', 'ledger', 'swatches', 'tablet', 'headset'].forEach(n => prop(n, 'W', mzp(n)));
  /* --- O 장식 20 --- */
  ['plant_small', 'cactus', 'flower_vase', 'frame_art', 'wall_clock', 'rug', 'logo_mat', 'logo_sign', 'poster', 'certificate', 'trophy', 'notice_board', 'cushion', 'menu_board', 'fruit_bowl', 'snack_basket', 'magazine_rack', 'umbrella_stand', 'coat_rack'].forEach(n => prop(n, 'O', mzp(n)));
  prop('plant_big', 'O', (q, x, y) => { box(q, x + 5, y + 14, 12, 8, '#8A5A3E'); R(q, x + 6, y + 15, 10, 1, '#B07A52'); const lv = ['#1F4A30', '#2F6A3E', '#4A8A4A', '#6AAA5A']; for (let i = 0; i < 26; i++) { const a = hash(i, 3) * 6.28, r = hash(i, 7) * 9; R(q, x + 11 + Math.cos(a) * r - 2, y + 7 + Math.sin(a) * r * .8 - 1, 4, 3, lv[i % 4]); } });
  /* --- S 시설 · 운반 20 --- */
  ['extinguisher', 'exit_sign', 'emergency_light', 'smoke_detector', 'trash_bin', 'recycle_bin', 'vent', 'sprinkler', 'hydrant_box', 'first_aid', 'caution_tape', 'wall_lamp', 'cart', 'pallet', 'floor_sign', 'cable_cover'].forEach(n => prop(n, 'S', mzp(n)));
  prop('box_stack', 'S', (q, x, y, v) => { const n = v.n || 2; for (let i = 0; i < n; i++) { const yy = y + 10 - i * 8, xx = x + (i % 2) * 2; box(q, xx, yy, 18, 10, i % 2 ? '#B88A5A' : '#C89A68'); R(q, xx + 8, yy + 1, 2, 8, '#E8D8A8'); } });
  prop('hand_truck', 'S', (q, x, y) => { R(q, x + 2, y, 1, 14, '#454857'); R(q, x + 7, y, 1, 14, '#454857'); R(q, x + 2, y + 13, 8, 2, '#767C8B'); ell(q, x + 3, y + 16, 2, 2, '#15161F'); ell(q, x + 8, y + 16, 2, 2, '#15161F'); box(q, x + 3, y + 5, 7, 7, '#C89A68'); });
  prop('security_gate', 'S', (q, x, y) => { box(q, x + 2, y, 6, 14, '#B7BCC8'); R(q, x + 3, y + 1, 4, 2, '#2A2D3A'); box(q, x + 14, y, 6, 14, '#B7BCC8'); R(q, x + 8, y + 6, 6, 2, 'rgba(180,220,255,.6)'); });
  prop('info_sign', 'S', (q, x, y) => { R(q, x + 5, y + 10, 2, 12, '#454857'); box(q, x, y, 12, 11, '#26365E'); R(q, x + 2, y + 2, 8, 1, '#F3F7FF'); R(q, x + 2, y + 5, 6, 1, '#7CC4F0'); R(q, x + 2, y + 8, 7, 1, '#F3F7FF'); R(q, x + 3, y + 21, 6, 2, '#2A2D3A'); });
  const LIST = Object.keys(PROPS);

  /* ======================= 바닥 ======================= */
  const FLOORS = {
    carpet: ['#2C2F40', '#323548', '#3A3E52'], carpet2: ['#302C3E', '#373246', '#403A50'], carpet3: ['#263238', '#2C3A40', '#34444A'], carpet4: ['#33303A', '#3A3742', '#44404C'],
    concrete: ['#34353F', '#3C3D48', '#474855'], concrete2: ['#333640', '#3B3E49', '#4A4D58'], wood: ['#3E3028', '#4A392E', '#574435'], server: ['#353A48', '#3E4454', '#4C5366'],
    tile: ['#41444F', '#4A4D58', '#565A66'], marble: ['#3F404C', '#4A4B58', '#5A5B6A']
  };
  function paintFloor(q, G, def, seed) {
    const F = FLOORS[def.floor] || FLOORS.carpet;
    for (let ty = 0; ty < D.H; ty++) for (let tx = 0; tx < D.W; tx++) {
      const X = tx * TS, Y = ty * TS, hv = hash(tx, ty, seed);
      switch (def.floor) {
        case 'wood': R(q, X, Y, TS, TS, F[1]); for (let i = 0; i < 4; i++) { const off = ((tx * 3 + i * 7) % 4) * 6; R(q, X, Y + i * 6, TS, 1, F[0]); R(q, X + off, Y + i * 6, 1, 6, F[0]); if (hash(tx, ty * 4 + i, 3) < .3) R(q, X + 3, Y + i * 6 + 2, 10, 1, F[2]); } break;
        case 'server': R(q, X, Y, TS, TS, F[1]); R(q, X, Y, TS, 1, F[2]); R(q, X, Y, 1, TS, F[2]); R(q, X, Y + TS - 1, TS, 1, F[0]); R(q, X + TS - 1, Y, 1, TS, F[0]); for (let j = 4; j < 22; j += 4) for (let i = 4; i < 22; i += 4) P(q, X + i, Y + j, F[0]); break;
        case 'tile': R(q, X, Y, TS, TS, F[1]); R(q, X, Y, TS, 1, F[0]); R(q, X, Y, 1, TS, F[0]); R(q, X, Y + 12, TS, 1, F[0]); R(q, X + 12, Y, 1, TS, F[0]); if (hv < .2) R(q, X + 3, Y + 3, 4, 1, F[2]); break;
        case 'marble': { const c = (tx + ty) % 2 ? F[1] : F[0]; R(q, X, Y, TS, TS, c); R(q, X, Y, TS, 1, F[2]); for (let i = 0; i < 3; i++) { const sx = X + hash(tx, ty, i + 9) * 20, sy = Y + hash(ty, tx, i + 5) * 20; R(q, sx, sy, 5, 1, lt(c, .08)); P(q, sx + 5, sy + 1, lt(c, .08)); } break; }
        case 'concrete': case 'concrete2': R(q, X, Y, TS, TS, F[1]); for (let i = 0; i < 6; i++) P(q, X + hash(tx, ty, i) * 24, Y + hash(ty, tx, i + 2) * 24, i % 2 ? F[0] : F[2]); if (tx % 4 === 0) R(q, X, Y, 1, TS, F[0]); if (ty % 4 === 0) R(q, X, Y, TS, 1, F[0]); if (hv < .06) { R(q, X + 4, Y + 9, 6, 1, F[0]); R(q, X + 10, Y + 10, 4, 1, F[0]); } break;
        default: { const odd = (tx + ty) % 2; R(q, X, Y, TS, TS, odd ? F[0] : F[1]); q.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < TS; i += 2) { if (odd) q.fillRect(X + i, Y, 1, TS); else q.fillRect(X, Y + i, TS, 1); } R(q, X, Y + TS - 1, TS, 1, 'rgba(0,0,0,.18)'); if (hv < .1) P(q, X + 7, Y + 9, F[2]); }
      }
    }
  }

  /* ======================= 가구(칸 크기) — 그림 한 장(물체 좌표) + 솟는 높이 rise ======================= */
  const RISE = { d: 10, m: 6, s: 22, r: 24, b: 12, k: 18, l: 22, f: 8, v: 26, w: 16, o: 12, p: 16, t: 12, G: 10, h: 20, a: 8, q: 8, c: 12, x: 14, y: 6, g: 20, n: 22, '#': 0 };
  const LIGHTS = [];   /* 굽기 단계에서 모은 빛(벽등 · 스탠드 · 화면) */
  function drawFurn(q, ch, w, h, ctx) {
    const r = ctx.r, rise = RISE[ch] || 0, top = 0, bottom = rise + h, Wd = w;   // q 원점 = 물체 (x, y - rise)
    const front = (c, fh) => { R(q, 0, bottom - fh, Wd, fh, c); R(q, 0, bottom - fh, Wd, 1, lt(c, .2)); R(q, 0, bottom - 1, Wd, 1, dk(c, .35)); };
    switch (ch) {
      case 'd': { /* 원목 책상: 위판 + 앞판, 칸마다 모니터 · 키보드 · 소품, 의자는 아래쪽 칸 앞(물체 안) */
        if (ctx.kind === 'D') { PROPS.exec_desk.fn(q, 0, rise + h - 22, { w: Wd }); PROPS.laptop.fn(q, 6, rise + h - 24, { scr: '#3E6E9E' }); PROPS.nameplate.fn(q, Wd - 18, rise + h - 14, {}); PROPS.briefcase.fn(q, Wd - 30, rise + h - 22, {}); PROPS.trophy.fn(q, Wd - 8, rise + h - 26, {}); PROPS.exec_chair.fn(q, Wd / 2 - 5, rise + h - 34, {}); ctx.lights.push([ctx.ox + 10, ctx.oy + h - rise - 18, 16, 'rgba(110,170,255,A)', .14]); ctx.anims.push({ k: 'screen', x: ctx.ox + 7, y: ctx.oy - rise + rise + h - 23 }); break; }
        if (ctx.kind === 'I') { for (let i = 0; i < Wd; i += 24) { PROPS.desk.fn(q, i, rise + h - 18, { w: 24 }); PROPS.monitor.fn(q, i + 7, rise + h - 26, { scr: '#2E5A48' }); ctx.anims.push({ k: 'screen', x: ctx.ox + i + 8, y: ctx.oy - rise + rise + h - 25 }); } PROPS.headset.fn(q, 4, rise + h - 14, {}); PROPS.mug.fn(q, Wd - 8, rise + h - 14, {}); ctx.lights.push([ctx.ox + Wd / 2, ctx.oy + h - rise, 30, 'rgba(90,220,150,A)', .14]); break; }
        R(q, 0, top + rise, Wd, h - 8, PAL.wood[1]); R(q, 0, top + rise, Wd, 1, PAL.wood[2]); R(q, 0, top + rise, 1, h - 8, PAL.wood[2]); R(q, Wd - 1, top + rise, 1, h - 8, PAL.wood[0]);
        for (let i = 1; i < Wd / 24; i++) R(q, i * 24, top + rise + 1, 1, h - 10, dk(PAL.wood[1], .2));
        front(PAL.wood[0], 8);
        for (let row = 0; row < h / 24; row++) for (let i = 0; i < Wd / 24; i++) {
          const X = i * 24, Y = rise + row * 24, v = hash(i, row, ctx.seed), scr = ['#3E6E9E', '#2E5A48', '#3A4A7E', '#5A3E7E'][(v * 4) | 0];
          if (ctx.kind === 'J' && row === 0) { PROPS.laptop.fn(q, X + 7, Y - 2, { scr }); ctx.anims.push({ k: 'standby', x: ctx.ox + X + 11, y: ctx.oy - rise + Y + 1 }); continue; }
          if (v < .72) { const dual = v < .2 && ctx.kind === 'E'; PROPS[dual ? 'monitor_dual' : 'monitor'].fn(q, X + (dual ? 2 : 7), Y - 8, { scr }); PROPS.keyboard.fn(q, X + 8, Y + 2, {}); ctx.anims.push({ k: v < .4 ? 'screen' : 'saver', x: ctx.ox + X + (dual ? 3 : 8), y: ctx.oy - rise + Y - 7, scr }); ctx.lights.push([ctx.ox + X + 12, ctx.oy + Y - rise - 2, 16, 'rgba(110,170,255,A)', .16]); }
          else PROPS[['laptop', 'doc_open', 'book_stack'][(v * 30 | 0) % 3]].fn(q, X + 7, Y, { scr });
          const s = hash(i, row, ctx.seed + 3);
          if (s < .25) { PROPS.desk_lamp.fn(q, X + 1, Y - 4, {}); ctx.lights.push([ctx.ox + X + 4, ctx.oy + Y - rise, 18, 'rgba(255,214,140,A)', .24]); ctx.anims.push({ k: 'lamp', x: ctx.ox + X + 4, y: ctx.oy + Y - rise - 1 }); }
          else PROPS[['pen_cup', 'mug', 'sticky', 'paper_stack', 'binders', 'calendar', 'stapler', 'calculator', 'nameplate', 'folder', 'tray', 'ledger', 'clipboard', 'swatches', 'cup_paper', 'tablet', 'headset', 'desk_phone', 'cactus', 'flower_vase'][(s * 80 | 0) % 20]].fn(q, X + 18, Y - 1, {});
          if (row === h / 24 - 1 && hash(i, row, 9) < .55) PROPS.office_chair.fn(q, X + 7, bottom - 9, {});
        }
        break; }
      case 'm': {
        if (ctx.kind === 'H') { for (let j = 0; j < h / 24; j++) for (let i = 0; i < Wd / 24; i++) {} PROPS.round_table.fn(q, Wd / 2 - 11, rise + h / 2 - 10, {}); PROPS[['fruit_bowl', 'snack_basket', 'cup_paper', 'mug'][(hash(Wd, h, ctx.seed) * 4) | 0]].fn(q, Wd / 2 - 3, rise + h / 2 - 8, {}); for (const [a, b] of [[-2, 2], [Wd - 10, 2], [-2, h - 12], [Wd - 10, h - 12]]) PROPS.meeting_chair.fn(q, a, rise + b, {}); break; }
        if (ctx.kind === 'F') { /* 대형 회의 탁자 + 둘레 의자 + 노트북 · 서류 */
          R(q, 0, rise, Wd, h - 6, '#5E4A3C'); PROPS.meeting_table.fn(q, 2, rise + 2, { w: Wd - 4, h: h - 10 }); front('#463628', 6);
          for (let i = 12; i < Wd - 12; i += 26) { PROPS.meeting_chair.fn(q, i, rise - 6, {}); PROPS.meeting_chair.fn(q, i, bottom - 10, {}); PROPS[i % 52 < 26 ? 'laptop' : 'doc_open'].fn(q, i + 1, rise + 6, { scr: '#3E6E9E' }); PROPS[i % 78 < 26 ? 'mug' : 'paper_stack'].fn(q, i + 4, rise + h - 22, {}); }
          PROPS.projector.fn(q, Wd / 2 - 4, rise + h / 2 - 4, {}); ctx.anims.push({ k: 'projector', x: ctx.ox + Wd / 2, y: ctx.oy - rise + rise + h / 2 - 6 }); PROPS.desk_phone.fn(q, Wd / 2 + 20, rise + h / 2, {});
          break; }
        PROPS.coffee_table.fn(q, 2, rise + h - 14, { w: Wd - 4 }); PROPS[ctx.kind === 'D' ? 'flower_vase' : 'magazine_rack'].fn(q, Wd / 2 - 3, rise + h - 18, {}); PROPS.side_table.fn(q, Wd - 6, rise + h - 22, {}); break; }
      case 's': { /* 선반(높음): 위 판 + 앞면 칸칸이 서류 상자 · 바인더 */
        const metal = ctx.kind === 'G';
        if (ctx.kind === 'D') { for (let j = 0; j < h; j += 24) PROPS.bookshelf.fn(q, 1, j + (j + 24 >= h ? rise - 4 : 0), { w: Wd - 2 }); break; }
        if (metal) { R(q, 0, 0, Wd, h, '#4A505C'); for (let i = 0; i < Wd; i += 24) { PROPS.box_stack.fn(q, i + 3, 2, { n: 1 }); PROPS.metal_shelf.fn(q, i + 1, bottom - 27, { w: 22 }); PROPS[['box_stack', 'paper_stack', 'binders', 'pallet'][(hash(i, h, ctx.seed) * 4) | 0]].fn(q, i + 4, bottom - 20, { n: 1 }); } break; }
        R(q, 0, 0, Wd, h, metal ? '#5A606E' : '#5A4232'); R(q, 0, 0, Wd, 1, metal ? '#9AA0AE' : '#8A6A50'); R(q, 0, 0, 1, h, metal ? '#7A808E' : '#7A5A42');
        if (h > 24) for (let j = 0; j < h; j += 12) { const v = hash(j, Wd, ctx.seed); R(q, 3, j + 3, Wd - 6, 6, v < .5 ? '#C8A070' : '#D7D9E2'); R(q, 3, j + 3, Wd - 6, 1, '#E8D8B0'); }
        else for (let i = 2; i < Wd - 4; i += 7) PROPS[hash(i, 1, ctx.seed) < .5 ? 'binders' : 'box_stack'].fn(q, i, 2, { n: 1 });
        const fh = 22; R(q, 0, bottom - fh, Wd, fh, metal ? '#4A505C' : '#4A3426'); for (let r2 = 0; r2 < 3; r2++) { R(q, 1, bottom - fh + 1 + r2 * 7, Wd - 2, 1, metal ? '#9AA0AE' : '#6A4A34');
          for (let i = 2; i < Wd - 2; i += 3) { const v = hash(i, r2, ctx.seed + Wd); if (v < .82) R(q, i, bottom - fh + 2 + r2 * 7, 2, 5 - (v * 3 | 0), metal ? ['#C89A68', '#B88A5A', '#D7D9E2'][(v * 9 | 0) % 3] : ['#1D65B9', '#D84B4B', '#27C96F', '#E4A529', '#8A70B8', '#E9EBF2', '#34477A'][(v * 21 | 0) % 7]); } }
        R(q, 0, bottom - 1, Wd, 1, '#15161F'); break; }
      case 'r': { /* 서버 랙: 검은 몸체 + 앞면 장비 칸 + LED(움직임) */
        R(q, 0, 0, Wd, h, '#1E222C'); R(q, 0, 0, Wd, 1, '#4A5060'); for (let i = 0; i < Wd; i += 24) { R(q, i, 0, 1, h, '#2E3440'); PROPS.server_rack.fn(q, i + 1, 0, { w: 22 }); } PROPS.switch_box.fn(q, 6, 4, {});
        const fh = 24; R(q, 0, bottom - fh, Wd, fh, '#171A22'); for (let i = 0; i < Wd; i += 24) { R(q, i, bottom - fh, 1, fh, '#2E3440'); for (let k2 = 0; k2 < 5; k2++) { R(q, i + 2, bottom - fh + 2 + k2 * 4, 20, 3, '#262B38'); R(q, i + 3, bottom - fh + 3 + k2 * 4, 9, 1, '#10131A'); ctx.anims.push({ k: 'server', x: ctx.ox + i + 15, y: ctx.oy - rise + bottom - fh + 3 + k2 * 4, ph: hash(i, k2, ctx.seed) * 10 }); } }
        ctx.lights.push([ctx.ox + Wd / 2, ctx.oy + h + 2, Wd * .6, 'rgba(60,230,210,A)', .1]); break; }
      case 'b': { for (let j = 0; j < h; j += 24) for (let i = 0; i < Wd; i += 24) { const n = 1 + ((hash(i, j, ctx.seed) * 3) | 0); PROPS.box_stack.fn(q, i + 3, rise + j + 2, { n: Math.min(2, n) }); if (n > 2) PROPS.caution_tape.fn(q, i + 2, rise + j + 20, { w: 14 }); } break; }
      case 'k': { /* 캐비닛 */ R(q, 0, 0, Wd, h, '#6A707E'); R(q, 0, 0, Wd, 1, '#A6ACBA'); for (let i = 0; i < Wd; i += 24) { PROPS[['binders', 'plant_small', 'box_stack', 'paper_stack', 'trophy', 'printer'][(hash(i, h, ctx.seed) * 6) | 0]].fn(q, i + 6, 1, { n: 1 }); }
        for (let i = 0; i < Wd; i += 24) PROPS.cabinet.fn(q, i + 1, bottom - 18, { w: 22 }); break; }
      case 'l': { R(q, 0, 0, Wd, h, '#3E5468'); R(q, 0, 0, Wd, 1, '#7A94AA'); for (let j = 0; j < h; j += 8) R(q, 2, j + 3, Wd - 4, 1, '#34485A');
        PROPS.locker.fn(q, 1, bottom - 26, { w: Wd - 2 }); break; }
      case 'f': { const c = ctx.kind === 'D' ? '#6A3A30' : ctx.kind === 'H' ? '#3E7A6A' : '#4A5E8A'; if (h > Wd) { box(q, 0, rise, Wd, h, dk(c, .1)); box(q, 6, rise + 2, Wd - 8, h - 4, c); for (let j = 24; j < h; j += 24) R(q, 7, rise + j, Wd - 10, 1, dk(c, .25)); } else PROPS.sofa.fn(q, 1, rise + h - 14, { w: Wd - 2, c }); if (hash(Wd, h, ctx.seed) < .6) PROPS.cushion.fn(q, 4, rise + h - 12, { c: '#FFCA45' }); break; }
      case 'v': { for (let i = 0; i < Wd; i += 24) { PROPS.vending_machine.fn(q, i + 2, bottom - 30, { c: i ? '#2F6FD0' : '#C8343A' }); ctx.anims.push({ k: 'vending', x: ctx.ox + i + 4, y: ctx.oy - rise + bottom - 27 }); ctx.lights.push([ctx.ox + i + 12, ctx.oy + h + 4, 20, 'rgba(160,210,255,A)', .2]); } break; }
      case 'w': { PROPS.water_cooler.fn(q, 5, bottom - 23, {}); ctx.anims.push({ k: 'water', x: ctx.ox + 11, y: ctx.oy - rise + bottom - 23 }); break; }
      case 'o': { PROPS.copier.fn(q, 1, bottom - 20, { w: Wd - 2 }); PROPS.paper_stack.fn(q, Wd - 10, bottom - 24, {}); ctx.anims.push({ k: 'copier', x: ctx.ox + Wd - 6, y: ctx.oy - rise + bottom - 13 }, { k: 'paper', x: ctx.ox + 4, y: ctx.oy - rise + bottom - 8 }); break; }
      case 'p': { PROPS.plant_big.fn(q, 1, bottom - 24, {}); ctx.anims.push({ k: 'plant', x: ctx.ox + 12, y: ctx.oy - rise + bottom - 18, ph: hash(Wd, ctx.ox, 1) * 6 }); break; }
      case 't': { PROPS.reception_desk.fn(q, 0, bottom - 22 - 24, { w: Wd }); R(q, 0, rise, Wd, 6, '#2A2D3A'); PROPS.monitor.fn(q, 10, rise + 4, { scr: '#3E6E9E' }); PROPS.monitor.fn(q, Wd - 22, rise + 4, { scr: '#3E6E9E' }); ctx.anims.push({ k: 'reception', x: ctx.ox + 11, y: ctx.oy - rise + rise + 5 });
        PROPS.logo_sign.fn(q, Wd / 2 - 8, bottom - 18, { w: 16 }); PROPS.flower_vase.fn(q, Wd / 2 + 14, rise + 6, {}); PROPS.desk_phone.fn(q, Wd / 2 - 3, rise + 8, {}); PROPS.paper_stack.fn(q, Wd - 40, rise + 12, {}); break; }
      case 'G': { PROPS.security_gate.fn(q, 1, bottom - 16, {}); ctx.anims.push({ k: 'gate', x: ctx.ox + 4, y: ctx.oy - rise + bottom - 15 }); break; }
      case 'h': { PROPS.whiteboard.fn(q, 1, bottom - 22, { w: Wd - 2 }); if (ctx.kind === 'F') ctx.anims.push({ k: 'slides', x: ctx.ox + Wd - 28, y: ctx.oy - rise + bottom - 19 }); break; }
      case 'a': { PROPS[hash(ctx.ox, ctx.oy, 4) < .5 ? 'cart' : 'hand_truck'].fn(q, 5, bottom - 18, {}); break; }
      case 'q': { PROPS.packing_table.fn(q, 0, bottom - 18 - (h - 24), { w: Wd }); PROPS.box_stack.fn(q, 4, rise, { n: 1 }); PROPS.clipboard.fn(q, Wd - 14, rise + 4, {}); break; }
      case 'c': { R(q, 0, rise, Wd, h - 8, '#C8CCD6'); R(q, 0, rise, Wd, 1, '#E9EBF2'); front('#6A707E', 8);
        PROPS.coffee_machine.fn(q, 4, rise - 6, {}); ctx.anims.push({ k: 'steam', x: ctx.ox + 7, y: ctx.oy - rise + rise - 8 }); PROPS.microwave.fn(q, 16, rise - 2, {}); PROPS.cup_paper.fn(q, 30, rise + 2, {}); PROPS.mug.fn(q, 40, rise + 3, {}); if (Wd > 60) { PROPS.fruit_bowl.fn(q, 52, rise + 2, {}); PROPS.snack_basket.fn(q, 66, rise + 2, {}); PROPS.menu_board.fn(q, 84, rise - 8, {}); }
        ctx.anims.push({ k: 'standby', x: ctx.ox + 9, y: ctx.oy - rise + rise - 4 }); break; }
      case 'x': for (let i = 0; i < Wd; i += 24) PROPS.partition.fn(q, i, bottom - 15, { w: 24 }); for (let i = 0; i < Wd; i += 48) PROPS.sticky.fn(q, i + 9, bottom - 11, {}); break;
      case 'y': for (let i = 0; i < Wd; i += 24) PROPS.low_partition.fn(q, i, bottom - 10, { w: 24 }); break;
      case 'g': { if (Wd >= h) { PROPS.glass_partition.fn(q, 0, bottom - 20, { w: Wd, h: 20 }); } else { R(q, 9, 0, 6, h + rise, 'rgba(120,170,210,.22)'); R(q, 9, 0, 1, h + rise, '#B8D8F0'); R(q, 14, 0, 1, h + rise, '#7A8CA0'); } break; }
      case 'n': { PROPS.info_sign.fn(q, 6, bottom - 23, {}); break; }
      case '#': break;
    }
  }

  /* ======================= 벽 ======================= */
  const isWall = (G, x, y) => x < 0 || y < 0 || x >= D.W || y >= D.H || D.WALLS.indexOf(G[y][x]) >= 0 || G[y][x] === 'X';
  const isIntWall = (G, x, y) => G[y] && G[y][x] === '#' && !(x === 0 || y === 0 || x === D.W - 1 || y === D.H - 1);
  function paintWall(q, G, tx, ty, ctx) {
    const X = tx * TS, Y = ty * TS + TOPPAD, ch = G[ty][tx], openBelow = ty < D.H - 1 && !isWall(G, tx, ty + 1);
    const TOP = '#1E2030', TOPL = '#2C2F44';
    if (!openBelow) { R(q, X, Y, TS, TS, TOP); if (ty < D.H - 1 && !isWall(G, tx, ty + 1)) R(q, X, Y + TS - 1, TS, 1, TOPL);
      if (tx > 0 && !isWall(G, tx - 1, ty)) R(q, X, Y, 2, TS, TOPL); if (tx < D.W - 1 && !isWall(G, tx + 1, ty)) R(q, X + TS - 2, Y, 2, TS, '#14151E'); if (ty > 0 && !isWall(G, tx, ty - 1)) R(q, X, Y, TS, 2, TOPL); return; }
    const th = ch === 'W' ? 4 : 8, fy = Y + th, fh = TS - th;
    R(q, X, Y, TS, th, TOP); R(q, X, Y + th - 1, TS, 1, TOPL);
    if (ch === 'W') { /* 창: 창틀 + 밤 도시(움직임은 게임이) + 블라인드 */
      R(q, X, fy, TS, fh, '#3A3C4A'); R(q, X + 1, fy + 1, TS - 2, fh - 4, '#0E1630'); R(q, X + 1, fy + 1, TS - 2, 4, '#141E40');
      const bh = 3 + ((hash(tx, 0, ctx.seed) * 6) | 0); for (let j = 0; j < bh; j += 2) R(q, X + 1, fy + 1 + j, TS - 2, 1, '#8A8E9E');
      ctx.anims.push({ k: 'window', x: X + 1, y: fy + 1 + bh, w: TS - 2, h: fh - 5 - bh, tx, seed: ctx.seed });
      if (hash(tx, 9, ctx.seed + tx * 17) < .4) ctx.anims.push({ k: 'car', x: X + 1, y: fy + fh - 5, w: TS - 2, ph: hash(tx, 4, ctx.seed + tx * 17) }); if (hash(tx, 2, ctx.seed) < .35) ctx.anims.push({ k: 'blinds', x: X + 1, y: fy + bh, w: TS - 2 });
      R(q, X + TS / 2, fy + 1, 1, fh - 4, '#3A3C4A'); R(q, X, fy + fh - 3, TS, 3, '#5A5D6C'); R(q, X, fy + fh - 3, TS, 1, '#7A7E8E');
      ctx.lights.push([X + 12, fy + fh + 14, 20, 'rgba(120,150,230,A)', .09]); return; }
    if (ch === 'e') { R(q, X, fy, TS, fh, '#5A5D6C'); box(q, X + 2, fy + 3, 20, fh - 3, '#8D93A3'); R(q, X + 11, fy + 4, 1, fh - 5, '#5A5F6E'); R(q, X + 5, fy, 14, 3, '#15161F'); ctx.anims.push({ k: 'elev', x: X + 8, y: fy, tx }); if (G[ty][tx + 1] !== 'e') { PROPS.elevator_panel.fn(q, X + TS + 2, fy + 5, {}); ctx.anims.push({ k: 'elev_btn', x: X + TS + 4, y: fy + 7 }); } return; }
    /* 일반 벽 앞면: 위 몰딩 · 벽지 결 · 걸레받이 */
    R(q, X, fy, TS, fh, PAL.wall[0]); R(q, X, fy, TS, 1, PAL.wall[1]); for (let i = 3; i < TS; i += 6) R(q, X + i, fy + 2, 1, fh - 5, dk(PAL.wall[0], .08)); R(q, X, fy + fh - 3, TS, 3, '#2E2A2A'); R(q, X, fy + fh - 3, TS, 1, '#4A3A34');
    if (tx > 0 && !isWall(G, tx - 1, ty)) R(q, X, fy, 1, fh, PAL.wall[1]);
  }
  /* 벽 장식(벽 앞면에 걸림) */
  function wallDecor(q, G, def, ctx) {
    const cand = []; for (let tx = 1; tx < D.W - 1; tx++) if ((G[0][tx] === '#') && !isWall(G, tx, 1) && G[1][tx] === '.') cand.push(tx);
    const kinds = ['frame_art', 'wall_clock', 'poster', 'certificate', 'notice_board', 'ac_unit', 'cctv', 'wall_lamp', 'smoke_detector', 'hydrant_box', 'first_aid', 'emergency_light', 'vent', 'sprinkler', 'wall_tv', 'card_reader'];
    let n = 0;
    for (const tx of cand) {
      if (hash(tx, 7, ctx.seed) < .38) continue; const k = kinds[(n * 5 + (ctx.seed % 7) + def.id.charCodeAt(0)) % kinds.length]; n++;
      const X = tx * TS, fy = TOPPAD + 8;
      if (Math.abs(tx - ctx.exitX) <= 1 && ctx.exitTop) continue;
      PROPS[k].fn(q, X + 4, fy + 1, { scr: '#3E6E9E' });
      if (k === 'wall_clock') ctx.anims.push({ k: 'clock', x: X + 8, y: fy + 4 });
      if (k === 'wall_lamp') { ctx.anims.push({ k: 'sconce', x: X + 7, y: fy + 3 }); ctx.lights.push([X + 7, fy + 10, 26, 'rgba(255,200,130,A)', .3]); }
      if (k === 'cctv') ctx.anims.push({ k: 'cctv', x: X + 10, y: fy + 4 });
      if (k === 'ac_unit') ctx.anims.push({ k: 'ac', x: X + 17, y: fy + 4 });
      if (k === 'card_reader') ctx.anims.push({ k: 'reader', x: X + 5, y: fy + 2 });
      if (k === 'wall_tv') ctx.anims.push({ k: 'tvsaver', x: X + 5, y: fy + 2 });
      if (k === 'emergency_light') ctx.anims.push({ k: 'emlight', x: X + 6, y: fy + 2 });
    }
  }
  /* 바닥 소품(벽 옆 · 빈 구석) — 부딪힘 없는 납작한 것만 */
  function floorDecor(q, G, def, ctx) {
    const flat = ['rug', 'logo_mat', 'cable_cover', 'floor_sign', 'pallet'];
    const smallWall = ['trash_bin', 'recycle_bin', 'extinguisher', 'umbrella_stand', 'coat_rack'];
    let n = 0;
    for (let ty = 1; ty < D.H - 1; ty++) for (let tx = 1; tx < D.W - 1; tx++) {
      if (G[ty][tx] !== '.') continue;
      const v = hash(tx, ty, ctx.seed + 11);
      if (ty === 1 && isWall(G, tx, 0) && v < .07 && Math.abs(tx - ctx.exitX) > 2) { PROPS[smallWall[n++ % smallWall.length]].fn(q, tx * TS + 8, ty * TS + TOPPAD + 1, {}); continue; }
      if ((tx === 1 || tx === D.W - 2) && v < .05) { PROPS[smallWall[n++ % smallWall.length]].fn(q, tx * TS + (tx === 1 ? 2 : 14), ty * TS + TOPPAD + 6, {}); continue; }
    }
    if (def.id === 'I') { PROPS.logo_mat.fn(q, 15 * TS, 15 * TS + TOPPAD + 4, { w: 30 }); PROPS.rug.fn(q, 3 * TS, 9 * TS + TOPPAD + 4, { w: 30 }); }
    if (def.id === 'D') PROPS.rug.fn(q, 2 * TS + 6, 4 * TS + TOPPAD + 2, { w: 36 });
    if (def.id === 'E') for (let y = 2; y < 16; y += 3) PROPS.cable_cover.fn(q, 15 * TS + 4, y * TS + TOPPAD + 10, { w: 16 });
    if (def.id === 'G') { PROPS.pallet.fn(q, 21 * TS + 2, 14 * TS + TOPPAD + 6, {}); PROPS.floor_sign.fn(q, 16 * TS + 6, 12 * TS + TOPPAD + 4, {}); }
    if (def.id === 'H') PROPS.rug.fn(q, 9 * TS, 9 * TS + TOPPAD + 4, { w: 40 });
  }

  /* ======================= 판 그림 굽기 ======================= */
  /* 결과: floor(바닥+그림자+굽힌 빛) · rows[줄] (y는 그 줄 칸 위 TOPPAD부터) · anims · lights */
  function build(Pz, seed) {
    const G = Pz.G, def = Pz.def, ctx = { seed, anims: [], lights: [], r: Math.random, kind: def.id, exitX: Pz.exit[0], exitTop: Pz.exit[1] === 0 };
    const [fc, fq] = mk(W, H + TOPPAD);
    fq.save(); fq.translate(0, TOPPAD); paintFloor(fq, G, def, seed); fq.restore();
    /* 위 벽 아래 그림자 · 가구 그림자 */
    for (let tx = 0; tx < D.W; tx++) for (let ty = 1; ty < D.H; ty++) if (G[ty][tx] === '.' && isWall(G, tx, ty - 1)) { R(fq, tx * TS, ty * TS + TOPPAD, TS, 5, 'rgba(8,8,16,.32)'); R(fq, tx * TS, ty * TS + TOPPAD + 5, TS, 3, 'rgba(8,8,16,.16)'); }
    const objs = def.f.concat((def.opt || []).filter((o, i) => Pz.optOn[i]));
    for (const [ch, x, y, w, h] of objs) if (ch !== '#' && ch !== 'g') { R(fq, x * TS + 3, (y + h) * TS + TOPPAD - 2, w * TS, 4, 'rgba(6,6,14,.34)'); R(fq, x * TS + w * TS, y * TS + TOPPAD + 4, 3, h * TS - 4, 'rgba(6,6,14,.22)'); }
    floorDecor(fq, G, def, ctx);
    /* 비상구 바닥 안전 표시(노랑 · 검정 줄) */
    { const [ix, iy] = Pz.inner, X = ix * TS, Y = iy * TS + TOPPAD; for (let i = 0; i < TS; i += 4) { R(fq, X + i, Y + (ctx.exitTop ? 0 : 0), 2, 3, '#E8C040'); } if (ctx.exitTop) { for (let i = 0; i < 26; i += 6) { R(fq, X - 1 + i, Y + 2, 3, 2, '#E8C040'); R(fq, X + 2 + i, Y + 2, 3, 2, '#1A1A1A'); } R(fq, X + 2, Y + 6, 20, 14, 'rgba(36,198,109,.10)'); }
      else { for (let j = 0; j < 26; j += 6) { R(fq, X + TS - 4, Y - 1 + j, 2, 3, '#E8C040'); R(fq, X + TS - 4, Y + 2 + j, 2, 3, '#1A1A1A'); } R(fq, X + 4, Y + 2, 14, 20, 'rgba(36,198,109,.10)'); } }

    /* 줄마다: 벽 + 가구(줄 단위로 자름) */
    const rows = []; for (let ty = 0; ty < D.H; ty++) { const [c, q] = mk(W, TS + TOPPAD); rows.push({ c, q }); }
    const [wc, wq] = mk(W, H + TOPPAD);
    for (let ty = 0; ty < D.H; ty++) for (let tx = 0; tx < D.W; tx++) if (isWall(G, tx, ty)) paintWall(wq, G, tx, ty, ctx);
    wallDecor(wq, G, def, ctx);
    for (let ty = 0; ty < D.H; ty++) rows[ty].q.drawImage(wc, 0, ty * TS, W, TS + TOPPAD, 0, 0, W, TS + TOPPAD);
    objs.sort((a, b) => (a[2] + a[4]) - (b[2] + b[4]));
    for (const o of objs) {
      const [ch, x, y, w, h] = o; if (ch === '#') continue;
      const rise = RISE[ch] || 0, Wd = w * TS, Hd = h * TS, [oc, oq] = mk(Wd, Hd + rise);
      ctx.ox = x * TS; ctx.oy = y * TS + TOPPAD; const before = ctx.anims.length, lb = ctx.lights.length;
      drawFurn(oq, ch, Wd, Hd, ctx);
      /* 밤 색으로 덮기(빛나는 것은 나중에 게임이 덧그림) */
      if (ch !== 'g') { oq.globalCompositeOperation = 'source-atop'; oq.fillStyle = PAL.night; oq.fillRect(0, 0, Wd, Hd + rise); oq.globalCompositeOperation = 'source-over'; }
      for (let j = 0; j < h; j++) {
        const ty = y + j, sy0 = j * TS, sh = j === h - 1 ? TS + rise : TS;   // 물체 그림의 j번째 칸(rise만큼 위로 솟음)
        rows[ty].q.drawImage(oc, 0, sy0, Wd, sh, x * TS, TOPPAD - rise + (j === h - 1 ? 0 : 0), Wd, sh);
      }
      for (let i = before; i < ctx.anims.length; i++) if (ctx.anims[i].row == null) ctx.anims[i].row = Math.min(D.H - 1, Math.max(y, Math.floor((ctx.anims[i].y - TOPPAD + rise) / TS)));
      void lb;
    }
    /* 벽 장식 · 창 움직임의 줄 = 0 */
    for (const a of ctx.anims) if (a.row == null) a.row = 0;
    /* 굽힌 빛(벽등 · 스탠드 · 화면 · 자판기)을 바닥에 */
    for (const [x, y, r, col, a] of ctx.lights) glow(fq, x, y, r, col, a);
    /* 창 아래 달빛 */
    for (let tx = 0; tx < D.W; tx++) if (G[0][tx] === 'W') { fq.fillStyle = 'rgba(120,150,230,.07)'; fq.beginPath(); fq.moveTo(tx * TS + 2, TS + TOPPAD); fq.lineTo(tx * TS + 22, TS + TOPPAD); fq.lineTo(tx * TS + 30, TS * 3 + TOPPAD); fq.lineTo(tx * TS + 10, TS * 3 + TOPPAD); fq.fill(); }
    /* 가장자리 어둡게(비네트) */
    const [vc, vq] = mk(W, H + TOPPAD); { const g = vq.createRadialGradient(W / 2, H / 2 + TOPPAD, H * .35, W / 2, H / 2 + TOPPAD, W * .62); g.addColorStop(0, 'rgba(6,8,20,0)'); g.addColorStop(1, 'rgba(6,8,20,.42)'); vq.fillStyle = g; vq.fillRect(0, 0, W, H + TOPPAD); }
    /* 고장 난 천장 형광등 1~2곳(가끔 깜박임) */
    { const cand = []; for (let ty = 2; ty < D.H - 2; ty++) for (let tx = 2; tx < D.W - 2; tx++) if (G[ty][tx] === '.') cand.push([tx, ty]);
      const n = 1 + (hash(3, 5, seed) < .5 ? 1 : 0); for (let i = 0; i < n && cand.length; i++) { const [tx, ty] = cand[(hash(i, 11, seed) * cand.length) | 0]; ctx.anims.push({ k: 'flicker', x: tx * TS + 12, y: ty * TS + TOPPAD + 12, ph: i, row: ty }); } }
    return { floor: fc, rows, anims: ctx.anims, lights: ctx.lights, vignette: vc, TOPPAD };
  }

  /* ======================= 움직이는 것 30종 ======================= */
  const ANIM_KINDS = ['screen', 'saver', 'server', 'copier', 'paper', 'steam', 'water', 'vending', 'flicker', 'sconce', 'elev', 'elev_btn', 'exit_sign', 'exit_glow', 'clock', 'lamp',
    'blinds', 'window', 'car', 'plant', 'standby', 'reader', 'slides', 'reception', 'cctv', 'ac', 'projector', 'gate', 'tvsaver', 'emlight'];
  function anim(q, a, t) {
    const x = a.x, y = a.y;
    switch (a.k) {
      case 'screen': { const k = Math.floor(t * 3 + x) % 5; for (let i = 0; i < 4; i++) R(q, x + 1, y + 1 + i, ((i * 3 + k) % 5) + 2, 1, i === (k % 4) ? '#A7E9FF' : 'rgba(167,233,255,.45)'); glow(q, x + 4, y + 3, 9, 'rgba(90,150,255,A)', .12); break; }
      case 'saver': { const u = (t * .7 + x * .01) % 2, px = x + Math.round(Math.abs(u - 1) * 5), py = y + Math.round(Math.abs(((t * .9) % 2) - 1) * 3); R(q, x, y, 8, 5, '#101A30'); R(q, px, py, 3, 2, '#F6BF51'); glow(q, x + 4, y + 3, 8, 'rgba(90,150,255,A)', .08); break; }
      case 'server': { const on = Math.sin(t * (3 + (a.ph % 3)) + a.ph * 7) > -.2; P(q, x, y, on ? '#3CF0D0' : '#0E4A40'); P(q, x + 3, y, Math.floor(t * 6 + a.ph) % 3 ? '#4ADE80' : '#0E3A20'); P(q, x + 5, y, Math.floor(t * 2.3 + a.ph) % 4 ? '#1A3A60' : '#7CC4F0'); break; }
      case 'copier': P(q, x, y, Math.floor(t * 1.3) % 2 ? '#4ADE80' : '#1A4A2A'); P(q, x + 2, y, '#F6BF51'); break;
      case 'paper': { const u = (t * .35) % 1; if (u < .3) R(q, x, y - Math.round(u * 10), 8, 1, '#F3F7FF'); break; }
      case 'steam': for (let i = 0; i < 3; i++) { const u = (t * .6 + i / 3) % 1; q.fillStyle = `rgba(230,235,255,${.35 * (1 - u)})`; q.fillRect(Math.round(x + Math.sin(t * 2 + i) * 1.5), Math.round(y - u * 10), 1, 2); } break;
      case 'water': { const u = (t * .5) % 1; if (u < .5) { q.fillStyle = 'rgba(200,235,255,.8)'; q.fillRect(x + (u * 10 | 0) % 3 - 1, y + 2 - Math.round(u * 5), 1, 1); } break; }
      case 'vending': { const f = .5 + .5 * Math.sin(t * 2.2 + x); q.fillStyle = `rgba(190,225,255,${.12 + .1 * f})`; q.fillRect(x, y, 11, 18); break; }
      case 'flicker': { const f = Math.sin(t * 13) * Math.sin(t * 3.7 + x) > .85 ? .04 : .12; glow(q, x, y, 30, 'rgba(210,225,255,A)', f); break; }
      case 'sconce': glow(q, x, y + 2, 14 + Math.sin(t * 2 + x) * 1.5, 'rgba(255,205,140,A)', .32); break;
      case 'lamp': glow(q, x, y + 3, 10, 'rgba(255,220,150,A)', .3 + .03 * Math.sin(t * 5 + x)); break;
      case 'elev': { const n = 1 + (Math.floor(t / 2.2 + a.tx) % 15); R(q, x, y, 8, 3, '#15161F'); q.fillStyle = '#FF7A3A'; q.font = 'bold 4px monospace'; q.textBaseline = 'top'; q.fillText(String(n), x + 1, y - 1); break; }
      case 'elev_btn': P(q, x, y, Math.floor(t * 1.5) % 3 ? '#FFD16E' : '#6A5020'); break;
      case 'clock': { const m = t * .5, hh = t * .04; q.strokeStyle = '#15161F'; q.lineWidth = 1; q.beginPath(); q.moveTo(x + .5, y + .5); q.lineTo(x + .5 + Math.cos(m - 1.57) * 3, y + .5 + Math.sin(m - 1.57) * 3); q.moveTo(x + .5, y + .5); q.lineTo(x + .5 + Math.cos(hh - 1.57) * 2, y + .5 + Math.sin(hh - 1.57) * 2); q.stroke(); break; }
      case 'blinds': { const s = Math.round(Math.sin(t * .9 + x) * 1); R(q, x, y + s, a.w, 1, '#9A9EAE'); break; }
      case 'window': { /* 창밖 야경: 건물 실루엣 · 켜졌다 꺼지는 창 · 지나가는 차 불빛 */
        const s = a.seed + a.tx * 17;
        for (let i = 0; i < 3; i++) { const bx = x + ((hash(i, a.tx, s) * a.w) | 0) - 2, bh = 4 + ((hash(a.tx, i, s) * Math.max(2, a.h - 2)) | 0); R(q, bx, y + a.h - bh, 7, bh, '#0A1020'); for (let k = 0; k < bh - 2; k += 2) if (Math.sin(t * .3 + i * 3 + k + a.tx) > -.2) P(q, bx + 2 + (k % 3), y + a.h - bh + 1 + k, (k + i) % 3 ? '#FFD88A' : '#9AC8FF'); }
        break; }
      case 'car': { /* 창밖 도로를 지나가는 차 불빛(빨간 미등 · 흰 전조등) */ const u = (t * .25 + a.ph) % 1, cx = x + Math.round(u * (a.w - 3)); R(q, cx, y, 2, 1, '#FF5050'); if (a.ph > .5) P(q, cx + 2, y, '#FFF4C8'); break; }
      case 'plant': { const s = Math.round(Math.sin(t * 1.3 + (a.ph || 0)) * .8); R(q, x - 3 + s, y - 6, 2, 2, '#4A8A4A'); R(q, x + 3 + s, y - 4, 2, 2, '#2F6A3E'); break; }
      case 'standby': P(q, x, y, Math.floor(t * 1.2 + x) % 3 ? '#4ADE80' : '#1A4A2A'); break;
      case 'reader': P(q, x, y, Math.floor(t * 2 + x) % 2 ? '#D84B4B' : '#5A1A1E'); break;
      case 'slides': { const k = Math.floor(t / 2.4) % 3; R(q, x, y, 22, 12, ['#2A4A78', '#2E5A48', '#5A3E7E'][k]); R(q, x + 2, y + 2, 12, 1, '#F3F7FF'); for (let i = 0; i < 4; i++) R(q, x + 3 + i * 4, y + 10 - (i + k) % 4 * 2 - 2, 3, (i + k) % 4 * 2 + 2, '#FFCA45'); glow(q, x + 11, y + 6, 18, 'rgba(120,160,255,A)', .14); break; }
      case 'reception': { const k = Math.floor(t * 1.5) % 4; R(q, x, y, 8, 5, '#2A4A78'); R(q, x + 1, y + 1 + (k % 3), 6, 1, '#A7E9FF'); glow(q, x + 4, y + 3, 10, 'rgba(90,150,255,A)', .14); break; }
      case 'cctv': P(q, x, y, Math.floor(t * 1.6) % 2 ? '#FF3B3B' : '#5A1A1E'); break;
      case 'ac': P(q, x, y, Math.floor(t * .7 + x) % 4 ? '#4ADE80' : '#39BAFF'); if (Math.floor(t * 3) % 2) R(q, x - 12, y + 4, 8, 1, 'rgba(167,233,255,.3)'); break;
      case 'projector': { q.fillStyle = 'rgba(200,220,255,.07)'; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 8, y - 70); q.lineTo(x + 8, y - 70); q.fill(); for (let i = 0; i < 4; i++) { const u = (t * .2 + i / 4) % 1; P(q, x + Math.sin(i * 7 + t) * 3, y - u * 60, 'rgba(220,230,255,.5)'); } break; }
      case 'gate': { const on = Math.floor(t * 1.1 + x) % 4; P(q, x, y, on ? '#4ADE80' : '#D84B4B'); P(q, x + 13, y, on ? '#4ADE80' : '#D84B4B'); break; }
      case 'tvsaver': { const k = Math.floor(t / 1.8) % 3; R(q, x, y, 12, 6, ['#1A2A50', '#2A1A40', '#14303A'][k]); R(q, x + 2 + k * 2, y + 2, 4, 2, '#F6BF51'); break; }
      case 'emlight': P(q, x, y, Math.floor(t * .8) % 5 ? '#4ADE80' : '#A7FFC8'); break;
    }
  }

  /* ======================= 비상구 문(상태 7) ======================= */
  const DOOR_STATES = ['IDLE', 'APPROACH', 'OPENING', 'OPEN', 'ENTER', 'SUCCESS', 'CLOSING'];
  /* 위 벽 문: 문틀 · 녹색 금속문 · 손잡이 · 위 표지판(사람 그림) · 유도등 발광. open 0~1 */
  function drawDoor(q, ex, ey, top, st, open, t) {
    const X = ex * TS, Y = ey * TS + TOPPAD, near = st !== 'IDLE', pulse = .5 + .5 * Math.sin(t * (near ? 6 : 2.4));
    if (top) {
      const fy = Y + 4, fh = TS - 4;
      R(q, X - 2, Y, TS + 4, TS, '#1E2030'); R(q, X - 1, fy, TS + 2, fh, '#2A2D3A'); R(q, X + 1, fy + 2, TS - 2, fh - 2, '#05120C');
      const lw = Math.round((TS - 4) * (1 - open));
      if (lw > 0) { R(q, X + 2, fy + 2, lw, fh - 2, PAL.exit[0]); R(q, X + 2, fy + 2, lw, 1, PAL.exit[1]); R(q, X + 3, fy + 5, Math.max(1, lw - 2), 5, dk(PAL.exit[0], .15)); R(q, X + 3, fy + 12, Math.max(1, lw - 2), 5, dk(PAL.exit[0], .15)); if (lw > 6) { R(q, X + lw - 2, fy + 10, 2, 2, '#D7D9E2'); P(q, X + lw - 2, fy + 10, '#FFFFFF'); } }
      if (open > 0) { q.fillStyle = `rgba(116,255,171,${.25 * open})`; q.fillRect(X + 2 + lw, fy + 2, TS - 4 - lw, fh - 2); }
      R(q, X - 1, fy, 1, fh, '#7A7E8E'); R(q, X + TS, fy, 1, fh, '#4A4E5C');
      /* 표지판(문 위 벽 윗면) */
      box(q, X + 3, Y - 7, 18, 8, near ? PAL.exit[1] : PAL.exit[0], '#0A3A20'); R(q, X + 5, Y - 5, 2, 2, '#F3F7FF'); R(q, X + 7, Y - 4, 3, 1, '#F3F7FF'); R(q, X + 6, Y - 3, 2, 2, '#F3F7FF'); R(q, X + 13, Y - 5, 6, 4, '#F3F7FF'); R(q, X + 14, Y - 4, 4, 2, PAL.exit[0]);
      glow(q, X + 12, Y - 3, 16 + pulse * 4, 'rgba(36,198,109,A)', .25 + pulse * .15);
      glow(q, X + 12, Y + TS + 8, 26 + (near ? 8 : 0), 'rgba(80,255,160,A)', (near ? .2 : .12) + pulse * .06 + open * .2);
    } else {
      const fx = X, fy = Y;
      R(q, fx, fy - 4, TS, TS + 4, '#1E2030'); R(q, fx + 2, fy + 1, 8, TS - 2, '#05120C'); R(q, fx + 1, fy, 1, TS, '#7A7E8E');
      const lh = Math.round((TS - 2) * (1 - open)); if (lh > 0) { R(q, fx + 2, fy + 1, 6, lh, PAL.exit[0]); R(q, fx + 2, fy + 1, 1, lh, PAL.exit[1]); if (lh > 8) R(q, fx + 3, fy + lh - 6, 2, 2, '#D7D9E2'); }
      if (open > 0) { q.fillStyle = `rgba(116,255,171,${.25 * open})`; q.fillRect(fx + 2, fy + 1 + lh, 6, TS - 2 - lh); }
      box(q, fx + 3, fy - TS + 6, 18, 8, near ? PAL.exit[1] : PAL.exit[0], '#0A3A20'); R(q, fx + 13, fy - TS + 8, 2, 2, '#F3F7FF'); R(q, fx + 6, fy - TS + 8, 6, 4, '#F3F7FF'); R(q, fx + 7, fy - TS + 9, 4, 2, PAL.exit[0]);
      glow(q, fx + 12, fy - TS + 10, 16 + pulse * 4, 'rgba(36,198,109,A)', .25 + pulse * .15);
      glow(q, fx - 6, fy + 12, 26 + (near ? 8 : 0), 'rgba(80,255,160,A)', (near ? .2 : .12) + pulse * .06 + open * .2);
    }
  }

  /* ======================= 손전등(금속 원통 · 손잡이 · 렌즈 · LED) ======================= */
  function drawTorch(q, hx2, hy, a, on, t) {
    q.save(); q.translate(hx2, hy); q.rotate(a);
    R(q, -4, -1.5, 4, 3, '#2A2D3A'); R(q, -4, -1.5, 4, 1, '#5A5F6E');            // 손잡이(고무)
    R(q, 0, -1.5, 5, 3, '#9AA0AE'); R(q, 0, -1.5, 5, 1, '#D7D9E2');               // 금속 몸통
    R(q, 5, -2.5, 2, 5, '#B7BCC8'); R(q, 6, -2, 1, 4, on ? PAL.torch[0] : '#6A6E7E'); // 머리 · 렌즈
    P(q, 1, -1, Math.floor(t * 2) % 2 ? '#4ADE80' : '#1A4A2A');                   // LED
    q.restore();
  }
  /* 손전등 빛 그리기: 다각형(판정과 같은 꼭짓점) · 가운데 밝고 가장자리 감쇠 · 약한 외곽선. 렌즈 → 바닥 빛 이음 */
  function drawCone(q, C, lens, k, alarm) {
    if (!C.pts.length) return;
    const g = q.createRadialGradient(C.ox, C.oy, 4, C.ox, C.oy, C.L);
    const c0 = alarm ? '255,120,100' : '255,228,160';
    g.addColorStop(0, `rgba(${c0},${.42 * k})`); g.addColorStop(.55, `rgba(${c0},${.24 * k})`); g.addColorStop(1, `rgba(${c0},${.06 * k})`);
    const o = q.globalCompositeOperation; q.globalCompositeOperation = 'lighter';
    q.fillStyle = g; q.beginPath(); q.moveTo(C.ox, C.oy); for (const [x, y] of C.pts) q.lineTo(x, y); q.closePath(); q.fill();
    /* 가운데 더 밝은 띠 */
    const mid = Math.floor(C.pts.length / 2), m0 = C.pts[Math.max(0, mid - 4)], m1 = C.pts[Math.min(C.pts.length - 1, mid + 4)];
    const g2 = q.createRadialGradient(C.ox, C.oy, 2, C.ox, C.oy, C.L * .8); g2.addColorStop(0, `rgba(255,240,200,${.22 * k})`); g2.addColorStop(1, 'rgba(255,240,200,0)');
    q.fillStyle = g2; q.beginPath(); q.moveTo(C.ox, C.oy); for (let i = Math.max(0, mid - 4); i <= Math.min(C.pts.length - 1, mid + 4); i++) q.lineTo(C.pts[i][0], C.pts[i][1]); q.closePath(); q.fill(); void m0; void m1;
    if (lens) { q.fillStyle = `rgba(${c0},${.3 * k})`; q.beginPath(); q.moveTo(lens[0], lens[1] - 1); q.lineTo(C.pts[2][0] * .15 + C.ox * .85, C.pts[2][1] * .15 + C.oy * .85); q.lineTo(C.pts[C.pts.length - 3][0] * .15 + C.ox * .85, C.pts[C.pts.length - 3][1] * .15 + C.oy * .85); q.lineTo(lens[0], lens[1] + 1); q.closePath(); q.fill(); }
    q.globalCompositeOperation = o;
    q.strokeStyle = alarm ? `rgba(255,108,89,${.55 * k})` : `rgba(255,209,110,${.32 * k})`; q.lineWidth = 1; q.beginPath(); q.moveTo(C.ox, C.oy); for (const [x, y] of C.pts) q.lineTo(x, y); q.closePath(); q.stroke();
  }

  /* 소품 시트(검수용): 100종 전부 */
  function sheetProps() {
    const cols = 10, cw = 56, chh = 52, [c, q] = mk(cols * cw, Math.ceil(LIST.length / cols) * chh + 20);
    R(q, 0, 0, c.width, c.height, '#2A2D3A');
    LIST.forEach((n, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * chh + 20; R(q, x + 1, y + 1, cw - 2, chh - 2, '#3A3E4E'); PROPS[n].fn(q, x + 14, y + 10, { w: 28, h: 16, n: 2 }); q.fillStyle = '#E4E8F4'; q.font = '7px sans-serif'; q.fillText(n, x + 3, y + chh - 4); q.fillStyle = '#F6BF51'; q.fillText(PROPS[n].cat, x + cw - 9, y + 8); });
    q.fillStyle = '#F6BF51'; q.font = 'bold 10px sans-serif'; q.fillText('야간 경비 피하기 — 소품 ' + LIST.length + '종', 6, 13);
    return c;
  }
  return { PAL, TS, TOPPAD, RISE, PROPS, USED, LIST, CATS, build, anim, ANIM_KINDS, drawDoor, DOOR_STATES, drawTorch, drawCone, glow, R, P, box, ell, mk, mix, dk, lt, hash, sheetProps };
})();
