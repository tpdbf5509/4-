// 흑룡의 꼬리 끝 — 검은 칼날 하나와 진홍 불꽃. 왼쪽으로 뻗는다. 칸마다 각도
import { N, R, opts, at, tongue } from "./_lib.js";
export const meta = { name: "Dragon tail", desc: "The blade-like crimson tuft at the end of a black dragon tail.", tags: ["blackdragon"], size: [180, 180], origin: [90, 90], duration: 1.3, loop: true, fps: 10, bg: "ground", options: { ...opts } };
export function draw(p, t) { at(p, (Math.round(t * 10) - 6) * Math.PI / 12); for (const [a, l, w, c, C] of [[2.35, 46, 14, 0.8, R], [3.95, 46, 14, -0.8, R], [2.7, 60, 16, 0.6, N], [3.6, 60, 16, -0.6, N], [3.0, 74, 16, 0.4, R], [3.35, 66, 13, -0.4, R]]) tongue(p, 6, 0, a, l, w, c, C); }
