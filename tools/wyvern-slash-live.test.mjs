import test from "node:test";
import assert from "node:assert/strict";
import { makeWorld, rpgJoin, rpgSyncSeats, rpgStep, rpgPack, rpgApply, sandboxDummies, wyvernEngine } from "../src/game/rpg.js";
import { rpgInput } from "../src/game/rpgInput.js";
import { unlockWyvern, wyvernSpd, wyvernTake, wyvernView } from "../src/game/wyvernJob.js";
import { gameSkillInfo } from "../src/game/gameSkillInfo.js";
import { RESET, GIFT } from "../src/game/itemData.js";

function room(last = 50) {
  const g = makeWorld();
  g.out = [];
  g.wb.lastHour = Infinity;
  const seats = ["a","b"].map(id => ({id, name:id, hero:{name:id, job:"warrior", gender:"m"}}));
  rpgSyncSeats(g, seats);
  seats.forEach(({id}, i) => {
    rpgJoin(g, i, { name:id, rs:RESET.id, gift:GIFT.id, lv:200, stats:{str:100}, bag:{} }, id);
    const h = g.heroes[i];
    h.map = "train";
    h.x = 700;
    h.y = 700;
    h.auto = 0;
    unlockWyvern(h, {lv:1, tr:[[50,0],[50,0],[last,0]]});
  });
  const run = n => { for (let i=0; i<n; i++) rpgStep(g, .05); };
  run(1);
  for (const h of g.heroes) if (h) h.wy.blood = 100;
  sandboxDummies(g, "train", [[950,700]]);
  const input = (phase, cls=1) => rpgInput(g, {cls, kind:"hidden", dir:{op:"use", s:"slash", phase}, pt:[950,700]});
  const guest = () => {
    const other = makeWorld();
    rpgApply(other, JSON.parse(JSON.stringify(rpgPack(g))));
    return other.heroes[1];
  };
  return {g, h:g.heroes[1], input, run, guest};
}

test("일반 방 두 번째 자리에서 연마 해금, 차징 유지와 타격이 손님에게 동기화된다", () => {
  const {g,h,input,run,guest} = room();
  assert.ok(!g.test);
  assert.equal(gameSkillInfo(h).info.skills.at(-1).lock, false);
  input("start");
  input("start");
  assert.equal(h.wy.blood, 50);
  assert.equal(wyvernSpd(h), .1);
  assert.equal(wyvernTake(wyvernEngine,g,h,100),70);
  assert.ok(!g.heroes[0].wy.sbSlash);
  run(180);
  assert.equal(wyvernView(guest()).charge,"MAX");
  const q = h.wy.sbSlash;
  assert.equal(q.target?.x,950);
  input("release");
  input("release");
  assert.equal(h.wy.cd.slash,45);
  run(6);
  assert.ok(h.x > 950);
  assert.equal(q.hit.size,1);
  const v = wyvernView(guest());
  assert.ok(v.cd.slash > 44);
  assert.equal(v.sbTrails.length,1);
  assert.equal(v.sbTrails[0].ex,Math.round(h.x));
  run(120);
  assert.equal(h.wy.sbTrails.length,0);
  assert.equal([...q.hit.values()][0].n,5);
  assert.equal(g.heroes[0].x,700);
});
test("연마 149와 안전 지대에서는 시작 불가, 취소와 맵 이동 시 차징 정리", () => {
  const {h,input,run} = room(49);
  assert.equal(gameSkillInfo(h).info.skills.at(-1).lock,true);
  input("start");
  assert.ok(!h.wy.sbSlash);
  h.bag.hj.jobs.wyvern.tr[2][0]=50;
  h.map="plaza";
  input("start");
  assert.ok(!h.wy.sbSlash);
  h.map="train";
  input("start");
  input("cancel");
  assert.equal(h.wy.blood,90);
  assert.equal(h.wy.cd.slash,5);
  run(102);
  input("start");
  assert.ok(h.wy.sbSlash);
  h.map="plaza";
  run(1);
  assert.ok(!h.wy.sbSlash);
  assert.equal(wyvernSpd(h),1);
});

test("훈련장 스택 가득·쿨타임 끄기 상태에서 이동 입력 없이도 내 화면이 돌진을 따라간다", () => {
  const {g,h,input,run} = room();
  const client = makeWorld();
  client.mySeat = h.pi;
  const sync = () => rpgApply(client, JSON.parse(JSON.stringify(rpgPack(g))));
  for (const op of ["stack", "nocd"]) rpgInput(g, {cls:h.pi, kind:"train", dir:{op}});
  run(1);
  sync();
  const me = client.heroes[h.pi];
  assert.equal(me.x,700);
  assert.ok(!client.ackHoldQ);
  input("start");
  run(10);
  sync();
  assert.equal(wyvernSpd(me),.1);
  assert.equal(me.wyv.slashReady,true);
  input("release");
  for (let n=0;n<7;n++) {
    run(1);
    sync();
    assert.equal(me.x,Math.round(h.x));
    assert.equal(wyvernSpd(me),0);
  }
  assert.ok(me.x > 950);
  assert.equal(h.trn.hits,1);
  assert.equal(me.wyv.cd.slash,0);
  assert.equal(me.wyv.blood,100);
  run(15);
  sync();
  assert.equal(wyvernSpd(me),1);
});

test("20Hz 돌진 위치 사이를 화면에서만 이어 그리고 서버의 끝점을 지나지 않는다", async () => {
  const { slashFrame } = await import("../src/game/sandboxSlashArt.js");
  const h = {x:120, y:60, wyv:{sbSlash:{charging:false}}};
  const receive = (t, ex) => {
    h.wyv.sbTrails = [{x:0,y:0,t,ex,ey:ex/2}];
  };
  receive(.1, 20);
  slashFrame(h, 1);
  slashFrame(h, 1.05);
  receive(.15, 120);
  const a = slashFrame(h, 1.066).point.x;
  const b = slashFrame(h, 1.082).point.x;
  const c = slashFrame(h, 1.1).point.x;
  assert.ok(20 < a && a < b && b < c && c <= 120);
  assert.equal(slashFrame(h,1.2).point.x,120);
  assert.equal(h.x,120);
  assert.equal(h.wyv.sbTrails[0].ex,120);
  receive(.35, 240);
  slashFrame(h,1.25);
  assert.equal(slashFrame(h,1.35).point,null);
  h.wyv.sbTrails = [];
  assert.equal(slashFrame(h,1.4),null);
});
