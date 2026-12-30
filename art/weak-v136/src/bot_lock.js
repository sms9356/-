/* 캐비닛 자물쇠 봇: 실제 ▲▼ 와 “열기” 단추를 누름. o = { d: 누르는 간격, w: 외운 뒤 기다림, e: 한 자리 틀릴 확률, bad: 'wrong' | 'slow' } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.lock = { good: { d: .1, w: .6 }, human: { d: .3, w: 2.2, e: .05 }, bads: ['wrong', 'slow'], shotAt: 4, idle: 40 };
window.__bot.lock = o => { o = o || {}; const K = window.__toegun && window.__toegun.lock; if (!K) return; let due = o.w || .6, want = null;
  (function f() { if (!window.__toegun || window.__toegun.lock !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (!want) want = S.code.map((v, i) => o.bad === 'wrong' && i === 1 || o.e && Math.random() < o.e ? (v + 1) % 10 : v); if (S.t < due) return; due = S.t + (o.d || .1); const i = want.findIndex((v, k) => v !== S.cur[k]);
    if (i < 0) { if (o.bad !== 'slow') document.querySelector('.lkb-go').click(); return; } const d = (want[i] - S.cur[i] + 10) % 10; document.querySelector(`.lkb-ar[data-i="${i}"][data-d="${d <= 5 ? 1 : -1}"]`).click(); })(); };
