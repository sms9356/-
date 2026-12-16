// 퇴근길 비상계단 v7.0 — 브라우저 확인: 배경 5종 · 캐릭터 · 시야(다음 계단 7개 이상) · 성공 · 실패 · 입력 규칙
const Q = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v53/' + (process.env.PFX || 'qa_');
const W = (page, fn, arg, t) => page.waitForFunction(fn, arg, { timeout: t || 60000, polling: 50 }).then(() => true, () => false);
export default async function run(page) {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 400))); page.on('console', m => { if (m.type() === 'error' && !/404/.test(m.text())) errs.push(m.text().slice(0, 300)); });
  await W(page, () => window.__toegun && window.__toegun.play, null, 120000);
  const shot = async n => { const el = await page.$('.stage'); if (el) await el.screenshot({ path: Q + n + '.png' }); };
  const P = (fn, a) => page.evaluate(fn, a);
  const ST = () => P(() => window.__toegun.stairs && window.__toegun.stairs.st());
  const out = { errs, runs: [] };
  const start = async (t) => {
    await P(() => { const T = window.__toegun; T.end && T.end(); }); await page.waitForTimeout(400);
    await P(t => { window.__stairsTest = t; window.__toegun.play('stairs'); }, t);
    return W(page, () => window.__toegun.stairs && window.__toegun.stairs.st().pre === 0, null, 30000);
  };
  /* 정답을 간격 ms로 n칸 누름(테스트 훅, 데이터 판정) */
  const go = async (n, gap) => { const d = await P(() => window.__toegun.stairs.dirs()); for (let i = 0; i < n; i++) { const s = await ST(); if (!s || s.state !== 'PLAY') break; await P(x => window.__toegun.stairs.press(x, 'test'), d[s.idx + (s.queue ? 1 : 0)]); await page.waitForTimeout(gap); } };
  const vis = async () => { const v = await P(() => window.__toegun.stairs.view()); const nx = v.next.filter(q => q.i > 0 && q.x >= 20 && q.x <= v.W - 20 && q.y >= 0 && q.y <= v.H - 10); return { char: v.char, charIn: v.char.x > 20 && v.char.x < v.W - 20 && v.char.y > 60 && v.char.y < v.H, nextVisible: nx.length - 1 }; };
  for (let m = 0; m < 5; m++) {
    const diff = ['normal', 'hard', 'easy', 'normal', 'hard'][m], ch = [0, 3, 5, 7, 8][m];
    const ok = await start({ seed: 500 + m, diff, map: m, char: ch });
    const r = { m, diff, ok }; if (!ok) { out.runs.push(r); continue; }
    r.st0 = await ST(); await page.waitForTimeout(300); await shot('start_' + m); r.vis0 = await vis();
    await go(m === 1 ? 6 : 11, 170); await page.waitForTimeout(260); r.vis1 = await vis(); await shot('mid_' + m);
    if (m === 0 || m === 3) {   // 끝까지 → 성공
      await go(40, 150); r.win = await W(page, () => window.__toegun.stairs && window.__toegun.stairs.st().state === 'WIN', null, 8000);
      await page.waitForTimeout(1350); await shot('win_' + m);
      r.after = await W(page, () => !window.__toegun.stairs, null, 6000);
    } else if (m === 1 || m === 4) {   // 오답 → 실패
      const s = await ST(), d = await P(() => window.__toegun.stairs.dirs());
      await P(x => window.__toegun.stairs.press(x, 'test'), -d[s.idx]); r.failSt = (await ST()).state;
      await page.waitForTimeout(300); await shot('fail_a_' + m); await page.waitForTimeout(800); await shot('fail_b_' + m); await page.waitForTimeout(700); await shot('fail_c_' + m);
      r.after = await W(page, () => !window.__toegun.stairs, null, 6000);
      r.failText = await P(() => (document.body.innerText.match(/계단이 없는 쪽[^\n]*\n?[^\n]*/) || [''])[0]);
    } else {   // 입력 규칙: 꾹 누르기 반복 · 키 + 클릭 동시 · 몰아치기 · 실제 키 · 실제 마우스(버튼 · 화면 반쪽)
      const d = await P(() => window.__toegun.stairs.dirs());
      let s = await ST(); const before = s.idx;
      await P(x => { document.dispatchEvent(new KeyboardEvent('keydown', { code: x < 0 ? 'ArrowLeft' : 'ArrowRight', key: x < 0 ? 'ArrowLeft' : 'ArrowRight', repeat: true, bubbles: true })); }, d[s.idx]);
      s = await ST(); r.repeat = { moved: s.idx - before, cnt: s.cnt.repeat };
      await page.waitForTimeout(250); s = await ST();
      const b2 = s.idx; await P(x => { const T = window.__toegun.stairs; T.press(x, 'key'); T.press(x, 'mouse'); }, d[s.idx]); await page.waitForTimeout(250); s = await ST();
      r.dedup = { moved: s.idx - b2, cnt: s.cnt.dedup };
      const b3 = s.idx; await P(dd => { const T = window.__toegun.stairs, i = T.st().idx; for (let k = 0; k < 4; k++) T.press(dd[i + k], 'key'); }, d); s = await ST();
      r.burst = { queue: s.queue, maxQ: s.maxQ, snap: s.cnt.snap }; await page.waitForTimeout(400); s = await ST(); r.burst.moved = s.idx - b3; r.burst.state = s.state;
      const b4 = s.idx; await page.keyboard.press(d[s.idx] < 0 ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(220); s = await ST(); r.realKey = s.idx - b4;
      const b5 = s.idx; await page.keyboard.press(d[s.idx] < 0 ? 'KeyA' : 'KeyD'); await page.waitForTimeout(220); s = await ST(); r.realAD = s.idx - b5;
      const btn = await page.$$('.sr-btn'); const bb = await btn[d[s.idx] < 0 ? 0 : 1].boundingBox(); const b6 = s.idx;
      await page.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.waitForTimeout(220); s = await ST(); r.realBtn = s.idx - b6;
      const pb = await (await page.$('.sr-play')).boundingBox(); const b7 = s.idx;
      await page.mouse.click(pb.x + pb.width * (d[s.idx] < 0 ? .2 : .8), pb.y + pb.height * .7); await page.waitForTimeout(220); s = await ST(); r.realHalf = s.idx - b7;
      r.cov = s.cov; r.state = s.state; await shot('input_' + m);
    }
    out.runs.push(r);
  }
  return out;
}
