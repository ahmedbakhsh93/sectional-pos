from PIL import Image,ImageFilter,ImageDraw,ImageEnhance,ImageOps
import sys
W,H=1080,1350
cut=Image.open('cut.png').convert('RGBA')
a=cut.split()[3].point(lambda v:255 if v>128 else v*2)  # tighten mask
cut.putalpha(a.filter(ImageFilter.GaussianBlur(0.6)))
rgb=ImageEnhance.Contrast(cut.convert('RGB')).enhance(1.12);rgb=ImageEnhance.Brightness(rgb).enhance(1.05)
rgb.putalpha(cut.split()[3]);cut=rgb
h=1270;w=round(cut.width*h/cut.height);cut=cut.resize((w,h),Image.LANCZOS)
def bg(top,bot,name,logoInvert):
    g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g)
    for y in range(H):
        t=y/H;d.line([(0,y),(W,y)],fill=tuple(round(top[i]+(bot[i]-top[i])*t) for i in range(3)))
    # soft vignette light
    lg=Image.new('L',(W,H),0);ImageDraw.Draw(lg).ellipse((W*0.15,H*0.1,W*1.1,H*0.95),fill=60);lg=lg.filter(ImageFilter.GaussianBlur(160))
    g=Image.composite(Image.new('RGB',(W,H),(255,255,255)),g,lg)
    x,y=W-w,H-h
    sh=Image.new('L',(W,H),0);sh.paste(cut.split()[3].point(lambda v:v*0.55),(x+18,y+26));sh=sh.filter(ImageFilter.GaussianBlur(28))
    g=Image.composite(Image.new('RGB',(W,H),(0,0,0)),g,sh)
    g.paste(cut,(x,y),cut)
    # gold rule + logo top-left area
    m=Image.open('../logo.png').split()[3];bb=m.getbbox();m=m.crop(bb);lo=m;lw=300;lh=round(lo.height*lw/lo.width)
    col=Image.new('RGB',(lw,lh),(28,40,72) if not logoInvert else (212,165,55));m=m.resize((lw,lh),Image.LANCZOS)
    g.paste(col,(W-lw-48,48),m)
    ImageDraw.Draw(g).line([(W-lw-48,48+lh+14),(W-48,48+lh+14)],fill=(212,165,55),width=3)
    g.save(name,quality=93)
bg((233,226,214),(214,203,186),'v_stone.jpg',False)

