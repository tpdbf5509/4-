"""WUKONG 013 전용 이펙트 시트(12월 30일 사용자 「작지만 화려하게, pixelfx로 기존꺼 말고 새로 만들어서 기존 이펙트에서 보완」 — 격자 연습장).
이펙트는 모두 이 직업을 위해 새로 쓴 것이다(fx/*.js). pixelfx(MIT, https://github.com/patch-gg/pixelfx, 커밋 5294518)는 도트를 찍고 시트로 뽑는 도구로만 쓴다.
  python3 pack.py render <pixelfx 폴더> <임시 폴더>   → fx/*.js 를 pixelfx 에 옮겨 시트를 뽑는다
  python3 pack.py <임시 폴더>                         → public/.../wukong/px/*.webp + manifest.json(wukongPxData.js WK_PX 로 옮긴다)
줄 0 금빛 · 줄 1 진홍(분노 100, 옵션 crim). 빛 번짐은 끄고(light 0) 꽉 찬 도트만 남긴다."""
import glob, json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/wukong/px")
# 이름: (고른 칸, 반복, 색 줄 수)
PICK = {
    "ruyi": (range(0, 15), 0, 2),          # 공용 타격 — 금테와 여덟 칼날
    "flurry": (range(0, 15), 0, 2),        # 휘두름 — 금실과 금박
    "lance": (range(0, 16), 0, 2),         # 봉 끝 — 앞으로 밀려 나가는 금테 셋
    "lotus": (range(0, 24, 2), 0, 2),      # 내려찍기 — 칼날 연꽃
    "vein": (range(1, 33, 3), 0, 2),       # 바닥 — 금맥
    "cyclone": (range(0, 18, 2), 1, 2),    # 질풍회천 — 금실 나선
    "step": (range(0, 14), 0, 2),          # 축지 — 접힌 땅
    "hoop": (range(0, 18), 0, 2),          # 금고반격 — 깨지는 금고
    "nimbus": (range(0, 18, 2), 1, 1),     # 근두운 — 상운 말이
    "hairs": (range(0, 20), 0, 1),         # 신외신법 — 감기는 털
    "tide": (range(0, 28, 2), 0, 1),       # 정해신침 — 물마루 왕관
    "gather": (range(0, 18, 2), 1, 2),     # 천근추 — 기 모으기
    "heaven": (range(0, 34, 2), 0, 2),     # 큰 마무리 — 하늘을 뚫는 한 획
    "gates": (range(0, 30, 2), 1, 1),      # 천궁대란 — 여덟 괘 진
    "sunder": (range(0, 24, 2), 0, 2),     # 일봉멸천 — 갈라지는 줄
    "hawk": (range(0, 12), 0, 2),          # 칠십이변 — 송골매
    "tiger": (range(0, 15), 0, 2),         # 칠십이변 — 호랑이
    "ape": (range(0, 19), 0, 2),           # 칠십이변 — 거원
    "dragon": (range(0, 17), 0, 2),        # 여의만봉 — 봉을 감고 달리는 용(앞몫)
    "coil": (range(0, 17), 0, 2),          # 같은 용의 봉 뒤로 도는 몫
    "mount": (range(0, 16, 2), 1, 2),      # 오행산 — 부적이 빛나는 다섯 봉우리
    "ruin": (range(0, 16), 0, 2),          # 오행산 — 깨져 흩어지는 산
    "asura": (range(0, 18), 0, 2),         # 삼두육비 — 머리 셋 팔 여섯의 금신
    "titan": (range(0, 19), 0, 2),         # 일봉멸천 — 법천상지
    "surge": (range(0, 16), 0, 1),         # 정해신침 — 해일
    "vortex": (range(0, 12, 2), 1, 1),     # 정해신침 — 소용돌이(바닥)
    "orbit": (range(0, 4), 1, 2),          # 일봉멸천 — 한 바퀴 휘두른 자취(위에서 본 초승달)
    "whorl": (range(0, 21), 0, 2),         # 일봉멸천 마무리 — 바닥에 눕는 불꽃 소용돌이
    "blast": (range(0, 19), 0, 2),         # 일봉멸천 — 막대 모양 없는 둥근 불꽃 폭발
    "bloom": (range(0, 18), 0, 2),         # 큰 폭발 — 모든 큰 타격에 얹는다
    "halo": (range(0, 15), 0, 2),          # 시전 섬광 — 등 뒤 광배
    "ripple": (range(0, 13), 0, 2),        # 땅을 도는 충격 고리(바닥)
    "sash": (range(0, 18, 1), 1, 3),       # 등 뒤 천의 자락 — 줄 0 평상시 · 1 분노 · 2 분노 75 이상
}

SRC = {"coil": ("dragon", {"back": 1}), "ruin": ("mount", {"ruin": 1})}   # 같은 fx 를 다른 옵션으로 뽑는 시트

def render(root, tmp, only):
    into = os.path.join(root, "src/fx/wukong"); os.makedirs(into, exist_ok=True)
    for f in glob.glob(os.path.join(HERE, "fx/*.js")): shutil.copy(f, into)
    def one(j):
        n, c = j; f, more = SRC.get(n, (n, {}))
        subprocess.run(["node", "tools/render.mjs", f"wukong/{f}", "--sheet", "--no-actor", "--out", os.path.join(tmp, f"{n}{c}"), "--opts", json.dumps({"light": 0, "crim": c, **more})], cwd=root, check=True, capture_output=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, [(n, c) for n, v in PICK.items() if not only or n in only for c in range(v[2])]))

def pack(tmp):
    os.makedirs(OUT, exist_ok=True); man = {}
    for n, (frames, loop, rows) in PICK.items():
        fr = []
        for r in range(rows):
            f = SRC.get(n, (n,))[0]; base = os.path.join(tmp, f"{n}{r}", "wukong", f, f)
            m = json.load(open(base + ".json"))["meta"]["pixelfx"]; w, h = m["frameSize"]; c = m["columns"]; im = np.array(Image.open(base + ".png").convert("RGBA")); L = []
            for i in [i for i in frames if i < m["frames"]]:
                a = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w].copy(); keep = a[..., 3] > 112; a[~keep] = 0; a[keep, 3] = 255; L.append(a)
            fr.append(L)
        N = len(fr[0]); on = np.any([f[..., 3] > 0 for L in fr for f in L], axis=0)
        ys, xs = np.where(on.any(1))[0], np.where(on.any(0))[0]; y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
        fw, fh = int(x1 - x0), int(y1 - y0); sheet = Image.new("RGBA", (fw * N, fh * rows))   # 한 줄에 모든 칸, 줄은 색
        for r, L in enumerate(fr):
            for j, f in enumerate(L): sheet.paste(Image.fromarray(f[y0:y1, x0:x1]), (j * fw, r * fh))
        sheet.save(os.path.join(OUT, n + ".webp"), lossless=True, method=6)
        man[n] = {"w": fw, "h": fh, "n": N, "cx": int(m["pivot"][0] - x0), "cy": int(m["pivot"][1] - y0), "fps": round(m["fps"] / (frames.step or 1), 1), **({"loop": 1} if loop else {}), **({"one": 1} if rows == 1 else {})}
    json.dump(man, open(os.path.join(HERE, "manifest.json"), "w"), indent=0)
    for n, v in man.items(): print(f'  {n}: {json.dumps(v)},'.replace('"', ""))

if __name__ == "__main__":
    render(sys.argv[2], sys.argv[3], sys.argv[4:]) if sys.argv[1] == "render" else pack(sys.argv[1])
