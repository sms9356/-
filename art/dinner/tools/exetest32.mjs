// launch the packaged exe, play dinner (갑작스러운 회식) with real mouse/keyboard events over CDP, measure frames; every step has a time limit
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
  const ask = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r && r.exceptionDetails) globalThis.__lastExc = expr.slice(0, 160) + " :: " + JSON.stringify(r.exceptionDetails).slice(0, 500); return r && r.exceptionDetails ? 'EXC ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r && r.result ? r.result.value : r; };

  const info = async () => JSON.parse(await ask(`window.__toegun.dinner ? JSON.stringify(window.__toegun.dinner.info()) : 'null'`));
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const key = async n => { const k = String(n); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code: 'Digit' + k, text: k, windowsVirtualKeyCode: 48 + n }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: 'Digit' + k, windowsVirtualKeyCode: 48 + n }); };
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__dinnerTest = ${t}; T.play('dinner'); for (let i = 0; i < 200 && !(T.dinner && T.dinner.info().state === 'PLAYING'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ over: window.__c.over, frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  for (const [m, how] of [[0, 'mouse'], [1, 'mouse'], [2, 'key'], [3, 'mouse'], [4, 'wrong']]) {
    const r = { m, how, ctx: await startG(`{ map: ${m}, seed: ${70 + m} }`) };
    await sleep(1200);                                                 // 프레임 측정용으로 잠깐 그대로
    const f = await info(); const d = how === 'wrong' ? [0, 1, 2, 3, 4].find(x => x !== f.ans) : f.ans;
    if (how === 'key') await key(d + 1);
    else { const b = JSON.parse(await ask(`JSON.stringify((() => { const r = document.querySelector('.dn-pick[data-d="${d}"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })())`));
      await mouse('mouseMoved', b[0], b[1]); await mouse('mousePressed', b[0], b[1]); await sleep(40); await mouse('mouseReleased', b[0], b[1]); }
    await sleep(150); const g = await info();
    r.pick = g && { map: g.mapName, ans: g.ans, pickD: g.pickD, result: g.result, state: g.state };
    await sleep(1800); r.cov = await ask(`JSON.stringify((window.__dinnerCov || { cbs: [] }).cbs.slice(-1))`); r.frames = await frames(); out.runs.push(r);
  }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest32.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
