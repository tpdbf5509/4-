// 묵뢰 — 검은 번개 줄기가 내리꽂히고 바닥에서 붉은 가지가 뻗는다
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, nz, swirl, Motes, jag } from "./_lib.js";
export const meta = { name: "Ink thunder", desc: "Black-cored crimson lightning slams down and forks along the floor.", tags: ["blackdragon"], size: [380, 400], origin: [190, 335], duration: 0.6, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(17), m = new Motes(g); let t = 0; m.burst("dot", 0, -6, 44, 480, 260, 3, [N, N, R, N, R, G], 0.5, { sy: 0.45, floor: 40 }); m.burst("stone", 0, -4, 14, 280, 260, 5.5, [N], 0.55, { sy: 0.45, floor: 36 });
  const F = Array.from({ length: 10 }, (_, i) => jag(g, i / 10 * TAU + g.range(-0.2, 0.2), g.range(100, 172), 7, 0.75));
  const wire = (p, P, w, k) => { const C = [[N[0], 6], [N[2], 4], [R[3], 1.9], [R[5], 0.8]]; for (const [c, r] of C) for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [d, e] = P[i + 1], n = Math.ceil(Math.hypot(d - a, e - b) / 1.2), th = r * w * (1 - 0.6 * i / P.length) * k; if (th < 0.4) continue; for (let j = 0; j <= n; j++) p.circle(a + (d - a) * j / n, b + (e - b) * j / n, th, c); } };
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { const f = Math.floor(t * 20), k = 1 - seg(t, 0.22, 0.56); if (k > 0) {
    for (const q of F) wire(p, q.map(([x, y]) => [x * cb(seg(t, 0, 0.1)), y * 0.62 * cb(seg(t, 0, 0.1))]), 1.15, k);
    if (t < 0.34) for (const [s, w] of [[0, 2.9], [1, 1.5], [2, 1.2]]) wire(p, Array.from({ length: 12 }, (_, i) => [i === 11 ? 0 : (nz(i + f * 5, s) - 0.5) * (s ? 130 : 58) * (1 - i / 14), -325 + i * 29.5]), w, 1 - seg(t, 0.14, 0.34));
    swirl(p, 92 * cb(seg(t, -0.05, 0.16)), 10 + 80 * seg(t, 0.12, 0.4), 0.5 + t * 9, { arms: 6, tw: 0.6, sy: 0.6, e: seg(t, 0.1, 0.4) }); } m.draw(p); } };
}
