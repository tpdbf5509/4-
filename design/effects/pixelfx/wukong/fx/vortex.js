// 정해신침 — 기둥 둘레의 소용돌이(바닥). 물결 팔 여섯이 안으로 감긴다.
import { TAU, clamp, WHITE } from "../../core/index.js";
import { S, G, C, opts } from "./_lib.js";
export const meta = { name: "Vortex", desc: "A flat whirlpool with six spiral arms of foam.", tags: ["wukong"], size: [320, 220], origin: [160, 110], duration: 0.6, loop: true, fps: 20, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const k = (t / 0.6) * TAU / 6;
  p.shade(-150, -98, 150, 98, (x, y, q) => {
    const Y = y / 0.64, r = Math.hypot(x, Y), a = Math.atan2(Y, x), edge = 146 + 5 * Math.sin(a * 9 + k * 6); if (r > edge || r < 12) return;
    const v = ((a + k + 7.2 * Math.log(r / 18 + 0.6) * 0.62) / TAU * 6 % 1 + 1) % 1, out = r / 146; q.a = 1;
    if (out > 0.8 && v > 0.62 - (out - 0.8) * 1.2) { q.a = 0; return; }                                 // 바깥은 팔만 남는다
    q.c = v < 0.09 ? WHITE : v < 0.17 ? S[5] : v < 0.34 ? S[3] : v < 0.62 ? S[2] : v < 0.66 && r > 40 && r < 110 ? (o.crim ? C[3] : G[3]) : S[1];
    if (r < 26) q.c = S[0];
  });
}
