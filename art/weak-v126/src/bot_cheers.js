/* 건배 타이밍 봇: 화면에 뜬 말(st().word · go)을 보고 캔버스에 PointerEvent 를 보냄
   o = { d: 반응 초, j: 반응 흔들림(정규분포 초), e: 낚시 말에 속을 확률, e0: 헛말에 놀라 먼저 들 확률,
         bad: 'first'(아무 말도 나오기 전에 듦) | 'early'(첫 헛말 때 듦) | 'bait'(낚시 말에 듦, 낚시가 없는 판이면 첫 말에) | 'late'(안 누름) | 'justlate'(건배! 뒤 너무 늦게 누름) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.cheers = { good: { d: .22, j: 0, e: 0, e0: 0 }, human: { d: .4, j: .09, e: .35, e0: .015 }, bads: ['early', 'bait', 'late', 'first', 'justlate'], shotAt: 1.45, idle: 25 };
window.__bot.cheers = o => { o = o || {}; const K = window.__toegun.cheers; if (!K) return; const cv = document.querySelector('.chs-cv'), G = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.283 * Math.random());
  const hit = () => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: r.left + r.width / 2, clientY: r.top + r.height * .7 })); };
  let goAt = 0, wait = 0, w0 = '', fool = 0, at = 0;
  (function f() { if (window.__toegun.cheers !== K) return; const S = K.st(); if (S.st !== 'play') return; requestAnimationFrame(f); const now = performance.now() / 1000;
    if (o.bad === 'first') { if (S.t > .6) hit(); return; } if (o.bad === 'late') return; if (o.bad === 'early' && S.word && !S.go) { if (!at) at = now + .35; if (now >= at) hit(); return; } if (o.bad === 'bait' && !S.go && (S.trickOn || (!S.trick && S.word))) { if (!at) at = now + .4; if (now >= at) hit(); return; }
    if (S.word !== w0) { w0 = S.word; fool = 0; if (!S.go && !o.bad) { const p = S.trickOn ? o.e : o.e0; if (p && Math.random() < p) fool = now + (o.d || .3) + Math.random() * .1; } } if (fool && now >= fool) { hit(); return; }
    if (S.go) { if (!goAt) { goAt = now; wait = o.bad === 'justlate' ? .75 : Math.max(.12, (o.d || .25) + (o.j || 0) * G()); } if (now - goAt >= wait) hit(); } })(); };
