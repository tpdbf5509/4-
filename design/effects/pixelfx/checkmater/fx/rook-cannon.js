// 디스커버드 어택 — 성탑 포문이 열리며 네모난 불꽃이 앞(오른쪽)으로 뿜어 나온다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, cb, needle, Chips } from "./_lib.js";
export const meta = { name: "Rook cannon", desc: "A crenellated muzzle flash: square petals of fire, a long white tongue and thrown squares.", tags: ["checkmater"], size: [390, 290], origin: [90, 150], duration: 0.6, loop: false, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 4 } };
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0;
  for (let i = 0; i < 46; i++) { const a = R.range(-0.5, 0.5); ch.add(i % 3 ? "dot" : "tile", 14, 0, Math.cos(a) * R.range(140, 640), Math.sin(a) * R.range(140, 520), i % 3 ? 3 : R.range(5, 10), [G, K, I][i % 3 ? 0 : i % 2 + 1], R.range(0.25, 0.55), { g: 160, drag: 2.2 }); }
  return { update(dt) { t += dt; ch.update(dt); }, draw(p) {
    const u = seg(t, 0, 0.3);
    if (u < 1) {
      for (const [a, l, w, C] of [[-0.62, 104, 15, K], [0.58, 112, 15, K], [-0.36, 150, 17, G], [0.33, 142, 17, G], [-0.13, 196, 19, I], [0.12, 188, 19, I], [-1.5, 70, 11, G], [1.5, 74, 11, G]]) needle(p, 0, 0, a, 4 + 90 * u * u, l * (0.45 + 0.6 * cb(u * 1.5)), w * (1 - u), C);
      needle(p, 0, 0, 0, 60 * u * u, 252 * (0.5 + 0.5 * cb(u * 2)), 44 * (1 - u), G, 0.2);
      const n = 26 * (1 - u); for (let i = 0; i < 5; i++) { const x = 20 + i * 26 + 60 * u, s = Math.max(0, n * (1 - i * 0.13)); if (s > 3) for (const d of [-1, 1]) { p.rect(x - s / 2, d * (s * 0.95) - s / 2, s, s, G[1]); p.rect(x - s / 2 + 1, d * (s * 0.95) - s / 2 + 1, s - 2, s - 2, t < 0.06 ? WHITE : i & 1 ? K[2] : G[4]); } }
    }
    ch.draw(p);
  } };
}
