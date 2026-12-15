/* 지력상사 차량 퇴근 — 자동 검사 1000판(14항목) */
const D = require(process.argv[3] || '../src/kick_data.js');
const N = +process.argv[2] || 1000;
const t0 = Date.now(); const bad = []; const B = (k, ...a) => { if (bad.length < 40) bad.push([k, ...a]); };
const st = { maps: {}, rep: 0, veh: {}, obs: {}, pats: {}, win: 0, winSlow: 0, regen: 0, basic: 0, fb: 0, maxMs: 0, maxTries: 0, minVis: 99, minGap: 99, allBlk: 0, laneBad: 0, overlap: 0, spawnOn: 0, notOk: 0, objs: 0 };
const bag = []; let last = -1;
for (let i = 0; i < N; i++) {
  const r = D.rng(7000 + i * 3), m = D.bagNext(bag, r, last); if (m === last) st.rep++; last = m; st.maps[m] = (st.maps[m] || 0) + 1;
  const relax = i % 10 === 9, ts = Date.now();
  const C = D.course({ r, map: m, relax }); const ms = Date.now() - ts; st.maxMs = Math.max(st.maxMs, ms); st.maxTries = Math.max(st.maxTries, C.tries || 0);
  st.regen += C.regen > 0 ? 1 : 0; st.basic += C.basic ? 1 : 0; st.fb += C.fallbacks; st.objs += C.objs.length;
  C.log.forEach(l => st.pats[D.PAT[l.p]] = (st.pats[D.PAT[l.p]] || 0) + 1);
  /* 2 · 3 차선 중심 · 4차선 */
  for (const o of C.objs) { if (!(o.l >= 0 && o.l <= 3 && Number.isInteger(o.l))) st.laneBad++; if (o.v != null) st.veh[D.VEH[o.v].id] = (st.veh[D.VEH[o.v].id] || 0) + 1; else st.obs[D.OBS[o.o].id] = (st.obs[D.OBS[o.o].id] || 0) + 1;
    /* 7 바로 앞 생성 없음: 처음엔 화면 밖(위), 화면에 보이고 나서 주인공 줄에 닿기까지 */
    const hb = D.hitOf(o); if (D.yTop(o, 0, relax) + hb.H > 0) { st.spawnOn++; B('spawnOn', i); }
    const sVis = (o.D0 - D.HY - hb.H) / o.r, tVis = D.tOfS(Math.max(0, sVis), relax), tHit = D.blockSpan(o, relax)[0]; if (D.solid(o)) st.minVis = Math.min(st.minVis, tHit - tVis); }
  /* 6 · 10 같은 차선 겹침 없음 · 간격 */
  for (let a = 0; a < C.objs.length; a++) for (let b = a + 1; b < C.objs.length; b++) { const A = C.objs[a], Bo = C.objs[b]; if (A.l !== Bo.l) continue;
    for (let s = 0; s < D.S(C.T, relax) + 400; s += 6) { const ya = D.HY - A.D0 + A.r * s, yb = D.HY - Bo.D0 + Bo.r * s, ha = D.hitOf(A).H, hb = D.hitOf(Bo).H; if (Math.max(ya, yb) < -100 || Math.min(ya, yb) > D.VIEW) continue; const gap = ya < yb ? yb - (ya + ha) : ya - (yb + hb); st.minGap = Math.min(st.minGap, gap); if (gap < 0) { st.overlap++; B('overlap', i, a, b); break; } } }
  /* 8 네 차선 동시 차단 없음 · 11 목표 시간 완주 가능 */
  if (D.allBlocked(C.objs, relax, C.T)) { st.allBlk++; B('allBlk', i); }
  if (!C.ok) { st.notOk++; B('notOk', i); }
  /* 9 차선 변경 시간 안에 실제 회피: 0.3초 늦게 보는 봇 · 0.45초 봇 */
  if (D.bot(C, { r: D.rng(i + 1), delay: .3 }).win) st.win++; else B('bot', i, m);
  if (D.bot(C, { r: D.rng(i + 2), delay: .45, every: .15 }).win) st.winSlow++;
  if (D.bot(C, { r: D.rng(i + 3), delay: .3, pref: 'X' }).win) st.winX = (st.winX || 0) + 1;
}
/* 12 기본 패턴 대체: 일부러 기본 코스를 만들어 검증 */
let basicOk = 0; for (let i = 0; i < 50; i++) { const C = D.course1({ r: D.rng(i + 55), map: i % 10, relax: false, basic: true }); if (C.ok && D.bot(C, { r: D.rng(i), delay: .3 }).win) basicOk++; }
let fpsSame = 0, fpsN = 0;
/* 위 프레임 독립 검사는 아래 별도 함수로 */
function fpsRun(C, plan, fps) { const c = D.car(false); let k = 0; const dt = 1 / fps; for (let f = 0; f < C.T * fps + 2; f++) { let left = dt; while (left > 1e-9) { while (k < plan.length && plan[k][0] <= c.t + 1e-9) { c.press(plan[k][1]); k++; } const h = Math.min(D.SUB, left); left -= h; c.step(h); if (c.t >= C.T) return 'win'; const o = D.hits(c, C.objs, false); if (o) return 'hit@' + c.t.toFixed(2); } } return 'win'; }
fpsSame = 0; fpsN = 0;
for (let i = 0; i < 200; i++) { const C = D.course({ r: D.rng(900 + i), map: i % 10, relax: false });
  /* 0.2초 봇이 실제로 누른 시각 · 방향을 그대로 30/60/144fps 프레임 루프에 넣음 */
  const bb = D.bot(C, { r: D.rng(i), delay: .2 }); if (!bb.win) continue; const plan = bb.presses;
  const out = [30, 60, 144].map(f => fpsRun(C, plan, f)); fpsN++; if (out[0] === out[1] && out[1] === out[2]) fpsSame++; else B('fps', i, out.join('/'));
}
const veh = Object.keys(st.veh).length, obs = Object.keys(st.obs).length, pats = Object.keys(st.pats).length;
const items = {
  '1 맵 10종 셔플 백(연속 금지)': Object.keys(st.maps).length === 10 && st.rep === 0,
  '2 차선 중심 생성': st.laneBad === 0,
  '3 4차선(0~3)': st.laneBad === 0 && D.LANES === 4,
  '4 일반 차량 20종 모두 등장': veh === 20,
  '5 장애물 15종 모두 등장': obs === 15,
  '6 같은 차선 겹침 없음': st.overlap === 0,
  '7 바로 앞 생성 없음(화면 밖 위에서 등장)': st.spawnOn === 0 && st.minVis >= .6,
  '8 네 차선 동시 차단 없음': st.allBlk === 0,
  '9 차선 변경 시간 안 회피(0.3초 봇 90% 이상)': st.win / N >= .9,
  '10 최소 간격 4px 이상': st.minGap >= D.GAP - .01,
  '11 목표 시간 완주 가능(그래프)': st.notOk === 0,
  '12 기본 패턴 대체(검증된 기본 코스)': basicOk === 50,
  '13 무한 루프 없음(코스 한 판 생성 시간 · 시도 수 상한)': st.maxMs < 400 && st.maxTries < 200,
  '14 프레임 독립(30/60/144fps 같은 결과)': fpsSame === fpsN
};
console.log(JSON.stringify({ N, ms: Date.now() - t0, items, pass: Object.values(items).every(Boolean), maps: st.maps, veh, obs, pats, patCount: st.pats, vehCount: st.veh, obsCount: st.obs, botWin: +(st.win / N).toFixed(3), slowWin: +(st.winSlow / N).toFixed(3), randomSideWin: +((st.winX || 0) / N).toFixed(3), regenRate: +(st.regen / N).toFixed(3), basicUsed: st.basic, fallbacks: st.fb, minVis: +st.minVis.toFixed(3), minGap: +st.minGap.toFixed(2), maxMs: st.maxMs, maxTries: st.maxTries, objsAvg: +(st.objs / N).toFixed(1), basicOk, fps: fpsSame + '/' + fpsN, bad }, null, 1));
