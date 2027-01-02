// v7.2 감상실 「이야기 지도」의 5월 · 6월. 그리는 일은 vn_hub.js, 장면을 보여 주는 일은 season2_ui.js 의 show 가 맡고, 여기서는 칸을 만든다.
// 무엇을 봤는지는 이미 있는 기록으로만 알아낸다: 5월 회차(날짜 · 고른 답 · 결말) · 6월 회차 · 부서 · 앨범의 산책과 여행. 그래서 옛 저장도 본 장면이 바로 열린다.
// 하루 끝 장면 · 안부 · 오십 일은 v7.0 에서 생겨서, 그 전에 지나간 날이면 본 적이 없다. 읽은 대사가 하나도 없으면 「처음 보기」(fr)로 열어 두고 본 칸으로 세지 않는다.
// 이 파일은 저장을 읽기만 한다. 다시 보기에서 다른 답을 골라도 진행 · 점수 · 부서 · 산책한 날은 그대로다.
'use strict';
const LoveHubS2 = (() => {
  const S2 = () => LoveSeason2R2, C = () => LoveSeason2R2Content, J = () => LoveJuneV55, N = () => LoveNearV70, U = () => LoveS2UI.show, A = () => Game.s2;
  const VO = () => (typeof LoveS2VoiceV69 !== 'undefined' ? LoveS2VoiceV69 : { scene: e => e, ending: e => e });
  const ready = () => typeof LoveSeason2R2 !== 'undefined' && typeof LoveSeason2R2Content !== 'undefined' && typeof S2X !== 'undefined' && typeof LoveS2UI !== 'undefined' && !!LoveS2UI.show;
  const juneOn = () => typeof LoveJuneV55 !== 'undefined' && typeof LoveLifeCore !== 'undefined' && typeof LoveJuneUI !== 'undefined' && typeof LoveJuneCore !== 'undefined';
  const nearOn = () => typeof LoveNearV70 !== 'undefined';
  const REL = { romance: '연애 이야기', friendship: '친구 이야기', workplace: '직장관계 이야기', team: '자기 성장' };
  const LEAD = { C: '꼼꼼한 답을 가장 많이', B: '과감한 답을 가장 많이', T: '함께하는 답을 가장 많이' };
  const KIND = { common: '공통 이야기', free: '자유 일정' };
  const seq = n => Array.from({ length: n }, (_, i) => i + 1), one = a => [...new Set(a)];

  // ───────── 기록 읽기(감상실을 열 때마다 한 번) ─────────
  let D = null;
  function scan() {
    if (D) return D;
    D = { runs: [], act: null, june: {}, dept: {}, al: Game.vn.album() || {}, err: '', by: null, rows: null };
    try { const s = S2().read(localStorage); D.runs = Object.values(s.runs); D.act = s.active; } catch (e) { D.err = '5월'; }
    if (juneOn()) try { const L = LoveLifeCore.read(localStorage).runs; for (const r of D.runs) { const j = Object.hasOwn(L, r.id) && LoveJuneCore.canOpen(r) ? L[r.id].june : null; if (j && Number.isInteger(j.day) && Array.isArray(j.receipts)) D.june[r.id] = j; } } catch (e) { D.err = D.err || '6월'; }
    if (typeof LoveDept !== 'undefined') try { D.dept = LoveDept.read(localStorage).runs; } catch (e) { /* 부서 기록을 못 읽으면 그 칸만 잠긴 채로 둔다 */ }
    return D;
  }
  // 다시 볼 회차: 지금 하고 있는 회차가 먼저, 없으면 가장 나중 회차
  const last = L => L.find(r => r.id === scan().act) || L[L.length - 1] || null;
  const past = (m, r, d) => (m === 5 ? r.phase === 'finished' || r.day > d : !!scan().june[r.id] && scan().june[r.id].day > d);
  const runOf = f => last(scan().runs.filter(f));
  // 회차를 지우고 앨범만 남은 경우에도 장면은 볼 수 있게 하는 이름뿐인 회차
  const some = () => last(scan().runs) || { id: 'none', name: '신입', route: 'normal', characterId: 'normal', relationshipType: 'team', day: 32, phase: 'finished', receipts: [], stats: {} };
  const picked = (m, sid, L = scan().runs) => one(L.flatMap(r => ((m === 5 ? r : scan().june[r.id]) || { receipts: [] }).receipts.filter(x => x.sceneId === sid).map(x => x.choice)));   // 그 장면에서 골라 본 답

  // ───────── 칸 ─────────
  // id 달 + 종류 + 날 · lb 날짜 · t 제목 · why 잠긴 칸에 적는 말 · r 다시 볼 회차(없으면 아직 못 본 칸) · go 장면(막이 내려온 채 시작해 올라간 채 끝난다) · own 제목 카드가 따로 나오는 장면
  const nd = (id, lb, t, why, r, go, x) => Object.assign({ id, lb, t, why, on: !!r, r, go }, x);
  const sc5 = (route, d) => VO().scene(S2().dayScene(route, d)), kind5 = d => S2().dayScene('normal', d).kind;
  const day5 = (id, route, d, r, t, why, near, L, away) => nd(id, '5/' + d, t, why, r, () => U().day(r, d, { near, away, was: picked(5, S2().dayScene(route, d).id, L) }), { team: d < 4 ? null : undefined });   // 부서는 5월 4일에 정해진다
  const sc6 = (route, d) => J().scene(route, d);
  const day6 = (id, route, d, r, why) => nd(id, '6/' + d, JUN72[d] || sc6(route, d).title, why, r, () => U().june().day(r, d, { was: picked(6, sc6(route, d).id) }));
  // 그 장면에서 상대의 말을 하나라도 읽었는가
  const heard = (who, L) => (L || []).some(([w, , t]) => w === '@' && Game.vn.READ.has(Game.vn.readKey({ who, text: t })));
  const beat = (rel, who, m, d, pick) => (N().beat({ rel, id: who, month: m, day: d, pick, away: false }) || {}).lines;
  const routes = f => C().routes.filter(f), passed = (m, d, route) => runOf(r => past(m, r, d) && (!route || r.route === route));

  // 한 관계의 이야기: 관계 장면과 결말
  function track(m, rt) {
    const rel = REL[rt.relationship], days = seq(m === 5 ? 31 : J().DAYS).filter(d => (m === 5 ? S2().dayScene(rt.id, d) : sc6(rt.id, d)).kind === 'route');
    const L = days.map(d => (m === 5 ? day5(`5r:${rt.id}:${d}`, rt.id, d, passed(5, d, rt.id), sc5(rt.id, d).title, `${rel} · 5월 ${d}일`, false) : day6(`6r:${rt.id}:${d}`, rt.id, d, passed(6, d, rt.id), `${rel} · 6월 ${d}일`)));
    if (m === 5) for (const k of Object.keys(rt.endings)) { const r = runOf(x => x.phase === 'finished' && x.route === rt.id && x.category === k); L.push(nd(`5e:${rt.id}:${k}`, '결말', VO().ending(rt.endings[k]).title, `${rel} 완주${k === 'main' ? '' : ' · ' + S2X.CAT_NAME[k]}`, r, () => U().ending(r), { own: 1 })); }
    else { const r = passed(6, J().DAYS, rt.id); L.push(nd(`6e:${rt.id}`, '결말', J().ending(rt.id).title, `${rel} · 6월 완주`, r, () => U().june().ending(r), { own: 1 })); }
    return L;
  }
  // 하루 끝, 우리: 연애 상대와 보낸 저녁. 5월의 자유 일정은 그날 고른 답(함께 · 메시지)에 따라 달라서 저녁부터 다시 고른다
  function near(who, m) {
    if (!nearOn() || !N().ids().includes(who)) return [];
    const T = NEAR72[who], days = one(N().keys(who).map(k => k.match(/^(\d)\.(\d+)/)).filter(k => +k[1] === m).map(k => +k[2])).sort((a, b) => a - b);
    return days.map(d => {
      const L = scan().runs.filter(r => r.relationshipType === 'romance' && r.characterId === who && past(m, r, d)), id = `${m}n:${who}:${d}`, why = `${REL.romance} · ${m}월 ${d}일${m === 5 && d === 17 ? ', 출장을 따로 가면' : m === 5 && kind5(d) === 'free' ? ' 저녁' : ' 하루 끝'}`;
      if (m === 5 && kind5(d) === 'free') {
        // 만난 저녁인가, 메시지를 받은 저녁인가: 읽은 대사가 먼저, 없으면 그날 고른 답으로. 부서를 다시 골라 출장 기록이 바뀌어도 본 저녁은 그대로 남는다
        const dp = r => scan().dept[r.id], saw = L.filter(r => d !== 17 || !dp(r) || dp(r).done.includes(17)).map(r => [r, U().nearOf(r, d, (r.receipts.find(x => x.day === d) || {}).choice)]).filter(x => x[1]), sawMet = saw.filter(x => x[1].together);
        const met = heard(who, beat('romance', who, 5, d, 1)), msg = heard(who, beat('romance', who, 5, d, 0)), both = met || sawMet.length > 0;
        const r = last((both ? sawMet : saw.filter(x => !x[1].together)).map(x => x[0])) || (met || msg ? last(L) : null);
        // 17일은 출장 밤일 수도 있다: 만난 말을 읽었으면 만남, 부서를 고른 적이 있는 회차가 두 번째 답에서 메시지를 읽었으면 출장 밤, 아니면 지금 부서 기록대로
        const own = r && (r.receipts.find(x => x.day === d) || {}).choice, away = r ? (d !== 17 || met ? false : own === 1 && msg && dp(r) ? true : U().away(r, d)) : undefined;
        return Object.assign(day5(id, 'normal', d, r, both ? T['5.' + d] : '메시지 · ' + EVE72[d], why, true, L, away), { fr: !!r && !met && !msg });
      }
      const r = last(L); return Object.assign(nd(id, m + '/' + d, T[m + '.' + d], why, r, () => U().near(r, m, d, m === 6 ? sc6(r.route, d).bg : null), { team: m === 5 && d < 4 ? null : undefined }), { fr: !!r && !heard(who, beat('romance', who, m, d, 0)) });
    });
  }
  // 친구 · 직장관계 이야기의 안부 메시지
  const notes = (who, m) => (!nearOn() || !N().near().includes(who) ? [] : N().nearKeys(who).map(k => k.split('.').map(Number)).filter(k => k[0] === m).map(([, d]) => {
    const r = runOf(x => ['friendship', 'workplace'].includes(x.relationshipType) && x.characterId === who && past(m, x, d));
    return nd(`${m}m:${who}:${d}`, m + '/' + d, MSG72[who][m + '.' + d], `친구 · 직장관계 이야기 · ${m}월 ${d}일`, r, () => U().near(r, m, d, m === 6 ? sc6(r.route, d).bg : null), { fr: !!r && !heard(who, beat('friendship', who, m, d, 0)) });
  }));
  // 그 사람이 사수인 부서의 이야기. 답에 따라 갈리는 날은 내가 고른 답으로, 결말은 셋을 따로 본다
  function dept(who) {
    if (typeof LoveDept === 'undefined') return [];
    const T = LoveDeptV61, k = T.order.find(x => T.depts[x].lead === who), d = k && T.depts[k]; if (!d) return [];
    const ends = (((scan().al.dept || {}).ends || {})[k]) || {}, got = ['C', 'B', 'T'].filter(s => ends[s]), all = s => ({ dept: k, picks: Object.fromEntries(LoveDept.PICK.map(x => [x, s])) });
    // 「다른 부서로」 를 골라 기록이 지워졌으면, 읽은 대사로 그때의 답을 되살린다(뒷날의 갈래가 먼저, 없으면 그날의 대답)
    const said = L => (L || []).some(o => o[0] === 'l' && Game.vn.READ.has(Game.vn.readKey({ who: o[1] || null, text: o[3] }))), ops = y => d.days[y].ops;
    const back = s => ({ dept: k, picks: Object.fromEntries(LoveDept.PICK.map(x => [x, ['C', 'B', 'T'].find(c => LoveDept.DAYS.some(y => y > x && y < 27 && ops(y).some(o => o[0] === 'if' && o[1] === x && said(o[2][c])))) || ['C', 'B', 'T'].find((c, i) => ops(x).some(o => o[0] === 'ask' && said(o[2][i].ops))) || s])) });
    const recs = Object.entries(scan().dept).filter(x => x[1].dept === k).map(([id, r]) => ({ run: scan().runs.find(x => x.id === id) || some(), rec: { dept: k, picks: r.picks, mine: 1 }, done: r.done })), x = { own: 1, team: d.name };
    const node = (id, day, t, why, s) => nd(id, '5/' + day, t, why, s && s.run, () => LoveDept.again(s.run, day, s.rec, A()), x);
    const L = LoveDept.DAYS.filter(y => y !== 4 && y !== 27).map(y => node(`5p:${k}:${y}`, y, d.days[y].title, `${d.name}을 고르면 · 5월 ${y}일`, recs.filter(r => r.done.includes(y)).pop() || (got.length ? { run: some(), rec: back(got[0]) } : null)));
    for (const s of ['C', 'B', 'T']) L.push(node(`5p:${k}:27${s}`, 27, d.ends[s][0], `${d.name}에서 ${LEAD[s]} 고르면`, recs.filter(r => r.done.includes(27) && LoveDept.style(r.rec.picks) === s).pop() || (ends[s] ? { run: some(), rec: all(s) } : null)));
    return [[`${d.name} 이야기`, L]];
  }
  // 산책 · 여행은 누구와의 회차든 만날 수 있다. 연인에게만 하는 말은 그 사람과의 연애 회차가 있을 때만 나온다
  const lover = (who, f) => runOf(r => r.relationshipType === 'romance' && r.characterId === who && (!f || f(r)));
  const read = L => (L || []).some(([id, , t]) => Game.vn.READ.has(Game.vn.readKey({ who: id === 'me' ? 'me' : id || null, text: t })));
  const walks = who => (typeof LoveWalk === 'undefined' || typeof LoveWalkV62 === 'undefined' ? [] : LoveWalkV62.order.filter(p => LoveWalkV62.places[p].who.includes(who)).map(p => {
    const P = LoveWalkV62.places[p], sc = P.sc[who], on = ((scan().al.walk || {}).seen || {})[p + ':' + who];
    return nd(`5w:${p}:${who}`, '산책', sc.t, `산책 지도 · 5월 ${P.day}일 저녁부터`, on ? some() : null, () => LoveWalk.play({ relationshipType: lover(who) && (read(sc.love) || !read(sc.pal)) ? 'romance' : 'friendship', characterId: who }, { place: p, who }, A(), localStorage, true), { own: 1 });
  }));
  const TRIP = { 5: ['outing', 21, '단체 야유회', '야유회'], 6: ['pool', 26, '여름 여행', '여름 여행'] };
  function trip(m, who) {
    if (typeof LoveTrip === 'undefined') return [];
    const [k, d, nt, nm] = TRIP[m], T = LoveTripV57.trips[k], al = (scan().al.trip || {})[k] || {};
    if (!who) { const r = al.done ? passed(m, d) || some() : null; return [nd(`${m}t`, `${m}/${d}`, T.title, `${nt} · ${m}월 ${d}일`, r, () => LoveTrip.play(k, { who: r.characterId, rel: r.relationshipType, route: r.route }, A()), { own: 1 })]; }
    return [nd(`${m}t:${who}`, `${m}/${d}`, T.who[who].title, `${m}월 ${d}일 ${nm}에서 만나면`, (al.who || {})[who] ? some() : null, () => LoveTrip.play(k, { who, rel: lover(who, r => past(m, r, d) || (m === 5 ? r.day : (scan().june[r.id] || {}).day) === d) ? 'romance' : 'friendship', route: 'normal', only: who }, A()))];
  }

  // ───────── 달마다 ─────────
  function common5() {
    const free = seq(31).filter(d => kind5(d) === 'free'), ev = d => S2X.eventOf(d), day = (d, t) => day5(`5d:${d}`, 'normal', d, passed(5, d), t, `${KIND[kind5(d)]} · 5월 ${d}일`, false);
    const four = () => { const L = Object.entries(scan().dept).filter(x => x[1].dept), e = L[L.length - 1], al = scan().al.dept || {}, k = e ? e[1].dept : Object.keys(al.ends || {})[0] || (al.seen ? LoveDeptV61.order[0] : null), run = (e && scan().runs.find(r => r.id === e[0])) || some(); return nd('5p:4', '5/4', '희망 부서를 적어 주세요', '부서 배치 면담 · 5월 4일', k ? run : null, () => LoveDept.again(run, 4, { dept: k, picks: {} }, A()), { own: 1, team: null }); };
    return [['정규직의 한 달', seq(31).filter(d => kind5(d) === 'common').map(d => day(d, sc5('normal', d).title))],
      ['초여름의 하루', free.filter(ev).map(d => day(d, ev(d).t))],
      ['퇴근 후의 저녁', free.filter(d => !ev(d)).map(d => day(d, EVE72[d]))],
      ['모두 함께', [...(typeof LoveDept !== 'undefined' ? [four()] : []), ...trip(5)]],
      ...routes(r => r.characterId === 'normal').map(rt => ['나의 5월 · ' + REL.team, track(5, rt)])];
  }
  function common6() {
    if (!juneOn()) return [];
    const of = k => seq(J().DAYS).filter(d => sc6('normal', d).kind === k).map(d => day6(`6d:${d}`, 'normal', d, passed(6, d), `${KIND[k]} · 6월 ${d}일`));
    return [['장마와 반년', of('common')], ['자유로운 날', of('free')], ['모두 함께', trip(6)], ...routes(r => r.characterId === 'normal').map(rt => ['나의 6월 · ' + REL.team, track(6, rt)])];
  }
  function person(m, who) {
    if (m === 6 && !juneOn()) return [];
    const by = rel => routes(r => r.characterId === who && r.relationship === rel).map(rt => [REL[rel], track(m, rt)]), f = m === 6 && nearOn() && N().fifty(who), fr = f ? lover(who, r => past(6, r, N().FIFTY)) : null;
    const go = (m === 5 ? walks(who) : f ? [nd(`6x:${who}`, '6/' + N().FIFTY, f.title, `${REL.romance} · 6월 ${N().FIFTY}일`, fr, () => U().fifty(fr), { own: 1, fr: !!fr && !heard(who, f.pre) })] : []).concat(trip(m, who));
    return [...by('romance'), ['하루 끝, 우리', near(who, m)], ...by('friendship'), ...by('workplace'), ['안부 한 통', notes(who, m)], ...(m === 5 ? dept(who) : []), [m === 5 ? '산책과 야유회' : f ? '오십 일과 여름 여행' : '여름 여행', go]];
  }
  function build() {
    const o = scan(); if (o.by) return o;
    o.by = new Map(); o.rows = { 5: {}, 6: {} };
    for (const m of [5, 6]) for (const w of ['all', ...CHAR_IDS]) {
      const L = (w !== 'all' ? person(m, w) : m === 5 ? common5() : common6()).filter(r => r[1].length);
      o.rows[m][w] = L; for (const [, l] of L) for (const n of l) o.by.set(n.id, n);
    }
    return o;
  }
  const find = id => build().by.get(id) || null, all = m => [...build().by.values()].filter(n => !m || n.id[0] === String(m));
  const count = m => { const L = all(m); return [L.filter(n => n.on && !n.fr).length, L.length]; };
  function map(m, who) {
    const o = build(), [n, t] = count(m), pr = id => { const l = o.rows[m][id].flatMap(r => r[1]); return l.length ? Math.round(l.filter(x => x.on && !x.fr).length / l.length * 100) : 0; };
    const note = o.err ? `⚠ ${o.err} 기록을 읽을 수 없어요. 원본은 지우지 않고 그대로 두었어요.` : m === 5 && !o.runs.length ? '5월 이야기를 진행하면 본 장면이 여기에 쌓여요. 4월 엔딩을 본 사람과의 관계로 시작할 수 있어요.' : m === 6 && !Object.keys(o.june).length ? '6월 이야기는 5월을 끝까지 본 회차에서 이어져요. 본 장면이 여기에 쌓여요.' : (o.rows[m][who] || []).some(r => r[1].some(x => x.fr)) ? '✦ 「처음 보기」는 이미 지나간 날에 새로 생긴 장면이에요. 보고 나면 본 장면으로 남아요.' : '';
    return { rows: o.rows[m][who] || [], n, all: t, pr, note, sub: '본 장면을 누르면 다시 볼 수 있어요. 다른 답을 골라도 진행과 점수는 바뀌지 않아요.' };
  }
  return { ready, map, find, all, count, reset: () => { D = null; }, begin: n => U().begin(n.r, n.team), end: () => U().end() };
})();
if (typeof module === 'object' && module.exports) module.exports = LoveHubS2;
