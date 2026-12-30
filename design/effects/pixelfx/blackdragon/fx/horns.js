// 반인반룡 — 칸 0 옆모습의 뒤로 뻗은 뿔 · 1 정면 뿔 한 쌍 · 2 비늘 덮인 왼팔과 발톱. 기준점은 관자놀이 · 어깨
import { N, R, G, opts, blob, needle, tongue } from "./_lib.js";
import { WHITE } from "../../core/index.js";
export const meta = { name: "Half-dragon parts", desc: "Black horns and a scaled dragon arm for the awakened swordsman.", tags: ["blackdragon"], size: [90, 80], origin: [45, 45], duration: 0.3, loop: true, fps: 10, bg: "ground", options: { ...opts } };
export function draw(p, t) {
  const i = Math.round(t * 10), horn = (x, y, s, k) => { blob(p, [[x, y, 4.2 * k], [x + 9 * s * k, y - 8 * k, 3.6 * k], [x + 20 * s * k, y - 13 * k, 2.4 * k], [x + 31 * s * k, y - 23 * k, 0.8]], N, { lift: 0.06, out: R[2] }); blob(p, [[x + 14 * s * k, y - 11 * k, 2 * k], [x + 19 * s * k, y - 22 * k, 0.7]], N, { lift: 0.1, out: R[2] }); };
  if (i === 0) { horn(4, -2, -1, 0.85); horn(-3, 0, -1, 1); } else if (i === 1) for (const s of [-1, 1]) horn(9 * s, 0, s, 0.9);
  else { tongue(p, -2, 0, 2.6, 15, 9, 0.4, R); blob(p, [[0, 0, 6], [5, 10, 5.4], [13, 17, 5], [19, 18, 5.4]], N, { lift: 0 }); for (const [a, l] of [[-0.35, 14], [0.05, 16], [0.45, 15], [1.1, 11]]) needle(p, 21, 18, a, 0, l, 5.5, G, 0.2, WHITE); }
}
