add({ id: 'mailroom', name: '우편 분류', cmd: '우편물을 부서 함에 맞게 던져 넣어라', hint: '← 총무 · ↓ 영업 · → 개발 (함을 눌러도 됩니다) · 잘못 넣으면 실패', boss: '우편실이 비었네. 김사원이 좀 나누게.', time: 14, lv: 2, icon: '📮',
  setup(root, c) {
    const k = g3(root, c); if (!k) return mail2D(root, c);
    const { T, scene, cam, M, rb, cyl, put, lin } = k, need = c.relax ? 9 : 12, showDept = S.practice || c.relax, cv = k.R.domElement;
    const own = []; c.cleanup(() => { for (const o of own) try { o.dispose(); } catch (e) {} });
    /* ==== v12.5 분위기: 규칙과 무관(출제 · 판정 · 시간은 그대로). 함 · 봉투의 빛은 다섯 곳이 거의 같고, 벽 · 책상 · 창밖 · 복도 · 소품만 크게 바뀜 ==== */
    const TST = window.__mailroomTest || null, RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const MOODS = [
      { id: 'dusk', desk: 0xa8714a, deskD: 0x7a4e33, wall: 0xe8d9c0, key: 0xffc890, ki: 1.05, fill: 0xbcd0ff, fi: .32, hs: 0xffe7cf, hi: .62, shade: 0x3d755d, lampOp: .5, vig: 'rgba(70,24,16,.3)', mote: ['gold', 'orange'], month: '10', gl: 0 },
      { id: 'rain', desk: 0x74503c, deskD: 0x3f3440, wall: 0x5f7fb4, key: 0xe9edff, ki: 1.0, fill: 0x86a8ff, fi: .42, hs: 0xd2dcff, hi: .56, shade: 0xd08a2c, lampOp: .85, vig: 'rgba(6,14,40,.55)', mote: ['blue'], month: '7', gl: .12 },
      { id: 'snow', desk: 0xb99e84, deskD: 0x8295ab, wall: 0xdbe9f4, key: 0xfff8f0, ki: .96, fill: 0xbfe0ff, fi: .4, hs: 0xeaf3ff, hi: .6, shade: 0x4c7fae, lampOp: .3, vig: 'rgba(120,165,215,.26)', mote: ['white', 'ice'], month: '12', gl: 0 },
      { id: 'neon', desk: 0x57496f, deskD: 0x2c2444, wall: 0x46366c, key: 0xf4e8ff, ki: 1.0, fill: 0xff7ad0, fi: .36, hs: 0xd9c6ff, hi: .56, shade: 0x2ea7b8, lampOp: .7, vig: 'rgba(34,4,60,.55)', mote: ['violet', 'pink'], month: '11', gl: .12 },
      { id: 'spring', desk: 0xc08a58, deskD: 0x86a878, wall: 0xf7e2e4, key: 0xfff0cc, ki: 1.12, fill: 0xd6ecff, fi: .36, hs: 0xfff6ea, hi: .64, shade: 0xe88aa4, lampOp: .25, vig: 'rgba(255,190,205,.16)', mote: ['white', 'pink'], month: '4', gl: 0 }];
    const MDI = TST && typeof TST.map === 'number' ? TST.map % 5 : (() => { let i = Math.floor(Math.random() * 5); if (i === window.__mrPrev) i = (i + 1 + Math.floor(Math.random() * 4)) % 5; return i; })(), A = MOODS[MDI]; window.__mrPrev = MDI;
    /* 씨앗은 시험 때만: 우편 고르는 동안만 바꾸고 바로 되돌림 */
    let sdv = TST && TST.seed != null ? (Math.abs(+TST.seed) * 7919 + 13) % 2147483646 + 1 : 0; const seeded = f => { if (!sdv) return f(); const R0 = Math.random; Math.random = () => (sdv = sdv * 16807 % 2147483647) / 2147483647; try { return f(); } finally { Math.random = R0; } };
    const sr = s => () => (s = s * 16807 % 2147483647) / 2147483647, BXq = (q, x, y, w, hh, col) => { q.fillStyle = col; q.fillRect(x, y, w, hh); }, RRq = (q, x, y, w, hh, r) => { q.beginPath(); q.roundRect(x, y, w, hh, r); }, LGq = (q, y0, y1, ...cs) => { const gr = q.createLinearGradient(0, y0, 0, y1); cs.forEach((v, i) => gr.addColorStop(i / (cs.length - 1), v)); return gr; };
    const GLq = (q, x, y, r, rgb, a) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); };
    const ELq = (q, x, y, rx, ry, col) => { q.fillStyle = col; q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, 7); q.fill(); };
    const cityq = (q, x0, W, base, lo, hi, col, lit, p, seed, o) => { const r = sr(seed), u = hi / 90; o = o || {}; for (let x = x0 - 8 * u; x < x0 + W;) { const w = (26 + r() * 34) * u, hh = lo + r() * (hi - lo); BXq(q, x, base - hh, w, hh, col); if (o.cap) { q.fillStyle = o.cap; q.beginPath(); q.roundRect(x - 2 * u, base - hh - 5 * u, w + 4 * u, 9 * u, 5 * u); q.fill(); } if (o.edge) { BXq(q, x, base - hh, 2 * u, hh, o.edge[Math.floor(r() * o.edge.length)]); } if (r() < .3 && !o.cap) BXq(q, x + w * .45, base - hh - 12 * u, 2 * u, 12 * u, col); if (lit) for (let a = x + 5 * u; a < x + w - 6 * u; a += 9 * u) for (let b = base - hh + 9 * u; b < base - 6 * u; b += 11 * u) if (r() < p) BXq(q, a, b, 4.4 * u, 5.6 * u, Array.isArray(lit) ? lit[Math.floor(r() * lit.length)] : lit); x += w + 2 * u; } };
    const cloudq = (q, x, y, s, col) => { for (const [a, b, r] of [[-26, 4, 15], [-10, -6, 20], [12, -3, 18], [30, 5, 13], [0, 8, 20]]) ELq(q, x + a * s, y + b * s, r * s, r * s * .72, col); };
    const blossom = (q, x, y, r, col, core) => { q.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; q.beginPath(); q.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .52, r * .4, a, 0, 7); q.fill(); } ELq(q, x, y, r * .24, r * .24, core || '#ffe9a0'); };
    /* 창밖(가로 2 : 세로 1 안팎, 어느 크기로든) */
    const winArt = (q, W, H, m) => { const u = H / 460; q.save(); q.beginPath(); q.rect(0, 0, W, H); q.clip();
      if (m === 0) { BXq(q, 0, 0, W, H, LGq(q, 0, H, '#3b2b66', '#a24a72', '#f08350', '#ffd585')); GLq(q, W * .7, H * .55, H * .5, '255,236,170', .85); ELq(q, W * .7, H * .55, 46 * u, 46 * u, '#fff3c6'); for (const [x, y, w] of [[.06, .4, .3], [.3, .5, .24], [.62, .37, .34], [.5, .62, .4], [0, .66, .22]]) { q.globalAlpha = .55; RRq(q, x * W, y * H, w * W, 8 * u, 4 * u); q.fillStyle = '#ffc09a'; q.fill(); q.globalAlpha = 1; } cityq(q, 0, W, H, 60 * u, 150 * u, '#7a4068', '#ffcf86', .25, 71); cityq(q, 0, W, H, 34 * u, 110 * u, '#2d1f42', '#ffd98a', .42, 1207); q.strokeStyle = '#3a2446'; q.lineWidth = 3 * u; for (const [x, y] of [[.44, .5], [.49, .46], [.53, .52]]) { q.beginPath(); q.arc(x * W - 7 * u, y * H, 8 * u, 3.5, 6); q.arc(x * W + 7 * u, y * H, 8 * u, 3.4, 5.9); q.stroke(); } }
      if (m === 1) { BXq(q, 0, 0, W, H, LGq(q, 0, H, '#0a1024', '#16264e', '#35507e')); cityq(q, 0, W, H, 80 * u, 220 * u, '#152245', '#ffd488', .16, 91); cityq(q, 0, W, H, 40 * u, 130 * u, '#0c142c', ['#ffd98a', '#9fd0ff', '#ffb070'], .34, 477); const r = sr(33); for (let i = 0; i < 22; i++) GLq(q, r() * W, H * (.45 + r() * .5), (18 + r() * 34) * u, ['255,196,110', '120,190,255', '255,120,110', '180,255,220'][i % 4], .42); }
      if (m === 2) { BXq(q, 0, 0, W, H, LGq(q, 0, H, '#a9c8e6', '#d3e6f5', '#f4faff')); GLq(q, W * .22, H * .34, H * .5, '255,250,226', .95); cityq(q, 0, W, H, 90 * u, 190 * u, '#b4c8dd', '#e9f3fb', .35, 61, { cap: '#ffffff' }); cityq(q, 0, W, H, 36 * u, 116 * u, '#7f99b8', '#ffe9b0', .32, 733, { cap: '#ffffff' }); for (let i = 0; i < 7; i++) { const x = W * (.04 + i * .16), y = H - 6 * u; for (let k = 0; k < 3; k++) { q.fillStyle = k % 2 ? '#4f7d6c' : '#5b8c79'; q.beginPath(); q.moveTo(x - (34 - k * 8) * u, y - k * 22 * u); q.lineTo(x, y - (46 + k * 22) * u); q.lineTo(x + (34 - k * 8) * u, y - k * 22 * u); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x - 13 * u, y - (28 + k * 22) * u); q.lineTo(x, y - (47 + k * 22) * u); q.lineTo(x + 13 * u, y - (28 + k * 22) * u); q.fill(); } } ELq(q, W / 2, H + 8 * u, W * .7, 22 * u, '#ffffff'); }
      if (m === 3) { BXq(q, 0, 0, W, H, LGq(q, 0, H, '#0f0828', '#35125c', '#b3277f')); cityq(q, 0, W, H, 100 * u, 250 * u, '#2a1350', ['#ff8ad8', '#8ae8ff'], .2, 51, { edge: ['#ff4fb8', '#3fd8ff'] }); cityq(q, 0, W, H, 50 * u, 160 * u, '#120a28', ['#ffd98a', '#7ae8ff', '#ff9ae0'], .4, 939, { edge: ['#3fd8ff', '#ff4fb8', '#a87aff'] }); GLq(q, W * .3, H * .5, 110 * u, '255,70,180', .5); GLq(q, W * .82, H * .42, 120 * u, '60,210,255', .5); }
      if (m === 4) { BXq(q, 0, 0, W, H, LGq(q, 0, H, '#58b6ee', '#a8def9', '#f2fbff')); GLq(q, W * .82, H * .3, H * .45, '255,250,200', 1); ELq(q, W * .82, H * .3, 34 * u, 34 * u, '#fffbe0'); cloudq(q, W * .34, H * .36, 1.5 * u, '#ffffff'); cloudq(q, W * .62, H * .52, 1.1 * u, 'rgba(255,255,255,.9)'); cloudq(q, W * .1, H * .5, 1.2 * u, 'rgba(255,255,255,.9)'); cityq(q, 0, W, H - 30 * u, 40 * u, 110 * u, '#9fc4dc', '#eaf7ff', .4, 81); ELq(q, W * .2, H + 6 * u, W * .34, 66 * u, '#8cc870'); ELq(q, W * .74, H + 14 * u, W * .42, 74 * u, '#76b860'); const r = sr(19); for (let i = 0; i < 90; i++) { const a = r() * W; ELq(q, a, H - (24 + r() * 46) * u, (10 + r() * 10) * u, (8 + r() * 7) * u, ['#ffc4d8', '#ffb0ca', '#ffe0ea'][i % 3]); } q.strokeStyle = '#7a4a3c'; q.lineCap = 'round'; for (const [x0, y0, x1, y1, w] of [[-10, .22, .2, .36, 9], [.08, .29, .15, .5, 6], [.16, .33, .32, .33, 5]]) { q.lineWidth = w * u; q.beginPath(); q.moveTo(x0 < 0 ? -10 : x0 * W, y0 * H); q.lineTo(x1 * W, y1 * H); q.stroke(); } for (let i = 0; i < 46; i++) { const t0 = r(), b = i % 3, x = b === 0 ? t0 * .2 : b === 1 ? .08 + t0 * .07 : .16 + t0 * .16, y = b === 0 ? .22 + t0 * .14 : b === 1 ? .29 + t0 * .21 : .33; blossom(q, (x + (r() - .5) * .03) * W, (y + (r() - .5) * .08) * H, (11 + r() * 6) * u, i % 2 ? '#ffc6da' : '#ffe2ec', '#e86a8c'); } }
      q.restore(); };
    /* 복도(우편 창구 너머 · 끝 카드 배경): 바닥이 보이고 그 위에 직원이 선다. L = 소품 자리(가로 비율) */
    const lobbyArt = (q, W, H, m, L) => { const u = H / 525, fy = H * .62, WL = [['#f6dcae', '#eec48c'], ['#5b7196', '#7288ac'], ['#dcebf6', '#c6dcec'], ['#33235c', '#4c3480'], ['#fff2dc', '#ffe0dc']][m], FL = [['#a8683e', '#c98a58'], ['#33435f', '#4f6484'], ['#93abc2', '#c0d2e2'], ['#241844', '#46307a'], ['#c09a6a', '#e2c496']][m], DD = ['#8a5434', '#2c3a56', '#7f9ab4', '#1e1438', '#9cb886'][m];
      BXq(q, 0, 0, W, fy, LGq(q, 0, fy, WL[0], WL[1])); BXq(q, 0, fy, W, H - fy, LGq(q, fy, H, FL[0], FL[1])); q.strokeStyle = m === 3 ? 'rgba(255,120,220,.4)' : 'rgba(255,255,255,.26)'; q.lineWidth = 2.4 * u; for (let i = -9; i <= 9; i++) { q.beginPath(); q.moveTo(W / 2 + i * W * .075, fy); q.lineTo(W / 2 + i * W * .13, H); q.stroke(); } for (const y of [.06, .22, .5, .92]) { q.beginPath(); q.moveTo(0, fy + y * (H - fy)); q.lineTo(W, fy + y * (H - fy)); q.stroke(); }
      BXq(q, 0, fy - 26 * u, W, 26 * u, DD); BXq(q, 0, fy - 28 * u, W, 4 * u, 'rgba(255,255,255,.35)');
      const ww = 250 * u, wh = 176 * u; for (const x of L) { BXq(q, x * W - ww / 2 - 9 * u, 50 * u, ww + 18 * u, wh + 18 * u, m === 3 ? '#140c2c' : m === 1 ? '#22304c' : '#fffaf0'); q.save(); q.translate(x * W - ww / 2, 59 * u); winArt(q, ww, wh, m); q.restore(); BXq(q, x * W - 3 * u, 59 * u, 6 * u, wh, m === 3 ? '#140c2c' : m === 1 ? '#22304c' : '#fffaf0'); q.globalAlpha = .22; q.fillStyle = ['#ffcf8a', '#9fc4ff', '#ffffff', '#ff6ac8', '#fff8d0'][m]; q.beginPath(); q.moveTo(x * W - ww * .4, fy); q.lineTo(x * W + ww * .4, fy); q.lineTo(x * W + ww * .62, H); q.lineTo(x * W - ww * .62, H); q.fill(); q.globalAlpha = 1; }
      L.forEach((lx, i) => { const x = lx * W, y = fy + 40 * u; ELq(q, x, y + 4 * u, 56 * u, 13 * u, 'rgba(0,0,0,.3)');
        if (m === 0) { q.fillStyle = '#7a4a34'; q.beginPath(); q.moveTo(x - 34 * u, y - 56 * u); q.lineTo(x + 34 * u, y - 56 * u); q.lineTo(x + 24 * u, y); q.lineTo(x - 24 * u, y); q.fill(); BXq(q, x - 5 * u, y - 120 * u, 10 * u, 66 * u, '#5a3424'); const r = sr(41 + i * 7); for (let k = 0; k < 44; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 66; ELq(q, x + Math.cos(a) * d * u, y - 156 * u + Math.sin(a) * d * .8 * u, 14 * u, 11 * u, ['#d8562c', '#f0953a', '#b83a26', '#f7c24e'][k % 4]); } }
        if (m === 1) { RRq(q, x - 38 * u, y - 86 * u, 76 * u, 88 * u, 8 * u); q.fillStyle = '#27344e'; q.fill(); BXq(q, x - 38 * u, y - 60 * u, 76 * u, 6 * u, '#8ea6cc'); [['#e2574a', -22], ['#f2c14e', 0], ['#4fb0e8', 22]].forEach(([c0, dx]) => { q.fillStyle = c0; q.beginPath(); q.moveTo(x + (dx - 11) * u, y - 86 * u); q.lineTo(x + dx * u, y - 176 * u); q.lineTo(x + (dx + 11) * u, y - 86 * u); q.fill(); q.strokeStyle = '#e8eefc'; q.lineWidth = 5 * u; q.beginPath(); q.moveTo(x + dx * u, y - 174 * u); q.lineTo(x + dx * u, y - 196 * u); q.arc(x + (dx + 7) * u, y - 196 * u, 7 * u, 3.14, 5.8); q.stroke(); }); ELq(q, x + 60 * u, y + 34 * u, 60 * u, 11 * u, 'rgba(190,220,255,.35)'); }
        if (m === 2) { BXq(q, x - 7 * u, y - 24 * u, 14 * u, 26 * u, '#7a5438'); for (let k = 0; k < 4; k++) { const w = 66 - k * 13, b = y - (18 + k * 42) * u; q.fillStyle = k % 2 ? '#2f7d58' : '#3a8f66'; q.beginPath(); q.moveTo(x - w * u, b); q.lineTo(x, b - 66 * u); q.lineTo(x + w * u, b); q.fill(); q.strokeStyle = 'rgba(255,255,255,.85)'; q.lineWidth = 5 * u; q.beginPath(); q.moveTo(x - w * .92 * u, b - 3 * u); q.quadraticCurveTo(x, b + 8 * u, x + w * .92 * u, b - 3 * u); q.stroke(); for (let n = 0; n < 3; n++) ELq(q, x + (n - 1) * w * .5 * u, b - 12 * u, 6 * u, 6 * u, ['#ff5a4a', '#ffd24a', '#5ab8ff', '#ff9ad0'][(k + n) % 4]); } q.fillStyle = '#ffe07a'; q.beginPath(); for (let k = 0; k < 10; k++) { const a = k * .6283 - 1.57, r = (k % 2 ? 7 : 16) * u; q.lineTo(x + Math.cos(a) * r, y - 218 * u + Math.sin(a) * r); } q.fill(); BXq(q, x + 26 * u, y - 24 * u, 34 * u, 28 * u, '#d8453a'); BXq(q, x + 40 * u, y - 24 * u, 6 * u, 28 * u, '#fff2c0'); }
        if (m === 3) { if (i % 2) { RRq(q, x - 46 * u, y - 204 * u, 92 * u, 206 * u, 8 * u); q.fillStyle = '#ff4fa8'; q.fill(); RRq(q, x - 36 * u, y - 192 * u, 54 * u, 136 * u, 5 * u); q.fillStyle = '#c8f6ff'; q.fill(); for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) RRq(q, x + (-31 + a * 17) * u, y + (-184 + b * 32) * u, 11 * u, 22 * u, 4 * u), q.fillStyle = ['#ff5a4a', '#3a8ae8', '#f2b83a', '#2faf7a'][(a + b) % 4], q.fill(); BXq(q, x + 24 * u, y - 186 * u, 14 * u, 40 * u, '#2a1650'); BXq(q, x - 32 * u, y - 44 * u, 50 * u, 22 * u, '#2a1650'); GLq(q, x, y - 110 * u, 150 * u, '255,90,190', .35); } else { q.lineCap = 'round'; for (const [c0, w] of [['rgba(60,220,255,.35)', 20], ['#6af0ff', 8], ['#f2ffff', 3]]) { q.strokeStyle = c0; q.lineWidth = w * u; q.beginPath(); q.moveTo(x - 32 * u, y); q.lineTo(x - 32 * u, y - 140 * u); q.arc(x, y - 140 * u, 32 * u, 3.14, 6.28); q.lineTo(x + 32 * u, y); q.stroke(); } } }
        if (m === 4) { RRq(q, x - 52 * u, y - 44 * u, 104 * u, 46 * u, 8 * u); q.fillStyle = '#fffaf2'; q.fill(); BXq(q, x - 52 * u, y - 44 * u, 104 * u, 8 * u, '#e6c9b0'); BXq(q, x - 5 * u, y - 130 * u, 10 * u, 90 * u, '#8a5a44'); const r = sr(77 + i * 5); for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 62; blossom(q, x + Math.cos(a) * d * u, y - 150 * u + Math.sin(a) * d * .78 * u, 17 * u, ['#ffc0d6', '#ffd8e6', '#ff9fc2'][k % 3], '#fff0a8'); } for (let k = 0; k < 5; k++) blossom(q, x + (k - 2) * 20 * u, y - 52 * u, 13 * u, ['#ffd24a', '#ff8a6a', '#fff'][k % 3], '#e8843a'); } }); };
    /* 천천히 흘러내리는 창밖 날씨(반복 무늬 한 장을 밀어 씀) */
    const wxTex = m => { const q0 = document.createElement('canvas'); q0.width = q0.height = 256; const q = q0.getContext('2d'), r = sr(123); for (let i = 0; i < [9, 56, 46, 0, 15][m]; i++) { const x = r() * 256, y = r() * 256; for (const oy of [0, -256, 256]) for (const ox of [0, -256, 256]) { const X = x + ox, Y = y + oy; if (X < -30 || X > 286 || Y < -40 || Y > 296) continue; if (m === 1) { q.strokeStyle = `rgba(200,226,255,${.35 + i % 4 * .15})`; q.lineWidth = 1.4 + i % 3 * .6; q.beginPath(); q.moveTo(X, Y); q.lineTo(X - 5, Y + 24 + i % 4 * 6); q.stroke(); } else if (m === 2) ELq(q, X, Y, 1.6 + i % 5 * .9, 1.6 + i % 5 * .9, 'rgba(255,255,255,.95)'); else { q.save(); q.translate(X, Y); q.rotate(i * 1.7); ELq(q, 0, 0, 6, 3.4, m === 0 ? ['#e8622e', '#f7b23e', '#c8402a'][i % 3] : ['#ffb4cc', '#ffd8e6', '#ff96b8'][i % 3]); q.restore(); } } } return q0; };
    const tex = cnv => { const t = new T.CanvasTexture(cnv); t.encoding = T.sRGBEncoding; t.anisotropy = 8; own.push(t); return t; };
    const plain = (v, o) => M(v, Object.assign({ emissive: 0x000000 }, o));
    /* ---- 카메라: 정면에서 약간 내려다보는 고정 시점 ---- */
    cam.fov = 38; cam.position.set(0, 9.8, 15.2); cam.lookAt(0, 1.75, -.9); cam.updateProjectionMatrix();
    scene.background = lin(0x2c2230);
    k.key.position.set(-7, 11, 6); k.key.shadow.camera.left = -14; k.key.shadow.camera.right = 14; k.key.shadow.camera.top = 10; k.key.shadow.camera.bottom = -10; k.key.shadow.camera.updateProjectionMatrix();
    const fill = new T.DirectionalLight(0xbcd0ff, .32); fill.position.set(8, 5, 6); scene.add(fill);
    k.R.shadowMap.type = T.PCFShadowMap; k.key.shadow.mapSize.set(1024, 1024); k.key.shadow.radius = 1;
    k.key.color.setHex(A.key); k.key.intensity = A.ki; fill.color.setHex(A.fill); fill.intensity = A.fi; for (const o of scene.children) if (o.isHemisphereLight) { o.color.setHex(A.hs); o.intensity = A.hi; }

    /* ---- 책상(두꺼운 목재 상판, 둥근 모서리) · 뒷벽 · 창 ---- */
    const wood = M(A.desk, { roughness: .62 }), woodD = M(A.deskD, { roughness: .7 });
    const deskG = new T.Group(); scene.add(deskG); rb(30, .7, 17, .18, wood, 0, -.35, -1.2, deskG, 2); rb(30.2, .16, .3, .07, woodD, 0, -.62, 7.2, deskG);
    for (const z of [-5.5, .2, 5.9]) { const s = put(new T.PlaneGeometry(30, .025), new T.MeshBasicMaterial({ color: 0x3a2416, transparent: true, opacity: .28, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(0, .002, z); s.castShadow = s.receiveShadow = false; }
    const wall = M(A.wall); rb(34, 12, .4, .05, wall, 0, 5.6, -9.9); rb(34, 1.6, .5, .06, woodD, 0, .5, -9.6);
    rb(9.6, 5.2, .3, .08, M(0x3a2b26), -1.2, 5.6, -9.62); const winMat = new T.MeshBasicMaterial({ map: tex((() => { const q = document.createElement('canvas'); q.width = 900; q.height = 460; winArt(q.getContext('2d'), 900, 460, MDI); return q; })()), toneMapped: false }), win = put(new T.PlaneGeometry(9, 4.6), winMat, -1.2, 5.6, -9.45); win.castShadow = false;
    { const fr = M(MDI === 3 || MDI === 1 ? 0x2a3048 : 0xf3ead8); for (let i = 0; i < 5; i++) rb(9.1, .09, .07, .03, fr, -1.2, 6.35 + i * .4, -9.36); for (const x of [-4.2, 1.8]) rb(.14, 4.6, .08, .03, fr, x, 5.6, -9.4); rb(9.9, .16, .5, .05, fr, -1.2, 3.2, -9.4); }
    /* 우편 창구: 벽에 뚫린 넓은 창 너머로 복도 바닥이 보이고, 그 바닥에 부서 직원이 서서 기다림 */
    const HX = 8.55, HW = 7.7, HY0 = 2.32, HY1 = 6.2, HATCH = [6.08, 8.55, 11.02];
    { const lm = new T.MeshBasicMaterial({ map: tex((() => { const q = document.createElement('canvas'); q.width = 1024; q.height = Math.round(1024 * (HY1 - HY0) / HW); lobbyArt(q.getContext('2d'), q.width, q.height, MDI, [.34, .66]); return q; })()), toneMapped: false }); put(new T.PlaneGeometry(HW, HY1 - HY0), lm, HX, (HY0 + HY1) / 2, -9.66).castShadow = false;
      const fr = M(MDI === 3 ? 0x6a4fa8 : MDI === 1 ? 0x33425e : MDI === 2 ? 0xffffff : A.deskD); for (const s of [-1, 1]) rb(.26, HY1 - HY0 + .5, .5, .07, fr, HX + s * (HW / 2 + .1), (HY0 + HY1) / 2, -9.5); rb(HW + .5, .3, .5, .07, fr, HX, HY1 + .13, -9.5); rb(HW + .9, .62, .8, .08, fr, HX, HY0 - .3, -9.35);
      const pl = new T.MeshBasicMaterial({ map: tex((() => { const q0 = document.createElement('canvas'); q0.width = 1024; q0.height = 74; const q = q0.getContext('2d'); BXq(q, 0, 0, 1024, 74, '#241f2c'); MAIL_DEPT.forEach((D, i) => { const x = (HATCH[i] - HX + HW / 2) / HW * 1024; RRq(q, x - 100, 5, 200, 64, 14); q.fillStyle = D.col; q.fill(); q.lineWidth = 4; q.strokeStyle = 'rgba(255,255,255,.85)'; q.stroke(); q.fillStyle = '#fff'; q.font = `900 48px ${MAIL_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(D.name + '팀', x, 40); }); return q0; })()), toneMapped: false }); put(new T.PlaneGeometry(HW, .54), pl, HX, HY0 - .3, -8.94).castShadow = false; }
    const props = { desk: deskG };
    /* ---- 공용 재질 ---- */
    const ink = plain(0x2a2630, { roughness: .45 }), ivory = plain(0xf4ecd8, { roughness: .55 }), gold = plain(0xc9a24a, { roughness: .32, metalness: .75 }), steel = plain(0xb8bfcc, { roughness: .28, metalness: .8 }), whiteP = plain(0xfffdf8, { roughness: .4 });
    const labelTex = (w, hh, draw) => { const q = document.createElement('canvas'); q.width = w; q.height = hh; draw(q.getContext('2d')); return tex(q); };
    const logoTex = (bg, col) => labelTex(512, 256, g => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 512, 256); } jrLogo(g, 70, 70, 2.1, col || '#22355f', '#c9a24a', true); });

    /* ---- 우편물 배출기: 진회색 금속 · 슬롯 · 고무 롤러 · 표시등 · 문서관리 라벨 · 나사 · 진행 램프 12칸 ---- */
    /* 문서 보관함(서랍 3칸) 위에 배출기를 올린다 */
    { const cab = new T.Group(); cab.position.set(0, 0, -5.0); scene.add(cab); props.cabinet = cab;
      rb(6.0, 2.0, 2.4, .1, woodD, 0, 1.0, 0, cab, 2); rb(6.2, .14, 2.5, .05, wood, 0, 2.05, 0, cab);
      for (let i = 0; i < 3; i++) { const x = -1.95 + i * 1.95; rb(1.8, 1.55, .08, .06, wood, x, 1.0, 1.22, cab); rb(.7, .12, .1, .05, gold, x, 1.32, 1.3, cab); const lb = put(new T.PlaneGeometry(.7, .32), new T.MeshStandardMaterial({ map: labelTex(140, 64, q => { q.fillStyle = '#f4ecd8'; q.fillRect(0, 0, 140, 64); q.strokeStyle = '#8a7f70'; q.lineWidth = 3; q.strokeRect(3, 3, 134, 58); q.fillStyle = '#2a2630'; q.font = `900 28px ${MAIL_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(['총무', '영업', '개발'][i], 70, 34); }), roughness: .6 }), x, .82, 1.265, cab); lb.castShadow = false; }
      k.ao(0, .012, -5.0 + .2, 7, 3.4, .55); }
    const disp = new T.Group(); disp.position.set(0, 2.12, -5.0); scene.add(disp);
    const metal = plain(0x50576a, { roughness: .34, metalness: .55 }), metalD = plain(0x353a48, { roughness: .4, metalness: .5 }), rubber = plain(0x18181c, { roughness: .9 });
    rb(5.6, 2.3, 2.2, .26, metal, 0, 1.15, 0, disp, 3); rb(5.8, .16, 2.3, .07, metalD, 0, 2.34, 0, disp, 2); rb(5.2, .12, .3, .05, metalD, 0, .07, 1.0, disp);
    rb(4.4, .62, .2, .12, ink, 0, 1.42, 1.08, disp, 2); const slotIn = rb(4.1, .3, .1, .05, plain(0x0b0b0e, { roughness: 1 }), 0, 1.42, 1.15, disp); slotIn.castShadow = false;
    const rollers = [1.53, 1.31].map(y => { const r = cyl(.075, .075, 3.9, rubber, 0, y, 1.13, disp, 14); r.rotation.z = Math.PI / 2; for (let i = 0; i < 5; i++) { const s = cyl(.08, .08, .05, steel, -1.6 + i * .8, 0, 0, r, 12); } return r; });
    for (const [x, y] of [[-2.55, 2.0], [2.55, 2.0], [-2.55, .35], [2.55, .35]]) { const s = cyl(.06, .06, .04, steel, x, y, 1.11, disp, 12); s.rotation.x = Math.PI / 2; }
    const plate = put(new T.PlaneGeometry(2.3, .56), new T.MeshStandardMaterial({ map: labelTex(460, 112, g => { g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, 460, 112); g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 460, 6); jrLogo(g, 16, 26, 1.3, '#22355f', '#c9a24a', false); g.fillStyle = '#22355f'; g.font = `900 30px ${MAIL_FONT}`; g.fillText('지력상사 문서관리', 92, 56); g.font = `700 18px ${MAIL_FONT}`; g.fillStyle = '#5a5f70'; g.fillText('JIRYEOK CORPORATION · MAIL-02', 94, 88); }), roughness: .5 }), -1.25, .62, 1.111, disp); plate.castShadow = false;
    const ledMat = new T.MeshBasicMaterial({ color: 0x5ad37a, toneMapped: false }), pwrMat = new T.MeshBasicMaterial({ color: 0x5ad37a, toneMapped: false });
    put(new T.SphereGeometry(.075, 12, 8), pwrMat, 1.35, .62, 1.12, disp); put(new T.SphereGeometry(.1, 12, 8), ledMat, 1.85, .62, 1.12, disp);
    const ledGlow = k.glow(0x5ad37a, .9, .55, 1.85, .62, 1.2, disp);
    const prog = []; for (let i = 0; i < need; i++) { const m = new T.MeshBasicMaterial({ color: 0x2d3140, toneMapped: false }); prog.push(m); put(new T.BoxGeometry(.24, .1, .04), m, (i - (need - 1) / 2) * .3, 2.02, 1.115, disp); }
    
    const beaconM = [0, 1].map(i => { const x = i ? 2.3 : -2.3; cyl(.3, .36, .14, metalD, x, 2.48, .55, disp, 18); const m = new T.MeshBasicMaterial({ color: 0x39404f, toneMapped: false }); const s = put(new T.SphereGeometry(.24, 16, 8, 0, 6.3, 0, 1.6), m, x, 2.54, .55, disp); s.castShadow = false; return { m, g: k.glow(0x6ea8ff, 1.9, 0, x, 2.68, .75, disp) }; }), barM = new T.MeshBasicMaterial({ color: 0x39404f, toneMapped: false }); put(new T.BoxGeometry(5.3, .075, .05), barM, 0, 2.24, 1.12, disp).castShadow = false;
    let led = 'idle', ledT = 0, rollT = 0;
    const setLed = st => { led = st; ledT = 0; };

    /* ---- 부서별 분류함: 위가 열린 플라스틱 트레이(바닥 + 벽 4장 = 실제 안쪽 공간) · 명패 · 나사 · 입체 심벌 ---- */
    const TW = 4.2, TD = 3.0, TH = 1.2, TT = .26, TZ = 3.15, TXS = [-4.85, 0, 4.85];
    const trays = MAIL_DEPT.map((D, i) => {
      const g = new T.Group(); g.position.set(TXS[i], 0, TZ); scene.add(g);
      const mat = plain(D.col, { roughness: .36 }), inner = plain(D.dark, { roughness: .55 });
      rb(TW, .2, TD, .08, mat, 0, .1, 0, g, 2);
      rb(TW, TH, TT, .11, mat, 0, TH / 2, TD / 2 - TT / 2, g, 2); rb(TW, TH, TT, .11, mat, 0, TH / 2, -TD / 2 + TT / 2, g, 2);
      rb(TT, TH, TD, .11, mat, -TW / 2 + TT / 2, TH / 2, 0, g, 2); rb(TT, TH, TD, .11, mat, TW / 2 - TT / 2, TH / 2, 0, g, 2);
      const fl = rb(TW - TT * 2 + .02, .04, TD - TT * 2 + .02, .015, inner, 0, .21, 0, g); fl.castShadow = false;
      const aoIn = k.ao(0, .235, 0, TW - TT * 2, TD - TT * 2, .35); scene.remove(aoIn); g.add(aoIn); aoIn.position.set(0, .235, 0);
      const pl = rb(1.9, .5, .09, .06, ivory, 0, .42, TD / 2 + .04, g, 2);
      const plMat = new T.MeshStandardMaterial({ map: labelTex(380, 100, q => { q.fillStyle = '#f4ecd8'; q.fillRect(0, 0, 380, 100); q.fillStyle = '#2a2630'; q.font = `900 64px ${MAIL_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(D.name, 190, 54); }), roughness: .5, emissive: lin(0xfff1c9), emissiveIntensity: 0 });
      const pt2 = put(new T.PlaneGeometry(1.7, .44), plMat, 0, .42, TD / 2 + .087, g); pt2.castShadow = false;
      for (const s of [-.82, .82]) { const sc = cyl(.045, .045, .03, steel, s, .42, TD / 2 + .09, g, 10); sc.rotation.x = Math.PI / 2; }
      /* 입체 심벌(흰 플라스틱) */
      const sym = new T.Group(); sym.position.set(0, .93, TD / 2 + .03); g.add(sym);
      if (i === 0) for (const [x, s, z] of [[-.3, .78, -.01], [.3, .78, -.01], [0, 1, .03]]) { put(new T.SphereGeometry(.085 * s, 14, 10), whiteP, x, .06 * s + .02, z, sym); const b = put(new T.SphereGeometry(.17 * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), whiteP, x, -.13 * s, z, sym); b.scale.set(1, .62, .45); }
      else if (i === 1) { [[-.26, .2], [0, .3], [.26, .42]].forEach(([x, hh]) => rb(.15, hh, .07, .025, whiteP, x, -.2 + hh / 2, 0, sym)); const ar = rb(.62, .055, .06, .02, whiteP, -.02, .07, .05, sym); ar.rotation.z = .55; const tip = put(new T.ConeGeometry(.07, .14, 10), whiteP, .3, .25, .05, sym); tip.rotation.z = -1.02; }
      else { for (const s of [-1, 1]) { const a = rb(.065, .24, .065, .025, whiteP, s * .36, .07, 0, sym); a.rotation.z = s * .72; const b = rb(.065, .24, .065, .025, whiteP, s * .36, -.07, 0, sym); b.rotation.z = -s * .72; } const sl = rb(.065, .44, .065, .025, whiteP, 0, 0, 0, sym); sl.rotation.z = -.36; }
      k.ao(TXS[i], .012, TZ, TW + .9, TD + .9, .5);
      const hit = put(new T.BoxGeometry(TW + .5, TH + .6, TD + .8), new T.MeshBasicMaterial({ visible: false }), 0, TH / 2 + .2, .1, g); hit.castShadow = hit.receiveShadow = false; hit.userData.tray = i;
      return { g, mat, plMat, hit, stack: [], hov: 0, flash: 0, bad: 0, shake: 0, squash: 0, base: lin(D.col) };
    });

    /* ---- 소품: 스탠드 · 커피잔 · 펜꽂이 · 포스트잇 · 클립 · 바인더 · 탁상 달력 · 화분 · 봉투 더미 · 결재 도장 · 계산기 (클릭 범위 밖) ---- */
    { const g = new T.Group(); g.position.set(-8.3, 0, -3.4); scene.add(g); props.lamp = g;
      const lm = plain(0x3a3f4c, { roughness: .35, metalness: .6 }); cyl(.8, .9, .22, lm, 0, .11, 0, g, 24);
      const a1 = rb(.16, 3.0, .16, .07, lm, .55, 1.6, .2, g); a1.rotation.z = -.38; put(new T.SphereGeometry(.17, 12, 8), lm, 1.1, 3.0, .35, g);
      const a2 = rb(.15, 2.4, .15, .06, lm, 1.9, 3.25, .55, g); a2.rotation.z = -1.25;
      const shade = put(new T.CylinderGeometry(.32, .95, .95, 22, 1, true), plain(A.shade, { side: T.DoubleSide, roughness: .4, metalness: .3 }), 2.85, 3.05, .7, g); shade.rotation.z = .55;
      put(new T.SphereGeometry(.26, 14, 10), new T.MeshBasicMaterial({ color: 0xfff1c9, toneMapped: false }), 2.95, 2.8, .7, g); k.glow(0xffd28a, MDI === 1 || MDI === 3 ? 5.4 : 4.2, A.lampOp, 3.0, 2.6, .8, g);
      k.ao(-8.3, .012, -3.4, 2.2, 2.2, .5); }
    { const g = new T.Group(); g.position.set(-6.6, 0, -1.1); g.rotation.y = Math.PI + .5; scene.add(g); props.mug = g;
      const mt = new T.MeshStandardMaterial({ map: labelTex(512, 256, q => { q.fillStyle = '#fbf8f1'; q.fillRect(0, 0, 512, 256); jrLogo(q, 196, 60, 1.25, '#22355f', '#c9a24a', false); q.fillStyle = '#22355f'; q.font = `900 30px ${MAIL_FONT}`; q.textAlign = 'center'; q.fillText('지력상사', 256, 170); q.font = `700 13px ${MAIL_FONT}`; q.fillText('JIRYEOK CORPORATION', 256, 192); }), roughness: .35 });
      const body = put(new T.CylinderGeometry(.62, .56, 1.3, 32, 1, true), mt, 0, .65, 0, g); body.material.side = T.DoubleSide;
      cyl(.56, .56, .06, plain(0xfbf8f1), 0, .03, 0, g, 32); put(new T.CircleGeometry(.57, 32), plain(0x4a2c1c, { roughness: .2 }), 0, 1.16, 0, g).rotation.x = -Math.PI / 2;
      const hd = put(new T.TorusGeometry(.32, .08, 10, 20, Math.PI * 1.15), plain(0xfbf8f1), .6, .66, 0, g); hd.rotation.set(0, 0, -Math.PI * .575); k.ao(-6.6, .012, -1.1, 1.8, 1.8, .45); }
    { const g = new T.Group(); g.position.set(-8.1, 0, .9); scene.add(g); props.pens = g;
      const pm = put(new T.CylinderGeometry(.5, .46, 1.15, 24, 1, true), plain(0x2f3442, { roughness: .4, metalness: .5, side: T.DoubleSide }), 0, .575, 0, g); cyl(.46, .46, .05, plain(0x2f3442), 0, .03, 0, g, 24);
      [[0x24396b, -.18, .1, .15], [0xc8372d, .16, -.05, -.12], [0xe9a623, .02, .2, .05], [0x2a2630, -.05, -.18, -.2]].forEach(([col, x, z, r]) => { const p = cyl(.05, .05, 1.9, plain(col, { roughness: .35 }), x, 1.1, z, g, 10); p.rotation.set(r, 0, x * .9); });
      k.ao(-8.1, .012, .9, 1.5, 1.5, .5); }
    { const g = new T.Group(); g.position.set(-5.55, 0, -2.2); g.rotation.y = .3; scene.add(g); props.notes = g;
      for (let i = 0; i < 6; i++) rb(1.3, .05, 1.3, .02, plain(i % 3 === 2 ? 0xf7b4c4 : 0xf9e27a, { roughness: .8 }), 0, .03 + i * .05, 0, g).rotation.y = (i % 2 ? .05 : -.04);
      const clipC = new T.CatmullRomCurve3([[0, 0], [0, .5], [.12, .6], [.24, .5], [.24, .08], [.15, 0], [.06, .08], [.06, .42]].map(([x, z]) => new T.Vector3(x, 0, -z)));
      for (const [x, z, r] of [[1.0, .4, .4], [1.25, -.1, -.6]]) { const cl = put(new T.TubeGeometry(clipC, 40, .022, 6, false), gold, x, .04, z, g); cl.rotation.y = r; }
      k.ao(-5.3, .012, -2.2, 1.9, 1.9, .4); }
    { const g = new T.Group(); g.position.set(7.4, 0, -5.4); scene.add(g); props.binders = g;
      [[0x24396b, -1.0], [0x8f2b28, -.2], [0x5a6070, .6], [0x24396b, 1.4]].forEach(([col, x], i) => { const b = rb(.72, 2.6, 2.1, .07, plain(col, { roughness: .55 }), x, 1.3, 0, g, 2); b.rotation.z = i === 3 ? -.12 : 0; if (i === 3) b.position.y = 1.27;
        const lb = put(new T.PlaneGeometry(.48, .9), new T.MeshStandardMaterial({ map: labelTex(96, 180, q => { q.fillStyle = '#f4ecd8'; q.fillRect(0, 0, 96, 180); jrLogo(q, 26, 20, .9, '#22355f', '#c9a24a', false); q.fillStyle = '#2a2630'; q.font = `900 20px ${MAIL_FONT}`; q.textAlign = 'center'; q.fillText(['인사', '계약', '설계', '결재'][i], 48, 120); q.fillRect(20, 140, 56, 3); q.fillRect(20, 150, 40, 3); }), roughness: .6 }), 0, .5, 1.06, b); lb.castShadow = false;
        const hole = put(new T.CircleGeometry(.12, 16), ink, 0, -.5, 1.061, b); hole.castShadow = false; });
      k.ao(7.4, .012, -5.4, 4.4, 2.8, .5); }
    { const g = new T.Group(); g.position.set(7.6, 0, -1.9); g.rotation.y = -.35; scene.add(g); props.calendar = g;
      const page = labelTex(256, 220, q => { winArt(q, 256, 128, MDI);
        q.fillStyle = '#fffdf8'; q.fillRect(0, 128, 256, 92); q.fillStyle = '#c8372d'; q.font = `900 30px ${MAIL_FONT}`; q.fillText(A.month + '월', 10, 166); q.fillStyle = '#2a2630'; q.font = `900 22px ${MAIL_FONT}`; q.fillText('지력상사', 92, 162);
        for (let r = 0; r < 3; r++) for (let d = 0; d < 7; d++) { q.fillStyle = d === 5 ? '#c8372d' : '#9aa0ad'; q.fillRect(36 + d * 28, 176 + r * 14, 16, 8); } });
      const fr = rb(2.4, .12, 1.7, .04, plain(0xd9cfbd), 0, .06, 0, g);
      const pg = put(new T.PlaneGeometry(2.2, 1.9), new T.MeshStandardMaterial({ map: page, roughness: .6 }), 0, 1.0, .25, g); pg.rotation.x = -.35;
      const bk = put(new T.PlaneGeometry(2.2, 1.9), plain(0xbfb39c, { side: T.DoubleSide }), 0, 1.0, -.38, g); bk.rotation.x = .35;
      for (let i = 0; i < 6; i++) { const ring = put(new T.TorusGeometry(.08, .018, 6, 12), steel, -.85 + i * .34, 1.88, -.06, g); ring.rotation.y = Math.PI / 2; }
      k.ao(7.6, .012, -1.9, 2.8, 2.2, .45); }
    { const g = new T.Group(); g.position.set(8.2, 0, -.1); scene.add(g); props.plant = g;
      const pt = new T.MeshStandardMaterial({ map: labelTex(512, 128, q => { q.fillStyle = '#f2ece0'; q.fillRect(0, 0, 512, 128); jrLogo(q, 236, 34, 1.0, '#22355f', '#c9a24a', false); }), roughness: .5 });
      put(new T.CylinderGeometry(.72, .55, 1.2, 28), pt, 0, .6, 0, g).rotation.y = Math.PI; cyl(.66, .66, .06, plain(0x4a3326, { roughness: 1 }), 0, 1.16, 0, g, 24);
      const leafM = plain(0x4a8a5e, { roughness: .55, flatShading: true }), leafM2 = plain(0x3d7550, { roughness: .55, flatShading: true });
      /* 계절 소품: 비 = 접은 우산 · 눈 = 작은 트리 · 네온 = 빛나는 고리 등 · 봄 = 튤립 */
      if (MDI === 1) for (const [x, z, rz, col] of [[-.2, .05, .1, 0x2f6fd0], [.24, -.1, -.14, 0xf0b93a]]) { const u = new T.Group(); u.position.set(x, 1.1, z); u.rotation.z = rz; g.add(u); const cn = put(new T.ConeGeometry(.34, 1.9, 10), plain(col, { roughness: .4, flatShading: true }), 0, .75, 0, u); cn.rotation.x = Math.PI; cyl(.05, .05, .5, plain(0x6b4430), 0, 1.85, 0, u, 8); const hk = put(new T.TorusGeometry(.15, .05, 8, 14, Math.PI), plain(0x6b4430), .15, 2.08, 0, u); hk.rotation.z = 0; }
      if (MDI === 2) { const gr = [plain(0x2f7d58, { flatShading: true }), plain(0x3f9a6e, { flatShading: true })], sn = plain(0xffffff, { roughness: .9 }); for (let i = 0; i < 3; i++) { put(new T.ConeGeometry(1.0 - i * .26, 1.0, 9), gr[i % 2], 0, 1.6 + i * .58, 0, g); const s = put(new T.ConeGeometry(.5 - i * .11, .42, 9), sn, 0, 1.93 + i * .58, .02, g); s.castShadow = false; } for (let i = 0; i < 9; i++) { const a = i * .9 + 5.6, y = 1.32 + (i % 3) * .58, r = .92 - (i % 3) * .26; put(new T.SphereGeometry(.09, 10, 8), new T.MeshBasicMaterial({ color: [0xff5a4a, 0xffd24a, 0x5ab8ff][i % 3], toneMapped: false }), Math.cos(a) * r, y, Math.sin(a) * r * .9 + .1, g); } put(new T.OctahedronGeometry(.2), new T.MeshBasicMaterial({ color: 0xffe07a, toneMapped: false }), 0, 3.42, 0, g); }
      if (MDI === 3) { const nm = new T.MeshBasicMaterial({ color: 0xff5ac0, toneMapped: false }), nc = new T.MeshBasicMaterial({ color: 0x5af0ff, toneMapped: false }); const a = put(new T.TorusGeometry(.72, .07, 10, 36), nm, 0, 2.15, 0, g); a.rotation.y = -.25; const b = put(new T.TorusGeometry(.46, .055, 10, 30), nc, .02, 2.15, .1, g); b.rotation.y = -.25; cyl(.05, .05, .4, plain(0x2a2630), 0, 1.32, 0, g, 8); k.glow(0xff5ac0, 3.4, .42, 0, 2.15, .2, g); }
      if (MDI === 4) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + .3, x = Math.cos(a) * .42, z = Math.sin(a) * .3, y = 1.95 + (i % 3) * .3; const st = cyl(.035, .045, y - 1.1, leafM, x * .8, 1.1 + (y - 1.1) / 2, z * .8, g, 6); st.rotation.z = -x * .3; const pt3 = plain([0xff7a9a, 0xffd24a, 0xff9a5a][i % 3], { roughness: .5 }), hd2 = put(new T.SphereGeometry(.23, 10, 8), pt3, x, y, z, g); hd2.scale.set(.85, 1.2, .85); for (const s of [-1, 0, 1]) put(new T.ConeGeometry(.1, .24, 6), pt3, x + s * .11, y + .24, z, g); const lf = put(new T.SphereGeometry(.4, 8, 6), leafM2, x * 1.2, 1.45, z * 1.2, g); lf.scale.set(.22, 1, .1); lf.rotation.z = -x; }
      if (MDI === 0) for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = .3 + (i % 3) * .12, lf = put(new T.SphereGeometry(.42, 8, 6), i % 2 ? leafM : leafM2, Math.cos(a) * r, 1.7 + (i % 4) * .28, Math.sin(a) * r, g); lf.scale.set(.5, 1.25, .2); lf.rotation.set(Math.sin(a) * .6, -a, Math.cos(a) * .6); }
      k.ao(8.2, .012, -.1, 2, 2, .45); }
    { const g = new T.Group(); g.position.set(4.6, 0, -3.0); g.rotation.y = -.25; scene.add(g); props.paperStack = g;
      const pc = [0xc99a5c, 0xefe6d2, 0xc99a5c, 0xecebe7, 0xefe6d2, 0xc99a5c];
      pc.forEach((col, i) => rb(2.3, .09, 1.55, .03, plain(col, { roughness: .85 }), (i % 2 ? .06 : -.05), .05 + i * .1, (i % 3 - 1) * .04, g).rotation.y = (i % 2 ? .06 : -.05));
      for (const [w, d, r] of [[2.36, .05, 0], [.05, 1.6, 0]]) rb(w, .03, d, .01, plain(0xd8c49a), 0, .66, 0, g).rotation.y = r;
      k.ao(4.6, .012, -3.0, 2.9, 2.2, .45); }
    { const g = new T.Group(); g.position.set(4.05, 0, -2.0); scene.add(g); props.stamp = g;
      rb(.9, .22, .6, .06, plain(0xb8332a, { roughness: .5 }), 0, .11, 0, g); rb(.7, .18, .46, .05, plain(0x6b4430), 0, .31, 0, g); cyl(.14, .18, .55, plain(0x8a5a3c, { roughness: .45 }), 0, .67, 0, g, 14); put(new T.SphereGeometry(.22, 14, 10), plain(0x8a5a3c, { roughness: .45 }), 0, 1.02, 0, g);
      k.ao(3.7, .012, -2.3, 1.3, 1.1, .45); }
    { const g = new T.Group(); g.position.set(-4.25, 0, -3.1); g.rotation.y = .35; scene.add(g); props.calculator = g;
      rb(1.1, .14, 1.5, .08, plain(0x3a3f4c, { roughness: .45 }), 0, .07, 0, g); rb(.86, .03, .34, .02, plain(0xbfe3c4, { roughness: .3 }), 0, .155, -.48, g);
      for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) rb(.17, .05, .17, .03, plain(q === 3 ? 0xe9a623 : 0xe9e4d6), -.3 + q * .2, .16, -.12 + r * .2, g);
      k.ao(-3.9, .012, -3.1, 1.5, 1.8, .45); }

    /* ---- 성능: 움직이지 않는 책상·벽·보관함·소품을 재질별로 합쳐 그리기 횟수를 줄인다(조명·발광 스프라이트·반투명 그림자는 그대로) ---- */
    const statG = new T.Group();
    { const keep = new Set([disp, ...trays.map(t2 => t2.g)]);
      for (const o of scene.children.slice()) { if (keep.has(o) || o.isLight || o.isSprite || o.isCamera) continue; if (o.isMesh && o.material && (o.material.transparent || Array.isArray(o.material))) continue; statG.add(o); }
      const extra = []; statG.traverse(o => { if (o.isLight || o.isSprite || (o.isMesh && o.material && o.material.transparent)) extra.push(o); }); extra.forEach(o => scene.attach(o));
      K3.bake(statG, scene); }
    /* 함 셋과 배출기도 묶음마다 재질별로 합침(묶음째로 움직이므로 제자리 기준으로 구움) — 아낀 만큼 효과에 씀 */
    for (const g of [...trays.map(t2 => t2.g), disp]) { const ps = g.position.clone(); g.position.set(0, 0, 0); g.updateMatrixWorld(true); const keep = o => o.isSprite || !o.isMesh || o.material.transparent || o.material.visible === false || Array.isArray(o.material) || rollers.some(r => { for (let q = o; q; q = q.parent) if (q === r) return true; return false; }), box = new T.Group(), mv = []; g.traverse(o => { if (o !== g && o.isMesh && !keep(o)) mv.push(o); }); for (const o of mv) { o.updateMatrixWorld(true); } const flat = mv.map(o => { const m = new T.Mesh(o.geometry, o.material); m.matrixAutoUpdate = false; m.matrix.copy(o.matrixWorld); return m; }); mv.forEach(o => { if (o.parent) o.parent.remove(o); }); flat.forEach(m => box.add(m)); K3.bake(box, g); for (const o of g.children) if (o.isMesh && [steel, whiteP, ivory, gold].includes(o.material)) o.castShadow = false; g.position.copy(ps); g.updateMatrixWorld(true); }
    /* 작은 부품은 그림자를 드리우지 않는다(나사·램프·펜·클립·심벌) */
    scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.castShadow) return; o.geometry.computeBoundingSphere && !o.geometry.boundingSphere && o.geometry.computeBoundingSphere(); const s = o.geometry.boundingSphere, sc = o.getWorldScale(new T.Vector3()); if (s && s.radius * Math.max(sc.x, sc.y, sc.z) < .2) o.castShadow = false; });
    /* 그림자를 받는 면은 책상·보관함 목재와 분류함(벽·바닥)만 — 화면을 넓게 덮는 면만 받아도 그림자는 그대로 보이고 계산은 크게 준다 */
    { const recv = new Set([wood, woodD]); trays.forEach(t2 => { t2.g.traverse(o => { if (o.isMesh) recv.add(o.material); }); });
      scene.traverse(o => { if (o.isMesh) o.receiveShadow = !Array.isArray(o.material) && recv.has(o.material); }); }
    /* ---- 벨트 불빛(봉투 양옆) · 창밖 날씨 · 책상 위 빛 자리 ---- */
    const railT = tex((() => { const q0 = document.createElement('canvas'); q0.width = q0.height = 64; const q = q0.getContext('2d'); BXq(q, 0, 0, 64, 64, '#1c1a26'); BXq(q, 0, 0, 5, 64, '#6a6a7c'); BXq(q, 59, 0, 5, 64, '#6a6a7c'); q.strokeStyle = '#ffffff'; q.lineWidth = 11; q.lineJoin = 'miter'; q.beginPath(); q.moveTo(12, 20); q.lineTo(32, 42); q.lineTo(52, 20); q.stroke(); return q0; })()); railT.wrapS = railT.wrapT = T.RepeatWrapping; railT.repeat.set(1, 9);
    const railM = new T.MeshBasicMaterial({ map: railT, color: 0x7f8aa6, toneMapped: false }); for (const s of [-1, 1]) { const m = put(new T.PlaneGeometry(.52, 4.9), railM, s * 3.3, .03, -1.15); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = false; }
    let wxM = null; if (MDI !== 3) { const wt = tex(wxTex(MDI)); wt.wrapS = wt.wrapT = T.RepeatWrapping; wt.repeat.set(3.6, 1.84); wxM = new T.MeshBasicMaterial({ map: wt, transparent: true, depthWrite: false, toneMapped: false, opacity: MDI === 1 ? .8 : .95 }); const m = put(new T.PlaneGeometry(9, 4.6), wxM, -1.2, 5.6, -9.43); m.castShadow = m.receiveShadow = false; }
    let signM = null; if (MDI === 3) { signM = new T.MeshBasicMaterial({ map: tex((() => { const q0 = document.createElement('canvas'); q0.width = 900; q0.height = 460; const q = q0.getContext('2d'); for (const [s, x, y, px, col, rgb] of [['24시', 210, 300, 70, '#8af4ff', '60,210,255'], ['야근', 700, 270, 84, '#ff9ade', '255,70,180']]) { GLq(q, x, y, 130, rgb, .6); q.font = `900 ${px}px ${MAIL_FONT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 5; q.strokeStyle = col; RRq(q, x - px * 1.25, y - px * .72, px * 2.5, px * 1.44, 14); q.stroke(); q.fillStyle = '#fff'; q.shadowColor = col; q.shadowBlur = 18; q.fillText(s, x, y + 4); q.shadowBlur = 0; } return q0; })()), transparent: true, depthWrite: false, toneMapped: false }); const m = put(new T.PlaneGeometry(9, 4.6), signM, -1.2, 5.6, -9.43); m.castShadow = m.receiveShadow = false; }
    { const q0 = document.createElement('canvas'); q0.width = 1024; q0.height = 512; const q = q0.getContext('2d'), par = (x, y, w, hh, sk, col, a) => { q.globalAlpha = a; q.fillStyle = col; q.beginPath(); q.moveTo(x, y); q.lineTo(x + w, y); q.lineTo(x + w + sk, y + hh); q.lineTo(x + sk, y + hh); q.fill(); q.globalAlpha = 1; };
      if (MDI === 0) for (let i = 0; i < 9; i++) par(560 + i * 9, 40 + i * 44, 380, 25, 9, '#ff9a4a', .3); if (MDI === 1) { GLq(q, 300, 180, 270, '255,190,100', .5); GLq(q, 760, 330, 300, '90,140,255', .28); GLq(q, 60, 420, 220, '90,140,255', .25); }
      if (MDI === 2) for (const x of [90, 330, 610, 850]) par(x, 0, 170, 512, 60, '#dff0ff', .13); if (MDI === 3) { GLq(q, 40, 330, 360, '40,220,255', .6); GLq(q, 990, 300, 380, '255,60,180', .65); GLq(q, 512, 60, 260, '150,90,255', .4); } if (MDI === 4) { for (const x of [120, 400, 700]) par(x, 0, 230, 512, 110, '#fff2b8', .15); const r = sr(9); for (let i = 0; i < 60; i++) ELq(q, r() * 1024, r() * 512, 8 + r() * 16, 6 + r() * 10, 'rgba(255,200,216,.2)'); }
      const m = put(new T.PlaneGeometry(26, 15), new T.MeshBasicMaterial({ map: tex(q0), transparent: true, depthWrite: false, blending: T.AdditiveBlending }), 0, .006, -2); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = false; }
    /* ---- 봉투 모델: 두께 있는 몸체 + 앞면 텍스처 + 입체 덮개 + 단추 2개(금속 고리) + 8자로 감은 실끈. 원점은 봉투 가운데 ---- */
    const EW = MAIL_EW, EH = MAIL_EH, ED = MAIL_ED, b1y = .16, b2y = -.42;
    const G0 = { body: K3.rgeo(EW, EH, ED, .05, 1), face: new T.PlaneGeometry(EW - .05, EH - .05) };
    { const s = new T.Shape(), top = EH / 2 - .01, tip = 0; s.moveTo(-EW / 2 + .02, top); s.lineTo(EW / 2 - .02, top); s.lineTo(EW / 2 - .02, top - .22); s.quadraticCurveTo(.62, tip + .14, 0, tip); s.quadraticCurveTo(-.62, tip + .14, -EW / 2 + .02, top - .22); s.closePath();
      G0.flap = new T.ExtrudeGeometry(s, { depth: .016, bevelEnabled: true, bevelThickness: .01, bevelSize: .01, bevelSegments: 1, curveSegments: 10 }); }
    G0.btn = new T.CylinderGeometry(.17, .17, .045, 22); G0.eye = new T.TorusGeometry(.068, .024, 8, 18); G0.eyeIn = new T.CircleGeometry(.05, 14);
    G0.str = new T.TubeGeometry(new T.CatmullRomCurve3([[0, b1y + .17], [.15, b1y + .05], [.1, b1y - .12], [-.1, b2y + .12], [-.15, b2y - .02], [0, b2y - .17], [.15, b2y - .02], [.1, b2y + .12], [-.1, b1y - .12], [-.15, b1y + .05]].map(([x, y]) => new T.Vector3(x, y, 0)), true), 80, .014, 6, true);
    for (const gg of Object.values(G0)) own.push(gg);
    const faceCache = {}, envMats = {};
    const vMat = (vk, key, mk) => { const kk = vk + key; return envMats[kk] || (envMats[kk] = mk(MAIL_ENV[vk])); };
    let serial = irand(300, 700);
    function makeEnv(doc, fvk, fsp) {
      const vk = fvk || pick(Object.keys(MAIL_ENV).flatMap(x => Array(MAIL_ENV[x].w).fill(x))), special = fsp !== undefined ? fsp : pick(MAIL_SPECIAL), key = doc.id + vk + special;
      const no = ++serial;
      if (!faceCache[key]) { const t = tex(mailFace(doc, vk, special, showDept, no)); const t2 = t.clone(); t2.needsUpdate = true; t2.repeat.set(1 / EW, 1 / EH); t2.offset.set(.5, .5); own.push(t2); faceCache[key] = { face: new T.MeshStandardMaterial({ map: t, roughness: .82 }), flap: new T.MeshStandardMaterial({ map: t2, roughness: .78 }) }; own.push(faceCache[key].face, faceCache[key].flap); }
      const F = faceCache[key], g = new T.Group(); if (A.gl && !F.gl) { F.gl = 1; for (const m of [F.face, F.flap]) { m.emissive.setHex(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = A.gl; m.needsUpdate = true; } }
      const body = new T.Mesh(G0.body, vMat(vk, 'b', V => plain(V.paperD, { roughness: .85 }))); body.castShadow = true; body.receiveShadow = false; g.add(body);
      const face = new T.Mesh(G0.face, F.face); face.position.z = ED / 2 + .002; g.add(face);
      const flap = new T.Mesh(G0.flap, [F.flap, vMat(vk, 'e', V => plain(V.edge, { roughness: .8 }))]); flap.position.z = ED / 2 + .003; flap.castShadow = true; g.add(flap);
      const bm = vMat(vk, 'n', V => plain(V.btn, { roughness: .45 })), em = vMat(vk, 'y', V => plain(V.eye, { roughness: .3, metalness: .7 })), sm = vMat(vk, 's', V => plain(V.str, { roughness: .9 }));
      for (const [y, z] of [[b1y, ED / 2 + .05], [b2y, ED / 2 + .03]]) { const b = new T.Mesh(G0.btn, bm); b.rotation.x = Math.PI / 2; b.position.set(0, y, z); b.castShadow = true; g.add(b); const e = new T.Mesh(G0.eye, em); e.position.set(0, y, z + .03); g.add(e); const ei = new T.Mesh(G0.eyeIn, ink); ei.position.set(0, y, z + .026); g.add(ei); }
      const st = new T.Mesh(G0.str, sm); st.position.z = ED / 2 + .085; g.add(st);
      g.userData = { vk, special, no };
      return g;
    }
    /* 문서 고르기: 부서는 예전처럼 매번 무작위, 같은 문서는 한 판에 되풀이하지 않음, 코미디 문서는 가끔 */
    const used = new Set(), docFor = () => { const d = irand(0, 2), joke = Math.random() < .22; let pool = MAIL_DOCS.filter(x => x.department === d && x.joke === joke && !used.has(x.id)); if (!pool.length) pool = MAIL_DOCS.filter(x => x.department === d && !used.has(x.id)); if (!pool.length) pool = MAIL_DOCS.filter(x => x.department === d); const doc = pick(pool); used.add(doc.id); return doc; };

    /* ---- HUD(DOM): 제목 · 분류 n / 12 · 12칸 진행 · 방향 안내 · 짧은 문구 · 완료 도장 ---- */
    const logoC = document.createElement('canvas'); logoC.width = 92; logoC.height = 92; jrLogo(logoC.getContext('2d'), 12, 14, 1.5, '#22355f', '#c9a24a', false);
    const segs = Array.from({ length: need }, () => h('i')), cnt = h('b', { class: 'ms-n' }, `0 / ${need}`);
    const arrows = MAIL_DEPT.map((D, i) => h('button', { type: 'button', class: 'ms-arr ms-a' + i, onpointerdown: e => { e.preventDefault(); send(i); } }, h('i', null, D.key), h('b', null, D.name)));
    const toast = h('div', { class: 'ms-toast' }), done = h('div', { class: 'ms-done', hidden: true }), docTag = h('div', { class: 'ms-doc' });
    const ui = h('div', { class: 'ms-ui' },
      h('div', { class: 'ms-hud' }, h('div', { class: 'ms-brand' }, logoC, h('p', null, h('b', null, '지력상사'), ' — 사내 우편물 분류', h('small', null, 'JIRYEOK CORP. · MAIL ROOM'))), h('div', { class: 'ms-row' }, h('span', null, '분류'), cnt), h('div', { class: 'ms-bar' }, segs)),
      arrows, docTag, toast, done);
    root.append(ui);
    cam.updateMatrixWorld(); const proj = (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * 100, (1 - v.y) / 2 * 100]; };
    [[-3.65, 2.35, .6], [0, 1.05, 1.75], [3.65, 2.35, .6]].forEach((p, i) => { const [x, y] = proj(...p); arrows[i].style.left = x + '%'; arrows[i].style.top = y + '%'; });
    const hud = () => { cnt.textContent = `${n} / ${need}`; segs.forEach((s, i) => { s.className = i < n ? 'on' : i === n && !over ? 'cur' : ''; }); prog.forEach((m, i) => m.color.set(i < n ? 0xf2c853 : i === n && !over ? 0xfff1c9 : 0x2d3140)); };
    let toastT = 0; const say2 = (txt, cls) => { toast.textContent = txt; toast.className = 'ms-toast go ' + (cls || ''); toastT = .55; };

    /* ---- 소리(공통 tone 합성, 음량·음소거 설정 그대로) ---- */
    const snd = { disp() { tone(120, .1, 'sawtooth', .022); tone(180, .08, 'square', .014, .04); tone(240, .05, 'triangle', .02, .1); }, swish() { tone(1500, .035, 'triangle', .018); tone(980, .05, 'triangle', .018, .02); }, land(i) { tone(200, .05, 'square', .04); tone(132, .08, 'triangle', .06, .01); tone(700 + n * 28, .05, 'triangle', .03, .05); }, bad() { tone(160, .24, 'sawtooth', .06); tone(116, .3, 'square', .05, .08); }, stamp() { tone(92, .13, 'square', .08); tone(66, .2, 'triangle', .09, .02); } };

    /* ---- 진행 상태 ---- */
    const SLOT = new T.Vector3(0, 3.54, -3.75), CENTER = new T.Vector3(0, 2.55, .25), CROT = -.5, CS = 1.22;
    let n = 0, cur = null, over = false, lock = false, t = 0, hov = -1;
    const fly = [], fx = [];
    const next = () => { const [doc, env] = seeded(() => { const d = docFor(); return [d, makeEnv(d)]; }); env.position.copy(SLOT); env.rotation.set(-Math.PI / 2 + .25, 0, 0); env.scale.setScalar(.5); scene.add(env); cur = { doc, env, t: 0, st: 'in' }; setLed('disp'); rollT = .32; snd.disp(); docTag.textContent = ''; hud(); };
    const ease = p => 1 - Math.pow(1 - p, 3);
    const sprite = (draw, size) => { const q = document.createElement('canvas'); q.width = q.height = 128; draw(q.getContext('2d')); const m = new T.SpriteMaterial({ map: tex(q), transparent: true, depthTest: false, toneMapped: false }); own.push(m); const s = new T.Sprite(m); s.scale.set(size, size, 1); s.renderOrder = 9; return s; };
    const mkCheck = () => sprite(q => { q.beginPath(); q.arc(64, 64, 54, 0, 7); q.fillStyle = '#3f9a5b'; q.fill(); q.lineWidth = 8; q.strokeStyle = '#fffdf8'; q.stroke(); q.beginPath(); q.moveTo(36, 66); q.lineTo(56, 86); q.lineTo(94, 44); q.lineWidth = 15; q.lineCap = q.lineJoin = 'round'; q.stroke(); }, 1.1);
    const mkX = () => sprite(q => { q.beginPath(); q.arc(64, 64, 54, 0, 7); q.fillStyle = '#c8372d'; q.fill(); q.lineWidth = 8; q.strokeStyle = '#fffdf8'; q.stroke(); q.lineWidth = 15; q.lineCap = 'round'; q.beginPath(); q.moveTo(42, 42); q.lineTo(86, 86); q.moveTo(86, 42); q.lineTo(42, 86); q.stroke(); }, 1.3);
    const sparkle = (x, y, z, col, nn) => { for (let i = 0; i < nn; i++) { const s = K3.glow(col, .5, .9); s.position.set(x, y, z); scene.add(s); const a = rand(0, Math.PI * 2); fx.push({ o: s, vx: Math.cos(a) * rand(1.2, 2.6), vy: rand(1.5, 3.2), vz: Math.sin(a) * rand(.6, 1.4), life: rand(.35, .55), age: 0, g: 7, kind: 'spark' }); } };
    const floatIcon = (s, x, y, z, life, keep) => { s.position.set(x, y, z); scene.add(s); fx.push({ o: s, vx: 0, vy: .9, vz: 0, life, age: 0, g: 0, kind: 'icon', keep }); };

    /* ---- 효과 층(art/weak-v122/src/fx.js 를 네 업무에 끼워 넣음 · 852×548 좌표에 그리는 입자 · 고리 · 빛 · 글자, 전부 미리 구운 조각을 붙임) ---- */
    const FXL = (() => {
      const mk = (w, hh, s) => { const k = document.createElement('canvas'); k.width = Math.ceil(w * (s || 2)); k.height = Math.ceil(hh * (s || 2)); const q = k.getContext('2d'); q.scale(s || 2, s || 2); return [k, q]; };
      const RGB = { gold: '255,214,110', white: '255,250,235', red: '255,86,66', green: '110,240,150', blue: '110,190,255', ice: '196,238,255', orange: '255,150,70', pink: '255,140,190', violet: '176,130,255' }, GLOW = {}, STREAK = {}, STAR = {}, RAY = {}, EDGE = {};
      const glow = c0 => GLOW[c0] || (GLOW[c0] = (() => { const [k, q] = mk(64, 64), v = RGB[c0], gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${v},.95)`); gr.addColorStop(.35, `rgba(${v},.42)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); return k; })());
      const PUFF = {}, puff = v => PUFF[v] || (PUFF[v] = (() => { const [k, q] = mk(32, 32); for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, v); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.globalAlpha = .5; q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, 6.29); q.fill(); } return k; })());
      const streak = c0 => STREAK[c0] || (STREAK[c0] = (() => { const [k, q] = mk(48, 8), v = RGB[c0], gr = q.createLinearGradient(0, 0, 48, 0); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(.75, `rgba(${v},.85)`); gr.addColorStop(1, 'rgba(255,255,255,.95)'); q.fillStyle = gr; q.beginPath(); q.moveTo(0, 4); q.lineTo(42, 1); q.arc(44, 4, 3, -1.5, 1.5); q.lineTo(0, 4); q.fill(); return k; })());
      const star = c0 => STAR[c0] || (STAR[c0] = (() => { const [k, q] = mk(32, 32), v = RGB[c0]; q.translate(16, 16); for (const [r, w, a] of [[15, 3.6, .55], [13, 2, 1]]) { q.fillStyle = `rgba(${a === 1 ? '255,255,255' : v},${a})`; q.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, rr = i % 2 ? w : r; q.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } q.fill(); } return k; })());
      /* 돌아가는 빛살(한 장으로 구움, 바깥은 부드럽게 사라짐) */
      const rayCv = c0 => RAY[c0] || (RAY[c0] = (() => { const [k, q] = mk(512, 512, 1), v = RGB[c0], gr = q.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, `rgba(${v},.75)`); gr.addColorStop(.5, `rgba(${v},.28)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.translate(256, 256); for (let i = 0; i < 12; i++) { q.save(); q.rotate(i * Math.PI / 6); q.translate(-256, -256); q.beginPath(); q.moveTo(256, 256); q.lineTo(512, 226); q.lineTo(512, 286); q.fill(); q.restore(); } return k; })());
      /* 가장자리 빛 테(색마다 한 장) */
      const edgeCv = v => EDGE[v] || (EDGE[v] = (() => { const [k, q] = mk(284, 183, 1), gr = q.createRadialGradient(142, 92, 74, 142, 92, 172); gr.addColorStop(0, `rgba(${v},0)`); gr.addColorStop(1, `rgba(${v},1)`); q.fillStyle = gr; q.fillRect(0, 0, 284, 183); return k; })());
      const P = [], RI = [], GL = [], PO = [], pick1 = a => Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a, F = (q, px) => { q.font = `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif`; };
      const CONF = ['#ffd36b', '#8affa0', '#9ad0ff', '#ff9ab0', '#fff', '#c9a2ff'], LEAF = ['#8fd46a', '#6cc05a', '#cfe88a'];
      const put = o => { if (P.length < 420) P.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 0, r: 0, vr: 0, s: 3, life: .7, k: 'dot', a: 1 }, o)); };
      /* 뿌리기: 부채꼴(ang ± spread) */
      const burst = (x, y, n, o) => { o = o || {}; const sp = o.sp || 160, wide = o.spread == null ? Math.PI : o.spread; for (let i = 0; i < n; i++) { const a = (o.ang || 0) + (Math.random() * 2 - 1) * wide, v = sp * (.35 + Math.random() * .8); put({ k: o.k || 'streak', c: pick1(o.c || 'gold'), x: x + (Math.random() - .5) * (o.w || 0), y: y + (Math.random() - .5) * (o.h || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.lift || 0), g: o.g == null ? 260 : o.g, drag: o.drag == null ? 1.6 : o.drag, s: (o.s || 3) * (.7 + Math.random() * .6), life: (o.life || .6) * (.7 + Math.random() * .5), r: Math.random() * 6.28, vr: (Math.random() - .5) * 10, a: o.a || 1 }); } };
      const ring = (x, y, r, c0, w, life) => RI.push({ x, y, r, c: RGB[c0] || c0, w: w || 6, t: 0, life: life || .5 });
      const flare = (x, y, r, c0, life, a) => GL.push({ x, y, r, c: c0, t: 0, life: life || .4, a: a || 1 });
      const pop = (s, x, y, c0, px, o) => PO.push(Object.assign({ s, x, y, c: c0 || '#fff', px: px || 22, t: 0, life: 1, rise: 34 }, o));
      const confetti = (x, y, n, w, up) => { for (let i = 0; i < n; i++) put({ k: 'conf', c: CONF[i % 6], x: x + (Math.random() - .5) * (w || 300), y: y + (Math.random() - .5) * 90, vx: (Math.random() - .5) * 380, vy: -(up == null ? 170 : up) - Math.random() * 220, g: 330, drag: .9, life: 2 + Math.random() * .6, r: Math.random() * 6, vr: (Math.random() - .5) * 13, s: 4 + Math.random() * 3 }); };
      const firework = (x, y, c0) => { flare(x, y, 90, c0, .45); ring(x, y, 74, c0, 5, .5); burst(x, y, 26, { c: [c0, 'white'], sp: 210, g: 130, life: .9, drag: 1.9 }); burst(x, y, 8, { k: 'star', c: c0, sp: 120, g: 60, life: .9, s: 9 }); };
      const step = dt => { const go = (A, f) => { for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t >= p.life) A.splice(i, 1); else if (f) f(p); } };
        go(P, p => { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 4 + p.r) * p.sway : 0)) * dt; p.y += p.vy * dt; if (p.k !== 'streak') p.r += p.vr * dt; }); go(RI); go(GL); go(PO); };
      const drawP = (g, p) => { const u = p.t / p.life, a = Math.min(1, (1 - u) * 1.8) * p.a; g.globalAlpha = a;
        if (p.k === 'streak') { const v = Math.hypot(p.vx, p.vy), l = Math.min(44, 8 + v * .11); g.save(); g.translate(p.x, p.y); g.rotate(Math.atan2(p.vy, p.vx)); g.drawImage(streak(p.c), -l, -p.s * .8, l, p.s * 1.6); g.restore(); }
        else if (p.k === 'glow') { const s = p.s * (1 - u * .5); g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'star') { const s = p.s * (.6 + .4 * Math.sin(p.t * 14 + p.r)); g.drawImage(star(p.c), p.x - s, p.y - s, s * 2, s * 2); }
        else if (p.k === 'smoke') { const s = p.s * (1 + u * 1.8); g.globalAlpha = a * .8; g.drawImage(puff(p.c), p.x - s * 1.3, p.y - s * 1.3, s * 2.6, s * 2.6); }
        else if (p.k === 'ink') { g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.s * 1.25, p.s * .8, Math.atan2(p.vy, p.vx), 0, 6.29); g.fill(); }
        else if (p.k === 'snow') { g.strokeStyle = '#eaf8ff'; g.lineWidth = Math.max(1, p.s * .2); const s = p.s, ca = Math.cos(p.r), sa = Math.sin(p.r); g.beginPath(); for (let i = 0; i < 3; i++) { const an = p.r + i * Math.PI / 3, X = Math.cos(an) * s, Y = Math.sin(an) * s; g.moveTo(p.x - X, p.y - Y); g.lineTo(p.x + X, p.y + Y); } g.stroke(); }
        else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); const fl = p.k === 'chip' || p.k === 'shard' ? 1 : .25 + .75 * Math.abs(Math.cos(p.t * 6 + p.s)); g.scale(1, fl); g.fillStyle = p.c;
          if (p.k === 'conf') g.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); else if (p.k === 'paper') { g.fillRect(-p.s, -p.s * 1.25, p.s * 2, p.s * 2.5); g.fillStyle = '#a9b0be'; for (let i = 0; i < 3; i++) g.fillRect(-p.s * .65, -p.s * .8 + i * p.s * .55, p.s * (i === 2 ? .7 : 1.3), Math.max(1, p.s * .14)); }
          else if (p.k === 'leaf') { g.beginPath(); g.moveTo(-p.s, 0); g.quadraticCurveTo(0, -p.s * .8, p.s, 0); g.quadraticCurveTo(0, p.s * .8, -p.s, 0); g.fill(); }
          else if (p.k === 'shard') { g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(p.s * .8, p.s * .7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(-p.s, p.s * .5); g.lineTo(0, -p.s * 1.3); g.lineTo(-p.s * .1, p.s * .5); g.fill(); }
          else g.fillRect(-p.s, -p.s * .5, p.s * 2, p.s); g.restore(); } g.globalAlpha = 1; };
      const LIT = { streak: 1, glow: 1, star: 1 };
      /* 그리기: 빛은 더하기 합성, 나머지는 보통 합성 */
      const draw = g => { g.save(); g.lineCap = 'round'; for (const p of P) if (!LIT[p.k]) drawP(g, p);
        g.globalCompositeOperation = 'lighter'; for (const p of GL) { const u = p.t / p.life, s = p.r * (.6 + .5 * u); g.globalAlpha = (1 - u) * (1 - u) * p.a; g.drawImage(glow(p.c), p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; for (const p of P) if (LIT[p.k]) drawP(g, p); g.globalCompositeOperation = 'source-over';
        for (const p of RI) { const u = p.t / p.life, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(${p.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.6, p.w * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.25 + .75 * e), 0, 6.29); g.stroke(); } g.restore(); };
      const label = (g, s, x, y, px, col, lw) => { F(g, px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = lw || px * .26; g.strokeStyle = 'rgba(20,16,20,.94)'; g.strokeText(s, x, y); g.fillStyle = col; g.fillText(s, x, y); };
      const drawPop = g => { for (const p of PO) { const k = Math.min(1, p.t / .14), z = k < 1 ? .5 + .7 * k : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.save(); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.translate(p.x, p.y - p.t * p.rise); g.scale(z, z); label(g, p.s, 0, 0, p.px, p.c); g.restore(); } };
      const rays = (g, x, y, r, c0, a, rot) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.drawImage(rayCv(c0), -r, -r, r * 2, r * 2); g.restore(); };
      const edge = (g, v, a, W, H) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(edgeCv(v), 0, 0, W || 852, H || 548); g.globalAlpha = 1; };
      const spr = (g, kind, c0, x, y, s, a) => { g.globalAlpha = a == null ? 1 : a; g.drawImage(kind === 'star' ? star(c0) : glow(c0), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
      return { P, mk, put, burst, ring, flare, pop, confetti, firework, step, draw, drawPop, rays, edge, spr, label, streak, LEAF, CONF, RGB, clear: () => { P.length = RI.length = GL.length = PO.length = 0; } };
    })();
    /* ---- 여기까지 효과 층 ---- */
    /* ==== v12.5 효과: 던지는 바람 · 봉투 꼬리(바람 → 불꽃 → 금빛) · 함마다 빛기둥 · 접수 도장 · 구간 · 마지막 두 통 · 창구 직원 · 끝 장면 카드 ====
       함 색과 관계있는 빛 · 직원 반응은 모두 누른 뒤에만. 지금 봉투가 있는 네모는 오려 내고 그려서 새 봉투의 글자를 절대 덮지 않음. */
    const PR = Math.min(2, Math.max(1, k.R.getPixelRatio())), ABS = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;';
    const vigEl = h('div', { style: ABS + `z-index:1;background:radial-gradient(ellipse at 50% 56%,transparent 52%,${A.vig} 100%)` }), fcv = h('canvas', { class: 'mrx-cv', width: Math.round(852 * PR), height: Math.round(548 * PR), style: ABS + 'z-index:1' }), fg = fcv.getContext('2d'); fg.scale(PR, PR); fg.imageSmoothingQuality = 'low'; root.append(vigEl, fcv);
    const cssEl = h('style', { id: 'mrx-css' }, `.work.low:has(.mrx-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.mrx-cv) #lowfx{animation:none;opacity:.55}.work.low:has(.mrx-fin){box-shadow:none}.work.low:has(.mrx-fin) #lowfx{display:none}
.ms-ui .ms-brand small{font-size:11px;letter-spacing:0}.ms-ui .ms-bar i{transition:none}.ms-ui.mrx-end .ms-hud,.ms-ui.mrx-end .ms-arr,.ms-ui.mrx-end .mrx-heat{opacity:0;transition:opacity .16s;pointer-events:none}
.mrx-heat{position:absolute;left:18px;top:134px;padding:2px 11px 3px;border:2px solid #16203a;border-radius:999px;font:900 13px/1.4 "IBM Plex Sans KR","Malgun Gothic",sans-serif;white-space:nowrap;opacity:0;transform:scale(.8);transform-origin:0 50%;transition:opacity .14s,transform .14s}.mrx-heat.on{opacity:1;transform:none}.mrx-heat.l1{background:#dff3ff;color:#16406e}.mrx-heat.l2{background:#ffb05a;color:#5a1a08}.mrx-heat.l3{background:#ffe27a;color:#5a3a00}`);
    { const o = document.getElementById('mrx-css'); if (o) o.remove(); } document.head.append(cssEl); const heatEl = h('div', { class: 'mrx-heat' }); ui.append(heatEl);
    const FS = { t: 0, dt: 0, last: performance.now(), end: -1, won: false, kind: '', bad: null, hc: 0, ht: -9, lv: 0, best: 0, got: [0, 0, 0], col: [], er: [], pops: [], beat: 0, bp: 0, fl: 0, amb: [], fin: 0, card: null, sfx: {}, zt: 0, lt: 3, flash: 0, busy: 0, tl: [] };
    const rA = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)], N_ = v => Math.max(1, Math.round(v * (RM ? .4 : 1))), slide = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3), clip01 = v => Math.max(0, Math.min(1, v));
    const KF = px => `900 ${px}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`, KT = (q, s, x, y, px, col, al) => { q.font = KF(px); q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    /* 글자는 한 번 구워서 붙임 */
    const TXC = {}, TXT = (s, px, col, bg) => { const key = s + px + col + (bg || ''); if (TXC[key]) return TXC[key]; const [cn, q] = FXL.mk(4, 4, 1), z = PR * 1.2; q.font = KF(px); const w = Math.ceil(q.measureText(s).width + px * (bg ? 1.5 : .7)), hh = Math.ceil(px * 1.7); cn.width = Math.ceil(w * z); cn.height = Math.ceil(hh * z); q.setTransform(z, 0, 0, z, 0, 0); if (bg) { RRq(q, 1.5, 1.5, w - 3, hh - 3, hh * .32); q.fillStyle = bg; q.fill(); q.lineWidth = 2.4; q.strokeStyle = col; q.stroke(); KT(q, s, w / 2, hh / 2 + .5, px, col, 'center'); } else { q.font = KF(px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = px * .3; q.strokeStyle = 'rgba(20,18,30,.95)'; q.strokeText(s, w / 2, hh / 2); q.fillStyle = col; q.fillText(s, w / 2, hh / 2); } return TXC[key] = { cn, w, h: hh }; };
    const popT = (s, x, y, px, col, bg, o) => { if (FS.end >= 0) return; const p = Object.assign({ o: TXT(s, px, col, bg), x, y, t: 0, life: .55, rise: 16, k: '' }, o); if (p.k) FS.pops = FS.pops.filter(q => q.k !== p.k); FS.pops.push(p); };
    let nBuf = null; const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { if (!nBuf) { nBuf = actx.createBuffer(1, actx.sampleRate / 2, actx.sampleRate); const d = nBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nBuf; fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl).connect(g).connect(out()); s.start(t0); s.stop(t0 + sec + .02); } catch (e) {} };
    const pv = new T.Vector3(), pj = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x + 1) * 426, (1 - pv.y) * 274]; }, ppu = (x, y, z) => { pv.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); return 274 / Math.tan(cam.fov * Math.PI / 360) / -pv.z; };
    const DRGB = ['232,74,60', '246,182,44', '72,132,240'], DC = ['mr0', 'mr1', 'mr2'], DTXT = ['#a52a22', '#8a5a00', '#1f4aa8']; DC.forEach((v, i) => { FXL.RGB[v] = DRGB[i]; });
    /* 함마다 자리: 입구 앞 · 뒤 모서리 */
    const TP = TXS.map(x => { const [xl, y1] = pj(x - 1.86, TH, TZ + 1.2), [xr] = pj(x + 1.86, TH, TZ + 1.2), [cx, cy] = pj(x, .7, TZ), [, y0] = pj(x, TH, TZ - 1.24); return { xl, xr, y1, y0, cx, cy }; });
    const colT = DRGB.map(v => { const [cn, q] = FXL.mk(64, 128, 2), g1 = q.createLinearGradient(0, 0, 0, 128); g1.addColorStop(0, `rgba(${v},0)`); g1.addColorStop(.45, `rgba(${v},.42)`); g1.addColorStop(1, `rgba(${v},.95)`); q.fillStyle = g1; q.fillRect(0, 0, 64, 128); const g3a = q.createLinearGradient(0, 0, 0, 128); g3a.addColorStop(0, 'rgba(255,255,255,0)'); g3a.addColorStop(1, 'rgba(255,255,255,.5)'); q.fillStyle = g3a; for (const [x, w] of [[13, 2], [26, 4], [39, 3], [50, 1.5]]) for (const [m2, a2] of [[2.2, .22], [1.5, .3], [1, .4]]) { q.globalAlpha = a2; q.fillRect(x + w / 2 - w * m2 / 2, 0, w * m2, 128); } q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; const g2 = q.createLinearGradient(0, 0, 64, 0); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(.22, '#000'); g2.addColorStop(.78, '#000'); g2.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g2; q.fillRect(0, 0, 64, 128); return cn; });
    const column = (g, i, hh, a) => { const p = TP[i]; g.globalAlpha = Math.min(1, a); g.drawImage(colT[i], p.xl - 8, p.y1 - hh, p.xr - p.xl + 16, hh + 2); g.globalAlpha = 1; };
    const eRing = (x, y, r, rgb, w, life, delay) => { if (FS.er.length < 16) FS.er.push({ x, y, r, c: rgb, w, life, t: -(delay || 0) }); };

    /* ---------- 창구에서 기다리는 부서 직원 셋(전신 그림 그대로) ---------- */
    const CREW = [['08', '06', '10'], ['05', '04', '09'], ['02', '03', '07']], folk = [], SH = 3.0, SY = HY0 + .24;
    const staffCv = (id, hp, cb) => staffParts(id, hp, q => { const L0 = Math.min(q.u.x, q.l.x, q.r.x), w = Math.max(q.u.x + q.u.c.width, q.l.x + q.l.c.width, q.r.x + q.r.c.width) - L0, cn = document.createElement('canvas'); cn.width = w; cn.height = q.h + 2; const g = cn.getContext('2d'); for (const v of ['l', 'r', 'u']) g.drawImage(q[v].c, q[v].x - L0, q.h + q[v].y); cb(cn, -L0); });
    CREW.forEach((L, i) => { const id = TST && Array.isArray(TST.staff) && TST.staff[i] || any(L), x = HATCH[i], u = ppu(x, SY, -9.6), hp = Math.round(SH * u * PR), [px, py] = pj(x, SY, -9.6), o = { id, i, j: 0, jv: 0, s: null, px, py, hh: SH * u, u }; folk.push(o); const sh = K3.ao(1.5, .34, .6); sh.rotation.x = 0; sh.position.set(x, SY, -9.62); scene.add(sh); o.sh = sh;
      staffCv(id, hp, (cn, ax) => { const tx = new T.CanvasTexture(cn); tx.encoding = T.sRGBEncoding; tx.generateMipmaps = false; tx.minFilter = tx.magFilter = T.LinearFilter; own.push(tx); const m = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, alphaTest: .3, depthTest: false, depthWrite: false, toneMapped: false, color: lin([0xfff2e2, 0xc6d2ee, 0xffffff, 0xe2cdf4, 0xffffff][MDI]) })); own.push(m.material); m.center.set(ax / cn.width, 0); m.scale.set(cn.width / u / PR, cn.height / u / PR, 1); m.position.set(x, SY, -9.58); m.renderOrder = 3; scene.add(m); o.s = m; }); });
    const hop = (i, v) => { const o = folk[i]; if (o && o.j <= 0 && !RM) o.jv = v; };

    /* ---------- 던짐 ---------- */
    const L2N = [2, Math.ceil(need * .42), Math.ceil(need * .72)], LVC = [0x7f8aa6, 0x7fd4ff, 0xff8a2a, 0xffd23a], LVN = ['', '바람 손', '불꽃 손', '황금 손'];
    const fxSend = (i, ok) => { const el = arrows[i], p = [[248, 281], [426, 365], [602, 281]][i], e = cur.env.position, [x, y] = pj(e.x, e.y, e.z), a = Math.atan2(TP[i].cy - y, TP[i].cx - x);
      FXL.ring(p[0], p[1], 56, DC[i], 6, .3); FXL.burst(p[0], p[1], N_(4), { c: [DC[i], 'white'], sp: 170, life: .3, g: 0, s: 2.6 });
      for (let q = 0; q < N_(5); q++) { const w = rA(-1, 1), v = rA(420, 700); FXL.put({ k: 'streak', c: any(['white', DC[i], 'white']), x: x - Math.sin(a) * w * 74 + Math.cos(a) * 30, y: y + Math.cos(a) * w * 74 + Math.sin(a) * 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rA(2, 4), life: .24, drag: 1 }); }
      noise(.12, 'bandpass', 900, .05, 1.4, 0, 2600); buzz(8, .15);
      if (!ok) return; const now = FS.t, fast = now - FS.ht < 1.25; FS.ht = now; FS.hc = fast ? FS.hc + 1 : 1; FS.best = Math.max(FS.best, FS.hc); const lv = FS.hc >= L2N[2] ? 3 : FS.hc >= L2N[1] ? 2 : FS.hc >= L2N[0] ? 1 : 0; if (lv > FS.lv) heatUp(lv); FS.lv = lv; heatEl.className = 'mrx-heat' + (lv ? ' on l' + lv : ''); if (lv) heatEl.textContent = `${LVN[lv]} · 연속 ${FS.hc}통`; };
    const heatUp = lv => { for (const s of [-1, 1]) { const [x, y] = pj(s * 2.3, 4.8, -4.45); FXL.ring(x, y, 34, ['', 'blue', 'orange', 'gold'][lv], 5, .4); FXL.burst(x, y, N_(3 + lv * 2), { k: lv === 3 ? 'star' : 'streak', c: [['white'], ['blue', 'white'], ['orange', 'red'], ['gold', 'white']][lv], ang: -1.57, spread: .8, sp: 120 + lv * 30, g: 200, life: .5, s: lv === 3 ? 7 : 3 }); } if (lv > 1) for (let q = 0; q < lv; q++) tone(520 + lv * 90 + q * 160, .07, 'triangle', .035, q * .05); };
    /* 남은 통수: 1/3 · 2/3 구간과 마지막 두 통 */
    const Z1 = Math.round(need / 3), Z2 = Z1 * 2;
    const fxCount = () => { for (const p of FS.pops) if (p.k === 'zone') p.life = Math.min(p.life, p.t + .15); const lf = need - n, big = (s, bg, col) => popT(s, 410, 44, 21, col || '#fff', bg, { life: 1.05, rise: 6, k: 'zone' });
      if (lf <= 2 && lf > 0) { FS.fin = 3 - lf; FS.beat = 0; big(lf === 2 ? '마지막 두 통!' : '마지막 한 통!', '#a8281e', '#ffe9b0'); }
      else if (n === Z1 || n === Z2) { FS.zt = .9; big(`좋아요, ${lf}통 남았어요!`, n === Z1 ? '#1f5a48' : '#7a3aa0'); if (!RM) { FXL.firework(278, 62, n === Z1 ? 'green' : 'pink'); FXL.firework(540, 40, n === Z1 ? 'gold' : 'violet'); } FXL.confetti(410, 24, N_(12), 260, 10); for (let q = 0; q < 3; q++) { hop(q, 3.1 + q * .2); eRing(TP[q].cx, TP[q].y1 - 24, 124, '255,226,130', 6, .6, q * .07); } [523, 659, 784, 1047].forEach((f, q) => tone(f, .09, 'triangle', .035, q * .055)); } };

    /* ---------- 들어감 ---------- */
    const YAY = ['고마워요!', '왔다!', '받았어요!', '최고!'];
    const fxLand = f => { const i = f.i, p = TP[i], lv = FS.lv; FS.got[i]++; for (const e of trays[i].stack) { if (e === f.env) break; e.children.forEach((o, j) => { if (j > 1) o.visible = false; }); } FS.col.push({ i, t: 0, life: .42 + lv * .04, h: i === 1 ? 92 : 190 + lv * 22 }); eRing(p.cx, p.y1 - 24, 126, DRGB[i], 8, .42); eRing(p.cx, p.y1 - 22, 96, '255,255,255', 5, .32, .05); if (lv > 1) eRing(p.cx, p.y1 - 26, 138, lv === 3 ? '255,214,90' : '255,140,60', 5, .5, .08); FXL.flare(p.cx, p.cy, 74, DC[i], .26, .8);
      FXL.burst(p.cx, p.cy - 6, N_(6 + lv), { k: 'conf', c: ['#ffffff', MAIL_DEPT[i].soft, '#fff3c8', MAIL_DEPT[i].col], ang: -1.57, spread: 1.15, sp: 230, lift: 60, g: 520, drag: 1.2, life: .8, s: 3.6, w: 90 }); FXL.burst(p.cx, p.cy, N_(5 + lv), { c: [DC[i], 'white', lv > 1 ? 'orange' : 'white'], ang: -1.57, spread: 1.3, sp: 280, g: 380, life: .45, s: 3.2, w: 120 }); if (lv === 3) FXL.burst(p.cx, p.cy - 10, N_(5), { k: 'star', c: ['gold', 'white'], ang: -1.57, spread: 1.4, sp: 210, g: 180, life: .7, s: 9 });
      popT(`${MAIL_DEPT[i].name} 접수!`, p.cx, 424, 19, '#fff', DTXT[i], { k: 'st' + i }); hop(i, 2.7); const o = folk[i]; if (o) { FXL.burst(o.px, o.py - o.hh * .55, N_(2), { k: 'star', c: ['gold', 'white'], sp: 80, g: 0, life: .5, s: 6 }); if (!FS.fin && FS.busy <= 0 && n !== Z1 && n !== Z2 && Math.random() < .5) { FS.busy = 1; popT(any(YAY), o.px, 15, 12.5, '#2a2630', '#fffdf6', { life: .75, rise: 3, k: 'yay' }); } } if (lv > 1) tone(1040 + FS.hc * 40, .06, 'sine', .03, .06); buzz(14, .3); };

    /* ---------- 끝 장면 ---------- */
    const bossI = {}; for (const f of ['angry', 'shock', 'smug']) { bossI[f] = new Image(); bossI[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const CSC = Math.max(1.6, PR), face = (q, f, x, y, s) => { BXq(q, x - 3, y - 3, s + 6, s + 24, '#16203a'); BXq(q, x, y, s, s, '#dfe6f4'); const im = bossI[f]; if (im && im.complete && im.naturalWidth) { q.imageSmoothingQuality = 'high'; q.drawImage(im, x, y, s, s); } KT(q, '지부장', x + s / 2, y + s + 10.5, 12.5, '#F2BB66', 'center'); };
    const bub = (q, x, y, w, hh, L) => { q.fillStyle = '#fff'; q.strokeStyle = '#16203a'; q.lineWidth = 2; RRq(q, x, y, w, hh, 10); q.fill(); q.stroke(); q.beginPath(); q.moveTo(x + 1, y + 16); q.lineTo(x - 9, y + 24); q.lineTo(x + 1, y + 32); q.fill(); q.stroke(); BXq(q, x, y + 17.5, 3, 13, '#fff'); L.forEach((s, i) => KT(q, s, x + 12, y + hh / 2 + (i - (L.length - 1) / 2) * 20 + .5, 14, '#16203a')); };
    const paper = (w, hh, ln) => { const [cn, q] = FXL.mk(w + 8, hh + 10, CSC); q.fillStyle = 'rgba(0,0,0,.42)'; RRq(q, 6, 8, w, hh, 14); q.fill(); RRq(q, 2, 2, w - 2, hh - 2, 14); q.fillStyle = '#fffaf0'; q.fill(); q.lineWidth = 4; q.strokeStyle = ln || '#16203a'; q.stroke(); return [cn, q]; };
    const head = (q, w, s, bg) => { q.save(); RRq(q, 4, 4, w - 6, 200, 12); q.clip(); BXq(q, 0, 0, w, 44, bg); BXq(q, 0, 41, w, 4, 'rgba(0,0,0,.25)'); q.restore(); KT(q, s, w / 2, 24, 20, '#fff', 'center'); };
    const envIco = (q, x, y, w, st, col) => { const hh = w * .66; RRq(q, x, y, w, hh, 3); q.fillStyle = st ? '#f2e8d2' : '#fff'; q.fill(); q.lineWidth = 2; q.strokeStyle = st ? '#8a7f70' : '#2c3c6e'; q.stroke(); q.beginPath(); q.moveTo(x + 2, y + 2); q.lineTo(x + w / 2, y + hh * .58); q.lineTo(x + w - 2, y + 2); q.stroke(); if (col) BXq(q, x + 3, y + hh - 6, w - 6, 3.4, col); };
    /* 함 그림(비교 카드): 앞면 + 안쪽 + 이름 */
    const miniTray = (q, i, x, y, w) => { const D = MAIL_DEPT[i], hh = w * .56; q.fillStyle = D.dark; q.beginPath(); q.moveTo(x + w * .12, y); q.lineTo(x + w * .88, y); q.lineTo(x + w, y + hh * .5); q.lineTo(x, y + hh * .5); q.closePath(); q.fill(); q.lineWidth = 2.4; q.strokeStyle = '#16203a'; q.stroke(); RRq(q, x, y + hh * .42, w, hh * .58, 5); q.fillStyle = D.col; q.fill(); q.stroke(); RRq(q, x + w * .2, y + hh * .5, w * .6, hh * .4, 4); q.fillStyle = '#f4ecd8'; q.fill(); KT(q, D.name, x + w / 2, y + hh * .71, 14, '#2a2630', 'center'); };
    const badge = (q, x, y, r, ok) => { q.beginPath(); q.arc(x, y, r, 0, 7); q.fillStyle = ok ? '#2f9a5b' : '#c8302a'; q.fill(); q.lineWidth = 2.4; q.strokeStyle = '#fff'; q.stroke(); q.lineWidth = r * .32; q.lineCap = 'round'; q.beginPath(); if (ok) q.arc(x, y, r * .48, 0, 7); else { const a = r * .4; q.moveTo(x - a, y - a); q.lineTo(x + a, y + a); q.moveTo(x + a, y - a); q.lineTo(x - a, y + a); } q.stroke(); };
    /* 우편 이름의 어느 낱말이 부서를 알려 주는지 */
    const WHY = { ADMIN_HR_001: ['인사', '직원 인사'], ADMIN_PAY_001: ['급여', '월급 계산'], ADMIN_LEAVE_001: ['휴가', '휴가 처리'], ADMIN_BUY_001: ['비품', '비품 구매'], ADMIN_TIME_001: ['출퇴근', '근무 기록'], ADMIN_WELF_001: ['직원복지', '직원 복지'], ADMIN_ID_001: ['사원증', '사원증 발급'], ADMIN_NEW_001: ['입사', '입사 처리'], ADMIN_FAC_001: ['시설', '사무실 관리'], ADMIN_CAR_001: ['차량', '회사 차 관리'], ADMIN_STOCK_001: ['사무용품', '용품 재고'], ADMIN_RET_001: ['퇴직', '퇴직 처리'],
      SALES_CONTRACT_001: ['거래', '거래처 계약'], SALES_QUOTE_001: ['견적', '제품 견적'], SALES_MONTH_001: ['매출', '매출 관리'], SALES_CRM_001: ['고객', '고객 관리'], SALES_VISIT_001: ['거래처', '거래처 방문'], SALES_PROP_001: ['영업', '영업 제안'], SALES_ORDER_001: ['주문', '제품 주문'], SALES_PERF_001: ['판매', '판매 실적'], SALES_LEAD_001: ['고객', '새 고객 찾기'], SALES_MEET_001: ['거래처', '거래처 미팅'], SALES_CAT_001: ['카탈로그', '제품 소개'], SALES_SHIP_001: ['납품', '물건 납품'],
      DEV_REQ_001: ['프로그램', '프로그램 개발'], DEV_BUG_001: ['버그', '버그 수정'], DEV_SRV_001: ['서버', '서버 점검'], DEV_ARCH_001: ['시스템', '시스템 설계'], DEV_DB_001: ['데이터', '데이터 관리'], DEV_UPD_001: ['소프트웨어', '프로그램 관리'], DEV_TEST_001: ['테스트', '프로그램 시험'], DEV_SEC_001: ['보안', '보안 점검'], DEV_API_001: ['API', '프로그램 연결'], DEV_PLAN_001: ['개발', '개발 일정'], DEV_DEPLOY_001: ['프로그램', '프로그램 배포'], DEV_REVIEW_001: ['기술', '기술 검토'],
      ADMIN_J1: ['휴가', '휴가 처리'], ADMIN_J2: ['재고', '용품 재고'], ADMIN_J3: ['사원증', '사원증 발급'], ADMIN_J4: ['식대', '식대 정산'], ADMIN_J5: ['토너', '비품 교체'], SALES_J1: ['거래', '거래처 계약'], SALES_J2: ['고객', '고객 응대'], SALES_J3: ['매출', '매출 관리'], SALES_J4: ['견적', '제품 견적'], SALES_J5: ['거래처', '거래처 미팅'], DEV_J1: ['버그', '버그 수정'], DEV_J2: ['서버', '서버 관리'], DEV_J3: ['오류', '오류 수정'], DEV_J4: ['오류', '오류 수정'], DEV_J5: ['기능', '기능 개발'] };
    const FC = { x: 188, y: 10, w: 476, ex: 18, ey: 58, ew: 246 }, DR = { ADMIN: 0, SALES: 1, DEVELOPMENT: 2 };
    const failCard = b => { const doc = b.doc, d = doc.department, D = MAIL_DEPT, [cn, q] = paper(FC.w, 324, '#7a1f18'), wy = WHY[doc.id] || [doc.category, D[d].name + ' 업무']; head(q, FC.w, `이 우편은 ${D[d].name}팀 거예요!`, '#b8382c');
      const F = mailFace(doc, b.vk, b.sp, true, b.no), eh = FC.ew * MAIL_EH / MAIL_EW; q.imageSmoothingQuality = 'high'; q.fillStyle = 'rgba(40,24,10,.35)'; RRq(q, FC.ex + 4, FC.ey + 6, FC.ew, eh, 6); q.fill(); q.drawImage(F, FC.ex, FC.ey, FC.ew, eh);
      /* 이름(낱말 강조) + 까닭 */
      const nm = doc.documentName, bx = 280, bw = 180; let L = [nm], px = 20; const fit = () => { q.font = KF(px); return Math.max(...L.map(s => q.measureText(s).width)); }; while (fit() > bw && px > 16) px--; if (fit() > bw) { const w = nm.split(' '); if (w.length > 1) { let best = 1, bm = 99; for (let i = 1; i < w.length; i++) { const m = Math.max(w.slice(0, i).join(' ').length, w.slice(i).join(' ').length); if (m < bm) { bm = m; best = i; } } L = [w.slice(0, best).join(' '), w.slice(best).join(' ')]; } px = 18; while (fit() > bw && px > 12) px--; }
      const y0 = L.length > 1 ? 74 : 84; L.forEach((s, i) => { const y = y0 + i * 25, at = s.indexOf(wy[0]); q.font = KF(px); if (at >= 0) { const x0 = bx + q.measureText(s.slice(0, at)).width, w = q.measureText(wy[0]).width; RRq(q, x0 - 3, y - px * .72, w + 6, px * 1.44, 5); q.fillStyle = D[d].soft; q.fill(); BXq(q, x0 - 1, y + px * .64, w + 2, 3, D[d].col); } KT(q, s, bx, y, px, '#26232b'); });
      KT(q, `‘${wy[0]}’${josa(wy[0] === 'API' ? '이' : wy[0], '이', '가')} 적혀 있죠?`, bx, 134, 14.5, '#5a5048'); KT(q, `${wy[1]}${josa(wy[1], '은', '는')}`, bx, 164, 16, '#26232b'); KT(q, `${D[d].name}팀이 맡아요.`, bx, 187, 18, DTXT[d]);
      face(q, b.to === d ? 'shock' : 'angry', 22, 238, 56); bub(q, 94, 240, 152, 56, any([['우편 이름은 읽고', '던진 건가?'], [`${D[b.to].name}팀에서 전화 왔네.`, '자기네 게 아니래!']]));
      miniTray(q, b.to, 270, 246, 74); miniTray(q, d, 382, 246, 74); q.strokeStyle = q.fillStyle = '#2f9a5b'; q.lineWidth = 4; q.lineCap = 'round'; q.beginPath(); q.moveTo(352, 270); q.lineTo(366, 270); q.stroke(); q.beginPath(); q.moveTo(376, 270); q.lineTo(365, 263); q.lineTo(365, 277); q.fill(); KT(q, '넣은 함', 307, 304, 13, '#c8302a', 'center'); KT(q, '맞는 함', 419, 304, 13, '#23804a', 'center'); return cn; };
    const timeCard = () => { const lf = need - n, [cn, q] = paper(FC.w, 300, '#1c2a52'); head(q, FC.w, '시간이 다 됐어요!', '#2c3c6e'); KT(q, '남은 우편', 34, 82, 17, '#5a5048'); KT(q, `${lf}통`, 32, 122, 46, '#c8302a'); KT(q, `${need}통 중 ${n}통 분류`, 34, 164, 14, '#5a5048');
      const W6 = need > 9 ? 6 : 5, w = 44; for (let i = 0; i < need; i++) { const x = 172 + i % W6 * 48, y = 66 + Math.floor(i / W6) * 42; envIco(q, x, y, w - 4, i < n); if (i < n) badge(q, x + 33, y + 24, 8, true); }
      KT(q, n >= need / 2 ? '이름의 낱말 하나만 보면 더 빨라져요.' : '급여 · 고객 · 서버처럼 눈에 띄는 낱말부터!', 172, 166, 13.5, '#2c3c6e'); face(q, 'shock', 26, 198, 60); bub(q, 104, 204, 346, 56, lf <= 2 ? ['코앞에서 멈추다니!', `${lf}통은 자네가 직접 배달하게.`] : lf >= need / 2 ? ['우편이 산더미로 남았군.', '손보다 눈이 빨라야지!'] : ['반은 넘겼는데 아깝군.', '손보다 눈이 빨라야지!']); return cn; };
    /* 성공 카드: 복도에서 배달 수레가 떠남 */
    const WC = { x: 116, y: 40, w: 620, h: 292, sx: 14, sy: 52, sw: 592, sh: 150 };
    const winCard = () => { const [cn, q] = paper(WC.w, WC.h, '#8a5a10'); KT(q, '우편 배달 출발!', WC.w / 2, 28, 24, '#b8402f', 'center'); [0, 1, 2].forEach(i => { for (const s of [-1, 1]) envIco(q, WC.w / 2 + s * (128 + i * 40) - 14, 18, 28, 1, MAIL_DEPT[s < 0 ? 2 - i : i].col); });
      q.save(); RRq(q, WC.sx, WC.sy, WC.sw, WC.sh, 9); q.clip(); q.translate(WC.sx, WC.sy); lobbyArt(q, WC.sw, WC.sh, MDI, [.09, .33, .66, .92]); q.restore(); face(q, 'smug', 22, 212, 54);
      bub(q, 94, 216, 214, 56, FS.best >= L2N[2] ? ['벌써 다 나눴어?', '손이 안 보이더군!'] : any([['한 통도 안 틀렸군.', '우편실을 맡겨도 되겠어.'], ['깔끔하군, 깔끔해.', '이 맛에 우편을 쓰지.']])); KT(q, `우편 ${need}통, 모두 제자리로`, 326, 230, 16, '#26232b'); KT(q, `가장 길게 이어 넣기 ${FS.best}통`, 326, 256, 14, '#8a5a10'); return cn; };
    const cartCv = () => { const [cn, q] = FXL.mk(210, 120, CSC); ELq(q, 104, 112, 92, 7, 'rgba(0,0,0,.32)'); for (const x of [40, 164]) { ELq(q, x, 98, 15, 15, '#16203a'); ELq(q, x, 98, 7, 7, '#cfd6e4'); } RRq(q, 10, 62, 186, 32, 9); q.fillStyle = LGq(q, 62, 94, '#ffffff', '#c9d3e4'); q.fill(); q.lineWidth = 3; q.strokeStyle = '#16203a'; q.stroke(); BXq(q, 12, 80, 182, 6, '#F2BB66'); RRq(q, 160, 30, 38, 46, 8); q.fillStyle = '#fff'; q.fill(); q.stroke(); RRq(q, 166, 37, 27, 22, 5); q.fillStyle = '#1b2c50'; q.fill(); for (const x of [174, 185]) ELq(q, x, 46, 2.6, 3.6, '#8af4ff'); q.strokeStyle = '#8af4ff'; q.lineWidth = 2; q.beginPath(); q.arc(179.5, 50, 4, .4, 2.7); q.stroke(); q.strokeStyle = '#16203a'; q.lineWidth = 3; q.beginPath(); q.moveTo(168, 30); q.lineTo(168, 8); q.stroke(); q.fillStyle = '#c8302a'; q.beginPath(); q.moveTo(168, 7); q.lineTo(138, 13); q.lineTo(168, 21); q.fill(); GLq(q, 198, 74, 12, '255,240,160', 1); return cn; };
    const crateCv = i => { const [cn, q] = FXL.mk(50, 56, CSC), D = MAIL_DEPT[i]; for (const [x, y, r] of [[8, 9, -.12], [15, 4, .08], [21, 10, .18]]) { q.save(); q.translate(x + 10, y + 12); q.rotate(r); envIco(q, -11, -11, 24, 1, D.col); q.restore(); } RRq(q, 3, 24, 44, 29, 5); q.fillStyle = D.col; q.fill(); q.lineWidth = 2.6; q.strokeStyle = '#16203a'; q.stroke(); RRq(q, 9, 31, 32, 16, 4); q.fillStyle = '#f4ecd8'; q.fill(); KT(q, D.name, 25, 39.5, 12, '#2a2630', 'center'); return cn; };
    const fxEnd = (win, kind, why) => { if (FS.end >= 0) return; FS.end = 0; FS.won = win; FS.kind = kind; FS.fin = 0; FS.pops.length = 0; ui.classList.add('mrx-end'); for (const e of [...arrows, heatEl, ui.querySelector('.ms-hud')]) if (e) e.style.opacity = 0; fcv.classList.add('mrx-fin'); toast.className = 'ms-toast'; toastT = 0; window.__mailroomLast = { st: win ? 'won' : 'fail', map: MDI, why, t: +FS.t.toFixed(2), n, relax: !!c.relax, best: FS.best }; };
    const fxBad = f => { const D = MAIL_DEPT, b = FS.bad, nm = b.doc.documentName, p = TP[f.i]; fxEnd(false, 'wrong', `「${nm}」${josa(nm, '은', '는')} ${D[f.right].name}팀 서류입니다.\n${D[f.i].name}팀 함에 넣었습니다.`); FS.to = f.i; FS.ok = f.right; FS.benv = f.env; FS.card = failCard(b); FXL.flare(p.cx, p.cy, 130, 'red', .4); FXL.ring(p.cx, p.cy, 96, 'red', 9, .45); FXL.burst(p.cx, p.cy, N_(20), { c: ['red', 'orange'], ang: -1.57, spread: 1.5, sp: 330, g: 420, life: .6, s: 4 }); FXL.burst(p.cx, p.cy, N_(10), { k: 'paper', c: ['#fff', '#f6c9c0'], sp: 240, lift: 120, g: 400, life: 1.1, s: 4 }); noise(.16, 'lowpass', 460, .13, .8); buzz([50, 40, 90], .6); };
    /* 시간이 다 되는 순간(남은 .06초): 아직 우편이 남아 있을 때만 */
    const timeOut = () => { if (over || lock || c.over || FS.end >= 0 || c.limit - c.elapsed() > 60) return; lock = true; c.pause(true); setLed('err'); rollT = 0; const lf = need - n; fxEnd(false, 'time', `시간이 다 됐습니다!\n우편 ${lf}통이 남았습니다.`); FS.card = timeCard(); tone(392, .16, 'triangle', .06); tone(294, .3, 'triangle', .06, .16); buzz([50, 40, 80], .5); c.after(2650, () => { keepShot(); c.fail(`시간이 다 됐습니다!\n우편 ${lf}통이 남았습니다.`); }); };
    const fxWin = () => { fxEnd(true, 'win', `우편 ${need}통을 모두 분류했습니다!`); FS.card = winCard(); FS.cart = cartCv(); FS.crate = [0, 1, 2].map(crateCv); folk.forEach((o, i) => { hop(i, 3.3); staffCv(o.id, Math.round(116 * CSC), (cn, ax) => { o.big = cn; o.ax = ax; }); }); for (let i = 0; i < 3; i++) { const p = TP[i]; eRing(p.cx, p.y1 - 20, 170, DRGB[i], 9, .7, i * .09); FXL.burst(p.cx, p.cy, N_(12), { k: 'star', c: ['gold', 'white'], ang: -1.57, spread: 1, sp: 260, g: 160, life: .9, s: 9 }); } if (!RM) { FXL.confetti(150, 380, 24, 200, 260); FXL.confetti(702, 380, 24, 200, 260); } noise(.35, 'highpass', 1800, .06, .7, 0, 500); [523, 659, 784, 1047].forEach((f, q) => tone(f, .14, 'triangle', .05, q * .08)); buzz([30, 40, 30], .4); };
    const keepShot = () => { try { k.render(); fg.save(); fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'destination-over'; fg.drawImage(k.R.domElement, 0, 0, fcv.width, fcv.height); fg.restore(); } catch (e) {} };
    c.cleanup(() => { FXL.clear(); cssEl.remove(); FS.pops.length = 0; });
    for (let i = 0; i < (RM ? 0 : 8); i++) FS.amb.push({ x: rA(0, 852), y: rA(130, 520), s: rA(.6, 1.4), p: rA(0, 6.3), c: any(A.mote) });

    /* ---------- 매 프레임: 그리기 전(3D) ---------- */
    const cA = new T.Color(), cB = new T.Color();
    k.R.shadowMap.autoUpdate = false; let shN = 0;   /* 그림자는 두 번에 한 번만 다시 계산(그만큼 효과에 씀) */
    const fx3d = () => { k.R.shadowMap.needsUpdate = !(shN++ & 1); const now = performance.now(), dt = Math.min(.1, Math.max(0, (now - FS.last) / 1000)); FS.last = now; FS.dt = dt; FS.t += dt; if (FS.end >= 0) FS.end += dt; if (FS.lv && FS.end < 0 && FS.t - FS.ht > 1.25) { FS.lv = 0; FS.hc = 0; heatEl.className = 'mrx-heat'; }
      const lv = FS.end < 0 ? FS.lv : 0, hx = FS.won ? 0x6be08a : FS.end >= 0 ? 0xff4a3a : FS.fin ? 0xff5a3a : LVC[lv], bl = FS.fin || FS.end >= 0 && !FS.won ? .55 + .45 * Math.sin(FS.t * 14) : lv ? .75 + .25 * Math.sin(FS.t * (6 + lv * 4)) : 0;
      railM.color.setHex(FS.fin && !lv ? 0xff9a5a : LVC[lv]); if (FS.end < 0) railT.offset.y += dt * (.5 + lv * .75 + (rollT > 0 ? 1.4 : 0)); cB.setHex(0x39404f); cA.setHex(hx); barM.color.copy(cB).lerp(cA, FS.won ? 1 : bl); beaconM.forEach((q, i) => { const v = FS.won ? 1 : FS.fin ? .5 + .5 * Math.sin(FS.t * 14 + i * 3.1) : bl; q.m.color.copy(cB).lerp(cA, v); q.g.material.color.setHex(hx); q.g.material.opacity = v * .6; });
      if (wxM) { const o = wxM.map.offset; o.y += dt * [.1, 1.5, .16, 0, .1][MDI]; o.x += dt * [.05, .06, .03, 0, .05][MDI]; if (o.y > 1) o.y -= 1; } if (MDI === 1 && !RM) { FS.lt -= dt; if (FS.lt <= 0) { FS.lt = rA(4, 7); FS.flash = 1; noise(.7, 'lowpass', 150, .05, .7, .25); } FS.flash = Math.max(0, FS.flash - dt * 3); } if (MDI === 1) winMat.color.setScalar(.8 + .2 * FS.flash * (FS.flash > .4 && FS.flash < .6 ? .3 : 1)); if (signM) signM.opacity = RM ? 1 : Math.sin(FS.t * 2.3) > .96 || Math.sin(FS.t * 5.1 + 1) > .985 ? .35 : 1;
      if (FS.benv && FS.end > .64) { FS.benv.visible = false; FS.benv = null; } if (FS.kind === 'time' && FS.end > .4 && cur) cur.env.visible = false;
      for (const o of folk) if (o.s) { if (FS.won && FS.end > .72) { o.s.visible = o.sh.visible = false; continue; } if (o.jv || o.j > 0) { o.j += o.jv * dt; o.jv -= 17 * dt; if (o.j <= 0) { o.j = 0; o.jv = 0; if (FS.won && FS.end < 1.4) o.jv = RM ? 0 : 2.6; } } o.s.position.y = SY + o.j; } };

    /* ---------- 매 프레임: 그린 뒤(캔버스) ---------- */
    const EQ = [[-1, -1], [1, -1], [1, 1], [-1, 1]], hole = (g, env) => { env.updateMatrixWorld(true); g.beginPath(); g.rect(-20, -20, 892, 588); EQ.forEach(([a, b], i) => { pv.set(a * EW / 2, b * EH / 2, ED / 2).applyMatrix4(env.matrixWorld).project(cam); g[i ? 'lineTo' : 'moveTo']((pv.x + 1) * 426, (1 - pv.y) * 274); }); g.closePath(); g.clip('evenodd'); };
    /* 봉투 꼬리: 지나온 자리를 잇는 띠(바람 = 함 색과 흰 줄, 불꽃 = 주황, 금빛 = 금색과 별). 봉투 뒤에 그리고, 들어간 뒤 .26초 동안 함 쪽으로 빨려 들어감 */
    const TAIL = ['255,255,255', '206,238,255', '255,122,30', '255,204,60'], ribbon = (g, P, w, off, col) => { const m = P.length, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(m - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; return [-dy / d, dx / d]; }); g.fillStyle = col; g.beginPath(); for (let i = 0; i < m; i++) { const v = off * (.4 + .6 * i / m) - w * i / m / 2; g[i ? 'lineTo' : 'moveTo'](P[i][0] + N[i][0] * v, P[i][1] + N[i][1] * v); } for (let i = m - 1; i >= 0; i--) { const v = off * (.4 + .6 * i / m) + w * i / m / 2; g.lineTo(P[i][0] + N[i][0] * v, P[i][1] + N[i][1] * v); } g.fill(); };
    const tails = (g, dt) => { for (const f of fly) { const e = f.env.position, [x, y] = pj(e.x, e.y, e.z), q = f.tl || (FS.tl.push(f.tl = { i: f.i, lv: f.ok ? FS.lv : 0, P: [] }), f.tl), lv = q.lv; q.P.push([x, y, FS.t]);
        q.pt = (q.pt || 0) - dt; if (q.pt <= 0) { q.pt = .05; FXL.put({ k: 'conf', c: any(['#fff', MAIL_DEPT[f.i].soft]), x: x + rA(-34, 34), y: y + rA(-14, 14), vx: rA(-60, 60), vy: rA(-60, 20), g: 260, drag: 1.5, life: .6, s: rA(2.4, 4), r: rA(0, 6), vr: rA(-9, 9) }); if (lv === 2) for (let n1 = 0; n1 < N_(3); n1++) FXL.put({ k: 'glow', c: any(['orange', 'red', 'gold']), x: x + rA(-34, 34), y: y + rA(-14, 14), vx: rA(-30, 30), vy: rA(-80, -10), life: .42, s: rA(12, 21), a: .9 }); if (lv === 3) for (let n1 = 0; n1 < N_(2); n1++) FXL.put({ k: 'star', c: any(['gold', 'white']), x: x + rA(-36, 36), y: y + rA(-18, 18), vx: rA(-40, 40), vy: rA(-20, 60), g: 90, life: .65, s: rA(7, 13) }); } }
      for (let n1 = FS.tl.length - 1; n1 >= 0; n1--) { const q = FS.tl[n1], f = fly.find(v => v.tl === q); while (q.P.length && FS.t - q.P[0][2] > .26) q.P.shift(); if (!q.P.length) { FS.tl.splice(n1, 1); continue; } if (q.P.length < 3) continue; g.save(); if (f) hole(g, f.env); const lv = q.lv; ribbon(g, q.P, 92 + lv * 8, 0, `rgba(${DRGB[q.i]},.42)`); ribbon(g, q.P, 52 + lv * 7, 0, `rgba(${TAIL[lv]},${lv > 1 ? .72 : .5})`); if (lv > 1) ribbon(g, q.P, 26, 0, lv === 2 ? 'rgba(255,214,90,.85)' : 'rgba(255,248,205,.9)'); for (const off of [-40, -23, 19, 37]) ribbon(g, q.P, 4.5, off, 'rgba(255,255,255,.8)'); g.restore(); } };
    const fxDraw = () => { const dt = FS.dt, g = fg, E1 = FS.end; g.clearRect(0, 0, 852, 548); FS.busy = Math.max(0, FS.busy - dt); FS.zt = Math.max(0, FS.zt - dt);
      g.save(); if (cur && cur.env.visible && cur.st !== 'bad') hole(g, cur.env);
      if (FS.fin && E1 < 0) { FS.beat -= dt; if (FS.beat <= 0) { FS.beat = .62; FS.bp = 1; tone(66, .1, 'sine', .07); tone(58, .12, 'sine', .055, .13); } FS.bp = Math.max(0, FS.bp - dt * 2.2); FXL.edge(g, '220,60,20', RM ? .2 : .14 + .26 * FS.bp); }
      if (FS.zt > 0) FXL.edge(g, '255,220,120', FS.zt * .2);
      g.globalCompositeOperation = 'lighter'; for (const a of FS.amb) { a.p += dt; a.y -= 8 * a.s * dt; a.x += Math.sin(a.p * .7 + a.s * 9) * 9 * dt; if (a.y < 120) { a.y = 530; a.x = rA(0, 852); } FXL.spr(g, 'glow', a.c, a.x, a.y, 3 + a.s * 3, .28 + .26 * Math.sin(a.p * 1.6)); } g.globalCompositeOperation = 'source-over';
      /* 경광등 위 불꽃 · 금빛 */
      if (E1 < 0 && FS.lv > 1 && !RM) { FS.fl -= dt; if (FS.fl <= 0) { FS.fl = FS.lv === 2 ? .07 : .1; for (const s of [-1, 1]) { const [x, y] = pj(s * 2.3, 4.72, -4.45); FXL.put(FS.lv === 2 ? { k: 'glow', c: any(['orange', 'red', 'gold']), x: x + rA(-7, 7), y, vx: rA(-10, 10), vy: rA(-90, -50), life: .42, s: rA(9, 15), a: .85 } : { k: any(['star', 'glow']), c: any(['gold', 'white']), x: x + rA(-9, 9), y, vx: rA(-36, 36), vy: rA(-110, -50), g: 70, life: .55, s: rA(5, 9) }); } } }
      tails(g, dt);
      if (E1 >= 0 && FS.won) { g.globalAlpha = Math.min(.42, E1 * .9); g.fillStyle = '#140e22'; g.fillRect(0, 0, 852, 548); g.globalAlpha = 1; for (let i = 0; i < 3; i++) { const u = slide((E1 - i * .09) / .35); if (u > 0) column(g, i, (150 + Math.sin(FS.t * 6 + i * 2) * 10) * u, .78 * u); } }
      if (E1 >= 0 && !FS.won) { FXL.edge(g, FS.kind === 'time' ? '24,40,110' : '150,24,16', Math.min(.6, E1 * 1.5)); g.globalAlpha = Math.min(.3, E1 * .7); g.fillStyle = '#140e22'; g.fillRect(0, 0, 852, 548); g.globalAlpha = 1; }
      for (let i = FS.col.length - 1; i >= 0; i--) { const q = FS.col[i]; q.t += dt; const u = q.t / q.life; if (u >= 1) { FS.col.splice(i, 1); continue; } column(g, q.i, q.h * slide(u * 3.2), (1 - u) * 1.3 * .86); }
      for (let i = FS.er.length - 1; i >= 0; i--) { const q = FS.er[i]; q.t += dt; if (q.t < 0) continue; const u = q.t / q.life; if (u >= 1) { FS.er.splice(i, 1); continue; } const r = q.r * (.35 + .65 * slide(u)); g.strokeStyle = `rgba(${q.c},${(1 - u).toFixed(3)})`; g.lineWidth = Math.max(.8, q.w * (1 - u)); g.beginPath(); g.ellipse(q.x, q.y, r, r * .42, 0, 0, 7); g.stroke(); }
      FXL.step(dt); FXL.draw(g);
      for (let i = FS.pops.length - 1; i >= 0; i--) { const p = FS.pops[i]; p.t += dt; if (p.t >= p.life) { FS.pops.splice(i, 1); continue; } const u = Math.min(1, p.t / .1), z = u < 1 ? 1.5 - .5 * u : 1; g.globalAlpha = Math.min(1, u * 1.5, (p.life - p.t) * 7); g.drawImage(p.o.cn, p.x - p.o.w * z / 2, p.y - p.t / p.life * p.rise - p.o.h * z / 2, p.o.w * z, p.o.h * z); } g.globalAlpha = 1; g.restore();
      if (E1 >= 0) FS.won ? winDraw(g, E1) : failDraw(g, E1); };
    const once = (key, f) => { if (!FS.sfx[key]) { FS.sfx[key] = 1; f(); } };
    const failDraw = (g, t1) => { const wrong = FS.kind === 'wrong';
      if (wrong) { const a = TP[FS.to], b = TP[FS.ok], u = slide((t1 - .35) / .4); if (u > 0) { column(g, FS.ok, (52 + Math.sin(FS.t * 8) * 8) * u, .85 * u); g.lineWidth = 5; g.strokeStyle = `rgba(110,255,160,${(.55 + .45 * Math.sin(FS.t * 9)).toFixed(2)})`; g.beginPath(); g.ellipse(b.cx, b.y1 - 22, 132, 50, 0, 0, 7); g.stroke();
          const y0 = 408, pk = 356, N = 22, m = Math.max(1, Math.round(N * u)), px = v => { const w = 1 - v; return [w * w * (a.cx + (b.cx > a.cx ? 44 : -44)) + 2 * w * v * (a.cx + b.cx) / 2 + v * v * (b.cx - (b.cx > a.cx ? 34 : -34)), w * w * y0 + 2 * w * v * pk + v * v * y0]; }; g.lineCap = 'round'; for (const [w, cc] of [[11, 'rgba(14,40,24,.85)'], [6, '#7dffae']]) { g.lineWidth = w; g.strokeStyle = cc; g.beginPath(); for (let i = 0; i <= m; i++) { const [x, y] = px(i / N); g[i ? 'lineTo' : 'moveTo'](x, y); } g.stroke(); } const [x1, y1] = px(m / N), [x2, y2] = px((m - 1) / N), an = Math.atan2(y1 - y2, x1 - x2); g.save(); g.translate(x1, y1); g.rotate(an); g.beginPath(); g.moveTo(17, 0); g.lineTo(-9, -14); g.lineTo(-9, 14); g.closePath(); g.fillStyle = '#7dffae'; g.lineWidth = 4; g.strokeStyle = 'rgba(14,40,24,.9)'; g.stroke(); g.fill(); g.restore(); } }
      const u = slide((t1 - (wrong ? .42 : .25)) / .32); if (u <= 0) return; once('card', () => { tone(330, .08, 'square', .035); noise(.12, 'bandpass', 700, .06, 1); }); const y = FC.y - (1 - u) * 360, cw = FC.w + 8, ch = FS.card.height / CSC; g.drawImage(FS.card, FC.x, y, cw, ch); if (!wrong) return;
      if (t1 > .95) { const v = slide((t1 - .95) / .25), s = FC.ew / MAIL_TW, lx = FC.x + FC.ex + 584 * s, ly = y + FC.ey + 366 * s; g.lineWidth = 3.4; g.strokeStyle = '#e0301e'; g.globalAlpha = v; g.beginPath(); g.roundRect(lx - 4 - (1 - v) * 12, ly - 4 - (1 - v) * 12, 416 * s + 8 + (1 - v) * 24, 298 * s + 8 + (1 - v) * 24, 9); g.stroke(); g.globalAlpha = 1; }
      for (const [at, x, ok] of [[1.15, 340, false], [1.4, 452, true]]) { const v = (t1 - at) / .14; if (v <= 0) continue; once('b' + at, () => tone(ok ? 660 : 180, .1, ok ? 'triangle' : 'square', .05)); const z = 1 + .8 * (1 - Math.min(1, v)); g.save(); g.translate(FC.x + x, y + 250); g.scale(z, z); badge(g, 0, 0, 14, ok); g.restore(); } };
    const winDraw = (g, t1) => { const u = slide((t1 - .42) / .34); if (u <= 0) return; once('card', () => noise(.14, 'bandpass', 700, .06, 1)); const x0 = WC.x, y0 = WC.y - (1 - u) * 340; g.drawImage(FS.card, x0, y0, WC.w + 8, WC.h + 10); const X = x0 + WC.sx, Y = y0 + WC.sy, fy = Y + WC.sh - 13; g.save(); g.beginPath(); g.roundRect(X, Y, WC.sw, WC.sh, 9); g.clip();
      const go = clip01((t1 - 1.45) / .95), cx = X + 330 + go * go * 330, bob = RM || go > 0 ? 0 : 0; if (go > 0) for (let i = 0; i < 7; i++) { g.globalAlpha = .7 * go * (1 - go * .3); g.fillStyle = '#fff'; g.fillRect(cx - 24 - i * 13 - (i % 3) * 16, fy - 78 + i * 11, 40 + i % 3 * 14, 2.6); g.globalAlpha = 1; }
      folk.forEach((o, i) => { const px = X + 62 + i * 88, j = RM ? 0 : Math.max(0, Math.sin((t1 - .7 - i * .12) * 7.5)) * 9 * (t1 > .7 + i * .12 ? 1 : 0); g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(px, fy + 1, 24 - j * .5, 5, 0, 0, 7); g.fill(); if (o.big) g.drawImage(o.big, px - o.ax / CSC, fy - Math.round(j) - o.big.height / CSC, o.big.width / CSC, o.big.height / CSC); });
      g.drawImage(FS.cart, cx, fy - 108 + bob, 210, 120); for (let i = 0; i < 3; i++) { const v = (t1 - .8 - i * .16) / .18; if (v <= 0) continue; once('cr' + i, () => { tone(200 + i * 40, .06, 'square', .04); tone(660 + i * 130, .08, 'triangle', .04, .03); }); g.drawImage(FS.crate[i], cx + 11 + i * 49, fy - 97 - (1 - Math.min(1, v)) * 60, 50, 56); } g.restore(); if (go > .05) once('go', () => { noise(.5, 'bandpass', 500, .06, .8, 0, 1800); tone(784, .1, 'triangle', .04); tone(1047, .16, 'triangle', .04, .1); });
      if (t1 > 1.25) { once('st', () => { snd.stamp(); FXL.ring(x0 + 566, y0 + 246, 60, 'red', 5, .35); }); const z = 1 + .8 * Math.max(0, 1 - (t1 - 1.25) / .12); g.save(); g.translate(x0 + 566, y0 + 246); g.rotate(-.14); g.scale(z, z); g.lineWidth = 4; g.strokeStyle = '#c8302a'; g.fillStyle = 'rgba(255,250,240,.94)'; RRq(g, -38, -21, 76, 42, 7); g.fill(); g.stroke(); KT(g, '분류 끝', 0, 1, 19, '#c8302a', 'center'); g.restore(); }
      if (!RM && t1 > .6 && t1 < 2 && t1 > (FS.nf || 0)) { FS.nf = t1 + .34; FXL.firework(any([rA(40, 100), rA(752, 815)]), rA(60, 260), any(['gold', 'pink', 'green', 'blue'])); } };
    function send(i) {
      if (lock || over || !cur || cur.t < .09 || c.over) return;
      const tr = trays[i]; tr.flash = .25; tone(540 + i * 60, .03, 'triangle', .035);
      arrows[i].classList.remove('hit'); void arrows[i].offsetWidth; arrows[i].classList.add('hit');
      const env = cur.env, doc = cur.doc, ok = doc.department === i; fxSend(i, ok);
      const from = env.position.clone(), r0 = env.rotation.clone(), s0 = env.scale.x;
      if (ok) {
        const st = tr.stack.length, to = new T.Vector3(TXS[i] + rand(-.18, .18), .24 + ED * .4 + Math.min(st, 5) * .13, TZ + rand(-.12, .12));
        fly.push({ env, i, from, to, r0, s0, rz: rand(-.1, .1), p: 0, dur: .3, ok: true });
        tr.stack.push(env); if (tr.stack.length > 6) { const old = tr.stack.shift(); scene.remove(old); for (const e of tr.stack) e.userData.drop = (e.userData.drop || 0) + .13; }
        n++; snd.swish(); cur = null; hud();
        if (n >= need) { over = true; c.pause(true); hud(); } else next(); fxCount();
      } else {
        lock = true; c.pause(true); cur.st = 'bad'; FS.bad = { doc, vk: env.userData.vk, sp: env.userData.special, no: env.userData.no, to: i };
        const to = new T.Vector3(TXS[i], TH + .55, TZ + TD / 2 - .1);
        fly.push({ env, i, from, to, r0, s0, rz: rand(-.2, .2), p: 0, dur: .26, ok: false, right: doc.department });
        snd.swish();
      }
    }
    const land = f => {
      const tr = trays[f.i];
      if (f.ok) {
        f.env.traverse(o => { if (o.isMesh && o !== f.env.children[0]) { o.castShadow = false; if (o.geometry === G0.eyeIn) o.visible = false; } });
        tr.squash = .14; tr.flash = .45; snd.land(f.i); fxLand(f);
        if (over && n >= need && !lock && !fly.length && FS.end < 0) finale();
      } else {
        const D = MAIL_DEPT, d = f.right, nm = f.env.userData && cur && cur.doc ? cur.doc.documentName : '';
        tr.bad = 1; tr.shake = .45; setLed('err'); snd.bad(); floatIcon(mkX(), TXS[f.i], TH - .35, TZ + .9, 1.2, true); fxBad(f);
        trays[d].flash = 1.2; arrows[d].classList.add('ans'); arrows[f.i].classList.add('bad');
        f.env.userData.bounce = { vy: 6.4, vz: .3, vx: -TXS[f.i] * 1.15, rx: 1.7 };   /* 함에서 튀어나와 위의 카드로 */
        segs[n] && (segs[n].className = 'bad');
        c.after(2650, () => { keepShot(); c.fail(`「${nm}」${josa(nm, '은', '는')} ${D[d].name}팀 서류입니다.\n${D[f.i].name}팀 함에 넣었습니다.`); });
      }
    };
    function finale() {
      setLed('done'); rollT = 0; snd.stamp(); c.after(120, () => sfx.clear());
      ui.classList.add('fin'); trays.forEach(tr => { tr.flash = .5; }); fxWin();
      c.after(2700, () => { keepShot(); c.win(); });
    }

    /* ---- 입력: ← ↓ → (A S D), 분류함 클릭·터치, 방향 버튼. 길게 눌러도 한 번만 ---- */
    c.on(window, 'keydown', e => { const i = { ArrowLeft: 0, KeyA: 0, ArrowDown: 1, KeyS: 1, ArrowRight: 2, KeyD: 2 }[e.code]; if (i == null) return; e.preventDefault(); if (e.repeat) return; send(i); });
    const ray = new T.Raycaster(), nd = new T.Vector2(), hits = trays.map(t2 => t2.hit);
    const pick3 = e => { const r = cv.getBoundingClientRect(); nd.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(nd, cam); const a = ray.intersectObjects(hits, false)[0]; return a ? a.object.userData.tray : -1; };
    c.on(cv, 'pointerdown', e => { const i = pick3(e); if (i >= 0) { e.preventDefault(); send(i); } });
    c.on(cv, 'pointermove', e => { hov = pick3(e); cv.style.cursor = hov >= 0 ? 'pointer' : ''; arrows.forEach((a, i) => a.classList.toggle('hov', i === hov)); });
    c.on(cv, 'pointerleave', () => { hov = -1; arrows.forEach(a => a.classList.remove('hov')); });
    if (S.practice) arrows.forEach(a => a.classList.add('prac'));

    const bez = (a, b, cpy, p) => { const m = a.clone().lerp(b, .5); m.y = Math.max(a.y, b.y) + cpy; const q = 1 - p; return new T.Vector3(q * q * a.x + 2 * q * p * m.x + p * p * b.x, q * q * a.y + 2 * q * p * m.y + p * p * b.y, q * q * a.z + 2 * q * p * m.z + p * p * b.z); };
    next();
    c.frame(dt => {
      t += dt; ledT += dt; timeOut();
      /* 배출기 */
      if (rollT > 0) { rollT -= dt; rollers[0].rotation.x -= dt * 22; rollers[1].rotation.x += dt * 22; }
      const ledCol = led === 'err' ? (Math.floor(ledT * 8) % 2 ? 0xff3b30 : 0x5a1410) : led === 'done' ? 0x5ad37a : led === 'disp' ? (ledT < .35 ? (Math.floor(ledT * 14) % 2 ? 0xffb43a : 0x6a4510) : 0x5ad37a) : 0x5ad37a;
      if (led === 'disp' && ledT > .35) led = 'idle';
      ledMat.color.setHex(ledCol); ledGlow.material.color.setHex(ledCol);
      /* 현재 봉투: 배출 → 가운데 정렬 → 대기(살짝 들썩) */
      if (cur && cur.st !== 'bad') {
        cur.t += dt; const e = cur.env;
        if (cur.st === 'in') { const p = Math.min(1, cur.t / .27), q = ease(p); e.position.lerpVectors(SLOT, CENTER, q); e.position.y += Math.sin(p * Math.PI) * .5; e.rotation.set(-Math.PI / 2 + .25 + (CROT + Math.PI / 2 - .25) * q, 0, Math.sin(p * Math.PI) * .12); e.scale.setScalar(.5 + (CS - .5) * q); if (p >= 1) cur.st = 'idle'; }
        else { e.position.set(CENTER.x, CENTER.y + Math.sin(cur.t * 2.6) * .045, CENTER.z); e.rotation.set(CROT + Math.sin(cur.t * 1.9) * .015, Math.sin(cur.t * 1.3) * .03, Math.sin(cur.t * 1.7) * .012); }
        if (S.practice) arrows.forEach((a, i) => a.classList.toggle('want', i === cur.doc.department));
      }
      /* 날아가는 봉투: 포물선 + 회전 + 눕기 */
      for (let j = fly.length - 1; j >= 0; j--) {
        const f = fly[j]; f.p = Math.min(1, f.p + dt / f.dur); const p = f.p, e = f.env, q = p < .12 ? p * .4 : (p - .12) / .88 * .952 + .048;
        e.position.copy(bez(f.from, f.to, f.ok ? 2.0 : 1.4, q)); if (p < .12) e.position.y -= Math.sin(p / .12 * Math.PI) * .12;
        e.rotation.x = f.r0.x + (-Math.PI / 2 - f.r0.x) * ease(p); e.rotation.y = f.r0.y * (1 - p); e.rotation.z = f.rz * ease(p) + Math.sin(p * Math.PI) * .35 * (f.i - 1 || .4);
        e.scale.setScalar(f.s0 + (.8 - f.s0) * ease(p));
        if (p >= 1) { fly.splice(j, 1); e.userData.land = .1; land(f); }
      }
      /* 쌓인 봉투: 착지 반동 · 오래된 것이 빠지면 내려앉기 · 튕겨 나온 봉투 */
      for (const tr of trays) for (const e of tr.stack) { const u = e.userData; if (u.land > 0) { u.land -= dt; e.position.y += Math.sin(Math.max(0, u.land) / .1 * Math.PI) * .004; } if (u.drop > 0) { const s = Math.min(u.drop, dt * 1.5); u.drop -= s; e.position.y -= s; } }
      if (lock && fly.length === 0) for (const e of scene.children) { const b = e.userData && e.userData.bounce; if (!b) continue; b.vy -= 9 * dt; e.position.x += b.vx * dt; e.position.y = Math.max(.1, e.position.y + b.vy * dt); e.position.z += b.vz * dt; e.rotation.x += b.rx * dt * (e.position.y > .12 ? 1 : 0); if (e.position.y <= .1) { b.vx *= .8; b.vz *= .8; b.rx = 0; e.rotation.x = -Math.PI / 2; } }
      /* 분류함 상태: 마우스 올림 · 선택 반짝 · 정답 · 오답(빨강 + 흔들림) · 완료 */
      trays.forEach((tr, i) => {
        tr.hov += ((hov === i && !lock ? 1 : 0) - tr.hov) * Math.min(1, dt * 12); tr.flash = Math.max(0, tr.flash - dt); tr.squash = Math.max(0, tr.squash - dt);
        const fl = Math.min(1, tr.flash * 2.4), right = lock && arrows[i].classList.contains('ans');
        if (tr.bad) tr.mat.emissive.copy(tr.base).multiplyScalar(.1); else if (right) tr.mat.emissive.copy(tr.base).multiplyScalar(.34 + Math.sin(t * 9) * .12); else tr.mat.emissive.copy(tr.base).multiplyScalar(fl * .3 + tr.hov * .16 + A.gl * .9 + (FS.won ? .22 + Math.sin(t * 7 - i) * .1 : 0));
        tr.plMat.emissiveIntensity = fl * .05 + tr.hov * .05;
        tr.shake = Math.max(0, tr.shake - dt); tr.g.position.x = TXS[i] + Math.sin(t * 60) * tr.shake * .35; tr.g.rotation.z = Math.sin(t * 52) * tr.shake * .06;
        const sq = Math.sin(tr.squash / .14 * Math.PI) * .05; tr.g.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5);
      });
      /* 효과 */
      for (let j = fx.length - 1; j >= 0; j--) {
        const f = fx[j]; f.age += dt; f.vy -= f.g * dt; f.o.position.x += f.vx * dt; f.o.position.y += f.vy * dt; f.o.position.z += f.vz * dt;
        if (f.kind === 'conf') { f.o.rotation.x += f.spin[0] * dt; f.o.rotation.y += f.spin[1] * dt; f.vx += Math.sin(t * 3 + j) * dt; }
        if (f.kind === 'icon') { if (f.age > .25) f.vy = 0; f.o.material.opacity = f.keep ? 1 : Math.max(0, 1 - Math.max(0, f.age - f.life * .5) / (f.life * .5)); }
        else f.o.material.opacity = Math.max(0, 1 - f.age / f.life);
        if (f.age >= f.life && !f.keep) { scene.remove(f.o); fx.splice(j, 1); }
      }
      if (toastT > 0) { toastT -= dt; if (toastT <= 0) toast.className = 'ms-toast'; }
      fx3d(dt); k.render(); fxDraw();
    });
    hud(); fx3d(0); k.render(); FS.last = performance.now();   /* 그림판을 미리 한 번 그려 첫 봉투에서 멈칫하지 않게 */
    c.cleanup(() => { if (window.__toegun) { delete window.__toegun.mailroom; delete window.__toegun.ms; } });
    if (window.__toegun) window.__toegun.mailroom = {
      st: () => ({ st: FS.end < 0 ? 'play' : FS.won ? 'won' : 'fail', t: +FS.t.toFixed(2), endT: Math.max(0, FS.end), ready: true, map: MDI, mood: A.id, n, need, left: c.limit - c.elapsed(), parts: FXL.P.length, lv: FS.lv, best: FS.best, folk: folk.map(o => o.id), calls: k.R.info.render.calls }),
      cur: () => cur && cur.st !== 'bad' && !lock && !over ? { dept: cur.doc.department, open: cur.t >= .09, id: cur.doc.id } : null, send
    };
    if (window.__msTest && window.__toegun) window.__toegun.ms = {
      state: () => ({ n, need, over, lock, led, cur: cur && { id: cur.doc.id, name: cur.doc.documentName, dept: cur.doc.department, t: cur.t, st: cur.st, vk: cur.env.userData.vk, sp: cur.env.userData.special }, stacks: trays.map(t2 => t2.stack.length), fly: fly.length, segs: segs.map(s => s.className).join(','), hud: cnt.textContent, showDept }),
      send, at: i => { const v = new T.Vector3(TXS[i], TH * .6, TZ).project(cam), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
      docs: MAIL_DOCS, icons: Object.keys(MI), iconCv: mailIconCv, face: (id, vk, sp, sd) => mailFace(MAIL_DOCS.find(d => d.id === id), vk, sp || null, !!sd, 427), logo: () => { const q = document.createElement('canvas'); q.width = 640; q.height = 200; jrLogo(q.getContext('2d'), 30, 40, 2.6, '#22355f', '#c9a24a', true); return q; },
      R: k.R, cam,
      models: () => ({ trays: trays.map(t2 => t2.g), dispenser: disp, props, envelope: (id, vk, sp) => makeEnv(MAIL_DOCS.find(d => d.id === id) || MAIL_DOCS[0], vk, sp === undefined ? null : sp), parts: () => { const s = new T.Mesh(G0.str, plain(0xf4ede0, { roughness: .9 })), b = new T.Group(); b.add(new T.Mesh(G0.btn, plain(0x6b3f2a, { roughness: .45 }))); b.children[0].rotation.x = Math.PI / 2; const e = new T.Mesh(G0.eye, plain(0xd9b25a, { roughness: .3, metalness: .7 })); e.position.z = .03; b.add(e); return { string: s, button: b }; } }),
      badge: id => { const q = document.createElement('canvas'); q.width = q.height = 512; const g = q.getContext('2d'); g.translate(256, 256); g.scale(1.85, 1.85); mailBadge(g, MAIL_DOCS.find(d => d.id === id), 0, 0); return q; }, T, scene, info: () => k.R.info.render
    };
  } });
