let RUNNER_KIT = null;
const runnerKit = GY => {
  if (RUNNER_KIT) return RUNNER_KIT;
  const cvs = (w, hh) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = hh; return [cv, cv.getContext('2d')]; };
  const spr = (rows, pal) => { const [cv, q] = cvs(rows[0].length, rows.length); rows.forEach((rw, y) => { for (let x = 0; x < rw.length; x++) if (pal[rw[x]]) { q.fillStyle = pal[rw[x]]; q.fillRect(x, y, 1, 1); } }); return cv; };
  const [wall, q] = cvs(120, GY);
  q.fillStyle = '#e9dcc3'; q.fillRect(0, 0, 120, GY); q.fillStyle = '#e1d3b8'; for (let x = 3; x < 120; x += 8) q.fillRect(x, 10, 2, GY - 26);
  q.fillStyle = '#cfc6b4'; q.fillRect(0, 0, 120, 10); q.fillStyle = '#b9b0a0'; q.fillRect(0, 9, 120, 1);
  q.fillStyle = '#8a8478'; q.fillRect(28, 2, 34, 5); q.fillStyle = '#fff6d8'; q.fillRect(30, 4, 30, 2); q.fillStyle = 'rgba(255,246,216,.16)'; q.beginPath(); q.moveTo(28, 7); q.lineTo(62, 7); q.lineTo(80, 60); q.lineTo(10, 60); q.closePath(); q.fill();
  q.fillStyle = '#5a4137'; q.fillRect(0, GY - 17, 120, 2); q.fillStyle = '#a87c56'; q.fillRect(0, GY - 15, 120, 15); q.fillStyle = '#946a48'; for (let x = 0; x < 120; x += 15) q.fillRect(x, GY - 15, 1, 15); q.fillStyle = '#b98a5e'; for (let x = 1; x < 120; x += 15) q.fillRect(x, GY - 15, 1, 15);
  q.fillStyle = 'rgba(0,0,0,.2)'; q.fillRect(0, GY - 15, 120, 1);
  /* office door with frosted glass and a brass name plate */
  q.fillStyle = 'rgba(40,24,12,.2)'; q.fillRect(22, GY - 44, 26, 44); q.fillStyle = '#241C1A'; q.fillRect(20, GY - 46, 26, 46); q.fillStyle = '#BD7A5F'; q.fillRect(22, GY - 44, 22, 44); q.fillStyle = '#a8674f'; q.fillRect(42, GY - 44, 2, 44);
  q.fillStyle = '#cfe3f3'; q.fillRect(25, GY - 40, 16, 13); q.fillStyle = '#b6cde0'; for (let i = 0; i < 13; i += 2) q.fillRect(25, GY - 40 + i, 16, 1); q.fillStyle = '#241C1A'; q.fillRect(24, GY - 41, 18, 1); q.fillRect(24, GY - 27, 18, 1);
  q.fillStyle = '#c9a24a'; q.fillRect(27, GY - 50, 12, 3); q.fillStyle = '#7a5520'; q.fillRect(29, GY - 49, 8, 1); q.fillStyle = '#F2BB66'; q.fillRect(39, GY - 22, 2, 3);
  /* dusk window with mullions and a sill */
  q.fillStyle = '#241C1A'; q.fillRect(70, 26, 34, 26); ['#553561', '#7a4468', '#9a566b', '#c2705f', '#e59a5f', '#F2BB66'].forEach((col, k) => { q.fillStyle = col; q.fillRect(72, 28 + k * 4, 30, 4); });
  q.fillStyle = '#241C1A'; [[74, 42, 5], [80, 38, 6], [88, 44, 4], [94, 40, 6]].forEach(([x, y, w]) => q.fillRect(x, y, w, 52 - y - 2)); q.fillStyle = '#F2BB66'; q.fillRect(81, 41, 1, 1); q.fillRect(95, 43, 1, 1);
  q.fillStyle = '#FFFDF8'; q.fillRect(86, 28, 2, 22); q.fillRect(72, 38, 30, 1); q.fillStyle = '#d9c7a8'; q.fillRect(68, 52, 38, 2); q.fillStyle = '#b9a585'; q.fillRect(68, 54, 38, 1);
  /* fire extinguisher */
  q.fillStyle = '#241C1A'; q.fillRect(110, GY - 31, 6, 13); q.fillStyle = '#B8402F'; q.fillRect(111, GY - 30, 4, 11); q.fillStyle = '#e06a55'; q.fillRect(111, GY - 30, 1, 11); q.fillStyle = '#241C1A'; q.fillRect(112, GY - 33, 2, 2); q.fillRect(114, GY - 33, 3, 1);
  const [floor, f] = cvs(240, 25);
  for (let x = 0; x < 240; x += 12) for (let r = 0; r < 2; r++) { f.fillStyle = ((x / 12 + r) % 2) ? '#56463f' : '#4e3f38'; f.fillRect(x, r * 12 + 1, 12, 12); }
  f.fillStyle = '#3a2d28'; f.fillRect(0, 0, 240, 1); for (let x = 0; x < 240; x += 24) f.fillRect(x, 0, 1, 25); f.fillStyle = 'rgba(255,240,210,.08)'; f.fillRect(0, 2, 240, 3); f.fillStyle = 'rgba(0,0,0,.18)'; f.fillRect(0, 1, 240, 1);
  const P = { K: '#241C1A', b: '#b98a5e', B: '#9c6f48', T: '#e9dcc3', L: '#FFFDF8', Y: '#F2BB66', y: '#c98a1e', W: '#FFFDF8', w: '#c9b79a', s: '#a9b0bc', S: '#5c6679', H: '#8a94a6', G: '#3D755D', g: '#2f5a42' };
  const ob = { box: spr(['KKKKKKKKKK', 'KbbbTTbbbK', 'KbbbTTbbbK', 'KbLLTTbbbK', 'KbLLTTbbbK', 'KbbbTTbbbK', 'KBBBTTBBBK', 'KBBBBBBBBK', 'KKKKKKKKKK'], P),
    sign: spr(['...K...', '..KYK..', '..KYK..', '.KYKYK.', '.KYKYK.', '.KYYYK.', 'KYYKYYK', 'KYYYYYK', 'KyyyyyK', 'K.....K', 'KK...KK'], P),
    cart: spr(['..KKKKKKKKKK..KK', '..KWWWWWWWWK..K.', '..KWwwwwwwWK..K.', 'KKKKKKKKKKKKKKK.', 'KsssssssssssssK.', 'KSSSSSSSSSSSSSK.', 'KKKKKKKKKKKKKKK.', '.K...........K..', '.K...........K..', 'KKK.........KKK.', 'KHK.........KHK.'], P) };
  const [exit, x] = cvs(26, 42);
  x.fillStyle = '#241C1A'; x.fillRect(0, 0, 26, 42); x.fillStyle = '#3D755D'; x.fillRect(2, 9, 22, 33); x.fillStyle = '#2f5a42'; x.fillRect(2, 9, 2, 33); x.fillRect(12, 9, 1, 33);
  x.fillStyle = '#cfe3f3'; x.fillRect(5, 12, 5, 9); x.fillRect(15, 12, 5, 9); x.fillStyle = '#9fc0da'; x.fillRect(5, 16, 5, 1); x.fillRect(15, 16, 5, 1);
  x.fillStyle = '#F2BB66'; x.fillRect(9, 25, 2, 3); x.fillRect(14, 25, 2, 3);
  x.fillStyle = '#FFFDF8'; x.fillRect(2, 1, 22, 6); x.fillStyle = '#3D755D'; x.fillRect(3, 2, 20, 4); x.fillStyle = '#FFFDF8'; x.fillRect(5, 3, 3, 2); x.fillRect(9, 3, 1, 2); x.fillRect(11, 3, 2, 2); x.fillRect(15, 3, 4, 1); x.fillRect(19, 2, 1, 3); x.fillRect(18, 4, 1, 1);
  x.fillStyle = 'rgba(120,255,170,.18)'; x.fillRect(0, 7, 26, 2);
  return RUNNER_KIT = { wall, floor, ob, exit };
};

G.runner = { id: 'runner', name: '복도 질주', cmd: '장애물을 뛰어넘어 복도 끝까지 달려라', hint: '클릭 또는 스페이스로 점프 · 부딪히면 실패', boss: '김사원! 복도에서 뛰지 말게!', time: 16, need: 9.3,
  setup(root, c) {
    const cv = h('canvas', { class: 'lowres', width: 213, height: 137 }); root.append(cv);
    const g = cv.getContext('2d'), GY = 112, PX = 30, speed = c.relax ? 78 : 106;
    const dim = { box: [10, 9], sign: [7, 11], boss: [12, 16], cart: [16, 11] }, label = { box: '택배 상자', sign: '미끄럼 주의 표지판', boss: '지부장', cart: '서류 카트' };
    const obs = []; let x = 150;
    for (let i = 0; i < 7; i++) { const k = i === 6 ? 'boss' : pick(['box', 'sign', 'cart', 'box']); obs.push({ k, x, w: dim[k][0], h: dim[k][1] }); x += rand(84, 122); }
    const endX = x + 6;
    let y = GY, vy = 0, t = 0, dist = 0;
    const jump = e => { if (e && e.preventDefault) e.preventDefault(); if (c.over) return; if (y >= GY - 0.5) { vy = -285; tone(660, .06, 'square', .04); } };
    c.on(root, 'pointerdown', jump);
    c.on(window, 'keydown', e => { if ((e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat) jump(e); });
    const kit = runnerKit(GY);
    const drawOb = (k, sx) => {
      if (k === 'boss') { g.drawImage(SPR.bossM, sx, GY - 16); return; }
      const s = kit.ob[k]; g.fillStyle = 'rgba(20,14,12,.3)'; g.fillRect(sx + 1, GY, s.width, 1); g.drawImage(s, sx, GY - s.height);
    };
    c.frame(dt => {
      t += dt; dist += speed * dt; vy += 900 * dt; y = Math.min(GY, y + vy * dt); if (y >= GY) vy = 0;
      const off = (dist * 0.6) % 120;
      for (let i = -1; i < 3; i++) g.drawImage(kit.wall, Math.round(i * 120 - off), 0);
      g.drawImage(kit.floor, -Math.round(dist % 24), GY);
      const ex = Math.round(endX - dist);
      if (ex < 220) g.drawImage(kit.exit, ex, GY - 42);
      for (const o of obs) {
        const sx = Math.round(o.x - dist); if (sx < -20 || sx > 220) continue;
        drawOb(o.k, sx);
        if (PX + 10 > sx + 1 && PX + 2 < sx + o.w - 1 && y > GY - o.h + 2) { c.fail(`${label[o.k]}에 부딪혔습니다.`); return; }
      }
      g.drawImage(y < GY ? SPR.runA : (Math.floor(t * 10) % 2 ? SPR.runA : SPR.runB), PX, Math.round(y) - 16);
      if (dist + PX >= endX) c.win();
    });
  } };

G.runner.setup2D = G.runner.setup;
G.runner.setup = function (root, c) {
  const k = g3(root, c, true); if (!k) return this.setup2D(root, c);
  const { T, scene, cam, M, box } = k, S = .06, GY = 112, PX = 30, speed = c.relax ? 78 : 106;
  const dim = { box: [10, 9], sign: [7, 11], boss: [12, 16], cart: [16, 11] }, label = { box: '택배 상자', sign: '미끄럼 주의 표지판', boss: '지부장', cart: '서류 카트' };
  const obs = []; let x = 150;
  for (let i = 0; i < 7; i++) { const kd = i === 6 ? 'boss' : pick(['box', 'sign', 'cart', 'box']); obs.push({ k: kd, x, w: dim[kd][0], h: dim[kd][1] }); x += rand(84, 122); }
  const endX = x + 6, Lw = (endX + 260) * S;
  const ink = M(0x2a211e), RK = runnerKit(GY), nt = tx => { tx.magFilter = tx.minFilter = T.NearestFilter; tx.generateMipmaps = false; tx.encoding = T.sRGBEncoding; tx.needsUpdate = true; return tx; };
  /* 바닥: 광택 비닐 타일(두 톤 + 줄눈 + 잔 얼룩) */
  const ft = k.ctex(64, 64, g => { for (let i = 0; i < 4; i++) { const tx = (i % 2) * 32, ty = (i >> 1) * 32; g.fillStyle = (i === 0 || i === 3) ? '#56463f' : '#4b3d37'; g.fillRect(tx, ty, 32, 32); g.fillStyle = 'rgba(255,240,210,.06)'; g.fillRect(tx + 2, ty + 2, 28, 6); g.fillStyle = 'rgba(0,0,0,.12)'; for (let j = 0; j < 7; j++) g.fillRect(tx + (j * 13 + i * 7) % 30, ty + (j * 9 + i * 5) % 30, 1, 1); } g.fillStyle = '#3a2d28'; g.fillRect(0, 0, 64, 1); g.fillRect(0, 32, 64, 1); g.fillRect(0, 0, 1, 64); g.fillRect(32, 0, 1, 64); });
  ft.wrapS = ft.wrapT = T.RepeatWrapping; ft.repeat.set(Lw / 2.8, 4.25);
  const fl = new T.Mesh(new T.PlaneGeometry(Lw, 12), new T.MeshStandardMaterial({ map: ft, roughness: .42 })); fl.rotation.x = -Math.PI / 2; fl.position.set(Lw / 2 - 6, 0, 4); scene.add(fl);
  /* 벽: 줄무늬 벽지 + 천장 몰딩, 나무 징두리(판자 결) + 위 레일 */
  const wt = k.ctex(16, 16, g => { g.fillStyle = '#e9dcc3'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#e0d1b5'; g.fillRect(3, 0, 2, 16); g.fillRect(11, 0, 2, 16); }); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(Lw / .96, 14 / .96);
  box(Lw, 14, .2, new T.MeshStandardMaterial({ map: wt, roughness: .9 }), Lw / 2 - 6, 7, -2);
  const wd = k.ctex(30, 16, g => { g.fillStyle = '#a87c56'; g.fillRect(0, 0, 30, 16); g.fillStyle = '#946a48'; g.fillRect(0, 0, 1, 16); g.fillRect(15, 0, 1, 16); g.fillStyle = '#b98a5e'; g.fillRect(1, 0, 1, 16); g.fillRect(16, 0, 1, 16); g.fillStyle = 'rgba(80,50,30,.25)'; g.fillRect(6, 3, 5, 1); g.fillRect(21, 9, 6, 1); g.fillRect(9, 12, 3, 1); }); wd.wrapS = T.RepeatWrapping; wd.repeat.set(Lw / .9, 1);
  box(Lw, .9, .1, new T.MeshStandardMaterial({ map: wd, roughness: .7 }), Lw / 2 - 6, .45, -1.92); box(Lw, .07, .1, M(0x5a4137), Lw / 2 - 6, .93, -1.91); box(Lw, .3, .3, M(0xcfc6b4), Lw / 2 - 6, 7.4, -1.8);
  const glassM = M(0xcfe3f3, { roughness: .25, metalness: .05 }), brassM = M(0xc9a24a, { roughness: .35, metalness: .55 }), frameM = M(0xfffdf8), redM = M(0xB8402F, { roughness: .4 });
  for (let wx = -3, wi = 0; wx < Lw - 6; wx += 7.2, wi++) {
    box(1.6, 2.7, .1, ink, wx + 1.4, 1.35, -1.9); box(1.36, 2.5, .1, M(0xBD7A5F), wx + 1.4, 1.27, -1.86);
    box(.9, .74, .02, glassM, wx + 1.4, 1.86, -1.8); box(.9, .04, .03, ink, wx + 1.4, 1.86, -1.79); box(.7, .16, .03, brassM, wx + 1.4, 2.98, -1.86); box(.1, .18, .08, brassM, wx + 1.9, 1.15, -1.78);
    box(2.3, 1.6, .1, ink, wx + 4.9, 3.5, -1.9); const p = new T.Mesh(new T.PlaneGeometry(2.06, 1.36), k.sky); p.position.set(wx + 4.9, 3.5, -1.83); scene.add(p);
    box(.07, 1.36, .03, frameM, wx + 4.9, 3.5, -1.8); box(2.06, .06, .03, frameM, wx + 4.9, 3.62, -1.8); box(2.5, .1, .3, M(0xd9c7a8), wx + 4.9, 2.66, -1.78);
    box(1.5, .1, .5, new T.MeshBasicMaterial({ color: 0xfff1c9 }), wx + 3.2, 6.6, -.6); box(1.7, .06, .6, M(0x8a8478), wx + 3.2, 6.68, -.6);
    if (wi % 2) { k.cyl(.13, .13, .62, redM, wx + 6.7, 1.25, -1.74, null, 10); box(.12, .1, .12, ink, wx + 6.7, 1.61, -1.74); box(.36, .5, .04, frameM, wx + 6.7, 2.05, -1.86); }
  }
  const boxFT = nt(new T.CanvasTexture(RK.ob.box)), boxTop = M(0xc79a6a), signM = new T.MeshStandardMaterial({ map: k.ctex(14, 22, g => { g.fillStyle = '#241C1A'; g.fillRect(0, 0, 14, 22); g.fillStyle = '#F2BB66'; g.fillRect(1, 1, 12, 20); g.fillStyle = '#c98a1e'; g.fillRect(1, 18, 12, 3); g.fillStyle = '#241C1A'; g.fillRect(6, 4, 2, 8); g.fillRect(6, 14, 2, 2); }), roughness: .5 });
  const boxM = M(0xb98a5e), bossT = new T.Texture(BODY_IMG); bossT.encoding = T.sRGBEncoding; bossT.magFilter = bossT.minFilter = T.NearestFilter; bossT.generateMipmaps = false; bossT.needsUpdate = true;
  for (const o of obs) {
    const cx = (o.x + o.w / 2) * S, ww = o.w * S, hh = o.h * S;
    if (o.k === 'boss') { const sp = new T.Sprite(new T.SpriteMaterial({ map: bossT, toneMapped: false })); sp.scale.set(hh * 1.25, hh * 1.25, 1); sp.position.set(cx, hh * .62, .3); scene.add(sp); }
    else if (o.k === 'box') { const fm = new T.MeshStandardMaterial({ map: boxFT, roughness: .85 }); const me = new T.Mesh(new T.BoxGeometry(ww, hh, .7), [boxM, boxM, boxTop, boxM, fm, fm]); me.position.set(cx, hh / 2, .3); scene.add(me); box(ww * .2, .02, .72, M(0xe9dcc3), cx, hh + .005, .3); }
    else if (o.k === 'sign') { const a = box(ww, hh, .08, signM, cx, hh / 2, .1); a.rotation.x = -.3; const b = box(ww, hh, .08, signM, cx, hh / 2, .5); b.rotation.x = .3; }
    else { box(ww, hh * .5, .7, M(0x8a8378, { roughness: .4, metalness: .45 }), cx, hh * .5, .3); box(ww, .05, .72, M(0x5c6679), cx, hh * .75, .3); box(ww * .7, .12, .6, M(0xfffdf8), cx, hh * .82, .3); box(ww * .62, .06, .56, M(0xddd0b8), cx, hh * .9, .3); box(.05, hh * .7, .05, ink, cx + ww * .5, hh * .8, .05); box(.05, hh * .7, .05, ink, cx + ww * .5, hh * .8, .55); box(.05, .05, .55, ink, cx + ww * .5, hh * 1.14, .3); box(.14, .14, .14, ink, cx - ww * .35, .07, .3); box(.14, .14, .14, ink, cx + ww * .35, .07, .3); }
  }
  const ex = (endX + 13) * S; box(1.7, 2.6, .12, ink, ex, 1.3, -1.8); box(1.46, 2.4, .12, M(0x3D755D), ex, 1.22, -1.76); box(.9, .26, .05, new T.MeshBasicMaterial({ color: 0xeafff3 }), ex, 2.1, -1.68); box(.02, 2.4, .13, ink, ex, 1.22, -1.75); box(.3, .4, .02, glassM, ex - .36, 1.7, -1.69); box(.3, .4, .02, glassM, ex + .36, 1.7, -1.69); box(1.0, .28, .04, new T.MeshBasicMaterial({ map: k.ctex(26, 7, g => { g.fillStyle = '#3D755D'; g.fillRect(0, 0, 26, 7); g.fillStyle = '#eafff3'; g.fillRect(3, 2, 3, 3); g.fillRect(8, 2, 1, 3); g.fillRect(10, 2, 3, 3); g.fillRect(16, 3, 5, 1); g.fillRect(21, 2, 1, 3); }), toneMapped: false }), ex, 2.9, -1.74);
  const tA = new T.CanvasTexture(SPR.runA), tB = new T.CanvasTexture(SPR.runB); for (const tx of [tA, tB]) { tx.magFilter = tx.minFilter = T.NearestFilter; tx.generateMipmaps = false; tx.encoding = T.sRGBEncoding; }
  const pm = new T.SpriteMaterial({ map: tA, toneMapped: false }), pl = new T.Sprite(pm); pl.scale.set(SPR.runA.width * S, SPR.runA.height * S, 1); scene.add(pl);
  const sh = new T.Mesh(new T.CircleGeometry(.34, 12), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .3 })); sh.rotation.x = -Math.PI / 2; scene.add(sh);
  let y = GY, vy = 0, t = 0, dist = 0;
  const jump = e => { if (e && e.preventDefault) e.preventDefault(); if (c.over) return; if (y >= GY - 0.5) { vy = -285; tone(660, .06, 'square', .04); } };
  c.on(root, 'pointerdown', jump);
  c.on(window, 'keydown', e => { if ((e.code === 'Space' || e.code === 'ArrowUp') && !e.repeat) jump(e); });
  c.frame(dt => {
    t += dt; dist += speed * dt; vy += 900 * dt; y = Math.min(GY, y + vy * dt); if (y >= GY) vy = 0;
    for (const o of obs) { const sx = o.x - dist; if (sx < -20 || sx > 220) continue; if (PX + 10 > sx + 1 && PX + 2 < sx + o.w - 1 && y > GY - o.h + 2) { c.fail(`${label[o.k]}에 부딪혔습니다.`); return; } }
    const px = (dist + PX + 6) * S; pm.map = y < GY ? tA : (Math.floor(t * 10) % 2 ? tA : tB);
    pl.position.set(px, (GY - y) * S + SPR.runA.height * S / 2, .3); sh.position.set(px, .02, .3); sh.scale.setScalar(1 - (GY - y) / 90);
    const cx = (dist + 106.5) * S; cam.position.set(cx, 3.5, 15.2); cam.lookAt(cx, 2.4, 0); k.render();
    if (dist + PX >= endX) c.win();
  });
};
