add({ id: 'key', name: '캐비닛 열쇠', cmd: '견본과 이가 똑같은 열쇠를 골라라', hint: '위 견본과 톱니 높이가 모두 같은 열쇠 클릭 (숫자 키) · 틀리면 실패', boss: '캐비닛 잠그고 가야지. 열쇠가 어느 거더라?', time: 20, lv: 2, icon: '🗝️',
  setup(root, c) {
    const k = KD(root, c), g = k.g, need = c.relax ? 1 : 2, NK = 5, bg = BG.wood(q => { DOT.bev(q, 54, 16, 105, 38, '#FFFDF8', '#fff', '#c9b79a'); });
    let n = 0, tgt, keys, at, lock = false;
    const make = () => { tgt = Array.from({ length: 6 }, () => irand(1, 5)); at = irand(0, NK - 1); const seen = new Set([tgt.join('')]); keys = []; for (let i = 0; i < NK; i++) { if (i === at) { keys.push(tgt.slice()); continue; } let v; do { v = tgt.slice(); const j = irand(0, 5); v[j] = clamp(v[j] + (Math.random() < .5 ? 1 : -1) * (n ? 1 : irand(1, 2)), 1, 5); if (Math.random() < .4) { const j2 = irand(0, 5); v[j2] = clamp(v[j2] + pick([-1, 1]), 1, 5); } } while (seen.has(v.join(''))); seen.add(v.join('')); keys.push(v); } lock = false; k.hud(`맞춘 열쇠 ${n} / ${need}`); }; make();
    const drawKey = (x, y, teeth, col) => { g.fillStyle = '#241C1A'; g.fillRect(x - 1, y - 1, 16, 16); g.fillStyle = col; g.fillRect(x, y, 14, 14); g.fillStyle = '#241C1A'; g.fillRect(x + 4, y + 4, 6, 6); g.fillStyle = '#FFFDF8'; g.fillRect(x + 5, y + 5, 4, 4); g.fillStyle = '#241C1A'; g.fillRect(x + 14, y + 3, 28, 6); g.fillStyle = col; g.fillRect(x + 14, y + 4, 27, 4); teeth.forEach((hh, i) => { g.fillStyle = '#241C1A'; g.fillRect(x + 17 + i * 4, y + 8, 4, hh + 2); g.fillStyle = col; g.fillRect(x + 18 + i * 4, y + 8, 2, hh + 1); }); };
    const KX = i => 6 + (i % 3) * 70 + (i > 2 ? 35 : 0), KY = i => i > 2 ? 104 : 70;
    const choose = i => { if (lock || i < 0 || i >= NK) return; if (i === at) { lock = true; n++; sfx.ok(); k.fx.add(KX(i) + 22, KY(i) + 6, ['#F2BB66', '#FFFDF8'], 12, 60); if (n >= need) c.after(350, () => c.win()); else c.after(500, make); } else c.fail('열쇠가 구멍에서 돌아가지 않습니다.\n톱니 하나가 견본과 달랐습니다.'); };
    k.onTap = (x, y) => { for (let i = 0; i < NK; i++) if (x >= KX(i) - 3 && x <= KX(i) + 48 && y >= KY(i) - 4 && y <= KY(i) + 20) { choose(i); return; } }; k.onKey = code => { const m = /^(?:Digit|Numpad)([1-5])$/.exec(code); if (m) choose(+m[1] - 1); };
    c.frame(dt => {
      g.drawImage(bg, 0, 0); k.txt('견본', 70, 30, '#75655A'); drawKey(84, 26, tgt, '#8a94a6');
      for (let i = 0; i < NK; i++) { const hov = k.mx >= KX(i) - 3 && k.mx <= KX(i) + 48 && k.my >= KY(i) - 4 && k.my <= KY(i) + 20; if (hov) { g.fillStyle = 'rgba(255,253,248,.4)'; g.fillRect(KX(i) - 4, KY(i) - 5, 53, 26); } g.fillStyle = 'rgba(36,28,26,.25)'; g.fillRect(KX(i) + 1, KY(i) + 16, 40, 1); drawKey(KX(i), KY(i), keys[i], '#F2BB66'); k.txt(String(i + 1), KX(i) + 7, KY(i) - 3, '#FFFDF8'); }
      k.fx.draw(g, dt);
    });
  } });