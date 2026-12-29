/* ── 히든 직업 Weapon Master 008 그림 규격(12월 6일) ─────────────
   무기 그림: 각성 13종은 사용자가 올린 그림을 자른 것(tools/cut-weaponmaster-weapons.py), 계승 셋은 코드로 그린 임시 그림(tools/draw-weaponmaster-inherit.py).
     모두 세운 모습(끝이 위 · 손잡이가 아래) · 긴 변 200. 기준점은 그림 바닥 가운데.
   연출: pixelfx(MIT) 시트를 스킬표 색으로 뽑아 묶었다(design/effects/pixelfx/weaponmaster/pack.py → manifest.json).
   그리기는 weaponmasterArt.js. */
export const WM_SRC = "/assets/game/rpg/effects/hidden-jobs/weaponmaster/";

/* pixelfx 시트(manifest.json 과 같다) — w · h 한 칸, cols 열, n 칸 수, cx · cy 기준점, fps 고른 칸 기준 */
export const WM_PFX = {
  wm_pf_slash: { w: 136, h: 104, cols: 8, n: 16, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/sword-slash" },
  wm_pf_cross: { w: 164, h: 108, cols: 8, n: 25, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/double-slash" },
  wm_pf_hit: { w: 216, h: 136, cols: 8, n: 28, cx: 84, cy: 106, fps: 30.0, loop: 0, src: "impacts/crit-hit" },
  wm_pf_arrow: { w: 112, h: 32, cols: 6, n: 18, cx: 92, cy: 16, fps: 30.0, loop: 1, src: "projectiles/arrow" },
  wm_pf_rune: { w: 136, h: 100, cols: 8, n: 40, cx: 68, cy: 80, fps: 10.0, loop: 1, src: "arcane/rune-circle" },
  wm_pf_fall: { w: 232, h: 172, cols: 8, n: 38, cx: 124, cy: 150, fps: 15.0, loop: 0, src: "arcane/star-fall" },
  wm_pf_beam: { w: 264, h: 100, cols: 6, n: 18, cx: 26, cy: 84, fps: 15.0, loop: 1, src: "arcane/arcane-beam" },
  wm_pf_bolt: { w: 208, h: 112, cols: 8, n: 29, cx: 24, cy: 104, fps: 15.0, loop: 0, src: "projectiles/magic-missile" },
  // 각성 검 5종(12월 6일) — 통합 기획서 색으로 뽑았다
  wm_aw_nova: { w: 288, h: 192, cols: 8, n: 33, cx: 144, cy: 150, fps: 15.0, loop: 0, src: "ice/frost-nova" },
  wm_aw_spikes: { w: 264, h: 112, cols: 8, n: 31, cx: 24, cy: 96, fps: 15.0, loop: 0, src: "ice/ice-spikes" },
  wm_aw_burst: { w: 208, h: 150, cols: 8, n: 24, cx: 104, cy: 124, fps: 15.0, loop: 0, src: "arcane/mana-burst" },
  wm_aw_reap: { w: 184, h: 116, cols: 8, n: 26, cx: 84, cy: 98, fps: 15.0, loop: 0, src: "melee/scythe-reap" },
  wm_aw_dark: { w: 280, h: 248, cols: 8, n: 35, cx: 140, cy: 206, fps: 15.0, loop: 0, src: "shadow/dark-explosion" },
  wm_aw_dflame: { w: 104, h: 112, cols: 8, n: 24, cx: 52, cy: 102, fps: 10.0, loop: 1, src: "shadow/shadow-flames" },
  wm_aw_shield: { w: 88, h: 84, cols: 8, n: 24, cx: 44, cy: 68, fps: 10.0, loop: 1, src: "holy/divine-shield" },
  wm_aw_feather: { w: 160, h: 160, cols: 8, n: 38, cx: 80, cy: 60, fps: 15.0, loop: 0, src: "holy/feather-burst" },
  wm_aw_hpillar: { w: 192, h: 232, cols: 8, n: 45, cx: 96, cy: 204, fps: 15.0, loop: 0, src: "holy/holy-pillar" },
  wm_aw_cleave: { w: 208, h: 116, cols: 8, n: 23, cx: 68, cy: 96, fps: 15.0, loop: 0, src: "melee/heavy-cleave" },
  // 각성 활 4종(12월 6일)
  wm_aw_boom: { w: 300, h: 240, cols: 8, n: 27, cx: 150, cy: 196, fps: 15.0, loop: 0, src: "explosions/small-explosion" },
  wm_aw_sigil: { w: 168, h: 128, cols: 8, n: 37, cx: 84, cy: 112, fps: 10.0, loop: 0, src: "shadow/hex-sigil" },
  wm_aw_starfall: { w: 232, h: 172, cols: 8, n: 31, cx: 124, cy: 150, fps: 15.0, loop: 0, src: "arcane/star-fall" },
  wm_aw_firework: { w: 240, h: 248, cols: 8, n: 35, cx: 120, cy: 100, fps: 15.0, loop: 0, src: "explosions/firework-burst" },
  wm_aw_sun: { w: 128, h: 128, cols: 8, n: 30, cx: 64, cy: 64, fps: 7.5, loop: 1, src: "holy/sunburst" },
  // 각성 지팡이 4종(12월 6일)
  wm_aw_sunorb: { w: 128, h: 128, cols: 8, n: 30, cx: 64, cy: 64, fps: 15.0, loop: 1, src: "fire/wm-sun" },     // 태양의 추락 — 자라는 불덩이(12월 7일)
  wm_aw_sunfall: { w: 128, h: 128, cols: 8, n: 30, cx: 64, cy: 64, fps: 15.0, loop: 1, src: "fire/wm-sun tail" }, // 떨어지는 불덩이
  wm_aw_blast: { w: 360, h: 300, cols: 8, n: 30, cx: 180, cy: 262, fps: 10.0, loop: 0, src: "explosions/big-explosion" },
  wm_aw_bolt: { w: 240, h: 264, cols: 8, n: 34, cx: 120, cy: 228, fps: 15.0, loop: 0, src: "lightning/lightning-strike" },
  wm_aw_hole: { w: 184, h: 132, cols: 8, n: 30, cx: 92, cy: 124, fps: 7.5, loop: 1, src: "shadow/black-hole" },
  wm_aw_implode: { w: 208, h: 184, cols: 8, n: 25, cx: 104, cy: 92, fps: 15.0, loop: 0, src: "explosions/implosion" },
  wm_aw_smite: { w: 224, h: 176, cols: 8, n: 35, cx: 112, cy: 148, fps: 15.0, loop: 0, src: "holy/smite" },
  // 12월 7일 — 홍련의 재앙 원호 고리 대신 진홍 초승달 참격
  wm_aw_fslash: { w: 136, h: 104, cols: 8, n: 16, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/sword-slash" },
  wm_aw_fcross: { w: 164, h: 108, cols: 8, n: 25, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/double-slash" },
};

/* 등 뒤 자리(정한 값, 기획서 6 · 10장) — 슬롯 차례대로 안쪽부터 왼쪽 · 오른쪽을 번갈아 채운다. a 기울기(도, 바깥으로), x 몸 가운데에서 옆 거리(몸 폭 비율), y 무기 바닥 높이(몸 키 비율, 위로), k 크기 */
export const WM_BACK = [
  { a: -10, x: -0.16, y: 0.7, k: 1 }, { a: 10, x: 0.16, y: 0.7, k: 1 },
  { a: -26, x: -0.36, y: 0.64, k: 0.94 }, { a: 26, x: 0.36, y: 0.64, k: 0.94 },
  { a: -42, x: -0.54, y: 0.56, k: 0.88 }, { a: 42, x: 0.54, y: 0.56, k: 0.88 },
  { a: -58, x: -0.7, y: 0.46, k: 0.82 }, { a: 58, x: 0.7, y: 0.46, k: 0.82 },
  // 9 ~ 16번(연습장에서만 16칸) — 위쪽 줄에 작게, 안쪽부터 바깥으로
  { a: -6, x: -0.08, y: 1.0, k: 0.7 }, { a: 6, x: 0.08, y: 1.0, k: 0.7 },
  { a: -20, x: -0.26, y: 0.96, k: 0.68 }, { a: 20, x: 0.26, y: 0.96, k: 0.68 },
  { a: -34, x: -0.44, y: 0.9, k: 0.66 }, { a: 34, x: 0.44, y: 0.9, k: 0.66 },
  { a: -48, x: -0.6, y: 0.82, k: 0.64 }, { a: 48, x: 0.6, y: 0.82, k: 0.64 },
];
// 무기 하나의 높이(몸 키 비율) · 폭 상한(높이 비율 — 오브 · 마도서 · 석궁처럼 넓은 무기는 같은 높이의 줄인 실루엣으로, 부록 D 10)
// 날이 그림 왼쪽(볼록한 쪽)에 있는 휘어진 칼 — 날은 몸 바깥을 보아야 한다(12월 11일 사용자)
export const WM_EDGE_LEFT = new Set(["aw_flame"]);
export const WM_LOOK = { backH: 0.62, maxW: 0.72, handH: 0.66, glow: 7 };
/* 손에 든 무기(12월 11일 사용자 「너무 작고 손에 들려 있는 느낌이 없어」) — 몸 그림 비율로 잰 주먹 자리 [가로, 세로](0~1, 위에서부터).
   옆 모습은 왼쪽을 보는 그림 기준(오른쪽을 볼 때는 drawHero 가 뒤집는다). 뒤 모습은 오른손이 화면 왼쪽.
   size 무기 높이(몸 높이 배) · grip 쥔 자리(무기 아래에서부터 몫) · rot 든 자세 기울기(라디안, 앞 · 옆) */
export const WM_HAND = {
  m: { front: [0.83, 0.59], turn: [0.79, 0.59], side: [0.46, 0.6], back: [0.17, 0.59] },
  f: { front: [0.71, 0.62], turn: [0.70, 0.62], side: [0.38, 0.63], back: [0.27, 0.63] },
  a: { front: [0.705, 0.617], turn: [0.79, 0.617], side: [0.512, 0.609], back: [0.286, 0.613] },   // 관리자 외형(12월 11일) — 몸 그림이 달라 따로. 주먹 자리는 rpgArt ADMIN_GUN_HAND(그림 px)를 그림 크기로 나눈 값, 뒤 모습은 좌우를 뒤집은 값
};
/* 한 벌 「푸른 뇌신」(12월 30일) 손 자리 — 그림마다 폭이 달라 몸 가운데에서 [옆 거리, 위에서부터]를 모두 그림 키의 몫으로 적는다. body 는 몸 폭(키의 몫) */
export const WM_BOLT_HAND = { body: 0.449, front: [0.168, 0.61], turn: [0.168, 0.61], back: [-0.164, 0.61], side: [0.046, 0.61], walkSide: [0.178, 0.6] };
export const WM_HOLD = {
  sword: { size: 0.95, grip: 0.14, rot: 0.32, side: -0.55 },
  bow: { size: 0.9, grip: 0.5, rot: 0.08, side: -0.08 },
  staff: { size: 1.2, grip: 0.4, rot: 0.1, side: -0.12 },
};

/* 기술 빛(12월 7일 사용자 「스킬에 lighting 추가하자」) — 기술이 둘레 땅 · 사람을 제 색으로 비춘다. 그림만, 판정과 상관없다.
   c 빛 색 · r 반지름 · a 세기 · dim 큰 기술일 때 둘레를 어둡게 눌러 빛이 살아 보이게 하는 몫(0~1). 숫자는 이 표 한 곳 */
export const WM_LIGHT_ALL = { dimMax: 0.3, ground: 0.6, body: 0.35, rise: 0.12, fade: 0.25 };
const SIL = "200,220,245", GOLD = "246,224,170", RED = "240,140,110", VIO = "176,140,224";
export const WM_LIGHT = {
  sk_wm_cut: { c: SIL, r: 110, a: 0.22 }, sk_wm_sever: { c: SIL, r: 170, a: 0.45 }, sk_wm_fly: { c: SIL, r: 120, a: 0.3 },
  sk_wm_arrow: { c: GOLD, r: 90, a: 0.3 }, sk_wm_brand: { c: GOLD, r: 160, a: 0.4 }, sk_wm_mark: { c: GOLD, r: 70, a: 0.25 },
  sk_wm_bolt: { c: RED, r: 100, a: 0.35 }, sk_wm_trinity: { c: RED, r: 260, a: 0.55, dim: 0.4 },
  sk_wm_frost: { c: "170,205,240", r: 340, a: 0.5, dim: 0.5 },
  sk_wm_flame: { c: "244,150,104", r: 320, a: 0.6, dim: 0.5 }, sk_wm_whirl: { c: "244,150,104", r: 200, a: 0.45 },
  sk_wm_star: { c: "206,218,246", r: 360, a: 0.5, dim: 0.6 },
  sk_wm_shadow: { c: VIO, r: 280, a: 0.4, dim: 0.7 }, sk_wm_shbuff: { c: VIO, r: 120, a: 0.3 },
  sk_wm_holy: { c: GOLD, r: 220, a: 0.5, dim: 0.3 }, sk_wm_holyhit: { c: GOLD, r: 300, a: 0.6, dim: 0.5 },
  sk_wm_holyfall: { c: GOLD, r: 360, a: 0.65, dim: 0.6 }, sk_wm_holywave: { c: GOLD, r: 200, a: 0.45 },
  sk_wm_awshot: { c: "244,190,140", r: 120, a: 0.4 }, sk_wm_lava: { c: "240,130,90", r: 260, a: 0.5, dim: 0.4 },
  sk_wm_ghost: { c: VIO, r: 180, a: 0.35, dim: 0.3 }, sk_wm_zodiac: { c: "220,216,250", r: 380, a: 0.5, dim: 0.6 },
  sk_wm_starshot: { c: "220,226,250", r: 90, a: 0.35 }, sk_wm_wings: { c: GOLD, r: 260, a: 0.5, dim: 0.3 },
  sk_wm_sun: { c: "250,172,112", r: 440, a: 0.7, dim: 0.7 }, sk_wm_prison: { c: "150,190,245", r: 380, a: 0.55, dim: 0.6 },
  sk_wm_hole: { c: "150,132,230", r: 340, a: 0.4, dim: 0.85 }, sk_wm_judge: { c: "250,232,184", r: 400, a: 0.6, dim: 0.5 },
  sk_wm_ray: { c: GOLD, r: 140, a: 0.45 },
};
