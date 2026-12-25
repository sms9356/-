// 전체 업무 스모크: 업무를 하나씩 열어 화면이 그려지는지 · 오류가 없는지 본다
// 둘로 나눠 동시에: PART=0/2 와 PART=1/2
// node <browser.mjs> http://localhost:8765/index.html --script build/tools/smoke.mjs --timeout 600000
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 720 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 240)));
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  /* page.on('pageerror') 는 이 브라우저 도구에서 잡히지 않아 창 안에서 직접 모음(2026-12-25 확인) */
  await page.evaluate(() => { window.__E = []; const p = x => { if (window.__E.length < 40) window.__E.push(String(x).slice(0, 300)); }; addEventListener('error', e => p(e.message + ' @' + e.lineno)); addEventListener('unhandledrejection', e => p('rej ' + e.reason)); const o = console.error; console.error = (...x) => { p('console ' + x.map(String).join(' ')); o(...x); }; });
  const [pk, pn] = (process.env.PART || '0/1').split('/').map(Number), ids = (await page.evaluate(() => window.__toegun.ids)).filter((x, i) => i % pn === pk), bad = [], slow = [];
  for (const id of ids) {
    const n = await page.evaluate(() => window.__E.length);
    await page.evaluate(id => { window.__toegun.play(id); }, id); await page.waitForTimeout(2200);
    /* 화면은 소개 문구 뒤 약 2초에 뜸: PC가 바쁘면 조금 늦으므로 최대 8초까지 기다리고, 늦은 업무는 slow 에 적음 */
    let kids = 0, w = 0; for (; w < 60; w++) { kids = await page.evaluate(() => document.querySelector('#stage').childElementCount); if (kids) break; await page.waitForTimeout(100); }
    if (w) slow.push(id + ':+' + w * 100 + 'ms');
    const m = await page.evaluate(n => window.__E.slice(n), n); if (m.length || !kids) bad.push(id + (kids ? '' : ':empty')); for (const x of m) errs.push(id + ': ' + x);
  }
  return { count: ids.length, bad, slow, errs };
}
