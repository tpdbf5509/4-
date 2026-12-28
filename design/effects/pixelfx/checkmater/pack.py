"""CHECKMATER 012 연출 보강 시트(12월 28일 사용자 「pixelfx로 보강해줘」 — 격자 연습장).
pixelfx(MIT, https://github.com/patch-gg/pixelfx, 커밋 5294518) 이펙트를 백 · 흑 · 금 세 벌 색으로 뽑아 필요한 칸만 다시 묶는다.
  python3 pack.py render <pixelfx 폴더> <임시 폴더>   → node tools/render.mjs 로 시트를 뽑는다
  python3 pack.py <임시 폴더>                         → public/.../checkmater/px/*.webp + manifest.json(checkmaterPxData.js CK_PFX 로 옮긴다)
옅은 연기 · 번짐은 지우고 남는 도트는 꽉 채운다(무희 때 사용자 「불투명도 말고 입자를 겹쳐」). 빛 번짐은 코드의 빛 층이 맡는다."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/checkmater/px")
G = ["#2a1a10", "#6b4420", "#a8742c", "#d9a441", "#f0cf7c", "#fbebbf", "#fffaf0"]   # 금
B = ["#0c0a12", "#1b1726", "#2e2840", "#4d4568", "#8279a8", "#b8aedb", "#efe8fb"]   # 흑
W = ["#2c2736", "#5c5568", "#98909a", "#cfc5b8", "#ece2d0", "#fbf5e8", "#fffdf6"]   # 백
STONE = {"stone": "#5c5568"}
GLOW = {"glow": ["#4a2c10", "#a8742c", "#d9a441", "#f0cf7c", "#fffaf0"]}
ROCK = ["#0c0a12", "#1b1726", "#2e2840", "#4d4568", "#6b6288", "#8279a8", "#b8aedb", "#efe8fb"]
SPARK = {"sparks": G[2:6][::-1]}
# 이름: (pixelfx id, 색, 옵션, 고른 칸, 반복, 남길 알파 — 기본 112). 연기가 뭉치는 뒤 칸은 고르지 않는다
PICK = {
    "smite": ("holy/smite", G, STONE, range(13, 58, 2), 0, 170),
    "crit": ("impacts/crit-hit", G, {}, range(0, 17), 0, 200),
    "circle": ("arcane/magic-circle-cast", G, {}, range(39, 93, 3), 0, 170),
    "sun": ("holy/sunburst", G, {}, range(0, 120, 6), 1),
    "parry": ("impacts/parry", G, {}, range(0, 18), 0),
    "slam": ("impacts/ground-slam", G, STONE, range(0, 20, 2), 0, 150),
    "mana": ("arcane/mana-burst", G, {}, range(5, 45, 2), 0, 190),
    "in": ("arcane/blink-in", G, {}, range(2, 34, 2), 0, 170),
    "out": ("arcane/blink-out", B, {}, range(3, 37, 2), 0, 170),
    "muzzle": ("projectiles/muzzle-shotgun", G, {"smoke": B, "shell": G[:5]}, range(0, 7), 0),
    "dark": ("shadow/dark-explosion", B, {}, range(10, 50, 2), 0),
    "implode": ("explosions/implosion", B, {}, range(28, 48), 0),
    "flames": ("shadow/shadow-flames", B, {}, range(0, 72, 4), 1),
    "hex": ("shadow/hex-sigil", B, {}, range(6, 108, 5), 0),
    "eclipse": ("shadow/eclipse", B, {"pearl": ["#a8742c", "#d9a441", "#f0cf7c", "#fffaf0"]}, range(0, 120, 8), 1),
    "scythe_b": ("melee/scythe-reap", B, {}, range(4, 40, 2), 0),
    "scythe_w": ("melee/scythe-reap", W, {}, range(4, 40, 2), 0),
    "tendril": ("shadow/shadow-tendrils", B, {}, range(6, 84, 3), 0),
    "quake": ("nature/quake", ["#0c0a12", "#1b1726", "#2e2840", "#4d4568", "#5c5568", "#98909a", "#cfc5b8", "#fbf5e8"], GLOW, range(3, 45, 3), 0),
    "feather": ("holy/feather-burst", W[1:], {"glow": "#f0cf7c"}, range(12, 75, 3), 0),
    "dirt": ("explosions/dirt-explosion", W, {"fire": G}, range(1, 25, 2), 0, 170),
    "dslash_w": ("melee/double-slash", W, SPARK, range(1, 19), 0),
    "dslash_b": ("melee/double-slash", B, SPARK, range(1, 19), 0),
    "flurry": ("melee/dagger-flurry", W, SPARK, range(2, 25), 0),
    "spin": ("melee/spin-slash", B, SPARK, range(1, 18), 0),
    "spike": ("nature/earth-spike", ROCK, GLOW, range(8, 72, 3), 0),
    "big": ("explosions/big-explosion", G, STONE, range(0, 60, 3), 0),
}

def render(root, tmp):
    def one(it):
        n, (fid, pal, opt, *_) = it
        subprocess.run(["node", "tools/render.mjs", fid, "--sheet", "--no-actor", "--out", os.path.join(tmp, n), "--opts", json.dumps({"palette": pal, **opt})], cwd=root, check=True, capture_output=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, PICK.items()))

def pack(tmp):
    os.makedirs(OUT, exist_ok=True); man = {}
    for n, (fid, _, _, frames, loop, *cut) in PICK.items():
        base = os.path.join(tmp, n, fid, fid.split("/")[1])
        m = json.load(open(base + ".json"))["meta"]["pixelfx"]
        w, h = m["frameSize"]; c = m["columns"]; im = np.array(Image.open(base + ".png").convert("RGBA"))
        fr = []
        for i in [i for i in frames if i < m["frames"]]:
            a = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w].copy()
            keep = a[..., 3] > (cut[0] if cut else 112)                       # 옅은 연기 · 번짐은 지운다
            a[~keep] = 0; a[keep, 3] = 255; fr.append(a)
        on = np.any([f[..., 3] > 0 for f in fr], axis=0)
        ys, xs = np.where(on.any(1))[0], np.where(on.any(0))[0]
        y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1   # 빈 가장자리를 잘라 가볍게
        fw, fh, cols = int(x1 - x0), int(y1 - y0), min(8, len(fr))
        sheet = Image.new("RGBA", (fw * cols, fh * -(-len(fr) // cols)))
        for j, f in enumerate(fr): sheet.paste(Image.fromarray(f[y0:y1, x0:x1]), (j % cols * fw, j // cols * fh))
        sheet.save(os.path.join(OUT, n + ".webp"), lossless=True, method=6)
        man[n] = {"w": fw, "h": fh, "n": len(fr), "cols": cols, "cx": int(m["pivot"][0] - x0), "cy": int(m["pivot"][1] - y0), "fps": round(m["fps"] / (frames.step or 1), 1), **({"loop": 1} if loop else {})}
    json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=0)
    for n, v in man.items(): print(f'  {n}: {json.dumps(v)},'.replace('"', ""))

if __name__ == "__main__":
    render(sys.argv[2], sys.argv[3]) if sys.argv[1] == "render" else pack(sys.argv[1])
