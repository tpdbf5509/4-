"""루엔 마을 v2(12월 5일 사용자 「너무 휑하고 정갈해서 어색해」) — 굽은 흙길 자리.
맵 좌표(3200 x 2100)로 적은 길을 바닥 그림 크기(1536 x 1024)로 옮겨 안내 그림과 길 가림판을 만든다.
  python3 design/wilds/luen-v2-roads.py <출력 폴더>
→ guide.png(Codex 에 주는 배치 안내: 풀 초록 위 흙길 · 연못 · 광장) · mask.png(길 = 흰색)"""
import sys, math, os
from PIL import Image, ImageDraw, ImageFilter

MW, MH, IW, IH = 3200, 2100, 1536, 1024
K = IW / MW
# [점들, 폭(맵 단위)] — 점 사이는 둥글게 잇는다
ROADS = [
  # 남쪽 문 → 굽이 → 가운데 마당 → 북쪽 문(서리봉)
  ([(1600, 2120), (1600, 2010), (1555, 1880), (1500, 1730), (1515, 1570), (1585, 1420), (1570, 1280), (1545, 1180),
    (1600, 1030), (1655, 880), (1615, 720), (1555, 560), (1590, 400), (1600, 260), (1600, 150)], 118),
  # 가운데 마당 → 서쪽(여관 앞) → 돌담 집
  ([(1545, 1180), (1400, 1250), (1200, 1290), (990, 1250), (820, 1170), (690, 1060), (560, 1010)], 96),
  # 북쪽 길 → 촌장댁 앞
  ([(1625, 820), (1500, 760), (1330, 770), (1180, 790)], 84),
  # 북쪽 길 → 도서관 앞
  ([(1660, 950), (1830, 900), (1990, 820), (2170, 790), (2300, 805)], 92),
  # 가운데 마당 → 동쪽(대장간 앞) → 장작 집
  ([(1545, 1180), (1740, 1170), (1950, 1215), (2160, 1270), (2380, 1330), (2580, 1440), (2760, 1500)], 96),
  # 남쪽 길 → 빵집 앞
  ([(1530, 1590), (1700, 1660), (1950, 1720), (2140, 1730), (2280, 1700)], 84),
  # 남쪽 길 → 약초집 앞 → 연못가
  ([(1505, 1770), (1340, 1730), (1180, 1680), (1050, 1680), (870, 1640), (720, 1590)], 80),
]
PLAZA = (1545, 1180, 120)                 # 가운데 돌 마당
POND = (500, 1590, 160, 95)               # 서남쪽 연못(가운데 · 반지름 x · y)

def P(x, y): return (x * K, y * K)

def smooth(pts, step=10):
  """Catmull-Rom 으로 점 사이를 둥글게 잇는다"""
  q = [pts[0]] + pts + [pts[-1]]; o = []
  for i in range(1, len(q) - 2):
    p0, p1, p2, p3 = q[i - 1], q[i], q[i + 1], q[i + 2]
    for j in range(step):
      t = j / step; t2, t3 = t * t, t * t * t
      o.append(tuple(.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3) for k in (0, 1)))
  return o + [pts[-1]]

def draw(d, fill, extra=0):
  for pts, w in ROADS:
    pts = smooth(pts)
    r = (w / 2 + extra) * K
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
      n = max(1, int(math.hypot(x1 - x0, y1 - y0) / 12))
      for i in range(n + 1):
        t = i / n
        # 길 폭을 조금씩 흔든다 — 손으로 다진 길처럼
        rr = r * (1 + 0.08 * math.sin((x0 + t * (x1 - x0)) * 0.013 + (y0 + t * (y1 - y0)) * 0.017))
        cx, cy = P(x0 + t * (x1 - x0), y0 + t * (y1 - y0))
        d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), fill=fill)
  x, y, r = PLAZA; cx, cy = P(x, y); rr = (r + extra) * K
  d.ellipse((cx - rr, cy - rr * .82, cx + rr, cy + rr * .82), fill=fill)

def main(out):
  os.makedirs(out, exist_ok=True)
  m = Image.new('L', (IW, IH), 0); draw(ImageDraw.Draw(m), 255)
  m.filter(ImageFilter.GaussianBlur(1.2)).save(f'{out}/mask.png')
  g = Image.new('RGB', (IW, IH), (96, 140, 70)); d = ImageDraw.Draw(g)
  draw(d, (200, 160, 110))
  x, y, r = PLAZA; cx, cy = P(x, y); d.ellipse((cx - r * K * .7, cy - r * K * .55, cx + r * K * .7, cy + r * K * .55), fill=(170, 170, 160))
  x, y, rx, ry = POND; cx, cy = P(x, y); d.ellipse((cx - rx * K, cy - ry * K, cx + rx * K, cy + ry * K), fill=(80, 140, 170))
  g.save(f'{out}/guide.png')

if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else '.')
