"""Original ENKA pixel sheets. Run with Pillow, from repository root."""
from PIL import Image, ImageDraw
from math import sin, cos, pi
from random import Random
from pathlib import Path
out = Path('public/assets/game/dancer')
pal = ['#'+s for s in '310916 650D1B B50025 D71932 FF541F FF9A24 FFD36A FFFBD9'.split()]
def sat(x): return min(1,max(0,x))
def sheet(name,w,h,n,paint):
    global d,phase,i,rng
    atlas=Image.new('RGBA',(w*6,h*((n+5)//6)))
    for i in range(n):
        rng=Random(109)
        phase=i*2*pi/n
        im=Image.new('RGBA',(w,h))
        d=ImageDraw.Draw(im)
        paint()
        atlas.paste(im,(i%6*w,i//6*h))
    atlas.save(out/('en-'+name+'.webp'),lossless=True,method=4)
# Variable pressure brush along a cubic path. Draw the lit ridge last.
def brush(a,b,c,e,w,colors,heat=0,fray=0):
    pts=[]
    for j in range(65):
        t=j/64
        u=1-t
        x,y=[u**3*p+3*t*u*(u*q+t*r)+t**3*s for p,q,r,s in zip(a,b,c,e)]
        pts.append((x,y,w*sin(pi*t)**.72*(1+fray*sin(t*31-phase*2+x*.1))))
    for k,col in enumerate(colors):
        for j,(x,y,r) in enumerate(pts):
            y-=r*k*.2
            r*=1-k/len(colors)
            ink=pal[min(7,col+int(heat*(j/64)**2))]
            if r<.65: d.point((round(x),round(y)),ink)
            else: d.ellipse((round(x-r),round(y-r),round(x+r),round(y+r)),ink)
def bloom():
    grow=sat(i/19)
    opening=sat((i-19)/18)
    burn=sat((i-54)/23)
    x=64+3*sin(phase*5)
    y=120-55*grow
    brush((64,122),(49,100),(x+9,y+16),(x,y),2,[1,3,5])
    for j in range(16):
        a=j*2.4
        k=sat(opening*1.6-j%5*.15)*(1-burn*.5)
        b=sin(phase*5+j)*3
        w=cos(a)*(6+k*(38+6*sin(j*7)))
        z=y-17+sin(a)*12+34*k+burn*26
        if burn>0 and burn*17>j:
            brush((x+w,z-42*burn),(x+w+b,z-48*burn),(x+w+6,z-51*burn),(x+w+9,z-58*burn),1,[0,2])
            continue
        brush((x,y),(x+w*.42,y-30-16*k+b),(x+w*1.47,z-22),(x+w*.77,z),3.4,[1,2,3,4] if burn<.3 else [0,1,2],fray=.19)
    if opening:
        for j in range(18):
            a=j*2.4
            w=cos(a)*opening*51
            z=y-(29+sin(a)*21+sin(j+phase*5)*3)*opening+burn*29
            if j<burn*18: continue
            brush((x,y),(x+w*.6,y-3),(x+w*.52,z+7),(x+w,z),0,[5 if j%3 else 3])
            d.rectangle((x+w-1,z-1,x+w+1,z),pal[6])
sheet('lily',128,128,78,bloom)
def moth():
    for s in [-1,1]:
        k=s*(.59+.41*cos(phase))
        def xy(a,b): return (24+k*a,b)
        for h in [1,-1]:
            brush((24,23),xy(12,23+h*2),xy(16,23+h*10),xy(14 if h>0 else 22,23+h*19),6 if h<0 else 5,[0,3,5,2,6],1)
            for j in range(3):
                brush((24,23),xy(5,23+h*5),xy(9+j,23+h*6),xy(10+3*j,23+h*(13-j*3)),.6,[6])
        brush((24,21),(24,15),(24+s*4,13),(24+s*6,13),0,[6])
    brush((24,15),(23,24),(25,27),(24,33),1,[0,7])
sheet('moth',48,48,12,moth)
def wings():
    for s in [-1,1]:
        flap=cos(phase)
        for j in range(17):
            t=j/16
            def pt(u,v):
                return (144+s*u,88+v)
            u=(135-80*t)*(.81+.18*flap)
            v=74*(-1+1.72*t)+24*(1-flap)
            brush(pt(0,0),pt(u*.34,-44+24*t),pt(u*.82,v+26+7*sin(j+phase)),pt(u,v),7-3*t,[0,2,3,5],3,.18)
        for j in range(10):
            brush(pt(0,0),pt(6,-30),pt(26,-21+j*5),pt(40-j*2,-33+j*7),4,[1,4,6],1)
# 비스듬히 옆에서 본 비행. 먼 날개와 가까운 날개의 깊이를 화면에 투영한다.
# 한 주기 안에서 손목을 먼저 들어 올리고 긴 깃은 공기 저항을 받아 뒤따른다.
def flight_wing(y,far,gold):
    depth=1 if far else -1
    shoulder=(145,y-4 if far else y+2)
    lift=cos(phase+.48)
    fold=max(0,-sin(phase))**1.4
    wrist=(145+depth*21+8*sin(phase)-10*fold,
           y-6-33*lift-depth*10)
    elbow=(124+depth*17,y-4-16*cos(phase+.79)-depth*8)
    def along(a,b,t):
        return tuple(x+(z-x)*t for x,z in zip(a,b))
    # 뒤쪽 둘째날개깃에서 바깥쪽 첫째날개깃까지
    for j in range(16):
        t=j/15
        base=along(elbow,wrist,min(1,t*1.48))
        sweep=phase-.23-.46*t
        length=20+22*t
        tip=(base[0]-54+31*t-19*fold+7*sin(sweep)+4*sin(j*7+phase),
             base[1]-length*cos(sweep)-depth*5+4*(1-t)+2*sin(j*5+phase))
        bend=(tip[0]+14,tip[1]+13*cos(sweep-.58)+9*fold)
        ink=[0,1,3,5] if far else [0,2,4,6]
        if gold: ink=[1,3,4,6] if far else [2,4,5,6]
        brush(base,along(base,tip,.38),bend,tip,5.6-2*t,ink,2,.14)
    for j in range(7):
        joint=along(elbow,wrist,j/6)
        brush(shoulder,along(shoulder,joint,.4),joint,(joint[0]-12,joint[1]),7,[1,2,4],1)
    # 덮깃이 팔꿈치와 손목 사이를 덮는다.
    for j in range(10):
        t=j/9
        joint=along(elbow,wrist,t)
        end=(joint[0]-17,joint[1]-13*cos(phase-.2*t)-depth*3)
        brush(shoulder,(136,y-7-depth*4),joint,end,6,
              [1,2,4,5] if far else [1,3,5,6],1,.12)
    brush(shoulder,(137,y-7),elbow,wrist,5,[2,4,6,7],1)
def bird(gold):
    y=96+4*sin(phase+.35)
    for j in range(-4 if gold else -2,5 if gold else 3):
        a=phase-j*.22
        brush((128,y),(81,99+10*sin(a-1)+j*3),(65,99+18*sin(a-2)+j*7),
              (8+abs(j)*7,99+13*sin(a-3)+j*11),4-abs(j)*.42,
              [2,4,5,6] if gold and j%2 else [1,2,4,5],1,.21)
    flight_wing(y,True,gold)
    # 허리에서 목으로 이어지는 몸통, 길게 흐르는 볏
    brush((80,y+1),(121,y-8),(141,y+17),(174,y-1),14,[0,2,3,5,6])
    for j in range(6):
        brush((168,y),(142,y+18),(124,y-6),(86+j*4,y+9-j*4),4,[1,3,5],1)
    for j in range(3):
        brush((192,y-4),(169,y-7),(168,y-18),(139,y-16-j*6+3*sin(phase+j)),2,[3,5,6],1)
    brush((138,y),(170,y+13),(171,y-12),(198,y-3),10,[2,5,6,7])
    flight_wing(y,False,gold)
    # hooked beak, dark brow and eye
    for j,row in enumerate(['    666666','  6667777766',' 6777777777766','677777666677776','65531000035666666',' 655370025555555666','  6553335556666555566','  66555444433333445556','   6555666666655533455','    66666665554     44','                    3']):
        for l,c in enumerate(row):
            if c!=' ': d.point((184+l,int(y)-10+j),pal[int(c)])
sheet('wings',288,192,24,wings)
sheet('bird',224,192,24,lambda:bird(False))
sheet('sun',224,192,24,lambda:bird(True))
def silk():
    for j in range(19):
        u=j/19
        x=146-66*u*u
        y=64+(1 if j%2 else -1)*54*u
        brush((148,64),(148,y),(x+5,y),(x-18,y),3,[3,5,6,7])
        brush((x,y),(x-15,y-13*sin(j+phase)),(55,y+23*sin(j*4+phase)),(10+29*sin(j+phase)**2,y+9*cos(j+phase)),7-5*u,[1,2,3,4] if j%3 else [3,4,5,6],0,.33)
    brush((84,10),(176,35),(164,95),(78,118),3,[4,6,7])
sheet('silk',160,128,24,silk)
def cinder():
    for j in range(24):
        t=(i/24+rng.random())%1
        u=rng.uniform(-1,1)
        y=142-(123-74*abs(u))*t
        x=80+u*56*sin(2*t)
        brush((80+u*16,139),(x,138),(x+14*sin(phase+j),y+24),(x+9*cos(phase+j),y),10*(1-t),[1,3,4,5] if j<17 else [4,5,6,7],0,.38)
sheet('pyre',160,144,24,cinder)
sheet('plume',48,24,12,lambda:brush((3,20),(19,3),(29,18+6*sin(phase)),(45,3),4,[2,4,6,7],1,.28))
# Gold variants share registration with the red sheets.
for name in ['lily','moth','plume']:
    im=Image.open(out/('en-'+name+'.webp')).convert('RGBA')
    lut={tuple(bytes.fromhex(c[1:]))+(255,):tuple(bytes.fromhex(pal[min(j+2,7)][1:]))+(255,) for j,c in enumerate(pal)}
    im.putdata([lut.get(p,p) for p in im.getdata()])
    im.save(out/('en-'+name+'Gold.webp'),lossless=True)
def ribbon():
    for j in range(12):
        v=sin(phase+j*18)
        brush((180,42),(121,26+j*3),(77,22+33*v),(15+22*cos(j+phase)**2,46+21*sin(j+phase)),5-j*.31,[1,2,3,4] if j<9 else [2,4,5,6],0,.35)
    brush((14,45+18*sin(phase)),(93,13),(113,62),(184,40),2,[4,6,7])
sheet('ribbon',192,88,24,ribbon)
def petal():
    brush((4,18),(11,19+5*sin(phase)),(19,6),(28,5+3*cos(phase)),3+2*cos(phase),[1,2,3,4])
sheet('petal',32,24,12,petal)
# Erode the summoning silhouette along the contour of the flight feathers.
for key in ['bird','sun']:
    base=Image.new('RGBA',(224*6,192*4))
    for j in range(24):
        x,y=j%6*224,j//6*192
        # 등장 중에는 내린 날개를 한 번만 들어 올리고 첫 비행 자세에 잇는다.
        phase=pi+j*pi/24
        data=Image.new('RGBA',(224,192))
        d=ImageDraw.Draw(data)
        bird(key=='sun')
        pix=data.load()
        for b in range(192):
            for a in range(224):
                edge=202-j*10+.4*abs(b-92)+6*sin(b*.39+j*.45)+3*cos(a*.75)
                if a<edge and pix[a,b][3]:
                    pix[a,b]=(255,211,106,255) if edge-a<4 else (0,0,0,0)
        base.paste(data,(x,y))
    base.save(out/('en-'+key+'Rise.webp'),lossless=True)

# 홍련선 — 뒤로 쓸려 나가는 갈퀴 깃과 겹겹이 타는 칼날.
def crescent():
    for j in range(22):
        v=(j-10)/11
        edge=174-78*v*v
        y=106+88*v
        wave=sin(j*7+phase)
        brush((edge,y),(edge-42,y-13*v),(edge-48,y+23*wave),
              (max(7,edge-110+18*cos(j*43+phase)),y+12*wave),
              11-6*abs(v),[0,1,2,3,4] if j%3 else [1,3,4,6],0,.29)
    for j in range(3):
        x=178-j*16
        brush((68-j*12,8+j*14),(x+35,43+8*sin(phase)),(x+12,171),(80-j*21,200-j*8),
              10-j*3,[2,4,5,6,7] if j==0 else [1,2,4,5],0,.13)
    for j in range(28):
        k=(j*.618+i/24)%1
        y=105+82*sin(47*j)
        x=120-k*108
        brush((x,y),(x-4,y-3),(x-8,y+4),(x-10,y+2),1,[5 if j%3 else 7])
sheet('crescent',208,208,24,crescent)
