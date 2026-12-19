"""SEKKA 011. Run with Pillow from the repository root."""
from math import sin, cos, pi, sqrt, atan2
from random import Random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops

out=Path("public/assets/game/dancer")
palette=['#'+c for c in '101436 24245e 493995 536ae0 268fe6 4ed6ff acfaff f5ffff ffffff e3c7ff ffaad3 ffd68c'.split()]
def sat(x): return min(1,max(0,x))
def pt(x,y,a,r): return (round(x+r*cos(a)),round(y+r*sin(a)))
def poly(p,k): d.polygon(p,palette[k])
def line(p,k,w=1): d.line(p,palette[k],w)
def star(x,y,r):
    for a in [0,pi/2]:
        line([pt(x,y,a,-r),pt(x,y,a,r)],6)
    d.rectangle((x-1,y-1,x+1,y+1),palette[8])
def sheet(name,w,h,n,draw):
    global d,ph,u,im,rng
    atlas=Image.new("RGBA",(6*w,h*(n//6)))
    halo=Image.new("RGBA",(3*w,h*(n//6)//2))
    for j in range(n):
        im=Image.new('RGBA',(w,h))
        d=ImageDraw.Draw(im)
        u=j/(n-1)
        ph=j*2*pi/n
        rng=Random(113)
        draw()
        atlas.paste(im,(j%6*w,j//6*h))
        # Warm lilac shadows, cold blue reflection, white light only on the brightest ice.
        mask=Image.new("L",(w,h))
        mask.paste(ImageChops.multiply(im.getchannel("A"),im.getchannel("G")).resize((w//2,h//2)),(w//4,h//4))
        glow=Image.new("RGBA",(w,h))
        for rgb,blur,gain in [("#2b19ac",.075,2.7),("#2084ff",.046,2.4),("#64edff",.018,1.9)]:
            layer=Image.new("RGBA",(w,h),rgb)
            layer.putalpha(mask.filter(ImageFilter.GaussianBlur(min(w,h)*blur)).point(lambda v:v*gain))
            glow.alpha_composite(layer)
        halo.paste(glow.resize((w//2,h//2)),(j%6*w//2,j//6*h//2))
    for suffix,image in [('',atlas),('-light',halo)]:
        image.save(out/f'se-{name}{suffix}.webp',lossless=True,method=3)

def facet(x,y,a,r,w,shine):
    if r<1:return
    def p(l,b):
        return (round(x+r*l*cos(a)-b*w*sin(a)),round(y+r*l*sin(a)+b*w*cos(a)))
    base=p(0,0); tip=p(1,0); mid=p(.52,-.16)
    left=p(.62,-1); right=p(.69,.84)
    poly([base,left,tip,right],1)
    poly([base,mid,left],3)
    poly([mid,right,base],2)
    poly([mid,left,tip],6 if shine>.3 else 4)
    poly([mid,tip,right],9 if shine>.7 else 5)
    line([base,left,tip],7)
    line([base,right,tip],5)
    line([base,mid,tip],6)
    line([p(.31,-.46),mid,right],9)
    if shine>.86:star(*tip,3)
def flake(x,y,r,a):
    for j in range(6):
        b=a+j*pi/3
        line([(x,y),pt(x,y,b,r)],7,2 if r>20 else 1)
        for l in [.4,.68]:
            q=pt(x,y,b,l*r)
            for sign in [-1,1]:line([q,pt(*q,b+sign*.94,r*.3)],6)
def flower():
    for layer in range(3):
        for j in range(6):
            a=j*pi/3+layer*.52
            k=sat((u-.09*layer-.04*(j%3))*1.65)
            r=(96-23*layer)*k
            facet(104,104,a,r,r*.25,sin(ph*2+j))
            if layer==0:
                for s in [-1,1]:
                    q=pt(104,104,a,.59*r)
                    facet(*q,a+s*.98,r*.35,r*.045,cos(j+ph))
    if u>.62:flake(104,104,(u-.62)*78,pi/6)
def plum(x,y,r,a):
    if r<.5:return
    for j in range(5):
        b=a+j*pi*.4
        for k,col in enumerate([2,9,7]):
            q=pt(x,y,b,r*(.52+.06*k))
            z=r*(.43-.06*k)
            d.ellipse((q[0]-z,q[1]-z,q[0]+z,q[1]+z),palette[col])
        q=pt(x,y,b+.25,r*.39)
        line([(x,y),q],10)
        d.point(q,palette[11])
def moon():
    # Moonlit sea, glacial ridges and a bough of white plum.
    for y in range(10,151):
        for x in range(10,151):
            r=sqrt((x-80)**2+(y-80)**2)
            if r>70:continue
            ridge=96+8*sin(x*.07)+3*sin(x*.25)+2*sin(x*.47)
            col=7 if y<46 else 6
            if y>ridge:col=3 if y>ridge+6 else 5
            if y>115:col=4 if sin(y*1.9+x*.12+ph)>.6 else 2
            if r>67:col=8
            d.point((x,y),palette[col])
    line([(15,103),(43,93),(64,94),(79,83),(95,82)],1,2)
    line([(48,92),(57,106),(73,110)],2,2)
    line([(99,64),(116,67),(133,56)],2,2)
    line([(103,58),(106,41),(98,27)],2,2)
    line([(9,105),(38,85),(65,73),(93,68),(126,38),(147,34)],1,4)
    line([(43,84),(57,58),(59,33)],2,2)
    for j,(x,y) in enumerate([(37,85),(54,67),(61,41),(84,70),(103,57),(122,41),(137,33),(65,96),(80,83),(127,60),(99,29)]):
        plum(x,y,7+4*sin(j*4)**2,ph*.05+j)
    for i in range(9):
        star(16+i*16,round(55+33*sin(i*11+ph*.04)),1+round(2*sin(ph+i)**2))
def slash():
    # Multiple independently tapering brushstrokes with a traveling edge.
    for j in range(15):
        a=rng.uniform(-1,1)
        stop=rng.uniform(.54,1)
        prev=None
        for k in range(124):
            t=k/123
            v=t*stop*sat(u*3.5)
            if v<max(0,u-.44)*1.6:continue
            q=(round(12+200*v),round(70-47*sin(v*2.82)+a*(4+21*(1-v))+4*sin(v*8+j+ph)))
            if prev:line([prev,q],([2,3,4,5,9,6][j%6] if j<14 else 8),1+int((4 if j<14 else 2)*sin(t*pi)))
            prev=q
    if u<.6:star(min(209,12+round(u*600)),round(69-47*sin(sat(u*3)*2.82)),7)
def bloom():
    for j in range(11):
        a=-pi/2+(j-5)*.209
        k=sat((u-.05*(j%4))*2)
        r=k*(105-8*abs(j-5)+8*sin(7*j))
        facet(80,116,a,r,13*k,cos(j+ph))
    for i in range(5):
        plum(45+17*i,106-round(9*sin(i*9)),7*sat((u-.52)*4),i)
def sword():
    poly([(32,145),(23,55),(29,38),(37,38),(41,55)],1)
    poly([(32,145),(24,55),(32,42)],5)
    poly([(32,145),(39,55),(32,42)],3)
    line([(24,55),(32,145),(40,55)],7,2)
    line([(32,48),(32,128)],6)
    line([(32,8),(32,42)],1,6)
    for j in range(6):line([(29,12+j*4),(35,15+j*4)],9)
    for s in [-1,1]:
        facet(32,41,-pi/2+s*1.21,29,6,cos(ph))
        facet(32,45,pi/2+s*.67,21,4,sin(ph))
    plum(32,42,8,0)
    star(32,round(57+69*u),4)
def mirror():
    poly([(40,5),(72,33),(63,97),(40,121),(17,97),(8,33)],1)
    for j in range(24):
        x=16+j*2
        top=round(16+abs(j-12)*1.85)
        line([(x,top),(x,124-top)],(7 if abs(j-24*u)<1.3 else 4 if j<12 else 3),2)
    for s in [-1,1]:
        for j in range(3):facet(40+s*24,67,-pi/2+s*(j-1)*.26,46-j*4,5,sin(ph+j))
        facet(40+s*22,82,pi/2+s*.27,25,6,cos(ph))
    flake(40,63,22,pi/6)
    plum(40,24,10,0)
    facet(40,91,pi/2,30,7,cos(ph))
def spark():
    flake(24,24,12+6*sin(ph),ph/6)
    star(24,24,18-round(2*sin(ph)))
def shard():
    facet(7,24,-.43+.14*sin(ph),34,6,sin(ph))
def beam():
    for j in range(14):
        a=rng.uniform(-1,1)
        p=[]
        for x in range(6,249):
            k=(x-6)/242
            p.append((x,32+round(a*sin(k*pi)*(16+8*sin(k*8+j+ph)))))
        line(p,[1,2,3,5,9,6,7][j//2],2)
    line([(9,32),(245,32)],8)
    star(12+round(231*u),32,10)
sheet('flower',208,208,24,flower)
sheet('moon',160,160,12,moon)
sheet('slash',224,112,18,slash)
sheet('bloom',160,128,18,bloom)
sheet('sword',64,152,12,sword)
sheet('mirror',80,128,12,mirror)
sheet('spark',48,48,12,spark)
sheet('shard',48,32,12,shard)
sheet('beam',256,64,12,beam)

sheet('plum',40,40,12,lambda:plum(20,20,17,ph/5))

def cracks():
    for j in range(13):
        a=j*2.4
        q=(80,80)
        for i in range(9):
            delta=rng.uniform(-.59,.59)
            end=pt(*q,a+delta,7+rng.random())
            off=rng.uniform(.42,1.0)
            if u*10>=i:
                line([q,end],1,4 if i<4 else 2)
                line([q,end],7 if i<5 else 5,2 if i<3 else 1)
                if i in [2,5]:
                    b=pt(*end,a+off,10)
                    line([end,b,pt(*b,a+off+.65,6)],6)
            q=end

def branch():
    # A snowy branch growing out from the base of the moon.
    def twig(x,y,a,r,n,k):
        if not n:return
        for j in range(4):
            a+=rng.uniform(-.31,.26)
            t=sat(k*5-j)
            p=pt(x,y,a,r*t)
            if t:
                line([(x,y),p],0,n*2+1)
                line([(x,y-1),p],2,n+1)
                line([(x,y-n), (p[0],p[1]-n)],7,max(1,n-1))
            x,y=p
            if j in [1,3] and n>1:
                twig(x,y,a+(-.84 if j==1 else .7),r*.56,n-1,sat(k*2-.4-j*.14))
            elif n==1 and t>0:
                plum(x,y,round(t*(5+2*sin(x))),x*.01)
    twig(18,138,-.53,24,3,u)
    twig(34,123,-.11,22,2,u)
sheet('cracks',160,160,12,cracks)
sheet('branch',224,160,18,branch)

# 월백 칼끝에서 손잡이 쪽으로 식는 잔광. 각 칸은 지나간 시간 순서다.
def wake():
    start=round(3+u*21)
    for x in range(start,46):
        t=(x-start)/(46-start)
        r=round((1+5*t)*(1-u*.55))
        shade=2 if t<.52 else 3 if t<.76 else 5
        line([(x,8-r),(x,8+r)],shade)
    for x,k in [(28,4),(35,6),(40,5),(43,7),(44,8),(46,6)]:
        if x>start:
            line([(x,4),(x,12)],k if u<.55 else max(2,k-2))
sheet('wake',48,16,12,wake)
