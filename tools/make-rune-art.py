"""룬 던전 그림 만들기(12월 11일) — 사용자 그림(보스/룬 던전/<던전>/)에서
  ① 보스 1 · 2페이즈 투명 그림 → public/assets/game/rpg/boss/<id>-idle.webp · <id>-p2.webp (발밑 가운데 기준, 높이 BOSS_H)
  ② 배경 그림 양옆(보스가 없는 기둥 · 벽) → 위쪽 벽 띠 public/assets/game/rpg/rune/<id>-wall.webp (가로 2800)
쓰는 법: python3 -I tools/make-rune-art.py "<룬 던전 폴더>" public/assets/game/rpg
"""
import sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
BOSS_H = 560          # 보스 그림 높이(px) — 게임에서 BOSS_ART.scale 0.5 로 그린다(선명하게 2배로 둔다)
WALL_W, WALL_H, FADE = 2800, 380, 90   # 벽 띠 — 맵 가로 · 높이 · 아래로 바닥에 스며드는 길이
# 던전 id → (폴더, 1페이즈 투명, 2페이즈 투명, 벽 띠에 쓸 배경, 왼쪽 자르기, 오른쪽 자르기) — 자르기는 1344×756 그림 기준 (x0, y0, x1, y1)
D = {
    "rn_shatter": ("파쇄의 전당", "1페이즈_파쇄의 전당.png", "2페이즈_파쇄의 전당.png", "1페이즈(파쇄의 전당).png", (0, 0, 350, 600), (1010, 0, 1344, 600)),
    "rn_weak": ("약점의 회랑", "1페이즈_약점의 회랑.png", "2페이즈_약점의 회랑.png", "1페이즈(약점의 회랑).png", (0, 0, 400, 640), (1000, 0, 1344, 640)),
    "rn_gale": ("질풍의 회랑", "1페이즈_질풍의 회랑.png", "2페이즈_질풍의 회랑.png", "2페이즈(질풍의 회랑).png", (0, 0, 420, 420), (960, 0, 1344, 420)),
    "rn_bulwark": ("불굴의 보루", "불굴의보루-1페이즈-투명.png", "불굴의보루-2페이즈-투명.png", "1페이즈(불굴의 보루).png", (0, 260, 175, 640), (1075, 0, 1344, 600)),
}

def boss(src, dst):
    im = Image.open(src).convert("RGBA")
    a = im.getchannel("A").point(lambda v: 255 if v > 24 else 0)
    im = im.crop(a.getbbox())
    w, h = im.size
    k = BOSS_H / h
    if w * k > BOSS_H * 1.9:      # 날개가 넓은 그림은 가로로 맞춘다
        k = BOSS_H * 1.9 / w
    im = im.resize((round(w * k), round(h * k)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=88, method=6)
    print(dst, im.size)

def wall(src, left, right, dst):
    bg = Image.open(src).convert("RGB")
    def strip(box):
        s = bg.crop(box)
        return s.resize((round(s.width * WALL_H / s.height), WALL_H), Image.LANCZOS)
    L, R = strip(left), strip(right)
    tiles = [L, R, ImageOps.mirror(L), ImageOps.mirror(R)]
    band = Image.new("RGB", (WALL_W, WALL_H))
    x, i, X = 0, 0, 40                         # 이웃 조각은 X px 겹쳐 서서히 섞는다
    while x < WALL_W:
        t = tiles[i % len(tiles)]
        if x == 0:
            band.paste(t, (0, 0))
        else:
            m = Image.new("L", t.size, 255)
            for c in range(X):
                m.paste(round(255 * c / X), (c, 0, c + 1, WALL_H))
            band.paste(t, (x - X, 0), m)
        x += t.width - (X if x else 0)
        i += 1
    band = ImageEnhance.Brightness(band).enhance(0.82)   # 캐릭터 · 글자가 묻히지 않게 조금 어둡게
    out = band.convert("RGBA")
    alpha = Image.new("L", out.size, 255)
    for y in range(WALL_H - FADE, WALL_H):
        alpha.paste(round(255 * (WALL_H - y) / FADE), (0, y, WALL_W, y + 1))
    out.putalpha(alpha)
    out.save(dst, "WEBP", quality=82, method=6)
    print(dst, out.size)

(OUT / "rune").mkdir(parents=True, exist_ok=True)
for id_, (folder, p1, p2, scene, l, r) in D.items():
    f = SRC / folder
    boss(f / p1, OUT / "boss" / f"{id_}-idle.webp")
    boss(f / p2, OUT / "boss" / f"{id_}-p2.webp")
    wall(f / scene, l, r, OUT / "rune" / f"{id_}-wall.webp")
