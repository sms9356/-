// 대리 서명 v8.2 — 서명 길 생성 검사: 시드 3천 개, 길이 · 상자 안 · 고리 수, 정확히 따라가면 성공, 고리를 건너뛰면 실패, 흔들림별 성공률(모형)
const fs = require('fs'); const src = fs.readFileSync(process.argv[2] || 'trace.js', 'utf8');
const TR_SIG = eval('(' + src.slice(src.indexOf('const TR_SIG = ') + 15, src.indexOf('add({ id: ')).trim().replace(/;$/, '') + ')');
const BOX = [178, 272, 484, 232], ADV = 20, WIN = 14;
const mkR = s => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
function run(pts, path, tol) { let idx = 0; for (const [x, y] of path) { let best = 1e9, bi = idx; for (let i = idx; i < Math.min(pts.length, idx + WIN); i++) { const d = Math.hypot(x - pts[i][0], y - pts[i][1]); if (d < best) { best = d; bi = i; } } if (best <= ADV) idx = Math.max(idx, bi); if (best > tol) return 'off@' + idx; if (idx >= pts.length - 3) return 'win'; } return 'short@' + idx; }
const dense = pts => { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < 3; s++) out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * s / 3, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s / 3]); out.push(pts[pts.length - 1]); return out; };
let nul = 0, minL = 1e9, maxL = 0, exactFail = 0, crossings = 0, skipWin = 0, skipTried = 0; const lens = [];
for (let s = 1; s <= 3000; s++) { const pts = TR_SIG(mkR(s * 7919 % 2147483646 + 1), BOX); if (!pts) { nul++; continue; } const L = (pts.length - 1) * 6; lens.push(L); minL = Math.min(minL, L); maxL = Math.max(maxL, L);
  if (s <= 3000) { if (run(pts, dense(pts), 32) !== 'win') exactFail++;
    /* 고리 건너뛰기: 길이 자신과 만나는 곳(호 거리 > 100px인데 거리 < 14px)에서 바로 뒤로 건너뛰는 경로 */
    for (let i = 0; i < pts.length; i++) for (let j = i + 18; j < pts.length; j++) if (Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]) < 14) { crossings++; skipTried++; const path = dense(pts.slice(0, i + 1)).concat(dense(pts.slice(j))); if (run(pts, path, 32) === 'win') skipWin++; i = j; break; } } }
lens.sort((a, b) => a - b);
console.log(JSON.stringify({ seeds: 3000, nul, minL, maxL, medL: lens[lens.length >> 1], exactFail, crossings, skipTried, skipWin }));
/* 손떨림 모형: 길을 따라가되 옆으로 흔들림(평균 0 · 표준편차 sigma px, 천천히 변함 — 2px마다 상관 0.97) */
let retry = 0, hard = 0; const gauss = R => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.283185 * R());
for (const tol of [32, 44]) for (const sg of [6, 9, 12, 15]) { let win = 0; const N = 500; for (let s = 1; s <= N; s++) { const RG = mkR(s * 31 + 5); let pts = null; for (let k = 0; !pts && k < 6; k++) { pts = TR_SIG(RG, BOX); if (!pts) retry++; } if (!pts) { hard++; continue; } const R = mkR(s * 101 + 3); let off = gauss(R) * sg; const a = .97, k = Math.sqrt(1 - a * a);
  const path = dense(pts).map(([x, y], i, arr) => { off = off * a + k * sg * gauss(R); const b = arr[Math.min(arr.length - 1, i + 1)], c = arr[Math.max(0, i - 1)], dx = b[0] - c[0], dy = b[1] - c[1], l = Math.hypot(dx, dy) || 1; return [x - dy / l * off, y + dx / l * off]; });
  if (run(pts, path, tol) === 'win') win++; } console.log(JSON.stringify({ tol, sigma: sg, win: +(win / N * 100).toFixed(1) })); }
console.log(JSON.stringify({ wobbleSeeds: 4000, retryCalls: retry, failedAfter6: hard }));
