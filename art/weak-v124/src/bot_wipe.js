/* 화이트보드 지우기 봇: 실제 보드(root)에 PointerEvent 를 보내 문지름. 보호 칸은 도구 크기만큼 비켜 지그재그 → 남은 자리만 다시.
   o = { v: 문지르는 속도(px/초), k: 도구 번호 1~5, d: 줄 사이 쉬는 초, j: 손 떨림(px), e: 메모 쪽으로 미끄러질 확률(줄마다), mix: 구역마다 도구 바꾸기, bad: 'memo'(빨간 칸을 문지름) | 'slow'(반쯤 지우고 멈춤) } */
window.__bot.wipe = o => { const T = window.__toegun, A = T.wipe; if (!A) return; const root = document.querySelector('.stage'), IDS = ['eraser', 'largeEraser', 'spray', 'cloth', 'sponge'], SZ = [[46, 26], [76, 36], [54, 54], [30, 30], [54, 36]]; let L = null, S = null, i = 0, down = false, last = performance.now(), wait = 0, x = 0, y = 0, km = 0, lineN = 0, slip = null;
  const at = (X, Y) => { const r = root.getBoundingClientRect(), k = r.width / 852; return [r.left + X * k, r.top + Y * k]; };
  const ev = (el, type, X, Y) => { const [a, b] = at(X, Y); el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: 'mouse', isPrimary: true, clientX: a, clientY: b, button: 0, buttons: type === 'pointerup' ? 0 : 1 })); };
  const key = n => { if (km === n) return; km = n; window.dispatchEvent(new KeyboardEvent('keydown', { key: String(n), bubbles: true })); };
  const J = () => (Math.random() * 2 - 1) * (o.j || 0), G = A.geo.G, P = A.geo, SAFE = 5 + (o.j || 0);
  const bad = (X, Y) => { const [w, hh] = SZ[km - 1]; return X + w / 2 + SAFE > P.PX && X - w / 2 - SAFE < P.PX + P.PW && Y + hh / 2 + SAFE > P.PY && Y - hh / 2 - SAFE < P.PY + P.PH; };
  /* 가로줄로 훑기: 보호 칸에서 끊고 방향을 번갈아 */
  const sweep = () => { const [w, hh] = SZ[km - 1], out = []; let rev = false; for (let Y = G.BY0 + hh * .4; Y < G.BY1 + hh * .3; Y += hh * .62) { let seg = []; const segs = []; for (let X = G.BX0 + 6; X <= G.BX1 - 6; X += 5) { if (bad(X, Y)) { if (seg.length > 3) segs.push(seg); seg = []; } else seg.push([X, Y]); } if (seg.length > 3) segs.push(seg); if (rev) segs.reverse().forEach(s => s.reverse()); out.push(...segs); rev = !rev; } return out; };
  const spots = () => { const r = A.rest().sort((a, b) => b[2] - a[2]).slice(0, 12); return r.map(([X, Y]) => { const q = []; for (const [a, b] of [[-20, -7], [20, -7], [20, 0], [-20, 0], [-20, 7], [20, 7]]) if (!bad(X + a, Y + b)) q.push([X + a, Y + b]); return q; }).filter(q => q.length > 1); };
  const step = () => { if (T.wipe !== A || A.st().st !== 'play') return; requestAnimationFrame(step); const now = performance.now(), dt = Math.min(.1, (now - last) / 1000), s = A.st(); last = now; if (!s.ready || s.t < .5) return; if ((wait -= dt) > 0) return;
    if (!km) { key(o.k || 2); L = sweep(); return; }
    if (o.bad === 'slow' && s.pct < 38) { if (down) { ev(root, 'pointerup', x, y); down = false; } return; }
    if (o.bad === 'memo' && lineN > 5 && !slip) slip = 'go';
    if (slip === 'go') { if (down) ev(root, 'pointerup', x, y); down = false; key(1); slip = { t: 0 }; x = P.PX + 60; y = P.PY + 58; ev(root, 'pointerdown', x, y); return; }
    if (slip) { slip.t += dt; x = P.PX + 60 + Math.min(150, slip.t * 260); y = P.PY + 58 + Math.sin(slip.t * 9) * 6; ev(window, 'pointermove', x, y); return; }
    if (!S) { S = L.shift(); i = 0; if (!S) { if (km !== 4 && km !== 1) key(o.k === 4 ? 4 : 1); L = spots(); if (!L.length) { key(4); L = spots(); } wait = .05; return; } lineN++; if (o.mix && lineN % 5 === 0) { const n = km; key(n % 5 + 1); if (S.some(p => bad(...p))) key(n); } [x, y] = S[0]; y += J(); ev(window, 'pointermove', x, y); ev(root, 'pointerdown', x, y); down = true; return; }
    let go = o.v * dt * (.75 + Math.random() * .5); while (go > 0 && i < S.length - 1) { const d = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]); i++; go -= d; if (go <= 0 || i % 4 === 0) { [x, y] = S[i]; y += J() * .4; ev(window, 'pointermove', x, y); } }
    if (i >= S.length - 1) { wait = (o.d || 0) * (.6 + Math.random() * .8); if (Math.random() < (o.e || 0)) slip = 'go'; else { ev(window, 'pointerup', x, y); down = false; S = null; } } };
  requestAnimationFrame(step); };
window.__botSpec.wipe = { good: { v: 2300, k: 2, d: .02, j: 0, mix: true }, human: { v: 1050, k: 2, d: .12, j: 3, e: .008 }, bads: ['memo', 'slow'], shotAt: 2.6, idle: 45 };
