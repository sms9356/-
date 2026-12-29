/* 증명사진 퍼즐 봇: o = { d: 한 수 간격 초, sd: 흔들림, e: 엉뚱한 조각을 밀 확률, bad: 'none'|'near'|'mess' }. 화면의 조각 자리에 실제 PointerEvent 를 보냄(이전 판에서도 같은 봇이 돎) */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__bot.slide = o => { o = o || {}; const K0 = window.__toegun && window.__toegun.slide; if (!K0) return; const cv = document.querySelector('.sld-cv'), gap = () => Math.max(.12, (o.d || .5) + (Math.random() * 2 - 1) * (o.sd || 0)); let next = .5 + gap(), n = 0;
  const press = i => { const r = cv.getBoundingClientRect(), x = r.left + (92 + (i % 3) * 116 + 58) / 852 * r.width, y = r.top + (104 + ((i / 3) | 0) * 116 + 58) / 548 * r.height; cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: 'mouse', button: 0 })); n++; };
  const adj = b => [b % 3 > 0 ? b - 1 : -1, b % 3 < 2 ? b + 1 : -1, b - 3, b + 3].filter(j => j >= 0 && j < 9), T0 = performance.now();
  (function f() { const K = window.__toegun && window.__toegun.slide; if (!K || K !== K0) return; const s = K.st(); if (s.st !== 'play') return; const t = (performance.now() - T0) / 1000;
    if (t >= next) { next = t + gap(); const back = s.path.length > 1 ? s.path[s.path.length - 2] : -1, A = adj(s.blank);
      if (o.bad === 'none') return; if (o.bad === 'near' && s.path.length <= 2) return;
      if (o.bad === 'mess') { const c = A.filter(j => j !== back); if (n < 26) press(c[Math.floor(Math.random() * c.length)]); }
      else if (Math.random() < (o.e || 0)) { const w = Math.random() < .35 ? [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(j => j !== s.blank && !A.includes(j)) : A.filter(j => j !== back); press(w[Math.floor(Math.random() * w.length)]); }
      else if (back >= 0) press(back); }
    requestAnimationFrame(f); })(); };
window.__botSpec.slide = { good: { d: .55 }, human: { d: 1.3, sd: .7, e: .38 }, bads: ['none', 'near', 'mess'], shotAt: 1.9, idle: 45 };
