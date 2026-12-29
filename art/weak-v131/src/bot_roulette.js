/* 점심 룰렛 봇: 실제 단추(.rlb-b)에 PointerEvent 를 보냄. 바늘이 가리킬 자리(누른 뒤 .15 더 돎)를 보고 누를 때를 정함.
   o = { min: 누르기 전에 지켜보는 초, sd: 누르는 때의 흔들림(초), bad: 'near'(두 번 다 조금 모자람) | 'over'(두 번 다 조금 지나침) | 'far'(두 번 다 샐러드 한가운데) | 'one'(한 번 빗나가고 멈춤), miss1: 첫 번째만 빗나감 } */
window.__bot = window.__bot || {}; window.__botSpec = window.__botSpec || {};
window.__botSpec.roulette = { good: { min: 1.1, sd: 0 }, human: { min: .9, sd: .115 }, bads: ['near', 'over', 'far', 'one'], shotAt: .95, idle: 30 };
window.__bot.roulette = o => { o = o || {}; const K = window.__toegun && window.__toegun.roulette; if (!K) return; const T2 = Math.PI * 2, S = T2 / 8, mod = v => ((v % T2) + T2) % T2; let n = 0, from = K.st().t + (o.min == null ? .9 : o.min), at = null, busy = false;
  const press = () => { const b = document.querySelector('.rlb-b'); if (b) for (const e of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(e, { bubbles: true, cancelable: true, pointerId: 1, isPrimary: true })); };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(T2 * Math.random());
  (function f() { if (!window.__toegun || window.__toegun.roulette !== K) return; const s = K.st(); if (s.st !== 'play') return; requestAnimationFrame(f); if (s.stage !== 0) { busy = true; at = null; return; } if (busy) { busy = false; n++; from = s.t + (n ? .35 : 0); } if (s.t < from) return;
    const G = s.gold, p = mod(-Math.PI / 2 - s.raw - .15), mode = o.bad === 'one' ? (n ? null : 'far') : o.bad || (o.miss1 && !n ? o.miss1 : 'good'); if (!mode) return;
    if (at == null) { let L = []; for (let i = 0; i < 8; i++) { const g0 = G.includes(i); if (mode === 'good' && g0) L.push((i + .5) * S); if (mode === 'far' && !g0) L.push((i + .5) * S); if (mode === 'near' && g0 && !G.includes((i + 1) % 8)) L.push((i + 1) * S + .07); if (mode === 'over' && g0 && !G.includes((i + 7) % 8)) L.push(i * S - .07); }
      const ts = L.map(v => mod(p - v) / s.w).filter(v => v > .12); at = s.t + Math.min(...ts) + (o.sd ? gauss() * o.sd : 0); } if (s.t >= at - .008) press(); })(); };
