"""ENKA 010 · SEKKA 011 연출 시트 묶기(12월 18일 — 격자 연습장).
pixelfx(MIT, https://github.com/patch-gg/pixelfx, 커밋 5294518) 로 뽑은 시트에서 칸을 골라 한 줄 시트로 다시 묶는다.
  010 홍연 F='["#2a0a12","#6e1222","#b81731","#e2452e","#ff7a3c","#ffb35a","#ffd27a","#fff2d8"]'   (피안화 진홍 → 주홍 → 금빛)
  011 월백 I='["#0d1e33","#1f4a78","#4585bb","#7cc6ee","#99e0ff","#cdeeff","#e8f8ff","#f5fcff"]'   (짙은 남 → 균열 청 → 얼음 → 청백)
  node tools/render.mjs <id> --sheet --no-actor --opts "{\"palette\":$F}"   (leaf-storm 은 leaves, firework-burst 는 core, healing-bloom 은 petal · heart 도 같은 색)
사용: python3 pack.py <fl 폴더> <fr 폴더>  (폴더 안에 <이름>/<이름>.png · .json) → public/.../dancer/px/*.webp + manifest.json(값은 dancerPxData.js DC_PFX 로 옮긴다)"""
import json, sys, os
from PIL import Image

FL, FR = sys.argv[1], sys.argv[2]
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/dancer/px")
PICK = {
    # 010 홍연 — 부채 참격 · 불나비 · 피안화
    "fl_slash": (FL, "sword-slash", range(1, 20), 8),
    "fl_cross": (FL, "double-slash", range(3, 22), 8),
    "fl_flurry": (FL, "dagger-flurry", range(3, 26), 8),
    "fl_spin": (FL, "spin-slash", range(2, 20), 6),
    "fl_bolt": (FL, "fireball", range(0, 36, 2), 6),
    "fl_pillar": (FL, "flame-pillar", range(46, 100, 2), 8, {"cut": 238}),
    "fl_ring": (FL, "fire-ring", range(17, 71, 2), 6),
    "fl_storm": (FL, "fire-tornado", range(0, 60, 2), 8),
    "fl_breath": (FL, "fire-breath", range(0, 45, 3), 5),
    "fl_leaf": (FL, "leaf-storm", range(0, 72, 3), 8),
    "fl_firework": (FL, "firework-burst", range(28, 100, 3), 6),
    "fl_bloom": (FL, "healing-bloom", range(10, 70, 2), 6),
    "fl_out": (FL, "blink-out", range(0, 18), 6),
    "fl_in": (FL, "blink-in", range(0, 16), 6),
    # 011 월백 — 발도 · 서리 · 설화
    "fr_slash": (FR, "sword-slash", range(1, 20), 8),
    "fr_cross": (FR, "double-slash", range(3, 22), 8),
    "fr_flurry": (FR, "dagger-flurry", range(3, 26), 8),
    "fr_spin": (FR, "spin-slash", range(2, 20), 6),
    "fr_thrust": (FR, "thrust", range(1, 18), 6),
    "fr_nova": (FR, "frost-nova", range(26, 96, 2), 6),
    "fr_spikes": (FR, "ice-spikes", range(20, 80, 2), 6),
    "fr_shatter": (FR, "ice-shatter", range(26, 70, 2), 6),
    "fr_flake": (FR, "snowflake-burst", range(10, 80, 2), 6),
    "fr_lance": (FR, "ice-lance", range(0, 24), 6),
    "fr_icicle": (FR, "icicle-fall", range(0, 60, 2), 6),
    "fr_vortex": (FR, "blizzard-vortex", range(0, 60, 2), 8),
    "fr_crystal": (FR, "ice-crystal", range(0, 90, 3), 8),
    "fr_star": (FR, "star-fall", range(5, 65, 2), 6),
    "fr_line": (FR, "slash-wipe", range(27, 43), 4, {"rot": 29.36, "crop": (380, 120), "dark": 40}),
    "fr_out": (FR, "blink-out", range(0, 18), 6),
    "fr_in": (FR, "blink-in", range(0, 16), 6),
}
ICE = ((69, 133, 187), (153, 224, 255))
# 설화의 무희 전용 시트와 같은 빙청색. 알파와 명암 순서는 유지한다.
def moonlight(sheet):
    value = sheet.convert("L")
    return Image.merge("RGBA", (
        value.point(lambda v: 73 + v * .714),
        value.point(lambda v: min(255, 112 + v * .62)),
        value.point(lambda v: min(255, 136 + v * .61)),
        sheet.getchannel("A"),
    ))

man = {}
for name, (root, base, frames, cols, *opt) in PICK.items():
    opt = opt[0] if opt else {}
    d = os.path.join(root, base)
    pf = json.load(open(os.path.join(d, base + ".json")))["meta"]["pixelfx"]
    fw0, fh0 = pf["frameSize"]; scol = pf["columns"]
    im = Image.open(os.path.join(d, base + ".png")).convert("RGBA")
    fr = [i for i in frames if i < pf["frames"]]
    fw, fh = opt.get("crop", (fw0, fh0))
    rows = (len(fr) + cols - 1) // cols
    sheet = Image.new("RGBA", (fw * cols, fh * rows), (0, 0, 0, 0))
    for j, i in enumerate(fr):
        sx, sy = (i % scol) * fw0, (i // scol) * fh0
        f = im.crop((sx, sy, sx + fw0, sy + fh0))
        px = f.load()
        for y in range(fh0):
            for x in range(fw0):
                r, g, b, a = px[x, y]
                if not a: continue
                if "dark" in opt and (a < 70 or max(r, g, b) < opt["dark"]): px[x, y] = (0, 0, 0, 0); continue
                if "cut" in opt and y >= opt["cut"]: px[x, y] = (0, 0, 0, 0); continue
                if root == FL:   # 12월 18일 사용자 「불은 불투명도 말고 입자를 겹쳐」 — 옅은 연기 · 번짐은 지우고 남는 도트는 꽉 채운다
                    if a < 150 or max(r, g, b) < 70: px[x, y] = (0, 0, 0, 0)
                    else: px[x, y] = (r, g, b, 255)
                    continue
                if root == FR and r > b + 30: px[x, y] = ICE[1] + (a,) if r + g > 300 else ICE[0] + (a,)   # 팔레트를 안 따르는 주황 불똥은 얼음빛으로
        if "rot" in opt:
            f = f.rotate(opt["rot"], resample=Image.NEAREST, expand=True)
            W, H = f.size
            f = f.crop(((W - fw) // 2, (H - fh) // 2, (W - fw) // 2 + fw, (H - fh) // 2 + fh))
        sheet.paste(f, ((j % cols) * fw, (j // cols) * fh))
    bb = sheet.getbbox()
    # 그림 한가운데 — 모든 칸을 겹친 테두리의 가운데
    un = Image.new("RGBA", (fw, fh)); 
    for j in range(len(fr)): un.alpha_composite(sheet.crop(((j % cols) * fw, (j // cols) * fh, (j % cols + 1) * fw, (j // cols + 1) * fh)))
    ub = un.getbbox() or (0, 0, fw, fh)
    if root == FR: sheet = moonlight(sheet)
    sheet.save(os.path.join(OUT, name + ".webp"), quality=88, method=6)
    step = (fr[1] - fr[0]) if len(fr) > 1 else 1
    crop = "crop" in opt
    man[name] = {"mx": (ub[0] + ub[2]) // 2, "my": (ub[1] + ub[3]) // 2, "w": fw, "h": fh, "cols": cols, "n": len(fr),
                 "cx": fw // 2 if crop else pf["pivot"][0], "cy": fh // 2 if crop else pf["pivot"][1],
                 "fps": round(pf["fps"] / step, 2), "loop": 1 if pf["loop"] else 0, "src": base}
json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), ensure_ascii=False, indent=1)
for k, v in man.items(): print(f'  {k}: {json.dumps(v, ensure_ascii=False)},')
