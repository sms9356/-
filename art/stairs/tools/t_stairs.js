// 퇴근길 비상계단 v7.0 — 경로 · 입력 규칙 검사(node t_stairs.js)
const D = require(process.argv[2] || '../src/stairs_data.js');
const out = { path: {}, ctrl: {} }, bad = [];
const SEEDS = 1000;
for (const dk of ['easy', 'normal', 'hard']) for (const N of [D.N_BASIC, D.N_RELAX]) {
  const st = { games: 0, steps: 0, outOfBounds: 0, countMismatch: 0, wrongDir: 0, badStyle: 0, badFloor: 0, impossible: 0, runs: {}, edgeCut: 0, short: 0, long: 0, maxAbsX: 0, switches: 0 };
  for (let s = 1; s <= SEEDS; s++) for (let m = 0; m < 5; m++) {
    if (m && s > 200) continue;
    const P = D.generate(s * 7919 + N, dk, N, m); st.games++;
    if (P.dirs.length !== N || P.steps.length !== N + 1) st.countMismatch++;
    P.steps.forEach((q, i) => {
      if (Math.abs(q.x) > D.XMAX) st.outOfBounds++; st.maxAbsX = Math.max(st.maxAbsX, Math.abs(q.x));
      if (i < N && !(P.dirs[i] === 1 || P.dirs[i] === -1)) st.wrongDir++;
      if (i < N && P.steps[i + 1].x - q.x !== P.dirs[i]) st.impossible++;
      if (i < N && q.dir !== P.dirs[i]) st.wrongDir++;
      if (!D.STYLES[q.style] || q.style === 'current') st.badStyle++;
    });
    if (P.steps[0].floor !== 12 || P.steps[N].floor !== 1 || P.steps.some((q, i) => i && q.floor > P.steps[i - 1].floor)) st.badFloor++;
    if (P.steps[N].style !== 'final') st.badStyle++;
    for (let i = 1; i < N; i++) if (P.dirs[i] !== P.dirs[i - 1]) st.switches++;
    st.steps += N;
    for (const r of P.runs) { if (r.cut === 'edge') st.edgeCut++; if (r.cut) continue; st.runs[r.len] = (st.runs[r.len] || 0) + 1; if (r.len <= 2) st.short++; if (r.len >= 5) st.long++; }
  }
  const tot = Object.values(st.runs).reduce((a, b) => a + b, 0);
  st.runPct = Object.fromEntries(Object.entries(st.runs).map(([k, v]) => [k, +(v / tot * 100).toFixed(1)]));
  st.switchRate = +(st.switches / (st.games * (N - 1))).toFixed(3);
  const lens = Object.keys(st.runs).map(Number), lo = Math.min(...lens), hi = Math.max(...lens);
  const want = { easy: [2, 4], normal: [1, 5], hard: [1, 6] }[dk];
  if (lo < want[0] || hi > want[1]) bad.push(`${dk}/${N} 연속 길이 ${lo}~${hi}`);
  if (st.outOfBounds || st.countMismatch || st.wrongDir || st.badStyle || st.badFloor || st.impossible) bad.push(`${dk}/${N} 경로 오류 ${JSON.stringify(st)}`);
  delete st.runs; delete st.switches; out.path[dk + '/' + N] = st;
}
/* 입력 규칙 */
const rng = D.rng(12345), R = () => rng();
function sim(P, presses, fps) {
  const S = D.control(P), dtF = 1000 / (fps || 60); let t = 0, k = 0, results = [];
  while (t < 20000 && !S.over) {
    while (k < presses.length && presses[k].t <= t) { const p = presses[k++]; results.push(S.press(p.d, p.src, p.t, p.rep)); }
    S.update(dtF); t += dtF;
  }
  while (k < presses.length) { const p = presses[k++]; results.push(S.press(p.d, p.src, p.t, p.rep)); }
  return { S, t, results };
}
const C = { perfect: 0, perfectWin: 0, burstWin: 0, burstMaxQ: 0, wrongRight: 0, wrongTot: 0, accountingBad: 0, dedupOk: 0, repeatOk: 0, lostInput: 0, timeMax: 0, queuedWrongAtLand: 0 };
for (let g = 0; g < 1000; g++) {
  const dk = ['easy', 'normal', 'hard'][g % 3], N = g % 4 ? D.N_BASIC : D.N_RELAX, P = D.generate(900000 + g, dk, N, g % 5);
  // 1) 사람 비슷한 정답 봇: 40~240ms 간격, 가끔 키 + 클릭 동시(같은 방향, 다른 출처) · 꾹 누르기 반복
  const pr = [], main = g % 2 ? 'key' : 'mouse'; let t = 300;
  for (let i = 0; i < N; i++) { t += 40 + R() * 200; pr.push({ t, d: P.dirs[i], src: main });
    if (R() < .12) pr.push({ t: t + 5 + R() * 30, d: P.dirs[i], src: main === 'key' ? 'mouse' : 'key', dup: i < N - 1 ? 1 : 2 });
    if (R() < .1) pr.push({ t: t + 30, d: P.dirs[i], src: 'key', rep: true }); }
  pr.sort((a, b) => a.t - b.t);
  const a = sim(P, pr); C.perfect++; if (a.S.over === 'win' && a.S.idx === N) C.perfectWin++; else bad.push('정답 봇 실패 ' + g + ' ' + a.S.over + ' ' + a.S.idx);
  const dups = pr.filter(p => p.dup === 1).length, reps = pr.filter(p => p.rep).length;
  if (a.S.cnt.dedup === dups) C.dedupOk++; if (a.S.cnt.repeat === reps) C.repeatOk++;
  const real = a.results.filter(r => r === 'step' || r === 'queued' || r === 'snap').length;
  if (real !== N || a.S.cnt.take !== N) { C.lostInput++; bad.push(`입력 수 불일치 ${g}: 유효 ${real} · 이동 ${a.S.cnt.take} · N ${N}`); }
  C.timeMax = Math.max(C.timeMax, a.t);
  // 2) 몰아치기: 모든 정답을 10ms 간격으로 → 버퍼는 1개 이하, 입력은 모두 한 칸씩
  const b = sim(P, P.dirs.map((d, i) => ({ t: 100 + i * 10, d, src: 'key' })));
  if (b.S.over === 'win' && b.S.cnt.take === N) C.burstWin++; else bad.push(`몰아치기 실패 ${g} ${b.S.over} ${b.S.cnt.take}`);
  C.burstMaxQ = Math.max(C.burstMaxQ, b.S.maxQ);
  // 3) 오답: 무작위 위치에서 반대 방향 → 그 칸에서 실패
  const wi = Math.floor(R() * N), pw = []; t = 200;
  for (let i = 0; i <= wi; i++) { t += 60 + R() * 150; pw.push({ t, d: i === wi ? -P.dirs[i] : P.dirs[i], src: 'key' }); }
  const w = sim(P, pw); C.wrongTot++;
  const fl = w.S.log.find(x => x[0] === 'fail');
  if (w.S.over === 'fail' && fl && fl[1] === wi && w.S.idx === wi) C.wrongRight++; else bad.push(`오답 판정 ${g} ${w.S.over} ${fl} wi ${wi}`);
  // 4) 버퍼에 들어간 오답은 착지 뒤 다음 계단과 맞춰 볼 때 실패
  const S2 = D.control(P); S2.press(P.dirs[0], 'key', 0); S2.press(-P.dirs[1], 'key', 20);
  const before = S2.over; let ev = []; for (let i = 0; i < 20 && !S2.over; i++) ev = ev.concat(S2.update(16));
  if (before === null && S2.over === 'fail' && S2.idx === 1) C.queuedWrongAtLand++; else bad.push(`버퍼 오답 ${g} ${before} ${S2.over} ${S2.idx}`);
}
out.ctrl = C;
out.bad = bad.slice(0, 12); out.badCount = bad.length;
console.log(JSON.stringify(out, null, 1));
