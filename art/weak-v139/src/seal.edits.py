E=SH+[
(A,A+r"""
/*@FX*/
/*@MOOD*/
    let endK = null, t1 = 0; const hist = [];
    /* 결과 카드: 서류마다 도장이 찍힌 자리 */
    const cardOf = kind => { const ok = kind === 'ok', good = hist.filter(o => o.ok), avg = good.length ? good.reduce((s, o) => s + Math.abs(o.d), 0) / good.length : 0, w = Math.min(84, 520 / need); XK.open(kind, { title: ok ? '결재를 모두 끝냈습니다' : kind === 'time' ? '시간 안에 다 못 찍었습니다' : why.split('\n')[0].replace(/\.$/, ''), h: ok ? 244 : 286, y: 108 });
      for (let i = 0; i < need; i++) XK.row(280 - need * w / 2 + i * w + 2, 54, w - 4, 118, .2 + i * .08, 'z', q => { const o = hist[i], W2 = w - 4, X = W2 / 2, Y = 48; XK.box(q, 1, 1, W2 - 2, 116, o ? '#fffdf6' : '#e8e0cc', o ? '#f4ecd6' : '#d8ceb4', !o ? '#b8ac90' : o.ok ? o.p ? '#e0a020' : '#5aa04a' : '#d8483a', 7, 2.4); XK.tx(q, `${i + 1}번`, X, 14, 11, '#8a7a5c'); q.setLineDash([5, 3]); q.strokeStyle = o ? '#e0483a' : '#a89c80'; q.lineWidth = 1.8; q.strokeRect(X - 18, Y - 18, 36, 36); q.setLineDash([]);
        if (o) { if (o.miss) XK.tx(q, '못 찍음', X, Y, 14, '#c0281c'); else { q.save(); q.beginPath(); q.rect(3, 22, W2 - 6, 56); q.clip(); q.drawImage(markC[0], X - clamp(o.d, -30, 30) - 24, Y - 24, 48, 48); q.restore(); } } XK.tx(q, !o ? '대기' : o.ok ? o.p ? '완벽' : '정확' : o.miss ? '놓침' : o.early ? '빈 벨트' : '빗나감', X, 97, 15, !o ? '#8a7a5c' : o.ok ? o.p ? '#b87414' : '#2a7a48' : '#c0281c'); });
      const cw = ok ? 108 : 124, cs = ok ? 114 : 132; XK.cell(18, 180, cw, .75, '결재', `${n} / ${need}`, ok ? '#2a7a48' : '#c0281c'); XK.cell(18 + cs, 180, cw, .83, '완벽', perf + '번', '#c8601c'); XK.cell(18 + cs * 2, 180, cw, .91, '정확도', good.length ? Math.round(100 - avg / tol * 50) + '%' : '-', '#8a5a14'); XK.cell(18 + cs * 3, 180, ok ? 108 : 128, .99, '걸린 시간', t1.toFixed(1) + '초', '#2f5aa8');
      if (!ok) { const o = hist[hist.length - 1]; XK.bar(18, 240, 524, 1.1, kind === 'time' ? `${need - n}장이 남았습니다` : o && o.miss ? '결재란이 도장 밑을 지난 뒤였습니다' : o && o.early ? '서류가 도장 밑에 들어온 뒤에 누르세요' : o && o.d > 0 ? '조금 빨랐습니다 · 결재란이 아직 오른쪽에 있었습니다' : '조금 늦었습니다 · 결재란이 이미 왼쪽으로 지나갔습니다', false); } };
    const timeOut = () => { st = 'fail'; endK = 'time'; t1 = t; why = `제한 시간이 끝났습니다.\n찍은 결재 ${n} / ${need}`; if (doc) doc.v = 0; c.pause(true); setSt('시간 끝!', 'bad'); say('smug', 9); talk(me, '마감이 지났어…', 9); markOf(me, '…', 9); """+SAD+r""" c.after(1000, () => cardOf('time')); c.after(4200, () => c.fail(why)); };"""),
("const lose = (w, tag, cry) => { st = 'fail'; why = w;","const lose = (w, tag, cry) => { st = 'fail'; endK = 'bad'; t1 = t; why = w; if (tag === '놓쳤습니다!') { hist.push({ miss: 1 }); FXL.flare(SX - 60, CY, 90, 'red', .5); } c.after(1450, () => cardOf('bad'));"),
("c.after(2000, () => c.fail(why)); };","c.after(4700, () => c.fail(why)); };"),
("const win = () => { st = 'won';","const win = () => { st = 'won'; t1 = t; [[250, 180, 'gold', 480], [600, 170, 'blue', 740], [426, 140, 'pink', 1000]].forEach(([x, y, k, d]) => c.after(d, () => FXL.firework(x, y, k))); c.after(460, () => FXL.confetti(426, 200, 36, 460, 120)); c.after(1800, () => cardOf('ok'));"),
("c.after(2200, () => c.win()); };","c.after(4500, () => c.win()); };"),
("doc.mark = true; doc.d = d;","doc.mark = true; doc.d = d; hist.push({ d, ok: 1, p: Math.abs(d) <= 5.4 });"),
("blot = { on: 'doc', dx: SX - doc.x };","blot = { on: 'doc', dx: SX - doc.x }; hist.push({ d });"),
("blot = { on: 'belt' };","blot = { on: 'belt' }; hist.push({ d, early: 1 });"),
("window.__sealLast = { st, n,","window.__sealLast = { st, kind: XK.kind, n,"),
("delete window.__toegun.seal; });","delete window.__toegun.seal; FXL.clear(); });"),
("c.frame(dt => { const end = st !== 'play';",FR),
("shk = Math.max(shk, b.miss ? 9 : 5);","shk = Math.max(shk, b.miss ? 9 : 5); { const C1 = b.miss ? 'red' : b.ok ? 'gold' : 'green'; FXL.flare(SX, CY, b.miss ? 120 : b.ok ? 110 : 76, C1, .38); FXL.ring(SX, CY, b.miss ? 90 : 80, C1, 8, .5); FXL.burst(SX, CY, b.miss ? 16 : 12, { k: 'ink', c: ['#d03428', '#a8241c'], sp: b.miss ? 260 : 190, g: 420, life: .7, s: 3.4 }); FXL.burst(SX, CY, 14, { c: [C1, 'white'], sp: 300, g: 160, life: .45 }); for (const s of [-1, 1]) FXL.burst(SX + s * 30, CY - 36, 4, { k: 'smoke', c: 'rgba(255,255,255,.7)', sp: 130, ang: s > 0 ? -.3 : Math.PI + .3, spread: .4, life: .7, s: 11 }); if (b.ok && !b.miss) { FXL.burst(SX, CY, 9 + Math.min(5, perf) * 3, { k: 'star', c: ['gold', 'white'], sp: 230, ang: -1.57, spread: 1.3, g: 180, life: .9, s: 8 }); if (perf >= 1) { FXL.firework(SX + (perf % 2 ? -110 : 110), CY - 90, perf >= 3 ? 'pink' : 'gold'); tone(1320 + perf * 110, .08, 'triangle', .035, .14); } } }"),
("      /* 조준 자리 */","      MOOD(M.id, dt, X0, 268, X1, 453, true, true);\n      /* 조준 자리 */"),
("burst2(X0 + 88, 494, 6, '#8affa0', 110);","burst2(X0 + 88, 494, 6, '#8affa0', 110); FXL.ring(X0 + 88, 494, 34, 'green', 4, .35); FXL.burst(X0 + 88, 494, 5, { c: ['green', 'white'], sp: 140, ang: -1.57, spread: 1, g: 200, life: .4 });"),
("drawFx(dt); if (end) stamp(",END(RED+" else if (perf >= 2) FXL.edge(g, '255,206,90', .1 + Math.min(4, perf) * .05);","end && !XK.on && endK !== 'time'")),
]
