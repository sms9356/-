# 지부장님, 먼저 퇴근하겠습니다!(final) v12.8 효과 보강 원고 — (찾을 글, 바꿀 글). parts/gen.py 가 parts/*.js 로 만든 파일
E = [
(r"""practice = !!S.practice;""",
r"""practice = TST && TST.seed != null ? !!TST.practice : !!S.practice, BGK = ['sunset', 'night', 'rain', 'friday', 'monthend'], wantBg = TST ? TST.bg || (TST.map != null ? BGK[TST.map % 5] : null) : null;"""),

(r"""bg: TST && TST.bg };""",
r"""bg: wantBg };"""),

(r"""if (!(TST && TST.bg) && bgId""",
r"""if (!wantBg && bgId"""),

(r"""    const pick1 = a => a[Math.floor(Math.random() * a.length)];
""",
r"""    const pick1 = a => a[Math.floor(Math.random() * a.length)];

    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), W = 852, H = 548, TAU = Math.PI * 2, mi = Math.max(0, BGK.indexOf(bgId));
    /*@FX*/
    Object.assign(FXL.RGB, { fire: '255,120,40', sky: '150,214,255' });
    const cl01 = v => Math.max(0, Math.min(1, v)), eOut = u => 1 - Math.pow(1 - cl01(u), 3), eBack = u => { const k = cl01(u) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; }, N_ = n => Math.max(1, Math.round(n * (RM ? .4 : 1)));
    /* 글자는 모두 또렷한 본문 글꼴 */
    const KFAM = '"IBM Plex Sans KR","Noto Sans KR","Malgun Gothic",sans-serif', KF = px => `700 ${px}px ${KFAM}`, KT = (q, s, x, y, px, col, al) => { q.font = KF(px); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    /* 매 프레임 크기가 바뀌는 글자(z · 음표)는 한 번 구운 조각을 붙임 */
    const GLY = (s, px, col) => { const [k, q] = FXL.mk(px * 1.6, px * 1.6, 3); KT(q, s, px * .8, px * .8, px, col); return k; };
    /* 테두리 글자는 한 번 구워서 붙임 */
    const TXC = {}, TXT = (s, px, col, top) => { const key = s + px + col; if (TXC[key]) return TXC[key]; const cn = document.createElement('canvas'), u = cn.getContext('2d'); u.font = KF(px); const w = Math.ceil(u.measureText(s).width + px * .8), hh = Math.ceil(px * 1.8); cn.width = w * 2; cn.height = hh * 2; u.scale(2, 2); u.font = KF(px); u.textAlign = 'center'; u.textBaseline = 'middle'; u.lineJoin = 'round'; u.lineWidth = px * .3; u.strokeStyle = 'rgba(18,10,26,.96)'; u.strokeText(s, w / 2, hh / 2 + px * .06); u.strokeText(s, w / 2, hh / 2); if (top) { const gr = u.createLinearGradient(0, hh * .24, 0, hh * .76); gr.addColorStop(0, top); gr.addColorStop(.5, col); gr.addColorStop(1, col); u.fillStyle = gr; } else u.fillStyle = col; u.fillText(s, w / 2, hh / 2); return TXC[key] = { cn, w, h: hh }; };
    const POPS = [], pop = (s, x, y, px, col, top, life) => { const o = TXT(s, px, col, top); POPS.push({ o, x: Math.max(o.w / 2 + 4, Math.min(W - o.w / 2 - 4, x)), y, t: 0, life: life || .9 }); };
    try { if (document.fonts) document.fonts.load(KF(20), Gm.sentence + Gm.buttons.map(b => b.text).join('')).catch(() => {}); } catch (e) { console.error('final font ' + e); }
    c.pause(true);

    /* ---------- 배경 5곳(v12.8): 하늘 · 구름 · 도시 · 창밖에서 움직이는 것 · 실내. 멈춘 그림은 시작할 때 한 번만 굽고 움직이는 것만 매 프레임 그림 ---------- */
    const LOOK = {
      sunset: { name: '지부장실', when: '노을', sky: [[0, '#2a2466'], [.34, '#7b458f'], [.6, '#e0607a'], [.8, '#ff9a5e'], [1, '#ffd98a']], far: '#b5647f', mid: '#7c4273', near: '#43294f', haze: '255,150,100', lit: ['#ffe9a8', '#ffc061'], litP: .42, floor: ['#a4663e', '#5c3320'], fr: ['#7a4a30', '#3a1f16', '#c98a5a'], cur: ['#b5413c', '#6e1f2a'], ac: '#ffb35a', rug: '#7a2c34' },
      night: { name: '사무실', when: '밤', sky: [[0, '#050a24'], [.45, '#111c50'], [.8, '#2a3a86'], [1, '#5a5cae']], far: '#2b3778', mid: '#1a2558', near: '#0d1538', haze: '90,110,220', lit: ['#ffe08a', '#a8dcff'], litP: .5, floor: ['#3a4470', '#1b2142'], fr: ['#39457a', '#141a38', '#7488cc'], cur: ['#2c3a78', '#141b44'], ac: '#8fb4ff', rug: '#2a3468' },
      rain: { name: '1층 로비', when: '비', sky: [[0, '#26323f'], [.5, '#465866'], [1, '#93a6ab']], far: '#6f8490', mid: '#4a5f6c', near: '#2b3c48', haze: '150,175,185', lit: ['#ffe6a8', '#d6f2ff'], litP: .36, floor: ['#7d929c', '#3d505b'], fr: ['#54707a', '#1f2d34', '#9cc4cc'], cur: ['#3f6a70', '#1f3a42'], ac: '#7fe0e6', rug: '#2f5a62' },
      friday: { name: '휴게실', when: '눈', sky: [[0, '#3d4a8c'], [.45, '#8088c8'], [.8, '#c9aed4'], [1, '#f6d3d8']], far: '#a9a6d2', mid: '#7a7cb4', near: '#4c5088', haze: '235,205,230', lit: ['#fff0b8', '#ffd27a'], litP: .5, floor: ['#cf9a6a', '#8a5a3a'], fr: ['#f7f8ff', '#8f9ac4', '#ffffff'], cur: ['#d8535a', '#8e2a3a'], ac: '#ff9aa2', rug: '#c2464e', snow: 1 },
      monthend: { name: '옥상 라운지', when: '새벽', sky: [[0, '#142c5a'], [.36, '#3a7090'], [.62, '#94c6ae'], [.82, '#ffe0a4'], [1, '#ff9d84']], far: '#86aaae', mid: '#4f7c8c', near: '#25495c', haze: '255,215,180', lit: ['#fff0c0', '#ffd890'], litP: .12, floor: ['#8c9c8c', '#4a5c52'], fr: ['#3f6a72', '#16303a', '#9fdccc'], cur: ['#2f7a72', '#14444a'], ac: '#8ff0d0', rug: '#2c5e58' } }[bgId];
    let bs = 4021 + mi * 977; const br = () => { bs = (bs * 16807) % 2147483647; return (bs - 1) / 2147483646; }, bR = (a, b) => a + br() * (b - a);
    const shd = (hx, k) => { const v = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16)); return `rgb(${v.map(n => Math.round(Math.max(0, Math.min(255, k > 1 ? n + (255 - n) * (k - 1) : n * k)))).join(',')})`; };
    const lgr = (q, x0, y0, x1, y1, st) => { const gr = q.createLinearGradient(x0, y0, x1, y1); st.forEach(([p, col]) => gr.addColorStop(p, col)); return gr; };
    const rgr = (q, x, y, r, st) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); st.forEach(([p, col]) => gr.addColorStop(p, col)); return gr; };
    const rr = (q, x, y, w, hh, r) => { q.beginPath(); q.moveTo(x + r, y); q.arcTo(x + w, y, x + w, y + hh, r); q.arcTo(x + w, y + hh, x, y + hh, r); q.arcTo(x, y + hh, x, y, r); q.arcTo(x, y, x + w, y, r); q.closePath(); };
    /* 소품 한 덩이: 위 밝고 아래 어두운 면 + 윗변 빛 + 외곽선 */
    const INK = '#1a1220', bx = (q, x, y, w, hh, r, c1, c2, lw) => { rr(q, x, y, w, hh, r); q.fillStyle = lgr(q, 0, y, 0, y + hh, [[0, c1], [1, c2]]); q.fill(); if (w > 8 && hh > 8) { q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(x + r, y + 1.4, w - r * 2, 1.6); } if (lw !== 0) { q.strokeStyle = INK; q.lineWidth = lw || 2; q.stroke(); } };
    const poly = (q, pts, fill, lw) => { q.beginPath(); pts.forEach(([x, y], i) => i ? q.lineTo(x, y) : q.moveTo(x, y)); q.closePath(); if (fill) { q.fillStyle = fill; q.fill(); } if (lw) { q.strokeStyle = INK; q.lineWidth = lw; q.lineJoin = 'round'; q.stroke(); } };
    const elps = (q, x, y, rx, ry, fill, lw) => { q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { q.fillStyle = fill; q.fill(); } if (lw) { q.strokeStyle = INK; q.lineWidth = lw; q.stroke(); } };
    const softD = (q, x, y, r, col, a) => { q.globalAlpha = a == null ? 1 : a; q.fillStyle = rgr(q, x, y, r, [[0, `rgba(${col},1)`], [.4, `rgba(${col},.42)`], [1, `rgba(${col},0)`]]); q.fillRect(x - r, y - r, r * 2, r * 2); q.globalAlpha = 1; };
    const HZ = 494, TWK = [];

    /* 하늘(멈춘 그림) */
    const [skyC, sq] = FXL.mk(W, H, 1.5); (() => { const q = sq; q.fillStyle = lgr(q, 0, 0, 0, HZ, LOOK.sky); q.fillRect(0, 0, W, H);
      if (bgId === 'night') { for (let i = 0; i < 150; i++) { q.globalAlpha = bR(.25, .9); q.fillStyle = br() < .3 ? '#ffe9b8' : '#dfe8ff'; const s = bR(.5, 1.5); q.fillRect(bR(0, W), bR(0, 420), s, s); } q.globalAlpha = 1; softD(q, 672, 416, 120, '190,205,255', .5); elps(q, 672, 416, 30, 30, '#fff6d6'); for (const [x, y, r] of [[660, 408, 7], [684, 424, 5], [676, 402, 3.4], [664, 428, 4]]) elps(q, x, y, r, r * .9, '#e6d7a8'); }
      if (bgId === 'sunset') { softD(q, 466, 432, 260, '255,214,130', .95); elps(q, 466, 432, 40, 40, lgr(q, 0, 392, 0, 472, [[0, '#fffbe0'], [1, '#ffc45e']])); }
      if (bgId === 'monthend') { softD(q, 484, 460, 300, '255,226,170', .8); q.fillStyle = '#fff'; for (let i = 0; i < 26; i++) { q.globalAlpha = bR(.2, .7); q.fillRect(bR(0, W), bR(0, 180), 1.2, 1.2); } q.globalAlpha = 1; }
      if (bgId === 'friday') softD(q, 200, 450, 260, '255,225,220', .6); if (bgId === 'rain') { for (let i = 0; i < 26; i++) softD(q, bR(-30, W + 30), bR(10, 330), bR(60, 130), '22,30,40', .34); } })();

    /* 도시(멈춘 그림): 건물 세 겹 + 겹마다 옅은 공기 */
    const [cityC, cq] = FXL.mk(W, H, 2), bldg = (q, x, w, hh, col, lay) => { const y = HZ + 6 - hh, sd = w * .24;
      q.fillStyle = lgr(q, 0, y, 0, HZ, [[0, shd(col, 1.1)], [1, shd(col, .9)]]); q.fillRect(x, y, w - sd, hh); q.fillStyle = shd(col, .74); q.fillRect(x + w - sd, y, sd, hh); q.fillStyle = shd(col, 1.35); q.fillRect(x, y, w - sd, 2); q.fillStyle = shd(col, .6); q.fillRect(x - 2, y - 3, w + 4, 4);
      if (LOOK.snow) { q.fillStyle = '#f8f7ff'; rr(q, x - 3, y - 8, w + 6, 8, 4); q.fill(); q.fillStyle = 'rgba(140,150,200,.4)'; q.fillRect(x, y - 1.6, w, 1.6); }
      if (lay > 0 && br() < .5) { const ax = x + w * bR(.2, .6); q.fillStyle = shd(col, .7); q.fillRect(ax, y - bR(16, 30), 2, 30); if (br() < .5) { q.fillRect(ax + 8, y - 12, 14, 10); q.fillStyle = shd(col, 1.2); q.fillRect(ax + 8, y - 12, 14, 2); } }
      const st = Math.floor(br() * 3), ww = lay === 2 ? 5.4 : lay === 1 ? 4.2 : 3, wh = st === 1 ? ww * .8 : ww * 1.35, gx = ww * 1.9, gy = wh * 1.75;
      for (let yy = y + 8; yy < HZ - 4; yy += gy) for (let xx = x + 5; xx < x + w - sd - ww; xx += gx) { const on = br() < LOOK.litP * (lay === 0 ? .7 : 1); q.fillStyle = on ? LOOK.lit[br() < .72 ? 0 : 1] : shd(col, st === 2 ? .68 : .8); q.globalAlpha = on ? bR(.72, 1) : .8; q.fillRect(xx, yy, ww, wh); if (on && lay > 0 && TWK.length < 34 && br() < .1) TWK.push([xx, yy, ww, wh, shd(col, .7), br() * 9]); }
      q.globalAlpha = 1; };
    (() => { const q = cq, haze = a => { q.fillStyle = lgr(q, 0, 250, 0, HZ + 6, [[0, `rgba(${LOOK.haze},0)`], [1, `rgba(${LOOK.haze},${a})`]]); q.fillRect(0, 250, W, HZ - 244); };
      const SUNX = bgId === 'sunset' ? 466 : bgId === 'monthend' ? 484 : 0; if (SUNX) { q.fillStyle = shd(LOOK.far, 1.12); q.beginPath(); q.moveTo(0, HZ); for (let x = 0; x <= W; x += 12) q.lineTo(x, 420 - Math.sin(x * .008 + 1) * 34 - Math.sin(x * .021) * 12 + 58 * Math.exp(-Math.pow((x - SUNX) / 74, 2))); q.lineTo(W, HZ); q.fill(); }
      const lane = (lay, col, w0, w1, h0, h1, gap) => { let x = -12; while (x < W) { const w = bR(w0, w1); if (br() > gap && !(lay < 2 && SUNX && x + w > SUNX - 62 && x < SUNX + 62)) bldg(q, x, w, bR(h0, h1), col, lay); x += w + bR(1, 7); } };
      const low = bgId === 'sunset' || bgId === 'monthend'; lane(0, LOOK.far, 26, 52, low ? 60 : 120, low ? 160 : 290, low ? .34 : .08); haze(.5); lane(1, LOOK.mid, 38, 74, low ? 40 : 70, low ? 118 : 190, low ? .42 : .22); haze(.36); if (SUNX) { /* 해 앞의 옅은 공기를 걷어 해가 또렷이 보임 */ q.save(); q.globalCompositeOperation = 'destination-out'; q.fillStyle = rgr(q, SUNX, 434, 60, [[0, 'rgba(0,0,0,1)'], [.7, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(SUNX - 60, 374, 120, 120); q.restore(); } lane(2, LOOK.near, 56, 104, 18, low ? 50 : 70, .3); haze(.16);
      /* 지력상사 옆 건물 간판 */
      if (bgId === 'night') { bx(q, 531, 398, 100, 24, 5, '#26306a', '#10173c', 2); q.shadowColor = '#7ac8ff'; q.shadowBlur = 14; KT(q, '지력상사 별관', 581, 410.5, 12, '#d6f2ff'); q.shadowBlur = 0; }
      if (bgId === 'rain') { bx(q, 500, 424, 96, 26, 5, '#33505c', '#1a2a32', 2); KT(q, '지력역 2번 출구', 548, 437.5, 11.5, '#ffe6a0'); }
      if (bgId === 'friday') { bx(q, 520, 418, 96, 26, 6, '#c8464e', '#8a2430', 2); KT(q, '눈꽃 카페', 568, 431.5, 13, '#fff6e0'); q.fillStyle = '#fbfaff'; rr(q, 516, 412, 104, 8, 4); q.fill(); }
      /* 고가 철길(노을 · 눈 · 새벽) / 도로(밤 · 비) */
      if (bgId === 'sunset' || bgId === 'monthend' || bgId === 'friday') { const col = shd(LOOK.near, .82); for (let x = 30; x < W; x += 104) { q.fillStyle = col; q.fillRect(x, 474, 12, 26); q.fillStyle = shd(LOOK.near, .62); q.fillRect(x + 8, 474, 4, 26); } bx(q, -6, 466, W + 12, 10, 1, shd(LOOK.near, 1.18), col, 1.4); q.fillStyle = shd(LOOK.near, 1.4); q.fillRect(0, 466, W, 1.6); }
      else { q.fillStyle = lgr(q, 0, 470, 0, 500, [[0, shd(LOOK.near, .8)], [1, shd(LOOK.near, .5)]]); q.fillRect(0, 470, W, 30); q.fillStyle = 'rgba(255,255,255,.3)'; for (let x = 0; x < W; x += 34) q.fillRect(x, 484, 18, 1.6); q.fillStyle = shd(LOOK.near, 1.3); q.fillRect(0, 469, W, 1.8); }
      if (bgId === 'friday') { /* 창밖 눈사람 · 나무 */ q.fillStyle = '#f7f6ff'; q.beginPath(); q.moveTo(0, 500); for (let x = 0; x <= W; x += 20) q.lineTo(x, 487 - Math.sin(x * .02) * 3); q.lineTo(W, 500); q.fill(); for (const x of [60, 210, 700]) { for (let i = 0; i < 3; i++) poly(q, [[x - 20 + i * 5, 488 - i * 13], [x, 462 - i * 13], [x + 20 - i * 5, 488 - i * 13]], i % 2 ? '#4a7a78' : '#3d6a6c'); q.fillStyle = '#fff'; poly(q, [[x - 8, 446], [x, 434], [x + 8, 446]], '#fff'); } } })();

    /* 실내(멈춘 그림): 커튼 · 창틀 · 바닥 · 장소마다 다른 가구. 창 부분은 비워 뒤가 보임 */
    const [roomC, rq] = FXL.mk(W, H, 2), LIT = [];
    (() => { const q = rq, [f1, f2, f3] = LOOK.fr, beam = (x, y, w, hh) => { q.fillStyle = w > hh ? lgr(q, 0, y, 0, y + hh, [[0, f3], [.25, f1], [1, f2]]) : lgr(q, x, 0, x + w, 0, [[0, f3], [.25, f1], [1, f2]]); q.fillRect(x, y, w, hh); q.strokeStyle = 'rgba(12,8,20,.7)'; q.lineWidth = 1; q.strokeRect(x, y, w, hh); };
      if (bgId === 'rain') { /* 유리에 맺힌 물방울 */ for (let i = 0; i < 150; i++) { const x = bR(20, W - 20), y = bR(6, 486), r = bR(.8, 3); q.globalAlpha = .55; elps(q, x, y, r, r * 1.2, 'rgba(210,235,245,.55)'); q.fillStyle = '#fff'; q.fillRect(x - r * .4, y - r * .6, r * .5, r * .5); q.globalAlpha = 1; } }
      if (bgId === 'friday') { /* 창 모서리 성에 */ for (const [cx, cy] of [[30, 484], [208, 484], [220, 484], [420, 484], [432, 484], [634, 484], [646, 484], [824, 484], [30, 10], [824, 10]]) for (let i = 0; i < 12; i++) { const a = bR(0, TAU), d = bR(0, 34); softD(q, cx + Math.cos(a) * d, cy + Math.sin(a) * d * .5, bR(8, 20), '255,255,255', .3); } }
      if (bgId === 'sunset') { q.globalAlpha = .16; for (const x of [90, 300, 520, 730]) poly(q, [[x, 0], [x + 54, 0], [x - 60, HZ], [x - 150, HZ]], '#ffe6a0'); q.globalAlpha = 1; }
      beam(0, 0, W, 7); for (const x of [211, 424, 637]) beam(x - 3.5, 7, 7, HZ - 6); beam(26, 219, W - 52, 5);
      /* 벽 아래 턱 · 바닥 */
      beam(0, HZ - 5, W, 9); q.fillStyle = lgr(q, 0, HZ + 4, 0, H, [[0, LOOK.floor[0]], [1, LOOK.floor[1]]]); q.fillRect(0, HZ + 4, W, H - HZ - 4);
      q.save(); q.beginPath(); q.rect(0, HZ + 4, W, 60); q.clip(); q.strokeStyle = 'rgba(0,0,0,.2)'; q.lineWidth = 1.3; for (let i = -16; i <= 16; i++) { q.beginPath(); q.moveTo(426 + i * 40, HZ + 4); q.lineTo(426 + i * 66, H + 4); q.stroke(); } q.strokeStyle = 'rgba(255,255,255,.12)'; for (const y of [509, 524]) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); }
      for (const x of [118, 318, 530, 745]) { q.globalAlpha = .3; poly(q, [[x - 74, HZ + 4], [x + 74, HZ + 4], [x + 96, H], [x - 120, H]], lgr(q, 0, HZ, 0, H, [[0, `rgba(${LOOK.haze},.9)`], [1, `rgba(${LOOK.haze},0)`]])); q.globalAlpha = 1; } q.restore();
      /* 커튼 */
      for (const s of [0, 1]) { const x0 = s ? W - 25 : 0; for (let i = 0; i < 4; i++) { const x = x0 + i * 6.4; q.fillStyle = lgr(q, x, 0, x + 6.8, 0, [[0, LOOK.cur[1]], [.45, LOOK.cur[0]], [1, LOOK.cur[1]]]); q.fillRect(x, 0, 6.6, HZ + 2); } q.strokeStyle = 'rgba(12,8,20,.6)'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(s ? W - 25 : 25.6, 0); q.lineTo(s ? W - 25 : 25.6, HZ + 2); q.stroke(); bx(q, s ? W - 28 : -2, 396, 30, 8, 3, '#ffe08a', '#b87a24', 1.4); }
      const sh = (x, w) => { q.fillStyle = 'rgba(10,6,16,.34)'; q.beginPath(); q.ellipse(x, 511, w, 5, 0, 0, TAU); q.fill(); };
      const pot = (x, y, s, tall) => { sh(x, 22 * s); for (let i = 0; i < (tall ? 13 : 9); i++) { const a = -Math.PI / 2 + (i / (tall ? 12 : 8) - .5) * 2.7, l = (tall ? 52 : 34) * s * (1 - Math.abs(i / (tall ? 12 : 8) - .5) * .5), ex = x + Math.cos(a) * l, ey = y - 24 * s + Math.sin(a) * l; q.fillStyle = i % 2 ? '#2f8a56' : '#46ae6c'; q.strokeStyle = '#143a28'; q.lineWidth = 1.3; q.beginPath(); q.moveTo(x, y - 20 * s); q.quadraticCurveTo(x + (ex - x) * .3 - 7 * s, ey + 8 * s, ex, ey); q.quadraticCurveTo(x + (ex - x) * .7 + 7 * s, ey + 14 * s, x, y - 20 * s); q.fill(); q.stroke(); } poly(q, [[x - 14 * s, y - 24 * s], [x + 14 * s, y - 24 * s], [x + 10 * s, y], [x - 10 * s, y]], lgr(q, x - 14 * s, 0, x + 14 * s, 0, [[0, '#fff4e0'], [1, '#b99a78']]), 2); bx(q, x - 16 * s, y - 28 * s, 32 * s, 6 * s, 2, '#fffaf0', '#cbb08c', 1.8); };
      const chair = (x, c1, c2) => { sh(x, 44); bx(q, x - 32, 430, 64, 60, 15, c1, c2); bx(q, x - 38, 470, 76, 26, 8, shd(c1, 1.12), c2); bx(q, x - 46, 456, 17, 42, 8, c1, c2); bx(q, x + 29, 456, 17, 42, 8, c1, c2); q.fillStyle = INK; for (const d of [-36, 32]) q.fillRect(x + d, 498, 5, 11); q.fillStyle = 'rgba(0,0,0,.35)'; for (const [a, b] of [[-14, 446], [0, 446], [14, 446], [-7, 458], [7, 458]]) { q.beginPath(); q.arc(x + a, b, 1.7, 0, TAU); q.fill(); } };
      if (bgId === 'sunset') { chair(286, '#b06a3c', '#5e2f1c'); /* 지구본 */ sh(384, 20); q.fillStyle = '#5e3a22'; q.fillRect(381, 470, 6, 34); bx(q, 368, 501, 32, 8, 3, '#a8743f', '#5a3420'); q.strokeStyle = '#e0a83c'; q.lineWidth = 3.4; q.beginPath(); q.arc(384, 448, 25, -1.1, 2.2); q.stroke(); elps(q, 384, 448, 21, 21, rgr(q, 377, 440, 28, [[0, '#a8e2ff'], [.6, '#3f8ed0'], [1, '#1d4a86']]), 2); q.save(); q.beginPath(); q.arc(384, 448, 20, 0, TAU); q.clip(); q.fillStyle = '#5cb870'; for (const [a, b, w, hh] of [[374, 440, 9, 7], [392, 446, 8, 11], [380, 460, 10, 5], [388, 434, 6, 4]]) { q.beginPath(); q.ellipse(a, b, w, hh, .4, 0, TAU); q.fill(); } q.restore();
        /* 트로피 장식장 */ q.save(); q.translate(38, 0); sh(536, 66); bx(q, 474, 432, 124, 76, 5, '#9a5c36', '#5a2f1c'); for (const x of [480, 540]) { bx(q, x, 440, 52, 32, 3, '#3a1c16', '#5a3020', 1.4); q.fillStyle = 'rgba(255,220,150,.16)'; q.fillRect(x + 2, 442, 48, 28); } for (const x of [480, 540]) { bx(q, x, 477, 52, 25, 3, '#b0703f', '#7a4426', 1.4); elps(q, x + 26, 489, 2.6, 2.6, '#ffd98a', 1); }
        const cup = (x, y, s, col) => { q.fillStyle = col; q.strokeStyle = '#5a3410'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x - 8 * s, y - 20 * s); q.lineTo(x + 8 * s, y - 20 * s); q.quadraticCurveTo(x + 7 * s, y - 8 * s, x + 2 * s, y - 7 * s); q.lineTo(x + 2 * s, y - 3 * s); q.lineTo(x + 6 * s, y); q.lineTo(x - 6 * s, y); q.lineTo(x - 2 * s, y - 3 * s); q.lineTo(x - 2 * s, y - 7 * s); q.quadraticCurveTo(x - 7 * s, y - 8 * s, x - 8 * s, y - 20 * s); q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(x - 5 * s, y - 18 * s, 2 * s, 8 * s); }; cup(495, 471, 1.1, '#ffd24a'); cup(517, 471, .8, '#cfd8e6'); cup(556, 471, .9, '#e8a060'); cup(577, 471, 1.2, '#ffd24a'); bx(q, 492, 408, 30, 24, 3, '#fff6e0', '#e2cfa6', 1.8); KT(q, '정시', 507, 420.5, 11, '#8a3a24'); cup(560, 432, 1.35, '#ffd24a'); q.restore(); pot(700, 508, 1.05); }
      if (bgId === 'night') { const desk = (x, w) => { sh(x + w / 2, w * .55); q.fillStyle = '#1d2444'; q.fillRect(x + 6, 472, 6, 36); q.fillRect(x + w - 12, 472, 6, 36); bx(q, x + w - 46, 474, 36, 32, 3, '#5a6aa8', '#333f74'); q.fillStyle = '#c9d6ff'; q.fillRect(x + w - 34, 481, 12, 2); q.fillRect(x + w - 34, 494, 12, 2); bx(q, x, 465, w, 9, 3, '#8a9ade', '#4a589a'); };
        const mon = (x, k) => { q.fillStyle = '#20284c'; q.fillRect(x + 22, 452, 6, 12); bx(q, x + 13, 461, 24, 4, 2, '#39457a', '#20284c', 1.2); bx(q, x, 418, 50, 36, 4, '#1a2042', '#10142c'); q.fillStyle = k ? lgr(q, 0, 421, 0, 451, [[0, '#8fe8ff'], [1, '#3a86d8']]) : lgr(q, 0, 421, 0, 451, [[0, '#c8b4ff'], [1, '#6a5ad8']]); q.fillRect(x + 3, 421, 44, 30); q.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) q.fillRect(x + 7, 425 + i * 6, 10 + (i * 7 + k * 9) % 24, 2.4); LIT.push([x + 25, 436, 44, k ? 'ice' : 'violet']); };
        desk(200, 152); mon(214, 1); mon(276, 0); desk(400, 152); mon(414, 0); mon(476, 1); for (const x of [336, 536]) { q.strokeStyle = '#2a3158'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, 465); q.lineTo(x + 6, 440); q.lineTo(x - 8, 428); q.stroke(); poly(q, [[x - 17, 432], [x - 4, 422], [x + 1, 434], [x - 14, 440]], '#ffcf5a', 1.6); } chair(620, '#4a5aa0', '#252e5e'); /* 정수기 */ sh(704, 20); bx(q, 688, 446, 32, 62, 4, '#dfe8ff', '#93a2d8'); bx(q, 692, 414, 24, 33, 8, '#bff0ff', '#5aa8e8'); q.fillStyle = '#22305e'; q.fillRect(693, 456, 22, 14); q.fillStyle = '#ff7a6a'; q.fillRect(696, 459, 5, 5); q.fillStyle = '#6ac8ff'; q.fillRect(706, 459, 5, 5); }
      if (bgId === 'rain') { /* 우산꽂이 */ sh(214, 24); [['#e2574c', -10], ['#f2c14e', 0], ['#3f8ed0', 10]].forEach(([col, d]) => { q.strokeStyle = '#3a2a20'; q.lineWidth = 3; q.beginPath(); q.moveTo(214 + d, 480); q.lineTo(214 + d * 1.7, 436); q.stroke(); q.beginPath(); q.arc(214 + d * 1.7 + 4, 434, 4, Math.PI, 0); q.stroke(); poly(q, [[214 + d * 1.6 - 5, 448], [214 + d * 1.6 + 5, 448], [214 + d + 3, 488], [214 + d - 3, 488]], col, 1.6); }); bx(q, 194, 470, 40, 38, 5, '#9fb6be', '#55707a'); q.fillStyle = 'rgba(255,255,255,.35)'; q.fillRect(199, 474, 4, 28);
        /* 긴 의자 */ sh(356, 76); bx(q, 286, 440, 140, 34, 10, '#4f9aa0', '#28585e'); for (const x of [332, 380]) { q.strokeStyle = 'rgba(0,0,0,.25)'; q.lineWidth = 2; q.beginPath(); q.moveTo(x, 442); q.lineTo(x, 472); q.stroke(); } bx(q, 280, 470, 152, 20, 7, '#66b6ba', '#33707a'); q.fillStyle = INK; for (const x of [290, 416]) q.fillRect(x, 490, 6, 19);
        /* 미끄럼 주의 */ sh(494, 22); poly(q, [[482, 450], [506, 450], [518, 508], [470, 508]], lgr(q, 0, 450, 0, 508, [[0, '#ffe45a'], [1, '#e8a81e']]), 2.2); q.fillStyle = INK; q.beginPath(); q.moveTo(494, 458); q.lineTo(503, 473); q.lineTo(485, 473); q.fill(); q.fillStyle = '#ffe45a'; q.fillRect(493, 463, 2, 5); q.fillRect(493, 469.5, 2, 2); KT(q, '미끄럼', 494, 484, 11, INK); KT(q, '주의', 494, 497, 11, INK);
        /* 출입 게이트 */ for (const x of [566, 640]) { sh(x + 14, 22); bx(q, x, 452, 28, 56, 6, '#d5e2e6', '#7a939c'); bx(q, x + 5, 458, 18, 10, 3, '#1f3a42', '#12242a', 1.2); LIT.push([x + 14, 463, 20, 'green']); q.fillStyle = '#6af0a0'; q.beginPath(); q.arc(x + 14, 463, 2.6, 0, TAU); q.fill(); } q.fillStyle = 'rgba(160,240,240,.32)'; q.strokeStyle = 'rgba(230,255,255,.8)'; q.lineWidth = 1.6; rr(q, 594, 462, 22, 30, 4); q.fill(); q.stroke(); rr(q, 618, 462, 22, 30, 4); q.fill(); q.stroke(); pot(712, 508, 1.05, 1); }
      if (bgId === 'friday') { chair(262, '#f0ddc4', '#b08e6c'); poly(q, [[238, 440], [276, 432], [284, 470], [268, 474], [244, 470]], '#c8464e', 1.8); q.strokeStyle = '#ffe9d0'; q.lineWidth = 2; for (let i = 0; i < 3; i++) { q.beginPath(); q.moveTo(242 + i * 1.4, 448 + i * 8); q.lineTo(278 + i * 2, 441 + i * 9); q.stroke(); }
        /* 난로 */ sh(396, 40); q.fillStyle = '#4a4f66'; q.fillRect(390, 300, 12, 140); q.fillStyle = 'rgba(255,255,255,.25)'; q.fillRect(392, 300, 3, 140); bx(q, 360, 438, 72, 62, 9, '#5a617c', '#2a2e42', 2.4); bx(q, 369, 449, 54, 36, 5, '#ff9a3a', '#c8361a'); q.fillStyle = '#ffd65a'; for (const [x, s] of [[382, 12], [396, 18], [410, 13]]) { q.beginPath(); q.moveTo(x - s * .5, 484); q.quadraticCurveTo(x - s * .5, 484 - s, x, 482 - s * 1.5); q.quadraticCurveTo(x + s * .5, 484 - s, x + s * .5, 484); q.fill(); } q.strokeStyle = '#232738'; q.lineWidth = 2; for (const x of [383, 396, 409]) { q.beginPath(); q.moveTo(x, 450); q.lineTo(x, 484); q.stroke(); } q.fillStyle = INK; q.fillRect(366, 499, 7, 10); q.fillRect(419, 499, 7, 10); LIT.push([396, 468, 74, 'orange']);
        /* 코코아 탁자 */ sh(500, 36); bx(q, 468, 470, 64, 8, 4, '#b87a4a', '#7a4a2c'); q.fillStyle = '#6a3f26'; q.fillRect(496, 478, 8, 28); bx(q, 484, 503, 32, 6, 3, '#8a5634', '#5a3420'); bx(q, 478, 454, 16, 16, 3, '#fff', '#d5dcf0', 1.6); bx(q, 504, 456, 15, 14, 3, '#e8686e', '#a83440', 1.6);
        /* 크리스마스트리 */ sh(640, 42); q.fillStyle = '#6a4228'; q.fillRect(634, 490, 12, 14); bx(q, 622, 497, 36, 12, 3, '#c8464e', '#8a2430'); for (let i = 0; i < 4; i++) { const y = 498 - i * 23, w = 46 - i * 9; q.beginPath(); q.moveTo(640 - w, y); q.quadraticCurveTo(640 - w * .4, y - 12, 640, y - 42); q.quadraticCurveTo(640 + w * .4, y - 12, 640 + w, y); q.quadraticCurveTo(640 + w * .5, y + 7, 640, y); q.quadraticCurveTo(640 - w * .5, y + 7, 640 - w, y); q.fillStyle = lgr(q, 0, y - 42, 0, y, [[0, '#4cae72'], [1, '#1d6a48']]); q.fill(); q.strokeStyle = '#103a2a'; q.lineWidth = 1.8; q.stroke(); }
        for (const [x, y, k] of [[612, 494, 0], [636, 492, 1], [664, 493, 2], [622, 470, 3], [650, 471, 0], [634, 448, 2], [648, 446, 1], [640, 424, 3]]) { const col = ['#ff6a6a', '#ffd65a', '#7ac8ff', '#ff9adc'][k]; elps(q, x, y, 3.4, 3.4, col, 1); LIT.push([x, y, 13, ['red', 'gold', 'blue', 'pink'][k], 1]); } q.fillStyle = '#ffe066'; q.strokeStyle = '#a86a10'; q.lineWidth = 1.4; q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 4 : 9; q.lineTo(640 + Math.cos(a) * r, 384 + Math.sin(a) * r + 2); } q.closePath(); q.fill(); q.stroke(); bx(q, 684, 484, 28, 24, 3, '#6aa8e8', '#3a6ab0'); q.fillStyle = '#fff'; q.fillRect(696, 484, 4, 24); bx(q, 708, 492, 20, 16, 3, '#ffd65a', '#d8942a'); q.fillStyle = '#c8464e'; q.fillRect(716, 492, 4, 16); }
      if (bgId === 'monthend') { /* 난간 */ q.strokeStyle = 'rgba(220,250,240,.75)'; q.lineWidth = 2.4; q.beginPath(); q.moveTo(26, 452); q.lineTo(W - 26, 452); q.stroke(); q.lineWidth = 1.6; for (let x = 44; x < W; x += 28) { q.beginPath(); q.moveTo(x, 452); q.lineTo(x, 490); q.stroke(); }
        /* 화단 */ sh(236, 62); for (let i = 0; i < 15; i++) { const x = 184 + i * 7.6, hh = bR(24, 44); q.fillStyle = i % 2 ? '#3f9a66' : '#5cc07e'; q.strokeStyle = '#1a4a36'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x - 5, 482); q.quadraticCurveTo(x - 9, 482 - hh * .6, x + bR(-5, 5), 482 - hh); q.quadraticCurveTo(x + 9, 482 - hh * .5, x + 5, 482); q.fill(); q.stroke(); if (i % 3 === 1) { for (let j = 0; j < 5; j++) elps(q, x + Math.cos(j * 1.256) * 3.4, 480 - hh + Math.sin(j * 1.256) * 3.4, 2.6, 2.6, ['#ff9ab8', '#fff', '#ffd65a'][i % 9 / 3 | 0]); elps(q, x, 480 - hh, 2, 2, '#f0a030'); } } bx(q, 174, 480, 124, 28, 4, '#c98a5a', '#7e4c30');
        /* 벤치 */ sh(396, 62); for (const y of [446, 458]) bx(q, 340, y, 114, 9, 3, '#e0a870', '#a86a40'); bx(q, 334, 476, 126, 9, 3, '#e8b47c', '#a86a40'); q.fillStyle = '#25424a'; for (const x of [344, 444]) { q.fillRect(x, 444, 5, 64); q.fillRect(x + 8, 485, 5, 23); }
        /* 망원경 */ sh(536, 26); q.strokeStyle = '#1f3a42'; q.lineWidth = 4; for (const d of [-18, 0, 18]) { q.beginPath(); q.moveTo(536, 462); q.lineTo(536 + d, 508); q.stroke(); } q.save(); q.translate(536, 452); q.rotate(-.42); bx(q, -28, -9, 58, 18, 5, '#eaf6f0', '#7aa49c'); bx(q, 26, -11, 12, 22, 3, '#e0a83c', '#8a5a16'); bx(q, -36, -5, 10, 10, 2, '#25424a', '#142a30'); q.restore();
        /* 커피 수레 */ sh(654, 58); for (const x of [622, 686]) { elps(q, x, 500, 9, 9, '#25424a', 2); elps(q, x, 500, 3, 3, '#e0d0a0'); } bx(q, 604, 450, 100, 44, 5, '#4fa898', '#276a62'); q.fillStyle = 'rgba(255,255,255,.85)'; rr(q, 616, 461, 76, 20, 4); q.fill(); KT(q, '새벽 커피', 654, 471.5, 12, '#1f5a52'); for (let i = 0; i < 6; i++) { q.fillStyle = i % 2 ? '#fff6e6' : '#e8686e'; q.beginPath(); q.moveTo(596 + i * 19.4, 404); q.lineTo(615.4 + i * 19.4, 404); q.lineTo(615.4 + i * 19.4, 417); q.arc(605.7 + i * 19.4, 417, 9.7, 0, Math.PI); q.fill(); } q.strokeStyle = INK; q.lineWidth = 2; q.strokeRect(596, 402, 116.4, 6); q.fillStyle = '#25424a'; q.fillRect(602, 420, 4, 32); q.fillRect(702, 420, 4, 32); bx(q, 640, 432, 26, 18, 3, '#cfd8dc', '#7a8c94', 1.6); LIT.push([654, 436, 40, 'gold']); }
      /* 바닥 가운데 깔개 */
      q.globalAlpha = .9; q.fillStyle = LOOK.rug; q.beginPath(); q.ellipse(796, 531, 52, 11, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(255,235,190,.6)'; q.lineWidth = 2; q.beginPath(); q.ellipse(796, 531, 46, 8.6, 0, 0, TAU); q.stroke(); q.globalAlpha = 1; })();

    /* 창밖에서 움직이는 조각들(한 번 구움) */
    const cloudOf = (c1, c2, w) => { const [k, q] = FXL.mk(w, w * .42, 1); for (let i = 0; i < 13; i++) { const u = i / 12, x = w * (.16 + u * .68), r = w * (.07 + .1 * Math.sin(u * Math.PI)) * bR(.8, 1.15), y = w * .27 - Math.sin(u * Math.PI) * w * .05 * bR(.4, 1.4); q.fillStyle = rgr(q, x, y, r, [[0, c1], [.62, c2], [1, c2.replace(/[\d.]+\)$/, '0)')]]); q.fillRect(x - r, y - r, r * 2, r * 2); } return k; };
    const CLC = { sunset: ['rgba(255,196,150,.95)', 'rgba(232,104,124,.6)'], night: ['rgba(90,110,190,.5)', 'rgba(60,74,150,.34)'], rain: ['rgba(60,76,90,.8)', 'rgba(40,52,64,.6)'], friday: ['rgba(255,240,248,.8)', 'rgba(200,190,230,.5)'], monthend: ['rgba(255,246,226,.85)', 'rgba(255,190,170,.5)'] }[bgId];
    const CLD = Array.from({ length: 6 }, (_, i) => ({ k: cloudOf(CLC[0], CLC[1], 190 + (i % 3) * 60), x: bR(-120, W), y: [12, 60, 120, 190, bgId === 'sunset' || bgId === 'monthend' ? 236 : 280, bgId === 'sunset' || bgId === 'monthend' ? 284 : 350][i] + bR(-10, 20), v: bR(4, 11) * (i % 2 ? 1 : .7) }));
    const FOG = bgId === 'monthend' || bgId === 'rain' ? Array.from({ length: 5 }, (_, i) => ({ k: cloudOf(bgId === 'rain' ? 'rgba(200,220,226,.34)' : 'rgba(255,250,236,.6)', bgId === 'rain' ? 'rgba(180,205,212,.2)' : 'rgba(255,236,216,.36)', 330), x: i * 190 - 100, y: 392 + (i % 2) * 34, v: 7 + i * 2 })) : [];
    const trainC = (() => { const [k, q] = FXL.mk(292, 28, 2), a = bgId === 'friday' ? ['#e8686e', '#a83440'] : bgId === 'monthend' ? ['#f2f8f4', '#8fb0ac'] : ['#f6d9b0', '#a0604a']; for (let i = 0; i < 4; i++) { bx(q, 2 + i * 72, 3, 70, 21, 5, a[0], a[1], 1.6); q.fillStyle = '#fff3b8'; for (let j = 0; j < 4; j++) { rr(q, 8 + i * 72 + j * 15.4, 7, 11, 8, 2); q.fill(); } q.fillStyle = 'rgba(20,14,30,.5)'; q.fillRect(4 + i * 72, 18, 66, 1.6); q.fillStyle = INK; for (const d of [12, 24, 50, 60]) { q.beginPath(); q.arc(i * 72 + d, 25, 2.6, 0, TAU); q.fill(); } } return k; })();
    const birdC = [-5, 0, 4].map(d => { const [k, q] = FXL.mk(18, 14, 2); q.strokeStyle = bgId === 'sunset' ? '#3a1f44' : '#1f4652'; q.lineWidth = 2; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(1.5, 7 + d); q.quadraticCurveTo(5, 5 + d * .3, 9, 8); q.quadraticCurveTo(13, 5 + d * .3, 16.5, 7 + d); q.stroke(); return k; });
    const flakeC = [3, 5, 8].map(r => { const [k, q] = FXL.mk(r * 2, r * 2, 2); q.fillStyle = rgr(q, r, r, r, [[0, 'rgba(255,255,255,1)'], [.45, 'rgba(255,255,255,.85)'], [1, 'rgba(255,255,255,0)']]); q.fillRect(0, 0, r * 2, r * 2); return k; });
    const walkC = ['#e2574c', '#f2c14e', '#3f8ed0', '#7ac07a', '#c07ae0'].map(col => { const [k, q] = FXL.mk(30, 38, 2); q.fillStyle = '#1b2a34'; q.fillRect(12, 18, 7, 12); q.beginPath(); q.arc(15.5, 15, 4, 0, TAU); q.fill(); q.fillRect(12, 29, 2.6, 8); q.fillRect(16.4, 29, 2.6, 8); q.strokeStyle = '#1b2a34'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(15, 3); q.lineTo(15, 22); q.stroke(); q.beginPath(); q.moveTo(1.5, 13); q.quadraticCurveTo(4, 1, 15, 1); q.quadraticCurveTo(26, 1, 28.5, 13); q.quadraticCurveTo(24, 10, 19.5, 13); q.quadraticCurveTo(15, 10, 10.5, 13); q.quadraticCurveTo(6, 10, 1.5, 13); q.fillStyle = col; q.fill(); q.stroke(); q.fillStyle = 'rgba(255,255,255,.4)'; q.beginPath(); q.ellipse(10, 5.4, 4, 1.8, -.5, 0, TAU); q.fill(); return k; });
    const rainC = (() => { const [k, q] = FXL.mk(284, 250, 1.5); q.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = bR(8, 280), y = bR(2, 224), l = bR(12, 24); q.strokeStyle = `rgba(220,238,246,${bR(.22, .6).toFixed(2)})`; q.lineWidth = bR(.7, 1.6); q.beginPath(); q.moveTo(x, y); q.lineTo(x - l * .16, y + l); q.stroke(); } return k; })();
    const wheelC = bgId === 'night' ? (() => { const [k, q] = FXL.mk(124, 124, 2); q.translate(62, 62); q.strokeStyle = '#8fa8ff'; q.lineWidth = 2; for (const r of [50, 44]) { q.beginPath(); q.arc(0, 0, r, 0, TAU); q.stroke(); } q.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; q.beginPath(); q.moveTo(0, 0); q.lineTo(Math.cos(a) * 50, Math.sin(a) * 50); q.stroke(); } for (let i = 0; i < 12; i++) { const a = i * TAU / 12, col = ['255,106,138', '255,214,90', '106,232,255'][i % 3]; softD(q, Math.cos(a) * 51, Math.sin(a) * 51, 11, col, .9); elps(q, Math.cos(a) * 51, Math.sin(a) * 51, 4, 4, '#fff'); } elps(q, 0, 0, 5, 5, '#ffe08a', 1.4); return k; })() : null;
    const beamC = bgId === 'night' ? (() => { const [k, q] = FXL.mk(60, 340, 1); poly(q, [[28, 340], [32, 340], [60, 0], [0, 0]], lgr(q, 0, 340, 0, 0, [[0, 'rgba(190,215,255,.5)'], [1, 'rgba(190,215,255,0)']])); return k; })() : null;
    const sunC = (() => { const [k, q] = FXL.mk(320, 320, 1); softD(q, 160, 160, 160, bgId === 'monthend' ? '255,232,180' : '255,220,140', .95); if (bgId === 'monthend') elps(q, 160, 160, 34, 34, lgr(q, 0, 126, 0, 194, [[0, '#fffdf0'], [1, '#ffcf7a']])); return k; })();
    const FLK = bgId === 'friday' ? Array.from({ length: RM ? 34 : 84 }, () => ({ x: bR(0, W), y: bR(-20, HZ), k: Math.floor(br() * 3), v: bR(22, 60), p: bR(0, 6) })) : [], BEAD = bgId === 'rain' ? Array.from({ length: 11 }, () => ({ x: bR(30, W - 30), y: bR(-200, 400), v: bR(30, 110) })) : [], PPL = bgId === 'rain' ? Array.from({ length: 6 }, (_, i) => ({ x: bR(0, W), v: (i % 2 ? 1 : -1) * bR(16, 30), k: i % 5, p: br() * 6 })) : [];
    const FLOCK = bgId === 'sunset' || bgId === 'monthend' ? [0, 1].map(i => ({ x: bR(60, 700), y: 396 + i * 26, v: 20 + i * 9, n: 4 + i })) : [], CAR = bgId === 'night' || bgId === 'rain' ? Array.from({ length: 12 }, (_, i) => ({ x: bR(0, W), l: i % 2, v: bR(70, 130) })) : [];
    let gT = 0, trX = bR(200, 700), fl = 0, flAt = 3 + Math.random() * 3, boltX = 0;
    /* 뒤 층(구름 · 해 · 안개 · 번개): 도시 그림 뒤에 놓인 낮은 해상도 캔버스 */
    const drawBack = dt => { const g = clg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const sl = RM ? .4 : 1;
      if (bgId === 'sunset') { g.globalAlpha = .55 + .18 * Math.sin(gT * 1.3); g.drawImage(sunC, 306, 272); g.globalAlpha = 1; }
      if (bgId === 'monthend') { const y = 470 - 38 * Math.min(1, gT / 12); g.drawImage(sunC, 324, y - 160); }
      for (const o of CLD) { o.x += o.v * dt * sl; if (o.x > W + 20) o.x = -320; g.drawImage(o.k, o.x, o.y); }
      if (wheelC) { for (const [x, ph] of [[90, 0], [560, 2]]) { g.save(); g.translate(x, 480); g.rotate(Math.sin(gT * .35 * sl + ph) * .5); g.drawImage(beamC, -30, -340); g.restore(); } const px = (gT * 34) % (W + 120) - 60; g.fillStyle = '#cfd8ff'; g.fillRect(px, 404 - px * .03, 9, 2); if (Math.floor(gT * 2.4) % 2) { g.fillStyle = '#ff5a5a'; g.fillRect(px + 9, 403 - px * .03, 3, 3); } }
      if (bgId === 'rain' && !RM) { flAt -= dt; if (flAt <= 0) { flAt = 4.5 + Math.random() * 4; fl = 1; boltX = 120 + Math.random() * 600; tone(58, .5, 'sawtooth', .02, .25); } if (fl > 0) { fl = Math.max(0, fl - dt * 2.2); const a = fl > .8 ? 1 : fl < .55 && fl > .42 ? .7 : fl * .4; g.globalAlpha = a * .55; g.fillStyle = '#dff2ff'; g.fillRect(0, 0, W, HZ); g.globalAlpha = Math.min(1, a * 1.2); g.strokeStyle = '#fbffff'; g.lineWidth = 3; g.beginPath(); let bxx = boltX; g.moveTo(bxx, 240); for (let i = 1; i < 9; i++) { bxx += Math.sin(i * 7.3 + boltX) * 17; g.lineTo(bxx, 240 + i * 24); } g.stroke(); g.globalAlpha = 1; } } };
    /* 앞 층(열차 · 새 · 불빛 · 눈 · 비): 도시와 창틀 사이 */
    const drawFront = dt => { const g = fog; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1278, 750); g.setTransform(1.5, 0, 0, 1.5, 0, 0); const sl = RM ? .4 : 1;
      for (const w of TWK) if (Math.sin(gT * .5 + w[5]) > .55) { g.fillStyle = w[4]; g.fillRect(w[0], w[1], w[2], w[3]); }
      if (wheelC) { g.strokeStyle = '#5a6ab8'; g.lineWidth = 3; g.beginPath(); g.moveTo(92, 474); g.lineTo(112, 424); g.lineTo(132, 474); g.stroke(); g.save(); g.translate(112, 424); g.rotate(gT * .22 * sl); g.drawImage(wheelC, -56, -56, 112, 112); g.restore(); }
      for (const o of FOG) { o.x += o.v * dt * sl; if (o.x > W + 10) o.x = -340; g.drawImage(o.k, o.x, o.y); }
      if (bgId === 'sunset' || bgId === 'monthend' || bgId === 'friday') { trX += 92 * dt * sl; if (trX > W + 460) trX = -320; g.drawImage(trainC, trX, 440.5, 292, 28); }
      for (const o of CAR) { o.x += (o.l ? 1 : -1) * o.v * dt * sl; if (o.x > W + 40) o.x = -40; if (o.x < -40) o.x = W + 40; const y = o.l ? 489 : 477; g.fillStyle = bgId === 'rain' ? '#24333c' : '#070d24'; g.beginPath(); g.roundRect(o.x - 13, y - 7, 26, 8, 3); g.fill(); g.fillRect(o.x - 7, y - 11, 14, 5); const s = o.l ? 1 : -1; FXL.spr(g, 'glow', 'gold', o.x + s * 15, y - 3, 11, .95); FXL.spr(g, 'glow', 'red', o.x - s * 13, y - 3, 7, .9); }
      for (const f of FLOCK) { f.x += f.v * dt * sl; if (f.x > W + 120) f.x = -140; for (let i = 0; i < f.n; i++) { const s = i % 2 ? 1 : -1, r = Math.ceil(i / 2); g.drawImage(birdC[Math.round(1 + Math.sin(gT * 9 + i))], f.x - r * 17, f.y + s * r * 8 + Math.sin(gT * 2 + i) * 2, 18, 14); } }
      if (PPL.length) for (const p of PPL) { p.x += p.v * dt * sl; if (p.x > W + 30) p.x = -30; if (p.x < -30) p.x = W + 30; g.drawImage(walkC[p.k], Math.round(p.x) - 15, 460 + (Math.floor(gT * 5 + p.p) % 2), 30, 38); }
      if (bgId === 'rain') { const oy = (gT * 520 * sl) % 250, ox = -((gT * 83 * sl) % 284); for (let i = 0; i < 5; i++) for (let j = -1; j < 2; j++) g.drawImage(rainC, ox + i * 284 - 60, oy + j * 250, 284, 250);
        for (const b of BEAD) { b.y += b.v * (.4 + .6 * Math.max(0, Math.sin(gT * 1.7 + b.x))) * dt * sl; if (b.y > HZ) { b.y = -20; b.x = 30 + Math.random() * (W - 60); } g.fillStyle = 'rgba(225,243,250,.3)'; g.fillRect(b.x - .9, b.y - 46, 1.8, 44); g.fillStyle = 'rgba(235,250,255,.85)'; g.beginPath(); g.ellipse(b.x, b.y, 2.6, 3.8, 0, 0, TAU); g.fill(); } }
      for (const f of FLK) { f.y += f.v * dt * sl; f.x += Math.sin(gT * 1.2 + f.p) * 14 * dt; if (f.y > HZ) { f.y = -12; f.x = Math.random() * W; } const r = [3, 5, 8][f.k]; g.drawImage(flakeC[f.k], f.x - r, f.y - r, r * 2, r * 2); } };
    /* 잠자는 고양이: 두 장(숨쉬기) */
    const catC = [0, 1].map(k => { const [cn, q] = FXL.mk(70, 40, 2), y = 34; elps(q, 35, y + 1, 32, 4.6, 'rgba(10,6,16,.4)'); elps(q, 35, y - 1, 31, 5, LOOK.cur[0], 1.8); q.fillStyle = lgr(q, 0, 8, 0, y, [[0, '#ffb45e'], [1, '#d8782e']]); q.strokeStyle = '#4a2412'; q.lineWidth = 2; q.beginPath(); q.moveTo(10, y - 3); q.bezierCurveTo(8, 12 - k * 1.4, 26, 7 - k * 1.6, 42, 8 - k * 1.6); q.bezierCurveTo(60, 9 - k, 66, 22, 60, y - 3); q.closePath(); q.fill(); q.stroke(); q.strokeStyle = '#b85a20'; q.lineWidth = 3; q.lineCap = 'round'; for (const x of [34, 42, 50]) { q.beginPath(); q.moveTo(x, 10 - k * 1.4); q.lineTo(x + 2, 18); q.stroke(); } q.strokeStyle = '#4a2412'; q.lineWidth = 8.6; q.beginPath(); q.moveTo(58, y - 6); q.quadraticCurveTo(42, y + 1, 27, y - 5); q.stroke(); q.strokeStyle = '#f29a48'; q.lineWidth = 5; q.stroke(); poly(q, [[8, 19], [9, 8], [16, 14]], '#ffb45e', 1.8); poly(q, [[20, 13], [28, 8], [28, 19]], '#ffb45e', 1.8); elps(q, 18, 23, 12, 9.4, lgr(q, 0, 13, 0, 32, [[0, '#ffc070'], [1, '#e88a3a']]), 1.8); elps(q, 17, 27, 6, 3.6, '#fff4e2'); q.strokeStyle = '#4a2412'; q.lineWidth = 1.5; for (const x of [11.5, 22]) { q.beginPath(); q.arc(x, 21.4, 2.4, .2, Math.PI - .2); q.stroke(); } q.fillStyle = '#d8606a'; q.beginPath(); q.arc(16.8, 25, 1.3, 0, TAU); q.fill(); return cn; });
"""),

(r"""tone(294, .07, 'triangle', .035, .07); } };""",
r"""tone(294, .07, 'triangle', .035, .07); },
      wind: () => { tone(740, .1, 'sine', .04); tone(990, .12, 'sine', .035, .06); }, fire: () => { tone(330, .12, 'sawtooth', .03); tone(660, .14, 'triangle', .05, .05); }, gold: () => [988, 1319, 1760].forEach((f, i) => tone(f, .13, 'triangle', .045, i * .05)),
      crack: () => { tone(2400, .03, 'square', .03); tone(1700, .04, 'square', .03, .04); tone(95, .2, 'sawtooth', .06, .02); }, rub: () => [0, .06, .12].forEach((d, i) => tone(300 + i * 60, .04, 'sawtooth', .018, d)), boom: () => { tone(70, .32, 'sine', .14); tone(140, .16, 'square', .04); } };"""),

(r"""    /* ---------- 화면 뼈대 ---------- */
    const wrap = h('div', { class: 'fn' }); root.append(wrap);
    const bgc = document.createElement('canvas'); bgc.width = 852; bgc.height = 548; bgc.className = 'fn-bg'; bgc.getContext('2d').drawImage(A.bg(bgId), 0, 0);
    const amb = document.createElement('canvas'); amb.width = 852; amb.height = 400; amb.className = 'fn-bg'; amb.style.height = '400px'; const ag = amb.getContext('2d');
    const fx = document.createElement('canvas'); fx.width = 852; fx.height = 548; fx.className = 'fn-fx'; const xg = fx.getContext('2d');
    const prog = h('span', { class: 'fn-chip' }, `문장 0/${Gm.answer.length}`);
    const top = h('div', { class: 'fn-top' }, h('div', { class: 'fn-logo' }, h('img', { src: A.icon('door', 2), alt: '' }), '지력상사'),
      h('div', { class: 'fn-title' }, h('b', null, '지부장님, 먼저 ', h('em', null, '퇴근'), '하겠습니다!'), h('small', null, practice ? '연습 모드 · 틀리면 Backspace로 마지막 낱말을 지울 수 있습니다' : '낱말을 순서대로 눌러 퇴근 인사를 완성하라!')),
      prog, h('span', { class: 'fn-chip d' }, `${D.DIFF[dk].name} · ${D.CAT[Gm.cat].name}`));
    /* 지부장 얼굴(캔버스 2배) */
    const fc = document.createElement('canvas'); fc.width = 320; fc.height = 248; const fg = fc.getContext('2d');
    const bossbox = h('div', { class: 'fn-bossbox' }, h('div', { class: 'fn-face' }, fc), h('div', { class: 'fn-name' }, '지부장 지피티'));
    const blineT = h('span'), bline = h('div', { class: 'fn-bline' }, h('i', null, '지'), blineT);
    const tgtEms = Gm.toks.map((t, i) => h('em', null, (i && !t.tight ? ' ' : '') + t.text));
    const target = h('div', { class: 'fn-target' }, h('span', null, '목표'), h('p', null, ...tgtEms));
    const line = h('div', { class: 'fn-line' }), say = h('div', { class: 'fn-say' }, line);
    const stampEl = h('img', { class: 'fn-stamp', src: A.stamp(), alt: '' });
    /* 직원(도트 머리 + 몸, 2배, 정수 위치) */
    const SM = ODD_META.staff, SE = SM.staff[sid];
    const scv = document.createElement('canvas'); scv.width = 96; scv.height = 96; const sg = scv.getContext('2d');
    const staffBox = h('div', { class: 'fn-staff' }, scv, h('b', null, SE.name), h('small', null, practice ? '연습 중' : '퇴근 준비'));
    const bar = h('div', { class: 'fn-bar' }, h('i')), guide = h('div', { class: 'fn-guide' });
    const undoBtn = practice ? h('button', { class: 'fn-undo', type: 'button', disabled: true }, '↶ 마지막 취소', h('small', null, 'Backspace')) : null;
    const bot = h('div', { class: 'fn-bot' }, h('div', { class: 'fn-prog' }, bar, guide), staffBox); if (undoBtn) bot.append(undoBtn);
    const catEl = h('div', { class: 'fn-cat' }); catEl.style.backgroundImage = `url(${A.cat()})`; const zz = h('div', { class: 'fn-zz' }, 'z z');
    const grid = h('div', { class: 'fn-grid' }), zone = h('div', { class: 'fn-zone' }, h('i')), msg = h('div', { class: 'fn-msg' }), warn = h('div', { class: 'fn-warn' }, '자리가 바뀝니다!');
    const door = h('div', { class: 'fn-door' }, h('span', null, '비상구 · 퇴근'), h('b')), res = h('div', { class: 'fn-res' });
    wrap.append(bgc, amb, top, bossbox, bline, target, say, grid, zone, door, bot, catEl, zz, msg, warn, stampEl, res, fx);

    /* ---------- 낱말 버튼 15 ---------- */
    const SLOT = i => [27 + (i % 5) * 162, 228 + Math.floor(i / 5) * 70];
    const btns = Gm.buttons.map((t, i) => { const len = [...t.text].length;
      const b = h('button', { class: 'fn-w pop' + (len > 7 ? ' xs' : len > 5 ? ' s' : ''), type: 'button', 'data-id': t.id }, h('img', { src: A.icon(A.iconOf(t.text), 2), alt: '' }), h('b', null, t.text));
""",
r"""    /* ---------- 화면 뼈대(v12.8): 창밖 → 실내 → 지부장 액자 · 말풍선 기운 → 낱말 단추 → 효과 층 ---------- */
    const wrap = h('div', { class: 'fn fn28 live' }); root.append(wrap);
    root.append(h('style', null, `
.fn28{font-family:${KFAM};color:#2a1d14;background:${LOOK.sky[2][1]}}
.fn28 canvas.fn-cv{position:absolute;left:0;top:0;width:852px;height:548px;display:block;pointer-events:none}
.fn28 .fn-dim{position:absolute;inset:0;background:#0d0818;opacity:0;transition:opacity .3s;pointer-events:none;z-index:2}
.fn28.over .fn-dim{opacity:.7}.fn28.won .fn-dim{opacity:.22}
.fn28 .fn-fx{z-index:30}
.fn28 .fn-info{position:absolute;right:14px;top:12px;height:28px;display:flex;gap:6px;z-index:5}
.fn28 .fn-info span{height:28px;padding:0 10px;border-radius:9px;display:flex;align-items:center;white-space:nowrap;font-size:13px;font-weight:700;background:rgba(18,12,32,.86);border:2px solid ${LOOK.ac};color:#fff4dc}
.fn28 .fn-info .ck{min-width:112px;justify-content:center;font-variant-numeric:tabular-nums}.fn28 .fn-info .ck.lo{background:#a8261e;border-color:#ffd0a0;color:#fff}
.fn28 .fn-bline{left:214px;top:47px;width:auto;max-width:624px;height:34px;border-radius:12px;background:#fffdf6;border:2.5px solid #1d1530;padding:0 16px;font-size:16px;font-weight:700;color:#33245c;box-shadow:0 3px 0 rgba(10,6,24,.5);white-space:nowrap}
.fn28 .fn-bline:before{left:-15px;top:7px;border:7.5px solid transparent;border-left:0;border-right:14px solid #1d1530}
.fn28 .fn-bline:after{content:'';position:absolute;left:-9.5px;top:9.5px;border:5px solid transparent;border-left:0;border-right:11px solid #fffdf6}
.fn28 .fn-bline.alert{background:#fff0d6;border-color:#a83a14;color:#8a2c0c}.fn28 .fn-bline.alert:before{border-right-color:#a83a14}.fn28 .fn-bline.alert:after{border-right-color:#fff0d6}
.fn28 .fn-target{left:214px;top:87px;width:auto;max-width:624px;height:32px;border-radius:9px;background:rgba(18,12,32,.88);border:2px dashed ${LOOK.ac};color:#fff6dc;font-size:16.5px;font-weight:700;padding:0 14px 0 8px;gap:9px}
.fn28 .fn-target span{background:${LOOK.ac};color:#1d1220;font-size:12px;font-weight:700}
.fn28 .fn-target em.got{color:#ffd86a}
.fn28 .fn-say{left:214px;top:126px;width:624px;height:88px;border-radius:18px;background:#fffdf4;border:3px solid #2a1d14;padding:0 48px;word-break:keep-all;font-size:26px;font-weight:600;line-height:1.22;color:#6b5a48;box-shadow:0 4px 0 rgba(10,6,24,.6),inset 0 0 0 3px #f0e2c2;transition:border-color .2s,background .2s}
.fn28 .fn-say:before,.fn28 .fn-say:after{color:#b8a88e;font-family:Georgia,serif;font-size:46px;top:10px}
.fn28 .fn-say:after{top:38px;right:14px}
.fn28 .fn-say.h1{border-color:#3f86c8;color:#4a3c30;background:#f8fdff;box-shadow:0 4px 0 rgba(10,6,24,.6),inset 0 0 0 3px #bfe2f8}
.fn28 .fn-say.h2{border-color:#e0521e;color:#33201a;font-weight:700;background:#fff8ec;box-shadow:0 4px 0 rgba(10,6,24,.6),inset 0 0 0 3px #ffbe7a}
.fn28 .fn-say.h3,.fn28 .fn-say.gold{border-color:#d8930f;color:#1d100a;font-weight:700;background:#fffbe2;box-shadow:0 4px 0 rgba(10,6,24,.6),inset 0 0 0 4px #ffd34e}
.fn28 .fn-say.h1:before,.fn28 .fn-say.h1:after{color:#7ab8e6}.fn28 .fn-say.h2:before,.fn28 .fn-say.h2:after{color:#f08a4a}.fn28 .fn-say.h3:before,.fn28 .fn-say.h3:after,.fn28 .fn-say.gold:before,.fn28 .fn-say.gold:after{color:#e8ae2a}
.fn28 .fn-say.crk{border-color:#c8261c;background:#fff4f0;box-shadow:0 4px 0 rgba(10,6,24,.6),inset 0 0 0 3px #ffc4b8}
.fn28 .fn-say.hit{animation:fn28-hit .2s ease-out}
.fn28 .fn-say.long{font-size:23px}.fn28 .fn-say.xlong{font-size:20px}
.fn28 .fn-say .car{position:static;height:26px;border:0;border-radius:2px;background:#3b6fb0;will-change:auto}.fn28 .fn-say .car:after{display:none}
/* 공통 클릭 표시(네모 고리)는 낱말 글자를 덮어서 이 업무에서는 끔(단추마다 자기 효과가 있음) */
:has(.fn28.live)>.tapfx{display:none}
.fn28 .fn-say .t{animation:none}.fn28 .fn-say .t:not(.bad){display:inline}.fn28 .fn-say .t.bad{color:#c8261c;text-decoration:underline wavy #e2574c 2px;text-underline-offset:4px}
.fn28 .fn-say .t.fl{visibility:hidden}
.fn28 .fn-w{height:52px;border-radius:13px;border:2.5px solid #7a5426;background:linear-gradient(#fffefa,#f7ead0);box-shadow:0 4px 0 #4a2f14,0 7px 10px rgba(8,4,18,.35),inset 0 0 0 2px #fff;color:#1c120c;font-size:22px;font-weight:700;letter-spacing:-.2px;padding:0 4px;gap:0}
.fn28 .fn-w:before{content:'';position:absolute;inset:-5.5px -6.5px}
.fn28 .fn-w b{font-weight:700;position:relative}
.fn28 .fn-w.s{font-size:20px}.fn28 .fn-w.xs{font-size:18px;letter-spacing:-.5px}
.fn28 .fn-w i{position:absolute;left:-8px;top:-10px;width:25px;height:25px;border-radius:50%;background:#fff8e6;border:2px solid #7a5426;display:flex;align-items:center;justify-content:center;pointer-events:none}
.fn28 .fn-w i img{width:auto;height:auto;max-width:15px;max-height:14px;image-rendering:auto}
@media (hover:hover){.fn28 .fn-w:not(.sel):not(.off):not(.bad):hover{background:linear-gradient(#fff9d8,#ffdf80);border-color:#c27a10;box-shadow:0 5px 0 #7a4a0c,0 9px 12px rgba(8,4,18,.35),0 0 0 3px rgba(255,224,120,.5)}}
.fn28 .fn-w.sel{background:#8d8172;border-color:#4e443a;color:#e4dac8;box-shadow:inset 0 3px 0 rgba(0,0,0,.25);transform:translateY(3px)}
.fn28 .fn-w.sel i{opacity:.55}.fn28 .fn-w.sel:after{right:-7px;top:-9px;width:22px;height:22px;background:#c8261c;border:2px solid #fff;font-size:12px;font-weight:700}
.fn28 .fn-w.bad{background:#ffe2dc;border-color:#c8261c;color:#a01c14;box-shadow:0 4px 0 #7a1a12,0 0 0 3px rgba(226,87,76,.55)}
.fn28 .fn-w.off{opacity:.5;filter:none}.fn28 .fn-w.done{background:linear-gradient(#fff6c0,#ffd45c);border-color:#a86a10;color:#4a2c08}
.fn28 .fn-fly{padding:4px 13px;border-radius:12px;border:2.5px solid #c27a10;background:#fff9dc;box-shadow:0 5px 12px rgba(0,0,0,.4);font-size:20px;font-weight:700;color:#1c120c;transition:none;left:0;top:0;will-change:transform}
.fn28 .fn-guide{position:absolute;left:240px;top:512px;width:476px;height:28px;margin:0;min-height:0;padding:0 14px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:13.5px;font-weight:600;background:rgba(18,12,32,.86);border:2px solid ${LOOK.ac};color:#fff6dc;z-index:4;white-space:nowrap;pointer-events:none}
.fn28 .fn-guide span{overflow:hidden;text-overflow:ellipsis}
.fn28 .fn-guide em{color:#ffd86a;font-weight:700}.fn28 .fn-guide.bad{border-color:#ff8a7a;background:rgba(96,16,16,.92);color:#fff}
.fn28 .fn-undo{left:12px;top:484px;width:138px;height:52px;border-radius:13px;font-size:15px;font-weight:700;border:2.5px solid #4a3c8a;box-shadow:0 4px 0 #1d1540;z-index:5}
.fn28 .fn-undo small{font-size:11px;font-weight:600;margin-top:2px;color:#4a3c8a}
.fn28 .fn-place{position:absolute;left:14px;top:512px;height:28px;padding:0 12px;border-radius:9px;display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;background:rgba(18,12,32,.86);border:2px solid ${LOOK.ac};color:#fff4dc;z-index:4;pointer-events:none}.fn28 .fn-place em{font-style:normal;color:${LOOK.ac}}
.fn28 .fn-zone{border:3px solid rgba(140,240,170,.75);background:linear-gradient(rgba(8,40,26,.34),rgba(8,40,26,.5));box-shadow:inset 0 0 0 2px rgba(8,40,26,.5)}
.fn28 .fn-zone:before{font-size:13px;font-weight:700;color:#c8ffd8;left:14px;top:8px}
.fn28 .fn-zone i{height:3px;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(200,255,216,.6) 0 16px,transparent 16px 30px)}
.fn28 .fn-msg{left:246px;top:441px;width:360px;font-size:27px;font-weight:700;border:3px solid #ffd34e;background:rgba(18,12,32,.92);color:#ffe48a;text-shadow:none}
.fn28 .fn-warn{font-size:21px;font-weight:700;top:290px}
.fn28 .fn-exit{font-size:23px;font-weight:700;text-shadow:0 2px 0 #1a5a2c;border:3px solid #ffe48a}.fn28 .fn-exit img{image-rendering:auto}
.fn28 .fn-exit.in{animation:fn28-in .2s ease-out}
.fn28 .fn-fake{font-size:19px;font-weight:700;border:3px solid #54488e;background:linear-gradient(#f0eaff,#bdb0dc)}.fn28 .fn-fake img{image-rendering:auto;width:auto;height:auto;max-width:24px;max-height:22px}
.fn28 .hd{transition:opacity .14s}.fn28.over .hd,.fn28.won .hd,.fn28.won .hw{opacity:0!important;animation:none;pointer-events:none}
.fn28.fnlow .fn-low{opacity:1}
.fn28 .fn-low{position:absolute;inset:0;border:5px solid rgba(255,86,60,.75);opacity:0;transition:opacity .3s;pointer-events:none;z-index:29}
.fn28.flash:after{background:rgba(210,40,30,.2)}
.work.low:has(.fn28){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.fn28) #lowfx{display:none}.work.low:has(.fn28.over),.work.low:has(.fn28.won){box-shadow:none}
@keyframes fn28-in{from{opacity:0}}
@keyframes fn28-hit{0%{scale:1}40%{scale:1.018 1.05}100%{scale:1}}
@media (prefers-reduced-motion:reduce){.fn28.shake,.fn28 .fn-say.hit,.fn28 .fn-w.wob,.fn28 .fn-undo.need{animation:none}.fn28.flash:after{display:none}}`));
    const mkCv = (w, hh, z, cls) => { const k = document.createElement('canvas'); k.width = w; k.height = hh; k.className = 'fn-cv' + (cls ? ' ' + cls : ''); k.style.zIndex = z; return k; };
    skyC.className = cityC.className = roomC.className = 'fn-cv'; skyC.style.zIndex = cityC.style.zIndex = roomC.style.zIndex = 0;
    const clC = mkCv(W, H, 0), clg = clC.getContext('2d'), foC = mkCv(1278, 750, 0), fog = foC.getContext('2d'), stC = mkCv(1704, 336, 1), stg = stC.getContext('2d'), tpC = mkCv(1704, 472, 3), tg = tpC.getContext('2d'); foC.style.height = '500px'; stC.style.top = '380px'; stC.style.height = '168px'; tpC.style.height = '236px';
    const fx = document.createElement('canvas'); fx.width = 1704; fx.height = 1096; fx.className = 'fn-cv fn-fx'; const xg = fx.getContext('2d'); for (const q of [fog, stg, tg, xg]) q.imageSmoothingQuality = 'low';
    const clockEl = h('span', { class: 'ck' }), info = h('div', { class: 'fn-info hd' }, h('span', null, `${D.DIFF[dk].name} · ${D.CAT[Gm.cat].name}`), clockEl);
    const blineT = h('span'), bline = h('div', { class: 'fn-bline hw' }, blineT);
    const tgtEms = Gm.toks.map((t, i) => h('em', null, (i && !t.tight ? ' ' : '') + t.text));
    const target = h('div', { class: 'fn-target hd' }, h('span', null, '목표'), h('p', null, ...tgtEms));
    const line = h('div', { class: 'fn-line' }), say = h('div', { class: 'fn-say hd' }, line);
    const SM = ODD_META.staff, SE = SM.staff[sid];
    const guide = h('div', { class: 'fn-guide hd' }), dimEl = h('div', { class: 'fn-dim' }), lowEl = h('div', { class: 'fn-low hd' });
    const undoBtn = practice ? h('button', { class: 'fn-undo hd', type: 'button', disabled: true }, '↶ 마지막 취소', h('small', null, 'Backspace')) : null;
    const place = practice ? null : h('div', { class: 'fn-place hd' }, LOOK.name, h('em', null, LOOK.when));
    const grid = h('div', { class: 'fn-grid hd' }), zone = h('div', { class: 'fn-zone hd' }, h('i')), msg = h('div', { class: 'fn-msg hd' }), warn = h('div', { class: 'fn-warn hd' }, '자리가 바뀝니다!');
    wrap.append(skyC, clC, cityC, foC, roomC, stC, dimEl, tpC, info, bline, target, say, grid, zone, guide, lowEl, msg, warn, fx); if (undoBtn) wrap.append(undoBtn); if (place) wrap.append(place);

    /* ---------- 낱말 버튼 15 ---------- */
    const SLOT = i => [27 + (i % 5) * 162, 228 + Math.floor(i / 5) * 58];
    const btns = Gm.buttons.map((t, i) => { const len = [...t.text].length;
      const b = h('button', { class: 'fn-w pop' + (len > 7 ? ' xs' : len > 5 ? ' s' : ''), type: 'button', 'data-id': t.id }, h('i', null, h('img', { src: A.icon(A.iconOf(t.text), 6), alt: '' })), h('b', null, t.text));
"""),

(r"""exitT = 0, exitPos = null, intrDone = false, reshDone = false;""",
r"""exitT = 0, exitPos = null, intrDone = false, reshDone = false; const flying = new Set(), trailP = [];"""),

(r"""guide.innerHTML = s;""",
r"""guide.innerHTML = `<span>${s}</span>`;"""),

(r"""' bad' : '') + (waitLast && i === picked.length - 1 ? ' w' : '') }, t.text));""",
r"""' bad' : '') + (flying.has(id) ? ' fl' : ''), 'data-id': id }, t.text));"""),

(r"""      const w = line.querySelector('.w'); if (w) w.style.visibility = 'hidden';
      tgtEms""",
r"""      say.classList.toggle('crk', !!wrongPending); for (const i of [1, 2, 3]) say.classList.toggle('h' + i, heat === i && !wrongPending);
      tgtEms"""),

(r"""      bar.firstChild.style.width = (k / Gm.answer.length * 100) + '%'; bar.classList.toggle('full', k >= Gm.answer.length); prog.textContent = `문장 ${k}/${Gm.answer.length}`;
""",
r""""""),

(r"""    const fly = (B, onEnd) => { const w = line.querySelector('.w'); let tx = 520, ty = 160;
      if (w) { const r = w.getBoundingClientRect(); [tx, ty] = toStage(r.left, r.top); }
      const [x, y] = SLOT(B.slot), f = h('div', { class: 'fn-fly' }, B.t.text); f.style.left = (x + 10) + 'px'; f.style.top = (y + 12) + 'px'; wrap.append(f);
      requestAnimationFrame(() => { f.style.transform = `translate(${Math.round(tx - x - 20)}px,${Math.round(ty - y - 18)}px) scale(.92)`; });
      c.after(270, () => { f.remove(); onEnd(); }); c.cleanup(() => f.remove()); };""",
r"""    /* 이을수록 말이 뜨거워짐: 바람 → 불꽃 → 금빛 */
    const heatOf = () => { const n = Gm.answer.length; return streak <= 0 ? 0 : streak >= n - 1 ? 3 : streak >= Math.max(2, Math.ceil(n / 2)) ? 2 : 1; };
    const setHeat = () => { const v = heatOf(); if (v === heat) return; const up = v > heat; heat = v; heatT = 0; if (up) { snd(['', 'wind', 'fire', 'gold'][v]); FXL.burst(SX + SW, SY + SH / 2, N_(6 + v * 5), { c: [['white', 'sky'], ['fire', 'gold'], ['gold', 'white']][v - 1], ang: 0, spread: .8, sp: 150 + v * 30, g: 60, life: .5, h: SH }); FXL.burst(SX, SY + SH / 2, N_(4 + v * 4), { c: [['white', 'sky'], ['fire', 'gold'], ['gold', 'white']][v - 1], ang: Math.PI, spread: .8, sp: 110, g: 60, life: .4, h: SH }); } };
    /* 낱말이 단추에서 말풍선 자기 자리로 날아가 꽂힘(꼬리빛은 효과 층에서) */
    const fly = (B, onEnd) => { const w = line.querySelector(`[data-id="${B.t.id}"]`), [x, y] = SLOT(B.slot), f = h('div', { class: 'fn-fly' }, B.t.text); wrap.append(f); const r = w ? boxOf(w) : [SX + 60, SY + 28, 60, 30], fw = boxOf(f)[2];
      const o = { id: B.t.id, el: f, w: fw, x0: x + 75 - fw / 2, y0: y + 7, x1: r[0] + r[2] / 2 - fw / 2, y1: r[1] + r[3] / 2 - 18, lift: 20 + Math.random() * 22, t: 0, tr: [], c: ['white', 'sky', 'fire', 'gold'][heat], cb: () => { onEnd(r); } }; f.style.transform = `translate(${o.x0}px,${o.y0}px)`; FLY.push(o); };"""),

(r"""    /* ---------- 지부장 얼굴 · 애니 10 ---------- */
    const FIMG = {}; for (const m of ['idle', 'smug', 'shock', 'sus', 'angry', 'down']) { const im = new Image(); im.src = BOSS_FACE[m]; FIMG[m] = im; }
    const boss = { face: 'blank', t: 0, a: {}, blinkAt: 1.6,
      set(f) { this.face = f; cov.face.add(f); },
      play(a, s) { this.a[a] = s; cov.anim.add(a); } };
    boss.set('blank');
    const drawBoss = dt => {
      boss.t += dt; for (const a in boss.a) boss.a[a] = Math.max(0, boss.a[a] - dt);
      const F = FN_FACE[boss.face], base = F[0], ov = F[1], md = F[2], im = FIMG[base], a = boss.a, t = boss.t;
      if (t > boss.blinkAt) { boss.play('blink', .13); boss.blinkAt = t + 2.2 + Math.random() * 2.6; }
      let dx = 0, dy = Math.round(Math.sin(t * 2) * 1), rot = md === 'tilt' ? .11 : 0, sy = 1;
      if (a.nod) dy += Math.sin((1 - a.nod / .5) * Math.PI * 2) * 4;
      if (a.sway) dx += Math.sin(t * 3.2) * 3;
      if (a.surprise) dy -= Math.sin(a.surprise / .4 * Math.PI) * 10;
      if (a.talk) sy = 1 + Math.sin(t * 26) * .014;
      const g = fg; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 248); g.setTransform(2, 0, 0, 2, 0, 0);
      g.save(); g.translate(80 + dx, 70 + dy); g.rotate(rot); g.scale(1, sy); g.translate(-80, -70);
      if (im.complete && im.naturalWidth) {
        g.filter = md === 'grey' ? 'grayscale(.65) brightness(1.06)' : md === 'red' ? 'saturate(1.4)' : md === 'dim' ? 'brightness(.9) contrast(1.06)' : md === 'flat' ? 'saturate(.82)' : 'none';
        g.drawImage(im, -4, -24, 168, 168); g.filter = 'none';
        if (md === 'red') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,50,30,.16)'; g.fillRect(-10, -30, 190, 190); g.globalCompositeOperation = 'source-over'; }
        const E = FN_EYE[base];
        if (E) { g.save(); g.translate(-4, -24); g.scale(.7, .7);
          if (a.blink) for (const [ex, ey, rx, ry] of E.eyes) { g.fillStyle = '#e3a47f'; g.beginPath(); g.ellipse(ex, ey, rx + 2, ry + 3, 0, 0, 7); g.fill(); g.strokeStyle = '#6a3f30'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(ex - rx, ey + 1); g.quadraticCurveTo(ex, ey + 4, ex + rx, ey + 1); g.stroke(); }
          if (a.glasses) { const p = 1 - a.glasses / .5; for (const [lx, ly, lr] of E.lens) { g.save(); g.beginPath(); g.arc(lx, ly, lr - 3, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.7)'; g.translate(lx - lr * 1.6 + p * lr * 3.2, ly); g.rotate(.6); g.fillRect(-4, -lr * 1.5, 8, lr * 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(7, -lr * 1.5, 3, lr * 3); g.restore(); } }
          g.restore(); }
      }
      g.restore();
      /* 덧그림 */
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (ov === 'dots' || a.wait) { g.fillStyle = '#fff'; g.strokeStyle = '#2a2356'; g.lineWidth = 1.5; g.beginPath(); g.roundRect ? g.roundRect(116, 6, 36, 18, 8) : g.rect(116, 6, 36, 18); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = Math.floor(t * 4) % 3 === i ? '#2a2356' : '#a99ed8'; g.fillRect(123 + i * 9, 13, 4, 4); } }
      if (ov === 'question') { g.font = "bold 26px 'Galmuri Display',sans-serif"; g.lineWidth = 4; g.strokeStyle = '#fff'; const y = 30 + Math.sin(t * 5) * 2; g.strokeText('?', 140, y); g.fillStyle = '#5a3a9a'; g.fillText('?', 140, y); }
      if (ov === 'sweat') { const y = 30 + (t * 16) % 14; g.fillStyle = '#9fd4ff'; g.beginPath(); g.moveTo(126, y - 7); g.quadraticCurveTo(132, y + 2, 126, y + 4); g.quadraticCurveTo(120, y + 2, 126, y - 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(124, y - 1, 2, 2); }
      if (ov === 'note') { const y = 26 + Math.sin(t * 4) * 3; g.font = "bold 22px sans-serif"; g.fillStyle = '#ffd36a'; g.strokeStyle = '#7a4a10'; g.lineWidth = 3; g.strokeText('♪', 142, y); g.fillText('♪', 142, y); }
      if (ov === 'lines') { g.strokeStyle = 'rgba(70,70,110,.7)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40 + i * 10, 2); g.lineTo(40 + i * 10, 18 + (i % 2) * 6); g.stroke(); } }
      if (ov === 'steam') for (let i = 0; i < 3; i++) { const p = (t * .9 + i / 3) % 1; g.fillStyle = `rgba(255,255,255,${.8 - p * .8})`; g.beginPath(); g.arc(62 + i * 18 + Math.sin(p * 6) * 3, 22 - p * 20, 5 + p * 5, 0, 7); g.fill(); }
      if (ov === 'ok' || a.approve) { const s = a.approve ? 1 + a.approve * 1.6 : 1; g.save(); g.translate(132, 98); g.rotate(-.2); g.scale(s, s); g.strokeStyle = '#d23a2e'; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 15, 0, 7); g.stroke(); g.fillStyle = '#d23a2e'; g.font = "bold 10px 'Galmuri11',sans-serif"; g.fillText('승인', 0, 1); g.restore(); }
      if (a.coffee) { const p = 1 - a.coffee / 1.2, y = 124 - Math.sin(p * Math.PI) * 30; g.fillStyle = '#fffaf0'; g.fillRect(14, y, 20, 18); g.fillStyle = '#6b3f1e'; g.fillRect(16, y + 2, 16, 4); g.strokeStyle = '#fffaf0'; g.lineWidth = 3; g.beginPath(); g.arc(35, y + 9, 5, -1.3, 1.3); g.stroke(); g.strokeStyle = '#2a1d14'; g.lineWidth = 1; g.strokeRect(14, y, 20, 18);
        for (let i = 0; i < 2; i++) { const q = (t * 1.2 + i / 2) % 1; g.fillStyle = `rgba(255,255,255,${.7 - q * .7})`; g.fillRect(20 + i * 6 + Math.sin(q * 7) * 2, y - 4 - q * 14, 3, 4); } }
      if (a.paper) { const p = a.paper / 1, sx = Math.cos(p * Math.PI * 3); g.save(); g.translate(132, 96); g.scale(sx || .05, 1); g.fillStyle = sx > 0 ? '#fffaf0' : '#e8e0cc'; g.fillRect(-15, -20, 30, 40); g.strokeStyle = '#2a1d14'; g.lineWidth = 1; g.strokeRect(-15, -20, 30, 40); g.fillStyle = '#9a8a68'; for (let i = 0; i < 5; i++) g.fillRect(-10, -13 + i * 6, 20, 2); g.restore(); }
    };
    /* ---------- 직원 그리기 ---------- */
    const staff = { mood: 'neutral', bow: 0, t: 0, until: 0, then: 'focus', blinkAt: 1.2 };
    const setStaff = (m, sec, then) => { staff.mood = m; cov.staff.add(m); staff.until = sec ? staff.t + sec : 0; staff.then = then || 'focus'; };
    /* 직원: 사용자 제공 전신 그림(STAFF_FULL) 그대로 — 카드는 얼굴 · 가슴, 퇴근할 때는 전신. 실제 화면 픽셀 크기 캔버스에 고품질로 줄여 그림(늘이기 · 뒤집기 없음) */
    const SF = STAFF_FULL[sid], sImg = staffImg(sid);
    const fitCv = cv => { const r = cv.getBoundingClientRect(); if (!r.width) return null; const dpr = window.devicePixelRatio || 1, W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } const g = cv.getContext('2d'); g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; return [g, W, H]; };
    /* 표정 대신 작은 표시(땀 · ! · ♪) */
    const emote = (g, kind, u, t, x, y) => { if (!kind) return; g.save(); g.translate(x, y);
      if (kind === 'sweat') { const d = Math.floor(t * 3) % 2 ? u : 0; g.fillStyle = '#9fd4ff'; g.strokeStyle = '#2d5d8a'; g.lineWidth = Math.max(1, u * .8); g.beginPath(); g.moveTo(0, -6 * u + d); g.quadraticCurveTo(5 * u, 2 * u + d, 0, 4 * u + d); g.quadraticCurveTo(-5 * u, 2 * u + d, 0, -6 * u + d); g.fill(); g.stroke(); }
      else { g.font = `900 ${Math.round(16 * u)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = Math.max(2, 3 * u); g.strokeStyle = '#1b1530'; g.fillStyle = kind === '!' ? '#ffd54a' : '#ffb3d1'; g.strokeText(kind, 0, 0); g.fillText(kind, 0, 0); }
      g.restore(); };
    const MOOD = { fluster: 'sweat', startled: '!', caught: 'sweat', smile: '♪', relief: '♪' };
    const drawStaff = dt => { staff.t += dt; if (staff.until && staff.t > staff.until) setStaff(staff.then);
      const f = fitCv(scv); if (!f || !(sImg.complete && sImg.naturalWidth)) return; const [g, W, H] = f, u = W / 96, m = staff.mood, t = staff.t, [bx, by, bs] = SF.bust;
      let ox = 0, oy = (Math.sin(t * 2.2) > .6 ? 1 : 0) + staff.bow * 2;
      if (m === 'fluster') ox = Math.floor(t * 18) % 2 ? 1 : -1; else if (m === 'startled') oy -= 3; else if (m === 'smile' || m === 'relief') oy -= Math.round(Math.abs(Math.sin(t * 8)) * 2); else if (m === 'caught') oy += 2;
      g.drawImage(sImg, bx, by, bs, bs, Math.round(ox * u), Math.round((4 + oy) * u), W, H);
      emote(g, MOOD[m], u, t, 80 * u, 16 * u); };

    /* ---------- 입자 ---------- */
    const P = []; const spark = (x, y, n, cols, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (sp || 120) * (.4 + Math.random() * .8); P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, l: .6 + Math.random() * .5, c: cols[i % cols.length], s: 2 + Math.floor(Math.random() * 3) }); } };
    const drawFx = dt => { xg.clearRect(0, 0, 852, 548); for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.l -= dt; if (p.l <= 0) { P.splice(i, 1); continue; } p.vy += 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt; xg.globalAlpha = Math.min(1, p.l * 2); xg.fillStyle = p.c; xg.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); } xg.globalAlpha = 1; };
    const drops = bgId === 'rain' ? Array.from({ length: 110 }, () => [Math.random() * 852, Math.random() * 400, 260 + Math.random() * 160]) : null;
    let ambT = 0; const drawAmb = dt => { if (!drops) return; ambT += dt; if (ambT < 1 / 30) return; const d = ambT; ambT = 0; ag.clearRect(0, 0, 852, 400); ag.strokeStyle = 'rgba(210,225,255,.35)'; ag.lineWidth = 1;
      ag.beginPath(); for (const p of drops) { p[1] += p[2] * d; p[0] -= p[2] * d * .2; if (p[1] > 400) { p[1] = -10; p[0] = Math.random() * 900; } ag.moveTo(p[0], p[1]); ag.lineTo(p[0] - 3, p[1] + 12); } ag.stroke(); };

""",
r"""    /* ---------- 지부장 액자(v12.8): BOSS_FACE 원본 상반신 + 표정마다 달라지는 테두리 · 조명 · 기운 ---------- */
    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d', { willReadFrequently: true }); tq.drawImage(im, 0, 0, P, P);
      const d = tq.getImageData(0, 0, P, P).data, A = (x, y) => d[(y * P + x) * 4 + 3], C = (x, y) => { const i = (y * P + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const yb = P - 2, isSkin = c => c[0] > 160 && c[0] - c[2] > 40, isBlue = c => c[2] > c[0] + 25; let xL = 0, xR = P - 1; while (xL < P - 1 && A(xL, yb) < 128) xL++; while (xR > 0 && A(xR, yb) < 128) xR--;
      let sL = -1, sR = -1, sk = [0, 0, 0], ns = 0; for (let x = xL + 12; x <= xR - 12; x++) { const c = C(x, yb); if (isSkin(c) && A(x, yb) > 200) { if (sL < 0) sL = x; sR = x; sk = sk.map((v, j) => v + c[j]); ns++; } }
      let n = 0, bs = [0, 0, 0]; for (let y = P - 16; y < P; y++) for (let x = xL; x <= xR; x++) { if (A(x, y) < 220) continue; const c = C(x, y); if (isBlue(c)) { bs = bs.map((v, j) => v + c[j]); n++; } }
      const base = n ? bs.map(v => v / n) : [67, 86, 148], col = (k2, a) => `rgba(${base.map(v => Math.round(Math.min(255, v * k2))).join(',')},${a == null ? 1 : a})`, skinRGB = ns ? sk.map(v => Math.round(v / ns)) : [228, 154, 117], skinC = `rgb(${skinRGB.join(',')})`, skinA = a => `rgba(${skinRGB.join(',')},${a})`;
      const cutAt = x => { for (let y = 150; y < P; y++) if (A(x, y) > 128) return y; return P; }, cR = xR >= P - 2 ? cutAt(P - 1) : P, cL = xL <= 1 ? cutAt(0) : P;
      const topAt = x => { for (let y = P - 46; y < P; y++) if (A(Math.max(0, Math.min(P - 1, x)), y) > 128) return y; return P - 4; };
      const s = D / P, pad = 34, bh = BH / s, Wp = P + pad * 2, Hp = P + bh, k = document.createElement('canvas'), sc = s * 2; k.width = Math.ceil(Wp * sc); k.height = Math.ceil(Hp * sc); const q = k.getContext('2d'); q.scale(sc, sc); q.translate(pad, 0);
      const yT = P - 6, yB = P + bh, L = cL < P ? [[0, cL + 2], [-18, cL + 12], [-26, cL + 40], [-28, yB]] : [[xL + 2, yT], [xL - 12, yT + 6], [xL - 18, yT + 30], [xL - 20, yB]], Rr = cR < P ? [[P - 1, cR + 2], [P + 17, cR + 12], [P + 25, cR + 40], [P + 27, yB]] : [[xR - 2, yT], [xR + 12, yT + 6], [xR + 18, yT + 30], [xR + 20, yB]];
      const side = (pts, first) => { if (first) q.moveTo(pts[0][0], pts[0][1]); else q.lineTo(pts[0][0], pts[0][1]); q.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); q.lineTo(pts[3][0], pts[3][1]); };
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]);
      for (let x = Rr[0][0]; x >= L[0][0]; x -= 3) q.lineTo(x, topAt(x) + 4); q.closePath();
      const gr = q.createLinearGradient(0, yT, 0, yB); gr.addColorStop(0, col(1)); gr.addColorStop(.55, col(.86)); gr.addColorStop(1, col(.7)); q.fillStyle = gr; q.fill();
      q.beginPath(); side(L, true); q.lineTo(Rr[3][0], Rr[3][1]); q.lineTo(Rr[2][0], Rr[2][1]); q.quadraticCurveTo(Rr[1][0], Rr[1][1], Rr[0][0], Rr[0][1]); q.strokeStyle = '#1d1b22'; q.lineWidth = 3.5; q.lineJoin = 'round'; q.stroke();
      q.strokeStyle = col(.74); q.lineWidth = 3; q.lineCap = 'round'; for (const [x0, dx] of [[L[2][0], 1], [Rr[2][0], -1]]) { q.beginPath(); q.moveTo(x0 + dx * 26, P + 18); q.quadraticCurveTo(x0 + dx * 30, P + bh * .5, x0 + dx * 28, yB); q.stroke(); }
      let vm = P / 2, vd = 0; if (sL >= 0 && sR - sL > 6) { vm = (sL + sR) / 2; vd = Math.min(bh * .45, (sR - sL) * .8 + 10); q.fillStyle = skinC; q.beginPath(); q.moveTo(sL - 1, yT); q.lineTo(sR + 1, yT); q.lineTo(vm, P + vd); q.closePath(); q.fill();
        q.fillStyle = 'rgba(120,60,40,.18)'; q.beginPath(); q.moveTo(vm - (sR - sL) * .25, P); q.lineTo(vm + (sR - sL) * .25, P); q.lineTo(vm, P + vd * .8); q.fill();
        q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.lineJoin = 'round'; q.beginPath(); q.moveTo(sL - 3, yT); q.lineTo(vm, P + vd); q.lineTo(sR + 3, yT); q.stroke(); q.strokeStyle = 'rgba(90,100,130,.5)'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(sL - 7, yT); q.lineTo(vm, P + vd + 4); q.lineTo(sR + 7, yT); q.stroke(); }
      q.drawImage(im, 0, 0, P, P);
      q.save(); q.globalCompositeOperation = 'source-atop'; const BND = 30, og = q.createLinearGradient(0, P - BND, 0, P); og.addColorStop(0, col(1, 0)); og.addColorStop(.6, col(1, .55)); og.addColorStop(1, col(1, 1)); q.fillStyle = og;
      if (sL >= 0 && sR - sL > 6) { q.fillRect(-pad, P - BND, sL - 6 + pad, BND); q.fillRect(sR + 6, P - BND, P + pad - sR - 6, BND);
        const kg = q.createLinearGradient(0, P - 14, 0, P); kg.addColorStop(0, skinA(0)); kg.addColorStop(1, skinA(.9)); q.fillStyle = kg; q.beginPath(); q.moveTo(sL + 2, P - 14); q.lineTo(sR - 2, P - 14); q.lineTo(sR, P); q.lineTo(sL, P); q.fill();
        q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#cfd8e6'; q.lineWidth = 6; q.beginPath(); q.moveTo(sL - 3, P - 4); q.lineTo(vm, P + vd); q.lineTo(sR + 3, P - 4); q.stroke(); }
      else q.fillRect(-pad, P - BND, P + pad * 2, BND); q.restore();
      return { c: k, x: pad * s, w: Wp * s, h: Hp * s, shirt: col(1) };
    };
    const STY = { calm: [['#d8d2f8', '#8a7fd0', '#4a4092'], ['#fff0b8', '#e0a83c', '#8a5a16'], '190,176,255'], warm: [['#fff6d0', '#ffc76a', '#c27428'], ['#fffbe0', '#ffc845', '#a86a12'], '255,206,110'], think: [['#c8f0ee', '#58a6b4', '#265470'], ['#e0fafa', '#62bccc', '#256878'], '120,220,230'],
      cold: [['#e4f3ff', '#76a6e2', '#2c4a90'], ['#f0f9ff', '#8cbcf0', '#345c9e'], '150,205,255'], gray: [['#dcdfe4', '#8f95a6', '#484d5e'], ['#f0f2f6', '#a8aebc', '#565c6c'], '190,196,214'], pink: [['#ffeaf4', '#f796be', '#a83f7c'], ['#fff0d0', '#f6a8bc', '#a0456c'], '255,160,200'],
      fire: [['#ffc858', '#ea4a22', '#6a0f14'], ['#ffd890', '#ea4a2c', '#741010'], '255,92,40'], gold: [['#fffde8', '#ffd95e', '#cc8414'], ['#ffffee', '#ffd548', '#a8700f'], '255,220,100'] };
    const STYOF = { basic: 'calm', blank: 'calm', smile: 'warm', wait: 'calm', doubt: 'think', tilt: 'think', flustered: 'cold', frown: 'fire', happy: 'pink', dumb: 'gray', approve: 'gold', comic: 'fire' };
    const FX0 = 16, FY0 = 12, FW = 184, FH = 200, FRM = {}, BD = 154, BHX = 20;
    const frmOf = k => FRM[k] || (FRM[k] = (() => { const [b1, b2, b3] = STY[k][0], [f1, f2, f3] = STY[k][1], [a, q] = FXL.mk(FW, FH, 2); q.fillStyle = rgr(q, FW / 2, 64, 130, [[0, b1], [.5, b2], [1, b3]]); q.fillRect(6, 6, FW - 12, 164);
      if (k === 'warm' || k === 'gold' || k === 'pink' || k === 'fire' || k === 'cold') { q.save(); q.beginPath(); q.rect(6, 6, FW - 12, 164); q.clip(); q.translate(FW / 2, 92); q.fillStyle = k === 'cold' ? 'rgba(255,255,255,.34)' : 'rgba(255,255,255,.2)'; for (let i = 0; i < (k === 'cold' ? 30 : 12); i++) { const n = k === 'cold' ? 30 : 12, an = i * TAU / n, w = k === 'cold' ? .035 : .13, r0 = k === 'cold' ? 74 + (i * 37 % 16) : 0; q.beginPath(); q.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); q.lineTo(Math.cos(an - w) * 170, Math.sin(an - w) * 170); q.lineTo(Math.cos(an + w) * 170, Math.sin(an + w) * 170); q.fill(); } q.restore(); }
      if (k === 'gray') { q.strokeStyle = 'rgba(40,44,60,.4)'; q.lineWidth = 2; for (let i = 0; i < 14; i++) { q.beginPath(); q.moveTo(14 + i * 12, 6); q.lineTo(14 + i * 12, 30 + (i * 29) % 34); q.stroke(); } }
      if (k === 'think') { q.fillStyle = 'rgba(255,255,255,.2)'; poly(q, [[66, 6], [118, 6], [164, 170], [20, 170]], 'rgba(255,255,255,.2)'); }
      const [f, u] = FXL.mk(FW, FH, 2); u.beginPath(); u.roundRect(0, 0, FW, FH, 13); u.roundRect(9, 9, FW - 18, 156, 7); u.fillStyle = lgr(u, 0, 0, 0, FH, [[0, f1], [.25, f2], [.75, f2], [1, f3]]); u.fill('evenodd'); u.strokeStyle = INK; u.lineWidth = 2.6; u.beginPath(); u.roundRect(1.3, 1.3, FW - 2.6, FH - 2.6, 12); u.stroke(); u.beginPath(); u.roundRect(9, 9, FW - 18, 156, 7); u.stroke(); u.strokeStyle = 'rgba(255,255,255,.65)'; u.lineWidth = 1.4; u.beginPath(); u.roundRect(4, 4, FW - 8, FH - 8, 10); u.stroke();
      for (const [x, y] of [[6, 172], [FW - 6, 172]]) { u.fillStyle = f3; u.beginPath(); u.arc(x + (x < 20 ? 6 : -6), y + 14, 3, 0, TAU); u.fill(); u.fillStyle = f1; u.beginPath(); u.arc(x + (x < 20 ? 5.4 : -6.6), y + 13.4, 1.6, 0, TAU); u.fill(); }
      bx(u, 24, 169, FW - 48, 25, 6, '#2c2144', '#150e26', 2); KT(u, '지부장 지피티', FW / 2, 182, 14.5, f1); return { a, f }; })());
    const FIMG = {}, FBUST = {}; for (const m of ['idle', 'smug', 'shock', 'sus', 'angry', 'down']) { const im = new Image(); im.src = BOSS_FACE[m]; FIMG[m] = im; }
    /* 색을 바꾼 상반신은 한 번만 구움(매 프레임 필터 없음) */
    const faceOf = (base, md) => { const key = base + (md === 'grey' || md === 'red' || md === 'dim' ? md : ''); if (key in FBUST) return FBUST[key]; const im = FIMG[base]; if (!(im.complete && im.naturalWidth)) return null;
      try { const src = key === base ? mkBust(im, BD, BHX) : faceOf(base, ''); if (key === base) { if (base === 'down') { const q = src.c.getContext('2d'), s = src.w / (240 + 68); q.save(); q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(src.x + 199 * s, 0, 60 * s, 128 * s); q.restore(); } return FBUST[key] = src; }
        const k = document.createElement('canvas'); k.width = src.c.width; k.height = src.c.height; const q = k.getContext('2d'); q.filter = md === 'grey' ? 'grayscale(.65) brightness(1.06)' : md === 'dim' ? 'brightness(.9) contrast(1.06)' : 'saturate(1.35)'; q.drawImage(src.c, 0, 0); q.filter = 'none'; if (md === 'red') { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,50,30,.18)'; q.fillRect(0, 0, k.width, k.height); } return FBUST[key] = Object.assign({}, src, { c: k }); } catch (e) { console.error('final bust ' + e); return FBUST[key] = null; } };
    ['idle', 'sus', 'down', 'shock', 'smug', 'angry'].forEach((m, i) => { const go = () => c.after(20 + i * 70, () => { faceOf(m, ''); if (m === 'angry') faceOf('angry', 'red'); if (m === 'shock') faceOf('shock', 'grey'); }); if (m === 'idle' && FIMG.idle.complete && FIMG.idle.naturalWidth) faceOf('idle', ''); else if (FIMG[m].complete && FIMG[m].naturalWidth) go(); else FIMG[m].addEventListener('load', () => { if (m === 'idle') faceOf('idle', ''); else go(); }, { once: true }); });
    frmOf('calm'); ['warm', 'think', 'cold', 'pink', 'gray', 'fire', 'gold'].forEach((k, i) => c.after(90 + i * 60, () => frmOf(k)));
    const boss = { face: 'blank', t: 0, a: {}, blinkAt: 1.6, from: 'calm', to: 'calm', mix: 1, push: 9,
      set(f) { const s = STYOF[f] || 'calm'; if (s !== this.to) { this.from = this.to; this.to = s; this.mix = 0; if (phase !== 'intro') moodFx(s); } this.face = f; cov.face.add(f); },
      play(a, s) { this.a[a] = s; cov.anim.add(a); } };
    /* 표정이 바뀌는 순간 액자에서 터지는 효과 */
    const BCX = FX0 + FW / 2, BCY = FY0 + 88, moodFx = s => { const col = { calm: 'violet', warm: 'gold', think: 'ice', cold: 'blue', gray: 'white', pink: 'pink', fire: 'fire', gold: 'gold' }[s], P4 = [[FX0, FY0 + 80, Math.PI], [FX0 + FW, FY0 + 80, 0], [BCX, FY0, -Math.PI / 2]]; FXL.flare(BCX, BCY, 130, col, .4, .5);
      for (const [x, y, an] of P4) { if (s === 'cold') FXL.burst(x, y, N_(5), { k: 'ink', c: ['#bfe6ff', '#8accff'], ang: an, spread: .9, sp: 130, g: 330, s: 3.4, life: .7, h: 60 }); else if (s === 'fire') FXL.burst(x, y, N_(9), { c: ['fire', 'gold', 'red'], ang: an, spread: .9, sp: 190, g: -60, life: .6, h: 60 }); else if (s === 'warm' || s === 'gold') FXL.burst(x, y, N_(5), { k: 'star', c: 'gold', ang: an, spread: 1, sp: 110, g: 40, s: 7, life: .7, h: 60 }); else if (s === 'pink') FXL.burst(x, y, N_(5), { k: 'conf', c: ['#ff9ac0', '#ffd0e0', '#ffe48a'], ang: an, spread: 1, sp: 130, g: 160, s: 3, life: .8, h: 60 }); else if (s === 'gray') FXL.burst(x, y, N_(4), { k: 'smoke', c: 'rgba(214,218,230,.9)', ang: an, spread: 1, sp: 60, g: -20, s: 7, life: .7, h: 60 }); else if (s === 'think') FXL.burst(x, y, N_(4), { c: 'ice', ang: an, spread: .7, sp: 120, g: 0, life: .4, h: 60 }); } };
    boss.set('blank');
    /* 불길 · 바람결 · 금빛 테(말풍선과 액자가 함께 씀) */
    const flameC = [['#e8361a', '#ff8a2a', '#ffe27a'], ['#e09a10', '#ffd23a', '#fffbd0']].map(cs => [0, 1, 2].map(v => { const [k, q] = FXL.mk(34, 46, 2); cs.forEach((col, i) => { const s = 1 - i * .28, x = 17, y = 45, w = 15 * s, hh = 42 * s, lean = (v - 1) * 7 * s; q.fillStyle = col; q.beginPath(); q.moveTo(x - w, y); q.bezierCurveTo(x - w * 1.15, y - hh * .5, x - w * .1 + lean * .3, y - hh * .5, x + lean, y - hh); q.bezierCurveTo(x + w * .55 + lean * .4, y - hh * .66, x + w * 1.2, y - hh * .42, x + w, y); q.closePath(); q.fill(); }); return k; }));
    const swooC = [0, 1].map(v => { const [k, q] = FXL.mk(120, 26, 2); for (const [dy, w, a] of [[0, 3.4, .95], [6, 2, .6]]) { q.lineCap = 'round'; q.lineWidth = w; const gr = q.createLinearGradient(4, 0, 116, 0); gr.addColorStop(0, 'rgba(214,242,255,0)'); gr.addColorStop(.6, `rgba(224,246,255,${a})`); gr.addColorStop(1, `rgba(255,255,255,${a})`); q.strokeStyle = gr; q.beginPath(); q.moveTo(4, 13 + dy); q.bezierCurveTo(40, 3 + dy + v * 9, 70, 19 + dy - v * 9, 104, 10 + dy); if (dy === 0) q.bezierCurveTo(118, 6, 114, 0, 106, 3); q.stroke(); } return k; });
    const SX = 214, SY = 126, SW = 624, SH = 88, haloC = {}, haloOf = col => haloC[col] || (haloC[col] = (() => { const [k, q] = FXL.mk(SW + 60, SH + 60, 1); q.shadowColor = `rgba(${col},1)`; q.shadowBlur = 24; q.fillStyle = `rgba(${col},.9)`; for (let i = 0; i < 2; i++) { q.beginPath(); q.roundRect(30, 30, SW, SH, 18); q.fill(); } return k; })());
    haloOf('255,214,80'); haloOf('255,120,50'); haloOf('130,205,255'); haloOf('255,70,50');
    const zC = GLY('z', 17, '#fff'), noteC = [GLY('♪', 20, '#a8286a'), GLY('♬', 20, '#a8286a')];
    /* 도장 칸 */
    const cellC = [0, 1].map(on => { const [k, q] = FXL.mk(34, 34, 2); q.translate(17, 17); q.beginPath(); q.roundRect(-13.5, -13.5, 27, 27, 7); q.fillStyle = on ? '#fffaf0' : 'rgba(18,12,32,.84)'; q.fill(); q.lineWidth = 2; q.strokeStyle = on ? '#a86a10' : LOOK.ac; if (!on) q.setLineDash([4, 3]); q.stroke(); q.setLineDash([]); return k; });
    const sealC = (() => { const [k, q] = FXL.mk(34, 34, 3); q.translate(17, 17); q.rotate(-.16); q.strokeStyle = '#d2281e'; q.lineWidth = 2.4; q.beginPath(); q.arc(0, 0, 10.6, 0, TAU); q.stroke(); q.lineWidth = 3.2; q.lineCap = 'round'; q.lineJoin = 'round'; q.beginPath(); q.moveTo(-5, .4); q.lineTo(-1.2, 4.4); q.lineTo(5.6, -4.6); q.stroke(); return k; })();
    const STP = Gm.answer.map(() => 9), cellX = i => SX + 14 + i * 32, HEAT = [null, ['바람', '#a8dcff', '#fff'], ['불꽃', '#ff9a4a', '#ffe9a0'], ['금빛', '#ffd23a', '#fffbd8']], BADGE = HEAT.map(o => o && TXT(o[0], 15, o[1], o[2])); let heat = 0, heatT = 9;
    const drawBoss = dt => {
      boss.t += dt; for (const a in boss.a) boss.a[a] = Math.max(0, boss.a[a] - dt); boss.mix = Math.min(1, boss.mix + dt * 5); boss.push += dt; heatT += dt;
      const F = FN_FACE[boss.face], base = F[0], ov = F[1], md = F[2], a = boss.a, t = boss.t, g = tg;
      if (t > boss.blinkAt) { boss.play('blink', .13); boss.blinkAt = t + 2.2 + Math.random() * 2.6; }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1704, 472); if (phase === 'win') return; g.setTransform(2, 0, 0, 2, 0, 0);
      const hot = boss.to === 'fire', sty = STY[boss.to], calmZ = RM ? 0 : 1;
      if (phase !== 'fail' || endT < .42) {
        /* 말풍선 기운: 바람 → 불꽃 → 금빛 */
        const lv = wrongPending ? -1 : heat, al = Math.min(1, heatT * 4);
        if (lv) { g.globalAlpha = al * (.55 + .2 * Math.sin(t * 5)); g.drawImage(haloOf(lv < 0 ? '255,70,50' : lv === 1 ? '130,205,255' : lv === 2 ? '255,120,50' : '255,214,80'), SX - 30, SY - 30, SW + 60, SH + 60); g.globalAlpha = 1; }
        if (lv === 1) for (let i = 0; i < 7; i++) { const u = (t * (.55 + i * .05) * (RM ? .3 : 1) + i / 7) % 1, x = SX - 60 + u * (SW + 40), up = i % 2; g.globalAlpha = al * Math.sin(u * Math.PI); g.drawImage(swooC[up], x, up ? SY - 17 : SY + SH - 6, 120, 26); }
        if (lv >= 2) { const set = flameC[lv - 2], n = 23; for (let i = 0; i < n; i++) { const x = SX + 14 + i * (SW - 28) / (n - 1), s = .5 + .24 * Math.sin(t * 9 * (RM ? .3 : 1) + i * 2.1) + .16 * Math.sin(t * 14 * (RM ? .3 : 1) + i * 5), hh = (lv === 2 ? 62 : 52) * s * al; g.drawImage(set[(i + Math.floor(t * 8 * calmZ)) % 3], x - 15, SY + 8 - hh, 30, hh); } for (let i = 0; i < 6; i++) { const y = SY + SH - 4 - i * 13, s = .6 + .3 * Math.sin(t * 10 * (RM ? .3 : 1) + i * 3); g.drawImage(set[i % 3], SX + SW - 9, y - 40 * s, 24, 40 * s); g.drawImage(set[(i + 1) % 3], SX - 14, y - 40 * s, 24, 40 * s); } g.globalAlpha = 1; }
        if (lv === 3) for (let i = 0; i < 9; i++) { const u = (t * .7 + i / 9) % 1, s = 11 * Math.sin(u * Math.PI); FXL.spr(g, 'star', 'gold', SX + 20 + ((i * 173 + Math.floor(t * .7 + i / 9) * 97) % (SW - 40)), i % 2 ? SY - 6 : SY + SH + 5, s, 1); }
        g.globalAlpha = 1;
        /* 충격파: 말풍선에서 지부장 쪽으로. 액자 층에 그려 목표 글 · 낱말 단추 글자는 덮지 않음 */
        for (let i = WAV.length - 1; i >= 0; i--) { const o = WAV[i]; o.t += dt; const u = o.t / (o.big ? .62 : .4); if (u >= 1) { WAV.splice(i, 1); continue; } const e = eOut(u); for (let j = 0; j < (o.big ? 3 : 1); j++) { const ee = Math.max(0, e - j * .14); if (!ee) continue; const pad = ee * (o.big ? 210 : 70); g.globalAlpha = (1 - u) * (1 - j * .25); g.strokeStyle = j ? '#ffd34e' : '#fffdf0'; g.lineWidth = (1 - u) * (o.big ? 12 : 7) + .5; g.beginPath(); g.roundRect(SX - pad, SY - pad * .6, SW + pad * 2, SH + pad * 1.2, 18 + pad * .6); g.stroke(); } g.globalAlpha = 1; }
        /* 도장 칸 */
        const n = Gm.answer.length; for (let i = 0; i < n; i++) { const x = cellX(i), on = i < k; g.drawImage(cellC[on ? 1 : 0], x - 17, 9, 34, 34); if (on) { STP[i] += dt; const u = STP[i], z = u < .16 ? 2.1 - 1.1 * eOut(u / .16) : 1; g.globalAlpha = Math.min(1, u / .08); g.drawImage(sealC, x - 17 * z, 26 - 17 * z, 34 * z, 34 * z); g.globalAlpha = 1; } else STP[i] = 0; }
        if (heat > 0) { const o = BADGE[heat], z = heatT < .22 ? .4 + .9 * eBack(heatT / .22) * .67 : 1; g.drawImage(o.cn, cellX(n - 1) + 21, 26 - o.h * z / 2, o.w * z, o.h * z); } }
      /* 액자: 충격파를 맞으면 뒤로 밀렸다 돌아옴 */
      const p = boss.push, px = p < 1.1 && !RM ? -22 * Math.exp(-3.4 * p) * Math.cos(p * 13) - 3 * Math.exp(-2 * p) : 0, jx = calmZ * (hot ? Math.sin(t * 46) * 1.3 : boss.to === 'cold' && (boss.a.surprise || boss.mix < 1) ? Math.sin(t * 40) * 1.6 : 0), ox = FX0 + px + jx, oy = FY0;
      g.globalAlpha = .5 + .16 * Math.sin(t * (hot ? 9 : 2.4)); g.globalCompositeOperation = 'lighter'; g.drawImage(auraOf(boss.to), ox + FW / 2 - 150, oy + 90 - 150, 300, 300); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      if (hot) for (let i = 0; i < 9; i++) { const s = .55 + .3 * Math.sin(t * 9 * (RM ? .3 : 1) + i * 2.3); g.drawImage(flameC[0][(i + Math.floor(t * 9 * calmZ)) % 3], ox - 5 + i * 21, oy + 8 - 30 * s, 26, 30 * s); }
      const A0 = frmOf(boss.from), A1 = frmOf(boss.to); g.drawImage(A0.a, ox, oy, FW, FH); if (boss.mix > 0) { g.globalAlpha = boss.mix; g.drawImage(A1.a, ox, oy, FW, FH); g.globalAlpha = 1; }
      g.save(); g.beginPath(); g.roundRect(ox + 8, oy + 8, FW - 16, 158, 7); g.clip();
      if (hot) for (let i = 0; i < 8; i++) { const s = 1.2 + .5 * Math.sin(t * 7 * (RM ? .3 : 1) + i * 1.9); g.globalAlpha = .8; g.drawImage(flameC[0][(i + Math.floor(t * 7 * calmZ)) % 3], ox - 2 + i * 23, oy + 168 - 62 * s, 32, 62 * s); } g.globalAlpha = 1;
      /* 얼굴 */
      let dx = 0, dy = Math.round(Math.sin(t * 2) * 2) / 2; if (a.nod) dy += Math.sin((1 - a.nod / .5) * Math.PI * 2) * 5; if (a.sway) dx += Math.sin(t * 3.2) * 4; if (a.surprise) dy -= Math.sin(a.surprise / .4 * Math.PI) * 9; if (a.talk) dy += Math.abs(Math.sin(t * 15)) * -1.6; if (p < .5) dx -= 6 * (1 - p * 2);
      const B = faceOf(base, md) || faceOf(base, ''); if (B) { const x = ox + FW / 2 - BD / 2 + dx + (base === 'idle' ? -4 : 0), y = oy + 166 - BHX - BD + dy; g.drawImage(B.c, x - B.x, y, B.w, B.h);
        const E = FN_EYE[base]; if (E) { g.save(); g.translate(x, y); g.scale(BD / 240, BD / 240);
          if (a.blink) for (const [ex, ey, rx, ry] of E.eyes) { g.fillStyle = '#e3a47f'; g.beginPath(); g.ellipse(ex, ey, rx + 2, ry + 3, 0, 0, 7); g.fill(); g.strokeStyle = '#6a3f30'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(ex - rx, ey + 1); g.quadraticCurveTo(ex, ey + 4, ex + rx, ey + 1); g.stroke(); }
          if (a.glasses) { const p2 = 1 - a.glasses / .5; for (const [lx, ly, lr] of E.lens) { g.save(); g.beginPath(); g.arc(lx, ly, lr - 3, 0, 7); g.clip(); g.fillStyle = 'rgba(255,255,255,.7)'; g.translate(lx - lr * 1.6 + p2 * lr * 3.2, ly); g.rotate(.6); g.fillRect(-4, -lr * 1.5, 8, lr * 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(7, -lr * 1.5, 3, lr * 3); g.restore(); } }
          g.restore(); } }
      /* 액자 안 덧그림: 식은땀 · 김 · 음표 · 점 세 개 · 커피 · 서류 */
      if (ov === 'sweat') for (const [sx, ph] of [[40, 0], [134, .4], [148, .75]]) { const u = (t * .8 + ph) % 1, x = ox + sx, y = oy + 44 + u * 62; g.globalAlpha = Math.min(1, (1 - u) * 3); g.fillStyle = '#9fdcff'; g.strokeStyle = '#2d6aa8'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y - 9); g.quadraticCurveTo(x + 6, y + 2, x, y + 5); g.quadraticCurveTo(x - 6, y + 2, x, y - 9); g.fill(); g.stroke(); g.globalAlpha = 1; }
      if (ov === 'note') for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.drawImage(noteC[i % 2], ox + [28, 154, 146][i] + Math.sin(u * 7) * 5 - 16, oy + 104 - u * 84, 32, 32); g.globalAlpha = 1; }
      if (ov === 'steam') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t * 1.1 + i / 3) % 1; g.globalAlpha = .75 * (1 - u); g.fillStyle = '#fff'; g.beginPath(); g.arc(ox + FW / 2 + s * (44 + u * 40), oy + 82 - u * 26, 5 + u * 9, 0, TAU); g.fill(); g.globalAlpha = 1; }
      if (ov === 'dots' || a.wait) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.roundRect(ox + 128, oy + 15, 42, 22, 10); g.fill(); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = Math.floor(t * 4) % 3 === i ? '#4a3c8a' : '#bcb2de'; g.beginPath(); g.arc(ox + 138.5 + i * 10.5, oy + 26, 3.2, 0, TAU); g.fill(); } }
      if (a.coffee) { const p2 = 1 - a.coffee / 1.2, x = ox + 14, y = oy + 168 - Math.sin(p2 * Math.PI) * 48; bx(g, x, y, 30, 26, 5, '#fff', '#d8dcec'); g.fillStyle = '#6b3f1e'; g.fillRect(x + 3, y + 3, 24, 5); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x + 32, y + 12, 6, -1.3, 1.3); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 2; i++) { const u = (t * 1.2 + i / 2) % 1; g.beginPath(); g.arc(x + 9 + i * 11 + Math.sin(u * 7) * 3, y - 4 - u * 20, 3.4 * (1 - u * .5), 0, TAU); g.fill(); } }
      if (a.paper) { const sx = Math.cos(a.paper * Math.PI * 3); g.save(); g.translate(ox + 150, oy + 130); g.scale(Math.abs(sx) < .06 ? .06 : sx, 1); bx(g, -17, -23, 34, 46, 2, '#fffdf6', '#e2d8c2', 1.8); g.fillStyle = '#9a8a68'; for (let i = 0; i < 5; i++) g.fillRect(-11, -15 + i * 7, i === 4 ? 12 : 22, 2.4); g.restore(); }
      if (p < .3) { g.globalAlpha = (1 - p / .3) * .55; g.fillStyle = '#fff'; g.fillRect(ox + 8, oy + 8, FW - 16, 158); g.globalAlpha = 1; } g.restore();
      g.drawImage(A0.f, ox, oy, FW, FH); if (boss.mix > 0) { g.globalAlpha = boss.mix; g.drawImage(A1.f, ox, oy, FW, FH); g.globalAlpha = 1; }
    };
    const AUR = {}, auraOf = k => AUR[k] || (AUR[k] = (() => { const [cn, q] = FXL.mk(300, 300, 1); softD(q, 150, 150, 150, STY[k][2], .75); return cn; })()); auraOf('calm');

    /* ---------- 직원: 사용자 전신 그림 그대로(정수 칸 이동만) ---------- */
    const staff = { mood: 'neutral', bow: 0, t: 0, until: 0, then: 'focus', blinkAt: 1.2 };
    const setStaff = (m, sec, then) => { staff.mood = m; cov.staff.add(m); staff.until = sec ? staff.t + sec : 0; staff.then = then || 'focus'; };
    let PS = null, PB = null, BOS = {}; staffParts(sid, 256, p => { PS = p; }); staffParts(sid, 300, p => { PB = p; }); c.after(260, () => { for (const f of ['smug', 'idle']) bossParts(f, 372, p => { BOS[f] = p; }); });
    /* 캔버스 실제 칸 좌표(X, Y = 발바닥)에 그림. lg = 다리 [왼, 오른] 들기 */
    const putP = (g, P2, X, Y, lg, bob) => { if (!P2) return; g.drawImage(P2.l.c, X + P2.l.x, Y + P2.l.y - (lg ? lg[0] : 0)); g.drawImage(P2.r.c, X + P2.r.x, Y + P2.r.y - (lg ? lg[1] : 0)); g.drawImage(P2.u.c, X + P2.u.x, Y + P2.u.y - (bob || 0)); };
    const markC = {}, MARK = { sweat: q => { q.fillStyle = '#9fdcff'; q.strokeStyle = '#2d6aa8'; q.lineWidth = 1.8; q.beginPath(); q.moveTo(15, 4); q.quadraticCurveTo(24, 18, 15, 23); q.quadraticCurveTo(6, 18, 15, 4); q.fill(); q.stroke(); }, '!': q => { q.lineJoin = 'round'; q.font = KF(24); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 6; q.strokeStyle = INK; q.strokeText('!', 15, 16); q.fillStyle = '#ffd54a'; q.fillText('!', 15, 16); }, '♪': q => { q.lineJoin = 'round'; q.font = KF(22); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineWidth = 5; q.strokeStyle = INK; q.strokeText('♪', 15, 16); q.fillStyle = '#ffb3d1'; q.fillText('♪', 15, 16); } };
    const mark = (g, kind, x, y) => { if (!kind) return; const o = markC[kind] || (markC[kind] = (() => { const [k, q] = FXL.mk(30, 30, 2); MARK[kind](q); return k; })()); g.drawImage(o, x - 15, y - 15, 30, 30); };
    const MOOD = { fluster: 'sweat', startled: '!', caught: 'sweat', smile: '♪', relief: '♪' };
    /* 아래 띠: 불빛(모니터 · 난로 · 트리) · 고양이 · 직원 */
    const drawStaff = dt => { staff.t += dt; if (staff.until && staff.t > staff.until) setStaff(staff.then);
      const g = stg, t = staff.t, m = staff.mood; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1704, 336); g.setTransform(2, 0, 0, 2, 0, -760); g.globalCompositeOperation = 'lighter';
      LIT.forEach(([x, y, r, col, bl], i) => FXL.spr(g, 'glow', FXL.RGB[col] ? col : 'gold', x, y, r, bl ? (Math.sin(t * 3 + i * 1.7) > 0 ? .95 : .12) : .32 + .1 * Math.sin(t * (col === 'orange' ? 11 : 2.6) + i * 2))); g.globalCompositeOperation = 'source-over';
      if (bgId === 'monthend') for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; g.globalAlpha = .5 * Math.sin(u * Math.PI); g.fillStyle = '#fff'; g.beginPath(); g.arc(653 + Math.sin(u * 6 + i) * 5, 430 - u * 26, 3 + u * 4, 0, TAU); g.fill(); g.globalAlpha = 1; }
      g.drawImage(catC[Math.sin(t * 2.1) > 0 ? 1 : 0], 160, 505, 70, 40); { const u = (t * .42) % 1; const s = (13 + u * 4) * 1.6; g.globalAlpha = Math.sin(u * Math.PI); g.drawImage(zC, 186 + u * 12 - s / 2, 504 - u * 16 - s / 2, s, s); g.globalAlpha = 1; }
      if (phase === 'win' || phase === 'fail' && endT > .32) return;
      let ox = 0, up = 0, lg = null, bob = Math.sin(t * 2.2) > .55 ? 2 : 0;
      if (m === 'fluster') ox = Math.floor(t * 18) % 2 ? 2 : -2; else if (m === 'startled') up = 12; else if (m === 'smile' || m === 'relief') { up = Math.round(Math.abs(Math.sin(t * 7)) * 18); lg = up > 9 ? [0, 6] : null; } if (RM) ox = 0;
      g.fillStyle = 'rgba(8,4,16,.36)'; g.beginPath(); g.ellipse(796, 530, 34 - up * .5, 5.4, 0, 0, TAU); g.fill(); g.setTransform(1, 0, 0, 1, 0, -760); putP(g, PS, 1592 + ox, 1060 - up, lg, bob); g.setTransform(2, 0, 0, 2, 0, -760); mark(g, MOOD[m], 838, 414 - up / 2 + Math.sin(t * 5) * 2); };

    /* ---------- 효과 층 ---------- */
    const FLY = [], ERA = [], WAV = [];
    const crackC = (() => { const [k, q] = FXL.mk(SW, SH, 2); let s = 91; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; const cr = (x, y, a, n) => { const pts = [[x, y]]; for (let i = 0; i < n; i++) { a += (r() - .5) * 1.5; x += Math.cos(a) * 13; y += Math.sin(a) * 9; pts.push([x, y]); if (i === 1) { const e = a + (r() < .5 ? .9 : -.9); q.beginPath(); q.moveTo(x, y); q.lineTo(x + Math.cos(e) * 17, y + Math.sin(e) * 11); q.lineWidth = 1.6; q.strokeStyle = '#7a1712'; q.stroke(); } } for (const [w, col, d] of [[3, '#7a1712', 0], [1.2, 'rgba(255,255,255,.9)', 1.6]]) { q.beginPath(); pts.forEach(([a1, b1], i) => i ? q.lineTo(a1 + d, b1 + d) : q.moveTo(a1 + d, b1 + d)); q.lineWidth = w; q.strokeStyle = col; q.lineJoin = 'round'; q.stroke(); } };
      cr(SW - 150, 2, 1.5, 2); cr(SW - 2, 26, 2.9, 4); cr(SW - 60, SH - 2, -1.7, 3); cr(2, SH - 20, -.2, 3); cr(120, 2, 1.4, 1); cr(300, SH - 2, -1.4, 1); return k; })();
    const eraC = (() => { const [k, q] = FXL.mk(44, 30, 2); q.translate(22, 15); q.rotate(-.3); bx(q, -18, -9, 36, 18, 4, '#fff', '#dcdce8'); bx(q, -18, -9, 21, 18, 4, '#5aa0e8', '#2f62b0'); return k; })();
    /* 말풍선 안 낱말 자리 */
    const boxOf = el => { const r = el.getBoundingClientRect(), [x, y] = toStage(r.left, r.top), s = wrap.getBoundingClientRect().width / W || 1; return [x, y, r.width / s, r.height / s]; };
    const shock = (big) => { WAV.push({ t: 0, big }); if (!RM) FXL.flare(SX + SW / 2, SY + SH / 2, big ? 330 : 170, 'gold', .4, big ? .34 : .2); /* 불티는 위아래 테두리에서 바깥으로만 튀어 말한 글자를 덮지 않음 */ const tb = boxOf(target), x0 = tb[0] + tb[2] + 46, x1 = SX + SW - 16; for (const d of [-1, 1]) { const a = d < 0 ? x0 : SX + 60, b = d < 0 ? x1 : SX + SW - 60; if (b - a > 40) FXL.burst((a + b) / 2, SY + SH / 2 + d * (SH / 2 + 2), N_((big ? 18 : 8) * (b - a) / 500), { c: ['gold', 'white', 'fire'], ang: d * Math.PI / 2, spread: d < 0 ? .5 : 1.1, sp: big ? 300 : 190, g: 0, life: .4, w: b - a }); } };
    /* 틀렸을 때 지부장의 외침: 말풍선 바로 옆(얼굴 · 이름표 · 목표 글을 덮지 않음) */
    const shout = s => { const b = boxOf(bline), o = TXT(s, 25, '#ffe14a', '#fff'); pop(s, b[0] + b[2] + 16 + o.w / 2, 72, 25, '#ffe14a', '#fff', 1); };
    let fxOn = 1; const drawFx = dt => { const g = xg, on = !!(END || wrongPending || FXL.P.length || FLY.length || ERA.length || POPS.length); if (!on && !fxOn) return; fxOn = on ? 1 : 0; /* 그릴 것이 없으면 효과 층을 건드리지 않음 */ g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1704, 1096); g.setTransform(2, 0, 0, 2, 0, 0); FXL.step(dt);
      if (phase === 'win' || phase === 'fail') { endT += dt; if (END) { if (END.won) { FXL.draw(g); drawWon(g, dt); } else drawLost(g, dt); } }
      if ((wrongPending || END && END.mode === 'say') && (!END || endT < .42)) g.drawImage(crackC, SX, SY, SW, SH);
      /* 날아가는 낱말 */
      for (let i = FLY.length - 1; i >= 0; i--) { const f = FLY[i]; f.t += dt; const u = Math.min(1, f.t / .26), e = u * u * (3 - 2 * u), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(u * Math.PI) * f.lift, z = 1.06 - .1 * u; f.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z.toFixed(3)})`;
        const cx = x + f.w / 2, cy = y + 18; if (f.px != null) { const dx = cx - f.px, dy = cy - f.py, l = Math.hypot(dx, dy); if (l > .5) { const an = Math.atan2(dy, dx); f.tr.push([cx, cy, an, l]); /* 말풍선 안에서는 불티를 흘리지 않음(말한 글자를 덮지 않게) */ if (cy > SY + SH) for (let j = 0; j < N_(3); j++) FXL.put({ k: j ? 'streak' : 'star', c: f.c, x: cx + (Math.random() - .5) * f.w, y: cy + (Math.random() - .5) * 18, vx: -dx * 3 + (Math.random() - .5) * 60, vy: -dy * 3 + (Math.random() - .5) * 60, g: 90, drag: 2, s: j ? 3 : 8, life: .42 }); } } f.px = cx; f.py = cy;
        g.globalCompositeOperation = 'lighter'; f.tr.forEach(([a, b, an, l], j) => { g.globalAlpha = (b < SY + SH ? .2 : .55) * (j + 1) / f.tr.length * (1 - u * .3); g.save(); g.translate(a, b); g.rotate(an); const th = Math.min(28, 3 + l * 1.1); g.drawImage(FXL.streak(f.c), -l * 2.4, -th / 2, l * 2.4 + 6, th); g.restore(); }); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (u >= 1) { FLY.splice(i, 1); f.el.remove(); f.cb(); } }
      /* 지우개 */
      for (let i = ERA.length - 1; i >= 0; i--) { const e = ERA[i]; e.t += dt; const u = e.t / .3; if (u >= 1) { ERA.splice(i, 1); continue; } const x = e.x + e.w * (u < .5 ? u * 2 : 2 - u * 2), y = e.y + Math.sin(u * 25) * 5; g.globalAlpha = Math.min(1, (1 - u) * 4); g.drawImage(eraC, x - 22, y - 15, 44, 30); g.globalAlpha = 1; if (Math.random() < (RM ? .3 : .9)) FXL.put({ k: 'chip', c: ['#fff', '#d8dcec', e.bad ? '#e88a80' : '#8a7a68'][Math.floor(Math.random() * 3)], x, y: y + 8, vx: (Math.random() - .5) * 120, vy: -30 - Math.random() * 50, g: 420, s: 2 + Math.random() * 1.6, life: .8, vr: 8 }); }
      if (!(END && END.won)) FXL.draw(g); for (let i = POPS.length - 1; i >= 0; i--) { const p = POPS[i]; p.t += dt; if (p.t >= p.life) { POPS.splice(i, 1); continue; } const z = p.t < .16 ? .4 + .75 * eBack(p.t / .16) * .8 : 1; g.globalAlpha = Math.min(1, (p.life - p.t) * 5); g.drawImage(p.o.cn, p.x - p.o.w * z / 2, p.y - p.t * 14 - p.o.h * z / 2, p.o.w * z, p.o.h * z); g.globalAlpha = 1; } };

    /* ---------- 끝 장면 ---------- */
    let endT = 0, END = null, why = '', okWhy = ''; const REC = { word: [], say: 0, tries: 0, t: 0 }; /* t = 실제로 말하고 누르던 시간(시계가 잠깐 멈추는 이벤트에도 셈). 판정에는 쓰지 않음 */
    const wrapT = (q, s, max) => { const out = []; let cur = ''; for (const w of s.split(' ')) { const nx = cur ? cur + ' ' + w : w; if (cur && q.measureText(nx).width > max) { out.push(cur); cur = w; } else cur = nx; } if (cur) out.push(cur); return out; };
    const bubble = (s, max, px) => { const [k0, q0] = FXL.mk(4, 4); q0.font = KF(px); let ls = wrapT(q0, s, max); for (let m = max - 6; ls.length > 1 && m > 40; m -= 6) { const t = wrapT(q0, s, m); if (t.length > ls.length || t.some(x => q0.measureText(x).width > max)) break; ls = t; } const w = Math.ceil(Math.max(...ls.map(x => q0.measureText(x).width))) + 28, hh = ls.length * px * 1.36 + 16, [k, q] = FXL.mk(w + 6, hh + 18, 2); q.translate(3, 3); q.beginPath(); q.roundRect(0, 0, w, hh, 12); q.fillStyle = '#fffdf6'; q.fill(); q.strokeStyle = INK; q.lineWidth = 2.6; q.stroke(); q.beginPath(); q.moveTo(w / 2 - 8, hh - 1.4); q.lineTo(w / 2, hh + 11); q.lineTo(w / 2 + 8, hh - 1.4); q.fill(); q.stroke(); q.fillRect(w / 2 - 7, hh - 4, 14, 4.4); ls.forEach((x, i) => KT(q, x, w / 2, 8 + px * 1.36 * (i + .5), px, '#2a1d3a')); return { k, w: w + 6, h: hh + 18 }; };
    const cardBase = (w, hh, c1, c2, title, tcol) => { const [k, q] = FXL.mk(w + 16, hh + 18, 2); q.translate(6, 6); q.fillStyle = 'rgba(6,2,14,.45)'; q.beginPath(); q.roundRect(4, 7, w, hh, 16); q.fill(); q.beginPath(); q.roundRect(0, 0, w, hh, 16); q.fillStyle = lgr(q, 0, 0, 0, hh, [[0, '#fffdf6'], [1, '#f3e6cc']]); q.fill(); q.save(); q.clip(); q.fillStyle = lgr(q, 0, 0, 0, 46, [[0, c1], [1, c2]]); q.fillRect(0, 0, w, 46); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(0, 0, w, 3); q.restore(); q.beginPath(); q.roundRect(0, 0, w, hh, 16); q.strokeStyle = INK; q.lineWidth = 3.4; q.stroke(); KT(q, title, w / 2, 24.5, 22, tcol || '#fff'); return [k, q]; };
    /* 성공 카드: 내가 말한 문장들 + 걸린 시간 */
    const secT = v => v.toFixed(1) + '초';
    const bakeWon = () => { const w = 440, parts = Gm.sentence.match(/[^.?!]+[.?!]+/g).map(s => s.trim()), [m0, mq] = FXL.mk(4, 4); mq.font = KF(18); const rows = parts.map(s => wrapT(mq, s, 340)), hs = rows.map(r => r.length * 25 + 13), hh = 46 + 34 + hs.reduce((a, b) => a + b + 7, 0) + 82, [k, q] = cardBase(w, hh, '#ffdc6a', '#e09a1e', Gm.result, '#4a2606');
      KT(q, '내가 한 인사', 20, 65, 14, '#8a6a3a', 'left'); let y = 82; rows.forEach((r, i) => { q.beginPath(); q.roundRect(16, y, w - 32, hs[i], 10); q.fillStyle = '#fff'; q.fill(); q.strokeStyle = '#d8b46a'; q.lineWidth = 2; q.stroke(); q.beginPath(); q.arc(38, y + hs[i] / 2, 12, 0, TAU); q.fillStyle = '#e8563c'; q.fill(); KT(q, String(i + 1), 38, y + hs[i] / 2 + .8, 14, '#fff'); r.forEach((x, j) => KT(q, x, 60, y + 7 + 25 * (j + .5), 18, '#24160c', 'left')); y += hs[i] + 7; });
      const el = REC.t, st = [['걸린 시간', secT(el), '#c8361c'], ['말하는 데', secT(REC.say), '#24160c'], ['버튼 잡기', secT(Math.max(0, Math.round(el * 10) - Math.round(REC.say * 10)) / 10) /* 세 칸의 합이 화면에서도 맞게 */, '#24160c']]; y += 4; st.forEach(([a, b, col], i) => { const x = 16 + i * 104; q.beginPath(); q.roundRect(x, y, 97, 58, 10); q.fillStyle = i ? '#f4e6c8' : '#fff0b8'; q.fill(); q.strokeStyle = i ? '#d8c49a' : '#e0a83c'; q.lineWidth = 2; q.stroke(); KT(q, a, x + 48.5, y + 17, 13, '#7a5c34'); KT(q, b, x + 48.5, y + 39, 21, col); });
      return { k, w: w + 16, h: hh + 18, H: hh, seal: [w - 62, y + 26], n: parts.length }; };
    const sealBig = (() => { const [k, q] = FXL.mk(96, 96, 2); q.translate(48, 48); q.rotate(-.16); q.strokeStyle = '#d2281e'; q.lineWidth = 4.4; q.beginPath(); q.arc(0, 0, 40, 0, TAU); q.stroke(); q.lineWidth = 1.8; q.beginPath(); q.arc(0, 0, 33.5, 0, TAU); q.stroke(); KT(q, '확인', 0, -4, 25, '#d2281e'); KT(q, '지부장', 0, 17.5, 13, '#d2281e'); return k; })();
    /* 문: 틀 · 문짝 · 밝은 바깥 */
    const doorC = (() => { const w = 122, hh = 236, [fr, q] = FXL.mk(w + 20, hh + 34, 2); q.translate(10, 32); bx(q, 18, -31, w - 36, 25, 5, '#2fae5e', '#14703a'); KT(q, '비상구', w / 2, -18, 14, '#eafff0'); q.beginPath(); q.rect(-8, -6, w + 16, hh + 6); q.rect(4, 4, w - 8, hh - 4); q.fillStyle = lgr(q, -8, 0, w + 8, 0, [[0, LOOK.fr[2]], [.2, LOOK.fr[0]], [1, LOOK.fr[1]]]); q.fill('evenodd'); q.strokeStyle = INK; q.lineWidth = 2.6; q.strokeRect(-8, -6, w + 16, hh + 6); q.strokeRect(4, 4, w - 8, hh - 4);
      const [out, u] = FXL.mk(w - 8, hh - 4, 2); u.fillStyle = lgr(u, 0, 0, 0, hh, [[0, '#fff8d8'], [.6, '#ffe28a'], [1, '#ffbe54']]); u.fillRect(0, 0, w, hh); u.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 7; i++) poly(u, [[57, 150], [57 + Math.cos(-2.8 + i * .42) * 260, 150 + Math.sin(-2.8 + i * .42) * 260], [57 + Math.cos(-2.66 + i * .42) * 260, 150 + Math.sin(-2.66 + i * .42) * 260]], 'rgba(255,255,255,.45)'); u.fillStyle = '#d89a4a'; poly(u, [[34, hh], [80, hh], [66, 176], [48, 176]], '#e8b060'); for (const [x, s] of [[14, 30], [84, 26]]) { u.fillStyle = 'rgba(200,130,60,.5)'; u.fillRect(x, 176 - s * 1.6, 18, s * 1.6); }
      const [dr, d] = FXL.mk(w - 8, hh - 4, 2); d.fillStyle = lgr(d, 0, 0, w, 0, [[0, '#a8643a'], [.5, '#c88450'], [1, '#8a4c2a']]); d.fillRect(0, 0, w - 8, hh); d.strokeStyle = INK; d.lineWidth = 3; d.strokeRect(1, 1, w - 10, hh - 6); for (const [y, p] of [[16, 84], [116, 98]]) { bx(d, 16, y, w - 40, p, 5, '#7a4226', '#b87444', 2); d.strokeStyle = 'rgba(255,230,180,.35)'; d.lineWidth = 1.6; d.strokeRect(20, y + 4, w - 48, p - 8); } elps(d, w - 20, 116, 5.4, 5.4, '#ffd65a', 2); return { fr, out, dr, w, h: hh }; })();
    const drawWon = (g, dt) => { const u = endT, E = END; if (!E.card) return; const X = 690, Y = 292, op = eOut((u - .34) / .4);
      /* 문 */
      const da = cl01(u / .2); g.globalAlpha = da; g.drawImage(doorC.out, X + 4, Y + 4, 114, 232); if (op < 1) { const s = 1 - op * .8; g.save(); g.transform(s, -.12 * op, 0, 1, X + 4, Y + 4); g.drawImage(doorC.dr, 0, 0, 114, 232); g.restore(); } else { g.save(); g.transform(.2, -.12, 0, 1, X + 4, Y + 4); g.drawImage(doorC.dr, 0, 0, 114, 232); g.restore(); } g.drawImage(doorC.fr, X - 10, Y - 32, 142, 270); g.globalAlpha = 1;
      if (op > 0) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = op * .5; g.drawImage(beamDoor, X - 210, Y + 190, 330, 66); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (!RM) FXL.rays(g, X + 61, Y + 110, 190, 'gold', op * .28, u * .5); }
      /* 지부장: 걸어 들어와 그 자리에서 배웅(손은 흔들지 않음) */
      const wk = cl01(u / .36), bxx = Math.round((-70 + 172 * eOut(wk)) * 2), stp = wk < 1 ? Math.floor(u * 11) % 2 : -1; g.fillStyle = 'rgba(6,2,14,.4)'; g.beginPath(); g.ellipse(bxx / 2, 527, 44, 6, 0, 0, TAU); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); putP(g, BOS.smug || BOS.idle, bxx, 1056, stp < 0 ? null : stp ? [6, 0] : [0, 6], stp < 0 ? Math.sin(u * 5) > .4 ? 2 : 0 : 0); g.setTransform(2, 0, 0, 2, 0, 0);
      if (u > .42 && E.bub) { const z = eBack((u - .42) / .18), o = E.bub, bx0 = Math.max(6, 102 - o.w / 2); g.save(); g.translate(102, 338); g.scale(z, z); g.drawImage(o.k, bx0 - 102, -o.h, o.w, o.h); g.restore(); }
      /* 카드 */
      const cu = eBack((u - .1) / .26); if (u > .1) { const cy = 18 - (1 - cl01(cu)) * 60; g.globalAlpha = cl01((u - .1) / .14); if (!RM) FXL.rays(g, 426, cy + E.card.H / 2, 300, 'gold', .2, u * .3); g.drawImage(E.card.k, 200, cy, E.card.w, E.card.h); g.globalAlpha = 1;
        if (u > .74) { const z = u < .88 ? 2.2 - 1.2 * eOut((u - .74) / .14) : 1, [sx, sy] = E.card.seal; if (!E.sd) { E.sd = 1; snd('stamp'); FXL.burst(206 + sx, cy + 6 + sy, N_(16), { k: 'ink', c: ['#d2281e', '#e8705c'], sp: 150, g: 260, s: 2.6, life: .5 }); FXL.ring(206 + sx, cy + 6 + sy, 60, 'red', 5, .35); } g.globalAlpha = cl01((u - .74) / .06); g.drawImage(sealBig, 206 + sx - 48 * z, cy + 6 + sy - 48 * z, 96 * z, 96 * z); g.globalAlpha = 1; } }
      /* 직원: 폴짝폴짝 문 안으로 */
      const s0 = .3, hop = .44, v = cl01((u - s0) / (hop * 4)), hi = Math.floor(Math.max(0, u - s0) / hop), hu = (Math.max(0, u - s0) % hop) / hop, air = u > s0 && v < 1 ? Math.sin(hu * Math.PI) : 0, x = 600 + 151 * v, fade = u > 2.05 ? 1 - cl01((u - 2.05) / .3) : 1; if (hi !== E.hop && u > s0 && hi <= 4) { E.hop = hi; snd('step'); FXL.burst(x, 526, N_(7), { k: 'smoke', c: 'rgba(255,246,220,.9)', ang: -Math.PI / 2, spread: 1.3, sp: 60, g: -10, s: 5, life: .45, w: 30 }); FXL.burst(x, 520, N_(5), { k: 'star', c: 'gold', ang: -Math.PI / 2, spread: 1, sp: 130, g: 200, s: 7, life: .6, w: 50 }); }
      g.fillStyle = `rgba(6,2,14,${(.4 * fade).toFixed(2)})`; g.beginPath(); g.ellipse(x, 527, 36 - air * 12, 5.4, 0, 0, TAU); g.fill(); g.globalAlpha = fade; g.setTransform(1, 0, 0, 1, 0, 0); putP(g, PB, Math.round(x * 2), 1054 - Math.round(air * 62), air > .25 ? (hi % 2 ? [10, 0] : [0, 10]) : null, 0); g.setTransform(2, 0, 0, 2, 0, 0); g.globalAlpha = 1;
      if (u > .55 && u < 1.95 && E.sb) { const o = E.sb, z = eBack((u - .55) / .16), q0 = Math.min(W - o.w / 2 - 6, x + 26); g.save(); g.translate(q0, 340); g.scale(z, z); g.drawImage(o.k, -o.w / 2, -o.h, o.w, o.h); g.restore(); } };
    const beamDoor = (() => { const [k, q] = FXL.mk(330, 66, 1); poly(q, [[215, 0], [325, 0], [300, 66], [0, 66]], lgr(q, 270, 0, 90, 66, [[0, 'rgba(255,226,140,.95)'], [1, 'rgba(255,214,120,0)']])); return k; })();

    /* 실패 카드: 끊긴 말과 하려던 말을 나란히 */
    const josaN = w => { const m = w.replace(/[^가-힣0-9]/g, ''), ch = m[m.length - 1] || ''; if (/\d/.test(ch)) return /[013678]/.test(ch) ? '은' : '는'; return (ch.charCodeAt(0) - 0xAC00) % 28 ? '은' : '는'; };
    const strip = w => w.replace(/[.,!?…]+$/, '');
    const bakeLost = o => { const w = 624, n = Gm.answer.length, [m0, mq] = FXL.mk(4, 4), toks = Gm.toks, badTok = o.id && Gm.buttons.find(b => b.id === o.id), at = o.k; let px = 21, CH = 42;
      /* 낱말 칸: 위(한 말) · 아래(하려던 말)를 같은 너비로 맞춤. 한 줄에 들어가면 크게, 길면 두 줄로 */
      const fit = () => { mq.font = KF(px); return toks.map((t, i) => { const a = mq.measureText(t.text).width, b = i === at && badTok ? mq.measureText(badTok.text).width : 0; return Math.ceil(Math.max(a, b, 34)) + 22; }); }, sum = a => a.reduce((p, v) => p + v + 7, 0);
      let cols = fit(); if (sum(cols) > 512) { px = 18; cols = fit(); if (sum(cols) > 512) CH = 36; } const lines = [[]]; let x = 0; cols.forEach((cw, i) => { if (x + cw > 512 && lines[lines.length - 1].length) { lines.push([]); x = 0; } lines[lines.length - 1].push(i); x += cw + 7; });
      const one = lines.length === 1, GAP = one ? 18 : 7, LH = CH * 2 + GAP + (one ? 34 : 16), zoneCard = o.mode === 'zone', bodyH = zoneCard ? 208 : lines.length * LH + 8, hh = 46 + bodyH + 74, [cv, q] = cardBase(w, hh, '#ff7a5c', '#b8261c', o.title); const pos = {};
      const chip = (x, y, cw, s, st) => { q.beginPath(); q.roundRect(x, y, cw, CH, 9); q.fillStyle = { ok: '#e2f7e6', bad: '#ffe0da', go: '#d4f8dc', no: 'rgba(120,100,80,.08)', want: '#fff', late: '#fff0cc', stop: '#ffe6d8' }[st]; q.fill(); q.lineWidth = st === 'go' || st === 'bad' ? 3 : 2; q.strokeStyle = { ok: '#5ab878', bad: '#d2281e', go: '#1f9a4a', no: '#b8a890', want: '#c8b48e', late: '#e0921e', stop: '#d2281e' }[st]; if (st === 'no' || st === 'stop' || st === 'late') q.setLineDash([5, 4]); q.stroke(); q.setLineDash([]); if (s) KT(q, s, x + cw / 2, y + CH / 2 + .8, px, { ok: '#1e5a34', bad: '#a81a12', go: '#0f5a2a', no: '#a8987e', want: '#3a2a1c', late: '#7a4a08', stop: '#a81a12' }[st]); };
      if (!zoneCard) { lines.forEach((ln, li) => { const y = (one ? 66 : 58) + li * LH, y2 = y + CH + GAP; if (li) { q.strokeStyle = 'rgba(160,130,90,.35)'; q.lineWidth = 1.4; q.beginPath(); q.moveTo(18, y - 8); q.lineTo(w - 18, y - 8); q.stroke(); } KT(q, '내가 한 말', 18, y + CH / 2, 14, '#a8261c', 'left'); KT(q, '하려던 말', 18, y2 + CH / 2, 14, '#1f7a40', 'left'); let x = 98; for (const i of ln) { const cw = cols[i]; chip(x, y, cw, i < at ? toks[i].text : i === at && badTok ? badTok.text : i === at ? '…' : '', i < at ? 'ok' : i === at ? badTok ? 'bad' : 'stop' : 'no'); chip(x, y2, cw, toks[i].text, i === at ? 'go' : o.id === Gm.answer[i] ? 'late' : 'want'); if (i === at) { pos.x = x; pos.y = y; pos.y2 = y2; pos.w = cw; pos.ch = CH; if (one) { q.fillStyle = '#1f9a4a'; q.beginPath(); q.moveTo(x + cw / 2, y + CH + 4); q.lineTo(x + cw / 2 + 8, y + CH + 13); q.lineTo(x + cw / 2 - 8, y + CH + 13); q.fill(); } } x += cw + 7; } }); }
      else { /* 문장은 끝까지 말했고 버튼에서 막힘 */ q.beginPath(); q.arc(31, 70, 11, 0, TAU); q.fillStyle = '#2f9a4e'; q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 3; q.lineCap = 'round'; q.beginPath(); q.moveTo(26, 70); q.lineTo(30, 74); q.lineTo(37, 65.6); q.stroke(); q.font = KF(16); const s = `“${Gm.sentence}”`, f = q.measureText(s).width > 540 ? 14 : 16; KT(q, s, 52, 70.6, f, '#1e5a34', 'left');
        const zs = .7, zx = 28, zy = 92, zw = 808 * zs, zh = 212 * zs; q.beginPath(); q.roundRect(zx, zy, zw, zh, 12); q.fillStyle = '#1f4634'; q.fill(); q.strokeStyle = '#7ad89a'; q.lineWidth = 2.4; q.stroke(); q.strokeStyle = 'rgba(200,255,216,.4)'; q.lineWidth = 2; q.setLineDash([10, 8]); q.beginPath(); q.moveTo(zx + 10, zy + 98); q.lineTo(zx + zw - 10, zy + 98); q.stroke(); q.setLineDash([]); KT(q, '퇴근 동선', zx + 12, zy + 14, 12, '#c8ffd8', 'left'); const P2 = (x, y) => [zx + (x - 22) * zs, zy + (y - 222) * zs];
        /* 버튼이 지나온 길 */ if (o.path.length > 1) { q.strokeStyle = '#ffd86a'; q.lineWidth = 3; q.setLineDash([3, 7]); q.beginPath(); o.path.forEach(([a, b], i) => { const [x, y] = P2(a, b); i ? q.lineTo(x, y) : q.moveTo(x, y); }); q.stroke(); q.setLineDash([]); }
        const btn = (a, b, s, c1, c2, st, lw) => { const [x, y] = P2(a, b); bx(q, x - 56, y - 21, 112, 42, 9, c1, c2, 0); q.strokeStyle = st; q.lineWidth = lw; q.stroke(); KT(q, s, x, y + .8, 16, '#fff'); }; fakeEls.forEach(F => btn(F.x, F.y, F.f.text, F.f === o.fake ? '#d8584a' : '#9a8ec0', F.f === o.fake ? '#a82a20' : '#6a5e94', F.f === o.fake ? '#ffd0c4' : '#cfc4ee', F.f === o.fake ? 4 : 2)); btn(o.pos[0], o.pos[1], '퇴근하기', '#5fd07c', '#2f9a4e', '#ffe48a', 4); const [ax, ay] = P2(o.pos[0], o.pos[1]); pos.gx = ax; pos.gy = ay; if (o.fake) { const F = fakeEls.find(e => e.f === o.fake), [x, y] = P2(F.x, F.y); pos.bx = x; pos.by = y; } }
      /* 시간 줄: 언제 막혔는지 */
      const y = 46 + bodyH + 4, x0 = 98, x1 = w - 24, tl = c.limit / 1000, el = o.out ? tl : Math.min(tl, REC.t), PX = v => x0 + (x1 - x0) * cl01(v / tl); KT(q, '막힌 때', 18, y + 30, 14, '#7a5c34', 'left'); q.beginPath(); q.roundRect(x0, y + 24, x1 - x0, 12, 6); q.fillStyle = '#dcc9a4'; q.fill(); q.beginPath(); q.roundRect(x0, y + 24, Math.max(12, PX(el) - x0), 12, 6); q.fillStyle = lgr(q, x0, 0, PX(el), 0, [[0, '#6ac88a'], [1, zoneCard ? '#ffc23e' : '#e8563c']]); q.fill(); for (const v of REC.word) { q.beginPath(); q.arc(PX(v), y + 30, 4.4, 0, TAU); q.fillStyle = '#fff'; q.fill(); q.strokeStyle = '#1f7a40'; q.lineWidth = 2; q.stroke(); }
      const lx = Math.max(x0 + 30, Math.min(x1 - 34, PX(el))); q.fillStyle = '#c8261c'; q.beginPath(); q.moveTo(PX(el), y + 22); q.lineTo(PX(el) - 6, y + 13); q.lineTo(PX(el) + 6, y + 13); q.fill(); KT(q, secT(el), lx, y + 5, 14, '#c8261c'); if (x1 - lx > 110) KT(q, `제한 ${secT(tl)}`, x1, y + 9, 12, '#8a7048', 'right'); KT(q, o.note, w / 2, y + 54, 14.5, '#4a3420'); pos.mx = PX(el); return { k: cv, w: w + 16, h: hh + 18, H: hh, pos }; };
    const xC = (() => { const [k, q] = FXL.mk(30, 30, 2); q.beginPath(); q.arc(15, 15, 12, 0, TAU); q.fillStyle = '#d2281e'; q.fill(); q.strokeStyle = '#fff'; q.lineWidth = 2.4; q.stroke(); q.lineWidth = 3.6; q.lineCap = 'round'; q.beginPath(); q.moveTo(10.4, 10.4); q.lineTo(19.6, 19.6); q.moveTo(19.6, 10.4); q.lineTo(10.4, 19.6); q.stroke(); return k; })();
    const drawLost = (g, dt) => { const E = END, u = endT - .4; if (u < 0 || !E.card) return; const cy = Math.round(90 + (1 - eBack(u / .26)) * 80), x0 = 208, C = E.card, p = C.pos; g.globalAlpha = cl01(u / .14); g.drawImage(C.k, x0, cy, C.w, C.h); g.globalAlpha = 1; const px = x0 + 6, py = cy + 6, pul = .5 + .5 * Math.sin(u * 8);
      if (u > .3) { const z = eBack((u - .3) / .16); if (!E.sd) { E.sd = 1; tone(150, .1, 'square', .05); FXL.burst(p.x != null ? px + p.x + p.w - 3 : px + (p.bx || p.gx), p.x != null ? py + p.y : py + (p.by || p.gy) - 20, N_(10), { c: ['red', 'white'], sp: 130, g: 200, life: .35 }); }
        if (p.x != null) { /* 막힌 자리 */ g.save(); g.translate(px + p.x + p.w - 1, py + p.y - 1); g.scale(z, z); g.drawImage(xC, -15, -15, 30, 30); g.restore(); g.strokeStyle = `rgba(31,154,74,${(.35 + .6 * pul).toFixed(2)})`; g.lineWidth = 4; g.beginPath(); g.roundRect(px + p.x - 4, py + p.y2 - 4, p.w + 8, p.ch + 8, 12); g.stroke(); }
        else { if (p.bx != null) { g.save(); g.translate(px + p.bx + 56, py + p.by - 20); g.scale(z, z); g.drawImage(xC, -15, -15, 30, 30); g.restore(); } g.strokeStyle = `rgba(255,232,120,${(.35 + .6 * pul).toFixed(2)})`; g.lineWidth = 4; g.beginPath(); g.roundRect(px + p.gx - 61, py + p.gy - 26, 122, 52, 13); g.stroke(); } }
      /* 직원 */
      const sx = 208, sh = !RM && u < .8 ? (Math.floor(u * 22) % 2 ? 2 : -2) : 0; g.globalAlpha = cl01(u / .14); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(104, 527, 36, 5.6, 0, 0, TAU); g.fill(); g.setTransform(1, 0, 0, 1, 0, 0); putP(g, PB, sx + sh, 1054, null, Math.sin(u * 5) > .4 ? 2 : 0); g.setTransform(2, 0, 0, 2, 0, 0); mark(g, 'sweat', 150, 388 + Math.abs(Math.sin(u * 4)) * 5); g.globalAlpha = 1; if (E.sb) { const o = E.sb, zz = eBack((u - .1) / .18); if (u > .1) { g.save(); g.translate(104, 378); g.scale(zz, zz); g.drawImage(o.k, -o.w / 2, -o.h, o.w, o.h); g.restore(); } } };
    /* 실패 마무리: 0.4초 동안 틀린 순간을 보여 준 뒤 카드 */
    const lose = (o, msgWhy) => { endT = 0; why = msgWhy; END = { won: 0, mode: o.mode, card: null, sb: bubble(pick1(D.LINES.staff.fail), 150, 15) }; try { END.card = bakeLost(o); } catch (e) { console.error('final card ' + e); }
      c.after(380, () => { wrap.classList.add('over'); FXL.clear(); POPS.length = 0; }); c.after(2700, () => c.fail(why)); };

"""),

(r"""snd('hmm'); return; }
      idleT""",
r"""snd('hmm'); FXL.burst(81, 510, N_(6), { c: 'red', ang: -Math.PI / 2, spread: 1, sp: 120, life: .4, w: 100 }); return; }
      idleT"""),

(r"""picked.push(B.t.id); k++; streak++; snd('pick');""",
r"""picked.push(B.t.id); k++; streak++; snd('pick'); setHeat(); flying.add(B.t.id); REC.word.push(REC.t);"""),

(r"""renderSay(true); fly(B, () => { const w = line.querySelector('.w'); if (w) { w.style.visibility = ''; w.classList.remove('w'); } snd('land'); });""",
r"""const at = SLOT(B.slot), hv = heat; FXL.flare(at[0] + 75, at[1] + 26, 96, ['white', 'sky', 'fire', 'gold'][hv], .3, .6); FXL.burst(at[0] + 75, at[1] + 26, N_(8 + hv * 3), { c: [['white', 'sky'], ['sky', 'white'], ['fire', 'gold'], ['gold', 'white']][hv], sp: 170, g: 200, life: .4, w: 130, h: 36 });
        renderSay(true); fly(B, box => { flying.delete(B.t.id); const w = line.querySelector(`[data-id="${B.t.id}"]`); if (w) w.classList.remove('fl'); snd('land'); if (phase === 'fail') return; say.classList.remove('hit'); void say.offsetWidth; say.classList.add('hit');
          /* 꽂힐 때: 글자 위아래 가장자리에서만 튀어 글자를 가리지 않음 */ for (const s of [-1, 1]) FXL.burst(box[0] + box[2] / 2, box[1] + box[3] / 2 + s * (box[3] / 2 + 4), N_(5 + hv * 3), { c: [['white', 'sky'], ['sky', 'white'], ['fire', 'gold'], ['gold', 'white']][hv], ang: s * Math.PI / 2, spread: 1.1, sp: s < 0 ? 60 : 110 + hv * 30, g: s < 0 ? 120 : 60, life: s < 0 ? .24 : .36, w: box[2] });
          if (/[.?!]$/.test(B.t.text) && phase === 'say') shock(false); });"""),

(r"""const face = r.kind === 'ot'""",
r"""setHeat(); { const at = SLOT(B.slot); snd('crack'); FXL.flare(at[0] + 75, at[1] + 26, 100, 'red', .35, .7); FXL.burst(at[0] + 75, at[1] + 26, N_(12), { c: ['red', 'white'], sp: 190, g: 240, life: .45, w: 130, h: 36 }); FXL.burst(SX + SW - 60, SY + SH / 2, N_(9), { k: 'shard', c: ['#fff6ea', '#ffd8cc', '#f4b8a8'], sp: 190, g: 420, s: 5, life: .8, w: 110, h: 70 }); FXL.burst(SX + 24, SY + SH / 2, N_(6), { k: 'shard', c: ['#fff6ea', '#ffd8cc'], sp: 150, g: 420, s: 4, life: .8, w: 40, h: 70 }); }
      const face = r.kind === 'ot'"""),

(r"""setLine(pick1(D.LINES.wrong), true);""",
r"""REC.tries++; setLine(pick1(D.LINES.wrong.filter(s => s !== '뭐라고?' && (r.kind === 'order' || !/순서/.test(s)))), true);"""),

(r"""</em> — Backspace 또는 [마지막 취소]로 지우고 다시 고르세요.`""",
r"""</em> &nbsp;[마지막 취소]로 지우고 다시 고르세요.`"""),

(r"""undoBtn.classList.add('need'); return; }""",
r"""undoBtn.classList.add('need'); shout('뭐라고?!'); return; }"""),

(r"""      setGuide(`<em>${D.FAIL[r.kind][0]}</em>`, true);
""",
r"""      setGuide(`<em>${D.FAIL[r.kind][0]}</em>`, true); shout({ ot: '야근?!', dinner: '회식?!', weekend: '주말에?!' }[r.kind] || (r.kind === 'order' ? '뭐라고?!' : '으응?!'));
"""),

(r"""      c.after(760, () => c.fail(`${D.FAIL[r.kind][0]}\n“${composed()}”`));
""",
r"""      { const nx = strip(Gm.toks[k].text), j = Gm.answer.indexOf(B.t.id), me = strip(B.t.text); lose({ mode: 'say', title: D.FAIL[r.kind][0], k, id: B.t.id, note: j >= 0 ? `‘${me}’${josaN(me)} ${j + 1}번째에 올 말입니다. ${k + 1}번째는 ‘${nx}’ 차례였습니다.` : `${k + 1}번째는 ‘${nx}’ 차례였습니다.` }, `${D.FAIL[r.kind][0]}\n하려던 말: “${Gm.sentence}”`); }
"""),

(r"""const id = picked.pop(), B = btns.find(b => b.t.id === id); snd('undo');""",
r"""const id = picked[picked.length - 1], sp = line.querySelector(`[data-id="${id}"]`); if (sp) { const r = boxOf(sp), bad = id === wrongPending; ERA.push({ x: r[0], y: r[1] + r[3] / 2, w: r[2], t: 0, bad }); FXL.burst(r[0] + r[2] / 2, r[1] + r[3] / 2, N_(16), { k: 'chip', c: bad ? ['#e88a80', '#fff', '#d8b0a8'] : ['#8a7a68', '#fff', '#d8dcec'], sp: 110, g: 380, s: 2.4, life: .8, w: r[2], h: r[3] * .6 }); }
      picked.pop(); const B = btns.find(b => b.t.id === id); flying.delete(id); for (let i = FLY.length - 1; i >= 0; i--) if (FLY[i].id === id) { FLY[i].el.remove(); FLY.splice(i, 1); } snd('undo'); snd('rub');"""),

(r"""undoBtn.classList.remove('need'); boss.set('basic');""",
r"""undoBtn.classList.remove('need'); bline.classList.remove('alert'); boss.set('basic');"""),

(r"""else { k--; streak = 0;""",
r"""else { k--; streak = 0; REC.word.pop();"""),

(r"""c.after(320, () => B.el.classList.remove('undo')); }
      renderSay(); };""",
r"""c.after(320, () => B.el.classList.remove('undo')); }
      setHeat(); { const at = SLOT(B.slot); FXL.ring(at[0] + 75, at[1] + 26, 70, 'white', 4, .35); } renderSay(); };"""),

(r"""const guideText = () => `낱말을 <em>순서대로</em> 누르세요 · 상황: ${Gm.situation}`;""",
r"""const guideText = () => `낱말을 <em>순서대로</em> 누르세요 · ${Gm.situation}`;"""),

(r"""const [x, y] = SLOT(B.slot); B.el.style.left = x + 'px'; B.el.style.top = y + 'px'; B.el.classList.remove('wob'); });""",
r"""const [x, y] = SLOT(B.slot); B.el.style.left = x + 'px'; B.el.style.top = y + 'px'; B.el.classList.remove('wob'); c.after(330, () => FXL.burst(x + 75, y + 48, N_(4), { k: 'smoke', c: 'rgba(240,234,255,.9)', ang: Math.PI / 2, spread: 1.4, sp: 60, g: 0, s: 5, life: .4, w: 130 })); });"""),

(r"""phase = 'done'; lock = true; c.pause(true); renderSay(true);""",
r"""phase = 'done'; lock = true; c.pause(true); REC.say = REC.t; renderSay(true);"""),

(r"""say.classList.add('gold'); snd('complete'); spark(518, 180, 28, ['#ffd36a', '#fff3b0', '#f2b93a'], 160); boss.set('smile'); boss.play('nod', .5); boss.play('glasses', .5);""",
r"""say.classList.add('gold'); snd('complete'); snd('boom'); shock(true); boss.push = 0; if (!RM) { wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake'); } FXL.confetti(SX + SW / 2, SY, N_(26), 520, 60); boss.set('flustered'); boss.play('surprise', .4); STP.fill(0); c.after(430, () => { if (phase !== 'done') return; boss.set('smile'); boss.play('nod', .5); boss.play('glasses', .5); });"""),

(r"""setGuide('<em>퇴근 인사 완료!</em> 이제 퇴근하기 버튼을 잡으세요!'); });""",
r"""setGuide('움직이는 <em>퇴근하기</em> 버튼을 누르세요!'); });"""),

(r"""h('button', { class: 'fn-exit in', type: 'button', tabindex: '-1' }, h('img', { src: A.icon('exit', 2), alt: '' })""",
r"""h('button', { class: 'fn-exit in hd', type: 'button', tabindex: '-1' }, h('img', { src: A.icon('exit', 6), alt: '' })"""),

(r"""h('button', { class: 'fn-fake', type: 'button', tabindex: '-1' }, h('img', { src: A.icon(f.icon, 2), alt: '' })""",
r"""h('button', { class: 'fn-fake hd', type: 'button', tabindex: '-1' }, h('img', { src: A.icon(f.icon, 6), alt: '' })"""),

(r"""snd('appear'); boss.set('flustered');""",
r"""for (const p of FXL.P) if (p.k === 'conf') p.life = Math.min(p.life, p.t + .3); /* 색종이가 움직이는 버튼 글자를 덮지 않게 */ snd('appear'); FXL.flare(exitPos[0], exitPos[1], 160, 'green', .45, .8); FXL.burst(exitPos[0], exitPos[1], N_(22), { c: ['green', 'white', 'gold'], sp: 240, g: 80, life: .6, w: 150, h: 50 }); FXL.ring(exitPos[0], exitPos[1], 120, 'green', 6, .5); boss.set('flustered');"""),

(r"""snd('catch'); spark(exitPos[0], exitPos[1], 30, ['#a6f0b8', '#fff', '#ffd36a'], 180);
      boss.a.sway = 0; boss.set('approve'); boss.play('nod', .5); boss.play('approve', .3); setLine(Gm.win); setStaff('smile'); staff.bow = 2;
      fakeEls.forEach(F => F.el.style.opacity = '.3');
      c.after(260, () => { door.classList.add('on'); snd('door'); c.after(120, () => door.classList.add('open')); });
      c.after(520, () => { walk(); });
      c.after(900, () => { stampEl.classList.add('on'); snd('stamp'); spark(700, 175, 16, ['#d23a2e', '#fff'], 90); });
      c.after(1050, () => { res.replaceChildren(Gm.result, h('small', null, `${SE.name}: ${pick1(D.LINES.staff.win)}`)); res.classList.add('on'); snd('complete'); });
      c.after(1700, () => c.win());
""",
r"""snd('catch');
      FXL.flare(exitPos[0], exitPos[1], 190, 'green', .5, .9); FXL.burst(exitPos[0], exitPos[1], N_(30), { c: ['green', 'white', 'gold'], sp: 300, g: 120, life: .7, w: 120, h: 40 }); FXL.ring(exitPos[0], exitPos[1], 150, 'green', 8, .5);
      boss.a.sway = 0; boss.set('approve'); boss.play('nod', .5); boss.play('approve', .3); setLine(Gm.win); setStaff('smile'); staff.bow = 2;
      endT = 0; END = { won: 1, card: null, bub: bubble(Gm.win, 160, 16), sb: bubble(pick1(D.LINES.staff.win), 170, 15), hop: -1 }; try { END.card = bakeWon(); } catch (e) { console.error('final card ' + e); }
      c.after(50, () => { wrap.classList.add('won'); }); c.after(260, () => { snd('door'); });
      c.after(300, () => { snd('complete'); FXL.confetti(426, 20, N_(54), 700, 30); }); if (!RM) { c.after(620, () => FXL.firework(150, 120, 'pink')); c.after(1000, () => FXL.firework(740, 110, 'gold')); c.after(1500, () => FXL.firework(120, 90, 'blue')); }
      c.after(2700, () => c.win());
"""),

(r"""    let walker = null, walkT = 0; const walk = () => { const cvw = document.createElement('canvas'); cvw.width = 92; cvw.height = 96; cvw.className = 'fn-walk'; wrap.append(cvw); walker = { cv: cvw, g: cvw.getContext('2d'), x0: exitPos[0] - 46, y0: exitPos[1] - 70 }; walkT = 0; staff.bow = 0; };
    const drawWalk = dt => { if (!walker) return; walkT += dt; const p = Math.min(1, walkT / .9), x = Math.round(walker.x0 + (744 - walker.x0) * p), y = Math.round(walker.y0 + (300 - walker.y0) * p), bob = Math.floor(walkT * 10) % 2;
      walker.cv.style.transform = `translate(${x}px,${y - bob * 2}px)`; walker.cv.style.opacity = p > .85 ? String((1 - p) / .15) : '1';
      if (Math.floor(walkT * 10) !== Math.floor((walkT - dt) * 10) && p < 1) snd('step');
      const f = fitCv(walker.cv); if (!f || !(sImg.complete && sImg.naturalWidth)) return; const [g, W, H] = f, u = W / 92, sc = H * .97 / SF.h, dw = Math.round(SF.w * sc), dh = Math.round(SF.h * sc), oy = bob * u;
      g.drawImage(sImg, Math.round(W / 2 - SF.cx * sc), Math.round(H - dh - oy), dw, dh);
      const hx = Math.round(W / 2 + 10 * u), hy = Math.round(H - dh * .44 - oy), bw = Math.round(20 * u), bh = Math.round(14 * u);
      g.fillStyle = '#2a1d14'; g.fillRect(hx + Math.round(7 * u), hy - Math.round(4 * u), Math.round(6 * u), Math.round(4 * u)); g.fillStyle = '#5a3a24'; g.fillRect(hx, hy, bw, bh); g.fillStyle = '#a8743f'; g.fillRect(hx, hy, bw, Math.max(1, Math.round(3 * u))); g.fillStyle = '#3b2616'; g.fillRect(hx, hy + bh - Math.max(1, Math.round(u)), bw, Math.max(1, Math.round(u))); };
""",
r""""""),

(r"""wrap.classList.add('shake'); boss.a.sway = 0; boss.set(f.kind === 'work' ? 'comic' : 'happy');""",
r"""wrap.classList.add('shake'); { const F = fakeEls.find(o => o.f === f); FXL.flare(F.x, F.y, 150, 'red', .45, .8); FXL.burst(F.x, F.y, N_(22), { c: ['red', 'white'], sp: 230, g: 260, life: .6, w: 140, h: 40 }); pop('그 버튼은!', F.x, F.y - 48, 23, '#ffb0a0', '#fff', .9); } boss.a.sway = 0; boss.set('happy');"""),

(r"""      c.after(700, () => c.fail(`${D.FAIL.fake[0]}\n“${f.text}” 버튼을 눌렀습니다. ${f.x}`));
""",
r"""      lose({ mode: 'zone', title: D.FAIL.fake[0], k, fake: f, pos: exitPos.slice(), path: trailP.slice(), note: `${f.x} 초록색 ‘퇴근하기’를 눌러야 합니다.` }, `${D.FAIL.fake[0]}\n“${f.text}” 버튼을 눌렀습니다. ${f.x}`);
"""),

(r"""    function timeOut() { phase = 'fail'; lock = true; c.pause(true); boss.a.sway = 0; boss.set('comic'); setLine(D.LINES.fail.time, true); setStaff('caught'); snd('wrong');
      c.after(520, () => c.fail('제한 시간이 끝났습니다!\n지부장: “할 말이 없으면 업무나 마저 하게!”')); }
""",
r"""    function timeOut() { const inZone = phase === 'exit'; phase = 'fail'; lock = true; c.pause(true); boss.a.sway = 0; boss.set('comic'); setLine(inZone ? '허허, 말만 하고 안 가나? 업무나 마저 하게!' : D.LINES.fail.time, true); setStaff('caught'); snd('wrong'); FXL.flare(BCX, BCY, 180, 'red', .5, .8);
      const T0 = '제한 시간이 끝났습니다!'; if (inZone) lose({ out: 1, mode: 'zone', title: T0, k, pos: exitPos.slice(), path: trailP.slice(), note: '인사는 끝냈지만 움직이는 버튼을 누르지 못했습니다.' }, `${T0}\n움직이는 ‘퇴근하기’ 버튼을 눌러야 합니다.`);
      else { if (wrongPending) { picked.pop(); wrongPending = null; renderSay(); } lose({ out: 1, mode: 'say', title: T0, k, note: `${Gm.answer.length}개 중 ${k}개까지 말했습니다. 다음은 ‘${strip(Gm.toks[k].text)}’ 차례였습니다.` }, `${T0}\n못다 한 말: “${D.composed(Gm, Gm.answer.slice(k))}”`); } }
"""),

(r"""    renderSay(); setGuide(`상황: ${Gm.situation}`);""",
r"""    renderSay(); setGuide(Gm.situation);"""),

(r"""setGuide(guideText()); btns.forEach""",
r"""setGuide(guideText()); boss.play('nod', .5); btns.forEach"""),

(r"""    let catF = 0;
    c.frame(dt => {
      const rd = dt / (c.speed || 1); gt += rd;
      drawBoss(rd); drawStaff(rd); drawFx(rd); drawAmb(rd); drawWalk(rd);
      if ((catF += rd) > 1.1) { catF = 0; catEl.style.backgroundPosition = catEl.style.backgroundPosition === '-72px 0px' ? '0px 0px' : '-72px 0px'; }
""",
r"""    let ckS = '', bkA = 0, rdP = 0;
    c.frame(dt => {
      const rd = dt / (c.speed || 1); gt += rd; gT += rd; if ((phase === 'say' || phase === 'exit') && !lock) REC.t += rd;
      /* 창밖 두 층과 아래 띠는 번갈아 한 프레임씩 그림(느린 움직임이라 티가 나지 않음). 지부장 · 말풍선 · 효과는 매 프레임 */
      if ((bkA = 1 - bkA)) { drawBack(rd + rdP); drawStaff(rd + rdP); } else drawFront(rd + rdP); rdP = rd; drawBoss(rd); drawFx(rd);
      { const left = Math.max(0, c.limit - c.elapsed()) / 1000, s = phase === 'intro' ? '준비' : `남은 시간 ${left.toFixed(1)}초`; if (s !== ckS) { ckS = s; clockEl.textContent = s; const lo = left <= 3 && (phase === 'say' || phase === 'exit'); clockEl.classList.toggle('lo', lo); wrap.classList.toggle('fnlow', lo); } }
"""),

(r"""if (phase === 'exit') { exitT += rd; placeExit(exitT); }""",
r"""if (phase === 'exit') { exitT += rd; placeExit(exitT); /* 지나온 자리에만 남는 빛 */ if (!trailP.length || Math.hypot(trailP[trailP.length - 1][0] - exitPos[0], trailP[trailP.length - 1][1] - exitPos[1]) > 9) { trailP.push(exitPos.slice()); if (trailP.length > 60) trailP.shift(); FXL.put({ k: 'glow', c: 'green', x: exitPos[0], y: exitPos[1] + 34, s: 12, life: .8, a: .8 }); if (Math.random() < .5) FXL.put({ k: 'star', c: 'gold', x: exitPos[0] + (Math.random() - .5) * 150, y: exitPos[1] + 36, vy: 20, s: 6, life: .6 }); } }"""),

(r"""      st: () => ({ phase, k,""",
r"""      st: () => ({ st: phase === 'win' ? 'won' : phase === 'fail' ? 'fail' : 'play', t: gt, endT, ready: phase !== 'intro' && !!PS && !!faceOf('idle', ''), map: mi, heat, streak, parts: FXL.P.length, phase, k,"""),

(r"""c.cleanup(() => { if (window.__toegun && window.__toegun.final) delete window.__toegun.final; P.length = 0; });""",
r"""c.cleanup(() => { window.__finalLast = { st: phase === 'win' ? 'won' : 'fail', map: mi, why, t: +(c.elapsed() / 1000).toFixed(2), k, n: Gm.answer.length, staff: sid, relax: !!c.relax }; if (window.__toegun && window.__toegun.final) delete window.__toegun.final; FXL.clear(); FLY.forEach(f => f.el.remove()); FLY.length = 0; wrap.classList.remove('live'); });"""),

]
