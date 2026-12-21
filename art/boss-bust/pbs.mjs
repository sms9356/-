// 지부장 상반신 합성 확인: 다섯 업무에서 실제 페이지 화면(무대 부분) 캡처
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const go = (id, k, o) => page.evaluate(([id, k, o]) => { const T = window.__toegun; T.end && T.end(); if (k) window[k] = o; T.state.practice = true; T.play(id); T.state.practice = true; }, [id, k, o]);
  const ready = () => page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
  const shot = async n => { const r = await page.evaluate(() => { const s = document.querySelector('.stage.in') || document.querySelector('.stage'); const q = s.getBoundingClientRect(); return { x: q.left, y: q.top, width: q.width, height: q.height }; }); await page.screenshot({ path: OUT + 'bs_' + n + '.png', clip: r }); return [Math.round(r.width), Math.round(r.height)]; };
  const out = {};
  await go('sneak', '__sneakTest', { map: 'sunset', staff: '03', seed: 5 }); await ready(); await page.waitForTimeout(600); out.sneak = await shot('sneak');
  await page.waitForFunction(() => window.__toegun.sneak.st().state === 'look', null, { timeout: 10000 }); await page.waitForTimeout(200); await shot('sneak_look');
  await go('joke', '__jokeTest', { map: 'party', staff: '08', seed: 5 }); await ready(); await page.waitForTimeout(800); out.joke = await shot('joke');
  await go('joke', '__jokeTest', { map: 'meeting', staff: '04', seed: 6 }); await ready(); await page.waitForTimeout(1300); await shot('joke2');
  await go('mole', '__moleTest', { map: 'morning', seed: 4 }); await ready(); await page.waitForFunction(() => window.__toegun.mole.st().holes.filter(h => h.kind === 'boss' && h.age > .12).length >= 1, null, { timeout: 10000 }); await page.waitForTimeout(80); out.mole = await shot('mole');
  await go('tamb', '__tambTest', { map: 0, staff: '03' }); await ready(); await page.waitForTimeout(1500); out.tamb = await shot('tamb');
  await go('chase', '__chaseTest', { map: 'sunset', staff: '03' }); await ready(); await page.waitForTimeout(1500); out.chase = await shot('chase');
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  return { out, errs };
}
