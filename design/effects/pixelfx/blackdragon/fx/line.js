// 눈보다 빠른 칼길 — 가는 흰 선이 먼저 서고, 한 박자 뒤 진홍으로 벌어졌다가 두 조각의 먹으로 갈라져 흩어진다. 왼쪽 끝이 기준, 길이 300
import { seg, WHITE, Rng } from "../../core/index.js";
import { N, R, G, opts, dry, nz, needle, Motes } from "./_lib.js";
export const meta = { name: "Iaido line", desc: "A hair-thin white cut opens into crimson and splits into two strokes of ink.", tags: ["blackdragon"], size: [330, 130], origin: [15, 65], duration: 0.5, loop: false, fps: 24, bg: "ground", options: { ...opts } };
const L = 300;
export function create() {
  const g = new Rng(9), m = new Motes(g); let t = 0, on = 0;
  return { update(dt) { t += dt; if (!on && t > 0.05) { on = 1; for (let i = 0; i < 40; i++) { const x = g.range(10, L - 10), s = g.range(0, 1) > 0.5 ? 1 : -1; m.add(i % 5 ? "dot" : "stone", x, 0, g.range(60, 260), s * g.range(30, 190), i % 5 ? 2.2 : 3.6, i % 5 ? (i % 7 ? R : G) : N, g.range(0.16, 0.36), { g: 80 }); } } m.update(dt); },
    draw(p) {
      const f = t * 24, e = seg(t, 0.17, 0.5), gap = 11 * e ** 0.8, H = f < 1 ? 1.4 : f < 2 ? 15 : 13 * (1 - 0.4 * e); if (e >= 1) return;
      p.shade(-6, -32, L + 6, 32, (x, y, q) => {
        const u = x / L; if (u < 0 || u > 1) return; const lens = Math.min(1, u * 5, (1 - u) * 2.2) ** 0.6, s = y < 0 ? -1 : 1, d = Math.abs(y - s * gap * lens) , h = H * lens * (0.8 + 0.2 * Math.sin(u * 17)); if (gap > 1 && Math.abs(y) < gap * lens) { if (Math.abs(y) < 1 && e < 0.25) { q.a = 1; q.c = R[5]; } return; }
        const v = d / Math.max(0.8, h); if (v > 1) return; if (f >= 3 && dry(Math.floor(y / 1.7), u, e * (0.55 + v * 0.7) + (v > 0.6 ? 0.12 : 0), 5)) return;
        q.a = 1; q.c = f < 1 ? WHITE : v < (f < 3 ? 0.45 : 0.14) ? WHITE : v < 0.3 ? R[5] : v < 0.46 ? R[4] : v < 0.64 ? R[3] : v < 0.76 ? R[1] : N[nz(Math.floor(x / 3), Math.floor(y / 2)) > 0.7 ? 2 : 0];
      });
      if (f >= 1 && f < 6) for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = 26 + i * 22 + nz(i) * 14, k = 1 - (f - 1) / 5; needle(p, x, s * 4, s * (0.75 + nz(i, 2) * 0.5), 4, (18 + nz(i, 3) * 26) * (0.6 + 0.4 * (1 - k)), 6 * k, i % 3 ? R : N, 0.2, R[5]); }
      m.draw(p);
    } };
}
