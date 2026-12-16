/* 탕비실 커피 심부름(pour) v7.4 — 컵 모양 · 부피↔높이 · 판 만들기 · 판정 · 검증용 봇
   THREE 없이 동작: 게임과 node 검사(t_pour.js)가 같은 코드를 씀. 길이 단위는 3D 화면과 같음(종이컵 높이 ≈ 1). */
const PO_DATA = (() => {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rng = s => { let x = (s >>> 0) || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
  const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- 난이도: 목표 범위 · 허용 오차(%p) · 빈 컵→가득까지 초 · 최소 성공 구간(초) · 세 잔 붓는 시간 합 상한 ---------- */
  const DIFF = {
    easy:   { name: '쉬움',  tmin: .50, tmax: .75, tol: .07,  full: [7, 9], base: 8, minWin: .9,  budget: 13, ev: .35, perfect: .4 },
    normal: { name: '보통',  tmin: .50, tmax: .85, tol: .05,  full: [5, 7], base: 6, minWin: .5,  budget: 11.5, ev: .6,  perfect: .4 },
    hard:   { name: '어려움', tmin: .45, tmax: .85, tol: .035, full: [4, 6], base: 5, minWin: .32, budget: 10.5, ev: .8,  perfect: .4 } };
  const RELAX_BUDGET = 15;
  const diffOf = (tier, relax, r) => relax ? 'easy' : !tier ? (r < .4 ? 'easy' : 'normal') : tier === 1 ? (r < .7 ? 'normal' : 'hard') : (r < .5 ? 'normal' : 'hard');
  const MULS = [.85, .9, .95, 1, 1.05, 1.1, 1.15];

  /* ---------- 컵 10종: 바깥 반지름(아래 rb, 위 rt) · 높이 h · 벽 두께 · 바닥 두께 · 배 불룩함 · 불투명 여부(불투명 = 수위 확인창 필수) ---------- */
  const CUPS = [
    { id: 'paper',  name: '흰 종이컵',        kind: 'paper',   h: 1.00, rb: .29, rt: .40, wall: .012, base: .05, bulge: 0,   opaque: true,  body: '#f7f4ee', inner: '#efe9df', rim: '#ffffff', print: null },
    { id: 'logo',   name: '지력상사 로고컵',   kind: 'paper',   h: 1.00, rb: .29, rt: .40, wall: .012, base: .05, bulge: 0,   opaque: true,  body: '#f7f4ee', inner: '#efe9df', rim: '#ffffff', print: 'logo' },
    { id: 'kraft',  name: '크라프트 종이컵',   kind: 'paper',   h: 1.02, rb: .30, rt: .41, wall: .012, base: .05, bulge: 0,   opaque: true,  body: '#c99b67', inner: '#eadcc8', rim: '#d9b07c', print: 'kraft' },
    { id: 'sleeve', name: '홀더 끼운 종이컵',  kind: 'paper',   h: 1.04, rb: .29, rt: .41, wall: .012, base: .05, bulge: 0,   opaque: true,  body: '#fbf8f2', inner: '#efe9df', rim: '#ffffff', print: 'sleeve' },
    { id: 'blue',   name: '파란 종이컵',       kind: 'paper',   h: .98,  rb: .30, rt: .40, wall: .012, base: .05, bulge: 0,   opaque: true,  body: '#4f86c6', inner: '#eef3f8', rim: '#7fa9dc', print: 'wave' },
    { id: 'glass',  name: '투명 유리컵',       kind: 'glass',   h: .96,  rb: .31, rt: .37, wall: .03,  base: .09, bulge: 0,   opaque: false, body: '#e8f4f8', inner: '#e8f4f8', rim: '#ffffff', print: null },
    { id: 'pet',    name: '투명 내열 플라스틱컵', kind: 'plastic', h: 1.06, rb: .27, rt: .41, wall: .01, base: .04, bulge: 0,   opaque: false, body: '#eef6fb', inner: '#eef6fb', rim: '#ffffff', print: 'ribs' },
    { id: 'ceram',  name: '흰 도자기 머그',    kind: 'mug',     h: .92,  rb: .36, rt: .38, wall: .035, base: .08, bulge: .015, opaque: true, body: '#f4f2ee', inner: '#f1eee8', rim: '#ffffff', print: null, handle: true },
    { id: 'pink',   name: '분홍 머그',         kind: 'mug',     h: .90,  rb: .37, rt: .37, wall: .035, base: .08, bulge: .02, opaque: true,  body: '#f2a7b8', inner: '#fbeef1', rim: '#f8c6d2', print: 'heart', handle: true },
    { id: 'navy',   name: '지력상사 남색 머그', kind: 'mug',    h: .94,  rb: .35, rt: .37, wall: .035, base: .08, bulge: .01, opaque: true,  body: '#24365e', inner: '#eef0f5', rim: '#3c5285', print: 'navy', handle: true } ];

  /* 바깥 반지름(바닥 0 ~ 높이 h) · 안쪽 반지름(안 바닥 0 ~ 쓸 수 있는 높이 H) */
  const outerR = (cp, y) => { const u = clamp(y / cp.h, 0, 1); return cp.rb + (cp.rt - cp.rb) * u + cp.bulge * Math.sin(Math.PI * u); };
  const innerH = cp => cp.h - cp.base;
  const innerR = (cp, y) => outerR(cp, cp.base + y) - cp.wall;
  /* 부피표: 높이 비율 f(0~1) ↔ 부피 비율 v(0~1). 원뿔대·불룩한 컵 모두 단면적 πr² 적분 */
  const TAB_N = 400, TABS = {};
  const table = cp => {
    if (TABS[cp.id]) return TABS[cp.id];
    const H = innerH(cp), V = new Float64Array(TAB_N + 1); let acc = 0;
    for (let i = 1; i <= TAB_N; i++) { const y0 = (i - 1) / TAB_N * H, y1 = i / TAB_N * H, rm = innerR(cp, (y0 + y1) / 2); acc += Math.PI * rm * rm * (y1 - y0); V[i] = acc; }
    for (let i = 0; i <= TAB_N; i++) V[i] /= acc;
    return (TABS[cp.id] = { V, vol: acc, H });
  };
  const volOf = (cp, f) => { const V = table(cp).V, x = clamp(f, 0, 1) * TAB_N, i = Math.min(TAB_N - 1, Math.floor(x)); return V[i] + (V[i + 1] - V[i]) * (x - i); };
  const fracOf = (cp, v) => {
    const V = table(cp).V; v = clamp(v, 0, 1); let lo = 0, hi = TAB_N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (V[m] <= v) lo = m; else hi = m; }
    const d = V[hi] - V[lo]; return (lo + (d > 0 ? (v - V[lo]) / d : 0)) / TAB_N; };

  /* ---------- 정수기 5종 · 지도 5종(난이도와 무관) ---------- */
  const DISP = [
    { id: 'steel', name: '스테인리스 정수기' }, { id: 'home', name: '화이트 가정용 정수기' }, { id: 'black', name: '블랙 프리미엄 정수기' },
    { id: 'touch', name: '디지털 터치 정수기' }, { id: 'retro', name: '레트로 온수기' } ];
  const MAPS = [
    { id: 'base', name: '기본 탕비실', sub: '해 질 녘' }, { id: 'cafe', name: '모던 카페형 탕비실', sub: '대리석 조리대' },
    { id: 'retro', name: '레트로 타일 탕비실', sub: '오래된 난로' }, { id: 'night', name: '야근 탕비실', sub: '밤 10시' }, { id: 'morning', name: '아침 탕비실', sub: '출근 직후' } ];

  /* ---------- 변칙 8종(한 잔에 큰 변칙 최대 1개 · 첫 잔은 없음 · 붓는 중에 표시선이 움직이는 일 없음) ---------- */
  const EV = {
    up:      { name: '수압 상승',   short: '물이 빨라요',     line: '수압이 올라갔다! 물이 조금 빨리 나온다' },
    down:    { name: '수압 저하',   short: '물이 느려요',     line: '수압이 약하다… 물이 조금 느리게 나온다' },
    small:   { name: '작은 컵',     short: '컵이 작아요',     line: '작은 컵이다! 금방 찬다' },
    big:     { name: '큰 컵',       short: '컵이 커요',       line: '큰 컵이다. 생각보다 오래 걸린다' },
    tgt:     { name: '표시선 변경', short: '선이 바뀌어요',   line: '지부장님: "이번 건 좀 다르게 타 와!"' },
    conc:    { name: '원액 미리',   short: '원액이 있어요',   line: '컵에 커피 원액이 미리 들어 있다' },
    preheat: { name: '예열 대기',   short: '잠깐 뒤 나와요', line: '온수 예열 중! 누르고 잠깐 뒤에 물이 나온다' },
    wave:    { name: '수압 출렁',   short: '물줄기가 출렁',   line: '물줄기가 살짝 출렁인다' } };
  const EVK = Object.keys(EV);

  /* 물 세기 배율(시간 t초, 붓기 시작 후) — 출렁임은 부드러운 사인(±6%, 주기 1.4초) */
  const flowMul = (cup, t) => cup.flow * (cup.event === 'wave' ? 1 + .06 * Math.sin(t * Math.PI * 2 / 1.4 + cup.phase) : 1);
  const maxMul = cup => cup.flow * (cup.event === 'wave' ? 1.06 : 1);

  /* 한 잔 검사 수치: 목표까지 이상적인 시간 · 성공 구간 길이(가장 빠른 물살 기준) */
  const cupStats = cup => {
    const cp = cupById(cup.cup), lo = cup.target - cup.tol, hi = cup.target + cup.tol;
    const v0 = volOf(cp, cup.init), vT = volOf(cp, cup.target), vLo = volOf(cp, lo), vHi = volOf(cp, Math.min(.999, hi));
    const T = cup.full;
    return { ideal: T * (vT - v0) / cup.flow + cup.preheat, win: T * (vHi - vLo) / maxMul(cup), toFull: T * (1 - v0) / cup.flow };
  };
  const cupById = id => CUPS.find(c => c.id === id);

  /* ---------- 판 만들기 ---------- */
  function makeCup(r, D, idx, ev, prev) {
    const cp = pick(r, CUPS);
    const cup = { cup: cp.id, idx, event: ev, flow: 1, init: 0, preheat: 0, phase: r() * Math.PI * 2, scale: 1, target: 0, target0: null, tol: D.tol };
    let full = D.base * pick(r, MULS); full = clamp(full, D.full[0], D.full[1]);
    if (ev === 'up') cup.flow = 1.05 + Math.round(r() * 5) / 100;
    if (ev === 'down') cup.flow = .9 + Math.round(r() * 5) / 100;
    if (ev === 'small') cup.scale = .9;
    if (ev === 'big') cup.scale = 1.1;
    full *= cup.scale * cup.scale * cup.scale;
    cup.full = +full.toFixed(3);
    if (ev === 'conc') cup.init = .10 + Math.round(r() * 8) / 100;
    if (ev === 'preheat') cup.preheat = .2 + Math.round(r() * 20) / 100;
    const tmin = Math.max(D.tmin, cup.init + .32);
    cup.target = Math.round((tmin + r() * (D.tmax - tmin)) * 100) / 100;
    if (ev === 'tgt') { /* 처음 보이는 선(가짜)에서 15%p 이상 떨어진 곳으로 옮김 — 컵이 자리 잡기 전에 끝남 */
      let t0 = cup.target; for (let k = 0; k < 20 && Math.abs(t0 - cup.target) < .15; k++) t0 = Math.round((D.tmin + r() * (D.tmax - D.tmin)) * 100) / 100;
      cup.target0 = Math.abs(t0 - cup.target) >= .15 ? t0 : (cup.target > .65 ? cup.target - .18 : cup.target + .18); }
    if (prev && prev.target === cup.target) cup.target = Math.round(clamp(cup.target + (cup.target > .65 ? -.06 : .06), D.tmin, D.tmax) * 100) / 100;
    return cup;
  }
  const checkCup = (cup, D) => {
    const s = cupStats(cup);
    if (cup.target < D.tmin - 1e-9 || cup.target > D.tmax + 1e-9) return 'range';
    if (cup.target + cup.tol >= .97) return 'rim';
    if (cup.target - cup.tol <= cup.init + .05) return 'init';
    if (s.win < D.minWin) return 'window';
    if (cup.idx === 0 && cup.event) return 'ev0';
    return null; };
  function generate(seed, dk, opt) {
    opt = opt || {}; const D = DIFF[dk] || DIFF.normal, budget = opt.relax ? RELAX_BUDGET : D.budget;
    for (let tr = 0; tr < 40; tr++) {
      const r = rng((seed >>> 0) + tr * 7919);
      const evs = [null];
      for (let i = 1; i < 3; i++) { let e = null; if (r() < D.ev) { const pool = EVK.filter(k => k !== evs[i - 1]); e = pick(r, pool); } evs.push(e); }
      if (opt.events) for (let i = 0; i < 3; i++) if (opt.events[i] !== undefined) evs[i] = opt.events[i];
      const cups = []; const used = new Set();
      for (let i = 0; i < 3; i++) { let c = null; for (let k = 0; k < 30; k++) { c = makeCup(r, D, i, evs[i], cups[i - 1]); if (!used.has(c.cup) || k > 25) break; } used.add(c.cup); if (opt.cups && opt.cups[i]) { c.cup = opt.cups[i]; } cups.push(c); }
      if (opt.targets) opt.targets.forEach((t, i) => { if (t != null) cups[i].target = t; });
      let bad = null; for (const c of cups) { bad = checkCup(c, D); if (bad) break; }
      if (bad && !opt.force) continue;
      const total = cups.reduce((a, c) => a + cupStats(c).ideal, 0);
      if (total > budget && !opt.force) continue;
      return { seed, dk, tries: tr + 1, fallback: false, cups, total: +total.toFixed(3), budget, disp: opt.disp != null ? opt.disp : Math.floor(r() * DISP.length) };
    }
    /* 예비(사실상 안 나옴): 변칙 없는 흰 종이컵 세 잔 */
    const cups = [0, 1, 2].map(i => ({ cup: 'paper', idx: i, event: null, flow: 1, init: 0, preheat: 0, phase: 0, scale: 1, target: [.6, .7, .55][i], target0: null, tol: D.tol, full: D.base }));
    return { seed, dk, tries: 41, fallback: true, cups, total: cups.reduce((a, c) => a + cupStats(c).ideal, 0), budget, disp: 0 };
  }

  /* ---------- 붓기 진행(게임과 봇이 같은 코드) ---------- */
  const newPour = cup => ({ vol: volOf(cupById(cup.cup), cup.init), f: cup.init, t: 0, flowT: 0, on: false, wait: 0 });
  /* dt초 진행. on = 누르고 있음. 예열이 있으면 누른 뒤 preheat초가 지나야 물이 나옴(누를 때마다가 아니라 그 잔의 첫 누름) */
  const stepPour = (P, cup, on, dt) => {
    const cp = cupById(cup.cup);
    if (!on) { P.on = false; return P; }
    if (!P.on) { P.on = true; }
    if (P.wait < cup.preheat) { const w = Math.min(dt, cup.preheat - P.wait); P.wait += w; dt -= w; if (dt <= 0) return P; }
    P.flowT += dt; P.vol = Math.min(1, P.vol + dt / cup.full * flowMul(cup, P.flowT));
    P.f = fracOf(cp, P.vol); P.t += dt; return P; };
  const judge = (cup, f, D) => {
    D = D || DIFF.normal;
    if (f >= .999) return { ok: false, grade: 'OVERFLOW', d: f - cup.target };
    const d = f - cup.target;
    if (Math.abs(d) <= cup.tol + 1e-9) return { ok: true, grade: Math.abs(d) <= cup.tol * D.perfect ? 'PERFECT' : 'GREAT', d };
    return { ok: false, grade: d < 0 ? 'UNDERFILL' : 'OVERFILL', d }; };

  /* 봇: 누르고 있다가 화면 수위가 (목표 − lead) 에 닿는 순간을 보고 react초 뒤에 손을 뗌. 세 잔 붓는 시간 · 결과 */
  function bot(G, o) {
    o = o || {}; const D = DIFF[G.dk], dt = 1 / 120, react = o.react == null ? .18 : o.react, lead = o.lead || 0, start = o.start == null ? .35 : o.start;
    let time = 0; const res = [];
    for (const cup of G.cups) {
      const P = newPour(cup); time += start; let seen = -1, t = 0;
      for (let k = 0; k < 20000; k++) {
        stepPour(P, cup, true, dt); t += dt;
        if (seen < 0 && P.f >= cup.target - lead) seen = t;
        if (P.f >= .999 || (seen >= 0 && t >= seen + react)) break; }
      time += t; const j = judge(cup, P.f, D); res.push({ f: +P.f.toFixed(4), ...j, t: +t.toFixed(3) });
      if (!j.ok) return { ok: false, time, res };
      time += 1.0; /* 다음 컵 교체(시계 멈춤, 붓는 시간에서는 뺌) */ time -= 1.0; }
    return { ok: true, time, res }; }

  return { DIFF, RELAX_BUDGET, diffOf, MULS, CUPS, DISP, MAPS, EV, EVK, clamp, rng, shuffle, outerR, innerR, innerH, table, volOf, fracOf, cupById, cupStats, checkCup, generate, newPour, stepPour, judge, flowMul, bot,
    bagNext: (bag, n, last, rnd) => { if (!bag.length) { for (let i = 0; i < n; i++) bag.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === last && n > 1) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]; } return bag.pop(); } };
})();
if (typeof module !== 'undefined') module.exports = PO_DATA;
