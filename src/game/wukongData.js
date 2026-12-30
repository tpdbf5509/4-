/* ── 히든 직업 WUKONG 013(제천대성 — 여의금고봉) — 수치는 모두 여기 한 곳(12월 30일 사용자 기획서 v2.0) ─────────────
   규칙은 wukongJob.js, 그림은 wukongArt.js, 시트 규격은 wukongPxData.js. 12월 30일 실제 게임에 열었다. 얻는 길은 관리자 명령어(/제천대성)뿐이다.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 기획서에 없어 정한 값은 docs/규칙/히든-013-제천대성.md.
   at 은 그 동작을 시작한 뒤 판정 시각(초), r · len · w · reach 는 게임 거리(연습장 한 칸 = 50). 그림도 같은 at 을 읽는다.
   피해는 기획서 6장의 상대 피해량 그대로: 장봉 첫 타 = 100 = P(100). 스킬마다 단일 대상 합계는 tools/wukong.test.mjs 가 지킨다. */

export const WUKONG_NAME = "WUKONG 013";
export const WUKONG_TITLE = "제천대성";
export const WUKONG_ID = "wukong";
export const WUKONG = { live: true };   // false 면 격자 연습장 맵에서만

export const WK_BASE_MUL = 2.0;          // 다른 히든 직업과 같은 자리: 100% = 기준 피해 × 2.0
const P = (pct) => (pct / 100) * WK_BASE_MUL;

/* ── 직업 레벨 · 연마(12월 30일 사용자 「직업레벨과 연마 레벨 만들고」) — 경험치 표와 효과는 체크메이터 012(CK_JOB)와 같다(정한 값) ── */
export const WK_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  train: { max: 50, base: 100, per: 20, cast: 10 },
  fx: { lvDmg: 0.001, trDmg: 0.006 },    // 직업 레벨마다 모든 피해 +0.1% · 연마마다 그 갈래 피해 +0.6%
};
export const WK_COLORS = { gold: "#e8c874", red: "#c1484a" };
// 갈래(정한 값) — 여의: 봉으로 치는 기술과 평타 · 변화: 몸을 바꾸고 움직이는 기술 · 천지: 산과 바다와 하늘을 부르는 큰 기술
export const WK_TRAIN_NAMES = ["여의 연마", "변화 연마", "천지 연마"];
export const WK_TRAIN_OF = { basic: 0, pole: 0, whirl: 0, heavy: 0, form: 0, combo: 1, chase: 1, counter: 1, cloud: 1, clone: 1, slab: 2, pillar: 2, sky: 2, ult: 2 };
// 판정(wukongJob.js)과 화면(HiddenStat)이 같은 식을 쓴다. J = { lv, xp, tr: [[연마 레벨, 경험치] × 3] }
export const wkLvDmg = (J) => Math.max(0, Math.min(WK_JOB.maxLv, (J && +J.lv) || 1)) * WK_JOB.fx.lvDmg;
export const wkTrDmg = (J, i) => Math.max(0, Math.min(WK_JOB.train.max, (J && Array.isArray(J.tr) && J.tr[i] && +J.tr[i][0]) || 0)) * WK_JOB.fx.trDmg;
export const wkDmgMul = (J, k) => (1 + wkLvDmg(J)) * (1 + wkTrDmg(J, WK_TRAIN_OF[k]));

/* ── 3장 역천지분(분노) ── */
export const WK_RAGE = {
  max: 100, hold: 15, gain: 200,         // gain — 잃은 체력 ÷ 최대 체력 × 200
  calm: 8, decay: 3,                     // 싸우지 않은 지 calm 초 뒤부터 초당 decay
  // 단계 [시작 분노, 공격력 보너스, 평타 속도 보너스] — 지금 줄만 쓴다
  tiers: [[0, 0, 0], [25, 0.1, 0], [50, 0.2, 0.1], [75, 0.3, 0.2], [100, 0.4, 0.25]],
};
export const wkTier = (rage) => WK_RAGE.tiers.findLastIndex((q) => rage >= q[0]);
/* 기본 방어력 — 같은 레벨 근접 직업의 80%. 이 게임의 받는 피해는 방어력에 반비례한다고 보고 1 ÷ 0.8 배로 받는다(정한 해석) */
export const WK_DEF = 0.8;

/* ── 5장 봉 형태 — 배율은 평타에만. 장봉 → 거대봉 → 단봉 → 장봉 ── */
export const WK_FORMS = [
  { id: "long", name: "장봉", spd: 1, dmg: 1, reach: 1, w: 9 },
  { id: "giant", name: "거대봉", spd: 0.65, dmg: 1.7, reach: 2, w: 20 },
  { id: "short", name: "단봉", spd: 1.5, dmg: 0.75, reach: 0.7, w: 8 },
];

/* ── 2장 평타 — 밀어치기 → 올려치기 → 내려찍기. gap 다음 타까지(초) ── */
export const WK_BASIC = { name: "여의금고봉", range: 140, half: 1.15, keep: 1.3,
  hits: [{ at: 0.12, gap: 0.4, mul: P(100), kb: 10 }, { at: 0.12, gap: 0.4, mul: P(100), kb: 8 }, { at: 0.2, gap: 0.62, mul: P(160), r: 85, kb: 30, stun: 0.25 }],
  quake: { len: 120, w: 50, mul: P(60) } };   // quake — 거대봉 마지막 타의 좁은 지면 충격파(찍힌 적은 다시 맞지 않는다)

/* ── 4장 스킬 12종 ── */
export const WK_POLE = { name: "여의만봉", cd: 6, len: 330, w: 80, jab: { at: [0.08, 0.17, 0.26, 0.35], r: 240, half: 0.6, mul: P(40) }, auto: 0.44,
  thrust: { at: 0.12, mul: P(260), kb: 140 }, end: 0.52, back: { rage: 50, at: 0.24, mul: P(120) } };   // jab — 봉 그림자(일찍 모으면 남은 몫이 한꺼번에 들어간다)
export const WK_COMBO = { name: "칠십이변", cd: 9, hawk: { at: 0.2, len: 130, w: 90, mul: P(130) }, tiger: { from: 0.4, at: 0.58, reach: 230, r: 105, mul: P(170), air: 0.6 },
  ape: { from: 0.7, at: 1.08, d: 95, r: 110, mul: P(300), stun: 0.4 }, body: 1.32, end: 1.5,          // body — 본래 몸으로 돌아오는 때
  spike: { rage: 50, len: 340, w: 70, mul: P(200) } };                      // spike — 거원의 주먹에 안 맞은 먼 적만
export const WK_SLAB = { name: "오행산", cd: 13, reach: 260, drop: { at: 0.34, r: 130, mul: P(240), stun: 0.9 }, auto: 0.7, early: 0.44,   // early — 다시 눌러도 산이 자리 잡은 뒤
  smash: { at: 0.34, near: 95, r: 170, mul: P(480), air: 0.7 }, end: 0.3, shard: { rage: 75, at: 0.2, r: 260, mul: P(180) } };
export const WK_WHIRL = { name: "질풍회천", cd: 12, turn: 0.45, r: 160, pull: 26, ticks: 4, mul: P(50), walk: 0.6,
  wave: { at: 0.14, len: 380, w: 120, fly: 0.3, mul: P(450) }, end: 0.4, gale: { rage: 50, w: 340, n: 3, mul: P(50) }, reflect: { far: 150, mul: P(100) } };
export const WK_CHASE = { name: "축지난무", cd: 15, reach: 280, dash: 0.14, lock: 90,
  first: { at: 0.2, mul: P(200), kb: 150 }, second: { at: 0.58, mul: P(250), kb: 130, air: 0.5 }, jump: 0.7, hop: 95,
  slam: { at: 1.05, r: 125, mul: P(400), stun: 0.3 }, end: 1.35, sink: { rage: 75, at: 0.25, mul: P(150), bind: 0.8 } };
export const WK_COUNTER = { name: "삼두육비", cd: 10, guard: 0.6, perfect: 0.2, rage: 10, rageMax: 20,
  step: 45, flurry: { at: 0.08, gap: 0.07, n: 6, r: 170, half: 1.2, mul: P(50), air: 0.5 }, push: { at: 0.58, len: 280, w: 120, mul: P(420), kb: 200 }, end: 0.9,
  roar: { at: 0.03, r: 190, mul: P(300), stun: 0.6 } };                     // flurry — 여섯 팔이 한 번씩 · roar — 정밀하게 막았을 때 세 머리의 포효
export const WK_CLOUD = { name: "근두운", cd: 16, vault: { at: 0.16, r: 110, mul: P(160), air: 0.4 }, max: 4, spd: 2, hop: 46, gapPt: 36, w: 130, maxPts: 90,
  land: { at: 0.26, r: 130, mul: P(200), stun: 0.3 }, path: { at: 0.12, run: 0.55, mul: P(400) }, end: 0.5, back: { rage: 50, mul: P(200) } };   // run — 길 전체가 차례로 터지는 데 걸리는 시간
export const WK_CLONE = { name: "신외신법", cd: 22, reach: 380, ring: 95, r: 75,
  hits: [{ at: 0.4, mul: P(110), air: 0.5 }, { at: 0.72, mul: P(130) }, { at: 1.0, mul: P(130) }, { at: 1.32, mul: P(180), air: 0.7 }],
  rush: 0.6, leap: 0.22, hop: 120, last: { at: 0.42, r: 95, mul: P(500), stun: 0.4 }, end: 0.45, outer: { rage: 75, r: 210, mul: P(300) } };   // rush — 일찍 끝내면 남은 분신 피해가 이 몫만
export const WK_PILLAR = { name: "정해신침", cd: 25, reach: 380, drop: { at: 0.42, r: 125, mul: P(350), slow: 2.5 }, swirl: { n: 3, gap: 0.22, r: 175, pull: 45, mul: P(60) }, aim: 2, kick: 0.24, fall: 0.3,
  len: 380, back: 50, w: 175, mul: P(920), stun: 0.5, kb: 110, end: 0.45, roll: { rage: 75, at: 0.4, d: 170, w: 170, mul: P(300) } };
export const WK_HEAVY = { name: "천근추", cd: 28, full: 3, quick: 1, over: 1.5, r: 230, half: 1.15, at: 0.14, mul: [P(500), P(900)], kb: [120, 320],
  shred: [4, 0.15], air: { r: 380, mul: 0.6 }, second: { at: 0.32, r: 130, mul: P(400) }, end: 0.5, quickRage: 100 };   // air — 압축된 공기(뒤쪽 적만) · second — 끝까지 모았을 때 도착점 충격
export const WK_SKY = { name: "천궁대란", cd: 45, reach: 360, r: 230, n: 8, drop: { at: 0.6, mul: P(100) }, runs: 3, gap: 0.42, dash: 0.3, w: 120, run: P(300),
  fall: { at: 0.5, mul: P(750), stun: 0.6 }, end: 0.6, crack: { rage: 75, w: 90, mul: P(250) } };
export const WK_ULT = { name: "일봉멸천", cd: 75, up: 0.75, r: 340, turn: 0.6, mul: P(1500), stun: 0.5, wait: 0.5,
  back: 0.08, second: { turn: 0.5, r: [340, 440], mul: P(1500), air: 0.8 }, end: 0.6, third: { rage: 100, gap: 0.12, turn: 0.42, mul: P(750) } };   // turn — 한 바퀴 도는 시간 · second.r — 기다린 만큼 넓어지는 반지름

/* ── 5장 대소여의 — 짧게 누르면 전환, hold 초 이상 누르면 지금 형태의 공격 ── */
export const WK_FORM = { name: "대소여의", cd: 2, hold: 0.35, atkCd: 18,
  long: { name: "쌍룡관문", pierce: { at: 0.18, len: 250, w: 80, core: 80, mul: P(350) }, sweep: { at: 0.55, r: 210, half: 1.45, mul: P(450), kb: 60 }, end: 0.9 },
  giant: { name: "산악붕괴", d: 130, r: 145, first: { at: 0.45, mul: P(450) }, second: { at: 0.95, mul: P(450), stun: 0.5 }, end: 1.3 },
  short: { name: "촌경폭쇄", step: 90, first: { at: 0.14, r: 105, half: 1.1, mul: P(350) }, second: { at: 0.32, len: 210, w: 130, mul: P(500), kb: 90 }, end: 0.65 } };

/* 결투장 — 연속 강제 이동은 cap 초까지, 그 뒤 imm 초 동안 강제 이동 면역 */
export const WK_FORCE = { cap: 1.5, imm: 2, keep: 2 };

export const WK_SKILLS = { pole: WK_POLE, combo: WK_COMBO, slab: WK_SLAB, whirl: WK_WHIRL, chase: WK_CHASE, counter: WK_COUNTER,
  cloud: WK_CLOUD, clone: WK_CLONE, pillar: WK_PILLAR, heavy: WK_HEAVY, sky: WK_SKY, ult: WK_ULT, form: WK_FORM };

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다. 1 · 2 · 3 · 4 · R · F · Shift · Z · H · J · B · G · X(정한 값) */
export const WK_SLOTS = [
  { s: "pole", act: "use1" }, { s: "combo", act: "use2" }, { s: "slab", act: "bSmash" }, { s: "whirl", act: "bSword" },
  { s: "chase", act: "use5" }, { s: "counter", act: "bShot" }, { s: "cloud", act: "skill" }, { s: "clone", act: "adv" },
  { s: "pillar", act: "bWave" }, { s: "heavy", act: "bHook" }, { s: "sky", act: "bVeil" }, { s: "ult", act: "advUlt" }, { s: "form", act: "wskill" },
];
export const WK_RANGE = WK_BASIC.range;
