import assert from "node:assert/strict";
import test from "node:test";
import { biteWait, fishingPreview, inFishingWater, makeFishingPreview, reelBeat, rollCatch, withinCastRange } from "../src/game/iceFishing.js";
import { FISH, FISHING, FISH_TIERS, ICE_FISHING_MAP } from "../src/game/iceFishingData.js";
import { makeWorld, MAPS, RPG, rpgApply, rpgJoin, rpgMove, rpgPack, rpgSyncSeats, rpgTrain, testSpots } from "../src/game/rpg.js";
import { isWinterMap } from "../src/game/plazaSnowArt.js";

function land(state, item) {
  state = fishingPreview(state, { type: "cast", now: 0, wait: biteWait(0), catch: item });
  for (let hit = 0; hit < item.tier.hits; hit++) {
    const beat = reelBeat(state.cast, state.cast.beatAt);
    const now = state.cast.beatAt + FISHING.beatMs * (beat.start + beat.end) / 2;
    state = fishingPreview(state, { type: "reel", now });
  }
  return state;
}

test("입질 대기는 1~30초이고 10초가 지나면 초당 입질 확률이 높아진다", () => {
  assert.equal(biteWait(0), 1000);
  assert.equal(biteWait(1 - Number.EPSILON), 30000);
  assert.equal(biteWait(0.14), 10000);
  assert.equal(biteWait(0.16), 11000);
  const rolls = [0.19, 0.35, 0.6, 0.92].map(biteWait);
  assert.deepEqual(rolls, [...rolls].sort((a, b) => a - b));
});

test("얼음 낚시터에서는 광장과 같은 눈발을 사용한다", () => {
  assert.ok(isWinterMap(MAPS[ICE_FISHING_MAP.id]));
  assert.ok(isWinterMap(MAPS.plaza));
  assert.equal(isWinterMap(MAPS.field), false);
});

test("미끼는 두 재화로 사고, 시작할 때만 하나를 사용한다", () => {
  const initial = makeFishingPreview();
  const cast = { type: "cast", now: 0, wait: 5000, catch: FISH[0] };
  assert.equal(fishingPreview(initial, cast), initial);
  const bought = ["coins", "onyx"].reduce((state, currency) => fishingPreview(state, { type: "buy", currency }), initial);
  assert.equal(bought.bait, 10);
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
    assert.equal(exchanged.basket[item.id], 0);
    assert.equal(fishingPreview(exchanged, { type: "donate", id: item.id }), exchanged);
  }
});

test("어부 기부는 마릿수를 세고 100마리에 별을 준다", () => {
  const initial = makeFishingPreview();
  const action = { type: "donate", id: "common" };
  let state = { ...initial, basket: { common: 101 } };
  for (let count = 1; count <= 101; count++) {
    state = fishingPreview(state, action);
    assert.equal(state.donated, count);
    assert.equal(state.star, count >= 100);
  }
  assert.equal(fishingPreview(state, action), state);
});

test("물고기 외 보상 네 종류를 같은 입질에서 정산한다", () => {
  for (const [roll, id, coins] of [[0.01, "armor", 0], [0.06, "coin-1", 1], [0.14, "coin-5", 5], [0.19, "ornament", 0]]) {
    const loot = rollCatch(() => roll);
    assert.equal(loot.id, id);
    const state = land({ ...makeFishingPreview(), bait: 1 }, loot);
    assert.equal(state.coinsWon || 0, coins);
    if (!coins) assert.equal(state.extras[id], 1);
  }
});

test("테스트 방의 이벤트 마스터 앞에서만 낚시터로 이동하고 광장으로 돌아온다", () => {
  const { id, entrance, spawn, returnAt } = ICE_FISHING_MAP;
  const g = makeWorld();
  const seats = [{ id: "fish-test", name: "낚시", hero: { name: "낚시", job: "warrior", gender: "m" } }];
  rpgSyncSeats(g, seats);
  rpgJoin(g, 0, { name: "낚시", lv: 1 }, "fish-test");
  const h = g.heroes[0], enter = { op: "iceFishing" };
  Object.assign(h, entrance);
  assert.equal(rpgTrain(g, 0, enter), false);
  g.test = true;
  h.x -= RPG.talkR + 1;
  assert.equal(rpgTrain(g, 0, enter), false);
  Object.assign(h, entrance);
  assert.ok(!testSpots().some((group) => group.ids.includes(id)));
  assert.equal(rpgTrain(g, 0, enter), true);
  assert.deepEqual([h.map, h.x, h.y], [id, ...spawn]);
  const guest = makeWorld();
  rpgSyncSeats(guest, seats);
  rpgApply(guest, rpgPack(g));
  assert.equal(guest.heroes[0].map, id);
  assert.equal(rpgTrain(g, 0, enter), false);
  assert.equal(rpgTrain(g, 0, { ...enter, leave: true }), true);
  assert.deepEqual([h.map, h.x, h.y], ["plaza", ...returnAt]);
});

test("물 안에만 던질 수 있고 플레이어는 원형 물에 걸어 들어가지 않는다", () => {
  const { id, pool, spawn, castRange } = ICE_FISHING_MAP;
  const { squash } = RPG;
  const shore = { x: spawn[0], y: spawn[1] };
  assert.equal(inFishingWater(pool, squash), true);
  assert.equal(inFishingWater(shore, squash), false);
  assert.equal(withinCastRange(shore, pool, squash), true);
  assert.equal(withinCastRange({ x: pool.x + castRange + 1, y: pool.y }, pool, squash), false);
  const g = makeWorld();
  const h = { ...shore, loaded: true, map: id };
  g.heroes[0] = h;
  rpgMove(g, 0, { m: id, x: pool.x, y: pool.y + 1 });
  assert.ok(h.dest);
  assert.equal(inFishingWater(h.dest, squash), false);
});

test("미끼값 · 낚은 코인 · 기부 오닉스는 캐릭터 지갑에서 판정한다", () => {
  const g = makeWorld();
  rpgSyncSeats(g, [{ id: "fish-pay", name: "지갑", hero: { name: "지갑", job: "warrior", gender: "m" } }]);
  rpgJoin(g, 0, { name: "지갑", lv: 1 }, "fish-pay");
  const h = g.heroes[0];
  g.test = true; h.coins = 150; h.bag.ox = 1;
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "coins" }), false);   // 낚시터 밖
  h.map = ICE_FISHING_MAP.id;
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "coins" }), true);
  assert.equal(h.coins, 150 - FISHING.baitPrices.coins);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "coins" }), false);   // 모자람
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "onyx" }), true);
  assert.equal(h.bag.ox || 0, 0);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "onyx" }), false);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "coin-5" }), true);
  assert.equal(h.coins, 55);
  // 일반 갑옷 · 트리 장식은 실제로 들어간다(12월 13일 사용자)
  const a0 = (h.bag.a || []).length;
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "armor" }), true);
  assert.equal(h.bag.a.length, a0 + 1);
  assert.deepEqual([h.bag.a.at(-1).s, h.bag.a.at(-1).g, h.bag.a.at(-1).set], ["body", 0, undefined]);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "ornament" }), true);
  assert.equal(h.bag.xm.orn, 1);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "nope" }), false);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "donate" }), true);
  assert.equal(h.bag.ox, FISHING.donationOnyx);
  let socks = 0;
  for (const [tier, fish] of FISH_TIERS.entries()) {
    assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "socks", tier }), true);
    socks += fish.socks;
    assert.equal(h.bag.xs, socks);
  }
});

test("찌 자리는 판정이 확인해 손님 화면에도 실어 보낸다", () => {
  const seats = [{ id: "fish-line", name: "찌", hero: { name: "찌", job: "warrior", gender: "m" } }];
  const g = makeWorld();
  rpgSyncSeats(g, seats);
  rpgJoin(g, 0, { name: "찌", lv: 1 }, "fish-line");
  const h = g.heroes[0], { pool, spawn } = ICE_FISHING_MAP;
  g.test = true; h.map = ICE_FISHING_MAP.id; [h.x, h.y] = spawn;
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", line: { x: spawn[0], y: spawn[1] } }), false);   // 물 밖
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", line: { x: pool.x, y: pool.y + 100, b: 1 } }), true);
  const guest = makeWorld();
  rpgSyncSeats(guest, seats);
  rpgApply(guest, rpgPack(g));
  assert.deepEqual(guest.heroes[0].fsh, [pool.x, pool.y + 100, 1]);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", line: 0 }), true);
  rpgApply(guest, rpgPack(g));
  assert.equal(guest.heroes[0].fsh, 0);
});

test('얼음 낚시터 안에 낚시 상점 NPC 가 있고 말 걸기 판정은 화면에 맡긴다', async () => {
  const { MAPS } = await import('../src/game/rpg.js');
  const { ICE_FISHING_MAP: M } = await import('../src/game/iceFishingData.js');
  const n = MAPS[M.id].npcs.find((q) => q.fishShop);
  assert.ok(n, '낚시 상점');
  assert.ok(Math.hypot(n.x - M.pool.x, n.y - M.pool.y) > M.pool.r + 60, '물웅덩이 밖');
});
