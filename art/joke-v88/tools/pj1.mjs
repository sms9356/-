// 아재개그 피하기 v8.8 점검: 피하는 봇(5곳), 가만히 → 맞음 문구, 실제 ← 누르고 있기 · 마우스 이동, 완화, 왕복만 하는 단순 봇 승률, 그림
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const r = { maps: [], naive: [] };
  // bot: 'smart' | 'naive' | null
  const start = async (o, bot) => { await page.evaluate(([o, bot]) => { const T = window.__toegun; T.end && T.end(); window.__jokeLast = null; window.__jokeTest = o; T.play('joke'); T.state.practice = true;
      const tok = window.__botTok = {}, t0 = performance.now();
      if (bot) { let dir = 1; (function f() { if (window.__botTok !== tok) return; const J = window.__toegun.joke; if (!J) { if (performance.now() - t0 < 30000 && !window.__jokeLast) requestAnimationFrame(f); return; }
        const s = J.st(), cv = document.querySelector('.jq-cv'); if (s.st !== 'play') return; const rc = cv.getBoundingClientRect(); let want = s.x;
        if (bot === 'naive') { want = s.x + dir * 60; if (want > 800) dir = -1; if (want < 52) dir = 1; }
        else { const sim = cand => { let px = s.x; const ss = s.shots.map(q => ({ ...q })), dt = 1 / 60; for (let k = 1; k <= 66; k++) { px += (cand - px) * Math.min(1, dt * 12); for (const q of ss) { q.x += q.vx * dt; q.y += q.vy * dt; if (Math.abs(q.x - px) < q.w / 2 + 14 + 6 && q.y + 20 > 438 - 6 && q.y - 20 < 536 + 6) return k; } } return 99; };
          let best = s.x, bs = -1e9; for (let cx = 40; cx <= 812; cx += 12) { const h = sim(cx), sc = h * 100 - Math.abs(cx - s.x) * .05 - Math.abs(cx - 426) * .02; if (sc > bs) { bs = sc; best = cx; } } const keep = sim(s.x); want = keep >= 99 ? s.x : best;
          /* 다음 개그가 지부장 바로 아래로 겨누지 않게 지부장과 떨어진 쪽 유지는 하지 않음(원래 규칙 그대로 확인) */ }
        cv.dispatchEvent(new PointerEvent('pointermove', { clientX: rc.left + want / 852 * rc.width, clientY: rc.top + rc.height * .8, bubbles: true })); requestAnimationFrame(f); })(); } }, [o, bot]);
    await page.waitForFunction(() => window.__toegun.joke && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const ST = () => page.evaluate(() => window.__toegun.joke ? window.__toegun.joke.st() : null);
  const waitEnd = () => page.waitForFunction(() => window.__jokeLast, null, { timeout: 40000 }).catch(() => {});
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.jq-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const MAPS = ['meeting', 'pantry', 'lunch', 'night', 'party'], SF = ['02', '05', '08', '09', '10'];
  for (let m = 0; m < 5; m++) { await start({ map: MAPS[m], staff: SF[m], seed: 3 + m }, 'smart');
    await page.waitForFunction(() => { const s = window.__toegun.joke && window.__toegun.joke.st(); return s && s.shots.length >= 2 && s.n >= 4; }, null, { timeout: 20000 }).catch(() => {}); await grab('j_' + MAPS[m]);
    await waitEnd(); r.maps.push({ m: MAPS[m], last: await page.evaluate(() => window.__jokeLast), why: await page.evaluate(() => window.__why) }); }
  await page.waitForTimeout(400);
  // 가만히 → 맞음
  { await start({ map: 'meeting', staff: '04', seed: 7 }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.over || (window.__toegun.joke && window.__toegun.joke.st().st === 'bad'), null, { timeout: 10000 }); await page.waitForTimeout(300); await grab('j_bad'); await waitEnd(); r.still = { last: await page.evaluate(() => window.__jokeLast), why: await page.evaluate(() => window.__why) }; }
  // 실제 ← 0.5초 · 마우스
  { await start({ map: 'night', staff: '06', seed: 8 }); const s0 = await ST(); await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(500); await page.keyboard.up('ArrowLeft'); await page.waitForTimeout(250); const s1 = await ST();
    const b = await page.evaluate(() => { const rc = document.querySelector('.jq-cv').getBoundingClientRect(); return [rc.left, rc.top, rc.width / 852, rc.height / 548]; }); await page.mouse.move(b[0] + 700 * b[2], b[1] + 450 * b[3]); await page.waitForTimeout(500); const s2 = await ST();
    r.input = { left: Math.round(s0.x - s1.x), mouseTo700: s2 && s2.x, st: s2 && s2.st }; await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  // 왕복만 하는 봇(난이도 감)
  for (let k = 0; k < 6; k++) { await start({ map: k % 5, staff: '03', seed: 40 + k }, 'naive'); await waitEnd(); const l = await page.evaluate(() => window.__jokeLast); r.naive.push(l && l.st + ':' + l.passed); }
  // 이긴 장면
  { await start({ map: 'party', staff: '07', seed: 2 }, 'smart'); await page.waitForFunction(() => { const s = window.__toegun.joke && window.__toegun.joke.st(); return s && s.st === 'won'; }, null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(450); await grab('j_won'); await waitEnd(); }
  // 완화
  { await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); await start({ map: 'pantry', staff: '02', seed: 11 }, 'smart'); const s = await ST(); await waitEnd();
    r.relax = { gap: s.gap, sp: s.sp, last: await page.evaluate(() => window.__jokeLast) }; await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); }
  // 프레임
  { await start({ map: 'party', staff: '09', seed: 5 }, 'smart'); r.frames = await page.evaluate(() => new Promise(res => { const a = []; let last = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - last); last = t; if (++k < 240) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); })); await page.evaluate(() => window.__toegun.end && window.__toegun.end()); }
  return { ...r, errs };
}
