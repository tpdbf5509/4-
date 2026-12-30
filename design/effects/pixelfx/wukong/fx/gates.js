// 천궁(반복) — 여덟 괘가 박힌 금빛 진이 바닥에서 천천히 돈다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Eight gates", desc: "An eight-sided gold seal with trigram bars turns on the floor.", tags: ["wukong"], size: [320, 250], origin: [160, 125], duration: 3, loop: true, fps: 10, bg: "ground", options: { ...opts, seed: 3 } };
export function draw(p, t, o) {
  const A = ramp(o), sy = 0.78, rot = t / meta.duration * TAU / 8, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r * sy];
  const TRI = [7, 3, 5, 1, 0, 4, 2, 6];
  hoop(p, 0, 0, 152, 3, sy, A, { n: 32, gap: 0.3, rot }); hoop(p, 0, 0, 92, 2.4, sy, A, { n: 24, gap: 0.4, rot: -rot });
  for (const [r, c, q] of [[142, 3, rot], [100, 2, rot]]) for (let i = 0; i < 8; i++) { const a = q + (i + 0.5) / 8 * TAU, b = a + TAU / 8; p.line(...at(a, r), ...at(b, r), A[c]); p.line(at(a, r)[0], at(a, r)[1] + 1, at(b, r)[0], at(b, r)[1] + 1, A[1]); }
  for (const sh of [1, 0]) for (let i = 0; i < 8; i++) { const a = rot + i / 8 * TAU; for (let k = 0; k < 3; k++) { const r = 107 + k * 10, w = 21 + k * 2, full = TRI[i] >> k & 1; for (const [s0, s1] of full ? [[-1, 1]] : [[-1, -0.22], [0.22, 1]]) { const N = 14, da = w / r; for (let j = 0; j <= N; j++) { const [x, y] = at(a + da * (s0 + (s1 - s0) * j / N) * 0.62, r + sh * 1.6); p.circle(x, y, 1.9, A[sh ? 0 : k === 0 ? 5 : 4]); } } } const [x, y] = at(a + TAU / 16, 142); glint(p, x, y, 4 + 2 * Math.sin(t / meta.duration * TAU * 3 + i * 2), A); }
}
