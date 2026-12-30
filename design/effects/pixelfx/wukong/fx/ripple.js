// 땅을 도는 충격 고리(바닥) — 불꽃 혀가 달린 금빛 고리가 퍼지고 안쪽에 진홍 고리가 뒤따른다.
import { seg, TAU } from "../../core/index.js";
import { G, C, ramp, opts, cb, needle, hoop } from "./_lib.js";
export const meta = { name: "Ripple", desc: "A flat flaming shock ring races outward over the ground.", tags: ["wukong"], size: [440, 300], origin: [220, 150], duration: 0.6, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const A = ramp(o), B = o.crim ? G : C, S = 0.64;
  for (const [d, m, R, w, n] of [[0.07, 0.72, B, 13, 22], [0, 1, A, 17, 30]]) { const u = seg(t, d, d + 0.5); if (u <= 0 || u >= 1) continue; const r = 30 + 168 * m * cb(u), k = 1 - u;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + u * 0.8, l = (46 + 14 * Math.sin(i * 2.7 + t * 24)) * (0.4 + 0.6 * k); needle(p, Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97 * S, Math.atan2(Math.sin(a + 0.5) * S, Math.cos(a + 0.5)), 0, l * (0.75 + 0.25 * Math.abs(Math.cos(a))), 21 * k + 2, i % 3 ? R : B, 0.3, R[6]); }
    hoop(p, 0, 0, r, w * 1.3 * k + 1.5, S, R, { n: 20, gap: 0.04 + u * 0.75, rot: u * 1.2 }); }
}
