"""웨폰마스터 한 벌 「푸른 뇌신」(12월 30일 사용자 그림 2장) — 서기 시트(2 × 2 = 앞 · 뒤 / 왼쪽 옆 · 오른쪽 옆)와
걷기 시트(4 × 4, 줄 = 앞 · 뒤 · 왼쪽 옆 · 오른쪽 옆)를 게임 그림으로 자른다.

  python3 tools/cut-wm-bolt.py

cut-skins.py 는 가장 큰 덩어리만 남겨 몸과 떨어진 푸른 불꽃이 사라진다. 여기서는 칸을 통째로 쓰고,
자리 · 크기만 가장 큰 덩어리(몸)로 잰다. 몸 가운데가 그림 한가운데에 온다. 키는 weaponmaster-m 과 같다."""
import importlib.util, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sp = importlib.util.spec_from_file_location("cs", os.path.join(HERE, "cut-skins.py"))
cs = importlib.util.module_from_spec(sp); sp.loader.exec_module(cs)
OUT = os.path.join(cs.OUT, "wm-bolt-m")
LOW = 24      # 이보다 옅은 점은 바탕에 깔린 푸른 얼룩이다

def cells(name, n):
    a = np.asarray(Image.open(os.path.join(cs.SRC, name)).convert("RGBA")).astype(np.float32)
    al = a[..., 3]
    a[..., 3] = np.clip((al - LOW) * 255 / (250 - LOW), 0, 255)
    a = a.astype(np.uint8)
    # 칸은 덩어리의 가운데가 든 자리로 나눈다 — 걷기 줄 간격이 고르지 않아 발끝이 옆 칸에 걸린다
    lab, k = ndimage.label(a[..., 3] > 60)
    H, W = lab.shape
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    com = ndimage.center_of_mass(np.ones_like(lab), lab, range(1, k + 1))
    big = sorted(np.argsort(-sizes)[:n * n], key=lambda i: (int(com[i][0] * n / H), com[i][1]))
    near = np.zeros((k + 1,), int)
    box = ndimage.find_objects(lab)
    for i in range(k):
        if sizes[i] < 6: continue
        d = []
        for j in big:
            b = box[j]; y, x = com[i]
            d.append(max(b[0].start - y, 0, y - b[0].stop) + max(b[1].start - x, 0, x - b[1].stop))
        near[i + 1] = int(np.argmin(d)) + 1
    own = near[lab]
    out = []
    for q, j in enumerate(big):
        m = ndimage.binary_dilation(own == q + 1, iterations=2)     # 가장자리 반투명 점까지
        m &= (own == q + 1) | (own == 0)
        c = a.copy(); c[..., 3] = np.where(m, c[..., 3], 0)
        body = a.copy(); body[..., 3] = np.where(lab == j + 1, a[..., 3], 0)
        out.append((c, body))
    return out

def feet(body):
    ys, xs = np.where(body[..., 3] > 150)
    return ys.min(), ys.max() + 1, xs

def put(frames, s, names, y0, y1, axes):
    """같은 크기 판에 몸 축을 가운데로 — 발 기준선 y1 이 판 아래(PAD)에 온다"""
    half = 0
    for (c, _), ax in zip(frames, axes):
        xs = np.where(c[y0:y1, :, 3].max(0) > 0)[0]
        half = max(half, ax - xs.min(), xs.max() + 1 - ax)
    half = int(np.ceil(half * s))
    for (c, _), ax, nm in zip(frames, axes, names):
        im = Image.fromarray(np.ascontiguousarray(c[y0:y1]), "RGBA")
        w, h = round(im.size[0] * s), round((y1 - y0) * s)
        o = Image.new("RGBA", (half * 2 + cs.PAD * 2, h + cs.PAD * 2), (0, 0, 0, 0))
        big = Image.new("RGBA", (w + o.size[0] * 2, o.size[1]), (0, 0, 0, 0))
        big.paste(im.resize((w, h), Image.LANCZOS), (o.size[0], cs.PAD))
        L = round(o.size[0] + ax * s - o.size[0] / 2)
        cs.save(big.crop((L, 0, L + o.size[0], o.size[1])), OUT, nm)
        print(nm, o.size)

stand = cells("wm-bolt-stand.png", 2)
H = cs.ref_h("weaponmaster-m")
def torso(b, y0, y1):   # 몸통 가로 가운데(어깨 아래 ~ 허벅지) — 머리카락 · 팔 흔들림에 덜 흔들린다
    m = b[int(y0 + (y1 - y0) * 0.5):int(y0 + (y1 - y0) * 0.72), :, 3] > 150
    return np.where(m)[1].mean()
for i, vs in ((0, ("front", "turn")), (1, ("back",)), (2, ("side",))):
    y0, y1, _ = feet(stand[i][1]); s = H / (y1 - y0)
    for v in vs:
        for nm in (f"{v}.webp", f"{v}-bare.webp"):
            put([stand[i]], s, [nm], y0, y1, [torso(stand[i][1], y0, y1)])
walk = cells("wm-bolt-walk.png", 4)
for r, v in enumerate(("front", "back", "side")):
    fr = walk[r * 4:r * 4 + 4]
    b = [feet(f[1]) for f in fr]
    y0, y1 = min(t[0] for t in b), max(t[1] for t in b)
    s = H / np.median([t[1] - t[0] for t in b])
    crop = [Image.fromarray(np.ascontiguousarray(f[1][y0:y1]), "RGBA") for f in fr]
    x0 = [np.where(np.asarray(c)[..., 3].max(0) > 0)[0].min() for c in crop]
    crop = [c.crop((x, 0, np.where(np.asarray(c)[..., 3].max(0) > 0)[0].max() + 1, c.size[1])) for c, x in zip(crop, x0)]
    a0 = torso(fr[0][1], b[0][0], b[0][1])
    axes = [a0] + [x + (a0 - x0[0]) - cs.align_dx(crop[0], c) for c, x in zip(crop[1:], x0[1:])]
    put(fr, s, [f"walk-{v}-{c}.webp" for c in range(4)], y0, y1, axes)
