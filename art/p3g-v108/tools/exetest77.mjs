// launch the packaged exe, v10.8: 회식 볼링 · 인형뽑기 · 접대 퍼팅 · 고무줄 사격 — 실제 마우스로 성공과 실패, 무대 크기, 프레임
// 사용자의 실제 저장 기록을 건드리지 않게 임시 저장 폴더(--user-data-dir)로 띄우고, 정말 빈 기록으로 시작했는지 확인한 뒤에만 진행
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bjt-exetest-')), real = path.join(process.env.APPDATA, '부장님, 퇴근하겠습니다'), stamp = () => { let m = 0; const w = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); try { if (e.isDirectory()) w(p); else m = Math.max(m, fs.statSync(p).mtimeMs); } catch (x) {} } }; try { w(real); } catch (x) {} return m; }, before = stamp();
const child = spawn(exe, ['--user-data-dir=' + prof, '--remote-debugging-port=9354', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)), T = (p, ms, n) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + n)), ms))]);
let out = { launched: false, runs: [] };
try {
  let tabs = null;
  for (let i = 0; i < 60 && !tabs; i++) { await sleep(500); try { tabs = await T((await T(fetch('http://127.0.0.1:9354/json'), 2000, 'fetch')).json(), 2000, 'json'); if (!tabs.length) tabs = null; } catch (e) {} }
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
  const rec = async (g, win, b, fr, x) => { const l = await waitEnd(g); out.runs.push(Object.assign({ how: g + (win ? '' : ' wrong'), size: b.slice(2).map(Math.round), frames: fr, st: l && l.st, why: l && l.why }, x)); };
  // 순간을 맞추는 업무: 페이지 안에서 조건이 맞는 프레임을 기다렸다가 실제 마우스로 누름(누르기까지 걸리는 시간은 lead 로 미리 당김)
  const when = (g, cond) => ask(`new Promise(res => { const ok = s => ${cond}, t0 = performance.now(); (function f() { const K = window.__toegun.${g}; if (!K || performance.now() - t0 > 25000) return res('timeout'); const s = K.st(); if (s.st !== 'play') return res('end'); if (ok(s)) return res('go'); requestAnimationFrame(f); })(); })`);
  const at = (b, x, y) => [b[0] + x * b[2] / 852, b[1] + y * b[3] / 548];
  for (const win of [true, false]) { await start('bowling', { map: 'night', seed: win ? 91 : 92 }); const b = await box('.bwb-cv'), P = at(b, 424, 400), fr = win ? await ask(FRX) : null; await mouse('mouseMoved', ...P); for (let i = 0; i < 2; i++) { if (await when('bowling', `s.ready && ${win ? 'Math.abs(s.ax) < .15' : 's.ax > 1.22'}`) !== 'go') break; await click(...P); await sleep(400); } await rec('bowling', win, b, fr); }
  for (const win of [true, false]) { await start('claw', { map: 'snow', seed: win ? 93 : 94 }); const b = await box('.cwb-cv'), fr = win ? await ask(FRX) : null, s = await ST('claw'), q = s.caps.find(q => q.gold === win), P = at(b, ...q.at); await mouse('mousePressed', ...P); await when('claw', `Math.hypot(s.cx - ${q.x}, s.cz - ${q.z}) < .07`); await mouse('mouseReleased', ...P); await tap('.cwb-b'); await rec('claw', win, b, fr); }
  const solve = s => { let best = null; for (let a = -.6; a <= .6; a += .01) for (let p = .1; p <= .98; p += .01) { let x = 0, z = 4.4, v = 3.2 + p * 9.5, vx = Math.sin(a) * v, vz = -Math.cos(a) * v, md = 9; for (let u = 0; u < 9; u += .016) { const sp = Math.hypot(vx, vz); if (sp < .25) break; vx -= vx / sp * 3.3 * .016; vz -= vz / sp * 3.3 * .016; vx += s.slope * 1.5 * .016; x += vx * .016; z += vz * .016; if (sp < 6) md = Math.min(md, Math.hypot(x - s.hx, z - s.hz)); if (Math.abs(x) > 3.9 || z < -9) break; } if (!best || md < best.md) best = { a, p, md }; } return best; };
  for (const win of [true, false]) { await start('golf', { map: 'dusk', seed: win ? 95 : 96 }); const b = await box('.gfb-cv'), fr = win ? await ask(FRX) : null, s0 = await ST('golf'), k = win ? solve(s0) : { a: Math.sign(s0.slope) * .5, p: .16 }; let n = 0; for (let i = 0; i < 3; i++) { const q = JSON.parse(await ask(`JSON.stringify(window.__toegun.golf.at(${Math.sin(k.a) * 6}, ${4.4 - Math.cos(k.a) * 6}))`)), P = at(b, ...q); await mouse('mouseMoved', ...P); await mouse('mousePressed', ...P); await when('golf', `s.pw >= ${k.p - .015}`); await mouse('mouseReleased', ...P); n++; const s = await wait('golf', s => !s.rolling || s.st !== 'play'); if (!s || s.st !== 'play') break; await sleep(200); } await rec('golf', win, b, fr, { putts: n }); }
  for (const win of [true, false]) { await start('rubber', { map: 'rain', seed: win ? 97 : 98 }); const b = await box('.rbb-cv'), fr = win ? await ask(FRX) : null; let n = 0; for (let i = 0; i < 8; i++) { const s = await ST('rubber'); if (!s || s.st !== 'play' || !s.cups.length) break; const q = s.cups[0], P = win ? at(b, q.x + q.v * .02, q.y) : at(b, 424, 140); await click(...P); n++; await sleep(150); } await rec('rubber', win, b, fr, { shots: n }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest77.json', JSON.stringify(out, null, 1));
out.realProfileTouched = stamp() !== before; await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
fs.writeFileSync('exetest77.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
