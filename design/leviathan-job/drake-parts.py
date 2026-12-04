"""심해룡의 강림(12월 4일) 해룡 조각 — 종말의 해일 본체 그림(hunt-serpent-src, Codex)의 둘째 칸에서 머리 · 몸 한 마디 · 꼬리지느러미를 잘라
분홍 바탕을 지우고 한 줄 시트(drake-parts.webp, 칸 192 × 192)로 묶는다. 그리기는 leviathanArt.js drake 가 몸을 마디마디 길을 따라 이어 그린다.
  python3 design/leviathan-job/drake-parts.py
칸 0 머리(목이 왼쪽 아래 · 입이 오른쪽) · 1 몸 마디(왼쪽 → 오른쪽으로 이어지게 눕힘, 등 가시가 위) · 2 꼬리지느러미(줄기가 왼쪽 아래).
마지막 줄의 값(관절 · 방향)을 leviathanPxData.js LEVIATHAN_ART["drake-parts"] 로 옮긴다."""
import pathlib, numpy as np
from PIL import Image
HERE = pathlib.Path(__file__).parent
OUT = HERE.parents[1] / "public/assets/game/rpg/effects/hidden-jobs/leviathan"
a = np.asarray(Image.open(HERE / "hunt-serpent-src.webp").convert("RGB")).astype(np.float32)[0:512, 768:1536]
r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = np.minimum(r, b) - g
alpha = np.clip(1 - (m - 60) / 110, 0, 1)
spill = np.clip((np.minimum(r, b) - g) * 0.8, 0, None) * (alpha < 1)
rgb = np.stack([r - spill * (r > g), g, b - spill * (b > g)], -1).clip(0, 255)
src = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), "RGBA")
S = 192
def part(box, rot=0, fade_x=0, mask=None, fade_b=0):
    if rot:                                      # 몸 마디 — 원본 전체를 마디 가운데로 돌린 뒤 곧게 자른다(비스듬한 잘린 끝이 안 남게)
        cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        c = src.rotate(rot, resample=Image.BICUBIC, center=(cx, cy)).crop(box); rot = 0
    else: c = src.crop(box)
    if mask:
        al = np.asarray(c).copy(); x0, y0, x1, y1 = mask; al[y0:y1, x0:x1, 3] = 0; c = Image.fromarray(al, "RGBA")
    if fade_b:                                   # 머리 — 잘린 목 아래쪽을 흐려 몸 마디와 이어지게
        al = np.asarray(c).astype(np.float32); H = al.shape[0]; Y = np.arange(H)
        f = np.clip((H - 1 - Y) / (H * fade_b), 0, 1); al[..., 3] *= (f * f * (3 - 2 * f))[:, None]
        c = Image.fromarray(al.astype(np.uint8), "RGBA")
    if fade_x:                                   # 마디 양 끝을 부드럽게 — 겹쳐 그릴 때 이음매가 안 보이게
        al = np.asarray(c).astype(np.float32); W = al.shape[1]; X = np.arange(W)
        f = np.clip(np.minimum(X, W - 1 - X) / (W * fade_x), 0, 1); al[..., 3] *= (f * f * (3 - 2 * f))[None, :]
        c = Image.fromarray(al.astype(np.uint8), "RGBA")
    k = min(S / c.width, S / c.height); c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
    cell = Image.new("RGBA", (S, S)); cell.alpha_composite(c, ((S - c.width) // 2, (S - c.height) // 2))
    return cell, k, ((S - c.width) // 2, (S - c.height) // 2)
head, kh, oh = part((520, 20, 730, 215), fade_b=0.16)
body, kb, ob = part((400, 88, 520, 262), rot=12, fade_x=0.24)
tail, kt, ot = part((40, 195, 190, 345), mask=(90, 110, 150, 150))
sheet = Image.new("RGBA", (S * 3, S))
for i, c in enumerate([head, body, tail]): sheet.alpha_composite(c, (i * S, 0))
sheet.save(OUT / "drake-parts.webp", quality=88, method=6)
# 관절(칸 픽셀) — 머리: 목 자리 · 몸: 가운데 · 꼬리: 줄기 밑
J = lambda k, o, x, y: (round(o[0] + x * k), round(o[1] + y * k))
print("head k", round(kh, 3), "neck", J(kh, oh, 70, 168), "snout", J(kh, oh, 195, 100))
print("body k", round(kb, 3), "box", body.getbbox())
print("tail k", round(kt, 3), "stem", J(kt, ot, 24, 148), "tip", J(kt, ot, 120, 22))
