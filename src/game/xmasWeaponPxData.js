/* ── 크리스마스 무기 6종 스킬 연출 — pixelfx(MIT, github.com/patch-gg/pixelfx)로 뽑은 픽셀 시트(12월 13일, 테스트 서버) ─────────────
   판정 시각 · 범위는 xmasGearData.js XMAS_SKILLS 그대로다. 연출만 바꾼다.
   시트는 public/assets/game/rpg/effects/xmas-weapon/<이름>.webp. 1배 픽셀 그대로 두고 그릴 때 키운다(흐림 없음).
   뽑는 법 · 색은 design/effects/pixelfx/xmas-weapon/make.mjs. 그리기는 xmasWeaponPxArt.js. 시트를 못 불러오면 예전 코드 도트 그림(xmasGearArt.js)으로 그린다. */

export const XMAS_PX_SRC = "/assets/game/rpg/effects/xmas-weapon/";
export const XMAS_SET_PX_SRC = "/assets/game/rpg/effects/xmas-set/";   // 산타 장신구 세트 연출(xs_*) — 뽑는 법 design/effects/pixelfx/xmas-weapon/make-set.mjs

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
  xg_split: { w: 118, h: 74, cols: 3, n: 8, cx: 28, cy: 61 },            // impacts/hit-spark — 두 갈래로 갈라지는 자리
  // 12월 13일 2차 — 새로 그린 pixelfx 이펙트(design/effects/pixelfx/xmas-weapon/new-fx)
  xg_deer: { w: 75, h: 62, cols: 3, n: 8, cx: 43, cy: 59, loop: 1 },     // critters/reindeer-dash — 순록뿔 장궁 달리는 순록(발밑 기준)
  xg_xmas: { w: 151, h: 87, cols: 4, n: 16, cx: 79, cy: 73 },            // holy/xmas-burst — 장식 구슬 · 눈송이 · 리본 번쩍임(무기 6종 공통 포인트)
  // 산타 장신구 세트(12월 13일) — xmas-set/ 폴더
  xs_ice: { w: 255, h: 101, cols: 3, n: 16, cx: 125, cy: 88 },           // ice/frost-nova — 2세트(결투) 빙판 둘레 얼음 결정
  xs_snow: { w: 220, h: 116, cols: 3, n: 16, cx: 110, cy: 85 },          // holy/heal-aoe(눈빛) — 2세트(사냥) 눈밭 · 회복
  xs_gift: { w: 189, h: 197, cols: 4, n: 14, cx: 94, cy: 98 },           // explosions/firework-burst — 4세트(사냥) 선물 상자 폭죽(가운데 기준)
  xs_frost: { w: 48, h: 67, cols: 5, n: 12, cx: 24, cy: 40, loop: 1 },   // ice/ice-crystal — 2세트(결투) 둔화 표시(머리 위)
  xs_freeze: { w: 168, h: 98, cols: 3, n: 14, cx: 56, cy: 77 },          // ice/ice-shatter — 4세트(결투) 빙결(얼음 덩이 → 깨짐)
  xs_coat_on: { w: 75, h: 82, cols: 4, n: 10, cx: 35, cy: 79 },          // pickups/collect-burst — 외투를 두를 때
  xs_coat: { w: 64, h: 68, cols: 4, n: 12, cx: 32, cy: 58, loop: 1 },    // holy/divine-shield(서리빛) — 두른 외투
  xs_coat_break: { w: 136, h: 123, cols: 4, n: 12, cx: 64, cy: 48 },     // holy/feather-burst(눈빛) — 외투가 깨질 때
  xs_star: { w: 60, h: 65, cols: 4, n: 12, cx: 30, cy: 56, loop: 1 },    // holy/divine-shield(금빛) — 성야의 결계 보호막
};

/* 그리는 크기 · 시각 — k 고정 배수, fit 범위 지름에 맞출 때 시트 1배 지름(k = 2r / fit, kMax 넘지 않게)
   play 한 번짜리 시트를 몇 초에 다 돌리는지, spin 반복 시트를 몇 초에 한 바퀴 돌리는지 */
export const XMAS_PX_LOOK = {
  flower: { fit: 80, kMax: 4, play: 0.95 },        // 펼침 — r 에 맞춘다
  close: { fit: 120, kMax: 3, lead: 0.42, tail: 0.28 }, // 닫힘 — 닫히는 순간(close) lead 초 전부터(가운데 번쩍임이 그때)
  cleave: { k: 3.2, play: 0.42 },                    // 내려치기 — 겨눈 쪽으로 돌려 그린다
  spikes: { fit: 90, kMax: 2.2, play: 0.92 },        // 왕관 — 시트 칸의 82% 쯤에서 깨진다(= 무너지는 delay 0.6초)
  cut: { fit: 80, kMax: 2.4, play: 0.3 },            // 카타나 — 베기 한 번(r 에 맞춘다)
  lance: { k: 2.6, spin: 0.4 },                      // 볼트
  shatter: { k: 3, play: 0.4 },                      // 볼트 터짐
  ward: { fit: 85, kMax: 4, spin: 4 },               // 결계 — r 에 맞춘다
  stars: { fit: 120, kMax: 3, lead: 0.4, play: 0.8 }, // 닫힐 때 별 — dur 보다 lead 초 앞서 떨어지기 시작
  deer: { k: 2.7, spin: 0.48, k2: 2.2 },             // 달리는 순록(k2 갈라진 둘)
  split: { k: 2.4, play: 0.3 },                      // 갈라짐
  // 크리스마스 장식 번쩍임 — 무기마다 [시작 초, 도는 초, 크기, 위로 띄움]. 판정 시각에 맞췄다
  xmas: {
    flowerOpen: [0.3, 0.5, 1.7, 30], flowerClose: [0.88, 0.42, 2.6, 30],
    crown: [0.58, 0.6, 2.6, 0], katana: [0.42, 0.46, 2.4, 0], bolt: [0.74, 0.36, 2.2, 0],
    ward: [3.96, 0.44, 2.8, 0], deer: [0.38, 0.6, 2.2, 0],
  },
  // 산타 장신구 세트
  ice: { fit: 150, kMax: 1.6 },                      // 빙판 — r 에 맞추고 지속 시간 동안 한 번 돌린다
  snow: { fit: 200, kMax: 1.8 },                     // 눈밭
  gift: { fit: 180, kMax: 2.4, lift: 40 },           // 폭죽 — 떨어진 자리 lift 위에 가운데
  frost: { k: 1, lift: 82, spin: 3 },                // 둔화 결정 — 머리 위
  freeze: { k: 2.2, hold: 0.75, alpha: 0.8 },        // 빙결 — 지속의 hold 몫 동안 덩이(앞 6칸), 남은 동안 깨짐
  coatOn: { k: 1.6 },
  coat: { k: 1.5, spin: 2.4 },                       // 두른 외투(반복)
  coatBreak: { fit: 120, kMax: 2.4, lift: 26 },
  star: { k: 1.5, spin: 1.2 },
};
