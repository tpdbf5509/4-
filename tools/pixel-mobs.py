"""도트 몬스터 시트를 만든다 — python3 tools/pixel-mobs.py
원본 design/pixel-mobs/<몹>.png(칸 48 은 발밑 (24, 45), 칸 72 는 발밑 (36, 67))에서 네 줄을 만든다:
0 일반 · 1 보스(원본에 둘째 줄이 있으면 그것, 없으면 짙은 털 · 붉은 눈 · 토끼는 왕관) · 2 얼음 · 3 흰 그림자(맞았을 때 반짝임). 칸 차례는 src/game/pixelMobArt.js"""
import colorsys, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CELL = 48
EYE = {"feab07": "ff4a3a", "ffb10e": "ff6a52", "e75f5c": "ff3226"}      # 보스의 붉은 눈
CROWN = ["y...y...y", "yy.yyy.yy", "yyyyyyyyy", "ygyyryygy", "ooooooooo"]
CROWN_C = {"y": (243, 201, 79, 255), "g": (255, 236, 160, 255), "r": (214, 84, 92, 255), "o": (122, 78, 40, 255)}
RABBIT_EYE = [(31, 30), (30, 29), (32, 28), (36, 28), (37, 32), (33, 32)]  # 칸마다 눈 자리 — 왕관을 머리에 맞춘다
DARK = {"wolf": 0.62, "boar": 0.6, "rabbit": 1}                            # 보스 털 밝기


def boss(name, p):
    hx = "%02x%02x%02x" % p[:3]
    if hx in EYE:
        return tuple(bytes.fromhex(EYE[hx])) + (255,)
    h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in p[:3]))
    cool = 0.6 < h < 0.85                                                  # 늑대 털(보랏빛 회색)
    brown = 0.01 < h < 0.1 and l < 0.66                                    # 멧돼지 털(흰 엄니 · 분홍 코는 그대로)
    if (name == "wolf" and cool) or (name == "boar" and brown):
        k = DARK[name] if l > 0.2 else 0.85
        return tuple(round(v * k) for v in p[:3]) + (255,)
    return p


def ice(p):
    l = (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 255
    a, b = ((38, 62, 96), (150, 196, 224)) if l < 0.5 else ((150, 196, 224), (240, 250, 255))
    t = l * 2 if l < 0.5 else l * 2 - 1
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b)) + (255,)


for name in sorted(f[:-4] for f in os.listdir(f"{ROOT}/design/pixel-mobs") if f.endswith(".png")):
    src = Image.open(f"{ROOT}/design/pixel-mobs/{name}.png").convert("RGBA")
    CELL = src.height // 2 if src.height in (96, 144) else 48               # 두 줄(일반 · 보스)짜리 원본은 높이의 반이 한 칸
    out = Image.new("RGBA", (src.width, CELL * 4))
    for y in range(CELL):
        for x in range(src.width):
            p = src.getpixel((x, y))
            if p[3]:
                for r, q in enumerate((p, boss(name, p), ice(p), (255, 255, 255, 255))):
                    out.putpixel((x, y + r * CELL), q)
    if src.height == CELL * 2:
        out.paste(src.crop((0, CELL, src.width, CELL * 2)), (0, CELL))
    if name == "rabbit":
        for i, (ex, ey) in enumerate(RABBIT_EYE):
            for j, row in enumerate(CROWN):
                for k, ch in enumerate(row):
                    if ch != ".":
                        out.putpixel((i * CELL + ex - 7 + k, CELL + ey - 11 + j), CROWN_C[ch])
    path = f"{ROOT}/public/assets/game/rpg/px-mobs/{name}.webp"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    out.save(path, lossless=True)
