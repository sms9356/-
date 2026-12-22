// 지부장의 비밀 금고 v10.1 점검: 5곳 실제 클릭으로 열기, 판정(S · B) 독립 계산과 비교, 키보드(숫자 · 지우기 · Enter), 같은 숫자 · 두 자리 확인 무시, 기회 소진 → 원래 실패 문구,
// 네 번째 시도 뒤 귀띔, 가만히 → 시간 초과, 완화 10번, 보상(면제권 · 이미 있으면 +300) · 다음 업무로 이어짐, 풀이 봇 승률, 그림, 프레임
import fs from 'fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
const judge = (code, g) => { let s = 0, b = 0; g.forEach((d, i) => { if (code[i] === d) s++; else if (code.includes(d)) b++; }); return [s, b]; };
const ALL = []; for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) for (let c = 0; c < 10; c++) if (a !== b && b !== c && a !== c) ALL.push([a, b, c]);
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.secret, null, { timeout: 900000 });
  const r = { maps: [] };
  const start = async (o, keep) => { await page.evaluate(([o, keep]) => { const T = window.__toegun; T.end && T.end(); window.__safeLast = null; window.__safeTest = o; T.secret('safe'); if (!keep) T.state.practice = true; }, [o, keep]);
    await page.waitForFunction(() => window.__toegun.safe && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; }); };
  const S = () => page.evaluate(() => window.__toegun.safe ? window.__toegun.safe.st() : null);
  const waitEnd = ms => page.waitForFunction(() => window.__safeLast, null, { timeout: ms || 30000 }).catch(() => {});
  const last = async () => { const L = await page.evaluate(() => window.__safeLast); return L && { st: L.st, n: L.n, max: L.max, hint: L.hint, t: L.t, why: await page.evaluate(() => window.__why) }; };
  const grab = (cond, n) => page.evaluate(([cond]) => new Promise(res => { const f = () => { const K = window.__toegun.safe; if (!K) return res(null); const s = K.st(); if (new Function('s', 'return ' + cond)(s)) return res(document.querySelector('.sfb-cv').toDataURL('image/png')); requestAnimationFrame(f); }; f(); }), [cond])
    .then(a => { if (a) fs.writeFileSync(OUT + n + '.png', Buffer.from(a.split(',')[1], 'base64')); return !!a; });
  const key = d => page.click(`.sfb-k[data-k="${d}"]`), guess = async a => { for (const d of a) await key(d); await key('ok'); };
  const wrongs = (code, k) => ALL.filter(a => judge(code, a)[0] < 3).filter((_, i) => i % 97 === 5).slice(0, k);
  const MAPS = ['room', 'shelf', 'vault', 'store', 'sky']; let bad = 0;
  for (let m = 0; m < 5; m++) { const code = [[4, 0, 7], [9, 1, 3], [2, 8, 5], [6, 3, 0], [1, 7, 9]][m]; await start({ map: MAPS[m], code });
    if (m === 0) r.page = await page.evaluate(() => { const a = document.querySelector('.sfb').getBoundingClientRect(), b = document.querySelector('.sfb-cv').getBoundingClientRect(); return { stage: [Math.round(a.width), Math.round(a.height)], cv: [Math.round(b.width), Math.round(b.height)] }; });
    const gs = wrongs(code, 2 + m); gs.unshift([code[1], code[0], (code[2] + 5) % 10].filter((x, i, a) => a.indexOf(x) === i)); if (gs[0].length < 3) gs.shift();
    for (const x of gs.slice(0, 6)) { await guess(x); const s = await S(); const L = s.log[s.log.length - 1], j = judge(code, x); if (L[0] !== x.join('') || L[1] !== j[0] || L[2] !== j[1]) bad++; }
    await key(code[0]); await page.waitForTimeout(450); await grab('true', 's_' + MAPS[m]); if (m === 1) await page.locator('.sfb').screenshot({ path: OUT + 'p_safe.png' }); await key('←'); await guess(code);
    if (m === 0) await grab("s.st === 'won' && s.endT > .8", 's_open'); if (m === 2) await grab("s.st === 'won' && s.endT > 1.45", 's_won'); await waitEnd(); r.maps.push({ m: MAPS[m], ...(await last()) }); }
  r.judgeWrong = bad;
  // 같은 숫자 · 두 자리 확인
  { await start({ map: 'room', code: [1, 2, 3] }); await key(5); await key(5); const a = await S(); await key('ok'); const b = await S(); await key(6); await key(7); await key(8); const d = await S(); r.guard = { dup: a.cur, shortOk: b.n, four: d.cur };
    for (let i = 0; i < 3; i++) await key('←'); r.guard.cleared = (await S()).cur; }
  // 키보드 + 버튼에 초점이 있어도 Enter 한 번만
  { await key(9); await page.keyboard.press('Backspace'); await page.keyboard.type('456'); await page.keyboard.press('Enter'); const a = await S(); await page.keyboard.type('123'); await page.keyboard.press('Enter'); await waitEnd(); r.keyboard = { n1: a.n, ...(await last()) }; }
  // 기회 소진
  { await start({ map: 'sky', code: [5, 0, 9] }); const gs = wrongs([5, 0, 9], 7); let hintAt = null; for (let i = 0; i < 7; i++) { await guess(gs[i]); const s = await S(); if (s && s.hint && hintAt == null) hintAt = i + 1; if (i === 4) { await page.waitForTimeout(300); await grab('true', 's_low'); } } await grab("s.st === 'fail' && s.endT > .9", 's_fail'); await waitEnd(); const L = await last(), m = (L.hint || '').match(/^(\d)번째 자리는 (\d)$/); r.lose = { hintAt, hintTrue: !!m && [5, 0, 9][m[1] - 1] === +m[2], ...L }; }
  // 보상과 다음 업무로 이어짐(실제 판처럼, 이 브라우저는 임시 프로필)
  { const one = async shield => { await start({ map: 'store', code: [1, 2, 3] }, true); await page.evaluate(v => { const s = window.__toegun.state; s.shield = v; s.bonus = 0; }, shield); await guess([1, 2, 3]); await waitEnd(); const a = await page.evaluate(() => ({ shield: window.__toegun.state.shield, bonus: window.__toegun.state.bonus, mis: [...window.__toegun.state.mis] })); await page.waitForFunction(() => !window.__toegun.state.secret && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 30000 }).catch(() => { a.next = 'no'; }); a.nextIdx = await page.evaluate(() => window.__toegun.state.idx); return a; }; r.reward = [await one(0), await one(1)]; }
  // 가만히
  { await start({ map: 'vault', code: [3, 6, 9] }); await page.evaluate(() => { const c = window.__toegun.state.ctx; for (let i = 0; i < 3; i++) c.penalty(20); }); await grab('s.t > 9', 's_hurry'); await waitEnd(40000); r.idle = await last(); }
  // 무작위: 정답 숫자 서로 다름 · 맵
  { let ok = 0; const mp = new Set(), cs = new Set(); for (let i = 0; i < 16; i++) { await start(null); const s = await S(); if (new Set(s.code).size === 3 && s.code.every(x => x >= 0 && x <= 9)) ok++; mp.add(s.map); cs.add(s.code.join('')); } r.random = { ok, maps: mp.size, codes: cs.size }; }
  // 완화
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  { await start({ map: 'shelf', code: [8, 4, 2] }); const gs = wrongs([8, 4, 2], 9); for (const x of gs) await guess(x); await page.waitForTimeout(400); await grab('true', 's_relax'); const s = await S(); await guess([8, 4, 2]); await waitEnd(); r.relax = { afterNine: s.left, ...(await last()) }; }
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); });
  // 난이도: 지금까지 답과 맞는 숫자만 찍는 사람 / 절반은 아무거나 찍는 사람 (7번 · 8번, 귀띔 포함)
  { const sim = (max, slip) => { let w = 0, N = 6000; for (let k = 0; k < N; k++) { const code = ALL[Math.floor(Math.random() * ALL.length)]; let pool = ALL.slice(); for (let n = 1; n <= max; n++) { const g = Math.random() < slip ? ALL[Math.floor(Math.random() * ALL.length)] : pool[Math.floor(Math.random() * pool.length)], j = judge(code, g); if (j[0] === 3) { w++; break; } pool = pool.filter(a => { const q = judge(a, g); return q[0] === j[0] && q[1] === j[1]; }); if (n === 4) { const i = Math.floor(Math.random() * 3); pool = pool.filter(a => a[i] === code[i]); } } } return +(w / N * 100).toFixed(1); }; r.sim = { careful7: sim(7, 0), careful8: sim(8, 0), sloppy7: sim(7, .5), sloppy8: sim(8, .5) }; }
  const FR = () => page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 200) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) }); } })(); }));
  r.frames = {}; for (const mp of ['room', 'vault']) { await start({ map: mp, code: [1, 2, 3] }); r.frames[mp] = await FR(); }
  await page.evaluate(() => { const T = window.__toegun; T.end && T.end(); window.__moleTest = { map: 'night', seed: 5 }; T.play('mole'); T.state.practice = true; }); await page.waitForFunction(() => window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 }); r.moleFrames = await FR();
  await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); });
  r.errs = errs; return r;
}
