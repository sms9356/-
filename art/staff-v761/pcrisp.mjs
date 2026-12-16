// 직원 도트 카드 확인: final(퇴근하겠습니다) 카드 · 걷는 직원, files(파일이 사라졌다) 캐릭터 — 화면 크기 2가지
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  const r = { errs };
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  for (const [w, hh] of [[1280, 860], [1366, 768]]) {
    await page.setViewportSize({ width: w, height: hh });
    await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__finalTest = { seed: 101, diff: 'normal' }; T.play('final'); T.state.practice = true; });
    await page.waitForFunction(() => window.__toegun.final && window.__toegun.final.st().phase === 'say', null, { timeout: 20000 }); await page.waitForTimeout(600);
    const c1 = page.locator('.fn-staff canvas'); await c1.screenshot({ path: OUT + `cr_final_${w}.png` });
    r['final' + w] = await page.evaluate(() => { const c = document.querySelector('.fn-staff canvas'), b = c.getBoundingClientRect(); return [c.width, c.height, +b.width.toFixed(1), +b.height.toFixed(1)]; });
    /* 걷는 직원: 정답을 눌러 완성 → 퇴근하기 버튼 클릭 */
    const ans = await page.evaluate(() => window.__toegun.final.answer());
    for (const id of ans) { const q = await page.evaluate(i => { const r = window.__toegun.final.rect(i); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, id); await page.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await page.waitForTimeout(90); }
    await page.waitForFunction(() => window.__toegun.final && window.__toegun.final.st().phase === 'exit', null, { timeout: 6000 }).catch(() => {}); await page.waitForTimeout(300);
    for (let i = 0; i < 6; i++) { const e = await page.evaluate(() => window.__toegun.final && window.__toegun.final.exitRect()); if (!e) break; await page.mouse.click(e.x + e.width / 2, e.y + e.height / 2); await page.waitForTimeout(60); const s = await page.evaluate(() => window.__toegun.final ? window.__toegun.final.st().phase : 'gone'); if (s === 'win' || s === 'gone') break; }
    r['walk' + w] = await page.evaluate(() => new Promise(res => { const t0 = performance.now(); const loop = () => { const c = document.querySelector('.fn-walk'); if (c && performance.now() - t0 > 0 && c.width > 0) { const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; if (n > 50) return res([c.width, c.height, n, c.toDataURL()]); } if (performance.now() - t0 > 5000) return res(null); requestAnimationFrame(loop); }; loop(); }));
    if (r['walk' + w]) { const fsm = await import('fs'); fsm.writeFileSync(OUT + `cr_walk_${w}.png`, Buffer.from(r['walk' + w][3].split(',')[1], 'base64')); r['walk' + w] = r['walk' + w].slice(0, 3); }
    await page.waitForTimeout(2500);
    await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); T.play('files'); T.state.practice = true; });
    await page.waitForSelector('.fe-char canvas', { timeout: 20000 }); await page.waitForTimeout(2500);
    await page.locator('.fe-char').screenshot({ path: OUT + `cr_files_${w}.png` });
    r['files' + w] = await page.evaluate(() => { const c = document.querySelector('.fe-char canvas'), b = c.getBoundingClientRect(); return [c.width, c.height, +b.width.toFixed(1), +b.height.toFixed(1)]; });
  }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); });
  return r;
}
