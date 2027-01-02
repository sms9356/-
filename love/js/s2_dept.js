// v6.1 5월 부서 선택 · 1박 2일 출장. 원고는 s2_dept_v61.js(tools/src_v61).
// 비어 있던 여덟 날(4 · 7 · 11 · 13 · 17 · 18 · 24 · 27일)의 자유 일정 앞에 이어진다. 5월 점수 · 진행 기록은 바꾸지 않는다.
// 회차(run.id)마다 고른 부서와 답을 따로 된 키(jr-love-dept-v1)에 적고, 본 결말은 앨범(jr-love-album-v1)의 dept 칸에 남긴다.
'use strict';
const LoveDept = (() => {
  const T = () => LoveDeptV61, SM = () => (typeof LoveSummer !== 'undefined' ? LoveSummer : null);
  const KEY = 'jr-love-dept-v1', SCHEMA = 1, DAYS = [4, 7, 11, 13, 17, 18, 24, 27], PICK = [11, 13, 17, 18], K = 'CBT';
  const STYLE = { C: ['🔎', '꼼꼼'], B: ['⚡', '과감'], T: ['🤝', '함께'] };
  const NIGHT = { 부산: ['coast', 'eve'], 강릉: ['coast', 'eve'], 대전: ['downtown', 'eve'] };
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x), fail = m => { throw new Error(m); };
  const idok = x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(x) && !['__proto__', 'prototype', 'constructor'].includes(x);

  // ── 기록 ──
  function check(s) {
    if (!obj(s) || s.schema !== SCHEMA || !Number.isInteger(s.revision) || s.revision < 0 || !obj(s.runs)) fail('dept_unreadable');
    for (const [id, r] of Object.entries(s.runs)) {
      if (!idok(id) || !obj(r) || !Array.isArray(r.done) || !obj(r.picks) || !(r.dept === null || Object.hasOwn(T().depts, r.dept))) fail('dept_unreadable');
      if (r.done.some((d, i) => d !== DAYS[i]) || (r.done.length > 0) !== (r.dept !== null)) fail('dept_unreadable');   // 앞에서부터 차례로만 쌓인다
      for (const [d, v] of Object.entries(r.picks)) if (!PICK.includes(+d) || typeof v !== 'string' || v.length !== 1 || !K.includes(v)) fail('dept_unreadable');
      if (PICK.some(d => r.done.includes(d) && !r.picks[d])) fail('dept_unreadable');
    }
    return s;
  }
  function read(st) {
    const raw = st.getItem(KEY); if (raw === null) return { schema: SCHEMA, revision: 0, runs: {} };
    let s; try { s = JSON.parse(raw); } catch (e) { fail('dept_unreadable'); } return check(s);
  }
  const blank = () => ({ dept: null, picks: {}, done: [] });
  const of = (st, run) => { const s = read(st); return Object.hasOwn(s.runs, run.id) ? s.runs[run.id] : blank(); };
  function change(st, run, fn) {   // 읽을 수 없는 기록 위에는 쓰지 않는다(read 가 먼저 실패한다)
    if (!obj(run) || !idok(run.id)) fail('dept_run');
    const s = read(st), r = Object.hasOwn(s.runs, run.id) ? s.runs[run.id] : blank(); fn(r); s.runs[run.id] = r; s.revision++; check(s);
    const enc = JSON.stringify(s); st.setItem(KEY, enc); if (st.getItem(KEY) !== enc) fail('dept_write'); return r;
  }
  const choose = (st, run, dept) => change(st, run, r => { if (r.dept !== null || !Object.hasOwn(T().depts, dept)) fail('dept_choice'); r.dept = dept; r.done = [4]; });
  const finish = (st, run, day, pick) => change(st, run, r => { if (DAYS[r.done.length] !== day || r.dept === null) fail('dept_order'); if (PICK.includes(day)) { if (!pick) fail('dept_pick'); r.picks[day] = pick; } r.done.push(day); });
  const restart = (st, run) => change(st, run, r => { r.dept = null; r.picks = {}; r.done = []; });
  // 가장 많이 고른 방식. 같으면 그중 가장 나중에 고른 것
  function style(picks) {
    const n = { C: 0, B: 0, T: 0 }; let best = null; for (const d of PICK) if (picks[d]) n[picks[d]]++;
    const max = Math.max(n.C, n.B, n.T); for (const d of PICK) if (picks[d] && n[picks[d]] === max) best = picks[d];
    return best;
  }
  const next = r => (r.done.length < DAYS.length ? DAYS[r.done.length] : null);
  const today = (st, run) => { const r = of(st, run); return run.phase === 'playing' && next(r) === run.day ? run.day : null; };           // 오늘 하루에 이어질 날
  const behind = (st, run) => { const r = of(st, run), d = next(r); return d && (run.phase === 'finished' || d < run.day) ? d : null; };   // 지나간 날의 밀린 이야기
  const team = (st, run) => { try { const r = of(st, run); return r.dept ? T().depts[r.dept].name : null; } catch (e) { return null; } };   // 이름표에 쓰는 부서
  const titleOf = (r, day) => (day === 4 ? '희망 부서를 적어 주세요' : T().depts[r.dept].days[day].title);
  const icon = day => (day === 17 || day === 18 ? '🚄' : '📁');
  const same = (d, who) => d.lead === who || d.mate === who;

  // ── 앨범 ──
  const rec = al => { al.dept = obj(al.dept) ? al.dept : {}; if (!obj(al.dept.ends)) al.dept.ends = {}; return al.dept; };
  const endsOf = al => (al && obj(al.dept) && obj(al.dept.ends) ? al.dept.ends : {});
  const got = al => Object.values(endsOf(al)).reduce((n, e) => n + Object.keys(e).length, 0), total = () => T().counts.ends;
  function mark(A, fn) { const al = A.album(); fn(rec(al)); A.store(A.ALBUM_KEY, al); }

  // ── 장면 ──
  function pickDept(A) {
    const e = endsOf(A.album()), D = T().depts;
    return A.modal(`<div class="trp dpp"><h3>📝 희망 부서<small>고른 부서에 따라 5월의 일과 사건, 출장지, 결말이 달라져요</small></h3><div class="trpick">${T().order.map(k => { const d = D[k], n = Object.keys(e[k] || {}).length; return `<button data-d="${k}" style="--c:${CHARS[d.lead].color}"><img src="${A.facePath(d.lead, 'smile')}" alt=""><b>${d.name}</b><small>사수 ${CHARS[d.lead].name}<br>🚄 ${d.city}${n ? ` · 결말 ${n}/3` : ''}</small></button>`; }).join('')}</div></div>`,
      (m, done) => {   // 대사를 넘기던 스페이스 · 엔터로 잘못 고르지 않게, 자동 초점 없이 한 번 더 묻는다
        const box = m.querySelector('.dpp'), first = box.innerHTML;
        const list = () => { box.innerHTML = first; box.querySelectorAll('[data-d]').forEach(x => { x.onclick = () => { SND.sfx('page'); one(x.dataset.d); }; }); };
        const one = k => {
          const d = D[k], g = e[k] || {};
          box.innerHTML = `<div class="dpc" style="--c:${CHARS[d.lead].color}"><img src="${A.facePath(d.lead, d.say[2])}" alt=""><div><h3>${d.name}<small>사수 ${CHARS[d.lead].name} · 🚄 5월 17일 ${d.city} 출장, 동행 ${CHARS[d.mate].name}</small></h3><p class="q">「${d.say[3]}」</p><p>팀 규칙 <b>${d.rule}</b></p><p>결말 ${K.split('').map(s => (g[s] ? `<span class="on">${STYLE[s][0]} ${d.ends[s][0]}</span>` : `<span>🔒 ${STYLE[s][1]}</span>`)).join('')}</p></div></div><div class="row"><button class="btn" data-ok="${k}">${d.name}에 적는다</button><button class="btn sub" data-re>다시 고른다</button></div>`;
          box.querySelector('[data-ok]').onclick = () => done(k); box.querySelector('[data-re]').onclick = list;
        };
        list(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
      }, false);
  }
  function player(run, day, A, st, rec) {   // rec(v7.2): 감상실에서 다시 볼 때의 부서와 답. 기록은 읽지도 쓰지도 않는다
    const who = run.characterId, love = run.relationshipType === 'romance'; let cur = [], bg = null, wx = null, picked = null, call = false;
    const r = rec || of(st, run), d = r.dept ? T().depts[r.dept] : null;
    const off = () => { A.hide('all'); cur = []; };
    const sky = () => { if (SM() && bg) SM().weather(5, day, bg, { route: run.route, wet: false, force: wx || (bg[1] === 'night' ? 'clear' : 'sun') }); };
    async function place(b, t, dress, bgm) {
      off(); await A.fadeOut(); const sun = document.getElementById('s2sun'); if (sun) sun.className = t; bg = [b, t];
      A.setDress(dress); await A.setBg(b, t, 'cut'); if (bgm) SND.bgm(bgm); sky(); await A.fadeIn();
    }
    async function say(id, x, t) {
      if (!id || id === 'me' || !CHARS[id]) return A.say({ who: id === 'me' ? 'me' : null, text: t });
      if (!call && !cur.includes(id)) {   // 전화 · 메시지로 말할 때는 그 자리에 세우지 않는다
        if (cur.length >= 2) off(); A.show(id, cur.length ? 'right' : 'center'); if (cur.length) A.show(cur[0], 'left'); cur.push(id); }
      await A.say({ who: id, expr: x || 'smile', text: t });
    }
    async function ops(list) {
      for (const o of list || []) {
        if (o[0] === 'bg') await place(o[1], o[2], o[3], o[4]);
        else if (o[0] === 'l') await say(o[1], o[2], o[3]);
        else if (o[0] === 'wx') { wx = o[1]; sky(); }
        else if (o[0] === 'if') await ops(o[2][o[1] === 'style' ? style(r.picks) : r.picks[o[1]]]);
        else if (o[0] === 'says') for (const k of T().order) { const s = T().depts[k].say; off(); await say(s[1], s[2], s[3]); }
        else if (o[0] === 'night') {
          const n = T().night[who] || T().night.normal, s = who === 'normal' ? n.here_pal : n[(same(d, who) ? 'here' : 'away') + (love ? '_love' : '_pal')] || n.away_pal;
          await place(...NIGHT[d.city], 'casual', love ? 'love' : 'calm'); call = !same(d, who); await ops(s); call = false;
        } else if (o[0] === 'ask') {
          const c = K[await A.ask(o[1], o[2].map(x => x.t), rec && rec.mine && rec.picks[day] ? [K.indexOf(rec.picks[day])] : null)];
          if (!rec && PICK.includes(day)) { picked = c; A.toast(`<span class="ico">${STYLE[c][0]}</span><span>나의 방식 <b>${STYLE[c][1]}</b></span>`); }
          await ops(o[2][K.indexOf(c)].ops);
        }
      }
    }
    return { ops, off, say, place, get picked() { return picked; } };
  }
  const WD = d => ['월', '화', '수', '목', '금', '토', '일'][(d + 4) % 7];
  const head = (day, r, A) => A.card(`5월 ${day}일 ${WD(day)}요일`, `${icon(day)} ${titleOf(r, day)}`, day === 4 ? '부서 배치 면담' : T().depts[r.dept].name + (icon(day) === '🚄' ? ` · ${T().depts[r.dept].city} 출장 ${day === 17 ? '첫날' : '둘째 날'}` : ''), 1700);
  async function placed(p, run, d, A) {   // 희망 부서를 적은 뒤
    A.setMode(true, run.name, d.name);
    await A.say({ who: null, text: `(빈칸에 적었다. 「${d.name}」. 글씨가 생각보다 또박또박했다.)` });
    await p.ops(T().after); p.off();
    const w = T().pick[run.characterId]; if (w) await p.ops(d.lead === run.characterId ? w.same : w.away);
  }
  async function curtain(d, s, A) {   // 부서의 결말
    const e = d.ends[s]; A.fx(['confetti']); await A.card(`${d.name}의 5월`, `「${e[0]}」`, `${STYLE[s][0]} ${STYLE[s][1]}의 결말`, 2600); await A.say({ who: null, text: `(${e[1]})` }); A.fx(['confetti', 'off']);
  }
  // LOVE_V72 감상실의 다시 보기: 같은 장면을 보여 주고 아무것도 적지 않는다. rec = { dept, picks, mine(내가 실제로 고른 답인가) }
  async function again(run, day, rec, A) {
    const d = T().depts[rec.dept], p = player(run, day, A, null, rec); await head(day, rec, A);
    if (day === 4) { await p.ops(T().intro); p.off(); await placed(p, run, d, A); }
    else { await p.ops(d.days[day].ops); if (day === 27) { p.off(); await curtain(d, style(rec.picks), A); } }
    p.off(); A.setDress(null);
  }
  // 하루치를 끝까지 보여 주고 나서 적는다. 중간에 닫으면 그날은 처음부터 다시 볼 수 있다
  async function play(run, day, A, st = localStorage) {
    const r = of(st, run); if (next(r) !== day) return false;
    const p = player(run, day, A, st); await head(day, r, A);
    if (day === 4) {
      const seen = obj(A.album().dept) && A.album().dept.seen;
      await p.ops(seen ? T().intro.filter(o => o[0] === 'bg').concat(T().intro.filter(o => o[0] === 'l').slice(0, 2)) : T().intro); p.off();
      const k = await pickDept(A), d = T().depts[k]; choose(st, run, k); mark(A, m => { m.seen = 1; }); await placed(p, run, d, A);
      A.toast(`<span class="ico">📁</span><span>5월의 자리 <b>${d.name}</b> · 사수 ${CHARS[d.lead].name}</span>`);
    } else {
      const d = T().depts[r.dept]; await p.ops(d.days[day].ops); finish(st, run, day, p.picked);
      if (day === 27) {
        const s = style(r.picks), e = d.ends[s], first = !(endsOf(A.album())[r.dept] || {})[s];
        mark(A, m => { (m.ends[r.dept] = m.ends[r.dept] || {})[s] = 1; });   // 결말 제목이 떠 있을 때 닫아도 앨범에 남는다
        p.off(); await curtain(d, s, A);
        A.toast(`<span class="ico">🏢</span><span>${first ? '새 부서 결말' : '부서 결말'} <b>${e[0]}</b> · ${got(A.album())}/${total()}</span>`);
      }
    }
    p.off(); A.setDress(null); return true;
  }

  // ── 5월 화면의 한 줄 ──
  function row(st, run) {
    let r; try { r = of(st, run); } catch (e) { return '<div class="s2dept"><b>📁 부서 기록</b><span>읽을 수 없어 그대로 두었어요</span></div>'; }
    const b = behind(st, run), n = next(r), d = r.dept && T().depts[r.dept];
    if (!d) return b ? '<div class="s2dept"><b>📁 부서 배치 면담</b><span>아홉 부서 중 하나를 골라요</span><button data-act="dept">지금 하기</button></div>' : '<div class="s2dept"><b>📁 부서 배치</b><span>5월 4일에 희망 부서를 골라요</span></div>';
    const c = PICK.map(x => (r.picks[x] ? STYLE[r.picks[x]][0] : '·')).join(' ');
    const t = !n ? `결말 「${d.ends[style(r.picks)][0]}」` : b ? `밀린 이야기: ${b}일 「${titleOf(r, b)}」` : n === run.day ? '오늘 이어져요' : `다음 이야기 5월 ${n}일`;
    return `<div class="s2dept" style="--c:${CHARS[d.lead].color}"><b>📁 ${d.name}</b><em title="고른 방식: 🔎 꼼꼼 ⚡ 과감 🤝 함께">${c}</em><span>${t}</span>${b ? '<button data-act="dept">▶ 보기</button>' : !n ? '<button data-act="deptnew">↻ 다른 부서로</button>' : ''}</div>`;
  }
  const askNew = A => A.modal('<h3>↻ 다른 부서에서 다시 시작할까요?<small>이번 회차의 부서 이야기만 처음부터 다시 봐요 · 5월 진행과 점수, 앨범에 모은 결말은 그대로예요</small></h3><div class="row"><button class="btn" data-y>부서 다시 고르기</button><button class="btn sub" data-close>그만두기</button></div>', (m, done) => { m.querySelector('[data-y]').onclick = () => done(true); });
  function album(al) {
    const e = endsOf(al);
    return T().order.map(k => { const d = T().depts[k], g = e[k] || {}; return `<div class="s2gal"><div class="hd"><img src="${Game.s2.facePath(d.lead)}" alt=""><b>${d.name} ${Object.keys(g).length} / 3</b></div><div class="rows">${K.split('').map(s => (g[s] ? `<div class="en on"><span class="rb">${STYLE[s][0]} ${STYLE[s][1]}</span><b>${d.ends[s][0]}</b><p>${d.ends[s][1]}</p></div>` : `<div class="en"><span class="rb">${STYLE[s][0]} ${STYLE[s][1]}</span><b>🔒 ???</b><small>이 방식을 가장 많이 고르면 열려요</small></div>`)).join('')}</div></div>`; }).join('');
  }
  return { KEY, DAYS, PICK, STYLE, check, read, of, choose, finish, restart, style, next, today, behind, team, titleOf, icon, play, again, row, askNew, album, got, total, nightBg: (st, run) => { const r = of(st, run); return r.dept ? NIGHT[T().depts[r.dept].city] : null; } };
})();
if (typeof module === 'object' && module.exports) module.exports = LoveDept;
