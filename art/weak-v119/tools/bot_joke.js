/* 「아재개그 피하기」 자동 플레이(페이지 안에서 돎). window.__bot_joke(good, 반응 초, 실수 확률)
   good=false 면 가만히 서 있어 일부러 맞음. 반응 초 뒤에야 새 말풍선을 '봄', 실수 확률만큼은 그 말풍선을 끝까지 못 보고 지나침 */
window.__bot_joke = (good, rt, slip) => { rt = rt == null ? .2 : rt; slip = slip || 0; const K0 = window.__toegun.joke, live = () => window.__toegun.joke === K0; if (!good) return;
  const see = {}; let goal = 426, held = 0;
  const move = x => { const cv = document.querySelector('.jkk-cv'); if (!cv) return; const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointermove', { pointerId: 77, clientX: r.left + x / 852 * r.width, clientY: r.top + r.height * .9, bubbles: true })); };
  (function f() { if (!live()) return; requestAnimationFrame(f); const s = K0.st(); if (s.st !== 'play') return;
    for (const b of s.shots) if (!(b.id in see)) see[b.id] = { at: s.t + rt * (.8 + Math.random() * .4), miss: Math.random() < slip, err: (Math.random() - .5) * 2 * rt * 90 };
    const B = s.shots.filter(b => s.t >= see[b.id].at && !see[b.id].miss); if (!B.length) return;
    /* 가까운 위험일수록 크게 · 구석은 되도록 피함(구석에 몰리면 다음 개그를 못 피함). 후보 자리마다: 거기로 가는 동안(초당 12배 보간) 각 말풍선이 y 418~556 을 지날 때 겹치는지 */
    const cost = g => { let c = Math.abs(g - s.x) * .15 + Math.abs(g - 426) * .06 + Math.max(0, Math.abs(g - 426) - 250) * .5 + (Math.abs(g - goal) > 12 ? 8 : 0); for (const b of B) { let bx = b.x + see[b.id].err * .3, y = b.y, x = s.x, worst = 999, wu = 0; for (let u = 0; u < 3 && y < 556; u += 1 / 60) { bx += b.vx / 60; y += b.vy / 60; x += (g - x) * .2; if (y > 418) { const v = Math.abs(bx - x) - b.w / 2 - 14; if (v < 0 && worst >= 0) wu = u; worst = Math.min(worst, v); } } if (worst < 0) c += 6000 - wu * 1800 - worst * 4; else if (worst < 12) c += (12 - worst) * 8; } return c; };
    if (s.t < held) return; held = s.t + .045; let best = goal, bc = cost(goal); for (let g = 40; g <= 812; g += 14) { const c = cost(g); if (c < bc - 1) { bc = c; best = g; } } if (best !== goal) { goal = best; held = s.t + Math.max(.045, rt * .4); } move(goal); })(); };
