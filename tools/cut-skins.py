"""황금 진열장 캐릭터 스킨 — 사용자 그림(design/skins/, 11월 29일)을 게임 그림으로 자른다.

  python3 tools/cut-skins.py          # public/assets/characters/rpg/skins/ 를 만든다

1) 히든 직업 · 관리자 스킨: 서기 시트(한 줄 4명 = 앞 · 뒤 · 옆(왼쪽을 본다) · 옆(오른쪽)) + 걷기 시트(4 × 4, 줄 = 앞 · 뒤 · 왼쪽 · 오른쪽).
   cut-admin-skin.py 와 같은 규칙 — 서기는 덩어리로 나누고, 걷기는 한 줄 네 장을 같은 창으로 잘라 발 기준선 · 몸 중심을 맞춘다.
   키는 그 직업의 지금 그림(<직업>-<성별>/front.webp)에 맞춘다 — 체력 줄 · 손 자리가 그대로 맞는다. 무기를 들지 않아 -bare 도 같은 그림.
2) 일반 스킨: 기본 캐릭터 시트(base-sheet)와 같은 자리 · 같은 자세로 옷만 바꾼 시트다. 지금 바탕 직업 그림(warrior · mage · archer)이
   base-sheet 에서 그대로 잘라 온 것이라, 같은 자리를 잘라 같은 크기 판에 둔다 — 무기 손 자리(rpgArt.js WARRIOR_HAND · HOLDER_HAND)가 그대로 맞는다.
   무기 지운 그림(-bare)은 바탕 그림과 바탕 -bare 가 다른 곳(지운 무기 자리)을 스킨에서도 지운다. 몸 안쪽은 둘레 색으로 메운다.
"""
import os
import numpy as np
import cv2
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "design/skins")
CH = os.path.join(ROOT, "public/assets/characters/rpg")
OUT = os.path.join(CH, "skins")
PAD, FAINT, HALO = 6, 40, 60
WHITE = 236

def load(name):
    for ext in (".webp", ".png"):
        p = os.path.join(SRC, name + ext)
        if os.path.exists(p):
            im = Image.open(p)
            return unwhite(np.asarray(im.convert("RGB"))) if im.mode == "RGB" else np.asarray(im.convert("RGBA")).copy()
    raise FileNotFoundError(name)

def unwhite(rgb):
    """흰 바탕 → 투명. 가장자리에서 이어진 밝은 점만 바탕으로 본다(cut-admin-skin.py 와 같다)"""
    a = rgb.astype(np.float32)
    lo, hi = a.min(2), a.max(2)
    cand = (lo >= WHITE) & (hi - lo <= 14)
    lab, _ = ndimage.label(cand)
    border = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    bg = np.isin(lab, border[border > 0])
    alpha = np.where(bg, 0.0, 1.0)
    near = ndimage.binary_dilation(bg, iterations=2) & ~bg
    soft = np.clip((255 - lo) / (255 - WHITE + 30), 0, 1)
    alpha = np.where(near, np.minimum(alpha, soft), alpha)
    k = np.maximum(alpha, 1e-3)[..., None]
    col = np.clip((a - 255 * (1 - k)) / k, 0, 255)
    return np.dstack([col, alpha * 255]).astype(np.uint8)

def blobs(a, n):
    m = a[..., 3] >= FAINT
    lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=4))
    sizes = ndimage.sum(m, lab, range(1, k + 1))
    ids = [i + 1 for i in np.argsort(-sizes)[:n]]
    objs = ndimage.find_objects(lab)
    out = []
    for i in ids:
        b = a.copy()
        b[..., 3] = np.where((lab == i) & m, b[..., 3], 0)
        out.append((objs[i - 1], b))
    return sorted(out, key=lambda t: t[0][1].start)

def trim(b):
    ys, xs = np.where(b[..., 3] > 0)
    return Image.fromarray(b[ys.min():ys.max() + 1, xs.min():xs.max() + 1], "RGBA")

def body_x(im):
    """다리 쪽(아래 40%) 진한 점의 가로 중심 — 머리카락 · 망토가 흩날려도 발 자리를 잡는다"""
    a = np.asarray(im)[..., 3]
    h = a.shape[0]
    ys, xs = np.where(a[int(h * 0.6):] > 200)
    return xs.mean() if len(xs) else im.size[0] / 2

def place(cr, s, cx):
    w, h = max(1, round(cr.size[0] * s)), max(1, round(cr.size[1] * s))
    dx = round(w / 2 - cx * s)
    o = Image.new("RGBA", (w + PAD * 2 + abs(dx), h + PAD * 2), (0, 0, 0, 0))
    o.alpha_composite(cr.resize((w, h), Image.LANCZOS), (PAD + max(dx, 0), PAD))
    return o

def align_dx(ref, im, top=0.5, R=80):
    """im 을 몇 px 옮기면 ref 와 윗몸 윤곽이 가장 잘 겹치나 — 돌려주는 값만큼 ref 쪽 좌표가 im 에서 왼쪽에 있다"""
    a = np.asarray(ref)[..., 3] > 128
    b = np.asarray(im)[..., 3] > 128
    h = int(min(a.shape[0], b.shape[0]) * top)
    a, b = a[:h], b[:h]
    W = max(a.shape[1], b.shape[1]) + 2 * R
    A = np.zeros((h, W), bool); A[:, R:R + a.shape[1]] = a
    best = (-1, 0)
    for dx in range(-R, R + 1):
        B = np.zeros((h, W), bool); B[:, R + dx:R + dx + b.shape[1]] = b
        iou = (A & B).sum() / max(1, (A | B).sum())
        if iou > best[0]: best = (iou, dx)
    return best[1]

def place_at(cr, s, cx, half):
    """줄여서 cx(줄이기 전 좌표)가 그림 가로 한가운데에 오게 둔다 — 게임은 그림 가운데를 발 자리에 둔다. half 로 네 장 판 너비를 같게"""
    w, h = max(1, round(cr.size[0] * s)), max(1, round(cr.size[1] * s))
    W = int(np.ceil(half)) * 2 + PAD * 2
    o = Image.new("RGBA", (W, h + PAD * 2), (0, 0, 0, 0))
    o.alpha_composite(cr.resize((w, h), Image.LANCZOS), (round(W / 2 - cx * s), PAD))
    return o

def ref_h(job_dir):
    a = np.asarray(Image.open(os.path.join(CH, job_dir, "front.webp")).convert("RGBA"))[..., 3]
    ys = np.where(a.max(1) > 100)[0]
    return ys.max() - ys.min() + 1

def save(o, d, name):
    os.makedirs(d, exist_ok=True)
    o.save(os.path.join(d, name), quality=90, alpha_quality=100, method=4)

# 히든 · 관리자 스킨 — (결과 폴더, 원본 이름, 키를 맞출 그림 폴더)
HIDDEN = [
    ("bl-bunny-f", "bl-bunny", "blood-f"),
    ("gm-bunny-f", "gm-bunny", "gambler-f"),
    ("gm-dealer-m", "gm-dealer-m", "gambler-m"),
    ("gm-dealer-f", "gm-dealer-f", "gambler-f"),
    ("en-bunny-f", "en-bunny", "engineer-f"),
    ("en-brass-m", "en-brass-m", "engineer-m"),
    ("en-brass-f", "en-brass-f", "engineer-f"),
    ("nc-bunny-f", "nc-bunny", "necro-f"),
    ("nc-ash-m", "nc-ash-m", "necro-m"),
    ("nc-ash-f", "nc-ash-f", "necro-f"),
    ("il-bunny-f", "il-bunny", "illusion-f"),
    ("wy-bunny-f", "wy-bunny", "wyvern-f"),
    ("wy-frost-m", "wy-frost-m", "wyvern-m"),
    ("wy-frost-f", "wy-frost-f", "wyvern-f"),
    ("ad-bunny-f", "ad-bunny", "admin-skin"),
    ("bl-angel-f", "bl-angel", "blood-f"),      # 새벽별의 천사(12월 1일) — 걷기 원본은 파란 바탕이라 design/skins/key-blue.py 로 먼저 투명하게
    ("ks-school-f", "ks-school", "kitsune-f", 2),   # Kitsune 009 교복(12월 9일) — 이 시트는 셋째 줄이 왼쪽으로 걷는다
    ("ks-white-f", "ks-white", "kitsune-f", 2),     # Kitsune 009 흰머리(12월 9일) — 같은 시트 배치
]

def cut_walk(wk, stand, s, d, rows):
    """걷기 시트(4 × 4) → walk-<앞 · 뒤 · 옆>-0~3. rows = (앞, 뒤, 왼쪽으로 걷는 옆) 줄 번호. stand 는 서기 그림(줄이기 전), s 는 서기 줄임 비율"""
    wk = wk.copy()
    wk[..., 3] = np.where(wk[..., 3] < HALO, 0, wk[..., 3])
    H, W = wk.shape[:2]
    ch, cw = H // 4, W // 4
    for r, v in zip(rows, ("front", "back", "side")):
        row = wk[r * ch:(r + 1) * ch]
        frames = blobs(row, 4)
        rel = [(sl[0].start, sl[0].stop, sl[1].start - c * cw, sl[1].stop - c * cw) for c, (sl, _) in enumerate(frames)]
        y0 = min(t[0] for t in rel)
        y1 = max(np.where(b[..., 3].max(1) >= 128)[0].max() + 1 for _, b in frames)
        tall = np.median([t[1] - t[0] for t in rel])
        sw = stand[v].size[1] * s / tall
        # 프레임마다 제 덩어리만 잘라 윗몸(머리 · 몸통) 윤곽을 첫 장에 겹쳐 맞춘다 — 시트 칸 간격이 고르지 않아도 몸이 좌우로 미끄러지지 않는다(12월 15일 키츠네 교복 흔들림)
        crs = []
        for sl, b in frames:
            xs = np.where(b[y0:y1, :, 3].max(0) > 0)[0]
            crs.append(Image.fromarray(np.ascontiguousarray(b[y0:y1, xs.min():xs.max() + 1]), "RGBA"))
        ax = [body_x(crs[0])] + [body_x(crs[0]) - align_dx(crs[0], cr) for cr in crs[1:]]
        half = max(max(a, cr.size[0] - a) for a, cr in zip(ax, crs)) * sw
        for c, (a, cr) in enumerate(zip(ax, crs)):
            save(place_at(cr, sw, a, half), d, f"walk-{v}-{c}.webp")

def cut_hidden(out, src, job_dir, side_row=3):
    d = os.path.join(OUT, out)
    st = load(src + "-stand")
    front, back, side, _ = [trim(b) for _, b in blobs(st, 4)]
    stand = {"front": front, "back": back, "side": side, "turn": front}
    s = ref_h(job_dir) / front.size[1]
    for v, cr in stand.items():
        o = place(cr, s, body_x(cr))
        save(o, d, f"{v}.webp")
        save(o, d, f"{v}-bare.webp")
    cut_walk(load(src + "-walk"), stand, s, d, (0, 1, side_row))   # 옛 시트들은 셋째 줄이 오른쪽, 넷째 줄이 왼쪽으로 걷는다(얼굴 자리로 확인)
    print("hidden", out)

# 일반 스킨 — base-sheet 에서 바탕 그림이 잘린 자리(상자 위 · 왼쪽, 판 안 dy · dx). tools 로 맞춰 찾은 값(겹침 1.0)
BASE = {
    "warrior-m": {"front": (71, 134, 4, 4), "side": (98, 313, 4, 5), "back": (102, 477, 4, 4), "turn": (96, 618, 5, 4)},
    "warrior-f": {"front": (89, 831, 4, 5), "side": (105, 1022, 4, 4), "back": (102, 1189, 5, 4), "turn": (100, 1320, 4, 4)},
    "mage-m": {"front": (387, 134, 5, 4), "side": (407, 325, 4, 4), "back": (406, 461, 4, 4), "turn": (399, 618, 5, 4)},
    "mage-f": {"front": (404, 831, 5, 4), "side": (423, 1027, 4, 4), "back": (416, 1182, 4, 4), "turn": (421, 1343, 4, 5)},
    "archer-m": {"front": (716, 142, 4, 4), "side": (733, 326, 4, 4), "back": (735, 477, 4, 5), "turn": (732, 619, 4, 5)},
    "archer-f": {"front": (741, 819, 5, 5), "side": (753, 1008, 4, 4), "back": (756, 1197, 5, 4), "turn": (752, 1349, 4, 5)},
}
GENERAL = [("night", "night-sheet"), ("banquet", "banquet-sheet"), ("masque", "masque-sheet")]
SHIFT = 10      # 스킨 시트는 바탕 시트와 몇 px 어긋나 있다 — 이 안에서 바탕 윤곽과 가장 잘 겹치는 자리를 찾는다

def despeck(img, minpx=160):
    """몸과 떨어진 작은 조각(옆 무기 끝 · 부스러기)을 지운다"""
    m = img[..., 3] > 30
    lab, n = ndimage.label(m)
    if n <= 1: return img
    sz = ndimage.sum(m, lab, range(1, n + 1))
    drop = np.isin(lab, [i + 1 for i, v in enumerate(sz) if v < minpx])
    img = img.copy(); img[drop] = 0
    return img

def sheet_blobs(a):
    m = a[..., 3] > 40
    lab, _ = ndimage.label(ndimage.binary_dilation(m, iterations=2))
    return lab

def cut_general(out, src):
    a = load(src)
    for jd, views in BASE.items():
        for v, (by, bx, dy, dx) in views.items():
            base = np.asarray(Image.open(os.path.join(CH, jd, f"{v}.webp")).convert("RGBA"))
            H, W = base.shape[:2]
            bm = base[..., 3] > 100
            ys, xs = np.where(bm)
            bh = ys.max() - ys.min() + 1
            # 바탕 그림 자리 둘레 창에서, 가운데가 바탕 상자 안에 드는 덩어리만 남긴다(옆 사람 · 왼쪽 직업 표는 빼고)
            bw = xs.max() - xs.min() + 1
            M = 40
            wy0, wx0 = max(0, by - M), max(0, bx - M)
            win = a[wy0:by + bh + M, wx0:bx + bw + M]
            wl, n = ndimage.label(ndimage.binary_dilation(win[..., 3] > 40, iterations=1))
            keep = np.zeros(wl.shape, bool)
            for k, c in enumerate(ndimage.center_of_mass(win[..., 3] > 40, wl, range(1, n + 1))):
                if c[0] != c[0]: continue
                if by - 25 <= wy0 + c[0] <= by + bh + 25 and bx - 25 <= wx0 + c[1] <= bx + bw + 25: keep |= wl == k + 1
            crop = np.where(keep[..., None], win, 0).astype(np.uint8)
            cy_, cx_ = np.where(crop[..., 3] > 40)
            crop = np.ascontiguousarray(crop[cy_.min():cy_.max() + 1, cx_.min():cx_.max() + 1])
            best = None
            for sc in np.arange(0.86, 1.07, 0.02):     # 크기 · 자리를 바탕 윤곽에 가장 잘 겹치게
                ch_, cw_ = max(1, round(crop.shape[0] * sc)), max(1, round(crop.shape[1] * sc))
                im = np.asarray(Image.fromarray(crop, "RGBA").resize((cw_, ch_), Image.LANCZOS))
                y0 = ys.max() + 1 - ch_                  # 발바닥을 맞춘 자리에서
                x0 = round((xs.min() + xs.max()) / 2 - cw_ / 2)
                for sy in range(-SHIFT, SHIFT + 1, 2):
                    for sx in range(-SHIFT * 2, SHIFT * 2 + 1, 2):
                        can = np.zeros((H, W, 4), np.uint8)
                        ty, tx = y0 + sy, x0 + sx
                        a0, b0 = max(0, -ty), max(0, -tx)
                        a1, b1 = min(ch_, H - ty), min(cw_, W - tx)
                        if a1 <= a0 or b1 <= b0: continue
                        can[ty + a0:ty + a1, tx + b0:tx + b1] = im[a0:a1, b0:b1]
                        cm = can[..., 3] > 100
                        iou = (cm & bm).sum() / max(1, (cm | bm).sum())
                        if best is None or iou > best[0]: best = (iou, can)
            img = despeck(best[1])
            d = os.path.join(OUT, out, jd)
            save(Image.fromarray(img, "RGBA"), d, f"{v}.webp")
            bp = os.path.join(CH, jd, f"{v}-bare.webp")
            if os.path.exists(bp):
                bare = np.asarray(Image.open(bp).convert("RGBA")).astype(int)
                b0 = base.astype(int)
                gone = (np.abs(b0 - bare).sum(2) > 24)                        # 바탕에서 무기를 지운 자리
                gone = ndimage.binary_dilation(gone, iterations=4)
                keep = bare[..., 3] > 100
                out_img = img.copy()
                out_img[gone & ~keep] = 0                                      # 몸 밖 — 투명
                fill = gone & keep
                if fill.any():                                                 # 몸 안 — 둘레 색으로 메운다
                    bgr = cv2.cvtColor(out_img[..., :3], cv2.COLOR_RGB2BGR)
                    bgr = cv2.inpaint(bgr, fill.astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
                    out_img[..., :3] = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
                    out_img[..., 3] = np.where(fill, bare[..., 3], out_img[..., 3])
                save(Image.fromarray(despeck(out_img, 500), "RGBA"), d, f"{v}-bare.webp")
            print("general", out, jd, v, round(best[0], 3))

if __name__ == "__main__":
    import sys
    only = sys.argv[1] if len(sys.argv) > 1 else ""      # "hidden" · "general" 하나만 다시 만들 때
    if only not in ("general", "hidden") and only:   # 결과 폴더 이름 하나만(예: bl-angel-f)
        for t in HIDDEN:
            if t[0] == only: cut_hidden(*t)
        sys.exit()
    if only != "general":
        for t in HIDDEN: cut_hidden(*t)
    if only != "hidden":
        for t in GENERAL: cut_general(*t)
