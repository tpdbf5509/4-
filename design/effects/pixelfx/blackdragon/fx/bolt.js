// 붉은 전류(반복) — 길이 160 한 도막. 길이만큼 이어 붙인다
import { WHITE, TAU } from "../../core/index.js";
import { N, R, opts, nz } from "./_lib.js";
export const meta = { name: "Crimson current", desc: "A loopable length of crimson lightning.", tags: ["blackdragon"], size: [160, 70], origin: [0, 35], duration: 0.3, loop: true, fps: 20, bg: "ground", options: { ...opts } };
export function draw(p, t) {
  const f = Math.round(t * 20); for (const [s, w] of [[1, 1], [2, 0.65], [3, 0.45]]) {
    const P = Array.from({ length: 9 }, (_, i) => [i * 20, i % 8 ? (nz(i + f * 7, s) - 0.5) * 44 * (s > 1 ? 1.3 : 0.8) : 0]);
    for (const [c, r] of [[N[0], 5.6], [N[2], 3.8], [R[3], 1.8], [R[5], 0.8]]) for (let i = 0; i < 8; i++) for (let u = 0; u <= 1; u += 0.05) p.circle(P[i][0] + 20 * u, P[i][1] + (P[i + 1][1] - P[i][1]) * u, r * w, c);
  }
}
