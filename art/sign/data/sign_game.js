let SIGN_LAST_SCENE = null;
add({ id: 'sign', name: '결재냐 반려냐', cmd: '서류를 보고 결재 또는 반려하라', hint: '서명 · 도장 · 날짜가 모두 있으면 → 결재, 하나라도 빠지면 ← 반려 (버튼 클릭도 가능) · 틀리면 실패', boss: '내 대신 결재 좀 하게. 빠진 게 있으면 반려야.', time: SIGN_CONFIG.TIME_LIMIT, lv: 2, icon: '🖋️',
  setup(root, c) {
    /* v4.6 remaster: 도트로 줄인 Blender 사무실 책상(3종) 위 모니터 속 '지력상사 전자결재' 프로그램.
       서류 50종 중 20장(완화 15장)을 중복 없이 뽑고, 결재/반려 정답 · 누락 조합 · 기안자 · 서명 · 도장 · 날짜를 시작할 때 확정.
       규칙은 그대로: 서명 · 도장 · 날짜가 모두 있으면 결재, 하나라도 빠지면 반려, 틀리면 바로 실패 */
    if (!document.getElementById('sg-css')) document.head.append(h('style', { id: 'sg-css' }, SIGN_CSS));
    const C = SIGN_CONFIG, AS = C.ANIMATION_SPEED || 1, IMG = SIGN_IMG, AW = 426, AH = 274;
    const T = { stamp: C.STAMP_ANIMATION_MS / AS, exit: C.DOCUMENT_EXIT_MS / AS, enter: C.DOCUMENT_ENTER_MS / AS };
    root.classList.add('sg-root'); root.style.setProperty('--stamp', T.stamp); root.style.setProperty('--exit', T.exit); root.style.setProperty('--enter', T.enter);
    const names = Object.keys(SIGN_SCENES); let sid; do { sid = pick(names); } while (names.length > 1 && sid === SIGN_LAST_SCENE); SIGN_LAST_SCENE = sid;
    const SCN = SIGN_SCENES[sid], LY = IMG.scenes[sid];
    const docs = signGenerateRound(c.relax), total = docs.length;
    let ready = false, finished = false, busy = false, idx = 0, okN = 0, noN = 0, streak = 0, t = 0;

    /* ---------- 캔버스(하늘 · 사무실 · 모니터 · 앞 소품 · 환경 움직임) ---------- */
    const cv = h('canvas', { class: 'sg-cv', width: AW, height: AH }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; root.append(cv);
    const load = src => new Promise(res => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = () => res(null); i.src = src; });
    const IM = {}; c.pause(true);
    const need = ['sky', 'bg', 'mon', 'front'].map(k => load(LY[k].u).then(i => IM[k] = i)).concat([load(IMG.tool.u).then(i => IM.tool = i)]);
    const lights = (SCN.lights || []).map(([x, y, col]) => ({ x, y, col, ph: rand(0, 6.28), sp: rand(.3, 1.2) }));
    const steam = [];
    const draw = dt => {
      t += dt;
      if (IM.sky) g.drawImage(IM.sky, 0, 0);
      for (const L of lights) { const on = Math.sin(t * L.sp + L.ph) > -.55; g.fillStyle = on ? L.col : '#141a30'; g.fillRect(L.x, L.y, 2, 3); }
      if (IM.bg) g.drawImage(IM.bg, 0, 0);
      if (SCN.lamp) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .1 + .02 * Math.sin(t * 2.1); g.fillStyle = '#ffcf7a'; g.beginPath(); g.ellipse(SCN.lamp[0] + 6, SCN.lamp[1] + 34, 34, 14, 0, 0, 6.29); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (IM.mon) g.drawImage(IM.mon, LY.mon.x, LY.mon.y);
      if (SCN.led) { const a = .55 + .45 * Math.sin(t * 2.4); g.fillStyle = `rgba(150,255,170,${a.toFixed(2)})`; g.fillRect(Math.round(SCN.led[0]) - 1, Math.round(SCN.led[1]) - 1, 2, 2); }
      if (IM.front) g.drawImage(IM.front, LY.front.x, LY.front.y);
      if (SCN.steam) {
        if (Math.random() < dt * 5) steam.push({ x: SCN.steam[0] + rand(-6, 6), y: SCN.steam[1], a: 1, w: rand(.6, 1.4) });
        for (let i = steam.length - 1; i >= 0; i--) { const s = steam[i]; s.y -= dt * 9; s.x += Math.sin(t * 3 + s.w * 5) * dt * 4; s.a -= dt * .7; if (s.a <= 0) { steam.splice(i, 1); continue; } g.fillStyle = `rgba(255,255,255,${(s.a * .45).toFixed(2)})`; g.fillRect(Math.round(s.x), Math.round(s.y), 2, 2); }
      }
    };
    c.frame(dt => draw(dt / (c.speed || 1)));

    /* ---------- 전자결재 프로그램(모니터 화면) ---------- */
    const pendB = h('b'), okB = h('b', { class: 'ok' }, '0'), noB = h('b', { class: 'no' }, '0'), tmB = h('b', null, '01:00'), barI = h('i');
    const tray = (cls, label) => { const b = h('b', null, '0'), box = h('div', { class: 'sg-box' }); return { el: h('div', { class: 'sg-tray ' + cls }, box, h('span', null, label), b), b, box, n: 0 }; };
    const trL = tray('l', '반려함'), trR = tray('r', '완료함');
    const desk = h('div', { class: 'sg-desk' }, h('div', { class: 'sg-stk' }), h('div', { class: 'sg-stk b' }));
    const btnR = h('button', { class: 'sg-btn rej', type: 'button' }, h('span', { class: 'sg-bi' }), '← 반려', h('span', { class: 'sg-k' }, 'A'));
    const btnA = h('button', { class: 'sg-btn ok', type: 'button' }, h('span', { class: 'sg-k' }, 'D'), '결재 →', h('span', { class: 'sg-bi' }));
    const scr = h('div', { class: 'sg-scr' },
      h('div', { class: 'sg-title' }, h('span', { class: 'sg-app' }), '지력상사 전자결재', h('em', null, '· 결재냐 반려냐'), h('span', { class: 'sg-sp' }), h('i'), h('i'), h('i')),
      h('div', { class: 'sg-stat' }, h('span', null, '결재 대기 ', pendB), h('span', { class: 'sg-cnt' }, '결재 ', okB, '  ·  반려 ', noB), h('span', { class: 'sg-sp' }), h('span', { class: 'sg-tm' }, h('i', { class: 'sg-watch' }), '남은 시간 ', tmB)),
      h('div', { class: 'sg-bar' }, barI),
      h('div', { class: 'sg-body' }, trL.el, desk, trR.el),
      h('div', { class: 'sg-btns' }, btnR, btnA));
    const tool = h('img', { class: 'sg-tool', src: IMG.tool.u, alt: '', style: `width:${IMG.tool.w * 2}px;height:${IMG.tool.h * 2}px` });
    root.append(scr, tool);
    const pad = n => String(n).padStart(2, '0');
    const showStat = () => { pendB.textContent = `${pad(Math.min(idx + 1, total))} / ${pad(total)}`; okB.textContent = okN; noB.textContent = noN; barI.style.width = (okN + noN) / total * 100 + '%'; };
    const showTime = () => { const ms = Math.max(0, c.limit - c.elapsed()), s = Math.ceil(ms / 1000); tmB.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; tmB.classList.toggle('warn', s <= 10); };
    c.frame(showTime);

    /* 서류 꾸밈 값(정답과 무관, 서류마다 고정 난수) */
    const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
    const won = n => n.toLocaleString('ko-KR') + '원';
    const val = (rule, d, r) => {
      const ri = (a, b) => a + Math.floor(r() * (b - a + 1)), rp = a => a[Math.floor(r() * a.length)];
      const md = dd => `${pad(dd.getMonth() + 1)}.${pad(dd.getDate())}`, base = new Date(d.date.getTime() + ri(1, 20) * 864e5);
      if (Array.isArray(rule)) return rp(rule);
      if (SIGN_POOL[rule]) return rp(SIGN_POOL[rule]);
      if (rule[0] !== '#') return rule;
      const [k, a, b, u] = rule.slice(1).split(':');
      switch (k) {
        case 'period': { const e = new Date(base.getTime() + ri(1, 4) * 864e5); return `${md(base)} ~ ${md(e)}`; }
        case 'days': return ri(1, 5) + '일';
        case 'day': return `2026.${md(base)}`;
        case 'check': return '확인 대기';
        case 'phone': return `010-****-${ri(1000, 9999)}`;
        case 'time': return `${pad(ri(9, 17))}:${rp(['00', '30'])}`;
        case 'staff': return rp(SIGN_DRAFTERS);
        case 'team': return rp(['총무팀', '영업팀', '개발팀']);
        case 'num': return ri(+a, +b) + (u || '');
        case 'won': { const v = ri(+a, +b); return won(Math.round(v / (v > 1e6 ? 1e4 : 1e3)) * (v > 1e6 ? 1e4 : 1e3)); }
        case 'tax': return won(ri(10, 300) * 1000);
        case 'receipt': return `첨부 ${ri(1, 4)}매`;
        case 'empno': return (STAFF[d.drafter] && STAFF[d.drafter].no) ? 'JR-' + STAFF[d.drafter].no : 'JR-' + ri(1000, 3999);
        case 'vperson': return rp(['정 과장', '윤 대리', '서 팀장', '오 주임', '하 실장']);
        case 'month': return `2026년 ${d.date.getMonth() + 1}월`;
        case 'week': return `${d.date.getMonth() + 1}월 ${Math.ceil(d.date.getDate() / 7)}주차`;
        case 'pct': return ri(62, 128) + '%';
        case 'asset': return `JR-A-${ri(10000, 99999)}`;
      }
      return '-';
    };
    const dateText = d => { const y = d.date.getFullYear(), m = d.date.getMonth() + 1, dd = d.date.getDate();
      return [`${y}.${pad(m)}.${pad(dd)}`, `${y}-${pad(m)}-${pad(dd)}`, `${m} / ${dd}`, `${y}년 ${m}월 ${dd}일`][d.dateFmt]; };
    const mkDoc = d => {
      const cat = SIGN_CATS[d.cat], st = (typeof STAFF !== 'undefined' && STAFF[d.drafter]) || { rank: '', team: '' }, r = rngOf(d.seed);
      const face = typeof FACES !== 'undefined' && FACES[d.drafter];
      const sg = IMG.sig[d.drafter][d.sigVariant], se = IMG.seal[d.drafter][d.sealVariant];
      const fS = h('div', { class: 'sg-f' }, h('i', null, '서명'), h('div', null, d.signaturePresent ? h('img', { class: 'sg-sig', src: sg.u, alt: '', style: `width:${sg.w}px;height:${sg.h}px` }) : null));
      const fSe = h('div', { class: 'sg-f' }, h('i', null, '도장'), h('div', null, d.sealPresent ? h('img', { src: se.u, alt: '', style: `width:${se.w}px;height:${se.h}px;transform:rotate(${d.sealTilt}deg)` }) : null));
      const fD = h('div', { class: 'sg-f' }, h('i', null, '날짜'), h('div', null, d.datePresent ? h('span', { class: 'sg-date' }, dateText(d)) : null));
      const el = h('div', { class: 'sg-doc', style: `--c:${cat.color};--t:${cat.tint}` }, h('span', { class: 'sg-clip' }),
        h('div', { class: 'sg-dh' }, h('img', { class: 'sg-ic', src: IMG.icons[d.id], alt: '' }),
          h('div', { class: 'sg-tt' }, h('b', null, d.title), h('small', null, d.docNo + '  ·  ', h('em', null, cat.name + ' · ' + cat.dept))),
          C.ENABLE_EMPLOYEE_PORTRAIT ? h('div', { class: 'sg-dr' }, face ? h('img', { src: face, alt: '' }) : null, h('span', null, h('b', null, '기안 ' + d.drafter), `${st.team} · ${st.rank}`)) : null),
        h('div', { class: 'sg-dd' }, d.fields.map(([k, v]) => h('div', null, h('i', null, k), h('span', null, val(v, d, r))))),
        h('div', { class: 'sg-req' }, fS, fSe, fD));
      el.dataset.uid = d.uid; el._f = [fS, fSe, fD]; return el;
    };
    let cur = null;
    const showDoc = (anim) => {
      const d = docs[idx], el = mkDoc(d); cur = { uid: d.uid, el };
      if (anim && C.ENABLE_DOCUMENT_TRANSITION) el.classList.add('enter');
      desk.append(el); showStat(); SND.paper();
    };

    /* ---------- 소리(공통 음량 · 음소거, Web Audio 합성) ---------- */
    let amb = null;
    const noise = (sec, type, f, vol, q = 1, when = 0) => { if (opt.muted || !actx) return; try {
      const n = Math.floor(actx.sampleRate * sec), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = f; fl.Q.value = q; gn.gain.value = vol;
      s.connect(fl).connect(gn).connect(out()); s.start(actx.currentTime + when); } catch (e) {} };
    const ambOn = () => { if (opt.muted || !actx || amb) return; try {
      const n = Math.floor(actx.sampleRate * 2), b = actx.createBuffer(1, n, actx.sampleRate), dd = b.getChannelData(0); let last = 0;
      for (let i = 0; i < n; i++) { last = (last + .05 * (Math.random() * 2 - 1)) / 1.05; dd[i] = last * 3; }
      const s = actx.createBufferSource(), lf = actx.createBiquadFilter(), ag = actx.createGain(); s.buffer = b; s.loop = true; lf.type = 'lowpass'; lf.frequency.value = 420; ag.gain.value = .016;
      const o = actx.createOscillator(), og = actx.createGain(); o.type = 'sine'; o.frequency.value = 120; og.gain.value = .004;          // 모니터 · 형광등 웅웅
      s.connect(lf).connect(ag).connect(out()); o.connect(og).connect(out()); s.start(); o.start(); amb = { s, o, ag, og };
    } catch (e) {} };
    const ambOff = () => { const a = amb; amb = null; if (!a) return; try { const t0 = actx.currentTime; a.ag.gain.setTargetAtTime(0, t0, .08); a.og.gain.setTargetAtTime(0, t0, .08); } catch (e) {} setTimeout(() => { try { a.s.stop(); a.o.stop(); } catch (e) {} }, 400); };
    c.cleanup(ambOff);
    const SND = {
      paper: () => noise(.08, 'highpass', 2600, .03),
      click: () => tone(1700, .025, 'square', .018),
      thump: () => { noise(.09, 'lowpass', 320, .14); tone(85, .1, 'sine', .09); },
      approve: () => { tone(988, .07, 'triangle', .04, .04); tone(1319, .12, 'triangle', .04, .11); },
      ret: () => { tone(740, .07, 'triangle', .035, .04); tone(554, .11, 'triangle', .035, .11); },
      tray: () => noise(.06, 'bandpass', 1300, .035, 1.5, .1),
      audit: () => { [880, 660, 880, 660].forEach((f, i) => tone(f, .09, 'square', .035, i * .11)); },
      streak: () => { tone(1047, .08, 'triangle', .035); tone(1568, .12, 'triangle', .035, .07); },
      done: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .14, 'triangle', .045, i * .085)); }
    };

    /* ---------- 효과 ---------- */
    const STAGE = (el) => { const r = el.getBoundingClientRect(), R = root.getBoundingClientRect(), k = root.offsetWidth / R.width || 1; return { x: (r.left - R.left) * k, y: (r.top - R.top) * k, w: r.width * k, h: r.height * k }; };
    const particles = (x, y, cols) => { if (!C.ENABLE_PAPER_EFFECTS) return; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + rand(-.2, .2), v = rand(30, 64); const p = h('i', { class: 'sg-px', style: `left:${x - 3}px;top:${y - 3}px;background:${pick(cols)};--dx:${(Math.cos(a) * v).toFixed(0)}px;--dy:${(Math.sin(a) * v).toFixed(0)}px` }); root.append(p); c.after(480, () => p.remove()); } };
    const toast = (txt, cls) => { const el = h('div', { class: 'sg-toast ' + (cls || '') }, txt); root.append(el); c.after(950, () => el.remove()); };
    const press = b => { b.classList.add('dn'); c.after(60, () => b.classList.remove('dn')); };
    const stampOn = (el, yes, wrong) => {
      const box = STAGE(el), cx = box.x + box.w / 2, cy = box.y + box.h * .48;
      tool.style.left = (cx - IMG.tool.w) + 'px'; tool.style.top = (cy - IMG.tool.h * 2 + 6) + 'px';
      tool.classList.remove('go'); void tool.offsetWidth; tool.classList.add('go');
      const showImp = yes ? C.ENABLE_APPROVAL_STAMP : C.ENABLE_REJECTION_STAMP;
      c.after(T.stamp * .5, () => {
        SND.thump();
        if (showImp) { const s = pick(yes ? IMG.approve : IMG.reject), im = h('img', { class: 'sg-imp', src: s.u, alt: '', style: `width:${s.w}px;height:${s.h}px;--r:${irand(-14, 8)}deg` }); el.append(im); void im.offsetWidth; im.classList.add('on'); }
        if (C.ENABLE_PAPER_EFFECTS) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
        if (!wrong) particles(cx, cy, yes ? ['#f0b43c', '#ffd86a', '#4fb07a'] : ['#e0675c', '#f0a090', '#fff3e6']);
      });
    };

    /* ---------- 판정(누르는 순간 확정) ---------- */
    const act = (yes, btn) => {
      if (!ready || busy || finished || c.over || !cur) return;
      const d = docs[idx]; if (cur.uid !== d.uid) return;           // 이전 서류의 늦은 입력은 버림
      busy = true; root.classList.add('sg-lock'); press(btn); SND.click();
      const right = yes === signCanApprove(d), el = cur.el;
      if (!right && C.FAIL_ON_WRONG_DECISION) {
        finished = true; c.pause(true); stampOn(el, yes, true);
        c.after(T.stamp * .5 + 40, () => {
          SND.audit();
          if (yes) {   // 누락 서류를 결재: 감사팀 경고 도장 + 빠진 칸 표시
            const a = h('img', { class: 'sg-imp', src: IMG.audit.u, alt: '', style: `width:${IMG.audit.w}px;height:${IMG.audit.h}px;--r:6deg;left:72%;top:30%` }); el.append(a); void a.offsetWidth; a.classList.add('on');
            el._f.forEach((f, i) => { if (![d.signaturePresent, d.sealPresent, d.datePresent][i]) f.classList.add('miss'); });
            root.append(h('div', { class: 'sg-err' }, h('b', null, '필수 항목이 누락된 서류입니다!'), h('span', null, '감사팀에서 전화가 왔습니다.')));
          } else {
            el.classList.add('bad');
            root.append(h('div', { class: 'sg-err' }, h('b', null, '정상 서류를 반려했습니다!'), h('span', null, '기안자가 울면서 다시 뽑고 있습니다.')));
          }
        });
        c.after(1150, () => c.fail(yes ? '필수 항목이 누락된 서류를 결재했습니다.\n감사팀에서 전화가 왔습니다.' : '멀쩡한 서류를 반려했습니다.\n기안자가 울면서 다시 뽑고 있습니다.'));
        return;
      }
      const last = idx + 1 >= total;
      if (last) { finished = true; c.pause(true); }                // 마지막 정답 순간 성공 확정(시간이 다 돼도 뒤집히지 않음)
      if (right) streak++; else streak = 0;
      stampOn(el, yes, !right);
      c.after(T.stamp * .5, () => { if (yes) { okN++; SND.approve(); } else { noN++; SND.ret(); } showStat(); });
      if (!right) toast(yes ? '누락 서류 결재(연습 설정)' : '정상 서류 반려(연습 설정)');
      c.after(T.stamp * .5 + 70, () => {
        const tr = yes ? trR : trL; el.classList.add(yes ? 'out-r' : 'out-l'); if (!C.ENABLE_DOCUMENT_TRANSITION) el.remove();
        c.after(T.exit, () => { el.remove(); tr.n++; tr.b.textContent = tr.n; if (tr.n <= 6) tr.box.prepend(h('i', { class: 'sg-pp', style: `bottom:${14 + tr.n * 4}px` })); tr.el.classList.remove('bump'); void tr.el.offsetWidth; tr.el.classList.add('bump'); SND.tray(); });
        if (last) { c.after(T.exit + 120, finale); return; }
        idx++; showDoc(true);
        if ([5, 10, 15].includes(streak) && right) { toast(streak === 5 ? '5장 연속 정확한 처리!' : streak === 10 ? '10장 연속 업무 처리!' : '15장 연속! 결재의 달인', 'g'); SND.streak(); }
        c.after(Math.max(T.enter * .7, 90), () => { busy = false; root.classList.remove('sg-lock'); });
      });
    };
    const finale = () => {
      ambOff(); SND.done();
      root.append(h('div', { class: 'sg-done' }, h('div', { class: 'sg-ck' }), h('b', null, '전자결재 처리 완료!'), h('span', null, '모든 서류를 정확하게 검토했습니다.'),
        h('div', { class: 'sg-fs' }, h('div', { class: 'a' }, '결재 완료 ', h('b', null, okN), '장'), h('div', { class: 'r' }, '반려 완료 ', h('b', null, noN), '장')),
        h('span', null, `처리 완료 ${okN + noN} / ${total}`)));
      particles(426, 150, ['#f0b43c', '#ffd86a', '#fff3c4']);
      c.after(1150, () => c.win());
    };

    /* ---------- 입력: 마우스 · 터치 · 키보드(자동 반복 무시) ---------- */
    const okPtr = e => !((e.pointerType === 'touch' && !C.ENABLE_TOUCH) || (e.pointerType === 'mouse' && !C.ENABLE_MOUSE));
    c.on(btnR, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) act(false, btnR); });
    c.on(btnA, 'pointerdown', e => { e.preventDefault(); if (okPtr(e)) act(true, btnA); });
    if (C.ENABLE_KEYBOARD) c.on(window, 'keydown', e => {
      if (e.repeat) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); act(false, btnR); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); act(true, btnA); }
    });

    /* ---------- 시작: 그림이 다 준비될 때까지 시계 정지 ---------- */
    let started = false;
    const go = () => { if (started || c.over) return; started = true; ready = true; draw(0); showDoc(true); showTime(); c.pause(false); root.classList.add('sg-ready'); ambOn(); };
    Promise.all(need).then(go); c.after(4000, go);

    if (window.__signTest) window.__toegun.sign = {
      info: () => ({ ready, scene: sid, idx, total, okN, noN, busy, finished, streak, limit: c.limit, speed: c.speed, amb: !!amb, cur: cur && cur.uid }),
      doc: () => { const d = docs[idx]; return d && { uid: d.uid, id: d.id, title: d.title, ok: d.ok, sig: d.signaturePresent, seal: d.sealPresent, date: d.datePresent, miss: d.missType, drafter: d.drafter, shown: cur && cur.uid === d.uid,
        dom: cur && { sig: !!cur.el._f[0].querySelector('img'), seal: !!cur.el._f[1].querySelector('img'), date: !!cur.el._f[2].querySelector('.sg-date'), checks: cur.el.querySelectorAll('.miss,.sg-imp').length } }; },
      docs: () => docs.map(d => ({ id: d.id, ok: d.ok, miss: d.missType, drafter: d.drafter })),
      validate: n => signValidate(n)
    };
  } });
