/* 전화 돌리기 봇: 화면의 실제 자리 단추(.cab-b[data-i])에 pointerdown · click 을 보냄. 찾는 사람은 st().who[tgt] 로 앎
   o = { d: 누르기까지 초, j: 흔들림, e: 틀릴 확률, slow: 가끔 헤맬 확률(한참 더 걸림),
         bad: 'wrong'(첫 통부터 잘못) | 'wrong2'(세 번째 통을 다른 줄로) | 'cut'(첫 벨을 놓침) | 'cut2'(두 통 뒤 놓침) | 'time'(세 통 뒤 전체 시간이 끝남) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.call = { good: { d: .75, j: .1 }, human: { d: 1.35, j: .5, e: .04, slow: .08 }, bads: ['wrong', 'wrong2', 'cut', 'cut2', 'time'], shotAt: 3.3, idle: 30 };
window.__bot.call = o => { o = o || {}; const T = window.__toegun, K = T && T.call; if (!K) return; let was = -1, at = 0, cut = 0;
  const press = i => { const b = document.querySelector(`.cab-b[data-i="${i}"]`); if (!b) return; const r = b.getBoundingClientRect(), a = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, a)); b.dispatchEvent(new MouseEvent('click', a)); };
  (function f() { if (!window.__toegun || window.__toegun.call !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f);
    if (S.n !== was) { was = S.n; at = S.t + Math.max(.2, (o.d || .7) + (Math.random() - .5) * 2 * (o.j || 0) + (o.slow && Math.random() < o.slow ? 1.4 : 0)); return; }
    if (o.bad === 'cut' || (o.bad === 'cut2' && S.n >= 2)) return;
    if (o.bad === 'time' && S.n >= 3) { const c = T.state && T.state.ctx || window.__ctx; if (!cut && c) { cut = 1; const r = c.limit - c.elapsed(); if (r > 700) c.penalty(r / 1000 - .5); } return; }
    if (S.t < at) return; const w = (o.bad === 'wrong') || (o.bad === 'wrong2' && S.n === 2) || (o.e && Math.random() < o.e); press(w ? (o.bad === 'wrong2' ? (S.tgt + 3) % 6 : (S.tgt + 1 + Math.floor(Math.random() * 5)) % 6) : S.tgt); at = S.t + 9; })(); };
