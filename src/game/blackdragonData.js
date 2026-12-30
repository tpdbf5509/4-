/* ── 히든 직업 BLACK DRAGON 014(흑룡 — 흑룡도) — 수치는 모두 여기 한 곳(12월 30일 사용자 전투 기획 v2.0) ─────────────
   규칙은 blackdragonJob.js, 그림은 blackdragonArt.js, 시트 규격은 blackdragonPxData.js. 12월 31일 실제 게임(BLACKDRAGON.live) — 저장 bag.hj · 스냅샷 영웅 줄 82 · 유일 규칙 · 관리자 /흑룡. 획득 루트는 없다(사용자 「나만 얻을 수 있게 명령어로」).
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 기획서에 없어 정한 값은 docs/규칙/히든-014-흑룡.md.
   피해는 기획서의 상대 피해량 그대로: 기본 발도 첫 타 = 100 = P(100). at 은 처음 누른 뒤 판정 시각(초), next 는 다음 행동이 되는 때.
   next 뒤의 타격은 이미 나간 것이라 끝까지 들어간다. 한 명 총합 · 시각은 tools/blackdragon.test.mjs 가 지킨다. r · len · w · reach 는 게임 거리. */

import { CK_JOB, ckLvDmg, ckTrDmg } from "./checkmaterData.js";

export const BLACKDRAGON_NAME = "BLACK DRAGON 014";
export const BLACKDRAGON_TITLE = "흑룡";
export const BLACKDRAGON_ID = "blackdragon";
export const BLACKDRAGON = { live: true };   // false 면 격자 연습장 맵에서만

export const BD_BASE_MUL = 2.0;               // 100 = 기준 피해 × 이 값. 직업 전체의 세기는 이 숫자 하나로 바꾼다(다른 히든 직업과 잰 값은 규칙 문서)

/* ── 직업 레벨 · 연마 셋(12월 31일) — 상한 · 경험치 · 효과 크기는 CHECKMATER 012(CK_JOB)와 같다. 정한 값(사용자 확인 전)
   직업 레벨 1마다 모든 피해 +0.1%(200 에 +20%) · 연마 1마다 그 갈래 피해 +0.6%(50 에 +30%) ── */
export const BD_JOB = CK_JOB;
export const BD_COLORS = { gold: "#e0b4ac", bar: "#a8484a" };
// 갈래 — 발도(짧은 대기의 첫 줄) · 흑룡(용을 부르는 가운데 줄) · 오의(긴 대기의 큰 기술). 평타는 발도, 역린개방의 추가 공격은 그 기술의 갈래를 따른다
export const BD_TRAIN_NAMES = ["발도 연마", "흑룡 연마", "오의 연마"];
export const BD_TRAIN_OF = { tap: 0, draw: 0, cross: 0, fang: 0, flurry: 0, thunder: 0, spin: 1, scales: 1, coil: 1, fall: 1, twin: 1, nine: 2, domain: 2, heaven: 2, end: 2, sever: 2, awake: 2 };
export const bdDmgMul = (J, k) => (1 + ckLvDmg(J)) * (1 + ckTrDmg(J, BD_TRAIN_OF[k]));
export const bdP = (n) => (n / 100) * BD_BASE_MUL;

/* ── 3장 역린 — 현재 체력 비율. [이 비율 이하, 피해 보너스, 평타 속도 보너스]. 지금 구간 하나만 쓴다 ── */
export const BD_SCALE = [[1, 0, 0], [0.7, 0.1, 0.08], [0.4, 0.2, 0.15], [0.2, 0.3, 0.2]];
export const bdTier = (ratio) => BD_SCALE.findLastIndex((q) => ratio <= q[0] + 1e-9);
/* 역린개방 — 체력 at 이하가 되면 기회를 저장한다. 끝난 뒤 cd 초가 지나야 다시 체력을 본다 */
export const BD_AWAKE = { name: "역린개방", at: 0.4, life: 15, cd: 75, next: 0.4, extra: 0.15 };   // extra — 기술마다 한 번, 기본 총피해의 몫

/* ── 기본 공격 — 짧은 발도 → 되베기 → 검집으로 밀며 다시 발도. gap 다음 타까지(초) ── */
export const BD_BASIC = { name: "기본 발도", range: 135, half: 1.2, keep: 1.2,
  hits: [{ at: 0.07, gap: 0.3, mul: bdP(100) }, { at: 0.07, gap: 0.3, mul: bdP(100) }, { at: 0.12, gap: 0.42, mul: bdP(140), kb: 14 }] };

export const BD_BUFFER = 0.15;                // 미리 누른 다음 기술을 받아 두는 시간(초)

/* ── 4장 주력기 14종 — total 은 기획서의 총피해, awk 는 각성 추가 공격(tail 꼬리 · claw 용의 손 · jaw 턱) ── */
export const BD_DRAW = { name: "흑룡발도", cd: 3, next: 0.36, total: 980, awk: "tail", len: 210, past: 75, w: 100, dash: 0.07, cut: { at: 0.08, mul: bdP(637) }, jaw: { at: 0.46, r: 115, mul: bdP(343) } };
export const BD_CROSS = { name: "역린참", cd: 4, next: 0.44, total: 1240, awk: "claw", r: 165, half: 1.25, a: { at: 0.1, mul: bdP(644.8) }, b: { at: 0.5, mul: bdP(595.2) }, parry: { win: 0.2, at: 0.14, r: 130, mul: bdP(250) } };
export const BD_FANG = { name: "용아관통", cd: 4, next: 0.46, total: 1300, awk: "tail", len: 230, w: 85, step: 70, a: { at: 0.09, mul: bdP(715) }, turn: 0.34, side: 80, b: { at: 0.5, r: 125, mul: bdP(585) } };
export const BD_FLURRY = { name: "흑룡난무", cd: 6, next: 0.78, total: 2100, awk: "claw", reach: 170, r: 130, ring: 78, a: { at: 0.07, mul: bdP(735) }, n: 15, gap: 0.042, mul: bdP(42), swaps: 4, last: { at: 0.86, r: 135, mul: bdP(735) }, cutIn: 0.1 };
export const BD_SPIN = { name: "회천룡섬", cd: 5, next: 0.62, total: 1660, awk: "jaw", r: 160, a: { at: 0.11, mul: bdP(664) }, b: { at: 0.36, mul: bdP(332), air: 0.35 }, land: { at: 0.7, step: 70, r: 165, mul: bdP(664) } };
export const BD_SCALES = { name: "용린쇄격", cd: 6, next: 0.68, total: 1960, awk: "claw", r: 185, half: 1.35, a: { at: 0.12, mul: bdP(882) }, b: { at: 0.42, ahead: 80, r: 110, mul: bdP(490) }, c: { at: 0.76, core: 75, r: 215, half: 1.1, mul: bdP(588) } };
export const BD_THUNDER = { name: "묵뢰일섬", cd: 5, next: 0.49, total: 1620, awk: "tail", len: 270, past: 90, w: 100, a: { at: 0.07, mul: bdP(810) }, back: { win: 0.4, at: 0.09, rest: 0.2, mul: bdP(810) }, boom: { at: 0.78, r: 140, mul: bdP(810) } };
export const BD_COIL = { name: "흑룡교살", cd: 7, next: 0.82, total: 2280, awk: "jaw", reach: 190, r: 140, ring: 95, a: { at: 0.1, mul: bdP(912) }, b: { at: 0.4, mul: bdP(456) }, c: { at: 0.66, mul: bdP(342) }, d: { at: 0.93, len: 260, w: 120, mul: bdP(570) } };
export const BD_FALL = { name: "천룡낙검", cd: 6, next: 0.76, total: 2040, awk: "tail", reach: 200, r: 125, hop: 110, a: { at: 0.1, mul: bdP(816), air: 0.4 }, b: { at: 0.36, mul: bdP(306) }, c: { at: 0.6, mul: bdP(510) }, d: { at: 0.84, r: 140, mul: bdP(408) } };
export const BD_TWIN = { name: "쌍룡멸참", cd: 7, next: 0.72, total: 2380, awk: "claw", r: 170, half: 1.3, near: 120, far: 0.6, a: { at: 0.09, mul: bdP(1071) }, b: { at: 0.44, len: 230, w: 150, mul: bdP(595) }, c: { at: 0.8, ahead: 85, r: 135, mul: bdP(714) } };
export const BD_NINE = { name: "구룡연섬", cd: 9, next: 1.07, total: 3100, awk: "tail", reach: 200, r: 145, ring: 120, a: { at: 0.08, mul: bdP(930) }, n: 8, from: 0.2, gap: 0.11, mul: bdP(135.625), shift: 100, last: { at: 1.19, r: 185, mul: bdP(1085) } };
export const BD_DOMAIN = { name: "흑룡검역", cd: 10, next: 1.04, total: 3400, awk: "jaw", r: 215, a: { at: 0.12, mul: bdP(1020) }, b: { at: 0.4, mul: bdP(510) }, b2: { at: 0.48, mul: bdP(510) }, c: { at: 0.7, mul: bdP(255) }, c2: { at: 0.78, mul: bdP(255) }, d: { at: 1.3, mul: bdP(850) } };
export const BD_HEAVEN = { name: "참천멸룡", cd: 12, next: 0.92, total: 4200, awk: "jaw", full: 0.8, tap: 0.12, quick: 0.85, len: 340, w: [90, 170], a: { at: 0.15, mul: bdP(2310) }, b: { at: 1.12, mul: bdP(1890) } };   // quick — 바로 뽑았을 때의 몫 · tap — 이보다 짧게 누르면 즉발 · 다 모아도 뗄 때까지 쥐고 있는다(12월 31일 사용자)
export const BD_END = { name: "종언·흑룡귀천", cd: 18, next: 1.55, total: 6400, awk: "jaw", reach: 240, r: 175, past: 105, hop: 240, a: { at: 0.11, mul: bdP(1920) }, b: { at: 0.36, mul: bdP(640) }, c: { at: 0.62, mul: bdP(640), air: 0.6 }, d: { at: 1.8, r: 230, mul: bdP(3200) } };
/* ── 5장 무기 주력기 — win 안에 다시 누르면 한 명에게 집중, 아니면 부채꼴 ── */
export const BD_SEVER = { name: "천하무쌍·절룡", cd: 14, next: 0.95, total: 4900, awk: "jaw", len: 330, half: 0.75, step: 35, win: 0.8, a: { at: 0.1, mul: bdP(1960) }, b: { at: 1.08, focus: bdP(2940), wide: bdP(2040) } };

export const BD_SKILLS = { draw: BD_DRAW, cross: BD_CROSS, fang: BD_FANG, flurry: BD_FLURRY, spin: BD_SPIN, scales: BD_SCALES, thunder: BD_THUNDER, coil: BD_COIL,
  fall: BD_FALL, twin: BD_TWIN, nine: BD_NINE, domain: BD_DOMAIN, heaven: BD_HEAVEN, end: BD_END, sever: BD_SEVER, awake: BD_AWAKE };

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다. 1 · 2 · 3 · 4 · R · F · Shift · V · B · H · N · J · K · G · X, 역린개방은 Z(정한 값) */
export const BD_SLOTS = [
  { s: "draw", act: "use1" }, { s: "cross", act: "use2" }, { s: "fang", act: "bSmash" }, { s: "flurry", act: "bSword" }, { s: "spin", act: "use5" }, { s: "scales", act: "bShot" },
  { s: "thunder", act: "skill" }, { s: "coil", act: "healMode" }, { s: "fall", act: "bVeil" }, { s: "twin", act: "bWave" }, { s: "nine", act: "bConv" }, { s: "domain", act: "bHook" },
  { s: "heaven", act: "bPierce" }, { s: "end", act: "advUlt" }, { s: "sever", act: "wskill" }, { s: "awake", act: "adv" },
];
export const BD_RANGE = BD_BASIC.range;

/* 뽑은 흑룡도(12월 31일 사용자 「칼이 너무 빨리 사라지는거 같아」) — out 마지막 칼 뒤 뽑아 든 채로 있는 시간(예전 0.24초) · put 그 끝에 검집에 넣는 동작 · cut 한 번 휘두르는 시간 · hold 벤 끝에서 멈춘 시간. 초, 정한 값 */
export const BD_SWORD = { out: 2, put: 0.4, cut: 0.16, hold: 0.32 };
