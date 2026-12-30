// 흑염 대폭발 — 하늘로 부풀어 오르는 거대한 먹불. 큰 마무리의 사람 뒤에 깔린다. 절반 크기로 찍어 게임이 두 배로 그린다
import { seg, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, fire, fires, swirl, Motes } from "./_lib.js";
export const meta = { name: "Black inferno", desc: "A towering, rolling wall of black fire with crimson rims.", tags: ["blackdragon"], size: [390, 330], origin: [195, 265], duration: 1, loop: false, fps: 18, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(41), m = new Motes(g); let t = 0; m.burst("dot", 0, -30, 110, 280, 280, 2, [N, N, R, N, R, G], 1, { sy: 0.6, floor: 30, g: 80 });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const u = cb(seg(t, -0.04, 0.45)), s = seg(t, 0.3, 0.8), up = cb(seg(t, -0.05, 0.24)), e = seg(t, 0.4, 0.98); if (s < 1) swirl(p, 162 * u, 140 * s, 0.2 + 2.2 * u, { arms: 7, tw: 0.75, sy: 0.38, e: s });
    fires(p, [[-108, 36, 88, 0.12], [108, 38, 95, 0.1], [-61, 44, 150, 0.05], [59, 46, 142, 0.06], [0, 64, 220, 0]].map(([x, W, H, q]) => [W, H, t * 0.9 + q * 20, cb(seg(t, q - 0.05, q + 0.2)), Math.min(1, e * (1 + q * 2)), { seed: 4 + q * 50, x, y: 4 - Math.abs(x) * 0.05, lean: x / 210, tail: 6 }])); fire(p, 39, 60, t, up, Math.min(1, e * 1.4), { seed: 8, crim: 1, y: 6, tail: 6 }); m.draw(p); } };
}
