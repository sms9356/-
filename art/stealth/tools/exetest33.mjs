// launch the packaged exe, play stealth (야간 경비 피하기) with real mouse/keyboard events over CDP, measure frames; every step has a time limit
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

  const info = async () => JSON.parse(await ask(`window.__toegun.stealth ? JSON.stringify(window.__toegun.stealth.info()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const kd = (type, code, key, vk) => send('Input.dispatchKeyEvent', { type, code, key, windowsVirtualKeyCode: vk });
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__stealthTest = ${t}; T.play('stealth'); for (let i = 0; i < 200 && !(T.stealth && T.stealth.info().state === 'PLAYING'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ over: window.__c.over, frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  for (const [m, how] of [[0, 'auto'], [4, 'auto'], [8, 'auto'], [2, 'key'], [6, 'mouse']]) {
    const r = { m, how, ctx: await startG(`{ map: ${m}, seed: ${90 + m}${how === 'auto' ? ', auto: true' : ''} }`) };
    const a = await info();
    if (how === 'key') { await kd('rawKeyDown', 'ArrowUp', 'ArrowUp', 38); await sleep(500); await kd('keyUp', 'ArrowUp', 'ArrowUp', 38); }
    if (how === 'mouse') { const b = JSON.parse(await ask(`JSON.stringify((() => { const c = document.querySelector('.sl-cv').getBoundingClientRect(); return [c.x, c.y, c.width / 852]; })())`));
      const x = b[0] + (a.px + 18 + 80) * b[2], y = b[1] + (a.py + 106) * b[2];
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }); await sleep(400); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 }); }
    if (how === 'auto') { for (let i = 0; i < 120; i++) { await sleep(250); const g = await info(); if (g && g.result) { r.mid = { map: g.map, result: g.result, state: g.state, tG: +g.tG.toFixed(2), char: g.charName }; break; } } await sleep(2600); }
    else await sleep(600);
    const g = await info(); r.before = [a.px, a.py]; r.after = g && [g.px, g.py]; r.res = g && { map: g.map, state: g.state, result: g.result };
    r.frames = await frames(); out.runs.push(r);
  }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest33.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
