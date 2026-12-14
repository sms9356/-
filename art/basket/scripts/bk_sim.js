const B = require('./basket_data.js'); const C = B.BASKET_CONFIG, V = B.BASKET_VIEW;
const N = +process.argv[2] || 1000;
let seed = 777; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const BOTS = { skilled: [1.0, .1, .035], normal: [1.8, .22, .07], beginner: [2.6, .35, .11], mobile: [2.4, .42, .12] };
function game(bot, relax, fps) {
  const [aimT, sa, st] = BOTS[bot] || [2, 3, .5], need = B.basketNeed(relax, C), shots = B.basketShots(relax, C), bins = Object.keys(B.BASKET_BINS), bid = bins[Math.floor(rnd() * bins.length)];
  let goals = 0, t = C.CRUMPLE_TIME * 0, pos = B.basketPlace(rnd, 'A', relax, bid, C, V, null), statics = [], rims = 0, cleanIn = 0;
  for (let s = 0; s < shots; s++) {
    t += aimT * (.7 + rnd() * .6);
    const b = B.basketBin(bid, pos.x, pos.z, relax, C);
    const aim = bot === 'none' ? [rnd() * 8 - 4, C.BIN_HEIGHT, -5 - rnd() * 8] : [pos.x + gauss() * sa, C.BIN_HEIGHT, pos.z + gauss() * sa];
    const pt = bot === 'none' ? rnd() : .5; let hold = pt * C.POWER_CHARGE_DURATION + gauss() * st; if (fps) hold = Math.round(hold * fps) / fps;
    if (hold < 0) hold += 2 * C.POWER_CHARGE_DURATION;
    const p = B.basketPower(hold, C); t += hold + C.RELEASE_DELAY;
    const r = B.basketSimShot(V.RELEASE, B.basketVel(V.RELEASE, aim, p, C), b, statics, C); t += r.ball.t;
    if (t > C.TIME_LIMIT) return { win: false, t, why: 'time', goals };
    if (r.rim) rims++; if (r.evs[0] === 'enter') cleanIn++;
    statics.push({ x: r.ball.x, y: r.ball.y, z: r.ball.z });
    if (r.goal) { goals++; if (goals >= need) return { win: true, t, goals, rims }; pos = B.basketPlace(rnd, B.basketStage(goals), relax, bid, C, V, [pos.x, pos.z]); statics = statics.filter(q => Math.hypot(q.x - pos.x, q.z - pos.z) > 1.2); }
    if (shots - s - 1 < need - goals) return { win: false, t, why: 'shots', goals };
    t += C.SHOT_RECOVERY_TIME + C.PREPARE_TIME;
  }
  return { win: false, t, why: 'shots', goals };
}
const out = {};
for (const relax of [false, true]) for (const bot of ['skilled', 'normal', 'beginner', 'mobile', 'none']) {
  let w = 0, tt = 0, tw = [], why = {};
  for (let i = 0; i < N; i++) { const g = game(bot, relax, 60); if (g.win) { w++; tw.push(g.t); } else why[g.why] = (why[g.why] || 0) + 1; }
  tw.sort((a, b) => a - b);
  out[(relax ? 'R_' : 'N_') + bot] = { win: +(w / N * 100).toFixed(1), tMed: tw.length ? +tw[tw.length >> 1].toFixed(1) : null, tMax: tw.length ? +tw[tw.length - 1].toFixed(1) : null, why };
}
for (const fps of [30, 60, 120, 144]) { let w = 0; for (let i = 0; i < N; i++) if (game('normal', false, fps).win) w++; out['fps' + fps + '_normal'] = +(w / N * 100).toFixed(1); }
console.log(JSON.stringify(out, null, 1));
require('fs').writeFileSync('bk_sim.json', JSON.stringify(out, null, 1));
