// 여의만봉 — 커진 봉을 감고 달리는 금룡. 봉은 가로축(y = 0)이고 용은 앞뒤로 감긴다. back 1 은 봉 뒤로 도는 몫, 0 은 앞몫. 오른쪽 끝이 330.
import { seg, WHITE, TAU } from "../../core/index.js";
import { G, C, K, W, ramp, opts, cb, blob, melt, needle } from "./_lib.js";
export const meta = { name: "Dragon coil", desc: "A gold dragon races along a staff, coiling around it.", tags: ["wukong"], size: [430, 110], origin: [24, 55], duration: 0.7, loop: false, fps: 24, bg: "ground", options: { ...opts, back: 0 } };
export function draw(p, t, o) {
  const A = ramp(o), B = o.crim ? G : C, e = seg(t, 0.42, 0.7), cut = melt(e); if (e >= 1) return;
  const H = 40 + 306 * cb(seg(t, 0, 0.24)) + 26 * seg(t, 0.24, 0.7), tail = Math.max(0, H - 250), ph = (x) => x * 0.062 - t * 6, L = 27;
  const seg2 = []; for (let x = tail; x < H - 8; x += 3.4) { const u = (x - tail) / Math.max(1, H - tail), z = Math.cos(ph(x)); if ((z < 0) !== !!o.back) continue; seg2.push([x, Math.sin(ph(x)) * L * Math.min(1, 0.35 + (H - x) / 60), 1.5 + 9.5 * Math.min(1, u * 2.4), z, u]); }
  // 등지느러미 → 몸 → 배 비늘
  for (const [x, y, r, , u] of seg2) if (!cut && Math.round((x - tail) / 3.4) % 3 === 0) needle(p, x, y, -2.3 + 0.5 * Math.cos(ph(x)), r * 0.6, r + 9 * u + 2, 5, B, 0.3, B[4]);
  if (!cut) for (const [x, y, r] of seg2) p.circle(x, y, r + 1.3, A[0]);
  seg2.forEach(([x, y, r, z], i) => { const m = i % 2; for (let d = -r; d <= r; d += 0.8) { if (cut && cut(x, y + d)) continue; const v = d / r, w = Math.sqrt(Math.max(0, 1 - v * v)) * 3; p.rect(Math.round(x - w / 2), Math.round(y + d), Math.ceil(w) + 1, 1, v > 0.45 ? (m ? W[3] : W[1]) : v < -0.55 ? A[z < -0.4 ? 3 : 5] : m ? A[z < -0.4 ? 2 : 4] : A[z < -0.4 ? 1 : 3]); } });
  if (o.back) return;
  // 머리 — 갈기 · 뿔 · 수염 · 벌린 턱
  const X = H, Y = Math.sin(ph(H - 10)) * L * 0.35;
  if (!cut) for (const [a, l, R] of [[2.5, 30, B], [2.85, 36, G], [3.2, 34, B], [3.55, 28, G], [2.2, 22, G]]) needle(p, X - 2, Y, a, 2, l, 9, R, 0.3, R[5]);
  blob(p, [[X - 8, Y, 11], [X + 6, Y - 1, 10.5]], A, { cut }); blob(p, [[X + 8, Y + 9, 5], [X + 24, Y + 13, 3.4]], W, { cut, out: A[0] }); blob(p, [[X + 8, Y + 5, 4], [X + 22, Y + 7, 3]], C, { cut, lift: -0.4, out: A[0] });
  blob(p, [[X + 10, Y - 2, 8], [X + 24, Y - 1, 6.5], [X + 30, Y - 3, 5]], A, { cut, lift: 0.1 });
  for (const s of [0, 7]) blob(p, [[X - 2 + s, Y - 9, 3.2], [X - 14 + s, Y - 19, 2.6], [X - 24 + s, Y - 21 - s * 0.6, 1.2]], W, { cut });
  if (!cut) { for (const d of [14, 21, 27]) p.tri(X + d - 2, Y + 4, X + d + 2, Y + 4, X + d, Y + 9, WHITE); p.rect(Math.round(X + 8), Math.round(Y - 7), 5, 4, WHITE); p.rect(Math.round(X + 11), Math.round(Y - 7), 2, 4, C[1]); p.line(X + 5, Y - 9, X + 15, Y - 6, A[0]); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) p.rect(Math.round(X + 28 - i * 0.9), Math.round(Y - 3 + s * (3 + i * 0.75) + Math.sin(i * 0.4 + t * 20) * 2.5), 2, 1, G[5]); }
}
