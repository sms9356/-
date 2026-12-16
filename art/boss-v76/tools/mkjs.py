# v59 파일들을 index에 넣을 한 덩어리(boss.js)로 — rebuild.sh(up98.py)에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['boss_data.js', 'boss_css.js', 'boss_art.js', 'staff_art.js', 'staff_full.js']
b = ''.join(io.open(f, encoding='utf-8').read().replace("if (typeof module !== 'undefined') module.exports = BS_DATA;\n", '') + '\n' for f in FILES) + io.open('boss_game.js', encoding='utf-8').read()
io.open('boss.js', 'w', encoding='utf-8').write(b); print('boss.js', len(b))
