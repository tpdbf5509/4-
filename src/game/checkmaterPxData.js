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
/* pixelfx(MIT, 커밋 5294518)로 뽑은 보강 시트(12월 28일 사용자 「pixelfx로 보강해줘」) — px/<이름>.webp. 값은 design/effects/pixelfx/checkmater/pack.py 가 낸 것(manifest.json).
   muzzle 은 cy 를 총구 불꽃 높이로(조준 쪽으로 돌리는 중심), dark 는 30 올려 폭심이 적의 가슴에 오게 옮겼다 */
export const CK_PFX = {
  smite: { w: 180, h: 175, n: 23, cols: 8, cx: 90, cy: 147, fps: 15.0 },
  crit: { w: 154, h: 79, n: 17, cols: 8, cx: 58, cy: 75, fps: 30.0 },
  circle: { w: 159, h: 216, n: 18, cols: 8, cx: 80, cy: 192, fps: 10.0 },
  sun: { w: 93, h: 94, n: 20, cols: 8, cx: 47, cy: 47, fps: 5.0, loop: 1 },
  parry: { w: 160, h: 73, n: 18, cols: 8, cx: 84, cy: 73, fps: 30.0 },
  slam: { w: 215, h: 125, n: 10, cols: 8, cx: 108, cy: 101, fps: 15.0 },
  mana: { w: 164, h: 123, n: 20, cols: 8, cx: 86, cy: 114, fps: 15.0 },
  in: { w: 80, h: 79, n: 16, cols: 8, cx: 40, cy: 72, fps: 15.0 },
  out: { w: 110, h: 72, n: 17, cols: 8, cx: 52, cy: 65, fps: 15.0 },
  muzzle: { w: 119, h: 53, n: 7, cols: 7, cx: 5, cy: 28, fps: 30.0 },
  dark: { w: 247, h: 193, n: 20, cols: 8, cx: 124, cy: 148, fps: 15.0 },
  implode: { w: 157, h: 157, n: 20, cols: 8, cx: 78, cy: 78, fps: 30.0 },
  flames: { w: 43, h: 81, n: 18, cols: 8, cx: 22, cy: 77, fps: 7.5, loop: 1 },
  hex: { w: 114, h: 111, n: 21, cols: 8, cx: 60, cy: 109, fps: 6.0 },
  eclipse: { w: 149, h: 135, n: 15, cols: 8, cx: 77, cy: 66, fps: 3.8, loop: 1 },
  scythe_b: { w: 110, h: 56, n: 18, cols: 8, cx: 49, cy: 58, fps: 15.0 },
  scythe_w: { w: 110, h: 56, n: 18, cols: 8, cx: 49, cy: 58, fps: 15.0 },
  tendril: { w: 127, h: 77, n: 26, cols: 8, cx: 59, cy: 68, fps: 10.0 },
  quake: { w: 249, h: 58, n: 14, cols: 8, cx: 130, cy: 51, fps: 10.0 },
  feather: { w: 139, h: 127, n: 21, cols: 8, cx: 66, cy: 45, fps: 10.0 },
  dirt: { w: 236, h: 123, n: 12, cols: 8, cx: 125, cy: 108, fps: 15.0 },
  dslash_w: { w: 102, h: 86, n: 18, cols: 8, cx: -8, cy: 82, fps: 30.0 },
  dslash_b: { w: 102, h: 86, n: 18, cols: 8, cx: -8, cy: 82, fps: 30.0 },
  flurry: { w: 102, h: 67, n: 23, cols: 8, cx: 6, cy: 64, fps: 30.0 },
  spin: { w: 182, h: 66, n: 17, cols: 8, cx: 78, cy: 65, fps: 30.0 },
  spike: { w: 241, h: 136, n: 22, cols: 8, cx: 114, cy: 125, fps: 10.0 },
  big: { w: 292, h: 230, n: 20, cols: 8, cx: 151, cy: 203, fps: 10.0 },
};
for (const k in CK_PFX) CK_PX[`px/${k}`] = CK_PFX[k];
