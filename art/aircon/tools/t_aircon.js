/* 에어컨 온도 전쟁 자동 검사(1000판 이상): node t_aircon.js [N] */
const D = require('../src/aircon_data.js');
const N = +process.argv[2] || 1000, out = {}, bad = [];
const ok = (c, m) => { if (!c) bad.push(m); };
/* 1) 맵 · 직원 · 유지 시간 · 가중치 */
const bag = []; let last = -1, prevStaff = [], same = 0; const mapN = [0, 0, 0, 0, 0], staffN = Array(10).fill(0), holdN = { 0: {}, 1: {}, 2: {} }, startN = [];
const r = D.rng(2024);
for (let i = 0; i < N * 3; i++) {
  const m = D.bagNext(bag, r, last); if (m === last) same++; last = m; mapN[m]++;
  const st = D.pickStaff(r, prevStaff); ok(new Set(st).size === 3 && st.every(x => x >= 0 && x < 10), 'staff ' + st); st.forEach(x => staffN[x]++); prevStaff = st;
  const diff = i % 3, P = D.plan({ r, map: m, diff }); ok(D.HOLDS.includes(P.hold), 'hold ' + P.hold); holdN[diff][P.hold] = (holdN[diff][P.hold] || 0) + 1;
  ok(P.start >= 20.6 && P.start <= 27.4 && (P.start < D.Z0 || P.start > D.Z1), 'start ' + P.start); startN.push(P.start);
}
out.maps = mapN.map(n => (n / (N * 3) * 100).toFixed(1) + '%'); out.sameMapInRow = same; out.staff = staffN;
out.holdByDiff = holdN;
/* 가중치(보정 없는 경우) 표본 비교 */
const wr = D.rng(7), wcount = { 0: [0, 0, 0, 0, 0], 1: [0, 0, 0, 0, 0], 2: [0, 0, 0, 0, 0] };
for (let d = 0; d < 3; d++) for (let i = 0; i < 20000; i++) { const k = D.pickHold(wr, d, 22.8, 0).hold; wcount[d][D.HOLDS.indexOf(k)]++; }
out.weightsSample = Object.fromEntries(Object.entries(wcount).map(([d, a]) => [d, a.map(v => Math.round(v / 200))]));
for (let d = 0; d < 3; d++) D.WEIGHTS[d].forEach((w, i) => ok(Math.abs(wcount[d][i] / 200 - w) < 2.2, `weight d${d} ${D.HOLDS[i]} ${wcount[d][i] / 200} vs ${w}`));
out.correction = [D.holdWeights(1, 21.0, 0), D.holdWeights(1, 22.5, 3), D.holdWeights(2, 27.0, 3)].map(x => x.w.join('/') + ' ' + x.why.join(','));
/* 2) 시작하자마자 실패 없음: 아무것도 안 누르면 최소 몇 초 버티나 */
let minFail = 99;
for (let i = 0; i < N; i++) { const m = i % 5, P = D.plan({ r: D.rng(i + 1), map: m, diff: i % 3 }); const res = D.run(P, { policy: () => 0, speed: 1.3 }); if (res.k === 'cold' || res.k === 'hot') minFail = Math.min(minFail, res.at); }
out.idleMinFailSec = +minFail.toFixed(2); ok(minFail > 2, 'instant fail ' + minFail);
/* 3) 구간 도달 · 35초 안 성공 가능(좋은 봇) + 사람 비슷한 봇 성공률 */
const rate = (o, n) => { let w = 0, f = 0, ts = []; for (let i = 0; i < n; i++) { const m = i % 5, P = D.plan({ r: D.rng(9000 + i), map: m, diff: i % 3 }); const res = D.run(P, Object.assign({ seed: i + 1, speed: 1.1 }, o)); if (res.k === 'win') { w++; ts.push(res.at); } else if (res.k !== 'time') f++; } ts.sort((a, b) => a - b); return { win: (w / n * 100).toFixed(1) + '%', edgeFail: (f / n * 100).toFixed(1) + '%', medianSec: ts.length ? +ts[ts.length >> 1].toFixed(1) : null }; };
out.botGood = rate({ delay: .15, noise: .1 }, N); out.botAvg = rate({ delay: .4, noise: .8 }, N); out.botSlow = rate({ delay: .5, noise: 1.2 }, N);
ok(parseFloat(out.botGood.win) >= 99.5, 'good bot cannot win');
let reach = 0; for (let i = 0; i < N; i++) { const P = D.plan({ r: D.rng(i + 77), map: i % 5 }); const S = D.sim(P, 1); let got = false; for (let k = 0; k < 600 && !got; k++) { const u = S.T < 24 ? 1 : -1; S.step(1 / 60, u); if (S.inZone) got = true; } if (got) reach++; }
out.zoneReach = reach + '/' + N; ok(reach === N, 'zone unreachable');
/* 4) 0.9배속은 한 번만: 입력 0 · 환경 없음에서 1초(게임 시간) 동안 온도 변화 = 바람 × 0.9 */
{ const P = D.plan({ r: D.rng(5), map: 0, start: 22, hold: 7 }); const S = D.sim(P, 1); const d0 = S.drift, T0 = S.T; S.step(.5, 0); const got = (S.T - T0) / .5, want = d0 * D.SLOW; out.slowCheck = { got: +got.toFixed(4), want: +want.toFixed(4), ratio: +(got / d0).toFixed(4) }; ok(Math.abs(got / d0 - .9) < 1e-6, 'slow not 0.9 once'); }
/* 5) 유지 시간은 실제 시간(배속 영향 없음): 공통 배속 1.3에서도 초록 안에 가만히 두면 정확히 hold 실제 초에 성공 */
for (const sp of [.98, 1, 1.3]) { const P = D.plan({ r: D.rng(3), map: 0, start: 24, hold: 6.5 }); const S = D.sim(P, sp); let real = 0, res = null; while (!res && real < 40) { const keep = S.T > 24.2 ? -1 : S.T < 23.8 ? 1 : 0; res = S.step(1 / 60 * sp, keep); if (!res) real += 1 / 60; else real += res.at; } out['realHold@' + sp] = +real.toFixed(3); ok(res && res.k === 'win' && Math.abs(real - 6.5) < .02, 'hold real ' + sp + ' ' + real); }
/* 6) 연속 유지: 벗어나면 0 */
{ const P = D.plan({ r: D.rng(4), map: 0, start: 24, hold: 7 }); const S = D.sim(P, 1); for (let k = 0; k < 120; k++) S.step(1 / 60, S.T > 24 ? -1 : 1); const h1 = S.held; S.T = 26; S.step(1 / 60, 0); out.contReset = [+h1.toFixed(2), S.held]; ok(h1 > 1.5 && S.held === 0, 'not continuous'); }
/* 7) 프레임 독립: 같은 실제 시간 입력표면 30 · 60 · 144FPS 결과 같음 */
{ const sched = t => (Math.floor(t * 2.7) % 3) - 1; const res = []; for (const fps of [30, 60, 144]) { const P = D.plan({ r: D.rng(11), map: 4, start: 21, hold: 5 }); const S = D.sim(P, 1.1); let real = 0, x = null; const dt = 1 / fps; while (!x && real < 35) { x = S.step(dt * 1.1, sched(real)); real += dt; } res.push([fps, x ? x.k : 'time', +S.T.toFixed(3), +S.t.toFixed(3)]); } out.fps = res; }
{ const a = rate({ delay: .4, noise: .8, fps: 30 }, 400), b = rate({ delay: .4, noise: .8, fps: 60 }, 400), c2 = rate({ delay: .4, noise: .8, fps: 144 }, 400); out.fpsBot = { 30: a.win, 60: b.win, 144: c2.win }; ok(Math.abs(parseFloat(a.win) - parseFloat(b.win)) < 4, 'fps diff'); }
/* 8) 플레이 중 설정 불변 */
{ const P = D.plan({ r: D.rng(8), map: 2 }); const snap = JSON.stringify(P); D.run(P, { seed: 3 }); ok(JSON.stringify(P) === snap, 'plan mutated'); out.planFrozen = true; }
out.bad = bad.slice(0, 10); out.badCount = bad.length;
console.log(JSON.stringify(out, null, 1));
