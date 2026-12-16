# v54 파일들을 index에 넣을 한 덩어리(cubes.js)로 — rebuild.sh에서 씀
import os, io
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['cubes_data.js', 'cubes_css.js', 'cubes_art.js']
b = ''.join(io.open(f, encoding='utf-8').read().replace("if (typeof module !== 'undefined') module.exports = IV_DATA;\n", '') + '\n' for f in FILES) + io.open('cubes_game.js', encoding='utf-8').read()
io.open('cubes.js', 'w', encoding='utf-8').write(b); print('cubes.js', len(b))
