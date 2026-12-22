// launch the packaged exe, v11.0: 야근 벽 깨기 · 업무 떠넘기기 · 스팸 메일 격추 · 연차 신청서 날리기 — 실제 마우스로 성공과 실패, 무대 크기, 프레임
// 사용자의 실제 저장 기록을 건드리지 않게 임시 저장 폴더(--user-data-dir)로 띄우고, 정말 빈 기록으로 시작했는지 확인한 뒤에만 진행
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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
  await ask(`window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message))); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); window.__raf = 0; (function f() { window.__raf++; requestAnimationFrame(f); })(); 1`);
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
  const rec = async (g, win, b, fr, x) => { const l = await waitEnd(g); out.runs.push(Object.assign({ how: g + (win ? '' : ' wrong'), size: b.slice(2).map(Math.round), frames: fr, st: l && l.st, why: l && l.why }, x)); if (!l) { const live = async () => JSON.parse(await ask(`JSON.stringify({ raf: window.__raf, vis: document.visibilityState, focus: document.hasFocus(), errs: window.__errs, st: window.__toegun.${g} && window.__toegun.${g}.st() })`)); const p = await live(); await sleep(1500); out.stuck = [p, await live()]; throw new Error('끝나지 않음: ' + g); } };
  // 순간을 맞추는 업무: 페이지 안에서 조건이 맞는 프레임을 기다렸다가 실제 마우스로 누름(누르기까지 걸리는 시간은 lead 로 미리 당김)
  const when = (g, cond) => ask(`new Promise(res => { const ok = s => ${cond}, t0 = performance.now(); (function f() { const K = window.__toegun.${g}; if (!K || performance.now() - t0 > 25000) return res('timeout'); const s = K.st(); if (s.st !== 'play') return res('end'); if (ok(s)) return res('go'); requestAnimationFrame(f); })(); })`);
  const at = (b, x, y) => [b[0] + x * b[2] / 852, b[1] + y * b[3] / 548];
  const FR2 = FRX.replace('< 90', '< 200'), CVS = { brick: 'bkb', pong: 'pnb', invade: 'ivb', plane: 'plb' }, mv = (x, y, held) => send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: held ? 'left' : 'none', buttons: held ? 1 : 0, pointerType: 'mouse' });
  // 마우스 신호가 느린 PC에서는 공을 못 따라가므로: 먼저 실제 마우스로 받침대 이동과 누름이 되는지 확인하고, 끝까지 하는 것은 화면 안의 봇(arcade.mjs 와 같은 코드)이 맡음
  const BOT = `(([g, sel, o]) => { const cv = document.querySelector(sel), hist = []; let x = null, er = 0, last = performance.now(), tick = 0, held = false; const ev = (type, px, py) => { const b = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, clientX: b.left + px * b.width / 852, clientY: b.top + py * b.height / 548 })); };
    const go = (tx, dt) => { const m = o.hv * dt; x = x === null ? tx : x + Math.max(-m, Math.min(m, tx - x)); return x; };
    (function f() { const K = window.__toegun[g]; if (!K) return; const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now; const s = K.st(); if (s.st !== 'play') { if (held) window.dispatchEvent(new PointerEvent('pointerup')); return; } hist.push([now, s]); while (hist.length > 2 && now - hist[1][0] > o.lag * 1000) hist.shift(); const p = hist[0][1]; if (++tick % 40 === 0) er = (Math.random() * 2 - 1) * o.er;
      if (g === 'brick') ev('pointermove', go(o.away ? (s.bx < 426 ? 690 : 160) : p.bx + p.vx * o.lag + er, dt), 480);
      if (g === 'pong') ev('pointermove', 160, go(o.away ? (s.y < 320 ? 500 : 140) : p.vx < 0 ? p.y + p.vy * o.lag + er : 320, dt));
      if (g === 'invade') { if (!o.away) { const e = p.en.slice().sort((a, b) => (b[1] - a[1]) || Math.abs(a[0] - (x || 426)) - Math.abs(b[0] - (x || 426)))[0]; if (e || o.bin && p.bin) { const tx = o.bin && p.bin ? p.bin[0] + p.bin[2] * (450 - p.bin[1]) / 640 : e[0] + p.vx * (450 - e[1]) / 640 + er; ev(held ? 'pointermove' : 'pointerdown', go(Math.max(170, Math.min(690, tx)), dt), 480); held = true; } } }
      if (g === 'plane') { const tgt = o.crash ? (o.crash === 'top' ? -999 : s.passed < 1 ? s.next[1] + s.GAP * .66 : Math.min(490, s.next[1] + s.GAP + 18)) : (p.next && p.next[0] < 470 ? p.next[1] + s.GAP * .66 : 330) + er; if (o.crash === 'top' && s.vy > -200) ev('pointerdown', 400, 300); if (!o.away && s.y + s.vy * .02 > tgt && s.vy > -80) ev('pointerdown', 400, 300); else if (!o.away && s.grace > 0 && s.grace < .1) ev('pointerdown', 400, 300); }
      requestAnimationFrame(f); })(); })`;
  const play = async (g, win, map, seed) => { await start(g, { map, seed }); const b = await box('.' + CVS[g] + '-cv'), KEY = { brick: 'px', pong: 'py', invade: 'px', plane: 'vy' }[g]; let real = null;
    if (win) { const v = []; if (g === 'plane') { await click(...at(b, 400, 300)); v.push(await ST(g)); real = v[0].grace === 0; } else for (const u of [0.3, 0.7]) { await mv(...at(b, g === 'pong' ? 160 : 852 * u, g === 'pong' ? 548 * u : 480)); await sleep(60); v.push((await ST(g))[KEY]); } if (g !== 'plane') real = v[1] - v[0] > 100; if (g === 'invade') { await sleep(500); await click(...at(b, 426, 480)); await sleep(60); real = real && (await ST(g)).fired > 0; } }
    const fr = win ? ask(FR2) : null; if (g !== 'plane' || win) await ask(`${BOT}([${JSON.stringify(g)}, '.${CVS[g]}-cv', ${JSON.stringify({ hv: 3000, er: g === 'brick' && win ? 34 : 0, lag: 0, away: !win })}]); 1`); await rec(g, win, b, fr ? await fr : null, { map, realMouse: real }); };
  for (const [i, g] of ['brick', 'pong', 'invade', 'plane'].entries()) { await play(g, true, ['day', 'night', 'rain', 'snow'][i], 95 + i); await play(g, false, 'dusk', 105 + i); }
  await start('floors', null); await sleep(2500); out.floorsFrames = await ask(FR2);
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest79.json', JSON.stringify(out, null, 1));
out.realProfileTouched = stamp() !== before; await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
fs.writeFileSync('exetest79.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
