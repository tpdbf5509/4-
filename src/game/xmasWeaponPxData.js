/* ── 크리스마스 무기 6종 스킬 연출 — pixelfx(MIT, github.com/patch-gg/pixelfx)로 뽑은 픽셀 시트(12월 13일, 테스트 서버) ─────────────
   판정 시각 · 범위는 xmasGearData.js XMAS_SKILLS 그대로다. 연출만 바꾼다.
   시트는 public/assets/game/rpg/effects/xmas-weapon/<이름>.webp. 1배 픽셀 그대로 두고 그릴 때 키운다(흐림 없음).
   뽑는 법 · 색은 design/effects/pixelfx/xmas-weapon/make.mjs. 그리기는 xmasWeaponPxArt.js. 시트를 못 불러오면 예전 코드 도트 그림(xmasGearArt.js)으로 그린다. */

export const XMAS_PX_SRC = "/assets/game/rpg/effects/xmas-weapon/";

// 시트 칸 — w · h 한 칸 크기, cols 열 수, n 칸 수, cx · cy 그릴 때 (x, y) 에 오는 점(1배 픽셀), loop 반복 여부
export const XMAS_PX_SHEETS = {
  xg_flower: { w: 101, h: 92, cols: 4, n: 14, cx: 53, cy: 60 },          // ice/snowflake-burst — 눈꽃 지팡이 펼침
  xg_close: { w: 182, h: 174, cols: 4, n: 12, cx: 95, cy: 88 },          // explosions/implosion — 눈꽃 지팡이 닫힘
  xg_cleave: { w: 140, h: 98, cols: 3, n: 12, cx: 42, cy: 79 },          // melee/heavy-cleave — 빙관대검 내려치기
  xg_spikes: { w: 171, h: 85, cols: 3, n: 16, cx: 18, cy: 71 },          // ice/ice-spikes — 얼음 왕관(좌우로 뒤집어 그린다)
  xg_cut: { w: 121, h: 100, cols: 4, n: 12, cx: 35, cy: 91 },            // melee/sword-slash — 서리달 카타나 돌진
  xg_cut2: { w: 119, h: 82, cols: 3, n: 12, cx: 35, cy: 73 },            // melee/sword-slash(라벤더) — 되돌아 베기
  xg_lance: { w: 137, h: 35, cols: 2, n: 8, cx: 124, cy: 16, loop: 1 },  // ice/ice-lance — 설록 석궁 볼트(촉이 기준점)
  xg_shatter: { w: 178, h: 94, cols: 3, n: 12, cx: 49, cy: 74 },         // ice/ice-shatter — 박힌 자리가 깨져 터짐
  xg_ward: { w: 114, h: 85, cols: 4, n: 16, cx: 57, cy: 65, loop: 1 },   // arcane/rune-circle(성야빛) — 성야의 결계
  xg_stars: { w: 171, h: 152, cols: 4, n: 14, cx: 97, cy: 132 },         // arcane/star-fall(성야빛) — 결계가 닫힐 때
  xg_arrow: { w: 81, h: 15, cols: 2, n: 6, cx: 79, cy: 7, loop: 1 },     // projectiles/arrow(극야빛) — 순록뿔 장궁 화살
  xg_split: { w: 118, h: 74, cols: 3, n: 8, cx: 28, cy: 61 },            // impacts/hit-spark — 두 갈래로 갈라지는 자리
};

/* 그리는 크기 · 시각 — k 고정 배수, fit 범위 지름에 맞출 때 시트 1배 지름(k = 2r / fit, kMax 넘지 않게)
   play 한 번짜리 시트를 몇 초에 다 돌리는지, spin 반복 시트를 몇 초에 한 바퀴 돌리는지 */
export const XMAS_PX_LOOK = {
  flower: { fit: 90, kMax: 3.4, play: 0.95 },        // 펼침 — r 에 맞춘다
  close: { fit: 150, kMax: 2.4, lead: 0.42, tail: 0.28 }, // 닫힘 — 닫히는 순간(close) lead 초 전부터(가운데 번쩍임이 그때)
  cleave: { k: 2.4, play: 0.42 },                    // 내려치기 — 겨눈 쪽으로 돌려 그린다
  spikes: { fit: 120, kMax: 1.6, play: 0.92 },       // 왕관 — 시트 칸의 82% 쯤에서 깨진다(= 무너지는 delay 0.6초)
  cut: { fit: 110, kMax: 3, play: 0.36 },            // 카타나 — 돌진 거리에 맞춘다
  lance: { k: 1.8, spin: 0.4 },                      // 볼트
  shatter: { k: 2.2, play: 0.4 },                    // 볼트 터짐
  ward: { fit: 100, kMax: 3.6, spin: 4 },            // 결계 — r 에 맞춘다
  stars: { fit: 150, kMax: 2.4, lead: 0.4, play: 0.8 }, // 닫힐 때 별 — dur 보다 lead 초 앞서 떨어지기 시작
  arrow: { k: 2.4, spin: 0.6 },                      // 화살
  split: { k: 1.8, play: 0.3 },                      // 갈라짐
};
