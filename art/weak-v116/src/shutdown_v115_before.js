G.shutdown = { id: 'shutdown', name: '컴퓨터 종료', cmd: '창을 전부 닫고 시스템을 종료하라', hint: '버튼 글자를 끝까지 읽을 것 · 잘못 고르면 업무 창이 늘어남 · 최소화는 닫기가 아님', boss: '컴퓨터는 끄고 가야지. 전기세가 얼만데.', time: 32, need: 18,
  setup(root, c) {
    /* v3.6: a real office desktop. Four work windows to start with, as before; each close asks a question read from data (button order is shuffled,
       the answer is the action, never the position). A wrong pick opens more work (at most 3 extra windows) instead of ending the job */
    if (!document.getElementById('sd-css')) document.head.append(h('style', { id: 'sd-css' }, SD_CSS));
    const A = SDI.get(), K = SD_PROG, T = SD_TXT, SPAWN_MAX = 3;
    const ui = h('div', { class: 'sd' }); root.append(ui);
    let z = 10, wins = [], dlg = null, menu = null, toast = null, busy = false, over = false, spawned = 0, restarts = 0, total = 0, closed = 0, right = 0, wrong = 0, avoided = 0, pops = 0, t0 = performance.now(), tipT = 0, tipI = 0, minute = 54, toastAt = rand(3.5, 6), toastDone = false;
    const used = {};
    const wall = h('div', { class: 'sd-wall' }); wall.style.backgroundImage = `url(${A.url.wall})`;
    const ICONS2 = [['pc', '내 PC'], ['folder', '업무자료'], ['mail', '사내 메일', 'mail'], ['msg', '사내 메신저', 'msg'], ['approval', '전자결재', 'apv'], ['excel', '엑셀', 'excel'], ['hwp', '한글 문서', 'hwp'], ['ppt', '프레젠테이션', 'ppt'], ['memo', '메모장', 'memo'], ['cal', '일정 관리', 'cal'], ['group', '그룹웨어'], ['security', '사내 보안', 'sec'], ['trash', '휴지통'], ['hr', '인사관리'], ['settings', '시스템 설정']];
    const iconsEl = h('div', { class: 'sd-icons' }, ...ICONS2.map(([ic, label, prog]) => { const b = h('button', { class: 'sd-ico', type: 'button', title: prog ? '두 번 눌러 열기' : label }, h('img', { class: 'px', src: A.url[ic], alt: '' }), label); b.addEventListener('click', () => { iconsEl.querySelectorAll('.sel').forEach(e => e.classList.remove('sel')); b.classList.add('sel'); }); b.addEventListener('dblclick', () => { if (prog) launch(prog, true); else if (ic === 'trash' || ic === 'pc' || ic === 'folder') note(`「${label}」은 업무 창이 아닙니다.`); }); return b; }));
    const progEl = h('i'), stEl = h('span', null, '업무 프로그램 정리 중'), leftEl = h('em'), tipEl = h('div', { class: 'sd-tip' }, T.tips[0]);
    const hud = h('div', { class: 'sd-hud' }, h('b', null, stEl, leftEl), h('div', { class: 'sd-prog' }, progEl), tipEl);
    const taskBtns = h('div', { style: 'display:flex;gap:4px;flex:1;min-width:0' });
    const clockEl = h('b', null, `금 오후 5:${minute}`);
    const startBtn = h('button', { class: 'sd-start', type: 'button' }, h('img', { class: 'px', src: A.url.logo, alt: '' }), '시작');
    const task = h('div', { class: 'sd-task' }, startBtn, h('div', { class: 'sd-srch' }, h('img', { class: 'px', src: A.url.search, alt: '' }), '검색'), taskBtns, h('div', { class: 'sd-tray' }, h('img', { class: 'px', src: A.url.network, alt: '네트워크 연결됨' }), h('img', { class: 'px', src: A.url.speaker, alt: '스피커' }), h('img', { class: 'px', src: A.url.bell, alt: '알림' }), clockEl));
    ui.append(wall, iconsEl, hud, task);
    c.on(ui, 'scroll', () => { ui.scrollTop = 0; ui.scrollLeft = 0; });
    /* ---- sounds ---- */
    const snd = { open: () => { tone(660, .04, 'square', .03); tone(990, .05, 'square', .03, .05); }, close: () => tone(520, .05, 'triangle', .04), ok: () => { tone(880, .06, 'square', .035); tone(1320, .08, 'square', .035, .07); }, bad: () => { tone(180, .14, 'sawtooth', .06); tone(140, .16, 'sawtooth', .05, .1); }, pop: () => tone(740, .05, 'sine', .05), msg: () => { tone(1046, .06, 'sine', .05); tone(1318, .08, 'sine', .05, .08); }, save: () => tone(1200, .05, 'square', .03), stamp: () => tone(110, .07, 'square', .06), boot: () => [262, 330, 392, 523].forEach((f, i) => tone(f, .12, 'triangle', .04, i * .1)), off: () => [523, 392, 262, 131].forEach((f, i) => tone(f, .16, 'triangle', .045, i * .14)) };
    const note = txt => { tipEl.textContent = txt; tipT = 4; };
    const mark = (ok, x, y) => { const m = h('div', { class: 'sd-mark' }, h('img', { class: 'px', src: A.url[ok ? 'ok' : 'error'], alt: '' })); m.style.left = x + 'px'; m.style.top = y + 'px'; ui.append(m); c.after(520, () => m.remove()); };
    const live = () => wins.filter(w => !w.dead);
    const refresh = () => {
      const n = live().length; leftEl.textContent = n ? `남은 창 ${n}개` : '정리 완료';
      stEl.textContent = n ? '업무 프로그램 정리 중' : '시스템 종료 준비 중'; progEl.style.width = Math.round(total ? closed / total * 90 : 0) + '%';
      const top = live().filter(w => !w.min).sort((a, b) => b.z - a.z)[0];
      for (const w of live()) { w.el.classList.toggle('inact', w !== top); w.tb.classList.toggle('act', w === top); w.tb.classList.toggle('mn', w.min); }
    };
    const focus = w => { w.z = ++z; w.el.style.zIndex = w.z; if (w.min) { w.min = false; w.el.classList.remove('min'); } refresh(); };
    /* ---- program bodies ---- */
    const BODY = {
      mail: s => h('div', { class: 'p-mail' }, h('ul', null, h('li', { class: 'on' }, `받은메일함 (${s.unread})`), h('li', null, '보낸메일함'), h('li', null, '임시보관함'), h('li', null, '중요메일 ★'), h('li', null, '첨부파일')), h('div', null, h('div', { class: 'q' }), ...shuffle(T.mail.slice()).slice(0, 5).map((t, i) => h('div', { class: 'row' + (i < 3 ? ' un' : '') + (t.includes('지부장') || t.includes('긴급]') ? ' hot' : '') }, h('u'), h('b', null, t), h('i', null, `오후 ${5 - (i >> 1)}:${String(42 - i * 9 + 60).slice(-2)}`))))),
      msg: () => { const b2 = shuffle(T.boss.slice()), m = pick(T.mates); return h('div', { class: 'p-msg' }, h('div', { class: 'm' }, h('img', { src: BOSS_FACE.smug, alt: '지부장' }), h('div', null, '지부장 · 오후 5:49', h('p', null, b2[0]))), h('div', { class: 'm' }, h('s', { style: `background:${m[1]}` }, m[0].slice(-1)), h('div', null, `${m[0]} · 오후 5:51`, h('p', null, m[2]))), h('div', { class: 'm' }, h('img', { src: BOSS_FACE.idle, alt: '지부장' }), h('div', null, '지부장 · 오후 5:53', h('p', null, b2[1]))), h('div', { class: 'in' }, '메시지 입력…')); },
      excel: s => { const rows = shuffle(T.xls.slice()).slice(0, 5); return h('div', { class: 'p-xls' }, h('div', { class: 'rib' }, ...['파일', '홈', '삽입', '수식', '데이터', '검토'].map(x => h('span', null, x))), h('div', { class: 'fx' }, 'fx  =SUM(B2:B6)'), h('table', null, h('tr', null, h('th', null, '구분'), h('th', null, '금액'), h('th', null, '승인 상태'), h('th', null, '비고')), ...rows.map(r2 => h('tr', null, h('td', null, r2[0]), h('td', { class: 'n' + (r2[1][0] === '#' ? ' e' : '') }, r2[1]), h('td', { class: r2[2][0] === '#' ? 'e' : r2[2] === '반려' || r2[2] === '수정 요청' ? 'e memo' : '' }, r2[2]), h('td', { class: r2[3] ? 'memo' : '' }, r2[3]))), h('tr', { class: 'sum' }, h('td', null, '합계'), h('td', { class: 'n' }, s.saved ? '1,926,500' : '#REF!'), h('td', null, s.saved ? '' : '확인 필요'), h('td', null, '')))); },
      hwp: () => { const it = shuffle(T.hwp.slice()).slice(0, 5); return h('div', { class: 'p-hwp' }, h('div', { class: 'tb' }, h('span', null, '맑은 고딕'), h('span', null, '11'), h('span', null, '가'), h('span', null, '가̲'), h('span', null, '표')), h('div', { class: 'pg' }, h('h5', null, '업무보고서 검토 의견'), ...it.map((t, i) => h('label', null, h('i', { class: i < 1 ? 'c' : '' }), t)))); },
      ppt: () => { const t = pick(T.ppt), a = irand(30, 55), b = irand(15, 30); return h('div', { class: 'p-ppt' }, h('div', { class: 'th' }, h('i', { class: 'on' }), h('i'), h('i'), h('i')), h('div', { class: 'sl' }, h('h5', null, t), h('div', { class: 'pie', style: `background:conic-gradient(#3f7fd9 0 ${a}%,#F2BB66 0 ${a + b}%,#C65A32 0)` }), h('small', null, '매출 +12.4%', h('br'), '영업이익 +8.1%', h('br'), '비용 −3.7%'), h('div', { class: 'bar' }, ...[18, 26, 22, 34, 30].map(v => h('i', { style: `height:${v}px` }))), h('b', { class: 'stamp' }, '최종본', h('br'), '(수정 요청됨)'))); },
      apv: () => h('div', { class: 'p-apv' }, h('div', { class: 'line' }, h('div', null, '담당', h('b', null, '김사원')), h('div', null, '팀장', h('b', null, '라무')), h('div', null, '지부장', h('b', { class: 'em' }, '대기'))), h('div', { class: 'row hot' }, h('span', null, '퇴근 승인 요청서'), h('i', null, '결재 대기 (지부장)')), ...shuffle(T.apv.slice()).slice(0, 4).map(([d, st]) => h('div', { class: 'row' }, h('span', null, d), h('i', null, st)))),
      memo: () => { const td = T.todo; return h('div', { class: 'p-memo' }, h('b', null, '오늘 할 일'), h('br'), ...td.map((x, i) => [i < 3 ? h('s', null, '· ' + x) : h('span', null, '· ' + x), h('br')]).flat(), h('span', null, '· 반드시 퇴근하기'), h('em', null, '※ ' + pick(T.hint))); },
      cal: () => h('div', { class: 'p-cal' }, ...T.cal.map(([tm, ev, k]) => h('div', { class: 'row' + (k ? ' ' + k : '') }, h('b', null, tm), h('span', null, ev)))),
      upd: () => h('div', { class: 'p-upd' }, h('img', { class: 'px', src: A.url.update, alt: '' }), h('div', null, h('span', { class: 'sd-tag opt' }, '선택 업데이트'), h('p', null, '업무 시스템 업데이트가 준비되었습니다.'), h('div', { class: 'sd-pbar' }, h('i', { style: 'width:73%' })), h('small', null, '다운로드 73% · 설치하면 약 47분 걸립니다.'), h('small', null, '종료하기 전에 업데이트를 권장합니다.'))),
      sec: s => h('div', { class: 'p-sec' }, h('img', { class: 'px', src: A.url.security, alt: '' }), h('div', null, h('span', { class: 'sd-tag ' + (s.req ? 'req' : 'opt') }, s.req ? '필수 · 업무 문서 백업' : '선택 · 정기 보안 검사'), h('p', null, s.req ? '업무 문서 백업 여부를 확인해주세요.' : '정기 보안 검사가 예정되어 있습니다.'), h('div', { class: 'sd-pbar' }, h('i', { style: `width:${s.req ? 64 : 0}%` })), h('small', null, s.req ? '백업 64% · 끝까지 마친 뒤 종료할 수 있습니다.' : 'USB 장치가 연결되어 있습니다.'))),
    };
    /* ---- windows ---- */
    const spots = [[164, 10], [300, 60], [420, 120], [210, 190], [470, 20], [340, 230], [180, 110], [500, 170], [260, 30], [390, 200], [230, 250], [450, 80]];
    const make = (p, at) => {
      const P = K[p], s = { p, name: P.n, file: pick(P.files), unread: irand(5, 12), saved: Math.random() < .5, req: Math.random() < .5 };
      const title = h('span', null, `${P.n} — ${s.file}${p === 'excel' && !s.saved ? ' *' : ''}`);
      const bMin = h('button', { type: 'button', 'aria-label': '최소화' }, '–'), bMax = h('button', { type: 'button', 'aria-label': '최대화' }, '□'), bX = h('button', { class: 'x', type: 'button', 'aria-label': `${P.n} 닫기` }, '×');
      const bar = h('div', { class: 'sd-bar', style: `background:${P.col}` }, h('img', { class: 'px', src: A.url[P.ic], alt: '' }), title, bMin, bMax, bX);
      const st = h('div', { class: 'sd-status' + (p === 'excel' && !s.saved ? ' warn' : '') }, h('span', null, p === 'excel' ? (s.saved ? '저장됨 · 오후 5:41' : '저장 안 됨 · 변경 내용 있음') : p === 'sec' ? (s.req ? '필수 검사 진행 중' : '선택 검사 대기') : p === 'upd' ? '선택 업데이트' : '준비'), h('span', null, '100%'));
      /* every window opens fully on screen, so its × is always reachable */
      const sp = at || spots[(wins.length * 5) % spots.length], ww = p === 'excel' || p === 'mail' ? 372 : 336, wh = p === 'upd' || p === 'sec' ? 190 : 236;
      const el = h('div', { class: 'sd-win', style: `left:${clamp(sp[0] + irand(-10, 10), 156, 852 - ww - 6)}px;top:${clamp(sp[1] + irand(-6, 6), 4, 502 - wh - 6)}px;width:${ww}px;height:${wh}px` }, bar, h('div', { class: 'sd-body' }, BODY[p](s)), st);
      const tb = h('button', { class: 'sd-tbtn', type: 'button', title: P.n }, h('img', { class: 'px', src: A.url[P.ic], alt: '' }), P.n);
      const w = { p, s, el, tb, z: 0, min: false, dead: false };
      el.addEventListener('pointerdown', () => { if (!dlg) focus(w); });
      bMin.addEventListener('click', e => { e.stopPropagation(); if (dlg) return; w.min = true; el.classList.add('min'); note('최소화한 창도 열린 창입니다.'); refresh(); });
      bMax.addEventListener('click', e => { e.stopPropagation(); if (!dlg) el.classList.toggle('max'); });
      bX.addEventListener('click', e => { e.stopPropagation(); if (!dlg && !busy) ask(w); });
      tb.addEventListener('click', () => { if (dlg) return; const top = live().filter(x => !x.min).sort((a, b) => b.z - a.z)[0]; if (w === top) { w.min = true; el.classList.add('min'); refresh(); } else focus(w); });
      /* drag by the title bar; the window always keeps its bar on screen */
      bar.addEventListener('pointerdown', e => { if (e.target.closest('button') || dlg || el.classList.contains('max')) return; const q0 = pt(e, ui), x0 = el.offsetLeft, y0 = el.offsetTop; bar.setPointerCapture(e.pointerId); bar.style.cursor = 'grabbing';
        const mv = ev => { const q = pt(ev, ui); el.style.left = clamp(x0 + q[0] - q0[0], -el.offsetWidth + 80, 852 - 80) + 'px'; el.style.top = clamp(y0 + q[1] - q0[1], 0, 548 - 46 - 30) + 'px'; };
        const up = () => { bar.removeEventListener('pointermove', mv); bar.removeEventListener('pointerup', up); bar.style.cursor = ''; };
        bar.addEventListener('pointermove', mv); bar.addEventListener('pointerup', up); });
      ui.insertBefore(el, task); taskBtns.append(tb); wins.push(w); total++; focus(w); snd.open();
      return w;
    };
    const kill = w => { w.dead = true; w.el.classList.add('closing'); w.tb.remove(); c.after(170, () => w.el.remove()); closed++; refresh(); };
    /* open a program from an icon or as the result of a wrong pick. One window per program: an open one is brought to the front instead */
    const launch = (p, byIcon) => {
      const cur = live().find(w => w.p === p);
      if (cur) { focus(cur); cur.el.classList.remove('bad'); void cur.el.offsetWidth; cur.el.classList.add('bad'); return false; }
      if (!byIcon && spawned >= SPAWN_MAX) return false;
      if (!byIcon) spawned++;
      make(p); if (byIcon) note('끝낸 업무를 다시 열었습니다. 다시 닫아야 합니다.'); return true;
    };
    /* ---- popups ---- */
    const modal = (o) => {
      pops++; snd.pop();
      const btns = h('div', { class: 'sd-btns' }), box = h('div', { class: 'sd-dlg', role: 'dialog', 'aria-modal': 'true' }, h('div', { class: 'sd-bar', style: `background:${o.col || '#526A8D'}` }, h('img', { class: 'px', src: A.url[o.ic] || A.url.warn, alt: '' }), h('span', null, o.title)), h('div', { class: 'sd-dlg-in' }, h('img', { class: 'px', src: A.url[o.ic] || A.url.warn, alt: '' }), h('div', null, h('p', null, o.body), o.sub ? h('small', null, o.sub) : null)), btns);
      (o.keep ? o.btns : shuffle(o.btns.slice())).forEach(([t, act]) => { const b = h('button', { type: 'button' }, t); b.addEventListener('click', () => { if (busy || over) return; o.on(act, t, box, b); }); btns.append(b); });
      dlg = h('div', { class: 'sd-dlgb' }, box); ui.append(dlg); c.after(30, () => { const f = btns.querySelector('button'); if (f) f.focus({ preventScroll: true }); });
      return box;
    };
    const shut = () => { if (dlg) { dlg.remove(); dlg = null; } };
    const wrongPick = (box, msg) => { wrong++; snd.bad(); box.classList.remove('bad'); void box.offsetWidth; box.classList.add('bad'); note(msg); };
    const ask = w => {
      const s = w.s, fits = q => (q.p === w.p || (q.p === '*' && w.p !== 'excel' && w.p !== 'sec' && w.p !== 'upd')) && (!q.ok || q.ok(s));
      let list = SD_POP.filter(q => fits(q) && (used[q.id] || 0) < 2); if (!list.length) list = SD_POP.filter(fits);
      const mine = list.filter(q => q.p !== '*');
      const q = mine.length && Math.random() < .78 ? pick(mine) : pick(list); used[q.id] = (used[q.id] || 0) + 1;
      modal({ title: q.title, ic: q.ic, col: K[w.p].col, body: q.body(s), sub: q.sub, btns: q.btns, on: (act, t, box) => {
        const r = w.el.getBoundingClientRect(), ur = ui.getBoundingClientRect(), k = ui.offsetWidth / ur.width, mx = (r.left - ur.left + r.width / 2) * k, my = (r.top - ur.top + 16) * k;
        if (act === 'close') { right++; shut(); snd.ok(); mark(true, mx, my); kill(w); return; }
        if (act === 'scan') { right++; busy = true; box.querySelectorAll('button').forEach(b => b.disabled = true); const bar2 = h('div', { class: 'sd-pbar', style: 'margin:0 16px 12px' }, h('i', { style: 'width:0;transition:width .9s linear' })); box.append(bar2); c.after(30, () => bar2.firstChild.style.width = '100%'); snd.save(); c.after(950, () => { busy = false; shut(); snd.ok(); mark(true, mx, my); kill(w); }); return; }
        if (act.startsWith('fail:')) { wrong++; snd.bad(); c.fail(`“${t}”을(를) 골랐습니다.\n${act.slice(5)}`); return; }
        if (act === 'restart') { wrong++; shut(); reboot(`“${t}” — 업데이트를 설치하고 다시 시작합니다…`); return; }
        shut();
        if (act === 'stay') { wrongPick(w.el, `“${t}” — 창이 그대로 남았습니다.`); return; }
        if (act === 'reopen') { wrong++; snd.bad(); kill(w); closed--; total--; c.after(200, () => { const nw = make(w.p, [w.el.offsetLeft, w.el.offsetTop]); nw.el.classList.add('bad'); }); note(`“${t}” — 창이 다시 열렸습니다.`); return; }
        if (act.startsWith('spawn:')) { wrongPick(w.el, ''); const p2 = act.slice(6), ok2 = launch(p2); note(ok2 ? `“${t}” — 새 업무 창 「${K[p2].n}」이 열렸습니다.` : `“${t}” — 업무가 늘어날 뻔했습니다. 창은 그대로입니다.`); if (ok2) { const nw = live().find(x => x.p === p2); if (nw) { nw.tb.classList.add('ping'); } } return; }
      } });
    };
    /* the restart trap: a short boot, then up to two finished programs open again (only on the first restart) */
    const reboot = msg => {
      busy = true; closeMenu(); snd.boot();
      const bt = h('div', { class: 'sd-boot' }, h('div', null, h('img', { class: 'px', src: A.url.logo, alt: '' }), msg, h('br'), '지력상사 업무 시스템을 시작하는 중…')); ui.append(bt);
      c.after(1100, () => { bt.remove(); busy = false; const back = restarts++ ? [] : shuffle(Object.keys(K).filter(p => !live().some(w => w.p === p))).slice(0, 2); back.forEach(p => make(p)); note(back.length ? `다시 시작했더니 「${back.map(p => K[p].n).join('」, 「')}」이(가) 다시 열렸습니다.` : '다시 시작했습니다. 다시 시작은 퇴근이 아닙니다.'); refresh(); });
    };
    /* ---- start menu and shutdown ---- */
    const closeMenu = () => { if (menu) { menu.remove(); menu = null; startBtn.classList.remove('on'); } };
    const mItem = (ic, t, fn) => { const b = h('button', { type: 'button' }, h('img', { class: 'px', src: A.url[ic], alt: '' }), t); b.addEventListener('click', () => { if (busy || over) return; fn(); }); return b; };
    startBtn.addEventListener('click', () => {
      if (busy || over || dlg) return; if (menu) { closeMenu(); return; }
      menu = h('div', { class: 'sd-menu' }, h('h4', null, '김사원 · 지력상사 영업팀'), h('div', { class: 'col' }, h('small', null, '업무 프로그램'), ...['mail', 'msg', 'excel', 'hwp', 'ppt', 'memo'].map(p => mItem(K[p].ic, K[p].n, () => { closeMenu(); launch(p, true); })), h('small', null, '최근 문서'), mItem('excel', '정산_최종(2).xlsx', () => { closeMenu(); launch('excel', true); })),
        h('div', { class: 'col' }, h('small', null, '전원'), mItem('settings', '시스템 설정', () => { closeMenu(); note('설정은 종료와 상관없습니다.'); }), mItem('badge', '로그아웃', () => { closeMenu(); note('로그아웃은 시스템 종료가 아닙니다.'); }), mItem('sleep', '절전', () => { closeMenu(); note('절전은 종료가 아닙니다. 컴퓨터는 켜져 있습니다.'); }), mItem('restart', '다시 시작', () => { closeMenu(); wrong++; reboot('다시 시작합니다…'); }), mItem('power', '시스템 종료', () => { closeMenu(); tryShut(); })));
      ui.append(menu); startBtn.classList.add('on'); snd.pop();
    });
    const tryShut = () => {
      const left = live();
      if (left.length) { left.forEach(w => { w.tb.classList.remove('ping'); void w.tb.offsetWidth; w.tb.classList.add('ping'); }); modal({ title: '시스템 종료', ic: 'error', col: '#B83D35', keep: 1, body: `아직 열려 있는 프로그램이 ${left.length}개 있습니다.`, sub: left.map(w => w.s.name + (w.min ? '(최소화됨)' : '')).join(' · '), btns: [['확인', 'ok']], on: () => shut() }); snd.bad(); return; }
      modal({ title: '시스템 종료', ic: 'power', col: '#38945F', body: '오늘의 모든 업무가 정리되었습니다.', sub: '무엇을 할까요?', btns: [['시스템 종료', 'win'], ['시스템 다시 시작', 'restart'], ['종료 취소', 'stay'], ['업데이트 후 종료 (약 47분)', 'fail']], on: (act, t, box) => {
        if (act === 'win') { shut(); finale(); return; }
        if (act === 'restart') { shut(); wrong++; reboot('다시 시작합니다…'); return; }
        if (act === 'stay') { shut(); wrong++; snd.bad(); note('“종료 취소” — 퇴근 준비가 취소되었습니다. 다시 시작 메뉴를 여세요.'); return; }
        wrong++; snd.bad(); c.fail(`“${t}”을(를) 골랐습니다.\n업데이트가 끝나기도 전에 지부장이 자리로 왔습니다.`);
      } });
    };
    /* ---- the clean exit: no more popups, screen dims, goes black, the power LED goes out, then the result ---- */
    const finale = () => {
      over = true; busy = true; c.pause(true); closeMenu(); if (toast) { toast.remove(); toast = null; } progEl.style.width = '100%'; stEl.textContent = '시스템 종료'; leftEl.textContent = '100%';
      const off = h('div', { class: 'sd-off' }, '시스템을 종료하는 중…'); ui.append(off); c.after(20, () => off.classList.add('on')); snd.off();
      c.after(900, () => { off.textContent = ''; const led = root.closest('.mon') && root.closest('.mon').querySelector('.mon-led'); if (led) led.classList.add('off'); });
      c.after(1300, () => { const sec = ((performance.now() - t0) / 1000).toFixed(1); ui.append(h('div', { class: 'sd-res' }, h('h3', null, '시스템 종료 완료!'), h('p', null, pick(T.done)), h('dl', null, h('dt', null, '종료한 프로그램'), h('dd', null, closed + '개'), h('dt', null, '올바른 선택'), h('dd', null, right + '번'), h('dt', null, '잘못된 선택'), h('dd', null, wrong + '번'), h('dt', null, '피한 추가 업무'), h('dd', null, avoided + '건'), h('dt', null, '나타난 팝업'), h('dd', null, pops + '개'), h('dt', null, '걸린 시간'), h('dd', null, sec + '초')))); [784, 988, 1175].forEach((f, i) => tone(f, .12, 'square', .04, i * .1)); });
      c.after(2700, () => c.win());
    };
    c.cleanup(() => { const led = root.closest('.mon') && root.closest('.mon').querySelector('.mon-led'); if (led) led.classList.remove('off'); });
    /* ---- 지부장's one surprise message per desktop: answering opens the messenger ---- */
    const showToast = () => {
      if (over || toast) return; snd.msg(); pops++;
      const line = pick(T.boss), bA = h('button', { type: 'button' }, '지금 답장'), bB = h('button', { type: 'button' }, '알림 닫기');
      toast = h('div', { class: 'sd-toast', role: 'alert' }, h('div', { class: 'sd-bar', style: `background:${K.msg.col}` }, h('img', { class: 'px', src: A.url.msg, alt: '' }), h('span', null, '사내 메신저 · 새 메시지')), h('p', null, h('img', { src: BOSS_FACE.smug, alt: '지부장' }), `지부장: “${line}”`), h('div', { class: 'sd-btns' }, bA, bB));
      bA.addEventListener('click', () => { if (busy || over) return; toast.remove(); toast = null; wrong++; snd.bad(); const ok2 = launch('msg'); note(ok2 ? '답장했더니 메신저 창이 열렸습니다.' : '메신저가 이미 열려 있습니다. 닫아야 합니다.'); });
      bB.addEventListener('click', () => { if (busy || over) return; toast.remove(); toast = null; right++; avoided++; snd.close(); note('알림만 닫았습니다. 잘했습니다.'); });
      ui.append(toast); c.after(6000, () => { if (toast) { toast.remove(); toast = null; avoided++; } });
    };
    /* ---- start: four work windows, as before ---- */
    shuffle(Object.keys(K)).slice(0, 4).forEach(p => make(p));
    refresh();
    if (window.__sdTest && window.__toegun) window.__toegun.sd = { state: () => ({ open: live().map(w => ({ p: w.p, min: w.min, saved: w.s.saved, req: w.s.req })), dlg: dlg ? { body: dlg.querySelector('p').textContent, btns: [...dlg.querySelectorAll('.sd-btns button')].map(b => b.textContent) } : null, total, closed, right, wrong, spawned, over, menu: !!menu, toast: !!toast }), pops: SD_POP, art: () => SDI };
    let acc = 0;
    c.frame(dt => {
      if (over) return; acc += dt; tipT -= dt;
      if (tipT <= 0) { tipT = 4; tipI = (tipI + 1) % T.tips.length; tipEl.textContent = T.tips[tipI]; }
      if (!toastDone && acc > toastAt && !dlg && !busy) { toastDone = true; showToast(); }
      const m2 = 54 + Math.min(5, Math.floor(acc / 8)); if (m2 !== minute) { minute = m2; clockEl.textContent = `금 오후 5:${minute}`; }
    });
  } };