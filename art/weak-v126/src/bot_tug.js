/* 줄다리기 봇: 업무 화면(.tgw)에 PointerEvent(pointerdown)를 보냄. o = { r: 초당 연타, j: 간격 흔들림(비율), lag: 힘주기를 알아채는 데 걸리는 초, up: 힘줄 때 더하는 연타, bad: 'none'(안 누름) | 'weak'(느리게) | 'late'(버티기만 하다 시간 초과) | 'near'(승리선 앞에서 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.tug = { good: { r: 9.5, j: .1 }, human: { r: 6.4, j: .35, lag: .25, up: 1.2 }, bads: ['none', 'weak', 'late', 'near'], shotAt: 1.9, idle: 30 };
window.__bot.tug = o => { o = o || {}; const T = window.__toegun, K = T.tug; if (!K) return; const el = document.querySelector('.tgw'); let next = performance.now() + (o.wait || 250), bAt = 0; const rr = o.r * (o.lag ? .84 + Math.random() * .32 : 1);
  const hit = () => el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: 600, clientY: 400 }));
  (function f() { if (window.__toegun.tug !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); const now = performance.now(); if (o.bad === 'none') return; if (S.burst > 0) { if (!bAt) bAt = now; } else bAt = 0;
    if ((o.bad === 'late' && S.p > -.15) || (o.bad === 'near' && S.p > .72)) { next = now; return; } const r = o.bad === 'weak' ? 3 : o.bad ? 10 : rr + (bAt && now - bAt > (o.lag || 0) * 1000 ? o.up || 0 : 0);
    while (now >= next) { hit(); next += 1000 / r * (1 + (Math.random() * 2 - 1) * (o.j || 0)); if (now - next > 400) next = now; } })(); };
