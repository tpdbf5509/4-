// 네 갈래 방어선용 새 이펙트(12월 21일): 처형탄이 꽂히는 붉은 X 균열 폭발.
import { Particles, Lights, P, Rng, fit, WHITE, clamp } from "../../core/index.js";

export const meta = {
  name: "Execute burst",
  desc: "A dark pinch sucks in, then crimson rays cross in an X round a white core, a shock ring races out, sparks spray everywhere and red flecks rain down.",
  tags: ["impact", "hit", "critical", "one-shot"],
  size: [184, 156],
  origin: [86, 88],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ["#1a0610", "#4a0d1e", "#8c1a2e", "#c8344a", "#e8707a", "#f6b8b8", "#ffffff"], seed: 4 },
};

function ray(p, a, L, w, C, from = 0) {
  const c = Math.cos(a), s = Math.sin(a);
  for (let d = from * L; d <= L; d += 0.5) {
    const u = d / L, hw = w * Math.pow(1 - u, 1.4);
    const col = u < 0.22 ? WHITE : u < 0.5 ? C[5] : u < 0.8 ? C[4] : C[3];
    p.px(c * d, s * d, col);
    if (hw > 0.45) for (let o = 0.5; o <= hw; o += 0.5) for (const e of [-o, o]) p.px(c * d - s * e, s * d + c * e, u < 0.22 && o < 1 ? C[5] : C[3]);
  }
}

export function create(o) {
  const C = fit(o.palette, 7), R = new Rng(o.seed), floor = () => 30;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[6], C[5], C[4], C[2]] }), lights = new Lights();
  const T0 = 0.08, tilt = R.range(-0.12, 0.12);
  const rays = [0.78, 0.78 + Math.PI, -0.78, -0.78 + Math.PI].map((a, i) => ({ a: a + tilt, L: R.range(46, 58) * (i % 2 ? 0.8 : 1) }));
  let t = 0, fired = false;
  return {
    update(dt) {
      t += dt;
      if (!fired && t >= T0) {
        fired = true;
        lights.add(0, 0, 60, C[4], 0.9, 0.3);
        lights.add(0, 0, 22, C[5], 0.8, 0.12);
        for (let i = 0; i < 26; i++) {
          const a = R.range(0, Math.PI * 2), v = R.range(160, 380);
          ps.spawn(P.SPARK, 0, 0, Math.cos(a) * v, Math.sin(a) * v - 50, R.range(0.25, 0.5), WHITE, 1, R.range(0, 0.03));
        }
        for (let i = 0; i < 14; i++) {
          const a = R.range(-Math.PI, 0), v = R.range(60, 150);
          ps.spawn(P.GRIT, R.range(-6, 6), 0, Math.cos(a) * v, Math.sin(a) * v, R.range(0.4, 0.7), R.pick([C[4], C[3], C[3], C[2]]), 1);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    draw(p) {
      if (t >= meta.duration) return;
      if (t < T0) {
        const k = t / T0;
        p.ring(0, 0, 22 * (1 - k) + 3, 2, C[1], 0.7);
        p.ring(0, 0, 14 * (1 - k) + 2, 1, C[3], 0.8);
        p.px(0, 0, C[5]);
      } else {
        const s = t - T0;
        if (s < 0.07) { for (const r of rays) ray(p, r.a, r.L, 4.2, C); p.circle(0, 0, 4, WHITE); }
        else if (s < 0.14) { for (const r of rays) ray(p, r.a, r.L * 1.15, 2.2, C, 0.12); p.circle(0, 0, 2, WHITE); }
        else if (s < 0.24) for (const r of rays) ray(p, r.a, r.L * 1.25, 0.6, [C[0], C[1], C[2], C[3], C[3], C[3]], 0.45);
        const k = clamp(s / 0.32, 0, 1);
        if (k < 1) { p.ring(0, 0, 10 + 56 * k, 1, k < 0.4 ? C[5] : C[3], 1 - k); p.ring(0, 0, 6 + 34 * k, 1, C[2], 0.6 * (1 - k)); }
        const pop = Math.exp(-s / 0.06);
        if (pop > 0.02) { p.glow(0, 0, 34, C[3], 0.45 * pop); p.glow(0, 0, 10, WHITE, 0.25 * pop); }
      }
      ps.draw(p);
      lights.draw(p);
    },
  };
}
