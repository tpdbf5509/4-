/* ── 히든 직업 Kitsune 009 그림 규격(12월 7일 — 격자 연습장) ─────────────
   연출은 모두 pixelfx(MIT) 시트를 지침서 8장 색(잔상 · 외곽 · 주요 불꽃 · 발톱 · 청백)으로 뽑아 묶은 것(design/effects/pixelfx/kitsune/pack.py → manifest.json).
   등 뒤 꼬리 · 대상 요인 · 결계 불꽃은 모두 같은 여우불 시트(ks_wisp)를 다시 쓴다. 그리기는 kitsuneArt.js. */
export const KS_SRC = "/assets/game/rpg/effects/hidden-jobs/kitsune/";

/* pixelfx 시트(manifest.json 과 같다) — w · h 한 칸, cols 열, n 칸 수, cx · cy 기준점, fps 고른 칸 기준, mx · my 그림 한가운데(가운데 맞춰 그릴 때) */
export const KS_PFX = {
  ks_claw: { mx: 70, my: 67, w: 128, h: 96, cols: 8, n: 24, cx: 36, cy: 84, fps: 30.0, loop: 0, src: "melee/claw-swipe" },
  ks_slash: { mx: 74, my: 61, w: 136, h: 104, cols: 8, n: 16, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/sword-slash" },
  ks_cross: { mx: 82, my: 64, w: 164, h: 108, cols: 8, n: 22, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/double-slash" },
  ks_flurry: { mx: 63, my: 65, w: 148, h: 104, cols: 8, n: 28, cx: 36, cy: 86, fps: 30.0, loop: 0, src: "melee/dagger-flurry" },
  ks_wisp: { w: 80, h: 124, cols: 8, n: 30, cx: 40, cy: 94, fps: 10.0, loop: 1, src: "fire/spirit-flame" },
  ks_bolt: { w: 136, h: 56, cols: 6, n: 18, cx: 112, cy: 28, fps: 15.0, loop: 1, src: "fire/fireball" },
  ks_burst: { mx: 144, my: 141, w: 280, h: 248, cols: 8, n: 20, cx: 140, cy: 206, fps: 15.0, loop: 0, src: "shadow/dark-explosion" },   // 고리 칸은 뺐다
  ks_out: { mx: 68, my: 62, w: 136, h: 96, cols: 6, n: 18, cx: 68, cy: 80, fps: 30.0, loop: 0, src: "arcane/blink-out" },
  ks_in: { mx: 68, my: 64, w: 136, h: 96, cols: 6, n: 16, cx: 68, cy: 80, fps: 30.0, loop: 0, src: "arcane/blink-in" },
  ks_storm: { mx: 60, my: 82, w: 120, h: 152, cols: 8, n: 30, cx: 60, cy: 136, fps: 15.0, loop: 1, src: "fire/fire-tornado" },
  // 12월 7일 사용자 「작고 밀도 낮다 · 반월쌍참 방향 이상 · 표식 어색」으로 더한 시트
  ks_pillar: { mx: 90, my: 174, w: 184, h: 256, cols: 8, n: 22, cx: 92, cy: 232, fps: 15.0, loop: 0, src: "fire/flame-pillar" },
  ks_flames: { mx: 51, my: 79, w: 104, h: 112, cols: 8, n: 24, cx: 52, cy: 102, fps: 10.0, loop: 1, src: "shadow/shadow-flames" },
  ks_line: { mx: 190, my: 60, w: 380, h: 120, cols: 4, n: 16, cx: 190, cy: 60, fps: 30.0, loop: 0, src: "transitions/slash-wipe" },   // 가로로 눕힌 곧은 참격(+x 방향)
  ks_eclipse: { w: 160, h: 144, cols: 6, n: 30, cx: 80, cy: 72, fps: 7.5, loop: 1, src: "shadow/eclipse" },
  ks_spin: { w: 208, h: 104, cols: 6, n: 18, cx: 104, cy: 84, fps: 30.0, loop: 0, src: "melee/spin-slash" },
  // 12월 7일 명세서 v2.0 — 현신 머리(칸 0·1 앞 · 2·3 옆 · 4·5 뒤) · 앞발 · 반격 눈 · 턱 반쪽 · 영계 문(0 닫힘 → 4 열림 → 5 빛) · 거대 정령은 도트 직접
  ks_awhead: { w: 44, h: 40, cols: 2, n: 6, cx: 22, cy: 22, fps: 4.0, loop: 1, src: "도트 직접" },
  ks_paw: { w: 40, h: 22, cols: 2, n: 2, cx: 3, cy: 11, fps: 4.0, loop: 1, src: "도트 직접" },
  ks_eye: { w: 48, h: 16, cols: 2, n: 2, cx: 24, cy: 8, fps: 4.0, loop: 1, src: "도트 직접" },
  ks_jaw: { w: 186, h: 112, cols: 10, n: 10, cx: 152, cy: 62, fps: 4.0, loop: 1, src: "도트 직접" },
  ks_gate: { w: 72, h: 88, cols: 6, n: 6, cx: 36, cy: 86, fps: 12.0, loop: 0, src: "도트 직접" },
  ks_fox: { w: 190, h: 96, cols: 2, n: 2, cx: 115, cy: 94, fps: 4.0, loop: 1, src: "도트 직접" },
  ks_mark: { w: 72, h: 58, cols: 2, n: 10, cx: 36, cy: 56, fps: 4.0, loop: 1, src: "도트 직접(여우 가면)" },   // 요인 문양 — 줄 = 단계 1~5, 칸 둘 = 흔들림
};

/* 꼬리(그림만) — 허리 높이(몸 키 비율) · 부채꼴 끝 각도(도, 위가 0) · 불꽃 길이(몸 키 비율) · 현신 길이 · 흔들림 */
export const KS_TAIL = { y: 0.38, spread: 70, lean: 18, k: 1.1, awK: 1.45, sway: 6, alpha: 0.85 };
/* 현신 몸 덮개 기준점(몸 키 비율, 발밑 0) — 머리 가운데 높이 · 머리 덮개 폭 · 팔 높이 · 팔 옆 거리 · 앞발 크기 */
export const KS_AWB = { headY: 0.74, headW: 0.9, armY: 0.42, armX: 0.3, pawK: 0.62 };

/* 기술 빛(12월 7일 사용자 「스킬에 lighting 을 넣자」) — 푸른 여우불이 둘레 땅 · 사람을 비춘다. 그림만, 판정과 상관없다.
   c 빛 색 · r 반지름 · a 세기 · dim 큰 기술일 때 둘레를 살짝 어둡게 누르는 몫 · hero 빛 자리가 시전자. 숫자는 이 표 한 곳 */
export const KS_LIGHT_ALL = { rise: 0.08, fade: 0.3 };
const KB = "99,190,255", KC = "160,226,255", KD = "70,120,240";
export const KS_LIGHT = {
  sk_ks_claw: { c: KB, r: 110, a: 0.3, hero: 1 }, sk_ks_crescent: { c: KB, r: 150, a: 0.4, hero: 1 },
  sk_ks_thread: { c: KC, r: 260, a: 0.45, dim: 0.3 }, sk_ks_drop: { c: KB, r: 240, a: 0.55, dim: 0.3 },
  sk_ks_spin: { c: KB, r: 230, a: 0.5, dim: 0.25, hero: 1 }, sk_ks_cslash: { c: KC, r: 200, a: 0.5, hero: 1 },
  sk_ks_moon: { c: KC, r: 180, a: 0.45 }, sk_ks_back: { c: KC, r: 180, a: 0.45 },
  sk_ks_burst: { c: KC, r: 160, a: 0.5 }, sk_ks_awaken: { c: KB, r: 300, a: 0.6, dim: 0.45, hero: 1 },
  sk_ks_jaw: { c: KB, r: 320, a: 0.7, dim: 0.5 }, sk_ks_gate: { c: KC, r: 320, a: 0.55, dim: 0.45 },
  sk_ks_ult: { c: KD, r: 480, a: 0.7, dim: 0.7 },
};

/* 평타 · 회천귀무 할퀴기 자국을 위아래로 늘리는 배율(12월 7일 사용자 「위아래로 더 길게」). 1 = 원래 그림 */
export const KS_CLAW_SY = 1.6;
