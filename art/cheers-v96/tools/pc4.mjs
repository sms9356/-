// 건배 타이밍 v9.6: 직원 9명 팔(소매 색) 확인 — 직원을 바꿔 가며 '건배!' 순간을 캔버스에서 바로 뜸
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { jc: [] };
  for (const [sid, map] of [['02', 'pork'], ['07', 'gala'], ['05', 'rooftop'], ['09', 'chicken'], ['03', 'sashimi']]) { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__cheersTest = o; T.play('cheers'); T.state.practice = true; }, { map, seed: 5, staff: sid, trick: false });
    await page.waitForFunction(() => window.__toegun.cheers && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    const d = await page.evaluate(() => new Promise(res => { const f = () => { const K = window.__toegun.cheers; if (!K) return res(null); const s = K.st(); if (s.go && s.sinceGo > .15) { window.__toegun.state.ctx.pause(true); return res(document.querySelector('.chs-cv').toDataURL('image/png')); } requestAnimationFrame(f); }; f(); }));
    if (d) fs.writeFileSync(OUT + 'f_' + sid + '.png', Buffer.from(d.split(',')[1], 'base64')); r.jc.push(await page.evaluate(() => window.__toegun.cheers ? window.__toegun.cheers.st().jc : null)); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end()); r.errs = errs; return r;
}
