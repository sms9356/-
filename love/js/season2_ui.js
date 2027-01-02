// v5.0 R2 — 「내 마음, 결재 바랍니다 2 — 수습 딱지를 떼고」 5월 화면.
// 상태·선택·저장은 전부 season2_r2_core.js(LoveSeason2R2, 독립 키 jr-love-s2-v2)가 맡고, 이 파일은 화면만 그린다.
// 4월 저장(jr-love-save-v2)·앨범(jr-love-album-v1)·R1 키(jr-love-s2-v1)는 읽기만 한다(앨범의 relationshipEnds 는 engine.js 가 쓴다).
// 장면 연출은 엔진의 배경·스프라이트·대사창(Game.s2)을 그대로 쓴다. 한 번 고른 선택은 바로 확정되고, 응답을 다시 눌러도 다시 확정되지 않는다.
'use strict';
const LoveS2UI = (() => {
  const S2 = () => (typeof LoveSeason2R2 !== 'undefined' ? LoveSeason2R2 : null);
  const C = () => (typeof LoveSeason2R2Content !== 'undefined' ? LoveSeason2R2Content : null);
  const X = () => (typeof S2X !== 'undefined' ? S2X : null);
  const A = () => Game.s2;
  const R1_KEY = 'jr-love-s2-v1', ALBUM_KEY = 'jr-love-album-v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const WD = d => ['월', '화', '수', '목', '금', '토', '일'][(d + 4) % 7];   // 2027년 5월 1일 = 토요일
  const REL = { romance: '연애', friendship: '친구', workplace: '직장관계', team: '자기 성장' };
  const ICON = { romance: '💗', friendship: '🤝', workplace: '💼', team: '🌱' };
  const nameOf = id => (C() && C().names[id]) || (typeof CHARS !== 'undefined' && CHARS[id] && CHARS[id].name) || id;
  const faceOf = (id, e = 'smile') => id === 'normal' || !CHARS[id] ? A().facePath('gpt', 'proud') : A().facePath(id, e);
  const routeOf = id => C().routes.find(r => r.id === id);
  let el = null, busy = false, view = null, outside = false;
  // LOVE_V55 6월 시즌(js/s2_june_ui.js). 5월을 완주한 회차에서만 열린다
  let juneUI = null;
  const june = () => juneUI || (juneUI = typeof LoveJuneUI !== 'undefined' && typeof LoveJuneCore !== 'undefined' ? LoveJuneUI.create({ A, X, esc, faceOf, nameOf, routeOf, REL, ICON, bar, lifeBtn, pick, showHubAfter, download, NR, nearPlay, fiftyPlay, ddayTag }) : null);
  const SM = () => (typeof LoveSummer !== 'undefined' ? LoveSummer : null);   // LOVE_V55 여름 날씨 · 놀이 · 새 배경
  const TR = () => (typeof LoveTrip !== 'undefined' ? LoveTrip : null);   // LOVE_V57 단체 야유회 · 여름 여행
  const DP = () => (typeof LoveDept !== 'undefined' ? LoveDept : null);   // LOVE_V61 부서 선택 · 출장
  const WK = () => (typeof LoveWalk !== 'undefined' ? LoveWalk : null);   // LOVE_V62 산책 지도
  const dpToday = r => { try { return DP() ? DP().today(localStorage, r) : null; } catch (e) { return null; } };   // 부서 기록을 못 읽어도 5월은 그대로 진행
  const evOf = d => { const k = TR() && TR().on(5, d); return k ? { day: d, k, trip: k, t: TR().title(k), bg: ['home', 'night'], fx: [], lines: [] } : X().eventOf(d); };
  const evIc = ev => (ev.trip ? TR().label(ev.trip).split(' ')[0] : '☀️');   // v5.8 야유회 날은 따로 표시
  const hubBg = () => (SM() ? SM().hubBg(view === 'june' ? 6 : 5) : ['rooftop', 'eve']);
  const juneView = r => june() && june().inProgress(r) ? 'june' : null;

  function albumRaw() { try { return JSON.parse(localStorage.getItem(ALBUM_KEY)) || { ends: {} }; } catch (e) { return { ends: {} }; } }
  function readS() { try { return { s: S2().read(localStorage) }; } catch (e) { return { err: String(e.message || e) }; } }
  // 이어받을 수 있는 4월 기록: 기존 엔딩 11종(ends[characterId]) + 관계 완료 기록(relationshipEnds[routeId])
  function sources(s) {
    const al = albumRaw(), rel = al.relationshipEnds || {}, have = new Set(Object.values((s && s.transfers) || {}).map(t => t.route));
    return C().routes.filter(r => (rel[r.id] || (r.legacy && al.ends && al.ends[r.id])) && !have.has(r.id)).map(r => ({ route: r, rec: rel[r.id] || null }));
  }
  const proofAlbum = () => { const al = albumRaw(); return { ends: Object.assign({}, al.ends || {}, Object.fromEntries(Object.keys(al.relationshipEnds || {}).map(k => [k, 1]))) }; };
  function gotEnds(s) { const g = {}; for (const r of Object.values(s.runs)) if (r.phase === 'finished') g[r.route + ':' + r.category] = r; return g; }

  function titleInfo() {
    if (!S2() || !C()) return { locked: true, sub: '준비 중', why: '5월 이야기 파일을 불러오지 못했어요' };
    const { s, err } = readS();
    if (err) return { locked: false, sub: '⚠ 저장 확인 필요' };
    const act = s.active && s.runs[s.active];
    if (act) return { locked: false, sub: `${nameOf(act.characterId)} · ${REL[act.relationshipType]} · ${act.phase === 'finished' ? (june() && june().label(act)) || '완주' : `5월 ${act.day}일`}` };
    if (Object.keys(s.transfers).length || sources(s).length || localStorage.getItem(R1_KEY)) return { locked: false, sub: '정규직의 한 달 · 시작하기' };
    return { locked: true, sub: '🔒 4월 엔딩 후 열려요', why: '4월 30일 창립기념일 엔딩을 한 번 보면 <b>5월 이야기</b>가 열려요' };
  }
  function albumInfo() { const { s } = readS(); return { got: s ? Object.keys(gotEnds(s)).length : 0, total: 52 }; }

  // ───────── 허브 ─────────
  async function open() {
    if (!S2() || !C()) return;
    try { S2().validateContent(); } catch (e) { await A().modal(`<h3>5월 이야기를 열 수 없어요</h3><p>${esc(e.message)}</p>`); return A().title(); }
    document.getElementById('hud').classList.add('off'); A().setMode(false);
    el = document.getElementById('s2');
    if (!el) { el = document.createElement('div'); el.id = 's2'; el.className = 'screen s2'; document.getElementById('stage').appendChild(el); }
    el.onclick = onClick; addEventListener('storage', onStorage);
    { const { s } = readS(), r = s && s.active && s.runs[s.active]; view = r ? juneView(r) : null; }
    sun(true); await A().setBg(...hubBg(), 'cut'); SND.bgm('calm');
    render(); el.classList.remove('hidden'); await A().fadeIn();
  }
  function sun(on, tm) {
    const w = document.getElementById('world'); let s = document.getElementById('s2sun');
    if (!on) { if (s) s.remove(); return; }
    if (!s) { s = document.createElement('div'); s.id = 's2sun'; w.appendChild(s); }
    s.className = tm || 'day';
  }
  function onStorage(e) {
    if (e.key !== (S2() && S2().KEY) && !(lifeOn() && e.key === LoveLifeCore.KEY)) return;
    outside = true;
    if (!busy && el && !el.classList.contains('hidden')) { A().toast('<span class="ico">🔄</span><span>다른 창에서 기록이 바뀌어 <b>다시 불러왔어요</b></span>'); outside = false; render(); }
  }
  function bar(lb, v, cls) { return `<div class="s2bar ${cls || ''}"><span>${lb}</span><i><b style="width:${Math.max(0, Math.min(100, v))}%"></b></i><em>${v}</em></div>`; }

  function render() {
    if (!el) return;
    const { s, err } = readS();
    if (err) { el.innerHTML = errView(err); return; }
    const r = s.active && s.runs[s.active];
    el.innerHTML = view === 'list' || !r ? listView(s) : view === 'june' && r.phase === 'finished' && june() ? june().hub(r) : runView(s, r);
  }
  function errView(err) {
    return `<div class="s2wrap"><div class="s2head"><h2>🌿 5월 이야기</h2></div><div class="s2box warn"><h3>⚠ 5월 저장을 읽을 수 없어요</h3><p>${esc(err)}</p><p>원본은 지우지 않고 그대로 두었어요. 아래 단추로 원본을 받아 둔 뒤, 백업 파일로 복원할 수 있어요.</p>
      <div class="s2btns"><button data-act="raw">💾 원본 저장 받기</button><button data-act="backup">📦 백업 · 복원</button><button data-act="title">🏠 타이틀</button></div></div></div>`;
  }
  function listView(s) {
    const ts = Object.values(s.transfers), src = sources(s), r1 = localStorage.getItem(R1_KEY);
    const runsOf = t => Object.values(s.runs).filter(r => r.transferId === t.id);
    const card = t => {
      const rt = routeOf(t.route), rs = runsOf(t), play = rs.find(r => r.phase === 'playing'), fin = rs.filter(r => r.phase === 'finished').length;
      return `<div class="s2card" style="--c:${CHARS[t.characterId] ? CHARS[t.characterId].color : '#7bb07b'}"><img src="${faceOf(t.characterId)}" alt=""><div><b>${esc(nameOf(t.characterId))} <span class="rb rb-${t.relationshipType}">${ICON[t.relationshipType]} ${REL[t.relationshipType]}</span></b><small>「${esc(rt.title)}」 · ${esc(t.name)} 사원 · ${t.source === 'live' ? '4월에서 바로 이어받음' : '4월 앨범에서 이어받음'}</small><small>${play ? `진행 중 5월 ${play.day}일` : '아직 시작 전'}${fin ? ` · 완주 ${fin}회` : ''}</small></div>
        <button data-act="begin" data-t="${esc(t.id)}">${play ? '▶ 이어하기' : fin ? '↻ 새 회차' : '▶ 시작'}</button></div>`;
    };
    return `<div class="s2wrap"><div class="s2head"><h2>🌿 5월 이야기 <small>수습 딱지를 떼고 · 정규직의 한 달</small></h2><div class="s2btns sm"><button data-act="album">🖼 앨범</button><button data-act="backup">💾 백업</button><button data-act="set">⚙️</button><button data-act="title">🏠 타이틀</button></div></div>
      <div class="s2cols"><div class="s2box"><h3>이어받은 관계 <small>4월에 맺은 관계로 5월을 시작해요</small></h3>${ts.length ? ts.map(card).join('') : '<p class="em">아직 이어받은 관계가 없어요. 오른쪽에서 4월 기록을 골라 주세요.</p>'}${june() ? june().list(Object.values(s.runs)) : ''}</div>
      <div class="s2box"><h3>4월 기록에서 이어받기 <small>엔딩을 본 관계만 열려요</small></h3>${src.length ? src.map(({ route: rt, rec }) => `<div class="s2card" style="--c:${CHARS[rt.characterId] ? CHARS[rt.characterId].color : '#7bb07b'}"><img src="${faceOf(rt.characterId)}" alt=""><div><b>${esc(nameOf(rt.characterId))} <span class="rb rb-${rt.relationship}">${ICON[rt.relationship]} ${REL[rt.relationship]}</span></b><small>「${esc(rt.title)}」${rec ? ` · 4월 엔딩 ${esc(rec.at || '')}` : ' · 지난 엔딩 기록'}</small></div><button data-act="legacy" data-route="${esc(rt.id)}">이어받기</button></div>`).join('') : '<p class="em">새로 이어받을 4월 기록이 없어요. 4월 30일 창립기념일에 다른 사람·다른 관계로 엔딩을 보면 여기에 생겨요.</p>'}
      ${r1 ? `<div class="s2note">📁 예전 버전의 5월 기록이 있어요. <button data-act="r1">옮기기 안내</button></div>` : ''}</div></div></div>`;
  }
  function calHtml(r) {
    const done = {}; for (const a of r.receipts) done[a.day] = a;
    const cells = [];
    for (let i = 0; i < 5; i++) cells.push('<i class="pad"></i>');   // 5월 1일이 토요일
    for (let d = 1; d <= 31; d++) {
      const e = VO().scene(S2().dayScene(r.route, d)), ev = e.kind === 'free' ? evOf(d) : null, mem = a => (e.choices[a.choice] || a).memory;   // LOVE_V72 말투 파일의 제목 · 추억
      const dp = !!DP() && DP().DAYS.includes(d), ic = e.kind === 'common' ? '🏢' : e.kind === 'route' ? ICON[r.relationshipType] : ev ? evIc(ev) : dp ? DP().icon(d) : '';
      const tip = e.kind === 'free' ? (ev ? ev.t : dp ? (DP().icon(d) === '🚄' ? '출장' : '부서 이야기') : '자유 일정') : e.title;
      cells.push(`<i class="${d === r.day ? 'now' : ''}${done[d] ? ' ok' : ''} k-${e.kind}" title="${esc(`5월 ${d}일 · ${tip}${done[d] ? ' — ' + mem(done[d]) : ''}`)}"><b>${d}</b><span>${done[d] ? '✓' : ic}</span></i>`);
    }
    return `<div class="s2cal"><div class="wd">${['월', '화', '수', '목', '금', '토', '일'].map(w => `<u>${w}</u>`).join('')}</div><div class="gd">${cells.join('')}</div><div class="lg">🏢 공통 · ${ICON[r.relationshipType]} 관계 장면 · ☀️ 초여름 이벤트${TR() ? ' · 🏕️ 야유회' : ''}${DP() ? ' · 📁 부서 · 🚄 출장' : ''}</div></div>`;
  }
  // LOVE_V54 내 휴대폰(메신저 · 수첩 · 취미 · 일정)
  const lifeOn = () => typeof LoveLifeUI !== 'undefined' && typeof LoveLifeCore !== 'undefined';
  const lifeBtn = r => { if (!lifeOn()) return ''; const n = LoveLifeUI.badge(r); return `<button data-act="life" aria-label="휴대폰${n ? ` 새 메시지 ${n}개` : ''}">📱 휴대폰${n ? `<i class="lfn">${n}</i>` : ''}</button>`; };
  async function lifeModal() { const { s } = readS(), r = s && s.runs[s.active]; if (!r || !lifeOn()) return; await LoveLifeUI.open({ A: A(), run: r, faceOf, download }); render(); }
  function runView(s, r) {
    const rt = routeOf(r.route), rel = r.relationshipType, k = X().REL_STAT[rel], st = r.stats;
    const others = Object.values(s.runs).filter(x => x.id !== r.id && x.phase === 'playing');
    let today;
    if (r.phase === 'finished') {
      const end = VO().ending(S2().ending(r));
      today = `<div class="s2today end"><small>5월 완주 · ${X().CAT_NAME[r.category]}</small><h3>${ICON[rel]} ${esc(end.title)}</h3><p>${esc(end.text)}</p><div class="s2btns">${june() ? june().entry(r) : ''}<button data-act="replay">🎬 엔딩 다시 보기</button><button data-act="again" data-t="${esc(r.transferId)}">↻ 새 회차</button></div></div>`;
    } else {
      const e = NR().evening(VO().scene(S2().dayScene(r.route, r.day))), dp = dpToday(r), ev = e.kind === 'free' ? evOf(r.day) || (dp ? { t: DP().titleOf(DP().of(localStorage, r), dp), dept: DP().icon(dp) } : null) : null;
      today = `<div class="s2today"><small>5월 ${r.day}일 ${WD(r.day)}요일 · ${e.kind === 'common' ? '공통 이야기' : e.kind === 'route' ? `${REL[rel]} 이야기` : ev ? (ev.dept ? (ev.dept === '🚄' ? '1박 2일 출장' : '부서 이야기') + ' + 자유 일정' : ev.trip ? '단체 야유회 + 자유 일정' : '초여름 이벤트 + 자유 일정') : '자유 일정'}</small><h3>${esc(e.kind === 'free' ? (ev ? (ev.dept || evIc(ev)) + ' ' + ev.t : '퇴근 후, 나의 선택') : e.title)}</h3><p>${esc(e.kind === 'free' ? (ev && ev.trip ? '금요일 오전 9시, 가방을 메고 로비에 모이는 날. 세 사람을 골라 만날 수 있어요.' : ev && ev.dept ? (r.day === 4 ? '이투 씨가 희망 부서를 묻는 날. 고른 부서에 따라 5월의 이야기가 달라져요.' : '내가 고른 부서의 이야기가 이어지고, 저녁은 자유 일정이에요.') : '업무 · 교류 · 휴식 중 하나를 고르는 날이에요.') : e.intro)}</p><button class="go" data-act="play">▶ 5월 ${r.day}일 진행</button></div>`;
    }
    const goal = rt.legacy ? `<p class="hint">최고의 결말 기준: 업무 55 · ${X().REL_STAT_NAME[rel]} 65 · 균형 55</p>` : '<p class="hint">31일을 완주하면 이 관계의 엔딩을 봐요. 점수로 성공·실패를 가르지 않아요.</p>';
    return `<div class="s2wrap"><div class="s2head"><h2>🌿 5월 ${Math.min(r.day, 31)}일 <small>${esc(r.name)} 사원 · 정규직 ${Math.min(r.day, 31)}일째</small></h2><div class="s2btns sm">${lifeBtn(r)}<button data-act="log">📜 대사 회상</button><button data-act="list">🗂 관계 목록${others.length ? ` (${others.length})` : ''}</button><button data-act="album">🖼 앨범</button><button data-act="backup">💾</button><button data-act="set">⚙️</button><button data-act="title">🏠</button></div></div>
      <div class="s2cols run"><div class="s2box who" style="--c:${CHARS[r.characterId] ? CHARS[r.characterId].color : '#7bb07b'}"><img class="bust" src="${faceOf(r.characterId, 'happy')}" alt=""><b>${esc(nameOf(r.characterId))}</b><span class="rb rb-${rel}">${ICON[rel]} ${REL[rel]}</span>${ddayTag(rel, 5, Math.min(r.day, 31))}<small>「${esc(rt.title)}」</small>
        ${bar('📈 업무', st.work, 'w')}${bar(`${ICON[rel]} ${X().REL_STAT_NAME[rel]}`, st[k], 'r')}${bar('🌿 균형', st.balance, 'b')}${goal}<p class="hint auto">💾 하루가 끝날 때마다 자동 저장돼요</p>${WK() ? WK().card(localStorage, r, A().album()) : ''}</div>
      <div class="s2box">${today}${DP() ? DP().row(localStorage, r) : ''}${calHtml(r)}</div></div></div>`;
  }

  // ───────── 클릭 ─────────
  async function onClick(e) {
    const b = e.target.closest('[data-act]'); if (!b || busy) return;
    SND.init(); SND.sfx('choice');
    const act = b.dataset.act;
    try {
      if (act === 'title') { removeEventListener('storage', onStorage); return A().title(); }
      if (act === 'set') return A().openSettings(false);
      if (act === 'list') { view = 'list'; return render(); }
      if (act === 'album') return gallery();
      if (act === 'backup') return backupModal();
      if (act === 'log') return recallModal();
      if (act === 'life') return lifeModal();
      if (act === 'dept') { const { s } = readS(), r = s.runs[s.active], d = r && DP().behind(localStorage, r); if (!d) return render(); return showHubAfter(async () => { A().setMode(true, r.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null); A().clearLog(); await A().fadeOut(); await DP().play(r, d, A()); }); }
      if (act === 'walk') { const { s } = readS(), r = s.runs[s.active], q = r && WK().state(localStorage, r); if (!q || !q.ok) return render(); const w = await WK().choose(A(), q); if (!w) return; return walkGo(r, w, false); }
      if (act === 'deptnew') { const { s } = readS(), r = s.runs[s.active]; if (r && await DP().askNew(A())) DP().restart(localStorage, r); return render(); }
      if (act[0] === 'j' && june()) {
        const { s } = readS(), id = b.dataset.r, r = id ? s.runs[id] : s.runs[s.active];
        if (act === 'jback') { view = 'may'; A().setBg(...hubBg(), 'dip'); return render(); }
        if (act === 'june') { if (id && s.active !== id) S2().selectRun(localStorage, id, s.revision); june().begin(r); view = 'june'; A().setBg(...hubBg(), 'dip'); return render(); }
        return june().act(act, r);
      }
      if (act === 'raw') return download('jiryeok-love-may-raw.json', localStorage.getItem(S2().KEY) || '');
      if (act === 'r1') return backupModal();
      if (act === 'play') return playDay();
      if (act === 'replay') { const { s } = readS(); return showHubAfter(() => playEnding(s.runs[s.active], true)); }
      if (act === 'begin' || act === 'again') {
        const { s } = readS(), t = b.dataset.t, cur = Object.values(s.runs).find(r => r.transferId === t && r.phase === 'playing');
        if (cur) S2().selectRun(localStorage, cur.id, s.revision); else S2().begin(localStorage, t, S2().makeId(), s.revision);
        view = null; return render();
      }
      if (act === 'legacy') {
        const rt = routeOf(b.dataset.route), al = albumRaw(), rec = (al.relationshipEnds || {})[rt.id];
        const nm0 = (rec && rec.name) || (Object.values(al.reels || {})[0] || {}).name || '김신입';
        const name = await A().modal(`<h3>${ICON[rt.relationship]} ${esc(nameOf(rt.characterId))} · ${REL[rt.relationship]}<small>「${esc(rt.title)}」 — 4월 기록을 이어받아 5월을 시작해요</small></h3><div class="row"><input type="text" maxlength="6" id="s2nm" value="${esc(nm0)}" aria-label="사원 이름"></div><div class="row"><button class="btn" id="s2ok">이어받기</button></div>`,
          (m, done) => { const i = m.querySelector('#s2nm'); i.focus(); const go = () => done((i.value.trim() || '김신입').slice(0, 6)); m.querySelector('#s2ok').onclick = go; i.onkeydown = ev => { ev.stopPropagation(); if (ev.key === 'Enter') go(); }; });
        if (!name) return;
        let s2 = S2().transferLegacy(localStorage, proofAlbum(), rt.id, name);
        const t = Object.values(s2.transfers).find(x => x.route === rt.id);
        s2 = S2().begin(localStorage, t.id, S2().makeId(), s2.revision);
        view = null; return render();
      }
    } catch (ex) { await failModal(ex); render(); }
  }
  async function failModal(ex) {
    const m = String((ex && ex.message) || ex);
    const why = /walk_unreadable/.test(m) ? '산책 지도 기록을 읽을 수 없어요. 원본은 지우지 않고 그대로 두었어요.' : /dept_unreadable/.test(m) ? '부서 이야기 기록을 읽을 수 없어요. 원본은 지우지 않고 그대로 두었어요.' : /june_unreadable|life_unreadable/.test(m) ? '6월 · 휴대폰 기록을 읽을 수 없어요. 원본은 지우지 않고 그대로 두었어요. 💾 백업에서 원본을 받아 둘 수 있어요.' : /stale/.test(m) ? '다른 창이나 탭에서 기록이 먼저 바뀌었어요. 최신 기록을 다시 불러왔어요. 이번 선택은 저장되지 않았어요.' : /quota|write/.test(m) ? '브라우저 저장 공간에 쓰지 못했어요. 이번 선택은 저장되지 않았고, 이전 기록은 그대로예요.' : '요청을 처리하지 못했어요. 기록은 바뀌지 않았어요.';
    await A().modal(`<h3>⚠ 저장하지 못했어요</h3><p style="line-height:1.7">${why}</p><p><small>${esc(m)}</small></p>`);
  }

  // ───────── 하루 진행 ─────────
  async function lines(list, who) {
    for (const [w, x, t] of list || []) {
      const id = w === '@' ? who : w;
      if (id && CHARS[id]) { A().show(id, 'left'); await A().say({ who: id, expr: x || 'smile', text: t }); A().hide(id); }
      else await A().say({ who: id === 'me' ? 'me' : null, text: t });
    }
  }
  // LOVE_V52 장면 보강 원고: v5.1(67편)과 v5.2(90편)는 서로 겹치지 않는다
  const VO = () => (typeof LoveS2VoiceV69 !== 'undefined' ? LoveS2VoiceV69 : { scene: e => e, depth: d => d, ending: e => e });   // LOVE_V69 말투 다듬기(표시만)
  // LOVE_V70 「하루 끝, 우리」: 상대가 나오지 않던 날의 짧은 장면(표시만). 저장 · 점수는 그대로
  const NR = () => (typeof LoveNearV70 !== 'undefined' ? LoveNearV70 : { evening: e => e, beat: () => null, fifty: () => null, dday: () => 0, FIFTY: 0 });
  const awayOn = (r, day) => { try { return day === 17 && !!(DP() && DP().nightBg(localStorage, r)) && DP().of(localStorage, r).done.includes(17); } catch (e) { return false; } };   // 출장을 실제로 간 밤만
  const tripMate = r => { try { const d = LoveDeptV61.depts[DP().of(localStorage, r).dept]; return !!d && (d.lead === r.characterId || d.mate === r.characterId); } catch (e) { return false; } };   // 상대가 출장 동행이면 밤 장면에서 이미 만났다
  const nearOf = (r, day, i, aw) => { const away = aw === undefined ? awayOn(r, day) : aw; return aw === undefined && away && tripMate(r) ? null : NR().beat({ rel: r.relationshipType, id: r.characterId, month: 5, day, pick: i, away }); };
  const DESK = ['office', 'meeting', 'chief', 'server', 'hall', 'pantry', 'cafeteria', 'rooftop', 'lobby', 'copy', 'stairs', 'studio'];
  const ddayTag = (rel, m, d, again) => { const n = NR().dday(rel, m, d), t = `💞 함께한 지 <b>${n}일째</b>`; return !n ? '' : `<span class="dday">${t}</span>${again ? '<button class="d50" data-act="j50">↻ 오십 일 다시 보기</button>' : ''}`; };
  async function nearLines(list, id, far) {
    let on = false;
    for (const [w, x, t] of list) {
      if (w === '@') { if (!far && !on) { A().show(id, 'center'); on = true; } await A().say({ who: id, expr: x || 'smile', text: t }); }
      else await A().say({ who: w === 'me' ? 'me' : null, text: t });
    }
  }
  // 장면 하나: 자리를 옮기고(bg) 상대와 몇 마디. far 는 전화 · 메시지라 서 있는 그림 없이
  const calmWind = () => { if (SM() && SM().now() === 'wind') SM().clear(); };   // LOVE_V72 자리를 옮기기 전에 바람을 재운다
  async function nearPlay(b, r, month, day) {
    if (!b) return;
    A().hide('all');
    if (b.bg) {
      for (const f of ['confetti', 'steam']) A().fx([f, 'off']);   // 낮 행사의 효과는 두고 온다
      const ready = !b.far && A().standReady ? (A().setDress(DESK.includes(b.bg[0]) ? null : 'casual'), A().standReady(r.characterId)) : null;
      const s = document.getElementById('s2sun'); if (s) s.className = b.bg[1];
      calmWind(); await A().setBg(b.bg[0], b.bg[1], 'dip'); if (SM()) SM().weather(month, day, b.bg, { route: r.route });
      if (ready) await Promise.race([ready, new Promise(ok => setTimeout(ok, 1500))]);
    }
    await nearLines(b.lines, r.characterId, b.far);
    if (b.together) A().fx(['hearts']);
    A().hide('all');
  }
  async function fiftyPlay(r) {
    const f = r.relationshipType === 'romance' ? NR().fifty(r.characterId) : null; if (!f) return;
    A().setDress('casual'); const s = document.getElementById('s2sun'); if (s) s.className = f.bg[1];
    const ready = A().standReady ? A().standReady(r.characterId) : null;
    await A().setBg(f.bg[0], f.bg[1], 'cut'); if (SM()) SM().weather(6, NR().FIFTY, f.bg, { route: r.route, wet: false }); SND.bgm(X().BGM.romance || 'calm'); await A().fadeIn();
    await A().card('💞 오십 일', f.title, `${nameOf(r.characterId)}와 함께한 지 50일째`.replace(/(.)와 함께/, (m, c) => c + (((c.charCodeAt(0) - 0xAC00) % 28) ? '과' : '와') + ' 함께'), 2200);
    if (ready) await Promise.race([ready, new Promise(ok => setTimeout(ok, 1500))]);
    A().show(r.characterId, 'center'); await nearLines(f.pre, r.characterId, true);
    const i = await A().ask('어떻게 할까?', f.choices.map(c => c.label));
    await nearLines(f.choices[i].lines, r.characterId, true); A().fx(['hearts']);
    await nearLines(f.after, r.characterId, true); A().fx(['sparkle']); A().hide('all');
  }
  const depthOf = id => VO().depth((typeof LoveS2DepthV51 !== 'undefined' && LoveS2DepthV51.get(id)) || (typeof LoveS2DepthV52 !== 'undefined' && LoveS2DepthV52.get(id)) || null);
  // LOVE_V51_DEPTH_START
  async function depthV51(list, sp) {
    for (const [who, expr, text] of list || []) {
      if (who === '@' && sp) { A().show(sp, 'center'); await A().say({ who: sp, expr: expr || 'smile', text }); }
      else await A().say({ who: who === 'me' ? 'me' : null, text: who === 'me' || /^\(/.test(text) ? text : '(' + text + ')' });   // 지문은 다른 장면처럼 괄호로
    }
  }
  // LOVE_V51_DEPTH_END
  const pick = (list, n) => list[n % list.length];
  async function playEvent(ev, r, day, live) {
    const fx = (ev.fx || []).filter(f => !(SM() && f === 'rain'));   // 소나기는 LoveSummer 의 날씨가 맡는다
    for (const f of fx) A().fx([f]);
    const me = r.characterId === 'normal' ? CHAR_IDS[day % CHAR_IDS.length] : r.characterId;
    const [nid, nx, nt] = ev.npc, evCg = 's2ev_' + ev.k, cgOn = SM() && SM().cg(evCg) ? await A().s2cg(evCg) : false;   // LOVE_V55 이벤트 CG
    await lines(ev.lines);
    if (nid !== me) { if (!cgOn) A().show(nid, 'left'); await A().say({ who: nid, expr: nx, text: nt }); if (cgOn) await A().s2cg(null); }
    const sy = (X().SAY[me] || {})[ev.k];
    if (sy) { if (!cgOn || nid !== me) A().show(me, nid !== me && !cgOn ? 'right' : 'center'); await A().say({ who: me, expr: sy[0], text: sy[1] }); }
    if (cgOn && nid === me) await A().s2cg(null);
    if (WK()) { A().hide('all'); await WK().event(ev.k, A()); }   // LOVE_V62 여러 명이 함께하는 뒷장면
    if (live && SM()) { if (SM().has(5, day)) A().hide('all'); await SM().play(5, day, r.characterId, A()); }   // LOVE_V55 짧은 놀이(건너뛰기 가능). 다시 보기에서는 쉰다
    await A().say({ who: null, text: pick(X().REL_NOTE[r.relationshipType] || X().REL_NOTE.team, day) });
    for (const f of fx) if (['sakura', 'rain', 'bokeh', 'firefly', 'confetti', 'leaves', 'steam'].includes(f)) A().fx([f, 'off']);
    A().hide('all');
  }
  function deltaHtml(a, b, rel) {
    const k = X().REL_STAT[rel], keys = ['work', k, 'balance'], out = [];
    for (const key of keys) { const d = b[key] - a[key]; if (d) out.push(`${key === k ? X().REL_STAT_NAME[rel] : X().STAT_NAME[key]} <b>${d > 0 ? '+' : ''}${d}</b>`); }
    return out.length ? `<span class="ico">${ICON[rel]}</span><span>${out.join(' · ')}</span>` : '';
  }
  async function showHubAfter(fn) {
    busy = true; el.classList.add('hidden');
    try { await fn(); }
    catch (ex) { console.warn('[s2]', ex); await failModal(ex); }
    finally {
      A().setMode(false); await A().fadeOut(); A().endScene(); sun(true); if (SM()) SM().clear(); await A().setBg(...hubBg(), 'cut');
      if (outside) { outside = false; A().toast('<span class="ico">🔄</span><span>다른 창의 변경을 <b>다시 불러왔어요</b></span>'); }
      busy = false; render(); el.classList.remove('hidden'); document.getElementById('hud').classList.add('off'); SND.bgm('calm'); await A().fadeIn();
    }
  }
  const walkGo = (r, w, again) => showHubAfter(async () => { A().setMode(true, r.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null); A().clearLog(); await A().fadeOut(); await WK().play(r, w, A(), localStorage, again); });
  function playDay() {
    return showHubAfter(async () => {
      let { s, err } = readS(); if (err) throw new Error(err);
      const r = s.runs[s.active]; if (!r || r.phase !== 'playing') return;
      const day = r.day; A().setMode(true, r.name, teamOf(r)); A().clearLog();
      await A().fadeOut();
      // 고르는 즉시 확정: 최신 기록과 revision 이 같을 때만 쓴다(다른 탭에서 바뀌었으면 쓰지 않는다)
      const r2 = await dayShow(r, day, { commit: i => { s = S2().commitDay(localStorage, r.id, day, i, s.revision); return s.runs[r.id]; } });
      if (r2.phase === 'finished') { await A().fadeOut(); A().endScene(); await playEnding(r2, false); }
    });
  }
  // LOVE_V72 하루의 이야기(여행 · 부서 → 이벤트 → 본편 → 선택 → 하루 끝 장면). o.commit(고른 번호)이 있으면 진행이고, 바뀐 회차를 돌려준다.
  // 없으면 감상실의 다시 보기: 이야기만 흐르고 놀이 · 점수 · 알림 · 기록은 없다. o.near 는 하루 끝 장면까지, o.was 는 전에 고른 답
  // 저녁은 글에 나오는 자리에서 보낸다: [시작, 혼자 하는 일, 동료와, 나만의 저녁]. 빈칸은 있던 자리 그대로. 행사 날의 시작은 행사가 끝난 뒤의 자리다(21일은 야유회에서 돌아온 정류장)
  // 그날 부서 이야기가 밤에 끝났으면(late) 저녁과 만남도 밤으로 이어진다: LATE 표의 자리로, 표에 없는 날은 저녁 그림을 밤 그림으로
  // 연인과 만나는 저녁은 그 장면의 장소가 따로 있고, 메시지는 집에 와서 받는다
  const EVENING = {
    2: ['downtown/eve', 'home/night', 'store/night', 'home/night'], 4: ['office/eve', '', 'busstop/eve', 'home/night'], 6: ['busstop/eve', 'home/night', 'cafe/eve', 'home/night'],
    7: ['lobby/eve', 'home/night', 'pocha/night', 'home/night'], 9: ['downtown/eve', 'home/night', '', 'home/night'], 11: ['office/eve', '', 'pub/night', 'home/night'],
    12: ['downtown/eve', 'office/night', '', 'home/night'], 13: ['lobby/eve', 'home/night', 'downtown/eve', 'home/night'], 16: ['rooftop/eve', '', '', 'home/night'],
    17: ['office/eve', '', 'pocha/night', 'busstop/night'], 18: ['busstop/eve', 'home/night', 'cafe/eve', 'home/night'], 19: ['busstop/eve', 'home/night', 'pub/night', 'home/night'], 21: ['busstop/night', 'home/night', 'store/night', 'home/night'],
    23: ['', '', 'sriver/night', 'sriver/night'], 24: ['office/eve', '', 'busstop/night', 'home/night'], 26: ['pantry/night', 'office/night', '', ''],
    27: ['busstop/eve', 'home/night', 'store/night', 'home/night'], 28: ['', 'home/night', '', 'home/night'], 30: ['office/eve', '', '', 'home/night'] };
  const LATE = { 13: ['lobby/night', 'home/night', 'busstop/night', 'home/night'] };   // 밤에 끝난 부서 이야기 뒤의 저녁: 밤 그림이 따로 있는 자리로(회사 근처 한 바퀴는 회사 앞 정류장 거리)
  async function dayShow(r, day, o) {
    const live = !!o.commit, rel = r.relationshipType, e = NR().evening(VO().scene(S2().dayScene(r.route, day))), ev = e.kind === 'free' ? evOf(day) : null;
    if (live && ev && ev.trip) { await TR().play(ev.trip, { who: r.characterId, rel, route: r.route }, A()); await A().fadeOut(); }
    const dpd = live ? dpToday(r) : null; if (dpd) { await DP().play(r, dpd, A()); await A().fadeOut(); }   // LOVE_V61
    const late = !!dpd && (document.getElementById('world').dataset || {}).time === 'night';
    const dbg = (o.away === undefined ? awayOn(r, day) : o.away) ? DP().nightBg(localStorage, r) : null;   // 출장 첫날 저녁은 집이 아니라 출장지. o.away 는 다시 보기에서 정해 준다
    const eve = e.kind === 'free' && !dbg && EVENING[day] ? (late ? LATE[day] || EVENING[day].map(p => p.replace('/eve', '/night')) : EVENING[day]) : [], at = ev && !ev.trip ? ev.bg : eve[0] ? eve[0].split('/') : ev ? ev.bg : X().PLACE[e.place] || ['office', 'day'], [bk, tm] = dbg || (SM() ? SM().bgFor(5, r.route, day, at) : at);
    const move = async (p, force) => { const [k, t] = p.split('/'); calmWind(); await A().fadeOut(); sun(true, t); await A().setBg(k, t, 'cut'); if (SM()) SM().weather(5, day, [k, t], { route: r.route, wet: false, force }); await A().fadeIn(); };   // 저녁의 다음 자리로. 그림과 날씨는 막이 내려온 사이에 바꾼다
    A().setDress(ev ? ev.dress : (X().OUTSIDE.includes(e.place) || dbg ? 'casual' : null));
    sun(true, tm); await A().setBg(bk, tm, 'cut'); if (SM()) SM().weather(5, day, [bk, tm], { route: r.route, wet: ev && ev.k === 'shower' ? undefined : false });
    SND.bgm(ev ? X().BGM.event : e.kind === 'common' ? X().BGM.common : e.kind === 'free' ? X().BGM.free : (X().BGM[rel] || 'calm'));
    const sp = e.speaker !== 'me' && CHARS[e.speaker] ? e.speaker : null, ready = sp && A().standReady ? A().standReady(sp) : null;   // LOVE_V52 그림 미리 받기
    await A().fadeIn();
    if (live && !(ev && ev.trip) && !dpd) await A().card(`5월 ${day}일 ${WD(day)}요일`, e.kind === 'free' ? (ev ? '☀️ ' + ev.t : '퇴근 후, 나의 선택') : e.title, e.kind === 'common' ? '공통 이야기' : e.kind === 'route' ? `${ICON[rel]} ${REL[rel]} 이야기` : '자유 일정', 1500);
    if (ev && !ev.trip) { await playEvent(ev, r, day, live); if (eve[0]) await move(eve[0], ev.k === 'shower' ? 'rainbow' : ''); }   // 해가 지고, 소나기는 무지개를 남기고 그친다
    const cx = X().COMMON[e.id]; if (cx) { for (const f of cx.fx || []) A().fx([f]); await lines(cx.pre); }
    await A().say({ who: null, text: `(${e.intro.replace(/목추리/g, '목츄리')})` });
    const cgOn = A().s2cg ? await A().s2cg(e.id) : false;   // LOVE_V511_S2CG 대표 대사 동안 CG
    if (ready) await Promise.race([ready, new Promise(ok => setTimeout(ok, 1500))]);
    if (sp) { A().show(sp, 'center'); await A().say({ who: sp, expr: e.expression || 'smile', text: e.line }); }
    else await A().say({ who: null, text: e.line });
    const depth = depthOf(e.id);
    await depthV51(depth?.pre, sp);
    if (cgOn) { A().hide('all'); await A().s2cg(null); }   // 선택지 전에 CG를 닫는다
    const before = Object.assign({}, r.stats);
    const i = await A().ask(e.kind === 'free' ? '오늘 저녁은 어떻게 보낼까?' : '어떻게 할까?', e.choices.map(c => c.label), o.was);
    const r2 = live ? o.commit(i) : null, ch = e.choices[i]; let near = live || o.near ? nearOf(r, day, i, o.away) : null;   // LOVE_V70
    if (eve[i + 1] && !(near && near.together)) await move(eve[i + 1]);
    if (near && near.far && eve[0]) near = Object.assign({}, near, { bg: ['home', 'night'] });
    if (late && near && near.together && near.bg && near.bg[1] === 'eve') near = Object.assign({}, near, { bg: [near.bg[0], 'night'] });
    if (sp) await A().say({ who: sp, expr: ['worry', 'think'].includes(e.expression) ? 'smile' : (e.expression || 'smile'), text: ch.reply });
    else if (!(near && near.together)) await A().say({ who: null, text: `(${ch.reply})` });
    await depthV51(depth?.branches[i], sp);
    await depthV51(depth?.after, sp);
    if (live) {
      const dh = deltaHtml(before, r2.stats, rel); if (dh) A().toast(dh);
      A().toast(`<span class="ico">📒</span><span>추억 <b>${esc(ch.memory)}</b></span>`);
    }
    if (e.kind === 'route') await A().say({ who: null, text: pick(X().AFTER[rel] || X().AFTER.team, day) });
    await nearPlay(near, r, 5, day);
    if (live && lifeOn()) { const got = LoveLifeUI.arrived(r.route, day); if (got.length) A().toast(`<span class="ico">📱</span><span>${got.join(' · ')} <b>도착</b></span>`); }   // LOVE_V54
    A().hide('all'); return r2;
  }
  const teamOf = r => (typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null);
  // ───────── LOVE_V72 감상실의 다시 보기(js/vn_hub_s2.js 가 부른다) ─────────
  // 「하루 끝, 우리」만 따로. 장소가 없는 전화 · 메시지는 bg0 에서 받는다([장소, 시간, 비])
  async function nearShow(r, month, day, bg0) {
    const b = NR().beat({ rel: r.relationshipType, id: r.characterId, month, day, pick: 0, away: false }); if (!b) return;
    const [k, tm, wet] = b.bg || (bg0 && SM() ? SM().bgFor(month, r.route, day, bg0) : bg0) || ['home', 'night']; A().setDress(DESK.includes(k) ? null : 'casual'); sun(!(bg0 && bg0[2]), tm);   // 비 오는 날에는 햇빛을 걷는다
    const ready = !b.far && A().standReady ? A().standReady(r.characterId) : null;
    await A().setBg(k, tm, 'cut'); if (SM()) SM().weather(month, day, [k, tm, wet], { route: r.route, wet: b.bg ? undefined : !!wet }); SND.bgm(r.relationshipType === 'romance' ? 'love' : 'calm');
    if (ready) await Promise.race([ready, new Promise(ok => setTimeout(ok, 1500))]);
    await A().fadeIn(); await nearPlay(Object.assign({}, b, { bg: null }), r, month, day);
  }
  // 장면만 보여 준다: 5월 · 6월 진행, 부서, 산책한 날을 적지 않는다. 막을 내리고 무대를 치우는 일은 감상실이 한다
  const show = {
    begin: (r, team) => { A().setMode(true, r.name, team === undefined ? teamOf(r) : team); A().clearLog(); sun(true, 'day'); }, end: () => { sun(false); A().setMode(false); },
    day: dayShow, near: nearShow, nearOf, away: (r, day) => awayOn(r, day) && !tripMate(r), fifty: fiftyPlay, ending: run => playEnding(run, true, true), june: () => june().show
  };
  // LOVE_V53 엔딩 뒤 6월 초의 짧은 장면(js/s2_epilogue_v53.js). 저장 · 점수 · 해금은 건드리지 않는다
  const GREEN = { 'park/day': ['spark', 'day'], 'park/eve': ['spark', 'eve'], 'market/day': ['smarket', 'day'], 'street/night': ['store', 'night'] };   // LOVE_V72
  async function epilogue(run, id) {
    const ep = typeof S2Epilogue !== 'undefined' ? S2Epilogue.get(run.route, run.category) : null; if (!ep) return;
    const work = ['office', 'meeting', 'chief', 'server', 'hall', 'pantry', 'cafeteria', 'rooftop'].includes(ep.bg[0]);
    const at = (SM() && SM().ART && GREEN[ep.bg.join('/')]) || ep.bg; A().setDress(work ? null : 'casual'); sun(true, at[1]); await A().setBg(at[0], at[1], 'dip');
    const f0 = ep.lines.map(l => l[0] === '@' ? id : l[0]).find(w => w && w !== 'me' && CHARS[w]);
    let on = null; if (!ep.far && f0) { A().show(f0, 'center'); on = f0; }   // 제목이 떠 있는 동안 그림을 미리 불러 둔다
    await A().card('후일담', '6월의 어느 날', '', 1300);
    for (const [w, x, t] of ep.lines) {
      const who = w === '@' ? id : w;
      if (who && who !== 'me' && CHARS[who]) { if (!ep.far && on !== who) { if (on) A().hide(on); A().show(who, 'center'); on = who; } await A().say({ who, expr: x || 'smile', text: t }); }
      else await A().say({ who: who === 'me' ? 'me' : null, text: t });
    }
    A().hide('all');
  }
  async function playEnding(run, replay, gal) {   // gal: 감상실에서 다시 볼 때(다음 달 안내 없이)
    if (!run || run.phase !== 'finished') return;
    const end = VO().ending(S2().ending(run)), rel = run.relationshipType, id = CHARS[run.characterId] ? run.characterId : null;
    A().setMode(true, run.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, run) : null); A().setDress('party'); sun(true, 'eve');
    await A().setBg('rooftop', 'eve', 'cut'); SND.bgm('ed'); await A().fadeIn();
    if (!replay) await A().card('5월 31일 · 완주', '정규직의 첫 한 달이 끝났다', '', 1600);
    if (id) A().show(id, 'center');
    A().fx(['sparkle']);
    await A().card(`${ICON[rel]} ${end.title}`, `${nameOf(run.characterId)} · ${REL[rel]} · ${X().CAT_NAME[run.category]}`, '5월의 마지막 결재', 2600);
    await A().say({ who: null, text: `(${end.text})` });
    if (['together', 'main'].includes(run.category)) { A().fx(['fireworks']); A().fx(['boom']); }
    A().fx(['fireworks', 'off']); A().hide('all');
    await epilogue(run, id);   // LOVE_V53 후일담
    await A().say({ who: null, text: '(6월의 달력을 넘겼다. 다음 결재는 아직 비어 있다.)' });
    if (!gal) await A().card('6월 — 다음 결재 대기 중', '「수습 딱지를 떼고」 그 다음 이야기', june() ? '이제 6월 이야기를 시작할 수 있어요' : '6월 이야기는 준비 중이에요', 2000);
  }

  // ───────── 대사 회상 · 앨범 · 백업 ─────────
  function recallModal() {
    const { s } = readS(), r = s && s.runs[s.active]; if (!r) return;
    const rows = r.receipts.slice().reverse().map(a => {
      const e = NR().evening(VO().scene(S2().dayScene(r.route, a.day))), nb = nearOf(r, a.day, a.choice), ch = e.choices[a.choice], ev = e.kind === 'free' ? evOf(a.day) : null;
      const deep = depthOf(e.id);
      const renderNear = b => (b ? b.lines : []).map(([w, , t]) => `<p${w === 'me' ? ' class="me"' : ''}><em>${esc(w === '@' ? nameOf(r.characterId) : w === 'me' ? r.name : '내레이션')}</em> ${esc(String(t).replace(/\{name\}/g, r.name))}</p>`).join('');
      const renderDeep = list => (list || []).map(([w,x,t]) => `<p><em>${esc(w === '@' ? nameOf(e.speaker) : w === 'me' ? r.name : '내레이션')}</em> ${esc(String(t).replace(/\{name\}/g, r.name))}</p>`).join('');
      return `<div class="s2log"><b>5월 ${a.day}일 · ${esc(e.kind === 'free' ? (ev ? evIc(ev) + ' ' + ev.t : '자유 일정') : e.title)}</b>${e.kind !== 'free' ? `<p><em>${esc(nameOf(e.speaker))}</em> ${esc(e.line)}</p>` : ''}${renderDeep(deep?.pre)}<p class="me">▶ ${esc(ch.label)}</p>${nb && nb.together ? '' : `<p><em>${esc(e.kind !== 'free' && CHARS[e.speaker] ? nameOf(e.speaker) : '내레이션')}</em> ${esc(ch.reply)}</p>`}${renderDeep(deep?.branches[a.choice])}${renderDeep(deep?.after)}${renderNear(nb)}<small>📒 ${esc(ch.memory)}</small></div>`;
    }).join('');
    return A().modal(`<h3>📜 대사 회상<small>${esc(nameOf(r.characterId))} · ${REL[r.relationshipType]} · 지나간 ${r.receipts.length}일 (최근 순)</small></h3><div class="scroll"><div class="s2logs">${rows || '<p>아직 지나간 날이 없어요</p>'}</div></div>`);
  }
  function cgHint(c) {
    let m = c.id.match(/^s(2out|3pool)_(\w+)$/); if (m) return `${m[1] === '2out' ? '5월 21일' : '6월 26일'} · ${CHARS[m[2]] ? nameOf(m[2]) : '단체사진'}`;
    if (c.id.startsWith('s2ev_')) return `5월 ${+c.src.match(/_(\d+)\.webp$/)[1]}일`;
    m = c.id.match(/^s([23])_(.+)_(\d+)$/); if (!m) return '???';
    const rt = m[2] === 'common' || m[2] === 'all' ? null : routeOf(m[2]); return `${m[1] === '2' ? 5 : 6}월 ${+m[3]}일${rt ? ` · ${m[2] === 'normal' ? '자기 성장' : `${nameOf(rt.characterId)} ${REL[rt.relationship]}`}` : ''}`;
  }
  function gallery() {
    const { s } = readS(), got = s ? gotEnds(s) : {}, by = {}, smr = (SM() ? SM().album(A().album()) : '') + (TR() ? TR().album(A().album()) : '');
    for (const r of C().routes) (by[r.characterId] = by[r.characterId] || []).push(r);
    const order = ['gpt', ...C().femaleIds, 'normal'];
    const n = Object.keys(got).length;
    const html = order.filter(id => by[id]).map(id => `<div class="s2gal"><div class="hd"><img src="${faceOf(id, 'happy')}" alt=""><b>${esc(nameOf(id))}</b></div><div class="rows">${by[id].map(rt => Object.keys(rt.endings).map(k => {
      const on = got[rt.id + ':' + k], en = VO().ending(rt.endings[k]);
      return on ? `<div class="en on"><span class="rb rb-${rt.relationship}">${ICON[rt.relationship]} ${REL[rt.relationship]}</span><b>${esc(en.title)}</b><small>${X().CAT_NAME[k]}</small><p>${esc(en.text)}</p></div>` : `<div class="en"><span class="rb rb-${rt.relationship}">${ICON[rt.relationship]} ${REL[rt.relationship]}</span><b>🔒 ???</b><small>${X().CAT_NAME[k]}</small></div>`;
    }).join('')).join('')}</div></div>`).join('');
    // LOVE_V53 5월 CG 칸: 본 그림만 열리고, 누르면 크게 본다
    const cgs = A().s2cgInfo ? A().s2cgInfo() : [], cn = cgs.filter(c => c.on).length;
    // v5.8 그림을 때별로 묶고, 잠긴 칸에는 언제 볼 수 있는지만 적는다(제목은 숨김)
    const GRP = [['s2_', '🌿 5월 이야기'], ['s2ev_', '☀️ 5월 초여름 이벤트'], ['s2out_', '🏕️ 단체 야유회'], ['s3_', '🌧 6월 이야기'], ['s3pool_', '🏊 여름 여행']];
    const cgHtml = GRP.map(([p, t]) => { const L = cgs.map((c, i) => [c, i]).filter(([c]) => c.id.startsWith(p)); return L.length ? `<div class="s2gal"><div class="hd"><b>${t} ${L.filter(([c]) => c.on).length} / ${L.length}</b></div><div class="rows s2cgs">${L.map(([c, i]) => c.on ? `<button data-cg="${i}"><img src="${c.show || c.src}" alt="" loading="lazy"><b>${esc(c.title)}</b></button>` : `<div class="lk"><i>🔒</i><b>${esc(cgHint(c))}</b></div>`).join('')}</div></div>` : ''; }).join('');
    const jn = june() ? june().album(s ? Object.values(s.runs) : []) : '';
    const TAB = [['cg', `📷 그림 ${cn} / ${cgs.length}`, cgHtml], ['end', `🎬 엔딩 ${n} / 52`, html + jn], ['dept', DP() ? `🏢 부서 ${DP().got(A().album())} / ${DP().total()}` : '', DP() ? DP().album(A().album()) : ''], ['walk', WK() ? `🗺️ 산책 ${WK().got(A().album())} / ${WK().total()}` : '', WK() ? WK().album(A().album()) : ''], ['play', '🏕️ 여행 · 놀이', smr]].filter(t => t[2]);
    return A().modal(`<h3>🖼 5월 · 6월 앨범<small>본 그림과 완주한 결말만 열려요</small></h3><div class="s2tabs" role="tablist">${TAB.map(([k, t], i) => `<button type="button" role="tab" data-tab="${k}" aria-selected="${!i}">${t}</button>`).join('')}</div><div class="scroll">${TAB.map(([k, , h], i) => `<div data-pane="${k}"${i ? ' hidden' : ''}>${h}</div>`).join('')}</div>`, (m, done) => {
      m.querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { m.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === b)); m.querySelectorAll('[data-pane]').forEach(x => { x.hidden = x.dataset.pane !== b.dataset.tab; }); m.querySelector('.scroll').scrollTop = 0; SND.sfx('page'); }; });
      m.querySelectorAll('[data-cg]').forEach(b => { b.onclick = () => {
        const c = cgs[+b.dataset.cg], v = document.createElement('div'); v.className = 's2cgv'; v.innerHTML = `<img src="${c.show || c.src}" alt="${esc(c.title)}"><span>${esc(c.title)} · 누르면 닫혀요</span>`;
        v.onclick = e => { e.stopPropagation(); v.remove(); }; m.appendChild(v);
      }; });
      m.querySelectorAll('[data-walk]').forEach(b => { b.onclick = () => done({ walk: b.dataset.walk }); });
      m.querySelectorAll('[data-trip]').forEach(b => { b.onclick = () => done({ trip: b.dataset.trip }); });
    }).then(v => {   // LOVE_V57 다시 가기: 점수 · 날짜는 그대로 두고 장면만 다시 본다
      if (!v || !(v.trip || v.walk)) return;
      if (typeof LoveHub !== 'undefined' && LoveHub.on) return LoveHub.again(v);   // LOVE_V72 감상실에서 열었으면 그 자리에서 다시 본다
      const { s: s2 } = readS(), r = s2 && s2.runs[s2.active];
      if (busy || !el || el.classList.contains('hidden') || !r) return A().toast('<span class="ico">🏕️</span><span>타이틀의 감상실이나 5월 · 6월 화면의 앨범에서 다시 갈 수 있어요</span>');
      if (v.walk) { const [place, who] = v.walk.split(':'); return walkGo(r, { place, who }, true); }
      return showHubAfter(async () => { A().setMode(true, r.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null); A().clearLog(); await A().fadeOut(); await TR().play(v.trip, { who: r.characterId, rel: r.relationshipType, route: r.route }, A()); });
    });
  }
  function download(name, text) {
    const u = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  }
  const ymd = () => { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; };
  function backupModal() {
    const r1 = localStorage.getItem(R1_KEY), { s } = readS(), empty = s && !Object.keys(s.transfers).length && !Object.keys(s.runs).length;
    return A().modal(`<h3>💾 ${june() ? '5월 · 6월' : '5월'} 기록 백업 · 복원<small>이 기록은 4월 저장과 따로 보관돼요 · 4월 저장과 앨범은 건드리지 않아요</small></h3>
      <div class="bak"><div class="row"><button class="btn" data-b="exp">💾 5월 백업 파일 받기</button>${june() ? '<button class="btn" data-b="sexp">📱 휴대폰 · 6월 백업 파일 받기</button>' : ''}</div>
      <label>백업 파일 내용 붙여넣기</label><textarea id="s2in" placeholder="백업 파일(JSON) 내용을 붙여 넣으세요 — 5월 파일과 휴대폰 · 6월 파일을 알아서 구분해요"></textarea>
      <label class="ck"><input type="checkbox" id="s2ok"> 지금의 기록을 바꾸는 데 동의해요 (바꾸기 전에 지금 기록을 파일로 먼저 받아 둡니다)</label>
      <div class="row"><button class="btn sub" data-b="imp">↩ 복원하기</button></div>
      ${r1 ? `<label>예전 버전의 5월 기록</label><p class="msg">예전 원본은 지우지 않아요. ${empty ? '원본을 파일로 받은 뒤 지금 5월로 옮길 수 있어요.' : '지금 5월 기록이 이미 있어 자동으로 옮기지 않아요. 원본만 받아 둘 수 있어요.'}</p><div class="row"><button class="btn sub" data-b="r1raw">📁 예전 원본 받기</button>${empty ? '<button class="btn sub" data-b="r1mig">➜ 지금 5월로 옮기기</button>' : ''}</div>` : ''}
      <p class="msg" id="s2msg"></p></div>`, (m, done) => {
      const msg = t => { m.querySelector('#s2msg').textContent = t; };
      m.querySelectorAll('[data-b]').forEach(b => { b.onclick = () => {
        try {
          const k = b.dataset.b;
          if (k === 'exp') { download(`jiryeok-love-may-${ymd()}.json`, S2().exportBackup(localStorage)); msg('백업 파일을 받았어요.'); }
          if (k === 'imp') {
            if (!m.querySelector('#s2ok').checked) return msg('바꾸기 동의에 체크해 주세요.');
            const raw = m.querySelector('#s2in').value.trim(); if (!raw) return msg('백업 내용을 붙여 넣어 주세요.');
            if (june() && june().isBackup(raw)) { june().restore(raw, ymd()); msg('휴대폰 · 6월 기록을 복원했어요. 이전 기록은 파일로 받아 두었어요.'); return render(); }
            const cur = S2().read(localStorage);
            download(`jiryeok-love-may-before-restore-${ymd()}.json`, JSON.stringify(cur, null, 2));
            S2().importBackup(localStorage, raw, true, cur.revision); msg('복원했어요. 이전 기록은 파일로 받아 두었어요.'); render();
          }
          if (k === 'sexp') { june().backup(ymd()); msg('휴대폰 · 6월 기록 파일을 받았어요.'); }
          if (k === 'r1raw') { download(`jiryeok-love-s2-r1-${ymd()}.json`, localStorage.getItem(R1_KEY) || ''); msg('예전 원본을 받았어요.'); }
          if (k === 'r1mig') {
            if (!confirm('예전 기록을 지금 5월로 옮길까요? 예전 원본은 그대로 남아요.')) return;
            download(`jiryeok-love-s2-r1-${ymd()}.json`, localStorage.getItem(R1_KEY) || '');
            S2().migrateR1(localStorage, localStorage.getItem(R1_KEY), true, S2().read(localStorage).revision); msg('옮겼어요. 예전 원본은 그대로예요.'); render();
          }
        } catch (ex) { msg('처리하지 못했어요 — 기록은 바뀌지 않았어요: ' + (ex.message || ex)); }
      }; });
    });
  }
  return { titleInfo, albumInfo, open, gallery, show, _t: { readS, sources, proofAlbum, render, playDay, playEnding } };
})();
