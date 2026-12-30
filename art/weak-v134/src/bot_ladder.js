/* 사다리 타기 봇: 화면의 실제 단추(.ldb-b[data-k])를 누름. o = { d: 고르는 초, e: 아무거나 고를 확률, bad: 'pick'(야근 줄을 고름) | 'idle'(고르지 않음) }. 덧긋기 · 바꿔치기는 결과를 미리 알 수 없음 */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.ladder = { good: { d: 1.5 }, human: { d: 2.4, e: 1 }, bads: ['pick', 'idle'], shotAt: 3, idle: 30 };
window.__bot.ladder = o => { o = o || {}; const K = window.__toegun && window.__toegun.ladder; if (!K) return;
  (function f() { if (!window.__toegun || window.__toegun.ladder !== K) return; const S = K.st(); if (S.st !== 'pick') return; requestAnimationFrame(f); if (o.bad === 'idle' || S.t < (o.d || 1.5)) return; const ks = S.ends.map((e, k) => [k, S.bad[e]]).filter(x => o.e ? !(S.tip === x[0]) : x[1] === (o.bad === 'pick')).map(x => x[0]), k = ks[Math.floor(Math.random() * ks.length)], b = document.querySelector(`.ldb-b[data-k="${k}"]`); b && b.click(); })(); };
