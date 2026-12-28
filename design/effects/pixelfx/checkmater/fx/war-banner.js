// 군기(반복) — 금 장대에 걸린 흑백 칸 깃발. 가운데 왕관, 끝은 제비꼬리로 갈라져 물결친다.
import { TAU } from "../../core/index.js";
import { G, K, I, PALETTE, crown } from "./_lib.js";
export const meta = { name: "War banner", desc: "A tall gonfalon of black and white squares with a gold crown ripples on its pole.", tags: ["checkmater"], size: [130, 280], origin: [65, 262], duration: 1.2, loop: true, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 1 } };
export function draw(p, t) {
  const w = (t / meta.duration) * TAU, W = 41, T = -222, H = 158;
  p.rect(-3, -248, 6, 250, G[0]); p.rect(-2, -248, 2, 248, G[4]); p.rect(0, -248, 2, 248, G[2]);
  const sway = (y) => Math.sin(w - y * 0.035) * 5 * (y / H), ripple = (x, y) => Math.sin(w * 1 - x * 0.09 - y * 0.05);
  p.shade(-W - 10, T - 6, W + 10, T + H + 30, (x, y, o) => {
    const v = y - T - ripple(x, y - T) * 2.4 * ((y - T) / H); if (v < 0) return;
    const u = x - sway(v), au = Math.abs(u); if (au > W) return;
    const end = H + 22 * (au / W) - 8; if (v > end) return;                                   // 제비꼬리
    o.a = 1; if (au > W - 1.5 || v < 1.5 || v > end - 1.5) return void (o.c = G[0]); if (au > W - 5 || v < 6 || v > end - 6) return void (o.c = ripple(x, v) > 0.3 ? G[5] : G[3]);
    const s = ripple(x, v), i = Math.floor((u + W) / 12), j = Math.floor(v / 12), in0 = v > 34 && v < 112 && au < 30;
    if (in0) return void (o.c = v < 36 || v > 110 || au > 28 ? G[4] : s > 0.5 ? K[2] : s > -0.4 ? K[1] : K[0]);
    o.c = (i + j) & 1 ? (s > 0.45 ? K[4] : s > -0.3 ? K[3] : K[2]) : s > 0.45 ? I[6] : s > -0.3 ? I[4] : I[3];
  });
  crown(p, sway(74), T + 96 + ripple(0, 74) * -1.5, 48, 42, G);
  p.rect(-W - 8, T - 5, (W + 8) * 2, 6, G[0]); p.rect(-W - 7, T - 4, (W + 7) * 2, 2, G[5]); p.rect(-W - 7, T - 2, (W + 7) * 2, 2, G[2]);
  for (const x of [-W - 9, W + 9]) { p.circle(x, T - 2, 5, G[0]); p.circle(x, T - 2, 4, G[4]); p.rect(x - 2, T - 4, 2, 2, I[6]); }
  p.poly([[-8, -246], [0, -262], [8, -246], [0, -238]], G[0]); p.poly([[-6, -246], [0, -259], [6, -246], [0, -240]], (x) => (x < 0 ? I[6] : G[3]));
}
