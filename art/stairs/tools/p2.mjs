// 직원 9명 그림 · 시간 초과 · 셔플 백
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v53/q2_';
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a), ST = () => P(() => window.__toegun.stairs && window.__toegun.stairs.st());
  const start = async t => { await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(350); await P(t => { window.__stairsTest = t; window.__toegun.play('stairs'); }, t); return W(page, () => window.__toegun.stairs && window.__toegun.stairs.st().pre === 0, null, 30000); };
  const out = { errs, chars: [], bag: [] };
  for (let ch = 0; ch < 9; ch++) {
    await start({ seed: 70 + ch, diff: 'normal', map: ch % 5, char: ch });
    const d = await P(() => window.__toegun.stairs.dirs());
    for (let i = 0; i < 3; i++) { await P(x => window.__toegun.stairs.press(x, 'test'), d[i]); await page.waitForTimeout(160); }
    await P(x => window.__toegun.stairs.press(x, 'test'), d[3]); await page.waitForTimeout(60);   // 공중 동작
    const v = await P(() => window.__toegun.stairs.view()); const s = await ST();
    const pb = await (await page.$('.sr-play')).boundingBox();
    await page.screenshot({ path: Q + 'char_' + ch + '.png', clip: { x: pb.x + pb.width * (v.char.x - 70) / 600, y: pb.y + pb.height * (v.char.y - 100) / 414, width: pb.width * 140 / 600, height: pb.height * 130 / 414 } });
    out.chars.push({ ch, name: s.char, id: s.charId, idx: s.idx, paints: s.paints });
  }
  // 시간 초과(아무것도 안 누름) → 공통 실패 처리
  await start({ seed: 9, diff: 'normal', map: 0, char: 2 });
  const lim = (await ST()).limit; const t0 = Date.now();
  out.timeout = { lim, ended: await W(page, () => !window.__toegun.stairs, null, lim + 8000), sec: (Date.now() - t0) / 1000 };
  await page.waitForTimeout(400); out.timeout.text = await P(() => { const f = document.querySelector('#fail'); return f && !f.hidden ? f.innerText.slice(0, 160) : null; });
  // 셔플 백(테스트 지정 없음)
  await P(() => { delete window.__stairsTest; });
  for (let k = 0; k < 10; k++) { await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(300); await P(() => window.__toegun.play('stairs')); await W(page, () => window.__toegun.stairs, null, 20000); const s = await ST(); out.bag.push([s.map, s.charId, s.dk]); }
  const rep = out.bag.filter((b, i) => i && (b[0] === out.bag[i - 1][0] || b[1] === out.bag[i - 1][1])).length; out.bagRepeat = rep;
  return out;
}
