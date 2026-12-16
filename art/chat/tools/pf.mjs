// 프레임 비교: chat(배경 5종) vs files(같은 3D 모니터 화면) — 각 5초
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const W = (fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, null, 120000);
  const P = (fn, a) => page.evaluate(fn, a);
  const meas = () => P(() => new Promise(res => { const a = []; let last = performance.now(); const t0 = last; (function f() { const t = performance.now(); a.push(t - last); last = t; if (t - t0 < 5000) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ n: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); } })(); }));
  const out = {};
  for (const bg of ['rain', 'night', 'sunset']) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(bg => { window.__chatTest = { id: 'W03', bg }; window.__toegun.play('chat'); }, bg);
    await W(() => window.__toegun.chat && window.__toegun.chat.st().state === 'PLAYING', null, 30000);
    await P(() => window.__toegun.state.ctx.pause(true));
    out['chat_' + bg] = await meas();
  }
  await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
  await P(() => { window.__filesTest = null; window.__toegun.play('files'); });
  await W(() => window.__toegun.files && window.__toegun.files.st().state === 'PLAYING', null, 30000);
  await P(() => window.__toegun.state.ctx.pause(true));
  out.files = await meas();
  return out;
}
