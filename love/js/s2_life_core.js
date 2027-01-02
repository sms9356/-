/* v5.4 5월 생활 기록(메신저 읽음 · 취미 · 일정). 4월 · 5월 저장과 완전히 다른 키에 회차(run.id)별로만 적는다. 관계 점수에는 영향이 없다. */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? require('./s2_life_v54.js') : root.LoveLifeV54);
  if (node) module.exports = api; else root.LoveLifeCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (L) {
  'use strict';
  const KEY = 'jr-love-v55-sidecar-v1', SCHEMA = 1;
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const idok = x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,100}$/.test(x) && !['__proto__', 'prototype', 'constructor'].includes(x);
  const fail = m => { throw new Error(m); };
  const choice = x => x === null || x === 0 || x === 1;
  function check(s) {
    if (!obj(s) || s.schema !== SCHEMA || !Number.isInteger(s.revision) || s.revision < 0 || !obj(s.runs)) fail('life_unreadable');
    for (const [id, r] of Object.entries(s.runs)) {
      const c = idok(id) && obj(r) && L.get(r.route);
      if (!c || !Array.isArray(r.read) || new Set(r.read).size !== r.read.length || !r.read.every(d => c.threads.some(t => t.day === d)) || !choice(r.hobby) || !choice(r.plan)) fail('life_unreadable');
    }
    return s;
  }
  function read(storage) {
    const raw = storage.getItem(KEY); if (raw === null) return { schema: SCHEMA, revision: 0, runs: {} };
    let s; try { s = JSON.parse(raw); } catch (e) { fail('life_unreadable'); }
    return check(s);
  }
  // 읽을 수 없는 기록 위에는 절대 쓰지 않는다(read 가 먼저 실패한다). 모르는 칸은 그대로 둔다
  function change(storage, run, fn) {
    if (!obj(run) || !idok(run.id) || !L.get(run.route)) fail('life_run');
    const s = read(storage), r = Object.hasOwn(s.runs, run.id) ? s.runs[run.id] : { route: run.route, read: [], hobby: null, plan: null };
    if (r.route !== run.route) fail('life_route');
    if (fn(r) === false) return s;
    s.runs[run.id] = r; s.revision++; check(s);
    const enc = JSON.stringify(s); storage.setItem(KEY, enc);
    if (storage.getItem(KEY) !== enc) fail('life_write');
    return s;
  }
  const open = (run, day) => Array.isArray(run.receipts) && run.receipts.some(a => a.day === day);   // 그날을 끝내야 열린다
  const mine = (s, run) => Object.hasOwn(s.runs, run.id) ? s.runs[run.id] : { route: run.route, read: [], hobby: null, plan: null };
  function markRead(storage, run, day) {
    const c = L.get(run.route); if (!c || !c.threads.some(t => t.day === day) || !open(run, day)) fail('life_locked');
    return change(storage, run, r => { if (r.read.includes(day)) return false; r.read.push(day); r.read.sort((a, b) => a - b); });
  }
  const needDay = kind => kind === 'hobby' ? L.HOBBY_DAY : kind === 'plan' ? L.PLAN_DAY : fail('life_kind');
  function choose(storage, run, kind, i) {
    const d = needDay(kind); if (!open(run, d)) fail('life_locked'); if (i !== 0 && i !== 1) fail('life_choice');
    return change(storage, run, r => { if (r[kind] !== null) fail('life_already'); r[kind] = i; });
  }
  // 화면에 보여 줄 상태 한 벌
  function view(storage, run) {
    const c = L.get(run.route); if (!c) fail('life_run');
    const r = mine(read(storage), run), act = k => ({ ...c[k], day: needDay(k), open: open(run, needDay(k)), choice: r[k] });
    const threads = c.threads.map(t => ({ ...t, open: open(run, t.day), read: r.read.includes(t.day) }));
    return { threads, notes: c.notes.map(n => ({ ...n, open: open(run, n.day) })), hobby: act('hobby'), plan: act('plan'), unread: threads.filter(t => t.open && !t.read).length };
  }
  const unlockedOn = (route, day) => { const c = L.get(route); if (!c) return []; return [c.threads.some(t => t.day === day) && 'chat', c.notes.some(n => n.day === day) && 'note', day === L.HOBBY_DAY && 'hobby', day === L.PLAN_DAY && 'plan'].filter(Boolean); };
  // patch: 6월(s2_june_core.js)이 같은 회차 칸에 june 을 적을 때 쓴다 — 검사 · 손상 보존 · 쓰기 확인을 똑같이 거친다
  return Object.freeze({ KEY, read, view, markRead, choose, unlockedOn, check, patch: change });
});
