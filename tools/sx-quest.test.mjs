/* 총사 2차 각성 「사라진 부대」(12월 21일) — 입장 조건 · 단서 · 시험 진행 · 각성 · 저장 보호 · 스냅샷 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { ADV } from '../src/game/advData.js';
import { SX, SX_CLUES, SX_STAGES, SX_RANGE, SX_YARD, SX_ACTS } from '../src/game/sxQuestData.js';
import { kit } from '../src/game/specialist.js';
import { dist } from '../src/game/rpg.js';
import { sxStage, sxClueKill, sxCluesDone } from '../src/game/sxQuest.js';
import { cleanSx, protectSx, sxHas, sxOn, sxAwake, sxLv, sxAllowed, sxAwaken } from '../src/game/sxJob.js';
import { eliteId } from '../src/game/highData.js';

const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const world = (lv = SX.lv) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '시험', hero: { name: '시험', job: 'archer', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '시험', ts: 1, lv, rs: RESET.id, gift: GIFT.id, stats: { dex: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  run(g, 0.05);
  const h = g.heroes[0]; h.advClass = 'gunner'; h.lv = lv;
  return g;
};
const sx = (g, dir) => { rpgInput(g, { cls: 0, kind: 'sx', dir }); run(g, 0.1); };
const toNpc = (h) => { h.map = 'plaza'; h.x = ADV.npc.x; h.y = ADV.npc.y + 20; };
const stage = (g, name) => { sxStage(g, g.heroes[0], SX_STAGES.findIndex((s) => s.name === name)); run(g, 0.5); return g.heroes[0]; };

test('저장 값 정리 · 화면 저장으로 진행을 만들 수 없다', () => {
  assert.equal(cleanSx(null), null);
  assert.equal(cleanSx({ f: [0], c: [0, 0, 0] }), null);
  assert.equal(cleanSx({ f: [1], lv: 999 }).lv, 200);
  assert.ok(!protectSx({ bag: { sx: { f: [2047] } } }, { bag: {} }).bag.sx);
  assert.deepEqual(protectSx({ bag: {} }, { bag: { sx: { f: [3] } } }).bag.sx.f, [3]);
});

test('입장 조건 — Lv.1349 는 못 받고 Lv.1350 총사는 받는다', () => {
  let g = world(SX.lv - 1), h = g.heroes[0];
  toNpc(h); sx(g, { op: 'accept' });
  assert.ok(!sxHas(h, 'acc'));
  g = world(SX.lv); h = g.heroes[0];
  h.advClass = 'sniperX'; toNpc(h); sx(g, { op: 'accept' });
  assert.ok(!sxHas(h, 'acc'), '총사가 아니면 못 받는다');
  h.advClass = 'gunner'; sx(g, { op: 'accept' });
  assert.ok(sxHas(h, 'acc'));
});

test('단서 — 맵마다 세고 기사는 정예만, 다 모아야 보고', () => {
  const g = world(), h = g.heroes[0];
  toNpc(h); sx(g, { op: 'accept' });
  const E = { fx: () => {} };
  sxClueKill(E, g, { type: 'x', map: 'xf_ginger' }, [h]);
  sxClueKill(E, g, { type: 'x', map: 'xf_toy' }, [h]);
  assert.deepEqual(h.bag.sx.c, [1, 1, 0]);
  sx(g, { op: 'report' });
  assert.ok(!sxHas(h, 'rep'));
  for (let i = 0; i < 40; i++) { sxClueKill(E, g, { type: 'x', map: 'xf_toy' }, [h]); sxClueKill(E, g, { type: 'x', map: 'xf_ginger' }, [h]); sxClueKill(E, g, { type: eliteId('xf_ginger'), map: SX_CLUES[2].map }, [h]); }
  assert.ok(sxCluesDone(h));
  toNpc(h); sx(g, { op: 'report' });
  assert.ok(sxHas(h, 'rep'));
});

test('시험 맵에서는 기술을 빌리고, 쓸 수 있는 기술은 시험마다 다르다', () => {
  const g = world(), h = stage(g, '정밀 사격');
  assert.equal(h.map, 'sx_range');
  assert.ok(sxOn(h) && !sxAwake(h));
  assert.ok(sxAllowed(h, 1) && !sxAllowed(h, 3));
  assert.ok(g.mobs.some((m) => m.sx && m.own === h.pi), '과녁이 생긴다');
});

test('닫힌 맵에 들어가면 광장으로 돌아간다', () => {
  const g = world(), h = g.heroes[0];
  h.map = 'sx_arena'; h.x = 1000; h.y = 1000; run(g, 0.2);
  assert.equal(h.map, 'plaza');
});

test('보스전이 열리고, 쓰러져도 손실 없이 입구로', () => {
  const g = world(), h = stage(g, '그레이브');
  assert.equal(h.map, 'sx_arena');
  run(g, 1);
  assert.ok(g.mobs.some((m) => m.sx === 30), '그레이브가 나온다');
  h.hp = 1; h.inv = 0; h.def = 0;
  for (let i = 0; i < 600 && h.map === 'sx_arena' && h.hp >= 1 && h.hp < h.max; i++) run(g, 0.1);
  assert.equal(h.map, 'sx_arena');
});

test('각성 확정 — 칭호 기록 · 직업 Lv.1 · 스냅샷으로 손님에게 보인다', () => {
  const g = world(), h = stage(g, '각성 확정 전');
  sx(g, { op: 'awaken' });
  assert.ok(sxHas(h, 'aw') && h.rec.sx2 === 1);
  assert.ok(sxAwake(h));
  assert.equal(sxLv(h), 0, '기지 안에서는 성장 효과를 쓰지 않는다');
  toNpc(h); run(g, 0.3);
  assert.equal(sxLv(h), 1);
  rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 1, x: h.x + 200, y: h.y } }); run(g, 0.3);
  assert.ok(h.spec && h.spec.sx, '광장에서 섬멸자 기술을 쓴다');
  const snap = rpgPack(g);
  const c = makeWorld(); c.mySeat = 1; rpgApply(c, JSON.parse(JSON.stringify(snap)));
  const ch = c.heroes[0];
  assert.ok(ch && ch.spec && Array.isArray(ch.spec.cd), '손님 화면에 섬멸자 상태가 온다');
});

test('관리자 명령어 /섬멸자 — 켜기 · 직업 레벨 · 연마 · 루트 · 끄기', () => {
  const g = world(), h = g.heroes[0];
  h.admin = 1; g.names = ['시험'];
  const cmd = (text) => { rpgInput(g, { cls: 0, kind: 'cmd', dir: text }); run(g, 0.1); };
  toNpc(h); cmd('/섬멸자 나 120');
  assert.ok(sxAwake(h)); assert.equal(h.bag.sx.lv, 120);
  cmd('/섬멸자 나 연마 50'); assert.deepEqual(h.bag.sx.tr, [[50, 0], [50, 0], [50, 0]]);
  cmd('/섬멸자 나 끄기'); assert.ok(!sxAwake(h)); assert.equal(h.bag.sx.lv, 120);
  cmd('/섬멸자 나 루트 4'); assert.equal(h.map, 'sx_range');
});

test('광장에서는 섬멸자 기술을 쓸 수 없다(12월 22일)', () => {
  const g = world(), h = g.heroes[0];
  sxAwaken(h); h.map = 'plaza'; h.x = ADV.npc.x; h.y = ADV.npc.y + 200;
  rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 1 } }); run(g, 0.1);
  assert.ok(!(h.spec && h.spec.cd[1] > 0), '광장에서 기술이 나갔다');
});

/* 12월 22일 사용자 신고 — 사격선 뒤에서 블루 랜서로도 고정 과녁 열 개 중 여덟이 닿지 않았다 */
test('정밀 사격 — 모든 과녁이 사격선 뒤에서 사거리 안이다', () => {
  const L = SX_RANGE.line, R = 13;                          // 과녁 rad 26 의 절반 — nearMobs 가 빼 준다
  const reach = ([x, y], r) => x > L && dist(L, y, x, y) - R <= r;
  for (const p of SX_RANGE.zero) assert.ok(reach(p, kit[1].range), `고정 과녁 ${p} — 트리플 팽 밖`);
  for (const p of SX_RANGE.weak.spots) assert.ok(reach(p, kit[1].range), `식별 과녁 ${p} — 트리플 팽 밖`);
  const [a, ...rest] = SX_RANGE.pierce.at;
  for (const p of SX_RANGE.pierce.at) assert.ok(reach(p, kit[4].range) && p[1] === a[1], `관통 과녁 ${p} — 블루 랜서 한 줄 밖`);
  assert.ok(rest.length === 2);
  assert.ok(SX_RANGE.move.x[0] - L <= kit[0].range, '이동 과녁 길이 권총 사거리를 지나야 한다');
  for (const x of SX_RANGE.move.x) assert.ok(x > L);
});

test('정밀 사격 — 사격선에 서서 블루 랜서로 고정 과녁 열 개를 모두 맞힌다', () => {
  const g = world(), h = stage(g, '정밀 사격');
  run(g, 0.5);
  const a = h.sxRun.a;
  assert.equal(a.k, 0);
  for (const [x, y] of SX_RANGE.zero) {
    h.x = SX_RANGE.line; h.y = y;
    if (h.spec) h.spec.cd.fill(0);
    rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 4, x, y } });
    run(g, 1.6);
  }
  assert.equal(h.sxRun.a.k, 1, `고정 과녁 ${a.n}/${SX_RANGE.zero.length} 에서 멈췄다`);
});

test('돌격 섬멸 — 전체 제한 210초, 120초가 지나도 계속되고 210초에 재시작한다', () => {
  const g = world(), h = stage(g, '돌격 섬멸');
  assert.equal(SX_YARD.limit, 210);
  assert.match(SX_ACTS.sx_yard[1], /210초/);
  run(g, 3);
  const a = h.sxRun.a;
  assert.equal(a.k, 0);
  assert.ok(a.t > 209 && a.t <= 210);
  // 시간만 확인하는 시험이므로 피격으로 인한 재시작은 막는다.
  h.inv = 300;
  run(g, 120);
  assert.ok(a.k < SX_YARD.waves.length);
  assert.ok(a.t > 89 && a.t <= 90);
  assert.ok(!sxHas(h, 't2'));
  run(g, 90);
  assert.ok(a.wait > 0);
  assert.equal(a.t, 0);
  assert.equal(a.k, 0);
});
