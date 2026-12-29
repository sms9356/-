/* 회전문 봇: 화면의 실제 단추(.rvb-b)에 PointerEvent 와 click 을 보냄.
   o = { d: 초록불이 켜진 뒤 반응 초, j: 흔들림, e: 빨간불에 누를 확률, bad: 'early'(초록불 직전) | 'late'(꺼진 직후) | 'third'(마지막 문에서 부딪힘) | 'stop'(한 문만 지나고 멈춤) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.revolve = { good: { d: .06, j: .02 }, human: { d: .2, j: .09, e: .05 }, bads: ['early', 'late', 'third', 'stop'], shotAt: 1.4, idle: 30 };
window.__bot.revolve = o => { o = o || {}; const K = window.__toegun && window.__toegun.revolve; if (!K) return; const H = Math.PI / 2; let open = null, wait = 0, was = null, seen = 0;
  const press = () => { const b = document.querySelector('.rvb-b'); if (!b) return; for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); };
  (function f() { if (!window.__toegun || window.__toegun.revolve !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (S.go >= 0 || S.pan >= 0 || S.t < .35) { was = null; open = null; return; }
    const bad = o.bad === 'third' ? (S.n === S.need - 1 ? 'early' : null) : o.bad; if (bad === 'stop' && S.n >= 1) return;
    if (bad === 'early' && S.blocked && S.past != null && S.past < .4 && S.past > .26) return press(); if (bad === 'late' && S.blocked && S.past != null && S.past > H - .38 && S.past < H - .2) return press(); if (bad === 'early' || bad === 'late') return;
    if (was === true && !S.blocked) { open = S.t; wait = Math.max(0, (o.d || 0) + (Math.random() - .5) * 2 * (o.j || 0)); seen++; } if (was === false && S.blocked) { open = null; if (o.e && Math.random() < o.e) { was = S.blocked; return press(); } } was = S.blocked;
    if (open != null && S.t - open >= wait) { open = null; press(); } })(); };
