/* Weapon Master 008 획득 루트 「산에 남은 검」(12월 11일) — 깃발 · 맵 문 · 통로 철문 · 공동 전투 · 계승 · 저장 보호 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { wmqInput, wmqHas, wmqStage, wmqSpotById, protectWk, cleanWk } from '../src/game/wmQuest.js';
import { WMQ_SPOTS } from '../src/game/wmQuestData.js';
import { weaponmasterOn } from '../src/game/weaponmasterJob.js';

const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '시험', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  return g;
};
const at = (g, id) => { const h = g.heroes[0], s = wmqSpotById(id); h.map = s.map; [h.x, h.y] = s.at; return s; };
const act = (g, id, v) => { at(g, id); rpgInput(g, { cls: 0, kind: 'wmq', dir: { op: 'act', id, v } }); run(g, 0.05); };

test('깃발 · 저장 값 정리', () => {
  assert.equal(cleanWk(null), null);
  assert.deepEqual(cleanWk({ f: [3], t: 'bow' }), { f: [3], t: 'bow' });
  assert.deepEqual(cleanWk({ f: [3, 0] }), { f: [3] });
  assert.deepEqual(cleanWk({ f: [0, 5] }), { f: [0, 5] });
  assert.ok(cleanWk({ f: [0, 1 << 30] }) === null);       // 없는 깃발 비트는 버린다
  assert.equal(cleanWk({ f: [0], t: 'zzz' }), null);
  const p = protectWk({ bag: { wk: { f: [65535] } } }, { bag: {} });
  assert.ok(!p.bag.wk);                                  // 화면 저장으로는 진행을 만들 수 없다
  assert.deepEqual(protectWk({ bag: {} }, { bag: { wk: { f: [5] } } }).bag.wk, { f: [5] });
});

test('처음 만남 → 오두막 → 함께 걷는 산길 → 돌문 → 바깥마당 → 세 장치 → 통로', () => {
  const g = world(), h = g.heroes[0];
  act(g, 'stone-door');                                  // 노인을 만나기 전에는 돌문이 보이지 않는다
  assert.equal(h.map === 'wm_yard', false);
  act(g, 'elder'); assert.ok(wmqHas(h, 'met'));
  act(g, 'stone-door'); assert.notEqual(h.map, 'wm_yard');   // 노인과 걷기 전에는 아직 닫혀 있다
  act(g, 'hut-door'); assert.equal(h.map, 'wm_hut');
  act(g, 'hut-elder'); assert.ok(wmqHas(h, 'hut'));
  act(g, 'hut-exit'); assert.equal(h.map, 'scree-forest');
  act(g, 'walk-2'); assert.equal(h.wmqRun.ws || 0, 0);   // 차례를 건너뛸 수 없다
  for (let i = 0; i < 4; i++) { act(g, `walk-${i}`); run(g, 4); }   // 쉬는 자리 사이에 몇 초가 흘러도 이어진다
  assert.ok(wmqHas(h, 'walk'));
  act(g, 'stone-door'); assert.equal(h.map, 'wm_yard');
  act(g, 'rack'); assert.ok(wmqHas(h, 'rack'));
  act(g, 'chain', 'bow'); assert.ok(!wmqHas(h, 't_sword'));   // 틀린 무기
  act(g, 'chain', 'sword'); act(g, 'clasp', 'bow');
  act(g, 'yard-pass'); assert.equal(h.map, 'wm_yard');       // 세 번째 장치 전에는 닫혀 있다
  act(g, 'glyph', 'staff'); assert.ok(wmqHas(h, 'pass_ok'));
  act(g, 'yard-pass'); assert.equal(h.map, 'wm_passage');
});

test('통로 철문 — 검을 든 채 지팡이 → 활, 시간이 지나면 내려온다', () => {
  const g = world(), h = g.heroes[0];
  wmqStage(h, 4); run(g, 0.1);
  act(g, 'pass-panel', 'staff'); assert.equal(g.heroes[0].wmqRun.gt, 0);   // 검을 먼저 들지 않았다
  act(g, 'pass-panel', 'hand'); act(g, 'pass-panel', 'staff'); assert.ok(h.wmqRun.gt > 7);
  run(g, 9); act(g, 'pass-panel', 'bow'); assert.ok(!wmqHas(h, 'gate_fixed'));   // 늦었다
  act(g, 'pass-panel', 'staff'); act(g, 'pass-panel', 'bow'); assert.ok(wmqHas(h, 'gate_fixed'));
  act(g, 'pass-desk'); assert.ok(wmqHas(h, 'desk'));
  act(g, 'pass-hall'); assert.equal(h.map, 'wm_hall');
});

test('통로 건너편은 철문이 고정되기 전에는 못 간다', () => {
  const g = world(), h = g.heroes[0];
  wmqStage(h, 4); run(g, 0.1); h.x = 1500; run(g, 0.2);
  assert.ok(h.x < 1300);
});

test('훈련장 습격 → 공동 전투 → 옛이야기 · 대련 → 두 자루 계승 → 고른 말 → 배웅', () => {
  const g = world(), h = g.heroes[0];
  wmqStage(h, 5); run(g, 0.2);
  assert.equal(h.wmqRun.sc.k, 'amb');
  rpgInput(g, { cls: 0, kind: 'wmq', dir: { op: 'ack' } }); run(g, 0.05);
  assert.ok(wmqHas(h, 'rescued'));
  act(g, 'hall-guard', 'bow'); assert.ok(!wmqHas(h, 'g1'));   // 1단계는 검
  act(g, 'hall-guard', 'sword'); act(g, 'hall-guard', 'bow'); act(g, 'hall-guard', 'staff');
  assert.ok(wmqHas(h, 'g3'));
  act(g, 'hall-pick', 'bow,staff'); assert.ok(!wmqHas(h, 'picked'));   // 대련 전에는 고를 수 없다
  act(g, 'hall-rodern', 'les:h:sword,c:bow'); assert.ok(!wmqHas(h, 'l1'));   // 옛이야기 먼저
  act(g, 'hall-rodern', 'tale'); assert.ok(wmqHas(h, 'tale'));
  act(g, 'hall-rodern', 'les:c:bow,h:sword'); assert.ok(!wmqHas(h, 'l1'));   // 순서가 틀렸다
  act(g, 'hall-rodern', 'les:h:sword,c:bow'); assert.ok(wmqHas(h, 'l1'));
  act(g, 'hall-rodern', 'les:c:staff,h:sword'); assert.ok(wmqHas(h, 'l2'));
  act(g, 'hall-rodern', 'les:h:bow,c:bow'); assert.ok(!wmqHas(h, 'l3'));     // 마지막 판 — 서로 다른 무기
  act(g, 'hall-rodern', 'les:c:bow,c:staff'); assert.ok(!wmqHas(h, 'l3'));   // 손 하나 · 명령 하나
  act(g, 'hall-rodern', 'les:c:staff,h:bow'); assert.ok(wmqHas(h, 'lesson'));
  act(g, 'hall-pick', 'sword'); assert.ok(!wmqHas(h, 'picked'));   // 두 자루여야 한다
  act(g, 'hall-pick', 'bow,staff'); run(g, 0.2);
  assert.ok(wmqHas(h, 'picked'));
  assert.equal(h.bag.wk.t, 'sword');
  assert.deepEqual(h.bag.hj.jobs.weaponmaster.own, ['wm_bow', 'wm_staff']);
  assert.ok(weaponmasterOn(h));
  act(g, 'hall-pick', 'say:1'); assert.ok(wmqHas(h, 'say_b') && wmqHas(h, 'ask'));
  assert.equal(h.wmqRun.sc.k, 'bye');
  rpgInput(g, { cls: 0, kind: 'wmq', dir: { op: 'ack' } }); run(g, 0.05);
  assert.ok(wmqHas(h, 'bye')); assert.equal(h.map, 'scree-forest');
  assert.ok(h.bag.wk.f.length === 2);                    // 24번째 넘는 깃발은 두 번째 칸
  assert.deepEqual(cleanWk(h.bag.wk), h.bag.wk);         // 저장 값 정리가 두 칸을 지킨다
});

test('바깥마당 그림자 흔적 · 통로 키 눈금', () => {
  const g = world(), h = g.heroes[0];
  wmqStage(h, 3); run(g, 0.1);
  act(g, 'rack'); act(g, 'chain', 'sword');
  act(g, 'yard-watch'); assert.ok(wmqHas(h, 'sh_sword') && !wmqHas(h, 'sh_bow'));
  wmqStage(h, 4); run(g, 0.1);
  act(g, 'pass-mark'); assert.ok(!wmqHas(h, 'mark'));   // 철문을 고정하기 전에는 건너편 기둥에 못 간다
  h.bag.wk.f[0] |= 1 << 8; act(g, 'pass-mark'); assert.ok(wmqHas(h, 'mark'));
});

test('v7 전에 더 나아간 기록은 새 장면을 건너뛴다', () => {
  const g = world(), h = g.heroes[0];
  wmqStage(h, 0); h.bag.wk = { f: [(1 << 0) | (1 << 1)] }; run(g, 0.1);   // met · pin
  assert.ok(wmqHas(h, 'walk'));
  h.bag.wk.f[0] |= 1 << 14; run(g, 0.1);                                   // picked
  assert.ok(wmqHas(h, 'lesson') && wmqHas(h, 'bye'));
});

test('데이터 — 자리 id 겹침 없음', () => {
  assert.equal(new Set(WMQ_SPOTS.map((s) => s.id)).size, WMQ_SPOTS.length);
});

// 12월 12일 — 수호자 장면 연출: 습격 · 공동 전투 대사마다 맵 연출이 하나씩 붙는다(대사를 고치면 여기서 드러난다)
test('수호자 장면 — 대사마다 연출 장면이 붙는다', async () => {
  const { wmqCueLine, wmqSceneActors } = await import('../src/game/wmQuestScene.js');
  const { WMQ_LINES: L, WMQ_FIGHT } = await import('../src/game/wmQuestData.js');
  const me = { map: 'wm_hall', x: 1200, y: 1380 }, has = () => false;
  for (const line of [...L.ambush, ...L.reveal]) {
    wmqCueLine(line);
    assert.ok(wmqSceneActors(me, has).length > 0, line);
  }
  for (const f of WMQ_FIGHT) for (const line of [...f.clue, f.ok]) { wmqCueLine(line); assert.ok(wmqSceneActors(me, () => true).some((a) => a.id === 'sc-air'), line); }
});
