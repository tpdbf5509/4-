// 웨폰마스터 태양의 추락 전용(이 저장소 밖 scratch 효과). fireball 의 머리 · 불꽃 혀 · 불꽃 덩이 방식을 둥근 태양으로 옮겼다.
import { fit, mix, hex, WHITE, TAU } from "../../core/index.js";
import { noiseFor, pnoise, hotFirst, flameBlade, firePuff, smokePuff, ember, looped, LAYERS } from "./_lib.js";

export const meta = {
  name: "WM Sun",
  desc: "A small sun: a churning white-hot ball whose skin boils, flame tongues licking off all round and curling, puffs peeling off and cooling, embers drifting.",
  tags: ["fire", "sun", "loop"],
  size: [128, 128],
  origin: [64, 64],
  duration: 2,
  loop: true,
  fps: 15,
  bg: "dark",
  options: {
    palette: ["#3a1418", "#7a2228", "#b03a2e", "#d9582e", "#ef8a3c", "#f6b55a", "#fbd98a", "#fff0c4", "#fffbe8"],
    radius: 24,
    tail: 0,     // 1 이면 아래로 떨어지는 중: 불꽃이 위로 끌린다
    seed: 4,
  },
};
const D = meta.duration, NL = noiseFor(D), SMOKE1 = hex("#5b5566");

function body(p, H, t, R0, S, tail) {
  const ph = t / D;
  p.shade(-R0 * 1.4, -R0 * 1.4 - tail * R0 * 0.6, R0 * 1.4, R0 * 1.4, (x, y) => {
    const d = Math.hypot(x, y), th = Math.atan2(y, x), a = th / TAU, up = Math.max(0, -Math.sin(th)) * tail;
    const bump = R0 * (0.07 * pnoise(a * 12 + ph * 6, 12, S) + 0.05 * pnoise(a * 7 - ph * 8, 7, S + 1));
    const rim = R0 * (1 + 0.35 * up * up) + bump;
    if (d > rim) return;
    const sw = pnoise(a * 6 + ph * 6 - d * 0.18, 6, S + 2) + 0.6 * pnoise(a * 11 - ph * 9 + d * 0.3, 11, S + 3);
    const h = 1 - d / rim + 0.16 * sw;
    return h > 0.78 ? H[0] : h > 0.62 ? H[1] : h > 0.46 ? H[2] : h > 0.3 ? H[3] : h > 0.16 ? H[4] : h > 0.06 ? H[5] : H[6];
  });
}

export function draw(p, t, o) {
  const F = fit(o.palette, 9), H = hotFirst(F), S = o.seed, R0 = o.radius, tail = o.tail;
  const N = (rate, seed = 0, off = 0) => NL(t, rate, seed, off);
  const GLOW = mix(mix(H[3], H[4], 0.5), WHITE, 0.25), SMOKE = mix(SMOKE1, H[6], 0.35), EMB = [H[1], H[2], H[4], H[6]];

  // 떨어져 나가는 불꽃 덩이 — 표면에서 떨어져 바깥(떨어질 때는 위)으로 흐르며 식는다
  const puffs = [];
  looped(t, D, 70, S + 100, (r) => ({ a: r.range(0, TAU), v: r.range(10, 26), fl: r.range(0.35, 0.8), s: r.range(2, 4.2), f: r.next(), sm: r.chance(0.35), life: 1.2 }), (q, age) => {
    if (age > q.fl + (q.sm ? 0.4 : 0)) return;
    let x = Math.cos(q.a) * (R0 * 0.9 + q.v * age), y = Math.sin(q.a) * (R0 * 0.9 + q.v * age) - 8 * age * age;
    if (tail) { y -= 70 * age; x *= 0.8; }
    puffs.push([age, x, y, q]);
  });
  for (const [age, x, y, q] of puffs) if (age > q.fl) smokePuff(p, x, y, 1 - (age - q.fl) / 0.4, q.s, SMOKE);
  puffs.sort((a, b) => b[0] - a[0]);
  for (const [age, x, y, q] of puffs) if (age <= q.fl) { const u = age / q.fl; firePuff(p, x, y, 1 - u, q.s * (1 + u), q.f, H, 0.08, 0, -1); }

  // 불꽃 혀 — 둘레 전체에서 핥듯 솟고 휘어진다(떨어질 때는 위로 길게)
  const NB = 26;
  for (let i = 0; i < NB; i++) {
    const n = (S * 7 + i) * 13, a = ((i + 0.6 * pnoise(i * 1.7, NB, S + 40)) / NB) * TAU + 0.15 * N(1, n + 9), ux = Math.cos(a), uy = Math.sin(a);
    const big = 0.5 + 0.5 * pnoise(i * 2.3, NB, S + 41);
    const up = tail ? Math.max(0, -uy) : 0;
    let L = R0 * (0.24 + 0.45 * big * (0.5 + 0.5 * N(2, n))) * (1 + 0.6 * Math.max(0, N(1.5, n + 3)));
    L *= 1 + 1.6 * up;
    const dx = tail ? ux * 0.6 : ux, dy = tail ? uy * 0.6 - 0.8 : uy, l = Math.hypot(dx, dy);
    flameBlade(p, ux * R0 * 0.82, uy * R0 * 0.82, dx / l, dy / l, L, R0 * (0.13 + 0.12 * big), N(2, n + 5) * 7, N, n, H, LAYERS, 0.6, 2.2);
  }
  body(p, H, t, R0, S, tail);

  // 불씨 — 천천히 떠오르며 식는다
  looped(t, D, 26, S + 300, (r) => ({ a: r.range(0, TAU), v: r.range(14, 34), life: r.range(0.5, 1.1), ph: r.range(0, 6.3) }), (q, age) => {
    const d = R0 * 1.1 + q.v * age, k = 1 - age / q.life;
    ember(p, Math.cos(q.a) * d, Math.sin(q.a) * d - (tail ? 90 : 12) * age, k, 1.5, EMB, age * 30 + q.ph);
  });

  const fl = 0.88 + 0.12 * N(6, S + 7);
  p.glow(0, 0, R0 * 2.6, GLOW, 0.4 * fl);
  p.glow(0, 0, R0 * 1.2, H[1], 0.3 * fl);
}
