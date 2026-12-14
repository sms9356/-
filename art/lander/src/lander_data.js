/* 드론 택배(lander) v5.8 — 맵 · 물리 · 충돌(게임과 node 검증이 같이 씀). 좌표 단위 = 도트 1칸(화면 426×180칸, 2배로 그림) */
const LANDER = (() => {
  /* 예전 한 화면 판(213×137칸)의 물리를 새 화면에 맞춰 키움: 가로 ×2(화면 너비 213 → 426) · 세로 ×1.4(비행 높이 137 → 180+) */
  const C = {
    W: 1472, H: 180, GROUND: 176, TOP: 4,
    G: 36 * 1.4, THRUST: 80 * 1.4, AX: 75 * 2, DAMP: .9,
    SAFE: 31 * 1.4, SAFE_RELAX: 40 * 1.4, SAFE_VX: 30 * 2, PAD_TOL: 11 * 2,
    BATTERY: 10, LOW: .2, STEP: 1 / 120,
    BODY: { l: -14, r: 14, t: 0, b: 10 }, CARGO: { l: -6, r: 6, t: 14, b: 24 }
  };
  /* 10구역(맵 너비 비율) */
  const ZONES = [
    ['지력상사 출발지', 0, .10], ['저층 상가', .10, .18], ['골목', .18, .27], ['중층 사무실', .27, .37], ['고도 상승', .37, .47],
    ['공사장 크레인', .47, .60], ['설비 옥상', .60, .70], ['연결 통로', .70, .80], ['착륙 접근', .80, .90], ['최종 착륙장', .90, 1]
  ].map(([name, a, b], i) => ({ no: i + 1, name, x0: Math.round(a * C.W), x1: Math.round(b * C.W) }));
  /* 건물: x · 너비 · 옥상 높이(y) · 모양. 벽과 옥상은 모두 부딪히는 면 */
  const B = [
    { x: 0, w: 122, roof: 80, style: 'hq', zone: 1 },
    { x: 132, w: 62, roof: 134, style: 'brick', zone: 2 },
    { x: 200, w: 56, roof: 124, style: 'tile', zone: 2 },
    { x: 262, w: 40, roof: 112, style: 'concrete', zone: 3 },
    { x: 338, w: 48, roof: 118, style: 'apart', zone: 3 },
    { x: 392, w: 66, roof: 102, style: 'office', zone: 4 },
    { x: 464, w: 64, roof: 94, style: 'glass', zone: 4 },
    { x: 540, w: 70, roof: 60, style: 'tower', zone: 5 },
    { x: 616, w: 56, roof: 86, style: 'steel', zone: 5 },
    { x: 760, w: 64, roof: 142, style: 'build', zone: 6 },
    { x: 868, w: 136, roof: 110, style: 'plant', zone: 7 },
    { x: 1012, w: 48, roof: 98, style: 'concrete2', zone: 8 },
    { x: 1100, w: 50, roof: 98, style: 'office2', zone: 8 },
    { x: 1158, w: 132, roof: 122, style: 'modern', zone: 9 },
    { x: 1300, w: 140, roof: 134, style: 'final', zone: 10 },
    { x: 1448, w: 30, roof: 116, style: 'concrete2', zone: 10 }   // 맵 오른쪽 끝(카메라가 GOAL 표지까지 보이게)
  ];
  /* 옥상 · 지상 소품: [종류, x, 바닥 y(생략 = 그 자리 건물 옥상)]. 충돌 여부는 PROP_SOLID */
  const PROPS = [
    ['antenna_l', 6], ['beacon', 4], ['dish', 100], ['box_m', 92], ['box_s', 100], ['jbox', 18], ['rail', 0], ['start_sign', 8, 99], ['startpad', 28],
    ['ac_s', 140], ['vent_sq', 164], ['tank', 178], ['door', 186], ['sign_shop', 150, 150], ['bin', 128, 176], ['plant_sq', 196, 176],
    ['ac_m', 210], ['vent_round', 236], ['rail', 200], ['lamp_post', 306, 176], ['cart', 318, 176], ['pipe_l', 270], ['cable', 300], ['ac_s', 352], ['dish_s', 372],
    ['pallet', 324, 176], ['box_l', 314, 176], ['ac_m', 400], ['vent_sq', 432], ['rail', 392], ['fan', 446], ['tank_s', 480], ['antenna_s', 516], ['sensor', 498],
    ['ladder', 608], ['antenna_l', 594], ['beacon', 602], ['ac_s', 552], ['work_light', 640], ['relay', 652], ['box_jr', 630],
    ['fence', 680, 176], ['cone', 690, 176], ['cement', 716, 176], ['tools', 736, 176], ['generator', 744, 176], ['cone', 752, 176], ['steel_pile', 832, 176], ['site_sign', 844, 176], ['work_light', 770],
    ['hvac', 884], ['fan', 912], ['pipe_t', 930], ['tank', 950], ['stack', 980], ['ebox', 994], ['ac_m', 870],
    ['rail', 1012], ['box_fragile', 1022], ['lamp_wall', 1040], ['vent_window', 1030, 124], ['h_tile', 1234], ['shelf', 1114], ['box_m', 1130], ['plant_round', 1140],
    ['guide_light', 1166], ['guide_light', 1186], ['guide_light', 1206], ['guide_light', 1226], ['windsock', 1250], ['warn_sign', 1270], ['arrow_floor', 1196], ['bench', 1274], ['tree_s', 1162],
    ['roof_door', 1304], ['locker', 1416], ['goal_sign', 1426, 134], ['clock', 1330, 160], ['roof_info', 1404], ['pad', 1338], ['safe_zone', 1312], ['cart2', 1322], ['pot', 1408]
  ];
  /* 패트롤(순찰) 드론 5대: 가운데 · 움직임 폭 · 주기 — 쫓아오지 않고 늘 같은 길로 왕복 */
  const PATROL = [
    { x: 214, y: 92, ax: 0, ay: 14, per: 3.4 },
    { x: 468, y: 56, ax: 26, ay: 0, per: 4.2 },
    { x: 934, y: 64, ax: 0, ay: 14, per: 3.6 },
    { x: 1080, y: 54, ax: 22, ay: 0, per: 4.0 },
    { x: 1214, y: 74, ax: 0, ay: 10, per: 3.0 }
  ];
  /* 타워크레인: 기둥 · 붐은 뒤쪽(배경면) 구조물, 트롤리에 매달린 와이어 · 갈고리 · 화물이 비행면 장애물 */
  const CRANE = { mast: 700, top: 20, boom0: 664, boom1: 862, ty0: 736, ty1: 842, tper: 7.5, l0: 34, l1: 62, lper: 5.2, cw: 22, ch: 13 };
  const PAD = { x: 1368, w: 60, y: 130 };
  const START = { x: 56, y: 76 - 24 };
  /* 추천 경로 · 체크포인트(안내용 — 지나가면 반짝일 뿐, 모으지 않아도 됨) */
  const PATH = [[56, 44], [170, 72], [300, 74], [420, 66], [560, 34], [700, 40], [800, 46], [930, 40], [1080, 76], [1200, 54], [1300, 84], [1368, 104]];
  const CHECKS = [[170, 72], [300, 74], [420, 66], [575, 32], [800, 46], [930, 40], [1080, 76], [1240, 62]];

  const roofAt = x => { for (const b of B) if (x >= b.x && x < b.x + b.w) return b.roof; return C.GROUND; };
  const PROP_SIZE = {}, PROP_SOLID = {};
  /* 부딪히는 소품(옥상 위로 솟은 큰 설비) — [너비, 높이] */
  const SOLID = { dish: [14, 12], antenna_l: [3, 22], box_m: [10, 8], ac_m: [16, 10], tank: [14, 18], tank_s: [10, 12], door: [10, 14], hvac: [24, 14], stack: [6, 24], antenna_s: [3, 12], roof_door: [16, 16], locker: [12, 14], ac_s: [12, 8], box_l: [14, 11], generator: [14, 10], cement: [12, 6], steel_pile: [18, 6], fan: [12, 8], ebox: [8, 10], shelf: [10, 12], box_fragile: [10, 8], relay: [6, 14], box_jr: [10, 8], cart: [12, 9], cart2: [12, 9], pallet: [16, 3], bench: [14, 6], jbox: [8, 8], pipe_t: [14, 8], vent_sq: [8, 6], vent_round: [8, 7], pot: [8, 7], plant_round: [8, 10], tools: [10, 6] };
  for (const k in SOLID) { PROP_SIZE[k] = SOLID[k]; PROP_SOLID[k] = true; }
  const solids = [];
  for (const b of B) solids.push({ x: b.x, y: b.roof, w: b.w, h: C.GROUND - b.roof, kind: 'bld', name: b.style });
  const props = PROPS.map(([k, x, base]) => ({ k, x, base: base == null ? roofAt(x + 1) : base }));
  for (const p of props) if (PROP_SOLID[p.k]) { const [w, h] = PROP_SIZE[p.k]; solids.push({ x: p.x, y: p.base - h, w, h, kind: 'prop', name: p.k }); }
  solids.push({ x: 1060, y: 98, w: 40, h: 4, kind: 'bridge', name: 'bridge' });
  const STARTPAD = { x: 26, y: 76, w: 64 };
  const padRect = { x: PAD.x - PAD.w / 2, y: PAD.y, w: PAD.w, h: 4 };

  /* 움직이는 장애물 — t(게임 시간 초) · 판의 시작 위상(ph) */
  function patrols(t, ph) {
    return PATROL.map((p, i) => { const a = Math.sin(2 * Math.PI * t / p.per + (ph ? ph[i] : 0)); return { x: p.x + p.ax * a, y: p.y + p.ay * a, dir: p.ax ? Math.sign(Math.cos(2 * Math.PI * t / p.per + (ph ? ph[i] : 0))) : 0 }; });
  }
  function crane(t, ph) {
    const k = ph ? ph[5] : 0, tx = CRANE.ty0 + (CRANE.ty1 - CRANE.ty0) * (.5 - .5 * Math.cos(2 * Math.PI * t / CRANE.tper + k)), L = CRANE.l0 + (CRANE.l1 - CRANE.l0) * (.5 - .5 * Math.cos(2 * Math.PI * t / CRANE.lper + k * 1.7));
    const sw = .09 * Math.sin(2 * Math.PI * t / 2.4 + k), hy = CRANE.top + 6, ex = tx + Math.sin(sw) * L, ey = hy + Math.cos(sw) * L;
    return { tx, L, sw, hy, hook: { x: ex, y: ey }, hookBox: { x: ex - 2, y: ey, w: 5, h: 4 }, cargo: { x: ex - CRANE.cw / 2, y: ey + 4, w: CRANE.cw, h: CRANE.ch } };
  }
  const PATROL_BOX = { w: 20, h: 9 };
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  const bodyRect = s => ({ x: s.x + C.BODY.l, y: s.y + C.BODY.t, w: C.BODY.r - C.BODY.l, h: C.BODY.b - C.BODY.t });
  const cargoRect = s => ({ x: s.x + C.CARGO.l, y: s.y + C.CARGO.t, w: C.CARGO.r - C.CARGO.l, h: C.CARGO.b - C.CARGO.t });

  /* 한 칸(1/120초) 진행. s = { x(가운데), y(몸 위), vx, vy, fuel, rest } · inp = { th, ax }. 결과 { ev, why } — ev: 'win' | 'fail' | null */
  function step(s, inp, dt, t, ph, relax) {
    const th = inp.th && s.fuel > 0;
    s.thr = th;
    if (th) { s.vy -= C.THRUST * dt; s.fuel = Math.max(0, s.fuel - dt); s.rest = false; }
    if (!s.rest) s.vy += C.G * dt;
    s.vx += inp.ax * C.AX * dt; s.vx *= 1 - C.DAMP * dt;
    const pb = s.y + C.CARGO.b;
    s.x = Math.max(16, Math.min(C.W - 16, s.x + s.vx * dt));
    if (s.rest) { const cx0 = s.x + C.CARGO.l, cx1 = s.x + C.CARGO.r; if (cx1 <= STARTPAD.x || cx0 >= STARTPAD.x + STARTPAD.w) s.rest = false; }
    if (!s.rest) s.y += s.vy * dt;
    if (s.y < C.TOP) { s.y = C.TOP; s.vy = Math.max(0, s.vy); }
    const bot = s.y + C.CARGO.b, cr = cargoRect(s), br = bodyRect(s), safe = relax ? C.SAFE_RELAX : C.SAFE;
    /* 출발 받침: 천천히 닿으면 그대로 내려앉음 */
    if (s.vy >= 0 && pb <= STARTPAD.y + .5 && bot >= STARTPAD.y && cr.x + cr.w > STARTPAD.x && cr.x < STARTPAD.x + STARTPAD.w) {
      if (s.vy <= safe) { s.y = STARTPAD.y - C.CARGO.b; s.vy = 0; s.rest = !th; return { ev: null }; }
      return { ev: 'fail', why: 'start' };
    }
    if (s.rest) return { ev: null };
    /* 착륙장 */
    if (s.vy >= 0 && pb <= PAD.y + .5 && bot >= PAD.y && cr.x + cr.w > padRect.x && cr.x < padRect.x + padRect.w) {
      if (Math.abs(s.x - PAD.x) > C.PAD_TOL) return { ev: 'fail', why: 'off' };
      if (s.vy <= safe && Math.abs(s.vx) <= C.SAFE_VX) return { ev: 'win', why: s.vy <= safe * .5 && Math.abs(s.vx) <= C.SAFE_VX * .4 ? 'perfect' : 'ok' };
      return { ev: 'fail', why: 'fast' };
    }
    if (bot >= C.GROUND) return { ev: 'fail', why: 'ground' };
    for (const o of solids) if (hit(br, o) || hit(cr, o)) {
      if (o.kind === 'bld' && pb <= o.y + 1.5) return { ev: 'fail', why: 'roof' };
      return { ev: 'fail', why: o.kind === 'bld' ? 'wall' : o.kind === 'bridge' ? 'bridge' : 'prop', what: o.name };
    }
    for (const p of patrols(t, ph)) { const r = { x: p.x - PATROL_BOX.w / 2, y: p.y - PATROL_BOX.h / 2, w: PATROL_BOX.w, h: PATROL_BOX.h }; if (hit(br, r) || hit(cr, r)) return { ev: 'fail', why: 'patrol' }; }
    /* 크레인: 갈고리 · 매달린 화물만 부딪힘(가는 와이어는 판정 제외 — 와이어를 벽처럼 막으면 어떤 위상에선 지나갈 길이 없어짐) */
    const k = crane(t, ph);
    if (hit(br, k.cargo) || hit(cr, k.cargo) || hit(br, k.hookBox) || hit(cr, k.hookBox)) return { ev: 'fail', why: 'crane' };
    return { ev: null };
  }
  const zoneOf = x => ZONES.findIndex(z => x >= z.x0 && x < z.x1) + 1 || 10;
  const newState = () => ({ x: START.x, y: START.y, vx: 0, vy: 0, fuel: C.BATTERY, rest: true, thr: false });
  return { C, ZONES, B, PROPS: props, PATROL, PATROL_BOX, CRANE, PAD, START, STARTPAD, PATH, CHECKS, solids, patrols, crane, step, zoneOf, newState, roofAt, hit, bodyRect, cargoRect, PROP_SIZE, PROP_SOLID };
})();
if (typeof module !== 'undefined') module.exports = LANDER;
