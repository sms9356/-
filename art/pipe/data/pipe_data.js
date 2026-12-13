/* ---------- 정수기 배관(pipe) v4.7 — 설정 · 배관 규칙 · 정답 보장 퍼즐 생성기 · 최소 회전 수 계산기 ---------- */
const PIPE_CONFIG = {
  TIME_LIMIT: 60,
  GAME_SPEED: 1.0, ANIMATION_SPEED: 1.0,
  GRID_COLUMNS: 6, GRID_ROWS: 3,
  ROTATION_ANGLE: 90, ROTATION_DURATION_MS: 140,
  BACKGROUND_VARIANTS: 5, PIPE_MATERIAL_VARIANTS: 5, WATER_DISPENSER_VARIANTS: 5, CUP_VARIANTS: 10,
  RANDOM_BACKGROUND: true, RANDOM_PIPE_LAYOUT: true, RANDOM_PIPE_ROTATION: true, RANDOM_PIPE_MATERIAL: true, RANDOM_DISPENSER: true, RANDOM_CUP: true,
  RANDOM_SOURCE_ROW: true, RANDOM_TARGET_ROW: true,
  GUARANTEE_SOLVABLE_PUZZLE: true, PREVENT_SOLVED_INITIAL_STATE: true,
  NORMAL_MIN_SOLUTION_MOVES: 4, NORMAL_MAX_SOLUTION_MOVES: 12,
  RELAXED_MIN_SOLUTION_MOVES: 2, RELAXED_MAX_SOLUTION_MOVES: 7,
  ENABLE_WATER_FLOW: true, ENABLE_WATER_BUBBLES: true, ENABLE_WATER_REFLECTION: true, ENABLE_PIPE_ROTATION: true, ENABLE_CONNECTION_EFFECT: true,
  ENABLE_WATER_LEAK_EFFECT: true, ENABLE_CUP_FILL_ANIMATION: true,
  ENABLE_DYNAMIC_SHADOWS: true, ENABLE_ROTATION_SOUND: true, ENABLE_WATER_SOUND: true,
  WATER_FLOW_SPEED: 1.0, CUP_FILL_DURATION_MS: 900,
  DISP_FLOOR_Y: 222,                      // 정수기 수납장 바닥이 이 높이(도트)보다 위면 수납장을 늘려 책상에 세움
  SHOW_SOLUTION_HINT: false,
  ENABLE_MOUSE: true, ENABLE_TOUCH: true,
  MAX_GENERATION_TRIES: 400,               // 이만큼 실패하면 미리 검증한 예비 퍼즐
  NORMAL_FILL: .7, RELAXED_FILL: .45,      // 정답 경로 밖 칸에 방해 배관이 놓일 확률
  NORMAL_PATH_LEN: [7, 12], RELAXED_PATH_LEN: [6, 9]
};
const PIPE_DIRECTION = { UP: 1, RIGHT: 2, DOWN: 4, LEFT: 8 };
const PIPE_MASKS = { EMPTY: 0, STRAIGHT_VERTICAL: 5, STRAIGHT_HORIZONTAL: 10, ELBOW_UP_RIGHT: 3, ELBOW_RIGHT_DOWN: 6, ELBOW_DOWN_LEFT: 12, ELBOW_LEFT_UP: 9 };
const PIPE_SHAPE = { 10: 'h', 5: 'v', 3: 'ur', 6: 'rd', 12: 'dl', 9: 'lu' };      // 비트마스크 → 그림 이름
const PIPE_DR = [[1, 0, -1, 4], [2, 1, 0, 8], [4, 0, 1, 1], [8, -1, 0, 2]];         // [방향, dx, dy, 반대 방향] (y는 아래로 +)
const PIPE_OPP = { 1: 4, 2: 8, 4: 1, 8: 2 };
function rotatePipe(mask) { return ((mask << 1) & 15) | (mask >> 3); }               // 시계 방향 90°
function pipeClicks(from, to) { let m = from; for (let k = 0; k < 4; k++) { if (m === to) return k; m = rotatePipe(m); } return -1; }

/* 물길: 정수기(왼쪽 r0행)에서 시작해 실제로 맞물린 배관만 따라감. { chain: [{ i, inB, outB }], cup: 컵까지 닿음, end: 열린 끝 정보 } */
function pipeChain(mask, r0, r1, W = PIPE_CONFIG.GRID_COLUMNS, H = PIPE_CONFIG.GRID_ROWS) {
  const chain = [], seen = new Set(); let x = 0, y = r0, inB = 8;
  for (;;) {
    const i = y * W + x, m = mask[i];
    if (!(m & inB) || seen.has(i)) return { chain, cup: false, end: chain.length ? { i: chain[chain.length - 1].i, b: chain[chain.length - 1].outB } : { i: -1, b: 8 } };
    seen.add(i); const outB = m & ~inB; chain.push({ i, inB, outB });
    const d = PIPE_DR.find(r => r[0] === outB); if (!d) return { chain, cup: false, end: { i, b: outB } };
    const nx = x + d[1], ny = y + d[2];
    if (nx === W && y === r1 && outB === 2) return { chain, cup: true, end: null };
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) return { chain, cup: false, end: { i, b: outB } };
    x = nx; y = ny; inB = d[3];
  }
}
function pipeFull(mask, r0, r1) { return pipeChain(mask, r0, r1).cup; }

/* 최소 회전 수(정확): 정수기에서 컵까지 가는 모든 단순 경로를 훑어, 경로 위 칸을 맞추는 데 드는 클릭 수의 합이 가장 작은 것 */
function pipeSolve(mask, r0, r1, W = PIPE_CONFIG.GRID_COLUMNS, H = PIPE_CONFIG.GRID_ROWS) {
  let best = Infinity, bestSol = null; const used = new Uint8Array(W * H), sol = [];
  const dfs = (x, y, inB, cost) => {
    if (cost >= best) return;
    const i = y * W + x, m = mask[i]; if (!m || used[i]) return;
    used[i] = 1; const tried = new Set(); let o = m;
    for (let k = 0; k < 4; k++, o = rotatePipe(o)) {
      if (tried.has(o)) continue; tried.add(o);
      if (!(o & inB)) continue;
      const outB = o & ~inB, d = PIPE_DR.find(r => r[0] === outB), nx = x + d[1], ny = y + d[2];
      sol.push([i, o]);
      if (nx === W && y === r1 && outB === 2) { if (cost + k < best) { best = cost + k; bestSol = sol.slice(); } }
      else if (nx >= 0 && ny >= 0 && nx < W && ny < H) dfs(nx, ny, d[3], cost + k);
      sol.pop();
    }
    used[i] = 0;
  };
  dfs(0, r0, 8, 0);
  return best === Infinity ? null : { moves: best, sol: bestSol };
}

/* 정수기(0, r0) → 컵(W-1, r1) 무작위 단순 경로(오른쪽을 더 자주 고름) */
function pipeRandomPath(r0, r1, lenMin, lenMax, rnd, W = PIPE_CONFIG.GRID_COLUMNS, H = PIPE_CONFIG.GRID_ROWS) {
  const used = new Uint8Array(W * H), path = [];
  let steps = 0;
  const go = (x, y) => {
    if (++steps > 4000) return false;
    used[y * W + x] = 1; path.push([x, y]);
    if (x === W - 1 && y === r1 && path.length >= lenMin) return true;
    if (path.length < lenMax) {
      const opts = [[1, 0, 3], [0, -1, 1.6], [0, 1, 1.6], [-1, 0, .35]].filter(([dx, dy]) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < W && Y < H && !used[Y * W + X]; });
      while (opts.length) {
        let s = opts.reduce((a, o) => a + o[2], 0) * rnd(), k = 0; while (k < opts.length - 1 && (s -= opts[k][2]) > 0) k++;
        const [dx, dy] = opts.splice(k, 1)[0];
        if (go(x + dx, y + dy)) return true;
      }
    }
    used[y * W + x] = 0; path.pop(); return false;
  };
  return go(0, r0) ? path : null;
}

const PIPE_PIECES = [10, 5, 3, 6, 12, 9];
function pipeFallback(relaxed) {
  // 미리 검증한 예비 퍼즐: 가운데 줄 곧은 길, 몇 칸만 세로로 돌려 놓음(일반 4회 · 완화 2회)
  const W = PIPE_CONFIG.GRID_COLUMNS, H = PIPE_CONFIG.GRID_ROWS, mask = new Array(W * H).fill(0);
  for (let x = 0; x < W; x++) mask[W + x] = 10;
  (relaxed ? [1, 4] : [0, 2, 3, 5]).forEach(x => mask[W + x] = 5);
  [0, 3, 13, 14, 16].forEach(i => mask[i] = PIPE_PIECES[i % 6]);
  const s = pipeSolve(mask, 1, 1);
  return { r0: 1, r1: 1, mask, moves: s.moves, sol: s.sol, pathLen: W, tries: PIPE_CONFIG.MAX_GENERATION_TRIES, fallback: true };
}

function pipeGenerateBoard(relaxed, rnd = Math.random) {
  const C = PIPE_CONFIG, W = C.GRID_COLUMNS, H = C.GRID_ROWS;
  const lo = relaxed ? C.RELAXED_MIN_SOLUTION_MOVES : C.NORMAL_MIN_SOLUTION_MOVES, hi = relaxed ? C.RELAXED_MAX_SOLUTION_MOVES : C.NORMAL_MAX_SOLUTION_MOVES;
  const [lenMin, lenMax] = relaxed ? C.RELAXED_PATH_LEN : C.NORMAL_PATH_LEN, fill = relaxed ? C.RELAXED_FILL : C.NORMAL_FILL;
  for (let tries = 1; tries <= C.MAX_GENERATION_TRIES; tries++) {
    const r0 = C.RANDOM_SOURCE_ROW ? Math.floor(rnd() * H) : 1, r1 = C.RANDOM_TARGET_ROW ? Math.floor(rnd() * H) : r0;
    const path = pipeRandomPath(r0, r1, lenMin, lenMax, rnd); if (!path) continue;
    const mask = new Array(W * H).fill(0), on = new Set();
    path.forEach(([x, y], k) => {
      const bit = (a, b) => b[0] > a[0] ? 2 : b[0] < a[0] ? 8 : b[1] > a[1] ? 4 : 1;
      const inB = k === 0 ? 8 : bit([x, y], path[k - 1]), outB = k === path.length - 1 ? 2 : bit([x, y], path[k + 1]);
      mask[y * W + x] = inB | outB; on.add(y * W + x);
    });
    for (let i = 0; i < W * H; i++) if (!on.has(i) && rnd() < fill) mask[i] = PIPE_PIECES[rnd() < .55 ? 2 + Math.floor(rnd() * 4) : Math.floor(rnd() * 2)];
    // 돌려 놓기: 일반은 모든 칸 무작위, 완화는 경로 위 몇 칸만
    const pathIdx = [...on];
    for (let i = 0; i < W * H; i++) {
      if (!mask[i] || !C.RANDOM_PIPE_ROTATION) continue;
      if (relaxed && on.has(i)) continue;
      for (let r = Math.floor(rnd() * 4); r > 0; r--) mask[i] = rotatePipe(mask[i]);
    }
    if (relaxed) { for (let n = 2 + Math.floor(rnd() * 3); n > 0 && pathIdx.length; n--) { const i = pathIdx.splice(Math.floor(rnd() * pathIdx.length), 1)[0]; mask[i] = rotatePipe(mask[i]); } }
    if (C.PREVENT_SOLVED_INITIAL_STATE && pipeFull(mask, r0, r1)) continue;
    const s = pipeSolve(mask, r0, r1);
    if (!s || s.moves < lo || s.moves > hi) continue;
    return { r0, r1, mask, moves: s.moves, sol: s.sol, pathLen: path.length, tries, fallback: false };
  }
  return pipeFallback(relaxed);
}

/* 개발용 검증: n판 생성 → 풀 수 있는지 · 처음부터 풀려 있지 않은지 · 최소 회전 수 범위 · 정답대로 돌리면 실제로 물이 컵에 닿는지 */
function pipeValidate(n = 1000) {
  const C = PIPE_CONFIG, out = {};
  for (const relaxed of [false, true]) {
    const lo = relaxed ? C.RELAXED_MIN_SOLUTION_MOVES : C.NORMAL_MIN_SOLUTION_MOVES, hi = relaxed ? C.RELAXED_MAX_SOLUTION_MOVES : C.NORMAL_MAX_SOLUTION_MOVES;
    const st = { n, bad: 0, solvedAtStart: 0, outOfRange: 0, unsolvable: 0, solutionFails: 0, fallback: 0, moves: {}, rows: {}, tries: 0, maxTries: 0, ms: 0, empty: 0 };
    const t0 = Date.now();
    for (let k = 0; k < n; k++) {
      const b = pipeGenerateBoard(relaxed);
      st.tries += b.tries; st.maxTries = Math.max(st.maxTries, b.tries); if (b.fallback) st.fallback++;
      st.moves[b.moves] = (st.moves[b.moves] || 0) + 1; st.rows[b.r0 + '>' + b.r1] = (st.rows[b.r0 + '>' + b.r1] || 0) + 1; st.empty += b.mask.filter(m => !m).length;
      if (pipeFull(b.mask, b.r0, b.r1)) { st.solvedAtStart++; st.bad++; }
      if (b.moves < lo || b.moves > hi) { st.outOfRange++; st.bad++; }
      const again = pipeSolve(b.mask, b.r0, b.r1); if (!again || again.moves !== b.moves) { st.unsolvable++; st.bad++; continue; }
      // 정답대로 실제 클릭 → 물이 컵까지
      const m = b.mask.slice(); let clicks = 0;
      for (const [i, o] of again.sol) { while (m[i] !== o) { m[i] = rotatePipe(m[i]); clicks++; } }
      if (!pipeFull(m, b.r0, b.r1) || clicks !== b.moves) { st.solutionFails++; st.bad++; }
    }
    st.ms = Date.now() - t0; st.avgTries = +(st.tries / n).toFixed(2); st.avgEmpty = +(st.empty / n).toFixed(2); delete st.tries; delete st.empty;
    out[relaxed ? 'relaxed' : 'normal'] = st;
  }
  return out;
}
