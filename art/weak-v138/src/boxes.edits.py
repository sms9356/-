A="    /* ---- 여기까지 공통 그림 도구 ---- */"
E=[
(A, A+r"""
/*@FX*/
/*@MOOD*/
    let endK = null, t1 = 0, stE = 0, why = null;
    /* 결과 카드: 위에서 본 창고(상자가 멈춘 자리) */
    const cardOf = kind => { const ok = kind === 'ok', n = left(), sk = bx.filter(b => b.stuck).length; XK.open(kind, { title: ok ? '택배를 모두 정리했습니다' : '시간 안에 다 못 옮겼습니다', h: ok ? 262 : 296, y: 108 });
      XK.row(18, 54, 270, 178, .2, 'x', q => { XK.box(q, 1, 1, 268, 176, '#2e3446', '#1f2332', '#10121a', 10); const S = Math.min(30, 160 / GH, 250 / GW), ox = 135 - GW * S / 2, oy = 89 - GH * S / 2, at = (x, y) => [ox + (x + .5) * S, oy + (y + .5) * S];
        L.forEach((r, y) => r.forEach((ch, x) => { const w = wall(x, y); q.fillStyle = w ? '#59627c' : TH.tile[(x + y) % 2]; q.fillRect(ox + x * S, oy + y * S, S, S); if (w) { q.fillStyle = '#7a86a4'; q.fillRect(ox + x * S, oy + y * S, S, S * .3); } })); for (const [x, y] of tg) { const [X, Y] = at(x, y); XK.box(q, X - S * .42, Y - S * .42, S * .84, S * .84, 'rgba(255,214,74,.55)', null, '#e0a020', 3, 2); }
        { const [X, Y] = at(pl[0], pl[1]); XK.dot(q, X, Y, S * .3, '#5a8ae0', '#fff', 2); }
        for (const b of bx) { const [X, Y] = at(b.x, b.y), o = onT(b); XK.box(q, X - S * .38, Y - S * .38, S * .76, S * .76, o ? '#4ad07a' : b.stuck ? '#e0483a' : '#d8a25c', null, '#14121a', 3, 2); if (o) XK.line(q, [[X - S * .2, Y], [X - S * .04, Y + S * .16], [X + S * .22, Y - S * .16]], '#fff', 2.6); else XK.tx(q, b.stuck ? '×' : '!', X, Y + 1, S * .6, '#fff'); } });
      XK.cell(298, 54, 118, .5, '넣은 상자', `${bx.length - n} / ${bx.length}`, ok ? '#2a7a48' : '#c0281c'); XK.cell(424, 54, 118, .58, '걸린 시간', t1.toFixed(1) + '초', '#2f5aa8'); XK.cell(298, 114, 118, .66, '민 횟수', pushes + '번', '#c8601c'); XK.cell(424, 114, 118, .74, '되돌리기', undoN + resetN + '번', '#8a5a14');
      if (!ok) { XK.bar(298, 180, 244, .9, `상자 ${n}개가 남았습니다`, false); XK.bar(18, 242, 524, 1.05, sk ? '빨간 상자는 벽에 박힌 상자입니다 · Z로 되돌리세요' : '벽 쪽으로 붙기 전에 밀 방향을 먼저 정해 보세요', false); } };
    const timeOut = () => { st = 'fail'; endK = 'time'; t1 = t; why = `제한 시간이 끝났습니다.\n남은 상자가 ${left()}개 있습니다.`; c.pause(true); setSt('시간 끝!', 'bad'); say('smug', 9); talk(pal, '트럭 떠났다…', 9); markOf(pal, '…', 9); [392, 330, 262, 196].forEach((f, j) => tone(f, .16, 'triangle', .045, j * .13)); bx.filter(b => !onT(b)).forEach((b, i) => c.after(200 + i * 160, () => { FXL.ring(cx(b.x), cy(b.y), 56, 'red', 6, .6); FXL.flare(cx(b.x), cy(b.y), 60, 'red', .45); })); c.after(1200, () => cardOf('time')); c.after(4400, () => c.fail(why)); };"""),
("OX = shk ? (","OX = shk && !XK.RDM ? ("),("OY = shk ? (","OY = shk && !XK.RDM ? ("),
("pushes++; push = 1;","pushes++; push = 1; FXL.burst(cx(nx) - dx * 10, cy(ny) + 22, 4, { k: 'smoke', c: 'rgba(236,224,196,.7)', sp: 70, ang: Math.atan2(-dy, -dx), spread: .7, g: -14, life: .6, s: 9 }); FXL.burst(cx(nx) + dx * 20, cy(ny) + 24, 5, { c: ['orange', 'gold'], sp: 130, ang: Math.atan2(-dy, -dx), spread: .6, g: 120, life: .3 });"),
("sfx.ok(); burst2(X, Y - 10, 24,","sfx.ok(); FXL.firework(X, Y - 20, streak >= 2 ? 'gold' : 'green'); FXL.burst(X, Y, 8, { k: 'smoke', c: 'rgba(255,240,200,.7)', sp: 120, life: .6, s: 11 }); FXL.burst(X, Y - 16, 6 + streak * 3, { k: 'star', c: ['gold', 'white'], sp: 170, ang: -1.57, spread: 1.2, g: 160, life: .9, s: 7 }); if (streak >= 2) { FXL.ring(X, Y, 110, 'gold', 9, .6); [660, 880, 1100].slice(0, streak).forEach((f, i) => tone(f, .08, 'triangle', .04, .08 + i * .07)); } burst2(X, Y - 10, 24,"),
("if (b.stuck) { say('smug', 1.6);","if (b.stuck) { stE = 1; { const X = cx(mx), Y = cy(my); FXL.flare(X, Y, 80, 'red', .4); FXL.ring(X, Y, 62, 'red', 7, .5); FXL.burst(X + dx * 24, Y + dy * 24, 16, { c: ['red', 'orange', 'white'], sp: 240, ang: Math.atan2(-dy, -dx), spread: 1, g: 260, life: .5 }); } say('smug', 1.6);"),
("const win = () => { st = 'won';","const win = () => { st = 'won'; t1 = t; tg.forEach(([x, y], i) => c.after(200 + i * 190, () => { FXL.firework(cx(x), cy(y) - 60, ['gold', 'blue', 'pink', 'green'][i % 4]); tone(700 + i * 160, .07, 'triangle', .035); })); c.after(300, () => FXL.confetti(426, 200, 46, 460, 120)); c.after(1500, () => cardOf('ok'));"),
("c.after(1900, () => c.win()); };","c.after(4000, () => c.win()); };"),
("undoN++; pl = h0.p;","undoN++; { const X = cx(pl[0]), Y = cy(pl[1]); FXL.burst(X, Y, 10, { k: 'glow', c: ['blue', 'ice'], sp: 130, life: .5, s: 7 }); FXL.ring(X, Y, 50, 'blue', 5, .4); } pl = h0.p;"),
("resetN++; load();","resetN++; for (const b of bx) FXL.burst(cx(b.x), cy(b.y), 5, { k: 'smoke', c: 'rgba(200,220,255,.6)', sp: 80, life: .6, s: 11 }); load(); for (const b of bx) FXL.ring(cx(b.x), cy(b.y), 44, 'blue', 5, .45);"),
("window.__boxesLast = { st,","window.__boxesLast = { st, why: endK && why, kind: XK.kind,"),
("delete window.__toegun.boxes; });","delete window.__toegun.boxes; FXL.clear(); });"),
("c.frame(dt => { const end = st !== 'play';","c.frame(dt => { if (st === 'play' && c.started && c.limit - c.elapsed() <= 60) timeOut(); FXL.step(dt); stE = Math.max(0, stE - dt * 1.8); const end = st !== 'play';"),
("      for (const [x, y] of tg) if (!bx.some(","      if (st !== 'won') MOOD(M.id, dt, X0, 60, X1, 540); if (!end && left() === 1) for (const [x, y] of tg) if (!bx.some(b => b.x === x && b.y === y)) FXL.rays(g, cx(x), cy(y), 96, 'gold', .5, XK.RDM ? 0 : t * .8);\n      for (const [x, y] of tg) if (!bx.some("),
("j = end ? Math.abs(Math.sin(endT * 9)) * 16 :","j = st === 'won' ? Math.abs(Math.sin(endT * 9)) * 16 :"),
("drawFx(dt); if (end) stamp(","drawFx(dt); FXL.draw(g); if (!end) { if (hurry) FXL.edge(g, '255,70,50', .3 + (XK.RDM ? 0 : .14 * Math.sin(t * 9))); else if (left() === 1) FXL.edge(g, '255,206,90', .24 + (XK.RDM ? 0 : .08 * Math.sin(t * 6))); if (stE > 0) FXL.edge(g, '255,60,40', stE * .7); } FXL.drawPop(g); g.setTransform(2, 0, 0, 2, 0, 0); XK.draw(g, dt); if (st === 'won' && !XK.on) stamp("),
]
