// launch the packaged exe, v11.1: 서류 수거 · 로봇청소기 조종 · 택배 정리 · 복도 건너기 — 실제 키보드와 마우스 입력 확인, 봇으로 성공과 실패, 무대 크기, 프레임
// 사용자의 실제 저장 기록을 건드리지 않게 임시 저장 폴더(--user-data-dir)로 띄우고, 정말 빈 기록으로 시작했는지 확인한 뒤에만 진행
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BOT, pathOf } from './office.mjs';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bjt-exetest-')), real = path.join(process.env.APPDATA, '부장님, 퇴근하겠습니다'), stamp = () => { let m = 0; const w = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); try { if (e.isDirectory()) w(p); else m = Math.max(m, fs.statSync(p).mtimeMs); } catch (x) {} } }; try { w(real); } catch (x) {} return m; }, before = stamp();
const child = spawn(exe, ['--user-data-dir=' + prof, '--remote-debugging-port=9355', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)), T = (p, ms, n) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + n)), ms))]);
let out = { launched: false, runs: [] };
try {
  let tabs = null;
  for (let i = 0; i < 60 && !tabs; i++) { await sleep(500); try { tabs = await T((await T(fetch('http://127.0.0.1:9355/json'), 2000, 'fetch')).json(), 2000, 'json'); if (!tabs.length) tabs = null; } catch (e) {} }
  if (!tabs) throw new Error('no debugging endpoint');
  const page = tabs.find(t => t.type === 'page'); out.launched = true;
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await T(new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; }), 5000, 'ws');
  let id = 0; const send = (method, params) => T(new Promise(res => { const my = ++id; const on = ev => { const m = JSON.parse(ev.data); if (m.id === my) { ws.removeEventListener('message', on); res(m.result); } }; ws.addEventListener('message', on); ws.send(JSON.stringify({ id: my, method, params })); }), 40000, method);
  const ask = async expr => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); return r && r.exceptionDetails ? 'EXC ' + JSON.stringify(r.exceptionDetails).slice(0, 300) : r && r.result ? r.result.value : null; };
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
  const click = async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); };
  await sleep(8000); for (let i = 0; i < 240; i++) { try { const ok = await T((async () => { const r = await send('Runtime.evaluate', { expression: '!!(window.__toegun && window.__toegun.ids)', returnByValue: true }); return r && r.result && r.result.value; })(), 5000, 'ready'); if (ok) break; } catch (e) {} await sleep(1000); }
  await ask(`window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message))); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); window.__inp = []; for (const k of ['keydown', 'pointerdown']) window.addEventListener(k, e => window.__inp.push([k, e.code || Math.round(e.clientX) + ',' + Math.round(e.clientY), e.isTrusted ? 'real' : 'bot', Math.round(performance.now())]), true); window.__raf = 0; (function f() { window.__raf++; requestAnimationFrame(f); })(); 1`);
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
  const rec = async (g, win, b, fr, x) => { const l = await waitEnd(g); out.runs.push(Object.assign({ how: g + (win ? '' : ' wrong'), size: b.slice(2).map(Math.round), frames: fr, st: l && l.st, why: l && l.why, last: l, input: JSON.parse(await ask(`JSON.stringify(window.__inp.splice(0).slice(0, 60))`)) }, x)); if (!l) { const live = async () => JSON.parse(await ask(`JSON.stringify({ raf: window.__raf, vis: document.visibilityState, focus: document.hasFocus(), errs: window.__errs, st: window.__toegun.${g} && window.__toegun.${g}.st() })`)); const p = await live(); await sleep(1500); out.stuck = [p, await live()]; throw new Error('끝나지 않음: ' + g); } };
  // 순간을 맞추는 업무: 페이지 안에서 조건이 맞는 프레임을 기다렸다가 실제 마우스로 누름(누르기까지 걸리는 시간은 lead 로 미리 당김)
  const when = (g, cond) => ask(`new Promise(res => { const ok = s => ${cond}, t0 = performance.now(); (function f() { const K = window.__toegun.${g}; if (!K || performance.now() - t0 > 25000) return res('timeout'); const s = K.st(); if (s.st !== 'play') return res('end'); if (ok(s)) return res('go'); requestAnimationFrame(f); })(); })`);
  const at = (b, x, y) => [b[0] + x * b[2] / 852, b[1] + y * b[3] / 548];
  const FR2 = FRX.replace('< 90', '< 200'), CVS = { snake: 'snb', vacuum: 'vcb', boxes: 'bxb', cross: 'crb' }, mv = (x, y, held) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: held ? 'left' : 'none', buttons: held ? 1 : 0, pointerType: 'mouse' });
  // 마우스 신호가 느린 PC에서는 공을 못 따라가므로: 먼저 실제 마우스로 받침대 이동과 누름이 되는지 확인하고, 끝까지 하는 것은 화면 안의 봇(arcade.mjs 와 같은 코드)이 맡음
  const KEYS = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, KeyZ: 90 }, kd = (type, k) => send('Input.dispatchKeyEvent', { type, code: k, key: k === 'KeyZ' ? 'z' : k, windowsVirtualKeyCode: KEYS[k] }), press = async (k, ms) => { await kd('keyDown', k); await sleep(ms || 40); await kd('keyUp', k); };
  const play = async (g, win, map, seed) => { await start(g, { map, seed }); const b = await box('.' + CVS[g] + '-cv'); let real = null;
    if (win) { const a = await ST(g); if (g === 'snake') { await click(...at(b, 400, 180)); await sleep(1000); real = (await ST(g)).dir[1] === -1; } if (g === 'vacuum') { await press('ArrowRight', 300); const m = await ST(g); await mouse('mousePressed', ...at(b, 300, 300)); await sleep(60); const h = (await ST(g)).held; await mouse('mouseReleased', ...at(b, 300, 300)); real = m.a - a.a > .5 && h === -1; }
      if (g === 'boxes') { const d = [['ArrowRight', 1, 0], ['ArrowLeft', -1, 0], ['ArrowDown', 0, 1], ['ArrowUp', 0, -1]].find(d => a.L[a.p[1] + d[2]][a.p[0] + d[1]] !== '#'); await press(d[0]); const m = await ST(g); await click(...at(b, 785, 374)); const n = await ST(g); real = m.moves === 1 && n.undoN === 1 && n.p.join() === a.p.join(); } if (g === 'cross') { await press('ArrowLeft'); await sleep(120); const m = await ST(g); await click(...at(b, 600, 510)); await sleep(120); real = m.px === a.px - 35 && (await ST(g)).px === a.px; } }
    const o = { ...(win ? { boxes: { gap: .3 }, cross: { hold: .3, m: 10, gap: .1 } }[g] : { away: true }) }; if (g === 'boxes' && win) o.path = pathOf(await ST(g)); const fr = win ? ask(FR2) : null; await ask(`(${BOT})([${JSON.stringify(g)}, '.${CVS[g]}-cv', ${JSON.stringify(o)}]); 1`); await rec(g, win, b, fr ? await fr : null, { map, realInput: real }); };
  for (const [i, g] of (process.env.ONLY ? process.env.ONLY.split(',') : ['snake', 'vacuum', 'boxes', 'cross']).entries()) { await play(g, true, ['day', 'night', 'rain', 'snow'][i], 95 + i); await play(g, false, 'dusk', 105 + i); }
  await start('floors', null); await sleep(2500); out.floorsFrames = await ask(FR2);
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest80.json', JSON.stringify(out, null, 1));
out.realProfileTouched = stamp() !== before; await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
fs.writeFileSync('exetest80.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
