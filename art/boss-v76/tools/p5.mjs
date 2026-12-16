// 주인공 그림 확대 확인(1920×1080): 직원 9명 서 있기 + 한 명의 동작들
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v59/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 60000 });
  const waitT = (pred, ms) => page.waitForFunction(pred, null, { timeout: ms || 20000 });
  const start = async (staff) => { await page.evaluate(st => { try { window.__toegun.end && window.__toegun.end(); } catch (e) {} window.__bossTest = { seed: 5, staff: st, god: true }; window.__toegun.play('bossfight'); window.__toegun.state.practice = true; }, staff);
    await waitT(() => window.__toegun.boss && window.__toegun.boss.F && window.__toegun.boss.F.introT > .5, 15000);
    await page.evaluate(() => window.__toegun.boss.F.skipIntro()); await waitT(() => window.__toegun.boss.F.status === 'fight', 5000); };
  const r = { k: 0 };
  const clip = async (name) => { const d = await page.evaluate(() => { const F = window.__toegun.boss.F, cv = document.querySelector('.bs-cv'), o = document.createElement('canvas'); o.width = 240; o.height = 260;
      o.getContext('2d').drawImage(cv, (F.pl.x - 60) * 2, (F.pl.y - 120) * 2, 240, 260, 0, 0, 240, 260); return [o.toDataURL('image/png'), F.pl.anim]; });
    (r.log = r.log || []).push([name, d[1]]); r.img = r.img || {}; r.img[name] = d[0]; return 1; };
    for (let i = 0; i < 9; i++) { await start(i); await page.waitForTimeout(300); r.k = await clip('s_' + i); }
  await start(2);
  await page.keyboard.down('ArrowRight'); await page.waitForTimeout(130); await clip('a_run0'); await page.waitForTimeout(100); await clip('a_run1'); await page.waitForTimeout(100); await clip('a_run2'); await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(400); await page.keyboard.press('Space'); await page.waitForTimeout(150); await clip('a_jump'); await page.waitForTimeout(900);
  await page.keyboard.down('KeyZ'); await page.waitForTimeout(300); await clip('a_shoot');
  await page.keyboard.down('ArrowUp'); await page.waitForTimeout(300); await clip('a_up'); await page.keyboard.up('ArrowUp'); await page.keyboard.up('KeyZ');
  await page.keyboard.down('ArrowLeft'); await page.waitForTimeout(120); await page.keyboard.up('ArrowLeft'); await page.keyboard.down('KeyZ'); await page.waitForTimeout(200); await clip('a_left'); await page.keyboard.up('KeyZ');
  await page.waitForTimeout(1300); await page.keyboard.press('KeyX'); await page.waitForTimeout(110); await clip('a_roll');
  await page.waitForTimeout(800); await page.keyboard.press('KeyC'); await page.waitForTimeout(150); await clip('a_bomb');
  /* 시작 · 격파 · 실패 동작: 페이지 안에서 조건이 맞는 프레임을 바로 잘라 둠 */
  const grab = (name, cond, ms) => page.evaluate(([name, cond, ms]) => new Promise(res => { const f = new Function('F', 'V', 'return ' + cond), t0 = performance.now();
    const loop = () => { const B = window.__toegun.boss; if (B && B.F && f(B.F, B.V)) { const F = B.F, cv = document.querySelector('.bs-cv'), o = document.createElement('canvas'); o.width = 240; o.height = 260; o.getContext('2d').drawImage(cv, (F.pl.x - 60) * 2, (F.pl.y - 120) * 2, 240, 260, 0, 0, 240, 260); res([name, o.toDataURL('image/png'), F.pl.anim]); }
      else if (performance.now() - t0 > ms) res([name, null]); else requestAnimationFrame(loop); }; loop(); }), [name, cond, ms]);
  const keep = x => { r.img = r.img || {}; if (x[1]) r.img[x[0]] = x[1]; (r.log = r.log || []).push([x[0], x[2] || 'none']); };
  await page.evaluate(() => { try { window.__toegun.end && window.__toegun.end(); } catch (e) {} window.__bossTest = { seed: 7, staff: 5, god: true, hp: 2, auto: .3 }; window.__toegun.play('bossfight'); window.__toegun.state.practice = true; });
  keep(await grab('b_intro', "F.status === 'intro' && F.introT > .5 && F.introT < 1.1", 8000));
  keep(await grab('b_intro2', "F.status === 'intro' && F.introT > 3", 8000));
  keep(await grab('b_cheer', "(F.status === 'defeat' || F.status === 'win') && V.defT > 1 && V.defT < 2.2", 120000));
  keep(await grab('b_walk', "(F.status === 'defeat' || F.status === 'win') && V.defT > 2.6 && V.defT < 3.2", 20000));
  keep(await grab('b_bow', "(F.status === 'defeat' || F.status === 'win') && F.pl.anim === 'bow'", 20000));
  await page.evaluate(() => { try { window.__toegun.end && window.__toegun.end(); } catch (e) {} window.__bossTest = { seed: 8, staff: 7 }; window.__toegun.play('bossfight'); window.__toegun.state.practice = false; });
  await waitT(() => window.__toegun.boss && window.__toegun.boss.F && window.__toegun.boss.F.introT > .5, 15000); await page.evaluate(() => window.__toegun.boss.F.skipIntro());
  keep(await grab('b_lose', "F.status === 'lose'", 150000));
  const fsm = await import('fs'); for (const [k, v] of Object.entries(r.img)) fsm.writeFileSync(OUT + k + '.png', Buffer.from(v.split(',')[1], 'base64')); delete r.img;
  r.errs = errs; return r;
}
