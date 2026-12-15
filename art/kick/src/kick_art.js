/* ==== 지력상사 차량 퇴근(kick) v6.2 — 16비트풍 도트(코드로 그림): 주인공 차 · 일반 차량 20 · 장애물 15 · 소품 100 · 길가 10종 ==== */
const KK_ART = (() => {
  const D = (typeof KK_DATA !== 'undefined') ? KK_DATA : require('./kick_data.js');
  const W = 426, H = 274, VIEW = 244;
  const P = {
    asp: ['#35313D', '#49434E', '#57515C', '#66606A'], lane: ['#D9A843', '#F4C65A', '#FFE19A'],
    hero: ['#F1F4F7', '#D0D8E1', '#2166B4', '#16437D', '#252936'], tail: ['#A82126', '#ED4336', '#FF8158'],
    grass: ['#345E24', '#60952F', '#89BC46', '#B6D85A'], bld: ['#484456', '#65617B', '#89839B'], lamp: ['#DB9D45', '#FFD477', '#FFF0B0'],
    night: ['#21243D', '#363556', '#52416E'], rain: ['#293D54', '#3D5773', '#6583A0'], con: ['#C86C24', '#F0A02C', '#FFD061', '#27242B'],
    ui: ['#2C2025', '#493039', '#A96C3F', '#F6BA5A', '#FFE8AE'], ink: '#1E1A22', glass: '#22304A', glass2: '#3A5478'
  };
  const mk = (w, h) => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g }; };
  const R = (g, x, y, w, h, c) => { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const px = (g, x, y, c) => R(g, x, y, 1, 1, c);
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const sh = (c, k) => { if (c[0] !== '#') return c; const [r, g, b] = hex(c), f = v => Math.max(0, Math.min(255, Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k))); return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join(''); };
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const rng = D.rng;
  /* 테두리 있는 상자(위 밝게 · 아래 어둡게) */
  const box = (g, x, y, w, h, c, o) => { R(g, x, y, w, h, o || P.ink); R(g, x + 1, y + 1, w - 2, h - 2, c); R(g, x + 1, y + 1, w - 2, 1, sh(c, 1.25)); R(g, x + 1, y + h - 2, w - 2, 1, sh(c, .78)); };
  const shadow = (g, x, y, w, h, a) => R(g, x, y, w, h, `rgba(10,8,16,${a || .28})`);
  const oval = (g, cx, cy, rx, ry, c) => { g.fillStyle = c; for (let y = -ry; y <= ry; y++) { const k = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + .01))), w = Math.round(rx * k); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } };
  const speck = (g, x, y, w, h, cols, n, r) => { for (let i = 0; i < n; i++) R(g, x + Math.floor(r() * w), y + Math.floor(r() * h), 1, 1, cols[i % cols.length]); };

  /* ---------------- 주인공: 흰 차체 + 파란 줄 2개 · 짙은 남색 유리 · 은색 테 · 지력상사 엠블럼 ---------------- */
  /* 상태: body 'ok'|'front'|'sideL'|'sideR' · wheel 0/1 · blink 'L'|'R'|'H'(비상등)|'' · on(깜빡임 켜짐) · brake · head · lean -1|0|1 */
  const HC = new Map();
  function hero(st) {
    const key = [st.body || 'ok', st.wheel | 0, st.blink || '', st.on ? 1 : 0, st.brake ? 1 : 0, st.lean | 0, st.gold ? 1 : 0].join('|');
    if (HC.has(key)) return HC.get(key);
    const K = mk(30, 44); if (!K) return null; const g = K.g, ox = 4, oy = 4, w = 22, h = 36, [Wt, Wt2, B1, B2, Dk] = P.hero;
    /* 바퀴(옆으로 살짝 보임, 홈 무늬로 굴러감) */
    for (const [wx, wy] of [[ox, oy + 6], [ox + w - 3, oy + 6], [ox, oy + 25], [ox + w - 3, oy + 25]]) { R(g, wx, wy, 3, 7, '#141218'); for (let j = 0; j < 7; j += 2) R(g, wx + (wx < ox + 5 ? 0 : 2), wy + j + (st.wheel ? 1 : 0), 1, 1, '#4a4652'); }
    /* 차체 */
    R(g, ox + 2, oy, w - 4, h, Dk); R(g, ox + 1, oy + 1, w - 2, h - 2, Dk);
    R(g, ox + 2, oy + 1, w - 4, h - 2, Wt); R(g, ox + 2, oy + 1, 1, h - 2, Wt2); R(g, ox + w - 3, oy + 1, 1, h - 2, Wt2);
    /* 파란 줄 2개(앞에서 뒤까지) */
    for (const sx of [8, 12]) { R(g, ox + sx, oy + 1, 2, h - 2, B1); R(g, ox + sx, oy + 1, 1, h - 2, sh(B1, 1.2)); }
    /* 앞 범퍼 · 전조등 · 그릴 · 엠블럼 */
    R(g, ox + 3, oy, w - 6, 1, '#9AA3AE'); R(g, ox + 3, oy + 1, 3, 2, P.lamp[2]); R(g, ox + w - 6, oy + 1, 3, 2, P.lamp[2]); R(g, ox + 7, oy + 1, 8, 1, '#5A6270');
    R(g, ox + 10, oy + 5, 2, 2, '#F6BA5A'); px(g, ox + 10, oy + 5, '#FFE8AE');
    /* 앞유리(은색 테) · 지붕 · 뒷유리 */
    R(g, ox + 3, oy + 10, w - 6, 6, '#B8C0C8'); R(g, ox + 4, oy + 11, w - 8, 4, P.glass); R(g, ox + 5, oy + 11, 3, 1, P.glass2); px(g, ox + 5, oy + 12, '#6f8db5');
    R(g, ox + 3, oy + 16, 1, 9, '#2A3550'); R(g, ox + w - 4, oy + 16, 1, 9, '#2A3550');
    R(g, ox + 4, oy + 16, w - 8, 9, Wt); for (const sx of [8, 12]) R(g, ox + sx, oy + 16, 2, 9, B2);
    R(g, ox + 4, oy + 25, w - 8, 3, '#B8C0C8'); R(g, ox + 5, oy + 25, w - 10, 2, P.glass); px(g, ox + 6, oy + 25, P.glass2);
    /* 사이드미러 */
    R(g, ox, oy + 11, 2, 2, Dk); R(g, ox + w - 2, oy + 11, 2, 2, Dk); px(g, ox, oy + 11, '#B8C0C8'); px(g, ox + w - 1, oy + 11, '#B8C0C8');
    /* 뒤 범퍼 · 후미등 · 배기구 */
    R(g, ox + 3, oy + h - 3, w - 6, 2, '#3A3E48'); const tl = st.brake ? P.tail[2] : P.tail[1];
    R(g, ox + 2, oy + h - 4, 4, 2, tl); R(g, ox + w - 6, oy + h - 4, 4, 2, tl); px(g, ox + 2, oy + h - 4, P.tail[0]); px(g, ox + w - 3, oy + h - 4, P.tail[0]);
    R(g, ox + 5, oy + h - 1, 2, 1, '#777'); R(g, ox + 9, oy + h - 3, 4, 1, '#E8E8E8');
    /* 방향지시등(네 모서리, 주황) */
    const bl = (x, y, lit) => { R(g, x, y, 2, 1, lit ? '#FFC24A' : '#C46A1E'); };
    const lit = s => st.on && (st.blink === 'H' || st.blink === s);
    bl(ox + 1, oy + 3, lit('L')); bl(ox + 1, oy + h - 6, lit('L')); bl(ox + w - 3, oy + 3, lit('R')); bl(ox + w - 3, oy + h - 6, lit('R'));
    if (st.on && st.blink) { g.fillStyle = 'rgba(255,190,80,.55)'; if (lit('L')) { g.fillRect(ox - 2, oy + 2, 2, 3); g.fillRect(ox - 2, oy + h - 7, 2, 3); } if (lit('R')) { g.fillRect(ox + w, oy + 2, 2, 3); g.fillRect(ox + w, oy + h - 7, 2, 3); } }
    if (st.brake) { g.fillStyle = 'rgba(255,80,60,.5)'; g.fillRect(ox + 1, oy + h - 1, 6, 2); g.fillRect(ox + w - 7, oy + h - 1, 6, 2); }
    /* 부딪힌 차체 */
    if (st.body === 'front') { R(g, ox + 3, oy, w - 6, 4, '#8A919C'); for (let i = 0; i < 6; i++) px(g, ox + 4 + i * 3, oy + 1 + (i % 2), Dk); R(g, ox + 4, oy + 4, w - 8, 2, '#C8CED6'); px(g, ox + 6, oy + 12, '#cfe0f5'); px(g, ox + 7, oy + 13, '#cfe0f5'); px(g, ox + 14, oy + 12, '#cfe0f5'); }
    if (st.body === 'sideL' || st.body === 'sideR') { const x = st.body === 'sideL' ? ox + 1 : ox + w - 4; R(g, x, oy + 8, 3, 14, '#A9B0BA'); for (let i = 0; i < 4; i++) px(g, x + 1, oy + 9 + i * 3, Dk); }
    if (st.gold) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,214,110,.22)'; g.fillRect(0, 0, 30, 44); g.globalCompositeOperation = 'source-over'; }
    let out = K.c;
    if (st.lean) { const L2 = mk(30, 44); for (let y = 0; y < 44; y++) { const s = y < 16 ? st.lean : 0; L2.g.drawImage(K.c, 0, y, 30, 1, s, y, 30, 1); } out = L2.c; }
    HC.set(key, out); return out;
  }

  /* ---------------- 일반 차량 20종(위에서 본 모습, 앞이 위) ---------------- */
  const VC = new Map();
  function veh(i, f) {
    f = f || {}; const key = i + '|' + (f.wheel | 0) + '|' + (f.brake ? 1 : 0) + '|' + (f.beacon | 0);
    if (VC.has(key)) return VC.get(key);
    const V = D.VEH[i], w = V.w, h = V.h, K = mk(w + 4, h + 4); if (!K) return null; const g = K.g, ox = 2, oy = 2, c = V.c, ck = sh(c, .72), cl = sh(c, 1.25);
    const wheels = ys => { for (const wy of ys) for (const wx of [ox - 1, ox + w - 2]) { R(g, wx, oy + wy, 3, 7, '#141218'); for (let j = 0; j < 7; j += 2) px(g, wx + 1, oy + wy + j + (f.wheel ? 1 : 0), '#4a4652'); } };
    const tails = (y, ww) => { const t = f.brake ? P.tail[2] : P.tail[1]; R(g, ox + 2, oy + y, ww || 3, 2, t); R(g, ox + w - 2 - (ww || 3), oy + y, ww || 3, 2, t); if (f.brake) { g.fillStyle = 'rgba(255,80,60,.45)'; g.fillRect(ox + 1, oy + y + 2, 5, 2); g.fillRect(ox + w - 6, oy + y + 2, 5, 2); } };
    const heads = () => { R(g, ox + 2, oy + 1, 3, 1, P.lamp[2]); R(g, ox + w - 5, oy + 1, 3, 1, P.lamp[2]); };
    const glass = (x, y, ww, hh) => { R(g, ox + x, oy + y, ww, hh, P.glass); R(g, ox + x + 1, oy + y, Math.max(1, ww / 3 | 0), 1, P.glass2); };
    const shell = (x, y, ww, hh, col) => { R(g, ox + x + 1, oy + y, ww - 2, hh, P.ink); R(g, ox + x, oy + y + 1, ww, hh - 2, P.ink); R(g, ox + x + 1, oy + y + 1, ww - 2, hh - 2, col); R(g, ox + x + 1, oy + y + 1, 1, hh - 2, sh(col, 1.15)); R(g, ox + x + ww - 2, oy + y + 1, 1, hh - 2, sh(col, .8)); };
    const k = V.k;
    if (k === 'truck' || k === 'big' || k === 'work' || k === 'plow') {
      const cabH = k === 'big' ? 14 : 13, gap = 2, box2 = h - cabH - gap;
      wheels(k === 'big' ? [3, cabH + 6, h - 20, h - 11] : [3, h - 14]);
      /* 짐칸(뒤) */
      const bc = k === 'big' ? '#D8D4CC' : k === 'work' ? '#5A5660' : k === 'plow' ? '#4A4E58' : (V.id === 'truck_yellow' ? '#EDE6D2' : '#DCE2EA');
      shell(0, cabH + gap, w, box2, bc); for (let y = cabH + gap + 4; y < h - 4; y += 6) R(g, ox + 2, oy + y, w - 4, 1, sh(bc, .86));
      if (k === 'big') { R(g, ox + 3, oy + cabH + gap + 3, w - 6, 2, c); R(g, ox + 3, oy + h - 8, w - 6, 2, c); }
      if (k === 'work') { R(g, ox + 4, oy + cabH + 6, w - 8, 10, '#8A8590'); R(g, ox + 5, oy + cabH + 7, w - 10, 2, '#C8C2CC'); for (let x = 0; x < w - 4; x += 4) R(g, ox + 2 + x, oy + h - 5, 2, 2, x % 8 ? P.con[3] : P.con[2]); }
      if (k === 'plow') { R(g, ox + 3, oy + cabH + 5, w - 6, box2 - 8, '#7A7E88'); speck(g, ox + 3, oy + cabH + 5, w - 6, box2 - 8, ['#9aa0aa', '#E8EEF4'], 30, rng(i + 5)); }
      tails(h - 3, 3);
      /* 운전석(앞) */
      shell(1, 0, w - 2, cabH, c); glass(4, 3, w - 8, 4); R(g, ox + 3, oy + 8, w - 6, cabH - 9, cl); heads();
      if (k === 'work' || k === 'plow') { const on = f.beacon; R(g, ox + w / 2 - 2, oy + 8, 4, 3, on ? '#FFD061' : '#C86C24'); if (on) { g.fillStyle = 'rgba(255,208,97,.5)'; g.fillRect(ox + w / 2 - 4, oy + 7, 8, 5); } }
      if (k === 'plow') { R(g, ox - 2, oy - 2, w + 4, 3, '#F0C030'); R(g, ox - 2, oy - 2, w + 4, 1, '#FFE070'); for (let x = 0; x < w + 4; x += 4) px(g, ox - 2 + x, oy, P.ink); }
    } else if (k === 'bus') {
      wheels([6, h - 16]);
      shell(0, 0, w, h, c); R(g, ox + 2, oy + 2, w - 4, 6, P.glass); R(g, ox + 3, oy + 2, 5, 1, P.glass2);
      R(g, ox + 3, oy + 10, w - 6, h - 16, sh(c, 1.12)); for (let y = 14; y < h - 8; y += 12) { R(g, ox + 6, oy + y, w - 12, 6, '#DDE3E8'); R(g, ox + 7, oy + y + 1, w - 14, 4, '#B8C3CC'); }
      R(g, ox + 1, oy + 9, 1, h - 14, '#2A3550'); R(g, ox + w - 2, oy + 9, 1, h - 14, '#2A3550');
      R(g, ox + 4, oy + h - 6, w - 8, 3, '#F2E6A0'); heads(); tails(h - 3, 3);
    } else if (k === 'van') {
      wheels([4, h - 12]);
      shell(0, 0, w, h, c); glass(3, 3, w - 6, 5); R(g, ox + 2, oy + 10, w - 4, h - 13, sh(c, .95)); R(g, ox + 2, oy + 10, w - 4, 1, sh(c, .8));
      R(g, ox + 4, oy + 16, w - 8, 7, '#E06030'); R(g, ox + 6, oy + 18, w - 12, 3, '#FFE8AE'); R(g, ox + 3, oy + h - 5, w - 6, 1, sh(c, .7)); heads(); tails(h - 3, 3);
    } else if (k === 'pickup') {
      wheels([4, h - 12]);
      shell(0, 0, w, h, c); glass(3, 4, w - 6, 5); R(g, ox + 3, oy + 9, w - 6, 9, cl); glass(4, 18, w - 8, 2);
      R(g, ox + 2, oy + 21, w - 4, h - 24, '#3A2A20'); R(g, ox + 3, oy + 22, w - 6, h - 26, '#5A4232'); R(g, ox + 5, oy + 24, 6, 5, '#C89A5A'); R(g, ox + 12, oy + 27, 6, 6, '#9A7A50'); heads(); tails(h - 3, 3);
    } else {
      /* 승용 계열: mini · sedan · hatch · taxi · suv · minivan */
      const long = k === 'minivan' || k === 'suv';
      wheels([5, h - 12]);
      shell(0, 0, w, h, c);
      R(g, ox + 2, oy + 2, w - 4, 1, cl);
      const ws = k === 'mini' ? 7 : 9, rs = k === 'hatch' || k === 'mini' ? h - 7 : h - 9;
      glass(3, ws, w - 6, 4); R(g, ox + 3, oy + ws + 4, w - 6, rs - ws - 6, sh(c, 1.1)); glass(4, rs - 2, w - 8, 3);
      R(g, ox + 2, oy + ws + 4, 1, rs - ws - 5, '#2A3550'); R(g, ox + w - 3, oy + ws + 4, 1, rs - ws - 5, '#2A3550');
      if (long) { R(g, ox + 4, oy + ws + 6, 1, rs - ws - 10, '#9AA3AE'); R(g, ox + w - 5, oy + ws + 6, 1, rs - ws - 10, '#9AA3AE'); }
      if (k === 'taxi') { R(g, ox + w / 2 - 4, oy + ws + 7, 8, 4, P.ink); R(g, ox + w / 2 - 3, oy + ws + 8, 6, 2, '#FFF0B0'); R(g, ox + w / 2 - 3, oy + ws + 8, 2, 1, '#2C2025'); R(g, ox + w / 2 + 1, oy + ws + 9, 2, 1, '#2C2025'); R(g, ox + 1, oy + ws + 10, 1, 4, '#2C2025'); R(g, ox + w - 2, oy + ws + 10, 1, 4, '#2C2025'); }
      R(g, ox + 0, oy + ws + 1, 1, 2, P.ink); R(g, ox + w - 1, oy + ws + 1, 1, 2, P.ink);
      heads(); tails(h - 3, 3); R(g, ox + 6, oy + h - 2, w - 12, 1, '#555');
    }
    VC.set(key, K.c); return K.c;
  }

  /* ---------------- 장애물 15종 ---------------- */
  const OC = new Map();
  function cone(g, x, y, s) { /* 바닥 가운데 (x, y) */ const hh = s ? 12 : 9; R(g, x - (s ? 5 : 4), y - 2, s ? 10 : 8, 3, P.ink); R(g, x - (s ? 4 : 3), y - 1, s ? 8 : 6, 1, '#3a3a3a'); for (let j = 0; j < hh; j++) { const ww = Math.max(1, Math.round((s ? 3.5 : 2.6) * (1 - j / hh)) + 1); R(g, x - ww, y - 2 - j, ww * 2, 1, (j > hh * .35 && j < hh * .6) ? '#F4F0E8' : j > hh * .8 ? '#FF9A5A' : '#E8622A'); } px(g, x - 1, y - 2 - hh + 2, '#FFB080'); }
  function obs(i, f) {
    f = f || 0; const key = i + '|' + f; if (OC.has(key)) return OC.get(key);
    const O = D.OBS[i], K = mk(O.w + 6, O.h + 8); if (!K) return null; const g = K.g, x0 = 3, y0 = 6, w = O.w, h = O.h, bx = x0 + w / 2, by = y0 + h;
    switch (O.id) {
      case 'cone_s': shadow(g, bx - 4, by - 1, 9, 2); cone(g, bx, by - 1, 0); break;
      case 'cone_l': shadow(g, bx - 5, by - 1, 11, 2); cone(g, bx, by - 1, 1); break;
      case 'cones': shadow(g, x0, by - 1, w, 2); cone(g, x0 + 5, by - 2, 0); cone(g, x0 + 15, by - 1, 1); cone(g, x0 + 25, by - 2, 0); break;
      case 'barricade': { shadow(g, x0, by - 1, w, 2); R(g, x0 + 2, y0 + 6, 2, h - 6, '#3a3a3a'); R(g, x0 + w - 4, y0 + 6, 2, h - 6, '#3a3a3a'); R(g, x0, y0 + 3, w, 6, P.ink); for (let x = 0; x < w - 2; x++) R(g, x0 + 1 + x, y0 + 4, 1, 4, ((x + 4) % 8) < 4 ? '#F2C230' : '#27242B');
        const on = f % 2; for (const lx of [x0 + 4, x0 + w - 6]) { R(g, lx, y0, 3, 3, on ? '#FFD061' : '#C86C24'); if (on) { g.fillStyle = 'rgba(255,200,90,.5)'; g.fillRect(lx - 1, y0 - 1, 5, 5); } } break; }
      case 'sign': { shadow(g, x0, by - 1, w, 2); R(g, x0 + 3, y0 + 10, 2, h - 10, '#3a3a3a'); R(g, x0 + w - 5, y0 + 10, 2, h - 10, '#3a3a3a'); box(g, x0, y0, w, 11, '#F0A02C'); R(g, x0 + 3, y0 + 3, w - 6, 5, '#FFD061'); for (let x = 0; x < w - 8; x += 3) R(g, x0 + 4 + x, y0 + 5, 2, 1, P.ink); R(g, x0 + w / 2 - 1, y0 + 2, 2, 7, P.ink); px(g, x0 + w / 2 - 2, y0 + 3, P.ink); break; }
      case 'broken': { R(g, x0, y0 + 3, w, h - 4, '#2B2730'); for (let j = 0; j < 14; j++) { const r = rng(j + 3); R(g, x0 + 2 + r() * (w - 6), y0 + 4 + r() * (h - 8), 3 + r() * 4, 2, j % 2 ? '#57515C' : '#1E1A22'); } R(g, x0 + 2, y0 + 2, w - 4, 1, '#77707C'); R(g, x0 + 4, y0 + h - 2, w - 8, 1, '#77707C'); R(g, x0 + w - 7, y0, 5, 4, '#6E6873'); R(g, x0 + 1, y0 + h - 6, 4, 3, '#6E6873'); break; }
      case 'pothole': { oval(g, bx, y0 + h / 2 + 1, w / 2, h / 2 - 1, '#6E6873'); oval(g, bx, y0 + h / 2 + 1, w / 2 - 2, h / 2 - 3, '#17141B'); R(g, bx - 3, y0 + h / 2 - 1, 5, 1, '#2C2832'); break; }
      case 'puddle': { const k = f % 3; oval(g, bx, y0 + h / 2 + 1, w / 2, h / 2 - 1, 'rgba(70,120,190,.55)'); oval(g, bx, y0 + h / 2 + 1, w / 2 - 3, h / 2 - 3, 'rgba(110,170,230,.5)'); R(g, bx - 6 + k * 2, y0 + 5, 4, 1, 'rgba(230,245,255,.8)'); R(g, bx + 2 - k, y0 + 9, 5, 1, 'rgba(230,245,255,.6)'); break; }
      case 'parcel': { shadow(g, x0 + 1, by - 1, w, 2); box(g, x0, y0 + 1, w, h - 2, '#C89A5A'); R(g, x0 + w / 2 - 1, y0 + 2, 2, h - 4, '#E8D49A'); R(g, x0 + 2, y0 + 3, 3, 2, '#FFF'); break; }
      case 'crate': { shadow(g, x0 + 1, by - 1, w, 2); box(g, x0, y0, w, h - 1, '#A87A48'); for (let y = 3; y < h - 2; y += 4) R(g, x0 + 1, y0 + y, w - 2, 1, '#7A5530'); R(g, x0 + 2, y0 + 2, w - 4, 1, '#C89A5A'); for (let j = 1; j < w - 2; j++) px(g, x0 + j, y0 + 1 + Math.round(j * (h - 3) / w), '#7A5530'); break; }
      case 'tire': { shadow(g, x0 + 1, by - 1, w, 2); oval(g, bx, y0 + h / 2, w / 2, h / 2 - 1, '#141218'); oval(g, bx, y0 + h / 2, w / 2 - 2, h / 2 - 3, '#2E2A34'); oval(g, bx, y0 + h / 2, 3, 2, '#77707C'); for (let a = 0; a < 8; a++) px(g, bx + Math.round(Math.cos(a + f) * (w / 2 - 1)), y0 + h / 2 + Math.round(Math.sin(a + f) * (h / 2 - 2)), '#4a4652'); break; }
      case 'junk': { shadow(g, x0 + 1, by - 1, w, 2); R(g, x0 + 2, y0 + 3, w - 4, 8, P.ink); R(g, x0 + 3, y0 + 4, w - 6, 6, '#3B5DA8'); R(g, x0 + 3, y0 + 4, w - 6, 1, '#6A8AD0'); R(g, x0 + w / 2 - 1, y0 + 11, 2, 3, '#555'); R(g, x0 + 2, y0 + 13, w - 4, 1, '#555'); for (const xx of [x0 + 2, x0 + w - 3, x0 + w / 2 - 1]) R(g, xx, y0 + 14, 2, 2, '#222'); R(g, x0 + 4, y0, w - 8, 4, '#2E4C8E'); break; }
      case 'stopped': { const c2 = veh(D.VI.work, { beacon: f % 2 }); if (c2) g.drawImage(c2, x0 - 2, y0 - 2); for (let x = 0; x < w; x += 6) R(g, x0 + x, y0 + h - 1, 3, 1, P.con[2]); break; }
      case 'equip': { shadow(g, x0, by - 1, w, 2); box(g, x0 + 1, y0 + 4, w - 2, h - 6, '#F0A02C'); R(g, x0 + 3, y0 + 7, w - 6, 5, '#27242B'); for (let x = 0; x < w - 8; x += 2) px(g, x0 + 4 + x, y0 + 8 + (x % 4 ? 1 : 2), '#77707C'); R(g, x0 + 4, y0 + h - 4, 4, 3, '#141218'); R(g, x0 + w - 8, y0 + h - 4, 4, 3, '#141218'); const on = f % 2; R(g, x0 + w / 2 - 1, y0, 3, 4, on ? '#FFD061' : '#C86C24'); if (on) { g.fillStyle = 'rgba(255,208,97,.45)'; g.fillRect(x0 + w / 2 - 3, y0 - 2, 7, 7); } break; }
      case 'snowpile': { shadow(g, x0, by - 2, w, 3); oval(g, bx, y0 + h / 2 + 2, w / 2, h / 2 - 1, '#B8C8D8'); oval(g, bx - 2, y0 + h / 2, w / 2 - 3, h / 2 - 3, '#E8F0F8'); oval(g, bx - 4, y0 + h / 2 - 2, w / 4, h / 4, '#FFFFFF'); speck(g, x0 + 3, y0 + 4, w - 6, h - 6, ['#C9D6E2'], 10, rng(7)); break; }
    }
    OC.set(key, K.c); return K.c;
  }

  /* ---------------- 소품 100종(바닥 기준점 x, y = 아래 가운데) ---------------- */
  const PROPS = {}, USED = new Set(); let TEXTS = null;
  const def = (cat, id, w, h, fn) => { PROPS[id] = { cat, id, w, h, fn }; };
  const text = (s, x, y, sz, c) => { if (TEXTS) TEXTS.push({ s, x, y, sz, c }); };
  const trunk = (g, x, y, hh, c) => { R(g, x - 1, y - hh, 3, hh, c || '#5A3A22'); px(g, x - 1, y - hh, '#7A5232'); };
  const canopy = (g, x, y, r, cols) => { oval(g, x + 1, y + 2, r, r * .8, 'rgba(10,8,16,.25)'); oval(g, x, y, r, r * .85, cols[0]); oval(g, x - 1, y - 1, r - 2, r * .85 - 2, cols[1]); oval(g, x - 3, y - 3, r / 2, r * .4, cols[2]); px(g, x - 4, y - 4, cols[3] || cols[2]); };
  const shop = (g, x, y, o) => { /* 가게 앞면: 폭 o.w, 높이 o.h — 지붕 · 간판 · 차양 · 창 · 문 */ const w = o.w, h = o.h, x0 = x - w / 2, y0 = y - h;
    R(g, x0 + 2, y - 2, w, 3, 'rgba(10,8,16,.25)'); box(g, x0, y0, w, 8, o.roof || '#5A4A52'); box(g, x0, y0 + 7, w, h - 7, o.wall);
    box(g, x0 + 2, y0 + 9, w - 4, 6, o.sign); text(o.name, x, y0 + 12.2, 4.4, o.signTx || '#FFF6D8');
    for (let i = 0; i < w - 4; i += 4) R(g, x0 + 2 + i, y0 + 16, 4, 3, i % 8 ? o.awn : '#FFF6E8'); R(g, x0 + 2, y0 + 19, w - 4, 1, sh(o.awn, .6));
    R(g, x0 + 3, y0 + 21, w - 14, h - 24, '#2A3A55'); R(g, x0 + 4, y0 + 22, w - 16, 2, o.glow || '#FFE19A'); R(g, x0 + w - 10, y0 + 21, 6, h - 22, '#5A3A2A'); px(g, x0 + w - 6, y0 + 21 + (h - 22) / 2, '#F6BA5A');
    if (o.icon) o.icon(g, x0 + 4, y0 + 24); };
  const bldg = (g, x, y, o) => { const w = o.w, h = o.h, x0 = x - w / 2, y0 = y - h, roofH = o.roofH || Math.round(h * .35);
    R(g, x0 + 3, y - 2, w, 4, 'rgba(10,8,16,.3)'); box(g, x0, y0, w, roofH, o.roof); if (o.roofDeco) o.roofDeco(g, x0, y0, w, roofH);
    box(g, x0, y0 + roofH - 1, w, h - roofH + 1, o.wall); const r = rng(o.seed || 1);
    for (let yy = y0 + roofH + 3; yy < y - 8; yy += o.wy || 7) for (let xx = x0 + 3; xx < x0 + w - 5; xx += o.wx || 6) { const lit = r() < (o.lit != null ? o.lit : .45); R(g, xx, yy, 4, 4, P.ink); R(g, xx, yy, 3, 3, lit ? (o.win || '#FFD477') : (o.dark || '#2E3A52')); }
    R(g, x - 4, y - 8, 8, 8, P.ink); R(g, x - 3, y - 7, 6, 7, o.door || '#3A2A22'); if (o.name) text(o.name, x, y0 + roofH + (o.nameY || 3), o.nameSz || 4.4, o.nameC || '#FFF6D8'); };
  /* 도로 시설 20 */
  def('road', 'lamp_vintage', 8, 30, (g, x, y) => { shadow(g, x - 2, y - 1, 6, 2); R(g, x - 1, y - 26, 2, 26, '#2E2A34'); R(g, x - 2, y - 3, 4, 3, '#2E2A34'); R(g, x - 3, y - 31, 6, 6, P.ink); R(g, x - 2, y - 30, 4, 4, P.lamp[1]); px(g, x - 1, y - 29, P.lamp[2]); R(g, x - 3, y - 32, 6, 1, '#2E2A34'); });
  def('road', 'lamp_modern', 10, 34, (g, x, y) => { shadow(g, x - 2, y - 1, 5, 2); R(g, x - 1, y - 33, 2, 33, '#6A707A'); R(g, x - 1, y - 34, 8, 2, '#6A707A'); R(g, x + 3, y - 33, 5, 2, '#FFF0B0'); });
  def('road', 'traffic_light', 10, 32, (g, x, y) => { shadow(g, x - 2, y - 1, 5, 2); R(g, x - 1, y - 24, 2, 24, '#2E2A34'); box(g, x - 3, y - 33, 7, 13, '#27242B'); R(g, x - 1, y - 31, 3, 2, '#5A2020'); R(g, x - 1, y - 28, 3, 2, '#5A4A20'); R(g, x - 1, y - 25, 3, 2, '#205A30'); });
  def('road', 'bus_stop', 30, 34, (g, x, y) => { shadow(g, x - 13, y - 2, 30, 4); R(g, x - 13, y - 24, 2, 24, '#2E2A34'); R(g, x + 11, y - 24, 2, 24, '#2E2A34'); R(g, x - 15, y - 34, 30, 3, P.ink); box(g, x - 14, y - 33, 28, 10, '#2F6FD6'); R(g, x - 13, y - 32, 26, 2, '#6A9AF0'); R(g, x - 11, y - 22, 22, 13, 'rgba(160,200,230,.45)'); box(g, x - 10, y - 9, 20, 4, '#B07A4A'); box(g, x - 14, y - 22, 7, 12, '#F6F2E8'); R(g, x - 13, y - 20, 5, 4, '#2F6FD6'); px(g, x - 11, y - 19, '#FFF'); });
  def('road', 'crosswalk_sign', 8, 22, (g, x, y) => { R(g, x, y - 16, 1, 16, '#6A707A'); R(g, x - 3, y - 22, 7, 7, P.ink); R(g, x - 2, y - 21, 5, 5, '#2F6FD6'); R(g, x - 1, y - 20, 1, 3, '#FFF'); R(g, x + 1, y - 19, 1, 2, '#FFF'); });
  def('road', 'speed_sign', 8, 22, (g, x, y) => { R(g, x, y - 15, 1, 15, '#6A707A'); oval(g, x, y - 18, 4, 4, '#D23B32'); oval(g, x, y - 18, 3, 3, '#FFF'); R(g, x - 1, y - 19, 1, 3, P.ink); R(g, x + 1, y - 19, 1, 3, P.ink); });
  def('road', 'dir_sign', 24, 28, (g, x, y) => { R(g, x - 8, y - 18, 2, 18, '#6A707A'); R(g, x + 7, y - 18, 2, 18, '#6A707A'); box(g, x - 12, y - 28, 24, 12, '#2E8A4E'); R(g, x - 10, y - 26, 20, 1, '#FFF'); text('집 →', x, y - 21.5, 4.6, '#FFFFFF'); });
  def('road', 'guardrail', 6, 40, (g, x, y) => { for (let j = 0; j < 40; j += 10) { R(g, x - 1, y - j - 3, 2, 3, '#555A62'); } R(g, x - 2, y - 40, 4, 40, '#B8C0C8'); R(g, x - 2, y - 40, 1, 40, '#E8ECEF'); R(g, x + 1, y - 40, 1, 40, '#7A828C'); });
  def('road', 'hydrant', 6, 9, (g, x, y) => { shadow(g, x - 2, y - 1, 6, 2); R(g, x - 2, y - 8, 5, 8, P.ink); R(g, x - 1, y - 7, 3, 7, '#D23B32'); R(g, x - 3, y - 5, 7, 2, '#B02A24'); px(g, x - 1, y - 7, '#FF7A6A'); });
  def('road', 'manhole', 10, 6, (g, x, y) => { oval(g, x, y - 3, 5, 3, '#2E2A34'); oval(g, x, y - 3, 4, 2, '#5A5660'); R(g, x - 3, y - 3, 6, 1, '#3A3640'); });
  def('road', 'drain', 10, 4, (g, x, y) => { R(g, x - 5, y - 4, 10, 4, '#1E1A22'); for (let i = 0; i < 9; i += 2) R(g, x - 4 + i, y - 3, 1, 2, '#5A5660'); });
  def('road', 'bollard', 4, 8, (g, x, y) => { shadow(g, x - 1, y - 1, 4, 2); R(g, x - 1, y - 8, 3, 8, P.ink); R(g, x - 1, y - 7, 2, 7, '#C9C2B8'); R(g, x - 1, y - 6, 2, 1, '#F2C230'); });
  def('road', 'bench', 16, 8, (g, x, y) => { shadow(g, x - 7, y - 1, 16, 2); R(g, x - 7, y - 3, 2, 3, '#2E2A34'); R(g, x + 5, y - 3, 2, 3, '#2E2A34'); box(g, x - 8, y - 8, 16, 3, '#B07A4A'); box(g, x - 8, y - 5, 16, 3, '#9A6A3E'); });
  def('road', 'trash_bin', 6, 9, (g, x, y) => { shadow(g, x - 2, y - 1, 6, 2); box(g, x - 3, y - 9, 7, 9, '#3E7A4E'); R(g, x - 3, y - 10, 7, 2, '#2E5A3A'); R(g, x - 1, y - 6, 3, 1, '#9AD0A8'); });
  def('road', 'mailbox', 6, 12, (g, x, y) => { R(g, x, y - 5, 1, 5, '#2E2A34'); box(g, x - 3, y - 12, 7, 8, '#D23B32'); R(g, x - 2, y - 9, 5, 1, P.ink); });
  def('road', 'cctv', 8, 28, (g, x, y) => { R(g, x, y - 28, 1, 28, '#6A707A'); R(g, x, y - 28, 5, 1, '#6A707A'); box(g, x + 3, y - 29, 5, 4, '#E8ECEF'); px(g, x + 4, y - 27, '#D23B32'); });
  def('road', 'emergency_phone', 8, 14, (g, x, y) => { shadow(g, x - 3, y - 1, 8, 2); box(g, x - 4, y - 14, 8, 14, '#F0A02C'); R(g, x - 2, y - 12, 4, 4, '#FFF6E8'); R(g, x - 1, y - 11, 2, 2, '#D23B32'); R(g, x - 2, y - 6, 4, 3, '#27242B'); text('SOS', x, y - 16, 3.6, '#FFD061'); });
  def('road', 'exit_sign', 12, 8, (g, x, y) => { box(g, x - 6, y - 8, 12, 7, '#2E9A4E'); R(g, x - 4, y - 6, 2, 3, '#FFF'); R(g, x - 1, y - 5, 4, 1, '#FFF'); px(g, x + 2, y - 6, '#FFF'); px(g, x + 2, y - 4, '#FFF'); });
  def('road', 'tunnel_lamp', 6, 4, (g, x, y) => { R(g, x - 3, y - 4, 6, 4, P.ink); R(g, x - 2, y - 3, 4, 2, '#FF9A3A'); });
  def('road', 'delineator', 4, 10, (g, x, y) => { R(g, x - 1, y - 10, 2, 10, '#F4F0E8'); R(g, x - 1, y - 9, 2, 2, '#F2A030'); });
  /* 도시 환경 20 */
  const TREE = ['#2E5A22', '#4E8A2E', '#7AB43E', '#A6D054'];
  def('city', 'tree_round', 22, 30, (g, x, y) => { shadow(g, x - 6, y - 1, 14, 3); trunk(g, x, y, 10); canopy(g, x, y - 16, 10, TREE); });
  def('city', 'tree_tall', 14, 34, (g, x, y) => { shadow(g, x - 4, y - 1, 10, 3); trunk(g, x, y, 8); oval(g, x, y - 20, 6, 13, TREE[0]); oval(g, x - 1, y - 21, 4, 11, TREE[1]); oval(g, x - 2, y - 24, 2, 5, TREE[2]); });
  def('city', 'bush', 14, 9, (g, x, y) => { oval(g, x, y - 4, 7, 4, TREE[0]); oval(g, x - 1, y - 5, 5, 3, TREE[1]); px(g, x - 3, y - 6, TREE[2]); px(g, x + 2, y - 5, TREE[2]); });
  def('city', 'flowerbed', 26, 10, (g, x, y) => { box(g, x - 13, y - 6, 26, 6, '#8A6A5A'); oval(g, x, y - 7, 12, 4, TREE[1]); const r = rng(x * 7 + y); for (let i = 0; i < 12; i++) R(g, x - 11 + r() * 22, y - 10 + r() * 5, 2, 2, ['#F07A9A', '#FFD061', '#FFFFFF', '#E86A4A'][i % 4]); });
  def('city', 'grass_tuft', 6, 4, (g, x, y) => { px(g, x - 2, y - 2, TREE[2]); px(g, x, y - 3, TREE[3]); px(g, x + 2, y - 2, TREE[2]); R(g, x - 2, y - 1, 5, 1, TREE[1]); });
  def('city', 'planter', 12, 12, (g, x, y) => { box(g, x - 6, y - 6, 12, 6, '#B07A4A'); oval(g, x, y - 8, 5, 4, TREE[1]); px(g, x - 1, y - 10, '#F07A9A'); px(g, x + 2, y - 9, '#FFD061'); });
  def('city', 'bicycle', 14, 9, (g, x, y) => { oval(g, x - 4, y - 3, 3, 3, P.ink); oval(g, x - 4, y - 3, 2, 2, 'rgba(0,0,0,0)'); oval(g, x + 4, y - 3, 3, 3, P.ink); R(g, x - 4, y - 5, 8, 1, '#D23B32'); R(g, x, y - 7, 1, 3, '#D23B32'); R(g, x - 1, y - 8, 3, 1, P.ink); });
  def('city', 'bike_rack', 16, 6, (g, x, y) => { for (let i = 0; i < 4; i++) R(g, x - 7 + i * 4, y - 6, 2, 6, '#9AA3AE'); R(g, x - 8, y - 1, 16, 1, '#6A707A'); });
  def('city', 'vending', 10, 16, (g, x, y) => { shadow(g, x - 4, y - 1, 10, 2); box(g, x - 5, y - 16, 10, 16, '#D23B32'); R(g, x - 3, y - 14, 6, 7, '#DDE8F0'); for (let i = 0; i < 3; i++) R(g, x - 3 + i * 2, y - 12, 1, 3, ['#2F6FD6', '#3E9A4A', '#F2C230'][i]); R(g, x - 3, y - 4, 6, 2, P.ink); });
  def('city', 'newsstand', 12, 12, (g, x, y) => { box(g, x - 6, y - 12, 12, 12, '#2E5A8E'); R(g, x - 4, y - 9, 8, 4, '#F4F0E8'); R(g, x - 3, y - 8, 6, 1, '#555'); });
  def('city', 'phone_booth', 10, 20, (g, x, y) => { shadow(g, x - 4, y - 1, 10, 2); box(g, x - 5, y - 20, 10, 20, '#C83A2E'); R(g, x - 3, y - 17, 6, 12, 'rgba(180,220,240,.6)'); R(g, x - 3, y - 19, 6, 1, '#FFD061'); });
  def('city', 'street_clock', 8, 26, (g, x, y) => { R(g, x, y - 20, 1, 20, '#2E2A34'); oval(g, x, y - 23, 4, 4, P.ink); oval(g, x, y - 23, 3, 3, '#F4F0E8'); R(g, x, y - 25, 1, 2, P.ink); R(g, x, y - 23, 2, 1, P.ink); });
  def('city', 'flagpole', 10, 34, (g, x, y) => { R(g, x, y - 34, 1, 34, '#B8C0C8'); R(g, x + 1, y - 33, 8, 5, '#2166B4'); R(g, x + 1, y - 31, 8, 1, '#FFF'); });
  def('city', 'parking_meter', 4, 10, (g, x, y) => { R(g, x, y - 6, 1, 6, '#555'); box(g, x - 2, y - 10, 5, 5, '#6A707A'); px(g, x, y - 8, '#9AD0FF'); });
  def('city', 'scooter', 10, 10, (g, x, y) => { R(g, x - 4, y - 2, 9, 2, '#3BA55C'); R(g, x + 3, y - 10, 1, 9, '#555'); R(g, x + 2, y - 10, 3, 1, P.ink); px(g, x - 4, y, P.ink); px(g, x + 4, y, P.ink); });
  def('city', 'a_board', 8, 10, (g, x, y) => { box(g, x - 4, y - 10, 8, 10, '#2C2A30'); R(g, x - 3, y - 8, 6, 1, '#FFF'); R(g, x - 3, y - 6, 4, 1, '#F6BA5A'); R(g, x - 3, y - 4, 5, 1, '#FFF'); });
  def('city', 'fence_low', 6, 40, (g, x, y) => { R(g, x - 1, y - 40, 3, 40, '#E8E0D0'); for (let j = 0; j < 40; j += 6) R(g, x - 2, y - j - 2, 5, 2, '#C8B8A0'); });
  def('city', 'slide', 20, 18, (g, x, y) => { shadow(g, x - 9, y - 1, 20, 3); R(g, x - 8, y - 16, 2, 16, '#D23B32'); R(g, x - 4, y - 16, 2, 16, '#D23B32'); for (let j = 0; j < 14; j += 3) R(g, x - 7, y - 3 - j, 4, 1, '#F2C230'); for (let j = 0; j < 12; j++) R(g, x - 2 + j, y - 15 + j, 3, 2, '#2F9ADF'); });
  def('city', 'swing', 22, 18, (g, x, y) => { R(g, x - 10, y - 18, 2, 18, '#2E5A8E'); R(g, x + 8, y - 18, 2, 18, '#2E5A8E'); R(g, x - 10, y - 18, 20, 2, '#2E5A8E'); for (const sx of [-4, 3]) { R(g, x + sx, y - 16, 1, 10, '#777'); R(g, x + sx - 2, y - 6, 5, 2, '#F2C230'); } });
  def('city', 'fountain', 22, 12, (g, x, y) => { oval(g, x, y - 5, 11, 5, '#9AA3AE'); oval(g, x, y - 5, 9, 4, '#4A88C8'); R(g, x - 1, y - 12, 2, 7, '#B8C0C8'); });
  /* 상업 시설 20 */
  const sp1 = (name, wall, sign, awn, icon) => (g, x, y) => shop(g, x, y, { w: 40, h: 40, name, wall, sign, awn, icon });
  def('shop', 'cafe', 40, 40, sp1('카페', '#E8D8C0', '#5A3A2A', '#3E7A4E', (g, x, y) => { R(g, x, y, 4, 3, '#FFF'); R(g, x + 4, y + 1, 1, 1, '#FFF'); }));
  def('shop', 'conv_store', 40, 40, sp1('편의점', '#F4F4F0', '#2F6FD6', '#3EB05A', (g, x, y) => { R(g, x, y, 10, 2, '#FFD061'); }));
  def('shop', 'restaurant', 40, 40, sp1('한식당', '#D8B890', '#8A2A22', '#D23B32', (g, x, y) => { R(g, x + 1, y, 6, 3, '#FFF6E8'); }));
  def('shop', 'bakery', 40, 40, sp1('빵집', '#F2E0C8', '#B07A4A', '#E8A05A', (g, x, y) => { oval(g, x + 4, y + 1, 3, 2, '#C88A4A'); }));
  def('shop', 'chicken', 40, 40, sp1('치킨', '#F4D8A0', '#E8622A', '#F2C230', (g, x, y) => { oval(g, x + 3, y + 1, 3, 2, '#D88A3A'); }));
  def('shop', 'flower_shop', 40, 40, sp1('꽃집', '#F0E4E8', '#C84A7A', '#F07A9A', (g, x, y) => { for (let i = 0; i < 4; i++) px(g, x + i * 2, y + 1, ['#F07A9A', '#FFD061', '#FFF', '#E86A4A'][i]); }));
  def('shop', 'bookstore', 40, 40, sp1('서점', '#C8B8A0', '#2E4C8E', '#6A8AD0', (g, x, y) => { for (let i = 0; i < 4; i++) R(g, x + i * 2, y, 1, 4, ['#D23B32', '#2F6FD6', '#3E9A4A', '#F2C230'][i]); }));
  def('shop', 'pharmacy', 40, 40, sp1('약국', '#F4F4F0', '#2E9A4E', '#9AD0A8', (g, x, y) => { R(g, x + 2, y, 2, 5, '#2E9A4E'); R(g, x, y + 2, 6, 1, '#2E9A4E'); }));
  def('shop', 'karaoke', 40, 40, sp1('노래방', '#3A2A4A', '#C83AC8', '#7A3AC8', (g, x, y) => { R(g, x + 1, y, 2, 4, '#FFD061'); px(g, x + 3, y, '#FFD061'); }));
  def('shop', 'bank', 40, 40, sp1('은행', '#D8DCE4', '#1E3A6E', '#4A6AA8', (g, x, y) => { R(g, x, y + 3, 8, 1, '#888'); for (let i = 0; i < 3; i++) R(g, x + 1 + i * 3, y, 1, 3, '#888'); }));
  def('shop', 'salon', 40, 40, sp1('미용실', '#F0E8F4', '#7A4A9A', '#C8A0E0', (g, x, y) => { R(g, x + 2, y - 1, 2, 6, '#D23B32'); px(g, x + 2, y + 1, '#FFF'); px(g, x + 3, y + 3, '#2F6FD6'); }));
  def('shop', 'laundry', 40, 40, sp1('세탁소', '#E0ECF4', '#2F8AC8', '#8AC8F0', (g, x, y) => { oval(g, x + 3, y + 2, 3, 3, '#8A99A8'); oval(g, x + 3, y + 2, 2, 2, '#4A88C8'); }));
  def('shop', 'neon_open', 16, 8, (g, x, y) => { box(g, x - 8, y - 8, 16, 7, '#2A1A2A'); text('OPEN', x, y - 4.4, 4.2, '#FF6AC8'); });
  def('shop', 'billboard', 30, 30, (g, x, y) => { R(g, x - 1, y - 14, 2, 14, '#555'); box(g, x - 15, y - 30, 30, 17, '#F4F0E8'); R(g, x - 13, y - 28, 26, 13, '#2166B4'); text('지력상사', x, y - 25.5, 4.8, '#FFFFFF'); });
  def('shop', 'stall', 22, 16, (g, x, y) => { shadow(g, x - 10, y - 1, 22, 3); box(g, x - 11, y - 16, 22, 6, '#E8622A'); for (let i = 0; i < 20; i += 4) R(g, x - 10 + i, y - 11, 2, 1, '#FFF'); box(g, x - 10, y - 8, 20, 8, '#8A6A4A'); R(g, x - 8, y - 9, 4, 2, '#F6BA5A'); R(g, x - 2, y - 9, 4, 2, '#D88A3A'); });
  def('shop', 'patio', 22, 12, (g, x, y) => { for (const sx of [-6, 6]) { oval(g, x + sx, y - 6, 4, 3, '#F4F0E8'); R(g, x + sx, y - 3, 1, 3, '#555'); R(g, x + sx - 5, y - 4, 2, 4, '#B07A4A'); R(g, x + sx + 4, y - 4, 2, 4, '#B07A4A'); } });
  def('shop', 'food_truck', 26, 18, (g, x, y) => { shadow(g, x - 12, y - 1, 26, 3); box(g, x - 13, y - 16, 26, 14, '#F2C230'); R(g, x - 10, y - 13, 12, 5, '#2A3A55'); R(g, x - 11, y - 14, 14, 1, '#E8622A'); R(g, x + 5, y - 13, 6, 5, '#DDE8F0'); oval(g, x - 7, y - 2, 2, 2, P.ink); oval(g, x + 7, y - 2, 2, 2, P.ink); });
  def('shop', 'taxi_stand', 10, 24, (g, x, y) => { R(g, x, y - 18, 1, 18, '#6A707A'); box(g, x - 5, y - 25, 11, 8, '#F2C230'); text('TAXI', x + .5, y - 21.2, 3.6, '#2C2025'); });
  def('shop', 'delivery_bike', 14, 10, (g, x, y) => { oval(g, x - 4, y - 2, 2, 2, P.ink); oval(g, x + 4, y - 2, 2, 2, P.ink); R(g, x - 5, y - 6, 10, 3, '#D23B32'); box(g, x - 6, y - 11, 6, 6, '#F4F0E8'); R(g, x + 3, y - 9, 1, 3, '#555'); });
  def('shop', 'atm', 10, 14, (g, x, y) => { box(g, x - 5, y - 14, 10, 14, '#4A6AA8'); R(g, x - 3, y - 12, 6, 4, '#9AD0FF'); R(g, x - 3, y - 6, 6, 1, P.ink); });
  /* 건물 · 배경 15 */
  def('bldg', 'jiryeok_hq', 64, 72, (g, x, y) => { bldg(g, x, y, { w: 64, h: 72, roof: '#3A3A4A', wall: '#2166B4', win: '#FFE19A', dark: '#16437D', lit: .6, seed: 11, roofDeco: (g, x0, y0, w) => { R(g, x0 + 6, y0 + 4, w - 12, 4, '#F1F4F7'); R(g, x0 + 6, y0 + 9, w - 12, 2, '#2166B4'); R(g, x0 + 6, y0 + 12, w - 12, 2, '#2166B4'); }, name: '지력상사 사옥', nameY: 3.5, nameSz: 5 }); });
  def('bldg', 'office_tower', 44, 70, (g, x, y) => bldg(g, x, y, { w: 44, h: 70, roof: '#4A4656', wall: P.bld[1], seed: 3 }));
  def('bldg', 'apartment', 50, 64, (g, x, y) => bldg(g, x, y, { w: 50, h: 64, roof: '#A04A3A', wall: '#E8E0D0', win: '#FFD477', dark: '#6A7A8A', seed: 5, wy: 8, roofDeco: (g, x0, y0, w) => text('101동', x0 + w / 2, y0 + 12, 4.4, '#FFF6D8') }));
  def('bldg', 'house_red', 34, 30, (g, x, y) => bldg(g, x, y, { w: 34, h: 30, roof: '#B8402F', wall: '#F0E0C8', roofH: 14, seed: 7, wx: 9, roofDeco: (g, x0, y0, w, rh) => { for (let i = 2; i < rh - 1; i += 3) R(g, x0 + 1, y0 + i, w - 2, 1, '#8A2A22'); } }));
  def('bldg', 'house_blue', 34, 30, (g, x, y) => bldg(g, x, y, { w: 34, h: 30, roof: '#2E5A8E', wall: '#F4ECD8', roofH: 14, seed: 8, wx: 9, roofDeco: (g, x0, y0, w, rh) => { for (let i = 2; i < rh - 1; i += 3) R(g, x0 + 1, y0 + i, w - 2, 1, '#1E3A6E'); } }));
  def('bldg', 'brick_bldg', 44, 54, (g, x, y) => bldg(g, x, y, { w: 44, h: 54, roof: '#5A3A32', wall: '#A0523E', seed: 9, roofDeco: (g, x0, y0, w, rh) => R(g, x0 + 4, y0 + 4, 8, 6, '#7A7A7A') }));
  def('bldg', 'glass_tower', 44, 76, (g, x, y) => bldg(g, x, y, { w: 44, h: 76, roof: '#3E5A7A', wall: '#4A7AA8', win: '#BFE4FF', dark: '#2E4C6E', lit: .55, seed: 10, wx: 5, wy: 5 }));
  def('bldg', 'midrise', 44, 56, (g, x, y) => bldg(g, x, y, { w: 44, h: 56, roof: '#555060', wall: '#C8B8A0', seed: 12 }));
  def('bldg', 'warehouse', 50, 40, (g, x, y) => bldg(g, x, y, { w: 50, h: 40, roof: '#7A828C', wall: '#9AA3AE', lit: .1, seed: 13, roofDeco: (g, x0, y0, w, rh) => { for (let i = 3; i < w - 2; i += 4) R(g, x0 + i, y0 + 1, 1, rh - 2, '#5A626C'); } }));
  def('bldg', 'parking_garage', 50, 50, (g, x, y) => bldg(g, x, y, { w: 50, h: 50, roof: '#6A6A72', wall: '#8A8A92', win: '#3A3A42', dark: '#2A2A32', lit: 0, seed: 14, wx: 8, roofDeco: (g, x0, y0, w) => text('P', x0 + w / 2, y0 + 8, 7, '#2F6FD6') }));
  def('bldg', 'shop_row', 56, 36, (g, x, y) => bldg(g, x, y, { w: 56, h: 36, roof: '#6A4A3A', wall: '#E0C8A0', seed: 15, roofH: 12 }));
  def('bldg', 'villa', 40, 44, (g, x, y) => bldg(g, x, y, { w: 40, h: 44, roof: '#8A6A5A', wall: '#F0E8DC', seed: 16, wx: 8 }));
  def('bldg', 'clinic', 44, 50, (g, x, y) => bldg(g, x, y, { w: 44, h: 50, roof: '#D8DCE4', wall: '#F4F4F0', seed: 17, roofDeco: (g, x0, y0, w) => { R(g, x0 + w / 2 - 1, y0 + 4, 3, 9, '#2E9A4E'); R(g, x0 + w / 2 - 4, y0 + 7, 9, 3, '#2E9A4E'); } }));
  def('bldg', 'school', 56, 46, (g, x, y) => bldg(g, x, y, { w: 56, h: 46, roof: '#8A3A2E', wall: '#E8D8B8', seed: 18, wx: 7, roofDeco: (g, x0, y0, w) => { oval(g, x0 + w / 2, y0 + 7, 4, 4, '#F4F0E8'); R(g, x0 + w / 2, y0 + 5, 1, 2, P.ink); } }));
  def('bldg', 'factory', 56, 44, (g, x, y) => bldg(g, x, y, { w: 56, h: 44, roof: '#5A626C', wall: '#7A828C', seed: 19, lit: .2, roofDeco: (g, x0, y0, w) => { for (let i = 0; i < 3; i++) R(g, x0 + 6 + i * 14, y0 - 6, 4, 10, '#9A5A4A'); } }));
  /* 공사 10 */
  def('con', 'fence_panel', 6, 40, (g, x, y) => { R(g, x - 2, y - 40, 4, 40, '#E8E0D0'); for (let j = 0; j < 40; j += 8) { R(g, x - 2, y - j - 4, 4, 4, P.con[1]); } R(g, x - 3, y - 2, 6, 2, '#555'); });
  def('con', 'excavator', 40, 30, (g, x, y) => { shadow(g, x - 18, y - 2, 40, 4); R(g, x - 16, y - 8, 30, 8, P.con[3]); for (let i = 0; i < 28; i += 3) px(g, x - 15 + i, y - 4, '#555'); box(g, x - 12, y - 20, 20, 13, P.con[1]); R(g, x - 4, y - 18, 8, 6, '#2A3A55'); R(g, x + 6, y - 28, 4, 14, P.con[0]); R(g, x + 8, y - 30, 12, 4, P.con[0]); R(g, x + 16, y - 28, 6, 8, '#555'); for (let i = 0; i < 3; i++) px(g, x + 17 + i * 2, y - 20, '#999'); });
  def('con', 'dump_truck', 36, 24, (g, x, y) => { shadow(g, x - 16, y - 2, 36, 4); box(g, x - 16, y - 18, 22, 14, P.con[1]); R(g, x - 14, y - 16, 18, 3, P.con[2]); box(g, x + 6, y - 16, 12, 12, '#E8E0D0'); R(g, x + 8, y - 14, 8, 4, '#2A3A55'); for (const wx of [-12, -2, 12]) oval(g, x + wx, y - 3, 3, 3, P.ink); });
  def('con', 'warn_lamp', 6, 10, (g, x, y) => { R(g, x - 1, y - 6, 2, 6, '#555'); R(g, x - 3, y - 10, 6, 4, P.ink); R(g, x - 2, y - 9, 4, 2, P.con[0]); });
  def('con', 'notice_board', 22, 22, (g, x, y) => { R(g, x - 8, y - 10, 2, 10, '#555'); R(g, x + 6, y - 10, 2, 10, '#555'); box(g, x - 11, y - 22, 22, 13, '#F4F0E8'); R(g, x - 10, y - 21, 20, 3, P.con[1]); text('공사 중', x, y - 13.5, 4.2, '#2C2025'); });
  def('con', 'sandbags', 18, 8, (g, x, y) => { for (let i = 0; i < 3; i++) oval(g, x - 6 + i * 6, y - 2, 3, 2, '#B8A07A'); for (let i = 0; i < 2; i++) oval(g, x - 3 + i * 6, y - 5, 3, 2, '#C8B08A'); });
  def('con', 'pipe_stack', 24, 12, (g, x, y) => { for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 4 - r2; i++) { oval(g, x - 9 + i * 6 + r2 * 3, y - 3 - r2 * 5, 3, 3, '#5A626C'); oval(g, x - 9 + i * 6 + r2 * 3, y - 3 - r2 * 5, 1, 1, '#1E1A22'); } });
  def('con', 'scaffold', 24, 40, (g, x, y) => { for (const sx of [-10, 0, 10]) R(g, x + sx, y - 40, 1, 40, '#9AA3AE'); for (let j = 0; j < 40; j += 10) { R(g, x - 10, y - j - 1, 21, 1, '#9AA3AE'); R(g, x - 10, y - j - 4, 21, 2, '#B07A4A'); } for (let j = 0; j < 30; j += 10) for (let i = 0; i < 10; i++) px(g, x - 10 + i, y - j - 5 - i, '#7A828C'); });
  def('con', 'porta_toilet', 10, 18, (g, x, y) => { shadow(g, x - 4, y - 1, 10, 2); box(g, x - 5, y - 18, 10, 18, '#2F6FD6'); R(g, x - 5, y - 19, 10, 2, '#1E4A9E'); R(g, x - 3, y - 15, 6, 1, '#9AD0FF'); });
  def('con', 'generator', 16, 12, (g, x, y) => { shadow(g, x - 7, y - 1, 16, 2); box(g, x - 8, y - 12, 16, 11, P.con[1]); for (let i = 0; i < 10; i += 2) R(g, x - 6 + i, y - 9, 1, 5, P.con[3]); oval(g, x - 5, y - 1, 2, 1, P.ink); oval(g, x + 5, y - 1, 2, 1, P.ink); });
  /* 날씨 · 자연 15 */
  def('nat', 'tree_snow', 22, 30, (g, x, y) => { shadow(g, x - 6, y - 1, 14, 3); trunk(g, x, y, 10, '#4A3428'); canopy(g, x, y - 16, 10, ['#2E4A3A', '#3E6A4A', '#E8F0F8', '#FFFFFF']); oval(g, x - 1, y - 21, 7, 3, '#F4F8FC'); });
  def('nat', 'pine_snow', 16, 32, (g, x, y) => { trunk(g, x, y, 5, '#4A3428'); for (let j = 0; j < 3; j++) { const ww = 8 - j * 2, yy = y - 8 - j * 8; for (let k = 0; k < 9; k++) R(g, x - Math.round(ww * k / 9), yy - k, Math.round(ww * k / 9) * 2 + 1, 1, k < 3 ? '#F4F8FC' : '#2E5A3A'); } });
  def('nat', 'snowman', 12, 18, (g, x, y) => { shadow(g, x - 5, y - 1, 12, 2); oval(g, x, y - 5, 5, 5, '#F4F8FC'); oval(g, x, y - 13, 4, 4, '#FFFFFF'); px(g, x - 1, y - 14, P.ink); px(g, x + 1, y - 14, P.ink); px(g, x, y - 12, '#F07A2A'); R(g, x - 3, y - 10, 7, 1, '#D23B32'); R(g, x - 2, y - 19, 5, 2, P.ink); });
  def('nat', 'snow_side', 26, 10, (g, x, y) => { oval(g, x, y - 4, 13, 5, '#C9D6E2'); oval(g, x - 2, y - 5, 10, 4, '#F4F8FC'); });
  def('nat', 'puddle_side', 18, 6, (g, x, y) => { oval(g, x, y - 3, 9, 3, 'rgba(70,120,190,.6)'); R(g, x - 4, y - 4, 4, 1, 'rgba(230,245,255,.7)'); });
  def('nat', 'river', 80, 40, (g, x, y) => { R(g, x - 40, y - 40, 80, 40, '#3E5A8A'); for (let i = 0; i < 18; i++) R(g, x - 38 + (i * 13) % 74, y - 38 + (i * 7) % 36, 6, 1, i % 3 ? '#5A7AB0' : '#8AA8D8'); });
  def('nat', 'railing', 6, 40, (g, x, y) => { R(g, x - 1, y - 40, 3, 40, '#C8C0B0'); for (let j = 0; j < 40; j += 8) R(g, x - 2, y - j - 3, 5, 3, '#8A8070'); });
  def('nat', 'reeds', 12, 10, (g, x, y) => { for (let i = 0; i < 6; i++) { R(g, x - 5 + i * 2, y - 6 - (i % 3) * 2, 1, 6 + (i % 3) * 2, '#8A9A4A'); px(g, x - 5 + i * 2, y - 7 - (i % 3) * 2, '#C8A060'); } });
  def('nat', 'mountains', 60, 30, (g, x, y) => { for (let i = 0; i < 30; i++) { R(g, x - 30 + i, y - i, 60 - i * 2, 1, i > 22 ? '#6A8A6A' : '#3E5A4A'); } for (let i = 0; i < 16; i++) R(g, x - 10 + i, y - 18 + Math.abs(i - 8), 20 - i * 2 > 0 ? 2 : 0, 1, '#2E4A3A'); });
  def('nat', 'rock', 12, 8, (g, x, y) => { oval(g, x, y - 3, 6, 4, '#6A6470'); oval(g, x - 1, y - 4, 4, 2, '#8A8490'); });
  def('nat', 'pine', 16, 32, (g, x, y) => { shadow(g, x - 4, y - 1, 10, 3); trunk(g, x, y, 5); for (let j = 0; j < 3; j++) { const ww = 8 - j * 2, yy = y - 8 - j * 8; for (let k = 0; k < 9; k++) R(g, x - Math.round(ww * k / 9), yy - k, Math.round(ww * k / 9) * 2 + 1, 1, k < 2 ? '#4E8A3E' : '#2E5A2E'); } });
  def('nat', 'flower_patch', 16, 6, (g, x, y) => { const r = rng(x + y * 3); for (let i = 0; i < 9; i++) R(g, x - 7 + r() * 14, y - 5 + r() * 4, 2, 1, ['#F07A9A', '#FFD061', '#FFFFFF'][i % 3]); });
  def('nat', 'maple', 22, 30, (g, x, y) => { shadow(g, x - 6, y - 1, 14, 3); trunk(g, x, y, 10); canopy(g, x, y - 16, 10, ['#8A2A1E', '#C8462E', '#F07A3A', '#FFB060']); });
  def('nat', 'willow', 24, 34, (g, x, y) => { shadow(g, x - 6, y - 1, 16, 3); trunk(g, x, y, 12); canopy(g, x, y - 20, 11, ['#3E6A2E', '#6A9A3E', '#9AC85A']); for (let i = 0; i < 9; i++) R(g, x - 10 + i * 2.5, y - 18, 1, 8 + (i % 3) * 3, '#6A9A3E'); });
  def('nat', 'bridge_far', 80, 16, (g, x, y) => { R(g, x - 40, y - 8, 80, 5, '#8A8070'); R(g, x - 40, y - 9, 80, 1, '#C8C0B0'); for (let i = 0; i < 80; i += 16) R(g, x - 38 + i, y - 3, 3, 3, '#6A6050'); for (let i = 0; i < 5; i++) R(g, x - 36 + i * 18, y - 16, 1, 7, '#C8C0B0'); });

  /* ---------------- 길가(왼쪽 0~112 · 오른쪽 304~426) 한 판 길이로 미리 그림 ---------------- */
  /* 맵마다: 바닥 · 보도 · 연석 색과 보도 소품 · 바깥 소품 목록, 움직이는 것(가로등 불빛 · 네온 · 창문 · 강물 …)은 anims로 */
  const SIDE = {
    A: { gnd: P.grass, walk: ['#B98E6E', '#A47A5C'], curb: '#C9C2B8', near: ['lamp_vintage', 'bus_stop', 'bench', 'hydrant', 'trash_bin', 'lamp_vintage', 'crosswalk_sign', 'mailbox', 'bollard'], far: ['tree_round', 'flowerbed', 'tree_round', 'bush', 'tree_tall', 'flower_patch', 'planter', 'fountain', 'street_clock', 'bicycle', 'bike_rack', 'grass_tuft'] },
    B: { gnd: ['#2A2838', '#34324A', '#3E3C54', '#48465E'], walk: ['#4A4658', '#3E3A4C'], curb: '#8A8494', near: ['lamp_modern', 'traffic_light', 'bollard', 'phone_booth', 'vending', 'lamp_modern', 'cctv', 'neon_open', 'atm'], far: ['glass_tower', 'office_tower', 'karaoke', 'conv_store', 'jiryeok_hq', 'billboard', 'bank', 'midrise', 'parking_garage'] },
    C: { gnd: ['#2E3A3A', '#3A4848', '#46585A', '#58706E'], walk: ['#3E4652', '#353C48'], curb: '#7A8494', near: ['lamp_modern', 'drain', 'bus_stop', 'mailbox', 'puddle_side', 'lamp_modern', 'manhole', 'newsstand', 'trash_bin'], far: ['cafe', 'bakery', 'pharmacy', 'brick_bldg', 'bookstore', 'midrise', 'tree_tall', 'bush'] },
    D: { gnd: ['#6E5236', '#8A6A48', '#9A7A58', '#B08E6A'], walk: ['#9A948C', '#86807A'], curb: '#B8B0A6', near: ['warn_lamp', 'fence_panel', 'notice_board', 'warn_lamp', 'sandbags', 'delineator', 'lamp_modern'], far: ['excavator', 'dump_truck', 'pipe_stack', 'scaffold', 'porta_toilet', 'generator', 'sandbags', 'warehouse', 'rock'] },
    E: { gnd: ['#4A5A2E', '#6A7A3A', '#8A9A4A', '#B0B866'], walk: ['#C8A880', '#B09070'], curb: '#D8CCB8', near: ['lamp_vintage', 'bench', 'lamp_vintage', 'trash_bin', 'bicycle', 'flower_patch'], far: ['willow', 'maple', 'tree_round', 'bench', 'reeds', 'flowerbed', 'rock'], river: true },
    F: { gnd: ['#3E5A2E', '#5A7A3A', '#7A9A4A', '#9AB860'], walk: ['#7A7A80', '#6A6A70'], curb: '#9AA3AE', near: ['guardrail', 'delineator', 'dir_sign', 'emergency_phone', 'speed_sign', 'cctv'], far: ['mountains', 'pine', 'tree_tall', 'factory', 'warehouse', 'rock', 'pine', 'flagpole'] },
    G: { gnd: ['#3A3040', '#463A4E', '#52465A', '#5E5266'], walk: ['#6A5A64', '#5A4C56'], curb: '#9A8A94', near: ['taxi_stand', 'a_board', 'lamp_modern', 'delivery_bike', 'neon_open', 'patio', 'scooter', 'parking_meter'], far: ['restaurant', 'chicken', 'cafe', 'conv_store', 'flower_shop', 'salon', 'laundry', 'stall', 'food_truck', 'shop_row', 'billboard'] },
    H: { gnd: ['#3E3A44', '#4A4650', '#56525C', '#625E68'], walk: ['#5A5660', '#4E4A54'], curb: '#8A8690', tunnel: true, near: ['tunnel_lamp', 'emergency_phone', 'exit_sign', 'tunnel_lamp', 'delineator', 'drain'], far: [] },
    I: { gnd: P.grass, walk: ['#C8B8A0', '#B8A890'], curb: '#D8D0C4', near: ['lamp_vintage', 'mailbox', 'fence_low', 'bicycle', 'trash_bin', 'parking_meter'], far: ['house_red', 'house_blue', 'villa', 'apartment', 'slide', 'swing', 'shop_row', 'school', 'clinic', 'tree_round', 'bush'] },
    J: { gnd: ['#B8C8D8', '#D8E2EC', '#E8EEF4', '#FFFFFF'], walk: ['#C8D0DA', '#B8C0CA'], curb: '#E8EEF4', near: ['lamp_vintage', 'snow_side', 'bench', 'lamp_vintage', 'hydrant', 'bollard'], far: ['tree_snow', 'pine_snow', 'snowman', 'snow_side', 'house_red', 'tree_snow', 'pine_snow'] }
  };
  const NEAR_W = 30;  /* 보도 폭 */
  function strip(mapId, side, len, seed) {
    const cfg = SIDE[mapId], r = rng(seed), w = side === 'L' ? 112 : 122, K = mk(w, len); if (!K) return null; const g = K.g;
    const anims = [], items = [];
    TEXTS = [];
    /* 바닥 */
    R(g, 0, 0, w, len, cfg.gnd[1]); speck(g, 0, 0, w, len, [cfg.gnd[0], cfg.gnd[2], cfg.gnd[3]], Math.floor(w * len / 22), r);
    /* 보도 · 연석 (도로 쪽) */
    const wx = side === 'L' ? w - 6 - NEAR_W : 6, cx = side === 'L' ? w - 6 : 0;
    R(g, wx, 0, NEAR_W, len, cfg.walk[0]); for (let y = 0; y < len; y += 6) { R(g, wx, y, NEAR_W, 1, cfg.walk[1]); for (let x = wx + ((y / 6) % 2 ? 0 : 5); x < wx + NEAR_W; x += 10) R(g, x, y, 1, 6, cfg.walk[1]); }
    R(g, cx, 0, 6, len, cfg.curb); R(g, side === 'L' ? cx + 5 : cx, 0, 1, len, sh(cfg.curb, .6)); for (let y = 0; y < len; y += 12) R(g, cx, y, 6, 1, sh(cfg.curb, .8));
    if (mapId === 'A' || mapId === 'C' || mapId === 'G') for (let y = 40 + r() * 80; y < len; y += 160 + r() * 120) { R(g, wx + 4, y, NEAR_W - 8, 14, '#F2C230'); for (let i = 0; i < NEAR_W - 8; i += 3) for (let j = 0; j < 14; j += 3) px(g, wx + 5 + i, y + 1 + j, '#D8A820'); }
    /* 터널: 벽 */
    if (cfg.tunnel) { const tx = side === 'L' ? 0 : 36; const tw = side === 'L' ? w - 36 : w - 36; R(g, tx, 0, tw, len, '#2E2A34'); for (let y = 0; y < len; y += 16) R(g, tx, y, tw, 1, '#3E3A44'); for (let x = tx; x < tx + tw; x += 14) R(g, x, 0, 1, len, '#36323C'); R(g, side === 'L' ? tw - 4 : tx, 0, 4, len, '#5A5660'); R(g, side === 'L' ? tw - 2 : tx + 1, 0, 1, len, '#8A8690');
      for (let y = 30; y < len; y += 64) anims.push({ k: 'tunnel_wall_lamp', y, x: side === 'L' ? tw - 3 : tx + 2 }); }
    /* 강(오른쪽) */
    if (cfg.river && side === 'R') { const rx = 52; R(g, rx, 0, w - rx, len, '#3E5A8A'); for (let i = 0; i < len * 1.2; i++) R(g, rx + 2 + r() * (w - rx - 6), r() * len, 4 + r() * 6, 1, r() < .6 ? '#4E6A9A' : '#6A8AC0'); R(g, rx - 4, 0, 4, len, '#8A9A6A'); for (let y = 0; y < len; y += 8) { R(g, rx - 3, y, 2, 5, '#C8C0B0'); } R(g, rx - 4, 0, 1, len, '#C8C0B0');
      anims.push({ k: 'river', x: rx, w: w - rx }); USED.add('river'); USED.add('railing');
      for (let y = 140 + r() * 200; y < len; y += 420 + r() * 260) { items.push({ id: 'bridge_far', x: rx + 40, y }); }
      for (let y = 20; y < len; y += 30 + r() * 40) items.push({ id: 'reeds', x: rx - 10 + r() * 6, y }); }
    /* 보도 소품 */
    const nx = side === 'L' ? wx + 8 : wx + NEAR_W - 8;
    let y = 30 + r() * 30, ni = Math.floor(r() * cfg.near.length);
    while (y < len) { const id = cfg.near[ni++ % cfg.near.length]; if (id === 'bus_stop') items.push({ id, x: side === 'L' ? wx + 14 : wx + NEAR_W - 14, y: y + 20 }); else if (id === 'guardrail' || id === 'fence_low' || id === 'fence_panel') { for (let k = 0; k < 3; k++) items.push({ id, x: side === 'L' ? w - 9 : 9, y: y + 40 * k }); y += 80; } else items.push({ id, x: nx + (r() - .5) * 6, y }); y += 38 + r() * 46; }
    /* 바깥쪽 소품(건물 · 나무 · 공원 …) */
    if (!cfg.tunnel && !(cfg.river && side === 'R')) { const fx0 = side === 'L' ? 4 : NEAR_W + 12, fw = side === 'L' ? wx - 8 : (cfg.river ? 40 : w - NEAR_W - 18 - 26);
      let y2 = 10 + r() * 20, fi = Math.floor(r() * cfg.far.length);
      while (y2 < len + 60) { const id = cfg.far[fi++ % cfg.far.length], p = PROPS[id], cx2 = fx0 + Math.min(fw, Math.max(p.w, fw * .5)) / 2 + r() * Math.max(0, fw - p.w); items.push({ id, x: Math.round(cx2), y: Math.round(y2 + p.h) }); y2 += p.h + 6 + r() * 18;
        if (r() < .5) { const sm = pick2(r, ['grass_tuft', 'bush', 'rock', 'flower_patch'].filter(s => cfg.gnd === P.grass || mapId === 'E' || mapId === 'F' ? true : s === 'rock')); items.push({ id: sm, x: fx0 + r() * fw, y: y2 - 4 }); } } }
    /* 오른쪽은 진행 게이지 뒤라 가장 바깥은 나무 · 덤불만 */
    if (side === 'R' && !cfg.tunnel && !cfg.river) for (let y3 = 20; y3 < len; y3 += 34 + r() * 30) items.push({ id: mapId === 'J' ? 'pine_snow' : mapId === 'D' ? 'rock' : mapId === 'B' || mapId === 'G' || mapId === 'H' ? 'bollard' : 'tree_tall', x: w - 12 - r() * 6, y: y3 });
    items.sort((a, b) => a.y - b.y);
    for (const it of items) { const p = PROPS[it.id]; if (!p) continue; USED.add(it.id); const t0 = TEXTS.length; p.fn(g, it.x, it.y); for (let i = t0; i < TEXTS.length; i++) TEXTS[i].row = TEXTS[i].y;
      /* 움직이는 것 */
      if (it.id === 'lamp_vintage') anims.push({ k: 'lamp', x: it.x, y: it.y - 28, r: 16 });
      if (it.id === 'lamp_modern') anims.push({ k: 'lamp', x: it.x + 5, y: it.y - 32, r: 18 });
      if (it.id === 'traffic_light') anims.push({ k: 'signal', x: it.x, y: it.y - 31, ph: r() * 9 });
      if (it.id === 'neon_open' || it.id === 'karaoke') anims.push({ k: 'neon', x: it.x, y: it.y - (it.id === 'karaoke' ? 28 : 5), ph: r() * 5, w: it.id === 'karaoke' ? 36 : 14 });
      if (it.id === 'billboard' || it.id === 'jiryeok_hq') anims.push({ k: 'bill', x: it.x, y: it.y - (it.id === 'billboard' ? 22 : 40), w: it.id === 'billboard' ? 26 : 50, ph: r() * 6 });
      if (it.id === 'bus_stop') anims.push({ k: 'ad', x: it.x - 11, y: it.y - 20, ph: r() * 4 });
      if (PROPS[it.id].cat === 'bldg' && it.id !== 'jiryeok_hq' || PROPS[it.id].cat === 'shop' && PROPS[it.id].w >= 40) anims.push({ k: 'window', x: it.x, y: it.y, w: p.w, h: p.h, ph: r() * 20, seed: Math.floor(r() * 1e6) });
      if (it.id === 'warn_lamp') anims.push({ k: 'warn', x: it.x, y: it.y - 8, ph: r() * 2 });
      if (it.id === 'excavator' || it.id === 'dump_truck') anims.push({ k: 'beacon', x: it.x - 2, y: it.y - (it.id === 'excavator' ? 22 : 20), ph: r() * 2 });
      if (it.id === 'tree_round' || it.id === 'maple' || it.id === 'willow' || it.id === 'tree_tall') anims.push({ k: 'leaf', x: it.x, y: it.y - 18, ph: r() * 9, col: it.id === 'maple' ? '#F07A3A' : '#7AB43E' });
      if (it.id === 'flowerbed' || it.id === 'flower_patch') anims.push({ k: 'flower', x: it.x, y: it.y - 6, ph: r() * 6 });
      if (it.id === 'fountain') anims.push({ k: 'fountain', x: it.x, y: it.y - 12 });
      if (it.id === 'tunnel_lamp') anims.push({ k: 'tunnel_wall_lamp', x: it.x, y: it.y - 2 });
      if (it.id === 'puddle_side') anims.push({ k: 'ripple', x: it.x, y: it.y - 3, ph: r() * 3 });
    }
    const texts = TEXTS; TEXTS = null;
    return { cv: K.c, w, len, anims, texts };
  }
  const pick2 = (r, a) => a[Math.floor(r() * a.length)];

  /* ---------------- 도로 바탕(맵별 아스팔트 · 128 높이 반복, 이음매 없음) ---------------- */
  const ROAD = { A: P.asp, B: ['#2A2638', '#383246', '#443E54', '#524A62'], C: ['#262C38', '#323A48', '#3E4858', '#4E5A6C'], D: ['#3A3438', '#4A4248', '#585058', '#686068'], E: ['#3A2E44', '#4A3C54', '#584860', '#685670'], F: ['#3E3E46', '#4E4E56', '#5E5E66', '#6E6E76'], G: ['#2E2836', '#3C3446', '#4A4254', '#585062'], H: ['#2E2A2E', '#3E383C', '#4C4448', '#5A5256'], I: ['#45414A', '#55515A', '#625E68', '#726E78'], J: ['#4A505A', '#5A606A', '#6A7480', '#9AA6B4'] };
  const RC = new Map();
  function roadTile(mapId) {
    if (RC.has(mapId)) return RC.get(mapId); const c = ROAD[mapId] || P.asp, K = mk(192, 128); if (!K) return null; const g = K.g, r = rng(mapId.charCodeAt(0) * 99);
    R(g, 0, 0, 192, 128, c[1]); speck(g, 0, 0, 192, 128, [c[0], c[2], c[2], c[3]], 1400, r);
    for (let i = 0; i < 6; i++) { const x = r() * 180, y = r() * 120; R(g, x, y, 6 + r() * 8, 1, c[0]); }
    for (let i = 0; i < 4; i++) { const x = 30 + r() * 140, y = r() * 120; R(g, x, y, 10, 6, c[2]); R(g, x, y, 10, 1, c[3]); }
    if (mapId === 'J') { for (let i = 0; i < 60; i++) R(g, r() * 192, r() * 128, 3 + r() * 6, 1, '#C8D2DC'); for (let y = 0; y < 128; y++) { R(g, 0, y, 6 + Math.round(Math.sin(y * .2) * 2), 1, '#E8EEF4'); R(g, 186 - Math.round(Math.sin(y * .23) * 2), y, 8, 1, '#E8EEF4'); } }
    if (mapId === 'C') for (let i = 0; i < 40; i++) R(g, r() * 192, r() * 128, 1, 3 + r() * 5, 'rgba(120,150,190,.25)');
    if (mapId === 'D') for (let i = 0; i < 30; i++) R(g, r() * 192, r() * 128, 2, 2, '#7A6048');
    RC.set(mapId, K.c); return K.c;
  }

  return { W, H, VIEW, P, R, px, sh, mix, box, oval, shadow, speck, rng, hero, veh, obs, PROPS, USED, strip, roadTile, SIDE };
})();
if (typeof module !== 'undefined') module.exports = KK_ART;
