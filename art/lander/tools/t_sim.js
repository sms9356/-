// 드론 택배 맵 검증: 빔 탐색 봇(0.1초마다 분사 켬/끔 × ← · 멈춤 · →)으로 판마다(움직이는 장애물 위상 무작위) 완주 가능한지, 걸린 시간 · 배터리 사용량
const L = require('./lander_data.js');
const N = +(process.argv[2] || 60), relax = process.argv.includes('relax'), BEAM = process.argv[2] === 'plan' ? +(process.env.BEAM || 200) : +(process.argv[3] || 260), DEC = .1;
const ACT = []; for (const th of [0, 1]) for (const ax of [-1, 0, 1]) ACT.push({ th: !!th, ax });
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function run(seed) {
  const r = rng(seed), ph = Array.from({ length: 6 }, () => r() * Math.PI * 2);
  let beam = [{ s: L.newState(), t: 0, par: null }];
  for (let d = 0; d < 260; d++) {
    const next = [];
    for (const b of beam) for (let ai = 0; ai < ACT.length; ai++) { const a = ACT[ai];
      const s = Object.assign({}, b.s); let t = b.t, res = null;
      for (let k = 0; k < Math.round(DEC / L.C.STEP); k++) { res = L.step(s, a, L.C.STEP, t, ph, relax); t += L.C.STEP; if (res.ev) break; }
      if (res && res.ev === 'win') { const acts = [ai]; for (let q = b; q.par; q = q.par) acts.unshift(q.a); return { ok: true, t, fuelUsed: L.C.BATTERY - s.fuel, why: res.why, ph, acts }; }
      if (res && res.ev === 'fail') continue;
      // 점수: 착륙장 쪽 진행 + 착륙장 위에서는 낮고 느릴수록
      const dx = Math.abs(s.x - L.PAD.x), bot = s.y + 24, w = Math.max(0, 1 - dx / 110);
      const score = -dx - w * Math.max(0, L.PAD.y - bot) * .9 - w * w * (Math.max(0, s.vy - 28) * 1.2 + Math.abs(s.vx) * .5) + s.fuel * .8 - (s.rest ? 400 : 0);
      next.push({ s, t, score, a: ai, par: b });
    }
    if (process.env.DBG && d % 10 === 0) console.log(d, next.length, next.slice(0,1).map(n => [n.s.x.toFixed(0), n.s.y.toFixed(0), n.s.fuel.toFixed(1), n.score.toFixed(0)]));
    if (!next.length) return { ok: false, t: beam[0].t, x: beam[0].s.x };
    next.sort((a, b) => b.score - a.score);
    // 같은 칸에 몰리지 않게 (x, y, vx, vy) 격자로 하나씩
    const seen = new Set(); beam = [];
    for (const n of next) { const key = [Math.round(n.s.x / 3), Math.round(n.s.y / 3), Math.round(n.s.vx / 15), Math.round(n.s.vy / 15)].join(','); if (seen.has(key)) continue; seen.add(key); beam.push(n); if (beam.length >= BEAM) break; }
  }
  return { ok: false, t: 26, x: beam[0].s.x, fuel: beam[0].s.fuel };
}
if (process.argv[2] === 'plan') { const r = run(+process.argv[3]); require('fs').writeFileSync(process.argv[4], JSON.stringify({ ok: r.ok, t: r.t, why: r.why, ph: r.ph, acts: r.acts, dec: DEC })); console.log(r.ok, r.t, r.why, r.acts && r.acts.length); process.exit(0); }
const res = []; for (let i = 0; i < N; i++) res.push(run(1000 + i * 7919));
const ok = res.filter(r => r.ok), ts = ok.map(r => r.t).sort((a, b) => a - b), fu = ok.map(r => r.fuelUsed).sort((a, b) => a - b);
const q = (a, p) => a.length ? +a[Math.min(a.length - 1, Math.floor(a.length * p))].toFixed(2) : null;
console.log(JSON.stringify({ games: N, relax, ok: ok.length, fails: res.filter(r => !r.ok).map(r => [+r.t.toFixed(1), Math.round(r.x), r.fuel && +r.fuel.toFixed(1)]).slice(0, 8), time: { min: q(ts, 0), p50: q(ts, .5), p90: q(ts, .9), max: q(ts, 1) }, fuel: { min: q(fu, 0), p50: q(fu, .5), max: q(fu, 1) } }));
