const F = require('../src/files_data.js');
const res = {}; let bad = 0;
for (const mode of ['A', 'B', 'C', 'D', 'E']) for (const dk of ['easy', 'normal', 'hard']) {
  const st = { n: 0, fail: 0, tries: 0, files: [], ansFolder: [0, 0, 0], ansFinal: 0, ansFirstRow: 0, gapTop: [], trapYest: 0, err: {} };
  for (let s = 1; s <= 1000; s++) {
    const g = F.generate(s * 7919 + 13, dk, mode); st.n++;
    if (!g) { st.fail++; continue; }
    st.tries += g.tries; const e = F.verify(g); if (e.length) { bad++; e.forEach(x => st.err[x] = (st.err[x] || 0) + 1); }
    st.files.push(g.files.length);
    const a = g.files.find(f => f.id === g.correctFileId), fi = g.folders.findIndex(f => f.id === a.folderId); st.ansFolder[fi]++;
    if (/최종|FINAL|확정/.test(a.fileName)) st.ansFinal++;
    if (g.folders[fi].fileIds[0] === a.id) st.ansFirstRow++;
    if (mode === 'A') { const t = g.files.map(f => f.modifiedAt).sort((x, y) => y - x); st.gapTop.push((t[0] - t[1]) / 60000);
      const hm = ts => new Date(ts).getHours() * 60 + new Date(ts).getMinutes(); if (g.files.some(f => F.dayIndex(f.modifiedAt) < 0 && hm(f.modifiedAt) > hm(a.modifiedAt))) st.trapYest++; }
  }
  const avg = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : null;
  res[mode + '_' + dk] = { fail: st.fail, avgTries: +(st.tries / st.n).toFixed(2), files: [Math.min(...st.files), Math.max(...st.files), avg(st.files)], ansFolder: st.ansFolder, ansFinal: st.ansFinal, ansFirstRow: st.ansFirstRow, gapTop: st.gapTop.length ? [Math.min(...st.gapTop), Math.max(...st.gapTop), avg(st.gapTop)] : null, trapYest: st.trapYest, err: st.err };
}
console.log(JSON.stringify(res, null, 0).replace(/\},"/g, '},\n"')); console.log('bad', bad);
const g = F.generate(42, 'normal', 'A'); for (const fo of g.folders) { console.log('#', fo.name); for (const id of fo.fileIds) { const f = g.files.find(x => x.id === id); console.log(' ', f.fileName.padEnd(28), F.fmtWhen(f.modifiedAt).padEnd(16), F.fmtSize(f.sizeBytes).padStart(8), f.fileType, id === g.correctFileId ? '◀ 정답' : ''); } }
