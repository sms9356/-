/* 비상계단 봇: 화면 단추(PointerEvent)와 키보드(KeyboardEvent)를 번갈아 씀. d = 한 칸 간격(초), e = 틀릴 확률, bad = 실패 방법 */
(() => { window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
  const go = (d, key) => { if (key) { const code = d < 0 ? 'ArrowLeft' : 'ArrowRight'; document.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true, cancelable: true })); document.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); return; }
    const b = document.querySelectorAll('.sr-btn')[d < 0 ? 0 : 1], q = b.getBoundingClientRect(), o = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: q.x + q.width / 2, clientY: q.y + q.height / 2 }; b.dispatchEvent(new PointerEvent('pointerdown', o)); b.dispatchEvent(new PointerEvent('pointerup', o)); };
  window.__bot.stairs = o => { o = Object.assign({ d: .12, e: 0 }, o); const T = window.__toegun; let n = 0, next = 0, key = T.stairs; window.__botN = 0;
    (function f() { const K = T.stairs; if (!K || K !== key) return; const s = K.st(); if (s.st !== 'play') return; requestAnimationFrame(f); if (!s.ready || s.t < .45) return; const now = performance.now(), D = K.dirs(); if (!next) next = now;
      if (now < next || n >= D.length) return; next = Math.max(now - 30, next) + o.d * 1000 * (o.j ? 1 - o.j + Math.random() * o.j * 2.6 : 1);
      if (o.bad === 'slow' && n >= 14) return; let d = D[n]; if ((o.bad === 'early' && n === 4) || (o.bad === 'near' && n === D.length - 5) || Math.random() < o.e) d = -d; go(d, !o.mouse && n % 2); n++; window.__botN = n; })(); };
  window.__botSpec.stairs = { good: { d: .16 }, human: { d: .29, j: .45, e: .012 }, bads: ['early', 'near', 'slow'], shotAt: 2.9, idle: 30 }; })();
