// 왕관 뿔 초승달 — 타원 위를 도는 날. 색 벌만 바꿔 흑 · 백이 같이 쓴다.
import { clamp, WHITE, TAU } from "../../core/index.js";
import { Chips, cb } from "./_lib.js";
export function crescent(R, C, G) {
  const ch = new Chips(R), RX = 108, RY = 62, A0 = -2.75, SPAN = 3.7; let t = 0;
  const head = () => cb(t / 0.2) * SPAN, tail = () => clamp((t - 0.13) / 0.32) ** 1.3 * SPAN;
  return {
    update(dt) {
      t += dt; ch.update(dt); const h = head();
      if (t < 0.36) for (let i = 0; i < 2; i++) { const a = A0 + (t < 0.2 ? h - R.range(0, 0.5) : R.range(tail(), h)), k = R.range(0.8, 1.06); if (R.chance(0.5)) ch.add(R.chance(0.75) ? "petal" : "dot", Math.cos(a) * RX * k, Math.sin(a) * RY * k, -Math.sin(a) * 130 + R.range(-40, 40), Math.cos(a) * 80 - R.range(10, 90), R.range(4, 9), R.chance(0.2) ? G : C, R.range(0.3, 0.5), { g: 150, drag: 2 }); }
    },
    draw(p) {
      const h = head(), l = tail();
      if (l < SPAN - 0.05) p.shade(-RX * 1.2, -RY * 1.35, RX * 1.2, RY * 1.35, (x, y, o) => {
        const a = Math.atan2(y / RY, x / RX), u = ((a - A0) % TAU + TAU) % TAU; if (u < l || u > h) return;
        const v = (u - l) / Math.max(0.1, h - l), w = 0.4 * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.6)), 0.7), d = Math.hypot(x / RX, y / RY);
        const f = Math.abs(((u / SPAN) * 11) % 1 - 0.5) * 2, tip = w * 0.42 * Math.pow(1 - f, 1.4), edge = 1 + tip; if (d > edge || d < 1 - w) return;   // 바깥 날의 왕관 뿔
        const q = (1 - d) / Math.max(0.01, w); o.a = 1;
        o.c = d > edge - 0.022 ? G[4] : q < 0 ? (f < 0.35 ? WHITE : G[5]) : q < 0.14 ? WHITE : q < 0.3 ? C[6] : q < 0.5 ? C[4] : q < 0.74 ? C[3] : q < 0.9 ? C[1] : C[0];
      });
      if (t < 0.26) { const a = A0 + h, x = Math.cos(a) * RX, y = Math.sin(a) * RY, r = 13 * (1 - t / 0.26); p.poly([[x, y - r * 1.8], [x + r * 0.3, y - r * 0.3], [x + r * 1.8, y], [x + r * 0.3, y + r * 0.3], [x, y + r * 1.8], [x - r * 0.3, y + r * 0.3], [x - r * 1.8, y], [x - r * 0.3, y - r * 0.3]], WHITE); }
      ch.draw(p);
    },
  };
}
