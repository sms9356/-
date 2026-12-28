/* ==== 지력상사 차량 퇴근(kick) v6.2 — 규칙 · 코스 생성 · 경로 검증 · 봇 (node에서도 require) ==== */
const KK_DATA = (() => {
  /* 화면(논리 픽셀 426×274, 4배로 그림) — 도로 4차선, 차선 폭 48, 주인공 앞머리 y 196 */
  const W = 426, H = 274, VIEW = 244, RX0 = 112, LW = 48, LANES = 4, RX1 = RX0 + LW * LANES, LX = i => RX0 + LW / 2 + i * LW, HY = 196;
  const HERO = { w: 22, h: 36, hx: 2, hy: 2 };        // 그림 22×36, 충돌 상자는 투명 여백 없는 몸통(좌우 2 · 앞뒤 2 안쪽)
  const DUR = .2;                                      // 차선 변경 보간(게임 초) — 배속 1.04~1.3에서 실제 0.15~0.19초
  const SPK = 426 / 213 * .8;                          // 기존 화면(213×137)의 진행 속도 (86 + 5t)px/s를 새 화면 비율에 맞춤 → 반응 거리 · 시간이 기존과 같음
  const sp = (t, relax) => (86 + 5 * t) * SPK * (relax ? .85 : 1);
  const S = (t, relax) => (86 * t + 2.5 * t * t) * SPK * (relax ? .85 : 1);
  const tOfS = (s, relax) => { const k = SPK * (relax ? .85 : 1), a = 2.5 * k, b = 86 * k; return (-b + Math.sqrt(b * b + 4 * a * s)) / (2 * a); };
  const goalT = relax => relax ? 8 : 10;               // 기존 목표 주행 시간 그대로(완화 8초)

  /* 일반 차량 20종 — 모두 같은 방향(위)으로 달림. r: 화면에서 내려오는 상대 속도 범위(1 = 서 있음) */
  const VEH = [
    { id: 'mini_red', name: '빨강 소형차', w: 20, h: 30, c: '#D23B32', k: 'mini', r: [0.82, 0.92] },
    { id: 'sedan_blue', name: '파랑 승용차', w: 22, h: 36, c: '#2F6FD6', k: 'sedan', r: [0.76, 0.90] },
    { id: 'sedan_black', name: '검정 세단', w: 22, h: 38, c: '#2A2A33', k: 'sedan', r: [0.74, 0.88] },
    { id: 'sedan_silver', name: '은색 세단', w: 22, h: 38, c: '#B8C0C8', k: 'sedan', r: [0.76, 0.90] },
    { id: 'hatch_gray', name: '회색 해치백', w: 22, h: 32, c: '#7A7F88', k: 'hatch', r: [0.80, 0.92] },
    { id: 'mini_green', name: '녹색 소형차', w: 20, h: 30, c: '#3E9A4A', k: 'mini', r: [0.82, 0.92] },
    { id: 'taxi_yellow', name: '노랑 택시', w: 22, h: 36, c: '#F2C230', k: 'taxi', r: [0.69, 0.82] },
    { id: 'taxi_orange', name: '주황 택시', w: 22, h: 36, c: '#EE8A2C', k: 'taxi', r: [0.69, 0.82] },
    { id: 'suv_white', name: '흰색 SUV', w: 24, h: 38, c: '#E4E6E2', k: 'suv', r: [0.78, 0.90] },
    { id: 'suv_black', name: '검정 SUV', w: 24, h: 38, c: '#26262E', k: 'suv', r: [0.78, 0.90] },
    { id: 'suv_blue', name: '파랑 SUV', w: 24, h: 38, c: '#2B4F8E', k: 'suv', r: [0.78, 0.90] },
    { id: 'pickup_brown', name: '갈색 픽업트럭', w: 24, h: 42, c: '#8A5A36', k: 'pickup', r: [0.84, 0.94] },
    { id: 'van_white', name: '흰색 소형 택배차', w: 24, h: 40, c: '#EDEDE6', k: 'van', r: [0.84, 0.96] },
    { id: 'truck_yellow', name: '노랑 화물트럭', w: 26, h: 50, c: '#E6B431', k: 'truck', r: [0.92, 0.97] },
    { id: 'truck_blue', name: '파랑 화물트럭', w: 26, h: 50, c: '#3767B5', k: 'truck', r: [0.92, 0.97] },
    { id: 'truck_big', name: '대형 트럭', w: 28, h: 64, c: '#C9473A', k: 'big', r: [0.95, 0.97], heavy: true },
    { id: 'bus', name: '시내버스', w: 28, h: 72, c: '#3BA55C', k: 'bus', r: [0.94, 0.97], heavy: true },
    { id: 'minivan', name: '미니밴', w: 24, h: 40, c: '#8FA8C8', k: 'minivan', r: [0.80, 0.92] },
    { id: 'work', name: '공사 차량', w: 26, h: 46, c: '#F0A02C', k: 'work', r: [0.95, 0.97], heavy: true },
    { id: 'plow', name: '제설 차량', w: 28, h: 50, c: '#E8862A', k: 'plow', r: [0.95, 0.97], heavy: true }
  ];
  /* 장애물 15종 — SOLID: 부딪히면 실패 · VISUAL: 지나가도 됨(물보라만). 모두 길에 서 있음(r = 1) */
  const OBS = [
    { id: 'cone_s', name: '소형 콘', w: 10, h: 12, cls: 'SOLID', hit: 'cone' },
    { id: 'cone_l', name: '대형 콘', w: 12, h: 16, cls: 'SOLID', hit: 'cone' },
    { id: 'cones', name: '콘 묶음', w: 30, h: 14, cls: 'SOLID', hit: 'cone' },
    { id: 'barricade', name: '노랑·검정 바리케이드', w: 34, h: 12, cls: 'SOLID', hit: 'bar' },
    { id: 'sign', name: '공사 안내판', w: 26, h: 16, cls: 'SOLID', hit: 'bar' },
    { id: 'broken', name: '파손 도로', w: 30, h: 20, cls: 'SOLID', hit: 'hole' },
    { id: 'pothole', name: '포트홀', w: 18, h: 12, cls: 'SOLID', hit: 'hole' },
    { id: 'puddle', name: '물웅덩이', w: 30, h: 14, cls: 'VISUAL', hit: 'none' },
    { id: 'parcel', name: '택배 상자', w: 14, h: 12, cls: 'SOLID', hit: 'box' },
    { id: 'crate', name: '목재 상자', w: 16, h: 16, cls: 'SOLID', hit: 'box' },
    { id: 'tire', name: '타이어', w: 14, h: 14, cls: 'SOLID', hit: 'box' },
    { id: 'junk', name: '떨어진 사무용 의자', w: 16, h: 16, cls: 'SOLID', hit: 'box' },
    { id: 'stopped', name: '정지한 작업 차량', w: 26, h: 44, cls: 'SOLID', hit: 'veh' },
    { id: 'equip', name: '공사 장비', w: 24, h: 22, cls: 'SOLID', hit: 'bar' },
    { id: 'snowpile', name: '눈더미', w: 30, h: 16, cls: 'SOLID', hit: 'snow' }
  ];
  const VI = {}, OI = {}; VEH.forEach((v, i) => VI[v.id] = i); OBS.forEach((o, i) => OI[o.id] = i);
  const v_ = s => s.split(' ').map(x => VI[x]), o_ = s => s.split(' ').map(x => OI[x]);
  /* 맵 10종 — 날씨 6종(CLEAR · NIGHT · RAIN · SUNSET · SNOW · CLOUDY), 맵마다 나오는 차량 · 장애물 */
  const MAPS = [
    { id: 'A', name: '퇴근길 (기본 도심도로)', wx: 'CLEAR', veh: v_('mini_red sedan_blue sedan_silver hatch_gray mini_green taxi_yellow suv_white pickup_brown van_white truck_yellow bus minivan'), obs: o_('cone_s cone_l barricade puddle parcel') },
    { id: 'B', name: '야간 도심', wx: 'NIGHT', veh: v_('sedan_black sedan_blue taxi_yellow taxi_orange suv_black suv_blue hatch_gray van_white bus truck_blue'), obs: o_('cone_s cone_l barricade parcel pothole') },
    { id: 'C', name: '비 오는 도로', wx: 'RAIN', veh: v_('sedan_blue sedan_black sedan_silver taxi_yellow suv_white suv_blue minivan bus truck_blue hatch_gray'), obs: o_('puddle cone_l pothole broken barricade') },
    { id: 'D', name: '도로 공사 구간', wx: 'CLOUDY', veh: v_('work truck_yellow truck_big pickup_brown van_white sedan_silver hatch_gray suv_white'), obs: o_('cone_s cone_l cones barricade sign broken stopped equip') },
    { id: 'E', name: '한강변 노을길', wx: 'SUNSET', veh: v_('sedan_blue mini_red sedan_silver suv_white suv_blue minivan taxi_orange mini_green bus'), obs: o_('cone_s cone_l crate puddle') },
    { id: 'F', name: '고속도로', wx: 'CLEAR', veh: v_('truck_big truck_yellow truck_blue bus sedan_black sedan_silver suv_white suv_black suv_blue van_white'), obs: o_('tire crate parcel cone_l junk') },
    { id: 'G', name: '상업지구', wx: 'NIGHT', veh: v_('taxi_yellow taxi_orange van_white mini_red mini_green hatch_gray sedan_blue minivan bus'), obs: o_('parcel cone_s junk barricade crate') },
    { id: 'H', name: '지하차도 터널', wx: 'CLOUDY', veh: v_('sedan_black sedan_silver suv_black suv_white truck_blue truck_big van_white hatch_gray bus'), obs: o_('tire parcel cone_l junk crate') },
    { id: 'I', name: '주택가 골목길', wx: 'SUNSET', veh: v_('mini_red mini_green hatch_gray minivan van_white sedan_silver suv_white pickup_brown taxi_yellow'), obs: o_('parcel junk cone_s crate tire') },
    { id: 'J', name: '눈 오는 겨울길', wx: 'SNOW', veh: v_('plow suv_white suv_black sedan_silver sedan_blue taxi_yellow bus truck_yellow minivan'), obs: o_('snowpile cone_l barricade tire') }
  ];
  const WEATHER = ['CLEAR', 'NIGHT', 'RAIN', 'SUNSET', 'SNOW', 'CLOUDY'];

  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const pk = (r, a) => a[Math.floor(r() * a.length)];
  /* 셔플 백 — 10판에 한 번씩, 백이 바뀌는 경계에서도 같은 맵 연속 금지 */
  function bagNext(bag, r, last) {
    if (!bag.length) { const b = MAPS.map((_, i) => i); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } if (b[0] === last && b.length > 1) { const j = 1 + Math.floor(r() * (b.length - 1)); [b[0], b[j]] = [b[j], b[0]]; } bag.push(...b); }
    return bag.shift();
  }

  /* 교통 패턴 12종 — 각 물체: { l 차선, v | o 종류, dt 도착 시각 차(초), r 상대 속도 } */
  const PAT = ['단일 차량', '양쪽 차량', '중앙 통과', '외곽 통과', '지그재그', '대형 트럭', '콘 구간', '택시+일반 혼합 속도', '바리케이드', '연속 등장', '복합', '최종 구간'];
  const isTaxi = i => VEH[i].k === 'taxi', isBig = i => ['big', 'bus', 'truck', 'work', 'plow'].includes(VEH[i].k);
  function patObjs(p, r, M, cur) {
    const car = (pred) => { const pool = M.veh.filter(i => (!pred || pred(i)) && !VEH[i].heavy); return pk(r, pool.length ? pool : M.veh.filter(i => !VEH[i].heavy)); };
    const anyCar = () => pk(r, M.veh);
    const ob = pred => { const pool = M.obs.filter(i => OBS[i].cls === 'SOLID' && (!pred || pred(i))); return pool.length ? pk(r, pool) : OI.cone_l; };
    const V = (l, v, dt, rr) => ({ l, v, dt: dt || 0, r: rr != null ? rr : VEH[v].r[0] + r() * (VEH[v].r[1] - VEH[v].r[0]) });
    const O = (l, o, dt) => ({ l, o, dt: dt || 0, r: 1 });
    const other = (ex) => { const a = [0, 1, 2, 3].filter(i => !ex.includes(i)); return pk(r, a); };
    switch (p) {
      case 0: return [V(ri(r, 0, 3), car())];
      case 1: { const f = ri(r, 1, 2); return [V(f - 1, car()), V(f + 1, car(), r() * .08)]; }
      case 2: return [V(0, car()), V(3, car(), r() * .1), ...(r() < .5 ? [O(pk(r, [1, 2]), ob(i => OBS[i].w <= 16), .55)] : [])];
      case 3: return [V(1, car()), V(2, car(), r() * .1)];
      case 4: { let f = cur != null ? cur : ri(r, 0, 3); const out = []; for (let k = 0; k < 3; k++) { if (k) { const d = f === 0 ? 1 : f === 3 ? -1 : (r() < .5 ? -1 : 1); f += d; } const bl = [0, 1, 2, 3].filter(i => i !== f).map(i => [i, Math.abs(i - f) + r() * .5]).sort((x, y) => x[1] - y[1]).slice(0, 2).map(x => x[0]);   /* 비교 함수 안에서 난수를 쓰지 않음(정렬 구현마다 호출 횟수가 달라 node와 브라우저 코스가 달라짐) */ bl.forEach((l, j) => out.push(r() < .7 ? V(l, car(), k * .72 + j * .05, .95) : O(l, ob(), k * .72 + j * .05))); } return out; }
      case 5: { const big = M.veh.filter(i => isBig(i)); const b = big.length ? pk(r, big) : anyCar(), l = ri(r, 0, 3); return [V(l, b), ...(r() < .6 ? [V(l < 2 ? l + 2 : l - 2, car(), .3)] : [])]; }
      case 6: { const l = r() < .5 ? 0 : 3, n = ri(r, 3, 4), out = [O(l, M.obs.includes(OI.sign) ? OI.sign : ob(i => OBS[i].hit === 'bar' || OBS[i].hit === 'cone'), 0)]; for (let k = 1; k <= n; k++) out.push(O(l, M.obs.includes(OI.cones) && k === n ? OI.cones : OI.cone_l, k * .11)); return out; }
      case 7: { const a = ri(r, 0, 3), b = other([a]); const tx = M.veh.filter(isTaxi); return [V(a, tx.length ? pk(r, tx) : car(), 0, .66 + r() * .06), V(b, car(i => !isTaxi(i)), .3, .9 + r() * .05)]; }
      case 8: { const s = ri(r, 0, 2), bars = M.obs.filter(i => OBS[i].hit === 'bar'); const b = bars.length ? pk(r, bars) : OI.barricade; return [O(s, b), O(s + 1, b, .02)]; }
      case 9: { const a = ri(r, 0, 3), b = other([a]), c = other([b]); return [V(a, car(), 0), V(b, car(), .55), V(c, car(), 1.1)]; }
      case 10: { const a = ri(r, 0, 3), b = other([a]); const out = [V(a, anyCar()), O(b, ob(), .32)]; const pud = M.obs.includes(OI.puddle); out.push(pud ? O(other([a, b]), OI.puddle, .15) : V(other([a, b]), car(), .62)); return out; }
      case 11: { const f = cur != null ? cur : ri(r, 0, 3), g = f === 0 ? 1 : f === 3 ? 2 : f + (r() < .5 ? -1 : 1), bl = [0, 1, 2, 3].filter(i => i !== f && i !== g); const bars = M.obs.filter(i => OBS[i].hit === 'bar'); return [O(bl[0], bars.length ? pk(r, bars) : ob()), V(bl[1], car(), .06, .94)]; }
    }
    return [];
  }

  /* 물체 하나의 세계 거리 D0 — 도착 시각 ta에 물체 아래쪽이 주인공 앞머리에 닿음. y_top(t) = HY - D0 + r·S(t) */
  const hitOf = o => o.v != null ? { w: VEH[o.v].w - 2, h: VEH[o.v].h - 2, ox: 1, oy: 1, W: VEH[o.v].w, H: VEH[o.v].h } : { w: OBS[o.o].w - 2, h: OBS[o.o].h - 2, ox: 1, oy: 1, W: OBS[o.o].w, H: OBS[o.o].h };
  const solid = o => o.v != null || OBS[o.o].cls === 'SOLID';
  const yTop = (o, t, relax) => HY - o.D0 + o.r * S(t, relax);
  /* 주인공 줄(y)과 겹치는 시간 구간 — 앞뒤 1px 여유 */
  function blockSpan(o, relax) {
    const hb = hitOf(o), a = HY + HERO.hy - 1, b = HY + HERO.h - HERO.hy + 1;
    /* 겹침: yTop + oy < b  &&  yTop + oy + h > a  →  S 범위 */
    const s0 = (a - hb.oy - hb.h - HY + o.D0) / o.r, s1 = (b - hb.oy - HY + o.D0) / o.r;
    return [tOfS(Math.max(0, s0), relax), tOfS(Math.max(0, s1), relax)];
  }

  /* 코스 만들기: 패턴을 도착 시각 순서로 놓고, 놓을 때마다 시간×차선 그래프로 검사(실패하면 다시 뽑기 · 몇 번 실패하면 검증된 기본 패턴) */
  function course(opt) {
    /* 사람처럼 0.3초 늦게 보는 봇이 끝까지 갈 수 있는 코스만 씀 — 5번 안에 못 만들면 검증된 기본 코스 */
    const r = opt.r || Math.random;
    /* 어느 쪽으로 피하든(왼쪽 먼저 · 오른쪽 먼저 · 더 오래 비는 쪽) 0.3초 늦게 보는 봇이 끝까지 가야 함 — 한쪽을 고르면 0.2초 틈만 남는 함정 코스를 거름 */
    for (let k = 0; k < 8; k++) { const C = course1(Object.assign({}, opt, { r })); C.regen = k; if (C.ok && ['', 'L', 'R'].every(pf => bot(C, { r: rng(31 + k), delay: .3, every: .1, pref: pf }).win)) return C; }
    const C = course1(Object.assign({}, opt, { r, basic: true })); C.regen = 8; C.basic = true; return C;
  }
  function course1(opt) {
    const r = opt.r || Math.random, relax = !!opt.relax, M = MAPS[opt.map], T = goalT(relax), objs = [], log = [];
    /* 첫 패턴 도착 시각 — 화면 밖(위)에서 나오려면 r·S(ta) ≥ HY + 높이(완화 모드는 느려서 조금 늦게) */
    let tc = Math.max(1.75, tOfS((HY + 74) / .74, relax)), last = -1, fallbacks = 0, tries = 0, pi = 0;
    const order = []; { const b = [...Array(11).keys()]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } order.push(...b); }
    const early = [0, 1, 2, 3, 7];
    while (tc < T - 1.75) {
      let ok = false, p = -1, add = null;
      for (let k = 0; k < 8 && !ok; k++) {
        tries++;
        p = opt.basic ? 0 : tc < 3.2 ? pk(r, early.filter(x => x !== last)) : order[pi % order.length]; if (p === last && !opt.basic) p = order[(pi + 1) % order.length];
        const cur = pathLaneAt(objs, relax, T, tc);
        add = patObjs(p, r, M, cur).map(o => Object.assign(o, { ta: tc + o.dt, pat: p }));
        add.forEach(o => { const hb = hitOf(o); o.D0 = o.r * S(o.ta, relax) + hb.H; });
        ok = add.every(o => o.D0 >= HY + hitOf(o).H + 2) && gapOk(objs, add, relax, T) && verify(objs.concat(add), relax, T).ok;
      }
      if (!ok) { fallbacks++; p = 0; const cur = pathLaneAt(objs, relax, T, tc); add = [];
        for (const l of [0, 1, 2, 3].filter(l => l !== cur)) { const v = M.veh.find(i => !VEH[i].heavy); const o = { l, v, dt: 0, r: .9, ta: tc, pat: 0, fb: true }; o.D0 = o.r * S(tc, relax) + VEH[v].h; if (o.D0 >= HY + VEH[v].h + 2 && gapOk(objs, [o], relax, T) && verify(objs.concat([o]), relax, T).ok) { add = [o]; break; } } }
      objs.push(...add); log.push({ p, tc: +tc.toFixed(2), n: add.length }); if (tc >= 3.2) pi++;
      last = p;
      const dur = add.reduce((m, o) => Math.max(m, o.dt), 0);
      tc += dur + (opt.basic ? 1.1 : Math.max(.62, .84 - .02 * tc) + (relax ? .29 : .18) + r() * .14);
    }
    /* 최종 구간 — 도착 1.2초 전쯤, 세 차선 막고 한 칸만 열어 둠 */
    if (!opt.basic) { let ok = false; for (let k = 0; k < 8 && !ok; k++) { const cur = pathLaneAt(objs, relax, T, T - 1.35); const add = patObjs(11, r, M, cur).map(o => Object.assign(o, { ta: Math.max(tc, T - 1.35) + o.dt, pat: 11 })); add.forEach(o => { o.D0 = o.r * S(o.ta, relax) + hitOf(o).H; }); if (gapOk(objs, add, relax, T) && verify(objs.concat(add), relax, T).ok) { objs.push(...add); log.push({ p: 11, tc: +(T - 1.35).toFixed(2), n: add.length }); ok = true; } } if (!ok) fallbacks++; }
    objs.forEach((o, i) => { o.id = i; const sp2 = blockSpan(o, relax); o.t0 = sp2[0]; o.t1 = sp2[1]; });
    const V2 = verify(objs, relax, T);
    return { objs, log, T, relax, map: opt.map, fallbacks, tries, path: V2.path, ok: V2.ok };
  }
  /* 지금까지의 물체로 찾은 길에서 t 시각에 있는 차선(지그재그 · 최종 구간이 그 길에서 이어지게) */
  function pathLaneAt(objs, relax, T, t) { if (!objs.length) return 1; const v = verify(objs, relax, T); if (!v.ok) return 1; const k = Math.min(v.path.length - 1, Math.max(0, Math.round(t / STEP))); return v.path[k]; }

  /* 같은 차선 물체끼리 화면에서 겹치지 않음(속도가 달라 따라잡는 경우 포함) — 4px 이상 떨어져 있어야 함 */
  const GAP = 4;
  function gapOk(objs, add, relax, T) {
    const S1 = S(T, relax) + 400;
    for (const a of add) for (const b of objs.concat(add)) { if (a === b || a.l !== b.l) continue;
      /* 둘 중 하나라도 화면(-100 ~ VIEW)에 있는 S 구간에서 y 범위 사이 거리 — 직선이라 양 끝만 보면 됨 */
      const ya = s2 => HY - a.D0 + a.r * s2, yb = s2 => HY - b.D0 + b.r * s2, ha = hitOf(a).H, hb = hitOf(b).H;
      const vis = (o, h) => { const s0 = (o.D0 - HY - h - 100) / o.r, s1 = (o.D0 - HY + VIEW) / o.r; return [Math.max(0, s0), Math.min(S1, s1)]; };
      const [p0, p1] = vis(a, ha), [q0, q1] = vis(b, hb), lo = Math.min(p0, q0), hi = Math.max(p1, q1);
      if (lo > hi) continue; const d0 = ya(lo) - yb(lo), d1 = ya(hi) - yb(hi); if (d0 * d1 <= 0) return false;   /* 앞뒤가 바뀜 = 지나치며 겹침 */
      for (const s2 of [lo, hi]) { const A0 = ya(s2), B0 = yb(s2); const gap = A0 < B0 ? B0 - (A0 + ha) : A0 - (B0 + hb); if (gap < GAP) return false; } }
    return true;
  }
  /* 시간×차선 그래프: 1/60초 칸. 머물기 = 그 칸 동안 그 차선이 비어 있음, 차선 변경 = DUR 동안 두 차선 모두 비어 있음(보수적으로) */
  const STEP = 1 / 60;
  function verify(objs, relax, T, start) {
    const N = Math.ceil((T + .05) / STEP), CH = Math.round(DUR / STEP), spans = [[], [], [], []];
    for (const o of objs) { if (!solid(o)) continue; const s = blockSpan(o, relax); spans[o.l].push(s); }
    const busy = (l, a, b) => { for (const s of spans[l]) if (s[0] < b && s[1] > a) return true; return false; };
    const prev = [...Array(N + 1)].map(() => [-1, -1, -1, -1]);
    const reach = [...Array(N + 1)].map(() => [false, false, false, false]);
    const l0 = start != null ? start : 1; reach[0][l0] = true; prev[0][l0] = l0;
    for (let k = 0; k < N; k++) for (let l = 0; l < 4; l++) {
      if (!reach[k][l]) continue; const a = k * STEP;
      if (!busy(l, a, a + STEP)) { reach[k + 1][l] = true; prev[k + 1][l] = l; }
      for (const d of [-1, 1]) { const m = l + d; if (m < 0 || m > 3 || k + CH > N) continue; if (busy(l, a, a + DUR) || busy(m, a, a + DUR)) continue; if (!reach[k + CH][m]) { reach[k + CH][m] = true; prev[k + CH][m] = l + 10; } }
    }
    let end = -1; for (let l = 0; l < 4; l++) if (reach[N][l]) { end = l; break; }
    if (end < 0) return { ok: false };
    /* 길 되짚기 */
    const path = new Array(N + 1); let k = N, l = end;
    while (k > 0) { const p = prev[k][l]; path[k] = l; if (p >= 10) { const from = p - 10; for (let j = 1; j < CH; j++) path[k - j] = l; k -= CH; l = from; } else { k--; l = p; } }
    path[0] = l;
    return { ok: true, path };
  }
  /* 네 차선이 동시에 막힌 순간이 있는지 */
  function allBlocked(objs, relax, T) { const ev = []; for (const o of objs) if (solid(o)) { const s = blockSpan(o, relax); ev.push([s[0], s[1], o.l]); } for (let t = 0; t < T; t += .01) { const set = new Set(); for (const e of ev) if (e[0] <= t && e[1] >= t) set.add(e[2]); if (set.size >= 4) return true; } return false; }

  /* 주행 시뮬레이션(게임과 같은 판정 — 1/240초 하위 단계로 겹침 검사, 빠른 물체도 뚫고 지나가지 않음) */
  const SUB = 1 / 240;
  const ease = k => k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k);
  function car(relax) {
    const s = { lane: 1, x: LX(1), x0: LX(1), x1: LX(1), ct: 1, t: 0, moving: 0 };
    s.press = d => { const nl = Math.max(0, Math.min(3, s.lane + d)); if (nl === s.lane) return false; s.lane = nl; s.x0 = s.x; s.x1 = LX(nl); s.ct = 0; s.moving = d; return true; };
    s.step = dt => { s.t += dt; if (s.ct < 1) { s.ct = Math.min(1, s.ct + dt / DUR); s.x = s.x0 + (s.x1 - s.x0) * ease(s.ct); if (s.ct >= 1) s.moving = 0; } };
    return s;
  }
  function hits(c, objs, relax) {
    const ax0 = c.x - HERO.w / 2 + HERO.hx, ax1 = c.x + HERO.w / 2 - HERO.hx, ay0 = HY + HERO.hy, ay1 = HY + HERO.h - HERO.hy;
    for (const o of objs) { if (!solid(o)) continue; const hb = hitOf(o), y = yTop(o, c.t, relax) + hb.oy, x = LX(o.l) - hb.W / 2 + hb.ox; if (y > ay1 || y + hb.h < ay0) continue; if (x < ax1 && x + hb.w > ax0) return o; }
    return null;
  }
  /* 사람처럼 모는 봇: 화면에 들어온 물체만, delay초 늦게 보고 판단 · 판단은 0.1초마다 · 같은 그래프로 가까운 길을 찾음 */
  function bot(C, o) {
    o = o || {}; const delay = o.delay != null ? o.delay : .3, every = o.every || .1, relax = C.relax, T = C.T, rr = o.r || Math.random;
    const c = car(relax); let nextThink = 0, plan = null; const presses = [];
    for (let t = 0; t < T; t += SUB) {
      if (t >= nextThink) { nextThink = t + every * (.8 + rr() * .4);
        const seen = C.objs.filter(ob => { const hb = hitOf(ob); return yTop(ob, Math.max(0, t - delay), relax) + hb.H > 0; });
        /* 지금 차선(이동 중이면 도착 차선)에서 남은 시간 동안 길 찾기 — 물체 시간을 t만큼 당김 */
        const sh = seen.map(ob => Object.assign({}, ob));
        const v = verifyFrom(sh, relax, t, Math.min(T, t + 1.6), c.lane, c.ct < 1 ? (1 - c.ct) * DUR : 0, o.pref === 'X' ? (rr() < .5 ? 'L' : 'R') : o.pref);
        if (v.ok) { const nxt = v.next; if (nxt !== c.lane) { const d = nxt > c.lane ? 1 : -1; c.press(d); presses.push([t, d]); } }
      }
      c.step(SUB);
      const h = hits(c, C.objs, relax); if (h) return { win: false, at: t, by: h, presses };
    }
    return { win: true, presses };
  }
  /* t0부터 t1까지, lane에서 시작(이동 중이면 wait초 뒤부터 움직임) — 첫 걸음에 갈 차선 */
  function verifyFrom(objs, relax, t0, t1, lane, wait, pref) {
    const N = Math.max(1, Math.ceil((t1 - t0) / STEP)), CH = Math.round(DUR / STEP), W0 = Math.min(N, Math.ceil((wait || 0) / STEP)), spans = [[], [], [], []];
    for (const o of objs) { if (!solid(o)) continue; const s = blockSpan(o, relax); if (s[1] < t0) continue; spans[o.l].push([s[0] - t0, s[1] - t0]); }
    const busy = (l, a, b) => { for (const s of spans[l]) if (s[0] < b && s[1] > a) return true; return false; };
    /* k0 칸에 l 차선에 있으면 끝(N)까지 살아남는지 */
    const live = (k0, l0) => { if (k0 >= N) return true; let cur = [false, false, false, false]; const R = [...Array(N + 1)].map(() => [false, false, false, false]); R[k0][l0] = true;
      for (let k = k0; k < N; k++) for (let l = 0; l < 4; l++) { if (!R[k][l]) continue; const a = k * STEP; if (!busy(l, a, a + STEP)) R[k + 1][l] = true;
        for (const d of [-1, 1]) { const m = l + d; if (m < 0 || m > 3) continue; if (busy(l, a, a + DUR) || busy(m, a, a + DUR)) continue; R[Math.min(N, k + CH)][m] = true; } }
      return R[N].some(x => x); };
    /* 이동 중이던 차선 변경이 끝날 때까지는 그대로 */
    for (let k = 0; k < W0; k++) if (busy(lane, k * STEP, (k + 1) * STEP)) return { ok: false };
    let free = true; for (let k = W0; k < N; k++) if (busy(lane, k * STEP, (k + 1) * STEP)) { free = false; break; }
    if (free) return { ok: true, next: lane };
    /* 지금 차선이 막힐 예정이면 옮겨 탈 차선 — 도착한 뒤 0.4초 이상 비어 있는 곳이면 바로 옮김(마지막 순간까지 버티지 않음).
       그런 곳이 없으면 가장 오래 비는 곳으로. pref: 'L' · 'R'이면 그쪽 먼저(사람마다 피하는 쪽이 다름) */
    const a = W0 * STEP, K1 = Math.min(N, W0 + CH);
    const fr = m => { let n = 0; for (let k = K1; k < N; k++) if (!busy(m, k * STEP, (k + 1) * STEP)) n++; else break; return n * STEP + (K1 >= N ? 9 : 0); };
    const mv = [lane - 1, lane + 1].filter(m => m >= 0 && m <= 3 && !busy(lane, a, a + DUR) && !busy(m, a, a + DUR) && live(K1, m));
    const good = mv.filter(m => fr(m) >= .4 || K1 + Math.round(.4 / STEP) >= N);
    const order = l => pref === 'L' ? l : pref === 'R' ? l.slice().reverse() : l.slice().sort((x, y) => fr(y) - fr(x));
    if (good.length) return { ok: true, next: order(good)[0] };
    if (mv.length) return { ok: true, next: mv.slice().sort((x, y) => fr(y) - fr(x))[0] };
    return { ok: live(W0, lane), next: lane };
  }

  /* 아무것도 안 하는 경우 처음 부딪히는 시각 */
  function idle(C) { const c = car(C.relax); for (let t = 0; t < C.T; t += SUB) { c.step(SUB); const h = hits(c, C.objs, C.relax); if (h) return { at: t, by: h }; } return null; }

  const HIT_TEXT = { veh: '앞차를 그대로 들이받았습니다.', heavy: '대형 차량에 부딪혔습니다.', cone: '공사 콘을 들이받았습니다.', bar: '바리케이드에 부딪혔습니다.', hole: '타이어가 구덩이에 빠졌습니다.', box: '길 위의 물건에 부딪혔습니다.', snow: '눈더미에 처박혔습니다.' };
  const failText = o => o.v != null ? (VEH[o.v].heavy ? HIT_TEXT.heavy : HIT_TEXT.veh) + `\n(${VEH[o.v].name})` : (HIT_TEXT[OBS[o.o].hit] || HIT_TEXT.box) + `\n(${OBS[o.o].name})`;

  return { W, H, VIEW, RX0, RX1, LW, LANES, LX, HY, HERO, DUR, SPK, sp, S, tOfS, goalT, VEH, OBS, VI, OI, MAPS, WEATHER, PAT, rng, bagNext, patObjs, hitOf, solid, yTop, blockSpan, course, course1, verify, gapOk, GAP, verifyFrom, allBlocked, car, hits, bot, idle, SUB, STEP, ease, failText };
})();
if (typeof module !== 'undefined') module.exports = KK_DATA;
