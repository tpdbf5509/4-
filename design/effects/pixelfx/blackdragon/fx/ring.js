// 한 바퀴 도는 칼의 자취 — 위에서 본 초승달. 앞머리가 +x 축, 꼬리는 뒤로 200도. 게임이 각도만큼 돌리고 바닥에 눕힌다. 반지름 200. crim 1 은 물속의 검은 칼
import { TAU, WHITE } from "../../core/index.js";
import { N, R, opts, dry, nz } from "./_lib.js";
export const meta = { name: "Iaido wheel", desc: "A wide crescent wake of a spinning draw cut.", tags: ["blackdragon"], size: [410, 410], origin: [205, 205], duration: 0.2, loop: true, fps: 20, bg: "ground", options: { ...opts, crim: 0 } };
export function draw(p, t, o) {
  const f = Math.round(t * 20), Q = 200, C = o.crim ? N : R;
  p.shade(-Q, -Q, Q, Q, (x, y, q) => {
    const r = Math.hypot(x, y), v = ((-Math.atan2(y, x) + TAU) % TAU) / 3.5; if (r > Q || v > 1) return;
    const w = 76 * (1 - v) ** 0.55 * Math.min(1, 0.35 + v * 6), u = (Q - r) / w; if (u > 1) return; const band = Math.floor(r / 3); if (dry(band, v * 2, v * 0.75 + (u > 0.35 ? u * 0.2 : 0), f * 0.13)) return;
    q.a = 1; q.c = u < 0.08 || v < 0.018 ? (o.crim ? R[4] : WHITE) : u < 0.2 ? C[5] : u < 0.36 ? C[4] : u < 0.56 ? C[3] : u < 0.68 ? R[1] : nz(band, f) > 0.8 ? N[3] : N[0];
  });
}
