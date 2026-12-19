/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 — 수치는 모두 여기 한 곳(12월 18일, 사용자 「히든 직업 010 · 011 상세 기획서 2.0」) ─────────────
   규칙은 dancerJob.js(방장 · 전용 서버 판정 꼴), 그림은 dancerArt.js, 칸은 src/DancerHud.jsx. 기획서 원문은 docs/히든직업-010-011-기획서.md.
   첫 병합은 연습장(?sandbox)에서만 켠다(DANCER.live = false). 획득 루트 · 유일 규칙 해금 · 연마 효과 · 패치노트는 아직 없다.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   시간 단위는 초(기획서 ms 표를 1000 으로 나눴다). 기획서가 「제안」으로 둔 값은 그대로 쓴다. */

export const FLAME_ID = "flameDancer";
export const FROST_ID = "frostDancer";
export const DANCER_IDS = [FLAME_ID, FROST_ID];
export const FLAME_NAME = "ENKA 010", FLAME_TITLE = "화염의 무희", FLAME_WEAPON = "홍연";
export const FROST_NAME = "SEKKA 011", FROST_TITLE = "설화의 무희", FROST_WEAPON = "월백";

export const DANCER = {
  live: false,              // 기획서 6.1 「첫 병합은 두 직업 모두 live=false」 — 연습장에서만
};

// 색 — 기획서 2 · 3장
export const FLAME_COLORS = { main: "#B81731", fire: "#FF592E", gold: "#FFD27A", text: "#ffe3cf" };
export const FROST_COLORS = { blade: "#F5FCFF", ice: "#99E0FF", crack: "#4585BB", text: "#e3f4ff" };

/* 피해 — 100% = 기준 피해 × 2.0(키츠네 KS_BASE_MUL 과 같은 자리, 기획서 8.3) */
export const DC_BASE_MUL = 2.0;
export const P = (pct) => (pct / 100) * DC_BASE_MUL;

/* 공통 — 일반 적 빙결 상한 · 재빙결 면역(기획서 5장 「첫 시험」) */
export const DC_FREEZE = { max: 0.5, immune: 3 };
export const DC_JOB = { maxLv: 200 };   // 직업 레벨 칸만 둔다(연마 · 해금은 후속 기획)

/* ══ 010 화염의 무희 — 홍연 ══ */
// 꽃 — 봉오리 1초 · 피는 중 1초 · 2초에 만개(반경 75 · 100%) · 그 뒤 10초. 13번째를 심으면 가장 오래된 꽃이 사라진다
export const FL_FLOWER = { max: 12, bud: 1, mature: 2, life: 10, wilt: 2, bloomR: 75, bloomMul: P(100),
  burnR: 110, burnMul: P(180), pillarR: 110, pillarMul: P(160), unripe: 0.5, perFoe: 4 };
// 평타 — 불씨 두 번(단일) · 부채꼴 한 번(80°). gap 다음 평타까지 · at 동작 시작 뒤 명중. 세 번째가 맞으면 첫 대상 발밑에 꽃(2초에 한 번)
export const FL_BASIC = { name: "홍연 부채춤", range: 310, reset: 1.5, seedGap: 2,
  hits: [{ mul: P(60), gap: 0.42, at: 0.15 }, { mul: P(60), gap: 0.42, at: 0.15 }, { mul: P(90), gap: 0.6, at: 0.25, arc: 80 }] };
// 화신강림 범위 보정 — 원 반경 · 직선 폭 · 부채꼴 반경(돌진 거리 · 탐색 거리는 그대로)
export const FL_EMP = 1.2;
export const FL_SKILLS = {
  flButterfly: { key: "1", name: "화접란무", cd: 6, lock: 0.35, seek: 420, n: 12, start: 0.35, gap: 0.06, speed: 660, chase: 1.0, mul: P(35) },
  flCrescent: { key: "2", name: "홍련선", cd: 5, lock: 0.65, len: 390, speed: 780, waves: [{ at: 0, w: 50, mul: P(90) }, { at: 0.22, w: 50, mul: P(90) }, { at: 0.55, w: 100, mul: P(180) }], empLastW: 140 },
  flSeed: { key: "3", name: "피안화", cd: 9, lock: 0.3, reach: 400, at: 0.2, cross: 65 },
  flWhirl: { key: "4", name: "화류연무", cd: 12, lock: 2, r: 155, first: 0.25, gap: 0.25, n: 8, mul: P(65), pull: 12, spd: 0.7 },
  flBurn: { key: "R", name: "만화소각", cd: 10, lock: 0.25, gap: 0.09, empGap: 0.045 },
  flPhoenix: { key: "Z", name: "염화봉황", cd: 18, lock: 0.8, at: 0.65, len: 580, w: 130, speed: 720, mul: P(350), boomR: 130, boomMul: P(450), seeds: 3, empSeeds: 5 },
  flStep: { key: "F", name: "낙화유수", cd: 7, lock: 0.25, len: 190, move: 0.25, boomAt: 0.55, r: 95, mul: P(180) },
  flAvatar: { key: "G", name: "화신강림", cd: 80, lock: 0.8, cast: 0.8, dur: 12, walk: 100, walkGap: 0.6, bfGap: 0.5, bfN: 2, warn: 2 },
  flWeapon: { key: "H", name: "화무십이연", cd: 35, lock: 3, seek: 430, n: 12, empN: 24, from: 0.4, span: 1.8, mul: P(55), empMul: P(27.5),
    seedAt: [2.2, 2.45, 2.7], wingAt: 3, wingR: 300, wingArc: 120, wingMul: P(440), spd: 0.5 },
};

/* ══ 011 설화의 무희 — 월백 ══ */
// 체온 0~7 — 기획서 3장 표. drain 은 매초 최대 체력 만분율(8.2), cuts 월백 참격 수, dance 백월난무 연속 참격 수, moonR 설화월백 반경, heal 받는 회복 배율
export const FR_TIERS = [
  { c: "36.5℃", mul: 1.0, drain: 0, cuts: 1, dance: 3, moonR: 240, heal: 1 },
  { c: "0℃", mul: 1.2, drain: 0, cuts: 1, dance: 3, moonR: 260, heal: 1 },
  { c: "−50℃", mul: 1.5, drain: 50, cuts: 3, dance: 4, moonR: 280, heal: 1 },
  { c: "−100℃", mul: 1.85, drain: 100, cuts: 5, dance: 5, moonR: 300, heal: 1 },
  { c: "−150℃", mul: 2.3, drain: 200, cuts: 7, dance: 6, moonR: 330, heal: 1 },
  { c: "−200℃", mul: 3.0, drain: 400, cuts: 9, dance: 7, moonR: 360, heal: 0.7 },
  { c: "−250℃", mul: 4.0, drain: 700, cuts: 12, dance: 8, moonR: 400, heal: 0.4 },
  { c: "−273.15℃", mul: 6.0, drain: 1200, cuts: 24, dance: 10, moonR: 450, heal: 0 },
];
// 전환 — 바꾼 뒤 1초 동안 다른 온도를 고를 수 없다. 36.5℃ 에서만 2초 동안 치지도 맞지도 않으면 초당 최대 체력 2% 회복(기획서 3장 「비교할 문제」 안)
export const FR_SWITCH = 1;
export const FR_REGEN = { wait: 2, per: 0.02 };
// 온도 단계 문턱 — 기술 연출 · 효과가 바뀌는 단계(0 36.5 · 1 0 · 2 −50 · 3 −100 · 4 −150 · 5 −200 · 6 −250 · 7 절대영도)
export const FR_AT = { crystal: 5, bloomBig: 4, mirrorAll: 5, rainIn: 6, bindZ: 4, slowF: 3, frostPath: 1, freezeH: 4, crackH: 5, boomH: 6 };
// 평타 — 전방 100° · 100° · 둘레 360° 세 번(범위 150)
export const FR_BASIC = { name: "월백 검무", range: 150, reset: 1.5,
  // 12월 19일 사용자 「칼 휘두르는 속도가 느려」 — 간격 0.35 · 0.35 · 0.55 → 0.22 · 0.22 · 0.36(세 번 한 바퀴 1.25 → 0.80초, 약 1.56배). 명중 시점 at 도 같은 비율
  hits: [{ mul: P(65), gap: 0.22, at: 0.08, arc: 100 }, { mul: P(65), gap: 0.22, at: 0.08, arc: 100 }, { mul: P(100), gap: 0.36, at: 0.15, arc: 360 }] };
export const FR_SKILLS = {
  frWave: { key: "1", name: "설화참", cd: 5, lock: 0.35, at: 0.18, len: 380, w: 60, empW: 90, speed: 760, mul: P(240), split: [P(160), P(80)], crystalAt: 0.25, crystalR: 45 },
  frDance: { key: "2", name: "백월난무", cd: 8, lock: 1.2, span: 1.0, r: 145, mul: P(300), moonAt: 1.2, moonR: 145, empMoonR: 190, moonMul: P(150) },
  frBloom: { key: "3", name: "빙화개화", cd: 12, lock: 0.85, warn: 0.35, at: 0.75, r: 185, bigR: 220, empAdd: 30, bothR: 250, mul: P(320), freeze: 1 },
  frMirror: { key: "4", name: "서리거울", cd: 14, win: 0.65, empWin: 0.9, arc: 120, back: 0.1, mul: P(380) },
  frRain: { key: "R", name: "천설검림", cd: 18, lock: 0.6, reach: 420, r: 165, empR: 200, first: 0.6, span: 1.4, n: 12, swordR: 55, inner: 40, outer: 0.75, coldOuter: 0.5,
    mul: P(60), perFoe: 6, boomAt: 2.4, boomMul: P(200) },
  frExecute: { key: "Z", name: "동결장송", cd: 20, lock: 1.1, reach: 260, empReach: 340, dash: 0.25, front: 40, slashMul: P(120), bindAt: 0.6, bind: 0.5, shatterAt: 1.1, shatterMul: P(560) },
  frStep: { key: "F", name: "설영보", cd: 7, lock: 0.22, len: 210, empLen: 260, w: 65, hitAt: 0.37, mul: P(160), slow: [1, 0.25], trail: 0.6 },
  frMoon: { key: "G", name: "설화월백", cd: 80, lock: 0.8, cast: 0.8, mul: P(360), dur: 10 },
  frWeapon: { key: "H", name: "일섬설야", cd: 35, lock: 2, dashFrom: 0.45, dashTo: 0.65, len: 440, w: 100, empW: 150, at: 2, mul: P(600), shatterMul: P(300), freeze: 0.6 },
};

/* 조작 — 기존 행동 키를 빌린다. 1 · 2 · 3 · 4 · R · Z · F · G 직업 기술, H 전용 무기(X 무기 스킬도 같은 칸 · 같은 대기) */
const ACTS = ["use1", "use2", "bSmash", "bSword", "use5", "adv", "bShot", "advUlt", "bWave"];
export const FL_SLOTS = Object.keys(FL_SKILLS).map((s, i) => ({ s, act: ACTS[i] }));
export const FR_SLOTS = Object.keys(FR_SKILLS).map((s, i) => ({ s, act: ACTS[i] }));
export const DC_WEAPON_ACT2 = "wskill";
// 체온 키 — 숫자판 1~8 이 먼저(011 일 때만 기존 숫자판 스킬 · 물약을 멈춘다). 숫자판이 없으면 J K L U Y O N B 차례(기존 행동 칸을 빌린다)
export const FR_TEMP_CODES = ["Numpad1", "Numpad2", "Numpad3", "Numpad4", "Numpad5", "Numpad6", "Numpad7", "Numpad8"];
export const FR_TEMP_ACTS = ["bHook", "bPierce", "bSea", "bLegion", "bOrigin", "bAwake", "bConv", "bVeil"];

// 평타 사거리(히든 계열 표 hiddenFamilyData.js)
export const FL_RANGE = FL_BASIC.range;
export const FR_RANGE = FR_BASIC.range;
