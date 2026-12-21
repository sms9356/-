// 건배 타이밍 v9.6: 성공 순간 캔버스를 페이지 안에서 바로 떠서 저장(PC가 느려 스크린샷이 결과 화면을 찍는 문제 회피)
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const grab = async (o, cond, act, delay) => { await page.evaluate(o => { const T = window.__toegun; T.end && T.end(); window.__cheersTest = o; T.play('cheers'); T.state.practice = true; }, o);
    await page.waitForFunction(() => window.__toegun.cheers && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    return page.evaluate(([cond, act, delay]) => new Promise(res => { const f = () => { const K = window.__toegun.cheers; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) { if (act) document.querySelector('.chs').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); let n = 0; const w = () => { if (++n < delay) return requestAnimationFrame(w); res(document.querySelector('.chs-cv').toDataURL('image/png')); }; return requestAnimationFrame(w); } requestAnimationFrame(f); }; f(); }), [cond, act, delay]); };
  const save = (n, d) => { if (d) fs.writeFileSync(OUT + n + '.png', Buffer.from(d.split(',')[1], 'base64')); return !!d; };
  const r = {};
  r.wonGala = save('e_won_gala', await grab({ map: 'gala', seed: 7, staff: '10', trick: false }, 's.go && s.sinceGo > .15', true, 14));
  r.wonPork = save('e_won_pork', await grab({ map: 'pork', seed: 3, staff: '02', trick: false }, 's.go && s.sinceGo > .15', true, 14));
  r.go = save('e_go', await grab({ map: 'chicken', seed: 9, staff: '04', trick: false }, 's.go && s.sinceGo > .1', false, 1));
  r.early = save('e_early', await grab({ map: 'rooftop', seed: 11, staff: '06', trick: false }, 's.word && s.t > 1.4', true, 14));
  r.trick = save('e_trick', await grab({ map: 'sashimi', seed: 12, staff: '08', trick: true }, "s.word.startsWith('건배') && s.word !== '건배!' && !s.go", false, 30));
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
