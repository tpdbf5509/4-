// 용오름 — 땅에서 하늘로 비틀리며 감겨 오르는 흑염의 회오리. 칸 0~2 솟음 · 3~8 도는 되풀이 · 9~ 풀려 흩어짐
import { seg, TAU, Rng } from "../../core/index.js";
import { R, G, N, opts, cb, swirl, whirl, Motes } from "./_lib.js";
export const meta = { name: "Dragon spout", desc: "A twisting spout of black fire climbs to the sky and unravels.", tags: ["blackdragon"], size: [380, 440], origin: [190, 395], duration: 0.8, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(21), m = new Motes(g); let t = 0; for (let i = 0; i < 54; i++) { const y = g.range(0, 350); m.add("dot", g.range(-1, 1) * (20 + y * 0.2), -y, g.range(-190, 190), -g.range(60, 260), 2.8, i % 4 ? R : G, g.range(0.35, 0.7), { g: -60, delay: g.range(0, 0.35) }); }
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const f = Math.floor(t * 20 + 0.01), ph = f / 6, top = Math.min(1, [0.42, 0.78, 0.95][f] ?? 1), e = seg(f, 8, 15.5), rad = (v) => (13 + 128 * v ** 1.5) * (1 + 0.45 * e);
    swirl(p, 118 * top * (1 + 0.2 * e), 14 + 90 * e, ph * TAU / 5, { arms: 5, tw: 0.6, sy: 0.4, e }); whirl(p, 375, rad, { ph, to: top, from: 0.7 * cb(e) * e, e: e * 0.8, twist: 1.5, sway: 24, arms: 4 });  m.draw(p); } };
}
