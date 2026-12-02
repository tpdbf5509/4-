/* ── 히든 직업 Leviathan 007(레비아탄) — 수치는 모두 여기 한 곳(11월 30일, 사용자 「레비아탄 007 전투 기획서 1.1」 · 「스킬 연출서」) ─────────────
   규칙은 leviathanJob.js(방장 · 전용 서버 판정 꼴), 그림은 leviathanArt.js, 시트 규격은 leviathanPxData.js.
   격자 연습장(sandbox 맵)에서만 켜진다(LEVIATHAN.live = false). 저장 · 스냅샷 · 관리자 명령어 · 유일 규칙(HIDDEN_JOBS)에는 잇지 않았다.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   "정한 값"이라 적은 것은 기획서에 없어 정한 값이다(보고 대상 · notes 에 기록). 그 밖은 기획서 값 그대로. */
import { HIDDEN_RANGE } from "./hiddenFamilyData.js";

export const LEVIATHAN_NAME = "Leviathan 007";
export const LEVIATHAN_TITLE = "레비아탄";
export const LEVIATHAN_ID = "leviathan";

// 연출서 색상 초안 — 고래 몸 · 젖은 면 · 상어 등 · 배 · 레비아탄 그림자 · 눈 · 깊은 물 · 물결 · 거품
export const LEVIATHAN_COLORS = { whale: "#31485D", wet: "#668FA2", shark: "#28485D", belly: "#A2C0C7", shadow: "#101B2B", eye: "#72E5EF",
  deep: "#123942", wave: "#3AADA9", foam: "#E0F4EE", text: "#DDF2F0", warn: "#F0DCB4", rim: "#F2A15E" };

export const LEVIATHAN = {
  live: false,              // 연습장에서만(11월 30일 사용자 "sandbox에만 적용해봐")
  lift: 30,                 // 손 높이 — 물날이 떠나는 높이(그림에서만)
};

/* 거리 — 기획서 "거리 1 = 캐릭터 지면 충돌 지름". 정한 값 50(연습장 격자 한 칸 · 사람 몸 지름과 비슷하다) */
export const LV_UNIT = 50;
const U = (n) => Math.round(n * LV_UNIT);
/* 피해 — 기획서 "기본 공격 1타 = 100%". 정한 값: 100% = 기준 피해 × 2.0(다른 히든 직업 평타 배율과 같은 자리 — 마술사 절단 카드 ×2.0) */
export const LV_BASE_MUL = 2.0;
const P = (pct) => (pct / 100) * LV_BASE_MUL;

/* SPACE 물살 베기 — 길이 3 · 100% → 100% → 135% · 발동 0.15 · 간격 0.42 · 1.25초 끊기면 1타로.
   폭은 정한 값 — 1~2타 좁은 물날 60 · 3타 상어 턱 120 */
export const LV_SLASH = { name: "물살 베기", gap: 0.42, wind: 0.15, reset: 1.25, len: U(3), w: [60, 60, 120], mul: [P(100), P(100), P(135)] };
/* 1 등지느러미 추격 — 적 하나 · 사거리 7 · 245% · 발동 0.35 · 대기 6 */
export const LV_CHASE = { name: "등지느러미 추격", cd: 6, range: U(7), hit: 0.35, mul: P(245), tail: 0.3 };
/* 2 고래의 꼬리 — 전방 부채꼴 110° · 길이 4.5 · 280% · 일반 몹 최대 1.3 밀어냄 · 발동 0.30 · 대기 9 */
export const LV_TAIL = { name: "고래의 꼬리", cd: 9, len: U(4.5), arc: 110, hit: 0.3, mul: P(280), kb: U(1.3), tail: 0.4 };
/* 3 이빨의 포위 — 지점 · 사거리 7 · 반경 2.8 · 상어 둘 95% × 2(0.25 · 0.75) · 첫 타격 둔화 1.8초 30%(보스 없음 · 결투 20% 0.8초) · 대기 12 */
export const LV_SIEGE = { name: "이빨의 포위", cd: 12, reach: U(7), r: U(2.8), hits: [0.25, 0.75], mul: P(95), slow: 1.8, slowAmt: 0.3, pvpSlow: 0.8, pvpAmt: 0.2, tail: 0.3 };
/* 4 심해의 부름 — 위치를 안쪽으로 모으고 왼쪽 위부터 시계 방향으로 발동한다.
   0.6초마다 다음 소용돌이가 열리고, 각 자리에서 1초 동안 물을 모은 뒤 터진다. */
const CALL_SPREAD = 0.75;
export const LV_CALL = { name: "심해의 부름", cd: 15, r: U(2.5), interval: 0.6, pull: 0.75, pullD: U(2.0), hit: 1, mul: P(140), tail: 0.46, shake: 0.18,
  offsets: [[-3, -5], [3.5, -5.5], [6.75, 0.5], [1, 6.5], [-5.75, 3]].map(([x, y]) => [U(x * CALL_SPREAD), U(y * CALL_SPREAD)]) };
/* R 고래의 도약 — 사거리 9 · 반경 4.5의 원형 단타. 넓은 곳에 모인 일반 몹을 띄운다. */
export const LV_BREACH = { name: "고래의 도약", cd: 22, reach: U(9), r: U(4.5), hit: 0.65, mul: P(620), air: 0.65, end: 1.8, shake: 0.3 };
/* Z 레비아탄의 현신 — 길이 9 × 폭 3.6. 강한 턱 끝은 끝 1.4 구간에 집중한다. */
export const LV_AVATAR = { name: "레비아탄의 현신", cd: 16, len: U(9), w: U(3.6), tip: U(1.4), hit: 0.45, mul: P(350), tipMul: P(570), end: 1.02, shake: 0.2 };
/* SHIFT 수면 잠행 — 최대 3.8 돌진 · 전체 0.26초 · 0.04~0.18 회피 · 대기 8 */
export const LV_DIVE = { name: "수면 잠행", cd: 8, len: U(3.8), dur: 0.26, dodge: [0.04, 0.18], tail: 0.45 };
/* F 심해의 사냥 — 주력기 중 가장 넓은 길이 13 × 폭 8.5. 파도 1타와 상어 셋, 각 타격 시간과 피해는 기존과 같다.
   상어 공격선은 가운데를 지나는 폭 110의 띠. 왼쪽은 축에서 +55°, 오른쪽은 −55°, 정면은 먼 끝에서 축을 따라 온다.
   가운데에 서 있으면 파도 + 상어 셋 = 4타 870% */
export const LV_HUNT = { name: "심해의 사냥", cd: 55, len: U(13), w: U(8.5), wave: 0.55, mul: P(330), sharks: [0.95, 1.25, 1.55], warn: 0.23, sharkMul: P(180), lineW: 110,
  angles: [55, -55, 0], end: 2.3, shake: 0.32, sharkShake: [0.14, 0.16, 0.26], camera: { zoom: 0.82, lead: 0.27, fade: 0.45 } };

/* H 해구 분출 — 좁은 첫 분출부터 바깥까지 퍼진다. 중심 3타 합 435%, 도약보다 낮게 잡는다. */
export const LV_GEYSER = { name: "해구 분출", cd: 20, reach: U(8), tail: 1.0, shake: 0.32, hits: [
  { at: 0.4, r: U(1.8), mul: P(85) },
  { at: 0.72, r: U(3.3), mul: P(130) },
  { at: 1.04, r: U(4.8), mul: P(220) },
] };
/* J 해저 단층파 — 전방 11 × 5.6을 가까운 구간부터 덮는다. 넓은 대신 각 적은 310% 한 번만 맞는다. */
export const LV_TIDE = { name: "해저 단층파", cd: 26, len: U(11), w: U(5.6), hits: [0.5, 0.75, 1.0], mul: P(310), tail: 0.88, shake: [0.17, 0.21, 0.28] };

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다. SPACE 평타 · 1 · 2 · 3 · 4 · R · Z · SHIFT · F · H · J */
export const LV_SLOTS = [
  { s: "chase", act: "use1" },     // 기본 1
  { s: "tail", act: "use2" },      // 기본 2
  { s: "siege", act: "bSmash" },   // 기본 3
  { s: "call", act: "bSword" },    // 기본 4
  { s: "breach", act: "use5" },    // 기본 R
  { s: "avatar", act: "adv" },     // 기본 Z
  { s: "dive", act: "skill" },     // 기본 Shift
  { s: "hunt", act: "bShot" },     // 기본 F
  { s: "geyser", act: "bWave" },   // 기본 H
  { s: "tide", act: "bHook" },     // 기본 J
];
export const LV_SKILLS = { chase: LV_CHASE, tail: LV_TAIL, siege: LV_SIEGE, call: LV_CALL, breach: LV_BREACH, avatar: LV_AVATAR, dive: LV_DIVE, hunt: LV_HUNT, geyser: LV_GEYSER, tide: LV_TIDE };
// 평타 사거리(히든 계열 표) — 물살 베기 길이
export const LV_RANGE = HIDDEN_RANGE.leviathan;
