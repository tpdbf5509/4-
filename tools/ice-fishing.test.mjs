import assert from "node:assert/strict";
import test from "node:test";
import { biteWait, fishingPreview, makeFishingPreview, reelBeat, rollCatch } from "../src/game/iceFishing.js";
import { FISH, FISHING, FISH_TIERS } from "../src/game/iceFishingData.js";

function land(state, item) {
  state = fishingPreview(state, { type: "cast", now: 0, wait: biteWait(0), catch: item });
  for (let hit = 0; hit < item.tier.hits; hit++) {
    const beat = reelBeat(state.cast, state.cast.beatAt);
    const now = state.cast.beatAt + FISHING.beatMs * (beat.start + beat.end) / 2;
    state = fishingPreview(state, { type: "reel", now });
  }
  return state;
}

test("입질 대기는 5~120초이고 10초가 지나면 초당 입질 확률이 높아진다", () => {
  assert.equal(biteWait(0), 5000);
  assert.equal(biteWait(1), 120000);
  assert.equal(biteWait(0.09), 11000);
  assert.equal(biteWait(0.11), 11000);
  const rolls = [0.19, 0.35, 0.6, 0.92].map(biteWait);
  assert.deepEqual(rolls, [...rolls].sort((a, b) => a - b));
});

test("미끼는 두 재화로 사고, 시작할 때만 하나를 사용한다", () => {
  const initial = makeFishingPreview();
  const cast = { type: "cast", now: 0, wait: 5000, catch: FISH[0] };
  assert.equal(fishingPreview(initial, cast), initial);
  assert.equal(fishingPreview({ ...initial, onyx: 0 }, { type: "buy", currency: "onyx" }).bait, 0);
  const bought = ["coins", "onyx"].reduce((state, currency) => fishingPreview(state, { type: "buy", currency }), initial);
  assert.deepEqual([bought.coins, bought.onyx, bought.bait], [400, 4, 10]);
  const waiting = fishingPreview(bought, cast);
  assert.equal(waiting.bait, 9);
  assert.equal(fishingPreview(waiting, cast), waiting);
  assert.equal(fishingPreview(waiting, { type: "reel", now: 4900 }), waiting);
  assert.equal(fishingPreview(waiting, { type: "cancel" }).bait, 9);
  assert.equal(fishingPreview(waiting, { type: "reel", now: 5000 }).result.missed, true);
  assert.equal(fishingPreview(waiting, { type: "tick", now: 6800 }).result.missed, true);
});

test("등급별 2~7회 타이밍을 통과해야 한 마리만 받는다", () => {
  for (const tier of FISH_TIERS) {
    const item = FISH.find((fish) => fish.tier === tier);
    const state = land({ ...makeFishingPreview(), bait: 1 }, item);
    assert.equal(state.basket[item.id], 1);
    assert.equal(state.cast, null);
    assert.equal(fishingPreview(state, { type: "reel", now: 50000 }), state);
    const exchanged = fishingPreview(state, { type: "exchange", id: item.id });
    assert.equal(exchanged.socks, tier.socks);
    assert.equal(fishingPreview(exchanged, { type: "donate", id: item.id }), exchanged);
  }
});

test("어부 기부 보상은 지정된 마릿수에서만 지급한다", () => {
  const initial = makeFishingPreview();
  const action = { type: "donate", id: "common" };
  let state = { ...initial, basket: { common: 101 } };
  for (let count = 1; count <= 101; count++) {
    state = fishingPreview(state, action);
    const milestones = FISHING.donationMarks.filter((mark) => mark <= count).length;
    assert.equal(state.onyx, initial.onyx + milestones * FISHING.donationOnyx);
    assert.equal(state.star, count >= 100);
  }
  assert.equal(fishingPreview(state, action), state);
});

test("물고기 외 보상 네 종류를 같은 입질에서 정산한다", () => {
  for (const [roll, id, coins] of [[0.01, "armor", 0], [0.06, "coin-1", 1], [0.14, "coin-5", 5], [0.19, "ornament", 0]]) {
    const loot = rollCatch(() => roll);
    assert.equal(loot.id, id);
    const state = land({ ...makeFishingPreview(), bait: 1 }, loot);
    assert.equal(state.coins, FISHING.startCoins + coins);
    if (!coins) assert.equal(state.extras[id], 1);
  }
});
