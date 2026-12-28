/* 인물 찾기 봇: 캔버스에 PointerEvent 를 보냄(시험 연결의 spotOf 로 사람의 화면 좌표를 얻음)
   o = { d: 라운드마다 찾는 데 걸리는 초, j: 흔들림(정규분포 초), e: 라운드마다 잘못 누를 확률,
         bad: 'wrong'(처음부터 다른 사람만 누름) | 'wrong2'(두 명 찾은 뒤 다른 사람을 누름) | 'late'(두 명 찾고 가만히 있음) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.spot = { good: { d: 1.9, j: 0, e: 0 }, human: { d: 8.6, j: 2.6, e: .14 }, bads: ['wrong', 'wrong2', 'late'], shotAt: 1.4, idle: 75 };
window.__bot.spot = o => { o = o || {}; const K = window.__toegun.spot; if (!K) return; const cv = document.querySelector('.sp-cv'), N = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const hit = p => cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: p[0], clientY: p[1] }));
  let rd = -1, at = 0, badAt = 0, last = 0;
  (function f() { if (window.__toegun.spot !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (S.phase !== 'play') return; const I = K.info();
    if (I.round !== rd) { rd = I.round; at = Math.max(.7, (o.d || 2) + (o.j || 0) * N()); badAt = o.e && Math.random() < o.e ? at * .55 : 0; }
    const w = o.bad === 'wrong' || (o.bad === 'wrong2' && I.found >= 2); if (w) { if (I.rt > .9 && S.t - last > .9) { const p = K.spotOf('other'); if (p) { last = S.t; hit(p); } } return; } if (o.bad === 'late' && I.found >= 2) return;
    if (badAt && I.rt >= badAt) { badAt = 0; const p = K.spotOf('other'); if (p) hit(p); return; }
    if (I.rt >= at) { const p = K.spotOf('target'); if (p) hit(p); } })(); };
