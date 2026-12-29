/* 엘리베이터 봇: 화면의 호출 단추(.evb-b)에 PointerEvent 를 보냄.
   o = { d: 처음 지켜보는 초, j: 누르는 때의 흔들림(초, ±), e: 엉뚱한 층에서 누를 확률, bad: 'early'(조금 일찍) | 'late'(조금 늦게) | 'far'(먼 층에서 누름) | 'farlate'(지나친 뒤 한참) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.elevator = { good: { d: 1.2, j: 0 }, human: { d: 1.6, j: .17, e: .06 }, bads: ['early', 'late', 'far', 'farlate'], shotAt: 1.1, idle: 25 };
window.__bot.elevator = o => { o = o || {}; const K = window.__toegun && window.__toegun.elevator; if (!K) return; let off = null, tgt = 0, done = false; const J = o.j || 0;
  const press = () => { done = true; const b = document.querySelector('.evb-b'); if (!b) return; for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); };
  const wrong = o.e && Math.random() < o.e;
  (function f() { if (!window.__toegun || window.__toegun.elevator !== K || done) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (S.t < (o.d == null ? 1.2 : o.d)) return;
    const d = (S.myRow - S.pos) * S.dir;   /* 내 층까지 남은 층(+ 다가오는 중) */
    if (o.bad === 'early') { if (d > .5 && d < .85) press(); return; } if (o.bad === 'late') { if (d < -.5 && d > -.95) press(); return; } if (o.bad === 'far') { if (d > 2.1 && d < 2.8) press(); return; } if (o.bad === 'farlate') { if (d < -1.9 && d > -2.6) press(); return; }
    if (off == null) off = (Math.random() + Math.random() - 1) * J; if (wrong && d > 1 && d < 1.4) return press(); const s = d / S.v; if (s > -.4 && s <= off + .012 && s > off - .12) press(); })(); };
