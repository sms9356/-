// 사람 모형(사람 아님): 경고마다 반응 시간 = 평균 mu, 표준편차 .06 의 정규분포(최소 .15). 고개가 내려가면 같은 반응으로 다시 누름.
const sim = (mu, quick, qd, seed) => { let s = seed; const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; for (let k = 0; k < 4; k++) R(); const rnd = (a, b) => a + R() * (b - a);
  const N = () => { const u = Math.max(1e-9, R()), v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }, rt = () => Math.max(.15, mu + .06 * N());
  const dt = 1 / 60, speed = 160, goal = 702, LIM = 18; let x = 30, state = 'work', tm = rnd(1.2, 2.0), lookT = 0, t = 0, stopAt = Infinity, goAt = 0;
  while (t < LIM) { t += dt; tm -= dt; if (tm <= 0) { if (state === 'work') { state = 'warn'; tm = R() < quick ? qd : .38; stopAt = t + rt(); } else if (state === 'warn') { state = 'look'; tm = rnd(.8, 1.5); lookT = 0; } else { state = 'work'; tm = rnd(.8, 2.0); goAt = t + rt(); stopAt = Infinity; } }
    const hold = t < stopAt && t >= goAt; if (state === 'look') { lookT += dt; if (hold && lookT > .1) return ['caught', t]; }
    if (hold && state !== 'look') x += speed * dt; if (x >= goal) return ['won', t]; }
  return ['time', t]; };
for (const [quick, qd, lab] of [[0, .38, '원래(경고 0.38초)'], [.25, .3, '25%는 0.30초'], [.25, .26, '25%는 0.26초'], [.35, .3, '35%는 0.30초']]) { const row = [];
  for (const mu of [.25, .3, .35, .4]) { const n = 4000; let w = 0, ts = 0; for (let s = 1; s <= n; s++) { const [r, t] = sim(mu, quick, qd, s * 7919); if (r === 'won') { w++; ts += t; } } row.push(`반응 ${mu}: ${(w / n * 100).toFixed(0)}%${w ? ` (${(ts / w).toFixed(1)}초)` : ''}`); }
  console.log(lab.padEnd(16), row.join(' · ')); }
