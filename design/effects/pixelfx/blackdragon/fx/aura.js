// 역린의 붉은 연기(반복) — 단계(crim)마다 커진다. 0 검집에서 새는 연기 · 1 몸을 감는 연기 · 2 각성
import { TAU } from "../../core/index.js";
import { N, R, G, opts, tongue, nz } from "./_lib.js";
export const meta = { name: "Reverse scale smoke", desc: "Black and crimson smoke tongues rising around the body.", tags: ["blackdragon"], size: [170, 170], origin: [85, 145], duration: 0.8, loop: true, fps: 10, bg: "ground", options: { ...opts, crim: 0 } };
export function draw(p, t, o) {
  const n = [6, 12, 19][o.crim], W = [22, 30, 38][o.crim], Hh = [38, 60, 84][o.crim], L = []; for (let i = 0; i < n; i++) { const q = (t / 0.8 + nz(i)) % 1, x = (nz(i, 1) - 0.5) * 2 * W * (1 - q * 0.45); L.push([x, -q * Hh, q, i]); }
  for (const [x, y, q, i] of L.sort((a, b) => b[2] - a[2])) tongue(p, x, y, -Math.PI / 2 + (nz(i, 2) - 0.5) * 0.5, (15 + 16 * nz(i, 3)) * (1 + o.crim * 0.25) * Math.sin(Math.PI * (q * 0.85 + 0.15)), (13 * (1 - q) + 2) * Math.min(1, 0.45 + Math.sin(Math.PI * q) * 0.6), i % 2 ? 0.7 : -0.7, i % 3 ? R : N);
  for (let i = 0; i < n * 1.4; i++) { const q = (t / 0.8 + nz(i, 7)) % 1, x = (nz(i, 8) - 0.5) * 2.4 * W, s = q < 0.6 ? 2 : 1; if (q < 0.92) p.rect(Math.round(x + Math.sin(q * 6 + i) * 4), Math.round(4 - q * Hh * 1.35), s, s, i % 3 ? R[4] : G[4]); }
}
