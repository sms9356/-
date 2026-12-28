/* 토너 흔들기 봇: 실제 화면에 pointermove(좌우로 끄는 마우스) 또는 방향키 이벤트를 보냄
   o = { mode: 'key'|'mouse', ms: 방향 바꾸는 간격, amp: 마우스 한 번 폭(px), e: 한 박자 놓칠 확률, d: 처음 뜸(초), bad: 'idle'(안 흔듦) | 'slow'(계속 느리게) | 'stop'(잘 가다 멈췄다가 느리게) | 'late'(거의 다 채우고 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__bot.shake = o => { o = o || {}; const K = () => window.__toegun.shake, el = document.querySelector('.tnr'), id0 = K(); let d = 1, next = o.d || .15, miss = 0, stopAt = null;
  const key = v => dispatchEvent(new KeyboardEvent('keydown', { code: v > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true, cancelable: true }));
  const move = fx => { const r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * fx, clientY: r.top + r.height * .7, bubbles: true, pointerId: 1, pointerType: 'mouse' })); };
  let px = .42, last = performance.now(), ph = 0; const tick = now => { const k = K(); if (!k || k !== id0 || k.st().st !== 'play') return; requestAnimationFrame(tick); const S = k.st(), dt = Math.min(.05, (now - last) / 1000); last = now; if (o.bad === 'idle') return;
    let ms = o.ms || 130; if (o.bad === 'slow') ms = 330; if (o.bad === 'stop') { if (stopAt == null && S.gauge > 62) stopAt = S.t; if (stopAt != null) { if (S.t - stopAt < 2.2) return; ms = 420; } } if (o.bad === 'late') { if (S.gauge > 90) return; ms = 200; }
    if (o.mode === 'mouse' && !o.bad) { if (S.t < (o.d || .15)) return; ph += dt * 1000 / ms * Math.PI; if (o.e && Math.random() < o.e * dt * 4) miss = S.t + .35; if (S.t < miss) return; px = .42 + Math.sin(ph) * (o.amp || 60) / 852 / 2; move(px); return; }
    if (S.t >= next) { next = Math.max(next + ms / 1000, S.t); if (o.e && Math.random() < o.e) return; d = -d; key(d); } }; requestAnimationFrame(tick); };
window.__botSpec.shake = { good: { mode: 'key', ms: 115 }, human: { mode: 'key', ms: 205, e: .12, d: .5 }, bads: ['idle', 'slow', 'stop', 'late'], shotAt: 1.9, idle: 16 };
