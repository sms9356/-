// launch the packaged exe, v9.8: 캐비닛 자물쇠 — 실제 숫자 키 + Enter · 실제 마우스로 ▲▼ · 열기 성공, 틀린 번호 → 원래 실패 문구, 가만히 → 시간 초과, 무대 크기, 프레임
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
  const start = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__lockLast = null; window.__lockTest = ${JSON.stringify(o)}; T.play('lock'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.lock && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50)); return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.lock ? window.__toegun.lock.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 300; i++) { const l = await ask(`JSON.stringify(window.__lockLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const waitMemo = async () => { for (let i = 0; i < 200; i++) { const s = await ST(); if (!s || s.memo !== 'show') return s; await sleep(60); } };
  const typeKey = async ch => { const enter = ch === '\r'; const p = enter ? { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: '\r' } : { key: ch, code: 'Digit' + ch, windowsVirtualKeyCode: 48 + +ch, text: ch }; await send('Input.dispatchKeyEvent', { type: 'keyDown', ...p }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: p.key, code: p.code, windowsVirtualKeyCode: p.windowsVirtualKeyCode }); await sleep(60); };
  const clickSel = async sel => { const q = JSON.parse(await ask(`(() => { const b = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return JSON.stringify([b.left + b.width / 2, b.top + b.height / 2]); })()`)); for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: q[0], y: q[1], button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }); await sleep(50); };
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 90) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const L = l => l && { st: l.st, why: l.why, code: l.code.join(''), cur: l.cur.join(''), map: l.map, show: l.show, t: l.t };
  // 1) 실제 숫자 키 + Enter · 크기 · 프레임
  { await start({ map: 'hr', seed: 4, staff: '03', code: [4, 0, 2, 6] }); const sz = JSON.parse(await ask(`(() => { const a = document.querySelector('.lkc').getBoundingClientRect(), b = document.querySelector('.lkc-cv').getBoundingClientRect(); return JSON.stringify([[Math.round(a.width), Math.round(a.height)], [Math.round(b.width), Math.round(b.height)]]); })()`));
    const fr = await ask(FRX); await waitMemo(); for (const ch of '4026\r') await typeKey(ch); const last = await waitEnd(); out.runs.push({ how: 'real digit keys + Enter', stageOnPage: sz[0], canvasOnPage: sz[1], frames: fr, last: L(last) }); }
  // 2) 실제 마우스로 ▲▼ · 열기(기밀 문서실)
  { await start({ map: 'secret', seed: 5, staff: '08', code: [0, 9, 4, 7] }); await waitMemo(); const s = await ST(); const fp = ask(FRX);
    for (let i = 0; i < s.n; i++) { let d = (s.code[i] - s.cur[i] + 10) % 10; const up = d <= 5; if (!up) d = 10 - d; for (let k = 0; k < d; k++) await clickSel(`.lkc-ar[data-i="${i}"][data-d="${up ? 1 : -1}"]`); }
    const fr = await fp; await clickSel('.lkc-go'); const last = await waitEnd(); out.runs.push({ how: 'real mouse arrows + open (secret)', frames: fr, last: L(last) }); }
  // 3) 틀린 번호
  { await start({ map: 'office', seed: 6, staff: '05', code: [7, 1, 0, 3] }); await waitMemo(); for (const ch of '7104\r') await typeKey(ch); const last = await waitEnd(); out.runs.push({ how: 'wrong code', last: L(last) }); }
  // 4) 가만히 → 시간 초과
  { await start({ map: 'night', seed: 7, staff: '09', code: [9, 6, 8, 2] }); const last = await waitEnd(); out.runs.push({ how: 'no input', last: L(last) }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest67.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
