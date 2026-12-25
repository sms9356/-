/* 회식 고기 굽기 봇: 반짝인(노릇해진) 뒤 d초 지나면 실제 캔버스에 pointerdown. e = 반짝이는 고기를 누를 때 옆의 안 익은 고기를 잘못 누를 확률 */
window.__botSpec = window.__botSpec || {}; window.__bot = window.__bot || {};
window.__botSpec.grill = { good: { d: .25, e: 0 }, human: { d: .75, e: .035 }, bads: ['early', 'raw', 'burnt', 'time'], shotAt: 7.2, idle: 40 };
window.__bot.grill = o => { o = o || {}; const K = window.__toegun.grill, seen = {}; let slip = -1;
  const tap = i => { const cv = document.querySelector('.stage canvas.dio'), r = cv.getBoundingClientRect(), p = K.pos(i); cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, pointerId: 1, clientX: r.left + p[0] / 852 * r.width, clientY: r.top + p[1] / 548 * r.height })); };
  (function f() { if (window.__toegun.grill !== K) return; const I = K.info(), now = performance.now() / 1000; if (I.state !== 'PLAYING') return; requestAnimationFrame(f); const M = I.meats;
    if (o.bad === 'burnt') return; if (o.bad === 'time') { M.forEach((m, i) => m.f ? K.setP(i, null, .5) : (i ? K.setP(i, .5, null) : 0)); }
    if (o.bad === 'early' && I.meats[0] && K.st().t > 1.6) return tap(M.findIndex(m => !m.f));
    if (o.bad === 'raw') { const i = M.findIndex(m => m.f && !m.held && !m.claimed && !m.served && m.p2 > .35 && m.p2 < .8); if (i >= 0) return tap(i); }
    for (let i = 0; i < M.length; i++) { const m = M[i], p = m.f ? m.p2 : m.p1, id = i + (m.f ? 'b' : 'a'); if (m.served || m.claimed || m.held || p < 1) continue; if (!seen[id]) seen[id] = { t: now, d: (o.d || .25) * (o.e ? .6 + Math.random() * .9 : 1) }; if (now - seen[id].t < seen[id].d || I.queue) continue;
      if (o.e && !seen[id].r) { seen[id].r = 1; if (Math.random() < o.e) { const w = M.findIndex((q, k) => k !== i && !q.served && !q.claimed && !q.held && (q.f ? q.p2 : q.p1) < 1); if (w >= 0) return tap(w); } } tap(i); break; } })(); };
