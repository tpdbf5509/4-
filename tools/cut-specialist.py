"""총사 2차(스페셜리스트) 앞 · 뒤 · 좌 · 우 그림 — 사용자가 준 시트(design/specialist/, 12월 21일)를 떼어 낸다.
   stand-sheet: 한 줄 4칸 앞 · 뒤 · 왼쪽 · 오른쪽. walk-sheet: 4칸 × 4줄, 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽.
   kneel-sheet: 2 × 2, 앞 · 뒤 / 왼쪽 · 오른쪽(무릎 저격). 흰 바탕 지우기는 cut-dancer-char.py 를 그대로 쓴다.
   게임 크기의 4배로 저장한다(서 있는 키 248px = 논리 62). 끝에 발 자리(가로 기준점)를 찍어 specialistArt.js SPEC_LOOK 에 옮긴다.
   실행: python3 tools/cut-specialist.py"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# cut-dancer-char.py 는 불러오면 무희 그림을 다시 뽑으므로 함수 부분(첫 for 앞)만 읽는다
class cd: pass
_src = open(os.path.join(ROOT, "tools/cut-dancer-char.py"), encoding="utf-8").read().split("\nfor job")[0]
_ns = {"__file__": os.path.join(ROOT, "tools/cut-dancer-char.py")}; exec(_src, _ns)
for _k in ("body", "place", "grid"): setattr(cd, _k, staticmethod(_ns[_k]))
from scipy import ndimage

def _load(p, _holes):
    """흰 옷이 없는 캐릭터라 갇힌 흰 바탕(더듬이 머리 고리 안)도 지우고, JPG 테두리에 남는 흰 띠를 세 겹 벗긴다"""
    a = _ns["load"](p, True)
    rgb = a[..., :3].astype(np.int16)
    light = (rgb.min(2) >= 170) & (rgb.max(2) - rgb.min(2) <= 40)
    for _ in range(3):
        clear = a[..., 3] < 128
        edge = ndimage.binary_dilation(clear) & ~clear & light
        a[..., 3] = np.where(edge, 0, a[..., 3])
    return a
cd.load = staticmethod(_load)
SRC = os.path.join(ROOT, "design/specialist")
OUT = os.path.join(ROOT, "public/assets/characters/rpg/specialist")
STAND_H, KNEEL_H = 248, 200   # 옛 옆모습 시트의 서기 · 무릎 키 비율(300 : 241)을 따른다
DIRS = ["front", "back", "left", "right"]
os.makedirs(OUT, exist_ok=True)
foot = {}

def save(cr, s, name):
    o = cd.place(cr, s)
    a = np.asarray(o)[..., 3]
    ys, xs = np.where(a > 0)
    # 가로 기준점 — 무릎 자세는 아래 40%(다리가 선 자리), 서기 · 걷기는 위 45%(머리 · 몸통, 걸음으로 흔들리지 않게)
    sel = ys > ys.min() + (ys.max() - ys.min()) * 0.6 if name.startswith("kneel") else ys < ys.min() + (ys.max() - ys.min()) * 0.45
    foot[name] = [int(np.median(xs[sel])), int(ys.max()), o.size[0], o.size[1]]
    o.save(os.path.join(OUT, name + ".webp"), "WEBP", quality=92, method=6)

im = cd.load(os.path.join(SRC, "stand-sheet.jpg"), False)
cuts = [cd.body(cd.grid(im, 0, c, 1, 4)) for c in range(4)]
s = STAND_H / cuts[0].size[1]
for d, cr in zip(DIRS, cuts): save(cr, s, "stand-" + d)

im = cd.load(os.path.join(SRC, "walk-sheet.jpg"), False)
cuts = [[cd.body(cd.grid(im, r, c, 4, 4)) for c in range(4)] for r in range(4)]
s = STAND_H / max(c.size[1] for c in cuts[0])
for d, row in zip(DIRS, cuts):
    for k, cr in enumerate(row): save(cr, s, f"walk-{d}-{k}")

im = cd.load(os.path.join(SRC, "kneel-sheet.jpg"), False)
cuts = [cd.body(cd.grid(im, r, c, 2, 2)) for r in range(2) for c in range(2)]
s = KNEEL_H / cuts[0].size[1]
for d, cr in zip(DIRS, cuts): save(cr, s, "kneel-" + d)

print("const SPEC_FOOT = {")
for k, v in foot.items(): print(f'  "{k}": [{v[0]}, {v[1]}],')
print("};")
