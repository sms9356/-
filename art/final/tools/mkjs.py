# v58 파일들을 index에 넣을 한 덩어리(final.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['final_data.js', 'final_css.js', 'final_art.js']
b = ''.join(io.open(f, encoding='utf-8').read().replace("if (typeof module !== 'undefined') module.exports = FN_DATA;\n", '') + '\n' for f in FILES) + io.open('final_game.js', encoding='utf-8').read()
io.open('final.js', 'w', encoding='utf-8').write(b); print('final.js', len(b))
