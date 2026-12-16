/* node t_pour.js [N] — 판 생성 · 성공 구간 · 시간 예산 · 봇 검사 */
const D = require('./pour_data.js');
const N = +(process.argv[2] || 10000);
const out = {};
for (const dk of ['easy', 'normal', 'hard', 'relax']) {
  const k = dk === 'relax' ? 'easy' : dk, Df = D.DIFF[k];
  const s = { n: 0, fallback: 0, tries: {}, minWin: 9, winSum: 0, winN: 0, maxTotal: 0, totSum: 0, ev: {}, cups: {}, tgtMin: 1, tgtMax: 0, fullMin: 99, fullMax: 0, ev0: 0, repeatCup: 0, sameEvRow: 0,
    bot: { perfect: 0, r18: 0, r25: 0, r30: 0, early: 0 }, fullTimes: [], badCheck: 0 };
  for (let i = 0; i < N; i++) {
    const G = D.generate(i * 2654435761 >>> 0, k, { relax: dk === 'relax' });
    s.n++; if (G.fallback) s.fallback++; s.tries[G.tries] = (s.tries[G.tries] || 0) + 1;
    s.maxTotal = Math.max(s.maxTotal, G.total); s.totSum += G.total;
    if (new Set(G.cups.map(c => c.cup)).size < 3) s.repeatCup++;
    G.cups.forEach((c, j) => {
      const st = D.cupStats(c); s.minWin = Math.min(s.minWin, st.win); s.winSum += st.win; s.winN++;
      s.ev[c.event || '-'] = (s.ev[c.event || '-'] || 0) + 1; s.cups[c.cup] = (s.cups[c.cup] || 0) + 1;
      s.tgtMin = Math.min(s.tgtMin, c.target); s.tgtMax = Math.max(s.tgtMax, c.target);
      const ft = c.full / c.flow; s.fullMin = Math.min(s.fullMin, ft); s.fullMax = Math.max(s.fullMax, ft);
      if (j === 0 && c.event) s.ev0++; if (j > 0 && c.event && c.event === G.cups[j - 1].event) s.sameEvRow++;
      if (D.checkCup(c, Df)) s.badCheck++;
    });
    const b0 = D.bot(G, { react: 0 }); if (b0.ok) s.bot.perfect++;
    if (D.bot(G, { react: .18, lead: .02 }).ok) s.bot.r18++;
    if (D.bot(G, { react: .25 }).ok) s.bot.r25++;
    if (D.bot(G, { react: .30 }).ok) s.bot.r30++;
  }
  s.avgWin = +(s.winSum / s.winN).toFixed(3); s.avgTotal = +(s.totSum / s.n).toFixed(2); s.minWin = +s.minWin.toFixed(3); s.fullMin = +s.fullMin.toFixed(2); s.fullMax = +s.fullMax.toFixed(2);
  delete s.winSum; delete s.winN; delete s.totSum; delete s.fullTimes;
  for (const b in s.bot) s.bot[b] = +(s.bot[b] / N * 100).toFixed(1);
  out[dk] = s;
}
/* 컵별 부피↔높이: 원뿔대에서 목표 높이 50% · 85% 의 부피 비율 */
out.cupVol = D.CUPS.map(c => [c.id, +D.volOf(c, .5).toFixed(3), +D.volOf(c, .85).toFixed(3), +D.fracOf(c, D.volOf(c, .7)).toFixed(4)]);
console.log(JSON.stringify(out, null, 1));
