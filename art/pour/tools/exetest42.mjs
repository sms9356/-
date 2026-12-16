// launch the packaged exe, play pour (탕비실 커피 심부름): 진짜 Space · 진짜 마우스(꾹 누르기 버튼 · 화면) 누르고 떼기 판정 + 자동 붓기 성공 판 · 프레임 — 단계마다 시간 제한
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
  let id = 0; const send = (method, params) => T(new Promise(res => { const my = ++id; const on = ev => { const m = JSON.parse(ev.data); if (m.id === my) { ws.removeEventListener('message', on); res(m.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({ id: my, method, params })); }), 15000, method);
  const ask = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r && r.exceptionDetails ? 'EXC ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r && r.result ? r.result.value : null; };
  const info = async () => JSON.parse(await ask(`window.__toegun.pour ? JSON.stringify(window.__toegun.pour.st()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length, webgl: !!document.createElement('canvas').getContext('webgl') })`);
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__pourTest = ${t}; T.play('pour');
      for (let i = 0; i < 600 && !(T.pour && T.pour.st().phase === 'ready'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.pour && T.pour.st().phase, po: !!document.querySelector('.po-3d') }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const rect = async sel => JSON.parse(await ask(`JSON.stringify((() => { const r = document.querySelectorAll(${JSON.stringify(sel)}); const e = r[r.length - 1].getBoundingClientRect(); return [e.x, e.y, e.width, e.height]; })())`));
  const mouse = (type, x, y, b) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const keyDown = () => send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: ' ' });
  const keyUp = () => send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 });
  const waitPhase = async (ph, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await info(); if (!s || ph.includes(s.phase)) return s; await sleep(60); } return await info(); };
  const fixed = `seed: 51, diff: 'normal', cups: ['paper', 'logo', 'glass'], events: [null, null, null], targets: [.6, .6, .6]`;

  /* 1) 진짜 Space: 누르고 있다가 수위가 목표에 가까울 때 떼기 → 판정 */
  { const r = { mode: 'real Space', ctx: await startG(`{ ${fixed}, map: 0, disp: 0 }`), steps: [] };
    await keyDown(); await sleep(300); let s = await info(); r.steps.push(['Space 300ms', s.phase, s.f, s.stream]);
    for (let i = 0; i < 200; i++) { s = await info(); if (!s || s.f >= .585) break; await sleep(15); }
    await keyUp(); await sleep(150); s = await info(); r.steps.push(['뗌', s.phase, s.f, s.grades.map(g => g.grade + ' ' + g.f)]);
    /* 2) 진짜 마우스: 꾹 누르기 버튼 */
    s = await waitPhase(['ready'], 5000); const [x, y, w, h] = await rect('.po-hold'); await mouse('mouseMoved', x + w / 2, y + h / 2); await mouse('mousePressed', x + w / 2, y + h / 2, 1);
    await sleep(300); s = await info(); r.steps.push(['버튼 300ms', s.phase, s.f, s.cov.btn]);
    for (let i = 0; i < 200; i++) { s = await info(); if (!s || s.f >= .585) break; await sleep(15); }
    await mouse('mouseReleased', x + w / 2, y + h / 2); await sleep(150); s = await info(); r.steps.push(['뗌', s.phase, s.f, s.grades.map(g => g.grade + ' ' + g.f)]);
    /* 3) 진짜 마우스: 화면(컵) 누르기 */
    s = await waitPhase(['ready'], 5000); const [cx, cy, cw, ch] = await rect('.po-3d'); await mouse('mouseMoved', cx + cw / 2, cy + ch * .6); await mouse('mousePressed', cx + cw / 2, cy + ch * .6, 1);
    await sleep(300); s = await info(); r.steps.push(['화면 300ms', s.phase, s.f, s.cov.mouse]);
    for (let i = 0; i < 200; i++) { s = await info(); if (!s || s.f >= .585) break; await sleep(15); }
    await mouse('mouseReleased', cx + cw / 2, cy + ch * .6); await sleep(150); s = await info(); r.steps.push(['뗌', s.phase, s.f, s.grades.map(g => g.grade + ' ' + g.f)]);
    r.end = await waitPhase(['end'], 6000); r.frames = await frames(); await sleep(2500); r.after = await ask(`document.querySelector('.stage') && document.querySelector('.stage').dataset.state || null`); out.runs.push(r); }
  /* 4) 자동 붓기 두 판(지도 · 정수기 다르게): 성공까지 · 프레임 */
  for (const t of [`{ seed: 52, diff: 'normal', map: 2, disp: 4, auto: { react: 0, lead: 0, start: .3 } }`, `{ seed: 53, diff: 'hard', map: 3, disp: 2, auto: { react: 0, lead: 0, start: .3 } }`]) {
    const r = { mode: 'auto', ctx: await startG(t) }; r.end = await waitPhase(['end'], 25000); r.frames = await frames(); await sleep(2500); out.runs.push(r); }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest42.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
