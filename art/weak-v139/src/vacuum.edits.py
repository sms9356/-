E=SH+[
(A,A+r"""
/*@FX*/
/*@MOOD*/
    let endK = null, t1 = 0, why = null, bonks = 0, bestC = 0, bub = 0;
    /* 결과 카드: 위에서 본 바닥(밝은 곳이 청소한 길) */
    const cardOf = kind => { const ok = kind === 'ok'; XK.open(kind, { title: ok ? '먼지를 모두 빨아들였습니다' : '시간 안에 다 못 치웠습니다', h: ok ? 262 : 296, y: 108 });
      XK.row(18, 54, 250, 178, .2, 'x', q => { XK.box(q, 1, 1, 248, 176, '#2e3446', '#1f2332', '#10121a', 10); const S = 160 / FH, w = FW * S, ox = 125 - w / 2, oy = 9, at = (u, v) => [ox + (u - X0) * S, oy + (v - Y0) * S]; q.fillStyle = '#f4f8ff'; q.fillRect(ox, oy, w, 160); q.fillStyle = 'rgba(120,190,255,.3)'; q.fillRect(ox, oy, w, 160); q.drawImage(dirt, ox, oy, w, 160); q.drawImage(dirt, ox, oy, w, 160); q.strokeStyle = '#8a98ac'; q.lineWidth = 2.4; q.strokeRect(ox, oy, w, 160);
        for (const o of obs) { const [X, Y] = at(o.x, o.y); XK.dot(q, X, Y, o.r * S, '#7a86a4', '#14121a', 1.6); } for (const d of dust) { const [X, Y] = at(d.x, d.y); XK.dot(q, X, Y, 7.4, '#ff5a44', '#fff', 1.8); XK.tx(q, '!', X, Y + .5, 11, '#fff'); } const [X, Y] = at(x, y); XK.dot(q, X, Y, 8.4, '#e8f0fa', '#14121a', 2); XK.dot(q, X, Y, 3.6, '#2a3040'); });
      XK.cell(278, 54, 128, .5, '빨아들인 먼지', `${got} / ${need}`, ok ? '#2a7a48' : '#c0281c'); XK.cell(414, 54, 128, .58, '걸린 시간', t1.toFixed(1) + '초', '#2f5aa8'); XK.cell(278, 114, 128, .66, '최고 연속', bestC + '개', '#c8601c'); XK.cell(414, 114, 128, .74, '부딪힘', bonks + '번', '#8a5a14');
      if (!ok) { XK.bar(278, 180, 264, .9, `먼지 ${need - got}개가 남았습니다`, false); XK.bar(18, 242, 524, 1.05, '벽에 닿기 전에 미리 돌면 길을 덜 돌아갑니다', false); } };
    const timeOut = () => { st = 'fail'; endK = 'time'; t1 = t; dizzy = 9; why = `제한 시간이 끝났습니다.\n남은 먼지가 ${need - got}개 있습니다.`; c.pause(true); setSt('배터리 끝!', 'bad'); say('smug', 9); talk(me, '배터리가 다 됐네…', 9); markOf(me, '…', 9); """+SAD+r""" FXL.burst(x, y, 8, { k: 'smoke', c: 'rgba(200,206,220,.7)', sp: 60, g: -30, life: 1, s: 12 }); dust.forEach((d, i) => c.after(200 + i * 110, () => FXL.ring(d.x, d.y, 40, 'red', 5, .55))); c.after(1300, () => cardOf('time')); c.after(4400, () => c.fail(why)); };"""),
("if (cool <= 0) { cool = .25;","if (cool <= 0) { cool = .25; bonks++; { const X = x - nx * RB, Y = y - ny * RB, an = Math.atan2(ny, nx); FXL.flare(X, Y, 46, 'orange', .28); FXL.burst(X, Y, 12, { c: ['orange', 'gold', 'white'], sp: 240, ang: an, spread: 1.1, g: 140, life: .42 }); FXL.burst(X, Y, 3, { k: 'star', c: 'gold', sp: 130, ang: an, spread: 1, life: .6, s: 8 }); }"),
("const suck = d => { got++; combo++; comboT = 1.5;","const suck = d => { got++; combo++; comboT = 1.5; bestC = Math.max(bestC, combo); { const C1 = combo >= 6 ? 'pink' : combo >= 3 ? 'gold' : 'ice'; FXL.flare(d.x, d.y, 54 + combo * 5, C1, .35); FXL.ring(d.x, d.y, 48 + combo * 4, C1, 6, .45); FXL.burst(d.x, d.y, 9 + Math.min(8, combo) * 2, { c: [C1, 'white'], sp: 220, life: .45 }); FXL.burst(d.x, d.y, 4, { k: 'star', c: ['white', C1], sp: 110, g: -30, life: .8, s: 8 }); if (combo === 3 || combo === 6) { FXL.pop(combo === 3 ? '터보 흡입!' : '회오리 청소!', 426, 120, combo === 3 ? '#ffd36b' : '#ff9ac8', 28); FXL.ring(x, y, 110, C1, 9, .6); [660, 880, 1100].forEach((f, i) => tone(f, .06, 'triangle', .032, i * .06)); } }"),
("const win = () => { st = 'won';","const win = () => { st = 'won'; t1 = t; [[250, 170, 'blue', 250], [600, 180, 'gold', 520], [426, 140, 'green', 800]].forEach(([u, v, k, d]) => c.after(d, () => FXL.firework(u, v, k))); FXL.burst(x, y, 16, { k: 'star', c: ['white', 'ice', 'gold'], sp: 260, life: 1, s: 10 }); c.after(1600, () => cardOf('ok'));"),
("c.after(1900, () => c.win()); };","c.after(4000, () => c.win()); };"),
("window.__vacuumLast = { st, got, need,","window.__vacuumLast = { st, got, need, why, kind: XK.kind,"),
("delete window.__toegun.vacuum; });","delete window.__toegun.vacuum; FXL.clear(); });"),
("c.frame(dt => { const end = st !== 'play';",FR),
("      else a += dt * 9;","      else if (st === 'won') a += dt * 9;"),
("wipe(x, y, RB + 5);","wipe(x, y, RB + 5); if (!XK.RDM && (bub -= dt) <= 0) { bub = combo >= 3 ? .035 : .07; FXL.put({ k: 'glow', c: combo >= 6 ? 'pink' : combo >= 3 ? 'gold' : 'ice', x: x - Math.cos(a) * 24 + (Math.random() - .5) * 26, y: y - Math.sin(a) * 24 + (Math.random() - .5) * 26, s: 7 + Math.random() * 5, life: .45, a: .55 }); }"),
("      /* 앞을 비추는 불빛 */ if (!end) {","      if (st !== 'won') MOOD(M.id, dt, X0, Y0, X1, Y1, false, true); if (!end && need - got === 1) for (const d of dust) FXL.rays(g, d.x, d.y, 84, 'gold', .5, XK.RDM ? 0 : t * .8);\n      /* 앞을 비추는 불빛 */ if (!end) {"),
("else if (happy > 0 || end) {","else if (happy > 0 || st === 'won') {"),
("drawFx(dt); if (end) stamp(",END(RED+" else if (need - got === 1) FXL.edge(g, '255,206,90', .24 + (XK.RDM ? 0 : .08 * Math.sin(t * 6)));","st === 'won' && !XK.on")),
]
