// 삼두육비 — 머리 셋 팔 여섯의 금신이 등 뒤에 선다. 칸: 0~2 나타남 · 3~6 막기(봉 여섯을 돌린다) · 7~12 연타 · 13~14 한꺼번에 내지름 · 15~17 흩어짐
import { clamp, seg, TAU } from "../../core/index.js";
import { G, C, K, W, opts, cb, blob, melt, curl, DUSK, sage, staff } from "./_lib.js";
export const meta = { name: "Three heads six arms", desc: "A three-headed six-armed golden monkey spirit guards, flurries and thrusts six staves.", tags: ["wukong"], size: [330, 250], origin: [130, 214], duration: 0.9, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const f = Math.min(17, Math.round(t * 20)), A = o.crim ? C : G, B = o.crim ? G : C, F = DUSK, S = [K[0], C[0], C[1], W[1], W[2], W[3], W[4]], dk = (R) => R.map((_, i) => R[Math.max(0, i - 1)]);
  const cut = melt(f < 2 ? 0.55 - f * 0.3 : f > 14 ? (f - 14) * 0.27 : 0), guard = f < 7, thr = f >= 13, lean = guard ? 0 : thr ? 14 : 7, X = -16 + lean, Y = -92;
  // 팔 — [어깨 x, y, 각, 뻗은 몫]. 여섯 팔을 부챗살로 편다
  const arms = [];
  for (let i = 0; i < 6; i++) { const far = i > 2, j = i % 3, base = guard ? [-2.45, -2.95, 2.75][j] + (far ? 1.85 - j * 0.6 : 0) + Math.sin(f * 1.6 + i * 2) * 0.16 : (j - 1) * 0.42 + (far ? 0.18 : -0.1), hot = !guard && !thr && ((f - 7) % 6 === [0, 3, 4, 1, 5, 2][i] || (f - 8) % 6 === [0, 3, 4, 1, 5, 2][i]), r = guard ? 46 : thr ? 58 : hot ? 60 : 32; arms.push({ far, a: thr ? base * 0.45 : base, r, hot: hot || thr, x: X + (far ? 16 : -14), y: Y - 14 + j * 9, i }); }
  const arm = (q) => { const R = q.far ? dk(F) : F, hx = q.x + Math.cos(q.a) * q.r, hy = q.y + Math.sin(q.a) * q.r, ex = (q.x + hx) / 2 - Math.sin(q.a) * 7, ey = (q.y + hy) / 2 + 8, sa = guard ? q.a + 1.35 + Math.sin(f * 1.6 + q.i) * 0.3 : q.a, L = guard ? 34 : 30, b = guard ? -L : -22, e = guard ? L : q.hot ? 92 : 46;
    staff(p, hx + Math.cos(sa) * b, hy + Math.sin(sa) * b, hx + Math.cos(sa) * e, hy + Math.sin(sa) * e, 3.6, A, cut);
    blob(p, [[q.x, q.y, 9.5], [ex, ey, 7.5], [hx, hy, 6.5]], R, { cut, fur: 1 }); blob(p, [[(ex + hx) / 2, (ey + hy) / 2, 7.6], [mix(ex, hx, 0.85), mix(ey, hy, 0.85), 7]], q.far ? dk(A) : A, { cut }); blob(p, [[hx, hy, 7]], S, { cut, out: F[1] }); };
  arms.filter((q) => q.far).forEach(arm);
  for (const [x, y, i] of [[-58, -26, 0], [-66, -48, 1]]) blob(p, [[X - 8, Y - 10, 12], [(X + x) / 2 - 12, (Y + y) / 2, 11], [x - 6 * Math.sin(f + i), y, 5]], B, { cut });      // 띠 자락
  blob(p, [[X - 2, -44, 19], [X, -66, 21], [X + 1, Y - 4, 25]], A, { cut, stripe: (u, nx) => { const a = u * 6, b = nx * 4 + (Math.floor(a) % 2) * 0.5; return Math.hypot(a - Math.floor(a) - 0.1, b - Math.floor(b) - 0.5) > 0.62; }, mark: A[1] });
  blob(p, [[X - 20, -50, 4], [X, -46, 5], [X + 20, -50, 4]], B, { cut, lift: 0.15 }); blob(p, [[X - 18, Y - 18, 7], [X + 4, Y - 20, 8], [X + 20, Y - 14, 6]], B, { cut });
  // 머리 셋 — 뒤를 보는 머리 · 옆머리 · 앞머리
  const roar = guard ? 0.2 : 1, H = Y - 42;
  sage(p, X + 26, H + 3, 0.72, { cut, F: dk(F), S: dk(S), B, A: dk(A), feather: 0, roar }); mirror(p, X - 22, () => sage(p, X - 22, H + 3, 0.72, { cut, F: dk(F), S: dk(S), B, A: dk(A), feather: 0, roar }));
  sage(p, X + 2, H - 4, 0.95, { cut, F, S, B, A, t: f / 20, roar });
  arms.filter((q) => !q.far).forEach(arm);
  if (f < 16) for (const [x, y, r, d] of [[-46, -26, 12, -1], [-20, -20, 11, 1], [8, -20, 11, -1], [30, -27, 12, 1]]) { blob(p, [[x - 5, y + 2, r * 0.7], [x + 5, y + 2, r * 0.7]], W, { lift: 0.1 }); curl(p, x, y - 2, r * 0.8, d, W, { th: 2.2 }); }
}
const mix = (a, b, u) => a + (b - a) * u;
// 왼쪽을 보는 머리 — 도트 찍기를 그 세로줄로 뒤집는다
function mirror(p, x, fn) { const sh = p.shade, li = p.line, po = p.poly, re = p.rect, m = (a) => 2 * x - a; p.shade = (a, b, c, d, g) => sh.call(p, m(c), b, m(a), d, (u, v, o) => g(m(u), v, o)); p.line = (a, b, c, d, ...r) => li.call(p, m(a), b, m(c), d, ...r); p.poly = (q, ...r) => po.call(p, q.map(([a, b]) => [m(a), b]), ...r); p.rect = (a, b, w, ...r) => re.call(p, m(a) - w, b, w, ...r); try { fn(); } finally { delete p.shade; delete p.line; delete p.poly; delete p.rect; } }
