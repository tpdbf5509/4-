"""32x32 도트 캐릭터 시트를 게임 그림으로 자른다 — python3 tools/cut-pixel32.py warrior-m
원본 design/pixel32/<직업>-<성별>.png: 칸 48, 5열(서기 · 걷기 0~3) x 3줄(앞 · 왼쪽 옆 · 뒤).
도트 하나를 9 x 9 로 키워 둔다 — HERO_K(66/280)로 줄이면 화면에서 약 2px 이고, 발밑 여백도 다른 캐릭터와 같다."""
import os, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
CELL, K, BOX = 48, 9, (10, 8, 38, 40)   # BOX 는 칸 안에서 남기는 자리(pixelLook.js 의 손 자리와 맞춘다)

for name in sys.argv[1:]:
    src = Image.open(f"{ROOT}/design/pixel32/{name}.png").convert("RGBA")
    out = f"{ROOT}/public/assets/characters/rpg/px/{name}"
    os.makedirs(out, exist_ok=True)
    for r, view in enumerate(("front", "side", "back")):
        for c in range(5):
            im = src.crop((c * CELL, r * CELL, (c + 1) * CELL, (r + 1) * CELL))
            x0, y0, x1, y1 = im.getbbox()
            assert x0 >= BOX[0] and y0 >= BOX[1] and x1 <= BOX[2] and y1 <= BOX[3], f"{name} {view} {c} 칸이 잘린다"
            im = im.crop(BOX)
            im = im.resize((im.width * K, im.height * K), Image.NEAREST)
            im.save(f"{out}/{view if c == 0 else f'walk-{view}-{c - 1}'}.webp", lossless=True)
