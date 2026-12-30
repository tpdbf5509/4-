// 흑룡검 — 칸 0 뽑은 검 · 1 검집에 든 검 · 2 빈 검집. 손잡이 쪽이 왼쪽이고 기준점은 코등이. 은백색 곧은 양날, 넓은 금색 코등이, 검신 아래 붉은 뿔 장식, 짙은 적갈색 검집
import { N, R, G, I, opts, blob, needle } from "./_lib.js";
import { hex, WHITE } from "../../core/index.js";
const S = ["#120a0b", "#241215", "#32191c", "#4a262a", "#693a3c", "#946060", "#c49a90"].map(hex);
export const meta = { name: "Black dragon sword", desc: "A straight silver double-edged sword, its scabbard, and both together.", tags: ["blackdragon"], size: [150, 60], origin: [40, 30], duration: 0.3, loop: true, fps: 10, bg: "ground", options: { ...opts } };
export function draw(p, t) {
  const i = Math.round(t * 10);
  if (i === 0) { p.shade(2, -6, 100, 6, (x, y, q) => { const w = x > 82 ? 5 * (1 - (x - 82) / 17) : 5; if (Math.abs(y) > w) return; q.a = 1; const e = w - Math.abs(y); q.c = e < 0.9 ? I[1] : Math.abs(y) < 0.7 ? I[3] : y < 0 ? WHITE : I[4]; }); for (const [x, a, l] of [[10, 0.75, 17], [20, 0.62, 21], [32, 0.5, 17]]) needle(p, x, 3, a, 0, l, 6.5, R, 0.2, R[5]); }
  else { blob(p, [[8, 0, 5.4], [98, 3, 4.4]], S, { lift: -0.05 }); for (const [x, y] of [[12, 0], [38, 1], [70, 2]]) p.rect(x, y - 6, 4, 12, G[3]); blob(p, [[96, 3, 5], [104, 3.4, 3.6]], G, { lift: 0 }); for (const x of [20, 28, 48, 56, 64, 80, 88]) p.line(x, -2 + x * 0.02, x + 4, 3 + x * 0.02, R[2]); }
  if (i < 2) { blob(p, [[-28, 0, 3.6], [-4, 0, 3.6]], S, { lift: 0.05 }); for (let x = -26; x < -4; x += 5) p.line(x, -3, x + 3, 3, R[3]); blob(p, [[-32, 0, 4.4]], G, {}); blob(p, [[0, -11, 3], [2, 0, 4.4], [0, 11, 3]], G, { lift: 0.1 }); needle(p, 0, -11, -0.9, 0, 9, 5, G, 0.2, G[6]); needle(p, 0, 11, 0.9, 0, 9, 5, G, 0.2, G[6]); p.circle(2, 0, 1.8, R[4]); }
}
