/* 제기차기 봇: 무대에 PointerEvent, 가끔 Space 키. h = 노리는 높이, j = 시각 흔들림(초), e = 일찍 차는 확률, bad = 실패 방법 */
(() => { window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 1.7;
  const hit = key => { if (key) { const o = { code: 'Space', key: ' ', bubbles: true, cancelable: true }; window.dispatchEvent(new KeyboardEvent('keydown', o)); window.dispatchEvent(new KeyboardEvent('keyup', o)); return; } const r = document.querySelector('.stage'), q = r.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: q.x + 420, clientY: q.y + 400 }; (r.querySelector('.jge-cv') || r).dispatchEvent(new PointerEvent('pointerdown', o)); };
  window.__bot.jegi = o => { o = Object.assign({ h: 6, j: 0, e: 0, n: 3 }, o); const T = window.__toegun, me = T.jegi; let fl = -1, off = 0, early = 0, done = 0, landed = 0, pen = 0; window.__botN = 0;
    (function f() { const K = T.jegi; if (!K || K !== me) return; requestAnimationFrame(f); const s = K.st(), now = performance.now();
      if (s.st === 'fail') { if (o.bad === 'late' && s.kind === 'none' && !landed) { landed = now; setTimeout(() => hit(0), 90); } return; } if (s.st !== 'play' || s.hold > 0) return;
      if (s.n !== fl) { fl = s.n; off = gauss() * o.j; early = Math.random() < o.e; done = 0; }
      const stop = o.bad && s.n >= o.n; if (stop) { if (o.bad === 'rise' && !done && s.vy > 40 && s.hh > 14) { done = 1; hit(0); } if (o.bad === 'early' && !done && s.vy < -45 && s.hh < 24) { done = 1; hit(0); } if (o.bad === 'time' && !pen && s.vy > 40) { pen = 1; T.state.ctx.penalty(s.left / 1000 - .42); } return; }
      if (early && s.vy < -30 && s.hh < 21 && !done) { done = 1; hit(0); window.__botN++; return; }
      if (s.vy < 0 && s.lock <= 0) { const D = s.vy * s.vy + 500 * (s.hh - o.h), t = D > 0 ? (s.vy + Math.sqrt(D)) / 250 : 0; if (t + off <= .008) { off += 9; hit(s.n % 3 === 2); window.__botN++; } } })(); };
  window.__botSpec.jegi = { good: { h: 6.2 }, human: { h: 6.6, j: .027, e: .012 }, bads: ['early', 'rise', 'late', 'none', 'time'], shotAt: 5.6, idle: 20 }; })();
