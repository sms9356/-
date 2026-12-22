G.catch = { id: 'catch', name: '복합기 폭주', cmd: '서류와 체크 서류만 결재함에 받아라', hint: '마우스나 ← → 로 결재함 이동 · 서류·체크 서류만 받은 서류로 셈 · 폭탄·야근·출장을 받으면 흘린 서류 +1(3장이면 실패) · 못 받고 떨어진 건 세지 않음', boss: '복합기가 미쳤네! 이상한 것까지 섞여 나오니 골라 받게!', time: 28,
  setup(root, c) {
    const [, g] = dots(root), hud = h('p', { class: 'dot-hud' }); root.append(hud);
    const need = c.relax ? 11 : 15, tw = 28, items = [], keys = {};
    const fx = DOT.fx(), kit = catchKit(), bg = kit.bg, ic = catchIcons(), hic = catchHi();
    /* the falling icons are drawn crisp at 4× on a layer over the dot canvas; positions stay in dot units */
    const ov = h('canvas', { class: 'lowres', width: 852, height: 548 }); ov.style.pointerEvents = 'none'; root.append(ov); const og = ov.getContext('2d'); og.imageSmoothingEnabled = false;
    let tx = 106, aim = 106, got = 0, miss = 0, acc = 0.3, t = 0, slowT = 0, stunT = 0, burstT = rand(3.5, 5.5), shakeT = 0;
    const show = () => hud.textContent = `받은 서류 ${got} / ${need} · 흘린 서류 ${miss} / 3` + (slowT > 0 ? ' · 출장 가방(느려짐)' : '');
    const pop = (x, y, txt, col) => { const el = h('b', { class: 'ct-pop' }, txt); el.style.cssText = `position:absolute;left:${x / 2.13}%;top:${y / 1.37}%;transform:translate(-50%,-50%);font:700 22px var(--body);color:${col};text-shadow:0 2px 0 #241C1A,0 0 6px rgba(0,0,0,.5);pointer-events:none;z-index:6;white-space:nowrap`; root.append(el);
      const a = el.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1.2)' }, { opacity: 1, transform: 'translate(-50%,-90%) scale(1)', offset: .3 }, { opacity: 0, transform: 'translate(-50%,-170%)' }], { duration: 900, easing: 'ease-out' }); a.onfinish = () => el.remove(); };
    c.cleanup(() => root.querySelectorAll('.ct-pop').forEach(e => e.remove()));
    show();
    c.on(root, 'pointermove', e => { aim = clamp(pt(e, root)[0] / 4, tw / 2, 213 - tw / 2); });
    c.on(window, 'keydown', e => { if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') { keys[e.code] = true; e.preventDefault(); } });
    c.on(window, 'keyup', e => { keys[e.code] = false; });
    /* what falls: the bad share grows as the tray fills; each item picks a way of falling */
    const spawn = (x0) => { const p = got / need, badP = (c.relax ? .24 : .3) + p * .16, r = Math.random();
      const k = r < badP ? (Math.random() < .4 ? 'bomb' : Math.random() < .5 ? 'ya' : 'trip') : (Math.random() < .32 ? 'chk' : 'doc');
      const good = k === 'doc' || k === 'chk', mode = pick(good ? ['fall', 'sway', 'flutter', 'flutter', 'dash', 'drift'] : ['fall', 'sway', 'dash', 'dash', 'drift', 'drift']);
      const x = x0 === undefined ? rand(10, 190) : clamp(x0 + rand(-26, 26), 8, 192);
      items.push({ k, good, mode, x, x0: x, y: 20, v: (c.relax ? rand(50, 74) : rand(60, 92)) * (1 + p * .25), ph: rand(0, 6), vx: rand(22, 46) * (Math.random() < .5 ? -1 : 1), t: 0 }); };
    c.frame(dt => {
      t += dt; acc += dt; slowT -= dt; stunT -= dt; shakeT -= dt;
      if (keys.ArrowRight || keys.ArrowLeft) aim = clamp(aim + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 160 * dt, tw / 2, 213 - tw / 2);
      const spd = stunT > 0 ? 0 : slowT > 0 ? 55 : 420; tx += clamp(aim - tx, -spd * dt, spd * dt);
      const gap = (c.relax ? .7 : .44) - got / need * (c.relax ? .1 : .12);
      if (acc > gap) { acc = 0; spawn(); }
      /* copier jam: it spits a handful at once */
      if (!c.relax) { burstT -= dt; if (burstT <= 0) { burstT = rand(4.5, 7); const bx0 = rand(40, 170); for (let i = 0; i < 3 + (got > need / 2 ? 1 : 0); i++) c.after(i * 110, () => spawn(bx0)); pop(106, 30, '복합기 폭주!', '#ff8a6a'); tone(140, .12, 'sawtooth', .05); } }
      if (slowT <= 0 && slowT > -dt * 1.5) show();
      const sx = shakeT > 0 ? Math.round(Math.sin(t * 70) * 2) : 0;
      g.save(); g.translate(sx, 0); og.clearRect(0, 0, 852, 548);
      g.drawImage(bg, 0, 0);
      g.fillStyle = Math.floor(t * 6) % 2 ? '#ff5a3c' : '#7a2a1e'; g.fillRect(160, 6, 5, 5); g.fillStyle = '#241C1A'; g.fillRect(159, 5, 7, 1); g.fillRect(159, 11, 7, 1); g.fillRect(159, 5, 1, 7); g.fillRect(165, 5, 1, 7);
      g.fillStyle = 'rgba(214,214,206,.55)'; for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; g.fillRect(Math.round(170 + u * 16 + Math.sin(u * 9 + i) * 2), Math.round(12 - u * 12), 2 + (u > .5 ? 1 : 0), 2); }
      g.fillStyle = '#9be28a'; for (let i = 0; i < 6; i++) if ((Math.floor(t * 8) + i) % 3) g.fillRect(49 + i * 6, 5, 4, 5);
      for (const it of items) {
        if (it.done) continue;
        it.t += dt; const v = it.v;
        if (it.mode === 'sway') { it.y += v * dt; it.x = clamp(it.x0 + Math.sin(it.t * 3.2 + it.ph) * 16, 4, 198); }
        else if (it.mode === 'flutter') { const s = Math.sin(it.t * 5 + it.ph); it.y += v * (.45 + .55 * s * s) * dt; it.x = clamp(it.x + Math.cos(it.t * 2.4 + it.ph) * 26 * dt, 4, 198); }
        else if (it.mode === 'dash') it.y += (it.t < .55 ? v * .35 : v * 1.9) * dt;
        else if (it.mode === 'drift') { it.y += v * .85 * dt; it.x += it.vx * dt; if (it.x < 4 || it.x > 198) { it.vx = -it.vx; it.x = clamp(it.x, 4, 198); } }
        else it.y += v * dt;
        const x = Math.round(it.x), y = Math.round(it.y), spr = it.k === 'bomb' ? hic.bomb[Math.floor(t * 8) % 2] : hic[it.k], hx = Math.round(it.x * 4 - 8 + sx * 4), hy = Math.round(it.y * 4 - 8);
        g.fillStyle = 'rgba(36,28,26,.18)'; g.fillRect(x + 1, 126, 10, 1);
        if (!it.good) { const pul = .5 + .5 * Math.sin(t * 9 + it.ph); og.fillStyle = it.k === 'trip' ? `rgba(111,159,240,${(.18 + pul * .22).toFixed(2)})` : `rgba(255,80,50,${(.16 + pul * .24).toFixed(2)})`; og.beginPath(); og.arc(hx + 32, hy + 34, 34, 0, 7); og.fill(); }
        og.save(); if (it.mode === 'flutter' || it.mode === 'sway') { og.translate(hx + 32, hy + 32); og.rotate(Math.sin(it.t * 4 + it.ph) * .18); og.translate(-hx - 32, -hy - 32); } og.drawImage(spr, hx, hy); og.restore();
        const cx = it.x + 6;
        if (it.y + 10 >= 114 && it.y < 121 && Math.abs(cx - tx) < tw / 2) {
          it.done = true;
          if (it.good) { got++; sfx.tap(); fx.add(cx, 113, ['#FFFDF8', '#F2BB66'], 6, 40); pop(cx, 104, '+1', '#FFFDF8'); show(); if (got >= need) { c.win(); return; } }
          else {
            /* a wrong item in the tray is a dropped sheet: it costs one strike, never a sheet already received */
            miss++; const name = it.k === 'bomb' ? '폭탄' : it.k === 'ya' ? '야근 서류' : '출장 서류';
            if (it.k === 'bomb') { stunT = .55; shakeT = .35; buzz(60, .6); tone(70, .25, 'sawtooth', .09); fx.add(cx, 112, ['#ff5a3c', '#F2BB66', '#241C1A', '#FFFDF8'], 22, 90); pop(cx, 100, '펑! 흘린 서류 +1', '#ff8a6a'); }
            else if (it.k === 'ya') { tone(180, .14, 'square', .06); fx.add(cx, 113, ['#B8402F', '#FFFDF8'], 10, 50); pop(cx, 100, '야근! 흘린 서류 +1', '#ff8a6a'); }
            else { slowT = 2.5; tone(240, .12, 'triangle', .06); fx.add(cx, 113, ['#3b6fd6', '#e0b04a'], 10, 50); pop(cx, 100, '출장! 흘린 서류 +1', '#9fc0ff'); }
            show();
            if (miss >= 3) { c.fail(`엉뚱한 서류를 3장째 받았습니다. 마지막은 ${name}.\n받은 서류 ${got} / ${need} · 결재함이 ${it.k === 'ya' ? '야근 일정으로' : it.k === 'trip' ? '출장 계획서로' : '폭탄 잔해로'} 엉망입니다.`); return; }
          }
        } else if (it.y > 137) { it.done = true;
          if (it.k === 'bomb') fx.add(cx, 130, ['#ff5a3c', '#F2BB66', '#241C1A'], 10, 50); }
      }
      for (let i = items.length - 1; i >= 0; i--) if (items[i].done) items.splice(i, 1);
      const bx = Math.round(tx - tw / 2);
      g.fillStyle = 'rgba(36,28,26,.25)'; g.fillRect(bx + 1, 124, tw, 2);
      for (let k2 = 0; k2 < Math.min(got, 6); k2++) { g.fillStyle = '#241C1A'; g.fillRect(bx + 4, 112 - k2 * 2, tw - 8, 3); g.fillStyle = k2 % 2 ? '#f3ead8' : '#FFFDF8'; g.fillRect(bx + 5, 113 - k2 * 2, tw - 10, 1); }
      if (slowT > 0) { g.fillStyle = '#241C1A'; g.fillRect(bx + tw - 6, 108, 8, 6); g.fillStyle = '#8a5a3a'; g.fillRect(bx + tw - 5, 109, 6, 4); g.fillStyle = '#c9a24a'; g.fillRect(bx + tw - 3, 110, 2, 1); }
      g.drawImage(kit.tray, bx, 114);
      if (stunT > 0) { g.fillStyle = 'rgba(80,80,90,.6)'; for (let i = 0; i < 3; i++) g.fillRect(bx + 6 + i * 7, 110 - ((t * 30 + i * 5) % 8), 2, 2); }
      fx.draw(g, dt); g.restore();
    });
  } };