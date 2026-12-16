// launch the packaged exe, play cubes (지력상사 재고 실사) with real mouse drag / keys / clicks over CDP, measure frames; every step has a time limit
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const child = spawn(exe, ['--remote-debugging-port=9353', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)), T = (p, ms, n) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + n)), ms))]);
let out = { launched: false, runs: [] };
try {
  let tabs = null;
  for (let i = 0; i < 30 && !tabs; i++) { await sleep(500); try { tabs = await T((await T(fetch('http://127.0.0.1:9353/json'), 2000, 'fetch')).json(), 2000, 'json'); if (!tabs.length) tabs = null; } catch (e) {} }
  if (!tabs) throw new Error('no debugging endpoint');
  const page = tabs.find(t => t.type === 'page'); out.launched = true;
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await T(new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; }), 5000, 'ws');
  let id = 0; const send = (method, params) => T(new Promise(res => { const my = ++id; const on = ev => { const m = JSON.parse(ev.data); if (m.id === my) { ws.removeEventListener('message', on); res(m.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({ id: my, method, params })); }), 40000, method);
  const ask = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r && r.exceptionDetails ? 'EXC ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r && r.result ? r.result.value : r; };
  const info = async () => JSON.parse(await ask(`window.__toegun.cubes ? JSON.stringify(window.__toegun.cubes.st()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); delete T.cubes; await new Promise(r => setTimeout(r, 300)); window.__cubesTest = ${t}; T.play('cubes');
      for (let i = 0; i < 600 && !(T.cubes && T.cubes.st().phase === 'play'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.cubes.st().phase }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ over: window.__c.over, frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const rect = async sel => JSON.parse(await ask(`JSON.stringify((() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })())`));
  const mouse = (type, x, y, b) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const click = async ([x, y, w, h]) => { const cx = x + w / 2, cy = y + h / 2; await mouse('mouseMoved', cx, cy); await mouse('mousePressed', cx, cy, 1); await sleep(60); await mouse('mouseReleased', cx, cy); };
  const key = async (k, code, ms) => { await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code: k, windowsVirtualKeyCode: code }); await sleep(ms); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: code }); };
  const ang = a => +((a + 360) % 360).toFixed(1);
  for (const [diff, seed, map, good] of [['normal', 101, 0, true], ['hard', 202, 3, true], ['easy', 303, 4, false]]) {
    const r = { diff, seed, map, ctx: await startG(`{ diff: '${diff}', seed: ${seed}, map: ${map} }`) };
    let g = await info(); r.answer = g.answer; r.options = g.options; r.meshes = g.meshes; r.pattern = g.pattern.id;
    /* 진짜 마우스 드래그 */
    const cv = await rect('.iv-3d'), k = cv[2] / 852; let a0 = (await info()).angle;
    await mouse('mouseMoved', cv[0] + cv[2] / 2, cv[1] + cv[3] / 2); await mouse('mousePressed', cv[0] + cv[2] / 2, cv[1] + cv[3] / 2, 1);
    for (let i = 1; i <= 10; i++) { await mouse('mouseMoved', cv[0] + cv[2] / 2 + i * 10 * k, cv[1] + cv[3] / 2, 1); await sleep(16); }
    await mouse('mouseReleased', cv[0] + cv[2] / 2 + 100 * k, cv[1] + cv[3] / 2); r.drag100 = ang((await info()).angle - a0);
    /* 진짜 키 → 0.5초 */
    a0 = (await info()).angle; await key('ArrowLeft', 37, 500); r.keyL = ang((await info()).angle - a0);
    /* 진짜 버튼: 자동 정지 · 오른쪽 */
    await click(await rect('.iv-ctl button:nth-of-type(2)')); g = await info(); r.autoOff = !g.auto;
    a0 = g.angle; await click(await rect('.iv-ctl button:nth-of-type(3)')); await sleep(500); r.btnR = ang((await info()).angle - a0);
    await click(await rect('.iv-ctl button:nth-of-type(2)')); r.autoOn = (await info()).auto;
    await sleep(2000); a0 = (await info()).angle; await sleep(1000); r.auto1s = ang(((await info()).angle - a0) * g.dir);
    /* 진짜 마우스로 보기 클릭 */
    g = await info(); const v = good ? g.answer : g.options.find(x => x !== g.answer), i = g.options.indexOf(v);
    await click(await rect(`.iv-opt:nth-of-type(${i + 1})`)); r.chose = v; r.chosen = (await info()).chosen;
    const t0 = Date.now(); while (Date.now() - t0 < 9000) { const s = await info(); if (!s) break; await sleep(150); }
    r.stage = await ask(`document.querySelector('.stage').className`); r.frames = await frames(); r.endText = await ask(`(document.body.innerText.match(/상자는 \\d+개였습니다[^\\n]*/) || ['(성공)'])[0]`);
    out.runs.push(r); await sleep(3000);
  }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest39.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
