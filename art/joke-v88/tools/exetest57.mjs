// launch the packaged exe, v8.8: 아재개그 피하기 — 실제 ← 누르고 있기(이동), 실제 마우스 이동, 피하는 봇으로 10개 버티기, 가만히 있으면 맞음 문구
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
const exe = 'C:/Users/sms93/bujang-toegun/dist/BujangToegun-win32-x64/BujangToegun.exe';
const child = spawn(exe, ['--remote-debugging-port=9353', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'], { detached: false, stdio: 'ignore' });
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
  const key = async down => send('Input.dispatchKeyEvent', { type: down ? 'keyDown' : 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32, text: down ? ' ' : undefined });
  const mouse = (type, x, y) => send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: type === 'mouseMoved' ? 0 : 1, pointerType: 'mouse' });
  await sleep(8000); for (let i = 0; i < 240; i++) { try { const ok = await T((async () => { const r = await send('Runtime.evaluate', { expression: '!!(window.__toegun && window.__toegun.ids)', returnByValue: true }); return r && r.result && r.result.value; })(), 5000, 'ready'); if (ok) break; } catch (e) {} await sleep(1000); }
  await ask(`window.__errs = []; window.addEventListener('error', e => window.__errs.push(String(e.message))); window.addEventListener('unhandledrejection', e => window.__errs.push(String(e.reason))); 1`);
  out.state = await ask(`JSON.stringify({ ver: document.querySelector('.t-credit').textContent.slice(0, 9), games: window.__toegun.ids.length })`);
  const keyA = async (down) => send('Input.dispatchKeyEvent', { type: down ? 'rawKeyDown' : 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
  const startJ = (o, bot) => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__jokeLast = null; window.__jokeTest = ${JSON.stringify(o)}; T.play('joke'); T.state.practice = true; const tok = window.__botTok = {};
      if (${bot ? 'true' : 'false'}) (function f() { if (window.__botTok !== tok) return; const J = window.__toegun.joke; if (!J) { if (!window.__jokeLast) requestAnimationFrame(f); return; } const s = J.st(); if (s.st !== 'play') return; const cv = document.querySelector('.jq-cv'), rc = cv.getBoundingClientRect();
        const sim = cand => { let px = s.x; const ss = s.shots.map(q => ({ ...q })), dt = 1 / 60; for (let k = 1; k <= 66; k++) { px += (cand - px) * Math.min(1, dt * 12); for (const q of ss) { q.x += q.vx * dt; q.y += q.vy * dt; if (Math.abs(q.x - px) < q.w / 2 + 20 && q.y + 20 > 432 && q.y - 20 < 542) return k; } } return 99; };
        let best = s.x, bs = -1e9; for (let cx = 40; cx <= 812; cx += 12) { const h = sim(cx), sc = h * 100 - Math.abs(cx - s.x) * .05 - Math.abs(cx - 426) * .02; if (sc > bs) { bs = sc; best = cx; } } const want = sim(s.x) >= 99 ? s.x : best;
        cv.dispatchEvent(new PointerEvent('pointermove', { clientX: rc.left + want / 852 * rc.width, clientY: rc.top + rc.height * .8, bubbles: true })); requestAnimationFrame(f); })();
      for (let i = 0; i < 400 && !(T.joke && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.joke ? window.__toegun.joke.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 400; i++) { const l = await ask(`JSON.stringify(window.__jokeLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  // 1) 실제 ← 0.4초, 실제 마우스 이동
  { await startJ({ map: 'meeting', staff: '03', seed: 5 }); const s0 = await ST(); await keyA(1); await sleep(400); await keyA(0); await sleep(250); const s1 = await ST();
    const b = JSON.parse(await ask(`(() => { const r = document.querySelector('.jq-cv').getBoundingClientRect(); return JSON.stringify([r.left, r.top, r.width / 852, r.height / 548]); })()`));
    await mouse('mouseMoved', b[0] + 700 * b[2], b[1] + 450 * b[3]); await sleep(500); const s2 = await ST();
    out.runs.push({ how: 'ArrowLeft 0.4s + mouse to 700', left: Math.round(s0.x - s1.x), mouseX: s2 && s2.x, canvasOnPage: [Math.round(b[2] * 852), Math.round(b[3] * 548)], stageOnPage: JSON.parse(await ask(`(() => { const r = document.querySelector('.jq').getBoundingClientRect(); return JSON.stringify([Math.round(r.width), Math.round(r.height)]); })()`)) }); await ask('window.__toegun.end && window.__toegun.end(); 1'); }
  // 2) 피하는 봇
  { await startJ({ map: 'party', staff: '07', seed: 21 }, true); const last = await waitEnd(); out.runs.push({ how: 'bot', last, why: await ask('window.__why') }); await ask('window.__botTok = null; 1'); }
  // 3) 가만히 → 맞음
  { await startJ({ map: 'night', staff: '09', seed: 9 }); const last = await waitEnd(); out.runs.push({ how: 'still', last, why: await ask('window.__why') }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest57.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
