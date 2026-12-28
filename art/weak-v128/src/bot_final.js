/* 지부장님, 먼저 퇴근하겠습니다! 봇: 화면의 낱말 단추 · 움직이는 단추에 실제 PointerEvent 를 보냄
   o = { d: 낱말 하나를 찾는 초(가운데값), j: 흔들림, e: 낱말마다 틀린 것을 누를 확률, x: 버튼이 나온 뒤 누르기까지 초, f: 가짜 버튼을 누를 확률,
         bad: 'word'(엉뚱한 낱말) | 'order'(뒤에 올 낱말을 먼저) | 'ot'(야근 · 회식 · 주말 낱말) | 'fake'(가짜 버튼) | 'slow'(말하다 말고 시간 초과) | 'miss'(버튼을 못 눌러 시간 초과) } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.final = { good: { d: .5, j: .3, e: 0, x: .9, f: 0 }, human: { d: 1.32, j: .55, e: .028, x: 1.7, f: .05 }, bads: ['word', 'order', 'ot', 'fake', 'slow', 'miss'], shotAt: 2.7, idle: 40 };
window.__bot.final = o => { o = o || {}; const K = window.__toegun.final; if (!K) return;
  const fire = r => { const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!el) return; el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, buttons: 1, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 })); };
  const wait = b => b * (1 + (Math.random() - .5) * 2 * (o.j || 0)); let next = K.st().t + wait(o.d), xAt = -1, stop = false;
  const tick = () => { if (window.__toegun.final !== K) return; const s = K.st(); if (s.st !== 'play' || stop) return; requestAnimationFrame(tick);
    if (s.phase === 'say') { if (s.lock || s.t < next) return; next = s.t + wait(o.d); const ans = K.answer(), B = K.buttons(), idle = B.filter(b => b.state === 'idle'); let id = ans[s.k];
      if (o.bad === 'slow' && s.k >= 2) return; const at = Math.min(2, s.n - 2);
      if (o.bad === 'word' && s.k === at) { const w = idle.find(b => !b.correct && !/ot|dinner|weekend/.test(b.kind)); if (w) { id = w.id; stop = true; } } else if (o.bad === 'ot' && s.k === at) { const w = idle.find(b => /ot|dinner|weekend/.test(b.kind)) || idle.find(b => !b.correct); id = w.id; stop = true; }
      else if (o.bad === 'order' && s.k === 1) { id = ans[s.n - 1]; stop = true; } else if (o.e && Math.random() < o.e) { const w = idle.filter(b => b.id !== id); id = w[Math.floor(Math.random() * w.length)].id; }
      fire(K.rect(id)); }
    if (s.phase === 'exit') { if (xAt < 0) xAt = s.t + wait(o.x); if (s.t < xAt || o.bad === 'miss') return; if (o.bad === 'fake' || o.f && Math.random() < o.f) { fire(K.fakeRect(0)); stop = true; return; } const r = K.exitRect(); if (r) { fire(r); xAt = s.t + .5; } } };
  requestAnimationFrame(tick); };
