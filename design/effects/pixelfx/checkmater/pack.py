"""CHECKMATER 012 전용 이펙트 시트(12월 28일 사용자 「있는거 말고 새로 만들어서」 — 격자 연습장).
이펙트는 모두 이 직업을 위해 새로 쓴 것이다(fx/*.js). pixelfx(MIT, https://github.com/patch-gg/pixelfx, 커밋 5294518)는 도트를 찍고 시트로 뽑는 도구로만 쓴다.
  python3 pack.py render <pixelfx 폴더> <임시 폴더>   → fx/*.js 를 pixelfx 에 옮겨 시트를 뽑는다
  python3 pack.py <임시 폴더>                         → public/.../checkmater/px/*.webp + manifest.json(checkmaterPxData.js CK_PFX 로 옮긴다)
빛 번짐은 끄고(light 0) 꽉 찬 도트만 남긴다. 번지는 빛은 게임의 빛 층이 맡는다."""
import glob, json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../../public/assets/game/rpg/effects/hidden-jobs/checkmater/px")
# 이름: (fx 파일, 고른 칸, 반복[, 옵션])
PICK = {
    "hit": ("cell-hit", range(0, 15), 0),              # 공용 타격 — 마름모 칸 넷
    "quake": ("tile-quake", range(0, 28, 2), 0),       # 착지 · 내려찍기 — 칸 파도
    "ascend": ("ascend", range(0, 30, 2), 0),          # 승격 — 칸 계단과 왕관
    "banner": ("war-banner", range(0, 36, 3), 1),      # 폰 — 왕관 군기
    "glory": ("glory", range(0, 60, 4), 1),            # 폰 — 거신의 후광
    "geyser": ("geyser", range(0, 38, 2), 0),          # 폰 — 거신의 일격에 치솟는 칸 첨탑
    "hoof": ("hoof-flame", range(0, 24, 2), 1),        # 나이트 — 말발굽 검은 불꽃
    "night": ("night-burst", range(0, 32, 2), 0),      # 나이트 — 말머리 폭발
    "lances": ("lances", range(0, 28, 2), 0),          # 바닥에서 솟는 창
    "glass": ("glass-cross", range(0, 34, 2), 0),      # 비숍 — 스테인드글라스 십자
    "mitre": ("mitre-halo", range(0, 48, 3), 1),       # 비숍 — 아치 창틀 후광
    "prism": ("prism", range(0, 17), 0),               # 반사 · 쪼개지는 빛
    "rampart": ("rampart", range(0, 32, 2), 0),        # 룩 — 조여드는 성벽
    "waltz_w": ("waltz-w", range(0, 22), 0),           # 퀸 — 왕관 뿔 초승달(백)
    "waltz_b": ("waltz-b", range(0, 22), 0),           # 퀸 — 왕관 뿔 초승달(흑)
    "rose": ("rose-wind", range(1, 41, 2), 0),         # 퀸 — 꽃잎 소용돌이
    "compass": ("compass", range(0, 24), 0),           # 퀸 — 여덟 길 칼날
    "edict": ("edict", range(0, 31), 0),               # 킹 — 칸 무늬 빛기둥과 왕관
    "sun": ("black-crown", range(0, 60, 4), 1),        # 킹 — 검은 왕관 해
    "swap_out": ("castling", range(0, 22), 0),         # 캐슬링 — 칸칸이 사라짐
    "swap_in": ("castling", range(0, 24), 0, {"back": 1}),   # 캐슬링 — 칸칸이 쌓임
    "erase_w": ("erase-w", range(0, 21), 0),           # 앙파상 — 잔상 말소(백)
    "erase_b": ("erase-b", range(0, 21), 0),           # 앙파상 — 잔상 말소(흑)
    "offering": ("offering", range(0, 36, 2), 1),      # 갬빗 — 제물 소용돌이
    "orb": ("orb-burst", range(0, 34, 2), 0),          # 갬빗 — 흑백 구슬 폭발
    "zug": ("zug-seal", range(0, 48, 3), 1),           # 추크츠방 — 닫히는 여덟 칸
    "cannon": ("rook-cannon", range(0, 14), 0),        # 디스커버드 — 성탑 포격
    "eye": ("sealed-eye", range(0, 32, 2), 0),         # 블라인드폴드 — 봉인되는 눈
    "rift": ("void-rift", range(0, 24), 0),            # 블라인드폴드 — 무너지는 균열
    "mate": ("mate-fall", range(0, 40, 2), 0),         # 체크메이트 — 뒤집히는 판
    "seal": ("royal-seal", range(0, 72, 4), 1),        # 체크메이트 — 여섯 기물 문양
}

def render(root, tmp):
    into = os.path.join(root, "src/fx/checkmater"); os.makedirs(into, exist_ok=True)
    for f in glob.glob(os.path.join(HERE, "fx/*.js")): shutil.copy(f, into)
    def one(it):
        n, (fid, _, _, *opt) = it
        subprocess.run(["node", "tools/render.mjs", f"checkmater/{fid}", "--sheet", "--no-actor", "--out", os.path.join(tmp, n), "--opts", json.dumps({"light": 0, **(opt[0] if opt else {})})], cwd=root, check=True, capture_output=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(one, PICK.items()))

def pack(tmp):
    os.makedirs(OUT, exist_ok=True); man = {}
    for n, (fid, frames, loop, *_) in PICK.items():
        base = os.path.join(tmp, n, "checkmater", fid, fid)
        m = json.load(open(base + ".json"))["meta"]["pixelfx"]
        w, h = m["frameSize"]; c = m["columns"]; im = np.array(Image.open(base + ".png").convert("RGBA"))
        fr = []
        for i in [i for i in frames if i < m["frames"]]:
            a = im[i // c * h:i // c * h + h, i % c * w:i % c * w + w].copy()
            keep = a[..., 3] > 112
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
