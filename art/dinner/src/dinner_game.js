/* ==== 갑작스러운 회식(dinner) v6.4 리마스터 ==== */
let DN_MBAG = [], DN_MLAST = null;
G.dinner = { id: 'dinner', name: '갑작스러운 회식', cmd: '모두가 되는 날로 회식을 미뤄라', hint: '여섯 명이 전부 가능한 요일은 하루뿐!', boss: '오늘 회식 어떤가? 안 되면 다음 주에 다 되는 날로 잡게.', time: 10,
  setup(root, c) {
    /* v6.4: 참석자 6명(지부장 고정 첫 행 + 직원 9명 중 5명) × 월~금 30칸, 모두 되는 요일은 정확히 하루(만든 뒤 다시 검증).
       규칙은 기존 그대로: 요일 버튼 한 번 · 맞으면 성공 · 틀리면 바로 실패 · 공통 시간 10초. 일정 생성 연출(약 0.7초) 동안만 시간 멈춤. */
    const D = DN_DATA, A = DN_ART, TST = window.__dinnerTest || null, DAYS = D.DAYS;
    if (!document.getElementById('dn-css')) document.head.append(h('style', { id: 'dn-css' }, DINNER_CSS));
    root.classList.add('dn-root');
    const W = 852, H = 548;
    /* ---------- 이번 판(시작 전에 한 번 정함) ---------- */
    const seed = TST && TST.seed ? TST.seed : 1 + Math.floor(Math.random() * 2e9);
    const MI = TST && TST.map !== undefined ? TST.map : (DN_MLAST = D.bagNext(DN_MBAG, DN_MLAST, 5, Math.random)), MAP = D.MAPS[MI];
    const dk = TST && TST.diff ? TST.diff : D.diffOf(c.tier || 0, !!c.relax);
    const S = D.make({ seed, diff: dk, breakTry: TST && TST.breakTry });
    const P = S.people, N = P.length;
    const states = [];
    let state = '';
    const setState = s => { state = s; states.push(s); };
    setState('INITIALIZING');
    c.pause(true);                                                                       // 생성 연출 동안 시간 멈춤

    /* ---------- 기록(검사용) ---------- */
    const envSeen = new Set(), animSeen = new Set(), charSeen = new Set(), bossSeen = new Set(), snd = {}, emoSeen = new Set();
    let tipSeen = 0, bubMax = 0, bubTexts = [];

    /* ---------- 3D 배경(WebGL 없으면 2D 그림) ---------- */
    const k = TST && TST.flat ? null : g3(root, c), flat = !k;
    let SC = null;
    if (k) {
      const { cam } = k; cam.fov = 40; cam.aspect = W / H; cam.near = .1; cam.far = 60; cam.position.set(0, 0, 9); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      if (TST && TST.sheet) { A.sheetProps(k); cam.position.set(0, 0, 7.5); cam.updateProjectionMatrix(); k.render();
        window.__toegun && (window.__toegun.dinner = { info: () => ({ sheet: true }) }); c.frame(() => k.render()); return; }
      SC = A.build(k, { map: MAP.id });
    } else root.append(h('div', { class: 'dn-flatbg' }));

    /* ---------- 아이콘(SVG) ---------- */
    const SV = {
      cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="#FFF8E9"/><rect x="3" y="5" width="18" height="5" rx="2" fill="#F6BD45"/><path d="M8 3v4M16 3v4" stroke="#FFE18A" stroke-width="2.4" stroke-linecap="round"/><path d="M7 14l3 3 6-6" stroke="#176447" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
      dice: '<svg class="dn-d" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="#FFF8E9" stroke="#3d1f86" stroke-width="1.5"/><g fill="#6535CB"><circle cx="8" cy="8" r="1.8"/><circle cx="16" cy="8" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="8" cy="16" r="1.8"/><circle cx="16" cy="16" r="1.8"/></g></svg>',
      ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="3"/></svg>',
      no: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>',
      chk: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#B5F2DD" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      crown: '<svg viewBox="0 0 20 16"><path d="M2 13L1 3l5 4 4-6 4 6 5-4-1 10z" fill="#30233F"/><circle cx="10" cy="9" r="1.6" fill="#FFE18A"/></svg>',
      beer: '<svg viewBox="0 0 24 24"><path d="M5 6h11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z" fill="#F6BD45"/><path d="M5 6c0-3 11-3 11 0" fill="#FFF8E9"/><path d="M16 9h2.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H16" stroke="#FFF8E9" stroke-width="2" fill="none"/></svg>',
      day: '<svg viewBox="0 0 24 24"><rect x="4" y="6" width="16" height="14" rx="3" fill="#30233F"/><rect x="4" y="6" width="16" height="4" rx="2" fill="#B72D38"/><rect x="8" y="13" width="3" height="3" fill="#FFF8E9"/></svg>',
      bigok: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#176447" stroke="#FFE18A" stroke-width="3"/><path d="M14 25l7 7 13-15" stroke="#FFF8E9" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      bigno: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="#B72D38" stroke="#FFD0CD" stroke-width="3"/><path d="M16 16l16 16M32 16L16 32" stroke="#FFF8E9" stroke-width="5" stroke-linecap="round"/></svg>'
    };
    const EMO = {   // 머리 위 감정 표시 9종(얼굴 그림은 바꾸지 않고 덧그림)
      heart: '<svg viewBox="0 0 24 24"><path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z" fill="#F49A98" stroke="#B72D38" stroke-width="1.5"/></svg>',
      sweat: '<svg viewBox="0 0 24 24"><path d="M12 3c3 5 6 8 6 12a6 6 0 0 1-12 0c0-4 3-7 6-12z" fill="#9fd6ff" stroke="#2a6ea8" stroke-width="1.5"/></svg>',
      note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" stroke="#FFE18A" stroke-width="2.4" fill="none"/><circle cx="6.5" cy="18" r="3" fill="#FFE18A"/><circle cx="17.5" cy="16" r="3" fill="#FFE18A"/></svg>',
      quest: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFF8E9" stroke="#6947A5" stroke-width="2"/><path d="M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1.2-1 2.2" stroke="#6947A5" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.4" fill="#6947A5"/></svg>',
      excl: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFE18A" stroke="#D49A26" stroke-width="2"/><path d="M12 6v8" stroke="#30233F" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="17.5" r="1.6" fill="#30233F"/></svg>',
      spark: '<svg viewBox="0 0 24 24"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="#FFE18A" stroke="#D49A26" stroke-width="1.2"/></svg>',
      anger: '<svg viewBox="0 0 24 24"><path d="M4 9c3 0 5-2 5-5M20 9c-3 0-5-2-5-5M4 15c3 0 5 2 5 5M20 15c-3 0-5 2-5 5" stroke="#E44843" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
      thumb: '<svg viewBox="0 0 24 24"><path d="M7 11h-3v10h3zM7 11l4-8c2 0 3 1 2.5 3L13 10h6a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.5 21H7" fill="#FFE18A" stroke="#D49A26" stroke-width="1.5"/></svg>',
      clap: '<svg viewBox="0 0 24 24"><path d="M8 20l-4-7 3-2 3 4V5a1.5 1.5 0 0 1 3 0v6h1V4a1.5 1.5 0 0 1 3 0v7h1V6a1.5 1.5 0 0 1 3 0v8c0 4-3 6-6 6z" fill="#FFE18A" stroke="#D49A26" stroke-width="1.3"/><path d="M3 4l2 2M2 9h2.5" stroke="#FFE18A" stroke-width="2" stroke-linecap="round"/></svg>'
    };

    /* ---------- 화면 ---------- */
    const emb = h('div', { class: 'dn-emb' }); emb.innerHTML = SV.cal + '회식 일정<br>조율';
    const cardsEl = h('div', { class: 'dn-cards' });
    const faceOf = p => p.manager ? BOSS_FACE.idle : DN_FACES[p.no].p256;
    const rowFace = p => p.manager ? BOSS_FACE.idle : DN_FACES[p.no].p64;
    const cards = P.map((p, i) => {
      const el = h('div', { class: 'dn-card a-idle' + (p.manager ? ' dn-boss' : '') }), pf = h('div', { class: 'dn-pf' }), img = h('img', { alt: p.name, src: faceOf(p), draggable: 'false' });
      img.style.animationDelay = (-i * .43) + 's'; pf.append(img);
      const emo = h('div', { class: 'dn-emo' }), ck = h('div', { class: 'dn-ck' }); ck.innerHTML = SV.chk;
      el.append(pf, h('div', { class: 'dn-nm' }, p.name), emo, ck, h('div', { class: 'dn-shine' }));
      if (p.manager) { const cr = h('div', { class: 'dn-crown' }); cr.innerHTML = SV.crown + '고정'; el.append(cr); }
      cardsEl.append(el); return { el, img, emo, p };
    });
    const board = h('div', { class: 'dn-board' }), panel = h('div', { class: 'dn-panel' });
    const dice = h('button', { class: 'dn-dice', type: 'button', 'aria-disabled': 'false' }); dice.innerHTML = SV.dice + '<span>랜덤 일정 생성</span>';
    const head = h('div', { class: 'dn-head' }), sub = h('div', { class: 'dn-s' }); sub.innerHTML = '6명 모두 <b>○ 가능</b>한 요일을 찾아 회식 날짜를 정하세요';
    head.append(h('div', { class: 'dn-t' }, '일정 관리'), sub, dice);
    const grid = h('div', { class: 'dn-grid' });
    const dh0 = h('div', { class: 'dn-dh dn-who' }, '다음 주'); grid.append(dh0);
    DAYS.forEach(d => { const e = h('div', { class: 'dn-dh' }); e.innerHTML = SV.day + d + '요일'; grid.append(e); });
    const rowH = [], cells = [];
    P.forEach((p, pi) => {
      const rh = h('div', { class: 'dn-rh' + (p.manager ? ' dn-boss' : '') }); rh.append(h('img', { src: rowFace(p), alt: '' }), p.name); grid.append(rh); rowH.push(rh);
      cells.push(DAYS.map((_, d) => { const y = S.grid[pi][d], e = h('div', { class: 'dn-cell ' + (y ? 'dn-y' : 'dn-n'), 'data-p': pi, 'data-d': d }); e.innerHTML = (y ? SV.ok : SV.no) + (y ? '가능' : '불가'); grid.append(e); return e; }));
    });
    const rl = h('div', { class: 'dn-rl' }); rl.innerHTML = SV.beer + '회식 날짜'; grid.append(rl);
    const picks = DAYS.map((d, di) => { const b = h('button', { class: 'dn-pick dn-wait', type: 'button', disabled: 'disabled', 'data-d': di }); b.innerHTML = SV.cal + d + '요일로'; grid.append(b); return b; });
    panel.append(head, grid); board.append(panel);
    const memo = h('div', { class: 'dn-side dn-memo' }), ul = h('ul');
    const CHK = ['참석 인원 6명 확인', '직원별 일정 확인', '모두 가능한 날짜 찾기', '회식 날짜 확정'];
    const chkLi = CHK.map(t => { const li = h('li'); li.append(h('i'), h('span', null, t)); ul.append(li); return li; });
    memo.append(h('h4', null, '체크리스트'), ul);
    const photo = h('div', { class: 'dn-side dn-photo' }), pc = h('canvas'); pc.width = 180; pc.height = 140; photo.append(pc, h('b', null, '이번 회식 참석자'));
    const ov = h('canvas', { class: 'dn-ov' }); const dpr = Math.min(2, window.devicePixelRatio || 1); ov.width = W * dpr; ov.height = H * dpr; const og = ov.getContext('2d'); og.scale(dpr, dpr);
    const tip = h('div', { class: 'dn-tip' }), big = h('div', { class: 'dn-big' }), flash = h('div', { class: 'dn-flash' }), gen = h('div', { class: 'dn-gen' }, '일정 생성 중…');
    root.append(emb, cardsEl, board, memo, photo, gen, tip, big, flash, ov);

    /* 단체 사진: 참석자 6명 얼굴(사진 액자) */
    const pimgs = P.map(p => { const im = new Image(); im.src = p.manager ? BOSS_FACE.idle : DN_FACES[p.no].p64; return im; });
    let photoWin = false;
    const drawPhoto = () => { const x = pc.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 140); gr.addColorStop(0, photoWin ? '#8a5a1a' : '#493268'); gr.addColorStop(1, '#30233F'); x.fillStyle = gr; x.fillRect(0, 0, 180, 140);
      x.fillStyle = 'rgba(255,225,138,.25)'; x.fillRect(0, 104, 180, 36);
      pimgs.forEach((im, i) => { const cx = 18 + (i % 3) * 56 + (i >= 3 ? 10 : 0), cy = i < 3 ? 8 : 58, s = 48; x.save(); x.beginPath(); x.arc(cx + s / 2, cy + s / 2, s / 2, 0, 7); x.clip(); x.fillStyle = '#6947A5'; x.fillRect(cx, cy, s, s); if (im.complete && im.naturalWidth) x.drawImage(im, cx, cy, s, s); x.restore();
        if (i === 0) { x.strokeStyle = '#F6BD45'; x.lineWidth = 3; x.beginPath(); x.arc(cx + s / 2, cy + s / 2, s / 2, 0, 7); x.stroke(); } });
      if (photoWin) { x.save(); x.translate(132, 112); x.rotate(-.2); x.strokeStyle = '#B72D38'; x.lineWidth = 3; x.strokeRect(-40, -14, 80, 28); x.fillStyle = '#B72D38'; x.font = '900 15px "IBM Plex Sans KR","Malgun Gothic",sans-serif'; x.textAlign = 'center'; x.fillText('전원 참석!', 0, 6); x.restore(); } };
    pimgs.forEach(im => { im.onload = drawPhoto; }); drawPhoto();

    /* ---------- 소리(전용 합성 16종 + 환경음 · 공통 음량 · 끝나면 정지) ---------- */
    const nbuf = (() => { let b = null; return () => { if (!actx) return null; if (b) return b; const n = actx.sampleRate * 2; b = actx.createBuffer(1, n, actx.sampleRate); const dd = b.getChannelData(0); for (let i = 0; i < n; i++) dd[i] = Math.random() * 2 - 1; return b; }; })();
    const noise = (sec, type, f, vol, q, when, f2) => { if (opt.muted || !actx) return; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime + (when || 0); s.buffer = nbuf(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + sec); fl.Q.value = q || 1; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.0001, t0 + sec); s.connect(fl); fl.connect(g); g.connect(out()); s.start(t0); s.stop(t0 + sec + .05); } catch (e) {} };
    const loops = [];
    const loop = (type, f, q, vol) => { if (opt.muted || !actx) return null; try { const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); s.buffer = nbuf(); s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(out()); s.start(); const L = { s, g }; loops.push(L); return L; } catch (e) { return null; } };
    const SFX = {
      start: () => { [392, 523, 659].forEach((f, i) => tone(f, .1, 'triangle', .035, i * .06)); },                               // 1 시작
      dice: () => { for (let i = 0; i < 6; i++) noise(.05, 'bandpass', 1800 + i * 200, .05, 3, i * .07); },                     // 2 주사위 굴림
      card: i => { tone(660 + i * 60, .05, 'triangle', .025); noise(.04, 'highpass', 4000, .02, 1); },                          // 3 카드 등장
      cell: d => { tone(880 + d * 90, .03, 'square', .01); },                                                                  // 4 일정 칸 등장
      ready: () => { [784, 1046].forEach((f, i) => tone(f, .09, 'triangle', .035, i * .07)); },                                 // 5 준비 완료
      hover: () => { tone(1500, .012, 'sine', .008); },                                                                         // 6 버튼 올림
      locked: () => { tone(220, .06, 'square', .02); },                                                                         // 7 잠긴 주사위
      pick: () => { noise(.05, 'bandpass', 1200, .07, 2); tone(523, .06, 'triangle', .03); },                                   // 8 날짜 선택
      cellOk: i => { tone(784 + i * 98, .08, 'triangle', .03); },                                                              // 9 칸 확인
      check: () => { tone(1318, .05, 'sine', .03); tone(1760, .07, 'sine', .025, .04); },                                       // 10 체크
      success: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, .18, 'triangle', .05, i * .08)); },                // 11 성공
      cheer: () => { for (let i = 0; i < 10; i++) noise(.04, 'bandpass', 2200, .05, 1.5, .1 + i * .07 + Math.random() * .03); }, // 12 박수
      wrong: () => { tone(196, .25, 'sawtooth', .04); tone(185, .3, 'sawtooth', .03, .05); },                                    // 13 오답
      buzz: () => { tone(110, .35, 'square', .02, .05); },                                                                      // 14 경고
      boss: () => { tone(147, .14, 'sine', .05); tone(123, .2, 'sine', .04, .12); },                                           // 15 지부장 헛기침
      tick: () => { tone(1400, .03, 'square', .015); }                                                                          // 16 남은 시간
    };
    const play = (n, a) => { snd[n] = (snd[n] || 0) + 1; SFX[n](a); };
    const amb = { ac: loop('lowpass', 170, .7, .009) };                                                                         // 에어컨
    if (MAP.id === 'C') amb.pantry = loop('lowpass', 90, 1.2, .012);                                                           // 탕비실 냉장고 웅웅
    if (MAP.id === 'E' || MAP.id === 'A') amb.city = loop('bandpass', 640, .4, .004);                                          // 창밖 도시
    c.cleanup(() => { loops.forEach(L => { try { L.g.gain.setTargetAtTime(0, actx.currentTime, .04); L.s.stop(actx.currentTime + .2); } catch (e) {} }); loops.length = 0; });
    const ambSeen = new Set(Object.keys(amb).filter(n => amb[n]));
    let clockAt = 1, keyAt = .7, tickAt = 4;

    /* ---------- 말풍선(동시에 2개까지 · 정답 요일은 절대 말하지 않음) ---------- */
    const bubs = [];
    const bubble = (ci, txt, force) => {
      for (let i = bubs.length - 1; i >= 0; i--) if (!bubs[i].el.isConnected) bubs.splice(i, 1);
      if (bubs.some(b => b.ci === ci)) return;
      if (bubs.length >= 2) { if (!force) return; const o = bubs.shift(); o.el.remove(); }
      const x = Math.min(W - 160, 122 + ci * 104 + 6), el = h('div', { class: 'dn-bub' }, txt), low = bubs.some(o => Math.abs(o.x - x) < 165 && !o.low);
      el.style.left = x + 'px'; if (low) el.style.top = '146px'; root.append(el);                                   // 옆 말풍선과 겹치면 한 줄 아래로
      const b = { ci, el, x, low }; bubs.push(b); bubMax = Math.max(bubMax, bubs.length); bubTexts.push(txt);
      c.after(1800, () => { el.remove(); const j = bubs.indexOf(b); if (j >= 0) bubs.splice(j, 1); });
    };
    /* ---------- 캐릭터 동작 18종(CSS) · 지부장 표정 ---------- */
    const CHAR = { idle: '대기', breath: '숨쉬기', smile: '미소', think: '고민', check: '일정 확인', worry: '걱정', surprise: '놀람', pout: '삐침', nod: '끄덕임', shake: '고개 젓기', sigh: '한숨', joy: '기쁨', clap: '박수', thumb: '엄지척', party: '축하', panic: '당황', down: '실망', appear: '등장' };
    const act = (ci, a, emo) => { const cd = cards[ci]; cd.el.className = cd.el.className.replace(/\ba-\w+/g, '').trim() + ' a-' + a; charSeen.add(CHAR[a]);
      if (emo) { cd.emo.innerHTML = EMO[emo]; cd.emo.classList.remove('dn-on'); void cd.emo.offsetWidth; cd.emo.classList.add('dn-on'); emoSeen.add(emo); } };
    const BOSSX = { idle: '평소', sus: '일정 확인', smug: '흡족', angry: '불만', shock: '놀람', down: '한숨' };
    const bossFace = f => { cards[0].img.src = BOSS_FACE[f] || BOSS_FACE.idle; bossSeen.add(BOSSX[f]); };
    bossFace('idle');

    /* ---------- 상태 · 결과 ---------- */
    let late = false, ended = false, result = null, cbN = 0, pickD = -1, failMsg = '', gt = 0, fc = 0, idleAt = 1.2, fidgetAt = .9, bossAt = 2.6;
    const parts = [];
    const finish = () => { if (cbN || c.over) return; cbN++; if (result === 'win') c.win(); else c.fail(failMsg); setState('DISPOSED'); };
    const lock = () => { picks.forEach(b => { b.disabled = true; }); dice.setAttribute('aria-disabled', 'true'); };
    const showBig = (txt, kind, small) => { big.style.left = (pickD <= 2 ? 69 : 33) + '%'; big.className = 'dn-big ' + kind; big.innerHTML = ''; big.append(txt); if (small) big.append(h('small', null, small)); void big.offsetWidth; big.classList.add('dn-on'); };
    const confetti = (x, y, n, cols) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, t: 0, life: 1 + Math.random() * .7, col: cols[i % cols.length], r: Math.random() * 6, w: 4 + Math.random() * 4, conf: true }); } };
    const checkItem = i => { if (chkLi[i].classList.contains('dn-on')) return; chkLi[i].classList.add('dn-on'); play('check'); animSeen.add('체크리스트 체크'); };

    function pick(d) {
      if (state !== 'PLAYING' || ended || c.over) return;
      ended = true; pickD = d; setState('ANSWER_SELECTED'); c.pause(true); lock(); play('pick');
      const b = picks[d]; b.classList.remove('dn-wait'); b.classList.add('dn-press'); c.after(120, () => b.classList.remove('dn-press'));
      const r = D.judge(S, d);
      bubs.forEach(x => x.el.remove()); bubs.length = 0;
      if (r.ok) {
        result = 'win'; setState('SUCCESS');
        b.classList.add('dn-win'); const mk = h('span', { class: 'dn-mk' }); mk.innerHTML = SV.bigok; b.append(mk);
        checkItem(2);
        for (let p = 0; p < N; p++) c.after(70 + p * 90, () => { cells[p][d].classList.add('dn-hl'); cards[p].el.classList.add('dn-ok'); play('cellOk', p); });
        c.after(620, () => { checkItem(3); play('success'); play('cheer'); showBig(D.LINES.okBig[0], 'dn-ok', D.LINES.okBig[1] + ' · ' + D.LINES.okBig[2]); flash.className = 'dn-flash'; void flash.offsetWidth; flash.className = 'dn-flash dn-ok';
          confetti(W / 2, 220, 70, ['#F6BD45', '#FFE18A', '#74D6B5', '#B47CFF', '#F49A98', '#FFF8E9']);
          photoWin = true; drawPhoto(); photo.classList.add('dn-hot'); animSeen.add('단체 사진 강조');
          bossFace('smug'); act(0, 'nod', 'thumb'); bubble(0, D.LINES.bossWin[irand(0, 1)], true);
          const acts = [['joy', 'note'], ['clap', 'clap'], ['thumb', 'thumb'], ['party', 'heart'], ['smile', 'spark']];
          for (let p = 1; p < N; p++) { const [a, e] = acts[(p - 1) % acts.length]; act(p, a, e); }
          bubble(1 + irand(0, 4), pick_(D.LINES.win), true); });
        c.after(1500, finish);
      } else {
        result = 'fail'; setState('FAILURE');
        b.classList.add('dn-lose'); const mk = h('span', { class: 'dn-mk' }); mk.innerHTML = SV.bigno; b.append(mk);
        const bad = []; for (let p = 0; p < N; p++) if (!S.grid[p][d]) bad.push(p);
        failMsg = `${DAYS[d]}요일은 ${P[bad[0]].name}${bad.length > 1 ? ` 외 ${bad.length - 1}명` : ''} 일정과 겹칩니다.\n결국 회식은 오늘로 정해졌습니다.`;
        play('wrong'); play('buzz'); flash.className = 'dn-flash'; void flash.offsetWidth; flash.className = 'dn-flash dn-bad';
        bad.forEach(p => cells[p][d].classList.add('dn-bad'));
        showBig(D.LINES.noBig[0], 'dn-bad', `${DAYS[d]}요일 불가: ${bad.map(p => P[p].name).join(', ')}`);
        bossFace('shock'); act(0, 'surprise', 'excl'); play('boss');
        c.after(380, () => { bossFace('angry'); act(0, 'shake', 'anger'); bubble(0, D.LINES.bossNo[irand(0, 1)], true); });
        for (let p = 1; p < N; p++) { if (bad.includes(p)) act(p, p % 2 ? 'panic' : 'sigh', 'sweat'); else act(p, p % 2 ? 'worry' : 'down', 'quest'); }
        const who = bad.find(p => p > 0); if (who !== undefined) bubble(who, pick_(D.LINES.no), true);
        c.after(1150, finish);
      }
    }
    const pick_ = arr => arr[Math.floor(Math.random() * arr.length)];

    /* ---------- 입력: 버튼(마우스 · 터치) · 키보드 1~5 · 중복 입력 한 번만 ---------- */
    picks.forEach((b, d) => { c.on(b, 'click', e => { e.preventDefault(); pick(d); }); c.on(b, 'pointerenter', () => { if (state === 'PLAYING') play('hover'); }); });
    c.on(document, 'keydown', e => { if (e.repeat) return; const n = '12345'.indexOf(e.key); if (n >= 0) { e.preventDefault(); pick(n); } });
    c.on(dice, 'click', e => { e.preventDefault(); if (dice.getAttribute('aria-disabled') === 'true' || state !== 'GENERATING_SCHEDULE') { play('locked'); dice.classList.remove('dn-roll'); void dice.offsetWidth; } });
    /* 일정 칸 사유: 올리면(터치는 누르면) 말풍선 — 몰라도 풀 수 있는 덤 정보 */
    let tipT = 0;
    const showTip = el => { const pi = +el.dataset.p, d = +el.dataset.d, ok = S.grid[pi][d];
      tip.textContent = `${P[pi].name} · ${DAYS[d]}요일 — ${ok ? '참석 가능' : D.REASONS[S.why[pi][d]]}`;
      const rr = root.getBoundingClientRect(), er = el.getBoundingClientRect(), sx = W / (rr.width || W), sy = H / (rr.height || H);
      const x = (er.left - rr.left) * sx + (er.width * sx) / 2, y = (er.top - rr.top) * sy;
      tip.style.left = Math.max(4, Math.min(W - 200, x - 80)) + 'px'; tip.style.top = Math.max(4, y - 30) + 'px'; tip.classList.add('dn-on'); tipSeen++; tipT = 0; };
    cells.flat().forEach(el => {
      c.on(el, 'pointerenter', e => { if (e.pointerType !== 'touch' && el.classList.contains('dn-in')) showTip(el); });
      c.on(el, 'pointerleave', e => { if (e.pointerType !== 'touch') tip.classList.remove('dn-on'); });
      c.on(el, 'pointerdown', e => { if (e.pointerType === 'touch' && el.classList.contains('dn-in')) { showTip(el); tipT = 1.6; } });
    });

    /* ---------- 일정 생성 연출(약 0.72초, 시간 멈춤): 주사위 → 카드 6장 → 요일 순서대로 칸 ---------- */
    const GX = TST && TST.genX ? TST.genX : 1;                                         // 검사용 느린 재생(스크린샷)
    setState('SELECTING_EMPLOYEES'); play('start');
    dice.classList.add('dn-roll'); gen.classList.add('dn-on'); play('dice'); animSeen.add('주사위 회전');
    cards.forEach((cd, i) => c.after((40 + i * 55) * GX, () => { cd.el.classList.add('dn-in'); rowH[i].classList.add('dn-in'); play('card', i); charSeen.add(CHAR.appear); if (i === 0) animSeen.add('지부장 카드 빛'); animSeen.add('카드 반짝임'); }));
    c.after(380 * GX, () => { setState('GENERATING_SCHEDULE'); checkItem(0); animSeen.add('일정표 등장'); });
    DAYS.forEach((_, d) => c.after((380 + d * 60) * GX, () => { for (let p = 0; p < N; p++) cells[p][d].classList.add('dn-in'); play('cell', d); }));
    c.after(720 * GX, () => {
      setState('READY'); gen.classList.remove('dn-on'); dice.classList.remove('dn-roll'); dice.setAttribute('aria-disabled', 'true'); dice.querySelector('span').textContent = '생성 완료';
      picks.forEach(b => { b.disabled = false; b.classList.remove('dn-wait'); }); checkItem(1); play('ready');
      setState('PLAYING'); c.pause(false); bossFace('sus');
    });

    c.cleanup(() => { ended = true; if (!states.includes('DISPOSED')) setState('DISPOSED'); });
    /* ---------- 테스트 훅 ---------- */
    if (TST && window.__toegun) {
      const T_ = window.__toegun.dinner = {
        info: () => ({ map: MAP.id, mapName: MAP.name, diff: dk, seed, state, states: states.slice(), ans: S.ans, grid: S.grid.map(r => r.slice()), people: P.map(p => p.name), boss0: P[0].manager, tries: S.tries, fallback: !!S.fallback,
          pickD, result, ended, cb: cbN, flat, relax: c.relax, tier: c.tier, limit: c.limit, elapsed: c.elapsed(), over: c.over, cmd: (document.getElementById('cmd') || {}).textContent,
          env: [...envSeen], anims: [...animSeen], chars: [...charSeen], boss: [...bossSeen], emo: [...emoSeen], amb: [...ambSeen], snd: { ...snd }, used: SC ? [...SC.used] : [], tipSeen, bubMax, bubTexts: bubTexts.slice(), checks: chkLi.map(l => l.classList.contains('dn-on')), parts: parts.length, diceLocked: dice.getAttribute('aria-disabled') === 'true' }),
        pick, tipText: () => tip.classList.contains('dn-on') ? tip.textContent : ''
      };
      c.cleanup(() => { const cv = window.__dinnerCov = window.__dinnerCov || { env: [], anims: [], chars: [], boss: [], emo: [], amb: [], snd: {}, used: [], maps: [], cbs: [], states: [] };
        for (const [a, b] of [[cv.env, envSeen], [cv.anims, animSeen], [cv.chars, charSeen], [cv.boss, bossSeen], [cv.emo, emoSeen], [cv.amb, ambSeen], [cv.used, SC ? SC.used : []], [cv.states, states]]) for (const v of b) if (!a.includes(v)) a.push(v);
        for (const n in snd) cv.snd[n] = (cv.snd[n] || 0) + snd[n]; if (!cv.maps.includes(MAP.id)) cv.maps.push(MAP.id); cv.cbs.push(cbN);
        if (window.__toegun && window.__toegun.dinner === T_) delete window.__toegun.dinner; });
    }

    /* ---------- 매 프레임 ---------- */
    c.frame(dt => {
      gt += dt; fc++;
      /* 평소 동작: 정답을 드러내지 않는 것만(숨쉬기 · 고민 · 일정 확인 · 미소) */
      if (state === 'PLAYING') {
        fidgetAt -= dt; if (fidgetAt <= 0) { fidgetAt = 1.1 + Math.random() * .8; const ci = 1 + irand(0, N - 2); act(ci, pick_(['breath', 'think', 'check', 'smile', 'pout', 'idle'])); c.after(1300, () => { if (state === 'PLAYING') act(ci, 'idle'); }); }
        idleAt -= dt; if (idleAt <= 0) { idleAt = 2.2 + Math.random(); bubble(1 + irand(0, N - 2), pick_(D.LINES.idle)); }
        bossAt -= dt; if (bossAt <= 0) { bossAt = 2.4 + Math.random(); const f = pick_(['idle', 'sus']); bossFace(f); if (Math.random() < .35) play('boss'); }
        const rem = Math.max(0, (c.limit - c.elapsed()) / 1000); if (rem < tickAt && rem > 0) { tickAt = Math.floor(rem); play('tick'); }
        if (rem < 3 && !late) { late = true; bossAt = 99; bossFace('down'); act(0, 'sigh'); }                       // 시간이 거의 없으면 지부장 한숨
      }
      /* 환경음: 벽시계 째깍(A · D) · 키보드(A · B · E) */
      clockAt -= dt; if (clockAt <= 0) { clockAt = 1; if (MAP.id === 'A' || MAP.id === 'D') { tone(2600, .012, 'square', .004); ambSeen.add('clock'); } }
      keyAt -= dt; if (keyAt <= 0) { keyAt = .15 + Math.random() * .9; if ('ABE'.includes(MAP.id)) { noise(.025, 'bandpass', 2400 + Math.random() * 1200, .012, 3); ambSeen.add('keyboard'); } }
      if (tipT > 0) { tipT -= dt; if (tipT <= 0) tip.classList.remove('dn-on'); }
      /* 3D: 정지 장면이라 두 프레임에 한 번 그리기 · 그림자는 처음과 30프레임마다 */
      if (!flat) {
        for (const a of SC.anims) { a.f(gt, dt); envSeen.add(a.n); }
        if (fc % 2 === 0 || fc < 4) {
          if (k.R.shadowMap.autoUpdate) k.R.shadowMap.autoUpdate = false;
          if (fc < 6 || fc % 30 === 0) k.R.shadowMap.needsUpdate = true;
          k.render();
        }
      }
      /* 오버레이 입자(축하 꽃가루) */
      og.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.vx *= .99; p.r += dt * 8;
        og.globalAlpha = Math.min(1, (p.life - p.t) * 2); og.fillStyle = p.col; og.save(); og.translate(p.x, p.y); og.rotate(p.r); og.fillRect(-p.w / 2, -2, p.w, 4); og.restore(); }
      og.globalAlpha = 1;
    });
  } };
