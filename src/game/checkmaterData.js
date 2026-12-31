/* ── 히든 직업 CHECKMATER 012(체크메이터 — 흑백의 집행자) — 수치는 모두 여기 한 곳(12월 28일 사용자 기획서) ─────────────
   규칙은 checkmaterJob.js, 그림은 checkmaterArt.js, 시트 규격은 checkmaterPxData.js.
   12월 29일 실제 게임(CHECKMATER.live) — 저장 bag.hj · 스냅샷 영웅 줄 80 · 유일 규칙 · 관리자 /체크메이터. 획득 루트는 rtData.js.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. 기획서에 없어 정한 값은 docs/규칙/히든-012-체크메이터.md.
   at 은 시전 뒤 판정 시각(초), r · len · w · reach 는 게임 거리(연습장 한 칸 = 50). 그림(checkmaterArt.js)도 같은 at 을 읽는다. */

export const CHECKMATER_NAME = "CHECKMATER 012";
export const CHECKMATER_TITLE = "체크메이터";
export const CHECKMATER_ID = "checkmater";
export const CHECKMATER = { live: true };   // false 면 격자 연습장 맵에서만

/* 피해 — 다른 히든 직업과 같은 자리: 100% = 기준 피해 × 2.0(kitsuneData.js KS_BASE_MUL 과 같다) */
export const CK_BASE_MUL = 2.0;
const P = (pct) => (pct / 100) * CK_BASE_MUL;

/* ── 직업 레벨 · 연마 셋(12월 29일) — 상한 · 경험치 · 효과 크기는 Weapon Master 008(WM_JOB)과 같다. 정한 값(사용자 확인 전)
   fx: 직업 레벨 1마다 모든 피해 +0.1%(200 에 +20%) · 연마 1마다 그 갈래 피해 +0.6%(50 에 +30%) ── */
export const CK_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  train: { max: 50, base: 100, per: 20, cast: 10 },
  fx: { lvDmg: 0.001, trDmg: 0.006 },
};
export const CK_COLORS = { gold: "#e8cf94", violet: "#8c82b4" };
// 갈래 — 기획서의 스킬 묶음 셋 그대로. 평타는 기물, 체크 · 체크메이트(처형) 피해는 전략을 따른다
export const CK_TRAIN_NAMES = ["기물 연마", "특수 연마", "전략 연마"];
export const CK_TRAIN_OF = { tap: 0, pawn: 0, knight: 0, bishop: 0, rook: 0, queen: 0, king: 0, castle: 1, passant: 1, promo: 1, gambit: 1, zug: 2, disc: 2, blind: 2, mate: 2, check: 2 };
// 판정(checkmaterJob.js)과 화면(HiddenStat)이 같은 식을 쓴다. J = { lv, xp, tr: [[연마 레벨, 경험치] × 3] }
export const ckLvDmg = (J) => Math.max(0, Math.min(CK_JOB.maxLv, (J && +J.lv) || 1)) * CK_JOB.fx.lvDmg;
export const ckTrDmg = (J, i) => Math.max(0, Math.min(CK_JOB.train.max, (J && Array.isArray(J.tr) && J.tr[i] && +J.tr[i][0]) || 0)) * CK_JOB.fx.trDmg;
export const ckDmgMul = (J, k) => (1 + ckLvDmg(J)) * (1 + ckTrDmg(J, CK_TRAIN_OF[k]));

/* ── 핵심 시스템 ── */
// 기물 잔존 — 스킬이 끝나면 전장에 남는다. 공격 범위는 체스 규칙 그대로(한 칸 cell)
export const CK_PIECE = { life: 12, max: 8, cell: 90, span: 5 };   // span — 룩 · 비숍 · 퀸이 뻗는 칸 수
export const CK_PIECE_NAMES = { pawn: "폰", knight: "나이트", bishop: "비숍", rook: "룩", queen: "퀸", king: "킹" };
// 체크 — 종류가 다른 기물 둘의 범위가 겹친 적. need: 걸린 동안 서로 다른 스킬 몇 가지에 맞으면 체크메이트인가
export const CK_CHECK = { scan: 0.2, range: 900, life: 6, gap: 4, mul: P(300), need: 2 };
export const CK_MATE = { gap: 8, at: 0.32, mul: P(1200), low: 0.5, r: 150 };   // 처형 — 발동 at 초 뒤에 친다. 잃은 체력만큼 최대 +50%, 같은 적 간격 gap

/* ── 평타 SPACE 기물 낙하 — 흑백 폰이 번갈아 떨어진다(기획서에 없어 정한 값) ── */
export const CK_TAP = { name: "기물 낙하", range: 420, r: 80, at: 0.2, gap: 0.42, mul: P(110) };

/* ── 기물 스킬 ── */
// 거대한 폰이 하늘에서 떨어져 박힌다(12월 28일 사용자 「이팩트는 줄이고 폰이 웅장하게 하늘에서 쿵」)
export const CK_PAWN = { name: "불멸의 진군", en: "Immortal March", cd: 15, busy: 0.3, reach: 420,
  loom: 0.42, drop: 0.56, at: 0.72, stop: 0.09,                   // loom 머리 위로 내려와 드리움 · drop 떨어지기 시작 · at 땅에 박힘 · stop 박힌 순간 화면 정지(초)
  core: { r: 110, mul: P(1000) }, r: 250, mul: P(800),           // 폰 바로 밑 · 둘레 충격. 옛 진군 · 돌진 · 승격을 모두 더한 피해(판 평균 약 840%)와 같게 맞췄다
  stand: 1.75, end: 2.3 };                                       // stand 까지 서 있다가 부서지며 폰 기물 하나를 남긴다
export const CK_KNIGHT = { name: "흑기사의 사냥", en: "Knight's Hunt", cd: 12, busy: 0.25, reach: 520, lock: 200,
  fall: { at: 0.4, r: 140, mul: P(250) }, cell: 105, move: 0.13, w: 120, mul: P(110),
  path: [[2, 1], [-1, -2], [1, 2], [-2, -1], [2, -1], [-1, 2], [1, -2], [-2, 1]],
  rush: { wait: 0.2, r: 200, mul: P(300) }, stab: { wait: 0.28, r: 220, mul: P(550) }, end: 0.75 };
export const CK_BISHOP = { name: "이단심판", en: "Divine Inquisition", cd: 14, busy: 0.35, reach: 460,
  half: 270, start: 0.35, dur: 0.95, bounce: 5, w: 64, mul: P(110),
  from: [[-1, -0.3, 1, 1], [1, 0.45, -1, 1]],                       // 두 비숍 자리(판 반쪽 비율) · 빛 방향
  cross: { r: 105, mul: P(180), max: 8 }, focus: { at: 1.65, r: 190, mul: P(700) }, end: 2.3 };
export const CK_ROOK = { name: "왕성붕괴", en: "Citadel Collapse", cd: 18, busy: 0.35, reach: 440,
  far: 310, rise: { at: 0.25, r: 85, mul: P(150) }, sink: 0.33, hold: 0.47, go: 0.55, hit: 0.9, w: 150, push: P(250), stop: 0.13,   // sink 살짝 내려앉기 시작 · hold 낮춘 채 정지(여기부터 돌진까지 무음) · stop 충돌 순간 화면 정지(초)
  crush: { r: 170, mul: P(800) }, debris: { at: [1.25, 1.4, 1.55], r: 290, mul: P(170) }, end: 2.2 };
export const CK_QUEEN = { name: "여왕의 무도회", en: "Queen's Waltz", cd: 22, busy: 0.3, reach: 440,
  r: 320, w: 110, start: 0.3, gap: 0.12, dirs: [0, 135, 270, 45, 180, 315, 90, 225], mul: P(140),
  last: { at: 1.5, len: 680, w: 210, mul: P(800) }, shatter: { at: 1.8, r: 330, mul: P(300) }, end: 2.5 };
export const CK_KING = { name: "군주의 칙령", en: "Royal Decree", cd: 25, busy: 0.6, reach: 420,
  cell: 170, r: 330, lift: { at: 0.85, mul: P(250), air: 0.75 }, slam: { at: 1.5, mul: P(450), stun: 0.5 },
  fall: { at: 2.15, mul: P(600) }, crown: { at: 2.8, r: 220, mul: P(1000) }, end: 3.6 };

/* ── 특수 규칙 스킬 ── */
export const CK_CASTLE = { name: "왕좌 교환", en: "Castling", cd: 13, busy: 0.2, reach: 560,
  drop: { at: 0.32, r: 150, mul: P(450) }, keep: 6, move: 0.14, inv: 0.45, w: 150, cut: P(650),
  wall: { at: 0.2, r: 200, mul: P(500) }, end: 0.9 };
export const CK_PASSANT = { name: "존재말소", en: "En Passant", cd: 18, busy: 0.3, reach: 560, r: 260, max: 5,
  back: 3, tick: 0.25, ghosts: 6, still: 60,                         // still — 3초 동안 이만큼도 안 움직였으면 제자리에 겹친다
  start: 0.4, gap: 0.12, mul: P(230), wait: 0.3, burst: 130, end: 0.7 };
export const CK_PROMO = { name: "왕관을 탐한 병사", en: "Promotion", cd: 24, busy: 0.25, len: 420,
  push: { from: 0.15, to: 0.5, w: 130, mul: P(220), kb: 120 }, leap: { at: 0.95, r: 160, mul: P(350) },
  beam: { at: 1.35, r: 280, mul: P(320) }, crush: { at: 1.85, r: 180, mul: P(450) },
  queen: { rise: 2.1, at: [2.4, 2.55, 2.7, 2.85], r: 400, mul: P(190), last: 3.1, lastMul: P(550) }, end: 3.7 };
export const CK_GAMBIT = { name: "희생의 미학", en: "Gambit", cd: 20, busy: 0.3, reach: 480,
  n: 6, ring: 190, start: 0.45, gap: 0.1, shard: P(100), shardR: 95, wait: 0.55, hush: 0.14, pull: 60,
  boom: { r: 220, perR: 12, mul: P(500), per: P(90) }, end: 0.9 };  // hush 터지기 직전 무음(초) · 기물 하나마다 per 만큼 더 세고 perR 만큼 넓다

/* ── 전략 스킬 ── */
export const CK_ZUG = { name: "강요된 패배", en: "Zugzwang", cd: 35, busy: 0.25, reach: 520, r: 240, max: 5, dur: 6,
  move: { spd: 40, gap: 1.1, len: 300, w: 110, mul: P(260), pc: "rook" }, atk: { gap: 1.2, r: 120, mul: P(300), pc: "knight" },
  skill: { gap: 1.2, r: 130, mul: P(340), pc: "bishop" }, dash: { gap: 1.0, r: 150, mul: P(380), pc: "queen" },
  still: { wait: 0.6, gap: 0.4, r: 80, mul: P(90), pc: "pawn" }, delay: 0.22, last: { r: 160, mul: P(260) }, end: 0.8 };
export const CK_DISC = { name: "숨겨진 일격", en: "Discovered Attack", cd: 16, busy: 0.4, len: 760, near: 420,
  charge: 0.1, jump: 0.5, fire: 0.68, w: 170, mul: P(600), side: 280, cross: { at: 0.98, w: 80, mul: P(200) }, slam: { at: 1.4, r: 200, mul: P(500) }, end: 2.0 };
export const CK_BLIND = { name: "보이지 않는 수", en: "Blindfold Chess", cd: 30, busy: 0.15, reach: 700, max: 5, dur: 8,
  order: ["rook", "bishop", "knight", "queen", "pawn"], wait: 0.15, warn: 0.6,   // warn — 사람이 있는 싸움터(결투 · PvP)에서 드러나기 전 붉은 경고
  gap: 0.1, r: 150, mul: P(420), arm: 240, w: 70, line: P(160), collapse: { at: 0.45, r: 130, mul: P(320), max: 6 }, end: 1.1 };
export const CK_ULT = { name: "마지막 한 수", en: "Checkmate", cd: 90, reach: 460, busy: 6.2, take: 0.5,   // take — 왕좌에 앉은 동안 받는 피해 배율 · tip — 손가락이 민 뒤 기물이 쓰러지기까지(초)
  cell: 92, n: 8, rise: { at: 0.9, mul: P(200), stun: 0.6 },
  army: 1.4, march: { from: 1.8, gap: 0.28, n: 5, mul: P(80) }, knight: { at: [2.1, 2.7], r: 130, mul: P(180) }, block: { at: [2.4, 3.0], w: 80, mul: P(140) },
  mark: 3.3, cuts: { from: 3.5, gap: 0.22, n: 6, w: 110, mul: P(170) }, fall: { from: 3.6, gap: 0.35, mul: P(180) },
  still: 4.95, push: 5.2, tip: 0.42, king: { at: 6.05, mul: P(2600) }, end: 7.6 };

// 직업 화면 · 판정이 함께 쓰는 차례(아이콘 칸 차례와 같다 — 0 은 평타)
export const CK_SKILLS = { pawn: CK_PAWN, knight: CK_KNIGHT, bishop: CK_BISHOP, rook: CK_ROOK, queen: CK_QUEEN, king: CK_KING, castle: CK_CASTLE,
  passant: CK_PASSANT, promo: CK_PROMO, gambit: CK_GAMBIT, zug: CK_ZUG, disc: CK_DISC, blind: CK_BLIND, mate: CK_ULT };

/* 조작 — 새 키 칸 없이 기존 행동 키를 빌린다. 1 · 2 · 3 · 4 · R · Shift · Z · F · H · J · X · B · V · G(정한 값) */
export const CK_SLOTS = [
  { s: "pawn", act: "use1" }, { s: "knight", act: "use2" }, { s: "bishop", act: "bSmash" }, { s: "rook", act: "bSword" },
  { s: "queen", act: "use5" }, { s: "king", act: "adv" }, { s: "castle", act: "skill" }, { s: "passant", act: "bShot" },
  { s: "promo", act: "bWave" }, { s: "gambit", act: "bHook" }, { s: "zug", act: "wskill" }, { s: "disc", act: "bVeil" },
  { s: "blind", act: "healMode" }, { s: "mate", act: "advUlt" },
];
export const CK_RANGE = CK_TAP.range;
