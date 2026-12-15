# v49 파일들을 index에 넣을 한 덩어리(captcha.js)로 — rebuild.sh에서 씀
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES = ['captcha_data.js', 'captcha_css.js', 'captcha_game.js']
b = ''.join(open(f, encoding='utf-8').read() + '\n' for f in FILES)
open('captcha.js', 'w', encoding='utf-8').write(b); print('captcha.js', len(b))
