/* 퇴근길 전화 봇: 실제 캔버스에 pointerdown 을 보냄. o = { d: 전화가 온 뒤 누르기까지 초, e: 잘못 누를 확률, bad: 'co'(회사 전화를 받음) | 'ad'(광고 전화를 받음) | 'rej'(받을 전화를 거절) | 'miss'(받을 전화를 놓침) | 'slow'(벨이 끊기기 직전에만 눌러 제한 시간 초과), after: 몇 통 맞힌 뒤부터 실패 } */
window.__botSpec = window.__botSpec || {}; window.__bot = window.__bot || {};
window.__botSpec.ring = { good: { d: .3, e: 0 }, human: { d: .85, e: .012 }, bads: ['co', 'ad', 'rej', 'miss', 'slow'], shotAt: 3.2, idle: 30 };
window.__bot.ring = o => { o = o || {}; const K = window.__toegun.ring; if (!K) return; let at = -1, sn = -1, r = 1;
  const tap = i => { const cv = document.querySelector('.stage canvas.rc-cv'), [x, y] = K.client(i); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: x, clientY: y })); };
  (function f() { if (window.__toegun.ring !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (S.t < .45) return; const I = K.info(); if (I.lock || !I.cur) return; const now = performance.now() / 1000; if (sn !== I.n) { sn = I.n; at = now; r = o.e ? .6 + Math.random() * .9 : 1; }
    const w = K.yesIndex(), ok = I.cur.good ? w : 1 - w, go = I.n >= (o.after == null ? 4 : o.after); if (o.bad === 'slow') { if (I.left < .22 && I.cur.good) tap(ok); return; }
    if (now - at < (o.d || .3) * r) return;
    if (go && o.bad) { if ((o.bad === 'co' || o.bad === 'ad') && I.cur.kind === o.bad) return tap(w); if (o.bad === 'rej' && I.cur.good) return tap(1 - w); if (o.bad === 'miss' && I.cur.good) return; }
    tap(o.e && Math.random() < o.e ? 1 - ok : ok); })(); };
