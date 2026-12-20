/* 010 · 011 무희 직업 경험치 · 연마 셋(12월 20일) — 갈래 피해 · 연마 오름 · 011 체온 소모 줄임 · 저장 · 스냅샷 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { FLAME_ID, FROST_ID, FL_FLOWER, FL_SKILLS, DC_JOB, dcDrainMul } from '../src/game/dancerData.js';
import { unlockDancer, cleanDcJob, packDancer, applyDancer, dancerKill, dancerView } from '../src/game/dancerJob.js';

Math.random = () => 0.999;
const world = (job, opt = {}) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'f' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockDancer(h, job, opt); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; h.inputPt = pt || null; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
const tot = (g) => trainView(g, g.heroes[0]).tot;
const dummy = (g, dx) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const tr = (n) => [[n, 0], [n, 0], [n, 0]];
const J = (g) => g.heroes[0].bag.hj.jobs[g.heroes[0].bag.hj.active];

test('저장 칸 — 경험치 · 연마를 지키고 범위를 넘으면 자른다', () => {
  const j = cleanDcJob({ lv: 5, xp: 3, tr: [[12, 40], [99, 5], ['x', 0]] });
  assert.deepEqual(j, { lv: 5, xp: 3, tr: [[12, 40], [DC_JOB.train.max, 0], [0, 0]] });
});

test('010 피안화 연마 50 — 만화소각 피해 ×1.3, 허수아비는 연마를 주지 않는다', () => {
  const one = (n) => {
    const g = world(FLAME_ID, { tr: tr(n) }), h = g.heroes[0], o = dummy(g, 200);
    run(g, 0.05);
    h.dc.fl.push({ id: h.dc.flId++, x: o.x, y: o.y, map: h.map, age: 2.5, bloomed: 1 });
    const t0 = tot(g); cast(g, 'flBurn'); run(g, 0.5);
    return [tot(g) - t0, J(g).tr[0][1]];
  };
  const [a, x0] = one(0), [b] = one(50);
  assert.ok(Math.abs(b / a - 1.3) < 0.01, `${b} / ${a}`);
  assert.equal(x0, 0);
});

test('몹에게 맞히면 그 갈래 연마 +10(시전당 한 번) · 처치 직업 경험치', () => {
  const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200);
  o.type = 'slime'; o.hp = o.max = 1e12;
  run(g, 0.05);
  cast(g, 'flCrescent', [o.x, o.y]); run(g, 1);
  assert.deepEqual(J(g).tr.map((q) => q[1]), [0, 10, 0], '홍련선은 부채춤 — 세 번 맞아도 +10');
  dancerKill({ fx: () => {} }, g, { type: 'slime', boss: 1 }, [h]);
  assert.equal(J(g).xp, 10);
});

test('010 화신 연마 50 — 화신강림 지속 12 → 17초', () => {
  const g = world(FLAME_ID, { tr: tr(50) }), h = g.heroes[0];
  run(g, 0.05); cast(g, 'flAvatar'); run(g, FL_SKILLS.flAvatar.cast + 0.1);
  assert.ok(Math.abs(h.dc.ult - 17) < 0.2, String(h.dc.ult));
  assert.equal(dancerView(h).ultMax, 17);
});

test('011 연마 합 150 — 체온 소모 −45%(버티는 시간 약 1.8배)', () => {
  assert.equal(dcDrainMul({ tr: tr(50) }).toFixed(2), '0.55');
  const loss = (n) => {
    const g = world(FROST_ID, { tr: tr(n) }), h = g.heroes[0];
    run(g, 0.1); h.hp = h.max;
    rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'temp', tier: 7 } }); run(g, 0.2);
    const hp0 = h.hp; run(g, 1); return hp0 - h.hp;
  };
  const a = loss(0), b = loss(50);
  assert.ok(a > 0 && Math.abs(b / a - 0.55) < 0.03, `${b} / ${a}`);
});

test('스냅샷 — 손님 화면도 직업 경험치 · 연마를 본다', () => {
  const g = world(FROST_ID, { lv: 30, tr: [[3, 20], [7, 0], [11, 5]] }), h = g.heroes[0];
  J(g).xp = 4;
  const guest = {}; applyDancer(guest, JSON.parse(JSON.stringify(packDancer(h))));
  assert.equal(guest.dcv.lv, 30); assert.equal(guest.dcv.xp, 4);
  assert.deepEqual(guest.dcv.tr, [[3, 20], [7, 0], [11, 5]]);
  const old = packDancer(h).slice(0, 13); applyDancer(guest, old);
  assert.deepEqual(guest.dcv.tr, tr(0), '옛 스냅샷은 0');
});
