import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';

// 11월 30일 업데이트 선물 — 성전환 물약을 캐릭터마다 한 번만. 실행: node --test tools/gift-gender.test.mjs
const join = (rec) => {
  const g = makeWorld(); g.mySeat = 0; g.out = [];
  rpgSyncSeats(g, [{ id: 'p0', name: '선물', hero: { name: '선물', job: 'warrior', elem: 'flame', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '선물', rs: RESET.id, lv: 10, ts: 0, coins: 0, stats: {}, bag: { oc: 1, w: [], n: 1 }, ...rec }, 'p0');
  return g.heroes[0];
};
test('받지 않은 캐릭터는 성전환 물약 한 개를 받는다', () => {
  const h = join({ gift: '' });
  assert.equal(h.bag.p.gender_swap, 1);
  assert.equal(h.gift, GIFT.id);
});
test('이미 받은 캐릭터는 다시 받지 않는다', () => {
  const h = join({ gift: GIFT.id });
  assert.ok(!h.bag.p.gender_swap);
});
