import test from "node:test";
import assert from "node:assert/strict";
import { makeWorld, rpgJoin, rpgSyncSeats, rpgStep, sandboxDummies, wyvernEngine } from "../src/game/rpg.js";
import { unlockWyvern, wyvernSpd, wyvernTake } from "../src/game/wyvernJob.js";
import { slashInput, stepSlash } from "../src/game/sandboxSlash.js";
import { RESET, GIFT } from "../src/game/itemData.js";

function setup(level = 50) {
  const g = makeWorld();
  g.test = 1;
  g.out = [];
  g.wb.lastHour = Infinity;
  rpgSyncSeats(g, [{ id: "p", name: "용", hero: { name: "용", job: "warrior", gender: "m" } }]);
  rpgJoin(g, 0, { name: "용", rs: RESET.id, gift: GIFT.id, lv: 200, stats: { str: 100 }, bag: {} }, "p");
  const h = g.heroes[0];
  h.map = "sandbox";
  h.x = 700;
  h.y = 1000;
  h.auto = 0;
  unlockWyvern(h, {
    lv: 1,
    tr: [
      [50, 0],
      [50, 0],
      [level, 0],
    ],
  });
  rpgStep(g, 0.01);
  h.wy.blood = 100;
  sandboxDummies(g, h.map, [
    [800, 1000],
    [1100, 1000],
    [700, 800],
  ]);
  const input = (op, pt = [1100, 1000]) => slashInput(g, op, pt);
  const run = (n, pt = [1100, 1000]) => {
    for (let i = 0; i < n; i++) stepSlash(g, 0.05, pt, () => {});
  };
  return { g, h, input, run };
}
test("연마 합계 149, 다른 맵, 용혈 부족이면 발동 불가", () => {
  const { h, input } = setup(49);
  input("start");
  assert.ok(!h.wy.sbSlash);
  h.bag.hj.jobs.wyvern.tr[2][0] = 50;
  h.map = "field";
  input("start");
  assert.ok(!h.wy.sbSlash);
  h.map = "sandbox";
  h.wy.blood = 49;
  input("start");
  assert.ok(!h.wy.sbSlash);
});
test("직업 레벨 1도 연마 150이면 해금, 8초 후 계속 유지, 관통과 작열은 한 번씩", () => {
  const { g, h, input, run } = setup();
  input("start");
  input("start");
  assert.equal(h.wy.blood, 50);
  assert.equal(wyvernSpd(h), 0.1);
  assert.equal(wyvernTake(wyvernEngine, g, h, 100), 70);
  run(160);
  const q = h.wy.sbSlash;
  assert.equal(q.p, 1);
  run(60);
  assert.equal(h.x, 700);
  assert.equal(q.time, 8);
  input("release");
  assert.equal(q.power, 180);
  assert.equal(h.wy.cd.slash, 45);
  run(18);
  assert.equal(h.x, 1200);
  assert.equal(q.hit.size, 2);
  assert.equal(h.wy.sbSlash, null);
  assert.equal(wyvernSpd(h), 1);
  run(105);
  assert.equal(g.sbTrails.length, 0);
  for (const v of q.hit.values()) {
    assert.equal(v.n, 5);
    assert.ok(v.blast);
  }
  input("start");
  assert.ok(!h.wy.sbSlash);
});
test("취소는 용혈 80% 반환, 5초 대기, 역린 해방은 5초 충전과 무소모", () => {
  const { h, input, run } = setup();
  input("start");
  run(10);
  input("cancel");
  input("release");
  assert.equal(h.wy.blood, 90);
  assert.equal(h.wy.cd.slash, 5);
  assert.ok(!h.wy.sbSlash);
  h.wy.cd.slash = 0;
  h.wy.aw = 15;
  h.wy.blood = 0;
  input("start");
  run(100);
  assert.equal(h.wy.sbSlash.p, 1);
  assert.equal(h.wy.sbSlash.cut, 0.45);
  input("cancel");
  assert.equal(h.wy.blood, 0);
});
test("4초 충전, 겨눈 적이 사라지면 가까운 적으로 전환", () => {
  const { g, h, input, run } = setup();
  input("start");
  run(80);
  h.wy.sbSlash.target.dead = true;
  input("release");
  const q = g.sbTrails[0];
  assert.ok(Math.abs(q.power - 55) < 0.01);
  assert.equal(q.target.x, 800);
  run(20);
  assert.equal(h.x, 900);
  assert.equal(q.hit.size, 1);
  assert.equal([...q.hit.values()][0].n, 0);
});
test("실제 방과 다른 직업에서는 입력 무시", () => {
  const { g, h, input } = setup();
  g.test = 0;
  input("start");
  assert.ok(!h.wy.sbSlash);
  g.test = 1;
  h.bag.hj.active = "engineer";
  input("start");
  assert.ok(!h.wy.sbSlash);
  assert.equal(h.wy.blood, 100);
});
test("일반 방 입력으로는 염룡일섬을 쓸 수 없다", async () => {
  const { rpgHidden } = await import("../src/game/rpg.js");
  const { g, h } = setup();
  rpgHidden(g, 0, { op: "use", s: "slash" });
  assert.ok(!h.wy.sbSlash);
  assert.equal(h.wy.blood, 100);
});

test("돌진과 폭발은 불투명 단색 입자로 그리고 같은 시각의 위치를 유지한다", async () => {
  const { drawSlash } = await import("../src/game/sandboxSlashArt.js");
  const { g, h, input, run } = setup();
  input("start");
  run(160);
  input("release");
  run(6);
  const frame = (t) => {
    const marks = [];
    const ctx = new Proxy({}, {
      get: (_, key) => (...args) => {
        assert.ok(args.every(Number.isFinite));
        if (key === "moveTo") marks.push(args);
      },
      set: (_, key, value) => {
        assert.equal(key, "fillStyle");
        assert.match(value, /^#[a-f0-9]{6}$/i);
        return true;
      },
    });
    g.sbTrails[0].t = t;
    drawSlash(ctx, { cam: {x: 0, y: 0}, sbTrails: g.sbTrails }, h, t, .78);
    return marks;
  };
  for (const t of [.2,.34,.7,1.08]) {
    const marks = frame(t);
    assert.ok(marks.length > 100);
    assert.deepEqual(frame(t), marks);
  }
  assert.equal(frame(3.1).length, 0);
});
