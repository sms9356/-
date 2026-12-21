// launch the packaged exe, v8.5: 한붓 결재선 — 영업팀(방향키) · 디자인팀(마우스 클릭)으로 끝까지 성공 + 막다른 칸 표시 · R 처음부터, 버전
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
  const startS = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__strokeLast = null; window.__strokeTest = ${JSON.stringify(o)}; T.play('stroke'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.stroke && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w; return f0.apply(this, arguments); };
      const b = document.querySelector('.rt-cv').getBoundingClientRect(), G = T.stroke.geo; return JSON.stringify([b.left, b.top, b.width / 852, b.height / 548, G.ox, G.oy, G.cs]); })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.stroke ? window.__toegun.stroke.st() : null)`));
  const AR = { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }, arrow = (a, b, GW) => { const dx = b % GW - a % GW, dy = Math.floor(b / GW) - Math.floor(a / GW); return dx === 1 ? 'ArrowRight' : dx === -1 ? 'ArrowLeft' : dy === 1 ? 'ArrowDown' : 'ArrowUp'; };
  const step = k => press(k, k, AR[k], 40);
  for (const [m, how] of [['sales', 'key'], ['design', 'mouse'], ['acct', 'stuck']]) {
    const b = JSON.parse(await startS({ map: m, staff: m === 'design' ? '04' : '09', seed: 11 })); const s = await ST(), GW = s.GW, C = i => [b[0] + (b[4] + (i % GW) * b[6] + b[6] / 2) * b[2], b[1] + (b[5] + Math.floor(i / GW) * b[6] + b[6] / 2) * b[3]]; const run = { m, how };
    if (how === 'stuck') { let w = null; for (let tr = 0; tr < 2000 && !w; tr++) { const p = [s.start]; for (;;) { const cur = p[p.length - 1], nb = [cur - 1, cur + 1, cur - GW, cur + GW].filter(j => j >= 0 && j < s.N && (Math.abs(j - cur) === GW || Math.floor(j / GW) === Math.floor(cur / GW)) && !p.includes(j)); if (!nb.length) break; p.push(nb[Math.floor(Math.random() * nb.length)]); } if (p.length >= 8 && p.length < s.N) w = p; }
      for (let i = 1; i < w.length; i++) await step(arrow(w[i - 1], w[i], GW)); const s2 = await ST(); run.stuck = s2.stuck; run.len = s2.path.length; await press('KeyR', 'r', 82); run.afterR = (await ST()).path.length; }
    for (let i = 1; i < s.sol.length; i++) { if (how === 'mouse') { const [x, y] = C(s.sol[i]); await mouse('mouseMoved', x, y); await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); } else await step(arrow(s.sol[i - 1], s.sol[i], GW)); }
    await sleep(1800); run.last = await ask(`JSON.stringify(window.__strokeLast)`); run.why = await ask(`window.__why`); out.runs.push(run);
  }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest54.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
