/* 지력상사 차량 퇴근 봇. o = { d: 반응이 늦는 초, e: 더 늦게 보거나 놓칠 확률, bad: 'veh' | 'side' | 'cone' | 'bar' | 'hole' | 'box' | 'snow'(그 종류에 일부러 부딪힘) | 'late'(시험용으로 남은 시간을 깎음) | 'stay' }
   입력은 캔버스 왼쪽/오른쪽 절반에 PointerEvent */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.kick = { good: {}, human: { d: .26, e: .16 }, bads: ['veh', 'side', 'cone', 'bar', 'hole', 'box', 'snow', 'late'], shotAt: 4.6, idle: 20 };
window.__bot.kick = o => { o = o || {}; const T = window.__toegun, K = T.kick, cv = document.querySelector('.kkw-cv'); if (!K || !cv) return; const HY = 196;
  const tap = d => { const r = cv.getBoundingClientRect(), ev = t => cv.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: 1, clientX: r.left + r.width * (d < 0 ? .17 : .83), clientY: r.top + r.height * .95 })); ev('pointerdown'); ev('pointerup'); };
  let next = 0, pend = null, cut = 0, last = -9;
  (function f() { if (window.__toegun.kick !== K) return; const s = K.st(); if (s.st !== 'play') return; requestAnimationFrame(f); const now = performance.now() / 1000, I = K.info(); if (o.bad === 'stay') return;
    if (pend && now >= pend.at) { const a = K.advise(); if (a || Math.random() < .3) { tap(a || pend.a); last = now; } pend = null; }
    if (o.bad === 'late' && s.t > 5.2 && !cut) { cut = 1; const c = T.state.ctx, L = c.limit - c.elapsed(); if (L > 900) c.penalty(L / 1000 - .7); }
    if (o.bad === 'side' && s.t > 2) { const L = K.course().objs.filter(q => q.v != null).map(q => ({ l: q.l, y: HY - q.D0 + q.r * I.S })).find(q => Math.abs(q.l - s.lane) === 1 && q.y > HY - 14 && q.y < HY + 12); if (L && now - last > .3) { tap(L.l - s.lane); last = now; return; } }
    else if (o.bad && o.bad !== 'late') { const g = K.find(o.bad); if (g && g.y > -30) { if (g.l !== s.lane && now - last > .23) { tap(Math.sign(g.l - s.lane)); last = now; } return; } }
    if (o.thrill) { const g = K.threat(); if (!g || g.l !== s.lane || g.y < HY - 128 || now - last < .16) return; const a = K.advise() || (s.lane > 1 ? -1 : 1); tap(a); last = now; return; }
    if (now < next || pend) return; next = now + .08 + Math.random() * .04; if (now - last < .16) return; const a = K.advise(); if (!a) return;
    if (!o.d) { tap(a); last = now; } else pend = { a, at: now + o.d * (.8 + Math.random() * .5) + (Math.random() < (o.e || 0) ? .3 : 0) }; })(); };
