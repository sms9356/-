# v53 파일들을 index에 넣을 한 덩어리(stairs.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['../src/stairs_data.js', '../src/stairs_css.js', '../src/stairs_art.js']
b = ''.join(io.open(f, encoding='utf-8').read().replace("if (typeof module !== 'undefined') module.exports = ST_DATA;\n", '') + '\n' for f in FILES) + io.open('../src/stairs_game.js', encoding='utf-8').read()
io.open('stairs.js', 'w', encoding='utf-8').write(b); print('stairs.js', len(b))
