// 파일이 사라졌다 v6.7 — 개발 페이지 검사(정답 · 오답 · 미확인 제출 · 힌트 · 정렬 · 뒤로/앞으로 · 키보드 · 배경 5 · 시간 초과)
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v50/qi_';
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 100 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const F = () => page.evaluate(() => window.__toegun.files ? window.__toegun.files.st() : null);
  const shot = async n => { const el = await page.$('.fe'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const start = async t => { await page.evaluate(t => { window.__filesTest = t; window.__toegun.play('files'); }, t); return W(page, () => window.__toegun.files && window.__toegun.files.st().state === 'PLAYING', null, 30000); };
  const gone = () => W(page, () => !window.__toegun.files, null, 15000);
  const out = { errs, runs: [] };
  // 1) 정답: 배경 5종 × 난이도 · 직원
  const diffs = ['easy', 'normal', 'hard', 'hard', 'normal'], staff = ['02', '05', '08', '10', '06'];
  for (let b = 0; b < 5; b++) {
    const r = { bg: b, ok: await start({ bg: b, diff: diffs[b], staff: staff[b], seed: 1000 + b }) };
    await page.waitForTimeout(400); if (b === 0) await shot('root');
    for (let i = 0; i < 3; i++) { await page.evaluate(i => window.__toegun.files.go(i), i); await page.waitForTimeout(450); }
    const s1 = await F(); r.visited = s1.visited; r.per = s1.per; r.nFiles = s1.nFiles; r.staff = s1.staffName; r.bgName = s1.bg;
    await page.evaluate(() => window.__toegun.files.pick(window.__toegun.files.answer())); await page.waitForTimeout(500);
    await shot('play_' + b);
    await page.evaluate(() => window.__toegun.files.submit()); await page.waitForTimeout(1200);
    if (b === 0) await shot('win');
    r.result = (await F() || {}).result; r.gone = await gone(); out.runs.push(r); await page.waitForTimeout(600);
  }
  // 2) 미확인 폴더 상태에서 제출 → 막힘, 그다음 오답 → 실패
  { await start({ bg: 2, diff: 'hard', seed: 77 }); const r = {};
    await page.evaluate(() => window.__toegun.files.go(0)); await page.waitForTimeout(450);
    const fs = await page.evaluate(() => window.__toegun.files.files()); const ans = await page.evaluate(() => window.__toegun.files.answer());
    const wrong = fs.find(f => f.id !== ans);
    await page.evaluate(id => window.__toegun.files.pick(id), wrong.id); await page.evaluate(() => window.__toegun.files.submit()); await page.waitForTimeout(300);
    r.blocked = (await F()).state; await shot('notyet');
    await page.evaluate(() => { window.__toegun.files.go(1); }); await page.waitForTimeout(450); await page.evaluate(() => window.__toegun.files.go(2)); await page.waitForTimeout(450);
    r.selKept = (await F()).sel === wrong.id;
    await page.evaluate(() => window.__toegun.files.submit()); await page.waitForTimeout(1100); await shot('fail');
    r.result = (await F() || {}).result; await gone(); await page.waitForTimeout(500);
    r.text = await page.evaluate(() => (document.body.innerText.match(/[^\n]*(제출한 파일|최신 파일)[^\n]*/g) || []).join(' | ').slice(0, 300)); out.fail = r; }
  // 3) 힌트 · 정렬 · 뒤로/앞으로 · 키보드 · 실제 마우스 클릭
  { await start({ bg: 3, diff: 'normal', seed: 5 }); const r = {};
    await page.evaluate(() => window.__toegun.files.hint()); await page.waitForTimeout(300); await shot('hint');
    await page.evaluate(() => window.__toegun.files.hint()); r.hint = (await F()).hint;
    await page.keyboard.press('Escape');
    await page.click('.fe-big[data-f="1"]'); await page.waitForTimeout(450);
    await page.click('.fe-head button:nth-of-type(2)'); await page.waitForTimeout(100); r.sort1 = (await F()).sort;
    r.orderDesc = await page.evaluate(() => [...document.querySelectorAll('.fe-row .tm')].map(x => x.textContent));
    await page.click('.fe-head button:nth-of-type(2)'); r.sort2 = (await F()).sort; await shot('sorted');
    await page.keyboard.press('Digit1'); await page.waitForTimeout(450); r.cur1 = (await F()).cur;
    await page.keyboard.press('Backspace'); await page.waitForTimeout(450); r.back = (await F()).cur;
    await page.click('.fe-nb[title="앞으로"]'); await page.waitForTimeout(450); r.fwd = (await F()).cur;
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); r.kbSel = (await F()).sel;
    await page.keyboard.press('Escape'); r.afterEsc = (await F()).sel;
    await page.keyboard.press('Digit3'); await page.waitForTimeout(450);
    const rows = await page.$$('.fe-row'); await rows[0].click(); r.clickSel = !!(await F()).sel;
    r.goDisabled = await page.evaluate(() => document.querySelector('.fe-go').classList.contains('off'));
    await page.click('.fe-tn[data-f="1"]'); await page.waitForTimeout(450);
    r.goDisabled2 = await page.evaluate(() => document.querySelector('.fe-go').classList.contains('off'));
    r.cov = (await F()).cov;
    out.ui = r;
    // 4) 시간 초과
    const t0 = Date.now(); await W(page, () => !window.__toegun.files, null, 70000); r.timeoutMs = Date.now() - t0;
    await page.waitForTimeout(500);
    r.text = await page.evaluate(() => document.body.innerText.slice(0, 200).replace(/\s+/g, ' '));
  }
  return out;
}
