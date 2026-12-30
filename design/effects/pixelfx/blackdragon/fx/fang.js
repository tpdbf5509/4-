// 용아 — 칼끝에 겹친 흑룡의 송곳니가 꿰뚫고 나가며 진홍 나선이 감긴다. 오른쪽으로 230
import { seg, WHITE, Rng } from "../../core/index.js";
import { N, R, G, I, opts, cb, needle, dry, Motes } from "./_lib.js";
export const meta = { name: "Dragon fang thrust", desc: "A giant ivory fang drives forward inside a crimson spiral.", tags: ["blackdragon"], size: [300, 170], origin: [25, 85], duration: 0.46, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(8), m = new Motes(g); let t = 0; m.cone("dot", 200, 0, 0, 0.7, 26, 380, 2.8, [R, G], 0.36, { delay: 0.07 }); m.cone("stone", 190, 0, 0, 0.9, 9, 220, 4.5, [N], 0.36, { delay: 0.07 });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { const h = cb(seg(t, -0.03, 0.1)), e = seg(t, 0.14, 0.42), T = 236 * h; if (e < 1) {
    const coil = (half) => { for (let x = 14; x < T - 20; x += 1.6) { const u = x / 236, a = x * 0.075 - t * 26; if (Math.cos(a) * half < 0 || dry(Math.floor(x / 5), u, e * 1.1, 1)) continue; const y = Math.sin(a) * (44 * (1 - u) + 12) , s = (6.5 * (1 - u) + 2.5) * (1 - e * 0.6); p.circle(x, y, s + 1.2, N[0]); p.circle(x, y, s, half > 0 ? R[3] : R[1]); if (half > 0) p.circle(x, y - s * 0.3, s * 0.45, R[5]); } }; coil(-1);
    p.shade(0, -34, T + 2, 34, (x, y, q) => { const u = x / 236, c = 9 * Math.sin(u * 2.6), w = 27 * (1 - (x / T) ** 1.7) * (1 - e * 0.85) * Math.min(1, 0.15 + x / 46) + 0.4, v = (y - c + 6) / w; if (Math.abs(v) > 1 || x > T) return; if (dry(Math.floor(y / 2), u * 2, e * 0.9, 2)) return; q.a = 1; q.c = v < -0.84 || v > 0.86 ? N[0] : v < -0.5 ? WHITE : v < 0.05 ? I[5] : v < 0.4 ? (u < 0.18 ? G[4] : I[4]) : v < 0.66 ? (u < 0.25 ? G[3] : I[3]) : R[4]; }); coil(1);
    if (t < 0.16) { const k = 1 - t / 0.16; for (let i = 0; i < 7; i++) needle(p, T, 2, (i - 3) * 0.34, 0, 62 * (1.2 - k * 0.5), 12 * k, i % 2 ? G : R, 0.1, WHITE); } } m.draw(p); } };
}
