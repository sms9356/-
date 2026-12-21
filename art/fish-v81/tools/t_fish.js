// 보너스 낚시 v8.1 — 규칙 모형(게임과 같은 수치)으로 봇을 돌려 난이도를 가늠한다. 사람 플레이를 대신하지 않는다.
// node t_fish.js
const SEA = 176, DT = 1 / 60;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const wrap = x => ((x + 48) % 948 + 948) % 948 - 48;
function game(seed, relax) { const R = rng(seed), things = [], sp = () => (80 + R() * 80) * (relax ? .8 : 1);
  const put = (y, d, type) => { const o = { x: 40 + R() * 772, y, v: d * sp(), type }; things.push(o); return o; };
  put(236, 1, 2); if (!relax) put(288, -1, 3); put(340, 1, 1); put(396, -1, 0); const bill = put(452, 1, 4); things.push({ x: wrap(bill.x + 300 + R() * 340), y: 452, v: bill.v, type: 0 }); put(504, -1, 1);
  return { R, things, bill, sp, hx: 424, hd: 1, hy: 0, st: 'swing', got: null, n: 0, need: relax ? 2 : 3, t: 0, casts: 0, end: null }; }
function step(G) { G.t += DT;
  if (G.st === 'swing') { G.hx += G.hd * 248 * DT; if (G.hx > 784) { G.hx = 784; G.hd = -1; } if (G.hx < 64) { G.hx = 64; G.hd = 1; } }
  else if (G.st === 'down') { G.hy += 384 * DT; const th = G.things.find(o => !o.gone && Math.abs(o.x - G.hx) <= 32 && Math.abs(o.y - (SEA + G.hy)) <= 20); if (th) { G.got = th; G.st = 'up'; } else if (SEA + G.hy > 512) G.st = 'up'; }
  else if (G.st === 'up') { G.hy -= 520 * DT; if (G.hy <= 0) { G.hy = 0; if (!G.got) G.st = 'swing'; else if (G.got.type === 0) { G.got.gone = true; G.got = null; G.n++; if (G.n >= G.need) { G.end = 'win'; return; } G.st = 'swing'; const low = G.R() < .5; G.things.push({ x: low ? wrap(G.bill.x + 300 + G.R() * 340) : wrap(G.R() * 948 - 48), y: low ? 452 : 396, v: low ? G.bill.v : -G.sp(), type: 0 }); } else { G.end = 'junk' + G.got.type; return; } } }
  for (const o of G.things) if (!o.gone && o !== G.got) o.x = wrap(o.x + o.v * DT); }
// 지금 상태(hx, 물건들)에서 바로 줄을 내리면 무엇이 걸리나(-1 = 빈 바늘)
function outcome(hx, src) { const th = src.map(o => ({ x: o.x, y: o.y, v: o.v, type: o.type }));
  for (let hy = 0; ;) { hy += 384 * DT; const hit = th.find(o => Math.abs(o.x - hx) <= 32 && Math.abs(o.y - (SEA + hy)) <= 20); if (hit) return hit.type; if (SEA + hy > 512) return -1; for (const o of th) o.x = wrap(o.x + o.v * DT); } }
// 앞으로 3초 안에서 '내리면 보너스가 걸리는' 가장 이른 구간(2프레임 이상)의 가운데 시각
function plan(G) { let hx = G.hx, hd = G.hd, a = -1; const th = G.things.filter(o => !o.gone).map(o => ({ x: o.x, y: o.y, v: o.v, type: o.type }));
  for (let k = 0; k <= 180; k++) { const ok = k < 180 && outcome(hx, th) === 0; if (ok && a < 0) a = k; if (!ok && a >= 0) { if (k - a >= 2) return (a + k - 1) / 2 * DT; a = -1; }
    hx += hd * 248 * DT; if (hx > 784) { hx = 784; hd = -1; } if (hx < 64) { hx = 64; hd = 1; } for (const o of th) o.x = wrap(o.x + o.v * DT); } return null; }
const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185 * R());
// 봇: 구간 가운데를 노리되 누르는 시각이 sigma초만큼 흔들림. 구간이 0.25초 안에 오면 반응이 늦어 다음 기회를 기다림
function play(seed, relax, sigma, limit = 22) { const G = game(seed, relax), B = rng(seed * 7 + 3); let pressAt = null, scanAt = 0;
  while (G.t < limit && !G.end) {
    if (G.st === 'swing') { if (pressAt == null && G.t >= scanAt) { const best = plan(G); if (best != null && best >= .25) pressAt = G.t + best + gauss(B) * sigma; else scanAt = G.t + .1; }
      if (pressAt != null && G.t >= pressAt) { G.st = 'down'; G.casts++; pressAt = null; } }
    step(G); }
  return { end: G.end || 'time', t: G.t, casts: G.casts, n: G.n }; }
const out = [];
for (const relax of [false, true]) for (const sigma of [0, .06, .12]) { const N = 120, c = {}; let tw = 0, cw = 0;
  for (let i = 1; i <= N; i++) { const r = play(i * 131 + 7, relax, sigma); c[r.end] = (c[r.end] || 0) + 1; if (r.end === 'win') { tw += r.t; cw += r.casts; } }
  console.log(JSON.stringify({ relax, sigma, win: +((c.win || 0) / N * 100).toFixed(1), time: +((c.time || 0) / N * 100).toFixed(1), junk: +((N - (c.win || 0) - (c.time || 0)) / N * 100).toFixed(1), avgT: +(tw / (c.win || 1)).toFixed(1), casts: +(cw / (c.win || 1)).toFixed(2) })); }

