// 용의 왼손 — 비늘 덮인 손이 정면을 할퀴고 세 줄 발톱 자국이 남는다. 오른쪽을 본다
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, G, I, opts, cb, blob, needle, dry, melt, Motes } from "./_lib.js";
export const meta = { name: "Dragon claw", desc: "A scaled dragon hand rakes forward leaving three gashes.", tags: ["blackdragon"], size: [330, 380], origin: [70, 215], duration: 0.5, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(3), m = new Motes(g); let t = 0; m.cone("dot", 90, -10, 0.5, 0.9, 30, 380, 2.8, [R, G], 0.42, { delay: 0.08 }); m.cone("stone", 90, -10, 0.5, 0.9, 10, 260, 4.5, [N], 0.42, { delay: 0.08 });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const h = cb(seg(t, 0, 0.13)), e = seg(t, 0.15, 0.48);
    if (e < 1) for (let i = 0; i < 4; i++) { const r0 = 78 + i * 34, w = 15 - Math.abs(i - 1.5) * 2; p.shade(-40, -210, 235, 160, (x, y, q) => { const X = x + 20, Y = y + 20, r = Math.hypot(X, Y), a = Math.atan2(Y, X), u = (a + 1.15) / 2.1; if (u < 0 || u > h) return; const v = Math.abs(r - r0) / (w * Math.sin(Math.min(1, u * 0.95 + 0.03) * Math.PI) ** 0.7 * (1 - 0.5 * e) + 0.1); if (v > 1 || dry(Math.floor(r / 2), u * 2, e * 1.1, i)) return; q.a = 1; q.c = v < 0.07 ? WHITE : v < 0.16 ? R[4] : v < 0.27 ? R[3] : v < 0.7 ? N[0] : N[2]; }); }
    const z = seg(t, 0.14, 0.34), a = -1.15 + 2.1 * h; if (z < 1) { const cut = melt(z), P = (r, b) => [-20 + Math.cos(b) * r, -20 + Math.sin(b) * r]; blob(p, [[-34, -8, 13], [...P(44, a - 0.35), 13], [...P(92, a - 0.2), 15], [...P(122, a - 0.16), 17]], N, { cut, lift: -0.06 }); if (!cut) for (let i = 0; i < 4; i++) { const [x, y] = P(76 + i * 32, a + 0.1 + (i === 1 || i === 2 ? 0.08 : 0)); blob(p, [[...P(112 + i * 7, a - 0.12), 7.5], [x, y, 5.5]], N, { lift: 0 }); needle(p, x, y, a + 1.25, 0, 32, 10, G, 0.2, WHITE); } } m.draw(p); } };
}
