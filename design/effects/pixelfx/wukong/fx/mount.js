// 오행산 — 다섯 손가락 같은 돌기둥 봉우리. 허리에 상운, 앞면에 봉인 부적. ruin 1 이면 금빛 금이 가고 조각나 흩어진다.
import { Rng, seg, WHITE, TAU, clamp } from "../../core/index.js";
import { G, C, K, W, S, ramp, opts, cb, curl, needle } from "./_lib.js";
export const meta = { name: "Five peak mountain", desc: "Five finger-like stone peaks sealed by a talisman; shatters into tumbling slabs.", tags: ["wukong"], size: [380, 330], origin: [190, 270], duration: 0.8, loop: false, fps: 20, bg: "ground", options: { ...opts, ruin: 0 } };
// [가운데 x, 꼭대기 높이, 밑 반폭, 앞뒤]
const PEAK = [[-66, 92, 30, 1], [66, 100, 31, 1], [-36, 146, 32, 1], [37, 134, 32, 1], [0, 176, 36, 0]];
const nz = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
const sm = (a, b) => { const i = Math.floor(a), f = a - i, u = f * f * (3 - 2 * f); return nz(i, b) * (1 - u) + nz(i + 1, b) * u; };
const ROCK = [K[0], K[1], K[2], K[3], K[4], K[5], K[6]];
function peakAt(x, h) {                            // 그 점의 색 번호(없으면 -1). h 는 땅에서 높이
  for (let n = 4; n >= 0; n--) { // 앞에 선 봉우리부터 — 가운데 · 안쪽 둘 · 바깥 둘
    const i = [0, 1, 2, 3, 4][n], [cx, top, w] = PEAK[i], b = -Math.sqrt(Math.max(0, 1 - (x / 104) ** 2)) * 9; if (h < b || h > top) continue;
    const v = clamp(h / top), hw = w * (v > 0.86 ? 0.78 * Math.sqrt(Math.max(0, (1 - v) / 0.14)) : 0.78 + 0.34 * (1 - v) ** 1.6) + (sm(h * 0.11, i) - 0.5) * 7, sx = (x - cx) / hw; if (Math.abs(sx) > 1) continue;
    if (Math.abs(sx) > 1 - 1.6 / hw || h > top - 1.5) return [0, i, v];
    const rib = sm(sx * 3.2 + sm(h * 0.045, i + 5) * 1.5 + 10, i + 9), step = sm(h * 0.09 + sx * 1.4, i + 20), l = -sx * 0.62 + (rib - 0.5) * 1.5 + (step - 0.5) * 0.7 + (v - 0.45) * 0.6;
    return [Math.abs(rib - 0.5) < 0.035 ? 1 : l > 0.72 ? 5 : l > 0.3 ? 4 : l > -0.1 ? 3 : l > -0.55 ? 2 : 1, i, v];
  }
  return null;
}
function seal(x, h, t, A, B) {                     // 부적 — 앞면 가운데 세로 종이와 글씨
  const u = x / 15, v = (h - 62) / 34; if (Math.abs(u) > 1 || Math.abs(v) > 1) return null;
  if (Math.abs(u) > 0.88 || Math.abs(v) > 0.94) return B[1]; if (Math.abs(u) > 0.7 || Math.abs(v) > 0.86) return B[3];
  const c = Math.floor((v + 0.86) / 1.72 * 5), q = ((v + 0.86) / 1.72 * 5) % 1, ink = q > 0.14 && q < 0.86 && ((Math.abs(u) < 0.12) || (Math.abs(q - 0.3) < 0.09) || (c % 2 ? Math.abs(q - 0.68) < 0.09 : Math.abs(Math.abs(u) - 0.42) < 0.1 && q < 0.72));
  const sweep = Math.abs(v + 1.4 - (t / 0.8) * 2.8) < 0.22; return ink ? (sweep ? WHITE : B[2]) : sweep ? WHITE : A[5];
}
function pix(x, h, t, o, A, B) {
  const q = peakAt(x, h); if (!q) return 0; const s = seal(x, h, t, A, B); if (s) return s;
  const [n, i, v] = q; if (n === 0) return ROCK[0];
  if (v > 0.8 + sm(x * 0.2, i + 40) * 0.12) return A[Math.min(5, n + (v > 0.94 ? 1 : 0))];         // 햇빛 든 꼭대기
  if (n < 4 && v < 0.72 && sm(x * 0.16, i + 60) * sm(h * 0.13 + i, 61) > 0.5) return n > 2 ? S[2] : S[1];   // 바위틈 이끼
  return ROCK[n];
}
export function draw(p, t, o) {
  const A = ramp(o), B = o.crim ? G : C;
  if (!o.ruin) {
    p.shade(-112, -182, 112, 14, (x, y, q) => { const c = pix(x, -y, t, o, A, B); if (c) { q.c = c; q.a = 1; } });
    const tilt = Math.sin(t / 0.8 * TAU) * 2; for (const [x, y, s, d] of [[-84, -26, 13, -1], [-58, -18, 11, 1], [70, -24, 14, 1], [44, -14, 10, -1], [-44, -78, 9, -1], [52, -84, 10, 1]]) { for (let k = 0; k < 3; k++) p.line(x - d * (6 + k * 5) + tilt, y + s * 0.5 + k, x - d * (30 - k * 6) + tilt, y + s * 0.5 + k, W[k ? 3 : 5]); curl(p, x + tilt * d, y, s, d, W, { th: 2.4 }); }
    return;
  }
  // 깨짐 — 0.1초 동안 금이 가고, 조각마다 제 힘으로 날아가며 떨어진다
  const R = new Rng(5), T = Math.max(0, t - 0.08), pcs = [];
  for (let i = 0; i < 30; i++) { const cx = R.range(-84, 84), cy = R.range(4, 150 - Math.abs(cx) * 0.9); pcs.push({ cx, cy, vx: cx * R.range(2.2, 3.6) + R.range(-40, 40), vy: 90 + cy * 1.6 + R.range(0, 120), w: R.range(-7, 7) }); }
  const own = (x, h) => { let b = 1e9, c = 1e9, k = 0; for (let i = 0; i < pcs.length; i++) { const d = (pcs[i].cx - x) ** 2 + ((pcs[i].cy - h) * 0.8) ** 2; if (d < b) { c = b; b = d; k = i; } else if (d < c) c = d; } return [k, Math.sqrt(c) - Math.sqrt(b)]; };
  if (T <= 0) { p.shade(-112, -182, 112, 14, (x, y, q) => { const c = pix(x, -y, 0, o, A, B); if (!c) return; const [, e] = own(x, -y); q.a = 1; q.c = e < 1.6 ? WHITE : e < 3.6 ? A[4] : c; }); return; }
  const s = 1 - 0.75 * seg(t, 0.38, 0.8); if (s <= 0.26) return;
  pcs.forEach((b, i) => {
    const X = b.cx + b.vx * T, Y = Math.max(-12 + (i % 5) * 3, b.cy + b.vy * T - 520 * T * T), a = b.w * T, c = Math.cos(a), n = Math.sin(a), r = 34 * s;
    p.shade(X - r, -Y - r, X + r, -Y + r, (x, y, q) => { const dx = (x - X) / s, dy = (-y - Y) / s, sx = b.cx + dx * c + dy * n, sh = b.cy - dx * n + dy * c, [k, e] = own(sx, sh); if (k !== i || Math.hypot(sx - b.cx, sh - b.cy) > 32) return; const col = pix(sx, sh, 0, o, A, B); if (!col) return; q.a = 1; q.c = e < 2.2 ? (T < 0.14 ? A[4] : K[0]) : col; });
  });
  if (T < 0.2) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2; needle(p, 0, -60, a, 40 + T * 500, 40 + T * 500 + 60 * (1 - T / 0.2), 9, i & 1 ? A : B); }
}
