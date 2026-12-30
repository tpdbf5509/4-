// 흑염 폭발 — 검은 불꽃과 진홍 불꽃이 혀처럼 솟고, 낮은 진홍 고리가 바닥을 훑고, 비늘이 튄다
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, I, opts, cb, inn, needle, tongue, Motes, dry } from "./_lib.js";
export const meta = { name: "Black flame burst", desc: "Tongues of black and crimson fire erupt over a crimson shock ring.", tags: ["blackdragon"], size: [380, 330], origin: [190, 235], duration: 0.85, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(11), m = new Motes(g); let t = 0; m.burst("dot", 0, -10, 46, 460, 330, 3, [R, R, G], 0.7, { sy: 0.45, floor: 40 }); m.burst("stone", 0, -8, 20, 330, 300, 6, [N], 0.8, { sy: 0.45, g: 720, floor: 36, drag: 1 });
  const T = Array.from({ length: 31 }, (_, i) => { const u = i / 30, a = -Math.PI * (0.04 + u * 0.92); return { x: Math.cos(a) * 34, y: Math.sin(a) * 6 + g.range(-6, 14), a: a + g.range(-0.1, 0.1), l: (92 + 70 * Math.sin(u * Math.PI)) * g.range(0.7, 1.15), w: g.range(18, 32), c: g.range(-0.9, 0.9), C: i % 5 < 3 ? R : N, d: g.range(0, 0.07) }; }).sort((a, b) => (a.C === N ? 0 : 1) - (b.C === N ? 0 : 1) || a.y - b.y);
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const rg = (half) => { const u = seg(t, 0, 0.42); if (u >= 1) return; const r = 40 + 138 * cb(u), w = 26 * (1 - u) + 2; p.shade(-r - 2, -r * 0.45 - 4, r + 2, r * 0.45 + 4, (x, y, q) => { if (y * half < 0) return; const d = Math.hypot(x, y / 0.42); if (d > r || d < r - w) return; const v = (r - d) / w; if (dry(Math.floor(Math.atan2(y, x) * 14), v, u * 0.9, 2)) return; q.a = 1; q.c = v < 0.14 ? WHITE : v < 0.34 ? R[4] : v < 0.62 ? R[3] : v < 0.8 ? R[1] : N[0]; }); };
    rg(-1);
    for (const q of T) { const a = cb(seg(t, q.d, q.d + 0.13)), e = seg(t, 0.24 + q.d, 0.74); if (a < 0.2 || e >= 1) continue; tongue(p, q.x * (1 + e * 0.8), q.y - 26 * e, q.a, q.l * a * (1 - e * 0.25), q.w * (1 - e) ** 0.7, q.c * (1 + e), q.C, e * 0.75); }
    if (t < 0.09) { const k = 1 - t / 0.09; for (let i = 0; i < 9; i++) needle(p, 0, -12, -Math.PI * (0.06 + i / 8 * 0.88), 0, 150 * (1.1 - k * 0.4), 17 * k, R, 0.12, WHITE); for (let i = 0; i < 14; i++) needle(p, 0, -6, i / 14 * TAU, 0, (i % 2 ? 78 : 54) * (1.1 - k * 0.3), 22 * k, G, 0, WHITE); }
    rg(1); m.draw(p); } };
}
