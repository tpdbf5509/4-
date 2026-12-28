// 왕성붕괴 — 성벽이 네모나게 솟아 안을 짓누르고, 총안부터 벽돌로 무너진다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, side, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Rampart", desc: "Battlement walls slam up in a square, crush inward and crumble brick by brick.", tags: ["checkmater"], size: [400, 360], origin: [200, 225], duration: 1.3, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 8 } };
function wall(p, x, y, w, h, c, white) {
  const R = side(c); if (h < 3) return; x = Math.round(x); y = Math.round(y); h = Math.round(h);
  p.rect(x, y - h, w, h, R[0]); p.rect(x + 1, y - h + 1, w - 2, h - 1, white ? WHITE : R[3]); p.rect(x + 1, y - h + 1, 3, h - 1, R[5]); p.rect(x + w - 5, y - h + 1, 4, h - 1, R[2]);
  if (!white) for (let r = 0; r * 8 < h - 12; r++) { p.rect(x + 1, y - 8 - r * 8, w - 2, 1, R[1]); p.rect(x + ((r & 1 ? 0.35 : 0.68) * w), y - 8 - r * 8, 1, 8, R[1]); }
  for (let i = 0; i < 3; i++) { const m = Math.floor(w / 4), mx = x + i * Math.round((w - m) / 2); p.rect(mx - 1, y - h - 8, m + 2, 9, R[0]); p.rect(mx, y - h - 7, m, 8, white ? WHITE : R[4]); p.rect(mx, y - h - 7, m, 2, R[6]); }
  p.rect(x, y - h + 2, w, 2, white ? WHITE : G[4]);
}
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), L = []; let t = 0;
  for (let i = -3; i <= 3; i++) { L.push({ x: i * 34, y: -104, at: Math.abs(i) * 0.012, c: i & 1 }, { x: i * 34, y: 104, at: Math.abs(i) * 0.012, c: (i + 1) & 1 }); if (Math.abs(i) < 3) L.push({ x: -120, y: i * 40, at: 0.02, c: i & 1 }, { x: 120, y: i * 40, at: 0.02, c: (i + 1) & 1 }); }
  for (const q of L) { q.h = R.range(34, 56); q.fall = 0.3 + R.range(0, 0.16); } L.sort((a, b) => a.y - b.y);
  ch.burst("stone", 0, -6, 22, 270, 300, 8, [K, I, G], 0.9); ch.burst("dot", 0, -6, 40, 430, 280, 3, [G], 0.55);
  const at = (q) => { const k = 1 - 0.42 * cb(seg(t, 0.06, 0.26)); return [q.x * k, q.y * k * SY]; };
  const row = (p, far) => { for (const q of L) { if (q.y < 0 !== far || t > q.fall + 0.12) continue; const u = seg(t, q.at, q.at + 0.07), [x, y] = at(q), e = seg(t, q.fall, q.fall + 0.12); wall(p, x - 15, y + 4, 30, q.h * cb(u) * (1 - e), q.c, t < 0.05); } };
  return {
    update(dt) { t += dt; ch.update(dt); for (const q of L) if (!q.off && t > q.fall) { q.off = 1; const [x, y] = at(q); for (let i = 0; i < 9; i++) ch.add("stone", x + R.range(-14, 14), y - R.range(4, q.h), x * R.range(0.5, 1.9) + R.range(-50, 50), -R.range(30, 230), R.range(5, 10), q.c ? K : I, R.range(0.45, 0.8), { floor: y + R.range(0, 14) }); } },
    drawBack(p) { row(p, true); },
    draw(p) {
      const u = seg(t, 0, 0.3); if (u < 1) { square(p, 0, 0, 30 + 120 * cb(u), 14 * (1 - u), G); }
      const v = seg(t, 0.14, 0.42); if (v > 0 && v < 1) for (let i = 0; i < 9; i++) needle(p, 0, -8, -Math.PI / 2 + (i - 4) * 0.33, 10 + 70 * v, (i & 1 ? 90 : 140) * (0.4 + 0.7 * cb(v)), 11 * (1 - v), i & 1 ? K : G);
      row(p, false); ch.draw(p);
    },
  };
}
