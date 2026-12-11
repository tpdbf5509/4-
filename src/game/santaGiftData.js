/* 산타 선물 상자 이벤트(12월 12일 사용자, 크리스마스 이벤트 md · 테스트 서버 전용) — 수치는 모두 여기 한 곳.
   규칙은 santaGift.js, 그림은 santaGiftArt.js(사용자 그림 「산타 선물 이벤트」 → santa-gifts.webp) */
export const SANTA_GIFT = {
  count: 100,                 // 서버마다 한 번에 놓는 상자 수(md)
  every: 60 * 60 * 1000,      // 1시간마다 새로 놓는다(md) — 정각 기준
  dayMax: 50,                 // 한 사람이 하루에 열 수 있는 상자(md, 한국 날짜)
  reach: 90,                  // 이만큼 가까이 가야 열린다(px, 정한 값)
  marks: [25, 50, 100, 200, 400],   // 누적 개봉 보상 — 구간마다 한 번(md)
  markOnyx: 100,
  edge: 90,                   // 맵 가장자리에서 이만큼 안쪽에 놓는다(정한 값)
  // 놓는 곳 — 광장 · 에르덴 마을 + 몹이 나오는 사냥터(던전 · 결투장 · 월드보스 · 이야기 맵 제외)
  towns: ["plaza", "dawnwood"],
};
// 상자 하나에서 하나를 뽑는다 — 확률은 md 에 없어 정한 값(합 100). n 은 [최소, 최대], skew 가 크면 작은 값이 잘 나온다
export const SANTA_GIFT_REWARDS = [
  { id: "coin", w: 50, n: [100, 50000], skew: 3 },
  { id: "bait", w: 18, n: [5, 25] },
  { id: "potion", w: 14, n: [1, 3], pool: ["heal_m", "heal_l", "buff_str", "buff_int", "buff_crit", "speed1"] },
  { id: "orn", w: 10, n: [1, 3] },
  { id: "onyx", w: 6, n: [1, 10], skew: 2 },
  { id: "acc", w: 2, n: [1, 1] },
];
export const SANTA_GIFT_ART = { src: "/assets/game/rpg/santa-gifts.webp", cell: 192, kinds: 3, size: 58 };   // 칸 차례: 닫힘1 · 열림1 · 닫힘2 · 열림2 · 닫힘3 · 열림3
