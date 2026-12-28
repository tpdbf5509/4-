/* 히든 직업 CHECKMATER 012 — 도트 시트 규격. 그림은 모두 직접 만든 것(design/effects/checkmater/build.py 모형 · fx.py 연출).
   w · h 한 칸 크기, n 칸 수, cols 한 줄 칸 수, cx · cy 기준점(모형은 발밑, 연출은 가운데), fps 연출 빠르기, loop 반복 */
export const CK_SRC = "/assets/game/rpg/effects/hidden-jobs/checkmater/";
const pc = { w: 96, h: 160, n: 6, cols: 6, cx: 48, cy: 154 }, queen = { w: 240, h: 192, n: 4, cols: 4, cx: 101, cy: 176 };
const slash = { w: 176, h: 176, n: 9, cols: 9, cx: 62, cy: 88, fps: 26 }, cut = { w: 352, h: 56, n: 9, cols: 3, cx: 176, cy: 28, fps: 24 };
const burst = { w: 320, h: 256, n: 14, cols: 7, cx: 160, cy: 154, fps: 22 }, beam = { w: 96, h: 64, n: 6, cols: 6, cx: 0, cy: 32, fps: 18, loop: 1 };
export const CK_PX = {
  pc_w: pc, pc_b: pc, pc_g: pc, queen_w: queen, queen_b: queen,
  legion_w: { w: 120, h: 216, n: 3, cols: 3, cx: 55, cy: 200 }, legion_b: { w: 120, h: 216, n: 3, cols: 3, cx: 55, cy: 200 }, colossus: { w: 300, h: 456, n: 3, cols: 3, cx: 150, cy: 404 },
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
/* 체크메이터 전용 이펙트 시트(12월 28일 사용자 「있는거 말고 새로 만들어서」) — px/<이름>.webp. 이 직업을 위해 새로 쓴 것(design/effects/pixelfx/checkmater/fx/*.js)이고,
   값은 같은 폴더의 pack.py 가 낸 것(manifest.json)이다. 기준점은 바닥(발밑)이고 mitre · prism · sun · eye · rift 는 가운데, cannon 은 포구다 */
export const CK_PFX = {
  hit: {w: 196, h: 146, n: 15, cols: 8, cx: 106, cy: 105, fps: 30.0},
  quake: {w: 264, h: 236, n: 14, cols: 8, cx: 130, cy: 155, fps: 15.0},
  ascend: {w: 152, h: 238, n: 15, cols: 8, cx: 75, cy: 191, fps: 15.0},
  banner: {w: 110, h: 263, n: 12, cols: 8, cx: 55, cy: 261, fps: 10.0, loop: 1},
  glory: {w: 466, h: 466, n: 15, cols: 8, cx: 233, cy: 233, fps: 7.5, loop: 1},
  geyser: {w: 353, h: 431, n: 19, cols: 8, cx: 173, cy: 340, fps: 15.0},
  hoof: {w: 62, h: 101, n: 12, cols: 8, cx: 35, cy: 86, fps: 15.0, loop: 1},
  night: {w: 389, h: 352, n: 16, cols: 8, cx: 190, cy: 242, fps: 15.0},
  lances: {w: 175, h: 173, n: 14, cols: 8, cx: 89, cy: 146, fps: 15.0},
  glass: {w: 369, h: 337, n: 17, cols: 8, cx: 174, cy: 237, fps: 15.0},
  mitre: {w: 130, h: 130, n: 16, cols: 8, cx: 65, cy: 65, fps: 10.0, loop: 1},
  prism: {w: 203, h: 140, n: 17, cols: 8, cx: 100, cy: 70, fps: 30.0},
  rampart: {w: 308, h: 263, n: 16, cols: 8, cx: 158, cy: 173, fps: 15.0},
  waltz_w: {w: 247, h: 139, n: 22, cols: 8, cx: 122, cy: 76, fps: 30.0},
  waltz_b: {w: 247, h: 134, n: 22, cols: 8, cx: 122, cy: 76, fps: 30.0},
  rose: {w: 338, h: 294, n: 20, cols: 8, cx: 170, cy: 215, fps: 15.0},
  compass: {w: 404, h: 268, n: 24, cols: 8, cx: 205, cy: 152, fps: 30.0},
  edict: {w: 331, h: 404, n: 31, cols: 8, cx: 162, cy: 304, fps: 30.0},
  sun: {w: 274, h: 274, n: 15, cols: 8, cx: 137, cy: 137, fps: 7.5, loop: 1},
  swap_out: {w: 159, h: 258, n: 22, cols: 8, cx: 79, cy: 209, fps: 30.0},
  swap_in: {w: 161, h: 261, n: 24, cols: 8, cx: 79, cy: 212, fps: 30.0},
  erase_w: {w: 234, h: 184, n: 21, cols: 8, cx: 111, cy: 143, fps: 30.0},
  erase_b: {w: 264, h: 187, n: 21, cols: 8, cx: 134, cy: 143, fps: 30.0},
  offering: {w: 329, h: 259, n: 18, cols: 8, cx: 166, cy: 158, fps: 15.0, loop: 1},
  orb: {w: 476, h: 418, n: 17, cols: 8, cx: 240, cy: 265, fps: 15.0},
  zug: {w: 304, h: 188, n: 16, cols: 8, cx: 152, cy: 94, fps: 10.0, loop: 1},
  cannon: {w: 254, h: 177, n: 14, cols: 8, cx: 5, cy: 77, fps: 30.0},
  eye: {w: 222, h: 129, n: 16, cols: 8, cx: 111, cy: 83, fps: 15.0},
  rift: {w: 244, h: 224, n: 24, cols: 8, cx: 132, cy: 112, fps: 30.0},
  mate: {w: 528, h: 450, n: 20, cols: 8, cx: 261, cy: 320, fps: 15.0},
  seal: {w: 352, h: 257, n: 18, cols: 8, cx: 176, cy: 148, fps: 7.5, loop: 1},
};
for (const k in CK_PFX) CK_PX[`px/${k}`] = CK_PFX[k];
