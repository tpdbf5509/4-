// 내려찍기 — 금빛 칼날이 연꽃처럼 벌어져 솟고 낮은 금테가 바닥을 훑는다. 뒤 꽃잎부터 앞 꽃잎까지.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Lotus", desc: "Gold blades open like a lotus out of the ground under a floor hoop.", tags: ["wukong"], size: [230, 190], origin: [115, 140], duration: 0.8, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0;
  m.burst("dot", 0, -6, 24, 260, 300, 2.6, [A, C], 0.55, { sy: 0.4, floor: 24 }); m.burst("stone", 0, -4, 9, 190, 230, 4.4, [K], 0.6, { sy: 0.4, g: 700, floor: 20, drag: 1 }); m.burst("leaf", 0, -10, 12, 170, 210, 3.4, [G], 0.75, { sy: 0.4 }); m.burst("petal", 0, -10, 6, 150, 200, 4, [P], 0.78, { sy: 0.4 });
  const B = []; for (const [n, r, l, w, o0, at] of [[9, 16, 74, 15, 0, 0], [11, 30, 46, 12, 0.3, 0.035]]) for (let i = 0; i < n; i++) { const a = (i + o0) / n * TAU, x = Math.cos(a) * r, y = Math.sin(a) * r * SY; B.push({ x, y, a: Math.atan2(-1.25 + Math.sin(a) * 0.35, Math.cos(a) * (n > 9 ? 1.5 : 0.8)), l: l * R.range(0.85, 1.12), w, at: at + R.range(0, 0.02), R: n > 9 ? C : A }); } B.sort((a, b) => a.y - b.y);
  const fl = (p, half) => { const u = seg(t, 0, 0.42); if (u < 1) { hoop(p, 0, 2, 24 + 82 * cb(u), 8 * (1 - u) + 1, 0.42, A, { n: 14, gap: u * 0.9, rot: u, half }); } };
  return { update(dt) { t += dt; m.update(dt); }, drawBack(p) { fl(p, -1); }, draw(p) {
    for (const b of B) { const u = seg(t, b.at, b.at + 0.1), e = seg(t, b.at + 0.2, b.at + 0.42); if (u <= 0 || e >= 1) continue; needle(p, b.x, b.y, b.a, 2 + b.l * 0.7 * inn(e), b.l * cb(u), b.w * (1 - e * 0.8), b.R, 0.32, t < 0.08 ? WHITE : A[6]); }
    if (t < 0.06) { p.ellipse(0, 0, 34, 14, A[4]); p.ellipse(0, 0, 27, 10, WHITE); } fl(p, 1); m.draw(p); } };
}
