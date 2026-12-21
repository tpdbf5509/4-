/* ── 총사 2차 스페셜리스트 연출 — pixelfx(MIT, github.com/patch-gg/pixelfx)로 뽑은 픽셀 시트(12월 21일, 격자 연습장 전용) ─────────────
   판정 시각 · 범위는 specialist.js 그대로다. 코드 연출(specialistArt.js) 위에 시트를 겹쳐 보완한다.
   시트는 public/assets/game/rpg/effects/specialist/<이름>.webp. 1배 픽셀 그대로 두고 그릴 때 키운다(흐림 없음).
   뽑는 법 · 색은 design/effects/pixelfx/specialist/make.mjs. sp_lock · sp_exec 는 이 게임용으로 새로 쓴 이펙트(같은 폴더의 lock-on.js · execute-burst.js).
   시트를 못 불러오면 예전 코드 연출만 그린다. */

export const SPEC_PX_SRC = "/assets/game/rpg/effects/specialist/";

// 시트 칸 — w · h 한 칸 크기, cols 열 수, n 칸 수, cx · cy 그릴 때 (x, y) 에 오는 점(1배 픽셀), 오른쪽을 본다
export const SPEC_PX_SHEETS = {
  sp_muzzle: { w: 51, h: 55, cols: 3, n: 6, cx: 21, cy: 25 },        // projectiles/muzzle-pistol(금빛) — 권총 · 연사 총구 화염
  sp_muzzle_b: { w: 144, h: 68, cols: 2, n: 8, cx: 29, cy: 37 },     // projectiles/muzzle-shotgun(하늘빛) — 저격 총구 화염
  sp_hit: { w: 113, h: 64, cols: 3, n: 8, cx: 85, cy: 32 },          // impacts/bullet-impact(금빛) — 탄환이 맞은 불꽃(뒤로 튄다)
  sp_hit_b: { w: 170, h: 120, cols: 3, n: 9, cx: 66, cy: 66 },       // impacts/crit-hit(하늘빛) — 저격 · 강한 탄 적중
  sp_exec: { w: 163, h: 128, cols: 3, n: 10, cx: 82, cy: 68 },       // impacts/execute-burst(새, 진홍) — 레드라인 처형탄
  sp_boom: { w: 204, h: 177, cols: 4, n: 12, cx: 102, cy: 134 },     // explosions/small-explosion(금빛) — 수류탄 · 폭발탄
  sp_plasma: { w: 201, h: 188, cols: 4, n: 10, cx: 102, cy: 94 },    // explosions/plasma-explosion(하늘빛) — 에너지탄 폭발
  sp_flash: { w: 152, h: 99, cols: 3, n: 12, cx: 76, cy: 71 },       // scifi/emp-blast(하늘빛) — 섬광탄 돔
  sp_big: { w: 297, h: 222, cols: 4, n: 14, cx: 154, cy: 194 },      // explosions/big-explosion(금빛) — 킬 존 마지막 폭발
  sp_poof: { w: 83, h: 74, cols: 3, n: 8, cx: 38, cy: 63 },          // spawn/poof(잿빛) — 리버스 킬 구르기 출발 먼지
  sp_lock: { w: 63, h: 63, cols: 4, n: 12, cx: 31, cy: 31 },         // scifi/lock-on(새, 하늘빛) — 조준이 표적에 잠긴다
  // 12월 21일 두 번째 — 상시 기운(새 이펙트 scifi/tactical-aura, 몸 뒤 · 몸 앞 반) · 밀도용 불꽃 · 바닥 충격 고리
  sp_aura_back: { w: 57, h: 74, cols: 6, n: 24, cx: 28, cy: 56, loop: 1 },
  sp_aura_front: { w: 57, h: 59, cols: 5, n: 24, cx: 28, cy: 49, loop: 1 },
  sp_spark: { w: 118, h: 75, cols: 3, n: 8, cx: 28, cy: 42 },        // impacts/hit-spark(금빛) — 맞을 때마다 한 겹 더
  sp_spark_b: { w: 119, h: 71, cols: 3, n: 8, cx: 28, cy: 38 },      // impacts/hit-spark(하늘빛)
  sp_ring: { w: 236, h: 144, cols: 3, n: 10, cx: 118, cy: 101 },     // impacts/ground-slam(금빛) — 큰 폭발 밑 바닥 충격파
};

/* 그리는 크기 — k 고정 배수, rk 폭발 반지름(f.r)에 맞출 때 시트 1배의 반지름(k = r / rk), play 효과 시간 중 시트를 다 돌리는 몫 */
export const SPEC_PX_LOOK = {
  muzzle: { k: 1.3, kHeavy: 1.1, play: 0.75 },
  hit: { k: 1.2, kBlue: 0.9, kExec: 1.5 },
  boom: { rk: 70 },
  plasma: { rk: 88 },
  flash: { rk: 84 },                 // 돔이 판정 원보다 크게 덮지 않게 줄였다
  big: { rk: 118, from: 180 },       // 이 반지름 이상이면 큰 폭발
  poof: { k: 1.3, play: 0.8 },
  lock: { k: 1.7 },
  execMul: 10,
  spark: { k: 1.1 },
  ring: { rk: 104, from: 100 },      // 이 반지름 이상 폭발은 바닥 충격파를 한 겹 더
  // 상시 기운 — k 배수, loopT 한 바퀴 초, idle 평소 진하기, 스킬을 쓰는 동안 1 까지 올라 heatT 초에 걸쳐 식는다
  aura: { k: 2, loopT: 2.4, idle: 0.85, heatT: 0.8 },                       // 이 배율 이상인 레드라인 탄은 처형 폭발
};
