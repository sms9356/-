/* 지력상사 재고 실사(cubes) v7.1 — 데이터·판정(화면과 분리, node 테스트 가능) */
const IV_DATA = (() => {
  const MIN = 5, MAX = 10;                         /* 상자 수: 모든 난이도 5~10 고르게 */
  const ROT = 30, DRAG = .55, STEP = 45, STEP_T = .35, RESUME = 1.5, KEY = 120;   /* 자동 30°/s(12초 한 바퀴) · 드래그 0.55°/px · 버튼 ±45° · 손 뗀 뒤 1.5초 · 키 120°/s */
  const ELEV = 35 * Math.PI / 180;                 /* 카메라 내려다보는 각도(고정) */
  const PALLETS = [[3, 3], [4, 3], [3, 4], [4, 4]];  /* 팔레트 칸(가로 x · 세로 y) — 몇 가지로 고정, 개수와 무관하게 고름 */
  const DIFF = { easy: { name: '쉬움' }, normal: { name: '보통' }, hard: { name: '어려움' } };
  /* 쉬움 = 단순한 기둥·가림 적음 · 보통 = 두 줄 높낮이 · 어려움 = 3줄 비대칭(돌려 봐야 보임) */
  const diffOf = (tier, relax, r) => relax || !tier ? 'easy' : tier === 1 ? (r < .2 ? 'easy' : r < .75 ? 'normal' : 'hard') : (r < .4 ? 'normal' : 'hard');

  /* 쌓기 패턴(높이 격자: 행 = 앞뒤 y, 글자 = 가로 x, 숫자 = 그 칸에 쌓인 상자 수) */
  const RAW = [
    ['e01', '한 줄 낮은 더미', 'easy', '221'], ['e02', '두 기둥', 'easy', '32'], ['e03', '낮은 판', 'easy', '111/110'], ['e04', '긴 한 줄', 'easy', '2111'],
    ['e05', '한 줄 2단', 'easy', '222'], ['e06', '떨어진 기둥', 'easy', '303'], ['e07', '3단 계단', 'easy', '123'], ['e08', '쌍둥이 탑', 'easy', '33'],
    ['e09', '두 줄 판', 'easy', '111/111'], ['e10', '나란한 2단', 'easy', '21/21'], ['e11', '세 기둥', 'easy', '322'], ['e12', '높은 한 쌍', 'easy', '34'],
    ['e13', '넓은 판', 'easy', '1111/1110'], ['e14', '긴 계단', 'easy', '1222'], ['e15', '네 기둥', 'easy', '2222'], ['e16', '2×2×2 큐브', 'easy', '22/22'],
    ['e17', '높은 쌍둥이', 'easy', '44'], ['e18', '두 줄 긴 판', 'easy', '1111/1111'], ['e19', '세 기둥 3단', 'easy', '333'], ['e20', '오름 계단', 'easy', '234'],
    ['e21', '네 기둥 + 하나', 'easy', '2222/1000'], ['e22', '큰 계단', 'easy', '1234'], ['e23', '3단 셋 + 하나', 'easy', '3331'], ['e24', '네 기둥 + 둘', 'easy', '2222/2000'],
    ['n01', 'L자', 'normal', '211/100'], ['n02', '뒤가 높은 넷', 'normal', '21/11'], ['n03', '짧은 T자', 'normal', '211/010'], ['n04', '앞뒤 2단·1단', 'normal', '22/11'],
    ['n05', '엇갈린 기둥', 'normal', '31/02'], ['n06', 'U자', 'normal', '202/111'], ['n07', '뒤 3단', 'normal', '32/11'], ['n08', '앞뒤 엇갈림', 'normal', '31/12'],
    ['n09', 'T자', 'normal', '222/020'], ['n10', '앞낮 뒤높 셋', 'normal', '321/110'], ['n11', '두 줄 계단', 'normal', '23/21'], ['n12', '뒤 3단 쌍', 'normal', '33/11'],
    ['n13', '앞뒤 높낮이', 'normal', '222/111'], ['n14', '대각 계단', 'normal', '321/210'], ['n15', '피라미드', 'normal', '0110/1221'], ['n16', '높은 피라미드', 'normal', '0120/1221'],
    ['n17', '높은 U자', 'normal', '202/222'], ['n18', '앞뒤 3단·2단', 'normal', '33/22'], ['n19', '두 줄 3단', 'normal', '332/110'], ['n20', '긴 띠 두 줄', 'normal', '2222/0110'],
    ['n21', 'ㄴ자', 'normal', '300/111'], ['n22', '앞이 높은 셋', 'normal', '110/321'],
    ['h01', '흩어진 탑', 'hard', '200/011/001'], ['h02', '대각 셋', 'hard', '100/020/002'], ['h03', '모서리 L', 'hard', '100/100/111'], ['h04', '비대칭 여섯', 'hard', '012/100/011'],
    ['h05', '대각 탑', 'hard', '300/020/001'], ['h06', 'Z자', 'hard', '110/020/011'], ['h07', '가운데 높음', 'hard', '101/030/101'], ['h08', '3줄 비대칭', 'hard', '300/021/010'],
    ['h09', '3줄 U자', 'hard', '101/101/111'], ['h10', '숨은 기둥', 'hard', '310/010/012'], ['h11', '엇갈린 계단', 'hard', '031/200/011'], ['h12', '3줄 T자', 'hard', '222/010/010'],
    ['h13', '높은 모서리', 'hard', '310/012/101'], ['h14', '날개 달린 탑', 'hard', '120/032/001'], ['h15', 'ㄹ자', 'hard', '211/010/112'], ['h16', '높은 L 3줄', 'hard', '300/200/221'],
    ['h17', '흩어진 열', 'hard', '202/030/102'], ['h18', '구석 나선', 'hard', '013/100/202'], ['h19', '3줄 비대칭 열', 'hard', '310/021/012'], ['h20', '구석 4단', 'hard', '400/010/001'],
    ['h21', '4단 기둥 + 셋', 'hard', '400/010/011']];
  const parse = s => s.split('/').map(r => [...r].map(Number));
  const sumOf = g => g.reduce((a, r) => a + r.reduce((x, y) => x + y, 0), 0);
  const PATTERNS = RAW.map(([patternId, name, difficulty, rows]) => { const heightGrid = parse(rows); return { patternId, name, difficulty, rows, heightGrid, totalBoxes: sumOf(heightGrid) }; });

  /* 회전(0·90·180·270) · 좌우 대칭 = 8가지 */
  const rot90 = g => g[0].map((_, x) => g.map(r => r[x]).reverse());
  const mirror = g => g.map(r => r.slice().reverse());
  const variant = (g, k) => { let o = g.map(r => r.slice()); if (k & 4) o = mirror(o); for (let i = 0; i < (k & 3); i++) o = rot90(o); return o; };

  /* 상자 목록(gridX = 가로, gridY = 앞뒤, gridZ = 몇 층) — 높이 격자라 공중에 뜬 상자 · 겹침이 생길 수 없음 */
  const boxesOf = (g, ox, oy) => { const out = []; g.forEach((r, y) => r.forEach((n, x) => { for (let z = 0; z < n; z++) out.push({ gridX: ox + x, gridY: oy + y, gridZ: z }); })); return out; };

  /* 가시성: 돌리는 동안(카메라 높이 35° 고정, 15°마다) 상자마다 드러난 면의 점이 2개 이상 보이는 각도가 있어야 함.
     사방과 위가 모두 막힌 상자(완전히 갇힌 상자)는 드러난 면이 없어 자동으로 탈락 */
  const FACES = [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];   /* 위 · +x · −x · +y(앞) · −y(뒤) — 월드 (x, 높이, y) */
  const hitBox = (p, d, b) => { let t0 = 1e-4, t1 = 1e9; const lo = [b.gridX, b.gridZ, b.gridY], hi = [b.gridX + 1, b.gridZ + 1, b.gridY + 1];
    for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (p[i] <= lo[i] || p[i] >= hi[i]) return false; continue; }
      let a = (lo[i] - p[i]) / d[i], c = (hi[i] - p[i]) / d[i]; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false; }
    return true; };
  const visibility = (boxes, elev) => {
    const E = elev == null ? ELEV : elev, key = (x, y, z) => x + ',' + y + ',' + z, at = new Set(boxes.map(b => key(b.gridX, b.gridY, b.gridZ)));
    const yaws = []; for (let a = 0; a < 360; a += 15) yaws.push(a);
    const per = boxes.map(b => {
      const open = FACES.filter(([fx, fz, fy]) => !at.has(key(b.gridX + fx, b.gridY + fy, b.gridZ + fz)));
      let best = 0, angles = 0;
      for (const yw of yaws) {
        const r = yw * Math.PI / 180, d = [Math.sin(r) * Math.cos(E), Math.sin(E), Math.cos(r) * Math.cos(E)];   /* 상자 쪽에서 카메라를 향하는 방향 */
        let seen = 0;
        for (const n of open) {
          if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < .05) continue;
          const c = [b.gridX + .5 + n[0] * .5, b.gridZ + .5 + n[1] * .5, b.gridY + .5 + n[2] * .5];
          for (const [u, v] of [[0, 0], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]]) {
            const p = n[1] ? [c[0] + u, c[1], c[2] + v] : n[0] ? [c[0], c[1] + u, c[2] + v] : [c[0] + u, c[1] + v, c[2]];
            if (!boxes.some(o => o !== b && hitBox(p, d, o))) seen++;
          }
        }
        if (seen > best) best = seen; if (seen >= 2) angles++;
      }
      return { open: open.length, best, angles };
    });
    return { per, ok: per.every(v => v.open > 0 && v.angles > 0), minAngles: Math.min(...per.map(v => v.angles)) };
  };

  const rng = seed => { let a = seed >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const pick = (a, r) => a[Math.floor(r() * a.length)];
  const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const bagNext = (bag, n, last, rnd) => { if (!bag.length) { for (let i = 0; i < n; i++) bag.push(i); shuffle(bag, rnd); if (bag[bag.length - 1] === last && n > 1) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]; } return bag.pop(); };

  /* 보기 4개: 5~10 안에서 정답 + 가까운 수(가까울수록 잘 뽑힘) · 자리는 무작위(늘 오름차순이 아님) */
  const options = (ans, r) => {
    const cand = []; for (let v = MIN; v <= MAX; v++) if (v !== ans) cand.push(v);
    const W = d => d === 1 ? 6 : d === 2 ? 3 : d === 3 ? 1.2 : .4, out = [ans];
    while (out.length < 4) { const pool = cand.filter(v => !out.includes(v)), tot = pool.reduce((a, v) => a + W(Math.abs(v - ans)), 0); let x = r() * tot;
      for (const v of pool) { x -= W(Math.abs(v - ans)); if (x <= 0) { out.push(v); break; } } if (x > 0) out.push(pool[pool.length - 1]); }
    return shuffle(out, r);
  };

  /* 상자 모양 10종 */
  const LOOKS = ['kraft', 'white', 'yellow', 'logo', 'fragile', 'doc', 'supplier', 'blueWb', 'redWb', 'inv'];
  const LOOK_NAME = { kraft: '기본 갈색', white: '흰 테이프', yellow: '노란 테이프', logo: '지력상사 로고', fragile: '취급주의', doc: '문서 보관', supplier: '협력사', blueWb: '파란 송장', redWb: '빨간 송장', inv: '재고 라벨' };
  const MAPS = [
    { id: 'B03', name: '창고 B-03', short: '일반 창고' }, { id: 'A01', name: '입고장 A-01', short: '입고장' }, { id: 'C07', name: '냉장 창고 C-07', short: '냉장 창고' },
    { id: 'D12', name: '야간 창고 D-12', short: '야간 창고' }, { id: 'E05', name: '문서 보관실 E-05', short: '문서 보관실' }];

  /* 한 판 만들기 — opt: {count, patternId, variant, pallet}(테스트용 고정) */
  const generate = (seed, dk, opt) => {
    opt = opt || {}; const r = rng(seed);
    const count = opt.count || MIN + Math.floor(r() * (MAX - MIN + 1));
    const order = dk === 'hard' ? ['hard', 'normal', 'easy'] : dk === 'normal' ? ['normal', 'easy', 'hard'] : ['easy', 'normal', 'hard'];
    let pool = [];
    if (opt.patternId) pool = PATTERNS.filter(p => p.patternId === opt.patternId);
    else for (const d of order) { pool = PATTERNS.filter(p => p.difficulty === d && p.totalBoxes === count); if (pool.length) break; }
    for (let tries = 0; tries < 60; tries++) {
      const pat = pick(pool, r), vk = opt.variant != null ? opt.variant : Math.floor(r() * 8), g = variant(pat.heightGrid, vk);
      const gw = g[0].length, gd = g.length, fits = PALLETS.filter(([w, d]) => w >= gw && d >= gd);
      if (!fits.length) continue;
      const [pw, pd] = opt.pallet || pick(fits, r), ox = Math.floor(r() * (pw - gw + 1)), oy = Math.floor(r() * (pd - gd + 1));
      const cells = boxesOf(g, ox, oy), vis = visibility(cells);
      if (!vis.ok) continue;
      const main = pick(LOOKS, r), acc = shuffle(LOOKS.filter(l => l !== main), r).slice(0, 1 + Math.floor(r() * 2));
      const boxes = cells.map((c, i) => { const tk = r() < .62 ? main : pick(acc, r); return Object.assign({ boxId: 'B' + String(i + 1).padStart(2, '0') }, c, { modelKey: 'carton', textureKey: tk, yaw: Math.floor(r() * 4), w: 1, h: 1, d: 1 }); });
      const occupiedCells = []; g.forEach((row, y) => row.forEach((n, x) => { if (n) occupiedCells.push([ox + x, oy + y]); }));
      const full = Array.from({ length: pd }, (_, y) => Array.from({ length: pw }, (_, x) => (g[y - oy] && g[y - oy][x - ox]) || 0));
      const pattern = { patternId: pat.patternId, name: pat.name, variant: vk, totalBoxes: boxes.length, heightGrid: full, occupiedCells, palletSize: [pw, pd], difficulty: pat.difficulty, maxH: Math.max(...full.flat()) };
      return { seed, dk, pattern, boxes, answer: boxes.length, options: options(boxes.length, r), looks: [main, ...acc], vis,
        rotation: { angle0: Math.floor(r() * 360), dir: r() < .5 ? -1 : 1, speed: ROT } };
    }
    return null;
  };

  /* 회전 조작(순수 로직): 자동 30°/s · 드래그 · 버튼 ±45°(애니메이션) · ←/→ 누르는 동안 · 손 뗀 뒤 1.5초 지나면 자동 재개(버튼으로 끈 경우 제외) */
  const rotation = R => {
    const S = { angle: R.angle0, angle0: R.angle0, dir: R.dir, speed: R.speed || ROT, auto: true, t: 0, resumeAt: 0, hold: 0, keys: 0, anim: null, stopped: false, spun: 0 };
    const norm = a => ((a % 360) + 360) % 360, manual = () => { S.resumeAt = S.t + RESUME; };
    S.update = dt => {
      if (S.stopped) return S.angle; S.t += dt; const a0 = S.angle;
      if (S.anim) { S.anim.u = Math.min(1, S.anim.u + dt / STEP_T); const e = 1 - Math.pow(1 - S.anim.u, 3); S.angle = S.anim.from + (S.anim.to - S.anim.from) * e; if (S.anim.u >= 1) { S.angle = S.anim.to; S.anim = null; manual(); } }
      else if (S.keys) { S.angle += S.keys * KEY * dt; manual(); }
      else if (S.hold) manual();
      else if (S.auto && S.t >= S.resumeAt) S.angle += S.dir * S.speed * dt;
      S.spun += Math.abs(S.angle - a0); S.angle = S.anim ? S.angle : norm(S.angle); return S.angle; };
    S.isAuto = () => !S.stopped && S.auto && !S.anim && !S.keys && !S.hold && S.t >= S.resumeAt;
    S.dragStart = () => { if (S.stopped) return; S.hold++; if (S.anim) { S.angle = norm(S.angle); S.anim = null; } };
    S.drag = dx => { if (S.stopped) return; S.angle = norm(S.angle + dx * DRAG); manual(); };
    S.dragEnd = () => { if (S.hold) S.hold--; manual(); };
    S.step = sg => { if (S.stopped) return; const base = S.anim ? S.anim.to : S.angle; S.anim = { from: S.angle, to: base + sg * STEP, u: 0 }; manual(); };
    S.key = (sg, down) => { if (S.stopped) return; S.keys = down ? sg : (S.keys === sg ? 0 : S.keys); manual(); };
    S.toggle = () => { if (S.stopped) return S.auto; S.auto = !S.auto; if (S.auto) S.resumeAt = S.t; return S.auto; };
    S.reset = () => { if (S.stopped) return; let d = norm(S.angle0 - S.angle); if (d > 180) d -= 360; S.anim = { from: S.angle, to: S.angle + d, u: 0 }; manual(); };
    S.stop = () => { S.stopped = true; S.anim = null; S.keys = 0; S.hold = 0; };
    return S;
  };

  return { MIN, MAX, ROT, DRAG, STEP, STEP_T, RESUME, KEY, ELEV, PALLETS, DIFF, diffOf, PATTERNS, variant, boxesOf, visibility, rng, pick, shuffle, bagNext, options, LOOKS, LOOK_NAME, MAPS, generate, rotation };
})();
if (typeof module !== 'undefined') module.exports = IV_DATA;
