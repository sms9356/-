import sys,os
from PIL import Image,ImageDraw
d=sys.argv[1]; out=sys.argv[2]; ids=sys.argv[3].split(',')
W=330*3+20; rows=[]
for fid in ids:
    ims=[]
    for m in ('pan','icon','tray'):
        p=os.path.join(d,m,fid+'.png')
        ims.append(Image.open(p) if os.path.exists(p) else Image.new('RGBA',(10,10)))
    rows.append(ims)
H=sum(max(i.height for i in r)+6 for r in rows)
sh=Image.new('RGB',(W,H),(214,200,178)); y=0
for r in rows:
    x=4
    for im in r: sh.paste(im,(x,y),im); x+=334
    y+=max(i.height for i in r)+6
sh.save(out)
