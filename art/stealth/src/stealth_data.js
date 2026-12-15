/* ==== 야간 경비 피하기(stealth) v6.5 — 맵 · 순찰 · 손전등 · 경로 검증 (게임과 node 검사가 같은 코드) ==== */
const SL_DATA = (() => {
  const W = 34, H = 18, TS = 24, PW = W * TS, PH = H * TS;
  /* 칸 글자: # 벽 · W 창문 벽 · e 엘리베이터(벽) · . 바닥 · 그 밖은 가구(부딪힘).
     빛이 지나가는 가구: g 유리 파티션 · y 낮은 파티션 · G 보안 게이트 · a 카트 · p 화분 */
  const WALLS = '#We', PASS_LIGHT = '.gyGap', WALK = '.';
  const FURN = {
    d: '책상', m: '탁자', s: '선반', r: '서버 랙', b: '상자', k: '캐비닛', l: '사물함', f: '소파', v: '자판기', w: '정수기', o: '복합기',
    p: '화분', t: '안내데스크', G: '보안 게이트', h: '화이트보드', a: '카트', q: '포장대', c: '커피 카운터', x: '파티션', y: '낮은 파티션', g: '유리 파티션', n: '안내판'
  };
  const PATROL = ['좌우 왕복', '상하 왕복', 'ㄱ자 순찰', 'ㄴ자 순찰', 'ㄷ자 순찰', '직사각형 순환', '외곽 순찰', '책상 주변 순찰', '중앙 복도 왕복', '선반 사이 순찰',
    '짧은 이동 후 정지', '긴 이동 후 정지', '두 지점 교대 감시', '여러 지점 순차 이동', '맵별 복합 순찰'];
  const ROT = ['진행 방향 고정', '좌우 완만 회전', '상하 확인', '90도 반복', '180도 좌우', '정지 후 주변 확인', '이동 중 미세 회전', '특정 지점 집중', '느린 부채꼴 반복', '경로 연동 복합'];
  /* 회전 패턴이 정지 지점에서 필요로 하는 최소 정지 시간(초) */
  const ROT_WAIT = [0, 0, 0, 4.4, 3.2, 3.6, 0, 2.8, 0, 3.2];
  /* 몸 · 손전등이 도는 가장 빠른 속도(rad/s) — 0.25~0.5초 방향 전환은 90°까지, 더 크게 돌 때는 이 속도에 맞춰 길게 */
  const AVMAX = 4.6, AVTURN = 4.1;
  const GUARDS = [
    { id: 'basic', name: '기본 경비원' }, { id: 'glasses', name: '안경 쓴 경비원' }, { id: 'senior', name: '중년 경비원' }, { id: 'female', name: '여성 경비원' },
    { id: 'rookie', name: '신입 경비원' }, { id: 'big', name: '큰 체격 경비원' }, { id: 'chief', name: '순찰 책임자' }, { id: 'room', name: '보안실 근무자' }];
  const DIFF = [
    { id: 'easy', name: '쉬움', ang: 50, ratio: .52, k: [.85, .9] },
    { id: 'normal', name: '보통', ang: 56, ratio: .6, k: [.87, .93] },
    { id: 'hard', name: '어려움', ang: 62, ratio: .68, k: [.9, .95] }];
  const RANGE = 150, PR = 7, PBX = 6, PBY = 4, PSPEED = 120, GSPEED = 66.7, TOUCH = 16;

  /* ---------- 맵 10종 ---------- */
  const DEFS = [
    { id: 'A', name: '일반 야간 사무실', star: 2, floor: 'carpet', win: [[3, 27]],
      f: [['s', 2, 1, 3, 1], ['o', 8, 1, 2, 1], ['p', 12, 1, 1, 1], ['w', 27, 1, 1, 1], ['d', 5, 4, 6, 2], ['d', 15, 4, 6, 2], ['d', 5, 10, 6, 2], ['d', 15, 10, 6, 2], ['k', 25, 5, 2, 1], ['k', 25, 11, 2, 1], ['p', 31, 9, 1, 1], ['a', 1, 5, 1, 1]],
      opt: [['b', 30, 5, 1, 1], ['a', 12, 13, 1, 1], ['p', 22, 16, 1, 1]],
      exits: [[30, 0]], starts: [[2, 15], [3, 14]], focus: [[13, 8], [24, 14]],
      routes: [{ pat: 0, pts: [[2, 8], [30, 8]] }, { pat: 1, pts: [[13, 2], [13, 15]] }, { pat: 0, pts: [[8, 14], [31, 14]] }, { pat: 1, pts: [[23, 2], [23, 15]] },
        { pat: 7, pts: [[14, 3], [21, 3], [21, 6], [14, 6]], loop: true }, { pat: 12, pts: [[28, 3], [28, 12]] }] },
    { id: 'B', name: '파티션 업무층', star: 3, floor: 'carpet2', win: [[2, 12], [24, 31]],
      f: [['x', 3, 4, 10, 1], ['d', 3, 5, 10, 1], ['x', 3, 10, 10, 1], ['d', 3, 11, 10, 1], ['x', 17, 4, 9, 1], ['d', 17, 5, 9, 1], ['x', 17, 10, 9, 1], ['d', 17, 11, 9, 1],
        ['k', 29, 5, 1, 4], ['o', 14, 1, 2, 1], ['h', 19, 1, 3, 1], ['p', 32, 1, 1, 1], ['p', 1, 8, 1, 1]],
      opt: [['a', 31, 10, 1, 1], ['b', 30, 16, 2, 1], ['p', 8, 16, 1, 1]],
      exits: [[30, 0], [33, 3]], starts: [[2, 15], [2, 13]], focus: [[14, 8], [27, 13]],
      routes: [{ pat: 2, pts: [[2, 8], [14, 8], [14, 15]] }, { pat: 3, pts: [[15, 2], [15, 7], [28, 7]] }, { pat: 0, pts: [[6, 13], [31, 13]] }, { pat: 1, pts: [[27, 2], [27, 15]] },
        { pat: 5, pts: [[16, 3], [27, 3], [27, 9], [16, 9]], loop: true }, { pat: 13, pts: [[3, 2], [13, 2], [13, 7], [8, 7]] }] },
    { id: 'C', name: '문서 보관실', star: 4, floor: 'concrete', win: [],
      f: [['s', 3, 3, 2, 10], ['s', 7, 3, 2, 10], ['s', 11, 3, 2, 10], ['s', 15, 3, 2, 10], ['s', 19, 3, 2, 10], ['s', 23, 3, 2, 10], ['b', 26, 4, 2, 2], ['b', 29, 9, 2, 2], ['k', 27, 1, 3, 1], ['b', 1, 1, 2, 1]],
      opt: [['b', 1, 4, 1, 1], ['b', 32, 6, 1, 1], ['a', 27, 7, 1, 1]],
      exits: [[31, 0], [33, 8]], starts: [[2, 15], [1, 10]], focus: [[14, 14], [22, 2]],
      routes: [{ pat: 9, pts: [[6, 2], [6, 14]] }, { pat: 9, pts: [[14, 2], [14, 14]] }, { pat: 9, pts: [[22, 2], [22, 14]] }, { pat: 0, pts: [[8, 15], [31, 15]] },
        { pat: 0, pts: [[3, 2], [24, 2]] }, { pat: 4, pts: [[31, 3], [25, 3], [25, 12], [31, 12]] }, { pat: 11, pts: [[10, 13], [30, 13]] }] },
    { id: 'D', name: '임원 · 경영지원층', star: 3, floor: 'wood', win: [[3, 26]],
      f: [['g', 10, 5, 13, 1], ['g', 10, 11, 6, 1], ['g', 17, 11, 6, 1], ['g', 10, 6, 1, 5], ['g', 22, 6, 1, 2], ['g', 22, 9, 1, 2], ['d', 13, 7, 4, 1], ['f', 18, 9, 3, 1], ['p', 11, 6, 1, 1],
        ['f', 2, 3, 4, 1], ['m', 3, 5, 2, 1], ['k', 23, 1, 3, 1], ['d', 27, 13, 4, 1], ['p', 31, 8, 1, 1], ['s', 1, 9, 1, 4], ['p', 8, 15, 1, 1]],
      opt: [['p', 24, 10, 1, 1], ['a', 30, 10, 1, 1], ['f', 12, 14, 2, 1]],
      exits: [[29, 0], [33, 13]], starts: [[2, 15], [5, 15]], focus: [[16, 12], [25, 8]],
      routes: [{ pat: 6, pts: [[7, 3], [25, 3], [25, 13], [7, 13]], loop: true }, { pat: 12, pts: [[12, 8], [21, 8]] }, { pat: 1, pts: [[28, 3], [28, 12]] }, { pat: 0, pts: [[9, 15], [31, 15]] },
        { pat: 13, pts: [[24, 2], [31, 2], [31, 6]] }, { pat: 10, pts: [[5, 10], [8, 10], [8, 13]] }] },
    { id: 'E', name: '전산층', star: 4, floor: 'server', win: [],
      f: [['r', 4, 4, 9, 1], ['r', 4, 7, 9, 1], ['r', 4, 10, 9, 1], ['r', 4, 13, 9, 1], ['r', 19, 4, 9, 1], ['r', 19, 7, 9, 1], ['r', 19, 10, 9, 1], ['r', 19, 13, 9, 1],
        ['d', 29, 9, 2, 3], ['k', 27, 1, 2, 1], ['p', 1, 1, 1, 1]],
      opt: [['b', 16, 1, 1, 1], ['a', 31, 13, 1, 1], ['b', 1, 4, 1, 1]],
      exits: [[31, 0], [33, 15]], starts: [[2, 15], [1, 9]], focus: [[15, 8], [28, 2]],
      routes: [{ pat: 8, pts: [[15, 2], [15, 15]] }, { pat: 0, pts: [[2, 8], [31, 8]] }, { pat: 0, pts: [[3, 2], [31, 2]] }, { pat: 5, pts: [[18, 5], [28, 5], [28, 12], [18, 12]], loop: true },
        { pat: 9, pts: [[3, 5], [3, 14]] }, { pat: 14, pts: [[13, 3], [13, 14], [2, 14]] }] },
    { id: 'F', name: '대형 회의실', star: 3, floor: 'carpet3', win: [[2, 11], [21, 26]],
      f: [['m', 10, 6, 13, 5], ['h', 13, 1, 7, 1], ['k', 1, 4, 1, 4], ['p', 1, 1, 1, 1], ['p', 32, 15, 1, 1], ['k', 23, 1, 3, 1], ['c', 29, 14, 3, 1]],
      opt: [['p', 27, 9, 1, 1], ['a', 2, 8, 1, 1], ['b', 31, 4, 1, 1]],
      exits: [[30, 0], [33, 8]], starts: [[2, 15], [2, 12]], focus: [[16, 12], [16, 4]],
      routes: [{ pat: 5, pts: [[8, 4], [24, 4], [24, 12], [8, 12]], loop: true }, { pat: 5, pts: [[6, 2], [26, 2], [26, 14], [6, 14]], loop: true }, { pat: 1, pts: [[29, 3], [29, 12]] },
        { pat: 12, pts: [[16, 12], [16, 15]] }, { pat: 10, pts: [[9, 15], [20, 15], [31, 15]] }, { pat: 4, pts: [[8, 3], [3, 3], [3, 13], [8, 13]] }] },
    { id: 'G', name: '물류 · 비품실', star: 4, floor: 'concrete2', win: [[24, 31]],
      f: [['s', 3, 3, 6, 1], ['s', 3, 6, 6, 1], ['s', 3, 9, 6, 1], ['b', 13, 3, 2, 2], ['b', 13, 9, 2, 3], ['b', 17, 6, 3, 2], ['q', 24, 4, 4, 2], ['a', 22, 11, 1, 1], ['a', 11, 14, 1, 1],
        ['b', 27, 10, 3, 2], ['k', 30, 1, 2, 1]],
      opt: [['b', 24, 13, 1, 2], ['a', 6, 15, 1, 1], ['b', 32, 11, 1, 1]],
      exits: [[22, 0], [33, 5]], starts: [[2, 15], [1, 12]], focus: [[20, 8], [10, 12]],
      routes: [{ pat: 14, pts: [[2, 12], [10, 12], [10, 2], [20, 2], [20, 13]] }, { pat: 0, pts: [[11, 8], [31, 8]] }, { pat: 1, pts: [[30, 3], [30, 15]] }, { pat: 11, pts: [[16, 15], [31, 15]] },
        { pat: 13, pts: [[23, 2], [28, 2], [28, 7], [23, 7]] }, { pat: 9, pts: [[2, 4], [9, 4]] }] },
    { id: 'H', name: '직원 휴게실', star: 2, floor: 'tile', win: [[2, 7]],
      f: [['f', 3, 3, 4, 1], ['f', 3, 7, 4, 1], ['m', 4, 5, 2, 1], ['v', 12, 1, 2, 1], ['v', 15, 1, 1, 1], ['w', 17, 1, 1, 1], ['c', 20, 1, 5, 1], ['k', 26, 1, 2, 1],
        ['m', 11, 7, 2, 2], ['m', 18, 7, 2, 2], ['m', 11, 12, 2, 2], ['m', 18, 12, 2, 2], ['f', 28, 6, 1, 4], ['p', 31, 1, 1, 1], ['p', 8, 1, 1, 1]],
      opt: [['a', 2, 10, 1, 1], ['p', 32, 8, 1, 1], ['b', 7, 13, 1, 1]],
      exits: [[30, 0]], starts: [[2, 15], [4, 15]], focus: [[14, 10], [23, 4]],
      routes: [{ pat: 10, pts: [[9, 4], [16, 4], [24, 4]] }, { pat: 1, pts: [[14, 6], [14, 15]] }, { pat: 0, pts: [[8, 10], [26, 10]] }, { pat: 12, pts: [[23, 6], [23, 14]] },
        { pat: 10, pts: [[26, 12], [31, 12], [31, 15]] }, { pat: 0, pts: [[9, 15], [30, 15]] }] },
    { id: 'I', name: '로비 · 보안실', star: 3, floor: 'marble', win: [[20, 31]], elev: [[12, 13], [16, 17]],
      f: [['#', 8, 1, 1, 2], ['#', 8, 4, 1, 2], ['#', 1, 6, 8, 1], ['d', 2, 1, 4, 1], ['k', 1, 4, 1, 1], ['t', 13, 7, 7, 2],
        ['G', 12, 12, 1, 1], ['G', 14, 12, 1, 1], ['G', 16, 12, 1, 1], ['G', 18, 12, 1, 1], ['G', 20, 12, 1, 1],
        ['f', 24, 14, 4, 1], ['p', 10, 3, 1, 1], ['p', 22, 3, 1, 1], ['p', 31, 15, 1, 1], ['n', 27, 7, 1, 1]],
      opt: [['a', 6, 12, 1, 1], ['b', 31, 2, 1, 1], ['p', 2, 9, 1, 1]],
      exits: [[30, 0], [33, 9]], starts: [[2, 15], [2, 11]], focus: [[16, 10], [8, 3]],
      routes: [{ pat: 6, pts: [[10, 4], [23, 4], [23, 14], [10, 14]], loop: true }, { pat: 8, pts: [[11, 10], [22, 10]] }, { pat: 1, pts: [[28, 2], [28, 13]] }, { pat: 12, pts: [[3, 8], [9, 8]] },
        { pat: 13, pts: [[16, 2], [16, 5], [31, 5]] }, { pat: 10, pts: [[12, 15], [20, 15], [30, 15]] }] },
    { id: 'J', name: '통유리 오픈 오피스', star: 4, floor: 'carpet4', win: [[1, 32]],
      f: [['d', 4, 4, 5, 1], ['y', 4, 5, 5, 1], ['d', 4, 6, 5, 1], ['d', 11, 4, 5, 1], ['y', 11, 5, 5, 1], ['d', 11, 6, 5, 1], ['d', 18, 4, 5, 1], ['y', 18, 5, 5, 1], ['d', 18, 6, 5, 1],
        ['d', 4, 10, 5, 1], ['y', 4, 11, 5, 1], ['d', 4, 12, 5, 1], ['d', 11, 10, 5, 1], ['y', 11, 11, 5, 1], ['d', 11, 12, 5, 1], ['d', 18, 10, 5, 1], ['y', 18, 11, 5, 1], ['d', 18, 12, 5, 1],
        ['l', 27, 2, 1, 5], ['l', 30, 10, 1, 4], ['p', 32, 16, 1, 1]],
      opt: [['p', 13, 13, 1, 1], ['a', 31, 7, 1, 1], ['b', 20, 16, 1, 1]],
      exits: [[31, 0], [33, 12]], starts: [[2, 15], [2, 9]], focus: [[24, 8], [10, 14]],
      routes: [{ pat: 0, pts: [[2, 8], [26, 8]] }, { pat: 1, pts: [[10, 2], [10, 15]] }, { pat: 1, pts: [[24, 2], [24, 15]] }, { pat: 5, pts: [[16, 2], [25, 2], [25, 14], [16, 14]], loop: true },
        { pat: 14, pts: [[3, 14], [17, 14], [17, 8], [29, 8]] }, { pat: 11, pts: [[29, 10], [29, 15]] }] }
  ];

  /* ---------- 맵 만들기 ---------- */
  function grid(def, optOn, exit) {
    const g = [];
    for (let y = 0; y < H; y++) { const row = []; for (let x = 0; x < W; x++) row.push(x === 0 || y === 0 || x === W - 1 || y === H - 1 ? '#' : '.'); g.push(row); }
    for (const [a, b] of def.win || []) for (let x = a; x <= b; x++) g[0][x] = 'W';
    for (const [a, b] of def.elev || []) for (let x = a; x <= b; x++) g[0][x] = 'e';
    const put = ([ch, x, y, w, h]) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) g[j][i] = ch; };
    def.f.forEach(put);
    (def.opt || []).forEach((o, i) => { if (optOn && optOn[i]) put(o); });
    if (exit) g[exit[1]][exit[0]] = 'X';
    return g;
  }
  const exitInner = e => e[1] === 0 ? [e[0], 1] : e[0] === W - 1 ? [W - 2, e[1]] : e[0] === 0 ? [1, e[1]] : [e[0], H - 2];
  const exitWord = e => { if (e[1] === 0) return e[0] > 22 ? '오른쪽 위' : e[0] < 11 ? '왼쪽 위' : '위쪽 가운데'; if (e[0] === W - 1) return e[1] < 6 ? '오른쪽 위' : e[1] > 11 ? '오른쪽 아래' : '오른쪽 가운데'; return '왼쪽'; };

  /* ---------- 난수 ---------- */
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const rr = (r, a, b) => a + (b - a) * r();
  function shuffle(r, a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function bagNext(bag, r, last) { if (!bag.length) { let b = shuffle(r, DEFS.map((_, i) => i)); if (b[0] === last && b.length > 1) [b[0], b[1]] = [b[1], b[0]]; bag.push(...b); } return bag.shift(); }

  /* ---------- 충돌 ---------- */
  const solidAt = (G, tx, ty) => tx < 0 || ty < 0 || tx >= W || ty >= H || G[ty][tx] !== '.';
  const lightBlock = (G, tx, ty) => tx < 0 || ty < 0 || tx >= W || ty >= H || PASS_LIGHT.indexOf(G[ty][tx]) < 0;
  /* 발 상자(반폭 PBX · 반높이 PBY)가 막힌 칸과 겹치는지 */
  function boxHit(G, x, y) {
    const x0 = Math.floor((x - PBX) / TS), x1 = Math.floor((x + PBX - .001) / TS), y0 = Math.floor((y - PBY) / TS), y1 = Math.floor((y + PBY - .001) / TS);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) if (solidAt(G, tx, ty)) return true;
    return false;
  }

  /* ---------- 경비원 일정(시간 → 위치 · 방향 · 상태) ---------- */
  const ang = (dx, dy) => Math.atan2(dy, dx);
  const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  /* 순찰 종류별 정지 규칙: 'ends' 끝점 · 'all' 모든 지점 · 'corner' 한 모서리 */
  function waitRule(pat) {
    if (pat === 10) return ['all', 1.6, 2.4]; if (pat === 11) return ['ends', 2.0, 3.0]; if (pat === 12) return ['ends', 1.8, 2.6]; if (pat === 13) return ['all', .8, 1.3];
    if (pat === 5 || pat === 6 || pat === 7) return ['corner', .5, 1.0]; return ['ends', .6, 1.2];
  }
  function schedule(route, gp, r) {
    const pts = route.pts.map(([x, y]) => [x * TS + TS / 2, y * TS + TS / 2]);
    const seq = route.loop ? pts.concat([pts[0]]) : pts.concat(pts.slice(0, -1).reverse());
    const [rule, w0, w1] = waitRule(route.pat), minW = ROT_WAIT[gp.rot];
    const isStop = i => { const n = route.pts.length; if (rule === 'all') return true; if (route.loop) return rule === 'corner' ? i % n === gp.corner % n : i % n === 0; const k = i % (2 * n - 2); return k === 0 || k === n - 1; };
    const segs = []; let t = 0, head = ang(seq[1][0] - seq[0][0], seq[1][1] - seq[0][1]);
    for (let i = 0; i < seq.length - 1; i++) {
      const a = seq[i], b = seq[i + 1], h1 = ang(b[0] - a[0], b[1] - a[1]);
      if (i > 0 && isStop(i)) { const d = Math.max(rr(r, w0, w1), minW); segs.push({ k: 'wait', t0: t, d, x: a[0], y: a[1], h: head }); t += d; }
      const dh = wrapA(h1 - head); if (Math.abs(dh) > .01) { const d = Math.max(rr(r, .25, .5) * Math.abs(dh) / (Math.PI / 2), Math.abs(dh) * 1.5 / AVTURN); segs.push({ k: 'turn', t0: t, d, x: a[0], y: a[1], h: head, h1: head + dh }); t += d; head = head + dh; }
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = L / gp.v; segs.push({ k: 'move', t0: t, d, x: a[0], y: a[1], x1: b[0], y1: b[1], h: head }); t += d;
    }
    /* 한 바퀴 끝: 처음 지점에서 정지(끝점 규칙) + 처음 방향으로 돌기 */
    const a0 = seq[seq.length - 1];
    if (isStop(0) || route.loop && rule !== 'corner') { const d = Math.max(rr(r, w0, w1), minW); segs.push({ k: 'wait', t0: t, d, x: a0[0], y: a0[1], h: head }); t += d; }
    const h0 = ang(seq[1][0] - seq[0][0], seq[1][1] - seq[0][1]), dh = wrapA(h0 - head);
    if (Math.abs(dh) > .01) { const d = Math.max(rr(r, .25, .5) * Math.abs(dh) / (Math.PI / 2), Math.abs(dh) * 1.5 / AVTURN); segs.push({ k: 'turn', t0: t, d, x: a0[0], y: a0[1], h: head, h1: head + dh }); t += d; }
    /* 방향을 연속으로(2π 차이 없이) — 처음 방향 기준으로 감기 */
    return { segs, P: t };
  }
  function findSeg(S, tt) { let lo = 0, hi = S.segs.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (S.segs[m].t0 <= tt) lo = m; else hi = m - 1; } return S.segs[lo]; }
  /* 정지 구간 안에서 0 → 1 → 0으로 부드럽게 바뀌는 비율 */
  const waitEnv = (u, d, amp) => { const e = Math.min(d / 2.5, Math.max(.45, Math.abs(amp || .6) * 1.5 / (AVMAX - .3))) / d; return smooth(u / e) * smooth((1 - u) / e); };
  function moveOff(rot, t, ph) {
    switch (rot) {
      case 1: return .3 * Math.sin(1.4 * t + ph);
      case 2: { const P = 4, k = Math.floor((t + ph) / P), u = ((t + ph) % P) / P; const s = k % 2 ? 1 : -1; return u < .45 ? s * 1.0 * Math.pow(Math.sin(Math.PI * u / .45), 2) : 0; }
      case 6: return .12 * Math.sin(3 * t + ph);
      case 8: return .55 * Math.sin(.8 * t + ph);
      case 9: return .26 * Math.sin(1.2 * t + ph);
      default: return 0;
    }
  }
  function waitOff(rot, u, d, t, ph, focusA) {
    switch (rot) {
      case 3: { const v = u * 4 % 1, k = Math.floor(u * 4); return [1, 0, -1, 0][k] * Math.PI / 2 * Math.sin(Math.PI * v); }
      case 4: case 9: return Math.PI / 2 * Math.sin(2 * Math.PI * u);
      case 5: return 2 * Math.PI * smooth(u);
      case 7: return focusA;
      case 2: return .5 * Math.sin(1.6 * t + ph);
      default: return moveOff(rot, t, ph);
    }
  }
  /* 경비원 상태: x · y · 몸 방향 h · 손전등 방향 a · 상태 이름 */
  function guardAt(gd, t) {
    const S = gd.S, tt = ((t + gd.phase) % S.P + S.P) % S.P, s = findSeg(S, tt), u = (tt - s.t0) / s.d;
    let x = s.x, y = s.y, h = s.h, st = 'PATROL_MOVE', w = 0, wo = 0;
    let mEnv = 1;
    if (s.k === 'move') { x = s.x + (s.x1 - s.x) * u; y = s.y + (s.y1 - s.y) * u; st = u < .12 && s.t0 > 0 ? 'PATROL_RESUME' : 'PATROL_MOVE'; const e = Math.min(.6, s.d / 2.2); mEnv = smooth(u * s.d / e) * smooth((1 - u) * s.d / e); }
    else if (s.k === 'turn') { h = s.h + (s.h1 - s.h) * smooth(u); st = 'PATROL_TURN'; }
    else {
      st = gd.rot >= 3 && gd.rot !== 6 && gd.rot !== 8 ? 'PATROL_SCAN' : 'PATROL_WAIT';
      const fa = gd.rot === 7 ? wrapA(Math.atan2(gd.fy - y, gd.fx - x) - h) : 0;
      w = waitEnv(u, s.d, gd.rot === 7 ? fa : .6); wo = waitOff(gd.rot, u, s.d, t, gd.ph, fa);
      /* 3 · 4 · 5 · 9는 정지 구간 처음과 끝에서 이미 0(또는 한 바퀴) — 그대로 더함 */
      if (gd.rot === 5 || gd.rot === 3 || gd.rot === 4 || gd.rot === 9) { const mo0 = moveOff(gd.rot, t, gd.ph); void mEnv; return { x, y, h, a: h + (1 - w) * mo0 + wo, st, seg: s.k }; }
    }
    /* 상하 확인(2)은 이동 구간 안에서만, 처음 · 끝은 0으로 */
    if (s.k !== 'move') mEnv = 0;
    const mo = moveOff(gd.rot, t, gd.ph) * (gd.rot === 2 ? mEnv : 1), a = h + (1 - w) * mo + w * wo;
    return { x, y, h, a, st, seg: s.k };
  }

  /* ---------- 손전등 빛(광선) — 그림과 판정이 같은 꼭짓점을 씀 ---------- */
  const NRAY = 25;
  function castRay(G, ox, oy, a, L) {
    const dx = Math.cos(a), dy = Math.sin(a);
    let tx = Math.floor(ox / TS), ty = Math.floor(oy / TS);
    if (lightBlock(G, tx, ty)) return 0;
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const tdx = Math.abs(dx) < 1e-9 ? 1e9 : TS / Math.abs(dx), tdy = Math.abs(dy) < 1e-9 ? 1e9 : TS / Math.abs(dy);
    let tmx = Math.abs(dx) < 1e-9 ? 1e9 : ((dx > 0 ? (tx + 1) * TS - ox : ox - tx * TS) / Math.abs(dx));
    let tmy = Math.abs(dy) < 1e-9 ? 1e9 : ((dy > 0 ? (ty + 1) * TS - oy : oy - ty * TS) / Math.abs(dy));
    for (let i = 0; i < 40; i++) {
      let d; if (tmx < tmy) { d = tmx; tx += sx; tmx += tdx; } else { d = tmy; ty += sy; tmy += tdy; }
      if (d >= L) return L;
      if (lightBlock(G, tx, ty)) return d;
    }
    return L;
  }
  /* 빛의 시작점: 발에서 손전등 방향으로 8px(렌즈 바로 아래 바닥) */
  function cone(G, gs, half, L) {
    const ox = gs.x + Math.cos(gs.a) * 8, oy = gs.y + Math.sin(gs.a) * 8, pts = [], ds = [];
    for (let i = 0; i < NRAY; i++) { const a = gs.a - half + 2 * half * i / (NRAY - 1), d = castRay(G, ox, oy, a, L); ds.push(d); pts.push([ox + Math.cos(a) * d, oy + Math.sin(a) * d]); }
    return { ox, oy, a: gs.a, half, L, ds, pts };
  }
  function segDist(px, py, ax, ay, bx, by) { const vx = bx - ax, vy = by - ay, l = vx * vx + vy * vy; let t = l ? ((px - ax) * vx + (py - ay) * vy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(px - ax - vx * t, py - ay - vy * t); }
  function inPoly(px, py, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) c = !c; } return c; }
  /* 감지 = 빛 다각형(그려지는 모양 그대로) ∩ 플레이어 몸 원(반지름 PR) */
  function hit(C, px, py, r = PR) {
    const P = [[C.ox, C.oy]].concat(C.pts);
    if (Math.hypot(px - C.ox, py - C.oy) > C.L + r + 2) return false;
    if (inPoly(px, py, P)) return true;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (segDist(px, py, P[j][0], P[j][1], P[i][0], P[i][1]) < r) return true;
    return false;
  }
  /* 빠른 근사(검증용, 보수적으로 margin만큼 넓게) */
  function hitFast(C, px, py, margin) {
    const dx = px - C.ox, dy = py - C.oy, d = Math.hypot(dx, dy);
    if (d > C.L + margin) return false; if (d < margin) return true;
    const da = wrapA(Math.atan2(dy, dx) - C.a), extra = Math.asin(Math.min(1, margin / d));
    if (Math.abs(da) > C.half + extra) return false;
    /* 몸 원이 걸칠 수 있는 각도 범위 안의 광선 중 가장 긴 것 */
    const idx = v => (Math.max(-C.half, Math.min(C.half, v)) + C.half) / (2 * C.half) * (NRAY - 1);
    const i0 = Math.max(0, Math.floor(idx(da - extra))), i1 = Math.min(NRAY - 1, Math.ceil(idx(da + extra)));
    let rd = 0; for (let i = i0; i <= i1; i++) rd = Math.max(rd, C.ds[i]);
    return d - margin <= rd;
  }

  /* ---------- 한 판 만들기 ---------- */
  function routeOk(G, rt) {
    for (let i = 0; i < rt.pts.length - 1; i++) { const [x0, y0] = rt.pts[i], [x1, y1] = rt.pts[i + 1]; if (x0 !== x1 && y0 !== y1) return false;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) { const x = x0 + Math.sign(x1 - x0) * k, y = y0 + Math.sign(y1 - y0) * k; if (solidAt(G, x, y)) return false; } }
    if (rt.loop) { const [x0, y0] = rt.pts[rt.pts.length - 1], [x1, y1] = rt.pts[0]; if (x0 !== x1 && y0 !== y1) return false; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let k = 0; k <= n; k++) if (solidAt(G, x0 + Math.sign(x1 - x0) * k, y0 + Math.sign(y1 - y0) * k)) return false; }
    return true;
  }
  const CW = 12, NX = PW / CW, NY = PH / CW, DT = .125;
  function walkCells(G) { const m = new Uint8Array(NX * NY); for (let cy = 0; cy < NY; cy++) for (let cx = 0; cx < NX; cx++) m[cy * NX + cx] = boxHit(G, cx * CW + 6, cy * CW + 6) ? 0 : 1; return m; }
  /* 시간까지 펼친 BFS: 0.125초마다 이웃 칸(12px)으로 한 칸 또는 제자리 — 그 칸에 들어오는 순간부터 떠나는 순간까지(앞뒤 0.125초, 0.0625초 간격)
     빛 · 경비원 몸에 닿을 수 있는 칸은 못 감 */
  function solve(P, maxT, opts) {
    const G = P.G, walk = P.walk || (P.walk = walkCells(G)), half = P.half, L = P.L, margin = (opts && opts.margin != null) ? opts.margin : PR + 4;
    const steps = Math.ceil(maxT / DT), N = NX * NY;
    let cur = new Uint8Array(N), nxt = new Uint8Array(N); const danger = new Uint8Array(N), wantPath = opts && opts.path, par = wantPath ? [] : null;
    const sc = Math.floor(P.start[0] / CW) + Math.floor(P.start[1] / CW) * NX; cur[sc] = 1;
    const goal = new Uint8Array(N); { const [ix, iy] = P.inner; for (let cy = iy * 2; cy < iy * 2 + 2; cy++) for (let cx = ix * 2; cx < ix * 2 + 2; cx++) goal[cy * NX + cx] = 1; }
    const mark = t => {
      for (const gd of P.guards) { const gs = guardAt(gd, t), C = cone(G, gs, half, L);
        const r = L + margin + 8, cx0 = Math.max(0, Math.floor((C.ox - r) / CW)), cx1 = Math.min(NX - 1, Math.floor((C.ox + r) / CW)), cy0 = Math.max(0, Math.floor((C.oy - r) / CW)), cy1 = Math.min(NY - 1, Math.floor((C.oy + r) / CW));
        for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) { const i = cy * NX + cx; if (danger[i] || !walk[i]) continue; const px = cx * CW + 6, py = cy * CW + 6;
          if (Math.hypot(px - gs.x, py - gs.y) < TOUCH + 8 || hitFast(C, px, py, margin)) danger[i] = 1; } }
    };
    const dangerAt = k => { danger.fill(0); const t = k * DT; for (const o of [-.125, -.0625, 0, .0625, .125]) mark(t + o); };
    dangerAt(0); if (danger[sc]) return { ok: false, why: 'start' };
    for (let k = 0; k < steps; k++) {
      dangerAt(k + 1); nxt.fill(0); let any = false; const pk = wantPath ? new Int32Array(N).fill(-1) : null; if (wantPath) par.push(pk);
      for (let i = 0; i < N; i++) { if (!cur[i]) continue; const cx = i % NX;
        const tryC = j => { if (walk[j] && !danger[j]) { if (pk && !nxt[j]) pk[j] = i; nxt[j] = 1; any = true; } };
        tryC(i); if (cx > 0) tryC(i - 1); if (cx < NX - 1) tryC(i + 1); if (i >= NX) tryC(i - NX); if (i < N - NX) tryC(i + NX); }
      if (!any) return { ok: false, why: 'trapped', t: k * DT };
      for (let i = 0; i < N; i++) if (nxt[i] && goal[i]) {
        if (!wantPath) return { ok: true, t: (k + 1) * DT };
        const path = []; let j = i; for (let s2 = k; s2 >= 0; s2--) { path.push([(j % NX) * CW + 6, Math.floor(j / NX) * CW + 6]); j = par[s2][j]; } path.push([(sc % NX) * CW + 6, Math.floor(sc / NX) * CW + 6]);
        return { ok: true, t: (k + 1) * DT, path: path.reverse() }; }
      [cur, nxt] = [nxt, cur];
    }
    return { ok: false, why: 'time' };
  }
  function diffOf(tier, relax) { return relax ? 0 : Math.max(0, Math.min(2, tier | 0)); }
  /* 한 판 조합 — 시작 전에 전부 정함(맵 · 출구 · 시작 · 가구 · 경비원 3명의 경로 · 디자인 · 속도 · 회전 · 위상 · 정지 시간) */
  function compose(mi, r, diff) {
    const def = DEFS[mi], D = DIFF[diff];
    const exit = def.exits[Math.floor(r() * def.exits.length)], start = def.starts[Math.floor(r() * def.starts.length)];
    const optOn = (def.opt || []).map(() => r() < .5);
    const G = grid(def, optOn, exit), inner = exitInner(exit);
    const okR = def.routes.map((rt, i) => i).filter(i => routeOk(G, def.routes[i]));
    const pickR = shuffle(r, okR).slice(0, 3), designs = shuffle(r, GUARDS.map((_, i) => i)).slice(0, 3), rots = shuffle(r, ROT.map((_, i) => i)).slice(0, 3);
    const guards = pickR.map((ri, j) => {
      const rt = def.routes[ri], v = GSPEED * rr(r, D.k[0], D.k[1]), fo = def.focus[Math.floor(r() * def.focus.length)];
      const gp = { v, rot: rots[j], corner: Math.floor(r() * rt.pts.length) };
      const S = schedule(rt, gp, r);
      return { ri, route: rt, pat: rt.pat, design: designs[j], v, k: v / GSPEED, rot: rots[j], S, phase: r() * S.P, ph: r() * 6.283, fx: fo[0] * TS + 12, fy: fo[1] * TS + 12 };
    });
    return { map: mi, def, G, exit, inner, start: [start[0] * TS + 18, start[1] * TS + 18], startT: start, optOn, guards, diff, half: D.ang / 2 * Math.PI / 180, L: RANGE };
  }
  /* 시작 안전: 처음 2초 동안 시작 자리에 빛이 넉넉히(여유 34px) 닿지 않고, 경비원이 5칸 안에 없음 */
  function startSafe(P) {
    for (let t = 0; t <= 2.0; t += .05) for (const gd of P.guards) { const gs = guardAt(gd, t); if (Math.hypot(gs.x - P.start[0], gs.y - P.start[1]) < TS * 5) return false; const C = cone(P.G, gs, P.half, P.L); if (hitFast(C, P.start[0], P.start[1], 34)) return false; }
    return true;
  }
  const MAXTRY = 24;
  /* budget: 이 판에 실제로 쓸 수 있는 게임 시간(초) — 정답 경로가 budget × ratio 안에 있어야 함 */
  function make(o) {
    const r = typeof o.seed === 'number' ? rng(o.seed) : (o.r || Math.random), diff = o.diff | 0, budget = o.budget || 34, maxT = budget * DIFF[diff].ratio;
    let tries = 0, last = null;
    for (; tries < (o.maxTry != null ? o.maxTry : MAXTRY); tries++) {
      const mi = o.map != null ? o.map : 0, P = compose(mi, r, diff);
      if (P.guards.length < 3) continue;
      if (!startSafe(P)) { last = 'start'; continue; }
      const s = solve(P, maxT); if (!s.ok) { last = s.why; continue; }
      P.tries = tries + 1; P.bestT = s.t; P.fallback = false; P.maxT = maxT; return P;
    }
    /* 검증된 기본 조합(맵 · 난이도마다 미리 찾아 둔 seed) */
    const fs = FALLBACK[o.map || 0][diff], P = compose(o.map || 0, rng(fs), diff);
    const s = solve(P, Math.max(maxT, budget * .72)); P.tries = tries; P.bestT = s.t; P.fallback = true; P.fbOk = s.ok; P.lastWhy = last; P.maxT = maxT; return P;
  }
  /* 맵 · 난이도별 기본 조합 seed — t_stealth.js의 'fallback' 단계가 찾고 검사함 */
  let FALLBACK = [[7919, 7920, 7921], [8020, 8021, 8022], [16040, 8122, 23961], [8222, 8223, 16143], [32080, 16243, 8325], [24262, 8425, 8426], [8525, 16445, 8527], [8626, 8627, 8628], [8727, 16647, 8729], [24666, 16748, 8830]];
  const setFallback = f => { FALLBACK = f; };

  const api = { AVMAX, AVTURN, W, H, TS, PW, PH, WALLS, PASS_LIGHT, FURN, PATROL, ROT, ROT_WAIT, GUARDS, DIFF, RANGE, PR, PBX, PBY, PSPEED, GSPEED, TOUCH, DEFS, NRAY, CW, DT,
    grid, exitInner, exitWord, rng, shuffle, bagNext, solidAt, lightBlock, boxHit, schedule, guardAt, castRay, cone, hit, hitFast, inPoly, segDist, routeOk, walkCells, solve, diffOf, compose, startSafe, make, MAXTRY,
    get FALLBACK() { return FALLBACK; }, setFallback, wrapA, smooth };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
