"""새벽별의 천사 한 벌(12월 1일 사용자) — BLOOD-001 · 크림슨 레퀴엠 연출을 금빛으로 바꾼 시트를 만든다.
  python3 design/effects/blood-job/angel.py [pixelfx 폴더]

1) 금빛 시트: blood-job/px/*.webp · blood-gun/*.webp → 같은 폴더 angel/<이름>.webp
   붉은 피 색의 밝기(가장 센 채널 + 밝기)를 금빛 사다리(짙은 호박 → 금 → 옅은 금 → 흰빛)로 옮긴다. 투명도 · 칸 배치는 그대로.
2) 빛 번짐 시트: angel/<이름>_g.webp — 칸마다 따로 흐리게 번진 금빛(칸 밖으로 새지 않게). 그릴 때 빛 더하기(lighter)로 얹는다.
3) pixelfx(MIT) 금빛 반짝임 · 깃털 · 햇살: angel/au_spark · au_feather · au_sun(pixelfx 폴더를 주면 다시 뽑는다).
4) 천사 장검: design/blood-job/angel/sword-user.png(사용자 그림, 검은 바탕) → angel/sword.webp · sword_g.webp(칼끝이 오른쪽)."""
import os, re, sys, json
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.normpath(os.path.join(os.path.dirname(__file__), "../../.."))
FX = os.path.join(ROOT, "public/assets/game/rpg/effects")
JOB, GUN = os.path.join(FX, "blood-job/px"), os.path.join(FX, "blood-gun")
SKIP = {"bj_tired_loop", "bj_sw_form", "bj_sw_hold", "bj_sw_break", "bj_orb", "bj_gather"}   # 탈진(차가운 색은 그대로) · 혈검(새 장검을 쓴다) · 안 쓰는 옛 시트
RAMP = [(0.0, (42, 22, 4)), (0.22, (104, 62, 14)), (0.42, (170, 116, 34)), (0.6, (222, 172, 64)), (0.78, (246, 214, 128)), (0.92, (252, 240, 196)), (1.0, (255, 252, 238))]


def ramp(l):
    xs = np.array([p for p, _ in RAMP]); cs = np.array([c for _, c in RAMP], float)
    return np.stack([np.interp(l, xs, cs[:, i]) for i in range(3)], -1)


def gold(a):
    rgb = a[..., :3].astype(float) / 255
    mx = rgb.max(-1)
    lum = 0.3 * rgb[..., 0] + 0.55 * rgb[..., 1] + 0.15 * rgb[..., 2]
    l = np.clip(0.55 * mx + 0.45 * lum, 0, 1)
    out = a.copy()
    out[..., :3] = np.clip(ramp(l), 0, 255).astype(np.uint8)
    return out


def glow(a, w, h, sig):
    """칸마다 따로 번지게 — 미리 곱한 색을 흐리고 투명도를 키운다"""
    H, W = a.shape[:2]
    out = np.zeros_like(a, dtype=np.uint8)
    for y in range(0, H, h):
        for x in range(0, W, w):
            c = a[y:y + h, x:x + w].astype(float)
            if c[..., 3].max() == 0: continue
            pre = c.copy(); pre[..., :3] *= c[..., 3:4] / 255
            im = Image.fromarray(np.clip(pre, 0, 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(sig))
            b = np.asarray(im).astype(float)
            al = np.clip(b[..., 3] * 1.7, 0, 255)
            col = np.where(b[..., 3:4] > 0, b[..., :3] / np.maximum(b[..., 3:4], 1) * 255, 0)
            col = np.clip(col * 0.55 + np.array([255, 214, 130]) * 0.45, 0, 255)   # 따뜻한 금빛 쪽으로
            out[y:y + h, x:x + w] = np.dstack([col, al]).astype(np.uint8)
    return out


def sizes(js):
    s = open(os.path.join(ROOT, "src/game", js)).read()
    return {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r"(b[jg]_\w+): \{ w: (\d+), h: (\d+)", s)}


def save(a, p, lossless=True):
    Image.fromarray(a, "RGBA").save(p, lossless=lossless, quality=82, method=6)


def recolor_dir(src, table):
    dst = os.path.join(src, "angel"); os.makedirs(dst, exist_ok=True)
    for f in sorted(os.listdir(src)):
        if not f.endswith(".webp"): continue
        n = f[:-5]; base = n[:-4] if n.endswith("_rim") else n
        if base in SKIP or base not in table: continue
        a = np.asarray(Image.open(os.path.join(src, f)).convert("RGBA"))
        g = gold(a)
        save(g, os.path.join(dst, f))
        if not n.endswith("_rim"):
            w, h = table[base]
            save(glow(g, w, h, 2.2 if max(w, h) < 120 else 3.2), os.path.join(dst, n + "_g.webp"), False)
        print("gold", n)


# pixelfx 금빛 연출 — (시트 이름, pixelfx id, 쓸 칸 수, 앞에서 몇 초까지)
PFX = [("au_spark", "pickups/collect-burst", 12, 1.0), ("au_feather", "holy/feather-burst", 16, 2.4), ("au_sun", "holy/sunburst", 12, 4.0)]


def pack_pfx(pfx):
    dst = os.path.join(JOB, "angel"); man = {}
    for name, fid, n, upto in PFX:
        base = fid.split("/")[1]
        d = os.path.join(pfx, "records", fid)
        meta = json.load(open(os.path.join(d, base + ".json")))
        sheet = Image.open(os.path.join(d, base + ".png")).convert("RGBA")
        fr = [v["frame"] for v in (meta["frames"].values() if isinstance(meta["frames"], dict) else meta["frames"])]
        px = meta["meta"]["pixelfx"]; fps = px.get("fps", 30)
        last = min(len(fr), int(upto * fps))
        pick = [fr[round(i * (last - 1) / (n - 1))] for i in range(n)]
        w, h = pick[0]["w"], pick[0]["h"]; cols = 4
        out = Image.new("RGBA", (w * cols, h * ((n + cols - 1) // cols)))
        for i, f in enumerate(pick): out.alpha_composite(sheet.crop((f["x"], f["y"], f["x"] + w, f["y"] + h)), ((i % cols) * w, (i // cols) * h))
        a = np.asarray(out)
        save(a, os.path.join(dst, name + ".webp"))
        save(glow(a, w, h, 3), os.path.join(dst, name + "_g.webp"), False)
        pv = px.get("pivot", {"x": w // 2, "y": h // 2})
        man[name] = {"w": w, "h": h, "cols": cols, "n": n, "cx": pv["x"] if isinstance(pv, dict) else pv[0], "cy": pv["y"] if isinstance(pv, dict) else pv[1]}
    print(json.dumps(man))


def sword():
    src = os.path.join(ROOT, "design/blood-job/angel/sword-user.png")
    a = np.asarray(Image.open(src).convert("RGB")).astype(float)
    mx = a.max(-1)
    from scipy import ndimage
    core = ndimage.binary_closing(mx > 196, iterations=3)             # 칼 몸(밝다)만 — 둘레 빛 번짐은 따로
    core = ndimage.binary_fill_holes(core)                            # 금 무늬(조금 어둡다) 자리를 메운다
    lab, n = ndimage.label(core); sz = ndimage.sum(core, lab, range(1, n + 1))
    core = lab == (np.argmax(sz) + 1)
    al = np.asarray(Image.fromarray((core * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))) / 255.0
    ys, xs = np.where(al > 0.5)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    body = np.dstack([a, al * 255])[y0:y1, x0:x1]
    gl = np.dstack([np.clip(a * 0 + [255, 226, 160], 0, 255), np.clip(mx / 255 * 1.2, 0, 1) * 255])[y0:y1, max(0, x0 - 60):x1 + 60]   # 길이 방향은 칼 몸과 같은 자리(그릴 때 같은 기준점)
    L = 168                                                          # 2배 그림 길이(칼끝 → 자루 끝) — 그릴 때 0.5배(화면 84, 지금 혈검 약 80)
    k = L / (y1 - y0)
    for arr, name in ((body, "sword"), (gl, "sword_g")):
        im = Image.fromarray(arr.astype(np.uint8), "RGBA")
        im = im.resize((max(1, round(im.size[0] * k)), max(1, round(im.size[1] * k))), Image.LANCZOS).rotate(-90, expand=True)   # 칼끝이 오른쪽
        im.save(os.path.join(JOB, "angel", name + ".webp"), quality=90, alpha_quality=100, method=6)
        print(name, im.size)


if __name__ == "__main__":
    if sys.argv[1:] == ["sword"]: sword(); sys.exit()   # 장검만 다시
    recolor_dir(JOB, sizes("bloodJobPxData.js"))
    recolor_dir(GUN, sizes("bloodGunPxData.js"))
    if len(sys.argv) > 1: pack_pfx(sys.argv[1])
    sword()
