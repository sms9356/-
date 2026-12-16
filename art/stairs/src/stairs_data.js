/* ==== 퇴근길 비상계단(stairs) v7.0 — 경로 · 입력 규칙(게임과 node 검사가 같은 코드를 씀) ==== */
const ST_DATA = (() => {
  /* 기존 규칙(v6.9까지): 12층 출발 · 28계단(완화 20) · 다음 계단 방향(← / →)이 틀리면 바로 실패 · 제한 시간 13초.
     v7.0: 규칙 · 계단 수 · 시간은 그대로. 경로는 시드 난수 + 난이도별 연속 길이, 화면 안(가로 ±XMAX칸)에서만. */
  const XMAX = 5, N_BASIC = 28, N_RELAX = 20;
  const MOVE = 120, FAST = 80, DEDUP = 60;   // 한 칸 이동(ms, 게임 시간) · 빠른 입력이 겹칠 때 · 키와 클릭이 같이 들어온 것으로 보는 간격
  /* 연속 길이 가중치(인덱스 = 같은 방향으로 이어지는 계단 수) */
  const DIFF = {
    easy: { name: '쉬움', w: [0, 0, 34, 38, 28] },                 // 2~4칸
    normal: { name: '보통', w: [0, 20, 26, 22, 18, 14] },           // 1~5칸 불규칙
    hard: { name: '어려움', w: [0, 34, 24, 6, 6, 14, 16] }          // 짧은 꺾임(1~2) + 긴 직진(5~6)
  };
  const diffOf = (tier, relax) => relax ? 'easy' : !tier ? 'normal' : 'hard';

  /* 계단 모양 10종(이름) — current는 지금 서 있는 칸 강조, final은 1층 출구 */
  const STYLES = { concrete: '밝은 콘크리트', steel: '회색 철제', antislip: '미끄럼 방지', marble: '대리석 로비', roof: '옥상 콘크리트', glow: '야광 안전', safety: '노란 안전선', metal: '주차장 철판', current: '현재 칸 강조', final: '1층 출구' };
  /* 배경 5종 — 맵마다 기본 계단 · 섞이는 계단 */
  const MAPS = [
    { id: 'M01', name: '사옥 외벽 비상계단', short: '사옥 외벽 · 낮', base: 'concrete', alt: 'antislip', every: 4 },
    { id: 'M02', name: '야간 외부 비상계단', short: '야간 외부', base: 'steel', alt: 'glow', every: 3 },
    { id: 'M03', name: '건물 내부 계단실', short: '내부 계단실', base: 'antislip', alt: 'concrete', every: 5 },
    { id: 'M04', name: '노을 옥상 계단', short: '노을 옥상', base: 'safety', alt: 'roof', every: 4, first: 'roof' },
    { id: 'M05', name: '지하 주차장 계단', short: '주차장', base: 'metal', alt: 'safety', every: 4 }
  ];
  /* 주인공: 직원 9명(지피티 = 지부장이라 제외). ci는 인물 찾기 그림 번호, 표시 번호는 지시서 번호 */
  const STAFF = [
    { id: '02', name: '김병살', ci: 1, motion: '서류 꼭 안고 달리기', pose: 'doc', hop: 1, sway: 1, squash: 1, line: '서류는 꼭 안고 가야지…' },
    { id: '03', name: '싱유', ci: 2, motion: '긴 머리 휘날리기', hop: 1, sway: 2, squash: 1, line: '머리 휘날리며 퇴근!' },
    { id: '04', name: '목츄리', ci: 3, motion: '환하게 웃으며 달리기', expr: 'smile', hop: 1.1, sway: 1, squash: 1, line: '오늘도 웃으면서 퇴근!' },
    { id: '05', name: '라무', ci: 4, motion: '금발 통통 튀기', hop: 1.5, sway: 1, squash: 1.2, line: '통통 튀어서 내려가자!' },
    { id: '06', name: '메루', ci: 5, motion: '머그잔 들고 조심조심', pose: 'coffee', hop: .8, sway: 1, squash: 1, line: '커피 안 쏟게 조심…' },
    { id: '07', name: '김쿼카', ci: 6, motion: '게이머 대시', dash: 1, hop: .9, sway: 1, squash: 1, line: '스피드런 간다!' },
    { id: '08', name: '한아련', ci: 7, motion: '자신 있는 방향 전환', spin: 1, hop: 1, sway: 1, squash: 1, line: '방향 전환은 자신 있어.' },
    { id: '09', name: '이투', ci: 8, motion: '서류 들고 침착하게', pose: 'doc', hop: .6, sway: 1, squash: .8, line: '침착하게, 한 칸씩.' },
    { id: '10', name: '모나양', ci: 9, motion: '퐁퐁 튀는 걸음', hop: 1.3, sway: 1, squash: 1.6, line: '퐁퐁 내려가요~!' }
  ];
  const floorOf = (i, N) => 12 - Math.floor(i * 11 / N);
  /* 층 게이지 문구 */
  const FLOOR_TXT = f => f >= 11 ? '출발' : f >= 9 ? '계단 이동 중' : f >= 7 ? '퇴근 준비' : f >= 5 ? '절반 도착' : f >= 3 ? '조금만 더!' : f === 2 ? '거의 다 왔다!' : '퇴근 완료!';
  const COMBO = { 5: '순조로운 퇴근!', 10: '칼퇴 모드!', 15: '폭풍 질주!', 20: '야근은 없다!', 28: '완벽한 퇴근!' };

  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const pick = (r, w) => { let s = 0; for (const v of w) s += v; let x = r() * s; for (let i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; } return w.length - 1; };
  /* 셔플 백(직전과 같은 것이 바로 다시 나오지 않게) */
  function bagNext(bag, n, last, r) {
    if (!bag.length) { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] === last) a.push(a.shift()); bag.push(...a); }
    return bag.shift();
  }

  /* 경로: 같은 방향 연속 길이를 난이도 가중치로 뽑고, 화면 밖으로 나갈 것 같으면 그 자리에서 줄임(다음 연속은 반대 방향) */
  function generate(seed, dk, N, map) {
    const r = rng(seed), w = DIFF[dk].w, dirs = [], runs = [];
    let x = 0, dir = r() < .5 ? -1 : 1;
    while (dirs.length < N) {
      const room = XMAX - x * dir; if (room <= 0) { dir = -dir; continue; }
      const want = pick(r, w), L = Math.min(want, room, N - dirs.length);
      runs.push({ dir, len: L, want, cut: L < want ? (L === N - dirs.length ? 'end' : 'edge') : '' });
      for (let k = 0; k < L; k++) dirs.push(dir);
      x += L * dir; dir = -dir;
    }
    const steps = []; x = 0;
    for (let i = 0; i <= N; i++) { steps.push({ stepId: 'S' + String(i).padStart(2, '0'), index: i, dir: i < N ? dirs[i] : 0, x, y: i, style: '', visited: i === 0, floor: floorOf(i, N) }); if (i < N) x += dirs[i]; }
    const M = MAPS[map || 0];
    steps.forEach((s, i) => { s.style = i === N ? 'final' : i >= N - 3 ? 'marble' : M.first && s.floor >= 11 ? M.first : i % M.every === M.every - 1 ? M.alt : M.base; });
    return { seed, dk, N, dirs, runs, steps, map: map || 0 };
  }

  /* 입력 규칙: 한 번 누르면 한 칸 · 키 반복(꾹 누르기) 무시 · 키와 클릭이 동시에 들어오면 하나로 · 이동 중 입력은 버퍼 1개.
     버퍼가 차 있는데 또 누르면 지금 이동을 바로 끝내고(착지) 버퍼를 처리한 뒤 새 입력을 버퍼에 넣음 — 입력이 사라지지 않고 버퍼는 늘 1개 이하.
     버퍼 입력은 꺼낼 때 그다음 계단 방향과 맞춰 봄(틀리면 그때 실패). 판정은 화면이 아니라 이 데이터로만. */
  function control(P, o) {
    o = o || {}; const MV = o.move || MOVE, FS = o.fast || FAST;
    const S = { idx: 0, from: 0, moving: false, mt: 0, md: MV, queue: 0, over: null, wrong: 0, maxQ: 0, log: [], cnt: { take: 0, queued: 0, snap: 0, dedup: 0, repeat: 0, over: 0, fromQueue: 0 }, last: { t: -1e9, d: 0, src: '' } };
    const take = (d, q) => {
      if (d !== P.dirs[S.idx]) { S.over = 'fail'; S.wrong = d; S.log.push(['fail', S.idx, d, q ? 'queue' : 'now']); return 'fail'; }
      S.from = S.idx; S.idx++; S.moving = true; S.mt = 0; S.md = q ? FS : MV; S.cnt.take++; if (q) S.cnt.fromQueue++; S.log.push(['step', S.idx, d]); return 'step';
    };
    const land = () => { S.moving = false; S.log.push(['land', S.idx]); if (S.idx >= P.N) { S.over = 'win'; return 'win'; } return 'land'; };
    S.press = (d, src, now, repeat) => {
      if (repeat) { S.cnt.repeat++; return 'repeat'; }
      if (S.over || S.idx >= P.N || (S.queue && S.idx + 1 >= P.N)) { S.cnt.over++; return 'over'; }
      if (S.last.d === d && S.last.src !== src && now - S.last.t < DEDUP) { S.cnt.dedup++; return 'dedup'; }
      S.last = { t: now, d, src };
      if (!S.moving) return take(d, false);
      if (!S.queue) { S.queue = d; S.md = Math.max(Math.min(S.md, FS), Math.min(S.mt + 16, S.md)); S.cnt.queued++; S.maxQ = Math.max(S.maxQ, 1); return 'queued'; }
      S.cnt.snap++; land(); const q = S.queue; S.queue = 0;
      const r = take(q, true); if (r === 'fail') return 'fail';
      if (S.idx >= P.N) { S.cnt.over++; return 'over'; }
      S.queue = d; S.md = FS; return 'snap';
    };
    /* dt: 게임 시간 ms. 돌려주는 값: 이번에 일어난 일 목록 */
    S.update = dt => {
      const ev = []; if (S.over || !S.moving) return ev;
      S.mt += dt;
      if (S.mt >= S.md) { const r = land(); ev.push(r); if (r !== 'win' && S.queue) { const q = S.queue; S.queue = 0; ev.push(take(q, true)); } }
      return ev;
    };
    return S;
  }

  return { XMAX, N_BASIC, N_RELAX, MOVE, FAST, DEDUP, DIFF, diffOf, STYLES, MAPS, STAFF, floorOf, FLOOR_TXT, COMBO, rng, pick, bagNext, generate, control };
})();
if (typeof module !== 'undefined') module.exports = ST_DATA;
