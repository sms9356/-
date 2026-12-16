/* 최종 보스전 「지부장님, 이제 퇴근하겠습니다!」 v7.6 — 엔진(판정 · 패턴 21 · 안전 공간 검증 · 페이즈 · 피해). 화면 코드 없음: 게임과 node 검사가 같은 코드를 씀 */
const BS_DATA = (() => {
  const W = 852, H = 548, G = 488, XMIN = 43, XMAX = 809;
  const PL = { speed: 230, jumpV: 620, grav: 1900, hbW: 28, hbH: 64, rollT: .35, rollV: 400, rollInv: .28, rollCd: 1.2, inv: 1.5, fire: .30, maxHp: 5, bombs: 3 };
  const BOSS = { maxHp: 80, cut: [55, 25], speed: [.85, 1, 1.1], rec: [3, 2.5, 2], warnMin: 1.0, safe: [.40, .35, .30],
    dmg: { base: [2, 1.5, 1], weak: [3, 2.5, 2], special: [5, 4, 3] }, final: { at: 8, base: .75, weak: 1, special: 1.5, slow: 1.3 }, w: [250, 310, 330], h: 150, y: [182, 176, 172], droneY: 300 };
  const rng = s => { let x = (s >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const R = (r, a, b) => a + r() * (b - a);
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

  /* ---------- 위험물(해석식: 시간 τ에서 위치가 바로 나옴 → 그림 · 판정 · 검증이 같은 값) ---------- */
  const at = (z, t) => { const u = t - z.t0; return [z.x + z.vx * u, z.y + z.vy * u + .5 * z.ay * u * u]; };
  const HZ = (k, t0, t1, x, y, vx, vy, ay, w, h, o) => Object.assign({ k, t0, t1, x, y, vx, vy, ay, w, h, low: false }, o || {});
  /* 위에서 떨어짐: 바닥에 닿는 순간 끝 */
  const fall = (k, x, y0, t0, vy, ay, w, h, o) => { const d = G - h / 2 - y0, a = .5 * ay, tau = a ? (-vy + Math.sqrt(vy * vy + 4 * a * d)) / (2 * a) : d / vy; return HZ(k, t0, t0 + tau, x, y0, 0, vy, ay, w, h, o); };
  /* 포물선으로 던져 x1에 T초 뒤 떨어짐 */
  const lob = (k, x0, y0, x1, t0, T, ay, w, h, o) => { const yEnd = G - h / 2, vy = (yEnd - y0 - .5 * ay * T * T) / T; return HZ(k, t0, t0 + T, x0, y0, (x1 - x0) / T, vy, ay, w, h, o); };
  /* 곧은 선(바닥이나 화면 밖에서 끝) */
  const line = (k, x0, y0, vx, vy, t0, w, h, o) => { let T = 9; if (vy > 0) T = Math.min(T, (G - h / 2 - y0) / vy); if (vx > 0) T = Math.min(T, (W + 60 - x0) / vx); if (vx < 0) T = Math.min(T, (-60 - x0) / vx); if (vy < 0) T = Math.min(T, (-60 - y0) / vy); return HZ(k, t0, t0 + Math.max(.05, T), x0, y0, vx, vy, 0, w, h, o); };
  const ground = (k, x, w, h, t0, t1, o) => HZ(k, t0, t1, x, G - h / 2, 0, 0, 0, w, h, o);
  const runner = (k, x0, vx, w, h, t0, o) => { const T = vx > 0 ? (W + 60 - x0) / vx : (-60 - x0) / vx; return HZ(k, t0, t0 + T, x0, G - h / 2, vx, 0, 0, w, h, Object.assign({ low: h <= 34 }, o)); };
  const WN = (k, t0, t1, x, w, o) => Object.assign({ k, t0, t1, x, w }, o || {});

  /* ---------- 패턴 21 ---------- */
  /* c = { r, px, bx, by, m(속도 배율), wm(경고 배율), ph } → { dur, hz, wn, moves, say, big, low } (시간은 패턴 시작 기준) */
  const lanes = n => Array.from({ length: n }, (_, i) => XMIN + (i + .5) * (XMAX - XMIN) / n);
  const sideOf = (c, prefer) => { const s = c.px < W / 2 ? 1 : -1; return c.r() < (prefer == null ? .75 : prefer) ? s : -s; };   /* 1 = 오른쪽(플레이어가 왼쪽일 때) */
  const regionX = (s, frac) => s > 0 ? [XMAX - (XMAX - XMIN) * frac, XMAX] : [XMIN, XMIN + (XMAX - XMIN) * frac];
  const P = {};
  const def = (id, ph, w, o, gen) => { P[id] = Object.assign({ id, ph, w, gen, big: false, low: false, light: false, main: true }, o); };
  /* P1 평온 */
  def('p1_drop', 1, 3, { name: '보고서 낙하' }, c => { const L = lanes(6), n = c.r() < .5 ? 2 : 3, pl = Math.floor((clamp(c.px, XMIN, XMAX - 1) - XMIN) / ((XMAX - XMIN) / 6));
    let cand = L.map((x, i) => i).filter(i => Math.abs(i - pl) !== 0 || c.r() < .5); const sel = []; while (sel.length < n && cand.length) { const i = pick(c.r, cand); sel.push(i); cand = cand.filter(j => Math.abs(j - i) > 1); }
    const hz = [], wn = [], wt = 1.2 * c.wm; sel.forEach((li, i) => { const t = wt + i * .35; wn.push(WN('zone', 0, t + .5, L[li], 118)); [-26, 26].forEach(d => hz.push(fall('report', L[li] + d, -40, t, 300 * c.m, 700, 40, 30))); });
    return { dur: wt + n * .35 + .8, hz, wn, say: '보고서 몇 장이면 금방 끝날 걸세!' }; });
  def('p1_stamp', 1, 2, { name: '결재 도장 강타', big: true }, c => { const x = clamp(c.px + R(c.r, -24, 24), XMIN + 50, XMAX - 50), wt = 1.6 * c.wm;
    return { dur: wt + .6, hz: [ground('stamp', x, 104, 96, wt + .02, wt + .38)], wn: [WN('circle', 0, wt, x, 120)], say: '결재 도장이다!' }; });
  def('p1_fan', 1, 3, { name: '부채꼴 서류' }, c => { const n = 3 + Math.floor(c.r() * 3), wt = 1.0 * c.wm, sp = 240 * c.m, gap = 150, base = clamp(c.px + R(c.r, -60, 60), XMIN + 60, XMAX - 60), y0 = c.by + 50;
    const hz = [], wn = []; for (let i = 0; i < n; i++) { const tx = clamp(base + (i - (n - 1) / 2) * gap, XMIN, XMAX), dx = tx - c.bx, dy = G - 14 - y0, L = Math.hypot(dx, dy); hz.push(line('paper', c.bx, y0, dx / L * sp, dy / L * sp, wt + i * .06, 34, 24)); wn.push(WN('ray', 0, wt, tx, 30, { x0: c.bx, y0 })); }
    return { dur: wt + 2.2, hz, wn }; });
  def('p1_staple', 1, 2, { name: '스테이플러 투척' }, c => { const n = c.r() < .5 ? 2 : 3, wt = 1.1 * c.wm, T = .85 / c.m, xs = []; let tries = 0;
    while (xs.length < n && tries++ < 50) { const x = clamp(xs.length ? R(c.r, XMIN + 40, XMAX - 40) : c.px + R(c.r, -40, 40), XMIN + 30, XMAX - 30); if (xs.every(y => Math.abs(y - x) > 170)) xs.push(x); }
    const hz = [], wn = []; xs.forEach((x, i) => { const t = wt + i * .35; hz.push(lob('stapler', c.bx, c.by + 30, x, t, T, 900, 30, 16)); hz.push(ground('staple', x, 54, 22, t + T, t + T + .25)); wn.push(WN('mark', 0, t + T, x, 56)); });
    return { dur: wt + n * .35 + T + .5, hz, wn, say: '스테이플러 받게!' }; });
  def('p1_coffee', 1, 2, { name: '커피잔 투척' }, c => { const n = c.r() < .55 ? 1 : 2, wt = 1.1 * c.wm, T = .9 / c.m, xs = [clamp(c.px + R(c.r, -30, 30), XMIN + 60, XMAX - 60)];
    if (n > 1) { const x2 = clamp(xs[0] + (c.r() < .5 ? -1 : 1) * R(c.r, 230, 320), XMIN + 60, XMAX - 60); if (Math.abs(x2 - xs[0]) > 200) xs.push(x2); }
    const hz = [], wn = []; xs.forEach((x, i) => { const t = wt + i * .5; hz.push(lob('cup', c.bx, c.by + 30, x, t, T, 900, 20, 22)); hz.push(ground('puddle', x, 112, 20, t + T, t + T + 1.0)); wn.push(WN('mark', 0, t + T, x, 112, { cup: 1 })); });
    return { dur: wt + (xs.length - 1) * .5 + T + 1.2, hz, wn, say: '커피 한 잔 하겠나?' }; });
  def('p1_sweep', 1, 2, { name: '이동식 업무 투하', big: true }, c => { const s = sideOf(c, .2), [a, b] = regionX(s, .45), wt = 1.2 * c.wm, x0 = s > 0 ? b - 20 : a + 20, x1 = s > 0 ? a + 30 : b - 30, T = 2.0 / c.m, n = 8;
    const hz = [], wn = [WN('zone', 0, wt + T, (a + b) / 2, b - a, { arrow: -s })]; for (let i = 0; i < n; i++) { const u = i / (n - 1), x = x0 + (x1 - x0) * u; hz.push(fall('report', x, c.by + 50, wt + u * T, 120 * c.m, 800, 40, 30)); }
    return { dur: wt + T + .9, hz, wn, moves: [{ t0: 0, t1: wt, x1: x0, y1: c.by }, { t0: wt, t1: wt + T, x1, y1: c.by }] }; });
  def('p1_meet', 1, 2, { name: '회의 알림' }, c => { const s = sideOf(c, .25), n = 5, hz = [], wn = [], wt = 1.0 * c.wm, gap = .45 / c.m;
    /* 가장자리에서 가운데로 차례로 울림: 하나가 끝난 뒤 다음이 울리므로 지나간 자리로 돌아가면 안전 */
    for (let i = 0; i < n; i++) { const x = s > 0 ? XMAX - 50 - i * 110 : XMIN + 50 + i * 110, t = i * gap; wn.push(WN('mark', t, t + wt, x, 54, { bell: 1 })); hz.push(ground('meet', x, 46, 46, t + wt, t + wt + .33)); }
    return { dur: (n - 1) * gap + wt + .6, hz, wn, say: '회의 시작 5분 전이네!' }; });
  /* P2 한계 */
  def('p2_copier', 2, 3, { name: '복사기 연속 출력', big: true }, c => { const s = sideOf(c, .2), [a, b] = regionX(s, .42), wt = 1.2 * c.wm, n = 8, hz = [], T = 1.6, ox = c.bx + (s > 0 ? 120 : -120), oy = c.by + 20;
    for (let i = 0; i < n; i++) { const x = a + 24 + (b - a - 48) * ((i * 5 + 2) % n) / (n - 1); hz.push(lob('copy', ox, oy, x, wt + i * T / n, .9 / c.m, 800, 26, 18)); }
    return { dur: wt + T + 1.1, hz, wn: [WN('zone', 0, wt + T + .9, (a + b) / 2, b - a)], say: '수정본! 다시 작성해!' }; });
  def('p2_missile', 2, 2, { name: '서류 미사일', light: true }, c => { const n = c.lite ? 1 : 2, hz = [], wn = [], sp = 380 * c.m, wt = .95 * c.wm + .1;
    for (let i = 0; i < n; i++) { const tx = clamp(i === 0 ? c.px : c.px + (c.px < W / 2 ? 1 : -1) * R(c.r, 190, 260), XMIN + 30, XMAX - 30), lt = i * .8, y0 = c.by + 30, dx = tx - c.bx, dy = G - 12 - y0, L = Math.hypot(dx, dy);
      wn.push(WN('ray', lt, lt + wt, tx, 40, { x0: c.bx, y0, lock: 1 })); const m = line('missile', c.bx, y0, dx / L * sp, dy / L * sp, lt + wt, 34, 18); hz.push(m); hz.push(ground('boom', tx, 70, 40, m.t1, m.t1 + .25)); }
    return { dur: (n - 1) * .8 + wt + 1.6, hz, wn, say: '긴급 결재다!' }; });
  def('p2_drone', 2, 2, { name: '업무용 드론', light: true }, c => { const n = c.lite ? 1 : 2, hz = [], wn = [], drones = [], wt = 1.2 * c.wm; let xs = [clamp(c.px + R(c.r, -30, 30), XMIN + 40, XMAX - 40)];
    if (n > 1) xs.push(clamp(xs[0] + (c.r() < .5 ? -1 : 1) * R(c.r, 220, 300), XMIN + 40, XMAX - 40)); if (n > 1 && Math.abs(xs[1] - xs[0]) < 180) xs = [xs[0]];
    xs.forEach((x, i) => { const t = .5 + i * .6; drones.push({ x, t0: 0, ta: t, td: t + wt, t1: t + wt + .6, from: x < W / 2 ? -40 : W + 40 }); wn.push(WN('zone', t, t + wt, x, 76)); hz.push(fall('stack', x, BOSS.droneY, t + wt, 100 * c.m, 900, 46, 36)); });
    return { dur: .5 + (xs.length - 1) * .6 + wt + 1.1, hz, wn, drones, say: '드론! 서류 배달이다!' }; });
  def('p2_stamp2', 2, 2, { name: '결재 도장 2연타', big: true }, c => { const x1 = clamp(c.px, XMIN + 50, XMAX - 50), d = c.px < W / 2 ? 1 : -1, x2 = clamp(x1 + d * R(c.r, 200, 240), XMIN + 50, XMAX - 50), wt = 1.6 * c.wm;
    return { dur: wt + 1.4, hz: [ground('stamp', x1, 104, 96, wt + .02, wt + .38), ground('stamp', x2, 104, 96, wt + .82, wt + 1.18)], wn: [WN('circle', 0, wt, x1, 120), WN('circle', .8, wt + .8, x2, 120)], say: '이것도! 저것도! 결재!' }; });
  def('p2_charge', 2, 1, { name: '책상 돌진', big: true }, c => { const s = sideOf(c, .15), [a, b] = regionX(s, .55), x0 = s > 0 ? XMAX + 40 : XMIN - 40, x1 = s > 0 ? a + 60 : b - 60, pre = .9, wt = 1.5 * c.wm, sp = 460 * c.m, T = Math.abs(x1 - x0) / sp, y = G - 80, dw = BOSS.w[1] - 40;
    const hz = [HZ('desk', pre + wt, pre + wt + T, x0, y + 30, (x1 - x0) / T, 0, 0, dw, 100)];
    return { dur: pre + wt + T + 1.0, hz, wn: [WN('zone', pre, pre + wt + T, (a + b) / 2, b - a, { arrow: -s })], moves: [{ t0: 0, t1: pre, x1: x0, y1: c.by }, { t0: pre, t1: pre + wt, x1: x0, y1: y }, { t0: pre + wt, t1: pre + wt + T, x1, y1: y }, { t0: pre + wt + T, t1: pre + wt + T + .9, x1, y1: c.by }], say: '비켜라! 결재 들어간다!' }; });
  def('p2_printer', 2, 2, { name: '프린터 지면 공격', low: true }, c => { const s = c.r() < .5 ? 1 : -1, wt = 1.1 * c.wm, x0 = s > 0 ? -40 : W + 40;
    return { dur: wt + (W + 80) / (300 * c.m) + .3, hz: [runner('printer', x0, s * 300 * c.m, 60, 30, wt)], wn: [WN('jump', 0, wt + .4, s > 0 ? 70 : W - 70, 80, { dir: s })], say: '프린터 출동!' }; });
  def('p2_wave', 2, 2, { name: '수정 요청 파동', low: true }, c => { const x = clamp(c.bx, XMIN + 80, XMAX - 80), wt = 1.5 * c.wm, sp = 250 * c.m;
    return { dur: wt + Math.max(x - XMIN, XMAX - x) / sp + .6, hz: [ground('stamp', x, 104, 96, wt + .02, wt + .38), runner('wave', x - 40 - sp * .35, -sp, 36, 28, wt + .45, { grow: .35 }), runner('wave', x + 40 + sp * .35, sp, 36, 28, wt + .45, { grow: .35 })], wn: [WN('circle', 0, wt, x, 120), WN('jump', 0, wt + .4, x, 80)], say: '수정 요청이다!' }; });
  /* P3 분노 */
  def('p3_tornado', 3, 2, { name: '서류 회오리' }, c => { const s = sideOf(c, .7), w = (XMAX - XMIN) * .22, x0 = s > 0 ? XMAX - w / 2 : XMIN + w / 2, wt = 1.2 * c.wm, T = 3.4, vx = -s * 85 * c.m;
    return { dur: wt + T + .4, hz: [HZ('tornado', wt, wt + T, x0, G - 120, vx, 0, 0, w - 24, 240)], wn: [WN('zone', 0, wt, x0, w, { arrow: -s })], say: '서류 회오리다!' }; });
  def('p3_barrage', 3, 2, { name: '초과근무 탄막', big: true }, c => { const n = 9 + Math.floor(c.r() * 3), wt = 1.2 * c.wm, sp = 200 * c.m, y0 = c.by + 30, off = R(c.r, -.06, .06), hz = [], rings = c.r() < .5 ? 2 : 1;
    for (let k = 0; k < rings; k++) for (let i = 0; i < n; i++) { const a = .3 + (Math.PI - .6) * (i + (k ? .5 : 0)) / (n - 1) + off; if (a > Math.PI - .25) continue; hz.push(line('bullet', c.bx, y0, Math.cos(a) * sp, Math.sin(a) * sp, wt + k * .9, 20, 16)); }
    return { dur: wt + .9 * (rings - 1) + 2.4, hz, wn: [WN('ring', 0, wt, c.bx, 140, { y: y0 })], say: '오늘 안에 전부 처리해!!' }; });
  def('p3_stamp3', 3, 2, { name: '긴급 결재 3연타', big: true }, c => { const d = c.px < W / 2 ? 1 : -1, x1 = clamp(c.px, XMIN + 50, XMAX - 50), x2 = clamp(x1 + d * 190, XMIN + 50, XMAX - 50), x3 = clamp(x1 - d * 170, XMIN + 50, XMAX - 50), wt = 1.5 * c.wm;
    const xs = [x1, x2, x3]; return { dur: wt + 1.4 + .5, hz: xs.map((x, i) => ground('stamp', x, 104, 96, wt + i * .7 + .02, wt + i * .7 + .38)), wn: xs.map((x, i) => WN('circle', i * .7, wt + i * .7, x, 120)), say: '긴급! 긴급! 긴급!' }; });
  def('p3_overload', 3, 2, { name: '복사기 과부하', big: true }, c => { const s = sideOf(c, .2), [a, b] = regionX(s, .45), wt = 1.2 * c.wm, n = 12, T = 1.8, ox = c.bx + (s > 0 ? 130 : -130), oy = c.by + 20, hz = [];
    for (let i = 0; i < n; i++) { const x = a + 22 + (b - a - 44) * ((i * 7 + 3) % n) / (n - 1); hz.push(lob('copy', ox, oy, x, wt + i * T / n, .85 / c.m, 800, 26, 18)); }
    return { dur: wt + T + 1.1, hz, wn: [WN('zone', 0, wt + T + .9, (a + b) / 2, b - a)], say: '복사기! 전부 출력해!!' }; });
  def('p3_dronebomb', 3, 2, { name: '드론 폭격', light: true }, c => { const n = c.lite ? 1 : 2, xs = [], hz = [], wn = [], drones = [], wt = 1.2 * c.wm; const s = c.r() < .5 ? 1 : -1;
    const x1 = clamp(c.px + R(c.r, -20, 20), XMIN + 50, XMAX - 50); xs.push(x1); if (n > 1) { const x2 = clamp(x1 + s * R(c.r, 230, 300), XMIN + 50, XMAX - 50); if (Math.abs(x2 - x1) > 190) xs.push(x2); }
    xs.sort((p, q) => p - q).forEach((x, i) => { const t = .4 + i * .7; drones.push({ x, t0: 0, ta: t, td: t + wt, t1: t + wt + .6, from: i ? W + 40 : -40, bomb: 1 }); wn.push(WN('zone', t, t + wt, x, 96, { bomb: 1 })); const f = fall('bomb', x, BOSS.droneY, t + wt, 80 * c.m, 1000, 24, 24); hz.push(f, ground('boom', x, 92, 46, f.t1, f.t1 + .3)); });
    return { dur: .4 + (xs.length - 1) * .7 + wt + 1.2, hz, wn, drones, say: '전 직원 긴급 업무 소집이다!' }; });
  def('p3_beam', 3, 2, { name: '결재 스캔 빔', light: true }, c => { const n = c.lite ? 1 : 2, hz = [], wn = [], wt = 1.6 * c.wm; const xs = [clamp(c.px, XMIN + 40, XMAX - 40)];
    if (n > 1) xs.push(clamp(xs[0] + (c.px < W / 2 ? 1 : -1) * R(c.r, 220, 280), XMIN + 40, XMAX - 40));
    xs.forEach((x, i) => { const t = i * .9; wn.push(WN('beam', t, t + wt, x, 60)); hz.push(HZ('beam', t + wt, t + wt + .55, x, (c.by + 70 + G) / 2, 0, 0, 0, 50, G - c.by - 70)); });
    return { dur: (xs.length - 1) * .9 + wt + .8, hz, wn, say: '결재 스캔 시작!' }; });
  def('p3_protocol', 3, 1, { name: '초과근무 프로토콜', big: true, ult: true }, c => { const hz = [], wn = [WN('big', 0, 2.0, W / 2, W)], L = lanes(6), m = c.m, px = c.px;
    const far = L.map((x, i) => i).sort((p, q) => Math.abs(L[q] - px) - Math.abs(L[p] - px)).slice(0, 2);
    far.forEach((li, i) => { const t = 2.0 + 1.0 * c.wm + i * .35; wn.push(WN('zone', 2.0, t + .4, L[li], 118)); hz.push(fall('report', L[li], -40, t, 300 * m, 700, 44, 30)); });
    const sx = clamp(px, XMIN + 50, XMAX - 50), st = 3.2, swt = 1.5 * c.wm; wn.push(WN('circle', st, st + swt, sx, 120)); hz.push(ground('stamp', sx, 104, 96, st + swt + .02, st + swt + .38));
    const bt = st + swt + .7, bw = 1.1 * c.wm, y0 = c.by + 30; wn.push(WN('ring', bt, bt + bw, c.bx, 140, { y: y0 }));
    for (let i = 0; i < 7; i++) { const a = .35 + (Math.PI - .7) * i / 6; hz.push(line('bullet', c.bx, y0, Math.cos(a) * 190 * m, Math.sin(a) * 190 * m, bt + bw, 20, 16)); }
    const et = bt + bw + 1.5, bx2 = clamp(px + (px < W / 2 ? 1 : -1) * 120, XMIN + 40, XMAX - 40), ewt = 1.7 * c.wm; wn.push(WN('beam', et, et + ewt, bx2, 60)); hz.push(HZ('beam', et + ewt, et + ewt + .55, bx2, (c.by + 70 + G) / 2, 0, 0, 0, 50, G - c.by - 70));
    return { dur: et + ewt + 1.0, hz, wn, say: '좋아! 초과근무 프로토콜 발동이다!!', weak: 3 }; });
  const SET = 2;
  const IDS = Object.keys(P), BY = [1, 2, 3].map(p => IDS.filter(i => P[i].ph === p));
  const SECOND = { 2: ['p2_missile', 'p2_drone'], 3: ['p3_dronebomb', 'p3_beam'] };

  /* ---------- 안전 공간 검증(가상 1차원 땅 · 6px 칸 · 1/30초) ---------- */
  const CELL = 6, NC = Math.floor((XMAX - XMIN) / CELL) + 1, DT = 1 / 30;
  const PB = () => [G - PL.hbH, G];   /* 서 있는 플레이어 판정 세로 범위 */
  function occ(hz, t, margin) {   /* 시간 t에 서 있으면 맞는 칸 표시(낮은 것 제외) */
    const o = new Uint8Array(NC), [y0, y1] = PB(), hw = PL.hbW / 2 + margin;
    for (const z of hz) { if (z.low || t < z.t0 - .001 || t > z.t1 + .001) continue;
      for (const tt of [t - DT / 2, t, t + DT / 2]) { if (tt < z.t0 || tt > z.t1) continue; const [x, y] = at(z, tt); if (y + z.h / 2 < y0 || y - z.h / 2 > y1) continue;
        const a = Math.max(0, Math.floor((x - z.w / 2 - hw - XMIN) / CELL)), b = Math.min(NC - 1, Math.ceil((x + z.w / 2 + hw - XMIN) / CELL)); for (let i = a; i <= b; i++) o[i] = 1; } }
    return o; }
  /* px0에서 시작, react초 동안 가만히, 이후 v px/s로 땅 위만 이동 → 끝까지 안 맞는 길이 있는가 + 자유 공간 비율 */
  function validate(hz, px0, o) {
    o = o || {}; const v = o.v || 180, react = o.react == null ? .25 : o.react, safeMin = o.safe || 0, margin = o.margin == null ? 4 : o.margin;
    const end = Math.max(0, ...hz.map(z => z.t1)) + .05, step = Math.max(1, Math.round(v * DT / CELL));
    let cur = new Uint8Array(NC); cur[clamp(Math.round((px0 - XMIN) / CELL), 0, NC - 1)] = 1; let minFree = 1, minRun = NC, worst = 0;
    for (let t = 0; t <= end; t += DT) {
      const oc = occ(hz, t, margin), nx = new Uint8Array(NC), mv = t < react ? 0 : step;
      for (let i = 0; i < NC; i++) if (cur[i]) for (let j = Math.max(0, i - mv); j <= Math.min(NC - 1, i + mv); j++) nx[j] = 1;
      let any = 0, free = 0; for (let i = 0; i < NC; i++) { if (oc[i]) nx[i] = 0; if (nx[i]) any = 1; if (!oc[i]) free++; }
      const ff = free / NC; if (ff < minFree) { minFree = ff; worst = t; }
      /* 갈 수 있는 칸이 들어 있는 '빈 땅 한 구간'의 가장 넓은 폭(위험물이 땅에 있을 때만) */
      if (any && free < NC) { let best = 0, run = 0, has = 0; for (let i = 0; i <= NC; i++) { if (i < NC && !oc[i]) { run++; if (nx[i]) has = 1; } else { if (has) best = Math.max(best, run); run = 0; has = 0; } } minRun = Math.min(minRun, best); }
      if (!any) return { ok: false, why: 'trap', t: +t.toFixed(2), minFree };
      cur = nx; }
    /* 낮은 위험물(점프로 넘기): 같은 곳을 1초 안에 두 번 지나가면 안 됨 */
    const lows = hz.filter(z => z.low); for (let i = 0; i < lows.length; i++) for (let j = i + 1; j < lows.length; j++) { const a = lows[i], b = lows[j]; for (let x = XMIN; x <= XMAX; x += 30) { const ta = a.vx ? (x - a.x) / a.vx + a.t0 : null, tb = b.vx ? (x - b.x) / b.vx + b.t0 : null; if (ta != null && tb != null && ta >= a.t0 && tb >= b.t0 && Math.abs(ta - tb) < 1.0 && Math.abs(ta - tb) > 0.02) return { ok: false, why: 'lowGap', minFree }; } }
    if (minFree < safeMin) return { ok: false, why: 'space', minFree, t: worst };
    if (minRun * CELL < PL.hbW * 2.5) return { ok: false, why: 'narrow', minFree, run: minRun * CELL };
    return { ok: true, minFree, run: minRun * CELL, needJump: lows.length > 0 }; }

  /* 패턴 하나(+보조) 만들기 · 검증 · 실패 시 바꿔 보기 · 그래도 안 되면 검증된 기본 패턴 */
  function plan(F, id, sec) {
    const ph = F.phase, base = { px: F.pl.x, bx: F.boss.x, by: F.boss.baseY, m: BOSS.speed[ph - 1] * (F.relax ? .9 : 1), wm: F.relax ? 1.15 : 1, ph };
    let tries = 0, res = null;
    for (; tries < 8 && !res; tries++) {
      const r = rng(F.seedN()), c = Object.assign({ r }, base); if (tries >= 4) c.m *= .9;
      const A = P[id].gen(c); let hz = A.hz.slice(), wn = A.wn.slice(), drones = (A.drones || []).slice(), combo = id;
      if (sec && tries < 6) { const off = .6 + r() * .5, B = P[sec].gen(Object.assign({}, c, { r, lite: true }));
        B.hz.forEach(z => { z.t0 += off; z.t1 += off; }); B.wn.forEach(w => { w.t0 += off; w.t1 += off; }); (B.drones || []).forEach(d => { d.t0 += off; d.t1 += off; d.ta += off; d.td += off; });
        hz = hz.concat(B.hz); wn = wn.concat(B.wn); drones = drones.concat(B.drones || []); A.dur = Math.max(A.dur, B.dur + off); combo = id + '+' + sec; }
      const v = validate(F.carry && F.carry.length ? hz.concat(F.carry) : hz, F.pl.x, { safe: BOSS.safe[ph - 1] * (P[id].ult ? .8 : 1) });   /* 앞 공격에서 남은 위험물도 함께 검증 */
      if (v.ok) res = Object.assign({}, A, { id, combo, hz, wn, drones, v, tries: tries + 1 }); else F.stats.reject[v.why] = (F.stats.reject[v.why] || 0) + 1;
    }
    if (!res) { F.stats.fallback++; const c = Object.assign({ r: rng(F.seedN()) }, base, { m: base.m * .9 }); const A = P.p1_stamp.gen(c);   /* 검증된 기본 패턴: 도장 한 번(경고 1.6초) */
      const v = validate(A.hz, F.pl.x, { safe: 0 }); res = Object.assign({}, A, { id: 'fallback', combo: 'fallback', v, tries }); if (!v.ok) F.stats.unsafe++; }
    return res; }

  /* ---------- 대사 ---------- */
  const LINES = {
    intro: [['boss', '어이, 자네! 벌써 퇴근하려고?'], ['boss', '아직 처리할 업무가 조금 남았네.'], ['boss', '이것부터 끝내고 가게!'], ['me', '지부장님... 오늘은 꼭 퇴근하겠습니다!']],
    p1: ['허허, 아직 퇴근은 안 되네!', '보고서 몇 장이면 금방 끝날 걸세!'], p2in: ['흠... 아직도 버티는 건가?', '좋다! 업무량을 조금 더 늘려주지!'], p2hit: ['이게 대체 무슨 짓인가!'], p2out: ['으으... 내 책상이...!'],
    p3in: ['이 정도까지 하고도 퇴근하겠다고?!', '좋아! 초과근무 프로토콜 발동이다!!'], p3: ['오늘 안에 전부 처리해!!', '전 직원 긴급 업무 소집이다!'],
    fin: { 8: '잠깐... 왜 출력이 안 되는 거지?!', 6: '발사 장치가...!', 4: '복사기! 복사기 다시 켜!!', 3: '흔들... 흔들린다...!', 2: '경고등이 왜 켜져?!', 1: '알았어! 알았다고!' },
    defeat: ['그래... 오늘은 먼저 퇴근하게...', '내일은... 조금 일찍 오게...'], meWin: '지부장님, 퇴근하겠습니다!', lose: ['허허, 오늘도 야근이군!', '아직 업무가 남았네!', '퇴근은 내일 생각하게!'], weak: '으윽, 과열이다!' };

  /* ---------- 전투 ---------- */
  function create(seed, o) {
    o = o || {}; const r = rng(seed), F = { seed, relax: !!o.relax, t: 0, status: 'intro', introT: 0, introDur: 6.0, phase: 1, hp: BOSS.maxHp * 100, ev: [], stats: { fallback: 0, unsafe: 0, reject: {}, pats: {}, combos: {}, hits: 0, shots: 0, taken: 0, weakHits: 0, bombHits: 0, cups: 0, blocked: 0 },
      pl: { x: W * .2, y: G, vx: 0, vy: 0, ground: true, face: 1, hp: PL.maxHp, inv: 0, roll: 0, rollCd: 0, fireCd: 0, bombs: PL.bombs, hitT: 0, shootT: 0, up: false, anim: 'idle', landT: 0 },
      boss: { x: W / 2, y: -160, baseY: BOSS.y[0], tx: W / 2, state: 'intro', st: 0, pat: null, patT: 0, weakT: 0, hitT: 0, ex: 'smile', last: [], over: 0, fin: 0, recT: 0, moveT: 0 },
      shots: [], bombs: [], cups: [], hz: [], wn: [], drones: [], trans: 0, transDur: 3, defT: 0, n: 0 };
    if (o.hp) { F.hp = Math.round(o.hp * 100); F.phase = o.hp < BOSS.cut[1] ? 3 : o.hp < BOSS.cut[0] ? 2 : 1; F.boss.baseY = BOSS.y[F.phase - 1]; F.boss.fin = [1, 2, 3, 4, 6, 8].find(k => F.hp <= k * 100) || 0; }
    if (o.god) F.god = 1;
    let sn = 0; F.seedN = () => (seed * 2654435761 + (++sn) * 40503) >>> 0;
    const emit = (type, d) => F.ev.push(Object.assign({ type, t: F.t }, d));
    F.emit = emit;
    const hpF = () => F.hp / 100;
    const bw = () => BOSS.w[F.phase - 1], weakRect = () => [F.boss.x, F.boss.y + 28, 64, 36];
    /* 맞는 곳 = 그림: 책상 몸체 + 머리(얼굴 그림 위치) */
    const bossRect = () => [F.boss.x, F.boss.y + 32, bw() - 30, 86], headRect = () => [F.boss.x, F.boss.y - 62, 96, 104];
    const hit = (a, b) => Math.abs(a[0] - b[0]) * 2 < a[2] + b[2] && Math.abs(a[1] - b[1]) * 2 < a[3] + b[3];
    const plRect = () => [F.pl.x, F.pl.y - PL.hbH / 2, PL.hbW, PL.hbH];
    const vulnerable = () => F.status === 'fight' && F.boss.state === 'rec';   /* 패턴 뒤 빈틈(반격 3/2.5/2초)에만 피해, 그 밖에는 서류철 방어 */
    F.skipIntro = () => { if (F.status === 'intro' && F.introT > .4) F.introT = F.introDur; };
    function damage(kind, x, y) {
      if (!(kind === 'special' ? F.status === 'fight' : vulnerable()) || F.hp <= 0) { F.stats.blocked = (F.stats.blocked || 0) + 1; emit('block', { x, y, kind }); return false; }
      const fin = F.hp <= BOSS.final.at * 100; let d = fin ? BOSS.final[kind] : BOSS.dmg[kind][F.phase - 1]; d = Math.round(d * 100);
      const before = F.hp; F.hp = Math.max(0, F.hp - d); F.boss.hitT = .14; emit('bossHit', { kind, x, y, d: d / 100, hp: F.hp / 100 });
      if (kind === 'weak') F.stats.weakHits++; if (kind === 'special') F.stats.bombHits++;
      for (const k of [8, 6, 4, 3, 2, 1]) if (before > k * 100 && F.hp <= k * 100) { F.boss.fin = k; emit('fin', { k, line: LINES.fin[k] }); }
      if (F.phase === 2 && r() < .06) emit('line', { who: 'boss', s: LINES.p2hit[0] });
      if (F.hp <= 0) { F.status = 'defeat'; F.defT = 0; F.hz = []; F.wn = []; F.drones = []; F.boss.pat = null; emit('defeat', {}); return; }
      const next = F.phase === 1 && F.hp < BOSS.cut[0] * 100 ? 2 : F.phase === 2 && F.hp < BOSS.cut[1] * 100 ? 3 : 0;
      if (next) { F.status = 'trans'; F.trans = 0; F.phase = next; F.boss.pat = null; F.boss.weakT = 0; F.boss.baseY = BOSS.y[next - 1]; for (const z of F.hz) z.fade = 1; F.hz = []; F.wn = []; F.drones = [];
        /* 비서가 커피 한 잔을 놓고 감(주우면 정신력 +1, 안 주워도 됨 — 숨은 미션 '커피는 사양합니다') */
        if (F.pl.hp < PL.maxHp) { const cx = F.pl.x < W / 2 ? W * .64 : W * .36; F.cups.push({ x: cx, t: 0, life: 9 }); emit('cup', { x: cx }); } emit('phase', { n: next, lines: next === 2 ? LINES.p2in : LINES.p3in, out: next === 3 ? LINES.p2out[0] : null }); } }
    function choose() {
      const ph = F.phase, last = F.boss.last, nearCut = ph < 3 && F.hp < (BOSS.cut[ph - 1] + 4) * 100;
      let ids = BY[ph - 1].filter(i => !(last.length >= 2 && last[last.length - 1] === i && last[last.length - 2] === i) && !(nearCut && P[i].big && P[i].ult) && !(F.hp <= 300 && P[i].ult) && !(P[i].ult && F.boss.setLeft < SET));
      if (ph > 1) ids = ids.filter(i => !P[i].light || r() < .5);
      let s = 0; for (const i of ids) s += P[i].w * (last[last.length - 1] === i ? .35 : 1); let v = r() * s, id = ids[0]; for (const i of ids) { v -= P[i].w * (last[last.length - 1] === i ? .35 : 1); if (v <= 0) { id = i; break; } }
      let sec = null; if (ph > 1 && !P[id].low && !P[id].light && !P[id].ult && id !== 'p2_charge' && r() < (ph === 2 ? .4 : .3)) sec = pick(r, SECOND[ph]);
      return [id, sec]; }
    function startPattern() {
      const t0 = F.t, left = F.hz.filter(z => z.t1 > t0 + .02); F.carry = left.map(z => Object.assign({}, z, { t0: z.t0 - t0, t1: z.t1 - t0 }));
      const [id, sec] = choose(), A = plan(F, id, sec); F.boss.pat = A; F.boss.patT = 0; F.boss.last.push(id); if (F.boss.last.length > 4) F.boss.last.shift();
      F.stats.pats[A.id] = (F.stats.pats[A.id] || 0) + 1; F.stats.combos[A.combo] = (F.stats.combos[A.combo] || 0) + 1;
      F.hz = left.concat(A.hz.map(z => Object.assign({}, z, { t0: z.t0 + t0, t1: z.t1 + t0 }))); F.wn = A.wn.map(w => Object.assign({}, w, { t0: w.t0 + t0, t1: w.t1 + t0 })); F.drones = (A.drones || []).map(d => Object.assign({}, d, { t0: d.t0 + t0, t1: d.t1 + t0, ta: d.ta + t0, td: d.td + t0 }));
      F.boss.moves = (A.moves || []).map(m => Object.assign({}, m, { t0: m.t0 + t0, t1: m.t1 + t0 }));
      F.boss.state = 'attack'; F.boss.ex = F.phase === 1 ? 'point' : F.phase === 2 ? 'angry' : 'rage';
      emit('pattern', { id: A.id, combo: A.combo, name: (P[A.id] || {}).name || '기본 업무', say: A.say, big: !!(P[A.id] || {}).big, ult: !!(P[A.id] || {}).ult, needJump: !!(A.v && A.v.needJump) }); }
    function bossStep(dt) {
      const B = F.boss; B.hitT = Math.max(0, B.hitT - dt); B.weakT = Math.max(0, B.weakT - dt);
      if (B.moves && B.moves.length) { const m = B.moves.find(m => F.t >= m.t0 && F.t <= m.t1); if (m) { if (m.x0 == null) { m.x0 = B.x; m.y0 = B.y; } const u = (F.t - m.t0) / Math.max(.001, m.t1 - m.t0); B.x = m.x0 + (m.x1 - m.x0) * u; B.y = m.y0 + (m.y1 - m.y0) * u; return; } }
      B.x += (B.tx - B.x) * Math.min(1, dt * 2.4); B.y += (B.baseY + Math.sin(F.t * 1.3) * 6 - B.y) * Math.min(1, dt * 3); }
    function fight(dt) {
      const B = F.boss;
      if (B.state === 'attack') { B.patT += dt; if (B.patT >= B.pat.dur) { const P0 = P[B.pat.id] || {}; if (P0.big) B.setBig = 1;
          /* 공격 2번이 한 세트, 세트가 끝나야 빈틈(반격 시간). 필살기는 그 자체로 한 세트 */
          if (!P0.ult && --B.setLeft > 0) { B.state = 'gap'; B.gapT = .55 + (F.hp <= BOSS.final.at * 100 ? .4 : 0); B.moves = []; return; }
          const setBig = B.setBig || P0.ult; B.setBig = 0; B.state = 'rec'; B.recT = BOSS.rec[F.phase - 1] * (F.hp <= BOSS.final.at * 100 ? BOSS.final.slow : 1) + (F.relax ? .5 : 0);
          if (setBig) { B.weakT = B.pat.weak || BOSS.rec[F.phase - 1]; emit('weak', { s: B.weakT, line: P0.ult ? LINES.weak : null }); B.ex = P0.ult ? 'over' : 'tired'; } else B.ex = F.phase === 3 ? 'rage' : 'smile';
          B.moves = []; } }
      else if (B.state === 'rec') { B.recT -= dt; if (B.recT <= 0) { B.state = 'move'; B.moveT = .8; let x; do { x = R(r, W * .25, W * .75); } while (Math.abs(x - B.x) < 120 || Math.abs(x - F.pl.x) < 60); B.tx = x; } }
      else if (B.state === 'move') { B.moveT -= dt; if (B.moveT <= 0) { B.setLeft = SET; startPattern(); } }
      else if (B.state === 'gap') { B.gapT -= dt; if (B.gapT <= 0) startPattern(); }
      else if (B.state === 'idle') { B.state = 'move'; B.moveT = 1.0; B.tx = W * .6; }
      /* 위험물 판정 */
      if (F.pl.inv <= 0 && !(F.pl.roll > PL.rollT - PL.rollInv)) { const pr = plRect(); for (const z of F.hz) { if (F.t < z.t0 || F.t > z.t1) continue; const [x, y] = at(z, F.t); if (hit([x, y, z.w, z.h], pr)) { hurt(z.k); break; } } }
      F.hz = F.hz.filter(z => F.t <= z.t1 + .05); F.wn = F.wn.filter(w => F.t <= w.t1); F.drones = F.drones.filter(d => F.t <= d.t1 + .5); }
    function hurt(k) { const p = F.pl; if (F.god) { p.inv = PL.inv; emit('hurt', { k, hp: p.hp, god: 1 }); return; } p.hp--; const hk = (F.boss.pat ? F.boss.pat.combo : '-') + ':' + k; F.stats.hurtBy = F.stats.hurtBy || {}; F.stats.hurtBy[hk] = (F.stats.hurtBy[hk] || 0) + 1; p.inv = PL.inv; p.hitT = .4; F.stats.taken++; emit('hurt', { k, hp: p.hp }); if (p.hp <= 0) { F.status = 'lose'; emit('lose', { line: LINES.lose[Math.floor(r() * 3)] }); } }
    function playerStep(dt, I) {
      const p = F.pl, canAct = F.status === 'fight' || F.status === 'trans' || F.status === 'intro' && F.introT > 5.0;
      p.inv = Math.max(0, p.inv - dt); p.rollCd = Math.max(0, p.rollCd - dt); p.fireCd = Math.max(0, p.fireCd - dt); p.hitT = Math.max(0, p.hitT - dt); p.shootT = Math.max(0, p.shootT - dt);
      if (F.status === 'win' || F.status === 'defeat') { return; }
      const mv = canAct ? (I.right ? 1 : 0) - (I.left ? 1 : 0) : 0;
      if (p.roll > 0) { p.roll -= dt; p.x += p.face * PL.rollV * dt; }
      else { p.vx = mv * PL.speed; if (mv) p.face = mv; p.x += p.vx * dt;
        if (canAct && I.dodge && p.rollCd <= 0) { p.roll = PL.rollT; p.rollCd = PL.rollCd; if (mv) p.face = mv; emit('roll', {}); }
        if (canAct && I.jump && p.ground) { p.vy = -PL.jumpV; p.ground = false; emit('jump', {}); } }
      p.x = clamp(p.x, XMIN, XMAX);
      if (!p.ground) { p.vy += PL.grav * dt; p.y += p.vy * dt; if (p.y >= G) { p.y = G; p.vy = 0; p.ground = true; p.landT = .12; emit('land', {}); } }
      p.landT = Math.max(0, p.landT - dt); p.up = !!I.up;
      for (const q of F.cups) { q.t += dt; if (!q.got && q.t > .5 && Math.abs(q.x - p.x) < 34 && p.y > G - 50) { q.got = 1; p.hp = Math.min(PL.maxHp, p.hp + 1); F.stats.cups++; emit('heal', { x: q.x }); } }
      F.cups = F.cups.filter(q => !q.got && q.t < q.life);
      /* 멈춰서 쏘면 보스 쪽을 봄(이동 중에는 보는 방향 그대로) */
      if (canAct && I.fire && !mv && p.roll <= 0 && Math.abs(F.boss.x - p.x) > 12) p.face = F.boss.x > p.x ? 1 : -1;
      if (canAct && I.fire && p.fireCd <= 0 && p.roll <= 0) { p.fireCd = PL.fire; p.shootT = .12; F.stats.shots++;
        const sx = p.up ? p.x + p.face * 2 : p.x + p.face * 30, sy = p.up ? p.y - 94 : p.y - 33; let a;
        if (p.up) a = -Math.PI / 2; else { const tx = F.boss.x, ty = F.boss.y + 20, ok = (tx - p.x) * p.face > -20; a = ok ? Math.atan2(ty - sy, tx - sx) : (p.face > 0 ? -.25 : Math.PI + .25); if (ok) { const lim = 1.35; if (p.face > 0) a = clamp(a, -lim, .1); else a = a < 0 ? clamp(a, -Math.PI + .1 - .0, -Math.PI + lim) : a; } }
        F.shots.push({ x: sx, y: sy, vx: Math.cos(a) * 560, vy: Math.sin(a) * 560, life: 1.4, rot: 0 }); emit('shoot', { up: p.up }); }
      if (canAct && I.special && p.bombs > 0 && F.status === 'fight') { p.bombs--; const T = .7, tx = F.boss.x, ty = F.boss.y + 10, sx = p.x, sy = p.y - 80; F.bombs.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy - .5 * 900 * T * T) / T, t: 0, T }); emit('bomb', { left: p.bombs }); }
      /* 애니 상태 */
      p.anim = p.hp <= 0 ? 'down' : p.hitT > 0 ? 'hurt' : p.roll > 0 ? 'roll' : !p.ground ? (p.shootT > 0 ? 'jumpShoot' : 'jump') : p.landT > 0 ? 'land' : p.up && p.shootT > 0 ? 'shootUp' : p.up ? 'aimUp' : p.vx && p.shootT > 0 ? 'runShoot' : p.vx ? 'run' : p.shootT > 0 ? 'shoot' : I.fire ? 'aim' : p.hp <= 1 ? 'panic' : 'idle'; }
    function shotsStep(dt) {
      const B = F.boss; for (const s of F.shots) { const steps = Math.ceil(Math.hypot(s.vx, s.vy) * dt / 10);
        for (let k = 0; k < steps && s.life > 0; k++) { const d = dt / steps;
          /* 보스에게만 자동 조준 보정 */
          if (F.status === 'fight') { const want = Math.atan2(B.y + 20 - s.y, B.x - s.x), cur = Math.atan2(s.vy, s.vx); let da = want - cur; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; if (Math.abs(da) < 1.1) { const na = cur + clamp(da, -2.2 * d, 2.2 * d), sp = Math.hypot(s.vx, s.vy); s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp; } }
          s.x += s.vx * d; s.y += s.vy * d; s.life -= d; s.rot += d * 14;
          if (F.status === 'fight' || F.status === 'trans' || F.status === 'intro') { const box = [s.x, s.y, 16, 12];
            if (hit(box, bossRect()) || hit(box, headRect())) { s.life = 0; if (B.weakT > 0 && hit(box, [...weakRect().slice(0, 2), 90, 60])) damage('weak', s.x, s.y); else damage('base', s.x, s.y); F.stats.hits++; } }
          if (s.x < -40 || s.x > W + 40 || s.y < -40) s.life = 0; } }
      F.shots = F.shots.filter(s => s.life > 0);
      for (const b of F.bombs) { b.t += dt; if (b.t >= b.T) { b.done = 1; emit('boom', { x: B.x, y: B.y + 10 }); damage('special', B.x, B.y); } else { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 900 * dt; } }
      F.bombs = F.bombs.filter(b => !b.done); }
    F.step = (dt, I) => {
      I = I || {}; F.t += dt; F.n++; const B = F.boss;
      if (F.status === 'intro') { F.introT += dt; const u = clamp((F.introT - 1.0) / 1.4, 0, 1); B.y = -160 + (B.baseY + 160) * (1 - Math.pow(1 - u, 3)); if (F.introT >= F.introDur) { F.status = 'fight'; B.state = 'idle'; emit('start', { line: LINES.p1[0] }); } }
      else if (F.status === 'trans') { F.trans += dt; B.x += (W / 2 - B.x) * Math.min(1, dt * 2); B.y += (B.baseY - B.y) * Math.min(1, dt * 2); if (F.trans >= F.transDur) { F.status = 'fight'; B.state = 'move'; B.moveT = .6; B.tx = W * (F.pl.x < W / 2 ? .66 : .34); emit('resume', { n: F.phase }); } }
      else if (F.status === 'fight') { bossStep(dt); fight(dt); }
      else if (F.status === 'defeat') { F.defT += dt; B.y += (G - 110 - B.y) * Math.min(1, dt * 1.6); if (F.defT > 2.2) { const p = F.pl; p.x += Math.sign(W - 64 - p.x) * Math.min(Math.abs(W - 64 - p.x), 290 * dt); p.face = 1; p.anim = Math.abs(W - 64 - p.x) > 2 ? 'run' : 'bow'; } if (F.defT > 6.3) { F.status = 'win'; emit('win', {}); } }
      playerStep(dt, I); shotsStep(dt); };
    F.state = () => ({ status: F.status, phase: F.phase, hp: F.hp / 100, pl: Object.assign({}, F.pl), boss: { x: F.boss.x, y: F.boss.y, state: F.boss.state, pat: F.boss.pat && F.boss.pat.id, weak: F.boss.weakT, ex: F.boss.ex, fin: F.boss.fin }, hz: F.hz.length, t: F.t });
    F.at = at; F.bossRect = bossRect; F.headRect = headRect; F.weakRect = weakRect; F.plRect = plRect; F.bw = bw;
    return F; }

  return { W, H, G, XMIN, XMAX, PL, BOSS, P, IDS, BY, SECOND, LINES, rng, at, validate, occ, plan, create, CELL, NC };
})();
if (typeof module !== 'undefined') module.exports = BS_DATA;
