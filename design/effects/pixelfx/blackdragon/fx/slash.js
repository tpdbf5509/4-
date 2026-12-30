// 발도의 초승달 — 흰 날끝, 진홍 몸, 안쪽은 결을 따라 갈라지는 먹. 오른쪽을 보고 위에서 아래로. 바깥 반지름 140. crim 1 은 물속 분신의 검은 칼
import { seg, WHITE, TAU, Rng } from "../../core/index.js";
import { N, R, I, G, opts, cb, lock, sn, Motes, needle } from "./_lib.js";
export const meta = { name: "Iaido crescent", desc: "A white-edged crimson crescent dragging dry black ink.", tags: ["blackdragon"], size: [300, 320], origin: [120, 160], duration: 0.42, loop: false, fps: 24, bg: "ground", options: { ...opts, crim: 0 } };
const SW = 1.42, RO = 140;
export function create(o) {
  const g = new Rng(7), m = new Motes(g); let t = 0, n = 0;
  return { update(dt) { t += dt; m.update(dt); while (n < 34 && t > n * 0.003) { const a = -SW + 2 * SW * n / 34, r = g.range(105, 140), v = g.range(80, 260), c = Math.cos(a), s = Math.sin(a); m.add(n % 4 ? "dot" : "stone", c * r, s * r, -s * v + c * 90, c * v + s * 70, n % 4 ? 2.2 : 3.6, n % 4 ? (n % 3 ? N : R) : N, g.range(0.14, 0.3), { g: 120 }); n++; } },
    draw(p) {
      const h = cb(seg(t, -0.03, 0.12)), e = seg(t, 0.17, 0.42), C = o.crim ? N : R; if (e >= 1) return;
      p.shade(-60, -RO - 2, RO + 2, RO + 2, (x, y, q) => {
        const r = Math.hypot(x, y), a = Math.atan2(y, x), u = (a + SW) / (2 * SW); if (u < 0 || u > h || r > RO) return;
        const b0 = e ** 1.3, b = (u / h - b0) / (1 - b0); if (b < 0) return;                             // 꼬리부터 걷히며 가늘어진다. 토막 나지 않는다
        const w = 58 * Math.sin(Math.PI * Math.min(1, b * 0.95 + 0.02)) ** 0.75 * (0.55 + 0.45 * b) * (1 - 0.7 * e), v = (RO - r) / w; if (v > lock(r, u - t)) return;
        q.a = 1; q.c = v < 0.035 || (v < 0.06 && b > 0.6) ? (o.crim ? R[5] : WHITE) : v < 0.09 ? C[5] : v < 0.14 ? C[4] : v < 0.2 ? C[3] : v < 0.24 ? R[1] : sn(r / 4, u * 5) > 0.62 ? N[v < 0.6 ? 3 : 2] : N[v < 0.5 ? 1 : 0];
      });
      m.draw(p);
    } };
}
