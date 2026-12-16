# v56 파일들을 index에 넣을 한 덩어리(para.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['para_data.js', 'para_art.js', 'para_css.js']
STRIP = ["if (typeof module !== 'undefined') module.exports = PA_DATA;\n"]
def rd(f):
    s = io.open(f, encoding='utf-8').read()
    for x in STRIP: s = s.replace(x, '')
    return s
b = ''.join(rd(f).rstrip('\n') + '\n' for f in FILES) + io.open('para_game.js', encoding='utf-8').read()
assert 'module.exports' not in b
io.open('para.js', 'w', encoding='utf-8').write(b); print('para.js', len(b))
