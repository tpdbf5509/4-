/* 엔지니어 오버클럭 쌍포 — 결투 · 사냥터 PvP 에서도 두 발이 모두 들어간다(12월 1일 사용자).
   node --test tools/engineer-oc-duel.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, DUEL } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { unlockEngineer } from '../src/game/engineerJob.js';
Math.random = () => 0.999;
const run = (g, t) => { for (let n = 0; n < Math.round(t / .01); n++) rpgStep(g, .01); };
function setup(field = false, fm = 1) {
  const g = makeWorld(); g.out = [];
  const seats = [0, 1].map((i) => ({ id: `d${i}`, name: `엔${i}`, hero: { name: `엔${i}`, job: i ? 'mage' : 'archer', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 400, ts: 0, stats: { str: 100, int: 100, hp: 200 }, bag: { oc: 1, w: [], n: 1 } }, s.id));
  g.mobs = [];
  const h = g.heroes[0], o = g.heroes[1];
  if (!field) { assert(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + .02); }
  g.heroes.filter(Boolean).forEach((q, i) => { q.map = field ? 'wolf' : 'arena'; q.pvpOn = 1; q.x = 1000 + i * 150; q.y = 900; q.inv = 0; q.calm = 0; q.auto = 0; q.fire = 0; });
  h.buff = 100; h.buffAmt = 100000; h.look = [1, 0]; h.dir = 1;
  unlockEngineer(h, { lv: 200, tr: [[0, 0], [0, 0], [0, 0]], fm });
  rpgStep(g, .01); h.cd = 0;
  return { g, h, o };
}
const shoot = (g, h, pt) => { h.cd = 0; rpgInput(g, { cls: 0, kind: 'fire', dir: true, ...(pt ? { pt } : {}) }); rpgStep(g, .01); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, .6); };
test('결투 — 오버클럭 쌍포는 두 발이 각자 평타 한도(4%)까지 들어간다', () => {
  const a = setup(); a.h.en.oc = 0; a.h.en.power = 10;
  const hp0 = a.o.hp; shoot(a.g, a.h); const one = hp0 - a.o.hp;
  const b = setup(); b.h.en.oc = 5; b.h.en.power = 10;
  const hp1 = b.o.hp; shoot(b.g, b.h); const two = hp1 - b.o.hp;
  assert.ok(one > 0, '평소엔 한 발');
  assert.ok(Math.abs(two / one - 2) < 0.02, `두 발 ${two} / 한 발 ${one}`);
});
test('사냥터 PvP — 쌍포 구성이어도 아니어도 평타가 들어간다', () => {
  for (const fm of [0, 1]) {
    const a = setup(true, fm); a.h.en.power = 10;
    const hp0 = a.o.hp; shoot(a.g, a.h);
    assert.ok(hp0 - a.o.hp > 0, `사냥터 PvP fm=${fm} 피해 ${hp0 - a.o.hp}`);
  }
});
test('포인터로 조준해도 PvP 에서 맞는다', () => {
  for (const field of [false, true]) {
    const a = setup(field, 1); a.h.en.power = 10;
    const hp0 = a.o.hp; shoot(a.g, a.h, [a.o.x, a.o.y]);
    assert.ok(hp0 - a.o.hp > 0, `field=${field} 피해 ${hp0 - a.o.hp}`);
  }
});
test('거리 · 방향이 달라도 PvP 쌍포 평타가 맞는다', () => {
  for (const field of [false, true]) for (const [dx, dy] of [[300, 0], [500, 0], [-200, 0], [150, 80], [0, -150], [-300, 100]]) {
    const a = setup(field, 1); a.h.en.power = 10; a.o.x = a.h.x + dx; a.o.y = a.h.y + dy;
    const hp0 = a.o.hp; shoot(a.g, a.h, [a.o.x, a.o.y]);
    assert.ok(hp0 - a.o.hp > 0, `field=${field} d=${dx},${dy}`);
  }
});
