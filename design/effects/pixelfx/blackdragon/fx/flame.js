// 칼길에서 솟는 검은 불길 한 줄기 — 여럿을 줄지어 세운다. 줄 1 은 붉은 불길이 앞에 선다
import { seg } from "../../core/index.js";
import { N, R, opts, cb, tongue, nz } from "./_lib.js";
export const meta = { name: "Black flame lick", desc: "A cluster of black and crimson fire tongues leaping up from a cut.", tags: ["blackdragon"], size: [120, 170], origin: [60, 150], duration: 0.42, loop: false, fps: 24, bg: "ground", options: { ...opts, crim: 0 } };
export function draw(p, t, o) { for (let i = 0; i < 9; i++) { const d = nz(i, 1) * 0.07, a = cb(seg(t, d - 0.03, d + 0.1)), e = seg(t, 0.13 + d, 0.41); if (a < 0.2 || e >= 1) continue; const s = (i % 2 ? 1 : -1) * nz(i, 2), front = i > 4; tongue(p, s * 24, nz(i, 3) * 8 - 24 * e, -Math.PI / 2 + s * 0.5, (front ? 74 : 124) * (0.6 + 0.4 * nz(i, 4)) * a, (front ? 20 : 27) * (1 - e) ** 0.6, s * 1.5 + 0.3 * Math.sin(t * 20 + i), (front ? 1 : 0) ^ (o.crim ? 1 : 0) ? R : N, e * 0.8); } }
