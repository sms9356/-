/* 퇴근 버스 봇: 실제 캔버스에 pointerdown 을 보냄. o = { d: 문이 열린 뒤 반응 초, e: 번호를 헷갈릴 확률, bad: 'wrong' | 'miss' | 'time' } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.bus = { good: { d: .35, e: 0 }, human: { d: .55, e: .06 }, bads: ['wrong', 'miss', 'time'], shotAt: 4.2, idle: 40 };
window.__bot.bus = o => { const K = window.__toegun.bus; let seen = null, cut = 0;
  const f = () => { const T = window.__toegun; if (!T || T.bus !== K || K.st().st !== 'play') return; const I = K.info(), b = I.cur.find(v => v.st === 'STOPPED');
    if (o.bad === 'time' && I.phase === 'play' && I.t > 6 && !cut) { cut = 1; T.state.ctx.penalty(Math.max(0, (I.limit - T.state.ctx.elapsed()) / 1000 - 1.2)); }
    if (b && seen !== b.no && b.t >= (o.d == null ? .35 : o.d) * (o.e ? .6 + Math.random() * .9 : 1)) { seen = b.no; const mine = b.no === I.tgt, slip = Math.random() < (o.e || 0), go = o.bad === 'wrong' ? !mine : o.bad ? false : mine !== slip;
      if (go) { const cv = document.querySelector('.bs-cv'), r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerType: 'mouse', clientX: r.left + r.width * .4, clientY: r.top + r.height * .7 })); } }
    requestAnimationFrame(f); }; requestAnimationFrame(f); };
