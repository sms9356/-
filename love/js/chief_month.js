// v5.6 번외 특별편 「지부장의 한 달」: 지피티 시점의 4월 30일. 매일 사건 하나 + 누구와 이야기할지 고르기(평일 두 번 · 주말 한 번).
// 원고는 s2_chief_v56.js. 저장은 jr-love-chief-month-v1 하나만 쓴다(고르는 즉시 저장). 본편 저장 · 앨범 · 호감도는 건드리지 않는다. 연애 없음.
'use strict';
const LoveChiefCore = (() => {
  const KEY = 'jr-love-chief-month-v1', V = 1, DAYS = 30;
  const D = () => (typeof LoveChiefV56 !== 'undefined' ? LoveChiefV56 : require('./s2_chief_v56.js'));
  const WD = d => ['수', '목', '금', '토', '일', '월', '화'][d % 7];            // 2027년 4월 1일 = 목요일
  const weekend = d => WD(d) === '토' || WD(d) === '일';
  const AWAY = { 13: ['ramu', 'me'], 4: ['me'], 25: ['me'] };                     // 출장 간 날 · 같은 시각에 뛰는 날
  const ALLDAY = [18];                                                          // 하루 종일 행사라 따로 만날 틈이 없는 날
  function steps(d) {
    const t = ALLDAY.includes(d) ? [] : weekend(d) ? ['w'] : ['t1', 't2'];
    return D().days[d].eve ? [...t, 'day'] : ['day', ...t];
  }
  const fresh = (name, ends) => ({ v: V, rev: 0, name, day: 1, step: 0, log: [], done: false, last: null, ends: ends || {} });
  // log: { d, k: 'day' | '<인물>' | 'rest', n: 대화 번호, c: 고른 번호 }
  function check(s) {
    const bad = m => { throw new Error('chief_' + m); };
    if (!s || s.v !== V || typeof s.name !== 'string' || !Array.isArray(s.log) || !s.ends || typeof s.ends !== 'object') bad('shape');
    if (!Number.isInteger(s.day) || s.day < 1 || s.day > DAYS || !Number.isInteger(s.step) || s.step < 0) bad('day');
    let d = 1, i = 0; const seen = {};
    for (const a of s.log) {
      if (d > DAYS || a.d !== d) bad('order');
      const st = steps(d)[i];
      if (a.k === 'day') { if (st !== 'day' || !D().days[d].ch[a.c]) bad('choice'); }
      else if (st === 'day') bad('step');
      else if (a.k !== 'rest') { const t = D().talk[a.k] && D().talk[a.k][a.n]; if (!t || !t.ch[a.c] || seen[a.k + a.n]) bad('talk'); seen[a.k + a.n] = 1; }
      if (++i >= steps(d).length) { i = 0; d++; }
    }
    if (d > DAYS ? s.day !== DAYS || s.step !== steps(DAYS).length : s.day !== d || s.step !== i) bad('position');
    return s;
  }
  function read(store) {
    const raw = store.getItem(KEY); if (raw == null) return { ok: true, s: null };
    try { return { ok: true, s: check(JSON.parse(raw)) }; } catch (e) { return { ok: false, raw, err: String(e.message || e) }; }
  }
  function write(store, s) { s.rev++; store.setItem(KEY, JSON.stringify(s)); return s; }
  const stepNow = s => (s.day === DAYS && s.step >= steps(DAYS).length ? null : steps(s.day)[s.step]);
  const talksOf = (s, id) => s.log.filter(a => a.k === id).length;
  // 지금 이 사람과 나눌 수 있는 대화(없으면 null)
  function talkFor(s, id) {
    const st = stepNow(s); if (!st || st === 'day' || (AWAY[s.day] || []).includes(id)) return null;
    const T = D().talk[id], done = new Set(s.log.filter(a => a.k === id).map(a => a.n)), late = !!D().days[s.day].eve;
    if (s.log.some(a => a.d === s.day && a.k === id)) return null;                // 하루에 한 사람과 한 번
    const okTime = t => { const dark = t.bg[1] !== 'day'; return st === 'w' ? !(late && dark) : st === 't1' ? !dark : !t.am && !(late && dark); };
    if (st === 'w') return !done.has('w') && s.day >= T.w.min && okTime(T.w) ? 'w' : null;
    for (const n of ['1', '2', '3', '4', '5', '6']) if (!done.has(n)) return s.day >= T[n].min && okTime(T[n]) ? n : null;   // 순서대로
    return null;
  }
  function stats(s) {
    const r = { lead: 0, rest: 0, trust: Object.fromEntries(D().IDS.map(i => [i, 0])), talks: 0, alone: 0 };
    for (const a of s.log) {
      if (a.k === 'rest') { r.rest += 2; r.alone++; continue; }
      const c = a.k === 'day' ? D().days[a.d].ch[a.c] : D().talk[a.k][a.n].ch[a.c];
      if (a.k === 'day') { r.lead += c.e[0]; if (c.w) r.trust[c.w[0]] += c.w[1]; } else { r.trust[a.k] += c.e[0]; r.talks++; }
      r.rest += c.e[1];
    }
    return r;
  }
  function commit(store, s, a) {
    const cur = read(store); if (!cur.ok || !cur.s || cur.s.rev !== s.rev) throw new Error('chief_stale');
    const st = stepNow(s); if (!st) throw new Error('chief_done');
    const n = JSON.parse(JSON.stringify(s)); n.log.push(Object.assign({ d: s.day }, a)); n.step++;
    if (n.step >= steps(n.day).length && n.day < DAYS) { n.day++; n.step = 0; }
    return write(store, check(n));
  }
  // 마무리: 혼자 쉰 날이 많으면 rest · 한 사람의 이야기 7편을 다 들었으면 그 사람 · 모두와 고르게(4편 이상) 이야기했으면 team · 아니면 가장 신뢰가 쌓인 사람
  function ending(s) {
    const r = stats(s); if (r.alone >= 14 || r.talks < 12) return 'rest';
    const o = D().IDS.slice().sort((a, b) => r.trust[b] - r.trust[a]), full = o.find(i => talksOf(s, i) === 7);
    return full || (o.every(i => talksOf(s, i) >= 4) ? 'team' : o[0]);
  }
  function finish(store, s) { const k = ending(s), n = JSON.parse(JSON.stringify(s)); n.done = true; n.last = k; n.ends[k] = (n.ends[k] || 0) + 1; return write(store, n); }
  function restart(store, name) { const c = read(store); const s = fresh(name, c.ok && c.s ? c.s.ends : {}); s.rev = c.ok && c.s ? c.s.rev : 0; return write(store, s); }
  function restore(store, text) { const s = check(JSON.parse(text)); store.setItem(KEY, JSON.stringify(s)); return s; }
  return Object.freeze({ KEY, DAYS, WD, weekend, steps, read, check, restart, stepNow, talksOf, talkFor, stats, commit, ending, finish, restore });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LoveChiefCore;

const LoveChief = (() => {
  const K = LoveChiefCore, D = () => LoveChiefV56;
  let A, el, s, busy = false;
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nm = id => (id === 'me' ? s.name : CHARS[id].name), nt = t => esc(String(t).replace(/\{name\}/g, s.name));
  const col = id => (id === 'me' ? '#5b7fb8' : CHARS[id].color);
  const facePic = (id, big) => (id === 'me' ? `<span class="cmme${big ? ' big' : ''}" aria-hidden="true">📛</span>` : `<img src="${A.facePath(id, 'smile')}" alt="">`);
  const SLOT = { t1: '점심 무렵', t2: '퇴근 전', w: '주말' };
  const dayName = d => `4월 ${d}일 ${K.WD(d)}요일`;
  const DRESS = d => (d === 18 || d === 23 ? 'sport' : d === 30 ? 'party' : K.weekend(d) ? 'casual' : null);
  const FXD = { 4: 'sakura', 9: 'steam', 14: 'rain', 23: 'leaves', 30: 'confetti' };
  const bar = (l, v, max, c) => `<div class="s2bar ${c}"><span>${l}</span><i><b style="width:${Math.min(100, v / max * 100)}%"></b></i><em>${v}</em></div>`;

  function info() {   // 특별편 메뉴의 한 줄
    const r = K.read(localStorage); if (!r.ok) return { err: 1, txt: '⚠ 기록을 읽을 수 없어요. 원본은 지우지 않았어요.' };
    const n = r.s ? Object.keys(r.s.ends).length : 0;
    return { s: r.s, going: !!r.s && !r.s.done, txt: `마무리 ${n} / 12${r.s ? (r.s.done ? ' · 완주' : ` · 4월 ${r.s.day}일`) : ''}` };
  }
  async function open(api, name, fresh) {
    A = api; const r = K.read(localStorage);
    if (fresh || !r.ok || !r.s) { s = K.restart(localStorage, name); } else s = r.s;
    A.G.name = s.name;
    document.getElementById('hud').classList.add('off');
    el = document.getElementById('s2'); if (!el) { el = document.createElement('div'); el.id = 's2'; document.getElementById('stage').appendChild(el); }
    el.className = 'screen s2 hidden'; el.onclick = onClick;
    if (!s.log.length) { await A.fadeIn(); await A.card('🎬 지부장의 한 달', '4월 1일부터 30일까지', '이번에는 지피티 지부장의 하루하루 · 매일 누구와 이야기할지 고르세요', 3200); await A.fadeOut(); }
    await showHub();
  }
  async function showHub() {
    A.endScene(); await A.setBg('chief', new Date().getHours() >= 18 ? 'night' : 'day', 'cut'); SND.bgm('calm');
    render(); el.classList.remove('hidden'); await A.fadeIn();
  }
  function cal() {
    const L = {}; for (const a of s.log) (L[a.d] = L[a.d] || []).push(a);
    const EV = { 1: '🌸', 5: '📰', 8: '🎂', 9: '🥓', 14: '🎂', 16: '🎪', 18: '🚲', 20: '🎂', 23: '🍗', 26: '🗞', 27: '🎂', 30: '🎆' }, c = ['<i class="pad"></i>'.repeat(3)];
    for (let d = 1; d <= K.DAYS; d++) {
      const ok = d < s.day || !K.stepNow(s), who = (L[d] || []).filter(a => a.k !== 'day' && a.k !== 'rest').map(a => nm(a.k));
      c.push(`<i class="${d === s.day && !ok ? 'now' : ''}${ok ? ' ok' : ''} ${K.weekend(d) ? 'k-route' : 'k-common'}" title="${esc(`${dayName(d)}${ok || d === s.day ? ' · ' + D().days[d].title : ''}${who.length ? ' — ' + who.join(', ') : ''}`)}"><b>${d}</b><span>${ok ? '✓' : EV[d] || ''}</span></i>`);
    }
    return `<div class="s2cal"><div class="wd">${['월', '화', '수', '목', '금', '토', '일'].map(w => `<u>${w}</u>`).join('')}</div><div class="gd">${c.join('')}</div></div>`;
  }
  function render() {
    const st = K.stepNow(s), r = K.stats(s), d = s.day, done = !st; let main;
    if (done) {
      const k = s.last || K.ending(s);
      main = `<div class="s2today end"><small>4월 완주${s.last ? ' · 이번 마무리' : ''}</small><h3>${s.last ? '🎬 ' + esc(D().end[k].title) : '🎆 옥상 불꽃놀이'}</h3><p>${s.last ? '다시 시작해 다른 사람과 더 많이 이야기하면 다른 마무리를 볼 수 있어요.' : '마지막 장면이 남아 있어요.'}</p><div class="s2btns"><button data-act="end">🎬 마무리 ${s.last ? '다시 ' : ''}보기</button>${s.last ? '<button data-act="again">↻ 4월 1일부터 다시</button>' : ''}</div></div>${cal()}`;
    } else if (st === 'day') {
      const e = D().days[d];
      main = `<div class="s2today"><small>${dayName(d)}${e.eve ? ' · 저녁' : ''}</small><h3>${esc(e.title)}</h3><p>${nt(e.pre[0][2].replace(/^\(|\)$/g, ''))}</p><button class="go" data-act="day">▶ ${d}일 ${e.eve ? '저녁' : ''} 진행</button></div>${cal()}`;
    } else {
      const cards = D().IDS.map(id => { const n = K.talkFor(s, id); return n ? [id, D().talk[id][n]] : null; }).filter(Boolean);
      main = `<h3 class="cmhd">${dayName(d)} · ${SLOT[st]} <small>누구와 이야기할까요? 하루에 한 사람과 한 번씩 이야기할 수 있어요</small></h3><div class="cmpick">${cards.map(([id, t]) => `<button data-act="talk" data-id="${id}" style="--c:${col(id)}">${facePic(id)}<b>${esc(nm(id))}<em>${K.talksOf(s, id)} / 7</em></b><small>📍 ${esc((st === 'w' && { market: '주말 시장', cafe: '새로 연 카페' }[t.bg[0]]) || A.placeName(t.bg[0]) || '')}</small><span>${nt(t.tease)}</span></button>`).join('')}<button class="alone" data-act="rest"><i>🌿</i><b>혼자 쉬기</b><small>쉬는 시간 +2</small><span>아무도 찾지 않는 시간을 갖는다</span></button></div>`;
    }
    const top = D().IDS.map(i => [i, r.trust[i]]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 4);
    el.innerHTML = `<div class="s2wrap cm"><div class="s2head"><h2>📋 지부장의 한 달 <small>${done ? '4월 30일까지 모두 보냈어요' : dayName(d)} · 지피티 지부장의 시점</small></h2><div class="s2btns sm"><button data-act="log">📜 대사 회상</button><button data-act="ends">🎬 마무리 ${Object.keys(s.ends).length} / 12</button><button data-act="backup" aria-label="기록 백업과 복원">💾</button><button data-act="set" aria-label="설정">⚙️</button><button data-act="title" aria-label="타이틀로">🏠</button></div></div>
      <div class="s2cols run"><div class="s2box who" style="--c:${CHARS.gpt.color}"><img class="bust" src="${A.facePath('gpt', r.rest >= 25 ? 'happy' : r.rest >= 8 ? 'smile' : 'focus')}" alt=""><b>지피티</b><span class="rb rb-workplace">지부장</span>
      ${bar('📈 지부 운영', r.lead, 32, 'w')}${bar('🌿 쉬는 시간', r.rest, 60, 'b')}<div class="cmtop"><u>🤝 신뢰가 쌓인 사람</u>${top.length ? top.map(([i, v]) => `<p>${facePic(i)}<span>${esc(nm(i))}</span><em>${v}</em></p>`).join('') : '<p class="em">아직 없어요</p>'}</div><p class="hint auto">💾 고를 때마다 자동 저장돼요</p></div>
      <div class="s2box">${main}</div></div></div>`;
  }

  // ───────── 장면 ─────────
  function stage(all) {   // 나오는 사람 수에 맞춰 자리를 정한다(1명 가운데 · 2명 좌우 · 3명 왼쪽 가운데 오른쪽, 넷째부터는 오래 말 안 한 사람과 바꾼다)
    const who = [...new Set(all.map(x => x[0]).filter(w => w && w !== 'me' && w !== 'gpt'))], seats = who.length === 1 ? ['center'] : who.length === 2 ? ['left', 'right'] : ['left', 'center', 'right'], on = [];
    return async list => {
      for (const [w, x, t] of list) {
        if (w && w !== 'me' && w !== 'gpt') {
          let o = on.find(p => p.w === w);
          if (!o) { let seat; if (on.length < seats.length) seat = seats[on.length]; else { const old = on.shift(); A.hide(old.w); seat = old.seat; } o = { w, seat }; on.push(o); A.show(w, seat); await A.sleep(A.fast() ? 0 : 220); }
          else { on.splice(on.indexOf(o), 1); on.push(o); }
        }
        await A.say(w === 'gpt' || (w && w !== 'me') ? { who: w, expr: x, text: t } : { who: w === 'me' ? 'me' : null, text: t });
      }
    };
  }
  const linesOf = e => [...e.pre, ...(e.ch || []).flatMap(c => c.l), ...(e.after || [])];
  async function scene(e, o) {
    A.clearLog(); A.G.day = s.day - 1; A.setDress(o.dress); await A.setBg(e.bg[0], e.bg[1], 'cut'); SND.bgm(o.bgm); if (o.fx) A.fx([o.fx]);
    const f = linesOf(e).find(l => l[0] && l[0] !== 'me' && l[0] !== 'gpt'), ready = f && A.standReady ? A.standReady(f[0]) : null;
    await A.fadeIn(); await A.card(o.big, e.title, o.mini || '', 1500);
    if (ready) await Promise.race([ready, new Promise(ok => setTimeout(ok, 1500))]);
    const act = stage(linesOf(e)); await act(e.pre);
    if (!e.ch) return;
    const c = await A.ask(e.q, e.ch.map(x => x.t)), before = K.stats(s);
    s = K.commit(localStorage, s, Object.assign({ c }, o.log));        // 고르는 즉시 저장
    await act(e.ch[c].l); await act(e.after);
    const r = K.stats(s), out = [];
    if (r.lead > before.lead) out.push(`지부 운영 <b>+${r.lead - before.lead}</b>`);
    if (r.rest > before.rest) out.push(`쉬는 시간 <b>+${r.rest - before.rest}</b>`);
    for (const i of D().IDS) if (r.trust[i] > before.trust[i]) out.push(`${esc(nm(i))} 신뢰 <b>+${r.trust[i] - before.trust[i]}</b>`);
    if (out.length) A.toast(`<span class="ico">🤝</span><span>${out.join(' · ')}</span>`);
    A.toast(`<span class="ico">📒</span><span>기록 <b>${esc(e.ch[c].m)}</b></span>`);
  }
  async function run(fn) {
    if (busy) return; busy = true; await A.fadeOut(); el.classList.add('hidden');
    try { await fn(); }
    catch (ex) {
      console.warn('[chief]', ex); const r = K.read(localStorage); if (r.ok && r.s) s = r.s;
      await A.modal(`<h3>⚠ 저장하지 못했어요</h3><p style="line-height:1.7">${/stale/.test(ex.message) ? '다른 창이나 탭에서 기록이 먼저 바뀌었어요. 최신 기록을 다시 불러왔어요.' : '이번 선택은 저장되지 않았어요. 이전 기록은 그대로예요.'}</p><div class="row"><button class="btn" data-close>확인</button></div>`);
    }
    await A.fadeOut(); busy = false; await showHub();
  }
  const playDay = () => run(async () => {
    const d = s.day, e = D().days[d];
    await scene(e, { big: dayName(d), dress: DRESS(d), bgm: d === 14 ? 'rain' : d === 30 || d === 23 ? 'party' : e.bg[1] !== 'day' ? 'night' : K.weekend(d) ? 'fun' : 'office', fx: FXD[d], log: { k: 'day' } });
    if (d === K.DAYS) { await A.fadeOut(); A.endScene(); await ending(); }
  });
  const playTalk = id => run(async () => {
    const n = K.talkFor(s, id); if (!n) return; const e = D().talk[id][n], st = K.stepNow(s);
    await scene(e, { big: `${dayName(s.day)} · ${SLOT[st]}`, mini: `${nm(id)}와 이야기 ${K.talksOf(s, id) + 1} / 7`.replace(/([가-힣])와 이야기/, (m, c) => c + ((c.charCodeAt(0) - 44032) % 28 ? '과' : '와') + ' 이야기'), dress: st === 'w' ? 'casual' : null, bgm: st === 'w' ? 'fun' : e.bg[1] !== 'day' ? 'night' : 'calm', log: { k: id, n } });
  });
  const playRest = () => run(async () => {
    const w = K.stepNow(s) === 'w', L = w ? D().restw : D().rest, i = s.log.filter(a => a.k === 'rest').length % L.length;
    A.clearLog(); A.setDress(null); await A.setBg(w ? 'home' : 'rooftop', 'day', 'cut'); SND.bgm('calm'); await A.fadeIn();
    await A.say({ who: null, text: L[i] }); s = K.commit(localStorage, s, { k: 'rest', c: 0 });
    A.toast('<span class="ico">🌿</span><span>쉬는 시간 <b>+2</b></span>');
  });
  async function ending() {
    if (K.stepNow(s)) return;
    if (!s.last) s = K.finish(localStorage, s);
    const e = D().end[s.last], k = s.last;
    A.clearLog(); A.G.day = 29; A.setDress('party'); await A.setBg(e.bg[0], e.bg[1], 'cut'); SND.bgm('ed'); A.fx(['fireworks']);
    await A.fadeIn(); await A.card('🎆 4월 30일 밤', e.title, k === 'team' ? '모두와 함께한 마무리' : k === 'rest' ? '혼자 쉴 줄 알게 된 마무리' : `${nm(k)} · 신뢰의 마무리`, 2400);
    A.G.regular = true; await stage(e.pre)(e.pre); A.G.regular = false; A.hide('all'); A.fx(['boom']);   // 정규직이 된 밤이라 이름표도 「사원」
    const r = K.stats(s); await A.card('🎬 지부장의 한 달', '「' + e.title + '」', `대화 ${r.talks}편 · 지부 운영 ${r.lead} · 쉬는 시간 ${r.rest} · 본 마무리 ${Object.keys(s.ends).length} / 12`, 3000);
  }

  // ───────── 회상 · 마무리 · 백업 ─────────
  function recall() {
    const P = (w, t) => `<p${w === 'me' ? ' class="me"' : ''}><em>${w === 'gpt' ? '지피티' : w ? esc(nm(w)) : '속마음'}</em> ${nt(t)}</p>`, ls = a => a.map(([w, , t]) => P(w, t)).join('');
    const rows = s.log.slice().reverse().map(a => { if (a.k === 'rest') return `<div class="s2log"><b>${dayName(a.d)} · 🌿 혼자 쉬었다</b></div>`; const e = a.k === 'day' ? D().days[a.d] : D().talk[a.k][a.n], c = e.ch[a.c]; return `<div class="s2log"><b>${dayName(a.d)} · ${a.k === 'day' ? '' : esc(nm(a.k)) + ' · '}${esc(e.title)}</b>${ls(e.pre)}<p class="me">▶ ${nt(c.t)}</p>${ls(c.l)}${ls(e.after)}<small>📒 ${esc(c.m)}</small></div>`; }).join('');
    return A.modal(`<h3>📜 대사 회상<small>최근 순 · 내가 고른 쪽만 보여요</small></h3><div class="scroll"><div class="s2logs">${rows || '<p>아직 지나간 이야기가 없어요</p>'}</div></div>`);
  }
  function ends() {
    const T = { team: '모두', rest: '지부장 자신' };
    return A.modal(`<h3>🎬 마무리 모음<small>한 사람의 이야기 7편을 모두 듣거나, 모두와 고르게 이야기하거나, 혼자 쉬어 보세요</small></h3><div class="scroll"><div class="s2gal"><div class="rows">${[...D().IDS, 'team', 'rest'].map(k => { const on = s.ends[k]; return `<div class="en${on ? ' on' : ''}"><small>${T[k] || esc(nm(k))}</small><b>${on ? esc(D().end[k].title) : '🔒 ???'}</b></div>`; }).join('')}</div></div></div>`);
  }
  function download(name, text) { const u = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
  async function backup() {
    const f = await A.modal('<h3>💾 지부장의 한 달 백업 · 복원<small>이 특별편 기록만 다뤄요. 본편 저장은 그대로예요</small></h3><div class="row"><button class="btn" data-v="save">파일로 저장</button><label class="btn sub">파일에서 복원<input type="file" accept="application/json,.json" hidden></label></div>', (m, done) => { m.querySelector('[data-v]').onclick = () => done('save'); m.querySelector('input').onchange = e => done(e.target.files[0]); });
    const raw = localStorage.getItem(K.KEY) || '';
    if (f === 'save') return download('jiryeok-love-chief-month.json', raw);
    if (!f || !f.text) return;
    try { const t = await f.text(); K.check(JSON.parse(t)); if (!confirm('지금 기록을 이 파일로 바꿀까요? 지금 기록은 파일로 먼저 내려받아 둘게요.')) return; download('jiryeok-love-chief-month-before-restore.json', raw); s = K.restore(localStorage, t); A.G.name = s.name; A.toast('<span class="ico">💾</span><span>기록을 <b>복원했어요</b></span>'); }
    catch (e) { A.toast('<span class="ico">⚠</span><span>이 파일은 「지부장의 한 달」 기록이 아니에요. 바꾼 것은 없어요.</span>'); }
  }
  async function onClick(ev) {
    const b = ev.target.closest('[data-act]'); if (!b || busy) return; const a = b.dataset.act; SND.sfx('choice');
    if (a === 'day') return playDay(); if (a === 'talk') return playTalk(b.dataset.id); if (a === 'rest') return playRest();
    if (a === 'end') return run(ending);
    if (a === 'again') { if (!confirm('4월 1일부터 다시 시작할까요? 본 마무리 기록은 남아요.')) return; s = K.restart(localStorage, s.name); return render(); }
    if (a === 'title') return A.title();
    if (a === 'log') await recall(); if (a === 'ends') await ends(); if (a === 'backup') await backup(); if (a === 'set') await A.openSettings(false);
    render();
  }
  return { open, info };
})();
