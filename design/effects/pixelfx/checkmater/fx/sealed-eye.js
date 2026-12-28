// 보이지 않는 수 — 왕관 눈썹의 눈이 떴다가 검은 천이 감기며 닫힌다.
import { seg, bump, WHITE, TAU } from "../../core/index.js";
import { G, K, I, PALETTE, cb, needle, crown } from "./_lib.js";
export const meta = { name: "Sealed eye", desc: "A crowned eye opens, a black cloth wraps it and the lids shut on a line of gold.", tags: ["checkmater"], size: [300, 260], origin: [150, 140], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 1 } };
export function draw(p, t) {
  const op = cb(seg(t, 0, 0.16)) * (1 - seg(t, 0.4, 0.6) ** 2), end = seg(t, 0.8, 1.06), W = 92 * (1 - end * end) * cb(seg(t, 0, 0.1)), H = 40 * op;
  if (end >= 1) return;
  for (let i = 0; i < 13; i++) { const a = Math.PI + (i / 12) * Math.PI, l = i % 3 === 0 ? 34 : 20; needle(p, Math.cos(a) * W * 0.86, Math.sin(a) * (H + 6) , a, 2, l * (0.4 + 0.6 * op) * (1 - end), 6, i & 1 ? K : G, 0.15); }
  p.shade(-W, -H - 6, W, H + 6, (x, y, o) => {
    const u = 1 - (x / W) ** 2, lid = (H + 0.5) * u, d = Math.abs(y); if (d > lid + 5 * u + 1) return; o.a = 1;
    if (d > lid) return void (o.c = d > lid + 3.5 * u ? K[0] : d > lid + 1.6 * u ? G[1] : G[4]);
    const r = Math.hypot(x, y); if (r > 32) return void (o.c = d > lid * 0.72 ? I[2] : I[5]);
    const a = Math.atan2(y, x), k = Math.floor(((a / TAU) + 1) * 16 + (r > 24 ? 1 : 0)) & 1; o.c = r > 30 ? K[0] : r > 17 ? (k ? G[5] : K[3]) : r > 15 ? G[4] : Math.hypot(x + 6, y + 6) < 3.4 ? WHITE : K[0];
  });
  const c = seg(t, 0.34, 0.62); if (c > 0) for (const [s, y0] of [[1, -9], [-1, 8]]) { const x0 = -108 * s, x1 = x0 + 216 * s * cb(c), a = Math.min(x0, x1), b = Math.max(x0, x1), q = 1 - end; for (let x = Math.floor(a * q); x < b * q; x++) { const y = y0 * q + Math.sin(x * 0.045 + s + t * 5) * 4 - x * 0.06 * s, h = 9 * q; p.rect(x, y - h, 1, h * 2, K[1]); p.rect(x, y - h, 1, 2, K[4]); p.rect(x, y - h * 0.2, 1, 1, K[3]); p.rect(x, y + h - 2, 1, 2, K[0]); if (((x + 1000) % 13) < 4) p.rect(x, y - h + 3, 1, 3, I[4]); } }
  if (t < 0.6) crown(p, 0, -48 - 8 * op, 34 * op, 24 * op, G, bump(t, 0.12, 0.2) > 0.3);
}
