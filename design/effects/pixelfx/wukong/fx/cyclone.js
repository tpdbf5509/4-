// 회천(반복) — 봉 바람이 금실 나선으로 몸을 감아 오르고 상운 말이와 꽃잎이 함께 돈다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Cyclone", desc: "Gold threads coil upward around a body, carrying cloud scrolls and petals.", tags: ["wukong"], size: [210, 176], origin: [105, 124], duration: 0.6, loop: true, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function draw(p, t, o) {
  const A = ramp(o), ph = t / meta.duration, Q = [];
  const at = (a, r, z) => [Math.cos(a) * r, Math.sin(a) * r * 0.42 - z];
  for (let i = 0; i < 5; i++) { const r = [86, 74, 64, 56, 50][i], z = i * 19, a0 = ph * TAU + i * 2.1; for (const s of [0, Math.PI]) { const N = 46; for (let k = 0; k < N; k++) { const u = k / N, a = a0 + s - u * 2.1, [x, y] = at(a, r + 4 * Math.sin(u * 6), z - u * 8); Q.push([y + z, x, y, u, i]); } } }
  Q.sort((a, b) => b[3] - a[3]); for (const [, x, y, u, i] of Q) p.circle(x, y, (i & 1 ? 2 : 2.6) * (1 - u) + 0.6, (i & 1 ? C : A)[u < 0.12 ? 6 : u < 0.35 ? 5 : u < 0.65 ? 3 : 2]);
  for (let i = 0; i < 4; i++) { const a = ph * TAU + i * TAU / 4 + 0.6, [x, y] = at(a, 82 - i * 8, 6 + i * 20); curl(p, x, y, 9 - i, Math.sin(a) > 0 ? -1 : 1, W, { rot: ph * TAU * (i & 1 ? 1 : -1), th: 1.6 }); }
  for (let i = 0; i < 14; i++) { const a = ph * TAU + i * 2.4, [x, y] = at(a, 60 + (i * 17) % 34, ((i * 23 + ph * 92) % 92)); if (i % 3) p.rect(Math.round(x), Math.round(y), 2, 2, i & 1 ? A[6] : A[4]); else { p.ellipse(x, y, 3.4, 2.1, P[1]); p.ellipse(x, y, 2.5, 1.3, P[5]); } }
}
