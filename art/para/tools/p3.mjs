// 창 포커스를 잃으면 누르던 키가 풀리는지 · 손 놓으면(입력 없음) 결과
export default async function run(page) {
  const W = (fn, t) => page.waitForFunction(fn, null, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
  await W(() => window.__toegun && window.__toegun.play, 120000);
  const P = (fn, a) => page.evaluate(fn, a), ST = () => P(() => window.__toegun.para.st());
  await P(() => { window.__paraTest = { seed: 31, diff: 'easy', map: 2, chute: 4, char: 6 }; window.__toegun.play('para'); });
  await W(() => window.__toegun.para && window.__toegun.para.st().state === 'PLAY', 30000);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(250); const a = await ST();
  await P(() => window.dispatchEvent(new Event('blur'))); await page.waitForTimeout(300); const b = await ST(); await page.keyboard.up('ArrowRight');
  return { holding: [a.x, a.vx], afterBlur: [b.x, b.vx], state: b.state };
}
