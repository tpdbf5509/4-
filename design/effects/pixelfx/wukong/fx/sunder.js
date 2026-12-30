// 갈라지는 하늘 — 큰 봉이 떨어진 줄을 따라 양옆으로 눕는 금빛 칼날이 치솟는다(한 토막).
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Sunder", desc: "A segment of gold blades sprays up and out to both sides of a split.", tags: ["wukong"], size: [170, 180], origin: [85, 140], duration: 0.8, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0; m.burst("dot", 0, -8, 18, 230, 380, 2.6, [A, C], 0.6, { sy: 0.4, floor: 22 }); m.burst("stone", 0, -4, 8, 160, 290, 5, [K], 0.7, { sy: 0.4, g: 760, floor: 20, drag: 1 }); m.burst("leaf", 0, -20, 9, 160, 280, 3.8, [G], 0.8, { sy: 0.4 }); m.burst("petal", 0, -20, 3, 140, 260, 4, [P], 0.8, { sy: 0.4 });
  const B = Array.from({ length: 11 }, (_, i) => { const s = i / 10 * 2 - 1; return { x: s * 30, y: ((i * 7) % 5) * 3 - 6, a: -Math.PI / 2 + s * 0.75, l: (118 - 62 * Math.abs(s)) * R.range(0.8, 1.1), w: 17 - 6 * Math.abs(s), d: Math.abs(s) * 0.05, R: i & 1 ? C : A }; }).sort((a, b) => a.y - b.y);
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { for (const b of B) { const u = seg(t, b.d, b.d + 0.09), e = seg(t, 0.18 + b.d, 0.46 + b.d); if (u > 0 && e < 1) needle(p, b.x, b.y, b.a, 2 + b.l * 0.75 * inn(e), b.l * cb(u), b.w * (1 - e * 0.8), b.R, 0.28, t < 0.08 ? WHITE : A[6]); } const v = seg(t, 0, 0.35); if (v < 1) hoop(p, 0, 2, 20 + 48 * cb(v), 7 * (1 - v) + 1, 0.42, A, { n: 9, gap: v * 0.9, rot: v }); m.draw(p); } };
}
