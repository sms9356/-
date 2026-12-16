const G = require('../src/grill_data.js');
const out = {};
for (const dk of ['easy', 'normal', 'hard']) for (const react of [.3, .6, 1.0, 1.5]) {
  let ok = 0, fail = {}, ts = [], gen = 0, minGap = 9, overlap = 0, outside = 0;
  for (let s = 1; s <= 1000; s++) {
    const g = G.generate(s * 7919, dk); if (!g) { gen++; continue; }
    for (const a of g.meats) { if (Math.hypot(a.x, a.z) > .5 + 1e-9) outside++; for (const b of g.meats) if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < .58) overlap++; }
    const r1 = g.meats.map(m => m.ready1).sort((a, b) => a - b); for (let i = 1; i < r1.length; i++) minGap = Math.min(minGap, r1[i] - r1[i - 1]);
    const r = G.simulate(g, react); if (r.ok) { ok++; ts.push(r.t); } else fail[r.why] = (fail[r.why] || 0) + 1;
  }
  ts.sort((a, b) => a - b);
  out[dk + '@' + react] = { ok, fail, genFail: gen, overlap, outside, minGap: +minGap.toFixed(2), t50: ts.length ? +ts[ts.length >> 1].toFixed(1) : null, t95: ts.length ? +ts[Math.floor(ts.length * .95)].toFixed(1) : null, tmax: ts.length ? +ts[ts.length - 1].toFixed(1) : null };
}
console.log(JSON.stringify(out, null, 0).replace(/},/g, '},\n'));
console.log('FLIP_T', G.FLIP_T.toFixed(2), 'SERVE_T', G.SERVE_T.toFixed(2));
