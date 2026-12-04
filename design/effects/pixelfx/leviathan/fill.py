"""레비아탄 pixelfx 시트의 유효 크기(투명 여백을 뺀 그림 상자)를 잰다 — 12월 4일.
모든 칸을 겹친 상자(알파 A 이상)를 칸 픽셀로 적는다. 결과를 leviathanPxData.js LEVIATHAN_FILL 에 옮긴다(시험이 같은지 본다).
  python3 design/effects/pixelfx/leviathan/fill.py
"""
import json, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).resolve().parents[4]
MAN = json.loads((pathlib.Path(__file__).parent / "manifest.json").read_text())
PX = ROOT / "public/assets/game/rpg/effects/hidden-jobs/leviathan/px"
A = 24   # 이보다 옅은 번짐은 외곽으로 치지 않는다
out = {}
for name, T in MAN.items():
    if name == "lv_pf_glow": continue
    im = Image.open(PX / f"{name}.webp").convert("RGBA").getchannel("A").point(lambda v: 255 if v >= A else 0)
    box = None
    for i in range(T["n"]):
        x, y = (i % T["cols"]) * T["w"], (i // T["cols"]) * T["h"]
        b = im.crop((x, y, x + T["w"], y + T["h"])).getbbox()
        if b: box = b if not box else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
    out[name] = list(box)
print(json.dumps(out))
