// 성탄의 별지기 칭호 — 일곱 능력치 3% 가 룬 합에 붙고, 결투장에서도 듣는다(12월 28일)
import { test } from "node:test";
import assert from "node:assert/strict";
import { runeSum, runeAtkMul, runeHpMul, runeAspdMul, runeSpd, runeCritAdd, runeCdmgAdd, runeTake } from "../src/game/rune.js";
import { titleStat, titleUpText, titleUp, TITLE_BY_ID } from "../src/game/socialData.js";

const hero = (titles, map = "plaza") => ({ map, titles, hp: 100, max: 100, bag: { v: 1 } });

test("칭호가 없으면 룬 합이 없다", () => {
  assert.equal(runeSum(hero([])), null);
  assert.equal(runeAtkMul(hero([])), 1);
});

test("성탄의 별지기 — 일곱 가지 3%", () => {
  const h = hero(["xmas_star"]);
  assert.ok(Math.abs(runeAtkMul(h) - 1.03) < 1e-9);
  assert.ok(Math.abs(runeHpMul(h) - 1.03) < 1e-9);
  assert.ok(Math.abs(runeAspdMul(h) - 1.03) < 1e-9);
  assert.ok(Math.abs(runeSpd(h) - 0.03) < 1e-9);
  assert.ok(Math.abs(runeCritAdd(h, null) - 0.03) < 1e-9);
  assert.ok(Math.abs(runeCdmgAdd(h, null) - 0.03) < 1e-9);
  assert.ok(Math.abs(runeTake(h, 100, null) - 97) < 1e-6);
  assert.equal(titleStat(h.titles, "hp"), 0);      // 옛 체력 +44 는 없어졌다
  assert.match(titleUpText(titleUp(TITLE_BY_ID.xmas_star)), /공격력 \+3%/);
});

test("결투장 — 모두 듣는다", () => {
  const h = hero(["xmas_star"], "arena");
  assert.ok(Math.abs(runeAtkMul(h) - 1.03) < 1e-9);
  assert.ok(Math.abs(runeSpd(h) - 0.03) < 1e-9);
});

test("칭호를 새로 얻으면 기억한 합을 다시 센다", () => {
  const h = hero([]);
  h.bag.rn = { n: 1, l: [], e: [0, 0, 0, 0] };
  assert.equal(runeAtkMul(h), 1);
  h.titles = ["xmas_star"];
  assert.ok(Math.abs(runeAtkMul(h) - 1.03) < 1e-9);
});
