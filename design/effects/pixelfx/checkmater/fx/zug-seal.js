// 추크츠방의 족쇄(반복) — 갈 수 있는 여덟 칸이 차례로 닫히는 바닥 문양. 닫힌 칸에는 금빛 ×.
import { TAU, WHITE } from "../../core/index.js";
import { G, PALETTE, SY, checkRing, tile } from "./_lib.js";
export const meta = { name: "Zugzwang seal", desc: "The eight squares around you close one after another inside a checkered ring.", tags: ["checkmater"], size: [320, 220], origin: [160, 112], duration: 1.6, loop: true, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 1 } };
const ORD = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
export function draw(p, t) {
  const f = t / meta.duration, w = f * TAU;
  checkRing(p, 0, 0, 152, 13, 48, (w / 48) * 4);
  // 사슬 — 고리에서 가운데로 넷
  for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; for (let i = 0; i < 5; i++) { const r = 134 - ((f * 2) % 1) * 9 - i * 9; if (r < 92) continue; const x = Math.cos(a) * r, y = Math.sin(a) * r * SY; p.circle(x, y, 4.2, G[0]); p.ring(x, y, 3.6, 1.6, i & 1 ? G[3] : G[5]); } }
  const L = ORD.map(([i, j], n) => ({ i, j, n })).sort((a, b) => a.j - b.j);
  for (const { i, j, n } of L) {
    const u = (f * 8 - n + 8) % 8, shut = u < 6.2, z = u < 0.5 ? 16 * Math.sin((u / 0.5) * Math.PI) : 0, x = i * 44, y = j * 44 * SY;
    tile(p, x, y, 41, z, (i + j) & 1, 5, { white: u < 0.22, rim: shut ? G[3] : undefined });
    if (shut && u > 0.22) { const s = 9, q = s * SY; for (const d of [-1, 0, 1]) { p.line(x - s + d, y - z - q, x + s + d, y - z + q, u < 0.7 ? WHITE : G[4]); p.line(x + s + d, y - z - q, x - s + d, y - z + q, u < 0.7 ? WHITE : G[4]); } }
  }
}
