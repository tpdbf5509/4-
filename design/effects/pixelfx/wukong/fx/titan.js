// 일봉멸천 — 법천상지. 구름 위로 솟은 거대한 제천대성이 두 손을 치켜들었다가 내려찍고, 다시 뽑아 올린다. 봉은 게임이 손 자리에 그린다.
// 칸: 0~4 솟음 · 5 치켜듦 · 6~9 내려찍음 · 10~11 누름 · 12~14 뽑아 올림 · 15~18 흩어짐
import { clamp, seg, TAU } from "../../core/index.js";
import { G, C, K, W, opts, cb, inn, blob, melt, curl, DUSK, sage } from "./_lib.js";
export const meta = { name: "Heaven sized sage", desc: "A colossal armoured monkey king rises from the clouds and swings down.", tags: ["wukong"], size: [400, 400], origin: [200, 366], duration: 0.95, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export const pose = (f) => (f < 6 ? 0 : f < 10 ? [0.25, 0.62, 0.94, 1][f - 6] : f < 12 ? 1 : f < 15 ? 1 - 0.55 * cb((f - 11) / 3) : 0.45);
export function draw(p, t, o) {
  const f = Math.min(18, Math.round(t * 20)), s = pose(f), A = o.crim ? C : G, B = o.crim ? G : C, F = DUSK, S = [K[0], C[0], C[1], W[1], W[2], W[3], W[4]];
  const cut = melt(f < 4 ? 0.75 - f * 0.22 : f > 14 ? (f - 14) * 0.22 : 0), up = f < 5 ? (1 - cb((f + 1) / 5)) * 60 : 0, l = 34 * s, dy = 26 * s + up, D = A.map((_, i) => A[Math.max(0, i - 1)]), bob = f % 2;
  const hand = [mix(-30, 92, s), mix(-292, -74, s * s) + up * 0.6 + bob], sh = [-30 + l, -168 + dy];
  // 붉은 망토
  for (const [x, y, w, i] of [[-96, -28, 20, 0], [-112, -62, 17, 1], [-78, -10, 22, 2]]) blob(p, [[sh[0] - 14, sh[1] - 4, 24], [(sh[0] + x) / 2 - 26, (sh[1] + y) / 2 - 6 * Math.sin(f + i), 24], [x - 14 * Math.sin(f * 0.9 + i), y + up, w * 0.6]], B, { cut, stripe: (u, nx, ny) => Math.abs(ny - 0.5) < 0.09, mark: A[4] });
  const arm = (ox, oy, R, near) => { const X = sh[0] + ox, Y = sh[1] + oy, ex = (X + hand[0]) / 2 + (near ? -26 : 22) * (1 - s) + 6 * s, ey = (Y + hand[1]) / 2 + 6 + 22 * s; blob(p, [[X, Y, 23], [ex, ey, 17]], R, { cut, fur: 2 }); blob(p, [[ex, ey, 18], [mix(ex, hand[0], 0.72), mix(ey, hand[1], 0.72), 14]], near ? A : D, { cut, stripe: (u) => (u * 5) % 1 < 0.16, mark: A[1] }); };
  arm(34, 2, F.map((_, i) => F[Math.max(0, i - 1)]), false);
  // 갑옷 몸통 — 비늘 · 호심경 · 띠
  const scale = (u, nx, ny) => { const a = u * 7, b = nx * 5 + (Math.floor(a) % 2) * 0.5; return Math.hypot(a - Math.floor(a) - 0.1, b - Math.floor(b) - 0.5) > 0.62; };
  blob(p, [[-30, -34 + up, 46], [-30 + l * 0.4, -90 + dy * 0.6, 45], [sh[0], sh[1] + 14, 50]], A, { cut, stripe: scale, mark: A[1] });
  for (const [a, b] of [[-52, 0], [-30, 6], [-8, 2]]) blob(p, [[a, -52 + b + up, 15], [a - 3, -22 + b + up, 13]], B, { cut, stripe: (u, nx, ny) => Math.abs(nx) > 0.72 || ny > 0.62, mark: A[4] });
  blob(p, [[-72, -66 + up, 7], [-30, -58 + up, 9], [10, -66 + up, 7]], K, { cut, lift: 0.1 }); blob(p, [[-22, -58 + up, 12]], A, { cut, lift: 0.2 }); blob(p, [[-22, -58 + up, 6]], B, { cut, lift: 0.3 });
  blob(p, [[sh[0] + 14, sh[1] + 34, 19]], A, { cut, lift: 0.1, out: A[0] }); blob(p, [[sh[0] + 14, sh[1] + 34, 13]], W, { cut, lift: 0.25, out: A[1] });
  blob(p, [[sh[0] - 30, sh[1] - 16, 13], [sh[0] + 6, sh[1] - 20, 15], [sh[0] + 34, sh[1] - 12, 11]], B, { cut, fur: 1 });                            // 목도리
  sage(p, sh[0] + 14 + 10 * s, sh[1] - 48 + 10 * s, 1.55, { cut, F, S, B, A, t: f / 20, roar: f < 5 ? 0.2 : f < 15 ? 1 : 0.3 });
  arm(-34, 4, F, true);
  blob(p, [[sh[0] - 44, sh[1] + 6, 25], [sh[0] - 30, sh[1] - 8, 26]], A, { cut, lift: 0.05, stripe: (u, nx, ny) => Math.abs(Math.hypot(nx, ny) - 0.72) < 0.07, mark: A[1] }); blob(p, [[sh[0] - 40, sh[1], 8]], B, { cut, lift: 0.3, out: A[1] });   // 어깨 갑옷
  blob(p, [[hand[0] - 9, hand[1] + 3, 15], [hand[0] + 9, hand[1] - 2, 14]], S, { cut, out: F[1] }); if (!cut) for (let i = 0; i < 4; i++) p.line(hand[0] - 14 + i * 9, hand[1] - 4, hand[0] - 13 + i * 9, hand[1] + 9, C[1]);
  // 허리를 감싼 구름
  if (f < 17) for (const [x, y, r, d] of [[-92, -12, 20, -1], [-58, -4, 17, 1], [-26, -2, 20, -1], [10, -4, 17, 1], [40, -12, 20, 1], [-74, -34, 13, -1], [26, -34, 13, 1]]) { blob(p, [[x - 10, y + 4, r * 0.8], [x + 10, y + 5, r * 0.8]], W, { lift: 0.1 }); curl(p, x + bob * d * 2, y - 3, r * 0.85, d, W, { th: 3 }); }
}
const mix = (a, b, u) => a + (b - a) * u;
