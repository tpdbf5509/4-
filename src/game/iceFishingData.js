import { pz, pzA } from "./plazaLayout.js";
export const ICE_FISHING_MAP = {
  id: "ice-fishing",
  name: "얼음 낚시터",
  w: 1160,
  h: 930,   // 위쪽 170은 얼음 절벽 배경 띠(12월 11일) — 걷는 땅은 그 아래부터
  top: 275,
  spawn: [580, 772],
  entrance: pz("event", 1340, 605),
  returnAt: pzA("eventBack", [1340, 655]),
  exit: { x: 1030, y: 825, r: 38 },
  pool: { x: 580, y: 524, r: 225 },
  shop: { x: 1075, y: 668 },   // 낚시 상점 NPC — 오른쪽 나무통 앞(정한 자리)
  castRange: 385,
  moveCancel: 24,
  flightMs: 420,
};

export const FISHING = {
  baitPack: 5,
  baitPrices: { coins: 100, onyx: 1 }, // 첫 미리보기에서 쓸 임시 가격
  socksMax: 1000000,   // 크리스마스 양말 지갑 최대(bag.xs) — 정한 값
  startCoins: 500,
  startOnyx: 5,
  minWait: 1,
  rampAfter: 10,
  maxWait: 30, // 오래 입질이 없어도 30초에는 한 번 온다.
  biteChance: 0.015,
  laterBiteChance: 0.03,
  biteRamp: 0.002,
  beatMs: 1800,
  settleMs: 350, // 성공 뒤 연타로 다음 입력을 소모하지 않게 쉬는 시간
  reelEarly: 60,   // 판정이 받아 주는 낚아채기 시간 창 — 빨리 온 쪽 여유(ms, 정한 값)
  reelLate: 120000, // 늦게 온 쪽 여유 — 왕복 지연 · 숨은 탭(화면 시계는 숨은 동안 멈춘다, ms, 정한 값)
  donationMarks: [10, 20, 30, 40, 50, 60, 80, 90, 100],
  donationOnyx: 10,
};

export const FISH_TIERS = [
  { name: "일반", hits: 2, socks: 1, weight: 55, window: 0.28 },
  { name: "희귀", hits: 3, socks: 2, weight: 24, window: 0.25 },
  { name: "초희귀", hits: 4, socks: 3, weight: 12, window: 0.22 },
  { name: "영웅", hits: 5, socks: 10, weight: 6, window: 0.19 },
  { name: "전설", hits: 6, socks: 30, weight: 2.5, window: 0.16 },
  { name: "초월", hits: 7, socks: 100, weight: 0.5, window: 0.14 },
];

export const FISH = [
  ["common", "일반 물고기", 0],
  ["rare", "희귀 물고기", 1],
  ["super-rare", "초희귀 물고기", 2],
  ["heroic", "영웅 물고기", 3],
  ["aurora-whale", "극광고래", 4],
  ["jade-dragon", "비취 해룡", 4],
  ["icewall-shark", "빙벽상어", 4],
  ["deep-ice-octopus", "빙심해 문어", 4],
  ["frost-manta", "서리 만타", 4],
  ["upside-down-whale", "거꾸로 바다고래", 5],
  ["polar-mosasaur", "극성 모사사우루스", 5],
  ["ice-elasmosaur", "빙해 엘라스모사우루스", 5],
  ["volcanic-turtle", "빙화산 거북", 5],
  ["black-sun-dragon", "흑일 해룡", 5],
].map(([id, name, tier]) => ({ id, name, tier: FISH_TIERS[tier], kind: "fish" }));

export const FISHING_LOOT = [
  { id: "armor", name: "일반 갑옷", icon: "armor", armor: { s: "body", g: 0 }, weight: 4 },   // 초급 갑옷 한 벌을 방어구 가방에(12월 13일 사용자 「실제 지급」, 등급은 정한 값)
  { id: "coin-1", name: "코인 1개", icon: "coin", coins: 1, weight: 8 },
  { id: "coin-5", name: "코인 5개", icon: "coin", coins: 5, weight: 5 },
  { id: "ornament", name: "트리 장식 1개", icon: "ornament", orn: 1, weight: 3 },   // 트리 장식 재고 bag.xm.orn 에
];
