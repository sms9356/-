# 결재 순서(order) v12.7 효과 보강 원고 — (찾을 글, 바꿀 글). parts/gen.py 가 parts/*.js 로 만든 파일
E = [
(r"""    const bgId = C.RANDOM_BACKGROUND ? bagPick('bg', Object.keys(IMG.bg)) : 'dusk';
""",
r"""    const TST = window.__orderTest || null, MAPS = ['dusk', 'boss', 'staff', 'night', 'winter'], bgId = TST && TST.map != null ? MAPS[TST.map % 5] : C.RANDOM_BACKGROUND ? bagPick('bg', Object.keys(IMG.bg)) : 'dusk';
"""),

(r"""    const empId = C.RANDOM_EMPLOYEE ?""",
r"""    const empId = TST && TST.staff ? String(TST.staff).padStart(2, '0') : C.RANDOM_EMPLOYEE ?"""),

(r"""    const R = orderSetupRound(Math.random, c.relax), items""",
r"""    let sd = TST && TST.seed ? TST.seed : 0; const RNG = sd ? () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; } : Math.random; if (sd) for (let k = 0; k < 4; k++) RNG();
    const R = orderSetupRound(RNG, c.relax), items"""),

(r"""    /* ---------- 그림 불러오기: 이번 판 서류만, 다 불러올 때까지 시계 정지 ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { doc: {} }; c.pause(true);
    const needs = [load(IMG.bg[bgId]).then(i => IM.bg = i), load(IMG.stamp[ST.id]).then(i => IM.stamp = i), load(IMG.seal[ST.id]).then(i => IM.seal = i),
      load(IMG.tray.body).then(i => IM.trayB = i), load(IMG.tray.front).then(i => IM.trayF = i), load(IMG.staff).then(i => IM.staff = i), load(IMG.boss).then(i => IM.boss = i)];
    items.forEach(it => needs.push(load(IMG.doc[it.doc.id]).then(i => IM.doc[it.doc.id] = i)));

""",
r"""    /* 지부장 상반신: BOSS_FACE 원본(배경 없는 그림)을 그대로 두고, 그림 아래 셔츠를 그림 속 색으로 이어 그림 */
    const mkBust = (im, D, BH) => { const P = 240, tc = document.createElement('canvas'); tc.width = tc.height = P; const tq = tc.getContext('2d'); tq.drawImage(im, 0, 0, P, P);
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
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), mi = Math.max(0, MAPS.indexOf(bgId));
    /* 시간 임박 때 공통의 붉은 깜빡임(큰 그림자)이 무거워 이 업무 안에서만 멈춘 그림으로. 화면 안에 붙여 다음 업무 때 함께 사라짐 */
    root.append(h('style', null, `.work.low:has(.oq-cv){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.oq-cv) #lowfx{animation:none;opacity:.4}.work.low:has(.oq-fin){box-shadow:none}.work.low:has(.oq-fin) #lowfx{display:none}`));
    /*@FX*/
    Object.assign(FXL.RGB, { sky: '120,205,255', ember: '255,120,40', seal: '226,44,50' });
    const TAU = 6.2832, cl01 = v => Math.max(0, Math.min(1, v)), eOut = u => 1 - Math.pow(1 - cl01(u), 3), eBack = u => { const k = cl01(u) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; }, rA = (a, b) => a + Math.random() * (b - a), N_ = n => Math.max(1, Math.round(n * (RM ? .4 : 1)));
    const KFAM = '"IBM Plex Sans KR","Noto Sans KR","Malgun Gothic",sans-serif', KF = (px, wt) => `${wt || 900} ${px}px ${KFAM}`, KT = (q, s, x, y, px, col, al, wt) => { q.font = KF(px, wt); q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };

    /* ---------- 그림 불러오기: 이번 판 서류 · 도장 · 직원 전신 · 지부장 상반신. 다 불러올 때까지 시계 정지 ---------- */
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = { doc: {} }, BUST = {}, BUSTD = 84, BUSTH = 34; let empC = null; c.pause(true);
    const needs = [load(IMG.stamp[ST.id]).then(i => IM.stamp = i), load(IMG.seal[ST.id]).then(i => IM.seal = i),
      load(IMG.tray.body).then(i => IM.trayB = i), load(IMG.tray.front).then(i => IM.trayF = i),
      ...['idle', 'smug', 'sus', 'angry'].map(f => load(BOSS_FACE[f]).then(i => { if (i) try { BUST[f] = mkBust(i, BUSTD, BUSTH); } catch (e) { console.error('order bust ' + e); } })),
      new Promise(res => staffParts(empId, 430, p => { try { const a = [p.u, p.l, p.r], x0 = Math.min(...a.map(o => o.x)), y0 = Math.min(...a.map(o => o.y)), x1 = Math.max(...a.map(o => o.x + o.c.width)), y1 = Math.max(...a.map(o => o.y + o.c.height)), k = document.createElement('canvas'); k.width = x1 - x0; k.height = y1 - y0; const q = k.getContext('2d'); for (const o of [p.l, p.r, p.u]) q.drawImage(o.c, o.x - x0, o.y - y0); empC = { c: k, x: x0, y: y0 }; } catch (e) { console.error('order staff ' + e); } res(); })),
      Promise.race([new Promise(res => setTimeout(res, 1200)), document.fonts ? Promise.all([document.fonts.load(KF(14), '번호가 작은 서류부터 눌러서 도장 쾅 순서가 틀리면 실패 결재 완료 0123456789'), document.fonts.load(KF(14), '전자결재 대기함 지부장 남은 시간 이어 찍기 바람 불꽃 금빛 전결 누른 서류 먼저 찍을 걸린 가장 빠른 최고 연속')]).catch(() => {}) : 0])];
    items.forEach(it => needs.push(load(IMG.doc[it.doc.id]).then(i => IM.doc[it.doc.id] = i)));

"""),

(r"""      ok: () => { tone(1046, .06, 'triangle', .035, .03); },                                                           // 11 결재 완료
""",
r""""""),

(r"""      type: () => { if (gate('type', 120)) noise(.02, 'bandpass', 3500, .015, 3); },                                   // 17 타이핑
""",
r""""""),

(r"""    /* ---------- 상태 ---------- */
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

""",
r"""    /* ---------- 상태 ---------- */
    let idx = 0, shownN = 0, done = null, t = 0, started = false, endT = 0, idleT = 0, lineT = 0, line = ORDER_LINES.start, wrongIt = null;
    let hover = null, ptr = null, ptrType = 'mouse', anims = [], stack = [], toast = null, lastOkT = -9, fastSaid = false;
    /* 연출용 값: 이어 찍은 장수 · 단계 · 찍은 때(걸린 시간 ms) · 먼지 · 흔들림 · 기록 칸 뒤집힘 */
    const CHG = c.relax ? 3.4 : 2.8, LVA = c.relax ? [2, 4, 7] : [3, 6, 10], LVN = ['', '바람', '불꽃', '금빛'], LVC = ['white', 'sky', 'ember', 'gold'], LVH = ['#ffffff', '#a8e4ff', '#ffb070', '#ffe27a'];
    const lvOf = n => n >= LVA[2] ? 3 : n >= LVA[1] ? 2 : n >= LVA[0] ? 1 : 0, OKT = [], RECF = [], dust = [], pops = [];
    let chain = 0, chainT = -9, bestChain = 0, lv = 0, shk = 0, shkA = 0, OX = 0, OY = 0, hitT = -9, frameA = 0, frameC = 0, sweepT = -9, sweepN = 0, lastBeat = 99, END = null, why = null, winMs = 0, empSay = '', empSayT = 0, tPulse = 0;
    const emp = { st: 'WORK_IDLE', until: 0, hop: 0 }, boss = { face: 'idle', until: 0, nod: 0, talk: 1.2 };
    const empSet = (s, sec) => { if (!C.ENABLE_EMPLOYEE_REACTION) return; emp.st = s; emp.until = t + sec; };
    const bossSet = (f, sec) => { if (!C.ENABLE_BOSS_REACTION) return; boss.face = f; boss.until = t + sec; };
    const say = s => { if (line !== s) { line = s; lineT = t; boss.talk = .8; } }, empTalk = (s, sec) => { empSay = s; empSayT = t + (sec || 1.3); };

    /* ---------- 서류 한 장 그림(이미지 + 번호 글자 + 찍힌 인영)을 따로 구워 둠 ---------- */
    const SPR = {}, DIG = {};
    const txt = (s, x, y, size, col, al = 'center', stroke, sw = 3, wt = '') => { g.font = `${wt}${size}px ${FNT}`; g.textAlign = al; g.textBaseline = 'middle';
      if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    const rrect = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    /* 서류를 배율 ds 로 한 장 그림(판 위 서류 = DS, 끝 장면 카드 = 더 크게) */
    const paintDoc = (q, it, ds) => { const im = IM.doc[it.doc.id], sw = 512 * ds, sh = 640 * ds, keep = g; g = q;
      try {
        if (im) q.drawImage(im, 0, 0, sw, sh); else { q.fillStyle = '#fbfaf6'; q.fillRect(DM.tl[0] * ds, DM.tl[1] * ds, PWpx * ds, PHpx * ds); }
        const x0 = (DM.tl[0] + NB[0] * PWpx) * ds, y0 = (DM.tl[1] + NB[1] * PHpx) * ds, x1 = (DM.tl[0] + NB[2] * PWpx) * ds, y1 = (DM.tl[1] + NB[3] * PHpx) * ds;
        txt(String(it.number), (x0 + x1) / 2, (y0 + y1) / 2 + (y1 - y0) * .1, Math.round((y1 - y0) * 1.02), '#1d1a24', 'center', null, 0, 'bold ');
        if (it.ink) { const s = it.ink, k = ds / DS; q.save(); q.translate((DM.tl[0] + PWpx / 2) * ds + s.x * k, (DM.tl[1] + PHpx / 2) * ds + s.y * k); q.rotate(s.r); q.scale(k, k); q.globalAlpha = s.a;
          if (IM.seal) q.drawImage(IM.seal, -SEAL / 2 * s.z, -SEAL / 2 * s.z, SEAL * s.z, SEAL * s.z); q.restore(); }
      } finally { g = keep; } };
    const bakeDoc = it => { const cvs = SPR[it.k] || (SPR[it.k] = document.createElement('canvas')); cvs.width = Math.ceil(512 * DS * 2); cvs.height = Math.ceil(640 * DS * 2); const q = cvs.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.imageSmoothingQuality = 'high'; paintDoc(q, it, DS);
      if (!DIG[it.k]) { const k = DIG[it.k] = document.createElement('canvas'), nh = (NB[3] - NB[1]) * ph; k.width = Math.ceil(pw * 2); k.height = Math.ceil(nh * 2.6); } const k = DIG[it.k], u = k.getContext('2d'), nh = (NB[3] - NB[1]) * ph; u.setTransform(2, 0, 0, 2, 0, 0); u.clearRect(0, 0, pw, nh * 2); const keep = g; g = u; txt(String(it.number), pw / 2, nh * .65, Math.round(nh * 1.02), '#1d1a24', 'center', null, 0, 'bold '); g = keep; };
    /* 종이 가운데(cx, cy) 기준으로 서류 그림 그리기 */
    const drawDoc = (it, cx, cy, rot, sc = 1, sq = 1, al = 1, q = g) => { const sp = SPR[it.k]; if (!sp) return; const sw = 512 * DS, sh = 640 * DS;
      q.save(); q.translate(cx, cy); q.rotate(rot); q.scale(sc, sc * sq); q.globalAlpha = al; q.drawImage(sp, -PCX * DS, -PCY * DS, sw, sh); q.restore(); q.globalAlpha = 1; };
    /* 휘어진 서류: 가로 띠 12개로 나눠 가운데가 눌리거나 물결치게 */
    const drawBent = (it, cx, cy, rot, sc, sq, b, wv) => { const sp = SPR[it.k]; if (!sp) return; if (Math.abs(b) < .004 && !wv) return drawDoc(it, cx, cy, rot, sc, sq); const sw = 512 * DS, sh = 640 * DS, n = 12, hs = sp.height / n;
      g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(sc, sc * sq); for (let i = 0; i < n; i++) { const v = (i + .5) / n - .5, cv2 = Math.cos(v * Math.PI), w = 1 + b * (.35 - cv2) + (wv ? Math.sin(v * 5 + wv) * .05 : 0), dy = -b * 26 * v * cv2, dx = wv ? Math.sin(v * 5 + wv * 1.4) * 3 : 0; g.drawImage(sp, 0, i * hs, sp.width, hs, -PCX * DS * w + dx, -PCY * DS + sh * i / n + dy, sw * w, sh / n + 1); } g.restore(); };
    const shadow = (cx, cy, rot, sc, lift, q = g) => { if (!C.ENABLE_DYNAMIC_SHADOWS) return; const keep = g; g = q; g.save(); g.translate(cx + 2 + lift * 6, cy + 3 + lift * 9); g.rotate(rot); g.scale(sc, sc);
      g.fillStyle = `rgba(10,14,30,${(.26 - lift * .12).toFixed(3)})`; rrect(-pw / 2, -ph / 2, pw, ph, 3); g.fill(); g.restore(); g = keep; };
    /* 번호 숫자만 다시 얹음: 먼지 · 불티가 남은 서류의 숫자를 덮지 않게 */
    const drawDigits = () => { const nh = (NB[3] - NB[1]) * ph, oy = ((NB[1] + NB[3]) / 2 - .5) * ph + nh * .1; for (const it of items) { if (it.approved || !DIG[it.k]) continue; g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); g.drawImage(DIG[it.k], -pw / 2, oy - nh * .65, DIG[it.k].width / 2, DIG[it.k].height / 2); g.restore(); } };

"""),

(r"""done = 'fail'; endT = t; wrongIt = it; toast = null; c.pause(true); stopAmb(); SND.warn(); SND.boss(); bossSet('angry', 99); empSet('SURPRISED', 99); say(ORDER_LINES.fail);""",
r"""done = 'fail'; endT = 0; wrongIt = it; toast = null; c.pause(true); stopAmb(); SND.warn(); SND.boss(); bossSet('angry', 99); empSet('SURPRISED', 99); say(ORDER_LINES.fail);"""),

(r"""c.after(800, () => { if (!c.over) c.fail(txtF); }); return J;""",
r"""why = txtF; startFail('wrong'); c.after(2550, () => { if (!c.over) c.fail(txtF); }); return J;"""),

(r"""      anims.push({ it, t: 0, ix, iy, phase: 'WINDUP', inked: false, rot: it.r, sr: rand(-.2, .2) });
""",
r"""      chain = t - chainT <= CHG ? chain + 1 : 1; chainT = t; bestChain = Math.max(bestChain, chain); const L0 = lv; lv = lvOf(chain); OKT.push(c.elapsed()); RECF[nowN - 1] = { lv, t0: null };
      anims.push({ it, t: 0, ix, iy, phase: 'WINDUP', inked: false, rot: it.r, sr: rand(-.2, .2), lv, ch: chain, big: nowN === need, trail: [] }); if (lv > L0) levelUp(lv);
"""),

(r"""SND.streak(); streakAt.push(t); burst(WIN.x + WIN.w - 120, WIN.y + 18, ['#f6c33a', '#ffe18a', '#ffffff'], 18, 120);""",
r"""SND.streak(); milestone(nowN);"""),

(r"""    /* ---------- 고정 그림(배경 · 창 · 남은 서류 · 기록판 바탕)을 한 장으로 구워 둠 ---------- */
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

""",
r"""    /* ---------- 그리기 도구 ---------- */
    const lgOf = (q, x0, y0, x1, y1, st) => { const gr = q.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(st.length > 1 ? i / (st.length - 1) : 0, s)); return gr; };
    const softCv = (x, y, w, hh, s, fn) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w * s)); k.height = Math.max(1, Math.ceil(hh * s)); const u = k.getContext('2d'); u.scale(s, s); u.translate(-x, -y); fn(u); return k; };
    const kitOf = q => { const o = { lg: (x0, y0, x1, y1, ...st) => lgOf(q, x0, y0, x1, y1, st), vg: (y0, y1, ...st) => lgOf(q, 0, y0, 0, y1, st),
      rc: (x, y, w, hh, f) => { q.fillStyle = f; q.fillRect(x, y, w, hh); }, el: (x, y, rx, ry, f, r) => { q.fillStyle = f; q.beginPath(); q.ellipse(x, y, rx, ry, r || 0, 0, TAU); q.fill(); },
      rd: (x, y, w, hh, r, f, st, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (f) { q.fillStyle = f; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 1.5; q.stroke(); } },
      pl: (p, f, st, lw) => { q.beginPath(); for (let i = 0; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.closePath(); if (f) { q.fillStyle = f; q.fill(); } if (st) { q.strokeStyle = st; q.lineWidth = lw || 1.5; q.stroke(); } },
      ln: (p, col, w) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); for (let i = 0; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.stroke(); },
      glow: (x, y, r, col) => { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); q.fillStyle = gr; q.fillRect(x - r, y - r, r * 2, r * 2); }, add: fn => { q.globalCompositeOperation = 'lighter'; fn(); q.globalCompositeOperation = 'source-over'; },
      soft: (x, y, w, hh, s, fn) => { q.imageSmoothingQuality = 'high'; q.drawImage(softCv(x, y, w, hh, s, fn), x, y, w, hh); } };
      o.shade = (x, y, w, hh, a, c0) => o.soft(x - 14, y - 14, w + 28, hh + 28, .14, u => { u.fillStyle = `rgba(${c0 || TH.sh},${a})`; u.fillRect(x, y, w, hh); }); return o; };
    const bakeC = (w, hh, ox, oy, fn, z) => { const k = document.createElement('canvas'); z = z || 2; k.width = Math.ceil(w * z); k.height = Math.ceil(hh * z); const q = k.getContext('2d'); q.scale(z, z); q.translate(ox, oy); q.lineJoin = q.lineCap = 'round'; fn(q, kitOf(q)); return k; };
    /* 장소마다 색: 그림자 · 창틀(판 테두리) · 강조 · 서류 놓는 판 · 빠져나간 자리 */
    const TH = { dusk: { sh: '70,24,40', fr: ['#7a3f5c', '#432444'], ac: '#ffc46e', mat: ['#f1d3ab', '#d49c78'], gl: 'rgba(110,44,40,.16)', tr: 'rgba(104,40,36,.5)', trF: 'rgba(104,40,36,.09)', win: ['#a8705a', '#7a4a44', '#4a2a30'], desk: ['#d99a62', '#b06c42', '#6e3a2a'], dc: '255,226,190' },
      boss: { sh: '20,12,8', fr: ['#5c3a22', '#2e1a10'], ac: '#ecc468', mat: ['#4a7a5e', '#24493a'], gl: 'rgba(255,255,230,.12)', tr: 'rgba(240,250,220,.5)', trF: 'rgba(0,0,0,.14)', win: ['#8a5a34', '#5a3820', '#2e1a0e'], desk: ['#8a4e2c', '#5e301a', '#331809'], dc: '236,226,200' },
      staff: { sh: '40,60,96', fr: ['#2f6fb8', '#1c427c'], ac: '#ffd76a', mat: ['#eef4fb', '#c6d8ea'], gl: 'rgba(30,60,110,.12)', tr: 'rgba(30,60,110,.42)', trF: 'rgba(30,60,110,.06)', win: ['#ffffff', '#dfe6ee', '#a4b0c0'], desk: ['#f2e0c0', '#dcc094', '#a88454'], dc: '255,255,255' },
      night: { sh: '2,4,22', fr: ['#2a3268', '#12163a'], ac: '#7ee4ff', mat: ['#3a4478', '#1e2450'], gl: 'rgba(170,190,255,.13)', tr: 'rgba(170,200,255,.5)', trF: 'rgba(0,0,20,.2)', win: ['#5c68a2', '#343e70', '#14183a'], desk: ['#4c5288', '#31386a', '#161a3a'], dc: '190,205,255' },
      winter: { sh: '40,60,90', fr: ['#b8443c', '#6e2028'], ac: '#ffe9b0', mat: ['#f4f9fc', '#bcd6e6'], gl: 'rgba(40,90,130,.13)', tr: 'rgba(40,90,130,.45)', trF: 'rgba(40,90,130,.07)', win: ['#ffffff', '#e2ecf2', '#9cb2c4'], desk: ['#e8c9a0', '#c49a6c', '#8a6240'], dc: '255,255,255' } }[bgId];
    const PANE = [[756, 66, 46, 124], [810, 66, 50, 124], [756, 198, 46, 142], [810, 198, 50, 142]];
    /* ---------- 배경 5곳(한 번 구움 · 사방 8px 넓게 구워 흔들려도 가장자리가 비지 않음): 왼쪽 = 벽 · 바닥 · 큰 소품, 오른쪽 = 창밖 시간 · 날씨 + 책상 위 소품 ---------- */
    const EM = 8, STEAM = [], LAMP = [];
    const scene = q => { const { lg, vg, rc, el, rd, pl, ln, glow, add, soft, shade } = kitOf(q), S2 = TH.sh, X0 = -EM, X1 = W + EM, Y1 = H + EM; let ds = 91 + mi * 577; const rr = () => { ds = (ds * 16807) % 2147483647; return (ds - 1) / 2147483646; }, u2 = (a, b) => a + rr() * (b - a), one = a => a[Math.floor(rr() * a.length)];
      const grain = (x, y, w, hh, n, a) => { for (let i = 0; i < n; i++) rc(x + rr() * w, y + rr() * hh, 1 + rr() * 2, 1, rr() < .5 ? `rgba(255,255,255,${a})` : `rgba(20,16,30,${a})`); };
      const cloud = (x, y, s, hi, md, lo) => soft(x - 80 * s, y - 50 * s, 240 * s, 100 * s, .7, u => { const B = [[0, 8, 20], [26, -4, 27], [58, -10, 31], [88, 2, 24], [112, 10, 16], [44, 12, 24], [74, 13, 22]]; for (const [dy, f, k] of [[7, lo, 1], [0, md, 1], [-6, hi, .78]]) { u.fillStyle = f; for (const [a, b, r] of B) { u.beginPath(); u.ellipse(x + (a - 10 + (1 - k) * -18) * s, y + (b + dy) * s, r * s * k * 1.15, r * s * k * .82, 0, 0, TAU); u.fill(); } } });
      const city = (x0, x1, by, h0, h1, cols, lit, p, snow) => { for (let x = x0; x < x1;) { const w = u2(14, 27), top = by - u2(h0, h1), c0 = one(cols); rc(x, top, w, by - top, vg(top, by, c0[0], c0[1])); rc(x + w * .72, top, w * .28, by - top, 'rgba(10,12,36,.22)'); rc(x, top, w, 1.2, 'rgba(255,255,255,.35)'); if (rr() < .45) ln([x + w * .4, top, x + w * .4, top - u2(6, 14)], c0[1], 1.4); if (snow) rd(x - 1, top - 3, w + 2, 4.6, 2, '#fff'); for (let yy = top + 6; yy < by - 4; yy += 6.6) for (let xx = x + 2.6; xx < x + w - 3.4; xx += 4.8) rc(xx, yy, 2.6, 3.6, rr() < p ? one(lit) : 'rgba(20,26,56,.2)'); x += w + u2(-3, 2); } };
      const GREEN = ['#1d4a2c', '#3f9a50', '#6cc060', '#2c7a42'];
      const plant = (x, y, s, cols, P2) => { el(x + 5 * s, y, 26 * s, 5 * s, `rgba(${S2},.4)`); pl([x - 18 * s, y - 30 * s, x + 18 * s, y - 30 * s, x + 13 * s, y, x - 13 * s, y], lg(x - 18 * s, 0, x + 18 * s, 0, ...P2), 'rgba(30,24,40,.7)', 1.4); rd(x - 20 * s, y - 35 * s, 40 * s, 7 * s, 2, lg(x - 20 * s, 0, x + 20 * s, 0, ...P2), 'rgba(30,24,40,.7)', 1.2);
        for (let k = 0; k < 17; k++) { const a = -Math.PI / 2 + (k - 8) * .18 + u2(-.08, .08), L = u2(40, 64) * s, by = y - 34 * s, tx = x + Math.cos(a) * L, ty = by + Math.sin(a) * L, mx = x + Math.cos(a) * L * .4, my = by + Math.sin(a) * L * .6, wd = u2(6, 9) * s, nx = -Math.sin(a) * wd, ny = Math.cos(a) * wd; q.fillStyle = lg(x, by, tx, ty, cols[0], cols[1 + k % 3]); q.beginPath(); q.moveTo(x, by); q.quadraticCurveTo(mx + nx, my + ny, tx, ty); q.quadraticCurveTo(mx - nx, my - ny, x, by); q.fill(); q.strokeStyle = 'rgba(10,30,20,.4)'; q.lineWidth = .8; q.stroke(); } };
      const mug = (x, y, w, hh, cs, st) => { el(x + 3, y, w * .66, 4, `rgba(${S2},.45)`); q.strokeStyle = 'rgba(30,20,34,.85)'; q.lineWidth = 6; q.beginPath(); q.arc(x + w * .5, y - hh * .52, hh * .24, -1.4, 1.5); q.stroke(); q.strokeStyle = cs[1]; q.lineWidth = 3; q.stroke(); rd(x - w / 2, y - hh, w, hh, [2, 2, 7, 7], lg(x - w / 2, 0, x + w / 2, 0, ...cs), 'rgba(30,20,34,.85)', 1.8); el(x, y - hh + 1, w * .44, 2.8, cs[3] || '#4a2a18'); rc(x - w * .32, y - hh + 6, 2.6, hh - 12, 'rgba(255,255,255,.5)'); if (st) STEAM.push([x, y - hh - 4]); };
      /* 창: 바깥 풍경 → 유리 빛줄 → 창틀 → 창턱 */
      const windowOf = (fn, sill) => { const [a, b, c1] = TH.win; shade(746, 58, 130, 300, .35); q.save(); q.beginPath(); q.rect(750, 60, 116, 286); q.clip(); fn(); for (const [k, w] of [[770, 16], [796, 6], [846, 12]]) pl([k, 60, k + w, 60, k + w - 90, 346, k - 90, 346], 'rgba(255,255,255,.1)'); rc(750, 60, 116, 9, vg(60, 69, 'rgba(0,0,20,.4)', 'rgba(0,0,20,0)')); q.restore();
        for (const x of [748, 802, 860]) rc(x, 56, 8, 294, lg(x, 0, x + 8, 0, a, b, c1)); for (const y of [56, 190, 340]) rc(748, y, 120, 8, vg(y, y + 8, a, b, c1)); q.strokeStyle = `rgba(${S2},.45)`; q.lineWidth = 1; for (const [x, y, w, hh] of PANE) q.strokeRect(x, y, w, hh);
        rd(742, 347, 130, 11, 2, vg(347, 358, a, b, c1), `rgba(${S2},.5)`, 1.2); rc(742, 358, 130, 8, vg(358, 366, `rgba(${S2},.4)`, `rgba(${S2},0)`)); if (sill) sill(); };
      const deskOf = () => { const [d0, d1, d2] = TH.desk; shade(738, 404, 130, 14, .5); pl([736, 412, X1, 412, X1, Y1, 736, Y1], lg(740, 412, 850, Y1, d0, d1)); for (let i = 0; i < 24; i++) { const y = 415 + i * 6; q.strokeStyle = `rgba(${i % 2 ? '255,240,214' : S2},.12)`; q.lineWidth = u2(.8, 2.2); q.beginPath(); q.moveTo(736, y); q.bezierCurveTo(770, y + u2(-4, 4), 820, y + u2(-4, 4), X1, y + u2(-3, 3)); q.stroke(); } rc(736, 411, 130, 2.4, 'rgba(255,244,224,.65)'); add(() => pl([790, 412, 826, 412, 800, Y1, 750, Y1], 'rgba(255,240,210,.1)')); };
      const floorL = (cols, y0) => { rc(X0, y0, 250, Y1 - y0, vg(y0, Y1, ...cols)); rc(X0, y0, 250, 12, vg(y0, y0 + 12, `rgba(${S2},.45)`, `rgba(${S2},0)`)); };
      const base = (y, hh, a, b) => { rc(X0, y - hh, 250, hh, vg(y - hh, y, a, b)); rc(X0, y - hh, 250, 1.6, 'rgba(255,255,255,.4)'); };
      const planks = (y0, col) => { q.save(); q.beginPath(); q.rect(X0, y0, 246, Y1 - y0); q.clip(); for (let k = -4; k < 12; k++) ln([110 + (k - 4) * 26, y0, 110 + (k - 4) * 48, Y1], col, 1.2); for (let i = 0; i < 8; i++) { const y = y0 + 6 + i * i * 1.6 + i * 3; rc(u2(-10, 180), y, u2(20, 60), 1.2, col); } q.restore(); };
      const FY = 474;

      if (bgId === 'dusk') {
        /* 저녁: 노을 · 해 · 역광 도시 / 철제 서류장 + 화분 */
        rc(X0, X0, W + 16, H + 16, vg(0, 440, '#8c4f62', '#d07f68', '#eba87c')); for (let x = X0; x < X1; x += 18) rc(x, X0, 8, 500, 'rgba(255,220,180,.06)'); grain(X0, 0, 250, 470, 500, .04);
        add(() => { for (let i = 0; i < 4; i++) pl([-10, 306 + i * 34, 226, 270 + i * 34, 226, 290 + i * 34, -10, 328 + i * 34], 'rgba(255,170,90,.22)'); });
        windowOf(() => { rc(750, 60, 116, 290, vg(60, 330, '#46307e', '#a84480', '#ff7d58', '#ffd890')); add(() => { glow(822, 262, 110, 'rgba(255,220,130,.9)'); glow(822, 262, 34, 'rgba(255,250,220,.95)'); }); el(822, 262, 17, 17, '#fff8da'); for (const [x, y, w] of [[758, 112, 60], [806, 146, 58], [752, 176, 46], [812, 216, 50]]) soft(x - 12, y - 10, w + 24, 24, .5, u => { u.fillStyle = 'rgba(255,190,140,.75)'; for (let i = 0; i < 4; i++) { u.beginPath(); u.ellipse(x + w * (i + .5) / 4, y + (i % 2) * 3, w * .2, 3 + (i % 3), 0, 0, TAU); u.fill(); } });
          city(748, X1, 344, 44, 92, [['#b0567a', '#ec8e6a'], ['#9c4c78', '#dc7e66']], ['rgba(255,232,160,.6)'], .25); city(748, X1, 345, 14, 58, [['#4e2a5c', '#86425a'], ['#43254e', '#74394f']], ['rgba(255,220,140,.95)', 'rgba(255,190,110,.9)'], .36); }, () => {
          /* 창턱: 선인장 · 작은 라디오 */ pl([762, 330, 780, 330, 777, 347, 765, 347], lg(760, 0, 782, 0, '#f0a070', '#b45a3c', '#6e2e28'), 'rgba(50,16,24,.8)', 1.2); rd(764, 306, 14, 26, 7, lg(764, 0, 778, 0, '#8fc870', '#4a8a4c', '#2a5434'), 'rgba(20,40,24,.8)', 1.2); for (let i = 0; i < 4; i++) ln([768, 311 + i * 5, 774, 311 + i * 5], 'rgba(255,255,220,.6)', 1); el(771, 306, 3.4, 3, '#ff8ab0'); rd(818, 324, 34, 23, 4, vg(324, 347, '#e8625a', '#a8343c'), 'rgba(50,16,24,.85)', 1.6); el(828, 336, 7, 7, '#3a1c28'); el(828, 336, 4.4, 4.4, '#e8b890'); rc(840, 330, 9, 4, '#ffe2a8'); ln([846, 324, 856, 306], '#e8d8d0', 1.6); });
        base(FY, 24, '#b06a56', '#6e3a3c'); floorL(['#a05e48', '#c4805a', '#7e4438'], FY); planks(FY, 'rgba(70,24,24,.24)');
        shade(150, 350, 74, 168, .45); rd(142, 348, 76, 166, 3, lg(142, 0, 218, 0, '#f4c8a4', '#c68c7c', '#7c4c58'), 'rgba(50,20,34,.9)', 2); for (let i = 0; i < 4; i++) { const y = 353 + i * 40; rd(147, y, 66, 36, 2, vg(y, y + 36, '#ffdcb8', '#d49a84'), 'rgba(70,30,44,.7)', 1.4); rc(149, y + 2, 62, 1.8, 'rgba(255,255,255,.65)'); rd(154, y + 7, 26, 12, 1.5, '#fffaf0', 'rgba(70,30,44,.5)', 1); rc(157, y + 11, 18, 1.6, '#a88a90'); rd(186, y + 11, 20, 6, 3, vg(y + 11, y + 17, '#6a4a58', '#2e1a28')); } plant(182, 349, .82, GREEN, ['#fff2dc', '#e0b898', '#9a6a62']);
        /* 벽시계 옆 액자 */ shade(8, 312, 48, 38, .35); rd(4, 308, 50, 40, 2, '#6a3a34', 'rgba(50,16,24,.85)', 1.4); rc(9, 313, 40, 30, vg(313, 343, '#ffcf8a', '#e86a5a')); pl([9, 343, 24, 324, 36, 336, 42, 329, 49, 343], '#6a3058');
        deskOf(); mug(763, 440, 21, 24, ['#fff6e6', '#f0dcc4', '#b08878'], 1); shade(828, 418, 20, 22, .4); pl([822, 441, 829, 414, 853, 414, 848, 441], '#fffaf0', 'rgba(60,24,34,.8)', 1.5); pl([829, 414, 853, 414, 851.6, 421, 827.2, 421], '#d8483a'); for (let i = 0; i < 9; i++) rc(829 + (i % 3) * 7 - Math.floor(i / 3) * 1.6, 425 + Math.floor(i / 3) * 5, 4.4, 3, i === 7 ? '#e8602c' : '#b8a8a8');
        ln([752, 536, 792, 528], 'rgba(50,20,30,.4)', 6); ln([751, 533, 791, 525], '#2f5aa8', 5); ln([751, 532, 791, 524], '#8ab4f0', 1.4); ln([791, 525, 797, 523.6], '#e8d8c8', 3); rc(816, 522, 28, 20, 'rgba(70,24,40,.3)'); pl([814, 519, 842, 517, 844, 538, 816, 540], '#ffe58a'); ln([819, 525, 838, 523.6], '#b8862c', 1.4); ln([820, 531, 834, 530], '#b8862c', 1.4);
      } else if (bgId === 'boss') {
        /* 지부장 사무실: 비 오는 오후 · 원목 벽 · 책장 · 스탠드 · 커튼 */
        rc(X0, X0, W + 16, H + 16, vg(0, 460, '#4c2e1c', '#6b4327', '#4a2c1a')); for (let x = X0; x < X1; x += 76) { rc(x, X0, 3, 490, 'rgba(20,8,2,.5)'); rc(x + 3, X0, 2, 490, 'rgba(255,210,150,.16)'); for (const [y, hh] of [[22, 132], [170, 130], [316, 126]]) { rd(x + 12, y, 54, hh, 3, vg(y, y + hh, '#7a4c2c', '#5a361e'), 'rgba(24,10,4,.6)', 2); ln([x + 14, y + hh - 2, x + 64, y + hh - 2, x + 64, y + 2], 'rgba(255,214,160,.2)', 1.4); } } grain(X0, 0, 250, 470, 600, .04);
        windowOf(() => { rc(750, 60, 116, 290, vg(60, 346, '#3f4c60', '#66788a', '#98a8b0')); for (const [x, y, s] of [[770, 90, .5], [812, 106, .56], [764, 132, .42]]) cloud(x, y, s, '#8494a4', '#66768a', '#465468'); city(748, X1, 344, 60, 116, [['#6c7e92', '#8a9aa8'], ['#5f7186', '#7e90a0']], ['rgba(255,226,160,.8)'], .14); rc(750, 230, 116, 116, vg(230, 346, 'rgba(180,196,206,0)', 'rgba(180,196,206,.5)')); for (let i = 0; i < 13; i++) el(752 + i * 9, 344, u2(8, 13), u2(10, 24), one(['#2e4a3c', '#3a5a48', '#24402f'])); for (let i = 0; i < 70; i++) { const x = u2(752, 860), y = u2(62, 342); el(x, y, u2(.8, 1.9), u2(1, 2.8), 'rgba(225,238,248,.5)'); } }, () => {
          /* 커튼 · 분재 */ for (let i = 0; i < 4; i++) { const x = 744 + i * 6; q.beginPath(); q.moveTo(x, 50); q.lineTo(x + 8, 50); q.quadraticCurveTo(x + 9 - i, 210, x + 3 - i * 2.4, 262); q.lineTo(x - 3 - i * 2.4, 262); q.quadraticCurveTo(x + 2 - i, 200, x, 50); q.fillStyle = lg(x - 3, 0, x + 8, 0, '#3e0f1c', '#a83448', '#5e1626'); q.fill(); } rd(734, 250, 22, 9, 4, '#e8c068', 'rgba(40,16,8,.9)', 1.2); rd(742, 46, 126, 9, 4, vg(46, 55, '#f0d088', '#9a6a28'), 'rgba(40,16,8,.9)', 1.4);
          rd(806, 334, 42, 13, [2, 2, 5, 5], vg(334, 347, '#4a6a9a', '#22365e'), 'rgba(10,8,10,.85)', 1.4); q.strokeStyle = '#4a2a16'; q.lineWidth = 5; q.beginPath(); q.moveTo(826, 334); q.quadraticCurveTo(816, 322, 828, 312); q.quadraticCurveTo(836, 304, 830, 296); q.stroke(); for (const [x, y, r] of [[814, 312, 12], [840, 306, 13], [828, 292, 13], [848, 320, 9]]) { el(x, y, r, r * .6, '#1f4a30'); el(x - 1, y - 2, r * .8, r * .4, '#4a9a5a'); el(x - 2, y - 3.4, r * .45, r * .2, '#8ad080'); } });
        base(FY, 22, '#7a4a2a', '#2e180c'); floorL(['#5e1a26', '#8a2c38', '#4a121e'], FY); for (const [a, c0] of [[10, '#e8c068'], [18, '#c89a48']]) { ln([X0, FY + a, 234, FY + a], c0, a === 10 ? 2.4 : 1); } for (let x = 0; x < 230; x += 26) for (let y = 504; y < 550; y += 20) pl([x + (y % 40 ? 13 : 0), y - 5, x + 6 + (y % 40 ? 13 : 0), y, x + (y % 40 ? 13 : 0), y + 5, x - 6 + (y % 40 ? 13 : 0), y], 'rgba(232,192,104,.28)');
        /* 책장 */ shade(148, 318, 78, 198, .6); rd(138, 314, 84, 200, 3, lg(138, 0, 222, 0, '#a06a3e', '#7c4a28', '#4a2814'), 'rgba(20,8,2,.95)', 2.2); rd(134, 308, 92, 10, 2, vg(308, 318, '#c08a54', '#6a3e1e'), 'rgba(20,8,2,.95)', 1.6); for (let i = 0; i < 4; i++) { const y = 322 + i * 47; rc(145, y, 70, 41, vg(y, y + 41, '#2a140a', '#4a2a16')); rc(145, y + 41, 70, 5, vg(y + 41, y + 46, '#b07a48', '#6a3e1e')); rc(145, y, 70, 7, vg(y, y + 7, 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)')); if (i === 1) { /* 트로피 */ rd(160, y + 32, 18, 9, 1, '#3a2010', '#e8c068', 1); rc(167, y + 22, 4, 10, '#d8a84a'); q.beginPath(); q.moveTo(158, y + 6); q.lineTo(180, y + 6); q.quadraticCurveTo(179, y + 22, 169, y + 24); q.quadraticCurveTo(159, y + 22, 158, y + 6); q.fillStyle = lg(158, 0, 180, 0, '#fff2b0', '#f0b838', '#9a6414'); q.fill(); q.strokeStyle = 'rgba(60,30,4,.9)'; q.lineWidth = 1.2; q.stroke(); ln([163, y + 9, 163, y + 17], '#fffbe0', 2); rd(188, y + 14, 22, 27, 1, '#e8c068', 'rgba(40,20,4,.9)', 1.2); rc(191, y + 17, 16, 21, vg(y + 17, y + 38, '#9ac4e0', '#e0d4b0')); continue; }
          let x = 147; while (x < 208) { const w = u2(6, 11), hh = u2(27, 37); rd(x, y + 41 - hh, w, hh, 1, lg(x, 0, x + w, 0, ...one([['#b83a3a', '#6a1a20'], ['#2f5a8a', '#16304e'], ['#3a7a4c', '#1a4028'], ['#c89a48', '#7a5420'], ['#6a4a8a', '#36224c']])), 'rgba(10,4,4,.6)', .8); rc(x + 1.4, y + 47 - hh, w - 2.8, 2, '#ecd084'); rc(x + 1.4, y + 36, w - 2.8, 1.4, '#ecd084'); x += w + .6; } }
        add(() => glow(180, 330, 130, 'rgba(255,190,100,.18)'));
        /* 상장 */ shade(8, 316, 46, 40, .5); rd(2, 312, 52, 42, 2, vg(312, 354, '#f0cf80', '#a8742c'), 'rgba(24,10,4,.9)', 1.4); rc(7, 317, 42, 32, '#fffaf0'); KT(q, '상장', 28, 325, 9, '#7a4a20'); ln([13, 334, 43, 334], '#c8b8a0', 1.2); ln([13, 339, 36, 339], '#c8b8a0', 1.2); el(42, 343, 4, 4, '#d8402c');
        deskOf(); /* 은행원 스탠드 · 명패 · 찻잔 */ mug(761, 441, 22, 20, ['#ffffff', '#e8eef2', '#94a4b4', '#8a5a2a'], 1); el(836, 441, 15, 4, 'rgba(10,4,0,.6)'); rd(823, 435, 26, 7, 3, vg(435, 442, '#ffe49a', '#8a5a1a'), 'rgba(30,12,2,.9)', 1.2); rc(834, 408, 4, 28, lg(834, 0, 838, 0, '#ffe49a', '#9a6a22')); q.beginPath(); q.moveTo(812, 410); q.quadraticCurveTo(816, 392, 836, 392); q.quadraticCurveTo(856, 392, 860, 410); q.closePath(); q.fillStyle = vg(392, 410, '#4ad09a', '#157a54', '#0a4a34'); q.fill(); q.strokeStyle = 'rgba(8,24,14,.95)'; q.lineWidth = 1.8; q.stroke(); ln([820, 402, 830, 396], 'rgba(230,255,240,.8)', 2); add(() => { glow(836, 430, 54, 'rgba(255,214,130,.6)'); glow(810, 470, 80, 'rgba(255,200,110,.2)'); }); LAMP.push([836, 412, 36, 'gold', .3]);
        pl([752, 540, 760, 522, 846, 522, 852, 540], vg(522, 540, '#4a2c18', '#1e0e06'), '#e8c068', 1.8); KT(q, '지부장 지피티', 803, 531.6, 12, '#ffe6a8');
      } else if (bgId === 'staff') {
        /* 일반 사무실: 맑은 한낮 · 파란 하늘 · 블라인드 / 정수기 · 일정표 */
        rc(X0, X0, W + 16, H + 16, vg(0, 460, '#e4eef6', '#f8fbfd', '#dbe7ef')); rc(X0, 290, 250, 12, '#4a90d8'); rc(X0, 302, 250, 4, '#ffd76a'); for (let x = X0; x < X1; x += 62) rc(x, X0, 1.6, 480, 'rgba(90,120,160,.16)'); grain(X0, 0, 250, 470, 400, .03); add(() => pl([-10, 330, 226, 286, 226, 380, -10, 440], 'rgba(255,248,214,.3)'));
        windowOf(() => { rc(750, 60, 116, 290, vg(60, 346, '#1f84e2', '#6cbdf4', '#e2f4fc')); add(() => glow(852, 84, 90, 'rgba(255,246,200,.95)')); cloud(772, 150, .42, '#ffffff', '#f0f8fd', '#bcd8ec'); city(748, X1, 344, 34, 74, [['#9fc4e0', '#cfe2ee'], ['#88b2d2', '#bcd6e8']], ['rgba(255,255,255,.7)'], .4); city(748, X1, 345, 12, 40, [['#5f92bc', '#8ab4d2'], ['#6f9ec4', '#98bedb']], ['rgba(255,252,226,.9)'], .5); for (let i = 0; i < 16; i++) el(752 + i * 8, 346, u2(7, 11), u2(6, 14), one(['#4c9a50', '#74bc62', '#3a8444'])); }, () => {
          for (let i = 0; i < 7; i++) { const y = 64 + i * 6.4; rc(750, y, 116, 4.4, vg(y, y + 4.4, '#ffffff', '#cfdae6')); rc(750, y + 4.4, 116, 1.4, 'rgba(50,80,120,.3)'); } rd(748, 54, 120, 9, 2, vg(54, 63, '#ffffff', '#c4d0de'), 'rgba(60,80,110,.5)', 1); ln([764, 110, 764, 172], '#e8eef4', 1.6); el(764, 175, 2.8, 4.6, '#ffffff');
          plant(828, 347, .5, GREEN, ['#ffffff', '#dfe6ee', '#94a4b6']); rd(762, 336, 26, 11, 2, vg(336, 347, '#ffe07a', '#e8b83a'), 'rgba(80,60,20,.7)', 1.2); rd(765, 327, 21, 9, 2, vg(327, 336, '#ff9ab0', '#e06a88'), 'rgba(80,30,40,.7)', 1.2); });
        base(FY, 16, '#c4d2e0', '#8296ae'); floorL(['#6f86a4', '#8fa6c2', '#5c7290'], FY); q.save(); q.beginPath(); q.rect(X0, FY, 246, 90); q.clip(); for (let r = 0, y = FY; y < Y1; r++) { const hh = 10 + r * 6; for (let k = -6; k < 7; k++) if ((k + r) % 2) { const s0 = 30 + (y - FY) * .5, s1 = 30 + (y + hh - FY) * .5; pl([110 + k * s0, y, 110 + (k + 1) * s0, y, 110 + (k + 1) * s1, y + hh, 110 + k * s1, y + hh], 'rgba(255,255,255,.13)'); } y += hh; } q.restore();
        /* 정수기 */ shade(156, 330, 62, 186, .35); q.beginPath(); q.moveTo(160, 316); q.lineTo(200, 316); q.quadraticCurveTo(208, 318, 208, 330); q.lineTo(208, 366); q.quadraticCurveTo(208, 374, 196, 378); q.lineTo(164, 378); q.quadraticCurveTo(152, 374, 152, 366); q.lineTo(152, 330); q.quadraticCurveTo(152, 318, 160, 316); q.fillStyle = lg(152, 0, 208, 0, '#c8efff', '#6cc0f0', '#8ed4f8', '#3a88c8'); q.fill(); q.strokeStyle = 'rgba(24,60,100,.85)'; q.lineWidth = 2; q.stroke(); rc(155, 334, 50, 2, 'rgba(255,255,255,.85)'); for (const y of [346, 358]) rc(153, y, 54, 1.6, 'rgba(24,90,150,.4)'); rc(158, 322, 4, 48, 'rgba(255,255,255,.65)'); el(188, 352, 3, 3, 'rgba(255,255,255,.7)'); el(194, 343, 2, 2, 'rgba(255,255,255,.7)'); el(184, 366, 2, 2, 'rgba(255,255,255,.7)');
        rd(148, 378, 64, 136, 5, lg(148, 0, 212, 0, '#ffffff', '#f2f6fa', '#a8b8ca'), 'rgba(40,60,90,.85)', 2); rd(155, 386, 50, 44, 3, vg(386, 430, '#3a4a62', '#5e708a'), 'rgba(20,34,56,.8)', 1.4); rd(162, 392, 8, 12, 2, '#4aa0ec', 'rgba(20,34,56,.8)', 1); rd(188, 392, 8, 12, 2, '#ec5a4a', 'rgba(20,34,56,.8)', 1); rc(158, 425, 44, 4, '#aebccc'); pl([160, 411, 172, 411, 170, 425, 162, 425], '#ffffff', 'rgba(60,80,110,.6)', 1); rd(155, 440, 50, 64, 3, vg(440, 504, '#f4f8fb', '#cad6e2'), 'rgba(60,80,110,.5)', 1.2); rd(174, 446, 12, 4, 2, '#8a9cb2'); KT(q, '정수기', 180, 478, 10, '#5a7090');
        /* 일정표 */ shade(6, 318, 50, 46, .3); rd(0, 314, 56, 48, 2, '#ffffff', 'rgba(50,70,100,.8)', 1.6); rc(1, 315, 54, 9, '#3f86d0'); for (let i = 0; i < 12; i++) rc(6 + (i % 4) * 12, 329 + Math.floor(i / 4) * 10, 8, 6.4, ['#d6e4f2', '#ffd76a', '#d6e4f2', '#ff9a8a', '#d6e4f2'][i % 5]);
        deskOf(); mug(762, 441, 22, 24, ['#8ad0ff', '#4a9ae4', '#1f5aa0'], 1); shade(810, 428, 32, 14, .3); q.save(); q.translate(-12, 0); /* 테이프 */ q.beginPath(); q.moveTo(820, 442); q.lineTo(822, 430); q.quadraticCurveTo(832, 416, 844, 430); q.lineTo(856, 434); q.lineTo(856, 442); q.closePath(); q.fillStyle = vg(418, 442, '#ff8a6a', '#c84830'); q.fill(); q.strokeStyle = 'rgba(60,20,20,.85)'; q.lineWidth = 1.5; q.stroke(); el(834, 429, 8, 8, '#fff4d0'); el(834, 429, 4.4, 4.4, '#8a98ac'); q.restore();
        for (const [x, y, c0] of [[752, 524, '#ff9ab8'], [770, 530, '#8ad8ff']]) { pl([x, y, x + 18, y - 2, x + 19, y + 14, x + 1, y + 16], c0); ln([x + 4, y + 5, x + 14, y + 4], 'rgba(40,40,80,.5)', 1.2); } ln([806, 540, 848, 526], 'rgba(60,70,100,.35)', 6); ln([806, 537, 846, 523.6], '#ffc83a', 5); ln([846, 523.6, 851, 522], '#3a3a4a', 2.6); ln([804, 537.8, 808, 536.4], '#ff8aa0', 5);
      } else if (bgId === 'night') {
        /* 야근: 달 · 네온 도시 / 상자 탑 + 컵라면 + 장스탠드 */
        rc(X0, X0, W + 16, H + 16, vg(0, 470, '#161b40', '#262e60', '#1a2048')); for (let y = 6; y < 470; y += 30) rc(X0, y, 260, 1.4, 'rgba(140,160,240,.08)'); grain(X0, 0, 250, 470, 400, .03); add(() => { pl([-10, 300, 226, 262, 226, 320, -10, 372], 'rgba(120,150,255,.12)'); glow(24, 424, 120, 'rgba(255,60,170,.13)'); });
        windowOf(() => { rc(750, 60, 116, 290, vg(60, 346, '#050824', '#161a54', '#4c2f7c')); for (let i = 0; i < 46; i++) rc(u2(752, 862), u2(64, 220), 1.3, 1.3, `rgba(255,255,255,${u2(.3, .95).toFixed(2)})`); add(() => glow(828, 112, 74, 'rgba(255,240,190,.55)')); el(828, 112, 19, 19, vg(94, 131, '#fffce8', '#ffe39a')); for (const [x, y, r] of [[822, 106, 4], [834, 116, 5], [824, 120, 2.6]]) el(x, y, r, r, 'rgba(214,170,90,.35)');
          add(() => { glow(770, 340, 74, 'rgba(255,60,160,.5)'); glow(846, 336, 74, 'rgba(40,180,255,.45)'); }); city(748, X1, 344, 62, 118, [['#222a60', '#3e387a'], ['#1c2352', '#322f6a']], ['rgba(255,214,130,.6)', 'rgba(150,200,255,.55)'], .3); city(748, X1, 345, 18, 74, [['#0b1030', '#1e1f50'], ['#0e1338', '#22235a']], ['rgba(255,220,140,.98)', 'rgba(255,240,200,.95)', 'rgba(120,214,255,.95)'], .42); for (const [x, y, w, s, c0, v] of [[776, 292, 34, '야식', '#ff9ade', '255,70,170'], [832, 312, 34, '24시', '#8af4ff', '60,210,255']]) { add(() => glow(x, y, 32, `rgba(${v},.6)`)); rd(x - w / 2, y - 8, w, 16, 3, 'rgba(10,8,30,.85)', c0, 1.6); KT(q, s, x, y + .5, 11, '#fff'); } }, () => {
          /* 창턱: 커피 컵 세 개 */ for (let i = 0; i < 3; i++) { const x = 764 + i * 19; pl([x, 324, x + 14, 324, x + 11.6, 347, x + 2.4, 347], lg(x, 0, x + 14, 0, '#e8ecff', '#a4aede', '#565f98'), 'rgba(6,8,30,.9)', 1.3); rd(x - 1, 320, 16, 5, 2, '#5a4636', 'rgba(6,8,30,.9)', 1.2); rc(x + 2, 331, 10, 7, '#c86a3c'); } });
        base(FY, 18, '#343c74', '#10143a'); floorL(['#1c2250', '#2a3168', '#0e1230'], FY); planks(FY, 'rgba(130,150,240,.13)'); add(() => { for (const [x, c0] of [[40, 'rgba(255,60,170,.2)'], [110, 'rgba(60,190,255,.2)']]) { q.save(); q.translate(x, 520); q.scale(1, .4); glow(0, 0, 80, c0); q.restore(); } });
        /* 상자 · 컵라면 */ shade(146, 408, 78, 108, .6); const bx = (x, y, w, hh, c0, c1, s) => { rd(x, y, w, hh, 2, lg(x, y, x + w, y + hh, c0, c1), 'rgba(6,4,20,.95)', 2); rc(x + w * .42, y + 1, w * .14, hh - 2, 'rgba(255,220,170,.25)'); rc(x + 2, y + 2, w - 4, 2, 'rgba(255,230,190,.45)'); rd(x + 8, y + hh * .34, 28, 15, 1, '#f4eee0'); KT(q, s, x + 22, y + hh * .34 + 8, 10, '#4a4058'); }; bx(144, 464, 78, 50, '#b0855c', '#5a3e48', '야근'); bx(150, 418, 64, 46, '#c4966a', '#6a4a50', '서류'); pl([164, 390, 192, 390, 187, 418, 169, 418], lg(164, 0, 192, 0, '#ffffff', '#f0dcd8', '#9a86a8'), 'rgba(6,4,20,.95)', 1.8); pl([165.4, 398, 190.6, 398, 189, 408, 167, 408], '#e8482c'); el(178, 390, 14.6, 3.6, '#ffe8b0'); ln([184, 386, 206, 372], '#d8a868', 2.4); ln([186, 389, 208, 378], '#c08c50', 2.4); STEAM.push([176, 384]);
        /* 장스탠드 */ rc(214, 352, 4, 160, lg(214, 0, 218, 0, '#aab4ec', '#4a5290')); el(216, 514, 13, 3.6, '#3a4280'); pl([204, 330, 228, 330, 236, 356, 196, 356], vg(330, 356, '#ffe9b0', '#ffbe5a'), 'rgba(20,14,40,.9)', 1.8); add(() => { pl([198, 357, 234, 357, 262, 512, 150, 512], 'rgba(255,214,130,.1)'); glow(216, 352, 74, 'rgba(255,206,120,.5)'); }); LAMP.push([216, 350, 48, 'gold', .28]);
        /* 업무 알림판 */ rd(0, 312, 58, 44, 3, vg(312, 356, '#0c1030', '#1a2050'), '#5c78d8', 1.8); KT(q, '마감', 14, 324, 11, '#ff9ade'); for (let i = 0; i < 4; i++) rc(6 + i * 13, 350 - [8, 13, 11, 6][i], 8, [8, 13, 11, 6][i], '#8af4ff');
        deskOf(); add(() => { glow(842, 430, 80, 'rgba(255,206,120,.42)'); }); /* 스탠드 */ el(842, 442, 14, 4, '#7a88d0'); ln([842, 440, 852, 412, 832, 396], '#aeb8f0', 4); pl([838, 390, 824, 386, 808, 408, 836, 414], lg(808, 386, 836, 414, '#ff9a5a', '#b04a2c'), 'rgba(10,8,30,.95)', 1.6); add(() => { pl([810, 408, 835, 413, 850, 470, 770, 470], 'rgba(255,220,140,.17)'); glow(822, 411, 24, 'rgba(255,244,200,.95)'); }); LAMP.push([822, 411, 28, 'gold', .3]);
        rd(752, 418, 17, 25, 3, lg(752, 0, 769, 0, '#6af0b0', '#1fa870', '#0c5a40'), 'rgba(6,8,30,.95)', 1.6); rc(752, 426, 17, 8, '#f4fff8'); KT(q, 'HOT', 760.5, 430.4, 7, '#0c7a50'); el(760.5, 418, 8, 2.4, '#c8d2f4'); rd(752, 520, 40, 22, 2, '#e8ecff', 'rgba(10,8,30,.8)', 1.2); for (let i = 0; i < 3; i++) ln([757, 526 + i * 5, 786 - i * 6, 526 + i * 5], '#6a74b0', 1.4); ln([810, 538, 850, 530], '#ff7ab8', 4.6); ln([810, 536.8, 850, 528.8], '#ffd0e6', 1.2);
      } else {
        /* 겨울: 눈 내리는 아침 · 성에 / 옷걸이 코트 + 전기난로 · 꼬마전구 */
        rc(X0, X0, W + 16, H + 16, vg(0, 460, '#c2d8e6', '#e6f0f6', '#bcd2e0')); for (let x = X0; x < X1; x += 40) for (let y = 10; y < 470; y += 44) { const o = (Math.floor(y / 44) % 2) * 20; ln([x + o - 4, y, x + o + 4, y], 'rgba(255,255,255,.55)', 1.4); ln([x + o - 2, y - 3.6, x + o + 2, y + 3.6], 'rgba(255,255,255,.55)', 1.4); ln([x + o + 2, y - 3.6, x + o - 2, y + 3.6], 'rgba(255,255,255,.55)', 1.4); } grain(X0, 0, 250, 470, 300, .03);
        windowOf(() => { rc(750, 60, 116, 290, vg(60, 346, '#8fb0ce', '#c4d8e8', '#f2f7fb')); city(748, X1, 344, 70, 124, [['#a4bacf', '#c6d6e4'], ['#98b0c8', '#bccfdf']], ['rgba(255,236,190,.85)'], .2, 1); city(748, X1, 345, 26, 70, [['#6f8aa8', '#9cb2c8'], ['#7f98b4', '#a8bccf']], ['rgba(255,224,150,.95)'], .3, 1); rc(750, 322, 116, 26, vg(322, 346, '#f4f9fd', '#ffffff')); for (const [x, s] of [[776, .62], [838, .76]]) for (const [dy, w] of [[0, 30], [-22, 24], [-42, 17]]) { pl([x - w * s, 336 + dy * s, x, 336 + (dy - 36) * s, x + w * s, 336 + dy * s], vg(336 + (dy - 36) * s, 336 + dy * s, '#4c8a74', '#20503f')); pl([x, 336 + (dy - 37) * s, x + w * .62 * s, 336 + (dy - 13) * s, x + w * .2 * s, 336 + (dy - 19) * s, x - w * .1 * s, 336 + (dy - 12) * s, x - w * .62 * s, 336 + (dy - 13) * s], '#ffffff'); }
          for (const [x, y] of [[750, 60], [866, 60], [750, 346], [866, 346], [750, 192], [866, 192]]) glow(x, y, 46, 'rgba(255,255,255,.8)'); }, () => {
          for (const [x, y, w] of [[756, 184, 46], [810, 186, 50], [756, 334, 46], [810, 332, 50]]) { q.fillStyle = '#ffffff'; q.beginPath(); q.moveTo(x, y + 8); q.quadraticCurveTo(x + w * .3, y - 5, x + w * .6, y + 2); q.quadraticCurveTo(x + w * .86, y - 2, x + w, y + 8); q.fill(); }
          /* 꼬마전구 줄 · 스노볼 */ q.strokeStyle = '#2f6a4a'; q.lineWidth = 2; q.beginPath(); q.moveTo(746, 60); q.quadraticCurveTo(778, 92, 806, 62); q.quadraticCurveTo(836, 92, 866, 60); q.stroke(); for (let i = 0; i < 9; i++) { const u = i / 8, x = 750 + u * 110, y = 63 + Math.abs(Math.sin(u * Math.PI * 2)) * 13; el(x, y + 4, 3.4, 4.4, ['#ff6a5a', '#ffd35a', '#6ad08a', '#6ab8ff'][i % 4]); el(x - 1, y + 2.6, 1, 1.4, 'rgba(255,255,255,.9)'); LAMP.push([x, y + 4, 9, ['red', 'gold', 'green', 'blue'][i % 4], .5]); }
          rd(820, 338, 28, 9, 2, vg(338, 347, '#a8583a', '#5e2a1a'), 'rgba(40,20,20,.85)', 1.3); el(834, 324, 14.5, 14.5, 'rgba(40,60,90,.8)'); el(834, 324, 13, 13, vg(311, 337, '#eaf7ff', '#a8d2ea')); el(834, 332, 10.6, 4.4, '#fff'); pl([828, 331, 834, 316, 840, 331], '#2f8a5a'); el(829, 318, 3, 4, 'rgba(255,255,255,.8)'); });
        base(FY, 18, '#ffffff', '#a8bccc'); floorL(['#b98a64', '#d6ab80', '#97704e'], FY); planks(FY, 'rgba(90,50,24,.2)'); q.save(); q.translate(96, 528); q.scale(1, .3); el(0, 0, 122, 60, '#8a2430'); el(0, 0, 114, 52, '#c8404a'); el(0, 0, 98, 38, '#f6e6d8'); el(0, 0, 92, 33, '#c8404a'); q.restore();
        /* 옷걸이 + 코트 + 목도리 */ shade(166, 326, 40, 180, .3); rc(182, 318, 6, 192, lg(182, 0, 188, 0, '#b8804e', '#6a3e1e')); for (const d of [-1, 1]) { ln([185, 326, 185 + d * 18, 316], '#8a5a30', 5); el(185 + d * 18, 315, 4, 4, '#c89058'); ln([185, 504, 185 + d * 20, 514], '#6a3e1e', 5); } el(185, 316, 5, 5, '#c89058');
        q.beginPath(); q.moveTo(174, 330); q.quadraticCurveTo(185, 322, 198, 330); q.lineTo(212, 346); q.lineTo(216, 412); q.lineTo(205, 414); q.lineTo(204, 446); q.quadraticCurveTo(186, 452, 166, 446); q.lineTo(166, 414); q.lineTo(155, 412); q.lineTo(160, 346); q.closePath(); q.fillStyle = lg(156, 0, 216, 0, '#5a80b0', '#35588a', '#1e3560'); q.fill(); q.strokeStyle = 'rgba(16,24,50,.9)'; q.lineWidth = 2; q.stroke(); ln([186, 340, 186, 446], 'rgba(10,20,44,.6)', 1.6); for (const y of [366, 386, 406]) el(181, y, 2.6, 2.6, '#ffe2a0'); ln([167, 352, 166, 412], 'rgba(10,20,44,.45)', 1.6); ln([204, 352, 205, 412], 'rgba(10,20,44,.45)', 1.6); pl([172, 328, 199, 328, 202, 340, 196, 346, 175, 346, 169, 340], vg(328, 346, '#ff6a5e', '#b82a34'), 'rgba(60,10,20,.85)', 1.6); pl([190, 344, 201, 342, 204, 388, 192, 390], lg(190, 0, 204, 0, '#ff6a5e', '#c03038'), 'rgba(60,10,20,.85)', 1.6); for (const y of [354, 366, 378]) ln([191.4, y, 202.6, y - 1], '#ffe9d8', 2.4);
        /* 전기난로 */ el(178, 516, 34, 5, `rgba(${S2},.4)`); rd(146, 452, 58, 58, 6, lg(146, 0, 204, 0, '#f6f2ea', '#d2c8c0', '#8a8290'), 'rgba(40,24,34,.9)', 2.2); rd(152, 459, 46, 38, 3, vg(459, 497, '#3a1414', '#6a1c14'), 'rgba(40,24,34,.8)', 1.4); for (const y of [467, 478, 489]) { rd(155, y - 2.6, 40, 5.2, 2.6, vg(y - 3, y + 3, '#fff0a8', '#ff8a2c')); LAMP.push([175, y, 26, 'ember', .42]); } for (let i = 0; i < 6; i++) ln([157 + i * 7.4, 460, 157 + i * 7.4, 496], 'rgba(220,220,230,.6)', 1.1); el(156, 503, 3, 3, '#e8483a'); rc(164, 501, 26, 4, '#b4a8a4'); add(() => { q.save(); q.translate(175, 520); q.scale(1, .32); glow(0, 0, 84, 'rgba(255,130,50,.5)'); q.restore(); });
        deskOf(); /* 코코아 · 귤 */ mug(762, 441, 23, 25, ['#ff8a7a', '#d8443c', '#8a1e28', '#6a3a22'], 1); for (const [x, y] of [[757, 416], [764, 415], [768, 417.4]]) rd(x - 2.6, y - 2, 5.4, 4.4, 1.4, '#fffaf4', 'rgba(120,90,80,.6)', .7); const tan = (x, y, r) => { el(x + 2, y + r * .8, r * .95, r * .3, `rgba(${S2},.35)`); q.fillStyle = (() => { const gr = q.createRadialGradient(x - r * .35, y - r * .4, 1, x, y, r); gr.addColorStop(0, '#ffd27a'); gr.addColorStop(.5, '#ff9a2c'); gr.addColorStop(1, '#d8620c'); return gr; })(); q.beginPath(); q.ellipse(x, y, r, r * .86, 0, 0, TAU); q.fill(); q.strokeStyle = 'rgba(110,40,4,.8)'; q.lineWidth = 1.3; q.stroke(); el(x, y - r * .66, 2.4, 1.4, '#3a7a3a'); }; tan(832, 434, 9); tan(849, 434, 9); tan(840, 423, 9);
        pl([754, 524, 790, 520, 792, 538, 756, 542], '#ffffff', 'rgba(60,80,110,.6)', 1.1); ln([759, 530, 782, 527], '#e0584a', 1.6); ln([760, 535, 776, 533], '#9ab0c4', 1.4); q.save(); q.translate(828, 533); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ln([0, 0, Math.cos(a) * 11, Math.sin(a) * 6], '#8ac8ec', 2); } q.restore();
      }
      /* 비네트는 배경에만 */
      soft(X0, X0, W + 16, H + 16, .1, u => { const gr = u.createRadialGradient(430, 280, 330, 430, 280, 620); gr.addColorStop(0, 'rgba(10,8,24,0)'); gr.addColorStop(1, `rgba(10,8,24,${bgId === 'staff' || bgId === 'winter' ? .2 : .42})`); u.fillStyle = gr; u.fillRect(X0, X0, W + 16, H + 16); }); };

    /* ---------- 고정 그림: 배경 · 창 · 기록판 바탕 · 쪽지 · 지부장 창(BASE, 한 번) + 남은 서류(LB, 찍을 때마다) ---------- */
    let LB = null, BASE = null, lastKey = '';
    const frameGr = (q, x, y, w, hh, r) => { const k = kitOf(q); k.shade(x + 2, y + 6, w, hh, .5); k.rd(x, y, w, hh, r, k.vg(y, y + hh, ...TH.fr), 'rgba(14,8,20,.9)', 2); k.rd(x + 2.4, y + 2.4, w - 4.8, hh - 4.8, r - 2, null, TH.ac, 1.4); };
    const drawWindow = q => { const { rc, rd, ln, vg, pl, add, soft } = kitOf(q), { x, y, w, h: hh } = WIN; frameGr(q, x, y, w, hh, 11);
      q.save(); q.beginPath(); q.roundRect(x + 3, y + 3, w - 6, 6, [8, 8, 0, 0]); q.clip(); for (let k = -2; k < w / 14 + 2; k++) pl([x + k * 14, y + 2, x + k * 14 + 7, y + 2, x + k * 14 + 2, y + 8, x + k * 14 - 5, y + 8], k % 2 ? '#d8382f' : '#fdfaf2'); q.restore();
      rd(x + 11, y + 12, 21, 15, 2, '#fdfaf2'); ln([x + 11, y + 13, x + 21.5, y + 21, x + 32, y + 13], TH.fr[1], 1.5); KT(q, '전자결재 · 결재 대기함', x + 40, y + 20, 14, '#fffdf6', 'left');
      rc(WIN.x + 10, WIN.y + 30, WIN.w - 20, 4, 'rgba(0,0,0,.35)');
      /* 서류 놓는 판: 장소마다 다른 천 · 비스듬한 창 빛 */
      rd(x + 6, GY0 - 6, w - 12, GY1 - GY0 + 2, 6, vg(GY0, GY1, ...TH.mat), 'rgba(14,8,20,.55)', 1.2); q.save(); q.beginPath(); q.roundRect(x + 6, GY0 - 6, w - 12, GY1 - GY0 + 2, 6); q.clip(); for (let i = 0; i < 900; i++) rc(x + Math.random() * w, GY0 + Math.random() * (GY1 - GY0), 1.6, .8, Math.random() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,20,.05)');
      add(() => { const a = { dusk: 'rgba(255,170,80,.2)', boss: 'rgba(255,230,160,.05)', staff: 'rgba(255,255,230,.35)', night: 'rgba(110,150,255,.1)', winter: 'rgba(255,255,255,.3)' }[bgId]; for (const [k, s] of [[620, 70], [712, 34], [500, 40]]) pl([k, GY0 - 8, k + s, GY0 - 8, k + s - 210, GY1, k - 210, GY1], a); });
      rc(x + 6, GY0 - 6, w - 12, 9, vg(GY0 - 6, GY0 + 3, 'rgba(0,0,20,.28)', 'rgba(0,0,20,0)')); q.restore();
      q.strokeStyle = TH.gl; q.lineWidth = 1; for (let k = 1; k < R.cols; k++) { const xx = GX0 + cw * k; ln([xx, GY0, xx, GY1 - 4], TH.gl, 1); } for (let k = 1; k < R.rows; k++) { const yy = GY0 + rh * k - 3; ln([GX0, yy, GX1, yy], TH.gl, 1); } };
    const drawCurBtn = q => { const b = CUR_BTN, { rd, vg } = kitOf(q); rd(b[0], b[1], b[2], b[3], 9, ORDER_CURSOR ? vg(b[1], b[1] + b[3], '#ffe08a', '#f0ac34') : 'rgba(255,255,255,.18)', ORDER_CURSOR ? 'rgba(80,40,0,.6)' : 'rgba(255,255,255,.3)', 1); KT(q, ORDER_CURSOR ? '도장 커서 켬' : '도장 커서 끔', b[0] + b[2] / 2, b[1] + b[3] / 2 + .5, 11, ORDER_CURSOR ? '#3a2408' : '#fdfaf2'); };
    const drawSlotTrace = (it, q) => {   // 결재가 끝나 빠져나간 자리: 흐린 흔적만(다른 서류는 그대로)
      q.save(); q.translate(it.cx, it.cy); q.rotate(it.r); q.beginPath(); q.roundRect(-pw / 2, -ph / 2, pw, ph, 4); q.fillStyle = TH.trF; q.fill(); q.setLineDash([4, 4]); q.strokeStyle = TH.tr; q.lineWidth = 1.4; q.stroke(); q.setLineDash([]); q.restore(); };
    const REC = { x: 228, y: 436, w: 512, h: 108 };
    const recCell = k => { const per = Math.ceil(need / 2), row = Math.floor(k / per), col = k % per, x0 = REC.x + 70, cwid = (REC.w - 78) / per; return [x0 + col * cwid + 2, REC.y + 10 + row * 48, cwid - 4, 42]; };
    const drawRecBase = q => { const { x, y, w, h: hh } = REC, { rd, vg, rc } = kitOf(q); frameGr(q, x, y, w, hh, 11); ['결재', '완료', '순서'].forEach((s, i) => KT(q, s, x + 36, y + 36 + i * 19, 16, TH.ac));
      for (let k = 0; k < need; k++) { const [cx, cy, cw2, ch] = recCell(k); rd(cx, cy, cw2, ch, 6, vg(cy, cy + ch, 'rgba(0,0,16,.34)', 'rgba(0,0,16,.16)'), 'rgba(255,255,255,.2)', 1); KT(q, String(k + 1), cx + 9, cy + 9.5, 10.5, 'rgba(255,255,255,.55)'); } };
    const drawPostit = q => { const { rd, vg, pl, el, soft, ln } = kitOf(q); q.save(); q.translate(112, 222); q.rotate(-.03);
      soft(-108, -84, 222, 176, .2, u => { u.fillStyle = `rgba(${TH.sh},.5)`; u.fillRect(-92, -68, 192, 146); });
      pl([-98, -72, 98, -72, 98, 52, 78, 72, -98, 72], vg(-72, 72, '#fff0a4', '#f6cf62'), 'rgba(110,70,10,.35)', 1); pl([98, 52, 78, 52, 78, 72], '#d9a640'); pl([-98, -72, 98, -72, 98, -64, -98, -64], 'rgba(200,140,30,.22)');
      el(2, -70, 6.6, 6.6, '#8a1a1a'); el(1, -72, 6, 6, '#e0483c'); el(-1, -74, 2, 1.6, 'rgba(255,255,255,.85)');
      KT(q, '결재 방법', 0, -48, 17, '#a8301f'); ln([-34, -36, 34, -36], 'rgba(168,48,31,.45)', 2);
      [['1', '번호가 작은 서류부터'], ['2', '눌러서 도장 쾅!'], ['3', '순서가 틀리면 실패']].forEach(([k, s], j) => { const yy = -18 + j * 24; el(-82, yy, 9, 9, j === 2 ? '#c8402f' : '#2f6e58'); KT(q, k, -82, yy + .5, 12, '#fffdf8'); KT(q, s, -67, yy, 15, j === 2 ? '#a8301f' : '#2c2018', 'left'); });
      ln([-82, 46, 70, 46], 'rgba(120,80,30,.3)', 1.2); KT(q, `이번 도장: ${ST.name}`, -4, 58.5, 11, '#6a5030'); q.restore(); };
    const BF = { x: 14, y: 30, w: 92, h: 100 };
    const drawBossStatic = q => { const { rd, vg, pl, soft } = kitOf(q); frameGr(q, 6, 6, 212, 134, 12); KT(q, '지부장', BF.x + BF.w / 2, 19.5, 13, TH.ac); rd(BF.x - 3, BF.y - 3, BF.w + 6, BF.h + 6, 4, vg(BF.y, BF.y + BF.h, '#ffe9a8', '#9a6a22'), 'rgba(20,10,10,.9)', 1.4);
      const bx = 116, by = 16, bw = 94, bh = 114; q.beginPath(); q.roundRect(bx, by, bw, bh, 9); q.fillStyle = '#fffdf8'; q.fill(); pl([bx + 1, by + 44, bx - 8, by + 52, bx + 1, by + 58], '#fffdf8'); };
    const timerC = bakeC(110, 56, -742, -2, (q, { rd, vg }) => { rd(748, 7, 98, 44, 9, vg(7, 51, ...TH.fr), 'rgba(14,8,20,.9)', 2); rd(750.4, 9.4, 93.2, 39.2, 7, null, TH.ac, 1.3); });
    const bakeBase = () => { BASE = bakeC(W + EM * 2, H + EM * 2, EM, EM, q => { scene(q); drawWindow(q); drawRecBase(q); drawPostit(q); drawBossStatic(q); if (IM.trayB) q.drawImage(IM.trayB, TX, TY, 512 * TS, 384 * TS); }); };
    /* only = 방금 찍은 서류: 그 자리만 다시 그림(찍을 때마다 화면 전체를 다시 그리면 한 프레임이 밀림) */
    const bakeStatic = only => { if ((c.over && done !== 'fail') || !BASE) return; LB = LB || document.createElement('canvas'); if (LB.width !== BASE.width) { LB.width = BASE.width; LB.height = BASE.height; only = null; }
      const q = LB.getContext('2d'); q.save(); q.setTransform(1, 0, 0, 1, 0, 0);
      if (only) { const x = Math.floor((only.cx - pw / 2 - 16 + EM) * 2), y = Math.floor((only.cy - ph / 2 - 16 + EM) * 2), w = Math.ceil((pw + 32) * 2), hh = Math.ceil((ph + 32) * 2); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.drawImage(BASE, x, y, w, hh, x, y, w, hh); } else q.drawImage(BASE, 0, 0);
      q.setTransform(2, 0, 0, 2, EM * 2, EM * 2); q.imageSmoothingQuality = 'low'; if (!only) drawCurBtn(q); const L = only ? items.filter(o => Math.abs(o.cx - only.cx) < pw + 44 && Math.abs(o.cy - only.cy) < ph + 44) : items;
      for (const it of L) if (it.approved) drawSlotTrace(it, q); for (const it of L) if (!it.approved) { shadow(it.cx, it.cy, it.r, 1, 0, q); drawDoc(it, it.cx, it.cy, it.r, 1, 1, 1, q); } q.restore(); lastKey = ''; };

    /* ---------- 구워 둔 조각: 기록 칸 카드 · 완료함 더미 · 먼지 · 판 둘레 빛 · 글자 ---------- */
    const recC = {}, recOf = k => recC[k] || (recC[k] = (() => { const [, , cw2, ch] = recCell(k), L = RECF[k].lv, bd = ['#c62028', '#2f9ae0', '#f07a24', '#e8b020'][L]; return bakeC(cw2 + 4, ch + 4, 2, 2, (q, { rd, vg, ln }) => { rd(0, 0, cw2, ch, 6, vg(0, ch, '#fffdf4', L === 3 ? '#ffe9a8' : '#f2e8d6'), bd, L ? 2.2 : 1.6); KT(q, String(k + 1), 9, 8.5, 10.5, '#8a7460'); q.font = `bold 19px ${FNT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#1d1a24'; q.fillText(String(sorted[k]), cw2 / 2 + 1, ch / 2 + 7); q.strokeStyle = 'rgba(214,32,40,.75)'; q.lineWidth = 1.5; q.beginPath(); q.arc(cw2 - 9, 8.5, 5, 0, TAU); q.stroke(); ln([cw2 - 11.6, 8.5, cw2 - 9.4, 10.6, cw2 - 6, 6.4], 'rgba(214,32,40,.85)', 1.5); }); })());
    const recBackC = (() => { const [, , cw2, ch] = recCell(0); return bakeC(cw2 + 4, ch + 4, 2, 2, (q, { rd, vg, ln }) => { rd(0, 0, cw2, ch, 6, vg(0, ch, '#fff6c0', '#ffd05a', '#d8921c'), '#fffbe0', 1.8); ln([6, ch - 6, cw2 - 6, 6], 'rgba(255,255,255,.7)', 4); }); })();
    const stackC = bakeC(110, 90, -742, -430, () => {}); const stackAdd = (s, k) => { const q = stackC.getContext('2d'); q.imageSmoothingQuality = 'high'; drawDoc(s.it, TRC[0] + s.dx, TRC[1] - k * 1.15 + s.dy, s.r, TDS / DS, .78, 1, q); };
    const dustC = bakeC(32, 32, 0, 0, q => { for (const [x, y, r] of [[16, 16, 14], [11, 13, 8], [21, 12, 8], [19, 21, 8]]) { const gr = q.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${TH.dc},.62)`); gr.addColorStop(1, `rgba(${TH.dc},0)`); q.fillStyle = gr; q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); } });
    const frameGl = ['255,255,255', '110,200,255', '255,124,44', '255,214,96'].map(v => softCv(WIN.x - 16, WIN.y - 10, WIN.w + 32, WIN.h + 32, .5, u => { for (const [w, a] of [[22, .1], [15, .16], [9, .28], [4, .7]]) { u.strokeStyle = `rgba(${v},${a})`; u.lineWidth = w; u.beginPath(); u.roundRect(WIN.x, WIN.y, WIN.w, WIN.h, 12); u.stroke(); } }));
    const TXC = {}, TXT = (s, px, col, top) => { const key = s + px + col; if (TXC[key]) return TXC[key]; const k = document.createElement('canvas'), q = k.getContext('2d'), z = 2.2; q.font = KF(px); const w = Math.ceil(q.measureText(s).width + px * .9), hh = Math.ceil(px * 1.8); k.width = Math.ceil(w * z); k.height = Math.ceil(hh * z); q.setTransform(z, 0, 0, z, 0, 0); q.font = KF(px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.strokeStyle = 'rgba(18,12,26,.95)'; q.lineWidth = px * .34; q.strokeText(s, w / 2, hh / 2 + px * .06); q.lineWidth = px * .27; q.strokeText(s, w / 2, hh / 2); q.fillStyle = top ? lgOf(q, 0, hh * .24, 0, hh * .76, [top, col, col]) : col; q.fillText(s, w / 2, hh / 2); return TXC[key] = { cn: k, w, h: hh }; };
    const putT = (o, x, y, z, a, rot) => { g.save(); if (a != null) g.globalAlpha = cl01(a); g.translate(x, y); if (rot) g.rotate(rot); g.scale(z || 1, z || 1); g.drawImage(o.cn, -o.w / 2, -o.h / 2, o.w, o.h); g.restore(); };
    const pop = (s, x, y, col, px, o) => { if (pops.length > 5) pops.shift(); pops.push(Object.assign({ s, x, y, col, px, t: 0, life: .9, rise: 20 }, o)); };
    const puff = (x, y, n, sp, r, o) => { for (let i = 0; i < n && dust.length < 90; i++) { const a = i / n * TAU + rA(-.25, .25); dust.push(Object.assign({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .7, vx: Math.cos(a) * sp * rA(.7, 1.2), vy: Math.sin(a) * sp * .7 * rA(.7, 1.2), s: rA(5, 9), t: 0, life: rA(.3, .5) }, o)); } };
    const kick = (a, sec) => { if (!RM) { shkA = Math.max(shkA, a); shk = Math.max(shk, sec); } };

    /* ---------- 창밖 날씨 · 소품의 불빛(매 프레임, 구운 조각만 붙임) ---------- */
    const WX = [], wxC = bgId === 'boss' ? bakeC(8, 26, 0, 0, q => { q.strokeStyle = lgOf(q, 0, 0, 0, 26, ['rgba(220,236,248,0)', 'rgba(230,242,252,.9)']); q.lineWidth = 1.5; q.beginPath(); q.moveTo(6, 1); q.lineTo(2, 25); q.stroke(); }) : bakeC(12, 12, 6, 6, (q, k) => k.glow(0, 0, 6, 'rgba(255,255,255,1)'));
    if (bgId === 'boss') for (let i = 0; i < 26; i++) WX.push({ x: rA(746, 862), y: rA(40, 340), v: rA(420, 640), s: rA(.7, 1.1) }); if (bgId === 'winter') for (let i = 0; i < 34; i++) WX.push({ x: rA(748, 862), y: rA(40, 340), v: rA(20, 46), s: rA(.35, .95), p: rA(0, 6) }); if (bgId === 'night') for (let i = 0; i < 12; i++) WX.push({ x: rA(754, 858), y: rA(68, 170), v: 0, s: rA(.4, .8), p: rA(0, 6) });
    if (bgId === 'dusk') for (let i = 0; i < 14; i++) WX.push({ x: rA(0, 226), y: rA(300, 470), v: rA(-10, -4), s: rA(.25, .5), p: rA(0, 6) });
    const cloudC = bgId === 'staff' ? bakeC(96, 40, 0, 0, (q, k) => { for (const [dy, f, z] of [[3, '#c4deef', 1], [0, '#ffffff', .94]]) for (const [a, b, r] of [[18, 26, 10], [34, 20, 14], [52, 17, 16], [70, 24, 12], [82, 28, 8]]) k.el(a, b + dy, r * z, r * .74 * z, f); }) : null;
    const ambient = dt => { const wT = performance.now() / 1000; g.save(); if (bgId !== 'dusk') { g.beginPath(); for (const [x, y, w, hh] of PANE) g.rect(x, y, w, hh); g.clip(); }
      if (bgId === 'boss') { g.globalAlpha = .75; for (const p of WX) { p.y += p.v * dt; p.x -= p.v * dt * .16; if (p.y > 344) { p.y = 40; p.x = rA(756, 872); } g.drawImage(wxC, p.x, p.y, 8 * p.s, 26 * p.s); } g.globalAlpha = 1; }
      else if (bgId === 'winter') for (const p of WX) { p.y += p.v * dt; const x = p.x + Math.sin(wT * .9 + p.p) * 7; if (p.y > 344) { p.y = 56; p.x = rA(750, 862); } g.drawImage(wxC, x - 6 * p.s, p.y - 6 * p.s, 12 * p.s, 12 * p.s); }
      else if (bgId === 'night') { for (const p of WX) { g.globalAlpha = .35 + .6 * Math.abs(Math.sin(wT * 1.3 + p.p)); g.drawImage(wxC, p.x - 5 * p.s, p.y - 5 * p.s, 10 * p.s, 10 * p.s); } g.globalAlpha = 1; if (Math.sin(wT * 3) > 0) FXL.spr(g, 'glow', 'red', 790, 232, 7, .9); const mx = 752 + (wT * 9) % 150; FXL.spr(g, 'glow', 'white', mx, 150 - (mx - 752) * .2, 3, .9); }
      else if (bgId === 'staff') { g.drawImage(cloudC, 740 + (wT * 5) % 150 - 40, 108, 74, 31); g.drawImage(cloudC, 740 + (wT * 3 + 90) % 170 - 50, 214, 52, 22); }
      else { for (const p of WX) { p.y += p.v * dt; if (p.y < 296) p.y = 470; const x = p.x + Math.sin(wT * .6 + p.p) * 12; g.globalAlpha = .35 + .35 * Math.sin(wT + p.p); FXL.spr(g, 'glow', 'gold', x, p.y, 8 * p.s, .5 + .3 * Math.sin(wT + p.p)); } g.strokeStyle = 'rgba(60,24,50,.75)'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 3; i++) { const x = 756 + (wT * 10 + i * 13) % 96, y = 128 + i * 7 - (i === 1 ? 10 : 0), f = Math.sin(wT * 7 + i) * 2.4; g.moveTo(x - 5, y - 2 - f); g.lineTo(x, y); g.lineTo(x + 5, y - 2 - f); } if (!RM) g.stroke(); }
      g.restore();
      if (LAMP.length) { g.globalCompositeOperation = 'lighter'; LAMP.forEach(([x, y, r, c0, a], i) => FXL.spr(g, 'glow', c0, x, y, r, a * (.62 + .38 * Math.sin(wT * (r < 12 ? 2.4 : 5) + i * 1.9)))); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      for (const [x, y] of STEAM) for (let i = 0; i < 3; i++) { const u = (wT * .45 + i / 3) % 1; g.globalAlpha = Math.sin(u * Math.PI) * .34; const s = 7 + u * 8; g.drawImage(wxC.width > 20 ? wxC : dustC, x + Math.sin(wT * 1.6 + i * 2 + u * 4) * 3 - s, y - u * 26 - s, s * 2, s * 2); } g.globalAlpha = 1; };

    /* ---------- 사람: 직원 전신(사용자 그림 그대로 · 정수 칸 이동만) · 지부장 상반신(네모 액자) ---------- */
    const EX = 72, EY = 542, empSh = bakeC(110, 22, 55, 11, (q, k) => { q.scale(1, .2); k.glow(0, 0, 54, 'rgba(8,4,16,.75)'); });
    const bubC = {}, bubble = (s, x, y, a) => { const o = bubC[s] || (bubC[s] = (() => { const m = document.createElement('canvas').getContext('2d'); m.font = KF(13); const w = Math.ceil(m.measureText(s).width) + 20; return { w, c: bakeC(w + 8, 38, 4, 4, (q, { rd, pl }) => { q.beginPath(); q.roundRect(0, 0, w, 24, 9); q.moveTo(8, 23); q.lineTo(3, 32); q.lineTo(17, 24); q.fillStyle = '#fffdf8'; q.strokeStyle = '#2a2030'; q.lineWidth = 3.6; q.stroke(); q.fill(); KT(q, s, w / 2, 12.6, 13, '#2a2030'); }) }; })()); const z = a < 1 ? eBack(a) : 1; g.save(); g.translate(x, y); g.scale(z, z); g.drawImage(o.c, -4, -34, o.w + 8, 38); g.restore(); };
    const drawEmp = () => { if (!empC) return; const hop = emp.hop > 0 ? Math.abs(Math.sin(emp.hop * 8)) * 16 * Math.min(1, emp.hop * 1.6) : 0, dy = Math.round((hop + (Math.sin(t * 2.1) > .55 && !hop ? .5 : 0)) * 2) / 2, k = 1 - dy / 50; g.globalAlpha = k; g.drawImage(empSh, EX - 55 * k, EY - 12, 110 * k, 22); g.globalAlpha = 1;
      if (lv && done !== 'fail' && done !== 'win') { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', LVC[lv], EX, EY - 110, 104, .2 + lv * .06 + .05 * Math.sin(t * 7)); g.globalCompositeOperation = 'source-over'; }
      g.drawImage(empC.c, EX + empC.x / 2, EY + empC.y / 2 - dy, empC.c.width / 2, empC.c.height / 2);
      if (done === 'win') for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1; putT(TXT('♪', 17, '#ffe27a', '#fffbe0'), EX + [-50, 58, -56][i] + Math.sin(u * 6) * 5, EY - [180, 126, 138][i] - u * 30, .8 + u * .3, Math.sin(u * Math.PI)); }
      if (empSay && empSayT > t) bubble(empSay, EX + 34, EY - 196, 9); };
    const ROWS = new Map();
    const bossFace = () => boss.until > t ? boss.face : done ? boss.face : idleT > 8 ? 'angry' : idleT > 4.5 ? 'sus' : 'idle';
    const bossBg = {}, bgOf = f => bossBg[f] || (bossBg[f] = bakeC(BF.w, BF.h, 0, 0, (q, { rc, vg, pl, glow }) => { rc(0, 0, BF.w, BF.h, vg(0, BF.h, ...(f === 'angry' ? ['#ff9a78', '#b8302c'] : f === 'smug' ? ['#fff2b8', '#f0b84a'] : f === 'sus' ? ['#c8c0dc', '#7a6e9c'] : ['#d6e8f6', '#86a8c8']))); if (f === 'angry' || f === 'smug') for (let i = 0; i < 12; i++) { const a = i * TAU / 12; pl([46, 46, 46 + Math.cos(a) * 90, 46 + Math.sin(a) * 90, 46 + Math.cos(a + .22) * 90, 46 + Math.sin(a + .22) * 90], 'rgba(255,255,255,.2)'); } glow(46, 36, 60, 'rgba(255,255,255,.3)'); }));
    const drawBoss = () => { const f = bossFace(), bu = BUST[f] || BUST.idle, nod = Math.round((boss.nod > 0 ? Math.abs(Math.sin(boss.nod * 14)) * 3 : boss.talk > 0 ? Math.abs(Math.sin(t * 16)) * 1.4 : 0) * 2) / 2; g.drawImage(bgOf(f), BF.x, BF.y, BF.w, BF.h);
      if (bu) { g.save(); g.beginPath(); g.rect(BF.x, BF.y, BF.w, BF.h); g.clip(); g.drawImage(bu.c, BF.x + BF.w / 2 - BUSTD / 2 - bu.x, BF.y + 5 + nod, bu.w, bu.h); g.restore(); }
      if (f === 'angry') { const z = 1 + .12 * Math.sin(t * 16); g.save(); g.translate(BF.x + 78, BF.y + 17); g.scale(z, z); g.lineCap = 'round'; for (const [col, w] of [['#fff', 6], ['#d8201c', 3]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(a * 8, b * 2.4); g.quadraticCurveTo(a * 2.4, b * 2.4, a * 2.4, b * 8); } g.stroke(); } g.restore(); }
      let s = line; if (!done) s = s.slice(0, Math.floor((t - lineT) * 40));
      let rows = ROWS.get(line); if (!rows) { g.font = KF(13); rows = []; let r = ''; for (const wd of line.split(' ')) { const tt = r ? r + ' ' + wd : wd; if (g.measureText(tt).width > 82 && r) { rows.push(r); r = wd; } else r = tt; } if (r) rows.push(r); rows = rows.map(rw => [rw, g.measureText(rw).width]); ROWS.set(line, rows); }
      let n = s.length; rows.forEach(([rw, w], j) => { if (n > 0) KT(g, rw.slice(0, n), 163 - w / 2, 73 + (j - (rows.length - 1) / 2) * 19, 13, '#241c1a', 'left'); n -= rw.length + 1; }); };
    /* 남은 시간(오른쪽 위): 원판이 줄어들고, 10초부터 붉게 뜀 */
    const drawTimer = () => { const left = END && END.k === 'time' ? 0 : Math.max(0, c.limit - c.elapsed()), sec = Math.ceil(left / 1000), hot = sec <= 10 && !done, z = hot ? 1 + .09 * tPulse : 1; g.save(); g.translate(797, 29); g.scale(z, z); g.translate(-797, -29); g.drawImage(timerC, 742, 2, 110, 56); if (hot) { g.fillStyle = `rgba(214,36,30,${(.5 + .4 * tPulse).toFixed(2)})`; g.beginPath(); g.roundRect(751, 10, 92, 38, 7); g.fill(); }
      g.fillStyle = 'rgba(0,0,16,.45)'; g.beginPath(); g.arc(770, 29, 14, 0, TAU); g.fill(); g.fillStyle = hot ? '#fff0c0' : TH.ac; g.beginPath(); g.moveTo(770, 29); g.arc(770, 29, 12, -Math.PI / 2, -Math.PI / 2 + TAU * left / c.limit); g.fill(); g.fillStyle = TH.fr[1]; g.beginPath(); g.arc(770, 29, 2.4, 0, TAU); g.fill();
      KT(g, '남은 시간', 814, 18.5, 11, hot ? '#fff' : 'rgba(255,255,255,.85)'); KT(g, `${sec}초`, 814, 36, 19, hot ? '#fff6c8' : '#ffffff'); g.restore(); };
    /* 이어 찍기 계기(오른쪽, 창턱 아래): 2장부터 */
    let chA = 0; const drawChain = () => { if (chA <= .02) return; const L = lv, u = cl01(1 - (t - chainT) / CHG), k = eOut(chA), x = 748, y = 364 + (1 - k) * 12; g.save(); g.globalAlpha = k; if (L) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', LVC[L], 797, y + 24, 62, k * (.3 + .12 * L)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; }
      g.fillStyle = 'rgba(18,12,28,.9)'; g.beginPath(); g.roundRect(x, y, 98, 46, 9); g.fill(); g.strokeStyle = LVH[L]; g.lineWidth = 2; g.stroke(); KT(g, L ? LVN[L] : '연속', x + 27, y + 14, 14, LVH[L]); KT(g, '도장', x + 27, y + 30, 14, LVH[L]); const z = 1 + .4 * Math.max(0, 1 - (t - hitT) / .18); putT(TXT(String(chain), 28, LVH[L], '#ffffff'), x + 70, y + 21, z, k); g.globalAlpha = k; g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x + 8, y + 39, 82, 3.4); g.fillStyle = LVH[L]; g.fillRect(x + 8, y + 39, 82 * u, 3.4); g.restore(); };
    const drawProgress = () => {   // 제목줄 오른쪽: 결재 완료 n / 20 · 진행 막대
      const n = Math.round(shownN), z = 1 + .16 * Math.max(0, 1 - (t - hitT) / .2); g.save(); g.translate(WIN.x + 312, WIN.y + 20); g.scale(z, z); KT(g, `결재 완료 ${n} / ${need}`, 0, 0, 14, '#ffe18a'); g.restore();
      if (C.ENABLE_PROGRESS_BAR) { const w = (WIN.w - 20) * cl01(shownN / need); g.fillStyle = lv ? LVH[lv] : TH.ac; g.fillRect(WIN.x + 10, WIN.y + 30, w, 4); if (w > 2) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', LVC[lv ? lv : 3], WIN.x + 10 + w, WIN.y + 32, 11, .8); g.globalCompositeOperation = 'source-over'; } } };
    const drawRecords = () => { for (let k = 0; k < need; k++) { const F = RECF[k]; if (!F || F.t0 == null) continue; const [cx, cy, cw2, ch] = recCell(k), u = (t - F.t0) / .34; if (u < 1) { const cs = Math.cos(Math.PI * cl01(u)), im = cs > 0 ? recBackC : recOf(k), z = 1 + .14 * Math.sin(Math.PI * cl01(u)); g.save(); g.translate(cx + cw2 / 2, cy + ch / 2); g.scale(Math.max(.03, Math.abs(cs)) * z, z); g.drawImage(im, -cw2 / 2 - 2, -ch / 2 - 2, cw2 + 4, ch + 4); g.restore(); } else g.drawImage(recOf(k), cx - 2, cy - 2, cw2 + 4, ch + 4);
        if (u > .5 && u < 2.4) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', LVC[F.lv ? F.lv : 3], cx + cw2 / 2, cy + ch / 2, cw2 * .9, .55 * (1 - (u - .5) / 1.9)); g.globalCompositeOperation = 'source-over'; } }
      /* 5장마다 완료 칸을 훑는 금빛 */
      const su = (t - sweepT) / .7; if (su >= 0 && su < 1) for (let k = 0; k < sweepN; k++) { const [cx, cy, cw2, ch] = recCell(k), d = Math.abs(su * 1.3 - .15 - k / Math.max(1, sweepN)); if (d < .16) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', cx + cw2 / 2, cy + ch / 2, cw2 * .95, .8 * (1 - d / .16)); FXL.spr(g, 'star', 'gold', cx + cw2 - 9, cy + 9, 9, 1 - d / .16); g.globalCompositeOperation = 'source-over'; } } };
    const drawTray = () => { if (!END || END.k !== 'win' || endT < .12) g.drawImage(stackC, 742, 430, 110, 90); if (IM.trayF) g.drawImage(IM.trayF, TX, TY, 512 * TS, 384 * TS); };
    const drawStamp = (x, y, lift, sq = 1, al = 1, scl = 1) => {   // (x, y) = 고무면 가운데
      if (!IM.stamp) return; const sc = SEAL / SRW * scl, w = 384 * sc, hh = 512 * sc;
      if (C.ENABLE_DYNAMIC_SHADOWS) { g.fillStyle = `rgba(10,14,30,${(.25 * al * Math.max(.2, 1 - lift / 40)).toFixed(3)})`; g.beginPath(); g.ellipse(x + 2 + lift * .25, y + 2, SEAL * .5 * scl * (1 + lift / 60), SEAL * .2 * scl, 0, 0, 7); g.fill(); }
      g.globalAlpha = al; g.save(); g.translate(x, y - lift); g.scale(1 + (1 - sq) * .6, sq); g.drawImage(IM.stamp, -SM0.rubber[0] * sc, -SM0.rubber[1] * sc, w, hh); g.restore(); g.globalAlpha = 1;
    };

    /* ---------- 도장이 닿는 순간 · 완료함에 떨어지는 순간 · 단계 오름 · 5장 구간 ---------- */
    const NOTE = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 1976, 2093];
    const impact = a => { const it = a.it, cs = Math.cos(it.r), sn = Math.sin(it.r), x = it.cx + a.ix * cs - a.iy * sn, y = it.cy + a.ix * sn + a.iy * cs, L = a.lv, n = NOTE[Math.min(11, a.ch - 1)]; hitT = t;
      puff(x, y, N_(8 + L * 2), 78 + L * 16, SEAL * .5); FXL.ring(x, y, SEAL * .9 + L * 7, LVC[L], 3 + L * .7, .26); FXL.burst(x, y, N_(6 + L), { k: 'ink', c: ['#d8262c', '#b81820', '#f05048'], sp: 130, g: 420, s: 1.7, life: .36, lift: 30, w: SEAL * .8, h: 8 });
      if (L === 1) for (const d of [-1, 1]) FXL.burst(x + d * 14, y, N_(4), { c: 'sky', sp: 250, ang: d > 0 ? 0 : Math.PI, spread: .3, g: 0, s: 2.6, life: .3 });
      if (L === 2) { FXL.burst(x, y, N_(11), { c: ['ember', 'gold'], sp: 230, g: 240, s: 2.6, life: .42, lift: 40 }); FXL.burst(x, y - 4, N_(5), { k: 'glow', c: 'ember', sp: 60, g: -160, s: 6, life: .5, w: 26 }); }
      if (L === 3) { FXL.burst(x, y, N_(10), { c: ['gold', 'white'], sp: 270, g: 160, s: 2.8, life: .42 }); FXL.burst(x, y, N_(6), { k: 'star', c: 'gold', sp: 130, g: 60, s: 8, life: .55 }); FXL.ring(x, y, SEAL * 1.7, 'gold', 2.4, .36); }
      FXL.flare(x, y, 30 + L * 9, L ? LVC[L] : 'gold', .2, .5); kick(a.big ? 5 : 1.3 + L * .4, a.big ? .34 : .13); tone(n, .09, 'triangle', .04, .03); if (L) tone(n * 1.5, .06, 'triangle', .016 + L * .006, .06); if (L === 3) tone(n * 2, .05, 'sine', .018, .09);
      if (a.big) { FXL.ring(x, y, 90, 'gold', 8, .5); puff(x, y, N_(16), 170, 18, { life: .6 }); FXL.burst(x, y, N_(20), { c: ['gold', 'white'], sp: 380, g: 220, s: 3.2, life: .6 }); tone(74, .22, 'sine', .16); noise(.12, 'lowpass', 420, .2, .8); buzz(40, .5); } };
    const landed = a => { const k = sorted.indexOf(a.it.number), F = RECF[k]; F.t0 = t; const [cx, cy, cw2, ch] = recCell(k), y = TRC[1] - stack.length; FXL.burst(TRC[0], y, N_(5 + a.lv), { c: [LVC[a.lv], 'white'], sp: 130, ang: -Math.PI / 2, spread: .9, g: 260, s: 2.2, life: .36, w: 40 }); FXL.flare(TRC[0], y, 34, LVC[a.lv], .24, .5); puff(TRC[0], y + 4, N_(4), 50, 18, { s: 5 });
      FXL.burst(cx + cw2 / 2, cy + ch / 2, N_(5 + a.lv), { k: 'star', c: a.lv ? [LVC[a.lv], 'white'] : ['gold', 'white'], sp: 90, g: 90, s: 6, life: .5, w: cw2 * .6, h: ch * .5 }); tone(1568 + a.lv * 130, .03, 'triangle', .012, .1); };
    const levelUp = L => { frameA = 1; frameC = L; pop(`${chain}장 연속!`, 797, 346, LVH[L], 17, { life: 1 }); for (const d of [0, 1]) FXL.burst(d ? WIN.x + WIN.w - 4 : WIN.x + 4, 220, N_(8 + L * 3), { k: L === 3 ? 'star' : 'streak', c: [LVC[L], 'white'], sp: 190, ang: d ? 0 : Math.PI, spread: .9, g: L === 2 ? -120 : 40, s: L === 3 ? 8 : 2.8, life: .6, h: 380 }); [1, 1.25, 1.5].forEach((m, i) => tone(392 * Math.pow(1.19, L) * m, .08, 'square', .022, .04 + i * .05)); emp.hop = Math.max(emp.hop, .5); empTalk(['', '손이 풀렸어요!', '불붙었어요!', '멈출 수 없어요!'][L], 1.3); };
    const milestone = n => { frameA = 1; frameC = 3; sweepT = t; sweepN = n; for (const d of [-1, 1]) { const x = WIN.x + WIN.w / 2 + d * 236; FXL.burst(x, WIN.y + 20, N_(14), { c: ['gold', 'white'], sp: 260, ang: Math.PI / 2 - d * Math.PI / 2 + Math.PI, spread: .5, g: 60, s: 2.8, life: .5 }); FXL.burst(d < 0 ? 112 : 797, 300, N_(9), { k: 'conf', c: FXL.CONF, sp: 170, ang: -Math.PI / 2, spread: 1, g: 300, s: 4, life: 1.1, w: 60 }); } emp.hop = Math.max(emp.hop, .8); };

    /* ---------- 끝 장면 ---------- */
    const secOf = v => (Math.round(v / 100) / 10).toFixed(1), FASTN = c.relax ? 3 : 5;
    const bigDoc = (it, w) => { const ds = w / PWpx, m = 7; return { w, h: PHpx * ds, m, c: bakeC(PWpx * ds + m * 2, PHpx * ds + m * 2, 0, 0, q => { q.fillStyle = 'rgba(20,14,30,.3)'; q.fillRect(m + 3, m + 4, PWpx * ds, PHpx * ds); q.save(); q.beginPath(); q.rect(0, 0, PWpx * ds + m * 2, PHpx * ds + m * 2); q.clip(); q.translate(m - DM.tl[0] * ds, m - DM.tl[1] * ds); q.imageSmoothingQuality = 'high'; paintDoc(q, it, ds); q.restore(); }) }; };
    /* 카드 자리: 짚어 줄 서류 · 지부장 · 직원을 되도록 덮지 않는 곳 */
    const placeCard = (S3, its) => { const ov = (x, y, a, b, X, Y, A, B) => Math.max(0, Math.min(x + a, X + A) - Math.max(x, X)) * Math.max(0, Math.min(y + b, Y + B) - Math.max(y, Y)); let best = null; S3.forEach(([dw, w, hh], i) => { for (let x = 8; x <= W - 8 - w; x += 9) for (let y = 10; y <= H - 8 - hh; y += 9) { let s = i * 900 + Math.hypot(x + w / 2 - 484, y + hh / 2 - 250) * 4 + ov(x, y, w, hh, 6, 6, 212, 134) + ov(x, y, w, hh, 14, 330, 116, 212) * 4; for (const it of its) s += ov(x, y, w, hh, it.cx - pw / 2 - 12, it.cy - ph / 2 - 26, pw + 24, ph + 38) * 60; if (!best || s < best.s) best = { s, x, y, dw, w, h: hh }; } }); return best; };
    const chip = (q, s, x, y, col, px) => { const { rd } = kitOf(q); q.font = KF(px || 14); const w = q.measureText(s).width + 20; rd(x - w / 2, y - 12, w, 24, 12, col, 'rgba(30,16,24,.35)', 1); KT(q, s, x, y + .5, px || 14, '#fff'); };
    const mark = (q, ok, x, y, r) => { const { el, ln } = kitOf(q); q.lineCap = q.lineJoin = 'round'; el(x, y, r + 2.5, r + 2.5, '#fff'); el(x, y, r, r, ok ? '#1f9a55' : '#d8302a'); const k = r * .46; if (ok) ln([x - k * 1.1, y, x - k * .2, y + k * .9, x + k * 1.2, y - k * .8], '#fff', r * .3); else { ln([x - k, y - k, x + k, y + k], '#fff', r * .3); ln([x + k, y - k, x - k, y + k], '#fff', r * .3); } };
    const cardBase = (q, w, hh, title) => { const { rd, vg, rc } = kitOf(q); rd(4, 7, w, hh, 13, 'rgba(8,4,16,.45)'); rd(0, 0, w, hh, 13, vg(0, hh, '#fffefa', '#f5ede2'), '#241c2c', 3); q.save(); q.beginPath(); q.roundRect(1.5, 1.5, w - 3, hh - 3, 12); q.clip(); rc(0, 0, w, 38, vg(0, 38, '#dc5444', '#a62c22')); rc(0, 0, w, 2, 'rgba(255,255,255,.5)'); q.restore(); KT(q, title, w / 2, 20.5, 18, '#fff'); };
    const loseCard = () => { const nx = items.find(i => i.number === sorted[idx]), S3 = [[104, 314, 236], [88, 282, 212]], wr = END.k === 'wrong', P = placeCard(S3, wr ? [wrongIt, nx] : [nx]), { w, h: hh, dw } = P, y = 52, bx = w - 22 - dw, B = bigDoc(nx, dw), ch = hh - 25, hf = dw / 2, frame = (q, x, D, ok) => { q.drawImage(D.c, x - D.m, y - D.m, D.w + D.m * 2, D.h + D.m * 2); kitOf(q).rd(x - 3, y - 3, dw + 6, D.h + 6, 4, null, ok ? '#1f9a55' : '#d8302a', 3.4); };
      if (wr) { const A = bigDoc(wrongIt, dw); END.docs = [[wrongIt, 0], [nx, 1]];
        P.c = bakeC(w + 20, hh + 24, 8, 8, q => { cardBase(q, w, hh, `${nx.number}번이 먼저예요`); frame(q, 22, A, 0); frame(q, bx, B, 1); mark(q, false, 22 + hf, y + A.h * .76, 17); mark(q, true, bx + hf, y + A.h * .76, 17); KT(q, '>', w / 2, y + 36, 40, '#a62c22'); KT(q, '더 큰', w / 2, y + 68, 12, '#6a5a60'); KT(q, '번호', w / 2, y + 83, 12, '#6a5a60'); chip(q, '누른 서류', 22 + hf, ch, '#d8302a', 13); chip(q, '먼저 찍을 서류', bx + hf, ch, '#1f9a55', 13); }); return P; }
      const rest = sorted.slice(idx), few = rest.length <= 6, nc = few ? 2 : 3, x0 = 22 + dw + 18, aw = w - x0 - 18, gw = aw / nc, gh = few ? 40 : (hh - 118) / 4, bw = gw - 6, bh = gh - 5, fs = few ? 23 : 18, sh = rest.slice(0, rest.length > 12 ? 11 : 12); END.docs = [[nx, 1]];
      P.c = bakeC(w + 20, hh + 24, 8, 8, q => { cardBase(q, w, hh, `${rest.length}장 남기고 시간 끝`); frame(q, 22, B, 1); const { rd } = kitOf(q); chip(q, '다음 차례', 22 + hf, ch, '#1f9a55'); KT(q, '남은 번호', x0 + aw / 2, y + 6, 14, '#6a5a60'); sh.forEach((v, i) => { const x = x0 + (i % nc) * gw + 3, yy = y + 20 + Math.floor(i / nc) * gh; rd(x, yy, bw, bh, 6, i ? '#fff' : '#e4f7ea', i ? 'rgba(60,40,60,.4)' : '#1f9a55', i ? 1.2 : 2); q.font = `bold ${fs}px ${FNT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#1d1a24'; q.fillText(String(v), x + bw / 2, yy + bh / 2 + 1.5); }); if (rest.length > 12) KT(q, `+${rest.length - 11}장`, x0 + 2.5 * gw, y + 20 + gh * 3.45, 13, '#6a5a60'); KT(q, `${idx}장 찍음`, x0 + aw / 2, ch, 15, '#2c2030'); }); return P; };
    const startFail = kind => { END = { k: kind, card: null, docs: [] }; pops.length = 0; FXL.clear(); empSay = ''; lv = 0; frameA = 0; hover = null; root.classList.add('oq-fin'); cv.style.cursor = 'default'; kick(4, .3); try { END.card = loseCard(); } catch (e) { console.error('order card ' + e); }
      if (kind === 'wrong') { const it = wrongIt; FXL.ring(it.cx, it.cy, 74, 'red', 7, .5); FXL.burst(it.cx, it.cy, N_(18), { c: ['red', 'ember'], sp: 260, g: 260, s: 3, life: .6 }); puff(it.cx, it.cy, N_(12), 130, 26); FXL.flare(it.cx, it.cy, 90, 'red', .4, .8); } else { FXL.burst(797, 30, N_(16), { c: ['red', 'white'], sp: 200, g: 200, s: 3, life: .6 }); [392, 330, 262].forEach((f, i) => tone(f, .16, 'sawtooth', .035, i * .12)); }
      empTalk(kind === 'wrong' ? '앗, 순서…!' : idx * 2 >= need ? '조금만 더…!' : '시간이 벌써…!', 9); buzz([50, 40, 90], .5);
      /* 카드가 직원 말풍선 자리에 오면 반쯤 가려 보이지 않게 말풍선을 뺌 */ const K = END.card; if (K && K.x < 212 && K.x + K.w > 98 && K.y < 356 && K.y + K.h > 306) empSay = ''; };
    const timeOver = () => { const n = need - idx; done = 'fail'; endT = 0; toast = null; c.pause(true); stopAmb(); SND.boss(); bossSet('angry', 99); empSet('FAILURE', 99); say('아직도 덜 끝났나? 야근이네!'); why = `시간이 끝났습니다. 서류 ${n}장이 남았습니다.\n다음 차례는 ${sorted[idx]}번 서류였습니다.`; startFail('time'); c.after(2550, () => { if (!c.over) c.fail(why); }); };
    /* 카드 가장자리에서 서류까지 가장 짧은 곡선(다른 서류 · 카드 위를 지나면 버림. 길이 없으면 이름표만) */
    const arrowTo = (K, it, oth) => { let best = null; const hx = pw / 2 + 8, hy = ph / 2 + 8; for (const [sx, sy] of [[K.x + K.w, K.y + K.h * .4], [K.x, K.y + K.h * .4], [K.x + K.w, K.y + K.h * .8], [K.x, K.y + K.h * .8], [K.x + K.w * .25, K.y], [K.x + K.w * .75, K.y], [K.x + K.w * .25, K.y + K.h], [K.x + K.w * .75, K.y + K.h]]) for (const [ex, ey] of [[it.cx - hx, it.cy], [it.cx + hx, it.cy], [it.cx, it.cy + hy]]) for (const bd of [0, -34, 34, -90, 90, -150, 150]) { const L = Math.hypot(ex - sx, ey - sy); if (L < 26) continue; const mx = (sx + ex) / 2 - (ey - sy) / L * bd, my = (sy + ey) / 2 + (ex - sx) / L * bd, Q = s => [(1 - s) * (1 - s) * sx + 2 * (1 - s) * s * mx + s * s * ex, (1 - s) * (1 - s) * sy + 2 * (1 - s) * s * my + s * s * ey]; let bad = 0; for (let i = 1; i <= 20 && !bad; i++) { const [x, y] = Q(i / 20); if (x > K.x - 2 && x < K.x + K.w + 2 && y > K.y - 2 && y < K.y + K.h + 2 || x < 8 || x > 844 || y < 8 || y > 540) bad = 1; if (i < 20 && Math.abs(x - it.cx) < pw / 2 + 5 && y > it.cy - ph / 2 - 26 && y < it.cy + ph / 2 + 5) bad = 1; for (const o of oth) if (Math.abs(x - o.cx) < pw / 2 + 9 && y > o.cy - ph / 2 - 28 && y < o.cy + ph / 2 + 9) bad = 1; } if (!bad) { const c0 = L + Math.abs(bd) * .8 + (1 - ((ex - mx) * (it.cx - ex) + (ey - my) * (it.cy - ey)) / (Math.hypot(ex - mx, ey - my) || 1) / (Math.hypot(it.cx - ex, it.cy - ey) || 1)) * 160; if (!best || c0 < best.c) best = { c: c0, Q }; } } return best && best.Q; };
    const drawLose = () => { const E2 = END, e = endT, a = eOut(e / .25); g.fillStyle = `rgba(20,8,18,${(.58 * a).toFixed(3)})`; g.fillRect(-4, -4, W + 8, H + 8); FXL.edge(g, '214,30,24', .3 * a * (.75 + .25 * Math.sin(e * 7)));
      for (const [it, ok] of E2.docs) { drawDoc(it, it.cx, it.cy, it.r); g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); const p = 3 + 2.5 * Math.abs(Math.sin(e * 5)); g.strokeStyle = ok ? '#4af08a' : '#ff4a40'; g.lineWidth = 4; g.beginPath(); g.roundRect(-pw / 2 - p, -ph / 2 - p, pw + p * 2, ph + p * 2, 6); g.stroke(); g.restore(); }
      const K = E2.card; if (!K) return; const u = (e - .22) / .28, z = u < 1 ? .5 + .5 * eBack(u) : 1; if (u <= 0) return;
      /* 카드에서 실제 자리로 가는 점선 화살표 */
      const v = cl01((e - .5) / .35); if (!E2.arr) E2.arr = E2.docs.map(([it, ok]) => arrowTo(K, it, E2.docs.map(d => d[0]).filter(o => o !== it))); if (v > 0) E2.docs.forEach(([it, ok], i) => { const Q = E2.arr[i]; if (!Q) return; g.lineCap = 'round'; for (const [col, w] of [['rgba(20,8,18,.9)', 9], [ok ? '#4af08a' : '#ff5a50', 4.4]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.setLineDash(w > 5 ? [] : [9, 8]); g.lineDashOffset = -e * 40; g.beginPath(); for (let i = 0; i <= 16; i++) { const p = Q(i / 16 * v); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke(); g.setLineDash([]); }
          const p = Q(v), p0 = Q(Math.max(0, v - .08)), an = Math.atan2(p[1] - p0[1], p[0] - p0[0]); g.save(); g.translate(p[0], p[1]); g.rotate(an); g.fillStyle = ok ? '#4af08a' : '#ff5a50'; g.strokeStyle = 'rgba(20,8,18,.9)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(9, 0); g.lineTo(-7, -9); g.lineTo(-7, 9); g.closePath(); g.stroke(); g.fill(); g.restore(); });
      for (const [it, ok] of E2.docs) { const y = it.cy - ph / 2 - 13 - (ok ? Math.abs(Math.sin(e * 5)) * 4 : 0); putT(TXT(ok ? (E2.k === 'wrong' ? '여기 먼저!' : '다음은 여기!') : '누른 곳', 16, ok ? '#7affac' : '#ff9a8a', '#ffffff'), it.cx, y, eBack(v), v); }
      g.save(); g.globalAlpha = cl01(u * 2); g.translate(K.x + K.w / 2, K.y + K.h / 2); g.scale(z, z); g.drawImage(K.c, -K.w / 2 - 8, -K.h / 2 - 8, K.w + 20, K.h + 24); g.restore(); };
    /* 성공: 서류철이 묶이고 큰 도장이 쾅 */
    const FO = { x: 296, y: 92, w: 376, h: 268 };
    const folderC = () => { let bi = 0, bv = 1e9; for (let i = 0; i + FASTN <= OKT.length; i++) { const v = OKT[i + FASTN - 1] - OKT[i]; if (v < bv) { bv = v; bi = i; } } const L = lvOf(bestChain); return bakeC(FO.w + 40, FO.h + 50, 20, 30, (q, { rd, vg, lg, rc, el, ln, pl, add }) => { rd(6, 9, FO.w, FO.h, 10, 'rgba(8,4,16,.45)'); rd(20, -21, 116, 40, [9, 9, 0, 0], vg(-21, 19, '#3f74b4', '#28528c'), '#0e1c36', 2.4); KT(q, '전결 서류철', 78, -7, 14, '#ffe9a8'); for (let i = 3; i > 0; i--) rd(8 + i, 5 + i * 2, FO.w - 14 + i * 2, FO.h - 8, 4, i % 2 ? '#e8e4da' : '#fffdf6', 'rgba(40,30,50,.35)', 1); rd(0, 6, FO.w, FO.h - 6, 9, lg(0, 0, FO.w, FO.h, '#4a86c8', '#2f61a0', '#1f4478'), '#0e1c36', 2.8); rd(4, 10, FO.w - 8, FO.h - 14, 7, null, 'rgba(255,255,255,.28)', 1.4); add(() => pl([150, 8, 210, 8, 90, FO.h - 2, 30, FO.h - 2], 'rgba(150,200,255,.07)'));
        rd(24, 26, FO.w - 48, 44, 5, vg(26, 70, '#fffdf4', '#f2e6cc'), 'rgba(20,20,40,.6)', 1.4); KT(q, `결재 서류 ${need}장`, FO.w / 2, 48.5, 24, '#22304e');
        [['걸린 시간', `${secOf(winMs)}초`, '#ffffff'], [`가장 빨랐던 ${FASTN}장`, `${secOf(bv)}초`, '#ffe27a', `${sorted[bi]}번 ~ ${sorted[bi + FASTN - 1]}번`], ['쉬지 않고 이어 찍기', `${bestChain}장`, LVH[L] === '#ffffff' ? '#d8ecff' : LVH[L], L ? `${LVN[L]} 도장` : '']].forEach(([a, b, col, s], i) => { const y = 108 + i * 52; rd(18, y - 20, 214, 46, 6, 'rgba(8,20,48,.42)'); KT(q, a, 28, y - 8, 12.5, 'rgba(222,236,255,.95)', 'left'); KT(q, b, 28, y + 12, 21, col, 'left'); if (s) KT(q, s, 224, y + 13, 12.5, 'rgba(222,236,255,.85)', 'right'); }); }); };
    const sealC = bakeC(150, 150, 75, 75, (q, { ln }) => { const red = '#e0262c'; q.strokeStyle = red; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 66, 0, TAU); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 58, 0, TAU); q.stroke(); q.fillStyle = 'rgba(224,38,44,.12)'; q.beginPath(); q.arc(0, 0, 58, 0, TAU); q.fill(); KT(q, '전결', 0, -15, 35, red); KT(q, '완료', 0, 21, 35, red); for (const d of [-1, 1]) ln([-26, d * 41, 26, d * 41], red, 2.4); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 90; i++) { q.globalAlpha = rA(.2, .8); q.beginPath(); q.arc(rA(-70, 70), rA(-70, 70), rA(.4, 1.5), 0, TAU); q.fill(); } q.globalAlpha = 1; });
    const winNow = () => { done = 'win'; endT = 0; winMs = OKT[OKT.length - 1] || c.elapsed(); SND.done(); bossSet('smug', 99); boss.nod = 1.2; say(ORDER_LINES.win); empSet('SUCCESS', 99); emp.hop = 1.1; stopAmb(); lv = 0; toast = null; pops.length = 0; root.classList.add('oq-fin'); END = { k: 'win', step: 0, card: null, fly: items.slice().sort((a, b) => b.number - a.number).slice(0, 7) }; try { END.card = folderC(); } catch (e) { console.error('order folder ' + e); }
      FXL.burst(TRC[0], TRC[1] - 10, N_(16), { c: ['gold', 'white'], sp: 300, ang: -2.2, spread: .8, g: 200, s: 3, life: .7 }); c.after(2500, () => { if (!c.over) c.win(); }); };
    const winStep = () => { const e = endT, cx = FO.x + FO.w / 2, at = (k, sec, fn) => { if (END.step === k && e >= sec) { END.step = k + 1; fn(); } };
      at(0, .34, () => { noise(.09, 'bandpass', 1800, .1, .8); puff(cx, FO.y + FO.h, N_(12), 150, 30, { life: .5 }); }); at(1, .52, () => { tone(2400, .03, 'triangle', .035); tone(3100, .04, 'triangle', .03, .05); FXL.burst(cx + 122, FO.y + 84, N_(8), { k: 'star', c: ['gold', 'white'], sp: 110, g: 60, s: 7, life: .5 }); });
      at(2, .86, () => { const x = FO.x + 306, y = FO.y + 180; kick(6.5, .42); tone(66, .3, 'sine', .2); tone(180, .1, 'square', .05); noise(.16, 'lowpass', 480, .26, .8); buzz([60, 30, 40], .7); puff(x, y, N_(20), 210, 50, { life: .6, s: 11 }); FXL.ring(x, y, 130, 'gold', 9, .5); FXL.ring(x, y, 84, 'red', 6, .4); FXL.burst(x, y, N_(14), { k: 'ink', c: ['#d8262c', '#b81820'], sp: 250, g: 460, s: 2.4, life: .5, lift: 60 }); FXL.burst(x, y, N_(22), { c: ['gold', 'white'], sp: 400, g: 220, s: 3.4, life: .7 }); if (!RM) { FXL.confetti(330, 70, 34, 330); FXL.confetti(660, 70, 30, 300); } emp.hop = 1.3; empTalk('다 찍었다!', 9); [784, 988, 1175, 1568].forEach((f, i) => tone(f, .13, 'square', .03, .06 + i * .07)); });
      at(3, 1.25, () => { if (!RM) { FXL.firework(300, 90, 'gold'); tone(1200, .05, 'triangle', .02); } }); at(4, 1.55, () => { if (!RM) FXL.firework(690, 110, 'sky'); emp.hop = Math.max(emp.hop, .9); }); };
    const drawWin = () => { const e = endT, a = eOut(e / .3), cx = FO.x + FO.w / 2, cy = FO.y + FO.h / 2; g.fillStyle = `rgba(16,10,30,${(.34 * a).toFixed(3)})`; g.fillRect(WIN.x + 3, WIN.y + 3, WIN.w - 6, WIN.h - 6); if (!RM) FXL.rays(g, cx, cy, 300, 'gold', .5 * cl01((e - .3) / .4), e * .35);
      /* 완료함에서 날아와 쌓이는 서류 */
      const u = eBack((e - .12) / .3), z = .4 + .6 * u; if (END.card && e > .12) { g.save(); g.globalAlpha = cl01((e - .12) * 9); g.translate(cx, cy); g.scale(z, z); g.drawImage(END.card, -FO.w / 2 - 20, -FO.h / 2 - 30, FO.w + 40, FO.h + 50); g.restore(); }
      END.fly.forEach((it, i) => { const v = (e - i * .035) / .32; if (v <= 0 || v >= 1) return; const k = eOut(v), x = TRC[0] + (cx - TRC[0]) * k, y = TRC[1] + (cy + 10 - TRC[1]) * k - Math.sin(k * Math.PI) * 70; drawBent(it, x, y, (1 - k) * (i % 2 ? .7 : -.6), TDS / DS + (1.1 - TDS / DS) * k, 1, .06, v * 6 + i); });
      /* 묶는 끈 + 매듭 */
      const w = cl01((e - .4) / .14); if (w > 0) { const y = FO.y + 84; g.lineCap = 'round'; for (const [col, lw, d] of [['#4a0c14', 8, 1], ['#d8323a', 5.4, 0], ['#ff8a80', 1.6, -1.4]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(FO.x - 1, y + d); g.lineTo(FO.x - 1 + (FO.w + 2) * w, y + d); g.stroke(); } if (w >= 1) { const b = eBack((e - .52) / .16), x = FO.x + 306; for (const d of [-1, 1]) for (const [col, lw] of [['#4a0c14', 8], ['#e8424a', 5]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.ellipse(x + d * 13 * b, y - 5 * b, 12 * b, 7 * b, d * -.4, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + d * 13 * b, y + 17 * b); g.stroke(); } g.fillStyle = '#ff6a62'; g.strokeStyle = '#4a0c14'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.stroke(); } } };
    const drawSeal = () => { const e = endT, sx = FO.x + 306, sy = FO.y + 180; if (e > .86) { const p = 1 + .25 * Math.max(0, 1 - (e - .86) / .16); g.save(); g.translate(sx, sy); g.rotate(-.16); g.scale(p, p); g.fillStyle = 'rgba(255,250,236,.94)'; g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.fill(); g.drawImage(sealC, -66, -66, 132, 132); g.restore(); }
      if (e > .6 && e < 1.2) { const v = (e - .6) / .26, up = (e - .92) / .28, lift = e < .86 ? 210 * (1 - v * v) : up > 0 ? 170 * eOut(up) : 0; drawStamp(sx, sy + 44, lift, e < .92 && e > .86 ? .88 : 1, e < .86 ? cl01(v * 4) : up > 0 ? 1 - cl01(up) : 1, 123 / SEAL); }
    };

"""),

(r"""started = true; items.forEach(bakeDoc); bakeStatic(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { items.forEach(bakeDoc); bakeStatic(); });""",
r"""started = true; items.forEach(bakeDoc); bakeBase(); bakeStatic(); if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => { if (c.over) return; items.forEach(bakeDoc); bakeBase(); bakeStatic(); });"""),

(r"""empSet('WATCH_STAMP', .6); bakeStatic();""",
r"""empSet('WATCH_STAMP', .6); bakeStatic(it);"""),

(r"""    Promise.all(needs).then(go);""",
r"""    Promise.all(needs).then(() => { if (!started) go(); else if (!c.over) { items.forEach(bakeDoc); bakeBase(); bakeStatic(); } });"""),

(r"""lineT = 0; empSet('TYPING', 1.5); };""",
r"""lineT = 0; frameA = 1; frameC = 3; emp.hop = .7; FXL.burst(484, 20, N_(16), { k: 'star', c: ['gold', 'white'], sp: 190, g: 40, s: 7, life: .7, w: 440, h: 6 }); };"""),

(r"""    const draw = () => {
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
""",
r"""    const draw = dt => {
      g.setTransform(1, 0, 0, 1, 0, 0); const ox = Math.round(OX * 2), oy = Math.round(OY * 2); if (LB) g.drawImage(LB, ox - EM * 2, oy - EM * 2); g.setTransform(2, 0, 0, 2, ox, oy); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low'; g.globalAlpha = 1;
      ambient(dt); drawTimer(); if (frameA > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, frameA); g.drawImage(frameGl[frameC], WIN.x - 16, WIN.y - 10, WIN.w + 32, WIN.h + 32); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      drawRecords(); drawTray(); drawProgress();
      const [w1, w2, w3, lf, tr] = PH_T(), Tq = w1 + w2 + w3, flying = [];
      /* 결재 중인 서류(서류마다 따로 · 여러 장 동시에): 도장이 누르는 동안 가운데가 휘었다가 펴짐 */
      for (const a of anims) { if (a.phase === 'DONE') continue; if (a.t >= Tq) { flying.push(a); continue; } const p = docPos(a), k = (a.t - w1 - w2 * .5) / (w2 * .5 + w3), b = k > 0 && k < 1 ? Math.sin(Math.min(1, k * 1.5) * Math.PI) * (a.big ? .2 : .13) : 0; shadow(p.x, p.y, p.r, p.s, p.lift || 0); drawBent(a.it, p.x, p.y, p.r, p.s, p.sq || 1, b); }
      if (hover && !done && ptr) { const it = hover; g.save(); g.translate(it.cx, it.cy); g.rotate(it.r); g.strokeStyle = 'rgba(246,189,69,.95)'; g.lineWidth = 2; rrect(-pw / 2 - 2, -ph / 2 - 2, pw + 4, ph + 4, 5); g.stroke(); g.restore(); }
      /* 날아가는 꼬리빛(서류보다 뒤) */
      if (flying.length) { g.globalCompositeOperation = 'lighter'; for (const a of flying) { const T2 = a.trail || []; for (let i = 1; i < T2.length; i++) { const u = i / T2.length; FXL.spr(g, 'glow', LVC[a.lv ? a.lv : 3], T2[i][0], T2[i][1], (12 + a.lv * 3) * (.4 + u * .8), .16 + u * .34); } } g.globalCompositeOperation = 'source-over'; }
      for (const p of dust) { const u = p.t / p.life, s = p.s * (1 + u * 1.7); g.globalAlpha = (1 - u) * .95; g.drawImage(dustC, p.x - s, p.y - s, s * 2, s * 2); } g.globalAlpha = 1;
      if (!done || done === 'closing') { FXL.draw(g); if (t - hitT < 1.3 || frameA > .02) drawDigits(); }
      for (const a of flying) { if (!C.ENABLE_PAPER_MOVEMENT && a.phase === 'FLY') continue; const p = docPos(a), k = cl01((a.t - Tq - lf) / tr); shadow(p.x, p.y, p.r, p.s, p.lift || 0); drawBent(a.it, p.x, p.y, p.r, p.s, p.sq || 1, .07 * Math.sin(k * Math.PI), k > 0 && k < 1 ? 1 + k * 7 : 0); }
      drawChain();
      /* 도장(내려찍기 → 반동) */
      if (C.ENABLE_STAMP_ANIMATION) for (const a of anims) { const tt = a.t; if (tt > w1 + w2 + w3) continue; const it = a.it, cs = Math.cos(it.r), sn = Math.sin(it.r);
        const sx = it.cx + a.ix * cs - a.iy * sn, sy = it.cy + a.ix * sn + a.iy * cs; let lift, sq = 1, al = 1;
        if (tt < w1) lift = 14 + 14 * (tt / w1); else if (tt < w1 + w2) { const k = (tt - w1) / w2; lift = 28 * (1 - Math.min(1, k * 2)); sq = k > .5 ? .9 + .1 * (k - .5) * 2 : 1; } else { const k = (tt - w1 - w2) / w3; lift = 30 * ease(k); al = 1 - k; }
        drawStamp(sx, sy, lift * (a.big ? 2 : 1), sq, al, a.big ? 2 : 1); }
      /* 도장 커서(마우스일 때 · 서류 위에서만) */
      if (ORDER_CURSOR && ptr && hover && !done && ptrType === 'mouse') drawStamp(ptr[0], ptr[1], 6, 1, .62, .6);
      drawEmp(); drawBoss();
      if (toast) { const q = toast.t, a = Math.min(1, q / .15) * Math.min(1, (1.3 - q) / .3), y = WIN.y + 19 + (1 - Math.min(1, q / .15)) * 6;   // 제목줄 위 띠(서류를 가리지 않음)
        g.globalAlpha = Math.max(0, a); g.fillStyle = TH.fr[1]; rrect(WIN.x + 6, y - 13, WIN.w - 12, 26, 8); g.fill(); g.strokeStyle = '#ffd36b'; g.lineWidth = 2; g.stroke(); const z = 1 + .3 * Math.max(0, 1 - q / .2); putT(TXT(toast.s, 16, '#ffe27a', '#fffbe0'), WIN.x + WIN.w / 2, y + .5, z, a); g.globalCompositeOperation = 'lighter'; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) FXL.spr(g, 'star', 'gold', WIN.x + WIN.w / 2 + d * (130 + i * 34), y, 9 + 3 * Math.sin(t * 10 + i), Math.max(0, a)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
      for (const p of pops) { const k = p.t / p.life; putT(TXT(p.s, p.px, p.col, '#ffffff'), p.x, p.y - p.rise * eOut(k), k < .2 ? .5 + .5 * eBack(k / .2) : 1, (1 - k) * 4); }
      const sec = (c.limit - c.elapsed()) / 1000; if (!done && sec <= 10) FXL.edge(g, '226,34,24', .16 + .28 * tPulse);
      /* 성공: 불꽃 · 색종이는 도장 글자와 지부장 말 뒤로 지나감 */
      if (END) { if (END.k === 'win') { drawWin(); FXL.draw(g); drawSeal(); drawBoss(); } else { drawLose(); FXL.draw(g); } }
    };
"""),

(r"""      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; if (!done) idleT += dt;
""",
r"""      const dt = Math.min(.1, dt0 / (c.speed || 1)) * AS; t += dt; if (!done) idleT += dt; if (END) endT += dt;
      if (!done && c.limit - c.elapsed() <= 60) timeOver();   /* 시간 끝: 공통 처리보다 한 박자 먼저 잡아 남은 서류를 보여 줌(판정은 그대로 실패) */
"""),

(r"""      if (!done && emp.until < t && (emp.cyc -= dt) < 0) { emp.cyc = 2.4 + Math.random() * 2.4; empSet(pick(EMP_IDLE.filter(s => s !== emp.st)), emp.cyc); }
      if (!done && emp.st === 'TYPING' && emp.until > t && Math.random() < dt * 4) SND.type();
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; }
""",
r"""      FXL.step(dt); for (const A of [dust, pops]) for (let i = A.length - 1; i >= 0; i--) { const p = A[i]; p.t += dt; if (p.t > p.life) { A.splice(i, 1); continue; } if (p.vx != null) { const k = Math.max(0, 1 - 3.4 * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; } }
      if (shk > 0) { shk -= dt; const m = shkA * cl01(shk / .16); OX = rA(-m, m); OY = rA(-m, m); if (shk <= 0) OX = OY = shkA = 0; } if (frameA > 0) frameA = Math.max(0, frameA - dt * 1.5);
      if (!done && chain && t - chainT > CHG) { chain = 0; lv = 0; } chA += ((chain >= 2 && done !== 'fail' && done !== 'win' ? 1 : 0) - chA) * Math.min(1, dt * 12);
      /* 남은 10초: 1초마다 두근 */
      const lf0 = (c.limit - c.elapsed()) / 1000; if (!done && lf0 <= 10) { const s0 = Math.ceil(lf0); if (s0 < lastBeat) { lastBeat = s0; tPulse = 1; tone(92, .1, 'sine', .11); tone(78, .1, 'sine', .08, .14); if (s0 === 10) { empTalk('서둘러요!', 1.6); FXL.ring(797, 29, 70, 'red', 6, .5); FXL.burst(797, 29, N_(12), { c: ['red', 'ember'], sp: 200, g: 120, s: 2.8, life: .5 }); } } } if (tPulse > 0) tPulse = Math.max(0, tPulse - dt * 2.2);
      if (done === 'win') winStep();
"""),

(r"""a.inked = true; it.state = 'INK_APPEAR'; bakeDoc(it); SND.hit(ST.hit); SND.ink(); SND.ok(); boss.nod = .4;""",
r"""a.inked = true; it.state = 'INK_APPEAR'; bakeDoc(it); SND.hit(ST.hit); SND.ink(); boss.nod = .4; impact(a); }"""),

(r"""          const cs = Math.cos(it.r), sn = Math.sin(it.r); burst(it.cx + a.ix * cs - a.iy * sn, it.cy + a.ix * sn + a.iy * cs, ['#c62028', '#e0405a', '#f6c33a'], 8, 70); }
""",
r""""""),

(r"""        if (tt >= w1 + w2 + w3 + lf + tr) { a.phase = 'DONE'; it.state = 'IN_TRAY'; stack.push({ it, dx: a.tdx, dy: a.tdy, r: a.tr }); SND.tray(); burst(TRC[0], TRC[1] - stack.length, ['#ffffff', '#f6c33a'], 5, 50);
""",
r"""        if (tt >= w1 + w2 + w3 + lf) { const p = docPos(a); a.trail.push([p.x, p.y]); if (a.trail.length > 11) a.trail.shift(); if (a.lv && Math.random() < .7) FXL.burst(p.x, p.y, 1, { k: a.lv === 3 ? 'star' : a.lv === 2 ? 'glow' : 'streak', c: LVC[a.lv], sp: 50, g: a.lv === 2 ? -60 : 60, s: a.lv === 1 ? 2.2 : 6, life: .4, w: 20, h: 20 }); }
        if (tt >= w1 + w2 + w3 + lf + tr) { a.phase = 'DONE'; it.state = 'IN_TRAY'; const sE = { it, dx: a.tdx, dy: a.tdy, r: a.tr }; stackAdd(sE, stack.length); stack.push(sE); SND.tray(); landed(a);
"""),

(r"""      const moving = anims.some(a => a.phase !== 'DONE') || parts.length || toast || done || emp.hop > 0 || boss.nod > 0 || boss.talk > 0 || shownN < idx || streakAt.some(s => t - s < .8);
      const sec = Math.ceil((c.limit - c.elapsed()) / 1000);
      const key = moving ? 'm' + t : [emp.st, emp.until > t, t > emp.blinkAt, Math.sin(t * 2.1) > .55, emp.st === 'TYPING' || emp.st === 'WRITE_NOTE' || emp.st === 'ORGANIZE_PAPERS' ? Math.floor(t * 12) : 0, bossFace(), Math.min(line.length, Math.floor((t - lineT) * 40)), line, idx, sec,
        hover && hover.k, ptr && ORDER_CURSOR && hover ? ptr.join(',') : '', ORDER_CURSOR, bakeN].join('|');
      if (key !== lastKey) { lastKey = key; draw(); }
""",
r"""      const moving = anims.some(a => a.phase !== 'DONE') || dust.length || pops.length || FXL.P.length || toast || done || emp.hop > 0 || boss.nod > 0 || boss.talk > 0 || shownN < idx || chA > .02 || frameA > 0 || shk > 0 || t - hitT < 2 || tPulse > 0 || t < 1.5;
      /* 가만히 있을 때는 창밖 날씨 · 불빛만 초당 30번 */
      const key = moving ? 'm' + t : [Math.floor(t * 30), bossFace(), Math.min(line.length, Math.floor((t - lineT) * 40)), line, idx, hover && hover.k, ptr && ORDER_CURSOR && hover ? ptr.join(',') : '', ORDER_CURSOR].join('|');
      if (key !== lastKey) { lastKey = key; draw(Math.min(.05, dt * (moving ? 1 : 2))); }
"""),

(r"""    if (window.__orderTest) window.__toegun.order = {
""",
r"""    c.cleanup(() => { window.__orderLast = { st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'play', map: mi, why, t: +t.toFixed(2), idx, need, bestChain, relax: !!c.relax, staff: empId, limit: c.limit, used: Math.round(c.elapsed()) }; if (window.__toegun) delete window.__toegun.order; FXL.clear(); dust.length = pops.length = 0; });
    if (window.__toegun) window.__toegun.order = {
      st: () => ({ st: done === 'win' ? 'won' : done === 'fail' ? 'fail' : 'play', t: +t.toFixed(2), endT: +endT.toFixed(2), ready: started && !!empC, map: mi, idx, need, next: sorted[idx], chain, lv, left: c.limit - c.elapsed(), limit: c.limit, parts: FXL.P.length + dust.length, card: END && END.card && END.card.x != null ? { x: END.card.x, y: END.card.y, w: END.card.w, h: END.card.h } : null }),
""")
]
