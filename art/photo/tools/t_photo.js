// 단체사진 데이터 검사: 시드 1000 × 난이도 3 — 창 보장 · 창 안 모두 OPEN · 첫 창 시각 · 2장 찍을 수 있는 시각 · 봇(반응 지연)
const P = require('../src/photo_data.js');
const out = {};
for (const dk of ['easy', 'normal', 'hard']) {
  const D = P.DIFF[dk]; let bad = 0, winBad = 0, firstMax = 0, twoMax = 0, spansPerWin = [], botFail = { r02: 0, r035: 0 }, closedFrac = 0, kinds = {};
  for (let s = 1; s <= 1000; s++) {
    const g = P.generate(s * 7919, dk, 10);
    if (g.people.length !== 10 || new Set(g.people.map(p => p.id)).size !== 10) bad++;
    for (const p of g.people) for (const b of p.ev) { const k = b.eyes !== 'B' ? 'wink' : b.style; kinds[k] = (kinds[k] || 0) + 1; }
    /* 창 안은 언제나 모두 OPEN */
    for (const w of g.wins.slice(0, 6)) for (let t = w[0]; t <= w[1]; t += .01) if (!P.judge(g, t).ok) { winBad++; break; }
    const spans = P.openSpans(g, 0, 16, .01).filter(x => x[1] - x[0] >= D.minWin - .011);
    firstMax = Math.max(firstMax, spans[0] ? spans[0][0] : 99);
    /* 두 장: 첫 창 + 촬영 잠금(0.9초) 뒤의 다음 창 */
    const a = spans[0], b = a && spans.find(x => x[0] >= a[0] + .9 || x[1] - Math.max(x[0], a[0] + .9) >= D.minWin * .5);
    twoMax = Math.max(twoMax, b ? b[0] : 99);
    spansPerWin.push(spans.filter(x => x[0] < 12).length);
    /* 봇: 모두 눈 뜬 순간을 보고 react초 뒤에 누름 → 그 순간 판정 */
    for (const [key, react] of [['r02', .2], ['r035', .35]]) {
      let got = 0, t = 0, lock = 0; const all = P.openSpans(g, 0, 16, .01);
      for (const sp of all) { if (sp[1] - sp[0] < react + .02) continue; const shot = Math.max(sp[0], lock) + react; if (shot >= sp[1]) continue; if (P.judge(g, shot).ok) { got++; lock = shot + .9; } if (got >= 2) { t = shot; break; } }
      if (got < 2 || t > 13.5) botFail[key]++;
    }
    let c = 0, m = 0; for (let t = 0; t < 12; t += .05) { m++; if (!P.judge(g, t).ok) c++; } closedFrac += c / m;
  }
  spansPerWin.sort((x, y) => x - y);
  out[dk] = { bad, winBad, firstMax: +firstMax.toFixed(2), twoShotMax: +twoMax.toFixed(2), windows12s_min: spansPerWin[0], windows12s_med: spansPerWin[500], botFail, busyFrac: +(closedFrac / 1000).toFixed(2), kinds };
}
console.log(JSON.stringify(out, null, 1));
