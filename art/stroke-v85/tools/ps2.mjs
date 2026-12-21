// 한붓 결재선 v8.5 — 배치도 5곳: 방향키 · 클릭 · 끌기로 끝까지 성공, 옆 칸 아닌 곳 무시, 한 칸 되돌리기, 막다른 칸 표시, R 처음부터, 완화 4×3, 판 생성 검사, 프레임, 오류
import fs from 'node:fs';
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text()); });
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 240000 });
  const start = async (o, relax) => { await page.evaluate(([o, relax]) => { const T = window.__toegun; T.end && T.end(); window.__strokeLast = null; window.__strokeTest = o; if (relax) document.querySelector('#b-relax').click(); T.play('stroke'); T.state.practice = true; }, [o, relax]);
    await page.waitForFunction(() => window.__toegun.stroke && window.__toegun.state.ctx && window.__toegun.state.ctx.started, null, { timeout: 20000 });
    await page.evaluate(() => { const c = window.__toegun.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; });
    const b = await page.evaluate(() => { const r = document.querySelector('.rt-cv').getBoundingClientRect(), G = window.__toegun.stroke.geo; return [r.left, r.top, r.width / 852, r.height / 548, G.ox, G.oy, G.cs]; });
    const s = await ST(); return { P: (x, y) => [b[0] + x * b[2], b[1] + y * b[3]], C: i => [b[0] + (b[4] + (i % s.GW) * b[6] + b[6] / 2) * b[2], b[1] + (b[5] + Math.floor(i / s.GW) * b[6] + b[6] / 2) * b[3]] }; };
  const grab = async n => { const url = await page.evaluate(() => document.querySelector('.rt-cv').toDataURL('image/png')); fs.writeFileSync(OUT + n + '.png', Buffer.from(url.split(',')[1], 'base64')); };
  const ST = () => page.evaluate(() => window.__toegun.stroke ? window.__toegun.stroke.st() : null);
  const arrow = (a, b, GW) => { const dx = b % GW - a % GW, dy = Math.floor(b / GW) - Math.floor(a / GW); return dx === 1 ? 'ArrowRight' : dx === -1 ? 'ArrowLeft' : dy === 1 ? 'ArrowDown' : 'ArrowUp'; };
  const r = { maps: [] };
  for (let m = 0; m < 5; m++) { const how = ['key', 'click', 'key', 'click', 'drag'][m], G = await start({ map: m, staff: ['03', '05', '07', '09', '02'][m], seed: 17 + m * 5 }); let s = await ST(); const sol = s.sol, chk = {};
    if (m === 0) { await page.mouse.move(...G.C(sol[1])); await page.waitForTimeout(250); await grab('s_ready'); }
    if (m === 1) { /* 옆 칸 아닌 곳 클릭 → 무시 */ const far = [...Array(s.N).keys()].find(j => j !== sol[0] && Math.abs(j % s.GW - sol[0] % s.GW) + Math.abs(Math.floor(j / s.GW) - Math.floor(sol[0] / s.GW)) > 1); await page.mouse.click(...G.C(far)); chk.farIgnored = (await ST()).path.length === 1;
      /* 한 칸 갔다가 되돌리기 */ await page.mouse.click(...G.C(sol[1])); await page.mouse.click(...G.C(sol[2])); const l3 = (await ST()).path.length; await page.mouse.click(...G.C(sol[1])); chk.undo = [l3, (await ST()).path.length].join('→'); }
    if (how === 'drag') { await page.mouse.move(...G.C(sol[0])); await page.mouse.down(); for (let i = 1; i < sol.length; i++) { const [ax, ay] = G.C(sol[i - 1]), [bx, by] = G.C(sol[i]); for (let k = 1; k <= 4; k++) await page.mouse.move(ax + (bx - ax) * k / 4, ay + (by - ay) * k / 4); } await page.mouse.up(); }
    else { s = await ST(); for (let i = s.path.length; i < sol.length; i++) { if (how === 'key') await page.keyboard.press(arrow(sol[i - 1], sol[i], s.GW)); else await page.mouse.click(...G.C(sol[i])); if (m === 0 && i === 9) { await page.waitForTimeout(120); await grab('s_mid'); } } }
    if (m === 3) { await page.waitForTimeout(350); await grab('s_won'); }
    await page.waitForTimeout(1500);
    r.maps.push({ m, how, ...chk, last: await page.evaluate(() => window.__strokeLast), why: await page.evaluate(() => window.__why) }); }
  /* 막다른 칸 → 표시, R → 처음부터, 그다음 정답으로 끝까지 */
  { const G = await start({ map: 2, staff: '06', seed: 23 }); let s = await ST(); const GW = s.GW; let steps = 0;
    /* 막히는 길을 찾아(무작위 걷기, 칸을 다 채우기 전에 막힘) 그대로 누름 */
    const walk = (() => { for (let tr = 0; tr < 2000; tr++) { const p = [s.start]; for (;;) { const cur = p[p.length - 1], nb = [cur - 1, cur + 1, cur - GW, cur + GW].filter(j => j >= 0 && j < s.N && (Math.abs(j - cur) === GW || Math.floor(j / GW) === Math.floor(cur / GW)) && !p.includes(j)); if (!nb.length) break; p.push(nb[Math.floor(Math.random() * nb.length)]); } if (p.length >= 8 && p.length < s.N) return p; } return null; })();
    for (let i = 1; i < walk.length; i++) { await page.keyboard.press(arrow(walk[i - 1], walk[i], GW)); steps++; }
    s = await ST(); await page.waitForTimeout(250); await grab('s_stuck'); const dead = { stuck: s.stuck, len: s.path.length, N: s.N, steps };
    await page.keyboard.press('KeyR'); const afterR = await ST(); dead.afterR = afterR.path.length; dead.resets = afterR.resets;
    for (let i = 1; i < afterR.sol.length; i++) await page.keyboard.press(arrow(afterR.sol[i - 1], afterR.sol[i], GW));
    await page.waitForTimeout(1500); dead.last = await page.evaluate(() => window.__strokeLast); r.dead = dead; }
  /* 완화 4×3 */
  { const G = await start({ map: 4, staff: '10', seed: 31 }, true); const s = await ST(); await grab('s_relax'); r.relax = { GW: s.GW, GH: s.GH, N: s.N };
    for (let i = 1; i < s.sol.length; i++) await page.mouse.click(...G.C(s.sol[i])); await page.waitForTimeout(1500); r.relax.last = await page.evaluate(() => window.__strokeLast);
    await page.evaluate(() => { window.__toegun.end && window.__toegun.end(); document.querySelector('#b-relax').click(); }); }
  /* 판 생성 검사: 시드 200개 — 정답 길이 = 칸 수, 옆 칸끼리만, 겹침 없음, 출발 칸 = 정답 첫 칸 */
  r.gen = await page.evaluate(async () => { const T = window.__toegun; let bad = 0; const starts = new Set(); for (let sd = 1; sd <= 200; sd++) { T.end && T.end(); window.__strokeTest = { map: sd % 5, staff: '02', seed: sd }; T.play('stroke');
      for (let i = 0; i < 400 && !(T.stroke); i++) await new Promise(r => setTimeout(r, 20)); if (!T.stroke) { bad++; continue; } const s = T.stroke.st(), p = s.sol; starts.add(s.start);
      let ok = p.length === s.N && new Set(p).size === s.N && p[0] === s.start && s.path.length === 1 && s.path[0] === s.start; for (let i = 1; i < p.length && ok; i++) { const a = p[i - 1], b = p[i]; ok = Math.abs(a % s.GW - b % s.GW) + Math.abs(Math.floor(a / s.GW) - Math.floor(b / s.GW)) === 1; } if (!ok) bad++; }
    T.end && T.end(); return { seeds: 200, bad, distinctStarts: starts.size }; });
  { await start({ map: 1, staff: '08', seed: 5 }); r.frames = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(), n = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++n < 150) requestAnimationFrame(f); else { a.sort((p, q) => p - q); res({ p50: +a[75].toFixed(1), p95: +a[142].toFixed(1) }); } })(); })); }
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  r.errs = errs; return r;
}
