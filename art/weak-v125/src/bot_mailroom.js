/* 우편 분류 봇: 실제 방향 단추(.ms-arr)에 pointerdown. d = 봉투를 읽고 누르기까지 초, sd = 흔들림, e = 실수 확률, bad = 일부러 실패(wrong 첫 통부터 · late 6번째에서 · last 마지막 통 · time 4통 뒤 멈춤 · near 두 통 남기고 멈춤) */
window.__botSpec = window.__botSpec || {}; window.__bot = window.__bot || {};
window.__botSpec.mailroom = { good: { d: .34 }, human: { d: .78, sd: .16, e: .015 }, bads: ['wrong', 'late', 'last', 'time', 'near'], shotAt: 3.2, idle: 40 };
window.__bot.mailroom = o => { o = o || {}; const K = window.__toegun.mailroom; let id = null, at = 0, k = 0; const G = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const press = i => document.querySelectorAll('.ms-arr')[i].dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, button: 0 }));
  (function f() { if (window.__toegun.mailroom !== K) return; requestAnimationFrame(f); const S = K.st(); if (S.st !== 'play') return; const q = K.cur(), now = performance.now() / 1000; if (!q) return;
    if (k !== S.n + 1) { k = S.n + 1; at = now + Math.max(.2, o.d + G() * (o.sd || 0)); }
    if (now < at || !q.open) return; if (o.bad === 'time' && S.n >= 4 || o.bad === 'near' && S.n >= S.need - 2) return;
    let d = q.dept; if (o.e && Math.random() < o.e) d = (d + 1 + Math.floor(Math.random() * 2)) % 3; if (o.bad === 'wrong' || o.bad === 'late' && S.n >= 5 || o.bad === 'last' && S.n >= S.need - 1) d = (d + (o.bad === 'late' ? 2 : 1)) % 3;
    press(d); at = now + 9; })(); };
