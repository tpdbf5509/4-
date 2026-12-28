// CHECKMATER 012 전용 이펙트의 공용 도구 — 체스 기물 실루엣 · 바닥 칸 · 왕관 · 튀는 조각.
// 모두 불투명 도트로 찍는다(번짐 · 반투명 없음). 바닥 눌림은 SY 하나로 맞춘다.
import { hex, clamp, TAU, WHITE } from "../../core/index.js";

export const G = ["#2a1a10", "#6b4420", "#a8742c", "#d9a441", "#f0cf7c", "#fbebbf", "#fffaf0"].map(hex);   // 금
export const K = ["#0c0a12", "#1b1726", "#2e2840", "#4d4568", "#8279a8", "#b8aedb", "#efe8fb"].map(hex);   // 흑
export const I = ["#2c2736", "#5c5568", "#98909a", "#cfc5b8", "#ece2d0", "#fbf5e8", "#fffdf6"].map(hex);   // 백
export const PALETTE = ["#2a1a10", "#6b4420", "#a8742c", "#d9a441", "#f0cf7c", "#fbebbf", "#fffaf0"];
export const SY = 0.62;
export const cb = (u) => 1 - (1 - clamp(u)) ** 3;
export const side = (n) => (n & 1 ? K : I);

/* ── 기물 실루엣 ── 발 가운데가 (0, 0), 킹 키가 1. 오른쪽 절반 윤곽만 적고 뒤집는다(나이트만 온 윤곽) */
const foot = [[0.27, 0], [0.27, 0.07], [0.2, 0.14], [0.13, 0.2]];
const HALF = {
  pawn: [...foot, [0.09, 0.42], [0.17, 0.46], [0.09, 0.5], [0.15, 0.58], [0.15, 0.66], [0.09, 0.73], [0, 0.74]],
  rook: [...foot, [0.12, 0.55], [0.21, 0.6], [0.21, 0.8], [0.12, 0.8], [0.12, 0.74], [0.05, 0.74], [0.05, 0.8], [0, 0.8]],
  bishop: [...foot, [0.09, 0.5], [0.17, 0.54], [0.09, 0.58], [0.15, 0.68], [0.12, 0.78], [0.03, 0.88], [0.05, 0.92], [0, 0.96]],
  queen: [...foot, [0.09, 0.6], [0.17, 0.64], [0.1, 0.68], [0.22, 0.94], [0.12, 0.84], [0.08, 0.97], [0.04, 0.86], [0, 1]],
  king: [...foot, [0.1, 0.6], [0.18, 0.64], [0.1, 0.68], [0.2, 0.84], [0.04, 0.86], [0.04, 0.92], [0.1, 0.92], [0.1, 0.97], [0.04, 0.97], [0.04, 1.04], [0, 1.04]],
};
const HORSE = [[-0.27, 0], [0.27, 0], [0.27, 0.07], [0.17, 0.15], [0.12, 0.34], [0.05, 0.46], [0.2, 0.42], [0.32, 0.44], [0.34, 0.52], [0.2, 0.68], [0.12, 0.78], [0.08, 0.92], [0, 0.82], [-0.14, 0.74], [-0.24, 0.56], [-0.26, 0.34], [-0.17, 0.15], [-0.27, 0.07]];
const inside = (pts, x, y) => { let q = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [c, d] = pts[j]; if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) q = !q; } return q; };
const memo = {};
/** 실루엣 도트 목록 [x, y, 겉선?, 밝기 0~1] — 키 h 픽셀. 한 번 구해 두고 다시 쓴다 */
export function cells(kind, h) {
  const key = `${kind}${h}`;
  if (memo[key]) return memo[key];
  const pts = kind === "knight" ? HORSE : [...HALF[kind], ...HALF[kind].slice().reverse().map(([x, y]) => [-x, y])];
  const on = (x, y) => inside(pts, (x + 0.5) / h, (-y - 0.5) / h), L = [], w = Math.ceil(h * 0.36);
  for (let y = -Math.ceil(h * 1.06); y < 1; y++) for (let x = -w; x <= w; x++) {
    if (!on(x, y)) continue;
    const edge = !on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1);
    let l = 0, r = 0; while (on(x - l - 1, y)) l++; while (on(x + r + 1, y)) r++;
    L.push([x, y, edge, l / Math.max(1, l + r)]);
  }
  return (memo[key] = L);
}
/** 기물 하나 — R 색(어두운 → 밝은), rim 겉선 색. keep(x, y) 가 거짓인 도트는 뺀다(지워짐 · 솟아오름) */
export function glyph(p, kind, x, y, h, R, { rim = G[4], keep, white, flip = 1 } = {}) {
  for (const [a, b, e, u] of cells(kind, h)) if (!keep || keep(a, b)) p.px(x + a * flip, y + b, white ? WHITE : e ? rim : R[u < 0.22 ? 5 : u < 0.45 ? 4 : u < 0.72 ? 3 : 2]);
}
/** 바닥 칸 하나 — 가운데 (x, y), 한 변 s, z 만큼 떠오르고 옆면 두께 th. c 는 0 백 · 1 흑 */
export function tile(p, x, y, s, z, c, th = 4, { rim, white, cut = 0 } = {}) {
  const R = side(c), w = s / 2, d = (s * SY) / 2, X = Math.round(x - w), W = Math.round(s), Y = Math.round(y - z - d), H = Math.max(2, Math.round(d * 2));
  if (W < 2) return;
  p.rect(X, Y + H, W, th, R[0]); p.rect(X, Y + H, W, 1, R[1]);
  p.rect(X, Y, W, H, white ? WHITE : rim ?? R[c & 1 ? 4 : 6]);
  if (!white && W > 3) { p.rect(X + 1, Y + 1, W - 2, H - 2, R[c & 1 ? 2 : 4]); p.rect(X + 1, Y + 1, W - 2, 1, R[c & 1 ? 3 : 5]); }
  if (cut && W > 6) { p.line(X + W * 0.2, Y, X + W * 0.55, Y + H * 0.5, R[0]); p.line(X + W * 0.55, Y + H * 0.5, X + W * 0.4, Y + H - 1, R[0]); p.line(X + W * 0.55, Y + H * 0.5, X + W - 1, Y + H * 0.35, R[0]); }
}
/** 끝이 뾰족한 빛살 — 심은 희고 바깥은 R. 가장 두꺼운 곳은 bulge(0 뿌리 ~ 1 끝) */
export function needle(p, x, y, a, r0, r1, w, R, bulge = 0.25, top = WHITE) {
  if (r1 - r0 < 1 || w < 1.5) return;
  const c = Math.cos(a), s = Math.sin(a), b = Math.abs(c) * r1 + w + 2, d = Math.abs(s) * r1 + w + 2;
  p.shade(x - b, y - d, x + b, y + d, (px, py, o) => {
    const dx = px - x, dy = py - y, u = (dx * c + dy * s - r0) / (r1 - r0);
    if (u < 0 || u > 1) return;
    const hw = (w / 2) * (u < bulge ? 0.35 + 0.65 * (u / bulge) : (1 - u) / (1 - bulge)) + 0.3, v = Math.abs(-dx * s + dy * c) / hw;
    if (v > 1) return;
    o.c = v < 0.38 ? top : v < 0.62 ? R[5] : v < 0.82 ? R[3] : R[1]; o.a = 1;
  });
}
/** 네모 고리 — 룩처럼 네모나게 퍼지는 충격선. 기물보다 먼저 보이지 않게 가늘고 어둡다(연출 지침서 02). 칸칸이 끊기며 사라진다. 반지름 r, 두께 w */
export function square(p, x, y, r, w, R, rot = 0, sy = SY) {
  if (r < 2 || w < 1.9) return;
  const c = Math.cos(rot), s = Math.sin(rot), m = r * 1.45 + 2, W = Math.max(2, w * 0.45), n = Math.max(3, Math.round(r / (W * 1.3))) * 2, gap = w < 3 ? 0.55 : w < 5 ? 0.3 : 0;
  p.shade(x - m, y - m * sy - 1, x + m, y + m * sy + 1, (px, py, o) => {
    const dx = px - x, dy = (py - y) / sy, a = dx * c + dy * s, b = -dx * s + dy * c, d = Math.max(Math.abs(a), Math.abs(b));
    if (d > r || d < r - W) return;
    const along = (Math.abs(a) > Math.abs(b) ? b : a) / r, q = (along * 0.5 + 0.5) * n, k = Math.floor(q), v = (r - d) / W;
    if (Math.abs(q - k - 0.5) > 0.5 - gap / 2) return;
    o.c = v > 0.7 ? R[1] : k & 1 ? R[3] : R[2]; o.a = 1;
  });
}
/** 흑백 칸이 번갈아 박힌 고리. n 칸, 두께 w, 도는 각 rot */
export function checkRing(p, x, y, r, w, n, rot = 0, sy = SY, keep) {
  p.shade(x - r - 1, y - r * sy - 1, x + r + 1, y + r * sy + 1, (px, py, o) => {
    const dx = px - x, dy = (py - y) / sy, d = Math.hypot(dx, dy);
    if (d > r || d < r - w) return;
    const a = Math.atan2(dy, dx);
    if (keep && !keep(a)) return;
    const v = (r - d) / w, k = Math.floor((((a + rot) / TAU) * n + n * 9) % n), c = (k + (v > 0.5 ? 1 : 0)) & 1;
    o.c = v < 0.14 || v > 0.86 ? G[4] : c ? K[2] : I[5]; o.a = 1;
  });
}
/** 왕관 — 밑변 가운데 (x, y), 너비 w, 키 h. 다섯 뿔과 구슬 */
export function crown(p, x, y, w, h, R = G, white = false) {
  const n = 5, y0 = y - h * 0.28, pts = [[x - w * 0.42, y], [x - w * 0.5, y0]];
  for (let i = 0; i < n; i++) { const u = i / (n - 1), px = x - w * 0.5 + w * u, tall = h * (i === 2 ? 1 : i & 1 ? 0.84 : 0.72); pts.push([px + (u - 0.5) * w * 0.12, y - tall]); if (i < n - 1) pts.push([px + w / (n - 1) / 2, y - h * 0.42]); }
  pts.push([x + w * 0.5, y0], [x + w * 0.42, y]);
  p.poly(pts, (a, b) => (white ? WHITE : b > y - h * 0.12 ? R[1] : b > y - h * 0.26 ? R[5] : a < x - w * 0.2 ? R[5] : a < x + w * 0.14 ? R[4] : a < x + w * 0.3 ? R[3] : R[2]));
  for (let i = 1; i < pts.length; i++) p.line(...pts[i - 1], ...pts[i], white ? WHITE : R[0]);
  for (let i = 0; i < n; i++) { const q = pts[2 + i * 2], r = Math.max(1, h * 0.07); p.circle(q[0], q[1], r + 1, R[0]); p.circle(q[0], q[1], r, white ? WHITE : i === 2 ? WHITE : R[5]); }
}

/* ── 튀는 조각 ── kind: tile 칸 조각(뒤집히며 돈다) · glass 세모 유리 · petal 꽃잎 · stone 벽돌 · dot 네모 불티 */
export class Chips {
  constructor(R) { this.R = R; this.list = []; }
  add(kind, x, y, vx, vy, s, C, life, o = {}) { const R = this.R; this.list.push({ kind, x, y, vx, vy, s, C, life, max: life, a: R.range(0, TAU), va: R.range(-11, 11), g: 520, drag: 1.4, floor: 9999, delay: 0, ...o }); }
  /** 한 곳에서 사방으로 n 개 — 위로 up, 옆으로 pow, 바닥 깊이는 SY */
  burst(kind, x, y, n, pow, up, s, colors, life, o = {}) {
    const R = this.R;
    n = Math.round(n * 1.7); s *= 1.15;
    for (let i = 0; i < n; i++) { const a = R.range(0, TAU), v = pow * R.range(0.25, 1), dy = Math.sin(a) * v * SY; this.add(kind, x + Math.cos(a) * (4 + v * 0.07), y + Math.sin(a) * (3 + v * 0.05), Math.cos(a) * v, dy - up * R.range(0.3, 1), R.range(s * 0.55, s * 1.25), R.pick(colors), life * R.range(0.55, 1), { floor: y + dy * 0.28, ...o }); }
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i];
      if ((b.delay -= dt) > 0) continue;
      if ((b.life -= dt) <= 0) { this.list.splice(i, 1); continue; }
      b.vy += b.g * dt; b.vx -= b.vx * b.drag * dt; if (b.kind === "petal") { b.vy -= b.vy * 2.6 * dt; b.vx += Math.sin(b.a) * 60 * dt; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vy *= -0.32; b.vx *= 0.6; b.va *= 0.6; }
    }
  }
  draw(p) {
    for (const b of this.list) {
      if (b.delay > 0) continue;
      const k = b.life / b.max, s = b.s * Math.min(1, k * 2.6), C = b.C, c = Math.cos(b.a), n = Math.sin(b.a);
      if (s < 1.2) { p.px(b.x, b.y, C[5]); continue; }
      if (b.kind === "dot") { const l = Math.hypot(b.vx, b.vy) || 1, m = Math.min(9, l * 0.035); p.line(b.x - (b.vx / l) * m, b.y - (b.vy / l) * m, b.x, b.y, C[3]); p.rect(Math.round(b.x), Math.round(b.y), s > 2 ? 2 : 1, s > 2 ? 2 : 1, k > 0.5 ? WHITE : C[5]); continue; }
      if (b.kind === "petal") {
        p.shade(b.x - s, b.y - s, b.x + s, b.y + s, (x, y, o) => { const u = ((x - b.x) * c + (y - b.y) * n) / s, v = (-(x - b.x) * n + (y - b.y) * c) / (s * 0.52 * (0.45 + 0.55 * Math.abs(Math.sin(b.a * 0.7)))), d = u * u + v * v * (1 + u * 0.7); if (d > 1) return; o.c = d > 0.72 ? C[1] : v < -0.15 ? C[5] : v < 0.25 ? C[4] : C[3]; o.a = 1; });
        continue;
      }
      const N = b.kind === "glass" ? 3 : 4, flat = b.kind === "tile" ? 0.35 + 0.65 * Math.abs(Math.sin(b.a * 1.3)) : 1, pts = [];
      for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.6, r = s * (b.kind === "glass" ? [1, 0.62, 0.85][i] : b.kind === "stone" ? (i & 1 ? 0.95 : 0.72) : 0.85), x = Math.cos(a) * r, y = Math.sin(a) * r * flat; pts.push([b.x + x * c - y * n, b.y + x * n + y * c]); }
      const cy = b.y, cx = b.x;
      p.poly(pts, b.kind === "glass" ? (x, y) => ((x - cx) * c + (y - cy) * n > 0 ? C[5] : C[3]) : (x, y) => (y - cy < (x - cx) * 0.4 ? C[4] : C[2]));
      for (let i = 0; i < N; i++) p.line(...pts[i], ...pts[(i + 1) % N], i === 0 ? C[6] : C[0]);
    }
  }
}
