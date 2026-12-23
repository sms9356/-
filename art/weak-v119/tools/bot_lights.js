/* 자동 플레이 봇(페이지 안에서 돎): window.__bot_lights(good, 반응 초, 실수 확률, 방식)
   good=true  방식 없음   : 정답 자리를 반응 초(±30%)마다 누름. 실수 확률만큼 아무 데나 누름(누른 만큼 정답도 바뀜)
   good=true  방식 'human': 정답을 모르는 사람 흉내 — 눌러 봤을 때 불이 가장 많이 줄어 보이는 자리를 고르고(실수 확률만큼 아무 데나), 세 번 헤매면 손을 멈추고 반짝이는 힌트를 기다렸다가 누름
   good=true  방식 'wait' : 처음부터 반짝이는 힌트만 기다렸다가 누름(처음 해 보는 사람)
   good=false : 한 번만 누르고 시간 초과까지 가만히(그 한 번으로 다 꺼지면 다른 자리) */
window.__bot_lights = (good, rt = .25, miss = 0, mode = '') => { const id = window.__botL = (window.__botL || 0) + 1, K = () => window.__toegun.lights, w = s => new Promise(r => setTimeout(r, s * 1000)), alive = () => { const k = K(); return k && window.__botL === id && k.st().st === 'play'; };
  const near = i => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i % 3 + a, (i / 3 | 0) + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < 3 && b < 3).map(([a, b]) => b * 3 + a), after = (on, i) => { const o = on.slice(); for (const j of near(i)) o[j] ^= 1; return o.reduce((a, b) => a + b, 0); };
  return (async () => { while (K() && !K().st().ready) await w(.05); if (!good) { await w(rt); if (alive()) { const s = K().st(); let i = 4; if (s.sol.length === 1 && s.sol[0] === 4) i = 0; K().press(i); } return; }
    let tries = mode === 'wait' ? 3 : 0, last = -1; while (alive()) { if (mode) { if (tries < 3) { await w(rt * (.7 + Math.random() * .6)); if (!alive()) break; const s = K().st(); let i = Math.floor(Math.random() * 9); if (Math.random() >= miss) { const c = [...Array(9).keys()].filter(k => k !== last).map(k => [after(s.on, k), Math.random(), k]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); i = c[0][2]; } last = i; tries++; K().press(i); } else { while (alive() && K().st().hint < 0) await w(.05); await w(.35 + Math.random() * .5); if (alive() && K().st().hint >= 0) K().press(K().st().hint); } }
      else { await w(rt * (.7 + Math.random() * .6)); if (!alive()) break; const s = K().st(); K().press(Math.random() < miss ? Math.floor(Math.random() * 9) : s.sol[0]); } } })(); };
