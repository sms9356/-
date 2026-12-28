/* 회식 탬버린 봇: 떨어지는 탬버린(st().notes)을 보고 방향키(window keydown)를 보냄.
   o = { d: 평균 어긋남 초(+ 늦음), j: 흔들림(정규분포 초), e: 박자를 통째로 놓칠 확률, x: 옆 칸을 칠 확률,
         bad: 'idle'(안 침) | 'early'(0.21초 빨리) | 'late'(0.2초 늦게) | 'lane'(옆 칸만) | 'mash'(박자 없을 때 연타) | 'one'(하나 놓치고 나머지 완주 — 성공) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.tamb = { good: { d: 0, j: .012 }, human: { d: .02, j: .06, e: .05, x: .03 }, bads: ['idle', 'early', 'late', 'lane', 'mash'], shotAt: 5.6, idle: 30 };
window.__bot.tamb = o => { o = o || {}; const K = window.__toegun.tamb; if (!K) return; const KEY = ['ArrowLeft', 'ArrowDown', 'ArrowRight'], G = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random()), hit = l => window.dispatchEvent(new KeyboardEvent('keydown', { code: KEY[l], key: KEY[l], bubbles: true, cancelable: true }));
  let plan = null, lastM = 0;
  (function f() { if (window.__toegun.tamb !== K) return; const S = K.st(); if ((S.st || (S.won ? 'won' : 'play')) !== 'play') return; requestAnimationFrame(f);
    if (!plan) plan = S.notes.map((n, i) => { let at = n.t + (o.d || 0) + (o.j || 0) * G(), l = n.l; if (o.bad === 'idle' || o.bad === 'mash') return null; if (o.bad === 'one' && i === 5) return null; if (o.bad === 'early') at = n.t - .21; if (o.bad === 'late') at = n.t + .2; if (o.bad === 'lane') l = (n.l + 1) % 3; else if (o.e && Math.random() < o.e) return null; else if (o.x && Math.random() < o.x) l = (l + 1) % 3; return { at, l }; });
    if (o.bad === 'mash') { if (S.t > .3 && S.t - lastM > .3) { lastM = S.t; hit(Math.floor(S.t * 10) % 3); } return; }
    plan.forEach((p, i) => { if (p && S.t >= p.at) { plan[i] = null; hit(p.l); } }); })(); };
