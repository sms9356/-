/* 야근 지시 봇: 화면의 실제 단추(.trb-b[data-n])에 PointerEvent 와 click 을 보냄.
   o = { d: 쪽지가 보인 뒤 누르기까지 초, j: 흔들림, e: 다른 마감을 잘못 누를 확률(쪽지마다), m: 못 볼 확률, bad: 'wrong'(다른 마감 누름) | 'miss'(오늘 마감을 그냥 둠) | 'late'(세 건 처리하고 마지막을 놓침) | 'tag:오늘 회식'(그 글자가 나오면 누름) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.triage = { good: { d: .9, j: .2 }, human: { d: 1.5, j: .7, e: .035, m: .03 }, bads: ['wrong', 'miss', 'late'], shotAt: 5.2, idle: 40 };
window.__bot.triage = o => { o = o || {}; const K = window.__toegun && window.__toegun.triage; if (!K) return; const due = {};
  const press = n => { const b = document.querySelector(`.trb-b[data-n="${n}"]`); if (!b) return; for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); b.click(); };
  (function f() { if (!window.__toegun || window.__toegun.triage !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f);
    for (const k of S.cards) { if (k.y < 24) continue; if (!(k.n in due)) { let on = k.must; if (o.bad === 'miss') on = false; if (o.bad === 'late' && S.got >= 3) on = false; if (o.bad === 'wrong' && !k.must) on = true; if (o.bad && o.bad.startsWith('tag:') && k.tag === o.bad.slice(4)) on = true; if (!k.must && o.e && Math.random() < o.e) on = true; if (k.must && o.m && Math.random() < o.m) on = false; due[k.n] = on ? S.t + Math.max(.12, (o.d == null ? .9 : o.d) + (Math.random() - .5) * 2 * (o.j || 0)) : 1e9; }
      if (o.bad === 'late' && S.got >= 3 && k.must) continue; if (S.t >= due[k.n]) { due[k.n] = 1e9; press(k.n); return; } } })(); };
