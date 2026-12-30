// 흑염 폭발 — 먹빛 불덩이가 진홍으로 타오르며 일렁이고, 바닥에는 불꽃 소용돌이가 퍼진다
import { seg, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, fire, fires, swirl, Motes } from "./_lib.js";
export const meta = { name: "Black flame burst", desc: "A billowing mass of black fire over a spinning flame whorl.", tags: ["blackdragon"], size: [400, 400], origin: [200, 305], duration: 0.85, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(11), m = new Motes(g); let t = 0; m.burst("dot", 0, -20, 54, 420, 340, 3, [N, N, R, N, R, G], 0.8, { sy: 0.45, floor: 40, g: 180 });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const u = cb(seg(t, -0.04, 0.34)), s = seg(t, 0.24, 0.66), up = cb(seg(t, -0.05, 0.16)), e = seg(t, 0.26, 0.82); if (s < 1) swirl(p, 178 * u, 150 * s, 0.4 + 2.6 * u, { arms: 6, tw: 0.7, sy: 0.42, e: s });
    fires(p, [...[-1, 1].map((i) => [62, 128, t * 1.1 + 2, up, Math.min(1, e * 1.15), { seed: 6 + i, x: i * 62, y: 2, lean: i * 0.5, tail: 4 }]), [88, 225, t, up, e, { seed: 2, y: 8, tail: 6 }]]); fire(p, 40, 78, t * 1.2, up, Math.min(1, e * 1.4), { seed: 9, crim: 1, y: 12, tail: 5 }); m.draw(p); } };
}
