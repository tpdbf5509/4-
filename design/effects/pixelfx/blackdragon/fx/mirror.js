// 거울처럼 갈라진 수면에서 솟는 거대한 역방향 참격 — 아래에서 위로 부푸는 진홍 초승달과 검은 거울 조각
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, I, opts, cb, dry, Motes, tongue } from "./_lib.js";
export const meta = { name: "Mirror cut", desc: "A giant inverted crescent erupts upward out of black mirror shards.", tags: ["blackdragon"], size: [520, 420], origin: [260, 330], duration: 0.75, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(31), m = new Motes(g); let t = 0; m.burst("dot", 0, -10, 50, 520, 420, 3, [N, N, R, N, R, G], 0.65, { sy: 0.35, floor: 60 });
  const S = Array.from({ length: 34 }, (_, i) => { const a = g.range(0, TAU), r = g.range(20, 190); return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.5, vx: Math.cos(a) * g.range(20, 190), vz: g.range(260, 620), s: g.range(8, 24), w: g.range(0, TAU), v: g.range(-7, 7), k: g.range(0.3, 0.8) }; }).sort((a, b) => a.y - b.y);
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const e = seg(t, 0.3, 0.72), Q = 90 + 170 * cb(seg(t, -0.03, 0.22)); if (e >= 1) return;
    p.shade(-250, -300, 250, 40, (x, y, q) => { const X = x / 0.92, Y = (y - 22) / 1.12, r = Math.hypot(X, Y), a = Math.atan2(-Y, X), u = a / Math.PI; if (u < 0 || u > 1 || r > Q) return; const w = 92 * Math.sin(u * Math.PI) ** 0.8 * (1 - 0.3 * e), v = (Q - r) / w; if (v > 1) return; if (dry(Math.floor(r / 3), u * 1.4, e * (0.5 + v * 0.8) + (v > 0.35 ? v * 0.22 : 0), 6)) return; q.a = 1; q.c = v < 0.03 ? WHITE : v < 0.07 ? R[5] : v < 0.12 ? R[4] : v < 0.19 ? R[3] : v < 0.23 ? R[1] : Math.sin(r * 0.8 + u * 20) > 0.7 ? N[3] : N[0]; });
    for (const b of S) { const x = b.x + b.vx * t, y = b.y - b.vz * t + 760 * t * t, k = b.s * (1 - seg(t, 0.45, 0.74)), a = b.w + b.v * t; if (k < 2) continue; const P = [0, 2.2, 3.9].map((q) => [x + Math.cos(a + q) * k, y + Math.sin(a + q) * k * b.k]); p.poly(P, N[1]); for (let i = 0; i < 3; i++) p.line(...P[i], ...P[(i + 1) % 3], i ? N[3] : R[3]); p.line(P[0][0], P[0][1], (P[1][0] + P[2][0]) / 2, (P[1][1] + P[2][1]) / 2, N[4]); }
    m.draw(p); } };
}
