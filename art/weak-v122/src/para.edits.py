E = [
(r"""      drawPlayer();
""", r"""      if (state === 'WIN' && wt > .9) FXL.rays(g, Math.round(st.x), Math.round(scrY(st.d)), 330, 'gold', Math.min(.55, (wt - .9) * 2), FS.t * .35);   /* 빛살은 사람 뒤에 */
      drawPlayer();
"""),
(r""" · ${e.force < 0 ? '왼쪽' : '오른쪽'}으로`""", r""" · ${e.force < 0 ? '왼쪽' : '오른쪽'}`"""),
(r"""    const plq = el('div', 'pc-plq',""", r"""    /*@FX*/
    /* v12.2 효과(놀이 화면 600×386 위의 고운 캔버스, 판정과 무관): 낙하산 끝 바람 꼬리 · 스치듯 피한 불꽃 · 층 통과 빛 · 돌풍 · 착지 충격파 · 축포 */
    const fxc = h('canvas', { width: 1200, height: 772, style: 'position:absolute;left:0;top:0;width:600px;height:386px;pointer-events:none;image-rendering:auto' }), fg = fxc.getContext('2d');
    const FS = { t: 0, tips: [[], []], line: null, near: new Map(), n: 0, ev: 0, hurt: null, wave: 0, dep: false, next: 1, warm: 0 };
    const plq = el('div', 'pc-plq',"""),
(r"""[cv, halfL, halfR,""", r"""[cv, fxc, halfL, halfR,"""),
(r"""if (it > .35 && !cov.snd.deploy) snd('deploy');""", r"""if (it > .35 && !cov.snd.deploy) { snd('deploy'); const y = scrY(st.d) - 78; FXL.ring(st.x, y, 96, 'white', 7, .45); FXL.flare(st.x, y, 110, 'gold', .4); FXL.burst(st.x, y, 20, { c: ['white', 'gold'], sp: 300, g: 0, life: .5 }); for (let i = 0; i < 8; i++) FXL.put({ k: 'smoke', c: '#ffffff', x: st.x, y, vx: Math.cos(i * .785) * 130, vy: Math.sin(i * .785) * 70, drag: 3, s: 8, life: .6, a: .7 }); FXL.pop('활짝!', st.x, y - 24, '#ffe28a', 22, { life: .8, rise: 16 }); }"""),
(r"""      snd('land'); for (let i = 0;""", r"""      snd('land'); { const y = scrY(st.d) + 34; FXL.ring(st.x, y, 190, 'white', 10, .55); FXL.ring(st.x, y, 120, 'blue', 7, .4); FXL.flare(st.x, y, 150, 'gold', .5); for (const s of [0, Math.PI]) { FXL.burst(st.x, y, 14, { c: ['white', 'gold'], ang: s, spread: .35, sp: 380, g: 60, life: .5 }); for (let i = 0; i < 7; i++) FXL.put({ k: 'smoke', c: '#efe6d0', x: st.x, y: y - 4, vx: (s ? -1 : 1) * (60 + i * 34), vy: -12 - i * 3, drag: 2, s: 8, life: .8, a: .8 }); } camShake = .2; }
      window.__paraFx = FS.n; c.after(900, () => { FXL.confetti(300, 80, 60, 520); FXL.flare(300, 120, 260, 'gold', .6); }); for (let i = 0; i < 6; i++) c.after(950 + i * 240, () => FXL.firework(i % 2 ? 470 + Math.random() * 90 : 40 + Math.random() * 90, 60 + Math.random() * 100, ['gold', 'green', 'pink', 'blue'][i % 4]));
      for (let i = 0;"""),
(r"""      c.after(2500, () => c.win());""", r"""      c.after(2900, () => c.win());"""),
(r"""h('div', null, '오늘도 고생하셨습니다!')]); });""", r"""h('div', null, FS.n ? `아슬아슬하게 피한 장애물 ${FS.n}개` : '오늘도 고생하셨습니다!')]); });"""),
(r"""flashEl.classList.add('on'); faceK = 'fail';""", r"""flashEl.classList.add('on'); faceK = 'fail';
      { const r = D.rectAt(o, st.t, st.evT), hx = Math.max(r[0], Math.min(r[0] + r[2], st.x)), hy = scrY(Math.max(r[1], Math.min(r[1] + r[3], st.d - 6))); FS.hurt = { x: hx, y: hy, t: 0, r: [r[0], scrY(r[1]), r[2], r[3]] }; FXL.flare(hx, hy, 130, 'red', .4); FXL.ring(hx, hy, 110, 'red', 10, .45); FXL.ring(hx, hy, 70, 'white', 5, .3); FXL.burst(hx, hy, 26, { c: ['gold', 'red', 'white'], sp: 360, life: .6 }); FXL.burst(hx, hy, 14, { k: 'chip', c: ['#c9c2d8', '#7a7390', '#ffd34d'], sp: 230, lift: 90, g: 700, life: 1, s: 3.4 }); for (let i = 0; i < 10; i++) FXL.put({ k: 'leaf', c: ['#ffffff', '#ffd0d0', '#ffe9a8'][i % 3], x: st.x + (Math.random() - .5) * 60, y: hy - 60, vx: (Math.random() - .5) * 120, vy: -20 - Math.random() * 40, g: 60, sway: 40, r: Math.random() * 6, vr: 3, s: 6, life: 1.9 }); }"""),
(r"""if (left > 0) snd('floor');""", r"""if (left > 0) snd('floor'); if (left > 0) FS.line = { y: D.TOP + (D.NF - left) * D.FH, t: 0, s: left + '층' };"""),
(r"""        if (e.force) { snd('gust');""", r"""        FXL.ring(st.x, scrY(st.d) - 40, 120, e.force ? 'ice' : 'gold', 5, .4);
        if (e.force) { snd('gust'); for (let i = 0; i < 16; i++) FXL.put({ k: i % 3 ? 'leaf' : 'paper', c: i % 3 ? FXL.LEAF[i % 3] : '#fffdf6', x: e.force > 0 ? -20 - Math.random() * 160 : 620 + Math.random() * 160, y: Math.random() * 380, vx: Math.sign(e.force) * (300 + Math.random() * 190), vy: -20 + Math.random() * 40, g: 10, sway: 30, r: Math.random() * 6, vr: 8, s: 4 + Math.random() * 3, life: 2.2 }); }
        if (e.force) {"""),
(r"""      /* 가까운 장애물 경고(노란 ! · 가장자리 빛 · 긴장한 표정 · 짧은 삐) */
""", r"""      /* 스치듯 피하기(점수 · 판정 없음, 보기만): 옆을 지나는 동안 가장 좁았던 틈 */
      for (let i = 0; i < M.obs.length; i++) { const o = M.obs[i], r = D.hitOf(D.rectAt(o, st.t, st.evT)), a = st.d + D.PT, b = st.d + D.PB; if (r[1] > b || r[1] + r[3] < a - 60) continue;
        if (r[1] < b && r[1] + r[3] > a) { const gap = Math.max(r[0] - (st.x + 27), (st.x - 27) - (r[0] + r[2])), was = FS.near.get(i); if (!was || gap < was.g) FS.near.set(i, { g: gap, s: r[0] > st.x ? 1 : -1 }); }
        else if (r[1] + r[3] <= a) { const q = FS.near.get(i); if (q && !q.done) { q.done = true; if (q.g < 13) { FS.n++; const y = scrY(st.d) - 70, x = st.x + q.s * 34; FXL.burst(x, y, 16, { c: ['gold', 'white'], ang: -1.57, spread: .7, sp: 260, g: 260, life: .5 }); FXL.flare(x, y, 60, 'gold', .3); FXL.pop('아슬아슬!', Math.max(60, Math.min(540, st.x - q.s * 30)), y - 34, '#ffe28a', 19, { life: .8, rise: 30 }); tone(1480, .05, 'triangle', .03); tone(1976, .07, 'triangle', .03, .05); } } } }
      /* 가까운 장애물 경고(노란 ! · 가장자리 빛 · 긴장한 표정 · 짧은 삐) */
"""),
(r"""    /* ---------- 자동 조종(검사 전용""", r"""    /* ---------- v12.2 효과 그리기 ---------- */
    const [VEIL, vq] = FXL.mk(120, 8); { const gr = vq.createLinearGradient(0, 0, 120, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(230,246,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); vq.fillStyle = gr; vq.beginPath(); vq.ellipse(60, 4, 60, 2.6, 0, 0, 7); vq.fill(); }
    const drawFxs = dt => { FS.t += dt; FXL.step(dt); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, 1200, 772); fg.setTransform(2, 0, 0, 2, 0, 0); const px = st.x, py = scrY(st.d), play1 = state === 'PLAY';
      /* 옆 하늘의 구름과 속도 줄(건물 앞은 비움) */
      if (state !== 'FAIL') { fg.globalAlpha = .3; for (let i = 0; i < 8; i++) { const L = i % 2, y = ((i * 97 - cam * (.7 + (i % 3) * .15)) % 460 + 460) % 460 - 40; fg.drawImage(VEIL, (L ? 548 : -66) + (i % 3) * 7, y, 110, 9 + (i % 3) * 4); } if (play1) { fg.globalAlpha = .55; fg.fillStyle = '#ffffff'; for (let i = 0; i < 12; i++) { const y = ((i * 131 - cam * 2.6) % 470 + 470) % 470 - 50; fg.fillRect(i % 2 ? 546 + (i * 7) % 50 : 4 + (i * 11) % 50, y, 1.4, 26 + (i % 4) * 8); } } fg.globalAlpha = 1; }
      /* 사람 둘레의 은은한 빛(어두운 배경에서 위치가 잘 보이게) */
      if (state !== 'FAIL') { fg.globalCompositeOperation = 'lighter'; FXL.spr(fg, 'glow', state === 'WIN' ? 'gold' : 'white', px, py - 34, state === 'WIN' ? 120 : 84, .2); fg.globalCompositeOperation = 'source-over'; }
      /* 층 통과 빛 */
      if (FS.line) { const L = FS.line; L.t += dt; const u = L.t / .7, y = scrY(L.y); if (u >= 1) FS.line = null; else { fg.globalCompositeOperation = 'lighter'; fg.globalAlpha = (1 - u) * .85; fg.drawImage(FXL.streak('gold'), 60, y - 3, 480 * Math.min(1, u * 3), 6); fg.globalAlpha = 1; for (const x of [62, 538]) FXL.spr(fg, 'glow', 'gold', x, y, 22, 1 - u); fg.globalCompositeOperation = 'source-over'; FXL.label(fg, L.s, 30, Math.max(20, Math.min(366, y)), 16, '#ffe28a'); } }
      /* 낙하산 양 끝의 바람 꼬리 */
      const tl = tilt * Math.PI / 180; FS.tips.forEach((A2, i) => { if (play1 || (state === 'INTRO' && it > .8)) { const s = i ? 1 : -1; A2.push([px + s * 42 * Math.cos(tl), st.d - 74 + s * 42 * Math.sin(tl)]); } else A2.shift(); while (A2.length > 26) A2.shift(); if (A2.length > 2) { fg.lineCap = 'round'; for (let j = 1; j < A2.length; j++) { const a = j / A2.length; fg.strokeStyle = `rgba(${st.wind ? '170,226,255' : '255,255,255'},${(a * .5).toFixed(2)})`; fg.lineWidth = .6 + a * 2; fg.beginPath(); fg.moveTo(A2[j - 1][0], scrY(A2[j - 1][1])); fg.lineTo(A2[j][0], scrY(A2[j][1])); fg.stroke(); } } });
      if (play1 && uNow()) { FS.wave += dt * 34; while (FS.wave > 1) { FS.wave--; FXL.put({ k: 'streak', c: 'ice', x: px - uNow() * 30, y: py - 74 + Math.random() * 90, vx: -uNow() * (110 + Math.random() * 90), vy: -90, s: 2, life: .28, a: .8 }); } }
      if (play1 && st.wind) { const s = Math.sign(st.wind); for (let i = 0; i < 9; i++) { const x = ((i * 83 + FS.t * 430 * s * (.8 + i % 3 * .2)) % 760 + 760) % 760 - 110, y = 24 + (i * 47) % 350; fg.globalAlpha = .6; fg.save(); fg.translate(x + 60, y + Math.sin(FS.t * 5 + i) * 7); fg.scale(s, 1); fg.drawImage(VEIL, -60, -5, 120, 10); fg.restore(); } fg.globalAlpha = 1; }
      if (play1 && st.fallMul !== 1) { FS.ev += dt * 30; while (FS.ev > 1) { FS.ev--; const up = st.fallMul < 1; FXL.put({ k: up ? 'glow' : 'streak', c: up ? 'ice' : 'white', x: px + (Math.random() - .5) * 120, y: up ? py + 70 : -10, vy: up ? -190 : 420, vx: 0, s: up ? 5 : 2.4, life: up ? .8 : .7, a: .7 }); } }
      /* 착지장 빛기둥 */
      const gy = scrY(G) - 2; if (gy < H + 30 && state !== 'FAIL') { const k = .5 + .5 * Math.sin(FS.t * 5); fg.globalCompositeOperation = 'lighter'; FXL.spr(fg, 'glow', 'blue', px, gy, 60 + k * 10, .5); fg.globalAlpha = .5 + .3 * k; fg.drawImage(VEIL, 90, gy - 5, 420, 11); fg.globalCompositeOperation = 'source-over'; fg.globalAlpha = 1; }
      if (FS.hurt) { const q = FS.hurt; q.t += dt; FXL.edge(fg, '150,14,20', Math.min(.7, q.t * 3), 600, 386); if (q.t > .3) { const p = 3 + 2 * Math.sin(FS.t * 9); fg.strokeStyle = '#ff5a48'; fg.lineWidth = 3; fg.setLineDash([9, 6]); fg.lineDashOffset = -FS.t * 30; fg.beginPath(); fg.roundRect(q.r[0] - p, q.r[1] - p, q.r[2] + p * 2, q.r[3] + p * 2, 6); fg.stroke(); fg.setLineDash([]); FXL.label(fg, '여기 부딪힘', Math.max(56, Math.min(544, q.r[0] + q.r[2] / 2)), q.r[1] > 34 ? q.r[1] - 16 : q.r[1] + q.r[3] + 18, 15, '#ffb0a4'); } }
      const rem = (c.limit - c.elapsed()) / 1000; FS.warm += ((play1 && rem < 4 ? 1 : 0) - FS.warm) * Math.min(1, dt * 4); if (FS.warm > .02) FXL.edge(fg, '255,70,40', FS.warm * (.3 + .14 * Math.sin(FS.t * 9)), 600, 386);
      FXL.draw(fg); FXL.drawPop(fg); };
    c.cleanup(() => FXL.clear());

    /* ---------- 자동 조종(검사 전용"""),
(r"""    c.frame(dt => { update(dt); draw(); });""", r"""    c.frame(dt => { update(dt); draw(); drawFxs(dt); });"""),
]
