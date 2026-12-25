add({ id: 'pipe', name: '정수기 배관', cmd: '배관을 돌려 정수기 물을 컵까지 이어라', hint: '배관 조각을 누르면 90도 돕니다 · 파란 물이 컵에 닿으면 성공', boss: '정수기 물이 안 나오던데. 자네가 좀 보게.', time: PIPE_CONFIG.TIME_LIMIT, lv: 2, icon: '🚰',
  setup(root, c) {
    /* v4.7 remaster: Blender로 만든 입체 배관(재질 5종) · 정수기 5종 · 컵 10종을 도트 사무실 배경 5종 위에 조립.
       퍼즐은 6×3 그대로, 시작할 때 정답이 있는지 최소 회전 수까지 계산해 범위(일반 4~12 · 완화 2~7) 안의 판만 냄.
       물은 실제로 맞물린 배관만 따라 흐르고(유리 관찰창 모양으로 잘라 그림), 컵까지 이어지면 컵에 물이 차오른 뒤 성공 */
    if (!document.getElementById('pp-css')) document.head.append(h('style', { id: 'pp-css' }, PIPE_CSS));
    /* v12.5: 시험에서만 배경 번호 · 씨앗 · 직원을 정함(평소에는 모두 무작위) */
    const TST = window.__pipeTest && typeof window.__pipeTest === 'object' ? window.__pipeTest : null, RM = !!window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, mathRandom = Math.random; if (window.__pipeLast) window.__pipeLast = null;
    if (TST && TST.seed != null) { let sd = (+TST.seed * 7919 + 17) % 2147483647 || 1; Math.random = () => (sd = sd * 16807 % 2147483647) / 2147483647; }
    const C = PIPE_CONFIG, IMG = PIPE_IMG, AW = 426, AH = 274, W = C.GRID_COLUMNS, H = C.GRID_ROWS, CS = 42, OX = 87, OY = 58;
    const AS = C.ANIMATION_SPEED || 1, ROT = C.ROTATION_DURATION_MS / AS / 1000;
    if (!PIPE_BAG.length) { PIPE_BAG = shuffle(Object.keys(IMG.bg)); if (PIPE_BAG[0] === PIPE_LAST_BG) PIPE_BAG.push(PIPE_BAG.shift()); }
    const bgId = TST && TST.map != null ? Object.keys(IMG.bg)[clamp(+TST.map || 0, 0, 4)] : C.RANDOM_BACKGROUND ? PIPE_BAG.shift() : 'office', mi = Object.keys(IMG.bg).indexOf(bgId); PIPE_LAST_BG = bgId;
    const mat = C.RANDOM_PIPE_MATERIAL ? pick(PIPE_MATS) : 'steel', dK = C.RANDOM_DISPENSER ? irand(0, 4) : 0, cK = C.RANDOM_CUP ? irand(0, 9) : 0;
    const BD = pipeGenerateBoard(c.relax), r0 = BD.r0, r1 = BD.r1, mask = BD.mask.slice(), shown = BD.mask.slice();
    Math.random = mathRandom;
    const BGI = IMG.bg[bgId], TI = IMG.tiles[mat], DI = IMG.disp[dK], CI = IMG.cups[cK];
    root.classList.add('pp-root');

    /* ---------- 그림 불러오기(다 될 때까지 시계 정지) ---------- */
    const cv = h('canvas', { class: 'pp-cv', width: AW, height: AH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const hudT = h('span', null, '배관을 이으세요'), hud = h('div', { class: 'pp-hud' }, h('i', { class: 'pp-drop' }), hudT);
    const tmB = h('b', null, '01:00'), tm = h('div', { class: 'pp-tm' }, h('i', { class: 'pp-watch' }), tmB);
    /* 층: 배경(한 번 구운 그림 bkC 위에 움직이는 분위기) → 도트 배관판 → 효과 */
    const FXS = clamp(Math.ceil((root.getBoundingClientRect().width || 852) / 852 * (window.devicePixelRatio || 1) * 2 - .1) / 2, 1, 2), mkCv = (cls, s) => { const k = h('canvas', { class: cls, width: 852 * s, height: 548 * s }), q = k.getContext('2d'); q.scale(s, s); return [k, q]; };
    const [bkC, bkq] = mkCv('ppx-b', FXS), [mdC, mg] = mkCv('ppx-m', FXS), [fxC, fg] = mkCv('ppx-f', FXS);
    root.append(mdC, cv, fxC, hud, tm);
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { tile: {}, tmask: {} }; c.pause(true);
    const need = [
      load(BGI.sky).then(i => IM.sky = i), load(BGI.bg).then(i => IM.bg = i), load(BGI.front).then(i => IM.front = i),
      load(IMG.board).then(i => IM.board = i), load(IMG.cap).then(i => IM.cap = i), load(IMG.shelf.u).then(i => IM.shelf = i),
      load(IMG.inlet[mat].u).then(i => IM.inlet = i), load(IMG.inlet[mat].m).then(i => IM.inletM = i),
      load(IMG.outlet[mat].u).then(i => IM.outlet = i), load(IMG.outlet[mat].m).then(i => IM.outletM = i),
      load(DI.u).then(i => IM.disp = i), load(DI.m).then(i => IM.dispM = i), load(CI.u).then(i => IM.cup = i), load(CI.m).then(i => IM.cupM = i)
    ].concat(Object.keys(TI).map(k => load(TI[k].u).then(i => IM.tile[k] = i)), Object.keys(TI).map(k => load(TI[k].m).then(i => IM.tmask[k] = i)));

    /* ---------- 배치(도트 좌표) ---------- */
    const rowY = r => OY + r * CS + CS / 2;
    const inX = OX - IMG.inlet.w, inY = OY + r0 * CS;
    const outX = OX + W * CS, outY = OY + r1 * CS, nzX = outX + IMG.outlet.nozzle[0], nzY = outY + IMG.outlet.nozzle[1];
    const dX = Math.round(inX + 4 - DI.nozzle[0]), dY = Math.round(rowY(r0) - DI.nozzle[1]);
    const cupX = Math.round(nzX - CI.top[0]), cupY = Math.round(nzY + 5 - (CI.top[1] - 2)), shX = Math.round(nzX - IMG.shelf.top[0]), shY = Math.round(cupY + CI.base[1] - IMG.shelf.top[1]);
    const DV = { 1: [0, -1], 2: [1, 0], 4: [0, 1], 8: [-1, 0] };

    /* ---------- 상태 ---------- */
    let ready = false, done = false, phase = 'play', t = 0, lvl = 0, po = 0, fillT = 0, hover = -1, flash = null, clicks = 0;
    const anim = new Array(W * H).fill(null), q = new Array(W * H).fill(0);
    let ch = pipeChain(shown, r0, r1), joints = new Set();
    const keyJ = cc => { const s = new Set(); let prev = 'in'; cc.chain.forEach(n => { s.add(prev + '>' + n.i); prev = n.i; }); if (cc.cup) s.add(prev + '>cup'); return s; };
    joints = keyJ(ch);
    const fx = [], drops = [], bub = [], glows = [];

    /* ---------- 소리(전용 · 공통 음소거 따름) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    let flow = null;
    const flowOn = () => { if (!C.ENABLE_WATER_SOUND || opt.muted || !actx || flow) return; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1;
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; s.loop = true; fl.type = 'bandpass'; fl.frequency.value = 760; fl.Q.value = .9; gn.gain.value = 0;
      s.connect(fl).connect(gn).connect(out()); s.start(); flow = { s, gn, fl }; } catch (e) {} };
    const flowSet = v => { if (!flow) return; try { flow.gn.gain.setTargetAtTime(v, actx.currentTime, .12); } catch (e) {} };
    const flowOff = () => { const f = flow; flow = null; if (!f) return; try { f.gn.gain.setTargetAtTime(0, actx.currentTime, .06); } catch (e) {} setTimeout(() => { try { f.s.stop(); } catch (e) {} }, 300); };
    c.cleanup(flowOff);
    const SND = {
      click: () => tone(1100, .012, 'square', .018),
      rot: () => { if (!C.ENABLE_ROTATION_SOUND) return; const v = irand(0, 3); noise(.07, 'bandpass', [2400, 3000, 1900, 3500][v], .05, 5); tone([220, 247, 196, 262][v], .05, 'square', .016); },
      snap: () => { tone(150, .04, 'triangle', .045); noise(.025, 'highpass', 4200, .018); },
      deny: () => tone(180, .05, 'square', .02),
      connect: () => { const f = pick([880, 988, 1175]); tone(f, .08, 'sine', .035); tone(f * 1.5, .1, 'sine', .022, .05); noise(.12, 'bandpass', 1500, .016, 2); },
      drip: () => { tone(1500, .035, 'sine', .02); tone(880, .05, 'sine', .016, .03); },
      leak: () => noise(.16, 'highpass', 3200, .01),
      start: () => { tone(110, .22, 'sawtooth', .01); noise(.3, 'lowpass', 320, .018); },
      glug: () => tone(rand(280, 480), .07, 'sine', .028),
      pour: () => noise(C.CUP_FILL_DURATION_MS / 1000 + .2, 'bandpass', 1150, .045, 1.2),
      linked: () => [660, 880, 1320].forEach((f, i) => tone(f, .12, 'triangle', .04, i * .07)),
      win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .14, 'triangle', .045, i * .09))
    };

    /* ---------- 물길 그리기 ---------- */
    const wc = document.createElement('canvas'), wg = wc.getContext('2d');
    const fitW = (w, hh) => { if (wc.width !== w || wc.height !== hh) { wc.width = w; wc.height = hh; } else wg.clearRect(0, 0, w, hh); wg.imageSmoothingEnabled = false; };
    const tilePts = (inB, outB, f) => {
      const a = DV[inB], b = DV[outB], P0 = [21 + a[0] * 21, 21 + a[1] * 21], P1 = [21 + b[0] * 21, 21 + b[1] * 21];
      if (a[0] === -b[0] && a[1] === -b[1]) return [P0, [P0[0] + (P1[0] - P0[0]) * f, P0[1] + (P1[1] - P0[1]) * f]];
      const cx = 21 + (a[0] + b[0]) * 21, cy = 21 + (a[1] + b[1]) * 21, a0 = Math.atan2(P0[1] - cy, P0[0] - cx), a1 = Math.atan2(P1[1] - cy, P1[0] - cx);
      const d = ((a1 - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI, n = Math.max(1, Math.round(12 * f)), pts = [];
      for (let k = 0; k <= n; k++) { const an = a0 + d * f * k / n; pts.push([cx + 21 * Math.cos(an), cy + 21 * Math.sin(an)]); }
      return pts;
    };
    const stroke = (pts, col, w) => { wg.strokeStyle = col; wg.lineWidth = w; wg.beginPath(); wg.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length; k++) wg.lineTo(pts[k][0], pts[k][1]); wg.stroke(); };
    const along = (pts, u) => { let L = 0; const seg = []; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); seg.push(l); L += l; }
      let s = u * L; for (let k = 0; k < seg.length; k++) { if (s <= seg[k]) { const r = seg[k] ? s / seg[k] : 0; return [pts[k][0] + (pts[k + 1][0] - pts[k][0]) * r, pts[k][1] + (pts[k + 1][1] - pts[k][1]) * r]; } s -= seg[k]; } return pts[pts.length - 1]; };
    const water = (pts, maskImg, seed, bubbles = true) => {
      if (!maskImg) return;   // 물 모양 그림이 아직 오지 않은 느린 기기
      wg.lineCap = 'butt'; wg.lineJoin = 'round';
      stroke(pts, '#1d76cf', 12); stroke(pts, '#3aa0ee', 7);
      if (C.ENABLE_WATER_FLOW) { wg.setLineDash([2, 5]); wg.lineDashOffset = -t * 26 * C.WATER_FLOW_SPEED; stroke(pts, '#9fe0ff', 2); wg.setLineDash([]); }
      if (C.ENABLE_WATER_REFLECTION && pts.length > 1) { const o = pts.map(p => [p[0] - 1.6, p[1] - 2.2]); wg.globalAlpha = .55; stroke(o, '#e8f9ff', 1); wg.globalAlpha = 1; }
      if (C.ENABLE_WATER_BUBBLES && bubbles) { wg.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) { const u = (seed * .37 + k * .33 + t * .9 * C.WATER_FLOW_SPEED) % 1, p = along(pts, u); wg.fillRect(Math.round(p[0] + ((k + seed) % 3) - 1), Math.round(p[1] + ((k * 2 + seed) % 3) - 1), 1, 1); } }
      wg.globalCompositeOperation = 'destination-in'; wg.drawImage(maskImg, 0, 0); wg.globalCompositeOperation = 'source-over';
    };

    /* ---------- 회전 · 판정 ---------- */
    const recompute = rotated => {
      const old = ch, nc = pipeChain(shown, r0, r1); let k = 0;
      while (k < old.chain.length && k < nc.chain.length && old.chain[k].i === nc.chain[k].i && old.chain[k].outB === nc.chain[k].outB) k++;
      lvl = Math.min(lvl, k); ch = nc;
      const nj = keyJ(nc); let added = false;
      if (C.ENABLE_CONNECTION_EFFECT) nj.forEach(j => { if (!joints.has(j)) { const [a, b] = j.split('>'); const p = jointPt(a, b); if (p) { glows.push({ x: p[0], y: p[1], t: 0 }); added = true; } } });
      joints = nj; if (added) SND.connect();
      flowSet(ch.chain.length ? .012 + .004 * Math.min(6, ch.chain.length) : .006);
      linkFx(old, nc);
    };
    const tileXY = i => [OX + (i % W) * CS, OY + Math.floor(i / W) * CS];
    const jointPt = (a, b) => {
      if (a === 'in') { const [x, y] = tileXY(+b); return [x, y + 21]; }
      if (b === 'cup') { const [x, y] = tileXY(+a); return [x + 42, y + 21]; }
      const [ax, ay] = tileXY(+a), [bx, by] = tileXY(+b); return [(ax + bx) / 2 + 21, (ay + by) / 2 + 21];
    };
    const startAnim = i => { anim[i] = { t: 0, from: shown[i] }; };
    const tap = i => {
      if (!ready || done || i < 0 || i >= W * H) return false;
      if (!mask[i]) { SND.deny(); denyFx(i); flash = { i, t: 0, deny: true }; return false; }
      mask[i] = rotatePipe(mask[i]); q[i]++; clicks++; SND.click(); SND.rot(); flash = { i, t: 0 }; tapFx(i);
      if (!anim[i]) startAnim(i);
      if (pipeFull(mask, r0, r1)) { done = true; phase = 'wait'; c.pause(true); setHud('연결 완료!', 'ok'); }
      return true;
    };
    const setHud = (s, cls) => { if (hudT.textContent === s) return; hudT.textContent = s; hud.className = 'pp-hud' + (cls ? ' ' + cls : ''); void hud.offsetWidth; hud.classList.add('pop'); };

    /* ---------- 그리기 ---------- */
    const lights = (BGI.lights || []).map(([x, y, col]) => ({ x, y, col, ph: rand(0, 6.28), sp: rand(.3, 1.2) }));
    let dbox = null, cbox = null, dispC = null;
    /* 맨 윗줄에서 물이 나오면 정수기가 공중에 뜸 → 아래 수납장을 세로로 늘려 책상 위에 세움 */
    const standDisp = () => { const im = IM.disp; if (!im) return; const fl = Math.round(DI.floor[1]), ext = Math.round(C.DISP_FLOOR_Y - (dY + fl)); if (ext <= 0) return;
      const k = document.createElement('canvas'); k.width = im.width; k.height = im.height + ext; const kg = k.getContext('2d'); kg.imageSmoothingEnabled = false;
      kg.drawImage(im, 0, 0, im.width, fl - 8, 0, 0, im.width, fl - 8);
      for (let y = 0; y < ext; y += 6) kg.drawImage(im, 0, fl - 22, im.width, 6, 0, fl - 8 + y, im.width, Math.min(6, ext - y));
      kg.drawImage(im, 0, fl - 8, im.width, im.height - fl + 8, 0, fl - 8 + ext, im.width, im.height - fl + 8); dispC = k; };
    const bboxOf = im => { try { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const kg = k.getContext('2d', { willReadFrequently: true }); kg.drawImage(im, 0, 0);
      const d = kg.getImageData(0, 0, im.width, im.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < im.height; y++) for (let x = 0; x < im.width; x++) if (d[(y * im.width + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      return x1 < 0 ? null : [x0, y0, x1, y1]; } catch (e) { return null; } };
    const frameDraw = dt => {
      if (!done && c.limit - c.elapsed() <= 60) timeScene();   // 마지막 순간 완성은 done 이 먼저 참이 되므로 뒤집히지 않음
      if (phase !== 'time') t += dt;
      /* 회전 진행(같은 칸은 차례로, 다른 칸은 동시에) */
      for (let i = 0; i < W * H; i++) { const a = anim[i]; if (!a) continue; a.t += dt;
        if (a.t >= ROT) { shown[i] = rotatePipe(a.from); q[i]--; anim[i] = null; SND.snap(); snapFx(i); recompute(i); if (q[i] > 0) startAnim(i); } }
      /* 물 차오름 */
      const target = ch.chain.length;
      if (lvl < target) lvl = Math.min(target, lvl + dt * 9 * C.WATER_FLOW_SPEED * (phase === 'surge' ? 2 : 1));
      if (phase === 'wait' && !anim.some(Boolean)) phase = 'surge';
      if (phase === 'surge' && ch.cup && lvl >= target - 1e-6) { phase = 'outlet'; po = 0; setHud('물이 나옵니다!', 'ok'); }
      if (phase === 'outlet') { po = Math.min(1, po + dt / .28); if (po >= 1) { phase = 'fill'; fillT = 0; SND.pour(); } }
      if (phase === 'fill') { fillT = Math.min(1, fillT + dt * 1000 / (C.ENABLE_CUP_FILL_ANIMATION ? C.CUP_FILL_DURATION_MS : 1)); if (Math.random() < dt * 9) SND.glug();
        if (fillT >= 1) { phase = 'full'; setHud('배관 수리 완료!', 'win'); flowOff(); winScene(); } }
      if (!done && hudT.textContent !== '정수기와 컵을 연결하세요' && ch.chain.length >= 3) setHud('정수기와 컵을 연결하세요');

      /* 1) 하늘 · 배경은 뒤 층(paintRoom · moodDraw)이 그림. 여기는 배관판부터(성공 장면에서는 가려지므로 쉼) */
      g.clearRect(0, 0, AW, AH); if (FS.wOn) return;
      /* 2) 보드 · 배관 */
      if (IM.board) g.drawImage(IM.board, OX - 9, OY - 12);
      const wetIdx = new Map(); ch.chain.forEach((n, k) => wetIdx.set(n.i, k));
      for (let i = 0; i < W * H; i++) {
        const [X, Y] = tileXY(i), a = anim[i];
        if (!shown[i] && !a) { if (IM.cap) g.drawImage(IM.cap, X, Y); continue; }
        if (a) {
          const ms = a.t * 1000 * AS, rr = ms < 30 ? 0 : ms < 130 ? (1 - Math.cos(Math.PI * (ms - 30) / 100)) / 2 : 1, sc = ms < 30 ? .94 : ms < 130 ? .97 : 1;
          g.save(); g.translate(X + 21, Y + 21); g.rotate(rr * Math.PI / 2); g.scale(sc, sc); const im = IM.tile[PIPE_SHAPE[a.from]]; if (im) g.drawImage(im, -21, -21); g.restore(); continue;
        }
        const sh = PIPE_SHAPE[shown[i]], im = IM.tile[sh]; if (im) g.drawImage(im, X, Y);
        const k = wetIdx.get(i);
        if (k !== undefined && lvl > k) { const n = ch.chain[k], f = Math.min(1, lvl - k); fitW(42, 42); water(tilePts(n.inB, n.outB, f), IM.tmask[sh], i); g.drawImage(wc, X, Y); }
      }
      /* 3) 들어오는 배관(늘 물) · 정수기 · 물통 기포 */
      if (IM.inlet) { g.drawImage(IM.inlet, inX, inY); fitW(IMG.inlet.w, 42); water([[0, 21], [IMG.inlet.w, 21]], IM.inletM, 7); g.drawImage(wc, inX, inY); }
      if (IM.disp) {
        g.drawImage(dispC || IM.disp, dX, dY);
        if (dbox && C.ENABLE_WATER_BUBBLES) {
          if (Math.random() < dt * (phase === 'fill' ? 12 : .7)) bub.push({ x: rand(dbox[0] + 2, dbox[2] - 2), y: dbox[3] - 2, v: rand(14, 26), r: Math.random() < .3 ? 2 : 1 });
          fitW(IM.dispM.width, IM.dispM.height);
          if (phase === 'fill' || phase === 'full') { wg.fillStyle = 'rgba(255,255,255,.35)'; wg.fillRect(0, dbox[1], wc.width, 2 + Math.round((phase === 'full' ? 1 : fillT) * 3)); }
          wg.fillStyle = 'rgba(255,255,255,.85)';
          for (let k = bub.length - 1; k >= 0; k--) { const b = bub[k]; b.y -= b.v * dt; b.x += Math.sin(t * 6 + k) * dt * 3; if (b.y < dbox[1]) { bub.splice(k, 1); continue; } wg.fillRect(Math.round(b.x), Math.round(b.y), b.r, b.r); }
          wg.globalCompositeOperation = 'destination-in'; wg.drawImage(IM.dispM, 0, 0); wg.globalCompositeOperation = 'source-over'; g.drawImage(wc, dX, dY);
        }
      }
      /* 4) 나가는 배관 · 선반 · 컵 · 물줄기 */
      if (IM.outlet) {
        g.drawImage(IM.outlet, outX, outY);
        if (po > 0) { const nz = IMG.outlet.nozzle, pts = [[0, IMG.outlet.row_y], [nz[0] - 8, IMG.outlet.row_y]]; for (let k = 1; k <= 6; k++) { const an = -Math.PI / 2 + Math.PI / 2 * k / 6; pts.push([nz[0] - 8 + 8 * Math.cos(an + Math.PI / 2) * 0 + 8 * Math.sin(Math.PI / 2 * k / 6), IMG.outlet.row_y + 8 - 8 * Math.cos(Math.PI / 2 * k / 6)]); } pts.push([nz[0], nz[1]]);
          let L = 0; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
          const cut = [pts[0]]; let s = po * L; for (let k = 1; k < pts.length && s > 0; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); const r = Math.min(1, s / l); cut.push([pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * r, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * r]); s -= l; }
          fitW(IMG.outlet.w, IMG.outlet.h); water(cut, IM.outletM, 3); g.drawImage(wc, outX, outY); }
      }
      if (IM.shelf) g.drawImage(IM.shelf, shX, shY);
      if (IM.cup) {
        g.drawImage(IM.cup, cupX, cupY);
        const lv = phase === 'full' ? 1 : phase === 'fill' ? fillT : 0;
        if (lv > 0 && cbox) {
          fitW(IM.cupM.width, IM.cupM.height); const bot = cbox[3] + 1, top = cbox[1];
          if (CI.clear) { const sy = bot - (bot - top) * lv; wg.fillStyle = 'rgba(64,160,245,.62)'; wg.fillRect(0, sy, wc.width, bot - sy + 1); wg.fillStyle = '#d6f3ff'; wg.fillRect(0, Math.round(sy), wc.width, 1); }
          else { wg.fillStyle = `rgba(52,140,230,${(.25 + .7 * lv).toFixed(2)})`; wg.fillRect(0, 0, wc.width, wc.height); wg.fillStyle = 'rgba(220,245,255,.8)'; const yy = Math.round(top + (bot - top) * (1 - lv) * .5); wg.fillRect(cbox[0] + 2 + Math.round(Math.sin(t * 9) * 1.5), yy, Math.max(2, (cbox[2] - cbox[0]) * .5), 1); }
          wg.fillStyle = '#ffffff'; for (let k = 0; k < 3; k++) wg.fillRect(Math.round(cbox[0] + (k * 7 + t * 13) % Math.max(1, cbox[2] - cbox[0])), Math.round(bot - ((t * 20 + k * 9) % Math.max(2, (bot - top) * lv))), 1, 1);
          wg.globalCompositeOperation = 'destination-in'; wg.drawImage(IM.cupM, 0, 0); wg.globalCompositeOperation = 'source-over'; g.drawImage(wc, cupX, cupY);
        }
        if (phase === 'fill') { const sy = cupY + (cbox ? cbox[3] - (cbox[3] - cbox[1]) * fillT : CI.top[1]); g.fillStyle = '#3aa0ee'; g.fillRect(Math.round(nzX) - 1 + (Math.floor(t * 30) % 2), Math.round(nzY), 2, Math.max(0, Math.round(sy - nzY))); g.fillStyle = '#bfeaff'; g.fillRect(Math.round(nzX) - 1, Math.round(nzY), 1, Math.max(0, Math.round(sy - nzY)));
          if (Math.random() < dt * 30) fx.push({ x: nzX + rand(-3, 3), y: sy, vx: rand(-18, 18), vy: rand(-28, -8), a: 1, col: '#9fe0ff' }); }
      }
      /* 5) 앞 소품 */
      if (IM.front) g.drawImage(IM.front, 0, 19);   // 연필꽂이 · 물병이 배관판 맨 아랫줄을 가리던 것을 책상 아래쪽으로 내림
      /* 6) 새는 물 · 연결 빛 · 파티클 · 선택 표시 */
      if (C.ENABLE_WATER_LEAK_EFFECT && !ch.cup && !done && lvl >= ch.chain.length - 1e-6 && !anim.some(Boolean)) {
        const e = ch.end, p = e.i < 0 ? [OX, rowY(r0)] : (() => { const [x, y] = tileXY(e.i), d = DV[e.b] || [0, 0]; return [x + 21 + d[0] * 20, y + 21 + d[1] * 20]; })();
        if (Math.random() < dt * 2.6 && drops.length < 14) { drops.push({ x: p[0] + rand(-1.5, 1.5), y: p[1] + 3, vy: rand(6, 14), a: 1, y0: p[1] }); if (Math.random() < .5) SND.drip(); if (Math.random() < .2) SND.leak(); }
      }
      for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.vy += 160 * dt; d.y += d.vy * dt; d.a -= dt * 1.6; if (d.a <= 0 || d.y > d.y0 + 26) { if (d.y > d.y0 + 26) plip(d.x, d.y); drops.splice(k, 1); continue; } }
      for (let k = glows.length - 1; k >= 0; k--) { const gl = glows[k]; gl.t += dt; const a = 1 - gl.t / .22; if (a <= 0) { glows.splice(k, 1); continue; }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(120,210,255,${(a * .55).toFixed(2)})`; g.beginPath(); g.arc(gl.x, gl.y, 5 + gl.t * 22, 0, 6.29); g.fill(); g.globalCompositeOperation = 'source-over';
        g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; g.fillRect(Math.round(gl.x) - 1, Math.round(gl.y) - 4, 2, 8); }
      for (let k = fx.length - 1; k >= 0; k--) { const p = fx[k]; p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.4; if (p.a <= 0) { fx.splice(k, 1); continue; } g.globalAlpha = p.a; g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); g.globalAlpha = 1; }
      if (!done && hover >= 0) { const [X, Y] = tileXY(hover); g.strokeStyle = shown[hover] ? 'rgba(255,216,106,.75)' : 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.strokeRect(X + 1.5, Y + 1.5, 39, 39); }
      if (flash) { flash.t += dt; const [X, Y] = tileXY(flash.i), a = 1 - flash.t / .26; if (a <= 0) flash = null; else if (flash.deny) { g.fillStyle = `rgba(255,255,255,${(a * .15).toFixed(2)})`; g.fillRect(X + 2, Y + 2, 38, 38); }
        else { g.fillStyle = `rgba(255,240,200,${(a * .16).toFixed(2)})`; g.fillRect(X + 1, Y + 1, 40, 40); } }
      /* 남은 시간 */
      const ms = Math.max(0, c.limit - c.elapsed()), s = phase === 'time' ? 0 : Math.ceil(ms / 1000); tmB.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('warn', s <= 10 && !done);
    };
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
    /* ---------- v12.5 효과: 분위기 5곳(햇살 · 네온 · 비 · 노을 · 깜박이는 형광등) · 돌릴 때 불꽃 · 물길을 달리는 빛 · 새는 물과 김 · 물길 계기 · 끝 장면. 규칙은 위쪽 그대로 ---------- */
    const mkc = FXL.mk, R0 = (a, b) => a + mathRandom() * (b - a), P1 = a => a[Math.floor(mathRandom() * a.length)], TAU = 6.2832;
    const LG = (q, a, s) => { const v = q.createLinearGradient(...a); s.forEach((x, i) => Array.isArray(x) ? v.addColorStop(x[0], x[1]) : v.addColorStop(i / (s.length - 1), x)); return v; }, RG = (q, x, y, r, s) => { const v = q.createRadialGradient(x, y, 0, x, y, r); s.forEach((z, i) => Array.isArray(z) ? v.addColorStop(z[0], z[1]) : v.addColorStop(i / (s.length - 1), z)); return v; };
    const RRc = (q, x, y, w, hh, r, f, st, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 2; q.stroke(); } };
    const BODY = "'IBM Plex Sans KR','Malgun Gothic','Apple SD Gothic Neo',sans-serif", TXT = (q, s, x, y, px, col, al, w) => { q.font = `${w || 700} ${px}px ${BODY}`; q.textAlign = al || 'left'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); return q.measureText(s).width; };
    const FS = { t: 0, at: performance.now(), dt: 0, win: -1, time: -1, cues: [], pts: [], lv: 0, stage: 0, stT: 9, gz: 0, spins: [], runs: [], steam: 0, puffs: [], fl: 1, fq: [], fNext: 2.2, boltA: 0, bolt: 5 + R0(0, 4), sol: null, card: null, sip: 0, wOn: 0, ice: [], mk: 0 };
    const cue = (s, fn) => FS.cues.push([s, fn]);
    const lastOf = (st, why) => { if (TST) window.__pipeLast = { st, map: mi, why, t: +FS.t.toFixed(2), clicks, relax: !!c.relax }; };
    const MD = {
      office: { n: '햇살 드는 아침 탕비실', mul: '#fff0d2', prop: '#fff6e2', board: '#fff2dc', floor: ['#d79a5c', '#9a6230'], rail: '#f4e2bd', dust: 'gold' },
      night: { n: '네온 비치는 밤 탕비실', mul: '#a08ee0', prop: '#c0b2f4', board: '#a79ce6', floor: ['#45356a', '#1e1734'], rail: '#33285a', dust: 'pink' },
      cafeteria: { n: '비 내리는 구내식당', mul: '#8fa9c2', prop: '#c3d5e6', board: '#a9bdd2', floor: ['#7f93a6', '#4c5c6c'], rail: '#5d7186', dust: 'ice' },
      meeting: { n: '노을 지는 휴게 공간', mul: '#ffb48a', prop: '#ffd2b0', board: '#f0ab92', floor: ['#a85a3e', '#5c2a36'], rail: '#8a4550', dust: 'orange' },
      maint: { n: '형광등이 깜박이는 시설관리실', mul: '#7e9490', prop: '#b4c6c0', board: '#93a8a2', floor: ['#4c5a57', '#262f2e'], rail: '#3a4644', dust: 'green' }
    }[bgId];
    const sty = h('style', { id: 'ppx-css' }, '.ppx-b,.ppx-m,.ppx-f{position:absolute;left:0;top:0;width:852px;height:548px;pointer-events:none;opacity:0;transition:opacity .2s}.pp-ready .ppx-b,.pp-ready .ppx-m,.pp-ready .ppx-f{opacity:1}.pp-ready.ppx-over .pp-hud,.pp-ready.ppx-over .pp-tm{opacity:0;transition:opacity .15s}.pp-ready.ppx-fin .pp-cv{opacity:0;transition:none}.pp-ready.ppx-late .pp-hud{opacity:0;transition:opacity .15s}.pp-root .pp-hud{font:700 17px/19px ' + BODY + '}.work.low:has(.pp-root){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.pp-root) #lowfx{animation:none;opacity:.5}.work.low:has(.ppx-over){box-shadow:none}.work.low:has(.ppx-over) #lowfx{display:none}');
    document.head.append(sty);
    c.cleanup(() => { sty.remove(); FXL.clear(); if (TST && !window.__pipeLast && done !== true) lastOf('fail', '시간 초과'); if (window.__toegun && window.__toegun.pipe === HOOK) delete window.__toegun.pipe; });
    let HOOK = null;
    const FACES = {}; for (const f of ['idle', 'smug', 'sus', 'down']) { FACES[f] = new Image(); FACES[f].src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const SIDS = ['02', '03', '04', '05', '06', '07', '08', '09', '10'], SNM = ['김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양']; let si = TST && TST.staff != null && SIDS.includes(String(TST.staff)) ? SIDS.indexOf(String(TST.staff)) : Math.floor(mathRandom() * 9), ACT = null; if (!(TST && TST.staff != null) && si === window.__pipeWho) si = (si + 1 + Math.floor(mathRandom() * 8)) % 9; window.__pipeWho = si; staffParts(SIDS[si], 214 * FXS, p => { ACT = p; });

    /* ---- 미리 굽는 조각 ---- */
    const bake = (w, hh, fn, s) => { const [k, q] = mkc(w, hh, s); fn(q); return k; };
    const DROP = bake(12, 18, q => { q.fillStyle = LG(q, [0, 2, 0, 17], ['#e9faff', '#7cc8ff', '#2f86dc']); q.beginPath(); q.moveTo(6, 1); q.bezierCurveTo(7, 6, 11, 8, 11, 12); q.arc(6, 12, 5, 0, Math.PI); q.bezierCurveTo(1, 8, 5, 6, 6, 1); q.fill(); q.fillStyle = 'rgba(255,255,255,.9)'; q.beginPath(); q.ellipse(4.2, 11.5, 1.3, 2.4, .2, 0, TAU); q.fill(); });
    const MIST = bake(48, 48, q => { for (const [x, y, r] of [[24, 24, 22], [16, 20, 13], [32, 19, 14], [27, 31, 14]]) { q.fillStyle = RG(q, x, y, r, ['rgba(236,248,255,.5)', 'rgba(236,248,255,0)']); q.fillRect(0, 0, 48, 48); } });
    const SPINC = { steel: ['white', 'ice'], copper: ['orange', 'gold'], acrylic: ['blue', 'ice'], pvc: ['white', 'gold'], industrial: ['gold', 'orange'] }[mat];
    const SPIN = bake(120, 120, q => { q.translate(60, 60); for (const a of [0, Math.PI]) for (let i = 0; i < 14; i++) { q.strokeStyle = `rgba(${FXL.RGB[SPINC[1]]},${(i / 14 * .95).toFixed(2)})`; q.lineWidth = 1.5 + i * .32; q.beginPath(); q.arc(0, 0, 50, a + i * .13, a + i * .13 + .16); q.stroke(); } for (const a of [0, Math.PI]) { q.save(); q.rotate(a + 14 * .13 + .1); q.translate(50, 0); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(-8, -3); q.lineTo(8, -3); q.lineTo(0, 10); q.fill(); q.restore(); } });
    const CAUS = bake(300, 180, q => { const r = mathRandom() * 9; q.lineCap = 'round'; q.strokeStyle = 'rgba(170,228,255,.55)'; for (let j = 0; j < 11; j++) { q.lineWidth = 3 + (j % 3) * 1.6; q.beginPath(); for (let x = 0; x <= 300; x += 6) { const y = 8 + j * 16 + Math.sin(x * .05 + j * 1.7 + r) * 9 + Math.sin(x * .11 + j) * 5; x ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); q.beginPath(); for (let y = 0; y <= 180; y += 6) { const x = 14 + j * 28 + Math.sin(y * .06 + j * 2.1) * 12; y ? q.lineTo(x, y) : q.moveTo(x, y); } q.stroke(); } q.globalCompositeOperation = 'destination-in'; q.setTransform(1, 0, 0, .6, 0, 0); q.fillStyle = RG(q, 150, 150, 150, ['#fff', 'rgba(255,255,255,0)']); q.fillRect(0, 0, 300, 300); }, .34);
    const tintIm = (im, col) => { if (!im || im.tinted) return im; const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const q = k.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = col; q.fillRect(0, 0, k.width, k.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); k.tinted = true; return k; };
    const neonT = (q, s, x, y, px, col, a) => { q.save(); q.font = `900 ${px}px 'Malgun Gothic','Apple SD Gothic Neo',sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.globalAlpha = a == null ? 1 : a; q.shadowColor = col; q.shadowBlur = 26; q.fillStyle = col; q.fillText(s, x, y); q.fillText(s, x, y); q.shadowBlur = 4; q.fillStyle = '#fff'; q.globalAlpha *= .85; q.fillText(s, x, y); q.restore(); };
    /* 비 오는 창 두 곳의 자리 */
    const WINR = [[146, -4, 560, 70], [774, 118, 72, 222]];
    let SHAFT = null, NEON = [], CONE = null, BEAM = null, TUBE = null;

    /* ---- 배경(한 번만 구움): 도트 배경 그대로 + 하늘 · 빛 · 그림자를 분위기마다 다르게 ---- */
    const paintRoom = q => {
      q.imageSmoothingEnabled = false; const add = fn => { q.save(); q.globalCompositeOperation = 'lighter'; fn(); q.restore(); }, poly = (p, f) => { q.fillStyle = f; q.beginPath(); for (let i = 0; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.closePath(); q.fill(); };
      if (IM.sky) q.drawImage(IM.sky, 0, 0, 852, 548);
      if (bgId === 'office') { q.fillStyle = LG(q, [0, 0, 0, 140], ['rgba(70,170,250,.35)', 'rgba(255,250,220,.25)']); q.fillRect(0, 0, 852, 140); add(() => { q.fillStyle = RG(q, 232, 18, 190, [[0, 'rgba(255,252,220,1)'], [.12, 'rgba(255,246,190,.95)'], [.2, 'rgba(255,230,150,.45)'], [1, 'rgba(255,220,140,0)']]); q.fillRect(40, -10, 400, 220); }); }
      if (bgId === 'night') { q.fillStyle = 'rgba(40,16,90,.28)'; q.fillRect(0, 0, 852, 140); }
      if (bgId === 'meeting') { q.fillStyle = LG(q, [0, 0, 0, 142], ['rgba(110,40,110,.35)', 'rgba(255,110,60,.45)', 'rgba(255,200,90,.6)']); q.fillRect(0, 0, 852, 142); add(() => { q.fillStyle = RG(q, 640, 66, 190, [[0, 'rgba(255,255,220,1)'], [.13, 'rgba(255,236,150,1)'], [.16, 'rgba(255,180,80,.7)'], [1, 'rgba(255,110,50,0)']]); q.fillRect(440, -130, 400, 400); }); q.fillStyle = 'rgba(92,30,70,.55)'; for (const [x, y, w] of [[560, 34, 90], [630, 48, 120], [250, 20, 110], [150, 40, 80], [700, 26, 70]]) { q.beginPath(); q.ellipse(x, y, w / 2, 3, 0, 0, TAU); q.fill(); } }
      /* 앞 소품을 책상 아래쪽으로 옮긴 만큼, 원래 자리의 그늘을 책상 결로 메움 */
      if (IM.bg) { const k = document.createElement('canvas'); k.width = 426; k.height = 274; const u = k.getContext('2d'), x0 = 88, x1 = bgId === 'cafeteria' ? 376 : bgId === 'night' ? 345 : 352, p = document.createElement('canvas'); p.width = x1 - x0; p.height = 26; const v = p.getContext('2d'); v.translate(0, 26); v.scale(1, -1); v.drawImage(IM.bg, x0, 236, x1 - x0, 26, 0, 0, x1 - x0, 26); v.setTransform(1, 0, 0, 1, 0, 0); v.globalCompositeOperation = 'destination-in'; const w = x1 - x0, m = v.createLinearGradient(0, 0, w, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(12 / w, '#000'); m.addColorStop(1 - 12 / w, '#000'); m.addColorStop(1, 'rgba(0,0,0,0)'); v.fillStyle = m; v.fillRect(0, 0, w, 26); u.drawImage(IM.bg, 0, 0); u.drawImage(p, x0, 210); IM.bg = tintIm(k, MD.mul); }
      const bg = IM.bg; if (bg) q.drawImage(bg, 0, 0, 852, 548); q.imageSmoothingEnabled = true;
      if (bgId === 'office') {
        SHAFT = bake(852, 548, k => { for (const [x, w] of [[64, 120], [214, 96], [326, 110], [560, 120], [700, 90]]) { k.fillStyle = LG(k, [0, 60, 0, 548], ['rgba(255,240,180,.62)', 'rgba(255,232,160,.3)', 'rgba(255,226,150,.06)']); k.beginPath(); k.moveTo(x, 56); k.lineTo(x + w, 56); k.lineTo(x + w + 200, 548); k.lineTo(x + 150, 548); k.fill(); } }, 1);
        add(() => { for (const [x, w] of [[196, 128], [366, 118], [520, 116], [690, 118]]) { poly([x, 414, x + w, 414, x + w + 66, 548, x + 52, 548], LG(q, [0, 412, 0, 548], ['rgba(255,232,150,.5)', 'rgba(255,226,150,.26)'])); } q.fillStyle = RG(q, 800, 250, 150, ['rgba(255,240,190,.4)', 'rgba(255,240,190,0)']); q.fillRect(650, 100, 202, 300); });
        q.fillStyle = 'rgba(120,70,20,.12)'; for (let i = 0; i < 9; i++) { q.save(); q.translate(806, 250); q.rotate(-1.5 + i * .37); q.beginPath(); q.ellipse(0, -36, 6, 30, 0, 0, TAU); q.fill(); q.restore(); } q.fillRect(790, 262, 34, 26); }
      if (bgId === 'night') {
        const S1 = [['야식 24시', 196, 32, 24, '#ff4fa0'], ['노래방', 616, 32, 24, '#33e0ff']]; q.save(); for (const [s, x, y, px, col] of S1) { RRc(q, x - (s.length * px * .46 + 9), y - 20, s.length * px * .92 + 18, 40, 7, '#0d0a20', col, 3); neonT(q, s, x, y + 1, px, col, .95); } q.restore();
        q.fillStyle = 'rgba(38,34,60,1)'; for (const x of [294, 550]) q.fillRect(x, 0, 6, 132);
        add(() => { q.fillStyle = RG(q, 60, 250, 330, ['rgba(255,50,150,.5)', 'rgba(255,50,150,0)']); q.fillRect(0, 0, 400, 548); q.fillStyle = RG(q, 800, 220, 300, ['rgba(30,190,255,.42)', 'rgba(30,190,255,0)']); q.fillRect(500, 0, 352, 548);
          for (const [x, w, v] of [[150, 90, '255,60,160'], [250, 40, '255,60,160'], [560, 80, '50,220,255'], [650, 36, '50,220,255'], [430, 30, '180,120,255']]) { q.fillStyle = LG(q, [0, 414, 0, 548], [`rgba(${v},.5)`, `rgba(${v},.05)`]); q.fillRect(x, 414, w, 134); } });
        /* 오른쪽 벽: 물방울 네온 */
        const dp = (lw, col, bl) => { q.save(); q.shadowColor = '#39c8ff'; q.shadowBlur = bl; q.strokeStyle = col; q.lineWidth = lw; q.lineJoin = 'round'; q.beginPath(); q.moveTo(813, 112); q.bezierCurveTo(818, 134, 838, 146, 838, 168); q.arc(813, 168, 25, 0, Math.PI); q.bezierCurveTo(788, 146, 808, 134, 813, 112); q.stroke(); q.beginPath(); q.arc(813, 168, 14, .4, 1.5); q.stroke(); q.restore(); }; q.fillStyle = 'rgba(12,8,34,.55)'; RRc(q, 778, 98, 70, 108, 10, 'rgba(12,8,34,.6)', '#4a3c86', 2); dp(6, '#2ab4ff', 26); dp(2.4, '#eafaff', 4); }
      if (bgId === 'cafeteria') {
        for (const [x, y, w, hh] of WINR) { RRc(q, x - 7, y - 7, w + 14, hh + 14, 3, '#c9d4de', '#5d6d7d', 2); q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.fillStyle = LG(q, [0, y, 0, y + hh], ['#3c4d63', '#62788f', '#8ba0b2']); q.fillRect(x, y, w, hh); for (let i = 0, a = x - 6; a < x + w; i++) { const bw = 22 + R0(0, 30), bh = hh * (.25 + R0(0, .45)); q.fillStyle = i % 2 ? 'rgba(44,60,80,.75)' : 'rgba(60,78,98,.7)'; q.fillRect(a, y + hh - bh, bw, bh); q.fillStyle = 'rgba(255,224,150,.55)'; for (let n = 0; n < 5; n++) q.fillRect(a + 4 + R0(0, bw - 9), y + hh - bh + 5 + R0(0, Math.max(1, bh - 10)), 3, 4); a += bw + 2; }
          for (let i = 0; i < w * hh / 420; i++) { const X = x + R0(0, w), Y = y + R0(0, hh), r = R0(.8, 2.6); q.fillStyle = 'rgba(214,236,250,.5)'; q.beginPath(); q.ellipse(X, Y, r * .8, r, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.8)'; q.fillRect(X - r * .4, Y - r * .5, 1, 1); } q.restore(); }
        q.fillStyle = '#c9d4de'; for (const x of [330, 518]) q.fillRect(x, -4, 7, 72); q.fillRect(774, 226, 72, 6); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(140, 66, 572, 3);
        add(() => { for (const [x, w] of [[170, 70], [300, 34], [470, 90], [640, 40], [790, 46]]) { q.fillStyle = LG(q, [0, 414, 0, 548], ['rgba(150,190,226,.4)', 'rgba(150,190,226,.02)']); q.fillRect(x, 414, w, 134); } }); q.fillStyle = LG(q, [0, 0, 0, 548], ['rgba(20,36,60,0)', 'rgba(20,36,60,.16)', 'rgba(16,28,48,.34)']); q.fillRect(0, 0, 852, 548);
        q.fillStyle = 'rgba(190,220,244,.35)'; for (const [x, y, w] of [[70, 512, 60], [212, 526, 46], [664, 520, 80], [770, 498, 44]]) { q.beginPath(); q.ellipse(x, y, w, 7, 0, 0, TAU); q.fill(); } }
      if (bgId === 'meeting') {
        SHAFT = bake(852, 548, k => { for (const [x, w] of [[90, 80], [250, 110], [430, 100], [610, 120], [790, 90]]) { k.fillStyle = LG(k, [0, 80, 0, 548], ['rgba(255,170,80,.7)', 'rgba(255,120,60,.34)', 'rgba(255,90,70,.05)']); k.beginPath(); k.moveTo(x, 80); k.lineTo(x + w, 80); k.lineTo(x + w - 250, 548); k.lineTo(x - 320, 548); k.fill(); } }, 1);
        add(() => { for (const x of [-60, 110, 300, 500, 690]) poly([x + 70, 414, x + 190, 414, x + 112, 548, x - 30, 548], LG(q, [0, 414, 0, 548], ['rgba(255,150,60,.5)', 'rgba(255,90,60,.22)'])); q.fillStyle = RG(q, 700, 180, 330, ['rgba(255,150,70,.4)', 'rgba(255,120,60,0)']); q.fillRect(370, 0, 482, 510); }); q.fillStyle = LG(q, [0, 0, 420, 0], ['rgba(70,16,80,.4)', 'rgba(70,16,80,0)']); q.fillRect(0, 142, 420, 406); }
      if (bgId === 'maint') {
        q.fillStyle = 'rgba(4,12,16,.42)'; q.fillRect(0, 0, 852, 548);
        CONE = bake(852, 548, k => { k.fillStyle = RG(k, 207, 36, 560, [[0, 'rgba(214,255,232,.85)'], [.12, 'rgba(190,246,220,.45)'], [.5, 'rgba(150,220,196,.18)'], [1, 'rgba(120,200,180,0)']]); k.fillRect(0, 0, 852, 548); k.save(); k.beginPath(); k.rect(0, 414, 852, 134); k.clip(); k.translate(250, 440); k.scale(1, .24); k.fillStyle = RG(k, 0, 0, 380, ['rgba(190,246,220,.42)', 'rgba(180,240,214,0)']); k.fillRect(-400, -400, 800, 900); k.restore(); }, 1);
        q.strokeStyle = '#20282a'; q.lineWidth = 2; q.beginPath(); q.moveTo(136, 0); q.lineTo(136, 20); q.moveTo(278, 0); q.lineTo(278, 20); q.stroke(); poly([122, 18, 292, 18, 302, 32, 112, 32], LG(q, [0, 18, 0, 32], ['#8b9896', '#4c5856'])); RRc(q, 118, 31, 178, 8, 4, '#5b6b66', '#20282a', 1.5);
        TUBE = bake(200, 40, k => { k.fillStyle = 'rgba(200,255,228,.4)'; RRc(k, 4, 8, 192, 24, 12, 'rgba(200,255,228,.25)'); RRc(k, 11, 15, 178, 9, 4.5, '#f4fff8'); });
        /* 오른쪽 벽: 경고판 + 비상등 */
        RRc(q, 780, 176, 64, 78, 5, '#e0b62a', '#191d1e', 3); q.save(); q.beginPath(); q.rect(782, 178, 60, 12); q.clip(); q.fillStyle = '#191d1e'; for (let x = 770; x < 850; x += 16) poly([x, 190, x + 8, 190, x + 18, 178, x + 10, 178], '#191d1e'); q.restore(); poly([812, 196, 830, 226, 794, 226], '#191d1e'); q.fillStyle = '#e0b62a'; q.fillRect(810.4, 206, 3.4, 10); q.fillRect(810.4, 218.6, 3.4, 3.4); TXT(q, '정비 중', 812, 240, 14, '#191d1e', 'center', 900);
        RRc(q, 796, 150, 32, 10, 2, '#3c4644', '#15191a', 2); q.fillStyle = LG(q, [798, 0, 826, 0], ['#8a1410', '#ff6a50', '#8a1410']); q.beginPath(); q.moveTo(799, 150); q.lineTo(799, 138); q.arc(812, 138, 13, Math.PI, 0); q.lineTo(825, 150); q.fill(); }
      q.fillStyle = LG(q, [0, 470, 0, 548], ['rgba(10,8,20,0)', 'rgba(10,8,20,.34)']); q.fillRect(0, 470, 852, 78); };

    /* ---- 움직이는 분위기(배관판 뒤) ---- */
    const motes = Array.from({ length: RM ? 8 : 26 }, () => ({ x: R0(0, 852), y: R0(0, 548), s: R0(1.6, 4.4), p: R0(0, 6), v: R0(4, 14) }));
    const rain = Array.from({ length: 64 }, (_, i) => { const w = WINR[i < 48 ? 0 : 1]; return { w, x: R0(0, w[2]), y: R0(0, w[3]), v: R0(260, 420), l: R0(10, 22) }; }), run1 = Array.from({ length: 9 }, (_, i) => { const w = WINR[i < 6 ? 0 : 1]; return { w, x: R0(6, w[2] - 6), y: R0(0, w[3]), v: R0(14, 44), s: R0(.5, .9) }; });
    const flicker = dt => { if (bgId !== 'maint') return; if (RM) { FS.fl = .9; return; } if (FS.fq.length) { FS.fq[0][0] -= dt; if (FS.fq[0][0] <= 0) FS.fq.shift(); FS.fl = FS.fq.length ? FS.fq[0][1] : 1; if (!FS.fq.length) { FS.fNext = R0(2.4, 5); } } else if ((FS.fNext -= dt) <= 0) { FS.fq = P1([[[.07, .15], [.22, .9], [.06, .3], [.3, 1]], [[.12, .1], [.35, .7]], [[.05, .4], [.1, 1], [.28, .12], [.2, .8]]]).map(a => a.slice()); FXL.burst(290, 38, 7, { c: ['white', 'green'], sp: 110, ang: 1.6, spread: 1, g: 420, life: .5, s: 2 }); } };
    /* 느린 빛 · 먼지는 두 장에 한 번만 다시 그림(비는 매번) */
    let mHalf = 0; const moodStep = dt => { if (bgId === 'cafeteria') { moodDraw(mg, dt); return; } mHalf += dt; if (++FS.mk % 2) { moodDraw(mg, mHalf); mHalf = 0; } };
    const moodDraw = (q, dt) => { q.drawImage(bkC, 0, 0, 852, 548); const T = FS.t; q.globalCompositeOperation = 'lighter';
      if (SHAFT) { q.globalCompositeOperation = 'source-over'; q.globalAlpha = .56 + .22 * Math.sin(T * .7) + .08 * Math.sin(T * 1.9); q.drawImage(SHAFT, Math.sin(T * .23) * 16, 0, 852, 548); q.globalAlpha = 1; q.globalCompositeOperation = 'lighter'; }
      if (bgId === 'night') { const a = Math.sin(T * 2.1) > -.72 ? 1 : .15, b = Math.sin(T * 1.3 + 2) > -.8 ? 1 : .2, k = .5 + .5 * Math.sin(T * .9); FXL.spr(q, 'glow', 'pink', 196, 36, 170, .5 * a); FXL.spr(q, 'glow', 'blue', 616, 36, 170, .5 * b); FXL.spr(q, 'glow', 'pink', 40, 330, 210, .34 * k); FXL.spr(q, 'glow', 'blue', 812, 160, 110, .45 + .25 * Math.sin(T * 3)); FXL.spr(q, 'glow', 'violet', 780, 470, 190, .4 * (1 - k)); const cx = (T * 190) % 2600 - 300; if (cx < 1150 && !RM) FXL.spr(q, 'glow', 'gold', cx, 440, 130, .3); }
      if (bgId === 'cafeteria') { if (!RM && (FS.bolt -= dt) <= 0) { FS.bolt = R0(7, 12); FS.boltA = 1; } FS.boltA = Math.max(0, FS.boltA - dt * 2.4); if (FS.boltA > 0) { q.fillStyle = `rgba(214,232,255,${(FS.boltA * FS.boltA * .65).toFixed(3)})`; for (const [x, y, w, hh] of WINR) q.fillRect(x, y, w, hh); FXL.spr(q, 'glow', 'ice', 420, 60, 420, FS.boltA * .4); }
        q.globalCompositeOperation = 'source-over'; q.save(); q.beginPath(); for (const w of WINR) q.rect(...w); q.clip(); q.strokeStyle = 'rgba(214,236,252,.62)'; q.lineWidth = 1.4; q.beginPath(); for (const p of rain) { p.y += p.v * dt * (RM ? .4 : 1); if (p.y > p.w[3] + 10) { p.y = -p.l; p.x = R0(0, p.w[2] + 20); } const X = p.w[0] + p.x, Y = p.w[1] + p.y; q.moveTo(X, Y); q.lineTo(X - p.l * .22, Y + p.l); } q.stroke();
        for (const p of run1) { p.y += p.v * dt * (.4 + Math.max(0, Math.sin(T * 1.7 + p.x))); if (p.y > p.w[3] + 12) { p.y = -8; p.x = R0(6, p.w[2] - 6); } const X = p.w[0] + p.x, Y = p.w[1] + p.y; q.fillStyle = 'rgba(222,240,252,.22)'; q.fillRect(X - 1, Y - 26, 2, 26); q.drawImage(DROP, X - 5 * p.s, Y - 8 * p.s, 10 * p.s, 15 * p.s); } q.restore();
        q.strokeStyle = 'rgba(214,236,252,.4)'; q.lineWidth = 1.3; for (let i = 0; i < 4; i++) { const u = (T * .55 + i * .27) % 1, [x, y] = [[70, 512], [212, 526], [676, 520], [780, 498]][i]; q.globalAlpha = 1 - u; q.beginPath(); q.ellipse(x, y, 6 + u * 34, 1.4 + u * 5, 0, 0, TAU); q.stroke(); } q.globalAlpha = 1; q.globalCompositeOperation = 'lighter'; }
      if (bgId === 'meeting') { FXL.spr(q, 'glow', 'gold', 640, 66, 96 + 6 * Math.sin(T * 1.4), .7); q.globalCompositeOperation = 'source-over'; q.strokeStyle = 'rgba(50,16,40,.85)'; q.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = (T * 20 + i * 17) % 1000 - 60, y = 24 + (i % 3) * 8 + Math.sin(T + i) * 2, f = Math.sin(T * 7 + i) * 3.4; q.beginPath(); q.moveTo(x - 7, y - f); q.quadraticCurveTo(x - 3, y - 2, x, y); q.quadraticCurveTo(x + 3, y - 2, x + 7, y - f); q.stroke(); } q.globalCompositeOperation = 'lighter'; }
      if (CONE) { q.globalCompositeOperation = 'source-over'; q.globalAlpha = .15 + .85 * FS.fl; q.drawImage(CONE, 0, 0, 852, 548); q.globalCompositeOperation = 'lighter'; q.globalAlpha = .1 + .9 * FS.fl; q.drawImage(TUBE, 107, 15, 200, 40); q.globalAlpha = 1; const rd = .5 + .5 * Math.sin(T * 2.6); FXL.spr(q, 'glow', 'red', 812, 140, 40 + rd * 60, .35 + .5 * rd); for (let i = 0; i < 2; i++) { const a = T * (2.6 + i) + i * 2; q.fillStyle = '#e8fff4'; q.fillRect(207 + Math.cos(a) * (40 + i * 22), 54 + Math.sin(a * 1.7) * 13, 3, 3); } }
      if (bgId !== 'cafeteria') for (const m of motes) { m.y -= m.v * dt * (bgId === 'maint' ? -.5 : 1); m.x += Math.sin(T * .8 + m.p) * dt * 9; if (m.y < -6) m.y = 554; if (m.y > 556) m.y = -4; FXL.spr(q, 'glow', MD.dust, m.x, m.y, m.s * 1.7, .35 + .4 * Math.sin(T * 1.6 + m.p)); }
      /* 물이 흐를수록 책상에 물빛이 어른거림 */
      const w = Math.min(1, FS.gz / 8); if (w > .05) { q.globalAlpha = w * .2; q.drawImage(CAUS, -60 + Math.sin(T * .8) * 14, 396 + Math.cos(T * .6) * 5, 480, 170); q.drawImage(CAUS, 420 + Math.cos(T * .7) * 14, 392 + Math.sin(T * .9) * 5, 480, 170); }
      q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };

    /* ---- 물길 자리 계산(852 좌표) ---- */
    const D2 = p => [p[0] * 2, p[1] * 2], endPt = () => { const e = ch.end; if (!e) return [outX * 2, rowY(r1) * 2]; if (e.i < 0) return [OX * 2, rowY(r0) * 2]; const [x, y] = tileXY(e.i), d = DV[e.b] || [0, 0]; return [(x + 21 + d[0] * 20) * 2, (y + 21 + d[1] * 20) * 2]; };
    const mkPts = cc => cc.chain.map(n => { const [X, Y] = tileXY(n.i); return tilePts(n.inB, n.outB, 1).map(p => [(X + p[0]) * 2, (Y + p[1]) * 2]); });
    const posAt = (pts, u) => { if (u <= 0 || !pts.length) return [OX * 2 + Math.max(-1, u) * 60, rowY(r0) * 2]; const k = Math.min(pts.length - 1, Math.floor(u)); return along(pts[k], Math.min(1, u - k)); };
    const mid = i => { const [X, Y] = tileXY(i); return [(X + 21) * 2, (Y + 21) * 2]; };
    const NOTE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349, 2637, 2794, 3136, 3520, 3729, 3951];
    const STG = [[0, '멈춤', '#8fa4b8'], [1, '졸졸', '#7cc8ff'], [3, '주르륵', '#5ae0f0'], [5, '콸콸', '#b79cff'], [8, '폭포!', '#ffd24a']], stageOf = n => n >= 8 ? 4 : n >= 5 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
    /* 회전: 재질마다 다른 색 불꽃 + 돌아가는 고리(누른 조각이면 언제나 똑같음 — 맞고 틀림은 알려 주지 않음) */
    const tapFx = i => { const [x, y] = mid(i); FS.spins = FS.spins.filter(s => s.i !== i); FS.spins.push({ i, x, y, t: 0, r: R0(0, 6) }); FXL.flare(x, y, 58, SPINC[1], .28, .55); for (const a of [.8, 2.36, 3.93, 5.5]) FXL.burst(x + Math.cos(a) * 34, y + Math.sin(a) * 34, RM ? 2 : 5, { c: SPINC, sp: 210, ang: a + 1.2, spread: .6, g: 380, life: .42, s: 2.6, drag: 2 }); noise(.03, 'highpass', 5200, .035); tone(2350 + (clicks % 4) * 160, .018, 'square', .012); };
    const snapFx = i => { const [x, y] = mid(i); FXL.ring(x, y, 46, SPINC[0], 3, .24); FXL.burst(x, y, RM ? 2 : 6, { c: SPINC, sp: 150, g: 300, life: .3, s: 2, w: 64, h: 64 }); tone(1480, .02, 'square', .016); tone(740, .035, 'triangle', .03, .018); };
    const denyFx = i => { const [x, y] = mid(i); FXL.ring(x, y, 26, 'ice', 2, .25); };
    const linkFx = (old, nc) => { FS.pts = mkPts(nc); FS.runs.length = 0; if (FS.time >= 0) return; if (nc.chain.length > old.chain.length) FS.runs.push({ u: -1, to: nc.chain.length, v: 14 + nc.chain.length, pts: FS.pts }); if (nc.chain.length < old.chain.length && lvl < FS.lv) { const [x, y] = endPt(); noise(.22, 'lowpass', 900, .03); for (let k = 0; k < 6; k++) drops.push({ x: x / 2 + R0(-3, 3), y: y / 2, vy: R0(-26, 8), a: 1, y0: y / 2 }); } };
    const plip = (x, y) => { FXL.ring(x * 2, y * 2, 9, 'blue', 1.6, .26); if (!RM) FXL.burst(x * 2, y * 2, 3, { k: 'glow', c: 'ice', sp: 46, ang: -1.57, spread: 1, g: 240, life: .24, s: 2.4 }); };

    /* ---- 물길 계기(책상 아래쪽, 배관판을 가리지 않음) ---- */
    const GX0 = 240, GY0 = 493, GBASE = bake(376, 50, q => { RRc(q, 3, 6, 370, 42, 12, 'rgba(0,0,0,.4)'); RRc(q, 3, 2, 370, 42, 12, LG(q, [0, 2, 0, 44], ['#48566e', '#2a3448', '#1b2232']), '#10141e', 3); RRc(q, 6, 4.5, 364, 14, 9, 'rgba(255,255,255,.1)'); for (const x of [12, 364]) for (const y of [10, 36]) { q.fillStyle = '#9fb0c8'; q.beginPath(); q.arc(x, y, 2.2, 0, TAU); q.fill(); } RRc(q, 104, 10, 176, 26, 13, '#0b1422', '#c9a24a', 2.6); });
    const GTOP = bake(180, 30, q => { q.fillStyle = '#28324a'; q.beginPath(); q.rect(0, 0, 180, 30); q.roundRect(1.5, 2.5, 175, 25, 12.5); q.save(); q.beginPath(); q.rect(1, 2, 176, 26); q.roundRect(1.5, 2.5, 175, 25, 12.5); q.fill('evenodd'); q.restore(); RRc(q, 1.3, 2.3, 175.4, 25.4, 12.7, null, '#c9a24a', 2.4); RRc(q, 4, 5, 168, 6, 3, 'rgba(255,255,255,.34)'); q.fillStyle = 'rgba(255,255,255,.5)'; for (const n of [1, 3, 5, 8]) q.fillRect(2 + n / 12 * 172, 20, 2, 7); });
    const GLIQ = [1, 2, 3, 4].map(k => bake(340, 26, q => { q.fillStyle = LG(q, [0, 0, 0, 26], [['#a8dcff', '#3a96ea', '#1d5cb4'], ['#b4fbff', '#2fc4e4', '#1678b0'], ['#e0ccff', '#8a7af0', '#4a48c0'], ['#fff0b0', '#ff9ac0', '#6a7cff']][k - 1]); q.beginPath(); q.moveTo(0, 26); for (let x = 0; x <= 340; x += 3) q.lineTo(x, 2.4 + Math.sin(x * TAU / 52.33) * (1 + k * .25) + Math.sin(x * TAU / 26.17) * .5); q.lineTo(340, 26); q.fill(); q.strokeStyle = 'rgba(255,255,255,.7)'; q.lineWidth = 1.4; q.stroke(); }));
    let gtK = '', gtC = null; const gText = () => { const k = FS.lv + '|' + FS.stage; if (k === gtK) return gtC; gtK = k; return gtC = bake(376, 50, q => { const w = TXT(q, '물길', 22, 23.5, 14.5, '#b9c8dc'); TXT(q, FS.lv + '칸', 22 + w + 6, 23.5, 18, '#fff', 'left', 800); TXT(q, STG[FS.stage][1], 325, 23.5, 18, STG[FS.stage][2], 'center', 800); }); };
    const gauge = (g, dt) => { FS.gz += (FS.lv - FS.gz) * Math.min(1, dt * 7); FS.stT += dt; const sh = FS.stT < .3 && !RM ? Math.sin(FS.stT * 60) * (1 - FS.stT / .3) * 3 : 0; g.save(); g.translate(GX0 + sh, GY0); g.drawImage(GBASE, 0, 0, 376, 50);
      const w = Math.min(1, FS.gz / 12) * 172; if (w > 1) { const y = 11 + (1 - Math.min(1, .55 + FS.gz * .06)) * 12, k = GLIQ[Math.max(0, FS.stage - 1)], o = (FS.t * (26 + FS.stage * 8)) % 157; g.drawImage(k, o * 2, 0, w * 2, (36 - y) * 2, 106, y, w, 36 - y); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 3 + FS.stage * 2; i++) { const u = (FS.t * (.4 + i * .07) + i * .37) % 1; g.fillRect(107 + (i * 53 + FS.t * 40) % Math.max(4, w - 3), 33 - u * 15, 2 + i % 2, 2 + i % 2); } }
      g.drawImage(GTOP, 103, 8, 180, 30); g.drawImage(gText(), 0, 0, 376, 50); if (FS.stT < .5) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', ['ice', 'blue', 'ice', 'violet', 'gold'][FS.stage], 325, 23, 60, 1 - FS.stT * 2); } g.restore(); };
    /* 배관판 테두리 불빛: 이어진 칸이 많을수록 촘촘하고 화려하게 */
    const RIM = []; for (let x = 168; x < 690; x += 35) RIM.push([x, 102]); for (let y = 102; y < 384; y += 35) RIM.push([690, y]); for (let x = 690; x > 168; x -= 35) RIM.push([x, 386]); for (let y = 386; y > 104; y -= 35) RIM.push([166, y]);
    const RAIN = ['red', 'orange', 'gold', 'green', 'ice', 'blue', 'violet', 'pink'];
    const rim = g => { const s = FS.stage; if (!s) return; const T = FS.t * (3 + s * 2); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < RIM.length; i++) { const u = ((i - T) % 11 + 11) % 11, a = s === 1 ? (i % 4 ? 0 : .35 + .3 * Math.sin(FS.t * 3 + i)) : s === 2 ? (i % 2 ? 0 : .3 + .6 * Math.max(0, 1 - u / 5)) : .3 + .7 * Math.max(0, 1 - u / 6); if (a <= .03) continue; FXL.spr(g, 'glow', s === 4 ? RAIN[(i + Math.floor(FS.t * 5)) % 8] : s === 3 ? (i % 2 ? 'violet' : 'blue') : s === 2 ? 'ice' : 'blue', RIM[i][0], RIM[i][1], 8 + s * 1.6, a); } g.globalCompositeOperation = 'source-over'; };

    /* ---- 진행 중 효과(배관판 위) ---- */
    const flowFx = (g, dt) => {
      const n = Math.min(ch.chain.length, Math.floor(lvl + 1e-6)), head = lvl < ch.chain.length;
      if (n !== FS.lv) { if (n > FS.lv) for (let k = FS.lv; k < n; k++) { const [x, y] = mid(ch.chain[k].i); tone(NOTE[k] || 3951, .13, 'triangle', .042); tone((NOTE[k] || 3951) * 2, .09, 'sine', .016, .02); FXL.ring(x, y, 40 + k * 1.5, k >= 7 ? 'gold' : k >= 4 ? 'violet' : 'blue', 4, .36); FXL.flare(x, y, 50 + k * 2, k >= 7 ? 'gold' : k >= 4 ? 'violet' : 'blue', .34, .7); FXL.burst(x, y, RM ? 2 : 5 + Math.min(8, k), { k: 'glow', c: ['ice', 'blue'], sp: 90 + k * 8, g: 170, life: .5, s: 4 }); if (k >= 3) FXL.burst(x, y, 2 + (k >= 7 ? 3 : 0), { k: 'star', c: k >= 7 ? RAIN : ['ice', 'white'], sp: 80, g: 30, life: .6, s: 7 }); }
        FS.lv = n; const s = stageOf(n); if (s !== FS.stage) { if (s > FS.stage) { FS.stT = 0; [0, 1, 2].slice(0, s).forEach(k => tone(330 * Math.pow(1.26, k + s), .1, 'square', .02, k * .05)); FXL.burst(565, 514, 8 + s * 5, { k: 'star', c: s === 4 ? RAIN : ['ice', 'blue'], sp: 130, ang: -1.57, spread: 1.3, g: 170, life: .8, s: 7 }); if (s >= 3) for (const [x, y] of [[166, 102], [690, 102], [166, 386], [690, 386]]) FXL.burst(x, y, 6, { k: 'star', c: s === 4 ? RAIN : ['violet', 'ice'], sp: 120, life: .7, s: 8, g: 60 }); if (dbox) for (let k = 0; k < 5 * s; k++) bub.push({ x: rand(dbox[0] + 2, dbox[2] - 2), y: dbox[3] - 2 - rand(0, 6), v: rand(18, 40), r: Math.random() < .4 ? 2 : 1 }); } FS.stage = s; } }
      if (FS.pts.length !== ch.chain.length) FS.pts = mkPts(ch);
      g.globalCompositeOperation = 'lighter';
      /* 물길 위로 지나가는 물결 빛 + 반짝임 */
      for (let k = 0; k < FS.lv; k++) { const u = Math.max(0, Math.sin(FS.t * 5 - k * .8)), [x, y] = mid(ch.chain[k].i); FXL.spr(g, 'glow', FS.stage >= 4 && k % 2 ? 'violet' : 'blue', x, y, 44, .1 + .26 * u * u * u); }
      if (FS.pts.length && lvl > .3) { const m = 2 + Math.ceil(lvl * (.7 + FS.stage * .25)); for (let i = 0; i < m; i++) { const u = (FS.t * (2.2 + FS.stage * .35) + i * lvl / m) % lvl, [x, y] = posAt(FS.pts, u); FXL.spr(g, 'star', FS.stage === 4 ? RAIN[i % 8] : 'ice', x + Math.sin(i * 7) * 5, y + Math.cos(i * 5) * 5, 4.5 + 3 * Math.sin(FS.t * 11 + i * 2), .85); } }
      for (let i = 0; i < 2; i++) { const u = (FS.t * 1.3 + i * .5) % 1; FXL.spr(g, 'star', 'ice', (inX + 6 + u * 26) * 2, rowY(r0) * 2 + (i ? 4 : -3), 5, .8); }
      if (head) { const [x, y] = posAt(FS.pts, lvl); FXL.spr(g, 'glow', 'ice', x, y, 24, .8); if (mathRandom() < dt * 60) FXL.put({ k: 'glow', c: 'ice', x, y, vx: R0(-60, 60), vy: R0(-70, 10), g: 240, life: .35, s: R0(3, 6) }); }
      /* 달리는 빛: 정수기에서 물길 끝까지 */
      for (let i = FS.runs.length - 1; i >= 0; i--) { const r = FS.runs[i]; r.u += dt * r.v; const lim = r.end || Math.min(r.to, lvl + .5); if (r.u >= r.to || r.u > ch.chain.length + 2) { FS.runs.splice(i, 1); const [x, y] = endPt(); FXL.flare(x, y, 60, 'ice', .3, .9); FXL.ring(x, y, 34, 'ice', 3, .3); continue; } if (r.u > lim) r.u = lim; for (let k = 0; k < 9; k++) { const [x, y] = posAt(r.pts, r.u - k * .16); FXL.spr(g, 'glow', k < 2 ? 'white' : 'ice', x, y, 21 - k * 1.7, .95 - k * .1); } }
      g.globalCompositeOperation = 'source-over';
      /* 끝에서 새는 김 · 물방울 */
      const leak = !ch.cup && !done && lvl >= ch.chain.length - 1e-6 && !anim.some(Boolean); if (leak && (FS.steam -= dt) <= 0) { FS.steam = R0(.16, .3); const [x, y] = endPt(); FS.puffs.push({ x: x + R0(-4, 4), y: y - 2, t: 0, vx: R0(-7, 7), r: R0(7, 11) }); }
      for (let i = FS.puffs.length - 1; i >= 0; i--) { const p = FS.puffs[i]; p.t += dt; const u = p.t / 1.1; if (u >= 1) { FS.puffs.splice(i, 1); continue; } const s = p.r * (1 + u * 1.5); g.globalAlpha = .5 * Math.sin(u * Math.PI); g.drawImage(MIST, p.x + p.vx * p.t - s, p.y - p.t * 26 - s, s * 2, s * 2); } g.globalAlpha = 1;
      for (const d of drops) { g.globalAlpha = Math.min(1, d.a * 1.6); g.drawImage(DROP, d.x * 2 - 4, d.y * 2 - 8, 8, 13); } g.globalAlpha = 1;
      for (let i = FS.spins.length - 1; i >= 0; i--) { const s = FS.spins[i]; s.t += dt; const u = s.t / .38; if (u >= 1) { FS.spins.splice(i, 1); continue; } g.save(); g.globalAlpha = 1 - u * u; g.translate(s.x, s.y); g.rotate(s.r + s.t * 9); const z = 56 * (.86 + .18 * u); g.drawImage(SPIN, -z, -z, z * 2, z * 2); g.restore(); }
      if (phase === 'outlet' || phase === 'fill') { const x = nzX * 2, y = nzY * 2, cy = (cupY + CI.top[1]) * 2; FXL.rays(g, x - 2, cy + 14, 92, 'ice', .5, FS.t * .8); if (phase === 'fill' && mathRandom() < dt * 70) FXL.put({ k: 'glow', c: P1(['ice', 'blue', 'white']), x: x + R0(-10, 10), y: cy, vx: R0(-90, 90), vy: R0(-170, -50), g: 420, life: .5, s: R0(3, 6) }); if (phase === 'outlet') FXL.spr(g, 'glow', 'ice', x, y, 34, .8); } };

    /* ---- 시간 초과 장면: 물이 멈춘 끝에 고리 → 이어야 했던 길 점선과 화살표 → 더 돌릴 횟수 ---- */
    const bossBox = (q, x, y, w, face) => { RRc(q, x, y, w, w + 20, 4, '#dfe6f4', '#2a2018', 3); q.save(); q.beginPath(); q.rect(x + 1.5, y + 1.5, w - 3, w - 1.5); q.clip(); const im = FACES[face]; if (im.complete && im.naturalWidth) q.drawImage(im, x, y + 3, w, w); q.restore(); q.fillStyle = '#26386b'; q.fillRect(x + 1.5, y + w, w - 3, 18.5); TXT(q, '지부장', x + w / 2, y + w + 10, 12.5, '#fff', 'center', 800); };
    const badge = (q, x, y, n, r) => { q.fillStyle = 'rgba(0,0,0,.4)'; q.beginPath(); q.arc(x + 1.5, y + 3, r, 0, TAU); q.fill(); q.fillStyle = '#fff6d8'; q.strokeStyle = '#b8421c'; q.lineWidth = r * .17; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = '#e8702a'; q.lineWidth = r * .15; q.beginPath(); q.arc(x, y, r * .72, -2.5, 1.9); q.stroke(); q.fillStyle = '#e8702a'; q.save(); q.translate(x + Math.cos(1.9) * r * .72, y + Math.sin(1.9) * r * .72); q.rotate(1.9 + Math.PI / 2); q.beginPath(); q.moveTo(-1, -r * .26); q.lineTo(r * .34, 0); q.lineTo(-1, r * .26); q.fill(); q.restore(); TXT(q, String(n), x, y + r * .06, r * 1.02, '#7a2408', 'center', 900); };
    const timeScene = () => { done = true; phase = 'time'; c.pause(true); FS.time = 0; hover = -1; flash = null; FS.runs.length = FS.spins.length = 0; flowOff();
      for (let i = 0; i < W * H; i++) if (anim[i]) { anim[i] = null; q[i] = 0; shown[i] = mask[i]; } recompute(-1); lvl = ch.chain.length; FXL.clear(); root.classList.add('ppx-over');
      [659, 523, 415, 330].forEach((f, i) => tone(f, .17, 'triangle', .05, i * .11)); tone(92, .42, 'sine', .07, .46); noise(.4, 'lowpass', 500, .05);
      const s = pipeSolve(mask, r0, r1), list = [], path = [[inX * 2 + 8, rowY(r0) * 2]]; let inB = 8; for (const [i, o] of s.sol) { const outB = o & ~inB, [X, Y] = tileXY(i), n = pipeClicks(mask[i], o); tilePts(inB, outB, 1).forEach(p => path.push([(X + p[0]) * 2, (Y + p[1]) * 2])); list.push({ i, n }); inB = PIPE_OPP[outB]; } path.push([(outX + IMG.outlet.nozzle[0] - 8) * 2, rowY(r1) * 2], [nzX * 2, rowY(r1) * 2 + 18], [nzX * 2, nzY * 2 - 4]);
      const dots = []; let L = 0; for (let k = 1; k < path.length; k++) { const a = path[k - 1], b = path[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let d = (13 - L % 13) % 13; d < l; d += 13) dots.push([a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, Math.atan2(b[1] - a[1], b[0] - a[0])]); L += l; }
      FS.sol = { moves: s.moves, list, dots, on: new Set(s.sol.map(x => x[0])), end: endPt(), shownN: 0, k: 0 };
      const man = s.moves <= 6 ? '만' : ''; FS.card = bake(540, 134, k => { RRc(k, 4, 8, 532, 124, 13, 'rgba(12,6,10,.5)'); RRc(k, 4, 3, 532, 122, 13, LG(k, [0, 3, 0, 125], ['#fffdf6', '#f3e2c8']), '#2a2018', 4); bossBox(k, 17, 14, 80, 'sus'); TXT(k, '시간 초과!', 112, 33, 27, '#cc2a1c', 'left', 900); TXT(k, '“물은… 아직인가?”', 252, 35, 14.5, '#6a5a48', 'left', 700); const a = TXT(k, '조각을 ', 112, 66, 18, '#2a2018', 'left', 800), b = TXT(k, s.moves + '번', 112 + a, 65, 24, '#d2401c', 'left', 900); TXT(k, man + ' 더 돌리면 이어졌습니다', 112 + a + b + 1, 66, 18, '#2a2018', 'left', 800);
        k.fillStyle = 'rgba(90,60,30,.25)'; k.fillRect(112, 84, 408, 1.5); k.strokeStyle = '#e03a24'; k.lineWidth = 3; k.beginPath(); k.arc(122, 105, 8, 0, TAU); k.stroke(); TXT(k, '물이 멈춘 곳', 136, 105.5, 13.5, '#4a3a2c', 'left', 700); k.fillStyle = '#14a04a'; for (const x of [236, 246]) { k.beginPath(); k.arc(x, 105, 3, 0, TAU); k.fill(); } k.beginPath(); k.moveTo(253, 98); k.lineTo(264, 105); k.lineTo(253, 112); k.fill(); TXT(k, '이어야 했던 길', 270, 105.5, 13.5, '#4a3a2c', 'left', 700); badge(k, 390, 105, 1, 11); TXT(k, '더 돌릴 횟수', 407, 105.5, 13.5, '#4a3a2c', 'left', 700); });
      cue(.3, () => { const [x, y] = FS.sol.end; FXL.ring(x, y, 60, 'red', 7, .5); tone(220, .16, 'square', .035); }); cue(.85, () => tone(392, .1, 'triangle', .045)); cue(1.0, () => tone(494, .1, 'triangle', .045));
      const why = `시간 초과! 물이 컵까지 닿지 못했습니다.\n조각을 ${s.moves}번${man} 더 돌리면 이어졌습니다.`; c.after(2700, () => { lastOf('fail', why); c.fail(why); }); };
    const DOTG = bake(16, 16, q => { q.fillStyle = '#0a4a22'; q.beginPath(); q.arc(8, 8, 6.4, 0, TAU); q.fill(); q.fillStyle = '#6dff9a'; q.beginPath(); q.arc(8, 8, 4.4, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.8)'; q.beginPath(); q.arc(7, 6.6, 1.5, 0, TAU); q.fill(); }), ARRG = bake(30, 30, q => { q.lineJoin = 'round'; q.beginPath(); q.moveTo(7, 4); q.lineTo(26, 15); q.lineTo(7, 26); q.lineTo(12, 15); q.closePath(); q.fillStyle = '#6dff9a'; q.strokeStyle = '#0a4a22'; q.lineWidth = 3; q.stroke(); q.fill(); });
    const timeDraw = (g, dt) => { const e = FS.time, S = FS.sol; if (!S) return; FXL.edge(g, '150,20,24', Math.min(.6, e * 2)); const a = Math.min(1, Math.max(0, (e - .35) * 3));
      if (a > 0) { g.fillStyle = `rgba(10,12,20,${(a * .56).toFixed(2)})`; for (let i = 0; i < W * H; i++) if (!S.on.has(i)) { const [x, y] = tileXY(i); g.fillRect(x * 2, y * 2, 84, 84); } }
      /* 길: 정수기 쪽에서 컵 쪽으로 이어지며 나타남 */
      const n = Math.floor(clamp((e - .5) / 1.0, 0, 1) * S.dots.length); for (let k = 0; k < n; k++) { const [x, y, an] = S.dots[k]; if (k % 6 === 4) { g.save(); g.translate(x, y); g.rotate(an); const z = 11 + 2 * Math.sin(e * 9 - k * .3); g.drawImage(ARRG, -z, -z, z * 2, z * 2); g.restore(); } else g.drawImage(DOTG, x - 5, y - 5, 10, 10); }
      if (n > 0 && n < S.dots.length) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'green', S.dots[n - 1][0], S.dots[n - 1][1], 34, .9); g.globalCompositeOperation = 'source-over'; }
      let k = 0; for (const o of S.list) { if (!o.n) continue; const T0 = .85 + k++ * Math.min(.1, .7 / S.list.length); if (e < T0) continue; if (!o.on) { o.on = 1; const [x, y] = mid(o.i); FXL.ring(x, y, 40, 'orange', 4, .3); tone(520 + k * 50, .05, 'triangle', .035); } const u = Math.min(1, (e - T0) / .14), z = u < 1 ? 1.5 - .5 * u : 1, [x, y] = mid(o.i); g.save(); g.translate(x, y); g.scale(z, z); g.globalAlpha = u; badge(g, 0, 0, o.n, 19); g.restore(); }
      /* 물이 멈춘 끝: 빨간 고리가 숨 쉬듯 */
      { const [x, y] = S.end, u = (e * 1.3) % 1, r = 15; g.strokeStyle = 'rgba(40,6,6,.7)'; g.lineWidth = 7.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.strokeStyle = '#ff4a36'; g.lineWidth = 4.5; g.stroke(); g.globalAlpha = 1 - u; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + u * 26, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      FXL.draw(g); if (e > .3) { const u = Math.min(1, (e - .3) / .22), v = 1 - (1 - u) * (1 - u); g.globalAlpha = u; g.drawImage(FS.card, 136, 408 + (1 - v) * 60, 540, 134); g.globalAlpha = 1; } };

    /* ---- 성공 장면: 물결이 화면을 쓸고 지나가면 큰 컵에 물이 넘치고 얼음 · 무지개 · 기뻐하는 직원 · 네모 액자의 지부장이 한 모금 ---- */
    let WV = null; const WB = {}; const CZ = 7, CXX = 404, CBY = 486, cX0 = Math.round(CXX - CI.top[0] * CZ), cY0 = Math.round(CBY - CI.base[1] * CZ), cTY = cY0 + CI.top[1] * CZ;
    const bubb = (s, px, w, tail) => bake(w, 54, q => { q.beginPath(); q.roundRect(3, 11, w - 6, 32, 9); q.fillStyle = '#fffdf6'; q.strokeStyle = '#2a2018'; q.lineWidth = 3; q.lineJoin = 'round'; q.fill(); q.stroke(); const [x, d] = tail; q.beginPath(); if (d < 0) { q.moveTo(x - 7, 12); q.lineTo(x, 2); q.lineTo(x + 7, 12); } else { q.moveTo(x - 7, 42); q.lineTo(x, 52); q.lineTo(x + 7, 42); } q.fill(); q.stroke(); q.fillRect(x - 6, d < 0 ? 12 : 37, 12, 5); TXT(q, s, w / 2, 27.5, px, '#2a2018', 'center', 800); });
    const BSAY = cK === 8 ? '“내 컵이군! 물맛이 꿀맛일세.”' : P1(['“캬, 시원하군! 고생했네.”', '“이 물맛이지! 잘 고쳤네.”']), SSAY = P1(['콸콸 나와요!', '드디어 물이에요!', '다들 물 드세요!']);
    const winParts = [() => { WV = bake(900, 700, q => { q.fillStyle = LG(q, [0, 30, 0, 700], ['#d8f4ff', '#6fc4f8', '#2f86dc', '#1b56a8']); q.beginPath(); q.moveTo(0, 700); for (let x = 0; x <= 900; x += 10) q.lineTo(x, 38 + Math.sin(x * .021) * 18 + Math.sin(x * .053) * 8); q.lineTo(900, 700); q.fill(); q.strokeStyle = 'rgba(255,255,255,.9)'; q.lineWidth = 7; q.beginPath(); for (let x = 0; x <= 900; x += 10) q.lineTo(x, 42 + Math.sin(x * .021) * 18 + Math.sin(x * .053) * 8); q.stroke(); q.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 70; i++) { q.beginPath(); q.arc(R0(0, 900), R0(80, 690), R0(2, 9), 0, TAU); q.fill(); } }, 1);
      }, () => { Object.assign(WB, { sayB: bubb(BSAY, 16, 268, [113, -1]), sayS: bubb(SSAY, 16.5, SSAY.length * 15 + 38, [(SSAY.length * 15 + 38) / 2, 1]) }); }, () => {
      WB.bg = bake(852, 548, q => { /* 오른쪽은 직원이 서는 바닥, 왼쪽은 원래 책상 */
        q.fillStyle = LG(q, [0, 418, 0, 548], MD.floor); q.fillRect(560, 418, 292, 130); q.fillStyle = 'rgba(0,0,0,.16)'; for (let i = 0; i < 6; i++) q.fillRect(560, 424 + i * i * 4.4, 292, 1.5); for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(600 + i * 60, 418); q.lineTo(602 + i * 60, 418); q.lineTo(590 + i * 90, 548); q.lineTo(586 + i * 90, 548); q.fill(); }
        q.fillStyle = LG(q, [0, 402, 0, 420], [MD.rail, MD.floor[1]]); q.fillRect(560, 402, 292, 17); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(560, 402, 292, 2); q.fillStyle = 'rgba(0,0,0,.4)'; q.fillRect(560, 418, 292, 2.5);
        q.fillStyle = LG(q, [556, 0, 604, 0], ['rgba(0,0,0,.5)', 'rgba(0,0,0,0)']); q.fillRect(560, 420, 60, 128); q.fillStyle = MD.floor[1]; q.fillRect(552, 410, 10, 138); q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(552, 410, 3, 138); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(560, 410, 2, 138);
        if (bgId === 'night' || bgId === 'cafeteria') { RRc(q, 776, 420, 90, 116, 3, LG(q, [776, 0, 852, 0], [MD.floor[0], MD.floor[1]]), '#17131f', 2.5); RRc(q, 770, 412, 100, 12, 3, MD.rail, '#17131f', 2.5); RRc(q, 784, 434, 80, 40, 3, 'rgba(255,255,255,.08)', 'rgba(0,0,0,.4)', 2); RRc(q, 784, 482, 80, 44, 3, 'rgba(255,255,255,.08)', 'rgba(0,0,0,.4)', 2); }
        /* 네모 액자 */
        q.fillStyle = 'rgba(0,0,0,.32)'; q.fillRect(46, 92, 186, 232); RRc(q, 38, 82, 186, 232, 4, LG(q, [38, 82, 224, 314], ['#f0c96a', '#a8742a', '#e8bc58', '#8a5a1e']), '#3a2410', 3); RRc(q, 49, 93, 164, 186, 2, LG(q, [0, 93, 0, 279], ['#cfe4f6', '#8fb4d8']), '#3a2410', 2.5); q.strokeStyle = '#3a2410'; q.lineWidth = 2; q.beginPath(); q.moveTo(96, 82); q.lineTo(131, 58); q.lineTo(166, 82); q.stroke(); q.fillStyle = '#c9a24a'; q.beginPath(); q.arc(131, 57, 4, 0, TAU); q.fill(); RRc(q, 86, 286, 90, 22, 3, '#26386b', '#3a2410', 2); TXT(q, '지부장', 131, 297.5, 14, '#fff', 'center', 800); });
      }, () => { WB.arc = bake(440, 230, q => { const COL = ['#ff5a5a', '#ff9d42', '#ffe14d', '#64e07a', '#4db8ff', '#6a78ff', '#c07cff']; COL.forEach((v, i) => { q.strokeStyle = v; q.lineWidth = 9.5; q.beginPath(); q.arc(220, 222, 212 - i * 8.6, Math.PI, 0); q.stroke(); }); q.globalCompositeOperation = 'destination-in'; q.fillStyle = LG(q, [0, 0, 0, 230], ['rgba(0,0,0,.95)', 'rgba(0,0,0,.75)', 'rgba(0,0,0,0)']); q.fillRect(0, 0, 440, 230); });
      WB.ice = bake(40, 40, q => { RRc(q, 2, 2, 36, 36, 8, LG(q, [0, 0, 40, 40], ['rgba(240,252,255,.96)', 'rgba(150,212,255,.9)']), 'rgba(70,146,220,.95)', 2.2); q.fillStyle = 'rgba(255,255,255,.75)'; q.beginPath(); q.moveTo(8, 20); q.lineTo(8, 9); q.lineTo(20, 9); q.closePath(); q.fill(); q.strokeStyle = 'rgba(255,255,255,.7)'; q.lineWidth = 2; q.beginPath(); q.moveTo(26, 31); q.lineTo(32, 25); q.stroke(); }); },
      () => { WB.cb = bake(300, 240, cupBack); }, () => { WB.cf = bake(300, 240, cupFront); }, () => { WB.nz = bake(120, 200, nozzle); }]; let winK = 0; const winNext = () => { if (winK < winParts.length) winParts[winK++](); };
    const ttlBake = () => {const sec = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000)); WB.ttl = bake(330, 96, q => { FXL.label(q, '배관 수리 완료!', 165, 32, 33, '#8fe4ff', 9); const s = `${sec}초 남기고 ${clicks}번 돌려 이었어요`; q.font = `700 14.5px ${BODY}`; const w = q.measureText(s).width + 26; RRc(q, 165 - w / 2, 60, w, 26, 13, 'rgba(20,26,46,.86)', 'rgba(255,255,255,.35)', 1.5); TXT(q, s, 165, 73.5, 14.5, '#fff', 'center', 700); }); };
    const winScene = () => { FS.win = 0; c.after(2850, () => { lastOf('won', `${sec1()}초 남기고 성공`); c.win(); }); while (winK < winParts.length) winNext(); ttlBake(); FXL.clear(); root.classList.add('ppx-late'); SND.win(); noise(.7, 'bandpass', 900, .09, .7); FXL.burst(nzX * 2, (cupY + CI.top[1]) * 2, RM ? 10 : 34, { k: 'glow', c: ['ice', 'blue', 'white'], sp: 260, ang: -1.57, spread: 1.1, g: 520, life: .6, s: 6 });
      cue(.3, () => { root.classList.add('ppx-over', 'ppx-fin'); FS.wOn = 1; FXL.clear(); }); cue(.62, () => { splash(30); FXL.confetti(430, 120, RM ? 10 : 46, 700, 60); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .16, 'triangle', .035, i * .06)); });
      [[.62, 3, -14], [.8, -31, -4], [.98, 27, 1]].forEach(([s, dx, by]) => { FS.ice.push({ s, dx, by, y: -190, v: 260, in: 0 }); }); cue(.95, () => { FS.sip = .001; }); cue(1.1, () => noise(.12, 'lowpass', 500, .05)); cue(1.28, () => { tone(300, .07, 'sine', .05); FXL.pop('꿀꺽', 172, 122, '#ffffff', 21, { life: .62, rise: 10 }); }); cue(1.62, () => { FS.sip = 9; FXL.burst(131, 180, 10, { k: 'star', c: ['gold', 'white'], sp: 150, g: 40, life: .8, s: 8 }); [880, 1175].forEach((f, i) => tone(f, .12, 'triangle', .04, i * .08)); }); };
    const sec1 = () => Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000));
    const splash = n => { n = RM ? 6 : n; for (let i = 0; i < n; i++) FXL.put({ k: 'glow', c: P1(['ice', 'blue', 'white']), x: CXX + R0(-50, 50), y: cTY, vx: R0(-190, 190), vy: R0(-330, -120), g: 640, life: R0(.6, .95), s: R0(4, 9) }); FXL.ring(CXX, cTY, 90, 'ice', 5, .4); noise(.18, 'bandpass', 1300, .045, 1.2); };
    /* ---- 끝 장면의 큰 컵 · 꼭지: 작은 도트 그림을 늘리지 않고 같은 종류 · 같은 색으로 새로 그림. 원점은 컵 입구 가운데 = (150, 30) ---- */
    const CK = [{ b: ['#fffdf8', '#f1ece2', '#c9c1b4'], hd: 1 }, { g: 1 }, { b: ['#ffffff', '#f3f1ec', '#cbc6bc'], band: '#2f7fe6', pap: 1 }, { b: ['#7cc0ff', '#3a8cf4', '#1f5cb8'], hd: 1 }, { b: ['#93f7b0', '#3fd86c', '#1f9a48'], hd: 1 }, { b: ['#fffdf6', '#f4ecdc', '#cdbfa6'], hd: 1, sc: 1 }, { g: 1, lid: 1 }, { g: 1, hd: 1 }, { b: ['#5b5f6c', '#30333d', '#16181f'], hd: 1, boss: 1 }, { g: 1 }][cK] || { g: 1 };
    const cH = CBY - cTY, cRX = CK.pap ? 66 : 62, cBX = CK.pap ? 47 : CK.g && !CK.hd ? 51 : 56, OLN = CK.boss ? '#0b0c10' : '#3a3f55';
    const cupPath = (q, top) => { const y1 = 30 + cH, r = CK.pap ? 6 : 16; q.beginPath(); q.moveTo(150 - cRX, 30); q.lineTo(150 - cBX - 1, y1 - r); q.quadraticCurveTo(150 - cBX, y1 - 2, 150 - cBX + r, y1); q.quadraticCurveTo(150, y1 + 7, 150 + cBX - r, y1); q.quadraticCurveTo(150 + cBX, y1 - 2, 150 + cBX + 1, y1 - r); q.lineTo(150 + cRX, 30); q.ellipse(150, 30, cRX, 12, 0, 0, Math.PI, !!top); q.closePath(); };
    const handle = q => { const w = () => { q.beginPath(); q.moveTo(150 + cRX - 7, 58); q.bezierCurveTo(150 + cRX + 46, 44, 150 + cRX + 48, 30 + cH * .82, 150 + cBX - 6, 30 + cH * .76); }; q.lineCap = 'butt'; for (const [c, lw] of CK.g ? [['rgba(120,160,200,.95)', 20], ['rgba(206,230,248,.92)', 15]] : [[OLN, 23], [CK.b[1], 17]]) { w(); q.strokeStyle = c; q.lineWidth = lw; q.stroke(); } q.save(); q.translate(-1.5, -3.5); w(); q.strokeStyle = CK.boss ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.75)'; q.lineWidth = 4; q.stroke(); q.restore(); };
    const cupBack = q => { q.fillStyle = 'rgba(8,12,28,.28)'; q.beginPath(); q.ellipse(158, 31 + cH, cBX + 26, 9, 0, 0, TAU); q.fill();
      if (CK.sc) { q.fillStyle = LG(q, [40, 0, 260, 0], ['#d8ccb4', '#fffaf0', '#cdbfa6']); q.strokeStyle = OLN; q.lineWidth = 3; q.beginPath(); q.ellipse(150, 27 + cH, 100, 14, 0, 0, TAU); q.fill(); q.stroke(); q.strokeStyle = 'rgba(120,100,70,.35)'; q.lineWidth = 2; q.beginPath(); q.ellipse(150, 25 + cH, 74, 8, 0, 0, TAU); q.stroke(); }
      if (CK.hd) handle(q); q.beginPath(); q.ellipse(150, 30, cRX, 12, 0, 0, TAU); if (CK.g) { q.fillStyle = 'rgba(214,236,252,.35)'; q.fill(); cupPath(q); q.fillStyle = 'rgba(206,232,250,.3)'; q.fill(); } else { q.fillStyle = LG(q, [0, 18, 0, 42], [CK.b[2], CK.b[1]]); q.fill(); q.save(); q.clip(); q.fillStyle = LG(q, [0, 28, 0, 44], ['#2f86dc', '#7cccff']); q.beginPath(); q.ellipse(150, 35, cRX - 5, 11, 0, 0, TAU); q.fill(); q.restore(); }
      q.beginPath(); q.ellipse(150, 30, cRX, 12, 0, 0, TAU); q.strokeStyle = CK.g ? 'rgba(236,248,255,.95)' : OLN; q.lineWidth = 3; q.stroke(); };
    const cupFront = q => { const y1 = 30 + cH;
      if (CK.g) { cupPath(q); q.fillStyle = LG(q, [150 - cRX, 0, 150 + cRX, 0], ['rgba(255,255,255,.34)', 'rgba(255,255,255,.04)', 'rgba(255,255,255,0)', 'rgba(20,70,130,.2)']); q.fill(); q.strokeStyle = 'rgba(70,112,160,.9)'; q.lineWidth = 4.5; q.stroke(); q.strokeStyle = 'rgba(238,249,255,.95)'; q.lineWidth = 2; q.stroke(); q.save(); cupPath(q); q.clip(); q.fillStyle = 'rgba(232,246,255,.6)'; q.fillRect(80, y1 - 8, 140, 16); q.restore(); }
      else { cupPath(q); q.fillStyle = LG(q, [150 - cRX, 0, 150 + cRX, 0], [CK.b[1], CK.b[0], CK.b[1], CK.b[2]]); q.fill(); q.save(); q.clip();
        if (CK.band) { q.fillStyle = LG(q, [84, 0, 216, 0], ['#4a98f4', '#6db4ff', CK.band, '#1d58ae']); q.beginPath(); q.moveTo(70, 74); q.quadraticCurveTo(150, 96, 230, 74); q.lineTo(230, 114); q.quadraticCurveTo(150, 136, 70, 114); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(150, 88); q.bezierCurveTo(138, 104, 140, 118, 150, 118); q.bezierCurveTo(160, 118, 162, 104, 150, 88); q.fill(); }
        q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(80, y1 - 10, 140, 20); q.restore(); cupPath(q); q.strokeStyle = OLN; q.lineWidth = 3.5; q.stroke(); if (CK.boss) { RRc(q, 118, 82, 64, 26, 5, '#e9c766', '#6d4d12', 2); TXT(q, '지부장', 150, 95.5, 15, '#2a1c06', 'center', 800); } }
      if (CK.lid) { q.strokeStyle = 'rgba(150,164,182,.95)'; q.lineWidth = 9; q.beginPath(); q.ellipse(150, 31, cRX + 1, 13, 0, 0, Math.PI); q.stroke(); q.strokeStyle = 'rgba(244,250,255,.9)'; q.lineWidth = 2.5; q.beginPath(); q.ellipse(150, 28, cRX + 1, 13, 0, .12, Math.PI - .12); q.stroke(); }
      q.fillStyle = CK.boss ? 'rgba(255,255,255,.22)' : CK.g ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.72)'; RRc(q, 150 - cRX + 13, 56, 8, cH * .42, 4, q.fillStyle); RRc(q, 150 - cRX + 14, 62 + cH * .42, 7, 12, 3.5, q.fillStyle); };
    /* 유리컵 속 물: 물결 · 거품 */
    const cupWater = g => { if (!CK.g) return; g.save(); g.translate(CXX - 150, cTY - 30); cupPath(g, 1); g.clip(); const y1 = 30 + cH; g.fillStyle = WB.wg || (WB.wg = LG(g, [0, 34, 0, y1], ['rgba(140,212,255,.8)', 'rgba(38,124,222,.82)'])); g.beginPath(); g.moveTo(80, y1 + 10); for (let x = 80; x <= 220; x += 7) g.lineTo(x, 36 + Math.sin(FS.t * 7 + x * .07) * 2.6); g.lineTo(220, y1 + 10); g.fill(); g.strokeStyle = 'rgba(236,250,255,.95)'; g.lineWidth = 3; g.beginPath(); for (let x = 80; x <= 220; x += 7) g.lineTo(x, 36 + Math.sin(FS.t * 7 + x * .07) * 2.6); g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 10; k++) { g.beginPath(); g.arc(104 + (k * 37 + Math.sin(FS.t * 3 + k) * 5) % 92, y1 - 8 - (FS.t * 62 + k * 43) % (cH - 22), 1.6 + k % 3, 0, TAU); g.fill(); } g.restore(); };
    /* 위에서 내려온 큰 배관: 물이 보이는 유리창은 비워 두고 뒤에서 흐르는 물을 그림 */
    const NZ = { steel: ['#f4f7fb', '#a9b4c2', '#5f6c7e', '#c3ccd8', '#3a4354'], copper: ['#ffd2a4', '#e0793a', '#8d3f16', '#f09a5a', '#5a2408'], acrylic: ['#f2fdff', '#a8e4f6', '#58a8c8', '#c8f2fc', '#2c6c8a'], pvc: ['#ffffff', '#efece4', '#b9b3a6', '#fbf9f4', '#8a8474'], industrial: ['#6a7080', '#30343f', '#14161c', '#f2bf3c', '#0c0d12'] }[mat] || ['#f4f7fb', '#a9b4c2', '#5f6c7e', '#c3ccd8', '#3a4354'];
    const nozzle = q => { const bar = (x, y, w, h2, r, a) => RRc(q, x, y, w, h2, r, LG(q, [x, 0, x + w, 0], a), NZ[4], 3), A = [NZ[1], NZ[0], NZ[1], NZ[2]], C2 = mat === 'industrial' ? ['#d49a1e', '#ffe28a', '#e8b030', '#8a5c0c'] : [NZ[3], NZ[0], NZ[1], NZ[2]];
      bar(24, -10, 72, 176, 4, A); q.globalCompositeOperation = 'destination-out'; q.beginPath(); q.roundRect ? q.roundRect(40, 22, 40, 104, 10) : q.rect(40, 22, 40, 104); q.fill(); q.globalCompositeOperation = 'source-over'; q.strokeStyle = NZ[4]; q.lineWidth = 3; q.stroke(); q.fillStyle = 'rgba(255,255,255,.55)'; q.fillRect(46, 32, 5, 62); q.fillRect(46, 100, 5, 12); q.fillStyle = 'rgba(10,40,90,.2)'; q.fillRect(71, 25, 7, 98);
      bar(16, -6, 88, 18, 4, C2); bar(16, 134, 88, 34, 6, C2); bar(10, 166, 100, 16, 5, C2); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(38, 178, 44, 4); for (const x of [28, 92]) { q.fillStyle = NZ[4]; q.beginPath(); q.arc(x, 151, 5, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.55)'; q.beginPath(); q.arc(x - 1.5, 149.5, 2, 0, TAU); q.fill(); } };
    const winDraw = (g, dt) => { const e = FS.win; if (FS.wOn) { const s = e - .3;
        g.drawImage(WB.bg, 0, 0, 852, 548);
        const ra = clamp((e - .75) / .4, 0, 1); if (ra > 0) { g.globalAlpha = ra * .85; g.drawImage(WB.arc, CXX - 220, 260, 440, 230); g.globalAlpha = 1; } FXL.rays(g, CXX, 400, 230, 'ice', .26, FS.t * .35);
        /* 액자 속 지부장: 빨대로 한 모금 → 웃음 */
        const face = FS.sip === 0 ? 'idle' : FS.sip < 9 ? 'sus' : e < 1.95 ? 'down' : 'smug', im = FACES[face], u = FS.sip > 0 && FS.sip < 9 ? clamp((e - .95) / .67, 0, 1) : FS.sip === 9 ? 1 : 0; g.save(); g.beginPath(); g.rect(50.5, 94.5, 161, 183); g.clip(); if (im.complete && im.naturalWidth) g.drawImage(im, 52, 122 + (face === 'smug' && !RM ? Math.sin(e * 22) * 1.5 : 0), 158, 158);
        if (FS.sip < 9 && FS.sip > 0) { const mx = 52 + 158 * .6, my = 122 + 158 * .81, bx = 179, by = 242; const pth = () => { g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - 4, my - 27); g.quadraticCurveTo(bx - 5, my - 36, bx - 13, my - 31); g.lineTo(mx + 2, my); }; g.lineCap = 'round'; pth(); g.strokeStyle = '#2a2018'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#fff2f2'; g.lineWidth = 5.5; g.stroke(); g.save(); g.setLineDash([10, 8]); g.lineDashOffset = u * 90; g.strokeStyle = '#4db4ff'; g.lineWidth = 4; g.stroke(); g.restore(); }
        if (FS.sip > 0) { const k = .36; g.drawImage(WB.cb, 179 - 150 * k, 246 - 30 * k, 300 * k, 240 * k); if (CK.g) { g.save(); g.translate(179 - 150 * k, 246 - 30 * k); g.scale(k, k); cupPath(g, 1); g.fillStyle = '#6fb8f4'; g.fill(); g.restore(); } g.drawImage(WB.cf, 179 - 150 * k, 246 - 30 * k, 300 * k, 240 * k); } g.restore();
        /* 위에서 내려온 배관과 물줄기 */
        const stop = 2.25, on = e < stop, off = on ? 0 : (e - stop) * 700; g.fillStyle = 'rgba(214,234,250,.45)'; g.fillRect(CXX - 21, 20, 42, 112); if (off < 112) { g.fillStyle = WB.ng || (WB.ng = LG(g, [CXX - 21, 0, CXX + 21, 0], ['#2b7fd8', '#8ad6ff', '#2f8ae0'])); g.fillRect(CXX - 21, 20 + off, 42, 112 - off); g.fillStyle = 'rgba(240,251,255,.85)'; for (let i = 0; i < 6; i++) { const y = 20 + (FS.t * 330 + i * 31) % 104; if (y > 20 + off) { g.beginPath(); g.ellipse(CXX - 12 + (i * 9) % 25, y, 1.8, 9, 0, 0, TAU); g.fill(); } } } g.drawImage(WB.nz, CXX - 60, 4, 120, 200);
        const y0 = 186 + (on ? 0 : (e - stop) * 900); if (y0 < cTY) { const wv = Math.sin(FS.t * 24) * 2; g.fillStyle = '#2b86dc'; g.fillRect(CXX - 14 - wv, y0, 28 + wv * 2, cTY - y0 + 4); g.fillStyle = '#6cc4fa'; g.fillRect(CXX - 9, y0, 18, cTY - y0 + 4); g.fillStyle = '#e4f8ff'; for (let i = 0; i < 6; i++) { const yy = y0 + (FS.t * 620 + i * 41) % Math.max(20, cTY - y0 - 18); g.fillRect(CXX - 8 + (i * 7) % 15, yy, 3, 20); } }
        /* 큰 컵: 얼음은 물에 떠 있고 물은 넘쳐 책상에 고임 */
        const ov = clamp((e - .7) / 1.1, 0, 1); if (ov > 0) { g.fillStyle = 'rgba(70,160,235,.6)'; g.beginPath(); g.ellipse(CXX, CBY - 2, 60 + ov * 74, 7 + ov * 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(220,246,255,.6)'; g.beginPath(); g.ellipse(CXX - 40, CBY + 3, 20 + ov * 26, 2.4, 0, 0, TAU); g.fill(); }
        g.drawImage(WB.cb, CXX - 150, cTY - 30, 300, 240); cupWater(g);
        for (const o of FS.ice) { if (e < o.s) continue; if (!o.in) { o.v += 1500 * dt; o.y += o.v * dt; if (o.y >= 0) { o.y = 0; o.in = e; splash(14); tone(1300 + o.dx * 6, .05, 'sine', .05); tone(2100 + o.dx * 6, .06, 'sine', .03, .04); } } const b = o.in ? Math.sin((e - o.in) * 13) * 11 * Math.exp(-(e - o.in) * 4) + Math.sin(e * 3 + o.dx) * 1.5 : o.y; g.save(); g.translate(CXX + o.dx, cTY - 12 + o.by * .6 + b); g.rotate((o.in && !RM ? Math.sin(e * 2.6 + o.dx) * .12 : 0) + o.dx * .007); g.drawImage(WB.ice, -18, -18, 36, 36); g.restore(); }
        g.drawImage(WB.cf, CXX - 150, cTY - 30, 300, 240);
        if (ov > 0) { const x0 = CXX - 56, x1 = CXX + 52, H2 = CBY - cTY - 14; [[x0, 1, 1], [x0 + 28, .5, 2], [CXX + 10, .72, 3], [x1 - 8, .9, 4]].forEach(([x, l, k]) => { const len = H2 * l * .8 * Math.min(1, ov * 1.6), yy = cTY + 11 - Math.abs(x + 3 - CXX) * .12; if (len > 8) { g.lineCap = 'round'; g.strokeStyle = 'rgba(84,176,244,.85)'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 3, yy); g.lineTo(x + 3, yy + len); g.stroke(); g.fillStyle = 'rgba(84,176,244,.95)'; g.beginPath(); g.arc(x + 3, yy + len, 4.6, 0, TAU); g.fill(); g.fillStyle = 'rgba(240,251,255,.95)'; g.beginPath(); g.ellipse(x + 2, yy + 5 + (FS.t * 80 + k * 30) % Math.max(6, len - 8), 1.6, 4.5, 0, 0, TAU); g.fill(); } }); if (e < 2.4 && mathRandom() < dt * 26) FXL.put({ k: 'glow', c: 'ice', x: P1([x0, x1]) + R0(-6, 6), y: cTY + 4, vx: R0(-60, 60), vy: R0(-90, 0), g: 520, life: .5, s: R0(3, 6) }); }
        g.imageSmoothingEnabled = true;
        /* 기뻐하는 직원(전신 그림 그대로, 위아래로 깡충) */
        const j = s < .3 || RM ? 0 : Math.abs(Math.sin((s - .3) * 6.2)) * 20 * Math.max(.35, 1 - s * .25), px = 688, py = 520; g.fillStyle = 'rgba(0,0,0,.34)'; g.beginPath(); g.ellipse(px, py, 44 - j * .7, 7 - j * .1, 0, 0, TAU); g.fill();
        if (ACT) { const k = 1 / FXS, Y = Math.round((py - j) * FXS) / FXS; for (const p of [ACT.l, ACT.r, ACT.u]) g.drawImage(p.c, px + p.x * k, Y + p.y * k, p.c.width * k, p.c.height * k); } { const nm = SNM[si]; if (!WB.nm) WB.nm = bake(64, 24, q => { RRc(q, 1.5, 1.5, 61, 21, 5, 'rgba(24,20,30,.9)', 'rgba(255,255,255,.5)', 1.5); TXT(q, nm, 32, 12.5, 13, '#fff', 'center', 700); }); g.drawImage(WB.nm, 656, 523, 64, 24); }
        FXL.draw(g);
        if (e > .85) { const u = Math.min(1, (e - .85) / .15), z = .7 + .3 * u, w = WB.sayS.width / 2; g.drawImage(WB.sayS, px - w * z / 2, 246 - 54 * z, w * z, 54 * z); }
        if (FS.sip === 9) { const u = Math.min(1, (e - 1.62) / .14), z = .7 + .3 * u; g.drawImage(WB.sayB, 18 + 117 * (1 - z), 318, 268 * z, 54 * z); }
        { const u = clamp((e - .62) / .2, 0, 1), z = 1.35 - .35 * u; if (u > 0) { g.globalAlpha = u; g.drawImage(WB.ttl, 660 - 165 * z, 118 - 48 * z, 330 * z, 96 * z); g.globalAlpha = 1; } } if (FS.sip !== 9) FXL.drawPop(g); }
      else FXL.draw(g);
      /* 화면을 쓸고 지나가는 물결 */
      if (WV && e < .74) { const y = e < .3 ? 560 - (e / .3) * 610 : -50 + Math.pow((e - .3) / .44, 1.5) * 640; g.globalAlpha = .96; g.drawImage(WV, -24 + Math.sin(e * 14) * 20, y, 900, 700); g.globalAlpha = 1; } };

    /* ---- 화면 한 장 ---- */
    const fxClock = () => { const nw = performance.now(), dt = clamp((nw - FS.at) / 1000, 0, .1); FS.at = nw; FS.t += dt; FS.dt = dt; if (FS.win >= 0) FS.win += dt; if (FS.time >= 0) FS.time += dt; const e = Math.max(FS.win, FS.time); if (e >= 0) { FS.cues.sort((a, b) => a[0] - b[0]); while (FS.cues.length && e >= FS.cues[0][0]) FS.cues.shift()[1](); } return dt; };
    const fxFrame = () => { const dt = fxClock(), g = fg; flicker(dt); moodStep(dt); if (FS.t > 1 + winK * .35) winNext(); FXL.step(dt); g.setTransform(FXS, 0, 0, FXS, 0, 0); g.clearRect(0, 0, 852, 548);
      if (bgId === 'maint' && FS.fl < .95 && FS.win < 0) { g.fillStyle = `rgba(4,12,14,${((1 - FS.fl) * .24).toFixed(3)})`; g.fillRect(0, 0, 852, 548); }
      if (FS.win >= 0) { if (!FS.wOn) { rim(g); gauge(g, dt); } winDraw(g, dt); return; } if (FS.time >= 0) { timeDraw(g, dt); return; }
      rim(g); flowFx(g, dt); FXL.draw(g); gauge(g, dt); FXL.drawPop(g); const left = c.limit - c.elapsed(); if (!done && left < 10000) FXL.edge(g, '255,60,40', .2 + .16 * Math.sin(FS.t * 6)); };
    /* 받침 있는 컵: 새까맣게 뭉친 받침을 아이보리 접시로(색만, 모양은 그대로) */
    const saucer = im => { if (!im || cK !== 5) return im; try { const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; const q = k.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0); const D = q.getImageData(0, 0, k.width, k.height), d = D.data, w = k.width, hit = []; let y0 = 99, y1 = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] + d[i + 1] + d[i + 2] < 90) { hit.push(i); const y = Math.floor(i / 4 / w); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      for (let i = y0 * w * 4; i < d.length; i += 4) if (d[i + 3] > 127 && d[i] + d[i + 1] + d[i + 2] < 300 && !hit.includes(i)) hit.push(i);
      const S = new Set(hit), full = j => j >= 0 && j < d.length && d[j + 3] > 200; for (const i of hit) { const u = (Math.floor(i / 4 / w) - y0) / Math.max(1, y1 - y0), edge = !full(i - 4) || !full(i + 4) || !full(i + w * 4) || !full(i - w * 4), c3 = edge ? [142, 122, 98] : u > .72 ? [204, 188, 160] : u < .3 ? [255, 250, 238] : [240, 230, 210]; d[i] = c3[0]; d[i + 1] = c3[1]; d[i + 2] = c3[2]; } if (S.size) q.putImageData(D, 0, 0); return k; } catch (e) { return im; } };
    const fxReady = () => { IM.cup = saucer(IM.cup); IM.disp = tintIm(IM.disp, MD.prop); IM.front = tintIm(IM.front, MD.prop); IM.board = tintIm(IM.board, MD.board); IM.shelf = tintIm(IM.shelf, MD.prop); try { paintRoom(bkq); } catch (e) { console.error('pipe room', e); } FS.t = 0; FS.at = performance.now(); };
    c.frame(dt => { if (ready) { frameDraw(dt / (c.speed || 1)); try { fxFrame(); } catch (e) { if (!FS.err) { FS.err = 1; if (window.reportError) reportError(e); else console.error(e); } } } });

    /* ---------- 입력: 마우스 · 터치 ---------- */
    const at = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * AW, y = (e.clientY - r.top) / r.height * AH; const cx = Math.floor((x - OX) / CS), cy = Math.floor((y - OY) / CS); return cx < 0 || cy < 0 || cx >= W || cy >= H ? -1 : cy * W + cx; };
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (!okPtr(e)) return; const i = at(e); if (i >= 0) tap(i); });
    c.on(cv, 'pointermove', e => { hover = e.pointerType === 'mouse' ? at(e) : -1; });
    c.on(cv, 'pointerleave', () => { hover = -1; });

    /* ---------- 시작 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; ready = true;
      fxReady(); if (IM.dispM) { const b = bboxOf(IM.dispM); dbox = b; } standDisp(); if (IM.cupM) cbox = bboxOf(IM.cupM);
      c.pause(false); root.classList.add('pp-ready'); flowOn(); flowSet(ch.chain.length ? .016 : .006); SND.start(); };
    /* 4초 안에 그림이 다 오지 않은 기기: 먼저 시작하고, 다 오면 배경 · 색 · 물 채우기 자리를 다시 맞춤 */
    const lateReady = () => { if (!started || c.over || FS.full) return; FS.full = true; const T0 = FS.t; fxReady(); FS.t = T0; if (IM.dispM) dbox = bboxOf(IM.dispM); standDisp(); if (IM.cupM) cbox = bboxOf(IM.cupM); };
    Promise.all(need).then(() => { if (started) { lateReady(); return; } FS.full = true; go(); }); c.after(4000, go);

    if (window.__pipeTest && window.__toegun) window.__toegun.pipe = HOOK = {
      st: () => ({ st: FS.win >= 0 ? 'won' : FS.time >= 0 ? 'fail' : 'play', t: ready ? FS.t : 0, endT: Math.max(FS.win, FS.time, 0), ready, map: mi, mood: MD.n, lv: FS.lv, stage: STG[FS.stage][1], left: c.limit - c.elapsed(), staff: SNM[si], parts: FXL.P.length, fxs: FXS, need: FS.sol ? FS.sol.moves : null }),
      info: () => ({ ready, bg: bgId, mat, disp: dK, cup: cK, r0, r1, mask: mask.slice(), shown: shown.slice(), done, phase, chain: ch.chain.length, cupReached: ch.cup, lvl: +lvl.toFixed(2), minMoves: BD.moves, tries: BD.tries, fallback: BD.fallback,
        pending: q.reduce((a, b) => a + b, 0), flow: !!flow, fillT: +fillT.toFixed(2), clicks, limit: c.limit, speed: c.speed, drops: drops.length, over: c.over,
        names: { bg: PIPE_NAMES.bg[bgId], mat: PIPE_NAMES.mat[mat], disp: PIPE_NAMES.disp[dK], cup: PIPE_NAMES.cup[cK] }, layout: { dX, dY, cupX, cupY, nzX, nzY, inX, outX } }),
      solve: () => pipeSolve(mask, r0, r1), tap: i => tap(i),
      plan: () => { const s = pipeSolve(mask, r0, r1); return s ? s.sol.map(([k, o]) => [k, pipeClicks(mask[k], o)]).filter(x => x[1] > 0) : null; },
      center: i => { const r = cv.getBoundingClientRect(), [X, Y] = tileXY(i); return [r.left + (X + 21) / AW * r.width, r.top + (Y + 21) / AH * r.height]; },
      validate: n => pipeValidate(n)
    };
  } });
