// 재고 실사 v7.1 — 브라우저 확인: 배경 5종 · 상자 수 = 데이터 · 회전(자동·드래그·버튼·키) · 성공 · 실패 · 보기
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v54/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.cubes && window.__toegun.cubes.st());
  const out = { errs, runs: [] };
  const start = async t => {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(t => { window.__cubesTest = t; window.__toegun.play('cubes'); }, t);
    return W(page, () => window.__toegun.cubes && window.__toegun.cubes.st().phase === 'play', null, 30000);
  };
  const CFG = [{ seed: 11, diff: 'easy', map: 0 }, { seed: 22, diff: 'normal', map: 1 }, { seed: 33, diff: 'hard', map: 2 }, { seed: 44, diff: 'hard', map: 3, count: 10, pallet: [4, 4] }, { seed: 55, diff: 'normal', map: 4 }];
  for (let m = 0; m < 5; m++) {
    const ok = await start(CFG[m]); const r = { m, ok }; if (!ok) { r.st = await ST(); out.runs.push(r); continue; }
    const s0 = await ST(); r.s0 = { answer: s0.answer, options: s0.options, meshes: s0.meshes, pattern: s0.pattern.id, pal: s0.pattern.pallet, map: s0.map, S: s0.S, angle: s0.angle, auto: s0.isAuto, limit: s0.limit, elapsed: s0.elapsed };
    r.countOk = s0.meshes === s0.answer && s0.boxes.length === s0.answer;
    await shot('play_' + m); await page.waitForTimeout(1000); const s1 = await ST(); r.rot1s = +(((s1.angle - s0.angle) * s1.dir + 360) % 360).toFixed(1);
    r.proj = await P(() => window.__toegun.cubes.proj()); r.inView = r.proj.every(([x, y]) => x > 20 && x < 832 && y > 50 && y < 470);
    if (m === 0) {   // 조작 확인
      const a0 = (await ST()).angle; await P(() => window.__toegun.cubes.btns.A.click()); const a1 = (await ST()).angle; await page.waitForTimeout(800); r.autoOff = { same: Math.abs((await ST()).angle - a1) < .01, auto: (await ST()).auto };
      const b = await page.$('.iv-ctl button:nth-of-type(3)'); const a2 = (await ST()).angle; await b.click(); await page.waitForTimeout(500); r.btnR = +(((await ST()).angle - a2 + 360) % 360).toFixed(1);
      const b1 = await page.$('.iv-ctl button:nth-of-type(1)'); const a3 = (await ST()).angle; await b1.click(); await page.waitForTimeout(500); r.btnL = +(((await ST()).angle - a3 + 360) % 360).toFixed(1);
      const a4 = (await ST()).angle; await page.keyboard.down('ArrowRight'); await page.waitForTimeout(500); await page.keyboard.up('ArrowRight'); r.key = +(((await ST()).angle - a4 + 360) % 360).toFixed(1);
      const box = await (await page.$('.iv-3d')).boundingBox(); const a5 = (await ST()).angle;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); for (let i = 1; i <= 10; i++) await page.mouse.move(box.x + box.width / 2 + i * 10 * box.width / 852, box.y + box.height / 2); await page.mouse.up();
      r.drag = +(((await ST()).angle - a5 + 360) % 360).toFixed(1);
      await P(() => window.__toegun.cubes.btns.Z.click()); await page.waitForTimeout(500); r.reset = { angle: (await ST()).angle, a0: CFG[0].angle };
      await P(() => window.__toegun.cubes.btns.A.click()); await page.waitForTimeout(1900); const x1 = (await ST()).angle; await page.waitForTimeout(500); r.autoBack = Math.abs((await ST()).angle - x1) > 5;
      await shot('ctl_' + m);
    }
    if (m !== 1 && m !== 4) {   // 정답 → 성공
      const s = await ST(); await P(v => window.__toegun.cubes.pick(v), s.answer);
      await page.waitForTimeout(700); await shot('reveal_' + m); await page.waitForTimeout(1300); r.counted = (await ST()).counted; await shot('count_' + m);
      await page.waitForTimeout(500); await shot('win_' + m);
      r.after = await W(page, () => !window.__toegun.cubes, null, 6000);
      r.end = await P(() => (document.querySelector('.stage') || {}).className);
    } else {          // 오답 → 실패
      const s = await ST(); const wrong = s.options.find(v => v !== s.answer); await P(v => window.__toegun.cubes.pick(v), wrong);
      await page.waitForTimeout(2200); r.counted = (await ST()).counted; await shot('fail_' + m);
      r.after = await W(page, () => !window.__toegun.cubes, null, 6000);
      r.failText = await P(() => (document.body.innerText.match(/상자는 \d+개였습니다[^\n]*\n?[^\n]*/) || [''])[0]);
    }
    out.runs.push(r);
  }
  return out;
}
