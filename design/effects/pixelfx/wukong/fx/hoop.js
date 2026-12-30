// 금고반격 — 머리띠처럼 닫힌 굵은 금고가 번쩍 조이고 여섯 토막으로 깨져 돌며 나간다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Hoop guard", desc: "A heavy studded gold hoop clamps shut, then shatters into spinning arcs.", tags: ["wukong"], size: [170, 170], origin: [85, 85], duration: 0.6, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0, b = 0;
  return { update(dt) { t += dt; m.update(dt); if (!b && t > 0.08) { b = 1; m.burst("dot", 0, 0, 24, 420, 20, 2.6, [A, C], 0.4, { g: 160 }); m.burst("leaf", 0, 0, 12, 280, 30, 3.8, [G], 0.5); m.burst("petal", 0, 0, 5, 200, 30, 4, [P], 0.5); } }, draw(p) {
    const c = seg(t, 0, 0.08), u = seg(t, 0.08, 0.48);
    if (u > 0 && u < 0.6) { const k = u / 0.6; for (let i = 0; i < 12; i++) needle(p, 0, 0, i / 12 * TAU + 0.13, 26 + 34 * k, (i % 3 ? 54 : 80) * (0.7 + 0.3 * k), (i % 3 ? 5 : 9) * (1 - k), i % 3 ? C : A, 0.3); }
    if (u < 1) { const r = u > 0 ? 34 + 34 * cb(u) : 58 - 24 * cb(c), w = u > 0 ? 12 * (1 - u) + 1 : 8 + 4 * c; hoop(p, 0, 0, r, w, 1, A, { n: 6, gap: u > 0 ? 0.12 + u * 0.55 : 0, rot: 0.26 + cb(u) * 1.5, white: u > 0 && u < 0.09 });
      if (u < 0.75) for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU - 0.26 - cb(u) * 1.5, q = r - w / 2; p.circle(Math.cos(a) * q, Math.sin(a) * q, 3.4 * (1 - u), A[1]); p.circle(Math.cos(a) * q, Math.sin(a) * q, 2.2 * (1 - u), P[5]); }
      if (u < 0.5) hoop(p, 0, 0, r * 0.62, 3 * (1 - u * 2), 1, C, { n: 12, gap: 0.45, rot: -u * 3 }); }
    if (u > 0 && u < 0.2) glint(p, 0, 0, 30 * (1 - u * 4), A); m.draw(p); } };
}
