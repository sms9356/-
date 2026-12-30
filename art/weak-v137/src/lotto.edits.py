# 즉석복권 v13.7 효과 보강: 당첨 확률 · 칸 배치 · 긁는 넓이 판정 · 시간 그대로
E = [
(r"""const mi = TST && TST.map ? Math.max(0, MAPS.findIndex(m => m.id === TST.map)) : irand(0, 4), M = MAPS[mi];""", r"""const mi = TST && TST.map != null && TST.map !== '' ? (typeof TST.map === 'number' ? TST.map % 5 : Math.max(0, MAPS.findIndex(m => m.id === TST.map))) : irand(0, 4), M = MAPS[mi];"""),
(r"""const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);""", r"""const tq = tc.getContext('2d', { willReadFrequently: true }); tq.drawImage(im, 0, 0, P, P);"""),
(r"""font-family:'Galmuri11','Galmuri Display',sans-serif;user-select""", r"""font-family:'IBM Plex Sans KR','Noto Sans KR','Malgun Gothic',sans-serif;font-weight:700;user-select"""),
(r"""px 'Galmuri11',sans-serif`; };""", r"""px 'IBM Plex Sans KR','Noto Sans KR','Malgun Gothic',sans-serif`; };"""),
(r"""h('b', null, M.name), '꽝 없는 즉석복권')""", r"""h('b', null, M.name), { desk: '햇살 드는 오후', store: '형광등이 깜빡임', shop: '1등 나온 집', pantry: '커피 끓는 중', stop: '비 오는 저녁' }[M.id])"""),
(r"""      /* ---------- 상태 ---------- */
""", r"""      /*@FX*/
      const LCOL = ['white', 'ice', 'orange', 'gold'], LNAME = ['', '바람 손놀림!', '불꽃 손놀림!', '금빛 손놀림!']; let lvl = 0, why = '', beat = 0, t0 = 0, coins = 0;
      const lost = () => st === 'fail';
      /* 결과 카드 왼쪽: 아홉 칸을 그대로 옮겨 그리고 당첨 칸에 테두리 */
      const gridRow = (y, t0) => XK.row(18, y, 222, 186, t0, 'x', q => { XK.box(q, 1, 1, 220, 184, '#e8443a', '#b8263a', '#4a0e14', 10, 3); cells.forEach((kd, i) => { const s = SYM[kd], x = 12 + (i % 3) * 67, y = 11 + Math.floor(i / 3) * 55; XK.box(q, x, y, 64, 52, s ? s[1] : '#e4ddd0', null, 'rgba(70,30,20,.4)', 5, 1.4); ICON(q, kd, x + 32, y + 25, .74); if (kd === win) { q.strokeStyle = '#fff2b0'; q.lineWidth = 5; q.strokeRect(x + 2, y + 2, 60, 48); q.strokeStyle = '#e07a10'; q.lineWidth = 2; q.strokeRect(x + 4.5, y + 4.5, 55, 43); } else if (!seen[i]) { q.fillStyle = 'rgba(180,188,202,.62)'; q.fillRect(x, y, 64, 52); } }); });
      const cardOf = ok => { const s = SYM[win], cf = Math.round(clear * 100); XK.open(ok ? 'ok' : 'time', { title: ok ? `${s[0]} 당첨!` : '긁다가 지부장에게 들켰습니다', y: 116, h: ok ? 262 : 306, stT: 1.3 }); gridRow(56, .2);
        XK.row(254, 56, 288, 70, .42, 'z', q => { XK.box(q, 1, 1, 286, 68, ok ? '#fff4c4' : '#f0f2fa', ok ? '#ffd970' : '#ccd4ea', ok ? '#c8861a' : '#6a78a8', 10); XK.tx(q, ok ? '받은 상금' : '놓친 상금', 143, 18, 13, ok ? '#7a4a10' : '#46527e'); XK.tx(q, `${s[0]} +${s[2]}점`, 143, 45, 28, ok ? '#c8381c' : '#33437e', 'center', 262); }); XK.cell(254, 132, 140, .6, '긁은 정도', `${cf}%`, '#c8601c'); XK.cell(402, 132, 140, .68, ok ? '걸린 시간' : '필요한 정도', ok ? t0.toFixed(1) + '초' : `${Math.round(NEED * 100)}%`, '#2f5aa8');
        if (ok) XK.bar(254, 198, 196, .84, '꽝 없는 복권, 성공!', true); else { XK.cell(254, 194, 288, .76, '찾은 그림', `${s[0]} ${cnt}개 / 3개`, '#8a5a14'); XK.bar(18, 258, 524, .9, `${Math.max(1, Math.round(NEED * 100) - cf)}%만 더 긁었으면 당첨이었습니다`, false); } };
      const timeOut = () => { if (st !== 'play') return; st = 'fail'; endT = 0; t0 = t; why = `제한 시간이 끝났습니다.\n${Math.round(clear * 100)}% 긁었고, ${Math.round(NEED * 100)}%를 긁어야 했습니다.`; c.pause(true); setSt('들켰다!', ''); vigEl.className = 'ltb-vig'; [392, 330, 262, 196].forEach((f, j) => tone(f, .16, 'triangle', .045, j * .13)); talk('앗, 지부장님!', 9); mark = '!'; markT = 9; FXL.ring(748, 230, 120, 'red', 8, .5); FXL.burst(406, 330, 22, { k: 'chip', c: ['#d8dde6', '#a8b0bd'], sp: 240, ang: -1.57, spread: 1.3, g: 420, life: 1.1 }); c.after(1200, () => cardOf(false)); c.after(4300, () => c.fail(why)); };
      /* ---------- 상태 ---------- */
"""),
(r"""mx = p[0]; my = p[1]; if (c.over || st !== 'play') return;""", r"""mx = p[0]; my = p[1]; if (c.over || st !== 'play' || c.limit - c.elapsed() <= 60) return;"""),
(r"""scrT = .12; coinA += d * .03;""", r"""scrT = .12; coinA += d * .03; if (d > 12) { const a = Math.atan2(y - ly, x - lx); FXL.burst(mx, my, 1 + lvl, { c: lvl ? [LCOL[lvl], 'white'] : 'white', sp: 150 + lvl * 50, ang: a + 3.14, spread: .7, g: 260, life: .38 }); if (Math.random() < .5) FXL.burst(mx, my, 1, { k: 'chip', c: ['#e8ecf2', '#b4bcc8'], sp: 150, ang: a, spread: .9, g: 480, life: .8, s: 4 }); }"""),
(r"""const done = () => { st = 'won'; endT = 0; c.pause(true);""", r"""const done = () => { st = 'won'; endT = 0; t0 = t; lvl = 3; c.pause(true); c.after(700, () => { FXL.flare(406, 330, 260, 'gold', .6); FXL.ring(406, 330, 220, 'gold', 11, .6); FXL.confetti(406, 200, 34, 520); FXL.burst(406, 330, 30, { c: ['gold', 'white', 'orange'], sp: 420, g: 300, life: .8 }); }); (win === 'b' ? [[180, 150, 'gold'], [650, 130, 'pink'], [300, 110, 'ice'], [560, 190, 'violet']] : [[200, 150, 'gold'], [620, 140, 'ice']]).forEach(([x, y, k], i) => c.after(900 + i * 190, () => { FXL.firework(x, y, k); tone(240, .12, 'sawtooth', .02); })); coins = win === 'b' ? 2.2 : win === 'y' ? 1.4 : .8; c.after(1700, () => cardOf(true));"""),
(r"""c.after(1900, () => c.win()); };""", r"""c.after(4400, () => c.win()); };"""),
(r"""seen[i] = true; bump[i] = .7; if (cells[i] === win) { cnt++;""", r"""seen[i] = true; bump[i] = .7; { const good = cells[i] === win, n = cnt + 1; FXL.ring(XC(i), YC(i), good ? 74 + n * 16 : 46, good ? LCOL[n] : 'white', good ? 8 : 4, .45); if (good) { FXL.flare(XC(i), YC(i), 90 + n * 20, 'gold', .45); FXL.burst(XC(i), YC(i), 12 + n * 7, { c: [LCOL[n], 'gold'], sp: 220 + n * 40, g: 260, life: .65 }); FXL.burst(XC(i), YC(i), 4 + n * 2, { k: 'star', c: 'gold', sp: 110, g: 50, life: .8, s: 9 }); } else FXL.burst(XC(i), YC(i), 7, { k: 'smoke', c: 'rgba(214,220,230,.6)', sp: 70, g: -20, life: .7, s: 11 }); } if (cells[i] === win) { cnt++;"""),
(r"""const hot = cnt >= 2; setSt(""", r"""{ const l2 = clear >= NEED * .8 ? 3 : clear >= NEED * .5 ? 2 : clear >= NEED * .22 ? 1 : 0; if (l2 > lvl) { lvl = l2; pop(LNAME[lvl], 406, 512, ['', '#c4eeff', '#ffb070', '#ffe27a'][lvl], 24); FXL.ring(mx, my, 90 + lvl * 20, LCOL[lvl], 7, .45); tone(520 + lvl * 130, .07, 'triangle', .035); } }
        const hot = cnt >= 2; setSt("""),
(r"""window.__lottoLast = { st, win,""", r"""FXL.clear(); window.__lottoLast = { st, why, kind: XK.kind, staff: sid, win,"""),
(r"""const rest = c.limit / 1000 - c.elapsed() / 1000, hu = !end && rest < 5;""", r"""const rest = c.limit / 1000 - c.elapsed() / 1000, hu = !end && !lost() && rest < 5; if (lost()) endT += dt; else if (!end && c.started && rest <= .06) timeOut(); FXL.step(dt); if (coins > 0 && endT > .7) { coins -= dt; if (Math.random() < .7) FXL.put({ k: 'star', c: 'gold', x: 160 + Math.random() * 500, y: -10, vx: (Math.random() - .5) * 60, vy: 90, g: 420, life: 1.3, s: 10 + Math.random() * 7, vr: 6 }); }"""),
(r"""const face = end ? 'shock' : rest < 5 ?""", r"""const face = lost() ? 'angry' : end ? 'shock' : rest < 5 ?"""),
(r"""want = end ? 1 :""", r"""want = end || lost() ? 1.12 :"""),
(r"""if (rest < 5 && !end) {""", r"""if (lost()) { RR(g, 672, 120, 154, 34, 10, '#fff', '#c8302a', 3); g.fillStyle = '#c8302a'; F(g, 16, 900); g.fillText('자네, 뭐 하나!', 749, 143); } else if (rest < 5 && !end) {"""),
(r"""if (!end) { g.drawImage(foil, FX, FY, FW, FH);""", r"""if (!end) { if (lost()) { g.globalAlpha = Math.max(0, 1 - endT / .7); } g.drawImage(foil, FX, FY, FW, FH); g.globalAlpha = 1; if (lost() && endT > .5) winI.forEach((i, j) => { const x = FX + (i % 3) * CW, y = FY + Math.floor(i / 3) * CH; g.strokeStyle = `rgba(255,${200 + 40 * Math.sin(t * 8 + j)},90,.95)`; g.lineWidth = 6; g.setLineDash([12, 8]); g.lineDashOffset = -t * 40; g.strokeRect(x + 6, y + 6, CW - 12, CH - 12); g.setLineDash([]); });"""),
(r"""        /* 동전 */
        if (!end || endT < .2) {""", r"""        /* 두 개를 찾으면 두근두근: 가장자리 빛 · 심장 소리 */
        if (!end && !lost() && cnt >= 2) { beat -= dt; if (beat <= 0) { beat = .62; tone(74, .07, 'sine', .05); FXL.ring(406, 330, 250, 'pink', 5, .6); } if (!XK.RDM) FXL.edge(g, '255,120,150', .16 + .22 * Math.max(0, beat - .3)); }
        FXL.draw(g);
        if (lvl && !end && !lost() && scrT > 0) FXL.spr(g, 'glow', LCOL[lvl], mx, my, 40 + lvl * 9, .75);
        /* 동전 */
        if ((!end && !lost()) || endT < .2) {"""),
(r"""if (end && endT > 1.05) {""", r"""if (end && endT > 1.05 && !XK.on) {"""),
(r""" + ' 당첨!', 0, 2); g.restore(); g.textBaseline = 'alphabetic'; }""", r""" + ' 당첨!', 0, 2); g.restore(); g.textBaseline = 'alphabetic'; }
        XK.draw(g, dt);"""),
]
