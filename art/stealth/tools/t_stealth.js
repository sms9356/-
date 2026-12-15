// 야간 경비 피하기 v6.5 자동 검증 — node t_stealth.js [판 수=1000]
// 15항목: 맵 선택 · 경비원 3 배치 · 가구 안 생성 없음 · 순찰 유효 · 벽 통과 없음 · 손전등=손 · 시작 안전 · 회전 자연 · 빛=판정 · 비상구 접근 · 제한 시간 안 탈출 · 가구가 길 안 막음 · 배율 중복 없음 · 대체 조합 · 다른 게임 영향 없음
const fs = require('fs'), path = require('path');
const D = require(fs.existsSync(path.join(__dirname, 'stealth_data.js')) ? './stealth_data.js' : '../src/stealth_data.js');
const N = +process.argv[2] || 1000, BUDGETS = [26, 30, 34, 41, 45, 67];
const res = {}, stat = { maps: {}, pats: {}, rots: {}, designs: {}, diffs: {}, exits: {}, starts: {}, tries: 0, fallback: 0, bestT: [], ms: 0, maxAV: 0, budgets: {} };
const fail = (k, m) => { (res[k] = res[k] || { ok: true, bad: [] }); res[k].ok = false; if (res[k].bad.length < 5) res[k].bad.push(m); };
const pass = k => { res[k] = res[k] || { ok: true, bad: [] }; };
const ITEMS = ['1 맵 선택', '2 경비원 3명 배치', '3 가구 안 생성 없음', '4 순찰 경로 유효', '5 벽 · 가구 통과 없음', '6 손전등 = 손', '7 시작 안전', '8 회전 자연', '9 보이는 빛 = 판정', '10 비상구 접근 가능', '11 제한 시간 안 탈출 가능', '12 가구가 길을 막지 않음', '13 배율 중복 없음', '14 대체 조합 작동', '15 다른 게임 영향 없음'];
ITEMS.forEach(pass);

/* 정적 도달(경비원 없이) */
function reach(G, s, inner) { const walk = D.walkCells(G), NX = D.PW / D.CW, NY = D.PH / D.CW, seen = new Uint8Array(NX * NY), q = []; const sc = Math.floor(s[0] / 12) + Math.floor(s[1] / 12) * NX; if (!walk[sc]) return false; seen[sc] = 1; q.push(sc);
  while (q.length) { const i = q.pop(), cx = i % NX, cy = (i / NX) | 0; if (Math.floor(cx / 2) === inner[0] && Math.floor(cy / 2) === inner[1]) return true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= NX || y >= NY) continue; const j = y * NX + x; if (walk[j] && !seen[j]) { seen[j] = 1; q.push(j); } } } return false; }

/* 1 맵 선택: 셔플 백 — 10판마다 10종 전부, 연속 중복 없음 */
{ const bag = []; let last = -1, prev = -1; const r = D.rng(99), cnt = {};
  for (let i = 0; i < N; i++) { const m = D.bagNext(bag, r, last); last = m; if (m === prev) fail(ITEMS[0], '연속 ' + m); prev = m; cnt[m] = (cnt[m] || 0) + 1; }
  if (Object.keys(cnt).length !== 10) fail(ITEMS[0], '맵 ' + Object.keys(cnt).length); stat.bagCount = cnt; }

/* 12 가구가 길을 막지 않음: 맵 × 출구 × 시작 × 선택 가구 모든 조합에서 정적 도달 + 모든 경로 유효 */
for (let mi = 0; mi < 10; mi++) { const def = D.DEFS[mi], no = (def.opt || []).length;
  for (let mask = 0; mask < (1 << no); mask++) { const on = [...Array(no)].map((_, i) => !!(mask >> i & 1));
    for (const e of def.exits) { const G = D.grid(def, on, e), inn = D.exitInner(e);
      for (const s of def.starts) if (!reach(G, [s[0] * 24 + 18, s[1] * 24 + 18], inn)) fail(ITEMS[11], `${def.id} 시작${s} 출구${e} 가구${mask}`);
      def.routes.forEach((rt, i) => { if (!D.routeOk(G, rt)) fail(ITEMS[11], `${def.id} 경로${i} 가구${mask}`); }); } } }

/* 14 대체 조합: 맵 · 난이도마다 seed로 만든 조합이 가장 빡빡한 시간(26초)에도 검증 통과 */
for (let mi = 0; mi < 10; mi++) for (let diff = 0; diff < 3; diff++) { const P = D.compose(mi, D.rng(D.FALLBACK[mi][diff]), diff);
  if (P.guards.length !== 3 || !D.startSafe(P)) fail(ITEMS[13], `${mi}/${diff} 시작`); const s = D.solve(P, 26 * .5); if (!s.ok) fail(ITEMS[13], `${mi}/${diff} ${s.why}`); }
/* 강제로 대체 조합 쓰게(시도 0번) */
{ const P = D.make({ seed: 5, map: 3, diff: 1, budget: 34, maxTry: 0 }); if (!P.fallback || !P.fbOk) fail(ITEMS[13], '강제 대체 실패'); stat.forcedFallback = { fallback: P.fallback, ok: P.fbOk, t: P.bestT }; }

/* 판 N개 */
const bag = []; let last = -1; const r0 = D.rng(2026);
for (let n = 0; n < N; n++) {
  const mi = D.bagNext(bag, r0, last); last = mi; const diff = n % 3, budget = BUDGETS[n % BUDGETS.length];
  const t0 = Date.now(), P = D.make({ seed: 1 + Math.floor(r0() * 1e9), map: mi, diff, budget }); stat.ms += Date.now() - t0;
  const def = P.def, G = P.G; stat.maps[def.id] = (stat.maps[def.id] || 0) + 1; stat.diffs[diff] = (stat.diffs[diff] || 0) + 1; stat.tries += P.tries; if (P.fallback) stat.fallback++; stat.bestT.push(P.bestT); stat.exits[def.id + P.exit] = 1; stat.starts[def.id + P.startT] = 1;
  (stat.budgets[budget] = stat.budgets[budget] || []).push(P.bestT);
  /* 2 */ if (P.guards.length !== 3) fail(ITEMS[1], `${n} 경비원 ${P.guards.length}`); if (new Set(P.guards.map(g => g.ri)).size !== 3) fail(ITEMS[1], `${n} 경로 겹침`); if (new Set(P.guards.map(g => g.design)).size !== 3) fail(ITEMS[1], `${n} 디자인 겹침`);
  P.guards.forEach(g => { stat.pats[g.pat] = (stat.pats[g.pat] || 0) + 1; stat.rots[g.rot] = (stat.rots[g.rot] || 0) + 1; stat.designs[g.design] = (stat.designs[g.design] || 0) + 1; });
  /* 3 */ if (D.boxHit(G, P.start[0], P.start[1])) fail(ITEMS[2], `${n} 시작이 가구 안`); if (D.solidAt(G, P.inner[0], P.inner[1])) fail(ITEMS[2], `${n} 출구 앞이 막힘`);
  for (const g of P.guards) for (const [x, y] of g.route.pts) if (D.solidAt(G, x, y)) fail(ITEMS[2], `${n} 순찰 지점이 가구 안`);
  /* 4 */ for (const g of P.guards) { if (!D.routeOk(G, g.route)) fail(ITEMS[3], `${n} ${def.id} 경로 ${g.ri}`); if (!(g.S.P > 0)) fail(ITEMS[3], `${n} 주기`); let t = 0; for (const s of g.S.segs) { if (Math.abs(s.t0 - t) > 1e-6 || !(s.d > 0)) fail(ITEMS[3], `${n} 구간 끊김`); t += s.d; } }
  /* 5 · 6 · 8 · 13: 한 주기를 1/120초로 훑음 */
  for (const g of P.guards) { let pa = null, pv = null, maxAV = 0; const dt = 1 / 120;
    for (let t = 0; t < g.S.P + .5; t += dt) { const s = D.guardAt(g, t);
      if (D.boxHit(G, s.x, s.y)) { fail(ITEMS[4], `${n} ${def.id} 경비원이 칸 밖 ${s.x.toFixed(0)},${s.y.toFixed(0)}`); break; }
      if (pa != null) { let da = s.a - pa; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI; maxAV = Math.max(maxAV, Math.abs(da) / dt); }
      if (pv && Math.hypot(s.x - pv[0], s.y - pv[1]) / dt > g.v * 1.02) fail(ITEMS[12], `${n} 경비원 순간이동/가속`);
      pa = s.a; pv = [s.x, s.y]; }
    stat.maxAV = Math.max(stat.maxAV, maxAV); if (maxAV > D.AVMAX + .1) fail(ITEMS[7], `${n} 회전 ${D.ROT[g.rot]} ${maxAV.toFixed(2)}rad/s`);
    if (g.k < .85 - 1e-9 || g.k > .95 + 1e-9) fail(ITEMS[12], `${n} 속도 배율 ${g.k}`);
    const mv = g.S.segs.find(s => s.k === 'move'); if (mv && Math.abs(Math.hypot(mv.x1 - mv.x, mv.y1 - mv.y) / mv.d - D.GSPEED * g.k) > 1e-6) fail(ITEMS[12], `${n} 이동 속도`);
    const s = D.guardAt(g, 3.3), C = D.cone(G, s, P.half, P.L); if (Math.abs(Math.hypot(C.ox - s.x, C.oy - s.y) - 8) > 1e-6 || Math.abs(C.a - s.a) > 1e-9) fail(ITEMS[5], `${n} 빛 시작점`); }
  /* 7 */ if (!D.startSafe(P) && !P.fallback) fail(ITEMS[6], `${n} 시작 안전`);
  for (let t = 0; t <= 2; t += .05) for (const g of P.guards) if (D.hit(D.cone(G, D.guardAt(g, t), P.half, P.L), P.start[0], P.start[1])) fail(ITEMS[6], `${n} 시작 ${t.toFixed(2)}초에 빛`);
  /* 9: 빛 다각형 안 점은 판정 참, 판정 참이면 검증용 근사도 참(보수적) */
  if (n % 5 === 0) { const rr = D.rng(n + 7); for (let k = 0; k < 160; k++) { const g = P.guards[k % 3], s = D.guardAt(g, rr() * 30), C = D.cone(G, s, P.half, P.L), x = C.ox + (rr() - .5) * 340, y = C.oy + (rr() - .5) * 340;
    const inside = D.inPoly(x, y, [[C.ox, C.oy]].concat(C.pts)), h = D.hit(C, x, y); if (inside && !h) fail(ITEMS[8], `${n} 다각형 안인데 판정 거짓`); if (h && !D.hitFast(C, x, y, D.PR + 4)) fail(ITEMS[8], `${n} 근사가 판정보다 좁음 ${x.toFixed(0)},${y.toFixed(0)}`); } }
  /* 10 */ if (!reach(G, P.start, P.inner)) fail(ITEMS[9], `${n} 정적 도달 불가`);
  /* 11 */ if (!P.fallback && !(P.bestT <= P.maxT + 1e-9)) fail(ITEMS[10], `${n} ${P.bestT} > ${P.maxT}`); if (P.fallback && !P.fbOk) fail(ITEMS[10], `${n} 대체 조합 검증 실패`);
}
/* 4(보강) 순찰 15종 · 회전 10종 · 디자인 8종 모두 나옴 */
if (Object.keys(stat.pats).length !== 15) fail(ITEMS[3], '순찰 종류 ' + Object.keys(stat.pats).length);
if (Object.keys(stat.rots).length !== 10) fail(ITEMS[7], '회전 종류 ' + Object.keys(stat.rots).length);
if (Object.keys(stat.designs).length !== 8) fail(ITEMS[1], '디자인 ' + Object.keys(stat.designs).length);
/* 15 다른 게임 영향 없음: 묶음 파일의 최상위 이름이 전부 SL_ / STEALTH_ 로 시작하고, 다른 게임 블록이 없음 */
{ const bf = [path.join(__dirname, 'stealth.js'), path.join(__dirname, '../../v48/stealth.js')].find(f => fs.existsSync(f));
  if (bf) { const b = fs.readFileSync(bf, 'utf8'), names = [...b.matchAll(/^(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/gm)].map(m => m[1]);
    const bad = names.filter(nm => !/^(SL_|STEALTH_)/.test(nm)); if (bad.length) fail(ITEMS[14], '최상위 이름 ' + bad.join(',')); const ids = [...b.matchAll(/add\(\{ id: '(\w+)'/g)].map(m => m[1]); if (ids.join() !== 'stealth') fail(ITEMS[14], '블록 ' + ids.join()); stat.topNames = names; }
  else stat.topNames = '(묶음 파일 없음 — 건너뜀)'; }

const bt = stat.bestT.filter(x => x != null).sort((a, b) => a - b), q = p => bt[Math.floor(p * (bt.length - 1))];
const summary = { N, pass: Object.values(res).every(v => v.ok), items: Object.fromEntries(ITEMS.map(k => [k, res[k].ok ? 'OK' : res[k].bad])),
  maps: stat.maps, diffs: stat.diffs, patrols: Object.keys(stat.pats).length, rots: Object.keys(stat.rots).length, designs: Object.keys(stat.designs).length, exitVariants: Object.keys(stat.exits).length, startVariants: Object.keys(stat.starts).length,
  triesAvg: +(stat.tries / N).toFixed(2), fallback: stat.fallback, msAvg: +(stat.ms / N).toFixed(1), bestT: { p10: q(.1), p50: q(.5), p90: q(.9), max: bt[bt.length - 1] }, maxAngularVel: +stat.maxAV.toFixed(2), forcedFallback: stat.forcedFallback,
  byBudget: Object.fromEntries(Object.entries(stat.budgets).map(([k, v]) => [k, +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2)])) };
console.log(JSON.stringify(summary, null, 1));
