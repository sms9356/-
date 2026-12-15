/* 2차 내기 다트 — 자동 검사 1000판(14항목) */
const D = require(process.argv[3] || '../src/darts_data.js');
const N = +process.argv[2] || 1000, K = D.AIM, ST = 1 / 240, TT = 12;
const t0 = Date.now(), R = {}, S = {};
const zn = ['red', 'yellow', 'green', 'white', 'rim', 'out'], occ = {}; zn.forEach(k => occ[k] = 0);
let radMin = 1e9, bndRad = 1e9, n = 0, maxR = 0, outRunMax = 0, ints = [], badInt = 0, passes = 0, passNoRed = 0, dwellMin = 9, jumpMax = 0, vRatioMin = 9, vRatioMax = 0, slowMax = 0, slowMin = 9, turnMax = 0, bndTurnMax = 0, bndSpd = 0, patSeen = new Set(), meanV = 0;
const perPat = {};
for (let s = 0; s < N; s++) {
  const pat = s % 12, a = D.Aim({ seed: 5000 + s * 17, pat }); a.setPat(pat);
  const buf = [], cyb = []; let prevD = 1e9, dec = false, lastC = null, inY = 0, curYStart = null, pp = null, pv = null, outRun = 0, lastCy = a.cycle(), lastPass = null;
  const po = perPat[pat] = perPat[pat] || { n: 0 }; zn.forEach(k => po[k] = po[k] || 0);
  for (let t = 0; t < TT; t += ST) {
    const p = a.to(t * K), d = Math.hypot(p[0], p[1]), z = D.zoneOf(d); occ[z]++; po[z]++; po.n++; n++; maxR = Math.max(maxR, d);
    outRun = d > D.BOARD ? outRun + ST : 0; outRunMax = Math.max(outRunMax, outRun);
    const sp = a.speed(); patSeen.add(a.pat());
    if (pp) { const v = [(p[0] - pp[0]) / ST, (p[1] - pp[1]) / ST], vm = Math.hypot(v[0], v[1]); meanV += vm; jumpMax = Math.max(jumpMax, Math.hypot(p[0] - pp[0], p[1] - pp[1]) / (sp.v0 * K * ST * 1.3));
      if (pv && vm > 1 && Math.hypot(pv[0], pv[1]) > 1) { const ang = Math.abs(Math.atan2(pv[0] * v[1] - pv[1] * v[0], pv[0] * v[0] + pv[1] * v[1])) * 180 / Math.PI; const per60 = ang * 4; turnMax = Math.max(turnMax, per60); if (a.cycle() !== lastCy) { bndTurnMax = Math.max(bndTurnMax, per60); bndSpd = Math.max(bndSpd, Math.abs(vm / Math.hypot(pv[0], pv[1]) - 1)); } }
      pv = v; }
    buf.push(p); cyb.push(a.cycle()); const WN = 8; if (buf.length > 2 * WN) { buf.shift(); cyb.shift(); }
    if (buf.length === 2 * WN) { const A0 = buf[0], A1 = buf[WN], A2 = buf[2 * WN - 1], u1 = [A1[0] - A0[0], A1[1] - A0[1]], u2 = [A2[0] - A1[0], A2[1] - A1[1]], l1 = Math.hypot(...u1), l2 = Math.hypot(...u2); if (l1 > .5 && l2 > .5) { const ang = Math.abs(Math.atan2(u1[0] * u2[1] - u1[1] * u2[0], u1[0] * u2[0] + u1[1] * u2[1])), rad = ang > 1e-6 ? (l1 + l2) / 2 / ang : 1e9; radMin = Math.min(radMin, rad); if (cyb[0] !== cyb[2 * WN - 1]) bndRad = Math.min(bndRad, rad); } }
    lastCy = a.cycle(); pp = p;
    if (!sp.f || Math.abs(sp.f - 1) < 1e-9) { const r = sp.v / sp.v0; vRatioMin = Math.min(vRatioMin, r); vRatioMax = Math.max(vRatioMax, r); }
    slowMax = Math.max(slowMax, sp.slow); if (d <= 5) slowMin = Math.min(slowMin, sp.slow);
    if (d <= 14) { if (curYStart === null) curYStart = t; } else { if (curYStart !== null && lastPass !== null && lastPass >= curYStart) dwellMin = Math.min(dwellMin, t - curYStart); curYStart = null; }
    if (d < prevD) dec = true; else { if (dec && prevD <= 6) { passes++; if (prevD > 5) passNoRed++; if (lastC !== null) { const iv = t - lastC; ints.push(iv); if (iv < 1.5 || iv > 2.5) badInt++; } lastC = t; lastPass = t; } dec = false; }
    prevD = d;
  }
}
ints.sort((a, b) => a - b); meanV /= n;
const pc = k => occ[k] / n * 100, TGT = { red: 8, yellow: 22, green: 35, white: 25, out: 10 }, outPc = pc('rim') + pc('out');
S.occ = { red: pc('red').toFixed(1), yellow: pc('yellow').toFixed(1), green: pc('green').toFixed(1), white: pc('white').toFixed(1), out: outPc.toFixed(1) };
S.perPat = Object.fromEntries(Object.entries(perPat).map(([p, o]) => [D.PAT[p], zn.map(k => k[0] + (o[k] / o.n * 100).toFixed(0)).join(' ')]));
S.maxR = +maxR.toFixed(2); S.outRunMax = +outRunMax.toFixed(2); S.interval = { min: +ints[0].toFixed(2), p50: +ints[ints.length >> 1].toFixed(2), max: +ints[ints.length - 1].toFixed(2), bad: badInt, n: ints.length };
S.dwellMin = +dwellMin.toFixed(2); S.passes = passes; S.passNoRed = passNoRed; S.jumpMax = +jumpMax.toFixed(3); S.turnMaxPerFrame60 = +turnMax.toFixed(1); S.boundaryTurn = +bndTurnMax.toFixed(1); S.boundarySpeedJump = +bndSpd.toFixed(3);
S.speedRatio = [+vRatioMin.toFixed(3), +vRatioMax.toFixed(3)]; S.slow = [+slowMin.toFixed(3), +slowMax.toFixed(3)]; S.meanSpeed = +meanV.toFixed(1); S.origMeanSpeed = 134.2; S.vsOrig = +(meanV / 134.2).toFixed(2);

R['1 밖으로 멀리 안 감(최대 반지름 ≤ 46u, 과녁 밖 연속 ≤ 0.6초)'] = maxR <= 46 && outRunMax <= .6;
R['2 내부 체류(구간 비율이 목표 8/22/35/25/10 ±4%p, 과녁 안 ≥ 85%)'] = Object.entries(TGT).every(([k, v]) => Math.abs((k === 'out' ? outPc : pc(k)) - v) <= 4) && 100 - outPc >= 85;
R['3 중앙 접근 반복(간격 1.5~2.5초)'] = badInt === 0 && ints.length > N * 3;
R['4 노랑·빨강 명중 가능(모든 중앙 통과가 빨강 안 · 노랑 이상 연속 ≥ 0.25초)'] = passNoRed === 0 && dwellMin >= .25;
R['5 순간이동 없음(한 단계 이동 ≤ 속도 × 1/240초)'] = jumpMax <= 1;
/* 6 전환: 바퀴 경계(패턴 바뀌는 곳 포함)에서 방향·속도가 이어짐 */
S.curvRadMin = +radMin.toFixed(2); S.boundaryCurvRad = +bndRad.toFixed(2);
R['6 전환 자연(바퀴·패턴 경계 곡률 반지름 ≥ 4u · 속도 변화 ≤ 15%, 전체 뾰족점 없음: 1/240초당 방향 변화 ≤ 20° · 곡률 반지름 ≥ 1u)'] = bndRad >= 4 && bndSpd <= .15 && turnMax <= 80 && radMin >= 1;
R['7 속도 보정 중복 없음(고득점 감속 5~15% 한 번만 · 조준 배속 0.9 한 번만)'] = vRatioMin >= .85 - 1e-9 && vRatioMax <= 1 + 1e-9 && slowMax <= .15 + 1e-9 && slowMin >= .05 - 1e-9;
/* 8 3발로 목표: 완벽 봇 100%, 손 떨림 봇 · 보고 누르는 봇 승률 */
const bots = {}; let perfect = 0, tMax = 0;
for (const [nm, o] of [['perfect', { sigma: 0 }], ['sigma.08', { sigma: .08 }], ['sigma.15', { sigma: .15 }], ['see.22', { mode: 'see', trig: 12, react: .22, sigma: .05 }], ['relax.08', { sigma: .08, relax: true }]]) {
  let w = 0, tm = 0; const M = Math.min(N, 600);
  for (let s = 0; s < M; s++) { const r = D.play(Object.assign({ seed: 9000 + s * 7 }, o)); if (r.win) w++; tm = Math.max(tm, r.t); if (nm === 'perfect' && r.win) perfect++; }
  bots[nm] = (w / M * 100).toFixed(1) + '% · 최대 ' + tm.toFixed(2) + '초'; tMax = Math.max(tMax, nm.startsWith('relax') ? 0 : tm);
}
let rnd = 0; for (let s = 0; s < 2000; s++) { const r = D.rng(s + 9), a = D.Aim({ seed: s + 1 }); let t = 0, sc = 0; for (let k = 0; k < 3; k++) { t += .5 + r() * 3; const p = a.to(t * K); sc += D.scoreAt(p[0], p[1]); } if (sc >= 60) rnd++; }
S.bots = bots; S.randomClick = (rnd / 20).toFixed(1) + '%';
R['8 3발로 목표 가능(완벽 봇 100%)'] = perfect === Math.min(N, 600);
/* 9 입력 좌표 정확: 같은 시각의 좌표 = 기록 좌표, 점수는 그 좌표 거리로만 */
let coordOk = true; { const a = D.Aim({ seed: 77 }), b = D.Aim({ seed: 77 }); for (let i = 0; i < 500; i++) { const t = i * .0137; const p = a.to(t), c = b.clone().to(t), q = b.to(t); if (p[0] !== q[0] || p[1] !== q[1] || p[0] !== c[0] || p[1] !== c[1]) coordOk = false; const d = Math.hypot(p[0], p[1]); if (D.scoreAt(p[0], p[1]) !== D.scoreOf(d)) coordOk = false; } }
for (const [d, pts] of [[0, 50], [5, 50], [5.0001, 30], [14, 30], [14.001, 20], [26, 20], [26.001, 10], [38, 10], [38.001, 0], [40, 0], [50, 0]]) if (D.scoreOf(d) !== pts) coordOk = false;
R['9 입력 좌표 정확(앞을 내다보는 사본이 좌표를 안 바꿈 · 점수 = 거리 구간, 기존 반지름 5/14/26/38)'] = coordOk;
/* 10 AI 보정은 이미 만든 경로를 안 바꿈 */
let aiOk = true, aiChecks = 0; for (let s = 0; s < 300; s++) { const a = D.Aim({ seed: 300 + s, pat: s % 12 }), b = D.Aim({ seed: 300 + s, pat: s % 12 }); const tc = .4 + (s % 20) * .17; let t = 0;
  for (; t < tc; t += ST) { a.to(t); b.to(t); } a.setPat((s * 5 + 3) % 12, s % 2 === 0); const cyc = a.cycle(), lim = a.points().length;
  for (; t < tc + 6; t += ST) { const p = a.to(t), q = b.to(t); if (a.cycle() !== cyc) break; if (p[0] !== q[0] || p[1] !== q[1]) { aiOk = false; break; } aiChecks++; } }
R['10 AI 보정이 좌표 안 바꿈(바꾼 뒤에도 지금 바퀴는 그대로)'] = aiOk;
/* 11 남은 점수별 패턴 */
let cOk = true; { const r = D.rng(5); for (let i = 0; i < 4000; i++) { const dart = 1 + i % 2, sc = Math.floor(r() * 7) * 10, ch = D.choose(r, dart, sc, 60), need = 60 - sc;
  if (dart === 1 && need >= 40 && !D.EASY.includes(ch.pat)) cOk = false; if (dart === 2 && need > 0 && need <= 50 && (!D.EASY.includes(ch.pat) || ch.tight !== need > 30)) cOk = false; } }
R['11 잔여 점수별 패턴(2발째 40점 이상 남으면 예측 쉬운 패턴, 3발째 50점 이하면 필요한 구간을 지나는 패턴)'] = cOk;
R['12 제한 시간 안 완료(봇 3발이 가장 짧은 공통 제한 9.6초 안)'] = tMax <= 9.6;
/* 13 FPS 독립: 같은 실제 시각의 좌표는 프레임 간격과 무관 */
let fpsOk = true; for (let s = 0; s < 60; s++) { const P = {}; for (const dt of [1 / 30, 1 / 60, 1 / 144]) { const a = D.Aim({ seed: 40 + s }); let t = 0; const out = []; for (let k = 1; k <= 360; k++) { const target = k * .02; while (t + dt <= target + 1e-12) { t += dt; a.to(t * K); } out.push(a.to(target * K)); } P[dt] = out; }
  const A_ = P[1 / 30], B_ = P[1 / 60], C_ = P[1 / 144]; for (let i = 0; i < A_.length; i++) if (Math.abs(A_[i][0] - B_[i][0]) > 1e-9 || Math.abs(A_[i][0] - C_[i][0]) > 1e-9 || Math.abs(A_[i][1] - C_[i][1]) > 1e-9) fpsOk = false; }
const fpsWin = {}; for (const dt of [1 / 30, 1 / 60, 1 / 144]) { let w = 0; for (let s = 0; s < 300; s++) if (D.play({ seed: 500 + s, sigma: .12, dt }).win) w++; fpsWin[Math.round(1 / dt)] = (w / 3).toFixed(1) + '%'; }
S.fpsWin = fpsWin;
R['13 FPS 독립(30/60/144fps 좌표 동일)'] = fpsOk;
/* 14 맵 5 · 다트 10 셔플 · 패턴 12 모두 등장 */
let bagOk = true; { const r = D.rng(3), mb = [], db = [], mc = [0, 0, 0, 0, 0], dc = Array(10).fill(0); let lm = null, ld = null; for (let i = 0; i < N; i++) { const m = D.bagNext(mb, lm, 5, r), d = D.bagNext(db, ld, 10, r); if (m === lm || d === ld) bagOk = false; lm = m; ld = d; mc[m]++; dc[d]++; } S.maps = mc; S.darts = dc; if (Math.max(...mc) - Math.min(...mc) > 1 || Math.max(...dc) - Math.min(...dc) > 1) bagOk = false; }
R['14 맵 5 · 다트 10 연속 중복 없음 · 패턴 12 모두 등장'] = bagOk && patSeen.size === 12;
S.patterns = patSeen.size; S.aiChecks = aiChecks; S.sec = ((Date.now() - t0) / 1000).toFixed(1);
console.log(JSON.stringify({ N, R, pass: Object.values(R).every(Boolean), S }, null, 1));
