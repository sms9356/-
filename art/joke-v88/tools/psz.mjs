// 리마스터한 업무들이 실제 페이지에서 무대 크기로 보이는지(루트 · 캔버스 실제 크기, 가운데 맨 위 요소) + 아재개그 페이지 스크린샷
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const ids = ['joke', 'sneak', 'chase', 'stroke', 'key', 'slice', 'trace', 'fish', 'tamb', 'count', 'lights', 'sprint', 'final', 'para', 'chat', 'stairs', 'photo', 'files', 'captcha'];
  const out = [];
  for (const id of ids) {
    const r = await page.evaluate(async id => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 200)); T.state.practice = true; T.play(id); T.state.practice = true;
      for (let i = 0; i < 200 && !(T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 300));
      const st = document.querySelector('.stage.in') || document.querySelector('.stage'); if (!st) return { id, stage: null }; const q = st.getBoundingClientRect();
      const cv = [...st.querySelectorAll('canvas')].map(c => c.getBoundingClientRect()).sort((a, b) => b.width * b.height - a.width * a.height)[0];
      const top = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      return { id, stage: [q.width, q.height].map(Math.round), canvas: cv ? [cv.width, cv.height].map(Math.round) : null, top: top && (typeof top.className === 'string' ? top.className : top.tagName).slice(0, 30) }; }, id);
    out.push(r);
    if (id === 'joke') { await page.waitForTimeout(500); await page.screenshot({ path: OUT + 'pjw_fixed.png' }); }
  }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  return { out, errs };
}
