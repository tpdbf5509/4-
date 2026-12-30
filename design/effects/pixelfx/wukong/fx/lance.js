// 여의신장 — 봉 끝에서 금테 셋이 차례로 앞으로 밀려 나가고 칼날이 부챗살로 뻗는다. 오른쪽을 본다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Lance", desc: "Three gold hoops shoot forward off the staff tip with a fan of blades.", tags: ["wukong"], size: [190, 150], origin: [36, 75], duration: 0.55, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0;
  m.cone("dot", 4, 0, 0, 0.7, 26, 620, 2.6, [A, C], 0.36, { g: 120, drag: 3.4 }); m.cone("leaf", 4, 0, 0, 0.8, 12, 420, 3.6, [G], 0.5); m.cone("petal", 4, 0, 0, 0.9, 6, 330, 4, [P], 0.52);
  const B = [[0, 132, 13], [-0.24, 96, 7], [0.24, 96, 7], [-0.5, 72, 6], [0.5, 72, 6], [-0.82, 46, 5], [0.82, 46, 5], [2.6, 30, 5], [-2.6, 30, 5]];
  const H = [[0.0, 26, 24], [0.05, 62, 34], [0.1, 98, 24]];
  const ring = (p, h) => { const u = seg(t, h[0], h[0] + 0.3); if (u <= 0 || u >= 1) return; const x = h[1] * cb(u * 1.2), r = h[2] * (0.4 + 0.75 * cb(u)); p.shade(x - r * 0.36 - 2, -r - 2, x + r * 0.36 + 2, r + 2, (px, py, q) => { const a = (px - x) / 0.32, d = Math.hypot(a, py), th = 6 * (1 - u) + 1.6, v = (r - d) / th; if (v < 0 || v > 1) return; const g = Math.atan2(py, a) / TAU * 10 + 20; if (Math.abs(g % 1 - 0.5) * 2 > 1.15 - u) return; q.c = v < 0.3 ? A[6] : v < 0.65 ? A[4] : a < 0 ? A[1] : A[2]; q.a = 1; }); };
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { ring(p, H[2]); const u = seg(t, 0, 0.26); if (u < 1) for (const [a, l, w] of B) needle(p, 0, 0, a, 6 + 60 * u * u * (l / 130), l * (0.45 + 0.6 * cb(u * 1.7)), w * (1 - u * u), Math.abs(a) === 0.24 || Math.abs(a) === 0.82 ? C : A, 0.35); ring(p, H[1]); ring(p, H[0]); if (t < 0.06) p.circle(3, 0, 14 - t * 120, WHITE); m.draw(p); } };
}
