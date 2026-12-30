// 흑룡 머리 — 칸마다 각도(-90 ~ 90도, 15도 간격). 옵션 open 벌린 입, k 크기
import { drake, opts, at } from "./_lib.js";
export const meta = { name: "Dragon head", desc: "A black dragon head at thirteen angles.", tags: ["blackdragon"], size: [420, 420], origin: [210, 210], duration: 1.3, loop: true, fps: 10, bg: "ground", options: { ...opts, open: 0, k: 1 } };
export function draw(p, t, o) { const i = Math.round(t * 10); at(p, (i - 6) * Math.PI / 12); drake(p, 0, 0, o.k, { open: o.open, t: i * 0.37 }); }
