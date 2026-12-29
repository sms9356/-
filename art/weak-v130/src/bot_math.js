/* 영수증 합계 봇: 화면의 실제 단추(.mab-b[data-i])에 PointerEvent 와 click 을 보냄.
   o = { d: 영수증 하나를 보는 초, j: 흔들림, k: 줄마다 더 걸리는 초, e: 틀릴 확률, bad: 'less'(모자란 값) | 'more'(넘는 값) | 'last'(마지막 장에서 틀림) | 'stop'(한 장 맞히고 멈춤) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.math = { good: { d: 1.6, j: .2 }, human: { d: 2.2, j: 1.1, k: 1.0, e: .07 }, bads: ['less', 'more', 'last', 'stop'], shotAt: 2.3, idle: 40 };
window.__bot.math = o => { o = o || {}; const K = window.__toegun && window.__toegun.math; if (!K) return; let was = -1, next = 0;
  const press = i => { const b = document.querySelector(`.mab-b[data-i="${i}"]`); if (!b) return; for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); b.click(); };
  (function f() { if (!window.__toegun || window.__toegun.math !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f);
    if (S.n !== was) { was = S.n; next = S.t + Math.max(.3, (o.d || 1.6) + (o.k || 0) * S.lines + (Math.random() - .5) * 2 * (o.j || 0)); return; } if (S.t < next) return;
    if (o.bad === 'stop' && S.n >= 1) return; let i = S.good; const bads = [0, 1, 2, 3].filter(k => k !== S.good), lo = bads.filter(k => S.opts[k] < S.sum), hi = bads.filter(k => S.opts[k] > S.sum);
    if (o.bad === 'less') i = (lo.length ? lo : bads)[0]; else if (o.bad === 'more') i = (hi.length ? hi : bads)[0]; else if (o.bad === 'last' && S.n === S.need - 1) i = bads[0]; else if (o.e && Math.random() < o.e) i = bads[Math.floor(Math.random() * bads.length)];
    next = S.t + 9; press(i); })(); };
