// 칸 파도 — 네모난 충격선이 퍼지며 체스 칸이 안쪽부터 차례로 솟았다 깨진다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, tile, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Tile quake", desc: "A square shockwave lifts a chessboard out of the floor, ring by ring, and breaks it.", tags: ["checkmater"], size: [350, 310], origin: [175, 195], duration: 1.1, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 3, n: 4 } };
const S = 24;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), L = [];
  for (let j = -o.n; j <= o.n; j++) for (let i = -o.n; i <= o.n; i++) { const d = Math.max(Math.abs(i), Math.abs(j)), q = R.range(0, 1); if (d < o.n || q > 0.45) L.push({ i, j, d, q, at: 0.03 + d * 0.055 + q * 0.03, up: 26 - d * 4 + q * 12, popped: 0 }); }
  ch.burst("tile", 0, -4, 16, 190, 300, 7, [K, I, G], 0.9); ch.burst("dot", 0, -4, 40, 320, 330, 3, [G], 0.6);
  let t = 0;
  return {
    update(dt) { t += dt; ch.update(dt); for (const c of L) if (!c.popped && t > c.at + 0.2) { c.popped = 1; if (c.q > 0.35) ch.burst(c.q > 0.7 ? "tile" : "stone", c.i * S, c.j * S * SY - c.up * 0.6, 2, 70, 130, 6, [(c.i + c.j) & 1 ? K : I], 0.55); } },
    drawBack(p) {
      for (const c of L) {
        const u = (t - c.at) / 0.36; if (u < 0 || u > 1) continue;
        const z = Math.sin(Math.min(1, u * 1.25) * Math.PI) * c.up, s = S * (u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1);
        tile(p, c.i * S, c.j * S * SY, s - 2, z, (c.i + c.j) & 1, 4 + z * 0.35, { white: u < 0.12, rim: u < 0.4 ? G[5] : undefined, cut: u > 0.3 });
      }
    },
    draw(p) {
      const u = seg(t, 0, 0.36); if (u < 1) square(p, 0, 0, 10 + 122 * cb(u), 9 * (1 - u), G);
      const v = seg(t, 0.07, 0.4); if (v > 0 && v < 1) square(p, 0, 0, 4 + 88 * cb(v), 5 * (1 - v), K);
      if (t < 0.2) for (let i = 0; i < 8; i++) needle(p, 0, -6, -Math.PI / 2 + (i - 3.5) * 0.36, 6 + t * 160, (i & 1 ? 62 : 104) * (0.6 + t * 3) , 8 * (1 - t / 0.2), G);
      if (t < 0.07) p.poly([[0, -34], [30, -6], [0, 16], [-30, -6]], WHITE);
      ch.draw(p);
    },
  };
}
