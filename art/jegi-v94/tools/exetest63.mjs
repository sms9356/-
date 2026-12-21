// launch the packaged exe, v9.4: 워크숍 제기차기 — 실제 Space · 실제 마우스 클릭으로 8회 성공, 안 차면 실패 문구, 무대 실제 크기, 프레임
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const child = spawn(exe, ['--remote-debugging-port=9353', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)), T = (p, ms, n) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + n)), ms))]);
let out = { launched: false, runs: [] };
try {
  let tabs = null;
  for (let i = 0; i < 60 && !tabs; i++) { await sleep(500); try { tabs = await T((await T(fetch('http://127.0.0.1:9353/json'), 2000, 'fetch')).json(), 2000, 'json'); if (!tabs.length) tabs = null; } catch (e) {} }
  if (!tabs) throw new Error('no debugging endpoint');
  const page = tabs.find(t => t.type === 'page'); out.launched = true;
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await T(new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; }), 5000, 'ws');
  let id = 0; const send = (method, params) => T(new Promise(res => { const my = ++id; const on = ev => { const m = JSON.parse(ev.data); if (m.id === my) { ws.removeEventListener('message', on); res(m.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({ id: my, method, params })); }), 40000, method);
  const ask = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r && r.exceptionDetails ? 'EXC ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r && r.result ? r.result.value : null; };
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
  const click = async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); };
  await sleep(8000); for (let i = 0; i < 240; i++) { try { const ok = await T((async () => { const r = await send('Runtime.evaluate', { expression: '!!(window.__toegun && window.__toegun.ids)', returnByValue: true }); return r && r.result && r.result.value; })(), 5000, 'ready'); if (ok) break; } catch (e) {} await sleep(1000); }
  await ask(`window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message))); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); 1`);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const start = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__jegiLast = null; window.__jegiTest = ${JSON.stringify(o)}; T.play('jegi'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.jegi && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.jegi ? window.__toegun.jegi.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 300; i++) { const l = await ask(`JSON.stringify(window.__jegiLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const key = (type, code, vk) => send('Input.dispatchKeyEvent', { type, key: code, code, windowsVirtualKeyCode: vk });
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 120) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const play = async (fire) => { for (let i = 0, done = false; i < 6000; i++) { const s = await ST(); if (!s || s.st !== 'play') break; if (s.vy > 0) done = false; else if (!done && s.win && s.hold === 0) { await fire(); done = true; } } };
  // 1) 실제 Space · 크기 · 프레임
  { await start({ map: 'night', seed: 4, staff: '03' }); const sz = JSON.parse(await ask(`(() => { const a = document.querySelector('.jge').getBoundingClientRect(), b = document.querySelector('.jge-cv').getBoundingClientRect(); return JSON.stringify([[Math.round(a.width), Math.round(a.height)], [Math.round(b.width), Math.round(b.height)]]); })()`));
    const fp = ask(FRX); await play(async () => { await key('rawKeyDown', 'Space', 32); await key('keyUp', 'Space', 32); }); const fr = await fp;
    const last = await waitEnd(); out.runs.push({ how: 'real Space', stageOnPage: sz[0], canvasOnPage: sz[1], frames: fr, last: last && { st: last.st, n: last.n, t: last.t, miss: last.miss, map: last.map }, why: await ask('window.__why') }); }
  // 2) 실제 마우스 클릭
  { await start({ map: 'snow', seed: 5, staff: '08' }); const r0 = JSON.parse(await ask(`(() => { const r = document.querySelector('.jge-cv').getBoundingClientRect(); return JSON.stringify([r.left, r.top, r.width, r.height]); })()`)); const x = r0[0] + r0[2] * .5, y = r0[1] + r0[3] * .6;
    await mouse('mouseMoved', x, y); const fp = ask(FRX); await play(() => click(x, y)); const fr = await fp;
    const last = await waitEnd(); out.runs.push({ how: 'real mouse click', frames: fr, last: last && { st: last.st, n: last.n, t: last.t, miss: last.miss, map: last.map }, why: await ask('window.__why') }); }
  // 3) 안 참 → 실패 문구
  { await start({ map: 'cherry', seed: 6, staff: '05' }); const last = await waitEnd(); out.runs.push({ how: 'no kick', last: last && { st: last.st, n: last.n, t: last.t }, why: await ask('window.__why') }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest63.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
