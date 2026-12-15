/* 파티션 미로(maze) v5.9 — 16비트 탑뷰 사무실 도트(코드로 한 칸씩 그림). 칸 24×24, 그림 1칸 = 화면 1px(게임이 2배로 그림).
   바닥 한 장 + 줄(행)마다 벽 · 가구 한 장(Y 정렬), 움직이는 것(문 · 화면 · LED 등)은 매 프레임 그 줄 위에 덧그림. 사원증 · 캐릭터는 화면 해상도(2배)로 따로 */
const MZ_ART = (() => {
  const D = MZ_DATA, TS = 24, RISE = 12, W = D.W * TS, H = D.H * TS;
  const PAL = {
    hud: ['#161B35', '#252C4C', '#3C456B', '#E4E8F4'], gold: ['#FFCA45', '#FFE6A1', '#E4A529'], floor: ['#8F91A5', '#A8A7B7', '#C4C0CC'],
    wall: ['#252632', '#454857', '#767C8B', '#D7D9E2'], wood: ['#855733', '#B78149', '#E0B878'], plant: ['#245A38', '#418A43', '#78C45A'],
    card: ['#1D65B9', '#39BAFF', '#A7E9FF', '#F3F7FF'], exit: ['#992D35', '#D84B4B', '#27C96F'], light: ['#FFD78B', '#FFF0C4'], ink: '#15161F'
  };
  const FONT = "'Galmuri Display','Galmuri11','Malgun Gothic',sans-serif";
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; return [c, q]; };
  const MIX = new Map();
  const hx = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const mix = (a, b, t) => { const k = a + b + t; let v = MIX.get(k); if (v) return v; const A = hx(a), B = hx(b); v = '#' + A.map((n, i) => Math.round(n + (B[i] - n) * t).toString(16).padStart(2, '0')).join(''); MIX.set(k, v); return v; };
  const dk = (c, t) => mix(c, '#000000', t), lt = (c, t) => mix(c, '#ffffff', t);
  const R = (q, x, y, w, h, c) => { if (w <= 0 || h <= 0) return; q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const P = (q, x, y, c) => { q.fillStyle = c; q.fillRect(Math.round(x), Math.round(y), 1, 1); };
  /* 테두리 있는 상자: 위 밝은 줄 · 아래 어두운 줄 */
  const box = (q, x, y, w, h, c, o) => { R(q, x, y, w, h, o || dk(c, .55)); R(q, x + 1, y + 1, w - 2, h - 2, c); R(q, x + 1, y + 1, w - 2, 1, lt(c, .28)); R(q, x + 1, y + h - 2, w - 2, 1, dk(c, .18)); };
  const ell = (q, cx, cy, rx, ry, c) => { for (let j = -ry; j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j * j) / (ry * ry + .01)))); R(q, cx - w, cy + j, w * 2 + 1, 1, c); } };
  const shadow = (q, x, y, w, h) => { R(q, x + 1, y, w - 2, h, 'rgba(20,21,31,.22)'); R(q, x, y + 1, w, h - 2, 'rgba(20,21,31,.14)'); };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const hash = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) >>> 0; h = (h ^ (h >>> 13)) * 1274126177 >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  /* 부서 색(소품 · 파티션 · 의자) */
  const DEPT = { hr: '#C9B48A', ga: '#5E9A5A', fin: '#34477A', plan: '#8A70B8', dev: '#4F7EC0', sales: '#E0873C', mkt: '#E0668E', design: '#3FB0A2', cs: '#5AA0D8', edu: '#7A8A70', secretary: '#9C6B4A', exec: '#7A4A2E', meet: '#5C6A88' };

  /* ======================= 소품 목록(106종) — 이름 · 분류 · 그리는 함수 =======================
     분류: F 사무 가구 · E 전자기기 · W 업무 소품 · B 휴게 · 탕비 · S 시설 · 안전 · O 장식 · 물류. 가구(부딪힘)는 아래 FURN이 그리고, 여기 소품은 그 위 · 벽면 · 바닥에 얹힌다 */
  const PROPS = {}, USED = new Set();
  const prop = (name, cat, fn) => { PROPS[name] = { cat, fn: fn ? (...a) => { USED.add(name); return fn(...a); } : null }; };
  const use = (...n) => n.forEach(k => USED.add(k));
  /* 전자기기 */
  prop('monitor', 'E', (q, x, y, v) => { box(q, x, y, 10, 7, '#2A2D3A', '#15161F'); R(q, x + 1, y + 1, 8, 5, v.scr || '#3E6E9E'); R(q, x + 2, y + 2, 4, 1, lt(v.scr || '#3E6E9E', .35)); R(q, x + 4, y + 7, 2, 1, '#454857'); R(q, x + 3, y + 8, 4, 1, '#2A2D3A'); });
  prop('monitor_dual', 'E', (q, x, y, v) => { PROPS.monitor.fn(q, x, y, v); PROPS.monitor.fn(q, x + 10, y, { scr: v.scr2 || '#2E5A48' }); });
  prop('laptop', 'E', (q, x, y, v) => { box(q, x, y, 9, 6, '#B7BCC8', '#5A5F6E'); R(q, x + 1, y + 1, 7, 4, v.scr || '#4A78A8'); R(q, x - 1, y + 6, 11, 2, '#8D93A3'); R(q, x, y + 6, 9, 1, '#C8CDD8'); });
  prop('keyboard', 'E', (q, x, y) => { R(q, x, y, 8, 2, '#3A3D4A'); R(q, x + 1, y, 6, 1, '#6A6E7E'); });
  prop('desk_phone', 'E', (q, x, y, v) => { box(q, x, y, 6, 4, v.c || '#2E3140'); R(q, x + 1, y - 1, 4, 1, '#454857'); P(q, x + 4, y + 2, '#7FD3FF'); });
  prop('tablet', 'E', (q, x, y) => { box(q, x, y, 6, 5, '#2A2D3A'); R(q, x + 1, y + 1, 4, 3, '#7AC0D8'); });
  prop('headset', 'E', (q, x, y) => { R(q, x, y + 1, 1, 3, '#2A2D3A'); R(q, x + 4, y + 1, 1, 3, '#2A2D3A'); R(q, x, y, 5, 1, '#454857'); R(q, x - 1, y + 2, 1, 2, '#E0873C'); });
  prop('desk_clock', 'E', (q, x, y) => { box(q, x, y, 6, 4, '#2A2D3A'); R(q, x + 1, y + 1, 4, 2, '#1A2A1C'); });
  prop('speaker', 'E', (q, x, y) => { box(q, x, y, 4, 6, '#2A2D3A'); P(q, x + 1, y + 2, '#5A5F6E'); P(q, x + 2, y + 4, '#5A5F6E'); });
  prop('router', 'E', (q, x, y) => { box(q, x, y, 8, 3, '#2E3140'); R(q, x + 1, y - 2, 1, 2, '#454857'); R(q, x + 6, y - 2, 1, 2, '#454857'); });
  prop('projector', 'E', (q, x, y) => { box(q, x, y, 8, 4, '#D7D9E2'); P(q, x + 6, y + 2, '#3E6E9E'); R(q, x + 3, y - 2, 2, 2, '#767C8B'); });
  prop('card_reader', 'E', (q, x, y) => { box(q, x, y, 4, 6, '#2A2D3A'); R(q, x + 1, y + 1, 2, 2, '#3E6E9E'); });
  prop('cctv', 'E', (q, x, y) => { R(q, x, y, 2, 3, '#767C8B'); box(q, x + 1, y + 2, 6, 3, '#D7D9E2'); P(q, x + 6, y + 3, '#2A2D3A'); });
  prop('ac_unit', 'E', (q, x, y) => { box(q, x, y, 16, 6, '#E9EBF2', '#8D93A3'); R(q, x + 2, y + 4, 12, 1, '#B7BCC8'); });
  prop('wall_switch', 'E', (q, x, y) => { box(q, x, y, 3, 4, '#E9EBF2', '#8D93A3'); });
  prop('microwave', 'E', (q, x, y) => { box(q, x, y, 10, 6, '#D7D9E2'); R(q, x + 1, y + 1, 6, 4, '#2A2D3A'); R(q, x + 8, y + 1, 1, 4, '#767C8B'); });
  prop('coffee_machine', 'E', (q, x, y) => { box(q, x, y, 7, 9, '#2E3140'); R(q, x + 1, y + 1, 5, 2, '#767C8B'); R(q, x + 2, y + 5, 3, 3, '#454857'); P(q, x + 5, y + 2, '#FF5C5C'); });
  prop('kettle', 'E', (q, x, y) => { box(q, x, y + 1, 5, 5, '#D7D9E2'); R(q, x + 5, y + 2, 1, 2, '#767C8B'); R(q, x + 1, y, 3, 1, '#767C8B'); });
  prop('wall_tv', 'E', (q, x, y, v) => { box(q, x, y, 14, 8, '#15161F'); R(q, x + 1, y + 1, 12, 6, v.scr || '#3E6E9E'); });
  prop('switch_rack', 'E', (q, x, y) => { box(q, x, y, 12, 4, '#2A2D3A'); for (let i = 0; i < 5; i++) P(q, x + 2 + i * 2, y + 2, '#4ADE80'); });
  /* 업무 소품 */
  prop('paper_stack', 'W', (q, x, y) => { R(q, x, y + 1, 6, 3, '#D7D9E2'); R(q, x, y, 6, 1, '#F3F7FF'); R(q, x + 1, y + 2, 4, 1, '#B7BCC8'); });
  prop('folder', 'W', (q, x, y, v) => { R(q, x, y, 6, 4, v.c || '#E4A529'); R(q, x, y, 3, 1, lt(v.c || '#E4A529', .3)); R(q, x + 1, y + 2, 4, 1, '#F3F7FF'); });
  prop('binders', 'W', (q, x, y) => { ['#1D65B9', '#D84B4B', '#27C96F', '#E4A529'].forEach((c, i) => { R(q, x + i * 2, y, 2, 5, c); P(q, x + i * 2, y + 1, '#F3F7FF'); }); });
  prop('sticky', 'W', (q, x, y) => { [['#FFE06A', 0, 0], ['#FF9FCB', 3, 1], ['#8EE6B0', 1, 3]].forEach(([c, a, b]) => R(q, x + a, y + b, 2, 2, c)); });
  prop('calculator', 'W', (q, x, y) => { box(q, x, y, 4, 5, '#3A3D4A'); R(q, x + 1, y + 1, 2, 1, '#9ED8A0'); P(q, x + 1, y + 3, '#D7D9E2'); P(q, x + 2, y + 3, '#D7D9E2'); });
  prop('ledger', 'W', (q, x, y) => { R(q, x, y, 6, 4, '#34477A'); R(q, x + 1, y + 1, 4, 2, '#E9EBF2'); R(q, x + 3, y, 1, 4, '#E4A529'); });
  prop('pen_cup', 'W', (q, x, y) => { R(q, x, y + 2, 3, 3, '#454857'); P(q, x, y + 1, '#D84B4B'); P(q, x + 1, y, '#1D65B9'); P(q, x + 2, y + 1, '#27C96F'); });
  prop('stapler', 'W', (q, x, y) => { R(q, x, y, 5, 2, '#D84B4B'); R(q, x, y + 2, 5, 1, '#454857'); });
  prop('mug', 'W', (q, x, y, v) => { R(q, x, y, 3, 3, v.c || '#F3F7FF'); P(q, x + 3, y + 1, v.c || '#F3F7FF'); P(q, x + 1, y, '#6B4630'); });
  prop('nameplate', 'W', (q, x, y) => { R(q, x, y, 7, 2, '#E4A529'); R(q, x + 1, y, 5, 1, '#FFE6A1'); R(q, x, y + 2, 7, 1, '#855733'); });
  prop('calendar', 'W', (q, x, y) => { box(q, x, y, 5, 5, '#F3F7FF', '#8D93A3'); R(q, x + 1, y + 1, 3, 1, '#D84B4B'); });
  prop('tray', 'W', (q, x, y) => { R(q, x, y + 2, 7, 2, '#767C8B'); R(q, x + 1, y + 1, 5, 1, '#F3F7FF'); R(q, x + 1, y, 5, 1, '#D7D9E2'); });
  prop('clipboard', 'W', (q, x, y) => { R(q, x, y, 5, 6, '#B78149'); R(q, x + 1, y + 1, 3, 4, '#F3F7FF'); R(q, x + 1, y, 3, 1, '#767C8B'); });
  prop('briefcase', 'W', (q, x, y) => { box(q, x, y + 1, 7, 5, '#6B4630'); R(q, x + 2, y, 3, 1, '#3A2A20'); P(q, x + 3, y + 3, '#E4A529'); });
  prop('book_stack', 'W', (q, x, y) => { R(q, x, y + 3, 6, 2, '#1D65B9'); R(q, x + 1, y + 1, 5, 2, '#D84B4B'); R(q, x, y, 5, 1, '#27C96F'); });
  prop('trophy', 'W', (q, x, y) => { R(q, x + 1, y, 4, 3, '#FFCA45'); P(q, x, y + 1, '#E4A529'); P(q, x + 5, y + 1, '#E4A529'); R(q, x + 2, y + 3, 2, 1, '#E4A529'); R(q, x + 1, y + 4, 4, 1, '#855733'); });
  prop('certificate', 'W', (q, x, y) => { box(q, x, y, 8, 6, '#F3F7FF', '#E4A529'); R(q, x + 2, y + 2, 4, 1, '#8D93A3'); P(q, x + 6, y + 4, '#D84B4B'); });
  prop('poster', 'W', (q, x, y, v) => { box(q, x, y, 8, 9, v.c || '#39BAFF', '#252632'); R(q, x + 2, y + 2, 4, 3, '#F3F7FF'); R(q, x + 2, y + 6, 4, 1, '#252632'); });
  prop('notice_board', 'W', (q, x, y) => { box(q, x, y, 14, 8, '#C99257', '#855733'); [['#F3F7FF', 2, 2], ['#FFE06A', 6, 1], ['#8EE6B0', 9, 3], ['#FF9FCB', 3, 5]].forEach(([c, a, b]) => R(q, x + a, y + b, 3, 2, c)); });
  prop('swatches', 'W', (q, x, y) => { ['#D84B4B', '#E4A529', '#27C96F', '#39BAFF', '#8A70B8'].forEach((c, i) => R(q, x + i, y, 1, 4, c)); });
  prop('doc_open', 'W', (q, x, y) => { R(q, x, y, 8, 5, '#F3F7FF'); R(q, x + 4, y, 1, 5, '#B7BCC8'); R(q, x + 1, y + 1, 2, 1, '#8D93A3'); R(q, x + 5, y + 2, 2, 1, '#8D93A3'); });
  /* 휴게 · 탕비 */
  prop('cup_paper', 'B', (q, x, y) => { R(q, x, y, 3, 3, '#F3F7FF'); R(q, x, y + 1, 3, 1, '#B78149'); });
  prop('snack_basket', 'B', (q, x, y) => { R(q, x, y + 2, 7, 3, '#B78149'); R(q, x + 1, y, 2, 2, '#D84B4B'); R(q, x + 3, y + 1, 2, 1, '#FFCA45'); R(q, x + 5, y, 1, 2, '#27C96F'); });
  prop('fruit_bowl', 'B', (q, x, y) => { R(q, x, y + 2, 7, 2, '#D7D9E2'); P(q, x + 1, y + 1, '#D84B4B'); P(q, x + 3, y + 1, '#FFCA45'); P(q, x + 5, y + 1, '#78C45A'); P(q, x + 2, y, '#D84B4B'); });
  prop('dish_rack', 'B', (q, x, y) => { R(q, x, y + 3, 8, 1, '#767C8B'); for (let i = 0; i < 4; i++) R(q, x + 1 + i * 2, y, 1, 3, '#E9EBF2'); });
  prop('sink', 'B', (q, x, y) => { R(q, x, y, 9, 5, '#B7BCC8'); R(q, x + 1, y + 1, 7, 3, '#8D93A3'); R(q, x + 4, y - 2, 1, 3, '#D7D9E2'); });
  prop('toaster', 'B', (q, x, y) => { box(q, x, y, 6, 4, '#D84B4B'); R(q, x + 1, y, 1, 1, '#15161F'); R(q, x + 4, y, 1, 1, '#15161F'); });
  prop('cup_dispenser', 'B', (q, x, y) => { R(q, x, y, 3, 8, '#D7D9E2'); R(q, x, y + 7, 3, 1, '#F3F7FF'); });
  prop('magazine_rack', 'B', (q, x, y) => { R(q, x, y + 2, 8, 4, '#855733'); R(q, x + 1, y, 2, 3, '#39BAFF'); R(q, x + 4, y, 2, 3, '#FFCA45'); });
  prop('menu_board', 'B', (q, x, y) => { box(q, x, y, 12, 8, '#2F3A30', '#855733'); R(q, x + 2, y + 2, 5, 1, '#F3F7FF'); R(q, x + 2, y + 4, 7, 1, '#FFE6A1'); R(q, x + 2, y + 6, 4, 1, '#F3F7FF'); });
  prop('water_bottle', 'B', (q, x, y) => { R(q, x, y + 1, 3, 5, '#7FC8F0'); P(q, x + 1, y, '#1D65B9'); });
  prop('tea_tin', 'B', (q, x, y) => { R(q, x, y, 3, 4, '#27C96F'); R(q, x, y, 3, 1, '#E4A529'); });
  prop('napkin', 'B', (q, x, y) => { R(q, x, y, 4, 3, '#F3F7FF'); R(q, x + 1, y - 1, 2, 1, '#F3F7FF'); });
  prop('cookie_jar', 'B', (q, x, y) => { R(q, x, y + 1, 4, 4, '#C4E4F0'); R(q, x + 1, y + 2, 2, 2, '#B78149'); R(q, x, y, 4, 1, '#855733'); });
  prop('ice_bucket', 'B', (q, x, y) => { R(q, x, y + 1, 5, 4, '#B7BCC8'); R(q, x + 1, y, 3, 1, '#E9EBF2'); });
  /* 시설 · 안전 */
  prop('extinguisher', 'S', (q, x, y) => { box(q, x, y, 8, 10, '#C9CED9', '#767C8B'); R(q, x + 2, y + 2, 4, 7, '#D84B4B'); R(q, x + 3, y + 1, 2, 1, '#15161F'); });
  prop('exit_sign', 'S', (q, x, y) => { box(q, x, y, 12, 5, '#27C96F', '#145C34'); R(q, x + 2, y + 1, 2, 3, '#F3F7FF'); R(q, x + 5, y + 2, 5, 1, '#F3F7FF'); });
  prop('emergency_light', 'S', (q, x, y) => { box(q, x, y, 8, 3, '#E9EBF2', '#767C8B'); P(q, x + 2, y + 1, '#FFCA45'); P(q, x + 5, y + 1, '#FFCA45'); });
  prop('smoke_detector', 'S', (q, x, y) => { ell(q, x + 2, y + 1, 2, 1, '#E9EBF2'); P(q, x + 2, y + 1, '#D84B4B'); });
  prop('trash_bin', 'S', (q, x, y) => { R(q, x, y + 1, 5, 5, '#5A5F6E'); R(q, x, y, 5, 1, '#8D93A3'); R(q, x + 1, y + 2, 3, 1, '#767C8B'); });
  prop('recycle_bin', 'S', (q, x, y) => { R(q, x, y + 1, 5, 5, '#2F7FC8'); R(q, x, y, 5, 1, '#7FC8F0'); P(q, x + 2, y + 3, '#F3F7FF'); });
  prop('vent', 'S', (q, x, y) => { box(q, x, y, 10, 4, '#B7BCC8', '#767C8B'); R(q, x + 1, y + 1, 8, 1, '#767C8B'); R(q, x + 1, y + 3, 8, 0, '#767C8B'); });
  prop('outlet_floor', 'S', (q, x, y) => { R(q, x, y, 4, 4, '#8D93A3'); R(q, x + 1, y + 1, 2, 2, '#454857'); });
  prop('restroom_sign', 'S', (q, x, y) => { box(q, x, y, 10, 6, '#F3F7FF', '#454857'); R(q, x + 2, y + 1, 2, 4, '#1D65B9'); R(q, x + 6, y + 1, 2, 4, '#D84B4B'); });
  prop('floor_sign', 'S', (q, x, y) => { box(q, x, y, 10, 6, '#252C4C', '#15161F'); R(q, x + 2, y + 2, 6, 2, '#FFCA45'); });
  prop('sprinkler', 'S', (q, x, y) => { P(q, x + 1, y, '#B7BCC8'); R(q, x, y + 1, 3, 1, '#D84B4B'); });
  prop('hydrant_box', 'S', (q, x, y) => { box(q, x, y, 10, 8, '#D84B4B', '#992D35'); R(q, x + 2, y + 2, 6, 4, '#F3F7FF'); R(q, x + 4, y + 3, 2, 2, '#D84B4B'); });
  prop('first_aid', 'S', (q, x, y) => { box(q, x, y, 8, 6, '#F3F7FF', '#8D93A3'); R(q, x + 3, y + 1, 2, 4, '#27C96F'); R(q, x + 2, y + 2, 4, 2, '#27C96F'); });
  prop('caution_tape', 'S', (q, x, y, v) => { for (let i = 0; i < (v.w || 12); i++) R(q, x + i, y, 1, 2, (i >> 1) % 2 ? '#15161F' : '#FFCA45'); });
  prop('wall_lamp', 'S', (q, x, y) => { R(q, x + 1, y, 4, 1, '#855733'); R(q, x, y + 1, 6, 3, '#FFD78B'); R(q, x + 1, y + 2, 4, 1, '#FFF0C4'); });
  /* 장식 · 물류 */
  prop('plant_small', 'O', (q, x, y) => { R(q, x + 1, y + 4, 4, 3, '#B5643C'); R(q, x, y + 1, 6, 3, '#418A43'); P(q, x + 1, y, '#78C45A'); P(q, x + 4, y, '#78C45A'); });
  prop('cactus', 'O', (q, x, y) => { R(q, x + 1, y + 4, 3, 2, '#B5643C'); R(q, x + 2, y, 1, 4, '#418A43'); P(q, x + 1, y + 2, '#418A43'); P(q, x + 3, y + 1, '#78C45A'); });
  prop('flower_vase', 'O', (q, x, y) => { R(q, x + 1, y + 3, 3, 3, '#7FC8F0'); P(q, x, y + 1, '#D84B4B'); P(q, x + 2, y, '#FFCA45'); P(q, x + 4, y + 1, '#FF9FCB'); R(q, x + 2, y + 1, 1, 2, '#418A43'); });
  prop('frame_art', 'O', (q, x, y, v) => { box(q, x, y, 12, 8, '#E0B878', '#855733'); R(q, x + 2, y + 2, 8, 4, v.c || '#7FC8F0'); R(q, x + 2, y + 5, 8, 1, '#418A43'); P(q, x + 7, y + 3, '#FFCA45'); });
  prop('wall_clock', 'O', (q, x, y) => { ell(q, x + 4, y + 4, 4, 4, '#252632'); ell(q, x + 4, y + 4, 3, 3, '#F3F7FF'); });
  prop('rug', 'O', (q, x, y, v) => { R(q, x, y, v.w, v.h, v.c || '#8A3A3A'); R(q, x + 1, y + 1, v.w - 2, v.h - 2, lt(v.c || '#8A3A3A', .12)); R(q, x + 3, y + 3, v.w - 6, v.h - 6, v.c || '#8A3A3A'); R(q, x + 4, y + 4, v.w - 8, v.h - 8, v.c2 || '#C99257'); });
  prop('logo_mat', 'O', (q, x, y, v) => { R(q, x, y, v.w, v.h, '#2F3A30'); R(q, x + 1, y + 1, v.w - 2, v.h - 2, '#3E5A40'); R(q, x + v.w / 2 - 3, y + v.h / 2 - 2, 6, 4, '#FFCA45'); R(q, x + v.w / 2 - 2, y + v.h / 2 - 1, 4, 2, '#3E5A40'); });
  prop('box_small', 'O', (q, x, y) => { box(q, x, y, 7, 6, '#C99257'); R(q, x + 3, y + 1, 1, 4, '#E0B878'); });
  prop('cart', 'O', (q, x, y) => { R(q, x, y, 9, 5, '#767C8B'); R(q, x + 1, y + 1, 7, 3, '#C99257'); P(q, x + 1, y + 5, '#15161F'); P(q, x + 7, y + 5, '#15161F'); });
  prop('umbrella_stand', 'O', (q, x, y) => { R(q, x, y + 3, 4, 4, '#454857'); R(q, x + 1, y, 1, 3, '#1D65B9'); R(q, x + 2, y + 1, 1, 2, '#D84B4B'); });
  prop('coat_rack', 'O', (q, x, y) => { R(q, x + 2, y, 1, 9, '#855733'); R(q, x, y + 1, 5, 1, '#855733'); R(q, x - 1, y + 2, 2, 4, '#454857'); R(q, x + 4, y + 2, 2, 3, '#8A3A3A'); });
  prop('logo_sign', 'O', (q, x, y, v) => { box(q, x, y, v.w || 22, 7, '#252C4C', '#15161F'); R(q, x + 2, y + 2, 3, 3, '#FFCA45'); R(q, x + 6, y + 3, (v.w || 22) - 9, 1, '#FFE6A1'); });
  prop('stone_path', 'O', (q, x, y) => { ell(q, x + 3, y + 2, 3, 2, '#C4C0CC'); ell(q, x + 3, y + 2, 2, 1, '#D7D9E2'); });
  prop('flower_bed', 'O', (q, x, y) => { for (let i = 0; i < 4; i++) { P(q, x + i * 2, y + (i % 2), ['#D84B4B', '#FFCA45', '#FF9FCB', '#F3F7FF'][i]); P(q, x + i * 2, y + 1 + (i % 2), '#418A43'); } });
  prop('pallet', 'O', (q, x, y) => { R(q, x, y, 12, 2, '#B78149'); R(q, x, y + 3, 12, 2, '#B78149'); R(q, x + 1, y + 2, 2, 1, '#855733'); R(q, x + 9, y + 2, 2, 1, '#855733'); });
  prop('paper_floor', 'O', (q, x, y) => { R(q, x, y, 5, 4, '#F3F7FF'); R(q, x + 1, y + 1, 3, 1, '#B7BCC8'); R(q, x + 1, y + 3, 2, 0, '#B7BCC8'); });
  prop('cable_cover', 'O', (q, x, y, v) => { R(q, x, y, v.w || 12, 2, '#5A5F6E'); R(q, x, y, v.w || 12, 1, '#767C8B'); });
  prop('cushion', 'O', (q, x, y, v) => { box(q, x, y, 5, 4, v.c || '#FFCA45'); });
  /* 사무 가구(아래 FURN 그림을 목록에도 올림: 실제 그림은 FURN) */
  ['desk', 'desk_partition', 'exec_desk', 'office_chair', 'exec_chair', 'meeting_table', 'round_table', 'cabinet', 'bookshelf', 'box_pile', 'sofa', 'leather_sofa',
    'armchair', 'beanbag', 'reception_desk', 'kitchen_counter', 'card_locker', 'whiteboard', 'coffee_table', 'cafe_stool'].forEach(n => prop(n, 'F', null));
  ['server_rack', 'vending', 'fridge', 'water_purifier', 'copier', 'elevator', 'display_stand'].forEach(n => prop(n, 'E', null));
  ['big_plant', 'garden_tree', 'stairs', 'toilet_stall', 'wash_basin'].forEach(n => prop(n, n === 'stairs' || n.startsWith('toilet') || n === 'wash_basin' ? 'S' : 'O', null));

  /* ======================= 바닥 ======================= */
  function floorTile(q, kind, tint, x, y, inRoom) {
    const X = x * TS, Y = y * TS, k = (D.KIND[kind] || { floor: 'hall' }).floor;
    if (k === 'hall') {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = X + i * 12, b = Y + j * 12, odd = (x * 2 + i + y * 2 + j) % 2; R(q, a, b, 12, 12, odd ? '#A8A7B7' : '#9E9DB0'); R(q, a, b, 12, 1, odd ? '#B6B5C4' : '#ABAABC'); R(q, a, b, 1, 12, odd ? '#B2B1C0' : '#A6A5B7'); R(q, a + 11, b, 1, 12, '#8F91A5'); R(q, a, b + 11, 12, 1, '#8F91A5'); }
      if (hash(x, y) < .3) P(q, X + 3 + Math.floor(hash(x, y, 1) * 18), Y + 3 + Math.floor(hash(x, y, 2) * 18), '#C4C0CC');
    } else if (k === 'marble') {
      R(q, X, Y, TS, TS, '#CFCBD6'); R(q, X, Y, TS, 1, '#DCD9E2'); R(q, X, Y, 1, TS, '#D8D5DF'); R(q, X + 23, Y, 1, TS, '#AEAABA'); R(q, X, Y + 23, TS, 1, '#AEAABA');
      const s = hash(x, y, 3); for (let i = 0; i < 10; i++) { const vx = X + 2 + Math.floor(s * 12) + i, vy = Y + 3 + Math.floor((i * i * .18 + s * 6)) % 18; if (vx < X + 22) P(q, vx, vy, '#BDB8C8'); }
      if ((x + y) % 2 === 0) { P(q, X + 11, Y + 11, '#E4A529'); P(q, X + 12, Y + 12, '#E4A529'); P(q, X + 12, Y + 11, '#FFCA45'); P(q, X + 11, Y + 12, '#FFCA45'); }
    } else if (k === 'carpet') {
      const base = mix('#7E8196', tint || '#7E8196', .32);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = X + i * 8, b = Y + j * 8, v = (i + j + x + y) % 2; R(q, a, b, 8, 8, v ? base : dk(base, .06)); for (let k2 = 0; k2 < 4; k2++) if (v) R(q, a + k2 * 2, b, 1, 8, lt(base, .05)); else R(q, a, b + k2 * 2, 8, 1, dk(base, .1)); }
    } else if (k === 'wood') {
      for (let j = 0; j < 4; j++) { const b = Y + j * 6, off = ((y * 4 + j) * 7) % 24; R(q, X, b, TS, 6, j % 2 ? '#B78149' : '#AE7942'); R(q, X, b, TS, 1, '#C99257'); R(q, X, b + 5, TS, 1, '#855733'); const sx = X + (off + 13) % 24; R(q, sx, b, 1, 6, '#855733'); if (hash(x, y, j) < .4) R(q, X + Math.floor(hash(x, y, j + 9) * 18), b + 2, 3, 1, '#A06A38'); }
    } else if (k === 'tile') {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = X + i * 8, b = Y + j * 8; R(q, a, b, 8, 8, '#C4C6D0'); R(q, a + 1, b + 1, 7, 7, (i + j) % 2 ? '#E4E6EE' : '#DCDFE8'); P(q, a + 2, b + 2, '#F3F7FF'); }
    } else if (k === 'dark') {
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const a = X + i * 12, b = Y + j * 12; R(q, a, b, 12, 12, '#3A3E4E'); R(q, a + 1, b + 1, 10, 10, '#2B2E3B'); for (let k2 = 0; k2 < 3; k2++) for (let m = 0; m < 3; m++) P(q, a + 3 + k2 * 3, b + 3 + m * 3, '#232532'); }
    } else { /* concrete */
      R(q, X, Y, TS, TS, '#9A9CA6'); for (let i = 0; i < 9; i++) P(q, X + Math.floor(hash(x, y, i) * 24), Y + Math.floor(hash(x, y, i + 20) * 24), i % 2 ? '#8A8C96' : '#AAACB6');
      R(q, X, Y + 23, TS, 1, '#8A8C96'); R(q, X + 23, Y, 1, TS, '#8A8C96');
      if (hash(x, y, 7) < .15) { for (let i = 0; i < 6; i++) P(q, X + 6 + i, Y + 8 + ((i * 3) % 4), '#7E808A'); }
    }
  }

  /* ======================= 벽(2.5D: 칸 위쪽은 윗면, 아래가 트인 칸은 아래 12칸이 정면 — 벽이 위 칸을 가리지 않아 한 칸 복도도 다 보임) ======================= */
  const WALLC = {
    concrete: { cap: '#252632', cap2: '#2B2C3A', rim: '#454857', face: '#767C8B', face2: '#666B7A', top: '#8D93A3', base: '#454857' },
    window: { cap: '#252632', cap2: '#2B2C3A', rim: '#454857', face: '#767C8B', face2: '#666B7A', top: '#8D93A3', base: '#454857' },
    outer: { cap: '#252632', cap2: '#2B2C3A', rim: '#454857', face: '#767C8B', face2: '#666B7A', top: '#8D93A3', base: '#454857' },
    glass: { cap: '#8D97AA', cap2: '#B9CFE0', rim: '#D7D9E2', face: '#9FCFEA', face2: '#7DB4D6', top: '#D7F1FF', base: '#5A6478' },
    wood: { cap: '#4A3020', cap2: '#563824', rim: '#855733', face: '#B78149', face2: '#A06A38', top: '#E0B878', base: '#5A3A22' },
    metal: { cap: '#2F3440', cap2: '#363C4A', rim: '#5A6270', face: '#767C8B', face2: '#5F6675', top: '#A8B0C0', base: '#2A2D3A' }
  };
  function wallTile(q, M, x, y, isWall, deco) {
    const X = x * TS, Y = y * TS, m = M.mat[y][x] || 'concrete', C = WALLC[m];
    const up = isWall(x, y - 1), lf = isWall(x - 1, y), rt = isWall(x + 1, y), dn = isWall(x, y + 1);
    /* 윗면 */
    R(q, X, Y, TS, TS, C.cap);
    if (m === 'glass') { R(q, X + 3, Y + 3, TS - 6, TS - 6, C.cap2); for (let i = 0; i < 4; i++) P(q, X + 6 + i, Y + 12 - i, '#F3F7FF'); }
    else if (m === 'wood') { for (let i = 0; i < 3; i++) R(q, X, Y + 4 + i * 8, TS, 1, C.cap2); }
    else if (m === 'metal') { R(q, X + 4, Y + 4, 1, 1, C.rim); R(q, X + 19, Y + 4, 1, 1, C.rim); R(q, X + 4, Y + 19, 1, 1, C.rim); R(q, X + 19, Y + 19, 1, 1, C.rim); }
    else { if ((x + y) % 2) R(q, X + 2, Y + 2, TS - 4, TS - 4, C.cap2); }
    if (!up) { R(q, X, Y, TS, 1, PAL.ink); R(q, X, Y + 1, TS, 2, C.rim); }
    if (!lf) { R(q, X, Y, 1, TS, PAL.ink); R(q, X + 1, Y + (up ? 0 : 1), 2, TS - (up ? 0 : 1), C.rim); }
    if (!rt) { R(q, X + TS - 1, Y, 1, TS, PAL.ink); R(q, X + TS - 3, Y + (up ? 0 : 1), 2, TS - (up ? 0 : 1), dk(C.rim, .2)); }
    if (!dn) {
      /* 정면 */
      const fy = Y + TS - RISE;
      R(q, X, fy - 1, TS, 1, PAL.ink);
      if (m === 'window' && y === 0) {
        /* 바깥 창: 하늘 · 도시는 움직임 층에서, 여기선 창틀 · 블라인드 자리 */
        R(q, X, fy, TS, RISE, '#3A5A88'); R(q, X, fy, TS, 1, C.top); R(q, X + 11, fy, 2, RISE, C.rim); R(q, X, fy, 1, RISE, C.rim); R(q, X, fy + RISE - 2, TS, 2, '#D7D9E2');
      } else if (m === 'glass') {
        R(q, X, fy, TS, RISE, C.face); R(q, X, fy, TS, 1, C.top); for (let i = 0; i < 5; i++) P(q, X + 4 + i, fy + 8 - i, '#E8F8FF'); R(q, X, fy + 5, TS, 2, 'rgba(243,247,255,.55)'); R(q, X, fy + RISE - 1, TS, 1, C.base); if (!rt) R(q, X + TS - 1, fy, 1, RISE, C.base);
      } else if (m === 'wood') {
        R(q, X, fy, TS, RISE, C.face); R(q, X, fy, TS, 2, C.top); for (let i = 3; i < TS; i += 6) R(q, X + i, fy + 2, 1, RISE - 4, C.face2); R(q, X, fy + RISE - 2, TS, 2, C.base);
      } else if (m === 'metal') {
        R(q, X, fy, TS, RISE, C.face); R(q, X, fy, TS, 1, C.top); R(q, X, fy + 4, TS, 1, C.face2); R(q, X, fy + 7, TS, 1, C.face2); for (let i = 0; i < TS; i++) R(q, X + i, fy + RISE - 2, 1, 2, (i >> 1) % 2 ? '#15161F' : '#FFCA45');
      } else {
        R(q, X, fy, TS, RISE, C.face); R(q, X, fy, TS, 1, C.top); R(q, X, fy + 1, TS, 1, lt(C.face, .1)); R(q, X, fy + RISE - 2, TS, 2, C.base); if (hash(x, y, 5) < .3) P(q, X + 5 + Math.floor(hash(x, y, 6) * 14), fy + 5, C.face2);
      }
      if (deco) deco(q, X, fy);
    }
  }

  /* ======================= 가구(부딪힘) — 칸 또는 이어진 덩어리 ======================= */
  const chairF = (q, x, y, c) => { R(q, x + 1, y + 5, 8, 3, dk(c, .3)); box(q, x, y, 10, 6, c); R(q, x + 2, y + 1, 6, 1, lt(c, .35)); P(q, x + 1, y + 8, '#15161F'); P(q, x + 8, y + 8, '#15161F'); };   // 의자(앞에서 등받이)
  const chairB = (q, x, y, c) => { box(q, x, y, 10, 4, dk(c, .1)); };                                                                                         // 의자(탁자 너머 등받이 윗부분)
  function deskKit(dept, r, v) {
    const S = ['#3E6E9E', '#2E5A48', '#5A3E7E', '#7E5A2E', '#3E7E7A'][Math.floor(r() * 5)];
    const m = { dev: [['monitor_dual', 1, -3, { scr: '#2E5A48', scr2: '#3E6E9E' }], ['keyboard', 7, 6], ['mug', 19, 6, { c: ['#F3F7FF', '#D84B4B', '#39BAFF'][Math.floor(r() * 3)] }]],
      hr: [['monitor', 2, -3, { scr: S }], ['paper_stack', 15, 2], ['folder', 14, 7, { c: '#C9B48A' }]], fin: [['monitor', 2, -3, { scr: S }], ['calculator', 15, 3], ['ledger', 14, 8]],
      plan: [['monitor', 2, -3, { scr: S }], ['sticky', 15, 2], ['pen_cup', 18, 6]], sales: [['monitor', 2, -3, { scr: S }], ['desk_phone', 15, 3, { c: '#E0873C' }], ['doc_open', 12, 8]],
      mkt: [['laptop', 3, 0, { scr: '#E0668E' }], ['swatches', 15, 2], ['mug', 18, 7, { c: '#FFCA45' }]], design: [['laptop', 2, 0, { scr: '#3FB0A2' }], ['tablet', 14, 3], ['swatches', 19, 4]],
      cs: [['monitor', 2, -3, { scr: S }], ['headset', 15, 3], ['calendar', 18, 2]], ga: [['monitor', 2, -3, { scr: S }], ['stapler', 15, 3], ['tray', 14, 8]],
      edu: [['laptop', 3, 0, {}], ['book_stack', 15, 3]], secretary: [['monitor', 2, -3, { scr: S }], ['desk_phone', 15, 3, {}], ['calendar', 18, 7]] };
    return m[dept] || [['monitor', 2, -3, { scr: S }], ['paper_stack', 15, 3], [r() < .5 ? 'mug' : 'pen_cup', 18, 7, { c: '#F3F7FF' }]];
  }
  /* 책상 한 칸: 위 칸 쪽 파티션 · 상판 · 모니터 · 의자(앞) */
  function desk(q, X, Y, ctx) {
    const dept = ctx.kind, tint = DEPT[dept] || '#767C8B', r = ctx.r, part = !!(D.KIND[dept] && D.KIND[dept].dept);
    shadow(q, X + 1, Y + 20, 22, 3);
    if (part) { R(q, X, Y - 7, TS, 7, dk(tint, .5)); R(q, X + 1, Y - 6, TS - 2, 5, tint); R(q, X + 1, Y - 6, TS - 2, 1, lt(tint, .35)); R(q, X, Y - 7, TS, 1, '#D7D9E2'); }
    const top = dept === 'exec' || dept === 'secretary' ? '#C99257' : '#E4E6EE', edge = dept === 'exec' || dept === 'secretary' ? '#855733' : '#A8A7B7';
    R(q, X + 1, Y + 1, 22, 13, dk(edge, .3)); R(q, X + 2, Y + 1, 20, 11, top); R(q, X + 2, Y + 1, 20, 1, lt(top, .4)); R(q, X + 2, Y + 12, 20, 3, edge); R(q, X + 2, Y + 15, 2, 4, dk(edge, .3)); R(q, X + 20, Y + 15, 2, 4, dk(edge, .3));
    for (const [n, a, b, v] of deskKit(dept, r)) PROPS[n].fn(q, X + a, Y + b + 1, v || {});
    chairF(q, X + 7, Y + 13, dept === 'exec' ? '#3A2A20' : dk(tint, .25)); use('desk', 'office_chair'); if (part) use('desk_partition');
    const v2 = r(); if (v2 < .14) PROPS.trash_bin.fn(q, X + 18, Y + 15, {}); else if (v2 < .22) PROPS.recycle_bin.fn(q, X + 1, Y + 15, {}); else if (v2 < .3 && (dept === 'design' || dept === 'mkt' || dept === 'plan')) PROPS.cactus.fn(q, X + 19, Y - 2, {});
  }
  function execDesk(q, cp, ctx) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS;
    /* 뒤 가죽 의자(가구 위쪽으로) */
    const cx = X + Math.floor(w / 2) - 6; R(q, cx, Y - 10, 12, 12, '#3A2A20'); R(q, cx + 1, Y - 9, 10, 10, '#5A3A26'); R(q, cx + 2, Y - 8, 8, 2, '#7A4A2E');
    shadow(q, X + 1, Y + 20, w - 2, 3);
    R(q, X + 1, Y + 1, w - 2, 15, '#5A3A22'); R(q, X + 2, Y + 2, w - 4, 11, '#B78149'); R(q, X + 2, Y + 2, w - 4, 1, '#E0B878'); for (let i = 6; i < w - 4; i += 7) R(q, X + 2 + i, Y + 3, 1, 9, '#A06A38');
    R(q, X + 2, Y + 13, w - 4, 7, '#855733'); R(q, X + 4, Y + 15, w - 8, 3, '#6B4630'); R(q, X + 4, Y + 15, w - 8, 1, '#E4A529');
    use('exec_desk', 'exec_chair'); PROPS.laptop.fn(q, X + 5, Y + 3, { scr: '#3E6E9E' }); PROPS.nameplate.fn(q, X + w - 16, Y + 10, {}); PROPS.trophy.fn(q, X + w - 7, Y + 7, {}); PROPS.briefcase.fn(q, X + 2, Y + 15, {}); PROPS.desk_clock.fn(q, X + w - 12, Y + 3, {}); PROPS.pen_cup.fn(q, X + w - 20, Y + 3, {}); if (w > 48) { PROPS.doc_open.fn(q, X + 22, Y + 6, {}); PROPS.flower_vase.fn(q, X + w - 30, Y + 2, {}); }
    return [X + w - 12 + 1, Y + 4];   // 탁상시계 화면 자리
  }
  function meetTable(q, cp, ctx) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS, wood = ctx.kind === 'exec' || ctx.kind === 'secretary';
    const tc = wood ? '#B78149' : '#E9EBF2', te = wood ? '#855733' : '#8D93A3', cc = DEPT[ctx.kind] || '#5C6A88';
    use('meeting_table', 'office_chair'); for (let i = 8; i < w - 8; i += 12) chairB(q, X + i - 1, Y - 2, cc);
    shadow(q, X + 3, Y + h - 5, w - 6, 4);
    R(q, X + 3, Y + 1, w - 6, h - 6, dk(te, .3)); R(q, X + 4, Y + 2, w - 8, h - 10, tc); R(q, X + 4, Y + 2, w - 8, 1, lt(tc, .4)); R(q, X + 4, Y + h - 8, w - 8, 3, te);
    if (!wood) R(q, X + 8, Y + Math.floor(h / 2) - 4, w - 16, 2, '#D7D9E2');
    for (let i = 8; i < w - 10; i += 12) { PROPS[(i / 12 | 0) % 3 === 1 ? 'laptop' : 'doc_open'].fn(q, X + i, Y + 5, { scr: '#3E6E9E' }); if (h > 30) PROPS.water_bottle.fn(q, X + i + 4, Y + h - 17, {}); }
    if (h > 30) PROPS.desk_phone.fn(q, X + Math.floor(w / 2) - 3, Y + Math.floor(h / 2) - 1, {});
    for (let i = 8; i < w - 8; i += 12) chairF(q, X + i - 1, Y + h - 9, cc);
  }
  function roundTable(q, X, Y, ctx) {
    const cafe = ctx.kind === 'cafe' || ctx.kind === 'pantry', lounge = ctx.kind === 'lounge';
    shadow(q, X + 4, Y + 18, 16, 4);
    use(lounge ? 'coffee_table' : cafe ? 'cafe_stool' : 'round_table');
    if (lounge) { /* 낮은 커피 탁자 */ R(q, X + 3, Y + 8, 18, 9, '#855733'); R(q, X + 4, Y + 8, 16, 6, '#B78149'); R(q, X + 4, Y + 8, 16, 1, '#E0B878'); PROPS.magazine_rack.fn(q, X + 6, Y + 6, {}); PROPS.mug.fn(q, X + 15, Y + 9, { c: '#F3F7FF' }); return [X + 16, Y + 7]; }
    R(q, X + 6, Y - 1, 12, 4, '#5C6A88'); if (cafe) { R(q, X + 1, Y + 8, 4, 4, '#D84B4B'); R(q, X + 19, Y + 8, 4, 4, '#D84B4B'); }
    ell(q, X + 12, Y + 9, 9, 6, '#855733'); ell(q, X + 12, Y + 8, 8, 5, cafe ? '#F3F7FF' : '#B78149'); R(q, X + 6, Y + 5, 12, 1, cafe ? '#FFFFFF' : '#E0B878'); R(q, X + 11, Y + 14, 2, 4, '#454857');
    PROPS.cup_paper.fn(q, X + 8, Y + 6, {}); PROPS.mug.fn(q, X + 14, Y + 8, { c: '#39BAFF' });
    chairF(q, X + 7, Y + 14, '#5C6A88');
    return [X + 9, Y + 5];
  }
  function cabinet(q, X, Y, ctx) {
    const c = ctx.kind === 'hr' ? '#D8C9A6' : ctx.kind === 'fin' ? '#5A6A90' : '#B7BCC8';
    use('cabinet'); shadow(q, X + 2, Y + 20, 20, 3);
    box(q, X + 3, Y - 8, 18, 28, c); if (ctx.kind === 'hr' && ctx.r() < .5) PROPS.clipboard.fn(q, X + 15, Y + 9, {}); R(q, X + 4, Y - 7, 16, 2, lt(c, .3));
    for (let i = 0; i < 3; i++) { R(q, X + 4, Y - 3 + i * 8, 16, 1, dk(c, .3)); R(q, X + 9, Y + 1 + i * 8, 6, 2, dk(c, .45)); R(q, X + 10, Y + 1 + i * 8, 4, 1, lt(c, .4)); }
    if (ctx.r() < .6) PROPS[['binders', 'plant_small', 'box_small', 'paper_stack'][Math.floor(ctx.r() * 4)]].fn(q, X + 7, Y - 14, {});
  }
  function shelf(q, cp, ctx) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS, r = ctx.r;
    use('bookshelf'); shadow(q, X + 1, Y + h - 4, w - 2, 3);
    R(q, X + 1, Y - 16, w - 2, h + 15, '#5A3A22'); R(q, X + 2, Y - 15, w - 4, h + 12, '#855733');
    for (let yy = Y - 13; yy < Y + h - 6; yy += 9) {
      R(q, X + 3, yy, w - 6, 7, '#3A2618');
      for (let xx = X + 3; xx < X + w - 4;) { const bw = 2 + Math.floor(r() * 2), bh = 4 + Math.floor(r() * 3); if (r() < .12) { xx += 3; continue; } R(q, xx, yy + 7 - bh, bw, bh, ['#1D65B9', '#D84B4B', '#27C96F', '#E4A529', '#8A70B8', '#F3F7FF', '#C99257'][Math.floor(r() * 7)]); P(q, xx, yy + 7 - bh, '#F3F7FF'); xx += bw; }
      R(q, X + 2, yy + 7, w - 4, 2, '#B78149');
    }
  }
  function boxPile(q, X, Y, ctx) {
    const r = ctx.r; use('box_pile'); shadow(q, X + 1, Y + 20, 22, 3);
    if (r() < .5) PROPS.pallet.fn(q, X + 6, Y + 17, {});
    box(q, X + 1, Y + 6, 12, 14, '#C99257'); R(q, X + 6, Y + 7, 2, 12, '#E0B878'); box(q, X + 12, Y + 9, 11, 11, '#B78149'); R(q, X + 13, Y + 13, 9, 1, '#E0B878');
    box(q, X + 4, Y - 4, 12, 11, r() < .5 ? '#D8B07A' : '#C99257'); R(q, X + 6, Y - 1, 5, 3, '#F3F7FF'); R(q, X + 7, Y, 3, 1, '#454857');
    if (r() < .5) PROPS.caution_tape.fn(q, X + 1, Y + 16, { w: 12 }); else PROPS.cart.fn(q, X + 13, Y + 4, {});
  }
  function rack(q, cp, ctx, anims) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS;
    use('server_rack'); shadow(q, X + 1, Y + h - 4, w - 2, 3);
    for (let xx = X; xx < X + w; xx += TS) for (let yy = Y; yy < Y + h; yy += TS) {
      R(q, xx + 2, yy - 18, 20, 40, '#15161F'); R(q, xx + 3, yy - 17, 18, 38, '#2A2D3A'); R(q, xx + 3, yy - 17, 18, 2, '#454857');
      for (let i = 0; i < 6; i++) { R(q, xx + 4, yy - 13 + i * 6, 16, 4, '#202330'); R(q, xx + 5, yy - 12 + i * 6, 9, 1, '#3A3E4E'); }
      if (xx === X && yy === Y) PROPS.switch_rack.fn(q, xx + 6, yy - 22, {});
      anims.push({ k: 'server', x: xx + 16, y: yy - 12, row: cp.y1, n: 6 });
    }
  }
  function vending(q, X, Y, ctx, anims) {
    use('vending'); shadow(q, X + 1, Y + 20, 22, 3);
    box(q, X + 2, Y - 18, 20, 39, '#D84B4B', '#6A1E24'); R(q, X + 4, Y - 15, 12, 22, '#1A2A3A');
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) R(q, X + 5 + i * 3, Y - 14 + j * 5, 2, 3, ['#39BAFF', '#FFCA45', '#78C45A', '#F3F7FF', '#FF9FCB'][(i + j * 2) % 5]);
    R(q, X + 17, Y - 14, 3, 8, '#2A2D3A'); R(q, X + 5, Y + 11, 10, 4, '#15161F'); R(q, X + 3, Y - 17, 18, 1, '#FF8A8A');
    anims.push({ k: 'vending', x: X + 4, y: Y - 15, row: ctx.y });
  }
  function sofa(q, cp, ctx) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS, lea = ctx.kind === 'exec' || ctx.kind === 'secretary';
    const c = lea ? '#6B3A22' : ctx.kind === 'lobby' || ctx.kind === 'garden' ? '#E0873C' : ctx.kind === 'lounge' || ctx.kind === 'cafe' ? '#D8783A' : '#5C6A88';
    use(lea ? 'leather_sofa' : 'sofa'); shadow(q, X + 1, Y + h - 4, w - 2, 3);
    if (h > w) { /* 세로 소파(벽에 붙은 쪽은 등받이) */
      const left = ctx.wallSide !== 'R';
      R(q, X + 3, Y + 1, 18, h - 4, dk(c, .5)); R(q, left ? X + 3 : X + 15, Y + 1, 6, h - 4, dk(c, .1)); R(q, left ? X + 9 : X + 4, Y + 2, 11, h - 6, c);
      for (let yy = Y + 4; yy < Y + h - 6; yy += 12) R(q, left ? X + 10 : X + 5, yy, 9, 1, lt(c, .3));
      return;
    }
    R(q, X + 1, Y - 2, w - 2, 10, dk(c, .45)); R(q, X + 2, Y - 1, w - 4, 8, dk(c, .1)); R(q, X + 2, Y - 1, w - 4, 1, lt(c, .3));
    R(q, X + 1, Y + 6, w - 2, 13, dk(c, .45)); R(q, X + 2, Y + 7, w - 4, 10, c); for (let i = 12; i < w - 4; i += 12) R(q, X + i, Y + 7, 1, 10, dk(c, .2));
    R(q, X + 1, Y + 2, 4, 16, dk(c, .2)); R(q, X + w - 5, Y + 2, 4, 16, dk(c, .2)); R(q, X + 1, Y + 2, 4, 1, lt(c, .2)); R(q, X + w - 5, Y + 2, 4, 1, lt(c, .2));
    if (!lea) PROPS.cushion.fn(q, X + 6, Y + 5, { c: '#FFCA45' });
  }
  function armchair(q, X, Y, ctx) {
    const lea = ctx.kind === 'exec' || ctx.kind === 'secretary', c = lea ? '#6B3A22' : ctx.kind === 'lounge' || ctx.kind === 'cafe' ? '#E0873C' : '#4FB0A6';
    shadow(q, X + 2, Y + 19, 20, 3); const bag = !lea && (ctx.kind === 'lounge' || ctx.kind === 'cafe') && hash(ctx.x, ctx.y, 71) < .55; use(bag ? 'beanbag' : 'armchair');
    if (bag) { /* 빈백 */ ell(q, X + 12, Y + 12, 9, 7, dk(c, .3)); ell(q, X + 12, Y + 11, 8, 6, c); ell(q, X + 10, Y + 9, 4, 3, lt(c, .25)); return; }
    R(q, X + 3, Y - 1, 18, 9, dk(c, .45)); R(q, X + 4, Y, 16, 7, dk(c, .1)); R(q, X + 3, Y + 6, 18, 12, dk(c, .45)); R(q, X + 6, Y + 7, 12, 9, c); R(q, X + 3, Y + 3, 4, 14, dk(c, .2)); R(q, X + 17, Y + 3, 4, 14, dk(c, .2));
  }
  function copier(q, X, Y, ctx, anims) {
    use('copier'); shadow(q, X + 1, Y + 20, 22, 3);
    box(q, X + 2, Y - 6, 20, 27, '#E9EBF2', '#767C8B'); R(q, X + 3, Y - 5, 18, 6, '#D7D9E2'); R(q, X + 4, Y - 4, 16, 3, '#2A3240');
    R(q, X + 14, Y + 3, 6, 4, '#2A2D3A'); R(q, X + 15, Y + 4, 4, 2, '#7FD3FF'); R(q, X + 3, Y + 9, 18, 1, '#B7BCC8'); R(q, X + 4, Y + 12, 16, 3, '#B7BCC8'); R(q, X + 4, Y + 16, 16, 3, '#B7BCC8');
    R(q, X + 5, Y + 2, 7, 3, '#F3F7FF');
    anims.push({ k: 'copier', x: X, y: Y, row: ctx.y });
  }
  function reception(q, cp, ctx, anims, labels) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS;
    use('reception_desk', 'office_chair'); R(q, X + Math.floor(w / 2) - 5, Y - 6, 10, 9, '#2A2D3A');   // 직원 의자
    shadow(q, X + 1, Y + 20, w - 2, 3);
    R(q, X + 1, Y, w - 2, 9, '#5A3A22'); R(q, X + 2, Y + 1, w - 4, 7, '#E9EBF2'); R(q, X + 2, Y + 1, w - 4, 1, '#FFFFFF');
    R(q, X + 1, Y + 8, w - 2, 13, '#15161F'); R(q, X + 2, Y + 9, w - 4, 11, '#B78149'); R(q, X + 2, Y + 9, w - 4, 2, '#E0B878'); R(q, X + 6, Y + 12, w - 12, 6, '#252C4C'); R(q, X + 6, Y + 12, w - 12, 1, '#FFCA45');
    PROPS.monitor.fn(q, X + 5, Y - 4, { scr: '#3E6E9E' }); anims.push({ k: 'reception', x: X + 6, y: Y - 3, row: cp.y1 });
    PROPS.logo_sign.fn(q, X + 3, Y + 12, { w: 12 }); PROPS.umbrella_stand.fn(q, X + w - 7, Y + 13, {});
    PROPS.flower_vase.fn(q, X + w - 10, Y - 2, {}); if (w > 48) { PROPS.desk_phone.fn(q, X + 20, Y + 2, {}); PROPS.paper_stack.fn(q, X + w - 22, Y + 2, {}); }
    labels.push({ s: '지력상사', x: X + w / 2, y: Y + 15, sz: 7, col: '#FFE6A1', row: cp.y1 });
  }
  function counter(q, X, Y, ctx, anims, i) {
    shadow(q, X + 1, Y + 20, 22, 3);
    R(q, X + 1, Y - 1, 22, 9, '#767C8B'); R(q, X + 2, Y, 20, 7, '#E9EBF2'); R(q, X + 1, Y + 8, 22, 13, '#5A3A22'); R(q, X + 2, Y + 9, 20, 11, '#B78149'); R(q, X + 11, Y + 9, 1, 11, '#855733'); R(q, X + 8, Y + 13, 2, 1, '#D7D9E2'); R(q, X + 14, Y + 13, 2, 1, '#D7D9E2');
    use('kitchen_counter'); const kind = (i + ctx.off) % 3;
    const ex = ['snack_basket', 'fruit_bowl', 'toaster', 'cookie_jar', 'ice_bucket', 'napkin'][(i + ctx.off * 2) % 6];
    if (kind === 0) { PROPS.coffee_machine.fn(q, X + 4, Y - 6, {}); PROPS.cup_paper.fn(q, X + 13, Y + 1, {}); PROPS.cup_dispenser.fn(q, X + 18, Y - 5, {}); anims.push({ k: 'steam', x: X + 7, y: Y - 7, row: ctx.y }); }
    else if (kind === 1) { PROPS.microwave.fn(q, X + 2, Y - 4, {}); PROPS.kettle.fn(q, X + 15, Y - 3, {}); anims.push({ k: 'steam', x: X + 17, y: Y - 4, row: ctx.y }); }
    else { PROPS.sink.fn(q, X + 3, Y + 1, {}); PROPS.dish_rack.fn(q, X + 13, Y - 2, {}); PROPS.tea_tin.fn(q, X + 19, Y - 3, {}); }
    PROPS[ex].fn(q, kind === 2 ? X + 13 : X + 3, kind === 2 ? Y + 3 : Y + 2, {});
  }
  function fridge(q, X, Y, ctx, anims) {
    use('fridge'); shadow(q, X + 1, Y + 20, 22, 3);
    box(q, X + 3, Y - 18, 18, 39, '#E9EBF2', '#767C8B'); R(q, X + 4, Y - 5, 16, 1, '#B7BCC8'); R(q, X + 17, Y - 14, 1, 7, '#8D93A3'); R(q, X + 17, Y - 2, 1, 10, '#8D93A3'); R(q, X + 4, Y - 17, 16, 1, '#FFFFFF');
    PROPS.sticky.fn(q, X + 7, Y - 12, {}); anims.push({ k: 'fridge', x: X + 6, y: Y - 15, row: ctx.y });
  }
  function purifier(q, X, Y, ctx, anims) {
    use('water_purifier'); shadow(q, X + 4, Y + 20, 16, 3);
    box(q, X + 6, Y - 4, 12, 25, '#E9EBF2', '#767C8B'); R(q, X + 7, Y - 16, 10, 12, '#7FC8F0'); R(q, X + 8, Y - 15, 3, 10, '#B4E4FA'); R(q, X + 9, Y - 18, 6, 2, '#1D65B9');
    R(q, X + 8, Y + 3, 8, 6, '#454857'); P(q, X + 9, Y + 1, '#39BAFF'); P(q, X + 14, Y + 1, '#D84B4B'); R(q, X + 8, Y + 10, 8, 1, '#B7BCC8');
    PROPS.cup_dispenser.fn(q, X + 19, Y - 2, {});
    anims.push({ k: 'drip', x: X + 12, y: Y + 4, row: ctx.y });
  }
  function locker(q, X, Y, ctx) {
    use('card_locker'); shadow(q, X + 1, Y + 20, 22, 3);
    box(q, X + 2, Y - 10, 20, 31, '#C9B48A', '#5A4A30'); R(q, X + 3, Y - 9, 18, 3, '#1D65B9'); R(q, X + 5, Y - 8, 6, 1, '#F3F7FF');
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { box(q, X + 4 + i * 6, Y - 4 + j * 7, 5, 6, '#E9DCC0'); R(q, X + 5 + i * 6, Y - 3 + j * 7, 3, 2, (i + j) % 2 ? '#39BAFF' : '#A7E9FF'); }
    R(q, X + 3, Y + 18, 18, 2, '#8D7A54');
  }
  function whiteboard(q, X, Y, ctx) {
    use('whiteboard'); shadow(q, X + 2, Y + 20, 20, 3);
    R(q, X + 3, Y + 6, 1, 14, '#767C8B'); R(q, X + 20, Y + 6, 1, 14, '#767C8B'); R(q, X + 2, Y + 19, 4, 1, '#454857'); R(q, X + 18, Y + 19, 4, 1, '#454857');
    box(q, X + 1, Y - 12, 22, 19, '#F3F7FF', '#8D93A3'); R(q, X + 2, Y + 6, 20, 1, '#B7BCC8');
    const r = ctx.r; for (let i = 0; i < 4; i++) R(q, X + 4, Y - 9 + i * 3, 4 + Math.floor(r() * 12), 1, ['#1D65B9', '#D84B4B', '#252632'][i % 3]);
    if (ctx.kind === 'plan') PROPS.sticky.fn(q, X + 15, Y - 9, {}); else { R(q, X + 14, Y - 6, 5, 4, '#1D65B9'); R(q, X + 15, Y - 5, 1, 2, '#27C96F'); R(q, X + 17, Y - 6, 1, 3, '#D84B4B'); }
    R(q, X + 4, Y + 5, 3, 1, '#D84B4B'); R(q, X + 8, Y + 5, 3, 1, '#1D65B9');
  }
  function plant(q, X, Y, ctx, anims) {
    const kind = Math.floor(hash(ctx.x, ctx.y, 11) * 4); use('big_plant');
    shadow(q, X + 4, Y + 19, 16, 3);
    box(q, X + 6, Y + 8, 12, 12, kind === 2 ? '#D7D9E2' : '#B5643C', kind === 2 ? '#767C8B' : '#6A3520'); R(q, X + 7, Y + 9, 10, 2, kind === 2 ? '#F3F7FF' : '#D07A4E');
    anims.push({ k: 'plant', x: X + 12, y: Y + 8, kind, row: ctx.y });
  }
  function plantLeaves(q, x, y, kind, sw) {
    /* 화분 잎(움직임 층에서 매 프레임, sw = 흔들림 칸) */
    if (kind === 0) { for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4, len = 10 + (i % 2) * 4; for (let k = 2; k < len; k++) P(q, x + Math.cos(a - 1.57) * k * .7 + sw * k / len, y - 2 - k, k > len - 3 ? '#78C45A' : '#418A43'); } ell(q, x + sw, y - 6, 6, 4, '#2E6B3E'); }
    else if (kind === 1) { ell(q, x + sw, y - 10, 8, 8, '#245A38'); ell(q, x - 3 + sw, y - 12, 4, 4, '#418A43'); ell(q, x + 3 + sw, y - 9, 4, 3, '#418A43'); P(q, x - 4 + sw, y - 14, '#78C45A'); P(q, x + 4 + sw, y - 11, '#78C45A'); }
    else if (kind === 2) { for (let i = -2; i <= 2; i++) { R(q, x + i * 2 + (i === 0 ? sw : 0), y - 16 + Math.abs(i) * 2, 2, 16 - Math.abs(i) * 2, i % 2 ? '#418A43' : '#2E6B3E'); P(q, x + i * 2 + (i === 0 ? sw : 0), y - 16 + Math.abs(i) * 2, '#78C45A'); } }
    else { ell(q, x + sw, y - 9, 7, 6, '#418A43'); for (let i = 0; i < 6; i++) P(q, x - 5 + i * 2 + sw, y - 12 + (i % 3), '#78C45A'); ell(q, x + sw, y - 5, 6, 2, '#245A38'); }
  }
  function garden(q, cp, ctx, anims) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS, r = ctx.r;
    use('garden_tree'); shadow(q, X + 1, Y + h - 3, w - 2, 4);
    R(q, X + 1, Y + 1, w - 2, h - 2, '#6E6A78'); R(q, X + 2, Y + 2, w - 4, h - 4, '#C4C0CC'); R(q, X + 2, Y + h - 6, w - 4, 4, '#8F8B99'); R(q, X + 4, Y + 4, w - 8, h - 12, '#3E7A3A');
    for (let i = 0; i < w * h / 40; i++) { const px = X + 5 + Math.floor(r() * (w - 10)), py = Y + 5 + Math.floor(r() * (h - 14)); P(q, px, py, r() < .5 ? '#5A9A48' : '#2E6B3E'); }
    for (let i = 0; i < w / 10; i++) PROPS.flower_bed.fn(q, X + 6 + Math.floor(r() * (w - 16)), Y + 6 + Math.floor(r() * (h - 18)), {});
    for (let xx = X + 6; xx < X + w - 10; xx += 9) { ell(q, xx + 4, Y + h - 10, 4, 3, '#245A38'); P(q, xx + 3, Y + h - 12, '#78C45A'); }
    anims.push({ k: 'tree', x: X + Math.floor(w / 2), y: Y + Math.floor(h / 2) + 4, s: Math.min(w, h * 1.4) / 4.2, row: cp.y1 });
  }
  function treeCanopy(q, x, y, s, t) {
    R(q, x - 2, y - 8, 5, 12, '#6B4630'); R(q, x - 1, y - 8, 1, 12, '#855733');
    const k = Math.round(s), sw = Math.round(Math.sin(t * 1.3) * 1);
    ell(q, x + sw, y - 14, k, Math.round(k * .72), '#245A38'); ell(q, x - k * .35 + sw, y - 17, Math.round(k * .55), Math.round(k * .45), '#418A43'); ell(q, x + k * .4 + sw, y - 13, Math.round(k * .5), Math.round(k * .4), '#357A3E');
    ell(q, x - k * .2 + sw, y - 20, Math.round(k * .4), Math.round(k * .3), '#5A9A48');
    for (let i = 0; i < 10; i++) { const a = i * 2.39 + t * .5, rr = k * .7 * ((i % 4) + 1) / 4; P(q, x + Math.cos(a) * rr + sw, y - 15 + Math.sin(a) * rr * .6, Math.sin(t * 2 + i) > .3 ? '#9AD86A' : '#78C45A'); }
  }
  function elevator(q, cp, ctx, anims) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS;
    use('elevator'); for (let yy = Y; yy < Y + h; yy += TS) for (let xx = X; xx < X + w; xx += TS) {
      const last = yy === Y + h - TS;
      R(q, xx, yy - 12, TS, TS + 12, '#2F3440'); R(q, xx + 1, yy - 11, TS - 2, TS + 10, '#454857');
      if (last) { R(q, xx + 3, yy - 2, 18, 24, '#15161F'); R(q, xx + 4, yy - 1, 8, 22, '#A8B0C0'); R(q, xx + 12, yy - 1, 8, 22, '#9AA2B2'); R(q, xx + 4, yy - 1, 8, 1, '#D7D9E2'); R(q, xx + 12, yy - 1, 8, 1, '#D7D9E2'); R(q, xx + 11, yy - 1, 2, 22, '#5A6270'); R(q, xx + 6, yy - 9, 12, 5, '#15161F'); anims.push({ k: 'elev', x: xx + 6, y: yy - 9, bx: xx + 20, by: yy + 8, row: cp.y1, ph: (xx + yy) % 7 }); }
      else { R(q, xx + 3, yy - 9, 18, TS + 7, '#3A3E4E'); for (let i = 0; i < 4; i++) R(q, xx + 4, yy - 6 + i * 7, 16, 1, '#5A6270'); }
    }
    labels.push({ s: 'EV', x: X + w / 2, y: Y - 8, sz: 6, col: '#FFE6A1', row: cp.y1, plate: 0 });
  }
  let labels = [];
  function stairs(q, cp, ctx) {
    const X = cp.x0 * TS, Y = cp.y0 * TS, w = (cp.x1 - cp.x0 + 1) * TS, h = (cp.y1 - cp.y0 + 1) * TS;
    use('stairs'); R(q, X + 1, Y - 4, w - 2, h + 3, '#454857'); PROPS.exit_sign.fn(q, X + Math.floor(w / 2) - 6, Y - 11, {});
    for (let yy = Y - 3, i = 0; yy < Y + h - 2; yy += 5, i++) { R(q, X + 3, yy, w - 6, 4, i % 2 ? '#A8A7B7' : '#9A9CA6'); R(q, X + 3, yy, w - 6, 1, '#C4C0CC'); R(q, X + 3, yy + 3, w - 6, 1, '#6E7080'); R(q, X + 4, yy + 1, w - 8, 1, 'rgba(255,202,69,.35)'); }
    R(q, X + 2, Y - 4, 2, h + 3, '#FFCA45'); R(q, X + w - 4, Y - 4, 2, h + 3, '#FFCA45');
    labels.push({ s: ctx.stairNo % 2 ? '계단 4F' : '계단 2F', x: X + w / 2, y: Y + h / 2 - 2, sz: 7, col: '#252632', row: cp.y1, plate: 1 });
    ctx.stairNo++;
  }
  function stall(q, X, Y, ctx) {
    shadow(q, X + 1, Y + 20, 22, 3);
    const basin = !ctx.wallUp; use(basin ? 'wash_basin' : 'toilet_stall');
    if (basin) { /* 세면대 */ R(q, X + 2, Y - 6, 20, 8, '#B7D8E8'); R(q, X + 3, Y - 5, 18, 6, '#D8EEF8'); box(q, X + 2, Y + 2, 20, 18, '#E9EBF2', '#8D93A3'); ell(q, X + 12, Y + 7, 6, 3, '#B7BCC8'); R(q, X + 11, Y + 2, 2, 3, '#767C8B'); PROPS.water_bottle.fn(q, X + 18, Y + 3, {}); return; }
    box(q, X + 1, Y - 12, 22, 33, '#7FA8C8', '#3A5068'); R(q, X + 4, Y - 9, 16, 27, '#9CC0DA'); R(q, X + 16, Y + 2, 2, 3, '#454857'); R(q, X + 6, Y - 7, 6, 4, ctx.x % 4 < 2 ? '#1D65B9' : '#D84B4B');
  }
  function display(q, X, Y, ctx, anims) {
    use('display_stand'); shadow(q, X + 2, Y + 20, 20, 3);
    R(q, X + 11, Y + 2, 2, 17, '#454857'); R(q, X + 6, Y + 18, 12, 2, '#2A2D3A');
    box(q, X, Y - 12, TS, 16, '#15161F', '#0A0B10'); R(q, X + 2, Y - 10, 20, 12, '#2A4A78');
    anims.push({ k: 'slides', x: X + 2, y: Y - 10, row: ctx.y });
  }

  /* 덩어리 찾기(같은 글자 4방향 이음) */
  function comps(M, chars) {
    const seen = new Set(), out = [];
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) {
      const ch = M.g[y][x]; if (!chars.includes(ch) || seen.has(x + ',' + y)) continue;
      const q = [[x, y]], cp = { ch, x0: x, y0: y, x1: x, y1: y, n: 0 }; seen.add(x + ',' + y);
      for (let i = 0; i < q.length; i++) { const [a, b] = q[i]; cp.n++; cp.x0 = Math.min(cp.x0, a); cp.x1 = Math.max(cp.x1, a); cp.y0 = Math.min(cp.y0, b); cp.y1 = Math.max(cp.y1, b);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = a + dx, ny = b + dy; if (nx < 0 || ny < 0 || nx >= D.W || ny >= D.H || seen.has(nx + ',' + ny) || M.g[ny][nx] !== ch) continue; seen.add(nx + ',' + ny); q.push([nx, ny]); } }
      out.push(cp);
    }
    return out;
  }

  /* ======================= 사원증(화면 해상도 32×24) · 아이콘 ======================= */
  let CARD = null;
  function card() {
    if (CARD) return CARD;
    const [c, q] = mk(32, 24);
    R(q, 14, 0, 4, 2, '#8D93A3'); R(q, 13, 2, 6, 2, '#5A6270'); R(q, 15, 1, 2, 1, '#D7D9E2');                       // 클립
    R(q, 2, 3, 28, 21, '#161B35'); R(q, 3, 4, 26, 19, '#1D65B9'); R(q, 4, 5, 24, 17, '#F3F7FF');                        // 남색 테두리 · 흰 카드
    R(q, 4, 5, 24, 5, '#1D65B9'); R(q, 12, 4, 8, 1, '#39BAFF');                                                           // 윗띠
    R(q, 5, 6, 3, 3, '#FFCA45'); P(q, 6, 7, '#1D65B9');                                                                    // 로고 마크
    R(q, 9, 7, 9, 1, '#F3F7FF'); R(q, 9, 6, 6, 1, '#A7E9FF');                                                              // 회사 이름 줄
    R(q, 6, 11, 8, 9, '#A7E9FF'); R(q, 8, 12, 4, 4, '#F2CDA8'); R(q, 8, 12, 4, 1, '#3A2A20'); P(q, 7, 13, '#3A2A20'); P(q, 12, 13, '#3A2A20'); P(q, 9, 14, '#15161F'); P(q, 11, 14, '#15161F'); R(q, 7, 17, 6, 3, '#252C4C'); P(q, 10, 17, '#F3F7FF');   // 가상 직원 사진
    R(q, 16, 12, 10, 1, '#252C4C'); R(q, 16, 14, 7, 1, '#8D93A3');                                                       // 이름칸
    for (let i = 0; i < 10; i++) if ((i * 7) % 3 !== 1) R(q, 16 + i, 16, 1, 4, '#15161F');                                // 바코드
    R(q, 4, 21, 24, 1, '#39BAFF');
    CARD = c; return c;
  }
  /* HUD · 하단 아이콘(그림 1칸 = 화면 1px, 게임이 2배로) */
  function icon(q, k, x, y, col) {
    if (k === 'building') { box(q, x + 2, y + 2, 10, 14, '#3C456B', '#15161F'); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) R(q, x + 4 + i * 4, y + 4 + j * 3, 2, 2, j % 2 ? '#FFE6A1' : '#FFCA45'); R(q, x + 6, y + 14, 2, 2, '#15161F'); R(q, x, y + 16, 14, 1, '#E4A529'); }
    else if (k === 'clock') { ell(q, x + 6, y + 6, 6, 6, '#15161F'); ell(q, x + 6, y + 6, 5, 5, col || '#FFE6A1'); R(q, x + 6, y + 2, 1, 5, '#252C4C'); R(q, x + 6, y + 6, 3, 1, '#252C4C'); }
    else if (k === 'map') { R(q, x, y + 2, 12, 10, '#15161F'); R(q, x + 1, y + 3, 10, 8, '#3C456B'); R(q, x + 4, y + 3, 1, 8, '#252C4C'); R(q, x + 7, y + 3, 1, 8, '#252C4C'); ell(q, x + 8, y + 3, 2, 2, '#D84B4B'); P(q, x + 8, y + 3, '#F3F7FF'); }
    else if (k === 'doc') { box(q, x + 1, y, 10, 13, '#F3F7FF', '#454857'); for (let i = 0; i < 4; i++) R(q, x + 3, y + 3 + i * 2, 6 - (i % 2) * 2, 1, '#8D93A3'); }
    else if (k === 'exit') { box(q, x, y, 12, 14, '#D84B4B', '#5A1A1E'); R(q, x + 2, y + 2, 8, 11, '#992D35'); R(q, x + 8, y + 7, 1, 2, '#FFCA45'); R(q, x + 13, y + 6, 4, 1, col || '#27C96F'); R(q, x + 15, y + 5, 1, 3, col || '#27C96F'); }
    else if (k === 'arrows') { const a = (dx, dy, c) => { box(q, x + dx, y + dy, 9, 9, c, '#15161F'); }; a(9, 0, '#3C456B'); a(0, 9, '#3C456B'); a(9, 9, '#3C456B'); a(18, 9, '#3C456B'); P(q, x + 13, y + 3, '#E4E8F4'); R(q, x + 12, y + 4, 3, 1, '#E4E8F4'); P(q, x + 3, y + 13, '#E4E8F4'); R(q, x + 4, y + 12, 1, 3, '#E4E8F4'); P(q, x + 13, y + 14, '#E4E8F4'); R(q, x + 12, y + 13, 3, 1, '#E4E8F4'); P(q, x + 23, y + 13, '#E4E8F4'); R(q, x + 22, y + 12, 1, 3, '#E4E8F4'); }
  }

  /* ======================= 한 판 그림 만들기 ======================= */
  function build(M, pl, seed) {
    const r = rng(seed || 1), g = M.g, ex = pl.exit, anims = [], doors = [];
    labels = [];
    const isExit = (x, y) => x === ex[0] && y === ex[1];
    const isWall = (x, y) => { if (x < 0 || y < 0 || x >= D.W || y >= D.H) return true; const ch = g[y][x]; return ch === '#' || (ch === 'X' && !isExit(x, y)); };
    const roomOf = (x, y) => { const i = M.roomAt[y] && M.roomAt[y][x]; return i >= 0 ? M.rooms[i] : null; };
    const kindAt = (x, y) => { const rm = roomOf(x, y); return rm ? rm.kind : 'hall'; };
    /* 바닥 */
    const [fl, fq] = mk(W, H);
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) { const rm = roomOf(x, y), k = rm ? rm.kind : 'hall'; floorTile(fq, k, D.KIND[k] && D.KIND[k].tint, x, y); }
    /* 방 테두리 띠(부서 색) · 깔개 */
    M.rooms.forEach(rm => {
      const kd = D.KIND[rm.kind] || {}, X0 = rm.x0 * TS, Y0 = rm.y0 * TS, w = (rm.x1 - rm.x0 + 1) * TS, h = (rm.y1 - rm.y0 + 1) * TS;
      if (kd.dept) { const c = DEPT[rm.kind]; R(fq, X0, Y0, w, 2, dk(c, .15)); R(fq, X0, Y0 + h - 2, w, 2, dk(c, .15)); R(fq, X0, Y0, 2, h, dk(c, .15)); R(fq, X0 + w - 2, Y0, 2, h, dk(c, .15)); }
      if (rm.kind === 'lounge' || rm.kind === 'exec' || rm.kind === 'lobby' || rm.kind === 'cafe') {
        /* 가운데 바닥 칸들 위에 깔개(지나갈 수 있는 바닥 위 평평한 장식) */
        const cx = Math.floor((rm.x0 + rm.x1) / 2), cy = Math.floor((rm.y0 + rm.y1) / 2);
        const c = rm.kind === 'exec' ? ['#7A2E2E', '#C99257'] : rm.kind === 'lobby' ? ['#252C4C', '#E4A529'] : ['#5A7A4A', '#E0B878'];
        if (g[cy][cx] === '.') PROPS.rug.fn(fq, cx * TS - 8, cy * TS + 2, { w: 40, h: 20, c: c[0], c2: c[1] });
      }
    });
    /* 바닥 서류 · 전선 덮개 · 바닥 콘센트(평평 · 부딪힘 없음) */
    for (let y = 1; y < D.H - 1; y++) for (let x = 1; x < D.W - 1; x++) {
      if (g[y][x] !== '.') continue; const k = kindAt(x, y), v = r();
      if (k === 'hall' && v < .035) PROPS.outlet_floor.fn(fq, x * TS + 10, y * TS + 10, {});
      else if ((D.KIND[k] || {}).dept && v < .05) PROPS.paper_floor.fn(fq, x * TS + 4 + Math.floor(r() * 12), y * TS + 6 + Math.floor(r() * 10), {});
      else if ((D.KIND[k] || {}).dept && v < .08) PROPS.cable_cover.fn(fq, x * TS + 2, y * TS + 14, { w: 20 });
      else if (k === 'garden' && v < .1) PROPS.stone_path.fn(fq, x * TS + 8, y * TS + 9, {});
    }
    /* 천장 조명 웅덩이 */
    const lights = [];
    for (let y = 1; y < D.H - 1; y += 3) for (let x = 2; x < D.W - 1; x += 4) if (g[y][x] !== '#' && hash(x, y, 31) < .8) { lights.push([x * TS + 12, y * TS + 12]); const gr = fq.createRadialGradient(x * TS + 12, y * TS + 12, 2, x * TS + 12, y * TS + 12, 30); gr.addColorStop(0, 'rgba(255,240,196,.16)'); gr.addColorStop(1, 'rgba(255,240,196,0)'); fq.fillStyle = gr; fq.fillRect(x * TS - 20, y * TS - 20, 64, 64); }
    /* 벽 아래 그림자 */
    for (let y = 1; y < D.H; y++) for (let x = 0; x < D.W; x++) if (!isWall(x, y) && isWall(x, y - 1)) { R(fq, x * TS, y * TS, TS, 3, 'rgba(20,21,31,.28)'); R(fq, x * TS, y * TS + 3, TS, 2, 'rgba(20,21,31,.12)'); }
    /* 문턱 · 출구 앞 매트 */
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) {
      const ch = g[y][x]; if (!(D.DOOR[ch] || isExit(x, y))) continue;
      const hor = isWall(x - 1, y) && isWall(x + 1, y);
      const col = isExit(x, y) ? '#992D35' : ch === 'D' ? '#855733' : ch === 'S' ? '#5A6270' : '#8D97AA';
      if (hor) { R(fq, x * TS, y * TS + 8, TS, 8, dk(col, .1)); R(fq, x * TS + 1, y * TS + 9, TS - 2, 6, col); R(fq, x * TS + 1, y * TS + 9, TS - 2, 1, lt(col, .3)); }
      else { R(fq, x * TS + 8, y * TS, 8, TS, dk(col, .1)); R(fq, x * TS + 9, y * TS + 1, 6, TS - 2, col); }
      if (isExit(x, y)) {
        /* 출구 안쪽 바닥: 매트(정문) 또는 노랑 · 검정 띠 */
        const [ix, iy] = [x === 0 ? 1 : x === D.W - 1 ? D.W - 2 : x, y === 0 ? 1 : y === D.H - 1 ? D.H - 2 : y];
        if (ex[3] === 'glass') PROPS.logo_mat.fn(fq, ix * TS + 2, iy * TS + 3, { w: 20, h: 18 }); else PROPS.caution_tape.fn(fq, ix * TS + 1, iy * TS + (iy > y ? 1 : 21), { w: 22 });
      }
    }

    /* 줄마다 벽 · 가구 그림: 위로 튀어나오는 높이(top)를 넉넉히 */
    const TOP = 112, strips = [];
    const STR = []; for (let y = 0; y < D.H; y++) { const [c, q] = mk(W, TS + TOP); q.setTransform(1, 0, 0, 1, 0, TOP - y * TS); STR.push({ c, q, top: TOP, y }); }
    const ctxOf = (x, y) => ({ x, y, kind: kindAt(x, y), r, stairNo: 0 });
    /* 벽면 장식: 방 안쪽을 향한 벽 정면에 하나씩(문 옆엔 비상구 표지 · 카드 단말) */
    const wallDeco = (x, y) => {
      const below = kindAt(x, y + 1), v = hash(x, y, 41), kd = D.KIND[below] || {};
      const nearDoor = D.DOOR[g[y][x - 1]] || D.DOOR[g[y][x + 1]];
      if (M.mat[y][x] === 'window' && y === 0) return null;
      const SPEC = { server: [['switch_rack', 6, 4], ['router', 8, 5], ['vent', 7, 4]], rest: [['restroom_sign', 7, 3], ['vent', 7, 4]], cafe: [['menu_board', 6, 2]], pantry: [['first_aid', 8, 3]],
        meet: [['projector', 8, 4], ['speaker', 10, 3], ['wall_tv', 5, 2]], lobby: [['logo_sign', 1, 2], ['umbrella_stand', 10, 5], ['coat_rack', 10, 2]], hall: [['emergency_light', 8, 3], ['floor_sign', 7, 3], ['sprinkler', 11, 1], ['smoke_detector', 10, 2]],
        stair: [['emergency_light', 8, 3], ['floor_sign', 7, 3]], store: [['caution_tape', 1, 9]], archive: [['floor_sign', 7, 3]], exec: [['trophy', 9, 4], ['frame_art', 6, 2]], secretary: [['calendar', 9, 4]], mkt: [['notice_board', 5, 2]], plan: [['notice_board', 5, 2]], design: [['notice_board', 5, 2]] }[below];
      if (SPEC && hash(x, y, 43) < (below === 'hall' ? .22 : nearDoor ? .3 : .55)) { const [n, ox, oy] = SPEC[Math.floor(hash(x, y, 44) * SPEC.length)]; return (q, X, fy) => PROPS[n].fn(q, X + ox, fy + oy, { w: 22 }); }
      if (nearDoor && v < .5) return (q, X, fy) => { const left = !!D.DOOR[g[y][x + 1]]; PROPS.card_reader.fn(q, X + (left ? 18 : 2), fy + 3, {}); anims.push({ k: 'reader', x: X + (left ? 19 : 3), y: fy + 4, row: y }); };
      if (v < .1 && below === 'hall') return (q, X, fy) => { PROPS.cctv.fn(q, X + 8, fy + 1, {}); anims.push({ k: 'cctv', x: X + 14, y: fy + 4, row: y }); };
      if (v < .2 && below === 'hall') return (q, X, fy) => PROPS.hydrant_box.fn(q, X + 7, fy + 2, {});
      if (v < .3) return (q, X, fy) => { PROPS.wall_lamp.fn(q, X + 9, fy + 2, {}); anims.push({ k: 'sconce', x: X + 12, y: fy + 4, row: y }); };
      if (v < .38) return (q, X, fy) => { PROPS.wall_clock.fn(q, X + 8, fy + 1, {}); anims.push({ k: 'clock', x: X + 12, y: fy + 5, row: y }); };
      if (v < .46 && kd.dept) return (q, X, fy) => PROPS.poster.fn(q, X + 8, fy + 1, { c: DEPT[below] });
      if (v < .52 && (below === 'exec' || below === 'secretary' || below === 'lobby')) return (q, X, fy) => PROPS.certificate.fn(q, X + 8, fy + 3, {});
      if (v < .6) return (q, X, fy) => { PROPS.ac_unit.fn(q, X + 4, fy + 2, {}); anims.push({ k: 'ac', x: X + 17, y: fy + 4, row: y }); };
      if (v < .66 && (below === 'mkt' || below === 'plan' || below === 'design' || below === 'lounge')) return (q, X, fy) => PROPS.notice_board.fn(q, X + 5, fy + 2, {});
      if (v < .7) return (q, X, fy) => PROPS.frame_art.fn(q, X + 6, fy + 2, { c: ['#7FC8F0', '#FFCA45', '#FF9FCB'][Math.floor(v * 30) % 3] });
      if (v < .74 && below === 'hall') return (q, X, fy) => PROPS.extinguisher.fn(q, X + 8, fy + 1, {});
      if (v < .77) return (q, X, fy) => PROPS.wall_switch.fn(q, X + 4, fy + 5, {});
      return null;
    };
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) if (isWall(x, y)) wallTile(STR[y].q, M, x, y, isWall, !isWall(x, y + 1) && y < D.H - 1 ? wallDeco(x, y) : null);
    /* 위쪽 바깥 창(움직이는 도시 · 블라인드) */
    for (let x = 0; x < D.W; x++) if (isWall(x, 0) && !isWall(x, 1) && M.mat[0][x] === 'window') anims.push({ k: 'window', x: x * TS, y: TS - RISE, row: 0 });
    /* 문 */
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) {
      const ch = g[y][x], exit = isExit(x, y); if (!(D.DOOR[ch] || exit)) continue;
      const hor = isWall(x - 1, y) && isWall(x + 1, y), type = exit ? 'exit' : D.DOOR[ch];
      doors.push({ x, y, hor, type, ex: exit ? ex[3] : null, open: 0, state: exit ? 'EXIT_LOCKED' : 'CLOSED', side: hash(x, y, 51) < .5 ? -1 : 1 });
      const q = STR[y].q, X = x * TS, Y = y * TS;
      if (hor) { /* 문틀 · 문 위 */ const fc = exit ? '#992D35' : type === 'wood' ? '#5A3A22' : type === 'metal' ? '#454857' : '#8D97AA'; R(q, X, Y, TS, 4, PAL.ink); R(q, X, Y + 1, TS, 3, fc); R(q, X, Y + 4, 2, 20, fc); R(q, X + TS - 2, Y + 4, 2, 20, fc);
        if (!exit && type !== 'glass' && type !== 'auto' && y > 0) PROPS.exit_sign && null; }
    }
    /* 가구 */
    const one = { d: desk, k: cabinet, b: boxPile, v: vending, y: armchair, x: copier, F: fridge, C: purifier, L: locker, H: whiteboard, P: plant, u: stall, j: display, o: roundTable };
    let nCounter = 0; const st = { stairNo: 0 }, cOff = Math.floor(r() * 6);
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) {
      const ch = g[y][x], f = one[ch]; if (!f) continue;
      const cx = Object.assign(ctxOf(x, y), { wallUp: isWall(x, y - 1) }), res = f(STR[y].q, x * TS, y * TS, cx, anims);
      if (ch === 'o' && res) anims.push({ k: 'steam', x: res[0], y: res[1], row: y });
    }
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) if (g[y][x] === 'n') counter(STR[y].q, x * TS, y * TS, Object.assign(ctxOf(x, y), { off: cOff }), anims, nCounter++);
    for (const cp of comps(M, 'TqfhrRtez')) {
      const q = STR[cp.y1].q, cx = Object.assign(ctxOf(cp.x0, cp.y0), st);
      if (cp.ch === 'T') meetTable(q, cp, cx);
      else if (cp.ch === 'q') { const p = execDesk(q, cp, cx); anims.push({ k: 'deskclock', x: p[0], y: p[1], row: cp.y1 }); }
      else if (cp.ch === 'f') { cx.wallSide = isWall(cp.x1 + 1, cp.y0) ? 'R' : 'L'; sofa(q, cp, cx); }
      else if (cp.ch === 'h') shelf(q, cp, cx);
      else if (cp.ch === 'r') rack(q, cp, cx, anims);
      else if (cp.ch === 'R') reception(q, cp, cx, anims, labels);
      else if (cp.ch === 't') garden(q, cp, cx, anims);
      else if (cp.ch === 'e') elevator(q, cp, cx, anims);
      else if (cp.ch === 'z') { stairs(q, cp, cx); st.stairNo = cx.stairNo; }
    }
    /* 모니터 화면(책상 · 회의실) 깜빡임 · 대기 화면 */
    for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) if (g[y][x] === 'd' && hash(x, y, 61) < .45) { const k = kindAt(x, y), lap = k === 'mkt' || k === 'design' || k === 'edu'; anims.push({ k: hash(x, y, 62) < .35 ? 'saver' : 'screen', x: x * TS + (lap ? 4 : 3) + (k === 'dev' ? 0 : 0), y: y * TS + (lap ? 2 : -1), w: lap ? 7 : 8, h: lap ? 4 : 5, row: y, ph: hash(x, y, 63) * 9 }); }
    /* 천장 조명 하나 깜빡임 */
    if (lights.length) { const L0 = lights[Math.floor(r() * lights.length)]; anims.push({ k: 'flicker', x: L0[0], y: L0[1], row: -1 }); }
    /* 방 이름 명패: 방 위쪽 벽 정면(문 · 다른 장식을 피해 가장 긴 벽 구간 가운데) */
    M.rooms.forEach(rm => {
      if (!rm.name) return; const wy = rm.y0 - 1; let best = null, run = null;
      for (let x = rm.x0; x <= rm.x1 + 1; x++) { const ok = x <= rm.x1 && wy >= 0 && isWall(x, wy) && !isWall(x, wy + 1); if (ok) { if (!run) run = [x, x]; else run[1] = x; } else if (run) { if (!best || run[1] - run[0] > best[1] - best[0]) best = run; run = null; } }
      if (best) labels.push({ s: rm.name, x: (best[0] + best[1] + 1) / 2 * TS, y: wy * TS + TS - RISE + 6, sz: 7, col: '#252C4C', row: wy, plate: 1, room: 1 });
      else labels.push({ s: rm.name, x: (rm.x0 + rm.x1 + 1) / 2 * TS, y: rm.y0 * TS + 5, sz: 7, col: '#252C4C', row: rm.y0, plate: 1, room: 1 });
    });
    /* 출구: 위에 표지(종류별) */
    const exitLab = { glass: '정문 EXIT', emergency: '비상구', metal: 'EXIT' }[ex[3]] || 'EXIT';
    labels.push({ s: exitLab, x: ex[0] * TS + 12 + (ex[0] === 0 ? 14 : ex[0] === D.W - 1 ? -14 : 0), y: ex[1] * TS + (ex[0] === 0 || ex[0] === D.W - 1 ? -16 : ex[1] === 0 ? 2 : -4), sz: 7, col: '#F3F7FF', row: ex[1], exit: 1 });
    anims.push({ k: 'exitlamp', x: ex[0] * TS, y: ex[1] * TS, row: ex[1] });
    return { used: [...USED], floor: fl, strips: STR.map(s => ({ c: s.c, top: s.top })), anims, doors, labels, lights };
  }

  /* ======================= 문 그림(매 프레임) ======================= */
  function drawDoor(q, d, t, unlocked) {
    const X = d.x * TS, Y = d.y * TS, o = Math.max(0, Math.min(1, d.open));
    const glass = d.type === 'glass' || d.type === 'auto' || (d.type === 'exit' && d.ex === 'glass');
    const leaf = d.type === 'exit' ? (d.ex === 'emergency' ? '#D84B4B' : d.ex === 'metal' ? '#8D93A3' : '#A7E9FF') : d.type === 'wood' ? '#B78149' : d.type === 'metal' ? '#8D93A3' : '#A7E9FF';
    const fr = d.type === 'exit' ? '#992D35' : d.type === 'wood' ? '#5A3A22' : d.type === 'metal' ? '#454857' : '#767C8B';
    if (d.hor) {
      const y0 = Y + 4, hh = 20;
      if (glass) { /* 미닫이 두 짝 */ const s = Math.round(o * 9); for (const sgn of [-1, 1]) { const x0 = sgn < 0 ? X + 2 - s : X + 12 + s, w = 10; const xa = Math.max(X + 2, x0), xb = Math.min(X + 22, x0 + w); if (xb <= xa) continue; R(q, xa, y0, xb - xa, hh, fr); R(q, xa + 1, y0 + 1, xb - xa - 2, hh - 2, leaf); R(q, xa + 1, y0 + 1, xb - xa - 2, hh - 2, 'rgba(255,255,255,.12)'); for (let i = 0; i < 4; i++) P(q, xa + 2 + i, y0 + 10 - i * 2, '#F3F7FF'); } if (d.type === 'auto' || d.ex === 'glass') R(q, X + 10, y0 - 3, 4, 2, o > .05 ? '#27C96F' : '#39BAFF'); }
      else { /* 여닫이: 경첩 쪽으로 좁아짐 + 바닥 호 */ const w = Math.max(2, Math.round(20 * (1 - o * .88))), hl = d.side < 0, xa = hl ? X + 2 : X + 22 - w;
        R(q, xa, y0, w, hh, dk(leaf, .45)); R(q, xa + 1, y0 + 1, Math.max(0, w - 2), hh - 2, leaf); if (w > 6) { R(q, xa + 2, y0 + 3, w - 4, 7, lt(leaf, .12)); R(q, xa + 2, y0 + 13, w - 4, 8, lt(leaf, .12)); P(q, hl ? xa + w - 3 : xa + 2, y0 + 12, '#FFCA45'); }
        if (d.type === 'exit' && d.ex === 'emergency' && w > 8) { R(q, xa + 2, y0 + 11, w - 4, 2, '#D7D9E2'); }
        if (o > .1) { q.globalAlpha = .5 * o; for (let a = 0; a <= 8; a++) { const ang = a / 8 * Math.PI / 2; P(q, hl ? X + 2 + Math.sin(ang) * 18 : X + 22 - Math.sin(ang) * 18, Y + 4 + Math.cos(ang) * 14, '#855733'); } q.globalAlpha = 1; } }
    } else {
      /* 세로 벽의 문: 가운데 얇은 판(위 · 아래 벽 속으로 밀려 들어감) */
      const gap0 = Y + 1, gap1 = Y + TS - 1, hh = Math.round((gap1 - gap0) * (1 - o));
      if (hh > 0) { R(q, X + 8, gap0, 8, hh, dk(leaf, .45)); R(q, X + 9, gap0, 6, hh - 1, leaf); R(q, X + 9, gap0, 6, 1, lt(leaf, .4)); }
      R(q, X + 7, gap0 - 2, 10, 2, fr); R(q, X + 7, gap1, 10, 2, fr);
      if (!glass && o > .1) { q.globalAlpha = .45 * o; for (let a = 0; a <= 8; a++) { const ang = a / 8 * Math.PI / 2; P(q, X + 12 + Math.sin(ang) * 10 * d.side, Y + 2 + Math.cos(ang) * 10, '#855733'); } q.globalAlpha = 1; }
    }
    if (d.type === 'exit') {
      /* 잠금 표시등 · 해제 후 초록 빛 */
      const lx = d.hor ? X + 3 : X + 2, ly = d.hor ? Y + 1 : Y - 9;
      R(q, lx - 1, ly - 1, 5, 5, PAL.ink); R(q, lx, ly, 3, 3, unlocked ? '#27C96F' : (Math.floor(t * 2) % 2 ? '#D84B4B' : '#992D35'));
      if (!unlocked) { R(q, X + 9, Y + 11, 6, 5, '#E4A529'); R(q, X + 10, Y + 8, 4, 3, PAL.ink); R(q, X + 11, Y + 9, 2, 2, d.hor ? leaf : '#2A2D3A'); P(q, X + 11, Y + 13, PAL.ink); P(q, X + 12, Y + 13, PAL.ink); }
    }
  }

  /* ======================= 움직이는 환경(30종) ======================= */
  const SCR = ['#3E6E9E', '#2E5A48', '#5A3E7E', '#7E5A2E'];
  function anim(q, a, t, S) {
    const x = a.x, y = a.y;
    switch (a.k) {
      case 'screen': { const n = Math.floor(t * 3 + a.ph) % 6; for (let i = 0; i < 3; i++) R(q, x + 1, y + 1 + i * 2, ((n + i * 2) % 5) + 2, 1, 'rgba(243,247,255,.55)'); if (Math.floor(t * 2 + a.ph) % 2) P(q, x + 1 + ((n + 4) % 5) + 2, y + 5, '#F3F7FF'); break; }   // 1 모니터 글 · 커서
      case 'saver': { const k = t * 4 + a.ph, bx = Math.floor(Math.abs(((k % (2 * (a.w - 2))) - (a.w - 2)))), by = Math.floor(Math.abs((((k * .7) % (2 * (a.h - 2))) - (a.h - 2)))); R(q, x, y, a.w, a.h, '#161B35'); R(q, x + bx, y + by, 2, 2, ['#FFCA45', '#39BAFF', '#27C96F'][Math.floor(k / 5) % 3]); break; }   // 2 대기 화면
      case 'server': for (let i = 0; i < a.n; i++) { const on = Math.sin(t * (3 + i) + x + i * 1.7) > 0; P(q, x, y + i * 6, on ? '#4ADE80' : '#1E5A34'); P(q, x + 2, y + i * 6, Math.sin(t * 7 + i * 2.3 + x) > .4 ? '#39BAFF' : '#1A3A5A'); } break;   // 3 서버 LED
      case 'copier': { const on = Math.floor(t * 1.5) % 2; P(q, x + 16, y + 4, on ? '#4ADE80' : '#1E5A34');                                              // 4 복합기 상태등
        const ph = (t * .5) % 1; if (ph < .45) { const sy = Math.round(ph / .45 * 5); R(q, x + 5, y + 2 + sy, 7, 2, '#FFFFFF'); }                      // 5 출력 용지
        const sx = Math.round(((t * .8) % 1) * 14); R(q, x + 4 + sx, y - 4, 2, 3, 'rgba(167,233,255,.9)'); break; }                                    // 6 스캔 빛
      case 'steam': for (let i = 0; i < 3; i++) { const k = (t * .9 + i / 3) % 1; P(q, x + Math.round(Math.sin(k * 6 + i) * 1.5), y - Math.round(k * 7), `rgba(243,247,255,${(1 - k) * .7})`); } break;   // 7 커피 김
      case 'drip': { const k = (t * 1.2) % 1; if (k < .6) P(q, x, y + Math.round(k * 6), '#39BAFF'); break; }                                          // 8 정수기 물방울
      case 'vending': { const k = Math.floor(t * 3) % 4; R(q, x, y, 12, 1, ['#FFF0C4', '#FFD78B', '#FFF0C4', '#FFFFFF'][k]); R(q, x + 13, y + 9, 3, 2, k % 2 ? '#4ADE80' : '#FFCA45'); break; }   // 9 자판기 조명
      case 'flicker': if (Math.sin(t * 23) > .7 && Math.sin(t * 3.1) > 0) { q.fillStyle = 'rgba(20,21,31,.12)'; q.fillRect(x - 26, y - 26, 52, 52); } break;   // 10 천장 조명 깜빡임
      case 'sconce': { q.globalAlpha = .25 + .15 * Math.sin(t * 2 + x); R(q, x - 4, y + 3, 8, 3, '#FFD78B'); R(q, x - 2, y + 6, 4, 2, '#FFF0C4'); q.globalAlpha = 1; break; }   // 11 벽 조명
      case 'elev': { const fl = 1 + Math.floor((t * .4 + a.ph) % 9); R(q, x + 1, y + 1, 10, 3, '#15161F'); R(q, x + 2, y + 1, 1 + (fl % 3), 3, '#FF8A3D'); R(q, x + 6, y + 1, 1, 3, '#FF8A3D'); P(q, x + 8, y + (fl % 2 ? 1 : 3), '#FFCA45');   // 12 층수
        P(q, a.bx, a.by, Math.floor(t * 2 + a.ph) % 3 ? '#FFCA45' : '#5A4A20'); P(q, a.bx, a.by + 2, '#8D93A3'); break; }                                // 13 호출 버튼
      case 'clock': { const m = t * .5, h2 = t * .05; R(q, x, y, 1, 1, '#252632'); P(q, x + Math.round(Math.sin(m) * 2), y - Math.round(Math.cos(m) * 2), '#D84B4B'); P(q, x + Math.round(Math.sin(h2) * 1), y - Math.round(Math.cos(h2) * 1), '#252632'); break; }   // 17 벽시계
      case 'deskclock': { const s = Math.floor(t) % 2; R(q, x, y, 4, 2, '#1A2A1C'); P(q, x, y, '#4ADE80'); P(q, x + 3, y + 1, '#4ADE80'); if (s) P(q, x + 2, y, '#4ADE80'); break; }   // 18 탁상시계
      case 'window': { /* 19 블라인드 · 20 창밖 도시 */
        R(q, x + 1, y + 1, 10, 7, '#3A5A88'); R(q, x + 13, y + 1, 10, 7, '#3A5A88');
        for (let i = 0; i < 4; i++) { const bx = x + 1 + ((i * 7 + Math.floor(x / 24) * 5) % 22), bh = 2 + ((i * 3 + x) % 4); if (bx % 24 > 10 && bx % 24 < 13) continue; R(q, bx, y + 8 - bh, 3, bh, '#2A3E62'); if (Math.sin(t * 1.5 + i + x) > .6) P(q, bx + 1, y + 7 - bh + 1, '#FFD78B'); }
        const cx2 = x + 1 + Math.floor(((t * 8 + x * .7) % 22)); if (cx2 % 24 < 11 || cx2 % 24 > 12) P(q, cx2, y + 7, '#FFF0C4');
        const sw = Math.round(Math.sin(t * .8 + x * .1)); for (let i = 0; i < 3; i++) R(q, x + 1, y + 1 + i * 2 + (i === 2 ? sw : 0), 22, 1, 'rgba(215,217,226,.55)'); R(q, x + 11, y, 2, RISE, '#454857'); break; }
      case 'plant': plantLeaves(q, x, y, a.kind, Math.round(Math.sin(t * 1.4 + x * .3) * .8)); break;                                                         // 21 화분
      case 'tree': treeCanopy(q, x, y, a.s, t); break;                                                                                                      // 22 큰 나무
      case 'fridge': P(q, x, y, Math.floor(t * 1.2) % 3 ? '#39BAFF' : '#A7E9FF'); break;                                                                    // 23 냉장고 표시등
      case 'reader': P(q, x, y, S.has ? '#4ADE80' : Math.floor(t * 2 + x) % 2 ? '#D84B4B' : '#5A1A1E'); break;                                          // 24 카드 단말 LED
      case 'slides': { const k = Math.floor(t / 2.2 + x) % 3; R(q, x, y, 20, 12, ['#2A4A78', '#2E5A48', '#5A3E7E'][k]); if (k === 0) { R(q, x + 2, y + 2, 9, 1, '#F3F7FF'); for (let i = 0; i < 4; i++) R(q, x + 3 + i * 4, y + 10 - (i + 1) * 2, 3, (i + 1) * 2, '#FFCA45'); } else if (k === 1) { R(q, x + 2, y + 2, 12, 1, '#F3F7FF'); for (let i = 0; i < 3; i++) R(q, x + 3, y + 5 + i * 2, 10 - i * 2, 1, '#A7E9FF'); } else { ell(q, x + 7, y + 6, 4, 4, '#FFCA45'); R(q, x + 7, y + 2, 4, 4, '#E0668E'); R(q, x + 13, y + 3, 5, 1, '#F3F7FF'); R(q, x + 13, y + 6, 4, 1, '#F3F7FF'); } break; }   // 25 회의 화면
      case 'reception': { const k = Math.floor(t * 1.5) % 4; R(q, x, y, 8, 5, '#2A4A78'); R(q, x + 1, y + 1 + (k % 3), 6, 1, '#A7E9FF'); P(q, x + 6, y + 4, k % 2 ? '#4ADE80' : '#2A4A78'); break; }   // 26 안내데스크 모니터
      case 'cctv': P(q, x, y, Math.floor(t * 1.6) % 2 ? '#FF3B3B' : '#5A1A1E'); break;                                                                    // 27 CCTV
      case 'ac': P(q, x, y, Math.floor(t * .7 + x) % 4 ? '#4ADE80' : '#39BAFF'); if (Math.floor(t * 3) % 2) R(q, x - 12, y + 3, 8, 1, 'rgba(167,233,255,.35)'); break;   // 28 공조 표시등
      case 'exitlamp': break;   // 30 출구 활성(문 그림 · 빛은 게임이)
    }
  }
  /* 16 비상구 표지 · 29 사원증 반짝임 · 14/15 문 열림은 게임이 상태와 함께 그림 */
  const ANIM_KINDS = ['screen', 'saver', 'server', 'copier', 'copier_paper', 'copier_scan', 'steam', 'drip', 'vending', 'flicker', 'sconce', 'elev', 'elev_button', 'door', 'auto_door', 'exit_sign', 'clock', 'deskclock', 'blinds', 'window', 'plant', 'tree', 'fridge', 'reader', 'slides', 'reception', 'cctv', 'ac', 'card', 'exitlamp'];
  return { USED, TS, RISE, W, H, PAL, FONT, mk, R, P, box, ell, rng, mix, dk, lt, PROPS, build, drawDoor, anim, card, icon, ANIM_KINDS, DEPT };
})();
