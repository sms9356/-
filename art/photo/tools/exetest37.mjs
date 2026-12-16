// launch the packaged exe, play photo (워크숍 단체사진) with real mouse/keyboard events over CDP, measure frames; every step has a time limit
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

  const info = async () => JSON.parse(await ask(`window.__toegun.photo ? (() => { const P = window.__toegun.photo, s = P.st(), sp = P.spans(s.t, s.t + 2)[0]; return JSON.stringify(Object.assign(s, { ok: P.judge().ok, rem: sp && sp[0] <= s.t + .011 ? sp[1] - s.t : 0 })); })() : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); delete T.photo; await new Promise(r => setTimeout(r, 300)); window.__photoTest = ${t}; T.play('photo');
      for (let i = 0; i < 600 && !(T.photo && T.photo.st().ready); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.photo.st().state }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ over: window.__c.over, frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const clickXY = async ([x, y]) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }); await sleep(60); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 }); };
  for (const [diff, seed] of [['normal', 101], ['hard', 202], ['easy', 303]]) {
    const r = { diff, seed, ctx: await startG(`{ diff: '${diff}', seed: ${seed} }`), clicks: 0 };
    const t0 = Date.now(); let last = null;
    while (Date.now() - t0 < 30000) {
      const g = await info(); if (!g || g.state !== 'PLAYING') { r.end = g ? g.state : 'gone'; break; } last = g;
      if (g.lock === 0 && g.ok && g.rem > .35) { const rc = JSON.parse(await ask(`JSON.stringify((() => { const r = document.querySelector('.gp-vf').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })())`));
        await clickXY([rc[0] + rc[2] * .5, rc[1] + rc[3] * .8]); r.clicks++; await sleep(200); continue; }
      await sleep(40);
    }
    r.last = last && { shots: last.shots, mouse: last.cov.mouse, t: +last.t.toFixed(2), rem: last.rem }; r.stage = await ask(`document.querySelector('.stage').className`);
    r.frames = await frames(); out.runs.push(r); await sleep(2500);
  }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest37.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
