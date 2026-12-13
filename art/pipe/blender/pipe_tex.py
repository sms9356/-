# 정수기 · 머그 로고 텍스처(PIL) — Blender 파이썬에는 PIL이 없어 따로 만든다
import os
from PIL import Image, ImageDraw, ImageFont
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tex')
for name, bg, fg, txt in (('pp_logo.png', (255, 255, 255, 0), (32, 58, 120, 255), '지력상사'), ('pp_logo_w.png', (255, 255, 255, 0), (255, 255, 255, 255), '지력상사'),
                          ('pp_boss.png', (20, 20, 24, 255), (232, 190, 92, 255), '지부장'), ('pp_mug.png', (250, 250, 248, 255), (36, 64, 130, 255), '지력상사')):
    im = Image.new('RGBA', (256, 128), bg); d = ImageDraw.Draw(im); f = ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf', 40)
    for i, hh in enumerate((26, 40, 54)): d.rectangle([104 + i * 16, 60 - hh, 114 + i * 16, 60], fill=fg)
    tw = d.textlength(txt, font=f); d.text(((256 - tw) / 2, 66), txt, font=f, fill=fg)
    im.save(os.path.join(T, name))
print('tex ok')
