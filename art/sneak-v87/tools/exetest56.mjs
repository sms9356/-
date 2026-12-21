// launch the packaged exe, v8.7: 지부장 눈 피하기 — 실제 스페이스 누르고 있기(이동), 봇으로 비상구까지 성공, 볼 때 누르고 있으면 걸림 문구
// + 보안 인증 퍼즐(조각 5개): 조각 칸 안에 5개 모두, 빈 자리 점선, 실제 마우스로 정답 조각 끌어다 놓기 → 다음 단계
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
  const startS = (o, bot) => ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__sneakLast = null; window.__sneakTest = ${JSON.stringify(o)}; T.play('sneak'); T.state.practice = true; const bot = ${bot == null ? 'null' : bot};
      if (bot != null) { const tok = window.__botTok = {}; let warnAt = -1, last = null, down = false; const kk = type => window.dispatchEvent(new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true }));
        (function f() { if (window.__botTok !== tok) return; const S = window.__toegun.sneak; if (!S) { if (!window.__sneakLast) requestAnimationFrame(f); return; } const s = S.st(); if (s.state !== last) { last = s.state; if (s.state === 'warn') warnAt = s.t; }
          const want = s.st === 'play' && (s.state === 'work' || (s.state === 'warn' && s.t - warnAt < bot)); if (want !== down) { kk(want ? 'keydown' : 'keyup'); down = want; } requestAnimationFrame(f); })(); } else window.__botTok = null;
      for (let i = 0; i < 400 && !(T.sneak && T.state.ctx && T.state.ctx.started); i++) await new Promise(r => setTimeout(r, 50));
      const c = T.state.ctx, f0 = c.fail; window.__why = null; c.fail = function (w) { window.__why = w || 'timeup'; return f0.apply(this, arguments); }; return 'ok'; })()`);
  const ST = async () => JSON.parse(await ask(`JSON.stringify(window.__toegun.sneak ? window.__toegun.sneak.st() : null)`));
  const waitEnd = async () => { for (let i = 0; i < 300; i++) { const l = await ask(`JSON.stringify(window.__sneakLast)`); if (l && l !== 'null') return JSON.parse(l); await sleep(100); } return null; };
  const waitState = async (k) => { for (let i = 0; i < 200; i++) { const s = await ST(); if (s && s.state === k) return s; await sleep(30); } return null; };
  // 1) 실제 스페이스 누르고 있기(일하는 중)
  { await startS({ map: 'sunset', staff: '03', seed: 5 }); const s0 = await waitState('work'); await key(1); await sleep(300); await key(0); const s1 = await ST(); out.runs.push({ how: 'Space 0.3s (work)', moved: Math.round(s1.x - s0.x), state: s1.state }); }
  // 2) 봇('…?' 뒤 0.12초까지만 이동)으로 비상구까지
  { await startS({ map: 'night', staff: '07', seed: 21 }, 0.12); const last = await waitEnd(); out.runs.push({ how: 'bot', last, why: await ask('window.__why') }); await ask('window.__botTok = null; 1'); }
  // 3) 볼 때 실제 스페이스 누르고 있기 → 걸림
  { await startS({ map: 'wood', staff: '09', seed: 9 }); await waitState('look'); await key(1); await sleep(500); await key(0); const last = await waitEnd(); out.runs.push({ how: 'Space during look', last, why: await ask('window.__why') }); }
  // 4) 보안 인증 퍼즐(조각 5개)
  { await ask(`(async () => { const T = window.__toegun; T.end && T.end(); await new Promise(r => setTimeout(r, 300)); window.__captchaTest = { types: ['D', 'A', 'B'], diffs: [2, 0, 0], sets: { D: 41 } }; T.state.practice = true; T.play('captcha'); T.state.practice = true;
      for (let i = 0; i < 600 && !(document.querySelectorAll('.cp-tray .cp-pc').length >= 5 && document.querySelector('.cp-hole svg')); i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 1000)); return 1; })()`);
    const m = JSON.parse(await ask(`(() => { const q = document.querySelector('.cp-q').getBoundingClientRect(), tr = document.querySelector('.cp-tray').getBoundingClientRect();
      const ps = [...document.querySelectorAll('.cp-tray .cp-pc')], hole = document.querySelector('.cp-hole'), hl = parseFloat(hole.style.left), ht = parseFloat(hole.style.top);
      const inside = ps.filter(p => { const r = p.querySelector('i').getBoundingClientRect(); return r.top >= q.top - 1 && r.bottom <= q.bottom + 1 && r.left >= tr.left - 1 && r.right <= tr.right + 1; }).length;
      const ok = ps.find(p => { const [x, y] = getComputedStyle(p.querySelector('i')).backgroundPosition.split(' ').map(parseFloat); return Math.abs(-x - hl) < 1.5 && Math.abs(-y - ht) < 1.5; });
      const r = ok.querySelector('i').getBoundingClientRect(), hr = hole.getBoundingClientRect();
      return JSON.stringify({ n: ps.length, inside, dash: getComputedStyle(hole.querySelector('path.l')).strokeDasharray, a: [r.left + r.width * .45, r.top + r.height * .5], b: [hr.left + hr.width * .45, hr.top + hr.height * .5] }); })()`));
    await mouse('mouseMoved', m.a[0], m.a[1]); await mouse('mousePressed', m.a[0], m.a[1]);
    for (let k = 1; k <= 14; k++) { await mouse('mouseMoved', m.a[0] + (m.b[0] - m.a[0]) * k / 14, m.a[1] + (m.b[1] - m.a[1]) * k / 14); await sleep(20); }
    await mouse('mouseReleased', m.b[0], m.b[1]); await sleep(2500);
    const after = await ask(`(document.querySelector('.cp-pz') ? 'still puzzle' : 'next stage') + ' / step ' + (document.querySelector('.cp-steps .on, .cp-prog .on') ? [...document.querySelectorAll('.cp-steps .on, .cp-prog .on')].length : '?')`);
    out.runs.push({ how: 'captcha puzzle drag (real mouse)', n: m.n, inside: m.inside, dash: m.dash, after }); }
  await ask(`window.__toegun.end && window.__toegun.end(); 1`);
  out.errs = await ask(`JSON.stringify(window.__errs === undefined ? 'reloaded' : window.__errs)`);
} catch (e) { out.error = String(e && e.stack || e); }
try { child.kill(); } catch (e) {}
try { execSync('taskkill /PID ' + child.pid + ' /T /F', { stdio: 'ignore' }); } catch (e) {}
fs.writeFileSync('exetest56.json', JSON.stringify(out, null, 1));
console.log('done');
process.exit(0);
