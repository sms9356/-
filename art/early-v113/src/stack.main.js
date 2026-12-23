/* ==== 결재서류 쌓기(stack) v11.3 2차 리마스터 — 3D 책상과 서류는 그대로 · 책상 5곳(조명 · 창밖 날씨) · 거드는 직원(사용자 전신 그림) · 칸막이 너머 지부장(BOSS_FACE 상반신) ==== */
/* 규칙은 그대로: 좌우로 움직이는 서류를 내려놓아 20장(완화 14장) 쌓기 · 삐져나온 만큼 잘림 · 8px 안이면 딱 맞음(폭 조금 회복) · 완전히 빗나가면 실패 · 48초
   바뀐 것(조금 어렵게): 보통은 5장마다 빨라지는 폭이 1.2 · 1.4 · 1.62배 → 1.22 · 1.46 · 1.7배(완화 그대로). 서류는 직원과 지부장에게 가리지 않게 가운데 구간만 오감
   효과: 서류가 떨어지는 움직임과 먼지 · 딱 맞으면 금빛 고리와 빛기둥 · 연속이면 불티 · 잘린 조각과 종이 흩날림 · 속도가 오르면 집중선 · 성공: 카메라가 물러나며 후광 · 실패: 더미가 와르르 무너짐 */
G.stack = { id: 'stack', name: '결재서류 쌓기', cmd: '결재 서류 20장을 반듯하게 쌓아라', hint: '클릭 또는 스페이스로 내려놓기 · 5장마다 빨라짐 · 딱 맞추면 폭이 조금 회복 · 완전히 빗나가면 실패', boss: '결재 서류는 각 맞춰서 쌓아두게. 스무 건이야.', time: 48,
/*@OLD2D*/
  setup(root, c) {
    const k3 = g3(root, c); if (!k3) return this.setup2D(root, c);
    const MAPS = [{ id: 'day', name: '아침 결재 책상' }, { id: 'night', name: '야근 결재 책상' }, { id: 'rain', name: '비 오는 날 책상' }, { id: 'snow', name: '연말 결산 책상' }, { id: 'dusk', name: '노을 진 책상' }], TAG = '반듯하게 쌓기', BUSTD = 108, BUSTH = 70;
/*@KIT*/
/*@3D*/
    /* 책상 · 소품 · 서류 열 종류(v3.4 그대로) */
    const { make, seal, HT, KINDS } = (() => { const { T, M, box, rb, cyl, put } = k3, k = k3, S = 100, D = 1.7;
/*@OLD3D*/
      return { make, seal, HT, KINDS }; })();
    const X0 = 140, X1 = 712, S = 100, need = c.relax ? 14 : 20, SP = c.relax ? [1, 1.2, 1.4, 1.62] : [1, 1.22, 1.46, 1.7], me = mkActor(mixA(SIDS.slice())[0], 68, 600), falls = [], pile = [], lands = [], tr = [];
    let st = 'play', why = null, w = 220, left = 316, n = 0, x = 0, dir = 1, cur = null, kind = 'paper', vr = 0, camY = 0, topY = 0, last = '', streak = 0, perf = 0, face = 'idle', faceT = 0, bossUp = 0, rush = 0, zoom = 0, shOdd = false;
    const tier = () => Math.min(3, Math.floor(n / 5)), say = (f, d) => { face = f; faceT = d || 1; }, wx = px => (px - 426) / S, CH = ['반듯하게!', '좋아요!', '그 느낌!', '각이 살아 있어!'];
    const show = () => { if (st === 'play') setSt(`쌓은 서류 ${n} / ${need} · 속도 ${tier() + 1}단계`, tier() === 3 ? 'hot' : ''); };
    pile.push(make('binder', left, w, 0, 0)); topY = HT.binder; k3.ao(0, .013, 0, 3.2, 2.4, .5);
    const spawn = () => { dir = R() < .5 ? 1 : -1; x = dir > 0 ? X0 : X1 - w; do kind = KINDS[RI(0, KINDS.length - 1)]; while (kind === last); last = kind; vr = RI(0, 3); cur = make(kind, x, w, topY + .45, vr); tr.length = 0; };
    const thud = L => { const [px, py] = pj(wx(L.left + L.w / 2), L.y, .85), hw = L.w * .55; smoke(px - hw * .8, py + 4, 3, null, 70); smoke(px + hw * .8, py + 4, 3, null, 70);
      if (L.good) { ell(px, py - 6, L.w * .75, 24, '255,220,110'); ell(px, py - 6, L.w * .5, 15, '255,255,255'); beam(px, py + 6, L.w * .62, '255,224,130', .5); burst2(px, py - 8, 12 + Math.min(18, L.streak * 3), '#ffd36b', 170 + L.streak * 14); shk = Math.max(shk, 2.4); } else { shk = Math.max(shk, 1.4); papers(px + (L.side > 0 ? hw : -hw), py, 3, 150); burst2(px + (L.side > 0 ? hw : -hw), py, 5, '#fff', 90); } };
    const end1 = ok => { c.pause(true); cur = null; st = ok ? 'won' : 'fail'; endT = 0; };
    const drop = e => { if (e && e.preventDefault) e.preventDefault(); if (c.over || !cur || st !== 'play') return; const off = x - left, overlap = w - Math.abs(off);
      if (overlap <= 8) { const m = cur; end1(false); falls.push({ m, vy: .4, vx: off > 0 ? 1.6 : -1.6, vr: off > 0 ? -2 : 2 }); why = `서류가 더미를 벗어나 바닥에 흩어졌습니다.\n쌓은 서류 ${n} / ${need} · 속도 ${tier() + 1}단계에서 손이 미끄러졌습니다.`; setSt('빗나감!', 'bad'); say('shock', 9); talk(me, '으악, 안 돼!', 9); markOf(me, '?!', 9); tone(200, .1, 'triangle', .05);
        c.after(260, () => { pops.length = 0; beams.length = 0; halos.length = 0; flash2('bad'); jingle(false); shk = 14; const s = off > 0 ? 1 : -1; pile.forEach((m2, i) => falls.push({ m: m2, i, vy: 1.6 + Math.random() * 2.4, vx: s * (.3 + i * .1) + (Math.random() - .5) * 2.6, vr: -s * (1 + Math.random() * 3) })); const [px, py] = pj(wx(left + w / 2), topY * .6, .8); papers(px, py, 46, 420); smoke(px, py + 30, 22, null, 170); say('angry', 9); bossSay('내 결재 서류가!', 9); }); c.after(2300, () => c.fail(why)); return; }
      scene.remove(cur); cur = null; const good = Math.abs(off) <= 8;
      if (good) { streak++; perf++; const gw = Math.min(8, 220 - w); w += gw; left = clamp(left - gw / 2, X0, X1 - w); sfx.ok(); tone(520 + Math.min(8, streak) * 70, .08, 'triangle', .05); } else { streak = 0; const cl = off > 0 ? left + w : x, cw = Math.abs(off); falls.push({ m: make(kind, cl, cw, topY + .05, vr), vy: .6, vx: off > 0 ? 1.3 : -1.3, vr: off > 0 ? -2.2 : 2.2 }); left = Math.max(x, left); w = overlap; sfx.tap(); }
      const hh = HT[kind], pl = make(kind, left, w, topY, vr); if (good) seal(pl, w / S, hh + .004); pile.push(pl); lands.push({ m: pl, y: topY, t: 0, left, w, good, streak, side: off }); pl.position.y = topY + .42; topY += hh; const t0 = tier(); n++; show(); const [px, py] = pj(wx(left + w / 2), topY, .4);
      if (good) { pops.length = 0; pop(streak >= 2 ? `딱 맞음 ×${streak}` : '딱 맞음!', px, py - 108, streak >= 3 ? '#ffb060' : '#ffe07a', Math.min(32, 21 + streak * 2)); hop(me, 130); if (streak === 3) { talk(me, '손이 풀렸다!', 1.2); say('sus', 1.2); } } else if (w < 70) { talk(me, '조심, 좁아졌어!', 1.1); say('smug', 1.2); }
      if (n >= need) { end1(true); setSt(`${need}장 결재 완료!`, 'ok'); c.after(200, () => { flash2('ok'); jingle(true); shk = 5; const [qx, qy] = pj(wx(left + w / 2), topY, .4); burst2(qx, qy, 34, '#ffd36b', 300); ell(qx, qy, 150, 46); party(426, 200, 80); rayOn(wx(left + w / 2), topY * .72, -2.2, 9); say('shock', 9); talk(me, '완벽한 각이다!', 9); markOf(me, '♪', 9); bossSay('흠… 반듯하군.', 9); }); c.after(2500, () => c.win()); return; }
      if (tier() > t0) { rush = .8; pop(`속도 UP · ${tier() + 1}단계`, 426, 116, '#ff9a6a', 28); tone(660, .12, 'square', .05); tone(880, .14, 'square', .05, .11); bossSay(['', '더 빨리!', '손이 느리군!', '마지막 다섯 장!'][tier()], 1.6); say('smug', 1.6); } else if (n % 5 === 3 && !good) talk(me, CH[RI(0, 3)], 1);
      spawn(); };
    c.on(root, 'pointerdown', drop); c.on(window, 'keydown', e => { if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) drop(e); } });
    talk(me, `${need}장, 반듯하게!`, 1.6);
    window.__toegun.stk = () => ({ x, left, w, n, cur: !!cur, over: c.over || st !== 'play' });
    window.__toegun.stack = { st: () => ({ st, n, need, x, left, w, dir, v: (c.relax ? 210 : 280) * SP[tier()], cur: !!cur, perf, streak, t: +t.toFixed(2), endT: +endT.toFixed(2), map: M.id }) };
    c.cleanup(() => { window.__stackLast = { st, n, perf, w: Math.round(w), why, map: M.id, relax: !!c.relax, t: +t.toFixed(2) }; delete window.__toegun.stack; delete window.__toegun.stk; });
    show(); spawn();
    c.frame(dt => { const end = st !== 'play'; beginFrame(dt, end, 6); actorStep(me, dt); faceT -= dt; rush = Math.max(0, rush - dt); bossUp += ((st === 'won' ? 6 : 0) - bossUp) * Math.min(1, dt * 7); if (!end && faceT <= 0) face = hurry ? 'smug' : 'idle';
      if (cur) { x += dir * (c.relax ? 210 : 280) * SP[tier()] * dt; if (x < X0) { x = X0; dir = 1; } if (x > X1 - w) { x = X1 - w; dir = -1; } cur.position.x = wx(x + w / 2); cur.position.y = topY + .45 + Math.sin(t * 6) * .02; tr.push(x); if (tr.length > 9) tr.shift(); }
      for (let i = lands.length - 1; i >= 0; i--) { const L = lands[i]; L.t += dt; const k = Math.min(1, L.t / .085); if (st !== 'fail') L.m.position.y = L.y + .42 * (1 - k * k); if (k >= 1) { thud(L); lands.splice(i, 1); } }
      for (const f of falls) if (!f.dead) { f.vy -= 10 * dt; const p = f.m.position; p.y += f.vy * dt; p.x += f.vx * dt; f.m.rotation.z += f.vr * dt; if (st === 'fail' && p.y < .04 + (f.i || 0) * .012 && f.vy < 0) { /* 책상에 부딪혀 튀고, 눕고, 멈춤 */ p.y = .04 + (f.i || 0) * .012; f.vy = f.vy < -1 ? f.vy * -.32 : 0; f.vx *= .72; f.vr *= .5; const z = f.m.rotation.z, z1 = Math.round(z / Math.PI) * Math.PI; f.m.rotation.z += (z1 - z) * Math.min(1, dt * 14 + .2); if (z1 % (2 * Math.PI)) p.y += .12; } if (p.y < -5) { scene.remove(f.m); f.dead = true; } }
      camY += (topY - camY) * Math.min(1, dt * 4); if (st === 'won') zoom += (1 - zoom) * Math.min(1, dt * 1.8); const sw = Math.sin(t * .4) * .06; cam.position.set(1.3 + sw - zoom * 1.1, 2.5 + camY - zoom * .5, 7.8 + Math.min(1.4, camY * .3) + zoom * 1.6); cam.lookAt(0, .75 + camY * .9 - zoom * .35, 0); cam.updateMatrixWorld(); draw3(dt, end || lands.length || falls.some(f => !f.dead) || (shOdd = !shOdd));
      /* 움직이는 서류 뒤로 바람 자국 */ if (cur && tr.length > 3) { const a = pj(wx(x), topY + .5, .85), b = pj(wx(x + w), topY + .5, .85), o = pj(wx(tr[0]), topY + .5, .85)[0] - a[0], bx = o > 0 ? b[0] : a[0], gr = g.createLinearGradient(bx, 0, bx + o * 1.5, 0); gr.addColorStop(0, `rgba(255,255,255,${.2 + tier() * .09})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; for (let i = 0; i < 3 + tier(); i++) g.fillRect(o > 0 ? bx : bx + o * 1.5, a[1] - 13 + i * 6, Math.abs(o * 1.5), 2.4); }
      if (streak >= 3 && !end && Math.random() < dt * (14 + streak * 5)) { const p = pj(wx(left + (Math.random() < .5 ? 0 : w)), topY, .6); sparks.push({ x: p[0], y: p[1], vx: (Math.random() - .5) * 60, vy: -110 - Math.random() * 90, t: 0, life: .6, col: Math.random() < .5 ? '#ffb04a' : '#ffe07a' }); }
      overFx(dt); sheetFx(dt); dustFx('rgba(255,250,230,.38)', X0, X1, 520);
      if (rush > 0) { g.strokeStyle = `rgba(255,255,255,${.5 * Math.min(1, rush * 2)})`; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + (Math.floor(t * 18) % 3) * .07, r0 = 300 + (i * 37 % 50), r1 = 520; g.moveTo(426 + Math.cos(a) * r0, 274 + Math.sin(a) * r0 * .7); g.lineTo(426 + Math.cos(a) * r1, 274 + Math.sin(a) * r1 * .7); } g.stroke(); }
      sideArt(me, face, bossUp); actorTop(me); drawFx(dt); if (end) stamp(st === 'won' ? '결재 완료!' : '와르르…', st === 'won', 426, st === 'won' ? 452 : 200, endT - .8); g.textAlign = 'left'; });
  } };
