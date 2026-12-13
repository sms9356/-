import sys,os
from PIL import Image
ids=sys.argv[2:]; out=sys.argv[1]; cw=224
cols=min(8,len(ids)); rows=(len(ids)+cols-1)//cols
sh=Image.new('RGB',(cols*cw,rows*cw),(196,156,110))
for i,iid in enumerate(ids):
    try:
        it=Image.open('render/item/%s.png'%iid).convert('RGBA').resize((cw,cw),Image.LANCZOS)
        sd=Image.open('render/shadow/%s.png'%iid).convert('RGBA').resize((cw,cw),Image.LANCZOS)
    except Exception as e: continue
    tile=Image.new('RGBA',(cw,cw),(196,156,110,255)); tile.alpha_composite(sd); tile.alpha_composite(it)
    sh.paste(tile.convert('RGB'),((i%cols)*cw,(i//cols)*cw))
sh.save(out)
