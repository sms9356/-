/* 정수기 배관 봇: 실제 배관 캔버스에 PointerEvent 를 보내 조각을 돌림.
   o = { d: 한 번 누르는 간격(초), th: 다음 조각을 찾는 시간(초), e: 엉뚱한 조각을 누를 확률, bad: 'none'(손대지 않음) | 'half'(반쯤 돌리다 멈춤) | 'dead'(아무 데나 돌림) } — 실패는 남은 시간을 공식 벌점(ctx.penalty)으로 줄여 빨리 봄 */
window.__bot.pipe = o => { const T = window.__toegun, A = T.pipe; if (!A) return; let wait = .5, last = performance.now(), n = 0, cur = null, burn = false; const cv = document.querySelector('.pp-cv');
  const press = i => { const [x, y] = A.center(i); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, buttons: 1 })); n++; };
  const step = () => { if (T.pipe !== A || A.st().st !== 'play') return; requestAnimationFrame(step); const now = performance.now(), dt = Math.min(.1, (now - last) / 1000), s = A.st(); last = now; if (!s.ready || s.t < .5) return; const I = A.info(); if (I.done || (wait -= dt) > 0) return;
    if (o.bad && !burn && (o.bad === 'none' || n >= (o.bad === 'half' ? Math.max(1, Math.floor(I.minMoves / 2)) : 7))) { burn = true; T.state.ctx.penalty(Math.max(0, s.left / 1000 - 1.6)); return; } if (burn) return;
    if (o.bad === 'dead') { const f = I.mask.map((m, i) => m ? i : -1).filter(i => i >= 0); const i = f[(n * 5 + 2) % f.length]; const m = I.mask.slice(); m[i] = ((m[i] << 1) & 15) | (m[i] >> 3); press(i); wait = .22; return; }
    const pl = A.plan(); if (!pl || !pl.length) return; if (Math.random() < (o.e || 0)) { const f = I.mask.map((m, i) => m ? i : -1).filter(i => i >= 0); press(f[Math.floor(Math.random() * f.length)]); wait = (o.th || .2) * (.6 + Math.random()); cur = null; return; }
    const same = cur != null && pl.some(p => p[0] === cur); if (!same) { cur = pl[0][0]; wait = (o.th || 0) * (.6 + Math.random() * .8); if (wait > .02) return; } press(cur); wait = o.d * (.8 + Math.random() * .4); };
  requestAnimationFrame(step); };
window.__botSpec.pipe = { good: { d: .2, th: .12, e: 0 }, human: { d: .3, th: 2.3, e: .22 }, bads: ['none', 'half', 'dead'], shotAt: 2.3, idle: 75 };
