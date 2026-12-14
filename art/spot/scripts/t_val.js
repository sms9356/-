// 1,000 시드 × (일반 · 완화) 라운드 생성 검증
const D = require('./spot_data.js'), fs = require('fs');
const rooms = ['lobby', 'office', 'cafeteria', 'breakroom', 'parking', 'plaza', 'workshop', 'christmas'].filter(n => fs.existsSync('render/sp_bg_' + n + '.json'));
const walks = rooms.map(n => JSON.parse(fs.readFileSync('render/sp_bg_' + n + '.json', 'utf8')).walk);
const S = { games: 0, rounds: 0, both: 0, consecBoss: 0, consecSame: 0, multi: 0, sigDup: 0, place: 0, face: 0, card: 0, crowd: 0, bossCos: new Set(), staffSeen: new Set(), clueN: {}, nearOk: 0, nearTot: 0, bossRounds: 0, empRounds: 0, slots: {}, words: new Set(), emptyWord: 0 };
for (const relax of [false, true]) for (let seed = 1; seed <= 1000; seed++) {
  const r = D.spotRng(seed * 7919 + (relax ? 3 : 0)), plan = D.spotPlan(r, relax, 'mixed'); S.games++;
  const ms = plan.map(p => p.mode); if (ms.includes('FIND_BOSS') && ms.includes('FIND_EMPLOYEE')) S.both++;
  plan.forEach((p, i) => { if (i && p.mode === 'FIND_BOSS' && plan[i - 1].mode === 'FIND_BOSS') S.consecBoss++; if (i && p.ci === plan[i - 1].ci) S.consecSame++; });
  plan.forEach((p, i) => {
    const R = D.spotRound(r, p, relax); S.rounds++; p.mode === 'FIND_BOSS' ? S.bossRounds++ : S.empRounds++;
    if (p.mode === 'FIND_BOSS') { S.bossCos.add(p.cos); if (p.ci !== 0) S.multi += 1000; } else S.staffSeen.add(p.ci);
    if (R.people.length !== p.crowd) S.crowd++;
    const m = R.people.filter(q => D.spotMatch(q, R.clues)); if (m.length !== 1 || !m[0].target) S.multi++;
    const tsig = D.spotSig(R.target); if (R.people.some(q => q !== R.target && D.spotSig(q) === tsig)) S.sigDup++;
    S.clueN[R.clues.length] = (S.clueN[R.clues.length] || 0) + 1;
    for (const c of R.clues) { S.slots[c.slot.split(':')[0]] = (S.slots[c.slot.split(':')[0]] || 0) + 1; S.words.add(c.word); if (!c.word) S.emptyWord++; }
    for (const q of R.people) if (q.near) { S.nearTot++; const miss = R.clues.filter(c => !D.spotMatch(q, [c])).length; if (miss >= 1) S.nearOk++; }
    const w = walks[(seed + i) % walks.length];
    let ok = false; for (let t = 0; t < 6 && !ok; t++) ok = D.spotPlace(r, R.people, w);
    if (!ok) { S.place++; return; }
    if (!D.spotFaceClear(R.people, R.target)) S.face++;
    if (R.target.x > 640 || R.target.x < 0 || R.target.y - 70 < 40) S.card++;
  });
}
S.bossCos = S.bossCos.size; S.staffSeen = S.staffSeen.size; S.words = S.words.size;
console.log(JSON.stringify(S, null, 0));
