"""히든 직업 010 화염의 무희 · 011 설화의 무희 외형 — 사용자가 준 시트(design/dancer-job/, 12월 18일)를 떼어 낸다.
   원본은 흰 바탕이다. 가장자리에서 이어진 흰 바탕만 지운다(흰 옷 · 리본은 윤곽선 안이라 남는다).
   서 있는 시트: 앞 · 뒤 · 옆(왼쪽을 본다) · 옆(오른쪽을 본다). 011 은 한 줄 4칸, 010 은 2 × 2.
   걷는 시트: 4칸 × 4줄, 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽. 셋째 줄을 쓴다(게임이 뒤집어 쓴다).
   남성은 12월 20일 따로 받은 그림(flame-m-* · frost-m-*)을 쓴다. 키는 키츠네와 같은 암살자 앞 키 × 1.25(정한 값).
   무기 그림(홍연 · 월백)은 반투명 부스러기를 버리고 public/assets/game/dancer/ 에 둔다.
   실행: python3 tools/cut-dancer-char.py"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design/dancer-job")
OUT = os.path.join(ROOT, "public/assets/characters/rpg")
PAD, FAINT, SCALE = 6, 24, 1.25

def unwhite(rgb, holes):
    """가장자리와 이어진 옅은 바탕을 투명으로 — 윤곽선 둘레는 흰 정도만큼 알파를 깎아 테두리 흰 띠를 없앤다"""
    a = rgb.astype(np.int16)
    mn = a.min(2); sat = a.max(2) - mn
    bg = (mn >= 236) & (sat <= 14)
    lab, _ = ndimage.label(bg)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    back = np.isin(lab, list(edge))
    # 010 만: 머리카락 고리 · 팔 사이에 갇힌 바탕 — 아주 흰(평균 249 이상) 넓은 덩어리만. 흰 옷은 옅은 그늘이 있어 남는다
    idx = np.arange(1, lab.max() + 1)
    area = ndimage.sum(np.ones_like(mn), lab, idx); avg = ndimage.mean(mn, lab, idx)
    hole = [i for i, n, v in zip(idx, area, avg) if i not in edge and n >= 80 and v >= 249]
    if holes: back |= np.isin(lab, hole)   # 011 은 흰 옷 · 머리 빛이 순백이라 뚫린다 — 010 만
    near = ndimage.binary_dilation(back, iterations=2) & ~back
    alpha = np.where(back, 0, 255).astype(np.float32)
    soft = np.clip((255 - mn) / 40.0, 0, 1) * 255   # 테두리 — 흰 만큼 비친다
    alpha = np.where(near, np.minimum(alpha, soft + 30), alpha)
    out = np.dstack([rgb, np.clip(alpha, 0, 255).astype(np.uint8)])
    return out

def body(a):
    a = a.copy()
    a[..., 3] = np.where(a[..., 3] < FAINT, 0, a[..., 3])
    m = ndimage.binary_dilation(a[..., 3] > 0, iterations=5)
    lab, n = ndimage.label(m)
    if n > 1:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        a[..., 3] = np.where(lab == (1 + int(np.argmax(sizes))), a[..., 3], 0)
    ys, xs = np.where(a[..., 3] > 0)
    return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA")

def place(cr, s):
    w, h = max(1, round(cr.size[0] * s)), max(1, round(cr.size[1] * s))
    o = Image.new("RGBA", (w + PAD * 2, h + PAD * 2), (0, 0, 0, 0))
    o.alpha_composite(cr.resize((w, h), Image.LANCZOS), (PAD, PAD))
    return o

def grid(im, r, c, rows, cols):
    H, W = im.shape[:2]
    return im[r * H // rows:(r + 1) * H // rows, c * W // cols:(c + 1) * W // cols]

def load(p, holes):
    return unwhite(np.asarray(Image.open(p).convert("RGB")), holes)

for job, rows, cols in (("frost", 1, 4), ("flame", 2, 2)):
    st = load(os.path.join(SRC, f"{job}-standing-sheet.png"), job == "flame")
    wk = load(os.path.join(SRC, f"{job}-walk-sheet.png"), job == "flame")
    cells = [body(grid(st, i // cols, i % cols, rows, cols)) for i in range(4)]
    stand = {"front": cells[0], "back": cells[1], "side": cells[2], "turn": cells[0]}
    walk = {v: [body(grid(wk, r, c, 4, 4)) for c in range(4)] for r, v in ((0, "front"), (1, "back"), (2, "side"))}
    gs = {"m": (stand, walk), "f": (stand, walk)}
    if job == "flame":   # 12월 20일 사용자 「히든직업 010 남성 스킨」 — 남성은 새 그림(2 × 2 서기 앞 · 뒤 · 왼쪽 · 오른쪽 + 4×4 걷기)
        wm = load(os.path.join(SRC, "flame-m-walk-sheet.png"), True)
        wkm = {v: [body(grid(wm, r, c, 4, 4)) for c in range(4)] for r, v in ((0, "front"), (1, "back"), (2, "side"))}
        sm = load(os.path.join(SRC, "flame-m-standing-sheet.png"), True)
        cm = [body(grid(sm, i // 2, i % 2, 2, 2)) for i in range(4)]
        gs["m"] = ({"front": cm[0], "back": cm[1], "side": cm[2], "turn": cm[0]}, wkm)
    if job == "frost":   # 12월 20일 사용자 「이건 남성」 — 011 남성 새 그림(서기 한 줄 4칸 + 4×4 걷기). 흰 옷이라 구멍 지우기는 끈다
        wm = load(os.path.join(SRC, "frost-m-walk-sheet.png"), False)
        wkm = {v: [body(grid(wm, r, c, 4, 4)) for c in range(4)] for r, v in ((0, "front"), (1, "back"), (2, "side"))}
        sm = load(os.path.join(SRC, "frost-m-standing-sheet.png"), False)
        cm = [body(grid(sm, 0, i, 1, 4)) for i in range(4)]
        gs["m"] = ({"front": cm[0], "back": cm[1], "side": cm[2], "turn": cm[0]}, wkm)
    for g, (stand, walk) in gs.items():
        ref = Image.open(os.path.join(OUT, f"assassin-{g}", "front.webp")).size[1] - PAD * 2
        s = ref / stand["front"].size[1] * SCALE
        d = os.path.join(OUT, f"dancer-{job}-{g}")
        os.makedirs(d, exist_ok=True)
        for v, cr in stand.items():
            o = place(cr, s)
            for name in (f"{v}.webp", f"{v}-bare.webp"):
                o.save(os.path.join(d, name), quality=92, method=6)
        sw = stand["front"].size[1] * s / walk["front"][0].size[1]
        for v, frames in walk.items():
            for i, cr in enumerate(frames):
                o = place(cr, sw)
                o.save(os.path.join(d, f"walk-{v}-{i}.webp"), quality=92, method=6)
        print(job, g, place(stand["front"], s).size)

# 무기 — 반투명 부스러기(알파 낮은 점 · 작은 덩어리)를 버린다
W = os.path.join(ROOT, "public/assets/game/dancer")
os.makedirs(W, exist_ok=True)
def clean(a, keep):
    a = a.copy()
    solid = a[..., 3] > 150
    lab, n = ndimage.label(ndimage.binary_dilation(solid, iterations=3))
    sizes = ndimage.sum(solid, lab, range(1, n + 1))
    big = [i + 1 for i in np.argsort(sizes)[::-1][:keep]]
    a[..., 3] = np.where(np.isin(lab, big) & (a[..., 3] > 40), a[..., 3], 0)
    return a
fan = np.asarray(Image.open(os.path.join(SRC, "flame-weapon-hongyeon.png")).convert("RGBA"))
H = fan.shape[0]
for i, name in enumerate(("fan-l", "fan-r")):
    part = body(clean(fan[i * H // 2:(i + 1) * H // 2], 1))
    part.thumbnail((256, 256), Image.LANCZOS); part.save(os.path.join(W, f"{name}.webp"), quality=90, method=6); print(name, part.size)
kat = np.asarray(Image.open(os.path.join(SRC, "frost-weapon-wolbaek.png")).convert("RGBA"))
Hk = kat.shape[0]
blade = body(clean(kat[: int(Hk * 0.47)], 1)); sheath = body(clean(kat[int(Hk * 0.47):], 2))
for name, im in (("katana", blade), ("sheath", sheath)):
    im.thumbnail((360, 360), Image.LANCZOS); im.save(os.path.join(W, f"{name}.webp"), quality=90, method=6); print(name, im.size)
