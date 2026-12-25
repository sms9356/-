E = [
(r"""       캐릭터는 인물 찾기 직원 그림(SPOT_PAINT, 읽기만)을 1배(48×72)로 — 예전(8×12 ×4 = 48px 높이)의 1.5배. */
""", r"""       v12.3: 직원은 사용자 전신 그림(다리만 정수 칸 이동), 놀이 화면은 2배 해상도, 연속 10칸마다 바람 → 불꽃 발자국 → 금빛 꼬리, 끝 장면 새로. 판정 · 출제 · 시간은 그대로. */
"""),
(r"""    const chi = TST && TST.char != null ? TST.char : D.bagNext(ST_BAG.ch, 9, ST_BAG.lastCh, Math.random); ST_BAG.lastCh = chi;
""", r"""    const chi = TST && TST.char != null ? TST.char : TST && TST.staff ? Math.max(0, D.STAFF.findIndex(v => v.id === TST.staff)) : D.bagNext(ST_BAG.ch, 9, ST_BAG.lastCh, Math.random); ST_BAG.lastCh = chi;
"""),
(r"""      step: k => tone(k % 2 ? 660 : 560, .035, 'square', .03),
""", r"""      step: k => tone((k % 2 ? 660 : 560) * (1 + Math.min(27, k) * .018), .035, 'square', .03),
"""),
(r"""      stamp: () => noise(.09, 'lowpass', 420, .13),
""", r"""      lvup: () => { [659, 880, 1109, 1319, 1760].forEach((f, i) => tone(f, .08, 'triangle', .045, i * .04)); noise(.3, 'bandpass', 1800, .05); },
      point: () => { tone(880, .07, 'triangle', .05); tone(1319, .12, 'triangle', .05, .08); },
      late: () => { for (const t of [0, .22]) { tone(330, .16, 'sawtooth', .045, t); tone(247, .16, 'sawtooth', .045, t); } noise(.3, 'lowpass', 220, .12); },
      heart: () => { tone(62, .1, 'sine', .16); tone(50, .13, 'sine', .13, .15); },
      thunder: () => { noise(.9, 'lowpass', 160, .09); noise(.5, 'lowpass', 90, .08, .2); },
      boom: () => { noise(.3, 'lowpass', 420, .07); tone(1400 + Math.random() * 500, .05, 'triangle', .02, .05); },
"""),
(r"""    /* ---------- 직원 그림(인물 찾기 SPOT_PAINT, 읽기만) — 처음 쓰일 그림만 바로, 나머지는 프레임마다 한 장씩 ---------- */
    const HAS = typeof SPOT_PAINT !== 'undefined' && typeof SPOT !== 'undefined';
    const LOOK = HAS ? (() => { const l = SPOT.spotLook(SPOT.spotStaff(ME.ci, 0)); delete l.held; return l; })() : null;
    const SW = HAS ? SPOT_PAINT.W : 48, SH = HAS ? SPOT_PAINT.H : 72, EX = ME.expr || 'normal';
    const FR = new Map(); let paints = 0;
    const paint = (dir, walk, pose, t, expr, blink) => {
      const key = dir + walk + pose + t + expr + (blink ? 'b' : ''); let f = FR.get(key); if (f) return f;
      const [k, gg] = A.mk(SW, SH); if (HAS) { const d = SPOT_PAINT.paint(LOOK, { dir, walk, pose, t, expr, blink: !!blink }); gg.putImageData(new ImageData(d, SW, SH), 0, 0); paints++; }
      FR.set(key, k); return k; };
    const RUN = i => paint('L', i, ME.pose || 'walk', 0, EX), SIDE = () => paint('L', -1, ME.pose || 'idle', 0, EX);
    const FRONT = (t, b) => paint('F', -1, ME.pose || 'idle', t % 4, EX, b), SURP = s => paint(s ? 'L' : 'F', -1, 'surprised', 0, 'surprised');
    const CHEER = t => paint('F', -1, 'found', t % 12, 'normal'), HAPPY = t => paint('F', -1, 'happy', t % 4, 'smile'), SAD = t => paint('F', -1, 'wrong', t % 8, 'sad');
    for (let i = 0; i < 8; i++) RUN(i); SIDE(); FRONT(0); FRONT(0, 1);
    const PRE = [() => SURP(0), () => SURP(1), () => FRONT(1), () => FRONT(2), () => FRONT(3)];
    for (const t of [0, 2, 3, 4, 5, 6, 8, 10]) PRE.push(() => CHEER(t)); for (const t of [0, 1, 2, 3]) PRE.push(() => HAPPY(t)); for (const t of [0, 1, 2, 3, 4, 5]) PRE.push(() => SAD(t)); if (ME.spin) PRE.unshift(() => paint('B', -1, 'idle', 0, EX));
""", r"""    /* ---------- 직원 그림(사용자 전신 그림의 얼굴 · 가슴 정사각 — 사원증 칸과 층 게이지) ---------- */
    const BIM = staffImg(ME.id), bustTo = (q, x, y, s) => { if (!(BIM.complete && BIM.naturalWidth)) return; const [bx, by, bs] = STAFF_FULL[ME.id].bust; q.save(); q.beginPath(); q.rect(x, y, s, s); q.clip(); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(BIM, bx, by, bs, bs, x, y, s, s); q.restore(); };
    /*@FX*/
"""),
(r"""    const cv = h('canvas', { width: W, height: HH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const faceCv = h('canvas', { width: 40, height: 40 }), gaugeCv = h('canvas', { width: 102, height: 236 }), exitCv = h('canvas', { width: 96, height: 40 });
    const flEl = h('b', null, '12F'), fstEl = el('div', 'sr-fst', D.FLOOR_TXT(12)), remEl = h('b', null, String(N)), tmEl = el('div', 'sr-time', '13.0'), tbar = el('div', 'sr-tbar', h('i'));
    const cbEl = el('div', 'sr-cb', [h('small', null, 'COMBO'), h('b', null, '0')]), stEl = el('div', 'sr-st', '출발 대기');
    const halfL = el('div', 'sr-half l'), halfR = el('div', 'sr-half r'), comboEl = el('div', 'sr-combo'), bub = el('div', 'sr-bub'), flashEl = el('div', 'sr-flash');
    const play = el('div', 'sr-play', [cv, halfL, halfR, comboEl, bub, flashEl]);
    const btnL = h('button', { class: 'sr-btn sr-px', type: 'button', tabindex: '-1' }, ['◀', h('small', null, '왼쪽')]), btnR = h('button', { class: 'sr-btn sr-px', type: 'button', tabindex: '-1' }, [h('small', null, '오른쪽'), '▶']);
""", r"""    const cv = h('canvas', { width: W * 2, height: HH * 2, style: 'image-rendering:auto' }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const faceCv = h('canvas', { width: 80, height: 80, style: 'image-rendering:auto' }), gaugeCv = h('canvas', { width: 204, height: 472, style: 'image-rendering:auto;width:102px;height:236px' }), camCv = h('canvas', { width: 196, height: 208, style: 'image-rendering:auto;position:absolute;left:7px;bottom:7px;width:98px;height:104px' }), gz = h('i', { class: 'sr-gz' }), exitCv = h('canvas', { width: 96, height: 40 });
    const flEl = h('b', null, '12F'), fstEl = el('div', 'sr-fst', D.FLOOR_TXT(12)), remEl = h('b', null, String(N)), tmEl = el('div', 'sr-time', '13.0'), tbar = el('div', 'sr-tbar', h('i'));
    const lvEls = ['바람', '불꽃', '금빛'].map((s, i) => h('span', { class: i ? '' : 'on l0' }, s)), cbEl = el('div', 'sr-cb', [h('small', null, 'COMBO'), el('div', 'sr-lv', lvEls), h('b', null, '0')]), stEl = el('div', 'sr-st', '출발 대기');
    const halfL = el('div', 'sr-half l'), halfR = el('div', 'sr-half r'), bub = el('div', 'sr-bub');
    const play = el('div', 'sr-play', [cv, halfL, halfR, bub]);
    const btnL = h('button', { class: 'sr-btn sr-px', type: 'button', tabindex: '-1' }, ['◀', h('small', null, '왼쪽'), h('i')]), btnR = h('button', { class: 'sr-btn sr-px', type: 'button', tabindex: '-1' }, [h('small', null, '오른쪽'), '▶', h('i')]);
"""),
(r"""      el('div', 'sr-side l sr-px', [el('div', 'sr-face', [faceCv, h('div', null, [h('b', null, ME.name), `직원 ${ME.id}`])]), h('h5', null, '🏢 현재 층'), el('div', 'sr-fl', [flEl, h('span', null, '→ 1F')]), fstEl, gaugeCv, el('div', 'sr-rem', ['남은 계단', remEl])]),
      play,
      el('div', 'sr-side r sr-px', [h('h5', null, '⏱ 남은 시간'), tmEl, tbar, cbEl, exitCv, stEl, h('dl', null, [h('dt', null, '장소'), h('dd', null, MAP.short), h('dt', null, '난이도'), h('dd', null, D.DIFF[dk].name)])]),
      el('div', 'sr-bot', [btnL, el('div', 'sr-mid', [h('div', null, [h('kbd', null, '←'), h('kbd', null, 'A'), ' / ', h('kbd', null, '→'), h('kbd', null, 'D')]), h('div', null, '화면 왼쪽 · 오른쪽 눌러도 OK')]), btnR])]);
    root.append(wrap);
    /* 비상구 표지 · 얼굴 */
    { const q = exitCv.getContext('2d'); q.imageSmoothingEnabled = false; R(q, 0, 0, 96, 40, '#0e5f2c'); R(q, 2, 2, 92, 36, '#17a34a'); q.save(); q.scale(2, 2); A.exitPic(q, 2, 6, 1); q.restore(); q.fillStyle = '#e9fff1'; q.font = `bold 13px ${A.FNT}`; q.textBaseline = 'top'; q.fillText('비상구', 38, 6); q.font = `9px ${A.FNT}`; q.fillText('EXIT · 1F', 40, 23); }
    const drawFace = () => { const q = faceCv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 40, 40); q.drawImage(FRONT(0), 4, 0, 40, 40, 0, 0, 40, 40); };
    drawFace();

    /* ---------- 층 게이지(세로 건물) ---------- */
    let floor = 12, landed = 0, combo = 0;
    const drawGauge = () => {
      const q = gaugeCv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 102, 236);
""", r"""      el('div', 'sr-side l sr-px', [el('div', 'sr-face', [faceCv, h('div', null, [h('b', null, ME.name), `직원 ${ME.id}`])]), h('h5', null, '🏢 현재 층'), el('div', 'sr-fl', [flEl, h('span', null, '→ 1F')]), fstEl, el('div', 'sr-gw', [gaugeCv, gz]), el('div', 'sr-rem', ['남은 계단', remEl])]),
      play,
      el('div', 'sr-side r sr-px', [h('h5', null, '⏱ 남은 시간'), tmEl, tbar, cbEl, exitCv, stEl, h('dl', null, [h('dt', null, '장소'), h('dd', null, MAP.short), h('dt', null, '난이도'), h('dd', null, D.DIFF[dk].name)]), camCv]),
      el('div', 'sr-bot', [btnL, el('div', 'sr-mid', [h('div', null, [h('kbd', null, '←'), h('kbd', null, 'A'), ' / ', h('kbd', null, '→'), h('kbd', null, 'D')]), h('div', null, '화면 좌우를 눌러도 OK')]), btnR])]);
    root.append(wrap); btnL.fx = btnL.lastChild; btnR.fx = btnR.lastChild;
    const fxCss = h('style', { id: 'sr-fx-css' }, `.sr-mid div{white-space:nowrap}.sr-mid div+div{margin-top:5px}.sr-mis b{line-height:19px;padding-top:2px}.sr-mis span{margin-top:0}.sr-rem b{margin:0 0 0 5px}.sr-face canvas{overflow:hidden}
.sr-btn{position:relative;overflow:hidden;background:linear-gradient(#8468f0,#5a3fc8);box-shadow:0 0 0 2px #0d1120,inset 0 3px 0 rgba(255,255,255,.35),inset 0 -5px 0 rgba(30,14,90,.45)}.sr-btn:hover{background:linear-gradient(#947bf6,#684dd6)}.sr-btn.on,.sr-btn:active{background:linear-gradient(#5b41c4,#4a32ac)}
.sr-btn i{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;opacity:0;pointer-events:none;background:radial-gradient(circle,rgba(255,240,170,.95),rgba(255,214,110,.4) 45%,rgba(255,214,110,0) 70%)}
.sr-gw{position:relative;width:102px;height:236px}.sr-fl b{transform-origin:0 60%}.sr-gz{position:absolute;left:30px;top:16px;width:36px;height:17px;background:#fff6c0;opacity:0;pointer-events:none}
.sr-lv{display:flex;justify-content:center;gap:3px;margin:2px 0}.sr-lv span{font-size:11px;line-height:15px;width:29px;background:#2c3454;color:#7884ac}.sr-lv .l0{background:#bfe6ff;color:#14304c}.sr-lv .l1{background:#ff8a3c;color:#3a1200}.sr-lv .l2{background:#ffd54a;color:#4a2f00}
.sr-cb b{transform-origin:50% 0}.sr-play.lv1{box-shadow:0 0 0 3px #ff8a3c}.sr-play.lv2{box-shadow:0 0 0 3px #ffd54a}.sr-side dl{line-height:1.2}.sr-side dd{margin:0 0 2px}
.sr-bub::after{left:auto;right:-10px;top:8px;bottom:auto;border:5px solid transparent;border-left-color:#1d2233}.sr-bub.r::after{right:auto;left:-10px;border-left-color:transparent;border-right-color:#1d2233}
.work.low:has(.sr){animation:none;box-shadow:0 0 0 5px rgba(255,90,60,.55)}.work.low:has(.sr) #lowfx{display:none}.work.low:has(.sr-fin){box-shadow:none}`); wrap.append(fxCss);
    /* 비상구 표지 · 얼굴 */
    { const q = exitCv.getContext('2d'); q.imageSmoothingEnabled = false; R(q, 0, 0, 96, 40, '#0e5f2c'); R(q, 2, 2, 92, 36, '#17a34a'); q.save(); q.scale(2, 2); A.exitPic(q, 2, 6, 1); q.restore(); q.fillStyle = '#e9fff1'; q.font = `bold 13px ${A.FNT}`; q.textBaseline = 'top'; q.fillText('비상구', 38, 6); q.font = `9px ${A.FNT}`; q.fillText('EXIT · 1F', 40, 23); }
    const drawFace = () => { const q = faceCv.getContext('2d'); q.clearRect(0, 0, 80, 80); bustTo(q, 0, 0, 80); };
    drawFace();

    /* ---------- 층 게이지(세로 건물 · 2배 해상도) ---------- */
    let floor = 12, landed = 0, combo = 0;
    let bustS = null; const drawGauge = () => {
      if (!bustS && BIM.complete && BIM.naturalWidth) { const [k, q2] = FXL.mk(24, 24); bustTo(q2, 0, 0, 24); bustS = k; }
      const q = gaugeCv.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.imageSmoothingEnabled = true; q.clearRect(0, 0, 102, 236);
"""),
(r"""        R(q, bx, y, bw, fh - 1, cur ? '#ffd54a' : done ? '#8a92a6' : '#d9e2f2'); for (let x = bx + 3; x < bx + bw - 3; x += 7) R(q, x, y + 4, 4, 7, cur ? '#fff3b8' : done ? '#6d758a' : '#9fb6e6');
        q.font = `bold 10px ${A.FNT}`; q.textBaseline = 'middle'; q.textAlign = 'right'; q.fillStyle = cur ? '#c62828' : '#5a6075'; q.fillText(f + 'F', bx - 4, y + fh / 2); }
      R(q, bx + 12, top + fh * 12 - 11, 12, 10, '#17a34a');
      const fy = top + (12 - floor) * fh; q.drawImage(FRONT(0), 12, 6, 24, 24, bx + bw + 6, fy - 4, 24, 24); R(q, bx + bw + 2, fy + 6, 4, 4, '#c62828');
    };
    drawGauge();

    /* ---------- 상태 ---------- */
    let state = 'PLAY', started = false, at = 0, face = 0, turnT = 0, landT = 0, idleT = 0, lastWhole = 99, camX = 0, camY = 0, li = 0, flick = 0;
    let wt = 0, ft = 0, wrongD = 0, failAt = 0, doorOpen = 0, lit = false, fall = null, charScr = { x: CX, y: FEET };
    const parts = [], trail = [];
    const stepW = i => ({ x: P.steps[i].x * DX, y: i * DY });
    const FX = Array.from({ length: 14 }, (_, i) => ({ x: (i * 97) % W, y: (i * 61) % HH, s: .6 + (i % 5) * .2, p: i * .7 }));
""", r"""        R(q, bx, y, bw, fh - 1, cur ? '#ffd54a' : done ? '#5fbf7a' : '#d9e2f2'); R(q, bx, y, bw, 1.5, cur ? '#fff0a8' : done ? '#9be3ae' : '#f6f9ff'); for (let x = bx + 3; x < bx + bw - 3; x += 7) R(q, x, y + 4, 4, 7, cur ? '#fff3b8' : done ? '#d6ffe0' : '#9fb6e6');
        q.font = `bold 11px ${A.FNT}`; q.textBaseline = 'middle'; q.textAlign = 'right'; q.fillStyle = cur ? '#c62828' : '#5a6075'; q.fillText(f + 'F', bx - 4, y + fh / 2); }
      R(q, bx + 12, top + fh * 12 - 11, 12, 10, '#17a34a');
      const fy = top + (12 - floor) * fh; R(q, bx + bw + 5, fy - 5, 26, 26, '#1d2233'); R(q, bx + bw + 6, fy - 4, 24, 24, '#cfe3f7'); if (bustS) q.drawImage(bustS, bx + bw + 6, fy - 4, 24, 24); R(q, bx + bw + 2, fy + 6, 4, 4, '#c62828');
    };
    drawGauge(); const bustGo = () => { drawFace(); drawGauge(); }; if (!(BIM.complete && BIM.naturalWidth)) BIM.addEventListener('load', bustGo, { once: true });

    /* ---------- 상태 ---------- */
    const RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   /* 모션 줄이기: 흔들림 · 번쩍임 · 속도 줄 · 깜빡임 없음 */
    let state = 'PLAY', started = false, at = 0, face = 0, landT = 0, idleT = 0, lastWhole = 99, camX = 0, camY = 0, li = 0, flick = 0;
    let wt = 0, ft = 0, wrongD = 0, failAt = 0, failKind = '', doorOpen = 0, lit = false, charScr = { x: CX, y: FEET };
    const stepW = i => ({ x: P.steps[i].x * DX, y: i * DY });
"""),
(r"""    const doorX = xF * DX + doorS * 104, termX = doorX - doorS * 38;

    /* ---------- 말풍선 ---------- */
    let bubT = 0;
    const say = (s, sec) => { bub.textContent = s; bub.classList.add('on'); bubT = sec || 1.3; };
""", r"""    const doorX = xF * DX + doorS * 112, stopX = xF * DX + doorS * 20;   /* 사원증 단말기 바로 앞(단말기가 몸에 가리지 않게) */

    /* ---------- 말풍선(머리 옆 — 연속 글자 · 층 판과 겹치지 않는 쪽) ---------- */
    let bubT = 0, bubW = 0, flSay = 0;
    const say = (s, sec) => { bub.textContent = s; bub.classList.add('on'); bubT = sec || 1.3; bubW = bub.offsetWidth; };
"""),
(r"""    const flashBtn = d => { const b = d < 0 ? btnL : btnR, hf = d < 0 ? halfL : halfR; b.classList.add('on'); hf.classList.add('on'); c.after(90, () => { b.classList.remove('on'); hf.classList.remove('on'); }); };
""", r"""    const flashBtn = d => { const b = d < 0 ? btnL : btnR, hf = d < 0 ? halfL : halfR; b.classList.add('on'); hf.classList.add('on'); c.after(90, () => { b.classList.remove('on'); hf.classList.remove('on'); }); if (!RM && b.fx && b.fx.animate) b.fx.animate([{ transform: 'scale(.15)', opacity: .85 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 260, easing: 'ease-out' }); };
"""),
(r"""        if (e[0] === 'step') { snd('step', e[1]); if (e[2] !== face) { if (face) { turnT = ME.spin ? .16 : .1; snd('turn'); } face = e[2]; } idleT = 0; }
""", r"""        if (e[0] === 'step') { snd('step', e[1]); onStep(e[1], e[2]); if (e[2] !== face) { if (face) snd('turn'); face = e[2]; } idleT = 0; }
"""),
(r"""    function puff(x, y, n, sp) { for (let i = 0; i < n; i++) parts.push({ k: 'dust', x: x + (Math.random() * 2 - 1) * 14, y: y - 2, vx: (Math.random() * 2 - 1) * (40 + sp), vy: -20 - Math.random() * 40, life: .35 + Math.random() * .15, t: 0, s: 2 + Math.floor(Math.random() * 3) }); }
    function onLand(i) {
      landed = i; combo = i; P.steps[i].visited = true; landT = .1; idleT = 0; snd('land');
      const w = stepW(i); puff(CX + w.x - camX, FEET + w.y - camY, 3 + (combo >= 10 ? 2 : 0) + (combo >= 20 ? 3 : 0), combo >= 15 ? 60 : 0);
      remEl.textContent = String(N - i); cbEl.lastChild.textContent = String(combo);
      const f = P.steps[i].floor; if (f !== floor) { floor = f; flEl.textContent = f + 'F'; fstEl.textContent = D.FLOOR_TXT(f); drawGauge(); if (i < N) { snd('floor'); if (LINES.floor[f]) say(LINES.floor[f], 1.1); } }
      const ct = i === N ? D.COMBO[28] : D.COMBO[i] && i !== 28 ? D.COMBO[i] : null;
      if (ct) { comboEl.innerHTML = ''; comboEl.append(h('small', null, `${i} COMBO`), ct); comboEl.classList.remove('on'); void comboEl.offsetWidth; comboEl.classList.add('on'); cbEl.classList.remove('pop'); void cbEl.offsetWidth; cbEl.classList.add('pop'); snd('combo'); if (i === 5 || i === 15) say(pickL(LINES.combo), 1); }
""", r"""    /* 발을 뗄 때: 뒤로 밀리는 바람 · 두 번째 단계부터 떠난 칸에 불꽃 발자국(판정과 무관 — 모두 누른 뒤에만) */
    const lvOf = n => n >= 20 ? 2 : n >= 10 ? 1 : 0, LVC = ['ice', 'orange', 'gold'];
    function onStep(i, d) {
      const now = performance.now(), gap = lastStep ? (now - lastStep) / 1000 : 1; lastStep = now; pace += (Math.min(12, 1 / Math.max(.05, gap)) - pace) * .45;
      const a = stepW(i - 1), x = CX + a.x, y = FEET + a.y, lv = lvOf(i - 1);
      FXL.burst(x, y - 6, 2 + lv, { c: lv === 2 ? ['gold', 'white'] : lv ? ['orange', 'gold'] : 'white', ang: d < 0 ? -.35 : Math.PI + .35, spread: .4, sp: 190, g: 60, life: .3, s: 2.6 });
      if (lv) { flames.push({ x, y, t: 0, lv }); if (flames.length > 6) flames.shift(); }
    }
    function onLand(i) {
      landed = i; combo = i; P.steps[i].visited = true; landT = .1; idleT = 0; snd('land'); stamps[i] = performance.now(); pressAt[i] = at; if (i >= 5) bestV = Math.max(bestV, 5000 / Math.max(1, stamps[i] - (stamps[i - 5] || 0)));
      const w = stepW(i), x = CX + w.x, y = FEET + w.y, lv = lvOf(i), up = i < N && lv > lvOf(i - 1);
      waves.push({ x, y, t: 0, c: lv }); if (waves.length > 6) waves.shift();
      for (const s of [-1, 1]) FXL.put({ k: 'smoke', c: BG.dust, x: x + s * 14, y: y + 2, vx: s * (52 + lv * 14), vy: -18, drag: 3, s: 5 + lv, life: .32, a: .85 });
      FXL.flare(x, y - 2, 34 + lv * 10, LVC[lv], .2, .7); if (lv) FXL.burst(x, y - 2, 2 + lv * 2, { c: lv === 2 ? ['gold', 'white'] : ['orange', 'gold'], ang: -1.57, spread: 1.1, sp: 170, life: .4, s: 2.6 });
      remEl.textContent = String(N - i); cbEl.lastChild.textContent = String(combo); if (up) lvEls[lv].className = 'on l' + lv;
      const f = P.steps[i].floor; if (f !== floor) { floor = f; flEl.textContent = f + 'F'; fstEl.textContent = D.FLOOR_TXT(f); drawGauge(); if (!RM && gz.animate) { gz.style.top = 16 + (12 - f) * 17 + 'px'; gz.animate([{ opacity: 1, transform: 'scale(1.12,1.5)' }, { opacity: 0, transform: 'none' }], { duration: 420 }); flEl.animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 220 }); }
        if (i < N) band = { y: w.y, t: 0, k: bandCv(f), x: CX + w.x - camX > W / 2 ? 122 : 500 }; litF[f] = at; FXL.ring(34 + camX, y - 22, 46, 'gold', 5, .4); FXL.burst(60 + camX, y - 22, 4, { c: ['gold', 'white'], ang: 0, spread: .5, sp: 260, g: 0, life: .35 });
        if (i < N) { snd('floor'); if (LINES.floor[f]) { say(LINES.floor[f], 1.1); flSay = 1; } else if (flSay) { flSay = 0; bub.classList.remove('on'); } } }
      const ct = i === N ? D.COMBO[28] : D.COMBO[i] && i !== 28 ? D.COMBO[i] : null;
      if (ct) { comboLb = { t: 0, k: comboCv(i, ct, lv), lv, up }; if (!RM && cbEl.lastChild.animate) cbEl.lastChild.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); snd('combo'); if (i === 5 || i === 15) { say(pickL(LINES.combo), 1); flSay = 0; } }
      if (up) { snd('lvup'); play.classList.toggle('lv1', lv === 1); play.classList.toggle('lv2', lv === 2); FXL.ring(x, y - 40, 150, LVC[lv], 10, .5); FXL.ring(x, y - 40, 90, 'white', 5, .35); FXL.flare(x, y - 40, 130, LVC[lv], .4); FXL.burst(x, y - 40, 22, { c: [LVC[lv], 'white'], sp: 330, g: 60, life: .55 }); FXL.burst(x, y - 40, 8, { k: 'star', c: LVC[lv], sp: 200, g: 90, life: .8, s: 9 }); edgeF = { t: 0, v: lv === 2 ? '255,196,60' : '255,120,40' }; bossTo(lv === 2 ? 'shock' : 'sus'); }
"""),
(r"""    /* ---------- 성공 · 실패 ---------- */
    const big = (cls, kids) => { const b = el('div', 'sr-big ' + cls + ' pop', kids); play.append(b); return b; };
    function startWin() {
      if (state !== 'PLAY') return; state = 'WIN'; wt = 0; c.pause(true); stEl.textContent = '퇴근 성공!'; stEl.className = 'sr-st';
      c.after(150, () => snd('door'));
      c.after(700, () => { lit = true; snd('beep'); say('삑! 퇴근 등록', .8); });
      c.after(950, () => { snd('win'); for (let i = 0; i < 70; i++) parts.push({ k: 'conf', x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() * 2 - 1) * 40, vy: 60 + Math.random() * 90, life: 3, t: 0, s: 3 + Math.floor(Math.random() * 3), c: ['#ffd54a', '#ff6b6b', '#7dff8a', '#7fd6ff', '#c58bff', '#fff'][i % 6], r: Math.random() * 6 });
        big('ok', [h('b', null, '퇴근 성공!'), h('div', null, '지력상사 정상 퇴근 완료!'), h('div', null, '오늘도 고생하셨습니다!')]); say(pickL(LINES.win), 1.2); });
      c.after(1200, () => { snd('stamp'); play.append(el('div', 'sr-stamp', [h('small', null, '지력상사'), '퇴근 완료', h('small', null, `${N}계단 · 1F`)])); });
      c.after(2500, () => c.win());
    }
    function startFail(d) {
      if (state !== 'PLAY') return; state = 'FAIL'; ft = 0; wrongD = d; failAt = landed; face = d; c.pause(true); bub.classList.remove('on');
      stEl.textContent = '실패…'; stEl.className = 'sr-st warn'; snd('wrong');
      c.after(160, () => { flashEl.classList.add('on'); big('ng', [h('b', null, '앗! 방향을 잘못 눌렀습니다!')]); say(pickL(LINES.fail), .9); });
      c.after(560, () => snd('fall'));
      c.after(1150, () => snd('thud'));
      c.after(1350, () => { play.querySelectorAll('.sr-big').forEach(x => x.remove()); big('ng', [h('b', null, '퇴근 실패!'), h('div', null, `${N - failAt}계단을 남기고 굴렀습니다…`)]);
        const k = h('canvas', { width: SW, height: SH }); play.append(el('div', 'sr-card', [k, h('div', null, [h('b', null, `${ME.name}: "오늘도 야근인가…"`), `${floor}층에서 ${d < 0 ? '왼쪽' : '오른쪽'}으로 발을 헛디뎠습니다.`])])); sadCv = k; });
      c.after(2300, () => c.fail(`계단이 없는 쪽으로 발을 디뎠습니다.\n${N - failAt}계단을 남기고 굴렀습니다.`));
    }
    let sadCv = null;

    /* ---------- 그리기 ---------- */
    const spr = (k, x, y, o) => {
      /* 도트가 일그러지지 않게: 배율 · 작은 각도 회전 없이 정수 픽셀 이동과 좌우 뒤집기만(추락 회전은 90° 단위) */
      o = o || {}; g.save(); g.translate(Math.round(x), Math.round(y) + (o.dy || 0)); if (o.a != null) g.globalAlpha = o.a;
      const q = o.rot ? ((Math.round(o.rot / (Math.PI / 2)) % 4) + 4) % 4 : 0; if (q) { g.translate(0, -35); g.rotate(q * Math.PI / 2); g.translate(0, 35); }
      if (o.flip) g.scale(-1, 1); g.drawImage(k, -24, -71);
      if (o.badge != null) { const bx = -9 + o.badge; R(g, -6, -38, 1, 1, '#2d4f9e'); R(g, bx + 1, -37, 1, 3, '#2d4f9e'); R(g, bx - 1, -34, 5, 6, '#1d2233'); R(g, bx, -33, 3, 4, '#fdfdf8'); R(g, bx, -33, 3, 1, '#3a6fd8'); }
      g.restore(); };
    const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    /* 캐릭터 위치 · 그림(데이터 상태에서 계산) */
    function charPose() {
      if (state === 'FAIL') {
        const w = stepW(failAt); let x = w.x, y = w.y, k, o = {};
        if (ft < .16) { const u = ft / .16; x += wrongD * DX * .5 * u; y -= 6 * Math.sin(u * Math.PI); k = SURP(1); o = { flip: wrongD > 0 }; }
        else if (ft < .56) { x += wrongD * DX * .5; const sh = Math.round(Math.sin(at * 60) * 2); x += sh; k = Math.floor(at * 14) % 2 ? SURP(0) : SURP(1); o = { flip: Math.floor(at * 7) % 2 === 0 }; }
        else { if (!fall) fall = { x: x + wrongD * DX * .5, y, vx: wrongD * 70, vy: -170, r: 0 }; x = fall.x; y = fall.y; k = SURP(0); o = { rot: fall.r }; }
        return { x, y, k, o };
      }
      if (state === 'WIN') {
        const w = stepW(N); let x = w.x, y = w.y, k = FRONT(0), o = {};
        doorOpen = Math.max(0, Math.min(1, (wt - .15) / .35));
        if (wt < .15) { k = RUN(0); o = { flip: face > 0, dy: 1 }; }
        else if (wt < .7) { const u = Math.min(1, (wt - .2) / .5); x = w.x + (termX - 10 * Math.sign(termX - w.x) - w.x) * Math.max(0, u); k = wt < .2 ? SIDE() : RUN(Math.floor(at * 16) % 8); o = { flip: termX > w.x, badge: Math.round(Math.sin(at * 30) * 2) }; }
        else if (wt < .9) { x = termX - 10 * Math.sign(termX - w.x); k = SIDE(); o = { flip: termX > w.x, badge: 3 * (termX > w.x ? -1 : 1) }; }
        else if (wt < 1.9) { x = termX - 10 * Math.sign(termX - w.x); const t = Math.floor((wt - .9) * 14); k = t < 12 ? CHEER(t) : HAPPY(t); }
        else { const u = Math.min(1, (wt - 1.9) / .4); x = termX - 10 * Math.sign(termX - w.x) + (doorX - (termX - 10 * Math.sign(termX - w.x))) * u; k = RUN(Math.floor(at * 16) % 8); o = { flip: doorX > x, a: 1 - u * .9 }; }
        return { x, y, k, o };
      }
      const sq = ME.squash;
      if (CT.moving) {
        const p = Math.min(1, CT.mt / CT.md), a = stepW(CT.from), b = stepW(CT.idx), par = CT.idx % 2 ? 4 : 0;
        let x, y, k, o = { flip: face > 0 };
        if (p < .18) { x = a.x; y = a.y; k = RUN(par); o.dy = 1; }
        else if (p < .9) { const u = (p - .18) / .72; x = a.x + (b.x - a.x) * ease(u); y = a.y + (b.y - a.y) * u - (8 * ME.hop) * Math.sin(u * Math.PI); k = RUN(par + 1 + Math.min(2, Math.floor(u * 3))); }
        else { x = b.x; y = b.y; k = RUN((par + 4) % 8); o.dy = sq > 1.1 ? 2 : 1; }
        if (turnT > 0) { k = ME.spin && turnT > .08 ? paint('B', -1, 'idle', 0, EX) : FRONT(0); o.flip = false; }
        o.badge = Math.round(face * (p < .5 ? -1 : 1) * 2);
        return { x, y, k, o };
      }
      const w = stepW(CT.idx), o = { flip: face > 0 };
      if (!started || !face) { const t = Math.floor(at * 3); return { x: w.x, y: w.y, k: FRONT(t, Math.floor(at * 10) % 34 === 0), o: { dy: landT > 0 ? 1 : 0 } }; }
      if (landT > 0) o.dy = sq > 1.1 && landT > .05 ? 2 : 1;
      if (idleT > 2.6) return { x: w.x, y: w.y, k: FRONT(Math.floor(at * 3), Math.floor(at * 10) % 34 === 0), o: {} };
      o.badge = Math.round(Math.sin(idleT * 9) * Math.max(0, 2 - idleT * 2));
      return { x: w.x, y: w.y, k: SIDE(), o };
    }

    function draw() {
      const cp = charPose();
      /* 카메라: 캐릭터가 화면 가운데보다 조금 위 · 가로는 제한적으로 */
      const ty = state === 'FAIL' ? stepW(failAt).y : cp.y, tx = (state === 'FAIL' ? stepW(failAt).x : cp.x) * .3;
      camY += (ty - camY) * Math.min(1, frameDt * 12); camX += (tx - camX) * Math.min(1, frameDt * 6);
      const tot = N * DY, pr = Math.max(0, Math.min(1, camY / tot));
      /* 3겹 시차: 먼 배경 · 중간 배경 · 가까운 것(층 표지 · 효과) */
      g.drawImage(BG.far, Math.max(0, Math.min(20, 10 + camX * .05)), pr * (A.FH - HH / 2), W / 2, HH / 2, 0, 0, W, HH);
      if (BG.fx === 'night') for (const s of FX) if (Math.sin(at * 3 * s.s + s.p) > .6) R(g, (s.x * 1.3) % W, (s.y * .6) % 260, 2, 2, '#fff6c8');
      g.drawImage(BG.mid, Math.max(0, Math.min(20, 10 + camX * .15)), pr * (A.MH - HH / 2), W / 2, HH / 2, 0, 0, W, HH);
      if (BG.fx === 'siren') { const a = at * 2.4; g.save(); g.globalAlpha = .1 + .05 * Math.sin(at * 9); g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(560, 0); g.lineTo(560 + Math.cos(a) * 700, Math.abs(Math.sin(a)) * 700); g.lineTo(560 + Math.cos(a + .35) * 700, Math.abs(Math.sin(a + .35)) * 700); g.fill(); g.restore(); R(g, 552, 0, 16, 8, Math.sin(at * 9) > 0 ? '#ff9d2e' : '#a8561a'); }
      if (BG.fx === 'tube') { flick -= frameDt; if (flick < -2.6 && Math.random() < .02) flick = .08; if (flick > 0) { g.fillStyle = 'rgba(10,12,18,.16)'; g.fillRect(0, 0, W, HH); } }
      /* 층 표지(계단과 같은 속도) */
      g.save(); g.scale(2, 2);
      for (let i = 0; i <= N; i++) { if (i && P.steps[i].floor === P.steps[i - 1].floor) continue; const sy = FEET + i * DY - camY; if (sy < -60 || sy > HH + 30) continue;
        if (BG.stencil) A.floorSign(g, 236, (sy - 46) / 2, P.steps[i].floor, BG.sign, 1); else A.floorSign(g, 4, (sy - 34) / 2, P.steps[i].floor, BG.sign); }
      g.restore();
      /* 1층 지면(마지막 계단 높이부터 화면 아래까지) */
      const gY = FEET + N * DY - camY - 6;
      if (gY < HH) { const fx = (CX + xF * DX - camX) / 2, dx2 = (CX + doorX - camX) / 2; g.save(); g.scale(2, 2); A.ground(g, MAP.id, Math.round(gY / 2), W / 2, Math.ceil((HH - gY) / 2) + 1, [[fx - 36, fx + 36], [Math.min(dx2 - 14, dx2 - doorS * 24), Math.max(dx2 + 14, dx2 - doorS * 24)]]); g.restore(); }
      if (FEET - camY > -40) { g.fillStyle = '#fffdf8'; g.font = `bold 12px ${A.FNT}`; g.textAlign = 'center'; g.fillText('출발', CX - camX, FEET - camY + 34); }
      /* 계단 */
      for (let i = 0; i <= N; i++) {
        const w = stepW(i), sx = CX + w.x - camX, sy = FEET + w.y - camY; if (sy < -30 || sy > HH + 30) continue;
        const s = P.steps[i];
        if (i === N) { g.drawImage(A.blk('final', 3), 0, 0, 72, 6, Math.round(sx - 72), Math.round(sy - 6), 144, 12); g.fillStyle = '#2f5a3b'; g.font = `bold 11px ${A.FNT}`; g.textAlign = 'center'; g.fillText('1F 로비', sx, sy + 24);
          g.save(); g.scale(2, 2); A.door(g, Math.round((CX + doorX - camX - 28) / 2), Math.round((sy - 78) / 2), doorOpen, lit, -doorS); g.restore(); continue; }
        g.fillStyle = 'rgba(10,12,20,.22)'; g.fillRect(Math.round(sx - 22), Math.round(sy + 18), 46, 4);
        g.drawImage(A.blk(s.style), Math.round(sx - 24), Math.round(sy - 6), 48, 24);
        if (s.style === 'glow') { g.fillStyle = `rgba(125,255,176,${(.25 + .2 * Math.sin(at * 4 + i)).toFixed(2)})`; g.fillRect(Math.round(sx - 22), Math.round(sy + 2), 44, 2); }
        if (s.visited && i < landed) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(Math.round(sx - 24), Math.round(sy - 6), 48, 24); }
      }
""", r"""    /* ---------- 성공 · 실패 · 시간 초과(끝 장면은 실제 시계로 흐름) ---------- */
    let endAt = 0, endCard = null, bigArrow = null; const sinceEnd = () => (performance.now() - endAt) / 1000;
    const leftTxt = () => `1층까지 ${N - failAt}칸`;
    function startWin() {
      if (state !== 'PLAY') return; state = 'WIN'; wt = 0; endAt = performance.now(); c.pause(true); wrap.classList.add('sr-fin'); bub.classList.remove('on'); stEl.textContent = '1층 도착!'; stEl.className = 'sr-st'; fstEl.textContent = '수고했어요!';
      const sec = c.elapsed() / 1000; endCard = winCard(sec); last0 = { why: '', sec: +sec.toFixed(2) };
      c.after(360, () => { lit = true; snd('beep'); say('삑! 퇴근 등록', .7); });
      c.after(460, () => { snd('door'); const x = CX + doorX, y = FEET + stepW(N).y; FXL.flare(x, y - 50, 190, 'gold', .7); FXL.burst(x, y - 46, 26, { c: ['gold', 'white'], sp: 330, g: 40, life: .7 }); bossTo('angry'); });
      c.after(820, () => { snd('win'); say(pickL(LINES.win), 1.9); const y0 = FEET + stepW(N).y - 150; FXL.confetti(CX + camX - 190, y0 + 60, 34, 60, 240); FXL.confetti(CX + camX + 190, y0 + 60, 34, 60, 240); });
      for (let i = 0; i < 7; i++) c.after(840 + i * 250, () => { const fx = [90, 500, 250, 545, 160, 420, 70][i], cl = ['gold', 'pink', 'blue', 'green', 'orange', 'violet', 'gold'][i];
        if (OUTDOOR) { snd('boom'); FXL.firework(camX + fx, camY + 34 + (i * 37) % 62, cl); }
        else for (const s of [-1, 1]) for (let k = 0; k < 3; k++) c.after(k * 70, () => FXL.burst(CX + camX + s * 215, FEET + stepW(N).y - 4, 9, { c: [cl, 'gold', 'white'], ang: -1.57, spread: .22, sp: 460, g: 620, life: .85, drag: .5 })); });
      c.after(1500, () => FXL.confetti(CX + camX, FEET + stepW(N).y - 190, 40, 520, 60));
      c.after(2800, () => { leave('won'); c.win(); });
    }
    function startFail(d) {
      if (state !== 'PLAY') return; state = 'FAIL'; failKind = 'miss'; ft = 0; band = null; endAt = performance.now(); wrongD = d; failAt = landed; face = d; c.pause(true); wrap.classList.add('sr-fin'); bub.classList.remove('on');
      stEl.textContent = '헛디딤!'; stEl.className = 'sr-st warn'; snd('wrong');
      const w = stepW(failAt), x = CX + w.x + d * DX * .8, y = FEET + w.y, R8 = P.dirs[failAt] < 0 ? '왼쪽' : '오른쪽';
      endCard = failCard('발을 헛디뎠어요!', '허허, 그쪽은 허공이라네.', [['누른 쪽', d < 0 ? '왼쪽' : '오른쪽'], ['지금', floor + '층'], ['남은 계단', N - failAt + '칸']]);
      const why = `계단이 없는 쪽으로 발을 디뎠습니다.\n다음 계단은 ${R8}이었습니다. ${leftTxt()} 남았습니다.`; last0 = { why };
      const low = Math.min(1060, 460 + (GND = (170 + Math.sqrt(28900 + 4600 * (N - failAt) * DY)) / 2300) * 1000), gy = Math.min(HH - 150 + stepW(failAt).y, FEET + N * DY - 4);
      c.after(160, () => { edgeF = { t: 0, v: '200,20,24' }; shake = 7; FXL.flare(x, y - 4, 110, 'red', .5); FXL.ring(x, y - 4, 90, 'red', 9, .45); FXL.ring(x, y - 4, 54, 'white', 5, .3); FXL.burst(x, y - 4, 18, { c: ['red', 'gold', 'white'], sp: 260, life: .6 }); });
      c.after(460, () => { snd('fall'); for (let i = 0; i < 12; i++) FXL.put({ k: 'smoke', c: BG.dust, x: x + (Math.random() - .5) * 30, y: y + 2, vx: (Math.random() - .5) * 170, vy: -20 - Math.random() * 60, drag: 2.4, s: 9, life: .8, a: .85 }); FXL.burst(x, y - 60, 9, { k: 'star', c: ['gold', 'white'], sp: 190, g: 320, life: .9, s: 11 }); });
      c.after(620, () => { bigArrow = { t: 0 }; snd('point'); });
      c.after(low, () => { snd('thud'); shake = 9; for (let i = 0; i < 16; i++) FXL.put({ k: 'smoke', c: BG.dust, x: x + d * 40 + (Math.random() - .5) * 220, y: gy, vx: (Math.random() - .5) * 190, vy: -60 - Math.random() * 90, drag: 1.6, s: 14, life: .9, a: .8 }); });
      c.after(980, drawCam); c.after(2700, () => { leave('fail'); c.fail(why); });
    }
    /* 시간 초과: 공통 처리 바로 앞(50ms 안)에서 잡아 남은 층수를 보여 준 뒤 끝냄 — 마지막 칸에 이미 발을 뻗었으면 건드리지 않음 */
    function startLate() {
      if (state !== 'PLAY') return; state = 'FAIL'; failKind = 'late'; ft = 0; band = null; endAt = performance.now(); failAt = CT.idx; c.pause(true); wrap.classList.add('sr-fin'); bub.classList.remove('on'); tmEl.textContent = '0.0'; tbar.firstChild.style.transform = 'scaleX(0)';
      stEl.textContent = '시간 초과'; stEl.className = 'sr-st warn'; snd('late'); shake = 8; edgeF = { t: 0, v: '200,20,24' };
      const fl = P.steps[failAt].floor; endCard = failCard('퇴근 시간이 끝났어요!', '자네, 오늘은 야근이군.', [['지금', fl + '층'], ['남은 층', fl - 1 + '층'], ['남은 계단', N - failAt + '칸']]);
      const why = `시간 안에 1층까지 내려가지 못했습니다.\n지금 ${fl}층, ${leftTxt()} 남았습니다.`; last0 = { why };
      c.after(420, () => say('아직 ' + fl + '층인데…', 2)); c.after(520, () => { bigArrow = { t: 0 }; }); c.after(620, drawCam); c.after(2600, () => { leave('fail'); c.fail(why); });
    }
    let last0 = {}; const leave = s => { window.__stairsLast = Object.assign({ st: s, map: MAP.id, wx: WXK, char: ME.name, t: +at.toFixed(2), landed, kind: failKind }, last0); };

    /* ---------- v12.3 효과 재료(한 번만 구움) ---------- */
    let lastStep = 0, pace = 0, bestV = 0, band = null, comboLb = null, edgeF = null, shake = 0, heartT = 0, warm = 0, flash = 0, boltT = 3 + Math.random() * 3, spk = 0;
    const flames = [], waves = [], stamps = [performance.now()], pressAt = [], litF = {}, tail = [], ghost = [];
    const OUTDOOR = MAP.id !== 'M03' && MAP.id !== 'M05', WXK = TST && TST.wx || { M01: 'petal', M02: Math.random() < .5 ? 'rain' : 'snow', M03: 'mote', M04: 'leaf', M05: 'drip' }[MAP.id];
    const T = (q, s, x, y, px, col, al) => { q.font = `bold ${px}px ${A.FNT}`; q.textAlign = al || 'center'; q.textBaseline = 'middle'; q.fillStyle = col; q.fillText(s, x, y); };
    const box = (q, x, y, w, hh, r, fill, line, lw) => { q.beginPath(); q.roundRect(x, y, w, hh, r); if (fill) { q.fillStyle = fill; q.fill(); } if (line) { q.strokeStyle = line; q.lineWidth = lw || 2; q.stroke(); } };
    /* 층 판: 글자를 판 한가운데에(잘리지 않게 새로 그림). 지나온 층은 금빛 */
    const PLT = {}, plate = (f, on) => PLT[f + (on ? 'g' : '')] || (PLT[f + (on ? 'g' : '')] = (() => { const [k, q] = FXL.mk(60, 32), S2 = on ? ['#ffe07a', '#4a2f00', '#b9801a'] : BG.sign; box(q, 5, 5, 52, 24, 4, 'rgba(8,10,18,.4)'); box(q, 3, 2, 52, 24, 4, S2[0], S2[2], 2.5); q.globalAlpha = .35; box(q, 5.5, 4, 47, 6, 3, '#ffffff'); q.globalAlpha = 1; for (const x of [8, 50]) { q.fillStyle = S2[2]; q.beginPath(); q.arc(x, 14, 1.6, 0, 7); q.fill(); } T(q, f + 'F', 29, 14.5, 15, S2[1]); return k; })());
    const BNDBG = (() => { const [k, q] = FXL.mk(560, 34), gr = q.createLinearGradient(0, 0, 560, 0); gr.addColorStop(0, 'rgba(255,206,90,.85)'); gr.addColorStop(.5, 'rgba(255,214,120,.4)'); gr.addColorStop(1, 'rgba(255,206,90,.85)'); q.fillStyle = gr; q.fillRect(0, 5, 560, 24); q.fillStyle = 'rgba(255,250,225,.95)'; q.fillRect(0, 5, 560, 2); q.fillRect(0, 27, 560, 2); return k; })();
    const BND = {}, bandCv = f => BND[f] || (BND[f] = (() => { const [k, q] = FXL.mk(140, 34); q.font = "900 21px 'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 5; q.strokeStyle = '#3a2200'; q.strokeText(f + '층 통과', 70, 17.5); q.fillStyle = '#fff3b8'; q.fillText(f + '층 통과', 70, 17.5); return k; })());   /* 도트 글꼴은 '통'이 '동'처럼 보여 기본 글꼴로 */
    const comboCv = (n, s, lv) => { const [k, q] = FXL.mk(340, 58); FXL.label(q, n + ' COMBO', 170, 12, 14, '#ffffff', 4); FXL.label(q, s, 170, 38, 27, ['#dff4ff', '#ffb26b', '#ffe27a'][lv], 7); return k; };
    /* 직원: 사용자 전신 그림 그대로(윗몸 · 두 다리 조각, 다리만 위아래 정수 칸 이동 · 늘이기와 회전 없음) */
    const HP = 184, BODY = []; staffParts(ME.id, HP, p => { const X = 130, Y = HP + 12; for (const [l, r, u] of [[0, 0, 0], [-14, 0, 0], [0, -14, 0], [0, 0, 4], [-7, 0, 0], [0, -7, 0]]) { const m = tint => { const k = document.createElement('canvas'); k.width = 260; k.height = HP + 20; const q = k.getContext('2d'); q.drawImage(p.l.c, X + p.l.x, Y + p.l.y + l); q.drawImage(p.r.c, X + p.r.x, Y + p.r.y + r); q.drawImage(p.u.c, X + p.u.x, Y + p.u.y + u); if (tint) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = tint; q.fillRect(0, 0, 260, HP + 20); } return k; }; BODY.push([m(''), m('rgba(255,140,50,.7)'), m('rgba(255,216,90,.8)')]); } });
    const me = (k, x, y, a, tn) => { if (!BODY.length) return; if (a != null) g.globalAlpha = a; g.drawImage(BODY[k][tn || 0], Math.round(x * 2) / 2 - 65, Math.round(y * 2) / 2 - (HP + 12) / 2 + 1, 130, (HP + 20) / 2); g.globalAlpha = 1; };
    /* 빛줄기(회전등) · 세로 속도 줄 · 불꽃 · 나뭇잎 · 눈 · 가까운 난간 */
    const beamCv = v => { const [k, q] = FXL.mk(640, 230, 1), gr = q.createRadialGradient(0, 115, 10, 0, 115, 620); gr.addColorStop(0, `rgba(${v},.9)`); gr.addColorStop(.4, `rgba(${v},.34)`); gr.addColorStop(1, `rgba(${v},0)`); q.fillStyle = gr; for (const w of [112, 84, 56]) { q.globalAlpha = .34; q.beginPath(); q.moveTo(0, 115); q.lineTo(640, 115 - w); q.lineTo(640, 115 + w); q.fill(); } return k; };
    const BEAM = { red: beamCv('255,60,40'), amber: beamCv('255,170,60'), green: beamCv('90,255,150') };
    const [VST, vq] = FXL.mk(4, 64); { const gr = vq.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); vq.fillStyle = gr; vq.beginPath(); vq.ellipse(2, 32, 1.6, 32, 0, 0, 7); vq.fill(); }
    const WAV = LVC.map(v => { const [k, q] = FXL.mk(144, 38); q.strokeStyle = `rgba(${FXL.RGB[v]},.35)`; q.lineWidth = 6; q.beginPath(); q.ellipse(72, 19, 67, 15, 0, 0, 7); q.stroke(); q.strokeStyle = `rgba(${FXL.RGB[v]},1)`; q.lineWidth = 2.4; q.stroke(); return k; });
    const FLM = ['255,120,40', '255,196,60'].map(v => { const [k, q] = FXL.mk(20, 30); for (const [w, hh, col] of [[8.5, 27, `rgba(${v},.95)`], [5.5, 19, '#ffd95a'], [3, 11, '#fffbe0']]) { q.fillStyle = col; q.beginPath(); q.moveTo(10, 29 - hh); q.bezierCurveTo(10 + w * .4, 29 - hh * .6, 10 + w, 29 - hh * .45, 10 + w * .8, 29 - hh * .2); q.quadraticCurveTo(10 + w * .4, 29.5, 10, 29.5); q.quadraticCurveTo(10 - w * .4, 29.5, 10 - w * .8, 29 - hh * .2); q.bezierCurveTo(10 - w, 29 - hh * .45, 10 - w * .4, 29 - hh * .55, 10, 29 - hh); q.fill(); } return k; });
    const LFC = ['#e8743a', '#f2b23c', '#c9482e'].map(v => { const [k, q] = FXL.mk(16, 10); q.fillStyle = v; q.beginPath(); q.moveTo(0, 5); q.quadraticCurveTo(7, -3, 15, 5); q.quadraticCurveTo(7, 13, 0, 5); q.fill(); q.strokeStyle = 'rgba(90,30,10,.6)'; q.lineWidth = 1; q.beginPath(); q.moveTo(1, 5); q.lineTo(15, 5); q.stroke(); return k; });
    const RC = { M01: ['#6f7c8c', '#aab6c4'], M02: ['#26305c', '#4a5a94'], M03: ['#4b4f58', '#8c919b'], M04: ['#5b3f4f', '#9a6f74'], M05: ['#4f535b', '#f2c230'] }[MAP.id], NEAR = [0, 1].map(s => { const [k, q] = A.mk(30, 104), X = s ? 20 : 4; R(q, X, 0, 6, 104, '#14182a'); R(q, X + 1, 0, 4, 104, RC[0]); R(q, X + 1, 0, 1, 104, RC[1]); for (const y of [14, 66]) { R(q, X - 2, y, 10, 7, '#14182a'); R(q, X - 1, y + 1, 8, 5, RC[0]); R(q, X - 1, y + 1, 8, 1, RC[1]); R(q, s ? 0 : 11, y + 3, s ? 18 : 19, 2, RC[0]); R(q, s ? 0 : 11, y + 3, s ? 18 : 19, 1, RC[1]); } return k; });
    /* 날씨 알갱이(화면 좌표, 계단 뒤) */
    const WP = Array.from({ length: { rain: 48, snow: 32, petal: 18, leaf: 14, mote: 14, drip: 8 }[WXK] }, (_, i) => ({ x: (i * 97.3) % W, y: (i * 61.7) % HH, s: .6 + (i % 5) * .2, p: i * .7 }));

    /* 지부장실 화면(오른쪽 네모 창) · 끝 카드 속 네모 창 */
    const BIMG = {}; let bossF = ''; const bossTo = f => { if (f === bossF) return; bossF = f; drawCam(); };
    for (const f of ['idle', 'sus', 'shock', 'smug', 'angry']) { const im = BIMG[f] = new Image(); im.onload = () => { if (bossF === f) drawCam(); }; im.src = BOSS_FACE[f] || BOSS_FACE.idle; }
    const bossWin = (q, f, x, y, w, hh, s) => { const im = BIMG[f], gr = q.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#5a6f9e'); gr.addColorStop(1, '#2c3a63'); q.fillStyle = gr; q.fillRect(x, y, w, hh); q.fillStyle = 'rgba(255,255,255,.10)'; for (let i = 0; i < 4; i++) q.fillRect(x + 6 + i * (w / 4), y, w / 4 - 9, hh * .5); if (im && im.complete && im.naturalWidth) { q.save(); q.beginPath(); q.rect(x, y, w, hh); q.clip(); q.imageSmoothingEnabled = true; q.drawImage(im, x + (w - s) / 2, y + hh - s, s, s); q.restore(); } };
    function drawCam() { const q = camCv.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, 98, 104); box(q, 0, 0, 98, 104, 4, '#11172a'); T(q, '지부장실', 49, 10, 11, '#9fd0ff'); if (state === 'FAIL') { R(q, 5, 19, 88, 80, '#1b2546'); for (let i = 0; i < 130; i++) R(q, 6 + (i * 37) % 84, 20 + (i * 53) % 77, 3, 1.5, i % 3 ? 'rgba(160,180,230,.22)' : 'rgba(220,230,255,.3)'); FXL.label(q, '호출 중', 49, 58, 16, '#ff8a78', 5); } else bossWin(q, bossF, 5, 19, 88, 80, 84); q.fillStyle = 'rgba(6,10,24,.16)'; for (let y = 20; y < 99; y += 3) q.fillRect(5, y, 88, 1); q.strokeStyle = '#3d4d7c'; q.lineWidth = 2; q.strokeRect(5, 19, 88, 80); }
    const failCard = (title, line, rows) => { const [k, q] = FXL.mk(576, 150); box(q, 5, 6, 568, 142, 8, 'rgba(0,0,0,.45)'); box(q, 2, 2, 568, 142, 8, '#1a1f36', '#ff6a55', 3); box(q, 8, 8, 556, 130, 5, null, 'rgba(255,255,255,.14)', 1.5);
      box(q, 16, 15, 116, 116, 3, '#0c1020', '#ffd54a', 3); bossWin(q, 'smug', 19, 18, 110, 110, 108);
      FXL.label(q, title, 354, 32, 25, '#ff9a86', 7); T(q, `지부장: “${line}”`, 354, 58, 13, '#dfe7ff'); rows.forEach((r, i) => { const x = 146 + i * 140; box(q, x, 72, 134, 32, 4, '#0f1428', '#3d4d7c', 1.5); T(q, r[0], x + 8, 88.5, 12, '#a9b8e0', 'left'); T(q, r[1], x + 126, 88.5, 17, '#ffe27a', 'right'); });
      const pw = 414 / N; for (let i = 0; i < N; i++) { q.fillStyle = i < failAt ? '#5fd07f' : i === failAt ? '#ff5a48' : '#3a4266'; q.fillRect(146 + i * pw, 114, pw - 2.5, 13); } return k; };
    const winCard = sec => { const [k, q] = FXL.mk(420, 158); FXL.label(q, '퇴근 성공!', 210, 25, 36, '#8affa0', 9); box(q, 5, 55, 412, 100, 8, 'rgba(0,0,0,.4)'); box(q, 2, 51, 412, 100, 8, '#1b2446', '#ffd54a', 3); box(q, 8, 57, 400, 88, 5, null, 'rgba(255,255,255,.16)', 1.5);
      [['걸린 시간', sec.toFixed(1), '초', '#7fe0ff'], ['최고 콤보', String(combo), '칸', '#ffe27a'], ['최고 속도', bestV.toFixed(1), '칸/초', '#ffb27a']].forEach((r, i) => { const x = 76 + i * 132; if (i) { q.fillStyle = 'rgba(255,255,255,.18)'; q.fillRect(x - 66, 66, 2, 70); } T(q, r[0], x, 74, 13, '#c3cff2'); q.font = `bold 30px ${A.FNT}`; const w1 = q.measureText(r[1]).width; q.font = `bold 13px ${A.FNT}`; const w2 = q.measureText(r[2]).width, x0 = x - (w1 + w2 + 4) / 2; T(q, r[1], x0, 106, 30, r[3], 'left'); T(q, r[2], x0 + w1 + 4, 112, 13, '#dfe7ff', 'left'); }); return k; };
    bossTo('idle'); const PRE = []; for (let f = 11; f > 1; f--) { PRE.push(() => { plate(f); plate(f, 1); }, () => bandCv(f)); }

    /* 1층 비상문(직원보다 큰 두 짝 문): 열리면 바깥 불빛이 보임 */
    const [OUTV, oq] = FXL.mk(72, 94); { const gr = oq.createLinearGradient(0, 0, 0, 94), day = MAP.id === 'M01', C2 = day ? ['#8fd0ff', '#fff3cf'] : MAP.id === 'M04' ? ['#ff9d6a', '#ffe9ae'] : ['#22346e', '#ffcf86']; gr.addColorStop(0, C2[0]); gr.addColorStop(.62, C2[1]); gr.addColorStop(.63, '#d8c6a0'); gr.addColorStop(1, '#fff3d0'); oq.fillStyle = gr; oq.fillRect(0, 0, 72, 94); oq.fillStyle = day ? 'rgba(80,120,170,.55)' : 'rgba(30,26,58,.8)'; [[0, 30, 14], [15, 20, 12], [28, 38, 13], [42, 14, 13], [56, 28, 16]].forEach(b => oq.fillRect(b[0], b[1], b[2], 59 - b[1])); oq.fillStyle = '#ffe9a0'; for (let i = 0; i < 22; i++) oq.fillRect(2 + (i * 13) % 68, 34 + (i * 7) % 22, 2, 3); }
    const drawDoor = (g, x, y) => { const o = doorOpen, tx = x - doorS * 58, L2 = x - 36, w = 36 * (1 - o * .8), sk = o * 9; x = Math.round(x);
      R(g, x - 45, y - 116, 90, 116, '#14301f'); R(g, x - 43, y - 114, 86, 114, '#3a7550'); R(g, x - 43, y - 114, 86, 2, '#6fb98a'); R(g, x - 38, y - 96, 76, 96, '#10241a'); g.drawImage(OUTV, x - 36, y - 94, 72, 94);
      if (o > .02) { g.globalAlpha = o * .55; g.fillStyle = '#fff6d6'; g.fillRect(x - 36, y - 94, 72, 94); g.globalAlpha = 1; }
      for (const s of [-1, 1]) { const hx = x + s * 36, ex = hx - s * w; g.fillStyle = '#9fb8aa'; g.strokeStyle = '#20372a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx, y - 94); g.lineTo(ex, y - 94 + sk); g.lineTo(ex, y + sk * .3); g.lineTo(hx, y); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d7f0e2'; g.fillRect(Math.min(hx - s * w * .25, ex + s * w * .2), y - 78 + sk * .5, w * .55, 26); g.fillStyle = '#4a5a50'; g.fillRect(Math.min(ex + s * w * .12, ex + s * w * .8), y - 42, w * .68, 4); }
      R(g, x - 40, y - 113, 80, 17, '#0e5f2c'); R(g, x - 39, y - 112, 78, 15, '#17a34a'); g.save(); g.translate(x - 35, y - 109); A.exitPic(g, 0, 0, 1.1); g.restore(); g.drawImage(WX, x - 29, y - 114, 80, 20);
      R(g, tx - 2, y - 34, 4, 34, '#4a4f58'); R(g, tx - 7, y - 3, 14, 3, '#30343c'); R(g, tx - 7, y - 54, 14, 22, '#232833'); R(g, tx - 5, y - 52, 10, 9, lit ? '#1d6b3c' : '#1c3a5a'); R(g, tx - 2, y - 40, 4, 4, lit ? '#3dff7a' : '#ff4d4d'); };

    /* 먼 배경 사본: 햇살 · 노을빛을 한 번만 구움. 닫힌 문 · 늘 보이는 글자도 구워 둠 */
    const FAR = BG.stencil || MAP.id === 'M05' ? null : (() => { const [k, q] = A.mk(A.FW, A.FH); q.drawImage(BG.far, 0, 0); if (WXK === 'petal') { FXL.rays(q, 37, 27, 150, 'white', .5, .2); FXL.rays(q, 37, 27, 90, 'white', .5, .46); } if (WXK === 'leaf') { q.globalCompositeOperation = 'lighter'; FXL.spr(q, 'glow', 'orange', 250, 214, 120, .5); } return k; })();
    const word = (s, px, col) => { const [k, q] = FXL.mk(80, 20); T(q, s, 40, 10, px, col); return k; }, W12 = word('출발', 12, '#fffdf8'), W1 = word('1F 로비', 12, '#ffffff'), WX = word('1F 비상구', 11, '#f2fff6'); let DOORC = null;

    /* ---------- 그리기 ---------- */
    const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, clamp1 = v => Math.max(0, Math.min(1, v));
    const sink = i => { const u = (at - (pressAt[i] == null ? -9 : pressAt[i])) / .17; return u >= 0 && u < 1 ? Math.round(Math.sin(u * Math.PI) * 6) / 2 : 0; };
    /* 캐릭터 위치 · 그림(데이터 상태에서 계산): k = 0 서기 · 1/2 왼발/오른발 들기 · 3 착지 · 4/5 걷기 */
    let GND = 9;   /* 떨어져 1층 지면에 닿기까지 걸리는 시간(초) */
    function charPose() {
      if (state === 'FAIL') { const w = stepW(failAt); if (failKind === 'late') return { x: w.x, y: w.y, k: 0 };
        const lean = clamp1(ft / .16), x = w.x + wrongD * DX * .8 * lean, y = w.y - 7 * Math.sin(lean * Math.PI), k = wrongD < 0 ? 1 : 2; if (ft < .46) return { x, y, k };
        const u = Math.min(ft - .46, GND); return { x: x + wrongD * 230 * Math.min(u, .4), y: Math.min(N * DY, y - 170 * u + 1150 * u * u), k: ft - .46 >= GND ? 0 : Math.floor(at * 14) % 2 ? 1 : 2, fall: 1, gnd: ft - .46 >= GND }; }
      if (state === 'WIN') { const w = stepW(N), u = clamp1(wt / .34); doorOpen = 1 - Math.pow(1 - clamp1((wt - .46) / .42), 3); return { x: w.x + (stopX - w.x) * u, y: w.y, k: u < 1 ? 4 + Math.floor(at * 15) % 2 : 0 }; }
      if (CT.moving) { const p = Math.min(1, CT.mt / CT.md), a = stepW(CT.from), b = stepW(CT.idx), lg = CT.idx % 2 ? 1 : 2;
        if (p < .12) return { x: a.x, y: a.y, k: 3 }; if (p >= .92) return { x: b.x, y: b.y, k: 3 };
        const u = (p - .12) / .8; return { x: a.x + (b.x - a.x) * ease(u), y: a.y + (b.y - a.y) * u - 9 * ME.hop * Math.sin(u * Math.PI), k: lg, air: 1 }; }
      const w = stepW(CT.idx); return { x: w.x, y: w.y + sink(CT.idx), k: landT > .03 ? 3 : 0 };
    }

    /* 배경별 날씨 · 빛(계단 뒤) */
    function weather(dt) {
      if (WXK === 'petal' || WXK === 'leaf') { const lf = WXK === 'leaf'; for (const s of WP) { s.y += dt * (lf ? 46 : 34) * s.s; s.x -= dt * (lf ? 38 : 22) * s.s; if (s.y > HH + 8) s.y -= HH + 16; if (s.x < -10) s.x += W + 20; const x = s.x + Math.sin(at * 1.6 + s.p) * 12; if (lf) { g.save(); g.translate(x, s.y); g.rotate(Math.sin(at * 2 * s.s + s.p) * 1.2 + s.p); g.drawImage(LFC[Math.floor(s.p * 1.43) % 3], -7 * s.s, -4.5 * s.s, 14 * s.s, 9 * s.s); g.restore(); } else { R(g, x, s.y, 4 * s.s + 1, 3 * s.s, '#f7b6cf'); R(g, x + 1, s.y + 3 * s.s, 2, 1.5, '#e889ad'); } } }
      else if (WXK === 'rain') { g.strokeStyle = 'rgba(170,205,255,.55)'; g.lineWidth = 1.3; g.beginPath(); for (const s of WP) { s.y += dt * 620 * s.s; s.x -= dt * 110 * s.s; if (s.y > HH) { s.y -= HH + 30; s.x = (s.x * 1.7 + 131) % W; } if (s.x < 0) s.x += W; g.moveTo(s.x, s.y); g.lineTo(s.x - 3.4 * s.s, s.y + 19 * s.s); } g.stroke(); }
      else if (WXK === 'snow') { g.fillStyle = '#f4f9ff'; for (const s of WP) { s.y += dt * 44 * s.s; if (s.y > HH + 5) s.y -= HH + 10; const x = s.x + Math.sin(at * .9 + s.p) * 16, r = 1.4 + s.s * 1.5; g.globalAlpha = .5 + s.s * .35; g.fillRect(x - r, s.y - r * .5, r * 2, r); g.fillRect(x - r * .5, s.y - r, r, r * 2); } g.globalAlpha = 1; }
      else if (WXK === 'mote') { for (const s of WP) { s.y -= dt * 11 * s.s; if (s.y < -8) s.y += HH + 16; FXL.spr(g, 'glow', 'ice', s.x + Math.sin(at * .7 + s.p) * 14, s.y, 5 * s.s, .28 + .2 * Math.sin(at * 2 + s.p)); } }
      else for (const s of WP) { s.y += dt * (300 + s.y * 1.4) * s.s; if (s.y > HH) { s.y = -90 * s.s; s.x = (s.x * 1.7 + 131) % W; } R(g, s.x, s.y, 2, 11 * s.s, 'rgba(190,225,255,.7)'); }
    }
    const spin = (v, x, y, a, al, sc) => { if (Math.sin(a) < -.2) return; g.save();   /* 천장 위를 비출 때는 그리지 않음 */
      g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(a); g.globalAlpha = al; g.drawImage(BEAM[v], 0, -115 * sc, 640, 230 * sc); g.restore(); };

    function draw() {
      const dt = state === 'FAIL' && failKind === 'miss' && ft > .16 && ft < .46 ? 0 : frameDt;   /* 헛디딘 순간 정지 */
      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;
      const cp = charPose(), play1 = state === 'PLAY', lv = lvOf(combo);
      /* 카메라: 캐릭터가 화면 가운데보다 조금 위 · 가로는 제한적으로 */
      const ty = state === 'FAIL' ? stepW(failAt).y : state === 'WIN' ? cp.y - 88 : cp.y - sink(CT.idx) * (CT.moving ? 0 : 1), tx = (state === 'FAIL' ? stepW(failAt).x : cp.x) * .3;
      camY += (ty - camY) * Math.min(1, frameDt * (state === 'WIN' ? 7 : 12)); camX += (tx - camX) * Math.min(1, frameDt * 6);
      const tot = N * DY, pr = Math.max(0, Math.min(1, camY / tot)), rem = (c.limit - c.elapsed()) / 1000;
      /* 4겹 시차: 먼 배경 · 중간 배경 · 난간 · 가까운 것(층 표지 · 효과) */
      if (FAR) g.drawImage(FAR, Math.max(0, Math.min(20, 10 + camX * .05)), pr * (A.FH - HH / 2), W / 2, HH / 2, 0, 0, W, HH);
      if (flash > 0) { flash -= dt; g.fillStyle = `rgba(205,220,255,${(Math.max(0, flash) * 1.5 * (Math.floor(flash * 22) % 2 ? 1 : .5)).toFixed(2)})`; g.fillRect(0, 0, W, HH); }
      if (BG.fx === 'night') for (const s of WP) if (Math.sin(at * 3 * s.s + s.p) > .6) R(g, (s.p * 91) % W, (s.p * 53) % 260, 2, 2, '#fff6c8');
      g.drawImage(BG.mid, Math.max(0, Math.min(20, 10 + camX * .15)), pr * (A.MH - HH / 2), W / 2, HH / 2, 0, 0, W, HH);
      if (WXK === 'rain' && play1) { boltT -= dt; if (boltT < 0) { boltT = 4 + Math.random() * 4; if (!RM) flash = .34; snd('thunder'); } }
      if (BG.fx === 'tube') { flick -= dt; if (flick < -2.6 && Math.random() < .02) flick = .08; if (flick > 0) { g.fillStyle = 'rgba(10,12,18,.16)'; g.fillRect(0, 0, W, HH); } }
      /* 회전등: 계단실은 초록 비상등, 주차장은 노란 등 — 시간이 얼마 안 남으면 어디서나 붉은 비상등 */
      const low = play1 && rem <= 4 || failKind === 'late'; warm += ((low ? 1 : 0) - warm) * Math.min(1, frameDt * 5);
      if (BG.fx === 'siren' || BG.fx === 'tube') spin(BG.fx === 'siren' ? 'amber' : 'green', 560, 6, at * 2.2, .42 * (1 - warm), 1);
      if (warm > .02) { const a = at * (RM ? 1.2 : 5.4); spin('red', 560, 6, a, .6 * warm, 1.1); spin('red', 560, 6, a + Math.PI, .6 * warm, 1.1); }
      for (let i = 0; i < 2; i++) { const o = ((camY * .62) % 208 + 208) % 208; for (let y = -o; y < HH; y += 208) g.drawImage(NEAR[i], i ? W - 60 : 0, y, 60, 208); }
      weather(dt);
      { const on = low, amb = BG.fx === 'siren' ? '#ff9d2e' : BG.fx === 'tube' ? '#4fe08a' : '#7a3a3a'; R(g, 548, 0, 24, 5, '#1b2030'); R(g, 551, 5, 18, 10, on ? RM || Math.sin(at * 11) > 0 ? '#ff5a48' : '#b3261c' : amb); R(g, 553, 7, 5, 4, 'rgba(255,255,255,.6)'); if (on || BG.fx === 'siren' || BG.fx === 'tube') { FXL.spr(g, 'glow', on ? 'red' : BG.fx === 'siren' ? 'orange' : 'green', 560, 10, 34, .8); } }
      /* 속도 줄(빠르게 이어 누를 때 양옆만) */
      const sp = play1 && !RM ? clamp1((pace - 2.2) / 5) : 0; if (sp > .03) { spk += dt * (500 + pace * 120); g.globalAlpha = sp * .75; for (let i = 0; i < 10; i++) { const x = i % 2 ? 602 - 8 - (i * 23) % 108 : 6 + (i * 29) % 104, y = ((i * 137 - spk * (.8 + (i % 3) * .2)) % 520 + 520) % 520 - 80; g.drawImage(VST, x, y, 3, 60 + sp * 46); } g.globalAlpha = 1; }
      /* 층을 지날 때의 띠(계단 · 직원 뒤) */
      if (shake > .2 && !RM) { camX += (Math.random() - .5) * shake; camY += (Math.random() - .5) * shake; shake *= Math.exp(-frameDt * 9); }
      if (band) { band.t += dt; const u = band.t / .8; if (u >= 1) band = null; else { const y = FEET + band.y - camY - 32, e = 1 - Math.pow(1 - Math.min(1, u * 4), 2); g.globalAlpha = Math.min(1, (1 - u) * 2.2) * .8; g.imageSmoothingEnabled = true; g.drawImage(BNDBG, 0, 0, 1120 * e, 68, 20, y, 560 * e, 34); const v = u - (band.x > 300 ? .15 : 0), z = v < .14 ? 1.3 - v / .14 * .3 : 1; if (v >= 0) { g.globalAlpha = Math.min(1, (1 - u) * 3); g.drawImage(band.k, band.x - 70 * z, y + 17 - 17 * z, 140 * z, 34 * z); } g.imageSmoothingEnabled = false; g.globalAlpha = 1; } }
      /* 1층 지면(마지막 계단 높이부터 화면 아래까지) */
      const gY = FEET + N * DY - camY - 6;
      if (gY < HH) { const fx = (CX + xF * DX - camX) / 2, dx2 = (CX + doorX - camX) / 2; g.save(); g.scale(2, 2); A.ground(g, MAP.id, Math.round(gY / 2), W / 2, Math.ceil((HH - gY) / 2) + 1, [[fx - 36, fx + 36], [Math.min(dx2 - 24, dx2 - doorS * 34), Math.max(dx2 + 24, dx2 - doorS * 34)]]); g.restore(); }
      /* 1층 비상문(계단보다 뒤에 그려 내려갈 길을 가리지 않음) */
      if (gY < HH + 130) { const x = CX + doorX - camX, y = Math.round(gY); if (doorOpen > .02) FXL.rays(g, x, y - 46, 270, 'gold', doorOpen * .62, at * .3); if (doorOpen > 0 || lit) drawDoor(g, x, y); else { if (!DOORC) { const [k, q] = FXL.mk(160, 124); q.imageSmoothingEnabled = false; drawDoor(q, 80, 120); DOORC = k; } g.drawImage(DOORC, Math.round(x) - 80, y - 120, 160, 124); } if (doorOpen > .02) { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', x, y - 42, 104, doorOpen * .55); g.globalCompositeOperation = 'source-over'; } }
      /* 층 표지(계단과 같은 속도) */
      for (let i = 0; i <= N; i++) { if (i && P.steps[i].floor === P.steps[i - 1].floor) continue; const sy = Math.round(FEET + i * DY - camY); if (sy < -60 || sy > HH + 40) continue; const f = P.steps[i].floor, t0 = litF[f], u = t0 == null ? 9 : at - t0;
        if (u < .5) FXL.spr(g, 'glow', 'gold', 34, sy - 20, 52, 1 - u * 2);
        g.drawImage(plate(f, t0 != null), 5, sy - 34 - (u < .2 ? Math.round(Math.sin(u / .2 * Math.PI) * 5) : 0), 60, 32); }
      if (FEET - camY > -40) g.drawImage(W12, CX - camX - 40, FEET - camY + 19, 80, 20);
      /* 계단 */
      for (let i = Math.max(0, Math.floor((camY - FEET - 30) / DY)); i <= N; i++) {
        const w = stepW(i), sx = CX + w.x - camX, sy = FEET + w.y - camY + (i < N ? sink(i) : 0); if (sy < -30 || sy > HH + 30) continue;
        const s = P.steps[i];
        if (i === N) { g.drawImage(A.blk('final', 3), 0, 0, 72, 6, Math.round(sx - 72), Math.round(sy - 6), 144, 12); if (state === 'PLAY') g.drawImage(W1, sx - 40, sy + 10, 80, 20); continue; }
        if (state === 'WIN') { const a = 1 - clamp1((wt - .28) / .3); if (!a) continue; g.globalAlpha = a; }
        const dn = sy - (FEET + w.y - camY); g.fillStyle = 'rgba(10,12,20,.22)'; g.fillRect(Math.round(sx - 22), Math.round(sy + 18 - dn), 46, 4);
        g.drawImage(A.blk(s.style), Math.round(sx - 24), Math.round(sy - 6), 48, 24);
        if (WXK === 'snow' && !s.visited) { R(g, Math.round(sx - 23), Math.round(sy - 8), 46, 4, '#f6fbff'); R(g, Math.round(sx - 19), Math.round(sy - 4), 12, 2, '#e3eefb'); R(g, Math.round(sx + 5), Math.round(sy - 4), 9, 2, '#e3eefb'); }
        if (s.style === 'glow') { g.fillStyle = `rgba(125,255,176,${(.25 + .2 * Math.sin(at * 4 + i)).toFixed(2)})`; g.fillRect(Math.round(sx - 22), Math.round(sy + 2), 44, 2); }
        if (s.visited && i < landed) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(Math.round(sx - 24), Math.round(sy - 6), 48, 24); }
        const pu = pressAt[i] == null ? 9 : (at - pressAt[i]) / .8; if (pu < 1) { g.fillStyle = `rgba(${FXL.RGB[LVC[lvOf(i)]]},${((1 - pu) * .8).toFixed(2)})`; g.fillRect(Math.round(sx - 23), Math.round(sy - 5), 46, 4); if (pu < .4) { const x = pu / .4; g.fillStyle = `rgba(255,255,255,${(1 - x).toFixed(2)})`; g.fillRect(Math.round(sx - 23 * x), Math.round(sy - 5), Math.round(46 * x), 3); } }
        g.globalAlpha = 1;
      }
      /* 디딤판에서 퍼지는 빛 물결 */
      g.imageSmoothingEnabled = true; for (let i = waves.length - 1; i >= 0; i--) { const q = waves[i]; q.t += dt; const u = q.t / .42; if (u >= 1) { waves.splice(i, 1); continue; } const e = 1 - (1 - u) * (1 - u); const w = 24 + 48 * e, hh = 6 + 12 * e; g.globalAlpha = 1 - u; g.drawImage(WAV[q.c], q.x - camX - w, q.y - camY - 1 - hh, w * 2, hh * 2); } g.globalAlpha = 1; g.imageSmoothingEnabled = false;
      /* 불꽃 발자국 */
      g.imageSmoothingEnabled = true; for (let i = flames.length - 1; i >= 0; i--) { const q = flames[i]; q.t += dt; const u = q.t / .95; if (u >= 1) { flames.splice(i, 1); continue; } for (let k = 0; k < 2; k++) { const hh = (25 - k * 6) * (1 - u * .75) * (.86 + .14 * Math.sin(at * 23 + k * 2 + i)); g.globalAlpha = Math.min(1, (1 - u) * 1.8); g.drawImage(FLM[q.lv - 1], q.x - camX - 17 + k * 17, q.y - camY - 3 - hh, 14, hh); } } g.globalAlpha = 1; g.imageSmoothingEnabled = false;
"""),
(r"""      /* 잔상 · 속도선 · 캐릭터 */
      const sx = CX + cp.x - camX, sy = FEET + cp.y - camY; charScr = { x: sx, y: sy };
      const rush = state === 'PLAY' && CT.moving && (combo >= 10 || ME.dash);
      if (rush && trail.length) for (let i = 0; i < trail.length; i++) spr(trail[i].k, trail[i].x, trail[i].y, Object.assign({}, trail[i].o, { a: .1 + i * .06, hx: 0, badge: null }));
      if (state === 'PLAY' && CT.moving && (combo >= 15 || ME.dash)) { g.fillStyle = 'rgba(255,255,255,.7)'; for (let k = 0; k < 4; k++) { const yy = sy - 60 + ((k * 17 + Math.floor(at * 90)) % 56); g.fillRect(Math.round(sx - face * (30 + k * 6)), yy, -face * (14 + (k % 2) * 10), 2); } }
      if (state !== 'WIN' || wt < 1.9) { g.fillStyle = 'rgba(10,12,20,.25)'; if (state !== 'FAIL' || ft < .16) g.fillRect(Math.round(sx - 13), Math.round((state === 'PLAY' && CT.moving ? FEET + stepW(CT.idx).y - camY : sy) + 3), 26, 3); }
      spr(cp.k, sx, sy, cp.o);
      if (rush) { trail.push({ k: cp.k, x: sx, y: sy, o: cp.o }); if (trail.length > 4) trail.shift(); } else trail.length = 0;
      if (state === 'PLAY' && combo >= 20) for (let k = 0; k < 3; k++) { const a = at * 5 + k * 2.1, x = sx + Math.cos(a) * 26, y = sy - 40 + Math.sin(a * 1.3) * 26; R(g, Math.round(x), Math.round(y) - 2, 1, 5, '#ffe27a'); R(g, Math.round(x) - 2, Math.round(y), 5, 1, '#ffe27a'); }
      if (state === 'FAIL' && ft > .16 && ft < .56) for (let k = 0; k < 3; k++) { R(g, Math.round(sx - 20 + k * 18), Math.round(sy - 86 - (k % 2) * 6), 3, 9, '#ff5252'); R(g, Math.round(sx - 20 + k * 18), Math.round(sy - 74 - (k % 2) * 6), 3, 3, '#ff5252'); }
      if (state === 'FAIL' && ft > .56) for (let k = 0; k < 4; k++) { const a = at * 8 + k * 1.57; R(g, Math.round(sx + Math.cos(a) * 18), Math.round(sy - 74 + Math.sin(a) * 6), 3, 3, '#ffe27a'); }
      /* 먼지 · 꽃잎 · 색종이 */
      for (const q of parts) { const a = Math.max(0, 1 - q.t / q.life); if (q.k === 'dust') { g.fillStyle = BG.dust; g.globalAlpha = a; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); g.globalAlpha = 1; } else { g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), q.s, Math.max(1, Math.round(q.s * Math.abs(Math.cos(q.r))))); } }
      if (BG.fx === 'petal') for (const s of FX) { const x = ((s.x - at * 22 * s.s) % W + W) % W, y = ((s.y + at * 30 * s.s) % HH + HH) % HH; R(g, Math.round(x), Math.round(y), 3, 2, '#f7b6cf'); R(g, Math.round(x) + 1, Math.round(y) + 2, 1, 1, '#e889ad'); }
      if (BG.fx === 'sun') for (const s of FX) { const x = (s.x + Math.sin(at * s.s + s.p) * 12), y = ((s.y - at * 10 * s.s) % HH + HH) % HH; g.fillStyle = 'rgba(255,224,160,.55)'; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
      /* 말풍선 위치(계단은 아래쪽이라 머리 위면 앞길을 가리지 않음) */
      if (bub.classList.contains('on')) bub.style.transform = `translate(${Math.round(Math.max(4, Math.min(W - bub.offsetWidth - 4, sx - bub.offsetWidth / 2)))}px,${Math.round(Math.max(4, sy - 112))}px)`;
      if (sadCv) { const q = sadCv.getContext('2d'); q.clearRect(0, 0, SW, SH); q.drawImage(SAD(Math.floor(at * 6)), 0, 0); }
""", r"""      /* 틀렸을 때: 허공(빨강 점선) · 진짜 다음 계단(초록 테두리) */
      const wob = Math.sin(at * 9);
      if (state === 'FAIL' && failKind === 'miss' && ft > .16) { const w = stepW(failAt), gx = CX + w.x + wrongD * DX - camX, gy = FEET + w.y + DY - camY; g.strokeStyle = '#ff5a48'; g.lineWidth = 2.5; g.setLineDash([6, 5]); g.strokeRect(gx - 24, gy - 6, 48, 24); g.setLineDash([]); g.lineWidth = 5; g.beginPath(); g.moveTo(gx - 9, gy - 3); g.lineTo(gx + 9, gy + 15); g.moveTo(gx + 9, gy - 3); g.lineTo(gx - 9, gy + 15); g.stroke(); }
      if (bigArrow && failKind === 'miss') { const n = stepW(failAt + 1), x = CX + n.x - camX, y = FEET + n.y - camY; g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'green', x, y + 4, 58, .7 + .2 * wob); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#7dff9a'; g.lineWidth = 4; g.strokeRect(x - 27, y - 9, 54, 30); }
      /* 연속 글자(지나온 계단 앞 · 직원 뒤) */
      if (comboLb) { const q = comboLb; q.t += frameDt; if (q.t > 1.05 || (state === 'WIN' && wt > .7) || state === 'FAIL') comboLb = null; else { const z = q.t < .12 ? 1.5 - q.t / .12 * .5 : 1; if (q.up && q.t < .6) FXL.rays(g, 300, 36, 130, LVC[q.lv], Math.min(.8, (.6 - q.t) * 3), at); g.globalAlpha = Math.min(1, (1.05 - q.t) * 4); g.imageSmoothingEnabled = true; g.drawImage(q.k, 300 - 170 * z, 33 - 29 * z, 340 * z, 58 * z); g.imageSmoothingEnabled = false; g.globalAlpha = 1; } }
      /* 꼬리 · 잔상 · 캐릭터 */
      const sx = CX + cp.x - camX, sy = FEET + cp.y - camY; charScr = { x: sx, y: sy };
      const rush = play1 && CT.moving, tn = lv === 2 ? 2 : lv ? 1 : 0;
      if (rush) { tail.push([CX + cp.x, FEET + cp.y - 44, lv]); ghost.push([CX + cp.x, FEET + cp.y, cp.k]); } else { tail.shift(); ghost.shift(); } while (tail.length > 15) tail.shift(); while (ghost.length > 7) ghost.shift();
      if (tail.length > 2) { const L = tail.length - 1, l2 = tail[L][2]; g.fillStyle = `rgba(${FXL.RGB[LVC[l2]]},${l2 ? .5 : .32})`; for (const o of l2 === 2 ? [-21, 0, 21] : l2 ? [-12, 14] : [0]) { const hw = l2 ? 4.5 : 2.6; g.beginPath(); g.moveTo(tail[0][0] - camX, tail[0][1] - camY + o); for (let j = 1; j <= L; j++) g.lineTo(tail[j][0] - camX, tail[j][1] - camY + o - hw * j / L); for (let j = L; j > 0; j--) g.lineTo(tail[j][0] - camX, tail[j][1] - camY + o + hw * j / L); g.fill(); } }   /* 꼬리는 한 줄에 한 번만 칠함 */
      if (rush && (lv || ME.dash)) for (const i of [0, 3]) if (i < ghost.length - 1) me(ghost[i][2], ghost[i][0] - camX, ghost[i][1] - camY, .16 + i * .06, tn);
      if (state === 'WIN') { g.globalCompositeOperation = 'lighter'; FXL.spr(g, 'glow', 'gold', sx, sy - 46, 84, .35 * doorOpen); g.globalCompositeOperation = 'source-over'; } else if (play1 && lv) FXL.spr(g, 'glow', LVC[lv], sx, sy - 44, 62, .42 + .08 * wob);
      if (!cp.fall || cp.gnd) { g.fillStyle = 'rgba(10,12,20,.3)'; g.beginPath(); g.ellipse(sx, (cp.air ? FEET + stepW(CT.idx).y - camY : sy) + 1, 17, 3.5, 0, 0, 7); g.fill(); }
      me(cp.k, sx, sy);
      if (state === 'FAIL' && failKind === 'miss' && ft > .16 && (ft < 1.1 || cp.gnd)) { const yy = sy - 104; for (let k = 0; k < (cp.fall ? 4 : 0); k++) { const a = at * 9 + k * 1.57; FXL.spr(g, 'star', 'gold', sx + Math.cos(a) * 28, sy - 92 + Math.sin(a) * 8, 8); } if (!cp.fall) for (const k of [-1, 0, 1]) { R(g, sx + k * 13 - 3, yy - (k ? 0 : 6), 6, 15, '#1d2233'); R(g, sx + k * 13 - 2, yy + 1 - (k ? 0 : 6), 4, 13, '#ff5a48'); R(g, sx + k * 13 - 3, yy + 17 - (k ? 0 : 6), 6, 6, '#1d2233'); R(g, sx + k * 13 - 2, yy + 18 - (k ? 0 : 6), 4, 4, '#ff5a48'); } }
      if (failKind === 'late') for (const k of [0, 1]) { const u = (at * 1.3 + k * .5) % 1; g.globalAlpha = 1 - u; g.fillStyle = '#a9e0ff'; g.beginPath(); g.ellipse(sx + (k ? 24 : -24), sy - 78 + u * 22, 3, 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      /* 입자(세계 좌표) */
      FXL.step(dt); g.imageSmoothingEnabled = true; g.save(); g.translate(-camX, -camY); FXL.draw(g); FXL.drawPop(g); g.restore(); if (play1 && comboLb && comboLb.up && comboLb.t < .5) me(cp.k, sx, sy);   /* 단계 상승 빛이 직원 얼굴을 덮지 않게 */
      /* 가장자리 빛: 단계 상승 · 틀림 · 시간 임박 */
      if (edgeF) { edgeF.t += frameDt; const u = edgeF.t / .55; if (u >= 1) edgeF = null; else FXL.edge(g, edgeF.v, (1 - u) * .75, W, HH); }
      if (warm > .02) FXL.edge(g, '215,24,20', warm * (.42 + (RM ? 0 : .2) * Math.pow(Math.max(0, Math.sin(heartT * 11)), 2)), W, HH);
      /* 틀린 자리의 정답 화살표(크게) */
      if (bigArrow && failKind === 'miss') { bigArrow.t += frameDt; const d = P.dirs[failAt], z = Math.min(1, bigArrow.t / .16), w = stepW(failAt), ax = Math.max(100, Math.min(500, CX + w.x - camX + d * 18)) + d * wob * 5, ay = FEET - 48; g.save(); g.translate(ax, ay); g.scale(d * z, z); g.beginPath(); g.moveTo(66, 0); g.lineTo(18, -36); g.lineTo(18, -16); g.lineTo(-56, -16); g.lineTo(-56, 16); g.lineTo(18, 16); g.lineTo(18, 36); g.closePath(); g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#0f2a18'; g.stroke(); g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = '#3ddc6e'; g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-52, -12, 70, 8); g.restore(); FXL.label(g, `계단은 ${d < 0 ? '왼쪽' : '오른쪽'}!`, ax, 42, 22, '#a8ffbe', 7); }
      /* 시간 초과: 남은 층을 하나씩 짚음 */
      if (bigArrow && failKind === 'late') { bigArrow.t += frameDt; const fl = P.steps[failAt].floor, n = fl, cw = 42, x0 = 326 - cw * (n - 1) / 2; for (let k = 0; k < n; k++) { const u = clamp1((bigArrow.t - k * .05) / .14); if (!u) continue; const x = x0 + k * cw, f = fl - k, y = 226; box(g, x - cw * .44, y - 13 * u, cw * .88, 26 * u, 4, k ? '#2a2f4d' : '#ffd54a', k ? '#ff7a68' : '#7a4a00', 2); if (u > .6) T(g, f + 'F', x, y + .5, 13, k ? '#ffd0c8' : '#4a2f00'); } }
      /* 끝 카드 */
      if (endCard && state === 'FAIL') { const t0 = failKind === 'miss' ? .98 : .62, u = clamp1((ft - t0) / .24); if (u > 0) g.drawImage(endCard, 13, 256 + (1 - ease(u)) * 170, 576, 150); }
      if (endCard && state === 'WIN' && wt > .84) { const u = clamp1((wt - .84) / .22); g.globalAlpha = u; g.drawImage(endCard, 300 - 210, 252 + (1 - ease(u)) * 60, 420, 158); g.globalAlpha = 1; }
      /* 말풍선 위치(머리 옆 빈자리 · 문 반대쪽) */
      if (bub.classList.contains('on')) { const rt = state === 'WIN' ? doorS < 0 : sx < W / 2, bx = rt ? sx + 34 : sx - 34 - bubW; bub.classList.toggle('r', rt); bub.style.transform = `translate(${Math.round(Math.max(4, Math.min(W - bubW - 4, bx)))}px,${Math.round(Math.max(4, sy - 86))}px)`; }
"""),
(r"""      frameDt = dt; at += dt;
      if (PRE.length) PRE.shift()();
""", r"""      frameDt = dt; at += dt; if (PRE.length) PRE.shift()();   /* 층 판 · 띠 그림은 프레임마다 하나씩 미리 구움 */
"""),
(r"""          if (!CT.moving) idleT += dt; turnT = Math.max(0, turnT - dt); landT = Math.max(0, landT - dt);
""", r"""          if (!CT.moving) idleT += dt; landT = Math.max(0, landT - dt); if (idleT > .25) pace *= Math.exp(-dt * 4);
"""),
(r"""          const st = !started ? '출발 대기' : rem <= 4 ? '서둘러!' : combo >= 10 ? '질주 중!' : '순조로움'; if (stEl.textContent !== st) { stEl.textContent = st; stEl.className = 'sr-st' + (rem <= 4 && started ? ' warn' : combo >= 10 ? ' run' : ''); }
        }
      } else if (state === 'WIN') wt += dt;
      else if (state === 'FAIL') { ft += dt; if (fall) { fall.vy += 1300 * dt; fall.x += fall.vx * dt; fall.y += fall.vy * dt; fall.r += 9 * dt * (wrongD || 1); } }
      if (bubT > 0) { bubT -= dt; if (bubT <= 0) bub.classList.remove('on'); }
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'dust') q.vy += 120 * dt; else q.r += dt * 8; if (q.t >= q.life || q.y > HH + 20) parts.splice(i, 1); }
""", r"""          if (rem <= 4) { if (!heartT) bossTo('smug'); const k = Math.floor(heartT / .57); heartT += dt; if (heartT === dt || Math.floor(heartT / .57) > k) snd('heart'); }
          const st = !started ? '출발 대기' : rem <= 4 ? '서둘러!' : combo >= 10 ? '질주 중!' : '순조로움'; if (stEl.textContent !== st) { stEl.textContent = st; stEl.className = 'sr-st' + (rem <= 4 && started ? ' warn' : combo >= 10 ? ' run' : ''); }
          if (rem <= .05 && CT.idx < N) startLate();
        }
      } else if (state === 'WIN') wt = sinceEnd();
      else if (state === 'FAIL') { ft = sinceEnd(); heartT += dt; }
      if (bubT > 0) { bubT -= dt; if (bubT <= 0) bub.classList.remove('on'); }
"""),
(r"""      st: () => ({ state, started, idx: CT.idx, landed, N, dk, seed, map: MAP.id, mapName: MAP.name, char: ME.name, charId: ME.id, moving: CT.moving, queue: CT.queue, over: CT.over, cnt: Object.assign({}, CT.cnt), maxQ: CT.maxQ, cov, paints, pre: PRE.length, limit: c.limit, face, floor, combo, has: HAS }),
""", r"""      st: () => ({ st: state === 'PLAY' ? 'play' : state === 'WIN' ? 'won' : 'fail', t: +at.toFixed(3), endT: +(state === 'WIN' ? wt : ft).toFixed(2), ready: c.started && BODY.length > 0, left: +((c.limit - c.elapsed()) / 1000).toFixed(2), wx: WXK, kind: failKind, pace: +pace.toFixed(1), best: +bestV.toFixed(1), fx: FXL.P.length, state, started, idx: CT.idx, landed, N, dk, seed, map: MAP.id, mapName: MAP.name, char: ME.name, charId: ME.id, moving: CT.moving, queue: CT.queue, over: CT.over, cnt: Object.assign({}, CT.cnt), maxQ: CT.maxQ, cov, limit: c.limit, face, floor, combo }),
"""),
(r"""    c.cleanup(() => { if (window.__toegun && window.__toegun.stairs) delete window.__toegun.stairs; });
""", r"""    c.cleanup(() => { if (window.__toegun && window.__toegun.stairs) delete window.__toegun.stairs; FXL.clear(); fxCss.remove(); });
"""),
]
