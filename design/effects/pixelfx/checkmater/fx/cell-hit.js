// 기물 타격 — 마름모 칸 넷이 꽃처럼 번쩍 벌어지고 칸 조각이 튄다. 앞(오른쪽)으로 조금 더 길다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, cb, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Cell hit", desc: "Four lozenge squares snap open like a flower and throw checkered chips.", tags: ["checkmater"], size: [230, 240], origin: [106, 138], duration: 0.6, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 5 } };
function petals(p, x, y, r0, r, w, C) { for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, s = Math.sin(a), q = Math.cos(a), m = (r0 + r) / 2, P = (d, o) => [x + q * d - s * o, y + s * d + q * o]; p.poly([P(r0 - 2, 0), P(m, -w - 2), P(r + 3, 0), P(m, w + 2)], G[1]); p.poly([P(r0, 0), P(m, -w), P(r, 0)], C ?? (i & 1 ? K[4] : I[6])); p.poly([P(r0, 0), P(m, w), P(r, 0)], C ?? (i & 1 ? K[2] : I[4])); } }
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R);
  ch.burst("tile", 0, -14, 12, 190, 170, 6, [K, I, G], 0.5, { floor: 40 }); ch.burst("dot", 0, -14, 26, 330, 160, 3, [G], 0.4, { floor: 60 });
  let t = 0;
  return {
    update(dt) { t += dt; ch.update(dt); },
    draw(p) {
      const u = seg(t, 0, 0.26), y = -14;
      if (u < 1) for (const [a, l, w] of [[-0.18, 84, 9], [0.5, 46, 5], [-0.95, 56, 6], [2.5, 40, 5], [-2.3, 52, 6], [3.3, 48, 6], [1.5, 44, 5], [-1.6, 62, 6]]) needle(p, 0, y, a, 8 + 40 * u, l * (0.55 + 0.55 * cb(u)), w * (1 - u), a < -2 || a > 2 ? K : G);
      if (u < 0.75) { petals(p, 0, y, 3 + 22 * cb(u), 26 + 26 * cb(u), 11 * (1 - u * u), u < 0.25 ? WHITE : undefined); }
      if (u < 1) square(p, 0, y, 8 + 34 * cb(u), 4 * (1 - u), G, Math.PI / 4, 1);
      ch.draw(p);
    },
  };
}
