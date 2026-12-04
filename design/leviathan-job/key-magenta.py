"""레비아탄 본체 시트(Codex, 분홍 #FF00FF 바탕)의 바탕을 지우고 2 × 2 칸을 반으로 줄여 투명 WebP 로 쓴다 — 12월 4일.
  python3 design/leviathan-job/key-magenta.py
원본 design/leviathan-job/<이름>-src.webp(1536 × 1024, 칸 768 × 512) → public/.../leviathan/<이름>.webp(칸 384 × 256).
마지막 줄에 모든 칸을 겹친 그림 상자(칸 픽셀)를 적는다 — leviathanPxData.js LEVIATHAN_ART 의 fill 로 옮긴다."""
import pathlib, numpy as np
from PIL import Image
HERE = pathlib.Path(__file__).parent
OUT = HERE.parents[1] / "public/assets/game/rpg/effects/hidden-jobs/leviathan"
for name in ["hunt-wall", "avatar-crest", "siege-jaws"]:
    a = np.asarray(Image.open(HERE / f"{name}-src.webp").convert("RGB")).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g                                   # 분홍기 — 바탕은 200 넘음, 물 · 비늘은 0 아래
    alpha = np.clip(1 - (m - 60) / 110, 0, 1)
    spill = np.clip((np.minimum(r, b) - g) * 0.8, 0, None) * (alpha < 1)   # 가장자리 분홍 번짐을 덜어 낸다
    rgb = np.stack([r - spill * (r > g), g, b - spill * (b > g)], -1).clip(0, 255)
    im = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), "RGBA")
    im = im.resize((768, 512), Image.LANCZOS)
    im.save(OUT / f"{name}.webp", quality=86, method=6)
    al = np.asarray(im)[..., 3] >= 24; box = None
    for i in range(4):
        x, y = (i % 2) * 384, (i // 2) * 256
        ys, xs = np.nonzero(al[y:y + 256, x:x + 384])
        b4 = [xs.min(), ys.min(), xs.max() + 1, ys.max() + 1]
        box = b4 if box is None else [min(box[0], b4[0]), min(box[1], b4[1]), max(box[2], b4[2]), max(box[3], b4[3])]
    print(name, [int(v) for v in box])
