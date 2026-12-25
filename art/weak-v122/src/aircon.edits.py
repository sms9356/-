E = [
(r"""AC_PREV_STAFF); AC_PREV_STAFF = staff.slice();""",
 r"""AC_PREV_STAFF); staff.forEach((v, i) => { if (!v) { const f = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !staff.includes(n)); staff[i] = f[Math.floor(rnd() * f.length)]; } }); AC_PREV_STAFF = staff.slice();   /* 0번 지피티는 지부장이라 직원 자리에 앉히지 않음 */"""),
(r"""    const HAS_KIT = typeof SPOT_PAINT !== 'undefined' && typeof SPOT !== 'undefined';
    const kits = HAS_KIT ? staff.map(ci => F.staffKit(ci)) : [];
    kits.forEach(k => { k.body('normal', ''); k.arms('hang', 0); });
""", r"""    /* v12.2: 직원은 사용자 전신 그림 그대로(윗몸 · 다리 두 조각, 정수 칸 이동만) · 추위/더위는 색 덧입힘과 옆의 표시로 */
    const kits = [], HP = 316, BODY = staff.map(() => null), TINT = { cold: ['#4f9bff', .24], hot: ['#ff4a2a', .2], gloom: ['#1c1c38', .4] };
    staff.forEach((ci, i) => staffParts(String(ci + 1).padStart(2, '0'), HP, p => { const o = {}; for (const tn of ['', 'cold', 'hot', 'gloom']) { const mk1 = L => { const k = document.createElement('canvas'); k.width = 400; k.height = HP + 8; const q = k.getContext('2d'); for (const n of L) q.drawImage(p[n].c, 200 + p[n].x, HP + 4 + p[n].y); if (tn) { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = TINT[tn][1]; q.fillStyle = TINT[tn][0]; q.fillRect(0, 0, 400, HP + 8); } return k; }; o[tn] = { u: mk1(['u']), l: mk1(['l', 'r']) }; } BODY[i] = o; }));
    /*@FX*/
    const CX = i => (SX[i] + 24) * 2, FT = 484, AT = f => { g.save(); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; f(); g.restore(); };
    /* 성에: 가장자리에서 자라는 얼음 가지(한 장으로 구움) */
    const frostCv = (n, len) => { const [k, q] = FXL.mk(852, 548, 1); let sd = 91; const r1 = () => { sd = sd * 16807 % 2147483647; return sd / 2147483647; }; q.lineCap = 'round';
      const br = (x, y, a, l, w, dp) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; q.strokeStyle = `rgba(228,247,255,${(.34 + w * .16).toFixed(2)})`; q.lineWidth = w; q.beginPath(); q.moveTo(x, y); q.lineTo(X, Y); q.stroke(); if (dp > 0) for (let i = 1; i < 5; i++) for (const s of [-1, 1]) br(x + (X - x) * i / 5, y + (Y - y) * i / 5, a + s * 1.02, l * (.36 - i * .045), w * .62, dp - 1); };
      for (let i = 0; i < n; i++) { const e = Math.floor(r1() * 4), v = r1(), a = [Math.PI / 2, -Math.PI / 2, 0, Math.PI][e] + (r1() - .5) * 1.1; br(e < 2 ? v * 852 : e === 2 ? -4 : 856, e < 2 ? (e ? 552 : -4) : v * 548, a, len * (.45 + r1() * .75), 1.4 + r1() * 1.4, 2); } return k; };
    const FROST = frostCv(64, 96); let DEEP = null;
    const ICE = (() => { const [k, q] = FXL.mk(150, 196); const p = [[14, 190], [6, 96], [24, 26], [66, 6], [112, 14], [142, 62], [146, 150], [136, 190]]; q.beginPath(); p.forEach((v, i) => i ? q.lineTo(...v) : q.moveTo(...v)); q.closePath(); const gr = q.createLinearGradient(0, 0, 150, 196); gr.addColorStop(0, 'rgba(226,248,255,.72)'); gr.addColorStop(.45, 'rgba(130,206,250,.4)'); gr.addColorStop(1, 'rgba(90,166,236,.62)'); q.fillStyle = gr; q.fill(); q.strokeStyle = 'rgba(240,252,255,.95)'; q.lineWidth = 3; q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; for (const v of [[[24, 40], [44, 22], [34, 128], [18, 118]], [[122, 60], [132, 70], [130, 132], [122, 126]]]) { q.beginPath(); v.forEach((w, i) => i ? q.lineTo(...w) : q.moveTo(...w)); q.fill(); } q.strokeStyle = 'rgba(255,255,255,.6)'; q.lineWidth = 1.6; q.beginPath(); q.moveTo(66, 6); q.lineTo(78, 60); q.lineTo(60, 96); q.moveTo(78, 60); q.lineTo(118, 88); q.moveTo(146, 150); q.lineTo(108, 142); q.lineTo(92, 176); q.stroke(); return k; })();
    const EM = { leaf: 0, ember: 0, fire: 0, push: 0 }; let fxNext = 0, inA = 0;
    const markX = () => (112 + (SIM.T - D.LO) / (D.HI - D.LO) * 202) * 2;
    /* 뒤쪽 효과: 바람 리본 · 쾌적한 빛 */
    const fxBack = dt => AT(() => {
      const st = Math.min(1, Math.max(0, (Math.abs(rateS) - .5) / 3.2)); inA += ((SIM.inZone && phase === 'play' ? 1 : phase === 'win' ? 1 : 0) - inA) * Math.min(1, dt * 5);
      if (inA > .02) { FXL.rays(g, 426, 100, 430, phase === 'win' ? 'gold' : 'green', inA * (phase === 'win' ? .6 : .2), t * .16); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { g.globalAlpha = inA * (.34 + .1 * Math.sin(t * 3 + i)); g.drawImage(FXGR, CX(i) - 76, FT - 26, 152, 44); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      if (st > .02 && open > .4 && phase === 'play') { const cold = rateS < 0, im = FXL.streak(cold ? 'ice' : 'orange'); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { const x0 = 312 + (i * 47 % 230), sp = .42 + (i % 5) * .07, k = (t * sp * (.7 + st * .6) + i * .173) % 1, dx = (x0 - 426) * 1.25, wob = cold ? 10 : 24, X = x0 + dx * k + Math.sin(k * 7 + i) * wob, Y = 154 + k * 316, A2 = Math.atan2(316, dx + Math.cos(k * 7 + i) * wob * 7), l = 60 + 60 * st; g.save(); g.globalAlpha = Math.sin(k * Math.PI) * (.25 + .5 * st); g.translate(X, Y); g.rotate(A2); g.drawImage(im, -l, -3.5, l, 7); g.restore(); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } });
    const FXGR = FXL.mk(64, 64)[0]; FXL.spr(FXGR.getContext('2d'), 'glow', 'green', 32, 32, 32);
    /* 앞쪽 효과: 성에 · 열기 · 입자 · 얼음 덩어리 */
    const fxFront = dt => AT(() => {
      const cold = Math.max(0, Math.min(1, (21.8 - SIM.T) / 3.3)), hot = Math.max(0, Math.min(1, (SIM.T - 26.2) / 3.3)), fk = phase === 'fail' ? t - endT : 0;
      if (phase === 'play') {
        if (SIM.inZone) { EM.leaf += dt * 7; while (EM.leaf > 1) { EM.leaf--; FXL.put(Math.random() < .5 ? { k: 'leaf', c: FXL.LEAF[Math.floor(Math.random() * 3)], x: 300 + Math.random() * 250, y: 150, vx: (Math.random() - .5) * 150, vy: 30 + Math.random() * 30, g: 26, sway: 46, r: Math.random() * 6, vr: 2, s: 5 + Math.random() * 3, life: 2.8, drag: .3 } : { k: 'star', c: 'green', x: 180 + Math.random() * 500, y: 250 + Math.random() * 200, vy: -26, s: 6, life: .8 }); } }
        if (hot > 0) { EM.ember += dt * (6 + hot * 26); while (EM.ember > 1) { EM.ember--; FXL.put({ k: 'glow', c: Math.random() < .6 ? 'orange' : 'red', x: Math.random() * 852, y: 488, vx: (Math.random() - .5) * 30, vy: -70 - Math.random() * 90, g: -20, sway: 34, r: Math.random() * 6, s: 4 + Math.random() * 6 * hot + 2, life: 1.5, a: .8 }); } }
      }
      if (cold > 0 || why0 === 'cold') { g.globalAlpha = why0 === 'cold' ? 1 : cold * .95; g.drawImage(FROST, 0, 0); g.globalAlpha = 1; FXL.edge(g, '190,232,255', why0 === 'cold' ? .75 : cold * .5); }
      if (hot > 0 || why0 === 'hot') FXL.edge(g, '255,96,24', (why0 === 'hot' ? .8 : hot * .6) * (.86 + .14 * Math.sin(t * 9)));
      if (why0 === 'cold') { if (DEEP) { g.globalAlpha = Math.min(.9, fk * 1.3); g.drawImage(DEEP, 0, 0); g.globalAlpha = 1; } for (let i = 0; i < 3; i++) { const k = Math.min(1, Math.max(0, (fk - .15 - i * .14) / .16)); if (k > 0) { const hh = 196 * (.6 + .4 * k); g.globalAlpha = k; g.drawImage(ICE, CX(i) - 75, FT + 8 - hh, 150, hh); g.globalAlpha = 1; } } }
      if (why0 === 'hot' && fk < 1.9) { EM.fire += dt * 90; while (EM.fire > 1) { EM.fire--; FXL.put({ k: 'glow', c: ['orange', 'red', 'gold'][Math.floor(Math.random() * 3)], x: Math.random() * 852, y: 492, vy: -110 - Math.random() * 170, g: -60, sway: 30, r: Math.random() * 6, s: 12 + Math.random() * 18, life: .8 + Math.random() * .4, a: .75 }); if (Math.random() < .16) FXL.put({ k: 'smoke', c: '#5a4a48', x: 330 + Math.random() * 190, y: 150, vx: (Math.random() - .5) * 50, vy: -34, s: 9, life: 1.3, a: .8 }); } }
      if (why0 === 'time') FXL.edge(g, '20,16,40', Math.min(.85, fk * 1.4));
      if (phase === 'win' && t - endT > fxNext && fxNext < 1.7) { fxNext += .3; FXL.firework(Math.random() < .5 ? 60 + Math.random() * 180 : 612 + Math.random() * 180, 110 + Math.random() * 130, ['gold', 'green', 'blue', 'pink'][Math.floor(Math.random() * 4)]); }
      FXL.step(dt); FXL.draw(g); });
    /* 맨 위: 눈금 바늘의 빛 · 글자 */
    const fxTop = dt => AT(() => { const mx = markX(), cc = SIM.inZone ? 'green' : SIM.T < D.Z0 ? 'blue' : 'orange', u = ended ? 0 : input(); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', cc, mx, 516, 24 + 5 * Math.sin(t * 7), .75); if (inA > .05) { g.globalAlpha = inA * (.35 + .15 * Math.sin(t * 5)); g.drawImage(FXGR, markOf(D.Z0) - 26, 492, markOf(D.Z1) - markOf(D.Z0) + 52, 48); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (u) { EM.push += dt * 26; while (EM.push > 1) { EM.push--; FXL.put({ k: 'streak', c: u < 0 ? 'ice' : 'orange', x: mx, y: 506 + Math.random() * 20, vx: -u * (90 + Math.random() * 120), s: 2.6, life: .3 }); } }
      if (phase !== 'play' && t - endT > .35) FXL.label(g, phase === 'win' ? `초록 구간에서 ${P.hold.toFixed(1)}초 유지 성공` : `가장 오래 버틴 시간 ${SIM.best.toFixed(1)}초 / ${P.hold.toFixed(1)}초`, 426, 268, 17, '#fff6dc'); FXL.drawPop(g); });
    const markOf = v => (112 + (v - D.LO) / (D.HI - D.LO) * 202) * 2; let why0 = '';
    c.cleanup(() => FXL.clear());
"""),
(r"""      flash = .5; c.after(400, () => play('done'));
      c.after(1250, () => c.win());""",
 r"""      flash = .25; c.after(400, () => play('done')); FXL.ring(426, 110, 420, 'gold', 14, .8); FXL.flare(426, 110, 230, 'gold', .6, .4); FXL.confetti(426, 60, 80, 700, 60); c.after(800, () => { FXL.confetti(426, 60, 40, 760, 40); play('hold', 9); }); for (let i = 0; i < 3; i++) FXL.burst(CX(i), FT - 80, 9, { k: 'star', c: ['gold', 'green'], sp: 150, g: 30, life: .9, s: 9 });
      window.__airconLast = { st: 'won', map: MAP.id, why: '', t: +SIM.real.toFixed(1) };
      c.after(2300, () => c.win());"""),
(r"""phase = 'fail'; result = why; endT = t;""", r"""phase = 'fail'; result = why0 = why; endT = t; bubbles.length = 0; fxFail(why);"""),
(r"""      c.after(1150, () => c.fail(D.FAIL_TEXT[why] + (why === 'time' ? `\n초록 구간에 ${P.hold.toFixed(1)}초 연속으로 머물러야 합니다.` : '')));
    };""", r"""      const msg = D.FAIL_TEXT[why] + (why === 'time' ? `\n초록 구간에 ${P.hold.toFixed(1)}초 연속으로 머물러야 합니다.` : why === 'cold' ? '\n추워지면 오른쪽(온도 올리기)을 누르세요.' : '\n더워지면 왼쪽(온도 내리기)을 누르세요.');
      window.__airconLast = { st: 'fail', map: MAP.id, why: msg, t: +SIM.real.toFixed(1) };
      c.after(2600, () => c.fail(msg));
    };
    const fxFail = why => { const x = markX();
      if (why === 'cold') { DEEP = frostCv(46, 210); FXL.burst(x, 510, 26, { k: 'shard', c: ['#dff5ff', '#a8dcff', '#7fc2f5'], sp: 380, ang: -1.57, spread: 1.2, g: 520, life: .9, s: 8 }); FXL.ring(426, 274, 460, 'ice', 16, .7); for (let i = 0; i < 3; i++) c.after(170 + i * 140, () => { FXL.burst(CX(i), FT - 90, 16, { k: 'shard', c: ['#eafaff', '#a8dcff'], sp: 260, g: 420, life: .7, s: 6 }); FXL.flare(CX(i), FT - 80, 90, 'ice', .35); tone(2100 + i * 240, .09, 'triangle', .03); noise(.08, 'highpass', 3600, .04); }); for (let i = 0; i < 40; i++) FXL.put({ k: 'snow', x: Math.random() * 852, y: -20 - Math.random() * 200, vy: 110 + Math.random() * 90, g: 0, sway: 50, r: Math.random() * 6, vr: 1.6, s: 5 + Math.random() * 6, life: 2.8 }); }
      else if (why === 'hot') { FXL.ring(426, 274, 460, 'orange', 16, .7); FXL.flare(426, 480, 420, 'orange', .7); noise(.9, 'lowpass', 300, .09, .7); }
      else { FXL.ring(710, 36, 120, 'red', 9, .6); FXL.burst(710, 40, 18, { c: ['red', 'orange'], sp: 260, life: .6 }); } };"""),
(r"""      if (phase === 'fail') { o.arms = 'slump'; o.expr = 'sad'; o.tint = 'gloom';""",
 r"""      if (phase === 'fail') { o.arms = 'slump'; o.expr = 'sad'; o.tint = result === 'cold' ? 'cold' : result === 'hot' ? 'hot' : 'gloom';"""),
(r"""      const k = cr.kit, X = cr.x, o = crewAnim(cr);""", r"""      const X = cr.x, o = crewAnim(cr), B = BODY[cr.i];"""),
(r"""      if (!k) return;
      const x = X + o.dx, y = SY + o.dy;
      if (o.side) { g.drawImage(k.side(o.side), x, y); return; }
      const body = k.body(o.expr, o.tint), arms = k.arms(o.arms, o.k), u = o.up;
      g.drawImage(body, 0, 0, 48, 44, x, y + u, 48, 44); g.drawImage(body, 0, 44, 48, 28, x, y + 44, 48, 28);
      g.drawImage(arms, x, y + u);
    }""", r"""      if (!B) return;
      const T0 = B[o.tint] || B[''], bx = (X + 24) * 4 - 200 + (phase === 'fail' && result === 'cold' ? 0 : o.dx * 3), by = (SY + 72) * 4 - HP - 4 + (phase === 'win' ? o.dy * 4 : 0) - Math.round(cr.hop || 0) * 2;
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(T0.l, bx, by); g.drawImage(T0.u, bx, by + (phase === 'fail' ? 3 : o.up * 2)); g.restore();
      /* 옆의 표시: 떨림 줄 · 김 · 음표 · 느낌표 */
      if (phase !== 'play') return;
      AT(() => { const hx = CX(cr.i), hy = FT - 118, b = cr.shown;
        if (b <= 1) { g.strokeStyle = b ? 'rgba(190,232,255,.8)' : '#e2f7ff'; g.lineWidth = b ? 2 : 3; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x0 = hx + s * (62 + i * 9) + (Math.floor(t * 16) % 2) * 2; g.beginPath(); for (let j = 0; j < 5; j++) g.lineTo(x0 + (j % 2 ? 4 : -4), hy + j * 9 + i * 5); g.stroke(); } }
        else if (b >= 3) for (const s of [-1, 1]) { const k2 = (t * .9 + cr.i * .3 + (s > 0 ? .5 : 0)) % 1; g.strokeStyle = `rgba(255,${b === 4 ? 120 : 176},90,${(1 - k2) * .85})`; g.lineWidth = b === 4 ? 4 : 2.6; g.lineCap = 'round'; g.beginPath(); for (let j = 0; j < 7; j++) g.lineTo(hx + s * 62 + Math.sin(j * 1.1 + t * 6) * 5, hy + 10 - k2 * 34 - j * 5); g.stroke(); }
        const tr = cr.tr && t < cr.trEnd ? cr.tr : ''; if (tr === '놀람') FXL.label(g, '!', hx + 58, hy - 30, 30, '#ffd86a'); else if (tr === '안도' || tr === '엄지') { FXL.label(g, '♪', hx + 60, hy - 24 - Math.abs(Math.sin(t * 6)) * 6, 24, '#9dffb8'); } else if (tr === '불만') FXL.label(g, '…', hx + 60, hy - 26, 26, '#ffffff'); });
    }"""),
(r"""kitPaints: kits.map(k => k.paints())""", r"""kitPaints: kits.length"""),
(r"""        setT: v => { SIM.T = v; },""", r"""        setT: v => { SIM.T = v; }, st: () => ({ st: phase === 'win' ? 'won' : phase, t, endT: ended ? t - endT : 0, ready: BODY.every(Boolean), map: MAP.id, T: SIM.T, held: SIM.held, hold: P.hold, rate: SIM.rate }), hold: d => { key.L = d < 0; key.R = d > 0; },"""),
(r"""if (u !== lastU && u) { play(u < 0 ? 'down' : 'up'); pressT = 0; }""",
 r"""if (u !== lastU && u) { play(u < 0 ? 'down' : 'up'); pressT = 0; FXL.ring(u < 0 ? 88 : 764, 516, 62, u < 0 ? 'ice' : 'orange', 5, .35); FXL.flare(u < 0 ? 88 : 764, 516, 70, u < 0 ? 'blue' : 'orange', .25, .6); }"""),
(r"""if (SIM.inZone && !wasIn) { play('enter'); say('쾌적합니다!', '#B1ED73'); holdTick = 0; pushedHint = false; }""",
 r"""if (SIM.inZone && !wasIn) { play('enter'); say('쾌적합니다!', '#B1ED73'); holdTick = 0; pushedHint = false; const mx = markX(); FXL.ring(mx, 516, 70, 'green', 7, .45); FXL.flare(mx, 510, 110, 'green', .4); FXL.burst(mx, 500, 16, { c: ['green', 'white'], ang: -1.57, spread: .9, sp: 250, life: .55 }); FXL.ring(426, 110, 220, 'green', 6, .6); crew.forEach(cr => { cr.hv = 60; }); }"""),
(r"""if (!SIM.inZone && wasIn) { play('leave');""",
 r"""if (!SIM.inZone && wasIn) { play('leave'); { const mx = markX(), lo = SIM.T < D.Z0; FXL.burst(mx, 508, 12, { k: lo ? 'shard' : 'streak', c: lo ? ['#dff5ff', '#8fd0ff'] : ['orange', 'red'], ang: -1.57, spread: 1, sp: 200, life: .5, s: lo ? 5 : 3 }); FXL.ring(mx, 516, 46, lo ? 'blue' : 'orange', 5, .35); if (SIM.best > .8) FXL.pop('처음부터 다시', 426, 40, '#ffb48a', 17, { life: 1.1, rise: 10 }); }"""),
(r"""if (n > holdTick) { holdTick = n; play('hold', n); }""",
 r"""if (n > holdTick) { holdTick = n; play('hold', n); const mx = markX(); FXL.pop(n + '초!', 426, 38, '#c8ff9a', 20 + n * 2, { life: .8, rise: 10 }); FXL.ring(mx, 516, 44 + n * 8, 'green', 5, .4); FXL.burst(24 + Math.min(1, SIM.held / P.hold) * 248, 50, 8, { k: 'star', c: ['green', 'gold'], sp: 90, g: 60, life: .6, s: 6 }); crew.forEach(cr => { cr.hv = 40 + n * 5; }); }"""),
(r"""{ play(w < 0 ? 'lowWarn' : 'highWarn'); crew.forEach""", r"""{ play(w < 0 ? 'lowWarn' : 'highWarn'); FXL.ring(markX(), 516, 90, w < 0 ? 'ice' : 'red', 9, .5); FXL.flare(w < 0 ? 0 : 852, 274, 260, w < 0 ? 'ice' : 'red', .5, .7); crew.forEach"""),
(r"""      PT.step(dtr);
""", r"""      PT.step(dtr); for (const cr of crew) if (cr.hv || cr.hop) { cr.hv = (cr.hv || 0) - 420 * dtr; cr.hop = Math.max(0, (cr.hop || 0) + cr.hv * dtr); if (!cr.hop && cr.hv < 0) cr.hv = 0; }
"""),
(r"""      PT.draw(g);
      crew.forEach(drawCrew);""", r"""      PT.draw(g); fxBack(dtr);
      crew.forEach(drawCrew);"""),
(r"""      if (flash > 0) R(g, 0, 0, W, H, `rgba(255,250,230,${flash * .5})`);
""", r"""      fxFront(dtr);
      if (flash > 0) R(g, 0, 0, W, H, `rgba(255,250,230,${flash * .5})`);
"""),
(r"""      hud();
    });""", r"""      hud(); fxTop(dtr);
    });"""),
]
