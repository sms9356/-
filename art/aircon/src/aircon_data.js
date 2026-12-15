/* ==== 에어컨 온도 전쟁(aircon) v6.1 — 규칙 · 시뮬레이션 · 무작위 (게임과 node 검사가 같은 코드를 씀) ==== */
const AC_DATA = (() => {
  /* 기존 규칙(v6.0까지): T 24에서 시작, 0.7~1.4초마다 방해 바람 ±2.6~4.2 °C/초(완화 ×0.75), 조작 ±6 °C/초, 18 이하 · 30 이상 실패, 23~25 초록, 누적 유지 6초(완화 4.5).
     v6.1: 온도 시뮬레이션만 0.9배속(SLOW, 한 번만 곱함) · 유지는 연속(벗어나면 0) · 유지 시간 5~7초(0.5 단위) 판마다 · 제한 시간 실제 35초.
     연속 유지로 바꾸면서 방해 바람 세기(2.6~4.2)는 그대로 두고, 바뀌는 간격만 1.6~2.8초로 늘리고 1초에 걸쳐 서서히 바뀌게 함(RAMP) — 기존 간격 그대로면 봇(반응 0.4초) 6초 성공률 28% */
  const SLOW = 0.9, LO = 18, HI = 30, Z0 = 23, Z1 = 25, INPUT = 6, DRIFT = [2.6, 4.2], CHG = [1.6, 2.8], RAMP = 1.0, CONT = true, RELAX_DRIFT = .75;
  const TIME = 35, HOLDS = [5, 5.5, 6, 6.5, 7];
  const WEIGHTS = [[40, 35, 20, 5, 0], [15, 20, 30, 20, 15], [5, 10, 20, 30, 35]];   // 쉬움 · 보통 · 어려움(지부장 난이도 하 · 중 · 상)
  const SUB = 1 / 240;   // 고정 하위 단계(게임 시간) — 30FPS든 144FPS든 같은 입력이면 같은 결과

  /* 맵 5종 — 환경 바람(°C/초, 게임 시간, SLOW 전): 플레이어 조작(6)의 1/10 안쪽, 검사에서 35초 안에 성공 가능 확인 */
  const MAPS = [
    { id: 'A', name: '기본 빈티지 사무실', short: '기본 사무실', env: 'none', hard: 0 },
    { id: 'B', name: '사내 회의실', short: '회의실', env: 'meeting', hard: 0 },
    { id: 'C', name: '탕비실 · 휴게 공간', short: '탕비실', env: 'pantry', hard: 0 },
    { id: 'D', name: '서버실 · 전산실', short: '서버실', env: 'server', hard: 1 },
    { id: 'E', name: '창가 야경 사무실', short: '창가 사무실', env: 'window', hard: 0 }
  ];
  const ENV_TEXT = { none: '환경 영향 없음', meeting: '회의 인원 열기 조금', pantry: '기기 열기 가끔', server: '서버 발열 계속', window: '창밖 공기 천천히 오르내림' };
  /* 환경 바람: t는 판 시작부터의 게임 시간(SLOW 적용 뒤) */
  function envAt(env, t, ph) {
    if (env === 'meeting') return .22;
    if (env === 'pantry') return .12 + (((t + ph * 9) % 9) < 3 ? .3 : 0);          // 9초마다 3초 커피 머신 · 전자레인지
    if (env === 'server') return .42;
    if (env === 'window') return .45 * Math.sin((t + ph * 14) / 14 * Math.PI * 2); // 14초 주기 외기
    return 0;
  }

  /* 직원 10명(인물 찾기 SPOT_CHARACTERS 순서와 같음) */
  const STAFF = ['지피티', '김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'];

  /* 난수 */
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const between = (r, a, b) => a + (b - a) * r();
  /* 셔플 백: 다섯 판에 한 번씩, 백 경계에서도 같은 맵 연속 없음 */
  function bagNext(bag, r, last) {
    if (!bag.length) { const a = [0, 1, 2, 3, 4]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a[0] === last) [a[0], a[4]] = [a[4], a[0]]; bag.push(...a); }
    return bag.shift();
  }
  /* 직원 3명(중복 없이, 직전 판 세 명과 최대한 다르게) */
  function pickStaff(r, prev) {
    const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !(prev || []).includes(i)), out = [];
    while (out.length < 3) { const src = pool.length ? pool : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !out.includes(i)); const k = Math.floor(r() * src.length), v = src[k]; src.splice(k, 1); if (!out.includes(v)) out.push(v); }
    return out;
  }
  /* 시작 온도: 초록 구간 밖 20.6~22.4 또는 25.6~27.4(한계에서 2.6도 이상) */
  function pickStart(r) { const cold = r() < .5; return +(cold ? between(r, 20.6, 22.4) : between(r, 25.6, 27.4)).toFixed(1); }
  /* 유지 시간: 지부장 난이도(0 하 · 1 중 · 2 상) 가중치 → 시작 온도가 위험 쪽(21.5 이하 · 26.5 이상)이거나 환경이 어려우면 한 칸씩 짧은 쪽으로 */
  function holdWeights(diff, start, map) {
    let w = WEIGHTS[Math.max(0, Math.min(2, diff))].slice(), why = [];
    const shift = () => { w = [w[0] + w[1], w[2], w[3], w[4], 0]; };
    if (start <= 21.5 || start >= 26.5) { shift(); why.push('시작 온도가 위험 쪽'); }
    if (MAPS[map].hard) { shift(); why.push('환경이 어려움(' + MAPS[map].short + ')'); }
    return { w, why };
  }
  function pickHold(r, diff, start, map) {
    const { w, why } = holdWeights(diff, start, map), sum = w.reduce((a, b) => a + b, 0); let x = r() * sum;
    for (let i = 0; i < 5; i++) { x -= w[i]; if (x < 0) return { hold: HOLDS[i], w, why }; }
    return { hold: HOLDS[0], w, why };
  }
  /* 한 판 설정 */
  function plan(o) {
    const r = o.r, map = o.map, start = o.start != null ? o.start : pickStart(r), ph = r(), pk = o.hold != null ? { hold: o.hold, w: null, why: ['검사 지정'] } : pickHold(r, o.diff == null ? 1 : o.diff, start, map);
    return { map, start, hold: pk.hold, w: pk.w, why: pk.why, ph, seed: Math.floor(r() * 4294967295) >>> 0, relax: !!o.relax, cont: CONT, ramp: RAMP };
  }

  /* 시뮬레이션: 게임 시간 dtGame(공통 배속 c.speed가 이미 곱해진 값)을 받아 SLOW를 한 번 곱하고, 실제 시간(유지 판정)은 dtGame / speed */
  function sim(P, speed) {
    const r = rng(P.seed), env = MAPS[P.map].env;
    const S = { T: P.start, drift: 0, who: 0, chg: 0, t: 0, held: 0, best: 0, real: 0, acc: 0, rate: 0, inZone: false, events: [], speed: speed || 1, mag: 0 };
    const newDrift = first => { S.chg = between(r, CHG[0], CHG[1]); S.who = r() < .5 ? -1 : 1; if (first) S.who = P.start > 24 ? -1 : 1;   /* 첫 바람은 초록 쪽으로(시작하자마자 실패 없음) */
      S.mag = between(r, DRIFT[0], DRIFT[1]) * (P.relax ? RELAX_DRIFT : 1) * (first ? .5 : 1); S.goal = S.who * S.mag; if (first || !(P.ramp > 0)) S.drift = S.goal; else S.rampV = Math.abs(S.goal - S.drift) / P.ramp; S.events.push(['drift', S.who, +S.t.toFixed(3)]); };
    newDrift(true);
    /* u: -1 내리기 · 0 · +1 올리기. 반환: null(진행) · {k:'win'|'cold'|'hot', at: 이 호출 안에서 실제 시간 몇 초째} */
    S.step = (dtGame, u) => {
      S.acc += dtGame; let realIn = 0;
      while (S.acc >= SUB - 1e-12) {
        S.acc -= SUB; const ds = SUB * SLOW, dr = SUB / S.speed;   // ds: 시뮬레이션이 실제로 나아가는 시간 · dr: 실제 시간
        S.t += ds; S.chg -= ds; if (S.chg <= 0) newDrift(false);
        if (S.drift !== S.goal) { const st = S.rampV * ds; S.drift = S.drift < S.goal ? Math.min(S.goal, S.drift + st) : Math.max(S.goal, S.drift - st); }
        const e = envAt(env, S.t, P.ph), v = S.drift + u * INPUT + e; S.rate = v * SLOW; S.T += v * ds;
        S.real += dr; realIn += dr;
        if (S.T <= LO) { S.T = LO; return { k: 'cold', at: realIn }; }
        if (S.T >= HI) { S.T = HI; return { k: 'hot', at: realIn }; }
        const ok = S.T >= Z0 && S.T <= Z1;
        if (ok) { S.held += dr; if (S.held > S.best) S.best = S.held; } else if (P.cont) S.held = 0;
        S.inZone = ok;
        if (S.held >= P.hold) return { k: 'win', at: realIn };
      }
      return null;
    };
    S.envNow = () => envAt(env, S.t, P.ph);
    return S;
  }
  /* 반응 단계(실제 온도와 기존 구간에 맞춤): 0 매우 추움 · 1 추움 · 2 쾌적 · 3 더움 · 4 매우 더움 */
  const band = T => T < 20.5 ? 0 : T < Z0 ? 1 : T <= Z1 ? 2 : T <= 27.5 ? 3 : 4;
  const color = T => T < Z0 ? (T < 20.5 ? '#4588D7' : '#7BC7EF') : T <= Z1 ? '#62C65A' : T <= 27.5 ? '#FF8A4D' : '#CC5539';

  /* 검사용 봇(사람 비슷하게): 반응 지연 · 관찰 잡음 · 목표 24 근처에서 멈춤 */
  function bot(o) {
    /* 사람 비슷한 봇: delay초 늦게 본 온도 · 방해 바람(잡음 섞임) + 그사이 자기가 누른 키는 기억 → 지금 온도를 짐작하고,
       lead초 뒤 24에 가장 가까운 키(내리기 · 그대로 · 올리기). 키를 바꾸는 데도 최소 간격(press)이 있음 */
    const r = rng(o.seed || 7), delay = o.delay == null ? .25 : o.delay, noise = o.noise == null ? .3 : o.noise, lead = o.lead == null ? .25 : o.lead, press = o.press == null ? .08 : o.press, hist = [], mine = [];
    let last = 0, lastAt = -1, dn = 0, dnAt = -1;
    return S => {
      hist.push([S.real, S.T, S.drift + S.envNow()]); while (hist.length > 2 && hist[1][0] <= S.real - delay) hist.shift();
      if (S.real - lastAt < press) { mine.push([S.real, last]); return last; }
      if (S.real - dnAt > .25) { dn = (r() * 2 - 1) * noise; dnAt = S.real; }
      const [t0, To, dObs] = hist[0], d = dObs + dn;
      let Tn = To; for (let i = 0; i < mine.length; i++) { const [ti, ui] = mine[i], tn = i + 1 < mine.length ? mine[i + 1][0] : S.real; if (tn <= t0) continue; Tn += (d + ui * INPUT) * SLOW * (tn - Math.max(ti, t0)); }
      while (mine.length > 1 && mine[1][0] < t0) mine.shift();
      let best = 0, bv = 1e9; for (const u of [-1, 0, 1]) { const v = Math.abs(Tn + (d + u * INPUT) * SLOW * lead - 24) + (u !== last ? .04 : 0); if (v < bv) { bv = v; best = u; } }
      if (best !== last) { last = best; lastAt = S.real; }
      mine.push([S.real, last]); return last;
    };
  }
  /* 한 판 돌리기(검사): fps 고정, 입력은 bot. 결과: win/cold/hot/time, 실제 시간 */
  function run(P, o) {
    const speed = o.speed || 1, fps = o.fps || 60, dtR = 1 / fps, S = sim(P, speed), b = o.policy || bot(o); let real = 0;
    while (real < TIME + 1) {
      const u = b(S, dtR), res = S.step(dtR * speed, u);
      if (res) { const at = real + res.at; if (at > TIME + 1e-9) return { k: 'time', at: TIME, S }; return { k: res.k, at, S }; }
      real += dtR; if (real >= TIME - 1e-9) return { k: 'time', at: TIME, S };
    }
    return { k: 'time', at: TIME, S };
  }
  const FAIL_TEXT = { cold: '사무실이 18도 냉동고가 됐습니다.', hot: '사무실이 30도 찜질방이 됐습니다.', time: '시간 안에 적정 온도를 지키지 못했습니다.' };
  return { SLOW, LO, HI, Z0, Z1, INPUT, DRIFT, CHG, RAMP, CONT, TIME, HOLDS, WEIGHTS, SUB, MAPS, ENV_TEXT, STAFF, envAt, rng, bagNext, pickStaff, pickStart, holdWeights, pickHold, plan, sim, band, color, bot, run, FAIL_TEXT };
})();
if (typeof module !== 'undefined') module.exports = AC_DATA;
