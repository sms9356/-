// 단체사진 v6.9 — 개발 페이지 확인: 배경 5종 화면 · 눈 그림 = 데이터 · 성공 2장 · 실패 · Space 반복 · 마우스
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v52/qa_';
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const out = { errs, runs: [] };
  for (let bg = 0; bg < 5; bg++) {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    const diff = ['normal', 'hard', 'easy', 'normal', 'hard'][bg];
    await P(t => { window.__photoTest = t; window.__toegun.play('photo'); }, { diff, seed: 100 + bg, bg });
    const ok = await W(page, () => window.__toegun.photo && window.__toegun.photo.st().ready && window.__toegun.photo.st().t > .3, null, 30000);
    const r = { bg, diff, ok }; if (!ok) { out.runs.push(r); continue; }
    // 눈 그림 = 데이터 (여러 순간 표본)
    let mism = 0, samples = 0, closedSeen = 0;
    for (let i = 0; i < 25; i++) { const d = await P(() => window.__toegun.photo.drawn()); samples++; d.list.forEach(x => { const w = d.want.find(y => y.id === x.id); if (!w || w.L !== x.L || w.R !== x.R) mism++; if (x.L !== 'OPEN' || x.R !== 'OPEN') closedSeen++; }); await page.waitForTimeout(60); }
    r.mism = mism; r.samples = samples; r.closedSeen = closedSeen;
    await shot('play_' + bg);
    if (bg === 0 || bg === 3) {
      await P(() => window.__toegun.photo.arm('open'));
      r.one = await W(page, () => window.__toegun.photo.st().shots >= 1, null, 15000);
      await page.waitForTimeout(150); if (bg === 0) await shot('one');
      // 잠금 중 누르기는 무시
      const lk = await P(() => { const p = window.__toegun.photo; const a = p.st().lock; p.shoot(); return [a, p.st().cov.lockIgnored, p.st().shots]; }); r.lockTest = lk;
      await P(() => window.__toegun.photo.arm('open'));
      r.two = await W(page, () => window.__toegun.photo.st().state === 'WIN', null, 15000);
      r.st = await P(() => { const s = window.__toegun.photo.st(); return { state: s.state, shots: s.shots, t: +s.t.toFixed(2), limit: s.limit, snd: s.cov.snd }; });
      await page.waitForTimeout(600); if (bg === 0) await shot('win');
    } else if (bg === 1 || bg === 4) {
      await P(() => window.__toegun.photo.arm('closed'));
      r.fail = await W(page, () => window.__toegun.photo.st().state === 'FAIL', null, 15000);
      r.bad = await P(() => window.__toegun.photo.judge().bad);
      await page.waitForTimeout(900); await shot('fail_' + bg);
      r.msg = await P(() => { const m = document.querySelector('.gp-msg'); return m && m.innerText; });
      await page.waitForTimeout(2200);
      r.after = await P(() => (document.querySelector('.stage') || {}).className + ' | ' + ((document.body.innerText.match(/단체사진에 눈 감은[^\n]*\n?[^\n]*/) || [''])[0]));
    } else {
      // Space(반복 무시) · 마우스
      await W(page, () => window.__toegun.photo.st().lock === 0, null, 5000);
      await page.waitForTimeout(500);
      await P(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', repeat: true, bubbles: true })); });
      r.rep = await P(() => window.__toegun.photo.st().cov);
      await page.keyboard.press('Space'); await page.waitForTimeout(200);
      r.key = await P(() => { const s = window.__toegun.photo.st(); return { state: s.state, shots: s.shots, key: s.cov.key }; });
      if (r.key.state === 'PLAYING') { await page.waitForTimeout(1100); const box = await page.$('.gp-vf').then(e => e.boundingBox()); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(200); r.mouse = await P(() => { const s = window.__toegun.photo.st(); return { state: s.state, shots: s.shots, mouse: s.cov.mouse }; }); }
      await page.waitForTimeout(600); await shot('manual');
    }
    out.runs.push(r);
  }
  return out;
}
