// 흑기사의 폭발 — 말머리가 검게 솟구쳐 울부짖듯 커졌다가 도트로 흩어지고, 금빛 창이 둘레를 꿰뚫는다.
import { Rng, rand, seg, WHITE, TAU } from "../../core/index.js";
import { G, K, I, PALETTE, cb, glyph, square, needle, Chips } from "./_lib.js";
export const meta = { name: "Night burst", desc: "A black horse head rears out of the floor inside a crown of lances, then tears into pixels.", tags: ["checkmater"], size: [390, 380], origin: [190, 270], duration: 1.3, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 7 } };
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R); let t = 0, gone = 0;
  const N = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * TAU + R.range(-0.1, 0.1), l: R.range(80, 160), w: R.range(7, 13), at: R.range(0, 0.09), g: i % 3 === 0 }));
  ch.burst("dot", 0, -30, 60, 460, 260, 3, [G, K], 0.7); ch.burst("stone", 0, -10, 24, 260, 260, 8, [K, K, G], 0.9);
  return {
    update(dt) { t += dt; ch.update(dt); if (!gone && t > 0.46) { gone = 1; ch.burst("stone", 0, -90, 30, 220, 150, 7, [K], 0.7, { floor: 14 }); ch.burst("dot", 0, -90, 40, 300, 160, 3, [K, G], 0.6); } },
    drawBack(p) { for (const n of N) { const u = seg(t, n.at, n.at + 0.42); if (u <= 0 || u >= 1) continue; const s = Math.sin(n.a); needle(p, 0, -34 + s * 8, Math.atan2(s * 0.8, Math.cos(n.a)), 20 + 90 * u * u, n.l * (0.35 + 0.65 * cb(u * 2.4)), n.w * (1 - u * u), n.g ? G : K, 0.7, n.g ? WHITE : K[0]); } },
    draw(p) {
      const s = seg(t, 0, 0.5); if (s < 1) { square(p, 0, 0, 20 + 120 * cb(s), 10 * (1 - s), K, Math.PI / 4); square(p, 0, 0, 10 + 90 * cb(s), 5 * (1 - s), G, Math.PI / 4); }
      const up = cb(seg(t, 0, 0.14)), e = seg(t, 0.4, 0.72);
      if (e < 1) { const h = 172; glyph(p, "knight", -14, 22 + 150 * (1 - up), h, [K[0], K[0], K[0], K[1], K[2], K[3]], { rim: t < 0.1 ? WHITE : K[5], white: t > 0.02 && t < 0.07, keep: (x, y) => y + 150 * (1 - up) < -10 && rand(x >> 2, y >> 2, 3) > e * 1.15 - (h + y) / h * 0.35 });
        if (up > 0.9 && e < 0.4) { p.poly([[2, -112], [18, -106], [6, -101]], G[5]); p.rect(8, -107, 4, 3, WHITE); } }
      if (t < 0.09) for (let i = 0; i < 6; i++) needle(p, 0, -40, (i / 6) * TAU + 0.3, 0, 120, 26 * (1 - t / 0.1), I);
      ch.draw(p);
    },
  };
}
