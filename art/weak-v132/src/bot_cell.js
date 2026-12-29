/* 엑셀 좌표 봇: 화면의 실제 단추(.clb-b[data-c][data-r])에 PointerEvent 와 click 을 보냄.
   o = { d: 칸 하나를 찾는 초, j: 흔들림, e: 옆 칸을 누를 확률, bad: 'col'(열만 틀림) | 'row'(행만 틀림) | 'both'(둘 다) | 'last'(마지막 칸에서) | 'stop'(두 칸 찾고 멈춤) | 'zero'(하나도 안 누름) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.cell = { good: { d: .9, j: .1 }, human: { d: 2.3, j: .9, e: .05 }, bads: ['col', 'row', 'both', 'last', 'stop'], shotAt: 2.15, idle: 40 };
window.__bot.cell = o => { o = o || {}; const K = window.__toegun && window.__toegun.cell; if (!K) return; let was = -1, next = 0;
  const press = (k, r) => { const b = document.querySelector(`.clb-b[data-c="${k}"][data-r="${r}"]`); if (!b) return; for (const e of ['pointerenter', 'pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: e !== 'pointerenter', cancelable: true, pointerId: 1, isPrimary: true })); b.click(); };
  (function f() { if (!window.__toegun || window.__toegun.cell !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f);
    if (S.n !== was) { was = S.n; next = S.t + Math.max(.35, (o.d || .9) + (Math.random() - .5) * 2 * (o.j || 0)); return; } if (S.t < next || S.mov < .3) return;
    if (o.bad === 'zero' || o.bad === 'stop' && S.n >= 2) return; let { vc: k, vr: r } = S; const off = (v, d) => (v + d + 8) % 8;
    if (o.bad === 'col' || o.bad === 'both') k = off(k, 3); if (o.bad === 'row' || o.bad === 'both') r = off(r, 2); if (o.bad === 'last' && S.n === S.need - 1) k = k ? k - 1 : 1; if (o.e && Math.random() < o.e) k = k ? k - 1 : 1;
    next = S.t + 9; press(k, r); })(); };
