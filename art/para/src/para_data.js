/* 낙하산 퇴근 작전 v7.3 — 데이터 · 물리 · 충돌 · 맵 생성(안전 경로 먼저) · 검증 봇. 화면과 분리(node 검사와 같은 코드) */
const PA_DATA = (() => {
  /* 화면(캔버스 600×386, 화면에서 852×548) · 세계 좌표: y = 아래로 깊이(px), 플레이어 기준점 = 몸 가운데 */
  const W = 600, H = 386, WL = 60, WR = 540, PY = 140, FH = 175, TOP = 40, NF = 10, G = TOP + NF * FH, FEET = 36, DEND = G - FEET;
  const VFALL = 139, VX = 150, ACC = .14, DEC = .16, REV = .12, SLOW = .85, SLOWD = 120, RELAX = .9;
  /* 판정 상자(보이는 그림보다 안쪽): 몸 · 낙하산 덮개. 줄은 그림만 */
  const HB = { body: [-9, -30, 18, 64], can: [-27, -90, 54, 22] }, PW = 54, PT = -90, PB = 34;
  const XMIN = WL + 35, XMAX = WR - 35;
  const DIFF = {
    easy: { name: '쉬움', k: [2.2, 2.6], dens: .7, ev: 1, maxD: 1 },
    normal: { name: '보통', k: [1.8, 2.2], dens: .85, ev: 2, maxD: 2 },
    hard: { name: '어려움', k: [1.5, 1.8], dens: 1, ev: 2, maxD: 3 } };
  const diffOf = (tier, relax, r) => relax ? 'easy' : !tier ? (r < .4 ? 'easy' : 'normal') : tier === 1 ? (r < .7 ? 'normal' : 'hard') : (r < .5 ? 'normal' : 'hard');
  const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  /* 장애물 25종: 크기 · 실패 분류(kind) · 움직임(mv) · 범위 · 주기 · 난이도(d) · 나오는 층(f: 위층 번호 ~ 아래층 번호) */
  const OB = [
    { id: 'ac', name: '에어컨 실외기', w: 40, h: 28, kind: 'ac', d: 1, f: [10, 1] },
    { id: 'hvac', name: '대형 실외기', w: 66, h: 40, kind: 'ac', d: 1, f: [9, 1] },
    { id: 'psign', name: '돌출 간판', w: 26, h: 62, kind: 'sign', d: 1, f: [9, 1] },
    { id: 'led', name: 'LED 간판', w: 70, h: 26, kind: 'sign', d: 2, f: [8, 1], blink: 1 },
    { id: 'awning', name: '철제 차양', w: 84, h: 16, kind: 'awning', d: 1, f: [10, 1] },
    { id: 'fold', name: '접이식 차양', w: 84, h: 16, w0: 22, kind: 'awning', d: 2, f: [5, 1], mv: 'open', per: 4.2 },
    { id: 'rail', name: '창문 난간', w: 64, h: 12, kind: 'structure', d: 1, f: [10, 1] },
    { id: 'window', name: '열린 창문', w: 44, h: 36, w0: 10, kind: 'structure', d: 2, f: [5, 1], mv: 'open', per: 4.6 },
    { id: 'vent', name: '환풍구', w: 30, h: 30, kind: 'structure', d: 1, f: [9, 1], puff: 1 },
    { id: 'ebox', name: '전기 분전함', w: 28, h: 36, kind: 'structure', d: 1, f: [9, 1] },
    { id: 'drain', name: '배수관', w: 12, h: 110, kind: 'structure', d: 2, f: [8, 1] },
    { id: 'duct', name: '대형 덕트', w: 120, h: 22, kind: 'structure', d: 2, f: [7, 1] },
    { id: 'gondola', name: '청소 곤돌라', w: 72, h: 26, kind: 'moving', d: 2, f: [5, 2], mv: 'lr', rng: 90, per: 5.2 },
    { id: 'lift', name: '작업용 리프트', w: 60, h: 20, kind: 'moving', d: 2, f: [5, 2], mv: 'ud', rng: 46, per: 4.4 },
    { id: 'scaffold', name: '공사용 비계', w: 92, h: 56, kind: 'structure', d: 2, f: [6, 1] },
    { id: 'banner', name: '흔들리는 현수막', w: 34, h: 66, kind: 'moving', d: 1, f: [7, 1], mv: 'swing', amp: 12, per: 2.6 },
    { id: 'planter', name: '벽걸이 화분', w: 46, h: 20, kind: 'structure', d: 1, f: [10, 1] },
    { id: 'dish', name: '위성 안테나', w: 32, h: 30, kind: 'structure', d: 1, f: [8, 1] },
    { id: 'cctv', name: 'CCTV', w: 24, h: 16, kind: 'structure', d: 1, f: [10, 1] },
    { id: 'bboard', name: '조명 광고판', w: 96, h: 46, kind: 'sign', d: 2, f: [7, 1] },
    { id: 'bucket', name: '매달린 양동이', w: 18, h: 20, rope: 30, kind: 'moving', d: 2, f: [6, 1], mv: 'pend', amp: 20, per: 2.4 },
    { id: 'eqbox', name: '장비 상자', w: 32, h: 26, kind: 'structure', d: 1, f: [9, 1] },
    { id: 'drone', name: '사내 택배 드론', w: 30, h: 14, kind: 'moving', d: 3, f: [4, 1], mv: 'lr', rng: 110, per: 4.8 },
    { id: 'pigeons', name: '비둘기 떼', w: 44, h: 16, kind: 'moving', d: 2, f: [6, 1], mv: 'lr', rng: 100, per: 5.6 },
    { id: 'adx', name: '늘어나는 광고 현수막', w: 84, h: 48, w0: 22, kind: 'moving', d: 3, f: [5, 1], mv: 'expand', per: 4.0 }];
  const OBI = Object.fromEntries(OB.map(o => [o.id, o]));
  const FAIL = {
    ac: '에어컨 실외기에 부딪혔습니다!', sign: '간판에 낙하산이 걸려 버렸습니다!', awning: '차양에 낙하산이 걸렸습니다!',
    moving: '움직이는 장애물과 부딪혔습니다!', structure: '건물 구조물에 부딪혔습니다!', time: '제한 시간 안에 착지하지 못했습니다!' };

  /* 열고 닫는 물체: 닫힘 → 경고(1초 깜빡) → 펼침 0.4초 → 열림 → 접힘 0.4초. 반환 0~1, warn */
  const openPhase = (tt, per) => {
    const p = ((tt % per) + per) % per, hold = per - 2.6;   // 닫힘 hold · 경고 1.0 · 펼침 .4 · 열림 .8 · 접힘 .4
    if (p < hold) return [0, 0]; if (p < hold + 1) return [0, 1];
    if (p < hold + 1.4) return [(p - hold - 1) / .4, 0]; if (p < hold + 2.2) return [1, 0]; return [1 - (p - hold - 2.2) / .4, 0]; };
  /* 지금 보이는 사각형 [x, y, w, h] · 경고 여부 */
  const rectAt = (o, t, evT) => {
    /* 이벤트에 묶인 물체는 이벤트가 켜진 순간 '경고 1초'부터 시작(갑자기 열리지 않음) */
    const T = OBI[o.id], tt = o.ev != null ? (evT && evT[o.ev] != null ? t - evT[o.ev] : -1) + (T.mv === 'open' ? T.per - 2.6 : 0) : t + (o.ph || 0) * (T.per || 1);
    if (o.ev != null && !(evT && evT[o.ev] != null)) {   // 이벤트 전에는 처음 자리에 멈춤
      if (T.mv === 'open') return [o.right ? o.x + T.w - T.w0 : o.x, o.y, T.w0, T.h, 0];
      return [o.x, o.y, T.w, T.h, 0]; }
    switch (T.mv) {
      case 'lr': return [o.x + T.rng / 2 * (1 - Math.cos(2 * Math.PI * tt / T.per)), o.y, T.w, T.h, 0];
      case 'ud': return [o.x, o.y + T.rng / 2 * (1 - Math.cos(2 * Math.PI * tt / T.per)), T.w, T.h, 0];
      case 'swing': return [o.x + T.amp * Math.sin(2 * Math.PI * tt / T.per), o.y, T.w, T.h, 0];
      case 'pend': return [o.x + T.amp * Math.sin(2 * Math.PI * tt / T.per), o.y + T.rope, T.w, T.h, 0];
      case 'open': case 'expand': { const [s, warn] = openPhase(tt, T.per), w = T.w0 + (T.w - T.w0) * s; return [o.right ? o.x + T.w - w : o.x, o.y, w, T.h, warn]; }
      default: return [o.x, o.y, T.w, T.h, 0]; } };
  /* 움직임 전체가 지나가는 범위(안전 통로에서 빼는 상자) */
  const sweptOf = (id, x, y) => {
    const T = OBI[id];
    switch (T.mv) {
      case 'lr': return [x, y, T.w + T.rng, T.h];
      case 'ud': return [x, y, T.w, T.h + T.rng];
      case 'swing': case 'pend': return [x - T.amp, y, T.w + 2 * T.amp, T.h + (T.rope || 0)];
      default: return [x, y, T.w, T.h]; } };
  /* 판정 상자 = 보이는 그림의 약 84%(가운데 기준), 얇은 물체는 최소 4px */
  const hitOf = r => { const ix = Math.min(r[2] * .08, Math.max(0, (r[2] - 4) / 2)), iy = Math.min(r[3] * .08, Math.max(0, (r[3] - 4) / 2)); return [r[0] + ix, r[1] + iy, r[2] - 2 * ix, r[3] - 2 * iy]; };
  const over = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
  const playerBoxes = (x, d) => [[x + HB.body[0], d + HB.body[1], HB.body[2], HB.body[3]], [x + HB.can[0], d + HB.can[1], HB.can[2], HB.can[3]]];

  /* 안전 경로 패턴 30종: 층 하나 동안 통로 가운데(c: 0~1, 쓸 수 있는 폭 안)와 폭 배율(m)을 키포인트로 */
  const PAT = [
    ['P01', '가운데로 곧게', c => [[0, c], [.6, .5], [1, .5]]],
    ['P02', '그 자리 유지', c => [[0, c], [1, c]]],
    ['P03', '완만히 왼쪽', c => [[0, c], [1, c - .25]]],
    ['P04', '완만히 오른쪽', c => [[0, c], [1, c + .25]]],
    ['P05', 'S자', c => [[0, c], [.35, c - .2], [.7, c + .15], [1, c + .15]]],
    ['P06', '역S자', c => [[0, c], [.35, c + .2], [.7, c - .15], [1, c - .15]]],
    ['P07', '지그재그', c => [[0, c], [.25, c - .15], [.5, c + .12], [.75, c - .12], [1, c + .05]]],
    ['P08', '왼쪽 끝으로', c => [[0, c], [.7, .14], [1, .14]]],
    ['P09', '오른쪽 끝으로', c => [[0, c], [.7, .86], [1, .86]]],
    ['P10', '좁아졌다 넓어짐', c => [[0, c, 1.1], [.5, c, .92], [1, c, 1.1]]],
    ['P11', '좁은 문', c => [[0, c, 1], [.45, c + .05, .9], [.6, c + .05, .9], [1, c, 1]]],
    ['P12', '넓은 마당', c => [[0, c, 1.25], [1, c, 1.25]]],
    ['P13', '왼쪽 계단', c => [[0, c], [.2, c - .12], [.5, c - .12], [.7, c - .24], [1, c - .24]]],
    ['P14', '오른쪽 계단', c => [[0, c], [.2, c + .12], [.5, c + .12], [.7, c + .24], [1, c + .24]]],
    ['P15', '큰 흔들림 왼→오', c => [[0, c], [.3, .22], [1, .78]]],
    ['P16', '큰 흔들림 오→왼', c => [[0, c], [.3, .78], [1, .22]]],
    ['P17', '짧게 왼쪽 꺾기', c => [[0, c], [.4, c], [.65, c - .16], [1, c - .16]]],
    ['P18', '짧게 오른쪽 꺾기', c => [[0, c], [.4, c], [.65, c + .16], [1, c + .16]]],
    ['P19', '왼쪽 가장자리 따라', c => [[0, c], [.4, .18], [1, .2]]],
    ['P20', '오른쪽 가장자리 따라', c => [[0, c], [.4, .82], [1, .8]]],
    ['P21', '바깥에서 가운데로', c => [[0, c], [1, .5]]],
    ['P22', '살짝 비켜 가기', c => [[0, c], [.5, c + (c < .5 ? .08 : -.08)], [1, c]]],
    ['P23', '촘촘한 지그재그', c => [[0, c], [.2, c - .1], [.4, c + .1], [.6, c - .1], [.8, c + .1], [1, c]]],
    ['P24', 'V자', c => [[0, c], [.5, c - .2], [1, c]]],
    ['P25', '^자', c => [[0, c], [.5, c + .2], [1, c]]],
    ['P26', '천천히 왼쪽', c => [[0, c], [1, c - .1]]],
    ['P27', '천천히 오른쪽', c => [[0, c], [1, c + .1]]],
    ['P28', '착지 준비', c => [[0, c, 1.15], [.7, .5, 1.3], [1, .5, 1.3]]],
    ['P29', '출발 직선', c => [[0, c, 1.2], [1, c, 1.2]]],
    ['P30', '섞인 흔들림', c => [[0, c], [.3, c - .1], [.65, c + .15], [1, c + .05]]]].map(([id, name, f]) => ({ id, name, f }));
  const PATI = Object.fromEntries(PAT.map(p => [p.id, p]));
  /* 층마다 어울리는 패턴(10층 출발 · 3층 지그재그 · 1층 착지) */
  const FLOORPAT = { 10: ['P29', 'P02', 'P26', 'P27'], 3: ['P07', 'P23', 'P05', 'P06', 'P30'], 1: ['P28', 'P21', 'P12'] };
  /* 층별 장애물 수(보통 기준) · 움직이는 장애물 허용 */
  const FLOORN = { 10: [1, 1], 9: [1, 2], 8: [2, 2], 7: [2, 2], 6: [2, 3], 5: [2, 2], 4: [2, 2], 3: [3, 3], 2: [2, 3], 1: [0, 1] };

  /* 이벤트 10종: 바람(px/s, 최대 이동 속도의 15% 이하) · 낙하 배율 · 조작 배율 · 그림만 */
  const EV = {
    windL: { name: '왼쪽 돌풍', force: -1, str: [12, 20], dur: 1.6 },
    windR: { name: '오른쪽 돌풍', force: 1, str: [12, 20], dur: 1.6 },
    acwind: { name: '실외기 바람', force: 0, str: [6, 10], dur: 1.2 },
    wobble: { name: '낙하산 출렁', vis: 1, dur: 1.4 },
    up: { name: '상승 기류', fall: [.86, .9], dur: 1.8 },
    down: { name: '하강 기류', fall: [1.05, 1.1], dur: 1.6 },
    window: { name: '창문이 열림', obs: 'window', dur: 1.2 },
    gondola: { name: '곤돌라 작동', obs: 'gondola', dur: 1.2 },
    pigeons: { name: '비둘기 떼 통과', vis: 1, dur: 1.6 },
    tail: { name: '순풍', acc: .7, dur: 2 } };
  const EVK = Object.keys(EV);

  /* ---------- 맵 생성 ---------- */
  const SLOPE = .45, STEP = 4, NS = Math.ceil((G + 200) / STEP) + 1;
  const pathAt = (P, d) => { const i = clamp(d / STEP, 0, NS - 1.001), i0 = Math.floor(i), f = i - i0; return P[i0] + (P[i0 + 1] - P[i0]) * f; };
  const buildPath = (r, dk) => {
    const D = DIFF[dk], used = new Set(), cx = new Float32Array(NS), wf = new Float32Array(NS), pats = [];
    let c = .5;
    const keys = [];   // [깊이, c, 폭 배율]
    for (let i = 0; i < NF; i++) {
      const fl = NF - i, y0 = TOP + i * FH, y1 = y0 + FH;
      let cand = (FLOORPAT[fl] || PAT.map(p => p.id).filter(id => !['P28', 'P29'].includes(id))).filter(id => !used.has(id));
      if (!cand.length) cand = PAT.map(p => p.id).filter(id => !used.has(id));
      const id = cand[Math.floor(r() * cand.length)]; used.add(id); pats.push(id);
      const kp = PATI[id].f(c);
      for (const [t, cc, m] of kp) { if (t === 0 && i > 0) continue; keys.push([y0 - 30 + t * FH, clamp(cc, .1, .9), m || 1]); }
      c = clamp(kp[kp.length - 1][1], .1, .9);
    }
    keys.unshift([-400, keys[0][1], keys[0][2]]); keys.push([G + 400, c, 1.25]);
    const base = PW * (D.k[0] + (D.k[1] - D.k[0]) * r());
    for (let s = 0, j = 0; s < NS; s++) {
      const d = s * STEP; while (j < keys.length - 2 && keys[j + 1][0] < d) j++;
      const [d0, c0, m0] = keys[j], [d1, c1, m1] = keys[j + 1], f = clamp((d - d0) / (d1 - d0 || 1), 0, 1), e = f * f * (3 - 2 * f);
      const w = clamp(base * (m0 + (m1 - m0) * e), PW * Math.max(1.45, D.k[0]), PW * 3.2), lo = WL + w / 2, hi = WR - w / 2;   // 좁아지는 패턴도 난이도 최소 폭 아래로는 안 감
      wf[s] = w; cx[s] = lo + (hi - lo) * (c0 + (c1 - c0) * e); }
    /* 옆으로 움직이는 빠르기 제한(낙하 1px당 최대 SLOPE px) → 부드럽게(이동 평균) → 다시 벽 안쪽 */
    const lim = new Float32Array(NS); lim[0] = cx[0];
    for (let s = 1; s < NS; s++) lim[s] = clamp(cx[s], lim[s - 1] - SLOPE * STEP, lim[s - 1] + SLOPE * STEP);
    const sm = new Float32Array(NS); for (let s = 0; s < NS; s++) { let a = 0, n = 0; for (let k = -5; k <= 5; k++) { const q = clamp(s + k, 0, NS - 1); a += lim[q]; n++; } sm[s] = clamp(a / n, WL + wf[s] / 2, WR - wf[s] / 2); }
    return { cx: sm, wf, pats, base };
  };
  /* 깊이 구간에서 통로가 차지하는 x 범위(가장 왼쪽 경계 · 가장 오른쪽 경계) */
  const freeSpan = (path, a, b) => { let L = 1e9, R = -1e9; for (let d = Math.floor(a / STEP) * STEP; d <= b; d += STEP) { const c = pathAt(path.cx, d), w = pathAt(path.wf, d); L = Math.min(L, c - w / 2); R = Math.max(R, c + w / 2); } return [L, R]; };
  /* 장애물 상자(swept)가 통로와 겹치는지: 그 상자에 닿을 수 있는 기준점 깊이 전체에서 */
  const blocksPath = (path, s) => { const a = s[1] - PB - 2, b = s[1] + s[3] - PT + 2; for (let d = Math.floor(a / STEP) * STEP; d <= b; d += STEP) { const c = pathAt(path.cx, d), w = pathAt(path.wf, d); if (s[0] < c + w / 2 && s[0] + s[2] > c - w / 2) return true; } return false; };

  const placeObs = (r, dk, path) => {
    const D = DIFF[dk], obs = []; let lastMove = -1e9, lastId = '';
    for (let i = 0; i < NF; i++) {
      const fl = NF - i, y0 = TOP + i * FH, y1 = y0 + FH, [n0, n1] = FLOORN[fl];
      let n = n0 + Math.floor(r() * (n1 - n0 + 1)); n = Math.max(fl === 1 ? 0 : 1, Math.round(n * D.dens + (r() - .5) * .6)); if (fl === 1) n = Math.min(n, 1);
      const yStart = fl === 2 ? y0 + 50 : y0 + 8;   // 가장 촘촘한 3층 다음엔 넓은 틈
      for (let k = 0, tries = 0; k < n && tries < 40; tries++) {
        const pool = OB.filter(T => T.d <= D.maxD && fl <= T.f[0] && fl >= T.f[1] && T.id !== lastId && (!T.mv || ((fl <= 5 || T.id === 'banner') && fl >= 2)));
        const T = pool[Math.floor(r() * pool.length)]; if (!T) break;
        const sh = sweptOf(T.id, 0, 0), y = Math.round(yStart + r() * Math.max(1, (y1 - 6 - sh[3]) - yStart));
        if (T.mv && y - lastMove < H + 20) continue;   // 움직이는 장애물은 한 화면에 하나
        if (fl === 1 && y + sh[3] > G - 70) continue;      // 착지장 위는 비움
        const [L, R] = freeSpan(path, y - PB - 2, y + sh[3] - PT + 2), sx = sh[0];
        const sides = []; if (L - 6 - sh[2] >= WL) sides.push('L'); if (R + 6 + sh[2] <= WR) sides.push('R'); if (!sides.length) continue;
        const side = sides[Math.floor(r() * sides.length)], gap = 6 + Math.floor(r() * r() * 50);
        let x = side === 'L' ? Math.floor(L - gap - sh[2]) : Math.ceil(R + gap); x = clamp(x, WL, WR - sh[2]); x -= sx;
        const o = { id: T.id, x, y, right: side === 'R', ph: Math.round(r() * 100) / 100 };
        const s2 = sweptOf(T.id, x, y);
        if (blocksPath(path, s2)) continue;
        if (obs.some(p => { const q = sweptOf(p.id, p.x, p.y); return over([s2[0] - 8, s2[1] - 10, s2[2] + 16, s2[3] + 20], q); })) continue;
        obs.push(o); k++; lastId = T.id; if (T.mv) lastMove = y;
      }
    }
    return obs;
  };
  const planEvents = (r, dk, path, obs) => {
    const D = DIFF[dk], evs = [], startD = 2 * VFALL, endD = DEND - FH - 40, med = (() => { const a = Array.from(path.wf).slice(0, Math.ceil(G / STEP)).sort((p, q) => p - q); return a[a.length >> 1]; })();
    let d = startD + r() * 1.2 * VFALL;
    const kinds = EVK.slice();
    for (let n = 0; n < D.ev && d < endD; ) {
      /* 앞에 창문 · 곤돌라가 있으면 그 이벤트를 먼저 고를 때가 많음(드문 이벤트도 나오게) */
      const pref = kinds.filter(k => EV[k].obs && obs.some(o => o.id === EV[k].obs && o.ev == null && o.y > d + 90 && o.y < d + 360));
      const type = pref.length && r() < .6 ? kinds.splice(kinds.indexOf(pref[0]), 1)[0] : kinds.splice(Math.floor(r() * kinds.length), 1)[0], E = EV[type], len = E.dur * VFALL;
      if (d + len > endD) break;
      let narrow = false; for (let q = d; q <= d + len + 60; q += STEP) if (pathAt(path.wf, q) < med * .97) { narrow = true; break; }
      if (narrow && !E.vis) { d += 40; continue; }
      const ev = { type, d0: Math.round(d), d1: Math.round(d + len), warn: .8 + Math.round(r() * 4) / 10, dur: E.dur };
      if (E.str) { const s = E.str[0] + r() * (E.str[1] - E.str[0]); ev.force = Math.round((E.force || (r() < .5 ? -1 : 1)) * s); }
      if (E.fall) ev.fall = +(E.fall[0] + r() * (E.fall[1] - E.fall[0])).toFixed(3);
      if (E.acc) ev.acc = E.acc;
      if (E.obs) { const o = obs.find(o => o.id === E.obs && o.ev == null && o.y > d + 90 && o.y < d + 360); if (!o) continue; o.ev = evs.length; ev.obj = obs.indexOf(o); }
      evs.push(ev); n++; d = ev.d0 + 5 * VFALL + r() * .8 * VFALL;   // 이벤트 사이 5초 이상
    }
    return evs;
  };

  /* ---------- 물리 한 걸음(게임 · 봇 같은 코드) ---------- */
  const newState = (M, relax) => ({ x: pathAt(M.path.cx, 0), vx: 0, d: 0, t: 0, evT: [], evOn: -1, warn: -1, done: 0, hit: null, relax: !!relax, wind: 0, fallMul: 1 });
  const step = (st, M, u, dt) => {
    if (st.done) return;
    /* 이벤트: 깊이로 켜고 끔(한 번에 하나) */
    st.evOn = -1; st.warn = -1; st.wind = 0; st.fallMul = 1; let acc = 1;
    M.events.forEach((e, i) => {
      if (st.d >= e.d0 && st.d < e.d1) { st.evOn = i; if (st.evT[i] == null) st.evT[i] = st.t; if (e.force) st.wind = e.force; if (e.fall) st.fallMul = e.fall; if (e.acc) acc = e.acc; }
      else if (st.d >= e.d0 - e.warn * VFALL && st.d < e.d0) st.warn = i; });
    const vmax = VX, tgt = clamp(u, -1, 1) * vmax;
    const T = u === 0 ? DEC : Math.sign(tgt) !== Math.sign(st.vx) && st.vx !== 0 ? REV : ACC, a = vmax / (T * acc);
    if (st.vx < tgt) st.vx = Math.min(tgt, st.vx + a * dt); else if (st.vx > tgt) st.vx = Math.max(tgt, st.vx - a * dt);
    let vf = VFALL * (st.relax ? RELAX : 1) * st.fallMul * (st.d > DEND - SLOWD ? SLOW : 1);
    /* 한 번에 3px 이하로 나눠 움직이며 충돌 확인(빠른 프레임에서도 뚫고 지나가지 않음) */
    const dd = vf * dt, n = Math.max(1, Math.ceil(Math.max(dd, Math.abs((st.vx + st.wind) * dt)) / 3));
    for (let k = 0; k < n; k++) {
      st.t += dt / n; st.d += dd / n; st.x = clamp(st.x + (st.vx + st.wind) * dt / n, XMIN, XMAX);
      if (st.d >= DEND) { st.d = DEND; st.done = 1; return; }
      const o = hitTest(st, M); if (o) { st.hit = o; st.done = 2; return; } }
  };
  const hitTest = (st, M) => {
    const pb = playerBoxes(st.x, st.d);
    for (const o of M.obs) {
      if (o.y > st.d + 60 || o.y + 140 < st.d - 100) continue;
      const hr = hitOf(rectAt(o, st.t, st.evT)); if (over(pb[0], hr) || over(pb[1], hr)) return o; }
    return null; };

  /* ---------- 봇: 완벽(반응 0) · 반응 지연(react초 전의 화면을 봄). 자기가 누른 키는 알고 있으므로
     지연은 '모르는 힘'(바람)과 화면에 늦게 보이는 것에만 걸림. 통로 정보는 그때 화면에 보이던 범위까지만 씀 ---------- */
  const bot = (M, react, relax) => {
    const st = newState(M, relax), dt = 1 / 120, hist = []; let W = 0;
    for (let i = 0; i < 60 * 120 && !st.done; i++) {
      hist.push([W, st.wind, st.d]);
      const lag = Math.round(react * 120), o = hist[Math.max(0, hist.length - 1 - lag)];
      const xe = clamp(st.x - (W - o[0]) + o[1] * react, XMIN, XMAX);          // 바람으로 밀린 만큼은 늦게 앎(그때 보이던 바람은 앞으로 이어진다고 봄)
      const seeTo = o[2] + (H - PY) - FEET, dp = Math.min(st.d + 34, seeTo);
      const target = pathAt(M.path.cx, dp), e = target - xe;
      const u = Math.abs(e) < 5 ? 0 : Math.sign(e) * (Math.abs(e) < 18 ? .5 : 1);
      const x0 = st.x; step(st, M, u, dt); W += st.wind * dt; void x0; }
    return { ok: st.done === 1, t: +st.t.toFixed(2), hit: st.hit && st.hit.id, d: Math.round(st.d) };
  };

  /* ---------- 생성 + 검증(실패하면 다른 하위 시드로 30번까지, 그래도 안 되면 검증된 기본 맵) ---------- */
  const validate = (M, relax) => {
    const bad = [];
    for (const o of M.obs) if (blocksPath(M.path, sweptOf(o.id, o.x, o.y))) bad.push('block ' + o.id);
    for (let d = 0; d < DEND; d += STEP) { const c = pathAt(M.path.cx, d), w = pathAt(M.path.wf, d); if (c - w / 2 < WL - .5 || c + w / 2 > WR + .5) { bad.push('outside ' + d); break; } }
    let slope = 0; for (let d = 0; d < DEND; d += STEP) slope = Math.max(slope, Math.abs(pathAt(M.path.cx, d + STEP) - pathAt(M.path.cx, d)) / STEP);
    if (slope > .62) bad.push('slope ' + slope.toFixed(2));
    for (let i = 1; i < M.events.length; i++) if (M.events[i].d0 - M.events[i - 1].d0 < 5 * VFALL - 1) bad.push('event gap');
    const bots = [bot(M, 0, relax), bot(M, .5, relax), bot(M, .65, relax), bot(M, .8, relax)];
    bots.forEach((b, i) => { if (!b.ok) bad.push('bot' + i + ' ' + b.hit + '@' + b.d); });
    return { bad, slope: +slope.toFixed(3), bots };
  };
  const make = (seed, dk) => { const r = rng(seed), path = buildPath(r, dk), obs = placeObs(r, dk, path), events = planEvents(r, dk, path, obs); return { seed, dk, path, obs, events }; };
  let FALLBACK = null;
  /* 기본 맵: 쉬움 생성 후 봇이 부딪힌 장애물을 하나씩 빼서 반드시 통과하게 */
  const fallback = dk => { if (!FALLBACK) { const r = rng(7), path = buildPath(r, 'easy'), M = { seed: -1, dk: 'easy', path, obs: placeObs(r, 'easy', path), events: [], fallback: 1 };
      for (let k = 0; k < 40; k++) { const v = [0, .5, .65, .8].map(q => bot(M, q)); const b = v.find(x => !x.ok); if (!b) break; M.obs = M.obs.filter(o => o.id !== b.hit || Math.abs(o.y - b.d) > 160); }
      FALLBACK = M; } return Object.assign({}, FALLBACK, { dk }); };
  const generate = (seed, dk, relax) => {
    for (let k = 0; k < 30; k++) { const M = make((seed + k * 7919) >>> 0, dk), v = validate(M, relax); if (!v.bad.length) { M.tries = k + 1; M.check = v; return M; } }
    const M = fallback(dk); M.tries = 31; M.check = validate(M, relax); return M; };

  const floorOf = d => clamp(NF - Math.floor((d + FEET - TOP) / FH), 1, NF);
  const leftFloors = d => d >= DEND ? 0 : floorOf(d);
  /* 지도 5종 · 낙하산 10종 · 직원 9명(지피티 = 지부장이라 제외) */
  const MAPS = [
    { id: 'purple', name: '지력상사 보라 벽돌', short: '보라 벽돌' }, { id: 'glass', name: '현대식 유리 건물', short: '유리 건물' },
    { id: 'concrete', name: '오래된 콘크리트 건물', short: '콘크리트' }, { id: 'rain', name: '비 오는 저녁', short: '비 오는 저녁' },
    { id: 'sunset', name: '노을 진 붉은 벽돌', short: '노을 벽돌' }];
  const CHUTES = [
    { id: 'redwhite', name: '빨강 · 흰색', c: ['#d8433a', '#f4efe6'] }, { id: 'bluewhite', name: '파랑 · 흰색', c: ['#3b74d6', '#f1f4fa'] },
    { id: 'yellowblack', name: '노랑 · 검정', c: ['#f2c02e', '#2b2a33'] }, { id: 'logo', name: '지력상사 로고', c: ['#2f5fb5', '#ffd34d'], logo: 1 },
    { id: 'mint', name: '민트 · 흰색', c: ['#4fc8b0', '#f2fbf8'] }, { id: 'purplepink', name: '보라 · 분홍', c: ['#7a4fc4', '#f29ac2'] },
    { id: 'orange', name: '주황 · 크림', c: ['#f07a2e', '#fbe9c8'] }, { id: 'rainbow', name: '레트로 무지개', c: ['#e2483d', '#f39a2e', '#f2d23a', '#4cb860', '#3f7be0', '#8f62d9'] },
    { id: 'navygold', name: '남색 · 금색', c: ['#24305a', '#e0b43a'] }, { id: 'green', name: '초록 · 아이보리', c: ['#3f9a55', '#f4f0de'] }];
  const STAFF = [
    { id: '02', name: '김병살', ci: 1 }, { id: '03', name: '싱유', ci: 2 }, { id: '04', name: '목츄리', ci: 3 }, { id: '05', name: '라무', ci: 4 },
    { id: '06', name: '메루', ci: 5 }, { id: '07', name: '김쿼카', ci: 6 }, { id: '08', name: '한아련', ci: 7 }, { id: '09', name: '이투', ci: 8 }, { id: '10', name: '모나양', ci: 9 }];
  const bagNext = (bag, n, last, r) => { if (!bag.length) { for (let i = 0; i < n; i++) bag.push(i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === last && n > 1) bag.push(bag.shift()); } return bag.shift(); };
  return { W, H, WL, WR, PY, FH, TOP, NF, G, FEET, DEND, VFALL, VX, ACC, DEC, REV, SLOW, SLOWD, RELAX, HB, PW, PT, PB, XMIN, XMAX, DIFF, diffOf, rng, clamp,
    OB, OBI, FAIL, EV, EVK, PAT, PATI, rectAt, sweptOf, hitOf, over, playerBoxes, pathAt, freeSpan, blocksPath, newState, step, hitTest, bot, validate, make, generate, fallback,
    floorOf, leftFloors, MAPS, CHUTES, STAFF, bagNext, openPhase };
})();
if (typeof module !== 'undefined') module.exports = PA_DATA;
