// 대리 서명 v8.2 — 서류 5종: 실제 마우스로 끝까지 그려 성공, 펜 떼기 · 선 벗어나기 · 고리 건너뛰기 실패 문구, 시작점 밖 누르기 무시, 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const start = async o => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__traceLast = null; window.__traceTest = o; T.play('trace'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.trace && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const pts = await page.evaluate(() => window.__toegun.trace.pts()), b = await page.evaluate(() => { const r = document.querySelector('.tr-cv').getBoundingClientRect(); return [r.left, r.top, r.width / 852, r.height / 548]; });
    return { pts, P: ([x, y]) => [b[0] + x * b[2], b[1] + y * b[3]] }; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.tr-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const ST = () => page.evaluate(() => window.__toegun.trace ? window.__toegun.trace.st() : null);
  const r = {};
  /* 선 벗어나기: 60번째 점에서 길과 직각으로 50px */
  { const { pts, P } = await start({ map: 4, staff: '08', seed: 9 }); await page.mouse.move(...P(pts[0])); await page.mouse.down(); for (let i = 2; i < 60; i += 2) await page.mouse.move(...P(pts[i]));
    const a = pts[60], dx = pts[61][0] - pts[59][0], dy = pts[61][1] - pts[59][1], l = Math.hypot(dx, dy); for (let k = 1; k <= 10; k++) await page.mouse.move(...P([a[0] - dy / l * k * 5, a[1] + dx / l * k * 5])); await page.waitForTimeout(60); await grab('tr_off'); await page.mouse.up();
    await page.waitForFunction(() => window.__why, null, { timeout: 5000 }).catch(() => {}); r.off = { why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__traceLast) }; }
  r.errs = errs; return r;
}
