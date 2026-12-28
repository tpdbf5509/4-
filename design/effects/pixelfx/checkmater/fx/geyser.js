// 땅 폭발 — 거신의 일격이 지나간 자리. 칸 기둥이 첨탑처럼 치솟고 금빛이 그 사이로 뿜어 나온다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, side, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Geyser", desc: "Chess squares burst up as a cluster of spires with gold light roaring between them.", tags: ["checkmater"], size: [360, 440], origin: [180, 340], duration: 1.4, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 7 } };
const S = 27;
function spire(p, x, y, h, c, white, cap) {
  const R = side(c), X = Math.round(x - S / 2), d = Math.round(S * SY), top = Math.round(y - h), b = Math.round(y + d / 2); if (h < 3) return;
  p.rect(X, top, S, b - top, R[0]); p.rect(X + 1, top, S - 2, b - top - 1, white ? WHITE : R[2]); p.rect(X + 1, top, 4, b - top - 1, white ? WHITE : R[4]); p.rect(X + S - 7, top, 6, b - top - 1, R[1]);
  if (!white) for (let q = top + 16; q < b - 4; q += 17) { p.rect(X + 1, q, S - 2, 2, R[0]); p.rect(X + 1, q + 2, S - 2, 1, R[3]); }
  p.rect(X, top - d, S, d, cap ? G[4] : R[0]); p.rect(X + 1, top - d + 1, S - 2, d - 2, white ? WHITE : R[c & 1 ? 4 : 6]); p.rect(X + 1, top, S - 2, 2, G[4]);
}
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), L = []; let t = 0;
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const d = Math.hypot(i, j); if (d > 2.4) continue; L.push({ x: i * S, y: j * S * SY, c: (i + j) & 1, h: (d < 0.5 ? 236 : d < 1.2 ? 168 : d < 1.6 ? 118 : 70) * R.range(0.82, 1.12), at: d * 0.03 }); }
  ch.burst("dot", 0, -20, 60, 420, 640, 3, [G], 0.8, { floor: 60 }); ch.burst("tile", 0, -20, 24, 250, 560, 10, [K, I, G], 1.1); ch.burst("stone", 0, -8, 18, 260, 330, 9, [K, I], 0.9);
  return {
    update(dt) { t += dt; ch.update(dt); for (const q of L) if (!q.off && t > q.at + 0.44) { q.off = 1; for (let k = 0; k < Math.ceil(q.h / 40); k++) ch.add(k & 1 ? "tile" : "stone", q.x + R.range(-8, 8), q.y - q.h * R.range(0.1, 0.95), q.x * R.range(0.6, 2.6) + R.range(-50, 50), -R.range(10, 210), R.range(7, 13), q.c ? K : I, R.range(0.45, 0.8), { floor: q.y + R.range(0, 24) }); } },
    drawBack(p) { const u = seg(t, 0, 0.5); if (u < 1) for (let i = 0; i < 15; i++) { const a = -Math.PI * (i + 0.5) / 15, up = Math.sin(-a); needle(p, 0, -10, a, 20 + 150 * u * u, (110 + 190 * up ** 2) * (0.4 + 0.65 * cb(u * 1.8)), 19 * (1 - u * u), i & 1 ? I : G, 0.35); } },
    draw(p) {
      const s = seg(t, 0, 0.36); if (s < 1) square(p, 0, 0, 24 + 82 * cb(s), 14 * (1 - s), G, Math.PI / 4);
      for (const q of L) { if (q.off) continue; const u = seg(t, q.at, q.at + 0.16), k = cb(u) * (1 - 0.1 * seg(t, q.at + 0.16, q.at + 0.44)); if (u > 0) spire(p, q.x, q.y, q.h * k, q.c, u < 0.5, 1); }
      if (t < 0.07) p.ellipse(0, -14, 74, 52, WHITE); ch.draw(p);
    },
  };
}
