// 맵 · 난이도별 기본 조합 seed 찾기 → stealth_data.js의 FALLBACK에 기록
const fs = require('fs'), D = require('./stealth_data.js');
const out = [];
for (let mi = 0; mi < 10; mi++) { const row = [];
  for (let diff = 0; diff < 3; diff++) {
    let found = 0;
    for (let s = 1; s < 4000 && !found; s++) { const P = D.compose(mi, D.rng(s * 7919 + mi * 101 + diff), diff); if (P.guards.length < 3 || !D.startSafe(P)) continue;
      const r1 = D.solve(P, 26 * .5, { margin: D.PR + 10 }); if (!r1.ok) continue; found = s * 7919 + mi * 101 + diff; }
    row.push(found); }
  out.push(row); }
console.log(JSON.stringify(out));
const p = __dirname + '/stealth_data.js'; let s = fs.readFileSync(p, 'utf8');
s = s.replace(/let FALLBACK = \[.*?\];/, 'let FALLBACK = ' + JSON.stringify(out).replace(/,/g, ', ') + ';'); fs.writeFileSync(p, s);
