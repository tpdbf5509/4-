// 발도의 초승달 — 흰 날끝, 진홍 몸, 안쪽은 마른 붓으로 번진 먹. 오른쪽을 보고 위에서 아래로. 바깥 반지름 140. crim 1 은 물속 분신의 검은 칼
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, I, G, opts, cb, dry, Motes, needle } from "./_lib.js";
export const meta = { name: "Iaido crescent", desc: "A white-edged crimson crescent dragging dry black ink.", tags: ["blackdragon"], size: [300, 320], origin: [120, 160], duration: 0.42, loop: false, fps: 24, bg: "ground", options: { ...opts, crim: 0 } };
const SW = 1.42, RO = 140;
export function create(o) {
  const g = new Rng(7), m = new Motes(g); let t = 0, n = 0;
  return { update(dt) { t += dt; m.update(dt); while (n < 34 && t > n * 0.003) { const a = -SW + 2 * SW * n / 34, r = g.range(105, 140), v = g.range(80, 260), c = Math.cos(a), s = Math.sin(a); m.add(n % 4 ? "dot" : "stone", c * r, s * r, -s * v + c * 90, c * v + s * 70, n % 4 ? 2.2 : 3.6, n % 4 ? (n % 5 ? R : G) : N, g.range(0.14, 0.3), { g: 120 }); n++; } },
    draw(p) {
      const h = cb(seg(t, -0.03, 0.12)), e = seg(t, 0.1, 0.4), C = o.crim ? N : R; if (e >= 1) return;
      p.shade(-60, -RO - 2, RO + 2, RO + 2, (x, y, q) => {
        const r = Math.hypot(x, y), a = Math.atan2(y, x), u = (a + SW) / (2 * SW); if (u < 0 || u > h || r > RO) return;
        const b = u / h, w = 58 * Math.sin(Math.PI * Math.min(1, b * 0.9 + 0.06)) ** 0.75 * (0.55 + 0.45 * b) * (1 - 0.35 * e), v = (RO - r) / w; if (v > 1) return;
        const band = Math.floor(r / 2.4), tail = (1 - b) * 0.8 + v * 0.55; if (dry(band, u, (v > 0.3 ? 0.18 * v : 0) + e * (0.35 + tail), 3)) return;
        q.a = 1; q.c = v < 0.07 || (v < 0.13 && b > 0.6) ? (o.crim ? R[5] : WHITE) : v < 0.2 ? C[5] : v < 0.34 ? C[4] : v < 0.52 ? C[3] : v < 0.62 ? C[2] : v < 0.7 ? R[1] : nz2(band, u) ? N[2] : N[0];
      });
      if (h < 1 || t < 0.14) { const a = -SW + 2 * SW * h; needle(p, Math.cos(a) * 80, Math.sin(a) * 80, a, 0, 66, 9, I, 0.3, WHITE); } m.draw(p);
    } };
}
const nz2 = (b, u) => Math.sin(b * 5.1 + u * 30) > 0.4;
