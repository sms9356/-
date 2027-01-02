/* v5.5 6월 시즌 진행 · 저장. 5월을 완주한 회차(run.id)에서만, 그 회차의 경로로 이어진다.
   저장은 v5.4 와 같은 키의 runs[run.id].june 한 칸뿐: { v, day, receipts:[{day, sceneId, choice}] }. 점수 · 추억은 기록에서 다시 계산한다.
   4월 · 5월 저장은 읽지도 쓰지도 않는다(5월 회차는 화면이 넘겨준다). */
(function (root, factory) {
  const node = typeof module === 'object' && module.exports;
  const api = factory(node ? require('./s2_june_v55.js') : root.LoveJuneV55, node ? require('./s2_life_core.js') : root.LoveLifeCore);
  if (node) module.exports = api; else root.LoveJuneCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (J, K) {
  'use strict';
  const V = 1, DAYS = J.DAYS, START = Object.freeze({ work: 35, relation: 35, life: 45 }), STAT = ['work', 'relation', 'life'];
  const fail = m => { throw new Error(m); };
  const obj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const clamp = n => Math.max(0, Math.min(100, n));
  function add(st, e) { const o = {}; STAT.forEach((k, i) => { o[k] = clamp(st[k] + e[i]); }); return o; }
  // 기록 한 칸 검사. 하나라도 어긋나면 고치지 않고 멈춘다(원본 보존)
  function valid(route, j) {
    if (!obj(j) || j.v !== V || !Number.isInteger(j.day) || j.day < 1 || j.day > DAYS + 1 || !Array.isArray(j.receipts) || j.receipts.length !== j.day - 1) fail('june_unreadable');
    j.receipts.forEach((r, i) => { const s = J.scene(route, i + 1); if (!obj(r) || r.day !== i + 1 || !s || r.sceneId !== s.id || (r.choice !== 0 && r.choice !== 1)) fail('june_unreadable'); });
    return j;
  }
  const canOpen = run => obj(run) && run.phase === 'finished' && J.routes().includes(run.route);
  function raw(storage, run) {
    const s = K.read(storage), r = Object.hasOwn(s.runs, run.id) ? s.runs[run.id] : null;
    if (r && r.route !== run.route) fail('june_route');
    return r && r.june !== undefined ? valid(run.route, r.june) : null;
  }
  // 화면에 보여 줄 상태. 시작 전이면 null
  function view(storage, run) {
    if (!canOpen(run)) fail('june_locked');
    const j = raw(storage, run); if (!j) return null;
    let stats = { ...START };
    const log = j.receipts.map(r => { const s = J.scene(run.route, r.day), c = s.choices[r.choice]; stats = add(stats, c.effect); return { day: r.day, scene: s, choice: r.choice, memory: c.memory }; });
    return { day: j.day, finished: j.day > DAYS, stats, log };
  }
  function begin(storage, run) {
    if (!canOpen(run)) fail('june_locked');
    raw(storage, run);
    K.patch(storage, run, r => { if (r.june !== undefined) return false; r.june = { v: V, day: 1, receipts: [] }; });   // 이미 시작했으면 그대로 이어 간다
    return view(storage, run);
  }
  // 하루 확정. 저장된 날짜와 화면의 날짜가 다르면(두 번 누름 · 다른 탭) 쓰지 않는다
  function commit(storage, run, day, choice) {
    if (!canOpen(run)) fail('june_locked');
    if (choice !== 0 && choice !== 1) fail('june_choice');
    const j = raw(storage, run); if (!j) fail('june_not_started');
    if (j.day !== day || day > DAYS) fail('june_stale');
    K.patch(storage, run, r => { valid(run.route, r.june); if (r.june.day !== day) fail('june_stale'); r.june.receipts.push({ day, sceneId: J.scene(run.route, day).id, choice }); r.june.day++; valid(run.route, r.june); });
    return view(storage, run);
  }
  // 어느 쪽에 마음을 더 썼는지. 성공 · 실패를 가르지 않는다
  function lean(stats) { const up = STAT.map(k => [k, stats[k] - START[k]]).sort((a, b) => b[1] - a[1]); return up[0][1] - up[1][1] < 4 ? 'even' : up[0][0]; }
  // 휴대폰 · 6월 기록 백업(같은 키 한 벌). 복원은 동의가 있어야 하고, 읽을 수 없는 파일은 쓰지 않는다
  const all = s => { K.check(s); for (const r of Object.values(s.runs)) if (r.june !== undefined) valid(r.route, r.june); return s; };
  const exportBackup = storage => JSON.stringify(all(K.read(storage)), null, 2);
  function importBackup(storage, text, accepted) {
    if (accepted !== true) fail('confirmation_required');
    let s; try { s = JSON.parse(text); } catch (e) { fail('backup_unreadable'); }
    all(s); const enc = JSON.stringify(s); storage.setItem(K.KEY, enc); if (storage.getItem(K.KEY) !== enc) fail('life_write'); return s;
  }
  return Object.freeze({ DAYS, START, canOpen, view, begin, commit, lean, exportBackup, importBackup });
});
