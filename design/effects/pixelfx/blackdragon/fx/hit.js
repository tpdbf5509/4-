// 베인 자국 — 휜 초승달 자국 둘이 엇갈려 지나고, 짧은 불꽃 소용돌이가 풀리며 불티가 흩날린다
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, fbm, swirl, Motes } from "./_lib.js";
export const meta = { name: "Cut hit", desc: "Two curved gashes wheel around a small black fire whorl.", tags: ["blackdragon"], size: [190, 170], origin: [95, 85], duration: 0.36, loop: false, fps: 30, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(5), m = new Motes(g); let t = 0; m.burst("dot", 0, 0, 30, 330, 60, 2.6, [N, N, R, N, R, G], 0.34, { sy: 0.8 });
  const moon = (p, rot, ro, th, e) => p.shade(-95, -85, 95, 85, (x0, y0, q) => { const x = x0 + Math.cos(rot) * (ro - 6), y = y0 + Math.sin(rot) * (ro - 6), a = Math.atan2(y, x) - rot, b = Math.atan2(Math.sin(a), Math.cos(a)), u = b / 0.95; if (Math.abs(u) > 1) return; const r = Math.hypot(x, y), w = th * Math.cos(u * Math.PI / 2) ** 0.8 * 1.2, v = (ro - r) / Math.max(0.6, w); if (v < 0 || v > 1 || (e && fbm(u * 5 + 3, v * 3) < e * 0.95)) return; q.a = 1; q.c = v < 0.06 ? WHITE : v < 0.11 ? R[5] : v < 0.19 ? R[4] : v < 0.29 ? R[3] : v < 0.7 ? N[0] : N[2]; });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) { const u = cb(seg(t, -0.03, 0.16)), e = seg(t, 0.1, 0.3); if (e < 1) { swirl(p, 44 * u, 12 + 28 * e, 0.6 + 2.4 * u, { arms: 4, tw: 0.55, e }); const r = 34 + 42 * u; moon(p, -1.15 + u * 0.35, r * 1.35, 19 * (1 - e * 0.5), e); if (t > 0.03) moon(p, 0.95 - u * 0.3, r, 13 * (1 - e * 0.5), e); } m.draw(p); } };
}
