// 사무실 소등 v7.8 — 사무실 5종: 숫자 키 · 책상 클릭 · 스위치 클릭으로 풀기(사진: 시작 · 한 번 누름 · 완료 · 퇴근), 힌트, 오답 누름 되돌리기, 시간 초과, 오류
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v60/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const ST = () => page.evaluate(() => window.__toegun.lights ? window.__toegun.lights.st() : null);
  const start = async (o, pr) => { await page.evaluate(([o, pr]) => { const T = window.__toegun; T.end && T.end(); window.__lightsLast = null; window.__lightsTest = o; T.play('lights'); if (pr) T.state.practice = true; }, [o, pr]);
    await page.waitForFunction(() => window.__toegun.lights && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); await page.waitForTimeout(400); };
  const stage = async n => { const el = await page.$('#game'); if (el) await el.screenshot({ path: OUT + n + '.png' }); };
  /* 무대 좌표 → 화면 좌표 */
  const toPage = async (x, y) => page.evaluate(([x, y]) => { const r = document.querySelector('.lt-cv').getBoundingClientRect(); return [r.left + x * r.width / 852, r.top + y * r.height / 548]; }, [x, y]);
  const pressBy = async (how, i) => {
    if (how === 'key') await page.keyboard.press('Digit' + (i + 1));
    else if (how === 'zone') { const z = await page.evaluate(i => window.__toegun.lights.zone(i), i); const [px, py] = await toPage(z.x, z.y + 6); await page.mouse.click(px, py); }
    else { const [px, py] = await toPage(712 + (i % 3) * 40 + 17, 132 + Math.floor(i / 3) * 40 + 17); await page.mouse.click(px, py); }
  };
  const SOLS = [[0, 8], [4, 2], [1, 7], [3, 5], [6, 4]], HOW = ['key', 'zone', 'switch', 'zone', 'key'];
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) {
    await start({ map: m, staff: ['02', '04', '06', '08', '10'][m], sol: SOLS[m] }, true); const s0 = await ST(); await stage(`l${m}_a`);
    /* 좌표 판정이 맞는지: 각 구역 중심 → 같은 번호 */
    const zoneOk = await page.evaluate(() => { const L = window.__toegun.lights; let ok = 0; for (let i = 0; i < 9; i++) { const z = L.zone(i); if (L.zoneAt(z.x, z.y) === i) ok++; } let sw = 0; for (let i = 0; i < 9; i++) if (L.swAt(712 + (i % 3) * 40 + 17, 132 + Math.floor(i / 3) * 40 + 17) === i) sw++; return [ok, sw]; });
    await pressBy(HOW[m], SOLS[m][0]); await page.waitForTimeout(350); const s1 = await ST(); await stage(`l${m}_b`);
    await pressBy(HOW[m], SOLS[m][1]); await page.waitForTimeout(120); const s2 = await ST(); await page.waitForTimeout(500); await stage(`l${m}_c`);
    await page.waitForTimeout(500); await stage(`l${m}_d`);
    await page.waitForTimeout(1200); r.maps.push({ m, how: HOW[m], start: s0 && s0.lit, zoneOk, after1: s1 && s1.lit, after2: s2 && s2.lit, done: s2 && s2.done, last: await page.evaluate(() => window.__lightsLast) });
  }
  /* 엉뚱한 자리를 누르면 그 자리가 풀이에 더해지고, 다시 누르면 되돌아감 */
  await start({ map: 0, staff: '03', sol: [0, 8] }, true);
  const b0 = await ST(); await page.keyboard.press('Digit5'); const b1 = await ST(); await page.keyboard.press('Digit5'); const b2 = await ST();
  r.wrong = { before: b0.on.join(''), afterWrong: b1.on.join(''), sol: b1.sol, undone: b2.on.join('') === b0.on.join('') };
  /* 힌트: 4초 넘게 가만히 → 풀이 첫 자리가 반짝임 */
  await page.waitForTimeout(4600); await stage('hint'); r.hintSol = (await ST()).sol;
  /* 시간 초과(실제 판) */
  await start({ map: 3, staff: '05', sol: [2, 6] }, false);
  await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
  await page.waitForTimeout(25500);
  r.timeout = { why: await page.evaluate(() => window.__why), last: await page.evaluate(() => window.__lightsLast), card: await page.evaluate(() => { const e = document.querySelector('#f-why'); return e ? e.textContent : null; }) };
  /* 프레임 시간(켜짐 많은 상태) */
  await start({ map: 2, staff: '07', sol: [4, 0] }, true);
  r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); }));
  r.errs = errs; return r;
}
