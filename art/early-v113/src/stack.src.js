/* ==== 결재서류 쌓기(stack) v11.3 2차 리마스터 — 3D 책상과 서류는 그대로 · 책상 5곳(조명 · 창밖 날씨) · 거드는 직원(사용자 전신 그림) · 칸막이 너머 지부장(BOSS_FACE 상반신) ==== */
/* 규칙은 그대로: 좌우로 움직이는 서류를 내려놓아 20장(완화 14장) 쌓기 · 삐져나온 만큼 잘림 · 8px 안이면 딱 맞음(폭 조금 회복) · 완전히 빗나가면 실패 · 48초
   바뀐 것(조금 어렵게): 보통은 5장마다 빨라지는 폭이 1.2 · 1.4 · 1.62배 → 1.22 · 1.46 · 1.7배(완화 그대로). 서류는 직원과 지부장에게 가리지 않게 가운데 구간만 오감
   효과: 서류가 떨어지는 움직임과 먼지 · 딱 맞으면 금빛 고리와 빛기둥 · 연속이면 불티 · 잘린 조각과 종이 흩날림 · 속도가 오르면 집중선 · 성공: 카메라가 물러나며 후광 · 실패: 더미가 와르르 무너짐 */
G.stack = { id: 'stack', name: '결재서류 쌓기', cmd: '결재 서류 20장을 반듯하게 쌓아라', hint: '클릭 또는 스페이스로 내려놓기 · 5장마다 빨라짐 · 딱 맞추면 폭이 조금 회복 · 완전히 빗나가면 실패', boss: '결재 서류는 각 맞춰서 쌓아두게. 스무 건이야.', time: 48,
  setup2D(root, c) {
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
  },
  setup(root, c) {
    const k3 = g3(root, c); if (!k3) return this.setup2D(root, c);
    const MAPS = [{ id: 'day', name: '아침 결재 책상' }, { id: 'night', name: '야근 결재 책상' }, { id: 'rain', name: '비 오는 날 책상' }, { id: 'snow', name: '연말 결산 책상' }, { id: 'dusk', name: '노을 진 책상' }], TAG = '반듯하게 쌓기', BUSTD = 108, BUSTH = 70;
/*@KIT*/
    /* ---- 3D 장면 위에 효과를 얹는 공통 부품(art/early-v113/src/three.part.js) : 곳마다 다른 조명 · 창밖 날씨 · 후광 · 연기 · 빛기둥 · 칸막이 ---- */
    const T3 = k3.T, scene = k3.scene, cam = k3.cam, LT = { day: { key: 0xfff0d8, ki: 1.05, he: 0xf4f8ff, hi: .72, ex: 1.12, sky: 'day', wall: 0xe6e2d4 }, night: { key: 0xa8b8ff, ki: .62, he: 0x7a88c8, hi: .5, ex: 1.05, sky: 'night', wall: 0x6a7498 }, rain: { key: 0xd0dcea, ki: .8, he: 0xb0c0d0, hi: .66, ex: 1.08, sky: 'rain', wall: 0xb0bcc0 }, snow: { key: 0xffe8d0, ki: .95, he: 0xe8f0ff, hi: .7, ex: 1.12, sky: 'snow', wall: 0xe0cdb4 }, dusk: { key: 0xffa878, ki: 1.1, he: 0xffd0b0, hi: .6, ex: 1.12, sky: 'sunset', wall: 0xeab896 } }[M.id];
    k3.key.color.copy(k3.lin(LT.key)); k3.key.intensity = LT.ki; k3.R.toneMappingExposure = LT.ex; scene.children.forEach(o => { if (o.isHemisphereLight) { o.color.copy(k3.lin(LT.he)); o.intensity = LT.hi; } });
    /* 창밖: 작은 그림 한 장을 1초에 12번만 새로 그림 */
    const skyK = document.createElement('canvas'), skyB = document.createElement('canvas'); skyK.width = skyB.width = 180; skyK.height = skyB.height = 150;
    { const q = skyB.getContext('2d'); q.fillStyle = G2(q, 0, 150, SKYS[LT.sky]); q.fillRect(0, 0, 180, 150); if (LT.sky === 'night' || LT.sky === 'sunset') { q.fillStyle = LT.sky === 'night' ? '#f4f0d8' : '#fff0c4'; q.beginPath(); q.arc(132, LT.sky === 'night' ? 34 : 84, LT.sky === 'night' ? 12 : 17, 0, 7); q.fill(); } for (const [n, b0, al] of [[9, 46, .4], [7, 22, .85]]) for (let i = 0; i < n; i++) { const w = 180 / n, b = b0 + rr() * 34, lit = LT.sky === 'day' || LT.sky === 'snow'; q.fillStyle = lit ? `rgba(90,120,155,${al * .8})` : `rgba(26,30,60,${al})`; q.fillRect(i * w, 150 - b, w - 1.5, b); q.fillStyle = lit ? 'rgba(255,255,255,.4)' : 'rgba(255,226,150,.9)'; for (let y = 154 - b; y < 146; y += 8) for (let x = 3; x < w - 4; x += 6) if (rr() < .45) q.fillRect(i * w + x, y, 3, 4); } }
    const skyTx = new T3.CanvasTexture(skyK); skyTx.encoding = T3.sRGBEncoding; k3.sky.map = skyTx; k3.sky.needsUpdate = true; let skyN = -1;
    const skyStep = () => { const f = Math.floor(t * 12); if (f === skyN) return; skyN = f; const q = skyK.getContext('2d'); q.drawImage(skyB, 0, 0); if (LT.sky === 'rain') { q.strokeStyle = 'rgba(205,225,255,.6)'; q.lineWidth = 1.2; q.beginPath(); for (let i = 0; i < 40; i++) { const p = amb[i % 26], x = (p.x * 180 + i * 37) % 180, y = (p.y * 150 + i * 23 + t * 230) % 160 - 8; q.moveTo(x, y); q.lineTo(x - 2, y + 10); } q.stroke(); } else if (LT.sky === 'snow') { q.fillStyle = '#fff'; for (let i = 0; i < 44; i++) { const p = amb[i % 26]; q.fillRect((p.x * 180 + i * 41 + Math.sin(t + i) * 5) % 180, (p.y * 150 + i * 19 + t * 22) % 150, 2.6, 2.6); } } else if (LT.sky === 'night') { q.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { const p = amb[i]; q.globalAlpha = Math.max(0, .45 + .55 * Math.sin(t * 2 + p.ph)); q.fillRect(p.x * 178, p.y * 70, 1.8, 1.8); } q.globalAlpha = 1; } else { q.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 3; i++) { const x = (t * 5 + i * 74) % 230 - 25, y = 26 + i * 17; q.beginPath(); q.ellipse(x, y, 19, 6, 0, 0, 7); q.ellipse(x - 5, y - 5, 9, 7, 0, 0, 7); q.fill(); } } skyTx.needsUpdate = true; };
    /* 뒤에서 도는 후광(3D 판) */
    const ray3 = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: k3.ctex(512, 512, q => { q.translate(256, 256); for (let i = 0; i < 12; i++) { q.rotate(Math.PI / 6); const gr = q.createLinearGradient(0, 0, 250, 0); gr.addColorStop(0, 'rgba(255,224,130,.95)'); gr.addColorStop(1, 'rgba(255,214,90,0)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 0); q.lineTo(250, -34); q.lineTo(250, 34); q.fill(); } }), transparent: true, depthWrite: false, toneMapped: false, opacity: 0, blending: T3.AdditiveBlending })); ray3.visible = false; scene.add(ray3);
    const rayOn = (x, y, z, s) => { ray3.position.set(x, y, z); ray3.scale.setScalar(s); ray3.visible = true; };
    const V3 = new T3.Vector3(), pj = (x, y, z) => { V3.set(x, y, z).project(cam); return [(V3.x + 1) * W / 2, (1 - V3.y) * H / 2]; };
    /* 오른쪽 칸막이(바닥까지) */
    const partC = (() => { const [k, q] = mk(142, 300); q.translate(-710, -248); q.fillStyle = '#2c3546'; q.fillRect(724, 262, 140, 300); q.fillStyle = G2(q, 262, 548, ['#7e8ca4', '#465166']); q.fillRect(728, 268, 140, 290); q.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 346; y < 548; y += 9) q.fillRect(728, y, 130, 2); partition(q, 721, 258); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(724, 326, 130, 4); RR(q, 752, 352, 74, 50, 3, '#fffdf6', '#1d1b22', 2.4); TX(q, '정시 퇴근', 789, 370, 12, '#c8302a'); TX(q, '(희망사항)', 789, 388, 10, '#5a5248'); return k; })();
    const puffs = [], halos = [], beams = [];
    const smoke = (x, y, n, col, sp) => { for (let i = 0; i < n && puffs.length < 70; i++) { const a = Math.random() * 6.283; puffs.push({ x: x + Math.cos(a) * 14, y: y + Math.sin(a) * 5, vx: Math.cos(a) * (sp || 60) * (.4 + Math.random()), vy: Math.sin(a) * (sp || 60) * .35 - 14, r: 6 + Math.random() * 9, t: 0, L: .5 + Math.random() * .4, c: col || '255,246,226' }); } };
    const ell = (x, y, rx, ry, col) => halos.push({ x, y, rx, ry, t: 0, col: col || '255,220,120' }), beam = (x, y, w, rgb, L) => beams.push({ x, y, w, rgb: rgb || '255,224,130', t: 0, L: L || .7 });
    const overFx = dt => {
      for (let i = beams.length - 1; i >= 0; i--) { const b = beams[i]; b.t += dt; if (b.t > b.L) { beams.splice(i, 1); continue; } const a = Math.sin(Math.min(1, b.t / b.L) * Math.PI) * .62, w = b.w * (.7 + .3 * Math.min(1, b.t / .15)), gr = g.createLinearGradient(b.x - w, 0, b.x + w, 0); gr.addColorStop(0, `rgba(${b.rgb},0)`); gr.addColorStop(.5, `rgba(${b.rgb},${a})`); gr.addColorStop(1, `rgba(${b.rgb},0)`); g.fillStyle = gr; g.fillRect(b.x - w, 0, w * 2, b.y); }
      for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; if (p.t > p.L) { puffs.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - 2.4 * dt; const k = p.t / p.L; g.fillStyle = `rgba(${p.c},${(.42 * (1 - k)).toFixed(3)})`; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + k * 1.3), 0, 7); g.fill(); }
      for (let i = halos.length - 1; i >= 0; i--) { const p = halos[i]; p.t += dt; if (p.t > .55) { halos.splice(i, 1); continue; } const k = p.t / .55, e = 1 - (1 - k) * (1 - k); g.strokeStyle = `rgba(${p.col},${1 - k})`; g.lineWidth = 7 * (1 - k) + 1; g.beginPath(); g.ellipse(p.x, p.y, p.rx * (.45 + e * .9), p.ry * (.45 + e * .9), 0, 0, 7); g.stroke(); } };
    let bSay = '', bSayT = 0; const bossSay = (s, d) => { bSay = s; bSayT = d || 1.5; };
    /* 3D를 그린 다음 위 캔버스를 비움 */
    k3.R.shadowMap.autoUpdate = false; let shN = 0; /* 그림자 지도는 움직일 때만(내장 그래픽 부담 줄이기) */
    const draw3 = (dt, mv) => { skyStep(); if (++shN < 5 || mv || shN % 10 === 0) k3.R.shadowMap.needsUpdate = true; if (ray3.visible) { ray3.rotation.z += dt * .5; ray3.material.opacity = Math.min(.8, ray3.material.opacity + dt * 2.4); } k3.R.domElement.style.transform = shk ? `translate(${OX.toFixed(1)}px,${OY.toFixed(1)}px)` : ''; k3.render(); bSayT = Math.max(0, bSayT - dt); g.clearRect(-20, -20, W + 40, H + 40); };
    const sideArt = (a, face, up) => { bossBehind(face, 721, 258, up); g.drawImage(partC, 710, 248, 142, 300); person(a.sid, a.x, a.foot, Math.round(a.j)); if (bSayT > 0) bubble(bSay, 780, 92, 12, '#fff4d8'); };
    /* 책상 · 소품 · 서류 열 종류(v3.4 그대로) */
    const { make, seal, HT, KINDS } = (() => { const { T, M, box, rb, cyl, put } = k3, k = k3, S = 100, D = 1.7;
  const woodT = K3.tex(512, 512, g => { const cols = ['#b98a5e', '#b3855a', '#c09163', '#ad7f55']; for (let r = 0; r < 4; r++) { g.fillStyle = cols[r]; g.fillRect(0, r * 128, 512, 128); g.fillStyle = 'rgba(70,45,28,.45)'; g.fillRect(0, r * 128 + 126, 512, 2); } for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? 'rgba(90,60,35,.13)' : 'rgba(255,225,180,.1)'; g.fillRect((i * 149) % 512 - 60, (i * 37) % 512, 80 + (i * 31) % 240, 1 + (i % 3 === 0)); } }, 3, 2);
  const desk = box(22, .4, 12, new T.MeshStandardMaterial({ map: woodT, roughness: .45 }), 0, -.2, 0); desk.castShadow = false;
  box(30, 14, .2, M(LT.wall), 0, 6, -2.7); box(30, .9, .1, M(0x8a6243), 0, .45, -2.58);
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
