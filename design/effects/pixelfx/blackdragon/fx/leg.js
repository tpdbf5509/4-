// 흑룡의 앞발 — 뒤로 젖힌 팔과 네 발톱. 칸마다 각도
import { N, R, G, I, opts, at, needle, blob, tongue } from "./_lib.js";
import { WHITE } from "../../core/index.js";
export const meta = { name: "Dragon leg", desc: "A short clawed dragon leg at thirteen angles.", tags: ["blackdragon"], size: [170, 170], origin: [85, 85], duration: 1.3, loop: true, fps: 10, bg: "ground", options: { ...opts } };
export function draw(p, t) {
  at(p, (Math.round(t * 10) - 6) * Math.PI / 12);
  for (const a of [2.5, 2.9, 3.3]) tongue(p, -8, 14, a, 24, 9, 0.4, R);
  blob(p, [[0, 4, 11], [-10, 20, 8.5], [2, 34, 6.5], [12, 38, 7]], N, { lift: -0.08 });
  for (const [x, y, a, l] of [[15, 34, 0.1, 19], [16, 39, 0.5, 20], [13, 43, 0.95, 19], [7, 42, 2.2, 13]]) needle(p, x, y, a, 0, l, 7, G, 0.3, WHITE);
}
