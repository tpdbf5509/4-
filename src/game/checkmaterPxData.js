/* 히든 직업 CHECKMATER 012 — 도트 시트 규격. 그림은 모두 직접 만든 것(design/effects/checkmater/build.py 모형 · fx.py 연출).
   w · h 한 칸 크기, n 칸 수, cols 한 줄 칸 수, cx · cy 기준점(모형은 발밑, 연출은 가운데), fps 연출 빠르기, loop 반복 */
export const CK_SRC = "/assets/game/rpg/effects/hidden-jobs/checkmater/";
const pc = { w: 96, h: 160, n: 6, cols: 6, cx: 48, cy: 154 }, queen = { w: 240, h: 192, n: 4, cols: 4, cx: 101, cy: 176 };
const slash = { w: 176, h: 176, n: 9, cols: 9, cx: 62, cy: 88, fps: 26 }, cut = { w: 352, h: 56, n: 9, cols: 3, cx: 176, cy: 28, fps: 24 };
const burst = { w: 320, h: 256, n: 14, cols: 7, cx: 160, cy: 154, fps: 22 }, beam = { w: 96, h: 64, n: 6, cols: 6, cx: 0, cy: 32, fps: 18, loop: 1 };
export const CK_PX = {
  pc_w: pc, pc_b: pc, pc_g: pc, queen_w: queen, queen_b: queen,
  rider: { w: 232, h: 200, n: 7, cols: 7, cx: 107, cy: 186 }, monarch: { w: 184, h: 256, n: 4, cols: 4, cx: 92, cy: 242 },
  throne: { w: 152, h: 232, n: 1, cols: 1, cx: 76, cy: 226 }, tower_w: { w: 112, h: 208, n: 1, cols: 1, cx: 56, cy: 194 }, tower_b: { w: 112, h: 208, n: 1, cols: 1, cx: 56, cy: 194 },
  wall_w: { w: 240, h: 148, n: 1, cols: 1, cx: 120, cy: 142 }, wall_b: { w: 240, h: 148, n: 1, cols: 1, cx: 120, cy: 142 },
  crown: { w: 176, h: 136, n: 1, cols: 1, cx: 88, cy: 114 }, hand: { w: 176, h: 96, n: 1, cols: 1, cx: 172, cy: 26 },
  slash_w: slash, slash_b: slash, slash_g: slash, cut_w: cut, cut_b: cut, cut_g: cut, burst_w: burst, burst_b: burst, burst_g: burst, beam_w: beam, beam_b: beam,
  cross: { w: 184, h: 184, n: 10, cols: 5, cx: 92, cy: 84, fps: 20 }, flame: { w: 56, h: 88, n: 12, cols: 12, cx: 28, cy: 86, fps: 14, loop: 1 },
  hole: { w: 192, h: 192, n: 10, cols: 5, cx: 96, cy: 96, fps: 12, loop: 1 }, bits: { w: 24, h: 24, n: 48, cols: 8, cx: 12, cy: 12 },
  tile: { w: 48, h: 48, n: 4, cols: 4, cx: 0, cy: 0 }, rose: { w: 288, h: 288, n: 1, cols: 1, cx: 144, cy: 144 }, mark: { w: 25, h: 18, n: 3, cols: 3, cx: 12, cy: 17 },
};
export const CK_KIND = { pawn: 0, knight: 1, bishop: 2, rook: 3, queen: 4, king: 5 };   // pc_* 칸 차례
export const CK_BIT = { glassW: 0, glassB: 1, stone: 2, petalW: 3, petalB: 4, gold: 5 };   // bits 줄 차례
export const CK_ICONS = ["fire", "pawn", "knight", "bishop", "rook", "queen", "king", "castle", "passant", "promo", "gambit", "zug", "disc", "blind", "mate"];
