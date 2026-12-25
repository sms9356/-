E = [
(r"""SIGN_LAST_SCENE); SIGN_LAST_SCENE = sid;""",
 r"""SIGN_LAST_SCENE); if (window.__signTest && names.includes(window.__signTest.map)) sid = window.__signTest.map; SIGN_LAST_SCENE = sid;"""),
(r"""    c.frame(dt => draw(dt / (c.speed || 1)));
""", r"""    c.frame(dt => draw(dt / (c.speed || 1)));
    /*@FX*/
    /* v12.2 효과: 도장 충격파 · 서류함으로 날아가는 빛 · 처리 표시등 · 연속 처리 테두리 빛 · 경보 · 축포. 서류 위에는 도장 찍는 순간만 그림 */
    const fxc = h('canvas', { width: 1704, height: 1096, style: 'position:absolute;left:0;top:0;width:852px;height:548px;z-index:9;pointer-events:none' }), fg = fxc.getContext('2d'); root.append(fxc);
    const FS = { log: [], t: 0, comets: [], comboT: 9, alarm: -1, win: -1, marks: null, shk: 0, next: 0 };
    const [LEDB, lq] = FXL.mk(total * 20 + 22, 26); { lq.fillStyle = '#15131f'; lq.beginPath(); lq.roundRect(1, 1, total * 20 + 20, 24, 12); lq.fill(); lq.strokeStyle = '#4a4668'; lq.lineWidth = 2; lq.stroke(); lq.fillStyle = 'rgba(255,255,255,.12)'; lq.beginPath(); lq.roundRect(6, 4, total * 20 + 10, 5, 3); lq.fill(); for (let i = 0; i < total; i++) { lq.fillStyle = '#2c2a3e'; lq.beginPath(); lq.arc(21 + i * 20, 13, 5.6, 0, 6.29); lq.fill(); } }
    const LX = 426 - total * 10 + 10, LY0 = 430, SCRB = [86, 36, 680, 372];
    const edgePt = u => { const [x, y, w, hh] = SCRB, L = 2 * (w + hh); let d = ((u % 1) + 1) % 1 * L; if (d < w) return [x + d, y]; d -= w; if (d < hh) return [x + w, y + d]; d -= hh; if (d < w) return [x + w - d, y + hh]; return [x, y + hh - (d - w)]; };
    const cometGo = yes => FS.comets.push({ yes, t: 0 });
    const fxFrame = dt => {
      FS.t += dt; FS.comboT += dt; FXL.step(dt); fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, 1704, 1096); fg.setTransform(2, 0, 0, 2, 0, 0);
      FS.shk = Math.max(0, FS.shk - dt * 9); const sx = FS.shk ? Math.round((Math.random() - .5) * FS.shk * 2) : 0, sy = FS.shk ? Math.round((Math.random() - .5) * FS.shk) : 0, tf = sx || sy ? `translate(${sx}px,${sy}px)` : ''; if (scr.style.transform !== tf) scr.style.transform = tf;
      /* 처리 표시등: 한 장마다 하나씩 켜짐 */
      fg.drawImage(LEDB, 426 - total * 10 - 11, LY0 - 13, total * 20 + 22, 26);
      FS.log.forEach((v, i) => { const x = LX + i * 20, k = v.t = Math.min(1, v.t + dt * 4), cc = v.bad ? 'red' : v.yes ? 'green' : 'orange'; FXL.spr(fg, 'glow', cc, x, LY0, 15 - 4 * k, .95); fg.fillStyle = v.bad ? '#ff5a48' : v.yes ? '#5ff0a0' : '#ffa468'; fg.beginPath(); fg.arc(x, LY0, 5.6 + 5 * (1 - k), 0, 6.29); fg.fill(); fg.fillStyle = 'rgba(255,255,255,.75)'; fg.fillRect(x - 2.5, LY0 - 3.5, 3, 2); });
      if (ready && !finished && idx < total) { const x = LX + idx * 20; fg.globalAlpha = .45 + .4 * Math.sin(FS.t * 5); fg.strokeStyle = '#ffd86a'; fg.lineWidth = 2; fg.beginPath(); fg.arc(x, LY0, 7.5, 0, 6.29); fg.stroke(); fg.globalAlpha = 1; }
      /* 연속 처리: 화면 테두리를 도는 빛 */
      if (streak >= 3 && FS.alarm < 0) { const n = Math.min(10, 2 + Math.floor(streak / 2)), cc = streak >= 15 ? 'pink' : streak >= 10 ? 'gold' : streak >= 5 ? 'green' : 'blue'; fg.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const [x, y] = edgePt(FS.t * .16 + i / n - j * .007); FXL.spr(fg, 'glow', cc, x, y, 15 - j * 2, .8 - j * .14); } fg.globalCompositeOperation = 'source-over';
        const k = Math.max(0, 1 - FS.comboT / .22), px = Math.round(17 + k * 9); FXL.label(fg, `연속 ${streak}`, 716, LY0 + 1, px, streak >= 10 ? '#ffd86a' : '#c8ffe0'); }
      for (let i = FS.comets.length - 1; i >= 0; i--) { const m = FS.comets[i]; m.t += dt; const u = Math.min(1, m.t / .24), P0 = m.yes ? [600, 130, 745, 105, 722, 300] : [252, 130, 107, 105, 130, 300], q = v => { const w = 1 - v; return [w * w * P0[0] + 2 * w * v * P0[2] + v * v * P0[4], w * w * P0[1] + 2 * w * v * P0[3] + v * v * P0[5]]; };
        fg.globalCompositeOperation = 'lighter'; for (let j = 0; j < 9; j++) { const [x, y] = q(Math.max(0, u - j * .05)); FXL.spr(fg, 'glow', m.yes ? 'green' : 'orange', x, y, 20 - j * 1.8, .8 - j * .08); } fg.globalCompositeOperation = 'source-over'; const [x, y] = q(u); FXL.spr(fg, 'star', 'white', x, y, 10);
        if (u >= 1) { FS.comets.splice(i, 1); FXL.burst(x, y, 12, { c: m.yes ? ['green', 'gold'] : ['orange', 'white'], ang: -1.57, spread: 1.1, sp: 190, life: .5 }); FXL.ring(x, y, 34, m.yes ? 'green' : 'orange', 4, .35); FXL.pop('+1', x, y - 34, m.yes ? '#9dffc4' : '#ffc49a', 17, { life: .55 }); } }
      if (FS.win >= 0) { FS.win += dt; FXL.rays(fg, 426, 215, 470, 'gold', Math.min(.55, FS.win), FS.t * .3); if (FS.win > FS.next && FS.win < 1.9) { FS.next += .32; FXL.firework(rand(0, 1) < .5 ? rand(70, 180) : rand(672, 782), rand(70, 230), pick(['gold', 'green', 'pink', 'blue'])); } }
      if (FS.alarm >= 0) { FS.alarm += dt; const a = Math.min(1, FS.alarm * 6); for (const [x, d] of [[60, 1], [792, -1]]) { FXL.rays(fg, x, 26, 300, 'red', .5 * a, d * FS.t * 3.2); FXL.spr(fg, 'glow', 'red', x, 26, 46 + 14 * Math.sin(FS.t * 12), .9 * a); } FXL.edge(fg, '255,40,30', a * (.42 + .2 * Math.sin(FS.t * 9)));
        if (FS.marks && FS.alarm > .25) FS.marks.forEach((m, i) => { const k = Math.min(1, (FS.alarm - .25 - i * .1) / .18); if (k <= 0) return; const p = 2 * Math.sin(FS.t * 8); fg.globalAlpha = k; fg.strokeStyle = m.ok ? '#2fae66' : '#e0322a'; fg.lineWidth = 4; fg.beginPath(); fg.roundRect(m.x + 3 - p, m.y + 24 - p, m.w - 6 + p * 2, m.h - 28 + p * 2, 9); fg.stroke(); FXL.label(fg, m.ok ? '있음' : '빠짐', m.x + m.w / 2, m.y + m.h - 5, Math.round(17 * (1.5 - .5 * k)), m.ok ? '#8dffb8' : '#ff9a8c'); fg.globalAlpha = 1; }); }
      FXL.draw(fg); FXL.drawPop(fg);
    };
    c.frame(dt => fxFrame(dt / (c.speed || 1)));
"""),
(r"""        if (!wrong) particles(cx, cy, yes ? ['#f0b43c', '#ffd86a', '#4fb07a'] : ['#e0675c', '#f0a090', '#fff3e6']);""",
 r"""        if (!wrong) particles(cx, cy, yes ? ['#f0b43c', '#ffd86a', '#4fb07a'] : ['#e0675c', '#f0a090', '#fff3e6']);
        FXL.ring(cx, cy, 175, wrong ? 'red' : yes ? 'gold' : 'orange', 9, .3); FXL.ring(cx, cy, 110, 'white', 4, .22); FXL.flare(cx, cy, 120, wrong ? 'red' : yes ? 'gold' : 'orange', .22, .8);
        FXL.burst(cx, cy, wrong ? 26 : 14, { c: wrong ? ['red', 'white'] : yes ? ['gold', 'green'] : ['orange', 'red'], sp: 520, g: 0, drag: 2.4, life: wrong ? .5 : .26, s: 4 }); FXL.burst(cx, cy, 10, { k: 'ink', c: yes ? '#3f9e6c' : '#c4453a', sp: 380, g: 500, life: .3, s: 3 }); FS.shk = wrong ? 9 : 2.2;"""),
(r"""        finished = true; c.pause(true); stampOn(el, yes, true);""",
 r"""        finished = true; c.pause(true); stampOn(el, yes, true); FS.log.push({ yes, bad: true, t: 0 });
        const LACK = ['서명', '도장', '날짜'].filter((n, i) => ![d.signaturePresent, d.sealPresent, d.datePresent][i]).join(' · ');
        c.after(T.stamp * .5 + 60, () => { FS.alarm = 0; FS.marks = el._f.map((f, i) => Object.assign(STAGE(f), { ok: [d.signaturePresent, d.sealPresent, d.datePresent][i] })).filter(m => yes ? !m.ok : m.ok); for (const [x0, x1] of [[0, 150], [702, 852]]) for (let i = 0; i < 13; i++) FXL.put({ k: 'paper', c: '#fffdf6', x: x0 + Math.random() * (x1 - x0), y: -20 - Math.random() * 260, vy: 120 + Math.random() * 90, g: 60, drag: .6, sway: 50, vr: (Math.random() - .5) * 5, r: Math.random() * 6, s: 7 + Math.random() * 4, life: 2.6 }); });
        c.after(T.stamp * .5 + 45, () => root.querySelectorAll('.sg-err').forEach(x => { x.style.top = '108px'; }));
        for (const ms of [620, 1240, 1860]) c.after(ms, () => { SND.audit(); FS.shk = 3; });"""),
(r"""h('b', null, '필수 항목이 누락된 서류입니다!'), h('span', null, '감사팀에서 전화가 왔습니다.')""",
 r"""h('b', null, '필수 항목이 누락된 서류입니다!'), h('span', null, `빠진 칸: ${LACK} · 감사팀에서 전화가 왔습니다.`)"""),
(r"""h('b', null, '정상 서류를 반려했습니다!'), h('span', null, '기안자가 울면서 다시 뽑고 있습니다.')""",
 r"""h('b', null, '정상 서류를 반려했습니다!'), h('span', null, '서명 · 도장 · 날짜가 모두 있는 서류였습니다.')"""),
(r"""        c.after(1150, () => c.fail(yes ? '필수 항목이 누락된 서류를 결재했습니다.\n감사팀에서 전화가 왔습니다.' : '멀쩡한 서류를 반려했습니다.\n기안자가 울면서 다시 뽑고 있습니다.'));""",
 r"""        const why = yes ? `필수 항목이 누락된 서류를 결재했습니다.\n빠진 칸: ${LACK}` : '멀쩡한 서류를 반려했습니다.\n서명 · 도장 · 날짜가 모두 있었습니다.';
        window.__signLast = { st: 'fail', map: sid, why, n: okN + noN }; c.after(2700, () => c.fail(why));"""),
(r"""      stampOn(el, yes, !right);
""", r"""      stampOn(el, yes, !right); FS.log.push({ yes, bad: !right, t: 0 }); FS.comboT = 0; c.after(T.stamp * .5 + 60, () => { if (C.ENABLE_PAPER_EFFECTS) cometGo(yes); }); if (right && streak > 2) tone(520 + Math.min(20, streak) * 34, .05, 'triangle', .022, .12);
"""),
(r"""'15장 연속! 결재의 달인', 'g'); SND.streak(); }""",
 r"""'15장 연속! 결재의 달인', 'g'); SND.streak(); for (const x of [70, 782]) { FXL.firework(x, 190, streak >= 15 ? 'pink' : streak >= 10 ? 'gold' : 'green'); FXL.confetti(x, 150, 16, 60); } }"""),
(r"""      ambOff(); SND.done();
      root.append(h('div', { class: 'sg-done' }, h('div', { class: 'sg-ck' }),""",
 r"""      ambOff(); SND.done(); FS.win = 0; FXL.confetti(426, 120, 70, 640); FXL.flare(426, 220, 330, 'gold', .6); c.after(700, () => { SND.streak(); FXL.confetti(426, 40, 50, 700, 60); });
      window.__signLast = { st: 'won', map: sid, why: '', n: okN + noN };
      root.append(h('div', { class: 'sg-done', style: 'width:570px' }, h('div', { style: 'position:absolute;left:16px;top:16px;width:78px;border:3px solid #2a2438;background:#fff;font:700 10px/16px var(--body);color:#fff;box-shadow:0 3px 0 #2a2438' }, h('img', { src: BOSS_FACE.smug || BOSS_FACE.idle, alt: '', style: 'display:block;width:78px;height:78px;object-fit:cover;background:#dfe6f4' }), h('div', { style: 'background:#26386b' }, '지부장 확인')), h('div', { class: 'sg-ck' }),"""),
(r"""      c.after(1150, () => c.win());""", r"""      c.after(2300, () => c.win());"""),
(r"""    if (window.__signTest) window.__toegun.sign = {
""", r"""    c.cleanup(() => { FXL.clear(); if (window.__toegun) delete window.__toegun.sign; });
    if (window.__signTest) window.__toegun.sign = {
      st: () => ({ st: FS.alarm >= 0 || (finished && FS.win < 0 && FS.log.length && FS.log[FS.log.length - 1].bad) ? 'fail' : FS.win >= 0 ? 'won' : 'play', t: FS.t, endT: Math.max(FS.alarm, FS.win, 0), ready, map: sid, n: okN + noN }),
"""),
]
