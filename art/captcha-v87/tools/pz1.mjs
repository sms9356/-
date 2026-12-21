// 보안 인증 퍼즐(D) 점검: 구멍이 사진 안에 보이는지, 조각이 조각 칸 밖으로 잘리는지
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 600000 });
  const sets = (process.env.PZ_SETS || '3,5,9,11,15').split(',').map(Number), out = [];
  for (const si of sets) {
    await page.evaluate(si => { const T = window.__toegun; T.end && T.end(); window.__captchaTest = { types: ['D', 'A', 'B'], diffs: [2, 0, 0], sets: { D: si } }; T.play('captcha'); T.state.practice = true; }, si);
    await page.waitForFunction(() => document.querySelectorAll('.cp-pc').length >= 3 && document.querySelector('.cp-hole'), null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(900);
    const m = await page.evaluate(() => { const im = document.querySelector('.cp-pzimg'), ho = document.querySelector('.cp-hole'), tr = document.querySelector('.cp-tray'); if (!im || !ho) return { none: true };
      const R = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }, cs = getComputedStyle(ho);
      const trR = tr.getBoundingClientRect(), pcs = [...document.querySelectorAll('.cp-pc')].map(p => { const r = p.getBoundingClientRect(); return { r: R(p), inside: r.top >= trR.top - 1 && r.bottom <= trR.bottom + 1 && r.left >= trR.left - 1 && r.right <= trR.right + 1 }; });
      const vis = (() => { let e = tr, clip = null; while (e) { const s = getComputedStyle(e); if (s.overflow !== 'visible') { clip = e; break; } e = e.parentElement; } return clip ? clip.className : 'none'; })();
      return { img: R(im), hole: R(ho), holeStyle: { bg: cs.backgroundColor, op: cs.opacity, clip: cs.clipPath.slice(0, 30), disp: cs.display, vis: cs.visibility, z: cs.zIndex }, imgOp: getComputedStyle(im).opacity, tray: R(tr), pieces: pcs.length, outside: pcs.filter(p => !p.inside).length, clipBy: vis }; });
    out.push({ si, ...m });
    if (si === sets[0]) await page.screenshot({ path: OUT + 'pz_' + si + '.png' });
  }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  return { out, errs };
}
