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
  for (const [q, r, s, u] of Q) if (s > 0.5) p.circle(q, r, s, C === N || C === R ? N[C === R && u > 0.82 ? 4 : u > 0.5 ? 2 : 1] : C[u > 0.7 ? 2 : 3]);   // 검정 75 : 붉은색 25(12월 30일 사용자) — 진홍 혀도 몸은 먹, 심만 붉다
  for (const [q, r, s, u] of Q) if (s > 1.8 && u < 0.8) p.circle(q - 0.3, r - s * 0.2, s * 0.36, C === N ? N[u > 0.6 ? 4 : 3] : C[u > 0.55 ? 3 : 4]);
}
/** 붓결 — 검기 안쪽 자락이 길게 갈라지는 자리(0~1). 끊긴 토막이 아니라 결이 이어진다(12월 30일 사용자 「끊겨보여서 어색해」) */
export const lock = (r, u, s = 0) => 0.42 + 0.75 * sn(r / 5 + s, u * 3.2 + s);

/* ── 12월 30일 사용자 「막대 같은 이팩트 지우고 더 자연스럽고 멋지게」 — 곧은 칼날 · 바늘 대신 쓰는 흐르는 것들 ── */
/** 매끈한 잡음 0~1 · 세 겹 */
export const sn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, s = f * f * (3 - 2 * f), r = g * g * (3 - 2 * g), m = (p, q) => nz(p + 0.37, q + 0.71); return (m(a, b) * (1 - s) + m(a + 1, b) * s) * (1 - r) + (m(a, b + 1) * (1 - s) + m(a + 1, b + 1) * s) * r; };
export const fbm = (x, y) => sn(x, y) * 0.55 + sn(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + sn(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
/** 흑염 덩어리 — 속은 먹, 겉은 진홍으로 타며 일렁인다. W 반폭, H 높이, up 솟은 몫, e 스러진 몫 */
export function fire(p, W, H, t, up, e, { seed = 1, crim = 0, x: X = 0, y: Y = 0, tail = 5, lean = 0, core = 0 } = {}) {
  if (up < 0.05 || e >= 1) return;
  p.shade(X - W * 1.3, Y - H * 1.4, X + W * 1.3, Y + W * 0.16, (px, py, q) => {
    const v = (Y - py) / H, w0 = Math.max(0, v), u0 = (px - X) / W - lean * w0 * w0 - (fbm(seed * 5, w0 * 2.4 - t * 3) - 0.5) * 0.7 * w0;
    const u = u0 + (fbm(u0 * 2.6 + seed * 3, w0 * 2.8 - t * 3.4) - 0.5) * 0.9 * (0.15 + w0), k = 1 - (u / (0.5 + 0.5 * Math.min(1, Math.max(0, v + 0.1) * 3.2) ** 0.6)) ** 2; if (k <= 0) return;   // 밑동은 오므라든다
    const low = W * 0.2 * k - 0.26 * W * fbm(u * 3 + seed, t * 2.5 + 3) * (0.3 + 0.7 * Math.abs(u)) - (py - Y); if (low < 0) return;   // 밑동은 둥글게 바닥에 스민다
    const h = up * k ** 0.75 * (0.34 + 1.05 * fbm(u * tail + seed * 11, t * 1.1)), f = h - w0 * (0.92 + 0.3 * (fbm(u * 6 + 4, w0 * 5 - t * 5) - 0.5)) - e * (0.25 + 0.95 * fbm(u * 5 + 2, w0 * 6 - t * 3)); if (f < 0) return;
    const d = Math.min(f / (0.3 + 0.25 * h) + (fbm(u * 7, w0 * 6 - t * 4) - 0.5) * 0.5, low / (W * 0.18)); if (core && d < 0.25) return; q.a = 1;
    q.c = d < 0.03 ? R[1] : d < 0.1 ? R[3] : d < 0.14 ? R[4] : d < 0.17 ? R[5] : d < 0.21 ? R[3] : d < 0.25 ? R[1] : crim && d > 1.02 && d < 1.2 ? R[d > 1.08 ? 4 : 3] : d < 0.5 ? N[0] : N[fbm(u * 9, w0 * 7 - t * 4) > 0.56 ? 3 : fbm(u * 6 + 3, w0 * 5 - t * 4) > 0.5 ? 2 : 1];   // 테두리만 타고 속은 먹
  });
}
/** 불길 여럿을 한 덩어리로 — 테두리를 모두 찍은 뒤 속을 다시 덮어, 겹친 자리에 금이 남지 않는다. L [[W, H, t, up, e, 옵션]] */
export const fires = (p, L) => { for (const core of [0, 1]) for (const [W, H, t, up, e, o] of L) fire(p, W, H, t, up, e, { ...o, core }); };
/** 용오름 — 비틀리며 감겨 오르는 불 리본. 길이 len, rad(v) 굵기, turn 화면 방향(세로 0 · 가로 1), ph 도는 몫(1 이면 제자리) */
export function whirl(p, len, rad, { ph = 0, from = 0, to = 1, e = 0, arms = 3, twist = 1.5, sway = 0, flat = 0, seed = 1 } = {}) {
  const M = Math.max(rad(0), rad(0.5), rad(1)) * 1.25 + Math.abs(sway) + 4, tone = (c, back) => back ? (c < 0.1 ? R[1] : c < 0.5 ? N[1] : N[0]) : c < 0.04 ? N[0] : c < 0.09 ? WHITE : c < 0.14 ? R[5] : c < 0.21 ? R[4] : c < 0.31 ? R[3] : c < 0.37 ? R[1] : c < 0.62 ? N[0] : N[c < 0.74 ? 3 : 1];
  p.shade(flat ? 0 : -M, flat ? -M : -len, flat ? len : M, flat ? M : 4, (x, y, q) => {
    const v = flat ? x / len : -y / len; if (v < from || v > to) return; const s0 = (flat ? y : x) + (fbm(v * 8 + seed, ph * 3) - 0.5) * 0.35 * rad(v);
    const c0 = sway * Math.sin(v * 5 + ph * TAU), r = rad(v) * (0.86 + 0.28 * fbm(v * 7 + seed, ph * 2)), s = (s0 - c0) / r; if (Math.abs(s) > 1) return;
    const a = Math.asin(s) / TAU, edge = Math.min(1, (to - v) * 7, (v - from) * 9 + 0.35), warp = (fbm(v * 5 + seed * 7, s * 1.3 - ph) - 0.5) * 0.55, tear = 0.55 * (fbm(s * 5 + 5, v * 22 - ph * 4) - 0.4), arm = (g) => 0.42 + 0.34 * sn(Math.floor(g) % arms * 3.7 + seed, v * 4 + 2);
    for (const back of [0, 1]) { const raw = ((back ? 0.5 - a : a) + v ** 0.8 * twist - ph / arms) * arms + warp + 9 * arms, g = raw % 1, wide = (arm(raw) + tear) * edge * (1 - e); if (g < wide && !(e && fbm(s * 4, v * 14 + g) < e * 0.95)) { q.a = 1; q.c = tone(g / wide, back); return; } }
  });
}
/** 바닥이나 허공에 도는 불꽃 소용돌이 — 갈래마다 끝으로 갈수록 가늘게 휜다 */
export function swirl(p, r1, r0, rot, { arms = 5, tw = 0.8, sy = 1, e = 0, x: X = 0, y: Y = 0, dir = 1, fat = 0.72 } = {}) {
  if (r1 < 3) return;
  p.shade(X - r1, Y - r1 * sy, X + r1, Y + r1 * sy, (px, py, q) => {
    const dx = (px - X) * dir, dy = (py - Y) / sy, r = Math.hypot(dx, dy); if (r > r1 || r < r0) return; const v = r / r1, ph = ((Math.atan2(dy, dx) - rot + v * TAU * tw) / TAU * arms % arms + arms) % arms, f = ph % 1, w = (fat * (1 - v ** 2.2) + 0.03) * (1 - e * 0.8) * Math.min(1, (r - r0) / (r1 * 0.16)) * (0.75 + 0.5 * fbm(v * 6, Math.floor(ph) * 3)); if (f > w || w * TAU / arms * r / Math.hypot(1, TAU * tw * v) * (sy + (1 - sy) * Math.abs(dx) / r) < 1.6) return;   // 도트 한 알보다 가는 끝은 점선이 되므로 버린다
    const c = f / w; q.a = 1; q.c = c < 0.1 ? N[0] : c < 0.16 ? WHITE : c < 0.22 ? R[5] : c < 0.3 ? R[4] : c < 0.4 ? R[3] : c < 0.8 ? N[0] : N[2];
  });
}
