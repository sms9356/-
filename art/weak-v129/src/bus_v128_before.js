add({ id: 'bus', name: '퇴근 버스', cmd: '집에 가는 버스 번호를 외웠다가 그 버스만 타라', hint: '번호는 처음에만 보여 줍니다 · 맞는 버스가 서 있을 때 클릭 · 터치 · 스페이스 · Enter · 다른 버스를 타거나 놓치면 실패', boss: '버스 타고 가나? 번호는 알고?', time: BUS_CONFIG.TIME_LIMIT, need: BUS_CONFIG.NEED_SECONDS, lv: 2, icon: '🚍',
  setup(root, c) {
    /* v4.8 remaster: Blender로 만든 시내버스 15종(차체 · 차 안 · 문짝 · 바퀴 레이어)을 도트로 줄여 야경 5종 · 정류장 10종 · 날씨 5종 위에서 움직임.
       번호 외우기(2.6초) → 버스가 오른쪽에서 감속해 들어와 문을 열고(탈 수 있는 시간 1.25초 · 완화 1.7초 그대로) → 문 닫고 출발.
       노선 번호는 bus.no를 LED 도트로 그때그때 그림. 정답 버스도 모양 · 색 · 정차 시간 · 효과가 다른 버스와 똑같음 */
    if (!document.getElementById('bs-css')) document.head.append(h('style', { id: 'bs-css' }, BUS_CSS));
    const C = BUS_CONFIG, IMG = BUS_IMG, MT = BUS_META, AW = 426, AH = 274, GROUND = 228, STOP_X = 122, FEET = 205, HERO_X = 90, STOP_AX = 26, STOP_AY = 199;
    const AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    if (!BUS_BAG.length) { BUS_BAG = shuffle(Object.keys(IMG.bg)); if (BUS_BAG[0] === BUS_LAST_BG) BUS_BAG.push(BUS_BAG.shift()); }
    const bgId = C.RANDOM_BACKGROUND ? BUS_BAG.shift() : 'downtown'; BUS_LAST_BG = bgId;
    const stopId = C.RANDOM_BUS_STOP ? pick(BUS_STOP_FOR[bgId]) : 'STOP_01', weather = C.RANDOM_WEATHER ? pick(BUS_WEATHER_FOR[bgId]) : 'clear';
    const stopName = stopId === 'STOP_06' ? '지력상사 앞' : stopId === 'STOP_10' ? '지력상사 통근' : pick(BUS_NAMES.stopName);
    const PLAN = busPlan(c.relax), tgt = PLAN.tgt, list = PLAN.list, BGM = MT.bg[bgId], SM = MT.stop[stopId];
    root.classList.add('bs-root');

    /* ---------- 화면 · DOM ---------- */
    const cv = h('canvas', { class: 'bs-cv', width: AW * 3, height: AH * 3 }), g = cv.getContext('2d');
    const memCv = h('canvas', { width: 116, height: 40 });
    const bar = h('b'), card = h('div', { class: 'bs-card' }, h('div', { class: 'bs-ct' }, h('i'), '집에 가는 버스 번호'), memCv, h('div', { class: 'bs-bar' }, bar));
    const chip = h('div', { class: 'bs-chip' }, h('span', { class: 'bs-q' }, '?'), h('span', null, '몇 번이었더라?'));
    const tmB = h('b', null, '00:30'), tm = h('div', { class: 'bs-tm' }, h('i', { class: 'bs-watch' }), tmB);
    root.append(cv, card, chip, tm);
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { bus: {} }; c.pause(true);
    const need = [load(IMG.bg[bgId]).then(i => IM.scene = i), load(IMG.stop[stopId]).then(i => IM.stop = i)];
    /* 이번 판에 나올 차(최대 5대)만 풀어 둠 */
    list.forEach(b => { if (IM.bus[b.modelId]) return; const o = IM.bus[b.modelId] = {}; ['body', 'inside', 'doors', 'wheel'].forEach(k => need.push(load(IMG.bus[b.modelId][k]).then(i => o[k] = i))); });

    /* ---------- 소리(전용 · 공통 음소거 따름) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const loopNoise = (type, f, q) => { if (opt.muted || !actx) return null; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = 0;
      s.connect(fl).connect(gn).connect(out()); s.start(); const L = { s, gn, fl }; loops.add(L); return L; } catch (e) { return null; } };
    const engineOn = el => { if (!C.ENABLE_ENGINE_SOUND || opt.muted || !actx) return null; try {
      const o = actx.createOscillator(), o2 = actx.createOscillator(), fl = actx.createBiquadFilter(), gn = actx.createGain();
      o.type = el ? 'sine' : 'sawtooth'; o2.type = el ? 'triangle' : 'square'; o.frequency.value = el ? 420 : 46; o2.frequency.value = el ? 845 : 23; fl.type = 'lowpass'; fl.frequency.value = el ? 1800 : 240; gn.gain.value = 0;
      o.connect(fl); o2.connect(fl); fl.connect(gn).connect(out()); o.start(); o2.start(); const L = { o, o2, gn, fl, el, s: { stop: () => { o.stop(); o2.stop(); } } }; loops.add(L); return L; } catch (e) { return null; } };
    const lset = (L, v, t = .1) => { if (!L) return; try { L.gn.gain.setTargetAtTime(v, actx.currentTime, t); } catch (e) {} };
    const lfreq = (L, f) => { if (!L || !L.o) return; try { L.o.frequency.setTargetAtTime(f, actx.currentTime, .12); L.o2.frequency.setTargetAtTime(f * (L.el ? 2.01 : .5), actx.currentTime, .12); } catch (e) {} };
    const loopOff = L => { if (!L) return; loops.delete(L); lset(L, 0, .05); setTimeout(() => { try { L.s.stop(); } catch (e) {} }, 260); };
    c.cleanup(() => { loops.forEach(L => { try { L.gn.gain.value = 0; L.s.stop(); } catch (e) {} }); loops.clear(); });
    const SND = {
      brake: () => { if (C.ENABLE_BRAKE_SOUND) { noise(.55, 'highpass', 3800, .05, .7); noise(.3, 'bandpass', 1200, .02, 1, .05); } },
      squeal: () => { if (C.ENABLE_BRAKE_SOUND) tone(1900, .18, 'sine', .006); },
      door: open => { if (!C.ENABLE_DOOR_SOUND) return; tone(open ? 880 : 660, .09, 'square', .012); tone(open ? 660 : 880, .09, 'square', .012, .12); noise(.35, 'bandpass', 900, .03, 1.5, .05); },
      tick: () => { if (C.ENABLE_TURN_SIGNALS) { tone(2400, .012, 'square', .01); tone(1400, .015, 'square', .008, .05); } },
      card: () => { if (C.ENABLE_CARD_SOUND) { tone(1320, .07, 'square', .03); tone(1760, .12, 'square', .028, .08); } },
      step: () => noise(.04, 'lowpass', 700, .03),
      win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'triangle', .045, .25 + i * .09)),
      wrong: () => { tone(220, .16, 'sawtooth', .03); tone(185, .22, 'sawtooth', .03, .12); },
      miss: () => { tone(392, .16, 'triangle', .03); tone(330, .16, 'triangle', .03, .16); tone(262, .3, 'triangle', .03, .32); },
      show: () => { tone(988, .06, 'square', .02); tone(1318, .09, 'square', .02, .07); }
    };
    let amb = null, rainL = null;

    /* ---------- 하늘 · 구름 · 날씨(미리 그려 둠) ---------- */
    const mk = (w, hh) => { const q = document.createElement('canvas'); q.width = w; q.height = hh; const x = q.getContext('2d'); x.imageSmoothingEnabled = false; return [q, x]; };
    const SKY = { clear: ['#1b1440', '#231950', '#2e1f5c', '#3e2768', '#533071', '#6c3a77', '#8a4679'], cloudy: ['#191730', '#201e3b', '#292645', '#332e4f', '#3f385a', '#4c4366', '#594e70'],
      rain: ['#141426', '#1a1a31', '#22213b', '#2b2946', '#353251', '#403c5c', '#4b4666'], snow: ['#1d2346', '#252e55', '#303963', '#3b4570', '#48537c', '#566188', '#656f94'], fog: ['#2a2848', '#332f58', '#3d3862', '#48416c', '#544c76', '#625880', '#6f648a'] }[weather];
    const [skyC, sx] = mk(AW, 200);
    SKY.forEach((col, i) => { sx.fillStyle = col; sx.fillRect(0, i * 26, AW, 27); if (i) { sx.fillStyle = SKY[i - 1]; for (let x = 0; x < AW; x += 2) for (let y = 0; y < 4; y++) if ((x + y) % 4 === 0 || (y < 2 && (x + y) % 2 === 0)) sx.fillRect(x + (y % 2), i * 26 + y, 1, 1); } });
    const stars = [], nStar = { clear: 80, cloudy: 18, rain: 0, snow: 10, fog: 6 }[weather];
    for (let i = 0; i < nStar; i++) stars.push({ x: irand(0, AW - 1), y: irand(4, 150), b: Math.random(), big: Math.random() < .08, ph: rand(0, 6.28) });
    const moon = weather === 'clear' || weather === 'cloudy' || weather === 'fog';
    if (moon) { const mx = 356, my = 36; sx.fillStyle = 'rgba(255,240,190,.08)'; sx.beginPath(); sx.arc(mx, my, 16, 0, 6.29); sx.fill(); sx.fillStyle = '#fff1c4'; sx.beginPath(); sx.arc(mx, my, 8, 0, 6.29); sx.fill(); sx.fillStyle = SKY[1]; sx.beginPath(); sx.arc(mx + 4, my - 3, 7.5, 0, 6.29); sx.fill(); }
    const cloudSpr = (w, hh, dark) => { const [q, x] = mk(w, hh); const n = Math.round(w / 9);
      for (let k = 0; k < n; k++) { const cx = 6 + k * (w - 12) / Math.max(1, n - 1), r = rand(hh * .28, hh * .48), cy = hh - r - 1 - Math.sin(k / Math.max(1, n - 1) * 3.14) * hh * .18; x.fillStyle = dark ? '#2b2846' : '#5d4f8a'; x.beginPath(); x.arc(Math.round(cx), Math.round(cy), Math.round(r), 0, 6.29); x.fill(); x.fillStyle = dark ? '#3a3658' : '#7a69a8'; x.beginPath(); x.arc(Math.round(cx - 1), Math.round(cy - 1), Math.round(r * .75), 3.3, 5.3); x.fill(); }
      x.fillStyle = dark ? '#221f3a' : '#4d4278'; x.fillRect(0, hh - 2, w, 2); return q; };
    const nCloud = { clear: 4, cloudy: 9, rain: 10, snow: 7, fog: 5 }[weather], dark = weather === 'rain' || weather === 'cloudy';
    const clouds = Array.from({ length: nCloud }, (_, i) => ({ img: cloudSpr(irand(40, 90), irand(12, 22), dark), x: rand(-60, AW), y: rand(8, dark ? 110 : 90), v: rand(1.5, 4.5) * (C.ENABLE_PARALLAX ? 1 : 0), a: dark ? .9 : .55 }));
    const P = { rain: [], snow: [], splash: [] };
    if (C.ENABLE_WEATHER_EFFECTS && weather === 'rain') for (let i = 0; i < 110; i++) P.rain.push({ x: rand(0, AW + 40), y: rand(-AH, AH), v: rand(260, 330), l: irand(5, 8) });
    if (C.ENABLE_WEATHER_EFFECTS && weather === 'snow') for (let i = 0; i < 80; i++) P.snow.push({ x: rand(0, AW), y: rand(0, AH), v: rand(16, 38), ph: rand(0, 6.28), s: Math.random() < .25 ? 2 : 1 });
    const puddles = weather === 'rain' ? Array.from({ length: 6 }, () => ({ x: irand(10, AW - 40), y: irand(236, 266), w: irand(18, 40) })) : [];
    const farCars = Array.from({ length: 4 }, (_, i) => ({ x: rand(0, AW), v: rand(14, 26) * (i % 2 ? 1 : -1) }));
    const winOff = new Set(); let winT = 0;

    /* ---------- 직장인 도트 ---------- */
    const HSID = String(2 + Math.floor(Math.random() * 9)).padStart(2, '0'); let HP3 = null, HPB = null; staffParts(HSID, 120, p => { HP3 = p; });
    const H = { x: HERO_X, y: FEET, pose: 'idle', idleT: rand(1.4, 2.6), idleP: 'idle', walkT: 0, inBus: false, fx: null, show: true };

    /* ---------- 버스 ---------- */
    let t = 0, phase = 'load', idx = -1, buses = [], done = false, result = null, pending = null, nextAt = C.MEMORY_DURATION, boardBus = null, flash = 0, missT = -1;
    const TA = C.APPROACH_DISTANCE / C.APPROACH_SPEED, GAP = C.DEPARTURE_DISTANCE / C.DEPARTURE_SPEED, SPAWN_X = AW + 12, DIST = SPAWN_X - STOP_X;
    const spawn = () => { idx++; const L = list[idx], M = MT.bus[L.modelId];
      const pax = []; const wins = M.windows.slice(); const n = irand(2, Math.min(8, wins.length + 2));
      for (let k = 0; k < n; k++) { const w = pick(wins), stand = Math.random() < .35; pax.push({ w, ox: rand(.2, .8), stand, hair: pick(['#2a201c', '#3a2c28', '#5a4438', '#1d1d24', '#7a5a44', '#c9c4bc']), shirt: pick(['#e8e4dc', '#2b3a55', '#8a6494', '#4a7a5a', '#b8402f', '#f2bb66', '#6b8fc8', '#3d3d48']), phone: Math.random() < .35, ph: rand(0, 6.28) }); }
      const b = { L, M, no: L.routeNumber, isTarget: L.isTarget, st: 'APPROACHING', t: 0, x: SPAWN_X, dist: 0, door: 0, v: 0, dip: 0, pax, eng: engineOn(M.electric), stopDur: L.stopDuration, sig: false };
      lset(b.eng, b.M.electric ? .012 : .03, .3); lfreq(b.eng, M.electric ? 520 : 58); buses.push(b); };
    const boardable = b => b && b.st === 'STOPPED';
    const setSt = (b, st) => { b.st = st; b.t = 0;
      if (st === 'STOPPED') { b.dip = 1; SND.brake(); SND.door(true); lset(b.eng, b.M.electric ? .004 : .014, .2); lfreq(b.eng, b.M.electric ? 300 : 38); }
      if (st === 'DOOR_CLOSING') { SND.door(false); b.sig = true; }
      if (st === 'DEPARTING') { b.v = 0; lset(b.eng, b.M.electric ? .016 : .04, .2); lfreq(b.eng, b.M.electric ? 700 : 70); if (!done && b === buses[buses.length - 1] && idx < list.length - 1) nextAt = t + GAP; }
      if (st === 'EXITED') loopOff(b.eng); };
    const curStop = () => buses.find(b => b.st === 'STOPPED' || b.st === 'DOOR_CLOSING' || b.st === 'BOARDED');

    /* ---------- 탑승 입력 ---------- */
    const failText = { wrong: b => `${b.no}번 버스에 올라탔습니다.\n집에 가는 버스는 ${tgt}번이었습니다.`, miss: () => `${tgt}번 버스를 그냥 보냈습니다.\n다음 차는 40분 뒤입니다.` };
    const board = () => {
      if (done || c.over || phase !== 'play') return;
      const b = buses.find(boardable); if (!b) return;
      done = true; boardBus = b;
      if (b.isTarget) { result = 'win'; c.pause(true); b.st = 'BOARDED'; b.t = 0; H.pose = 'walk'; H.target = 'win'; sfx.ok(); }
      else if (C.FAIL_ON_WRONG_BUS) { result = 'wrong'; c.pause(true); b.st = 'BOARDED'; b.t = 0; H.pose = 'walk'; H.target = 'wrong'; }
    };
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) board(); });
    c.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (C.ENABLE_KEYBOARD && !e.repeat) board(); } });

    /* ---------- 그리기 도우미 ---------- */
    const R = Math.round;
    const glow = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col.replace('A', a)); gr.addColorStop(1, col.replace('A', 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); };
    const txt = (s, x, y, size, col, al = 'center', w = 400) => { g.font = `${w} ${size}px 'Galmuri Display','Malgun Gothic',sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const ledDraw = (q, no, x0, y0, w, hh, col, pitch, a = 1) => {
      const n = no.length, dw = 5 * pitch, gap = pitch, ds = pitch * .75, tw = n * dw + (n - 1) * gap - (pitch - ds);
      const sx0 = x0 + Math.round((w - tw) / 2 * 2) / 2, sy0 = y0 + Math.round((hh - 7 * pitch + (pitch - ds)) / 2 * 2) / 2;
      q.fillStyle = 'rgba(255,170,60,.08)'; for (let yy = 0; yy < 7; yy++) for (let gx = sx0 - Math.floor((sx0 - x0) / pitch) * pitch; gx + ds <= x0 + w; gx += pitch) q.fillRect(gx, sy0 + yy * pitch, ds, ds);
      [...no].forEach((ch, i) => { const F = BUS_LED_FONT[ch]; if (!F) return; const bx = sx0 + i * (dw + gap);
        q.globalAlpha = .28 * a; q.fillStyle = col; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch - pitch * .2, sy0 + yy * pitch - pitch * .2, ds + pitch * .4, ds + pitch * .4); }));
        q.globalAlpha = a; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch, sy0 + yy * pitch, ds, ds); }));
        q.globalAlpha = a * .9; q.fillStyle = '#fff6dc'; F.forEach((r, yy) => [...r].forEach((v, xx) => { if (v === '1') q.fillRect(bx + xx * pitch, sy0 + yy * pitch, pitch * .25, pitch * .25); })); q.globalAlpha = 1; });
    };
    /* 외우기 카드(진짜 교통카드 안내 화면처럼) */
    const mq = memCv.getContext('2d'); mq.fillStyle = '#07080c'; mq.fillRect(0, 0, 116, 40); ledDraw(mq, tgt, 2, 2, 112, 36, '#ffb02e', 4);
    const pax = (b, ox, oy) => {
      b.pax.forEach(p => { const [x0, y0, x1, y1] = p.w, px = R(ox + x0 + (x1 - x0) * p.ox), bob = C.ENABLE_PASSENGER_ANIMATION ? R(Math.sin(t * 2 + p.ph) * .5) : 0;
        const hy = R(oy + (p.stand ? y0 + 2 : y1 - 8)) + bob;
        g.fillStyle = p.shirt; g.fillRect(px - 3, hy + 4, 7, 9); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px + 2, hy + 4, 2, 9);
        g.fillStyle = '#e9c3a0'; g.fillRect(px - 1, hy, 4, 4); g.fillStyle = p.hair; g.fillRect(px - 1, hy - 1, 4, 2); g.fillRect(px - 1, hy, 1, 2);
        if (p.stand) { g.fillStyle = p.shirt; g.fillRect(px + 3, hy - 3, 1, 7); g.fillStyle = '#e9c3a0'; g.fillRect(px + 3, hy - 4, 1, 1); }
        if (p.phone) { g.fillStyle = '#9fd8ff'; g.fillRect(px + 2, hy + 5, 1, 2); } });
      const d = b.M.driver; if (d) { const x = R(ox + d[0]), y = R(oy + d[1]); g.fillStyle = '#2b3a55'; g.fillRect(x - 3, y + 4, 7, 8); g.fillStyle = '#e9c3a0'; g.fillRect(x - 1, y, 4, 4); g.fillStyle = '#1f2a40'; g.fillRect(x - 2, y - 1, 6, 2); g.fillRect(x - 2, y - 2, 4, 1); }
    };
    const doors = (b, ox, oy) => { const im = IM.bus[b.L.modelId].doors; if (!im) return; const o = C.ENABLE_DOOR_ANIMATION ? b.door : (b.door > .5 ? 1 : 0);
      b.M.leaves.forEach(l => { const [x0, y0, x1, y1] = l.r, sx = R(x0), sy = R(y0), sw = R(x1) - sx, sh = R(y1) - sy; if (sw < 1 || sh < 1) return;
        if (o <= 0) { g.drawImage(im, sx, sy, sw, sh, ox + sx, oy + sy, sw, sh); return; }
        if (l.type === 'fold') { const dw = Math.max(1, R(sw * (1 - .78 * o))); const dx = l.k === 0 ? sx : sx + sw - dw; g.drawImage(im, sx, sy, sw, sh, ox + dx, oy + sy, dw, sh); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(ox + dx + R(dw / 2), oy + sy, 1, sh); }
        else { const dir = l.type === 'single' ? -1 : (l.k === 0 ? -1 : 1), off = R(sw * .95 * o) * dir; g.fillStyle = 'rgba(8,8,16,.35)'; g.fillRect(ox + sx + off + (dir < 0 ? sw : -1), oy + sy + 1, 1, sh - 1); g.drawImage(im, sx, sy, sw, sh, ox + sx + off, oy + sy + (o > .2 ? 1 : 0), sw, sh); } }); };
    const busDraw = (b, layer) => {
      const M = b.M, I = IM.bus[b.L.modelId]; if (!I.body) return; const ox = R(b.x - M.front), oy = GROUND - R(M.ground) + (b.dip > .35 ? 1 : 0);
      if (layer === 'shadow') { g.fillStyle = 'rgba(8,6,18,.42)'; g.fillRect(ox + R(M.front) - 2, GROUND - 2, M.w - R(M.front) + 1, 4); g.fillStyle = 'rgba(8,6,18,.22)'; g.fillRect(ox + R(M.front) - 6, GROUND - 3, M.w - R(M.front) + 10, 6);
        if (C.ENABLE_ROAD_REFLECTION) { const a = weather === 'rain' ? .2 : weather === 'snow' ? .05 : .09; g.save(); g.beginPath(); g.rect(0, GROUND + 2, AW, AH); g.clip(); g.globalAlpha = a; g.translate(0, GROUND * 2 + 4); g.scale(1, -1); g.drawImage(I.body, ox, oy); g.restore(); }
        return; }
      if (layer === 'back') { if (I.inside) g.drawImage(I.inside, ox, oy); pax(b, ox, oy); return; }
      if (layer === 'front') {
        const W = M.wheel_img, n = W.n, rot = C.ENABLE_WHEEL_ANIMATION ? b.dist / Math.max(1, M.wr) : 0, fr = ((Math.floor(rot / (W.period * Math.PI / 180) * 8) % 8) + 8) % 8;
        if (I.wheel) M.wheels.forEach(([wx, wy]) => g.drawImage(I.wheel, fr * n, 0, n, n, R(ox + wx - W.c[0]), R(oy + wy - W.c[1]) - (b.dip > .35 ? 1 : 0), n, n));
        g.drawImage(I.body, ox, oy); doors(b, ox, oy);
        if (C.ENABLE_LED_DISPLAY) { const L = M.led; g.fillStyle = '#050507'; g.fillRect(ox + L.x + 1, oy + L.y + 1, L.w - 2, L.h - 2); ledDraw(g, b.no, ox + L.x + 1, oy + L.y + 1, L.w - 2, L.h - 2, M.led_color, 2); }
        /* 등: 전조등 · 브레이크등 · 방향지시등 */
        g.globalCompositeOperation = 'lighter';
        if (C.ENABLE_HEADLIGHTS) { const [hx, hy] = M.head; glow(ox + hx, oy + hy, 7, 'rgba(255,236,190,A)', .9);
          const gr = g.createLinearGradient(ox + hx, 0, ox + hx - 70, 0); gr.addColorStop(0, 'rgba(255,230,170,.22)'); gr.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(ox + hx, oy + hy - 1); g.lineTo(ox + hx - 70, GROUND + 6); g.lineTo(ox + hx - 70, GROUND - 14); g.closePath(); g.fill();
          if (C.ENABLE_ROAD_REFLECTION) { g.fillStyle = `rgba(255,220,150,${weather === 'rain' ? .32 : .12})`; for (let k = 0; k < 7; k++) g.fillRect(R(ox + hx - 1 + Math.sin(t * 9 + k) * (weather === 'rain' ? 1 : 0)), GROUND + 3 + k * 3, 2, 2); } }
        const braking = C.ENABLE_BRAKE_LIGHTS && (b.st === 'APPROACHING' && b.t / TA > .32 || b.st === 'STOPPED' || b.st === 'DOOR_CLOSING' || b.st === 'BOARDED');
        const [t0, t1] = M.tail; g.fillStyle = braking ? 'rgba(255,60,50,.95)' : 'rgba(170,30,30,.5)'; g.fillRect(R(ox + t0[0]) - 2, R(oy + t0[1]), 2, Math.max(2, R(t1[1] - t0[1])));
        if (braking) glow(ox + t0[0], oy + (t0[1] + t1[1]) / 2, 9, 'rgba(255,50,40,A)', .5);
        if (C.ENABLE_TURN_SIGNALS && b.sig && Math.floor(t * 3) % 2 === 0) { glow(ox + M.indf[0], oy + M.indf[1], 5, 'rgba(255,170,40,A)', .9); glow(ox + M.indr[0], oy + M.indr[1], 5, 'rgba(255,170,40,A)', .9); }
        M.markers && M.markers.forEach(([mx, my]) => glow(ox + mx, oy + my, 2, 'rgba(255,170,60,A)', .5));
        g.globalCompositeOperation = 'source-over';
        /* 카드 단말기 초록 불 · 잘못 탔을 때 붉은 경고 */
        if (b === boardBus && H.cardT > 0) { const [cx, cy] = M.card; g.globalCompositeOperation = 'lighter'; glow(ox + cx, oy + cy, 8, 'rgba(90,255,140,A)', Math.min(1, H.cardT * 2)); g.globalCompositeOperation = 'source-over'; }
        if (b === boardBus && result === 'wrong' && flash > 0) { const L = M.led; g.strokeStyle = `rgba(255,70,60,${Math.min(1, flash * 2).toFixed(2)})`; g.lineWidth = 1; g.strokeRect(ox + L.x - .5, oy + L.y - .5, L.w + 1, L.h + 1); }
        /* 탑승? 안내(모든 정차 버스에 똑같이) */
        if (b.st === 'STOPPED' && !done) { const d = M.doors[0], px = R(ox + (d[0] + d[2]) / 2), py = R(oy + M.roof) - 14 + R(Math.sin(t * 6) * 1);
          g.fillStyle = '#2a2440'; g.fillRect(px - 21, py - 7, 42, 14); g.fillStyle = '#fbf6e9'; g.fillRect(px - 20, py - 6, 40, 12); g.fillStyle = '#2a2440'; g.fillRect(px - 2, py + 6, 4, 2); g.fillRect(px - 1, py + 8, 2, 1);
          txt('탑승?', px, py, 9, '#2a2440', 'center', 700);
          const pr = 1 - b.t / b.stopDur; g.fillStyle = '#ffb02e'; g.fillRect(px - 20, py + 5, R(40 * Math.max(0, pr)), 1);
          g.fillStyle = 'rgba(20,16,40,.78)'; g.fillRect(px - 25, py + 10, 50, 7); txt('클릭 또는 SPACE', px, py + 13.5, 5.5, '#fbf6e9'); }
      }
    };
    const heroDraw = () => { if (!H.show) return; const pose = H.pose === 'walk' ? 'walk' : H.pose, f = H.pose === 'walk' ? Math.floor(H.walkT * 8) % 2 : 0;
      const x = R(H.x - 8), y = R(H.y - 38), up = pose === 'happy' ? Math.abs(Math.sin(t * 10)) * 9 : pose === 'surprised' ? 3 : 0, dn = pose === 'sad' ? 2 : 0;
      const BM = boardBus && boardBus.M, bk = BM ? Math.max(0, Math.min(1, (H.x - 98) / 19)) : 0, fl = BM ? Math.min(BM.floor, BM.ground - 4) : 0, fy = BM ? Math.max(H.climbing ? H.y : 0, FEET + (GROUND - R(BM.ground) + fl - FEET) * bk) : H.y;
      if (BM && !HPB) staffParts(HSID, Math.min(120, Math.floor((fl - BM.doors[0][1]) * 3) - 4), p => { HPB = p; });
      if (!H.inBus) { g.fillStyle = 'rgba(10,8,20,.35)'; g.beginPath(); g.ellipse(H.x, fy, 10, 2.4, 0, 0, 7); g.fill(); }
      if (HP3) { const P2 = H.inBus && HPB || HP3, wk = pose === 'walk', ox = R(H.x * 3), oy = R(fy * 3 - Math.min(up, H.inBus ? 3 : 9)); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y - (wk && f ? 5 : 0)); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y - (wk && !f ? 5 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + dn - (wk && f ? 1 : 0)); g.setTransform(3, 0, 0, 3, 0, 0); }
      if (pose === 'surprised' && !H.inBus) { g.fillStyle = '#fbf6e9'; g.fillRect(x + 6, y - 11, 5, 9); g.fillStyle = '#d8453a'; g.fillRect(x + 7, y - 10, 3, 5); g.fillRect(x + 7, y - 4, 3, 1); }
      if (pose === 'sad') { g.fillStyle = '#9fd0ff'; g.fillRect(x + 17, y + 6, 1, 2); g.fillRect(x + 16, y + 8, 2, 1); }
      if (pose === 'look' && buses.some(b => b.st === 'APPROACHING')) { g.fillStyle = '#ffd84a'; [[16, 0], [18, 3], [17, -3]].forEach(([dx, dy]) => g.fillRect(x + dx, y + 4 + dy, 2, 1)); }
      if (H.spark > 0) { g.fillStyle = `rgba(255,236,140,${Math.min(1, H.spark).toFixed(2)})`; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + t * 2, r = 12 + (1 - H.spark) * 8; g.fillRect(R(H.x + Math.cos(a) * r), R(H.y - 16 + Math.sin(a) * r), 1, 1); } }
    };

    /* ---------- 한 프레임 ---------- */
    let hidden = false;
    const step = dt => {
      t += dt;
      if (phase === 'memory') { const k = Math.min(1, t / C.MEMORY_DURATION); bar.style.transform = `scaleX(${1 - k})`;
        if (t >= C.MEMORY_DURATION && !hidden) { hidden = true; phase = 'play'; card.remove(); chip.classList.add('on'); } }
      if (phase === 'play' && !done && idx < list.length - 1 && t >= nextAt && !buses.some(b => b.st === 'APPROACHING')) { spawn(); nextAt = Infinity; }
      for (const b of buses) {
        b.t += dt; b.dip = Math.max(0, b.dip - dt * 5);
        if (b.st === 'APPROACHING') { const u = Math.min(1, b.t / TA), nx = SPAWN_X - DIST * (1 - Math.pow(1 - u, 2)); b.dist += b.x - nx; b.x = nx;
          lfreq(b.eng, b.M.electric ? 520 - u * 200 : 60 - u * 20); if (u > .55 && !b.sq) { b.sq = true; SND.squeal(); }
          if (u >= 1) { b.x = STOP_X; setSt(b, 'STOPPED'); } }
        else if (b.st === 'STOPPED') { b.door = Math.min(1, b.t / C.DOOR_OPEN_TIME);
          if (b.t >= b.stopDur && !done) setSt(b, 'DOOR_CLOSING'); }
        else if (b.st === 'DOOR_CLOSING') { b.door = Math.max(0, 1 - b.t / C.DOOR_CLOSE_TIME); if (Math.floor(b.t * 6) !== Math.floor((b.t - dt) * 6)) SND.tick(); if (b.t >= C.DOOR_CLOSE_TIME) setSt(b, 'DEPARTING'); }
        else if (b.st === 'DEPARTING') { b.v += C.DEPART_ACCEL * dt; const dx = b.v * dt; b.x -= dx; b.dist += dx; if (b.t > .9) b.sig = false; else if (Math.floor(b.t * 6) !== Math.floor((b.t - dt) * 6)) SND.tick();
          lfreq(b.eng, b.M.electric ? 520 + b.v : 46 + b.v * .09);
          if (b.isTarget && !done && C.FAIL_ON_MISSED_TARGET_BUS && b.t >= C.MISS_FAIL_DELAY && missT < 0) { done = true; result = 'miss'; missT = t; H.pose = 'sad'; SND.miss(); c.pause(true); c.after(550, () => c.fail(failText.miss())); }
          if (b.x < -b.M.w - 10) setSt(b, 'EXITED'); }
        else if (b.st === 'BOARDED') { if (b.door < 1) b.door = Math.min(1, b.door + dt / C.DOOR_OPEN_TIME); }
      }
      buses = buses.filter(b => b.st !== 'EXITED');
      /* 캐릭터 */
      H.cardT = Math.max(0, (H.cardT || 0) - dt); H.spark = Math.max(0, (H.spark || 0) - dt * .8); flash = Math.max(0, flash - dt);
      if (boardBus && (result === 'win' || result === 'wrong')) {
        const b = boardBus, M = b.M, ox = R(b.x - M.front), oy = GROUND - R(M.ground), d = M.doors[0], dcx = ox + (d[0] + d[2]) / 2, floorY = oy + M.floor;
        H.seq = (H.seq || 0) + dt;
        if (H.pose === 'walk') { H.walkT += dt; const vx = 84 * AS;
          if (!H.inBus && H.x + 5 >= ox + M.front) H.inBus = true;
          if (H.x < dcx - 1) { H.x = Math.min(dcx, H.x + vx * dt); if (Math.floor(H.walkT * 8) !== Math.floor((H.walkT - dt) * 8)) SND.step(); }
          else if (result === 'wrong') { H.inBus = true; H.pose = 'surprised'; flash = .7; SND.wrong(); c.after(600, () => c.fail(failText.wrong(b))); }
          else if (!H.climbing) { H.inBus = true; H.climbing = true; H.climb = 0; } }
        if (H.climbing && result === 'win') { H.climb += dt / .28; H.y = FEET + (Math.min(floorY, GROUND - 4) - FEET) * Math.min(1, H.climb);
          if (H.climb >= 1 && !H.tapped) { H.tapped = true; H.pose = 'card'; H.cardT = .7; SND.card(); c.after(380, () => { H.pose = 'happy'; H.spark = 1; b.closing = true; SND.door(false); SND.win(); }); c.after(1250, () => c.win()); } }
        if (b.closing) b.door = Math.max(0, b.door - dt / C.DOOR_CLOSE_TIME);
      } else if (!done) {
        H.idleT -= dt; const near = buses.find(b => b.st === 'APPROACHING');
        if (near && near.t < .5) H.pose = 'look';
        else if (H.idleT <= 0) { H.idleT = rand(1.4, 2.8); H.idleP = pick(['idle', 'idle', 'look', 'watch', 'phone']); H.pose = H.idleP; }
        else if (H.pose === 'idle' && Math.floor(t * 2.3) % 7 === 0) H.pose = 'blink'; else if (H.pose === 'blink' && Math.floor(t * 2.3) % 7 !== 0) H.pose = 'idle';
      }
      /* 배경 움직임 */
      clouds.forEach(cl => { cl.x += cl.v * dt; if (cl.x > AW + 10) { cl.x = -cl.img.width - rand(0, 40); cl.y = rand(8, 100); } });
      winT -= dt; if (winT <= 0 && BGM.lights.length) { winT = rand(.8, 2); const k = irand(0, BGM.lights.length - 1); winOff.has(k) ? winOff.delete(k) : winOff.add(k); }
      farCars.forEach(fc => { fc.x += fc.v * dt; if (fc.x > AW + 10) fc.x = -10; if (fc.x < -10) fc.x = AW + 10; });
      P.rain.forEach(r => { r.y += r.v * dt; r.x -= r.v * .22 * dt; if (r.y > AH) { if (r.x > 0 && r.x < AW && P.splash.length < 30) P.splash.push({ x: r.x, y: rand(196, AH - 4), a: 1 }); r.y = rand(-40, 0); r.x = rand(0, AW + 60); } });
      P.splash.forEach(s => s.a -= dt * 4); P.splash = P.splash.filter(s => s.a > 0);
      P.snow.forEach(s => { s.y += s.v * dt; s.x += Math.sin(t * 1.3 + s.ph) * 8 * dt - 3 * dt; if (s.y > AH) { s.y = -3; s.x = rand(0, AW); } if (s.x < -2) s.x = AW; });
    };
    const draw = () => {
      g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false;
      g.drawImage(skyC, 0, 0);
      stars.forEach(s => { const a = .45 + .55 * Math.abs(Math.sin(t * (.6 + s.b) + s.ph)); g.fillStyle = `rgba(235,232,255,${a.toFixed(2)})`; g.fillRect(s.x, s.y, 1, 1); if (s.big && a > .8) { g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); } });
      clouds.forEach(cl => { g.globalAlpha = cl.a; g.drawImage(cl.img, R(cl.x), R(cl.y)); }); g.globalAlpha = 1;
      if (IM.scene) g.drawImage(IM.scene, 0, 0);
      /* 창문 불빛 깜빡임 · 간판 글씨 · 먼 차 불빛 */
      winOff.forEach(k => { const L = BGM.lights[k]; if (L) { g.fillStyle = '#100c22'; g.fillRect(L[0], L[1], L[2], L[3]); } });
      g.globalCompositeOperation = 'lighter'; BGM.lights.forEach((L, k) => { if (!winOff.has(k) && (k % 4 === 0)) glow(L[0] + L[2] / 2, L[1] + L[3] / 2, 4, 'rgba(255,210,120,A)', .12 + .06 * Math.sin(t * 2 + k)); });
      farCars.forEach(fc => { g.fillStyle = fc.v > 0 ? 'rgba(255,240,200,.55)' : 'rgba(255,80,60,.55)'; g.fillRect(R(fc.x), 186, 1, 1); g.fillRect(R(fc.x) + 3, 186, 1, 1); });
      g.globalCompositeOperation = 'source-over';
      BGM.signs.forEach((s, k) => { if (s[4] === 'brand') { txt('지력상사  JIRYEOK', s[0] + s[2] / 2, s[1] + s[3] / 2 + .5, 6, '#f0d27e', 'center', 700); } else txt(['편의점', '24시 마트', '분식', '카페'][k % 4], s[0] + s[2] / 2, s[1] + s[3] / 2, 5, '#ffffff', 'center', 700); });
      /* 가로등 빛 */
      g.globalCompositeOperation = 'lighter'; const fog = weather === 'fog';
      BGM.lamps.forEach(L => { glow(L[0], L[1], L[2] ? 7 : (fog ? 34 : 18), 'rgba(255,214,140,A)', L[2] ? .35 : (fog ? .3 : .26));
        if (!L[2]) { const gr = g.createLinearGradient(0, L[1], 0, 207); gr.addColorStop(0, 'rgba(255,214,140,.16)'); gr.addColorStop(1, 'rgba(255,214,140,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(L[0] - 2, L[1]); g.lineTo(L[0] + 2, L[1]); g.lineTo(L[0] + 22, 207); g.lineTo(L[0] - 22, 207); g.closePath(); g.fill();
          if (C.ENABLE_ROAD_REFLECTION && (weather === 'rain' || weather === 'clear' || weather === 'fog')) { for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(255,200,120,${((weather === 'rain' ? .16 : .05) * (1 - k / 9)).toFixed(3)})`; g.fillRect(R(L[0] - 2 + Math.sin(t * 5 + k * 1.7) * (weather === 'rain' ? 1 : .3)), 213 + k * 5, 4, 3); } } } });
      g.globalCompositeOperation = 'source-over';
      puddles.forEach(p => { g.fillStyle = 'rgba(120,110,170,.28)'; g.fillRect(p.x, p.y, p.w, 2); g.fillStyle = 'rgba(200,190,255,.25)'; g.fillRect(p.x + 3 + R(Math.sin(t * 3 + p.x) * 2), p.y, R(p.w / 3), 1); });
      /* 정류장 */
      if (IM.stop) { const sx0 = R(STOP_AX - SM.anchor[0]), sy0 = R(STOP_AY - SM.anchor[1]); g.drawImage(IM.stop, sx0, sy0);
        if (SM.name) txt(stopName, sx0 + SM.name[0] + SM.name[2] / 2, sy0 + SM.name[1] + SM.name[3] / 2 + .5, 4, '#1e2a4a', 'center', 700);
        if (SM.brand) txt('지력상사', sx0 + SM.brand[0] + SM.brand[2] / 2, sy0 + SM.brand[1] + SM.brand[3] / 2 + .5, 5, '#f0d27e', 'center', 700);
        if (SM.bis) { const [bx, by, bw, bh] = SM.bis; txt(bw > 30 ? '곧 도착 · 차례로 들어옵니다' : '곧 도착', sx0 + bx + bw / 2 + Math.sin(t) * 0, sy0 + by + bh / 2 + .5, 4, '#ffb02e', 'center', 700); }
        g.globalCompositeOperation = 'lighter'; SM.lights.forEach(([lx, ly]) => glow(sx0 + lx, sy0 + ly + 2, 16, 'rgba(255,232,180,A)', .3)); g.globalCompositeOperation = 'source-over'; }
      if (weather === 'snow') { g.fillStyle = '#e6eefc'; for (let x = 0; x < AW; x += 1) if ((x * 7) % 5) g.fillRect(x, 192 + ((x * 13) % 3 === 0 ? -1 : 0), 1, 1); }
      /* 버스(그림자 → 차 안 · 승객 → (탑승 중인 캐릭터) → 바퀴 · 차체 · 문 · 전광판 · 등) */
      buses.forEach(b => busDraw(b, 'shadow'));
      if (!H.inBus) heroDraw();
      buses.forEach(b => { busDraw(b, 'back'); if (H.inBus && b === boardBus) heroDraw(); busDraw(b, 'front'); });
      if (H.show && H.inBus && H.pose === 'surprised') { const x = R(H.x - 24), y = R(H.y - 34); g.fillStyle = '#fbf6e9'; g.fillRect(x, y, 7, 13); g.fillStyle = '#d8453a'; g.fillRect(x + 2, y + 2, 3, 6); g.fillRect(x + 2, y + 9, 3, 2); }
      /* 날씨 */
      if (P.rain.length) { g.strokeStyle = 'rgba(190,210,255,.45)'; g.lineWidth = 1; g.beginPath(); P.rain.forEach(r => { g.moveTo(R(r.x) + .5, R(r.y)); g.lineTo(R(r.x - r.l * .22) + .5, R(r.y + r.l)); }); g.stroke();
        P.splash.forEach(s => { g.fillStyle = `rgba(200,220,255,${(s.a * .7).toFixed(2)})`; g.fillRect(R(s.x) - 1, R(s.y), 1, 1); g.fillRect(R(s.x) + 1, R(s.y), 1, 1); g.fillRect(R(s.x), R(s.y) - 1, 1, 1); });
        g.fillStyle = 'rgba(20,22,40,.12)'; g.fillRect(0, 0, AW, AH); }
      P.snow.forEach(s => { g.fillStyle = 'rgba(245,248,255,.9)'; g.fillRect(R(s.x), R(s.y), s.s, s.s); });
      if (fog) { const gr = g.createLinearGradient(0, 70, 0, 215); gr.addColorStop(0, 'rgba(160,150,200,0)'); gr.addColorStop(.6, 'rgba(160,150,200,.22)'); gr.addColorStop(1, 'rgba(160,150,200,.1)'); g.fillStyle = gr; g.fillRect(0, 60, AW, 160); }
      if (weather === 'cloudy') { g.fillStyle = 'rgba(10,10,24,.08)'; g.fillRect(0, 0, AW, AH); }
      if (flash > 0 && result === 'wrong') { g.fillStyle = `rgba(220,40,40,${(flash * .25).toFixed(2)})`; g.fillRect(0, 0, AW, AH); }
      g.setTransform(1, 0, 0, 1, 0, 0);
      const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000); tmB.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('warn', s <= 5 && !done);
    };
    c.frame(dt => { if (phase === 'load') return; const d = Math.min(.05, dt / (c.speed || 1)) * AS; step(d); draw(); });

    /* ---------- 시작 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; phase = 'memory'; t = 0; root.classList.add('bs-ready'); c.pause(false); SND.show();
      amb = loopNoise('lowpass', 420, .6); lset(amb, .012, .5); if (weather === 'rain') { rainL = loopNoise('highpass', 2600, .4); lset(rainL, .03, .5); } draw(); };
    Promise.all(need).then(go); c.after(4000, go);

    if (window.__busTest) window.__toegun.bus = {
      info: () => ({ phase, bg: bgId, stop: stopId, weather, stopName, tgt, at: PLAN.at, nos: list.map(b => b.routeNumber), models: list.map(b => b.modelId), idx, t: +t.toFixed(2), done, result,
        cur: buses.map(b => ({ no: b.no, st: b.st, x: +b.x.toFixed(1), door: +b.door.toFixed(2), target: b.isTarget, model: b.L.modelId, dist: +b.dist.toFixed(1), t: +b.t.toFixed(2) })),
        boardable: !!buses.find(boardable), cardInDom: !!card.isConnected, chip: chip.classList.contains('on'), hero: { x: +H.x.toFixed(1), y: +H.y.toFixed(1), pose: H.pose, inBus: H.inBus },
        limit: c.limit, speed: c.speed, over: c.over, loops: loops.size, memText: card.isConnected ? card.textContent : '', stopDur: list[0].stopDuration }),
      board: () => board(), validate: n => busValidate(n)
    };
  } });
