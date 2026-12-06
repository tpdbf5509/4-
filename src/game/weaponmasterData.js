/* ── 히든 직업 Weapon Master 008(웨폰마스터) — 수치는 모두 여기 한 곳(12월 6일, 최종 기획서 v8 · 계승 무기 스킬표 · 전설 무기 각성 통합 기획서) ─────────────
   규칙은 weaponmasterJob.js, 그림은 weaponmasterArt.js, 시트 규격은 weaponmasterPxData.js.
   12월 6일 격자 연습장(?sandbox)에만 — 획득 루트 · 유일 계승 · 대장장이 시험 · 각성 퍼즐은 아직 없다(WEAPONMASTER.live = false).
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에 적지 않는다. */

export const WEAPONMASTER_NAME = "Weapon Master 008";
export const WEAPONMASTER_TITLE = "웨폰마스터";
export const WEAPONMASTER_ID = "weaponmaster";

export const WEAPONMASTER = {
  live: false,       // false 면 격자 연습장에서만 켜진다
  slotMax: 8,        // 기획서 5장 — 손에 든 한 자루까지 8개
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

/* ── 무기 — 계승 셋 + 상점 전설 무기 13종의 각성판(통합 기획서 1절). 이름 천단검 · 낙인궁 · 삼륜장은 제안(확인 대기).
   kind 는 손에 들었을 때 평타 · 그릴 자리. sk 는 슬롯 명령 · 손에서 쓰는 기술. base 는 원래 상점 무기 id(구매 · 거래 제한 기준). art 는 weapons/<id>.webp */
export const WM_WEAPONS = [
  { id: "wm_sword", kind: "sword", name: "천단검", sk: "sever", inherit: 1, color: WM_COLORS.silver },
  { id: "wm_bow", kind: "bow", name: "낙인궁", sk: "brand", inherit: 1, color: WM_COLORS.gold },
  { id: "wm_staff", kind: "staff", name: "삼륜장", sk: "trinity", inherit: 1, color: WM_COLORS.crimson },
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
export const WM_SKILLS = { sever: WM_SEVER, brand: WM_BRAND, trinity: WM_TRINITY };
// 무기의 기술 이름 · 대기 — 각성 기술은 아직 없다(3단계)
export const wmSkillName = (w) => (w.sk ? WM_SKILLS[w.sk].name : w.skName);
export const wmSkillCd = (w) => (w.sk ? WM_SKILLS[w.sk].cd : w.cd);
// 연습장 처음 슬롯 — 계승 세 자루(정한 값)
export const WM_START = ["wm_sword", "wm_bow", "wm_staff"];

/* 조작 — 슬롯 1~8 은 기존 행동 키를 빌린다(1 · 2 · 3 · 4 · R · F · H · J). 원형 메뉴는 Z(전직 스킬 키). 정한 값 */
export const WM_KEYS = ["use1", "use2", "bSmash", "bSword", "use5", "bShot", "bWave", "bHook"];
export const WM_MENU_ACT = "adv";
