// 일봉멸천 — 여의봉이 변한 화룡의 조각. 게임이 곡선을 따라 조각을 이어 붙인다. 칸 0~3 머리 · 4~7 몸통 · 8~11 불갈기 몸통 · 12~13 앞발 · 14~15 꼬리. 모두 오른쪽을 보고 배가 아래다.
import { WHITE } from "../../core/index.js";
import { G, C, W, ramp, opts, blob, needle } from "./_lib.js";
export const meta = { name: "Wyrm parts", desc: "Head, body, claw and tail pieces of a flaming golden dragon.", tags: ["wukong"], size: [190, 150], origin: [80, 80], duration: 0.67, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const i = Math.floor(t * 24 + 0.01), A = ramp(o), B = o.crim ? G : C, f = i % 4, wob = (k) => Math.sin(k * 2.1 + f * Math.PI / 2);
  if (i >= 4 && i < 12) {                          // 몸통 한 토막 — 위는 짙은 금, 배는 상아
    if (i >= 8) { needle(p, 0, -8, -2.45 + 0.1 * wob(1), 4, 47 + 6 * wob(2), 21, B, 0.35, B[6]); needle(p, 5, -8, -2.2 + 0.1 * wob(3), 4, 31 + 5 * wob(4), 12, G, 0.35); }
    for (let x = -9; x <= 9; x++) for (let y = -19; y <= 19; y++) { const e = Math.abs(y); if (e > 18.5) { p.px(x, y, A[0]); continue; }
      const arc = Math.abs(((x + 27 + Math.abs(y + 5) * 0.55) % 9) - 4.5); p.px(x, y, y > 9 ? ((x + 18) % 6 < 1 ? W[2] : y > 15 ? W[2] : W[4]) : e > 16 ? A[1] : arc < 1 ? A[1] : y < -11 ? A[3] : y < -3 ? A[5] : y < 4 ? A[4] : A[3]); }
    return;
  }
  if (i === 12 || i === 13) {                      // 앞발 — 뒤로 젖힌 다리와 발톱 셋
    const s = i === 12 ? 0 : 5; blob(p, [[0, 10, 11], [-14, 26 + s, 8], [4, 40 + s, 6]], A, {}); needle(p, -8, 22, 2.7, 2, 26, 10, B, 0.3, B[6]);
    for (const a of [-0.35, 0.25, 0.85]) needle(p, 5, 41 + s, a, 1, 19, 8, W, 0.25); return;
  }
  if (i >= 14) { for (const [a, l, R] of [[Math.PI, 66, B], [Math.PI - 0.35, 50, G], [Math.PI + 0.35, 52, G], [Math.PI - 0.7, 34, B], [Math.PI + 0.7, 36, B]]) needle(p, 6, 0, a + 0.09 * (i - 14.5), 0, l, 19, R, 0.35, R[6]); return; }
  // 머리 — 불갈기 · 뿔 · 벌린 턱 · 수염
  for (const [a, l, R] of [[2.35, 62, B], [2.65, 74, G], [2.95, 70, B], [3.25, 76, G], [3.55, 66, B], [3.85, 56, G], [4.1, 40, B]]) needle(p, 4, 0, a + 0.08 * wob(a * 3), 4, l + 6 * wob(a * 5), 21, R, 0.35, R[6]);
  for (const s of [0, 1]) blob(p, [[2 + s * 13, -17, 6], [-16 + s * 14, -36, 5], [-34 + s * 14, -44 - s * 3, 3.4], [-48 + s * 14, -41 - s * 6, 1.6]], W, { out: A[0] });
  blob(p, [[4, 17, 11], [32, 26, 8], [50, 27, 5]], W, { out: A[0] }); blob(p, [[8, 10, 9], [34, 16, 6], [46, 18, 4]], C, { lift: -0.4, out: A[0] });
  blob(p, [[-4, 0, 21], [16, -2, 20]], A, {}); blob(p, [[16, -4, 16], [40, -4, 12], [58, -6, 9]], A, { lift: 0.1 }); blob(p, [[60, -12, 6], [55, -15, 4]], A, { lift: 0.2 });
  blob(p, [[4, -15, 6], [20, -17, 6], [31, -12, 4]], B, {});
  for (const [d, l] of [[30, 12], [39, 9], [48, 9], [57, 13]]) p.tri(d - 3, 6, d + 3, 6, d, 6 + l, WHITE); for (const [d, l] of [[34, 7], [44, 9]]) p.tri(d - 3, 20, d + 3, 20, d, 20 - l, WHITE);
  p.rect(16, -11, 11, 7, WHITE); p.rect(21, -11, 4, 7, C[1]); p.line(13, -14, 30, -9, A[0]); p.line(13, -13, 30, -8, A[0]); p.rect(61, -9, 3, 2, A[0]);
  for (const s of [-1, 1]) for (let k = 0; k < 74; k++) p.rect(Math.round(60 - k * 1.1), Math.round(-3 + s * (4 + k * 0.42) + Math.sin(k * 0.13 + f * Math.PI / 2) * 5), 3, 2, k % 9 < 1 ? A[2] : G[5]);
}
