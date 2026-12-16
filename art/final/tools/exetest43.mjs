// launch the packaged exe, play final(지부장님, 먼저 퇴근하겠습니다!): 진짜 마우스로 낱말 클릭 → 움직이는 퇴근하기 버튼 클릭 → 승리 · 함정 실패 · 연습 Backspace · 프레임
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
  const info = async () => JSON.parse(await ask(`window.__toegun.final ? JSON.stringify(window.__toegun.final.st()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length, name: window.__toegun.ids.includes('final') })`);
  const startG = async (t, practice) => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__finalTest = ${t}; T.play('final'); ${practice ? 'T.state.practice = true;' : ''}
      for (let i = 0; i < 600 && !(T.final && T.final.st().phase === 'say'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.final && T.final.st().phase }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const mouse = (type, x, y, b) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: b ? 1 : 0, clickCount: type === 'mouseMoved' ? 0 : 1 });
  const click = async (x, y) => { await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y, 1); await mouse('mouseReleased', x, y); };
  const clickId = async idd => { const r = JSON.parse(await ask(`JSON.stringify(window.__toegun.final.rect(${JSON.stringify(idd)}))`)); await click(r.x + r.width / 2, r.y + r.height / 2); };
  const waitPhase = async (ph, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { const s = await info(); if (!s || ph.includes(s.phase)) return s; await sleep(50); } return await info(); };
  const failWhy = async () => { for (let i = 0; i < 80; i++) { const w = await ask(`(() => { const e = document.querySelector('#f-why'); return e && e.offsetParent ? e.textContent : '' })()`); if (w) return w; await sleep(100); } return null; };

  /* 1) 진짜 마우스 승리 두 판(보통 · 어려움) */
  for (const t of [`{ seed: 61, diff: 'normal', pattern: 'zigzag' }`, `{ seed: 62, diff: 'hard', pattern: 'burst' }`]) {
    const r = { mode: 'real mouse win', ctx: await startG(t) }; const ans = JSON.parse(await ask(`JSON.stringify(window.__toegun.final.answer())`));
    for (const a of ans) { await clickId(a); await sleep(80); }
    let s = await info(); r.said = s.said === s.sentence; s = await waitPhase(['exit'], 5000); await sleep(300);
    let tries = 0; for (; tries < 6; tries++) { const e = JSON.parse(await ask(`JSON.stringify(window.__toegun.final && window.__toegun.final.exitRect())`)); if (!e) break; await click(e.x + e.width / 2, e.y + e.height / 2); await sleep(60); s = await info(); if (!s || s.phase === 'win') break; }
    r.tries = tries + 1; r.end = s && s.phase; r.frames = await frames(); await sleep(2600); out.runs.push(r); }
  /* 2) 함정 낱말 → 실패 문구 */
  { const r = { mode: 'trap', ctx: await startG(`{ seed: 63, diff: 'normal' }`) }; const b = JSON.parse(await ask(`JSON.stringify(window.__toegun.final.buttons().find(x => !x.correct))`)); await clickId(b.id); const s = await info(); r.text = b.text; r.kind = b.kind; r.phase = s.phase; r.why = await failWhy(); out.runs.push(r); await sleep(1500); }
  /* 3) 연습: 오답 → Backspace(진짜 키) → 이어서 완성 */
  { const r = { mode: 'practice backspace', ctx: await startG(`{ seed: 64, diff: 'easy' }`, true) }; const ans = JSON.parse(await ask(`JSON.stringify(window.__toegun.final.answer())`)); const b = JSON.parse(await ask(`JSON.stringify(window.__toegun.final.buttons().find(x => !x.correct))`));
    await clickId(ans[0]); await clickId(b.id); let s = await info(); r.wrong = s.wrong === b.id;
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8 });
    s = await info(); r.cleared = !s.wrong && s.k === 1; for (const a of ans.slice(1)) { await clickId(a); await sleep(70); } s = await waitPhase(['exit'], 5000); r.reached = s && s.phase; out.runs.push(r); await sleep(500); }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest43.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
