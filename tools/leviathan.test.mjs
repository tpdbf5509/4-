/* 히든 직업 Leviathan 007(11월 30일 — 격자 연습장에만) — 기획서 판정 규칙 · 시트 규격 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { RPG, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { LEVIATHAN, LV_UNIT, LV_SLASH, LV_AVATAR, LV_HUNT, LV_BREACH, LV_CALL, LV_DIVE, LV_GEYSER, LV_TIDE, LV_SLOTS } from '../src/game/leviathanData.js';
import { unlockLeviathan, leviathanOn, leviathanView, huntLines } from '../src/game/leviathanJob.js';
import { LEVIATHAN_PFX } from '../src/game/leviathanPxData.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockLeviathan(h); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });   // 자동 평타를 꺼 스킬 타격만 센다
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; if (pt) h.inputPt = pt; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
const callCenters = (h) => h.lev.acts.find((q) => q.k === 'call').centers;
const callDistance = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / RPG.squash);
const seedCall = (g, seed) => { g.gmRand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32); };

test('연습장에서만 켜진다 · 히든 계열 사거리 150', () => {
  assert.equal(LEVIATHAN.live, false);
  const g = world(), h = g.heroes[0];
  assert.ok(leviathanOn(h)); assert.equal(hiddenOf(h), 'leviathan');
  assert.equal(hiddenRange('leviathan'), LV_SLASH.len);
  h.map = 'plaza'; assert.ok(!leviathanOn(h));
  assert.equal(LV_SLOTS.length, 10);
});

test('물살 베기 — 3연타 차례가 돌고 1.25초 끊기면 1타로', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, SANDBOX.id, [[h.x + 100, h.y]]);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 1.6); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(trainView(g, h).hits >= 2);
  assert.ok(trainView(g, h).hits >= 3, '세 번째 타까지 이어진다');
  run(g, 1.4); assert.equal(leviathanView(h).combo, 0);
});

test('4 심해의 부름 — 무작위 10곳에서 1초간 물을 모아 0.3초 간격으로 터진다', () => {
  const g = world(), h = g.heroes[0], { x, y } = h;
  seedCall(g, 7);
  cast(g, 'call', [x + 400, y]);
  const centers = callCenters(h);
  assert.equal(centers.length, 10);
  assert.equal(new Set(centers.map((p) => `${p.x},${p.y}`)).size, 10);
  for (const p of centers) assert.ok(callDistance(p, { x, y }) <= LV_CALL.spread + 1);

  const g2 = world();
  seedCall(g2, 23);
  cast(g2, 'call');
  assert.notDeepEqual(callCenters(g2.heroes[0]), centers);

  const first = centers[0];
  sandboxMobs(g, h.map, [[first.x + 10, first.y, 'wolf']]);
  const wolf = g.mobs.find((m) => m.sb);
  wolf.stun = 2;
  h.x += 150;
  const opened = new Map(), bursts = new Map();
  for (let frame = 1; frame <= 240; frame++) {
    rpgStep(g, 1 / 60);
    for (const f of g.fx) {
      if (f.kind === 'sk_lv_call_pool' && !opened.has(f)) opened.set(f, frame / 60);
      if (f.kind === 'sk_lv_call_burst' && !bursts.has(f)) bursts.set(f, frame / 60);
    }
    if (frame === 50) {
      assert.equal(wolf.x, first.x, '일반 몹은 고정된 소용돌이로 당긴다');
      assert.equal(trainView(g, h).hits, 0);
    }
  }
  assert.deepEqual([...opened.keys()].map(({ x, y }) => ({ x, y })), centers);
  assert.deepEqual([...bursts.keys()].map(({ x, y, snd }) => ({ x, y, snd })),
    centers.map((p) => ({ ...p, snd: 'lvCallBurst' })));
  const openedAt = [...opened.values()];
  for (const [i, t] of [...bursts.values()].entries()) {
    assert.ok(Math.abs(t - (1 + i * 0.3)) <= 1 / 60 + 1e-9);
    assert.ok(Math.abs(t - openedAt[i] - 1) <= 1 / 60 + 1e-9);
  }
});

test('4 심해의 부름 — 맵 가장자리에서 겹친 소용돌이도 대상당 한 번만 친다', () => {
  const g = world(), h = g.heroes[0];
  h.x = SANDBOX.map.w - 60;
  h.y = SANDBOX.top + 30;
  seedCall(g, 7);
  cast(g, 'call');
  const centers = callCenters(h), [a] = centers;
  assert.equal(new Set(centers.map((p) => `${p.x},${p.y}`)).size, 10);
  for (const p of centers) {
    assert.ok(p.x <= SANDBOX.map.w - RPG.edge && p.y >= SANDBOX.top);
    assert.ok(callDistance(p, h) <= LV_CALL.spread + 1);
  }
  const b = centers.slice(1).find((p) => callDistance(a, p) < LV_CALL.r);
  assert.ok(b, '둘 이상의 소용돌이가 첫 지점을 덮는다');
  sandboxDummies(g, h.map, [[a.x, a.y]]);
  run(g, LV_CALL.hit + LV_CALL.interval * (centers.length - 1) + 0.1);
  assert.equal(trainView(g, h).hits, 1);
});

test('R 고래의 도약 — 0.65초에 한 번만 맞고 일반 몹은 뜬다', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, SANDBOX.id, [[h.x + 300, h.y]]);
  cast(g, 'breach', [h.x + 300, h.y]);
  run(g, LV_BREACH.hit - 0.05); assert.equal(trainView(g, h).hits, 0);
  run(g, 0.1); assert.equal(trainView(g, h).hits, 1);
  run(g, 1.2); assert.equal(trainView(g, h).hits, 1, '정점 · 하강은 다시 치지 않는다');
  const g2 = world(), h2 = g2.heroes[0];
  sandboxMobs(g2, SANDBOX.id, [[h2.x + 300, h2.y, 'wolf']]);
  const m = g2.mobs.find((q) => q.sb && q.type === 'wolf'); m.x = h2.x + 300; m.y = h2.y; m.stun = 3;   // 걸어오지 않게 세워 둔다
  cast(g2, 'breach', [m.x, m.y]); run(g2, LV_BREACH.hit + 0.02);
  assert.ok(m.air > 0 || m.dead);
});

test('Z 턱 끝 — 끝 1.4 구간은 570% · 기본 구간은 350% · 한 번만', () => {
  const hitAt = (d) => {
    const g = world(), h = g.heroes[0];
    sandboxDummies(g, SANDBOX.id, [[h.x + d, h.y]]);
    cast(g, 'avatar', [h.x + 400, h.y]); run(g, LV_AVATAR.end + 0.1);
    const t = trainView(g, h); return [t.hits, t.tot];
  };
  const [n1, base] = hitAt(LV_AVATAR.len / 2), [n2, tip] = hitAt(LV_AVATAR.len - LV_AVATAR.tip / 2);
  assert.equal(n1, 1); assert.equal(n2, 1);
  const r = tip / base, want = LV_AVATAR.tipMul / LV_AVATAR.mul;
  assert.ok(Math.abs(r - want) < want * 0.25, `턱 끝 비율 ${r.toFixed(2)} ~ ${want.toFixed(2)}`);
});

test('F 심해의 사냥 — 가운데는 4타, 가장자리는 덜 맞는다', () => {
  const hits = (dx, side) => {
    const g = world(), h = g.heroes[0];
    sandboxDummies(g, SANDBOX.id, [[h.x + dx, h.y + side * 0.78]]);
    cast(g, 'hunt', [h.x + 500, h.y]); run(g, LV_HUNT.end + 0.1);
    return trainView(g, h).hits;
  };
  assert.equal(hits(LV_HUNT.len / 2, 0), 4);
  assert.ok(hits(30, LV_HUNT.w / 2 - 10) < 4);
  const L = huntLines(0, 0, 1, 0, 1);
  assert.equal(L.length, 3);
});

test('레비아탄 주력기 — 넓어진 영역까지 맞고 바깥은 비켜간다', () => {
  const hits = (skill, pt, spots, time) => {
    const g = world(), h = g.heroes[0];
    sandboxDummies(g, h.map, spots.map(([dx, dy]) => [h.x + dx, h.y + dy * RPG.squash]));
    cast(g, skill, [h.x + pt, h.y]);
    run(g, time);
    return trainView(g, h).hits;
  };
  assert.equal(hits('breach', 430, [[430, 195], [430, 255]], LV_BREACH.hit + 0.05), 1);
  assert.equal(hits('avatar', 450, [[405, 78], [405, 120]], LV_AVATAR.hit + 0.05), 1);
  assert.equal(hits('hunt', 600, [[595, 180], [595, 245]], LV_HUNT.wave + 0.05), 1);
});

test('SHIFT 수면 잠행 — 회피 구간에는 피해를 받지 않는다 · 3.8 안에서 멈춘다', () => {
  const g = world(), h = g.heroes[0];
  rpgTrain(g, 0, { op: 'god' });                   // 무적을 끈다
  const x0 = h.x, hp = h.hp;
  cast(g, 'dive'); run(g, 0.08);
  assert.ok(leviathanView(h).dodge);
  run(g, 0.4);
  assert.ok(h.x - x0 <= LV_DIVE.len + 1 && h.x - x0 > LV_DIVE.len * 0.5);
  assert.equal(h.hp, hp);
});

test('H 해구 분출 — 지점 고정, 가장자리 적은 마지막 한 번만 맞는다', () => {
  const g = world(), h = g.heroes[0], x = h.x + 240, y = h.y;
  sandboxDummies(g, SANDBOX.id, [[x, y], [x + 200, y], [x + 280, y]]);
  cast(g, 'geyser', [x, y]);
  cast(g, 'geyser', [x + 100, y]);
  assert.equal(leviathanView(h).cd.geyser, LV_GEYSER.cd);
  h.x -= 100;
  run(g, LV_GEYSER.hits[0].at - 0.05);
  assert.equal(trainView(g, h).hits, 0);
  run(g, 0.1);
  assert.equal(trainView(g, h).hits, 1);
  run(g, 0.75);
  assert.equal(trainView(g, h).hits, 4);
});

test('J 해저 단층파 — 시전 방향으로 세 구간을 치고 이동한 적에게 중복 피해를 주지 않는다', () => {
  const g = world(), h = g.heroes[0], { x, y } = h;
  const depth = LV_TIDE.len / LV_TIDE.hits.length;
  sandboxDummies(g, SANDBOX.id, [[x + depth / 2, y], [x + depth * 2.5, y], [x + depth, y + LV_TIDE.w]]);
  const near = g.mobs.find((m) => m.type === 'dummy' && m.x < x + depth);
  cast(g, 'tide', [x + 400, y]);
  run(g, LV_TIDE.hits[0] - 0.05);
  assert.equal(trainView(g, h).hits, 0);
  run(g, 0.1);
  assert.equal(trainView(g, h).hits, 1);
  near.x = x + depth * 1.5;
  run(g, 0.25);
  assert.equal(trainView(g, h).hits, 1);
  run(g, 0.4);
  assert.equal(trainView(g, h).hits, 2);
});

test('거리 1 = 50 · pixelfx 시트 규격이 manifest 와 같다 · 그림 파일이 있다', () => {
  assert.equal(LV_UNIT, 50);
  const man = JSON.parse(fs.readFileSync(new URL('../design/effects/pixelfx/leviathan/manifest.json', import.meta.url)));
  assert.deepEqual(LEVIATHAN_PFX, man);
  for (const f of ['whale-breach', 'shark', 'leviathan-head', 'whale-parts']) assert.ok(fs.existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/leviathan/${f}.webp`, import.meta.url)), f);
  for (const k of Object.keys(man)) assert.ok(fs.existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/leviathan/px/${k}.webp`, import.meta.url)), k);
});
