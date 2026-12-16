/* ==== 지부장님, 먼저 퇴근하겠습니다!(final) v7.5 리마스터 — THE FINAL GOODBYE · 판정은 FN_DATA(토큰 ID 순서, 화면 아님) ==== */
const FN_BAG = { recent: [], lastPat: '', lastBg: '', staff: [], lastStaff: -1 };
const FN_STAFF = ['02', '03', '04', '05', '06', '07', '08', '09', '10'];
/* 표정 12 = BOSS_FACE 원본 그림 + 덧그림 · 기울기 · 색(원본은 바꾸지 않음) */
const FN_FACE = { basic: ['idle'], blank: ['idle', '', 'flat'], smile: ['down'], wait: ['idle', 'dots'], doubt: ['sus'], tilt: ['sus', 'question', 'tilt'], flustered: ['shock', 'sweat'],
  frown: ['angry', '', 'dim'], happy: ['smug', 'note'], dumb: ['shock', 'lines', 'grey'], approve: ['down', 'ok'], comic: ['angry', 'steam', 'red'] };
/* 눈 · 안경알 위치(240px 원본 좌표) — 깜빡임과 안경 반짝임에만 씀 */
const FN_EYE = { idle: { eyes: [[71, 134, 12, 5], [124, 134, 13, 5]], lens: [[67, 138, 25], [124, 137, 26]] }, sus: { eyes: [[98, 141, 12, 5], [155, 127, 9, 4]], lens: [[98, 142, 26], [157, 128, 25]] } };
G.final = { id: 'final', name: '지부장님, 먼저 퇴근하겠습니다!', cmd: '낱말을 순서대로 눌러 퇴근 인사를 완성하라!', hint: '문장을 완성한 뒤 움직이는 퇴근하기 버튼을 잡으세요!', boss: '김사원? 거기 서 보게.', time: 12, need: 10,
  setup(root, c) {
    const D = FN_DATA, A = FN_ART, TST = window.__finalTest || null, practice = !!S.practice;
    if (!document.getElementById('fn-css')) document.head.append(h('style', { id: 'fn-css' }, FINAL_CSS));
    const dk = TST && TST.diff || D.diffOf(c.tier, c.relax, Math.random());
    const seed = TST && TST.seed != null ? TST.seed >>> 0 : Math.floor(Math.random() * 4e9);
    const gopt = { recent: FN_BAG.recent, lastPattern: FN_BAG.lastPat, trick: TST && TST.trick, scenario: TST && TST.scen, pattern: TST && TST.pattern, bg: TST && TST.bg };
    let Gm = D.generate(seed, dk, gopt); if (!Gm) Gm = D.generate(seed, dk, Object.assign({}, gopt, { recent: null }));
    FN_BAG.recent = FN_BAG.recent.concat(Gm.scenario).slice(-30); FN_BAG.lastPat = Gm.pattern;
    let bgId = Gm.bg; if (!(TST && TST.bg) && bgId === FN_BAG.lastBg) { const alt = D.CAT[Gm.cat].bg.filter(b => b !== bgId); if (alt.length) bgId = alt[Math.floor(Math.random() * alt.length)]; } FN_BAG.lastBg = bgId;
    const sid = TST && TST.staff != null ? FN_STAFF[TST.staff % 9] : FN_STAFF[D.bagNext(FN_BAG.staff, 9, FN_BAG.lastStaff, Math.random)]; FN_BAG.lastStaff = FN_STAFF.indexOf(sid);
    const cov = { face: new Set(), anim: new Set(), staff: new Set(), snd: new Set(), lines: 0 };
    const pick1 = a => a[Math.floor(Math.random() * a.length)];

    /* ---------- 소리 17 ---------- */
    const SND = {
      pick: () => { tone(620, .05, 'triangle', .06); tone(930, .06, 'triangle', .05, .05); }, land: () => tone(300, .05, 'square', .035),
      wrong: () => { tone(180, .18, 'sawtooth', .07); tone(140, .22, 'sawtooth', .06, .1); }, undo: () => { tone(500, .05, 'triangle', .05); tone(380, .06, 'triangle', .05, .05); },
      complete: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, .12, 'square', .045, i * .07)), nod: () => tone(240, .05, 'sine', .06),
      appear: () => { tone(523, .08, 'square', .045); tone(784, .1, 'square', .045, .07); tone(1568, .08, 'triangle', .04, .16); }, catch: () => [784, 1047, 1319, 1568].forEach((f, i) => tone(f, .1, 'square', .05, i * .06)),
      fake: () => { tone(220, .3, 'square', .055); tone(233, .3, 'square', .045); }, door: () => { tone(110, .2, 'sawtooth', .04); tone(90, .25, 'triangle', .05, .1); },
      step: () => tone(160, .03, 'square', .03), stamp: () => { tone(90, .12, 'square', .09); tone(60, .16, 'sine', .1); }, warn: () => [0, .12, .24].forEach(d => tone(880, .07, 'square', .045, d)),
      pop: () => { tone(700, .05, 'sine', .06); tone(1050, .05, 'sine', .05, .06); }, paper: () => [0, .05, .1].forEach(d => tone(2000 + d * 4000, .02, 'triangle', .02, d)), sip: () => tone(400, .06, 'sine', .03),
      hmm: () => { tone(330, .05, 'triangle', .035); tone(294, .07, 'triangle', .035, .07); } };
    const snd = k => { cov.snd.add(k); SND[k](); };

    /* ---------- 화면 뼈대 ---------- */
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
      b.style.animationDelay = (i * 22) + 'ms'; const [x, y] = SLOT(i); b.style.left = x + 'px'; b.style.top = y + 'px';
      return { t, el: b, slot: i, state: 'idle' }; });
    btns.forEach(B => { grid.append(B.el); c.on(B.el, 'pointerdown', e => { e.preventDefault(); press(B); }); c.on(B.el, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(B); } }); });

    /* ---------- 상태 ---------- */
    let phase = 'intro', k = 0, picked = [], wrongPending = null, lock = false, streak = 0, idleT = 0, hes = 0, gt = 0, exitT = 0, exitPos = null, intrDone = false, reshDone = false;
    const setGuide = (s, bad) => { guide.innerHTML = s; guide.classList.toggle('bad', !!bad); };
    const setLine = (s, alert) => { blineT.textContent = s; cov.lines++; bline.classList.toggle('alert', !!alert); bline.classList.remove('pop'); void bline.offsetWidth; bline.classList.add('pop'); c.after(140, () => bline.classList.remove('pop')); boss.play('talk', Math.min(1.4, .25 + s.length * .05)); };
    const composed = () => D.composed(Gm, picked);
    const renderSay = (waitLast) => {
      line.replaceChildren(); if (!picked.length) { line.append(h('span', { class: 'ph' }, '…')); }
      picked.forEach((id, i) => { const t = Gm.buttons.find(b => b.id === id); if (i && !t.tight) line.append(' ');
        line.append(h('span', { class: 't' + (id === wrongPending ? ' bad' : '') + (waitLast && i === picked.length - 1 ? ' w' : '') }, t.text)); });
      if (phase !== 'done' && phase !== 'exit' && phase !== 'win') line.append(h('span', { class: 'car' }));
      const n = [...composed()].length; say.classList.toggle('long', n > 20 && n <= 26); say.classList.toggle('xlong', n > 26);
      const w = line.querySelector('.w'); if (w) w.style.visibility = 'hidden';
      tgtEms.forEach((e, i) => e.classList.toggle('got', i < k));
      bar.firstChild.style.width = (k / Gm.answer.length * 100) + '%'; bar.classList.toggle('full', k >= Gm.answer.length); prog.textContent = `문장 ${k}/${Gm.answer.length}`;
      if (undoBtn) undoBtn.disabled = !picked.length || phase !== 'say';
    };
    /* 화면 좌표(852×548) — 무대가 CSS로 줄어 있어도 맞게 */
    const toStage = (x, y) => { const r = wrap.getBoundingClientRect(), s = r.width / 852 || 1; return [(x - r.left) / s, (y - r.top) / s]; };
    const fly = (B, onEnd) => { const w = line.querySelector('.w'); let tx = 520, ty = 160;
      if (w) { const r = w.getBoundingClientRect(); [tx, ty] = toStage(r.left, r.top); }
      const [x, y] = SLOT(B.slot), f = h('div', { class: 'fn-fly' }, B.t.text); f.style.left = (x + 10) + 'px'; f.style.top = (y + 12) + 'px'; wrap.append(f);
      requestAnimationFrame(() => { f.style.transform = `translate(${Math.round(tx - x - 20)}px,${Math.round(ty - y - 18)}px) scale(.92)`; });
      c.after(270, () => { f.remove(); onEnd(); }); c.cleanup(() => f.remove()); };

    /* ---------- 지부장 얼굴 · 애니 10 ---------- */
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

    /* ---------- 입력 ---------- */
    function press(B) {
      if (c.over || lock || phase !== 'say' || B.state !== 'idle') return;
      if (wrongPending) { if (undoBtn) { undoBtn.classList.remove('need'); void undoBtn.offsetWidth; undoBtn.classList.add('need'); } snd('hmm'); return; }
      idleT = 0; hes = 0; const r = D.press(Gm, k, B.t.id);
      if (r.ok) {
        B.state = 'sel'; B.el.classList.add('sel'); B.el.dataset.n = k + 1; picked.push(B.t.id); k++; streak++; snd('pick');
        renderSay(true); fly(B, () => { const w = line.querySelector('.w'); if (w) { w.style.visibility = ''; w.classList.remove('w'); } snd('land'); });
        if (r.done) { complete(); return; }
        boss.play('nod', .5); snd('nod');
        if (streak >= 3 && streak % 2 === 1) { boss.set('smile'); boss.play('glasses', .5); } else if (k === 1) boss.set('basic');
        if (k % 2 === 0 && Gm.interruptAt !== k) setLine(pick1(D.LINES.nod));
        setStaff(streak >= 3 ? 'smile' : 'focus', streak >= 3 ? .8 : 0);
        if (Gm.interruptAt === k && !intrDone) interrupt();
        if (Gm.reshuffleAt === k && !reshDone) reshuffle();
        return;
      }
      /* 오답 */
      streak = 0; B.el.classList.remove('bad'); void B.el.offsetWidth; B.el.classList.add('bad'); snd('wrong'); wrap.classList.remove('shake', 'flash'); void wrap.offsetWidth; wrap.classList.add('shake', 'flash');
      const face = r.kind === 'ot' || r.kind === 'dinner' || r.kind === 'weekend' ? 'happy' : r.kind === 'order' ? 'tilt' : 'dumb'; boss.set(face); boss.play('surprise', .4);
      setStaff('fluster', 1.2, 'focus');
      if (practice) { picked.push(B.t.id); wrongPending = B.t.id; B.state = 'bad'; renderSay(); setLine(pick1(D.LINES.wrong), true);
        setGuide(`<em>${D.FAIL[r.kind][0]}</em> — Backspace 또는 [마지막 취소]로 지우고 다시 고르세요.`, true); undoBtn.classList.add('need'); return; }
      phase = 'fail'; lock = true; c.pause(true); picked.push(B.t.id); wrongPending = B.t.id; renderSay();
      setLine(D.LINES.fail[r.kind] || D.LINES.fail.word, true); setStaff('caught');
      setGuide(`<em>${D.FAIL[r.kind][0]}</em>`, true);
      c.after(760, () => c.fail(`${D.FAIL[r.kind][0]}\n“${composed()}”`));
    }
    const undo = () => { if (c.over || !practice || phase !== 'say' || lock || !picked.length) return;
      const id = picked.pop(), B = btns.find(b => b.t.id === id); snd('undo');
      if (id === wrongPending) { wrongPending = null; B.el.classList.remove('bad'); B.state = 'idle'; undoBtn.classList.remove('need'); boss.set('basic'); setStaff('focus'); setGuide(guideText()); }
      else { k--; streak = 0; B.state = 'idle'; B.el.classList.remove('sel'); B.el.classList.add('undo'); c.after(320, () => B.el.classList.remove('undo')); }
      renderSay(); };
    if (undoBtn) c.on(undoBtn, 'pointerdown', e => { e.preventDefault(); undo(); });
    c.on(window, 'keydown', e => { if (e.key === 'Backspace' && practice) { e.preventDefault(); undo(); } });
    const guideText = () => `낱말을 <em>순서대로</em> 누르세요 · 상황: ${Gm.situation}`;

    /* ---------- 트릭: 방해 대사 · 재배치 ---------- */
    function interrupt() { intrDone = true; snd('pop'); setLine(Gm.interruptLine, true); boss.set(pick1(['tilt', 'wait', 'doubt'])); boss.play('surprise', .4); boss.play(Math.random() < .5 ? 'coffee' : 'paper', 1.2); snd(boss.a.coffee ? 'sip' : 'paper');
      c.after(1500, () => { if (phase === 'say') { setLine(pick1(D.LINES.hesitate)); boss.set('basic'); } }); }
    function reshuffle() { reshDone = true; lock = true; c.pause(true); snd('warn'); warn.classList.add('on'); boss.set('happy'); setLine('어디 한번 다시 찾아 보게.', true);
      const free = btns.filter(B => B.state === 'idle'); free.forEach(B => B.el.classList.add('wob'));
      c.after(1000, () => { const slots = D.shuffle(Math.random, free.map(B => B.slot)); free.forEach((B, i) => { B.slot = slots[i]; const [x, y] = SLOT(B.slot); B.el.style.left = x + 'px'; B.el.style.top = y + 'px'; B.el.classList.remove('wob'); });
        c.after(380, () => { lock = false; c.pause(false); warn.classList.remove('on'); boss.set('basic'); }); }); }

    /* ---------- 완성 → 퇴근하기 버튼 ---------- */
    let exitBtn = null; const fakeEls = [];
    function complete() {
      phase = 'done'; lock = true; c.pause(true); renderSay(true);
      btns.forEach(B => { if (B.state === 'idle') { B.state = 'off'; B.el.classList.add('off'); } else B.el.classList.add('done'); });
      c.after(280, () => { say.classList.add('gold'); snd('complete'); spark(518, 180, 28, ['#ffd36a', '#fff3b0', '#f2b93a'], 160); boss.set('smile'); boss.play('nod', .5); boss.play('glasses', .5); setLine(pick1(D.LINES.done)); setStaff('relief');
        msg.textContent = '퇴근 인사 완료!'; msg.classList.add('on'); setGuide('<em>퇴근 인사 완료!</em> 이제 퇴근하기 버튼을 잡으세요!'); });
      c.after(c.relax ? 1100 : 900, startExit);
    }
    function startExit() {
      grid.classList.add('gone'); c.after(300, () => { grid.style.display = 'none'; }); zone.classList.add('on');
      exitBtn = h('button', { class: 'fn-exit in', type: 'button', tabindex: '-1' }, h('img', { src: A.icon('exit', 2), alt: '' }), h('span', null, '퇴근하기'));
      c.on(exitBtn, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); catchExit(); });
      wrap.append(exitBtn); placeExit(0);
      const xs = D.shuffle(Math.random, [150, 340, 512, 690]).slice(0, Gm.fakes.length).sort((a, b) => a - b);
      Gm.fakes.forEach((f, i) => { const el = h('button', { class: 'fn-fake', type: 'button', tabindex: '-1' }, h('img', { src: A.icon(f.icon, 2), alt: '' }), h('span', null, f.text));
        el.style.transform = `translate(${xs[i] - 80}px,${D.FAKE_Y - 32}px)`; c.on(el, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); pressFake(f, el); }); wrap.append(el); fakeEls.push({ f, el, x: xs[i], y: D.FAKE_Y }); });
      snd('appear'); boss.set('flustered'); boss.play('surprise', .4); setLine(Gm.buttonLine, true); setStaff('startled', .6, 'focus');
      phase = 'exit'; lock = false; exitT = 0; c.pause(false);
      c.after(1300, () => { if (phase === 'exit') { boss.set('wait'); boss.play('sway', 30); } });
    }
    const placeExit = t => { const [x, y] = D.at(Gm.path, t); exitPos = [x, y]; exitBtn.style.transform = `translate(${Math.round(x - 80)}px,${Math.round(y - 32)}px)`; };
    function catchExit() {
      if (c.over || phase !== 'exit') return;
      phase = 'win'; c.pause(true); exitBtn.classList.add('hit'); exitBtn.lastChild.textContent = '✔ 퇴근!'; snd('catch'); spark(exitPos[0], exitPos[1], 30, ['#a6f0b8', '#fff', '#ffd36a'], 180);
      boss.a.sway = 0; boss.set('approve'); boss.play('nod', .5); boss.play('approve', .3); setLine(Gm.win); setStaff('smile'); staff.bow = 2;
      fakeEls.forEach(F => F.el.style.opacity = '.3');
      c.after(260, () => { door.classList.add('on'); snd('door'); c.after(120, () => door.classList.add('open')); });
      c.after(520, () => { walk(); });
      c.after(900, () => { stampEl.classList.add('on'); snd('stamp'); spark(700, 175, 16, ['#d23a2e', '#fff'], 90); });
      c.after(1050, () => { res.replaceChildren(Gm.result, h('small', null, `${SE.name}: ${pick1(D.LINES.staff.win)}`)); res.classList.add('on'); snd('complete'); });
      c.after(1700, () => c.win());
    }
    let walker = null, walkT = 0; const walk = () => { const cvw = document.createElement('canvas'); cvw.width = 92; cvw.height = 96; cvw.className = 'fn-walk'; wrap.append(cvw); walker = { cv: cvw, g: cvw.getContext('2d'), x0: exitPos[0] - 46, y0: exitPos[1] - 70 }; walkT = 0; staff.bow = 0; };
    const drawWalk = dt => { if (!walker) return; walkT += dt; const p = Math.min(1, walkT / .9), x = Math.round(walker.x0 + (744 - walker.x0) * p), y = Math.round(walker.y0 + (300 - walker.y0) * p), bob = Math.floor(walkT * 10) % 2;
      walker.cv.style.transform = `translate(${x}px,${y - bob * 2}px)`; walker.cv.style.opacity = p > .85 ? String((1 - p) / .15) : '1';
      if (Math.floor(walkT * 10) !== Math.floor((walkT - dt) * 10) && p < 1) snd('step');
      const f = fitCv(walker.cv); if (!f || !(sImg.complete && sImg.naturalWidth)) return; const [g, W, H] = f, u = W / 92, sc = H * .97 / SF.h, dw = Math.round(SF.w * sc), dh = Math.round(SF.h * sc), oy = bob * u;
      g.drawImage(sImg, Math.round(W / 2 - SF.cx * sc), Math.round(H - dh - oy), dw, dh);
      const hx = Math.round(W / 2 + 10 * u), hy = Math.round(H - dh * .44 - oy), bw = Math.round(20 * u), bh = Math.round(14 * u);
      g.fillStyle = '#2a1d14'; g.fillRect(hx + Math.round(7 * u), hy - Math.round(4 * u), Math.round(6 * u), Math.round(4 * u)); g.fillStyle = '#5a3a24'; g.fillRect(hx, hy, bw, bh); g.fillStyle = '#a8743f'; g.fillRect(hx, hy, bw, Math.max(1, Math.round(3 * u))); g.fillStyle = '#3b2616'; g.fillRect(hx, hy + bh - Math.max(1, Math.round(u)), bw, Math.max(1, Math.round(u))); };
    function pressFake(f, el) {
      if (c.over || phase !== 'exit') return;
      phase = 'fail'; c.pause(true); el.classList.add('bad'); snd('fake'); wrap.classList.add('shake'); boss.a.sway = 0; boss.set(f.kind === 'work' ? 'comic' : 'happy'); boss.play('surprise', .4);
      setLine(D.LINES.fail.fake, true); setStaff('caught');
      c.after(700, () => c.fail(`${D.FAIL.fake[0]}\n“${f.text}” 버튼을 눌렀습니다. ${f.x}`));
    }
    function timeOut() { phase = 'fail'; lock = true; c.pause(true); boss.a.sway = 0; boss.set('comic'); setLine(D.LINES.fail.time, true); setStaff('caught'); snd('wrong');
      c.after(520, () => c.fail('제한 시간이 끝났습니다!\n지부장: “할 말이 없으면 업무나 마저 하게!”')); }

    /* ---------- 시작: 상황 → 등장 대사 → 목표 문장 ---------- */
    renderSay(); setGuide(`상황: ${Gm.situation}`); setLine(Gm.intro); c.pause(true); setStaff('neutral'); snd('pop');
    c.after(c.relax ? 1500 : 1100, () => { phase = 'say'; c.pause(false); boss.set('blank'); setLine(pick1(D.LINES.start)); setStaff('focus'); setGuide(guideText()); btns.forEach(B => B.el.classList.remove('pop')); });

    let catF = 0;
    c.frame(dt => {
      const rd = dt / (c.speed || 1); gt += rd;
      drawBoss(rd); drawStaff(rd); drawFx(rd); drawAmb(rd); drawWalk(rd);
      if ((catF += rd) > 1.1) { catF = 0; catEl.style.backgroundPosition = catEl.style.backgroundPosition === '-72px 0px' ? '0px 0px' : '-72px 0px'; }
      if (phase === 'say' && !lock) { idleT += rd; if (idleT > 2.4 && hes < 2) { idleT = 0; hes++; setLine(pick1(D.LINES.hesitate)); boss.set(hes > 1 ? 'doubt' : 'wait'); boss.play('wait', 1.6); snd('hmm'); } }
      if (phase === 'exit') { exitT += rd; placeExit(exitT); }
      if ((phase === 'say' || phase === 'exit') && !c.over && c.limit - c.elapsed() < 60) timeOut();
      if (TST && TST.auto && !c.over) { TST._t = (TST._t || 0) + rd;
        if (phase === 'say' && !lock && TST._t > (TST.autoGap || .28)) { TST._t = 0; const B = btns.find(b => b.t.id === Gm.answer[k]); if (B) press(B); }
        if (phase === 'exit' && TST._t > (TST.autoExit || .6)) { TST._t = 0; catchExit(); } }
    });

    /* ---------- 테스트 고리 ---------- */
    window.__toegun = window.__toegun || {};
    window.__toegun.final = {
      st: () => ({ phase, k, n: Gm.answer.length, dk, seed, trick: Gm.trick, scen: Gm.scenario, cat: Gm.cat, bg: bgId, staff: sid, staffName: SE.name, pattern: Gm.pattern, sentence: Gm.sentence, said: composed(), wrong: wrongPending,
        practice, lock, face: boss.face, faces: [...cov.face], anims: [...cov.anim], staffMoods: [...cov.staff], snds: [...cov.snd], lines: cov.lines, limit: c.limit, el: c.elapsed(), exit: exitPos, exitT,
        fakes: fakeEls.map(F => ({ text: F.f.text, x: F.x, y: F.y })), interruptAt: Gm.interruptAt, reshuffleAt: Gm.reshuffleAt, fakesN: Gm.fakes.length }),
      buttons: () => btns.map(B => ({ id: B.t.id, text: B.t.text, correct: B.t.correct, kind: B.t.kind, slot: B.slot, state: B.state, x: SLOT(B.slot)[0], y: SLOT(B.slot)[1] })),
      answer: () => Gm.answer.slice(), rect: id => { const B = btns.find(b => b.t.id === id); return B && B.el.getBoundingClientRect().toJSON(); },
      exitRect: () => exitBtn && exitBtn.getBoundingClientRect().toJSON(), fakeRect: i => fakeEls[i] && fakeEls[i].el.getBoundingClientRect().toJSON(), wrap };
    c.cleanup(() => { if (window.__toegun && window.__toegun.final) delete window.__toegun.final; P.length = 0; });
  } };
