// 반사 — 마름모 프리즘이 접혔다 펴지며 빛을 비숍의 대각선 넷으로 가른다.
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, cb, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Prism", desc: "A faceted lozenge flips open and splits light along four diagonals.", tags: ["checkmater"], size: [250, 280], origin: [125, 145], duration: 0.7, loop: false, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 2 } };
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0;
  ch.burst("glass", 0, 0, 16, 210, 90, 8, [I, K, G], 0.6); ch.burst("dot", 0, 0, 26, 330, 80, 3, [G, I], 0.42);
  return { update(dt) { t += dt; ch.update(dt); }, draw(p) {
    const u = seg(t, 0, 0.3), e = seg(t, 0.2, 0.42);
    if (u < 1) for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; for (const d of [-0.16, 0, 0.16]) needle(p, 0, 0, a + d, 14 + 50 * u, (d ? 58 : 90) * (0.4 + 0.7 * cb(u)), (d ? 5 : 9) * (1 - u), d ? (i & 1 ? K : I) : G); }
    if (u < 1) square(p, 0, 0, 12 + 46 * cb(u), 4 * (1 - u), G, Math.PI / 4, 1);
    if (e < 1) { const h = 38 * (1 - e * e), w = 24 * Math.abs(Math.cos(t * 13)) * (1 - e) + 3; p.poly([[0, -h - 2], [w + 2, 0], [0, h + 2], [-w - 2, 0]], K[0]); p.poly([[0, -h], [w, 0], [0, h], [-w, 0]], (x, y) => t < 0.05 ? WHITE : x < 0 ? (y < 0 ? WHITE : I[4]) : y < 0 ? G[5] : K[4]); p.line(-w, 0, w, 0, G[4]); p.line(0, -h, 0, h, G[4]); }
    ch.draw(p);
  } };
}
