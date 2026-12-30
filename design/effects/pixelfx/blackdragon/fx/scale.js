// 흑룡의 비늘 한 장 — 뒤집히며 도는 여덟 칸. 뾰족한 끝이 오른쪽
import { TAU } from "../../core/index.js";
import { N, R, G, opts } from "./_lib.js";
export const meta = { name: "Dragon scale", desc: "One large black scale flipping over.", tags: ["blackdragon"], size: [64, 48], origin: [32, 24], duration: 0.8, loop: true, fps: 10, bg: "ground", options: { ...opts } };
export function draw(p, t) { const c = Math.cos(t / 0.8 * TAU), f = Math.max(0.14, Math.abs(c)), back = c < 0; p.shade(-28, -22, 28, 22, (x, y, q) => { const v = y / f / 17, u = (x + 22) / 46; if (u < 0 || u > 1) return; const w = u < 0.45 ? Math.sin((u / 0.45) * Math.PI / 2) ** 0.6 : (1 - (u - 0.45) / 0.55) ** 0.7; if (Math.abs(v) > w) return; const d = w - Math.abs(v); q.a = 1; q.c = d < 0.13 ? (v < 0 ? R[4] : R[2]) : d < 0.26 ? N[0] : Math.abs(v) < 0.07 ? G[back ? 1 : 3] : back ? R[1] : v < -0.2 ? N[3] : v < 0.2 ? N[2] : N[1]; }); }
