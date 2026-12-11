import { FISH, FISHING, FISHING_LOOT, FISH_TIERS, ICE_FISHING_MAP } from "./iceFishingData.js";

export function inFishingWater(point, squash) {
  const pool = ICE_FISHING_MAP.pool;
  return Math.hypot(point.x - pool.x, (point.y - pool.y) / squash) < pool.r;
}

export function withinCastRange(hero, point, squash) {
  return Math.hypot(hero.x - point.x, (hero.y - point.y) / squash) <= ICE_FISHING_MAP.castRange;
}

export function makeFishingPreview() {
  return {
    coins: FISHING.startCoins, onyx: FISHING.startOnyx, bait: 0, socks: 0,
    basket: {}, extras: {}, donated: 0, star: false, cast: null, result: null,
  };
}

export function biteWait(roll) {
  let remaining = 1;
  for (let sec = FISHING.minWait; sec < FISHING.maxWait; sec++) {
    const chance = sec <= FISHING.rampAfter ? FISHING.biteChance
      : FISHING.laterBiteChance + (sec - FISHING.rampAfter - 1) * FISHING.biteRamp;
    remaining *= 1 - chance;
    if (roll < 1 - remaining) return sec * 1000;
  }
  return FISHING.maxWait * 1000;
}

export function rollCatch(random = Math.random) {
  const lootRoll = random() * 100;
  let cutoff = 0;
  for (const loot of FISHING_LOOT) {
    cutoff += loot.weight;
    if (lootRoll < cutoff) return { ...loot, tier: FISH_TIERS[0] };
  }
  const tierRoll = random() * 100;
  let tierCutoff = 0;
  const tier = FISH_TIERS.find((grade) => {
    tierCutoff += grade.weight;
    return tierRoll < tierCutoff;
  });
  const fish = FISH.filter((item) => item.tier === tier);
  return fish[Math.floor(random() * fish.length)];
}

export function reelBeat(cast, now) {
  const progress = (now - cast.beatAt) / FISHING.beatMs;
  const width = cast.catch.tier.window;
  const start = 0.32 + (cast.hits % 3) * 0.08;
  return { progress, start, end: start + width };
}

function reel(state, now) {
  const { cast } = state;
  const { progress, start, end } = reelBeat(cast, now);
  if (progress < 0) return state;
  if (progress < start || progress > end) return { ...state, cast: null, result: { missed: true } };
  const hits = cast.hits + 1;
  if (hits < cast.catch.tier.hits) {
    return { ...state, cast: { ...cast, hits, beatAt: now + FISHING.settleMs } };
  }
  const item = cast.catch;
  const settled = { ...state, cast: null, result: { item } };
  if (item.kind === "fish") return { ...settled, basket: { ...state.basket, [item.id]: (state.basket[item.id] || 0) + 1 } };
  if (item.coins) return { ...settled, coins: state.coins + item.coins };
  return { ...settled, extras: { ...state.extras, [item.id]: (state.extras[item.id] || 0) + 1 } };
}

// 저수지 미리보기 재화는 이번 RPG 화면의 메모리에서만 관리한다.
export function fishingPreview(state, action) {
  switch (action.type) {
    case "buy": {
      const currency = action.currency;
      if (currency !== "coins" && currency !== "onyx") return state;
      const price = FISHING.baitPrices[currency];
      if (state[currency] < price) return state;
      return { ...state, [currency]: state[currency] - price, bait: state.bait + FISHING.baitPack };
    }
    case "cast":
      if (state.cast || !state.bait) return state;
      return { ...state, bait: state.bait - 1, result: null,
        cast: { thrownAt: action.now, beatAt: action.now + action.wait, catch: action.catch, hits: 0,
          spot: action.spot, origin: action.origin } };
    case "cancel":
      return state.cast ? { ...state, cast: null, result: action.moved ? { moved: true } : null } : state;
    case "tick":
      return state.cast && reelBeat(state.cast, action.now).progress >= 1
        ? { ...state, cast: null, result: { missed: true } } : state;
    case "reel":
      return state.cast ? reel(state, action.now) : state;
    case "donate":
    case "exchange": {
      const fish = FISH.find((item) => item.id === action.id);
      if (!fish || !state.basket[fish.id]) return state;
      const basket = { ...state.basket, [fish.id]: state.basket[fish.id] - 1 };
      if (action.type === "exchange") return { ...state, basket, socks: state.socks + fish.tier.socks };
      const donated = state.donated + 1;
      const reward = FISHING.donationMarks.includes(donated) ? FISHING.donationOnyx : 0;
      return { ...state, basket, donated, onyx: state.onyx + reward, star: state.star || donated === FISHING.donationMarks.at(-1) };
    }
    default:
      return state;
  }
}
