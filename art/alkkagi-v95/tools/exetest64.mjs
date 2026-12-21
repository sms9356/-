// launch the packaged exe, v9.5: 책상 알까기 — 실제 마우스 끌기로 성공, 내 돌 떨어뜨리기 실패 문구, 무대 실제 크기, 프레임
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
  const start = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__alkkagiLast = null; window.__alkkagiTest = ${JSON.stringify(o)}; T.play('alkkagi'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.alkkagi && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.alkkagi ? window.__toegun.alkkagi.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 300; i++) { const l = await ask(`JSON.stringify(window.__alkkagiLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const key = (type, code, vk) => send('Input.dispatchKeyEvent', { type, key: code, code, windowsVirtualKeyCode: vk });
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 120) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const plan = mode => ask(`(() => { const K = window.__toegun.alkkagi; let b = null; for (let a = 0; a < 360; a += 3) for (let d = 8; d <= 46; d += 3) { const dx = Math.cos(a * Math.PI / 180) * d, dy = Math.sin(a * Math.PI / 180) * d, s = K.sim(dx, dy); if (!s) continue; const sc = (${mode === 'suicide' ? 1 : 0} ? (s.meOut ? 100 : 0) : (3 - s.left) * 10 - (s.meOut ? 100 : 0)) - d * .01; if (!b || sc > b.sc) b = { sc, dx, dy }; }
      const m = K.st().stones[0], q = document.querySelector('.akg-cv').getBoundingClientRect(), C = (x, y) => { const [X, Y] = K.toStage(x, y); return [q.left + X / 852 * q.width, q.top + Y / 548 * q.height]; }; return JSON.stringify([C(m.x, m.y), C(m.x - b.dx, m.y - b.dy)]); })()`).then(JSON.parse);
  const dragShot = async mode => { const [[ax, ay], [bx, by]] = await plan(mode); await mouse('mouseMoved', ax, ay); await mouse('mousePressed', ax, ay); for (let i = 1; i <= 8; i++) await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: ax + (bx - ax) * i / 8, y: ay + (by - ay) * i / 8, button: 'left', buttons: 1 }); await mouse('mouseReleased', bx, by);
    for (let i = 0; i < 200; i++) { await sleep(100); const s = await ST(); if (!s || s.st !== 'play' || !s.moving) break; } };
  // 1) 실제 마우스 끌기로 끝까지 · 크기 · 프레임
  { await start({ map: 'dev', seed: 4, staff: '03' }); const sz = JSON.parse(await ask(`(() => { const a = document.querySelector('.akg').getBoundingClientRect(), b = document.querySelector('.akg-cv').getBoundingClientRect(); return JSON.stringify([[Math.round(a.width), Math.round(a.height)], [Math.round(b.width), Math.round(b.height)]]); })()`));
    let fr = null; for (let k = 0; k < 4; k++) { const s = await ST(); if (!s || s.st !== 'play') break; const fp = k === 0 ? ask(FRX) : null; await dragShot(); if (fp) fr = await fp; }
    const last = await waitEnd(); out.runs.push({ how: 'real mouse drag', stageOnPage: sz[0], canvasOnPage: sz[1], frames: fr, last: last && { st: last.st, shots: last.shots, left: last.left, hits: last.hits, hv: last.hv, map: last.map }, why: await ask('window.__why') }); }
  // 2) 다른 맵에서 한 번 더(실제 마우스)
  { await start({ map: 'roof', seed: 5, staff: '08' }); let fr = null; for (let k = 0; k < 4; k++) { const s = await ST(); if (!s || s.st !== 'play') break; const fp = k === 0 ? ask(FRX) : null; await dragShot(); if (fp) fr = await fp; }
    const last = await waitEnd(); out.runs.push({ how: 'real mouse drag (roof)', frames: fr, last: last && { st: last.st, shots: last.shots, left: last.left, map: last.map }, why: await ask('window.__why') }); }
  // 3) 내 돌을 일부러 떨어뜨림 → 실패 문구
  { await start({ map: 'lounge', seed: 6, staff: '05' }); await dragShot('suicide'); const last = await waitEnd(); out.runs.push({ how: 'self out', last: last && { st: last.st, shots: last.shots }, why: await ask('window.__why') }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest64.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
