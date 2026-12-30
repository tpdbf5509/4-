// 큰 폭발 — 금빛 칼날 해바라기가 두 겹으로 터지고 진홍 불꽃 혀와 상운이 뒤를 받친다. 꽃잎과 금박이 멀리 흩날린다. 옆에서 본 꼴(땅 위).
import { Rng, seg, WHITE, TAU } from "../../core/index.js";
import { G, C, P, W, K, ramp, opts, cb, inn, needle, hoop, curl, glint, Motes } from "./_lib.js";
export const meta = { name: "Bloom", desc: "A grand two-layer burst of golden blades, crimson flame tongues, clouds and petals.", tags: ["wukong"], size: [430, 380], origin: [215, 250], duration: 0.85, loop: false, fps: 24, bg: "ground", options: { ...opts, seed: 5 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o), B = o.crim ? G : C; let t = 0, n = 0;
  m.burst("petal", 0, -40, 26, 420, 300, 5.4, [P, B], 0.85, { sy: 0.6 }); m.burst("leaf", 0, -40, 30, 480, 340, 4.6, [G], 0.85, { sy: 0.6 }); m.burst("dot", 0, -30, 40, 560, 380, 3.4, [A, B], 0.7, { sy: 0.6 }); m.burst("stone", 0, -8, 14, 380, 330, 6.4, [K], 0.8, { sy: 0.4, g: 820, floor: 34, drag: 1 });
  const fan = (N, l0, l1, w, Rs, d) => Array.from({ length: N }, (_, i) => { const a = Math.PI + (i + 0.5) / N * Math.PI; return { a: a + R.range(-0.05, 0.05), l: R.range(l0, l1) * (0.72 + 0.28 * Math.sin((i + 0.5) / N * Math.PI)), w: w * R.range(0.8, 1.2), R: Rs[i % Rs.length], d: d + R.range(0, 0.03) }; });
  const back = fan(17, 150, 215, 24, [B, B, A], 0.02), front = fan(13, 92, 140, 20, [A, A, G], 0), low = fan(9, 60, 90, 17, [B, A], 0.04);
  const blades = (p, L, e0, e1) => { for (const b of L) { const a = seg(t, b.d, b.d + 0.12), f = seg(t, e0 + b.d, e1 + b.d); if (a > 0 && f < 1) needle(p, Math.cos(b.a) * 12, 4 + Math.sin(b.a) * 6, b.a, b.l * 0.85 * inn(f), b.l * cb(a) * (1 + 0.06 * f), b.w * (1 - f * 0.75), b.R, 0.38, t < 0.08 ? WHITE : b.R[6]); } };
  return { update(dt) { t += dt; m.update(dt); if (n < 18 && t > 0.08 + n * 0.022) { m.add(n % 2 ? "petal" : "leaf", R.range(-130, 130), -R.range(20, 160), R.range(-40, 40), -R.range(40, 140), 4, n % 2 ? P : G, 0.5, { g: 60 }); n++; } }, draw(p) {
    const u = seg(t, 0, 0.55); for (const h of [-1]) hoop(p, 0, 8, 60 + 145 * cb(u), 16 * (1 - u) + 1, 0.36, A, { n: 18, gap: u * 0.85, rot: u, half: h });
    const c = seg(t, 0.03, 0.75); for (let i = 0; i < 10; i++) { const s = i & 1 ? 1 : -1, k = i >> 1, d = 40 + k * 34, z = (30 - k * 3.4) * (c < 0.25 ? 0.4 + c * 2.4 : 1 - (c - 0.25) / 0.75); if (c > 0 && z > 3) curl(p, s * d * (0.65 + 0.5 * cb(c)), 12 - Math.max(0, 3 - k) * 5 - c * 14, z, s, k % 2 ? W : (i % 4 ? W : P), { rot: c * 2.4, open: 1 - c * 0.3, th: 3 }); }
    blades(p, back, 0.24, 0.6); blades(p, front, 0.18, 0.5); blades(p, low, 0.14, 0.42);
    if (t < 0.12) { const r = 46 * cb(t / 0.05) * (1 - inn(t / 0.12)); if (r > 2) { p.ellipse(0, -4, r * 1.6, r * 0.8, A[4]); p.ellipse(0, -4, r * 1.25, r * 0.6, WHITE); } }
    hoop(p, 0, 8, 60 + 145 * cb(u), 16 * (1 - u) + 1, 0.36, A, { n: 18, gap: u * 0.85, rot: u, half: 1 });
    for (const [x, y, d] of [[-92, -92, 0.12], [104, -70, 0.18], [28, -168, 0.1], [-40, -140, 0.24], [150, -30, 0.26], [-150, -36, 0.22]]) { const g = seg(t, d, d + 0.26); if (g > 0 && g < 1) glint(p, x, y, 26 * Math.sin(g * Math.PI), A); }
    m.draw(p); } };
}
