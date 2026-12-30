# 드론 택배 v13.7 효과 보강: 맵 · 물리 · 충돌 · 배터리 · 착륙 판정 · 18초 그대로(그림과 결과 화면만)
E = [
(r"""    const SKY = A.sky(), STARS = A.starsLayer(), CLOUD = A.cloudsLayer(), WORLD = A.world(), FG = A.foreground();
    const FAR = A.cityLayer(""", r"""    /*@FX*/
    /* 저녁 다섯 가지: 미리 그린 그림에 색만 덧입힘(건물 위치 · 충돌은 같음) */
    const MOOD = [{ id: 'dusk', n: '보랏빛 저녁' }, { id: 'night', n: '별똥별 지는 밤', c: '16,44,120', k: .4 }, { id: 'rain', n: '비 오는 밤', c: '16,40,66', k: .46 }, { id: 'snow', n: '눈 내리는 밤', c: '120,146,214', k: .3 }, { id: 'sunset', n: '노을 지는 하늘', c: '255,112,52', k: .34 }], MD = MOOD[T && T.map != null ? T.map % 5 : Math.floor(Math.random() * 5)];
    const TN = (o, f) => { if (!MD.c) return o; const im = o.c || o, k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const kq = k.getContext('2d'); kq.imageSmoothingEnabled = false; kq.drawImage(im, 0, 0); kq.globalCompositeOperation = 'source-atop'; kq.fillStyle = `rgba(${MD.c},${MD.k * f})`; kq.fillRect(0, 0, k.width, k.height); return o.c ? Object.assign({}, o, { c: k }) : k; };
    const SKY = TN(A.sky(), 1), STARS = A.starsLayer(), CLOUD = TN(A.cloudsLayer(), .9), WORLD = TN(A.world(), .3), FG = TN(A.foreground(), .5);
    const FAR = A.cityLayer("""),
(r"""    const passed = L.CHECKS.map(() => false); let nChk = 0;
""", r"""    const passed = L.CHECKS.map(() => false); let nChk = 0;
    /* v13.7: 비행 기록(결과 지도) · 꼬리 빛 · 떠오르는 글자 · 도트 불꽃놀이 */
    const LCOL = ['#9BF8FF', '#5CC8FF', '#FF9D29', '#FFE66D'], LNAME = ['', '바람을 탔다!', '불꽃 비행!', '황금 항로!'], PTH = [[s.x, s.y]], TRL = [], RISE = [], FW = [], WX = Array.from({ length: 54 }, (_, i) => [(i * 97 + 31) % 426, (i * 61 + 13) % 180, .7 + (i * 37 % 10) / 16]); let lvl = 0, landV = 0, lastDt = 0, body1 = '';
    const rise = (tx2, x, y, col, sz) => RISE.push({ s: tx2, x, y, col, sz: sz || 13, t: 0 }), fwork = (x, y, col) => { for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, v = i % 3 ? 46 : 27; FW.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: .8 + (i % 5) * .1, col: i % 3 ? col : '#FFFFFF' }); } };
    const cardOf = kind => { const ok = kind === 'ok', left = Math.max(0, Math.round((L.PAD.x - s.x) / MPS)), MX = x => 10 + x / C.W * 504, MY = y => 4 + y / 180 * 118;
      XK.open(kind, { pix: true, title: ok ? (perfect ? '완벽한 착륙! 배송 완료' : '배송 완료!') : kind === 'time' ? '배송 시간이 끝났습니다' : failHead.replace(/!$/, ''), y: ok ? 98 : 108, h: ok ? 316 : 292, stT: 1.4, live: (g2, u) => { const k = Math.min(1, Math.max(0, (u - .3) / .9)), n = Math.max(1, Math.floor(k * (PTH.length - 1))); if (u < .3) return; g2.save(); g2.translate(18, 52); g2.strokeStyle = ok ? '#9EF657' : '#FF9D29'; g2.lineWidth = 2.6; g2.lineJoin = 'round'; g2.beginPath(); for (let i = 0; i <= n && i < PTH.length; i++) i ? g2.lineTo(MX(PTH[i][0]), MY(PTH[i][1] + 10)) : g2.moveTo(MX(PTH[0][0]), MY(PTH[0][1] + 10)); g2.stroke(); const e = PTH[Math.min(n, PTH.length - 1)], ex = MX(e[0]), ey = MY(e[1] + 10); if (k < 1) { g2.fillStyle = '#fff'; g2.fillRect(ex - 3, ey - 3, 6, 6); } else if (ok) { g2.fillStyle = '#9EF657'; g2.fillRect(ex - 5, ey - 5, 10, 10); g2.fillStyle = '#fff'; g2.fillRect(ex - 2, ey - 2, 4, 4); } else { XK.line(g2, [[ex - 6, ey - 6], [ex + 6, ey + 6]], '#FF4A4A', 4); XK.line(g2, [[ex + 6, ey - 6], [ex - 6, ey + 6]], '#FF4A4A', 4); } g2.restore(); } });
      XK.row(18, 52, 524, 128, .16, 'z', q2 => { XK.box(q2, 1, 1, 522, 126, '#0e1026', null, '#3a3c66', 0); q2.fillStyle = 'rgba(90,96,160,.25)'; for (let i = 1; i < 10; i++) q2.fillRect(10 + i * 50.4, 4, 1, 118); for (const b of L.B) { q2.fillStyle = '#2f3260'; q2.fillRect(MX(b.x), MY(b.roof), b.w / C.W * 504, 122 - MY(b.roof)); q2.fillStyle = '#6a6fb4'; q2.fillRect(MX(b.x), MY(b.roof), b.w / C.W * 504, 2); } q2.fillStyle = '#FFE66D'; q2.fillRect(MX(L.PAD.x) - 9, MY(L.PAD.y) - 2, 18, 4); L.CHECKS.forEach(([x, y], i) => { q2.save(); q2.translate(MX(x), MY(y)); q2.rotate(.785); q2.fillStyle = passed[i] ? '#FFE66D' : '#4a4d80'; q2.fillRect(-3.5, -3.5, 7, 7); q2.restore(); }); });
      XK.cell(18, 186, 125, .5, '비행 시간', simT.toFixed(1) + '초', '#9BF8FF'); XK.cell(151, 186, 125, .58, ok || endWhy === 'fast' ? '닿은 속도' : '마지막 속도', (landV / MPS).toFixed(1) + ' m/s', ok ? '#9EF657' : endWhy === 'fast' ? '#FF6565' : '#9BF8FF'); XK.cell(284, 186, 125, .66, '남은 배터리', Math.round(s.fuel / C.BATTERY * 100) + '%', s.fuel / C.BATTERY < C.LOW ? '#FF9D29' : '#9EF657'); XK.cell(417, 186, 125, .74, '지나온 체크', `${nChk} / ${L.CHECKS.length}`, '#FFE66D');
      XK.bar(18, 246, ok ? 432 : 524, .95, ok ? (perfect ? '한가운데에 사뿐히 내려앉았습니다' : '택배가 무사히 도착했습니다') : kind === 'time' ? `착륙장까지 ${left}m 남아 있었습니다` : body1, ok); };
"""),
(r"""      if (r.ev === 'win') {
        perfect =""", r"""      PTH.push([s.x, s.y]);
      if (r.ev === 'win') {
        [[90, 40, '#FFE66D'], [330, 52, '#5CC8FF'], [210, 30, '#FF7AB6'], [270, 66, '#9EF657'], [130, 62, '#C58CFF']].forEach(([x, y, k], i) => c.after(420 + i * 260, () => fwork(x, y, k))); c.after(1250, () => cardOf('ok'));
        perfect ="""),
(r"""        c.after(1150, () => c.win());""", r"""        c.after(4200, () => c.win());"""),
(r"""      endWhy = r.why; failHead = head;
      c.after(1050, () => c.fail(head + '\n' + body));
    }""", r"""      endWhy = r.why; failHead = head; body1 = body.split('\n')[0]; whyAll = head + '\n' + body;
      c.after(1150, () => cardOf('bad')); c.after(4300, () => c.fail(head + '\n' + body));
    }
    let whyAll = '';
    const timeOut = () => { ended = 'time'; endWhy = 'time'; endT = 0; landV = s.vy; PTH.push([s.x, s.y]); c.pause(true); release(); s.thr = false; failHead = '배송 시간이 끝났습니다!'; whyAll = `${failHead}\n착륙장까지 ${Math.max(0, Math.round((L.PAD.x - s.x) / MPS))}m 남아 있었습니다.`; [392, 330, 262, 196].forEach((f, j) => tone(f, .16, 'square', .03, j * .13)); c.after(900, () => cardOf('time')); c.after(4000, () => c.fail(whyAll)); };"""),
(r"""      dt = Math.min(dt, .07); t += dt;
      if (!ended) {""", r"""      dt = Math.min(dt, .07); t += dt; lastDt = dt; FXL.step(dt);
      if (!ended && c.started && c.limit - c.elapsed() <= 60) timeOut();
      if (!ended) {"""),
(r"""          const r = L.step(s, inp, C.STEP, simT, ph, relax); simT += C.STEP; steps++;""", r"""          landV = s.vy; const r = L.step(s, inp, C.STEP, simT, ph, relax); simT += C.STEP; steps++; if (steps % 8 === 0) PTH.push([s.x, s.y]);"""),
(r"""passed[i] = true; nChk++; SND.check();""", r"""passed[i] = true; nChk++; SND.check(); { const l2 = nChk >= 7 ? 3 : nChk >= 5 ? 2 : nChk >= 3 ? 1 : 0; if (l2 > lvl) { lvl = l2; rise(LNAME[lvl], null, 0, LCOL[lvl], 17); tone(520 + lvl * 140, .08, 'square', .025); } else rise(`체크 ${nChk}`, x, y - 20, '#FFE66D', 13); burst(8 + lvl * 4, () => ({ k: 'star', x: x + rnd(-12, 12), y: y + rnd(-12, 12), vx: rnd(-26, 26), vy: -rnd(4, 26), life: rnd(.4, .8) })); emit({ k: 'cring', x, y, life: .5, col: LCOL[lvl] }); }"""),
(r"""        state = ended === 'win' ? (endT < .4 ? 'SOFT_LANDING' : 'DELIVERY_SUCCESS') : crash && endT""", r"""        state = ended === 'time' ? 'IDLE' : ended === 'win' ? (endT < .4 ? 'SOFT_LANDING' : 'DELIVERY_SUCCESS') : crash && endT"""),
(r"""      /* 카메라: 앞쪽을 더""", r"""      /* 꼬리 빛 · 글자 · 불꽃 */
      if (!s.rest && !crash) { TRL.push([s.x, s.y]); if (TRL.length > 22) TRL.shift(); } else if (TRL.length) TRL.shift();
      for (let i = RISE.length - 1; i >= 0; i--) { RISE[i].t += dt; if (RISE[i].t > 1) RISE.splice(i, 1); } for (let i = FW.length - 1; i >= 0; i--) { const p = FW[i]; p.t += dt; if (p.t > p.life) { FW.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 1.5 * dt; p.vy = p.vy * (1 - 1.5 * dt) + 26 * dt; }
      /* 카메라: 앞쪽을 더"""),
(r"""      /* 플레이 면(1.0) */
""", r"""      /* 하늘에서 생기는 일: 별똥별 · 새 떼 · 불꽃놀이(건물 뒤) */
      if (MD.id === 'night') { const p = (t % 3.4) / .55; if (p < 1) { const n = Math.floor(t / 3.4), X = 60 + (n * 137) % 300 + p * 90, Y = 8 + (n * 23) % 30 + p * 34; for (let i = 0; i < 12; i++) R(q, X - i * 3, Y - i * 1.15, 2, 1, `rgba(214,240,255,${(1 - i / 12) * (1 - p * .5)})`); } }
      if (MD.id === 'sunset') for (let i = 0; i < 6; i++) { const X = ((t * 13 + i * 11 + (i % 2) * 6) % 500) - 30, Y = 34 + Math.abs(i - 2.5) * 5 + Math.sin(t + i) * 2, w = Math.floor(t * 5 + i) % 2; for (const d of [-1, 1]) { P(q, X + d, Y, '#3A1C30'); P(q, X + d * 2, Y - (w ? 1 : -1), '#3A1C30'); P(q, X + d * 3, Y - (w ? 1 : -1), '#3A1C30'); } P(q, X, Y + 1, '#3A1C30'); }
      for (const p of FW) { const k = p.t / p.life; if (k > .7 && Math.floor(t * 20) % 2) continue; q.globalAlpha = 1 - k * .6; R(q, p.x, p.y, 2, 2, p.col); q.globalAlpha = k < .5 ? .4 : 0; R(q, p.x - p.vx * .05, p.y - p.vy * .05, 1, 1, p.col); q.globalAlpha = 1; }
      /* 플레이 면(1.0) */
"""),
(r"""      /* 플레이어 드론 */
""", r"""      TRL.forEach(([x, y], i) => { const a = i / TRL.length; q.globalAlpha = a * (.3 + lvl * .14); for (const dx of [-13, 13]) R(q, x + dx - 1, y + 5, 2 + (lvl > 1 ? 1 : 0), 1 + (lvl > 0 ? 1 : 0), LCOL[lvl]); }); q.globalAlpha = 1;
      /* 플레이어 드론 */
"""),
(r"""      /* 전경(1.12) */
""", r"""      /* 비 · 눈: 옥상에 닿으면 튐 */
      if (MD.id === 'rain' || MD.id === 'snow') { const rain = MD.id === 'rain'; for (const [x0, y0, v] of WX) { const Y = (y0 + t * (rain ? 250 : 24) * v) % 190 - 6, X = (((x0 - camX - t * (rain ? 50 : 9) + (rain ? 0 : Math.sin(t * 1.3 + y0) * 7)) % 426) + 426) % 426, top = Math.min(L.roofAt(X + cx), C.GROUND); if (Y > top) { if (rain && Y - top < 9) { P(q, X - 2, top - 1, 'rgba(190,220,255,.7)'); P(q, X + 2, top - 2, 'rgba(190,220,255,.6)'); } continue; } if (rain) R(q, X, Y, 1, 5, 'rgba(170,205,255,.42)'); else R(q, X, Y, v > 1.1 ? 2 : 1, v > 1.1 ? 2 : 1, 'rgba(240,248,255,.8)'); } }
      if (!s.rest && !ended && Math.abs(s.vx) > 120) for (let i = 0; i < 7; i++) { const X = (((i * 71 - t * 620 * Math.sign(s.vx)) % 470) + 470) % 470 - 30; R(q, X, 14 + (i * 47) % 130, 22, 1, `rgba(200,244,255,${Math.min(.34, (Math.abs(s.vx) - 110) * .008)})`); }
      /* 전경(1.12) */
"""),
(r"""      if (ended) {
        const a = Math.min(1, endT / .25), win = ended === 'win';""", r"""      for (const p of RISE) { const k = Math.min(1, p.t / .12), sz = Math.round(p.sz * (1.5 - .5 * k)), X = Math.max(80, ((p.x == null ? s.x : p.x) - camX) * 2), Y = VY + (p.x == null ? Math.max(26, s.y - 24) : p.y) * 2 - p.t * 30; g.globalAlpha = Math.min(1, (1 - p.t) * 4); g.font = `bold ${sz}px ${FNT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#0B0C1A'; g.strokeText(p.s, X, Y); g.fillStyle = p.col; g.fillText(p.s, X, Y); g.globalAlpha = 1; }
      if (ended && !XK.on) {
        const a = Math.min(1, endT / .25), win = ended === 'win';"""),
(r"""      drawUI(); drawMeter(); drawBottom(); drawBanner();
""", r"""      drawUI(); drawMeter(); drawBottom(); if (!started && !ended) { g.fillStyle = 'rgba(11,12,26,.72)'; g.fillRect(12, VY + 10, 118, 22); txt(MD.n, 71, VY + 21, 12, '#FFE66D', 'center', 110); } drawBanner(); XK.draw(g, lastDt);
"""),
(r"""        info: () => (""", r"""        st: () => ({ st: ended === 'win' ? 'won' : ended ? 'fail' : 'play', t: +simT.toFixed(2), endT: +endT.toFixed(2), map: MD.id, kind: XK.kind, lvl, x: s.x, y: s.y }),
        info: () => ("""),
(r"""      c.cleanup(() => { if (window.__toegun && window.__toegun.lander === api) delete window.__toegun.lander; });
    }""", r"""      c.cleanup(() => { if (window.__toegun && window.__toegun.lander === api) delete window.__toegun.lander; });
    }
    c.cleanup(() => { window.__landerLast = { st: ended === 'win' ? 'won' : ended ? 'fail' : 'play', why: whyAll, kind: XK.kind, map: MD.id, relax, t: +simT.toFixed(2), checks: nChk }; FXL.clear(); });"""),
]
i = [k for k, e in enumerate(E) if e[0].startswith('    const SKY')][0]
E.insert(i + 1, (r"""58], 11, true), MID = A.cityLayer(.45,""", r"""58], 11, true), MID = A.cityLayer(.45,""")) if False else None
E.append((r"""q.drawImage(Ly.c, ox, 0);""", r"""q.drawImage(LYC.get(Ly) || (LYC.set(Ly, TN(Ly, k < .3 ? .9 : .65).c), LYC.get(Ly)), ox, 0);"""))
E.append((r"""    const R = A.R, P = A.P;
""", r"""    const R = A.R, P = A.P, LYC = new Map();
"""))
E = [e for e in E if e]
