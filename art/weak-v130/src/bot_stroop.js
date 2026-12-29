/* 색깔 지시 봇: 새 종이가 뜬 뒤 d 초쯤 있다가 지시에 맞는 통(화면의 실제 단추 .spb-b[data-s])을 누름.
   o = { d: 반응 초, j: 흔들림, e: 실수 확률(지시를 거꾸로 읽음), bad: 'other'(글자 뜻/잉크 색을 바꿔 고름) | 'none'(글자에도 잉크에도 없는 색) | 'late'(네 장째에서 거꾸로) | 'stop'(두 장 맞히고 멈춤 → 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.stroop = { good: { d: .75, j: .1 }, human: { d: 1.45, j: .6, e: .07 }, bads: ['other', 'none', 'late', 'stop'], shotAt: 3.3, idle: 30 };
window.__bot.stroop = o => { o = o || {}; const K = window.__toegun && window.__toegun.stroop; if (!K) return; let was = -1, at = 0;
  const press = k => { const b = document.querySelector(`.spb-b[data-s="${k}"]`); if (!b) return; for (const y of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(y, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, button: 0 })); b.click(); };
  (function f() { if (!window.__toegun || window.__toegun.stroop !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f);
    if (S.n !== was) { was = S.n; at = S.t + Math.max(.12, (o.d || .7) + (Math.random() - .5) * 2 * (o.j || 0)); return; } if (S.t < at) return;
    if (o.bad === 'stop' && S.n >= 2) return; let c = S.ans; const flip = S.byInk ? S.word : S.ink; if (o.bad === 'other' && S.n === 1 || o.bad === 'late' && S.n === 3 || o.e && Math.random() < o.e) c = flip; if (o.bad === 'none' && S.n === 0) c = [0, 1, 2, 3].find(q => q !== S.word && q !== S.ink);
    press(S.ord.indexOf(c)); at = S.t + 9; })(); };
