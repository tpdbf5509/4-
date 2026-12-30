// 봉 휘두름의 결 — 초승달 앞머리를 따라 가는 금실이 겹치고 금박과 꽃잎이 흩날린다. 오른쪽을 보고 위에서 아래로.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Flurry", desc: "Fine gold threads race along a crescent and shed gold leaf and petals.", tags: ["wukong"], size: [200, 220], origin: [76, 110], duration: 0.5, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
const AT = 0.17, SW = 1.3;
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0, n = 0;
  const L = Array.from({ length: 7 }, (_, i) => ({ r: 50 + i * 6.2 + R.range(-1, 1), lag: R.range(0, 0.05), len: R.range(0.5, 1.1), w: i === 5 ? 4 : i === 3 ? 3 : 1.6, R: i % 2 ? A : C }));
  return { update(dt) { t += dt; m.update(dt); while (n < 30 && t > n * AT / 30) { const a = -SW + 2 * SW * (n / 30), r = R.range(62, 88), v = R.range(60, 210), c = Math.cos(a), s = Math.sin(a), k = n % 6 === 5 ? "petal" : n % 3 === 0 ? "leaf" : "dot"; m.add(k, c * r, s * r, -s * v + c * 70, c * v + s * 60, k === "petal" ? 4 : k === "leaf" ? 3.2 : 2, k === "petal" ? P : k === "leaf" ? G : n % 2 ? A : C, R.range(0.18, 0.34), { g: 160 }); n++; } },
    draw(p) { for (const q of L) { const h = seg(t, q.lag, AT + q.lag), e = seg(t, AT * 0.6 + q.lag, 0.34 + q.lag * 1.5); if (e >= 1 || h <= 0) continue; const a1 = -SW + 2 * SW * cb(h), a0 = Math.max(-SW, a1 - q.len * 1.9 * (1 - e)); p.arc(0, 0, q.r, (u) => Math.max(1, q.w * u), a0, a1, (u) => q.R[u > 0.85 ? 6 : u > 0.55 ? 5 : u > 0.25 ? 4 : 2]); if (q.w > 3 && h < 1) glint(p, Math.cos(a1) * q.r, Math.sin(a1) * q.r, 9 * (1 - h * 0.5), A); } m.draw(p); } };
}
