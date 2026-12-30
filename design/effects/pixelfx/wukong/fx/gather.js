// 기 모으기(반복) — 사방의 금실이 휘어 들어와 봉 끝에 감기고 작은 별이 뛴다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Gather", desc: "Threads of gold bend inward and wind onto a pulsing star.", tags: ["wukong"], size: [120, 120], origin: [60, 60], duration: 0.6, loop: true, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function draw(p, t, o) {
  const A = ramp(o), ph = t / meta.duration;
  for (let i = 0; i < 22; i++) { const q = (ph + (i * 0.618) % 1) % 1, a0 = i * i * 1.7, N = 9, pts = []; for (let k = 0; k <= N; k++) { const v = clamp(q * 1.15 - k * 0.022), r = 54 * (1 - v) ** 1.3, a = a0 + v * 2.2; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } if (q < 0.06) continue; for (let k = 0; k < N; k++) p.line(...pts[k], ...pts[k + 1], (i & 1 ? C : A)[k < 2 ? 6 : k < 4 ? 5 : k < 7 ? 3 : 1]); }
  hoop(p, 0, 0, 17, 3, 0.4, A, { n: 3, gap: 0.3, rot: ph * TAU / 3 }); hoop(p, 0, 0, 13, 2.4, 1, A, { n: 4, gap: 0.45, rot: -ph * TAU / 4 * 2 });
  glint(p, 0, 0, 11 + 5 * Math.sin(ph * TAU * 2), A); p.circle(0, 0, 4, WHITE);
}
