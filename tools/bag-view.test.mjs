/* 가방 화면의 셈(bagView.js) — 12월 28일 지침서의 확인 항목. node --test tools/bag-view.test.mjs */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MATERIALS } from "../src/game/itemData.js";
import { itemCell } from "../src/game/itemIconData.js";
import { newBag, itemBonus } from "../src/game/shop.js";
import { bagItems, filterItems, sortItems, sortsFor, compareRows, NO_FILTER, KINDS, matKind } from "../src/game/bagView.js";

test("모든 재료와 물약에 그림이 있다 — 그림 장과 연결표의 칸 수도 같다", () => {
  const none = [...MATERIALS.filter((m) => !m.img && matKind(m) !== "alch").map((m) => `m:${m.id}`), "wp:", "gd:", "nt:", "p:adv_reset", "p:elem_swap", "p:xp2", "w:gun", "w:grim"].filter((k) => !itemCell(k));
  assert.deepEqual(none, []);
  const py = [...readFileSync(new URL("../design/items/make-item-icons.py", import.meta.url), "utf8").matchAll(/@item\("([^"]+)"\)/g)].map((x) => x[1]);
  py.forEach((k, i) => assert.deepEqual([itemCell(k).style.left, itemCell(k).style.top], [`${-(i % 8) * 100}%`, `${-Math.floor(i / 8) * 100}%`], k));
});

const hero = () => {
  const bag = newBag();
  bag.w = [{ u: 1, t: "sword", r: 0, g: 4, p: 10 }, { u: 2, t: "sword", r: 5, g: 4, p: 10, up: 12 }, { u: 3, t: "axe", r: 5, g: 1, p: 10 }, { u: 4, t: "dagger", r: 9, g: 4, p: 10 }, { u: 8, t: "staff", r: 9, g: 4, p: 10 }];
  bag.e = 1;
  bag.a = [{ u: 5, s: "head", g: 3 }, { u: 6, s: "head", g: 3 }, { u: 7, s: "feet", g: 0 }];
  bag.p = { speed1: 3, speed2: 120, heal_s: 1 };
  bag.qs = ["", "speed2", ""];
  bag.m = { fur: 999, blue: 5, herb: 7 };
  bag.wp = 2;
  return { lv: 100, job: "warrior", map: "plaza", bag };
};
const gear = (h) => bagItems(h).filter((it) => it.tab === "gear");

test("줄 세우기는 물품 수와 key 를 바꾸지 않는다", () => {
  const list = bagItems(hero()), keys = list.map((it) => it.key).sort();
  assert.equal(new Set(keys).size, keys.length);
  for (const tab of ["all", "gear", "use", "mat"]) for (const kind of ["all", "weapon", "armor", "acc"]) for (const [id] of sortsFor(tab, kind))
    assert.deepEqual(sortItems(list, id).map((it) => it.key).sort(), keys);
});
test("무기 · 전설 · 공격력 높은 순이면 가장 센 무기가 맨 위", () => {
  const h = hero(), list = sortItems(filterItems(gear(h), { kind: "weapon", sub: "all", grade: "전설" }, ""), "atk");
  assert.deepEqual(list.map((it) => it.key), ["w:2", "w:1", "w:4", "w:8"]);      // 치명타 단검은 단위가 달라 뒤, 검사에게 지팡이는 맨 뒤
  const [row] = compareRows(h, list[0]), d = itemBonus(h.bag.w[1]) - itemBonus(h.bag.w[0]);
  assert.equal(row.diff, `+${d}`); assert.equal(row.up, 1);
});
test("장착을 바꾸면 비교 기준도 바뀐다 · 스탯이 다르면 두 줄", () => {
  const h = hero(); h.bag.e = 2;
  const list = gear(h), one = list.find((it) => it.key === "w:1");
  assert.equal(list.find((it) => it.on && it.w).key, "w:2");
  assert.equal(compareRows(h, one)[0].up, -1);
  assert.equal(compareRows(h, list.find((it) => it.key === "w:4")).length, 2);
  assert.match(compareRows(h, list.find((it) => it.key === "a:head:3:"))[0].diff, /^\+20%$/);
});
test("이동 속도로 찾으면 이속 물약만 · 칸 아래 숫자로 가린다", () => {
  const list = filterItems(bagItems(hero()).filter((it) => it.tab === "use"), NO_FILTER, "이동 속도");
  assert.deepEqual(list.map((it) => [it.key, it.tag, it.n, it.slot]), [["p:speed1", "+30%", 3, 0], ["p:speed2", "+50%", 120, 2]]);
});
test("거른 물품은 목록에서 빠진다 · 다 쓴 물약도 빠진다", () => {
  const h = hero();
  assert.equal(filterItems(gear(h), { kind: "weapon", sub: "bow", grade: "all" }, "").length, 0);
  assert.equal(gear(h).find((it) => it.sub === "head").n, 2);
  delete h.bag.p.heal_s;
  assert.ok(!bagItems(h).some((it) => it.key === "p:heal_s"));
});
test("모든 물품은 자기 탭의 갈래 가운데 하나에 든다", () => {
  for (const it of bagItems(hero())) assert.ok(KINDS[it.tab].some(([id]) => id === it.kind), it.key);
});
