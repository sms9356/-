# v12.7 캐릭터 손질: python charfix1261.py <index.html>  — 지부장 전신 그림 추가, 옛 얼굴 · 도트 인물을 사용자 시트 그림으로 바꿈. 여러 번 실행하면 두 번째부터는 건너뜀
import io, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); P = sys.argv[1]
s = io.open(P, encoding='utf-8', newline='').read(); crlf = '\r\n' in s; s = s.replace('\r\n', '\n')
if 'const BOSS_FULL = ' in s: print('이미 적용됨'); sys.exit()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:140]); s = s.replace(a, b)
def block(start, end, inc=False):   # start 가 처음 나오는 곳부터 end 까지
    i = s.index(start); j = s.index(end, i); return i, j + (len(end) if inc else 0)
def within(start, end, a, b, n=1):   # 한 업무 안에서만 바꿈
    global s
    i = s.index(start); j = s.index(end, i + 10); t = s[i:j]; assert t.count(a) == n, (start[:30], t.count(a), a[:140]); s = s[:i] + t.replace(a, b) + s[j:]
G = lambda g: ("add({ id: '%s'," % g if s.count("add({ id: '%s'," % g) == 1 else "G.%s = { id: '%s'," % (g, g))
END = '\n  } }'

# 1) 지부장 전신 공용 그림
B = json.load(open(D + '/boss_full.json'))
js = "/* 지부장(지피티) 전신 공용 그림: BOSS_FACE 원본 얼굴 6종 + 같은 그림체의 전신. cx = 발 가운데, face = 얼굴 원본(240px)이 놓인 자리 [x, y, 배율] */\nconst BOSS_FULL = " + json.dumps({'w': B['w'], 'h': B['h'], 'cx': 89, 'split': [302, 90], 'face': [-31, -32, .94], 'src': {k: B[k] for k in ('idle', 'smug', 'shock', 'sus', 'angry', 'down')}}, separators=(',', ':')) + ";\n"
js += "const BOSS_IMG = {}, bossImg = f => BOSS_IMG[f] || (BOSS_IMG[f] = Object.assign(new Image(), { src: BOSS_FULL.src[f] || BOSS_FULL.src.idle }));\n"
js += """/* staffParts 와 같은 꼴(윗몸 · 두 다리, 발 가운데 · 발바닥 = (0,0)). paint(q, w, h)를 주면 나누기 전 그림에 덧칠(비에 젖은 옷 등) */
const bossParts = (f, hp, cb, paint) => { const F = BOSS_FULL, im = bossImg(f), go = () => { const k = hp / F.h, w = Math.round(F.w * k), a = document.createElement('canvas'); a.width = w; a.height = hp; const q = a.getContext('2d', { willReadFrequently: !!paint }); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, w, hp); if (paint) paint(q, w, hp);
  const ys = Math.round(F.split[0] * k), gx = Math.round(F.split[1] * k), cx = Math.round(F.cx * k), cut = (x, y, cw, ch) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d').drawImage(a, x, y, cw, ch, 0, 0, cw, ch); return { c, x: x - cx, y: y - hp }; };
  cb({ u: cut(0, 0, w, ys), l: cut(0, ys - 8, gx, hp - ys + 8), r: cut(gx, ys - 8, w - gx, hp - ys + 8), h: hp }); }; if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true }); };
"""
sub("\n/* 최종 보스전 「지부장님, 이제 퇴근하겠습니다!」 v7.6 — 화면 · 입력 · 소리 · 연출.", "\n" + js + "\n/* 최종 보스전 「지부장님, 이제 퇴근하겠습니다!」 v7.6 — 화면 · 입력 · 소리 · 연출.")

# 2) 메신저 · 선물 · 서명에 쓰던 옛 얼굴 9장 → 사용자 시트에서 오린 얼굴
i, j = block('const FACES = {"라무": "data:', '};\n', True); s = s[:i] + "const FACES = {};   // 직원 얼굴: 사용자 시트에서 오린 DN_FACES 를 이름으로 찾음(아래에서 채움)\n" + s[j:]
i = s.index('const DN_FACES = {"2"'); j = s.index('\n', i); s = s[:j + 1] + "for (const k in DN_FACES) FACES[DN_FACES[k].name] = DN_FACES[k].p256;\n" + s[j + 1:]
i, j = block("const BODY_IMG = new Image(); BODY_IMG.src = 'data:", "\n", True); assert s.count('BODY_IMG') == 2; s = s[:i] + s[j:]

# 3) 우산 의전: 상반신만 떠 있던 지부장 → 전신으로 나란히 걸음(판정 자리 B 는 그대로)
A, Z = "add({ id: 'rain',", '\n  } });'
i = s.index(A); j = s.index("    const wetK = () =>", i); i0 = s.index("    const WBU = {}, wetBust = ", i)
s = s[:i0] + """    /* 지부장 전신: 젖은 정도(0~6)만큼 옷이 짙어지고 물방울이 맺힘 */
    const WBU = {}, bossP = (face, k) => { const key = face + k; if (!(key in WBU)) { WBU[key] = null; bossParts(face, 300, p => { WBU[key] = p; }, k && ((u, w, hh) => { u.globalCompositeOperation = 'source-atop'; let s = 77; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }, yS = hh * .47;
      for (let i = 0; i < k * 7; i++) { const x = r() * w, y = yS + r() * (hh - yS), rr0 = (6 + r() * 9) * (.6 + k * .12) * 1.6, gr = u.createRadialGradient(x, y, 0, x, y, rr0); gr.addColorStop(0, 'rgba(10,18,60,.5)'); gr.addColorStop(.7, 'rgba(10,18,60,.36)'); gr.addColorStop(1, 'rgba(10,18,60,0)'); u.fillStyle = gr; u.fillRect(x - rr0, y - rr0, rr0 * 2, rr0 * 2); }
      u.fillStyle = `rgba(14,26,76,${.07 * k})`; u.fillRect(0, yS, w, hh); u.fillStyle = `rgba(90,140,210,${.035 * k})`; u.fillRect(0, 0, w, yS); u.strokeStyle = 'rgba(235,248,255,.75)'; u.lineWidth = 1.6; u.lineCap = 'round'; for (let i = 0; i < k * 2; i++) { const x = w * (.3 + r() * .42), y = hh * (.06 + r() * .2); u.beginPath(); u.moveTo(x, y); u.lineTo(x + (r() - .5) * 2, y + 4 + r() * 8); u.stroke(); } })); } return WBU[key] || (WBU.last && WBU.last); };
    bossP('idle', 0); for (const f of ['sus', 'angry', 'smug', 'shock']) bossImg(f); /* 젖은 단계 그림은 미리 하나씩 구워 둠(걷는 중에 만들면 설치판에서 화면이 끊김) */ 'sus0 sus1 sus2 idle1 idle2 smug0 sus3 angry4 angry5 angry6 smug1 smug2 sus4 shock6 smug3 shock1'.split(' ').forEach((q, i) => c.after(30 + i * 45, () => bossP(q.slice(0, -1), +q.slice(-1))));
""" + s[j:]
i = s.index("    /* 지부장: 앞쪽 가림 안에서 상반신만 보임(몸 아래는 가림 뒤) */", i); j = s.index("    /* 직원: 사용자 전신 그림 그대로(정수 칸 이동만). 우산대는", i)
s = s[:i] + """    /* 지부장: 전신으로 직원과 나란히 걸음(정수 칸 이동만) · 바닥에 비친 모습 · 흘러내리는 물방울 */
    const drawBoss = (x, walk, ph, face, k) => { const P2 = bossP(face, k); if (!P2) return; WBU.last = P2; const sh = !RM && st === 'play' && !wasCov && k > 1 ? Math.round(Math.sin(T * 60) * 1.4) : 0, ox = Math.round((x + OX) * 2) + sh, oy = Math.round((FOOT - 2 + OY) * 2), a = walk && !ph ? -5 : 0, b = walk && ph ? -5 : 0, bob = walk && !ph ? -2 : 0, al = g.globalAlpha;
      const put = () => { g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y + a); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y + b); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + bob); };
      g.fillStyle = 'rgba(0,0,14,.34)'; g.beginPath(); g.ellipse(x, FOOT, 34, 6, 0, 0, 7); g.fill();
      g.globalAlpha = al * (LOOK.bright ? .12 : .2); g.save(); g.setTransform(1, 0, 0, -1, 0, Math.round((FOOT - 2 + OY) * 4 + 4)); g.beginPath(); g.rect(ox - 120, oy - 130, 240, 134); g.clip(); put(); g.restore(); g.globalAlpha = al;
      g.setTransform(1, 0, 0, 1, 0, 0); put(); g.setTransform(2, 0, 0, 2, OX * 2, OY * 2);
      if (k > 0) { const by = FOOT - 152; g.fillStyle = '#c8ecff'; g.strokeStyle = 'rgba(30,70,130,.6)'; g.lineWidth = .8; g.beginPath(); for (let i = 0; i < k + 1; i++) { const u = (T * 1.5 + i * .37) % 1, xx = x - 21 + ((i * 17) % 44), yy = by + 16 + u * u * 112; g.moveTo(xx, yy - 4); g.quadraticCurveTo(xx + 3, yy + 1, xx, yy + 2.4); g.quadraticCurveTo(xx - 3, yy + 1, xx, yy - 4); } g.fill(); g.stroke(); } };
""" + s[j:]
bossline = "      if (!OFF.includes('boss')) { if (won) { if (et < .62) { g.globalAlpha = cl01((.62 - et) / .22); drawBoss(B + ease(et / .45) * (CARX + 164 - B), et < .4, Math.floor(et * 9) % 2, 'smug', wk); g.globalAlpha = 1; } } else drawBoss(B, walkB, ph, face, wk); }\n"
sub(bossline, '')
sub("      /* 지부장(안쪽 길) → 앞쪽 가림 */\n", "      /* 앞쪽 가림 → 지부장 · 직원이 나란히(지부장이 우산 아래) */\n")
sub("      if (!OFF.includes('umb')) pole(U, tilt, MEX, hop, (walkM || walkB) && ph); if (!OFF.includes('me')) drawMe(MEX, walkM || walkB, ph, hop);\n", bossline + "      if (!OFF.includes('umb')) pole(U, tilt, MEX, hop, (walkM || walkB) && ph); if (!OFF.includes('me')) drawMe(MEX, walkM || walkB, ph, hop);\n")
sub("if (walkB) fan(parts, B + (ph ? 13 : -13), BT - 8, 2, 50, 70); }", "if (walkB) fan(parts, B + (ph ? 13 : -13), FOOT, 3, 60, 90); }")

# 4) 단체사진: 연단 뒤 상반신 → 앞줄 가운데에 전신으로 섬(눈 깜빡임은 얼굴 원본 좌표에 그대로 얹음)
i = s.index("    const chief = () => { const s = D.stateAt(head, pt), k = BUSTD / 240"); j = s.index("\n    const weather = ", i)
s = s[:i] + """    const BP = {}, bossP = f => { if (!(f in BP)) { BP[f] = null; bossParts(f, 382, p => { BP[f] = p; }); } return BP[f] || BP.idle; }; for (const f of ['idle', 'shock', 'angry', 'smug']) bossP(f);
    const chief = () => { const s = D.stateAt(head, pt), f = st === 'play' || endT < .33 ? 'idle' : bface, P2 = bossP(f), foot = 520, j = Math.round(bup); if (!P2) return; g.fillStyle = 'rgba(0,0,0,.26)'; g.beginPath(); g.ellipse(CX, foot, 42, 6, 0, 0, 7); g.fill();
      g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = CX * 2, oy = (foot - j) * 2; for (const q of [P2.l, P2.r, P2.u]) g.drawImage(q.c, ox + q.x, oy + q.y);
      if (f === 'idle') { g.translate(ox - BOSS_FULL.cx + BOSS_FULL.face[0], oy - BOSS_FULL.h + BOSS_FULL.face[1]); g.scale(BOSS_FULL.face[2], BOSS_FULL.face[2]); [[71, 134, 12, 5], [124, 134, 13, 5]].forEach((e, i) => { const kd = kindOf(s, i); if (kd) lidB(...e, kd); }); } g.restore();
      RR(g, CX - 44, foot + 3, 88, 20, 5, 'rgba(20,16,30,.8)', '#e0b050', 1.6); TX(g, '지부장 지피티', CX, foot + 13.5, 12, '#ffe6a1'); };""" + s[j:]

# 5) 술래잡기: 의자 수레 → 전신으로 뛰어서 쫓아옴
i = s.index("      wheel(bx - 27, by2 - 10, 5, a); wheel(bx + 27, by2 - 10, 5, a); g.drawImage(chairC"); j = s.index("    const drawGuard = (q, live, ph) =>", i)
s = s[:i] + """      const ph = live ? Math.floor(q.dist / 24) % 2 : 0, P2 = bossP(face); if (!P2) return; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(bx, by2, 27, 6, 0, 0, 7); g.fill();
      g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); const ox = bx * 2, oy = Math.round((by2 - up) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y + (live && ph ? -7 : 0)); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y + (live && !ph ? -7 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + (live && ph ? -2 : 0)); g.restore(); };
""" + s[j:]
sub("    const drawBoss = (q, live) => { const bx = Math.round(q.x), by2 = Math.round(q.y), bob = live ? Math.round(Math.sin(t * 26)) * .5 : 0, a = q.dist / 6, face", "    const BP = {}, bossP = f => { if (!(f in BP)) { BP[f] = null; bossParts(f, 220, p => { BP[f] = p; }); } return BP[f] || BP.idle; }; for (const f of ['idle', 'angry', 'smug', 'shock']) bossP(f);\n    const drawBoss = (q, live) => { const bx = Math.round(q.x), by2 = Math.round(q.y), face")

# 6) 합치기(텀블러): 도트 머리 + 막대 몸 → 직원 전신
i = s.index("    const drawFigure = () => {\n      const base = IM.ui.figure_base"); j = s.index("      if (fig.clap > 0) { const k = Math.abs(Math.sin(fig.clap * 22)); g.fillStyle", i); e = s.index("      if (fig.alarm > 0 || nearOn) { txt('!'", j)
s = s[:i] + """    const drawFigure = () => {
      const bx = 176, foot = 508, jump = fig.jump > 0 ? Math.abs(Math.sin(fig.jump * 9)) * 9 * Math.min(1, fig.jump) : 0, bodyTop = foot - 78 - jump;
      g.fillStyle = 'rgba(30,18,10,.32)'; g.beginPath(); g.ellipse(bx, foot, 26 - jump * .6, 5, 0, 0, 7); g.fill(); FX.person(figSid, bx, foot, Math.round(jump) + (Math.sin(t * 2.2) > .6 ? .5 : 0), 228);
      if (fig.clap > 0 && Math.abs(Math.sin(fig.clap * 22)) > .9) txt('짝', bx + 40, bodyTop + 4, 12, '#ffe18a', 'center', INK, 3);
""" + s[e:]
within("G.merge = {", '\n  } };', "txt('!', bx + 30, bodyTop - 40 + Math.sin(t * 14) * 1.5, 22,", "txt('!', bx + 40, bodyTop - 14 + Math.sin(t * 14) * 1.5, 22,")
within("G.merge = {", '\n  } };', "txt('♪', bx + Math.cos(a) * 30, bodyTop - 20 + Math.sin(a) * 8,", "txt('♪', bx + Math.cos(a) * 44, bodyTop - 8 + Math.sin(a) * 10,")
within("G.merge = {", '\n  } };', "papers, boss, bubble, stamp,", "papers, boss, person, need1, bubble, stamp,")
within("G.merge = {", '\n  } };', "    const drawFigure = () => {", "    const figSid = TST && TST.staff || ['02', '03', '04', '05', '06', '07', '08', '09', '10'][Math.floor(Math.random() * 9)]; FX.need1(figSid, 228);\n    const drawFigure = () => {")

# 7) 파티션 미로: 24×36 도트 → 직원 전신(발걸음은 두 다리만), 아래 칸 얼굴은 시트 얼굴
A = "add({ id: 'maze'," if s.count("add({ id: 'maze',") == 1 else "G.maze = {"
i = s.index("    const LOOK = (() => { const L = SPOT.spotLook(SPOT.spotStaff(CI, 0)); delete L.held; return L; })(), CHAR_NAME = SPOT.SPOT_CHARACTERS[CI].name; need1(sid, 330);"); j = s.index("    /* 맵 줄 그림(18장)은 대부분 빈칸", i)
s = s[:i] + "    const CHAR_NAME = SPOT.SPOT_CHARACTERS[CI].name, CHP = 92, paints = 0; need1(sid, 330); need1(sid, CHP); staffImg(sid);\n" + s[j:]
sub("원래 크기 그대로 ---------- */\n    const CI = T && T.char", "순서의 번호, 그림은 사용자 시트 전신 ---------- */\n    const CI = T && T.char")
i = s.index("    /* 처음 쓰일 그림은 미리, 나머지는 판이 도는 동안 프레임마다 한 장씩 */"); e = s.index('\n\n    /* ---------- 소리', i) + 1; s = s[:i] + "    const PRE = [];\n" + s[e:]
sub("if (PRE.length) frame(...PRE.shift());", "")
i = s.index("    function charFrame() {\n      const panic = !ended && remain() < 5000"); j = s.index("    const charXY = () =>", i); s = s[:i] + s[j:]
sub("      g.globalAlpha = a; g.drawImage(charFrame(), X - 12, Y - 35, 24, 36); g.globalAlpha = 1;\n", """      const P2 = need1(sid, CHP); if (!P2) return; const wk = moving || (ended === 'win' && exitT < .45), ph = Math.floor((wk && !moving ? exitT * 18 : walkPh * 4)) % 2, jolt = !ended && (has && pt - gotT < .45 || found && !has && pt - foundT < .5) ? Math.round(Math.abs(Math.sin((has ? pt - gotT : pt - foundT) * 7)) * 5) : ended === 'win' && exitT >= .45 ? Math.round(Math.abs(Math.sin(endT * 9)) * 5) : 0, sh = ended === 'fail' && endT < 1 ? Math.round(Math.sin(endT * 40)) * 2 : 0;
      g.save(); g.setTransform(1, 0, 0, 1, Math.round(OX * 2), Math.round(OY * 2)); g.globalAlpha = a; const ox = Math.round(X * 2) + sh, oy = Math.round((Y - jolt) * 2); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y + (wk && ph ? -3 : 0)); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y + (wk && !ph ? -3 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + (wk && ph ? -1 : 0)); g.restore(); g.globalAlpha = 1;
""")
i = s.index("g.imageSmoothingEnabled = false; g.drawImage(frame('F', -1, ended === 'fail' ? 'surprised' : 'idle', 0,"); j = s.index("g.restore(); g.imageSmoothingEnabled = true;", i)
s = s[:i] + "{ const F = STAFF_FULL[sid], b = F.bust, im = staffImg(sid); g.fillStyle = '#e8e2f4'; g.fillRect(581, 514, 28, 25); g.imageSmoothingQuality = 'high'; if (im.complete && im.naturalWidth) g.drawImage(im, b[0], b[1], b[2], b[2], 580, 512, 30, 30); } " + s[j:]

# 8) 낙하산: 매달린 도트 인물 · 얼굴 칸 → 직원 전신(효과 층 해상도 2배)
i = s.index("    /* ---------- 직원 그림(인물 찾기 SPOT_PAINT, 읽기만) — 1배(48×72)"); j = s.index("    /* ---------- 화면 ---------- */", i)
s = s[:i] + """    /* ---------- 직원 그림: 사용자 시트 전신 그대로(효과 층 2배 해상도) · 정수 이동만 ---------- */
    let PSN = null, PSB = null; const paints = 0; staffParts(ME.id, 156, p => { PSN = p; }); staffParts(ME.id, 300, p => { PSB = p; });
    const FACE = { prep: 1, normal: 1, smile: 1, focusL: 1, focusR: 1, panic: 1, spot: 1, tense: 1, relief: 1, landing: 1, cheer: 1, fail: 1 }, PRE = [];

""" + s[j:]

sub("    const drawFace = k => { const q = faceCv.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 40, 40); q.drawImage(k, 4, 0, 40, 40, 0, 0, 40, 40); };\n    drawFace(paint('idle', 0, 'normal'));\n",
"""    /* 얼굴 칸 · 층 게이지의 얼굴: 시트 그림의 얼굴 부분(고품질 축소) */
    const faceIm = staffImg(ME.id), faceTo = (q, x, y, w) => { if (!(faceIm.complete && faceIm.naturalWidth)) return; const b = STAFF_FULL[ME.id].bust; q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(faceIm, b[0], b[1], b[2], b[2], x, y, w, w); };
    { const go = () => { const q = faceCv.getContext('2d'); q.clearRect(0, 0, 80, 80); faceTo(q, 0, 0, 80); drawGauge(0); }; if (faceIm.complete && faceIm.naturalWidth) setTimeout(go); else faceIm.addEventListener('load', go, { once: true }); }
""")
sub("const faceCv = h('canvas', { width: 40, height: 40 }), gaugeCv = h('canvas', { width: 102, height: 206, class: 'pc-gauge' }), chuteCv = h('canvas', { width: 96, height: 48, class: 'pc-chute' });",
"const faceCv = h('canvas', { width: 80, height: 80, style: 'image-rendering:auto' }), gaugeCv = h('canvas', { width: 204, height: 412, class: 'pc-gauge', style: 'image-rendering:auto' }), chuteCv = h('canvas', { width: 192, height: 96, class: 'pc-chute', style: 'image-rendering:auto' });")
sub("q.imageSmoothingEnabled = false; q.clearRect(0, 0, 102, 206);\n      const top = 8, fh = 17, bx = 34, bw = 30, pr = Math.max(0, Math.min(1, d / D.DEND))", "q.setTransform(2, 0, 0, 2, 0, 0); q.imageSmoothingEnabled = false; q.clearRect(0, 0, 102, 206);\n      const top = 8, fh = 17, bx = 34, bw = 30, pr = Math.max(0, Math.min(1, d / D.DEND))")
sub("q.drawImage(look('normal'), 12, 4, 24, 24, bx + bw + 6, iy, 24, 24);", "faceTo(q, bx + bw + 6, iy, 24);")
sub("{ const q = chuteCv.getContext('2d'); q.imageSmoothingEnabled = false; const cp = A.canopy(cui, 0, 0); q.drawImage(cp.c, 0, 16, 96, 48, 0, 0, 96, 48); }", "{ const q = chuteCv.getContext('2d'); q.imageSmoothingEnabled = false; const cp = A.canopy(cui, 0, 0); q.drawImage(cp.c, 0, 16, 96, 48, 0, 0, 192, 96); }")
within("add({ id: 'para',", '\n  } });', "const cv = h('canvas', { width: W, height: H }), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;", "const cv = h('canvas', { width: W * 2, height: H * 2, style: `width:${W}px;height:${H}px;image-rendering:auto` }), g = cv.getContext('2d'); g.scale(2, 2); g.imageSmoothingEnabled = false;")
within("add({ id: 'para',", '\n  } });', ", has: HAS,", ", has: !!PSN,")
i = s.index("    function drawPlayer() {\n      let x = Math.round(st.x)"); j = s.index("      /* 덮개(기울기는 픽셀로 바로 그림)", i); t = s[i:j]
t = t.replace(", kImg, cOpen", ", cOpen").replace(" kImg = look(faceK, false); }", " }").replace("        kImg = wt < .3 ? paint('happy', 0, 'smile') : wt < .9 ? paint('happy', Math.floor(wt * 8) % 4, 'smile') : look('cheer', false, Math.floor((wt - .9) * 12));\n", "        if (wt > .9) y -= Math.round(Math.abs(Math.sin((wt - .9) * 8)) * 10);\n").replace("        kImg = ft < .6 ? look('fail', false) : paint('wrong', Math.floor(ft * 6) % 4, 'sad'); x +=", "        x +=").replace("      } else kImg = look(faceK, blinkT < 0 && faceK === 'normal');\n", "      }\n      PXY = [x, y];\n")
assert 'kImg' not in t and 'PXY' in t and 'Math.abs(Math.sin((wt' in t; s = s[:i] + "    let PXY = null;\n" + t + s[j:]
sub("const hy = y - 11, hl = x - 13, hr = x + 13;", "const hy = y - 4, hl = x - 10, hr = x + 10;   /* 줄은 어깨 멜빵에 이어짐 */")
sub("      g.drawImage(kImg, x - 24, y - 36);\n", "")
sub("state === 'WIN' ? 120 : 84, .2); fg.globalCompositeOperation = 'source-over'; }\n", """state === 'WIN' ? 120 : 84, .2); fg.globalCompositeOperation = 'source-over'; }
      if (PXY && PSN) { fg.setTransform(1, 0, 0, 1, 0, 0); const ox = PXY[0] * 2, oy = (PXY[1] + 37) * 2, air = state === 'PLAY' || state === 'INTRO', k = air ? Math.sin(FS.t * 3.2) : 0; fg.drawImage(PSN.l.c, ox + PSN.l.x, oy + PSN.l.y - (k > .35 ? 4 : 0)); fg.drawImage(PSN.r.c, ox + PSN.r.x, oy + PSN.r.y - (k < -.35 ? 4 : 0)); fg.drawImage(PSN.u.c, ox + PSN.u.x, oy + PSN.u.y); fg.setTransform(2, 0, 0, 2, 0, 0); }
""")
s = s.replace("staffParts(ME.id, 156, p => { PSN = p; }); staffParts(ME.id, 300, p => { PSB = p; });", "staffParts(ME.id, 156, p => { PSN = p; });").replace("let PSN = null, PSB = null;", "let PSN = null;")

# 9) 퇴근 버스: 갈색 머리 도트 회사원 → 직원 전신(화면도 3배 해상도로)
Z = '\n  } }'
A = "add({ id: 'bus'," if s.count("add({ id: 'bus',") == 1 else "G.bus = {"
sub("const cv = h('canvas', { class: 'bs-cv', width: AW * 2, height: AH * 2 }), g = cv.getContext('2d');\n    const memCv", "const cv = h('canvas', { class: 'bs-cv', width: AW * 3, height: AH * 3 }), g = cv.getContext('2d');\n    const memCv")
sub("      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;\n", "      g.setTransform(3, 0, 0, 3, 0, 0); g.imageSmoothingEnabled = false;\n", s.count("      g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false;\n"))
i = s.index("    const HPAL = Object.assign({}, PAL, { Q: '#a8e4ff'"); j = s.index("    const H = { x: HERO_X, y: FEET, pose: 'idle'", i)
s = s[:i] + "    const HSID = String(2 + Math.floor(Math.random() * 9)).padStart(2, '0'); let HP3 = null; staffParts(HSID, 120, p => { HP3 = p; });\n" + s[j:]
i = s.index("      const sp = hero(pose, f), x = R(H.x - 8), y = R(H.y - 27)"); j = s.index("      if (pose === 'surprised') { g.fillStyle = '#fbf6e9';", i)
s = s[:i] + """      const x = R(H.x - 8), y = R(H.y - 38), up = pose === 'happy' ? Math.abs(Math.sin(t * 10)) * 9 : pose === 'surprised' ? 3 : 0, dn = pose === 'sad' ? 2 : 0;
      if (!H.inBus) { g.fillStyle = 'rgba(10,8,20,.35)'; g.beginPath(); g.ellipse(H.x, H.y, 10, 2.4, 0, 0, 7); g.fill(); }
      if (HP3) { const P2 = HP3, wk = pose === 'walk', ox = R(H.x * 3), oy = R(H.y * 3 - up); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(P2.l.c, ox + P2.l.x, oy + P2.l.y - (wk && f ? 5 : 0)); g.drawImage(P2.r.c, ox + P2.r.x, oy + P2.r.y - (wk && !f ? 5 : 0)); g.drawImage(P2.u.c, ox + P2.u.x, oy + P2.u.y + dn - (wk && f ? 1 : 0)); g.setTransform(3, 0, 0, 3, 0, 0); }
""" + s[j:]
sub("if (pose === 'sad') { g.fillStyle = '#9fd0ff'; g.fillRect(x + 14, y + 3, 1, 2); g.fillRect(x + 13, y + 5, 2, 1); }", "if (pose === 'sad') { g.fillStyle = '#9fd0ff'; g.fillRect(x + 17, y + 6, 1, 2); g.fillRect(x + 16, y + 8, 2, 1); }")
i = s.index("const BUS_HERO = ["); j = s.index("\n", i); print('BUS_HERO 줄 끝:', s[j-40:j]); 
# 10) 에어컨: 1.5배 화면에서 가는 글자 획이 끊기던 것
sub(".acw-cv{position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:pixelated}", ".acw-cv{position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:auto}")

for c, tail in (('drn-cv', 'position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:'), ('kkw-cv', 'position:absolute;left:0;top:0;width:852px;height:548px;touch-action:none;cursor:pointer;image-rendering:'), ('sl-cv', 'position:absolute;inset:0;width:100%;height:100%;image-rendering:')): sub('.%s{%spixelated}' % (c, tail), '.%s{%sauto}' % (c, tail))

M = "add({ id: 'maze'," if s.count("add({ id: 'maze',") == 1 else "G.maze = {"
sub("y > Y - (pt < 1.7 ? 66 : 44) && y < Y + 8;", "y > Y - (pt < 1.7 ? 80 : 56) && y < Y + 8;")
sub("y = Y - 47 - Math.abs(Math.sin(t * 5)) * 4; g.globalAlpha = a; RR(g, X - 24, y - 9, 48, 17, 5, '#ffcf5a'", "y = Math.max(74, Y - 61 - Math.abs(Math.sin(t * 5)) * 4); g.globalAlpha = a; RR(g, X - 24, y - 9, 48, 17, 5, '#ffcf5a'")

sub("Math.max(90, Y - 46 - Math.sin(k * 3.1416) * 6)", "Math.max(90, Y - 58 - Math.sin(k * 3.1416) * 6)")

# 11) 독립 검수(rv/boss · rv/staff · rv/ui)에서 나온 결함 수정
rows = json.load(open(D + '/fix_boss.json', encoding='utf-8'))
for o, n in rows: sub(o.replace('\r\n', '\n'), n.replace('\r\n', '\n'))
FIX, DEL = json.load(open(D + '/fix_ui.json', encoding='utf-8'))
for o, n in FIX: sub(o, n)
for d in DEL:
    L = [l for l in s.split('\n') if l.startswith(d)]; assert L, d
    for l in L: assert s.count(l + '\n') == 1, (d, s.count(l + '\n')); s = s.replace(l + '\n', '')
sub("      if (!H.inBus) { g.fillStyle = 'rgba(10,8,20,.35)'; g.beginPath(); g.ellipse(H.x, H.y, 10, 2.4, 0, 0, 7); g.fill(); }\n", '')
sub("      if (HP3) { const P2 = H.inBus && HPB || HP3,", "      if (!H.inBus) { g.fillStyle = 'rgba(10,8,20,.35)'; g.beginPath(); g.ellipse(H.x, fy, 10, 2.4, 0, 0, 7); g.fill(); }\n      if (HP3) { const P2 = H.inBus && HPB || HP3,")
sub("      if (pose === 'surprised') { g.fillStyle = '#fbf6e9'; g.fillRect(x + 6, y - 11, 5, 9);", "      if (pose === 'surprised' && !H.inBus) { g.fillStyle = '#fbf6e9'; g.fillRect(x + 6, y - 11, 5, 9);")
sub("if (H.inBus && b === boardBus) heroDraw(); busDraw(b, 'front'); });", "if (H.inBus && b === boardBus) heroDraw(); busDraw(b, 'front'); });\n      if (H.show && H.inBus && H.pose === 'surprised') { const x = R(H.x - 24), y = R(H.y - 34); g.fillStyle = '#fbf6e9'; g.fillRect(x, y, 7, 13); g.fillStyle = '#d8453a'; g.fillRect(x + 2, y + 2, 3, 6); g.fillRect(x + 2, y + 9, 3, 2); }")
within("G.merge = {", '\n  } };', "const a = t * 3 + i * 2.1; txt('♪', bx + Math.cos(a) * 44, bodyTop - 8", "const a = t * 3 + i * 2.1; if (Math.abs(Math.cos(a)) < .66) continue; txt('♪', bx + Math.cos(a) * 44, bodyTop - 8")
within("G.merge = {", '\n  } };', "txt('짝', bx + 40, bodyTop + 4, 12,", "txt('짝', bx + 42, bodyTop + 22, 12,")
sub("q.r[1] > 34 ? q.r[1] - 16 : q.r[1] + q.r[3] + 18", "q.r[1] > 34 && !(PXY && Math.abs(q.r[0] + q.r[2] / 2 - PXY[0]) < 74 && q.r[1] - 16 > PXY[1] - 52 && q.r[1] - 16 < PXY[1] + 40) ? q.r[1] - 16 : q.r[1] + q.r[3] + 18")
sub("OT(g, '!', X + (Y < 136 ? 21 : 0), Math.max(90, Y - 48), 24, '#ffd34a', 6)", "OT(g, '!', X + (Y < 146 ? 24 : 0), Math.max(90, Y - 60), 24, '#ffd34a', 6)")
sub("y = CDY - 40 - Math.min(1, fly.t / .18) * 8 + (29.5 - CDY + 48) * e", "y = CDY - 54 - Math.min(1, fly.t / .18) * 8 + (29.5 - CDY + 62) * e")
i = s.index("y = Math.max(74, Y - 61 - Math.abs(Math.sin(t * 5)) * 4);"); j = s.index("TX(g, '출발!', X, y + .5, 12, '#3a2408');", i) + len("TX(g, '출발!', X, y + .5, 12, '#3a2408');"); t0 = s[i:j]
s = s[:i] + t0.replace('Math.max(74, Y - 61 -', 'Math.max(83, Y - 61 -').replace(";", ", X2 = X + (Y < 146 ? 46 : 0);", 1).replace('(g, X - 24,', '(g, X2 - 24,').replace('g.moveTo(X - 5,', 'g.moveTo(X2 - 5,').replace('g.lineTo(X + 5,', 'g.lineTo(X2 + 5,').replace('g.lineTo(X, y', 'g.lineTo(X2, y').replace("'출발!', X, y", "'출발!', X2, y") + s[j:]
# 쓰지 않게 된 그림: 연단 · 의자 수레 · 경광등 · 옛 버스 도트
A = s.index("/* ==== 워크숍 단체사진(photo)"); i = s.index("    const [podC, pq] = mk(170, 100);", A); s = s[:i] + s[s.index('\n', i) + 1:]
A = s.index("/* ==== 지부장 술래잡기(chase)")
def cutl(st, upto=None):
    global s
    i = s.index(st, A); s = s[:i] + s[(s.index(upto, i) if upto else s.index('\n', i) + 1):]
cutl("    const [chairC, hq] = mk(92, 70);"); cutl("    const [cartC, tq] = mk(92, 66);", "    const [sirC, siq] ="); cutl("    const [sirC, siq] ="); cutl("    const [sirB, sq] ="); cutl("    const wheel = (wx, wy, r, a) =>")
sub("coneC, beamC, sirB, sirC, cartC, chairC, glowW, glowR]", "coneC, beamC, glowW, glowR]")
i = s.index("const BUS_HERO = ["); s = s[:i] + s[s.index("'];\n", i) + 4:]
sub("앞쪽 낮은 가림(지부장은 그 안쪽 길을 걸어 상반신만 보임 · 직원은 바깥쪽을 걸음)", "뒤쪽 낮은 가림(지부장과 직원은 그 앞을 나란히 걷고, 차에 탈 때만 지부장이 가림 뒤로)")
sub("지부장(연단 뒤 상반신) + 직원 7명", "지부장(앞줄 가운데 전신) + 직원 7명"); sub("    /* 지부장: 연단 뒤 상반신. 눈은", "    /* 지부장: 앞줄 가운데 전신. 눈은")
s = s[:A] + s[A:].replace("바퀴 달린 책상을 탄 지부장(BOSS_FACE 상반신)", "두 발로 뛰는 지부장(전신)", 1)

if crlf: s = s.replace('\n', '\r\n')
io.open(P, 'w', encoding='utf-8', newline='').write(s); print('적용', len(s))
