// 정해신침 — 동해의 해일. 물마루가 발톱처럼 갈라져 앞으로 말리는 큰 파도. 오른쪽으로 달린다. 앞부분은 되풀이, 뒷부분은 부서져 흩어진다.
import { clamp, seg, TAU, WHITE } from "../../core/index.js";
import { S, G, C, opts, cb, melt, Motes } from "./_lib.js";
export const meta = { name: "Great surge", desc: "A towering clawed wave curls forward and breaks into spray.", tags: ["wukong"], size: [270, 230], origin: [120, 196], duration: 0.8, loop: false, fps: 20, bg: "ground", options: { ...opts } };
const nz = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
export function draw(p, t, o) {
  const f = Math.round(t * 20), up = cb(seg(f, -1, 4)), e = seg(f, 10, 16), cut = melt(e), H = 150 * up * (1 - 0.35 * e);
  if (e >= 1) return;
  // 말린 등뼈 — 뒤 바닥에서 올라 앞으로 넘어 발톱 끝까지. 각 점의 굵기
  const N = 60, sp = []; for (let i = 0; i <= N; i++) { const u = i / N, a = Math.PI * (1.02 + u * 1.22), rx = 62, X = u < 0.45 ? -96 + 74 * (u / 0.45) ** 1.3 : -22 + Math.sin((u - 0.45) / 0.55 * Math.PI * 0.95) * rx + (u - 0.45) * 40, Y = u < 0.45 ? -H * (u / 0.45) ** 1.5 * 0.78 : -H * (0.78 + 0.24 * Math.sin((u - 0.45) / 0.55 * Math.PI) - 0.42 * ((u - 0.45) / 0.55) ** 2); sp.push([X, Y, 27 * (1 - u) ** 0.7 + 5, u]); }
  // 물 몸통 — 등뼈 아래를 채우고 줄무늬가 등뼈를 따라 흐른다
  p.shade(-112, -H * 1.15, 100, 10, (x, y, q) => {
    if (cut && cut(x, y)) return; let b = 1e9, k = 0; for (let i = 0; i < sp.length; i++) { const d = Math.hypot(sp[i][0] - x, sp[i][1] - y) - sp[i][2]; if (d < b) { b = d; k = i; } }
    const inside = b < 0, belly = y > sp[27][1] * (0.2 + 0.8 * clamp((x + 100) / 80)) && x > -100 && x < 14 + 50 * clamp((y + H * 0.42) / (H * 0.42)) ** 2.2 && y < 6 + 3 * Math.sin(x * 0.2);
    if (!inside && !belly) return; const u = sp[k][3], w = Math.sin((belly && !inside ? (x * 0.16 + y * 0.09) : u * 16 + b * 0.32) - f * 1.3 + Math.sin(y * 0.07) * 1.4);
    if (inside && b > -2.2) q.c = u > 0.3 ? S[6] : S[0]; else q.c = w > 0.86 ? S[6] : w > 0.55 ? S[4] : w > 0.05 ? S[3] : w > -0.6 ? S[2] : S[1]; q.a = 1;
  });
  // 물마루 발톱 — 앞전을 따라 갈라진 흰 포말
  if (!cut || e < 0.5) for (let i = 26; i <= N; i += 2) { const [x, y, r, u] = sp[i], a = 0.1 + u * 1.25 + 0.35 * Math.sin(i * 2.1 + f), l = (9 + 17 * u) * up; for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.5; for (let q = 0; q <= 5; q++) { const z = q / 5, X = x + Math.cos(b + z * 0.9) * (r * 0.75 + l * z), Y = y + Math.sin(b + z * 0.9) * (r * 0.75 + l * z); p.circle(X, Y, 3.6 * (1 - z) + 1, z > 0.55 ? WHITE : S[5]); } } }
  // 튀는 물방울 · 금빛 물비늘 · 바닥 포말
  for (let i = 0; i < 46; i++) { const a = nz(i, 1), v = (nz(i, 2) + f * 0.07) % 1, X = -60 + a * 170 + v * 26, Y = -H * (1.06 - 0.5 * a) - 24 * Math.sin(v * 3.1) + v * 44; if (f > 1) p.rect(Math.round(X), Math.round(Y), 2 + (i % 3), 2 + (i % 2), i % 6 === 0 ? (o.crim ? C[4] : G[4]) : i % 2 ? WHITE : S[5]); }
  for (let i = 0; i < 22; i++) { const x = -106 + i * 9.4, y = 5 + 3 * Math.sin(i * 1.7 + f); if (!cut || !cut(x, y)) p.circle(x, y, 5 + 2.5 * Math.sin(i * 2.3 + f * 0.8), i % 3 ? WHITE : S[5]); }
}
