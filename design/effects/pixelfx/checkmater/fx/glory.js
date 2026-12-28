// 거신의 후광(반복) — 빛살과 미늘창이 부챗살로 선 금빛 원. 바깥 띠는 흑백 칸.
import { TAU, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, checkRing, needle } from "./_lib.js";
export const meta = { name: "Glory", desc: "A cathedral sun: rays and lances fan out from a gold disc rimmed with chess squares.", tags: ["checkmater"], size: [480, 480], origin: [240, 240], duration: 2, loop: true, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 1 } };
export function draw(p, t) {
  const f = t / meta.duration, w = f * TAU;
  for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU + (f * TAU) / 24, l = i % 4 === 0 ? 226 : i % 2 ? 168 : 196; needle(p, 0, 0, a, 100, l + 8 * Math.sin(w * 2 + i * 1.3), i % 4 === 0 ? 17 : 11, i % 2 ? I : G, 0.1); }
  for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU, c = Math.cos(a), s = Math.sin(a), P = (d, o) => [c * d - s * o, s * d + c * o]; p.poly([P(110, -2.5), P(178, -2.5), P(178, 2.5), P(110, 2.5)], G[1]); p.line(...P(110, -1), ...P(178, -1), G[4]); p.poly([P(172, -10), P(212, 0), P(172, 10), P(180, 0)], K[0]); p.poly([P(174, -8), P(209, 0), P(180, 0)], I[6]); p.poly([P(174, 8), P(209, 0), P(180, 0)], K[4]); }
  p.ring(0, 0, 152, 4, (v) => (v > 0.7 ? G[5] : v < 0.3 ? G[1] : G[3]));
  checkRing(p, 0, 0, 132, 17, 40, (w / 40) * 2, 1); p.circle(0, 0, 115, (d, a) => { const k = Math.floor((a / TAU + 1) * 32) & 1; return d > 0.97 ? G[5] : d > 0.93 ? G[1] : k ? G[3] : G[4]; });
  p.circle(0, 0, 78, (d) => (d > 0.95 ? G[1] : d > 0.7 ? G[5] : WHITE));
}
