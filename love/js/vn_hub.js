// v7.1 감상실: 이야기 지도(장면 다시 보기) · 영상 · 음악실 · 인물 도감 · 용어 사전 · 앨범을 한 화면에 모은다. 타이틀의 GALLERY 에서 연다.
// 무엇을 봤는지는 엔진이 예전부터 적어 온 「읽은 대사」 기록으로 알아낸다. 그래서 옛 저장도 본 장면이 바로 열린다.
// v7.2 이야기 지도는 4월 · 5월 · 6월로 나뉜다. 5월과 6월의 칸은 js/vn_hub_s2.js 가 만든다.
// 다시 보기는 임시 상태(SPECIAL='replay')로만 재생한다: 저장 · 호감도 · 업적 · 소지품을 건드리지 않는다.
'use strict';
const LoveHub = (() => {
  const A = () => Game.vn, $ = s => document.querySelector(s), esc = t => LoveVN.esc(t);
  const TABS = [['map', '이야기 지도', 'STORY MAP'], ['movie', '영상', 'MOVIE'], ['music', '음악실', 'SOUND'], ['chara', '인물 도감', 'CHARACTER'], ['tips', '용어 사전', 'TIPS'], ['album', '앨범 · 업적', 'ALBUM']];
  const S = { tab: 'map', mon: 4, who: 'all', cw: 'meru', look: '', face: 'smile', tip: '문서', top: {} };
  let el = null, seenC = new Map(), closing = null, playing = false, turn = 0;   // playing: 다시 보기 · 앨범 재생이 겹쳐 시작되지 않게

  // ───────── 본 장면 ─────────
  const says = ops => (ops || []).filter(o => o.op === 'say');
  function seen(id) {
    if (seenC.has(id)) return seenC.get(id);
    // 그 사람의 시점 · 엔딩 뒤 이야기는 「마음 앨범」에서 글로 보여 주는 것이라, 앨범과 같은 조건(그 사람의 연애 엔딩)으로 연다
    const a = id.match(/^(?:pov|after)_([a-z]+)_0\d$/); if (a) { const v = !!A().album().ends[a[1]]; seenC.set(id, v); return v; }
    const L = says(A().SCENES[id]), n = L.filter(o => A().READ.has(A().readKey(o))).length, v = L.length > 0 && n >= Math.max(1, Math.ceil(L.length * .5));
    seenC.set(id, v); return v;
  }
  const has = id => !!A().SCENES[id] && says(A().SCENES[id]).length > 0;
  const ENDT = id => (typeof END_CREDIT !== 'undefined' && END_CREDIT[id] ? END_CREDIT[id][0] : '');
  const CALLT = { gpt: '용건 없는 전화', meru: '사수의 전화', singyu: '비워 둔 객석', byeong: '짧은 통화', itwo: '듣는 사람의 전화', quokka: '레이드 끝난 뒤의 전화', ramu: '도장 찍은 날의 전화', mok: '디저트 메뉴 전화', aryeon: '달 색의 이름', mona: '사흘 연습한 전화' };
  function title(id) {
    const t = A().SCENES[id] && A().SCENES[id].title; if (t) return t;
    let m; if ((m = id.match(/^(\w+)_end$/))) return m[1] === 'gpt' ? ENDT('gpt') || '마지막 결재' : ENDT(m[1]);
    if ((m = id.match(/^(\w+)_call$/))) return CALLT[m[1]] || '전화';
    const o = (A().SCENES[id] || []).find(x => x.op === 'title'); if (o) { const p = o.rest.split('|'); return (p[1] || p[0]).trim(); }
    return id === 'cookie' ? '크레딧이 끝난 뒤' : id === 'end_normal' ? '모두의 동료' : id;
  }

  // ───────── 이야기 지도 ─────────
  const SLOT = ['평일 점심', '평일 퇴근 전', '평일 퇴근 후'];
  const loc = k => A().placeName(k) || k;
  // 지부장님은 연애 상대가 아니다(엔진의 NO_ROMANCE): 본편에서 열 방법이 없는 칸은 지도에 올리지 않는다
  const NOROM = new Set(['gpt_date', 'gpt_end', 'after_gpt', 'bad_no_gpt', 'xend_wait_gpt', 'side45_gpt', 'date_gpt_a', 'date_gpt_b', 'love2_gpt_conflict', 'love2_gpt_repair', 'rom_gpt_1', 'rom_gpt_2', 'rom_gpt_3', 'pov_gpt_01', 'pov_gpt_02', 'after_gpt_01', 'after_gpt_02']);
  const TRACK = id => [
    ['만남', [id + 1, id + 2, id + 3]],
    ['주말과 취미', [id + '_w1', id + '_w2', id + '_h', id + '_date', id + '_call']],
    ['마음', ['rom_' + id + '_1', 'rom_' + id + '_2', 'rom_' + id + '_3', 'side45_' + id, 'mood_' + id]],
    ['약속과 고비', ['date_' + id + '_a', 'date_' + id + '_b', 'love2_' + id + '_conflict', 'love2_' + id + '_repair']],
    ['4월 30일', [id + '_end', 'after_' + id, 'r2end_' + id + '_friendship', 'r2end_' + id + '_workplace', 'xend_friend_' + id, 'xend_wait_' + id, 'bad_no_' + id]],
    ['그 사람의 시점', ['pov_' + id + '_01', 'pov_' + id + '_02', 'after_' + id + '_01', 'after_' + id + '_02']],
  ].map(([t, l]) => [t, l.filter(x => has(x) && !NOROM.has(x))]).filter(r => r[1].length);
  const DAYS = () => { const by = {}; for (const [d, c] of Object.entries(CAL)) for (const k of ['am', 'lunch', 'wk', 'eve']) if (c[k] && has(c[k])) (by[d] = by[d] || []).push([c[k], k]); (by[0] = by[0] || []).push(...['home_pro', 'pro'].filter(has).map(x => [x, 'am'])); return by; };
  const seq = (p, n, s = 1) => Array.from({ length: n }, (_, i) => p + (i + s));
  const COMMON = () => [
    ['입사 전', ['pro0']],
    ...Object.entries(DAYS()).sort((a, b) => a[0] - b[0]).reduce((w, [d, l]) => { const k = d < 3 ? 0 : Math.floor((+d + 3) / 7); (w[k] = w[k] || []).push(...l.map(x => [x[0], +d, x[1]])); return w; }, []).map((l, i) => l && ['4월 ' + ['첫', '둘째', '셋째', '넷째', '마지막'][i] + ' 주', l]).filter(Boolean),
    ['아침 회의', seq('brief', 8)], ['돌발 상황', seq('sud', 33)], ['불금', ['bul1', 'bul2']],
    ['견적서 사건', ['arc1', 'arc2A', 'arc2B', 'arc2C', 'arc3_team', 'arc3_fin', 'arc3_late', 'arc3_trust', 'arc3_solo']],
    ['엄마의 전화', ['mom1', 'mom2']], ['보이는 라디오', CHAR_IDS.map(id => 'radio_' + id).concat('radio_all')],
    ['또 다른 끝', ['end_normal', 'cookie', 'bad_fail', 'bad_burn', 'bad_lie', 'bad_alone']],
  ].map(([t, l]) => [t, l.filter(x => has(Array.isArray(x) ? x[0] : x))]).filter(r => r[1].length);
  // 아직 못 본 칸에 적는 말: 언제 · 어디서 · 얼마나 가까워지면
  const PART = { am: '아침 업무 시간에', lunch: '점심시간에', wk: '주말 낮에', eve: '퇴근 후에' };
  function hint(id, day, part) {
    let m;
    if (day !== undefined) return PART[part] || '4월의 어느 날';
    if ((m = id.match(/^([a-z]+)([123])$/)) && ROUTE[m[1]]) { const n = +m[2] - 1, [l, s] = ROUTE[m[1]].ev[n]; return `${SLOT[s]} · ${loc(l)}` + (n ? ` · 호감도 ${n === 1 ? NEED.ev2 : NEED.ev3}, 4월 ${EV_DAY[n] + 1}일부터` : ''); }
    if (/_w[12]$/.test(id)) return '주말 나들이에서 마주치면';
    if ((m = id.match(/^(\w+)_h$/))) { const p = loc(HOBBY[m[1]].main); return p === '퇴근길' ? '퇴근길에서 마주치면' : `퇴근 후 ${p}에서 마주치면`; }
    if (/_date$/.test(id)) return `호감도 ${DATE_NEED} · 주말 아침의 데이트 신청`;
    if (/_call$/.test(id)) return '가까워지면 밤에 걸려 오는 전화';
    if (/^mood_/.test(id)) return '조금 가까워진 뒤 어느 평일에';
    if (/^love2_/.test(id)) return /_repair$/.test(id) ? '마음이 엇갈린 다음 날부터, 다시 만나면' : '마음 이야기 두 편을 함께한 뒤';
    const e = typeof LoveRomanceContent !== 'undefined' && LoveRomanceContent.byId[id];
    if (e && e.kind === 'emotion') return `만난 뒤 「조금 더 이야기한다」 · 호감도 ${e.minAff}`;
    if (e && e.kind === 'date') return `만난 뒤 「다음 만남을 약속한다」 · ${loc(e.loc)} · 호감도 ${e.minAff}`;
    if (/^pov_|_0[12]$/.test(id)) return '이 사람의 연애 엔딩을 본 뒤';
    if (/_end$/.test(id)) return `세 이야기를 모두 보고 호감도 ${NEED.end}, 창립기념일 밤에`;
    if (/^after_/.test(id)) return '주말 데이트를 한 사람과 연애 엔딩을 맞으면';
    if ((m = id.match(/^r2end_\w+?_(friendship|workplace)$/))) return id === 'r2end_gpt_workplace' ? `세 이야기를 모두 보고 호감도 ${NEED.end}, 창립기념일 밤에` : `수첩의 「관계 방향」을 ${m[1] === 'friendship' ? '친구로' : '직장관계로'} 정하고 4월 30일까지`;
    if (/^xend_/.test(id)) return '「모두의 동료」 뒤, 가장 가까운 사람에게';
    if ((m = id.match(/^bad_(\w+)$/)) && typeof BAD !== 'undefined') return (BAD[m[1]] || {}).how || '다른 결말';
    if (/^brief/.test(id)) return '평일 아침 회의'; if (/^sud/.test(id)) return '평일 낮에 가끔'; if (/^bul/.test(id)) return '행사 없는 금요일 밤';
    if (/^arc/.test(id)) return '견적서에 0 하나가 빠진 날부터'; if (/^mom/.test(id)) return '집에서 받는 전화';
    if (/^radio_/.test(id)) return id === 'radio_all' ? '4월 29일 점심, 마지막 방송' : '점심 방송이 있는 날';
    if (id === 'pro0') return '처음부터 시작하면'; if (id === 'end_normal') return '4월 30일 밤, 아무에게도 마음을 전하지 않으면'; if (id === 'cookie') return '엔딩 크레딧이 끝난 뒤';
    return '4월의 어느 날';
  }
  const all = () => [...new Set([...COMMON().flatMap(r => r[1].map(x => (Array.isArray(x) ? x[0] : x))), ...CHAR_IDS.flatMap(id => TRACK(id).flatMap(r => r[1]))])];
  const s2on = () => typeof LoveHubS2 !== 'undefined' && LoveHubS2.ready();
  // 달마다 같은 모양의 묶음을 넘겨받아 그린다: rows [[제목, [{ id, lb, t, why, on }]]] · n 본 칸 · all 모든 칸 · pr(사람) 본 비율
  function map4() {
    const L = all(), pr = id => { const l = TRACK(id).flatMap(r => r[1]); return Math.round(l.filter(seen).length / l.length * 100); };
    const node = (x, i) => { const id = Array.isArray(x) ? x[0] : x, d = Array.isArray(x) ? x[1] : undefined, on = seen(id); return { id, lb: d !== undefined ? '4/' + (d + 1) : i + 1, on, t: on ? title(id) : '', why: on ? '' : hint(id, d, x[2]) }; };
    return { rows: (S.who === 'all' ? COMMON() : TRACK(S.who)).map(([t, l]) => [t, l.map(node)]), n: L.filter(seen).length, all: L.length, pr, sub: '본 장면을 누르면 다시 볼 수 있어요. 저장과 호감도는 바뀌지 않아요.' };
  }
  function mapHtml() {
    if (S.mon !== 4 && !s2on()) S.mon = 4;
    let v; try { v = S.mon === 4 ? map4() : LoveHubS2.map(S.mon, S.who); } catch (e) { console.warn('[감상실]', e); v = { rows: [], n: 0, all: 0, pr: () => 0, sub: '본 장면을 누르면 다시 볼 수 있어요.', note: '⚠ 기록을 읽을 수 없어요. 원본은 지우지 않고 그대로 두었어요.' }; }
    const node = x => (x.on ? `<button type="button" class="nd on${x.fr ? ' unseen' : ''}" data-sc="${x.id}"><small>${x.lb}</small><b>${esc(x.t)}</b><em>${x.fr ? '✦ 처음 보기' : '▶ 다시 보기'}</em></button>` : `<div class="nd"><small>${x.lb}</small><b>???</b><em>${esc(x.why)}</em></div>`);
    return `<div class="hd"><div><h3>이야기 지도</h3><p>${v.sub}</p></div>${s2on() ? `<div class="mns">${[4, 5, 6].map(m => `<button type="button" data-mon="${m}" class="${S.mon === m ? 'on' : ''}"${S.mon === m ? ' aria-current="true"' : ''}>${m}월</button>`).join('')}</div>` : ''}<div class="cnt"><b>${v.n}</b> / ${v.all}<i><u style="width:${v.all ? v.n / v.all * 100 : 0}%"></u></i></div></div>
      <div class="fcs"><button type="button" data-w="all" class="${S.who === 'all' ? 'on' : ''}"><span>공통</span><small>${S.mon}월 달력</small></button>${CHAR_IDS.map(id => `<button type="button" data-w="${id}" class="${S.who === id ? 'on' : ''}" style="--c:${CHARS[id].color};--p:${v.pr(id)}%"><i><img src="${A().facePath(id, 'smile')}" alt=""></i><small>${CHARS[id].name}</small></button>`).join('')}</div>
      <div class="scr" data-top="map"><div class="trks"${S.who === 'all' ? '' : ` style="--c:${CHARS[S.who].color}"`}>${v.note ? `<p class="nte">${v.note}</p>` : ''}${v.rows.map(([t, l]) => `<section><h4>${t}<small>${l.filter(x => x.on && !x.fr).length} / ${l.length}</small></h4><div class="nds">${l.map(node).join('')}</div></section>`).join('')}</div></div>`;
  }

  // ───────── 장면 다시 보기 ─────────
  // 보상 · 저장과 얽힌 명령은 건너뛴다. 갈림길은 실제로 읽었던 쪽을 고른다
  const DROP = new Set(['aff', 'item', 'work', 'money', 'hidden', 'finale', 'grade', 'mid', 'letter', 'weekly', 'mini', 'idcard', 'tour', 'mailview', 'ring']);
  const skip = o => DROP.has(o.op);
  const firstSay = L => { for (const o of L || []) { if (o.op === 'say') return o; if (o.op === 'if') { const r = firstSay(o.a) || firstSay(o.b); if (r) return r; } } return null; };
  function branch(o, dflt) { const r = L => { const s = firstSay(L); return !!s && A().READ.has(A().readKey(s)); }, a = r(o.a), b = r(o.b); return a === b ? dflt : a; }
  // 본편에서는 부르는 쪽이 틀어 주던 노래. 대본에 노래가 없는 장면에 쓴다
  const songOf = id => (/^mom|_call$/.test(id) ? 'home' : /_w[12]$|_date$/.test(id) ? 'weekend' : /_h$|^date_/.test(id) ? 'night' : /^brief/.test(id) ? 'morning' : /^love2_|^pov_|^after_[a-z]+_0\d$/.test(id) ? 'calm' : 'office');
  // 원래 만남 자리에서 이어지던 장면은 배경과 사람을 먼저 세워 준다
  const SPOT = { rom_byeong_1: ['office', 0], rom_byeong_2: ['office', 1], side45_byeong: ['park', 1], love2_byeong_conflict: ['meeting', 0], rom_singyu_1: ['office', 0], rom_singyu_2: ['office', 0], rom_singyu_3: ['office', 0], love2_singyu_conflict: ['office', 1], rom_itwo_1: ['park', 1], love2_ramu_repair: ['street', 1], rom_mok_2: ['hall', 1], side45_mok: ['meeting', 1] };   // 대본에 배경은 없지만 글에 곳이 적힌 장면: [장소, 저녁이면 1]
  async function stage(id) {
    const ops = A().SCENES[id], i = ops.findIndex(o => o.op === 'bg'), j = ops.findIndex(o => o.op === 'say'), e = typeof LoveRomanceContent !== 'undefined' && LoveRomanceContent.byId[id];
    const who = (e && e.who) || CHAR_IDS.find(c => id.startsWith(c + '_') || id.split('_').includes(c));
    if (!ops.slice(0, Math.max(0, j)).some(o => o.op === 'bgm')) SND.bgm(songOf(id));
    if (/_h$/.test(id)) A().setDress('coat'); else if (/_w[12]$/.test(id)) A().setDress('casual');
    if (i >= 0 && i < j) return;
    if (e && e.kind === 'date') { A().setDress('date'); await A().setBg(e.loc, 'eve', 'cut'); }
    else if (/_h$/.test(id)) await A().setBg(HOBBY[who].main, 'eve', 'cut');
    else if (/_call$/.test(id)) await A().setBg('home', 'night', 'cut');
    else if (who) { const [l, s] = SPOT[id] || ROUTE[who].ev[1]; await A().setBg(l, s ? 'eve' : 'day', 'cut'); }
    else await A().setBg('office', 'day', 'cut');
    if (who && !/_call$/.test(id) && !ops.slice(0, j).some(o => o.op === 'show')) A().show(who, 'center');
  }
  const dayOf = id => { for (const [d, c] of Object.entries(CAL)) if (['am', 'lunch', 'wk', 'eve'].some(k => c[k] === id)) return +d; return /^sud9$|^rnd4$/.test(id) ? 5 : /^mood_|^rom_|^date_|_date$/.test(id) ? 16 : 6; };
  const hold = () => { try { sessionStorage.setItem('jr-hub', JSON.stringify(S)); } catch (e) { /* */ } };   // 도중에 타이틀로 나가도 이 자리로 돌아온다
  async function homeward(back) {   // 막이 내려온 뒤: 임시 상태를 지우고 보던 자리로
    A().G = null; A().SPECIAL = null; A().clearLog(); A().stopAuto(); A().refreshHud();
    try { sessionStorage.removeItem('jr-hub'); } catch (e) { /* */ }
    Object.assign(S, back); playing = false; A().titleScreen(); open(); await A().sleep(280); await A().fadeIn();   // 감상실이 다 덮인 뒤에 막을 걷는다
  }
  async function replay(id) {
    if (/^[56]/.test(id)) return replay2(id);
    if (playing || !has(id) || !seen(id)) return; playing = true;
    keepTop(); const back = { ...S, top: { ...S.top } }, sv = A().load(A().SAVE_KEY);
    await A().leaveTitle(); shut();
    A().SPECIAL = 'replay'; A().G = A().newState((sv && sv.name) || (A().load('jr-love-slot-eve') || {}).name || Object.values(A().album().ends || {}).map(e => e && e.name).filter(Boolean).pop() || '김신입'); A().G.phase = 'special'; A().G.day = dayOf(id); A().spEnter(); hold();
    await A().fadeIn(); await A().card('🎞️ 다시 보기', title(id), '저장과 호감도에는 영향이 없어요', 1500); await A().fadeOut();
    await stage(id); await A().fadeIn(); await A().run(id); await A().fadeOut(); A().endScene(); await A().s2cgOff();
    await homeward(back);
  }
  // v7.2 5월 · 6월: 4월 상태(G) 없이 5월 화면의 연출로 보여 준다. 장면이 도중에 멈춰도 감상실로 돌아온다
  async function replay2(id) {
    const n = s2on() && LoveHubS2.find(id); if (playing || !n || !n.on) return; playing = true; const mine = ++turn;
    keepTop(); const back = { ...S, top: { ...S.top } };
    await A().leaveTitle(); shut(); A().SPECIAL = 'replay'; hold();
    try {
      LoveHubS2.begin(n);
      if (n.own) setTimeout(() => { if (playing && mine === turn) A().toast('<span class="ico">🎞️</span><span>' + (n.fr ? '새 장면' : '다시 보기') + ' · <b>저장과 점수에는 영향이 없어요</b></span>'); }, 4300);   // 제목 카드가 따로 나오는 장면은 카드가 걷힌 뒤에 알린다
      else { await A().fadeIn(); await A().card(n.fr ? '✦ 지나간 날의 새 장면' : '🎞️ 다시 보기', n.t, '저장과 점수에는 영향이 없어요', 1500); await A().fadeOut(); }
      await n.go();
    } catch (e) { console.warn('[다시 보기]', id, e); A().toast('<span class="ico">⚠</span><span>이 장면을 끝까지 보여 주지 못했어요</span>'); }
    await A().fadeOut(); A().endScene(); await A().s2cgOff(); A().SPECIAL = null; LoveHubS2.end();
    await homeward(back);
  }
  // 5월 · 6월 앨범의 「다시 보기」 · 「다시 가기」를 감상실에서 눌렀을 때
  const again = v => replay2(v.walk ? '5w:' + v.walk : v.trip === 'outing' ? '5t' : '6t');

  // ───────── 영상 ─────────
  function movieHtml() {
    const al = A().album(), end = Object.keys(al.ends || {}).length > 0, pv = al.pv || {}, W = { 3: '첫째 주 일요일 밤', 10: '둘째 주 일요일 밤', 17: '셋째 주 일요일 밤', 24: '넷째 주 일요일 밤' };
    const pic = n => A().ap(`img/cg/${A().cgFile(n)}.webp`);
    return `<div class="hd"><div><h3>영상</h3><p>한 번 누르면 「건너뛰기」가 나와요.</p></div></div><div class="scr" data-top="movie"><div class="mvs">
      <button type="button" class="mv big" data-mv="op" style="background-image:url(${pic('ill_fri2')})"><i>▶</i><b>오프닝 「오늘은 누구와」</b><small>1분 23초 · 음악과 함께 흐르는 4월</small></button>
      ${Object.entries(VN_NEXT).map(([k, p]) => (pv[k] || end ? `<button type="button" class="mv" data-mv="${k}" style="background-image:url(${pic(p.l[1][0])})"><i>▶</i><b>다음 주 예고 · ${CHARS[p.who].name}</b><small>${p.sub}</small></button>` : `<div class="mv lock"><i>🔒</i><b>다음 주 예고</b><small>4월 ${W[k]}에 열려요</small></div>`)).join('')}</div>
      ${Object.keys(al.reels || {}).length ? `<h4>엔딩 앨범</h4><div class="mvs">${Object.entries(al.reels).map(([k, r]) => `<button type="button" class="mv" data-reel="${k}" style="background-image:url(${A().ap(r.list[Math.floor(r.list.length / 2)][0])})"><i>▶</i><b>${CHARS[k] ? CHARS[k].name + ' 엔딩' : '정규직 엔딩'}의 4월</b><small>${esc(r.name)} 사원 · 사진 ${r.list.length}장</small></button>`).join('')}</div>` : ''}</div>`;
  }

  // ───────── 음악실 ─────────
  const M = { cur: null, t0: 0, on: false, timer: 0, all: false };
  const mm = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const edOpen = () => Object.keys(A().album().ends).length > 0;
  function musicHtml() {
    const ks = Object.keys(BGM71), c = BGM71[M.cur] || BGM71.op;
    return `<div class="hd"><div><h3>음악실</h3><p>이야기 속에 흐르던 스무 곡.</p></div></div><div class="msc"><div class="now"><div class="cv${M.on ? ' on' : ''}" style="background-image:url(${A().ap(c[3])})"></div><b>${M.cur ? c[0] : '곡을 골라 주세요'}</b><small>${M.cur ? c[1] : '오른쪽 목록에서 고르면 바로 흘러요'}</small>
      <div class="bar"><u></u></div><div class="tm"><span>0:00</span><span>${M.cur ? mm(c[2]) : '0:00'}</span></div><div class="ctl"><button type="button" data-mu="prev" title="이전 곡">⏮</button><button type="button" data-mu="play" class="pl" title="재생 · 정지">${M.on ? '⏹' : '▶'}</button><button type="button" data-mu="next" title="다음 곡">⏭</button><button type="button" data-mu="all" class="tg${M.all ? ' on' : ''}" title="차례로 이어 듣기">이어 듣기</button></div></div>
      <div class="scr" data-top="music"><ol class="sgs">${ks.map((k, i) => { const x = BGM71[k], lk = k === 'ed' && !edOpen(); return `<li><button type="button" data-sg="${k}" class="${M.cur === k ? 'on' : ''}"${lk ? ' disabled' : ''}><i>${String(i + 1).padStart(2, '0')}</i><b>${lk ? '???' : x[0]}</b><small>${lk ? '엔딩을 한 번 보면 열려요' : x[1]}</small><em>${mm(x[2])}</em></button></li>`; }).join('')}</ol></div></div>`;
  }
  function mPlay(k) { keepTop(); M.cur = k; M.on = true; M.t0 = performance.now(); SND.init(); SND.bgm('off'); setTimeout(() => { if (M.cur === k && M.on) SND.bgm(k); }, 30); if (S.tab === 'music') paint(); }
  function mStop() { M.on = false; SND.bgm('off'); }
  function mStep(d) { const ks = Object.keys(BGM71).filter(k => k !== 'ed' || edOpen()); mPlay(ks[(ks.indexOf(M.cur) + d + ks.length) % ks.length]); }
  function mTick() {
    if (!el) return;
    const md = SND.mood();   // 4월 앨범의 다시 보기 · 주제가가 남긴 노래를 되돌린다
    if (md && md !== (M.on ? M.cur : 'title') && !A().busy && !playing && !$('#reel, .afterview, #fade.on') && !(typeof LoveCine !== 'undefined' && LoveCine.live)) { mStop(); SND.bgm('title'); if (S.tab === 'music') paint(); }
    if (!M.cur) return;   // 다른 탭을 보는 동안에도 이어 듣기는 다음 곡으로 넘어간다
    const len = BGM71[M.cur][2], st = SND.status(); if (st.playing !== M.cur && M.on) M.t0 = performance.now();
    const t = M.on ? (st.pos != null && st.playing === M.cur ? st.pos : (performance.now() - M.t0) / 1000) : 0;
    if (M.on && M.all && t >= len - .4) return mStep(1);
    if (S.tab !== 'music') return;
    const u = el.querySelector('.bar u'), s = el.querySelector('.tm span'); if (u) u.style.width = (t % len) / len * 100 + '%'; if (s) s.textContent = mm(t % len);
  }

  // ───────── 인물 도감 ─────────
  const LOOKN = { '': '출근 차림', casual: '사복', coat: '퇴근 외투', date: '데이트', party: '파티', sport: '운동복', sm1: '여름 출근', sm2: '여름 나들이', hr1: '새 머리' };
  function looks(id) {
    const c = CHARS[id], n = TRACK(id).flatMap(r => r[1]).filter(seen).length, al = A().album(), end = !!(al.ends[id] || Object.keys(al.relationshipEnds || {}).some(k => k.startsWith(id + '__')));
    const L = [['', 0]]; c.alts.forEach((k, i) => L.push([k, 1, '몸짓 ' + (i + 1)]));
    ['coat', 'casual', 'sport'].filter(k => c.outfits.includes(k)).forEach(k => L.push([k, 3])); ['date', 'party'].filter(k => c.outfits.includes(k)).forEach(k => L.push([k, 6, k === 'date' && id === 'gpt' ? '사복 2' : undefined]));   // 지부장에게는 데이트가 없다
    const W = typeof WARDROBE !== 'undefined' && WARDROBE[id]; if (W) { (W.casual || []).forEach(([k], i) => L.push([k, 5, '사복 ' + (i + 2)])); (W.date || []).forEach(([k], i) => L.push([k, 9, '데이트 ' + (i + 2)])); }
    if (typeof SUMMER_LOOK !== 'undefined' && SUMMER_LOOK[id]) SUMMER_LOOK[id].forEach(k => L.push([k, 'end']));
    if (typeof HAIR !== 'undefined' && HAIR.on && HAIR.ids.includes(id)) L.push([HAIR.look, 'end']);
    return L.map(([k, need, nm]) => ({ k, nm: nm || LOOKN[k] || k, on: need === 'end' ? end : n >= need, why: need === 'end' ? '이 사람의 엔딩을 보면' : `이 사람의 장면을 ${need}개 보면` }));
  }
  const FACEN = { smile: '미소', happy: '기쁨', joy: '활짝', surprise: '놀람', think: '생각', flustered: '당황', worry: '걱정', tired: '피곤', proud: '뿌듯', wink: '윙크', shy: '수줍음', focus: '집중', pout: '삐침', cry: '울음', angry: '화남', sad: '슬픔', tear: '눈물', love: '설렘', glad: '반가움' };
  function charaHtml() {
    const id = S.cw, c = CHARS[id], L = looks(id), al = A().album(), mem = (al.mem || {}), end = al.ends[id], n = TRACK(id).flatMap(r => r[1]).filter(seen).length;
    const faces = [...new Set([...c.faces, ...(typeof FACE2 !== 'undefined' && FACE2.on && FACE2.ids.includes(id) ? FACE2.faces.filter(f => !((FACE2.not && FACE2.not[id]) || []).includes(f)) : [])])].filter(f => FACEN[f]);
    const lk = L.find(x => x.k === S.look && x.on) || L[0]; S.look = lk.k; if (!faces.includes(S.face)) S.face = 'smile';
    const know = n >= 2 || end, item = k => (ITEMS[k] ? `${ITEMS[k].icon} ${ITEMS[k].name}` : k);
    return `<div class="hd"><div><h3>인물 도감</h3><p>함께한 장면이 늘수록 옷차림이 열려요.</p></div></div>
      <div class="fcs sm">${CHAR_IDS.map(x => `<button type="button" data-cw="${x}" class="${x === id ? 'on' : ''}" style="--c:${CHARS[x].color};--p:100%"><i><img src="${A().facePath(x, 'smile')}" alt=""></i><small>${CHARS[x].name}</small></button>`).join('')}</div>
      <div class="chr" style="--c:${c.color}"><div class="fig"><img src="${A().standPath(id, S.look)}" alt=""></div><div class="scr" data-top="chara"><div class="inf"><small>${c.role}</small><h4>${c.name}</h4><p class="tg">${c.tag}</p>
      <p>${know ? esc(c.profile) : '아직 잘 모르는 사람이에요. 두 장면을 함께하면 소개가 열려요.'}</p>
      <dl><dt>좋아하는 것</dt><dd>${know ? c.like.map(item).join(' · ') : '???'}</dd><dt>가장 좋아하는 것</dt><dd>${end || n >= 8 ? item(c.love) : '???'}</dd><dt>퇴근 후</dt><dd>${seen(id + '_h') || end ? esc(HOBBY[id].h) : '???'}</dd><dt>본 장면</dt><dd>${n} / ${TRACK(id).flatMap(r => r[1]).length}</dd></dl>
      ${typeof SAY71 !== 'undefined' && SAY71[id] ? `<h5>입버릇</h5><div class="says">${SAY71[id].map((t, i) => (end || n >= 2 + i * 3 ? `<q>${esc(t)}</q>` : `<q class="lock">장면 ${2 + i * 3}개를 함께하면 들려요</q>`)).join('')}</div>` : ''}
      <h5>표정</h5><div class="fxs"><div class="bst"><img src="${A().bustPath(id, S.face)}" alt=""></div><div class="chs">${faces.map(f => `<button type="button" data-fc="${f}" class="${f === S.face ? 'on' : ''}">${FACEN[f]}</button>`).join('')}</div></div>
      <h5>옷차림<small>${L.filter(x => x.on).length} / ${L.length}</small></h5><div class="chs">${L.map(x => (x.on ? `<button type="button" data-lk="${x.k}" class="${x.k === S.look ? 'on' : ''}">${x.nm}</button>` : `<button type="button" disabled title="${x.why} 열려요">🔒 ${x.why}</button>`)).filter((h, i, a) => a.indexOf(h) === i).join('')}</div></div></div></div>`;
  }

  // ───────── 용어 사전 ─────────
  function tipsHtml() {
    const T = A().album().tips || {}, cats = [...new Set(TIPS71.map(t => t[1]))], n = TIPS71.filter(t => T[t[0]]).length; if (!cats.includes(S.tip)) S.tip = cats[0];
    return `<div class="hd"><div><h3>용어 사전</h3><p>대사에서 밑줄 친 말을 만나면 하나씩 열려요. 설명은 동료들이 직접 썼어요.</p></div><div class="cnt"><b>${n}</b> / ${TIPS71.length}<i><u style="width:${n / TIPS71.length * 100}%"></u></i></div></div>
      <div class="cts">${cats.map(c => `<button type="button" data-ct="${c}" class="${c === S.tip ? 'on' : ''}">${c}<small>${TIPS71.filter(t => t[1] === c && T[t[0]]).length}/${TIPS71.filter(t => t[1] === c).length}</small></button>`).join('')}</div>
      <div class="scr" data-top="tips"><div class="tps">${TIPS71.filter(t => t[1] === S.tip).map(t => (T[t[0]] ? LoveVN.tipHtml(t) : '<div class="tipc lock"><b>?</b><p>아직 만나지 못한 말이에요.</p></div>')).join('')}</div></div>`;
  }
  const albumHtml = () => { const al = A().album(); return `<div class="hd"><div><h3>앨범 · 업적</h3><p>엔딩 · 컷신 · 히든 컷 · 결재 서류함 · 업적을 모아 둔 곳이에요.</p></div></div><div class="abm"><button type="button" class="hb" data-album>📖 4월 앨범 열기<small>엔딩 ${Object.keys(al.ends).length} / ${CHAR_IDS.length + 1} · 업적 ${ACH.filter(a => (al.ach || {})[a.k]).length} / ${ACH.length}</small></button><button type="button" class="hb" data-may>🌿 5월 · 6월 앨범 열기<small>5월 · 6월 엔딩과 그림</small></button></div>`; };

  // ───────── 화면 ─────────
  const HTML = { map: mapHtml, movie: movieHtml, music: musicHtml, chara: charaHtml, tips: tipsHtml, album: albumHtml };
  const topKey = s => s.dataset.top + (S.tab === 'map' ? S.mon + S.who : '');
  function keepTop() { const s = el && el.querySelector('.pg .scr'); if (s) S.top[topKey(s)] = s.scrollTop; }
  function paint() {
    if (!el) return; const pg = el.querySelector('.pg'), f = document.activeElement, was = f && f !== el && pg.contains(f) && Object.keys(f.dataset)[0], wv = was && f.dataset[was]; pg.className = 'pg p-' + S.tab; pg.innerHTML = HTML[S.tab]();
    el.querySelectorAll('.nv [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === S.tab));
    const s = pg.querySelector('.scr'); if (s) s.scrollTop = S.top[topKey(s)] || 0;
    if (was) { const b = [...pg.querySelectorAll(`[data-${was}]`)].find(x => x.dataset[was] === wv); if (b) b.focus({ preventScroll: true }); }
  }
  const back0 = v => { const s = $('#screen-title'); if (s) s.inert = v; };
  function shut() { if (!el) return; back0(false); clearInterval(M.timer); M.on = false; el.remove(); el = null; removeEventListener('keydown', key, true); if (closing) { closing(); closing = null; } }
  function key(e) { if (e.key !== 'Escape' || !el || playing || A().busy || $('#reel, .afterview, #fade.on') || (typeof LoveCine !== 'undefined' && LoveCine.live)) return; e.stopImmediatePropagation(); close(); }
  function close() { shut(); SND.sfx('click'); if (!A().G) { SND.bgm('off'); SND.bgm('title'); } }
  async function click(e) {
    if (A().busy || playing) return; const t = q => e.target.closest(q); let b;
    if (t('[data-x]')) return close();
    if ((b = t('[data-t]'))) { keepTop(); SND.sfx('choice'); S.tab = b.dataset.t; return paint(); }
    if ((b = t('[data-mon]'))) { keepTop(); SND.sfx('choice'); S.mon = +b.dataset.mon; return paint(); }
    if ((b = t('[data-w]'))) { keepTop(); SND.sfx('choice'); S.who = b.dataset.w; return paint(); }
    if ((b = t('[data-sc]'))) { SND.sfx('choice'); return replay(b.dataset.sc); }
    if ((b = t('[data-mv]'))) { SND.sfx('choice'); mStop(); await (b.dataset.mv === 'op' ? LoveCine.opening() : LoveCine.preview(+b.dataset.mv, true)); if (el) { SND.bgm('off'); SND.bgm('title'); } return; }
    if ((b = t('[data-reel]'))) { if (playing) return; playing = true; const k = b.dataset.reel, r = A().album().reels[k]; SND.sfx('choice'); mStop(); try { await A().albumReel(CHARS[k] ? k : null, r.list, r.name); await A().fadeIn(); } finally { playing = false; } if (el) { SND.bgm('off'); SND.bgm('title'); } return; }
    if ((b = t('[data-sg]'))) return mPlay(b.dataset.sg);
    if ((b = t('[data-mu]'))) { const k = b.dataset.mu; if (k === 'all') { M.all = !M.all; b.classList.toggle('on', M.all); return; } if (k === 'play') { if (M.on) { mStop(); keepTop(); return paint(); } return mPlay(M.cur || 'op'); } return M.cur ? mStep(k === 'next' ? 1 : -1) : mPlay('op'); }
    if ((b = t('[data-cw]'))) { SND.sfx('choice'); S.cw = b.dataset.cw; S.look = ''; S.face = 'smile'; S.top.chara = 0; return paint(); }
    if ((b = t('[data-fc]'))) { SND.sfx('pop'); keepTop(); S.face = b.dataset.fc; return paint(); }
    if ((b = t('[data-lk]'))) { SND.sfx('pop'); keepTop(); S.look = b.dataset.lk; return paint(); }
    if ((b = t('[data-ct]'))) { SND.sfx('choice'); S.tip = b.dataset.ct; S.top.tips = 0; return paint(); }
    if (t('[data-album]')) { SND.sfx('choice'); const m0 = SND.mood(); return A().openAlbum().then(() => { const m = SND.mood(); if (el && m && m !== (M.on ? M.cur : m0)) { mStop(); SND.bgm('title'); } }); }   // 앨범에서 주제가를 듣고 오면 시작 화면 노래로
    if (t('[data-may]')) { SND.sfx('choice'); return LoveS2UI.gallery(); }
  }
  function open(tab) {
    if (el) return Promise.resolve(); if (tab) S.tab = tab; reset();
    el = document.createElement('div'); el.id = 'hub';
    el.innerHTML = `<div class="bk" style="background-image:url(${A().ap('img/bg/rooftop_night.webp')})"></div><div class="fr"><nav class="nv"><h2><small>GALLERY</small>감상실</h2>${TABS.map(([k, t, e]) => `<button type="button" data-t="${k}"><small>${e}</small>${t}</button>`).join('')}<button type="button" class="ex" data-x>← 돌아가기</button></nav><div class="pg"></div></div>`;
    $('#stage').appendChild(el); back0(true); el.tabIndex = -1; el.focus({ preventScroll: true }); el.onclick = click; addEventListener('keydown', key, true); M.timer = setInterval(mTick, 250);
    paint(); void el.offsetWidth; el.classList.add('on');
    return new Promise(r => { closing = r; });
  }
  // 다시 보기 도중 타이틀로 나온 경우 보던 자리로
  function resume() { let v = null; try { v = JSON.parse(sessionStorage.getItem('jr-hub')); sessionStorage.removeItem('jr-hub'); } catch (e) { /* */ } if (v && v.tab) { Object.assign(S, v); open(); } }
  const count = () => { const L = all(); return [L.filter(seen).length, L.length]; };
  const countAll = () => { const a = count(); let b = [0, 0]; try { if (s2on()) b = LoveHubS2.count(); } catch (e) { console.warn('[감상실]', e); } return [a[0] + b[0], a[1] + b[1]]; };   // 타이틀에 적는 4월 ~ 6월 합계. 5월 기록에 문제가 있어도 타이틀은 열린다
  const reset = () => { seenC = new Map(); if (s2on()) LoveHubS2.reset(); };
  return { open, close, resume, replay, again, seen, title, hint, all, count, countAll, skip, branch, stage, TRACK, COMMON, S, M, has, reset, get on() { return !!el; } };
})();
