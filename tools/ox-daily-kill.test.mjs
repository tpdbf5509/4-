/* 일일 의뢰 마릿수(12월 6일 사용자 신고) — 같은 맵 파티원은 치지 않아도 일일 의뢰 몹 사냥을 한 마리로 센다(경험치를 나눠 받는 사람과 같다) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgFire } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';

function world(n) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = true;
  rpgSyncSeats(g, Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `시험${i}`, hero: { name: `시험${i}`, job: 'warrior', elem: 'flame', gender: 'm' } })));
  for (let i = 0; i < n; i++) rpgJoin(g, i, { name: `시험${i}`, rs: RESET.id, gift: GIFT.id, lv: 50, ts: 0, coins: 0, stats: {}, bag: { oc: 1, w: [], n: 1 } }, `p${i}`);
  return g;
}
function killOne(g, pi) {
  const h = g.heroes[pi];
  const m = g.mobs.find((x) => !x.dead && !x.boss && x.map === 'field');
  h.map = 'field'; h.x = m.x + 20; h.y = m.y; m.hp = 1;
  rpgFire(g, pi, true);
  for (let i = 0; i < 60 && !m.dead; i++) rpgStep(g, 1 / 30);
  rpgFire(g, pi, false);
  return m;
}
const kOf = (h) => (h.bag.oxd ? h.bag.oxd.k : 0);

test('혼자 잡으면 일일 의뢰 몹 사냥이 오른다', () => {
  const g = world(1);
  for (let i = 0; i < 3; i++) assert.ok(killOne(g, 0).dead);
  assert.equal(kOf(g.heroes[0]), 3);
});

test('같은 맵 파티원은 치지 않아도 센다 · 다른 맵 파티원은 세지 않는다', () => {
  const g = world(3);
  const [a, b, c] = g.heroes;
  a.pty = b.pty = c.pty = 7;
  b.map = 'field'; b.x = 3000; b.y = 1200;          // 같은 맵, 치지 않는다
  c.map = 'plaza';                                  // 다른 맵
  killOne(g, 0);
  assert.equal(kOf(a), 1);
  assert.equal(kOf(b), 1);
  assert.equal(kOf(c), 0);
});
