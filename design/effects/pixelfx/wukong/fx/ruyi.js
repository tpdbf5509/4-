// 봉 타격 — 여의봉 끝의 금테가 터지며 여덟 칼날과 금박이 튄다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Ruyi hit", desc: "A gold hoop bursts into eight blades, gold leaf and a few petals.", tags: ["wukong"], size: [150, 140], origin: [75, 70], duration: 0.5, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0;
  m.burst("dot", 0, 0, 20, 300, 30, 2.4, [A, C], 0.36, { g: 240 }); m.burst("leaf", 0, 0, 9, 170, 50, 3.4, [G, A], 0.48); m.burst("petal", 0, 0, 4, 120, 40, 3.6, [P], 0.5);
  const B = Array.from({ length: 10 }, (_, i) => ({ a: i / 10 * TAU + 0.16 + R.range(-0.1, 0.1), l: i % 5 === 0 ? 58 : i & 1 ? 26 : 38, w: i % 5 === 0 ? 8 : 5, R: i & 1 ? C : A }));
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const u = seg(t, 0, 0.24); if (u < 1) for (const b of B) needle(p, 0, 0, b.a, 6 + 30 * u * u, b.l * (0.5 + 0.55 * cb(u * 1.6)), b.w * (1 - u * u), b.R, 0.3);
    const v = seg(t, 0.01, 0.3); if (v < 1) hoop(p, 0, 0, 10 + 24 * cb(v), 5 * (1 - v) + 1, 0.9, A, { n: 6, gap: v * 0.85, rot: v * 1.4 });
    if (t < 0.07) { p.circle(0, 0, 13 - t * 90, A[3]); p.circle(0, 0, 10 - t * 80, WHITE); } m.draw(p); } };
}
