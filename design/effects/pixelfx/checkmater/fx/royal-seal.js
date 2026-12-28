// 처형의 문양(반복) — 흑백 고리 위에 여섯 기물이 서서 돌고 가운데 왕관이 빛난다.
import { TAU } from "../../core/index.js";
import { G, K, I, PALETTE, SY, checkRing, crown, glyph } from "./_lib.js";
export const meta = { name: "Royal seal", desc: "Six chessmen ride a checkered ring round a burning crown.", tags: ["checkmater"], size: [380, 290], origin: [190, 165], duration: 2.4, loop: true, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 1 } };
const KIND = ["king", "knight", "bishop", "queen", "rook", "pawn"];
function men(p, f, far) { for (const [k, i] of KIND.map((k, i) => [k, i]).sort((a, b) => Math.sin((a[1] / 6 + f / 3) * TAU) - Math.sin((b[1] / 6 + f / 3) * TAU))) { const a = (i / 6 + f / 3) * TAU, y = Math.sin(a); if (y < 0 !== far) continue; glyph(p, k, Math.cos(a) * 148, y * 148 * SY, 58, i & 1 ? K : I, { rim: G[4], flip: Math.cos(a + 1.57) < 0 ? -1 : 1 }); } }
export function drawBack(p, t) {
  const f = t / meta.duration; checkRing(p, 0, 0, 176, 15, 60, (f * TAU) / 5); checkRing(p, 0, 0, 122, 10, 36, (-f * TAU) / 9);
  const P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r * SY]; for (let i = 0; i < 6; i++) { const a = (i / 6 + f / 6) * TAU; for (const d of [0, 1]) p.line(...P(a, 110).map((v, k) => v + (k ? d : 0)), ...P(a + TAU / 3, 110).map((v, k) => v + (k ? d : 0)), d ? G[2] : G[4]); }
  p.ellipse(0, 0, 62, 62 * SY, (d) => (d > 0.94 ? G[4] : d > 0.88 ? G[1] : K[1]));
  crown(p, 0, 22 + 3 * Math.sin(f * TAU * 2), 84, 56, G);
  men(p, f, true);
}
export function draw(p, t) { men(p, t / meta.duration, false); }
