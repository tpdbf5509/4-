"""체크메이터 012 그림 엔진(12월 28일) — 수식으로 만든 입체(SDF)를 작은 칸에 비춰 도트로 굽는다.
외부 그림 · 라이브러리 없이 numpy · Pillow 만 쓴다. 재질 번호와 밝기를 따로 뽑아 같은 모양을 흑 · 백 · 금으로 칠한다."""
import numpy as np
from PIL import Image

F = np.float32
v = lambda *a: np.array(a, F)
ln = lambda p: np.sqrt((p * p).sum(-1))

def sphere(c, r): c = v(*c); return lambda p: ln(p - c) - r
def ell(c, r):
    c, r = v(*c), v(*r)
    def f(p):
        q = (p - c) / r; k0 = ln(q); k1 = ln(q / r) + 1e-6
        return k0 * (k0 - 1) / k1
    return f
def cap(a, b, r1, r2=None):                      # 양 끝 굵기가 다른 둥근 막대
    a, b = v(*a), v(*b); r2 = r1 if r2 is None else r2; ab = b - a; L = float((ab * ab).sum()) + 1e-9
    def f(p):
        h = np.clip(((p - a) @ ab) / L, 0, 1)
        return ln(p - a - h[:, None] * ab) - (r1 + (r2 - r1) * h)
    return f
def chain(pts, rs): return [cap(pts[i], pts[i + 1], rs[i], rs[i + 1]) for i in range(len(pts) - 1)]
def box(c, s, r=0.02, rot=0, tilt=0):            # rot 은 y 축, tilt 는 z 축 회전(도)
    c, s = v(*c), v(*s) - r; a, b = np.radians(rot), np.radians(tilt)
    def f(p):
        q = p - c
        x = q[:, 0] * np.cos(a) - q[:, 2] * np.sin(a); z = q[:, 0] * np.sin(a) + q[:, 2] * np.cos(a); y = q[:, 1]
        x, y = x * np.cos(b) + y * np.sin(b), -x * np.sin(b) + y * np.cos(b)
        d = np.abs(np.stack([x, y, z], -1)) - s
        return ln(np.maximum(d, 0)) + np.minimum(d.max(-1), 0) - r
    return f
def torus(c, R, r, sy=1):
    c = v(*c)
    def f(p):
        q = p - c
        return np.hypot(np.hypot(q[:, 0], q[:, 2]) - R, q[:, 1] * sy) - r
    return f
def lathe(prof, c=(0, 0, 0), sz=1):              # (반지름, 높이) 꺾은선을 돌려 깎은 몸
    P = np.array(prof, F); c = v(*c)
    P = np.vstack([[0, P[0, 1]], P, [0, P[-1, 1]]]).astype(F)
    def f(p):
        x = np.hypot(p[:, 0] - c[0], (p[:, 2] - c[2]) / sz); y = p[:, 1] - c[1]
        d = np.full(len(p), 1e9, F); s = np.ones(len(p), F); n = len(P); j = n - 1
        for i in range(n):
            ex, ey = P[j] - P[i]; wx, wy = x - P[i, 0], y - P[i, 1]
            t = np.clip((wx * ex + wy * ey) / (ex * ex + ey * ey + 1e-9), 0, 1)
            d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
            c1, c2, c3 = y >= P[i, 1], y < P[j, 1], ex * wy > ey * wx
            s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s); j = i
        return s * np.sqrt(d) * 0.9
    return f
def cut(f, g): return lambda p: np.maximum(f(p), -g(p))
def xf(f, c=(0, 0, 0), rx=0, ry=0, rz=0, s=1):   # 모양을 돌려 놓는다(도)
    a, b, g = np.radians([rx, ry, rz]); c = v(*c)
    X = np.array([[1, 0, 0], [0, np.cos(a), -np.sin(a)], [0, np.sin(a), np.cos(a)]])
    Y = np.array([[np.cos(b), 0, np.sin(b)], [0, 1, 0], [-np.sin(b), 0, np.cos(b)]])
    Z = np.array([[np.cos(g), -np.sin(g), 0], [np.sin(g), np.cos(g), 0], [0, 0, 1]])
    M = (Y @ X @ Z).astype(F)
    return lambda p: f(((p - c) @ M) / s) * s

def group(fs, k):
    def f(p):
        d = fs[0](p)
        for q in fs[1:]:
            e = q(p)
            if k: h = np.maximum(k - np.abs(d - e), 0) / k; d = np.minimum(d, e) - h * h * k * 0.25
            else: d = np.minimum(d, e)
        return d
    return f

def render(parts, w, h, scale, cx=0.5, foot=6, yaw=0, pitch=16, steps=70):
    """parts: [(재질, [모양…], 부드럽게 잇는 폭)] → 재질 번호(-1 빈 칸) · 밝기 · 깊이"""
    G = [(m, group(fs, k)) for m, fs, k in parts]
    X, Y = np.meshgrid((np.arange(w) + 0.5 - w * cx) / scale, (h - foot - np.arange(h) - 0.5) / scale)
    a, b = np.radians(pitch), np.radians(yaw)
    fwd, up = np.array([0, -np.sin(a), -np.cos(a)]), np.array([0, np.cos(a), -np.sin(a)])
    O = X.ravel()[:, None] * np.array([1, 0, 0]) + Y.ravel()[:, None] * up - fwd * 6
    R = np.array([[np.cos(b), 0, -np.sin(b)], [0, 1, 0], [np.sin(b), 0, np.cos(b)]])
    O, D = (O @ R.T).astype(F), (fwd @ R.T).astype(F)
    n = len(O); t = np.zeros(n, F); on = np.arange(n); hit = np.zeros(n, bool)
    dm = lambda p: np.min(np.stack([f(p) for _, f in G]), 0)
    for _ in range(steps):
        d = dm(O[on] + t[on, None] * D); t[on] += d * 0.9
        ok = d < 0.006; hit[on[ok]] = True
        on = on[~ok & (t[on] < 13)]
        if not len(on): break
    ix = np.flatnonzero(hit); p = O[ix] + t[ix, None] * D
    al = np.stack([f(p) for _, f in G]); mat = np.array([m for m, _ in G])[al.argmin(0)]
    e = 0.012; N = np.stack([dm(p + v(*(np.eye(3)[i] * e))) - dm(p - v(*(np.eye(3)[i] * e))) for i in range(3)], -1)
    N /= ln(N)[:, None] + 1e-9
    L = (np.array([-0.55, 0.75, 0.55]) @ R.T); L /= np.linalg.norm(L)
    B = (np.array([0.85, 0.25, -0.35]) @ R.T); B /= np.linalg.norm(B)
    ao = np.clip(dm(p + N * 0.16) / 0.16, 0, 1)
    H = L - D; H /= np.linalg.norm(H)
    sh = 0.16 + 0.62 * np.clip(N @ L, 0, 1) * (0.45 + 0.55 * ao) + 0.34 * np.clip(N @ B, 0, 1) + 0.5 * np.clip(N @ H, 0, 1) ** 28 - 0.12 * (1 - ao)
    M = np.full(n, -1, int); S = np.zeros(n, F); Z = np.full(n, 99, F)
    M[ix], S[ix], Z[ix] = mat, sh, t[ix]
    return M.reshape(h, w), S.reshape(h, w), Z.reshape(h, w)

HEX = lambda s: [tuple(int(q[i:i + 2], 16) for i in (0, 2, 4)) for q in s.split()]
IV = HEX("2f2a36 5f5764 938a92 c2b9b4 e5dccd fbf6e8")      # 백 — 상아 대리석
OB = HEX("0a0910 1b1824 312c3e 544d63 8b8299 d6cfde")      # 흑 — 흑요석(가장자리 빛은 연보라)
GD = HEX("2e1c0a 6b4416 a8752a d6a649 f3d789 fff6d0")      # 금 — 톤다운
RD = HEX("2a070c 5e141c 93282f c9484c ee958c ffe0d4")
SK = HEX("4a2f2c 86594c b98468 dcae8c f3d2b2 fff0dc")
SETS = {  # 재질 0 몸 · 1 금장식 · 2 반대색 · 3 눈빛 · 4 살 · 5 붉은 천
    "w": {0: IV, 1: GD, 2: OB, 3: GD, 4: SK, 5: RD, "edge": (34, 26, 32)},
    "b": {0: OB, 1: GD, 2: IV, 3: RD, 4: SK, 5: RD, "edge": (118, 104, 122)},
    "g": {0: GD, 1: IV, 2: GD, 3: IV, 4: GD, 5: GD, "edge": (58, 34, 10)}}

def paint(r, side):
    M, S, Z = r; h, w = M.shape; P = SETS[side]; out = np.zeros((h, w, 4), np.uint8)
    S = S.copy()
    for ax, sg in ((0, 1), (1, 1)):                          # 앞뒤가 겹치는 경계에 어두운 안쪽 선
        dz = np.roll(Z, sg, ax); S[(M >= 0) & (Z - dz > 0.16) & (dz < 90)] -= 0.22
    lv = np.clip(np.floor(S * 6.2), 0, 5).astype(int)
    for m in np.unique(M[M >= 0]):
        k = M == m; lk = np.maximum(lv[k], 4) if m == 3 else lv[k]
        out[k, :3] = np.array(P[m])[lk]; out[k, 3] = 255
    a = M >= 0; q = np.pad(a, 1); near = q[:-2, 1:-1] | q[2:, 1:-1] | q[1:-1, :-2] | q[1:-1, 2:]
    k = near & ~a; out[k] = (*P["edge"], 255)
    return Image.fromarray(out)

def sheet(frames, cols=None):
    w, h = frames[0].size; cols = cols or len(frames); rows = -(-len(frames) // cols)
    im = Image.new("RGBA", (w * cols, h * rows))
    for i, f in enumerate(frames): im.paste(f, (i % cols * w, i // cols * h))
    return im
