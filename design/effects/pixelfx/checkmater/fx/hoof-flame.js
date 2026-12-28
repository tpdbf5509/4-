// 말발굽 불꽃(반복) — 편자 모양 자국 위로 검은 불이 갈기처럼 뒤로 눕는다.
import { loopNoise, TAU, WHITE } from "../../core/index.js";
import { G, K, PALETTE, SY } from "./_lib.js";
export const meta = { name: "Hoof flame", desc: "A horseshoe print burning with black fire that sweeps back like a mane.", tags: ["checkmater"], size: [80, 110], origin: [40, 92], duration: 0.8, loop: true, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 1 } };
const shoe = (a) => [Math.cos(a) * 20, Math.sin(a) * 20 * SY];
export function draw(p, t) {
  const ph = (t / meta.duration) * TAU;
  // 자국
  for (let i = 0; i <= 90; i++) { const a = -Math.PI * 1.32 + (i / 90) * Math.PI * 1.64, [x, y] = shoe(a); p.circle(x, y, 4.4, K[1]); }
  for (let i = 0; i <= 90; i++) { const a = -Math.PI * 1.32 + (i / 90) * Math.PI * 1.64, [x, y] = shoe(a); p.px(x, y + 3, G[4]); if (i % 15 === 7) p.rect(x - 1, y - 1, 2, 2, WHITE); }
  // 갈기처럼 눕는 불 — 자국을 따라 혀 아홉
  const L = []; for (let i = 0; i < 9; i++) { const a = -Math.PI * 1.25 + (i / 8) * Math.PI * 1.5; L.push([...shoe(a), i]); }
  L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, i] of L) {
    const h = 40 + 26 * loopNoise(t / meta.duration, 1.2, i * 7) + (i === 4 ? 12 : 0), sway = Math.sin(ph + i * 1.7) * 5 - 9, w = 6.5;
    p.shade(x - 24, y - h - 2, x + 20, y + 2, (px, py, out) => {
      const u = (y - py) / h; if (u < 0 || u > 1) return;
      const cx = x + sway * u * u + Math.sin(ph * 2 - u * 6 + i) * 2.4 * u, hw = w * (u < 0.18 ? 0.7 + u * 1.7 : 1.04 - u) + 0.2, v = Math.abs(px - cx) / hw;
      if (v > 1) return;
      out.c = v > 0.76 ? (u > 0.62 ? K[5] : K[4]) : v > 0.46 ? K[3] : u < 0.3 && v < 0.2 ? G[4] : K[0]; out.a = 1;
    });
  }
  for (let i = 0; i < 12; i++) { const q = (t / meta.duration + i / 12) % 1, x = -18 + ((i * 37) % 40) - 14 * q, y = -8 - q * 74; if (q < 0.9) p.rect(x, y, q < 0.5 ? 2 : 1, q < 0.5 ? 2 : 1, i % 3 ? K[5] : G[5]); }
}
