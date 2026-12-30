// WUKONG 013 전용 이펙트의 공용 도구 — 금고 테(끊어지는 금테) · 상운 말이 · 금빛 칼날 · 복숭아 꽃잎과 금박.
// 모두 불투명 도트로 찍는다(번짐 · 반투명 없음). 금빛 줄과 진홍 줄(분노 100)은 옵션 crim 하나로 바뀐다.
import { hex, clamp, TAU, WHITE } from "../../core/index.js";
const H = (a) => a.map(hex);
export const G = H(["#2c190c", "#6e4418", "#b07a2c", "#dca94a", "#f2cf7e", "#fbe9b6", "#fffaea"]);   // 금
export const C = H(["#25080f", "#641a26", "#a33138", "#d1574e", "#ec9068", "#f8cb98", "#fff3dc"]);   // 진홍
export const P = H(["#4a1f2a", "#8d4553", "#bf6f78", "#dc9a9a", "#efc2b8", "#fae2d6", "#fffaf4"]);   // 복숭아 꽃
export const S = H(["#0e2229", "#1f4750", "#3b7278", "#6da39f", "#a5cfc2", "#d8eee0", "#ffffff"]);   // 바다
export const W = H(["#4a3a34", "#8f7a66", "#c3ac8c", "#e2d2b0", "#f2e8cf", "#fbf6e6", "#ffffff"]);   // 상운
export const K = H(["#0b090b", "#1b1719", "#332c2c", "#544847", "#7d6d66", "#aa9a8b", "#d8cbb8"]);   // 무쇠 · 돌
export const PALETTE = ["#2c190c", "#6e4418", "#b07a2c", "#dca94a", "#f2cf7e", "#fbe9b6", "#fffaea"];
export const ramp = (o) => (o.crim ? C : G);
export const SY = 0.62;
export const cb = (u) => 1 - (1 - clamp(u)) ** 3, inn = (u) => clamp(u) ** 3;
export const opts = { palette: PALETTE, seed: 1, crim: 0 };

/** 끝이 뾰족한 칼날 — 어두운 겉선, 밝은 심. bulge 가장 두꺼운 자리(0 뿌리 ~ 1 끝) */
export function needle(p, x, y, a, r0, r1, w, R, bulge = 0.25, top = WHITE) {
  if (r1 - r0 < 1 || w < 1) return;
  const c = Math.cos(a), s = Math.sin(a), b = Math.abs(c) * r1 + w + 2, d = Math.abs(s) * r1 + w + 2;
  p.shade(x - b, y - d, x + b, y + d, (px, py, o) => {
    const dx = px - x, dy = py - y, u = (dx * c + dy * s - r0) / (r1 - r0); if (u < 0 || u > 1) return;
    const hw = (w / 2) * (u < bulge ? 0.3 + 0.7 * (u / bulge) : (1 - u) / (1 - bulge)) + 0.35, v = (-dx * s + dy * c) / hw, q = Math.abs(v);
    if (q > 1) return; o.c = top === WHITE && q < 0.5 ? WHITE : v < -0.72 ? R[1] : v < -0.05 ? (u > 0.6 ? R[5] : R[6]) : v < 0.12 ? R[4] : v < 0.7 ? (u < 0.3 ? R[2] : R[3]) : R[1]; o.a = 1;
  });
}
/** 금고 테 — 둥근 금테. n 토막, gap 끊긴 몫(0~1), half -1 뒤쪽 · 1 앞쪽만 */
export function hoop(p, x, y, r, w, sy, R, { n = 8, gap = 0, rot = 0, half = 0, white } = {}) {
  if (r < 2 || w < 0.8) return;
  p.shade(x - r - 1, y - r * sy - w, x + r + 1, y + r * sy + w, (px, py, o) => {
    const dx = px - x, dy = (py - y) / sy; if (half && dy * half < 0) return;
    const d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), th = w * (1 + (1 / Math.max(0.35, sy) - 1) * Math.abs(Math.sin(a))), v = (r - d) / th; if (v < 0 || v > 1) return;
    const q = ((a + rot) / TAU + 9) * n, f = Math.abs(q - Math.floor(q) - 0.5) * 2; if (f > 1 - gap) return;
    o.c = white ? WHITE : f > 1 - gap - 0.09 && w > 3 ? R[1] : v < 0.22 ? R[5] : v < 0.5 ? R[4] : v < 0.8 ? R[3] : R[1]; o.a = 1;
  });
}
/** 상운 말이 — 안으로 감기는 구름 한 송이. s 크기, dir 좌우, open 풀린 몫 */
export function curl(p, x, y, s, dir, R, { rot = 0, open = 1, th = 2 } = {}) {
  if (s < 2) return; const pts = [], N = Math.ceil(s * 5);
  for (let i = 0; i <= N; i++) { const u = i / N * open, a = rot - 0.6 + u * 8.4, r = s * (1 - u * 0.86); pts.push([x + Math.cos(a) * r * dir, y + Math.sin(a) * r * 0.85]); }
  for (const [a, b] of pts) p.circle(a, b, th + 1, R[0]);
  pts.forEach(([a, b], i) => p.circle(a, b, th * (1 - 0.35 * i / N), i < N * 0.5 ? R[3] : R[4]));
  pts.forEach(([a, b], i) => i % 2 || p.px(a - 0.5, b - 1, R[6]));
}
/** 반짝 — 가는 십자 별 */
export function glint(p, x, y, r, R) { if (r < 1) return; for (let i = 0; i <= r; i++) for (const [a, b] of [[i, 0], [-i, 0], [0, i], [0, -i]]) p.px(x + a, y + b, i < r * 0.4 ? WHITE : R[i < r * 0.75 ? 5 : 3]); if (r > 3) p.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, WHITE); }
/** 갈라진 금 — 꺾이는 점 목록 */
export function jag(R, a, len, n = 6, wob = 0.5) { const L = [[0, 0]]; let x = 0, y = 0, b = a; for (let i = 0; i < n; i++) { b = a + R.range(-wob, wob); const l = len / n * R.range(0.7, 1.3); x += Math.cos(b) * l; y += Math.sin(b) * l; L.push([x, y]); } return L; }

/* 튀는 조각 — dot 불티 · petal 꽃잎 · leaf 금박 · stone 돌 · hair 털 */
export class Motes {
  constructor(R) { this.R = R; this.list = []; }
  add(kind, x, y, vx, vy, s, c, life, o = {}) { const R = this.R; this.list.push({ kind, x, y, vx, vy, s, c, life, max: life, a: R.range(0, TAU), va: R.range(-10, 10), g: 300, drag: 2.2, delay: 0, floor: 9999, ...o }); }
  burst(kind, x, y, n, pow, up, s, cs, life, o = {}) { const R = this.R; for (let i = 0; i < n; i++) { const a = (i + R.range(0, 1)) / n * TAU, v = pow * R.range(0.35, 1); this.add(kind, x + Math.cos(a) * 9, y + Math.sin(a) * 6, Math.cos(a) * v, Math.sin(a) * v * (o.sy ?? 1) - up * R.range(0.3, 1), R.range(s * 0.6, s * 1.25), R.pick(cs), life * R.range(0.55, 1), { delay: 0.04, ...o }); } }
  cone(kind, x, y, a0, half, n, pow, s, cs, life, o = {}) { const R = this.R; for (let i = 0; i < n; i++) { const a = a0 + R.range(-half, half), v = pow * R.range(0.3, 1); this.add(kind, x, y, Math.cos(a) * v, Math.sin(a) * v, R.range(s * 0.6, s * 1.25), R.pick(cs), life * R.range(0.55, 1), { delay: 0.04, ...o }); } }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const b = this.list[i]; if ((b.delay -= dt) > 0) continue; if ((b.life -= dt) <= 0) { this.list.splice(i, 1); continue; }
      const soft = b.kind === "petal" || b.kind === "leaf"; b.vy += b.g * (soft ? 0.35 : 1) * dt; const f = Math.exp(-b.drag * (soft ? 1.6 : 1) * dt); b.vx *= f; b.vy *= f; if (soft) b.vx += Math.sin(b.a) * 50 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y > b.floor && b.vy > 0) { b.y = b.floor; b.vy *= -0.35; b.vx *= 0.6; }
    }
  }
  draw(p) {
    for (const b of this.list) {
      if (b.delay > 0) continue; const k = b.life / b.max, s = b.s * Math.min(1, k * 3), R = b.c, c = Math.cos(b.a), n = Math.sin(b.a);
      if (b.kind === "dot") { const l = Math.hypot(b.vx, b.vy) || 1, m = Math.min(11, l * 0.05); p.line(b.x - b.vx / l * m, b.y - b.vy / l * m, b.x, b.y, R[k > 0.4 ? 4 : 2]); if (s > 1.6) p.rect(Math.round(b.x), Math.round(b.y), 2, 2, k > 0.45 ? WHITE : R[5]); else p.px(b.x, b.y, R[6]); continue; }
      if (s < 1) { p.px(b.x, b.y, R[4]); continue; }
      if (b.kind === "leaf") { const h = Math.abs(Math.sin(b.a * 1.4)) * s; p.poly([[b.x - s * c, b.y - s * n], [b.x + h * n, b.y - h * c], [b.x + s * c, b.y + s * n], [b.x - h * n, b.y + h * c]], h > s * 0.6 ? R[6] : h > s * 0.3 ? R[4] : R[2]); continue; }
      if (b.kind === "petal") { const f = 0.35 + 0.5 * Math.abs(Math.sin(b.a * 0.8)); p.shade(b.x - s - 1, b.y - s - 1, b.x + s + 1, b.y + s + 1, (x, y, o) => { const u = ((x - b.x) * c + (y - b.y) * n) / s, v = (-(x - b.x) * n + (y - b.y) * c) / (s * f), d = u * u + v * v * (1 + u * 0.6); if (d > 1) return; o.c = d > 0.66 ? R[1] : v < -0.1 ? R[5] : u > 0.3 ? R[3] : R[4]; o.a = 1; }); continue; }
      const pts = [0, 1, 2, 3, 4].map((i) => { const a = i / 5 * TAU + b.a, r = s * (i & 1 ? 1 : 0.72); return [b.x + Math.cos(a) * r, b.y + Math.sin(a) * r]; }), cx = b.x, cy = b.y;
      p.poly(pts, (x, y) => (y - cy < (x - cx) * 0.4 - s * 0.15 ? R[4] : y - cy < s * 0.35 ? R[3] : R[1]));
    }
  }
}

/* ── 짐승 몸 — 굵기가 다른 점 [x, y, r] 을 이은 덩어리. 표면을 둥글게 보고 왼쪽 위 빛으로 색 단계를 고른다 ──
   out 겉선 · fur 털 거칠기(px) · stripe(u, v) 참이면 무늬 색 mark · cut(x, y) 참이면 지운다(흩어짐) */
const LX = -0.45, LY = -0.72;
export const BEAST = H(["#140a08", "#4a2612", "#85511d", "#bd822e", "#e6b454", "#fae3a0", "#fffaea"]);   // 짐승 털 — 깊은 금빛
export const DUSK = H(["#0a0608", "#1d1013", "#35191b", "#55292a", "#b0762e", "#f5d488", "#fffaea"]);    // 거원 털 — 검붉은 털에 금빛 테두리 빛
/** 갈기 불꽃 — 점마다 뒤로 눕는 불 혀 */
export function mane(p, pts, t, R, { a = 3.0, l = 22, w = 8, seed = 0 } = {}) { pts.forEach(([x, y, k = 1], i) => { const s = Math.sin(t * 26 + i * 2.1 + seed); needle(p, x, y, a + s * 0.22 + (i % 3 - 1) * 0.16, 0, l * k * (0.8 + 0.3 * s), w * k, R, 0.3, R[5]); }); }
export function blob(p, pts, R, { out = R[0], fur = 0, stripe, mark = R[0], cut, lift = 0, flat = 0 } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y, r] of pts) { x0 = Math.min(x0, x - r - fur - 3); x1 = Math.max(x1, x + r + fur + 3); y0 = Math.min(y0, y - r - fur - 3); y1 = Math.max(y1, y + r + fur + 3); }
  const near = (x, y) => { let b = 1e9, q = null; for (let i = 0; i < Math.max(1, pts.length - 1); i++) { const a = pts[i], c = pts[i + 1] || a, dx = c[0] - a[0], dy = c[1] - a[1], l = dx * dx + dy * dy, u = l ? clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l) : 0, px = a[0] + dx * u, py = a[1] + dy * u, r = a[2] + (c[2] - a[2]) * u, d = Math.hypot(x - px, y - py) - r; if (d < b) { b = d; q = [(x - px) / Math.max(1, r), (y - py) / Math.max(1, r), i + u, r]; } } return [b, q]; };
  p.shade(x0, y0, x1, y1, (x, y, o) => {
    if (cut && cut(x, y)) return;
    const [d, [nx, ny, u]] = near(x, y), f = fur ? fur * (0.5 + 0.5 * Math.sin(Math.atan2(ny, nx) * 9 + u * 7) * Math.sin(u * 23 + nx * 4)) : 0, e = d - f;
    if (e > 1.3) return; o.a = 1; if (e > 0) { o.c = out; return; }
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = nx * LX + ny * LY + nz * 0.55 + lift, v = Math.abs(-ny + nx);
    if (stripe && stripe(u, nx, ny)) { o.c = mark; return; }
    o.c = flat ? R[3] : l > 1.02 ? R[5] : l > 0.8 ? R[4] : l > 0.46 ? R[3] : l > 0.02 ? R[2] : R[1];
  });
}
/** 흩어짐 — e(0~1) 만큼 도트가 덩어리로 빠진다 */
export const melt = (e) => (e <= 0 ? undefined : (x, y) => { const v = Math.sin(Math.floor(x / 3) * 12.99 + Math.floor(y / 3) * 78.23) * 43758.5; return v - Math.floor(v) < e; });

/** 제천대성 머리 — 오른쪽을 보는 비스듬한 얼굴. 봉시 금관(긴 꿩 깃 둘) · 금고 · 붉은 눈매. k 크기, feather 0 이면 깃이 없다 */
export function sage(p, x, y, k, { cut, F, S, B, A, feather = 1, t = 0, roar = 0 } = {}) {
  const V = (a, b, r) => [x + a * k, y + b * k, r * k], sw = Math.sin(t * 9) * 3;
  if (feather) for (const s of [0, 1]) { const q = [[-4 - s * 7, -20], [-14 - s * 8, -44], [-34 - s * 10, -62 + s * 6], [-62 - s * 10, -62 + s * 12 + sw], [-86 - s * 6, -44 + s * 14 + sw * 2]]; blob(p, q.map(([a, b], i) => V(a, b, 3.6 - i * 0.55)), B, { cut, stripe: (u) => u % 0.5 < 0.13, mark: A[4] }); }
  for (const [a, b, l] of [[-18, 2, 20], [-16, 12, 18], [-19, -8, 18], [-12, 20, 14]]) if (!cut) needle(p, x + a * k, y + b * k, 2.95 + b * 0.012, 0, l * k, 10 * k, F, 0.3, F[5]);
  blob(p, [V(-17, 3, 6)], S, { cut, out: F[1] });
  blob(p, [V(-3, -3, 19), V(1, 5, 17)], F, { cut, fur: 2.2 * k });
  blob(p, [V(5, -3, 9.5), V(13, -3, 8)], S, { cut, out: F[1] }); blob(p, [V(8, 9, 11), V(15, 9, 8.5)], S, { cut, out: F[1], lift: 0.1 });
  const h = 2.5 + 5 * roar;
  if (!cut) {
    const [mx, my] = V(12, 12, 0); blob(p, [[mx - 3 * k, my + h * 0.4, h * k * 0.7], [mx + 6 * k, my + h * 0.4, h * k * 0.62]], C, { lift: -0.7, out: K[0] });
    if (roar > 0.3) for (const d of [-3, 7]) { needle(p, mx + d * k, my - h * 0.3 * k, Math.PI / 2, 0, 7 * k, 4 * k, K, 0.05, WHITE); needle(p, mx + d * k, my + h * 1.1 * k, -Math.PI / 2, 0, 5.5 * k, 3.4 * k, K, 0.05, WHITE); }
    for (const [a, d] of [[4, 1], [14, -1]]) { const [ex, ey] = V(a, -3, 0); p.poly([[ex - 4.4 * k, ey - d * 2.4 * k], [ex + 4.4 * k, ey + d * 1.6 * k], [ex, ey + 3 * k]], K[0]); p.poly([[ex - 3 * k, ey - d * 0.8 * k], [ex + 3 * k, ey + d * 1.6 * k], [ex, ey + 2.6 * k]], G[5]); p.rect(Math.round(ex - 0.5 * k), Math.round(ey), Math.max(1, Math.round(1.6 * k)), Math.max(2, Math.round(1.9 * k)), C[2]); needle(p, ex - d * 5 * k, ey - 4.6 * k - d * 1.6 * k, d > 0 ? 0.42 : Math.PI - 0.42, 0, 10 * k, 3.4 * k, K, 0.4, K[0]); }
    p.rect(Math.round(x + 18 * k), Math.round(y + 3 * k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(1.5 * k)), K[1]);
  }
  blob(p, [V(-19, -8, 3.4), V(-4, -13, 4), V(17, -10, 3.2)], A, { cut, lift: 0.3 });                              // 금고
  for (const [a, b, l] of [[-10, -15, 13], [-2, -17, 19], [8, -15, 13]]) blob(p, [V(a, b, 3.4), V(a - 1, b - l * 0.6, 2.6), V(a - 2, b - l, 0.8)], A, { cut, lift: 0.15 }); blob(p, [V(1, -17, 4)], B, { cut, lift: 0.35, out: A[1] });   // 봉시관
}
/** 봉 — 무쇠 몸통에 금테 양 끝 */
export function staff(p, x0, y0, x1, y1, w, A, cut) { blob(p, [[x0, y0, w], [x1, y1, w]], K, { cut, lift: 0.15 }); const c = (x1 - x0) * 0.16, d = (y1 - y0) * 0.16; for (const [a, b, s] of [[x0, y0, 1], [x1, y1, -1]]) blob(p, [[a, b, w + 0.8], [a + c * s, b + d * s, w + 0.8]], A, { cut, lift: 0.15 }); }
