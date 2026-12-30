// 칠십이변 둘 — 진홍 줄무늬 금호랑이. 웅크렸다가 앞발을 뻗어 덮치고 입을 벌린다.
import { seg, WHITE } from "../../core/index.js";
import { G, C, K, W, P, ramp, opts, cb, blob, melt, needle, BEAST, mane } from "./_lib.js";
export const meta = { name: "Tiger", desc: "A golden tiger with crimson stripes pounces, jaws open and claws out.", tags: ["wukong"], size: [240, 170], origin: [112, 126], duration: 0.62, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const A = o.crim ? C : BEAST, B = o.crim ? G : C, M = K[0], u = cb(seg(t, 0, 0.16)), e = seg(t, 0.4, 0.62), cut = melt(e), j = seg(t, 0.05, 0.14); if (e >= 1) return;
  const y0 = -40 - 10 * Math.sin(u * Math.PI), D = A.map((_, i) => A[Math.max(0, i - 1)]), st = (f, w = 0.45) => (s, x, y) => Math.sin(s * f + x * 1.8 + y * 2.6) > w + Math.abs(y - 0.1) * 0.35 && y < 0.6;
  const leg = (x, y, kx, ky, tx, ty, r, R) => { blob(p, [[x, y, r], [kx, ky, r * 0.6], [tx, ty, r * 0.44]], R, { cut, stripe: st(6, 0.6), mark: M }); blob(p, [[tx, ty, r * 0.5], [tx + 7, ty + 1, r * 0.46]], R, { cut }); };
  const claw = (x, y, a) => { if (!cut) for (const d of [-0.5, -0.15, 0.2, 0.55]) needle(p, x + 8, y + 1, a + d, 0, 15, 4.5, K, 0.15, WHITE); };
  if (!cut) mane(p, [[-46, y0 - 6, 1.2], [-30, y0 - 14, 1.2], [-12, y0 - 14, 1.3], [6, y0 - 18, 1.5], [22, y0 - 26, 1.7], [32, y0 - 30, 1.4]], t, B, { a: 3.45, l: 30, w: 10 });
  blob(p, [[-42, y0 - 2, 4.5], [-62, y0 - 2, 3.8], [-80, y0 - 14, 3.4], [-88, y0 - 32, 3], [-80, y0 - 42, 2.6]], A, { cut, stripe: (s) => s % 0.6 < 0.24, mark: M });
  leg(-34, y0 + 4, -48 - 8 * u, y0 + 18, -52 - 26 * u, y0 + 40 - 10 * u, 11, D); leg(22, y0 + 2, 34 + 10 * u, y0 + 10 - 12 * u, 38 + 36 * u, y0 + 36 - 50 * u, 10, D); claw(38 + 36 * u, y0 + 36 - 50 * u, -0.35);
  blob(p, [[-38, y0 + 1, 14], [-16, y0 - 1, 11.5], [6, y0 - 2, 15], [24, y0 - 6, 18]], A, { cut, fur: 1, stripe: st(5.4, 0.5), mark: M });
  leg(-40, y0 + 4, -56 - 8 * u, y0 + 20, -62 - 28 * u, y0 + 42 - 6 * u, 13, A); leg(24, y0 + 2, 38 + 8 * u, y0 + 18 - 6 * u, 42 + 40 * u, y0 + 40 - 30 * u, 12, A); claw(42 + 40 * u, y0 + 40 - 30 * u, 0.1);
  // 머리 — 낮게 내민 얼굴, 젖힌 귀, 크게 벌린 입
  const X = 44, Y = y0 - 14;
  blob(p, [[28, y0 - 8, 17], [X - 4, Y, 15]], A, { cut, fur: 3, stripe: st(5, 0.5), mark: M });
  blob(p, [[X - 6, Y - 13, 4.5], [X - 14, Y - 19, 2]], D, { cut }); blob(p, [[X + 2, Y - 13, 4.5], [X - 5, Y - 20, 2]], A, { cut });
  blob(p, [[X, Y + 6, 9], [X + 14, Y + 13 + 6 * j, 6], [X + 21, Y + 14 + 7 * j, 3.6]], A, { cut });                         // 아래턱
  blob(p, [[X + 6, Y + 6, 6], [X + 18, Y + 8 + 2 * j, 4.6]], C, { cut, out: K[0], lift: -0.75 });
  blob(p, [[X, Y - 2, 13], [X + 10, Y - 3, 10.5], [X + 21, Y - 1, 6.8]], A, { cut, stripe: (s, x, y) => (y < -0.35 && Math.sin(s * 13) > 0.45) || (x < -0.5 && Math.sin(y * 11) > 0.3), mark: M });
  blob(p, [[X + 19, Y + 2, 5], [X + 25, Y + 1, 4]], W, { cut, lift: 0.05, out: A[1] }); blob(p, [[X + 28, Y - 3, 2.4]], K, { cut, lift: 0.2 });
  if (!cut) {
    for (const [x, l, w] of [[X + 17, 9, 5], [X + 25, 11, 5]]) needle(p, x, Y + 4, Math.PI / 2 + 0.12, 0, l, w, K, 0.05, WHITE); for (const x of [X + 15, X + 21]) needle(p, x, Y + 13 + 7 * j, -Math.PI / 2 + 0.1, 0, 8, 4.4, K, 0.05, WHITE);
    p.poly([[X + 5, Y - 9], [X + 16, Y - 5], [X + 8, Y - 4]], K[0]); p.poly([[X + 8, Y - 7], [X + 15, Y - 5], [X + 9, Y - 4]], WHITE); p.rect(X + 11, Math.round(Y - 6), 2, 2, B[3]);
    needle(p, X + 8, Y - 6, 3.5, 0, 24 * u, 3.4, B, 0.1, B[5]);
  }
}
