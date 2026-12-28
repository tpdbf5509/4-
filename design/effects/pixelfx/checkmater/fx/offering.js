// 제물(반복) — 작은 기물과 칸 조각이 바닥 소용돌이를 타고 가운데 검은 구멍으로 빨려 든다.
import { TAU, rand, clamp } from "../../core/index.js";
import { G, K, I, PALETTE, SY, checkRing, glyph, tile } from "./_lib.js";
export const meta = { name: "Offering", desc: "Little chessmen and torn squares spiral down into a black well.", tags: ["checkmater"], size: [400, 340], origin: [200, 190], duration: 1.2, loop: true, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 1 } };
const KIND = ["pawn", "rook", "pawn", "bishop", "knight", "pawn", "queen", "pawn"];
function arms(p, f) {
  p.shade(-164, -104, 164, 104, (x, y, o) => { const dx = x, dy = y / SY, r = Math.hypot(dx, dy); if (r < 38 || r > 160) return; const a = Math.atan2(dy, dx) + Math.log(r) * 2.1 + f * TAU, k = ((a / TAU) * 5 % 1 + 1) % 1, w = 0.56 * (1 - r / 165) ** 0.8 + 0.03; if (k > w) return; o.a = 1; const v = k / w; o.c = v < 0.12 ? G[4] : v < 0.3 ? K[4] : v < 0.6 ? K[3] : K[1]; });
}
function pit(p, f) { p.ellipse(0, 0, 44, 44 * SY, K[0]); checkRing(p, 0, 0, 46, 8, 20, -f * TAU / 5, SY); p.ellipse(0, 4, 32, 32 * SY, K[0]); for (let i = 0; i < 5; i++) { const r = 34 - ((f * 5 + i) % 5) * 7; if (r > 3) p.ellipse(0, 4, r, r * SY, (d) => (d > 0.88 ? K[3] : K[0])); } }
export function drawBack(p, t) { arms(p, t / meta.duration / 5); pit(p, t / meta.duration); }
export function draw(p, t) {
  const L = [];
  for (let i = 0; i < 40; i++) { const u = (t / meta.duration + rand(i, 1)) % 1, e = u * u, a = rand(i, 2) * TAU + u * 3.6 + e * 4, r = 158 * (1 - e) + 4; L.push([Math.cos(a) * r, Math.sin(a) * r * SY, i, u]); }
  L.sort((a, b) => a[1] - b[1]);
  for (const [x, y, i, u] of L) { const k = clamp((1 - u) * 5) * clamp(u * 6), z = Math.sin(u * Math.PI) * (16 + rand(i, 3) * 30); if (k <= 0.1) continue;
    if (i % 5 === 0) glyph(p, KIND[(i / 5) % 8], x, y - z, Math.round(36 * k), i & 1 ? I : K, { rim: G[4] }); else tile(p, x, y, (7 + rand(i, 4) * 7) * k, z, i & 1, 3, { rim: i % 4 === 1 ? G[5] : undefined }); }
}
