add({ id: 'grill', name: '회식 고기 굽기', cmd: '고기를 노릇할 때 뒤집고, 다 익으면 건져라', hint: '반짝일 때 클릭 · 앞뒤 한 번씩 · 덜 익히거나 태우면 실패', boss: '고기는 막내가 굽는 거야. 태우지 말고.', time: 24, need: 18.5, lv: 2, icon: '🥩',
  setup(root, c) {
    /* v6.8: 실시간 3D 숯불구이. 규칙은 그대로(반짝일 때 클릭 = 뒤집기 → 다시 반짝일 때 클릭 = 건지기 · 4개(완화 3) · 너무 일찍 / 덜 익음 / 탐 = 실패).
       판정은 색이 아니라 GR_DATA의 면별 진행값으로. 집게는 한 번에 하나, 대기 1개(대기 중인 고기는 익지 않음). WebGL이 없으면 기존 2D 판. */
    const D = GR_DATA, TST = window.__grillTest || null;
    if (!window.THREE || !K3 || (TST && TST.flat)) return grillSetup2D(root, c);
    const k = g3(root, c, false); if (!k) return grillSetup2D(root, c);
    const A = GR_ART, { T, scene, cam } = k;
    if (!document.getElementById('gb-css')) document.head.append(h('style', { id: 'gb-css' }, GRILL_CSS));
    root.classList.add('gb-root');
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax), seed = TST && TST.seed || 1 + Math.floor(Math.random() * 2e9);
    let G = null; for (let s = seed, i = 0; !G && i < 30; i++, s++) G = D.generate(s, dk);
    const N = G.n, meats = G.meats;
    const art = A.build(k, { low: !!(TST && TST.low), onOil: () => { if (Math.random() < .5) snd('oil'); } });
    c.cleanup(() => art.dispose());
    const GY = art.GY, SC = art.SC;
    const cov = { snd: {}, anim: {} }, seeA = n => { cov.anim[n] = (cov.anim[n] || 0) + 1; };

    /* ---------- 소리(음소거 연동) ---------- */
    let nb = null;
    const nbuf = () => { if (!actx) return null; if (nb) return nb; const n = actx.sampleRate * 2; nb = actx.createBuffer(1, n, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return nb; };
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const SND = {
      open: () => { tone(2600, .03, 'triangle', .025); tone(3300, .025, 'triangle', .02, .02); },
      close: () => { tone(1900, .03, 'square', .02); noise(.05, 'highpass', 3000, .05); },
      grab: () => noise(.09, 'lowpass', 900, .08),
      flip: () => noise(.22, 'bandpass', 700, .07, 1.2, 0, 2400),
      land: () => { noise(.45, 'highpass', 3200, .12); noise(.2, 'bandpass', 5200, .06, 2, .05); },
      oil: () => { noise(.06, 'bandpass', 1800 + Math.random() * 1500, .07, 3); noise(.18, 'lowpass', 500, .05, 1, .03); },
      plate: () => { tone(1760, .07, 'sine', .05); tone(2640, .05, 'sine', .03, .02); tone(1320, .09, 'sine', .025, .04); },
      ready: () => { tone(1320, .06, 'sine', .035); tone(1760, .09, 'sine', .03, .06); },
      flipOk: () => { tone(660, .05, 'triangle', .04); tone(990, .07, 'triangle', .035, .05); },
      serveOk: () => { tone(784, .06, 'triangle', .045); tone(1046, .06, 'triangle', .04, .06); tone(1318, .1, 'triangle', .035, .12); },
      warn: () => { tone(880, .07, 'square', .03); tone(880, .07, 'square', .03, .12); },
      burn: () => { noise(.6, 'lowpass', 700, .14); tone(140, .35, 'sawtooth', .04); },
      busy: () => tone(320, .06, 'square', .025),
      win: () => [784, 988, 1175, 1568].forEach((f, i) => tone(f, .12, 'triangle', .05, i * .09)),
      fail: () => { tone(330, .14, 'sawtooth', .05); tone(247, .22, 'sawtooth', .05, .14); } };
    const snd = n => { cov.snd[n] = (cov.snd[n] || 0) + 1; if (SND[n]) SND[n](); };
    /* 계속 나는 소리: 지글(굽는 고기 수 · 상태) · 식당 웅성임 · 환풍기 */
    const loops = [];
    try { if (actx) {
      const mk = (type, f, q) => { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(out()); s.start(); loops.push(s); return g; };
      var gSiz = mk('highpass', 2600), gRoom = mk('lowpass', 380), gFan = mk('bandpass', 170, 2);
    } } catch (e) {}
    c.cleanup(() => { for (const s of loops) { try { s.stop(); } catch (e) {} } });
    const setLoop = (g, v) => { if (!g) return; try { g.gain.setTargetAtTime(opt.muted ? 0 : v, actx.currentTime, .12); } catch (e) {} };

    /* ---------- 고기 배치 ---------- */
    const v3 = new T.Vector3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), UP = new T.Vector3(0, 1, 0);
    meats.forEach((m, i) => {
      m.idx = i; m.p1 = 0; m.p2 = 0; m.f = 0; m.served = false; m.claimed = false; m.held = false; m.flash = 0; m.seenReady = 0; m.warned = 0;
      m.wx = m.x * SC; m.wz = m.z * SC; const rad = Math.atan2(m.wz, m.wx); m.wyaw = -rad + m.yaw * .4;
      const o = art.meat(m, seed * 13 + i * 101); m.o = o; o.g.position.set(m.wx, GY + o.H / 2, m.wz); o.g.rotation.y = m.wyaw; scene.add(o.g);
      m.ring = new T.Mesh(art.ringGeo(o.pts, .075, .012), art.ringMat()); m.ring.position.set(m.wx, GY + .005, m.wz); m.ring.rotation.y = m.wyaw; m.ring.renderOrder = 2; scene.add(m.ring);
      m.icon = art.sprite(art.ICON.flip, .42); m.sparkT = 0; m.emT = Math.random();
    });
    const hits = meats.map(m => m.o.hit);

    /* ---------- HUD ---------- */
    const top = h('div', { class: 'gb-top' }, h('i', null, '지력상사', h('br'), '미니게임'), h('div', null, h('b', null, '고기를 노릇할 때 뒤집고, 다 익으면 건져라!'), h('span', null, '반짝일 때 클릭 · 앞뒤 한 번씩 · 덜 익히거나 태우면 실패!')));
    const cntS = h('strong', null, '0'), cnt = h('div', { class: 'gb-cnt' }, h('small', null, '건진 고기'), cntS, h('em', null, '/ ' + N));
    const gauge = S.practice ? h('div', { class: 'gb-gauge' }, h('p', null, '연습 모드 · 아랫면 익힘'), ...meats.map((m, i) => h('div', null, h('span', null, `고기 ${i + 1}`), h('i', null, h('u'))))) : null;
    const mis = h('div', { class: 'gb-mis' }, h('h4', null, '미션 정보'), cnt, h('ul', null,
      h('li', null, h('b', null, '✓'), '반짝일 때 뒤집기'), h('li', null, h('b', null, '✓'), '앞뒤 각각 한 번씩'), h('li', { class: 'no' }, h('b', null, '✕'), '덜 익은 고기 건지기 금지'), h('li', { class: 'no' }, h('b', null, '✕'), '태우기 금지')), gauge);
    const guide = h('div', { class: 'gb-guide' }, '고기가 익는 중… 반짝이면 눌러 뒤집기');
    root.append(top, mis, guide);
    const scr = pos => { v3.copy(pos).project(cam); return [(v3.x + 1) / 2 * 852, (1 - v3.y) / 2 * 548]; };

    /* ---------- 카메라(짧은 접근) ---------- */
    const CAM0 = new T.Vector3(0, 9.6, 8.6), CAM1 = new T.Vector3(0, 7.4, 6.0), LOOK = new T.Vector3(0, .15, -.15);
    cam.fov = 40; cam.near = .1; cam.far = 60; cam.updateProjectionMatrix(); cam.position.copy(CAM0); cam.lookAt(LOOK);
    let intro = TST && TST.fast ? 1 : 0; seeA('A01_intro');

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
    /* ==== v12.3 효과: 고깃집 5곳 · 숯불 불티와 불길 · 뒤집는 순간 불꽃 · 건질 때 김과 금빛 고리 · 접시 주인(직원) · 화력 전구 · 끝 장면 카드 ====
       반짝임(금색/초록 테두리 · 별 · 아이콘)은 손대지 않음. 누르기 전의 효과는 고기 상태와 무관하게 늘 같은 빈도로만 나온다. */
    const PR = Math.min(2, Math.max(1, k.R.getPixelRatio())), ABS = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;';
    const fcv = h('canvas', { class: 'gbk-cv', width: Math.round(852 * PR), height: Math.round(548 * PR), style: ABS + 'z-index:3' }), fg = fcv.getContext('2d'); fg.scale(PR, PR); fg.imageSmoothingQuality = 'low';
    const lcv = h('canvas', { class: 'gbk-lt', width: 426, height: 274, style: ABS + 'z-index:2' }); root.append(lcv, fcv);
    if (!document.getElementById('gbk-css')) document.head.append(h('style', { id: 'gbk-css' }, '.work.low:has(.gbk-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.gbk-cv) #lowfx{animation:none;opacity:.6}.work.low:has(.gbk-fin){box-shadow:none}.work.low:has(.gbk-fin) #lowfx{display:none}'));
    c.cleanup(() => { FXL.clear(); const x = document.getElementById('gbk-css'); if (x) x.remove(); });
    const KF = px => `900 ${px}px "IBM Plex Sans KR","Malgun Gothic",sans-serif`, KT = (q, s, x, y, px, col, al, lw, lc) => { q.font = KF(px); q.textAlign = al || 'left'; q.textBaseline = 'middle'; if (lw) { q.lineJoin = 'round'; q.lineWidth = lw; q.strokeStyle = lc || 'rgba(24,14,10,.92)'; q.strokeText(s, x, y); } q.fillStyle = col; q.fillText(s, x, y); };
    const RRc = (q, x, y, w, hh, r) => { q.beginPath(); q.roundRect(x, y, w, hh, r); }, BX_ = (q, x, y, w, hh, col) => { q.fillStyle = col; q.fillRect(x, y, w, hh); };
    const GLW = (q, x, y, r, v, a) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${v},${a})`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); }, LG = (q, y0, y1, ...cs) => { const gr = q.createLinearGradient(0, y0, 0, y1); cs.forEach((v, i) => gr.addColorStop(i / (cs.length - 1), v)); return gr; };
    const rA = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
    const FS = { t: 0, end: -1, won: false, hits: 0, heat: 0, kick: 0, fl: [], orbs: [], marks: [], bub: [], amb: [], card: null, cz: 0, c0: null, look0: LOOK.clone(), cam: null, look: null, next: .5, emb: 0, tong: 0, last: performance.now(), why: '' };
    const NAME = { '02': '김병살', '03': '싱유', '04': '목츄리', '05': '라무', '06': '메루', '07': '김쿼카', '08': '한아련', '09': '이투', '10': '모나양' };

    /* 글자는 한 번 구워서 붙임(매 프레임 font · strokeText 는 무거움) */
    const TXC = {}, TXT = (s, px, col, out) => { const key = s + px + col + (out || ''); if (TXC[key]) return TXC[key]; const [cn, q] = FXL.mk(4, 4, 1), fo = out ? `900 ${px}px 'Galmuri11','Galmuri Display',sans-serif` : KF(px), z = PR * 1.2; q.font = fo; const w = Math.ceil(q.measureText(s).width + px * .7), hh = Math.ceil(px * 1.7); cn.width = Math.ceil(w * z); cn.height = Math.ceil(hh * z); q.setTransform(z, 0, 0, z, 0, 0); if (out) FXL.label(q, s, w / 2, hh / 2, px, col); else KT(q, s, w / 2, hh / 2, px, col, 'center'); return TXC[key] = { cn, w, h: hh }; }, TXD = (g, o, x, y) => g.drawImage(o.cn, x - o.w / 2, y - o.h / 2, o.w, o.h);
    const POP = [], popT = (s, x, y, col, px, o) => POP.push(Object.assign({ o: TXT(s, px, col, 1), x, y, t: 0, life: 1, rise: 34 }, o));
    const popDraw = (g, dt) => { for (let i = POP.length - 1; i >= 0; i--) { const p = POP[i]; p.t += dt; if (p.t >= p.life) { POP.splice(i, 1); continue; } const u = Math.min(1, p.t / .14), z = u < 1 ? .5 + .7 * u : 1 + .2 * Math.max(0, 1 - (p.t - .14) / .12); g.globalAlpha = Math.min(1, (p.life - p.t) * 4); g.drawImage(p.o.cn, p.x - p.o.w * z / 2, p.y - p.t * p.rise - p.o.h * z / 2, p.o.w * z, p.o.h * z); } g.globalAlpha = 1; };

    /* ---------- 고깃집 5곳 ---------- */
    const planks = (q, a, b, n) => { for (let i = 0; i < n; i++) { BX_(q, i * 852 / n, 0, 852 / n, 548, i % 2 ? a : b); BX_(q, i * 852 / n, 0, 2, 548, 'rgba(0,0,0,.35)'); } };
    const lampS = (q, x, y, v) => { BX_(q, x - 1, 0, 2, y - 6, '#1c1210'); GLW(q, x, y + 4, 62, v, .75); q.fillStyle = '#2a1c16'; q.beginPath(); q.moveTo(x - 7, y - 8); q.lineTo(x + 7, y - 8); q.lineTo(x + 16, y + 5); q.lineTo(x - 16, y + 5); q.fill(); q.fillStyle = '#fff4d0'; q.beginPath(); q.ellipse(x, y + 6, 11, 4, 0, 0, 7); q.fill(); };
    const stringL = (q, y, sag, cols, x0, x1) => { const n = 9; q.strokeStyle = '#15101a'; q.lineWidth = 2; q.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, x = x0 + (x1 - x0) * u; q.lineTo(x, y + Math.sin(u * 3.14) * sag); } q.stroke(); for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * 3.14) * sag + 5; GLW(q, x, yy, 20, cols[i % cols.length], .8); q.fillStyle = '#fffbe8'; q.beginPath(); q.arc(x, yy, 3.4, 0, 7); q.fill(); } };
    const neon = (q, s, x, y, px, v) => { q.save(); q.font = KF(px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; for (const [w, a] of [[16, .16], [9, .3], [5, .9]]) { q.lineWidth = w; q.strokeStyle = `rgba(${v},${a})`; q.strokeText(s, x, y); } q.fillStyle = '#fff'; q.fillText(s, x, y); q.restore(); };
    const PLACE = [
      { id: 'wood', name: '원목 고깃집', hemi: [0xffe7cf, .62], key: [0xffc48f, 1.0], tint: 0xffffff, rim: '#c98a3a', dust: ['#ffdca0', '#ffe9c4'], q: '여기 고기 맛집이래요!',
        bg: q => { planks(q, '#6b4128', '#7a4b2e', 15); BX_(q, 0, 0, 852, 548, LG(q, 0, 110, 'rgba(255,180,90,.22)', 'rgba(30,12,4,.55)')); BX_(q, 0, 74, 852, 12, '#3c2114'); BX_(q, 0, 74, 852, 2, '#a86a3a');
          for (const [x, s] of [[24, '등심'], [66, '안심'], [108, '채끝'], [150, '갈비살'], [566, '냉면'], [840, '공기밥']]) { BX_(q, x - 16, 14, 35, 47, 'rgba(0,0,0,.35)'); BX_(q, x - 18, 11, 36, 48, '#e8c890'); BX_(q, x - 18, 11, 36, 4, '#fff0cc'); q.strokeStyle = '#4a2a14'; q.lineWidth = 2; q.strokeRect(x - 18, 11, 36, 48); [...s].forEach((ch, i) => KT(q, ch, x, (s.length > 2 ? 22 : 27) + i * (s.length > 2 ? 14 : 17), 13, '#5a2010', 'center')); }
          for (const x of [218, 604, 676, 748]) lampS(q, x, 18, '255,190,110'); },
        lt: q => { GLW(q, 60, 20, 330, '255,176,84', .26); GLW(q, 800, 20, 330, '255,176,84', .24); GLW(q, 60, 548, 300, '60,20,0', .4); GLW(q, 852, 548, 260, '60,20,0', .3); } },
      { id: 'neon', name: '네온 포차', hemi: [0xb79cff, .6], key: [0xff9fce, .82], tint: 0, rim: '#ff5aa8', dust: ['#ff7ac8', '#6ae8ff', '#c69aff'], q: '포차 감성 최고예요!',
        bg: q => { BX_(q, 0, 0, 852, 548, LG(q, 0, 160, '#2a1240', '#170a28')); for (let i = 0; i < 22; i++) BX_(q, i * 40, 0, 20, 14, '#e8562a'), BX_(q, i * 40 + 20, 0, 20, 14, '#f8e8d0'); for (let i = 0; i < 22; i++) { q.fillStyle = i % 2 ? '#f8e8d0' : '#e8562a'; q.beginPath(); q.arc(i * 20 * 2 + 10, 14, 10, 0, 3.15); q.fill(); q.fillStyle = i % 2 ? '#e8562a' : '#f8e8d0'; q.beginPath(); q.arc(i * 40 + 30, 14, 10, 0, 3.15); q.fill(); }
          BX_(q, 0, 22, 852, 5, 'rgba(0,0,0,.3)'); neon(q, '포차', 62, 47, 29, '255,70,160'); neon(q, '고기', 142, 47, 29, '60,220,255'); neon(q, '24시', 568, 52, 18, '255,200,60'); q.lineWidth = 3; for (const [y, v] of [[34, '255,70,160'], [42, '60,220,255']]) { q.strokeStyle = `rgba(${v},.95)`; q.beginPath(); q.moveTo(606, y); q.lineTo(852, y); q.stroke(); GLW(q, 730, y, 130, v, .22); } for (let i = 0; i < 9; i++) { q.fillStyle = ['#2f8f58', '#38a868'][i % 2]; q.fillRect(4 + i * 26, 72, 9, 14); q.fillRect(6 + i * 26, 66, 5, 7); } },
        lt: q => { GLW(q, 0, 90, 380, '255,40,150', .4); GLW(q, 852, 120, 380, '30,200,255', .34); GLW(q, 0, 548, 330, '80,30,200', .4); GLW(q, 852, 548, 300, '255,40,150', .3); } },
      { id: 'rain', name: '비 오는 창가', hemi: [0xa9c4e8, .62], key: [0xcfdcf4, .74], tint: 0, rim: '#4a7fb8', dust: null, q: '비 오는 날엔 역시 고기!',
        bg: q => { BX_(q, 0, 0, 852, 548, '#1c2836'); BX_(q, 0, 0, 852, 76, LG(q, 0, 76, '#4a6684', '#2c4058')); const r = i => Math.abs(Math.sin(i * 91.7) * 43758.5) % 1; for (let i = 0; i < 46; i++) GLW(q, r(i) * 852, 14 + r(i + 50) * 54, 8 + r(i + 99) * 16, any(['255,190,90', '255,110,80', '150,210,255', '255,240,200']), .55); q.strokeStyle = 'rgba(225,240,255,.4)'; q.lineWidth = 1.3; for (let i = 0; i < 80; i++) { const x = r(i + 7) * 852, y = r(i + 31) * 66; q.beginPath(); q.moveTo(x, y); q.lineTo(x - 3, y + 8 + r(i) * 10); q.stroke(); } q.fillStyle = 'rgba(230,244,255,.6)'; for (let i = 0; i < 90; i++) { q.beginPath(); q.arc(r(i + 3) * 852, r(i + 77) * 74, .8 + r(i) * 1.5, 0, 7); q.fill(); }
          for (const x of [0, 98, 196, 294, 556, 640, 740, 840]) { BX_(q, x - 5, 0, 10, 76, '#37271f'); BX_(q, x - 5, 0, 3, 76, '#6a4d3c'); } BX_(q, 0, 74, 852, 14, '#4a3429'); BX_(q, 0, 74, 852, 3, '#8a6a52'); BX_(q, 0, 0, 852, 6, '#37271f'); },
        lt: q => { GLW(q, 0, 0, 420, '60,120,200', .36); GLW(q, 852, 0, 420, '60,120,200', .34); GLW(q, 0, 548, 330, '10,24,60', .55); GLW(q, 852, 548, 330, '10,24,60', .42); } },
      { id: 'snow', name: '눈 오는 야외 천막', hemi: [0xdcecff, .8], key: [0xfff0dc, .9], tint: 0, rim: '#c8433a', dust: null, q: '눈 오는데 숯불 최고!',
        bg: q => { BX_(q, 0, 0, 852, 548, LG(q, 0, 96, '#7f9cc4', '#d8e4f2')); for (const [x, s] of [[20, 1], [62, 1.3], [108, .9], [154, 1.2], [200, 1], [250, 1.25], [584, 1.1], [626, .9], [676, 1.3], [724, 1], [770, 1.25], [826, 1.1]]) for (let i = 0; i < 3; i++) { const y = 80 - i * 17 * s, w = (26 - i * 6) * s; q.fillStyle = '#3a6a62'; q.beginPath(); q.moveTo(x - w, y); q.lineTo(x, y - 27 * s); q.lineTo(x + w, y); q.fill(); q.fillStyle = '#f6fbff'; q.beginPath(); q.moveTo(x - w * .5, y - 13 * s); q.lineTo(x, y - 27 * s); q.lineTo(x + w * .5, y - 13 * s); q.quadraticCurveTo(x, y - 9 * s, x - w * .5, y - 13 * s); q.fill(); }
          q.fillStyle = '#eef5fc'; q.beginPath(); q.moveTo(0, 548); q.lineTo(0, 78); for (let x = 0; x <= 852; x += 30) q.lineTo(x, 76 + Math.sin(x * .03) * 4); q.lineTo(852, 548); q.fill(); BX_(q, 0, 100, 852, 448, 'rgba(120,150,190,.5)'); for (let i = 0; i < 27; i++) { q.fillStyle = i % 2 ? '#fff6ea' : '#c8433a'; q.beginPath(); q.moveTo(i * 32, 0); q.lineTo(i * 32 + 32, 0); q.lineTo(i * 32 + 32, 8); q.arc(i * 32 + 16, 8, 16, 0, 3.15); q.fill(); } stringL(q, 24, 14, ['255,214,120', '255,150,90'], 0, 300); stringL(q, 24, 14, ['255,214,120', '255,150,90'], 552, 852); },
        lt: q => { GLW(q, 0, 0, 400, '220,238,255', .34); GLW(q, 852, 0, 400, '220,238,255', .3); GLW(q, 0, 548, 330, '90,130,200', .4); GLW(q, 852, 548, 330, '90,130,200', .3); } },
      { id: 'roof', name: '옥상 야경', hemi: [0x8fa4e8, .6], key: [0xffd7a6, .82], tint: 0, rim: '#3b5bbd', dust: ['#ffe28a', '#fff6c8'], q: '야경 보면서 고기라니!',
        bg: q => { BX_(q, 0, 0, 852, 548, LG(q, 0, 110, '#0c1236', '#33306a')); const r = i => Math.abs(Math.sin(i * 57.3) * 9758.5) % 1; q.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { q.globalAlpha = .3 + r(i) * .6; q.fillRect(r(i + 9) * 852, r(i + 40) * 46, 1.4, 1.4); } q.globalAlpha = 1; GLW(q, 232, 30, 54, '255,244,200', .5); q.fillStyle = '#fff4cc'; q.beginPath(); q.arc(232, 30, 15, 0, 7); q.fill(); q.fillStyle = '#e8d9a4'; for (const [x, y, w] of [[227, 26, 3], [237, 34, 4], [234, 22, 2]]) { q.beginPath(); q.arc(x, y, w, 0, 7); q.fill(); }
          let x = -4; for (let i = 0; x < 852; i++) { const w = 22 + r(i + 3) * 26, y = 24 + r(i + 60) * 36; BX_(q, x, y, w, 90 - y, i % 2 ? '#181c44' : '#20265a'); for (let a = x + 4; a < x + w - 4; a += 6) for (let b = y + 5; b < 86; b += 7) if (r(a * 3.1 + b) < .5) BX_(q, a, b, 3, 4, any(['#ffd98a', '#ffe9b8', '#9ad0ff'])); x += w + 2; } GLW(q, 426, 96, 460, '255,140,90', .16); BX_(q, 0, 82, 852, 6, '#4a4f78'); BX_(q, 0, 82, 852, 2, '#9aa4e0'); stringL(q, 4, 14, ['255,206,120'], 0, 300); stringL(q, 4, 14, ['255,206,120'], 552, 852); },
        lt: q => { GLW(q, 0, 0, 420, '40,50,150', .42); GLW(q, 852, 0, 420, '40,50,150', .4); GLW(q, 0, 548, 330, '8,8,50', .55); GLW(q, 852, 548, 330, '8,8,50', .42); } } ];
    let mapI = TST && TST.map != null ? TST.map % 5 : Math.floor(Math.random() * 5); if (!(TST && TST.map != null) && mapI === window.__gbMap) mapI = (mapI + 1 + Math.floor(Math.random() * 4)) % 5; window.__gbMap = mapI; const PL = PLACE[mapI];
    { const q = lcv.getContext('2d'); q.scale(.5, .5); PL.lt(q); }
    /* 상판 무늬(장소마다 다른 상) */
    const tableTx = (() => { if (mapI === 0) return null; const cn = document.createElement('canvas'); cn.width = cn.height = 512; const q = cn.getContext('2d'), wood = (a, ln, hi) => { for (let p = 0; p < 6; p++) { BX_(q, 0, p * 86, 512, 86, a[p % a.length]); BX_(q, 0, p * 86 + 84, 512, 2, 'rgba(20,10,8,.5)'); } for (let i = 0; i < 420; i++) { const y = rA(0, 512), x = rA(-60, 512), l = rA(40, 260); q.strokeStyle = Math.random() < .65 ? ln : hi; q.lineWidth = rA(.5, 1.8); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + l / 2, y + rA(-3, 3), x + l, y); q.stroke(); } };
      if (mapI === 1) { q.fillStyle = LG(q, 0, 512, '#8f94b4', '#6d7196'); q.fillRect(0, 0, 512, 512); for (let i = 0; i < 700; i++) { q.strokeStyle = Math.random() < .5 ? 'rgba(255,255,255,.09)' : 'rgba(20,16,60,.1)'; const y = rA(0, 512), x = rA(-80, 512); q.beginPath(); q.moveTo(x, y); q.lineTo(x + rA(60, 320), y); q.stroke(); } GLW(q, 60, 130, 230, '255,60,160', .5); GLW(q, 440, 150, 230, '40,210,255', .45); GLW(q, 250, 420, 220, '150,80,255', .35); }
      if (mapI === 2) wood(['#5f3f30', '#573a2c', '#664434'], 'rgba(20,8,6,.22)', 'rgba(210,180,170,.1)');
      if (mapI === 3) { wood(['#d8c2a2', '#cfb894', '#dfcbad'], 'rgba(120,84,48,.2)', 'rgba(255,255,255,.3)'); for (const [x, y] of [[20, 20], [490, 30], [250, 8], [30, 480], [480, 470]]) GLW(q, x, y, 90, '250,253,255', .85); }
      if (mapI === 4) { BX_(q, 0, 0, 512, 512, '#eef1fa'); q.fillStyle = 'rgba(46,78,170,.5)'; for (let i = 0; i < 8; i++) { q.fillRect(i * 64, 0, 32, 512); q.fillRect(0, i * 64, 512, 32); } q.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 512; i += 4) q.fillRect(0, i, 512, 1); }
      const tx = art.keep(new T.CanvasTexture(cn)); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(...(mapI === 1 ? [1, 1] : mapI === 4 ? [4.2, 3] : [1.6, 1.1])); return tx; })();
    for (const o of scene.children) { if (o.isHemisphereLight) { o.color.copy(k.lin(PL.hemi[0])); o.intensity = PL.hemi[1]; } else if (o.isMesh && Math.abs(o.position.y + .17) < 1e-6 && tableTx) { o.material.map = tableTx; if (mapI === 1) { o.material.roughness = .34; o.material.metalness = .25; } o.material.needsUpdate = true; } else if (o.isMesh && o.geometry.parameters && o.geometry.parameters.width === 40) o.visible = false; }
    k.key.color.copy(k.lin(PL.key[0])); k.key.intensity = PL.key[1];
    /* 배경 그림: 카메라에 붙은 판(상보다 뒤 · 후드가 자연히 앞을 가림) */
    const planeOf = (cn, w, d, o) => { const tx = art.keep(new T.CanvasTexture(cn)); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter; const m = new T.Mesh(art.geo(new T.PlaneGeometry(w, d)), art.mt(new T.MeshBasicMaterial(Object.assign({ map: tx, toneMapped: false, fog: false }, o)))); return m; };
    { const [cn, q] = FXL.mk(852, 548, 1.5); PL.bg(q); BX_(q, 0, 110, 852, 438, LG(q, 110, 200, 'rgba(12,8,10,0)', 'rgba(12,8,10,.72)')); const hh = 2 * 13.2 * Math.tan(20 * Math.PI / 180), b = planeOf(cn, hh * 852 / 548, hh); b.position.z = -13.2; cam.add(b); scene.add(cam); }

    /* ---------- 접시 자리(주인 이름) · 상 위 소품 · 화력 전구 ---------- */
    const DIN = (TST && TST.staff ? [TST.staff].flat() : []).concat(shuffle(Object.keys(NAME))).filter((v, i, a) => a.indexOf(v) === i).slice(0, 4), diners = DIN.slice(0, N);
    const [pcv, pq] = FXL.mk(500, 410, 1), slotDone = [0, 0, 0, 0];
    const drawPlate = () => { const q = pq; q.clearRect(0, 0, 500, 410); q.strokeStyle = PL.rim; q.lineWidth = 7; RRc(q, 7, 7, 486, 396, 34); q.stroke(); q.fillStyle = PL.rim; for (const [x, y] of [[40, 40], [460, 40], [40, 370], [460, 370]]) { q.save(); q.translate(x, y); for (let i = 0; i < 4; i++) { q.rotate(1.5708); q.beginPath(); q.ellipse(0, -7, 4, 8, 0, 0, 7); q.fill(); } q.restore(); }
      for (let i = 0; i < N; i++) { const x = 250 + (i % 2 ? 124 : -124), y = 205 + (i > 1 ? 96 : -96), on = slotDone[i]; if (on) { const gr = q.createRadialGradient(x, y, 30, x, y, 116); gr.addColorStop(0, 'rgba(255,206,90,.85)'); gr.addColorStop(1, 'rgba(255,206,90,0)'); q.save(); q.beginPath(); q.ellipse(x, y, 116, 84, 0, 0, 7); q.clip(); q.fillStyle = gr; q.fillRect(x - 120, y - 90, 240, 180); q.restore(); }
        q.setLineDash(on ? [] : [13, 9]); q.strokeStyle = on ? '#e0a02a' : 'rgba(120,96,76,.6)'; q.lineWidth = 4; q.beginPath(); q.ellipse(x, y - 8, 100, 62, 0, 0, 7); q.stroke(); q.setLineDash([]); if (!on) KT(q, String(i + 1), x, y - 6, 54, 'rgba(120,96,76,.28)', 'center'); if (!on) KT(q, NAME[diners[i]], x, y + 83, 29, '#5c4636', 'center'); } };   /* 놓인 뒤의 이름은 고기 위 이름표(tagDraw) */
    const TAG1 = {}, tagOf = id => TAG1[id] || (TAG1[id] = (() => { const o = TXT(NAME[id], 13.5, '#5a2c0a'), w = o.w + 14, [cn, q] = FXL.mk(w + 4, 25, PR * 1.2); RRc(q, 2, 2, w, 20, 6); q.fillStyle = '#fffaf0'; q.fill(); q.lineWidth = 2; q.strokeStyle = '#5a2c0a'; q.stroke(); q.strokeStyle = '#2f9e57'; q.lineWidth = 3; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(8, 12); q.lineTo(12, 16); q.lineTo(18, 7); q.stroke(); TXD(q, o, 9 + w / 2, 12.5); return { cn, w: w + 4, h: 25 }; })());
    const tagDraw = g => { for (const m of meats) if (m.served && m.sl != null) { const [x, y] = pm(m), o = tagOf(diners[m.sl]); g.drawImage(o.cn, x - o.w / 2, y + 4, o.w, o.h); } };
    drawPlate(); const plateDeco = planeOf(pcv, 2.5, 2.05, { transparent: true, depthWrite: false }); plateDeco.material.toneMapped = true; plateDeco.rotation.x = -Math.PI / 2; plateDeco.position.set(0, .134, 0); plateDeco.renderOrder = 1; art.plate.add(plateDeco);
    const OUTL = '#2c1a12', sh = (q, f, s) => { if (f) { q.fillStyle = f; q.fill(); } q.lineWidth = s || 3.4; q.strokeStyle = OUTL; q.stroke(); };
    const PROP = {
      stew: q => { q.beginPath(); q.ellipse(64, 104, 46, 12, 0, 0, 7); sh(q, '#8a5a34'); q.beginPath(); q.moveTo(20, 58); q.quadraticCurveTo(24, 104, 64, 104); q.quadraticCurveTo(104, 104, 108, 58); sh(q, LG(q, 58, 104, '#4a4048', '#241e26')); for (const x of [12, 100]) { RRc(q, x, 58, 16, 11, 4); sh(q, '#3a323a'); } q.beginPath(); q.ellipse(64, 56, 45, 19, 0, 0, 7); sh(q, '#3a323a'); q.beginPath(); q.ellipse(64, 57, 37, 14, 0, 0, 7); q.fillStyle = '#c8501e'; q.fill(); for (const [x, y] of [[46, 53], [68, 50], [80, 59], [56, 62]]) { q.save(); q.translate(x, y); BX_(q, -7, -4, 14, 9, '#fff4dc'); BX_(q, -7, 2, 14, 3, '#e0c8a0'); q.restore(); } q.fillStyle = '#58a044'; for (const [x, y] of [[36, 58], [60, 56], [88, 53], [72, 66], [50, 46]]) { q.beginPath(); q.ellipse(x, y, 4, 2.4, .5, 0, 7); q.fill(); } },
      cider: q => { for (const [x, y, s] of [[44, 0, 1], [82, 12, .88]]) { q.save(); q.translate(x, y); q.scale(s, s); q.beginPath(); q.moveTo(-6, 14); q.lineTo(6, 14); q.lineTo(7, 38); q.quadraticCurveTo(17, 48, 17, 62); q.lineTo(17, 110); q.quadraticCurveTo(0, 118, -17, 110); q.lineTo(-17, 62); q.quadraticCurveTo(-17, 48, -7, 38); q.closePath(); sh(q, LG(q, 14, 114, '#7ee0a0', '#1f8a4c')); RRc(q, -15, 66, 30, 26, 3); q.fillStyle = '#fffaf0'; q.fill(); KT(q, '사이다', 0, 79, 10, '#1f7a44', 'center'); RRc(q, -8, 8, 16, 9, 3); sh(q, '#e8b23a', 2.6); q.fillStyle = 'rgba(255,255,255,.6)'; q.fillRect(-11, 50, 4, 14); q.restore(); } },
      oden: q => { q.beginPath(); q.moveTo(26, 56); q.lineTo(36, 114); q.quadraticCurveTo(64, 122, 92, 114); q.lineTo(102, 56); q.closePath(); sh(q, LG(q, 56, 116, '#fff4e0', '#e4c8a0')); BX_(q, 32, 78, 64, 14, '#e8432e'); KT(q, '어묵', 64, 85, 12, '#fff', 'center'); for (const [x, r] of [[44, -.16], [64, 0], [84, .16]]) { q.save(); q.translate(x, 60); q.rotate(r); BX_(q, -1.5, -54, 3, 60, '#d8a868'); for (const y of [-40, -24, -8]) { RRc(q, -9, y - 7, 18, 13, 5); sh(q, '#e8b878', 2.6); } q.restore(); } q.beginPath(); q.ellipse(64, 57, 38, 8, 0, 0, 3.15); sh(q, null, 3); },
      tea: q => { q.beginPath(); q.ellipse(62, 106, 48, 12, 0, 0, 7); sh(q, '#dfe8f2'); q.beginPath(); q.arc(100, 78, 14, -1.5, 1.7); q.lineWidth = 9; q.strokeStyle = OUTL; q.stroke(); q.lineWidth = 4; q.strokeStyle = '#6a9ad0'; q.stroke(); q.beginPath(); q.moveTo(24, 58); q.quadraticCurveTo(26, 104, 62, 104); q.quadraticCurveTo(98, 104, 100, 58); sh(q, LG(q, 58, 104, '#8ab8e8', '#4a7ab8')); q.beginPath(); q.ellipse(62, 58, 38, 13, 0, 0, 7); sh(q, '#dcecff'); q.beginPath(); q.ellipse(62, 60, 31, 9, 0, 0, 7); q.fillStyle = '#b8752e'; q.fill(); q.fillStyle = 'rgba(255,255,255,.5)'; q.beginPath(); q.ellipse(50, 57, 9, 3, 0, 0, 7); q.fill(); },
      plant: q => { q.lineCap = 'round'; for (const [a, l, c2] of [[-1.1, 46, '#3f8a58'], [-.6, 56, '#58a86c'], [-.1, 62, '#3f8a58'], [.45, 56, '#58a86c'], [1, 46, '#3f8a58']]) { q.save(); q.translate(64, 78); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(-13, -l * .6, 0, -l); q.quadraticCurveTo(13, -l * .6, 0, 0); sh(q, c2, 3); q.restore(); } q.beginPath(); q.moveTo(34, 72); q.lineTo(94, 72); q.lineTo(86, 114); q.quadraticCurveTo(64, 120, 42, 114); q.closePath(); sh(q, LG(q, 72, 116, '#e8f0f8', '#a8bcd4')); RRc(q, 30, 66, 68, 13, 4); sh(q, '#f6fbff'); },
      snowman: q => { q.beginPath(); q.arc(64, 88, 30, 0, 7); sh(q, LG(q, 58, 118, '#ffffff', '#c4d6ec')); q.beginPath(); q.arc(64, 48, 22, 0, 7); sh(q, LG(q, 26, 70, '#ffffff', '#d4e2f2')); q.fillStyle = OUTL; for (const [x, y, r] of [[56, 45, 2.8], [72, 45, 2.8], [64, 82, 2.6], [64, 94, 2.6]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.beginPath(); q.moveTo(64, 50); q.lineTo(82, 54); q.lineTo(64, 56); q.closePath(); sh(q, '#ff8a3a', 2); RRc(q, 42, 62, 44, 9, 4); sh(q, '#d8402c', 2.8); RRc(q, 76, 66, 10, 24, 3); sh(q, '#d8402c', 2.8); RRc(q, 44, 24, 40, 8, 3); sh(q, '#3a4a6a', 2.8); RRc(q, 50, 6, 28, 20, 3); sh(q, '#3a4a6a', 2.8); BX_(q, 51, 19, 26, 5, '#e8b23a'); },
      potato: q => { q.beginPath(); q.moveTo(14, 84); q.lineTo(114, 78); q.lineTo(102, 116); q.lineTo(26, 118); q.closePath(); sh(q, '#d8b888'); for (const [x, y, r] of [[44, 72, -.3], [82, 66, .25]]) { q.save(); q.translate(x, y); q.rotate(r); q.beginPath(); q.ellipse(0, 0, 32, 17, 0, 0, 7); sh(q, LG(q, -17, 17, '#a8486a', '#702a48')); q.beginPath(); q.ellipse(14, -3, 14, 11, 0, 0, 7); sh(q, '#ffd45a', 2.4); q.restore(); } BX_(q, 24, 92, 80, 7, '#c8433a'); },
      lantern: q => { GLW(q, 64, 72, 62, '255,206,110', .8); q.beginPath(); q.arc(64, 26, 17, 3.14, 6.29); q.lineWidth = 4; q.strokeStyle = OUTL; q.stroke(); RRc(q, 44, 26, 40, 14, 5); sh(q, '#3b5bbd'); RRc(q, 40, 40, 48, 56, 8); sh(q, LG(q, 40, 96, '#fff6cc', '#ffc85a')); q.strokeStyle = 'rgba(60,40,20,.55)'; q.lineWidth = 2.6; for (const x of [52, 64, 76]) { q.beginPath(); q.moveTo(x, 42); q.lineTo(x, 95); q.stroke(); } RRc(q, 34, 96, 60, 18, 6); sh(q, '#2c4594'); },
      melon: q => { for (const [x, y, r] of [[46, 74, -.25], [84, 82, .2]]) { q.save(); q.translate(x, y); q.rotate(r); q.beginPath(); q.moveTo(0, -48); q.lineTo(32, 24); q.quadraticCurveTo(0, 40, -32, 24); q.closePath(); sh(q, '#3f9a4c'); q.beginPath(); q.moveTo(0, -42); q.lineTo(27, 18); q.quadraticCurveTo(0, 31, -27, 18); q.closePath(); q.fillStyle = '#f4ffe4'; q.fill(); q.beginPath(); q.moveTo(0, -42); q.lineTo(24, 13); q.quadraticCurveTo(0, 24, -24, 13); q.closePath(); q.fillStyle = '#f0503e'; q.fill(); q.fillStyle = OUTL; for (const [a, b] of [[0, -12], [-9, 4], [9, 2], [0, 12]]) { q.beginPath(); q.ellipse(a, b, 1.8, 3, 0, 0, 7); q.fill(); } q.restore(); } } };
    const propAt = (n, x, z, s) => { const [cn, q] = FXL.mk(128, 128, 1.5); PROP[n](q); const tx = art.keep(new T.CanvasTexture(cn)); tx.encoding = T.sRGBEncoding; const sp = new T.Sprite(art.mt(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, fog: false }))); sp.scale.setScalar(s); sp.position.set(x, s * .4, z); scene.add(sp); k.ao(x, .004, z + .06, s * 1.15, s * .8, .5); return [x, s * .75, z]; };
    const PS = [['stew', 'cider'], ['oden', 'cider'], ['tea', 'plant'], ['potato', 'snowman'], ['melon', 'lantern']][mapI], hotP = propAt(PS[0], -2.44, 2.02, .82), sideP = propAt(PS[1], 3.62, -.62, 1.08);
    const NL = N * 2, lamps = Array.from({ length: NL }, (_, i) => { const a = (158 - i * 136 / (NL - 1)) * Math.PI / 180; return { x: Math.cos(a) * 2.32, z: Math.sin(a) * 2.32 }; });
    const lampM = new T.InstancedMesh(art.geo(new T.SphereGeometry(.062, 10, 6)), art.mt(new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })), NL), lampG = art.geo(new T.BufferGeometry()), lampC = new Float32Array(NL * 3); { const mx = new T.Matrix4(), c0 = new T.Color(0x3a2c28), ps = []; lamps.forEach((l, i) => { mx.makeTranslation(l.x, .09, l.z); lampM.setMatrixAt(i, mx); lampM.setColorAt(i, c0); ps.push(l.x, .12, l.z); }); lampG.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); lampG.setAttribute('color', new T.BufferAttribute(lampC, 3)); scene.add(lampM); }
    { const s0 = k.glow(0xffffff, .01, 0, 0, -1, 0), pt0 = new T.Points(lampG, art.mt(new T.PointsMaterial({ map: s0.material.map, size: .95, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }))); s0.visible = false; art.mt(s0.material); scene.add(pt0); }
    const [coalL, cgA, cgB, emb] = (() => { const o = art.grill.children; return [o.find(x => x.isPointLight), ...o.filter(x => x.isSprite), o.filter(x => x.isInstancedMesh)[1]]; })();

    /* ---------- 상 건너편 직원(전신 그림 그대로 · 상에 가려진 만큼만 안 보임) ---------- */
    const DX = N > 3 ? [3.42, 4.6, 5.72, -3.42] : [3.42, 4.6, 5.72], SHP = 150, folk = diners.map((id, i) => { const o = { id, x: DX[i], c: null, cx: 0, j: 0, jv: 0 }; staffParts(id, Math.round(SHP * PR), p => { const L0 = Math.min(p.u.x, p.l.x, p.r.x), w = Math.max(p.u.x + p.u.c.width, p.l.x + p.l.c.width, p.r.x + p.r.c.width) - L0, cn = document.createElement('canvas'); cn.width = w; cn.height = p.h + 2; const q = cn.getContext('2d'); for (const n of ['l', 'r', 'u']) q.drawImage(p[n].c, p[n].x - L0, p.h + p[n].y); o.c = cn; o.cx = -L0; }); return o; });
    const bossI = {}; for (const f of ['angry', 'shock', 'smug']) { bossI[f] = new Image(); bossI[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const talk = (i, s, life) => { const o = folk[i]; if (!o) return; const [cn, q] = FXL.mk(4, 4, PR); q.font = KF(12.5); const w = Math.ceil(q.measureText(s).width) + 20; cn.width = w * PR; cn.height = 34 * PR; q.scale(PR, PR); q.fillStyle = '#fffdf6'; q.strokeStyle = '#3b2418'; q.lineWidth = 2; q.beginPath(); q.roundRect(1.5, 8, w - 3, 23, 9); q.fill(); q.stroke(); q.beginPath(); q.moveTo(w / 2 - 6, 9); q.lineTo(w / 2, 1); q.lineTo(w / 2 + 6, 9); q.fill(); q.beginPath(); q.moveTo(w / 2 - 6, 8); q.lineTo(w / 2, 1); q.lineTo(w / 2 + 6, 8); q.stroke(); KT(q, s, w / 2, 20, 12.5, '#3b2418', 'center'); FS.bub = FS.bub.filter(b => Math.abs(b.i - i) > 1 && FS.bub.length < 3); FS.bub.push({ i, cn, w, t: 0, life: life || 1.7 }); };
    const hop = (i, v) => { const o = folk[i]; if (o && o.j <= 0) o.jv = v || 95; };

    /* ---------- 조작 순간 효과 ---------- */
    const pv = new T.Vector3(), pj = (x, y, z) => { pv.set(x, y, z).project(cam); return [(pv.x + 1) * 426, (1 - pv.y) * 274]; }, pm = m => { m.o.g.getWorldPosition(pv).project(cam); return [(pv.x + 1) * 426, (1 - pv.y) * 274]; };
    const FLM = [0, 1, 2].map(i => { const [cn, q] = FXL.mk(48, 72, 1.5); for (const [w, hh, v, a] of [[21, 66, '255,70,20', .55], [15, 50, '255,140,40', .8], [9, 34, '255,214,110', .9], [5, 20, '255,250,225', .95]]) { const bend = (i - 1) * 7; q.fillStyle = LG(q, 70 - hh, 70, `rgba(${v},0)`, `rgba(${v},${a})`, `rgba(${v},${a})`, `rgba(${v},0)`); q.beginPath(); q.moveTo(24, 70); q.bezierCurveTo(24 - w * 1.05, 68, 24 - w, 70 - hh * .5, 24 + bend, 70 - hh); q.bezierCurveTo(24 + w * .8, 70 - hh * .55, 24 + w * 1.05, 68, 24, 70); q.fill(); } return cn; });
    const flame = (x, y, n, w, hh, life, gap) => { for (let i = 0; i < n && FS.fl.length < 40; i++) FS.fl.push({ x: x + (n > 1 ? rA(-.5, .5) * w : 0) + rA(-3, 3), y: y + rA(-7, 6), h: hh * rA(.5, 1.25), t: -(gap || 0) * i - rA(0, .04), life: life * rA(.8, 1.2), v: Math.floor(Math.random() * 3), p: Math.random() * 9 }); };
    /* 김 · 연기: 가장자리까지 같은 색으로 옅어지는 조각(공통 연기는 밝은 색이 잿빛으로 보임) */
    const STM = [], HZ = {}, haze = v => HZ[v] || (HZ[v] = (() => { const [cn, q] = FXL.mk(40, 40), n = parseInt(v.slice(1), 16), c0 = `${n >> 16},${n >> 8 & 255},${n & 255}`; for (const [x, y, r, a] of [[20, 20, 20, .5], [14, 16, 11, .4], [26, 15, 11, .4], [23, 26, 11, .4]]) GLW(q, x, y, r, c0, a); return cn; })());
    const smoke = (x, y, n, col, o) => { for (let i = 0; i < n && STM.length < 110; i++) STM.push(Object.assign({ c: haze(col), t: 0, x: x + rA(-24, 24), y: y + rA(-10, 10), vx: rA(-14, 14), vy: rA(-70, -34), drag: .7, s: rA(9, 15), life: rA(.8, 1.4), a: .55 }, o)); };
    const steamDraw = (g, dt) => { for (let i = STM.length - 1; i >= 0; i--) { const p = STM[i]; p.t += dt; if (p.t >= p.life) { STM.splice(i, 1); continue; } const u = p.t / p.life, k1 = Math.max(0, 1 - p.drag * dt), s = p.s * (1 + u * 1.8) * 1.3; p.vx *= k1; p.vy *= k1; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = Math.min(1, (1 - u) * 1.8) * p.a; g.drawImage(p.c, p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1; };
    const TMK = (() => { const [cn, q] = FXL.mk(56, 34); for (const y of [9, 25]) { q.fillStyle = 'rgba(170,220,255,.35)'; q.beginPath(); q.roundRect(4, y - 5, 48, 10, 5); q.fill(); q.fillStyle = 'rgba(235,248,255,.95)'; q.beginPath(); q.roundRect(9, y - 2, 38, 4, 2); q.fill(); } return cn; })();
    /* 글자는 불판 바깥쪽에: 다른 고기의 반짝임을 가리지 않음 */
    const outer = m => { const a = Math.atan2(m.wz, m.wx), x = 425 + Math.cos(a) * 238, y = 268 + Math.sin(a) * 168; if (x > 540 && y > 236) return [634, 236];   /* 오른쪽 아래는 접시 이름을 덮지 않게 접시 위쪽으로 */ return [Math.max(238, Math.min(664, x)), Math.max(152, Math.min(452, y))]; };
    const fxClick = (m, a) => { const [x, y] = pm(m), B = m.f ? m.burn2 : m.burn; m.q = ((m.f ? m.p2 : m.p1) - 1) / Math.max(.01, B - 1); FXL.ring(x, y, 58, 'ice', 5, .32); FXL.burst(x, y, 8, { c: ['ice', 'white'], sp: 190, life: .3, g: 0, s: 2.4 }); FXL.flare(x, y, 64, 'ice', .22, .7); buzz(12, .25); };
    const fxBusy = m => { const [x, y] = pm(m); FXL.ring(x, y, 44, '200,200,210', 4, .3); popT('집게가 바빠요', ...outer(m), '#e8e4ee', 15, { life: .8, rise: 14 }); };
    const fxGrab = m => { if (FS.end >= 0) return; const [x, y] = pm(m); FS.marks.push({ x, y, t: 0 }); FXL.burst(x, y, 7, { c: ['white', 'orange'], sp: 150, life: .28, g: 300, s: 2 }); };
    const fxLift = (m, a) => { if (FS.end >= 0) return; const [x, y] = pm(m), kk = 1 + FS.heat * .5; if (a === 'flip') { flame(x, y + 22, 9, 70, 50 * kk, .42, .016); FXL.burst(x, y + 8, 10 + FS.hits * 2, { c: ['orange', 'gold'], ang: -1.57, spread: .8, sp: 230, life: .55, g: 330, s: 2.4 }); noise(.3, 'lowpass', 500, .09, 1, 0, 1500); }
      else { smoke(x, y, 7, '#fff6ea', { a: .6 }); FXL.ring(x, y, 66, 'gold', 5, .5); FXL.flare(x, y, 80, 'gold', .3, .6); noise(.35, 'highpass', 2200, .06); m.tr = 1; } };
    const fxTurn = m => { if (FS.end >= 0) return; const [x, y] = pj(m.wx, GY, m.wz); FS.kick = 1; flame(x, y + 20, 13, 86, 66 + FS.heat * 34, .46, .014); FXL.flare(x, y, 120 + FS.heat * 60, 'orange', .34, .85); };
    const lampUp = () => { const L1 = lamps[FS.hits - 1]; if (!L1) return; lampM.setColorAt(FS.hits - 1, new T.Color(0xffc070)); lampM.instanceColor.needsUpdate = true; lampC.set([1, .56, .2], (FS.hits - 1) * 3); lampG.attributes.color.needsUpdate = true; const [x, y] = pj(L1.x, .1, L1.z); FXL.ring(x, y, 30, 'orange', 4, .45); FXL.burst(x, y, 7, { c: 'orange', sp: 110, life: .4, g: 60, s: 2.2 }); };
    const grade = m => m.q < .2 ? '칼타이밍!' : m.q > .72 ? '아슬아슬!' : '';
    const fxDone = (m, a, j) => { if (FS.end >= 0) return; FS.hits++; FS.kick = 1; lampUp(); const n = FS.hits; for (let i = 0; i < Math.min(n, 5); i++) tone(520 * Math.pow(2, (n * 2 + i * 4) / 12), .06, 'triangle', .02, .05 + i * .045);
      if (a === 'flip') { const [x, y] = pm(m), [ox, oy] = outer(m); FXL.ring(x, y, 78, 'orange', 7, .42); FXL.flare(x, y, 96, 'orange', .3); FXL.burst(x, y + 4, 14 + n * 2, { c: ['orange', 'white', 'gold'], sp: 210 + n * 10, lift: 70, life: .5, g: 420, s: 2.6 }); FXL.burst(x, y, 6, { k: 'ink', c: ['#ffe2a8', '#fff4d4'], sp: 150, lift: 90, g: 520, life: .5, s: 1.9 }); flame(x, y + 24, 4, 80, 26 + FS.heat * 22, .32, .02); smoke(x, y - 6, 4, '#f4ece2', { a: .4 });
        popT('치익!', ox, oy, '#ffb25a', 27 + Math.min(7, n), { life: .85, rise: 22 }); const g1 = grade(m), s1 = (n > 1 ? n + '연속' : '') + (g1 ? (n > 1 ? ' · ' : '') + g1 : ''); if (s1) popT(s1, Math.max(ox, 200 + s1.length * 6.6), oy + 25, '#fff1d0', 15, { life: .95, rise: 22 }); if (Math.random() < .5) talk(Math.floor(Math.random() * N), any(['오, 잘 굽는다!', '소리 좋다~', '침 고인다…', '굽기 달인인데요?']), 1.4); }
      else { m.tr = 0; m.sl = j.slot; const [x, y] = pm(m); slotDone[j.slot] = 1; drawPlate(); plateDeco.material.map.needsUpdate = true; FXL.flare(x, y, 150, 'gold', .5); FXL.ring(x, y, 92, 'gold', 8, .5); FXL.ring(x, y, 60, 'white', 4, .35); FXL.burst(x, y, 12 + n, { k: 'star', c: ['gold', 'white'], sp: 170 + n * 8, g: 90, lift: 40, life: .9, s: 9 }); FXL.burst(x, y, 14, { c: ['gold', 'white'], sp: 240, life: .5, g: 200 }); smoke(x, y - 10, 4, '#fffaf0', { a: .45 });
        const px = Math.max(640, Math.min(764, x)); popT('접시 완성!', px, y - 70, '#9cf0b0', 23, { life: 1, rise: 20 }); const g1 = grade(m), s1 = n + '연속' + (g1 ? ' · ' + g1 : ''); popT(s1, px, y - 46, '#fff1d0', 15, { life: 1, rise: 20 });
        hop(j.slot, 120); talk(j.slot, any(['잘 먹겠습니다!', '와, 내 고기다!', '완벽해요!', '이 냄새 좀 봐요~']), 1.9); const f = folk[j.slot]; if (f) { const [a1, b1] = pj(f.x, 0, -4.28); FXL.burst(a1, b1 - 66, 6, { k: 'star', c: 'pink', sp: 90, g: -20, life: .8, s: 7 }); } } };

    /* ---------- 끝 장면 ---------- */
    const face = (q, f, x, y, s, nm) => { BX_(q, x - 3, y - 3, s + 6, s + 24, '#2a1a12'); BX_(q, x, y, s, s, '#dfe6f4'); const im = bossI[f]; if (im.complete && im.naturalWidth) { q.imageSmoothingQuality = 'high'; q.drawImage(im, x, y, s, s); } KT(q, nm, x + s / 2, y + s + 10, 12, '#ffe2ac', 'center'); };
    const person = (q, id, x, y, hp, sc) => { staffParts(id, Math.round(hp * sc), p => { q.save(); q.setTransform(1, 0, 0, 1, 0, 0); for (const n of ['l', 'r', 'u']) q.drawImage(p[n].c, Math.round(x * sc) + p[n].x, Math.round(y * sc) + p[n].y); q.restore(); }); };
    const SPD = c.speed || 1, BR = { x: 22, w: 328, y: 226 };
    const failCard = (why, m) => { const [cn, q] = FXL.mk(372, 312, Math.max(1.5, PR)), sc = Math.max(1.5, PR), AC = { early: ['#c2487a', '#ffe4ee'], raw: ['#2f6fb8', '#e2f0ff'], burnt: ['#7a1f14', '#f8e2d8'], time: ['#2c3c6e', '#e4e9fa'] }[why]; q.fillStyle = 'rgba(0,0,0,.4)'; RRc(q, 6, 8, 366, 304, 14); q.fill(); RRc(q, 2, 2, 364, 302, 14); q.fillStyle = '#fffaf0'; q.fill(); q.save(); q.clip(); BX_(q, 0, 0, 372, 44, AC[0]); BX_(q, 0, 40, 372, 4, 'rgba(0,0,0,.25)'); BX_(q, 0, 116 + 28, 372, 170, AC[1]); q.restore(); q.lineWidth = 4; q.strokeStyle = '#2a1a12'; RRc(q, 2, 2, 364, 302, 14); q.stroke();
      KT(q, FAIL[why][0], 184, 23, 20, '#fff', 'center'); face(q, why === 'time' ? 'shock' : 'angry', 18, 56, 62, '지부장');
      const L2 = { early: ['막내야, 아직 분홍색이잖아!', '반짝일 때 뒤집어야지.'], raw: ['속이 아직 빨갛잖아!', '한 번 더 반짝이면 건져야지.'], burnt: ['고기가 숯이 됐잖아!', '반짝이면 바로 집어야지.'], time: ['벌써 문 닫을 시간이라고?', '고기가 아직 남았는데…'] }[why]; q.fillStyle = '#fff'; q.strokeStyle = '#2a1a12'; q.lineWidth = 2; RRc(q, 94, 58, 204, 50, 10); q.fill(); q.stroke(); q.beginPath(); q.moveTo(95, 76); q.lineTo(86, 83); q.lineTo(95, 90); q.fill(); q.stroke(); BX_(q, 94, 77.5, 3, 11, '#fff'); KT(q, L2[0], 104, 73, 13, '#3b2418'); KT(q, L2[1], 104, 93, 13, '#3b2418');
      person(q, diners[Math.min(N - 1, served)], 332, 142, 88, sc); q.fillStyle = 'rgba(60,30,10,.3)'; BX_(q, 304, 142, 56, 2, 'rgba(60,30,10,.35)');
      if (why === 'time') { KT(q, '고기 네 점의 상태'.replace('네', N > 3 ? '네' : '세'), 184, 164, 14, '#2c3c6e', 'center'); meats.forEach((a, i) => { const w = 344 / N, x = 14 + w * (i + .5), y = 208, s = a.served ? 2 : a.f ? 1 : 0; q.fillStyle = 'rgba(0,0,0,.18)'; q.beginPath(); q.ellipse(x, y + 8, 30, 15, 0, 0, 7); q.fill(); q.beginPath(); q.ellipse(x, y, 30, 18, 0, 0, 7); sh(q, ['#c8404c', '#c87a4a', '#8a4a22'][s], 3); q.strokeStyle = s ? 'rgba(50,20,8,.6)' : 'rgba(255,230,220,.8)'; q.lineWidth = 3; for (const d of [-10, 0, 10]) { q.beginPath(); q.moveTo(x + d - 6, y + 7); q.lineTo(x + d + 6, y - 7); q.stroke(); } KT(q, a.kind, x, y + 34, 13, '#2a1a12', 'center'); KT(q, ['첫 면 굽는 중', '한 번 뒤집음', '접시 완성'][s], x, y + 52, 11.5, ['#b8302a', '#a86a14', '#2a7a44'][s], 'center'); }); KT(q, '반짝일 때 바로 누르면 시간이 넉넉해요', 184, 284, 13, '#2c3c6e', 'center'); return cn; }
      /* 단면 */
      const x0 = 22, y0 = 154, w0 = 128, h0 = 40, R0 = () => RRc(q, x0, y0, w0, h0, 13); q.save(); R0(); q.clip(); const f1 = m.f; BX_(q, x0, y0, w0, h0, why === 'burnt' ? '#5a3a2c' : LG(q, y0, y0 + h0, '#d85060', '#e87884', '#d85060')); if (f1) { BX_(q, x0, y0, w0, 9, '#8a4a22'); BX_(q, x0, y0 + 9, w0, 4, '#d88a5a'); } if (why === 'burnt') { BX_(q, x0, y0 + 19, w0, 21, '#17100c'); q.fillStyle = '#ff6a2a'; for (let i = 0; i < 9; i++) q.fillRect(x0 + 6 + i * 13.5, y0 + 32 + (i % 3) * 2, 5, 2); } else { BX_(q, x0, y0 + h0 - 6, w0, 6, '#e8a88a'); q.strokeStyle = 'rgba(255,240,235,.75)'; q.lineWidth = 2.5; for (let i = 0; i < 6; i++) { q.beginPath(); q.moveTo(x0 + 12 + i * 20, y0 + 16); q.quadraticCurveTo(x0 + 18 + i * 20, y0 + 22, x0 + 10 + i * 20, y0 + 29); q.stroke(); } } q.restore(); R0(); q.lineWidth = 3; q.strokeStyle = '#2a1a12'; q.stroke();
      KT(q, `${m.kind} · ${m.f ? '둘째 면' : '첫 면'}`, 162, 163, 14, '#2a1a12'); KT(q, why === 'burnt' ? '아랫면이 새까맣게 탔어요' : why === 'raw' ? '속이 아직 빨간 생고기예요' : '아랫면이 아직 분홍색이에요', 162, 184, 13, AC[0]);
      /* 익힘 막대 */
      const B = m.f ? m.burn2 : m.burn, mx = B + (B - 1) * .42, X = p => BR.x + p / mx * BR.w; m.bar = { mx, B }; q.save(); RRc(q, BR.x, BR.y, BR.w, 20, 7); q.clip(); BX_(q, BR.x, BR.y, X(1) - BR.x, 20, '#f0a0a0'); BX_(q, X(1), BR.y, X(B) - X(1), 20, LG(q, BR.y, BR.y + 20, '#ffe07a', '#f0a828')); BX_(q, X(B), BR.y, 400, 20, '#2c1c16'); q.restore(); RRc(q, BR.x, BR.y, BR.w, 20, 7); q.lineWidth = 2.6; q.strokeStyle = '#2a1a12'; q.stroke(); for (const p of [1, B]) BX_(q, X(p) - 1, BR.y, 2.4, 20, '#2a1a12'); const by = BR.y + 10; KT(q, '덜 익음', (BR.x + X(1)) / 2, by, 12, '#7a2430', 'center'); KT(q, '노릇 구간', (X(1) + X(B)) / 2, by, 12, '#5a3400', 'center'); KT(q, '탐', (X(B) + BR.x + BR.w) / 2, by, 12, '#ffb090', 'center'); return cn; };
    const winCard = () => { const sc = Math.max(1.5, PR), [cn, q] = FXL.mk(396, 326, sc); q.fillStyle = 'rgba(0,0,0,.4)'; RRc(q, 6, 8, 390, 318, 8); q.fill(); RRc(q, 2, 2, 386, 316, 8); q.fillStyle = '#fffdf6'; q.fill(); q.lineWidth = 3; q.strokeStyle = '#3a2618'; q.stroke(); KT(q, '완벽하게 구웠습니다!', 195, 25, 22, '#b8402f', 'center');
      q.save(); q.beginPath(); q.rect(14, 46, 362, 182); q.clip(); q.save(); q.translate(14, 46); q.scale(1.32, 1.32); q.translate(mapI === 2 ? -6 : 0, 0); PL.bg(q); q.restore(); BX_(q, 14, 168, 362, 60, LG(q, 168, 228, '#6a4630', '#4a2e1e')); BX_(q, 14, 168, 362, 2, 'rgba(255,220,170,.5)'); GLW(q, 195, 228, 220, '255,206,120', .35); q.restore(); const lay = DIN.slice(0, 4), gap = 84; lay.forEach((id, i) => { const x = 195 + (i - 1.5) * gap; q.fillStyle = 'rgba(0,0,0,.35)'; q.beginPath(); q.ellipse(x, 219, 27, 6, 0, 0, 7); q.fill(); person(q, id, x, 220, 148, sc); }); q.lineWidth = 3; q.strokeStyle = '#3a2618'; q.strokeRect(14, 46, 362, 182);
      q.save(); q.translate(0, 0); face(q, 'smug', 20, 240, 50, '지부장'); q.restore(); KT(q, `오늘의 회식 · ${PL.name}`, 86, 250, 14, '#8a6a4a'); KT(q, `고기 ${N}점, 전부 노릇노릇!`, 86, 272, 15.5, '#3a2618'); KT(q, '“역시 고기는 막내지!”', 86, 295, 14.5, '#2f7a4c'); return cn; };
    const MUGC = (() => { const [cn, q] = FXL.mk(92, 112); q.lineJoin = 'round'; q.strokeStyle = '#3a2418'; q.lineWidth = 10; RRc(q, 56, 42, 28, 42, 12); q.stroke(); q.strokeStyle = '#eaf4fa'; q.lineWidth = 5; q.stroke(); const gr = q.createLinearGradient(8, 0, 66, 0); gr.addColorStop(0, '#ffc94a'); gr.addColorStop(.4, '#ffe690'); gr.addColorStop(1, '#e8941c'); RRc(q, 8, 24, 58, 80, 8); q.fillStyle = gr; q.fill(); q.strokeStyle = '#3a2418'; q.lineWidth = 4; q.stroke(); q.fillStyle = 'rgba(255,255,255,.5)'; for (const x of [18, 33, 48]) { RRc(q, x, 40, 7, 54, 3); q.fill(); } q.fillStyle = '#fffdf4'; q.beginPath(); for (const [x, y, r] of [[14, 22, 10], [28, 15, 12], [44, 17, 11], [58, 23, 10]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, 7); } q.rect(6, 22, 62, 10); q.fill(); return cn; })();
    const SHUT = () => { const [cn, q] = FXL.mk(852, 214, PR); for (let y = 0; y < 190; y += 19) { BX_(q, 0, y, 852, 19, LG(q, y, y + 19, '#aab4c8', '#7c88a2', '#5c6782')); BX_(q, 0, y + 17, 852, 2, '#3a4460'); } BX_(q, 0, 190, 852, 18, '#4a546e'); BX_(q, 0, 190, 852, 3, '#c8d2e6'); BX_(q, 0, 208, 852, 6, 'rgba(0,0,0,.35)'); RRc(q, 372, 193, 108, 12, 5); q.fillStyle = '#20283c'; q.fill(); RRc(q, 60, 58, 250, 82, 10); q.fillStyle = '#fff6e0'; q.fill(); q.lineWidth = 5; q.strokeStyle = '#b8302a'; q.stroke(); KT(q, '영업 종료', 185, 100, 42, '#b8302a', 'center'); return cn; };
    const setLast = (st, why) => { FS.why = why; window.__grillLast = { st, map: mapI, why, t: +FS.t.toFixed(2), relax: c.relax }; };
    const fxEnd = (win, why, m) => { FS.end = 0; FS.won = win; FS.kind = why; FS.m = m; FS.bub.length = 0; fcv.classList.add('gbk-fin'); FXL.clear(); FS.fl.length = POP.length = STM.length = 0; for (const e of [top, mis, guide]) { e.style.transition = 'opacity .25s'; e.style.opacity = 0; }
      FS.c0 = cam.position.clone(); if (win) { FS.card = winCard(); FS.look = new T.Vector3(1.28, .1, 1.0); FS.p0 = Object.assign({}, pose); { const [x, y] = pj(3.3, .1, 1.45); FXL.flare(x, y, 240, 'gold', .6); FXL.ring(x, y, 170, 'gold', 9, .55); FXL.burst(x, y, 26, { k: 'star', c: ['gold', 'white'], sp: 260, g: 40, life: 1.1, s: 10 }); } FS.cam = FS.look.clone().add(new T.Vector3(0, 5.75, 4.85)); FXL.confetti(426, 70, 80, 760); setLast('won', '완벽하게 구웠습니다!'); buzz([30, 40, 30], .4); return; }
      FS.card = failCard(why, m || meats[0]); setLast('fail', FAIL[why][0] + '\n' + FAIL[why][1]); buzz([50, 40, 80], .5);
      if (why === 'time') { FS.shut = SHUT(); noise(1, 'bandpass', 400, .14, 1.5, .1, 180); tone(90, .3, 'square', .05, .62); return; }
      FS.look = new T.Vector3(m.wx + 1.45, .15, m.wz + .1); FS.cam = FS.look.clone().add(new T.Vector3(0, 5.3, 4.5)); const [x, y] = pm(m);
      if (why === 'burnt') { for (const f of m.o.faces) f.mat.color.setScalar(.2); flame(x, y + 24, 12, 104, 96, .9, .03); FXL.flare(x, y, 210, 'red', .6); FXL.ring(x, y, 130, 'red', 9, .5); for (let i = 0; i < 16; i++) smoke(x + rA(-26, 26), y - 12, 1, '#0d0a0a', { s: rA(11, 19), life: rA(1.1, 1.9), a: .6, vx: rA(-22, 22), vy: rA(-120, -50) }); FXL.burst(x, y, 16, { k: 'chip', c: ['#1a1210', '#3a2a24', '#0c0808'], sp: 200, lift: 120, g: 380, life: 1.3, s: 3 }); }
      else if (why === 'raw') { FXL.flare(x, y, 170, 'blue', .5); FXL.ring(x, y, 120, 'ice', 8, .5); FXL.ring(x, y, 74, 'blue', 5, .7); for (let i = 0; i < 12; i++) smoke(x + rA(-34, 34), y + rA(-8, 14), 1, '#cfeaff', { s: rA(9, 16), life: rA(1, 1.8), a: .42, vx: rA(-16, 16), vy: rA(-78, -30) }); FXL.burst(x, y, 12, { k: 'snow', c: 'ice', sp: 130, g: 40, life: 1.3, s: 6 }); tone(1800, .5, 'sine', .03); tone(1350, .6, 'sine', .03, .08); }
      else { FXL.flare(x, y, 150, 'pink', .45); FXL.ring(x, y, 110, 'pink', 8, .5); FXL.burst(x, y, 20, { k: 'ink', c: ['#ff8aa4', '#e8506a', '#ffd0d8'], sp: 230, lift: 110, g: 560, life: .9, s: 3.4 }); tone(300, .08, 'square', .06); tone(190, .16, 'square', .05, .08); } };
    const keepShot = () => { try { k.render(); fg.save(); fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalCompositeOperation = 'destination-over'; fg.drawImage(k.R.domElement, 0, 0, fcv.width, fcv.height); fg.restore(); } catch (e) {} };

    /* ---------- 떠다니는 것(불판 위는 비움) ---------- */
    const inGrill = (x, y) => { const a = (x - 425) / 205, b = (y - 272) / 158; return a * a + b * b < 1; }, KA = ['wood', 'neon', 'rain', 'snow', 'roof'][mapI];
    for (let i = 0; i < { wood: 16, neon: 18, rain: 34, snow: 34, roof: 14 }[KA]; i++) FS.amb.push({ x: rA(0, 852), y: rA(0, 548), s: rA(.6, 1.3), p: rA(0, 6.3), c: any(['pink', 'blue', 'violet']) });
    const FLK = (() => { const [cn, q] = FXL.mk(16, 16); const gr = q.createRadialGradient(8, 8, 0, 8, 8, 7.5); gr.addColorStop(0, '#fff'); gr.addColorStop(.55, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(215,232,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 16, 16); return cn; })(), DRP = (() => { const [cn, q] = FXL.mk(4, 26); q.fillStyle = LG(q, 0, 26, 'rgba(220,238,255,0)', 'rgba(230,244,255,.85)'); q.fillRect(1, 0, 1.6, 26); return cn; })();
    const PILE = KA === 'snow' ? (() => { const [cn, q] = FXL.mk(852, 26, PR); for (const [a, b] of [[98, 300], [552, 806]]) { q.beginPath(); q.moveTo(a, 20); for (let x = a; x <= b; x += 4) q.lineTo(x, 9 + Math.sin(x * .09) * 3 + Math.sin(x * .23) * 2); q.lineTo(b, 20); q.quadraticCurveTo((a + b) / 2, 26, a, 20); q.fillStyle = LG(q, 4, 24, '#ffffff', '#bcd2ec'); q.fill(); } return cn; })() : null;
    const ambient = dt => { const g = fg, topH = pj(0, 0, -4.28)[1];
      if (KA === 'rain') { for (const a of FS.amb) { a.y += 330 * a.s * dt; if (a.y > 76) { a.y = -rA(0, 40); a.x = Math.random() < .55 ? rA(0, 292) : rA(560, 852); } if (topH > 60 && a.y < topH - 34 && (a.x < 292 || a.x > 560)) { g.globalAlpha = .75; g.drawImage(DRP, a.x, a.y, 4, 22 * a.s); } } g.globalAlpha = 1; FS.thun = (FS.thun == null ? rA(3, 6) : FS.thun) - dt; if (FS.thun < 0) { FS.thun = rA(7, 11); FS.bolt = 1; noise(1.2, 'lowpass', 170, .05, 1, .25); } FS.bolt = Math.max(0, (FS.bolt || 0) - dt * 3); if (FS.bolt > 0 && topH > 60) { g.globalAlpha = FS.bolt * .5; g.fillStyle = '#dcecff'; g.fillRect(0, 0, 292, topH - 12); g.fillRect(560, 0, 292, topH - 12); g.globalAlpha = 1; } }
      else if (KA === 'neon') { g.globalCompositeOperation = 'lighter'; const f1 = Math.sin(FS.t * 31) * Math.sin(FS.t * 2.3) > .55 ? .25 : 1; FXL.spr(g, 'glow', 'pink', 62, topH - 41, 58, .34 * f1); FXL.spr(g, 'glow', 'blue', 142, topH - 41, 58, .28 + .1 * Math.sin(FS.t * 3)); for (let i = 0; i < 5; i++) FXL.spr(g, 'glow', i % 2 ? 'blue' : 'pink', 606 + ((FS.t * 70 + i * 50) % 246), topH - (i % 2 ? 46 : 54), 13, .7); g.globalCompositeOperation = 'source-over'; } };
    const floaters = dt => { const g = fg; if (KA === 'rain') return; if (KA !== 'snow') g.globalCompositeOperation = 'lighter'; else g.globalAlpha = .85; for (const a of FS.amb) { a.p += dt; if (KA === 'snow') { a.y += 46 * a.s * dt; a.x += Math.sin(a.p * 1.1) * 14 * dt; if (a.y > 556) { a.y = -8; a.x = rA(0, 852); } if (inGrill(a.x, a.y)) continue; const s = 2.6 + a.s * 2.6; g.drawImage(FLK, a.x - s, a.y - s, s * 2, s * 2); }
        else { a.y -= (KA === 'roof' ? 6 : 10) * a.s * dt; a.x += Math.sin(a.p * .7 + a.s * 9) * 9 * dt; if (a.y < -8) { a.y = 552; a.x = rA(0, 852); } if (inGrill(a.x, a.y)) continue; const w = .5 + .5 * Math.sin(a.p * (KA === 'roof' ? 2.6 : 1.5)); FXL.spr(g, 'glow', KA === 'neon' ? a.c : KA === 'roof' ? 'green' : 'white', a.x, a.y, KA === 'neon' ? 6 + a.s * 6 : 3 + a.s * 3, (KA === 'neon' ? .5 : .55) * w); } } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };

    /* ---------- 매 프레임(실제 시계) ---------- */
    const fxHeat = () => { FS.heat += (FS.hits / (N * 2) - FS.heat) * .06; FS.kick = Math.max(0, FS.kick - .045); const H1 = FS.heat, K1 = FS.kick; if (FS.end >= 0 && FS.m) { const F1 = FS.m, r1 = F1.ring.material; for (const m of meats) if (m !== F1) m.ring.visible = false; if (!FS.rg) { FS.rg = 1; r1.blending = T.NormalBlending; r1.needsUpdate = true; } r1.color.setRGB(.84, .035, .02); if (FS.kind === 'burnt') F1.o.sideMat.color.setRGB(.03, .02, .016); }
      if (FS.kind === 'time' && FS.end > 0) { const d = Math.max(.12, 1 - FS.end); coalL.intensity *= d; emb.material.color.multiplyScalar(d); return; } coalL.intensity *= 1 + H1 * .4 + K1 * .5; cgA.material.opacity = Math.min(1, cgA.material.opacity * (1 + H1 * .55 + K1 * .5)); cgA.scale.setScalar(5.2 * (1 + K1 * .1)); const e = emb.material.color; e.g = Math.min(1, e.g * (1 + H1 * .75 + K1 * .3)); e.b = Math.min(1, e.b * (1 + H1 * 1.7)); };
    const camEnd = () => { if (FS.end < 0 || !FS.cam) return; const u = Math.max(0, Math.min(1, (FS.end - (FS.won ? .1 : .26)) / .7)), e = u * u * (3 - 2 * u); if (!e) return; if (FS.won) applyPose(mix(FS.p0, REST, e, .6)); cam.position.lerpVectors(FS.c0, FS.cam, e); cam.lookAt(FS.lk = (FS.lk || new T.Vector3()).lerpVectors(LOOK, FS.look, e)); };
    const fxDraw = () => { const now = performance.now(), dt = Math.min(.1, Math.max(0, (now - FS.last) / 1000)); FS.last = now; FS.t += dt; if (FS.end >= 0) FS.end += dt; const g = fg, E1 = FS.end; g.clearRect(0, 0, 852, 548);
      const ez = E1 < 0 || FS.kind === 'time' ? 1 : Math.max(0, 1 - E1 / .4);
      if (ez > 0) { ambient(dt); g.globalAlpha = ez; for (const o of folk) { if (!o.c) continue; o.j += o.jv * dt; o.jv -= 520 * dt; if (o.j <= 0) { o.j = 0; o.jv = 0; } const [x, yb] = pj(o.x, 0, -4.28), top0 = yb - 84 - Math.round(o.j), vis = Math.min(o.c.height, Math.round((yb - top0) * PR)); if (vis > 4) { const X = Math.round(x * PR) - o.cx, Y = Math.round(top0 * PR); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(o.c, 0, 0, o.c.width, vis, X, Y, o.c.width, vis); g.setTransform(PR, 0, 0, PR, 0, 0); } } if (PILE) g.drawImage(PILE, 0, pj(0, 0, -4.28)[1] - 12, 852, 26); g.globalAlpha = 1; }
      floaters(dt);
      /* 숯불 불티 · 가장자리 불길 · 고기 기름: 고기 상태와 상관없이 같은 빈도 */
      FS.emb -= dt; if (FS.emb <= 0 && E1 < 0) { FS.emb = .13 - FS.heat * .07; const a = rA(0, 6.28), d = rA(.3, 1.8), [x, y] = pj(Math.cos(a) * d, .4, Math.sin(a) * d); FXL.put({ k: 'glow', c: 'orange', x, y, vx: rA(-12, 12), vy: rA(-90, -40), sway: 22, r: a, s: rA(2, 4.2), life: rA(.9, 1.7), a: .9 }); if (Math.random() < .3 + FS.heat * .5) { const b = rA(0, 6.28), [fx, fy] = pj(Math.cos(b) * 1.74, .5, Math.sin(b) * 1.74); flame(fx, fy + 5, 1, 0, 15 + FS.heat * 22, .5); } }
      if (state === 'PLAYING') for (const m of meats) { if (m.served || m.held || m.claimed) continue; m.oz = (m.oz == null ? rA(.2, 1) : m.oz) - dt; if (m.oz <= 0) { m.oz = rA(.45, 1); const [x, y] = pm(m), a = rA(0, 6.28); FXL.burst(x + Math.cos(a) * 42, y + 6 + Math.sin(a) * 24, 3, { c: ['orange', 'white'], ang: -1.57, spread: .9, sp: 120, life: .34, g: 420, s: 1.7 }); } } for (const m of meats) if (m.tr && m.held) { const [x, y] = pm(m); FXL.put({ k: 'glow', c: 'gold', x: x + rA(-16, 16), y: y + rA(-6, 10), vy: 14, s: rA(5, 9), life: .45, a: .7 }); if (Math.random() < .5) smoke(x, y - 8, 1, '#fffaf0', { a: .35, s: 8 }); }
      for (let i = FS.marks.length - 1; i >= 0; i--) { const m = FS.marks[i]; m.t += dt; const u = m.t / .38; if (u >= 1) { FS.marks.splice(i, 1); continue; } g.globalCompositeOperation = 'lighter'; g.globalAlpha = 1 - u; const s = 1.25 - .25 * Math.min(1, u * 4); g.drawImage(TMK, m.x - 28 * s, m.y - 17 * s, 56 * s, 34 * s); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (FS.fl.length) { g.globalCompositeOperation = 'lighter'; for (let i = FS.fl.length - 1; i >= 0; i--) { const p = FS.fl[i]; p.t += dt; if (p.t < 0) continue; const u = p.t / p.life; if (u >= 1) { FS.fl.splice(i, 1); continue; } const hh = p.h * (.35 + .75 * Math.sin(Math.PI * Math.pow(u, .6))), w = hh * .62 * (1 + .12 * Math.sin(p.t * 30 + p.p)); g.globalAlpha = Math.min(1, (1 - u) * 2) * .82; g.drawImage(FLM[(p.v + Math.floor(p.t * 14)) % 3], p.x - w / 2 + Math.sin(p.t * 18 + p.p) * 2, p.y - hh, w, hh); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (E1 >= 0) endUnder(g, E1, dt);
      if (Math.random() < dt * 5) { const [x, y] = pj(...hotP); if (E1 < 0 && mapI < 4) smoke(x, y, 1, '#fffaf2', { x: x + rA(-8, 8), y: y - 2, vx: rA(-4, 4), vy: rA(-26, -14), s: rA(4, 7), life: 1.2, a: .42 }); }
      steamDraw(g, dt); FXL.step(dt); FXL.draw(g); tagDraw(g);
      for (let i = FS.bub.length - 1; i >= 0; i--) { const b = FS.bub[i], o = folk[b.i]; b.t += dt; if (b.t >= b.life || E1 >= 0) { FS.bub.splice(i, 1); continue; } const [x, y] = pj(o.x, 0, -4.28), u = Math.min(1, b.t / .12), X = Math.max(b.w / 2 + 194, Math.min(848 - b.w / 2, x)); g.globalAlpha = Math.min(1, (b.life - b.t) * 5); g.drawImage(b.cn, X - b.w / 2, y + 4 + (1 - u) * 8, b.w, 34); g.globalAlpha = 1; }
      if (E1 >= 0) endOver(g, E1, dt); popDraw(g, dt); };
    const endUnder = (g, t1, dt) => { if (FS.won) { const [x, y] = pj(3.3, .1, 1.45); FXL.rays(g, x, y, 330, 'gold', Math.min(.55, t1 * .9), FS.t * .4); g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', x, y, 210, .28 + .08 * Math.sin(FS.t * 5)); g.globalCompositeOperation = 'source-over'; return; }
      const m = FS.m; if (m) { const [x, y] = pm(m), o = FS.at || [x, y]; FS.at = [x, y]; for (const p of FXL.P) { p.x += x - o[0]; p.y += y - o[1]; } for (const p of FS.fl) { p.x += x - o[0]; p.y += y - o[1]; } for (const p of STM) { p.x += x - o[0]; p.y += y - o[1]; } }   /* 카메라가 다가가는 동안 연기 · 불꽃이 고기를 따라감 */
      if (FS.kind === 'burnt') { FXL.edge(g, '60,8,2', Math.min(.85, t1 * 1.6)); FS.sm = (FS.sm || 0) - dt; const [x, y] = pm(m); if (FS.sm < 0) { FS.sm = .07; smoke(x + rA(-18, 18), y - 18, 1, '#0d0a0a', { s: rA(13, 20), life: 1.5, a: .62, vx: rA(-14, 14), vy: rA(-110, -70) }); flame(x, y + 22, 2, 80, 62, .5); if (Math.random() < .5) FXL.put({ k: 'chip', c: any(['#2a2220', '#4a3e3a', '#141010']), x: x + rA(-50, 50), y: y - rA(20, 60), vx: rA(-26, 26), vy: rA(-40, -8), g: 46, sway: 26, vr: 4, s: rA(1.6, 3), life: 1.6 }); } }
      else if (FS.kind === 'raw') { FXL.edge(g, '40,110,200', Math.min(.8, t1 * 1.6)); FS.sm = (FS.sm || 0) - dt; const [x, y] = pm(m); if (FS.sm < 0) { FS.sm = .09; smoke(x + rA(-30, 30), y + 6, 1, '#cfeaff', { s: rA(8, 14), life: 1.5, a: .42, vx: rA(-12, 12), vy: rA(-70, -40) }); } }
      else if (FS.kind === 'early') { FXL.edge(g, '190,50,110', Math.min(.6, t1 * 1.4)); FS.sm = (FS.sm || 0) - dt; const [x, y] = pm(m); if (FS.sm < 0 && t1 < 1.6) { FS.sm = .16; FXL.put({ k: 'ink', c: any(['#ff8aa4', '#e8506a']), x: x + rA(-46, 46), y: y + rA(6, 28), vx: rA(-16, 16), vy: rA(-60, -20), g: 320, s: rA(1.8, 3), life: .7 }); } } };
    const slide = u => 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3);
    const endOver = (g, t1, dt) => {
      if (FS.won) { const u = slide((t1 - .22) / .42); g.drawImage(FS.card, 14 - (1 - u) * 430, 18, 396, 326); if (t1 > .85) { if (!FS.st1) { FS.st1 = 1; tone(110, .12, 'square', .07); noise(.1, 'lowpass', 700, .14); FXL.ring(352, 292, 66, 'red', 5, .35); } const z = 1 + .7 * Math.max(0, 1 - (t1 - .85) / .12); g.save(); g.translate(354, 292); g.rotate(-.16); g.scale(z, z); g.lineWidth = 4; g.strokeStyle = '#c8302a'; g.fillStyle = 'rgba(255,253,246,.9)'; RRc(g, -36, -20, 72, 40, 7); g.fill(); g.stroke(); TXD(g, TXT('합격', 24, '#c8302a'), 0, 1); g.restore(); }
        const v = Math.min(1, Math.max(0, (t1 - .4) / .3)), gap = 210 * (1 - v * v) + (t1 > .7 ? Math.sin(Math.min(1, (t1 - .7) / .3) * 3.14) * 9 : 0), my = 410; g.drawImage(MUGC, 204 + gap * .5, my, 92, 112); g.save(); g.translate(210 - gap * .5, my); g.scale(-1, 1); g.drawImage(MUGC, -8, 0, 92, 112); g.restore(); if (t1 > .7 && !FS.ck) { FS.ck = 1; tone(2093, .25, 'sine', .05); tone(2637, .3, 'sine', .04, .03); FXL.ring(208, my + 26, 76, 'gold', 6, .45); FXL.flare(208, my + 26, 100, 'white', .3); FXL.burst(208, my + 18, 20, { k: 'ink', c: ['#fffdf4', '#ffe08a'], ang: -1.57, spread: .9, sp: 230, g: 560, life: .8, s: 4 }); popT('짠!', 322, my + 30, '#ffe28a', 34, { life: 1.6, rise: 8 }); }
        if (t1 > FS.next && t1 < 2.1) { FS.next += .36; FXL.firework(rA(470, 810), rA(60, 150), any(['gold', 'green', 'pink', 'blue'])); if (t1 > 1) FXL.confetti(rA(460, 780), 20, 12, 300, 20); } return; }
      if (FS.kind === 'time') { const u = Math.min(1, t1 / .65), y = -214 + 214 * u * u - (u >= 1 ? Math.abs(Math.sin(Math.min(1, (t1 - .65) / .3) * 3.14)) * 9 : 0); g.globalAlpha = Math.min(.45, t1 * .7); g.fillStyle = '#060a1c'; g.fillRect(0, 0, 852, 548); g.globalAlpha = 1; g.drawImage(FS.shut, 0, y, 852, 214); if (u >= 1 && !FS.st1) { FS.st1 = 1; tone(70, .2, 'square', .08); for (let i = 0; i < 22; i++) smoke(20 + i * 38, 214, 1, '#d8d2ca', { vx: rA(-40, 40), vy: rA(-20, 50), life: .8 }); } }
      const u = slide((t1 - .3) / .38), cx = (FS.kind === 'time' ? 420 : 466) + (1 - u) * 430, cy = FS.kind === 'time' ? 224 : 118; g.drawImage(FS.card, cx, cy, 372, 312); if (FS.kind === 'time' || t1 < .7) return; const m = FS.m, b = m.bar, p = Math.min(m.f ? m.p2 : m.p1, b.B), v = slide((t1 - .7) / .45), X = q => cx + BR.x + q / b.mx * BR.w, x = X(p * v), y = cy + BR.y;
      g.fillStyle = '#d8302a'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x - 8, y - 11); g.lineTo(x + 8, y - 11); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8302a'; g.fillRect(x - 1.5, y, 3, 20);
      if (v >= 1) { if (!FS.st1) { FS.st1 = 1; tone(FS.kind === 'burnt' ? 160 : 420, .14, 'square', .05); FXL.ring(x, y + 10, 34, 'red', 4, .35); } const r = m.f ? m.rate2 : m.rate1, s = FS.kind === 'burnt' ? `노릇해진 뒤 ${((b.B - 1) / r / SPD).toFixed(1)}초 넘게 방치!` : `${Math.max(.1, (1 - p) / r / SPD).toFixed(1)}초 더 기다렸어야 해요`, X1 = X(1); if (FS.kind !== 'burnt') { g.strokeStyle = '#d8302a'; g.lineWidth = 2.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x, y + 27); g.lineTo(X1, y + 27); g.stroke(); g.setLineDash([]); g.beginPath(); g.moveTo(X1 + 3, y + 27); g.lineTo(X1 - 7, y + 22); g.lineTo(X1 - 7, y + 32); g.fill(); } const z = 1 + .35 * Math.max(0, 1 - (t1 - 1.15) / .14); g.save(); g.translate(cx + 184, y + 52); g.scale(z, z); TXD(g, TXT(s, 18, FS.kind === 'burnt' ? '#a8281a' : FS.kind === 'raw' ? '#1f5a9e' : '#a82f62'), 0, 0); g.restore(); }
      const [mx, my] = pm(m); g.strokeStyle = '#fff'; g.lineWidth = 3; g.setLineDash([9, 7]); g.lineDashOffset = -FS.t * 30; g.beginPath(); g.moveTo(cx - 4, cy + 174); g.lineTo(mx + 78, my); g.stroke(); g.setLineDash([]); if (FS.kind === 'early' && t1 < 1.9) TXD(g, TXT('쩍!', 32, '#ff9ab8', 1), mx - 6, my - 78); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(mx, my, 78 + Math.sin(FS.t * 8) * 3, 54 + Math.sin(FS.t * 8) * 2, 0, 0, 7); g.stroke(); };
    c.after(1500, () => { if (state === 'PLAYING') talk(Math.floor(Math.random() * N), PL.q, 2); });

    /* ---------- 집게 자세 · 동작 ---------- */
    const L = 1.9, REST = { x: 1.15, y: .07, z: 2.1, yaw: -.5, pitch: .06, roll: 0, u: .03, d: .03 };
    const pose = Object.assign({}, REST);
    const applyPose = p => {
      art.tong.position.set(p.x, p.y, p.z); art.tong.rotation.set(0, p.yaw, 0); art.tPitch.rotation.z = p.pitch; art.tRoll.rotation.x = p.roll;
      art.jawU.rotation.z = -p.u; art.jawD.rotation.z = p.d;
      const hx = Math.cos(p.yaw) * Math.cos(p.pitch) * L * .5, hz = -Math.sin(p.yaw) * Math.cos(p.pitch) * L * .5;
      art.tongShadow.position.set(p.x + hx, .02, p.z + hz); art.tongShadow.rotation.z = p.yaw; art.tongShadow.material.opacity = Math.max(.08, .38 - p.y * .18);
    };
    applyPose(pose);
    const lerpA = (a, b, e) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * e; };
    const mix = (a, b, e, arc) => ({ x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e + (arc || 0) * Math.sin(Math.PI * e), z: a.z + (b.z - a.z) * e, yaw: lerpA(a.yaw, b.yaw, e), pitch: a.pitch + (b.pitch - a.pitch) * e, roll: a.roll + (b.roll - a.roll) * e, u: a.u + (b.u - a.u) * e, d: a.d + (b.d - a.d) * e });
    const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const workPose = (m, o) => { const hx = m.wx * .45, hz = 1, l = Math.hypot(hx, hz), yaw = Math.atan2(-hz / l, hx / l); return Object.assign({ x: m.wx, y: GY + m.o.H / 2, z: m.wz, yaw, pitch: .38, roll: 0, u: .06, d: .02 }, o); };
    const TONG = { approach: 'APPROACHING', open: 'OPENING', grab: 'GRABBING', lift: 'LIFTING', turn: 'FLIPPING', down: 'PLACING', carry: 'SERVING', over: 'SERVING', release: 'RELEASING', settle: 'RELEASING', ret: 'RETURNING' };
    let job = null, queue = null, served = 0, state = 'PLAYING', hover = null, t = 0;
    const slotUsed = [false, false, false, false];
    function startJob(m, from) {
      const act = m.act, ph = act === 'flip' ? D.FLIP : D.SERVE, order = Object.keys(ph);
      const W = workPose(m), th = Math.atan((m.o.H / 2 + .008) / L);
      job = { m, act, order, ph, i: 0, u: 0, from: Object.assign({}, from || pose), W, th, hd: new T.Vector3(Math.cos(W.yaw), 0, -Math.sin(W.yaw)) };
      if (act === 'serve') { const si = slotUsed.indexOf(false); slotUsed[si] = true; job.slot = si; }
      m.held = true; enter(job);
    }
    function enter(j) {
      const name = j.order[j.i], m = j.m, g = m.o.g; j.u = 0; j.a = Object.assign({}, pose);
      if (name === 'approach') { seeA('A02_approach'); }
      if (name === 'open') { snd('open'); seeA('A03_open'); }
      if (name === 'grab') { seeA('A04_grab'); fxGrab(m); }
      if (name === 'lift') { art.grip.updateMatrixWorld(true); art.grip.attach(g); snd('grab'); seeA('A05_lift'); for (let i = 0; i < 4; i++) art.emit('oil', m.wx + (Math.random() - .5) * .5, GY + .05, m.wz + (Math.random() - .5) * .4); art.emit('steam', m.wx, GY + .3, m.wz); fxLift(m, j.act); }
      if (name === 'turn') { snd('flip'); seeA('A06_turn'); fxTurn(m); }
      if (name === 'down') { seeA('A07_down'); j.q0 = g.quaternion.clone(); j.p0 = g.position.clone();
        /* 목표(월드): 뒤집기 = 집게 축(수평)으로 180° 돈 평평한 자세 · 접시 = 지금 앞뒤 그대로 평평하게 */
        if (j.act === 'flip') { q1.setFromAxisAngle(j.hd, Math.PI); g.getWorldQuaternion(q2); j.tq = q1.multiply(new T.Quaternion().setFromAxisAngle(UP, m.wyaw)).clone(); if (m.f) j.tq.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI)); j.tp = new T.Vector3(m.wx, GY + m.o.H / 2, m.wz); }
        else { const s = art.SLOT[j.slot]; s.updateMatrixWorld(true); j.tp = s.getWorldPosition(new T.Vector3()); j.tp.y += m.o.H / 2; const yw = art.plate.rotation.y + (Math.random() - .5) * .16; j.tq = new T.Quaternion().setFromAxisAngle(UP, yw); if (m.f) j.tq.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI)); } }
      if (name === 'carry') { seeA('A10_carry'); }
      if (name === 'release') { snd('open'); seeA('A08_release');
        scene.attach(g); g.position.copy(j.tp); g.quaternion.copy(j.tq);
        if (j.act === 'flip') { m.f = 1; m.held = false; m.claimed = false; m.seenReady = 0; m.warned = 0; snd('land'); snd('flipOk'); fxDone(m, 'flip', j); for (let i = 0; i < 5; i++) art.emit('steam', m.wx + (Math.random() - .5) * .6, GY + .2, m.wz + (Math.random() - .5) * .4); art.emit('flare', m.wx, .35, m.wz); }
        else { m.served = true; m.held = false; m.claimed = false; served++; cntS.textContent = served; cnt.classList.remove('bump'); void cnt.offsetWidth; cnt.classList.add('bump'); snd('plate'); snd('serveOk'); fxDone(m, 'serve', j);
          for (let i = 0; i < 4; i++) art.emit('spark', j.tp.x + (Math.random() - .5) * .5, j.tp.y + .2, j.tp.z + (Math.random() - .5) * .5); } }
      if (name === 'settle') { seeA('A11_settle'); }
      if (name === 'ret') { seeA('A09_return'); if (queue) { /* 대기 중인 고기가 있으면 돌아가지 않고 바로 다음 고기로 */ const nx = queue; queue = null; job = null; if (served >= N) return; startJob(nx, pose); return; } }
    }
    function stepJob(dt) {
      const j = job; if (!j) return;
      const name = j.order[j.i], dur = j.ph[name], m = j.m; j.u = Math.min(1, j.u + dt / dur); const e = ease(j.u);
      const W = j.W;
      if (name === 'approach') Object.assign(pose, mix(j.a, W, e, .7 * (1 - Math.min(1, Math.hypot(j.a.x - W.x, j.a.z - W.z) < .3))));
      else if (name === 'open') Object.assign(pose, mix(j.a, Object.assign({}, W, { u: .17, d: .05 }), e));
      else if (name === 'grab') Object.assign(pose, mix(j.a, Object.assign({}, W, { u: j.th, d: j.th }), e));
      else if (name === 'lift') Object.assign(pose, mix(j.a, Object.assign({}, j.a, { y: W.y + .9, pitch: .12 }), e));
      else if (name === 'turn') Object.assign(pose, mix(j.a, Object.assign({}, j.a, { roll: Math.PI }), e, .12));
      else if (name === 'carry') { const s = art.SLOT[j.slot]; s.updateMatrixWorld(true); s.getWorldPosition(v3); Object.assign(pose, mix(j.a, Object.assign({}, j.a, { x: v3.x, y: v3.y + 1.25, z: v3.z, yaw: -.25, pitch: .22 }), e, .25)); }
      else if (name === 'over') { const s = art.SLOT[j.slot]; s.getWorldPosition(v3); Object.assign(pose, mix(j.a, Object.assign({}, j.a, { y: v3.y + m.o.H / 2 + .3 }), e)); }
      else if (name === 'down') {
        const tgt = j.act === 'flip' ? Object.assign({}, j.a, { y: W.y, pitch: .38 }) : Object.assign({}, j.a, { y: j.tp.y, pitch: .3 });
        Object.assign(pose, mix(j.a, tgt, e));
        applyPose(pose); art.tong.updateMatrixWorld(true);
        /* 고기: 집게에 붙은 채로, 마지막에 정확한 목표 자세가 되도록 로컬 자세를 맞춤(끝에서 튐 없음) */
        const g = m.o.g, inv = new T.Matrix4().copy(art.grip.matrixWorld).invert(), lp = j.tp.clone().applyMatrix4(inv), gq = art.grip.getWorldQuaternion(new T.Quaternion()).invert(), lq = gq.multiply(j.tq);
        g.position.lerpVectors(j.p0, lp, e); g.quaternion.copy(j.q0).slerp(lq, e);
      }
      else if (name === 'release') Object.assign(pose, mix(j.a, Object.assign({}, j.a, { u: .14, d: .06, y: j.a.y + .05 }), e));
      else if (name === 'settle') { const g = m.o.g; g.scale.y = 1 - Math.sin(Math.PI * j.u) * .12; }
      else if (name === 'ret') Object.assign(pose, mix(j.a, Object.assign({}, REST, { roll: j.a.roll > 1 ? Math.PI * 2 : 0 }), e, .5));
      applyPose(pose);
      if (j.u >= 1) {
        if (name === 'settle') m.o.g.scale.y = 1;
        if (name === 'ret') { pose.roll = 0; applyPose(pose); job = null; if (queue) { const nx = queue; queue = null; startJob(nx); } return; }
        j.i++; if (j.i >= j.order.length) { job = null; return; } enter(j);
        if (state !== 'PLAYING' && j.order[j.i - 1] === 'release' && served >= N) return;
      }
    }
    const tongState = () => job ? TONG[job.order[job.i]] : 'IDLE';

    /* ---------- 클릭 ---------- */
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    const pickAt = (ev) => { const r = k.R.domElement.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
      const live = meats.filter(m => !m.served && !m.held && !m.claimed).map(m => m.o.hit); const hit = ray.intersectObjects(live, false)[0]; return hit ? meats.find(m => m.o.hit === hit.object) : null; };
    function act(m) {
      if (state !== 'PLAYING' || c.over || !m || m.served) return 'ignored';
      if (m.claimed || m.held) return 'dup';                                   // 같은 고기 두 번(이미 집게가 처리 중)
      if (job && queue) { snd('busy'); fxBusy(m); return 'full'; }                        // 대기열은 1개까지
      const j = D.judge(m);
      if (!j.ok) { failWith(j.why, m); return 'fail:' + j.why; }
      fxClick(m, j.act); m.claimed = true; m.act = j.act;
      if (!job) startJob(m); else queue = m;
      snd('close');
      return j.act;
    }
    c.on(k.R.domElement, 'pointerdown', ev => { if (ev.button > 0) return; const m = pickAt(ev); if (m) { ev.preventDefault(); act(m); } else if (state === 'PLAYING') { const [x, y] = [(ndc.x + 1) * 426, (1 - ndc.y) * 274]; FXL.burst(x, y, 4, { c: 'orange', sp: 90, life: .3, g: 200, s: 1.8 }); FXL.ring(x, y, 16, '230,210,190', 2, .25); } });
    c.on(k.R.domElement, 'pointermove', ev => { const m = pickAt(ev); hover = m; root.classList.toggle('hov', !!m); });

    /* ---------- 실패 · 성공 ---------- */
    const FAIL = {
      early: ['고기를 너무 일찍 뒤집었습니다!', '반짝일 때(아랫면이 노릇할 때) 뒤집어야 합니다.', '🥩'],
      raw: ['아직 덜 익었습니다!', '뒤집은 면도 반짝일 때까지 기다려야 합니다.', '🥩'],
      burnt: ['고기가 타버렸습니다!', '반짝이면 바로 집어야 합니다.', '🔥'],
      time: ['시간 안에 못 구웠습니다!', '반짝이면 바로 눌러야 시간 안에 다 굽습니다.', '⏰'] };
    function failWith(why, m) {
      if (state !== 'PLAYING') return; state = 'FAIL'; c.pause(true); queue = null; guide.textContent = '실패!'; guide.className = 'gb-guide hot';
      const [a, b, ic] = FAIL[why] || FAIL.burnt; seeA('A20_fail');
      snd(why === 'burnt' ? 'burn' : 'fail'); if (why !== 'burnt') snd('fail');
      if (m) { m.failRed = 1; for (let i = 0; i < (why === 'burnt' ? 14 : 5); i++) art.emit(why === 'burnt' ? 'smoke' : 'steam', m.wx + (Math.random() - .5) * .6, GY + .2, m.wz + (Math.random() - .5) * .5, { dark: why === 'burnt' }); }
      root.classList.add('shk'); fxEnd(false, why, m);
      c.after(TST && TST.fast ? 200 : 2650, () => { keepShot(); c.fail(a + '\n' + b); });
    }
    function winNow() {
      state = 'WIN'; c.pause(true); seeA('A19_win'); snd('win'); guide.textContent = '회식 미션 성공!'; guide.className = 'gb-guide serve';
      art.plate.updateMatrixWorld(true); const pp = art.plate.getWorldPosition(new T.Vector3());
      for (let i = 0; i < 16; i++) art.emit('spark', pp.x + (Math.random() - .5) * 1.8, .4 + Math.random() * .6, pp.z + (Math.random() - .5) * 1.8);
      fxEnd(true, 'win', null);
      c.after(TST && TST.fast ? 200 : 2750, () => { keepShot(); c.win(); });
    }

    /* ---------- 매 프레임 ---------- */
    const GOLD = new T.Color(0xffd35a), GREEN = new T.Color(0x7fe08f), RED = new T.Color(0xff5a3c), WHITE = new T.Color(0xffffff), BLUE = new T.Color(0x9fd0ff);
    let lastGuide = '', fpsT = [], warnAny = false;
    c.frame(dt => {
      t += dt;
      if (intro < 1) { intro = Math.min(1, intro + dt / .9); const e = ease(intro); cam.position.lerpVectors(CAM0, CAM1, e); cam.lookAt(LOOK); }
      camEnd();
      if (state === 'PLAYING' && served < N && c.limit - c.elapsed() <= 60) failWith('time', null);   /* 어차피 끝난 판(접시에 놓고도 .14초가 더 걸림) → 영업 종료 장면 */
      /* 조리: 아랫면만, 들려 있거나 대기 중이면 멈춤 */
      let cooking = 0, hot = 0, readyN = 0, serveN = 0;
      if (state === 'PLAYING') for (const m of meats) {
        if (m.served || m.held || m.claimed) continue;
        if (!m.f) m.p1 += m.rate1 * dt; else m.p2 += m.rate2 * dt;
        if (D.stateOf(m) === 'BURNT') { failWith('burnt', m); break; }
      }
      for (const m of meats) {
        const st = D.stateOf(m), o = m.o;
        art.paintFace(o.faces[0], o.rawC, m.p1, m.burn); art.paintFace(o.faces[1], o.rawC, m.p2, m.burn2);
        const avg = Math.min(1, (Math.min(m.p1, 1.2) + Math.min(m.p2, 1.2)) / 2.1);
        o.sideMat.color.copy(o.raw).lerp(o.side, avg); if (st === 'OVERCOOKED' || st === 'BURNT') o.sideMat.color.multiplyScalar(.7);
        if (!m.held && !m.served) { const s = 1 - avg * .06; o.g.scale.set(s, o.g.scale.y, s); }
        /* 외곽선 · 아이콘 · 반짝임 */
        const rm = m.ring.material; let ro = 0, col = GOLD;
        const live = !m.served && !m.held;
        if (live && m.claimed) { ro = .45; col = BLUE; }
        else if (live && (st === 'READY_TO_FLIP' || st === 'READY_TO_SERVE')) { ro = .55 + .35 * Math.sin(t * 8); col = st === 'READY_TO_FLIP' ? GOLD : GREEN; if (st === 'READY_TO_FLIP') readyN++; else serveN++; }
        else if (live && st === 'OVERCOOKED') { ro = .6 + .4 * Math.sin(t * 16); col = RED; hot++; }
        else if (live && m === hover) { ro = .25; col = WHITE; }
        if (m.failRed) { ro = .9; col = RED; }
        rm.opacity = ro; rm.color.copy(col); m.ring.visible = ro > .01; m.ring.position.set(o.g.position.x, GY + .005, o.g.position.z); if (!m.held) m.ring.quaternion.copy(o.g.quaternion);   /* 뒤집힌 고기는 윤곽도 뒤집힘 */
        const ic = m.icon; ic.visible = live && !m.claimed && (st === 'READY_TO_FLIP' || st === 'READY_TO_SERVE' || st === 'OVERCOOKED') && state === 'PLAYING';
        if (ic.visible) { const want = st === 'READY_TO_FLIP' ? art.ICON.flip : st === 'READY_TO_SERVE' ? art.ICON.check : art.ICON.warn; if (ic.material.map !== want) { ic.material.map = want; ic.material.needsUpdate = true; }
          ic.position.set(o.g.position.x, GY + .95 + Math.sin(t * 5 + m.idx) * .06, o.g.position.z); ic.scale.setScalar(.42 + (st === 'OVERCOOKED' ? Math.sin(t * 16) * .05 : 0)); }
        if (live && !m.claimed) {
          if (st === 'READY_TO_FLIP' || st === 'READY_TO_SERVE') { if (!m.seenReady) { m.seenReady = 1; snd('ready'); seeA(st === 'READY_TO_FLIP' ? 'A12_sparkle' : 'A13_serveGlow'); }
            m.sparkT -= dt; if (m.sparkT <= 0) { m.sparkT = .22; const a = Math.random() * 6.28; art.emit('spark', o.g.position.x + Math.cos(a) * .35, GY + .16, o.g.position.z + Math.sin(a) * .25); } }
          if (st === 'OVERCOOKED' && !m.warned) { m.warned = 1; snd('warn'); seeA('A14_overcook'); }
          /* 김 · 연기 · 기름: 익는 정도와 상태에 따라 */
          m.emT -= dt; if (m.emT <= 0 && state === 'PLAYING') { const p = m.f ? m.p2 : m.p1; m.emT = st === 'OVERCOOKED' ? .18 : .55 - Math.min(.3, p * .25);
            const x = o.g.position.x + (Math.random() - .5) * .6, z = o.g.position.z + (Math.random() - .5) * .45;
            if (st === 'OVERCOOKED') { art.emit('smoke', x, GY + .2, z, { dark: true }); seeA('A15_smoke'); } else art.emit(p > .5 ? 'smoke' : 'steam', x, GY + .2, z); seeA('A16_steam');
            if (Math.random() < .35) { art.emit('oil', x, GY - .02, z); seeA('A17_oil'); } }
          cooking++;
        }
        if (gauge) { const u = gauge.children[m.idx + 1].querySelector('u'), p = m.served ? 1 : (m.f ? m.p2 : m.p1); u.style.width = Math.min(100, p * 100) + '%'; u.className = st === 'OVERCOOKED' ? 'hot' : p >= 1 ? 'ok' : ''; }
      }
      seeA('A18_coal');
      art.update(dt, cooking / Math.max(1, N)); fxHeat();
      stepJob(dt);
      if (state === 'PLAYING' && served >= N && !job) winNow();
      else if (state === 'PLAYING' && served >= N && job && job.order[job.i] === 'ret') { job = null; applyPose(pose); winNow(); }
      /* 안내 문구 */
      const gtxt = hot ? '타기 직전! 빨간 고기부터 바로 집기!' : readyN ? '반짝이는 고기를 눌러 뒤집기!' : serveN ? '다 익었다! 눌러서 접시로!' : queue ? '집게가 다음 고기를 집으러 갑니다' : job ? '집게가 움직이는 중…' : '고기가 익는 중… 반짝이면 누르기';
      if (gtxt !== lastGuide && state === 'PLAYING') { lastGuide = gtxt; guide.textContent = gtxt; guide.className = 'gb-guide' + (hot ? ' hot' : readyN ? ' go' : serveN ? ' serve' : ''); }
      warnAny = hot > 0;
      setLoop(gSiz, .02 * cooking + .045 * hot); setLoop(gRoom, .012); setLoop(gFan, .008);
      k.render(); fxDraw();
      if (fpsT.length < 600) fpsT.push(dt);
    });
    k.render();

    /* ---------- 검사 창구 ---------- */
    const hook = {
      st: () => ({ st: state === 'PLAYING' ? 'play' : state === 'WIN' ? 'won' : 'fail', t: +FS.t.toFixed(2), endT: Math.max(0, FS.end), ready: true, map: mapI, served, hits: FS.hits, left: c.limit - c.elapsed(), parts: FXL.P.length, staff: diners }),
      info: () => ({ state, diff: dk, seed: G.seed, n: N, served, tong: tongState(), queue: queue ? queue.id : null, limit: c.limit, speed: c.speed, warn: warnAny, slots: slotUsed.slice(), props: art.props.length,
        meats: meats.map(m => ({ id: m.id, kind: m.kind, p1: +m.p1.toFixed(3), p2: +m.p2.toFixed(3), f: m.f, st: D.stateOf(m), served: m.served, claimed: m.claimed, held: m.held, burn: +m.burn.toFixed(3), burn2: +m.burn2.toFixed(3), x: m.wx, z: m.wz, sc: scr(m.o.g.position), wy: +m.o.g.position.y.toFixed(3), up: +new T.Vector3(0, 1, 0).applyQuaternion(m.o.g.getWorldQuaternion(new T.Quaternion())).y.toFixed(3) })),
        cov, tongPos: [+pose.x.toFixed(2), +pose.y.toFixed(2), +pose.z.toFixed(2), +pose.roll.toFixed(2)], grip: art.grip.children.length }),
      act: i => act(meats[i]),
      pos: i => scr(meats[i].o.g.position),
      setP: (i, p1, p2) => { const m = meats[i]; if (p1 != null) m.p1 = p1; if (p2 != null) m.p2 = p2; },
      frames: () => fpsT.slice() };
    if (window.__toegun) { window.__toegun.grill = hook; c.cleanup(() => { if (window.__toegun.grill === hook) delete window.__toegun.grill; }); }
  } });
