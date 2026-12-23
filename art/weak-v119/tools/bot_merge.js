/* 직장인 필수템(merge) 자동 플레이. 페이지 안에서 돎(시작한 판에 한 번 부르면 그 판이 끝날 때까지).
   window.__bot_merge = (good, 반응 초, 실수 확률) — good=false 면 같은 것을 피해 가장 높은 자리에만 쌓아 일부러 넘침
   생각: 지금 것과 같은 것이 위에서 바로 닿는 자리면 그 위로, 아니면 낮은 자리(한 단계 큰 것 옆이면 더 좋음). 실수: 아무 데나 떨어뜨림, 겨냥 오차 ±
   window.__think_merge(balls, next, sd) 는 노드 모의 실험(tools/sim.js)도 함께 씀 */
(w => {
  const RAD = [17, 23, 30, 38, 48, 62], L = 246, R = 606, FL = 524, ga = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  const land = (B, x, r) => { let y = FL - r, h = null; for (const b of B) { const d = Math.abs(b.x - x), m = b.r + r; if (d >= m) continue; const yy = b.y - Math.sqrt(m * m - d * d); if (yy < y) { y = yy; h = b; } } return [y, h]; };
  w.__think_merge = (B, k, sd) => { const r = RAD[k]; let best = -1e9, bx = 426;
    for (let x = L + r; x <= R - r; x += 6) { const [y, h] = land(B, x, r); let s = y * .5; if (h && h.k === k) { s += 420; for (const o of B) if (o !== h && o.k === k + 1 && Math.hypot(o.x - h.x, o.y - h.y) < o.r + h.r + 40) s += 160; } else if (h && h.k === k + 1) s += 40; else if (h && h.k < k) s -= 70; s -= Math.abs(h ? h.x - x : 0) * .3; if (y - r < 150) s -= 500; if (s > best) { best = s; bx = x; } }
    return Math.max(L + r, Math.min(R - r, bx + ga() * (sd || 0))); };
  w.__bad_merge = (B, k) => { const r = RAD[k]; let best = 1e9, bx = 426; for (let x = L + r; x <= R - r; x += 7) { const [y, h] = land(B, x, r); let s = y; for (const o of B) if (o.k === k && Math.hypot(o.x - x, o.y - y) < o.r + r + 12) s += 600; if (h) s += Math.abs(h.x - x) * 1.2; if (s < best) { best = s; bx = x; } } return bx; };
  w.__bot_merge = (good, rt = .15, miss = 0) => { const K = w.__toegun.merge, live = () => w.__toegun.merge === K; let at = 0, x = 426;
    (function f() { if (!live()) return; requestAnimationFrame(f); const s = K.info(); if (s.done || !s.started) return; if (s.cd > 0) { at = 0; return; }
      if (!at) { at = s.t + Math.max(.02, rt * (1 + ga() * .3)); x = !good ? w.__bad_merge(s.balls, s.next) : Math.random() < miss ? L + 20 + Math.random() * 320 : w.__think_merge(s.balls, s.next, 3 + rt * 14); K.aim(x); return; }
      if (s.t >= at) { K.aim(x); if (K.drop()) at = 0; } })(); };
})(typeof window !== 'undefined' ? window : globalThis);
