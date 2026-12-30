// 용아 — 흑룡의 숨이 소용돌이 창이 되어 꿰뚫고 나간다. 감긴 불 리본이 끝으로 갈수록 조여든다. 오른쪽으로 230
import { seg, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, whirl, swirl, Motes } from "./_lib.js";
export const meta = { name: "Dragon fang thrust", desc: "A drilling whirl of crimson and black fire closes to a point.", tags: ["blackdragon"], size: [310, 190], origin: [25, 95], duration: 0.46, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(8), m = new Motes(g); let t = 0; m.cone("dot", 200, 0, 0, 0.9, 34, 320, 2.8, [N, N, R, N, R, G], 0.38, { delay: 0.05 });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { const h = cb(seg(t, -0.04, 0.1)), e = seg(t, 0.16, 0.44); if (e < 1) { const T = 250 * h;
    whirl(p, T, (v) => 58 * (1 - v) ** 0.72 * Math.min(1, 0.35 + v * 5) * (1 - e * 0.3) + 1.5, { ph: t * 5, from: e * 0.6, to: 1, e: e * 0.8, twist: 1.15, flat: 1 }); } m.draw(p); } };
}
