"""렌더 뒤 빛 번짐 · 빛줄기 · 어둠 들고 나기(bpy 합성 노드는 GPU 가 없어 못 쓴다 — 금고 문 컷신 glow.py 와 같은 방식).
python3 post.py <폴더>  — <폴더>/g/ 에 쓴다. 시각은 sea.py 의 T 와 맞춘다"""
import sys, glob, os
import numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; O = os.path.join(D, 'g'); os.makedirs(O, exist_ok=True)
FPS = 24
T = dict(glow=4.2, rise=7.0, eye=11.4, bond=14.4, touch=16.6, fin=20.5)   # sea.py 와 같은 값
THR = 0.72          # 이 밝기 위만 번진다
FOG = 0.45          # 둥근 번짐 세기
RAY = 0.5           # 빛줄기 세기
TINT = np.array([0.55, 0.92, 1.0])
ANG = 6             # 빛줄기 방향 수(양쪽이라 12 갈래)
FADE_IN = 0.8       # 처음 검은 화면에서 밝아지는 시간(초)
FADE_OUT = 0.9      # 끝에 검게 닫히는 시간(초)
FLASH = (T['touch'], 0.25, 1.2, 0.55)   # 빛이 닿는 순간 — 시각 · 오르는 시간 · 빠지는 시간 · 최대 세기(청록 흰빛)
def ramp(x, a, b): return min(1.0, max(0.0, (x - a) / (b - a)))
for p in sorted(glob.glob(D + '/f_*.png')):
    n = int(os.path.basename(p)[2:6]); s = (n - 1) / FPS
    im = Image.open(p).convert('RGB'); W, H = im.size
    x = np.asarray(im, np.float32) / 255
    k = 0.55 + 0.45 * ramp(s, T['bond'], T['bond'] + 0.6)          # 계약의 빛부터 번짐을 키운다
    br = np.clip(x.max(2, keepdims=True) - THR, 0, None) / (1 - THR) * x
    sm = Image.fromarray((br * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    fog = sum(np.asarray(sm.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255 * w for r, w in ((3, .5), (10, .35), (28, .3)))
    P = 60                                                       # 둘레 여백 — 빛줄기가 반대쪽 가장자리로 넘어가 비치지 않게
    sa = np.pad(np.asarray(sm, np.float32) / 255, ((P, P), (P, P), (0, 0))); ray = np.zeros_like(sa)
    for i in range(ANG):
        a = np.pi * i / ANG; dx, dy = np.cos(a), np.sin(a)
        for st in range(1, 34):
            w = 0.93 ** st / 12
            for sg in (1, -1):
                ray += np.roll(np.roll(sa, int(round(sg * dx * st * 1.5)), 1), int(round(sg * dy * st * 1.5)), 0) * w
    ray = ray[P:-P, P:-P]
    add = fog * FOG + ray * RAY * TINT
    up = Image.fromarray((np.clip(add, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    y = 1 - (1 - x) * (1 - np.asarray(up, np.float32) / 255 * k)
    t0, a, b, m = FLASH
    fl = m * (ramp(s, t0 - a, t0) if s < t0 else 1 - ramp(s, t0, t0 + b))
    if fl > 0: y = y + (np.array([0.75, 1.0, 0.97]) - y) * fl
    y *= ramp(s, 0, FADE_IN) * (1 - ramp(s, T['fin'] - FADE_OUT, T['fin']))
    Image.fromarray((np.clip(y, 0, 1) * 255).astype(np.uint8)).save(os.path.join(O, os.path.basename(p)))
