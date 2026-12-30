"""BLACK DRAGON 014 전용 도트 시트(12월 30일 사용자 「스킬 이팩트는 크고 화려하게 흑룡 분위기에 맞춰서, 도트로」 — 격자 연습장).
이펙트는 모두 이 직업을 위해 새로 쓴 것이다(fx/*.js). pixelfx(MIT, https://github.com/patch-gg/pixelfx, 커밋 5294518)는 도트를 찍고 시트로 뽑는 도구로만 쓴다.
  python3 pack.py render <pixelfx 폴더> <임시 폴더> [이름 …]   → fx/*.js 를 pixelfx 에 옮겨 시트를 뽑는다(찍는 도구를 빌리는 ../wukong/fx 도 함께)
  python3 pack.py <임시 폴더>                                 → public/.../blackdragon/*.webp + src/game/blackdragonPxData.js
빛 번짐은 끄고(light 0) 꽉 찬 도트만 남긴다. 줄(row)은 색 · 부위다."""
import glob, json, os, re, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
OUT = os.path.join(ROOT, "public/assets/game/rpg/effects/hidden-jobs/blackdragon")
C = lambda n: [{"crim": i} for i in range(n)]
# 이름: (반복, 줄마다의 옵션, 설명)
PICK = {
    "head": (1, [{"open": 0, "k": .62}, {"open": 1, "k": .62}], "흑룡 머리 — 칸은 각도 -90 ~ 90도(15도 간격), 줄 0 다문 입 · 1 벌린 입"),
    "bighead": (1, [{"open": 0, "k": 1.25}, {"open": 1, "k": 1.25}], "큰 흑룡 머리(두 배)"),
    "body": (1, C(4), "몸 한 마디 — 줄 0 비늘 · 1 등지느러미 · 2 · 3 붉은 용"),
    "leg": (1, [{}], "앞발"), "tail": (1, [{}], "꼬리 끝"),
    "bite": (0, [{}], "용의 턱 — 닫히는 칸 9"), "slash": (0, C(2), "발도 초승달(반지름 140) — 줄 1 물속 분신의 검은 칼"), "line": (0, [{}], "휜 칼길(길이 300, 왼쪽 끝이 기준)"),
    "hit": (0, [{}], "베인 자국"), "burst": (0, [{}], "흑염 폭발"), "ring": (1, C(2), "도는 칼의 자취(위에서 본 것, 반지름 200)"), "rift": (0, [{}], "용오름 — 칸 0~2 솟음 · 3~8 도는 되풀이 · 9~ 흩어짐"),
    "pool": (1, [{}], "검은 수면(바닥, 반지름 206)"), "mirror": (0, [{}], "역방향 참격"), "bolt": (1, [{}], "붉은 전류 한 도막(160)"), "thunder": (0, [{}], "묵뢰"),
    "claw": (0, [{}], "용의 왼손"), "aura": (1, C(3), "역린의 붉은 연기 — 줄은 세기"), "crack": (0, [{}], "진홍 균열(바닥)"), "scale": (1, [{}], "비늘 한 장"), "fang": (0, [{}], "용아 — 소용돌이 창"),
    "nova": (0, [{}], "흑염 대폭발(큰 마무리 뒤, 절반 크기)"), "flame": (0, [{"crim": i % 2, "core": i // 2} for i in range(4)], "칼길에서 솟는 불길 — 줄 1 은 붉은 불길, 줄 2 · 3 은 그 속"),
    "sword": (1, [{}], "흑룡도(사용자 그림, 도트가 아니다) — 칸 0 뽑은 검 · 1 검집에 든 검 · 2 빈 검집"), "horns": (1, [{}], "반인반룡 — 칸 0 옆 뿔 · 1 앞 뿔 · 2 용의 팔"),
}
# 장면 사이를 메우는 배수 — 게임은 옛 칸 번호(n) 그대로 쓰고 그 사이 장면까지 고른다(12월 30일 사용자 「끊겨보여서 어색해」)
UP = {**{n: 2 for n in ("bite", "slash", "line", "hit", "burst", "ring", "rift", "pool", "mirror", "claw", "aura", "crack", "fang", "flame")}, "nova": 5 / 3}
def fps(n): return int(re.search(r"fps: (\d+)", open(os.path.join(HERE, "fx", n + ".js")).read())[1])

# 아이콘 — 위 시트의 칸을 어두운 바탕에 줄여 담는다. (이름, [(시트, 줄, 칸, 배율, 기준점이 놓일 x, y, 회전)])
ICONS = [
    ("fire", [("slash", 0, 2, .2, 14, 24, 0)]), ("draw", [("line", 0, 3, .16, 2, 34, 25), ("bighead", 1, 6, .24, 21, 21, 0)]), ("cross", [("line", 0, 2, .19, 2, 4, 45), ("line", 0, 2, .19, 2, 44, -45)]),
    ("fang", [("fang", 0, 2, .19, 2, 24, 0)]), ("flurry", [("line", 0, 2, .17, 0, 24, 0), ("line", 0, 2, .17, 8, 4, 50), ("line", 0, 2, .17, 8, 44, -50), ("line", 0, 2, .17, 24, 0, 90)]),
    ("spin", [("ring", 0, 0, .11, 24, 24, 0), ("ring", 0, 1, .11, 24, 24, 180)]), ("scales", [("scale", 0, 0, .55, 13, 14, -120), ("scale", 0, 0, .55, 35, 14, -60), ("scale", 0, 0, .8, 24, 29, 90)]),
    ("thunder", [("thunder", 0, 2, .14, 24, 40, 0)]), ("coil", [("ring", 1, 0, .115, 24, 24, 0), ("ring", 1, 1, .115, 24, 24, 180), ("head", 0, 6, .36, 24, 24, 0)]),
    ("fall", [("bighead", 1, 11, .25, 21, 20, 0)]), ("twin", [("head", 1, 7, .4, 15, 15, 0), ("head", 0, 5, .4, 15, 34, 0)]),
    ("nine", [("line", 0, 4, .16, 24 - 0, 24, a) for a in range(0, 360, 40)]), ("domain", [("pool", 0, 0, .1, 24, 33, 0), ("mirror", 0, 4, .085, 24, 32, 0)]),
    ("heaven", [("rift", 0, 4, .115, 24, 46, 0)]), ("end", [("burst", 0, 4, .13, 24, 44, 0), ("bighead", 1, 3, .24, 22, 20, 0)]), ("sever", [("line", 0, 4, .16, 1, 24, a) for a in (-30, -10, 10, 30)] + [("sword", 0, 0, .34, 15, 24, 0)]),
    ("awake", [("aura", 2, 2, .42, 24, 47, 0), ("bighead", 1, 6, .24, 22, 22, 0)]),
]
def icons(sheets):
    S = Image.new("RGBA", (48 * len(ICONS), 48))
    for j, (_, L) in enumerate(ICONS):
        T = Image.new("RGBA", (48, 48), "#1d1519"); d = T.load()
        for y in range(48):
            for x in range(48):
                r = ((x - 24) ** 2 + (y - 24) ** 2) ** .5; d[x, y] = tuple(bytes.fromhex("5a1c24" if r + (x + y) % 2 * 2 < 14 else "3a1a20" if r + (x + y) % 2 * 2 < 22 else "1d1519")) + (255,)
        for n, r, i, k, x, y, a in L:
            fr, cx, cy = sheets[n]; f = Image.fromarray(fr[r][min(i, len(fr[r]) - 1)]); w, h = max(1, round(f.width * k)), max(1, round(f.height * k)); f = f.resize((w, h), Image.LANCZOS)
            C = Image.new("RGBA", (400, 400)); C.paste(f, (200 - round(cx * k), 200 - round(cy * k))); C = C.rotate(-a, Image.BICUBIC); C = C.crop((200 - x, 200 - y, 248 - x, 248 - y)); q = np.array(C); q[..., 3] = np.where(q[..., 3] > 90, 255, 0); T.alpha_composite(Image.fromarray(q))
        b = T.load()
        for v in range(48):
            for x, y in ((v, 0), (v, 47), (0, v), (47, v)): b[x, y] = (0x8a, 0x2a, 0x30, 255)
        S.paste(T, (j * 48, 0))
    S.save(os.path.join(OUT, "icons.webp"), lossless=True, method=6)

# 흑룡도(黑龍刀) — 12월 31일 사용자 그림(design/blackdragon-job/sword.png, 왼쪽 납도 · 오른쪽 발도). 손잡이가 왼쪽으로 가게 눕히고 코등이를 기준점에 둔다
SWORD_Q, SWORD_LEN, SWORD_FAT = 3, 150, 1.25      # 한 칸을 세 배로 촘촘히 담는다 · 손잡이 끝에서 칼끝까지 · 작은 화면에서 깃과 용무늬가 보이게 폭만 키운 몫(정한 값)
def sword():
    from scipy import ndimage
    a = np.asarray(Image.open(os.path.join(ROOT, "design/blackdragon-job/sword.png")).convert("RGB")).astype(float); bg = np.median(a[:20].reshape(-1, 3), 0); d = np.abs(a - bg).max(2)
    g, _ = ndimage.label(d < 16); out = ~np.isin(g, list(set(np.r_[g[0], g[-1], g[:, 0], g[:, -1]]) - {0})); near = out & ndimage.binary_dilation(~out, iterations=2)
    al = np.where(near, np.clip(d / np.maximum(ndimage.maximum_filter(d, 5), 1), 0, 1), out * 1.0); rgb = np.where(near[..., None], np.clip((a - bg * (1 - al[..., None])) / np.maximum(al[..., None], .1), 0, 255), a)
    body, n = ndimage.label(al > .3); big = np.argsort(ndimage.sum(np.ones(body.shape), body, range(1, n + 1)))[::-1][:2] + 1; big = sorted(big, key=lambda i: np.where(body == i)[1].mean())
    k = SWORD_LEN * SWORD_Q / 1535; W, H, cx, cy = 164 * SWORD_Q, 38 * SWORD_Q, 36 * SWORD_Q, 18 * SWORD_Q; fr = []
    yy, xx = np.mgrid[:a.shape[0], :a.shape[1]]
    for i, px in ((big[1], 604), (big[0], 325), (big[0], 325)):                    # 뽑은 검 · 검집에 든 검 · 빈 검집
        m = ndimage.binary_dilation(body == i, iterations=2) * al
        if len(fr) == 2: m = m * (yy < 1165) * ((yy < 1010) | ((xx > 277) & (xx < 352)))   # 빈 검집은 코등이와 깃을 뺀 것
        f = Image.fromarray(np.dstack([rgb, m * 255]).round().astype(np.uint8), "RGBA").rotate(-90, expand=True)          # (x, y) → (높이 - y, x)
        f = f.resize((round(f.width * k), round(f.height * k * SWORD_FAT)), Image.LANCZOS); c = Image.new("RGBA", (W, H)); c.paste(f, (round(cx - (a.shape[0] - 1250) * k), round(cy - px * k * SWORD_FAT)))
        q = np.array(c); rim = ndimage.binary_dilation(q[..., 3] > 110, iterations=2) & (q[..., 3] < 200); u = Image.new("RGBA", (W, H)); v = np.array(u); v[rim] = (0x8c, 0x88, 0x98, 255)   # 검은 칼이 어두운 바닥에 묻히지 않게 옅은 은빛 테
        u = Image.fromarray(v); u.alpha_composite(c); fr.append(np.array(u))
    return [fr], cx, cy

def render(root, tmp, only):
    for job in ("wukong", "blackdragon"):
        into = os.path.join(root, "src/fx", job); os.makedirs(into, exist_ok=True)
        for f in glob.glob(os.path.join(HERE, "..", job, "fx/*.js")): shutil.copy(f, into)
    def one(j):
        n, i, o = j; subprocess.run(["node", "tools/render.mjs", f"blackdragon/{n}", "--sheet", "--no-actor", "--out", os.path.join(tmp, f"{n}{i}"), "--opts", json.dumps({"light": 0, **o}), "--fps", str(round(fps(n) * UP.get(n, 1)))], cwd=root, check=True, capture_output=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, [(n, i, o) for n, v in PICK.items() if n != "sword" and (not only or n in only) for i, o in enumerate(v[1])]))

def pack(tmp):
    os.makedirs(OUT, exist_ok=True); rows = []; sheets = {}
    for n, (loop, opts, note) in PICK.items():
        fr = []
        if n == "sword":
            fr, cx, cy = sword(); h, w = fr[0][0].shape[:2]; sheet = Image.new("RGBA", (w * 3, h)); [sheet.paste(Image.fromarray(f), (j * w, 0)) for j, f in enumerate(fr[0])]; sheet.save(os.path.join(OUT, "sword.webp"), quality=95, method=6)
            q = SWORD_Q; sheets[n] = ([[np.array(Image.fromarray(f).resize((w // q, h // q), Image.LANCZOS)) for f in fr[0]]], cx // q, cy // q); rows.append(f"  sword: {{ w: {w}, h: {h}, n: 3, cols: 3, cx: {cx}, cy: {cy}, fps: 10, loop: 1, q: {q} }}, // {note}"); continue
        for r in range(len(opts)):
            base = os.path.join(tmp, f"{n}{r}", "blackdragon", n, n); m = json.load(open(base + ".json"))["meta"]["pixelfx"]; w, h = m["frameSize"]; c = m["columns"]; im = np.array(Image.open(base + ".png").convert("RGBA")); L = []
            for i in range(m["frames"]):
                a = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w].copy(); keep = a[..., 3] > 112; a[~keep] = 0; a[keep, 3] = 255; L.append(a)
            fr.append(L)
        while len(fr[0]) > 1 and not any(L[-1][..., 3].any() for L in fr): [L.pop() for L in fr]          # 끝의 빈 칸은 버린다
        on = np.any([f[..., 3] > 0 for L in fr for f in L], axis=0); ys, xs = np.where(on.any(1))[0], np.where(on.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
        if n == "bolt": x0, x1 = 0, 160                                                                  # 이어 붙이는 도막은 길이를 지킨다
        N, fw, fh = len(fr[0]), int(x1 - x0), int(y1 - y0); cols = min(N, 4096 // fw); lines = -(-N // cols); sheet = Image.new("RGBA", (fw * cols, fh * lines * len(fr)))   # 휴대폰 그림 한계 4096 안에서 줄을 바꾼다
        for r, L in enumerate(fr):
            for j, f in enumerate(L): sheet.paste(Image.fromarray(f[y0:y1, x0:x1]), (j % cols * fw, (r * lines + j // cols) * fh))
        sheet.save(os.path.join(OUT, n + ".webp"), lossless=True, method=6)
        up = UP.get(n, 1); sheets[n] = ([[f[y0:y1, x0:x1] for f in L[::round(up)]] for L in fr], m["pivot"][0] - x0, m["pivot"][1] - y0)
        v = {"w": fw, "h": fh, "n": round(N / up, 3) if N % up else int(N / up), "cols": cols, "cx": int(m["pivot"][0] - x0), "cy": int(m["pivot"][1] - y0), "fps": fps(n), **({"up": round(up, 4)} if up != 1 else {}), **({"loop": 1} if loop else {})}
        rows.append(f"  {n}: {{ " + ", ".join(f"{a}: {b}" for a, b in v.items()) + f" }}, // {note}")
    icons(sheets)
    open(os.path.join(ROOT, "src/game/blackdragonPxData.js"), "w").write("/* 히든 직업 BLACK DRAGON 014 — 도트 시트 규격. design/effects/pixelfx/blackdragon/pack.py 가 쓴다(손으로 고치지 않는다).\n   w · h 한 칸, n 칸 수, q 촘촘히 담은 배수(사용자 그림), up 한 칸을 나눈 장면 수, cols 한 줄 칸 수(넘으면 다음 줄로), cx · cy 기준점, fps 빠르기, loop 되풀이. 색 · 부위 줄은 그 아래로 이어진다 */\nexport const BD_SRC = \"/assets/game/rpg/effects/hidden-jobs/blackdragon/\";\nexport const BD_PX = {\n" + "\n".join(rows) + "\n};\nexport const BD_ICONS = " + json.dumps([n for n, _ in ICONS]) + ";   // icons.webp 의 칸 차례\n")

if __name__ == "__main__":
    render(os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3]), sys.argv[4:]) if sys.argv[1] == "render" else pack(sys.argv[1])
