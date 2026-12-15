/* 파티션 미로(maze) v5.9 — 지력상사 실내 사무실 맵 5종 · 사원증/시작/출구 후보 · 경로 검증. 게임과 node 검증(t_maze.js)이 같은 코드를 쓴다.
   칸 = 24px(화면), 맵 35×18칸. 글자: # 벽 · . 바닥 · D 나무문 G 유리문 A 자동문 S 철문(지나갈 수 있음) · X 출구 후보(고른 하나만 출구, 나머지는 벽)
   가구(부딪힘): d 책상 q 임원 책상 T 긴 회의 탁자 o 원탁 k 캐비닛 h 높은 책장 b 상자 더미 r 서버 랙 v 자판기 f 소파 y 1인 소파 x 복합기
   R 안내데스크 P 큰 화분 t 실내 정원(나무 · 화단) n 탕비 조리대 F 냉장고 C 정수기 L 사원증 보관함 H 화이트보드 e 엘리베이터 z 계단 u 화장실 칸 j 회의 화면 */
const MZ_DATA = (() => {
  const W = 35, H = 18;
  const WALK = { '.': 1, D: 1, G: 1, A: 1, S: 1 };
  const DOOR = { D: 'wood', G: 'glass', A: 'auto', S: 'metal' };
  const TALL = { h: 1, r: 1, v: 1, F: 1, L: 1, e: 1, t: 1, z: 1, P: 1, C: 1, H: 1, k: 1, u: 1, j: 1 };
  const FEAT = { d: '책상 앞', q: '임원 책상 앞', T: '회의 탁자 주변', o: '원탁 옆', k: '캐비닛 옆', h: '책장 통로', b: '상자 더미 앞', r: '서버 랙 앞', v: '자판기 앞', f: '소파 옆', y: '소파 옆', x: '복합기 앞', R: '안내데스크 앞', P: '화분 옆', t: '정원 화단 옆', n: '탕비실 조리대 앞', F: '냉장고 앞', C: '정수기 옆', L: '사원증 보관함 앞', H: '화이트보드 앞', e: '엘리베이터 앞', z: '계단 앞', u: '세면대 앞', j: '회의 화면 앞' };
  /* 방 종류: 바닥 · 벽 재질 · 부서 색 */
  const KIND = {
    hall: { floor: 'hall' }, lobby: { floor: 'marble' }, garden: { floor: 'marble' }, entrance: { floor: 'marble' },
    hr: { floor: 'carpet', tint: '#C9B48A', dept: 1 }, ga: { floor: 'carpet', tint: '#7FA46A', dept: 1 }, fin: { floor: 'carpet', tint: '#4A5A8A', dept: 1 },
    plan: { floor: 'carpet', tint: '#8A70B8', dept: 1 }, dev: { floor: 'carpet', tint: '#4F7EC0', dept: 1 }, sales: { floor: 'carpet', tint: '#D98A45', dept: 1 },
    mkt: { floor: 'carpet', tint: '#D46A8E', dept: 1 }, design: { floor: 'carpet', tint: '#4FB0A6', dept: 1 }, cs: { floor: 'carpet', tint: '#6AA8D8', dept: 1 },
    exec: { floor: 'wood', wall: 'wood' }, secretary: { floor: 'wood', wall: 'wood' }, meet: { floor: 'carpet', tint: '#6C7A96', wall: 'glass' },
    lounge: { floor: 'wood' }, cafe: { floor: 'wood' }, pantry: { floor: 'tile' }, server: { floor: 'dark', wall: 'metal' }, archive: { floor: 'concrete' },
    store: { floor: 'concrete' }, edu: { floor: 'carpet', tint: '#7A8A70' }, stair: { floor: 'concrete' }, rest: { floor: 'tile' }, elev: { floor: 'marble' }
  };
  const MAPS = [
    { id: 'OFFICE_MAP_01', name: '일반 업무층', grid: [
      '###################################',
      '#bb.b#dd.dd.dd#...j...#H.dddd#hh..#',
      '#b...#........#.TTTTT.#......#.qq.#',
      '#..hh#dd..dd..#.TTTTT.#..dd..#....#',
      '#....#........#.......#......#f..P#',
      '###S####D###D#####G######D#####D###',
      'X.................................#',
      '#.................................#',
      '###D###.###G####D#########A####D###',
      '#Lk.kk#.#C...v#h.hh#...j#P..e#d..H#',
      '#.....#.#..o..#h...#.TT.#...e#...d#',
      '#dd.dd#.#y..ff#h.hh#....#....#d..d#',
      '#######.##G###########G####A####D##',
      '#.................................X',
      '###D#####D####S###A###A###G####D###',
      '#x...k#H...P#r.r#P.RRR.P#..TT#..dd#',
      '#d.d.d#dd.dd#r.r#f......#....#d...#',
      '####################X##############'],
      rooms: [['창고', 'store', 1, 1, 4, 4], ['개발팀', 'dev', 6, 1, 13, 4], ['대회의실', 'meet', 15, 1, 21, 4], ['기획팀', 'plan', 23, 1, 28, 4], ['임원실', 'exec', 30, 1, 33, 4],
        ['', 'hall', 1, 6, 33, 7], ['인사팀', 'hr', 1, 9, 5, 11], ['', 'hall', 7, 8, 7, 12], ['휴게실', 'lounge', 9, 9, 13, 11], ['자료실', 'archive', 15, 9, 18, 11], ['회의실 A', 'meet', 20, 9, 23, 11],
        ['엘리베이터', 'elev', 25, 9, 28, 11], ['마케팅팀', 'mkt', 30, 9, 33, 11], ['', 'hall', 1, 13, 33, 13], ['총무팀', 'ga', 1, 15, 5, 16], ['디자인팀', 'design', 7, 15, 11, 16], ['전산실', 'server', 13, 15, 15, 16],
        ['로비', 'lobby', 17, 15, 23, 16], ['소회의실', 'meet', 25, 15, 28, 16], ['영업팀', 'sales', 30, 15, 33, 16]],
      starts: [[18, 15, '로비 안내데스크 앞'], [26, 10, '엘리베이터 앞'], [12, 10, '휴게실']],
      exits: [[20, 17, '정문', 'glass'], [34, 13, '비상구', 'emergency'], [0, 6, '복도 끝 문', 'metal']] },
    { id: 'OFFICE_MAP_02', name: '중앙 정원층', grid: [
      '###################################',
      '#ee.RR.P#v.C..y#....j....#...j....#',
      'X.......G..o...#.TTTTTTT.G..o..o..#',
      '#f.....f#f....f#.........#........#',
      '####D######G########G########D#####',
      '#Lk...kk#P...............P#dd.dd.H#',
      '#.......D.................D.......#',
      '#dd.d.dd#....tttt.tttt....#dd.dd.P#',
      '#########....tttt.tttt....#########',
      '#x.....k#....tttt.tttt....#dd.dd.k#',
      '#.......D.................D.......#',
      '#dd..ddd#f...............f#d.d.d.d#',
      '####D#######A#########A#######D####',
      'X.................................X',
      '###S#####D#####G#####D#######D#####',
      '#bb.bb#hh.hh#Fn.nC#Hd.d.dd#dd.dd.H#',
      '#b...b#.....#o....#.......#dd....P#',
      '###################################'],
      rooms: [['로비', 'lobby', 1, 1, 7, 3], ['휴게공간', 'lounge', 9, 1, 14, 3], ['대회의실', 'meet', 16, 1, 24, 3], ['소회의실', 'meet', 26, 1, 33, 3],
        ['인사팀', 'hr', 1, 5, 7, 7], ['경영지원팀', 'ga', 1, 9, 7, 11], ['중앙 정원', 'garden', 9, 5, 25, 11], ['개발팀', 'dev', 27, 5, 33, 7], ['영업팀', 'sales', 27, 9, 33, 11],
        ['', 'hall', 1, 13, 33, 13], ['창고', 'store', 1, 15, 5, 16], ['자료실', 'archive', 7, 15, 11, 16], ['탕비실', 'pantry', 13, 15, 17, 16], ['기획팀', 'plan', 19, 15, 25, 16], ['마케팅팀', 'mkt', 27, 15, 33, 16]],
      starts: [[4, 2, '안내데스크 앞'], [12, 2, '휴게공간'], [17, 10, '중앙 정원 앞']],
      exits: [[0, 2, '정문', 'glass'], [0, 13, '복도 끝 문', 'metal'], [34, 13, '비상구', 'emergency']] },
    { id: 'OFFICE_MAP_03', name: '본관 3F 복합 미로', grid: [
      '###################################',
      'X.................................#',
      '#.###D#############D##########S##.#',
      '#.#hq.q.h#..j...#L...k#x.k.k#b.b#.#',
      '#.#......#.TTTT.#.....#.....#b..S.#',
      '#.#f.f..P#......#d.d.d#dd.d.#bbb#.#',
      '#.####D####G######D######D#######.#',
      '#.#d.d..dH#..#..j..#Fnn.#.#zz...#.#',
      '#.D.......D..#.oo..#....G.#zz...#.#',
      '#.#d.d.d.d#..G.....#.o..#.D.....D.X',
      '#.#d.d.d.d#..#.....#C...#.#zz...#.#',
      '#.#########S####G#####D##.#######.#',
      '#.#h.h.h#r..r#dd..dd#H.d..d#dd.d#.#',
      '#.S.....#r..r#......#......#....D.#',
      '#.#h.h.h#....#d..d.d#dd.d.d#d.dd#.#',
      '#.##############D######D#########.#',
      '#.................................#',
      '#################X#################'],
      rooms: [['', 'hall', 1, 1, 33, 1], ['', 'hall', 1, 1, 1, 16], ['', 'hall', 33, 1, 33, 16], ['', 'hall', 1, 16, 33, 16],
        ['임원실', 'exec', 3, 3, 8, 5], ['회의실 A', 'meet', 10, 3, 15, 5], ['인사팀', 'hr', 17, 3, 21, 5], ['총무팀', 'ga', 23, 3, 27, 5], ['비품실', 'store', 29, 3, 31, 5],
        ['교육실', 'edu', 3, 7, 9, 10], ['', 'hall', 11, 7, 12, 10], ['회의실 B', 'meet', 14, 7, 18, 10], ['탕비실', 'pantry', 20, 7, 23, 10], ['', 'hall', 25, 7, 25, 11], ['비상계단', 'stair', 27, 7, 31, 10],
        ['문서보관실', 'archive', 3, 12, 7, 14], ['서버실', 'server', 9, 12, 12, 14], ['영업팀', 'sales', 14, 12, 19, 14], ['기획팀', 'plan', 21, 12, 26, 14], ['개발팀', 'dev', 28, 12, 31, 14]],
      starts: [[6, 8, '교육실'], [12, 8, '중앙 복도'], [20, 9, '탕비실']],
      exits: [[0, 1, '복도 끝 문', 'metal'], [34, 9, '비상구', 'emergency'], [17, 17, '정문', 'glass']] },
    { id: 'OFFICE_MAP_04', name: '임원 · 경영지원층', grid: [
      '###################################',
      '#..j...#k..d#h..qqq..h#..j.#...j..#',
      '#.TTTT.#....D.........#.o..#.TTTT.#',
      '#......#f...#P.f...f.P#....#......#',
      '###G######D##############G####G####',
      '#.................................X',
      '####D#####e.............e######D###',
      '#dd..dd.d#..P..RRRRR..P..#d.dd..dd#',
      '#........D...............D........#',
      '##########.f....ttt....f.##########',
      '#........D.f....ttt....f.D........#',
      '#Lk..d.dd#...............#dd.d..kk#',
      '####D#####..P.........P..#####D####',
      'X.................................#',
      '###D#######D####...####D#######G###',
      '#x...k#H.dd..dd#P.P#dd..dd.H#vC..y#',
      '#d.d.d#........#...#........#...of#',
      '#################X#################'],
      rooms: [['대회의실', 'meet', 1, 1, 6, 3], ['비서실', 'secretary', 8, 1, 11, 3], ['대표이사실', 'exec', 13, 1, 21, 3], ['소회의실 A', 'meet', 23, 1, 26, 3], ['소회의실 B', 'meet', 28, 1, 33, 3],
        ['', 'hall', 1, 5, 33, 5], ['영업팀', 'sales', 1, 7, 8, 8], ['인사팀', 'hr', 1, 10, 8, 11], ['중앙 로비', 'lobby', 10, 6, 24, 12], ['개발팀', 'dev', 26, 7, 33, 8], ['재무팀', 'fin', 26, 10, 33, 11],
        ['', 'hall', 1, 13, 33, 13], ['총무팀', 'ga', 1, 15, 5, 16], ['기획팀', 'plan', 7, 15, 14, 16], ['출입구', 'entrance', 16, 14, 18, 16], ['디자인팀', 'design', 20, 15, 27, 16], ['휴게실', 'lounge', 29, 15, 33, 16]],
      starts: [[17, 8, '안내데스크 앞'], [11, 6, '엘리베이터 앞'], [30, 16, '휴게실']],
      exits: [[17, 17, '정문', 'glass'], [0, 13, '비상구', 'emergency'], [34, 5, '복도 끝 문', 'metal']] },
    { id: 'OFFICE_MAP_05', name: '대형 통합층', grid: [
      '#################X#################',
      '#h.qq.h#...j...#...#..j...#k.dd.dk#',
      '#......D.TTTTT.G...G..o...#.......#',
      '#f....f#.......#...#......#dd..ddd#',
      '###########D####...###G#######D####',
      '#H.dd.dd.d#.h.h#...#dd.dd.dd.d.dd.#',
      '#.........D....D...D..............#',
      '#####D##########...#######D########',
      'X...............R.................#',
      '#.................................#',
      '####D#######D###...####D#######A###',
      '#dd..dd.d#H...P#...#dd..dd.d#n...n#',
      '#........D.dd..D...D........D.o..o#',
      '####D########S##...###G######A#####',
      '#L.k.x.k#u.u#.r#...#vC....f#P...RR#',
      '#.......D...#.r#...D.y.o...G......#',
      '#dd.d.dd#u.u#rr#...#y.....P#f.....#',
      '###############################X###'],
      rooms: [['대표이사실', 'exec', 1, 1, 6, 3], ['회의실 A', 'meet', 8, 1, 14, 3], ['', 'hall', 16, 1, 18, 16], ['회의실 B', 'meet', 20, 1, 25, 3], ['재무회계팀', 'fin', 27, 1, 33, 3],
        ['전략기획팀', 'plan', 1, 5, 9, 6], ['문서보관실', 'archive', 11, 5, 14, 6], ['개발팀', 'dev', 20, 5, 33, 6], ['', 'hall', 1, 8, 33, 9],
        ['영업팀', 'sales', 1, 11, 8, 12], ['마케팅팀', 'mkt', 10, 11, 14, 12], ['고객지원팀', 'cs', 20, 11, 27, 12], ['카페테리아', 'cafe', 29, 11, 33, 12],
        ['인사총무팀', 'hr', 1, 14, 7, 16], ['화장실', 'rest', 9, 14, 11, 16], ['서버실', 'server', 13, 14, 14, 16], ['휴게실', 'lounge', 20, 14, 26, 16], ['안내데스크 · 출입구', 'lobby', 28, 14, 33, 16]],
      starts: [[17, 9, '중앙 안내데스크 앞'], [24, 15, '휴게실'], [5, 6, '전략기획팀']],
      exits: [[31, 17, '정문', 'glass'], [0, 8, '비상구', 'emergency'], [17, 0, '복도 끝 문', 'metal']] }
  ];
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  /* 맵 준비: 방 찾기 표 · 벽 재질 · 사원증 후보(자동: 가구 · 특징 옆 바닥, 방마다 최대 3곳) */
  function prep(M) {
    if (M.ready) return M;
    const g = M.grid.map(r => r.split('')); M.g = g;
    M.roomAt = Array.from({ length: H }, () => new Array(W).fill(-1));
    M.rooms = M.rooms.map(([name, kind, x0, y0, x1, y1], i) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (M.roomAt[y][x] < 0 || kind !== 'hall') M.roomAt[y][x] = i; return { name, kind, x0, y0, x1, y1 }; });
    /* 벽 재질: 바깥 = 창 벽(위 · 양옆) / 콘크리트(아래), 안쪽은 맞닿은 방에 따라 유리 · 나무 · 금속 · 콘크리트 */
    M.mat = Array.from({ length: H }, () => new Array(W).fill(null));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (g[y][x] !== '#' && g[y][x] !== 'X') continue;
      if (y === 0 || x === 0 || x === W - 1) { M.mat[y][x] = 'window'; continue; } if (y === H - 1) { M.mat[y][x] = 'outer'; continue; }
      let m = 'concrete';
      for (const [dx, dy] of D4) { const r = M.roomAt[y + dy] && M.roomAt[y + dy][x + dx]; if (r == null || r < 0) continue; const k = KIND[M.rooms[r].kind]; if (k && k.wall === 'glass') m = 'glass'; else if (k && k.wall === 'wood' && m !== 'glass') m = 'wood'; else if (k && k.wall === 'metal' && m === 'concrete') m = 'metal'; }
      M.mat[y][x] = m;
    }
    const startSet = new Set(M.starts.map(([x, y]) => x + ',' + y)), nearExit = new Set();
    for (const [ex, ey] of M.exits) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) nearExit.add((ex + dx) + ',' + (ey + dy));
    const per = {}, cands = [];
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (g[y][x] !== '.' || startSet.has(x + ',' + y) || nearExit.has(x + ',' + y)) continue;
      if (inB(x, y + 1) && TALL[g[y + 1][x]]) continue;   // 아래 칸의 높은 가구에 가려짐
      const ri = M.roomAt[y][x], room = ri >= 0 ? M.rooms[ri] : { name: '', kind: 'hall' };
      let feat = null;
      for (const [dx, dy] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { const ch = g[y + dy][x + dx]; if (FEAT[ch]) { feat = { ch, word: FEAT[ch] }; break; } }
      if (!feat) {
        const ways = D4.filter(([dx, dy]) => WALK[g[y + dy][x + dx]]).length, door = D4.some(([dx, dy]) => DOOR[g[y + dy][x + dx]]);
        if (room.kind === 'hall' && ways === 1) feat = { ch: '>', word: '막다른 복도' };
        else if (g[y - 1][x] === '#' && M.mat[y - 1][x] === 'window') feat = { ch: '^', word: '창가' };
        else if (door && room.kind !== 'hall') feat = { ch: '+', word: '출입구 옆' };
        else continue;
      }
      const key = ri + ':' + feat.ch; if (per[key]) continue; per[key] = 1;
      const nInRoom = cands.filter(q => q.room === ri).length; if (nInRoom >= (room.kind === 'hall' ? 4 : 3)) continue;
      cands.push({ x, y, room: ri, label: ((room.name || (room.kind === 'hall' ? '복도' : '')) + ' ' + feat.word).trim() });
    }
    M.cards = cands; M.ready = true; return M;
  }
  /* 너비 우선 탐색: 출구는 고른 것 하나만 지나갈 수 있음 */
  function bfs(M, sx, sy, exit) {
    const dist = Array.from({ length: H }, () => new Array(W).fill(-1)), q = [[sx, sy]]; dist[sy][sx] = 0;
    for (let i = 0; i < q.length; i++) { const [x, y] = q[i]; for (const [dx, dy] of D4) { const nx = x + dx, ny = y + dy; if (!inB(nx, ny) || dist[ny][nx] >= 0) continue; const ch = M.g[ny][nx]; if (!(WALK[ch] || (ch === 'X' && exit && nx === exit[0] && ny === exit[1]))) continue; dist[ny][nx] = dist[y][x] + 1; if (ch !== 'X') q.push([nx, ny]); } }
    return dist;
  }
  const LIM = { first: 8, second: 8, min: 24, max: 74 };
  /* 한 판 배치: 시작 3 × 출구 3 × 사원증 후보 중 경로 조건을 만족하는 조합(같은 맵 직전 사원증 자리는 피함). 200번 안에 못 찾으면 미리 검증된 조합 */
  function place(mi, rnd, lastCard) {
    const M = prep(MAPS[mi]), pick = a => a[Math.floor(rnd() * a.length)];
    for (let tries = 0; tries < 200; tries++) {
      const s = pick(M.starts), e = pick(M.exits), ci = Math.floor(rnd() * M.cards.length), c = M.cards[ci];
      if (ci === lastCard && M.cards.length > 1) continue;
      const d0 = bfs(M, s[0], s[1], e), d1 = d0[c.y][c.x]; if (d1 < LIM.first) continue;
      const dc = bfs(M, c.x, c.y, e), d2 = dc[e[1]][e[0]]; if (d2 < LIM.second || d1 + d2 < LIM.min || d1 + d2 > LIM.max) continue;
      return { map: mi, start: s, exit: e, card: ci, d1, d2, tries };
    }
    const f = M.safe || (M.safe = safeCombo(mi)); return Object.assign({ tries: 200, fallback: true }, f);
  }
  function safeCombo(mi) {
    const M = prep(MAPS[mi]); let best = null;
    M.starts.forEach(s => M.exits.forEach(e => M.cards.forEach((c, ci) => { const d1 = bfs(M, s[0], s[1], e)[c.y][c.x], d2 = bfs(M, c.x, c.y, e)[e[1]][e[0]]; if (d1 < LIM.first || d2 < LIM.second) return; const t = d1 + d2; if (t >= LIM.min && t <= LIM.max && (!best || Math.abs(t - 44) < Math.abs(best.d1 + best.d2 - 44))) best = { map: mi, start: s, exit: e, card: ci, d1, d2 }; })));
    return best;
  }
  /* 맵 셔플 백: 다섯 장을 다 쓰면 다시 섞되, 새 묶음 첫 장이 직전 맵과 같지 않게 */
  function bagNext(bag, rnd, last) {
    if (!bag.length) { const a = [0, 1, 2, 3, 4]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] === last) { const k = 1 + Math.floor(rnd() * 4); [a[0], a[k]] = [a[k], a[0]]; } bag.push(...a); }
    return bag.shift();
  }
  return { W, H, WALK, DOOR, TALL, KIND, MAPS, prep, bfs, place, safeCombo, bagNext, LIM };
})();
if (typeof module !== 'undefined') module.exports = MZ_DATA;
