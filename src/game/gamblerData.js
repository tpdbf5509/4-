/* ── 히든 직업 Gambler 002(도박꾼) — 수치는 모두 여기 한 곳(11월 16일, 사용자 기획 「히든직업 002~006 통합기획안」) ─────────────
   규칙은 gamblerJob.js(방장 · 전용 서버 판정 꼴), 그림은 gamblerArt.js, 시트 규격은 gamblerPxData.js.
   11월 16일 사용자 결정 — 격자 연습장(?sandbox)에서 확인한 뒤 실제 게임에 넣었다("이제 실제 게임에 적용해줘, 그리고 명령어도 같이").
   저장 bag.hj · 스냅샷 영웅 줄 57 · 해금 경로(gamblerUnlock.js, 진행은 bag.gu) · 관리자 명령어 /도박꾼(adminCmd.js).
   "정한 값"이라 적은 것은 기획안에 없어 정한 값이다(보고 대상). 그 밖은 기획안 값 그대로. */

import { pz, pzA } from "./plazaLayout.js";   // 광장 새 배치(11월 28일) — 테스트 서버 먼저
import { HIDDEN_RANGE } from "./hiddenFamilyData.js";   // 히든 계열 전용 사거리(11월 20일)
export const GAMBLER_NAME = "Gambler 002";
export const GAMBLER_TITLE = "도박꾼";
export const GAMBLER_ID = "gambler";

// 팔레트(기획안) — 기본 #D8AD4F · 보조 #F6E5AA · 최고 연마 강조 #7C396D. 톤다운 금색, 흰색은 가장 밝은 가운데에만
export const GAMBLER_COLORS = { deep: "#5C4420", base: "#D8AD4F", bright: "#F6E5AA", rim: "#FFF6D8", accent: "#7C396D", frost: "#CFE3EE", shadow: "#241A0C", text: "#F2DFA6" };
// 연마 합계 색 — 75 코인 테두리 청백색 · 130 칩에 어두운 자주색 무늬(그림은 gamblerArt.js TINT)
export const GAMBLER_TINT = [{ from: 130, id: "plum" }, { from: 75, id: "frost" }, { from: 0, id: "gold" }];

export const GAMBLER = {
  live: true,                 // 실제 게임 연결(11월 16일 사용자 결정) — false 로 되돌리면 저장 값은 남긴 채 해금 경로 · 명령어 · 직업 판정이 모두 꺼진다(연습장은 그대로)
  maxLv: 200,                 // 직업 레벨 최대
  chips: 7,                   // 베팅 칩 최대 — 7개면 풀 베팅
  // 직업 레벨 경험치(공통 제안) — 다음 레벨까지 10 + 지금 레벨. 일반 몹 1 · 사냥터 보스 10 · 토벌 · 월드보스 20 · 1분 120 까지
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  // 연마 셋 — 0 금화 · 1 방어 · 2 행운. 각 0~50 · 다음 레벨까지 100 + 20 × L · 유효한 시전 한 번에 +10(허수아비는 주지 않는다)
  train: { max: 50, base: 100, per: 20, cast: 10 },
  tint: { frost: 75, plum: 130 },
  contract: 150,              // 연마 합계 150 — 황금 계약
  // 직업 레벨 해금(공통 구간) — 기본 1 · 칩 장막 5 · 운명의 눈 15 · 코인 폭우 30 · 더블 다운 55 · 황금 테이블 100 · 하우스 엣지 150 · 777 종결식 200
  unlock: { chip: 1, veil: 5, dice: 15, rain: 30, dd: 55, table: 100, edge: 150, jack: 200, dopa: 1 },   // 도파민 — 직업 레벨 1(11월 27일 정한 값)
  lift: 34,                   // 손 높이(그림 · 탄 시작점) — 다른 원거리 스킬과 같다
};
export const GM_TRAIN_NAMES = ["금화 연마", "방어 연마", "행운 연마"];

/* 베팅 칩 · 풀 베팅 — 칩 7개면 다음 공격 스킬의 첫 유효 적중에 자동으로 쓰인다. 금빛 추가 코인 7발 · 한 발 ×2.0(합 ×14).
   추가 코인은 원래 공격의 시전 객체를 함께 쓴다(결투 시전별 상한 공유) · 칩을 다시 얻지 않는다.
   황금 계약(연마 합계 150) — 합 ×28(한 발 ×4.0) */
export const GM_BET = { coins: 7, mul: 2.0, mulContract: 4.0, gap: 0.06, fly: 0.22 };   // gap · fly — 코인 사이 간격 · 날아가는 시간(정한 값)
// 불운 보정 — 실패(운명의 눈 1~2 · 777 낮은 결과)가 need 번 이어지면 다음 결과를 최고로. 행운 연마 50 이면 2번
export const GM_LUCK = { need: 3, need50: 2, sp50: 50 };

/* 기본 공격 — 황금 칩. 공격 간격 0.5초 · 사거리 480 · 탄 지름 26 · ×2.0 · 적중하면 칩 +1(공격 한 번에 한 번).
   0.08초 뒤 손에서 떠난다(기획안 타임라인). 탄속은 정한 값 */
export const GM_CHIP = { name: "황금 칩", gap: 0.5, range: HIDDEN_RANGE.gambler, dia: 26, mul: 2.0, gain: 1, wind: 0.08, v: 1100 };

// 12월 17일 — 도박꾼 스킬 대기 15% 감소. 행운 연마에도 적용하고 평타 간격은 제외한다.
const GM_CD_RATE = 0.85;
const gmCd = (seconds) => Math.round(seconds * GM_CD_RATE * 100) / 100;

/* 칩 장막(직업 레벨 5) — 내 둘레 300 안의 아군. 나는 최대 체력 18% · 아군 12% 보호막 · 7초.
   방어 연마 25 — 지속 +2초 · 50 — 18% → 26% · 12% → 17%. 내 장막이 실제 피해를 막으면 칩 +1(0.8초에 한 번 — 지속 피해 틱마다 세지 않는다).
   다시 쓰면 더하지 않고 큰 쪽으로 바꾼다(정한 해석 — "보호막 상한을 넘지 않게"). 아군은 이 게임의 기존 보호막 칸(더 크면 그대로)을 쓴다 */
export const GM_VEIL = { name: "칩 장막", cd: gmCd(16), r: 300, self: 0.18, ally: 0.12, dur: 7, sp25: 25, durAdd: 2, sp50: 50, self50: 0.26, ally50: 0.17,
  chipGap: 0.8, hint: 0.25 };   // hint — 유지 연출을 다시 보내는 간격(초)

/* 운명의 눈(직업 레벨 15) — 사거리 580 · 폭발 반경 100.
   주사위 눈 1~6 을 1/6 씩 뽑아 ×5 · 7 · 10 · 13 · 16 · 24. 0.20초에 눈이 멈추고 0.28초에 한 번 판정. 확률은 판정 쪽(서버)만 정한다 */
export const GM_DICE = { name: "운명의 눈", cd: gmCd(8), cd25: gmCd(6), sp25: 25, reach: 580, r: 100, muls: [5, 7, 10, 13, 16, 24], stop: 0.2, hit: 0.28, fail: 2, near: 260 };   // fail — 이 눈 이하면 실패 · near 겨눌 것이 없을 때 보는 쪽 거리(정한 값)

/* 코인 폭우(직업 레벨 30) — 550 안의 한 점 · 반경 160. 0.15초에 첫 코인, 0.12초 간격 8번 ×2.5(합 ×20).
   금화 연마 25 — 10번 · 50 — 12번(한 번 피해는 그대로) */
export const GM_RAIN = { name: "코인 폭우", cd: gmCd(12), reach: 550, r: 160, n: 8, n25: 10, n50: 12, sp25: 25, sp50: 50, mul: 2.5, first: 0.15, gap: 0.12, tail: 0.4, near: 260 };

/* 더블 다운(직업 레벨 55) — 칩 3개. 직전 직접 공격 스킬(운명의 눈 · 코인 폭우)의 70% 를 그 자리에서 다시 낸다.
   0.18초에 대상마다 한 번. 궁극기 · 보호막 · 장판은 다시 내지 않는다. 다시 낸 공격은 칩 · 풀 베팅 · 더블 다운을 다시 일으키지 않는다 */
export const GM_DD = { name: "더블 다운", cd: gmCd(20), cost: 3, k: 0.7, at: 0.18 };

/* 황금 테이블(직업 레벨 100) — 내 자리 반경 280 · 8초. 1초마다 ×3.0(8번) · 끝날 때 ×16.0 · 합 ×40.
   장판은 화면 · 판정 모두 처음 놓은 자리에 고정. 쓰러지거나 맵을 옮기면 걷는다 */
export const GM_TABLE = { name: "황금 테이블", cd: gmCd(35), r: 280, dur: 8, open: 0.4, tick: 1, mul: 3.0, endMul: 16.0 };

/* 하우스 엣지(직업 레벨 150) — 대기는 누르는 순간부터 · 12초. 코인 공격 피해 +60% · 칩을 얻을 때마다 +1 더.
   코인 공격(정한 해석) — 황금 칩 · 풀 베팅 추가 코인 · 코인 폭우 · 황금 테이블의 칩 충돌(1초마다) · 777 종결식의 코인 7번.
   운명의 눈 · 테이블 끝 폭발 · 777 마지막 폭발은 코인 공격이 아니다 */
export const GM_EDGE = { name: "하우스 엣지", cd: gmCd(55), dur: 12, dmg: 0.6, chip: 1, hint: 0.3 };

/* 777 종결식(직업 레벨 200) — 650 안의 한 점 · 반경 300. 궁극기(sid "ult").
   0.5초부터 코인 7번 ×10(1.2초까지) → 1.2초 결과 → 1.4초 마지막 폭발 ×60(50%) · ×100(35%) · ×170(15%). 합 ×130 · 170 · 240.
   황금 계약 — 최고 결과면 마지막 폭발 앞(1.3초)에 ×25 충격파. 모든 타격이 시전 하나를 함께 쓴다 */
export const GM_JACK = { name: "777 종결식", cd: gmCd(95), reach: 650, r: 300, coins: 7, coinMul: 10, first: 0.5, gap: 0.1, show: 1.2, end: 1.4,
  ends: [60, 100, 170], odds: [0.5, 0.35, 0.15], names: ["아쉬운 결과", "당첨", "잭팟"], shockAt: 1.3, shockMul: 25, tail: 0.9, near: 300 };

/* 조작 — 새 키 칸을 만들지 않고 기존 행동 키를 그대로 쓴다(기획안 "기존 버튼 재사용", 키 설정 창에 히든 직업이 드러나지 않게). 게임 화면 · 연습장이 함께 쓴다.
   act 는 keys.js 행동 id — 그 사람이 바꾼 키도 그대로 따른다. 평타 키는 황금 칩 */
/* 도파민(11월 27일 사용자 기획) — 카드 한 장을 대상 하나에게 던지고 릴 셋이 결과를 정한다. 결과 · 확률 · PvE 피해는 사용자 표 그대로(합 100%).
   mul — 기본 공격(황금 칩 ×2.0) 피해의 배수(본전 250% · 적중 600%) · flat — 몹에게 그대로 들어가는 고정 피해(배율 · 치명타 없음).
   정한 값: 직업 레벨 1 · 사거리 600 · 대상 하나(쓰는 순간 포인터에 가장 가까운 적) · 불운 보정 없음 · 사람(결투 · PvP)에게 고정 피해 결과는 적중(600%)과 같게.
   lock — 릴 셋이 멈추는 초 · hit — 카드가 꽂히는 초(결과마다 연출 길이가 다르다) */
export const GM_DOPA = { name: "도파민", cd: gmCd(30), reach: 600, near: 260,
  res: [
    { id: "miss", name: "꽝", p: 20, mul: 0, reel: ["x", "x", "x"], lock: [0.3, 0.45, 0.6], hit: 0.75 },
    { id: "even", name: "본전", p: 44.28, mul: 2.5, reel: ["coin", "coin", "coin"], lock: [0.3, 0.45, 0.6], hit: 0.8 },
    { id: "hit", name: "적중", p: 20, mul: 6, reel: ["red", "red", "red"], lock: [0.3, 0.45, 0.6], hit: 0.8 },
    { id: "seven", name: "세븐", p: 10, flat: 77777777, reel: ["seven", "seven", "seven"], lock: [0.3, 0.5, 0.7], hit: 0.95 },
    { id: "can", name: "깡통 당첨", p: 0.62, flat: 10000000, reel: ["seven", "seven", "slip"], lock: [0.3, 0.5, 0.85], hit: 1.05 },
    { id: "big", name: "대박", p: 5, flat: 100000000, reel: ["crown", "crown", "crown"], lock: [0.3, 0.5, 0.7], hit: 0.95 },
    { id: "jack", name: "잭팟", p: 0.1, flat: 999999999999, reel: ["top", "top", "top"], lock: [0.3, 0.55, 0.9], hit: 1.35, hush: 0.5 },
  ],
  pvpMul: 6,     // 사람에게 고정 피해 결과 — 적중과 같은 600%(정한 해석, 결투 상한은 그대로)
};
export const GM_SLOTS = [
  { s: "veil", act: "use1" },      // 일반 스킬 칸 1(기본 1)
  { s: "dice", act: "use2" },      // 일반 스킬 칸 2(기본 2)
  { s: "rain", act: "bSmash" },    // 기본 3
  { s: "dd", act: "bSword" },      // 기본 4
  { s: "table", act: "use5" },     // 직업 스킬 칸(기본 R)
  { s: "edge", act: "adv" },       // 전직 스킬(기본 Z)
  { s: "jack", act: "skill" },     // 큰 기술(기본 Shift)
  { s: "dopa", act: "wskill" },    // 무기 스킬(기본 X) — 도박꾼은 무기를 들지 않아 비어 있던 키(11월 27일)
];
export const GM_SKILLS = { veil: GM_VEIL, dice: GM_DICE, rain: GM_RAIN, dd: GM_DD, table: GM_TABLE, edge: GM_EDGE, jack: GM_JACK, dopa: GM_DOPA };

/* ── 해금 경로 「황금 카지노의 계약」(기획안 14장) ─────────────
   기획안: 시작 단서 광장의 낡은 칩 상자 · 단서 A 상자의 낡은 황금 칩 · B 에르덴 마을의 회수되지 않은 계약서 · C 훈련장의 망가진 주사위 기계 복구.
   단서 둘이면 숨겨진 카지노 문이 열리고, 시험 셋(실드로 막기 · 칩 7개 추가 공격 · 주사위로 표적 맞히기)을 지나면 해금.
   자리 · 복구 방법 · 시험 수치는 기획안에 없어 정한 값이다(보고 대상). 진행은 bag.gu 에 따로 남는다(BLOOD-001 의 bag.bu 와 섞지 않는다). */
export const GM_CLUE = { A: 1, B: 2, C: 4 };
export const GM_CLUE_NEED = 2;   // 이만큼 모으면 칩 상자가 문이 된다
// 조사 자리 — r 안에서 말 걸기. 상자는 늘 보이고, 나머지 둘은 상자를 조사한 사람에게만 보인다
export const GM_SPOTS = [
  { id: "box", map: "plaza", ...pz("gmBox", 1720, 470), r: 80, name: "낡은 칩 상자" },             // 카지노 상점 옆
  { id: "deed", map: "dawnwood", x: 1120, y: 1420, r: 80, name: "빛바랜 계약서" },       // 에르덴 마을 여관 앞
  { id: "machine", map: "train", x: 1500, y: 1080, r: 90, name: "망가진 주사위 기계" },  // 훈련장 오른쪽 아래
];
// 주사위 기계 복구(정한 값) — 기계를 살펴본 뒤 훈련장 허수아비 셋을 한 번씩 치면 박혀 있던 주사위가 하나씩 빠진다. hitR: 허수아비 자리와 이만큼 안이면 그 허수아비
export const GM_REPAIR = { dice: 3, hitR: 70 };
/* 황금 카지노 뒷방 — 1인 시험. 빌려주는 직업 레벨 15(황금 칩 · 칩 장막 · 운명의 눈). 시험이 끝나거나 나가면 거둔다.
   veil: 1단계 예고 — gap 초마다 내 자리에 반경 r 원 · warn 초 뒤 최대 체력의 dmg 만큼(칩 장막 18% 보다 작아 다 막힌다).
   far: 3단계에 멀리 세우는 표적(운명의 눈 사거리 580 안) */
export const GM_CASINO = { id: "casino", name: "황금 카지노 뒷방", w: 1600, h: 1100, spawn: [320, 700], exit: { x: 110, y: 700, r: 56 }, plazaAt: pzA("gmBack", [1690, 540]),
  targets: [[900, 620], [1120, 800]], far: [1380, 560], lv: 15, veil: { gap: 2.5, warn: 1.6, r: 70, dmg: 0.1 } };
