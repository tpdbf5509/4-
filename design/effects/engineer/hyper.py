"""패러독스 쌍포 신규 스킬의 기계 몸(12월 4일) — 미사일 발사기 · 하이퍼 레일 캐논 포신 · 아이콘 두 칸.
연출(불꽃 · 연기 · 광선 · 충전 · 증기)은 pixelfx 시트(design/effects/pixelfx/engineer/pack_twin2.py)이고, 이 파일은 그 연출이 나오는 장치 몸만 한 칸씩 직접 그린다.
색 — 포신 검은색 · 은회색 금속, 충전 코어 청백(사용자 기획). 쓰는 법: python3 hyper.py → px/en_hy_*.webp + hyper-manifest.json(engineerPxData.js ENGINEER_HYPER)"""
import json, os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../public/assets/game/rpg/effects/hidden-jobs/engineer/px")
INK, BLK, DRK, STL, SIL, LIT = "#0B0D12", "#16181F", "#262A33", "#4A505C", "#8E96A3", "#C9D0D8"
GLO, SKY, CORE, DEEP = "#3D8FD0", "#8FD3FF", "#E8F8FF", "#16408A"

def rect(d, x0, y0, x1, y1, fill, line=INK):
    d.rectangle([x0, y0, x1, y1], fill=fill, outline=line)

# ── 미사일 발사기(32 × 24, 기준점 = 등에 붙는 자리 아래 가운데 16, 22) — 0 접힘 · 1 반쯤 · 2 열림 · 3 열림 + 관 안이 빛남
def pod(i):
    im = Image.new("RGBA", (32, 24)); d = ImageDraw.Draw(im)
    rect(d, 13, 18, 18, 23, DRK)                     # 받침
    d.line([14, 19, 14, 22], fill=STL)
    hgt = [5, 10, 15, 15][i]
    y0 = 18 - hgt
    rect(d, 5, y0, 26, 18, BLK)                      # 상자
    d.line([6, y0 + 1, 25, y0 + 1], fill=SIL)        # 윗면 은빛
    d.line([6, y0 + 2, 6, 17], fill=STL)
    if i >= 2:
        for r in range(2):
            for c in range(3):
                x, y = 8 + c * 6, y0 + 4 + r * 6
                rect(d, x, y, x + 4, y + 4, DEEP if i == 3 else DRK)
                d.point([x + 2, y + 2], fill=CORE if i == 3 else STL)
                if i == 3: d.point([(x + 1, y + 2), (x + 3, y + 2), (x + 2, y + 1), (x + 2, y + 3)], fill=SKY)
    else:
        d.line([8, y0 + 3, 23, y0 + 3], fill=STL)
    d.point([24, 17], fill=SKY)                       # 상태 불빛
    return im

# ── 하이퍼 레일 캐논 포신(112 × 44, 기준점 = 뒤 끝 가운데 10, 22 · 총구가 오른쪽) — 0~3 펼침 · 4 펼침 + 코어 충전 · 5 냉각(틈이 열려 있다)
def cannon(i):
    im = Image.new("RGBA", (112, 44)); d = ImageDraw.Draw(im)
    L = [34, 58, 80, 96, 96, 96][i]
    rect(d, 4, 12, 26, 32, BLK)                      # 뒤 몸통(코일 상자)
    d.line([5, 13, 25, 13], fill=SIL); d.line([5, 31, 25, 31], fill=STL)
    for x in (9, 14, 19):                            # 코일 띠
        d.line([x, 14, x, 30], fill=DRK)
    core = i == 4
    rect(d, 12, 18, 18, 26, DEEP if core else DRK)   # 충전 코어 창
    if core:
        d.rectangle([13, 19, 17, 25], fill=SKY); d.rectangle([14, 20, 16, 24], fill=CORE)
    # 위 · 아래 레일 두 줄 — 펼치면 벌어진다
    gap = [2, 3, 4, 5, 5, 6][i]
    for s in (-1, 1):
        y = 22 + s * (gap + 3)
        rect(d, 24, y - 3, 10 + L, y + 3, BLK)
        d.line([25, y - 2 if s < 0 else y + 2, 9 + L, y - 2 if s < 0 else y + 2], fill=SIL)
        d.line([25, y, 9 + L, y], fill=STL)
        for x in range(30, 8 + L, 10):               # 마디
            d.point([x, y + (-1 if s < 0 else 1)], fill=LIT)
        rect(d, 6 + L, y - 4, 12 + L, y + 4, DRK)    # 총구 턱
        d.line([7 + L, y - 3 if s < 0 else y + 3, 11 + L, y - 3 if s < 0 else y + 3], fill=LIT)
    # 레일 사이 가운데 — 전류가 흐르는 틈
    d.line([26, 22, 8 + L, 22], fill=SKY if i >= 3 else DEEP)
    if i >= 3: d.line([26, 21, 8 + L, 21], fill=GLO); d.line([26, 23, 8 + L, 23], fill=GLO)
    if i == 5:                                       # 냉각 — 몸통 위아래 틈이 열린다
        for x in (8, 15, 22):
            d.line([x, 10, x + 2, 10], fill=SKY); d.line([x, 34, x + 2, 34], fill=SKY)
    return im

# ── 아이콘(24 × 24) — 0 미사일 스웜 · 1 하이퍼 레일 캐논
def icon(i):
    im = Image.new("RGBA", (24, 24), "#0E1A26"); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 23, 23], outline="#2F6168")
    if i == 0:
        for (x, y), k in (((16, 6), 0), ((18, 13), 1), ((14, 18), 2)):
            d.line([x - 8, y + 5 - k, x - 4, y + 2, x - 1, y], fill="#9AA2AC")   # 휘는 연기
            d.line([x - 1, y, x + 3, y - 2], fill=SIL); d.point([x + 3, y - 2], fill=CORE)
            d.point([x - 2, y + 1], fill=SKY)
        rect(d, 2, 15, 7, 21, BLK)
    else:   # 12월 4일 사용자 "하이퍼 레일 캐논 이미지 쌍포로" — 쌍포 그림(en_tw_blue 0칸)을 줄여 위아래로 둘, 사이로 광선
        d.rectangle([12, 10, 23, 14], fill=GLO); d.rectangle([12, 11, 23, 13], fill=SKY); d.line([12, 12, 23, 12], fill=CORE)
        tw = Image.open(os.path.join(OUT, "en_tw_blue.webp")).convert("RGBA"); W = tw.width // 6
        c = tw.crop((0, 0, W, tw.height)); c = c.crop(c.getbbox()).resize((15, 9), Image.LANCZOS)
        im.alpha_composite(c, (1, 2)); im.alpha_composite(c, (1, 13))
    return im

def sheet(name, cells, w, h, cx, cy):
    sh = Image.new("RGBA", (w * len(cells), h))
    for j, c in enumerate(cells): sh.paste(c, (j * w, 0))
    sh.save(os.path.join(OUT, f"{name}.webp"), lossless=True)
    return {"w": w, "h": h, "cols": len(cells), "n": len(cells), "cx": cx, "cy": cy}

man = {
    "en_hy_pod": sheet("en_hy_pod", [pod(i) for i in range(4)], 32, 24, 16, 22),
    "en_hy_icons": sheet("en_hy_icons", [icon(i) for i in range(2)], 24, 24, 0, 0),
}
json.dump(man, open(os.path.join(HERE, "hyper-manifest.json"), "w"), indent=1)
print(json.dumps(man))
