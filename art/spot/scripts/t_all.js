const P = require('./spot_paint.js'), D = require('./spot_data.js'), { sheet } = require('./png.js');
const W = P.W, H = P.H; let errs = [];
const tile = (p, o) => { try { return P.paint(D.spotLook(p), o); } catch (e) { errs.push((p.costumeId || p.npcId) + ' ' + JSON.stringify(o) + ' ' + e.message); return null; } };
// 직원 10명 × 분장 10: 앞 · 옆 걷기 · 뒤
for (let ci = 0; ci < 10; ci++) {
  const t = [];
  for (let k = 0; k < 10; k++) { const p = D.spotStaff(ci, k); t.push(tile(p, { dir: 'F', walk: -1 }), tile(p, { dir: 'R', walk: 2 }), tile(p, { dir: 'B', walk: 5 })); }
  sheet('pv_c' + ci + '.png', t, 6, W, H, 2);
}
const r = D.spotRng(7), n = [];
for (let i = 0; i < D.SPOT_NPCS.length; i++) { const p = D.spotNpc(r, i, false); n.push(tile(p, { dir: 'F', walk: -1 }), tile(p, { dir: 'L', walk: 1 })); }
sheet('pv_npc.png', n, 10, W, H, 2);
console.log('errs', errs.length, errs.slice(0, 15));
