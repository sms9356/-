/* ==== 지부장님의 메시지(chat) v7.2 리마스터 — 퇴근을 지켜라! ==== */
const JM_BAG = { recent: [] };
G.chat = { id: 'chat', name: '지부장님의 메시지', cmd: '일을 받지 않는 답장을 골라라', hint: '일을 떠맡거나 무례하면 실패', boss: '김사원, 메신저 좀 확인하게.', time: 16,
  setup(root, c) {
    /* v7.2: 대화 112편(카테고리 10 · 연속 질문 10) · 판정은 answerId(데이터)로만, 정답 여부는 DOM · CSS 어디에도 적지 않음 */
    if (!document.getElementById('jm-css')) document.head.append(h('style', { id: 'jm-css' }, JM_CSS));
    const T = window.__chatTest || null, D = CH_DATA, A = JM_ART, fast = !!(T && T.fast);
    const dk = T && T.diff || D.diffOf(c.tier, c.relax, Math.random());
    const seed = T && T.seed != null ? T.seed : (Math.random() * 4294967296) >>> 0;
    const g = D.generate(seed, dk, { id: T && T.id, bg: T && T.bg, recent: JM_BAG.recent });
    const SC = g.S; JM_BAG.recent.push(SC.scenarioId); if (JM_BAG.recent.length > 24) JM_BAG.recent.shift();
    const spk = SC.speakerId;
    const st = { state: 'INIT', k: 0, picked: [], seenAtt: new Set(), pane: null, result: null, failType: null };
    const cov = { snd: {}, faces: {}, menus: {}, keys: 0, hover: 0, att: 0 };

    /* ---------- 소리 14종 ---------- */
    let nb = null;
    const noise = (sec, f, vol, when) => { if (opt.muted || !actx) return; try { if (!nb) { nb = actx.createBuffer(1, actx.sampleRate / 2, actx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = actx.createBufferSource(), fl = actx.createBiquadFilter(), gn = actx.createGain(), t1 = actx.currentTime + (when || 0); s.buffer = nb; fl.type = 'bandpass'; fl.frequency.value = f; gn.gain.setValueAtTime(vol, t1); gn.gain.exponentialRampToValueAtTime(.0001, t1 + sec); s.connect(fl); fl.connect(gn); gn.connect(out()); s.start(t1); s.stop(t1 + sec + .05); } catch (e) {} };
    const SND = {
      open: () => { [392, 523, 659].forEach((f, i) => tone(f, .09, 'square', .03, i * .07)); },
      recv: () => { tone(988, .06, 'triangle', .05); tone(1319, .09, 'triangle', .045, .06); },
      type: () => noise(.02, 3600, .035),
      ready: () => tone(1175, .05, 'square', .022),
      hover: () => tone(1568, .02, 'square', .012),
      select: () => { tone(660, .04, 'square', .03); tone(880, .05, 'square', .03, .04); },
      send: () => { noise(.12, 2400, .05); tone(740, .05, 'triangle', .04, .02); tone(1109, .07, 'triangle', .04, .07); },
      read: () => tone(1480, .03, 'sine', .03),
      del: () => { noise(.14, 900, .06); tone(330, .08, 'square', .025, .03); },
      edit: () => { tone(880, .04, 'square', .025); tone(740, .04, 'square', .025, .05); tone(988, .05, 'square', .025, .1); },
      att: () => { noise(.05, 5200, .05); tone(523, .05, 'triangle', .035, .03); },
      modal: () => { noise(.08, 1600, .05); tone(587, .06, 'triangle', .035, .04); },
      menu: () => noise(.03, 4200, .05),
      warn: () => tone(1320, .05, 'square', .03),
      win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .13, 'square', .045, i * .09)); },
      fail: () => { tone(247, .18, 'sawtooth', .045); tone(185, .3, 'sawtooth', .045, .17); noise(.2, 300, .05, .1); } };
    const play = k => { cov.snd[k] = (cov.snd[k] || 0) + 1; SND[k](); };

    /* ---------- 시간 · 얼굴 ---------- */
    const [H0, M0] = g.now.split(':').map(Number);
    const fmtT = add => { const mm = H0 * 60 + M0 + (add || 0), hh = Math.floor(mm / 60) % 24, m = mm % 60; return `${hh < 12 ? '오전' : '오후'} ${hh % 12 || 12}:${String(m).padStart(2, '0')}`; };
    const offStr = SC.context.off;
    const dnBy = {}; for (const k in DN_FACES) dnBy[DN_FACES[k].name] = DN_FACES[k];
    const el = (t, cls, kids, at) => h(t, Object.assign({ class: cls }, at || {}), kids);
    const avatar = (who, face, sm) => {
      const box = el('div', 'jm-av' + (sm ? ' sm' : ''));
      if (who === '지피티') {
        const F = A.FACES[face] || A.FACES.basic; cov.faces[face || 'basic'] = (cov.faces[face || 'basic'] || 0) + 1;
        box.append(h('img', { class: 'f', src: BOSS_FACE[F[0]], alt: '' })); if (F[1]) box.append(h('img', { class: 'ov px', src: A.ov[F[1]], alt: '' })); if (F[2]) box.classList.add(F[2]);
      } else { const f = dnBy[who]; box.append(h('img', { class: 'f', src: f ? f.p64 : BOSS_FACE.idle, alt: '' })); }
      box.dataset.face = face || 'basic'; return box; };

    /* ---------- 화면 뼈대 ---------- */
    const wrap = el('div', 'jm');
    const bgCv = h('canvas', { class: 'jm-bg', width: 426, height: 274 }), bgx = bgCv.getContext('2d');
    /* 위 띠: 미션 · 부제 · 시간 */
    const tmB = h('b', null, '0:16'), tmU = h('u'), tmBox = el('div', 'jm-tm', [h('img', { class: 'px', src: A.ic.clock, alt: '' }), tmB, h('i', null, tmU)]);
    const top = el('div', 'jm-top', [h('img', { class: 'ic px', src: A.ic.msg, alt: '' }), el('div', 'jm-mis', [h('b', null, '일을 받지 않는 답장을 골라라!'), h('span', null, g.sub)]), tmBox]);
    /* 포스트잇: 오늘 할 일 */
    const tasks = SC.context.tasks, nDone = tasks.filter(t => t.done).length;
    const note = el('div', 'jm-note', [h('h4', null, ['오늘 할 일', h('em', null, `퇴근 ${offStr}`)]),
      h('ul', null, tasks.map(t => el('li', t.done ? 'ok' : 'no', [h('img', { class: 'px', src: t.done ? A.ic.check : A.ic.box, alt: '' }), t.done ? h('s', null, t.name) : h('span', null, t.name + ' (진행 중)')]))),
      el('div', 'jm-prog', [h('span', null, `지금 ${g.now}`), h('i', null, h('u', { style: `width:${Math.round(nDone / tasks.length * 100)}%` })), h('span', null, `${nDone}/${tasks.length} 완료`)])]);
    /* 내 상황 */
    const X = SC.context, items = [];
    items.push(['clock', offStr === '18:00' ? '근무 시간 09:00~18:00' : `오늘 근무 종료 ${offStr}`]); X.sched.forEach(t => items.push(['cal', t])); if (X.car) items.push(['car', X.car]); X.away.forEach(t => items.push(['trip', t]));
    X.duty.forEach(t => items.push(['pin', t])); X.notice.forEach(t => items.push(['mega', t])); X.extra.forEach(t => items.push(['dot', t]));
    const ctxCard = el('div', 'jm-ctx', [h('h4', null, ['내 상황', h('em', null, '김사원 · 영업팀')]),
      h('ul', null, items.length > 1 ? items.map(([k, t]) => h('li', null, [h('img', { class: 'px', src: A.ic[k], alt: '' }), h('span', null, t)])) : [h('li', null, [h('img', { class: 'px', src: A.ic.clock, alt: '' }), h('span', null, items[0][1])]), el('li', 'none', [h('img', { class: 'px', src: A.ic.dot, alt: '' }), h('span', null, '그 밖의 일정 없음')])])]);

    /* 메신저 창 */
    const toastAt = (msg, ms) => { const t = el('div', 'jm-toast', msg); mainEl.append(t); setTimeout(() => t.remove(), fast ? 300 : ms || 1400); };
    const shake = n => { n.classList.remove('jm-shake'); void n.offsetWidth; n.classList.add('jm-shake'); };
    const tbBtn = (txt, cls) => { const b = h('button', { class: cls || '', 'aria-label': txt === '×' ? '닫기' : '창 조절' }, txt); b.onclick = () => { play('menu'); toastAt('퇴근 전까지 메신저는 닫을 수 없습니다!'); shake(winEl); }; return b; };
    const tb = el('div', 'jm-tb', [h('img', { class: 'px', src: A.ic.bubble, alt: '', style: 'width:18px;height:18px' }), h('b', null, '지력상사 사내 메신저'), h('span', { class: 'on' }, '온라인'), h('span', { class: 'sp' }), tbBtn('_'), tbBtn('□'), tbBtn('×', 'x')]);
    const badge = h('span', { class: 'bd' }, '');
    const railBtn = (k, ic, lb, extra) => { const b = h('button', { 'data-k': k }, [h('img', { class: 'px', src: A.ic[ic], alt: '' }), lb, extra || null]); b.onclick = () => openPane(k); return b; };
    const rail = el('div', 'jm-rail', [railBtn('msg', 'msg', '메시지', badge), railBtn('notice', 'notice', '공지사항'), railBtn('org', 'org', '조직도'), railBtn('docs', 'docs', '업무자료')]);
    rail.firstChild.classList.add('on');
    /* 대화방 머리 */
    const members = SC.chatType === 'group' ? [...new Set(['지피티', spk, ...SC.dialogueNodes.flatMap(n => n.messages.filter(m => m && m.f).map(m => m.f)), ...['라무', '목츄리', '이투', '한아련']])].slice(0, 6) : null;
    let hdAv = avatar(spk, 'basic');
    const hd = el('div', 'jm-hd', [hdAv, el('div', 'nm', SC.chatType === 'group'
      ? [h('b', null, [SC.room, h('small', null, `${members.length + 1}명`)]), h('span', null, '단체 대화방')]
      : [h('b', null, [spk, h('small', null, `${D.RANK[spk]} · ${D.TEAM[spk]}`)]), h('span', null, '● 대화 가능')]),
      members ? el('div', 'mem', members.slice(1).map(n => h('img', { src: n === '지피티' ? BOSS_FACE.idle : (dnBy[n] || {}).p64, alt: '', title: n }))) : null,
      el('div', 'tools', [h('img', { class: 'px', src: A.ic.search, alt: '' }), h('img', { class: 'px', src: A.ic.phone, alt: '' }), h('img', { class: 'px', src: A.ic.more, alt: '' })])]);
    const list = el('div', 'jm-list'); list.style.backgroundImage = `url(${A.skyline})`;
    const typing = el('div', 'jm-typing', [h('span', { class: 'tw' }, ''), h('i'), h('i'), h('i')]);
    const repLb = el('div', 'lb', [h('span', null, '답장 선택 (1 · 2 · 3)'), h('em', null, '')]);
    const optBox = h('div');
    const rep = el('div', 'jm-rep lock', [repLb, optBox]);
    const mainEl = el('div', 'jm-main', [hd, list, typing, rep]);
    const winEl = el('div', 'jm-win', [tb, el('div', 'jm-body', [rail, mainEl])]);
    wrap.append(bgCv, top, note, ctxCard, winEl);
    root.append(wrap);

    /* ---------- 메시지 그리기 ---------- */
    let lastWho = null, unread = 0;
    const scrollEnd = () => { list.scrollTop = list.scrollHeight; };
    const row = (who, kids, opt2) => {
      opt2 = opt2 || {};
      const me = who === '김사원', cls = 'jm-row ' + (me ? 'me' : who === spk ? 'boss' : 'staff') + (opt2.prev ? ' prev' : '');
      const showHead = !me && lastWho !== who; lastWho = who;
      const tmEl = el('div', 'jm-tm2', opt2.tm || '');
      const col = el('div', 'jm-col', [showHead ? el('div', 'jm-who', [who, h('small', null, who === '지피티' ? '지부장' : D.RANK[who] || '')]) : null, el('div', 'jm-line', [kids, tmEl])]);
      const r = el('div', cls, [me ? null : showHead ? avatar(who, opt2.face || 'basic', true) : el('div', 'sp'), col]);
      list.append(r); scrollEnd(); return { r, tmEl, col }; };
    const bubble = (who, text, opt2) => { const b = el('div', 'jm-bub', text); const o = row(who, b, opt2); o.b = b; return o; };
    const attCard = i => {
      const a = SC.attachments[i]; const card = el('div', 'jm-att', [h('img', { class: 'px', src: /\.xlsx$/.test(a.name) ? A.ic.xls : A.ic.doc, alt: '' }), h('div', null, [h('b', null, a.name), h('span', null, `${a.kb}KB · 첨부파일`)]), h('em', null, '미리보기')]);
      card.onclick = () => openAtt(i, card); return card; };
    const quote = (m) => el('div', 'jm-bub', [h('span', { class: 'q' }, [h('b', null, m.q[0] + ' '), m.q[1]]), m.t]);
    /* 이전 대화(흐리게) */
    if (SC.previousMessages.length) {
      list.append(el('div', 'jm-day', '이전 대화'));
      SC.previousMessages.forEach(([who, text, tm]) => bubble(who, text, { prev: 1, tm }));
    }
    list.append(el('div', 'jm-day', `오늘 · ${fmtT(0)}`));
    lastWho = null;

    /* 한 메시지 내보내기 → 걸리는 시간(초) */
    const typeOn = (who, on) => { typing.classList.toggle('on', on); typing.firstChild.textContent = on ? `${who === '지피티' ? '지부장님' : who + ' ' + (D.RANK[who] || '') + '님'}이 입력 중입니다...` : ''; };
    let typeT = 0;
    const emit = (m, mi, then) => {
      const who = m && m.f ? m.f : spk, txt = typeof m === 'string' ? m : m.t || m.del || (m.ed && m.ed[0]) || (m.att != null ? SC.attachments[m.att].name : '');
      const dur = fast ? .01 : D.typing(txt);
      typeOn(who, true); const tick = c.every(130, () => play('type'));
      typeT = c.after(dur * 1000, () => {
        clearInterval(tick); typeOn(who, false);
        const tm = fmtT(st.k);
        const face = st.k === 0 && mi === 0 ? (SC.isTrick ? 'meaningful' : 'smile') : 'basic';
        if (typeof m === 'string') bubble(who, m, { tm, face });
        else if (m.q) row(who, quote(m), { tm, face });
        else if (m.att != null) { row(who, attCard(m.att), { tm, face }); play('att'); }
        else if (m.del) { const o = bubble(who, m.del, { tm, face }); play('recv'); unread++; badge.textContent = unread;
          return c.after(fast ? 5 : 1100, () => { o.b.textContent = '삭제된 메시지입니다.'; o.b.classList.add('del'); play('del'); then(); }); }
        else if (m.ed) { const o = bubble(who, m.ed[0], { tm, face }); play('recv'); unread++; badge.textContent = unread;
          return c.after(fast ? 5 : 1150, () => { o.b.replaceChildren(m.ed[1], h('span', { class: 'ed' }, '(수정됨)')); o.b.classList.add('edited'); play('edit'); scrollEnd(); then(); }); }
        else bubble(who, m.t, { tm, face });
        play('recv'); unread++; badge.textContent = unread;
        then(); }); };
    const ICS = ['pen', 'bubble', 'plane'];
    let curOpts = [];
    const renderOpts = (k, enabled) => {
      curOpts = enabled ? g.order[k] : [];
      optBox.replaceChildren(...(enabled ? curOpts.map((o, i) => {
        const b = h('button', { class: 'jm-opt', 'data-i': i + 1, 'aria-label': `${i + 1}번 답장: ${o.text}` }, [h('span', { class: 'n' }, String(i + 1)), h('img', { class: 'px', src: A.ic[ICS[i]], alt: '' }), h('span', null, o.text)]);
        b.onclick = () => pick(i); b.onmouseenter = () => { if (st.state === 'PLAYING') { cov.hover++; play('hover'); } }; return b; })
        : [0, 1, 2].map(i => { const b = h('button', { class: 'jm-opt wait', disabled: '' }, [h('span', { class: 'n' }, String(i + 1)), h('span', null, '메시지를 끝까지 읽는 중…')]); return b; })));
      rep.classList.toggle('lock', !enabled);
      repLb.lastChild.textContent = SC.multiStep ? `질문 ${k + 1} / ${SC.dialogueNodes.length}` : '';
    };

    /* 한 질문(노드) 진행: 입력 중에는 시계 멈춤 */
    const runNode = k => {
      st.k = k; st.state = 'READING'; c.pause(true); renderOpts(k, false);
      const ms = SC.dialogueNodes[k].messages; let i = 0;
      const next = () => { if (c.over) return; if (i < ms.length) { const m = ms[i]; emit(m, i++, () => c.after(fast ? 1 : 260, next)); return; }
        st.state = 'PLAYING'; c.pause(false); renderOpts(k, true); play('ready'); scrollEnd(); };
      next(); };

    /* ---------- 결과 ---------- */
    const resPanel = (ok, face, title, sub, q, stamp) => {
      const p = el('div', 'jm-res ' + (ok ? 'ok' : 'bad'), [(() => { const a = avatar(spk, face); a.classList.add('face'); return a; })(), h('b', null, title), h('span', null, sub), q ? h('q', null, q) : null, el('div', 'jm-stamp' + (ok ? ' ok' : ''), stamp)]);
      mainEl.append(p); return p; };
    const pick = i => {
      if (st.state !== 'PLAYING') return;
      const o = curOpts[i]; if (!o) return;
      st.state = 'SENDING'; c.pause(true); play('select'); st.picked.push(o.answerId);
      [...optBox.children].forEach((b, j) => { b.disabled = true; if (j === i) b.classList.add('pick'); });
      const k = st.k, j = D.judge(SC, k, o.answerId);
      c.after(fast ? 1 : 150, () => {
        const me = bubble('김사원', o.text, { tm: '전송 중…' }); play('send'); unread = 0; badge.textContent = '';
        c.after(fast ? 1 : 300, () => { me.tmEl.replaceChildren(h('span', null, '전송 완료'), h('span', null, fmtT(k)));
          c.after(fast ? 1 : 300, () => { me.tmEl.replaceChildren(h('span', { class: 'rd' }, '읽음'), h('span', null, fmtT(k))); play('read');
            typeOn(spk, true); const tick = c.every(130, () => play('type'));
            c.after(fast ? 1 : j.ok ? 650 : 750, () => { clearInterval(tick); typeOn(spk, false); react(o, j, k); }); }); }); });
    };
    const react = (o, j, k) => {
      if (j.ok && !j.last) {
        bubble(spk, j.line, { tm: fmtT(k + 1), face: 'meaningful' }); play('recv'); { const n2 = avatar(spk, 'meaningful'); hdAv.replaceWith(n2); hdAv = n2; }
        /* 다음 질문으로: 써 버린 시간 일부를 돌려줌(최대 6초) */
        const back = Math.min(6, Math.floor(c.elapsed() / 1000)); if (back > 0) c.addTime(back);
        c.after(fast ? 1 : 500, () => runNode(k + 1)); return; }
      if (j.ok) {
        const n = SC.dialogueNodes[k], line = n.reply || g.win, face = pick2(['giveup', 'worried', 'bye', 'basic']);
        bubble(spk, line, { tm: fmtT(k + 1), face }); play('recv');
        st.state = 'SUCCESS'; st.result = 'win';
        c.after(fast ? 1 : 900, () => { play('win'); resPanel(true, face, '추가 업무 방어 성공!', '퇴근 시간이 지켜졌습니다!', null, '정시\n퇴근');
          c.after(fast ? 30 : 1500, () => c.win()); });
        return; }
      const F = D.FAIL[j.type];
      bubble(spk, F.line, { tm: fmtT(k + 1), face: F.face }); play('recv');
      st.state = 'FAILED'; st.result = 'fail'; st.failType = j.type;
      c.after(fast ? 1 : 900, () => { play('fail'); shake(winEl);
        resPanel(false, F.face, '퇴근 실패!', j.res, o.text, j.type === 'A' || j.type === 'D' ? '추가\n업무' : j.type === 'B' ? '면담\n요청' : '반려');
        c.after(fast ? 30 : 1600, () => c.fail(`“${o.text}”\n${j.res}`)); });
    };
    const pick2 = a => a[Math.floor(Math.random() * a.length)];

    /* ---------- 덧창: 공지 · 조직도 · 업무자료 · 첨부 ---------- */
    let paneEl = null, modalEl = null;
    const closePane = () => { if (paneEl) { paneEl.remove(); paneEl = null; } st.pane = null; [...rail.children].forEach(b => b.classList.toggle('on', b.dataset.k === 'msg')); };
    const openPane = k => {
      if (st.state === 'SUCCESS' || st.state === 'FAILED' || c.over) return;
      play('menu'); cov.menus[k] = (cov.menus[k] || 0) + 1; closePane(); if (k === 'msg') { scrollEnd(); return; }
      st.pane = k; [...rail.children].forEach(b => b.classList.toggle('on', b.dataset.k === k));
      const close = h('button', null, '대화로 돌아가기'); close.onclick = () => { play('menu'); closePane(); };
      let body;
      if (k === 'notice') body = [...X.notice.map(t => h('p', null, ['📢 ', h('b', null, t)])), h('p', null, '· 12월 사내 보안 교육: 이번 주 금요일 15:00(대회의실)'), h('p', null, '· 1층 카페 원두 교체 안내'), h('p', null, '· 주차장 3층 도색 공사: 다음 주 월요일')];
      else if (k === 'org') {
        const team = (nm, ppl) => el('div', 'tm', [h('b', null, nm), ...ppl.map(n => el('div', 'pp' + (X.away.length && n === '김사원' ? '' : ''), [h('img', { src: (dnBy[n] || {}).p64 || BOSS_FACE.idle, alt: '' }), h('span', null, `${n} ${D.RANK[n]}`)]))]);
        body = [el('div', 'jm-boss', [h('img', { src: BOSS_FACE.idle, alt: '' }), h('span', null, [h('b', null, '지피티 지부장'), ' · 부장실'])]),
          el('div', 'jm-org', [team('총무팀', ['한아련', '메루', '모나양']), team('영업팀', ['라무', '목츄리', '이투']), team('개발팀', ['김병살', '싱유', '김쿼카'])]),
          h('p', { style: 'margin-top:8px;color:#5a6178' }, '나: 김사원 · 영업팀 사원')]; }
      else body = [h('p', null, h('b', null, '오늘 할 일')), ...tasks.map(t => h('p', null, `${t.done ? '✔' : '□'} ${t.name}${t.done ? '' : ' (진행 중)'}`)),
        ...(X.duty.length ? [h('p', null, h('b', null, '내 담당 업무')), ...X.duty.map(t => h('p', null, '📌 ' + t))] : []),
        h('p', null, h('b', null, '받은 첨부파일')), ...(SC.attachments.length ? SC.attachments.map((a, i) => { const p = h('p', null, [`📎 ${a.name} (${a.kb}KB) `]); const b = h('button', { style: 'font:inherit;font-size:11px;border:2px solid #1d2233;background:#fff;cursor:pointer' }, '열기'); b.onclick = () => openAtt(i); p.append(b); return p; }) : [h('p', { style: 'color:#5a6178' }, '없음')])];
      paneEl = el('div', 'jm-pane', [h('h5', null, [{ notice: '공지사항', org: '조직도', docs: '업무자료' }[k], h('span', { class: 'sp' }), close]), el('div', 'pb', body)]);
      mainEl.append(paneEl); };
    const closeModal = () => { if (modalEl) { modalEl.remove(); modalEl = null; } };
    const openAtt = (i, card) => {
      if (st.state === 'SUCCESS' || st.state === 'FAILED' || c.over) return;
      closeModal(); play('modal'); cov.att++; st.seenAtt.add(i); if (card) card.classList.add('seen');
      list.querySelectorAll('.jm-att').forEach(n => { if (n.querySelector('b').textContent === SC.attachments[i].name) { n.classList.add('seen'); n.querySelector('em').textContent = '확인함'; } });
      const a = SC.attachments[i], x = h('button', { 'aria-label': '닫기' }, '×'); x.onclick = () => { play('menu'); closeModal(); };
      const body = a.head ? h('table', null, [h('tr', null, a.head.map(t => h('th', null, t))), ...a.rows.map(r => h('tr', null, r.map(t => h('td', null, t))))]) : h('div', null, a.lines.map(t => el('div', 'ln', t)));
      modalEl = el('div', 'jm-modal', [h('h5', null, [h('img', { class: 'px', src: /\.xlsx$/.test(a.name) ? A.ic.xls : A.ic.doc, alt: '', style: 'width:18px;height:16px' }), a.name, h('span', { class: 'sp' }), x]), el('div', 'pb', body), el('div', 'ft', `${a.kb}KB · 미리보기 (Esc로 닫기)`)]);
      wrap.append(modalEl); };

    /* ---------- 키보드 ---------- */
    c.on(document, 'keydown', e => {
      if (e.repeat) return;
      if (e.key === 'Escape') { if (modalEl) closeModal(); else if (paneEl) closePane(); else return; e.preventDefault(); return; }
      if (/^[123]$/.test(e.key) && st.state === 'PLAYING') { e.preventDefault(); cov.keys++; if (modalEl) closeModal(); if (paneEl) closePane(); pick(+e.key - 1); }
    });

    /* ---------- 시계 · 배경 ---------- */
    let t = 0, acc = 1, lastWhole = 99;
    c.frame(dt0 => {
      const dt = dt0 / (c.speed || 1); t += dt; acc += dt;
      const rem = Math.max(0, (c.limit - c.elapsed()) / 1000), whole = Math.ceil(rem);
      tmB.textContent = `0:${String(whole).padStart(2, '0')}`; tmU.style.transform = `scaleX(${(rem / (c.limit / 1000)).toFixed(4)})`;
      const reading = st.state === 'READING' || st.state === 'SENDING';
      tmBox.classList.toggle('hold', reading);
      const warn = rem <= 5 && st.state === 'PLAYING'; tmBox.classList.toggle('warn', warn); winEl.classList.toggle('warn', warn);
      if (warn && whole < lastWhole && whole > 3) play('warn'); lastWhole = whole;
      /* 시간 초과: 지부장 반응을 보여 주고 끝냄(공통 시간 초과보다 한 박자 먼저) */
      if (st.state === 'PLAYING' && rem <= .12) {
        st.state = 'FAILED'; st.result = 'fail'; st.failType = 'G'; c.pause(true);
        [...optBox.children].forEach(b => { b.disabled = true; });
        bubble(spk, D.FAIL.G.line, { tm: fmtT(st.k + 1), face: D.FAIL.G.face }); play('fail');
        resPanel(false, D.FAIL.G.face, '퇴근 실패!', D.FAIL.G.res, null, '시간\n초과');
        c.after(fast ? 30 : 1300, () => c.fail(D.FAIL.G.res)); }
      if (acc >= 1 / 8) { acc = 0; A.bg(bgx, g.bg, t); }
    });

    /* ---------- 시작: 창 열림 → 첫 메시지(입력 중에는 시계 멈춤) ---------- */
    c.pause(true); A.bg(bgx, g.bg, 0); renderOpts(0, false);
    c.after(fast ? 1 : 180, () => { winEl.classList.add('open'); play('open'); });
    c.after(fast ? 2 : 520, () => runNode(0));

    window.__toegun = window.__toegun || {};
    window.__toegun.chat = {
      st: () => ({ state: st.state, id: SC.scenarioId, cat: SC.category, diff: SC.difficulty, dk, trick: SC.trickType, k: st.k, nodes: SC.dialogueNodes.length, bg: g.bg, now: g.now, sub: g.sub, result: st.result, failType: st.failType, picked: st.picked, pane: st.pane, att: [...st.seenAtt], cov, limit: c.limit, elapsed: c.elapsed() }),
      opts: () => curOpts.map(o => ({ id: o.answerId, text: o.text, code: o.code })),
      answer: () => (curOpts.findIndex(o => o.isCorrect)), pick, openPane, openAtt, closePane, closeModal };
    c.cleanup(() => { clearTimeout(typeT); window.__chatLast = { id: SC.scenarioId, result: st.result, failType: st.failType, picked: st.picked.slice(), nodes: SC.dialogueNodes.length }; if (window.__toegun && window.__toegun.chat) delete window.__toegun.chat; });
  } };
