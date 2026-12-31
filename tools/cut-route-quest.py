#!/usr/bin/env python3
"""획득 루트(012~014) 그림 — 초록 바탕 3×2 시트를 칸마다 잘라 512칸 WebP 로 쓴다.
발 472 · 몸 높이 432(넓은 것은 폭 492)에 맞춘다. rtQuestArt.js rtPic 이 이 기준으로 그린다.
  python3 tools/cut-route-quest.py 시트.png 이름,이름,... [칸번호:edge,...]"""
import subprocess, sys, tempfile, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, names, mode = sys.argv[1], sys.argv[2].split(','), (sys.argv[3] if len(sys.argv) > 3 else 'strict')
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../public/assets/game/rpg/route-quest'); os.makedirs(out, exist_ok=True)
tmp = os.path.join(tempfile.mkdtemp(), 'k.webp')
subprocess.run([sys.executable, os.path.join(here, 'key-green.py'), src, tmp, '--cols', '3', '--rows', '2', '--mode', mode, '--quality', '100'], check=True, stdout=subprocess.DEVNULL)
im = Image.open(tmp).convert('RGBA'); A = np.array(im); H, W = A.shape[:2]
lab, n = ndimage.label(A[..., 3] > 40, np.ones((3, 3))); size = ndimage.sum(A[..., 3] > 40, lab, range(1, n + 1)); com = ndimage.center_of_mass(A[..., 3] > 40, lab, range(1, n + 1))
cell = [int(y // (H / 2)) * 3 + int(x // (W / 3)) for y, x in com]                     # 덩어리마다 무게중심이 든 칸의 것 — 칸을 조금 넘은 팔 · 창끝도 잘리지 않는다
for i, name in enumerate(names):
    keep = [k + 1 for k in range(n) if cell[k] == i and size[k] >= 24]
    if not keep: print('빈 칸', name); continue
    M = np.isin(lab, keep); M = ndimage.binary_dilation(M, iterations=2)
    B = A.copy(); B[~M] = 0
    if name not in ('sluice', 'face_sea'): B[..., 1] = np.minimum(B[..., 1], np.maximum(B[..., 0], B[..., 2]).astype(int) + 6)   # 머리카락 · 빗물에 밴 초록 물을 뺀다(청록 옷은 그대로)
    ys, xs = np.where(B[..., 3] > 40)
    c = Image.fromarray(B).crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    face = name.startswith('face_'); foot = 512 if face else 472      # 대화 창 큰 그림은 아래 끝에 붙인다
    k = min((504 if face else 432) / c.height, (508 if face else 492) / c.width)
    c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
    o = Image.new('RGBA', (512, 512)); o.paste(c, ((512 - c.width) // 2, foot - c.height)); o.save(f'{out}/{name}.webp', quality=88, method=6); print(name, c.size)
