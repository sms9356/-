/* 워크숍 단체사진(photo) v6.9 — 깜빡임 일정 · 눈 상태 · 촬영 판정(브라우저와 node 검사가 같은 코드)
   눈 하나의 상태: OPEN · CLOSING · CLOSED · OPENING (화면의 '반쯤 감음' = CLOSING/OPENING). 사진 성공 = 모든 사람의 두 눈이 OPEN.
   공정성: 먼저 '아무도 깜빡이지 않는 구간'(조용한 창)을 정하고, 각자의 깜빡임은 그 창을 피해서 놓음 → 창은 늘 보장되고 그 밖에서도 우연한 빈틈이 생김. */
const PH_DATA = (() => {
  const DIFF = {
    easy:   { name: '쉬움', minWin: 1.2, extra: [.35, .8], busy: [1.6, 2.6], first: [1.6, 2.3], iv: [1.4, 3.6], c: [.06, .08], h: [.10, .17], o: [.06, .10], dbl: .04, wink: 0,   sleepy: 0,   smile: .05 },
    normal: { name: '보통', minWin: .8,  extra: [.2, .6],  busy: [2.0, 3.2], first: [1.6, 2.4], iv: [.9, 2.6], c: [.06, .09], h: [.12, .22], o: [.07, .11], dbl: .07, wink: .06, sleepy: .03, smile: .06 },
    hard:   { name: '어려움', minWin: .6, extra: [.1, .45], busy: [2.2, 3.4], first: [1.7, 2.5], iv: [.8, 2.2], c: [.06, .10], h: [.12, .25], o: [.07, .12], dbl: .10, wink: .10, sleepy: .05, smile: .08 } };
  const diffOf = (tier, relax) => relax ? 'easy' : !tier ? 'normal' : 'hard';
  const rng = seed => { let a = (seed >>> 0) || 1; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const rr = (r, a, b) => a + r() * (b - a);
  const shuffle = (r, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const IDS = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'];   // 01 = 지피티(지부장, 지부장 도트) · 02~10 직원
  const NAMES = { '01': '지피티 지부장', '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };
  const SPAN = 40;                                                         // 일정을 만드는 길이(게임 초)
  /* 깜빡임 하나: t 시작 · c 감는 시간 · h 감긴 채 · o 뜨는 시간 · eyes 'B'(두 눈) | 'L' | 'R'(윙크) · style 'blink' | 'smile'(감고 웃음) | 'sleepy'(졸림) */
  function makeBlink(r, D, t, kind) {
    const b = { t, c: rr(r, D.c[0], D.c[1]), h: rr(r, D.h[0], D.h[1]), o: rr(r, D.o[0], D.o[1]), eyes: 'B', style: 'blink' };
    if (kind === 'winkL' || kind === 'winkR') { b.eyes = kind === 'winkL' ? 'L' : 'R'; b.h = rr(r, .22, .36); }
    if (kind === 'smile') { b.style = 'smile'; b.h = rr(r, .25, .4); }
    if (kind === 'sleepy') { b.style = 'sleepy'; b.c = rr(r, .18, .26); b.h = rr(r, .25, .4); b.o = rr(r, .2, .3); }
    return b;
  }
  const dur = b => b.c + b.h + b.o;
  function generate(seed, dk, n) {
    const D = DIFF[dk], r = rng(seed); n = n || 10;
    /* 1) 조용한 창 */
    const wins = []; let s = rr(r, D.first[0], D.first[1]);
    while (s < SPAN) { const len = D.minWin + rr(r, D.extra[0], D.extra[1]); wins.push([s, s + len]); s = s + len + rr(r, D.busy[0], D.busy[1]); }
    const inWin = (a, b) => wins.find(w => a < w[1] + .04 && b > w[0] - .04);
    /* 2) 사람마다 깜빡임(창을 피해서) */
    const order = shuffle(r, IDS.slice(0, n));
    const people = order.map((id, slot) => {
      const ev = []; let t = rr(r, .2, 1.4);
      const speed = rr(r, .9, 1.1);                                       // 사람마다 조금씩 다른 깜빡임 속도
      while (t < SPAN) {
        const x = r(), kind = x < D.wink / 2 ? 'winkL' : x < D.wink ? 'winkR' : x < D.wink + D.sleepy ? 'sleepy' : x < D.wink + D.sleepy + D.smile ? 'smile' : 'blink';
        const b = makeBlink(r, D, t, kind); b.c *= speed; b.o *= speed;
        let w = inWin(b.t, b.t + dur(b)); let guard = 0;
        while (w && guard++ < 6) { b.t = w[1] + .05 + rr(r, 0, .35); w = inWin(b.t, b.t + dur(b)); }
        if (w) break;
        ev.push(b); t = b.t + dur(b);
        if (r() < D.dbl) { const b2 = makeBlink(r, D, t + rr(r, .1, .16), 'blink'); if (!inWin(b2.t, b2.t + dur(b2))) { ev.push(b2); t = b2.t + dur(b2); } }   // 연속 깜빡임
        t += rr(r, D.iv[0], D.iv[1]);
      }
      /* 입 모양(눈과 무관한 기본 표정): 미소 ↔ 기본, 몇 초마다 */
      const mood = []; let u = rr(r, 0, 3); let sm = r() < .5;
      while (u < SPAN) { mood.push([u, sm]); sm = !sm; u += rr(r, 2.5, 6); }
      return { id, slot, ev, mood, phase: r() * 6.28, breath: rr(r, 2.6, 3.6) };
    });
    return { seed, dk, n, wins, people };
  }
  /* 시각 t의 한쪽 눈 상태(그 순간 데이터 그대로 화면에 그림) */
  function eyeOf(b, t) { const a = t - b.t; if (a < 0 || a >= dur(b)) return null; return a < b.c ? 'CLOSING' : a < b.c + b.h ? 'CLOSED' : 'OPENING'; }
  function stateAt(p, t) {
    let L = 'OPEN', R = 'OPEN', style = 'blink';
    for (const b of p.ev) { if (b.t > t) break; const e = eyeOf(b, t); if (!e) continue; style = b.style; if (b.eyes !== 'R') L = e; if (b.eyes !== 'L') R = e; }
    let smile = false; for (const m of p.mood) { if (m[0] > t) break; smile = m[1]; }
    return { L, R, style, smile, open: L === 'OPEN' && R === 'OPEN' };
  }
  /* 판정: 촬영 순간 스냅샷만 */
  function judge(g, t) {
    const snaps = g.people.map(p => Object.assign({ id: p.id, slot: p.slot }, stateAt(p, t)));
    const bad = snaps.filter(s => !s.open);
    return { t, snaps, bad: bad.map(s => s.id), ok: bad.length === 0 };
  }
  /* 실제로 모두 눈 뜬 구간(창 + 우연한 빈틈) — 검사 · 봇용 */
  function openSpans(g, t0, t1, step) {
    step = step || .01; const out = []; let st = null;
    for (let t = t0; t <= t1; t += step) { const ok = g.people.every(p => stateAt(p, t).open); if (ok && st === null) st = t; if (!ok && st !== null) { out.push([st, t]); st = null; } }
    if (st !== null) out.push([st, t1]); return out;
  }
  /* 무엇이 문제였는지 한국어로(실패 문구) */
  function verb(s) {
    if (s.L === 'OPEN' || s.R === 'OPEN') return '윙크했습니다';
    if (s.L === 'CLOSED' && s.R === 'CLOSED') return s.style === 'smile' ? '눈웃음을 짓느라 눈을 감았습니다' : s.style === 'sleepy' ? '졸다가 눈을 감았습니다' : '눈을 감았습니다';
    return '눈을 반쯤 감았습니다';
  }
  const api = { DIFF, diffOf, IDS, NAMES, SPAN, generate, stateAt, judge, openSpans, verb, rng, shuffle, dur };
  if (typeof module !== 'undefined') module.exports = api;
  return api;
})();
