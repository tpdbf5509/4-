"""크리스마스 스킨(12월 14일 사용자 그림, 히든 직업 9종 · 모두 여성) — 서기 시트 한 장을 게임 그림으로 자른다.

  python3 tools/cut-xmas-skins.py        # public/assets/characters/rpg/skins/xm-*-f/ 를 만든다

원본 design/skins/xmas/<이름>-stand.webp: 한 줄 4명 = 앞 · 뒤 · 옆(왼쪽을 본다) · 옆(오른쪽). 바탕은 검정 · 흰색 · 투명이 섞여 있다.
걷기 시트 <이름>-walk.webp(12월 15일 사용자 그림, 4 × 4): 줄 = 앞 · 왼쪽으로 걷는 옆 · 오른쪽 · 뒤(아홉 장 모두 얼굴 자리로 확인).
cut-skins.py cut_walk 로 자른다(프레임을 윗몸 윤곽으로 겹쳐 맞추고 발 기준선을 맞춘다).
걷기 시트가 없는 스킨(지금은 걸어 다니는 트리)은 서기 그림을 살짝 들썩이게 만든다.
키 · 자르기 규칙은 cut-skins.py 와 같다(그 직업 여성 그림 키에 맞춘다).
"""
import os, importlib.util
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cut_skins", os.path.join(HERE, "cut-skins.py"))
cs = importlib.util.module_from_spec(spec); spec.loader.exec_module(cs)
SRC = os.path.join(cs.ROOT, "design/skins/xmas")

DARK = 6        # 가장자리에서 이어진 이만큼 어두운 점은 바탕(검정 바탕 그림)
EDGE = 48       # 바탕 바로 옆 점은 이 밝기까지 반투명으로 녹인다
BOB = (0, 3, 0, 3)   # 걷는 그림 4장의 들썩임(px, 발이 뜨는 만큼)

# (결과 폴더, 원본 이름, 키를 맞출 그림 폴더)
XMAS = [
    ("xm-blood-f", "xm-blood", "blood-f"),
    ("xm-gambler-f", "xm-gambler", "gambler-f"),
    ("xm-gtree-f", "xm-gambler-tree", "gambler-f", 18),   # 12월 14일 사용자 새 그림(JPEG) — 검정 바탕에 잡티가 있어 문턱을 올린다
    ("xm-engineer-f", "xm-engineer", "engineer-f"),
    ("xm-necro-f", "xm-necro", "necro-f"),
    ("xm-illusion-f", "xm-illusion", "illusion-f"),
    ("xm-wyvern-f", "xm-wyvern", "wyvern-f"),
    ("xm-leviathan-f", "xm-leviathan", "leviathan-f"),
    ("xm-weapon-f", "xm-weaponmaster", "weaponmaster-f"),
    ("xm-kitsune-f", "xm-kitsune", "kitsune-f"),
]

def unblack(rgb, dark=DARK):
    """검정 바탕 → 투명. 가장자리에서 이어진 아주 어두운 점만 바탕으로 본다(검은 머리카락은 남는다)"""
    a = rgb.astype(np.float32)
    hi = a.max(2)
    lab, _ = ndimage.label(hi <= dark)
    border = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    bg = np.isin(lab, border[border > 0])
    alpha = np.where(bg, 0.0, 1.0)
    near = ndimage.binary_dilation(bg, iterations=2) & ~bg
    soft = np.clip((hi - dark) / (EDGE - dark), 0, 1)
    alpha = np.where(near, np.minimum(alpha, soft), alpha)
    return np.dstack([a, alpha * 255]).astype(np.uint8)

WALK_ROWS = (0, 3, 1)   # 걷기 시트 줄 — 앞 · 뒤 · 왼쪽으로 걷는 옆
# 이 시트들은 뒤로 걷는 마지막 장(오른쪽 아래 칸) 몸 위에 반투명 별 표식이 찍혀 있다 — 거의 같은 자세인 둘째 장으로 바꾼다
# shortcut: 표식만 지우지 않고 장을 통째로 바꿨다. 표식 없는 시트가 오면 이 목록에서 뺀다
STAR_BACK3 = {"xm-gambler", "xm-engineer", "xm-necro", "xm-leviathan", "xm-weaponmaster", "xm-kitsune"}

def load(name, dark=DARK, kind="stand"):
    im = Image.open(os.path.join(SRC, f"{name}-{kind}.webp"))
    a = np.asarray(im.convert("RGBA")).copy()
    if (a[..., 3] == 0).mean() > 0.3: return a                  # 이미 투명 바탕
    rgb = a[..., :3]
    return cs.unwhite(rgb) if rgb[:8, :8].mean() > 200 else unblack(rgb, dark)

def cut(out, src, job_dir, dark=DARK):
    d = os.path.join(cs.OUT, out)
    st = load(src, dark)
    front, back, side, _ = [cs.trim(b) for _, b in cs.blobs(st, 4)]
    s = cs.ref_h(job_dir) / front.size[1]
    stand = {"front": front, "back": back, "side": side, "turn": front}
    walk = os.path.exists(os.path.join(SRC, src + "-walk.webp"))
    if walk:
        cs.cut_walk(load(src, dark, "walk"), stand, s, d, WALK_ROWS)
        if src in STAR_BACK3: Image.open(os.path.join(d, "walk-back-1.webp")).save(os.path.join(d, "walk-back-3.webp"), quality=90, alpha_quality=100, method=4)
    for v, cr in stand.items():
        o = cs.place(cr, s, cs.body_x(cr))
        cs.save(o, d, f"{v}.webp")
        cs.save(o, d, f"{v}-bare.webp")
        if v == "turn" or walk: continue
        for k, up in enumerate(BOB):                              # 걷기 — 판 아래를 늘려 몸을 띄운다
            w = Image.new("RGBA", (o.size[0], o.size[1] + up), (0, 0, 0, 0))
            w.alpha_composite(o, (0, 0))
            cs.save(w, d, f"walk-{v}-{k}.webp")
    print("xmas", out)

if __name__ == "__main__":
    import sys
    only = sys.argv[1] if len(sys.argv) > 1 else ""
    for t in XMAS:
        if not only or t[0] == only: cut(*t)
