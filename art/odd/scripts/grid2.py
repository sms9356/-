from PIL import Image, ImageDraw
import numpy as np, pickle
from ds2 import ds, names
D={n:ds(n) for n in names}
pickle.dump(D,open('ds_cache.pkl','wb'))
Z=12; tiles=[]
for n in names:
    a=D[n][:32]; H,W=a.shape[:2]
    im=Image.fromarray(a,'RGBA'); bg=Image.new('RGBA',im.size,(70,70,80,255)); bg.alpha_composite(im)
    big=bg.resize((W*Z,H*Z),Image.NEAREST); d=ImageDraw.Draw(big)
    for x in range(W):
        d.line([(x*Z,0),(x*Z,H*Z)],fill=(0,0,0,50) if x%5 else (255,255,0,170))
        if x%5==0: d.text((x*Z+1,1),str(x),fill=(255,255,0,255))
    for y in range(H):
        d.line([(0,y*Z),(W*Z,y*Z)],fill=(0,0,0,50) if y%5 else (255,255,0,170))
        if y%5==0: d.text((1,y*Z+1),str(y),fill=(0,255,255,255))
    d.text((W*Z-30,H*Z-12),n[:2],fill=(255,255,255,255))
    tiles.append(big)
W=max(t.width for t in tiles); H=max(t.height for t in tiles)
for part in range(2):
    sel=tiles[part*5:part*5+5]
    s=Image.new('RGB',(W*len(sel),H),(0,0,0))
    for k,t in enumerate(sel): s.paste(t,(k*W,0))
    s.save('g2_%d.png'%part)
