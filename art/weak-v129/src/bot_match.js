/* 명함 짝 맞추기 봇: 실제 단추(.mtb-b)에 pointerdown · click 을 보냄. 뒤집어 본 카드만 기억한다(펼쳐진 카드의 sid 만 읽음)
   o = { d: 한 장마다 뜸들이는 초, e: 기억이 어긋날 확률, tr: 바뀐 두 장을 따라갈 확률, lucky: 처음부터 답을 앎(연속 맞히기 그림용), bad: 'none'(안 누름) | 'some'(세 쌍 뒤 멈춤) | 'one'(한 쌍 남기고 멈춤) | 'wrong'(틀리기만) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.match = { good: { d: .28, e: 0, tr: 1 }, human: { d: .75, e: .16, tr: .6 }, bads: ['none', 'some', 'one', 'wrong'], shotAt: 5, idle: 70 };
window.__bot.match = o => { o = o || {}; const T = window.__toegun, K = T.match; if (!K) return; let mem = {}, at = performance.now() / 1000 + .5, first = -1, swp = 0, cut = 0;
  const press = p => { const b = document.querySelector(`.mtb-b[data-p="${p}"]`), r = b.getBoundingClientRect(), a = { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, a)); b.dispatchEvent(new MouseEvent('click', a)); };
  (function f() { if (window.__toegun.match !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); const now = performance.now() / 1000; S.cards.forEach((k, i) => { if (k.up) mem[i] = k.sid; });
    if (S.swaps !== swp && !S.swapping) { swp = S.swaps; if (Math.random() < (o.tr == null ? 1 : o.tr)) for (const i in mem) if (!S.cards[i].ok) mem[i] = S.cards[i].sid; }
    if (S.t < .45 || S.lock || now < at) return; const L = 6 - S.left, rest = S.cards.map((k, i) => k.ok || k.up ? -1 : i).filter(i => i >= 0), stop = o.bad === 'none' || (o.bad === 'some' && L >= 3) || (o.bad === 'one' && L >= 5) || (o.bad === 'wrong' && S.flips >= 10);
    if (stop) { if (!cut && S.t > 1.4 && !S.fly) { cut = 1; const c = T.state.ctx, r = c.limit - c.elapsed(); if (r > 900) c.penalty(r / 1000 - .7); } return; } if (!rest.length) return;
    const see = i => o.lucky || (o.bad && o.bad !== 'wrong') || o.bad === 'wrong' ? S.cards[i].sid : (mem[i] && Math.random() >= (o.e || 0) ? mem[i] : null), up = S.cards.findIndex(k => k.up && !k.ok); let p = -1;
    if (up < 0) { const g = {}; for (const i of rest) { const s = see(i); if (s) (g[s] = g[s] || []).push(i); } const pr = Object.values(g).find(a => a.length > 1); const un = rest.filter(i => !mem[i]); p = pr && o.bad !== 'wrong' ? pr[0] : (un.length ? un : rest)[Math.floor(Math.random() * (un.length || rest.length))]; }
    else { const s = S.cards[up].sid, m = o.bad === 'wrong' ? rest.find(i => S.cards[i].sid !== s) : rest.find(i => see(i) === s), un = rest.filter(i => !mem[i]); p = m != null ? m : (un.length ? un : rest)[Math.floor(Math.random() * (un.length || rest.length))]; }
    press(p); at = now + (o.d || .3) * (o.e ? .6 + Math.random() * .9 : 1); })(); };
