// launch the packaged exe, v8.6 / 8.6.1(경비원): 지부장 술래잡기 — 실제 방향키 누르고 있기(이동 거리), 도망 봇으로 6시까지 성공, 가만히 있으면 지부장에게 잡힘 문구, 버전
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
  await sleep(8000); for (let i = 0; i < 120; i++) { try { const ok = await T((async () => { const r = await send('Runtime.evaluate', { expression: '!!(window.__toegun && window.__toegun.ids)', returnByValue: true }); return r && r.result && r.result.value; })(), 5000, 'ready'); if (ok) break; } catch (e) {} await sleep(1000); }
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
  const startC = (o, bot) => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__chaseLast = null; window.__chaseTest = ${JSON.stringify(o)}; window.__chaseBot = null; const bot = ${JSON.stringify(bot || false)};
      if (bot) { const B = () => window.__toegun.chase, delay = bot === 'slow' ? 8 : 0, hist = [];
        window.__chaseBot = s0 => { hist.push(s0); const s = hist[Math.max(0, hist.length - 1 - delay)]; const bl = B().blocked, desks = B().desks, H = 30, dt = 1 / 60;
          const deskAt = (px, py) => desks.find(d => px > d.x - 16 && px < d.x + d.w + 16 && py > d.y - 4 && py < d.y + d.h + 28);
          const stepC = (q, px, py, sp) => { const ex = px - q.x, ey = py - q.y, d = Math.hypot(ex, ey) || 1, mx = q.x + ex / d * sp * dt, my = q.y + ey / d * sp * dt, x0 = q.x, y0 = q.y; if (!bl(mx, q.y)) q.x = mx; if (!bl(q.x, my)) q.y = my; if (Math.hypot(q.x - x0, q.y - y0) > sp * dt * .3) { q.slide = 0; return; } const v = sp * dt;
            if (Math.abs(ey) >= Math.abs(ex)) { const dk = deskAt(q.x, q.y + Math.sign(ey) * (v + 1)); const dir = q.slide || (dk ? (q.x < dk.x + dk.w / 2 ? -1 : 1) : Math.sign(ex) || 1); q.slide = dir; if (!bl(q.x + dir * v, q.y)) q.x += dir * v; else if (!bl(q.x - dir * v, q.y)) { q.slide = -dir; q.x -= dir * v; } }
            else { const dk = deskAt(q.x + Math.sign(ex) * (v + 1), q.y); const dir = q.slide || (dk ? (q.y < dk.y + (dk.h + 24) / 2 ? -1 : 1) : Math.sign(ey) || 1); q.slide = dir; if (!bl(q.x, q.y + dir * v)) q.y += dir * v; else if (!bl(q.x, q.y - dir * v)) { q.slide = -dir; q.y -= dir * v; } } };
          let best = null, bs = -1e9; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let px = s.x, py = s.y, sc = 1e9; const cs = s.ch.map(q => ({ ...q }));
            for (let j = 0; j < H; j++) { const nx = px + dx * 272 * dt, ny = py + dy * 272 * dt; if (!bl(nx, py)) px = nx; if (!bl(px, ny)) py = ny; for (const q of cs) { stepC(q, px, py, q.sp + (s.t + j * dt) * 6.4); sc = Math.min(sc, Math.hypot(px - q.x, py - q.y) - j * .3); } }
            if (sc > bs) { bs = sc; best = [dx, dy]; } } return best; }; }
      T.play('chase'); T.state.practice = true;
      for (let i = 0; i < 400 && !(T.chase && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.chase ? window.__toegun.chase.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 160; i++) { const l = await ask(`JSON.stringify(window.__chaseLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  { await startC({ map: 'sunset', staff: '03' }); const s0 = await ST(); await key('ArrowLeft', 'ArrowLeft', 37, 1); await sleep(400); await key('ArrowLeft', 'ArrowLeft', 37, 0); const s1 = await ST();
    out.runs.push({ m: 'sunset', how: 'hold ArrowLeft 0.4s', moved: Math.round(s0.x - s1.x), dy: Math.round(s1.y - s0.y) }); }
  { await startC({ map: 'snow', staff: '07' }, true); const last = await waitEnd(); out.runs.push({ m: 'snow', how: 'bot', last, why: await ask(`window.__why`) }); await ask(`window.__chaseBot = null; 1`); }
  { await startC({ map: 'friday', staff: '08' }); await ask(`(function pin() { const C = window.__toegun.chase; if (!C) return; const b = C._ch[0]; b.x = 820; b.y = 520; requestAnimationFrame(pin); })(), 1`); const last = await waitEnd(); out.runs.push({ m: 'friday', how: 'still, 지부장 묶어 둠', last, why: await ask(`window.__why`) }); }
  { await startC({ map: 'close', staff: '10' }); const last = await waitEnd(); out.runs.push({ m: 'close', how: 'still', last, why: await ask(`window.__why`) }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest55.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
