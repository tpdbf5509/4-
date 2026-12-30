// 역천지분(반복) — 분노가 차면 등 뒤로 진홍 천의 자락 둘이 불길처럼 나부끼고 금 불티가 오른다. 몸 뒤 층.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Sash", desc: "Two crimson celestial sashes whip upward behind the body with gold embers.", tags: ["wukong"], size: [260, 190], origin: [130, 160], duration: 1.2, loop: true, fps: 15, bg: "ground", options: { ...opts, seed: 3 } };
export function draw(p, t, o) {
  const ph = t / meta.duration * TAU, N = 220;
  for (const s of [-1, 1]) for (const [L, w, off, lift, hang] of [[96, 8, 2.2, -0.15, 0.5], [142, 15, 0, 0.75, 0]]) {
    const pts = [[s * 4, -40]];
    for (let i = 1; i <= N; i++) { const u = i / N, a = -0.1 - lift * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.6) * 1.35 + hang * u + Math.sin(ph - u * 7 + off + (s > 0 ? 1.1 : 0)) * (0.25 + 0.95 * u) * Math.min(1, u * 4), q = pts[i - 1]; pts.push([q[0] + Math.cos(a) * L / N * s, q[1] + Math.sin(a) * L / N]); }
    const tw = (u) => Math.cos(ph - u * 7 + off + 0.8), wd = (u) => w * Math.min(1, 0.4 + u * 4) * (u > 0.8 ? 1 - ((u - 0.8) / 0.2) ** 2 : 1) * (0.5 + 0.5 * Math.abs(tw(u)));
    for (let i = 0; i <= N; i++) p.circle(...pts[i], wd(i / N) / 2 + 1.2, C[0]);
    for (let i = 1; i <= N; i++) { const u = i / N, h = Math.max(0.6, wd(u) / 2), [x, y] = pts[i], [a, b] = pts[i - 1], l = Math.hypot(x - a, y - b) || 1, nx = -(y - b) / l * s, ny = (x - a) / l * s, k = tw(u); for (let d = -h; d <= h; d += 0.4) { const v = d / h; p.px(x + nx * d, y + ny * d, Math.abs(v) > 0.76 && h > 2 ? (k > 0 ? G[4] : G[2]) : k > 0.5 ? (v < 0 ? C[4] : C[3]) : k > 0 ? C[3] : k > -0.55 ? C[2] : C[1]); } }
  }
  for (let i = 0; i < 14; i++) { const q = (t / meta.duration + i / 14) % 1, x = ((i * 47) % 120) - 60 + Math.sin(q * 7 + i) * 5, y = 2 - q * 118; if (q < 0.9) p.rect(Math.round(x), Math.round(y), q < 0.6 ? 2 : 1, q < 0.6 ? 2 : 1, i % 3 ? G[5] : C[4]); }
}
