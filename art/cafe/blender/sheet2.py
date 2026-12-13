import sys,os
from PIL import Image,ImageDraw
d=sys.argv[1]; out=sys.argv[2]; ids=sys.argv[3].split(',')
cols=5; cw=330; ch=150
rows=(len(ids)+cols-1)//cols
sh=Image.new('RGB',(cols*cw,rows*ch),(214,200,178)); dr=ImageDraw.Draw(sh)
for k,fid in enumerate(ids):
    x0=(k%cols)*cw; y0=(k//cols)*ch
    p=os.path.join(d,'pan',fid+'.png')
    if os.path.exists(p): im=Image.open(p); im.thumbnail((150,120)); sh.paste(im,(x0,y0),im)
    p=os.path.join(d,'icon',fid+'.png')
    if os.path.exists(p): im=Image.open(p); im.thumbnail((70,62)); sh.paste(im,(x0+150,y0),im)
    p=os.path.join(d,'tray',fid+'.png')
    if os.path.exists(p): im=Image.open(p); im.thumbnail((110,90)); sh.paste(im,(x0+215,y0+20),im)
    dr.text((x0+4,y0+130),fid,fill=(0,0,0))
sh.save(out)
