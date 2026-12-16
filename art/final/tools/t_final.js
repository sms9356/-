const D = require('../src/final_data.js');
const out = { scn: D.SCN.length, traps: D.TRAP_N, cats: D.CATS.length, lines: 0 };
for (const k in D.LINES) { const v = D.LINES[k]; out.lines += Array.isArray(v) ? v.length : Object.values(v).flat().length; }
// 문장 검사
const bad = [], lenHist = {};
for (const s of D.SCN) {
  const t = s.toks.map(x => x.text); if (new Set(t).size !== t.length) bad.push(['dupTok', s.id]);
  if (s.toks[0].tight) bad.push(['tightFirst', s.id]);
  if (t.some(x => !x || /\s/.test(x))) bad.push(['space', s.id]);
  
  lenHist[s.toks.length] = (lenHist[s.toks.length] || 0) + 1;
}
const texts = D.SCN.map(s => D.textOf(s.toks)); if (new Set(texts).size !== texts.length) bad.push(['dupSentence']);
out.lenHist = lenHist; out.badScn = bad;
// 1000 × 난이도 × 트릭
const stat = {}, fails = [], trickN = {}, catN = {}, patN = {}; let simN = 0;
for (const dk of ['easy', 'normal', 'hard']) {
  stat[dk] = { n: 0, null: 0, tries: 0, minTok: 99, maxTok: 0, fakes: {} };
  for (let i = 0; i < 4000; i++) {
    const G = D.generate(i * 7919 + 13, dk); const st = stat[dk]; st.n++;
    if (!G) { st.null++; continue; } st.tries = Math.max(st.tries, G.tries);
    trickN[G.trick] = (trickN[G.trick] || 0) + 1; catN[G.cat] = (catN[G.cat] || 0) + 1; patN[G.pattern] = (patN[G.pattern] || 0) + 1;
    st.minTok = Math.min(st.minTok, G.answer.length); st.maxTok = Math.max(st.maxTok, G.answer.length); st.fakes[G.fakes.length] = (st.fakes[G.fakes.length] || 0) + 1;
    const b = G.buttons; if (b.length !== 15) fails.push([dk, i, 'len']);
    if (new Set(b.map(x => x.text)).size !== 15) fails.push([dk, i, 'dupText']);
    if (new Set(b.map(x => x.id)).size !== 15) fails.push([dk, i, 'dupId']);
    for (const id of G.answer) if (!b.find(x => x.id === id)) fails.push([dk, i, 'missing']);
    if (D.composed(G, G.answer) !== G.sentence) fails.push([dk, i, 'compose', D.composed(G, G.answer), G.sentence]);
    // 정답 순서로 누르면 완료
    let ok = true; G.answer.forEach((id, k) => { const r = D.press(G, k, id); if (!r.ok || r.done !== (k === G.answer.length - 1)) ok = false; }); if (!ok) fails.push([dk, i, 'press']);
    // 함정은 실패
    for (const t of b) if (!t.correct && D.press(G, 0, t.id).ok) fails.push([dk, i, 'trapOk']);
    if (b.filter(t => !t.correct).some(t => ['time', 'commute', 'finish', 'honor', 'josa'].includes(t.kind))) simN++;
    // 경로
    const P = G.path; if (P[P.length - 1][0] < 30) fails.push([dk, i, 'pathShort', P[P.length - 1][0]]);
    const L = D.LANE, sp = D.DIFF[dk].speed;
    for (let k = 1; k < P.length; k++) { const [t0, x0, y0] = P[k - 1], [t1, x1, y1] = P[k], d = Math.hypot(x1 - x0, y1 - y0), dt = t1 - t0;
      if (x1 < L.x0 - .01 || x1 > L.x1 + .01 || y1 < L.y0 - .01 || y1 > L.y1 + .01) { fails.push([dk, i, 'oob']); break; }
      if (d > .01) { const v = d / dt; if (v < sp[0] - .5 || v > sp[1] + .5) { fails.push([dk, i, 'speed', G.pattern, v | 0]); break; } }
      else if (dt > .81) { fails.push([dk, i, 'longStop', dt]); break; } }
  }
}
out.stat = stat; out.trick = trickN; out.cat = catN; out.pat = patN; out.simGames = simN; out.fails = fails.slice(0, 12); out.failN = fails.length;
// 예시
out.ex = ['easy', 'normal', 'hard'].map(dk => { const G = D.generate(4242, dk); return { dk, trick: G.trick, s: G.sentence, btn: G.buttons.map(b => b.text + (b.correct ? '' : '·' + b.kind)).join(' / '), fakes: G.fakes.map(f => f.text), pat: G.pattern }; });
out.josa = ['오늘은', '업무는', '서류는', '주말에는', '일이', '지부장님도'].map(w => [w, D.JOSA(w)]);
console.log(JSON.stringify(out, null, 1));
