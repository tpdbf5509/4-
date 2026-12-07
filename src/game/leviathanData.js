/* ── 히든 직업 Leviathan 007(레비아탄) — 수치는 모두 여기 한 곳(11월 30일, 사용자 「레비아탄 007 전투 기획서 1.1」 · 「스킬 연출서」) ─────────────
   규칙은 leviathanJob.js(방장 · 전용 서버 판정 꼴), 그림은 leviathanArt.js, 시트 규격은 leviathanPxData.js.
   12월 6일 실제 게임(LEVIATHAN.live) — 저장 bag.hj · 스냅샷 영웅 줄 69 · 관리자 /레비아탄 · 유일 규칙(HIDDEN_JOBS)에 이었다.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   고래의 도약 외 기술은 거대 바다 괴수 콘셉트의 연습장 조정값이다. */


export const LEVIATHAN_NAME = "Leviathan 007";
export const LEVIATHAN_TITLE = "레비아탄";
export const LEVIATHAN_ID = "leviathan";

// 연출서 색상 초안 — 고래 몸 · 젖은 면 · 상어 등 · 배 · 레비아탄 그림자 · 눈 · 깊은 물 · 물결 · 거품
export const LEVIATHAN_COLORS = { whale: "#31485D", wet: "#668FA2", shark: "#28485D", belly: "#A2C0C7", shadow: "#101B2B", eye: "#72E5EF",
  deep: "#123942", wave: "#3AADA9", foam: "#E0F4EE", text: "#DDF2F0", warn: "#F0DCB4", rim: "#F2A15E" };

export const LEVIATHAN = {
  live: true,               // 12월 6일 사용자 「이제 실제 게임에 적용하자」(획득 루트 「가라앉은 항구」 계승). false 면 연습장에서만(11월 30일)
  lift: 30,                 // 손 높이 — 물날이 떠나는 높이(그림에서만)
};

/* 거리 — 기획서 "거리 1 = 캐릭터 지면 충돌 지름". 정한 값 50(연습장 격자 한 칸 · 사람 몸 지름과 비슷하다) */
export const LV_UNIT = 50;
const U = (n) => Math.round(n * LV_UNIT);
/* 피해 — 기획서 "기본 공격 1타 = 100%". 정한 값: 100% = 기준 피해 × 2.0(다른 히든 직업 평타 배율과 같은 자리 — 마술사 절단 카드 ×2.0) */
export const LV_BASE_MUL = 2.0;
const P = (pct) => (pct / 100) * LV_BASE_MUL;

// 타격 시각(초), 기획 피해(%), 화면 흔들림. 판정과 예고가 같은 표를 읽는다.
const hit = (at, pct, shake) => ({ at, mul: P(pct), shake });
// 평타 — 세 타격 모두 시전자 둘레 네 칸을 친다. 3타는 다음 평타가 시작되기 전에 맞힌다.
export const LV_SLASH = { name: "심해의 파쇄격", gap: 0.48, reset: 1.75, r: U(4),
  visual: { len: U(4), arc: 145 },
  hits: [hit(0.36, 125, 0.12), hit(0.42, 145, 0.16), hit(0.46, 245, 0.32)] };
// 1 — 무거운 꼬리가 직선 전체를 내려치고 일반 몹을 밀며 둔화한다.
export const LV_CHASE = { name: "거신의 꼬리 내려치기", cd: 9, len: U(7.5), w: U(3.4), kb: U(3), tail: 0.55, hits: [hit(0.72, 360, 0.34)] };
// 2 — 발밑 균열이 끌어당긴 뒤 같은 자리가 무너진다.
export const LV_TAIL = { name: "해저 지각 붕괴", cd: 13, r: U(5.4), pull: U(2.8), tail: 0.65, hits: [hit(0.48, 115, 0.15), hit(1.18, 345, 0.38)] };
// 3 — 지정 지점을 중심으로 시전 방향을 따라 긴 턱이 닫힌다.
// 4 — 고정된 소용돌이에서 다섯 번 수압 피해를 주며 중앙으로 당긴다.
// 끌어당김(12월 5일 사용자 "중앙으로 갈수록 강해짐") — 첫 타격 조금 전부터 마지막 타격까지 초당 pullMin(가장자리) ~ pullMax(가운데) 로 계속 당긴다(정한 값)
export const LV_CALL = { name: "압사의 소용돌이", cd: 18, reach: U(9), r: U(5.1), pullMin: 50, pullMax: 260, pullFrom: 0.5, tail: 0.55,
  hits: Array.from({ length: 5 }, (_, i) => hit(0.65 + i * 0.6, 95, 0.12)) };
/* R 고래의 도약 — 사거리 9 · 반경 4.5의 원형 단타.
   12월 5일 사용자 「슬로우 20 및 넉백」 — 띄움 대신 원 밖 쪽으로 kb 만큼 밀친다(밀 거리는 정한 값). */
export const LV_BREACH = { name: "고래의 도약", cd: 22, reach: U(9), r: U(4.5), hit: 0.65, mul: P(620), kb: U(2.4), end: 1.8, shake: 0.3 };
// Z — 이전 두 물길의 바깥 꼭짓점을 잇고 가운데를 채운다. d는 앞쪽 거리, w는 그 자리의 전체 폭이다.
const TIDAL_OUTLINE = [{ d: U(0.3), w: U(3.2) }, { d: U(10.4), w: U(12.2) }, { d: U(11.8), w: U(5.8) }];
export const LV_AVATAR = { name: "대해일 습격", cd: 19, profile: TIDAL_OUTLINE,
  len: TIDAL_OUTLINE.at(-1).d, w: TIDAL_OUTLINE[1].w, tail: 0.85,
  hits: [0.68, 0.92, 1.16].map(at => hit(at, 465, 0.26)),
  // 12월 5일 사용자 「기절 및 넉백 — 해일이 나아가는 방향으로 계속 밀어냄」. 해일 마루(crest 깊이)가 from ~ to 초 동안 처음 → 끝으로 나아가며
  // 그 안의 적을 마루 속도로 함께 밀고, 맞으면 stun 초 기절(정한 값)
  surf: { from: 0.55, to: 1.4, crest: U(2.2), stun: 1.2 } };

// 해일 바깥선은 꼭짓점 사이에서 곧게 이어진다.
export function leviathanWaveWidth(profile, distance) {
  const i = profile.findIndex(({ d }) => distance <= d);
  if (i < 0) return profile.at(-1).w;
  if (i === 0) return profile[0].w;
  const a = profile[i - 1], b = profile[i];
  return a.w + (b.w - a.w) * (distance - a.d) / (b.d - a.d);
}
// Shift — 지정 지점으로 잠수한 뒤 솟구친다. 회피는 잠긴 동안에만 적용한다.
// 12월 5일 사용자 「몸 보이기 전까지 무적」 — 누른 때부터 몸이 다시 보이는 dodge[1] 까지 피해를 받지 않는다(숨는 그림은 dodge 그대로)
export const LV_DIVE = { name: "심연 잠수", cd: 10, reach: U(7), r: U(3.6), dodge: [0.18, 0.76], tail: 0.65, hits: [hit(0.8, 265, 0.26)] };
// F — 전조 해일, 눈 개안, 본체 강타가 같은 전방 영역을 차례로 덮는다.
export const LV_HUNT = { name: "종말의 해일: 심해 개방", cd: 55, len: U(14), w: U(9), tail: 1,
  fear: 2.5,   // 12월 5일 사용자 — 공포: 맞은 적은 2.5초 동안 스킬을 못 쓴다
  hits: [hit(0.85, 240, 0.24), hit(1.68, 320, 0.32), hit(2.65, 785, 0.58)], camera: { zoom: 0.78, lead: 0.27, fade: 0.65 } };
// H — 중심에서는 세 번, 가장자리에서는 마지막 분출만 맞는다.
export const LV_GEYSER = { name: "심연의 대분출", cd: 23, reach: U(10), tail: 1, hits: [
  { ...hit(0.65, 120, 0.18), r: U(2.3) }, { ...hit(1.14, 190, 0.28), r: U(4.2) }, { ...hit(1.78, 330, 0.44), r: U(6.4) },
] };
// J — 긴 예고 뒤 좁은 직선의 모든 적을 동시에 관통한다.
export const LV_TIDE = { name: "리바이어던의 진노", cd: 26, len: U(16), w: U(2.3), tail: 0.78, hits: [hit(1.02, 655, 0.42)] };

/* K 해일의 심판(12월 4일 사용자 기획) — 시전 방향 앞에 물기둥이 0.2초 간격으로 솟는다(지금 다섯 — at). 물기둥마다 반경 130 원.
   기획 수치: 대기 25초 · 4개 · 반경 130 · 간격 0.2초 · 2초 · 일반 몹 띄우기. 첫 물기둥은 0.35초.
   정한 값: 대상마다 한 번(먼저 닿은 물기둥) · 피해 560% · 띄움 0.65초(R 과 같음). 벽 너머 물기둥은 솟지 않는다.
   12월 5일 사용자 그림으로 배치를 바꿨다 — 앞으로 일직선이 아니라 위아래로 어긋나게 흩어진 다섯 곳(at = [앞 거리, 옆 거리(+ 는 화면 아래)], 격자 1칸 = 50 으로 그림에서 잰 값을 5 단위로 맞춤).
   솟는 차례는 앞 거리가 가까운 것부터. 개수는 그림대로 5개(기획 수치 4개에서 바뀜). */
export const LV_JUDGE = { name: "해일의 심판", cd: 25, at: [[125, 65], [220, -25], [295, 75], [355, -25], [435, 70]], r: 130, gap: 0.2, rise: 0.35, end: 2, tail: 0.9,
  mul: P(560), air: 0.8, shake: 0.22 };   // 띄움 0.8초(12월 5일 사용자, 예전 0.65)
LV_JUDGE.n = LV_JUDGE.at.length;
LV_JUDGE.reach = Math.max(...LV_JUDGE.at.map((q) => q[0]));   // 가장 먼 물기둥까지 앞 거리
LV_JUDGE.hits = Array.from({ length: LV_JUDGE.n }, (_, i) => hit(LV_JUDGE.rise + i * LV_JUDGE.gap, 560, LV_JUDGE.shake));
/* Y 심해룡의 강림(12월 4일 사용자 기획 · 최상위 스킬) — 포인터 지점(사거리 800)을 고정하고 레비아탄 본체가 발밑에서 나선으로 솟았다가 2.10초에 내리꽂힌다.
   기획 수치: 대기 45초 · 사거리 800 · 착지 반경 350 · 약 3초 · 일반 몹 띄우기 + 충격파.
   정한 값: 피해 1150%(궁극기 시전 — 결투 25% 상한) · 띄움 0.9초 · 충격파는 원 밖으로 150 밀어내기(벽 앞에서 멈춤) · 화면 흔들림 0.6. */
/* 12월 5일 사용자 — 스킬이 마우스를 따라가기 켬이면 포인터 자리, 끔이면 캐릭터가 서 있는 자리에 내리꽂힌다.
   가운데(core 안, 정한 값 반경 120)에 맞으면 슬로우 60% · 나머지 25%(LV_SLOW.drake) */
export const LV_DESCENT = { name: "심해룡의 강림", cd: 45, reach: 800, r: 350, core: 120, hit: 2.1, end: 3, mul: P(1150), air: 0.9, shove: 150, shake: 0.6 };
LV_DESCENT.hits = [hit(LV_DESCENT.hit, 1150, LV_DESCENT.shake)];

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다. SPACE 평타 · 1 · 2 · 3 · 4 · R · Z · SHIFT · F · H · J · K · Y */
export const LV_SLOTS = [
  { s: "chase", act: "use1" },     // 기본 1
  { s: "tail", act: "use2" },      // 기본 2
  { s: "call", act: "bSmash" },    // 기본 3(12월 5일 심해의 턱을 지우고 4 → 3 으로 당김)
  { s: "breach", act: "use5" },    // 기본 R
  { s: "avatar", act: "adv" },     // 기본 Z
  { s: "dive", act: "skill" },     // 기본 Shift
  { s: "hunt", act: "bShot" },     // 기본 F
  { s: "geyser", act: "bWave" },   // 기본 H
  { s: "tide", act: "bHook" },     // 기본 J
  { s: "judge", act: "bPierce" },  // 기본 K(12월 4일)
  { s: "drake", act: "bOrigin" },  // 기본 Y(12월 4일, 최상위 스킬 — BLOOD-001 궁극기와 같은 칸)
];
/* 슬로우(12월 5일 사용자) — 피해가 들어간 몹 · 결투 상대의 이동 속도를 이만큼 줄인다. 보스 · 허수아비는 받지 않는다.
   지속 시간은 기획에 없어 모두 2초(정한 값 — 예전 꼬리 내려치기 둔화와 같은 길이). 평타 심해의 파쇄격 · 대해일 습격은 0 */
export const LV_SLOW = { dur: 2, chase: 0.1, tail: 0.35, call: 0.5, breach: 0.2, dive: 0.1, hunt: 0.1, geyser: 0.25, tide: 0.3, judge: 0.3, drake: 0.25, drakeCore: 0.6 };
export const LV_SKILLS = { chase: LV_CHASE, tail: LV_TAIL, call: LV_CALL, breach: LV_BREACH, avatar: LV_AVATAR, dive: LV_DIVE, hunt: LV_HUNT, geyser: LV_GEYSER, tide: LV_TIDE, judge: LV_JUDGE, drake: LV_DESCENT };
// 평타 사거리(히든 계열 표) — 지느러미 휩쓸기 길이
export const LV_RANGE = LV_SLASH.r;

/* ── 수압(12월 5일 사용자 기획 「수압 시스템」) — 스킬마다 수압을 쓰고, 쓰기 직전 수압 구간에 따라 스킬 피해가 달라진다.
   기획 표의 최대 100 은 직업 레벨 1 기준, 「직업레벨 200렙 기준 수압 최대 400」은 10레벨마다 +15 로 늘려 200레벨에 400(정한 해석).
   소모 · 회복 · 역류 기준은 레벨과 관계없이 표의 고정값(최대치가 늘면 연달아 쓸 수 있는 수가 는다 — 정한 해석).
   구간은 최대치에 대한 비율(최대 100 일 때 표와 같다: 76~100 · 51~75 · 26~50 · 1~25 · 0). 결투 · 사냥터 PvP 에서도 같게 쓴다(정한 값). */
export const LV_PRESSURE = {
  maxLv: 200, base: 100, per: 15, step: 10,      // 최대 = 100 + 15 × floor(직업 레벨 / 10) → 200레벨 400
  hit: 4,                                         // 평타가 하나라도 맞으면(한 번 휘두를 때 한 번 — 정한 해석)
  regen: 1.5,                                     // 초당 자연 회복
  kill: 2,                                        // 일반 몬스터 처치(보스 · 허수아비 제외)
  // 쓰기 직전 수압 / 최대 — 이 비율보다 크면 그 배율(위에서부터)
  tiers: [{ over: 0.75, mul: 1.15, name: "초고압" }, { over: 0.5, mul: 1.05, name: "고압" }, { over: 0.25, mul: 1, name: "정상" }, { over: 0, mul: 0.85, name: "저압" }],
  empty: "수압 고갈",
  // 심해 역류 — 5초 안에 70 이상 쓰면 4초 동안 자연 회복이 멈추고 이동 속도 −20%(평타 회복은 그대로)
  flood: { win: 5, need: 70, dur: 4, slow: 0.2, name: "심해 역류" },
  // 스킬별 소모(기획 이름 → 지금 칸). 평타 물살 베기 = 심해의 파쇄격 0.
  // H 심연의 대분출 · J 리바이어던의 진노는 기획 표에 없어 대기 시간이 비슷한 스킬에 맞춘 정한 값(25 · 30).
  cost: { chase: 8, tail: 12, call: 10, breach: 25, avatar: 20, dive: 5, hunt: 40, judge: 30, drake: 50, geyser: 25, tide: 30 },
};
export const lvPressureMax = (lv) => LV_PRESSURE.base + LV_PRESSURE.per * Math.floor(Math.max(1, Math.min(LV_PRESSURE.maxLv, lv || 1)) / LV_PRESSURE.step);
export const lvPressureTier = (p, max) => (p <= 0 ? null : LV_PRESSURE.tiers.find((q) => p / max > q.over) || LV_PRESSURE.tiers.at(-1));

/* ── 직업 레벨 · 연마 · 스킬 해금(12월 7일 사용자 「직업 레벨과 연마 레벨에 따라 스킬 해금」) ─────────────
   경험치 · 연마 오름 폭은 다른 히든 직업(와이번 나이트 · 마술사)과 같은 공통 값. 해금 레벨 · 연마 조건은 정한 값(notes/레비아탄007-스킬-해금-정한-값.md).
   연마 셋 — 0 파쇄(평타 · 1 · 2 · Shift) · 1 조류(3 · H · J · K) · 2 거신(R · Z · F · Y). 그 갈래 스킬이 몹 · 사람에게 맞으면 시전당 +10(허수아비 제외).
   연마는 스킬을 여는 조건으로만 쓴다(연마 효과는 아직 없다). */
export const LV_JOB = {
  maxLv: 200,
  // 직업 레벨 경험치 — 다음 레벨까지 10 + 지금 레벨. 일반 몹 1 · 사냥터 보스 10 · 토벌 · 월드보스 20 · 1분 120 까지
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  // 연마 — 각 0~50 · 다음 레벨까지 100 + 20 × L · 유효한 시전 한 번에 +10
  train: { max: 50, base: 100, per: 20, cast: 10 },
};
export const LV_TRAIN_NAMES = ["파쇄 연마", "조류 연마", "거신 연마"];
// 스킬 → 연마 갈래(slash 는 평타)
export const LV_TRAIN_OF = { slash: 0, chase: 0, tail: 0, dive: 0, call: 1, geyser: 1, tide: 1, judge: 1, breach: 2, avatar: 2, hunt: 2, drake: 2 };
/* 해금 — lv 직업 레벨, tr [갈래, 연마 레벨](그 갈래 연마가 이만큼), all 연마 셋 모두 이만큼. 정한 값(12월 7일) —
   기본기는 직업 레벨만, 큰 기술(H · J · K · F)은 그 갈래 연마도, 최상위 Y 는 200레벨 + 연마 셋 모두 30 */
export const LV_UNLOCK = {
  chase: { lv: 1 }, tail: { lv: 5 }, dive: { lv: 15 }, call: { lv: 30 }, breach: { lv: 50 }, avatar: { lv: 70 },
  geyser: { lv: 90, tr: [1, 5] }, tide: { lv: 110, tr: [1, 15] }, judge: { lv: 130, tr: [1, 25] },
  hunt: { lv: 160, tr: [2, 25] }, drake: { lv: 200, all: 30 },
};
// 열렸나 — 잠겼으면 까닭 문구, 열렸으면 "". J = { lv, tr: [[연마 레벨, 경험치] × 3] }
export function lvLock(J, sk) {
  const U = LV_UNLOCK[sk];
  if (!U) return "";
  if (!J) return "잠김";
  const tr = Array.isArray(J.tr) ? J.tr : [];
  if ((J.lv || 1) < U.lv) return `직업 레벨 ${U.lv}에 열립니다`;
  if (U.tr && ((tr[U.tr[0]] || [0])[0] || 0) < U.tr[1]) return `${LV_TRAIN_NAMES[U.tr[0]]} ${U.tr[1]}에 열립니다`;
  if (U.all && [0, 1, 2].some((i) => ((tr[i] || [0])[0] || 0) < U.all)) return `연마 셋 모두 ${U.all}에 열립니다`;
  return "";
}
// 조건 한 줄 — 스킬 칸 · 설명 창(예: "직업 레벨 90 · 조류 연마 5")
export const lvUnlockText = (sk) => {
  const U = LV_UNLOCK[sk];
  if (!U) return "직업 레벨 1";
  return [`직업 레벨 ${U.lv}`, U.tr && `${LV_TRAIN_NAMES[U.tr[0]]} ${U.tr[1]}`, U.all && `연마 셋 모두 ${U.all}`].filter(Boolean).join(" · ");
};
