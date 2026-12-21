// launch the packaged exe, v8.1: 보너스 낚시 2곳 실제 키(스페이스 · ↓)로 보너스 3개 + 청구서 봉투 실패 문구, 버전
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
  /* 페이지 안 감시자: 게임과 같은 수치로 '지금 내리면 무엇이 걸리나'를 계산해 원하는 물건이 걸리는 구간 한가운데에 알려 줌 → 실제 키 입력 */
  const DUE = want => `new Promise(res => { const SEA = 176, DT = 1 / 60, wrap = x => ((x + 48) % 948 + 948) % 948 - 48, want = ${JSON.stringify(want)}, t0 = performance.now();
    const out = (hx, src) => { const th = src.map(o => ({ ...o })); for (let hy = 0; ;) { hy += 384 * DT; const hit = th.find(o => Math.abs(o.x - hx) <= 32 && Math.abs(o.y - (SEA + hy)) <= 20); if (hit) return hit.type; if (SEA + hy > 512) return -1; for (const o of th) o.x = wrap(o.x + o.v * DT); } };
    (function f() { const L = window.__toegun.fish; if (!L || window.__toegun.state.ctx.over) return res(-1); if (performance.now() - t0 > 20000) return res(-2); const s = L.st();
      if (s.st === 'swing') { let hx = s.hx, hd = s.hd, a = -1, mid = null; const th = s.things.map(o => ({ ...o }));
        for (let k = 0; k <= 120; k++) { const r = out(hx, th), ok = k < 120 && (want === 'bonus' ? r === 0 : r === want); if (ok && a < 0) a = k; if (!ok && a >= 0) { if (k - a >= 3) { mid = (a + k - 1) / 2; break; } a = -1; }
          hx += hd * 248 * DT; if (hx > 784) { hx = 784; hd = -1; } if (hx < 64) { hx = 64; hd = 1; } for (const o of th) o.x = wrap(o.x + o.v * DT); }
        if (mid != null && mid <= 2) return res(1); }
      requestAnimationFrame(f); })(); })`;
  const startF = o => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__fishLast = null; window.__fishTest = ${JSON.stringify(o)}; T.play('fish'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.fish && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w; return f0.apply(this, arguments); }; return 1; })()`);
  for (const [m, k] of [['lake', ['Space', ' ', 32]], ['night', ['ArrowDown', 'ArrowDown', 40]]]) {
    await startF({ map: m, staff: m === 'lake' ? '06' : '10', seed: m === 'lake' ? 5 : 8 }); const log = [];
    for (let i = 0; i < 12; i++) { const d = await ask(DUE('bonus')); if (d !== 1) { log.push(d); break; } await press(k[0], k[1], k[2], 40);
      for (let j = 0; j < 60; j++) { await sleep(100); const s = await ask(`(() => { const L = window.__toegun.fish; return L ? L.st().st + ':' + L.st().n : 'end'; })()`); if (!/^(down|up)/.test(s)) { log.push(s); break; } }
      if (/^won|^end|^bad/.test(log[log.length - 1])) break; }
    await sleep(1600); out.runs.push({ m, log: log.join(' '), last: await ask(`JSON.stringify(window.__fishLast)`), why: await ask(`window.__why`) });
  }
  { await startF({ map: 'cafe', staff: '03', seed: 12 }); const d = await ask(DUE(4)); if (d === 1) await press('Space', ' ', 32, 40); await sleep(3200);
    out.runs.push({ bill: d, last: await ask(`JSON.stringify(window.__fishLast)`), why: await ask(`window.__why`) }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest50.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
