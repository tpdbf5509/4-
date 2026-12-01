// 장부 차례(server/src/ledger-do.js makeQueue) — 같은 캐릭터 · 혼자 요청은 차례를 지키고, 다른 캐릭터끼리는 함께 돈다(12월 1일)
import { test } from "node:test";
import assert from "node:assert/strict";
import { makeQueue, laneOf } from "../server/src/ledger-do.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

test("다른 캐릭터 저장은 함께 돈다", async () => {
  const q = makeQueue(), t0 = Date.now();
  await Promise.all(["가", "나", "다", "라"].map((n) => q(laneOf("rpg_srv_save", { p_name: n }), () => wait(50))));
  assert.ok(Date.now() - t0 < 150);
});

test("같은 캐릭터는 차례대로", async () => {
  const q = makeQueue(), log = [];
  const job = (i, ms) => async () => { log.push(`s${i}`); await wait(ms); log.push(`e${i}`); };
  await Promise.all([q(laneOf("rpg_srv_save", { p_name: "가" }), job(1, 30)), q(laneOf("rpg_live", { p_name: "가" }), job(2, 5))]);
  assert.deepEqual(log, ["s1", "e1", "s2", "e2"]);
});

test("거래 같은 혼자 요청은 앞뒤를 모두 막는다", async () => {
  const q = makeQueue(), log = [];
  const job = (i, ms) => async () => { log.push(`s${i}`); await wait(ms); log.push(`e${i}`); };
  const a = q(laneOf("rpg_srv_save", { p_name: "가" }), job(1, 30));
  const b = q(laneOf("rpg_trade_action", {}), job(2, 20));
  const c = q(laneOf("rpg_srv_save", { p_name: "나" }), job(3, 5));
  await Promise.all([a, b, c]);
  assert.deepEqual(log, ["s1", "e1", "s2", "e2", "s3", "e3"]);
});

test("실패한 요청이 뒤를 막지 않는다", async () => {
  const q = makeQueue();
  await assert.rejects(q(null, async () => { throw new Error("x"); }));
  assert.equal(await q(laneOf("rpg_live", { p_name: "가" }), async () => 7), 7);
  assert.equal(await q(null, async () => 8), 8);
});

test("모르는 함수는 혼자 돈다", () => {
  assert.equal(laneOf("rpg_market", {}), null);
  assert.equal(laneOf("rpg_honor_week", {}), "");
  assert.equal(laneOf("rpg_hidden", { p_op: "claim", p_name: "가" }), null);
  assert.equal(laneOf("rpg_hidden", { p_op: "list" }), "");
});
