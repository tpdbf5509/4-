// 관리자는 가방이 꽉 차도 거래 · 장터로 받는다(12월 20일 사용자). 일반 캐릭터는 그대로 막힌다
import { test } from "node:test";
import assert from "node:assert/strict";
import { tradeExchange } from "../server/src/ledger-trade.js";

const full = () => ({ coins: 0, bag: { n: 100, w: Array.from({ length: 40 }, (_, i) => ({ u: i + 1, t: "sword", r: 0, g: 0, p: 0 })), a: [], m: { dungeon_ticket: 999 } } });
const NONE = { coins: 0, items: [] };
const sword = { coins: 0, items: [{ k: "w", u: "7", item: { t: "sword", r: 0, g: 0, p: 0 } }] };
const tickets = { coins: 5, items: [{ k: "m", u: "dungeon_ticket", n: 3 }] };

test("일반 캐릭터는 가방이 차면 거래가 막힌다", () => {
  assert.throws(() => tradeExchange(full(), NONE, sword), /trade_capacity/);
  assert.throws(() => tradeExchange(full(), NONE, tickets), /trade_capacity/);
});
test("관리자는 가방이 차도 받는다", () => {
  const d = tradeExchange(full(), NONE, sword, true);
  assert.equal(d.bag.w.length, 41);
  const t = tradeExchange(full(), NONE, tickets, true);
  assert.equal(t.coins, 5);
  assert.ok(t.bag.m.dungeon_ticket >= 999);
});
