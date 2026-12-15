/* 의자 컬링 자동 검증: node t_curling.js [회수] — 게임과 같은 curling_data.js를 그대로 씀 */
const D = require(process.argv[3] || '../src/curling_data.js');
const N = +(process.argv[2] || 1000);
const out = { runs: N, perMap: {}, perTarget: [0, 0, 0], perChair: {}, sameMapInRow: 0, fallback: 0, maxTries: 0, invalid: [], obsCount: {}, typeUse: {}, candUse: {}, outcomes: {}, zone: { minLo: 9, maxHi: -9, minWidth: 9 }, D: { min: 99, max: 0 }, distinctZones: 0 };
const bad = (k, x) => { if (out.invalid.length < 40) out.invalid.push(k + ' ' + JSON.stringify(x)); };
/* 1) 정적 검사: 맵 10종 × 목표 3 — 거리, 책상까지 여유, 장애물 없을 때 정답 */
const st = [];
for (const m of D.MAPS) for (let t = 0; t < 3; t++) {
  const L = D.lane(m, t), sw = D.sweep(m, [], t, D.PHY.RC), z = D.zones(m, [], t, false), zr = D.zones(m, [], t, true);
  st.push({ map: m.id, t, D: +L.D.toFixed(2), deskAt: +sw.s.toFixed(2), kind: sw.kind + sw.idx, room: +(sw.s - L.D).toFixed(2), lo: +z.lo.toFixed(3), hi: +z.hi.toFixed(3), red: +z.red.toFixed(3) });
  if (sw.kind !== 'desk' || sw.idx !== t) bad('static-lane', { m: m.id, t, sw });
  if (sw.s - L.D < D.PHY.TOL_RELAX + .05) bad('static-room', { m: m.id, t, room: sw.s - L.D });
  if (z.lo < .05 || zr.hi > .97) bad('static-zone', { m: m.id, t, z, zr });
  /* 다른 방향 직선은 자기 책상으로 가야 함(장애물 없을 때) */
  for (let li = 0; li < 3; li++) { const s2 = D.sweep(m, [], li, D.PHY.RC); if (s2.kind !== 'desk' || s2.idx !== li) bad('static-other', { m: m.id, li, s2 }); }
  /* 장식·가구 배치 금지 영역용: 시작점 · 목표 원이 방 안 */
  const R = D.room(m), T = D.target(m, t); if (T.x < R.x0 + 1.6 || T.x > R.x1 - 1.6) bad('static-target-wall', { m: m.id, t });
}
const zoneKeys = new Set(st.map(s => s.lo.toFixed(3))); out.distinctZones = zoneKeys.size;
/* 2) 무작위 1000회: 게임과 같은 셔플백 */
let bag = [], last = null;
const nextMap = () => { if (!bag.length) { bag = D.MAPS.map(m => m.id).sort(() => Math.random() - .5); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === last) bag.push(bag.shift()); } return bag.shift(); };
let cbag = [], clast = null;
const nextChair = () => { if (!cbag.length) { cbag = [...Array(10).keys()]; for (let i = 9; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cbag[i], cbag[j]] = [cbag[j], cbag[i]]; } if (cbag[0] === clast) cbag.push(cbag.shift()); } return clast = cbag.shift(); };
const t0 = Date.now();
for (let r = 0; r < N; r++) {
  const id = nextMap(); if (id === last) out.sameMapInRow++; last = id;
  const m = D.MAPS.find(q => q.id === id), ti = Math.floor(Math.random() * 3), ch = nextChair();
  out.perMap[id] = (out.perMap[id] || 0) + 1; out.perTarget[ti]++; out.perChair[ch] = (out.perChair[ch] || 0) + 1;
  const L = D.layout(m, ti);
  if (L.fallback) out.fallback++; out.maxTries = Math.max(out.maxTries, L.tries);
  const n = L.obs.length; out.obsCount[n] = (out.obsCount[n] || 0) + 1;
  if (n < m.count[0] || n > m.count[1]) bad('count', { id, n, fb: L.fallback });
  for (const o of L.obs) { out.typeUse[o.type] = (out.typeUse[o.type] || 0) + 1; out.candUse[id + o.ci] = 1; if (!m.types.includes(o.type) && !L.fallback) bad('type', { id, o }); }
  /* 겹침 · 시작/목표 · 벽 · 정답 경로 재검사 */
  L.obs.forEach((o, i) => { if (!D.validObstacle(m, L.obs.filter((_, j) => j !== i), o)) bad('overlap', { id, ti, o }); });
  if (!D.pathClear(m, L.obs, ti)) bad('path', { id, ti, obs: L.obs });
  const z = D.zones(m, L.obs, ti, false), zr = D.zones(m, L.obs, ti, true);
  out.zone.minLo = Math.min(out.zone.minLo, z.lo); out.zone.maxHi = Math.max(out.zone.maxHi, zr.hi); out.zone.minWidth = Math.min(out.zone.minWidth, z.hi - z.lo);
  out.D.min = Math.min(out.D.min, z.D); out.D.max = Math.max(out.D.max, z.D);
  /* 힘 범위로 실제 도달: 적정 힘이면 성공, 모자라면 부족/정렬, 넘치면 정렬/초과 */
  const sh = D.shot(m, L.obs, ti, ti, z.aim, false); if (sh.code !== 'SUCCESS') bad('aim', { id, ti, sh });
  const e1 = D.shot(m, L.obs, ti, ti, z.lo + .004, false), e2 = D.shot(m, L.obs, ti, ti, z.hi - .004, false); if (e1.code !== 'SUCCESS' || e2.code !== 'SUCCESS') bad('edge', { id, ti, e1: e1.code, e2: e2.code });
  const u = D.shot(m, L.obs, ti, ti, 0, false); if (u.code !== 'UNDER') bad('under', { id, ti, u: u.code });
  const ov = D.shot(m, L.obs, ti, ti, 1, false); if (ov.code !== 'OVER') bad('over', { id, ti, ov: ov.code, s: ov.s });
  const al = D.shot(m, L.obs, ti, ti, z.lo - .03, false); if (al.code !== 'ALIGN') bad('align', { id, ti, al: al.code });
  for (let li = 0; li < 3; li++) for (const pw of [.2, .5, .8, 1]) { const s = D.shot(m, L.obs, ti, li, pw, false); out.outcomes[s.code] = (out.outcomes[s.code] || 0) + 1; if (li !== ti && s.code === 'SUCCESS') bad('wrong-success', { id, ti, li }); if (s.z < D.room(m).z0 || Math.abs(s.x) > m.W / 2) bad('outside', { id, li, s }); }
}
out.ms = Date.now() - t0;
out.candUsed = Object.keys(out.candUse).length; out.candTotal = D.MAPS.reduce((a, m) => a + m.cand.length, 0); delete out.candUse;
out.types = Object.keys(out.typeUse).length;
out.static = st;
console.log(JSON.stringify(out, null, 1));
