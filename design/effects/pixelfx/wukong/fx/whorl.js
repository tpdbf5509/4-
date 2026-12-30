// 일봉멸천 마무리 — 여의봉이 휘돈 자리에 남는 불꽃 소용돌이(바닥에 눕는다). 금빛 · 진홍 불길 여섯 갈래가 돌며 퍼지고 끝마다 상운이 말린다.
import { Rng, seg, WHITE, TAU } from "../../core/index.js";
import { G, C, P, W, ramp, opts, cb, inn, needle, curl, Motes } from "./_lib.js";
export const meta = { name: "Whorl", desc: "Six flame arms spiral outward over the ground with curling clouds at the tips.", tags: ["wukong"], size: [470, 350], origin: [235, 180], duration: 0.92, loop: false, fps: 24, bg: "ground", options: { ...opts, seed: 7 } };
export function create(o) {
  const A = ramp(o), B = o.crim ? G : C, S = 0.7, N = 6, TW = 0.95, m = new Motes(new Rng(o.seed)); let t = 0;
  m.burst("leaf", 0, 0, 26, 520, 60, 4.6, [G], 0.85, { sy: S }); m.burst("petal", 0, 0, 18, 460, 60, 5, [P], 0.85, { sy: S }); m.burst("dot", 0, 0, 30, 600, 60, 3, [A, B], 0.7, { sy: S });
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    const R = 24 + 186 * cb(seg(t, 0, 0.42)), e = seg(t, 0.34, 0.9), hole = 20 + 190 * inn(e) + 40 * e, rot = 0.6 + 3.4 * cb(seg(t, 0, 0.9));
    p.shade(-R - 4, -(R + 4) * S, R + 4, (R + 4) * S, (x, y, q) => {
      const r = Math.hypot(x, y / S); if (r > R || r < hole * 0.72) return; const v = r / R, a = Math.atan2(y / S, x), ph = ((a - rot + v * TAU * TW * 0.5) / TAU * N % N + N) % N, i = Math.floor(ph), f = ph - i;
      const wide = (0.86 * (1 - v ** 2.6) + 0.05) * (1 - e * 0.75) * Math.min(1, (r - hole * 0.72) / 34) + 0.05 * Math.sin(r * 0.22 - t * 40 + i * 2); if (f > wide) return;
      const c = f / wide, K = i % 2 ? B : A; q.c = c < 0.1 ? K[1] : c < 0.24 ? WHITE : c < 0.42 ? K[5] : c < 0.62 ? K[4] : c < 0.8 ? K[3] : c < 0.93 ? K[2] : K[1]; if (c > 0.5 && c < 0.8 && Math.floor(r / 5 + i) % 5 === 0) q.c = K[2]; q.a = 1;
    });
    for (let i = 0; i < N; i++) { const a = rot + i / N * TAU - TAU * TW * 0.5, x = Math.cos(a) * R, y = Math.sin(a) * R * S, K = i % 2 ? B : A;
      for (const [d, l] of [[1.1, 46], [1.5, 32], [0.7, 30]]) needle(p, x * 0.95, y * 0.95, Math.atan2(Math.sin(a + d) * S, Math.cos(a + d)), 0, l * (1 - e), 15 * (1 - e), K, 0.3, K[6]);
      const z = 19 * (t < 0.12 ? t / 0.12 : 1 - inn(e)); if (z > 3) curl(p, x * 0.88, y * 0.88, z, Math.cos(a) < 0 ? -1 : 1, W, { rot: t * 5 + i, open: 1 - e * 0.4, th: 2.8 }); }
    m.draw(p); } };
}
