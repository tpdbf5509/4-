/* ── 히든 직업 Leviathan 007 그림 시트 규격(11월 30일) ─────────────
   동물 그림(고래 · 상어 · 레비아탄 머리)은 Codex 로 뽑아 초록 바탕을 지운 시트(원본 design/leviathan-job/*-src.webp).
   물 · 빛 연출은 pixelfx(MIT) 물 이펙트를 연출서 색으로 뽑아 묶은 시트(design/effects/pixelfx/leviathan/pack.py → manifest.json, 시험이 같은지 본다).
   그리기는 leviathanArt.js. */
export const LEVIATHAN_SRC = "/assets/game/rpg/effects/hidden-jobs/leviathan/";

/* Codex 시트 — w · h 한 칸, cols 열, n 칸 수, cx · cy 그릴 때 (x, y) 에 오는 점(시트 픽셀) */
export const LEVIATHAN_ART = {
  // 고래 도약 여섯 자세 — 0 머리 · 1 가슴 · 2 정점 · 3 몸을 튼 정점 · 4 하강 · 5 꼬리. 몸 아래가 칸 바닥(수면)에서 잘려 있다
  "whale-breach": { w: 384, h: 384, cols: 3, n: 6, cx: 192, cy: 384 },
  // 상어(오른쪽을 본다) — 0 헤엄 · 1 꼬리 침 · 2 턱 벌림 · 3 턱 닫힘(배를 보임) · 4 등지느러미만 · 5 뛰어오름 · 6 잠김 · 7 위에서 본 모습
  shark: { w: 256, h: 256, cols: 4, n: 8, cx: 128, cy: 128 },
  // 레비아탄 머리(오른쪽 · 목은 왼쪽 끝) — 0 떠오름 · 1 벌어짐 · 2 크게 벌림 · 3 최대 · 4 닫힘 · 5 가라앉음. 기준점은 턱 끝 근처
  "leviathan-head": { w: 320, h: 320, cols: 3, n: 6, cx: 282, cy: 170 },
  // 고래 몸 조각 — 0~3 꼬리 쓸기(바닥이 수면) · 4~7 등(물 위로 지나감, 아래 쪽 수면선 cy)
  "whale-parts": { w: 256, h: 256, cols: 4, n: 8, cx: 128, cy: 250, backCy: 170 },
  /* 12월 4일 큰 본체 시트(Codex, 분홍 바탕을 지움 — design/leviathan-job/key-magenta.py). 오른쪽으로 나아가는 옆모습, 기준점은 그림 바닥 가운데.
     fill 은 투명 여백을 뺀 그림 상자 — 이 폭이 판정 길이 · 폭에 닿게 키운다 */
  // F 종말의 해일 — 0 솟음 · 1 마루가 말림 · 2 부서짐 · 3 무너진 거품
  "hunt-wall": { w: 384, h: 256, cols: 2, n: 4, cx: 192, cy: 216, fill: [29, 65, 355, 216] },
  // Z 대해일 습격 — 0 부풂 · 1 말린 마루 · 2 내리꽂힘 · 3 거품 물살
  "avatar-crest": { w: 384, h: 256, cols: 2, n: 4, cx: 192, cy: 224, fill: [54, 37, 330, 224] },
  // F 본체 — 0 솟음 · 1 아치 · 울부짖음 · 2 머리 내리꽂기 · 3 가라앉음
  "hunt-serpent": { w: 384, h: 256, cols: 2, n: 4, cx: 192, cy: 216, fill: [18, 17, 366, 216] },
  /* 12월 4일 사용자 "작은 이펙트 여러 개보다 크게 하나" — 원형 스킬 본체. 그림 상자 폭을 판정 원 지름에 맞춘다(leviathanArt.js bigArt) */
  // 4 압사의 소용돌이 — 위에서 본 소용돌이(땅에 눕혀 돈다) 0 생김 · 1 소용돌이 · 2 조임 · 3 터짐. 기준점은 칸 가운데
  maelstrom: { w: 256, h: 256, cols: 2, n: 4, cx: 128, cy: 128, fill: [12, 12, 244, 243] },
  // 2 · H 분출 — 옆모습 0 부풂 · 1 물기둥 · 2 정점 왕관 · 3 무너짐. 기준점은 바닥 거품 가운데
  eruption: { w: 384, h: 256, cols: 2, n: 4, cx: 192, cy: 234, fill: [23, 15, 362, 234] },
  // 3 심해의 턱 — 0 솟음 · 1 크게 벌림 · 2 닫힘 · 3 가라앉음(주둥이가 오른쪽)
  "siege-jaws": { w: 384, h: 256, cols: 2, n: 4, cx: 192, cy: 232, fill: [27, 46, 359, 232] },
};

/* pixelfx 시트(manifest.json 과 같다) — fps 는 고른 칸 기준 */
export const LEVIATHAN_PFX = {
  lv_pf_splash: { w: 176, h: 100, cols: 8, n: 22, cx: 88, cy: 78, fps: 15.0, loop: 0, src: "water/splash" },
  lv_pf_geyser: { w: 184, h: 168, cols: 8, n: 23, cx: 92, cy: 146, fps: 10.0, loop: 0, src: "water/geyser" },
  lv_pf_whirl: { w: 128, h: 84, cols: 8, n: 15, cx: 64, cy: 42, fps: 5.0, loop: 1, src: "water/whirlpool" },
  lv_pf_wave: { w: 224, h: 104, cols: 8, n: 27, cx: 112, cy: 86, fps: 10.0, loop: 0, src: "water/wave-crash" },
  lv_pf_ripple: { w: 136, h: 52, cols: 8, n: 15, cx: 68, cy: 30, fps: 7.5, loop: 1, src: "water/ripples" },
  // 12월 2일 — 평타 휘감기(spin-slash) · 낙수 웅덩이(rain-splash) · 수압 줄기(water-jet) · 수압 구체(water-orb) · 지각 붕괴 핵(사용자 시트, burst = 터지는 칸)
  lv_pf_spin: { w: 208, h: 104, cols: 8, n: 22, cx: 104, cy: 84, fps: 30.0, loop: 0, src: "melee/spin-slash" },
  lv_pf_rain: { w: 176, h: 80, cols: 8, n: 24, cx: 88, cy: 50, fps: 10.0, loop: 1, src: "water/rain-splash" },
  lv_pf_jet: { w: 188, h: 80, cols: 8, n: 15, cx: 14, cy: 32, fps: 15.0, loop: 1, src: "water/water-jet" },
  lv_pf_orb: { w: 100, h: 108, cols: 8, n: 30, cx: 50, cy: 100, fps: 10.0, loop: 1, src: "water/water-orb" },
  lv_pf_core: { w: 160, h: 158, cols: 8, n: 49, cx: 72, cy: 70, fps: 15.0, loop: 0, src: "user:core-src", burst: 32 },
  lv_pf_glow: { w: 96, h: 96, cols: 3, n: 3, cx: 48, cy: 48, fps: 0, loop: 0, src: "numpy" },
};

/* 유효 크기(12월 4일 사용자 "판정 범위와 시각 이펙트 크기를 정확히 동기화") — 칸 안에서 투명 여백을 뺀 그림 상자 [x0, y0, x1, y1](칸 픽셀, 모든 칸을 겹친 외곽).
   design/effects/pixelfx/leviathan/fill.py 로 잰 값(시험이 같은지 본다). 배율은 이 상자가 판정 범위(f.r · f.len · f.w)에 닿게 정한다(leviathanArt.js fit). */
export const LEVIATHAN_FILL = {
  lv_pf_splash: [22, 24, 148, 96], lv_pf_geyser: [8, 10, 165, 164], lv_pf_whirl: [7, 8, 121, 76], lv_pf_wave: [8, 22, 206, 98],
  lv_pf_ripple: [11, 15, 126, 46], lv_pf_spin: [26, 19, 208, 98], lv_pf_rain: [0, 4, 176, 77], lv_pf_jet: [4, 18, 182, 72],
  lv_pf_orb: [18, 23, 81, 104], lv_pf_core: [6, 9, 132, 130],
};

// 타격 뒤 수면에 남는 시간(초), 물웅덩이 반경, 시전 축에서의 위치. 그림 전용.
export const LEVIATHAN_WASH = {
  chase: { life: 1.3, radius: 78, along: 0.64 },
  tail: { life: 1.55, radius: 148 },
  siege: { life: 1.3, radius: 80, along: 0.5 },
  call: { life: 1.65, radius: 138 },
  geyser: { life: 1.7, radius: 158 },
  tide: { life: 1.55, radius: 58, along: 0.5 },
  hunt: { life: 1.8, radius: 186, along: 0.5 },
  dive: { life: 1.2, radius: 88 },
  avatar: { life: 1.4, radius: 116, along: 0.9 },
};
