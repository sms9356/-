G.stack = { id: 'stack', name: '결재서류 쌓기', cmd: '결재 서류 20장을 반듯하게 쌓아라', hint: '클릭 또는 스페이스로 내려놓기 · 5장마다 빨라짐 · 딱 맞추면 폭이 조금 회복 · 완전히 빗나가면 실패', boss: '결재 서류는 각 맞춰서 쌓아두게. 스무 건이야.', time: 48,
  setup(root, c) {
    const W = root.clientWidth, H = root.clientHeight, need = c.relax ? 14 : 20, baseY = H - 70, ph = Math.min(32, Math.floor((baseY - 70) / (need + 1)));
    const hud = h('p', { class: 'dot-hud' }); root.insertAdjacentHTML('afterbegin', SNEAK_BG); root.append(h('div', { class: 'st-desk' }), hud);
    let w = 220, left = W / 2 - 110, n = 0, x = 0, dir = 1, cur = null;
    const tierOf5 = () => Math.min(3, Math.floor(n / 5));
    const show = () => hud.textContent = `쌓은 서류 ${n} / ${need} · 속도 ${tierOf5() + 1}단계`;
    const spawn = () => { cur = h('div', { class: 'st-paper mv' }, `결재 서류 ${n + 1}`); cur.style.width = w + 'px'; cur.style.height = (ph - 2) + 'px'; root.append(cur); dir = Math.random() < .5 ? 1 : -1; x = dir > 0 ? 0 : W - w; };
    const drop = e => {
      if (e && e.preventDefault) e.preventDefault(); if (c.over || !cur) return;
      const off = x - left, overlap = w - Math.abs(off);
      if (overlap <= 8) { c.fail(`서류가 더미를 벗어나 바닥에 흩어졌습니다.\n쌓은 서류 ${n} / ${need} · 속도 ${tierOf5() + 1}단계에서 손이 미끄러졌습니다.`); return; }
      if (Math.abs(off) <= 8) { cur.classList.add('good'); sfx.ok(); const g = Math.min(8, 220 - w); w += g; left = clamp(left - g / 2, 0, W - w); } else { left = Math.max(x, left); w = overlap; sfx.tap(); }
      cur.classList.remove('mv'); cur.style.width = w + 'px'; cur.style.transform = `translate(${left}px,${baseY - (n + 1) * ph}px)`;
      n++; show(); cur = null;
      if (n >= need) c.win(); else spawn();
    };
    c.on(root, 'pointerdown', drop);
    c.on(window, 'keydown', e => { if (e.code === 'Space' && !e.repeat) drop(e); });
    show(); spawn();
    c.frame(dt => {
      if (!cur) return;
      x += dir * (c.relax ? 210 : 280) * [1, 1.2, 1.4, 1.62][tierOf5()] * dt;
      if (x < 0) { x = 0; dir = 1; } if (x > W - w) { x = W - w; dir = -1; }
      cur.style.transform = `translate(${x}px,${baseY - (n + 1) * ph - 14}px)`;
    });
  } };

G.stack.setup2D = G.stack.setup;
/* v3.4: the pile is built from real desk things - paper stacks, binders, folders, kraft and airmail envelopes, twine bundles, clipboards -
   with binder clips, sticky tabs and a wax seal on every perfect drop. Speed steps up every 5 sheets. */
G.stack.setup = function (root, c) {
  const k = g3(root, c); if (!k) return this.setup2D(root, c);
  const { T, scene, cam, M, box, rb, cyl, put } = k, W = 852, need = c.relax ? 14 : 20, S = 100, D = 1.7, SP = [1, 1.2, 1.4, 1.62];
  const woodT = K3.tex(512, 512, g => { const cols = ['#b98a5e', '#b3855a', '#c09163', '#ad7f55']; for (let r = 0; r < 4; r++) { g.fillStyle = cols[r]; g.fillRect(0, r * 128, 512, 128); g.fillStyle = 'rgba(70,45,28,.45)'; g.fillRect(0, r * 128 + 126, 512, 2); } for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(90,60,35,.13)' : 'rgba(255,225,180,.1)'; g.fillRect((i * 149) % 512 - 60, (i * 37) % 512, 80 + (i * 31) % 240, 1 + (i % 3 === 0)); } }, 3, 2);
  const desk = box(22, .4, 12, new T.MeshStandardMaterial({ map: woodT, roughness: .45 }), 0, -.2, 0); desk.castShadow = false;
  box(30, 14, .2, M(0xe9dcc3), 0, 6, -2.7); box(30, .9, .1, M(0x8a6243), 0, .45, -2.58);
  const ink = M(0x2a211e, { roughness: .5 }), white = M(0xfffdf8), go = M(0x3D755D, { roughness: .6 }), clay = M(0xBD7A5F), leaf = M(0x4a8a6e, { flatShading: true });
  [-4.2, 4.2].forEach(x => { rb(2.7, 3.1, .12, .05, ink, x, 3.4, -2.58); const p = new T.Mesh(new T.PlaneGeometry(2.3, 2.7), k.sky); p.position.set(x, 3.4, -2.5); scene.add(p); rb(.08, 2.7, .05, .02, white, x, 3.4, -2.47); rb(2.3, .08, .05, .02, white, x, 3.4, -2.47); k.glow(0xffc890, 5, .16, x, 3.3, -2.2); });
  k.ao(0, .012, 0, 4.2, 3.2, .45);
  cyl(.22, .18, .42, clay, -3.6, .21, -1.2, null, 18); put(new T.TorusGeometry(.13, .04, 6, 12, Math.PI), clay, -3.4, .21, -1.2).rotation.z = -Math.PI / 2; cyl(.19, .19, .02, M(0x3a2c28), -3.6, .41, -1.2, null, 18); k.ao(-3.6, .012, -1.2, 1.1, 1.1, .5);
  cyl(.3, .32, .06, go, 3.9, .03, -1.4, null, 20); rb(.07, 1.5, .07, .03, go, 3.8, .8, -1.4).rotation.z = .2; put(new T.CylinderGeometry(.14, .36, .4, 20, 1, true), M(0x3D755D, { roughness: .45, side: T.DoubleSide }), 3.4, 1.62, -1.4).rotation.z = .9; put(new T.SphereGeometry(.13, 12, 8), new T.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false }), 3.3, 1.52, -1.4); k.glow(0xffd9a0, 2.2, .5, 3.25, 1.45, -1.2); k.ao(3.9, .012, -1.4, 1.2, 1.2, .5);
  cyl(.3, .22, .46, M(0x2B3A55), 5.2, .23, -.4, null, 14); [[-.08, 0xB8402F], [.06, 0xF2BB66], [0, 0x3D755D]].forEach(([o, col], i) => cyl(.03, .03, .7, M(col), 5.2 + o, .6, -.4 + (i - 1) * .08, null, 6).rotation.z = o * 3); k.ao(5.2, .012, -.4, 1.1, 1.1, .5);
  cyl(.34, .26, .5, clay, -5.4, .25, -1.5, null, 16); [[0, 1.0, 0, .46], [-.34, .72, .1, .32], [.32, .78, -.1, .34]].forEach(([a, b, c2, r]) => put(new T.IcosahedronGeometry(r, 0), leaf, -5.4 + a, b, -1.5 + c2)); k.ao(-5.4, .012, -1.5, 1.4, 1.4, .5);
  rb(1.3, .08, .44, .03, M(0x3a3f4d), 2.6, .04, 1.7).rotation.y = -.2;
  /* ---- textures: page edges, printed tops, kraft flap, airmail border, binder labels ---- */
  const sm = (map, o) => new T.MeshStandardMaterial(Object.assign({ map, roughness: .78 }, o));
  const edgeT = k.ctex(32, 64, g => { for (let y = 0; y < 64; y += 4) { g.fillStyle = '#fbf8f1'; g.fillRect(0, y, 32, 3); g.fillStyle = y % 12 ? '#cfc6b6' : '#b8ad99'; g.fillRect(0, y + 3, 32, 1); } });
  const topT = k.ctex(256, 176, g => {
    g.fillStyle = '#fffdf8'; g.fillRect(0, 0, 256, 176); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,100,80,${(Math.random() * .05).toFixed(3)})`; g.fillRect(Math.random() * 256, Math.random() * 176, 2, 1); }
    g.fillStyle = '#b9b2a6'; g.fillRect(22, 18, 92, 9); g.fillStyle = '#d6d0c4'; for (let y = 40; y < 160; y += 13) g.fillRect(22, y, 150 + ((y * 37) % 60), 5);
    g.strokeStyle = '#c9c2b4'; g.lineWidth = 2; g.strokeRect(186, 16, 52, 30); g.beginPath(); g.moveTo(212, 16); g.lineTo(212, 46); g.stroke();
  });
  const kraftT = k.ctex(256, 176, g => {
    g.fillStyle = '#d9a35a'; g.fillRect(0, 0, 256, 176); for (let i = 0; i < 1400; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(120,70,20,.08)' : 'rgba(255,230,180,.08)'; g.fillRect(Math.random() * 256, Math.random() * 176, 3, 1); }
    g.fillStyle = '#e2b06a'; g.beginPath(); g.moveTo(0, 176); g.lineTo(128, 96); g.lineTo(256, 176); g.fill();
    g.strokeStyle = 'rgba(110,64,22,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 176); g.lineTo(128, 96); g.lineTo(256, 176); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(128, 70); g.lineTo(256, 0); g.stroke();
  });
  const airT = k.ctex(256, 176, g => {
    g.fillStyle = '#fbf6ec'; g.fillRect(0, 0, 256, 176);
    for (let i = 0; i < 40; i++) { const col = i % 2 ? '#2f62c4' : '#d2483f', s = i * 26; g.fillStyle = col; g.save(); g.translate(0, 0);
      [[s, 0, 14, 8], [s, 168, 14, 8]].forEach(([x, y, w2, h2]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w2, y); g.lineTo(x + w2 - 6, y + h2); g.lineTo(x - 6, y + h2); g.fill(); });
      if (s < 176) [[0, s, 8, 14], [248, s, 8, 14]].forEach(([x, y, w2, h2]) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w2, y + 6); g.lineTo(x + w2, y + h2 + 6); g.lineTo(x, y + h2); g.fill(); }); g.restore(); }
    g.strokeStyle = 'rgba(150,140,125,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 10); g.lineTo(128, 96); g.lineTo(248, 10); g.stroke();
    g.fillStyle = '#e9e1d2'; g.fillRect(198, 22, 34, 40); g.strokeStyle = '#d2483f'; g.setLineDash([3, 2]); g.strokeRect(198, 22, 34, 40); g.setLineDash([]);
  });
  const labT = ['결재', '보고서', '2026'].map(s => k.ctex(256, 40, g => { g.fillStyle = '#f6f1e6'; g.fillRect(0, 0, 256, 40); g.strokeStyle = '#bdb29c'; g.lineWidth = 3; g.strokeRect(2, 2, 252, 36); g.fillStyle = '#2a211e'; g.font = '700 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 22); }));
  const edgeM = sm(edgeT, { roughness: .9 }), topM = sm(topT, { roughness: .9 }), kraftM = sm(kraftT), airM = sm(airT, { roughness: .85 }), labM = labT.map(t => sm(t, { roughness: .6 }));
  const C = { blue: M(0x2f62c4, { roughness: .42 }), red: M(0xd2483f, { roughness: .42 }), yellow: M(0xf4b52e, { roughness: .5 }), sky: M(0x4a9ae0, { roughness: .45 }), kraft: M(0xd9a35a, { roughness: .7 }), pink: M(0xf27cae, { roughness: .7 }), note: M(0xf8d84a, { roughness: .7 }), mint: M(0x9fd6b8, { roughness: .8 }), twine: M(0xc8964e, { roughness: .9 }), black: M(0x202224, { roughness: .35, metalness: .2 }), silver: new T.MeshStandardMaterial({ color: 0xd4d9df, roughness: .25, metalness: .95 }), wax: M(0xb8222a, { roughness: .35 }), waxD: M(0x8e1a20, { roughness: .4 }), brown: M(0x8a5a33, { roughness: .55 }), paper: M(0xf6f2ea), hole: M(0x1a1716, { roughness: .9 }), gold: new T.MeshStandardMaterial({ color: 0xF2BB66, emissive: 0x6a4410, roughness: .3, metalness: .6 }) };
  const torus = (r, t, mat, x, y, z, parent, arc) => put(new T.TorusGeometry(r, t, 6, 18, arc || Math.PI * 2), mat, x, y, z, parent);
  const plane = (w, d, mat, y, parent, z) => { const g = new T.PlaneGeometry(w, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * Math.min(1, w / 2.2)); const m = new T.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z || 0); m.receiveShadow = true; parent.add(m); return m; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const tab = (g, w, y, col) => box(.2, .012, .22, col, rnd(-w / 2 + .2, w / 2 - .2), y, D / 2 + .05, g);
  /* paper sheets: a few slightly skewed sheets inside the footprint, printed top */
  const sheets = (g, w, y0, hh, n) => { for (let i = 0; i < n; i++) { const m = box(w - rnd(.02, .06), hh / n - .002, D - rnd(.02, .06), edgeM, rnd(-.012, .012), y0 + hh / n * (i + .5), rnd(-.012, .012), g); m.rotation.y = rnd(-.008, .008); } };
  const HT = { paper: .12, binder: .22, folder: .14, kraft: .09, air: .07, bundle: .16, clip: .12, board: .07 };
  const BUILD = {
    paper(g, w, hh) { sheets(g, w, 0, hh, 3); plane(w - .1, D - .12, topM, hh + .002, g); if (Math.random() < .55) tab(g, w, hh * .55, Math.random() < .5 ? C.pink : C.note); },
    binder(g, w, hh, v) {
      const col = [C.blue, C.red, C.yellow, C.sky][v % 4]; rb(w, hh, D, .035, col, 0, hh / 2, 0, g, 2);
      box(Math.max(.05, w - .1), hh - .08, .04, edgeM, 0, hh / 2, -D / 2 - .005, g);
      const lw = Math.min(.95, w * .42); if (w > .45) box(lw, hh * .52, .012, labM[v % 3], -w / 2 + .12 + lw / 2, hh / 2, D / 2 + .004, g);
      if (w > .75) { torus(.055, .017, C.silver, w / 2 - .2, hh / 2, D / 2 + .01, g); cyl(.045, .045, .01, C.hole, w / 2 - .2, hh / 2, D / 2 + .008, g, 14).rotation.x = Math.PI / 2; }
    },
    folder(g, w, hh, v) {
      const col = v % 2 ? C.yellow : C.sky; box(w, .02, D, col, 0, .01, 0, g); box(w, hh, .025, col, 0, hh / 2, -D / 2 + .012, g);
      sheets(g, w - .08, .02, hh - .045, 2); box(w - .1, .014, D - .1, C.mint, 0, hh * .42, .02, g);
      box(w, .02, D - .05, col, 0, hh - .01, -.025, g); tab(g, w, hh * .5, Math.random() < .5 ? C.note : C.pink);
    },
    kraft(g, w, hh) { rb(w, hh, D, .02, C.kraft, 0, hh / 2, 0, g); plane(w - .02, D - .02, kraftM, hh + .002, g);
      [[.3, 1], [-.1, .8]].forEach(([z, s]) => { cyl(.075 * s, .075 * s, .02, C.red, 0, hh + .012, z, g, 16); cyl(.022, .022, .026, C.silver, 0, hh + .014, z, g, 8); }); box(.012, .006, .42, C.twine, .02, hh + .024, .1, g); },
    air(g, w, hh) { rb(w, hh, D, .015, C.paper, 0, hh / 2, 0, g); plane(w - .02, D - .02, airM, hh + .002, g); },
    bundle(g, w, hh) {
      sheets(g, w, 0, hh, 4); plane(w - .1, D - .12, topM, hh + .002, g);
      box(w + .01, .01, .03, C.twine, 0, hh + .006, 0, g); box(.03, .01, D + .01, C.twine, 0, hh + .006, 0, g);
      box(.03, hh, .012, C.twine, 0, hh / 2, D / 2 + .004, g); box(.03, hh, .012, C.twine, 0, hh / 2, -D / 2 - .004, g);
      if (w > .5) [-1, 1].forEach(s => { const t = torus(.07, .012, C.twine, s * .07, hh + .03, 0, g); t.rotation.x = -Math.PI / 2; t.rotation.y = s * .4; t.scale.set(1, .6, 1); }); cyl(.025, .025, .03, C.twine, 0, hh + .02, 0, g, 8);
    },
    clip(g, w, hh) {
      sheets(g, w, 0, hh, 3); plane(w - .1, D - .12, topM, hh + .002, g);
      const x = rnd(-w / 2 + .25, w / 2 - .25) * (w > .7 ? 1 : 0); box(.28, .03, .16, C.black, x, hh + .016, D / 2 - .06, g); box(.28, .03, .16, C.black, x, -.012, D / 2 - .06, g); box(.28, hh + .05, .03, C.black, x, hh / 2, D / 2 + .005, g);
      [-1, 1].forEach(s => { const t = torus(.1, .016, C.silver, x + s * .1, hh + .03, D / 2 - .16, g, Math.PI); t.rotation.y = Math.PI / 2; t.rotation.z = -.35; });
    },
    board(g, w, hh) { rb(w, .045, D, .015, C.brown, 0, .022, 0, g); box(w - .14, .015, D - .2, C.paper, 0, .052, .03, g); plane(w - .2, D - .3, topM, .061, g, .03);
      if (w > .5) { box(.4, .05, .14, C.black, 0, .075, -D / 2 + .14, g); torus(.09, .014, C.silver, 0, .1, -D / 2 + .14, g, Math.PI).rotation.y = 0; } }
  };
  const KINDS = ['paper', 'binder', 'folder', 'kraft', 'bundle', 'clip', 'air', 'board', 'binder', 'paper'];
  const make = (kind, lpx, wpx, y0, v) => { const g = new T.Group(), hh = HT[kind]; g.position.set((lpx + wpx / 2 - W / 2) / S, y0, 0); BUILD[kind](g, wpx / S, hh, v); scene.add(g); return g; };
  const seal = (g, w, y) => { const x = rnd(-w / 2 + .3, w / 2 - .3) * (w > .8 ? 1 : 0), z = rnd(-.3, .3); cyl(.13, .14, .035, C.wax, x, y + .018, z, g, 18); cyl(.085, .085, .012, C.waxD, x, y + .04, z, g, 14); torus(.06, .008, C.wax, x, y + .047, z, g).rotation.x = -Math.PI / 2; };
  /* ---- play ---- */
  const hud = h('p', { class: 'dot-hud' }); root.append(hud);
  const pop = (txt, col) => { const el = h('b', { class: 'st-pop' }, txt); el.style.cssText = `position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);font:700 30px var(--body);color:${col};text-shadow:0 3px 0 #241C1A,0 0 10px rgba(0,0,0,.45);pointer-events:none;z-index:6;white-space:nowrap;transition:opacity .5s,transform .5s`; root.append(el); setTimeout(() => { el.style.opacity = 0; el.style.transform = 'translate(-50%,-90%)'; }, 650); setTimeout(() => el.remove(), 1250); };
  c.cleanup(() => root.querySelectorAll('.st-pop').forEach(e => e.remove()));
  const falls = []; let w = 220, left = W / 2 - 110, n = 0, x = 0, dir = 1, cur = null, kind = 'paper', vr = 0, camY = 0, topY = 0, last = '', streak = 0, flash = 0;
  const tier = () => Math.min(3, Math.floor(n / 5));
  const show = () => hud.textContent = `쌓은 서류 ${n} / ${need} · 속도 ${tier() + 1}단계`;
  make('binder', left, w, 0, 0); topY = HT.binder; k.ao(0, .013, 0, 3.2, 2.4, .5);
  const pick = () => { let kk; do kk = KINDS[Math.floor(Math.random() * KINDS.length)]; while (kk === last); return last = kk; };
  const spawn = () => { dir = Math.random() < .5 ? 1 : -1; x = dir > 0 ? 0 : W - w; kind = pick(); vr = Math.floor(Math.random() * 4); cur = make(kind, x, w, topY + .45, vr); };
  const drop = e => {
    if (e && e.preventDefault) e.preventDefault(); if (c.over || !cur) return;
    const off = x - left, overlap = w - Math.abs(off);
    if (overlap <= 8) { falls.push({ m: cur, vy: 0, vx: off > 0 ? 1.4 : -1.4 }); cur = null; c.fail(`서류가 더미를 벗어나 바닥에 흩어졌습니다.\n쌓은 서류 ${n} / ${need} · 속도 ${tier() + 1}단계에서 손이 미끄러졌습니다.`); return; }
    scene.remove(cur); const good = Math.abs(off) <= 8, hh = HT[kind];
    if (good) { streak++; const gw = Math.min(8, 220 - w); w += gw; left = clamp(left - gw / 2, 0, W - w); sfx.ok(); flash = 1; }
    else { streak = 0; const cl = off > 0 ? left + w : x, cw = Math.abs(off); falls.push({ m: make(kind, cl, cw, topY + .05, vr), vy: 0, vx: off > 0 ? 1.2 : -1.2 }); left = Math.max(x, left); w = overlap; sfx.tap(); }
    const pl = make(kind, left, w, topY, vr); if (good) seal(pl, w / S, hh + .004);
    topY += hh; const t0 = tier(); n++; show(); cur = null;
    if (good && streak >= 2) pop(`딱 맞음 ×${streak}`, '#9fe0b8');
    if (n >= need) { c.win(); return; }
    if (tier() > t0) { pop(`속도 UP · ${tier() + 1}단계`, '#F2BB66'); tone(660, .12, 'square', .05); setTimeout(() => tone(880, .14, 'square', .05), 110); }
    spawn();
  };
  c.on(root, 'pointerdown', drop);
  c.on(window, 'keydown', e => { if (e.code === 'Space' && !e.repeat) drop(e); });
  if (window.__toegun) window.__toegun.stk = () => ({ x, left, w, n, cur: !!cur, over: c.over });
  show(); spawn();
  c.frame(dt => {
    if (cur) { x += dir * (c.relax ? 210 : 280) * SP[tier()] * dt; if (x < 0) { x = 0; dir = 1; } if (x > W - w) { x = W - w; dir = -1; } cur.position.x = (x + w / 2 - W / 2) / S; cur.position.y = topY + .45 + Math.sin(performance.now() / 160) * .02; }
    for (const f of falls) if (!f.dead) { f.vy -= 9 * dt; f.m.position.y += f.vy * dt; f.m.position.x += f.vx * dt; f.m.rotation.z -= f.vx * dt * 1.5; if (f.m.position.y < -6) { scene.remove(f.m); f.dead = true; } }
    flash = Math.max(0, flash - dt * 2.5); C.gold.emissiveIntensity = 1 + flash;
    camY += (topY - camY) * Math.min(1, dt * 4);
    cam.position.set(1.3, 2.5 + camY, 7.8 + Math.min(1.4, camY * .3)); cam.lookAt(0, .75 + camY * .9, 0); k.render();
  });
};
