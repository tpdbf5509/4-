// 시전 섬광 — 등 뒤에서 도는 불꽃 광배. 금테 두 겹 사이로 진홍 불 혀 열여섯이 돌고 빛살이 뻗는다.
import { seg, TAU } from "../../core/index.js";
import { G, C, W, ramp, opts, cb, inn, needle, hoop, glint } from "./_lib.js";
export const meta = { name: "Halo", desc: "A flaming golden mandorla flares and spins behind the caster.", tags: ["wukong"], size: [300, 300], origin: [150, 150], duration: 0.7, loop: false, fps: 24, bg: "ground", options: { ...opts } };
export function draw(p, t, o) {
  const A = ramp(o), B = o.crim ? G : C, i0 = cb(seg(t, 0, 0.14)), e = seg(t, 0.36, 0.7), r = 78 * i0 * (1 + 0.35 * inn(e)), k = 1 - e; if (k <= 0.02) return;
  for (let i = 0; i < 12; i++) needle(p, 0, 0, i / 12 * TAU - t * 0.9, r + 6 + 40 * e, r + (i % 3 ? 46 : 70) * i0, (i % 3 ? 11 : 17) * k, A, 0.2);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + t * 2.2, l = 44 + 13 * Math.sin(i * 2.3 + t * 26); needle(p, Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, a + 0.75, 0, l * i0 * (1 - e * 0.7), 25 * k, i % 4 ? B : A, 0.32, (i % 4 ? B : A)[6]); }
  hoop(p, 0, 0, r, 11 * k + 1, 1, A, { n: 8, gap: 0.06 + e * 0.8, rot: t * 1.6 }); hoop(p, 0, 0, r * 0.8, 5 * k + 0.8, 1, B, { n: 16, gap: 0.3 + e * 0.6, rot: -t * 2.4 });
  for (let i = 0; i < 4; i++) { const g = seg(t, 0.06 + i * 0.07, 0.32 + i * 0.07), a = i * 1.7 + 0.6; if (g > 0 && g < 1) glint(p, Math.cos(a) * r, Math.sin(a) * r, 18 * Math.sin(g * Math.PI), A); }
}
