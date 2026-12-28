// 희생의 끝 — 한 점으로 오그라든 구슬이 칸째 터져 나간다. 오그라드는 모습은 게임이 그린다.
import { Rng, seg, WHITE, TAU } from "../../core/index.js";
import { G, K, I, PALETTE, cb, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Orb burst", desc: "A tiny black orb blows apart square by square.", tags: ["checkmater"], size: [480, 440], origin: [240, 265], duration: 1.3, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 6 } };
const Y = -46, BOOM = 0;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), N = Array.from({ length: 28 }, (_, i) => ({ a: (i / 28) * TAU + R.range(-0.1, 0.1), l: R.range(100, 200), w: R.range(9, 17), C: [K, G, K, I][i % 4] })); let t = 0, b = 0;
  return {
    update(dt) { t += dt; ch.update(dt); if (!b && t >= BOOM) { b = 1; ch.burst("tile", 0, Y, 46, 420, 230, 11, [K, I, K, G], 1.0, { floor: 110 }); ch.burst("stone", 0, Y, 20, 330, 260, 9, [K, I], 0.95, { floor: 90 }); ch.burst("dot", 0, Y, 70, 620, 300, 3, [G, K], 0.6, { floor: 110 }); } },
    drawBack(p) { const u = seg(t, BOOM, BOOM + 0.46); if (t >= BOOM && u < 1) for (const n of N) needle(p, 0, Y, n.a, 20 + 110 * u * u, n.l * (0.35 + 0.7 * cb(u * 1.6)), n.w * (1 - u * u), n.C, 0.6, n.C === K ? K[0] : WHITE); },
    draw(p) {
      if (t >= BOOM) { const u = seg(t, BOOM, BOOM + 0.5); if (u < 1) { square(p, 0, 46 + Y + 4, 30 + 122 * cb(u), 15 * (1 - u), K, Math.PI / 4); }
        const f = t - BOOM; if (f < 0.4) { const k = f / 0.4; p.ring(0, Y, 34 + 90 * cb(k), 12 * (1 - k) + 1, (v, a) => (Math.floor((a / TAU) * 40 + (v > 0.5 ? 1 : 0) + 80) & 1 ? K[2] : I[5])); const r = 30 * (1 - k * k); if (r > 2) { p.circle(0, Y, r + 3, G[4]); p.circle(0, Y, r, K[0]); } } }
      ch.draw(p);
    },
  };
}
