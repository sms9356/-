/* 의자 컬링(curling) v6.0 — 맵 · 장애물 · 배치 검증 · 물리 · 판정 (THREE 없이 동작: 게임과 node 검증이 같은 코드를 씀)
   좌표: x 오른쪽, z 카메라 쪽(+). 바닥 y=0. 단위는 기존 의자 컬링과 같음(의자 좌석 폭 약 1.1).
   방향 3개(0 왼쪽 · 1 중앙 · 2 오른쪽)는 공통 시작점에서 각 책상 앞 목표 원 중심으로 가는 직선. 우회·자동 조향 없음. */
const CU_DATA = (() => {
  const DIRS = ['LEFT', 'CENTER', 'RIGHT'], DIR_KO = ['왼쪽', '중앙', '오른쪽'];
  const PHY = {
    DECEL: 4.4,             // 기존 감속(마찰) 그대로
    D_MIN: 4, D_SPAN: 14,   // 기존 힘→거리: 4 + 힘 × 14
    CHARGE: 2.1, CHARGE_RELAX: 2.6,   // 기존 충전 시간(초)
    TOL: 1.3, TOL_RELAX: 1.6,         // 기존 성공 범위(목표 원 반지름 = 판정 범위)
    RC: .66,                // 의자 충돌 반지름(바퀴 끝 .62 · 좌석 반폭 .56 · 등받이 반폭 .56 중 가장 큰 값 + 여유)
    CLEAR: .14,             // 정답 경로 검사 때 더하는 여유
    UNDER: .65,             // 의자 중심이 책상 앞면 안쪽으로 들어갈 수 있는 깊이(좌석은 상판 밑으로, 등받이가 상판 끝에 닿을 때까지)
    SEAT: 1.1,              // 목표 원 중심 = 책상 앞면 + 1.1
    ALIGN_NEAR: 1.0         // 원 밖이지만 이 거리 안에서 멈추면 '정렬 실패' 문구
  };
  const START = { x: 0, z: 6 };

  /* 장애물 20종: 바닥 크기 w(x) × d(z), 높이 h — 충돌은 바닥 크기 직사각형(회전 0/90) */
  const OBST = {
    box_s:     { ko: '작은 택배 상자', w: .72, d: .62, h: .55 },
    box_m:     { ko: '중간 택배 상자', w: 1.02, d: .84, h: .86 },
    box_l:     { ko: '대형 택배 상자 더미', w: 1.42, d: 1.1, h: 1.25 },
    cabinet:   { ko: '금속 캐비닛', w: 1.2, d: .8, h: 2.5 },
    drawer:    { ko: '이동식 서랍장', w: .72, d: .92, h: 1.05 },
    mfp:       { ko: '복합기', w: 1.36, d: 1.1, h: 1.95 },
    pstand:    { ko: '프린터 받침대', w: 1.1, d: .82, h: 1.45 },
    shelf_low: { ko: '낮은 책장', w: 2.0, d: .62, h: 1.25 },
    shelf_high:{ ko: '높은 책장', w: 1.8, d: .62, h: 3.2 },
    planter:   { ko: '화단형 파티션', w: 2.2, d: .7, h: 1.55 },
    big_plant: { ko: '대형 화분', w: 1.0, d: 1.0, h: 2.7 },
    doc_cart:  { ko: '서류 운반 카트', w: 1.4, d: .82, h: 1.45 },
    clean_cart:{ ko: '청소 카트', w: 1.25, d: .82, h: 1.6 },
    wboard:    { ko: '이동식 화이트보드', w: 2.2, d: .72, h: 2.65 },
    spare_chair:{ ko: '보조 의자', w: 1.0, d: 1.0, h: 1.9 },
    pc_box:    { ko: '컴퓨터 장비 상자', w: 1.2, d: .9, h: 1.0 },
    archive:   { ko: '문서 보관함', w: 1.2, d: .82, h: 1.45 },
    crate:     { ko: '물품 적재함', w: 1.2, d: .84, h: 1.3 },
    mtable:    { ko: '이동식 테이블', w: 1.8, d: 1.0, h: 1.5 },
    mpart:     { ko: '이동식 파티션', w: 2.4, d: .5, h: 2.05 }
  };

  /* 맵 10종. desks: 왼쪽·중앙·오른쪽 책상(x, 앞면 zf, 폭 w, 깊이 dd). cand: 장애물 후보 [x, z, 90도 회전]. types: 이 맵에서 나올 장애물.
     light: 조명 변형 후보. 모든 좌표는 아래 검증(node 1000회+)을 통과한 값 */
  const M = (o) => Object.assign({ W: 22, dd: 1.6 }, o);
  const MAPS = [
    M({ id: 'A', key: 'basic', name: '기본 업무 사무실', grade: '입문', count: [0, 1], light: ['dusk', 'cloudy', 'bright'],
      desks: [[-5.4, -4.2, 3.4], [0, -4.2, 3.4], [5.4, -4.2, 3.4]],
      cand: [[-2.7, 1.3, 0], [2.7, 1.3, 0], [0, .4, 0], [-7.4, 2.4, 1], [7.4, 2.4, 1], [-2.2, -1.6, 0], [2.2, -1.6, 0], [-7.6, -1.0, 1]],
      types: ['planter', 'big_plant', 'box_m', 'spare_chair', 'mtable'] }),
    M({ id: 'B', key: 'partition', name: '파티션 사무실', grade: '중급', count: [1, 2], light: ['dusk', 'purple', 'cloudy'],
      desks: [[-5.6, -4.6, 3.4], [0, -4.6, 3.4], [5.6, -4.6, 3.4]],
      cand: [[-2.8, 1.2, 0], [2.8, 1.2, 0], [-4.0, -.9, 0], [4.0, -.9, 0], [0, .6, 0], [0, -1.0, 0], [-2.3, -2.2, 1], [2.3, -2.2, 1], [-7.6, 2.0, 1], [7.6, 2.0, 1]],
      types: ['planter', 'cabinet', 'mpart', 'big_plant', 'drawer'] }),
    M({ id: 'C', key: 'supply', name: '비품 정리 사무실', grade: '중급', count: [1, 3], light: ['dusk', 'cloudy', 'bright'],
      desks: [[-5.2, -5.0, 3.4], [0, -5.0, 3.4], [5.2, -5.0, 3.4]],
      cand: [[-2.6, 1.0, 0], [2.6, 1.0, 0], [-3.9, -1.4, 0], [3.9, -1.4, 0], [0, .9, 0], [0, -1.2, 0], [-2.1, -2.4, 0], [2.1, -2.4, 0], [-7.3, 1.8, 1], [7.3, 1.8, 1], [-1.6, 3.0, 0], [1.6, 3.0, 0]],
      types: ['box_s', 'box_m', 'box_l', 'mfp', 'drawer', 'archive', 'crate', 'pstand'] }),
    M({ id: 'D', key: 'narrow', name: '좁은 업무 공간', grade: '고급', count: [2, 3], W: 19, light: ['dusk', 'night', 'cloudy'],
      desks: [[-4.3, -5.4, 3.0], [0, -5.4, 3.0], [4.3, -5.4, 3.0]],
      cand: [[-2.15, .9, 0], [2.15, .9, 0], [-3.1, -1.4, 0], [3.1, -1.4, 0], [0, .6, 0], [0, -1.8, 0], [-2.0, -1.9, 1], [2.0, -1.9, 1], [-6.3, 1.6, 1], [6.3, 1.6, 1]],
      types: ['cabinet', 'shelf_low', 'shelf_high', 'drawer', 'box_m'] }),
    M({ id: 'E', key: 'mixed', name: '혼합 장애물 업무층', grade: '고급', count: [2, 4], light: ['dusk', 'purple', 'bright'],
      desks: [[-5.4, -4.0, 3.4], [0, -5.8, 3.4], [5.4, -3.4, 3.4]],
      cand: [[-2.7, 1.4, 0], [2.7, 1.6, 0], [-4.0, -.6, 0], [4.1, -.2, 0], [0, .8, 0], [0, -1.6, 0], [-2.2, -2.4, 1], [2.3, -2.0, 1], [-7.6, 2.2, 1], [7.6, 2.4, 1], [-1.4, 3.2, 0], [1.4, 3.2, 0]],
      types: ['shelf_low', 'cabinet', 'planter', 'box_m', 'box_l', 'drawer'] }),
    M({ id: 'F', key: 'boss', name: '지부장실', grade: '중급', count: [1, 3], light: ['dusk', 'night', 'purple'],
      desks: [[-5.8, -5.0, 3.8], [0, -5.0, 3.8], [5.8, -5.0, 3.8]],
      cand: [[-2.9, 1.1, 0], [2.9, 1.1, 0], [-4.3, -1.3, 0], [4.3, -1.3, 0], [0, .7, 0], [0, -1.5, 0], [-2.4, -2.4, 0], [2.4, -2.4, 0], [-7.8, 2.2, 1], [7.8, 2.2, 1]],
      types: ['mtable', 'archive', 'big_plant', 'drawer', 'box_s'] }),
    M({ id: 'G', key: 'meeting', name: '회의 준비실', grade: '중급', count: [1, 3], light: ['bright', 'cloudy', 'dusk'],
      desks: [[-5.4, -4.4, 3.4], [0, -5.0, 3.6], [5.4, -4.4, 3.4]],
      cand: [[-2.7, 1.2, 0], [2.7, 1.2, 0], [-4.0, -1.0, 0], [4.0, -1.0, 0], [0, .7, 0], [0, -1.5, 0], [-2.2, -2.3, 1], [2.2, -2.3, 1], [-7.5, 2.0, 1], [7.5, 2.0, 1]],
      types: ['wboard', 'archive', 'mtable', 'spare_chair', 'box_m'] }),
    M({ id: 'H', key: 'server', name: '전산 관리실', grade: '고급', count: [2, 4], light: ['night', 'bright', 'cloudy'],
      desks: [[-5.0, -5.2, 3.2], [0, -5.2, 3.2], [5.0, -5.2, 3.2]],
      cand: [[-2.5, 1.0, 0], [2.5, 1.0, 0], [-3.7, -1.3, 0], [3.7, -1.3, 0], [0, .8, 0], [0, -1.6, 0], [-2.0, -2.5, 1], [2.0, -2.5, 1], [-7.2, 1.8, 1], [7.2, 1.8, 1], [-1.5, 3.1, 0], [1.5, 3.1, 0]],
      types: ['pc_box', 'box_m', 'box_s', 'doc_cart', 'cabinet', 'pstand', 'crate'] }),
    M({ id: 'I', key: 'archive', name: '문서 관리실', grade: '고급', count: [2, 4], light: ['cloudy', 'dusk', 'night'],
      desks: [[-4.8, -5.6, 3.2], [0, -4.6, 3.2], [4.8, -5.6, 3.2]],
      cand: [[-2.4, 1.0, 0], [2.4, 1.0, 0], [-3.6, -1.5, 0], [3.6, -1.5, 0], [0, 1.0, 0], [0, -1.0, 0], [-2.1, -1.6, 1], [2.1, -1.6, 1], [-7.0, 1.8, 1], [7.0, 1.8, 1], [-1.4, 3.2, 0], [1.4, 3.2, 0]],
      types: ['archive', 'doc_cart', 'box_m', 'shelf_low', 'box_s'] }),
    M({ id: 'J', key: 'night', name: '야간 오픈 오피스', grade: '중급', count: [1, 4], light: ['night', 'purple'],
      desks: [[-5.6, -5.4, 3.4], [0, -6.0, 3.6], [5.6, -5.4, 3.4]],
      cand: [[-2.8, 1.0, 0], [2.8, 1.0, 0], [-4.1, -1.4, 0], [4.1, -1.4, 0], [0, .8, 0], [0, -1.8, 0], [-2.3, -2.6, 1], [2.3, -2.6, 1], [-7.6, 2.0, 1], [7.6, 2.0, 1], [-1.5, 3.1, 0], [1.5, 3.1, 0]],
      types: ['clean_cart', 'box_m', 'box_s', 'big_plant', 'drawer', 'mpart'] })
  ];
  /* 맵별 검증된 기본 배치(목표 방향별 후보 번호). 무작위 배치가 최대 재시도 안에 안 되면 이것을 씀 */
  const FALLBACK = {
    A: [[1], [0], [0]], B: [[1, 4], [0, 1], [0, 4]], C: [[1, 4, 6], [0, 1, 7], [0, 4, 7]], D: [[1, 4, 7], [0, 1, 6], [0, 4, 6]],
    E: [[1, 4, 7, 9], [0, 1, 8, 9], [0, 4, 6, 8]], F: [[1, 4], [0, 1, 6], [0, 4]], G: [[1, 4], [0, 1], [0, 4, 6]],
    H: [[1, 4, 7, 9], [0, 1, 8, 9], [0, 4, 6, 8]], I: [[1, 4, 7], [0, 1, 6, 7], [0, 4, 6]], J: [[1, 4, 7], [0, 1], [0, 4, 6, 8]]
  };
  /* 정답 경로 검사 실패 시 바꿔 볼 장애물 종류 순서(작은 것부터) */
  const SMALL_FIRST = Object.keys(OBST).sort((a, b) => OBST[a].w * OBST[a].d - OBST[b].w * OBST[b].d);

  /* ---------- 기하 ---------- */
  const deskOf = (m, i) => { const q = m.desks[i]; return { x: q[0], zf: q[1], w: q[2], dd: m.dd }; };
  const target = (m, i) => { const d = deskOf(m, i); return { x: d.x, z: d.zf + PHY.SEAT }; };
  const lane = (m, i) => { const t = target(m, i), dx = t.x - START.x, dz = t.z - START.z, D = Math.hypot(dx, dz); return { ux: dx / D, uz: dz / D, D, ang: Math.atan2(dx, -dz) }; };
  const at = (L, s) => ({ x: START.x + L.ux * s, z: START.z + L.uz * s });
  const boxOf = (o) => { const t = OBST[o.type], rw = o.rot ? t.d : t.w, rd = o.rot ? t.w : t.d; return { x0: o.x - rw / 2, x1: o.x + rw / 2, z0: o.z - rd / 2, z1: o.z + rd / 2 }; };
  /* 책상 충돌 상자: 앞면에서 UNDER만큼 안쪽까지는 의자 중심이 들어갈 수 있음(좌석이 상판 밑으로) → 원-상자 검사용으로 앞면을 RC만큼 당김 */
  const deskBox = (m, i) => { const d = deskOf(m, i); return { x0: d.x - d.w / 2, x1: d.x + d.w / 2, z0: d.zf - d.dd - .4, z1: d.zf - PHY.UNDER - PHY.RC }; };
  const deskFull = (m, i) => { const d = deskOf(m, i); return { x0: d.x - d.w / 2, x1: d.x + d.w / 2, z0: d.zf - d.dd - .4, z1: d.zf }; };
  const dist2box = (p, b) => { const dx = Math.max(b.x0 - p.x, 0, p.x - b.x1), dz = Math.max(b.z0 - p.z, 0, p.z - b.z1); return Math.hypot(dx, dz); };
  const overlap = (a, b, pad) => a.x0 - pad < b.x1 && a.x1 + pad > b.x0 && a.z0 - pad < b.z1 && a.z1 + pad > b.z0;
  const room = m => ({ x0: -m.W / 2 + .35, x1: m.W / 2 - .35, z0: Math.min(...m.desks.map(q => q[1])) - m.dd - 1.0, z1: START.z + 2.2 });

  /* 한 방향 직선으로 굴렸을 때 처음 부딪히는 곳(거리 s, 무엇). r = 검사 반지름 */
  function sweep(m, obs, li, r, smax) {
    const L = lane(m, li), boxes = [];
    for (let i = 0; i < 3; i++) boxes.push({ b: deskBox(m, i), kind: 'desk', idx: i, rr: PHY.RC });
    obs.forEach((o, i) => boxes.push({ b: boxOf(o), kind: 'obstacle', idx: i, rr: r }));
    const R = room(m); smax = smax || 26;
    let lo = 0, hit = null;
    for (let s = 0; s <= smax; s += .02) {
      const p = at(L, s);
      if (p.x < R.x0 + PHY.RC || p.x > R.x1 - PHY.RC || p.z < R.z0 + PHY.RC) { hit = { kind: 'wall', idx: -1 }; lo = s; break; }
      const bh = boxes.find(q => dist2box(p, q.b) < q.rr); if (bh) { hit = bh; lo = s; break; }
    }
    if (!hit) return { s: smax, kind: null, idx: -1 };
    /* 접촉 직전으로 되돌림(2cm 해상도 → 2mm) */
    let a = Math.max(0, lo - .02), b = lo;
    for (let k = 0; k < 8; k++) { const mid = (a + b) / 2, p = at(L, mid); const touch = hit.kind === 'wall' ? (p.x < R.x0 + PHY.RC || p.x > R.x1 - PHY.RC || p.z < R.z0 + PHY.RC) : dist2box(p, hit.b) < hit.rr; if (touch) b = mid; else a = mid; }
    return { s: a, kind: hit.kind, idx: hit.idx };
  }

  /* 배치 규칙: 시작점·목표 원 3곳·책상·벽·다른 장애물과 겹침 금지 + 정답 방향 직선(의자 폭 포함)이 책상까지 막히지 않음 */
  function validObstacle(m, obs, o) {
    const b = boxOf(o), R = room(m);
    if (b.x0 < R.x0 || b.x1 > R.x1 || b.z0 < R.z0 + .6 || b.z1 > R.z1) return false;
    if (dist2box(START, b) < PHY.RC + 1.0) return false;
    for (let i = 0; i < 3; i++) { if (dist2box(target(m, i), b) < PHY.TOL_RELAX + .25) return false; if (overlap(b, deskFull(m, i), .35)) return false; }
    for (const q of obs) if (overlap(b, boxOf(q), .3)) return false;
    return true;
  }
  function pathClear(m, obs, ti) { const r = sweep(m, obs, ti, PHY.RC + PHY.CLEAR); return r.kind === 'desk' && r.idx === ti && r.s >= lane(m, ti).D + PHY.TOL_RELAX; }

  function layout(m, ti, rnd, force) {
    rnd = rnd || Math.random; const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const MAXTRY = 24; let tries = 0;
    for (; tries < MAXTRY; tries++) {
      const n = m.count[0] + Math.floor(rnd() * (m.count[1] - m.count[0] + 1)), obs = [], used = new Set();
      for (const ci of shuf(m.cand.map((_, i) => i))) {
        if (obs.length >= n) break;
        const [x, z, rot] = m.cand[ci];
        /* 종류는 무작위, 이미 나온 종류는 뒤로(같은 종류 반복 줄이기). 안 맞으면 다른 종류 → 그래도 안 되면 후보 버림 */
        const types = shuf(m.types).sort((a, b) => (used.has(a) ? 1 : 0) - (used.has(b) ? 1 : 0));
        for (const type of types) {
          const o = { type, x, z, rot, ci };
          if (!validObstacle(m, obs, o)) continue;
          obs.push(o); if (!pathClear(m, obs, ti)) { obs.pop(); continue; }
          used.add(type); break;
        }
      }
      if (obs.length >= m.count[0] && pathClear(m, obs, ti)) return { obs, fallback: false, tries: tries + 1 };
    }
    return { obs: fallbackLayout(m, ti), fallback: true, tries };
  }
  function fallbackLayout(m, ti) {
    const obs = [];
    for (const ci of FALLBACK[m.id][ti]) {
      const [x, z, rot] = m.cand[ci];
      for (const type of m.types.concat(SMALL_FIRST)) { const o = { type, x, z, rot, ci }; if (!validObstacle(m, obs, o)) continue; obs.push(o); if (!pathClear(m, obs, ti)) { obs.pop(); continue; } break; }
    }
    return obs;
  }

  /* 힘(0~1) → 굴러갈 거리, 원하는 거리 → 힘. 목표 구간은 책상마다 실제 거리로 계산 */
  const distOf = pw => PHY.D_MIN + PHY.D_SPAN * pw;
  const pwOf = d => (d - PHY.D_MIN) / PHY.D_SPAN;
  function zones(m, obs, ti, relax) {
    const L = lane(m, ti), tol = relax ? PHY.TOL_RELAX : PHY.TOL, wall = sweep(m, obs, ti, PHY.RC);
    return { D: L.D, lo: pwOf(L.D - tol), hi: pwOf(L.D + tol), aim: pwOf(L.D), red: Math.min(1, pwOf(wall.s)), tol };
  }

  /* 밀기 한 번의 결과: 멈춘 거리, 부딪힌 것, 판정 코드
     SUCCESS · UNDER(힘 부족) · OVER(힘 초과, 정답 책상에 부딪힘) · WRONG(다른 책상 방향) · OBSTACLE(장애물) · ALIGN(원 바로 밖에서 멈춤) */
  function shot(m, obs, ti, li, pw, relax) {
    const want = distOf(Math.max(0, Math.min(1, pw))), hit = sweep(m, obs, li, PHY.RC), tol = relax ? PHY.TOL_RELAX : PHY.TOL;
    const s = Math.min(want, hit.s), bumped = hit.kind && hit.s <= want, L = lane(m, li), p = at(L, s);
    let code;
    if (bumped && hit.kind === 'obstacle') code = 'OBSTACLE';
    else if (li !== ti) code = 'WRONG';
    else { const e = s - L.D; code = Math.abs(e) <= tol ? 'SUCCESS' : bumped ? 'OVER' : e < -tol - PHY.ALIGN_NEAR ? 'UNDER' : 'ALIGN'; }
    return { s, want, x: p.x, z: p.z, bumped: !!bumped, kind: bumped ? hit.kind : null, idx: bumped ? hit.idx : -1, code, err: li === ti ? s - L.D : null };
  }
  /* 실제 시간 기준 이동: 처음 속도 v0 = √(2·감속·거리), 위치는 닫힌 식(프레임 수와 무관) */
  const v0Of = d => Math.sqrt(2 * PHY.DECEL * d);
  const sAt = (v0, t, sEnd) => { const tStop = v0 / PHY.DECEL, tt = Math.min(t, tStop); return Math.min(sEnd, v0 * tt - PHY.DECEL * tt * tt / 2); };
  const tTo = (v0, s) => { const disc = v0 * v0 - 2 * PHY.DECEL * s; return disc <= 0 ? v0 / PHY.DECEL : (v0 - Math.sqrt(disc)) / PHY.DECEL; };

  const FAIL_TEXT = { UNDER: '조금 더 세게 밀어야 해요!', OVER: '너무 세게 밀었어요!', WRONG: '다른 책상으로 이동했어요!', OBSTACLE: '장애물에 부딪혔어요!', ALIGN: '금색 원 안에 정확히 세워주세요!' };

  return { DIRS, DIR_KO, PHY, START, OBST, MAPS, FALLBACK, deskOf, target, lane, at, boxOf, deskBox, deskFull, dist2box, room, sweep, validObstacle, pathClear, layout, fallbackLayout, distOf, pwOf, zones, shot, v0Of, sAt, tTo, FAIL_TEXT };
})();
if (typeof module !== 'undefined') module.exports = CU_DATA;
