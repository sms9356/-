/* 우산 의전 봇: 화면의 캔버스에 PointerEvent(pointermove)를 보내 우산을 옮김(키로도 가능)
   o = { d: 반응이 늦는 초, n: 손 떨림(칸), e: 1초마다 한눈팔 확률, key: 1이면 ← → 키로, bad: 'idle'(안 움직임) | 'behind'(뒤처짐) | 'ahead'(앞서감) | 'gust'(바람을 무시하고 가장자리로) | 'late'(잘 씌우지만 시간을 빼앗김 → 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.rain = { good: { d: .03, n: 0, e: 0 }, human: { d: .24, n: 3.2, e: .16 }, bads: ['idle', 'behind', 'ahead', 'gust', 'late'], shotAt: 3.6, idle: 40 };
window.__bot.rain = o => { o = o || {}; const T = window.__toegun, K = T.rain, cv = document.querySelector('.umb-cv'); if (!K || !cv) return; const H = []; let off = 0, offT = 0, gaze = 0, late = 0; const held = {};
  const key = (code, on) => { if (!!held[code] === on) return; held[code] = on; window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true })); };
  const move = u => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: r.left + Math.max(0, Math.min(212.9, u)) / 213 * r.width, clientY: r.top + r.height * .6 })); };
  let last = performance.now(); (function f() { if (window.__toegun.rain !== K) return; const S = K.st(); if (S.st !== 'play') { key('ArrowLeft', false); key('ArrowRight', false); return; } requestAnimationFrame(f); const now = performance.now(), dt = (now - last) / 1000; last = now; H.push([now, S]); while (H.length > 2 && H[1][0] < now - (o.d || 0) * 1000) H.shift(); const P = H[0][1];
    if (o.bad === 'idle') return; if (o.bad === 'late' && !late && S.t > 2.4) { late = 1; const c = T.state.ctx, L = c.limit - c.elapsed(); if (L > 900) c.penalty(L / 1000 - .8); }
    if (gaze > 0) { gaze -= dt; return; } if (o.e && Math.random() < o.e * dt) { gaze = .35 + Math.random() * .4; return; } offT -= dt; if (offT <= 0) { offT = .3 + Math.random() * .3; off = (o.n || 0) * (Math.random() * 2 - 1); }
    let u = P.bx + 4 - P.shift + off; if (o.bad === 'behind') u -= Math.min(26, S.t * 22); if (o.bad === 'ahead') u += Math.min(26, S.t * 22); if (o.bad === 'gust') u = S.bx + 4 + (S.wind >= 0 ? 9.5 : -9.5);
    if (o.key) { const d = u - S.ux; key('ArrowRight', d > 2); key('ArrowLeft', d < -2); } else move(u); })(); };
