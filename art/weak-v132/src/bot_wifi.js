/* 손님용 와이파이 봇: 화면의 실제 단추(.wfb-b[data-k])에 PointerEvent 와 click 을 보냄.
   o = { d: 글자 하나 누르는 초, j: 흔들림, w: 가려진 뒤 처음 누르기까지 초, e: 글자마다 잘못 외울 확률, b: 틀린 것을 알아채고 지울 확률,
         bad: 'one'(한 글자 틀림) | 'swap'(두 글자 순서 바뀜) | 'all'(모두 틀림) | 'part'(세 글자만 치고 멈춤) | 'late'(끝나기 0.2초 전에 마지막 글자) | 'none'(아무것도 안 함) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.wifi = { good: { d: .32, j: .08, w: .4 }, human: { d: .62, j: .3, w: .9, e: .05, b: .5 }, bads: ['one', 'swap', 'all', 'part', 'late'], shotAt: 4.2, idle: 40 };
window.__bot.wifi = o => { o = o || {}; const K = window.__toegun && window.__toegun.wifi; if (!K) return; let next = 0, plan = null, fix = false; const AL = 'JRTGKB';
  const press = ch => { const b = document.querySelector(`.wfb-b[data-k="${ch}"]`); if (!b) return; for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); b.click(); };
  const wrongOf = ch => /[A-Z]/.test(ch) ? AL[(AL.indexOf(ch) + 1 + Math.floor(Math.random() * 5)) % 6] : String((+ch + 1 + Math.floor(Math.random() * 9)) % 10), wait = () => Math.max(.06, (o.d || .3) + (Math.random() - .5) * 2 * (o.j || 0));
  (function f() { if (!window.__toegun || window.__toegun.wifi !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); if (S.ph !== 'type' || o.bad === 'none') return;
    if (!plan) { plan = [...S.code]; if (o.bad === 'one') plan[3] = wrongOf(plan[3]); if (o.bad === 'all') plan = plan.map(wrongOf); if (o.bad === 'swap') { let i = 2; while (i < plan.length - 1 && plan[i] === plan[i + 1]) i++; [plan[i], plan[i + 1]] = [plan[i + 1], plan[i]]; } next = S.t + (o.w || .3) + Math.random() * (o.j || 0); return; }
    if (S.t < next) return; const i = S.val.length; if (fix) { fix = false; next = S.t + wait(); return press('del'); } if (o.bad === 'part' && i >= 3) return; if (o.bad === 'late' && i === S.NL - 1) { const c = window.__toegun.state && window.__toegun.state.ctx; if (c && c.limit - c.elapsed() > 200) return; }
    let ch = plan[i]; if (o.e && Math.random() < o.e) { ch = wrongOf(ch); if (Math.random() < o.b && i < S.NL - 1) fix = true; else plan[i] = ch; } next = S.t + wait(); press(ch); })(); };
