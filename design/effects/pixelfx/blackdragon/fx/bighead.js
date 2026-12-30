// 큰 흑룡 머리 — head 와 같은 그림을 크게 찍은 것(큰 용은 늘려 그리지 않는다)
import { drake, opts, at } from "./_lib.js";
export const meta = { name: "Big dragon head", desc: "A large black dragon head at thirteen angles.", tags: ["blackdragon"], size: [560, 560], origin: [280, 280], duration: 1.3, loop: true, fps: 10, bg: "ground", options: { ...opts, open: 0, k: 1 } };
export function draw(p, t, o) { const i = Math.round(t * 10); at(p, (i - 6) * Math.PI / 12); drake(p, 0, 0, o.k, { open: o.open, t: i * 0.37 }); }
