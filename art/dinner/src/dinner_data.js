/* 갑작스러운 회식(dinner) v6.4 — 규칙 · 일정 생성 · 검증(브라우저와 node 검사가 같은 코드).
   참석자 = 지부장(고정, 첫 행) + 직원 9명(지피티 = 지부장이라 제외) 중 5명 → 6명 × 월~금 30칸, 모두 되는 요일은 정확히 하루. */
const DN_DATA = (() => {
  const DAYS = ['월', '화', '수', '목', '금'];
  const BOSS = { id: 'boss', no: 0, name: '지부장', manager: true };
  /* 번호 = 사용자 시트 번호(01 지피티 = 지부장이라 직원 칸에서는 빠짐). 이름 ↔ 얼굴은 번호로만 잇는다 */
  const POOL = [
    { id: 's02', no: 2, name: '김병살' }, { id: 's03', no: 3, name: '싱유' }, { id: 's04', no: 4, name: '목츄리' },
    { id: 's05', no: 5, name: '라무' }, { id: 's06', no: 6, name: '메루' }, { id: 's07', no: 7, name: '김쿼카' },
    { id: 's08', no: 8, name: '한아련' }, { id: 's09', no: 9, name: '이투' }, { id: 's10', no: 10, name: '모나양' }];
  const REASONS = ['병원 예약', '가족 식사', '운동 일정', '친구 약속', '치과 예약', '개인 공부', '외부 미팅', '교육 일정', '저녁 수업', '출장 준비',
    '정기 모임', '개인 약속', '영화 관람', '동호회 활동', '장보기', '집안일', '자동차 정비', '은행 업무', '택배 수령', '가족 행사',
    '여행 준비', '건강검진', '학원 수업', '반려동물 병원', '개인 휴식'];
  /* 난이도: 오답 요일 하나에 '불가'가 몇 칸인지. spread = 불가 칸을 서로 다른 사람 행으로 흩기 */
  const DIFF = {
    easy: { name: '쉬움', lo: 2, hi: 4, spread: false },
    normal: { name: '보통', lo: 1, hi: 3, spread: false },
    hard: { name: '어려움', lo: 1, hi: 2, spread: true },
    vhard: { name: '매우 어려움', lo: 1, hi: 1, spread: true } };
  /* 기존 판정 그대로 시작 전에 한 번 정함: 완화 → 쉬움, 단계 0 → 보통, 1 → 어려움, 2 이상 → 매우 어려움 */
  const diffOf = (tier, relax) => relax ? 'easy' : !tier ? 'normal' : tier === 1 ? 'hard' : 'vhard';

  const rng = seed => { let a = (seed >>> 0) || 1; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return f; };
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };   // Fisher–Yates

  /* 일정표 만들기(STEP 01~08). 한 번 실패하면 다시(최대 MAXTRY), 그래도 안 되면 검증된 기본 일정 */
  const MAXTRY = 20;
  function genOnce(r, dk) {
    const D = DIFF[dk];
    const staff = shuffle(r, POOL).slice(0, 5);                                      // STEP 01 직원 5명(중복 없음)
    const people = [BOSS].concat(staff);                                             // STEP 02 지부장 첫 행
    const ans = Math.floor(r() * 5);                                                 // STEP 03 정답 요일(각 20%)
    const grid = people.map(() => DAYS.map(() => true));                             // STEP 04 정답 요일은 전원 가능
    const used = people.map(() => 0);
    for (const d of shuffle(r, [0, 1, 2, 3, 4].filter(x => x !== ans))) {             // STEP 05 · 06 오답 요일마다 1명 이상 불가 + 난이도만큼 더
      const n = ri(r, D.lo, D.hi);
      let rows = shuffle(r, [0, 1, 2, 3, 4, 5]);
      if (D.spread) rows.sort((a, b) => used[a] - used[b]);                         // 덜 쓴 사람부터(한 사람 행만 봐서는 못 찾게)
      rows.slice(0, n).forEach(p => { grid[p][d] = false; used[p]++; });
    }
    const why = people.map((_, p) => { const bag = shuffle(r, REASONS.map((_, i) => i)); let k = 0; return DAYS.map((_, d) => grid[p][d] ? null : bag[k++]); });
    return { people, staff, ans, grid, why, diff: dk };
  }
  const allDays = g => DAYS.map((_, d) => d).filter(d => g.grid.every(row => row[d]));   // STEP 07 실제 표에서 다시 계산
  function verify(g) {
    const D = DIFF[g.diff], err = [];
    if (g.people.length !== 6) err.push('인원');
    if (g.people[0] !== BOSS) err.push('지부장 첫 행');
    const ids = g.people.slice(1).map(p => p.id);
    if (new Set(ids).size !== 5 || ids.some(id => !POOL.find(p => p.id === id))) err.push('직원 5명 중복·미등록');
    if (g.grid.length !== 6 || g.grid.some(row => row.length !== 5)) { err.push('6×5'); return err; }
    const ok = allDays(g); if (ok.length !== 1 || ok[0] !== g.ans) err.push('정답 하루');                // STEP 08
    for (let d = 0; d < 5; d++) if (d !== g.ans) { const n = g.grid.filter(row => !row[d]).length; if (n < D.lo || n > D.hi) err.push('불가 수 ' + DAYS[d]); }
    for (let p = 0; p < 6; p++) for (let d = 0; d < 5; d++) if (!g.grid[p][d] && !(g.why[p][d] >= 0 && g.why[p][d] < 25)) err.push('사유');
    return err;
  }
  /* 기본 일정(검증된 고정판): 지부장 + 김병살 · 싱유 · 라무 · 한아련 · 모나양, 수요일 */
  const FALLBACK = (dk) => {
    const by = id => POOL.find(p => p.id === id), staff = ['s02', 's03', 's05', 's08', 's10'].map(by);
    const grid = [[1, 0, 1, 1, 1], [0, 1, 1, 1, 1], [1, 1, 1, 0, 1], [1, 1, 1, 1, 0], [1, 0, 1, 1, 1], [0, 1, 1, 1, 1]].map(r => r.map(Boolean));
    const g = { people: [BOSS].concat(staff), staff, ans: 2, grid, why: grid.map((row, p) => row.map((v, d) => v ? null : (p * 5 + d) % 25)), diff: 'hard', fallback: true, want: dk };
    return g;
  };
  function make(o) {
    const r = rng(o.seed), dk = o.diff || 'normal';
    for (let t = 0; t < MAXTRY; t++) { const g = o.breakTry && t < o.breakTry ? Object.assign(genOnce(r, dk), { grid: [[]] }) : genOnce(r, dk); const e = verify(g); if (!e.length) { g.tries = t + 1; return g; } }
    const g = FALLBACK(dk); g.tries = MAXTRY; return g;
  }
  /* 판정: 고른 요일에 6명 모두 '가능'인가 — 표(불리언)에서 바로 계산 */
  const judge = (g, d) => ({ ok: g.grid.every(row => row[d]), who: g.people.filter((_, p) => !g.grid[p][d]).map(p => p.name) });

  /* 맵 셔플 백(연속 중복 없음) */
  const bagNext = (bag, last, n, rnd) => { if (!bag.length) { const a = shuffle(rnd, [...Array(n).keys()]); if (a[0] === last && n > 1) [a[0], a[1]] = [a[1], a[0]]; bag.push(...a); } return bag.shift(); };
  const MAPS = [
    { id: 'A', name: '회식위원회 업무 공간' }, { id: 'B', name: '지력상사 회의실' }, { id: 'C', name: '사내 탕비실' },
    { id: 'D', name: '지부장실' }, { id: 'E', name: '퇴근 직전 오픈 오피스' }];
  const LINES = {
    idle: ['제 일정 확인해주세요!', '회식 언제 해요?', '이번 주는 바쁜데요!'],
    yes: ['그날 가능해요!', '저도 참석할게요!', '좋아요!'],
    no: ['저는 그날 약속이 있어요.', '그날은 어려울 것 같아요.', '다른 날은 어떠세요?'],
    win: ['전원 참석!', '드디어 정했네요!', '회식 날짜 확정!', '오늘은 퇴근할 수 있겠네요!'],
    bossWin: ['그래, 그날로 하지.', '좋아. 다들 참석하는 거지?'],
    bossNo: ['그날은 안 되는 직원이 있잖아.', '일정 다시 확인해 보게.'],
    okBig: ['회식 일정 조율 완료!', '전원 참석 가능!', '회식을 무사히 미뤘다!'],
    noBig: ['아직 참석할 수 없는 직원이 있어요!', '회식 일정을 다시 확인하세요!', '전원이 참석 가능한 날이 아닙니다!'] };
  const api = { DAYS, BOSS, POOL, REASONS, DIFF, diffOf, rng, shuffle, make, genOnce, verify, allDays, judge, FALLBACK, MAXTRY, bagNext, MAPS, LINES };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
