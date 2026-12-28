/* 결재 순서 봇: 캔버스에 실제 PointerEvent 를 보냄. 다음 번호는 st().next(사람이라면 눈으로 찾는 값)
   o = { d: 서류 하나를 찾는 데 걸리는 초(가운데값), j: 흔들림 비율, e: 한 장마다 두 번째로 작은 번호를 누를 확률,
         bad: 'wrong'(6장 찍고 틀림) | 'first'(첫 장부터 틀림) | 'nearend'(한 장 남기 전에 틀림) | 'slow'(찍다 말고 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.order = { good: { d: .42, j: .3, e: 0 }, human: { d: 2.35, j: .55, e: .016 }, bads: ['wrong', 'first', 'nearend', 'slow'], shotAt: 5.2, idle: 90 };
window.__bot.order = o => { o = o || {}; const K = window.__toegun.order; if (!K) return; const cv = document.querySelector('.oq-cv');
  const wait = n => { const r = Math.random(); return o.d * (1 + (r - .5) * 2 * (o.j || 0)) * (o.d > 1 ? .45 + 1.1 * (n / 20) : 1); };
  const hit = num => { const p = K.pos(num); if (!p) return; const [x, y] = K.xy(p[0] + (Math.random() - .5) * 26, p[1] + (Math.random() - .3) * 34), ev = { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: x, clientY: y }; cv.dispatchEvent(new PointerEvent('pointermove', ev)); cv.dispatchEvent(new PointerEvent('pointerdown', ev)); };
  const I0 = K.info(); let next = .35 + wait(I0.need); const tick = () => { if (window.__toegun.order !== K) return; const s = K.st(); if (s.st !== 'play') return; requestAnimationFrame(tick); if (s.t < next || s.idx >= s.need) return; const left = s.need - s.idx, I = K.info();
    if (o.bad === 'slow' && s.idx >= Math.round(s.need * .8)) return; const bad = o.bad === 'first' || o.bad === 'wrong' && s.idx === 6 || o.bad === 'nearend' && left === 2 || o.e && left > 1 && Math.random() < o.e; const k = o.bad === 'wrong' ? 5 : 1;
    hit(bad ? I.sorted[Math.min(s.need - 1, s.idx + k)] : s.next); next = s.t + wait(left); }; requestAnimationFrame(tick); };
