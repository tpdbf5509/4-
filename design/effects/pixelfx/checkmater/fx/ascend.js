// 승격 — 칸 넷이 계단처럼 돌며 올라가 왕관으로 맺히고 터진다.
import { Rng, seg, WHITE, TAU } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, tile, square, needle, crown, Chips } from "./_lib.js";
export const meta = { name: "Ascend", desc: "Tiles spiral up a shaft of light and forge a crown that bursts.", tags: ["checkmater"], size: [240, 340], origin: [120, 240], duration: 1.1, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 2 } };
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0, hit = 0;
  return {
    update(dt) { t += dt; ch.update(dt); if (t < 0.55 && R.chance(0.45)) ch.add("dot", R.range(-24, 24), R.range(-12, 6), 0, -R.range(120, 330), 3, R.chance(0.7) ? G : I, 0.35, { g: 0, drag: 0 });
      if (!hit && t > 0.5) { hit = 1; ch.burst("tile", 0, -126, 14, 130, 90, 5, [G, I, K], 0.55); ch.burst("dot", 0, -126, 30, 210, 120, 3, [G], 0.5); } },
    drawBack(p) {
      const u = seg(t, 0, 0.12), e = seg(t, 0.5, 0.8), w = 21 * cb(u) * (1 - e);
      if (w > 1) for (const [k, c] of [[1, G[2]], [0.8, G[3]], [0.5, G[5]], [0.24, WHITE]]) p.rect(-w * k, -128, w * k * 2, 128, c);
      if (w > 1) for (let i = 0; i < 9; i++) { const y = ((i * 17 + t * 240) % 150); if (y < 124) p.rect(-w * (0.7 + 0.3 * ((i * 7) % 3) / 2), -y, w * 0.34, 3, i & 1 ? WHITE : G[1]); }
    },
    draw(p) {
      for (let i = 0; i < 8; i++) { const q = seg(t, i * 0.04, i * 0.04 + 0.4); if (q <= 0 || q >= 1) continue; const a = i * 0.785 + q * 5.6, r = 34 * (1 - q * 0.6); tile(p, Math.cos(a) * r, Math.sin(a) * r * SY, 15 * (1 - q * 0.45), 8 + 112 * q, i & 1, 4, { rim: G[4] }); }
      const s = seg(t, 0, 0.34); if (s < 1) square(p, 0, 0, 12 + 46 * cb(s), 6 * (1 - s), G, t * 3);
      const c = seg(t, 0.32, 0.46), e = seg(t, 0.62, 0.95);
      if (c > 0 && e < 1) crown(p, 0, -116 - 10 * cb(c), 46 * cb(c) * (1 - e * e), 34 * cb(c) * (1 - e * e), G, t > 0.44 && t < 0.52);
      const f = seg(t, 0.48, 0.76); if (f > 0 && f < 1) { for (let i = 0; i < 12; i++) needle(p, 0, -132, (i / 12) * TAU, 18 + 34 * f, (i % 3 ? 40 : 60) * (0.6 + 0.5 * f), 5 * (1 - f), G); }
      ch.draw(p);
    },
  };
}
