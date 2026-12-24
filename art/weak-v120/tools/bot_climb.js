/* 초고속 승진(climb) 자동 플레이. 페이지 안에서 돎(시작한 판에 한 번 부르면 그 판이 끝날 때까지).
   window.__bot_climb = (good, 반응 초, 실수 확률) — good=false 면 12층까지 오른 뒤 발판이 없는 쪽으로 걸어 나가 일부러 떨어짐
   생각: 밟는 순간 다음 발판이 있을 자리를 겨냥(반응 초만큼 늦게 움직이기 시작), 겨냥은 반응 초에 비례해 어긋남.
   실수: 그 뜀 동안 엉뚱한 쪽으로 가거나(절반) 크게 빗나간 자리를 겨냥(절반) */
(w => {
  const ga = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  w.__bot_climb = (good, rt = .02, miss = 0) => { const K = w.__toegun.climb, live = () => w.__toegun.climb === K, W = K._w, N = W.map.N; let land = -1, from = 0, look = 0, wrong = 0, dead = false;
    (function f() { if (!live()) return; requestAnimationFrame(f); const s = K.st(); if (s.st !== 'play') { K.input(null); return; } const p = W.p;
      if (p.lastLand !== land) { land = p.lastLand; from = W.t + Math.max(0, rt * (1 + ga() * .3)); look = ga() * (rt * 26); wrong = 0; if (good && Math.random() < miss) { if (Math.random() < .5) wrong = Math.random() < .5 ? -1 : 1; else look = (Math.random() < .5 ? -1 : 1) * (22 + Math.random() * 14); } }
      if (!good && (W.best >= 12 || dead)) { dead = true; let bx = 106, bs = -1; for (let x = 4; x < 210; x += 6) { let d = 99; for (const q of W.plats) if (q.y > p.y - 40 && q.y < W.cam + 160) d = Math.min(d, x < q.x ? q.x - x : x > q.x + q.w ? x - q.x - q.w : 0); d = d - Math.abs(x - p.x) * .12; if (d > bs) { bs = d; bx = x; } } K.input(Math.abs(bx - p.x) < 2 ? 0 : Math.sign(bx - p.x)); return; }
      if (W.t < from) { K.input(0); return; } K.input(wrong || K.want(Math.min(N, p.on + 1), look)); })(); };
})(window);
