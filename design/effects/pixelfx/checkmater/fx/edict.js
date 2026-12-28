// 칙령 — 하늘에서 칸 무늬 빛기둥이 꽂히고 그 속으로 왕관이 떨어져 박힌다.
import { Rng, seg, lerp, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, SY, cb, square, needle, crown, tile, Chips } from "./_lib.js";
export const meta = { name: "Edict", desc: "A checkered shaft of light nails the floor and a crown drops down it.", tags: ["checkmater"], size: [350, 450], origin: [175, 330], duration: 1.2, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 2 } };
const HIT = 0.13, TOP = -268;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0, hit = 0;
  return {
    update(dt) { t += dt; ch.update(dt); if (!hit && t >= HIT) { hit = 1; ch.burst("dot", 0, -8, 50, 380, 380, 3, [G], 0.6); ch.burst("tile", 0, -6, 22, 240, 280, 8, [K, I, G], 0.85); } if (t > HIT && t < 0.6 && R.chance(0.6)) ch.add("dot", R.range(-30, 30), R.range(-20, 4), 0, -R.range(180, 420), 3, G, 0.4, { g: 0, drag: 0 }); },
    drawBack(p) { const u = seg(t, HIT, HIT + 0.08), e = seg(t, 0.62, 0.86); if (t > HIT && e < 1) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) tile(p, i * 30, j * 30 * SY, 28 * (1 - e), (6 + ((i * 7 + j * 5 + 20) % 5) * 3) * u * (1 - e), (i + j) & 1, 6, { cut: 1, rim: t < 0.24 ? WHITE : undefined }); },
    draw(p) {
      const dn = seg(t, 0, HIT) ** 2, e = seg(t, 0.38, 0.72), w = (t < HIT + 0.05 ? 40 : 33) * (1 - e * e) * (0.3 + 0.7 * seg(t, 0, 0.06)), y1 = lerp(TOP + 20, 0, dn);
      if (w > 1.5) {
        // 기둥 — 겉은 흑백 칸이 흘러내리고 속은 희다
        p.shade(-w, TOP, w, y1, (x, y, q) => { const v = Math.abs(x) / w, k = Math.floor((y - t * 520 + 4000) / 13), m = Math.floor(v * 5); q.a = 1; q.c = v > 0.93 ? G[1] : v > 0.86 ? G[4] : v > 0.44 ? ((k + m + (x < 0 ? 1 : 0)) & 1 ? (v > 0.66 ? G[2] : G[3]) : G[5]) : WHITE; });
        if (t >= HIT) p.ellipse(0, 0, w * 1.5, w * 0.6, (d) => (d < 0.6 ? WHITE : d < 0.85 ? G[5] : G[3]));
      }
      const c = seg(t, HIT + 0.02, 0.3); if (c > 0) { const q = seg(t, 0.78, 1.05); if (q < 1) crown(p, 0, lerp(-250, 2, c * c) , 74 * (1 - q * q), 52 * (1 - q * q), G, t > 0.28 && t < 0.34); }
      const s = seg(t, HIT, HIT + 0.34); if (t >= HIT && s < 1) { square(p, 0, 0, 24 + 92 * cb(s), 12 * (1 - s), G); }
      const v = seg(t, 0.3, 0.6); if (v > 0 && v < 1) { square(p, 0, 0, 20 + 96 * cb(v), 9 * (1 - v), K, Math.PI / 4); for (let i = 0; i < 9; i++) needle(p, 0, -20, -Math.PI + (i / 8) * Math.PI, 40 + 40 * v, (i & 1 ? 82 : 118) * (0.5 + 0.6 * cb(v)), 9 * (1 - v), i & 1 ? I : G); }
      ch.draw(p);
    },
  };
}
