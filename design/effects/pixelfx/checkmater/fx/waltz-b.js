// 무도회 초승달(흑) — 바깥 날에 왕관 뿔이 돋은 칼바람. 지나간 자리에서 꽃잎이 떨어진다.
import { Rng } from "../../core/index.js";
import { K as C, G, PALETTE } from "./_lib.js";
import { crescent } from "./_waltz.js";
export const meta = { name: "Waltz (black)", desc: "A black crescent with a crowned edge sheds petals as it turns.", tags: ["checkmater"], size: [330, 280], origin: [150, 170], duration: 1, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 9 } };
export const create = (o) => crescent(new Rng(o.seed), C, G);
