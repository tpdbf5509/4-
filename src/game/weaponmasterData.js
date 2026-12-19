/* ── 히든 직업 Weapon Master 008(웨폰마스터) — 수치는 모두 여기 한 곳(12월 6일, 최종 기획서 v8 · 계승 무기 스킬표 · 전설 무기 각성 통합 기획서) ─────────────
   규칙은 weaponmasterJob.js, 그림은 weaponmasterArt.js, 시트 규격은 weaponmasterPxData.js.
   12월 15일 실제 게임(WEAPONMASTER.live) — 획득 루트 「산에 남은 검」 계승 · 유일 규칙 · 각성 시험 · 스냅샷 영웅 줄 71 · 72 · 관리자 /웨폰마스터. 대장장이 시험은 아직 없다.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. */

export const WEAPONMASTER_NAME = "Weapon Master 008";
export const WEAPONMASTER_TITLE = "웨폰마스터";
export const WEAPONMASTER_ID = "weaponmaster";

export const WEAPONMASTER = {
  live: true,        // 12월 15일 사용자 「실제게임에 키츠네랑 웨폰마스터 적용해줘」. false 면 연습장 · 테스트 서버에서만
  slotMax: 8,        // 기획서 5장 — 손에 든 한 자루까지 8개
  sandboxSlotMax: 16, // 격자 연습장은 무기 16종을 모두 넣어 본다(12월 7일 사용자 「연습장에서는 무기 전부 다 넣어줘」) — 9번부터는 키 없이 칸을 눌러 쓴다
  fight: 5,          // 전투 상태 — 마지막으로 치거나 맞은 뒤 이 초 동안은 슬롯 편집을 막는다(정한 값)
  out: 0.18,         // 슬롯 명령 — 등 뒤 자리에서 시전 자리까지 날아가는 시간(정한 값)
  back: 0.32,        // 기술을 마치고 자기 자리로 돌아오는 시간(정한 값)
};

/* 피해 — 기획서 「공격력 대비 %」. 100% = 기준 피해 × 2.0(레비아탄 · 마술사 평타와 같은 자리, 부록 C 「레비아탄 스킬 체계에 맞춤」) */
export const WM_BASE_MUL = 2.0;
const P = (pct) => (pct / 100) * WM_BASE_MUL;

// 색 — 검 은백 · 활 금빛 · 지팡이 진홍(스킬표 색상 구성). 화면 글자색은 톤다운
export const WM_COLORS = { silver: "#dfe6ee", steel: "#8fa3c0", gold: "#e8c987", amber: "#d4b26a", crimson: "#c9423a", ember: "#f09a6a", text: "#ece3cf", dim: "#c9c0ad", warn: "#f0dcb4" };

/* 평타 — 손에 든 무기 종류를 따른다(기획서 5장 「직접 장착한 무기에 따라 평타가 바뀐다」). 기획에 수치가 없어 모두 정한 값.
   검: 앞쪽 부채꼴 베기 · 활: 가장 가까운 적에게 화살 한 발 · 지팡이: 마탄 한 발(맞은 자리 둘레 splash) */
export const WM_BASIC = {
  sword: { name: "검 베기", gap: 0.42, r: 175, arc: 130, mul: P(110), swing: 0.22 },
  bow: { name: "화살", gap: 0.5, range: 560, speed: 1500, mul: P(100), swing: 0.18 },
  staff: { name: "마탄", gap: 0.55, range: 500, speed: 950, splash: 55, mul: P(105), swing: 0.2 },
};
export const WM_RANGE = WM_BASIC.bow.range;   // 히든 계열 사거리 표(가장 먼 평타)

/* ── 계승 무기 스킬(스킬표 원문 + 부록 C 정한 값) ── */
// 검 일섬·천단 — 마우스 방향 450px 돌진, 최초 참격 1 + 후속 6(마지막은 거대한 수평 참격 · 넉백), 경직 0.3초, 손에서 쓰면 무적 0.25초
export const WM_SEVER = { name: "일섬·천단", cd: 10, len: 450, w: 110, dash: 0.16, inv: 0.25, stun: 0.3,
  first: P(80), follow: [50, 50, 50, 50, 50, 170].map(P), at0: 0.34, gap: 0.1,
  lastW: 190, kb: 140 };   // 경로 폭 110 · 마지막 참격 폭 190 · 넉백 140 은 정한 값
// 활 천궁의 낙인 — 준비 0.5초, 사거리 1000 관통 화살, 먼저 관통한 8명에게 낙인 1초, 낙인마다 후속 화살 5발, 최초 적중 슬로우 25% 2초
export const WM_BRAND = { name: "천궁의 낙인", cd: 14, prep: 0.5, len: 1000, w: 70, speed: 2600, max: 8,
  mark: 1, rain: 5, rainAt: 0.45, rainGap: 0.12, first: P(90), each: P(80), slow: 0.25, slowT: 2 };   // 화살 폭 70 · 속도 · 낙하 시작 0.45초는 정한 값
// 지팡이 트리니티 캐논 — 준비 0.8초(마우스를 따라가다 발사 순간 고정), 2초 동안 0.2초마다 10회, 길이 1200 · 폭 140 관통, 슬로우 30% 2초, 마지막 넉백
export const WM_TRINITY = { name: "트리니티 캐논", cd: 15, prep: 0.8, fire: 2, gap: 0.2, n: 10, len: 1200, w: 140, mul: P(60),
  slow: 0.3, slowT: 2, kb: 120, fade: 0.4, end: 3.5, rings: [300, 210, 120] };   // 넉백 120 은 정한 값

/* ── 무기 — 계승 셋 + 상점 전설 무기 13종의 각성판(통합 기획서 1절). 이름 백철검 · 반월궁 · 홍선장은 제안(확인 대기).
   kind 는 손에 들었을 때 평타 · 그릴 자리. sk 는 슬롯 명령 · 손에서 쓰는 기술. base 는 원래 상점 무기 id(구매 · 거래 제한 기준). art 는 weapons/<id>.webp */
export const WM_WEAPONS = [
  { id: "wm_sword", kind: "sword", name: "백철검", sk: "sever", inherit: 1, color: WM_COLORS.silver },
  { id: "wm_bow", kind: "bow", name: "반월궁", sk: "brand", inherit: 1, color: WM_COLORS.gold },
  { id: "wm_staff", kind: "staff", name: "홍선장", sk: "trinity", inherit: 1, color: WM_COLORS.crimson },
  { id: "aw_frost", base: "frost", kind: "sword", name: "빙결의 서약", skName: "영겁의 빙하", cd: 12, color: "#9fd4f0" },
  { id: "aw_flame", base: "flame", kind: "sword", name: "홍련의 재앙", skName: "겁화난무", cd: 14, color: "#e0603a" },
  { id: "aw_star", base: "star", kind: "sword", name: "아스트라", skName: "성해검진", cd: 18, color: "#9fb8f0" },
  { id: "aw_shadow", base: "shadow", kind: "sword", name: "흑멸", skName: "멸계의 연격", cd: 10, color: "#9a6ad0" },
  { id: "aw_holy", base: "holy", kind: "sword", name: "여명의 단죄", skName: "천상의 심판", cd: 10, color: "#f0dca0" },
  { id: "aw_lava_bow", base: "lava_bow", kind: "bow", name: "마그마 피어서", skName: "홍련 관통", cd: 8, color: "#e07040" },
  { id: "aw_shadow_bow", base: "shadow_bow", kind: "bow", name: "흑영궁", skName: "망령의 추격", cd: 8, color: "#8a5ab8" },
  { id: "aw_star_bow", base: "star_bow", kind: "bow", name: "황도십이궁", skName: "십이성좌", cd: 20, color: "#8fb0e8" },
  { id: "aw_gold_bow", base: "gold_bow", kind: "bow", name: "솔라리스", skName: "황금천익", cd: 10, color: "#f0d08a" },
  { id: "aw_flame_staff", base: "flame_staff", kind: "staff", name: "헬리오스", skName: "태양의 추락", cd: 22, color: "#f08a4a" },
  { id: "aw_thunder_staff", base: "thunder_staff", kind: "staff", name: "뇌신의 홀", skName: "천뢰의 감옥", cd: 20, color: "#8ab8f0" },
  { id: "aw_galaxy_staff", base: "galaxy_staff", kind: "staff", name: "이벤트 호라이즌", skName: "사건의 지평선", cd: 25, color: "#a080e0" },
  { id: "aw_holy_staff", base: "holy_staff", kind: "staff", name: "세라핌의 홀", skName: "천상의 심판대", cd: 25, color: "#f0e0a8" },
];
export const WM_BY_ID = Object.fromEntries(WM_WEAPONS.map((w) => [w.id, w]));

/* ── 각성 검 5종(통합 기획서 3장 + 부록 D, 12월 6일 3단계) ─────────────
   피해 mul 은 기존 전설 무기 스킬과 같은 자리(기준 피해 × 스탯 배율 × mul). 통합 기획서 「기존 스킬 총 피해 × 목표 배율」로 맞췄다.
     빙판길 0.45 × 8 = 3.6 → ×2.5 = 9 · 화염베기 5.04 → ×2.8 ≈ 14.1 · 유성 낙하(별빛 100 안팎 ≈ 4) → ×2.5 ≈ 10
     종말의 연격 한 세트 0.5 + 0.55 + 1.05 = 2.1 → ×2.5 ≈ 5.25 · 심판의 반격 1.6 + 내려치기 3(또는 밀어내기 1.8) → ×3
   부록 D: 슬롯 키로만 · 재입력 단계는 손에서만 · 장판은 무기가 돌아와도 남는다 · 패시브는 손에 든 동안만.
   기획서에 없는 시간 · 폭 · 거리는 정한 값(주석 「정한 값」). */
export const WM_AW = {
  // 빙결의 서약 — 영겁의 빙하: 앞 150 자리에 반경 280 빙판 6초, 0.5초마다 12회 · 슬로우 60%, 끝에 얼음 결정 폭발
  aw_frost: { cd: 12, ahead: 150, r: 280, slamAt: 0.25, dur: 6, tick: 0.5, n: 12, mul: 0.5, slow: 0.6, slowT: 0.7,
    end: 3, rise: 0.6,                                // 마지막 폭발 mul · 결정이 솟는 시간(정한 값)
    passive: { per: 0.5, max: 2, amt: 0.3 } },        // 서리의 흔적 — 손에서 검 평타가 맞으면 0.5초씩 쌓여 최대 2초(느려지는 양 30% 는 정한 값)
  // 홍련의 재앙 — 겁화난무: 둘레 20회 참격 → 내려찍어 광역 폭발. 불똥 15(손에서만)
  aw_flame: { cd: 14, r: 170, n: 20, gap: 0.067, mul: 0.5, endAt: 1.55, endR: 240, end: 4.1, embers: 15, reach: 420,   // 참격 반경 170 · 폭발 반경 240 · 슬롯 날아가는 거리 420 은 정한 값
    passive: { need: 3, max: 30, r: 150, mul: 2.2 } },    // 잔불 수확 — 불똥 3개면 다음 평타에 불꽃 회오리(기존 수치)
  // 아스트라 — 성해검진: 지점 반경 300 · 4초 · 별빛 검 12자루 회전 참격(슬로우 30%) → 중앙 돌진 십자 섬광
  aw_star: { cd: 18, reach: 450, r: 300, prep: 0.5, dur: 4, tick: 0.25, mul: 0.4, slow: 0.3, slowT: 0.4, swords: 12, end: 3.6, endAt: 0.35 },   // 준비 0.5 · 마지막 돌진 0.35 · 지정 거리 450 은 정한 값
  // 흑멸 — 멸계의 연격: 손에서 10초 동안 평타마다 3단 연격(공속 +75% · 평타 사거리 ×1.5). 슬롯은 3단 한 세트(부록 D 4)
  aw_shadow: { cd: 10, dur: 10, aspd: 0.75, rangeMul: 1.5, r: 260, arc: 1.25, mul1: 1.25, stun1: 0.5, mul2: 1.4, push: 130, mul3: 2.6, slamR: 225, slamAt: 70,
    reach: 400, setGap: 0.28 },                       // 슬롯 — 날아가는 거리 400 · 세 타 간격 0.28초는 정한 값
  // 여명의 단죄 — 천상의 심판: 반격 자세 1초, 막으면 신성 충격파 → (손에서만) 1.5초 안에 같은 키 = 대검 낙하, 평타 = 신성 검기
  aw_holy: { cd: 10, stance: 1, r: 180, mul: 4.8, stun: 0.4, inv: 0.3, gap: 1.5, refund: 0.5,
    fall: { reach: 300, ahead: 130, r: 200, at: 0.45, mul: 9, stun: 0.6 },
    wave: { len: 420, w: 110, mul: 5.4, kb: 200, speed: 1400 } },   // 낙하 0.45초 · 검기 폭 110 · 넉백 200 은 정한 값

  /* 각성 활 4종(통합 기획서 4장, 12월 6일 3단계-2). 기존 총 피해: 관통 연사 1.6 + 2.8 ≈ 4.4 · 잔영 추격 2.2 + 잔영 1.2 = 3.4 ·
     성좌 관통 최대 2.4 × 2.5 = 6 · 비상 연계 1.4 + 1.4 + 부채꼴 약 2.2 = 5 → 배율 2.5 · 2.8 · 3 · 2.8 */
  // 마그마 피어서 — 홍련 관통: 첫 화살(피할 수 있다) → 맞으면 1.5초 안에 다시(손에서만) 대형 용암 화살 · 경로 폭발 · 용암 지대 3초
  aw_lava_bow: { cd: 8, v: 1100, range: 560, hitR: 28, mul1: 2.5, gap: 1.5,
    len: 620, w: 70, mul2: 4.5, boom: 5, boomGap: 0.08, boomR: 70, boomMul: 0.9,   // 폭발 5번 · 반경 70 · 지대 폭 70 은 정한 값
    lava: 3, tick: 0.5, lavaMul: 0.35,
    passive: { max: 3, fade: 3, bonus: 1.6 } },      // 관통 표식 — 손에서 화살을 이어 맞히면 최대 3, 3이면 강화 화살 +60%(기존 수치)
  // 흑영궁 — 망령의 추격: 첫 화살 맞으면 0.8초 띄움(경직) → 둘레 분신 4이 차례로 쏘고 마지막에 암흑 폭발
  aw_shadow_bow: { cd: 8, v: 900, range: 520, hitR: 32, mul: 2.5, air: 0.8,
    clones: 4, cloneR: 150, at0: 0.25, gap: 0.15, cloneMul: 1.2, boomR: 110, boomMul: 2.2 },   // 분신 거리 150 · 간격 0.15 · 폭발 반경 110 은 정한 값
  // 황도십이궁 — 십이성좌: 지점 반경 400 · 별자리 12에서 한 발씩(흩어 겨눔, 보스만 있으면 집중) → 13번째 2배 화살
  aw_star_bow: { cd: 20, reach: 500, r: 400, prep: 0.9, gap: 0.12, n: 12, mul: 1.3, last: 2.6, lastAt: 0.3, hitR: 45 },   // 준비 0.9 · 간격 0.12 는 정한 값
  // 솔라리스 — 황금천익: 1 뒤로 도약하며 화살 → 2(손, 1.2초 안) 앞으로 날며 연속 화살 → 3(두 단계 다 맞으면, 1.2초 안) 날아올라 화살 15발
  aw_gold_bow: { cd: 10, back: 190, time: 0.25, fwd: 150, gap: 1.2, range: 520, v: 1000, hitR: 28,
    mul1: 2.8, n2: 3, gap2: 0.1, mul2: 1, n3: 15, gap3: 0.05, mul3: 0.55, rise: 0.3, spread: 70 },   // 2단계 3발 · 3단계 퍼짐 70 은 정한 값

  /* 각성 지팡이 4종(통합 기획서 5장, 모두 새 기술, 12월 6일 3단계-3). 기존 총 피해: 화염방사 가까이 약 3.5 · 전류 방출 2.2 + 전류 폭발 약 2.8 ·
     차원 붕괴 2 + 균열 평타 1.5 + 균열 0.8 · 성역 방출 보호막 가득 1.5 + 2.4 → 배율 2.8 · 2.5 · 3 · 2.8 */
  // 헬리오스 — 태양의 추락: 지점 지정, 준비 1.5초 뒤 반경 380 폭발 · 넉백, 5초 화염 지대(화상 · 슬로우 25%)
  aw_flame_staff: { cd: 22, reach: 520, prep: 1.5, r: 380, mul: 5, kb: 150, zone: 5, tick: 0.5, zoneMul: 0.4, slow: 0.25, slowT: 0.6 },   // 지정 거리 520 · 넉백 150 은 정한 값
  // 뇌신의 홀 — 천뢰의 감옥: 반경 300 육각 결계 3초, 0.25초마다 12회(경직 0.1초) → 중앙 집중 낙뢰
  aw_thunder_staff: { cd: 20, reach: 480, r: 300, at0: 0.35, dur: 3, gap: 0.25, n: 12, mul: 0.6, stun: 0.1, end: 5.3, endR: 160, endAt: 0.25 },   // 결계 세우는 0.35초 · 낙뢰 반경 160 은 정한 값
  // 이벤트 호라이즌 — 사건의 지평선: 흡인 반경 450 · 3.5초, 슬로우 50% · 가까울수록 세게 끌어당김 → 폭발(중심 +40%, 바깥 넉백)
  aw_galaxy_staff: { cd: 25, reach: 480, r: 450, dur: 3.5, tick: 0.25, mul: 0.5, slow: 0.5, slowT: 0.4, pull: [90, 260], end: 5, core: 1.4, coreR: 120, kb: 180 },   // 끌어당김 초당 90 → 260 · 중심 반경 120 은 정한 값
  // 세라핌의 홀 — 천상의 심판대: 반경 350, 작은 신성 광선 8회 → 거대한 광선(일반 몹 기절 1초 · 넉백)
  aw_holy_staff: { cd: 25, reach: 480, r: 350, at0: 0.7, gap: 0.18, n: 8, beamR: 80, mul: 0.8, endAt: 0.45, end: 4.5, stun: 1, kb: 140 },   // 광선 반경 80 · 간격 0.18 은 정한 값
};
export const WM_SKILLS = { sever: WM_SEVER, brand: WM_BRAND, trinity: WM_TRINITY };
// 무기의 기술 이름 · 대기
export const wmSkillName = (w) => (w.sk ? WM_SKILLS[w.sk].name : w.skName);
export const wmSkillCd = (w) => (w.sk ? WM_SKILLS[w.sk].cd : w.cd);
export const wmAwReady = (w) => !!WM_AW[w.id];   // 기술이 만들어진 각성 무기(3단계 차례로)
// 연습장 처음 슬롯 — 계승 세 자루(정한 값)
export const WM_START = ["wm_sword", "wm_bow", "wm_staff"];

/* 조작 — 슬롯 1~8 은 기존 행동 키를 빌린다(1 · 2 · 3 · 4 · R · F · H · J). 원형 메뉴는 Z(전직 스킬 키). 정한 값 */
export const WM_KEYS = ["use1", "use2", "bSmash", "bSword", "use5", "bShot", "bWave", "bHook"];
export const WM_MENU_ACT = "adv";
// 키 설정 창에 넘기는 모양 — 안 넘기면 일반 직업 행동만 보여 키를 못 바꿨다(12월 19일)
export const WM_KEY_HIDDEN = { slots: [...WM_KEYS.map((act, s) => ({ s, act })), { s: "menu", act: WM_MENU_ACT }],
  skills: { ...Object.fromEntries(WM_KEYS.map((_, i) => [i, { name: `무기 슬롯 ${i + 1}` }])), menu: { name: "무기 메뉴" } }, fire: "평타" };

/* ── 직업 레벨 · 연마(12월 11일 사용자 「직업 레벨과 연마 레벨 만들어줘 · 연마는 검 활 지팡이」) ─────────────
   경험치 · 연마 오름 폭은 레비아탄(LV_JOB)과 같은 공통 값(정한 값). 직업 레벨은 몹 처치로, 연마는 그 종류 무기의 평타 · 기술이
   몹 · 사람에게 맞으면 시전당 +10(허수아비 제외). 각성 무기도 종류(검 · 활 · 지팡이)를 따른다.
   효과(12월 15일 사용자 「웨폰마스터의 직업레벨 연마효과 만들자」 — 기획서에 값이 없어 정한 값, fx):
     직업 레벨마다 모든 무기 피해 +0.1%(200 → +20%) · 연마 레벨마다 그 종류 무기 피해 +0.6%(50 → +30%) ·
     연마 25 · 50 에 그 종류 무기 기술 대기 −10% · −20%. 기술을 잠그지 않는다(무기마다 기술이 달라 해금 표가 맞지 않는다) */
export const WM_JOB = {
  maxLv: 200,
  xp: { base: 10, per: 1, mob: 1, boss: 10, raid: 20, perMin: 120 },
  train: { max: 50, base: 100, per: 20, cast: 10 },
  fx: { lvDmg: 0.001, trDmg: 0.006, cd: [[25, 0.1], [50, 0.2]] },
};
export const WM_TRAIN_KINDS = ["sword", "bow", "staff"];
export const WM_TRAIN_NAMES = ["검 연마", "활 연마", "지팡이 연마"];

/* 직업 레벨 · 연마 효과(12월 15일) — J = { lv, tr: [[연마 레벨, 경험치] × 3] }, kind = sword · bow · staff.
   판정(weaponmasterJob.js strike · slotCommand)과 화면(HiddenStat · 스킬 설명 창)이 같은 식을 쓴다 */
const trLv = (J, kind) => { const q = J && Array.isArray(J.tr) && J.tr[WM_TRAIN_KINDS.indexOf(kind)]; return (q && +q[0]) || 0; };
export const wmLvDmg = (J) => Math.max(0, Math.min(WM_JOB.maxLv, (J && +J.lv) || 1)) * WM_JOB.fx.lvDmg;
export const wmTrDmg = (J, kind) => trLv(J, kind) * WM_JOB.fx.trDmg;
export const wmDmgMul = (J, kind) => (1 + wmLvDmg(J)) * (1 + wmTrDmg(J, kind));
export const wmCdCut = (J, kind) => { const l = trLv(J, kind); let c = 0; for (const [at, v] of WM_JOB.fx.cd) if (l >= at) c = v; return c; };
