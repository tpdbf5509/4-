/* ── 히든 직업 Engineer 003(엔지니어) — 수치는 모두 여기 한 곳(11월 17일, 사용자 기획 「히든직업 002~006 통합기획안」 2부 2장) ─────────────
   규칙은 engineerJob.js(방장 · 전용 서버 판정 꼴), 그림은 engineerArt.js, 시트 규격은 engineerPxData.js.
   11월 17일 사용자 결정 — 격자 연습장에서 먼저 확인. 11월 19일 사용자 지시("엔지니어와 획득 루트 적용해줘")로 실제 게임에 이었다.
   저장 bag.hj(hiddenSave.js) · 스냅샷 영웅 줄 58 · 해금 경로(engineerQuest.js, 진행은 bag.eu) · 관리자 명령어 /엔지니어(adminCmd.js).
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다(사용자 지시).
   "정한 값"이라 적은 것은 기획안에 없어 정한 값이다(보고 대상). 그 밖은 기획안 값 그대로. */

import { HIDDEN_RANGE } from "./hiddenFamilyData.js";   // 히든 계열 전용 사거리(11월 20일)
export const ENGINEER_NAME = "Engineer 003";
export const ENGINEER_TITLE = "엔지니어";
export const ENGINEER_ID = "engineer";

// 팔레트(기획안) — 기본 #4FA7B2 · 보조 #C6F3FF · 최고 연마 강조 #FFD37A. 전류 · 금속 · 육각 격자
export const ENGINEER_COLORS = { deep: "#1E3B40", base: "#4FA7B2", bright: "#C6F3FF", gold: "#FFD37A", heat: "#E39A5B", warn: "#D9605A", text: "#CFEFF3" };
// 연마 합계 색 — 75 기계 핵이 청록에서 청백으로 · 130 포탑 · 드론 윤곽에 금빛 전류(그림은 engineerArt.js, 시트 줄)
export const ENGINEER_TINT = [{ from: 130, id: "gold" }, { from: 75, id: "pale" }, { from: 0, id: "teal" }];

export const ENGINEER = {
  live: true,                 // 실제 게임 연결(11월 19일 사용자 결정) — false 로 되돌리면 저장 값은 남긴 채 해금 경로 · 명령어 · 직업 판정이 모두 꺼진다(연습장은 그대로)
  maxLv: 200,                 // 직업 레벨 최대
  power: 100,                 // 전력 최대(직업 레벨 1) — 직업 레벨이 오르면 늘어난다(아래 powerPer · powerStep, enPowerMax)
  powerPer: 20, powerStep: 10, powerCap: 500,   // 12월 4일 사용자 "직업 레벨에 따라 전력을 최대 500" — 10레벨마다 +20, 200레벨 500(곡선은 정한 값)
  powerStart: 100,            // (옛 값) 켤 때 전력 — 지금은 그 레벨의 최대 전력으로 시작한다
  regen: 2,                   // 전투 중 자연 회복(초당) — PvP 에서도 같다. 정한 해석: 싸울 수 있는 맵이면 늘(광장 · 마을은 아니다)
  heatMax: 100,
  // 직업 레벨 경험치(공통 제안) — 다음 레벨까지 10 + 지금 레벨. 일반 몹 1 · 사냥터 보스 10 · 토벌 · 월드보스 20 · 1분 120 까지
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  // 연마 셋 — 0 포탑 · 1 드론 · 2 동기화. 각 0~50 · 다음 레벨까지 100 + 20 × L · 유효한 시전 한 번에 +10(허수아비는 주지 않는다)
  train: { max: 50, base: 100, per: 20, cast: 10 },
  tint: { pale: 75, gold: 130 },
  central: 150,               // 연마 합계 150 — 중앙 제어
  // 직업 레벨 해금(공통 구간) — 펄스 1 · 터렛 5 · 드론 15 · 자기장 30 · 레일포 55 · 강철 수호자 100 · 오버클럭 150 · 궤도 섬멸 200
  unlock: { pulse: 1, turret: 5, drone: 15, magnet: 30, rail: 55, mech: 100, oc: 150, orbit: 200, mark: 30, blast: 55, swarm: 30, hyper: 100 },   // mark · blast · swarm · hyper — 패러독스 쌍포(아래 EN_TWIN)
  lift: 34,                   // 손목 높이(그림 · 탄 시작점) — 다른 원거리 스킬과 같다
  units: 5, units50: 6,       // 시전자당 설치물 합계(포탑 연마 50 이면 6)
  seek: 0.2,                  // 기계가 목표를 다시 찾는 간격(초)
};
export const EN_TRAIN_NAMES = ["포탑 연마", "드론 연마", "동기화 연마"];

/* 기본 공격 — 펄스 발진. 공격 간격 0.45초 · 사거리 520 · ×2.0 · 유효 적중이면 전력 +6(공격 한 번에 한 번).
   0.08초 뒤 손목에서 떠난다(기획안 타임라인). 탄 지름 · 탄속은 정한 값 */
// 포인터 조준 보정(12월 4일) — pad 몸 옆 여유 · 몹 그림 키 = max(bodyMin, rad × bodyK) · 사람 키 heroH (BLOOD_AIM 과 같은 값)
export const EN_PULSE = { name: "펄스 발진", gap: 0.45, range: HIDDEN_RANGE.engineer, dia: 22, mul: 2.0, gain: 6, wind: 0.08, v: 1200,
  pad: 14, bodyK: 2, bodyMin: 26, heroH: 64 };

/* 센트리 터렛(직업 레벨 5) — 전력 25 · 대기 20초(11월 29일 사용자 — 12 → 20, 최대 개수를 다 놓은 뒤부터만 돈다) · 설치 거리 420. 18초 동안 1.2초마다 ×3.0 · 사거리 520 · 터렛당 최대 15번(12월 29일 사용자 — 소환수 지속 1.5배, 12초 · 10번 → 18초 · 15번).
   동시 2기(포탑 연마 50 → 3기). 포탑 연마 25 — 사거리 +15%. 기단이 0.18초에 솟고 0.30초에 포신이 돈다(첫 사격은 0.30초 뒤).
   11월 21일 사용자 "작은 레일포를 쏘게" — 겨눈 적 쪽으로 사거리 끝까지 관통하는 작은 레일포(폭 railW). 줄 위 적마다 ×3.0 한 번 */
export const EN_TURRET = { name: "센트리 터렛", cost: 25, cd: 20, reach: 420, dur: 18, gap: 1.2, mul: 3.0, range: 520, shots: 15, max: 2, max50: 3,
  sp25: 25, range25: 0.15, sp50: 50, rise: 0.18, ready: 0.3, near: 220, railW: 20, railLife: 0.24 };   // near — 겨눌 것이 없을 때 보는 쪽 거리(정한 값)

/* 지원 드론(직업 레벨 15) — 전력 25 · 대기 20초 · 드론 2기 · 15초(12월 29일 10 → 15). 시전자를 따라다니며 1초마다 ×2.0 · 사거리 390 · 드론당 최대 15번.
   드론 연마 25 — 이동 속도 +20% · 50 — 한 번 ×2 → ×3. 순찰 자리(양옆 비대칭) · 속도는 정한 값 */
export const EN_DRONE = { name: "지원 드론", cost: 25, cd: 20, n: 2, dur: 15, gap: 1, mul: 2.0, mul50: 3.0, range: 390, shots: 15, max: 2,
  sp25: 25, spd25: 0.2, sp50: 50, appear: 0.2, spd: 260, orbit: [[-70, 84, 54, 1.6], [62, 100, 40, 2.3]] };   // orbit — [가운데 x, 높이, 반지름, 한 바퀴 초](시전자 기준)

/* 자기장 포획(직업 레벨 30) — 전력 20 · 대기 13초 · 500 안의 한 점 · 반경 200. 0.30초에 ×10.0 한 번 · 일반 몹 속박 1초.
   12월 1일 사용자 — 사람(결투 · 사냥터 PvP)도 묶는다. 사람은 `pvpBind` 0.6초(제자리 속박만 · 공격은 가능, 대기 13초라 이어 묶이지 않는다). 보스는 묶지 않는다 */
export const EN_MAGNET = { name: "자기장 포획", cost: 20, cd: 13, reach: 500, r: 200, hit: 0.3, mul: 10.0, bind: 1, pvpBind: 0.6, near: 300 };

/* 직선 레일포(직업 레벨 55) — 전력 30 · 대기 14초 · 길이 780 · 폭 45. 0.25초 예고 뒤 ×25.0 관통.
   동기화 연마 25 — 폭 +20%. 오버클럭 중 피해 +40%. 벽에 닿으면 그 앞에서 멈춘다(다른 탄과 같다) */
export const EN_RAIL = { name: "직선 레일포", cost: 30, cd: 14, len: 780, w: 45, warn: 0.25, mul: 25.0, sp25: 25, w25: 0.2, ocDmg: 0.4, tail: 0.25 };

/* 강철 수호자(직업 레벨 100) — 전력 50 · 대기 35초 · 22.5초(12월 29일 15 → 22.5). 가장 가까운 적에게 다가가 1.5초마다 ×6.0(최대 15번) · 끝날 때 폭발 ×20.
   0.35초에 내려와 착지 · 0.60초부터 쫓는다. 걷는 속도 · 주먹 거리 · 끝 폭발 반경은 정한 값 */
export const EN_MECH = { name: "강철 수호자", cost: 50, cd: 35, dur: 22.5, gap: 1.5, mul: 6.0, endMul: 20.0, hits: 15, max: 1, land: 0.35, go: 0.6,
  spd: 190, reach: 80, endR: 160, seek: 600 };   // seek — 쫓을 적을 찾는 거리(정한 값)

/* 오버클럭(직업 레벨 150) — 전력 40 · 대기 50초(누르는 순간부터) · 최대 8초. 기계 공격 속도 2배 · 레일포 피해 +40%.
   과열 — 켜진 동안 초당 +12(동기화 연마 50 → 8) · 꺼지면 초당 −10. 100 이면 바로 꺼지고 3초 동안 다시 켤 수 없다(강화 보너스 없음).
   과열 80 부터 테두리가 주황. 중앙 제어(연마 합계 150) — 켜진 동안 모든 설치물 피해 +50% */
export const EN_OC = { name: "오버클럭", cost: 40, cd: 50, dur: 8, spd: 2, heat: 12, heat50: 8, sp50: 50, cool: 10, lock: 3, hot: 80, central: 0.5, hint: 0.3 };

/* 궤도 섬멸 명령(직업 레벨 200) — 전력 0 · 대기 100초 · 지점 반경 350. 궁극기(sid "ult").
   0~0.55초 1px 십자 예고 → 0.55초부터 0.18초 간격 5번 ×15.0 → 1.65초 광선 하강 → 1.75초 최종 ×110.
   시전 순간 살아 있는 설치물 1기당 최종 +10%(최대 +50%) — 시전 뒤 더 놓아도 바뀌지 않는다. 사거리는 정한 값(다른 궁극기와 같은 650) */
export const EN_ORBIT = { name: "궤도 섬멸 명령", cost: 0, cd: 100, reach: 650, r: 350, n: 5, mul: 15.0, first: 0.55, gap: 0.18, beam: 1.65, end: 1.75,
  endMul: 110.0, per: 0.1, perMax: 0.5, tail: 0.7, near: 300 };

/* 조작 — 새 키 칸을 만들지 않고 기존 행동 키를 그대로 쓴다(Gambler 002 와 같은 칸, 기획안 "002~006 은 공통 슬롯"). 평타 키는 펄스 발진 */
export const EN_SLOTS = [
  { s: "turret", act: "use1" },    // 일반 스킬 칸 1(기본 1)
  { s: "drone", act: "use2" },     // 일반 스킬 칸 2(기본 2)
  { s: "magnet", act: "bSmash" },  // 기본 3
  { s: "rail", act: "bSword" },    // 기본 4
  { s: "mech", act: "use5" },      // 직업 스킬 칸(기본 R)
  { s: "oc", act: "adv" },         // 전직 스킬(기본 Z)
  { s: "orbit", act: "skill" },    // 큰 기술(기본 Shift)
];
// 쌍포 구성 전환 키(11월 30일 사용자 "모드 바꾸는 키가 없다") — 스킬 칸이 아니라 따로 둔다. 기본 키 V(문자 키가 모두 찼다. 전직 스킬 치유사 키와 같지만 직업이 달라 겹치지 않는다)
export const EN_FORM_ACT = "enForm";
export const EN_KEY_SLOTS = [...EN_SLOTS, { s: "form", act: EN_FORM_ACT }];
/* ── 패러독스 쌍포(11월 29일 사용자 기획안 「Engineer 003 · 패러독스 쌍포」) ─────────────
   캐릭터 양옆에 펼치는 내장 병기. 파란 포가 적이 있던 자리를 기록하고 노란 포가 그 기록을 터뜨린다.
   쌍포 구성을 켜면 3번(자기장 포획) · 4번(직선 레일포) 칸이 좌표 각인 · 역행 포격으로 바뀐다(EN_TWIN.swap). 키는 그대로.
   정한 해석 — 구성 전환은 스킬 칸 「쌍포 구성」 단추 하나(직업 레벨 30부터). 바꾸면 새로 든 칸의 대기가 빠진 칸의 남은 대기보다 짧지 않게 맞춘다(번갈아 쓰기 막기).
   기획안 수치는 플레이테스트용 초안이다 */
export const EN_TWIN = { name: "패러독스 쌍포", swap: { magnet: "mark", rail: "blast", drone: "swarm", mech: "hyper" },   // 12월 4일 — 2번(드론) · R(수호자) 칸이 미사일 스웜 · 하이퍼 레일 캐논(칸은 정한 해석)
  ocMul: 1.0 };   // 오버클럭 중엔 두 포가 함께 평타를 쏜다(11월 30일 사용자) — 한 발 피해 배율. 둘 다 맞으면 평타 피해 2배(정한 값)
/* 3번 · 좌표 각인 — 전력 16 · 대기 10초(누르는 순간부터) · 준비 0.18초 · 사거리 620. 가느다란 관통탄이 맞은 차례로 최대 3마리에 ×5,
   맞은 순간의 발밑 좌표를 5초 남긴다(적이 움직여도 표식은 제자리). 남은 시간 1초 아래면 표식이 느리게 깜박인다. 탄 폭은 정한 값 */
export const EN_MARK = { name: "좌표 각인", cost: 16, cd: 10, wind: 0.18, range: 620, w: 16, mul: 5.0, n: 3, life: 5, blink: 1 };
/* 4번 · 역행 포격 — 전력 28 · 대기 14초 · 준비 0.30초 · 사거리 780. 시전 순간 표식마다 경로를 정해 0.30초 예고 뒤 같은 경로로 판정한다.
   제자리(기록 지점에서 stay 50 안) — 기록 지점에 반경 70 충격 고리: 기록된 적 ×27 · 고리에 닿은 다른 적 ×22.
   움직였다 — 기록 지점에서 적 쪽으로 폭 45 전류(최대 480 · 벽에서 끊김) ×22. 유효한 표식이 없으면 조준 쪽으로 폭 45 · 길이 780 직선 ×18.
   겹치면 대상마다 가장 센 한 번만. 오버클럭 중 +40% · 동기화 연마 25 — 전류 · 직선 폭 54. 전류 길이는 적까지(+ reachPad, 정한 값) */
export const EN_BLAST = { name: "역행 포격", cost: 28, cd: 14, wind: 0.30, range: 780, still: 27.0, ring: 22.0, stay: 50, ringR: 70,
  arc: 22.0, arcLen: 480, line: 18.0, w: 45, w25: 54, sp25: 25, ocDmg: 0.4, reachPad: 30, tail: 0.45 };
/* ── 쌍포 구성 신규 스킬(12월 4일 사용자 기획) ─────────────
   2번 · 미사일 스웜 — 전력 20 · 대기 12초 · 12발 · 한 발 ×4(합계 ×48) · 탐색 650. 적을 가까운 차례로 나눠 노린다(보스뿐이면 모두 보스).
   노리던 적이 쓰러지면 미사일 자리에서 다시 찾는다. 발사 간격 · 속도 · 꺾임 · 높이는 정한 값. 둘레에 적이 없으면 쓰지 않는다(정한 해석) */
export const EN_SWARM = { name: "미사일 스웜", cost: 20, cd: 12, n: 12, mul: 4.0, seek: 650,
  gap: 0.03, spread: 1.3, v0: 420, vmax: 1150, acc: 1800, turn0: 5, turn1: 14, fan: 0.18, life: 3, hitR: 22, z0: 86, zHit: 26, pod: 1.1 };
/* R · 하이퍼 레일 캐논 — 전력 40 · 대기 30초 · 충전 0.8초 · 5초 동안 0.1초마다 ×1.5(최대 50번) · 사거리 850 · 폭 90 · 맞을 때마다 경직 0.1초.
   쏘는 동안 제자리 · 마우스 쪽으로 돈다(초당 turn 라디안, 정한 값) · 관통. 보스는 경직을 받지 않는다 · 사람은 한 번만 경직(연속 경직 없음).
   다시 누르면 멈춘다. 오버클럭 중 피해 +40%(직선 레일포와 같은 정한 해석). fold 접히는 시간(연출 5.8~6.2초) */
export const EN_HYPER = { name: "하이퍼 레일 캐논", cost: 40, cd: 30, charge: 0.8, dur: 5, gap: 0.1, hits: 50, mul: 1.5, len: 850, w: 90, stun: 0.1, stunPad: 0.03,
  turn: 7, ocDmg: 0.4, fold: 0.4, open: 0.3 };
// 접는 동안(fold) 광선이 사라질 때까지 gap 마다 더 치는 수 — 0.1 · 0.2 · 0.3초(12월 4일 사용자 "사라지기 전까지 데미지")
export const EN_HYPER_FOLD_HITS = Math.round(EN_HYPER.fold / EN_HYPER.gap) - 1;
export const EN_SKILLS = { turret: EN_TURRET, drone: EN_DRONE, magnet: EN_MAGNET, rail: EN_RAIL, mech: EN_MECH, oc: EN_OC, orbit: EN_ORBIT, mark: EN_MARK, blast: EN_BLAST, swarm: EN_SWARM, hyper: EN_HYPER };
export const EN_KEY_SKILLS = { ...EN_SKILLS, form: { name: "쌍포 구성 바꾸기", short: "쌍포 구성 켜기 · 끄기" } };   // 키 설정 창 이름
// 설치물 종류 번호(스냅샷 · 그림) — 뒤에만 더한다
export const EN_UNIT = { turret: 0, drone: 1, mech: 2 };
