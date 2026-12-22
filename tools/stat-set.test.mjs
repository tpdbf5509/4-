// 스탯 세팅 저장 칸(12월 22일) — 칸 열기 값 · 상한 · 저장 · 불러오기 · 장부 지킴.  node --test tools/stat-set.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStat, heroRecord, STAT_IDS, statSpent, statLeft } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { cleanBag } from '../src/game/shop.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { oxOf, protectOx } from '../src/game/onyxData.js';
import { STAT_SET, statSets } from '../src/game/statSet.js';

function world(ox) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = true;
  rpgSyncSeats(g, [{ id: 'p0', name: '세팅', hero: { name: '세팅', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '세팅', rs: RESET.id, gift: GIFT.id, lv: 50, ts: 0, coins: 0, stats: {}, bag: { oc: 1, w: [], n: 1, ox } }, 'p0');
  let q = 0;
  return { g, h: g.heroes[0], go: (op, i) => rpgInput(g, { cls: 0, kind: 'sset', dir: { op, i }, q: ++q }) };
}

test('칸 — 0개로 시작 · 200 오닉스씩 · 5칸까지 · 모자라면 거절 · 두 번 눌러도 한 칸 · 전용 서버만', () => {
  assert.deepEqual(STAT_SET, { max: 5, price: 200 });
  const { g, h, go } = world(1300);
  assert.equal(statSets(h.bag).n, 0);
  go('save', 0); assert.equal(h.bag.ss, undefined);
  g.server = false; go('buy', 0); assert.equal(statSets(h.bag).n, 0); g.server = true;
  go('buy', 0); go('buy', 0);
  assert.equal(statSets(h.bag).n, 1); assert.equal(oxOf(h.bag), 1100);
  for (let i = 1; i < 7; i++) go('buy', i);
  assert.equal(statSets(h.bag).n, 5); assert.equal(oxOf(h.bag), 300);
  const p = world(199); p.go('buy', 0);
  assert.equal(statSets(p.h.bag).n, 0); assert.equal(oxOf(p.h.bag), 199);
});

test('저장 · 불러오기 — 저장한 대로 바뀌고 포인트가 늘지 않는다 · 레벨 몫을 넘지 않는다 · 결투 중 거절', () => {
  const { g, h, go } = world(400);
  go('buy', 0); go('buy', 1);
  const all = statLeft(h);
  rpgStat(g, 0, { str: 30, hp: 10 }); go('save', 0);
  h.st = Object.fromEntries(STAT_IDS.map((k) => [k, 0]));
  rpgStat(g, 0, { crit: all }); go('save', 1);
  go('load', 0);
  assert.equal(h.st.str, 30); assert.equal(h.st.hp, 10); assert.equal(h.st.crit, 0);
  assert.equal(statSpent(h.st) + statLeft(h), all);
  const at = h.map; h.map = 'arena'; h.dvs = 0;
  go('load', 1); assert.equal(h.st.crit, 0);
  h.map = at; h.dvs = -1;
  h.lv = 10; go('load', 1);
  assert.equal(statLeft(h), 0); assert.ok(h.st.crit < all);
  go('load', 4); go('load', -1); go('load', 'x');
});

test('기록 — 저장 · 다시 불러와도 남는다 · 화면 저장으로 칸을 늘릴 수 없다', () => {
  const { g, h, go } = world(200);
  go('buy', 0); rpgStat(g, 0, { str: 5 }); go('save', 0);
  const rec = JSON.parse(JSON.stringify(heroRecord(h)));
  const ss = { n: 1, l: [STAT_IDS.map((k) => (k === 'str' ? 5 : 0))] };
  assert.deepEqual(cleanBag(rec.bag).ss, ss);
  assert.deepEqual(protectOx({ bag: { ss: { n: 5, l: [] } } }, { bag: { ss } }).bag.ss, { n: 1, l: [0] });
  assert.equal(protectOx({ bag: { ss: { n: 5, l: [] } } }).bag.ss, undefined);
  assert.deepEqual(protectOx({ bag: {} }, { bag: { ss } }).bag.ss, ss);   // 옛 화면이 보낸 저장
});
