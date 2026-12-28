// 꽃잎 소용돌이 — 흑백 꽃잎이 두 갈래로 감겨 오르고 유리 조각이 섞여 반짝인다.
import { Rng, clamp, TAU, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY } from "./_lib.js";
export const meta = { name: "Rose wind", desc: "Black and white petals spiral up in two arms with glinting glass.", tags: ["checkmater"], size: [400, 370], origin: [200, 240], duration: 1.5, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 5 } };
const list = (seed) => { const R = new Rng(seed); return Array.from({ length: 150 }, (_, i) => ({ arm: i & 1, a: R.range(-0.5, 0.5), at: R.range(0, 0.42), l: R.range(0.6, 1), r: R.range(60, 162), z: R.range(20, 150), s: R.range(4.5, 10), v: R.range(5, 8), g: i % 9 === 0, k: R.range(0, TAU) })); };
let memo = {};
function layer(p, t, o, far) {
  const L = (memo[o.seed] ??= list(o.seed));
  for (const q of L) {
    const u = (t - q.at) / q.l; if (u <= 0 || u >= 1) continue;
    const e = 1 - (1 - u) ** 2, a = q.arm * Math.PI + q.a + e * q.v, r = 14 + q.r * e; if (Math.sin(a) < 0 !== far) continue;
    const x = Math.cos(a) * r, y = Math.sin(a) * r * SY - q.z * u, s = q.s * clamp((1 - u) * 3.5) * clamp(u * 8 + 0.3), C = q.g ? G : q.arm ? K : I, th = a + Math.PI / 2 + Math.sin(t * 9 + q.k) * 0.6, c = Math.cos(th), n = Math.sin(th), flat = 0.25 + 0.4 * Math.abs(Math.sin(t * 8 + q.k));
    if (s < 1) continue;
    if (q.g) { p.poly([[x, y - s], [x + s * 0.6, y + s * 0.5], [x - s * 0.7, y + s * 0.3]], Math.sin(t * 25 + q.k) > 0.3 ? WHITE : C[4]); continue; }
    p.shade(x - s, y - s, x + s, y + s, (px, py, out) => { const m = ((px - x) * c + (py - y) * n) / s, v = (-(px - x) * n + (py - y) * c) / (s * flat), d = m * m + v * v * (1 + m * 0.7); if (d > 1) return; out.c = d > 0.72 ? C[1] : v < -0.1 ? C[5] : v < 0.4 ? C[4] : C[3]; out.a = 1; });
  }
}
export const drawBack = (p, t, o) => layer(p, t, o, true);
export const draw = (p, t, o) => layer(p, t, o, false);
