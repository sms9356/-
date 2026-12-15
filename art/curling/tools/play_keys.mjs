/* 실제 키로 한 판: 방향 키 → 스페이스 누르고 있기(목표 힘까지) → 떼기. CU_P='{"map":..,"target":..,"dir":0..2,"pw":"aim"|number,"shots":[..]}' */
export default async function run(page) {
  await page.setViewportSize({ width: 1704, height: 1096 });
  await page.waitForFunction(() => window.__toegun && window.THREE, null, { timeout: 30000 });
  const P = JSON.parse(process.env.CU_P), res = { shots: [] };
  await page.evaluate(t => { window.__curlingTest = t; window.__toegun.play('curling'); }, P.t);
  await page.waitForFunction(() => window.__toegun.curling, null, { timeout: 15000 });
  await page.waitForTimeout(1500);
  const info = await page.evaluate(() => window.__toegun.curling.info()); res.map = info.map; res.target = info.target; res.zones = info.zones; res.charge = info.charge; res.obs = info.obs.map(o => o.type);
  const box = await page.evaluate(() => { const r = document.querySelector('.stage').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; });
  const shotPic = async n => { if (P.pic) await page.screenshot({ path: P.pic + n + '.png', clip: { x: box[0], y: box[1], width: box[2], height: box[3] } }); };
  for (const [i, s] of P.shots.entries()) {
    await page.waitForFunction(() => { const q = window.__toegun.curling; return q && q.info().state === 'aim'; }, null, { timeout: 8000 }).catch(() => {});
    const key = ['ArrowLeft', 'ArrowUp', 'ArrowRight'][s.dir === 'T' ? info.target : s.dir];
    await page.keyboard.press(key); await page.waitForTimeout(300);
    const pw = s.pw === 'aim' ? info.zones.aim : s.pw === 'lo' ? info.zones.lo - .03 : s.pw === 'hi' ? Math.min(1, info.zones.red + .04) : s.pw;
    const ms = Math.round(pw * info.charge * 1000 / (info.speed || 1));
    await page.keyboard.down('Space');
    if (s.mid) { await page.waitForTimeout(Math.round(ms * .8)); await shotPic(i + 'c'); await page.waitForTimeout(ms - Math.round(ms * .8)); } else await page.waitForTimeout(ms);
    await page.keyboard.up('Space');
    if (s.mid) { await page.waitForTimeout(650); await shotPic(i + 'm'); }
    await page.waitForFunction(() => { const q = window.__toegun.curling; return !q || ['result', 'align', 'done', 'recover'].includes(q.info().state); }, null, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(s.mid ? 500 : 200);
    const q = await page.evaluate(() => window.__toegun.curling && window.__toegun.curling.info());
    if (s.mid) await shotPic(i + 'r');
    res.shots.push({ want: +pw.toFixed(3), ms, got: q && q.last, state: q && q.state, tries: q && q.tries, pos: q && q.chairPos });
  }
  await page.waitForTimeout(1600);
  res.end = await page.evaluate(() => ({ idx: window.__toegun.state.idx, hook: !!window.__toegun.curling, txt: (document.querySelector('.banner, #banner, .result') || {}).innerText || '' }));
  return res;
}
