// 갈라진 바닥 — 검은 금 사이로 진홍 빛이 흐르다 식는다. 바닥 층
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, opts, jag } from "./_lib.js";
export const meta = { name: "Crimson fissure", desc: "Floor fissures race outward, glow crimson and cool.", tags: ["blackdragon"], size: [300, 240], origin: [150, 120], duration: 1.1, loop: false, fps: 10, bg: "ground", options: { ...opts } };
export function create() {
  const g = new Rng(13), L = []; let t = 0; for (let i = 0; i < 11; i++) { const a = (i + g.range(-0.25, 0.25)) / 11 * TAU, l = g.range(86, 138), j = jag(g, a, l, 7, 0.6); L.push([j, 1]); for (const k of [2, 4]) L.push([jag(g, a + (g.range(0, 1) > 0.5 ? 0.8 : -0.8), l * 0.36, 3, 0.5).map(([x, y]) => [x + j[k][0], y + j[k][1]]), 0.6]); }
  return { update(dt) { t += dt; }, draw(p) { const e = seg(t, 0.7, 1.08), u = seg(t, -0.05, 0.1), h = seg(t, 0.2, 0.8); if (e >= 1) return; const go = (w, c, from) => { for (const [j, s] of L) { const n = j.length - 1; for (let i = Math.floor(from * n); i < n * u; i++) { const [a, b] = j[i], [d, f] = j[i + 1], th = w * s * (1 - i / n * 0.7); for (let q = 0; q <= 1; q += 0.05) p.circle(a + (d - a) * q, (b + (f - b) * q) * 0.78, th, c); } } }; go(5.4 * (1 - e), N[0], 0); go(3.4 * (1 - h * 0.6) * (1 - e), h > 0.5 ? R[1] : R[3], 0); if (t < 0.5) go(1.6, t < 0.15 ? WHITE : R[5], h); } };
}
