/* 회식 고기 굽기(grill) v6.8 — 고기 배치 · 굽기 시간 · 집게 시간 · 판정(브라우저와 node 검사가 같은 코드)
   기존 규칙: 고기 4개(완화 3) · 반짝일 때 클릭 = 뒤집기 → 다시 반짝일 때 클릭 = 건지기 · 덜 익히거나(너무 일찍 클릭) 태우면 실패 · 24초.
   진행도는 면마다 따로: 아랫면(불판에 닿은 면)만 익음. 1.0 = 노릇(뒤집기/건지기 가능), burn = 탐. 들려 있는 동안은 멈춤. */
const GR_DATA = (() => {
  /* 난이도(기존 전달 relax → 쉬움, 단계 0 → 보통, 1 이상 → 어려움): 첫 면 · 둘째 면이 노릇해지는 시간(초), 노릇한 뒤 타기까지 여유(초), 첫 고기끼리 간격 */
  const DIFF = {
    easy: { name: '쉬움', n: 3, s1: [4.2, 5.4], s2: [3.4, 4.4], win: 3.0, gap: [1.6, 2.2], heat: [.95, 1.05] },
    normal: { name: '보통', n: 4, s1: [3.8, 5.0], s2: [3.0, 4.0], win: 2.4, gap: [1.3, 1.8], heat: [.9, 1.12] },
    hard: { name: '어려움', n: 4, s1: [3.4, 4.6], s2: [2.6, 3.6], win: 1.9, gap: [1.15, 1.5], heat: [.88, 1.18] } };
  const diffOf = (tier, relax) => relax ? 'easy' : !tier ? 'normal' : 'hard';
  /* 집게 동작 시간(초): 뒤집기 8단계 · 건지기 10단계 — 거리에 따라 접근 · 이동만 조금 늘어남 */
  const FLIP = { approach: .14, open: .08, grab: .08, lift: .12, turn: .25, down: .12, release: .08, ret: .16 };
  const SERVE = { approach: .14, open: .08, grab: .08, lift: .12, carry: .22, over: .1, down: .12, release: .08, settle: .06, ret: .18 };
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  const FLIP_T = sum(FLIP), SERVE_T = sum(SERVE);       // 약 1.03초 · 1.18초
  const MEATS = ['등심', '채끝', '안심', '갈비살', '부채살', '살치살', '삼겹살', '목살', '항정살', '돼지갈비', '우삼겹', '대패'];
  const BEEF = 6;                                       // 기본 모드는 소고기(앞 6종)
  const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const rr = (r, a, b) => a + r() * (b - a);
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  /* 불판 반지름 1(단위 원), 고기는 반지름 0.62 안 · 서로 0.62 이상 떨어짐. 열량: 가운데 1.1~1.18, 가장자리 0.9 */
  const heatAt = (x, z, H) => { const d = Math.min(1, Math.hypot(x, z) / .62); return H[1] - (H[1] - H[0]) * d; };
  function generate(seed, dk) {
    const D = DIFF[dk], r = rng(seed), n = D.n, meats = [];
    /* 고리 위 n칸(무작위 회전) + 작은 흔들림 → 항상 겹치지 않음(중심 간 ≥ .58) */
    const rot = r() * Math.PI * 2;
    for (let tries = 0; meats.length < n && tries < 400; tries++) {
      const k = meats.length, a = rot + k * Math.PI * 2 / n + rr(r, -.12, .12), d = rr(r, .4, .47);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (meats.some(m => Math.hypot(m.x - x, m.z - z) < .58)) continue;
      meats.push({ x, z });
    }
    if (meats.length < n) return null;
    /* 첫 면이 노릇해지는 순서와 간격을 먼저 정하고(몰리지 않게), 그 시각에 맞춰 속도를 정함 */
    const order = shuffle(r, meats.map((_, i) => i)); let t = rr(r, D.s1[0], D.s1[1]);
    const kinds = shuffle(r, MEATS.slice(0, BEEF));
    order.forEach((i, k) => {
      const m = meats[i], heat = heatAt(m.x, m.z, D.heat);
      m.id = 'M' + (i + 1); m.kind = kinds[k % kinds.length]; m.heat = heat;
      m.ready1 = t;                                  // 첫 면 노릇 시각(시작부터, 초)
      m.rate1 = 1 / t;                               // 진행/초(열량 포함한 결과값)
      m.rate2 = 1 / rr(r, D.s2[0], D.s2[1]) * (heat / ((D.heat[0] + D.heat[1]) / 2));
      m.burn = 1 + D.win / t * 1;                    // 첫 면: 노릇 뒤 D.win초 지나면 탐
      m.burn2 = 1 + D.win * m.rate2;                 // 둘째 면: 같은 여유(초)
      m.yaw = rr(r, -.6, .6); m.scale = rr(r, .92, 1.08); m.thick = rr(r, .9, 1.12); m.shape = Math.floor(r() * 4);
      t += rr(r, D.gap[0], D.gap[1]);
    });
    return { seed, difficulty: dk, n, meats, win: D.win };
  }
  /* 판정 상태: 아랫면 진행 p(면 0 → 1), 뒤집은 수 f, 상태 이름(색 · 효과는 여기서 나온 값만 씀) */
  const WARN = .72;                                   // 노릇~탐 사이 72% 지나면 '타기 직전'
  function stateOf(m) {
    if (m.served) return 'SERVED';
    const p = m.f ? m.p2 : m.p1, B = m.f ? m.burn2 : m.burn;
    if (p >= B) return 'BURNT';
    if (p >= 1 + (B - 1) * WARN) return 'OVERCOOKED';
    if (p >= 1) return m.f ? 'READY_TO_SERVE' : 'READY_TO_FLIP';
    if (p > .05) return m.f ? 'FLIPPED' : 'COOKING';
    return m.f ? 'FLIPPED' : 'RAW';
  }
  /* 클릭 판정(클릭한 그 순간의 데이터로) */
  function judge(m) {
    const st = stateOf(m);
    if (st === 'BURNT') return { ok: false, why: 'burnt' };
    if (!m.f) return (m.p1 >= 1) ? { ok: true, act: 'flip' } : { ok: false, why: 'early' };
    return (m.p2 >= 1) ? { ok: true, act: 'serve' } : { ok: false, why: 'raw' };
  }
  /* 봇 시뮬레이션: 반응 react초, 집게는 한 번에 하나(대기 1). 노릇해진 지 react초 뒤 클릭. 성공 여부 · 끝난 시각 */
  function simulate(g, react, dt) {
    dt = dt || 1 / 120; const ms = g.meats.map(m => Object.assign({}, m, { p1: 0, p2: 0, f: 0, served: false, held: false, claimed: false, seen: -1 }));
    let t = 0, busy = 0, queue = null, cur = null, done = 0;
    while (t < 40) {
      t += dt;
      for (const m of ms) { if (m.served || m.held || m.claimed) continue; if (!m.f) m.p1 += m.rate1 * dt; else m.p2 += m.rate2 * dt; if (stateOf(m) === 'BURNT') return { ok: false, t, why: 'burnt', id: m.id }; }
      /* 봇 입력: 처음 노릇해진 시각 기록 → react초 뒤 클릭 */
      for (const m of ms) { if (m.served || m.claimed) continue; const ready = (m.f ? m.p2 : m.p1) >= 1; if (ready && m.seen < 0) m.seen = t; if (!ready) m.seen = -1;
        if (m.seen >= 0 && t - m.seen >= react && !queue && cur !== m) { const j = judge(m); if (!j.ok) return { ok: false, t, why: j.why, id: m.id }; if (!cur) { cur = m; m.claimed = true; busy = j.act === 'flip' ? FLIP_T : SERVE_T; cur.act = j.act; } else { queue = m; m.claimed = true; m.act = j.act; } m.seen = -1; } }
      if (cur) { busy -= dt; if (busy <= 0) { if (cur.act === 'flip') { cur.f = 1; } else { cur.served = true; done++; } cur.claimed = false; cur = null;
          if (queue) { cur = queue; queue = null; busy = cur.act === 'flip' ? FLIP_T : SERVE_T; } } }
      if (done >= g.n) return { ok: true, t };
    }
    return { ok: false, t, why: 'time' };
  }
  const api = { DIFF, diffOf, FLIP, SERVE, FLIP_T, SERVE_T, MEATS, BEEF, generate, stateOf, judge, simulate, heatAt, WARN };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
