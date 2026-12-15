// 회식 일정(dinner) 랜덤 생성 자동 검사 — node t_dinner.js 10000 [데이터 경로]
const D = require(process.argv[3] || '../src/dinner_data.js');
const N = +process.argv[2] || 10000, t0 = Date.now();
const R = {}, S = {};
let bossIn = 0, bossFirst = 0, five = 0, nodup = 0, six = 0, named = 0, shape = 0, one = 0, ansAll = 0, wrongHas = 0, diffOk = 0, stable = 0, hidden = 0, fallback = 0, maxTry = 0;
const ansCnt = [0, 0, 0, 0, 0], pick = {}, perDiff = {}, spreadBad = { hard: 0, vhard: 0 }, bossOff = { n: 0 }, reasonSeen = new Set();
const dks = Object.keys(D.DIFF);
for (let i = 0; i < N; i++) {
  const dk = dks[i % dks.length], seed = 1 + i * 7919;
  const g = D.make({ seed, diff: dk });
  if (g.fallback) fallback++; maxTry = Math.max(maxTry, g.tries);
  if (g.people.includes(D.BOSS)) bossIn++;
  if (g.people[0] === D.BOSS && g.people[0].manager) bossFirst++;
  if (g.staff.length === 5 && g.people.length - 1 === 5) five++;
  if (new Set(g.staff.map(p => p.id)).size === 5) nodup++;
  if (g.people.length === 6) six++;
  /* 이름 ↔ 번호(얼굴은 번호로 고름) 고정 표와 같은지 */
  const NAME = { 2: '김병살', 3: '싱유', 4: '목츄리', 5: '라무', 6: '메루', 7: '김쿼카', 8: '한아련', 9: '이투', 10: '모나양' };
  if (g.staff.every(p => NAME[p.no] === p.name && p.id === 's' + String(p.no).padStart(2, '0')) && !g.staff.some(p => p.name === '지피티' || p.name === '지부장')) named++;
  if (g.grid.length === 6 && g.grid.every(r => r.length === 5)) shape++;
  const all = D.allDays(g); if (all.length === 1 && all[0] === g.ans) one++;
  if (g.grid.every(r => r[g.ans])) ansAll++;
  if ([0, 1, 2, 3, 4].filter(d => d !== g.ans).every(d => g.grid.some(r => !r[d]))) wrongHas++;
  ansCnt[g.ans]++; g.staff.forEach(p => pick[p.name] = (pick[p.name] || 0) + 1);
  /* 난이도: 오답 요일 불가 수 범위 · 흩기 */
  const Dd = D.DIFF[dk], ns = [0, 1, 2, 3, 4].filter(d => d !== g.ans).map(d => g.grid.filter(r => !r[d]).length);
  if (ns.every(n => n >= Dd.lo && n <= Dd.hi)) diffOk++;
  (perDiff[dk] = perDiff[dk] || { n: 0, cells: 0 }).n++; perDiff[dk].cells += ns.reduce((a, b) => a + b, 0);
  if (Dd.spread) { const rowsUsed = g.grid.map(r => r.filter(v => !v).length); if (dk === 'vhard' && rowsUsed.some(c => c > 1)) spreadBad.vhard++; if (dk === 'hard' && Math.max(...rowsUsed) > 2) spreadBad.hard++; }
  if (g.grid[0].some(v => !v)) bossOff.n++;
  g.why.forEach(r => r.forEach(w => { if (w !== null) reasonSeen.add(w); }));
  /* 같은 시드 → 같은 표(시작 후 바뀌지 않음: 판정은 같은 객체에서만, 다시 만들어도 같음) */
  const g2 = D.make({ seed, diff: dk }); if (JSON.stringify([g2.grid, g2.ans, g2.staff.map(p => p.id)]) === JSON.stringify([g.grid, g.ans, g.staff.map(p => p.id)])) stable++;
  /* 정답이 미리 드러나지 않음: 사람 순서 · 사유 · 난이도 어디에도 정답 요일이 따로 표시되지 않고, 판정은 표에서만 계산 */
  const j = D.judge(g, g.ans), wrong = [0, 1, 2, 3, 4].filter(d => d !== g.ans).map(d => D.judge(g, d));
  if (j.ok && j.who.length === 0 && wrong.every(w => !w.ok && w.who.length >= 1)) hidden++;
}
/* 생성 실패 → 기본 일정으로 대체되는지(일부러 깨뜨려 봄) */
const fb = D.make({ seed: 5, diff: 'normal', breakTry: 99 }), fbOk = fb.fallback && D.verify(Object.assign({}, fb, { diff: 'hard' })).length === 0;
const pr = Object.values(pick), pmin = Math.min(...pr), pmax = Math.max(...pr), amin = Math.min(...ansCnt) / N, amax = Math.max(...ansCnt) / N;
R['1 지부장 반드시 포함'] = bossIn === N;
R['2 지부장 첫 행'] = bossFirst === N;
R['3 랜덤 직원 정확히 5명'] = five === N;
R['4 직원 중복 없음'] = nodup === N;
R['5 총 6명'] = six === N;
R['6 이름 ↔ 번호(얼굴) 고정, 지피티·지부장 직원 칸에 없음'] = named === N;
R['7 6행 × 5열'] = shape === N;
R['8 정답 요일 정확히 1개'] = one === N;
R['9 정답 요일에 6명 모두 가능'] = ansAll === N;
R['10 다른 요일마다 불가 1명 이상'] = wrongHas === N;
R['11 정답 요일 고르게(각 20% ±1.5%p)'] = amin > .185 && amax < .215;
R['12 직원 고르게 뽑힘(9명 각 5/9 ±3%)'] = pmin / N > 5 / 9 - .03 && pmax / N < 5 / 9 + .03;
R['13 난이도별 불가 수 범위 · 흩기(매우 어려움은 한 사람 1칸)'] = diffOk === N && spreadBad.vhard === 0 && spreadBad.hard === 0;
R['14 플레이 도중 안 바뀜(같은 시드 같은 표)'] = stable === N;
R['15 정답 미리 노출 없음 · 판정은 표에서 계산 · 생성 실패 시 기본 일정'] = hidden === N && fbOk && fallback === 0;
S.ans = ansCnt.map(c => (c / N * 100).toFixed(1) + '%'); S.pick = Object.fromEntries(Object.entries(pick).map(([k, v]) => [k, (v / N * 100).toFixed(1) + '%']));
S.perDiff = Object.fromEntries(Object.entries(perDiff).map(([k, v]) => [D.DIFF[k].name, '오답 요일당 불가 평균 ' + (v.cells / v.n / 4).toFixed(2) + '칸']));
S.bossUnavailableSomeDay = (bossOff.n / N * 100).toFixed(1) + '%'; S.reasons = reasonSeen.size; S.fallbackUsed = fallback; S.maxTries = maxTry; S.sec = ((Date.now() - t0) / 1000).toFixed(1);
console.log(JSON.stringify({ N, R, pass: Object.values(R).every(Boolean), S }, null, 1));
