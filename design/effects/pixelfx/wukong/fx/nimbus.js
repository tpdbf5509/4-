// 근두운(반복) — 구름 아래로 금빛 상운이 말려 나오고 금실 바람이 뒤로 흐른다. 오른쪽으로 난다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Nimbus", desc: "Cloud scrolls roll out under a flying cloud with gold wind threads.", tags: ["wukong"], size: [150, 70], origin: [88, 34], duration: 0.6, loop: true, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function draw(p, t, o) {
  const A = ramp(o), ph = t / meta.duration;
  for (let i = 0; i < 6; i++) { const y = -10 + i * 6, q = (ph + i * 0.37) % 1, x1 = 34 - q * 70, l = 20 + (i * 13) % 24; p.line(x1 - l, y, x1, y, (u) => A[u > 0.7 ? 6 : u > 0.35 ? 4 : 2]); if (i & 1) p.line(x1 - l + 5, y + 1, x1 - 3, y + 1, A[3]); }
  for (let i = 0; i < 6; i++) { const q = (ph + i / 6) % 1, x = 42 - q * 108, s = 12 * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.05)); curl(p, x, 7 + Math.sin(q * 5 + i) * 3 + (i & 1 ? 5 : 0), s, -1, i % 3 === 0 ? A : W, { rot: q * 5, th: 1.7 }); }
  for (let i = 0; i < 8; i++) { const q = (ph + i / 8) % 1, x = 20 - q * 98, y = ((i * 19) % 34) - 10 + q * 8; if (q < 0.92) p.rect(Math.round(x), Math.round(y), 2, 2, i % 3 ? A[5] : P[4]); }
}
