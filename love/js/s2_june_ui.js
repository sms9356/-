// v5.5 6월 이야기 「장마와 반년」 화면. season2_ui.js 가 만들고 부른다(create 로 공용 도구를 넘겨받는다).
// 진행 · 저장은 s2_june_core.js, 원고는 s2_june_v55.js. 4월 · 5월 저장과 점수는 건드리지 않는다.
'use strict';
const LoveJuneUI = (() => {
  const K = () => LoveJuneCore, J = () => LoveJuneV55;
  const WD = d => ['월', '화', '수', '목', '금', '토', '일'][d % 7];   // 2027년 6월 1일 = 화요일
  const SM = () => (typeof LoveSummer !== 'undefined' ? LoveSummer : null);   // 여름 날씨 · 놀이 · 새 배경
  const RELN = { romance: '연애', friendship: '우정', workplace: '신뢰', team: '팀워크' };
  const WORK = ['office', 'meeting', 'chief', 'server', 'hall', 'pantry', 'cafeteria', 'rooftop', 'lobby', 'copy', 'studio'];
  const LEAN = {
    work: '(돌아보니 이번 달은 일에 마음을 많이 썼다. 끝낸 일의 목록이 꽤 길다. 7월에는 그늘도 한 칸 넣어 두기로 했다.)',
    relation: '(돌아보니 이번 달은 사람 곁에 오래 있었다. 달력에는 약속이 아니라 이름이 적혀 있다.)',
    life: '(돌아보니 이번 달은 나를 잘 돌봤다. 잠도 잤고, 복숭아도 먹었고, 비도 실컷 봤다.)',
    even: '(돌아보니 어느 하나로 기울지 않은 달이었다. 일도, 사람도, 쉬는 날도 저마다 자리가 있었다.)' };

  function create({ A, X, esc, faceOf, nameOf, routeOf, REL, ICON, bar, lifeBtn, pick, showHubAfter, download, NR, nearPlay, fiftyPlay, ddayTag }) {
    const state = r => { try { return K().canOpen(r) ? { v: K().view(localStorage, r) } : {}; } catch (e) { return { err: String(e.message || e) }; } };
    const name = (t, r) => esc(String(t).replace(/\{name\}/g, r.name));
    const inProgress = r => { const { v } = state(r); return !!v && !v.finished; };
    const label = r => { const { v } = state(r); return v ? (v.finished ? '6월 완주' : `6월 ${v.day}일`) : ''; };
    // 5월 완주 화면의 버튼
    function entry(r) {
      if (!K().canOpen(r)) return '';
      const { v, err } = state(r);
      return `<button class="go" data-act="june">${err ? '⚠ 6월 기록 확인' : !v ? '🌧 6월 이야기 시작' : v.finished ? '🌧 6월 이야기 보기' : `🌧 6월 ${v.day}일 이어하기`}</button>`;
    }
    // 관계 목록의 6월 칸: 5월을 완주한 회차마다 하나
    function list(runs) {
      const on = runs.filter(r => K().canOpen(r)); if (!on.length) return '';
      return `<h3 class="junehd">🌧 6월 이야기 <small>5월을 완주한 회차에서 이어져요</small></h3>${on.reverse().map(r => { const { v, err } = state(r); return `<div class="s2card" style="--c:#6f9fd0"><img src="${faceOf(r.characterId)}" alt=""><div><b>${esc(nameOf(r.characterId))} <span class="rb rb-${r.relationshipType}">${ICON[r.relationshipType]} ${REL[r.relationshipType]}</span></b><small>${esc(r.name)} 사원 · ${X().CAT_NAME[r.category]} 다음 이야기</small><small>${err ? '⚠ 기록 확인 필요' : !v ? '아직 시작 전' : v.finished ? '6월 완주' : `진행 중 6월 ${v.day}일`}</small></div><button data-act="june" data-r="${esc(r.id)}">${!v ? '▶ 시작' : v.finished ? '보기' : '▶ 이어하기'}</button></div>`; }).join('')}`;
    }
    function begin(r) { const { v, err } = state(r); if (!err && !v) K().begin(localStorage, r); }

    const kindName = (s, r) => s.kind === 'common' ? '공통 이야기' : s.kind === 'route' ? `${REL[r.relationshipType]} 이야기` : '자유 일정';
    function cal(r, v) {
      const done = {}; for (const a of v.log) done[a.day] = a;
      const cells = ['<i class="pad"></i>'];   // 6월 1일이 화요일
      for (let d = 1; d <= K().DAYS; d++) {
        const s = J().scene(r.route, d), a = done[d], ic = d === NR().FIFTY && NR().fifty(r.characterId) && r.relationshipType === 'romance' ? '💞' : s.kind === 'common' ? '🏢' : s.kind === 'route' ? ICON[r.relationshipType] : typeof LoveTrip !== 'undefined' && LoveTrip.on(6, d) ? '🏊' : s.bg[2] ? '☔' : '';
        cells.push(`<i class="${d === v.day ? 'now' : ''}${a ? ' ok' : ''} k-${s.kind}" title="${esc(`6월 ${d}일 · ${a || d === v.day ? s.title : kindName(s, r)}${a ? ' — ' + a.memory : ''}`)}"><b>${d}</b><span>${a ? '✓' : ic}</span></i>`);
      }
      return `<div class="s2cal"><div class="wd">${['월', '화', '수', '목', '금', '토', '일'].map(w => `<u>${w}</u>`).join('')}</div><div class="gd">${cells.join('')}</div><div class="lg">🏢 공통 · ${ICON[r.relationshipType]} 관계 장면 · ☔ 비 오는 날${typeof LoveTrip !== 'undefined' ? ' · 🏊 여름 여행' : ''}</div></div>`;
    }
    function hub(r) {
      const { v, err } = state(r), rel = r.relationshipType, rt = routeOf(r.route), C0 = CHARS[r.characterId];
      const btns = x => `<div class="s2btns sm">${x}<button data-act="jback">🌿 5월 화면</button><button data-act="list">🗂 관계 목록</button><button data-act="album">🖼 앨범</button><button data-act="backup">💾</button><button data-act="set">⚙️</button><button data-act="title">🏠</button></div>`;
      if (err || !v) return `<div class="s2wrap june"><div class="s2head"><h2>🌧 6월 이야기</h2>${btns('')}</div><div class="s2box warn"><h3>⚠ 6월 기록을 읽을 수 없어요</h3><p>원본은 지우지 않고 그대로 두었어요. 4월 · 5월 기록에는 영향이 없어요.</p><div class="s2btns"><button data-act="jraw">💾 원본 기록 받기</button><button data-act="backup">📦 백업 · 복원</button></div></div></div>`;
      let today;
      if (v.finished) {
        const e = J().ending(r.route);
        today = `<div class="s2today end"><small>6월 완주 · 6월의 마무리</small><h3>${ICON[rel]} ${esc(e.title)}</h3><p>서른 날의 기록이 모두 남았어요. 7월 이야기는 아직 준비 중이에요.</p><div class="s2btns"><button data-act="jend">🎬 마무리 다시 보기</button></div></div>`;
      } else {
        const s = J().scene(r.route, v.day), first = s.pre[0], trip = typeof LoveTrip !== 'undefined' && LoveTrip.on(6, v.day);
        today = `<div class="s2today"><small>6월 ${v.day}일 ${WD(v.day)}요일 · ${trip ? LoveTrip.label(trip) + ' + ' : ''}${rel === 'romance' && v.day === NR().FIFTY ? '💞 함께한 지 50일 + ' : ''}${kindName(s, r)}${SM() ? ' · ' + SM().info(6, v.day).text : s.bg[2] ? ' · ☔' : ''}</small><h3>${esc(s.title)}</h3><p>${trip ? '짐은 가볍게, 수건은 넉넉히. 세 사람을 골라 만날 수 있어요.' : name(first[2].replace(/^\(|\)$/g, ''), r)}</p><button class="go" data-act="jplay">▶ 6월 ${v.day}일 진행</button></div>`;
      }
      const d = Math.min(v.day, K().DAYS);
      return `<div class="s2wrap june"><div class="s2head"><h2>🌧 6월 ${d}일 <small>${esc(r.name)} 사원 · 장마와 반년</small></h2>${btns(`${lifeBtn(r)}<button data-act="jlog">📜 대사 회상</button>`)}</div>
        <div class="s2cols run"><div class="s2box who" style="--c:${C0 ? C0.color : '#7bb07b'}"><img class="bust" src="${faceOf(r.characterId, 'smile')}" alt=""><b>${esc(nameOf(r.characterId))}</b><span class="rb rb-${rel}">${ICON[rel]} ${REL[rel]}</span>${ddayTag(rel, 6, d, v.day > NR().FIFTY && !!NR().fifty(r.characterId))}<small>「${esc(rt.title)}」 그다음</small>
          ${bar('📈 업무', v.stats.work, 'w')}${bar(`${ICON[rel]} ${RELN[rel]}`, v.stats.relation, 'r')}${bar('🌿 생활', v.stats.life, 'b')}<p class="hint">6월 점수는 5월과 따로 세요. 점수로 성공 · 실패를 가르지 않아요.</p><p class="hint auto">💾 하루가 끝날 때마다 자동 저장돼요</p></div>
        <div class="s2box">${today}${cal(r, v)}</div></div></div>`;
    }

    // ───────── 진행 ─────────
    // 한 번에 한 사람만 세운다. far(전화 · 화면 너머)면 전신 그림 없이 얼굴만
    function stage(r, far) {
      let on = null;
      const act = async (list, cgOn) => {
        for (const [w, x, t] of list || []) {
          const id = w === '@' ? r.characterId : w;
          if (id && id !== 'me' && CHARS[id]) { if (!far && !cgOn && on !== id) { if (on) A().hide(on); A().show(id, 'center'); on = id; } await A().say({ who: id, expr: x || 'smile', text: t }); }
          else await A().say({ who: id === 'me' ? 'me' : null, text: t });
        }
      };
      act.off = () => { A().hide('all'); on = null; };
      return act;
    }
    const firstFace = (list, r) => { const l = list.find(x => x[0] && x[0] !== 'me'); return l ? (l[0] === '@' ? r.characterId : l[0]) : null; };
    function delta(a, b, rel) {
      const L = { work: '업무', relation: RELN[rel], life: '생활' }, out = ['work', 'relation', 'life'].filter(k => a[k] !== b[k]).map(k => `${L[k]} <b>${b[k] > a[k] ? '+' : ''}${b[k] - a[k]}</b>`);
      return out.length ? `<span class="ico">${ICON[rel]}</span><span>${out.join(' · ')}</span>` : '';
    }
    async function setScene(bg, dress, bgm, day, route, force) {
      A().setDress(dress); await A().setBg(bg[0], bg[1], 'cut'); SND.bgm(bg[2] ? 'rain' : bgm);
      if (SM()) SM().weather(6, day, bg, { route, wet: !!bg[2], force }); else if (bg[2]) A().fx(['rain']);
    }
    const play = r => showHubAfter(async () => {
      const v = K().view(localStorage, r); if (!v || v.finished) return;
      const day = v.day, rel = r.relationshipType;
      A().setMode(true, r.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null); A().clearLog(); await A().fadeOut();
      const tr = typeof LoveTrip !== 'undefined' ? LoveTrip.on(6, day) : null;   // LOVE_V57 여름 여행
      if (tr) { await LoveTrip.play(tr, { who: r.characterId, rel, route: r.route }, A()); await A().fadeOut(); }
      const fifty = day === NR().FIFTY && rel === 'romance' && NR().fifty(r.characterId); if (fifty) { await fiftyPlay(r); await A().fadeOut(); }   // LOVE_V70 오십 일
      const v2 = await dayShow(r, day, { v, trip: !!tr, commit: i => K().commit(localStorage, r, day, i) });   // 고르는 즉시 확정. 저장된 날짜와 다르면 쓰지 않는다
      if (v2.finished) { await A().fadeOut(); A().endScene(); await ending(r, false); }
    });
    // LOVE_V72 그날의 이야기. o.commit 이 있으면 진행, 없으면 감상실의 다시 보기(놀이 · 점수 · 알림 · 하루 끝 장면 없이 이야기만)
    async function dayShow(r, day, o) {
      const live = !!o.commit, rel = r.relationshipType, s0 = J().scene(r.route, day), s = SM() ? Object.assign({}, s0, { bg: SM().bgFor(6, r.route, day, s0.bg) }) : s0, B = X().BGM;
      const sun = document.getElementById('s2sun'); if (sun) { if (s.bg[2]) sun.remove(); else sun.className = s.bg[1]; }
      await setScene(s.bg, WORK.includes(s.bg[0]) && day !== 19 ? null : 'casual', s.kind === 'common' ? B.common : s.kind === 'free' ? B.free : (B[rel] || 'calm'), day, r.route);
      const f0 = s.bg[3] ? null : firstFace(s.pre, r), ready = f0 && A().standReady ? A().standReady(f0) : null;
      await A().fadeIn();
      if (live && !o.trip) await A().card(`6월 ${day}일 ${WD(day)}요일`, s.title, s.kind === 'route' ? `${ICON[rel]} ${kindName(s, r)}` : kindName(s, r), 1500);
      if (ready) await Promise.race([ready, new Promise(ok => setTimeout(ok, 1500))]);
      const act = stage(r, s.bg[3]);
      const cid = SM() && SM().juneCg(r.route, day), cgOn = cid ? await A().s2cg(cid) : false;   // 새 CG 는 선택지 전에 닫는다
      await act(s.pre, cgOn); if (cgOn) { act.off(); await A().s2cg(null); }
      if (s.kind === 'free') { const l = J().say(r.characterId, day); if (l) await act([[r.characterId, l[0], l[1]]]); }
      if (live && SM() && SM().has(6, day)) { act.off(); await SM().play(6, day, r.characterId, A()); act.off(); }
      const i = await A().ask(s.kind === 'free' ? '오늘은 어떻게 보낼까?' : '어떻게 할까?', s.choices.map(c => c.label), o.was);
      const v2 = live ? o.commit(i) : null, ch = s.choices[i];
      await act(ch.lines);
      if (s.kind === 'route' && ch.effect[1] >= 3) A().fx([rel === 'romance' ? 'hearts' : 'sparkle']);
      await act(s.after); act.off();
      if (live) {
        await nearPlay(NR().beat({ rel, id: r.characterId, month: 6, day }), r, 6, day);   // LOVE_V70
        const dh = delta(o.v.stats, v2.stats, rel); if (dh) A().toast(dh);
        A().toast(`<span class="ico">📒</span><span>추억 <b>${esc(ch.memory)}</b></span>`);
      }
      A().hide('all'); return v2;
    }
    async function ending(r, replay) {
      const v = K().view(localStorage, r); if (!v || !v.finished) return;
      const e = J().ending(r.route), rel = r.relationshipType, f0 = firstFace(e.lines, r);
      A().setMode(true, r.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null); const sun = document.getElementById('s2sun'); if (sun) sun.className = e.bg[1];
      await setScene(e.bg, WORK.includes(e.bg[0]) ? null : 'casual', 'ed', 30, r.route, e.bg[1] === 'eve' ? 'rainbow' : e.bg[1] === 'night' ? 'clear' : 'sun');
      if (f0 && A().standReady) await Promise.race([A().standReady(f0), new Promise(ok => setTimeout(ok, 1500))]);
      await A().fadeIn();
      if (!replay) await A().card('6월 30일 · 완주', '장마와 함께 반년이 접혔다', '', 1600);
      await A().card(`${ICON[rel]} ${e.title}`, `${nameOf(r.characterId)} · ${REL[rel]}`, '6월의 마무리', 2400);
      await stage(r, 0)(e.lines);
      A().hide('all'); A().fx(['sparkle']);
      const four = v.log.filter(a => a.scene.kind === 'route').map(a => `「${a.memory}」`);
      await A().say({ who: null, text: `(6월의 달력에 네 장면이 남았다. ${four.join(', ')}.)` });
      await A().say({ who: null, text: LEAN[K().lean(v.stats)] });
      if (rel === 'romance') A().fx(['hearts']); A().fx(['boom']);
      await A().card('상반기 결재 완료', '7월의 첫 줄은 아직 비어 있다', '6월 이야기를 끝까지 봤어요', 2200);
    }
    // ───────── 회상 · 앨범 · 백업 ─────────
    function recall(r) {
      const v = K().view(localStorage, r), who = (w, r) => w === 'me' ? r.name : w === '@' ? nameOf(r.characterId) : w ? nameOf(w) : '내레이션';
      const ls = a => (a || []).map(([w, , t]) => `<p${w === 'me' ? ' class="me"' : ''}><em>${esc(who(w, r))}</em> ${name(t, r)}</p>`).join('');
      const rows = v.log.slice().reverse().map(a => { const s = a.scene, c = s.choices[a.choice], l = s.kind === 'free' ? J().say(r.characterId, a.day) : null; return `<div class="s2log"><b>6월 ${a.day}일 · ${esc(s.title)}</b>${ls(s.pre)}${l ? ls([[r.characterId, l[0], l[1]]]) : ''}<p class="me">▶ ${esc(c.label)}</p>${ls(c.lines)}${ls(s.after)}${ls((NR().beat({ rel: r.relationshipType, id: r.characterId, month: 6, day: a.day }) || {}).lines)}<small>📒 ${esc(c.memory)}</small></div>`; }).join('');
      return A().modal(`<h3>📜 6월 대사 회상<small>${esc(nameOf(r.characterId))} · ${REL[r.relationshipType]} · 지나간 ${v.log.length}일 (최근 순 · 내가 고른 쪽만)</small></h3><div class="scroll"><div class="s2logs">${rows || '<p>아직 지나간 날이 없어요</p>'}</div></div>`);
    }
    function album(runs) {
      const got = new Set(runs.filter(r => { const { v } = state(r); return v && v.finished; }).map(r => r.route)), all = J().routes();
      return `<div class="s2gal"><div class="hd"><b>🌧 6월의 마무리 ${got.size} / ${all.length}</b></div><div class="rows">${all.map(id => { const rt = routeOf(id), on = got.has(id); return `<div class="en${on ? ' on' : ''}"><span class="rb rb-${rt.relationship}">${ICON[rt.relationship]} ${esc(nameOf(rt.characterId))}</span><b>${on ? esc(J().ending(id).title) : '🔒 ???'}</b><small>${REL[rt.relationship]}</small></div>`; }).join('')}</div></div>`;
    }
    const rawSide = () => localStorage.getItem(LoveLifeCore.KEY) || '';
    const isBackup = t => { try { const o = JSON.parse(t); return !!o && o.schema === 1 && !!o.runs && !('transfers' in o) && !('contentVersion' in o); } catch (e) { return false; } };
    const backup = ymd => download(`jiryeok-love-phone-june-${ymd}.json`, K().exportBackup(localStorage));
    function restore(text, ymd) { if (rawSide()) download(`jiryeok-love-phone-june-before-restore-${ymd}.json`, rawSide()); K().importBackup(localStorage, text, true); }
    async function act(a, r) {
      if (a === 'jplay') return play(r);
      if (a === 'jlog') return recall(r);
      if (a === 'jend') return showHubAfter(async () => { await A().fadeOut(); await ending(r, true); });
      if (a === 'j50') return showHubAfter(async () => { A().setMode(true, r.name, typeof LoveDept !== 'undefined' ? LoveDept.team(localStorage, r) : null); A().clearLog(); await A().fadeOut(); await fiftyPlay(r); });
      if (a === 'jraw') return download('jiryeok-love-phone-june-raw.json', rawSide());
    }
    return { entry, list, begin, hub, act, album, inProgress, label, isBackup, backup, restore, show: { day: dayShow, ending: r => ending(r, true) } };   // show: 감상실의 다시 보기(LOVE_V72)
  }
  return { create };
})();
