/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 — 수치는 모두 여기 한 곳(12월 18일, 사용자 「히든 직업 010 · 011 상세 기획서 2.0」) ─────────────
   규칙은 dancerJob.js(방장 · 전용 서버 판정 꼴), 그림은 dancerArt.js, 칸은 src/DancerHud.jsx. 기획서 원문은 docs/히든직업-010-011-기획서.md.
   12월 19일 실제 게임(DANCER.live) — 획득 루트 계승 · 유일 규칙 · 저장 bag.hj · 스냅샷 영웅 줄 76 · 관리자 /엔카 · /세카. 12월 20일 직업 경험치 · 연마 셋(DC_JOB).
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다.
   시간 단위는 초(기획서 ms 표를 1000 으로 나눴다). 기획서가 「제안」으로 둔 값은 그대로 쓴다. */

export const FLAME_ID = "flameDancer";
export const FROST_ID = "frostDancer";
export const DANCER_IDS = [FLAME_ID, FROST_ID];
export const FLAME_NAME = "ENKA 010", FLAME_TITLE = "화염의 무희", FLAME_WEAPON = "홍연";
export const FROST_NAME = "SEKKA 011", FROST_TITLE = "설화의 무희", FROST_WEAPON = "월백";

export const DANCER = {
  live: true,               // 12월 19일 사용자 「이제 실제 게임에 적용해줘」(그 전엔 연습장 · 테스트 서버만). false 면 연습장 · 테스트 서버에서만
};

// 색 — 기획서 2 · 3장
export const FLAME_COLORS = { main: "#B81731", fire: "#FF592E", gold: "#FFD27A", text: "#ffe3cf" };
export const FROST_COLORS = { blade: "#F5FCFF", ice: "#99E0FF", crack: "#4585BB", text: "#e3f4ff" };

/* 피해 — 100% = 기준 피해 × 2.0(키츠네 KS_BASE_MUL 과 같은 자리, 기획서 8.3) */
export const DC_BASE_MUL = 2.0;
export const P = (pct) => (pct / 100) * DC_BASE_MUL;

/* 공통 — 일반 적 빙결 상한 · 재빙결 면역(기획서 5장 「첫 시험」) */
export const DC_FREEZE = { max: 0.5, immune: 3 };
/* 직업 레벨 · 연마(12월 20일 사용자 「010 · 011 연마 3개 만들어줘」) — 경험치 · 오름 폭은 키츠네 · 웨폰마스터와 같은 공통 값.
   직업 레벨 1~200 · 다음까지 10 + 레벨. 연마 셋 0~50 · 다음까지 100 + 20 × 연마 레벨. 그 갈래 기술이 몹 · 사람에게 맞으면 시전당 +10(허수아비 제외) */
export const DC_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  train: { max: 50, base: 100, per: 20, cast: 10 },
};
/* 연마 갈래 — 기술 키(src.k) → 0 · 1 · 2. 정한 값(사용자 확인 전):
   010 피안화(꽃 만개 · 만화소각) · 부채춤(평타 · 화접란무 · 홍련선 · 화류연무 · 낙화유수) · 화신(염화봉황 · 화신강림 · 화무십이연)
   011 검무(평타 · 빙화백참 · 화경전생 · 일섬설야) · 설화(백화유영 · 설화봉인 · 빙화경계 · 월하빙화 · 설화교체 · 낙화귀원) · 절대영도(만화동천) */
export const DC_TRAIN_NAMES = {
  flameDancer: ["피안화 연마", "부채춤 연마", "화신 연마"],
  frostDancer: ["검무 연마", "설화 연마", "절대영도 연마"],
};
export const DC_TRAIN_OF = {
  flameDancer: { flSeed: 0, flBurn: 0, basic: 1, flButterfly: 1, flCrescent: 1, flWhirl: 1, flStep: 1, flPhoenix: 2, flAvatar: 2, flWeapon: 2 },
  frostDancer: { basic: 0, frPetal: 0, frRebirth: 0, frWeapon: 0, frBlink: 1, frSeal: 1, frMirrors: 1, frMoonfall: 1, frSwap: 1, frRecall: 1, frUlt: 2 },
};
/* 연마 레벨당 효과(정한 값) — 그 갈래 피해 +0.6%(50 에 +30%). 덤: 010 화신 연마 화신강림 지속 +0.1초(50 에 +5초).
   011 은 12월 20일 사용자 「연마가 늘어날수록 죽는 시간도 늘어나게」 — 연마 셋 합 한 레벨마다 체온 소모 −0.3%
   (합 150 에 −45% → 버티는 시간 약 1.8배. 절대영도 · 만화동천 초당 0.833% 는 연마 없이 120초, 합 150 이면 약 218초) */
export const DC_TRAIN_FX = { dmg: 0.006, avatar: 0.1, drain: 0.003 };
// 판정(dancerJob.js strike · tickTemp)과 화면(HiddenStat)이 같은 식을 쓴다. J = { lv, xp, tr: [[연마 레벨, 경험치] × 3] }
export const dcTrLv = (J, i) => { const q = J && Array.isArray(J.tr) && J.tr[i]; return Math.max(0, Math.min(DC_JOB.train.max, (q && +q[0]) || 0)); };
export const dcTrSum = (J) => dcTrLv(J, 0) + dcTrLv(J, 1) + dcTrLv(J, 2);
export const dcTrDmg = (J, i) => dcTrLv(J, i) * DC_TRAIN_FX.dmg;
export const dcAvatarDur = (J) => FL_SKILLS.flAvatar.dur + dcTrLv(J, 2) * DC_TRAIN_FX.avatar;
export const dcDrainMul = (J) => Math.max(0, 1 - dcTrSum(J) * DC_TRAIN_FX.drain);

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
// 12월 20일 사용자 「절대영도에서 2분에 죽도록」 — 연마 0 기준 절대영도 120초(초당 0.833%). 나머지 단계도 같은 비율(50·100·200·400·700·1200 → 4·8·14·28·49·83.3)
// 체온 0~7 — 기획서 3장 표. drain 은 매초 최대 체력 만분율(8.2), cuts 월백 참격 수, heal 받는 회복 배율.
// pvp — 사람에게 주는 피해 배율(12월 19일 사용자 「SEKKA 011 — PvP 특화 개편안」 체온 지배 표. 절대영도 600% 는 선공 한 번에 결투가 끝날 수 있어 300% 부터)
export const FR_TIERS = [
  { c: "36.5℃", mul: 1.0, pvp: 1.0, drain: 0, cuts: 1, heal: 1 },
  { c: "0℃", mul: 1.2, pvp: 1.1, drain: 0, cuts: 1, heal: 1 },
  { c: "−50℃", mul: 1.5, pvp: 1.2, drain: 4, cuts: 3, heal: 1 },
  { c: "−100℃", mul: 1.85, pvp: 1.35, drain: 8, cuts: 5, heal: 1 },
  { c: "−150℃", mul: 2.3, pvp: 1.55, drain: 14, cuts: 7, heal: 1 },
  { c: "−200℃", mul: 3.0, pvp: 1.8, drain: 28, cuts: 9, heal: 0.7 },
  { c: "−250℃", mul: 4.0, pvp: 2.2, drain: 49, cuts: 12, heal: 0.4 },
  { c: "−273.15℃", mul: 6.0, pvp: 3.0, drain: 83.3, cuts: 24, heal: 0 },
];
export const FR_AZ = 7;   // 절대영도 단계 — 이 온도로 시전한 기술은 「절대영도 강화」 꼴
// 전환 — 바꾼 뒤 1초 동안 다른 온도를 고를 수 없다. 36.5℃ 에서만 2초 동안 치지도 맞지도 않으면 초당 최대 체력 2% 회복(기획서 3장 「비교할 문제」 안)
export const FR_SWITCH = 1;
export const FR_REGEN = { wait: 2, per: 0.02 };
/* 체온 지배 — 표의 단계별 덤(설계안은 이름만, 숫자는 정한 값).
   cold 0℃ 부터 설화각인을 남긴다 · spd −50℃ 부터 이동 속도 +5% · reach −100℃ 부터 평타 · 참격 범위 +10%
   part −150℃ 부터 「일부 스킬 강화」 = 빙화백참 파쇄 +25% · 설화봉인 속박 +0.2초
   blade −200℃ 부터 「검술 · 이동기 강화」 = 평타 피해 +20% · 백화유영 · 설화교체 · 월하빙화 길 피해 +30%
   extra −250℃ 부터 「주요 스킬 추가 공격」 = 빙화백참 · 백화유영 · 설화봉인 · 월하빙화가 끝자리에 작은 얼음꽃을 한 번 더 터뜨린다 */
export const FR_AT = { cold: 1, spd: 2, reach: 3, part: 4, blade: 5, extra: 6 };
export const FR_BONUS = { spd: 1.05, reach: 1.1, shatter: 1.25, bind: 0.2, basic: 1.2, path: 1.3, extraR: 90, extraMul: P(60) };
// 평타 — 전방 100° · 100° · 둘레 360° 세 번(범위 150). 설화각인은 세 번째(둘레 베기)만 남긴다(정한 값 — 세 번 다 남기면 1초 안에 빙결)
export const FR_BASIC = { name: "월백 검무", range: 150, reset: 1.5,
  // 12월 19일 사용자 「칼 휘두르는 속도가 느려」 — 간격 0.35 · 0.35 · 0.55 → 0.22 · 0.22 · 0.36(세 번 한 바퀴 1.25 → 0.80초, 약 1.56배). 명중 시점 at 도 같은 비율
  hits: [{ mul: P(65), gap: 0.22, at: 0.08, arc: 100 }, { mul: P(65), gap: 0.22, at: 0.08, arc: 100 }, { mul: P(100), gap: 0.36, at: 0.15, arc: 360, mark: 1 }] };

/* 설화각인(패시브 1) — 맞힌 대상에 매화 꽃잎 중첩. 1 · 2 · 3 중첩 이동 속도 −5 · −10 · −15%, 4 중첩은 다음 공격에 빙결 위험 표시,
   5 중첩이면 꽃이 피며 1초 빙결. 마지막 적중 뒤 5초 유지 · 다단 기술은 한 시전에 1중첩 · 빙결 뒤 5초 다시 빙결 면역(그동안은 4 중첩까지만).
   보스는 얼리지 않고 둔화도 받지 않는다(중첩은 쌓여 만화동천 종화에 더한다) — 정한 해석 */
export const FR_MARK = { max: 5, life: 5, slow: [0, 0.05, 0.10, 0.15, 0.15, 0], freeze: 1, immune: 5 };

/* 얼음꽃(옛 설화잔재) — 기술이 전장에 남기는 꽃 · 꽃잎. 30개 · 15초. 차가울수록 한 번에 더 남긴다(gain 은 온도 단계별 배수).
   낙화귀원(H)이 거둬 길 위를 뚫고, 만화동천(G) 종화가 남은 수만큼 세진다(정한 해석 — 개편안의 「얼음꽃 · 꽃잎」을 이 목록으로 셈) */
export const FR_REM = { max: 30, life: 15, gain: [1, 1, 1, 2, 2, 2, 3, 3] };

/* 12월 19일 사용자 「SEKKA 011 — PvP 특화 개편안」. 쿨타임 · 키는 개편안 그대로, 피해 % · 범위 · 시간은 정한 값(체온 배율을 곱하기 전).
   이동기에는 무적을 주지 않는다(개편안 권고). 무적은 화경전생 반격 성공 순간뿐. re 는 다시 누르기 창(초) */
export const FR_SKILLS = {
  // 1 빙화백참 — 꽃잎 12장이 부채꼴로 퍼졌다가 조준점으로 모인다. 옆으로 피하면 일부만 맞는다. 맞은 꽃잎은 박히고 다시 누르면 터진다.
  //   절대영도 — 빗나간 꽃잎이 가까운 적에게 한 번 방향을 바꾼다
  frPetal: { key: "1", name: "빙화백참", cd: 5, lock: 0.3, reach: 420, n: 12, fan: 1.25, fly: 0.45, flyGap: 0.012, hitR: 26, mul: P(22), re: 5, shatterMul: P(18),
    azSeek: 240, azSpeed: 760 },
  // 2 백화유영 — 둘레에 얼음꽃 5송이. 다시 누를 때마다 포인터에 가까운 꽃으로 순간이동하며 길 위를 벤다(그 꽃은 깨진다). 사이사이 다른 공격 가능.
  //   절대영도 — 8송이 · 떠난 자리에 얼음 분신이 남아 둘레를 한 번 벤다
  frBlink: { key: "2", name: "백화유영", cd: 14, lock: 0.3, n: 5, azN: 8, r: 230, re: 6, move: 0.15, w: 80, mul: P(90),
    iceR: 80, iceMul: P(40), cloneAt: 0.35, cloneR: 130, cloneMul: P(80) },
  // 3 설화봉인 — 지점에 얼음꽃이 피어(작은 피해) 안의 적에게 서리 사슬. 사슬이 걸린 적이 돌진 · 순간이동하면 사슬이 터져 피해 + 0.8초 속박.
  //   걸어서 범위를 벗어나면 풀린다. 몹은 이동기를 쓰지 않아 지속이 끝날 때 남은 사슬이 터진다(정한 해석). 절대영도 — 터질 때 움직이기 전 자리로 끌어온다
  frSeal: { key: "3", name: "설화봉인", cd: 16, lock: 0.4, reach: 400, r: 220, dur: 3, bloomMul: P(80), burstMul: P(220), bind: 0.8, jump: 60, jumpSpd: 650 },
  // 4 화경전생 — 0.6초 반격 자세. 그 사이 맞으면 무효 · 몸이 깨지고 공격자 뒤에서 피어 발도. 실패하면 0.35초 동안 공격할 수 없다.
  //   절대영도 — 공격자 둘레에 꽃 넷이 더 피어 분신이 함께 벤다
  frRebirth: { key: "4", name: "화경전생", cd: 12, win: 0.6, fail: 0.35, back: 55, petals: 6, petalMul: P(25), at: 0.25, mul: P(420), azN: 4, azMul: P(120) },
  // R 빙화경계 — 대상 둘레에 얼음 거울 여섯(분신 하나씩, 8초). 내가 평타 · 기술을 쓰면 가장 가까운 거울 분신이 따라 벤다.
  //   다시 누르면 포인터에 가까운 거울과 자리를 바꾼다. 적이 거울에 닿으면 깨진다(정한 해석). 끝나면 남은 거울이 깨지며 터진다. 절대영도 — 분신 둘이 따라 한다
  frMirrors: { key: "R", name: "빙화경계", cd: 25, lock: 0.4, seek: 450, n: 6, r: 180, dur: 8, re: 8, copyR: 240, copyArc: 120, copyMul: P(60), touch: 34,
    endR: 90, endMul: P(120), swapGap: 0.3 },
  // Z 월하빙화 — 발밑에 얼음꽃을 두고 뛰어오른다. 1.5초 안에 다시 누른 곳(없으면 그때 포인터)으로 0.3초 예고 뒤 빠르게 떨어지며 길을 벤다.
  //   착지점에 꽃이 핀다. 공중에서도 맞는다(개편안 권고 — 무적 없음). 절대영도 — 착지 뒤 여섯 방향에 큰 꽃잎이 솟는다
  frMoonfall: { key: "Z", name: "월하빙화", cd: 18, reach: 380, air: 1.5, warn: 0.3, footR: 90, footMul: P(60), w: 90, pathMul: P(100), landR: 170, landMul: P(320),
    riseAt: 0.25, riseR: 200, riseMul: P(150), azAt: 0.45, azD: 160, azR: 90, azMul: P(120) },
  // F 설화교체 — 제자리에 얼음 분신을 두고 본체는 고른 쪽으로 미끄러진다. 분신은 직전 이동 방향으로 걷고, 적이 닿으면(공격받으면) 터진다.
  //   3초 안에 다시 누르면 본체와 분신이 자리를 바꾼다. 절대영도 — 분신 둘, 포인터에 가까운 쪽과 바꾼다
  frSwap: { key: "F", name: "설화교체", cd: 9, lock: 0.15, dash: 220, move: 0.15, life: 3, walk: 110, touch: 60, boomR: 110, boomMul: P(150) },
  // H 낙화귀원 — 얼음꽃 · 꽃잎을 모두 거둔다(날아오는 길을 뚫는다). 몸 둘레 큰 꽃이 깨지며 밀어낸다. 36.5℃ 로 돌아오고
  //   최근 8초 동안 체온으로 잃은 체력의 40% 를 되찾는다(최대 체력 20% 까지). 만화동천 중에는 쓸 수 없다. 절대영도 — 냉기 폭발과 큰 꽃이 한 번 더
  frRecall: { key: "H", name: "낙화귀원", cd: 30, lock: 1.0, fly: 0.5, w: 60, passMul: P(30), perFoe: 6, bloomAt: 1.0, r: 220, mul: P(150), kb: 90,
    log: 8, heal: 0.4, healCap: 0.2, azR: 300, azMul: P(200) },
  // G 만화동천 — 1.2초 개방 뒤 절대영도에 묶인 구역(반경 420). 구역 안에서 내가 걸은 길에 얼음꽃, 적이 걸은 길에 서리 흔적(밟으면 둔화).
  //   2(백화유영)를 쓸 수 없는 동안 2 는 구역 꽃으로 순간이동. 초당 0.83% · 회복 0 · 온도 못 바꿈. 다시 누르면 1.2초 납도 뒤 종화 —
  //   남은 얼음꽃 하나에 +8% · 대상의 설화각인 하나에 +40%. 끝나면 36.5℃. 그 전에 체력이 다하면 쓰러진다
  frUlt: { key: "G", name: "만화동천", cd: 90, cast: 1.2, r: 420, openMul: P(200), step: 80, flowerMax: 40, trail: 70, trailLife: 4, trailR: 40, trailSlow: 0.25,
    hopGap: 0.8, endLock: 1.2, endMul: P(300), perFlower: P(8), perMark: P(40) },
  // X 일섬설야(월백 전용 무기) — 0.45초 자세 → 꿰뚫고 지나간 적 둘레에 꽃 → 납도 때 참격. 처음 발도를 피한 적에게는 이어지는 참격이 없다(절대영도도)
  frWeapon: { key: "X", name: "일섬설야", cd: 35, lock: 2, dashFrom: 0.45, dashTo: 0.65, len: 440, w: 100, at: 2, pierceMul: P(80), mul: P(520), shatterMul: P(300), rem: 6 },
};

/* 조작 — 기존 행동 키를 빌린다. 010: 1 · 2 · 3 · 4 · R · Z · F · G 직업 기술, H 전용 무기(X 무기 스킬도 같은 칸 · 같은 대기) */
const ACTS = ["use1", "use2", "bSmash", "bSword", "use5", "adv", "bShot", "advUlt", "bWave"];
export const FL_SLOTS = Object.keys(FL_SKILLS).map((s, i) => ({ s, act: ACTS[i] }));
// 011 — 개편안 키 1 2 3 4 R Z F H G + X(무기). 일섬설야는 무기 스킬 키(X)만
const FR_ACTS = ["use1", "use2", "bSmash", "bSword", "use5", "adv", "bShot", "bWave", "advUlt", "wskill"];
export const FR_SLOTS = Object.keys(FR_SKILLS).map((s, i) => ({ s, act: FR_ACTS[i] }));
export const DC_WEAPON_ACT2 = "wskill";
// 체온 키 — 숫자판 1~8 이 먼저(011 일 때만 기존 숫자판 스킬 · 물약을 멈춘다). 숫자판이 없으면 J K L U Y O N B 차례(기존 행동 칸을 빌린다)
export const FR_TEMP_CODES = ["Numpad1", "Numpad2", "Numpad3", "Numpad4", "Numpad5", "Numpad6", "Numpad7", "Numpad8"];
export const FR_TEMP_ACTS = ["bHook", "bPierce", "bSea", "bLegion", "bOrigin", "bAwake", "bConv", "bVeil"];

// 평타 사거리(히든 계열 표 hiddenFamilyData.js)
export const FL_RANGE = FL_BASIC.range;
export const FR_RANGE = FR_BASIC.range;

// 키 설정 창 칸 — 실제 게임 · 연습장 공통(12월 19일). 011 은 체온 키 여덟도 보인다
export const dcKeys = (job) => job === FLAME_ID ? { slots: FL_SLOTS, skills: FL_SKILLS, fire: FL_BASIC.name }
  : { slots: [...FR_SLOTS, ...FR_TEMP_ACTS.map((act, i) => ({ s: `temp${i}`, act }))],
    skills: { ...FR_SKILLS, ...Object.fromEntries(FR_TIERS.map((q, i) => [`temp${i}`, { name: `체온 ${q.c}` }])) }, fire: FR_BASIC.name };
