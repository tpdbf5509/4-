// 룬 · 방어구 세팅 저장 칸(12월 22일) — 칸 열기 값 · 상한 · 저장 · 불러오기 · 장부 지킴.  node --test tools/stat-set.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, heroRecord } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { cleanBag } from '../src/game/shop.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { oxOf, protectOx } from '../src/game/onyxData.js';
import { giveRune } from '../src/game/rune.js';
import { ARMOR_SLOTS } from '../src/game/armorData.js';
import { STAT_SET, statSets, gearNow } from '../src/game/statSet.js';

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

function geared(ox) {
  const w = world(ox), b = w.h.bag;
  w.r = [0, 1, 2].map((k) => giveRune(w.h, k).u);
  ARMOR_SLOTS.forEach((s) => { for (const g of [1, 1, 3]) b.a.push({ u: b.n++, s: s.id, g }); });
  w.wear = (g) => { b.ae = Object.fromEntries(ARMOR_SLOTS.map((s) => [s.id, b.a.find((q) => q.s === s.id && q.g === g).u])); };
  return w;
}

test('저장 · 불러오기 — 룬과 방어구가 함께 바뀌고 스탯은 그대로 · 결투 중 거절', () => {
  const { h, go, r, wear } = geared(400), b = h.bag;
  go('buy', 0); go('buy', 1);
  wear(3); b.rn.e = [r[0], 0, r[1], 0]; go('save', 0); const one = gearNow(b), st = { ...h.st };
  wear(1); delete b.ae.feet; b.rn.e = [r[1], r[2], 0, 0]; go('save', 1); const two = gearNow(b);
  assert.equal(two.a[3], '');
  go('load', 0); assert.deepEqual(gearNow(b), one); assert.deepEqual(h.st, st);
  const at = h.map; h.map = 'arena'; h.dvs = 0;
  go('load', 1); assert.deepEqual(gearNow(b), one);
  h.map = at; h.dvs = -1;
  go('load', 1); assert.deepEqual(gearNow(b), two);
  go('load', 4); go('load', -1); go('load', 'x'); assert.deepEqual(gearNow(b), two);
});

test('판 물건 — 같은 방어구가 남았으면 그것을 입고 · 없으면 빈 자리 · 버린 룬도 빈 자리', () => {
  const { h, go, r, wear } = geared(200), b = h.bag;
  go('buy', 0); wear(1); b.rn.e = [r[0], r[1], 0, 0]; go('save', 0);
  b.a = b.a.filter((q) => q.u !== b.ae.head && !(q.s === 'body' && q.g === 1));
  b.rn.l = b.rn.l.filter((q) => q.u !== r[0]); b.ae = {}; b.rn.e = [0, 0, 0, 0];
  go('load', 0);
  const now = gearNow(b);
  assert.deepEqual(now.a, ['1:', '', '1:', '1:']); assert.deepEqual(now.r, [0, r[1], 0, 0]);
});

test('기록 — 다시 불러와도 남는다 · 화면 저장으로 칸을 늘릴 수 없다 · 옛 스탯 저장은 빈 칸', () => {
  const { h, go, r, wear } = geared(200);
  go('buy', 0); wear(3); h.bag.rn.e = [r[0], 0, 0, 0]; go('save', 0);
  const ss = { n: 1, l: [{ r: [r[0], 0, 0, 0], a: ['3:', '3:', '3:', '3:'] }] };
  assert.deepEqual(cleanBag(JSON.parse(JSON.stringify(heroRecord(h))).bag).ss, ss);
  assert.deepEqual(protectOx({ bag: { ss: { n: 5, l: [] } } }, { bag: { ss } }).bag.ss, { n: 1, l: [0] });
  assert.equal(protectOx({ bag: { ss: { n: 5, l: [] } } }).bag.ss, undefined);
  assert.deepEqual(protectOx({ bag: {} }, { bag: { ss } }).bag.ss, ss);   // 옛 화면이 보낸 저장
  assert.deepEqual(cleanBag({ ss: { n: 2, l: [[1, 2, 3, 4, 5], 0] } }).ss, { n: 2, l: [0, 0] });
});
