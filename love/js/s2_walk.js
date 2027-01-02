// v6.2 5월 산책 지도: 퇴근길에 하루 한 곳, 한 사람. 장소 10곳 × 네 사람 = 40편, 그리고 초여름 이벤트 10일의 뒷장면.
// 5월 점수 · 진행 기록은 바꾸지 않는다. 다녀온 날은 jr-love-walk-v1(회차별), 모은 장면은 앨범(jr-love-album-v1)의 walk 칸에 남는다.
'use strict';
// 대본 파일을 못 받아도 5월 화면은 그대로 열리게, 대본이 없으면 이 기능도 없는 것으로 친다
const LoveWalk = typeof LoveWalkV62 === 'undefined' ? undefined : (() => {
  // 새 배경 10장(2026-12-22 사용자 승인). 끄면 비슷한 원래 배경으로 진행한다
  const ART = true;
  const T = () => LoveWalkV62, KEY = 'jr-love-walk-v1', SCHEMA = 1;
  const ALT = { rose: ['spark', 'eve'], flea: ['smarket', 'day'], record: ['bookstore', 'eve'], hanok: ['bookstore', 'day'], wash: ['store', 'night'], ball: ['batting', 'night'], barley: ['spark', 'eve'], pottery: ['studio', 'day'], ferry: ['sriver', 'eve'], star: ['rooftop', 'night'] };
  const ICON = { rose: '🌹', flea: '🧺', record: '💿', hanok: '🍵', wash: '🧦', ball: '⚾\uFE0F', barley: '🌾', pottery: '🏺', ferry: '⛴️', star: '🔭' };
  const FXS = { rose: 'sparkle', barley: 'leaves', ferry: 'bokeh', star: 'stars', record: 'dust', hanok: 'steam' };
  const BGM = { rose: 'walk', flea: 'fun', record: 'calm', hanok: 'calm', wash: 'calm', ball: 'fun', barley: 'walk', pottery: 'walk', ferry: 'walk', star: 'calm' };
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), fail = m => { throw new Error(m); };
  const idok = x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(x) && !['__proto__', 'prototype', 'constructor'].includes(x);
  if (ART && typeof BG_IMG !== 'undefined') for (const k of LoveWalkV62.order) BG_IMG[k] = [LoveWalkV62.places[k].bg[1]];
  const bgOf = k => (ART ? T().places[k].bg : ALT[k]);
  const all = () => T().order.flatMap(p => T().places[p].who.map(w => p + ':' + w));

  // ── 기록: 회차마다 마지막으로 산책한 날 ──
  function check(s) {
    if (!obj(s) || s.schema !== SCHEMA || !Number.isInteger(s.revision) || s.revision < 0 || !obj(s.runs)) fail('walk_unreadable');
    for (const [id, d] of Object.entries(s.runs)) if (!idok(id) || !Number.isInteger(d) || d < 1 || d > 31) fail('walk_unreadable');
    return s;
  }
  function read(st) { const raw = st.getItem(KEY); if (raw === null) return { schema: SCHEMA, revision: 0, runs: {} }; let s; try { s = JSON.parse(raw); } catch (e) { fail('walk_unreadable'); } return check(s); }
  function went(st, run, day) {
    if (!obj(run) || !idok(run.id)) fail('walk_run'); const s = read(st); s.runs[run.id] = day; s.revision++; check(s);
    const enc = JSON.stringify(s); st.setItem(KEY, enc); if (st.getItem(KEY) !== enc) fail('walk_write');
  }
  // 오늘 화면(day일 아침)에서 가는 산책은 어제 퇴근길이다. 17일 밤은 출장지, 21일은 야유회라 쉰다
  const REST = [17, 21];
  function state(st, run) {
    if (run.phase === 'finished') return { ok: true, eve: 31, free: true };
    const eve = run.day - 1; if (eve < 2) return { ok: false, eve, why: '5월 3일 아침부터 갈 수 있어요' };
    if (REST.includes(eve)) return { ok: false, eve, why: eve === 17 ? '어제는 출장지에서 잤어요' : '어제는 야유회 날이었어요' };
    const last = Object.hasOwn(read(st).runs, run.id) ? read(st).runs[run.id] : 0;
    return last === eve ? { ok: false, eve, why: '어제 다녀왔어요 · 하루에 한 곳' } : { ok: true, eve };
  }

  // ── 앨범 ──
  const seenOf = al => (al && obj(al.walk) && obj(al.walk.seen) ? al.walk.seen : {});
  const got = al => { const s = seenOf(al); return all().filter(k => s[k]).length; }, total = () => all().length;
  const fullAt = (al, p) => T().places[p].who.every(w => seenOf(al)[p + ':' + w]);
  function mark(A, k, c) { const al = A.album(); if (!obj(al.walk)) al.walk = {}; if (!obj(al.walk.seen)) al.walk.seen = {}; al.walk.seen[k] = (al.walk.seen[k] || 0) | (1 << c); return A.store(A.ALBUM_KEY, al); }

  // ── 고르기: 장소 → 사람 ──
  const pic = k => { const [b, t] = bgOf(k); const src = `img/bg/t_${b}_${t}.webp`; return typeof art68 === 'function' ? art68(src) : src; };
  function choose(A, st) {
    const s = seenOf(A.album()), P = T().places;
    return A.modal(`<div class="wkm"><h3>🗺️ 5월 산책 지도<small>퇴근길에 하루 한 곳, 한 사람 · 점수는 바뀌지 않아요 · ${got(A.album())} / ${total()}</small></h3><div class="wkl"></div></div>`, (m, done) => {
      const h = m.querySelector('.wkm small'), box = m.querySelector('.wkl'), t0 = h.textContent;
      const list = () => {
        h.textContent = t0; box.className = 'wkl';
        box.innerHTML = T().order.map(k => { const p = P[k], n = p.who.filter(w => s[k + ':' + w]).length, open = p.day <= st.eve || n; return open ? `<button type="button" data-p="${k}"><img src="${pic(k)}" alt="" loading="lazy"><b>${ICON[k]} ${p.name}</b><small>${n === 4 ? '✓ 모두 만났어요' : `만난 사람 ${n} / 4`}</small></button>` : `<div class="lk"><i>🔒</i><b>???</b><small>5월 ${p.day}일 저녁부터</small></div>`; }).join('');
        box.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { SND.sfx('page'); who(b.dataset.p); }; });
      };
      const who = k => {
        const p = P[k]; h.textContent = p.intro; box.className = 'wkl one';
        box.innerHTML = `<div class="wkp"><img src="${pic(k)}" alt=""><b>${ICON[k]} ${p.name}</b>${p.who.every(w => s[k + ':' + w]) ? `<p>${p.done}</p>` : '<p>오늘 여기에 누가 있을까요?</p>'}<button type="button" class="wkb" data-b>‹ 다른 곳</button></div><div class="wkw">${p.who.map(w => `<button type="button" data-w="${w}" style="--c:${CHARS[w].color}"><img src="${A.facePath(w, s[k + ':' + w] ? 'happy' : 'smile')}" alt=""><span><b>${CHARS[w].name}</b><small>${s[k + ':' + w] ? `✓ 「${p.sc[w].t}」` : '아직 못 만났어요'}</small></span></button>`).join('')}</div>`;
        box.querySelector('[data-b]').onclick = () => { SND.sfx('page'); list(); };
        box.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => done({ place: k, who: b.dataset.w }); });
      };
      list(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();   // 스페이스로 잘못 고르지 않게
    }, true);
  }

  // ── 장면 ──
  const cam = (n, on) => { if (typeof LoveLive !== 'undefined') LoveLive.camera(n, on); };   // v6.3 카메라(점수·기록과 무관)
  function cast(A) {
    let cur = []; const off = () => { A.hide('all'); cur = []; };
    return { off, async lines(L) {
      for (const [id, x, t] of L || []) {
        if (!id || id === 'me' || !CHARS[id]) { await A.say({ who: id === 'me' ? 'me' : null, text: t }); continue; }
        if (!cur.includes(id)) { if (cur.length >= 2) off(); A.show(id, cur.length ? 'right' : 'center'); if (cur.length) A.show(cur[0], 'left'); cur.push(id); }
        await A.say({ who: id, expr: x || 'smile', text: t });
      }
    } };
  }
  async function scene(sc, A, extra, was) { const c = cast(A); await c.lines(sc.pre); const i = await A.ask(sc.q, sc.o.map(o => o.t), was); await c.lines(sc.o[i].r); if (extra) await c.lines(extra); await c.lines(sc.post); return { i, c }; }
  // v6.4 산책 날의 새 머리: 처음 본 날 한마디(점수 · 기록과 무관, 본 표시만 따로 남긴다)
  const HKEY = 'jr-love-hair-v1';
  const hairSeen = st => { try { const o = JSON.parse(st.getItem(HKEY) || '{}'); return obj(o) ? o : {}; } catch (e) { return {}; } };
  function hairOn(sel, A) { const on = !!A.setHair && typeof HAIR !== 'undefined' && !HAIR.skip.includes(sel.place + ':' + sel.who); const r = A.setHair ? A.setHair(on) : false; if (r) A.hairReady([sel.who]); return r; }
  async function play(run, sel, A, st = localStorage, again = false) {
    const p = T().places[sel.place], sc = p && p.sc[sel.who]; if (!sc) return false;
    const s0 = again ? null : state(st, run); if (s0 && !s0.ok) return false;
    const eve = s0 && !s0.free ? s0.eve : null, bg = bgOf(sel.place), before = seenOf(A.album())[sel.place + ':' + sel.who], full0 = fullAt(A.album(), sel.place), f = FXS[sel.place];
    A.setDress(sel.who === 'gpt' ? null : 'casual'); const hair = hairOn(sel, A), hs = hair ? hairSeen(st) : null, hl = hair && !again && !hs[sel.who] && !HAIR.hold.includes(sel.place + ':' + sel.who) ? HAIR.first[sel.who] : null; const sun = document.getElementById('s2sun'); if (sun) sun.className = bg[1];
    await A.setBg(bg[0], bg[1], 'cut'); SND.bgm(BGM[sel.place] || 'walk'); if (f) A.fx([f]); cam('lvcome'); await A.fadeIn();
    await A.card(eve ? `5월 ${eve}일 퇴근길` : '5월의 어느 저녁', `${ICON[sel.place]} ${p.name}`, `「${sc.t}」 · ${CHARS[sel.who].name}`, 1700);
    const { i, c } = await scene(sc, A, hl, again ? [0, 1].filter(x => (before >> x) & 1) : null);
    const love = !!sc.love && run.relationshipType === 'romance' && run.characterId === sel.who;   // 연인의 말은 연인에게만
    if (love) cam('lvnear'); await c.lines(love ? sc.love : sc.pal); cam('lvnear', false); cam('lvcome', false);
    c.off(); if (A.setHair) A.setHair(false); if (hl) { try { hs[sel.who] = 1; st.setItem(HKEY, JSON.stringify(hs)); } catch (e) { /* 다음에 한 번 더 나올 뿐이다 */ } }
    if (mark(A, sel.place + ':' + sel.who, i) === false) fail('walk_write'); if (eve) went(st, run, eve);   // 앨범에 남은 뒤에만 하루를 쓴다
    if (!full0 && fullAt(A.album(), sel.place)) { A.fx(['confetti']); await A.card(`${ICON[sel.place]} ${p.name}`, '네 사람을 모두 만났다', '', 1800); await A.say({ who: null, text: `(${p.done})` }); A.fx(['confetti', 'off']); }
    if (f && f !== 'sparkle') A.fx([f, 'off']);
    A.toast(`<span class="ico">🗺️</span><span>${before ? '다시 걸은 길' : '새 산책'} <b>${sc.t}</b> · ${got(A.album())}/${total()}</span>`); A.setDress(null); return true;
  }
  // 초여름 이벤트 날(자유 일정)의 뒷장면. 점수 · 기록 없음
  async function event(k, A) { const e = T().events[k]; if (!e) return; const { c } = await scene(e, A); c.off(); }

  // ── 5월 화면 · 앨범 ──
  function card(st, run, al) {
    let s; try { s = state(st, run); } catch (e) { return '<div class="s2walk"><b>🗺️ 산책 지도</b><small>기록을 읽을 수 없어 그대로 두었어요</small></div>'; }
    return `<div class="s2walk"><b>🗺️ 산책 지도 <em>${got(al)} / ${total()}</em></b>${s.ok ? `<button type="button" data-act="walk">🚶 ${s.free ? '산책하기' : '퇴근길 산책'}</button>` : `<small>${s.why}</small>`}</div>`;
  }
  function album(al) {
    const s = seenOf(al);
    return T().order.map(k => { const p = T().places[k], n = p.who.filter(w => s[k + ':' + w]).length; return `<div class="s2gal"><div class="hd wkh">${n ? `<img src="${pic(k)}" alt="" loading="lazy">` : '<i>🔒</i>'}<b>${n ? `${ICON[k]} ${p.name}` : '???'} ${n} / 4</b></div><div class="rows">${p.who.map(w => (s[k + ':' + w] ? `<button type="button" class="en on wk" data-walk="${k}:${w}"><img src="img/ch/${w}/f_happy.webp" alt=""><span><b>${p.sc[w].t}</b><small>${CHARS[w].name} · ▶ 다시 보기${s[k + ':' + w] === 3 ? ' · 두 대답 모두 봤어요' : ''}</small></span></button>` : `<div class="en"><b>🔒 ???</b><small>${CHARS[w].name}${n ? '' : ` · 5월 ${p.day}일 저녁부터`}</small></div>`)).join('')}${n === 4 ? `<p class="wkd">${p.done}</p>` : ''}</div></div>`; }).join('');
  }
  return { KEY, ART, check, read, went, state, choose, play, event, card, album, got, total, all, bgOf, REST };
})();
if (typeof module === 'object' && module.exports) module.exports = LoveWalk;
