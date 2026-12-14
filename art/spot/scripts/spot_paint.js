/* 지력상사 인물 찾기(spot) — 픽셀 인물 화가. 48×72 칸에 한 칸씩 찍어 캐릭터 한 장(방향 · 걷기 프레임 · 자세 · 표정)을 만든다.
   게임과 node(에셋 PNG 내보내기)가 같은 코드를 쓴다. 레이어 순서: 뒤 소품 → 뒷머리 → 다리 · 하의 → 신발 → 상의 → 팔 → 손에 든 것
   → 목 · 얼굴 → 눈 · 입 → 안경 · 수염 → 앞머리 → 머리 장식 → 모자 → 헤드셋. 마지막에 외곽선 한 칸. */
const SPOT_PAINT = (() => {
  const W = 48, H = 72;
  const hex = c => { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; };
  const cache = {};
  const col = c => cache[c] || (cache[c] = hex(c));
  const sh = (c, k) => { const a = col(c); return k < 1 ? a.map(v => Math.round(v * k)) : a.map(v => Math.round(v + (255 - v) * (k - 1))); };
  const INK = [36, 28, 30];

  function Canvas() { this.d = new Uint8ClampedArray(W * H * 4); this.tag = new Uint8Array(W * H); }
  Canvas.prototype.set = function (x, y, rgb, a) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || !rgb) return; const i = (y * W + x) * 4;
    if (a !== undefined && a < 1) { const d = this.d; if (!d[i + 3]) return; d[i] = d[i] + (rgb[0] - d[i]) * a; d[i + 1] = d[i + 1] + (rgb[1] - d[i + 1]) * a; d[i + 2] = d[i + 2] + (rgb[2] - d[i + 2]) * a; return; }
    this.d[i] = rgb[0]; this.d[i + 1] = rgb[1]; this.d[i + 2] = rgb[2]; this.d[i + 3] = 255;
  };
  Canvas.prototype.has = function (x, y) { return x >= 0 && y >= 0 && x < W && y < H && this.d[(y * W + x) * 4 + 3] > 0; };
  Canvas.prototype.rect = function (x0, y0, w, h, rgb) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.set(x, y, rgb); };
  Canvas.prototype.ell = function (cx, cy, rx, ry, f) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1.02) f(x, y, u, v); } };
  Canvas.prototype.span = function (y, x0, x1, rgb) { for (let x = Math.round(x0); x <= Math.round(x1); x++) this.set(x, y, rgb); };
  Canvas.prototype.line = function (x0, y0, x1, y1, rgb, w) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (w > 1) this.rect(Math.round(x - (w - 1) / 2), Math.round(y), w, 1, rgb); else this.set(Math.round(x), Math.round(y), rgb); } };
  /* 세로로 비스듬한 굵은 선(다리 · 팔) — 가운데 열이 밝고 가장자리가 어둡게 */
  Canvas.prototype.limb = function (x0, y0, x1, y1, w, c) { const n = Math.max(1, Math.round(Math.abs(y1 - y0))); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = Math.round(y0 + (y1 - y0) * t); for (let k = 0; k < w; k++) this.set(Math.round(x - w / 2 + k), y, k === 0 ? sh(c, .7) : k === w - 1 && w > 3 ? sh(c, .76) : k === 1 && w > 3 ? sh(c, 1.14) : col(c)); } };

  /* ---------------- 몸 기준점 ---------------- */
  function rig(F) {
    const wf = F.walk, side = F.dir === 'L' || F.dir === 'R', T = F.t || 0, r = { bob: 0, lift: [0, 0], swing: [0, 0], stride: [0, 0], hands: null, head: 0 };
    if (wf >= 0) {
      r.bob = [0, -1, -1, 0, 0, -1, -1, 0][wf];
      if (!side) { r.lift = [[0, 1, 2, 1, 0, 0, 0, 0][wf], [0, 0, 0, 0, 0, 1, 2, 1][wf]]; r.swing = [[0, 1, 2, 1, 0, -1, -2, -1][wf], [0, -1, -2, -1, 0, 1, 2, 1][wf]]; }
      else { const s = [-4, -2, 0, 2, 4, 2, 0, -2][wf]; r.stride = [s, -s]; r.lift = [[0, 0, 1, 0, 0, 0, 0, 0][wf], [0, 0, 0, 0, 0, 0, 1, 0][wf]]; r.swing = [-s, s]; }
    } else if (F.pose === 'idle' || F.pose === 'wait' || F.pose === 'look') r.bob = [0, 0, 1, 0][T % 4] ? 0 : 0, r.breath = [0, 0, 1, 1][T % 4];
    else if (F.pose === 'found' || F.pose === 'happy') r.bob = F.pose === 'found' ? -[0, 0, 1, 3, 5, 6, 5, 3, 1, 0, 0, 0][T % 12] : -[0, 1, 2, 1][T % 4];
    else if (F.pose === 'wrong') r.head = [0, -1, 1, -1, 1, 0, 0, 0][T % 8];
    return r;
  }

  /* ---------------- 머리카락 ---------------- */
  const HAIR = {
    /* 각 함수는 (cv, L, F, part) — part: 'back'(몸 뒤) · 'front'(얼굴 위) */
  };
  function hairShade(cv, c, x, y, top) { const k = y < top + 3 ? 1.28 : y < top + 5 ? 1.06 : 1; return sh(c, k); }
  function skull(cv, L, F, cx, cy, c, bangY, style) {
    /* 정수리: 원 위쪽 + 앞머리 선(bangY) 위 */
    const side = F.dir === 'L', back = F.dir === 'B';
    cv.ell(cx, cy, 13.4, 13, (x, y, u, v) => {
      if (back || y < bangY || (side && x > cx - 2) || Math.abs(u) > .86 && y < cy + 4) {
        let k = 1; if (v < -.55 && Math.abs(u) < .55) k = 1.32; else if (v < -.35 && Math.abs(u) < .7) k = 1.12; if (Math.abs(u) > .8 || v > .6) k = .78;
        if (style === 'wavy' && ((x + y) % 5 === 0) && v > -.6) k = .82;
        if (!back && !side && y >= bangY - 1 && y < bangY + 1 && Math.abs(u) < .8) k = .7;
        cv.set(x, y, sh(c, k));
      }
    });
  }
  function bangs(cv, cx, top, len, c, F, pattern) {
    /* 앞머리 줄기: 3칸 간격으로 끝이 뾰족한 다발 */
    if (F.dir === 'B') return; const side = F.dir === 'L';
    const x0 = side ? cx - 11 : cx - 11, x1 = side ? cx - 2 : cx + 11;
    for (let x = x0; x <= x1; x++) {
      const k = ((x - x0) % 4), dl = pattern === 'swept' ? Math.round((x - x0) / 3) - 1 : pattern === 'center' ? (Math.abs(x - cx) < 2 ? -3 : 0) : [0, 1, 2, 1][k];
      const bottom = top + len + dl - (Math.abs(x - cx) > 9 ? 1 : 0);
      for (let y = top; y <= bottom; y++) cv.set(x, y, y === bottom ? sh(c, .72) : k === 0 && y > top + 2 ? sh(c, .82) : sh(c, y < top + 2 ? 1.18 : 1));
    }
  }
  function strands(cv, xa, xb, y0, y1, c, wave) {
    for (let y = y0; y <= y1; y++) { const w = wave ? Math.round(Math.sin(y / 2.2) * 1) : 0; for (let x = xa + w; x <= xb + w; x++) cv.set(x, y, x === xa + w || x === xb + w ? sh(c, .74) : (x - xa) % 3 === 1 ? sh(c, 1.1) : col(c)); }
  }
  function hair(cv, L, F, R, part) {
    const H_ = L.hair, c = H_.c, cx = 24, cy = 18 + R.bob + R.head * 0, side = F.dir === 'L', back = F.dir === 'B', st = H_.style;
    const c2 = H_.c2, oy = R.bob;
    if (st === 'bald') { if (part === 'front') cv.ell(cx, cy - 2, 12, 9, (x, y, u, v) => { if (v < -.6 && Math.abs(u) < .4) cv.set(x, y, sh(L.skin, 1.18)); }); return; }
    if (part === 'back') {
      const long = st === 'long' || st === 'long_wavy' || st === 'long_bun' || st === 'long_streak' || st === 'long_tips';
      if (long) {
        const yEnd = 48 + oy, wav = st === 'long_wavy';
        if (back) { for (let y = cy; y <= yEnd; y++) { const hw = y < cy + 8 ? 13 : 12 - Math.max(0, (y - 40) / 3); for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) { const tip = c2 && H_.tips && y > yEnd - 6; cv.set(x, y, tip ? sh(c2, (x % 3) ? 1 : .8) : (x - cx) % 4 === 0 ? sh(c, .8) : Math.abs(x - cx) > hw - 1.5 ? sh(c, .75) : col(c)); } } }
        else if (side) { for (let y = cy; y <= yEnd - 2; y++) { const hw = 9 - Math.max(0, (y - 40) / 3); for (let x = Math.round(cx + 2); x <= Math.round(cx + 2 + hw); x++) { const tip = c2 && H_.tips && y > yEnd - 8; cv.set(x, y, tip ? sh(c2, 1) : (x % 4 === 0) ? sh(c, .82) : col(c)); } } }
        else { for (let y = cy + 2; y <= yEnd; y++) { const hw = 14 - Math.max(0, (y - 42) / 2.5); for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) cv.set(x, y, sh(c, .62)); } }
      }
      if (st === 'twin') {
        for (const s of side ? [1] : [-1, 1]) { const bx = side ? cx + 9 : cx + s * 14; for (let y = cy - 4; y <= 50 + oy; y++) { const w2 = 4 + Math.round(Math.sin((y - cy) / 3) * 1.5) + (y > 44 ? -1 : 0); for (let x = bx - w2; x <= bx + w2; x++) cv.set(x, y, (y + x) % 4 === 0 ? sh(c, .8) : Math.abs(x - bx) >= w2 ? sh(c, .72) : (x - bx) === -1 ? sh(c, 1.15) : col(c)); } }
      }
      if (st === 'ponytail' && !(!back && !side)) { const bx = side ? cx + 11 : cx; for (let y = cy - 2; y <= 40 + oy; y++) { const w2 = y < cy + 4 ? 3 : 2; for (let x = bx - w2; x <= bx + w2; x++) cv.set(x, y, Math.abs(x - bx) === w2 ? sh(c, .74) : col(c)); } }
      if (st === 'long_bun' && (back || side)) cv.ell(side ? cx + 10 : cx + 8, cy - 9, 5, 5, (x, y, u, v) => cv.set(x, y, sh(c, v < -.3 ? 1.2 : u > .5 ? .8 : 1)));
      return;
    }
    /* 앞(얼굴 위) */
    const bangTop = cy - 11, sw = st === 'wavy_m' ? 'wavy' : '';
    if (st === 'buzz') { cv.ell(cx, cy, 13.2, 13, (x, y, u, v) => { if (back || v < -.35 || (side && u > -.1) || (Math.abs(u) > .88 && v < .2)) cv.set(x, y, sh(c, (x + y) % 2 ? .95 : 1.05)); }); return; }
    skull(cv, L, F, cx, cy, c, cy - 5, sw);
    if (back) { if (st === 'long_bun') cv.ell(cx + 8, cy - 9, 5, 5, (x, y, u, v) => cv.set(x, y, sh(c, v < -.3 ? 1.2 : 1))); return; }
    if (st === 'wavy_m') {
      bangs(cv, cx, bangTop, 6, c, F, 'swept');
      for (const s of side ? [-1] : [-1, 1]) for (let y = cy - 6; y <= cy + 3; y++) { const x = s < 0 ? cx - 13 + ((y % 3) ? 0 : 1) : cx + 12 - ((y % 3) ? 0 : 1); cv.set(x, y, sh(c, .85)); cv.set(x - s, y, col(c)); }
      for (let k = 0; k < 4; k++) { cv.set(cx - 9 + k * 5, bangTop - 1, sh(c, 1.3)); cv.set(cx - 8 + k * 5, bangTop - 2, sh(c, 1.2)); }
      if (side) for (let y = cy - 6; y < cy + 4; y++) for (let x = cx + 1; x <= cx + 12; x++) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < 150) cv.set(x, y, (x + y) % 5 ? col(c) : sh(c, .8));
      return;
    }
    if (st === 'short_m' || st === 'side_m' || st === 'curly') {
      bangs(cv, cx, bangTop, st === 'side_m' ? 5 : 4, c, F, st === 'side_m' ? 'swept' : '');
      for (const s of side ? [-1] : [-1, 1]) strands(cv, s < 0 ? cx - 13 : cx + 11, s < 0 ? cx - 11 : cx + 13, cy - 6, cy + 2, c);
      if (st === 'curly') cv.ell(cx, cy - 4, 14, 10, (x, y, u, v) => { if (v < -.2 && (x + 2 * y) % 4 === 0) cv.set(x, y, sh(c, 1.25)); else if (v < -.2 && (x + 2 * y) % 4 === 2) cv.set(x, y, sh(c, .8)); });
      if (side) for (let y = cy - 7; y < cy + 3; y++) for (let x = cx; x <= cx + 13; x++) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < 160) cv.set(x, y, (x % 4) ? col(c) : sh(c, .82));
      return;
    }
    /* 단발 · 긴머리 · 트윈 · 묶음: 앞머리 + 양옆 머리 */
    bangs(cv, cx, bangTop, st === 'twin' || st === 'long_wavy' ? 7 : 6, c, F, st === 'long_streak' ? 'swept' : '');
    const sideEnd = st === 'bob' ? cy + 12 : st === 'ponytail' || st === 'bun' ? cy + 5 : cy + 22;
    const wav = st === 'twin' || st === 'long_wavy';
    if (!side) {
      strands(cv, cx - 14, cx - 10, cy - 6, Math.min(sideEnd, 40) + oy * 0, c, wav); strands(cv, cx + 10, cx + 14, cy - 6, Math.min(sideEnd, 40), c, wav);
      if (st === 'bob') for (const s of [-1, 1]) { cv.set(s < 0 ? cx - 14 : cx + 14, sideEnd + 1, sh(c, .7)); cv.set(s < 0 ? cx - 13 : cx + 13, sideEnd + 1, sh(c, .85)); }
      if (H_.streak) for (let y = bangTop; y <= Math.min(sideEnd, 40); y++) { cv.set(cx - 12, y, col(H_.streak)); cv.set(cx - 11, y, sh(H_.streak, y < bangTop + 7 ? 1.1 : .9)); if (y < bangTop + 7) cv.set(cx - 7, y, col(H_.streak)); }
      if (H_.tips && c2) for (let y = sideEnd - 5; y <= Math.min(sideEnd, 40); y++) for (const x of [cx - 13, cx - 12, cx - 11, cx + 11, cx + 12, cx + 13]) cv.set(x, y, sh(c2, (x + y) % 3 ? 1 : .8));
    } else {
      for (let y = cy - 7; y < cy + 4; y++) for (let x = cx; x <= cx + 13; x++) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < 165) cv.set(x, y, (x % 4) ? col(c) : sh(c, .82));
      strands(cv, cx + 3, cx + 12, cy, Math.min(sideEnd, 34), c, wav);
      if (H_.streak) for (let y = bangTop; y <= cy + 8; y++) cv.set(cx - 9 + Math.floor((y - bangTop) / 4), y, col(H_.streak));
    }
    if (st === 'bun') cv.ell(cx, cy - 13, 5, 4, (x, y, u, v) => cv.set(x, y, sh(c, v < -.3 ? 1.22 : 1)));
    if (st === 'long_bun') cv.ell(side ? cx + 10 : cx + 10, cy - 10, 5, 5, (x, y, u, v) => cv.set(x, y, sh(c, v < -.3 ? 1.2 : u > .4 ? .82 : 1)));
  }

  /* ---------------- 얼굴 ---------------- */
  function head(cv, L, F, R) {
    const cx = 24, cy = 18 + R.bob, s = L.skin, side = F.dir === 'L', back = F.dir === 'B', hx_ = cx + (R.head || 0);
    cv.rect(hx_ - 3, cy + 12, 7, 4, sh(s, .82));
    cv.ell(hx_ + (side ? -1 : 0), cy + 1, side ? 12 : 12.5, 12.6, (x, y, u, v) => cv.set(x, y, v > .7 ? sh(s, .92) : u > .75 && !side ? sh(s, .93) : col(s)));
    if (!back) {
      if (!side) for (const e of [-1, 1]) cv.rect(hx_ + e * 12 + (e < 0 ? -1 : 0), cy + 1, 2, 4, sh(s, .9));
      else cv.rect(hx_ + 4, cy + 1, 3, 4, sh(s, .88));
    }
  }
  function eyes(cv, L, F, R, expr) {
    if (F.dir === 'B') return;
    const cx = 24 + (R.head || 0), y0 = 19 + R.bob, side = F.dir === 'L', E = L.eyes || {}, ec = E.c || '#5a3a2a', ec2 = E.c2 || null, f = L.sex === 'f';
    const xs = side ? [cx - 9] : [cx - 7, cx + 4];
    const closedSmile = expr === 'smile' || E.style === 'happy' && expr !== 'surprised' && expr !== 'open';
    for (const ex of xs) {
      if (F.blink || expr === 'blink') { cv.span(y0 + 3, ex - (f ? 1 : 0), ex + 3, INK); continue; }
      if (closedSmile) { cv.set(ex, y0 + 3, INK); cv.set(ex + 1, y0 + 2, INK); cv.set(ex + 2, y0 + 2, INK); cv.set(ex + 3, y0 + 3, INK); if (f) cv.set(ex - 1, y0 + 3, INK); continue; }
      const big = expr === 'surprised';
      cv.span(y0, ex - (f ? 1 : 0), ex + 3 + (f && !side ? 0 : 0), INK); if (f) cv.set(ex + (ex < cx ? -1 : 4), y0 - 1, INK);
      for (let r = 1; r <= (big ? 5 : 4); r++) {
        const yy = y0 + r - (big ? 1 : 0);
        for (let k = 0; k < 4; k++) {
          let p;
          if (k === 0 || k === 3) p = r === 1 ? sh(ec, .45) : [244, 240, 236];
          else { const top = r <= 2; p = ec2 && r >= 3 ? col(ec2) : sh(ec, top ? .55 : r === 3 ? .95 : 1.25); }
          if (big && (k === 0 || k === 3)) p = [250, 248, 244];
          cv.set(ex + k, yy, p);
        }
      }
      cv.set(ex + 1, y0 + 2 - (big ? 1 : 0), [255, 255, 255]); if (!big) cv.set(ex + 2, y0 + 4, sh(ec, 1.5));
    }
    /* 눈썹 */
    const bc = sh(L.hair.style === 'bald' ? '#5a4a40' : L.hair.c, .6);
    if (!(L.hair.style !== 'bald' && L.hair.style !== 'buzz' && L.sex === 'f')) for (const ex of xs) cv.span(y0 - 3 - (expr === 'surprised' ? 1 : 0), ex, ex + 3, bc);
  }
  function mouth(cv, L, F, R, expr) {
    if (F.dir === 'B') return;
    const side = F.dir === 'L', mx = (side ? 15 : 23) + (R.head || 0), my = 27 + R.bob, red = [180, 70, 70], dark = [110, 40, 46];
    cv.set(side ? 14 : 24, 24 + R.bob, sh(L.skin, .84));
    if (expr === 'open' || expr === 'talk' || (L.eyes && L.eyes.style === 'happy' && expr === 'normal')) { cv.span(my, mx, mx + 2, dark); cv.span(my + 1, mx, mx + 2, red); cv.set(mx + 1, my + 1, [240, 130, 140]); }
    else if (expr === 'surprised') { cv.set(mx + 1, my - 1, dark); cv.span(my, mx, mx + 2, dark); cv.span(my + 1, mx, mx + 2, dark); cv.set(mx + 1, my + 2, dark); cv.set(mx + 1, my, red); cv.set(mx + 1, my + 1, red); }
    else if (expr === 'smile' || expr === 'happy') { cv.set(mx - 1, my, dark); cv.span(my + 1, mx, mx + 2, dark); cv.set(mx + 3, my, dark); }
    else if (expr === 'sad') { cv.span(my + 1, mx, mx + 2, dark); cv.set(mx - 1, my + 2, dark); cv.set(mx + 3, my + 2, dark); }
    else cv.span(my, mx, mx + 1, dark);
    if (L.sex === 'f' && !side) { cv.set(14, 25 + R.bob, [244, 160, 160]); cv.set(15, 25 + R.bob, [240, 170, 165]); cv.set(33, 25 + R.bob, [240, 170, 165]); cv.set(34, 25 + R.bob, [244, 160, 160]); }
  }
  function faceAcc(cv, L, F, R) {
    if (F.dir === 'B') { if (L.face && L.face.glasses && L.face.glasses !== 'goggles') { cv.span(20 + R.bob, 11, 12, INK); cv.span(20 + R.bob, 36, 37, INK); } return; }
    const side = F.dir === 'L', y0 = 18 + R.bob, cx = 24 + (R.head || 0), G = L.face || {};
    if (G.glasses === 'round' || G.glasses === 'square') {
      const gc = col(G.gc || '#1d1d22'), xs = side ? [cx - 10] : [cx - 8, cx + 3];
      for (const ex of xs) for (let r = 0; r < 7; r++) for (let k = 0; k < 6; k++) { const edge = r === 0 || r === 6 || k === 0 || k === 5; const corner = G.glasses === 'round' && (r === 0 || r === 6) && (k === 0 || k === 5); if (edge && !corner) cv.set(ex + k, y0 + r, gc); }
      if (!side) { cv.span(y0 + 2, cx - 2, cx + 2, gc); cv.span(y0 + 2, cx - 13, cx - 9, gc); cv.span(y0 + 2, cx + 9, cx + 13, gc); }
      else cv.span(y0 + 2, cx - 4, cx + 4, gc);
    } else if (G.glasses === 'sun') {
      const xs = side ? [cx - 11] : [cx - 9, cx + 2];
      for (const ex of xs) for (let r = 0; r < 5; r++) for (let k = 0; k < 7 - (r === 4 ? 2 : 0); k++) cv.set(ex + k + (r === 4 ? 1 : 0), y0 + 1 + r, r === 1 && k === 1 ? [120, 130, 150] : [30, 30, 38]);
      if (!side) cv.span(y0 + 2, cx - 2, cx + 1, [30, 30, 38]); else cv.span(y0 + 2, cx - 4, cx + 5, [30, 30, 38]);
    }
    if (G.goggles && F.gog) {
      for (const ex of (side ? [cx - 10] : [cx - 9, cx + 2])) { for (let r = 0; r < 5; r++) for (let k = 0; k < 7; k++) cv.set(ex + k, y0 - 7 + r, (r === 0 || r === 4 || k === 0 || k === 6) ? [60, 66, 74] : r === 1 && k < 3 ? [220, 240, 250] : [130, 190, 220]); }
      cv.span(y0 - 5, 10, 38, [60, 66, 74]);
    }
    if (G.beard) { const bc = col(G.beard); for (let y = y0 + 8; y <= y0 + 17; y++) { const hw = y < y0 + 11 ? 12 : 12 - (y - y0 - 11) * 1.4; for (let x = Math.round((side ? cx - 6 : cx) - hw); x <= Math.round((side ? cx - 6 : cx) + hw); x++) if (!(y < y0 + 11 && Math.abs(x - cx) < 3 && !side)) cv.set(x, y, (x + y) % 3 ? bc : sh(G.beard, .86)); } cv.span(y0 + 10, cx - 3, cx + 2, sh(G.beard, .8)); }
    if (G.patch) { const ex = side ? cx - 10 : cx + 3; cv.rect(ex, y0 + 1, 5, 6, INK); cv.line(cx - 13, y0 - 3, cx + 12, y0 + 2, INK); }
    if (G.mask) cv.rect(cx - 8 - (side ? 3 : 0), y0 + 8, side ? 11 : 17, 5, col(G.mask));
  }

  /* ---------------- 옷 ---------------- */
  const TORSO = y => y < 35 ? 6 : y < 36 ? 8 : y < 46 ? 9 : 8;
  function legs(cv, L, F, R) {
    const B = L.bottom || { k: 'pants', c: '#2b2b33' }, side = F.dir === 'L', legc = B.legs || L.skin, shoe = L.shoes || '#2b2b33', oy = R.bob;
    const covered = B.k === 'pants' || B.k === 'onesie', yHip = 51 + oy, longsk = B.k === 'long';
    if (!side) {
      for (const [i, x0] of [[0, 18], [1, 26]]) {
        const lift = R.lift[i], y1 = 66 - lift; const lc = covered ? B.c : legc;
        for (let y = yHip + 3; y <= y1; y++) for (let k = 0; k < 5; k++) cv.set(x0 + k, y, k === 0 ? sh(lc, .78) : k === 1 ? sh(lc, 1.08) : col(lc));
        if (B.stripe && covered) for (let y = yHip + 3; y <= y1; y++) cv.set(x0 + (i ? 4 : 0), y, col(B.stripe));
        const boot = L.boots; if (boot) for (let y = y1 - 5; y <= y1; y++) cv.span(y, x0, x0 + 4, sh(shoe, 1.05));
        for (let y = y1 + 1; y <= y1 + 4; y++) cv.span(y, x0 - (i ? 0 : 1), x0 + 4 + (i ? 1 : 0), y === y1 + 1 ? sh(shoe, 1.25) : y === y1 + 4 ? sh(shoe, .7) : col(shoe));
      }
    } else {
      for (const i of [1, 0]) {
        const dx = R.stride[i], lift = R.lift[i], fx = 24 + dx, y1 = 66 - lift, lc = covered ? B.c : legc, c2 = i ? sh(lc, .8) : col(lc);
        cv.limb(24, yHip + 3, fx, y1, 5, i ? '#' + sh(lc, .82).map(v => v.toString(16).padStart(2, '0')).join('') : lc);
        for (let y = y1 + 1; y <= y1 + 4; y++) cv.span(y, fx - 4, fx + 2, y === y1 + 4 ? sh(shoe, .7) : i ? sh(shoe, .85) : col(shoe));
      }
    }
    /* 하의 위쪽(엉덩이 · 치마) */
    const c = B.c, hw = y => B.k === 'skirt' ? 8 + Math.round((y - yHip) * .4) : B.k === 'long' ? 8 + Math.round((y - yHip) * .25) : B.k === 'shorts' ? 9 : 8.5;
    const yEnd = B.k === 'skirt' ? yHip + 8 : longsk ? 65 + oy : B.k === 'shorts' ? yHip + 7 : yHip + 4;
    if (covered && B.k !== 'onesie' || B.k === 'skirt' || longsk || B.k === 'shorts') for (let y = yHip; y <= yEnd; y++) { const w_ = side ? Math.min(hw(y), 7) : hw(y), cx = side ? 25 : 24; for (let x = Math.round(cx - w_); x <= Math.round(cx + w_); x++) { const pleat = (B.k === 'skirt' || longsk) && (x - cx) % 3 === 0; cv.set(x, y, y === yEnd ? sh(c, .72) : pleat ? sh(c, .82) : x === Math.round(cx - w_) ? sh(c, .8) : col(c)); } if (B.trim && y >= yEnd - 1) for (let x = Math.round(cx - w_); x <= Math.round(cx + w_); x++) cv.set(x, y, col(B.trim)); }
    if (B.k === 'pants' && !side) cv.set(24, yHip + 2, sh(c, .7));
  }
  function torso(cv, L, F, R) {
    const T = L.top, side = F.dir === 'L', back = F.dir === 'B', oy = R.bob, c = T.c, y0 = 33 + oy, y1 = 52 + oy, cx = side ? 25 : 24;
    const long = T.long || 0, yHem = long === 2 ? 64 + oy : long === 1 ? 59 + oy : y1;
    for (let y = y0; y <= yHem; y++) {
      let hw = TORSO(y - oy); if (y > y1) hw = 8 + Math.round((y - y1) * (T.flare ? .55 : .2)); if (side) hw = Math.min(hw, 7);
      if (T.puffy) hw += 1;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        let p = col(c);
        if (x <= cx - hw + 1) p = sh(c, .8); else if (x >= cx + hw - 1) p = sh(c, .88); else if (y < y0 + 3) p = sh(c, 1.1);
        if (T.puffy && (y - y0) % 4 === 3) p = sh(c, .8);
        if (T.pattern === 'check' && ((x >> 1) + (y >> 1)) % 3 === 0) p = sh(T.c2 || '#ffffff', 1);
        if (T.pattern === 'stripes' && (y - y0) % 4 < 2) p = col(T.c2 || '#ffffff');
        if (T.pattern === 'stars' && (x * 7 + y * 13) % 23 === 0) p = col(T.c2 || '#f2d27a');
        if (T.pattern === 'sequin' && (x + y) % 3 === 0) p = sh(c, 1.35);
        if (T.pattern === 'dots' && x % 3 === 0 && y % 3 === 0) p = col(T.c2 || '#ffffff');
        if (y === yHem) p = sh(c, .7);
        cv.set(x, y, p);
      }
    }
    if (T.belly && !back && !side) cv.ell(24, 45 + oy, 5, 6, (x, y) => cv.set(x, y, col(T.belly)));
    /* 앞 디자인 */
    if (!back && !side) {
      const inner = T.inner, open = T.open;
      if (open && inner) { for (let y = y0; y <= y0 + 10; y++) { const w_ = Math.max(0, 3 - Math.floor((y - y0) / 3.5)); cv.span(y, 24 - w_, 24 + w_, col(inner)); } }
      if (T.tie) for (let y = y0 + 2; y <= y0 + 12; y++) cv.span(y, 24 - (y > y0 + 9 ? 1 : 0), 24 + (y > y0 + 9 ? 1 : 0) - (y < y0 + 4 ? 1 : 0), y === y0 + 2 ? sh(T.tie, 1.2) : col(T.tie));
      if (T.bow) { cv.rect(20, y0 + 2, 3, 3, col(T.bow)); cv.rect(26, y0 + 2, 3, 3, col(T.bow)); cv.rect(23, y0 + 2, 3, 3, sh(T.bow, .75)); cv.set(22, y0 + 5, col(T.bow)); cv.set(26, y0 + 5, col(T.bow)); }
      if (T.lapel) { for (let y = y0; y <= y0 + 10; y++) { const w_ = Math.max(0, 3 - Math.floor((y - y0) / 3.5)); cv.set(24 - w_ - 1, y, sh(c, .65)); cv.set(24 + w_ + 1, y, sh(c, .65)); } cv.line(18, y0 + 1, 21, y0 + 6, sh(c, 1.18)); cv.line(30, y0 + 1, 27, y0 + 6, sh(c, 1.18)); }
      if (T.buttons) for (let k = 0; k < T.buttons; k++) { const yy = y0 + 12 + k * 3; if (yy < yHem - 1) { if (T.double) { cv.set(21, yy, sh(T.btn || c, T.btn ? 1 : .6)); cv.set(27, yy, sh(T.btn || c, T.btn ? 1 : .6)); } else cv.set(24, yy, sh(T.btn || c, T.btn ? 1 : .6)); } }
      if (T.zip) for (let y = y0 + 1; y <= yHem - 1; y++) cv.set(24, y, sh(T.zip === true ? c : T.zip, T.zip === true ? .62 : 1));
      if (T.belt) { cv.span(y1 - 3, 24 - 9, 24 + 9, col(T.belt)); if (T.buckle) cv.rect(22, y1 - 4, 4, 3, col(T.buckle)); }
      if (T.trim) { for (let y = y0; y <= yHem; y++) { cv.set(23, y, col(T.trim)); cv.set(24, y, col(T.trim)); cv.set(25, y, sh(T.trim, .9)); } cv.span(yHem, 24 - 9 - (long ? 4 : 0), 24 + 9 + (long ? 4 : 0), col(T.trim)); cv.span(yHem - 1, 24 - 9 - (long ? 3 : 0), 24 + 9 + (long ? 3 : 0), col(T.trim)); }
      if (T.collar === 'hanbok') { cv.line(18, y0, 24, y0 + 7, [248, 246, 240], 2); cv.line(30, y0, 25, y0 + 5, [248, 246, 240], 2); if (T.tieRibbon) { cv.rect(25, y0 + 6, 3, 2, col(T.tieRibbon)); cv.line(26, y0 + 8, 28, y0 + 17, col(T.tieRibbon), 2); cv.line(25, y0 + 8, 24, y0 + 16, sh(T.tieRibbon, .85), 1); } }
      if (T.collar === 'fur' || T.collar === 'ermine') { for (let y = y0; y <= y0 + 3; y++) cv.span(y, 24 - TORSO(y - oy) - 1, 24 + TORSO(y - oy) + 1, (y + 0) % 2 ? [246, 244, 240] : [232, 230, 226]); if (T.collar === 'ermine') for (const x of [18, 23, 28]) cv.set(x, y0 + 2, INK); }
      if (T.collar === 'frill') { for (let y = y0; y <= y0 + 6; y++) cv.span(y, 22, 26, (y % 2) ? [250, 248, 244] : [228, 226, 222]); }
      if (T.collar === 'shirt') { cv.set(21, y0, [248, 246, 240]); cv.set(22, y0 + 1, [248, 246, 240]); cv.set(27, y0, [248, 246, 240]); cv.set(26, y0 + 1, [248, 246, 240]); }
      if (T.collar === 'polo') { cv.span(y0, 20, 28, [248, 246, 240]); cv.span(y0 + 1, 21, 22, [248, 246, 240]); cv.span(y0 + 1, 26, 27, [248, 246, 240]); }
      if (T.collar === 'hood') { cv.ell(24, y0 + 1, 8, 3, (x, y, u, v) => { if (v < .3) cv.set(x, y, sh(c, .85)); }); cv.line(22, y0 + 2, 22, y0 + 7, [240, 240, 240]); cv.line(26, y0 + 2, 26, y0 + 7, [240, 240, 240]); }
      if (T.scarf) { cv.span(y0, 16, 32, col(T.scarf)); cv.span(y0 + 1, 16, 32, sh(T.scarf, .85)); cv.rect(27, y0 + 2, 3, 8, col(T.scarf)); cv.span(y0 + 9, 27, 29, sh(T.scarf, .7)); }
      if (T.bandana) { cv.span(y0, 19, 29, col(T.bandana)); for (let k = 0; k < 4; k++) cv.span(y0 + 1 + k, 22 + Math.floor(k / 2), 26 - Math.floor(k / 2), col(T.bandana)); }
      if (T.apron) { for (let y = y0 + 5; y <= Math.max(y1 + 6, yHem); y++) cv.span(y, 18, 30, y === y0 + 5 ? sh(T.apron, 1.15) : (y === Math.max(y1 + 6, yHem)) ? sh(T.apron, .75) : col(T.apron)); cv.line(19, y0, 20, y0 + 5, col(T.apron)); cv.line(29, y0, 28, y0 + 5, col(T.apron)); cv.rect(21, y0 + 11, 7, 4, sh(T.apron, .85)); }
      if (T.pocket) cv.rect(27, y0 + 4, 3, 2, sh(c, .8));
      if (T.badge) { cv.rect(19, y0 + 4, 3, 3, col(T.badge)); cv.set(20, y0 + 5, [255, 255, 255]); }
      if (T.lanyard) { cv.line(21, y0, 23, y0 + 8, [60, 100, 190]); cv.line(27, y0, 25, y0 + 8, [60, 100, 190]); cv.rect(22, y0 + 9, 5, 5, [248, 248, 244]); cv.span(y0 + 9, 22, 26, [60, 100, 190]); cv.rect(23, y0 + 11, 3, 1, [150, 160, 176]); }
      if (T.chain) { for (let k = 0; k < 9; k++) cv.set(20 + k, y0 + 3 + Math.round(Math.sin(k / 8 * Math.PI) * 4), [232, 196, 80]); cv.rect(23, y0 + 7, 3, 3, [240, 210, 100]); }
      if (T.number) { cv.rect(22, y0 + 6, 2, 5, col(T.number)); cv.rect(25, y0 + 6, 2, 5, col(T.number)); cv.set(24, y0 + 8, col(T.number)); }
      if (T.letter) { cv.rect(21, y0 + 5, 6, 6, col(T.letter)); cv.rect(23, y0 + 7, 2, 2, col(c)); }
      if (T.studs) for (let y = y0 + 2; y < y1; y += 3) { cv.set(17, y, [210, 214, 220]); cv.set(31, y, [210, 214, 220]); }
      if (T.straps) { cv.rect(19, y0, 2, 9, col(T.straps)); cv.rect(28, y0, 2, 9, col(T.straps)); cv.rect(18, y0 + 9, 13, y1 - y0 - 8, col(T.straps)); cv.rect(23, y0 + 12, 3, 2, sh(T.straps, .8)); cv.set(19, y0 + 9, [230, 200, 90]); cv.set(29, y0 + 9, [230, 200, 90]); }
      if (T.vest) { for (let y = y0; y <= y1; y++) { const w_ = TORSO(y - oy); cv.span(y, 24 - w_, 24 - 2, col(T.vest)); cv.span(y, 24 + 2, 24 + w_, col(T.vest)); } }
      if (T.redcross) { cv.rect(23, y0 + 4, 3, 7, [214, 60, 70]); cv.rect(21, y0 + 6, 7, 3, [214, 60, 70]); }
    } else if (back) {
      if (T.collar === 'hood' || T.hoodBack) cv.ell(24, y0 + 3, 7, 4, (x, y, u, v) => cv.set(x, y, v > -.2 ? sh(c, .82) : sh(c, .92)));
      if (T.collar === 'fur' || T.collar === 'ermine') for (let y = y0; y <= y0 + 3; y++) cv.span(y, 24 - TORSO(y - oy) - 1, 24 + TORSO(y - oy) + 1, [240, 238, 234]);
      if (T.vest) for (let y = y0; y <= y1; y++) cv.span(y, 24 - TORSO(y - oy), 24 + TORSO(y - oy), col(T.vest));
      if (T.apron) { cv.span(y1 - 3, 17, 31, col(T.apron)); cv.rect(22, y1 - 4, 5, 3, col(T.apron)); }
      if (!T.apron) cv.line(24, y0 + 4, 24, yHem - 1, sh(c, .8));
      if (T.belt) cv.span(y1 - 3, 15, 33, col(T.belt));
      if (T.number) { cv.rect(22, y0 + 6, 2, 6, col(T.number)); cv.rect(25, y0 + 6, 2, 6, col(T.number)); }
    } else {
      if (T.apron) for (let y = y0 + 5; y <= Math.max(y1 + 6, yHem); y++) cv.span(y, 18, 21, col(T.apron));
      if (T.open || T.lapel) cv.line(18, y0 + 1, 18, y0 + 10, sh(c, .65));
      if (T.tie) cv.rect(18, y0 + 2, 1, 8, col(T.tie));
      if (T.belt) cv.span(y1 - 3, 18, 32, col(T.belt));
      if (T.scarf) cv.span(y0, 18, 31, col(T.scarf));
    }
  }
  function arm(cv, L, F, R, which, front) {
    /* which 0 = 화면 왼쪽 팔, 1 = 오른쪽. 앞모습: 몸 양옆, 옆모습: 앞팔(1) · 뒷팔(0) */
    const T = L.top, side = F.dir === 'L', oy = R.bob, sc = T.sleeve === 'none' ? L.skin : (T.sleeveC || T.c), sl = T.sleeve || 'normal';
    const hp = R.hands && R.hands[which];
    let x0, y0 = 35 + oy, hx, hy;
    if (!side) { x0 = which ? 34 : 11; hx = x0 + (which ? 0 : 0); hy = 49 + oy + (R.swing[which] || 0) * .5; if (hp) { hx = hp[0]; hy = hp[1] + oy; } }
    else { x0 = 23; hx = 23 + (R.swing[which] || 0) * .7; hy = 49 + oy; if (hp) { hx = hp[0]; hy = hp[1] + oy; } }
    const w = sl === 'wide' ? 6 : T.puffy ? 5 : 4, ax = side ? x0 : which ? x0 : x0;
    const c = which === 0 && side ? '#' + sh(sc, .8).map(v => v.toString(16).padStart(2, '0')).join('') : sc;
    if (sl === 'short' || sl === 'none') { cv.limb(ax + 2, y0, ax + 2 + (hx - ax) * .3, y0 + 5, w, c); cv.limb(ax + 2 + (hx - ax) * .3, y0 + 5, hx + 2, hy, 3, L.skin); }
    else { cv.limb(ax + 2, y0, hx + 2, hy - 1, w, c); if (T.cuff) cv.span(Math.round(hy - 1), Math.round(hx), Math.round(hx + 3), col(T.cuff)); if (sl === 'stripe' && T.c2) for (let y = y0 + 3; y < hy - 2; y += 4) cv.span(y, Math.round(ax + (hx - ax) * (y - y0) / (hy - y0)), Math.round(ax + (hx - ax) * (y - y0) / (hy - y0)) + 3, col(T.c2)); }
    const gl = L.gloves;
    cv.ell(hx + 2, hy + 1, 2.2, 2.2, (x, y, u, v) => cv.set(x, y, gl ? sh(gl, v < 0 ? 1.1 : .9) : sh(L.skin, v < 0 ? 1.04 : .92)));
    return [hx + 2, hy + 1];
  }

  /* ---------------- 손에 든 것 ---------------- */
  const HELD = {
    notebook: (cv, x, y, c) => { cv.rect(x - 4, y - 5, 7, 9, sh(c, .7)); cv.rect(x - 3, y - 5, 6, 8, col(c)); cv.rect(x - 2, y - 3, 4, 1, sh(c, 1.4)); },
    book: (cv, x, y, c) => { cv.rect(x - 4, y - 5, 7, 9, col(c)); cv.rect(x + 2, y - 5, 1, 9, [240, 236, 224]); cv.rect(x - 3, y - 3, 4, 1, sh(c, 1.35)); },
    books: (cv, x, y, c) => { cv.rect(x - 5, y - 7, 9, 3, [200, 70, 60]); cv.rect(x - 4, y - 4, 8, 3, [70, 110, 190]); cv.rect(x - 5, y - 1, 9, 3, col(c)); },
    mug: (cv, x, y, c) => { cv.rect(x - 3, y - 4, 5, 6, col(c)); cv.rect(x - 3, y - 4, 5, 1, sh(c, 1.15)); cv.rect(x + 2, y - 3, 2, 1, col(c)); cv.rect(x + 3, y - 3, 1, 3, col(c)); cv.rect(x - 2, y - 2, 3, 2, sh(c, .85)); },
    cup: (cv, x, y, c) => { cv.rect(x - 2, y - 5, 5, 6, col(c)); cv.rect(x - 2, y - 6, 5, 1, [90, 60, 40]); cv.rect(x - 2, y - 3, 5, 2, [150, 100, 60]); },
    controller: (cv, x, y, c) => { cv.rect(x - 5, y - 2, 11, 4, col(c)); cv.rect(x - 6, y - 1, 2, 4, col(c)); cv.rect(x + 5, y - 1, 2, 4, col(c)); cv.set(x - 3, y - 1, [90, 200, 240]); cv.set(x + 3, y - 1, [240, 90, 110]); cv.set(x + 4, y, [240, 200, 80]); },
    magnifier: (cv, x, y) => { cv.ell(x - 2, y - 6, 3.2, 3.2, (xx, yy, u, v) => cv.set(xx, yy, u * u + v * v > .45 ? [200, 160, 60] : [190, 225, 245])); cv.line(x, y - 3, x + 2, y + 2, [90, 60, 40]); },
    staff: (cv, x, y, c) => { cv.line(x, y - 18, x, y + 12, [120, 80, 50]); cv.ell(x, y - 19, 2.5, 2.5, (xx, yy) => cv.set(xx, yy, col(c || '#7fd0ff'))); cv.set(x - 1, y - 20, [255, 255, 255]); },
    mic: (cv, x, y, c) => { cv.rect(x - 1, y - 2, 2, 6, [40, 40, 46]); cv.ell(x, y - 4, 2, 2, (xx, yy) => cv.set(xx, yy, col(c || '#c3c8cf'))); },
    bouquet: (cv, x, y) => { cv.rect(x - 2, y - 2, 4, 6, [240, 236, 224]); for (const [dx, dy, cc] of [[-3, -5, [240, 110, 140]], [0, -7, [250, 220, 90]], [3, -5, [240, 90, 90]], [-1, -4, [250, 180, 200]], [2, -8, [190, 120, 220]]]) cv.ell(x + dx, y + dy, 1.6, 1.6, (xx, yy) => cv.set(xx, yy, cc)); cv.set(x - 4, y - 3, [70, 150, 70]); cv.set(x + 4, y - 3, [70, 150, 70]); },
    tray: (cv, x, y, c) => { cv.rect(x - 7, y - 1, 13, 2, col(c || '#8a5634')); cv.rect(x - 4, y - 5, 3, 4, [240, 240, 236]); cv.rect(x + 1, y - 4, 3, 3, [150, 100, 60]); },
    flask: (cv, x, y, c) => { cv.rect(x - 1, y - 7, 3, 3, [210, 230, 240]); cv.ell(x, y - 1, 3.5, 3.5, (xx, yy, u, v) => cv.set(xx, yy, v > -.2 ? col(c || '#5ad0b4') : [210, 230, 240])); },
    laptop: (cv, x, y, c) => { cv.rect(x - 7, y - 6, 12, 8, col(c || '#c3c8cf')); cv.rect(x - 6, y - 5, 10, 6, [60, 120, 190]); cv.rect(x - 8, y + 2, 14, 2, sh(c || '#c3c8cf', .8)); },
    wrench: (cv, x, y) => { cv.line(x, y + 4, x, y - 6, [170, 176, 186], 2); cv.rect(x - 2, y - 9, 5, 3, [170, 176, 186]); cv.set(x, y - 9, [60, 60, 66]); },
    brush: (cv, x, y) => { cv.line(x, y + 3, x + 1, y - 8, [160, 110, 60]); cv.rect(x, y - 11, 2, 3, [80, 160, 230]); },
    palette: (cv, x, y) => { cv.ell(x, y, 5, 3.5, (xx, yy) => cv.set(xx, yy, [220, 180, 130])); for (const [dx, dy, cc] of [[-3, -1, [220, 60, 60]], [0, -2, [60, 120, 220]], [3, -1, [240, 200, 60]], [-1, 1, [70, 170, 90]]]) cv.set(x + dx, y + dy, cc); },
    racket: (cv, x, y) => { cv.line(x, y + 2, x, y - 4, [40, 40, 46], 2); cv.ell(x, y - 9, 4, 5, (xx, yy, u, v) => cv.set(xx, yy, u * u + v * v > .6 ? [230, 80, 80] : (xx + yy) % 2 ? [240, 240, 236] : [200, 200, 196])); },
    umbrella: (cv, x, y, c) => { cv.line(x, y + 4, x, y - 10, [60, 60, 66]); cv.ell(x, y - 12, 9, 5, (xx, yy, u, v) => { if (v < .1) cv.set(xx, yy, (xx - x) % 4 === 0 ? sh(c || '#f2c230', .8) : col(c || '#f2c230')); }); cv.set(x + 1, y + 4, [60, 60, 66]); },
    pompom: (cv, x, y, c) => cv.ell(x, y - 1, 4, 4, (xx, yy) => cv.set(xx, yy, (xx + yy) % 2 ? col(c || '#f2c230') : sh(c || '#f2c230', 1.3))),
    sack: (cv, x, y) => { cv.ell(x + 2, y - 2, 6, 7, (xx, yy, u, v) => cv.set(xx, yy, v < -.7 ? [150, 30, 30] : [200, 50, 44])); cv.rect(x - 1, y - 10, 5, 2, [240, 210, 100]); },
    scepter: (cv, x, y) => { cv.line(x, y + 5, x, y - 9, [232, 196, 80], 2); cv.ell(x, y - 11, 2.5, 2.5, (xx, yy) => cv.set(xx, yy, [220, 60, 80])); },
    whisk: (cv, x, y) => { cv.line(x, y + 3, x, y - 2, [120, 80, 50], 2); cv.ell(x, y - 6, 2.5, 4, (xx, yy, u, v) => { if (Math.abs(u) > .6 || Math.abs(u) < .15) cv.set(xx, yy, [200, 206, 214]); }); },
    camera: (cv, x, y) => { cv.rect(x - 4, y - 3, 9, 6, [40, 40, 46]); cv.ell(x + 1, y, 2, 2, (xx, yy) => cv.set(xx, yy, [120, 160, 200])); cv.rect(x - 3, y - 4, 3, 1, [40, 40, 46]); },
    map: (cv, x, y) => { cv.rect(x - 5, y - 5, 10, 7, [240, 226, 180]); cv.line(x - 4, y - 2, x + 3, y - 4, [220, 70, 70]); cv.set(x - 1, y - 1, [70, 140, 90]); },
    starnote: (cv, x, y) => { cv.rect(x - 4, y - 5, 7, 9, [38, 48, 96]); cv.set(x - 2, y - 3, [255, 230, 120]); cv.set(x + 1, y - 1, [255, 255, 255]); cv.set(x - 1, y + 1, [255, 230, 120]); },
    guitar: (cv, x, y, c) => { cv.ell(x + 2, y + 2, 4, 3, (xx, yy) => cv.set(xx, yy, col(c || '#d0342c'))); cv.line(x, y + 1, x - 6, y - 8, [60, 40, 30], 2); },
    vinyl: (cv, x, y) => { cv.ell(x, y - 1, 4, 4, (xx, yy, u, v) => cv.set(xx, yy, u * u + v * v < .12 ? [220, 60, 60] : [24, 24, 28])); },
    phone: (cv, x, y) => { cv.rect(x - 1, y - 4, 3, 5, [30, 30, 36]); cv.set(x, y - 3, [120, 200, 250]); },
    doc: (cv, x, y) => { cv.rect(x - 4, y - 6, 8, 9, [248, 248, 244]); cv.span(y - 4, x - 3, x + 2, [150, 160, 176]); cv.span(y - 2, x - 3, x + 1, [150, 160, 176]); },
    briefcase: (cv, x, y, c) => { cv.rect(x - 4, y + 1, 9, 7, col(c || '#5a3a22')); cv.rect(x - 1, y - 1, 3, 2, sh(c || '#5a3a22', .7)); cv.span(y + 3, x - 4, x + 4, sh(c || '#5a3a22', .8)); },
    bag: (cv, x, y, c) => { cv.rect(x - 3, y + 1, 7, 7, col(c || '#8a5634')); cv.line(x - 2, y + 1, x, y - 2, sh(c || '#8a5634', .7)); cv.line(x + 3, y + 1, x + 1, y - 2, sh(c || '#8a5634', .7)); },
    lightstick: (cv, x, y, c) => { cv.line(x, y + 3, x, y - 3, [60, 60, 66], 2); cv.rect(x - 1, y - 8, 3, 5, col(c || '#f08cb4')); cv.set(x, y - 7, [255, 255, 255]); },
    broom: (cv, x, y) => { cv.line(x, y - 14, x, y + 8, [160, 110, 60]); cv.rect(x - 3, y + 8, 7, 4, [200, 170, 90]); },
    box: (cv, x, y) => { cv.rect(x - 6, y - 6, 12, 9, [200, 150, 90]); cv.span(y - 3, x - 6, x + 5, [170, 120, 70]); cv.rect(x - 1, y - 6, 2, 9, [230, 210, 150]); },
    clipboard: (cv, x, y) => { cv.rect(x - 4, y - 6, 8, 10, [160, 110, 60]); cv.rect(x - 3, y - 5, 6, 8, [248, 248, 244]); cv.rect(x - 1, y - 7, 3, 2, [180, 186, 196]); },
    cake: (cv, x, y) => { cv.rect(x - 4, y - 4, 9, 5, [250, 230, 210]); cv.rect(x - 4, y - 5, 9, 1, [240, 140, 170]); cv.set(x, y - 7, [220, 60, 60]); cv.rect(x - 6, y + 1, 13, 1, [220, 220, 216]); },
    flag: (cv, x, y, c) => { cv.line(x, y + 4, x, y - 14, [60, 60, 66]); cv.rect(x + 1, y - 14, 7, 5, col(c || '#2f6fd0')); },
    lantern: (cv, x, y) => { cv.line(x, y, x, y - 4, [60, 60, 66]); cv.rect(x - 3, y - 2, 6, 6, [250, 200, 90]); cv.span(y - 2, x - 3, x + 2, [90, 60, 40]); },
    ball: (cv, x, y, c) => cv.ell(x, y - 1, 3.5, 3.5, (xx, yy, u, v) => cv.set(xx, yy, Math.abs(u) < .15 || Math.abs(v) < .15 ? [40, 40, 46] : col(c || '#f08a24'))),
    helmet: (cv, x, y) => cv.ell(x, y - 2, 5, 4.5, (xx, yy, u, v) => cv.set(xx, yy, v > .3 && Math.abs(u) < .7 ? [120, 180, 230] : [244, 244, 240])),
  };
  const BIG_HELD = { staff: 1, umbrella: 1, broom: 1, flag: 1, scepter: 1, guitar: 1, racket: 1 };

  /* ---------------- 모자 · 머리 장식 ---------------- */
  function hat(cv, L, F, R) {
    const Hh = L.hat; if (!Hh) return; const c = Hh.c || '#2b2b33', c2 = Hh.c2, cx = 24 + (F.dir === 'L' ? -1 : 0), top = 6 + R.bob, side = F.dir === 'L';
    const brim = (y, hw, cc) => { cv.span(y, cx - hw, cx + hw, sh(cc, .75)); cv.span(y - 1, cx - hw + 1, cx + hw - 1, col(cc)); };
    const dome = (y0, y1, hw0, hw1, cc) => { for (let y = y0; y <= y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0), hw = Math.round(hw0 + (hw1 - hw0) * t); cv.span(y, cx - hw, cx + hw, t < .25 ? sh(cc, 1.18) : col(cc)); cv.set(cx - hw, y, sh(cc, .78)); cv.set(cx + hw, y, sh(cc, .85)); } };
    switch (Hh.k) {
      case 'fedora': dome(top - 3, top + 4, 7, 10, c); cv.span(top + 2, cx - 10, cx + 10, col(c2 || '#2b2b33')); brim(top + 6, 16, c); break;
      case 'deerstalker': dome(top - 3, top + 6, 8, 13, c); for (let y = top - 2; y <= top + 6; y++) for (let x = cx - 12; x <= cx + 12; x++) if (((x + y) % 4 === 0)) cv.set(x, y, sh(c, .78)); cv.span(top + 7, cx - 13, cx - 4, sh(c, .7)); cv.span(top + 7, cx + 4, cx + 13, sh(c, .7)); cv.rect(cx - 14, top + 6, 3, 8, col(c)); cv.rect(cx + 12, top + 6, 3, 8, col(c)); break;
      case 'cowboy': dome(top - 4, top + 4, 6, 9, c); cv.span(top - 3, cx - 1, cx + 1, sh(c, .7)); cv.span(top + 3, cx - 9, cx + 9, col(c2 || '#5a3a22')); brim(top + 6, 18, c); cv.set(cx - 18, top + 4, col(c)); cv.set(cx + 18, top + 4, col(c)); cv.set(cx - 17, top + 4, col(c)); cv.set(cx + 17, top + 4, col(c)); break;
      case 'santa': for (let y = top - 6; y <= top + 5; y++) { const t = (y - top + 6) / 11, hw = Math.round(2 + 10 * t); cv.span(y, cx - hw + Math.round((1 - t) * 6), cx + hw + Math.round((1 - t) * 6), t < .2 ? sh(c || '#d0342c', 1.1) : col(c || '#d0342c')); } cv.span(top + 6, cx - 13, cx + 13, [246, 246, 242]); cv.span(top + 7, cx - 13, cx + 13, [232, 232, 228]); cv.ell(cx + 10, top - 7, 2.5, 2.5, (x, y) => cv.set(x, y, [248, 248, 244])); break;
      case 'tricorn': dome(top - 2, top + 4, 8, 12, c || '#26232a'); cv.line(cx - 16, top + 6, cx, top + 2, col(c || '#26232a'), 1); for (let y = top + 3; y <= top + 7; y++) cv.span(y, cx - 16 + (y - top - 3) * 2, cx + 16 - (y - top - 3) * 2, col(c || '#26232a')); cv.span(top + 3, cx - 14, cx + 14, col(c2 || '#d8a830')); cv.rect(cx - 2, top, 4, 4, [240, 240, 236]); cv.set(cx - 1, top + 1, INK); cv.set(cx + 1, top + 1, INK); break;
      case 'crown': for (let x = cx - 9; x <= cx + 9; x++) { const pk = (x - cx + 9) % 6 === 0 ? 6 : (x - cx + 9) % 6 === 3 ? 3 : 2; for (let y = top + 4 - pk; y <= top + 5; y++) cv.set(x, y, y < top + 2 ? sh('#e8c050', 1.2) : [222, 178, 60]); } cv.set(cx, top + 3, [220, 50, 70]); cv.set(cx - 6, top + 3, [60, 130, 220]); cv.set(cx + 6, top + 3, [60, 160, 90]); break;
      case 'chef': cv.ell(cx, top - 4, 10, 6, (x, y, u, v) => cv.set(x, y, v < -.3 ? [255, 255, 255] : [240, 240, 236])); dome(top - 1, top + 5, 9, 11, '#f4f2ec'); break;
      case 'toque': dome(top - 9, top + 5, 9, 10, '#f4f2ec'); for (let y = top - 8; y < top + 4; y++) for (const x of [cx - 4, cx + 3]) cv.set(x, y, [222, 222, 218]); break;
      case 'beret': cv.ell(cx + 2, top + 1, 13, 5, (x, y, u, v) => cv.set(x, y, v < -.2 ? sh(c, 1.15) : v > .5 ? sh(c, .78) : col(c))); cv.rect(cx + 2, top - 5, 2, 2, col(c)); break;
      case 'wizard': for (let y = top - 14; y <= top + 4; y++) { const t = (y - top + 14) / 18, hw = Math.round(1 + 10 * t); const bend = Math.round((1 - t) * (1 - t) * 6); cv.span(y, cx - hw + bend, cx + hw + bend, t < .15 ? sh(c, 1.1) : col(c)); } brim(top + 6, 17, c); for (const [dx, dy] of [[-3, -4], [2, -8], [4, 0], [-6, 2]]) cv.set(cx + dx, top + dy, col(c2 || '#f2d27a')); break;
      case 'cap': case 'cap_back': dome(top - 1, top + 5, 9, 12, c); for (const x of [cx - 3, cx + 3]) for (let y = top; y <= top + 5; y++) cv.set(x, y, sh(c, .82)); if (Hh.k === 'cap' && !side) for (let y = top + 6; y <= top + 8; y++) cv.span(y, cx - 11 + (y - top - 6), cx + 11 - (y - top - 6), sh(c2 || c, y === top + 8 ? .7 : .9)); else if (Hh.k === 'cap') cv.span(top + 6, cx - 18, cx - 4, sh(c2 || c, .8)); else cv.span(top + 3, cx + 9, cx + 16, sh(c, .8)); if (Hh.logo) cv.rect(cx - 1, top + 1, 3, 3, col(Hh.logo)); break;
      case 'bucket': dome(top - 1, top + 5, 9, 11, c); brim(top + 8, 15, c); cv.span(top + 7, cx - 14, cx + 14, sh(c, .85)); break;
      case 'straw': dome(top - 2, top + 4, 8, 10, '#e8c878'); cv.span(top + 3, cx - 10, cx + 10, col(c || '#f08cb4')); brim(top + 6, 18, '#e8c878'); for (let x = cx - 17; x <= cx + 17; x += 3) cv.set(x, top + 5, [200, 160, 80]); break;
      case 'beanie': dome(top - 2, top + 6, 9, 13, c); for (let x = cx - 13; x <= cx + 13; x += 2) cv.set(x, top + 6, sh(c, .78)); cv.span(top + 5, cx - 13, cx + 13, sh(c, .9)); if (c2) cv.ell(cx, top - 4, 3, 3, (x, y) => cv.set(x, y, col(c2))); break;
      case 'tiara': for (let x = cx - 7; x <= cx + 7; x++) { const pk = Math.abs(x - cx) < 2 ? 4 : (Math.abs(x - cx) % 4 === 0 ? 2 : 1); for (let y = top + 3 - pk; y <= top + 3; y++) cv.set(x, y, [236, 210, 120]); } cv.set(cx, top, [220, 80, 160]); break;
      case 'space': cv.ell(cx, 19 + R.bob, 17, 17, (x, y, u, v) => { const d = u * u + v * v; if (d > .8) cv.set(x, y, d > .92 ? [190, 196, 206] : [244, 244, 240]); else if (cv.has(x, y)) cv.set(x, y, [170, 210, 240], v < -.3 && u < -.2 ? .4 : .14); }); cv.rect(cx - 6, 35 + R.bob, 13, 3, [244, 244, 240]); break;
      case 'pith': dome(top - 2, top + 5, 9, 12, c || '#c8b07a'); brim(top + 7, 15, c || '#c8b07a'); cv.span(top + 4, cx - 12, cx + 12, sh(c || '#c8b07a', .8)); break;
      case 'nurse': dome(top + 1, top + 5, 7, 8, '#f8f8f4'); cv.rect(cx - 1, top + 1, 3, 4, [220, 70, 90]); cv.rect(cx - 2, top + 2, 5, 2, [220, 70, 90]); break;
      case 'rainhat': dome(top - 2, top + 5, 9, 12, c || '#f2c230'); for (let y = top + 6; y <= top + 9; y++) cv.span(y, cx - 15 - (y - top - 6), cx + 15 + (y - top - 6), sh(c || '#f2c230', y === top + 9 ? .75 : .95)); break;
      case 'party': for (let y = top - 10; y <= top + 3; y++) { const t = (y - top + 10) / 13, hw = Math.round(1 + 6 * t); cv.span(y, cx + 4 - hw, cx + 4 + hw, ((y - top) % 4 + 4) % 4 < 2 ? col(c || '#f08cb4') : col(c2 || '#f2d27a')); } cv.ell(cx + 4, top - 11, 2, 2, (x, y) => cv.set(x, y, [250, 250, 246])); break;
      case 'antlers': for (const s of [-1, 1]) { cv.line(cx + s * 6, top + 4, cx + s * 9, top - 6, [150, 100, 60], 2); cv.line(cx + s * 8, top - 2, cx + s * 12, top - 4, [150, 100, 60]); cv.line(cx + s * 9, top - 5, cx + s * 6, top - 9, [150, 100, 60]); } cv.span(top + 3, cx - 11, cx + 11, [120, 80, 50]); break;
      case 'helmet': dome(top - 2, top + 7, 10, 13, c || '#f2c230'); cv.span(top + 7, cx - 14, cx + 14, sh(c || '#f2c230', .78)); cv.rect(cx - 1, top - 1, 3, 8, sh(c || '#f2c230', 1.2)); break;
      case 'police': dome(top - 1, top + 5, 9, 12, c || '#26365e'); cv.span(top + 5, cx - 12, cx + 12, [30, 30, 36]); cv.span(top + 6, cx - 10, cx + 10, [30, 30, 36]); cv.rect(cx - 1, top + 1, 3, 3, [232, 196, 80]); break;
      case 'bandana': dome(top - 1, top + 4, 10, 13, c); cv.rect(cx + 11, top + 4, 4, 3, col(c)); break;
      case 'earmuff': for (const s of [-1, 1]) cv.ell(cx + s * 13, 21 + R.bob, 3, 4, (x, y) => cv.set(x, y, (x + y) % 2 ? col(c || '#f4f2ec') : sh(c || '#f4f2ec', .9))); cv.line(cx - 12, 14 + R.bob, cx - 9, top - 1, col(c2 || '#8d939c')); cv.span(top - 2, cx - 8, cx + 8, col(c2 || '#8d939c')); cv.line(cx + 12, 14 + R.bob, cx + 9, top - 1, col(c2 || '#8d939c')); break;
      default: {
        /* 동물 후드: 머리 전체를 덮는 후드 + 귀 */
        if (Hh.k.startsWith('hood_')) {
          const kind = Hh.k.slice(5);
          cv.ell(cx, 18 + R.bob, 15, 15, (x, y, u, v) => { const inFace = F.dir !== 'B' && (side ? x < cx - 1 && y > 8 + R.bob && y < 33 + R.bob : Math.abs(u) < .72 && v > -.42 && v < .95); if (!inFace) cv.set(x, y, v < -.5 ? sh(c, 1.12) : Math.abs(u) > .85 ? sh(c, .8) : col(c)); });
          if (kind === 'cat' || kind === 'bear' || kind === 'rabbit') for (const s of side ? [1] : [-1, 1]) {
            if (kind === 'rabbit') { for (let y = top - 16; y <= top + 2; y++) cv.span(y, cx + s * 7 - 2, cx + s * 7 + 2, Math.abs(y - top + 7) < 6 ? sh(c2 || '#f4b8c8', 1) : col(c)); }
            else if (kind === 'cat') for (let y = top - 6; y <= top + 1; y++) { const w_ = Math.round((y - top + 6) / 2); cv.span(y, cx + s * 10 - w_, cx + s * 10 + w_, y > top - 3 && Math.abs(w_) > 1 ? col(c2 || '#f4b8c8') : col(c)); }
            else cv.ell(cx + s * 11, top - 1, 4, 4, (x, y, u, v) => cv.set(x, y, u * u + v * v < .3 ? col(c2 || '#d8a890') : col(c)));
          }
          if (kind === 'dino') for (let k = 0; k < 5; k++) { const x = side ? cx + 2 + k * 3 : cx, y = top - 3 + k * 4; cv.ell(side ? x + 4 : cx, side ? top - 2 + k * 2 : top - 3 + k * 0, 2.5, 2.5, () => {}); }
          if (kind === 'dino') { const sp = side ? [[cx + 2, top - 3], [cx + 7, top - 1], [cx + 11, top + 3], [cx + 14, top + 8]] : [[cx - 6, top - 2], [cx, top - 4], [cx + 6, top - 2]]; for (const [x, y] of sp) for (let k = 0; k < 4; k++) cv.span(y - k + 2, x - (3 - k), x + (3 - k), col(c2 || '#f2c230')); }
          if (kind === 'bear' && Hh.eyes && !side && F.dir !== 'B') { cv.set(cx - 5, top + 1, INK); cv.set(cx + 5, top + 1, INK); }
        }
      }
    }
  }
  function hairAcc(cv, L, F, R) {
    const side = F.dir === 'L', back = F.dir === 'B', oy = R.bob, acc = L.acc || [];
    for (const a of acc) {
      const k = a.k, c = a.c;
      if (k === 'starpin') { const pts = back ? [] : side ? [[17, 9]] : [[33, 8], [36, 13]]; for (const [x, y] of pts) { cv.set(x, y + oy, col(c)); cv.set(x - 1, y + oy, col(c)); cv.set(x + 1, y + oy, col(c)); cv.set(x, y - 1 + oy, col(c)); cv.set(x, y + 1 + oy, col(c)); } }
      if (k === 'flowerpin') { const x = side ? 18 : a.side === 'L' ? 13 : 35, y = 10 + oy; if (!back) { for (const [dx, dy] of [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, 1], [1, -1], [-1, 1]]) cv.set(x + dx, y + dy, col(c)); cv.set(x, y, [250, 220, 90]); } }
      if (k === 'ribbon') { const x = a.at === 'bun' ? (back ? 30 : side ? 31 : 35) : (side ? 30 : 34), y = (a.at === 'bun' ? 11 : 9) + oy; cv.rect(x - 4, y - 1, 3, 3, col(c)); cv.rect(x + 1, y - 1, 3, 3, col(c)); cv.rect(x - 1, y, 2, 2, sh(c, .75)); cv.set(x - 2, y + 2, col(c)); cv.set(x + 2, y + 3, col(c)); }
      if (k === 'bearears') for (const s of side ? [1] : [-1, 1]) cv.ell(24 + s * 11 + (side ? -3 : 0), 5 + oy, 4, 4, (x, y, u, v) => cv.set(x, y, u * u + v * v < .3 ? col(a.c2 || '#f0a8a0') : v < -.4 ? sh(c, 1.15) : col(c)));
      if (k === 'headset') {
        const cat = a.cat;
        if (!(L.hat && (L.hat.k.startsWith('hood_') || L.hat.k === 'space'))) cv.ell(24, 17 + oy, 14, 14, (x, y, u, v) => { const d = Math.sqrt(u * u + v * v); if (d > .9 && v < -.2 && (!side || true)) cv.set(x, y, v < -.8 ? sh(c, 1.2) : col(c)); });
        for (const s of side ? [1] : [-1, 1]) { const x = side ? 28 : 24 + s * 13; cv.rect(x - 2, 17 + oy, 5, 8, sh(c, .82)); cv.rect(x - 1, 18 + oy, 3, 6, col(c)); cv.set(x, 19 + oy, sh(c, 1.4)); }
        if (cat) for (const s of side ? [1] : [-1, 1]) for (let y = 0; y < 6; y++) { const w_ = Math.round(y / 2); cv.span(2 + y + oy, 24 + s * 9 - w_, 24 + s * 9 + w_, y < 2 ? sh(c, 1.3) : (y > 2 && w_ > 0) ? col(a.c2 || '#e8f6ff') : col(c)); }
        if (a.mic && !side) cv.line(13, 24 + oy, 18, 29 + oy, [60, 60, 66]);
      }
      if (k === 'headband') { cv.span(9 + oy, 12, 36, col(c)); cv.span(10 + oy, 11, 37, sh(c, .85)); }
    }
  }

  /* ---------------- 뒤 소품 ---------------- */
  function backItems(cv, L, F, R, layer) {
    const Bk = L.back; if (!Bk) return; const side = F.dir === 'L', back = F.dir === 'B', oy = R.bob;
    if (Bk.k === 'cape') {
      if (layer === 'behind' && !back) for (let y = 34 + oy; y <= 64 + oy; y++) { const hw = 10 + Math.round((y - 34 - oy) * .25); cv.span(y, (side ? 28 : 24) - hw, (side ? 28 : 24) + hw, (y % 5 === 0) ? sh(Bk.c, .8) : sh(Bk.c, .7)); }
      if (layer === 'over' && back) for (let y = 33 + oy; y <= 64 + oy; y++) { const hw = 10 + Math.round((y - 33 - oy) * .25); for (let x = 24 - hw; x <= 24 + hw; x++) cv.set(x, y, (x - 24) % 5 === 0 ? sh(Bk.c, .82) : y === 64 + oy ? sh(Bk.c, .7) : col(Bk.c)); if (Bk.c2) cv.span(33 + oy, 14, 34, col(Bk.c2)); }
    }
    if (Bk.k === 'backpack') {
      if (layer === 'over' && back) { cv.rect(16, 36 + oy, 17, 16, col(Bk.c)); cv.rect(16, 36 + oy, 17, 2, sh(Bk.c, 1.15)); cv.rect(19, 44 + oy, 11, 6, sh(Bk.c, .82)); }
      if (layer === 'behind' && side) { cv.rect(29, 36 + oy, 6, 15, col(Bk.c)); cv.rect(34, 37 + oy, 1, 13, sh(Bk.c, .75)); }
      if (layer === 'over' && !back && !side) { cv.rect(16, 34 + oy, 2, 12, sh(Bk.c, .8)); cv.rect(31, 34 + oy, 2, 12, sh(Bk.c, .8)); }
    }
    if (Bk.k === 'tail' && layer === (back ? 'over' : 'behind')) { if (side) cv.line(32, 55 + oy, 38, 50 + oy, col(Bk.c), 3); else if (back) cv.ell(24, 56 + oy, 3, 3, (x, y) => cv.set(x, y, col(Bk.c))); else cv.line(31, 56 + oy, 35, 52 + oy, sh(Bk.c, .8), 2); }
    if (Bk.k === 'parrot' && layer === 'over' && !back) { const x = side ? 30 : 33, y = 30 + oy; cv.ell(x, y, 3, 4, (xx, yy, u, v) => cv.set(xx, yy, v < -.3 ? [60, 180, 80] : [220, 60, 50])); cv.set(x - 2, y - 2, [240, 200, 60]); cv.set(x - 1, y - 2, INK); cv.line(x + 1, y + 3, x + 3, y + 7, [60, 120, 200]); }
    if (Bk.k === 'wings' && layer === 'behind') for (const s of side ? [1] : [-1, 1]) cv.ell(24 + s * 14, 42 + oy, 6, 9, (x, y, u, v) => cv.set(x, y, (x + y) % 3 ? [250, 250, 246] : [226, 230, 240]));
    if (Bk.k === 'guitar_back' && layer === 'over' && back) { cv.ell(26, 48 + oy, 6, 5, (x, y) => cv.set(x, y, col(Bk.c))); cv.line(22, 44 + oy, 16, 30 + oy, [40, 30, 24], 2); }
  }

  /* ---------------- 자세별 손 위치 ---------------- */
  function poseHands(F, R, L) {
    const T = F.t || 0, p = F.pose, side = F.dir === 'L';
    if (F.walk >= 0) return null;
    if (side) {
      if (p === 'phone' || p === 'doc') return [null, [17, 43]];
      if (p === 'coffee') { const up = [0, 1, 2, 3, 4, 4, 4, 4, 3, 2, 1, 0][T % 12]; return [null, [17 - up * .5, 44 - up * 3]]; }
      if (p === 'talk') return [null, [17 + [0, -1, -2, -1, 0, 0][T % 6], 44 - [0, 1, 2, 1, 0, 0][T % 6]]];
      return null;
    }
    if (p === 'phone') return [null, [26, 42]];
    if (p === 'doc') return [[18, 43], [28, 43]];
    if (p === 'coffee') { const up = [0, 1, 2, 3, 4, 4, 4, 4, 3, 2, 1, 0][T % 12]; return [null, [28 - up, 46 - up * 3]]; }
    if (p === 'talk') return [null, [33 - [0, 1, 2, 1, 0, 0][T % 6], 46 - [0, 2, 3, 2, 0, 0][T % 6]]];
    if (p === 'surprised' || p === 'wrong') return [[10, 40 - (p === 'wrong' ? [0, 1, 0, 1, 0, 1, 0, 0][T % 8] : 0)], [35, 40]];
    if (p === 'found') { const k = T % 12; return k < 3 ? [[10, 40], [35, 40]] : k < 9 ? [[8, 33], [37, 33]] : [[11, 44], [34, 44]]; }
    if (p === 'happy') return [[8, 34 - (T % 2)], [37, 34 - (T % 2)]];
    return null;
  }

  /* ---------------- 그리기 ---------------- */
  function paint(L, F) {
    const cv = new Canvas(), fl = Object.assign({ dir: 'F', walk: -1, pose: 'idle', t: 0, expr: 'normal' }, F), dirL = fl.dir === 'R' ? 'L' : fl.dir;
    const FF = Object.assign({}, fl, { dir: dirL }), R = rig(FF);
    let expr = FF.expr; if (FF.pose === 'talk') expr = (FF.t % 2) ? 'open' : 'normal'; if (FF.pose === 'surprised') expr = 'surprised';
    if (FF.pose === 'found') expr = FF.t % 12 < 4 ? 'surprised' : 'smile'; if (FF.pose === 'wrong') expr = FF.t % 8 < 3 ? 'surprised' : 'sad'; if (FF.pose === 'happy') expr = 'smile';
    if (FF.pose === 'phone' || FF.pose === 'doc') expr = expr === 'normal' ? 'normal' : expr;
    R.hands = poseHands(FF, R, L);
    const held = L.held && !(FF.pose === 'phone' || FF.pose === 'doc' || FF.pose === 'coffee') ? L.held : FF.pose === 'phone' ? { k: 'phone' } : FF.pose === 'doc' ? { k: 'doc' } : FF.pose === 'coffee' ? { k: 'cup', c: '#f4f2ec' } : null;
    const back = dirL === 'B', side = dirL === 'L';
    backItems(cv, L, FF, R, 'behind');
    if (!back && !side) hair(cv, L, FF, R, 'back');
    if (back && held && BIG_HELD[held.k]) { const hp = [12, 50 + R.bob]; HELD[held.k](cv, hp[0], hp[1], held.c); }
    if (side) arm(cv, L, FF, R, 0, false);
    legs(cv, L, FF, R);
    torso(cv, L, FF, R);
    if (side) hair(cv, L, FF, R, 'back');
    backItems(cv, L, FF, R, 'over');
    let hands = [];
    if (!side) { hands[0] = arm(cv, L, FF, R, 0, true); hands[1] = arm(cv, L, FF, R, 1, true); }
    head(cv, L, FF, R);
    if (back) { hair(cv, L, FF, R, 'back'); backItems(cv, L, FF, R, 'over2'); }
    eyes(cv, L, FF, R, FF.blink ? 'blink' : expr);
    mouth(cv, L, FF, R, expr);
    faceAcc(cv, L, FF, R);
    hair(cv, L, FF, R, 'front');
    hairAcc(cv, L, FF, R);
    if (L.face && L.face.goggles) { if (back) cv.span(13 + R.bob, 10, 38, [60, 66, 74]); else faceAcc(cv, Object.assign({}, L, { face: { goggles: 1 } }), Object.assign({}, FF, { gog: 1 }), R); }
    hat(cv, L, FF, R);
    if (L.acc && L.acc.some(a => a.k === 'headset') && L.hat && !L.hat.k.startsWith('hood_')) { const a = L.acc.find(a => a.k === 'headset'); for (const s of side ? [1] : [-1, 1]) { const x = side ? 28 : 24 + s * 13; cv.rect(x - 2, 17 + R.bob, 5, 8, sh(a.c, .82)); cv.rect(x - 1, 18 + R.bob, 3, 6, col(a.c)); } }
    if (L.acc && L.acc.some(a => a.k === 'bearears') && L.hat && L.hat.k !== 'space' && !L.hat.k.startsWith('hood_')) hairAcc(cv, Object.assign({}, L, { acc: L.acc.filter(a => a.k === 'bearears') }), FF, R);
    if (side) hands[1] = arm(cv, L, FF, R, 1, true);
    if (held && !back) { const hp = side ? hands[1] : hands[1] || hands[0]; if (hp && HELD[held.k]) HELD[held.k](cv, Math.round(hp[0]), Math.round(hp[1]), held.c); }
    outline(cv);
    if (fl.dir === 'R') mirror(cv);
    return cv.d;
  }
  function outline(cv) {
    const d = cv.d, on = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) on[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (on[i]) continue; let n = -1;
      if (x > 0 && on[i - 1]) n = i - 1; else if (x < W - 1 && on[i + 1]) n = i + 1; else if (y > 0 && on[i - W]) n = i - W; else if (y < H - 1 && on[i + W]) n = i + W;
      if (n < 0) continue; const k = .38; d[i * 4] = d[n * 4] * k + INK[0] * (1 - k); d[i * 4 + 1] = d[n * 4 + 1] * k + INK[1] * (1 - k); d[i * 4 + 2] = d[n * 4 + 2] * k + INK[2] * (1 - k); d[i * 4 + 3] = 255;
    }
  }
  function mirror(cv) { const d = cv.d; for (let y = 0; y < H; y++) for (let x = 0; x < W / 2; x++) { const a = (y * W + x) * 4, b = (y * W + W - 1 - x) * 4; for (let k = 0; k < 4; k++) { const t = d[a + k]; d[a + k] = d[b + k]; d[b + k] = t; } } }
  return { W, H, paint, HELD };
})();
if (typeof module !== 'undefined') module.exports = SPOT_PAINT;
