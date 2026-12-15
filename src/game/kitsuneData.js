/* ── 히든 직업 Kitsune 009(키츠네) — 수치는 모두 여기 한 곳(12월 7일, 사용자 「Kitsune 009 전투 기획 및 구현 지침서 1.0」) ─────────────
   규칙은 kitsuneJob.js(방장 · 전용 서버 판정 꼴), 그림은 kitsuneArt.js, 시트 규격은 kitsunePxData.js.
   12월 15일 실제 게임(KITSUNE.live) — 획득 루트 「꺼진 청월의 아홉 번째 문」 계승 · 유일 규칙 · 저장 bag.hj · 스냅샷 영웅 줄 74 · 관리자 /키츠네.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   지침서가 「제안」으로 둔 값은 그대로 쓴다. 정한 해석은 notes/키츠네009-정한-값.md · docs/작업-상세-기록.md 끝 장. */

export const KITSUNE_NAME = "Kitsune 009";
export const KITSUNE_TITLE = "키츠네";
export const KITSUNE_ID = "kitsune";

// 지침서 8장 색 — 청백 중심 · 발톱 · 주요 불꽃 · 외곽 · 잔상
export const KITSUNE_COLORS = { core: "#E0F8FF", claw: "#63D9FF", fire: "#2685FF", rim: "#1746BE", shade: "#0A173F", text: "#DDF2FF", warn: "#f0dcb4" };

export const KITSUNE = {
  live: true,               // 12월 15일 사용자 「실제게임에 키츠네랑 웨폰마스터 적용해줘」. false 면 연습장 · 테스트 서버에서만
};

/* 피해 — 지침서 「피해 100% = 직업 기준 공격력 1배」. 다른 히든 직업과 같은 자리: 100% = 기준 피해 × 2.0(레비아탄 LV_BASE_MUL 과 같다) */
export const KS_BASE_MUL = 2.0;
const P = (pct) => (pct / 100) * KS_BASE_MUL;

/* ── 요력(2.1) — 0~100 · 자연 회복 없음 · 처음 0. 획득은 시전당(광역 적중 수만큼 겹쳐 주지 않는다) ── */
export const KS_FOX = {
  max: 100, start: 0,
  gain: { kill: 5, crescent: 5, burst: 10 },   // 평타는 KS_CLAW.hits[].fox, 반명살 성공은 KS_COUNTER.ok.fox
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

/* ── 요인(2.2 · 명세서 v2.0 16장) — 시전자별 · 대상별 최대 5중첩, 8초. 5중첩이면 공격 스킬의 마지막 유효 적중에서 400% 폭발(같은 대상 6초 간격) ── */
export const KS_MARK = { max: 5, life: 8, per: P(80), splash: 0.5, splashR: 160, gap: 6 };

/* ── 배후 타격(2.3) — 대상이 바라보는 쪽의 뒤 ±60°면 +25%. 평타와 살기 계열 근접 참격에만.
   dummy: 연습장 허수아비도 바라보는 쪽(ax)으로 판정한다(지침서는 「방향 없는 몬스터는 일반 피해」 — 연습장에서 시험하려고 정한 값) */
export const KS_BACK = { cos: Math.cos(Math.PI / 3), bonus: 0.25, chain: 0.15, dummy: true };

/* ── 평타 SPACE 청염조 — 3타(현신 5타). at 동작 시작 뒤 판정 시각, dur 동작 시간(다음 평타까지) ── */
export const KS_CLAW = { name: "청염조", reset: 1.2, kb: 35, range: 160,
  hits: [{ mul: P(80), r: 125, arc: 90, dur: 0.24, at: 0.10, mark: 1, fox: 3 },
    { mul: P(100), r: 135, arc: 110, dur: 0.26, at: 0.11, mark: 1, fox: 3 },
    { mul: P(150), r: 160, arc: 140, dur: 0.38, at: 0.17, mark: 2, fox: 9 }],
  // 현신 5연격 — 왼 · 오른 · 왼 · 오른 · 양손(명세서 v2.0). at 은 정한 값(간격의 절반 남짓)
  awake: [{ mul: P(100), r: 170, arc: 110, dur: 0.15, at: 0.07, mark: 1 }, { mul: P(120), r: 180, arc: 120, dur: 0.15, at: 0.07, mark: 1 },
    { mul: P(140), r: 190, arc: 120, dur: 0.16, at: 0.08, mark: 1 }, { mul: P(160), r: 200, arc: 130, dur: 0.16, at: 0.08, mark: 1 },
    { mul: P(230), r: 230, arc: 150, dur: 0.25, at: 0.12, mark: 2 }] };

/* ── 스킬(12월 7일 명세서 v2.0 — 기존 목록을 대체). lv 해금 직업 레벨(정한 값) · cd 대기 · cost 요력 · mark 첫 적중 때 대상당 요인 ──
   aw 는 구미현신 상태로 시전했을 때의 값(시전 순간 확정) */
export const KS_CRESCENT = { name: "귀화참", lv: 1, cd: 10, cost: 0, pre: 0.16, fade: 0.15, mark: 1,
  n: [0, 30, -30], len: 420, w: 110, speed: 900, mul: P(400),
  aw: { n: [0, 18, -18, 36, -36], len: 560, w: 145, speed: 1150, mul: P(400) } };
export const KS_THREAD = { name: "청사절명", lv: 5, cd: 26, cost: 20, reach: 500, mark: 1, anchor: 0.15, link: 0.48, end: 1.15,
  r: 250, core: 70, n: 12, cuts: [{ at: 0.9, max: P(1800), min: P(900) }],
  aw: { r: 320, core: 90, n: 16, end: 1.4, cuts: [{ at: 0.9, max: P(1800), min: P(900) }, { at: 1.12, max: P(900), min: P(450) }] } };
export const KS_DROP = { name: "낙월참", lv: 10, cd: 24, cost: 15, reach: 500, mark: 1, crouch: 0.06, peak: 0.06, land: 0.3, end: 1.0, hop: 40,   // 12월 7일 사용자: 덜 뜨고 빨리 날아간다(예전 뜸 110 · 0.42~0.70초 이동)
  r: 180, mul: P(900), crack: { from: 0.4, to: 0.7, n: [0, 40, -40], len: 300, w: 85, mul: P(750) },
  aw: { r: 240, mul: P(1400), crack: { from: 0.4, to: 0.7, n: [0, 25, -25, 50, -50], len: 380, w: 100, mul: P(1100) } } };
export const KS_SPIN = { name: "회천귀무", lv: 15, cd: 22, cost: 15, mark: 1, dur: 2,
  r: 190, first: 0.2, gap: 0.2, n: 8, mul: P(150), fin: { at: 1.9, mul: P(400) },
  aw: { r: 260, first: 0.12, gap: 0.14, n: 12, mul: P(150), fin: { at: 1.9, mul: P(600) } } };
export const KS_COUNTER = { name: "반명살", lv: 25, cd: 18, cost: 10, mark: 2, win: 0.7, end: 0.95,
  slash: { r: 220, arc: 180, mul: P(950) }, ok: { reach: 500, far: 260, move: 0.1, at: 0.18, mul: P(1900), end: 0.4, fox: 15 },
  aw: { win: 1.2, slash: { r: 220, arc: 180, mul: P(1300) }, paw: { at: 0.34, mul: P(900), r: 160 } } };
export const KS_MOON = { name: "쌍월귀환", lv: 1, cd: 21, cost: 5, mark: 1, keep: 3,
  go: { start: 0.04, move: 0.22, len: 450, w: 130, mul: P(600) }, back: { move: 0.22, w: 130, mul: P(900) },
  aw: { go: { start: 0, move: 0.08, len: 550, w: 170, mul: P(900) }, back: { move: 0.08, w: 170, mul: P(1400) } } };
export const KS_AWAKEN = { name: "구미현신", lv: 100, cd: 75, cost: 100, cast: 1.1, take: 0.5, dur: 25, atk: 0.4, spd: 1.0, cdMul: 0.7, end: 0.55 };
export const KS_JAW = { name: "천호아", lv: 50, cd: 28, cost: 25, reach: 500, mark: 1,
  r: 220, bites: [{ at: 0.75, mul: P(1200) }], boom: { at: 0.92, mul: P(750) }, end: 1.25,
  aw: { r: 260, bites: [{ at: 0.55, mul: P(750) }, { at: 0.86, mul: P(750) }, { at: 1.17, mul: P(750) }], boom: { at: 1.36, mul: P(750) }, end: 1.6 } };
export const KS_GATE = { name: "구문개방", lv: 75, cd: 38, cost: 35, mark: 1, min: 240,
  len: 800, w: 260, at: [80, 160, 240, 320, 400, 480, 560, 640, 720], rise: 0.12, riseGap: 0.06,
  open: [0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.25, 2.5], mul: P(200), scan: 0.35, last: { at: 2.75, mul: P(1000), scan: 0.45 }, end: 3.4,
  aw: { len: 1000, w: 340, rise: 0.15, riseTo: 0.55, open: 0.85, mul: P(300), scan: 0.35, last: { at: 1.15, mul: P(1600), scan: 0.45 }, end: 2.0 } };
export const KS_ULT = { name: "청월종언", lv: 90, cd: 100, cost: 40, mark: 1, dark: 0.5, rise: 1.2,
  r: 450, bursts: [1.2, 1.44, 1.68, 1.92, 2.16, 2.4], mul: P(300), boom: { at: 3.2, mul: P(2700) }, slow: 0.25, end: 3.8,
  aw: { r: 550, mul: P(400), boom: { at: 3.2, mul: P(3600) }, fox: 0.8 } };

export const KS_SKILLS = { crescent: KS_CRESCENT, thread: KS_THREAD, drop: KS_DROP, spin: KS_SPIN, counter: KS_COUNTER, moon: KS_MOON,
  awaken: KS_AWAKEN, jaw: KS_JAW, gate: KS_GATE, ult: KS_ULT };

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다(명세서 v2.0 표). 1 · 2 · 3 · 4 · R · SHIFT · Z · H · J · F */
export const KS_SLOTS = [
  { s: "crescent", act: "use1" },   // 1
  { s: "thread", act: "use2" },     // 2
  { s: "drop", act: "bSmash" },     // 3
  { s: "spin", act: "bSword" },     // 4
  { s: "counter", act: "use5" },    // R
  { s: "moon", act: "skill" },      // SHIFT — 3초 안에 다시 누르면 귀환
  { s: "awaken", act: "adv" },      // Z
  { s: "jaw", act: "bWave" },       // H
  { s: "gate", act: "bHook" },      // J
  { s: "ult", act: "bShot" },       // F
];

/* ── 직업 레벨 · 연마(6장) — 경험치 · 오름 폭은 레비아탄과 같은 공통 값 ── */
export const KS_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  train: { max: 50, base: 100, per: 20, cast: 10 },
  trainLv: [1, 5, 10],   // 요화 · 살기 · 천호 연마가 열리는 직업 레벨(지침서 제안)
};
export const KS_TRAIN_NAMES = ["요화 연마", "살기 연마", "천호 연마"];
// 연마 갈래(명세서 v2.0 16장) — 0 요화(귀화참 · 청사절명 · 구문개방) · 1 살기(평타 · 낙월참 · 회천귀무 · 반명살 · 쌍월귀환) · 2 천호(현신 · 천호아 · 청월종언)
export const KS_TRAIN_OF = { claw: 1, crescent: 0, thread: 0, gate: 0, drop: 1, spin: 1, counter: 1, moon: 1, awaken: 2, jaw: 2, ult: 2 };
// 레벨당 효과 — 요화: 피해 +0.6% · 요인 폭발 추가분 +1%, 살기: 피해 +0.6% · 배후 보너스 +0.5%p, 천호: 천호아 · 청월종언 피해 +0.6% · 요력 획득 +0.5% · 현신 +0.2초
export const KS_TRAIN_FX = { fire: 0.006, burst: 0.01, kill: 0.006, back: 0.005, sky: 0.006, fox: 0.005, awake: 0.2 };

// 열렸나 — 잠겼으면 까닭, 열렸으면 ""
export function ksLock(lv, sk) {
  const D = KS_SKILLS[sk];
  if (!D) return "";
  return (lv || 1) < D.lv ? `직업 레벨 ${D.lv}에 열립니다` : "";
}
// 평타 사거리(히든 계열 표) — 지침서 「기본 공격 거리 제안 160」
export const KS_RANGE = KS_CLAW.range;
