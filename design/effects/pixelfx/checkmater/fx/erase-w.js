// 존재 말소(백) — 폰의 잔상이 대각선 두 번에 갈라지고 칸칸이 지워진다.
import { Rng } from "../../core/index.js";
import { I as C, G, PALETTE } from "./_lib.js";
import { erase } from "./_erase.js";
export const meta = { name: "Erase (white)", desc: "Two diagonal cuts split a pawn's afterimage and it is rubbed out square by square.", tags: ["checkmater"], size: [300, 290], origin: [150, 190], duration: 0.8, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 3 } };
export const create = (o) => erase(new Rng(o.seed), C, G);
