// 맵 검사 + 무작위 배치 자동 검증(맵 5종 · 셔플 백 · 경로)
const D = require('../src/maze_maps.js');
const N = +(process.argv[2] || 2000);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
let bad = [];
D.MAPS.forEach((M0, mi) => {
  M0.grid.forEach((r, y) => { if (r.length !== D.W) bad.push(`${M0.id} row ${y} len ${r.length}`); });
  if (M0.grid.length !== D.H) bad.push(`${M0.id} rows ${M0.grid.length}`);
  const M = D.prep(M0), g = M.g;
  for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) {
    const ch = g[y][x];
    if (D.DOOR[ch]) { const h = D.WALK[(g[y] || [])[x - 1]] && D.WALK[(g[y] || [])[x + 1]], v = g[y - 1] && g[y + 1] && D.WALK[g[y - 1][x]] && D.WALK[g[y + 1][x]]; if (!h && !v) bad.push(`${M.id} door ${x},${y} not between floors`); }
    if (ch === 'X' && !M.exits.some(e => e[0] === x && e[1] === y)) bad.push(`${M.id} stray X ${x},${y}`);
  }
  M.exits.forEach(([x, y]) => { if (g[y][x] !== 'X') bad.push(`${M.id} exit ${x},${y} is ${g[y][x]}`); if (!D4.some(([dx, dy]) => g[y + dy] && D.WALK[g[y + dy][x + dx]])) bad.push(`${M.id} exit ${x},${y} no floor`); });
  M.starts.forEach(([x, y]) => { if (g[y][x] !== '.') bad.push(`${M.id} start ${x},${y} is ${g[y][x]}`); });
  // 모든 바닥이 이어져 있는가
  const d = D.bfs(M, M.starts[0][0], M.starts[0][1], null); let cnt = 0, un = [];
  for (let y = 0; y < D.H; y++) for (let x = 0; x < D.W; x++) if (D.WALK[g[y][x]]) { cnt++; if (d[y][x] < 0) un.push(x + ',' + y); }
  if (un.length) bad.push(`${M.id} unreachable ${un.length}: ${un.slice(0, 8).join(' ')}`);
  M.rooms.forEach(r => { for (let y = r.y0; y <= r.y1; y++) for (let x = r.x0; x <= r.x1; x++) if (g[y][x] === '#') bad.push(`${M.id} room ${r.name || r.kind} has wall at ${x},${y}`); });
  console.log(M.id, M.name, 'walk', cnt, 'cards', M.cards.length, 'rooms', M.rooms.filter(r => r.name).length);
});
if (bad.length) { console.log('BAD', bad.slice(0, 40)); process.exit(1); }
// 무작위 배치
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const r = rng(12345), bag = [], last = {}, cnt = [0, 0, 0, 0, 0], tot = [], fb = [0, 0, 0, 0, 0], maxTries = [0, 0, 0, 0, 0], useCard = D.MAPS.map(() => new Set()); let prev = -1, consec = 0, repeatCard = 0, invalid = 0, startsUsed = D.MAPS.map(() => new Set()), exitsUsed = D.MAPS.map(() => new Set());
const t0 = Date.now();
for (let i = 0; i < N; i++) {
  const mi = D.bagNext(bag, r, prev); if (mi === prev) consec++; prev = mi; cnt[mi]++;
  const p = D.place(mi, r, last[mi]); if (p.fallback) fb[mi]++; maxTries[mi] = Math.max(maxTries[mi], p.tries);
  if (p.card === last[mi]) repeatCard++; last[mi] = p.card; useCard[mi].add(p.card); startsUsed[mi].add(p.start[2]); exitsUsed[mi].add(p.exit[2]);
  const M = D.MAPS[mi], c = M.cards[p.card];
  if (M.g[c.y][c.x] !== '.' || p.d1 < 0 || p.d2 < 0) invalid++;
  tot.push(p.d1 + p.d2);
}
tot.sort((a, b) => a - b);
console.log(JSON.stringify({ N, ms: Date.now() - t0, perMap: cnt.map(c => +(c / N * 100).toFixed(1)), consecSameMap: consec, repeatCardSameMap: repeatCard, invalid, fallback: fb, maxTries, cardsUsed: useCard.map(s => s.size), startsUsed: startsUsed.map(s => s.size), exitsUsed: exitsUsed.map(s => s.size), pathTiles: { min: tot[0], p50: tot[N >> 1], p90: tot[Math.floor(N * .9)], max: tot[N - 1] } }));
