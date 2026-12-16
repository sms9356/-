// launch the packaged exe, play chat (지부장님의 메시지) with real mouse clicks / number keys over CDP, measure frames; every step has a time limit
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
  const info = async () => JSON.parse(await ask(`window.__toegun.chat ? JSON.stringify(window.__toegun.chat.st()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); delete T.chat; window.__chatLast = null; await new Promise(r => setTimeout(r, 300)); window.__chatTest = ${t}; T.play('chat');
      for (let i = 0; i < 600 && !(T.chat && T.chat.st().state === 'PLAYING'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.chat && T.chat.st().state }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ over: window.__c.over, frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const rect = async sel => JSON.parse(await ask(`JSON.stringify((() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })())`));
  const mouse = (type, x, y, b) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const click = async ([x, y, w, h]) => { const cx = x + w / 2, cy = y + h / 2; await mouse('mouseMoved', cx, cy); await mouse('mousePressed', cx, cy, 1); await sleep(60); await mouse('mouseReleased', cx, cy); };
  const key = async (k, code) => { await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code: 'Digit' + k, windowsVirtualKeyCode: code, text: k }); await sleep(50); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code: 'Digit' + k, windowsVirtualKeyCode: code }); };
  /* 3판: 첨부(마우스 · 성공) · 연속 질문 3단계(키 · 성공) · 단체방(마우스 · 실패) */
  for (const [sid, mode, good] of [['W04', 'mouse', true], ['DC1', 'key', true], ['D07', 'mouse', false]]) {
    const r = { sid, mode, good, ctx: await startG(`{ id: '${sid}' }`) };
    let g = await info(); r.diff = g.diff; r.nodes = g.nodes; r.bg = g.bg;
    if (sid === 'W04') { await click(await rect('.jm-att')); await sleep(400); r.attOpen = await ask(`!!document.querySelector('.jm-modal')`); await click(await rect('.jm-modal h5 button')); await sleep(200); r.attClosed = await ask(`!document.querySelector('.jm-modal')`); }
    r.steps = [];
    for (let k = 0; k < 3; k++) {
      g = await info(); if (!g || g.state !== 'PLAYING') break;
      const a = await ask(`window.__toegun.chat.answer()`), last = g.k === g.nodes - 1, i = !good && last ? [0, 1, 2].find(x => x !== a) : a;
      if (mode === 'key') await key(String(i + 1), 49 + i); else await click(await rect(`.jm-opt[data-i="${i + 1}"]`));
      await sleep(120); const s2 = await info(); r.steps.push({ k: g.k, picked: s2 && s2.picked.length, state: s2 && s2.state });
      if (!last) { const t0 = Date.now(); while (Date.now() - t0 < 12000) { const s = await info(); if (s && s.state === 'PLAYING' && s.k === k + 1) break; await sleep(150); } }
    }
    const t0 = Date.now(); while (Date.now() - t0 < 9000) { const s = await info(); if (!s) break; await sleep(150); }
    r.last = JSON.parse(await ask(`JSON.stringify(window.__chatLast)`)); r.stage = await ask(`document.querySelector('.stage').className`); r.frames = await frames();
    r.endText = await ask(`(document.body.innerText.match(/“[^”]*”\\n[^\\n]*/) || ['(성공)'])[0]`);
    out.runs.push(r); await sleep(3000);
  }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest40.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
