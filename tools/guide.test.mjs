import test from "node:test";
import assert from "node:assert/strict";
import { GUIDE, GUIDE_ORDER, guideBark, guideNext, guideTalk, guideView } from "../src/game/guideData.js";
import { REQUESTS } from "../src/game/requestData.js";

const N = REQUESTS.questmaster[GUIDE.quest].n;
const v0 = { lv: 1, xp: 0, need: 30, left: 2, map: "plaza", hp: 1, down: false, req: null, fin: false, job: "mage", name: "새싹", moveHow: "W A S D 키로" };
const req = (n, i = GUIDE.quest) => ({ i, n });

test("처음부터 끝까지 한 단계씩 넘어간다", () => {
  let at = "hello";
  const step = (v, want) => { at = guideNext(at, { ...v0, ...v }); assert.equal(at, want); };
  step({}, "hello");
  step({ heard: true }, "move");
  step({ walked: true }, "master");
  step({ req: req(0) }, "gate");
  step({ req: req(0), map: "field" }, "hunt");
  step({ req: req(N), map: "field" }, "report");
  step({ map: "field", lv: 2, left: 4, fin: true }, "stat");
  step({ map: "field", lv: 2, left: 0, fin: true }, "end");
  step({ map: "plaza", lv: 9, fin: true }, "end");
});
test("퀘스트를 포기하면 퀘스트 마스터로 돌아가고 보스 의뢰로는 넘어가지 않는다", () => {
  assert.equal(guideNext("hunt", { ...v0, lv: 2, left: 0, map: "field" }), "master");
  assert.equal(guideNext("master", { ...v0, req: req(0, 1) }), "master");
  assert.match(guideView("master", { ...v0, req: req(0, 1) }, () => "E").line, /포기/);
});
test("사냥 중에 레벨이 오르면 스탯을 알려 주고 사냥으로 돌아온다", () => {
  const f = { ...v0, map: "field", req: req(5), lv: 2, left: 4 };
  assert.equal(guideNext("hunt", f), "stat");
  assert.equal(guideNext("stat", { ...f, left: 0 }), "hunt");
  assert.equal(guideNext("stat", { ...f, leveled: true }), "hunt");           // 나중에 찍기
  assert.equal(guideNext("hunt", { ...f, lv: 3, leveled: true }), "hunt");    // 한 번 알려 줬으면 다시 끌고 가지 않는다
  assert.equal(guideNext("report", { ...f, req: null, fin: true, leveled: true }), "end");
});
test("퀘스트를 끝내도 1레벨이면 조금 더 잡게 한다", () => {
  const v = { ...v0, map: "field", fin: true, xp: 25 };
  assert.equal(guideNext("report", v), "stat");
  assert.match(guideView("stat", v, () => "").line, /25\/30/);
});
test("모든 단계의 칸과 대화가 만들어지고 화살표는 지금 맵을 가리킨다", () => {
  for (const map of ["plaza", "field", "train", "dawnwood"]) for (const id of GUIDE_ORDER) for (const r of [null, req(3)]) {
    const v = { ...v0, map, req: r }, w = guideView(id, v, () => "");
    assert(w.title && w.line && !/undefined|NaN/.test(w.title + w.line + JSON.stringify(guideTalk(id, v) || "")));
    if (w.target) assert.equal(w.target.map, map);
  }
});
test("사냥 중 한마디는 새로 생긴 일에만 한다", () => {
  const a = { ...v0, req: req(0) }, b = { ...v0, req: req(1) };
  assert(guideBark(a, b)); assert.equal(guideBark(b, b), "");
  assert.match(guideBark(b, { ...b, hp: 0.2 }), /체력/);
});
