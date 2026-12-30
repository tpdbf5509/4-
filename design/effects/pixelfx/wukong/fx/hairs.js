// 신외신법 — 뽑아 분 털이 금실로 휘날리며 한 점에 감겼다가 상운과 함께 펑 터진다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Hairs", desc: "Plucked golden hairs whirl inward, wind into a knot and pop into scrolls.", tags: ["wukong"], size: [130, 130], origin: [65, 96], duration: 0.65, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0, b = 0; const L = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU, r: R.range(38, 60), k: R.range(0.8, 1.5), d: R.range(0, 0.04) }));
  return { update(dt) { t += dt; m.update(dt); if (!b && t > 0.17) { b = 1; m.burst("dot", 0, -30, 14, 240, 40, 2.2, [A], 0.36); m.burst("leaf", 0, -30, 12, 190, 50, 3.4, [G], 0.46); } }, draw(p) {
    const u = seg(t, 0, 0.18); if (u < 1) for (const q of L) { const pts = []; for (let i = 0; i <= 10; i++) { const v = clamp(cb(u) - i * 0.045), r = q.r * (1 - v), a = q.a + v * 3.2 * q.k; pts.push([Math.cos(a) * r, -30 + Math.sin(a) * r * 0.9]); } for (let i = 0; i < 10; i++) p.line(...pts[i], ...pts[i + 1], A[i < 2 ? 6 : i < 5 ? 5 : i < 8 ? 3 : 2]); }
    const v = seg(t, 0.17, 0.6); if (t > 0.17 && v < 1) { hoop(p, 0, -30, 12 + 34 * cb(v), 5 * (1 - v) + 0.8, 0.9, A, { n: 9, gap: 0.2 + v * 0.6, rot: v * 2 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, d = 12 + 26 * cb(v); curl(p, Math.cos(a) * d, -26 + Math.sin(a) * d * 0.8 - v * 8, 14 * (v < 0.25 ? 0.6 + v * 1.6 : 1 - (v - 0.25) / 0.75), Math.cos(a) > 0 ? 1 : -1, W, { rot: v * 2, open: 1 - v * 0.4, th: 2 }); } if (v < 0.15) glint(p, 0, -30, 26, A); } m.draw(p); } };
}
