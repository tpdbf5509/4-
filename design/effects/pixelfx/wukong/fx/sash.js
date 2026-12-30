// 천의 자락(반복) — 등 뒤로 진홍 천 자락 둘이 늘 나부낀다. 몸 뒤 층.
// 옵션 crim 은 단계다: 0 평상시(진홍) · 1 분노(진한 붉은색 천에 금테와 금줄, 황금 자락) · 2 분노 75 이상(황금 자락이 길어지고 금 불티가 많아진다)
import { TAU, hex } from "../../core/index.js";
import { G, C, opts } from "./_lib.js";
const D = ["#170307", "#3d060e", "#6b0c18", "#951523", "#bb2a2c", "#dd5a3c", "#f6b56a"].map(hex);   // 분노 — 진한 붉은 천
export const meta = { name: "Sash", desc: "Crimson celestial sashes stream behind the body and turn deep red and gold with rage.", tags: ["wukong"], size: [320, 190], origin: [160, 160], duration: 1.2, loop: true, fps: 15, bg: "ground", options: { ...opts, seed: 3 } };
export function draw(p, t, o) {
  const ph = t / meta.duration * TAU, N = 220, lv = o.crim | 0, X = lv ? D : C;
  const B = [[96, 8, 2.2, -0.15, 0.5, X, 0], [142, 15, 0, 0.75, 0, X, 0]]; if (lv) B.unshift([lv > 1 ? 158 : 128, lv > 1 ? 11 : 9, 0.9, 0.5, 0.05, G, 1]);   // 황금 자락은 붉은 천 뒤
  for (const s of [-1, 1]) for (const [L, w, off, lift, hang, R, gold] of B) {
    const pts = [[s * 4, -40]];
    for (let i = 1; i <= N; i++) { const u = i / N, a = -0.1 - lift * Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.6) * 1.35 + hang * u + Math.sin(ph - u * 7 + off + (s > 0 ? 1.1 : 0)) * (0.25 + 0.95 * u) * Math.min(1, u * 4), q = pts[i - 1]; pts.push([q[0] + Math.cos(a) * L / N * s, q[1] + Math.sin(a) * L / N]); }
    const tw = (u) => Math.cos(ph - u * 7 + off + 0.8), wd = (u) => w * Math.min(1, 0.4 + u * 4) * (u > 0.8 ? 1 - ((u - 0.8) / 0.2) ** 2 : 1) * (0.5 + 0.5 * Math.abs(tw(u))), trim = lv ? 0.72 : 0.76;
    for (let i = 0; i <= N; i++) p.circle(...pts[i], wd(i / N) / 2 + 1.2, gold ? D[1] : R[0]);
    for (let i = 1; i <= N; i++) {
      const u = i / N, h = Math.max(0.6, wd(u) / 2), [x, y] = pts[i], [a, b] = pts[i - 1], l = Math.hypot(x - a, y - b) || 1, nx = -(y - b) / l * s, ny = (x - a) / l * s, k = tw(u);
      for (let d = -h; d <= h; d += 0.4) {
        const v = d / h, q = Math.abs(v);
        const c = gold ? (k > 0.4 ? (v < -0.4 ? G[5] : v < 0.3 ? G[4] : G[3]) : k > -0.2 ? G[3] : k > -0.6 ? G[2] : G[1]) : q > trim && h > 2 ? (k > 0 ? G[4] : G[lv ? 3 : 2]) : lv && h > 5 && q < 0.1 ? G[k > 0 ? 4 : 2] : k > 0.5 ? (v < 0 ? R[4] : R[3]) : k > 0 ? R[3] : k > -0.55 ? R[2] : R[1];
        p.px(x + nx * d, y + ny * d, c);
      }
    }
  }
  const n = [0, 14, 26][lv];                       // 금 불티는 분노일 때만 오른다
  for (let i = 0; i < n; i++) { const q = (t / meta.duration + i / n) % 1, x = ((i * 47) % 130) - 65 + Math.sin(q * 7 + i) * 5, y = 2 - q * 124; if (q < 0.9) p.rect(Math.round(x), Math.round(y), q < 0.6 ? 2 : 1, q < 0.6 ? 2 : 1, i % 3 ? G[5] : D[5]); }
}
