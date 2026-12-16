// 회의실 인원 판 계획 검증: 신원 모순 없음 · 인원 범위 · 최종 인원
const fs = require('fs'); const src = fs.readFileSync(__dirname + '/../src/count.js', 'utf8');
const a = src.indexOf('const CT_PLAN'), b = src.indexOf("add({ id: 'count'"); const CT_PLAN = eval('(() => { ' + src.slice(a, b) + ' return CT_PLAN; })()');
let seed = 12345; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const res = {};
for (const relax of [false, true]) { let bad = 0, short = 0, n = 20000; const curHist = {}, evHist = {}, why = {}; let maxCur = 0, minCur = 9, endMin = 99, endMax = 0;
  for (let k = 0; k < n; k++) { const P = CT_PLAN(relax, R); const st = {}; for (const id of ['02', '03', '04', '05', '06', '07', '08', '09', '10']) st[id] = { in: P.first.includes(id), arr: -9, out: -9 };
    let cur = P.start, ok = true; const fail = w => { ok = false; why[w] = (why[w] || 0) + 1; };
    let lastT = 0; for (const e of P.ev) { if (e.t < lastT - 1e-9) fail('order'); lastT = e.t; const s = st[e.id];
      if (e.d < 0) { if (!s.in) fail('leaveNotIn'); if (s.arr > e.t) fail('leaveBeforeArrive'); s.in = false; s.out = e.t + 1.65; cur--; }
      else { if (s.in) fail('enterAlreadyIn'); if (s.out > e.t) fail('enterWhileLeaving'); s.in = true; s.arr = e.t + 1.51; cur++; }
      if (cur < 0 || cur > 7) fail('range'); maxCur = Math.max(maxCur, cur); minCur = Math.min(minCur, cur); }
    if (cur !== P.cur) fail('cur'); if (P.inside.length !== P.cur) fail('insideLen'); if (P.inside.some(id => !st[id].in)) fail('insideIds');
    if (P.ev.length && P.endT < P.ev[P.ev.length - 1].t + 1.3 - .46) fail('endT');
    if (P.log.length < (relax ? 4 : 6)) short++; if (!ok) bad++;
    curHist[P.cur] = (curHist[P.cur] || 0) + 1; evHist[P.ev.length] = (evHist[P.ev.length] || 0) + 1; endMin = Math.min(endMin, P.endT); endMax = Math.max(endMax, P.endT); }
  res[relax ? 'relax' : 'normal'] = { n, bad, why, skippedEventPlans: short, curHist, evHist, minCur, maxCur, endT: [+endMin.toFixed(2), +endMax.toFixed(2)] }; }
console.log(JSON.stringify(res, null, 1));
