// 전화 20통 배분 검사: 길이 20 · 좋은 10/나쁜 10 · 같은 사람 연달아 없음 (2만 판)
const fs = require('fs'), src = fs.readFileSync(__dirname + '/ring_game.js', 'utf8');
const line = k => src.split('\n').find(l => l.trim().startsWith('const ' + k + ' = '));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const GOOD = eval(line('GOOD').trim().replace(/^const GOOD = /, '').replace(/;$/, '')), BAD = eval(line('BAD').trim().replace(/^const BAD = /, '').replace(/;$/, ''));
const body = src.slice(src.indexOf('    const deal ='), src.indexOf('    if (T && T.first)'));
const make = new Function('GOOD', 'BAD', 'shuffle', 'need', body + '\nreturn calls;');
let wrong = 0, adj = 0, mx = 0, firstOk = 0;
for (let r = 0; r < 20000; r++) {
  const calls = make(GOOD, BAD, shuffle, 20);
  if (calls.length !== 20 || calls.filter(q => q.good).length !== 10) wrong++;
  for (let k = 1; k < calls.length; k++) if (calls[k].n === calls[k - 1].n) adj++;
  const m = {}; calls.forEach(q => m[q.n] = (m[q.n] || 0) + 1); mx = Math.max(mx, ...Object.values(m));
}
console.log(JSON.stringify({ games: 20000, wrongSize: wrong, adjacentSame: adj, maxRepeat: mx, good: GOOD.length, bad: BAD.length }));
