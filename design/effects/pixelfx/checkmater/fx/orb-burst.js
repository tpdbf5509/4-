// 희생의 끝 — 흑백 칸 껍질의 검은 구슬이 오그라들다 금이 가고, 칸째 터져 나간다.
import { Rng, seg, rand, WHITE, TAU } from "../../core/index.js";
import { G, K, I, PALETTE, cb, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Orb burst", desc: "A black orb in a checkered shell shrinks, cracks with gold and blows apart square by square.", tags: ["checkmater"], size: [480, 440], origin: [240, 265], duration: 1.3, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 6 } };
const Y = -46, BOOM = 0.2;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), N = Array.from({ length: 28 }, (_, i) => ({ a: (i / 28) * TAU + R.range(-0.1, 0.1), l: R.range(100, 200), w: R.range(9, 17), C: [K, G, K, I][i % 4] })); let t = 0, b = 0;
  const sphere = (p, r, spin, crack) => p.shade(-r - 2, Y - r - 2, r + 2, Y + r + 2, (x, y, q) => {
    const dx = x / r, dy = (y - Y) / r, d = Math.hypot(dx, dy); if (d > 1) return; q.a = 1;
    if (d > 0.95) return void (q.c = G[4]);
    const z = Math.sqrt(1 - d * d), lon = Math.atan2(dx, z) + spin, lat = Math.asin(dy), i = Math.floor((lon / TAU) * 14 + 28), j = Math.floor((lat / Math.PI) * 7 + 14), fx = ((lon / TAU) * 14 + 28) % 1, fy = ((lat / Math.PI) * 7 + 14) % 1, lit = -dx * 0.5 - dy * 0.7 + z * 0.5;
    if (rand(i, j, 5) < crack) return void (q.c = rand(i, j, 5) < crack * 0.6 ? WHITE : G[5]);
    if (crack > 0 && (fx < 0.12 || fy < 0.12)) return void (q.c = G[4]);
    q.c = (i + j) & 1 ? (lit > 0.6 ? K[3] : lit > 0.1 ? K[1] : K[0]) : lit > 0.75 ? I[6] : lit > 0.4 ? I[4] : lit > 0 ? I[2] : I[1];
  });
  return {
    update(dt) { t += dt; ch.update(dt); if (!b && t >= BOOM) { b = 1; ch.burst("tile", 0, Y, 46, 420, 230, 11, [K, I, K, G], 1.0, { floor: 110 }); ch.burst("stone", 0, Y, 20, 330, 260, 9, [K, I], 0.95, { floor: 90 }); ch.burst("dot", 0, Y, 70, 620, 300, 3, [G, K], 0.6, { floor: 110 }); } },
    drawBack(p) { const u = seg(t, BOOM, BOOM + 0.46); if (t >= BOOM && u < 1) for (const n of N) needle(p, 0, Y, n.a, 20 + 110 * u * u, n.l * (0.35 + 0.7 * cb(u * 1.6)), n.w * (1 - u * u), n.C, 0.6, n.C === K ? K[0] : WHITE); },
    draw(p) {
      if (t < BOOM) { const u = t / BOOM, r = 74 * (1 - 0.5 * u * u) * cb(u * 5 + 0.3); for (let i = 0; i < 12; i++) needle(p, 0, Y, (i / 12) * TAU + u, r + 90 * (1 - u), r + 90 * (1 - u) + 34, 5, i & 1 ? G : K); sphere(p, r, t * 9, u * 0.5); }
      else { const u = seg(t, BOOM, BOOM + 0.5); if (u < 1) { square(p, 0, 46 + Y + 4, 30 + 122 * cb(u), 15 * (1 - u), K, Math.PI / 4); }
        const f = t - BOOM; if (f < 0.07) p.circle(0, Y, 74, (d) => (d < 0.8 ? WHITE : G[5])); else if (f < 0.4) { const k = (f - 0.07) / 0.33; p.ring(0, Y, 74 + 60 * cb(k), 12 * (1 - k) + 1, (v, a) => (Math.floor((a / TAU) * 40 + (v > 0.5 ? 1 : 0) + 80) & 1 ? K[2] : I[5])); const r = 40 * (1 - k * k); if (r > 2) { p.circle(0, Y, r + 3, G[4]); p.circle(0, Y, r, K[0]); } } }
      ch.draw(p);
    },
  };
}
