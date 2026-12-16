// 낙하산 퇴근 작전 v7.3 — 생성기 전체 검사: 난이도 3종 × 시드 10,000개(+ 완화 1,000개), 작업자 스레드로 나눠 실행
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const os = require('os');
const D = require('./para_data.js');
const N = +(process.argv[2] || 10000);

function run(dk, s0, s1, relax) {
  const r = { n: 0, fallback: 0, tries: {}, pats: {}, obs: {}, ev: {}, evN: {}, bad: [], patRepeat: 0, evGap: 0, evEarly: 0, evLast: 0, moveScreen: 0, maxScreen: 0, scr: {}, t: [], obsN: [], slope: 0, wmin: 1e9, wmax: 0, botFail: 0, perFloor: {} };
  for (let s = s0; s < s1; s++) {
    const seed = (s * 2654435761) >>> 0, M = D.generate(seed, dk, relax); r.n++;
    if (M.fallback) r.fallback++; r.tries[M.tries] = (r.tries[M.tries] || 0) + 1;
    if (M.check.bad.length) { r.botFail++; if (r.bad.length < 10) r.bad.push([seed, M.check.bad.join(',')]); }
    r.slope = Math.max(r.slope, M.check.slope);
    const seen = new Set(); for (const p of M.path.pats) { if (seen.has(p)) r.patRepeat++; seen.add(p); r.pats[p] = (r.pats[p] || 0) + 1; }
    for (let d = 0; d < D.DEND; d += 4) { const w = D.pathAt(M.path.wf, d) / D.PW; r.wmin = Math.min(r.wmin, w); r.wmax = Math.max(r.wmax, w); }
    for (const o of M.obs) { r.obs[o.id] = (r.obs[o.id] || 0) + 1; const f = D.floorOf(o.y); r.perFloor[f] = (r.perFloor[f] || 0) + 1; }
    r.obsN.push(M.obs.length);
    /* 한 화면(높이 H) 안의 장애물 수 · 움직이는 장애물 수 */
    for (let y = D.TOP; y <= D.G - D.H; y += 40) { const ins = M.obs.filter(o => o.y >= y && o.y < y + D.H); r.maxScreen = Math.max(r.maxScreen, ins.length); const cy = y + D.H / 2, k = cy < D.TOP + 3.5 * D.FH ? 'top' : cy < D.TOP + 7 * D.FH ? 'mid' : 'low'; (r.scr[k] = r.scr[k] || []).push(ins.length);
      if (ins.filter(o => D.OBI[o.id].mv).length > 1) r.moveScreen++; }
    r.evN[M.events.length] = (r.evN[M.events.length] || 0) + 1;
    M.events.forEach((e, i) => { r.ev[e.type] = (r.ev[e.type] || 0) + 1; if (e.d0 < 2 * D.VFALL - 1) r.evEarly++; if (e.d1 > D.DEND - D.FH) r.evLast++; if (i && e.d0 - M.events[i - 1].d0 < 5 * D.VFALL - 1) r.evGap++; });
    r.t.push(M.check.bots[0].t);
  }
  return r;
}
if (!isMainThread) { const { dk, s0, s1, relax } = workerData; parentPort.postMessage(run(dk, s0, s1, relax)); }
else {
  const t0 = Date.now(), cores = Math.max(2, os.cpus().length - 1);
  const job = (dk, n, relax, off) => Promise.all(Array.from({ length: cores }, (_, i) => new Promise((res, rej) => {
    const a = off + Math.floor(n * i / cores), b = off + Math.floor(n * (i + 1) / cores);
    const w = new Worker(__filename, { workerData: { dk, s0: a, s1: b, relax }, argv: [String(N)] }); w.on('message', res); w.on('error', rej); })));
  const merge = rs => rs.reduce((A, r) => { if (!A) return r; for (const k of ['n', 'fallback', 'patRepeat', 'evGap', 'evEarly', 'evLast', 'moveScreen', 'botFail']) A[k] += r[k];
    for (const k of ['tries', 'pats', 'obs', 'ev', 'evN', 'perFloor']) for (const [q, v] of Object.entries(r[k])) A[k][q] = (A[k][q] || 0) + v;
    for (const k of ['top', 'mid', 'low']) A.scr[k] = (A.scr[k] || []).concat(r.scr[k] || []);
    A.bad = A.bad.concat(r.bad).slice(0, 10); A.t = A.t.concat(r.t); A.obsN = A.obsN.concat(r.obsN); A.slope = Math.max(A.slope, r.slope); A.wmin = Math.min(A.wmin, r.wmin); A.wmax = Math.max(A.wmax, r.wmax); A.maxScreen = Math.max(A.maxScreen, r.maxScreen); return A; }, null);
  const avg = a => +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2), pct = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(p * (b.length - 1))]; };
  (async () => {
    const out = {};
    for (const [dk, n, relax, off] of [['easy', N, false, 0], ['normal', N, false, 100000], ['hard', N, false, 200000], ['easy', Math.round(N / 10), true, 300000]]) {
      const r = merge(await job(dk, n, relax, off)), key = dk + (relax ? '_relax' : '');
      out[key] = { n: r.n, fallback: r.fallback, botFail: r.botFail, bad: r.bad, tries: r.tries, patterns: Object.keys(r.pats).length, patRepeat: r.patRepeat, obstacleTypes: Object.keys(r.obs).length,
        obsAvg: avg(r.obsN), obsMin: Math.min(...r.obsN), obsMax: Math.max(...r.obsN), perScreen: { top: avg(r.scr.top), mid: avg(r.scr.mid), low: avg(r.scr.low), max: r.maxScreen }, movingTwoOnScreen: r.moveScreen,
        events: r.ev, eventTypes: Object.keys(r.ev).length, evPerGame: r.evN, evGap: r.evGap, evEarly: r.evEarly, evLastFloor: r.evLast, slope: r.slope, widthPW: [+r.wmin.toFixed(2), +r.wmax.toFixed(2)],
        fallT: { avg: avg(r.t), p5: pct(r.t, .05), p95: pct(r.t, .95) }, perFloor: r.perFloor };
      console.error(key, 'done', ((Date.now() - t0) / 1000).toFixed(1) + 's');
    }
    out.allTypes = [...new Set(Object.values(out).flatMap(o => Object.keys(o.events || {})))].length;
    out.allObs = D.OB.length; out.sec = +((Date.now() - t0) / 1000).toFixed(1); out.cores = cores;
    console.log(JSON.stringify(out, null, 1));
  })();
}
