import json,os,shutil,sys
meta=json.load(open('render/meta.json'))
for d in sys.argv[1:]:
    p=d+'/meta.json'
    if not os.path.exists(p): continue
    m=json.load(open(p))
    for k,v in m['props'].items():
        if os.path.exists(f'{d}/{k}_obj.png') and os.path.exists(f'{d}/{k}_shadow.png'):
            for suf in ('_obj.png','_shadow.png'): shutil.copy(f'{d}/{k}{suf}', f'render/{k}{suf}')
            meta['props'][k]=v
    for k,v in m['bgs'].items():
        if os.path.exists(f'{d}/bg_{k}.png'): shutil.copy(f'{d}/bg_{k}.png', f'render/bg_{k}.png'); meta['bgs'][k]=v
json.dump(meta,open('render/meta.json','w'),indent=0); print(len(meta['props']), list(meta['bgs']))
