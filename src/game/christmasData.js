/* 크리스마스 트리 꾸미기 · 크리스마스 펫(12월 12일 사용자, 크리스마스 이벤트 md · 테스트 서버 전용) — 수치는 모두 여기 한 곳.
   규칙 christmas.js · 그림 christmasArt.js(사용자 그림 「트리 꾸미기 이벤트」 · 펫 그림 → public/assets/game/rpg/xmas/) */

// 트리 — 이벤트 보관함의 트리 장식(xm.orn)을 하나씩 단다. 별은 개수에 들지 않고 마지막에 단다(md)
export const XMAS_TREE = {
  max: 20,                                        // 장식 최대(4단계)
  // 누적 장식 보상(md) — 방어구 부위. 12월 13일 사용자: 전설(3) 등급 · 산타 방어구 2/4세트 효과(xmasGearData.js XMAS_SET)
  marks: [{ n: 5, slot: "head" }, { n: 10, slot: "feet" }, { n: 15, slot: "legs" }, { n: 20, slot: "body" }],
  armorGrade: 3,
  armorOldGrade: 2,                               // 예전에 받은 영웅 산타 방어구 — 불러올 때 전설로 올린다
  title: "xmas_star",                             // 별을 달면 받는 한정 칭호(socialData.js TITLES 끝)
  starDonate: 100,                                // 얼음 낚시 기부 100마리에 트리 별(md)
  art: { src: "/assets/game/rpg/xmas/tree.webp", w: 230, h: 384, n: 6 },   // 칸 0~5단계
};
// 단계 — 0 꾸미기 전 · 1~4 장식 5 · 10 · 15 · 20개 · 5 별
export const treeStage = (t) => (t && t.s ? 5 : Math.min(4, Math.floor(((t && t.o) || 0) / 5)));

// 펫 다섯(눈사람은 12월 12일 사용자가 더함) — 하나만 데리고 다닌다. 본 능력치는 진저쿠키로 강화, 부가 능력치는 코인으로 다시 뽑는다(md).
// 얻는 곳은 md 의 낚시터 상점(크리스마스 양말, 「비싸게」) — 값 · 능력치 · 강화 비용은 정한 값
export const XMAS_PETS = [
  { id: "rudolph", name: "아기 루돌프", stat: "이동 속도", key: "spd", base: 2, per: 0.2 },        // +20 → 6%
  { id: "santa", name: "아기 산타", stat: "주 공격력", key: "atk", base: 2, per: 0.3 },           // +20 → 8%
  { id: "tree", name: "아기 트리", stat: "최대 체력", key: "hp", base: 3, per: 0.35 },            // +20 → 10%
  { id: "snow", name: "아기 눈송이", stat: "치명타 확률", key: "crit", base: 1, per: 0.15, p: 1 }, // +20 → 4%p
  { id: "snowman", name: "아기 눈사람", stat: "방어력", key: "def", base: 2, per: 0.2 },        // +20 → 6%(12월 12일 사용자)
];
export const XMAS_PET = {
  price: 300,              // 크리스마스 양말(bag.xs)
  max: 20,                 // 최대 강화
  subs: 2,                 // 부가 능력치 줄 수(룬 부가 능력치 표 RUNE_SUBS 에서 뽑는다)
  reroll: 500000,          // 부가 능력치 한 줄 다시 뽑기 — 코인(룬의 절반)
  art: { src: "/assets/game/rpg/xmas/pets.webp", cell: 160, size: 49 },   // 54 → 49(12월 12일 사용자 「10% 줄이자」)
  ginger: "/assets/game/rpg/xmas/ginger.webp",
};
export const petVal = (k, lv) => XMAS_PETS[k].base + XMAS_PETS[k].per * lv;
export const petFeedCost = (lv) => 1 + Math.floor(lv / 2);   // 진저쿠키 — +1 은 1개, +20 까지 모두 110개

// 트리 보상 방어구 — 산타 방어구 세트(사용자 그림 「산타 방어구 세트」). 방어구 칸 set 값으로 구분하고 거래 · 장터에 올릴 수 없다(md)
export const XMAS_ARMOR = { set: "santa", name: "산타", art: (s) => `/assets/game/rpg/xmas/armor-${s}.webp` };
// 산타 장신구 다섯(사용자 그림 「산타 장신구」) — 산타 보스 · 선물 상자의 「산타 장신구」를 얻을 때 하나를 고르게 뽑는다.
// 가방 bag.xa = [차례마다 가진 수]. 차례는 저장에 쓰니 뒤에만 더한다. 이름 · 설명은 정한 값, 지금은 모아 보기만 한다(거래 불가, md)
export const XMAS_ACCS = [
  { id: "cape", name: "눈꽃 털망토", note: "금빛 눈꽃 매듭을 단 산타의 털망토입니다." },
  { id: "hat", name: "호랑가시 산타 모자", note: "호랑가시 열매를 꽂은 빨간 산타 모자입니다." },
  { id: "sack", name: "선물 자루", note: "선물이 넘칠 듯 가득 찬 산타의 자루입니다." },
  { id: "beard", name: "산타 수염", note: "풍성하게 늘어진 하얀 수염입니다." },
  { id: "sleigh", name: "황금 썰매", note: "금빛 장식을 두른 작은 산타 썰매입니다." },
];
export const XMAS_ACC_MAX = 9999;                 // 한 종류 최대 개수(정한 값)
export const xmasAccArt = (id) => `/assets/game/rpg/xmas/acc-${id}.webp`;
// 단 산타 장신구 비트 — 가진 것만(겉모습 그리기 · 스냅샷 extra.xa)
export const cleanXwBits = (bag) => (bag && bag.xw ? bag.xw & (bag.xa || []).reduce((m, n, i) => (n > 0 ? m | (1 << i) : m), 0) : 0);
