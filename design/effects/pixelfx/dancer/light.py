"""Bake local shadow and bloom from the actual ENKA silhouettes after enka.py."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageChops
out=Path('public/assets/game/dancer')
names='crescent ribbon silk pyre wings bird sun birdRise sunRise lily moth'
for name in names.split():
    n={'moth':12,'lily':78}.get(name,24)
    src=Image.open(out/f'en-{name}.webp').convert('RGBA')
    w,h=src.width//6,src.height//(n//6)
    # Bake at half resolution with padding, then downsample the soft light once more.
    atlas=Image.new('RGBA',src.size)
    for j in range(n):
        x,y=j%6*w,j//6*h
        im=Image.new('RGBA',(w,h))
        im.paste(src.crop((x,y,x+w,y+h)).resize((w//2,h//2)),(w//4,h//4))
        alpha=im.getchannel('A')
        hot=ImageChops.multiply(alpha,im.getchannel('G'))
        def mist(mask,r,color,factor,dy=0):
            layer=Image.new('RGBA',im.size,color)
            a=mask.filter(ImageFilter.GaussianBlur(r)).point(lambda p:p*factor)
            layer.putalpha(ImageChops.offset(a,0,dy))
            return layer
        size=min(w,h)
        light=mist(alpha,size*.057,'#210413',2.3,int(h*.044))
        light.alpha_composite(mist(alpha,size*.085,'#fe3010',1.42))
        light.alpha_composite(mist(hot,size*.034,'#ff9a24',3.8))
        light.alpha_composite(mist(hot,size*.012,'#fffbd9',2.6))
        atlas.paste(light,(x,y))
    atlas=atlas.resize((atlas.width//2,atlas.height//2),Image.Resampling.BILINEAR)
    atlas.save(out/f'en-{name}Light.webp',lossless=True)
