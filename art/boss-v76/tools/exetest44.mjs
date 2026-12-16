// launch the packaged exe, play bossfight(지부장님, 이제 퇴근하겠습니다!): 진짜 키(CDP)로 건너뛰기 · 이동 · 점프 · 구르기 · 발사 · 폭탄, 자동 플레이 승리, 실패 문구, 프레임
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
  const B = async () => JSON.parse(await ask(`(() => { const B = window.__toegun.boss; if (!B) return 'null'; const F = B.F; return JSON.stringify({ st: F.status, x: +F.pl.x.toFixed(1), g: F.pl.ground, roll: +F.pl.roll.toFixed(2), bombs: F.pl.bombs, shots: F.stats.shots, hp: F.hp / 100, php: F.pl.hp, bs: F.boss.state, t: +F.t.toFixed(1), art: !!(window.BS_STAFF_ART || typeof BS_STAFF_ART !== 'undefined') }); })()`));
  const key = async (code, k, vk, down) => send('Input.dispatchKeyEvent', { type: down ? 'rawKeyDown' : 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
  const press = async (code, k, vk, ms) => { await key(code, k, vk, 1); await sleep(ms || 60); await key(code, k, vk, 0); };
  await sleep(8000);
  await ask(`window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message))); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); 1`);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length, boss: window.__toegun.ids.includes('bossfight') })`);
  const startG = async (t, practice) => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__bossLast = null; window.__bossTest = ${t}; T.play('bossfight'); ${practice ? 'T.state.practice = true;' : ''}
      for (let i = 0; i < 600 && !(T.boss && T.boss.F && T.boss.F.introT > .6); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      const f0 = window.__c.fail; window.__failWhy = null; window.__c.fail = function (w) { window.__failWhy = w; return f0.apply(this, arguments); };
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.boss.F.status }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  /* 1) 진짜 키 */
  { const r = { mode: 'real keys', ctx: await startG(`{ seed: 31, staff: 4, god: true }`, true) };
    await press('KeyQ', 'q', 81); await sleep(300); let s = await B(); r.skip = s.st;
    let a = s; await key('ArrowRight', 'ArrowRight', 39, 1); await sleep(500); await key('ArrowRight', 'ArrowRight', 39, 0); s = await B(); r.right = +(s.x - a.x).toFixed(1);
    await press('Space', ' ', 32); await sleep(80); s = await B(); r.jumpAir = !s.g; await sleep(900);
    await press('KeyX', 'x', 88); await sleep(40); s = await B(); r.roll = s.roll; await sleep(800);
    a = await B(); await key('KeyZ', 'z', 90, 1); await sleep(1500); await key('KeyZ', 'z', 90, 0); s = await B(); r.fireRate = +((s.shots - a.shots) / 1.5).toFixed(2);
    a = await B(); await press('KeyC', 'c', 67); await sleep(1200); s = await B(); r.bomb = { left: s.bombs, dhp: +(a.hp - s.hp).toFixed(1) };
    r.frames = await frames(); out.runs.push(r); }
  /* 2) 자동 플레이(무적 없음) 승리 */
  { const r = { mode: 'auto win', ctx: await startG(`{ seed: 4242, staff: 7, auto: .3 }`, true) }; await ask(`window.__toegun.boss.F.skipIntro()`);
    const t0 = Date.now(); let s; while (Date.now() - t0 < 200000) { s = await B(); if (!s || ['win', 'lose'].includes(s.st) || (s.st === 'defeat')) break; await sleep(500); }
    r.end = s; r.wall = Math.round((Date.now() - t0) / 1000); r.frames = await frames(); await sleep(8000); r.last = JSON.parse(await ask(`JSON.stringify(window.__bossLast && { status: window.__bossLast.status, t: window.__bossLast.t, hp: window.__bossLast.hp })`)); out.runs.push(r); }
  /* 3) 정신력 0 실패 문구 */
  { const r = { mode: 'lose', ctx: await startG(`{ seed: 77, staff: 1 }`) }; await ask(`window.__toegun.boss.F.skipIntro()`);
    const t0 = Date.now(); while (Date.now() - t0 < 120000) { const w = await ask(`window.__failWhy`); if (w) { r.why = w; break; } await sleep(500); } out.runs.push(r); }
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest44.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
