/* 마지막 이메일 봇: 화면의 실제 단추(.emb-b[data-r] · [data-f] · [data-s])를 click 으로 누름.
   o = { d: 고르는 간격 초, j: 흔들림, e: 한 번 고를 때 틀릴 확률, bad: 'who'(다른 사람) | 'file'(다른 버전) | 'both' | 'stop'(하나만 고르고 멈춤) | 'none'(둘 다 고르고 전송 안 함) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.email = { good: { d: .85, j: .1 }, human: { d: 2.1, j: .8, e: .07 }, bads: ['who', 'file', 'both', 'stop', 'none'], shotAt: 2.05, idle: 40 };
window.__bot.email = o => { o = o || {}; const K = window.__toegun && window.__toegun.email; if (!K) return; let step = 0, next = 0; const S0 = K.st(), wait = () => Math.max(.12, (o.d || .8) + (Math.random() - .5) * 2 * (o.j || 0));
  const tap = s => { const b = document.querySelector('.emb-b' + s); if (b) { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; for (const n of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(n, { bubbles: true, clientX: x, clientY: y, pointerId: 1 })); b.click(); } }, off = (k, n) => (k + 1 + Math.floor(Math.random() * (n - 1))) % n, slip = () => o.e && Math.random() < o.e;
  const r = o.bad === 'who' || o.bad === 'both' || slip() ? off(S0.tr, 4) : S0.tr, f = o.bad === 'file' || o.bad === 'both' || slip() ? off(S0.tf, S0.nf) : S0.tf; next = S0.t + wait();
  (function g() { if (!window.__toegun || window.__toegun.email !== K) return; const S = K.st(); if (S.st !== 'play' || S.phase !== 'write') return; requestAnimationFrame(g); if (S.t < next) return;
    if (step === 0) tap(`[data-r="${r}"]`); else if (step === 1) { if (o.bad === 'stop') { step = 9; return; } tap(`[data-f="${f}"]`); } else if (step === 2) { if (o.bad === 'none') { step = 9; return; } tap('[data-s]'); } else return; step++; next = S.t + wait(); })(); };
