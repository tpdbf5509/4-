"""Weapon Master 008 획득 루트 — 노인의 오두막 바닥 그림(12월 12일 v7). Codex 그림이 오기 전 코드로 그린 바닥.
   python3 tools/wm-hut-ground.py → public/assets/game/rpg/story/ground/wm_hut.webp (1600x1000 = 맵 크기)
   뒤 벽(통나무) · 빈 무기 걸이(고리 일곱, 일곱째만 검집) · 액자 · 창 · 마루 · 깔개 · 화로 돌받침 · 아래 문. 자리는 wmQuestData.js WMQ_HUT_AT 과 맞춘다."""
import random
from PIL import Image, ImageDraw, ImageFilter

W, H, WALL = 1600, 1000, 430
random.seed(8)
im = Image.new('RGB', (W, H), (60, 44, 32))
d = ImageDraw.Draw(im)

def jitter(c, k=10):   # 밝기만 흔든다(색이 튀지 않게)
    j = random.randint(-k, k)
    return tuple(max(0, min(255, v + j)) for v in c)

# 뒤 벽 — 가로 통나무
y = 40
while y < WALL:
    h = random.randint(44, 54)
    base = jitter((112, 80, 54), 8)
    d.rounded_rectangle([60, y, W - 60, y + h - 2], radius=h // 2, fill=base)
    d.line([80, y + 6, W - 80, y + 6], fill=jitter((140, 104, 72), 6), width=3)
    d.line([80, y + h - 6, W - 80, y + h - 6], fill=jitter((78, 54, 36), 6), width=3)
    for _ in range(30):   # 나뭇결
        x0 = random.randint(80, W - 200); d.line([x0, y + random.randint(12, h - 12), x0 + random.randint(40, 160), y + random.randint(12, h - 12)], fill=jitter((92, 64, 42), 6), width=1)
    y += h
# 천장 들보 · 양 옆 벽
d.rectangle([0, 0, W, 44], fill=(46, 32, 22))
for x in (60, W - 60):
    d.polygon([(x, 0), (x, WALL), (0 if x == 60 else W, H), (0 if x == 60 else W, 0)], fill=(54, 38, 26))
# 창(왼쪽) — 햇빛
d.rectangle([200, 120, 340, 300], fill=(42, 30, 20))
d.rectangle([212, 132, 328, 288], fill=(196, 214, 170))
d.line([270, 132, 270, 288], fill=(70, 50, 34), width=8); d.line([212, 210, 328, 210], fill=(70, 50, 34), width=8)
# 액자(가운데 위) — 바랜 사람 모습
d.rectangle([770, 200, 890, 360], fill=(92, 64, 36)); d.rectangle([782, 212, 878, 348], fill=(176, 160, 126))
d.ellipse([815, 232, 845, 262], fill=(150, 134, 104)); d.rectangle([812, 262, 848, 330], fill=(140, 124, 96)); d.line([852, 240, 864, 330], fill=(120, 120, 122), width=4)
d.rectangle([790, 336, 870, 344], fill=(150, 136, 108))
# 빈 무기 걸이(오른쪽 위) — 가로대 둘, 고리 일곱
d.rectangle([980, 230, 1290, 248], fill=(84, 58, 36)); d.rectangle([980, 360, 1290, 376], fill=(84, 58, 36))
for i in range(7):
    x = 1000 + i * 45
    d.arc([x - 9, 246, x + 9, 270], 0, 180, fill=(150, 146, 140), width=4)
    d.rectangle([x - 3, 238, x + 3, 248], fill=(70, 66, 62))
    if i < 6:   # 긁힌 이름 자리
        d.line([x - 12, 290, x + 12, 296], fill=(150, 112, 78), width=2); d.line([x - 10, 298, x + 10, 290], fill=(150, 112, 78), width=2)
# 일곱째 고리의 검집은 게임이 그린다(노인이 내려 무릎에 놓는다 — wmQuestElder.js)
# 벽 밑 그림자
d.rectangle([60, WALL - 6, W - 60, WALL + 6], fill=(40, 28, 20))
# 마루 — 가로 널
y = WALL + 6
while y < H:
    h = random.randint(36, 44)
    x = 0
    off = random.randint(0, 300)
    while x < W:
        w = random.randint(220, 420)
        d.rectangle([x - off, y, x - off + w - 3, y + h - 3], fill=jitter((128, 92, 60), 10))
        d.line([x - off, y + h - 3, x - off + w, y + h - 3], fill=(70, 48, 32), width=3)
        for _ in range(4): d.line([x - off + random.randint(10, w - 30), y + random.randint(6, h - 8), x - off + random.randint(10, w), y + random.randint(6, h - 8)], fill=jitter((112, 80, 52), 6), width=1)
        x += w
    y += h
# 햇빛 줄기
beam = Image.new('L', (W, H), 0); bd = ImageDraw.Draw(beam)
bd.polygon([(212, 132), (328, 132), (560, 820), (330, 860)], fill=60)
beam = beam.filter(ImageFilter.GaussianBlur(30))
im = Image.composite(Image.new('RGB', (W, H), (255, 236, 190)), im, beam)
d = ImageDraw.Draw(im)
# 깔개(탁자 밑)
d.ellipse([560, 600, 980, 800], fill=(120, 60, 50)); d.ellipse([584, 614, 956, 786], outline=(196, 150, 90), width=6); d.ellipse([620, 636, 920, 764], outline=(150, 90, 70), width=3)
# 화로 돌받침
for i in range(14):
    import math
    a = i / 14 * math.tau; x, y2 = 420 + math.cos(a) * 84, 596 + math.sin(a) * 34
    d.ellipse([x - 20, y2 - 13, x + 20, y2 + 13], fill=jitter((128, 122, 112), 12), outline=(60, 56, 50))
# 아래 문 — 바깥 빛
d.rectangle([700, 950, 900, 1000], fill=(190, 200, 150)); d.rectangle([690, 940, 700, 1000], fill=(70, 50, 34)); d.rectangle([900, 940, 910, 1000], fill=(70, 50, 34))
# 가장자리 어둡게
vig = Image.new('L', (W, H), 0); vd = ImageDraw.Draw(vig); vd.ellipse([-200, -150, W + 200, H + 200], fill=255)
vig = vig.filter(ImageFilter.GaussianBlur(120))
im = Image.composite(im, Image.new('RGB', (W, H), (24, 16, 10)), vig)
im.save('public/assets/game/rpg/story/ground/wm_hut.webp', quality=88)
print('ok')
