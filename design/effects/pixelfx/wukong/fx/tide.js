// 정해신침 — 바다 밑을 재던 기둥이 박히며 물마루가 왕관처럼 둘러 솟고 금테가 번진다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, P, S, W, K, SY, ramp, opts, cb, inn, needle, hoop, curl, glint, jag, Motes } from "./_lib.js";
export const meta = { name: "Tide", desc: "A crown of curling sea crests rises around a gold floor hoop.", tags: ["wukong"], size: [250, 170], origin: [125, 112], duration: 0.95, loop: false, fps: 30, bg: "ground", options: { ...opts, seed: 3 } };
export function create(o) {
  const R = new Rng(o.seed), m = new Motes(R), A = ramp(o); let t = 0; m.burst("dot", 0, -8, 26, 250, 330, 2.6, [S, S, A], 0.7, { sy: 0.45, floor: 30, g: 620 }); m.burst("leaf", 0, -8, 10, 200, 240, 3.6, [G], 0.85, { sy: 0.45 });
  const L = Array.from({ length: 14 }, (_, i) => { const a = (i + 0.5) / 14 * TAU; return { a, h: R.range(34, 50), d: R.range(0, 0.04) }; }).sort((a, b) => Math.sin(a.a) - Math.sin(b.a));
  const crest = (p, x, y, h, dir, u) => { if (h < 4) return; const w = 15; p.shade(x - w * 1.6, y - h - 3, x + w * 1.6, y + 3, (px, py, q) => { const v = (y + 2 - py) / h; if (v < 0 || v > 1) return; const cx = x + dir * (v * v * w * 1.1 - 2), hw = w * 0.62 * Math.pow(1 - v, 0.55) + 0.8, k = (px - cx) * dir / hw; if (Math.abs(k) > 1) return; q.c = k > 0.55 || v > 0.86 ? S[6] : k > 0.15 ? S[4] : k > -0.45 ? S[Math.floor(v * 9 + u * 8) % 3 ? 3 : 2] : S[1]; q.a = 1; }); const X = x + dir * (w * 0.95), Y = y - h + 4; p.circle(X, Y, 3, S[6]); p.circle(X + dir * 3, Y + 4, 2, S[5]); };
  const fl = (p, half) => { const u = seg(t, 0, 0.6); if (u < 1) { hoop(p, 0, 4, 30 + 84 * cb(u), 9 * (1 - u) + 1, 0.44, S, { n: 10, gap: u * 0.7, half, rot: -u }); hoop(p, 0, 4, 20 + 66 * cb(u), 7 * (1 - u) + 1, 0.44, A, { n: 12, gap: u * 0.9, half, rot: u }); } };
  const row = (p, f) => { for (const q of L) if ((Math.sin(q.a) < 0) === f) { const u = seg(t, q.d, q.d + 0.16), e = seg(t, 0.3 + q.d, 0.62 + q.d), r = 34 + 34 * cb(seg(t, 0, 0.5)); crest(p, Math.cos(q.a) * r, Math.sin(q.a) * r * 0.44 + 4, q.h * cb(u) * (1 - e * e), Math.cos(q.a) > 0 ? 1 : -1, t); } };
  return { update(dt) { t += dt; m.update(dt); }, drawBack(p) { fl(p, -1); row(p, true); }, draw(p) { fl(p, 1); row(p, false); m.draw(p); } };
}
