// 체크메이트 — 떨어진 킹 아래로 판이 통째로 물결치며 뒤집히고, 킹의 십자 빛이 하늘을 가른다.
import { Rng, seg, rand, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, tile, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Mate fall", desc: "The whole board heaves in a wave under a colossal impact while a cross of light splits the sky.", tags: ["checkmater"], size: [540, 510], origin: [270, 320], duration: 1.6, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 12 } };
const S = 30;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), L = []; let t = 0;
  for (let j = -4; j < 4; j++) for (let i = -4; i < 4; i++) { const x = (i + 0.5) * S, y = (j + 0.5) * S, d = Math.hypot(x, y); L.push({ x, y, c: (i + j) & 1, at: d * 0.0021, up: 78 - d * 0.36, r: rand(i, j, 4) }); }
  ch.burst("dot", 0, -10, 90, 640, 560, 3, [G, I], 0.8, { floor: 120 }); ch.burst("tile", 0, -10, 34, 430, 480, 12, [K, I, G], 1.2); ch.burst("stone", 0, -10, 26, 380, 420, 10, [K, I], 1.1);
  return {
    update(dt) { t += dt; ch.update(dt); for (const q of L) if (!q.off && t > q.at + 0.3 + q.r * 0.06) { q.off = 1; for (let k = 0; k < 2; k++) ch.add(k ? "stone" : "tile", q.x, q.y * SY - q.up * 0.5, q.x * R.range(0.6, 2.4), q.y * R.range(0.2, 0.9) - R.range(40, 260), R.range(6, 13), q.c ? K : I, R.range(0.45, 0.85), { floor: q.y * SY + R.range(0, 26) }); } },
    drawBack(p) {
      // 킹의 십자 — 하늘로 길고 옆으로 짧다
      const u = seg(t, 0, 0.62); if (u < 1) { for (let i = 0; i < 22; i++) { const a = -Math.PI * (i + 0.5) / 22, up = Math.abs(Math.cos(a)) < 0.12; needle(p, 0, -20, a, 30 + 120 * u * u, (up ? 236 : i % 3 ? 150 : 216) * (0.4 + 0.65 * cb(u * 1.7)), (up ? 30 : 15) * (1 - u * u), [G, K, I][i % 3], 0.4, i % 3 === 1 ? K[0] : WHITE); } }
      for (const q of L) { const u = seg(t, q.at, q.at + 0.36); if (u <= 0 || q.off) continue; const z = Math.sin(Math.min(1, u) * Math.PI * 0.72) * q.up; tile(p, q.x, q.y * SY, S - 1, z, q.c, 8 + z * 0.4, { white: u < 0.12, rim: u < 0.45 ? G[4] : undefined, cut: u > 0.35 }); }
    },
    draw(p) {
      const u = seg(t, 0, 0.42); if (u < 1) square(p, 0, 0, 30 + 176 * cb(u), 18 * (1 - u), G); const v = seg(t, 0.1, 0.56); if (v > 0 && v < 1) square(p, 0, 0, 20 + 130 * cb(v), 14 * (1 - v), K, Math.PI / 4);
      if (t < 0.08) { p.ellipse(0, -10, 120, 66, WHITE); } const c = seg(t, 0.06, 0.4); if (c > 0 && c < 1) { const w = 16 * (1 - c), Y = -150, arm = 74 * cb(c * 2); for (const [d, C] of [[3, G[1]], [0, c < 0.4 ? WHITE : G[5]]]) { p.rect(-w - d, Y - arm - d, (w + d) * 2, arm * 2 + d * 2, C); p.rect(-arm - d, Y - w - d, (arm + d) * 2, (w + d) * 2, C); } }
      ch.draw(p);
    },
  };
}
