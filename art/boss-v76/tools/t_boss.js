/* 최종 보스전 엔진 검사: (1) 패턴 계획 페이즈마다 10,000번(무작위 위치) — 검증 실패 · 대체 · 위험 0인가 (2) 반응 지연 봇이 전투 전체를 끝까지 */
const D = require(process.argv[2] || './boss_data.js');
const N = +(process.env.N || 10000), FIGHTS = +(process.env.FIGHTS || 200);
const out = {};
/* (1) 계획 */
function main() {
const plans = {}; for (const ph of [1, 2, 3]) { const st = { n: 0, fallback: 0, unsafe: 0, reject: {}, pats: {}, combos: {}, minFree: 1, needJump: 0, maxTries: 0 };
  for (let i = 0; i < N; i++) { const r = D.rng(i * 7919 + ph); const F = { phase: ph, relax: false, pl: { x: D.XMIN + r() * (D.XMAX - D.XMIN) }, boss: { x: D.W * (.25 + r() * .5), baseY: D.BOSS.y[ph - 1] }, stats: { fallback: 0, unsafe: 0, reject: {} } };
    let sn = 0; F.seedN = () => (i * 977 + (++sn) * 131 + ph) >>> 0;
    const ids = D.BY[ph - 1], id = ids[i % ids.length], sec = ph > 1 && !D.P[id].low && !D.P[id].light && !D.P[id].ult && id !== 'p2_charge' && r() < .4 ? D.SECOND[ph][i % 2] : null;
    const A = D.plan(F, id, sec); st.n++; st.fallback += F.stats.fallback; st.unsafe += F.stats.unsafe; for (const k in F.stats.reject) st.reject[k] = (st.reject[k] || 0) + F.stats.reject[k];
    st.pats[A.id] = (st.pats[A.id] || 0) + 1; st.combos[A.combo] = 1; if (A.v && A.v.ok) st.minFree = Math.min(st.minFree, A.v.minFree); if (A.v && A.v.needJump) st.needJump++; st.maxTries = Math.max(st.maxTries, A.tries || 0);
    /* 판정 = 그림: 위험물 크기가 그림 크기 이하(그림은 렌더에서 같은 x,y,w,h를 씀) — 경고는 위험보다 먼저 시작 */
    for (const z of A.hz) if (!(z.t1 > z.t0)) st.badTime = (st.badTime || 0) + 1; }
  st.combos = Object.keys(st.combos).length; plans[ph] = st; }
out.plans = plans;
bots(out); }
/* (2) 봇 */
function bot(F, cfg, mem) {
  const p = F.pl, I = { fire: true }; const now = F.t;
  if (F.status !== 'fight' && F.status !== 'trans') { I.right = F.status === 'intro' ? false : false; return I; }
  /* 반응 지연: 패턴 시작 뒤 react초가 지나야 그 위험물이 보임 */
  const patStart = mem.patStart; if (F.boss.pat !== mem.pat) { mem.pat = F.boss.pat; mem.patStart = now; }
  const known = F.boss.pat && now - mem.patStart >= cfg.react ? F.hz : [];
  if (!mem.next || now >= mem.next) { mem.next = now + .05;
    const rel = known.map(z => Object.assign({}, z, { t0: z.t0 - now, t1: z.t1 - now })).filter(z => z.t1 > 0);
    const NC = D.NC, DT = D.CELL / (D.PL.speed * cfg.spd), H = Math.min(3.5, Math.max(.3, ...rel.map(z => z.t1)) + .1), steps = Math.ceil(H / DT);
    const start = Math.max(0, Math.min(NC - 1, Math.round((p.x - D.XMIN) / D.CELL))); let cur = new Int16Array(NC).fill(-2); cur[start] = -1;
    for (let s = 1; s <= steps && rel.length; s++) { const oc = D.occ(rel, s * DT, 6), nx = new Int16Array(NC).fill(-2);
      for (let i = 0; i < NC; i++) if (cur[i] > -2 && !oc[i]) nx[i] = cur[i] === -1 ? i : cur[i];   /* 그대로 서 있기 우선 */
      for (let i = 0; i < NC; i++) if (cur[i] > -2) for (const j of [i - 1, i + 1]) if (j >= 0 && j < NC && !oc[j] && nx[j] === -2) nx[j] = cur[i] === -1 ? j : cur[i];
      if (nx.every(v => v === -2)) break; cur = nx; }
    let best = -1, bd = 1e9; for (let i = 0; i < NC; i++) if (cur[i] > -2) { const d = Math.abs(i - start); if (d < bd) { bd = d; best = i; } }
    const first = best < 0 || cur[best] === -1 ? start : cur[best]; mem.dir = Math.sign(first - start);
    if (!rel.length) mem.dir = 0; if (cfg.noise && Math.random() < cfg.noise) mem.dir = Math.random() < .5 ? -1 : 1; }
  if (mem.dir) { I.right = mem.dir > 0; I.left = mem.dir < 0; }
  else if (!known.length) { if ((F.boss.x - p.x) * p.face < 0 && Math.random() < .3) { I.right = F.boss.x > p.x; I.left = !I.right; } }
  /* 낮은 위험물: 가까우면 점프 */
  for (const z of known) if (z.low && now >= z.t0 - (z.grow || 0) && now <= z.t1) { const [x] = D.at(z, now), tt = (p.x - x) / z.vx; if (tt > .2 && tt < .36 + cfg.jumpErr * (Math.random() - .5) * 2) I.jump = true; }
  if (F.boss.weakT > .5 && p.bombs > 0 && F.hp > 300) I.special = true;
  return I; }
function fight(seed, cfg) {
  const F = D.create(seed, { relax: cfg.relax }), mem = {}; let t = 0; const dt = 1 / 60, phaseT = {};
  while (F.status !== 'win' && F.status !== 'lose' && t < 260) { F.step(dt, bot(F, cfg, mem)); t += dt; F.ev.length = 0; if (F.status === 'fight') phaseT[F.phase] = (phaseT[F.phase] || 0) + dt; }
  const fightT = Object.values(phaseT).reduce((a, b) => a + b, 0);
  return { win: F.status === 'win', t, fightT, phaseT, taken: F.stats.taken, hpLeft: F.pl.hp, bossHp: F.hp / 100, fallback: F.stats.fallback, unsafe: F.stats.unsafe, pats: F.stats.pats, combos: F.stats.combos, shots: F.stats.shots, hits: F.stats.hits, weakHits: F.stats.weakHits, bombHits: F.stats.bombHits };
}
var CFG = { perfect: { react: .25, spd: .95, jumpErr: 0, noise: 0 }, human: { react: .4, spd: .85, jumpErr: .12, noise: .04 }, sloppy: { react: .55, spd: .75, jumpErr: .2, noise: .08 }, novice: { react: .75, spd: .65, jumpErr: .28, noise: .14 } };
function bots(out) { out.bots = {}; const allPats = {}, allCombos = {};
for (const k in CFG) { const rs = []; for (let s = 1; s <= (k === 'perfect' ? FIGHTS : FIGHTS / 2); s++) rs.push(fight(s * 104729 + 7, CFG[k]));
  const win = rs.filter(r => r.win), avg = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null, q = (a, f) => { a = a.slice().sort((x, y) => x - y); return a.length ? +a[Math.floor(a.length * f)].toFixed(1) : null; };
  rs.forEach(r => { for (const p in r.pats) allPats[p] = (allPats[p] || 0) + r.pats[p]; for (const c in r.combos) allCombos[c] = 1; });
  out.bots[k] = { n: rs.length, win: +(win.length / rs.length * 100).toFixed(1), total: { avg: avg(win.map(r => r.t)), p10: q(win.map(r => r.t), .1), p90: q(win.map(r => r.t), .9) }, fight: { avg: avg(win.map(r => r.fightT)), min: q(win.map(r => r.fightT), 0), max: q(win.map(r => r.fightT), .99) },
    phase: [1, 2, 3].map(p => avg(win.map(r => r.phaseT[p] || 0))), taken: avg(rs.map(r => r.taken)), hpLeft: avg(win.map(r => r.hpLeft)), bossHpOnLose: avg(rs.filter(r => !r.win).map(r => r.bossHp)), acc: avg(rs.map(r => r.hits / Math.max(1, r.shots) * 100)), fallback: rs.reduce((a, r) => a + r.fallback, 0), unsafe: rs.reduce((a, r) => a + r.unsafe, 0) }; }
out.patsSeen = Object.keys(allPats).length; out.pats = allPats; out.combos = Object.keys(allCombos).length;
console.log(JSON.stringify(out, null, 1)); }

if (require.main !== module) module.exports = { bot, fight, CFG }; else main();
