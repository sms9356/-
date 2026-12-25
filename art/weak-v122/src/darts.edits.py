E = [
(r"""    root.append(sc, inf, bar, toast, flash);
""", r"""    root.append(sc, inf, bar, toast, flash);
    /*@FX*/
    /* v12.2 효과: 과녁 둘레 전구 28개 · 날아가는 빛 꼬리 · 구간마다 다른 충격 · 점수판으로 가는 빛 · 마지막 한 발 조명 · 2차 계산서와 건배 */
    const FS = { t: 0, trails: [], orbs: [], hit: null, zoom: 0, punch: 0, end: -1, next: .1, clink: false, beat: 0, landT: 9 }, BC = [W / 2, H / 2], NL = 28;
    const ZCOL = { red: 'red', yellow: 'gold', green: 'green', white: 'white' };
    const [BULB, bq] = FXL.mk(16, 16); { bq.fillStyle = '#2a1a10'; bq.beginPath(); bq.arc(8, 8, 5.4, 0, 7); bq.fill(); bq.fillStyle = '#8a6a44'; bq.beginPath(); bq.arc(8, 8, 4, 0, 7); bq.fill(); bq.fillStyle = 'rgba(255,255,255,.55)'; bq.beginPath(); bq.arc(6.6, 6.4, 1.3, 0, 7); bq.fill(); }
    const BOSSIM = {}; for (const f of ['shock', 'smug']) { BOSSIM[f] = new Image(); BOSSIM[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const FT_ = (q, s, x, y, px, col, al) => { q.font = `900 ${px}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`; q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    /* 2차 계산서(한 장으로 구움) */
    const billOf = win => { const [k, q] = FXL.mk(196, 272); q.fillStyle = '#fffaf0'; q.beginPath(); q.moveTo(4, 4); q.lineTo(192, 4); q.lineTo(192, 262); for (let i = 0; i < 12; i++) q.lineTo(192 - (i + .5) * 15.67, i % 2 ? 262 : 268), q.lineTo(192 - (i + 1) * 15.67, 262); q.closePath(); q.fill(); q.strokeStyle = '#3a2618'; q.lineWidth = 3; q.stroke();
      FT_(q, '2차 계산서', 98, 25, 20, '#3a2618', 'center'); q.fillStyle = '#c9b89a'; q.fillRect(14, 42, 168, 2); [['치킨 한 마리', '1'], ['시원한 맥주', '2'], ['감자튀김', '1']].forEach((r, i) => { FT_(q, r[0], 18, 58 + i * 19, 13, '#5a4634'); FT_(q, r[1] + '개', 178, 58 + i * 19, 13, '#5a4634', 'right'); }); q.fillRect(14, 110, 168, 2); FT_(q, win ? '계산할 사람' : '지부장님 한마디', 98, 125, 13, '#8a6a4a', 'center');
      q.fillStyle = win ? '#dce8f8' : '#f8e4d8'; q.fillRect(56, 138, 84, 84); const im = BOSSIM[win ? 'shock' : 'smug']; if (im.complete && im.naturalWidth) { const s = Math.min(im.naturalWidth, im.naturalHeight); q.imageSmoothingQuality = 'high'; q.drawImage(im, (im.naturalWidth - s) / 2, 0, s, s, 56, 138, 84, 84); } q.strokeRect(56, 138, 84, 84);
      FT_(q, win ? '지부장 지피티' : '“잘 먹겠네!”', 98, 240, 16, win ? '#2f7a4c' : '#b8402f', 'center'); return k; };
    const MUG = (() => { const [k, q] = FXL.mk(92, 112); q.lineJoin = 'round'; q.strokeStyle = '#4a3018'; q.lineWidth = 10; q.beginPath(); q.roundRect(56, 42, 28, 42, 12); q.stroke(); q.strokeStyle = '#e8f2f8'; q.lineWidth = 5; q.stroke(); const gr = q.createLinearGradient(8, 0, 66, 0); gr.addColorStop(0, '#ffcf52'); gr.addColorStop(.4, '#ffe48a'); gr.addColorStop(1, '#e89a20'); q.fillStyle = gr; q.beginPath(); q.roundRect(8, 24, 58, 80, 8); q.fill(); q.strokeStyle = '#4a3018'; q.lineWidth = 4; q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [18, 33, 48]) { q.beginPath(); q.roundRect(x, 40, 7, 54, 3); q.fill(); } q.fillStyle = '#fffdf4'; q.beginPath(); for (const [x, y, r] of [[14, 22, 10], [28, 15, 12], [44, 17, 11], [58, 23, 10]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, 7); } q.rect(6, 22, 62, 10); q.fill(); return k; })();
    let bill = null;
    const fxHit = (th, x, y) => { const z = th.d <= D.BOARD ? th.zone : 'miss', cc = ZCOL[z]; FS.hit = { z, t: 0, x, y }; FS.punch = z === 'red' ? 1 : z === 'yellow' ? .7 : z === 'miss' ? .2 : .4; FS.landT = 0;
      if (z === 'miss') { FXL.ring(x, y, 40, 'white', 4, .3); FXL.burst(x, y, 10, { c: ['white', 'orange'], sp: 260, life: .35 }); for (let i = 0; i < 6; i++) FXL.put({ k: 'smoke', c: '#cfc6ba', x, y, vx: (Math.random() - .5) * 90, vy: -30 - Math.random() * 40, drag: 2, s: 6, life: .7, a: .7 }); return; }
      const n = { red: 34, yellow: 24, green: 16, white: 10 }[z]; FXL.flare(x, y, { red: 230, yellow: 160, green: 110, white: 76 }[z], cc, .45); FXL.ring(x, y, { red: 170, yellow: 120, green: 84, white: 56 }[z], cc, 9, .5); FXL.burst(x, y, n, { c: [cc, 'white'], sp: 170 + n * 9, life: .6, g: 220 }); FXL.burst(x, y, 7, { k: 'chip', c: ['#d8a878', '#8a5a36', '#f4e2c0'], sp: 170, lift: 60, g: 620, life: .8, s: 2.6 });
      if (z === 'red') { FXL.ring(x, y, 260, 'gold', 7, .75); FXL.burst(x, y, 14, { k: 'star', c: ['gold', 'red'], sp: 230, g: 60, life: 1, s: 11 }); } else if (z === 'yellow') FXL.burst(x, y, 8, { k: 'star', c: 'gold', sp: 170, g: 60, life: .8, s: 8 });
      for (let i = 0; i < th.pts / 10; i++) FS.orbs.push({ x, y, t: -i * .06, c: cc === 'white' ? 'ice' : cc, a: Math.random() * 90 - 45 }); };
    const fxEnd = win => { FS.end = 0; bill = billOf(win); toastT = 9; window.__dartsLast = { st: win ? 'won' : 'fail', map: MAP.id, why: failMsg, score }; if (win) { FXL.confetti(BC[0], 90, 70, 620); FXL.flare(BC[0], BC[1], 330, 'gold', .6); } };
    /* 과녁과 함께 커지는 것: 전구 · 빛살(배율 = 카메라 거리) */
    const fxBoard = dt => { FS.t += dt; FS.landT += dt; const zf = flat ? 1 : CAMZ / cam.position.z, H1 = FS.hit; if (H1) { H1.t += dt; if (H1.t > 1.1) FS.hit = null; }
      og.save(); og.translate(BC[0], BC[1]); og.scale(zf, zf);
      const win = FS.end >= 0 && result === 'win', lose = FS.end >= 0 && !win; if (win) FXL.rays(og, 0, 0, 420, 'gold', Math.min(.5, FS.end), FS.t * .35); else if (H1 && H1.z === 'red') FXL.rays(og, 0, 0, 360, 'gold', .7 * (1 - H1.t / 1.1), FS.t * .9);
      const last = left === 1 && !ended; for (let i = 0; i < NL; i++) { const an = i / NL * 6.2832 - 1.5708, x = Math.cos(an) * 142, y = Math.sin(an) * 142; og.drawImage(BULB, x - 8, y - 8, 16, 16); let c0 = 'gold', a = .3 + .25 * Math.sin(FS.t * 2 + i * 1.7);
        if (win) { c0 = ['gold', 'green', 'pink', 'blue'][(i + Math.floor(FS.t * 9)) % 4]; a = 1; } else if (lose) { c0 = 'red'; a = Math.max(0, .9 - FS.end * .7) * (Math.sin(FS.t * 40 + i) > 0 ? 1 : .2); } else if (H1) { const k = 1 - H1.t / 1.1; c0 = H1.z === 'miss' ? 'red' : ZCOL[H1.z]; a = H1.z === 'miss' ? k * (Math.floor(FS.t * 12) % 2) : Math.max(.2, k * ((i + Math.floor(FS.t * 22)) % 4 < 2 ? 1 : .35)); } else if (last) { c0 = 'red'; a = .3 + .6 * Math.pow(Math.max(0, Math.sin(FS.t * 5.2)), 3); } else if ((i + Math.floor(FS.t * 7)) % NL < 3) a = 1;
        og.globalCompositeOperation = 'lighter'; FXL.spr(og, 'glow', c0, x, y, 13, a); if (a > .7) FXL.spr(og, 'glow', 'white', x, y, 6, a); og.globalCompositeOperation = 'source-over'; }
      og.restore();
      if (last) { FXL.edge(og, '10,4,14', .62 + .1 * Math.sin(FS.t * 5.2)); FS.beat += dt; if (FS.beat > 1.2) { FS.beat = 0; tone(62, .09, 'sine', .07); tone(52, .1, 'sine', .06, .16); } } };
    const fxOver = dt => {
      for (const L of FS.trails) { L.t += dt; const n = L.p.length; og.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const q = L.p[i], a = (i + 1) / n * Math.max(0, 1 - L.t / .3); if (a > .02) FXL.spr(og, 'glow', L.c, q[0], q[1], 5 + q[2] * 15, a * .75); } og.globalCompositeOperation = 'source-over'; } FS.trails = FS.trails.filter(L => L.t < .3);
      for (let i = FS.orbs.length - 1; i >= 0; i--) { const o = FS.orbs[i]; o.t += dt; if (o.t < 0) continue; const u = Math.min(1, o.t / .42), e = u * u * (3 - 2 * u), tx = 58, ty = 44; og.globalCompositeOperation = 'lighter'; for (let j = 0; j < 6; j++) { const v = Math.max(0, e - j * .035), w = Math.sin(v * 3.14); FXL.spr(og, 'glow', o.c, o.x + (tx - o.x) * v, o.y + (ty - o.y) * v + o.a * w, 14 - j * 1.6, .85 - j * .12); } og.globalCompositeOperation = 'source-over'; if (u >= 1) { FS.orbs.splice(i, 1); FXL.burst(172, 44, 6, { c: ['gold', 'white'], ang: 0, spread: 1, sp: 150, life: .4 }); } }
      if (FS.end >= 0) { FS.end += dt; const win = result === 'win', u = Math.min(1, FS.end / .4), by = -290 + (108 + 290) * (1 - Math.pow(1 - u, 3)) + (u >= 1 ? Math.sin(FS.t * 2) * 2 : 0); if (!win) FXL.edge(og, '40,6,10', Math.min(.75, FS.end)); og.save(); og.translate(728, by + 136); og.rotate(.035); og.fillStyle = 'rgba(0,0,0,.35)'; og.fillRect(-90, -126, 196, 266); og.drawImage(bill, -98, -136, 196, 272);
        if (FS.end > .75) { const k = Math.min(1, (FS.end - .75) / .12); og.globalAlpha = k; og.translate(28, -56); og.rotate(-.2); og.scale(1.7 - .7 * k, 1.7 - .7 * k); og.strokeStyle = win ? '#2a9a4a' : '#c8302a'; og.lineWidth = 4; og.fillStyle = 'rgba(255,255,255,.88)'; og.beginPath(); og.roundRect(-44, -17, 88, 34, 6); og.fill(); og.stroke(); FT_(og, win ? '결제 완료' : '외상 불가', 0, 1, 17, win ? '#2a9a4a' : '#c8302a', 'center'); } og.restore(); og.globalAlpha = 1; if (FS.end > .75 && !FS.stamped) { FS.stamped = true; play('impact'); tone(90, .1, 'sine', .08); FXL.ring(768, by + 112, 70, win ? 'green' : 'red', 5, .35); }
        if (win) { const m = Math.min(1, Math.max(0, (FS.end - .25) / .3)), gap = 210 * (1 - m * m) + (FS.end > .55 ? Math.sin(Math.min(1, (FS.end - .55) / .3) * 3.14) * 9 : 0); og.drawImage(MUG, 124 + gap * .5, 268, 92, 112); og.save(); og.translate(130 - gap * .5, 268); og.scale(-1, 1); og.drawImage(MUG, -8, 0, 92, 112); og.restore();
          if (FS.end > .55 && !FS.clink) { FS.clink = true; tone(2093, .25, 'sine', .05); tone(2637, .3, 'sine', .04, .03); FXL.ring(130, 292, 76, 'gold', 6, .45); FXL.flare(130, 292, 100, 'white', .3); FXL.burst(130, 284, 18, { k: 'ink', c: ['#fffdf4', '#ffe08a'], ang: -1.57, spread: .9, sp: 250, g: 560, life: .8, s: 4 }); FXL.pop('짠!', 130, 236, '#ffe28a', 32, { life: 1.4, rise: 12 }); }
          if (FS.end > FS.next && FS.end < 2) { FS.next += .34; FXL.firework(Math.random() < .5 ? 180 + Math.random() * 130 : 540 + Math.random() * 90, 60 + Math.random() * 60, ['gold', 'green', 'pink', 'blue'][Math.floor(Math.random() * 4)]); } } }
      FXL.step(dt); FXL.draw(og); };
    c.cleanup(() => FXL.clear());
"""),
(r"""      if (th.zone === 'red') say('BULLSEYE!', 'gold', '+50점');
""", ""),
(r"""      play('throw'); play('fly');""", r"""      { const [hx, hy] = [610, 500]; FXL.burst(hx, hy, 12, { c: ['white', 'ice'], ang: Math.atan2(H / 2 - hy, W / 2 - hx), spread: .5, sp: 420, g: 0, life: .3 }); const [ax, ay] = proj(p[0], p[1]); FXL.ring(ax, ay, 30, 'white', 3, .25); }
      play('throw'); play('fly');"""),
(r"""      const [sx, sy] = proj(th.x, th.y), hitOk = th.d <= D.BOARD;
""", r"""      const [sx, sy] = proj(th.x, th.y), hitOk = th.d <= D.BOARD; if (f.sp) FS.trails.push({ p: f.sp, t: 0, c: ZCOL[th.zone] || 'white' }); fxHit(th, sx, sy);
"""),
(r"""`${score}점 · 목표 ${goal}점 달성`);""", r"""`${score}점 · 목표 ${goal}점 달성`); fxEnd(true);"""),
(r"""        c.after(1100, () => finish('win')); }""", r"""        c.after(2700, () => finish('win')); }"""),
(r"""`${score}점 · ${goal - score}점 모자람`, 'bad'); c.after(1200, () => finish('fail')); }""", r"""`${score}점 · ${goal - score}점 모자람`, 'bad', '이번 2차는 제가 냅니다…'); fxEnd(false); c.after(2700, () => finish('fail')); }"""),
(r"""      const T_ = window.__toegun.darts = {
""", r"""      const T_ = window.__toegun.darts = {
        st: () => ({ st: FS.end >= 0 ? (result === 'win' ? 'won' : 'fail') : 'play', t: gt, endT: Math.max(0, FS.end), ready: true, map: MAP.id, score, left, state }),
"""),
(r"""        const t = gt;
        for (const a of SC.anims) a.f(t, dt);""", r"""        const t = gt;
        /* 맞는 순간 카메라가 살짝 다가갔다 돌아옴(다음 조준 전에 끝남) · 끝나면 천천히 다가감 */
        FS.punch = Math.max(0, FS.punch - dt * 6); FS.zoom += ((FS.end >= 0 ? (result === 'win' ? 1 : .5) : 0) - FS.zoom) * Math.min(1, dt * 2.2); cam.position.z = CAMZ - Math.sin(Math.min(1, FS.punch) * 3.1416) * .22 - FS.zoom * .7;
        for (const a of SC.anims) a.f(t, dt);"""),
(r"""          f.g.g.position.copy(p); f.g.g.lookAt(p.clone()""", r"""          { const sv = p.clone().project(cam); (f.sp || (f.sp = [])).push([(sv.x + 1) / 2 * W, (1 - sv.y) / 2 * H, 1 - e]); }
          f.g.g.position.copy(p); f.g.g.lookAt(p.clone()"""),
(r"""      og.clearRect(0, 0, W, H);
""", r"""      og.clearRect(0, 0, W, H); fxBoard(dt); for (const f of flights) if (f.sp && f.sp.length) { og.globalCompositeOperation = 'lighter'; const n = f.sp.length; f.sp.forEach((q, i) => FXL.spr(og, 'glow', 'white', q[0], q[1], 4 + q[2] * 15, (i + 1) / n * .7)); og.globalCompositeOperation = 'source-over'; }
"""),
(r"""      if (!ended && left > 0) { const [x, y] = proj(aimNow[0], aimNow[1]); drawReticle(x, y, zone); }
""", r"""      fxOver(dt);
      if (!ended && left > 0) { const [x, y] = proj(aimNow[0], aimNow[1]); drawReticle(x, y, zone); }
"""),
]
