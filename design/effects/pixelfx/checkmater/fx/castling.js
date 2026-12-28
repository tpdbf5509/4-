// 왕좌 교환(사라짐) — 성탑 실루엣이 칸칸이 뜯겨 위로 빨려 올라간다. options.back 이면 거꾸로 쌓인다.
import { seg, rand, WHITE } from "../../core/index.js";
import { G, K, I, PALETTE, cb, cells, square, needle } from "./_lib.js";
export const meta = { name: "Castling", desc: "A rook dissolves into rising squares, or assembles from falling ones.", tags: ["checkmater"], size: [240, 380], origin: [120, 282], duration: 0.8, loop: false, fps: 30, bg: "ground", options: { palette: PALETTE, seed: 1, back: 0 } };
export function draw(p, t, o) {
  const H = 150, B = 7, done = {}, C = o.back ? I : K;
  for (const [x, y, , u] of cells("rook", H)) {
    const i = Math.floor(x / B), j = Math.floor(y / B), k = `${i},${j}`; if (done[k]) continue; done[k] = 1;
    const r = rand(i, j, o.seed), hgt = -y / H, at = (o.back ? hgt : 1 - hgt) * 0.26 + r * 0.12;
    let q = seg(t, at, at + 0.28); if (o.back) q = 1 - q;
    const z = q * q * (70 + r * 60) , s = B * (1 - q * q) , gone = o.back ? seg(t, 0.6, 0.76 + r * 0.02) : 0;
    if (s * (1 - gone) < 1 || (o.back && q >= 1)) continue;
    const X = i * B + q * (r - 0.5) * 90, Y = j * B - z, S = Math.max(1, Math.round(s * (1 - gone) + 0.4));
    p.rect(X, Y, S, S, q > 0.02 && q < 0.45 ? WHITE : (i + j) & 1 ? C[u < 0.4 ? 4 : 2] : q > 0.4 ? G[4] : C[u < 0.4 ? 5 : 3]); if (S > 4) p.rect(X, Y + S - 1, S, 1, C[1]);
  }
  const a = o.back ? 0.4 : 0.02, s = seg(t, a, a + 0.34); if (t > a && s < 1) { square(p, 0, 0, 20 + 60 * cb(s), 10 * (1 - s), G); for (let i = 0; i < 8; i++) needle(p, 0, -4, -Math.PI * (i + 0.5) / 8, 30 + 30 * s, (i & 1 ? 56 : 80) * (0.5 + 0.55 * cb(s)), 7 * (1 - s), i & 1 ? C : G); }
}
