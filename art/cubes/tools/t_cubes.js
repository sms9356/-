// node t_cubes.js — 재고 실사 데이터 검증
const D = require('../src/cubes_data.js');
const out = { patterns: D.PATTERNS.length, bad: [] };
// 1) 패턴 × 변형 8가지: 가시성 · 합계
const cov = {}; const weak = [];
for (const p of D.PATTERNS) {
  const k = p.difficulty + ':' + p.totalBoxes; cov[k] = (cov[k] || 0) + 1;
  if (p.totalBoxes < D.MIN || p.totalBoxes > D.MAX) out.bad.push(['range', p.patternId, p.totalBoxes]);
  let okV = 0, minA = 99;
  for (let v = 0; v < 8; v++) { const g = D.variant(p.heightGrid, v), bx = D.boxesOf(g, 0, 0); if (bx.length !== p.totalBoxes) out.bad.push(['sum', p.patternId, v]);
    const vis = D.visibility(bx); if (vis.ok) okV++; minA = Math.min(minA, vis.minAngles);
    if (!vis.ok) out.bad.push(['hidden', p.patternId, v, vis.per.map(x => x.angles).join(',')]); }
  weak.push([p.patternId, minA]);
}
out.coverage = cov; out.weakest = weak.sort((a, b) => a[1] - b[1]).slice(0, 6);
for (const d of ['easy', 'normal', 'hard']) for (let n = D.MIN; n <= D.MAX; n++) if (!cov[d + ':' + n]) out.bad.push(['nocov', d, n]);
// 2) 1000판 × 난이도
const dist = {}, pats = {}, opts = { asc: 0, pos: [0, 0, 0, 0], far: 0 }, pal = {};
for (const dk of ['easy', 'normal', 'hard']) {
  dist[dk] = {};
  for (let s = 1; s <= 1000; s++) {
    const G = D.generate(s * 7919 + dk.length, dk); if (!G) { out.bad.push(['null', dk, s]); continue; }
    const n = G.boxes.length; dist[dk][n] = (dist[dk][n] || 0) + 1; pats[G.pattern.patternId] = 1;
    const [pw, pd] = G.pattern.palletSize; pal[pw + 'x' + pd + ':' + n] = (pal[pw + 'x' + pd + ':' + n] || 0) + 1;
    if (n !== G.answer || n !== G.pattern.totalBoxes || n < 5 || n > 10) out.bad.push(['count', dk, s]);
    const hs = G.pattern.heightGrid.flat().reduce((a, b) => a + b, 0); if (hs !== n) out.bad.push(['grid', dk, s]);
    const ids = new Set(G.boxes.map(b => b.gridX + ',' + b.gridY + ',' + b.gridZ)); if (ids.size !== n) out.bad.push(['overlap', dk, s]);
    for (const b of G.boxes) { if (b.gridX < 0 || b.gridY < 0 || b.gridX >= pw || b.gridY >= pd) out.bad.push(['out', dk, s]);
      if (b.gridZ > 0 && !ids.has(b.gridX + ',' + b.gridY + ',' + (b.gridZ - 1))) out.bad.push(['float', dk, s]); }
    if (!G.vis.ok) out.bad.push(['vis', dk, s]);
    const o = G.options; if (o.length !== 4 || new Set(o).size !== 4 || !o.includes(n) || o.some(v => v < 5 || v > 10)) out.bad.push(['opt', dk, s, o]);
    if (o.every((v, i) => !i || v > o[i - 1])) opts.asc++; opts.pos[o.indexOf(n)]++; if (o.some(v => Math.abs(v - n) > 3)) opts.far++;
    if (G.rotation.angle0 < 0 || G.rotation.angle0 > 359 || Math.abs(G.rotation.dir) !== 1) out.bad.push(['rot', dk, s]);
  }
}
out.dist = dist; out.patternsUsed = Object.keys(pats).length; out.options = opts; out.pallets = Object.keys(pal).length;
// 3) 회전 조작
const R = D.rotation({ angle0: 100, dir: 1, speed: 30 }); const rt = {};
for (let i = 0; i < 60; i++) R.update(1 / 60); rt.auto1s = +R.angle.toFixed(2);                       // 130
for (let i = 0; i < 720; i++) R.update(1 / 60); rt.rev12s = +R.spun.toFixed(1);                       // 390 = 13 s × 30
R.dragStart(); R.drag(100); const a1 = R.angle; for (let i = 0; i < 120; i++) R.update(1 / 60); rt.dragHeld = +(R.angle - a1).toFixed(3); R.dragEnd();
const a2 = R.angle; for (let i = 0; i < 80; i++) R.update(1 / 60); rt.pauseAfter = +(R.angle - a2).toFixed(3);   // 1.33 s < 1.5 → 0
for (let i = 0; i < 30; i++) R.update(1 / 60); rt.resumed = +(R.angle - a2).toFixed(2) > 0;
R.toggle(); const a3 = R.angle; for (let i = 0; i < 300; i++) R.update(1 / 60); rt.offStays = R.angle === a3;
R.step(1); for (let i = 0; i < 30; i++) R.update(1 / 60); rt.stepPlus = +((R.angle - a3 + 360) % 360).toFixed(2);
for (let i = 0; i < 200; i++) R.update(1 / 60); rt.offAfterStep = +((R.angle - a3 + 360) % 360).toFixed(2);
R.step(-1); R.step(-1); for (let i = 0; i < 30; i++) R.update(1 / 60); rt.twoMinus = +((R.angle - a3 + 360) % 360).toFixed(2);
R.key(1, true); for (let i = 0; i < 60; i++) R.update(1 / 60); R.key(1, false); rt.key1s = +((R.angle - a3 + 360) % 360).toFixed(2);
R.reset(); for (let i = 0; i < 30; i++) R.update(1 / 60); rt.reset = +R.angle.toFixed(2);
R.toggle(); for (let i = 0; i < 30; i++) R.update(1 / 60); rt.autoOn = R.isAuto();
const R2 = D.rotation({ angle0: 10, dir: -1, speed: 30 }); for (let i = 0; i < 60; i++) R2.update(1 / 60); rt.ccw = +R2.angle.toFixed(2);   // 340
R2.stop(); const a4 = R2.angle; R2.step(1); R2.drag(50); for (let i = 0; i < 60; i++) R2.update(1 / 60); rt.stopped = R2.angle === a4;
// dt 크기 무관
const R3 = D.rotation({ angle0: 0, dir: 1, speed: 30 }), R4 = D.rotation({ angle0: 0, dir: 1, speed: 30 });
for (let i = 0; i < 30; i++) R3.update(1 / 30); for (let i = 0; i < 144; i++) R4.update(1 / 144); rt.dtFree = Math.abs(R3.angle - R4.angle) < 1e-6;
out.rot = rt;
const exp = { auto1s: 130, pauseAfter: 0, resumed: true, offStays: true, stepPlus: 45, offAfterStep: 45, twoMinus: 315, key1s: 75, reset: 100, autoOn: true, ccw: 340, stopped: true, dtFree: true, dragHeld: 0 };
for (const k in exp) if (rt[k] !== exp[k]) out.bad.push(['rot:' + k, rt[k], exp[k]]);
console.log(JSON.stringify(out, null, 1));
