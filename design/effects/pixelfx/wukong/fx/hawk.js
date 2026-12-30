// 칠십이변 하나 — 금빛 송골매. 오른쪽으로 내리꽂으며 날개를 접었다 편다.
import { seg, TAU, WHITE } from "../../core/index.js";
import { G, C, K, ramp, opts, cb, inn, blob, melt, needle, BEAST, mane } from "./_lib.js";
export const meta = { name: "Hawk", desc: "A golden spirit hawk stoops forward with swept wings.", tags: ["wukong"], size: [270, 250], origin: [140, 150], duration: 0.5, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const A = o.crim ? C : BEAST, B = o.crim ? G : C, e = seg(t, 0.3, 0.5), cut = melt(e), f = cb(seg(t, 0, 0.12)) - 0.55 * Math.sin(seg(t, 0.12, 0.4) * Math.PI); if (e >= 1) return;
  const wing = (rx, ry, k, far) => {               // 날개 — 앞 가장자리 뼈와 여덟 칼깃
    const R = far ? A.map((_, i) => A[Math.max(0, i - 1)]) : A, a0 = -2.05 - (far ? -0.35 : 0) + (1 - f) * 0.75;
    const E1 = [rx + Math.cos(a0 + 0.75) * 24 * k, ry + Math.sin(a0 + 0.75) * 24 * k], T = [E1[0] + Math.cos(a0 - 0.35) * 40 * k, E1[1] + Math.sin(a0 - 0.35) * 40 * k];
    for (let i = 0; i < 14; i++) { const u = i / 13, s = u < 0.4 ? [rx + (E1[0] - rx) * u / 0.4, ry + (E1[1] - ry) * u / 0.4] : [E1[0] + (T[0] - E1[0]) * (u - 0.4) / 0.6, E1[1] + (T[1] - E1[1]) * (u - 0.4) / 0.6], a = 2.75 + (a0 - 0.25 + TAU - 2.75) * u ** 1.5, l = (30 + 30 * u) * k, w = 9.5 - 2.5 * u;
      blob(p, [[s[0], s[1], w * 0.55], [s[0] + Math.cos(a) * l * 0.6, s[1] + Math.sin(a) * l * 0.6, w * 0.5], [s[0] + Math.cos(a) * l, s[1] + Math.sin(a) * l, 1]], i % 3 === 2 ? B : R, { cut, out: A[0] }); }
    blob(p, [[rx, ry, 8 * k], [...E1, 6 * k], [...T, 2.5]], R, { cut, fur: 1.5 });
  };
  if (!cut) mane(p, [[-20, -6, 1.3], [-8, -9, 1.5], [6, -9, 1.2], [-30, 2, 1.5]], t, B, { a: 3.05, l: 40, w: 10 });
  wing(14, -6, 0.86, true);
  for (const [a, l] of [[2.85, 44], [3.05, 50], [3.25, 48], [3.45, 40]]) blob(p, [[-26, 0, 4], [-26 + Math.cos(a) * l * 0.6, Math.sin(a) * l * 0.6 * -1, 4.5], [-26 + Math.cos(a) * l, -Math.sin(a) * l, 2]], a === 3.05 ? B : A, { cut });
  blob(p, [[-30, 1, 6], [-10, 1, 12], [12, 1, 12], [26, -1, 8]], A, { cut, fur: 1.5, stripe: (u, x, y) => y > 0.25 && Math.sin(u * 14 + y * 5) > 0.72, mark: B[2] });
  for (const s of [0, 1]) { blob(p, [[8 + s * 7, 10, 4], [22 + s * 8, 19, 3], [32 + s * 8, 18, 2]], B, { cut }); if (!cut) for (const a of [-0.5, 0.1, 0.7]) needle(p, 32 + s * 8, 18, a, 0, 11, 4, K, 0.2, WHITE); }
  blob(p, [[30, -4, 10], [38, -3, 8]], A, { cut, fur: 1 }); blob(p, [[45, -2, 4.5], [53, 1, 2.6], [55, 6, 1]], K, { cut, lift: 0.3 });
  if (!cut) { p.line(34, -9, 44, -6, A[0]); p.rect(37, -7, 4, 3, WHITE); p.rect(39, -7, 2, 2, B[1]); }
  wing(4, -4, 1.12, false);
  for (let i = 0; i < 7; i++) { const y = -46 + i * 14, u = (t * 3 + i * 0.37) % 1; p.line(-50 - u * 46 - (i % 3) * 8, y, -26 - u * 46, y, (v) => (i & 1 ? B : A)[v > 0.6 ? 5 : 3]); }
}
