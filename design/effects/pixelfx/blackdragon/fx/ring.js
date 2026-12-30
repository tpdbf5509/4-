// 한 바퀴 도는 칼의 자취 — 위에서 본 초승달. 앞머리가 +x 축, 꼬리는 뒤로 200도. 게임이 각도만큼 돌리고 바닥에 눕힌다. 반지름 200. crim 1 은 물속의 검은 칼
import { TAU, WHITE } from "../../core/index.js";
import { N, R, opts, lock, sn } from "./_lib.js";
export const meta = { name: "Iaido wheel", desc: "A wide crescent wake of a spinning draw cut.", tags: ["blackdragon"], size: [410, 410], origin: [205, 205], duration: 0.2, loop: true, fps: 20, bg: "ground", options: { ...opts, crim: 0 } };
export function draw(p, t, o) {
  const f = t / 0.2 * TAU, Q = 200, C = o.crim ? N : R;
  p.shade(-Q, -Q, Q, Q, (x, y, q) => {
    const r = Math.hypot(x, y), v = ((-Math.atan2(y, x) + TAU) % TAU) / 3.5; if (r > Q || v > 1) return;
    const w = 76 * (1 - v) ** 0.8 * Math.min(1, 0.35 + v * 6), u = (Q - r) / w; if (u > 1) return; if (u > lock(r + Math.cos(f), v * 1.4 + 0.12 * Math.sin(f))) return;
    q.a = 1; q.c = u < 0.04 ? (o.crim ? R[4] : WHITE) : u < 0.09 ? C[5] : u < 0.15 ? C[4] : u < 0.22 ? C[3] : u < 0.26 ? R[1] : sn(r / 5, v * 6) > 0.62 ? N[3] : N[0];
  });
}
