// 붕괴하는 균열 — 허공이 대각선 X 로 찢어져 벌어졌다가 안으로 무너진다.
import { Rng, seg, bolt, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, cb, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Void rift", desc: "The air tears open along two diagonals, yawns black, then caves in.", tags: ["checkmater"], size: [330, 330], origin: [165, 175], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 11 } };
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0, b = 0;
  const L = [[-104, -70, 100, 74], [98, -80, -100, 66]].map((q) => bolt(R, ...q, { jag: 0.2, depth: 4 }));
  ch.burst("glass", 0, 0, 14, 260, 130, 9, [I, K], 0.6); 
  return {
    update(dt) { t += dt; ch.update(dt); if (!b && t > 0.4) { b = 1; ch.burst("glass", 0, 0, 26, 340, 160, 10, [K, I, G], 0.46); ch.burst("dot", 0, 0, 36, 430, 150, 3, [G, I], 0.42); } },
    draw(p) {
      const open = cb(seg(t, 0.02, 0.2)) * (1 - seg(t, 0.32, 0.44) ** 2), W = 17 * open;
      if (W > 0.6) for (const [m, C] of [[4.2, G[1]], [3, WHITE], [1.2, K[5]], [0, K[0]]]) for (const l of L) for (let i = 1; i < l.length; i++) { const f = (k) => W * (1 - Math.abs((k / (l.length - 1)) * 2 - 1)) ** 0.8, w = (f(i) + f(i - 1)) / 2 + m; if (cb(seg(t, 0, 0.09)) * l.length > i) p.beam(...l[i - 1], ...l[i], Math.max(1, w * (m ? 1 : 0.95)), C); }
      const u = seg(t, 0.4, 0.68); if (u > 0 && u < 1) { for (let i = 0; i < 12; i++) needle(p, 0, 0, (i / 12) * 6.283 + 0.26, 10 + 60 * u, (i % 3 ? 74 : 112) * (0.4 + 0.65 * cb(u)), 12 * (1 - u), i & 1 ? K : I); square(p, 0, 0, 10 + 66 * cb(u), 11 * (1 - u), G, Math.PI / 4, 1); if (u < 0.25) p.circle(0, 0, 26, WHITE); }
      ch.draw(p);
    },
  };
}
