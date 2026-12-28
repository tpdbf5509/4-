// 검은 왕관 해(반복) — 군주의 등 뒤에 뜬 검은 원. 둘레가 왕관 뿔이고 흑백 칸 띠가 돈다.
import { TAU, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, checkRing, needle } from "./_lib.js";
export const meta = { name: "Black crown", desc: "A black sun ringed with crown spikes; a checkered band turns around it.", tags: ["checkmater"], size: [280, 280], origin: [140, 140], duration: 2, loop: true, fps: 30, bg: "dark", options: { palette: PALETTE, seed: 1 } };
export function draw(p, t) {
  const f = t / meta.duration, w = f * TAU;
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + (w / 24) * 2, l = i % 4 === 0 ? 132 : i & 1 ? 98 : 112; needle(p, 0, 0, a, 70, l + 5 * Math.sin(w * 2 + i * 2.1), i % 4 ? 8 : 13, i & 1 ? K : G, 0.12); }
  // 왕관 뿔 열둘 — 끝에 구슬
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - w / 12, c = Math.cos(a), s = Math.sin(a), P = (d, o) => [c * d - s * o, s * d + c * o], h = i & 1 ? 94 : 104; p.poly([P(68, -17), P(h, 0), P(68, 17)], G[1]); p.poly([P(68, -14), P(h - 3, 0), P(68, 0)], G[5]); p.poly([P(68, 14), P(h - 3, 0), P(68, 0)], G[3]); p.circle(...P(h, 0), 4.5, G[0]); p.circle(...P(h, 0), 3.3, i & 1 ? I[5] : WHITE); }
  checkRing(p, 0, 0, 76, 13, 28, (w / 28) * 2, 1); p.circle(0, 0, 63, K[0]);
  p.ring(0, 0, 63, 3, (v, a) => (Math.sin(a - w) > 0.55 ? WHITE : Math.sin(a - w) > -0.2 ? K[5] : K[3])); p.ring(0, 0, 57, 1, G[2]);
}
