G.order = { id: 'order', name: '결재 순서', cmd: '번호가 작은 서류부터 도장을 찍어라', hint: '순서가 틀리면 실패', boss: '결재는 순서대로. 기본이지.', time: ORDER_CONFIG.TIME_LIMIT,
  setup(root, c) {
    /* v5.2 remaster: Blender 서류 50종(종이 겹침·클립) · 도장 10종 · 결재 완료 서류함 · 배경 5종 · 직원 02~10 중 1명 · 지부장 반응.
       규칙은 그대로: 11~98 중 중복 없는 번호, 작은 번호부터 차례로, 순서가 틀리면 즉시 실패. 정답 표시·강조 없음 */
    if (!document.getElementById('oq-css')) document.head.append(h('style', { id: 'oq-css' }, ORDER_CSS));
    const C = ORDER_CONFIG, IMG = ORDER_IMG, MT = ORDER_META, AS = (C.ANIMATION_SPEED || 1) * (C.GAME_SPEED || 1);
    const W = 852, H = 548, INK = '#241C1A', FNT = "'Galmuri Display','Malgun Gothic',sans-serif";
    const bagPick = (k, keys) => { if (!ORDER_BAG[k].length) { ORDER_BAG[k] = shuffle(keys.slice()); if (ORDER_BAG[k][0] === ORDER_LAST[k]) ORDER_BAG[k].push(ORDER_BAG[k].shift()); } return ORDER_LAST[k] = ORDER_BAG[k].shift(); };
    const bgId = C.RANDOM_BACKGROUND ? bagPick('bg', Object.keys(IMG.bg)) : 'dusk';
    const stIdx = C.RANDOM_STAMP ? +bagPick('stamp', ORDER_STAMPS.map((s, i) => String(i))) : 0, ST = ORDER_STAMPS[stIdx];
    const empId = C.RANDOM_EMPLOYEE ? pick(ORDER_EMPLOYEES.filter(e => e !== ORDER_LAST.emp)) : '02'; ORDER_LAST.emp = empId;
    const R = orderSetupRound(Math.random, c.relax), items = R.items, sorted = R.sorted, need = R.count;
    root.classList.add('oq-root');
    const cv = h('canvas', { class: 'oq-cv', width: W * 2, height: H * 2 }), g0 = cv.getContext('2d'); let g = g0; root.append(cv);

    /* ---------- 그림 불러오기: 이번 판 서류만, 다 불러올 때까지 시계 정지 ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { doc: {} }; c.pause(true);
    const needs = [load(IMG.bg[bgId]).then(i => IM.bg = i), load(IMG.stamp[ST.id]).then(i => IM.stamp = i), load(IMG.seal[ST.id]).then(i => IM.seal = i),
      load(IMG.tray.body).then(i => IM.trayB = i), load(IMG.tray.front).then(i => IM.trayF = i), load(IMG.staff).then(i => IM.staff = i), load(IMG.boss).then(i => IM.boss = i)];
    items.forEach(it => needs.push(load(IMG.doc[it.doc.id]).then(i => IM.doc[it.doc.id] = i)));

    /* ---------- 소리(전용 합성 18종 · 공통 음소거 따름 · 같은 소리 연타 제한) ---------- */
    const last = {}, gate = (k, ms) => { const n = performance.now(); if (last[k] && n - last[k] < ms) return false; last[k] = n; return true; };
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.6);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const loops = new Set();
    const SND = {
      select: () => { if (gate('sel', 50)) tone(1500, .025, 'triangle', .03); },                                     // 1 서류 선택
      paper: () => { if (gate('paper', 60)) noise(.09, 'bandpass', 2600, .07, .7); },                                // 2 종이
      clip: () => { if (gate('clip', 80)) { tone(3400, .02, 'triangle', .025); tone(4100, .02, 'triangle', .02, .03); } }, // 3 클립
      lift: () => { if (gate('lift', 50)) noise(.05, 'highpass', 3000, .03); },                                       // 4 도장 들기
      hit: kind => { if (!gate('hit', 35)) return;                                                                    // 5·6·7 원목/고무/금속/자동 타격음
        if (kind === 'wood') { tone(170, .09, 'sine', .14); noise(.05, 'lowpass', 900, .16, 1.2); tone(720, .03, 'triangle', .04); }
        else if (kind === 'rubber') { tone(120, .1, 'sine', .14); noise(.07, 'lowpass', 500, .18, .8); }
        else if (kind === 'metal') { tone(150, .08, 'sine', .12); noise(.05, 'lowpass', 1200, .12); tone(2600, .06, 'triangle', .03, .01); }
        else { noise(.03, 'bandpass', 2200, .12, 4); tone(140, .08, 'sine', .12, .02); noise(.04, 'lowpass', 700, .12, 1, .02); noise(.03, 'bandpass', 1800, .08, 4, .09); } },
      ink: () => { noise(.12, 'lowpass', 1600, .03, .6, .02); },                                                       // 8 인주
      move: () => { noise(.22, 'bandpass', 1300, .05, .6); },                                                          // 9 서류 이동
      tray: () => { if (gate('tray', 60)) { noise(.07, 'lowpass', 1100, .1, .9); tone(260, .05, 'sine', .04); } },   // 10 서류함
      ok: () => { tone(1046, .06, 'triangle', .035, .03); },                                                           // 11 결재 완료
      streak: () => { [988, 1319, 1568].forEach((f, i) => tone(f, .08, 'triangle', .045, i * .05)); },                // 12 연속 결재
      warn: () => { tone(330, .14, 'square', .05); tone(262, .22, 'square', .05, .12); },                              // 13 경고
      boss: () => { tone(196, .3, 'sawtooth', .06); tone(185, .3, 'square', .03, .02); },                              // 14 지부장 경고
      done: () => { [659, 784, 988, 1319].forEach((f, i) => tone(f, .14, 'triangle', .05, i * .09)); },              // 15 업무 완료
      type: () => { if (gate('type', 120)) noise(.02, 'bandpass', 3500, .015, 3); },                                   // 17 타이핑
      hover: () => { if (gate('hover', 90)) tone(2200, .012, 'sine', .008); }                                          // 18 마우스
    };
    let amb = null;   // 16 사무실 환경음(공조기 웅웅) — 업무가 끝나면 멈춤
    if (!opt.muted && actx) try {
      const o = actx.createOscillator(), gn = actx.createGain(), fl = actx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 52; fl.type = 'lowpass'; fl.frequency.value = 140; gn.gain.value = 0;
      o.connect(fl); fl.connect(gn); gn.connect(out()); o.start(); amb = { o, gn }; loops.add(amb); gn.gain.setTargetAtTime(.009, actx.currentTime, .6);
    } catch (e) {}
    const stopAmb = () => { if (!amb) return; try { amb.gn.gain.setTargetAtTime(0, actx.currentTime, .08); const a = amb; setTimeout(() => { try { a.o.stop(); } catch (e) {} loops.delete(a); }, 400); } catch (e) { loops.delete(amb); } amb = null; };
    c.cleanup(() => { for (const a of loops) try { a.o.stop(); } catch (e) {} loops.clear(); });

    /* ---------- 배치: 전자결재 창 5×4(완화 5×2) · 서류 크기 ---------- */
    const WIN = { x: 228, y: 6, w: 512, h: 424 }, GX0 = 236, GX1 = 732, GY0 = 42, GY1 = 428;
    const DM = MT.doc, PWpx = DM.tr[0] - DM.tl[0], PHpx = DM.bl[1] - DM.tl[1], PCX = (DM.tl[0] + DM.tr[0]) / 2, PCY = (DM.tl[1] + DM.bl[1]) / 2;
    const DS = c.relax ? .205 : .168, pw = PWpx * DS, ph = PHpx * DS;      // 화면 위 종이 크기
    const cw = (GX1 - GX0) / R.cols, rh = (GY1 - GY0) / R.rows;
    items.forEach((it, k) => { const col = k % R.cols, row = Math.floor(k / R.cols); it.k = k; it.cx = GX0 + cw * (col + .5); it.cy = GY0 + rh * (row + .5); it.r = it.rot * Math.PI / 180; it.approved = false; it.state = 'READY'; });
    const NB = [.109, .156, .891, .409];   // '결재 번호' 칸(종이 비율) — 50종 모두 같은 자리
    const SEAL = c.relax ? 40 : 30;        // 인영 지름
    const SM0 = MT.stamp[ST.id], SRW = SM0.right[0] - SM0.left[0];
    /* 서류함(오른쪽 아래) */
    const TM = MT.tray, TS = .205, TX = 743, TY = 438, TFL = TM.floor;
    const tray = (x, y) => [TX + x * TS, TY + y * TS];
    const TRC = tray((TFL[0][0] + TFL[1][0]) / 2, TFL[0][1] + (TFL[2][1] - TFL[0][1]) * .55), TDS = (TFL[1][0] - TFL[0][0]) * TS * .8 / PWpx;

    /* ---------- 상태 ---------- */
    let idx = 0, shownN = 0, done = null, t = 0, started = false, endT = 0, idleT = 0, lineT = 0, line = ORDER_LINES.start, wrongIt = null;
    let hover = null, ptr = null, ptrType = 'mouse', anims = [], stack = [], parts = [], toast = null, streakAt = [], lastOkT = -9, fastSaid = false;
    const emp = { st: 'WORK_IDLE', until: 0, hop: 0, blinkAt: 2, cyc: 3 }, boss = { face: 'idle', until: 0, nod: 0, talk: 1.2 };
    const EMP_FACE = { WORK_IDLE: 'neutral', TYPING: 'focus', READ_DOCUMENT: 'focus', WRITE_NOTE: 'resume', CHECK_DOCUMENT: 'focus', ORGANIZE_PAPERS: 'relief', WATCH_STAMP: 'focus', APPROVAL_REACTION: 'smile', HAPPY: 'smile', SURPRISED: 'startled', CONFUSED: 'puzzled', FAILURE: 'caught', SUCCESS: 'smile' };
    const empSet = (s, sec) => { if (!C.ENABLE_EMPLOYEE_REACTION) return; emp.st = s; emp.until = t + sec; };
    const bossSet = (f, sec) => { if (!C.ENABLE_BOSS_REACTION) return; boss.face = f; boss.until = t + sec; };
    const say = s => { if (line !== s) { line = s; lineT = t; boss.talk = .8; } };

    /* ---------- 서류 한 장 그림(이미지 + 번호 글자 + 찍힌 인영)을 따로 구워 둠 ---------- */
    const SPR = {};
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3, wt = '') => { g.font = `${wt}${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rrect = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const bakeDoc = it => {
      const im = IM.doc[it.doc.id], cvs = SPR[it.k] || (SPR[it.k] = document.createElement('canvas')), sw = 512 * DS, sh = 640 * DS;
      cvs.width = Math.ceil(sw * 2); cvs.height = Math.ceil(sh * 2); const q = cvs.getContext('2d'), keep = g; g = q; q.setTransform(2, 0, 0, 2, 0, 0); q.imageSmoothingQuality = 'high';
      try {
        if (im) q.drawImage(im, 0, 0, sw, sh); else { q.fillStyle = '#fbfaf6'; q.fillRect(DM.tl[0] * DS, DM.tl[1] * DS, pw, ph); }
        const x0 = (DM.tl[0] + NB[0] * PWpx) * DS, y0 = (DM.tl[1] + NB[1] * PHpx) * DS, x1 = (DM.tl[0] + NB[2] * PWpx) * DS, y1 = (DM.tl[1] + NB[3] * PHpx) * DS;
        txt(String(it.number), (x0 + x1) / 2, (y0 + y1) / 2 + (y1 - y0) * .1, Math.round((y1 - y0) * 1.02), '#1d1a24', 'center', null, 0, 'bold ');
        if (it.ink) { const s = it.ink; q.save(); q.translate((DM.tl[0] + PWpx / 2) * DS + s.x, (DM.tl[1] + PHpx / 2) * DS + s.y); q.rotate(s.r); q.globalAlpha = s.a;
          if (IM.seal) q.drawImage(IM.seal, -SEAL / 2 * s.z, -SEAL / 2 * s.z, SEAL * s.z, SEAL * s.z); q.restore(); }
      } finally { g = keep; }
    };
    /* 종이 가운데(cx, cy) 기준으로 서류 그림 그리기 */
    const drawDoc = (it, cx, cy, rot, sc = 1, sq = 1, al = 1) => { const sp = SPR[it.k]; if (!sp) return; const sw = 512 * DS, sh = 640 * DS;
      g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc * sq); g.globalAlpha = al; g.drawImage(sp, -PCX * DS, -PCY * DS, sw, sh); g.restore(); g.globalAlpha = 1; };
    const shadow = (cx, cy, rot, sc, lift) => { if (!C.ENABLE_DYNAMIC_SHADOWS) return; g.save(); g.translate(cx + 2 + lift * 6, cy + 3 + lift * 9); g.rotate(rot); g.scale(sc, sc);
      g.fillStyle = `rgba(10,14,30,${(.22 - lift * .1).toFixed(3)})`; g.filter = 'none'; rrect(-pw / 2, -ph / 2, pw, ph, 3); g.fill(); g.restore(); };

    /* ---------- 좌표 · 판정 ---------- */
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const local = (it, x, y) => { const dx = x - it.cx, dy = y - it.cy, cs = Math.cos(-it.r), sn = Math.sin(-it.r); return [dx * cs - dy * sn, dx * sn + dy * cs]; };
    const hitDoc = (x, y) => { for (const it of items) { if (it.approved) continue; const [lx, ly] = local(it, x, y); if (Math.abs(lx) <= pw / 2 + 2 && Math.abs(ly) <= ph / 2 + 2) return it; } return null; };
    const CUR_BTN = [646, 10, 88, 18];
    const inBtn = (x, y) => x >= CUR_BTN[0] && x <= CUR_BTN[0] + CUR_BTN[2] && y >= CUR_BTN[1] && y <= CUR_BTN[1] + CUR_BTN[3];

    /* ---------- 결재(클릭 순간 판정 · 애니 끝을 기다리지 않음) ---------- */
    const approve = (it, px, py) => {
      if (!started || c.over || done) return 'IGNORE';
      const J = orderJudge(it, sorted, idx); if (J === 'IGNORE') return J; idleT = 0;
      if (J === 'WRONG' && C.FAIL_ON_WRONG_ORDER) {   // 즉시 실패(확정 뒤 뒤집히지 않음)
        done = 'fail'; endT = t; wrongIt = it; toast = null; c.pause(true); stopAmb(); SND.warn(); SND.boss(); bossSet('angry', 99); empSet('SURPRISED', 99); say(ORDER_LINES.fail);
        const txtF = orderFailText(it.number, sorted[idx]); c.after(800, () => { if (!c.over) c.fail(txtF); }); return J;
      }
      it.approved = true; it.state = 'WINDUP'; idx++; const nowN = idx; if (hover === it) hover = null;
      const [lx, ly] = px == null ? [rand(-pw * .1, pw * .25), rand(ph * .12, ph * .3)] : local(it, px, py);
      const ix = clamp(lx, -pw / 2 + SEAL * .45, pw / 2 - SEAL * .45), iy = clamp(ly, -ph / 2 + SEAL * .45, ph / 2 - SEAL * .45);
      anims.push({ it, t: 0, ix, iy, phase: 'WINDUP', inked: false, rot: it.r, sr: rand(-.2, .2) });
      it.ink = { x: ix, y: iy, r: rand(-.22, .22), a: C.ENABLE_INK_EFFECT ? rand(.78, .95) : .92, z: rand(.96, 1.06) };
      SND.select(); SND.lift(); empSet('WATCH_STAMP', .6); bakeStatic();
      if (nowN === need) { c.pause(true); done = 'closing'; }   // 마지막 정답: 그 순간 시계 정지 · 결과 확정
      // 연속 결재 반응
      if (t - lastOkT < 1.6 && nowN >= 5 && !fastSaid) { fastSaid = true; say(ORDER_LINES.fast); bossSet('smug', 1.4); }
      lastOkT = t;
      if (ORDER_TOASTS[nowN] && nowN < need) { toast = { s: ORDER_TOASTS[nowN], t: 0 }; SND.streak(); streakAt.push(t); burst(WIN.x + WIN.w - 120, WIN.y + 18, ['#f6c33a', '#ffe18a', '#ffffff'], 18, 120);
        if (nowN === 15) empSet('HAPPY', 1.4); else empSet('APPROVAL_REACTION', 1); if (nowN === 10) say(ORDER_LINES.mid); }
      return J;
    };
    c.on(cv, 'pointermove', e => { const p = lxy(e); ptr = p; ptrType = e.pointerType || 'mouse'; const it = hitDoc(p[0], p[1]); if (it !== hover && it && !done) SND.hover(); hover = it;
      cv.style.cursor = done ? 'default' : inBtn(p[0], p[1]) ? 'pointer' : it ? (ORDER_CURSOR && ptrType === 'mouse' ? 'none' : 'pointer') : 'default'; });
    c.on(cv, 'pointerleave', () => { hover = null; ptr = null; });
    c.on(cv, 'pointerdown', e => { const p = lxy(e); ptrType = e.pointerType || 'mouse';
      if (inBtn(p[0], p[1])) { e.preventDefault(); ORDER_CURSOR = !ORDER_CURSOR; SND.select(); bakeStatic(); return; }
      const it = hitDoc(p[0], p[1]); if (!it) return; e.preventDefault(); approve(it, p[0], p[1]); });

    /* ---------- 고정 그림(배경 · 창 · 남은 서류 · 기록판 바탕)을 한 장으로 구워 둠 ---------- */
    let LB = null, lastKey = '', bakeN = 0;
    const drawWindow = () => {
      const { x, y, w, h: hh } = WIN;
      g.fillStyle = 'rgba(8,10,24,.35)'; rrect(x + 3, y + 5, w, hh, 10); g.fill();
      g.fillStyle = '#1e2f5c'; rrect(x, y, w, hh, 10); g.fill();
      g.save(); rrect(x, y, w, hh, 10); g.clip();   // 항공우편 줄무늬(기존 화면의 느낌 유지)
      for (let k = -2; k < w / 14 + 2; k++) { g.fillStyle = k % 2 ? '#d8382f' : '#fdfaf2'; g.beginPath(); g.moveTo(x + k * 14, y); g.lineTo(x + k * 14 + 7, y); g.lineTo(x + k * 14 + 1, y + 5); g.lineTo(x + k * 14 - 6, y + 5); g.fill(); }
      g.restore();
      // 제목줄
      g.fillStyle = '#fdfaf2'; rrect(x + 10, y + 10, 22, 16, 2); g.fill(); g.strokeStyle = '#1e2f5c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 10, y + 11); g.lineTo(x + 21, y + 19); g.lineTo(x + 32, y + 11); g.stroke();
      txt('전자결재 · 결재 대기함', x + 40, y + 19, 13.5, '#fdfaf2', 'left', null, 0, 'bold ');
      // 서류 놓는 판
      const gr = g.createLinearGradient(0, GY0 - 6, 0, GY1); gr.addColorStop(0, '#e4e9f2'); gr.addColorStop(1, '#cfd8e6'); g.fillStyle = gr; rrect(x + 6, GY0 - 6, w - 12, GY1 - GY0 + 2, 6); g.fill();
      g.strokeStyle = 'rgba(30,47,92,.08)'; g.lineWidth = 1; for (let k = 1; k < R.cols; k++) { const xx = GX0 + cw * k; g.beginPath(); g.moveTo(xx, GY0); g.lineTo(xx, GY1 - 4); g.stroke(); }
      for (let k = 1; k < R.rows; k++) { const yy = GY0 + rh * k - 3; g.beginPath(); g.moveTo(GX0, yy); g.lineTo(GX1, yy); g.stroke(); }
      // 도장 커서 켜기/끄기
      const b = CUR_BTN; g.fillStyle = ORDER_CURSOR ? '#f6bd45' : 'rgba(255,255,255,.18)'; rrect(b[0], b[1], b[2], b[3], 9); g.fill();
      txt(ORDER_CURSOR ? '도장 커서 켬' : '도장 커서 끔', b[0] + b[2] / 2, b[1] + b[3] / 2 + .5, 10.5, ORDER_CURSOR ? '#1e2f5c' : '#fdfaf2', 'center', null, 0, 'bold ');
    };
    const drawSlotTrace = it => {   // 결재가 끝나 빠져나간 자리: 흐린 흔적만(다른 서류는 그대로)
      g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); g.setLineDash([4, 4]); g.strokeStyle = 'rgba(30,47,92,.28)'; g.lineWidth = 1.4; rrect(-pw / 2, -ph / 2, pw, ph, 4); g.stroke(); g.setLineDash([]);
      g.fillStyle = 'rgba(30,47,92,.05)'; rrect(-pw / 2, -ph / 2, pw, ph, 4); g.fill(); g.restore();
    };
    const REC = { x: 228, y: 436, w: 512, h: 108 };
    const recCell = k => { const per = Math.ceil(need / 2), row = Math.floor(k / per), col = k % per, x0 = REC.x + 70, cwid = (REC.w - 78) / per; return [x0 + col * cwid + 2, REC.y + 10 + row * 48, cwid - 4, 42]; };
    const drawRecBase = () => {
      const { x, y, w, h: hh } = REC; g.fillStyle = 'rgba(8,10,24,.35)'; rrect(x + 3, y + 4, w, hh, 10); g.fill();
      const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#2a3a66'); gr.addColorStop(1, '#1e2a4c'); g.fillStyle = gr; rrect(x, y, w, hh, 10); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 1.5; g.stroke();
      txt('결재', x + 35, y + 38, 15, '#f6bd45', 'center', null, 0, 'bold '); txt('완료', x + 35, y + 56, 15, '#f6bd45', 'center', null, 0, 'bold '); txt('순서', x + 35, y + 74, 15, '#f6bd45', 'center', null, 0, 'bold ');
      for (let k = 0; k < need; k++) { const [cx, cy, cw2, ch] = recCell(k); g.fillStyle = 'rgba(255,255,255,.07)'; rrect(cx, cy, cw2, ch, 6); g.fill(); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 1; g.stroke();
        txt(String(k + 1), cx + 7, cy + 8, 8.5, 'rgba(255,255,255,.4)', 'center'); }
    };
    const drawPostit = () => {
      g.save(); g.translate(112, 222); g.rotate(-.04);
      g.fillStyle = 'rgba(30,18,10,.3)'; g.fillRect(-90, -70, 190, 148);
      const gr = g.createLinearGradient(0, -74, 0, 74); gr.addColorStop(0, '#fbe08a'); gr.addColorStop(1, '#f2c45a'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-94, -74); g.lineTo(94, -74); g.lineTo(94, 54); g.lineTo(74, 74); g.lineTo(-94, 74); g.closePath(); g.fill();
      g.fillStyle = '#d9a640'; g.beginPath(); g.moveTo(94, 54); g.lineTo(74, 54); g.lineTo(74, 74); g.closePath(); g.fill();
      g.fillStyle = '#c0392b'; g.beginPath(); g.arc(0, -70, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-2, -72, 2, 0, 7); g.fill();
      txt('결재 방법!', 0, -50, 16.5, '#b8402f', 'center', null, 0, 'bold ');
      const L = [['1', '번호가 작은 서류부터'], ['2', '눌러서 도장 쾅!'], ['3', '순서가 틀리면 실패']];
      L.forEach(([k, s], j) => { const yy = -22 + j * 25; g.fillStyle = '#3d755d'; g.beginPath(); g.arc(-78, yy, 8, 0, 7); g.fill(); txt(k, -78, yy + .5, 11, '#fffdf8'); txt(s, -65, yy, 13.5, INK, 'left'); });
      g.fillStyle = 'rgba(120,80,30,.35)'; g.fillRect(-76, 44, 152, 1.5); txt(`이번 도장: ${ST.name}`, 0, 58, 10.5, '#5a4a3a');
      g.restore();
    };
    const drawBossStatic = () => {
      const x = 6, y = 6, w = 212, hh = 134;
      g.fillStyle = 'rgba(20,12,10,.35)'; rrect(x + 3, y + 5, w, hh, 12); g.fill(); g.fillStyle = '#2a2440'; rrect(x, y, w, hh, 12); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#3a3360'; rrect(x + 8, y + 26, 76, 76, 8); g.fill(); txt('지부장', x + 46, y + 15, 11, '#f6bd45', 'center', null, 0, 'bold ');
      const bx = x + 90, by = y + 10, bw = 116, bh = 76; g.fillStyle = '#fffdf8'; rrect(bx, by, bw, bh, 9); g.fill(); g.beginPath(); g.moveTo(bx, by + 30); g.lineTo(bx - 7, by + 36); g.lineTo(bx, by + 40); g.fill();
    };
    const drawStatic = () => {
      if (IM.bg) g.drawImage(IM.bg, 0, 0, W, H); else { g.fillStyle = '#4a3a50'; g.fillRect(0, 0, W, H); }
      drawWindow(); drawRecBase(); drawPostit(); drawBossStatic();
      for (const it of items) { if (it.approved) drawSlotTrace(it); else { shadow(it.cx, it.cy, it.r, 1, 0); drawDoc(it, it.cx, it.cy, it.r); } }
      if (IM.trayB) g.drawImage(IM.trayB, TX, TY, 512 * TS, 384 * TS);
    };
    const bakeStatic = () => { if (c.over && done !== 'fail') return; LB = LB || document.createElement('canvas'); LB.width = W * 2; LB.height = H * 2; bakeN++;
      g = LB.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; try { drawStatic(); } finally { g = g0; } };

    /* ---------- 사람(도트): 직원 02~10 중 1명 · 지부장(BOSS_FACE 원형 축소본) ---------- */
    const SMT = MT.staff, SE = SMT.staff[empId], BM = MT.boss;
    const drawEmp = () => {
      if (!IM.staff) return; const sc = 3, bx = 112, hop = emp.hop > 0 ? Math.abs(Math.sin(emp.hop * 10)) * 8 * Math.min(1, emp.hop) : 0, br = Math.sin(t * 2.1) > .55 ? 1 : 0;
      const bodyTop = H + 2 - SE.bh * sc - hop, prev = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
      g.drawImage(IM.staff, SMT.body * SMT.cw, SE.row * SMT.ch, 46, SE.bh, bx - 17 * sc, bodyTop + br, 46 * sc, SE.bh * sc);
      const st = emp.until > t || done ? emp.st : emp.st; let f = EMP_FACE[st] || 'neutral';
      if (f === 'neutral' && t > emp.blinkAt) { f = 'blink'; if (t > emp.blinkAt + .13) emp.blinkAt = t + 2 + Math.random() * 3; }
      const fi = Math.max(0, SMT.order.indexOf(f)); g.drawImage(IM.staff, fi * SMT.cw, SE.row * SMT.ch, 46, 36, bx - 16 * sc, bodyTop - (SE.yc - 2) * sc + br, 46 * sc, 36 * sc);
      g.imageSmoothingEnabled = prev;
      // 하는 일에 따라 손에 든 것(종이 · 펜 · 서류 묶음 · 자판)
      const hx = bx + 6, hy = bodyTop + 14 + br;
      if (st === 'READ_DOCUMENT' || st === 'CHECK_DOCUMENT') { g.save(); g.translate(hx + 30, hy - 4); g.rotate(-.12); g.fillStyle = '#fbfaf6'; g.fillRect(-12, -15, 24, 30); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.strokeRect(-12, -15, 24, 30);
        g.fillStyle = '#2f4a8a'; g.fillRect(-12, -15, 24, 5); for (let k = 0; k < 4; k++) { g.fillStyle = '#bbb'; g.fillRect(-8, -5 + k * 5, 16 - (k % 2) * 5, 1.6); } if (st === 'CHECK_DOCUMENT') { g.strokeStyle = '#3d9a5d'; g.lineWidth = 2; g.beginPath(); g.moveTo(-5, 9); g.lineTo(-2, 12); g.lineTo(4, 6); g.stroke(); } g.restore(); }
      else if (st === 'WRITE_NOTE') { g.fillStyle = '#fbe08a'; g.fillRect(hx + 18, hy - 2, 20, 18); g.save(); g.translate(hx + 34 + Math.sin(t * 14) * 2, hy + 2); g.rotate(.7); g.fillStyle = '#1f4fa0'; g.fillRect(-1.5, -12, 3, 16); g.restore(); }
      else if (st === 'ORGANIZE_PAPERS') { for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#f1efe8' : '#fbfaf6'; g.fillRect(hx + 16 + k, hy + 4 - k * 3 + Math.sin(t * 6 + k) * 1.2, 26, 6); g.strokeStyle = 'rgba(0,0,0,.25)'; g.strokeRect(hx + 16 + k, hy + 4 - k * 3, 26, 6); } }
      else if (st === 'TYPING') { g.fillStyle = '#3a3d44'; g.fillRect(hx + 10, hy + 18, 44, 8); for (let k = 0; k < 6; k++) { g.fillStyle = (Math.floor(t * 12) + k) % 4 ? '#c3c8cf' : '#fff'; g.fillRect(hx + 12 + k * 7, hy + 20, 5, 4); } }
      if (st === 'SURPRISED' || st === 'FAILURE') txt('!', bx + 50, bodyTop - 70, 26, '#e0405a', 'center', '#fffdf8', 4);
      if (st === 'CONFUSED') txt('?', bx + 50, bodyTop - 70, 24, '#4f6f9e', 'center', '#fffdf8', 4);
      if (done === 'win') for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1; txt('♪', bx + Math.cos(a) * 44, bodyTop - 80 + Math.sin(a) * 10, 14, '#ffe18a', 'center', INK, 3); }
    };
    const ROWS = new Map();
    const bossFace = () => boss.until > t ? boss.face : done ? boss.face : idleT > 8 ? 'angry' : idleT > 4.5 ? 'sus' : 'idle';
    const drawBoss = () => {
      const x = 6, y = 6, face = bossFace(); const talk = boss.talk > 0 && Math.sin(t * 30) > 0, fi = Math.max(0, BM.faces.indexOf(talk && face === 'idle' ? 'smug' : face)), nod = boss.nod > 0 ? Math.sin(boss.nod * 14) * 2 : 0;
      if (IM.boss) { const prev = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; const sc = 2, hx = x + 10, hy = y + 30 + nod;
        g.save(); rrect(x + 8, y + 26, 76, 76, 8); g.clip();
        g.drawImage(IM.boss, 0, BM.head, BM.bw, BM.bh, hx + 2, hy + 34 * sc - 12, BM.bw * sc, BM.bh * sc);
        g.drawImage(IM.boss, fi * BM.head, 0, BM.head, BM.head, hx + 2, hy - 6, BM.head * sc, BM.head * sc); g.restore(); g.imageSmoothingEnabled = prev; }
      const bx = x + 90, by = y + 10, bw = 116; let s = line; const shownChars = done ? s.length : Math.floor((t - lineT) * 40); if (!done) s = s.slice(0, shownChars);
      let rows = ROWS.get(s); if (!rows) { g.font = `12.5px ${FNT}`; rows = []; let r = '';
        for (const wd of s.split(' ')) { const tt = r ? r + ' ' + wd : wd; if (g.measureText(tt).width > bw - 14 && r) { rows.push(r); r = wd; } else r = tt; } if (r) rows.push(r); ROWS.set(s, rows); }
      rows.slice(0, 3).forEach((rw, j) => txt(rw, bx + 7, by + 20 + j * 18 + (3 - Math.min(3, rows.length)) * 9, 12.5, INK, 'left'));
      const sec = Math.max(0, Math.ceil((c.limit - c.elapsed()) / 1000));
      txt(`진행도 ${Math.round(shownN)} / ${need}`, x + 92, y + 103, 12.5, '#fffdf8', 'left', null, 0, 'bold ');
      txt(`남은 시간 ${sec}초`, x + 92, y + 121, 11.5, sec <= 10 && !done ? '#ff8a8a' : '#cfc8e8', 'left');
    };
    const drawProgress = () => {   // 제목줄 오른쪽: 결재 완료 n / 20 · 진행 막대
      const x = WIN.x + 250, y = WIN.y + 13; txt(`결재 완료 ${Math.round(shownN)} / ${need}`, x, y + 6, 12.5, '#ffe18a', 'left', null, 0, 'bold ');
      g.fillStyle = 'rgba(255,255,255,.15)'; rrect(WIN.x + 10, WIN.y + 30, WIN.w - 20, 4, 2); g.fill();
      if (C.ENABLE_PROGRESS_BAR) { const q = shownN / need; g.fillStyle = '#f6bd45'; rrect(WIN.x + 10, WIN.y + 30, Math.max(4, (WIN.w - 20) * q), 4, 2); g.fill(); }
      const sp = streakAt.length ? t - streakAt[streakAt.length - 1] : 9; if (sp < .8) { g.globalAlpha = 1 - sp / .8; g.strokeStyle = '#ffe18a'; g.lineWidth = 2; rrect(x - 6, y - 4, 126, 20, 8); g.stroke(); g.globalAlpha = 1; }
    };
    const drawRecords = () => {
      for (let k = 0; k < Math.min(idx, need); k++) { const [cx, cy, cw2, ch] = recCell(k), it = items.find(i => i.number === sorted[k]); const a = anims.find(a => a.it === it); if (a && a.phase !== 'DONE') continue;
        g.fillStyle = '#fdfaf2'; rrect(cx, cy, cw2, ch, 6); g.fill(); g.strokeStyle = '#c62028'; g.lineWidth = 1.5; g.stroke();
        txt(String(k + 1), cx + 7, cy + 8, 8.5, '#8a7a6a', 'center'); txt(String(sorted[k]), cx + cw2 / 2 + 2, cy + ch / 2 + 3, 19, '#1d1a24', 'center', null, 0, 'bold ');
        g.strokeStyle = 'rgba(198,32,40,.6)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx + cw2 - 8, cy + 9, 5, 0, 7); g.stroke(); }
    };
    const drawTray = () => {
      for (let k = 0; k < stack.length; k++) { const s = stack[k]; drawDoc(s.it, TRC[0] + s.dx, TRC[1] - k * 1.15 + s.dy, s.r, TDS / DS, .78); }
      if (IM.trayF) g.drawImage(IM.trayF, TX, TY, 512 * TS, 384 * TS);
    };
    const drawStamp = (x, y, lift, sq = 1, al = 1, scl = 1) => {   // (x, y) = 고무면 가운데
      if (!IM.stamp) return; const sc = SEAL / SRW * scl, w = 384 * sc, hh = 512 * sc;
      if (C.ENABLE_DYNAMIC_SHADOWS) { g.fillStyle = `rgba(10,14,30,${(.25 * al * Math.max(.2, 1 - lift / 40)).toFixed(3)})`; g.beginPath(); g.ellipse(x + 2 + lift * .25, y + 2, SEAL * .5 * scl * (1 + lift / 60), SEAL * .2 * scl, 0, 0, 7); g.fill(); }
      g.globalAlpha = al; g.save(); g.translate(x, y - lift); g.scale(1 + (1 - sq) * .6, sq); g.drawImage(IM.stamp, -SM0.rubber[0] * sc, -SM0.rubber[1] * sc, w, hh); g.restore(); g.globalAlpha = 1;
    };

    /* ---------- 한 프레임 ---------- */
    const go = () => { if (started || c.over) return; started = true; items.forEach(bakeDoc); bakeStatic(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { items.forEach(bakeDoc); bakeStatic(); });
      root.classList.add('oq-ready'); c.pause(false); lineT = 0; empSet('TYPING', 1.5); };
    Promise.all(needs).then(go); const fb = setTimeout(go, 4000); c.cleanup(() => clearTimeout(fb));
    const PH_T = () => [C.STAMP_WINDUP_MS / 1000, C.STAMP_IMPACT_MS / 1000, C.STAMP_RECOVERY_MS / 1000, .07, C.DOCUMENT_TRANSFER_MS / 1000];
    const ease = q => 1 - Math.pow(1 - q, 3);
    const docPos = a => {   // 애니 중인 서류의 위치·크기·회전
      const [w1, w2, w3, lf, tr] = PH_T(), it = a.it, T1 = w1 + w2 + w3, tt = a.t;
      if (tt < w1 + w2 * .5) return { x: it.cx, y: it.cy, r: it.r, s: 1, lift: 0 };
      if (tt < T1) { const k = (tt - w1 - w2 * .5) / (w2 * .5 + w3); return { x: it.cx, y: it.cy, r: it.r, s: 1 - .03 * Math.sin(Math.min(1, k * 2) * Math.PI), lift: 0 }; }
      if (tt < T1 + lf) { const k = (tt - T1) / lf; return { x: it.cx, y: it.cy - 4 * k, r: it.r, s: 1 + .06 * k, lift: k }; }
      const k = Math.min(1, (tt - T1 - lf) / tr), e = ease(k), sx = it.cx, sy = it.cy - 4, tx = TRC[0] + a.tdx, ty = TRC[1] - a.slot * 1.15 + a.tdy, mx = (sx + tx) / 2, my = Math.min(sy, ty) - 110;
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * mx + e * e * tx, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * my + e * e * ty;
      return { x, y, r: it.r + (a.tr - it.r) * e + Math.sin(k * Math.PI) * .35, s: 1.06 + (TDS / DS - 1.06) * e, sq: 1 - .22 * e, lift: 1 - e * .8 };
    };
    const draw = () => {
      g.setTransform(1, 0, 0, 1, 0, 0); if (LB) g.drawImage(LB, 0, 0); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      if (!LB) drawStatic();
      drawRecords(); drawTray(); drawProgress();
      // 결재 중 · 이동 중인 서류(서류마다 따로 · 여러 장 동시에)
      for (const a of anims) { if (a.phase === 'DONE') continue; const p = docPos(a); if (!C.ENABLE_PAPER_MOVEMENT && a.phase === 'FLY') continue;
        shadow(p.x, p.y, p.r, p.s, p.lift || 0); drawDoc(a.it, p.x, p.y, p.r, p.s, p.sq || 1); }
      // 도장(내려찍기 → 반동)
      if (C.ENABLE_STAMP_ANIMATION) for (const a of anims) { const [w1, w2, w3] = PH_T(), tt = a.t; if (tt > w1 + w2 + w3) continue; const it = a.it, cs = Math.cos(it.r), sn = Math.sin(it.r);
        const sx = it.cx + a.ix * cs - a.iy * sn, sy = it.cy + a.ix * sn + a.iy * cs; let lift, sq = 1, al = 1;
        if (tt < w1) lift = 14 + 14 * (tt / w1); else if (tt < w1 + w2) { const k = (tt - w1) / w2; lift = 28 * (1 - Math.min(1, k * 2)); sq = k > .5 ? .9 + .1 * (k - .5) * 2 : 1; } else { const k = (tt - w1 - w2) / w3; lift = 30 * ease(k); al = 1 - k; }
        drawStamp(sx, sy, lift, sq, al, 1); }
      // 도장 커서(마우스일 때 · 서류 위에서만)
      if (ORDER_CURSOR && ptr && hover && !done && ptrType === 'mouse') drawStamp(ptr[0], ptr[1], 6, 1, .62, .6);
      else if (hover && !done && ptr) { const it = hover; g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); g.strokeStyle = 'rgba(246,189,69,.95)'; g.lineWidth = 2; rrect(-pw / 2 - 2, -ph / 2 - 2, pw + 4, ph + 4, 5); g.stroke(); g.restore(); }
      if (ORDER_CURSOR && ptr && hover && !done && ptrType === 'mouse') { const it = hover; g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); g.strokeStyle = 'rgba(246,189,69,.8)'; g.lineWidth = 1.6; rrect(-pw / 2 - 2, -ph / 2 - 2, pw + 4, ph + 4, 5); g.stroke(); g.restore(); }
      for (const p of parts) { g.globalAlpha = Math.max(0, 1 - p.t / p.life); g.fillStyle = p.c; g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); } g.globalAlpha = 1;
      drawEmp(); drawBoss();
      if (toast) { const q = toast.t, a = Math.min(1, q / .15) * Math.min(1, (1.3 - q) / .3), y = WIN.y + 18 + (1 - Math.min(1, q / .15)) * 6;   // 제목줄 위 띠(서류를 가리지 않음)
        g.globalAlpha = Math.max(0, a); g.fillStyle = '#2a1e3a'; rrect(WIN.x + 6, y - 13, WIN.w - 12, 26, 8); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 2; g.stroke();
        txt('★ ' + toast.s + ' ★', WIN.x + WIN.w / 2, y + 1, 14.5, '#ffe18a', 'center', null, 0, 'bold '); g.globalAlpha = 1; }
      if (done === 'win') { const q = Math.min(1, (t - endT) / .3), cx = WIN.x + WIN.w / 2, cy = 200;
        g.globalAlpha = q; g.fillStyle = 'rgba(30,18,40,.88)'; rrect(cx - 190, cy - 46 - (1 - q) * 10, 380, 92, 14); g.fill(); g.strokeStyle = '#f6bd45'; g.lineWidth = 3; g.stroke();
        txt('결재 업무 완료!', cx, cy - 16 - (1 - q) * 10, 24, '#ffe18a', 'center', INK, 5); txt('모든 서류를 정확한 순서대로 처리했습니다.', cx, cy + 18 - (1 - q) * 10, 15.5, '#fffdf8', 'center', INK, 4); g.globalAlpha = 1; }
      if (done === 'fail') { const q = Math.min(1, (t - endT) / .25); g.fillStyle = `rgba(200,30,30,${(.14 * q).toFixed(2)})`; g.fillRect(0, 0, W, H);
        if (wrongIt) { const it = wrongIt, pulse = .6 + .4 * Math.sin(t * 16); g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); g.strokeStyle = `rgba(230,40,40,${pulse.toFixed(2)})`; g.lineWidth = 4; rrect(-pw / 2 - 4, -ph / 2 - 4, pw + 8, ph + 8, 6); g.stroke(); g.restore(); } }
    };
    const burst = (x, y, cols, k, sp) => { if (!C.ENABLE_PARTICLES) return; for (let i = 0; i < k && parts.length < 160; i++) { const a = Math.random() * 6.283, s = sp * (.4 + Math.random() * .6); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, c: cols[i % cols.length], s: 1.5 + Math.random() * 2, life: .45 + Math.random() * .4, t: 0 }); } };
    const winNow = () => { done = 'win'; endT = t; SND.done(); bossSet('smug', 99); boss.nod = 1.2; say(ORDER_LINES.win); empSet('SUCCESS', 99); emp.hop = 1.2; stopAmb();
      burst(TRC[0], TRC[1] - 10, ['#f6c33a', '#ffe18a', '#ffffff', '#c62028'], 46, 200); c.after(1400, () => { if (!c.over) c.win(); }); };
    const EMP_IDLE = ['WORK_IDLE', 'TYPING', 'READ_DOCUMENT', 'WRITE_NOTE', 'CHECK_DOCUMENT', 'ORGANIZE_PAPERS'];
    c.frame(dt0 => {
      if (!started) return;
      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; if (!done) idleT += dt;
      if (emp.hop > 0) emp.hop = Math.max(0, emp.hop - dt); if (boss.talk > 0) boss.talk -= dt; if (boss.nod > 0) boss.nod -= dt;
      if (shownN < idx) shownN = Math.min(idx, shownN + dt * 8);
      if (toast && (toast.t += dt) > 1.3) toast = null;
      if (!done && t - lineT > 6 && idleT > 4.5 && line !== ORDER_LINES.idle2) say(idleT > 9 ? ORDER_LINES.idle2 : ORDER_LINES.idle);
      if (!done && emp.until < t && (emp.cyc -= dt) < 0) { emp.cyc = 2.4 + Math.random() * 2.4; empSet(pick(EMP_IDLE.filter(s => s !== emp.st)), emp.cyc); }
      if (!done && emp.st === 'TYPING' && emp.until > t && Math.random() < dt * 4) SND.type();
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
      const [w1, w2, w3, lf, tr] = PH_T();
      for (const a of anims) { if (a.phase === 'DONE') continue; const was = a.t; a.t += dt; const tt = a.t, it = a.it;
        if (was < w1 && tt >= w1) { a.phase = 'IMPACT'; it.state = 'IMPACT'; }
        if (!a.inked && tt >= w1 + w2 * .5) { a.inked = true; it.state = 'INK_APPEAR'; bakeDoc(it); SND.hit(ST.hit); SND.ink(); SND.ok(); boss.nod = .4;
          const cs = Math.cos(it.r), sn = Math.sin(it.r); burst(it.cx + a.ix * cs - a.iy * sn, it.cy + a.ix * sn + a.iy * cs, ['#c62028', '#e0405a', '#f6c33a'], 8, 70); }
        if (was < w1 + w2 && tt >= w1 + w2) { a.phase = 'RECOIL'; it.state = 'RECOIL'; }
        if (was < w1 + w2 + w3 && tt >= w1 + w2 + w3) { a.phase = 'LIFT'; it.state = 'APPROVED'; a.slot = stack.length + anims.filter(b => b !== a && (b.phase === 'LIFT' || b.phase === 'FLY')).length; a.tdx = rand(-4, 4); a.tdy = rand(-2, 2); a.tr = rand(-.12, .12); SND.paper(); SND.clip(); }
        if (was < w1 + w2 + w3 + lf && tt >= w1 + w2 + w3 + lf) { a.phase = 'FLY'; it.state = 'TRANSFER'; SND.move(); }
        if (tt >= w1 + w2 + w3 + lf + tr) { a.phase = 'DONE'; it.state = 'IN_TRAY'; stack.push({ it, dx: a.tdx, dy: a.tdy, r: a.tr }); SND.tray(); burst(TRC[0], TRC[1] - stack.length, ['#ffffff', '#f6c33a'], 5, 50);
          if (stack.length >= need && done === 'closing') winNow(); } }
      if (anims.length > 40) anims = anims.filter(a => a.phase !== 'DONE');
      /* 화면이 바뀔 때만 다시 그림 */
      const moving = anims.some(a => a.phase !== 'DONE') || parts.length || toast || done || emp.hop > 0 || boss.nod > 0 || boss.talk > 0 || shownN < idx || streakAt.some(s => t - s < .8);
      const sec = Math.ceil((c.limit - c.elapsed()) / 1000);
      const key = moving ? 'm' + t : [emp.st, emp.until > t, t > emp.blinkAt, Math.sin(t * 2.1) > .55, emp.st === 'TYPING' || emp.st === 'WRITE_NOTE' || emp.st === 'ORGANIZE_PAPERS' ? Math.floor(t * 12) : 0, bossFace(), Math.min(line.length, Math.floor((t - lineT) * 40)), line, idx, sec,
        hover && hover.k, ptr && ORDER_CURSOR && hover ? ptr.join(',') : '', ORDER_CURSOR, bakeN].join('|');
      if (key !== lastKey) { lastKey = key; draw(); }
    });

    if (window.__orderTest) window.__toegun.order = {
      info: () => ({ started, done, idx, need, sorted: sorted.slice(), numbers: items.map(i => i.number), docs: items.map(i => i.doc.id), cats: items.map(i => i.doc.category), rots: items.map(i => +i.rot.toFixed(2)),
        approved: items.filter(i => i.approved).map(i => i.number), states: items.map(i => i.state), stack: stack.map(s => s.it.number), anims: anims.filter(a => a.phase !== 'DONE').length,
        bg: bgId, stamp: ST.id, stampName: ST.name, emp: empId, empState: emp.st, bossFace: bossFace(), line, toast: toast && toast.s, t: +t.toFixed(2), limit: c.limit, elapsed: c.elapsed(), relax: c.relax, cover: c.over,
        loops: loops.size, cols: R.cols, rows: R.rows, cursor: ORDER_CURSOR, cfg: { hint: C.HIGHLIGHT_CORRECT_DOCUMENT, next: C.SHOW_NEXT_CORRECT_NUMBER } }),
      xy: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x / W * r.width, r.top + y / H * r.height]; },
      pos: num => { const it = items.find(i => i.number === num); return it ? [it.cx, it.cy] : null; },
      rect: num => { const it = items.find(i => i.number === num); return it ? { cx: it.cx, cy: it.cy, w: pw, h: ph, r: it.r } : null; },
      approve: num => { const it = items.find(i => i.number === num); return it ? approve(it, null, null) : 'NONE'; }
    };
  } };
