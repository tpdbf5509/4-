/* ── 히든 직업 Kitsune 009 그림 규격(12월 7일 — 격자 연습장) ─────────────
   연출은 모두 pixelfx(MIT) 시트를 지침서 8장 색(잔상 · 외곽 · 주요 불꽃 · 발톱 · 청백)으로 뽑아 묶은 것(design/effects/pixelfx/kitsune/pack.py → manifest.json).
   등 뒤 꼬리 · 대상 요인 · 결계 불꽃은 모두 같은 여우불 시트(ks_wisp)를 다시 쓴다. 그리기는 kitsuneArt.js. */
export const KS_SRC = "/assets/game/rpg/effects/hidden-jobs/kitsune/";

/* pixelfx 시트(manifest.json 과 같다) — w · h 한 칸, cols 열, n 칸 수, cx · cy 기준점, fps 고른 칸 기준 */
export const KS_PFX = {
  ks_claw: { w: 128, h: 96, cols: 8, n: 24, cx: 36, cy: 84, fps: 30.0, loop: 0, src: "melee/claw-swipe" },
  ks_slash: { w: 136, h: 104, cols: 8, n: 16, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/sword-slash" },
  ks_cross: { w: 164, h: 108, cols: 8, n: 22, cx: 44, cy: 92, fps: 30.0, loop: 0, src: "melee/double-slash" },
  ks_flurry: { w: 148, h: 104, cols: 8, n: 28, cx: 36, cy: 86, fps: 30.0, loop: 0, src: "melee/dagger-flurry" },
  ks_wisp: { w: 80, h: 124, cols: 8, n: 30, cx: 40, cy: 94, fps: 10.0, loop: 1, src: "fire/spirit-flame" },
  ks_bolt: { w: 136, h: 56, cols: 6, n: 18, cx: 112, cy: 28, fps: 15.0, loop: 1, src: "fire/fireball" },
  ks_burst: { w: 280, h: 248, cols: 8, n: 20, cx: 140, cy: 206, fps: 15.0, loop: 0, src: "shadow/dark-explosion" },   // 고리 칸은 뺐다
  ks_out: { w: 136, h: 96, cols: 6, n: 18, cx: 68, cy: 80, fps: 30.0, loop: 0, src: "arcane/blink-out" },
  ks_in: { w: 136, h: 96, cols: 6, n: 16, cx: 68, cy: 80, fps: 30.0, loop: 0, src: "arcane/blink-in" },
  ks_storm: { w: 120, h: 152, cols: 8, n: 30, cx: 60, cy: 136, fps: 15.0, loop: 1, src: "fire/fire-tornado" },
};

/* 꼬리(그림만) — 허리 높이(몸 키 비율) · 부채꼴 끝 각도(도, 위가 0) · 불꽃 길이(몸 키 비율) · 현신 길이 · 흔들림 */
export const KS_TAIL = { y: 0.38, spread: 70, lean: 18, k: 1.1, awK: 1.4, sway: 6, alpha: 0.85 };
