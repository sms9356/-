// launch the packaged exe, v12.1: 구내식당 배식 · 막차 잡기 · 대리 서명 · 조는 동료 깨우기 · 직장인 필수템 — 실제 키보드와 마우스 입력 확인, 봇으로 성공과 실패, 무대 크기, 프레임
// 사용자의 실제 저장 기록을 건드리지 않게 임시 저장 폴더(--user-data-dir)로 띄우고, 정말 빈 기록으로 시작했는지 확인한 뒤에만 진행
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'bjt-exetest-')), real = path.join(process.env.APPDATA, '부장님, 퇴근하겠습니다'), stamp = () => { let m = 0; const w = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); try { if (e.isDirectory()) w(p); else m = Math.max(m, fs.statSync(p).mtimeMs); } catch (x) {} } }; try { w(real); } catch (x) {} return m; }, before = stamp();
const child = spawn(exe, ['--user-data-dir=' + prof, '--remote-debugging-port=9361', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)), T = (p, ms, n) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + n)), ms))]);
let out = { launched: false, runs: [] };
try {
  let tabs = null;
  for (let i = 0; i < 240 && !tabs; i++) { await sleep(500); try { tabs = await T((await T(fetch('http://127.0.0.1:9361/json'), 2000, 'fetch')).json(), 2000, 'json'); if (!tabs.length) tabs = null; } catch (e) {} }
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
  const waitEnd = async g => { for (let i = 0; i < 600; i++) { const l = await ask(`JSON.stringify(window.__${g}Last)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const box = async sel => JSON.parse(await ask(`(() => { const b = document.querySelector('${sel}').getBoundingClientRect(); return JSON.stringify([b.left, b.top, b.width, b.height]); })()`));
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 90) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const tap = async sel => { const b = await box(sel); await click(b[0] + b[2] / 2, b[1] + b[3] / 2); };
  const wait = async (g, f) => { for (let i = 0; i < 300; i++) { const s = await ST(g); if (!s || f(s)) return s; await sleep(30); } return null; };
  const rec = async (g, win, b, fr, x) => { const l = await waitEnd(g); out.runs.push(Object.assign({ how: g + (win ? '' : ' wrong'), size: b.slice(2).map(Math.round), frames: fr, st: l && l.st, why: l && l.why, last: l, input: JSON.parse(await ask(`JSON.stringify(window.__inp.splice(0).slice(0, 60))`)) }, x)); if (!l) { const live = async () => JSON.parse(await ask(`JSON.stringify({ raf: window.__raf, vis: document.visibilityState, focus: document.hasFocus(), errs: window.__errs, st: window.__toegun.${g} && window.__toegun.${g}.st() })`)); const p = await live(); await sleep(1500); out.stuck = [p, await live()]; throw new Error('끝나지 않음: ' + g); } };
  // 순간을 맞추는 업무: 페이지 안에서 조건이 맞는 프레임을 기다렸다가 실제 마우스로 누름(누르기까지 걸리는 시간은 lead 로 미리 당김)
  const when = (g, cond) => ask(`new Promise(res => { const ok = s => ${cond}, t0 = performance.now(); (function f() { const K = window.__toegun.${g}; if (!K || performance.now() - t0 > 25000) return res('timeout'); const s = K.st(); if (s.st !== 'play') return res('end'); if (ok(s)) return res('go'); requestAnimationFrame(f); })(); })`);
  const at = (b, x, y) => [b[0] + x * b[2] / 852, b[1] + y * b[3] / 548];
  const FR2 = FRX.replace('< 90', '< 200'), CVS = { stack: 'skb', hanoi: 'hnb', wire: 'wrb', runner: 'rnb' };
  const VK = { Space: 32, Digit1: 49, Digit2: 50, Digit3: 51, Digit4: 52, Digit5: 53, Digit6: 54, Digit7: 55, Digit8: 56, Digit9: 57 }, kd = (type, k) => send('Input.dispatchKeyEvent', { type, code: k, key: k === 'Space' ? ' ' : k.replace('Digit', '').replace(/^Key(.)$/, (m, c) => c.toLowerCase()), windowsVirtualKeyCode: VK[k] }), press = async k => { await kd('keyDown', k); await sleep(40); await kd('keyUp', k); };
  const JB = (g, x) => ask(`(() => { const K0 = window.__toegun.${g}; let nx = 0; (function f() { const K = window.__toegun.${g}; if (!K || K !== K0) return; const s = K.st(); if (s.st !== 'play') return; if (s.t >= nx) { ${x} } requestAnimationFrame(f); })(); })(); 1`);
  Object.assign(VK, { ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, KeyA: 65, KeyW: 87, KeyQ: 81 });
  for (const g of ['cafe', 'sprint', 'trace', 'odd', 'merge']) await ask(fs.readFileSync(`bot_${g}.js`, 'utf8') + ';1');
  const HUM = { cafe: [.12, 0], sprint: [.15, 0], trace: [.12, 0], odd: [.5, 0], merge: [.15, 0] }, bot = (g, good) => ask(`(window.__bot_${g}(${good}, ${HUM[g].join(', ')}), 1)`);
  /* 업무마다: 실제 마우스 · 키보드 한 번씩 → 새 판을 봇이 끝까지 → 실패 판 */
  const J = async x => JSON.parse(await ask(`JSON.stringify(${x})`)), K = g => 'window.__toegun.' + g;
  for (const [g, map] of [['cafe', 'feast'], ['sprint', 'neon'], ['trace', 'mou'], ['odd', 'winter'], ['merge', 'boss']].filter(x => !process.env.G || process.env.G.split(' ').includes(x[0]))) {
    await start(g, { map, seed: 41 }); const b = await box('.stage'), real = []; await wait(g, s => s.t > .5 && s.ready !== false);
    if (g === 'cafe') { for (let k = 0; k < 2; k++) { const n0 = (await ST(g)).n; let p = null; for (let i = 0; i < 200 && !p; i++) { p = await J(`(() => { const K = ${K(g)}, v = K.info(), q = K.pans().filter(p => p.x > 80 && p.x < 760 && p.want && !v.served.includes(p.id))[0]; return q ? [q.x, 0, q.cy, q.tagY] : null; })()`); if (!p) await sleep(30); } await click(...at(b, p[0] + 4, k ? p[3] : p[2])); await sleep(250); real.push([k ? 'mouse 이름표' : 'mouse 반찬', (await ST(g)).n - n0]); } }
    if (g === 'sprint') { const s0 = await ST(g); await click(...at(b, 90, 520)); await click(...at(b, 762, 520)); const s1 = await ST(g); await press('ArrowLeft'); await press('ArrowRight'); const s2 = await ST(g); real.push(['mouse', s1.steps - s0.steps], ['key', s2.steps - s1.steps]); }
    if (g === 'trace') { const P = await J(`${K(g)}.pts()`); await mouse('mousePressed', ...at(b, ...P[0])); for (let i = 1; i < P.length; i += 3) await mouse('mouseMoved', ...at(b, ...P[i])); await mouse('mouseMoved', ...at(b, ...P[P.length - 1])); await sleep(150); const s = await ST(g); await mouse('mouseReleased', ...at(b, ...P[P.length - 1])); real.push(['mouse 서명', s && s.st, s && s.idx + '/' + s.n]); await waitEnd(g); }
    if (g === 'odd') for (const how of ['mouse', 'key']) { let e = null; for (let i = 0; i < 400 && !e; i++) { e = await J(`(${K(g)}.info().emps.filter(e => e.st === 'sleep')[0]) || null`); if (!e) await sleep(40); } const n0 = (await J(`${K(g)}.info()`)).n; if (how === 'key') await press('Digit' + (e.i + 1)); else await click(...at(b, [142, 425, 710][e.i % 3], [150, 264, 378][Math.floor(e.i / 3)])); await sleep(250); real.push([how, (await J(`${K(g)}.info()`)).n - n0]); }
    if (g === 'merge') { const n0 = (await J(`${K(g)}.info()`)).drops; await mouse('mouseMoved', ...at(b, 330, 250)); await click(...at(b, 330, 250)); await sleep(900); const n1 = (await J(`${K(g)}.info()`)).drops; await press('Space'); await sleep(300); const n2 = (await J(`${K(g)}.info()`)).drops; real.push(['mouse', n1 - n0], ['key', n2 - n1]); }
    await start(g, { map, seed: 43 }); const fr = ask(FR2); await bot(g, true); await rec(g, true, b, await fr, { realInput: real });
    await start(g, { map, seed: 91 }); if (g === 'merge') await ask(`(() => { const c = window.__toegun.state.ctx; c.penalty(c.limit / 1000 - 6); })(); 1`); await bot(g, false); await rec(g, false, b, null, null); }
  await start('floors', null); await sleep(2500); out.floorsFrames = await ask(FR2);
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest90.json', JSON.stringify(out, null, 1));
out.realProfileTouched = stamp() !== before; await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
fs.writeFileSync('exetest90.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
