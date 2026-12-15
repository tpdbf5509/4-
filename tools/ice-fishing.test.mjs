import assert from "node:assert/strict";
import test from "node:test";
import { biteWait, fishingPreview, inFishingWater, makeFishingPreview, reelBeat, rollCatch, withinCastRange, CATCHES, reelSpan, fishCast } from "../src/game/iceFishing.js";
import { FISH, FISHING, FISH_TIERS, ICE_FISHING_MAP } from "../src/game/iceFishingData.js";
import { makeWorld, MAPS, RPG, rpgApply, rpgJoin, rpgMove, rpgPack, rpgSyncSeats, rpgTrain, testSpots } from "../src/game/rpg.js";
import { isWinterMap } from "../src/game/plazaSnowArt.js";
import { XMAS_LIVE } from '../src/game/xmasLive.js';   // 12월 15일 실제 게임에 열림 — 일반 방도 스위치를 따른다

function land(state, item) {
  state = fishingPreview(state, { type: "cast", now: 0, wait: biteWait(0), catch: item, q: 7 });
  for (let hit = 0; hit < item.tier.hits; hit++) {
    const beat = reelBeat(state.cast, state.cast.beatAt);
    const now = state.cast.beatAt + FISHING.beatMs * (beat.start + beat.end) / 2;
    state = fishingPreview(state, { type: "reel", now });
  }
  return state;
}
// 낚시터에 선 영웅 하나(테스트 방)
function angler(name = "낚시꾼") {
  const g = makeWorld();
  rpgSyncSeats(g, [{ id: name, name, hero: { name, job: "warrior", gender: "m" } }]);
  rpgJoin(g, 0, { name, lv: 1 }, name);
  const h = g.heroes[0];
  g.test = true; h.map = ICE_FISHING_MAP.id; [h.x, h.y] = ICE_FISHING_MAP.spawn;
  return { g, h };
}
const POOL = { x: ICE_FISHING_MAP.pool.x, y: ICE_FISHING_MAP.pool.y + 100 };
// 판정에 던지고 h.fc 의 낚을 것을 바꿔 시간 창 안에 낚아챈다
function catchOn(g, h, id) {
  const real = Date.now;
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", cast: POOL }), true);
  h.fc.ci = CATCHES.findIndex((c) => c.id === id);
  const [lo] = reelSpan(h.fc.wait, CATCHES[h.fc.ci].tier), at = h.fc.at;
  Date.now = () => at + lo + 1;
  try { return rpgTrain(g, 0, { op: "iceFishing", reel: h.fc.q }); } finally { Date.now = real; }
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

test("화면 놀이 — 판정이 준 입질 · 낚을 것으로 시작하고 놓치면 차례와 함께 알린다", () => {
  const initial = makeFishingPreview();
  const cast = { type: "cast", now: 0, wait: 5000, catch: FISH[0], q: 3 };
  assert.equal(fishingPreview(initial, { ...cast, catch: null }), initial);
  const waiting = fishingPreview(initial, cast);
  assert.equal(fishingPreview(waiting, cast), waiting);
  assert.equal(fishingPreview(waiting, { type: "reel", now: 4900 }), waiting);
  assert.deepEqual(fishingPreview(waiting, { type: "reel", now: 5000 }).result, { missed: true, q: 3 });
  assert.deepEqual(fishingPreview(waiting, { type: "tick", now: 6800 }).result, { missed: true, q: 3 });
});

test("등급별 2~7회 타이밍을 통과해야 낚은 결과가 차례와 함께 나온다", () => {
  for (const tier of FISH_TIERS) {
    const item = FISH.find((fish) => fish.tier === tier);
    const state = land(makeFishingPreview(), item);
    assert.deepEqual(state.result, { item, q: 7 });
    assert.equal(state.cast, null);
    assert.equal(fishingPreview(state, { type: "reel", now: 50000 }), state);
  }
});

test("판정 — 미끼를 쓰고 시간 창 안에서 한 번만 낚는다 · 바구니 · 양말 · 기부 · 별", () => {
  const { g, h } = angler();
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", cast: POOL }), false);   // 미끼 없음
  h.bag.fs = { b: 3, k: {}, d: 0 };
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", cast: { x: 0, y: 0 } }), false);   // 물 밖
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", cast: POOL }), true);
  assert.equal(h.bag.fs.b, 2);
  assert.equal(h.fsh.length, 6);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", reel: h.fc.q }), false);   // 너무 빠르다 — 미끼만 잃는다
  assert.equal(h.fc, null);
  assert.equal(catchOn(g, h, "common"), true);
  assert.equal(h.bag.fs.k.common, 1);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", reel: h.fq }), false);   // 같은 던지기로 두 번은 안 된다
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", sell: "common" }), true);
  assert.equal(h.bag.xs, 1);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", sell: "common" }), false);   // 바구니가 비었다
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", prize: "donate" }), false);   // 옛 요청은 받지 않는다
  h.bag.fs.k.rare = 101; h.bag.ox = 0;
  for (let i = 1; i <= 100; i++) assert.equal(rpgTrain(g, 0, { op: "iceFishing", donate: "rare" }), true);
  assert.equal(h.bag.fs.d, 100);
  assert.equal(h.bag.ox, FISHING.donationOnyx * FISHING.donationMarks.length);
  assert.equal(h.bag.xt.g, 1);
  assert.equal(h.bag.xm.star, 1);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", donate: "rare" }), true);
  assert.equal(h.bag.xm.star, 1);   // 별은 한 번
});

test("판정 — 움직이면 낚지 못하고 산타 보스 미끼는 낚시터에 들어오면 옮긴다", () => {
  const { g, h } = angler("움직임");
  h.bag.fs = { b: 1, k: {}, d: 0 };
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", cast: POOL }), true);
  h.x += ICE_FISHING_MAP.moveCancel + 5;
  const [lo] = reelSpan(h.fc.wait, CATCHES[h.fc.ci].tier), real = Date.now, at = h.fc.at, q = h.fc.q;
  Date.now = () => at + lo + 1;
  try { assert.equal(rpgTrain(g, 0, { op: "iceFishing", reel: q }), false); } finally { Date.now = real; }
  h.bag.xm = { bait: 7 }; h.map = "plaza"; Object.assign(h, ICE_FISHING_MAP.entrance);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing" }), true);
  assert.equal(h.bag.fs.b, 7); assert.equal(h.bag.xm.bait, 0);
});

test("물고기 외 보상 네 종류 — 굴림과 판정 지급", () => {
  for (const [roll, id] of [[0.01, "armor"], [0.06, "coin-1"], [0.14, "coin-5"], [0.19, "ornament"]]) assert.equal(rollCatch(() => roll).id, id);
  const { g, h } = angler("보상");
  h.bag.fs = { b: 9, k: {}, d: 0 }; h.coins = 0;
  const a0 = (h.bag.a || []).length;
  assert.equal(catchOn(g, h, "armor"), true);
  assert.equal(h.bag.a.length, a0 + 1);
  assert.deepEqual([h.bag.a.at(-1).s, h.bag.a.at(-1).g, h.bag.a.at(-1).set], ["body", 0, undefined]);
  assert.equal(catchOn(g, h, "ornament"), true);
  assert.equal(h.bag.xm.orn, 1);
  assert.equal(catchOn(g, h, "coin-5"), true);
  assert.equal(h.coins, 5);
});

test("테스트 방의 이벤트 마스터 앞에서만 낚시터로 이동하고 광장으로 돌아온다", () => {
  const { id, entrance, spawn, returnAt } = ICE_FISHING_MAP;
  const g = makeWorld();
  const seats = [{ id: "fish-test", name: "낚시", hero: { name: "낚시", job: "warrior", gender: "m" } }];
  rpgSyncSeats(g, seats);
  rpgJoin(g, 0, { name: "낚시", lv: 1 }, "fish-test");
  const h = g.heroes[0], enter = { op: "iceFishing" };
  Object.assign(h, entrance);
  assert.equal(rpgTrain(g, 0, enter), XMAS_LIVE);
  h.map = "plaza";   // 실제 게임에 열렸으면 방금 들어갔다 — 광장으로 되돌려 이어 본다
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

test("미끼는 캐릭터 지갑으로 사서 가방 미끼(bag.fs.b)에 쌓인다", () => {
  const { g, h } = angler("지갑");
  h.coins = 150; h.bag.ox = 1; h.map = "plaza";
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "coins" }), false);   // 낚시터 밖
  h.map = ICE_FISHING_MAP.id;
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "coins" }), true);
  assert.equal(h.coins, 150 - FISHING.baitPrices.coins);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "coins" }), false);   // 모자람
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", bait: "onyx" }), true);
  assert.equal(h.bag.ox || 0, 0);
  assert.equal(h.bag.fs.b, FISHING.baitPack * 2);
});

test("찌 자리는 던질 때 판정이 정해 손님 화면에도 실어 보낸다", () => {
  const seats = [{ id: "찌", name: "찌", hero: { name: "찌", job: "warrior", gender: "m" } }];
  const { g, h } = angler("찌");
  h.bag.fs = { b: 1, k: {}, d: 0 };
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", line: { b: 1 } }), false);   // 던지기 전
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", cast: POOL }), true);
  assert.equal(rpgTrain(g, 0, { op: "iceFishing", line: { b: 1 } }), true);
  const guest = makeWorld();
  rpgSyncSeats(guest, seats);
  rpgApply(guest, rpgPack(g));
  assert.deepEqual(guest.heroes[0].fsh.slice(0, 4), [POOL.x, POOL.y, 1, h.fc.q]);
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
