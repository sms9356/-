/* 의자 컬링 봇: 실제 단추에 pointerdown, window 에 pointerup. sd = 떼는 힘의 흔들림(표준편차), e = 방향 실수 확률, d = 조준 전 뜸들이는 초 */
window.__botSpec = window.__botSpec || {}; window.__bot = window.__bot || {};
window.__botSpec.curling = { good: { d: .3, sd: 0, e: 0 }, human: { d: .7, sd: .07, e: .12 }, bads: ['under', 'align', 'over', 'wrong', 'obstacle', 'time'], shotAt: 1.9, idle: 60 };
window.__bot.curling = o => { o = o || {}; const K = window.__toegun.curling, $ = s => document.querySelector(s); let ph = 0, at = 0, goal = 0, n = 0; const G = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const ev = (el, t) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 1, button: 0 }));
  (function f() { if (window.__toegun.curling !== K) return; requestAnimationFrame(f); const I = K.info(), now = performance.now() / 1000; if (K.st().st !== 'play') return;
    if (I.state === 'aim' && (ph === 0 || ph === 3)) { ph = 1; at = now + (n ? .15 : o.d || .3) * (o.sd ? .6 + Math.random() * .8 : 1); }
    if (ph === 1 && now >= at && I.state === 'aim') { const Z = I.zones, H = K.hits(); let d = I.target, p = Z.aim + G() * (o.sd || 0); if (o.e && Math.random() < o.e) d = (d + 1 + Math.floor(Math.random() * 2)) % 3;
      if (o.bad === 'under') p = Z.lo - .2; if (o.bad === 'align') p = Z.lo - .035 + (n === 1 ? .001 : 0); if (o.bad === 'over') p = Math.min(.97, Z.red + .12); if (o.bad === 'time') { if (n) return; p = Z.lo - .15; }
      if (o.bad === 'wrong') { d = [0, 1, 2].find(i => i !== I.target && H[i][0] !== 'obstacle'); if (d === undefined) d = (I.target + 1) % 3; p = Math.min(Z.aim, .9); } if (o.bad === 'obstacle') { const i = H.findIndex(q => q[0] === 'obstacle'); d = i >= 0 ? i : (I.target + 1) % 3; p = Math.min(.97, Math.max(.1, H[d][1] + .15)); }
      ev(document.querySelectorAll('.cu-dirs button')[d], 'pointerdown'); ev(document.querySelectorAll('.cu-dirs button')[d], 'pointerup'); goal = Math.max(.03, Math.min(.98, p)); ph = 2; n++; at = now + (o.sd ? .25 : .08); return; }
    if (ph === 2 && now >= at && I.state === 'aim') { ev($('.cu-pw'), 'pointerdown'); return; }
    if (ph === 2 && I.state === 'charge' && I.pw >= goal - .004) { ev(window, 'pointerup'); ph = 3; } })(); };
