/* 퇴근 준비 봇: 실제 잡기 칸(.pk-hit)에 PointerEvent 를 보내 끌어다 놓음. o = { d: 물건 사이 쉬는 초, m: 끄는 초, e: 실수 확률, bad: 'com'(회사 물건을 가방에) | 'per'(내 물건을 서랍에), after: 몇 개 맞힌 뒤 실패, stop: 몇 개에서 멈춤, miss: 빈 곳에 한 번 놓기 } */
window.__bot.pack = o => { const T = window.__toegun, A0 = T.pack; if (!A0) return; const root = document.querySelector('.pk-root'); let ph = 'wait', t0 = performance.now(), cur = null, n = 0, missed = false;
  const at = (x, y) => { const r = root.getBoundingClientRect(), k = r.width / 852; return [r.left + x * k, r.top + y * k]; };
  const ev = (el, type, x, y) => { const [X, Y] = at(x, y); el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: X, clientY: Y, button: 0, buttons: type === 'pointerup' ? 0 : 1 })); };
  const step = () => { const A = T.pack; if (!A || A !== A0) return; const S = A.st(); if (S.st !== 'play') return; const now = performance.now(), el = (now - t0) / 1000;
    if (ph === 'wait' && S.ready && S.t > .5 && el > o.d * (.7 + .6 * (cur ? cur.r : .5)) && !(o.stop != null && S.placed >= o.stop)) {
      const L = A.items(), want = o.bad && S.placed >= (o.after == null ? 3 : o.after) ? (o.bad === 'com' ? 'drawer' : 'bag') : null, I = (want && L.find(i => i.dest === want)) || L[Math.floor(Math.random() * L.length)]; if (!I) return requestAnimationFrame(step);
      const wrong = want ? true : Math.random() < (o.e || 0), dest = wrong ? (I.dest === 'bag' ? 'drawer' : 'bag') : I.dest, g = A.geo()[dest], miss = o.miss && !missed && n === 2;
      const hit = [...document.querySelectorAll('.pk-item:not(.in)')].find(e => e.querySelector('.pk-tag') && e.querySelector('.pk-tag').textContent === I.name); if (!hit) return requestAnimationFrame(step);
      if (miss) missed = true; const tx = miss ? 426 : (g.mouth.x0 + g.mouth.x1) / 2 + (Math.random() - .5) * 90, ty = miss ? 290 : g.mouth.y + 14; cur = { h: hit.querySelector('.pk-hit'), x0: I.hx, y0: I.hy, dx: I.hx - I.x, dy: I.hy - I.y, tx, ty, r: Math.random(), m: (o.m || .35) * (.8 + Math.random() * .4) }; ev(cur.h, 'pointerdown', cur.x0, cur.y0); ph = 'drag'; t0 = now; n++; }
    else if (ph === 'drag') { const u = Math.min(1, el / cur.m), e = u * u * (3 - 2 * u), x = cur.x0 + (cur.tx + cur.dx - cur.x0) * e, y = cur.y0 + (cur.ty + cur.dy - cur.y0) * e - Math.sin(u * 3.14) * 22; ev(cur.h, 'pointermove', x, y); if (u >= 1) { ev(cur.h, 'pointerup', x, y); ph = 'wait'; t0 = now; } }
    requestAnimationFrame(step); };
  requestAnimationFrame(step); };
window.__botSpec.pack = { good: { d: .12, m: .3, e: 0 }, human: { d: 1.0, m: .75, e: .02, miss: true }, bads: ['com', 'per'], shotAt: 5.2, idle: 75 };
