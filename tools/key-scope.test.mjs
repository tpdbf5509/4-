import test from "node:test";
import assert from "node:assert/strict";
import { defaultKeys, BLOOD_ACTS, bindKey } from "../src/game/keys.js";
import { activeActs, keyLayout, offCount } from "../src/game/keyScope.js";

const ids = (L) => L.flatMap((s) => s.rows.map((r) => r.a.id));

test("일반 직업은 혈 행동 · 전직 칸이 숨는다", () => {
  const on = activeActs({ blood: false, gambler: false, adv: "" });
  BLOOD_ACTS.forEach((a) => assert.ok(!on.has(a)));
  assert.ok(on.has("use1") && on.has("wskill") && !on.has("adv") && !on.has("advUlt") && !on.has("healMode"));
});
test("전직마다 전용 칸만 열린다", () => {
  assert.ok(activeActs({ adv: "summoner" }).has("advUlt"));
  assert.ok(!activeActs({ adv: "summoner" }).has("healMode"));
  assert.ok(activeActs({ adv: "healer" }).has("healMode"));
  assert.ok(activeActs({ adv: "knight" }).has("adv"));
});
test("혈 직업은 혈 행동만, 일반 스킬 칸은 숨는다", () => {
  const on = activeActs({ blood: true });
  assert.ok(on.has("bShot") && on.has("bAwake") && !on.has("use1") && !on.has("adv"));
});
test("도박꾼은 빌려 쓰는 행동만", () => {
  const on = activeActs({ gambler: true });
  ["use1", "use2", "bSmash", "bSword", "use5", "adv", "skill", "wskill"].forEach((a) => assert.ok(on.has(a)));   // wskill — 도파민(11월 27일)
  assert.ok(!on.has("bShot"));
});
test("숨겨도 저장된 키는 그대로 · 모르면 모두 보인다", () => {
  const b = defaultKeys();
  keyLayout(b, { blood: false, adv: "" });
  assert.deepEqual(b, defaultKeys());
  assert.equal(ids(keyLayout(b, null)).length, Object.keys(b).length);
  assert.equal(offCount(null), 0);
});
test("겹침은 쓰는 행동끼리만 센다", () => {
  const b = defaultKeys();   // 혈 행동 3 · 4 가 3 · 4 번 키지만 일반 직업에서는 숨는다
  const L = keyLayout(b, { adv: "" });
  assert.ok(L.every((s) => s.rows.every((r) => !r.conflict.length)));
  const c = { ...b, use2: ["Digit1", ""] };   // 일부러 겹치게
  const rows = keyLayout(c, { adv: "" }).flatMap((s) => s.rows);
  assert.ok(rows.find((r) => r.a.id === "use1").conflict.length === 1);
});
test("showOff 면 안 쓰는 행동도 잠긴 줄로", () => {
  const rows = keyLayout(defaultKeys(), { adv: "" }, true).flatMap((s) => s.rows);
  assert.ok(rows.find((r) => r.a.id === "bShot" && !r.on));
  assert.ok(bindKey);
});

// 격자 연습장(11월 18일) — 물약 · 창 키는 아예 없고, 연습장 히든 직업은 빌린 칸과 스킬 이름이 보인다
import { WY_SLOTS, WY_SKILLS, WY_CLAW } from "../src/game/wyvernData.js";
test("연습장 키 설정은 고른 직업의 행동만 보인다", () => {
  const who = { sandbox: true, blood: false, adv: "", hidden: { slots: WY_SLOTS, skills: WY_SKILLS, fire: WY_CLAW.name } };
  const on = activeActs(who);
  WY_SLOTS.forEach((q) => assert.ok(on.has(q.act)));
  ["pot1", "talk", "bag", "chat", "bConv"].forEach((a) => assert.ok(!on.has(a)));
  assert.ok(on.has("skills"));
  const all = ids(keyLayout(defaultKeys(), who, true));
  assert.ok(!all.includes("pot1") && !all.includes("bag"));
  const fire = keyLayout(defaultKeys(), who).flatMap((s) => s.rows).find((r) => r.a.id === "fire");
  assert.equal(fire.note, WY_CLAW.name);
  const normal = activeActs({ sandbox: true, blood: false, adv: "" });
  assert.ok(!normal.has("skills") && normal.has("use1"));
  assert.equal(offCount(who), ids(keyLayout(defaultKeys(), who, true)).length - on.size);
});

// 섬멸자(12월 24일) — 키 설정 창에 전용 기술 아홉 칸이 모두 보이고 바꿀 수 있다
import { kit as SP_KIT } from "../src/game/specialist.js";
test("섬멸자는 전용 기술 칸이 모두 보인다", () => {
  const who = { blood: false, adv: "gunner", hidden: { slots: SP_KIT.slice(1), skills: SP_KIT, fire: SP_KIT[0].name } };
  const rows = keyLayout(defaultKeys(), who).flatMap((s) => s.rows);
  SP_KIT.slice(1).forEach((q) => {
    const r = rows.find((x) => x.a.id === q.act);
    assert.ok(r && r.on && r.label === (q.short || q.name), q.name);
    assert.ok(!r.conflict.length && !r.empty, q.name);
  });
});

// 011 체온 키(12월 28일) — 전용 칸 여덟 · 겹침 없음 · 바꾼 키가 먼저 · 다른 직업 키는 그대로
import { keyOrder } from "../src/game/keyScope.js";
import { keyMap, loadKeys, frostKeys, TEMP_ACTS } from "../src/game/keys.js";
import { dcKeys, FROST_ID, FR_TIERS } from "../src/game/dancerData.js";
const FROST_WHO = { blood: false, adv: "", hidden: dcKeys(FROST_ID) };
const withStore = (v, fn) => { globalThis.localStorage = { getItem: () => JSON.stringify(v) }; try { return fn(); } finally { delete globalThis.localStorage; } };
test("011 체온 여덟 칸이 보이고 기본 키는 겹치지 않는다", () => {
  const rows = keyLayout(frostKeys(defaultKeys()), FROST_WHO).flatMap((s) => s.rows);
  assert.equal(TEMP_ACTS.length, FR_TIERS.length);
  TEMP_ACTS.forEach((id, i) => assert.ok(rows.find((r) => r.a.id === id && r.on).label.includes(FR_TIERS[i].c)));
  assert.deepEqual(rows.filter((r) => r.conflict.length || r.empty).map((r) => r.a.id), []);
  const m = keyMap(defaultKeys(), keyOrder(FROST_WHO));
  assert.equal(m.Numpad1, "frTemp0"); assert.equal(m.KeyB, "frTemp7"); assert.equal(m.Digit1, "use1");
  assert.ok(!ids(keyLayout(defaultKeys(), { adv: "" }, true)).some((id) => TEMP_ACTS.includes(id)));   // 다른 직업에는 숨는다
  assert.equal(keyMap(defaultKeys(), keyOrder({ blood: true })).KeyJ, "bHook");
  assert.equal(keyMap(defaultKeys(), keyOrder({ adv: "" })).Numpad1, "use1");
});
test("011 체온 키를 바꾸면 그 키만 듣고 다른 직업 키는 남는다", () => {
  const b = bindKey(defaultKeys(), "frTemp0", 0, "KeyV", activeActs(FROST_WHO));
  const m = keyMap(frostKeys(b), keyOrder(FROST_WHO));
  assert.equal(m.KeyV, "frTemp0"); assert.equal(m.Numpad1, "use1");
  assert.equal(b.healMode[0], "KeyV"); assert.equal(b.bHook[0], "KeyJ");
  assert.equal(bindKey(b, "frTemp1", 0, "KeyF", activeActs(FROST_WHO)).bShot[0], "");   // 내 직업 안에서는 뺀다
});
test("예전에 빌려 쓰던 칸의 키를 체온 칸이 잇는다", () => {
  const old = Object.fromEntries(Object.entries({ ...defaultKeys(), bHook: ["Comma", ""] }).filter(([a]) => !TEMP_ACTS.includes(a)));
  const b = withStore({ ...old, v: 3 }, loadKeys);
  assert.deepEqual(b.frTemp0, ["Numpad1", "Comma"]); assert.deepEqual(b.bHook, ["Comma", ""]); assert.deepEqual(b.frTemp1, ["Numpad2", "KeyK"]);
});
test("안 쓰는 직업의 행동은 겹친 키를 가로채지 못한다", () => {
  const b = bindKey(defaultKeys(), "bag", 0, "KeyN", activeActs({ adv: "" }));
  assert.equal(b.bConv[0], "KeyN");
  assert.equal(keyMap(b, keyOrder({ adv: "" })).KeyN, "bag");
  // 루트 시험 — 빌린 기술 칸이 먼저
  const trial = { adv: "", hidden: { slots: [{ act: "bSmash", s: "p" }], skills: { p: { name: "감옥" } }, fire: "" } };
  assert.equal(keyMap({ ...defaultKeys(), use1: ["Digit3", ""] }, keyOrder(trial)).Digit3, "bSmash");
});

// 12월 31일 사고 — 대소여의의 short(수치 묶음)가 그대로 화면에 나가 키 설정 창이 죽었다
test("히든 직업의 보조 설명은 모두 글자다", async () => {
  const pairs = [["gambler", "GM"], ["engineer", "EN_KEY"], ["necro", "NC"], ["illusion", "IL"], ["wyvern", "WY"], ["kitsune", "KS"], ["leviathan", "LV"], ["checkmater", "CK"], ["wukong", "WK"], ["blackdragon", "BD"]];
  for (const [file, p] of pairs) {
    const m = await import(`../src/game/${file}Data.js`);
    const hidden = { slots: m[p === "EN_KEY" ? "EN_KEY_SLOTS" : `${p}_SLOTS`], skills: m[p === "EN_KEY" ? "EN_KEY_SKILLS" : `${p}_SKILLS`], fire: "" };
    assert.ok(hidden.slots && hidden.skills, file);
    for (const r of keyLayout(defaultKeys(), { hidden }).flatMap((s) => s.rows)) assert.equal(typeof r.note, "string", `${file} ${r.a.id}`);
  }
});

test("전용 기술이 있는 칸은 기술 이름만 보인다", async () => {
  const m = await import("../src/game/blackdragonData.js");
  const hidden = { slots: m.BD_SLOTS, skills: m.BD_SKILLS, fire: m.BD_BASIC.name };
  const rows = keyLayout(defaultKeys(), { hidden }).flatMap((s) => s.rows);
  for (const q of m.BD_SLOTS) {
    const r = rows.find((x) => x.a.id === q.act);
    assert.equal(r.label, m.BD_SKILLS[q.s].short || m.BD_SKILLS[q.s].name);
    assert.equal(r.note, "");
  }
  assert.equal(rows.find((x) => x.a.id === "fire").label, "평타");
});
