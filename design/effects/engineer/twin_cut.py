# 패러독스 쌍포 몸 — 11월 29일 사용자가 준 정확한 그림(design/engineer-job/twin/cannon-open · closed.png)을 잘라 쓴다.
# 같은 무기의 열린 모습(눕힌 포)과 닫힌 모습(세운 포). 원본은 총구(번개 턱)가 왼쪽 · 뒤(갈래 꽂이)가 오른쪽이라
# 좌우를 뒤집어 총구가 오른쪽(+x)을 보게 한다. 기준점은 뒤 끝 가운데(이음매 높이).
import os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "..", "engineer-job", "twin")
BOX = (96, 85, 1310, 805)   # 두 그림 공통 자르기(몸만, 오른쪽 끝 정면 그림은 뺀다)
SEAM = 450                  # 이음매 높이(원본 픽셀)
K = 0.5                     # 원본 → 시트 배율. 시트 s = 5 픽셀 / 화면 1단위 → 포 길이 약 120
S = 5
PAD = 40                    # 빛 번짐 여백

def load(name):
    im = Image.open(os.path.join(SRC, f"cannon-{name}.png")).convert("RGBA").crop(BOX).transpose(Image.FLIP_LEFT_RIGHT)
    im = im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
    out = Image.new("RGBA", (im.width + PAD * 2, im.height + PAD * 2)); out.paste(im, (PAD, PAD))
    return out

def yellow(im):
    a = np.array(im).astype(int)
    m = (a[..., 0] > 200) & (a[..., 1] > 170) & (a[..., 2] < 140) & (a[..., 3] > 100)
    return Image.fromarray((m * 255).astype(np.uint8))

def glow(im, amt, flash=0):
    """노란 빛 부분에 번짐을 더한다(amt 0~1). flash 면 총구(오른쪽 끝)에 섬광."""
    out = im.copy()
    if amt > 0:
        m = yellow(im).filter(ImageFilter.GaussianBlur(10))
        g = Image.new("RGBA", im.size, (255, 230, 90, 0)); g.putalpha(m.point(lambda v: int(min(255, v * 1.6 * amt))))
        out = Image.alpha_composite(g, out)
        hi = Image.new("RGBA", im.size, (255, 250, 200, 0)); hi.putalpha(yellow(im).point(lambda v: int(v * 0.35 * amt)))
        out = Image.alpha_composite(out, hi)
    if flash:
        f = Image.new("RGBA", im.size); d = ImageDraw.Draw(f)
        x, y = im.width - PAD - 6, (SEAM - BOX[1]) * K + PAD
        d.ellipse([x - 26, y - 34, x + 40, y + 34], fill=(255, 244, 170, 230))
        out = Image.alpha_composite(out, f.filter(ImageFilter.GaussianBlur(9)))
    return out

ANCHOR = (PAD, round((SEAM - BOX[1]) * K) + PAD)   # 뒤 끝 · 이음매

def cannon_frames():
    """한 포(A · B 같은 그림) 6칸 — 0~1 닫힘(평소 · 싸우는 중 빛) · 2~4 입을 벌림(빛이 세짐) · 5 발사 섬광.
    11월 30일 사용자: 두 포 모두 같은 무기, 평소엔 입을 다물고 쏠 때만 벌린다"""
    c, o = load("closed"), load("open")
    return [glow(c, .2), glow(c, .6), glow(o, .4), glow(o, .7), glow(o, 1), glow(o, 1, 1)]
