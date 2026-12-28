// 대각선 두 번 베기 + 폰 잔상이 지워지는 모습 — 흑 · 백이 같이 쓴다.
import { seg, WHITE } from "../../core/index.js";
import { Chips, cb, cells } from "./_lib.js";
export function erase(R, C, G) {
  const ch = new Chips(R), H = 118, B = 6, blocks = {}; let t = 0, a = 0, b = 0;
  for (const [x, y, e, u] of cells("pawn", H)) { const k = `${Math.floor(x / B)},${Math.floor(y / B)}`; (blocks[k] ??= { i: Math.floor(x / B), j: Math.floor(y / B), r: R.range(0, 1), px: [] }).px.push([x, y, e, u]); }
  const cut = (p, t0, dir, L, w) => {
    const u = seg(t, t0, t0 + 0.08), e = seg(t, t0 + 0.1, t0 + 0.34); if (u <= 0 || e >= 1) return;
    const cx = 0, cy = -44, an = dir > 0 ? 0.66 : Math.PI - 0.52, c = Math.cos(an), s = Math.sin(an), d0 = -L + L * 2 * e * e, d1 = -L + L * 2 * cb(u);
    p.shade(cx - L, cy - L, cx + L, cy + L, (x, y, o) => { const d = (x - cx) * c + (y - cy) * s, q = -(x - cx) * s + (y - cy) * c - Math.sin((d / L) * 2.2) * 7; if (d < d0 || d > d1) return; const hw = w * (1 - e) * (1 - (d / L) ** 2) + 0.4, v = q / hw; if (Math.abs(v) > 1) return; o.a = 1; o.c = Math.abs(v) < 0.34 ? WHITE : v < -0.8 ? G[4] : v < 0 ? C[6] : v < 0.66 ? C[4] : C[1]; });
  };
  return {
    update(dt) { t += dt; ch.update(dt);
      if (!a && t > 0.05) { a = 1; ch.burst("dot", 0, -44, 22, 380, 150, 3, [G, C], 0.4, { floor: 40 }); }
      if (!b && t > 0.17) { b = 1; ch.burst("tile", 0, -44, 12, 240, 150, 7, [C, G], 0.55, { floor: 30 }); ch.burst("dot", 0, -44, 20, 380, 150, 3, [G], 0.4, { floor: 40 }); } },
    draw(p) {
      for (const q of Object.values(blocks)) { const at = 0.17 + q.r * 0.26 + (1 + q.j / 20) * 0.08, e = seg(t, at, at + 0.14); if (e >= 1) continue; const cutSide = q.i * 0.78 - (q.j + 7) > 0 ? 1 : -1, off = seg(t, 0.06, 0.2) * 7 * cutSide, X = off * 0.8, Y = off * 0.6 - e * 26;
        if (e > 0) { const s = Math.max(1, Math.round(B * (1 - e))); p.rect(q.i * B + X, q.j * B + Y, s, s, e < 0.45 ? WHITE : G[4]); } else for (const [x, y, d, u] of q.px) p.px(x + X, y + Y, t < 0.04 ? WHITE : d ? G[4] : C[u < 0.25 ? 5 : u < 0.5 ? 4 : u < 0.75 ? 3 : 2]); }
      cut(p, 0.03, 1, 112, 11); cut(p, 0.15, -1, 112, 13); ch.draw(p);
    },
  };
}
