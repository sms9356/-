// launch the packaged exe, v9.9: 증명사진 퍼즐 — 실제 마우스 · 실제 방향키로 풀기, 가만히 → 시간 초과, 무대 크기, 프레임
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
  const start = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__slideLast = null; window.__slideTest = ${JSON.stringify(o)}; T.play('slide'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.slide && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50)); return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.slide ? window.__toegun.slide.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 500; i++) { const l = await ask(`JSON.stringify(window.__slideLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 90) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const L = l => l && { st: l.st, moves: l.moves, fit: l.fit, map: l.map, mix: l.mix, t: l.t };
  /* 섞은 길을 거꾸로 = 푸는 순서 */
  const undo = s => s.path.slice(0, -1).reverse();
  // 1) 실제 마우스
  { await start({ map: 'studio', seed: 4 }); const sz = JSON.parse(await ask(`(() => { const a = document.querySelector('.sld').getBoundingClientRect(), b = document.querySelector('.sld-cv').getBoundingClientRect(); return JSON.stringify([[Math.round(a.width), Math.round(a.height)], [b.left, b.top, b.width]]); })()`));
    const fr = await ask(FRX), k = sz[1][2] / 852; for (const c of undo(await ST())) { const x = sz[1][0] + (92 + (c % 3) * 116 + 58) * k, y = sz[1][1] + (104 + ((c / 3) | 0) * 116 + 58) * k; for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }); await sleep(90); }
    out.runs.push({ how: 'real mouse', stageOnPage: sz[0], canvasWidth: Math.round(sz[1][2]), frames: fr, last: L(await waitEnd()) }); }
  // 2) 실제 방향키
  { await start({ map: 'scan', seed: 5 }); const fr = await ask(FRX), s = await ST(); let b = s.blank; const K = { 1: ['ArrowLeft', 37], '-1': ['ArrowRight', 39], 3: ['ArrowUp', 38], '-3': ['ArrowDown', 40] };
    for (const c of undo(s)) { const [code, vk] = K[c - b]; b = c; for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: code, code, windowsVirtualKeyCode: vk }); await sleep(80); } out.runs.push({ how: 'real arrow keys', frames: fr, last: L(await waitEnd()) }); }
  // 3) 가만히
  { await start({ map: 'night', seed: 6 }); out.runs.push({ how: 'no input', last: L(await waitEnd()) }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest68.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
