// 주교의 후광(반복) — 뾰족 아치 창틀이 톱니처럼 돌아간다.
import { TAU, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, checkRing, needle } from "./_lib.js";
export const meta = { name: "Mitre halo", desc: "A rose window of pointed arches turning against a ring of rays.", tags: ["checkmater"], size: [140, 140], origin: [70, 70], duration: 1.6, loop: true, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 1 } };
export function draw(p, t) {
  const f = t / meta.duration, r0 = (f * TAU) / 8;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU - r0 * 2; needle(p, 0, 0, a, 40, 62 + 5 * Math.sin(f * TAU * 2 + i * Math.PI), 6, i & 1 ? K : G, 0.2); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + r0, c = Math.cos(a), s = Math.sin(a), P = (d, o) => [c * d - s * o, s * d + c * o], C = i & 1 ? K : I;
    p.poly([P(20, -7), P(34, -10), P(43, -6), P(50, 0), P(43, 6), P(34, 10), P(20, 7)], G[3]); p.poly([P(22, -5), P(34, -7), P(42, -4), P(46, 0), P(22, 0)], C[5]); p.poly([P(22, 5), P(34, 7), P(42, 4), P(46, 0), P(22, 0)], C[2]); p.line(...P(20, 0), ...P(46, 0), G[5]); }
  checkRing(p, 0, 0, 22, 7, 16, -r0 * 2, 1); p.circle(0, 0, 14, K[0]);
  for (let i = 0; i < 4; i++) needle(p, 0, 0, (i * Math.PI) / 2, 0, 15, 5, G, 0.1); p.circle(0, 0, 3, WHITE);
}
