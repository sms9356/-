add({ id: 'fish', name: '보너스 낚시', cmd: '노란 보너스 봉투만 낚아 올려라', hint: '클릭 또는 스페이스로 낚싯줄 내리기 · 장화나 서류를 낚으면 실패', boss: '워크숍 낚시 대회! 보너스는 직접 건져 가게.', time: 22, lv: 2, icon: '🎣',
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 1 : 2, SEA = 44, things = [];
    const bg = DOT.pre(q => { q.fillStyle = '#9fd4ff'; q.fillRect(0, 0, 213, SEA); q.drawImage(SQ.cloud, 30, 16); q.drawImage(SQ.cloud, 150, 22); ['#3a8fb7', '#33809f', '#2c7089', '#255f74', '#1f4f61'].forEach((col, i) => { q.fillStyle = col; q.fillRect(0, SEA + i * 19, 213, 19); for (let x = i % 2 * 3; x < 213; x += 6) q.fillRect(x, SEA + i * 19 - 1, 3, 1); }); q.fillStyle = '#c9b79a'; q.fillRect(0, 131, 213, 6); q.fillStyle = '#3D755D'; for (let x = 8; x < 213; x += 31) { q.fillRect(x, 124, 1, 7); q.fillRect(x + 2, 126, 1, 5); } });
    [[62, 1, 2], [80, -1, 1], [98, 1, 0], [98, 1, 2], [114, -1, 0], [124, 1, 1]].forEach(([y, d, type], i) => things.push({ x: rand(10, 200), y, v: d * rand(20, 40) * (c.relax ? .8 : 1), type }));
    let hx = 106, hd = 1, hy = 0, st = 'swing', got = null, n = 0, t = 0; const show = () => k.hud(`보너스 ${n} / ${need}`); show();
    const drop = () => { if (st === 'swing') { st = 'down'; tone(300, .05, 'sine', .04); } }; k.onTap = drop; k.onKey = code => { if (code === 'Space' || code === 'ArrowDown') drop(); };
    c.frame(dt => {
      t += dt;
      if (st === 'swing') { hx += hd * 62 * dt; if (hx > 196) { hx = 196; hd = -1; } if (hx < 16) { hx = 16; hd = 1; } }
      else if (st === 'down') { hy += 96 * dt; const th = things.find(q => !q.gone && Math.abs(q.x - hx) <= 8 && Math.abs(q.y - (SEA + hy)) <= 5); if (th) { got = th; st = 'up'; tone(th.type ? 160 : 700, .08, 'square', .05); } else if (SEA + hy > 128) st = 'up'; }
      else { hy -= 130 * dt; if (got) { got.x = hx; got.y = SEA + hy + 4; } if (hy <= 0) { hy = 0; st = 'swing'; if (got) { if (got.type === 0) { got.gone = true; n++; sfx.ok(); show(); k.fx.add(hx, SEA - 4, ['#F2BB66', '#FFFDF8'], 12, 60); if (n >= need) { c.win(); return; } things.push({ x: rand(10, 200), y: pick([98, 114]), v: pick([-1, 1]) * rand(22, 38), type: 0 }); } else { c.fail(got.type === 1 ? '낡은 장화를 낚았습니다.\n보너스 대신 야근이 따라 올라왔습니다.' : '추가 업무 서류를 낚았습니다.'); return; } got = null; } } }
      g.drawImage(bg, 0, 0);
      const bob = Math.round(Math.sin(t * 2) * 1.5); DOT.bev(g, Math.round(hx) - 22, SEA - 7 + bob, 34, 8, '#b98a5e'); g.drawImage(SP.meA, Math.round(hx) - 18, SEA - 19 + bob); g.fillStyle = '#241C1A'; g.fillRect(Math.round(hx) - 10, SEA - 16 + bob, 11, 1); g.fillRect(Math.round(hx), SEA - 16 + bob, 1, Math.round(hy) + 18 - bob); g.fillStyle = '#c9d0dc'; g.fillRect(Math.round(hx) - 1, SEA + Math.round(hy) + 2, 3, 1); g.fillRect(Math.round(hx) + 1, SEA + Math.round(hy), 1, 2);
      for (const q of things) { if (q.gone) continue; if (q !== got) { q.x += q.v * dt; if (q.x < -12) q.x = 224; if (q.x > 224) q.x = -12; } const X = Math.round(q.x), Y = Math.round(q.y);
        if (q.type === 0) { DOT.bev(g, X - 7, Y - 4, 14, 9, '#F2BB66'); g.fillStyle = '#B8402F'; g.fillRect(X - 1, Y - 1, 3, 3); if (Math.floor(t * 5 + X) % 6 === 0) { g.fillStyle = '#FFFDF8'; g.fillRect(X + 5, Y - 6, 1, 3); g.fillRect(X + 4, Y - 5, 3, 1); } }
        else if (q.type === 1) { g.fillStyle = '#241C1A'; g.fillRect(X - 4, Y - 6, 7, 11); g.fillRect(X - 4, Y + 1, 12, 4); g.fillStyle = '#5c6679'; g.fillRect(X - 3, Y - 5, 5, 9); g.fillRect(X - 3, Y + 2, 10, 2); }
        else { DOT.bev(g, X - 5, Y - 6, 10, 12, '#FFFDF8', '#fff', '#c9b79a'); g.fillStyle = '#B8402F'; g.fillRect(X - 3, Y - 4, 6, 1); g.fillStyle = '#c9b79a'; g.fillRect(X - 3, Y - 1, 6, 1); g.fillRect(X - 3, Y + 2, 4, 1); } }
      k.fx.draw(g, dt);
    });
  } });