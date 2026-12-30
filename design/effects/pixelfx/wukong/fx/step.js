// 축지 — 땅을 접어 사라진 자리. 가로로 갈라진 금빛 틈이 닫히고 양 끝에 상운이 말린다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Step", desc: "A horizontal gold slit snaps shut between two curling cloud scrolls.", tags: ["wukong"], size: [150, 100], origin: [75, 66], duration: 0.45, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0; for (const s of [-1, 1]) { m.cone("dot", 0, -20, s > 0 ? 0 : Math.PI, 0.25, 9, 380, 2, [A, C], 0.32, { g: 20 }); m.cone("leaf", 0, -16, s > 0 ? -0.4 : Math.PI + 0.4, 0.5, 4, 210, 3.2, [G], 0.42); }
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { const u = seg(t, 0, 0.2); if (u < 1) for (const a of [0, Math.PI]) { needle(p, 0, -20, a, 0, 66 * cb(u * 2 + 0.3), 13 * (1 - u), A, 0.1); needle(p, 0, -20, a - 0.35, 0, 34 * cb(u * 2 + 0.3), 6 * (1 - u), C, 0.2); needle(p, 0, -20, a + 0.35, 0, 34 * cb(u * 2 + 0.3), 6 * (1 - u), C, 0.2); }
    const v = seg(t, 0.03, 0.4); if (v < 1 && t > 0.03) for (const s of [-1, 1]) for (const [d, y, z] of [[24, -4, 12], [44, 1, 8], [12, 3, 8]]) curl(p, s * d * (0.6 + 0.6 * cb(v)), y - 4 * v, z * (v < 0.4 ? 0.6 + v : 1 - (v - 0.4) / 0.6), s, W, { rot: v * 3, open: 1 - v * 0.4, th: 1.8 }); m.draw(p); } };
}
