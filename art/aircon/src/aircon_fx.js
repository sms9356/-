/* ==== 에어컨 온도 전쟁(aircon) v6.1 — 벽걸이 에어컨(상태 10) · 디지털 온도 · 입자 · 말풍선 · 직원 반응 그림(인물 찾기 직원 그림을 읽기만 해서 팔 동작을 새로 그림) ==== */
const AC_FX = (() => {
  const { R, px, box, inset, sh, PAL, OL } = AC_ART;
  const CREAM = '#EFE6D2';
  /* ---------- 벽걸이 에어컨 128×48 ---------- */
  const ACW = 128, ACH = 48;
  let acBody = null;
  function acBase() {
    if (acBody) return acBody;
    const cv = document.createElement('canvas'); cv.width = ACW; cv.height = ACH; const q = cv.getContext('2d');
    R(q, 2, 0, ACW - 4, 1, OL); R(q, 1, 1, ACW - 2, 1, OL); R(q, 0, 2, ACW, ACH - 4, OL); R(q, 1, ACH - 2, ACW - 2, 1, OL); R(q, 2, ACH - 1, ACW - 4, 1, OL);
    R(q, 2, 1, ACW - 4, ACH - 2, CREAM); R(q, 1, 2, ACW - 2, ACH - 4, CREAM);
    R(q, 2, 2, ACW - 4, 1, '#fbf6ea'); R(q, 1, 3, 1, ACH - 8, '#f6efe0'); R(q, ACW - 2, 3, 1, ACH - 8, '#d8ccb2');
    for (let y = 4; y < 12; y += 2) { R(q, 6, y, ACW - 12, 1, '#b8ab90'); R(q, 6, y + 1, ACW - 12, 1, '#f6efe0'); }       // 위 흡입구
    R(q, 3, 13, ACW - 6, 1, '#d2c6aa'); R(q, 3, 14, ACW - 6, 1, '#fbf6ea');                                                  // 앞판 이음선
    R(q, 3, 33, ACW - 6, 1, '#cbbfa2');
    inset(q, 8, 18, 8, 5, '#3a2f3a'); px(q, 10, 19, '#7a5a7a');                                                                // 리모컨 수신부
    R(q, 20, 18, 22, 3, '#d8b76a'); R(q, 20, 18, 22, 1, '#f2d78f'); R(q, 21, 22, 18, 1, '#c8bca0');                              // 명판
    inset(q, 82, 15, 40, 17, PAL.disp[1]); R(q, 83, 16, 38, 15, PAL.disp[0]);                                                 // 표시창
    for (const [x, y] of [[4, 4], [ACW - 5, 4], [4, ACH - 6], [ACW - 5, ACH - 6]]) { px(q, x, y, '#b8ab90'); }
    for (const [x, y] of [[96, 36], [100, 37], [108, 35], [60, 26], [112, 40]]) px(q, x, y, '#e2d6b8');                      // 사용감(누렇게 바랜 점)
    R(q, 66, 6, 9, 1, '#e2d6b8'); R(q, 30, 27, 6, 1, '#ddd0b0');
    for (let i = 0; i < 3; i++) { box(q, 50 + i * 10, 24, 7, 6, '#e8dfca'); }                                                  // 표시등 자리
    acBody = cv; return cv;
  }
  /* 7세그먼트 숫자(6×11, 굵기 2) */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
  function seg(g, ch, x, y, on, off) {
    const S = SEG[ch] || '';
    const P = { a: [1, 0, 4, 1], b: [5, 1, 1, 4], c: [5, 6, 1, 4], d: [1, 10, 4, 1], e: [0, 6, 1, 4], f: [0, 1, 1, 4], g: [1, 5, 4, 1] };
    for (const k in P) { const [a, b, w, h] = P[k]; R(g, x + a, y + b, w, h, S.includes(k) ? on : off); }
  }
  function digits(g, T, x, y, col, dim) {
    const s = Math.max(0, Math.min(99.9, T)).toFixed(1), [ip, fp] = s.split('.'), I = ip.padStart(2, ' ');
    const off = dim ? '#262220' : '#2c2724';
    let cx = x; for (const ch of I) { if (ch !== ' ') seg(g, ch, cx, y, col, off); else seg(g, '8', cx, y, off, off); cx += 7; }
    R(g, cx, y + 10, 1, 1, col); cx += 2; seg(g, fp, cx, y, col, off); cx += 7;
    R(g, cx, y, 3, 1, col); R(g, cx, y + 2, 3, 1, col); R(g, cx, y, 1, 3, col); R(g, cx + 2, y, 1, 3, col);   // °
  }
  /* st: 상태 이름, open: 송풍구 열림 0~1, vane: 좌우 날개 위상 */
  function drawAC(g, x, y, A) {
    const { st, open, t, T } = A;
    R(g, x + 3, y + ACH, ACW - 6, 3, 'rgba(36,26,23,.22)'); R(g, x + 8, y + ACH + 3, ACW - 16, 2, 'rgba(36,26,23,.1)');
    g.drawImage(acBase(), x, y);
    /* 송풍구: 안쪽 어둠 + 좌우 날개 + 아래 덮개(열림 정도) */
    const vx = x + 6, vy = y + 34, vw = ACW - 12, vh = 10;
    R(g, vx, vy, vw, vh, '#3a342c'); R(g, vx, vy, vw, 1, '#2a251f');
    const ph = A.vane || 0;
    for (let i = 0; i < 12; i++) { const bx = vx + 5 + i * 10 + Math.round(Math.sin(ph) * 3 * open); R(g, bx, vy + 2, 1, vh - 3, '#8a7f6a'); px(g, bx, vy + 1, '#a89c84'); }
    const flapY = vy + Math.round(open * 6), flapH = Math.max(2, vh - Math.round(open * 7));
    R(g, vx - 1, flapY, vw + 2, flapH, '#e6dcc4'); R(g, vx - 1, flapY, vw + 2, 1, '#fbf6ea'); R(g, vx - 1, flapY + flapH - 1, vw + 2, 1, '#c8bca0');
    R(g, vx - 1, flapY + flapH, vw + 2, 1, OL);
    /* 표시창 */
    const warn = st === 'WARNING', blinkOff = (warn && Math.floor(t * 4) % 2) || (st === 'STOP' && Math.floor(t * 3) % 2) || st === 'IDLE';
    const col = st === 'SUCCESS' ? PAL.ok[2] : AC_DATA.color(T);
    digits(g, T, x + 86, y + 18, blinkOff ? '#3a3330' : col, st === 'IDLE');
    /* 표시등: 전원 · 냉방 · 난방 */
    const lit = (i, c) => R(g, x + 52 + i * 10, y + 26, 3, 2, c);
    lit(0, st === 'IDLE' ? '#5a4a40' : st === 'WARNING' ? (Math.floor(t * 5) % 2 ? '#ff4a3a' : '#6a2a22') : st === 'SUCCESS' ? PAL.ok[1] : st === 'STOP' ? '#8a3a2a' : '#62C65A');
    lit(1, st.indexOf('COOL') >= 0 ? (st === 'STRONG_COOLING' && Math.floor(t * 6) % 2 ? '#C1EFFF' : '#4588D7') : '#9aa8b0');
    lit(2, st.indexOf('HEAT') >= 0 ? (st === 'STRONG_HEATING' && Math.floor(t * 6) % 2 ? '#FFBD79' : '#FF8A4D') : '#b8a898');
    /* 냉방 · 난방 그림표 */
    px(g, x + 63, y + 31, '#7BC7EF'); px(g, x + 62, y + 31, '#7BC7EF'); px(g, x + 64, y + 31, '#7BC7EF'); px(g, x + 63, y + 30, '#7BC7EF'); px(g, x + 63, y + 32, '#7BC7EF');
    px(g, x + 73, y + 30, '#FF8A4D'); px(g, x + 72, y + 31, '#FF8A4D'); px(g, x + 74, y + 31, '#FF8A4D'); px(g, x + 73, y + 32, '#FF8A4D');
    if (st === 'SUCCESS') { R(g, x - 2, y - 2, ACW + 4, 1, `rgba(177,237,115,${.4 + .4 * Math.sin(t * 8)})`); R(g, x - 2, y + ACH + 1, ACW + 4, 1, `rgba(177,237,115,${.4 + .4 * Math.sin(t * 8)})`); }
    if (warn) R(g, x + 82, y + 14, 40, 1, Math.floor(t * 4) % 2 ? '#ff4a3a' : '#6a2a22');
  }

  /* ---------- 입자(도트만 · 최대 160개) ---------- */
  const MAXP = 160;
  function parts() {
    const P = [];
    return {
      P,
      add(p) { if (P.length >= MAXP) P.shift(); P.push(Object.assign({ t: 0, life: 1, vx: 0, vy: 0, g: 0 }, p)); },
      step(dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.life) { P.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'heat') p.x += Math.sin(p.t * 9 + p.ph) * .3; } },
      draw(g) {
        for (const p of P) {
          const f = 1 - p.t / p.life, X = Math.round(p.x), Y = Math.round(p.y);
          if (p.k === 'cold') R(g, X, Y, p.s || 1, p.s || 1, p.c || PAL.cold[1]);
          else if (p.k === 'flake') { const c = PAL.cold[2]; px(g, X, Y, c); px(g, X - 1, Y, c); px(g, X + 1, Y, c); px(g, X, Y - 1, c); px(g, X, Y + 1, c); }
          else if (p.k === 'cline') R(g, X, Y, 1, 4, `rgba(193,239,255,${.7 * f})`);
          else if (p.k === 'breath') { const s = 2 + Math.floor(p.t * 5); R(g, X, Y, s, Math.max(1, s - 1), `rgba(240,248,255,${.75 * f})`); }
          else if (p.k === 'heat') R(g, X, Y, 1, 2, `rgba(255,138,77,${.8 * f})`);
          else if (p.k === 'ember') px(g, X, Y, f > .5 ? PAL.hot[0] : PAL.hot[2]);
          else if (p.k === 'sweat') { R(g, X, Y, 1, 2, '#9ad8f2'); px(g, X, Y, '#e8f8ff'); }
          else if (p.k === 'spark') { const c = f > .5 ? PAL.ok[2] : PAL.ok[1]; px(g, X, Y, c); if (p.t % .3 < .15) { px(g, X - 1, Y, c); px(g, X + 1, Y, c); px(g, X, Y - 1, c); px(g, X, Y + 1, c); } }
          else if (p.k === 'star') { const c = p.c || PAL.gold[1]; R(g, X - 1, Y, 3, 1, c); R(g, X, Y - 1, 1, 3, c); if (f > .4) { px(g, X - 2, Y, c); px(g, X + 2, Y, c); px(g, X, Y - 2, c); px(g, X, Y + 2, c); } }
          else if (p.k === 'warn') { R(g, X, Y, 2, 5, PAL.hot[0]); R(g, X, Y + 6, 2, 2, PAL.hot[0]); }
          else if (p.k === 'check') { const c = PAL.ok[2]; for (let i = 0; i < 3; i++) px(g, X + i, Y + i, c); for (let i = 0; i < 6; i++) px(g, X + 2 + i, Y + 2 - i, c); }
        }
      }
    };
  }

  /* ---------- 말풍선 ---------- */
  function bubble(g, x, y, w, h, tx, border) {
    const c = '#fffaf0';
    R(g, x + 1, y, w - 2, h, border); R(g, x, y + 1, w, h - 2, border); R(g, x + 1, y + 1, w - 2, h - 2, c); R(g, x + 2, y + h - 2, w - 4, 1, '#efe6d2');
    const t0 = Math.max(x + 4, Math.min(x + w - 8, tx - 2));
    R(g, t0, y + h - 1, 5, 1, c); R(g, t0 + 1, y + h, 3, 1, c); R(g, t0 + 2, y + h + 1, 1, 1, c);
    px(g, t0 - 1, y + h - 1, border); px(g, t0 + 5, y + h - 1, border); px(g, t0, y + h, border); px(g, t0 + 4, y + h, border); px(g, t0 + 1, y + h + 1, border); px(g, t0 + 3, y + h + 1, border); px(g, t0 + 2, y + h + 2, border);
  }

  /* ---------- 직원 그림: 인물 찾기 SPOT_PAINT 그림(읽기만) → 팔을 걷어 내고 동작별 팔을 새로 그림 ---------- */
  const INK = [42, 32, 38];
  function staffKit(ci) {
    const L = (() => { const l = SPOT.spotLook(SPOT.spotStaff(ci, 0)); delete l.held; return l; })();
    const W = SPOT_PAINT.W, H = SPOT_PAINT.H, N = W * H;
    const paint = (LL, F) => SPOT_PAINT.paint(LL, F);
    const L2 = Object.assign({}, L, { skin: '#01fe02', top: Object.assign({}, L.top, { sleeveC: '#fe01fd', cuff: L.top.cuff ? '#0201fe' : L.top.cuff }), gloves: L.gloves ? '#fd02fe' : L.gloves });
    const zone = (x, y) => y >= 34 && y <= 55 && (x <= 16 || x >= 32);
    let fix = null;   // 화소마다 0 그대로 · 1 놀람 그림에서 가져옴 · 2 비움
    let surp = null;
    let paints = 0;
    function prep() {
      if (fix) return;
      const a = paint(L, { pose: 'idle', t: 0 }), a2 = paint(L2, { pose: 'idle', t: 0 }), s = paint(L, { pose: 'surprised', t: 0 }), s2 = paint(L2, { pose: 'surprised', t: 0 }); paints += 4;
      fix = new Uint8Array(N); surp = s;
      const eq = (A, B, i) => A[i] === B[i] && A[i + 1] === B[i + 1] && A[i + 2] === B[i + 2] && A[i + 3] === B[i + 3];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!zone(x, y)) continue; const p = y * W + x, i = p * 4;
        const armIdle = !eq(a, a2, i), same = eq(a, s, i), armSurp = !eq(s, s2, i);
        if (!armIdle && same) continue;
        fix[p] = armSurp ? 2 : 1;
      }
    }
    const SKIN = (() => { const c = L.skin.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; })();
    const toCanvas = d => { const k = document.createElement('canvas'); k.width = W; k.height = H; k.getContext('2d').putImageData(new ImageData(d, W, H), 0, 0); return k; };
    const BODY = new Map();
    /* 몸(팔 없음): 표정 × 얼굴색(없음 · 추움 파랑 · 더움 빨강 · 실패 어둡게) */
    function body(expr, tint) {
      const key = expr + '|' + (tint || ''); let b = BODY.get(key); if (b) return b;
      prep();
      const d = paint(L, { pose: 'idle', t: 0, expr: expr === 'blink' ? 'normal' : expr, blink: expr === 'blink' }); paints++;
      for (let p = 0; p < N; p++) { if (!fix[p]) continue; const i = p * 4; if (fix[p] === 1) { d[i] = surp[i]; d[i + 1] = surp[i + 1]; d[i + 2] = surp[i + 2]; d[i + 3] = surp[i + 3]; } else d[i + 3] = 0; }
      if (tint) for (let y = 4; y < 34; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4; if (!d[i + 3]) continue; const dr = d[i] - SKIN[0], dg = d[i + 1] - SKIN[1], db = d[i + 2] - SKIN[2];
        if (dr * dr + dg * dg + db * db > 2400) continue;
        const [tr, tg, tb, k] = tint === 'cold' ? [150, 200, 245, .42] : tint === 'hot' ? [255, 110, 90, .36] : [90, 80, 110, .3];
        d[i] += (tr - d[i]) * k; d[i + 1] += (tg - d[i + 1]) * k; d[i + 2] += (tb - d[i + 2]) * k;
      }
      b = toCanvas(d); BODY.set(key, b); return b;
    }
    const SIDE = {};
    function side(dir) { if (SIDE[dir]) return SIDE[dir]; const d = paint(L, { dir, pose: 'idle', t: 0 }); paints++; return (SIDE[dir] = toCanvas(d)); }
    /* 팔 그리기 */
    const T = L.top, sc = T.sleeve === 'none' ? L.skin : (T.sleeveC || T.c), shortS = T.sleeve === 'short' || T.sleeve === 'none';
    const hex = c => { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; };
    const shade = (c, k) => { const a = hex(c); return k < 1 ? a.map(v => Math.round(v * k)) : a.map(v => Math.round(v + (255 - v) * (k - 1))); };
    const SH = [-1, 0, 1, 2], DARK = hex(sc).reduce((a, b) => a + b, 0) < 200, SLV = DARK ? [shade(sc, .6), shade(sc, 1.16), shade(sc, 1.38), shade(sc, 1.04)] : [shade(sc, .7), hex(sc), shade(sc, 1.14), shade(sc, .8)], SKN = [shade(L.skin, .8), hex(L.skin), shade(L.skin, 1.06), shade(L.skin, .86)];
    const HAND = L.gloves ? hex(L.gloves) : hex(L.skin), HAND_D = L.gloves ? shade(L.gloves, .82) : shade(L.skin, .88);
    const CUFF = T.cuff ? hex(T.cuff) : null;
    const S_L = [13, 36], S_R = [36, 36];
    function limb(d, m, x0, y0, x1, y1, cols, wd) {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      const nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1;
      for (let i = 0; i <= n; i++) { const t = i / n, cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
        for (let k = 0; k < wd; k++) { const o = k - (wd - 1) / 2, X = Math.round(cx + nx / nl * o), Y = Math.round(cy + ny / nl * o); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const p = Y * W + X, c = k === 0 ? cols[0] : k === wd - 1 ? cols[3] : k === 1 ? cols[2] : cols[1]; d.set([c[0], c[1], c[2], 255], p * 4); m[p] = 1; } }
    }
    function hand(d, m, x, y, r) { r = r || 2.2; for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) { const u = (i - x) / r, v = (j - y) / r; if (u * u + v * v > 1.05 || i < 0 || j < 0 || i >= W || j >= H) continue; const c = v < 0 ? HAND : HAND_D; d.set([c[0], c[1], c[2], 255], (j * W + i) * 4); m[j * W + i] = 1; } }
    function arm(d, m, S, E, Hd) {
      if (shortS) { const mid = [S[0] + (E[0] - S[0]) * .7, S[1] + (E[1] - S[1]) * .7]; limb(d, m, S[0], S[1], mid[0], mid[1], SLV, 4); limb(d, m, mid[0], mid[1], E[0], E[1], SKN, 3); limb(d, m, E[0], E[1], Hd[0], Hd[1], SKN, 3); }
      else { limb(d, m, S[0], S[1], E[0], E[1], SLV, 4); limb(d, m, E[0], E[1], Hd[0], Hd[1], SLV, 4); if (CUFF) { const t = .82; const cx = E[0] + (Hd[0] - E[0]) * t, cy = E[1] + (Hd[1] - E[1]) * t; for (let k = -2; k <= 1; k++) { const X = Math.round(cx + k), Y = Math.round(cy); if (X >= 0 && X < W) { d.set([CUFF[0], CUFF[1], CUFF[2], 255], (Y * W + X) * 4); m[Y * W + X] = 1; } } } }
      hand(d, m, Hd[0], Hd[1]);
    }
    function outline(d, m) {
      const o = new Uint8Array(N);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = y * W + x; if (m[p]) continue; if ((x > 0 && m[p - 1]) || (x < W - 1 && m[p + 1]) || (y > 0 && m[p - W]) || (y < H - 1 && m[p + W])) o[p] = 1; }
      for (let p = 0; p < N; p++) if (o[p]) { const i = p * 4; d[i] = INK[0]; d[i + 1] = INK[1]; d[i + 2] = INK[2]; d[i + 3] = 235; }
    }
    /* 동작별 팔꿈치 · 손 위치(앞모습, 화면 기준 왼팔 L · 오른팔 R) */
    const POSE = {
      hang: () => ({ L: [[12, 43], [12, 50]], R: [[37, 43], [37, 50]] }),
      cross: () => ({ L: [[12, 45], [31, 43]], R: [[37, 45], [18, 42]], order: 'LR' }),
      hug: () => ({ L: [[15, 47], [32, 38]], R: [[34, 47], [17, 38]] }),
      rub: k => ({ L: [[15, 47], [22, 44 + (k ? 1 : -1)]], R: [[34, 47], [27, 44 + (k ? -1 : 1)]] }),
      fanHand: k => ({ L: [[12, 43], [12, 50]], R: [[40, 40], [33 + [0, 2, 4, 2][k], 27 + [0, -1, 0, 1][k]]] }),
      paperFan: k => ({ L: [[12, 43], [12, 50]], R: [[40, 40], [34 + [0, 2, 4, 2][k], 28 + [0, -1, 0, 1][k]]], fan: 1 }),
      wipe: k => ({ L: [[12, 43], [12, 50]], R: [[39, 30], [32 - [0, 3, 6, 3][k], 16]] }),
      tie: k => ({ L: [[12, 43], [12, 50]], R: [[36, 45], [27, 36 + k]] }),
      thumbs: () => ({ L: [[12, 43], [12, 50]], R: [[41, 41], [40, 33]], thumb: 1 }),
      clap: k => ({ L: [[14, 45], [k ? 22 : 18, 39]], R: [[35, 45], [k ? 27 : 31, 39]] }),
      up: k => ({ L: [[9, 31], [7, 23 + k]], R: [[40, 31], [42, 23 + k]] }),
      hips: () => ({ L: [[7, 43], [15, 48]], R: [[42, 43], [34, 48]] }),
      surprise: () => ({ L: [[8, 39], [8, 31]], R: [[41, 39], [41, 31]] }),
      chest: () => ({ L: [[12, 43], [12, 50]], R: [[36, 47], [25, 42]] }),
      slump: () => ({ L: [[13, 46], [14, 54]], R: [[36, 46], [35, 54]] })
    };
    const FRAMES = { hang: 1, cross: 1, hug: 1, rub: 2, fanHand: 4, paperFan: 4, wipe: 4, tie: 2, thumbs: 1, clap: 2, up: 2, hips: 1, surprise: 1, chest: 1, slump: 1 };
    const ARMS = new Map();
    function arms(pose, k) {
      k = k % FRAMES[pose]; const key = pose + k; let a = ARMS.get(key); if (a) return a;
      const d = new Uint8ClampedArray(N * 4), m = new Uint8Array(N), P = POSE[pose](k);
      const order = P.order === 'LR' ? ['L', 'R'] : ['L', 'R'];
      for (const s of order) arm(d, m, s === 'L' ? S_L : S_R, P[s][0], P[s][1]);
      outline(d, m);
      if (P.thumb) { const [hx, hy] = P.R[1]; for (const [dx, dy] of [[0, -3], [0, -4], [1, -3]]) { const p = (Math.round(hy) + dy) * W + Math.round(hx) + dx; d.set([...HAND, 255], p * 4); } const p2 = (Math.round(hy) - 5) * W + Math.round(hx); d.set([...INK, 235], p2 * 4); }
      if (P.fan) { const [hx, hy] = P.R[1]; for (let j = 0; j < 7; j++) for (let i = -4 + Math.floor(j / 2); i <= 4 - Math.floor(j / 2); i++) { const X = Math.round(hx) + i, Y = Math.round(hy) - 8 + j; if (X < 0 || X >= W || Y < 0) continue; const c = j === 0 || Math.abs(i) === 4 - Math.floor(j / 2) ? INK : (i + 8) % 2 ? [242, 236, 220] : [204, 74, 58]; d.set([c[0], c[1], c[2], 255], (Y * W + X) * 4); } }
      const k2 = toCanvas(d); ARMS.set(key, k2); return k2;
    }
    /* 미리 그릴 목록(판이 도는 동안 한 프레임에 하나씩) */
    const PRE = [];
    for (const e of ['normal', 'blink', 'smile', 'open', 'sad', 'surprised']) PRE.push(() => body(e, ''));
    for (const [e, tn] of [['sad', 'cold'], ['blink', 'cold'], ['open', 'hot'], ['blink', 'hot'], ['sad', 'gloom'], ['normal', 'cold'], ['normal', 'hot']]) PRE.push(() => body(e, tn));
    PRE.push(() => side('L'), () => side('R'));
    for (const p in FRAMES) for (let k = 0; k < FRAMES[p]; k++) PRE.push(() => arms(p, k));
    return { L, name: SPOT.SPOT_CHARACTERS[ci].name, W, H, body, side, arms, FRAMES, pre() { const f = PRE.shift(); if (f) f(); return PRE.length; }, paints: () => paints };
  }

  /* ---------- 직원 반응 24종(이름 → 그리는 법) ---------- */
  const ANIMS = ['대기', '깜빡임', '호흡', '고개 돌리기', '팔짱', '가벼운 떨림', '강한 떨림', '손 비비기', '몸 감싸기', '입김', '가벼운 땀', '많은 땀', '부채질', '종이 부채', '땀 닦기', '넥타이 풀기', '불만', '놀람', '미소', '안도', '엄지', '박수', '점프', '좌절'];
  return { ACW, ACH, drawAC, digits, parts, bubble, staffKit, ANIMS };
})();
