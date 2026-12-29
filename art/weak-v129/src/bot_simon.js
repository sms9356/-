/* 지시 복창 봇: 다 부른 뒤(ready) 외운 순서대로 화면의 실제 단추(.smb-b[data-k])에 pointerdown 을 보냄.
   o = { d: 누르는 간격 초, j: 간격 흔들림, e: 한 번 누를 때 틀릴 확률, bad: 'first'(첫 지시부터 틀림) | 'mid'(가운데) | 'last'(마지막) | 'stop'(둘 맞히고 멈춤 → 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.simon = { good: { d: .42, j: .06 }, human: { d: .75, j: .3, e: .07 }, bads: ['first', 'mid', 'last', 'stop'], shotAt: 4.15, idle: 22 };
window.__bot.simon = o => { o = o || {}; const K = window.__toegun && window.__toegun.simon; if (!K) return; let next = 0, was = -1;
  const press = k => { const b = document.querySelector(`.smb-b[data-k="${k}"]`); if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0 })); };
  (function f() { if (!window.__toegun || window.__toegun.simon !== K) return; const S = K.st(); if (S.st === 'won' || S.st === 'fail') return; requestAnimationFrame(f); if (S.st !== 'play') return;
    if (S.i !== was) { was = S.i; next = S.t + (S.i ? 0 : .12) + Math.max(.08, (o.d || .4) + (Math.random() - .5) * 2 * (o.j || 0)); return; } if (S.t < next) return;
    let k = S.seq[S.i]; const at = { first: 0, mid: 2, last: S.n - 1 }[o.bad]; if (o.bad === 'stop' && S.i >= 2) return; if (S.i === at || (o.e && Math.random() < o.e)) k = (k + 1 + Math.floor(Math.random() * 3)) % 4; press(k); next = S.t + 9; })(); };
