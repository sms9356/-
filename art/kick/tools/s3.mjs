const Q = process.env.QA || 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v45/qa_';
const W = (p, f, t, a) => p.waitForFunction(f, a, { timeout: t || 9000 }).catch(() => 'TIMEOUT');
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  await W(page, () => window.__toegun, 30000);
  const info = () => page.evaluate(() => window.__toegun.kick && window.__toegun.kick.info());
  const idxNow = () => page.evaluate(() => window.__toegun.state && window.__toegun.state.idx);
  const start = async t => { await page.evaluate(t => { window.__kickTest = t; window.__toegun.play('kick'); }, t); await W(page, () => window.__toegun.kick, 15000); return await idxNow(); };
  const shot = async name => { const el = await page.$('.kkw-cv'); if (el) await el.screenshot({ path: Q + name + '.png' }).catch(() => {}); };
  /* 실제 키(page.keyboard)로 운전: advise()가 알려 주는 방향을 0.04초마다 확인 */
  const drive = async (opt = {}) => { let presses = 0; const t0 = Date.now();
    while (Date.now() - t0 < 20000) { const r = await page.evaluate(() => { const k = window.__toegun.kick; if (!k) return null; const i = k.info(); return { ended: i.ended, d: i.ended ? 0 : k.advise(), t: i.t }; });
      if (!r || r.ended) break; if (r.d) { await page.keyboard.press(r.d < 0 ? 'ArrowLeft' : 'ArrowRight'); presses++; await page.waitForTimeout(60); }
      if (opt.shotAt && r.t >= opt.shotAt && !opt.done) { opt.done = true; await shot(opt.name); }
      await page.waitForTimeout(30); }
    return presses; };
  const out = { wins: [] };
  /* 1) 맵 10종 모두 실제 키로 도착 → 다음 업무 */
  for (let m = 0; m < 10; m++) {
    const idx0 = await start({ map: m, seed: 500 + m });
    const o = { shotAt: 3, name: 'map' + 'ABCDEFGHIJ'[m] };
    const presses = await drive(o);
    let i = await info(); if (m === 0) { await page.waitForTimeout(500); await shot('arrival'); }
    await W(page, () => !window.__toegun.kick, 6000); await page.waitForTimeout(600);
    out.wins.push({ m: i && i.map, result: i && i.result, phase: i && i.phase, t: i && i.t, presses, elapsed: i && Math.round(i.elapsed), limit: i && Math.round(i.limit), speed: i && i.speed, idx0, idx1: await idxNow(), regen: i && i.regen, pats: i && i.pats.length, cb: await page.evaluate(() => 0) });
  }
  /* 2) 아무것도 안 하기 → 충돌 실패 → 1번 업무로 */
  let idx0 = await start({ map: 0, seed: 777 }); await W(page, () => { const k = window.__toegun.kick; return !k || k.info().ended; }, 15000); let i = await info(); await page.waitForTimeout(450); await shot('crash_idle'); await W(page, () => !window.__toegun.kick, 6000); await page.waitForTimeout(800);
  out.idle = { result: i && i.result, crashBy: i && i.crashBy, t: i && i.t, idx0, idx1: await idxNow(), fb: i && i.fb };
  /* 3) 종류별 충돌: 길을 따라 달리다가 그 종류 물체가 가까워지면(화면 위쪽 절반) 그 차선으로 옮겨 가서 부딪힘 */
  out.crash = [];
  for (const [kind, maps] of [['veh', [1, 5]], ['cone', [3, 0, 1]], ['bar', [3, 0, 9]], ['hole', [2, 3, 1]], ['snow', [9]], ['box', [6, 5, 7, 8]]]) {
    let done = null;
    for (const m of maps) { for (let sd = 0; sd < 8 && !done; sd++) {
      await start({ map: m, seed: 900 + sd * 13 + m });
      let tgt = null; const t0 = Date.now();
      while (Date.now() - t0 < 16000) { const r = await page.evaluate(kind => { const k = window.__toegun.kick; if (!k) return null; const i = k.info(); if (i.ended) return { ended: true }; const f = k.find(kind); return { lane: i.lane, f, d: k.advise() }; }, kind);
        if (!r || r.ended) break;
        if (!tgt && r.f && r.f.y > 70) tgt = r.f;
        if (tgt) { if (r.lane !== tgt.l) { await page.keyboard.press(r.lane > tgt.l ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(120); } }
        else if (r.d) await page.keyboard.press(r.d < 0 ? 'ArrowLeft' : 'ArrowRight');
        await page.waitForTimeout(40); }
      i = await info(); if (i && i.ended && i.result === 'crash') { const want = { veh: /^(?!cone|barricade|sign|broken|pothole|puddle|parcel|crate|tire|junk|stopped|equip|snowpile)/, cone: /^cone/, bar: /^(barricade|sign|equip)$/, hole: /^(pothole|broken)$/, snow: /^snowpile$/, box: /^(parcel|crate|tire|junk)$/ }[kind]; if (!want.test(i.crashBy)) { await W(page, () => !window.__toegun.kick, 8000); await page.waitForTimeout(600); continue; } await page.waitForTimeout(420); await shot('crash_' + kind); done = { kind, map: i.map, crashBy: i.crashBy, hero: i.hero.filter(x => /충돌|정지|연기/.test(x)) }; }
      await W(page, () => !window.__toegun.kick, 8000); await page.waitForTimeout(700);
    } if (done) break; }
    out.crash.push(done || { kind, notFound: true });
  }
  /* 4) 입력: 화면 왼쪽 누르기 → 한 칸 왼쪽, 오른쪽 → 한 칸 오른쪽, 키 반복(repeat)은 무시, 끝 차선 밖으로 안 나감, 보간(순간이동 아님) */
  if (process.env.SKIP) return out;
  await start({ map: 4, seed: 42, empty: true }); await page.waitForTimeout(250);
  out.input = await page.evaluate(async () => { const k = window.__toegun.kick, cv = document.querySelector('.kkw-cv'), r = cv.getBoundingClientRect(), o = {};
    const pd = (fx, type) => cv.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 3, pointerType: type || 'mouse', bubbles: true, cancelable: true, clientX: r.x + r.width * fx, clientY: r.y + r.height * .5 }));
    const w = ms => new Promise(res => setTimeout(res, ms));
    o.lane0 = k.info().lane; pd(.2); o.afterLeft = k.info().lane; o.xRightAway = k.info().x; await w(40); o.xMid = k.info().x; await w(300); o.xEnd = k.info().x;
    pd(.8, 'touch'); o.afterRightTouch = k.info().lane; await w(300);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', key: 'ArrowLeft', repeat: true, bubbles: true })); o.afterRepeat = k.info().lane;
    pd(.1); await w(250); pd(.1); await w(250); pd(.1); await w(250); o.leftEdge = k.info().lane; pd(.9); pd(.9); o.twoFast = k.info().lane; await w(300); return o; });
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(70); await shot('lane_change'); out.input.keyRight = (await info()).lane;
  await page.waitForTimeout(400); await shot('touch_ui');
  await W(page, () => !window.__toegun.kick, 15000); out.cover = await page.evaluate(() => { const c = window.__kickCov; return c && { hero: c.hero, nHero: c.hero.length, anims: c.anims, env: c.env, nEnv: c.env.length, veh: c.veh.length, obs: c.obs, nObs: c.obs.length, fb: c.fb, snd: c.snd, nSnd: Object.keys(c.snd).length, used: c.used.length, people: c.people, maps: c.maps, cbs: c.cbs }; });
  return out;
}
