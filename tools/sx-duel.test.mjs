/* 섬멸자 결투(12월 22일) — 기술마다 결투 상한을 새로 센다(남은 시전 객체 하나에 쌓여 피해가 0 이 되던 문제) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, DUEL } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { sxAwaken } from '../src/game/sxJob.js';

const run = (g, t) => { for (let n = 0; n < Math.round(t / 0.01); n++) rpgStep(g, 0.01); };
test('결투에서 기술을 여러 번 써도 매번 피해가 들어간다', () => {
  const g = makeWorld(); g.out = [];
  const seats = [0, 1].map((i) => ({ id: `d${i}`, name: `b${i}`, hero: { name: `b${i}`, job: i ? 'mage' : 'archer', elem: 'frost', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 1400, ts: 0, stats: { dex: 300, hp: 200 }, bag: { oc: 1, w: [], n: 1 } }, s.id));
  g.mobs = [];
  const h = g.heroes[0], o = g.heroes[1];
  h.advClass = 'gunner'; sxAwaken(h); h.buff = 100; h.buffAmt = 100000;
  [h, o].forEach((q) => { q.auto = 0; q.inv = 0; q.fire = 0; });
  rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 }); rpgDuel(g, 1, { op: 'accept' }); run(g, DUEL.ready + 0.02);
  [h, o].forEach((q, i) => { q.map = 'arena'; q.x = 1000 + i * 200; q.y = 900; q.inv = 0; q.calm = 0; });
  for (let i = 0; i < 6; i++) {
    o.max = 600; o.hp = o.max; o.down = 0; h.spec.cd.fill(0);
    rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 1 } }); run(g, 2);
    assert.ok(o.max - o.hp > o.max * 0.1, `${i + 1}번째 시전 피해 ${o.max - o.hp}`);
  }
});
