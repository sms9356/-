// 회의실 인원 판 계획 검증(v8.0): 신원 모순 없음 · 인원 0~20 · 최종 인원 · 질문 시각
const fs = require('fs'), path = require('path'); const f = [path.join(__dirname, 'count.js'), path.join(__dirname, '../src/count.js')].find(p => fs.existsSync(p)); const src = fs.readFileSync(f, 'utf8');
const a = src.indexOf('const CT_PLAN'), b = src.indexOf('/* 방문객 20명'); const CT_PLAN = eval('(() => { ' + src.slice(a, b) + ' return CT_PLAN; })()');
let seed = 12345; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const res = {};
for (const relax of [false, true]) { let bad = 0, n = 20000; const why = {}, curHist = {}; let maxCur = 0, minCur = 99, endMin = 99, endMax = 0, askMax = 0, both = 0, pass = 0, same = 0, evSum = 0, startMin = 99, startMax = 0, deltaAbs = 0;
  for (let k = 0; k < n; k++) { const P = CT_PLAN(relax, R); const st = {}; const all = ['02', '03', '04', '05', '06', '07', '08', '09', '10']; for (let i = 0; i < 20; i++) all.push('g' + i); for (const id of all) st[id] = { in: P.first.includes(id), arr: -9, out: -9 };
    let cur = P.start, ok = true, lastT = 0, lastDone = 0; const fail = w => { ok = false; why[w] = (why[w] || 0) + 1; };
    if (new Set(P.first).size !== P.start) fail('firstDup');
    for (const e of P.ev) { if (e.t < lastT - 1e-9) fail('order'); lastT = e.t; const s = st[e.id]; if (!s) { fail('id'); continue; }
      if (e.d < 0) { if (!s.in) fail('leaveNotIn'); if (s.arr > e.t) fail('leaveBeforeArrive'); s.in = false; s.out = e.t + 1.65; cur--; lastDone = Math.max(lastDone, e.t + 1.65); }
      else if (e.d > 0) { if (s.in) fail('enterAlreadyIn'); if (s.out > e.t) fail('enterWhileBusy'); s.in = true; s.arr = e.t + 1.51; cur++; lastDone = Math.max(lastDone, e.t + 1.51); }
      else { if (s.in) fail('passInside'); if (s.out > e.t) fail('passWhileBusy'); s.out = e.t + 3.17; pass++; lastDone = Math.max(lastDone, e.t + 3.17); }
      if (cur < 0 || cur > 20) fail('range'); maxCur = Math.max(maxCur, cur); minCur = Math.min(minCur, cur); }
    if (cur !== P.cur) fail('cur'); if (P.inside.length !== P.cur) fail('insideLen'); if (P.inside.some(id => !st[id].in)) fail('insideIds');
    if (P.ev.length && P.ev[0].t < P.show + .3) fail('earlyEvent');
    for (const l of P.log) { if (l.in && l.out) both++; if (!l.in && !l.out) fail('emptyEvent'); }
    if (!ok) bad++; if (P.cur === P.start) same++; evSum += P.ev.length; deltaAbs += Math.abs(P.cur - P.start);
    curHist[P.cur] = (curHist[P.cur] || 0) + 1; endMin = Math.min(endMin, P.endT); endMax = Math.max(endMax, P.endT); askMax = Math.max(askMax, Math.max(P.endT, lastDone)); startMin = Math.min(startMin, P.start); startMax = Math.max(startMax, P.start); }
  res[relax ? 'relax' : 'normal'] = { n, bad, why, start: [startMin, startMax], minCur, maxCur, curHist, endT: [+endMin.toFixed(2), +endMax.toFixed(2)], latestAsk: +askMax.toFixed(2), bothPerGame: +(both / n).toFixed(2), passPerGame: +(pass / n).toFixed(2), peoplePerGame: +(evSum / n).toFixed(1), sameAsStart: +(same / n).toFixed(3), avgAbsDelta: +(deltaAbs / n).toFixed(2) }; }
console.log(JSON.stringify(res));
