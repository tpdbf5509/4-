// 흑룡 몸 한 마디 — 칸마다 각도(-90 ~ 90도). 오른쪽이 머리 쪽이라 뒤에서부터 겹쳐 그리면 앞전이 비늘처럼 남는다. part 0 비늘 · 1 등지느러미 · 2 진홍 비늘(붉은 용)
import { N, R, B, opts, at, needle } from "./_lib.js";
export const meta = { name: "Dragon body", desc: "One segment of a black dragon body at thirteen angles.", tags: ["blackdragon"], size: [90, 90], origin: [45, 45], duration: 1.3, loop: true, fps: 10, bg: "ground", options: { ...opts, crim: 0 } };
export function draw(p, t, o) {
  const i = Math.round(t * 10), r = 15; at(p, (i - 6) * Math.PI / 12);
  if (o.crim % 2) needle(p, 1, -r + 3, -Math.PI * 0.72, 0, 21, 13, R, 0.3, R[5]);
  const red = o.crim > 1;
  p.shade(-13, -r - 2, 13, r + 2, (x, y, q) => {
    const v = y / r, lim = 9.5 * Math.sqrt(Math.max(0, 1 - v * v * 0.96)); if (Math.abs(y) > r + 0.6 || x > lim || x < -10) return; q.a = 1;
    const d = lim - x;                                                             // 앞전에서 잰 깊이
    if (v < -0.9) q.c = red ? R[3] : N[5]; else if (v > 0.93) q.c = N[0];
    else if (v > 0.42) q.c = d < 1.6 ? B[1] : d < 5 ? (v > 0.75 ? B[3] : B[4]) : B[2];                 // 배
    else if (d < 1.4) q.c = red ? R[3] : v < -0.35 ? N[5] : N[4]; else if (d < 2.8) q.c = N[0];
    else { const s = Math.floor((y + r) / 5), z = ((x + 20 + (s % 2) * 3) % 6) / 6; q.c = red ? (z > 0.84 ? R[1] : v < -0.4 ? N[3] : v < 0 ? N[2] : N[1]) : z > 0.78 ? N[0] : v < -0.55 ? N[3] : v < 0 ? N[2] : N[1]; }
  });
}
