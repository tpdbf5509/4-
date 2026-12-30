// 하늘을 뚫는 한 획 — 가는 빛기둥이 솟고 금테 넷이 기둥을 타고 오르며 밑동에서 칼날과 상운이 벌어진다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Heaven", desc: "A slim pillar of light pierces up through four rising hoops above a crown of blades.", tags: ["wukong"], size: [270, 330], origin: [135, 262], duration: 1.15, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0, n = 0;
  m.burst("dot", 0, -8, 40, 400, 420, 3, [A, C], 0.8, { sy: 0.4, floor: 34 }); m.burst("stone", 0, -4, 16, 260, 330, 5.4, [K], 0.9, { sy: 0.4, g: 760, floor: 30, drag: 1 }); m.burst("leaf", 0, -20, 22, 260, 360, 4, [G], 1.1, { sy: 0.4 }); m.burst("petal", 0, -20, 12, 230, 330, 4.6, [P], 1.1, { sy: 0.4 });
  const B = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU + 0.2, r = 26; return { x: Math.cos(a) * r, y: Math.sin(a) * r * SY, a: Math.atan2(-0.95 + Math.sin(a) * 0.4, Math.cos(a) * 1.35), l: R.range(66, 108), w: i % 3 ? 13 : 18, R: i % 3 === 1 ? C : A, d: R.range(0, 0.04) }; }).sort((a, b) => a.y - b.y);
  const hs = [[34, 60, 0.04], [92, 44, 0.09], [146, 32, 0.14], [194, 22, 0.19]];
  const hp = (p, half) => { for (const [z, r, d] of hs) { const u = seg(t, d, d + 0.5); if (u > 0 && u < 1) hoop(p, 0, -z - 14 * u, r * (0.5 + 0.6 * cb(u)), 7 * (1 - u) + 1.4, 0.3, A, { n: 8, gap: u * u * 0.9, rot: u * 2.4 + z, half }); } const u = seg(t, 0, 0.5); if (u < 1) hoop(p, 0, 4, 36 + 92 * cb(u), 11 * (1 - u) + 1, 0.42, A, { n: 16, gap: u * 0.9, rot: u, half }); };
  return { update(dt) { t += dt; m.update(dt); if (n < 14 && t > 0.05 + n * 0.03) { m.add("dot", R.range(-12, 12), -R.range(10, 170), R.range(-20, 20), -R.range(80, 220), 2, A, 0.45, { g: -80 }); n++; } }, drawBack(p) { hp(p, -1); }, draw(p) {
    const u = seg(t, 0, 0.09), e = seg(t, 0.22, 0.62), w = 25 * (0.5 + 0.5 * cb(u)) * (1 - e) ** 1.4; if (e < 1 && w > 0.8) { const top = 250 * cb(u), cut = 200 * inn(e); p.shade(-w, -top, w, 6, (x, y, q) => { const v = -y / top; if (-y < cut * 0) return; const hw = (w / 2) * (v < 0.08 ? 1.5 - v * 6 : 1 - v * v * 0.85) + 0.4, k = Math.abs(x) / hw; if (k > 1) return; const s = Math.floor(-y / 11 + t * 60 + (x > 0 ? 0.5 : 0)) % 3; q.c = k < 0.4 ? WHITE : k < 0.66 ? A[5] : k < 0.86 ? A[s ? 4 : 3] : A[s ? 2 : 1]; q.a = 1; }); }
    for (const b of B) { const a = seg(t, b.d, b.d + 0.1), f = seg(t, 0.24 + b.d, 0.56 + b.d); if (a > 0 && f < 1) needle(p, b.x, b.y, b.a, 2 + b.l * 0.7 * inn(f), b.l * cb(a), b.w * (1 - f * 0.8), b.R, 0.3, t < 0.1 ? WHITE : A[6]); }
    const c = seg(t, 0.08, 0.8); if (t > 0.08 && c < 1) for (let i = 0; i < 8; i++) { const s = i & 1 ? 1 : -1, d = 26 + (i >> 1) * 20; curl(p, s * d * (0.7 + 0.55 * cb(c)), 10 - (i >> 1) * 4 - c * 10, (17 - (i >> 1) * 2) * (c < 0.3 ? 0.5 + c * 1.6 : 1 - (c - 0.3) / 0.7), s, W, { rot: c * 3, open: 1 - c * 0.35, th: 2.2 }); }
    if (t < 0.07) { p.ellipse(0, 0, 58, 22, A[4]); p.ellipse(0, 0, 48, 16, WHITE); } hp(p, 1); m.draw(p); } };
}
