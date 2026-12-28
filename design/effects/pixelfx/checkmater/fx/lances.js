// 창 숲 — 바닥 칸이 깨지며 금날 창이 부챗살로 솟는다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, tile, Chips } from "./_lib.js";
export const meta = { name: "Lances", desc: "Gold-tipped black lances fan out of a broken chess square.", tags: ["checkmater"], size: [260, 280], origin: [130, 210], duration: 1.1, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 4 } };
function lance(p, x, y, a, len, w, white) {
  const c = Math.cos(a), s = Math.sin(a), P = (d, o) => [x + c * d - s * o, y + s * d + c * o], h = Math.min(26, len * 0.4), b = len - h;
  if (len < 6) return;
  p.poly([P(0, -w), P(b, -w * 0.6), P(b, w * 0.6), P(0, w)], white ? WHITE : K[2]); p.line(...P(0, -w), ...P(b, -w * 0.6), K[5]); p.line(...P(0, w), ...P(b, w * 0.6), K[0]); p.line(...P(0, 0), ...P(b, 0), K[3]);
  p.poly([P(b - 3, -w * 1.7), P(len, 0), P(b - 3, w * 1.7), P(b + 2, 0)], white ? WHITE : G[4]); p.line(...P(b, 0), ...P(len, 0), WHITE); p.line(...P(b - 3, w * 1.7), ...P(len, 0), G[1]);
}
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0;
  const L = [-2.75, -2.35, -1.95, -1.62, -1.25, -0.85, -0.42].map((a, i) => ({ a, x: Math.cos(a) * 18, y: (i % 3) * 5 - 4, l: [70, 100, 128, 146, 118, 104, 66][i] * R.range(0.9, 1.08), at: Math.abs(i - 3) * 0.035, w: i % 2 ? 4 : 5 }));
  L.sort((a, b) => a.y - b.y); ch.burst("tile", 0, -4, 16, 150, 260, 7, [K, I], 0.8); ch.burst("dot", 0, -8, 26, 220, 330, 3, [G], 0.55);
  return {
    update(dt) { t += dt; ch.update(dt); },
    drawBack(p) { const u = seg(t, 0, 0.1), e = seg(t, 0.75, 1); if (e < 1) for (const [i, j] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [0, 1]]) tile(p, i * 24 * (0.7 + 0.5 * u), j * 24 * SY * (0.7 + 0.5 * u), 22 * (1 - e), (3 + ((i * 5 + j * 3 + 9) % 4) * 3) * u, (i + j) & 1, 5, { cut: 1 }); },
    draw(p) { for (const q of L) { const u = seg(t, q.at, q.at + 0.12), e = seg(t, 0.6 + q.at, 0.86 + q.at); if (u > 0 && e < 1) lance(p, q.x, q.y, q.a, q.l * (cb(u) * 1.04 - e * e), q.w, u < 0.7); } ch.draw(p); },
  };
}
