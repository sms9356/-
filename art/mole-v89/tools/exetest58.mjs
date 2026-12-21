// launch the packaged exe, v8.9: 지부장 두더지 — 실제 마우스로 지부장 누르기, 직원 누르면 실패 문구, 봇으로 8번, 숫자키, 지부장 그림(상반신 합성) 확인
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
  const start = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__moleLast = null; window.__moleTest = ${JSON.stringify(o)}; T.play('mole'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.mole && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.mole ? window.__toegun.mole.st() : null)`));
  const box = async () => JSON.parse(await ask(`(() => { const r = document.querySelector('.whk-cv').getBoundingClientRect(); return JSON.stringify([r.left, r.top, r.width / 852, r.height / 548]); })()`));
  const waitKind = async kind => { for (let i = 0; i < 200; i++) { const s = await ST(); if (!s || s.st !== 'play') return -1; const k = s.holes.findIndex(h => h.kind === kind && !h.hit && h.age > .1 && h.t > .25); if (k >= 0) return k; await sleep(40); } return -1; };
  const waitEnd = async () => { for (let i = 0; i < 300; i++) { const l = await ask(`JSON.stringify(window.__moleLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  // 1) 실제 마우스: 지부장 누르기, 화면 크기 확인
  { await start({ map: 'morning', seed: 4 }); const b = await box(); const k = await waitKind('boss'); const p = JSON.parse(await ask(`JSON.stringify(window.__toegun.mole.hole(${k}))`)); await click(b[0] + p[0] * b[2], b[1] + p[1] * b[3]); await sleep(300); const s = await ST();
    out.runs.push({ how: 'mouse boss', got: s && s.got, canvasOnPage: [Math.round(b[2] * 852), Math.round(b[3] * 548)], stageOnPage: JSON.parse(await ask(`(() => { const r = document.querySelector('.whk').getBoundingClientRect(); return JSON.stringify([Math.round(r.width), Math.round(r.height)]); })()`)) });
    // 숫자키: 지부장 있는 칸 번호(아래줄 1~3, 가운데 4~6, 뒷줄 7~9)
    const k2 = await waitKind('boss'); const g0 = (await ST()).got; const num = [7, 8, 9, 4, 5, 6, 1, 2, 3][k2]; await send('Input.dispatchKeyEvent', { type: 'keyDown', key: String(num), code: 'Digit' + num, windowsVirtualKeyCode: 48 + num, text: String(num) }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: String(num), code: 'Digit' + num, windowsVirtualKeyCode: 48 + num }); await sleep(250);
    out.runs.push({ how: 'digit key', hole: k2, key: num, before: g0, after: (await ST()).got }); await ask('window.__toegun.end && window.__toegun.end(); 1'); }
  // 2) 실제 마우스: 직원 누르면 실패
  { await start({ map: 'dev', seed: 7 }); const b = await box(); const k = await waitKind('jr'); const p = JSON.parse(await ask(`JSON.stringify(window.__toegun.mole.hole(${k}))`)); await click(b[0] + p[0] * b[2], b[1] + p[1] * b[3]); const last = await waitEnd(); out.runs.push({ how: 'mouse staff', last, why: await ask('window.__why') }); }
  // 3) 마우스 봇: 지부장만 8번
  { await start({ map: 'friday', seed: 11 }); const b = await box(); let last = null;
    for (let i = 0; i < 40 && !last; i++) { const k = await waitKind('boss'); if (k < 0) break; const p = JSON.parse(await ask(`JSON.stringify(window.__toegun.mole ? window.__toegun.mole.hole(${k}) : [0,0])`)); await click(b[0] + p[0] * b[2], b[1] + p[1] * b[3]); await sleep(120); const l = await ask(`JSON.stringify(window.__moleLast)`); if (l && l !== 'null') last = JSON.parse(l); }
    if (!last) last = await waitEnd(); out.runs.push({ how: 'mouse bot', last, why: await ask('window.__why') }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest58.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
