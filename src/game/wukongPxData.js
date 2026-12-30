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
  // 전용 pixelfx 이펙트(px/ 폴더, 원본 design/effects/pixelfx/wukong/fx) — 위 그림에 얹는다. one 은 색 줄이 하나
  ruyi: {w: 118, h: 118, n: 15, cx: 59, cy: 53, fps: 30.0, px: 1}, // 공용 타격
  flurry: {w: 108, h: 191, n: 15, cx: -3, cy: 85, fps: 30.0, px: 1}, // 휘두름
  lance: {w: 163, h: 107, n: 16, cx: 27, cy: 39, fps: 30.0, px: 1}, // 봉 끝 — 앞으로 밀려 나가는 금테
  lotus: {w: 210, h: 128, n: 12, cx: 105, cy: 81, fps: 15.0, px: 1}, // 내려찍기
  vein: {w: 150, h: 110, n: 11, cx: 77, cy: 56, fps: 10.0, px: 1}, // 금맥(바닥)
  cyclone: {w: 185, h: 158, n: 9, cx: 92, cy: 114, fps: 15.0, loop: 1, px: 1}, // 질풍회천
  step: {w: 146, h: 43, n: 14, cx: 75, cy: 33, fps: 30.0, px: 1}, // 축지
  hoop: {w: 159, h: 159, n: 18, cx: 74, cy: 74, fps: 30.0, px: 1}, // 금고반격
  nimbus: {w: 112, h: 40, n: 9, cx: 71, cy: 10, fps: 15.0, loop: 1, one: 1, px: 1}, // 근두운
  hairs: {w: 112, h: 101, n: 20, cx: 58, cy: 82, fps: 30.0, one: 1, px: 1}, // 신외신법
  tide: {w: 228, h: 136, n: 14, cx: 114, cy: 82, fps: 15.0, one: 1, px: 1}, // 정해신침
  gather: {w: 105, h: 108, n: 9, cx: 50, cy: 54, fps: 15.0, loop: 1, px: 1}, // 천근추 모으기
  heaven: {w: 268, h: 308, n: 17, cx: 134, cy: 250, fps: 15.0, px: 1}, // 큰 마무리
  gates: {w: 304, h: 238, n: 15, cx: 152, cy: 119, fps: 5.0, loop: 1, one: 1, px: 1}, // 천궁대란(바닥)
  sunder: {w: 143, h: 164, n: 12, cx: 74, cy: 133, fps: 15.0, px: 1}, // 일봉멸천
  dragon: {w: 407, h: 81, n: 17, cx: 3, cy: 42, fps: 24.0, px: 1}, // 여의만봉 용(봉 앞몫)
  coil: {w: 326, h: 80, n: 17, cx: -15, cy: 41, fps: 24.0, px: 1}, // 같은 용의 봉 뒤로 도는 몫
  hawk: {w: 176, h: 171, n: 12, cx: 112, cy: 132, fps: 24.0, px: 1}, // 칠십이변 — 매
  tiger: {w: 203, h: 109, n: 15, cx: 98, cy: 99, fps: 24.0, px: 1}, // 호랑이
  ape: {w: 179, h: 190, n: 19, cx: 161, cy: 180, fps: 20.0, px: 1}, // 거원(기준점은 주먹이 닿는 자리)
  mount: {w: 203, h: 185, n: 8, cx: 102, cy: 176, fps: 10.0, loop: 1, px: 1}, // 오행산
  ruin: {w: 380, h: 258, n: 16, cx: 190, cy: 198, fps: 20.0, px: 1}, // 깨지는 오행산
  asura: {w: 273, h: 207, n: 18, cx: 104, cy: 203, fps: 20.0, px: 1}, // 삼두육비 금신
  titan: {w: 278, h: 351, n: 19, cx: 162, cy: 317, fps: 20.0, px: 1}, // 일봉멸천 — 법천상지
  surge: {w: 248, h: 176, n: 16, cx: 113, cy: 161, fps: 20.0, one: 1, px: 1}, // 정해신침 — 해일
  vortex: {w: 298, h: 192, n: 6, cx: 150, cy: 97, fps: 10.0, loop: 1, one: 1, px: 1}, // 정해신침 — 소용돌이(바닥)
  orbit: {w: 408, h: 220, n: 4, cx: 188, cy: 220, fps: 20.0, loop: 1, px: 1}, // 일봉멸천 — 한 바퀴 자취
  whorl: {w: 420, h: 294, n: 21, cx: 210, cy: 147, fps: 24.0, px: 1}, // 일봉멸천 마무리 — 바닥 불꽃 소용돌이
  blast: {w: 307, h: 196, n: 19, cx: 153, cy: 164, fps: 24.0, px: 1}, // 일봉멸천 — 끝이 말리는 불꽃 폭발(막대 모양 없음)
  bloom: {w: 416, h: 300, n: 18, cx: 208, cy: 218, fps: 24.0, px: 1}, // 큰 폭발
  halo: {w: 294, h: 294, n: 15, cx: 147, cy: 147, fps: 24.0, px: 1}, // 시전 광배
  ripple: {w: 436, h: 282, n: 13, cx: 217, cy: 141, fps: 24.0, px: 1}, // 땅을 도는 충격 고리(바닥)
  sash: {w: 262, h: 141, n: 18, cx: 131, cy: 137, fps: 15.0, loop: 1, px: 1}, // 등 뒤 천 자락 — 줄 0 평상시 · 1 분노 · 2 분노 75 이상
};
export const WK_ICONS = ["fire", "pole", "combo", "slab", "whirl", "chase", "counter", "cloud", "clone", "pillar", "heavy", "sky", "ult", "form"];
