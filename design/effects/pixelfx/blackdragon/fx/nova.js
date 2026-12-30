// 흑염 대폭발 — 하늘까지 치솟는 검은 불기둥과 진홍 불꽃 왕관. 큰 마무리의 사람 뒤에 깔린다
import { seg, TAU, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, tongue, Motes, dry } from "./_lib.js";
export const meta = { name: "Black inferno", desc: "A towering crown of black fire with crimson cores and flying embers.", tags: ["blackdragon"], size: [680, 600], origin: [340, 470], duration: 1, loop: false, fps: 18, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(41), m = new Motes(g); let t = 0; m.burst("dot", 0, -20, 90, 640, 620, 3.4, [R, R, G], 0.9, { sy: 0.5, floor: 60 }); m.burst("stone", 0, -10, 34, 460, 520, 7, [N], 0.95, { sy: 0.45, g: 800, floor: 60, drag: 1 });
  const T = []; for (const [n, l, w, C, sp, d] of [[25, 330, 62, N, 118, 0], [23, 270, 44, R, 100, 0.02], [17, 190, 38, N, 84, 0.05], [15, 150, 30, R, 66, 0.07], [5, 96, 20, G, 34, 0.09]]) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, a = -Math.PI * (0.06 + u * 0.88); T.push({ x: Math.cos(a) * sp, y: g.range(-10, 16), a: a + g.range(-0.12, 0.12), l: l * (0.5 + 0.5 * Math.sin(u * Math.PI) ** 1.5) * g.range(0.72, 1.12), w: w * g.range(0.7, 1.1), c: g.range(-1, 1), C: C === R && i % 2 ? N : C, d: d + g.range(0, 0.06) }); }
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const u = seg(t, 0, 0.5); if (u < 1) { const r = 70 + 262 * cb(u), w = 46 * (1 - u) + 3; p.shade(-r - 2, -r * 0.42 - 2, r + 2, r * 0.42 + 2, (x, y, q) => { const d = Math.hypot(x, y / 0.4); if (d > r || d < r - w) return; const v = (r - d) / w; if (dry(Math.floor(Math.atan2(y, x) * 18), v, u * 0.85, 2)) return; q.a = 1; q.c = v < 0.15 ? R[5] : v < 0.4 ? R[4] : v < 0.65 ? R[3] : v < 0.85 ? R[1] : N[0]; }); }
    for (const q of T) { const a = cb(seg(t, q.d, q.d + 0.17)), e = seg(t, 0.34 + q.d, 0.95); if (a < 0.15 || e >= 1) continue; tongue(p, q.x * (1 + e * 0.5), q.y - 60 * e, q.a, q.l * a * (1 - e * 0.15) * (1 + 0.05 * Math.sin(t * 26 + q.c * 9)), q.w * (1 - e) ** 0.6, q.c * (1 + e) + 0.18 * Math.sin(t * 17 + q.c * 12), q.C, e * 0.8); }
    m.draw(p); } };
}
