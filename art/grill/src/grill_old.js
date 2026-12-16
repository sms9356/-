add({ id: 'grill', name: '회식 고기 굽기', cmd: '고기를 노릇할 때 뒤집고, 다 익으면 건져라', hint: '반짝일 때 클릭 · 앞뒤 한 번씩 · 덜 익히거나 태우면 실패', boss: '고기는 막내가 굽는 거야. 태우지 말고.', time: 24, need: 13.6, lv: 2, icon: '🥩',
  setup(root, c) {
    const k = KD(root, c), g = k.g, N = c.relax ? 3 : 4, CX = 106, CY = 78, pcs = [];
    for (let i = 0; i < N; i++) { const a = i / N * 6.28 + .6; pcs.push({ x: Math.round(CX + Math.cos(a) * 30), y: Math.round(CY + Math.sin(a) * 20), p: -rand(0, 1.6) - i * .35, side: 0, rate: 1 / rand(2.3, 3.1), out: false }); }
    const bg = BG.wood(q => { q.fillStyle = 'rgba(36,28,26,.25)'; q.beginPath(); q.ellipse(CX, CY + 5, 64, 44, 0, 0, 7); q.fill(); q.fillStyle = '#241C1A'; q.beginPath(); q.ellipse(CX, CY, 62, 42, 0, 0, 7); q.fill(); q.fillStyle = '#5c6679'; q.beginPath(); q.ellipse(CX, CY, 58, 38, 0, 0, 7); q.fill(); q.fillStyle = '#2a211e'; q.beginPath(); q.ellipse(CX, CY, 52, 33, 0, 0, 7); q.fill(); q.fillStyle = '#B8402F'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (i * 7) % 30; q.fillRect(Math.round(CX + Math.cos(a) * r * 1.5), Math.round(CY + Math.sin(a) * r), 2, 1); } q.fillStyle = '#6a625c'; for (let x = CX - 50; x <= CX + 50; x += 6) { const hh = Math.round(33 * Math.sqrt(Math.max(0, 1 - ((x - CX) / 52) ** 2))); q.fillRect(x, CY - hh, 1, hh * 2); } q.drawImage(SQ.cup, 6, 20); DOT.bev(q, 176, 104, 30, 22, '#FFFDF8'); });
    let served = 0, t = 0; const show = () => k.hud(`건진 고기 ${served} / ${N}`); show();
    const colOf = p => p < .3 ? '#e8a0b4' : p < .8 ? '#d08a7a' : p < 1.3 ? '#9a5f2c' : p < 1.5 ? '#553729' : '#241C1A';
    k.onTap = (x, y) => { const m = pcs.find(q => !q.out && Math.abs(q.x - x) <= 14 && Math.abs(q.y - y) <= 9); if (!m) return; if (m.p < .8) { c.fail('덜 익은 고기를 뒤집었습니다.\n반짝일 때까지 기다려야 합니다.'); return; } if (m.side === 0) { m.side = 1; m.done0 = m.p; m.p = 0; sfx.tap(); k.fx.add(m.x, m.y, ['#FFFDF8', '#c9b79a'], 6, 40); } else { m.out = true; served++; sfx.ok(); show(); k.fx.add(m.x, m.y, ['#F2BB66', '#FFFDF8'], 10, 55); if (served >= N) c.after(350, () => c.win()); } };
    c.frame(dt => {
      t += dt; g.drawImage(bg, 0, 0);
      for (const m of pcs) { if (m.out) continue; m.p += m.rate * dt; if (m.p > 1.5) { c.fail('고기가 숯덩이가 됐습니다.\n반짝일 때 바로 뒤집어야 합니다.'); return; }
        const p = Math.max(0, m.p), X = m.x - 13, Y = m.y - 7; g.fillStyle = '#241C1A'; g.fillRect(X, Y + 1, 26, 12); g.fillRect(X + 1, Y, 24, 14); g.fillStyle = colOf(p); g.fillRect(X + 1, Y + 1, 24, 12); g.fillStyle = m.side ? colOf(m.done0) : '#FFFDF8'; g.fillRect(X + 3, Y + 2, 6, 2); g.fillRect(X + 14, Y + 9, 8, 2); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(X + 2, Y + 1, 22, 1);
        if (p >= .8 && p < 1.3 && Math.floor(t * 8) % 2) { g.fillStyle = '#FFFDF8'; g.fillRect(X + 20, Y - 3, 1, 5); g.fillRect(X + 18, Y - 1, 5, 1); g.fillRect(X + 4, Y + 12, 1, 3); g.fillRect(X + 3, Y + 13, 3, 1); }
        if (p > 0 && Math.random() < (p > 1.3 ? .5 : .12)) k.fx.add(m.x + rand(-8, 8), m.y - 6, p > 1.3 ? '#241C1A' : 'rgba(255,253,248,.7)', 1, 18); }
      for (let i = 0; i < served; i++) { g.fillStyle = '#241C1A'; g.fillRect(180 + (i % 2) * 11, 108 + (i >> 1) * 8, 10, 6); g.fillStyle = '#9a5f2c'; g.fillRect(181 + (i % 2) * 11, 109 + (i >> 1) * 8, 8, 4); }
      k.fx.draw(g, dt);
    });
  } });
