  setup2D(root, c) {
    const W = root.clientWidth, H = root.clientHeight, need = c.relax ? 14 : 20, baseY = H - 70, ph = Math.min(32, Math.floor((baseY - 70) / (need + 1)));
    const hud = h('p', { class: 'dot-hud' }); root.insertAdjacentHTML('afterbegin', SNEAK_BG); root.append(h('div', { class: 'st-desk' }), hud);
    let w = 220, left = W / 2 - 110, n = 0, x = 0, dir = 1, cur = null;
    const tierOf5 = () => Math.min(3, Math.floor(n / 5));
    const show = () => hud.textContent = `쌓은 서류 ${n} / ${need} · 속도 ${tierOf5() + 1}단계`;
    const spawn = () => { cur = h('div', { class: 'st-paper mv' }, `결재 서류 ${n + 1}`); cur.style.width = w + 'px'; cur.style.height = (ph - 2) + 'px'; root.append(cur); dir = Math.random() < .5 ? 1 : -1; x = dir > 0 ? 0 : W - w; };
    const drop = e => {
      if (e && e.preventDefault) e.preventDefault(); if (c.over || !cur) return;
      const off = x - left, overlap = w - Math.abs(off);
      if (overlap <= 8) { c.fail(`서류가 더미를 벗어나 바닥에 흩어졌습니다.\n쌓은 서류 ${n} / ${need} · 속도 ${tierOf5() + 1}단계에서 손이 미끄러졌습니다.`); return; }
      if (Math.abs(off) <= 8) { cur.classList.add('good'); sfx.ok(); const g = Math.min(8, 220 - w); w += g; left = clamp(left - g / 2, 0, W - w); } else { left = Math.max(x, left); w = overlap; sfx.tap(); }
      cur.classList.remove('mv'); cur.style.width = w + 'px'; cur.style.transform = `translate(${left}px,${baseY - (n + 1) * ph}px)`;
      n++; show(); cur = null;
      if (n >= need) c.win(); else spawn();
    };
    c.on(root, 'pointerdown', drop);
    c.on(window, 'keydown', e => { if (e.code === 'Space' && !e.repeat) drop(e); });
    show(); spawn();
    c.frame(dt => {
      if (!cur) return;
      x += dir * (c.relax ? 210 : 280) * [1, 1.2, 1.4, 1.62][tierOf5()] * dt;
      if (x < 0) { x = 0; dir = 1; } if (x > W - w) { x = W - w; dir = -1; }
      cur.style.transform = `translate(${x}px,${baseY - (n + 1) * ph - 14}px)`;
    });
  },
