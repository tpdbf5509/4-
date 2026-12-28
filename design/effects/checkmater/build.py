import sys, os
from multiprocessing import Pool
from sdf import *; import models as M
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../public/assets/game/rpg/effects/hidden-jobs/checkmater")
PC = ["pawn", "knight", "bishop", "rook", "queen", "king"]
# 이름: (칸 w, h, 배율, 가운데, yaw, pitch, 칠, [모형 만들기…])
J = {}
for k in "wbg":
    J["pc_" + k] = (96, 160, 58, 0.5, None, 16, k, [(p, ()) for p in PC])
for k in "wb": J["queen_" + k] = (240, 192, 66, 0.42, -12, 12, k, [("queen_h", (i,)) for i in range(4)])
J["rider"] = (232, 200, 62, 0.46, -18, 12, "b", [("rider", (i / 6, 0)) for i in range(6)] + [("rider", (0.1, 1))])
J["monarch"] = (184, 256, 70, 0.5, -14, 14, "b", [("monarch", (i,)) for i in range(4)])
J["throne"] = (152, 232, 70, 0.5, 0, 14, "g", [("throne", ())])
for k in "wb": J["tower_" + k] = (112, 208, 68, 0.5, 20, 16, k, [("tower", ())])
for k in "wb": J["wall_" + k] = (240, 148, 78, 0.5, 0, 16, k, [("wall", ())])
J["crown"] = (176, 136, 100, 0.5, 10, 18, "w", [("crown", ())])
for k in "wb": J["legion_" + k] = (120, 216, 60, 0.46, 16, 15, k, [("legion", (i,)) for i in range(3)])
J["colossus"] = (300, 456, 78, 0.5, 12, 14, "w", [("colossus", (i,)) for i in range(3)])
J["hand"] = (176, 96, 78, 0.52, 0, 6, "b", [("hand", ())])
FOOT = {"rider": 14, "crown": 22, "queen": 16, "monar": 14, "legio": 16, "colos": 52, "tower": 14}   # 발밑 빈 자리(checkmaterPxData.js cy 와 같다)
def one(a):
    n, i = a; w, h, sc, cx, yaw, pit, k, fs = J[n]; f, q = fs[i]
    y = yaw if yaw is not None else (-28 if f == "knight" else 22)
    return n, i, render(getattr(M, f)(*q), w, h, sc, cx, FOOT.get(n[:5], 6), y, pit)
if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); want = sys.argv[1:] or list(J); seen, jobs = {}, []
    for n in want:
        key = (J[n][:6], str(J[n][7]))                          # 흑 · 백 · 금은 같은 모양을 한 번만 굽는다
        if key not in seen: seen[key] = n; jobs += [(n, i) for i in range(len(J[n][7]))]
    with Pool(4) as p: R = {(n, i): r for n, i, r in p.imap_unordered(one, jobs)}
    for n in want:
        src = seen[(J[n][:6], str(J[n][7]))]; sheet([paint(R[src, i], J[n][6]) for i in range(len(J[n][7]))]).save(f"{OUT}/{n}.webp", lossless=True)
        print(n, J[n][:2], len(J[n][7]))
