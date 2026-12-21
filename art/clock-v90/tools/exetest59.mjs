// launch the packaged exe, v9.0: 칼퇴 타이밍 — 실제 Space · 실제 마우스(버튼)로 정각 성공, 일찍 누르면 실패 문구, 보통 마지막 1초 절전, 무대 실제 크기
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
  const click = async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); };
  await sleep(8000); for (let i = 0; i < 240; i++) { try { const ok = await T((async () => { const r = await send('Runtime.evaluate', { expression: '!!(window.__toegun && window.__toegun.ids)', returnByValue: true }); return r && r.result && r.result.value; })(), 5000, 'ready'); if (ok) break; } catch (e) {} await sleep(1000); }
  await ask(`window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message))); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); 1`);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const start = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__clockLast = null; window.__clockTest = ${JSON.stringify(o)}; T.play('clock'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.clock && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.clock ? window.__toegun.clock.st() : null)`));
  const waitT = async v => { for (let i = 0; i < 400; i++) { const s = await ST(); if (!s || s.st !== 'play' || s.t >= v) return s; await sleep(15); } return null; };
  const waitEnd = async () => { for (let i = 0; i < 300; i++) { const l = await ask(`JSON.stringify(window.__clockLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const space = async () => { await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 }); };
  // 1) 실제 Space 정각 · 절전 확인 · 크기
  { await start({ map: 'sunset', seed: 4, staff: '03', lead: 3.6 }); const sz = JSON.parse(await ask(`(() => { const a = document.querySelector('.ktm').getBoundingClientRect(), b = document.querySelector('.ktm-cv').getBoundingClientRect(); return JSON.stringify([[Math.round(a.width), Math.round(a.height)], [Math.round(b.width), Math.round(b.height)]]); })()`));
    const sl = await waitT(-.8); await waitT(-.1); await space(); const last = await waitEnd(); out.runs.push({ how: 'real Space at -0.1', sleepAt: sl && sl.sleep, stageOnPage: sz[0], canvasOnPage: sz[1], last, why: await ask('window.__why') }); }
  // 2) 실제 마우스로 퇴근 버튼
  { await start({ map: 'friday', seed: 5, staff: '08', lead: 3.6 }); const b = JSON.parse(await ask(`(() => { const r = document.querySelector('.ktm-btn').getBoundingClientRect(); return JSON.stringify([r.left + r.width / 2, r.top + r.height / 2]); })()`)); await waitT(-.1); await click(b[0], b[1]); const last = await waitEnd(); out.runs.push({ how: 'real mouse button at -0.1', last, why: await ask('window.__why') }); }
  // 3) 일찍(1초 전) 실제 Space → 실패 문구
  { await start({ map: 'rain', seed: 6, staff: '05', lead: 3.6 }); await waitT(-1); await space(); const last = await waitEnd(); out.runs.push({ how: 'real Space at -1.0', last, why: await ask('window.__why') }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest59.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
