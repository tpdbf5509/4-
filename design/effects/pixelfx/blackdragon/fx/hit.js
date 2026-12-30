// 베인 자국 — 비스듬한 흰 칼금 하나와 양쪽으로 튀는 진홍 · 먹 · 금빛 불티
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, I, opts, cb, needle, Motes } from "./_lib.js";
export const meta = { name: "Cut hit", desc: "A white gash bursting with crimson, ink and gold sparks.", tags: ["blackdragon"], size: [190, 150], origin: [95, 75], duration: 0.36, loop: false, fps: 30, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(5), m = new Motes(g); let t = 0; for (const s of [-1, 1]) { m.cone("dot", 0, 0, s > 0 ? -0.35 : Math.PI - 0.35, 0.4, 14, 440, 2.6, [R, R, G], 0.32, { delay: 0 }); m.cone("stone", 0, 0, s > 0 ? -0.35 : Math.PI - 0.35, 0.6, 5, 240, 4, [N], 0.34, { delay: 0 }); }
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { const u = seg(t, 0, 0.22), w = 1 - u; if (u < 1) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.5; needle(p, 0, 0, a, 10 + 22 * u, (i % 3 ? 32 : 50) * (0.6 + 0.5 * cb(u * 1.5)), 8 * w, i % 2 ? R : N, 0.3, R[5]); } for (const a of [-0.35, Math.PI - 0.35]) needle(p, 0, 0, a, 0, 86 * (0.55 + 0.45 * cb(u * 2)), 15 * w, R, 0.05, WHITE); } if (t < 0.05) p.circle(0, 0, 11, WHITE); m.draw(p); } };
}
