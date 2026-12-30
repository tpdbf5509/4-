// 하늘까지 선 칼길 — 발밑에서 상공까지 한 획. 흰 선 → 진홍으로 벌어짐 → 검은 틈을 사이에 두고 두 갈래 → 닫히며 흩어진다
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, inn, needle, tongue, dry, nz, Motes } from "./_lib.js";
export const meta = { name: "Sky rift", desc: "A vertical cut from the ground to the sky opens a black gap and closes.", tags: ["blackdragon"], size: [240, 440], origin: [120, 405], duration: 0.7, loop: false, fps: 20, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(21), m = new Motes(g); let t = 0; for (let i = 0; i < 44; i++) m.add(i % 5 ? "dot" : "stone", 0, -g.range(0, 330), g.range(-230, 230), -g.range(40, 260), i % 5 ? 2.6 : 5, i % 5 ? (i % 4 ? R : G) : N, g.range(0.3, 0.65), { g: 260, delay: g.range(0, 0.08) });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const f = t * 20, top = 385 * cb(seg(t, -0.02, 0.08)), open = f < 1 ? 0 : cb(seg(t, 0.04, 0.16)) * (1 - inn(seg(t, 0.26, 0.42))), e = seg(t, 0.4, 0.7); if (e < 1) p.shade(-60, -top, 60, 14, (x, y, q) => {
      const v = Math.max(0, -y / 385), sh = Math.sin(Math.min(1, v * 1.06 + 0.05) * Math.PI) ** 0.6, wob = 0, gap = 15 * open * sh, w = (f < 1 ? 2 : 17 * (1 - 0.75 * e)) * sh, d = Math.abs(x - wob); if (d < gap) { q.a = 1; q.c = d < gap - 3 ? N[nz(Math.floor(x / 2), Math.floor(y / 5) + Math.floor(f)) > 0.88 ? 3 : 0] : WHITE; return; }
      const u = (d - gap) / Math.max(1, w); if (u > 1 || dry(Math.floor(x / 2), v * 3, e * 1.1 + (u > 0.6 ? 0.15 : 0), 4)) return; q.a = 1; q.c = f < 1 || u < 0.16 ? WHITE : u < 0.32 ? R[5] : u < 0.5 ? R[4] : u < 0.72 ? R[3] : u < 0.85 ? R[1] : N[0];
    });
    for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.05 + i / 11 * 0.9), k = cb(seg(t, 0.02, 0.12)), z = seg(t, 0.2, 0.55); if (z < 1 && k > 0.3) tongue(p, Math.cos(a) * 16, 0, a, (60 + 34 * nz(i)) * k, 19 * (1 - z), i % 2 ? 0.6 : -0.6, i % 2 ? R : N, z * 0.7); } m.draw(p); } };
}
