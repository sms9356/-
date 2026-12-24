/* 탕비실 커피 심부름(pour) 자동 플레이 봇 — 페이지 안에서 돎(addScriptTag 로 넣고 T.play('pour') 뒤에 한 번 부름, 그 판이 끝날 때까지)
   window.__bot_pour = (good, 반응 초, 실수 확률) => …
   good=true  : 잔마다 반응 초만큼 기다렸다가 누르고, 표시선에 닿을 때를 어림해 뗌. 떼는 때가 반응 초 × 0.3 의 표준편차로 흔들림(사람은 닿기 전에 미리 어림하므로 치우침은 반응 초 × 0.12 만)
                실수 확률은 "이 잔에서 크게 잘못 뗄 확률"(허용 오차의 1.2~2.4배 어긋남)
   good=false 또는 'under' : 일부러 모자라게 / 'great' : 딱 맞음(완벽 아님) / 'over' : 표시선을 넘김 / 'overflow' : 끝까지 안 뗌 / null : 아무것도 안 함(시간 초과)
   배경 id: base · cafe · retro · night · morning (window.__pourTest = { map, seed }) */
window.__bot_pour = (good, rt = .12, miss = 0) => {
  const K = window.__toegun.pour; if (!K || good === null) return; const ga = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const live = () => window.__toegun && window.__toegun.pour === K; let ci = -1, at = 0, lf = 0, lt = 0, sp = 0, off = 0, bad = 0;
  (function f() { if (!live()) return; requestAnimationFrame(f); const s = K.st(), now = performance.now() / 1000; if (s.st !== 'play') { K.setKey(false); return; }
    const cup = s.cups[s.ci];
    if (s.phase === 'ready' && !s.keyOn) { if (ci !== s.ci) { ci = s.ci; at = now + Math.max(.03, rt * (1 + ga() * .3)); off = rt * .12 + ga() * rt * .3; bad = Math.random() < miss ? (Math.random() < .5 ? -1 : 1) * cup.tol * (1.2 + Math.random() * 1.2) : 0; lt = 0; sp = 0; } if (now >= at) K.setKey(true); return; }
    if (s.phase !== 'pour') return; if (lt && now > lt) { const v = (s.f - lf) / (now - lt); if (v > 0) sp = sp ? sp * .8 + v * .2 : v; } lf = s.f; lt = now;
    if (good === 'overflow') return; const goal = good === 'great' ? cup.target - cup.tol * .7 : good === 'over' ? cup.target + cup.tol + .08 : good === false || good === 'under' ? cup.target - cup.tol - .1 : cup.target + bad;
    if (s.f >= goal + (good === true ? off * sp : 0)) K.setKey(false); })();
};
