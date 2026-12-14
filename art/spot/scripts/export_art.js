// art/spot 내보내기: 캐릭터 폴더별 분장 시트(걷기 4방향×8 · 대기 4 · 동작 8 · 초상) · NPC 시트 · 데이터 JSON
const P = require('./spot_paint.js'), D = require('./spot_data.js'), { sheet, writePNG } = require('./png.js'), fs = require('fs'), path = require('path');
const OUT = process.argv[2] || 'export', W = P.W, H = P.H; let files = 0;
const mk = d => fs.mkdirSync(d, { recursive: true });
const ACTS = ['phone', 'doc', 'coffee', 'talk', 'surprised', 'found', 'wrong', 'happy'];
function costumeSheets(dir, p) {
  const L = D.spotLook(p); mk(dir);
  const walk = []; for (const d of ['F', 'B', 'L', 'R']) for (let k = 0; k < 8; k++) walk.push(P.paint(L, { dir: d, walk: k }));
  sheet(path.join(dir, 'walk_4dir_8f.png'), walk, 8, W, H, 1, [0, 0, 0, 0], 0);
  const idle = []; for (let k = 0; k < 4; k++) idle.push(P.paint(L, { dir: 'F', walk: -1, pose: 'idle', t: k, blink: k === 3 }));
  sheet(path.join(dir, 'idle_4f.png'), idle, 4, W, H, 1, [0, 0, 0, 0], 0);
  sheet(path.join(dir, 'actions.png'), ACTS.map(a => P.paint(L, { dir: 'F', walk: -1, pose: a, t: a === 'found' ? 4 : 1 })), 8, W, H, 1, [0, 0, 0, 0], 0);
  writePNG(path.join(dir, 'portrait.png'), W, H, P.paint(L, { dir: 'F', walk: -1, pose: 'idle', t: 0 }));
  files += 4;
}
const chars = [], costumes = [];
D.SPOT_CHARACTERS.forEach((C, ci) => {
  chars.push({ id: C.id, name: C.name, referenceIndex: C.referenceIndex, folder: C.folder, boss: !!C.boss, hair: C.hair.word, eyes: C.eyeWord });
  const prev = [];
  C.costumes.forEach((cs, k) => { const p = D.spotStaff(ci, k), dir = path.join(OUT, 'characters', C.folder, 'COSTUME_' + String(k + 1).padStart(2, '0'));
    costumeSheets(dir, p); prev.push(P.paint(D.spotLook(p), { dir: 'F', walk: -1 }));
    costumes.push({ id: p.costumeId, character: C.id, name: cs[0], traits: Object.values(D.spotTraits(p)).map(t => t.word) }); });
  sheet(path.join(OUT, 'characters', C.folder, 'costumes_all.png'), prev, 10, W, H, 2, [236, 230, 218, 255], 2); files++;
});
const r = D.spotRng(1), npcs = [], nt = [];
D.SPOT_NPCS.forEach((N, i) => { const p = D.spotNpc(r, i, false); costumeSheets(path.join(OUT, 'npc', N[0]), p); nt.push(P.paint(D.spotLook(p), { dir: 'F', walk: -1 })); npcs.push({ id: N[0], role: N[1], sex: N[2], hair: N[3].word, traits: Object.values(D.spotTraits(p)).map(t => t.word) }); });
sheet(path.join(OUT, 'npc', 'npc_all.png'), nt, 10, W, H, 2, [236, 230, 218, 255], 2); files++;
mk(path.join(OUT, 'data'));
const J = (n, o) => { fs.writeFileSync(path.join(OUT, 'data', n), JSON.stringify(o, null, 1)); files++; };
J('characters.json', chars); J('costumes.json', costumes); J('npc.json', npcs); J('spot-config.json', D.SPOT_CONFIG);
J('traits.json', { colors: Object.fromEntries(Object.entries(D.SPOT_COLORS).map(([k, v]) => [k, { name: v[0], hex: v[1] }])) });
const bg = {}; for (const n of ['lobby', 'office', 'cafeteria', 'breakroom', 'parking', 'plaza', 'workshop', 'christmas']) bg[n] = JSON.parse(fs.readFileSync('render/sp_bg_' + n + '.json', 'utf8')); J('backgrounds.json', bg);
console.log('files', files, 'costumes', costumes.length, 'npcs', npcs.length);
