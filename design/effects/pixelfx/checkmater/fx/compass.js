// 여왕의 여덟 길 — 여덟 방향 칼날이 시계 방향으로 하나씩 돋고 한꺼번에 터진다.
import { Rng, seg, WHITE, TAU } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, checkRing, Chips } from "./_lib.js";
export const meta = { name: "Compass", desc: "Eight blades strike out clockwise along the queen's lines and burst together.", tags: ["checkmater"], size: [480, 380], origin: [240, 210], duration: 1.0, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 3 } };
const Y = -14;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0;
  ch.burst("dot", 0, Y, 50, 470, 150, 3, [G, I], 0.55, { floor: 90 }); ch.burst("petal", 0, Y, 30, 320, 160, 8, [K, I], 0.8, { floor: 90 }); ch.burst("glass", 0, Y, 16, 300, 200, 8, [I, K, G], 0.8, { floor: 90 });
  const blade = (p, i) => {
    const u = seg(t, i * 0.018, i * 0.018 + 0.1), e = seg(t, 0.26 + i * 0.012, 0.52 + i * 0.012); if (u <= 0 || e >= 1) return;
    const a = -Math.PI / 2 + (i * TAU) / 8, c = Math.cos(a), s = Math.sin(a) * SY, L = (i & 1 ? 128 : 198) * cb(u), w = (i & 1 ? 13 : 18) * (1 - e), r0 = L * e * e * 0.9, C = i & 1 ? K : I, l = Math.hypot(c, s), nx = -s / l, ny = c / l, P = (d, q) => [c * d + nx * q, Y + s * d + ny * q];
    p.poly([P(r0, 0), P(r0 + 34, -w - 1.5), P(L, 0), P(r0 + 34, w + 1.5)], G[4]);
    p.poly([P(r0 + 2, 0), P(r0 + 34, -w), P(L - 3, 0)], u < 0.8 ? WHITE : C[6]); p.poly([P(r0 + 2, 0), P(r0 + 34, w), P(L - 3, 0)], u < 0.8 ? WHITE : C[3]); p.line(...P(r0, 0), ...P(L, 0), WHITE);
  };
  return { update(dt) { t += dt; ch.update(dt); },
    drawBack(p) { const u = seg(t, 0, 0.45); if (u < 1) checkRing(p, 0, Y, 40 + 130 * cb(u), 13 * (1 - u) + 2, 32, t * 2); for (const i of [0, 7, 1]) blade(p, i); },
    draw(p) { for (const i of [2, 6, 3, 5, 4]) blade(p, i); const r = 26 * (1 - seg(t, 0, 0.36)); if (r > 2) { p.poly([[0, Y - r * 1.5], [r * 1.5, Y], [0, Y + r], [-r * 1.5, Y]], G[4]); p.poly([[0, Y - r * 1.2], [r * 1.2, Y], [0, Y + r * 0.8], [-r * 1.2, Y]], WHITE); } ch.draw(p); } };
}
