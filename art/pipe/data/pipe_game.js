let PIPE_BAG = [], PIPE_LAST_BG = null;
const PIPE_MATS = ['steel', 'copper', 'acrylic', 'pvc', 'industrial'];
const PIPE_NAMES = {
  bg: { office: '일반 사무실 탕비실', night: '야근 중인 탕비실', cafeteria: '구내식당 정수기 구역', meeting: '회의실 휴게 공간', maint: '시설관리실' },
  mat: { steel: '스테인리스', copper: '구리', acrylic: '투명 아크릴', pvc: 'PVC', industrial: '산업용 강화' },
  disp: ['일반 물통형', '슬림형', '구형 아이보리', '스테인리스', '지력상사 프리미엄'],
  cup: ['지력상사 흰색 머그컵', '투명 유리컵', '사무실 종이컵', '파란색 머그컵', '녹색 머그컵', '아이보리 세라믹 컵', '스테인리스 컵', '손잡이 유리컵', '지부장 전용 머그컵', '투명 플라스틱 컵']
};
add({ id: 'pipe', name: '정수기 배관', cmd: '배관을 돌려 정수기 물을 컵까지 이어라', hint: '배관 조각을 누르면 90도 돕니다 · 파란 물이 컵에 닿으면 성공', boss: '정수기 물이 안 나오던데. 자네가 좀 보게.', time: PIPE_CONFIG.TIME_LIMIT, lv: 2, icon: '🚰',
  setup(root, c) {
    /* v4.7 remaster: Blender로 만든 입체 배관(재질 5종) · 정수기 5종 · 컵 10종을 도트 사무실 배경 5종 위에 조립.
       퍼즐은 6×3 그대로, 시작할 때 정답이 있는지 최소 회전 수까지 계산해 범위(일반 4~12 · 완화 2~7) 안의 판만 냄.
       물은 실제로 맞물린 배관만 따라 흐르고(유리 관찰창 모양으로 잘라 그림), 컵까지 이어지면 컵에 물이 차오른 뒤 성공 */
    if (!document.getElementById('pp-css')) document.head.append(h('style', { id: 'pp-css' }, PIPE_CSS));
    const C = PIPE_CONFIG, IMG = PIPE_IMG, AW = 426, AH = 274, W = C.GRID_COLUMNS, H = C.GRID_ROWS, CS = 42, OX = 87, OY = 58;
    const AS = C.ANIMATION_SPEED || 1, ROT = C.ROTATION_DURATION_MS / AS / 1000;
    if (!PIPE_BAG.length) { PIPE_BAG = shuffle(Object.keys(IMG.bg)); if (PIPE_BAG[0] === PIPE_LAST_BG) PIPE_BAG.push(PIPE_BAG.shift()); }
    const bgId = C.RANDOM_BACKGROUND ? PIPE_BAG.shift() : 'office'; PIPE_LAST_BG = bgId;
    const mat = C.RANDOM_PIPE_MATERIAL ? pick(PIPE_MATS) : 'steel', dK = C.RANDOM_DISPENSER ? irand(0, 4) : 0, cK = C.RANDOM_CUP ? irand(0, 9) : 0;
    const BD = pipeGenerateBoard(c.relax), r0 = BD.r0, r1 = BD.r1, mask = BD.mask.slice(), shown = BD.mask.slice();
    const BGI = IMG.bg[bgId], TI = IMG.tiles[mat], DI = IMG.disp[dK], CI = IMG.cups[cK];
    root.classList.add('pp-root');

    /* ---------- 그림 불러오기(다 될 때까지 시계 정지) ---------- */
    const cv = h('canvas', { class: 'pp-cv', width: AW, height: AH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const hudT = h('span', null, '배관을 이으세요'), hud = h('div', { class: 'pp-hud' }, h('i', { class: 'pp-drop' }), hudT);
    const tmB = h('b', null, '01:00'), tm = h('div', { class: 'pp-tm' }, h('i', { class: 'pp-watch' }), tmB);
    root.append(cv, hud, tm);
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
      if (!mask[i]) { SND.deny(); flash = { i, t: 0, deny: true }; return false; }
      mask[i] = rotatePipe(mask[i]); q[i]++; clicks++; SND.click(); SND.rot(); flash = { i, t: 0 };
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
      t += dt;
      /* 회전 진행(같은 칸은 차례로, 다른 칸은 동시에) */
      for (let i = 0; i < W * H; i++) { const a = anim[i]; if (!a) continue; a.t += dt;
        if (a.t >= ROT) { shown[i] = rotatePipe(a.from); q[i]--; anim[i] = null; SND.snap(); recompute(i); if (q[i] > 0) startAnim(i); } }
      /* 물 차오름 */
      const target = ch.chain.length;
      if (lvl < target) lvl = Math.min(target, lvl + dt * 9 * C.WATER_FLOW_SPEED * (phase === 'surge' ? 2 : 1));
      if (phase === 'wait' && !anim.some(Boolean)) phase = 'surge';
      if (phase === 'surge' && ch.cup && lvl >= target - 1e-6) { phase = 'outlet'; po = 0; setHud('물이 나옵니다!', 'ok'); }
      if (phase === 'outlet') { po = Math.min(1, po + dt / .28); if (po >= 1) { phase = 'fill'; fillT = 0; SND.pour(); } }
      if (phase === 'fill') { fillT = Math.min(1, fillT + dt * 1000 / (C.ENABLE_CUP_FILL_ANIMATION ? C.CUP_FILL_DURATION_MS : 1)); if (Math.random() < dt * 9) SND.glug();
        if (fillT >= 1) { phase = 'full'; setHud('배관 수리 완료!', 'win'); SND.win(); flowOff(); for (let k = 0; k < 18; k++) fx.push({ x: cupX + CI.top[0] + rand(-14, 14), y: cupY + CI.top[1] + rand(-10, 4), vx: rand(-20, 20), vy: rand(-40, -10), a: 1, col: pick(['#fff3b0', '#9fe0ff', '#ffffff']) }); c.after(650, () => c.win()); } }
      if (!done && hudT.textContent !== '정수기와 컵을 연결하세요' && ch.chain.length >= 3) setHud('정수기와 컵을 연결하세요');

      /* 1) 하늘 · 배경 */
      if (IM.sky) g.drawImage(IM.sky, 0, 0);
      for (const L of lights) { const on = Math.sin(t * L.sp + L.ph) > -.55; g.fillStyle = on ? L.col : '#141a30'; g.fillRect(L.x, L.y, 2, 3); }
      if (IM.bg) g.drawImage(IM.bg, 0, 0);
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
      if (IM.front) g.drawImage(IM.front, 0, 0);
      /* 6) 새는 물 · 연결 빛 · 파티클 · 선택 표시 */
      if (C.ENABLE_WATER_LEAK_EFFECT && !ch.cup && !done && lvl >= ch.chain.length - 1e-6 && !anim.some(Boolean)) {
        const e = ch.end, p = e.i < 0 ? [OX, rowY(r0)] : (() => { const [x, y] = tileXY(e.i), d = DV[e.b] || [0, 0]; return [x + 21 + d[0] * 20, y + 21 + d[1] * 20]; })();
        if (Math.random() < dt * 2.6 && drops.length < 14) { drops.push({ x: p[0] + rand(-1.5, 1.5), y: p[1] + 3, vy: rand(6, 14), a: 1, y0: p[1] }); if (Math.random() < .5) SND.drip(); if (Math.random() < .2) SND.leak(); }
      }
      for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.vy += 160 * dt; d.y += d.vy * dt; d.a -= dt * 1.6; if (d.a <= 0 || d.y > d.y0 + 26) { drops.splice(k, 1); continue; } g.fillStyle = `rgba(110,200,255,${d.a.toFixed(2)})`; g.fillRect(Math.round(d.x), Math.round(d.y), 1, 2); }
      for (let k = glows.length - 1; k >= 0; k--) { const gl = glows[k]; gl.t += dt; const a = 1 - gl.t / .22; if (a <= 0) { glows.splice(k, 1); continue; }
        g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(120,210,255,${(a * .55).toFixed(2)})`; g.beginPath(); g.arc(gl.x, gl.y, 5 + gl.t * 22, 0, 6.29); g.fill(); g.globalCompositeOperation = 'source-over';
        g.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`; g.fillRect(Math.round(gl.x) - 1, Math.round(gl.y) - 4, 2, 8); }
      for (let k = fx.length - 1; k >= 0; k--) { const p = fx[k]; p.vy += 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.4; if (p.a <= 0) { fx.splice(k, 1); continue; } g.globalAlpha = p.a; g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); g.globalAlpha = 1; }
      if (!done && hover >= 0) { const [X, Y] = tileXY(hover); g.strokeStyle = shown[hover] ? 'rgba(255,216,106,.75)' : 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.strokeRect(X + 1.5, Y + 1.5, 39, 39); }
      if (flash) { flash.t += dt; const [X, Y] = tileXY(flash.i), a = 1 - flash.t / .26; if (a <= 0) flash = null; else if (flash.deny) { g.fillStyle = `rgba(255,255,255,${(a * .15).toFixed(2)})`; g.fillRect(X + 2, Y + 2, 38, 38); }
        else { g.strokeStyle = `rgba(255,210,80,${a.toFixed(2)})`; g.lineWidth = 2; g.beginPath(); g.arc(X + 21, Y + 21, 23, -2.4 + flash.t * 4, -1.2 + flash.t * 4); g.stroke(); g.beginPath(); g.arc(X + 21, Y + 21, 23, .74 + flash.t * 4, 1.94 + flash.t * 4); g.stroke(); } }
      /* 남은 시간 */
      const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000); tmB.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; tm.classList.toggle('warn', s <= 10 && !done);
    };
    c.frame(dt => { if (ready) frameDraw(dt / (c.speed || 1)); });

    /* ---------- 입력: 마우스 · 터치 ---------- */
    const at = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * AW, y = (e.clientY - r.top) / r.height * AH; const cx = Math.floor((x - OX) / CS), cy = Math.floor((y - OY) / CS); return cx < 0 || cy < 0 || cx >= W || cy >= H ? -1 : cy * W + cx; };
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(cv, 'pointerdown', e => { e.preventDefault(); if (!okPtr(e)) return; const i = at(e); if (i >= 0) tap(i); });
    c.on(cv, 'pointermove', e => { hover = e.pointerType === 'mouse' ? at(e) : -1; });
    c.on(cv, 'pointerleave', () => { hover = -1; });

    /* ---------- 시작 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; ready = true;
      if (IM.dispM) { const b = bboxOf(IM.dispM); dbox = b; } standDisp(); if (IM.cupM) cbox = bboxOf(IM.cupM);
      c.pause(false); root.classList.add('pp-ready'); flowOn(); flowSet(ch.chain.length ? .016 : .006); SND.start(); };
    Promise.all(need).then(go); c.after(4000, go);

    if (window.__pipeTest) window.__toegun.pipe = {
      info: () => ({ ready, bg: bgId, mat, disp: dK, cup: cK, r0, r1, mask: mask.slice(), shown: shown.slice(), done, phase, chain: ch.chain.length, cupReached: ch.cup, lvl: +lvl.toFixed(2), minMoves: BD.moves, tries: BD.tries, fallback: BD.fallback,
        pending: q.reduce((a, b) => a + b, 0), flow: !!flow, fillT: +fillT.toFixed(2), clicks, limit: c.limit, speed: c.speed, drops: drops.length, over: c.over,
        names: { bg: PIPE_NAMES.bg[bgId], mat: PIPE_NAMES.mat[mat], disp: PIPE_NAMES.disp[dK], cup: PIPE_NAMES.cup[cK] }, layout: { dX, dY, cupX, cupY, nzX, nzY, inX, outX } }),
      solve: () => pipeSolve(mask, r0, r1), tap: i => tap(i),
      plan: () => { const s = pipeSolve(mask, r0, r1); return s ? s.sol.map(([k, o]) => [k, pipeClicks(mask[k], o)]).filter(x => x[1] > 0) : null; },
      center: i => { const r = cv.getBoundingClientRect(), [X, Y] = tileXY(i); return [r.left + (X + 21) / AW * r.width, r.top + (Y + 21) / AH * r.height]; },
      validate: n => pipeValidate(n)
    };
  } });
