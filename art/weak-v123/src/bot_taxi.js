/* 빈 택시 잡기 봇: 화면 캔버스에 실제 PointerEvent 를 보냄. d = 알아보는 데 걸리는 초, e = 다른 택시를 잘못 누를 확률, bad = reserved | taken */
(() => {
  window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
  window.__bot.taxi = o => { o = Object.assign({ d: .3, e: 0 }, o); const K = window.__toegun.taxi, seen = {}, slip = {}; let first = o.after || .5;
    const press = id => { const p = K.at(id); if (!p) return; const el = K.el(), ev = { bubbles: true, cancelable: true, clientX: p[0], clientY: p[1], pointerId: 1, isPrimary: true, pointerType: 'mouse' }; el.dispatchEvent(new PointerEvent('pointermove', ev)); el.dispatchEvent(new PointerEvent('pointerdown', ev)); el.dispatchEvent(new PointerEvent('pointerup', ev)); };
    (function f() { if (window.__toegun.taxi !== K) return; const s = K.st(); if (s.st !== 'play') return;
      if (s.t > first) for (const q of s.cars) { if (q.x < 6 || q.x > 354) continue; const want = o.bad === 'reserved' ? 1 : o.bad === 'taken' ? 2 : 0; if (seen[q.id] == null) { seen[q.id] = s.t; slip[q.id] = Math.random() < o.e; } if (s.t - seen[q.id] < o.d) continue; if (q.type === want || (!o.bad && slip[q.id])) { press(q.id); return; } }
      /* 일부러 실패할 때: 그 택시가 우연히 안 나오면 하나 부름(시험 전용) */ if (o.bad && s.t > first + 1.5 && !s.cars.some(q => q.type === (o.bad === 'taken' ? 2 : 1))) K.force(o.bad === 'taken' ? 2 : 1);
      requestAnimationFrame(f); })(); };
  window.__botSpec.taxi = { good: { d: .3, e: 0, after: 2.5 }, human: { d: .75, e: .05 }, bads: ['reserved', 'taken'], shotAt: 2.4, idle: 40 };
})();
