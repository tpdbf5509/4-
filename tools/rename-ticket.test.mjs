// 이름 변경권(12월 11일) — 장부 fn_rpg_srv_rename 과 주문서 상점 사기 판정
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeD1 } from './fake-d1.mjs';
import { LedgerCore } from '../server/src/ledger.js';
import { RESET } from '../src/game/itemData.js';
import { RENAME } from '../src/game/shopData.js';
import { whyRenameBuy, cleanBag } from '../src/game/shop.js';

const setup = () => {
  const core = new LedgerCore(fakeD1(), { now: () => 1_000_000_000_000 });
  return { core, call: (fn, a) => core.call(fn, a) };
};
const rec = (o = {}) => ({ v: 3, name: '용사', lv: 10, xp: 0, coins: 100, quest: { on: false, n: 0 }, rs: RESET.id, bag: {}, ...o });
const mk = async (t, name, bag = {}) => {
  const r = await t.call('rpg_create', { p_name: name, p_code: '13579', p_data: rec({ name, bag }) });
  assert.equal(r.ok, true, JSON.stringify(r));
  return r.token;
};

test('변경권이 없으면 · 이름이 틀리면 · 겹치면 바꾸지 않는다', async () => {
  const t = setup();
  const tok = await mk(t, '용사');
  await mk(t, '남의이름', { nt: 1 });
  const go = (n, tk = tok, who = '용사') => t.call('rpg_srv_rename', { p_name: who, p_token: tk, p_new_name: n });
  assert.equal((await go('새이름')).err, 'ticket');
  await t.core.run("UPDATE chars SET data = ? WHERE name_key = ?", JSON.stringify(rec({ bag: { nt: 2 } })), '용사');
  assert.equal((await go('')).err, 'name');
  assert.equal((await go('아홉글자이름이다요')).err, 'name');
  assert.equal((await go('용사')).err, 'same');
  assert.equal((await go(' 남의이름 ')).err, 'taken');
  assert.equal((await go('새이름', 'x')).err, 'token');
});

test('바꾸면 한 장을 쓰고 · 입장권 · 차례 · 길드 · 장터 · 선물 수령 표가 새 이름으로 간다', async () => {
  const t = setup();
  const tok = await mk(t, '용사', { nt: 2 });
  await t.core.marketReady(); await t.core.giftReady();
  await t.core.run("INSERT INTO market (id, seller, seller_name, kind, n, price, created_at, until) VALUES ('m1', '용사', '용사', 'w', 1, 10, 0, 9)");
  await t.core.run("INSERT INTO global_gift_claims (gift_id, char_key) VALUES ('g1', '용사')");
  const r = await t.call('rpg_srv_rename', { p_name: '용사', p_token: tok, p_new_name: '  새  이름 ' });
  assert.deepEqual(r, { ok: true, name: '새 이름', ts: 1 });
  assert.equal(await t.call('rpg_name_free', { p_name: '용사' }), true);
  const ld = await t.call('rpg_load', { p_name: '새 이름', p_token: tok });   // 입장권은 그대로
  assert.equal(ld.ok, true);
  assert.equal(ld.data.name, '새 이름');
  assert.equal(ld.data.bag.nt, 1);
  assert.equal(ld.ts, 1);                                                      // 차례가 올라 옛 저장은 stale 로 막힌다
  assert.equal((await t.call('rpg_srv_save', { p_name: '새 이름', p_token: tok, p_data: rec({ name: '새 이름', ts: 0 }) })).err, 'stale');
  assert.equal((await t.call('rpg_srv_save', { p_name: '용사', p_token: tok, p_data: rec() })).err, 'token');
  const m = await t.core.first("SELECT seller, seller_name FROM market WHERE id = 'm1'");
  assert.deepEqual({ ...m }, { seller: '새 이름', seller_name: '새 이름' });
  assert.equal((await t.core.first("SELECT char_key FROM global_gift_claims WHERE gift_id = 'g1'")).char_key, '새 이름');
});

test('주문서 상점 — 1천만 코인 · 가질 수 있는 장 수', () => {
  assert.equal(RENAME.price, 10000000);
  const h = { loaded: 1, coins: RENAME.price, map: 'plaza', x: 1170, y: 310, bag: cleanBag({ nt: 0 }) };
  const why = (x) => whyRenameBuy(x).filter((s) => !/상점|가까이|멀리/.test(s));
  assert.deepEqual(why(h), []);
  assert.equal(why({ ...h, coins: RENAME.price - 1 }).length, 1);
  assert.equal(why({ ...h, bag: cleanBag({ nt: RENAME.max }) }).length, 1);
  assert.equal(cleanBag({ nt: 99 }).nt, RENAME.max);
});
