// 보안 인증 퍼즐 수정 확인: 조각 칸 안에 n개 모두, 구멍 선, 드래그(오답 복귀 · 정답), 탭 선택, 힌트
const OUT = 'C:/Users/sms93/AppData/Local/Temp/claude/s/910877069862/scratchpad/v61/shots/';
export default async function run(page) {
  const errs = []; page.on('pageerror', e => errs.push(String(e)));
  await page.setViewportSize({ width: 1280, height: 860 });
  await page.waitForFunction(() => window.__toegun && window.__toegun.play, null, { timeout: 900000 });
  const res = [];
  const start = async (si, d) => {
    await page.evaluate(([si, d]) => { const T = window.__toegun; T.end && T.end(); window.__captchaTest = { types: ['D', 'A', 'B'], diffs: [d, 0, 0], sets: { D: si } }; T.state.practice = true; T.play('captcha'); }, [si, d]);
    await page.waitForFunction(() => document.querySelectorAll('.cp-pc').length >= 3 && document.querySelector('.cp-hole svg'), null, { timeout: 60000 });
    await page.waitForTimeout(1000);
  };
  const measure = () => page.evaluate(() => {
    const tr = document.querySelector('.cp-tray').getBoundingClientRect(), q = document.querySelector('.cp-q').getBoundingClientRect();
    const pcs = [...document.querySelectorAll('.cp-tray .cp-pc')].map(p => p.querySelector('i').getBoundingClientRect());
    const out = pcs.filter(r => r.top < q.top - 1 || r.bottom > q.bottom + 1 || r.left < tr.left - 1 || r.right > tr.right + 1).length;
    // 조각 그림(볼록 포함 실제 모양)끼리 겹치는지: 각 조각 중심 열에서 화면 픽셀 확인 대신 상자 기준 간격
    const tops = pcs.map(r => Math.round(r.top)).sort((a, b) => a - b), step = tops.slice(1).map((t, i) => t - tops[i]);
    const hole = document.querySelector('.cp-hole'), path = hole.querySelector('path.l');
    return { n: pcs.length, out, step, holeW: Math.round(hole.getBoundingClientRect().width), dash: getComputedStyle(path).strokeDasharray, stroke: getComputedStyle(path).stroke };
  });
  // 1) 어려움(5조각) 세트 3곳 + 보통(4) + 쉬움(3)
  for (const [si, d] of [[3, 2], [41, 2], [99, 2], [1, 1], [0, 0]]) { await start(si, d); res.push({ si, d, ...(await measure()) }); if (si === 3) await page.screenshot({ path: OUT + 'pz_fix5.png' }); }
  // 2) 드래그: 오답 조각 → 구멍 → 돌아옴, 정답 조각 → 구멍 → 성공(다음 단계)
  await start(41, 2);
  const drag = async ok => {
    const info = await page.evaluate(ok => { const ps = [...document.querySelectorAll('.cp-pc')]; const st = window.__toegun.state.ctx; return null; }, ok);
    const tgt = await page.evaluate(ok => {
      const ps = [...document.querySelectorAll('.cp-tray .cp-pc')];
      const okEl = ps.find(p => p.__ok); return null;
    }, ok);
    return tgt;
  };
  // 정답 조각은 배경 위치가 구멍 위치와 같음
  const pick = ok => page.evaluate(ok => {
    const hole = document.querySelector('.cp-hole'), hl = parseFloat(hole.style.left), ht = parseFloat(hole.style.top);
    const ps = [...document.querySelectorAll('.cp-tray .cp-pc')];
    const isOk = p => { const [x, y] = getComputedStyle(p.querySelector('i')).backgroundPosition.split(' ').map(parseFloat); return Math.abs(-x - hl) < 1.5 && Math.abs(-y - ht) < 1.5; };
    const p = ps.find(q => isOk(q) === ok); const r = p.querySelector('i').getBoundingClientRect(), hr = hole.getBoundingClientRect();
    // 조각 몸통 중심(상자 안 tb 여백 고려: 몸통은 상자 12~68 → 중심 40/80)
    return { x: r.left + r.width * .45, y: r.top + r.height * .5, hx: hr.left + hr.width * .45, hy: hr.top + hr.height * .5, idx: ps.indexOf(p) };
  }, ok);
  const doDrag = async (a) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let k = 1; k <= 12; k++) { await page.mouse.move(a.x + (a.hx - a.x) * k / 12, a.y + (a.hy - a.y) * k / 12); await page.waitForTimeout(16); } await page.mouse.up(); };
  const stage = () => page.evaluate(() => (document.querySelector('.cp-pz') ? 'D' : 'other') + '|' + (document.querySelectorAll('.cp-tray .cp-pc').length));
  const lives = () => page.evaluate(() => document.querySelectorAll('.cp-heart.on, .cp-life.on, .cp-lv .on').length);
  const w = await pick(false); await doDrag(w); await page.waitForTimeout(1200);
  const afterWrong = await stage();
  await page.screenshot({ path: OUT + 'pz_fix_wrong.png' });
  const o = await pick(true); await doDrag(o); await page.waitForTimeout(400);
  await page.screenshot({ path: OUT + 'pz_fix_ok.png' });
  await page.waitForTimeout(1600);
  const afterOk = await stage();
  // 3) 탭 선택 → 구멍 탭 + 선택 빛이 보이는지(필터가 잘리지 않음: 조각 상자에 clip-path 없음)
  await start(3, 2);
  const t = await pick(true); await page.mouse.click(t.x, t.y); await page.waitForTimeout(250);
  const pickState = await page.evaluate(() => { const p = document.querySelector('.cp-pc.pick'); return p ? { cls: p.className, boxClip: getComputedStyle(p).clipPath, filt: getComputedStyle(p).filter.slice(0, 40) } : null; });
  await page.screenshot({ path: OUT + 'pz_fix_pick.png' });
  await page.mouse.click(t.hx, t.hy); await page.waitForTimeout(2000);
  const afterTap = await stage();
  // 4) 힌트
  await start(99, 2);
  await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => /힌트/.test(b.textContent)); b && b.click(); });
  await page.waitForTimeout(650);
  const hint = await page.evaluate(() => ({ pc: !!document.querySelector('.cp-pc.hint'), hole: !!document.querySelector('.cp-hole.hint'), op: document.querySelector('.cp-pc.hint') && getComputedStyle(document.querySelector('.cp-pc.hint')).opacity }));
  await page.screenshot({ path: OUT + 'pz_fix_hint.png' });
  await page.evaluate(() => window.__toegun.end && window.__toegun.end());
  return { res, afterWrong, afterOk, pickState, afterTap, hint, errs };
}
