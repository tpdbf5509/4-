/* 히든 직업 010 화염의 무희 · 011 설화의 무희(12월 18일 — 격자 연습장에만) — 기획서 2.0 5장 · 11장 시험 가운데 판정으로 볼 수 있는 것 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { DANCER, FLAME_ID, FROST_ID, FL_FLOWER, FR_TIERS, FR_SKILLS } from '../src/game/dancerData.js';
import { unlockDancer, dancerOn, dancerView, packDancer, applyDancer } from '../src/game/dancerJob.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

Math.random = () => 0.999;   // 치명타 없이 — 피해 비율을 숫자로 본다
const world = (job) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'f' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockDancer(h, job); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; h.inputPt = pt || null; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
const temp = (g, tier) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'temp', tier } });
const tot = (g) => trainView(g, g.heroes[0]).tot;
const hits = (g) => trainView(g, g.heroes[0]).hits;
const dummy = (g, dx, dy = 0) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y + dy * RPG.squash]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const plantAt = (h, o, n, age) => { for (let i = 0; i < n; i++) h.dc.fl.push({ id: h.dc.flId++, x: o.x, y: o.y, map: h.map, age, bloomed: age >= FL_FLOWER.mature ? 1 : 0 }); };

test('연습장에서만 켜진다 · 히든 계열 · 사거리 310 / 150', () => {
  assert.equal(DANCER.live, false);
  const g = world(FLAME_ID), h = g.heroes[0];
  assert.ok(dancerOn(h)); assert.equal(hiddenOf(h), FLAME_ID);
  assert.equal(hiddenRange(FLAME_ID), 310); assert.equal(hiddenRange(FROST_ID), 150);
  h.map = 'plaza'; h.dqt = 0; assert.ok(!dancerOn(h), '실제 게임에서는 꺼져 있다');   // 테스트 서버(h.dqt — 획득 루트 시험)에서는 켜진다
});

test('010 꽃 13송이 — 가장 오래된 한 송이가 사라지고 12송이', () => {
  const g = world(FLAME_ID), h = g.heroes[0];
  run(g, 0.1);
  for (let i = 0; i < 3; i++) { h.dc.cd.flSeed = 0; cast(g, 'flSeed', [h.x + 100 + i * 150, h.y]); run(g, 0.35); }
  assert.equal(h.dc.fl.length, 12);
  assert.equal(Math.min(...h.dc.fl.map((f) => f.id)), 4, '1~3번이 빠졌다');
});

test('010 R — 만개 다섯은 4 × 180% + 160% = 880%, 봉오리 다섯은 절반 440%', () => {
  const one = (age) => {
    const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200);
    run(g, 0.05); plantAt(h, o, 5, age);
    const t0 = tot(g); cast(g, 'flBurn'); run(g, 1);
    return [tot(g) - t0, h.dc.fl.length];
  };
  const single = (() => { const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200); run(g, 0.05); plantAt(h, o, 1, 2.5); const t0 = tot(g); cast(g, 'flBurn'); run(g, 0.5); return tot(g) - t0; })();
  const [ripe, left] = one(2.5), [bud] = one(0.5);
  assert.equal(left, 0, '태운 꽃은 목록에서 빠진다');
  assert.ok(Math.abs(ripe / single - 880 / 340) < 0.01, `${ripe} / ${single}`);
  assert.ok(Math.abs(ripe / bud - 2) < 0.01, `${ripe} / ${bud}`);
});

test('010 R — 꽃이 없으면 대기 시간을 쓰지 않는다', () => {
  const g = world(FLAME_ID), h = g.heroes[0];
  run(g, 0.1); cast(g, 'flBurn'); run(g, 0.05);
  assert.equal(h.dc.cd.flBurn, 0);
});

test('010 피안화 1초 뒤 R — 미성숙 꽃을 태우면 따로 만개 피해가 나지 않는다', () => {
  const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200);
  run(g, 0.05); cast(g, 'flSeed', [o.x, o.y]); run(g, 1);
  const n0 = hits(g); cast(g, 'flBurn'); run(g, 3);
  assert.equal(hits(g) - n0, 4 + 1, '꽃 넷 + 불기둥, 2초 만개는 없다');
});

test('011 체온 — 키 하나로 바로 · 전환 1초 동안은 마지막 하나만 예약 · 0 도 예약 · 잘못된 값은 거절', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1);
  temp(g, 7); assert.equal(h.dc.tier, 7);
  temp(g, 3); temp(g, 0); assert.equal(h.dc.tier, 7); assert.equal(h.dc.pend, 0);
  for (const bad of [-1, 8, 1.5, '3', null]) temp(g, bad);
  assert.equal(h.dc.pend, 0);
  run(g, 1.05); assert.equal(h.dc.tier, 0); assert.equal(h.dc.pend, null);
});

test('011 절대영도 — 체력 1 보호 없이 약 8.33초에 쓰러진다(무적이어도)', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  rpgTrain(g, 0, { op: 'god' });
  run(g, 0.1); h.hp = h.max; temp(g, 7);
  run(g, 8.2); assert.ok(h.down <= 0 && h.hp > 0, `8.2초 ${h.hp}`);
  run(g, 0.3); assert.ok(h.down > 0, '8.5초 안에 쓰러진다');
  assert.equal(h.dc.tier, 0, '쓰러지면 36.5℃');
});

test('011 월백 — 절대영도 24% 는 납도 전에 쓰러지고 25% 넘으면 산다', () => {
  for (const [pct, alive] of [[0.235, false], [0.255, true]]) {
    const g = world(FROST_ID), h = g.heroes[0]; dummy(g, 150);
    run(g, 0.1); temp(g, 7); run(g, 1.05);
    h.hp = h.max * pct; cast(g, 'frWeapon', [h.x + 300, h.y]); run(g, 2.05);
    assert.equal(h.down <= 0, alive, `${pct}`);
  }
});

test('011 월백 — 참격 묶음은 대상당 한 번(타격 수는 줄 수와 상관없이 2) · 절대영도 피해 6배', () => {
  const dmg = (tier) => {
    const g = world(FROST_ID), h = g.heroes[0]; dummy(g, 200);
    run(g, 0.1); if (tier) { temp(g, tier); run(g, 1.05); } h.hp = h.max;
    const t0 = tot(g), n0 = hits(g); cast(g, 'frWeapon', [h.x + 300, h.y]); run(g, 2.1);
    return [tot(g) - t0, hits(g) - n0];
  };
  const [a, na] = dmg(0), [b, nb] = dmg(7);
  assert.equal(na, 2); assert.equal(nb, 2);
  assert.ok(Math.abs(b / a - FR_TIERS[7].mul) < 0.01, `${b} / ${a}`);
});

test('011 받는 회복 — −200℃ 70% · −250℃ 40% · 절대영도 0%', () => {
  for (const [tier, k] of [[5, 0.7], [6, 0.4], [7, 0]]) {
    const g = world(FROST_ID), h = g.heroes[0];
    run(g, 0.1); temp(g, tier); h.hp = h.max * 0.5; run(g, 1 / 60);
    const before = h.hp; h.hp += 1000; rpgStep(g, 1 / 60);
    const drain = h.max * FR_TIERS[tier].drain / 10000 / 60;
    assert.ok(Math.abs(h.hp - before - (1000 * k - drain)) <= 2, `${tier}: ${h.hp - before}`);
  }
});

test('011 서리거울 — 앞의 첫 직접 공격 하나를 막는다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); h.hp = h.max; h.dir = 1;
  cast(g, 'frMirror', [h.x + 200, h.y]); run(g, 0.1);
  const hp = h.hp; rpgSandboxHit(g, 0, 0.1); assert.equal(h.hp, hp, '막았다');
  run(g, 0.2); assert.equal(h.dc.mirror, null);
  rpgSandboxHit(g, 0, 0.1); assert.ok(h.hp < hp, '두 번째는 맞는다');
});

test('스냅샷 줄 76 — 손님 화면이 같은 값을 본다', () => {
  for (const job of [FLAME_ID, FROST_ID]) {
    const g = world(job), h = g.heroes[0];
    run(g, 0.1); if (job === FROST_ID) temp(g, 4); else { cast(g, 'flSeed', [h.x + 100, h.y]); run(g, 0.3); }
    const v = { }; applyDancer(v, JSON.parse(JSON.stringify(packDancer(h))));
    const a = dancerView(h), b = dancerView(v);
    assert.equal(b.job, job); assert.equal(b.tier, a.tier); assert.equal(b.fl.length, a.fl.length);
    applyDancer(v, 0); assert.equal(v.dcv, null);
  }
  assert.ok(FR_SKILLS.frWeapon.at === 2);
});
