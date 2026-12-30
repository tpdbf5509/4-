// 칠십이변 셋(법천상지) — 금빛 거원. 금고를 쓴 큰 원숭이가 솟아올라 깍지 낀 두 주먹으로 땅을 내려찍는다. 기준점은 주먹이 닿는 자리, 몸은 왼쪽에 선다.
import { seg, WHITE, TAU } from "../../core/index.js";
import { G, C, K, P, W, ramp, opts, cb, inn, blob, melt, hoop, glint, needle, DUSK, mane } from "./_lib.js";
export const HIT = 0.42;
export const meta = { name: "Great ape", desc: "A giant golden ape in a gold circlet rears up and slams both fists down.", tags: ["wukong"], size: [260, 260], origin: [186, 226], duration: 0.95, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const F = DUSK, B = o.crim ? G : C, S = [K[0], C[0], K[2], K[3], P[1], W[2], W[3]], D = F.map((_, i) => F[Math.max(0, i - 1)]);
  const g = cb(seg(t, 0, 0.16)), e = seg(t, 0.62, 0.95), cut = melt(Math.max(e, 1 - g > 0.02 ? 0.6 * (1 - g) : 0)), s = inn(seg(t, HIT - 0.12, HIT)), up = cb(seg(t, 0.08, 0.28)); if (e >= 1 || g <= 0) return;
  const k = 0.55 + 0.45 * g, bx = -92 + 20 * s, lean = 22 * s, V = (x, y, r) => [bx + (x) * k, (y) * k, r * k];
  const hip = V(-2, -34, 0), sx = 4 + lean, sy = -92 + 26 * s;
  if (!cut) mane(p, [[-30, -50, 1], [-32, -70, 1.3], [-30 + lean * 0.6, -90 + 14 * s, 1.6], [-22 + lean, -108 + 24 * s, 1.8], [-6 + lean, -122 + 28 * s, 1.7], [-24 + lean, -98 + 20 * s, 1.5]].map(([x, y, w]) => [...V(x, y, 0).slice(0, 2), w]), t, o.crim ? G : C, { a: 3.75, l: 30, w: 13 });
  // 다리
  for (const [x, R] of [[18, D], [-20, F]]) { blob(p, [V(x * 0.7, -34, 17), V(x * 1.35 + 4, -18, 14), V(x * 1.3, -3, 10)], R, { cut, fur: 2.5 }); blob(p, [V(x * 1.3, -2, 7), V(x * 1.3 + 15, 0, 5.5)], S, { cut }); }
  // 팔 — 머리 위로 들었다가 내려찍는다
  const fx = (28 + 14 * up) * (1 - s) - bx / k * s, fy = (-60 - 100 * up) * (1 - s) + -9 * s, arm = (ox, R, near) => { const X = sx + ox, ex = (X + fx) / 2 + (near ? -20 : 16) * (1 - s) + 4 * s, ey = (sy + fy) / 2 - 4 - 16 * s; blob(p, [V(X, sy, 19), V(ex, ey, 14.5), V(fx - 6 * s, fy + 6 - 8 * s, 11.5)], R, { cut, fur: 3 }); };
  arm(20, D, false);
  // 몸통 · 가슴
  blob(p, [V(-2, -38, 27), V(2 + lean * 0.5, -62 + 8 * s, 31), V(4 + lean, -86 + 22 * s, 32)], F, { cut, fur: 3 });
  blob(p, [V(12 + lean * 0.6, -52 + 10 * s, 14), V(17 + lean, -76 + 22 * s, 17)], S, { cut, out: F[2], lift: -0.05 });
  blob(p, [V(-26, -33, 6), V(0, -26, 7), V(24, -32, 6)], B, { cut, lift: 0.15 });              // 붉은 허리띠
  // 머리
  const hx = 20 + lean * 1.35, hy = -116 + 34 * s;
  blob(p, [V(hx - 17, hy + 2, 6)], S, { cut, out: F[1] });
  blob(p, [V(hx - 3, hy - 2, 19), V(hx + 2, hy + 3, 18)], F, { cut, fur: 4 });
  blob(p, [V(hx + 7, hy - 2, 10), V(hx + 8, hy + 6, 11)], S, { cut, out: F[1] }); blob(p, [V(hx + 13, hy + 9, 9), V(hx + 17, hy + 9, 7)], S, { cut, out: F[1], lift: 0.12 });
  if (!cut) {
    const [mx, my] = V(hx + 14, hy + 10, 0), [ex, ey] = V(hx + 8, hy - 1, 0);
    blob(p, [[mx, my + 1, 5], [mx + 6, my + 1, 4.5]], C, { lift: -0.5, out: K[0] }); for (const d of [-3, 6]) { p.tri(mx + d - 2, my - 3, mx + d + 2, my - 3, mx + d, my + 3, WHITE); p.tri(mx + d - 1, my + 6, mx + d + 3, my + 6, mx + d + 1, my + 1, WHITE); }
    for (const d of [0, 10]) { p.rect(Math.round(ex + d - 2), Math.round(ey), 5, 3, G[4]); p.rect(Math.round(ex + d - 1), Math.round(ey), 3, 2, WHITE); p.line(ex + d - 4, ey - 4 + (d ? 2 : 0), ex + d + 4, ey - 2 - (d ? 2 : 0), K[0]); p.line(ex + d - 4, ey - 3 + (d ? 2 : 0), ex + d + 4, ey - 1 - (d ? 2 : 0), K[0]); }
  }
  blob(p, [V(hx - 17, hy - 9, 3.4), V(hx - 2, hy - 13, 3.6), V(hx + 14, hy - 10, 3.4)], G, { cut, lift: 0.35 }); blob(p, [V(hx + 8, hy - 14, 4)], C, { cut, lift: 0.3, out: G[1] });   // 금고
  arm(-16, F, true);
  blob(p, [V(fx - 5, fy, 13), V(fx + 5, fy + 1, 12)], S, { cut, out: F[0] }); if (!cut) for (let i = 0; i < 4; i++) { const [a, b] = V(fx - 6 + i * 5.5, fy + 3, 0); p.line(a, b, a + 1, b + 8 * k, P[1]); }
  if (up > 0.9 && s === 0) glint(p, ...V(fx + 6, fy - 8, 0).slice(0, 2), 12, G);
}
