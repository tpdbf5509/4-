/* ── 히든 직업 Kitsune 009(키츠네) — 수치는 모두 여기 한 곳(12월 7일, 사용자 「Kitsune 009 전투 기획 및 구현 지침서 1.0」) ─────────────
   규칙은 kitsuneJob.js(방장 · 전용 서버 판정 꼴), 그림은 kitsuneArt.js, 시트 규격은 kitsunePxData.js.
   지금은 격자 연습장에만(KITSUNE.live false) — 획득 루트 · 유일 계승 · 저장 · 스냅샷 · 관리자 명령어는 아직 없다(지침서 9.3).
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   지침서가 「제안」으로 둔 값은 그대로 쓴다. 정한 해석은 notes/키츠네009-정한-값.md · docs/작업-상세-기록.md 끝 장. */

export const KITSUNE_NAME = "Kitsune 009";
export const KITSUNE_TITLE = "키츠네";
export const KITSUNE_ID = "kitsune";

// 지침서 8장 색 — 청백 중심 · 발톱 · 주요 불꽃 · 외곽 · 잔상
export const KITSUNE_COLORS = { core: "#E0F8FF", claw: "#63D9FF", fire: "#2685FF", rim: "#1746BE", shade: "#0A173F", text: "#DDF2FF", warn: "#f0dcb4" };

export const KITSUNE = {
  live: false,              // 획득 루트가 정해지기 전에는 연습장(sandbox 맵)에서만 켜진다(지침서 9.3)
};

/* 피해 — 지침서 「피해 100% = 직업 기준 공격력 1배」. 다른 히든 직업과 같은 자리: 100% = 기준 피해 × 2.0(레비아탄 LV_BASE_MUL 과 같다) */
export const KS_BASE_MUL = 2.0;
const P = (pct) => (pct / 100) * KS_BASE_MUL;

/* ── 요력(2.1) — 0~100 · 자연 회복 없음 · 처음 0. 획득은 시전당(광역 적중 수만큼 겹쳐 주지 않는다) ── */
export const KS_FOX = {
  max: 100, start: 0,
  gain: { claw: [3, 3, 9], kill: 5, crescent: 5, burst: 10, dodge: 15 },
  // 직업 레벨 25마다 소모 3.75% 감소(200레벨 30%). 줄인 값은 반올림, 양수는 최소 1. 궁극기의 100 조건은 줄지 않는다
  cut: { step: 25, per: 0.0375, max: 0.3 },
  // 단계 — 이 값 이상이면 그 꼬리 수 · 이동 · 공격 보너스(현신 때는 더하지 않고 현신 보너스로 바꾼다)
  tiers: [{ at: 100, tails: 9, spd: 0.15, atk: 0.1 }, { at: 75, tails: 7, spd: 0.15, atk: 0.1 }, { at: 50, tails: 5, spd: 0.1, atk: 0.05 },
    { at: 25, tails: 3, spd: 0.05, atk: 0 }, { at: 0, tails: 1, spd: 0, atk: 0 }],
  after: { dur: 5, mul: 0.5 },   // 현신 · 천호멸살이 끝난 뒤 5초 동안 요력 획득 ×0.5
};
export const ksTier = (fox) => KS_FOX.tiers.find((q) => fox >= q.at) || KS_FOX.tiers.at(-1);
// 직업 레벨에 따른 실제 소모(궁극기 awaken 은 줄지 않는다)
export function ksCost(base, lv, sk) {
  if (!(base > 0) || sk === "awaken") return base || 0;
  const C = KS_FOX.cut, cut = Math.min(C.max, Math.floor(Math.max(1, lv || 1) / C.step) * C.per);
  return Math.max(1, Math.round(base * (1 - cut)));
}

/* ── 요인(2.2) — 시전자별 · 대상별 최대 5중첩, 8초. 완전 폭발(5중첩)은 같은 시전자 · 대상 6초 간격 ── */
export const KS_MARK = { max: 5, life: 8, per: P(80), splash: 0.5, splashR: 160, gap: 6 };

/* ── 배후 타격(2.3) — 대상이 바라보는 쪽의 뒤 ±60°면 +25%. 평타와 살기 계열 근접 참격에만.
   dummy: 연습장 허수아비도 바라보는 쪽(ax)으로 판정한다(지침서는 「방향 없는 몬스터는 일반 피해」 — 연습장에서 시험하려고 정한 값) */
export const KS_BACK = { cos: Math.cos(Math.PI / 3), bonus: 0.25, chain: 0.15, dummy: true };

/* ── 평타 SPACE 청염조 — 3타. at 동작 시작 뒤 판정 시각, dur 동작 시간(다음 평타까지) ── */
export const KS_CLAW = { name: "청염조", reset: 1.2, kb: 35, range: 160,
  hits: [{ mul: P(80), r: 125, arc: 90, dur: 0.24, at: 0.10, mark: 1 },
    { mul: P(100), r: 135, arc: 110, dur: 0.26, at: 0.11, mark: 1 },
    { mul: P(150), r: 160, arc: 140, dur: 0.38, at: 0.17, mark: 2 }],
  awake: P(50) };   // 현신 — 3타 추가 참격 +50%, 추가 표식 없음

/* ── 스킬(3 · 4장). lv 해금 직업 레벨 · cd 대기 · cost 요력 ── */
export const KS_CRESCENT = { name: "귀화참", lv: 1, cd: 5, cost: 0, pre: 0.15, len: 320, w: 115, speed: 850, pierce: 5, mul: P(280), mark: 2,
  awake: { side: 18, sideMul: P(140), perTarget: 2 } };
export const KS_AMBUSH = { name: "월하순살", lv: 5, cd: 9, cost: 10, reach: 400, move: 0.12, hit: 0.18, end: 0.28, mul: P(420), mark: 2,
  chain: 2, awake: { at: 0.12, mul: P(140) } };
export const KS_WISPS = { name: "청령귀화", lv: 10, cd: 12, cost: 15, pre: 0.35, n: 5, life: 8, r: 500, gap: 0.15, speed: 700, mul: P(90), mark: 1, orbit: 46,
  awake: { n: 9 } };
export const KS_DETONATE = { name: "요인파멸", lv: 15, cd: 15, cost: 20, reach: 420, charge: 0.45, mul: P(550), awake: { r: 240 } };
export const KS_SHADOW = { name: "무영살", lv: 25, cd: 25, cost: 25, reach: 450, take: 0.5,
  hits: [0.15, 0.35, 0.55, 0.75, 0.95, 1.15, 1.35].map((at) => ({ at, mul: P(75) })).concat([{ at: 1.55, mul: P(275), last: 1 }]), end: 1.6,
  awake: { n: 12, gap: 0.13, first: 0.15 } };
export const KS_DOMAIN = { name: "청화결계", lv: 35, cd: 18, cost: 20, reach: 350, r: 240, set: 0.3, life: 6, tick: 1, mul: P(60), slow: 0.25, self: 0.15,
  awake: { r: 320 } };
export const KS_DASH = { name: "호령보", lv: 1, cd: 7, cost: 5, len: 280, move: 0.22, dodge: 0.35, w: 90, mul: P(150),
  awake: { charges: 2, cd: 4.9 } };
export const KS_CROSS = { name: "반월쌍참", lv: 50, cd: 20, cost: 20, reach: 420, len: 360, w: 85, ang: 36,
  hits: [{ at: 0.5, mul: P(250) }, { at: 0.65, mul: P(250) }], both: { at: 0.66, mul: P(150) }, end: 0.9,
  awake: { ang: 72, mul: P(125) } };
export const KS_NINE = { name: "구영연살", lv: 75, cd: 30, cost: 30, r: 450, first: 0.5, gap: 0.16, mul: P(100), awake: { mul: P(200), r: 120 } };
export const KS_AWAKEN = { name: "구미현신", lv: 100, cd: 80, cost: 100, cast: 1.3, take: 0.5, dur: 20, atk: 0.35, spd: 0.25, cdMul: 0.7 };
export const KS_FINISH = { name: "천호멸살", reach: 500, need: 2, gap: 0.15, first: 0.5, n: 9, mul: P(100), boom: { at: 2.4, r: 220, mul: P(900) }, end: 2.7 };

export const KS_SKILLS = { crescent: KS_CRESCENT, ambush: KS_AMBUSH, wisps: KS_WISPS, detonate: KS_DETONATE, shadow: KS_SHADOW, domain: KS_DOMAIN,
  dash: KS_DASH, cross: KS_CROSS, nine: KS_NINE, awaken: KS_AWAKEN };

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다. 1 · 2 · 3 · 4 · R · Z · SHIFT · H · J · F(현신 중 다시 누르면 천호멸살) */
export const KS_SLOTS = [
  { s: "crescent", act: "use1" },   // 1
  { s: "ambush", act: "use2" },     // 2
  { s: "wisps", act: "bSmash" },    // 3
  { s: "detonate", act: "bSword" }, // 4
  { s: "shadow", act: "use5" },     // R
  { s: "domain", act: "adv" },      // Z
  { s: "dash", act: "skill" },      // SHIFT
  { s: "cross", act: "bWave" },     // H
  { s: "nine", act: "bHook" },      // J
  { s: "awaken", act: "bShot" },    // F
];

/* ── 직업 레벨 · 연마(6장) — 경험치 · 오름 폭은 레비아탄과 같은 공통 값 ── */
export const KS_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  train: { max: 50, base: 100, per: 20, cast: 10 },
  trainLv: [1, 5, 10],   // 요화 · 살기 · 천호 연마가 열리는 직업 레벨(지침서 제안)
};
export const KS_TRAIN_NAMES = ["요화 연마", "살기 연마", "천호 연마"];
// 연마 갈래 — 0 요화(귀화참 · 청령귀화 · 요인파멸 · 청화결계) · 1 살기(평타 · 월하순살 · 무영살 · 반월쌍참) · 2 천호(호령보 · 구영연살 · 현신 · 천호멸살)
export const KS_TRAIN_OF = { claw: 1, crescent: 0, wisps: 0, detonate: 0, domain: 0, ambush: 1, shadow: 1, cross: 1, dash: 2, nine: 2, awaken: 2, finish: 2 };
// 레벨당 효과 — 요화: 일반 피해 +0.6% · 요인 폭발 추가분 +1%, 살기: 직접 피해 +0.6% · 배후 보너스 +0.5%p, 천호: 요력 획득 +0.5% · 현신 +0.2초
export const KS_TRAIN_FX = { fire: 0.006, burst: 0.01, kill: 0.006, back: 0.005, fox: 0.005, awake: 0.2 };

// 열렸나 — 잠겼으면 까닭, 열렸으면 ""
export function ksLock(lv, sk) {
  const D = KS_SKILLS[sk];
  if (!D) return "";
  return (lv || 1) < D.lv ? `직업 레벨 ${D.lv}에 열립니다` : "";
}
// 평타 사거리(히든 계열 표) — 지침서 「기본 공격 거리 제안 160」
export const KS_RANGE = KS_CLAW.range;
