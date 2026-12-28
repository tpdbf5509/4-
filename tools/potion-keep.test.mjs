// 남은 물약 효과는 저장돼 다시 접속해도 이어진다. 실행: node --test tools/potion-keep.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, heroRecord } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';

const NAME = '물약잇기';
function join(rec) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = 1;
  rpgSyncSeats(g, [{ id: 'p0', name: NAME, hero: { name: NAME, job: 'warrior', elem: 'flame', gender: 'm' } }]);
  rpgJoin(g, 0, rec, 'p0');
  return g;
}
const fresh = { name: NAME, rs: RESET.id, gift: GIFT.id, lv: 100, ts: 0, coins: 0, stats: {}, bag: { oc: 1, w: [], n: 1, m: {} } };

test('저장한 남은 시간이 새 접속에 그대로 실린다', () => {
  const g = join(fresh);
  g.heroes[0].bf = { xp: { t: 480, a: 2 } };
  const rec = JSON.parse(JSON.stringify(heroRecord(g.heroes[0], fresh, null, g)));
  const g2 = join(rec);
  assert.deepEqual(g2.heroes[0].bf, { xp: { t: 480, a: 2 } });
  rpgStep(g2, 0.05);
  assert.ok(g2.heroes[0].bf.xp.t < 480);
  // 같은 접속에서 장부를 다시 불러와도(거래 · 길드) 지금 남은 시간을 둔다
  const now = g2.heroes[0].bf.xp.t;
  rpgJoin(g2, 0, rec, 'p0');
  assert.equal(g2.heroes[0].bf.xp.t, now);
});

test('효과가 끝났으면 옛 기록의 시간이 되살아나지 않는다', () => {
  const g = join({ ...fresh, bf: 0 });
  const rec = heroRecord(g.heroes[0], { ...fresh, bf: [1, 2] }, null, g);
  assert.equal(rec.bf, 0);
});
