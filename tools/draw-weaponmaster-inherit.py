"""Weapon Master 008 계승 무기 세 자루 임시 그림(12월 6일 — 사용자 그림이 오기 전까지 코드로 그린 그림, 정한 모양).
천단검(은백 검) · 낙인궁(금빛 활) · 삼륜장(붉은 보석 + 고리 셋 지팡이). 각성 무기와 같은 규격: 세운 모습, 긴 변 200, 바닥 가운데가 손잡이 끝.
결과: public/assets/game/rpg/effects/hidden-jobs/weaponmaster/weapons/wm_<sword|bow|staff>.webp"""
import os, math
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../public/assets/game/rpg/effects/hidden-jobs/weaponmaster/weapons")
S = 4                                    # 크게 그려 줄인다(부드러운 가장자리)
def canvas(w, h): return Image.new("RGBA", (w * S, h * S), (0, 0, 0, 0))
def P(*xy): return [v * S for v in xy]
def glow(im, color, r):
    a = im.split()[3].filter(ImageFilter.GaussianBlur(r * S))
    g = Image.new("RGBA", im.size, color); g.putalpha(a.point(lambda v: int(v * 0.55)))
    g.alpha_composite(im); return g
def save(im, name):
    im = im.resize((im.width // S, im.height // S), Image.LANCZOS)
    im = im.crop(im.getbbox()); k = 200 / max(im.size)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    im.save(os.path.join(OUT, name + ".webp"), quality=92); print(name, im.size)

# 천단검 — 곧은 은백 날, 푸른 기운 도는 가장자리, 금빛 가드, 짙은 남색 손잡이
im = canvas(70, 210); d = ImageDraw.Draw(im)
d.polygon(P(35, 6, 45, 24, 44, 150, 26, 150, 25, 24), fill="#dfe6ee")
d.polygon(P(35, 6, 35, 150, 26, 150, 25, 24), fill="#aab6c8")
d.line(P(35, 14, 35, 146), fill="#f6f8fb", width=2 * S)
d.polygon(P(12, 150, 58, 150, 54, 160, 16, 160), fill="#c9a865")
d.polygon(P(31, 160, 39, 160, 39, 192, 31, 192), fill="#2a3048")
for y in range(164, 192, 6): d.line(P(31, y, 39, y + 3), fill="#4a5578", width=S)
d.ellipse(P(29, 192, 41, 204), fill="#c9a865"); d.ellipse(P(32, 152, 38, 158), fill="#8fd0ff")
save(glow(im, (180, 210, 240, 255), 3), "wm_sword")

# 낙인궁 — 금빛 활대(가운데 손잡이), 끝은 날개처럼 휜다, 시위는 옅은 금실
im = canvas(110, 210); d = ImageDraw.Draw(im)
pts = [(40 + 34 * math.sin(math.pi * t / 20) ** 0.8 * (1 if t <= 20 else 1), 8 + t * 9.6) for t in range(21)]
d.line([v * S for p in pts for v in p], fill="#d4b26a", width=7 * S, joint="curve")
d.line([v * S for p in pts for v in p], fill="#f0dcae", width=3 * S, joint="curve")
d.line(P(40, 8, 40, 200), fill="#fbf3df", width=S)
d.rectangle(P(70, 92, 80, 124), fill="#5a4320"); d.ellipse(P(69, 100, 81, 112), fill="#ffcf6a")
for y0, s in ((8, 1), (200, -1)):
    d.polygon(P(40, y0, 30, y0 + 14 * s, 46, y0 + 6 * s), fill="#f0dcae")
save(glow(im, (240, 210, 130, 255), 3), "wm_bow")

# 삼륜장 — 검은 자루, 끝에 붉은 보석과 크기가 다른 고리 셋(트리니티 캐논의 세 마법진)
im = canvas(90, 210); d = ImageDraw.Draw(im)
d.line(P(45, 70, 45, 204), fill="#3a2a2a", width=6 * S)
d.line(P(45, 70, 45, 204), fill="#6a4a40", width=2 * S)
for r, c in ((34, "#9c2230"), (24, "#c94a3a"), (14, "#e08060")):
    d.ellipse(P(45 - r, 40 - r * 0.9, 45 + r, 40 + r * 0.9), outline=c, width=3 * S)
d.polygon(P(45, 24, 56, 40, 45, 58, 34, 40), fill="#d4503a"); d.polygon(P(45, 28, 50, 40, 45, 50), fill="#fbe6da")
d.polygon(P(38, 70, 52, 70, 48, 80, 42, 80), fill="#c9a865")
save(glow(im, (220, 70, 60, 255), 3), "wm_staff")
