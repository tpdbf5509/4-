// 눈보다 빠른 칼길 — 활처럼 휜 가는 검기가 먼저 스치고, 진홍으로 부풀며 뒤쪽으로 먹빛 불꽃 자락을 흘리다가 바람에 풀린다. 왼쪽 끝이 기준, 길이 300
import { seg, WHITE, Rng } from "../../core/index.js";
import { N, R, G, opts, cb, fbm, Motes } from "./_lib.js";
export const meta = { name: "Iaido stroke", desc: "A bowed blade wind swells crimson and trails licking black fire.", tags: ["blackdragon"], size: [330, 150], origin: [15, 75], duration: 0.5, loop: false, fps: 24, bg: "ground", options: { ...opts } };
const L = 300, mid = (u) => 15 - 30 * Math.sin(u * Math.PI) ** 0.9 + 5 * Math.sin(u * 7);
export function create() {
  const g = new Rng(9), m = new Motes(g); let t = 0, on = 0;
  return { update(dt) { t += dt; if (!on && t > 0.05) { on = 1; for (let i = 0; i < 38; i++) { const u = g.range(0.05, 0.98); m.add("dot", u * L, mid(u), g.range(60, 240), g.range(-20, 130), 2.4, i % 3 ? N : R, g.range(0.18, 0.4), { g: -120 }); } } m.update(dt); },
    draw(p) {
      const f = t * 24, e = seg(t, 0.15, 0.5), grow = f < 1 ? 0 : cb(seg(t, 0.02, 0.12)); if (e >= 1) return;
      p.shade(-4, -60, L + 6, 66, (x, y, q) => {
        const u = x / L; if (u < 0 || u > 1) return; const lens = Math.sin(Math.min(1, u * 0.93 + 0.05) * Math.PI) ** 0.7, wob = (fbm(u * 9 - t * 6, 3) - 0.5) * 9 * e, d = y - mid(u) - wob;
        const edge = (f < 1 ? 1.6 : 7 * grow * (1 - e)) * lens, tail = f < 1 ? 0 : (10 + 46 * fbm(u * 9 + 2 - t * 7, d * 0.035)) * lens * grow * (1 - 0.25 * e);   // 앞날은 날카롭고 뒤는 불꽃 자락
        if (d < -edge || d > tail + 0.8) return; const v = d < 0 ? 0 : d / Math.max(1, tail); if (e && fbm(u * 11 - t * 5, d * 0.09 + 4) < e * (0.55 + 0.6 * v)) return;
        q.a = 1; q.c = f < 1 ? R[6] : d < -edge * 0.55 ? N[0] : d < -edge * 0.2 ? R[4] : d < 0.8 ? WHITE : v < 0.09 ? R[4] : v < 0.17 ? R[3] : v < 0.21 ? R[1] : v < 0.94 ? N[fbm(u * 14 - t * 6, v * 4) > 0.55 ? 3 : 0] : R[2];
      });
      m.draw(p);
    } };
}
