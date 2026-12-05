"""루엔 마을 v2 소품(12월 5일) — Codex 시트(4 x 2, 칸 256, 바탕 지움)를 게임 낱장 512 그림 story/places/prop-lu-*.webp 로 자르고,
에르덴 마을 소품 몇 가지를 같은 규격 낱장 prop-v-*.webp 로 옮겨 둔다(이야기 맵 소품은 places/prop-<look> 만 읽는다).
  python3 design/wilds/cut-luen-props.py"""
from PIL import Image
import os
HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, '..', '..', 'public', 'assets', 'game', 'rpg')
PLACES = os.path.join(ROOT, 'story', 'places')
SHEET = ['laundry', 'firewood', 'signpost', 'beehive', 'coop', 'herbrack', 'barrow', 'sacks']
VILLAGE = ['well', 'hay', 'apple-tree', 'lamp', 'crates', 'notice', 'fence', 'flowers', 'bench', 'cart', 'stall-veg']
CELL, OUT, FOOT = 256, 512, 496

im = Image.open(os.path.join(HERE, 'luen-props-keyed.webp')).convert('RGBA')
for i, n in enumerate(SHEET):
    c = im.crop(((i % 4) * CELL, (i // 4) * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL))
    body = c.crop(c.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox())
    body = body.resize((body.width * 2, body.height * 2), Image.LANCZOS)   # 칸 256 → 낱장 512(다른 소품과 같은 눈금)
    k = min(1, 490 / body.width, 490 / body.height)
    if k < 1: body = body.resize((round(body.width * k), round(body.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (OUT, OUT))
    out.alpha_composite(body, ((OUT - body.width) // 2, FOOT - body.height))
    out.save(os.path.join(PLACES, f'prop-lu-{n}.webp'), quality=90)
    print('prop-lu-' + n, body.size)
for n in VILLAGE:
    Image.open(os.path.join(ROOT, 'village', n + '.webp')).save(os.path.join(PLACES, f'prop-v-{n}.webp'), quality=90)
    print('prop-v-' + n)
