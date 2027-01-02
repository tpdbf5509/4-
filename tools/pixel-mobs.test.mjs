import test from "node:test";
import assert from "node:assert/strict";
import { pixelMobFrame } from "../src/game/pixelMobArt.js";

test("도트 몬스터는 상태에 맞는 칸을 고른다", () => {
  const f = (type, o) => pixelMobFrame({ type, age: 0, ...o });
  assert.equal(f("wolf", {}), 0);
  assert.equal(f("wolf", { moving: 1 }), 1);
  assert.equal(f("wolf", { bite: 0.25 }), 9);                // 입을 벌린다
  assert.equal(f("wolf", { bite: 0.05 }), 10);               // 내민다
  assert.equal(f("boar", { bite: 0.2 }), 9);                 // 몸을 낮춘다
  assert.equal(f("boar", { bite: 0.2, moving: 1 }), 10);     // 돌진
  assert.equal(f("rabbit", { bite: 0.2, moving: 1 }), 1);    // 공격 칸이 없으면 뛰기
  assert.equal(f("gorilla", { bite: 0.2 }), 9);              // 가슴을 두드린다
  assert.equal(f("gorilla", { bite: 0.2, age: 0.13 }), 10);
  assert.equal(f("goblin", { bite: 0.25 }), 9);              // 찌르기
  assert.equal(f("orc", { bite: 0.2 }), 9);                  // 도끼를 치켜든다
  assert.equal(f("orc", { bite: 0.1 }), 10);                 // 내려찍는다
  assert.equal(f("skeletal", { bite: 0.2 }), 10);            // 칼을 뒤로 뺐다가
  assert.equal(f("skeletal", { bite: 0.1 }), 9);             // 찌른다
  for (let a = 0; a < 3; a += 0.05) assert.ok(f("boar", { moving: 1, age: a }) <= 8);
});
