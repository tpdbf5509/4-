// 용의 턱 — 먹에서 솟은 거대한 머리가 입을 벌렸다가 표적(기준점)을 물어 닫는다. 닫히는 칸은 9
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { drake, needle, melt, Motes, N, R, G, I, opts, cb, tongue } from "./_lib.js";
export const meta = { name: "Dragon bite", desc: "A huge black dragon head surges out of ink, opens and snaps shut.", tags: ["blackdragon"], size: [420, 340], origin: [230, 180], duration: 0.8, loop: false, fps: 24, bg: "ground", options: { ...opts, k: 1.7 } };
const AT = 9 / 24;
export function create(o) {
  const g = new Rng(4), m = new Motes(g); let t = 0, done = 0;
  return { update(dt) { t += dt; if (!done && t >= AT) { done = 1; m.burst("dot", 0, 0, 34, 420, 60, 3, [R, G], 0.34, { g: 200 }); m.burst("stone", 0, 0, 12, 260, 120, 5, [N], 0.36); } m.update(dt); },
    draw(p) {
      const a = cb(seg(t, 0, AT * 0.75)), e = seg(t, AT + 0.12, 0.78), open = t < AT - 0.09 ? cb(seg(t, 0, 0.16)) * 1.15 : Math.max(0, 1.15 * (1 - seg(t, AT - 0.09, AT) ** 2)), cut = t < 0.08 ? melt(1 - t / 0.08) : melt(e), x = -46 * o.k - 60 * (1 - a) + 12 * seg(t, AT - 0.09, AT);
      if (e >= 1) return;
      if (t < 0.5) for (let i = 0; i < 9; i++) tongue(p, x - 6, -8 + (i - 4) * 9, Math.PI + (i - 4) * 0.17, (60 + 26 * Math.sin(i * 2.3 + t * 20)) * a * (1 - e), 25 * (1 - e), 0.4 * (i % 2 ? 1 : -1), i % 3 ? N : R);
      drake(p, x, -6, o.k, { open, t: t * 2.5, cut, mane: e < 0.3 ? 1 : 0 });
      const v = seg(t, AT, AT + 0.2); if (t >= AT && v < 1) for (let i = 0; i < 12; i++) needle(p, 0, 0, i / 12 * TAU + 0.2, 16 + 60 * v, (i % 3 ? 74 : 128) * (0.7 + 0.4 * cb(v)), (i % 3 ? 8 : 13) * (1 - v), i % 2 ? R : G, 0.3, WHITE);
      if (t >= AT && t < AT + 0.06) p.circle(0, 0, 24, WHITE); m.draw(p);
    } };
}
