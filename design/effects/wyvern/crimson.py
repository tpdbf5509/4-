"""진홍 사무라이 한 벌(12월 1일 사용자) — 와이번 나이트 기술 이펙트를 스킨 색(검붉은 · 진홍 · 흰빛)으로 바꾼 _cr 시트를 만든다.
주황 · 노랑 · 빨강 계열 점만 밝기에 따라 진홍 사다리로 옮기고, 보라(역린 해방) · 투명도 · 칸 배치는 그대로 둔다.
원본 시트를 다시 뽑았으면: python3 design/effects/wyvern/crimson.py"""
import os
import numpy as np
from PIL import Image

PX = os.path.join(os.path.dirname(__file__), "../../../public/assets/game/rpg/effects/hidden-jobs/wyvern/px")
# 바꿀 시트 — wyvernArt.js CR_SHEETS 와 같아야 한다
SHEETS = ["wy_arc", "wy_awake", "wy_ball", "wy_bits", "wy_crack", "wy_drop", "wy_flare", "wy_hit", "wy_htail", "wy_hwing",
          "wy_pillar", "wy_portal", "wy_puff", "wy_rage", "wy_scale", "wy_sigil", "wy_spike", "wy_spin", "wy_trail", "wy_wave"]
# 밝기 0 → 1 사다리(스킨 참격 그림의 색에서 뽑음)
RAMP = [(0.0, (20, 2, 6)), (0.25, (70, 6, 18)), (0.45, (130, 10, 34)), (0.62, (186, 20, 44)), (0.8, (226, 70, 86)), (1.0, (250, 224, 226))]


def ramp(l):
    xs = np.array([p for p, _ in RAMP]); cs = np.array([c for _, c in RAMP], float)
    return np.stack([np.interp(l, xs, cs[:, i]) for i in range(3)], -1)


def recolor(a):
    rgb = a[..., :3].astype(float) / 255
    mx, mn = rgb.max(-1), rgb.min(-1)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    # 따뜻한 색: 빨강이 가장 크고 파랑이 초록보다 크게 넘지 않는다(보라는 남긴다) · 거의 흰 빛도 같이 옮긴다
    warm = (r >= g) & (r >= b) & (b <= g + 0.12)
    white = (sat < 0.18) & (mx > 0.75)
    m = (warm | white) & (a[..., 3] > 0)
    lum = 0.3 * r + 0.55 * g + 0.15 * b
    l = np.clip(lum * 0.95 + 0.05 * mx, 0, 1)
    out = a.copy()
    out[..., :3][m] = np.clip(ramp(l[m]), 0, 255).astype(np.uint8)
    return out


def main():
    for n in SHEETS:
        im = Image.open(os.path.join(PX, n + ".webp")).convert("RGBA")
        Image.fromarray(recolor(np.array(im))).save(os.path.join(PX, n + "_cr.webp"), lossless=True, method=6)
        print(n + "_cr")


if __name__ == "__main__":
    main()
