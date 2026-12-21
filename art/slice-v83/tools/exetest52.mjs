// launch the packaged exe, v8.3: 기밀문서 파쇄 2곳 실제 마우스 이벤트로 빨간 문서 7장 + 초록 연차신청서 실패 문구, 버전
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
  const pix = sel => ask(`(() => { const c = document.querySelector('${sel}'); if (!c) return 'none'; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return JSON.stringify([c.width, c.height, n]); })()`);
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
  const startS = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__sliceLast = null; window.__sliceTest = ${JSON.stringify(o)}; T.play('slice'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.slice && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w; return f0.apply(this, arguments); };
      const b = document.querySelector('.sl-cv').getBoundingClientRect(); return JSON.stringify([b.left, b.top, b.width / 852, b.height / 548]); })()`);
  const PICK = want => `new Promise(res => { const t0 = performance.now(); (function f() { const L = window.__toegun.slice; if (!L || window.__toegun.state.ctx.over) return res('null'); if (performance.now() - t0 > 8000) return res('slow'); const s = L.st(); if (s.st !== 'play') return res('null');
      const fut = d => { const k = .05; return [d.x + d.vx * k, d.y + d.vy * k + 340 * k * k]; };
      for (const d of s.docs) { if (d.mine !== ${want} || Math.abs(d.vy) > 230) continue; const [x, y] = fut(d); if (y < 110 || y > 430 || x < 100 || x > 752) continue;
        if (!s.docs.some(o => o !== d && o.mine !== ${want} && (() => { const [ox, oy] = fut(o); return Math.abs(oy - y) < 95 && ox > x - 160 && ox < x + 160; })())) return res(JSON.stringify([x, y])); }
      requestAnimationFrame(f); })(); })`;
  for (const [m, want, seed] of [['archive', false, 3], ['night', false, 8], ['exec', true, 77]]) {
    const b = JSON.parse(await startS({ map: m, staff: m === 'night' ? '07' : '05', seed })); const P = (x, y) => [b[0] + x * b[2], b[1] + y * b[3]]; let sw = 0;
    for (let i = 0; i < 30; i++) { const p = await ask(PICK(want)); if (!p || p[0] !== '[') break; const [x, y] = JSON.parse(p);
      await mouse('mouseMoved', ...P(x - 70, y)); await mouse('mousePressed', ...P(x - 70, y)); for (let k = 1; k <= 7; k++) await mouse('mouseMoved', ...P(x - 70 + k * 20, y)); await mouse('mouseReleased', ...P(x + 70, y)); sw++; if (want) break; }
    await sleep(1800); out.runs.push({ m, want, sw, last: await ask(`JSON.stringify(window.__sliceLast)`), why: await ask(`window.__why`) });
  }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest52.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
