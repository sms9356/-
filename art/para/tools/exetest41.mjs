// launch the packaged exe, play para (낙하산 퇴근 작전): 진짜 키(← · D) · 진짜 마우스 누르고 있기 확인 + 자동 조종 성공 판 · 프레임 — 단계마다 시간 제한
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
  const info = async () => JSON.parse(await ask(`window.__toegun.para ? JSON.stringify(window.__toegun.para.st()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); window.__paraLast = null; await new Promise(r => setTimeout(r, 300)); window.__paraTest = ${t}; T.play('para');
      for (let i = 0; i < 600 && !(T.para && T.para.st().state === 'PLAY'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.para && T.para.st().state }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const rect = async sel => JSON.parse(await ask(`JSON.stringify((() => { const r = document.querySelectorAll(${JSON.stringify(sel)}); const e = r[r.length - 1].getBoundingClientRect(); return [e.x, e.y, e.width, e.height]; })())`));
  const mouse = (type, x, y, b) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const KC = { ArrowLeft: 37, ArrowRight: 39, KeyA: 65, KeyD: 68 };
  const keyDown = code => send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: code.startsWith('Key') ? code.slice(3).toLowerCase() : code, code, windowsVirtualKeyCode: KC[code] });
  const keyUp = code => send('Input.dispatchKeyEvent', { type: 'keyUp', key: code.startsWith('Key') ? code.slice(3).toLowerCase() : code, code, windowsVirtualKeyCode: KC[code] });
  const waitEnd = async ms => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await info(); if (!s || s.state !== 'PLAY') return s; await sleep(150); } return await info(); };

  /* 1) 진짜 입력: ← 키 · D 키 · 오른쪽 버튼 마우스 누르고 있기 · 화면 왼쪽 누르고 있기 → 이후 손 놓고 결과 */
  { const r = { mode: 'real input', ctx: await startG(`{ seed: 41, diff: 'easy', map: 0, chute: 3, char: 7 }`), steps: [] };
    const rec = async n => { const s = await info(); r.steps.push([n, s.x, s.vx, s.state]); };
    await ask(`(() => { window.__plog = []; const t0 = performance.now(); for (const ty of ['pointerdown','pointerup','pointercancel','lostpointercapture','blur','focus']) window.addEventListener(ty, e => window.__plog.push([ty, Math.round(performance.now() - t0), e.target && (e.target.className || e.target.tagName)]), true); return 1; })()`);
    await rec('start'); await keyDown('ArrowLeft'); await sleep(300); await rec('← 300ms'); await keyUp('ArrowLeft'); await sleep(250); await rec('놓음');
    await keyDown('KeyD'); await sleep(300); await rec('D 300ms'); await keyUp('KeyD'); await sleep(250); await rec('놓음');
    const [x, y, w, h] = await rect('.pc-btn'); await mouse('mouseMoved', x + w / 2, y + h / 2); await mouse('mousePressed', x + w / 2, y + h / 2, 1); await sleep(300); await rec('오른쪽 버튼 300ms'); await mouse('mouseReleased', x + w / 2, y + h / 2); await sleep(250); await rec('놓음');
    const [px, py, pw, ph] = await rect('.pc-play'); await mouse('mouseMoved', px + pw * .2, py + ph / 2); await mouse('mousePressed', px + pw * .2, py + ph / 2, 1); await sleep(300); await rec('화면 왼쪽 300ms'); await mouse('mouseReleased', px + pw * .2, py + ph / 2); await sleep(250); await rec('놓음');
    r.log = JSON.parse(await ask(`JSON.stringify(window.__plog)`)); r.end = await waitEnd(20000); await sleep(3500); r.last = JSON.parse(await ask(`JSON.stringify(window.__paraLast && { state: window.__paraLast.state, hit: window.__paraLast.hit, kind: window.__paraLast.kind, cov: window.__paraLast.cov })`)); r.frames = await frames(); out.runs.push(r); }
  /* 2) 자동 조종 두 판(지도 · 낙하산 다르게): 성공 화면까지 · 프레임 */
  for (const t of [`{ seed: 42, diff: 'normal', map: 1, chute: 6, char: 8, auto: 1 }`, `{ seed: 43, diff: 'hard', map: 4, chute: 9, char: 0, auto: 1 }`]) {
    const r = { mode: 'auto', ctx: await startG(t) }; r.end = await waitEnd(25000); await sleep(3500);
    r.last = JSON.parse(await ask(`JSON.stringify(window.__paraLast && { state: window.__paraLast.state, t: window.__paraLast.t, map: window.__paraLast.map, chute: window.__paraLast.chute, events: window.__paraLast.events, tries: window.__paraLast.tries, genMs: window.__paraLast.genMs })`));
    r.frames = await frames(); out.runs.push(r); }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest41.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
