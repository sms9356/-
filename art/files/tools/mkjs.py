# v50 파일들을 index에 넣을 한 덩어리(files.js)로 — rebuild.sh에서 씀
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['files_data.js', 'files_css.js', 'files_game.js']
b = ''.join(open(f, encoding='utf-8').read() + '\n' for f in FILES)
open('files.js', 'w', encoding='utf-8').write(b); print('files.js', len(b))
