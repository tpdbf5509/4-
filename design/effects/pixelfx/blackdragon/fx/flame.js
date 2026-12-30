// 칼길에서 솟는 검은 불길 한 줄기 — 여럿을 줄지어 세운다. 줄 1 은 붉은 불길, 줄 2 · 3 은 그 속(테두리를 뺀 것 — 늘어선 불길을 한 덩어리로 잇는다)
import { seg } from "../../core/index.js";
import { opts, cb, fire } from "./_lib.js";
export const meta = { name: "Black flame lick", desc: "One licking tongue of black fire leaping from a cut.", tags: ["blackdragon"], size: [160, 230], origin: [70, 210], duration: 0.46, loop: false, fps: 24, bg: "ground", options: { ...opts, crim: 0, core: 0 } };
export function draw(p, t, o) { const up = cb(seg(t, -0.04, 0.12)), e = seg(t, 0.14, 0.45); fire(p, 40, o.crim ? 112 : 150, t * 1.3, up, e, { seed: o.crim ? 7 : 3, crim: o.crim, tail: 3.6, lean: 0.35, core: o.core }); if (!o.crim && o.core) fire(p, 24, 64, t * 1.4, up, Math.min(1, e * 1.2), { seed: 9, crim: 1, y: 4, tail: 3.6 }); }
