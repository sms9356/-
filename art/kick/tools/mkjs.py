# v45 파일들을 index에 넣을 한 덩어리(kick.js)로 — rebuild.sh에서 씀
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FILES=['kick_data.js','kick_art.js','kick_css.js','kick_game.js']
def body():
    b=''.join(open(f,encoding='utf-8').read()+'\n' for f in FILES)
    for m in ['KK_DATA','KK_ART']: b=b.replace("if (typeof module !== 'undefined') module.exports = %s;\n"%m,"")
    b=b.replace("const D = (typeof KK_DATA !== 'undefined') ? KK_DATA : require('./kick_data.js');","const D = KK_DATA;")
    return b
if __name__=='__main__':
    b=body(); open('kick.js','w',encoding='utf-8').write(b); print('kick.js', len(b))
