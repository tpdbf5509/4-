"""렌더 뒤 빛 번짐 · 빛줄기(12월 5일 사용자 참고 그림 — 핵에서 퍼지는 방사형 빛). bpy 합성 노드는 GPU 가 없어 못 쓴다.
python3 glow.py <폴더> <시작 칸> <다 켜지는 칸>  — <폴더>/g/ 에 쓴다. 시작 칸 앞은 그대로 옮긴다(1장 렌더 그대로)"""
import sys, glob, os, shutil
import numpy as np
from PIL import Image, ImageFilter
D, A, B = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
O = os.path.join(D, 'g'); os.makedirs(O, exist_ok=True)
THR = 0.8          # 이 밝기 위만 번진다
FOG = 0.4          # 둥근 번짐 세기
RAY = 0.6           # 빛줄기 세기
TINT = np.array([0.62, 0.8, 1.0])
ANG = 8             # 빛줄기 방향 수(양쪽이라 16 갈래)
for p in sorted(glob.glob(D + '/f_*.png')):
    n = int(os.path.basename(p)[2:6])
    if n < A: shutil.copy(p, O); continue
    k = min(1.0, (n - A) / max(1, B - A))
    im = Image.open(p).convert('RGB'); W, H = im.size
    x = np.asarray(im, np.float32) / 255
    br = np.clip(x.max(2, keepdims=True) - THR, 0, None) / (1 - THR) * x
    sm = Image.fromarray((br * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BILINEAR)
    fog = sum(np.asarray(sm.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255 * w for r, w in ((3, .5), (10, .35), (28, .3)))
    s = np.asarray(sm, np.float32) / 255; ray = np.zeros_like(s)
    for i in range(ANG):
        a = np.pi * i / ANG; dx, dy = np.cos(a), np.sin(a)
        for st in range(1, 40):
            w = 0.94 ** st / 12
            for sg in (1, -1):
                ray += np.roll(np.roll(s, int(round(sg * dx * st * 1.5)), 1), int(round(sg * dy * st * 1.5)), 0) * w
    add = fog * FOG + ray * RAY * TINT
    up = Image.fromarray((np.clip(add, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
    y = 1 - (1 - x) * (1 - np.asarray(up, np.float32) / 255 * k)   # 화면 겹치기
    Image.fromarray((np.clip(y, 0, 1) * 255).astype(np.uint8)).save(os.path.join(O, os.path.basename(p)))
