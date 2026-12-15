/* 관리자 /전부 — 무기 · 방어구 한 번에 · 관리자 스탯 초기화 물약(12월 13일). node --test tools/admin-all-gear.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, heroRecord, statCap } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { cleanBag } from '../src/game/shop.js';
import { SPECIALS } from '../src/game/shopData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { XMAS_LIVE } from '../src/game/xmasLive.js';   // 12월 15일 실제 게임에 열림 — 일반 방도 스위치를 따른다

function setup(test, admin = 1) {
  const g = makeWorld(); g.out = []; g.wb.lastHour = Infinity; g.test = test;
  rpgSyncSeats(g, [{ id: 'g0', name: '관리', hero: { name: '관리', job: 'archer', gender: 'f' } }]);
  rpgJoin(g, 0, { name: '관리', admin, rs: RESET.id, gift: GIFT.id, lv: 300, ts: 0, coins: 1, stats: { str: 50 }, bag: { oc: 1, n: 1, w: [], p: { reset: 3 } } }, 'g0');
  return { g, h: g.heroes[0] };
}
const lastSys = (g) => g.out.filter((o) => o.k === 'sys').slice(-1)[0];

test('테스트 서버 — 히든 전용을 뺀 무기 모두 · 방어구 · 산타 장신구, 두 번 써도 쌓이지 않고 저장에 남는다', () => {
  const { g, h } = setup(1);
  rpgInput(g, { cls: 0, kind: 'cmd', dir: '/전부 나' });
  const want = SPECIALS.filter((s) => !s.hj).length;
  assert.equal(h.bag.w.length, want);
  assert.ok(h.bag.w.some((w) => w.sp === 'xmas_bow'));
  assert.ok(h.bag.a.some((a) => a.set === 'santa'));
  assert.deepEqual(h.bag.xa, [1, 1, 1, 1, 1]);
  const n = h.bag.a.length;
  rpgInput(g, { cls: 0, kind: 'cmd', dir: '/전부 나' });
  assert.equal(h.bag.w.length, want); assert.equal(h.bag.a.length, n);
  const b = cleanBag(JSON.parse(JSON.stringify(heroRecord(h).bag)), 1);
  assert.equal(b.w.length, want); assert.equal(b.a.length, n);
});

test('실제 게임 — 크리스마스 무기 · 산타 방어구는 스위치(XMAS_LIVE)를 따른다 · 관리자만', () => {
  const { g, h } = setup(0);
  rpgInput(g, { cls: 0, kind: 'cmd', dir: '/전부 나' });
  assert.equal(h.bag.w.some((w) => /^xmas_/.test(w.sp)), XMAS_LIVE);
  assert.equal(h.bag.a.some((a) => a.set === 'santa'), XMAS_LIVE);
  const o = setup(0, 0);
  rpgInput(o.g, { cls: 0, kind: 'cmd', dir: '/전부 나' });
  assert.equal(o.h.bag.w.length, 0);
});

test('스탯 초기화 물약 — 관리자는 바로 최대, 일반 캐릭터는 그대로 비운다', () => {
  const { g, h } = setup(1);
  rpgInput(g, { cls: 0, kind: 'shop', dir: { op: 'puse', id: 'reset' } });
  for (const v of Object.values(h.st)) assert.equal(v, statCap(g));
  const o = setup(1, 0);
  rpgInput(o.g, { cls: 0, kind: 'shop', dir: { op: 'puse', id: 'reset' } });
  assert.equal(o.h.st.str, 0);
});
