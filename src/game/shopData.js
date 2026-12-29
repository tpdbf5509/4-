import { pz, pzA } from "./plazaLayout.js";   // 광장 새 배치(11월 28일) — 테스트 서버 먼저
import { STORM_WEAPONS } from './stormWeaponData.js';
import { XMAS_WEAPONS } from './xmasGearData.js';   // 크리스마스 무기 6종 — 양말로만 산다(hold)
import { WORLD_WEAPONS, VOID_WEAPONS, TURTLE_WEAPONS } from "./worldEquipmentData.js";
import { BLOOD_GUN_ITEM } from "./bloodGunData.js";
import { WY_WEAPON_ITEM } from "./wyvernData.js";
import { NC_WEAPON_ITEM } from "./necroData.js";   // Necromancer 004 전용 그림자 낫(11월 20일 — 격자 연습장에서만 든다)   // Wyvern Knight 006 전용 아르카디온(11월 18일 — 격자 연습장에서만 든다)
import { JOB_SKILLS } from "./skillData.js";
import { bagExtra } from "./junkData.js";
import { DEEP_MAPS } from "./deepData.js";
import { HIGH_IDS } from "./highData.js";
/* ── RPG 광장 상점 설정 ─────────────────────────────────────
   가격 · 확률 · 제한 수치를 모두 여기 한 곳에 모은다. 밸런스를 바꿀 때는 이 파일만 고치면 된다.
   화폐는 기존 "코인"을 그대로 쓴다.
   스탯 수치는 스탯 창에 보이는 값과 같은 단위다(물리력 10 · 체력 100 · 치명타 확률 5 = 5%). */

/* 광장 상점 다섯 곳 — 자리(x, y)는 광장 맵 좌표(바닥 그림의 꽃밭 · 바위를 비켜 둔 풀밭). 가까이 가서 대화 키(E)를 누르면 창이 열린다. */
// 11월 1일 — 노점 일곱을 광장 위쪽에 한 줄로 세웠다(y 310, 간격 약 165). 아래쪽 빈 땅은 심연의 탑 입구가 쓴다
export const SHOPS = [
  { id: "weapon", name: "무기상점", keeper: "대장장이", ...pz("weapon", 135, 310), color: "#b98a6a", line: "좋은 무기는 사냥을 바꾸지." },
  { id: "skill", name: "스킬 상점", keeper: "현자", ...pz("skill", 465, 310), color: "#8a9ac2", line: "익힐 준비가 되었는가?" },
  { id: "potion", name: "물약 상점", keeper: "약사", ...pz("potion", 1335, 310), color: "#8fb59a", line: "다치면 언제든 오게." },
  { id: "casino", name: "도박장", keeper: "딜러", ...pz("casino", 1665, 310), color: "#c29a8a", line: "운을 시험해 보시겠어요?" },
  // 무기 강화소 — 강화석으로 무기를 +1 ~ +30 까지 올리고, 보스가 떨군 재료를 판다. 확률 · 값은 itemData.js
  // 주문서 상점 — 지역 워프권을 판다(SCROLLS). 가방(I)의 "주문서" 탭에서 쓴다
  { id: "scroll", name: "주문서 상점", keeper: "필경사", ...pz("scroll", 1170, 310), color: "#9fb0a0", line: "먼 길도 한 장이면 충분하지요." },
  { id: "forge", name: "무기 강화소", keeper: "강화 장인", ...pz("forge", 300, 310), color: "#a3907c", line: "강화석만 있으면 무기를 더 단단하게 해 주지." },
  // 잡동산이 상점 — 가방 넓히기 · 사냥터 보스 재료 사고팔기(junkData.js)
  { id: "junk", name: "잡동산이 상점", keeper: "잡화상", ...pz("junk", 1500, 310), color: "#b0a088", line: "쓸 만한 건 다 있다네. 가방도 넓혀 주지." },
  // 황금 진열장 상점(11월 27일) — 오닉스로 장신구 · 칭호 · 특수 제품을 판다(onyxData.js). 사냥문 길 아래 오른쪽 풀밭(정한 자리)
  { id: "onyx", name: "황금 진열장 상점", keeper: "감정사", ...pz("onyx", 1650, 870), color: "#c9a96a", line: "진열장에 든 것은 오닉스로만 내드립니다.", ox: 1 },
];
export const SHOP_REACH = 110;            // 이만큼 가까우면 상점을 쓸 수 있다

/* 하루의 기준 — 한국 시간 자정에 바뀐다 */
export const DAY_TZ_HOURS = 9;

/* ── 무기 ──────────────────────────────────────────────── */
// 종류마다 올려 주는 주 스탯. mul 은 같은 단계 · 등급에서 주는 양의 배율, price 는 값의 배율
export const WEAPON_TYPES = [
  { id: "sword", name: "검", stat: "str", mul: 1, price: 1 },
  { id: "axe", name: "도끼", stat: "str", mul: 1.1, price: 1.1 },
  { id: "staff", name: "지팡이", stat: "int", mul: 1, price: 1 },
  { id: "tome", name: "마도서", stat: "int", mul: 1.1, price: 1.1 },
  { id: "dagger", name: "단검", stat: "crit", mul: 0.6, price: 1 },     // 치명타 확률은 상한(80%)이 있어 적게 준다
  { id: "great", name: "대검", stat: "cdmg", mul: 0.8, price: 1 },
  { id: "bow", name: "활", stat: "str", mul: 1, price: 1 },             // 궁수 공격력과 같은 물리력
  // 전직 무기 — 총사 · 소환술사가 전직할 때 받는다(advData.js gear). adv 가 붙은 종류는 특가 · 랜덤 상자에 나오지 않는다
  { id: "gun", name: "총", stat: "str", mul: 1, price: 1, adv: 1 },
  { id: "grim", name: "소환서", stat: "int", mul: 1.1, price: 1.1, adv: 1 },
];
// 등급 — mul 은 스탯 배율, price 는 값 배율
export const GRADES = [
  { id: 0, name: "일반", mul: 1, price: 1 },
  { id: 1, name: "고급", mul: 1.3, price: 2 },
  { id: 2, name: "희귀", mul: 1.7, price: 4 },
  { id: 3, name: "영웅", mul: 2.2, price: 8 },
  { id: 4, name: "전설", mul: 3, price: 16 },
];
// 단계 — 10레벨마다 무기 단계가 오른다. 단계의 레벨이 곧 레벨 제한이다.
// 상점에서 단계별로 고르는 목록은 없다. 오늘의 특가 · 랜덤 상자가 내 레벨 단계의 무기를 준다.
export const WEAPON_TIERS = [1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
export const WEAPON = {
  pts: 2,                // 1단계 일반 무기가 주는 양 — 스탯 포인트로 셈한 값(물리력이면 포인트당 2라 +4)
  ptsPerTier: 3,         // 단계마다 늘어나는 포인트
  price: 100,            // 1단계 일반 무기 값
  priceGrow: 1.6,        // 단계마다 값이 이만큼 곱해진다
  sellRate: 0.4,         // 되팔면 산 값의 40%
  bagMax: 30,            // 가방에 넣을 수 있는 무기 수
  adminBagMax: 500,      // 관리자 가방 — 사실상 무제한. 가방은 바뀔 때 스냅샷에 통째로 실려 너무 크면 메시지가 무거워진다
};
export const weaponCap = (h) => (h && h.admin ? WEAPON.adminBagMax : WEAPON.bagMax + bagExtra(h && h.bag));   // 이 사람이 가방에 넣을 수 있는 무기 수 — 잡동산이 상점에서 넓힌 칸(junkData.js)을 더한다
/* 직업과 맞지 않는 무기 — 무기 종류를 검 · 활 · 마법봉 셋으로 묶는다(전사 검 · 궁수 활 · 마법사 마법봉).
   다른 묶음의 무기를 들면 등급 · 강화 · 스탯과 상관없이 한 대 피해가 dmg 로 고정되고 치명타도 없다. */
export const WEAPON_FAMILY = { sword: "sword", axe: "sword", dagger: "sword", great: "sword", staff: "staff", tome: "staff", bow: "bow", gun: "bow", grim: "staff" };   // 총은 궁수 · 소환서는 마법사 묶음
export const JOB_FAMILY = { warrior: "sword", archer: "bow", mage: "staff" };
export const OFF_HAND = { dmg: { sword: 45, bow: 35, staff: 40 } };   // 기획 값 — 검 45 · 활 35 · 마법봉 40

/* 특별 무기 — 이름과 그림이 있는 무기. 무기상점에서 코인으로 바로 산다(같은 무기는 한 자루만). 오늘의 특가 · 랜덤 상자에서도 나온다.
   lv 는 레벨 제한(무기 단계 가운데 하나), g 는 등급, stat 은 올리는 스탯.
   올리는 양 · 값은 같은 단계 · 등급의 일반 무기에 SPECIAL 배율을 곱한다. art 는 public/assets/game/rpg/weapons/<art>.webp */
export const SPECIAL = { mul: 1.25, price: 1.5 };
// amt 가 있으면 올리는 양을 셈하지 않고 그 값으로 둔다(전설 무기 스킬 기획 값). 무기 스킬은 skillData.js WEAPON_SKILLS
export const SPECIALS = [
  ...STORM_WEAPONS,
  ...XMAS_WEAPONS,
  { id: "clockwork", name: "태엽검", t: "sword", lv: 10, g: 3, stat: "str", art: "clockwork" },
  { id: "forest", name: "숲의 검", t: "sword", lv: 20, g: 3, stat: "hp", art: "forest" },
  { id: "coral", name: "산호검", t: "sword", lv: 30, g: 3, stat: "int", art: "coral" },
  { id: "viper", name: "독사 단검", t: "dagger", lv: 40, g: 3, stat: "crit", art: "viper" },
  { id: "thunder", name: "번개검", t: "sword", lv: 50, g: 3, stat: "str", art: "thunder" },
  { id: "frost", name: "서리검", t: "sword", lv: 60, g: 4, stat: "crit", amt: 20, art: "frost" },
  { id: "flame", name: "화염검", t: "sword", lv: 70, g: 4, stat: "str", art: "flame" },
  { id: "star", name: "별의 검", t: "sword", lv: 80, g: 4, stat: "int", amt: 200, art: "star" },
  { id: "shadow", name: "암흑검", t: "great", lv: 90, g: 4, stat: "cdmg", amt: 80, art: "shadow" },
  { id: "holy", name: "신성검", t: "sword", lv: 100, g: 4, stat: "str", amt: 300, art: "holy" },   // 물리력 200 → 300(10월 21일)
  // 지팡이 — 마법사 공격력인 마법력을 올린다
  { id: "moon_staff", name: "초승달 지팡이", t: "staff", lv: 10, g: 3, stat: "int", art: "moon_staff" },
  { id: "ice_staff", name: "얼음 수정 지팡이", t: "staff", lv: 20, g: 3, stat: "int", art: "ice_staff" },
  { id: "skull_staff", name: "해골 지팡이", t: "staff", lv: 40, g: 3, stat: "int", art: "skull_staff" },
  { id: "flame_staff", name: "화염 지팡이", t: "staff", lv: 60, g: 4, stat: "int", amt: 150, art: "flame_staff" },
  { id: "thunder_staff", name: "번개 지팡이", t: "staff", lv: 70, g: 4, stat: "int", amt: 170, art: "thunder_staff" },
  { id: "galaxy_staff", name: "은하 지팡이", t: "staff", lv: 90, g: 4, stat: "int", amt: 200, art: "galaxy_staff" },
  { id: "holy_staff", name: "신성 지팡이", t: "staff", lv: 100, g: 4, stat: "int", amt: 240, art: "holy_staff" },
  // 획득처를 정하기 전(hold) — 상점 · 특가 · 랜덤 상자 · 관리자 자동 지급에 나오지 않는다. 관리자 /지급 으로만 받는다(10월 26일)
  { id: "fury_staff", name: "적룡 지팡이", t: "staff", lv: 100, g: 4, stat: "int", amt: 260, art: "fury_staff", hold: 1 },
  NC_WEAPON_ITEM,   // 그림자 낫(11월 20일) — Necromancer 004 전용(hj). hold 라 어디서도 얻지 못한다
  WY_WEAPON_ITEM,   // 아르카디온(11월 18일) — Wyvern Knight 006 전용(hj). hold 라 관리자 /지급 목록에 없다. 11월 25일부터 /와이번나이트 <이름> 아르카디온 으로만 준다
  BLOOD_GUN_ITEM,   // 크림슨 레퀴엠(11월 13일) — 전용 스킬 혈계 추격(bloodGunData.js). 얻는 곳을 정하기 전이라 hold
  // 활 — 궁수 공격력인 물리력을 올린다. 초보 궁수가 살 활이 50레벨까지 없어 레벨 · 값을 낮췄다(10월 21일).
  // 번개 활 Lv 50 → 20(올리는 양도 20레벨 몫). 전설 활은 한 단계씩 낮추고(값도 그만큼 싸진다) 올리는 양은 예전 그대로 amt 로 둔다
  { id: "thunder_bow", name: "번개 활", t: "bow", lv: 20, g: 3, stat: "str", art: "thunder_bow" },
  { id: "lava_bow", name: "용암 활", t: "bow", lv: 50, g: 4, stat: "str", amt: 150, art: "lava_bow" },     // 예전 Lv 60
  { id: "shadow_bow", name: "그림자 활", t: "bow", lv: 70, g: 4, stat: "str", amt: 196, art: "shadow_bow" }, // 예전 Lv 80
  { id: "star_bow", name: "별자리 활", t: "bow", lv: 80, g: 4, stat: "str", amt: 218, art: "star_bow" },     // 예전 Lv 90
  { id: "gold_bow", name: "황금 날개 활", t: "bow", lv: 90, g: 4, stat: "str", amt: 240, art: "gold_bow" }, // 예전 Lv 100
  ...WORLD_WEAPONS,
  ...VOID_WEAPONS,   // 공허의 관측자 전용(11월 4일) — world 표시라 상점 · 특가 · 상자 · 관리자 자동 지급에서 빠진다
  ...TURTLE_WEAPONS,
  // 전직 무기(adv) — 전직을 확정하면 한 자루 받는다. 상점 · 특가 · 랜덤 상자 · 관리자 자동 지급에 나오지 않는다.
  // 올리는 양은 전설 활 · 지팡이(240)보다 조금 낮게 — 이미 전설 무기를 가진 사람이 손해 보지 않도록 바꿔 들지 않아도 스킬은 쓴다
  { id: "adv_guns", name: "총사의 쌍권총", t: "gun", lv: 100, g: 3, stat: "str", amt: 230, art: "adv_guns", adv: 1 },
  { id: "adv_grim", name: "소환술사의 소환서", t: "grim", lv: 100, g: 3, stat: "int", amt: 220, art: "adv_grim", adv: 1 },
];

// 오늘의 특가 — 날짜로 정한다. 특별 무기 날이면 내 레벨로 낄 수 있는 특별 무기 하나,
// 아니면 종류 · 등급을 정하고 단계는 내 레벨에 맞는 가장 높은 단계
export const DEAL = {
  discount: 0.3,         // 30% 할인
  perDay: 1,             // 하루에 살 수 있는 수
  grades: [1, 2, 3],     // 일반 무기 특가로 나오는 등급(고급 · 희귀 · 영웅)
  special: 0.5,          // 특별 무기가 특가로 나오는 날의 몫(이틀에 한 번꼴)
};

/* ── 스킬 ──────────────────────────────────────────────── */
// 계열 — 해금 조건에 쓰는 스탯
export const SKILL_FAMS = [
  { id: "phys", name: "물리", stat: "str" },
  { id: "magic", name: "마법", stat: "int" },
  { id: "crit", name: "치명타", stat: "crit" },
  { id: "life", name: "생존", stat: "hp" },
  { id: "job", name: "직업", stat: "str" },   // 직업 스킬(skillData.js) — 조건 스탯은 직업을 따른다(마법사 마법력 · 전사 · 궁수 물리력)
];
/* 스킬 — 배열의 n번째 값이 n+1레벨로 올릴 때의 조건이다(첫 값은 처음 배울 때).
   gold 비용 · lv 캐릭터 레벨 · need 계열 스탯 수치(장비 · 버프를 뺀, 찍은 포인트로 만든 값).
   패시브는 bonus 만큼 스킬 레벨마다 스탯이 오른다.
   액티브는 use 대로 숫자키(key)로 쓴다. cd 는 다시 쓰기까지 초, mul 은 스킬 레벨별 위력 배율(SKILL_USE.base × 스탯 배율에 곱한다).
   dmg 는 위력을 따르는 스탯 — str 물리력 · int 마법력 · job 직업의 공격 스탯. */
export const SKILL_USE = {
  base: 40,              // 공격 스킬의 기본 피해 — 스탯 10 일 때 mul 1 이면 이만큼
  reach: 1.3,            // 한 마리를 노리는 스킬의 사거리 — 내 평타 사거리의 배수
};
export const SKILLS = [...[
  { id: "smash", name: "강타", kind: "active", fam: "phys", note: "",
    use: { key: 1, cd: 6, dmg: "str", mul: [3, 3.6, 4.2, 4.8, 5.4] },
    gold: [400, 800, 1600, 3200, 6400], lv: [5, 10, 15, 20, 25], need: [30, 40, 50, 60, 70] },
  { id: "might", name: "근력 단련", kind: "passive", fam: "phys", note: "", bonus: { stat: "str", per: 4 },
    gold: [300, 600, 1200, 2400, 4800], lv: [1, 5, 10, 15, 20], need: [20, 30, 40, 50, 60] },
  { id: "burst", name: "마력 폭발", kind: "active", fam: "magic", note: "",
    use: { key: 2, cd: 10, dmg: "int", radius: 210, mul: [2, 2.4, 2.8, 3.2, 3.6] },
    gold: [400, 800, 1600, 3200, 6400], lv: [5, 10, 15, 20, 25], need: [30, 40, 50, 60, 70] },
  { id: "mana", name: "마나 친화", kind: "passive", fam: "magic", note: "", bonus: { stat: "int", per: 4 },
    gold: [300, 600, 1200, 2400, 4800], lv: [1, 5, 10, 15, 20], need: [20, 30, 40, 50, 60] },
  { id: "pierce", name: "급소 찌르기", kind: "active", fam: "crit", note: "반드시 치명타가 터진다",
    // 급소 찌르기는 제자리 근접 공격이다. 돌진 베기의 lunge와 분리한다.
    use: { key: 3, cd: 8, dmg: "job", crit: 1, reach: 100, mul: [2.2, 2.6, 3, 3.4, 3.8] },
    gold: [400, 800, 1600, 3200, 6400], lv: [5, 10, 15, 20, 25], need: [10, 15, 20, 25, 30] },
  { id: "eye", name: "날카로운 눈", kind: "passive", fam: "crit", note: "", bonus: { stat: "crit", per: 1 },
    gold: [300, 600, 1200, 2400, 4800], lv: [1, 5, 10, 15, 20], need: [8, 12, 16, 20, 24] },
  { id: "aid", name: "응급 처치", kind: "active", fam: "life", note: "",
    use: { key: 4, cd: 30, heal: [0.25, 0.3, 0.35, 0.4, 0.45] },
    gold: [400, 800, 1600, 3200, 6400], lv: [5, 10, 15, 20, 25], need: [200, 300, 400, 500, 600] },
  { id: "tough", name: "강인함", kind: "passive", fam: "life", note: "", bonus: { stat: "hp", per: 30 },
    gold: [300, 600, 1200, 2400, 4800], lv: [1, 5, 10, 15, 20], need: [130, 200, 270, 340, 410] },
], ...JOB_SKILLS];   // 직업 스킬은 skillData.js

/* ── 물약 ──────────────────────────────────────────────── */
// kind: heal(최대 체력의 pct 만큼 회복) · buff(dur 초 동안 stat 이 amt 만큼) · reset(찍은 스탯 포인트를 모두 돌려받는다)
//       adv(전직을 비운다 — 숙련도 · 전투 특성도 사라지고, 다음 전직은 시험 없이 고른다) · elem(마법사의 원소를 바꾼다)
// 11월 1일 사용자 결정 — 전직 초기화 · 원소 전환 물약은 150만 코인
export const CLASS_POTION_PRICE = 1500000;
export const POTIONS = [
  { id: "heal_s", name: "회복 물약 (소)", kind: "heal", pct: 0.25, price: 30 },
  { id: "heal_m", name: "회복 물약 (중)", kind: "heal", pct: 0.5, price: 80 },
  { id: "heal_l", name: "회복 물약 (대)", kind: "heal", pct: 0.8, price: 200 },
  { id: "buff_str", name: "힘의 물약", kind: "buff", stat: "str", amt: 20, dur: 60, price: 150 },
  { id: "buff_int", name: "지혜의 물약", kind: "buff", stat: "int", amt: 20, dur: 60, price: 150 },
  { id: "buff_crit", name: "집중의 물약", kind: "buff", stat: "crit", amt: 10, dur: 60, price: 200 },
  { id: "reset", name: "스탯 초기화 물약", kind: "reset", price: 5000 },
  // 이속 물약 — amt 만큼 걷는 속도가 빨라진다. 다시 마시면 시간은 새로, 양은 큰 쪽
  { id: "speed1", name: "이속 물약 I", kind: "speed", amt: 0.3, dur: 50, price: 300 },
  { id: "speed2", name: "이속 물약 II", kind: "speed", amt: 0.5, dur: 120, price: 900 },
  // 투명화 물약 — 몹이 알아채지 못한다(보스도 · 공격해도 풀리지 않는다). 결투장 · 던전에서는 마실 수 없다
  { id: "hide1", name: "투명화 물약 I", kind: "hide", dur: 30, price: 1750 },   // 반격 없이 사냥할 수 있어 600 에서 올렸다
  { id: "hide2", name: "투명화 물약 II", kind: "hide", dur: 50, price: 3000 },  // 1,200 에서 올렸다
  // 전직 · 원소를 바꾸는 물약 — 물약 칸(5 · 6 · 7)에는 넣지 못한다(잘못 눌러 마시지 않게)
  { id: "adv_reset", name: "전직 초기화 물약", kind: "adv", price: CLASS_POTION_PRICE, noSlot: 1 },
  { id: "elem_swap", name: "원소 전환 물약", kind: "elem", price: CLASS_POTION_PRICE, noSlot: 1 },
  // 성전환 물약(11월 27일) — 황금 진열장 상점에서 오닉스(ox)로만 산다. 물약 상점 · 랜덤 상자에는 없다(onyxData.js OX_GOODS)
  { id: "gender_swap", name: "성전환 물약", kind: "gender", price: 0, ox: 420, noSlot: 1 },
  // 경험치 2배권(11월 30일) — 팔지 않고 선물 · 관리자 지급으로만 얻는다. 마시면 dur 초 동안 얻는 경험치가 mul 배(다시 마시기는 막는다)
  { id: "xp2", name: "경험치 2배권", kind: "xp", mul: 2, dur: 900, price: 0, noBuy: 1, noSlot: 1 },
  /* 12월 26일 새 물약 — 이름과 효과는 사용자, 수치 · 시간은 정한 값. craft: 상점에서 팔지 않고 제작으로만 얻는다.
     boost 는 key 의 효과를 amt 만큼(0.15 = 15%) — atk 주 공격력 · hpm 최대 체력 · cdr 스킬 쿨타임 · sight 시야(shop.js boostOf) */
  { id: "xp15", name: "경험치 1.5배 물약", kind: "xp", mul: 1.5, dur: 600, price: 0, craft: 1, noSlot: 1 },
  { id: "xp20", name: "경험치 2배 물약", kind: "xp", mul: 2, dur: 600, price: 0, craft: 1, noSlot: 1 },
  { id: "atk2", name: "힘힘의 물약", kind: "boost", key: "atk", amt: 0.15, dur: 120, price: 0, craft: 1 },
  { id: "speed3", name: "이쏚의 물약", kind: "speed", amt: 0.8, dur: 120, price: 0, craft: 1 },
  { id: "cdmg1", name: "일격의 물약", kind: "buff", stat: "cdmg", amt: 15, dur: 120, price: 0, craft: 1 },
  { id: "cdmg2", name: "이격의 물약", kind: "buff", stat: "cdmg", amt: 30, dur: 120, price: 0, craft: 1 },
  { id: "cdmg3", name: "삼격의 물약", kind: "buff", stat: "cdmg", amt: 60, dur: 120, price: 0, craft: 1 },
  { id: "jobup", name: "직업의 물약", kind: "job", mul: 2, dur: 600, price: 0, craft: 1, noSlot: 1 },   // 직업 레벨 · 연마 · 전직 숙련도가 mul 배로 오른다(12월 29일 사용자). dur 은 경험치 2배 물약과 같게 정한 값
  { id: "hpmax1", name: "돼지의 물약", kind: "boost", key: "hpm", amt: 0.1, dur: 180, price: 0, craft: 1 },
  { id: "hpmax2", name: "또왜지의 물약", kind: "boost", key: "hpm", amt: 0.3, dur: 180, price: 0, craft: 1 },
  { id: "sight", name: "시야 증가의 물약", kind: "boost", key: "sight", amt: 0.35, dur: 300, price: 0, craft: 1 },
  { id: "cdr1", name: "스킬 쿨 감소 물약", kind: "boost", key: "cdr", amt: 0.1, dur: 120, price: 0, craft: 1 },
  { id: "cdr2", name: "스킬 쿨 깜소의 물약", kind: "boost", key: "cdr", amt: 0.25, dur: 120, price: 0, craft: 1 },
  // 룬 던전에서만 마신다. wait 초 뒤에 다시 — 잇달아 마셔 보스 공격을 그냥 버티지 못하게(정한 값)
  { id: "heal_rune", name: "룬 던전용 체력의 물약", kind: "heal", pct: 0.5, rune: 1, wait: 20, price: 0, craft: 1 },
];
export const durText = (s) => (s >= 60 && s % 60 === 0 ? `${s / 60}분` : `${s}초`);
// boost 물약 효과 글 — 가방 · 가이드 · 마셨을 때 안내가 같이 쓴다
// 직업의 물약 효과 글 — 가방 · 가이드 · 마셨을 때 안내가 같이 쓴다
export const jobText = (p) => `${durText(p.dur)} 동안 직업 레벨 · 연마 · 전직 숙련도가 ${p.mul}배로 오릅니다`;
export const boostText = (p) => `${durText(p.dur)} 동안 ${{ atk: "주 공격력 +", hpm: "최대 체력 +", cdr: "스킬 쿨타임 -", sight: "보이는 범위 +" }[p.key]}${Math.round(p.amt * 100)}%`;
export const POTION = {
  stackMax: 99,          // 한 종류를 이만큼까지 가질 수 있다
  slots: 3,              // 물약 칸 — 가방에서 물약을 넣어 두고 숫자키(5 · 6 · 7)나 화면 칸으로 바로 마신다
  greatChance: 0.05,     // 마실 때 5% 확률로 효과 2배 — "대성공" (회복 · 버프 물약만. 초기화 · 이속 · 투명화에는 없다)
  greatMul: 2,
};

/* ── 주문서 — 지역 워프권 ───────────────────────────────────
   쓰면 고른 지역(광장 · 사냥터)의 입구로 바로 옮겨 간다. 한 번 쓸 때마다 1회씩 줄어든다.
   n 회짜리를 price 코인에 판다 — 많이 살수록 한 번 값이 싸다. 가진 횟수는 가방(bag.wp)에 쌓인다 */
export const SCROLLS = [
  { id: "warp3", name: "지역 워프권 3회", n: 3, price: 1500 },    // 1회 500
  { id: "warp6", name: "지역 워프권 6회", n: 6, price: 2700 },    // 1회 450
  { id: "warp10", name: "지역 워프권 10회", n: 10, price: 4000 }, // 1회 400
];
// 하락 방지권 — 강화에 실패해 단계가 떨어질 때 한 장을 써서 막는다(강화석 · 코인은 그대로 사라진다).
// 강화소에서 "방지권 쓰기"를 켜 둔 때만 쓰고, 떨어지지 않은 실패 · 성공에는 쓰지 않는다
export const GUARD = { name: "하락 방지권", price: 3000, max: 99 };
// 이름 변경권(12월 11일 사용자) — 쓰면 캐릭터 이름을 바꾼다. 전용 서버에서만 쓴다(장부 ledger-rename.js 가 한 장을 지운다).
// 이름 규칙은 캐릭터 만들기와 같다(1~8자 · 겹치는 이름 불가). max 는 가질 수 있는 장 수(정한 값)
export const RENAME = { name: "이름 변경권", price: 10000000, max: 9 };
export const WARP = {
  max: 999,                          // 가질 수 있는 횟수
  // 갈 수 있는 지역 — 차례대로 보인다. 결투장은 결투 신청으로만 간다
  maps: ["plaza", "field", "wolf", "boar", "gorilla", "goblin", "orc", "ogre", "skeletal", "zombie", "necro", "golem", "chimera", "spider",
    ...DEEP_MAPS.map((d) => d.id),   // 400~800레벨 사냥터 8곳(계몽의 문 뒤) — 레벨 400 + 계몽의 눈이 있어야 간다(shop.js whyWarp)
    ...HIGH_IDS],                    // 800~1200레벨 8곳 — 레벨 800 + 계몽의 눈. 열리기 전(highOn)에는 목록에서 숨기고 막는다
};

/* ── 도박장 ─────────────────────────────────────────────── */
export const CASINO = {
  evTarget: 0.9,         // 모든 게임의 기댓값 — 건 금액의 90%
  minBet: 10,
  maxBet: 1000000,       // 주사위 · 슬롯에 한 번에 걸 수 있는 최대 코인(12월 26일 사용자 — 1,000 → 100만)
  daily: { box: 10, dice: 30, slot: 30 },   // 하루 이용 횟수
};
// 랜덤 상자 — 내 레벨 단계의 무기 · 물약 · 오닉스가 나온다. 값은 내용물 상점가의 기댓값 ÷ evTarget 으로 정한다(오닉스는 코인 값이 없어 셈에 넣지 않는다).
export const BOX = {
  special: 0.02,         // 특별 무기가 나올 확률 — 내 레벨로 낄 수 있는 것 가운데 하나. 없으면 일반 무기로 바뀐다
  weapon: 0.48,          // 일반 무기가 나올 확률(나머지는 오닉스 · 물약)
  grades: [50, 30, 14, 5, 1],               // 무기 등급별 확률(%) — 일반 · 고급 · 희귀 · 영웅 · 전설
  // 오닉스(11월 27일 사용자 값) — 상자 하나에서 나올 확률(%). 합 5% 는 물약 몫(50% → 45%)에서 뗐다. 전용 서버에서만 나온다
  onyx: { 10: 3, 25: 1.5, 75: 0.4, 200: 0.1 },
  // 물약별 무게 — 물약 몫(45%) 안에서 나눈다. 11월 27일 사용자 "랜덤박스에 모든 물약 추가 · 확률은 알아서"(정한 값).
  // 무게 합 45 라 무게가 곧 상자 하나에서의 %다. 비싼 물약은 아주 드물게 두어 상자 값이 크게 오르지 않게 했다. 성전환 물약은 오닉스 제품이라 뺐다
  potions: { heal_s: 12, heal_m: 9.5, heal_l: 5.5, buff_str: 4, buff_int: 4, buff_crit: 4, speed1: 3, speed2: 1.5, hide1: 0.8, hide2: 0.5,
    reset: 0.198, adv_reset: 0.001, elem_swap: 0.001 },
};
// 주사위 홀짝 — 맞히면 2배. houseEdge 확률로 주사위가 모서리에 서서 집이 가져간다(기댓값 0.9).
export const DICE = { pay: 2, house: 0.1 };
// 슬롯머신 — 세 칸이 같은 그림이면 건 금액 × mul. w 는 한 칸에 그 그림이 나올 무게.
export const SLOT = [
  { id: "cherry", name: "체리", w: 40, mul: 5 },
  { id: "lemon", name: "레몬", w: 30, mul: 10 },
  { id: "bell", name: "종", w: 20, mul: 25 },
  { id: "star", name: "별", w: 7, mul: 200 },
  { id: "seven", name: "7", w: 3, mul: 1500 },
];
