/* 프린터 봇: 화면의 부품 단추(.prb-b[data-i])에 PointerEvent 를 보냄.
   o = { d: 내 차례가 된 뒤 첫 누름까지 초, g: 누름 사이 초, j: 흔들림(±초), e: 하나마다 헷갈릴 확률, bad: 'first'(첫 번째에서 틀림) | 'mid'(가운데) | 'last'(마지막에서 틀림) | 'stop'(두 개 누르고 멈춤) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.printer = { good: { d: .6, g: .42, j: .05 }, human: { d: 1.0, g: .75, j: .3, e: .05 }, bads: ['first', 'mid', 'last', 'stop'], shotAt: 5.1, idle: 25 };
window.__bot.printer = o => { o = o || {}; const K = window.__toegun && window.__toegun.printer; if (!K) return; let next = o.d == null ? .6 : o.d, was = -1;
  const press = i => { const b = document.querySelector(`.prb-b[data-i="${i}"]`); if (!b) return; for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); };
  (function f() { if (!window.__toegun || window.__toegun.printer !== K) return; const S = K.st(); if (S.st === 'won' || S.st === 'fail') return; requestAnimationFrame(f); if (S.st !== 'play' || S.playT < next) return;
    if (o.bad === 'stop' && S.pos >= 2) return; const at = { first: 0, mid: S.len >> 1, last: S.len - 1 }[o.bad]; let i = S.seq[S.pos]; if (at === S.pos || o.e && Math.random() < o.e) i = (i + 1 + Math.floor(Math.random() * 3)) % 4;
    next = S.playT + Math.max(.12, (o.g || .42) + (Math.random() - .5) * 2 * (o.j || 0)); press(i); })(); };
