// launch the packaged exe, v10.1: 숨은 미션 3종(금고 · 복권 · 창고) — 실제 마우스로 성공, 금고 기회 소진, 창고 벌점, 무대 크기, 프레임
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
  const start = (g, o) => ask(`(async () => { const T = window.__toegun, g = '${g}'; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window['__' + g + 'Last'] = null; window['__' + g + 'Test'] = ${JSON.stringify(o)}; T.secret(g); T.state.practice = true;
      for (let i = 0; i < 400 && !(T[g] && T[g].st && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50)); return 'ok'; })()`);
  const ST = async g => JSON.parse(await ask(`JSON.stringify(window.__toegun.${g} ? window.__toegun.${g}.st() : null)`));
  const waitEnd = async g => { for (let i = 0; i < 400; i++) { const l = await ask(`JSON.stringify(window.__${g}Last)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const box = async sel => JSON.parse(await ask(`(() => { const b = document.querySelector('${sel}').getBoundingClientRect(); return JSON.stringify([b.left, b.top, b.width, b.height]); })()`));
  const FRX = `new Promise(res => { const a = []; let l = performance.now(), k = 0; (function f() { const t = performance.now(); a.push(t - l); l = t; if (++k < 90) requestAnimationFrame(f); else { const s = a.slice(5).sort((p, q) => p - q); res(JSON.stringify({ p50: +s[s.length >> 1].toFixed(1), p95: +s[Math.floor(s.length * .95)].toFixed(1) })); } })(); })`;
  const key = async d => { const b = await box(`.sfb-k[data-k="${d}"]`); await click(b[0] + b[2] / 2, b[1] + b[3] / 2); await sleep(70); };
  const guess = async a => { for (const d of a) await key(d); await key('ok'); };
  // 1) 금고: 틀렸다가 열기 · 기회 소진
  { await start('safe', { map: 'room', code: [4, 0, 7] }); const b = await box('.sfb-cv'), fr = await ask(FRX); await guess([1, 2, 3]); await guess([4, 0, 7]); const l = await waitEnd('safe'); out.runs.push({ how: 'safe open', size: b.slice(2).map(Math.round), frames: fr, st: l.st, n: l.n, log: l.log }); }
  { await start('safe', { map: 'sky', code: [5, 0, 9] }); for (const x of ['123', '234', '346', '467', '678', '781', '812']) await guess([...x].map(Number)); const l = await waitEnd('safe'); out.runs.push({ how: 'safe lose', st: l.st, n: l.n, hint: l.hint, why: l.why }); }
  // 2) 복권: 누른 채 문지르기
  { await start('lotto', { map: 'shop', r: .05 }); const b = await box('.ltb-cv'), k = b[2] / 852, s = await ST('lotto'), f = s.foil, X = x => b[0] + (f[0] + x) * k, Y = y => b[1] + (f[1] + y) * k; const fr = await ask(FRX); await mouse('mousePressed', X(4), Y(20)); let c = 0; for (let y = 20; y < 300; y += 38) { const L = c++ % 2; for (let i = 0; i <= 12; i++) await mouse('mouseMoved', X((L ? 1 - i / 12 : i / 12) * 412), Y(y)); await sleep(130); const q = await ST('lotto'); if (!q || q.st !== 'play') break; } await mouse('mouseReleased', X(200), Y(290)); const l = await waitEnd('lotto'); out.runs.push({ how: 'lotto', size: b.slice(2).map(Math.round), frames: fr, st: l.st, prizeN: l.prizeN, clear: l.clear, t: l.t }); }
  // 3) 창고: 가짜 한 번 누르고 셋 찾기 · 가만히
  { await start('dark', { map: 'server' }); const b = await box('.dkb-cv'), k = b[2] / 852, s = await ST('dark'), fr = await ask(FRX), hit = async q => { await mouse('mouseMoved', b[0] + q[0] * k, b[1] + q[1] * k); await sleep(250); await click(b[0] + q[0] * k, b[1] + q[1] * k); await sleep(120); }; await hit(s.fakes[0]); for (const q of s.stamps) await hit(q); const l = await waitEnd('dark'); out.runs.push({ how: 'dark', size: b.slice(2).map(Math.round), frames: fr, st: l.st, found: l.found, bad: l.bad, t: l.t }); }
  { await start('dark', { map: 'attic' }); const l = await waitEnd('dark'); out.runs.push({ how: 'dark idle', st: l.st, found: l.found, t: l.t }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest70.json', JSON.stringify(out, null, 1));
out.realProfileTouched = stamp() !== before; await sleep(1500); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
fs.writeFileSync('exetest70.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
