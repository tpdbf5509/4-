"""패러독스 쌍포 신규 스킬 연출 시트(12월 4일 사용자 "이팩트는 pixelfx를 통해서 만들어") — 미사일 스웜 · 하이퍼 레일 캐논.
pixelfx(MIT, github.com/patch-gg/pixelfx 5294518)로 뽑은 시트에서 쓸 칸만 골라 한 줄 색(청백)으로 묶는다.
뽑은 명령(아래 JOBS 의 id 마다 한 번, --sheet --no-actor):
  arcane/arcane-beam · arcane/spell-charge   --opts '{"palette":BEAM,"light":0.5}'
  projectiles/rocket   --opts '{"palette":JET,"smoke":SMOKE,"paint":PAINT,"light":0.5}'
  spawn/poof           --opts '{"palette":STEAM,"stars":["#8FD3FF","#CDEFFF","#FFFFFF"],"light":0.3}'
  impacts/hit-spark    --opts '{"palette":SPARK,"light":0.5}'
  (색 값은 아래 상수 — 광선 가운데 흰색 · 바깥 하늘색 · 전류 짙은 파랑, 연기 · 증기는 흰 회색)
쓰는 법: python3 pack_twin2.py <pixelfx records 폴더>
  → 게임 시트 public/.../engineer/px/en_pf_*.webp + manifest-twin2.json(src/game/engineerPxData.js ENGINEER_PFX2 와 같아야 한다)"""
import json, sys, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/engineer/px")
BEAM = ["#071226", "#0C2348", "#16408A", "#2A66C4", "#57A8EE", "#8FD3FF", "#D2F0FF", "#FFFFFF"]
JET = ["#0C2348", "#16408A", "#2A66C4", "#3D8FD0", "#6CC4F2", "#9EDCFF", "#CDEFFF", "#EAF8FF", "#FFFFFF"]
SMOKE = ["#5A6270", "#7A828E", "#9AA2AC", "#BAC1C9", "#D6DBE0", "#EAEDF0", "#F7F8FA"]
PAINT = ["#141C2A", "#2A3E5C", "#57A8EE", "#8FD3FF", "#CDEFFF"]
STEAM = ["#3A4250", "#6A7482", "#9EA8B4", "#CCD4DC", "#EEF2F5", "#FFFFFF"]
SPARK = ["#0C2348", "#2A66C4", "#57A8EE", "#8FD3FF", "#CDEFFF", "#EAF8FF", "#FFFFFF"]
# id: (시트 이름, 첫 칸, 끝 칸(포함 안 함), 건너뛰기, 열, 자르기 (x0, y0, x1, y1) 또는 None, 기준점(자른 그림 안) 또는 None = pixelfx 기준점)
JOBS = {
    "arcane/arcane-beam": ("en_pf_beam", 0, 36, 2, 6, None, None),             # 광선 — 흰 가운데 · 꼬이는 줄기 · 끝에서 튀는 불꽃(반복)
    "arcane/spell-charge": ("en_pf_charge", 0, 48, 2, 8, None, (62, 58)),       # 충전 코어 — 모여드는 빛 · 도는 전자기 고리(반복), 기준점 = 코어
    "projectiles/rocket": ("en_pf_rocket", 0, 36, 2, 6, (150, 14, 264, 70), (102, 28)),   # 미사일 — 청백 추진 불꽃 · 짧은 흰 연기(반복), 기준점 = 탄두
    "spawn/poof": ("en_pf_puff", 4, 44, 2, 10, None, (56, 58)),                  # 연기 · 냉각 증기 뭉치(한 번)
    "impacts/hit-spark": ("en_pf_spark", 0, 16, 1, 8, None, (44, 44)),          # 적중 불꽃(한 번)
}

src = sys.argv[1]
man = {}
for fx, (name, a, b, step, cols, crop, piv) in JOBS.items():
    base = fx.split("/")[1]
    im = Image.open(f"{src}/{fx}/{base}.png").convert("RGBA")
    m = json.load(open(f"{src}/{fx}/{base}.json"))["meta"]["pixelfx"]
    W, H = m["frameSize"]; c0 = m["columns"]
    x0, y0, x1, y1 = crop or (0, 0, W, H)
    w, h = x1 - x0, y1 - y0
    keep = list(range(a, b, step))
    per = (len(keep) + cols - 1) // cols
    sh = Image.new("RGBA", (w * cols, h * per))
    for j, i in enumerate(keep):
        fx0, fy0 = (i % c0) * W, (i // c0) * H
        sh.paste(im.crop((fx0 + x0, fy0 + y0, fx0 + x1, fy0 + y1)), ((j % cols) * w, (j // cols) * h))
    sh.save(os.path.join(OUT, f"{name}.webp"), quality=88, alpha_quality=100, method=6)
    cx, cy = piv or (m["pivot"][0] - x0, m["pivot"][1] - y0)
    man[name] = {"w": w, "h": h, "cols": cols, "n": len(keep), "per": per, "cx": cx, "cy": cy, "fps": m["fps"] / step, "loop": 1 if m["loop"] else 0}
# 광선 — arcane-beam 은 기준점에서 (15, -24) 떨어진 손에서 168 길이로 나간다(그 파일의 HX · HY · L). 게임은 이 구간을 사거리만큼 늘린다
man["en_pf_beam"].update({"bx": man["en_pf_beam"]["cx"] + 15, "by": man["en_pf_beam"]["cy"] - 24, "bl": 168})
json.dump(man, open(os.path.join(HERE, "manifest-twin2.json"), "w"), indent=1)
print(json.dumps(man))
