// 말리는 불꽃 폭발 — 끝이 동그랗게 말리는 굵은 불꽃무늬(화염문)가 좌우로 피어오르고 상운이 밑을 받친다. 곧은 칼날 · 막대 모양은 쓰지 않는다(사용자 「이런 막대같은 효과 여기서 쓰지마」).
import { Rng, seg, WHITE } from "../../core/index.js";
import { G, C, P, W, ramp, opts, cb, inn, curl, Motes } from "./_lib.js";
export const meta = { name: "Blast", desc: "Broad curling flame scrolls bloom to both sides over rolling clouds.", tags: ["wukong"], size: [440, 330], origin: [220, 240], duration: 0.84, loop: false, fps: 24, bg: "ground", options: { ...opts, seed: 9 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o), B = o.crim ? G : C; let t = 0;
  m.burst("petal", 0, -40, 22, 420, 280, 5.4, [P, C], 0.8, { sy: 0.6 }); m.burst("leaf", 0, -40, 28, 470, 300, 4.8, [G], 0.8, { sy: 0.6 });
  // [처음 각(위가 0, 옆이 1.5) , 길이, 굵기, 색, 늦음] — 뒤에서 앞으로
  const L = []; for (const s of [-1, 1]) for (const [a, l, w, k, d] of [[0.12, 218, 19, 0, 0.03], [0.5, 206, 20, 1, 0.02], [0.92, 190, 20, 0, 0.02], [1.3, 168, 18, 1, 0.01], [0.3, 132, 19, 1, 0], [0.78, 122, 19, 0, 0], [1.24, 104, 16, 1, 0]]) L.push({ s, a, l: l * R.range(0.94, 1.06), w, K: k ? B : A, d });
  const tongue = (p, b) => {
    const u1 = cb(seg(t, b.d, b.d + 0.24)), e = seg(t, 0.3 + b.d * 2, 0.76 + b.d), u0 = inn(e) * 1.02; if (u1 <= u0) return;
    const N = 64, pts = []; let x = b.s * 5, y = 0, a = b.a - 0.35; for (let i = 0; i <= N; i++) { const u = i / N; a += (u < 0.45 ? 0.012 : 0.02 + (u - 0.45) * 0.36) * (1 + 0.05 * Math.sin(t * 16 + i * 0.2)); x += Math.sin(a) * b.s * b.l / N; y -= Math.cos(a) * b.l / N; if (u < u0 || u > u1) continue; const v = (u - u0) / Math.max(0.1, u1 - u0); pts.push([x * (1 + 0.16 * e), y - 16 * e, b.w * (0.3 + 0.7 * Math.min(1, v * 3.2)) * (1 - v ** 2.4 * 0.8) * (1 - e * 0.55)]); }
    const K = b.K; for (const [q, c, ox] of [[1, K[0], 0], [0.88, K[2], 0], [0.72, K[3], -0.1], [0.52, K[4], -0.2], [0.33, K[5], -0.28], [0.16, WHITE, -0.34]]) for (const [px, py, r] of pts) if (r * q > 0.7) p.circle(px + ox * r * b.s, py + ox * r, r * q + (q === 1 ? 1 : 0), c);
  };
  return { update(dt) { t += dt; m.update(dt); }, draw(p) {
    for (const b of L.slice().sort((a, c) => c.l - a.l)) tongue(p, b);
    for (const s of [-1, 1]) for (let k = 3; k >= 0; k--) { const c = seg(t, 0.04 + k * 0.02, 0.8), z = (29 - k * 4) * (c < 0.25 ? c * 4 : 1 - inn((c - 0.25) / 0.75)); if (c > 0 && z > 3) curl(p, s * (16 + k * 38) * (0.6 + 0.5 * cb(c)), 8 - c * 8, z, s, k % 2 ? P : W, { rot: c * 2.6, open: 1 - c * 0.3, th: 3.8 }); }
    if (t < 0.09) { const r = 44 * cb(t / 0.05); p.ellipse(0, -20, r * 1.3, r, A[5]); p.ellipse(0, -20, r, r * 0.76, WHITE); }
    m.draw(p); } };
}
