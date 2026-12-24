/* 막차 잡기(sprint) 자동 플레이. 페이지 안에서 돎. 업무가 열린 뒤(__toegun.sprint 가 생긴 뒤) 한 판에 한 번 부름.
   window.__bot_sprint = (good, 반응 초, 실수 확률, 지는 방법)
   good=true : 왼쪽 · 오른쪽을 번갈아 누름
     반응 초   = 한 번 누르고 다음을 누르기까지의 초(±25% 흔들림, 밀린 만큼 이어서 누름). 게임 시계처럼 한 프레임을 50ms 까지만 세므로 PC 가 버벅여도 난이도가 달라지지 않음
     실수 확률 = 한 번 누를 때마다 같은 쪽을 또 누를 확률(0~1). 휘청이 풀리고 (반응 초 + 0.12초) 뒤에 이어 달림
   good=false: 일부러 짐. 네 번째 인자 'slow'(없으면 이것) = 필요한 박자의 55% 로 달림, 'trip' = 네 번에 한 번꼴로 같은 쪽을 또 누름
   good=null : 아무것도 안 함(시간 초과)
   권하는 값: 능숙한 사람 (true, .15, 0) · 보통 사람 (true, .2, .04) · 서투른 사람 (true, .25, .03) · 완화 모드의 느린 사람 (true, .36, .05)
   판의 조건: 이 업무는 보통 38걸음, 완화 30걸음. 연습 모드 11초면 초당 3.5번, 본게임에서 가장 짧은 7초 남짓이면 초당 5.4번이 필요함
   이전 판(v12.0, st() 에 st · need · ready 가 없음)에도 그대로 쓸 수 있음 */
window.__bot_sprint = (good, rt = .15, miss = 0, how = 'slow') => {
  const K = window.__toegun.sprint; if (good === null || !K) return; const st = () => { const s = K.st(); return s.st ? s : Object.assign(s, { st: s.won ? 'won' : 'play', ready: true, need: Math.ceil(100 / s.step) / (window.__toegun.state.ctx.limit / 1000) }); }, live = () => window.__toegun && window.__toegun.sprint === K && st().st === 'play';
  const ga = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); if (good === false) { if (how === 'trip') { rt = .24; miss = .28; } else { rt = 1 / (st().need * .55); miss = 0; } }
  let clk = 0, prev = performance.now(), next = rt * 500, side = Math.random() < .5 ? -1 : 1, n = 0;
  (function f() { if (!live()) return; requestAnimationFrame(f); const p = performance.now(); clk += Math.min(50, p - prev); prev = p; const now = clk; let s = st(); if (!s.ready && n) return;
    if (s.stun > 0) { next = now + s.stun * 1000 + rt * 1000 + 120; return; }
    let k = 0; while (now >= next && k++ < 3) { s = st(); if (s.stun > 0 || s.st !== 'play') return; side = s.last ? -s.last : side; if (n > 1 && Math.random() < miss) side = -side; K.step(side); n++; next += rt * 1000 * Math.max(.5, 1 + ga() * .25); } })();
};
