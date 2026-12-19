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
// 체온 0~7 — 기획서 3장 표. drain 은 매초 최대 체력 만분율(8.2), cuts 월백 참격 수, heal 받는 회복 배율
export const FR_TIERS = [
  { c: "36.5℃", mul: 1.0, drain: 0, cuts: 1, heal: 1 },
  { c: "0℃", mul: 1.2, drain: 0, cuts: 1, heal: 1 },
  { c: "−50℃", mul: 1.5, drain: 50, cuts: 3, heal: 1 },
  { c: "−100℃", mul: 1.85, drain: 100, cuts: 5, heal: 1 },
  { c: "−150℃", mul: 2.3, drain: 200, cuts: 7, heal: 1 },
  { c: "−200℃", mul: 3.0, drain: 400, cuts: 9, heal: 0.7 },
  { c: "−250℃", mul: 4.0, drain: 700, cuts: 12, heal: 0.4 },
  { c: "−273.15℃", mul: 6.0, drain: 1200, cuts: 24, heal: 0 },
];
export const FR_AZ = 7;   // 절대영도 단계 — 이 온도로 시전한 기술은 「절대영도 강화」 꼴(12월 19일 사용자 설계안 「SEKKA 011 — 설화」)
// 전환 — 바꾼 뒤 1초 동안 다른 온도를 고를 수 없다. 36.5℃ 에서만 2초 동안 치지도 맞지도 않으면 초당 최대 체력 2% 회복(기획서 3장 「비교할 문제」 안)
export const FR_SWITCH = 1;
export const FR_REGEN = { wait: 2, per: 0.02 };
// 온도 단계 문턱 — 일섬설야 연출 · 효과가 바뀌는 단계(0 36.5 · 1 0 · 2 −50 · 3 −100 · 4 −150 · 5 −200 · 6 −250 · 7 절대영도)
export const FR_AT = { frostPath: 1, freezeH: 4, crackH: 5, boomH: 6 };
// 평타 — 전방 100° · 100° · 둘레 360° 세 번(범위 150)
export const FR_BASIC = { name: "월백 검무", range: 150, reset: 1.5,
  // 12월 19일 사용자 「칼 휘두르는 속도가 느려」 — 간격 0.35 · 0.35 · 0.55 → 0.22 · 0.22 · 0.36(세 번 한 바퀴 1.25 → 0.80초, 약 1.56배). 명중 시점 at 도 같은 비율
  hits: [{ mul: P(65), gap: 0.22, at: 0.08, arc: 100 }, { mul: P(65), gap: 0.22, at: 0.08, arc: 100 }, { mul: P(100), gap: 0.36, at: 0.15, arc: 360 }] };

/* 설화잔재(雪花殘滓) — 기술이 전장에 남기는 얼음꽃 · 꽃잎. 30개 · 15초. 차가울수록 한 번에 더 남긴다(gain 은 온도 단계별 배수).
   낙화귀원(H)이 거둬 체력을 되돌리고, 만화동천(G) 종화가 피해에 더한다 */
export const FR_REM = { max: 30, life: 15, gain: [1, 1, 1, 2, 2, 2, 3, 3] };

/* 12월 19일 사용자 「스킬이 밋밋하다 — 전부 메인 스킬급으로」 + 설계안 「SEKKA 011 — 설화」로 전면 개편.
   쿨타임은 설계안 초안 그대로. 피해 % · 범위 · 시간은 설계안에 숫자가 없어 정한 값(온도 배율을 곱하기 전). re 는 다시 누르기 창(초) */
export const FR_SKILLS = {
  // 1 빙화백참 — 꽃잎 칼날이 적을 돌며 벤 뒤 박힌다. 다시 누르면 박힌 꽃잎이 한꺼번에 깨진다(창이 끝나도 저절로 깨진다).
  //   포인터 가까이 적이 있으면 그 하나에 모으고, 없으면 가까운 넷에 나눈다. 절대영도 — 12장 · 대상마다 백매화가 접히며 둘레를 간다
  frPetal: { key: "1", name: "빙화백참", cd: 6, lock: 0.3, seek: 420, focus: 140, spread: 4, n: 8, azN: 12, start: 0.15, gap: 0.03, speed: 720,
    hits: 3, hitGap: 0.16, mul: P(12), re: 5, shatterMul: P(20), azR: 130, azMul: P(150) },
  // 2 백화유영 — 둘레에 얼음 백매화 7송이. 다시 누를 때마다 포인터에 가까운(없으면 다음) 꽃으로 순간이동하며 길 위의 적을 벤다.
  //   지나간 꽃은 깨지며 둘레를 얼린다. 마지막 이동 뒤(또는 창이 끝나면) 지나온 길마다 참격이 다시 인다. 절대영도 — 12송이 · 이동마다 얼음 분신이 한 번 더
  frBlink: { key: "2", name: "백화유영", cd: 12, lock: 0.3, n: 7, azN: 12, r: 230, re: 6, move: 0.15, inv: 0.25, w: 80, mul: P(80),
    iceR: 85, iceMul: P(40), freeze: 0.5, echoGap: 0.12, echoMul: P(60), cloneAt: 0.35, cloneMul: P(80) },
  // 3 천년설목 — 얼음 매화나무(8초). 뿌리가 가까운 적 셋을 뚫고, 가지에서 떨어지는 꽃이 둘레를 친다. 다시 누르면 무너지며 크게 깨진다(끝까지 두면 절반).
  //   절대영도 — 둘레에 작은 나무 셋이 함께 자라 설화림
  frTree: { key: "3", name: "천년설목", cd: 22, lock: 0.6, reach: 320, life: 8, rootGap: 0.8, rootR: 320, rootN: 3, rootMul: P(60),
    fallGap: 0.45, fallR: 200, fallHit: 65, fallMul: P(35), collapseR: 260, collapseMul: P(300), endMul: 0.5,
    azN: 3, azD: 210, azRootMul: P(40), azCollapseR: 150, azCollapseMul: P(150) },
  // 4 빙련옥 — 얼음 연꽃이 둘레 적을 끌어당긴 뒤 닫혀 가두고(일반 적 묶음), 안에서 꽃잎이 자라 찌른다. 마지막에 다시 피며 깨진다.
  //   보스는 묶지 않고 찌르기만. 절대영도 — 안에서 또 한 송이가 피어 한 번 더 깨진다
  frLotus: { key: "4", name: "빙련옥", cd: 16, lock: 0.5, reach: 400, pullR: 240, pull: 14, close: 0.6, r: 150, boomR: 220, bind: 1.8,
    tickGap: 0.3, ticks: 5, tickMul: P(40), boomAt: 2.4, boomMul: P(260), azAt: 2.9, azMul: P(220) },
  // R 설화신녀 — 등 뒤에 얼음 신녀(12초). 내 평타 · 기술을 따라 넓게 베고 벤 자리에 얼음꽃, 다음 베기 때 그 꽃이 터진다.
  //   다시 누르면 신녀가 검을 꽂아 앞으로 꽃을 연달아 피우고 사라진다. 절대영도 — 신녀가 따로 가까운 적도 벤다
  frGoddess: { key: "R", name: "설화신녀", cd: 35, lock: 0.6, dur: 12, r: 260, arc: 150, basicMul: P(45), skillMul: P(80),
    flowerMax: 6, flowerR: 90, flowerMul: P(70), plantN: 5, plantGap: 0.15, plantStep: 95, plantR: 95, plantMul: P(150), azGap: 0.8, azSeek: 320, azMul: P(70) },
  // Z 월하빙화 — 뛰어올라 하늘의 큰 얼음꽃을 네 번 벤다. 잘린 꽃잎 칼날 8개가 떨어지고, 꽃 한가운데와 함께 내리찍은 자리에서 다시 꽃이 솟는다.
  //   공중에 있는 동안은 맞지 않는다. 절대영도 — 하늘의 꽃이 세 송이, 차례로 떨어진다
  frMoonfall: { key: "Z", name: "월하빙화", cd: 24, lock: 2.0, azLock: 2.3, reach: 360, rise: 0.4, blades: 8, bladeFrom: 0.55, bladeGap: 0.1, bladeSpread: 200,
    bladeR: 70, bladeMul: P(70), land: 1.45, landR: 170, landMul: P(380), riseAt: 1.7, riseR: 210, riseMul: P(150), freeze: 0.5,
    azAt: [1.85, 2.15], azSide: 180, azR: 160, azMul: P(250) },
  // F 화경전생 — 1초 동안 몸이 얼음 결정. 그 사이 맞으면(방향 상관없이) 몸이 꽃으로 깨지고 공격자 뒤에서 다시 피어 꽃잎 · 발도술로 반격.
  //   맞지 않아도 다시 누르면 포인터 쪽으로 옮겨 간다. 절대영도 — 다섯 송이에서 분신이 함께 발도
  frRebirth: { key: "F", name: "화경전생", cd: 12, win: 1.0, back: 55, petals: 6, petalMul: P(25), at: 0.25, mul: P(420), blink: 260, azN: 5, azMul: P(120) },
  // H 낙화귀원 — 전장의 잔재를 모두 거둔다. 날아오는 꽃잎이 길 위 적을 뚫고, 몸 둘레 꽃봉오리가 피며 냉기를 뿜는다(잔재 하나에 +10%).
  //   36.5℃ 로 돌아오고 냉각으로 잃은 체력의 일부를 되찾는다(맞아서 잃은 체력은 아니다). 만화동천 중에는 피해만. 절대영도 — 얼음 육체가 깨져 칼날로 한 번 더
  frRecall: { key: "H", name: "낙화귀원", cd: 30, lock: 1.0, fly: 0.5, w: 60, passMul: P(30), perFoe: 6, bloomAt: 1.0, r: 220, mul: P(100), perRem: P(10),
    heal: 0.3, healPer: 0.02, healMax: 0.9, azR: 260, azMul: P(200) },
  // G 만화동천 — 1.2초 개방 뒤 절대영도로 묶인다(회복 0 · 초당 12% · 온도 못 바꿈, 모든 기술 절대영도 꼴). 칠 때마다 꽃이 자란다(60송이까지).
  //   다시 누르면 납도 1.2초 뒤 종화 — 자란 꽃 하나에 +15% · 잔재 하나에 +10%. 끝나면 36.5℃. 그 전에 체력이 다하면 쓰러진다
  frUlt: { key: "G", name: "만화동천", cd: 90, cast: 1.2, openR: 300, openMul: P(200), endLock: 1.2, endR: 460, endMul: P(400), perBloom: P(15), perRem: P(10), bloomMax: 60 },
  // X 일섬설야(월백 전용 무기) — 기획서 2.0 그대로(참격 합계 600% + 파쇄 300%). 납도 때 잔재를 남긴다
  frWeapon: { key: "X", name: "일섬설야", cd: 35, lock: 2, dashFrom: 0.45, dashTo: 0.65, len: 440, w: 100, at: 2, mul: P(600), shatterMul: P(300), freeze: 0.6, rem: 6 },
};

/* 조작 — 기존 행동 키를 빌린다. 010: 1 · 2 · 3 · 4 · R · Z · F · G 직업 기술, H 전용 무기(X 무기 스킬도 같은 칸 · 같은 대기) */
const ACTS = ["use1", "use2", "bSmash", "bSword", "use5", "adv", "bShot", "advUlt", "bWave"];
export const FL_SLOTS = Object.keys(FL_SKILLS).map((s, i) => ({ s, act: ACTS[i] }));
// 011 — 설계안 키 1 2 3 4 R Z F H G + X(무기). H 는 이제 직업 기술(낙화귀원)이고 일섬설야는 무기 스킬 키(X)만
const FR_ACTS = ["use1", "use2", "bSmash", "bSword", "use5", "adv", "bShot", "bWave", "advUlt", "wskill"];
export const FR_SLOTS = Object.keys(FR_SKILLS).map((s, i) => ({ s, act: FR_ACTS[i] }));
export const DC_WEAPON_ACT2 = "wskill";
// 체온 키 — 숫자판 1~8 이 먼저(011 일 때만 기존 숫자판 스킬 · 물약을 멈춘다). 숫자판이 없으면 J K L U Y O N B 차례(기존 행동 칸을 빌린다)
export const FR_TEMP_CODES = ["Numpad1", "Numpad2", "Numpad3", "Numpad4", "Numpad5", "Numpad6", "Numpad7", "Numpad8"];
export const FR_TEMP_ACTS = ["bHook", "bPierce", "bSea", "bLegion", "bOrigin", "bAwake", "bConv", "bVeil"];

// 평타 사거리(히든 계열 표 hiddenFamilyData.js)
export const FL_RANGE = FL_BASIC.range;
export const FR_RANGE = FR_BASIC.range;
