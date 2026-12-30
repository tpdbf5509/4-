// 흑염 대폭발 — 하늘로 부풀어 오르는 거대한 먹불. 큰 마무리의 사람 뒤에 깔린다
import { seg, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, fire, swirl, Motes } from "./_lib.js";
export const meta = { name: "Black inferno", desc: "A towering, rolling wall of black fire with crimson rims.", tags: ["blackdragon"], size: [780, 660], origin: [390, 530], duration: 1, loop: false, fps: 18, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(41), m = new Motes(g); let t = 0; m.burst("dot", 0, -60, 110, 560, 560, 3.6, [N, N, R, N, R, G], 1, { sy: 0.6, floor: 60, g: 160 });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const u = cb(seg(t, -0.04, 0.45)), s = seg(t, 0.3, 0.8), up = cb(seg(t, -0.05, 0.24)), e = seg(t, 0.4, 0.98); if (s < 1) swirl(p, 325 * u, 280 * s, 0.2 + 2.2 * u, { arms: 7, tw: 0.75, sy: 0.38, e: s });
for (const [x, W, H, q] of [[-215, 58, 175, 0.12], [215, 62, 190, 0.1], [-122, 76, 300, 0.05], [118, 80, 285, 0.06], [0, 118, 440, 0]]) fire(p, W, H, t * 0.9 + q * 20, cb(seg(t, q - 0.05, q + 0.2)), Math.min(1, e * (1 + q * 2)), { seed: 4 + q * 50, x, y: 8 - Math.abs(x) * 0.05, lean: x / 420, tail: 6 }); fire(p, 78, 120, t, up, Math.min(1, e * 1.4), { seed: 8, crim: 1, y: 12, tail: 6 }); m.draw(p); } };
}
