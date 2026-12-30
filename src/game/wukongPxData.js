/* 히든 직업 WUKONG 013 — 도트 시트 규격. 그림은 모두 직접 찍은 것(design/effects/wukong/make.py).
   w · h 한 칸, n 칸 수(한 색), cols 한 줄 칸 수, cx · cy 기준점, fps 빠르기, loop 되풀이. 줄(row)은 색 — arc 0 금 · 1 진홍 · 2 바랜 공기, 나머지 0 금 · 1 진홍(wave 는 1 바랜 공기) */
export const WK_SRC = "/assets/game/rpg/effects/hidden-jobs/wukong/";
export const WK_PX = {
  rod: { w: 16, h: 9, n: 2, cols: 2, cx: 0, cy: 4.5 }, big: { w: 40, h: 30, n: 2, cols: 2, cx: 0, cy: 15 },   // 칸 0 끝장식 · 1 몸통, 줄 0 쇠 · 1 양 끝 금빛 · 2 온통 금빛
  arc: { w: 152, h: 152, n: 7, cols: 7, cx: 76, cy: 76 },                                                     // 반지름 72 초승달
  hit: { w: 48, h: 48, n: 6, cols: 6, cx: 24, cy: 24, fps: 24 }, parry: { w: 80, h: 80, n: 7, cols: 7, cx: 40, cy: 40, fps: 20 },
  dust: { w: 136, h: 76, n: 8, cols: 8, cx: 68, cy: 48, fps: 17 }, puff: { w: 44, h: 34, n: 6, cols: 6, cx: 22, cy: 26, fps: 15 },
  cloud: { w: 76, h: 36, n: 4, cols: 4, cx: 38, cy: 14, fps: 7, loop: 1 },
  crack: { w: 132, h: 104, n: 3, cols: 3, cx: 66, cy: 52 }, linecrack: { w: 128, h: 40, n: 1, cols: 1, cx: 0, cy: 20 },
  rocks: { w: 18, h: 18, n: 8, cols: 8, cx: 9, cy: 9 }, slab: { w: 104, h: 92, n: 2, cols: 2, cx: 52, cy: 88 },   // 칸 0 뒷면 · 1 깨진 앞면
  wave: { w: 60, h: 132, n: 4, cols: 4, cx: 40, cy: 66, fps: 16, loop: 1 }, fan: { w: 100, h: 100, n: 7, cols: 7, cx: 6, cy: 50, fps: 17 },
  spurt: { w: 40, h: 68, n: 7, cols: 7, cx: 20, cy: 62, fps: 15 }, gale: { w: 60, h: 88, n: 6, cols: 6, cx: 30, cy: 82, fps: 14, loop: 1 },
  aura: { w: 68, h: 88, n: 6, cols: 6, cx: 34, cy: 82, fps: 9, loop: 1 }, bolt: { w: 76, h: 88, n: 6, cols: 6, cx: 38, cy: 82, fps: 11, loop: 1 },
};
export const WK_ICONS = ["fire", "pole", "combo", "slab", "whirl", "chase", "counter", "cloud", "clone", "pillar", "heavy", "sky", "ult", "form"];
