// 지부장 눈 피하기 v8.7 — 사무실 5곳: 경고에 손 떼는 봇(스페이스 키 이벤트)으로 비상구까지, 실제 스페이스 · 마우스 누르기 이동, 쳐다볼 때 누르면 실패(이름 들어간 문구), '…?' 없이 쳐다보는 일 없음, 헛동작 횟수, 완화, 반응 지연 모형, 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 400000 });
  const start = async (o, bot) => { await page.evaluate(([o, bot]) => { const T = window.__toegun; T.end && T.end(); window.__sneakLast = null; window.__sneakTest = o; window.__seq = []; T.play('sneak'); T.state.practice = true;
      if (bot != null) { const tok = window.__botTok = {}, t0 = performance.now(); let last = null, warnAt = -1, down = false; const key = (type) => window.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true }));
        (function f() { if (window.__botTok !== tok) return; const S = window.__toegun.sneak; if (!S) { if (performance.now() - t0 < 30000 && !window.__sneakLast) requestAnimationFrame(f); return; } const s = S.st(); if (s.state !== last) { window.__seq.push(s.state); last = s.state; if (s.state === 'warn') warnAt = s.t; }
          const want = s.st === 'play' && (s.state === 'work' || (s.state === 'warn' && s.t - warnAt < bot)); if (want !== down) { key(want ? 'keydown' : 'keyup'); down = want; } requestAnimationFrame(f); })(); } }, [o, bot]);
    await page.waitForFunction(() => window.__toegun.sneak && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const b = await page.evaluate(() => { const r = document.querySelector('.sk-cv').getBoundingClientRect(); return [r.left, r.top, r.width / 852, r.height / 548]; }); return (x, y) => [b[0] + x * b[2], b[1] + y * b[3]]; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.sk-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const ST = () => page.evaluate(() => window.__toegun.sneak ? window.__toegun.sneak.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__sneakLast, null, { timeout: 30000 }).catch(() => {});
  const r = { maps: [] };
  /* 그림만: 일함 · 경고 · 쳐다봄 · 헛동작 · 성공 · 실패 */
  for (const m of [0, 1]) { await start({ map: m, staff: ['03', '05'][m], seed: 21 + m * 7 }, 0.1); const shots = {};
    for (let k = 0; k < 400; k++) { const s = await ST(); if (!s || s.st !== 'play') break;
      if (m === 0) { if (!shots.work && s.state === 'work' && s.x > 200) { shots.work = 1; await grab('n_work'); } if (!shots.warn && s.state === 'warn') { shots.warn = 1; await grab('n_warn'); } if (!shots.look && s.state === 'look' && s.lookT > .2) { shots.look = 1; await grab('n_look'); } }
      if (m === 1 && !shots.feint && s.feint) { shots.feint = 1; await grab('n_feint'); } await page.waitForTimeout(40); }
    if (m === 1) { await page.waitForTimeout(450); await grab('n_won'); } await waitEnd(); r.maps.push({ m, last: await page.evaluate(() => window.__sneakLast) }); }
  await page.evaluate(() => { window.__botTok = null; });
  /* 3) 쳐다볼 때 누르고 있으면 실패 */
  { await start({ map: 3, staff: '08', seed: 9 }); await page.waitForFunction(() => { const s = window.__toegun.sneak.st(); return s.state === 'look'; }, null, { timeout: 10000 }); await page.keyboard.down('Space'); await page.waitForTimeout(400); await grab('n_bad'); await page.keyboard.up('Space'); await waitEnd(); r.caught = { why: await page.evaluate(() => window.__why) }; }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
