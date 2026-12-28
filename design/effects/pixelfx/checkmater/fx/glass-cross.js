// 이단심판 — 스테인드글라스가 십자로 피었다가 판유리째 깨져 날아간다.
import { Rng, seg, WHITE, TAU, rand } from "../../core/index.js";
import { G, K, I, PALETTE, cb, needle, Chips } from "./_lib.js";
export const meta = { name: "Glass cross", desc: "A leaded stained-glass cross flares open and shatters pane by pane.", tags: ["checkmater"], size: [400, 420], origin: [200, 250], duration: 1.4, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 6 } };
const Y = -30;
export function create(o) {
  const R = new Rng(o.seed), ch = new Chips(R), panes = []; let t = 0;
  // 네 팔 — 팔마다 마름모 판을 줄지어 놓는다. 아래로 갈수록 길다
  for (const [dx, dy, len] of [[0, -1, 118], [1, 0, 112], [0, 1, 84], [-1, 0, 100]]) { const n = Math.round(len / 13); for (let i = 0; i < n; i++) for (let s = -1; s <= 1; s++) { const d = 12 + i * 13, w = 8 + i * 1.9 + (i === n - 1 ? 3 : 0); panes.push({ x: dx * d - dy * s * w, y: dy * d + dx * s * w, dx, dy, d, s, w, q: R.range(0, 1), C: [I, K, G][(i + s + 6) % 3] }); } }
  ch.burst("dot", 0, Y, 50, 420, 200, 3, [G, I], 0.6, { floor: 90 });
  return {
    update(dt) { t += dt; ch.update(dt); for (const q of panes) if (!q.off && t > 0.34 + q.d * 0.0016 + q.q * 0.1) { q.off = 1; ch.add("glass", q.x, Y + q.y, q.x * 1.7 + R.range(-60, 60), q.y * 1.2 - R.range(20, 190), R.range(6, 13), q.C, R.range(0.45, 0.8), { floor: 80, g: 420 }); } },
    drawBack(p) { const u = seg(t, 0, 0.5); if (u < 1) for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.196; needle(p, 0, Y, a, 24 + 70 * u, (i & 1 ? 84 : 128) * (0.4 + 0.65 * cb(u)), 9 * (1 - u), i & 1 ? K : G); } },
    draw(p) {
      const g = cb(seg(t, 0, 0.13)) * 130;
      for (const q of panes) { if (q.off || q.d > g) continue; const h = 8, w = q.w * 0.62, A = (a, b) => [q.x + q.dx * a - q.dy * b, Y + q.y + q.dy * a + q.dx * b], hot = g < 129 || t < 0.17, f = rand(q.d, q.s, Math.floor(t * 20)) > 0.82;
        p.poly([A(-h - 1, 0), A(0, -w - 2), A(h + 2, 0), A(0, w + 2)], G[1]); p.poly([A(-h + 1, 0), A(0, -w), A(h, 0), A(0, w)], hot || f ? WHITE : q.s < 0 ? q.C[5] : q.s ? q.C[3] : q.C[4]); p.line(...A(-h + 1, 0), ...A(0, -w), q.C[6]); }
      const e = seg(t, 0.36, 0.6), r = 24 * cb(seg(t, 0, 0.1)) * (1 - e * e);
      if (r > 1) { p.circle(0, Y, r + 3, G[1]); p.circle(0, Y, r, (d, a) => { const k = Math.floor((a / TAU + 1) * 8 + t * 6) & 1; return d < 0.4 ? WHITE : d > 0.86 ? G[4] : k ? I[5] : K[3]; }); }
      if (t < 0.06) p.circle(0, Y, 34, WHITE);
      ch.draw(p);
    },
  };
}
