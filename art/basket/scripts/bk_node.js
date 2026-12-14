const B = require('./basket_data.js'); const C = B.BASKET_CONFIG, V = B.BASKET_VIEW;
const cam = B.basketCam(V);
console.log('kim rect', B.basketKimRect(cam, V).map(v => v.toFixed(0)).join(','), 'release px', B.basketProject(cam, ...V.RELEASE).map(v => v.toFixed(0)).join(','));
for (const relax of [false, true]) for (const bid of ['BIN01', 'BIN06', 'BIN10']) for (const [x, z] of [[0.5, -6.6], [3, -8.5], [-2, -8.5], [0.5, -11]]) {
  const b = B.basketBin(bid, x, z, relax, C), aim = [x, C.BIN_HEIGHT, z]; const ok = [];
  for (let p = 0; p <= 1.0001; p += .02) { const r = B.basketSimShot(V.RELEASE, B.basketVel(V.RELEASE, aim, p, C), b, [], C); if (r.goal) ok.push(+p.toFixed(2)); }
  const pv = B.basketPreview(V.RELEASE, B.basketVel(V.RELEASE, aim, .5, C), b, [], C);
  console.log(relax ? 'R' : 'N', bid, x, z, 'goal powers', ok.length ? ok[0] + '..' + ok[ok.length - 1] + ' (' + ok.length + ')' : 'none', 'preview', pv.kind, B.basketVisible(cam, b, V).ok ? 'vis' : 'HIDDEN ' + B.basketVisible(cam, b, V).why);
}
// sampler
let rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(42);
for (const relax of [false, true]) { const st = { A: 0, B: 0, C: 0, fb: 0 }; let maxT = 0;
  for (let i = 0; i < 3000; i++) { const p = B.basketPlace(rnd, ['A', 'B', 'BC'][i % 3], relax, ['BIN01', 'BIN06', 'BIN07', 'BIN10'][i % 4], C, V, null); if (p.fallback) st.fb++; else st[p.zone]++; maxT = Math.max(maxT, p.tries); }
  console.log(relax ? 'relax' : 'normal', JSON.stringify(st), 'maxTries', maxT); }
