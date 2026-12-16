// 낙하산 퇴근 작전 v7.3 — 실제 입력 확인: 키(← → A D · 양쪽 동시 = 멈춤) · 아래 버튼 누르고 있기 · 화면 오른쪽 누르고 있기 · 창 포커스 잃으면 멈춤
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400)));
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a), ST = () => P(() => window.__toegun.para.st());
  await P(() => { window.__paraTest = { seed: 21, diff: 'easy', map: 0, chute: 1, char: 5 }; window.__toegun.play('para'); });
  await W(page, () => window.__toegun.para && window.__toegun.para.st().state === 'PLAY', null, 30000);
  const out = { errs, steps: [] }; const rec = async n => { const s = await ST(); out.steps.push([n, s.x, s.vx, s.state, s.t]); };
  await rec('start');
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(350); await rec('left 350ms'); await page.keyboard.up('ArrowLeft');
  await page.waitForTimeout(250); await rec('released 250ms');
  await page.keyboard.down('KeyD'); await page.waitForTimeout(350); await rec('D 350ms');
  await page.keyboard.down('KeyA'); await page.waitForTimeout(300); await rec('D+A 300ms');
  await page.keyboard.up('KeyA'); await page.keyboard.up('KeyD'); await page.waitForTimeout(200);
  const bR = await page.$('.pc-btn:last-of-type'), bb = await (await page.$$('.pc-btn'))[1].boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down(); await page.waitForTimeout(350); await rec('btnR hold 350ms');
  out.btnOn = await P(() => document.querySelectorAll('.pc-btn.on').length); await page.mouse.up(); await page.waitForTimeout(250); await rec('btnR released');
  const pl = await (await page.$('.pc-play')).boundingBox();
  await page.mouse.move(pl.x + pl.width * .2, pl.y + pl.height * .5); await page.mouse.down(); await page.waitForTimeout(350); await rec('play left half hold');
  out.halfOn = await P(() => document.querySelectorAll('.pc-half.on').length); await page.mouse.up(); await page.waitForTimeout(200); await rec('play released');
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(200); await P(() => window.dispatchEvent(new Event('blur'))); await page.waitForTimeout(250); await rec('after blur'); await page.keyboard.up('ArrowRight');
  out.cov = (await ST()).cov; out.face = (await ST()).face;
  await W(page, () => !window.__toegun.para || window.__toegun.para.st().state !== 'PLAY', null, 30000);
  out.end = await P(() => window.__toegun.para ? window.__toegun.para.st().state : window.__paraLast && window.__paraLast.state);
  return out;
}
