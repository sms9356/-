/* 2차 내기 다트(darts) v6.3 — 과녁 판정 · 조준 경로(패턴 12) · 다음 투척 패턴 고르기 · 봇.
   THREE 없이 동작: 게임과 node 검사(t_darts.js)가 같은 코드를 씀.
   단위: 과녁 단위 u (기존 화면 그대로 — 빨강 5 · 노랑 14 · 초록 26 · 흰 38 · 검은 테두리 40). y는 화면 아래쪽이 +. */
const DA_DATA = (() => {
  /* ---------- 점수(기존 RG와 같음: 반지름 이하면 그 점수) ---------- */
  const RIM = 40, BOARD = 38;
  const ZONES = [[5, 50, 'red'], [14, 30, 'yellow'], [26, 20, 'green'], [38, 10, 'white']];
  const zoneOf = d => { for (const [r, p, n] of ZONES) if (d <= r) return n; return d <= RIM ? 'rim' : 'out'; };
  const scoreOf = d => { for (const [r, p] of ZONES) if (d <= r) return p; return 0; };
  const scoreAt = (x, y) => scoreOf(Math.hypot(x, y));

  /* ---------- 시간 ---------- */
  const AIM = .9;            // 조준 배속(조준 이동에만, 한 번만)
  const RELAX = .75;         // 완화 모드 조준 속도(기존 값 그대로)
  const STEP = 1 / 240;      // 조준 적분 단계(기준 시간)
  const V = 92;              // 기본 이동 속도(u/기준초) — 패턴 공통
  const FLIGHT = [.2, .35];  // 비행 시간
  const READY = .22;         // 꽂힌 뒤 다음 다트 준비까지

  /* ---------- 난수 ---------- */
  const rng = seed => { let a = (seed >>> 0) || 1; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.state = () => a; f.set = v => { a = v >>> 0; }; return f; };
  const U = (r, a, b) => a + (b - a) * r();
  const D2R = Math.PI / 180;

  /* ---------- 패턴 12 ---------- */
  const PAT = ['좌우 왕복', '상하 왕복', '왼쪽 위→오른쪽 아래 대각', '오른쪽 위→왼쪽 아래 대각', '원형(중앙 접근)', '타원', '8자', '물결', '나선', '랜덤 곡선', '속도 변동', '복합'];
  const EASY = [0, 1, 2, 3, 4];                 // 예측 쉬운 패턴
  const AXIS = [0, 90, 45, 135];                // 0~3 패턴의 축(도) — 화면 y 아래가 +라서 45도 = 왼쪽 위↔오른쪽 아래

  const pol = (r, deg) => [r * Math.cos(deg * D2R), r * Math.sin(deg * D2R)];
  const angOf = (x, y) => Math.atan2(y, x) / D2R;
  const wrap = a => ((a % 360) + 540) % 360 - 180;

  /* 한 바퀴 몸통: 출구점 E(지난 중앙 통과 직후, r 10~13) 다음부터 → 바깥 → 다시 안쪽(노랑 갈고리)까지.
     C(중앙 통과점)와 다음 바퀴의 출구점은 Aim이 공통 규칙으로 붙임 — 그래서 패턴을 바꿔도 이미 보이는 길은 그대로. */
  function body(p, E, r, st) {
    const R = (a, b) => U(r, a, b), pts = [], aE = angOf(E[0], E[1]);
    /* 꽃잎 끝 두 점: 둘 중 하나만 잠깐 과녁 밖(40~43u)으로 — 밖에 오래 머물지 않게 */
    const tip = () => { const o = r() < .85, w = r() < .5; return [o && w ? R(41.5, 44.5) : o ? R(28, 32) : R(23, 28), o && !w ? R(41.5, 44.5) : o ? R(28, 32) : R(22, 27)]; };
    let sp = null;
    if (p <= 3) {                                      // 축 왕복: 축 양쪽으로 둥근 꽃잎(지날 때마다 반대편)
      const ax = AXIS[p], side = Math.abs(wrap(aE - ax)) < 90 ? ax : ax + 180, s = Math.sign(wrap(aE - side)) || 1, w = R(30, 44), [t1, t2] = tip();
      pts.push(pol(R(18.5, 21.5), side + s * w * .8), pol(t1, side + s * w * .55), pol(t2, side - s * w * .35), pol(R(18.5, 22), side - s * w * .85), pol(R(11, 13.5), side - s * w * .55), pol(R(6.5, 8.5), side - s * 8));
    } else if (p === 4 || p === 5 || p === 6 || p === 10) {   // 원형 · 타원 · 8자 · 속도 변동(원형 바탕): 돌아가는 꽃잎
      if (p === 6) st.rot = -(st.rot || 1); else st.rot = st.rot || (r() < .5 ? 1 : -1);
      const s = st.rot, dA = R(130, 170), a1 = aE + s * dA, [t1, t2] = p === 5 ? [R(31, 36), R(30, 35)] : tip();
      pts.push(pol(R(18, 21.5), aE + s * dA * .22), pol(t1, aE + s * dA * .42), pol(t2, aE + s * dA * .62), pol(R(18, 22), aE + s * dA * .82), pol(R(11, 13.5), a1 - s * 12), pol(R(6.5, 8.5), a1 + s * 4));
      if (p === 5) { const k = R(.72, .82), rot = (st.ellA = st.ellA === undefined ? R(-25, 25) : st.ellA) * D2R, c = Math.cos(rot), sn = Math.sin(rot);
        for (let i = 0; i < pts.length - 2; i++) { const [x, y] = pts[i], u = x * c + y * sn, v = (-x * sn + y * c) * k; pts[i] = [u * c - v * sn, u * sn + v * c]; }
        const q = pts[3], qr = Math.hypot(q[0], q[1]); if (qr < 18) pts[3] = [q[0] * 18 / qr, q[1] * 18 / qr]; }
      if (p === 10) sp = { amp: R(.18, .26), n: r() < .5 ? 1 : 2 };
    } else if (p === 7) {                              // 물결: 가로로 오가며 위아래로 출렁, 끝에서 둥글게 돌아옴
      const side = Math.cos(aE * D2R) >= 0 ? 0 : 180, sd = side ? -1 : 1, s = st.s = Math.abs(E[1]) > 1.5 ? (E[1] > 0 ? -1 : 1) : (-st.s || 1), A = R(7, 9);
      const X = R(29, 33);
      const dl = wrap(side - aE); if (Math.abs(dl) > 30) { const mx = (E[0] + 19.5 * sd) / 2, my = (E[1] - s * A * .55) / 2, mr = Math.hypot(mx, my); pts.push([mx * (mr + 2) / mr, my * (mr + 2) / mr]); }
      pts.push([19.5 * sd, -s * A * .55], [(X - 5) * sd, -s * A * .95], [X * sd, -s * A * .2], [(X - 1) * sd, s * A * .6], [(X - 6) * sd, s * A * 1.0], [19.5 * sd, s * A * .55], [13 * sd, s * A * .05], [7.5 * sd, -s * A * .05]);
    } else if (p === 8) {                              // 나선: 중앙 → 밖으로 감겨 나갔다가 → 다시 중앙
      const s = st.rot = st.rot || (r() < .5 ? 1 : -1), d = R(48, 60), [t1] = tip();
      let a = aE + s * d * .8; [16, 22, t1, 26, 20, 13, 7.5].forEach((q, i) => { pts.push(pol(q, a)); a += s * d * (i === 5 ? .3 : 1); });
    } else {                                           // 9 랜덤 곡선(경유점 무작위, 한 바퀴 안에서는 한 방향으로 휘어짐)
      const s = r() < .5 ? 1 : -1, n = r() < .5 ? 2 : 3, [t1] = tip(); let a = aE;
      for (let i = 0; i < n; i++) { a += s * R(32, 62); pts.push(pol(i === 0 ? t1 : t1 > 40 && i === 1 ? R(31, 35) : R(19, 30), a)); }
      a += s * R(30, 55); pts.push(pol(R(11.5, 14), a), pol(R(6.5, 8.5), a + s * R(5, 12)));
    }
    /* E → 첫 경유점 꺾임이 45°를 넘으면 '직진 연장점'과 첫 점의 중간에 이음점 하나 */
    { const eR = Math.hypot(E[0], E[1]) || 1, ux = E[0] / eR, uy = E[1] / eR, P1 = pts[0], vx = P1[0] - E[0], vy = P1[1] - E[1], vl = Math.hypot(vx, vy) || 1;
      if (p > 3 && (ux * vx + uy * vy) / vl < Math.cos(45 * D2R)) pts.unshift([E[0] + ux * vl * .3 + vx * .35, E[1] + uy * vl * .3 + vy * .35]); }
    return { pts, sp };
  }

  /* ---------- 경로: 경유점을 지나는 부드러운 곡선(centripetal Catmull-Rom) + 호 길이 표 ---------- */
  const NS = 64;

  function segTable(p0, p1, p2, p3) {
    const ta = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), .5) || 1e-4;
    const t0 = 0, t1 = t0 + ta(p0, p1), t2 = t1 + ta(p1, p2), t3 = t2 + ta(p2, p3);
    const at = t => { const L = (a, b, ta_, tb_) => { const k = (t - ta_) / (tb_ - ta_); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
      const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3), B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3); return L(B1, B2, t1, t2); };
    const P = [], S = [0]; for (let i = 0; i <= NS; i++) P.push(at(t1 + (t2 - t1) * i / NS));
    for (let i = 1; i <= NS; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P, S, len: S[NS] };
  }
  const posOn = (T, s) => { let lo = 0, hi = NS; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T.S[m] <= s) lo = m; else hi = m; } const k = (s - T.S[lo]) / ((T.S[hi] - T.S[lo]) || 1); return [T.P[lo][0] + (T.P[hi][0] - T.P[lo][0]) * k, T.P[lo][1] + (T.P[hi][1] - T.P[lo][1]) * k]; };

  /* 조준점: 기준 시간 tau로 움직임. 게임은 tau += dt × AIM × (완화 .75).
     적분은 1/240 기준초 고정 단계(프레임과 무관), 화면·판정 위치는 두 단계 사이 선형 보간.
     바퀴마다 속도를 정해 중앙 통과 간격을 실제 1.6~2.35초(완화 모드는 그만큼 느리게)로 맞춤. */
  const T_CYC = [1.62, 2.3], T_FIRST = [1.1, 1.5], BLEND = 16;
  const wSlow = d => d <= 12 ? 1 : d >= 16 ? 0 : (t => 1 - t * t * (3 - 2 * t))((d - 12) / 4);
  function Aim(o, S0) {
    o = o || {}; const A = {};
    const r = rng(1);
    const S = S0 || (() => {
      const r0 = rng(o.seed || 1), S = { rs: 0, pat: 0, tight: false, W: [], WI: [], CY: [], segs: [], st: { s: 0, rot: 0 }, i: 1, s: 0, arc: 0, k: 0, tau: 0, p0: null, p1: null, sp: { v: V, f: 1, slow: 0 } };
      S.pat = o.pat !== undefined ? o.pat : Math.floor(r0() * 12);
      /* 시작: 바깥(r 33~36)에서 링을 따라 돌다 안쪽으로 들어와 첫 중앙 통과 */
      const a0 = U(r0, 0, 360), sg = r0() < .5 ? 1 : -1, q0 = pol(U(r0, 33, 36), a0), q1 = pol(U(r0, 27, 31), a0 + sg * U(r0, 40, 60)), q2 = pol(U(r0, 12, 14), a0 + sg * U(r0, 85, 110)), q3 = pol(U(r0, 6.5, 8.5), a0 + sg * U(r0, 120, 140));
      S.W.push([2 * q0[0] - q1[0], 2 * q0[1] - q1[1]], q0, q1, q2, q3); S.WI.push(0, 0, 0, 0, 0);
      S.CY.push({ pat: S.pat, base: S.pat, sp: null, slow: U(r0, .05, .15), start: 1, T: U(r0, T_FIRST[0], T_FIRST[1]) });
      S.rs = r0.state(); S.needC = true; return S;
    })();
    /* C(중앙 통과점) + 다음 바퀴 출구점 E를 붙임(공통 규칙) */
    const tail = () => {
      r.set(S.rs); const n = S.W.length, L = S.W[n - 1], id = S.WI[n - 1];
      const c = pol(S.CY[id].tight ? U(r, 0, 1.2) : U(r, 0, 3.4), U(r, 0, 360)); S.W.push(c); S.WI.push(id);
      const out = angOf(c[0] - L[0], c[1] - L[1]) + U(r, -4, 4), E = pol(U(r, 10, 13), out + (r() < .5 ? 1 : -1) * U(r, 0, 6));
      const nid = S.CY.length; S.CY.push({ pat: null, base: null, sp: null, slow: U(r, .05, .15), start: n + 1, T: U(r, T_CYC[0], T_CYC[1]), tight: false, open: true }); S.W.push(E); S.WI.push(nid);
      S.rs = r.state(); S.needC = false;
    };
    /* 바퀴 몸통(패턴별) — 지금 정해진 패턴으로, 처음 필요할 때 만듦 */
    const grow = () => {
      if (S.needC) return tail();
      r.set(S.rs); const n = S.W.length, id = S.WI[n - 1], cy = S.CY[id];
      const p = S.pat === 11 ? Math.floor(r() * 11) : S.pat, bd = body(p, S.W[n - 1], r, S.st);
      Object.assign(cy, { pat: p, base: S.pat, sp: bd.sp, tight: S.tight, open: false });
      for (const q of bd.pts) { S.W.push(q); S.WI.push(id); }
      S.rs = r.state(); S.needC = true;
    };
    const seg = j => { while (S.W.length < j + 3) grow(); return S.segs[j] || (S.segs[j] = segTable(S.W[j - 1] || S.W[j], S.W[j], S.W[j + 1], S.W[j + 2])); };
    /* 바퀴 속도: 바퀴의 모든 구간(출구점 → … → C)을 정한 시간 T 안에 지나도록(고득점 구간 감속 포함) */
    const cycV = id => {
      const c = S.CY[id]; if (c.v) return c.v;
      let j = c.start - (id === 0 ? 0 : 1), tb = 0, L = 0;
      for (; ; j++) { const T = seg(j); for (let q = 1; q <= NS; q++) { const P = T.P[q], ds = T.S[q] - T.S[q - 1]; tb += ds / (1 - c.slow * wSlow(Math.hypot(P[0], P[1]))); L += ds; } if (S.WI[j + 1] !== id || j + 2 >= S.W.length && !S.needC) { if (S.WI[j + 1] !== id) break; } if (S.WI[j + 2] !== id) break; }
      c.L = L; return c.v = tb / (c.T * AIM);
    };
    const speedAt = (x, y) => {
      const id = S.WI[S.i + 1], c = S.CY[id], d = Math.hypot(x, y), w = wSlow(d); let v0 = cycV(id);
      if (id > 0 && S.arc < BLEND) { const pv = cycV(id - 1), u = S.arc / BLEND; v0 = pv + (v0 - pv) * u * u * (3 - 2 * u); }   // 바퀴가 바뀔 때 속도를 서서히
      let f = 1; if (c.sp) f = 1 + c.sp.amp * Math.sin(2 * Math.PI * c.sp.n * Math.min(1, S.arc / c.L));
      return { v: v0 * f * (1 - c.slow * w), f, slow: c.slow * w, v0 };
    };
    /* 세그먼트 j는 경유점 j → j+1. 바퀴 id = 끝점(j+1)이 속한 바퀴 */
    const adv = () => {
      const cur = posOn(seg(S.i), S.s); S.sp = speedAt(cur[0], cur[1]); let ds = S.sp.v * STEP;
      for (;;) { const T = seg(S.i); if (S.s + ds <= T.len) { S.s += ds; S.arc += ds; break; } ds -= T.len - S.s; S.arc += T.len - S.s; S.s = 0; const was = S.WI[S.i + 1]; S.i++; if (S.WI[S.i + 1] !== was) S.arc = 0; }
      return posOn(seg(S.i), S.s);
    };
    if (!S.p0) { S.p0 = posOn(seg(S.i), 0); S.p1 = adv(); }
    A.to = t => { if (t < S.tau) t = S.tau; while ((S.k + 1) * STEP <= t) { S.k++; S.p0 = S.p1; S.p1 = adv(); } S.tau = t; const a = (t - S.k * STEP) / STEP; return [S.p0[0] + (S.p1[0] - S.p0[0]) * a, S.p0[1] + (S.p1[1] - S.p0[1]) * a]; };
    A.pos = () => A.to(S.tau);
    A.tau = () => S.tau;
    A.speed = () => S.sp;
    A.pat = () => { const c = S.CY[S.WI[S.i + 1]]; return c.pat === null ? S.pat : c.pat; };   // 지금 지나는 바퀴의 패턴
    A.patBase = () => S.pat;                    // 다음에 만드는 바퀴 몸통부터 쓸 패턴
    A.cycle = () => S.WI[S.i + 1];
    A.setPat = (p, tg) => { S.pat = p; S.tight = !!tg; };   // 이미 만든 경유점은 그대로
    A.points = () => S.W.slice();
    A.cycles = () => S.CY.map(c => ({ ...c }));
    A.clone = () => Aim(null, { ...S, W: S.W.slice(), WI: S.WI.slice(), CY: S.CY.map(c => ({ ...c })), segs: S.segs.slice(), st: { ...S.st }, p0: S.p0.slice(), p1: S.p1.slice(), sp: { ...S.sp } });
    return A;
  }

  /* ---------- 다음 투척 패턴 고르기(좌표는 건드리지 않음, 성공 보장 없음) ---------- */
  function choose(r, dart, score, goal) {
    const need = goal - score, left = 3 - dart;
    if (dart === 0) return { pat: Math.floor(r() * 12), why: '1발째 기본 무작위', tight: false };
    if (dart === 1) return need >= 40 ? { pat: EASY[Math.floor(r() * EASY.length)], why: '2발째 · 남은 ' + need + '점 → 예측 쉬운 패턴', tight: false } : { pat: Math.floor(r() * 12), why: '2발째 · 남은 ' + need + '점 → 무작위', tight: false };
    if (need > 0 && need <= 50) return { pat: EASY[Math.floor(r() * EASY.length)], why: '3발째 · ' + need + '점 필요 → ' + (need > 30 ? '빨강' : '노랑') + ' 구간을 지나는 패턴', tight: need > 30 };
    return { pat: Math.floor(r() * 12), why: '3발째 · ' + (need <= 0 ? '이미 달성' : '한 발로 불가') + ' → 무작위', tight: false };
  }

  /* ---------- 맵 · 다트 ---------- */
  const MAPS = [
    { id: 'A', name: '지력상사 다트 휴게실' }, { id: 'B', name: '빈티지 사내 오락실' }, { id: 'C', name: '사내 라운지' },
    { id: 'D', name: '사내 체육·여가 공간' }, { id: 'E', name: '지력상사 사내 대회장' }];
  const DARTS = ['클래식 레드', '로열 블루', '골드 챔피언', '실버 메탈', '블랙 프로', '에메랄드 그린', '퍼플 클래식', '오렌지 스포츠', '지력상사 로고', '프리미엄 화이트 골드'];
  const bagNext = (bag, last, n, r) => { if (!bag.length) { const a = [...Array(n).keys()]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] === last && a.length > 1) a.push(a.shift()); bag.push(...a); } return bag.shift(); };
  const flightOf = (x, y) => FLIGHT[0] + (FLIGHT[1] - FLIGHT[0]) * Math.min(1, Math.hypot(x, y + 60) / 110);

  /* ---------- 봇: 다가오는 중앙 통과 순간을 노리고, 손 떨림만큼 시간 오차 ---------- */
  function play(o) {
    o = o || {}; const r = rng(o.seed || 7), nr = rng((o.seed || 7) * 31 + 5), relax = !!o.relax, goal = relax ? 40 : 60, K = AIM * (relax ? RELAX : 1);
    const aim = Aim({ seed: o.seed || 7, pat: o.firstPat });
    const ch0 = choose(r, 0, 0, goal); if (o.firstPat === undefined) aim.setPat(ch0.pat);
    let t = 0, score = 0, dart = 0; const throws = [], dt = o.dt || 1 / 60, gauss = () => { let u = 0; for (let j = 0; j < 6; j++) u += nr(); return (u - 3) / Math.sqrt(.5); };
    const sig = o.sigma === undefined ? .06 : o.sigma, react = o.mode === 'see' ? 0 : o.react || 0, aimR = o.aimR || 6, maxT = o.maxT || 30, choices = [];
    let ready = .35, plan = null;
    while (t < maxT && dart < 3) {
      t += dt; const p = aim.to(t * K);
      if (t < ready) continue;
      if (!plan) { if (o.react !== undefined && o.mode === 'see') { const d = Math.hypot(p[0], p[1]); if (d <= (o.trig || 12) && Math.hypot(p[0], p[1]) < (o._pd || 1e9)) plan = t + o.react + sig * gauss(); o._pd = d; if (!plan) continue; } }
      if (!plan) { /* 사본으로 앞을 내다봐 다음 중앙 접근(가장 가까운 순간) 시각을 찾음 — 실제 조준점은 그대로 */
        const g = aim.clone(); let gt = t, best = null, prevD = 1e9, dec = false;
        for (let q = 0; q < 1200; q++) { gt += 1 / 240; const gp = g.to(gt * K), d = Math.hypot(gp[0], gp[1]); if (gt < t + react) { prevD = d; continue; } if (d < prevD) dec = true; else { if (dec && prevD <= aimR) { best = gt - 1 / 240; break; } dec = false; } prevD = d; }
        if (best === null) continue; plan = best + sig * gauss(); }
      if (t >= plan) { const d = Math.hypot(p[0], p[1]), pts = scoreOf(d); score += pts; throws.push({ t, x: p[0], y: p[1], d, pts, pat: aim.pat() }); dart++; plan = null;
        const ch = choose(r, dart, score, goal); aim.setPat(ch.pat, ch.tight); choices.push(ch);
        ready = t + flightOf(p[0], p[1]) + READY; if (score >= goal) break; }
    }
    return { win: score >= goal, score, throws, t, goal, choices };
  }

  return { RIM, BOARD, ZONES, zoneOf, scoreOf, scoreAt, AIM, RELAX, STEP, V, FLIGHT, READY, rng, PAT, EASY, AXIS, body, segTable, Aim, choose, MAPS, DARTS, bagNext, flightOf, play };
})();
if (typeof module !== 'undefined') module.exports = DA_DATA;
