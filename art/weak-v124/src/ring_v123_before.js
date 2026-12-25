add({ id: 'ring', name: '퇴근길 전화', cmd: '걸려 오는 전화를 받거나 거절하라', hint: '회사·광고 전화는 거절 · 그 밖의 전화는 받기 · ← → 키도 가능 · 받을 전화를 놓치면 실패', boss: '김사원, 퇴근해도 전화는 꼭 받게.', time: 52, lv: 2, icon: '📱',
  setup(root, c) {
    /* v5.7 remaster: 퇴근 직전 책상(Blender) 위 스마트폰(Blender)에 화면 UI를 그린다. 규칙 · 통화 수 · 벨 시간 · 실패 조건 · 키는 예전 그대로.
       뒤 단계(c.tier)일수록 통화 수가 늘고 벨이 짧아지며, 마지막 구간에서는 버튼 자리가 바뀌기도 한다. */
    if (!document.getElementById('rc-css')) document.head.append(h('style', { id: 'rc-css' }, RING_CSS));
    /* [이름, 설명, 아이콘] · 나쁜 전화는 [.., 종류(co 회사 · ad 광고)] — 발신자 목록은 예전과 같음 */
    const GOOD = [['엄마', '가족', 'mom'], ['아빠', '가족', 'dad'], ['택배 기사님', '문 앞에 두고 갑니다', 'box'], ['치킨집', '주문하신 반반 출발했어요', 'food'], ['대리운전', '5분 뒤 도착합니다', 'car'], ['동창 민수', '오늘 저녁 약속', 'friend'], ['세탁소', '맡기신 정장 다 됐어요', 'washer'], ['중고거래 구매자', '지금 역 앞이에요', 'bag'], ['헬스장 PT쌤', '오늘 운동 오시죠?', 'gym']];
    const BAD = [['지부장', '지력상사 · 부장실', 'boss', 'co'], ['지부장 (휴대폰)', '부재중 전화 3통', 'boss', 'co'], ['지력상사 대표번호', '02-546-0000', 'company', 'co'], ['야근 당직실', '지력상사 · 내선 119', 'night', 'co'], ['070-8282-1004', '스팸 의심 · 대출 상담', 'loan', 'ad'], ['[광고] 보험 리모델링', '수신 거부는 9번', 'insure', 'ad'], ['[광고] 신축 분양', '모델하우스 오픈', 'megaphone', 'ad'], ['여론조사', '02-000-1234 · 3분이면 됩니다', 'poll', 'ad']];
    /* v5.7: 전화 20통 · 20통 모두 맞혀야 성공(사용자 요청). 발신자는 17명이라 몇 명은 두 번 걸려 오되 같은 사람이 연달아 오지는 않는다 */
    const tier = c.tier || 0, need = 20, STEP = .72 / need, T = window.__ringTest || null;
    const deal = (src, k, mk) => { let out = []; while (out.length < k) out = out.concat(shuffle(src.slice())); return out.slice(0, k).map(mk); };
    const half = Math.ceil(need / 2), calls = shuffle(deal(GOOD, half, a => ({ n: a[0], s: a[1], ic: a[2], good: true })).concat(deal(BAD, need - half, a => ({ n: a[0], s: a[1], ic: a[2], kind: a[3], good: false }))));
    for (let k = 1; k < calls.length; k++) if (calls[k].n === calls[k - 1].n) { const m = calls.findIndex((q, j) => j > k && q.n !== calls[k - 1].n && (!calls[j + 1] || calls[j + 1].n !== calls[k].n) && calls[j - 1].n !== calls[k].n); if (m > 0) [calls[k], calls[m]] = [calls[m], calls[k]]; else { const q = calls.splice(k, 1)[0]; calls.unshift(q); k = 0; } }
    if (T && T.first) { const i = calls.findIndex(q => q.good === (T.first === 'good')); if (i > 0) calls.unshift(calls.splice(i, 1)[0]); }   // 테스트: 첫 전화 종류 고정
    const W = 852, H = 548, FNT = "'Galmuri Display','Malgun Gothic',sans-serif", G = RING_GEO;
    const COL = { navy: '#08152E', blue: '#123B78', metal: '#A7B5C6', gold: '#FFC83D', green: '#22C55E', red: '#EF4444', cyan: '#00CFFF', orange: '#FFB82E', white: '#F8FAFC', sub: '#B8C8DD' };
    const clock = `PM 6:0${irand(1, 9)}`;
    root.classList.add('rc-root');
    const cv = h('canvas', { class: 'rc-cv', width: W * 2, height: H * 2 }); root.append(cv);
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
    const rr = (x, y, w, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + hh, r); g.arcTo(x + w, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const txt = (s, x, y, sz, col, al = 'center', wt = 'bold', maxW = 0) => { g.font = `${wt} ${sz}px ${FNT}`; if (maxW) { let k = sz; while (k > 8 && g.measureText(s).width > maxW) { k -= .5; g.font = `${wt} ${k}px ${FNT}`; } } g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(s, x, y); };
    const ease = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

    /* ---------- 그림 불러오기(전부 데이터 URI라 바로 풀림) ---------- */
    const IMG = {}; let loaded = 0, total = 0;
    const load = (k, src) => { total++; const im = new Image(); im.onload = () => { if (++loaded >= total) root.classList.add('rc-ready'); }; im.onerror = im.onload; im.src = src; IMG[k] = im; };
    for (const k in RING_ART) load(k, RING_ART[k]);
    load('bossface', BOSS_FACE.idle);

    /* ---------- 오늘 전화를 받는 직원: 지력상사 직원 9명(지부장은 전화를 거는 쪽) 가운데 한 명, 한 판 내내 같은 사람 ---------- */
    const ciPool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => i !== RING_LASTCI), ci = T && T.ci ? T.ci : ciPool[Math.floor(Math.random() * ciPool.length)]; RING_LASTCI = ci;
    /* 직원 그림 = 사용자가 준 직원 10명 시트(02~10)를 오린 것(art/ring/staff). 한 장짜리 그림이라 반응은 움직임(놀라 뛰기 · 갸웃 · 떨림 · 들썩임 · 흔들림)과 머리 위 표시로 */
    const NAMES = ['지피티', '김병살', '싱유', '목츄리', '라무', '메루', '김쿼카', '한아련', '이투', '모나양'];
    const who = NAMES[ci], SNO = String(ci + 1).padStart(2, '0'), SDIM = G.staff[ci + 1];
    const rank = (STAFF[who] && STAFF[who].rank) || '사원', team = (STAFF[who] && STAFF[who].team) || '';

    /* ---------- 소리(전용 합성 · 공통 음소거 따름) ---------- */
    const noise = (sec, type, f, vol, qq = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.2);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = qq; gn.gain.value = vol;
      s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const SND = {
      ring: () => { tone(1319, .07, 'triangle', .03); tone(1568, .07, 'triangle', .028, .085); tone(1976, .09, 'triangle', .022, .17); },   // 벨소리
      vib: () => { noise(.16, 'lowpass', 180, .07, .8); noise(.12, 'lowpass', 160, .05, .8, .2); },                                          // 진동
      answer: () => { tone(880, .06, 'sine', .035); tone(1175, .09, 'sine', .035, .06); },                                                    // 받기
      reject: () => { tone(660, .06, 'square', .02); tone(440, .1, 'square', .02, .06); },                                                     // 거절
      click: () => { noise(.03, 'highpass', 3000, .04); },                                                                                    // 버튼 누름
      good: () => { [784, 1046, 1318].forEach((f, i) => tone(f, .1, 'triangle', .035, .05 + i * .06)); },                                     // 정답
      wrong: () => { tone(233, .18, 'sawtooth', .04); tone(196, .26, 'sawtooth', .035, .12); noise(.2, 'bandpass', 500, .04, .8); },           // 오답
      warn: () => { tone(1760, .05, 'square', .02); tone(1760, .05, 'square', .02, .12); }                                                     // 시간 경고
    };

    /* ---------- 배치 ---------- */
    const PS = 480 / G.phoneSize[1], PX = W / 2 - G.phoneSize[0] * PS / 2, PY = 58;
    const SX = PX + G.screen[0] * PS, SY = PY + G.screen[1] * PS, SW = G.screen[2] * PS, SH = G.screen[3] * PS, SR = G.radius * PS, CX = SX + SW / 2;
    const BTN_Y = SY + 370, BTN_R = 29, BTN = [{ x: CX - 56 }, { x: CX + 56 }];
    const SS = .84, CW_ = SDIM[0] * SS, CH_ = SDIM[1] * SS, CH = { x: 670, feet: 488, top: 488 - SDIM[1] * SS };   // 직원: 책상 뒤에 선 모습(허리 아래는 책상 앞층이 가림)

    /* ---------- 진행 상태(규칙은 예전 그대로) ---------- */
    let n = 0, cur = null, left = 0, lim = 0, lock = false, flip = false, spent = 0, warned = false;
    let now = 0, callT = 0, shake = 0, vibT = 0, ringK = 0, stamp = null, bubble = null, react = null, hover = -1, pressed = { i: -1, t: 0 }, ended = null, screenMsg = '';
    const round = () => {
      cur = calls[n]; lim = left = Math.max(1.7, (c.relax ? 4.2 : 3.3) - tier * .4 - n * STEP); flip = tier >= 2 && Math.random() < .4;   // 벨 시간: 예전 6통에서 줄던 만큼(0.72초)을 20통에 나눠 줄임
      cur.sub = tier >= 1 && cur.good && Math.random() < .5 ? '' : cur.s;
      lock = false; warned = false; callT = 0; screenMsg = '전화가 왔습니다'; react = { pose: 'surprised', t: .38, emo: '!' };
    };
    const okText = () => cur.good ? '필요한 전화를 놓치지 않았다!' : cur.kind === 'co' ? '칼퇴근을 지켜냈다!' : '광고 차단 성공!';
    const badText = yes => !yes ? '중요한 전화를 놓쳤다!' : cur.kind === 'co' ? '앗! 추가 업무가 생겼다!' : '광고 전화에 걸려들었다!';
    const next = (cls, timedOut) => {
      lock = true; spent += lim - left; n++;
      stamp = { ok: true, t: 0 }; bubble = { text: okText(), ok: true, t: 0 };
      screenMsg = cls === 'ans' ? '통화 연결됨' : timedOut ? '벨이 끊겼습니다' : '거절했습니다';
      react = { pose: cls === 'ans' ? 'talk' : 'happy', t: .9, emo: '♪' };
      c.after(240, () => { if (n >= need) { if (spent / need < .95) mission('phone'); ended = 'win'; c.win(); } else round(); });
    };
    const wrongEnd = (yes, reason) => {
      lock = true; c.pause(true); shake = .45; stamp = { ok: false, t: 0 }; bubble = { text: badText(yes), ok: false, t: 0 };
      screenMsg = yes ? '통화 연결됨' : '거절했습니다'; react = { pose: 'wrong', t: 9, emo: 'x' }; ended = 'fail'; SND.wrong(); buzz([60, 40, 90], .6);
      c.after(720, () => c.fail(reason));
    };
    function act(yes, bi) {
      if (c.over || lock || !cur || ended) return;
      if (bi !== undefined) pressed = { i: bi, t: .14 };
      SND.click(); (yes ? SND.answer : SND.reject)();
      if (yes === cur.good) { sfx.ok(); SND.good(); return next(yes ? 'ans' : 'rej'); }
      wrongEnd(yes, cur.good ? `“${cur.n}” 전화를 거절했습니다.\n퇴근길에는 회사·광고 전화만 거절합니다.` : cur.kind === 'co' ? `“${cur.n}” 전화를 받았습니다.\n“김사원, 아직 근처지? 잠깐 다시 올라오게.”` : `“${cur.n}” 전화를 받았습니다.\n광고 전화에 붙잡혀 막차를 놓쳤습니다.`);
    }
    /* 왼쪽 버튼 = flip ? 받기 : 거절 (예전과 같음) */
    const press = i => act(i === 0 ? flip : !flip, i);
    c.on(window, 'keydown', e => { if (e.repeat) return; if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); press(0); } else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); press(1); } });
    const lxy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
    const hit = (x, y) => BTN.findIndex(b => Math.hypot(x - b.x, y - BTN_Y) <= BTN_R + 9);
    c.on(cv, 'pointerdown', e => { const [x, y] = lxy(e), i = hit(x, y); if (i >= 0) { e.preventDefault(); press(i); } });
    c.on(cv, 'pointermove', e => { const [x, y] = lxy(e), i = hit(x, y); if (i !== hover) { hover = i; cv.classList.toggle('rc-hand', i >= 0 && !lock); } });
    c.on(cv, 'pointerleave', () => { hover = -1; cv.classList.remove('rc-hand'); });
    /* 벨(예전과 같은 0.56초 간격) · 두 번에 한 번 진동 */
    c.every(560, () => { if (!lock && cur && !ended) { SND.ring(); vibT = .16; if (ringK++ % 2 === 0) { SND.vib(); } } });
    round();

    /* ---------- 그리기 ---------- */
    function handset(x, y, rot, s) {
      g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineCap = 'round';
      g.lineWidth = 4.6; g.beginPath(); g.arc(0, 7, 11, Math.PI * 1.18, Math.PI * 1.82); g.stroke();
      for (const sx of [-1, 1]) { g.save(); g.translate(sx * 9.6, 2.2); g.rotate(sx * .55); rr(-4, -2.6, 8, 6.2, 2.4); g.fill(); g.restore(); }
      g.restore();
    }
    function drawCharacter(dt) {
      let pose = 'idle', emo = null;
      if (react && react.t > 0) { pose = react.pose; emo = react.emo; }
      else if (ended === 'win') { pose = 'found'; emo = '♪'; }
      else if (cur && !lock) { const r = left / lim; if (r < .3) { pose = 'wait'; emo = 'sweat'; } else { pose = 'look'; emo = '?'; } }
      /* 자세 → 움직임: 발끝을 축으로 뛰기 · 기울기 · 떨림 */
      let dx = 0, dy = 0, rot = 0, sy = 1 + Math.sin(now * 2.4) * .008;
      const rp = react && react.t > 0 ? react : null;
      if (pose === 'surprised') { const k = 1 - rp.t / .38; dy = -Math.sin(Math.min(1, k) * Math.PI) * 18; sy = 1.02; }
      else if (pose === 'look') rot = -.035 + Math.sin(now * 1.6) * .012;
      else if (pose === 'wait') { dx = Math.sin(now * 46) * 1.6; rot = .015; }
      else if (pose === 'talk' || pose === 'happy') dy = -Math.abs(Math.sin(now * 10)) * 9;
      else if (pose === 'found') dy = -Math.abs(Math.sin(now * 7)) * 20;
      else if (pose === 'wrong') { dx = Math.sin(now * 50) * 5 * Math.min(1, shake * 3 + .2); rot = .04; sy = .97; }
      const im = IMG['st_' + SNO];
      if (im && im.naturalWidth) {
        g.save(); g.translate(CH.x + dx, CH.feet + dy); g.rotate(rot); g.scale(1, sy);
        g.drawImage(im, -CW_ / 2, -CH_, CW_, im.naturalHeight * SS); g.restore();
      }
      /* 감정 표시(머리 위) */
      const ex = CH.x + CW_ * .34, ey = CH.top + 14 + dy + Math.sin(now * 6) * 2;
      if (emo === '!' || emo === '?') { g.fillStyle = '#fff'; g.beginPath(); g.arc(ex, ey, 15, 0, 7); g.fill(); g.strokeStyle = COL.navy; g.lineWidth = 2; g.stroke(); txt(emo, ex, ey + 1, 18, emo === '!' ? COL.red : COL.blue); }
      else if (emo === '♪') { txt('♪', ex, ey, 24, COL.gold); txt('♪', ex + 16, ey - 14, 16, COL.gold); }
      else if (emo === 'x') { txt('!!', ex, ey, 24, COL.red); }
      else if (emo === 'sweat') { for (const [dx, dy, k] of [[0, 0, 1], [-12, 14, .7]]) { const yy = ey + dy + ((now * 30) % 8); g.fillStyle = '#7cc8ff'; g.beginPath(); g.moveTo(ex + dx, yy - 9 * k); g.quadraticCurveTo(ex + dx + 6 * k, yy, ex + dx, yy + 4 * k); g.quadraticCurveTo(ex + dx - 6 * k, yy, ex + dx, yy - 9 * k); g.fill(); } }
    }
    function drawBubble() {
      if (!bubble) return; const k = bubble.t, a = k < .12 ? k / .12 : k > 1.15 ? Math.max(0, 1 - (k - 1.15) / .3) : 1; if (a <= 0) return;
      g.save(); g.globalAlpha = a; g.font = `bold 15px ${FNT}`; const tw = Math.min(250, g.measureText(bubble.text).width + 28), bx = Math.max(560, Math.min(W - 10 - tw, CH.x - tw / 2)), by = Math.min(92, CH.top - 58) - (1 - ease(k / .18)) * 8;
      rr(bx, by, tw, 36, 12); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = bubble.ok ? COL.green : COL.red; g.stroke();
      g.beginPath(); g.moveTo(CH.x - 12, by + 35); g.lineTo(CH.x, by + 48); g.lineTo(CH.x + 4, by + 35); g.fillStyle = '#fff'; g.fill();
      txt(bubble.text, bx + tw / 2, by + 18, 15, bubble.ok ? '#137a3a' : '#b4232a', 'center', 'bold', tw - 18); g.restore();
    }
    function drawHud() {
      /* 위쪽 안내 */
      g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 10; rr(186, 6, 480, 46, 12); g.fillStyle = 'rgba(8,21,46,.9)'; g.fill(); g.restore();
      rr(186, 6, 480, 46, 12); g.strokeStyle = 'rgba(255,200,61,.55)'; g.lineWidth = 1.5; g.stroke();
      txt('걸려 오는 전화를 받거나 거절하라!', W / 2, 21, 17, COL.gold); txt('회사·광고 전화는 거절 · 그 밖의 전화는 받기', W / 2, 41, 11.5, COL.white, 'center', '600');
      /* 진행 */
      rr(752, 12, 88, 34, 17); g.fillStyle = 'rgba(8,21,46,.9)'; g.fill(); g.strokeStyle = COL.gold; g.lineWidth = 1.5; g.stroke();
      txt(`${Math.min(n + 1, need)} / ${need}`, 796, 30, 16, COL.white);
      /* 직원 명찰 */
      rr(12, 62, 196, 56, 12); g.fillStyle = 'rgba(8,21,46,.82)'; g.fill(); g.strokeStyle = 'rgba(167,181,198,.6)'; g.lineWidth = 1; g.stroke();
      g.save(); g.beginPath(); g.arc(42, 90, 20, 0, 7); g.clip(); const fim = IMG['st_' + SNO]; if (fim && fim.naturalWidth) { const fs = SDIM[1] * .3; g.drawImage(fim, SDIM[0] / 2 - fs / 2, SDIM[1] * .04, fs, fs, 22, 70, 40, 40); } else { g.fillStyle = COL.blue; g.fillRect(22, 70, 40, 40); } g.restore();
      g.beginPath(); g.arc(42, 90, 20, 0, 7); g.strokeStyle = COL.gold; g.lineWidth = 2; g.stroke();
      txt(who, 72, 81, 15, COL.white, 'left'); txt(`${team} ${rank} · 퇴근 중`, 72, 101, 11, COL.sub, 'left', '600', 130);
    }
    function drawScreen() {
      const r = left / lim, ring = cur && !lock && !ended;
      g.save(); rr(SX, SY, SW, SH, SR); g.clip();
      const bg = g.createLinearGradient(0, SY, 0, SY + SH); bg.addColorStop(0, COL.navy); bg.addColorStop(1, COL.blue); g.fillStyle = bg; g.fillRect(SX, SY, SW, SH);
      const AY = SY + 130, glow = g.createRadialGradient(CX, AY, 10, CX, AY, 120); glow.addColorStop(0, 'rgba(0,207,255,.22)'); glow.addColorStop(1, 'rgba(0,207,255,0)'); g.fillStyle = glow; g.fillRect(SX, SY, SW, SH);
      if (ring && r < .3 && Math.floor(now * 6) % 2) { g.fillStyle = 'rgba(239,68,68,.16)'; g.fillRect(SX, SY, SW, SH); }
      /* 상태 줄 */
      for (let i = 0; i < 4; i++) { g.fillStyle = i < 3 ? COL.white : 'rgba(248,250,252,.35)'; g.fillRect(SX + 13 + i * 3.2, SY + 18 - i * 2, 2.2, 3 + i * 2); }
      txt('지력통신 LTE', SX + 28, SY + 14, 9.5, COL.white, 'left', '600');
      txt(clock, SX + SW - 36, SY + 14, 9.5, COL.white, 'right', '600');
      rr(SX + SW - 32, SY + 9, 17, 9, 2.5); g.strokeStyle = COL.white; g.lineWidth = 1; g.stroke(); g.fillStyle = COL.green; g.fillRect(SX + SW - 30.5, SY + 10.5, 10, 6); g.fillStyle = COL.white; g.fillRect(SX + SW - 14.5, SY + 11.5, 1.6, 4);
      if (cur) {
        const inA = ease(callT / .22), dy = (1 - inA) * 14; g.globalAlpha = inA;
        /* 안내 문구 */
        const mc = screenMsg === '통화 연결됨' ? COL.green : screenMsg === '전화가 왔습니다' ? COL.sub : COL.orange;
        if (ring && Math.floor(now * 2.5) % 2 === 0) { g.fillStyle = COL.green; g.beginPath(); g.arc(CX - 48, SY + 50, 3, 0, 7); g.fill(); }
        txt(screenMsg, CX + (ring ? 4 : 0), SY + 50, 12, mc, 'center', '600');
        /* 물결 · 아이콘 */
        if (ring) for (let k = 0; k < 3; k++) { const p = ((now * .9) + k / 3) % 1; g.beginPath(); g.arc(CX, AY + dy, 46 + p * 40, 0, 7); g.strokeStyle = `rgba(0,207,255,${(1 - p) * .55})`; g.lineWidth = 2; g.stroke(); }
        const icS = 1 + (ring ? Math.sin(now * 11) * .015 : 0);
        g.save(); g.translate(CX, AY + dy); g.scale(icS, icS);
        const cg = g.createLinearGradient(0, -46, 0, 46); cg.addColorStop(0, '#f8fafc'); cg.addColorStop(1, '#c9d6e8'); g.fillStyle = cg; g.beginPath(); g.arc(0, 0, 46, 0, 7); g.fill();
        const im = cur.ic === 'boss' ? IMG.bossface : IMG['ic_' + cur.ic];
        if (im && im.complete && im.naturalWidth) { g.save(); g.beginPath(); g.arc(0, 0, 45, 0, 7); g.clip(); if (cur.ic === 'boss') g.drawImage(im, -46, -46, 92, 92); else g.drawImage(im, -40, -42, 80, 80); g.restore(); }
        g.beginPath(); g.arc(0, 0, 46, 0, 7); g.strokeStyle = 'rgba(248,250,252,.9)'; g.lineWidth = 2.5; g.stroke(); g.restore();
        /* 이름 · 설명 */
        txt(cur.n, CX, SY + 206 + dy, 19, COL.white, 'center', 'bold', SW - 22);
        if (cur.sub) txt(cur.sub, CX, SY + 230 + dy, 11.5, COL.sub, 'center', '600', SW - 22);
        g.globalAlpha = 1;
        /* 소리 물결 */
        for (let i = 0; i < 23; i++) { const k = ring ? .35 + .65 * Math.abs(Math.sin(now * 7 + i * .7) * Math.sin(now * 3.1 + i * 1.3)) : .12; const hh = 3 + k * 18; g.fillStyle = `rgba(0,207,255,${ring ? .9 : .35})`; rr(CX - 80 + i * 7, SY + 262 - hh / 2, 4, hh, 2); g.fill(); }
        /* 남은 시간 */
        const fr = Math.max(0, Math.min(1, r)), bc = fr >= .6 ? COL.gold : fr >= .3 ? COL.orange : COL.red, bx = SX + 22, bw = SW - 44;
        txt('남은 시간', bx, SY + 288, 10, COL.sub, 'left', '600'); txt(`${Math.max(0, left).toFixed(1)}초`, bx + bw, SY + 288, 10, fr < .3 && ring ? COL.red : COL.white, 'right', 'bold');
        rr(bx, SY + 298, bw, 8, 4); g.fillStyle = 'rgba(248,250,252,.14)'; g.fill();
        if (fr > 0 && (!(ring && fr < .3) || Math.floor(now * 8) % 2 === 0)) { rr(bx, SY + 298, Math.max(8, bw * fr), 8, 4); g.fillStyle = bc; g.fill(); }
        /* 버튼 */
        for (let i = 0; i < 2; i++) {
          const yes = i === 0 ? flip : !flip, b = BTN[i], pr = pressed.i === i && pressed.t > 0, hv = hover === i && !lock, s = pr ? .9 : hv ? 1.06 : 1;
          g.save(); g.globalAlpha = lock || ended ? .45 : 1; g.translate(b.x, BTN_Y); g.scale(s, s);
          g.shadowColor = yes ? 'rgba(34,197,94,.55)' : 'rgba(239,68,68,.55)'; g.shadowBlur = hv ? 18 : 10; g.shadowOffsetY = 3;
          const bgc = g.createRadialGradient(-8, -12, 4, 0, 0, BTN_R); bgc.addColorStop(0, yes ? '#5ee38c' : '#ff8a8a'); bgc.addColorStop(1, yes ? (pr ? '#15803d' : COL.green) : (pr ? '#b91c1c' : COL.red));
          g.fillStyle = bgc; g.beginPath(); g.arc(0, 0, BTN_R, 0, 7); g.fill(); g.shadowColor = 'transparent';
          g.beginPath(); g.arc(0, 0, BTN_R - 1, Math.PI * 1.1, Math.PI * 1.9); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.stroke();
          if (hv) { g.beginPath(); g.arc(0, 0, BTN_R + 4, 0, 7); g.strokeStyle = 'rgba(248,250,252,.7)'; g.lineWidth = 2; g.stroke(); }
          handset(yes ? 0 : 0, yes ? -1 : 2, yes ? -Math.PI * .25 : Math.PI, 1.05); g.restore();
          txt(yes ? '받기' : '거절', b.x, BTN_Y + 44, 13, COL.white); txt(i === 0 ? '← 키' : '→ 키', b.x, BTN_Y + 61, 9.5, COL.sub, 'center', '600');
        }
      }
      /* 유리 반사 */
      const gl = g.createLinearGradient(SX, SY, SX + SW, SY + SH * .6); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(.35, 'rgba(255,255,255,.03)'); gl.addColorStop(.36, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(SX, SY, SW, SH);
      /* 정답 · 오답 표시 */
      if (stamp && stamp.t < (stamp.ok ? .5 : 9)) {
        const k = ease(stamp.t / .16), a = stamp.ok ? Math.max(0, 1 - Math.max(0, stamp.t - .24) / .26) : 1; g.globalAlpha = a; g.save(); g.translate(CX, SY + 150); g.scale(.6 + .4 * k, .6 + .4 * k);
        g.fillStyle = stamp.ok ? COL.green : COL.red; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 14; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.fill(); g.shadowColor = 'transparent';
        g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        if (stamp.ok) { g.moveTo(-19, 1); g.lineTo(-5, 15); g.lineTo(20, -13); } else { g.moveTo(-15, -15); g.lineTo(15, 15); g.moveTo(15, -15); g.lineTo(-15, 15); }
        g.stroke(); g.restore(); g.globalAlpha = 1;
      }
      g.restore();
    }
    function draw(dt) {
      g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H);
      if (IMG.bg && IMG.bg.naturalWidth) g.drawImage(IMG.bg, 0, 0, W, H); else { g.fillStyle = COL.navy; g.fillRect(0, 0, W, H); }
      drawCharacter(dt);
      if (IMG.fg && IMG.fg.naturalWidth) g.drawImage(IMG.fg, 0, G.fgTop, W, H - G.fgTop);
      /* 휴대폰: 진동 · 오답 흔들림 */
      const ring = cur && !lock && !ended, r = left / lim;
      let ox = 0, oy = 0, rot = 0;
      if (ring && vibT > 0) { const amp = r < .3 ? 2.6 : 1.4; ox = Math.sin(now * 95) * amp; rot = Math.sin(now * 80) * .006 * amp; }
      if (shake > 0) { ox += Math.sin(now * 60) * 7 * shake; }
      g.save(); g.translate(W / 2 + ox, PY + 240 + oy); g.rotate(rot); g.translate(-W / 2, -(PY + 240));
      g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 26; g.shadowOffsetY = 12; rr(PX + G.frame[0] * PS + 4, PY + G.frame[1] * PS + 6, G.frame[2] * PS - 8, G.frame[3] * PS - 10, SR + 8); g.fillStyle = 'rgba(0,0,0,.5)'; g.fill(); g.restore();
      drawScreen();
      if (IMG.phone && IMG.phone.naturalWidth) g.drawImage(IMG.phone, PX, PY, G.phoneSize[0] * PS, G.phoneSize[1] * PS);
      g.restore();
      drawBubble(); drawHud();
    }
    c.frame(dt => {
      const rdt = dt / (c.speed || 1); now += rdt; callT += rdt;
      if (vibT > 0) vibT -= rdt; if (shake > 0) shake = Math.max(0, shake - rdt * .6); if (pressed.t > 0) pressed.t -= rdt;
      if (stamp) stamp.t += rdt; if (bubble) bubble.t += rdt; if (react && react.t > 0) react.t -= rdt;
      if (!lock && cur && !ended) {
        left -= dt;
        if (!warned && left / lim < .3) { warned = true; SND.warn(); buzz(30, .3); }
        /* a company or ad call may simply be left to ring out; a call that should be taken may not */
        if (left <= 0) { if (cur.good) wrongEnd(false, `“${cur.n}” 전화를 받지 못했습니다.\n벨이 끊기기 전에 받아야 합니다.`); else { SND.reject(); next('rej', true); } }
      }
      draw(rdt);
    });
    if (T && window.__toegun) {
      const api = window.__toegun.ring = {
        info: () => ({ n, need, tier, relax: !!c.relax, cur: cur && { n: cur.n, good: cur.good, kind: cur.kind || null, sub: cur.sub, ic: cur.ic }, flip, left, lim, lock, ended, who, ci, bubble: bubble && bubble.text, calls: calls.map(q => q.n) }),
        client: i => { const r = cv.getBoundingClientRect(); return [r.left + BTN[i].x / W * r.width, r.top + BTN_Y / H * r.height]; },
        yesIndex: () => flip ? 0 : 1
      };
      c.cleanup(() => { if (window.__toegun && window.__toegun.ring === api) delete window.__toegun.ring; });
    }
  } });