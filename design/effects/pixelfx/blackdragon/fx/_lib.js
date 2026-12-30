// BLACK DRAGON 014 전용 이펙트의 공용 도구 — 흑룡(머리 · 몸 마디 · 꼬리 · 다리) · 먹과 진홍의 칼길 · 검은 비늘. 모두 불투명 도트로 찍는다.
// 칼날(needle) · 덩어리(blob) · 튀는 조각(Motes) 같은 찍는 도구만 ../wukong/_lib.js 에서 가져온다. 그림은 모두 이 직업 것이다.
import { hex, clamp, TAU, WHITE } from "../../core/index.js";
import { needle, blob, melt, Motes, jag, glint, cb, inn, SY } from "../wukong/_lib.js";
export { needle, blob, melt, Motes, jag, glint, cb, inn, SY };
const H = (a) => a.map(hex);
export const N = H(["#060407", "#100d12", "#201820", "#3b2730", "#7a1c26", "#d8343a", "#ffb48c"]);   // 비늘 — 검정, 빛은 진홍으로 받는다
export const R = H(["#1c0508", "#4e0a12", "#8e1119", "#d51920", "#f2573f", "#ffb27c", "#fff3e2"]);   // 발도 궤적
export const G = H(["#2c1a0a", "#6b4516", "#a87428", "#daac52", "#edcb80", "#f8e6b4", "#fffaea"]);   // 코등이
export const B = H(["#0a0709", "#2a181a", "#5a2a26", "#94523a", "#cf9358", "#f0cf92", "#fff6de"]);   // 배 비늘
export const I = H(["#1b171e", "#45404a", "#807a86", "#b9b3ba", "#dedade", "#f4f1ea", "#ffffff"]);   // 날
export const PALETTE = ["#1c0508", "#4e0a12", "#8e1119", "#d51920", "#f2573f", "#ffb27c", "#fff3e2"];
export const opts = { palette: PALETTE, seed: 1 };
export const nz = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
export const at = (p, a) => { const { tx, ty } = p; p.place(tx, ty, false, a); };                   // 지금 자리에서 돌린다

/** 흑룡 머리 — 오른쪽을 본다. (x, y) 목 이음매, k 크기, open 벌린 입 0~1. 뒤로 뻗은 갈래 뿔 · 진홍 갈기 · 금빛 눈과 수염 */
export function drake(p, x, y, k, { open = 0, t = 0, cut, mane = 1, glow = 1 } = {}) {
  const up = -0.34 * open, lo = 0.52 * open, rot = (a, b, w, ox, oy) => { const c = Math.cos(w), s = Math.sin(w), dx = a - ox, dy = b - oy; return [ox + dx * c - dy * s, oy + dx * s + dy * c]; };
  const U = (a, b, r = 0) => { const q = rot(a, b, up, 0, 4); return [x + q[0] * k, y + q[1] * k, r * k]; }, L = (a, b, r = 0) => { const q = rot(a, b, lo, 2, 8); return [x + q[0] * k, y + q[1] * k, r * k]; };
  const ndl = (m, a, b, w, r1, wd, C, bg = 0.25, top = C[5]) => { const [X, Y] = m(a, b); needle(p, X, Y, w + (m === U ? up : lo), 0, r1 * k, wd * k, C, bg, top); };
  // 갈기 — 뒤로 눕는 진홍 불꽃과 검은 털
  if (mane && !cut) for (const [n, l, w, C] of [[11, 62, 20, N], [12, 50, 15, R], [9, 34, 12, R]]) for (let i = 0; i < n; i++) { const s = Math.sin(t * TAU + i * 1.9 + l), a = 2.3 + i / (n - 1) * 1.75 + s * 0.08, [X, Y] = U(-10 + Math.sin(a) * 2, 2 + (i / n - 0.5) * 16); tongue(p, X, Y, a + up, (l + s * 6) * (0.75 + 0.25 * Math.sin(i / (n - 1) * Math.PI)) * k, w * k, 0.35 * (i % 2 ? 1 : -1), C); }
  // 뒤쪽 뿔
  const horn = (dx, dy, C, z) => { const m = (a, b, r) => U(a + dx, b + dy, r * z); blob(p, [m(-2, -14, 5), m(-16, -27, 4.4), m(-36, -34, 3.4), m(-58, -33, 1.2)], C, { cut, lift: 0.2 }); blob(p, [m(-22, -30, 3), m(-30, -44, 2.2), m(-42, -52, 0.8)], C, { cut, lift: 0.2 }); };
  horn(9, 1, G, 0.8);
  // 입안
  if (open > 0.05) { const a = U(4, 6), b = U(54, 0), c = L(48, 12), d = L(2, 12); p.poly([a, b, c, d].map((q) => q.slice(0, 2)), R[1]); const e = L(10, 8, 4), f = L(34, 7, 3); blob(p, [e, f, L(44, 3, 1.5)], R, { cut, lift: -0.1, out: R[1] }); }
  // 아래턱 → 아래 송곳니
  blob(p, [L(0, 12, 9), L(18, 15, 6.5), L(38, 13, 5), L(47, 10, 3.6)], N, { cut, lift: -0.15 });
  if (!cut) { for (const [a, l, w] of [[45, 13, 6], [37, 8, 4.6], [29, 7, 4], [21, 6, 4]]) ndl(L, a, 9, -Math.PI / 2 + 0.1, l * (0.45 + 0.55 * open), w, I, 0.05, WHITE); for (let i = 0; i < 4; i++) ndl(L, 6 + i * 8, 18, 1.9 + 0.12 * Math.sin(t * TAU + i), 17 - i * 2, 7, R, 0.3, R[4]); }
  // 머리뼈 · 주둥이 · 코
  blob(p, [U(-12, 2, 14), U(4, -2, 16.5), U(18, -5, 12.5), U(34, -3, 9), U(50, -5, 8)], N, { cut, lift: -0.12 }); blob(p, [U(47, -9, 5.4), U(55, -7, 5.6)], N, { cut, lift: 0 });
  // 비늘 결 — 볼과 이마의 진홍 테
  if (!cut) for (const [a, b, r, a0, a1] of [[-6, 4, 11, 0.4, 2.2], [-14, 6, 9, 0.3, 2], [4, 7, 8, 0.4, 2]]) { const [X, Y] = U(a, b); for (let i = 0; i <= 14; i++) { const w = a0 + (a1 - a0) * i / 14 + up; p.circle(X + Math.cos(w) * r * k, Y + Math.sin(w) * r * k, 0.75 * k + 0.2, i % 5 ? N[4] : N[5]); } }
  // 위 송곳니
  if (!cut) for (const [a, l, w] of [[52, 17, 7.5], [44, 9, 5], [36, 8, 4.6], [28, 8, 4.4], [20, 7, 4]]) ndl(U, a, 2, Math.PI / 2 - 0.08, l, w, I, 0.05, WHITE);
  // 눈두덩 · 눈 · 콧구멍
  blob(p, [U(4, -13, 4), U(16, -13, 4.6), U(27, -9, 2.6)], G, { cut, lift: 0.02, out: N[0] });
  if (!cut) { const e = U(15, -6), f = U(23, -4), h = U(16, -2), o = U(9, -7); p.poly([o, e, f, h].map((q) => q.slice(0, 2)), N[0]); p.poly([U(10, -6.4), U(16, -6.6), U(22, -3.8), U(16, -2.6)].map((q) => q.slice(0, 2)), glow ? G[5] : R[4]); const [ex, ey] = U(16.5, -4.6); p.circle(ex, ey, 1.4 * k, R[3]); const [nx, ny] = U(55, -9); p.circle(nx, ny, 2 * k, R[2]); }
  horn(0, 0, G, 1);
  // 수염 — 코끝에서 뒤로 물결친다
  if (!cut) for (const s of [0, 1]) { let [X, Y] = U(55, -3 + s * 3); let a = (s ? 0.9 : -0.9) + up; for (let i = 0; i < 46; i++) { a += (s ? 0.075 : -0.075) * (i < 26 ? 1 : -0.9) + 0.05 * Math.sin(t * TAU + i * 0.25); X += Math.cos(a) * 1.75 * k; Y += Math.sin(a) * 1.75 * k; p.circle(X, Y, (1.5 - i * 0.022) * k + 0.25, i % 9 < 2 ? G[5] : G[3]); } }
}

/** 불 혀 — 휘며 뾰족해지는 갈기 · 검은 불꽃. a 방향, l 길이, w 두께, c 휘는 각 */
export function tongue(p, x, y, a, l, w, c, C, e = 0) {
  const n = Math.max(6, Math.ceil(l / 1.6)), P = []; let X = x, Y = y, b = a; for (let i = 0; i <= n; i++) { const u = i / n; P.push([X, Y, (w / 2) * (u < 0.3 ? 0.18 + u * 2.74 : (1 - u) / 0.7) ** 0.9, u]); b += c / n * (0.6 + 2.6 * Math.cos(u * 5.2)); X += Math.cos(b) * l / n; Y += Math.sin(b) * l / n; }
  const Q = e ? P.filter((q) => q[3] > e) : P; for (const [q, r, s] of Q) p.circle(q, r, s + 1, C[0]);
  for (const [q, r, s, u] of Q) if (s > 0.5) p.circle(q, r, s, C === N ? N[u > 0.7 ? 4 : 1] : C[u > 0.7 ? 2 : 3]);
  for (const [q, r, s, u] of Q) if (s > 1.8 && u < 0.8) p.circle(q - 0.3, r - s * 0.2, s * 0.36, C === N ? N[u > 0.55 ? 5 : 2] : C[u > 0.55 ? 4 : 5]);
}
/** 붓결 — 띠마다 다른 자리에서 끊긴다. e(0~1) 가 클수록 많이 비고, v 는 안쪽 몫 */
export const dry = (band, u, e, s = 0) => nz(band, s) * 0.75 + 0.25 * Math.sin(u * 21 + band * 2.7) < e;
