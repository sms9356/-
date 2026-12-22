// launch the packaged exe, v10.5: 엑셀 좌표 · 오탈자 찾기 · 징검다리 연휴 · 손님용 와이파이 — 실제 마우스로 성공과 실패, 무대 크기, 프레임
// 사용자의 실제 저장 기록을 건드리지 않게 임시 저장 폴더(--user-data-dir)로 띄우고, 정말 빈 기록으로 시작했는지 확인한 뒤에만 진행
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bjt-exetest-')), real = path.join(process.env.APPDATA, '부장님, 퇴근하겠습니다'), stamp = () => { let m = 0; const w = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); try { if (e.isDirectory()) w(p); else m = Math.max(m, fs.statSync(p).mtimeMs); } catch (x) {} } }; try { w(real); } catch (x) {} return m; }, before = stamp();
const child = spawn(exe, ['--user-data-dir=' + prof, '--remote-debugging-port=9353', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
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
  out.isolated = { stored: await ask(`localStorage.length`), clears: await ask(`(() => { for (const k of Object.keys(localStorage)) { try { const v = JSON.parse(localStorage[k]); if (v && v.clears) return v.clears; } catch (e) {} } return 0; })()`), profFiles: fs.readdirSync(prof).length };
  if (out.isolated.clears || !out.isolated.profFiles) throw new Error('임시 저장 폴더로 분리되지 않음 — 중단');
  const start = (g, o) => ask(`(async () => { const T = window.__toegun, g = '${g}'; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window['__' + g + 'Last'] = null; window['__' + g + 'Test'] = ${JSON.stringify(o)}; T.play(g); T.state.practice = true;
      for (let i = 0; i < 400 && !(T[g] && T[g].st && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50)); return 'ok'; })()`);
  const ST = async g => JSON.parse(await ask(`JSON.stringify(window.__toegun.${g} ? window.__toegun.${g}.st() : null)`));
  const waitEnd = async g => { for (let i = 0; i < 400; i++) { const l = await ask(`JSON.stringify(window.__${g}Last)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const box = async sel => JSON.parse(await ask(`(() => { const b = document.querySelector('${sel}').getBoundingClientRect(); return JSON.stringify([b.left, b.top, b.width, b.height]); })()`));
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 90) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const tap = async sel => { const b = await box(sel); await click(b[0] + b[2] / 2, b[1] + b[3] / 2); };
  const wait = async (g, f) => { for (let i = 0; i < 300; i++) { const s = await ST(g); if (!s || f(s)) return s; await sleep(30); } return null; };
  const red = (s, d) => { const w = (d + s.first - 1) % 7; return w === 0 || w === 6 || s.hol.includes(d); }, wrongDay = s => { let d = 10; while (red(s, d) || d === s.ans) d++; return d; };
  const G = { cell: { map: 'night', cv: '.clb-cv', n: 5, ready: (s, k) => s.st === 'play' && s.n === k && s.mov > .3, sel: (s, ok) => `.clb-b[data-c="${ok ? s.vc : (s.vc + 2) % 8}"][data-r="${s.vr}"]` },
    typo: { map: 'snow', cv: '.tyb-cv', n: 3, ready: (s, k) => s.st === 'play' && s.n === k, sel: (s, ok) => `.tyb-b[data-i="${ok ? s.at : (s.at + 1) % s.N}"]` },
    bridge: { map: 'dusk', cv: '.brb-cv', n: 2, ready: (s, k) => s.st === 'play' && s.n === k, sel: (s, ok) => `.brb-b[data-d="${ok ? s.ans : wrongDay(s)}"]` },
    wifi: { map: 'rain', cv: '.wfb-cv', n: 6, ready: (s, k) => s.st === 'type' && s.val.length === k, sel: (s, ok, k) => `.wfb-b[data-k="${ok || k < 5 ? s.code[k] : (+s.code[5] + 1) % 10}"]` } };
  for (const g of Object.keys(G)) for (const win of [true, false]) { const D = G[g]; await start(g, { map: D.map, seed: win ? 61 : 62 }); const b = await box(D.cv); let fr = null; const n = win || g === 'wifi' ? D.n : 1;
    for (let k = 0; k < n; k++) { const s = await wait(g, s => D.ready(s, k)); if (!s) break; await tap(D.sel(s, win, k)); if (win && k === D.n - 1) fr = await ask(FRX); }
    const l = await waitEnd(g); out.runs.push({ how: g + (win ? '' : ' wrong'), size: b.slice(2).map(Math.round), frames: fr, st: l && l.st, why: l && l.why }); }
  // 종이 · 달력을 넘기는 동안 제한 시간이 멈추는지: 누른 순간과 다시 움직일 수 있게 된 순간의 업무 시계를 페이지 안에서 비교
  out.paused = {}; for (const g of ['typo', 'bridge']) { await start(g, { seed: 63 }); const s = await wait(g, s => s.st === 'play'); out.paused[g] = await ask(`new Promise(res => { const c = window.__toegun.state.ctx, r0 = performance.now(), e0 = c.elapsed(); document.querySelector('${G[g].sel(s, true)}').click(); (function f() { const s = window.__toegun.${g}.st(); if (s.n === 1 && s.st === 'play') res(JSON.stringify({ clock: Math.round(c.elapsed() - e0), real: Math.round(performance.now() - r0) })); else requestAnimationFrame(f); })(); })`); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest74.json', JSON.stringify(out, null, 1));
out.realProfileTouched = stamp() !== before; await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
fs.writeFileSync('exetest74.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
