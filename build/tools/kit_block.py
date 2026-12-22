# P3 블록 조립: python build/tools/kit_block.py <id> <CSS 접두사> <원고.src.js> <결과.js>
# 원고 안의 /*@KIT*/ 자리에 art/p3-kit/kit.js 를 끼우고(@@ → 접두사, @ID@ → 업무 id), 지부장 상반신 함수(mkBust · bustOf)는 floors.js 에서 가져온다.
# 원고는 /*@KIT*/ 앞에서 MAPS · TAG · BUSTD · BUSTH 를 정해 두어야 한다. 접두사가 index.html 의 다른 업무와 겹치면 멈춘다.
import io, re, sys, os, subprocess
gid, pfx, src, out = sys.argv[1:5]; B = os.path.join(os.path.dirname(__file__), '..', '..'); rd = lambda p: io.open(p, encoding='utf-8').read().replace('\r\n', '\n')
f = rd(os.path.join(B, 'art/floors-v100/src/floors.js')); a = f.index('    /* 지부장 상반신: BOSS_FACE'); b = f.index('\n', f.index('    const BUST = {}, bustOf'))
s = rd(src); assert s.count('/*@KIT*/') == 1
s = s.replace('/*@KIT*/', rd(os.path.join(B, 'art/p3-kit/kit.js')).rstrip('\n')).replace('/*@MKBUST*/', f[a:b]).replace('@@', pfx).replace('@ID@', gid)
assert '/*@' not in s and '@ID@' not in s
page = rd(os.path.join(B, 'index.html')); st = [m.start() for m in re.finditer(r"[^A-Za-z0-9+/]%s-(css|cv|b)\b" % re.escape(pfx), page)]
own = [m.start() for t in ("add({ id: '%s'," % gid, "G.%s = { id: '%s'," % (gid, gid)) for m in re.finditer(re.escape(t), page)]
if st:
    e = re.compile(r'^  \} \}\);|^  \} \};', re.M).search(page, own[0]).end(); assert all(own[0] < x < e for x in st), '접두사가 다른 업무와 겹침'
io.open(out, 'w', encoding='utf-8', newline='\n').write(s); print('kit ok', gid, len(s))
sys.exit(subprocess.run(['node', '-e', "const s=require('fs').readFileSync(process.argv[1],'utf8');new Function('G','add',s.replace(/^add\\(/m,'(add)('));console.log('syntax ok')", out]).returncode)
