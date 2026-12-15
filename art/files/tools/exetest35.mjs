// launch the packaged exe, play files (파일이 사라졌다) with real mouse/keyboard events over CDP, measure frames; every step has a time limit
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
  const ask = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r && r.exceptionDetails) globalThis.__lastExc = expr.slice(0, 160) + " :: " + JSON.stringify(r.exceptionDetails).slice(0, 500); return r && r.exceptionDetails ? 'EXC ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r && r.result ? r.result.value : r; };

  const info = async () => JSON.parse(await ask(`window.__toegun.files ? JSON.stringify(window.__toegun.files.st()) : 'null'`));
  await sleep(8000);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const startG = async t => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__filesTest = ${t}; T.play('files');
      for (let i = 0; i < 600 && !(T.files && T.files.st().state === 'PLAYING'); i++) await new Promise(r => setTimeout(r, 50)); window.__c = T.state.ctx;
      window.__ft = []; let last = performance.now(); (function f() { const t = performance.now(); window.__ft.push(t - last); last = t; if (!window.__c.over) requestAnimationFrame(f); })(); return JSON.stringify({ limit: window.__c.limit, st: T.files.st().state }); })()`);
  const frames = () => ask(`(() => { const raw = window.__ft.slice(5), a = raw.slice().sort((p, q) => p - q);
      return JSON.stringify({ over: window.__c.over, frames: a.length, p50: +a[a.length >> 1].toFixed(1), p95: +a[Math.floor(a.length * .95)].toFixed(1), max: +a[a.length - 1].toFixed(1) }); })()`);
  const at = async expr => JSON.parse(await ask(`JSON.stringify((() => { const e = ${expr}; if (!e) return null; const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })())`));
  const clickXY = async ([x, y]) => { await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 }); await sleep(60); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 }); await sleep(150); };
  for (const [diff, bg, staff] of [['easy', 0, '03'], ['normal', 3, '07'], ['hard', 2, '09']]) {
    const r = { diff, bg, staff, ctx: await startG(`{ diff: '${diff}', bg: ${bg}, staff: '${staff}', seed: ${diff.length * 31 + bg} }`) };
    const ans = JSON.parse(await ask(`JSON.stringify(window.__toegun.files.files().find(f => f.id === window.__toegun.files.answer()))`));
    const fIdx = JSON.parse(await ask(`JSON.stringify([...new Set(window.__toegun.files.files().map(f => f.folderId))].indexOf(${JSON.stringify(ans.folderId)}))`));
    r.settle = JSON.parse(await ask(`(async () => { const e = () => document.querySelector('.fe-tree').getBoundingClientRect(); const t0 = performance.now(); let p = e(), still = 0, moved = 0, last = 0;
      while (performance.now() - t0 < 6000 && still < 10) { await new Promise(r => requestAnimationFrame(r)); const q = e(); if (Math.abs(q.x - p.x) + Math.abs(q.y - p.y) + Math.abs(q.width - p.width) > .1) { moved++; still = 0; last = performance.now() - t0; } else still++; p = q; } return JSON.stringify({ moved, lastMoveMs: Math.round(last), x: Math.round(p.x), y: Math.round(p.y), w: Math.round(p.width) }); })()`));
    r.clicks = []; await ask(`(() => { window.__lg = []; let md = null; ['pointerdown','mousedown','mouseup','click'].forEach(t => document.addEventListener(t, e => { if (t === 'mousedown') md = e.target; window.__lg.push(t + ':' + e.target.tagName + '.' + (e.target.className || '') + (t === 'mouseup' && md ? '[md conn=' + md.isConnected + ' same=' + (md === e.target) + ' cls=' + (md.closest('.fe-tn') ? md.closest('.fe-tn').className : '') + ']' : '') + '@' + Math.round(performance.now())); }, true)); return 1; })()`);
    for (let i = 0; i < 3; i++) { const p = await at(`document.querySelector('.fe-tn.sub[data-f="${i}"]')`); const hit = p ? await ask(`(() => { const e = document.elementFromPoint(${p && p[0]}, ${p && p[1]}); return e ? e.tagName + '.' + e.className + '|' + (e.closest('.fe-tn') ? 'tn' : '-') : 'none'; })()`) : 'nop'; if (p) await clickXY(p); await sleep(700); const s = await info(); r.clicks.push([hit, s.visited, s.cur, s.hist, s.state, await ask(`window.__lg.join(',')`)]); }
    r.visited = (await info()).visited;
    const p0 = await at(`document.querySelector('.fe-tn.sub[data-f="${fIdx}"]')`); await clickXY(p0); await sleep(800);
    const pr = await at(`[...document.querySelectorAll('.fe-row')].find(x => x._id === ${JSON.stringify(ans.id)})`);
    if (pr) await clickXY(pr); r.sel = (await info()).sel === ans.id;
    await sleep(300); const pg = await at(`document.querySelector('.fe-go')`); await clickXY(pg);
    for (let i = 0; i < 60; i++) { const g = await info(); if (!g || g.result) { r.result = g && g.result; break; } await sleep(150); }
    r.frames = await frames(); out.runs.push(r); await sleep(2500);
  }
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest35.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
