const D = require('../src/chat_data.js');
const out = {};
out.bad = D.validate();
out.stats = D.stats();
/* 시나리오 은행 기준: 카테고리별 10편 이상, 트릭 40 이상, 연속 질문 ≤3, 어려움 B 없음 */
out.catOk = Object.values(out.stats.byCat).every(n => n >= 10);
out.trickOk = out.stats.trick >= 40;
/* 1000회 추첨: 정답 누락 · 중복 선택지 · 끊긴 분기 · 이길 수 없는 판 */
let miss = 0, dup = 0, broken = 0, unwin = 0; const dk = {}, sc = {}, pos = [0, 0, 0];
for (let i = 0; i < 1000; i++) {
  const r = D.rng(i * 7 + 3); const d = D.diffOf(i % 3, i % 17 === 0, r());
  const g = D.generate(i * 131 + 9, d, { recent: [] }); dk[d] = (dk[d] || 0) + 1; sc[g.S.scenarioId] = (sc[g.S.scenarioId] || 0) + 1;
  let k = 0, won = false;
  for (;;) { const o = g.order[k]; if (!o.some(x => x.isCorrect)) { miss++; break; } if (new Set(o.map(x => x.answerId)).size !== 3) dup++;
    pos[o.findIndex(x => x.isCorrect)]++;
    const j = D.judge(g.S, k, o.find(x => x.isCorrect).answerId); if (!j.ok) { unwin++; break; } if (j.last) { won = true; break; }
    if (!j.next || !g.S.dialogueNodes[k + 1]) { broken++; break; } k++; }
  for (const o of g.order[0].filter(x => !x.isCorrect)) { const j = D.judge(g.S, 0, o.answerId); if (j.ok || !j.res) unwin++; }
}
out.draw = { miss, dup, broken, unwin, dk, pos, uniq: Object.keys(sc).length };
/* 최근 반복 피하기 */
let rep = 0; const rec = [];
for (let i = 0; i < 300; i++) { const g = D.generate(i * 77 + 1, 'normal', { recent: rec.slice(-8) }); if (rec.slice(-8).includes(g.S.scenarioId)) rep++; rec.push(g.S.scenarioId); }
out.recentRepeats = rep;
out.typing = [D.typing('짧다'), D.typing('가'.repeat(40)), D.typing('가'.repeat(90))];
console.log(JSON.stringify(out, null, 1));
