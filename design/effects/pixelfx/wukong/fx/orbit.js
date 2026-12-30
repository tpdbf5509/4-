// 일봉멸천 — 거대한 봉이 한 바퀴 돌며 남기는 자취. 위에서 본 초승달이고 앞머리가 +x 축, 꼬리는 뒤(위쪽)로 150도. 게임이 각도만큼 돌리고 바닥에 눕힌다.
import { TAU, clamp, WHITE } from "../../core/index.js";
import { G, C, W, ramp, opts } from "./_lib.js";
export const meta = { name: "Orbit", desc: "A huge golden crescent wake with crimson flame tongues.", tags: ["wukong"], size: [460, 460], origin: [230, 230], duration: 0.2, loop: true, fps: 20, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const A = ramp(o), B = o.crim ? G : C, f = Math.round(t * 20), R = 220;
  p.shade(-R, -R, R, 4, (x, y, q) => {
    const r = Math.hypot(x, y), v = ((-Math.atan2(y, x) + TAU) % TAU) / 2.6; if (r > R || v > 1) return;
    const band = Math.floor(r / 7), tongue = 0.1 * Math.sin(band * 2.3 + f * 1.9) + 0.08 * Math.sin(band * 5.1 - f * 2.6), inner = R * (0.34 + 0.62 * v ** 0.8) + 9 * Math.sin(v * 26 + f * 1.6); if (r < inner || v > 0.93 + tongue) return;
    const u = (r - inner) / Math.max(1, R - inner), gap = Math.sin(r * 0.42 + v * 9 + f) > 0.72 && v > 0.16 + 0.3 * (1 - u); if (gap) return;       // 결 사이가 갈라진다
    q.a = 1; q.c = r > R - 5 ? WHITE : u > 0.84 ? A[5] : u > 0.66 ? (v < 0.25 ? A[5] : A[4]) : u > 0.42 ? A[v < 0.4 ? 4 : 3] : u > 0.2 ? (band % 3 ? B[3] : B[4]) : v < 0.3 ? B[3] : B[2];
    if (v < 0.035) q.c = WHITE; else if (band % 9 === 4 && v < 0.7) q.c = W[5];
  });
}
