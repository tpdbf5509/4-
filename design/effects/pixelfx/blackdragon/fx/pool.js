// 검은 수면(반복, 바닥) — 먹물 위로 진홍 물결이 번지고 가장자리가 불꽃처럼 일렁인다. 반지름 215, 바닥 비율 0.78
import { TAU, WHITE, clamp } from "../../core/index.js";
import { N, R, opts } from "./_lib.js";
export const meta = { name: "Black water", desc: "A pool of black water with crimson ripples and a flickering rim.", tags: ["blackdragon"], size: [480, 390], origin: [240, 195], duration: 0.8, loop: true, fps: 10, bg: "ground", options: { ...opts } };
export function draw(p, t) {
  const ph = t / 0.8 * TAU;
  p.shade(-236, -190, 236, 190, (x, y, q) => {
    const Y = y / 0.78, r = Math.hypot(x, Y), a = Math.atan2(Y, x), rim = 206 + 7 * Math.sin(a * 9 + ph) + 5 * Math.sin(a * 17 - ph * 2) + 4 * Math.sin(a * 5 - ph); if (r > rim) return; q.a = 1; const d = rim - r;
    if (d < 2.5) { q.c = R[5]; return; } if (d < 7) { q.c = R[3]; return; } if (d < 13) { q.c = Math.sin(a * 40 + ph) > 0 ? R[2] : R[1]; return; }
    const w = Math.sin(r * 0.21 - ph + 0.8 * Math.sin(a * 3 + 1)), thin = 0.945 + 0.045 * Math.sin(a * 3 + r * 0.03); if (w > thin)   /* 물결은 끊지 않고 굵기만 바꾼다 */ { q.c = r < 90 ? R[4] : R[3]; return; } if (w > thin - 0.05) { q.c = R[1]; return; }
    const g = Math.sin(y * 0.42 + Math.sin(x * 0.03 + ph) * 1.6); q.c = g > 0.95 ? N[3] : g > 0.7 ? N[2] : N[r > 150 ? 1 : 0];
  });
}
