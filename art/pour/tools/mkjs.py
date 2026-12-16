# v57 파일들을 index에 넣을 한 덩어리(pour.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['pour_data.js', 'pour_css.js', 'pour_art.js']
b = ''.join(io.open(f, encoding='utf-8').read().replace("if (typeof module !== 'undefined') module.exports = PO_DATA;\n", '') + '\n' for f in FILES) + io.open('pour_game.js', encoding='utf-8').read()
io.open('pour.js', 'w', encoding='utf-8').write(b); print('pour.js', len(b))
