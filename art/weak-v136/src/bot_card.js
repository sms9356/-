/* 사원증 찾기 봇: 진짜 포인터로 서류를 책상 밖으로 끌어 치우고 카드를 집음. o = { n: 끄는 프레임, gap: 쉬는 초, x: 헛손질할 서류 수, e: 남의 카드 집을 확률, bad: 'wrong' | 'slow' } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.card = { good: { n: 7, gap: .05, x: 0 }, human: { n: 11, gap: .32, x: 5, e: .05 }, bads: ['wrong', 'slow'], shotAt: 2.5, idle: 40 };
window.__bot.card = o => { o = o || {}; const K = window.__toegun && window.__toegun.card; if (!K) return; const cv = document.querySelector('.cdb-cv'); let due = .5, dr = null, extra = o.x || 0, want = null;
  const ev = (ty, x, y) => { const r = cv.getBoundingClientRect(), q = r.width / 852; cv.dispatchEvent(new PointerEvent(ty, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.left + x * q, clientY: r.top + y * q })); };
  (function f() { if (!window.__toegun || window.__toegun.card !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (S.t < due) return;
    if (dr) { dr.i++; const u = dr.i / o.n; if (u <= 1) ev('pointermove', dr.x + (dr.tx - dr.x) * u, dr.y + (dr.ty - dr.y) * u); else { ev('pointerup', dr.tx, dr.ty); dr = null; due = S.t + o.gap; } return; }
    if (o.bad === 'slow' && S.gone >= 5) return; if (!want) want = o.bad === 'wrong' || o.e && Math.random() < o.e ? S.cards.find(k => !k.ok) : S.cards.find(k => k.ok); const cx = want.x + want.w / 2, cy = want.y + want.h / 2; let p = [cx, cy];
    if (extra > 0 && S.sheets.length) { const s = S.sheets[Math.floor(Math.random() * S.sheets.length)]; p = [s.x, s.y]; extra--; } if (K.hit(p[0], p[1]) === 'sheet') { dr = { x: p[0], y: p[1], i: 0, tx: p[0] < 424 ? 20 : 838, ty: p[1] + (Math.random() - .5) * 60 }; ev('pointerdown', p[0], p[1]); return; }
    if (o.bad === 'slow') { extra = 1; return; } if (p[0] === cx) { ev('pointerdown', cx, cy); ev('pointerup', cx, cy); due = S.t + .4; } })(); };
