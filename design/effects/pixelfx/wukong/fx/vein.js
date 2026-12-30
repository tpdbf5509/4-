// 금맥 — 바닥이 갈라지며 틈마다 녹은 금이 번쩍 흐르다 식는다. 바닥 층.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Vein", desc: "Cracks race out and fill with molten gold that cools to black.", tags: ["wukong"], size: [220, 150], origin: [110, 75], duration: 1.1, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), A = ramp(o), L = []; let t = 0;
  for (let i = 0; i < 9; i++) { const a = (i + R.range(-0.2, 0.2)) / 9 * TAU, l = R.range(66, 98), j = jag(R, a, l, 6, 0.55); L.push({ j, w: 1 }); for (const k of [2, 4]) if (R.range(0, 1) > 0.25) L.push({ j: jag(R, a + (R.range(0, 1) > 0.5 ? 0.8 : -0.8), l * 0.34, 3, 0.5).map(([x, y]) => [x + j[k][0], y + j[k][1]]), w: 0.6, d: k / 6 }); }
  const line = (p, q, u, e, w, c) => { const n = q.j.length - 1; for (let i = 0; i < n; i++) { const f = i / n; if (f > u) return; if (f < e) continue; const [x0, y0] = q.j[i], [x1, y1] = q.j[i + 1], k = clamp((u - f) * n), th = Math.max(0.6, w * q.w * (1 - f * 0.75)); for (let s = 0; s <= 1.001; s += 0.06) { const v = s * k; p.circle(x0 + (x1 - x0) * v, (y0 + (y1 - y0) * v) * SY, th, c); } } };
  return { update(dt) { t += dt; }, draw(p) { const e = seg(t, 0.75, 1.08); if (e >= 1) return;
    for (const q of L) line(p, q, seg(t, (q.d || 0) * 0.1, 0.1 + (q.d || 0) * 0.1), 0, 4 * (1 - e), K[0]);
    const h = seg(t, 0.25, 0.8); for (const q of L) line(p, q, seg(t, (q.d || 0) * 0.1, 0.1 + (q.d || 0) * 0.1), h, 2.6 * (1 - h * 0.6), (h > 0.35 ? C : A)[h > 0.5 ? 2 : 3]); if (t < 0.5) for (const q of L) line(p, q, seg(t, 0, 0.1), h * 1.3, 1.1, t < 0.24 ? WHITE : A[5]); } };
}
