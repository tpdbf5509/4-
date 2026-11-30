import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, huntingXp } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { rpgAdminCmd } from '../src/game/adminCmd.js';
import { RESET, GIFT, GIFTS } from '../src/game/itemData.js';
import { POTIONS } from '../src/game/shopData.js';
import { whyPotionBuy, whyPotionUse, tickBuffs, xpMul, packBuffs, applyBuffs } from '../src/game/shop.js';
import { fakeD1 } from './fake-d1.mjs';
import { LedgerCore } from '../server/src/ledger.js';

// 경험치 2배권(11월 30일) · 전체 지급. 실행: node --test tools/xp-ticket.test.mjs
function world(people = [{}], server = true) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = server;
  rpgSyncSeats(g, people.map((p, i) => ({ id: `p${i}`, name: `시험${i}`, hero: { name: `시험${i}`, job: 'warrior', elem: 'flame', gender: 'm' } })));
  people.forEach((p, i) => rpgJoin(g, i, { name: `시험${i}`, rs: RESET.id, gift: p.gift ?? GIFT.id, lv: 50, ts: 0, coins: 0, stats: {}, admin: p.admin,
    rec: {}, titles: [], bag: { oc: 1, w: [], n: 1, pg: ['pc-2026-11-09'], m: {}, p: p.p || {} } }, `p${i}`));
  g.heroes.forEach((h) => { if (h) h.map = 'plaza'; });
  return g;
}
const shop = (g, pi, req) => rpgInput(g, { cls: pi, kind: 'shop', dir: req });
const lastNote = (g, pi) => g.notes.filter((n) => n.who === pi).at(-1);
const sysOf = (g, pi) => g.sys.filter((s) => s.who === pi).map((s) => s.msg);

test('경험치 2배권 — 팔지 않고, 마시면 15분 2배, 겹쳐 마시기는 막는다', () => {
  const xp = POTIONS.find((p) => p.id === 'xp2');
  assert.deepEqual([xp.mul, xp.dur, xp.price], [2, 900, 0]);
  const g = world([{ p: { xp2: 2 } }]); const h = g.heroes[0];
  assert.ok(whyPotionBuy(h, 'xp2').length, '상점에서 못 산다');
  assert.equal(xpMul(h), 1);
  shop(g, 0, { op: 'puse', id: 'xp2' });
  assert.equal(lastNote(g, 0).ok, true, lastNote(g, 0).msg);
  assert.equal(h.bag.p.xp2, 1); assert.equal(xpMul(h), 2); assert.equal(h.bf.xp.t, 900);
  assert.ok(whyPotionUse(h, 'xp2').length, '효과 중에는 다시 못 마신다');
  shop(g, 0, { op: 'puse', id: 'xp2' });
  assert.equal(h.bag.p.xp2, 1, '막혀서 하나도 줄지 않는다');
  const m = { xp: 10, map: 'plaza' };
  assert.equal(huntingXp(h, m), 20, '사냥 경험치가 2배');
  tickBuffs(h, 899); assert.equal(xpMul(h), 2);
  tickBuffs(h, 2); assert.equal(xpMul(h), 1); assert.equal(huntingXp(h, m), 10, '끝나면 원래대로');
  shop(g, 0, { op: 'puse', id: 'xp2' }); assert.equal(h.bag.p.xp2, undefined, '끝난 뒤에는 다시 마신다');
  // 손님 화면 — 남은 시간이 스냅샷 줄로 오간다
  const row = packBuffs(h), v = { bf: {} }; applyBuffs(v, row);
  assert.equal(xpMul(v), 2);
});

test('선물 차례 — 성전환 물약을 이미 받은 사람은 2배권만, 오래 못 들어온 사람은 둘 다', () => {
  assert.equal(GIFT.id, GIFTS.at(-1).id);
  const g = world([{ gift: '2026-11-30' }, { gift: '2026-10-01' }, {}]);
  assert.deepEqual([g.heroes[0].bag.p.xp2, g.heroes[0].bag.p.gender_swap], [1, undefined]);
  assert.deepEqual([g.heroes[1].bag.p.xp2, g.heroes[1].bag.p.gender_swap], [1, 1]);
  assert.deepEqual([g.heroes[2].bag.p.xp2, g.heroes[2].bag.p.gender_swap], [undefined, undefined], '이미 받은 사람은 그대로');
  assert.equal(g.heroes[1].gift, GIFT.id);
});

test('/지급 · /전체지급 명령어 — 관리자만 · 물약 재료만', () => {
  const g = world([{ admin: 1 }, {}]);
  rpgAdminCmd(g, 0, '/지급 시험1 경험치 2배권 3');
  assert.equal(g.heroes[1].bag.p.xp2, 3);
  rpgAdminCmd(g, 1, '/전체지급 경험치 2배권'); assert.ok(!g.ggq || !g.ggq.length, '관리자가 아니면 듣지 않는다');
  rpgAdminCmd(g, 0, '/전체지급 경험치 2배권 2');
  assert.deepEqual(g.ggq, [{ pi: 0, kind: 'p', item: 'xp2', n: 2, name: '경험치 2배권' }]);
  g.ggq.length = 0;
  rpgAdminCmd(g, 0, '/전체지급 전설 투구'); assert.equal(g.ggq.length, 0, '무기 · 방어구는 안 된다');
  rpgAdminCmd(g, 0, '/전체지급 경험치 2배권 0'); assert.equal(g.ggq.length, 0);
  g.test = true; rpgAdminCmd(g, 0, '/전체지급 경험치 2배권'); assert.equal(g.ggq.length, 0, '테스트 서버에서는 안 된다');
});

test('장부 — 전체 지급은 접속하지 않은 계정도 불러올 때 한 번만 받고, 이후 만든 캐릭터는 받지 않는다', async () => {
  const d1 = fakeD1(), clock = { t: 1_000_000_000_000 }, core = new LedgerCore(d1, { now: () => clock.t });
  const rec = (name) => ({ v: 3, name, lv: 10, xp: 0, coins: 0, quest: { on: false, n: 0 }, rs: RESET.id, ts: 0, bag: { p: { heal_s: 1 } } });
  const mk = async (name) => (await core.call('rpg_create', { p_name: name, p_code: '13579', p_data: rec(name) })).token;
  const adm = await mk('관리'), a = await mk('가나'), b = await mk('다라');
  d1.db.prepare("UPDATE chars SET admin = 1 WHERE name_key = '관리'").run();
  clock.t += 1000;
  assert.equal((await core.call('rpg_gift_add', { p_name: '가나', p_token: a, p_kind: 'p', p_item: 'xp2', p_n: 1 })).err, 'admin');
  for (const bad of [{ p_kind: 'p', p_item: 'nope', p_n: 1 }, { p_kind: 'p', p_item: 'xp2', p_n: 0 }, { p_kind: 'p', p_item: 'xp2', p_n: 100 }, { p_kind: 'w', p_item: 'xp2', p_n: 1 }])
    assert.equal((await core.call('rpg_gift_add', { p_name: '관리', p_token: adm, ...bad })).err, 'item');
  const r = await core.call('rpg_gift_add', { p_name: '관리', p_token: adm, p_kind: 'p', p_item: 'xp2', p_n: 1 });
  assert.equal(r.ok, true);
  const late = await mk('마바'); clock.t += 1000;   // 선물 뒤에 만든 캐릭터
  const l1 = await core.call('rpg_srv_load', { p_name: '가나', p_token: a });
  assert.equal(l1.data.bag.p.xp2, 1); assert.equal(l1.data.bag.p.heal_s, 1); assert.equal(l1.data.ts, 1, '거래처럼 차례를 올려 앞선 저장이 덮지 못한다');
  const l2 = await core.call('rpg_srv_load', { p_name: '가나', p_token: a });
  assert.equal(l2.data.bag.p.xp2, 1, '두 번째 불러오기에서는 더 주지 않는다');
  assert.equal((await core.call('rpg_srv_save', { p_name: '가나', p_token: a, p_data: { ...l2.data, lv: 11 } })).ok, true, '받은 기록(ts)으로 저장된다');
  assert.equal((await core.call('rpg_srv_load', { p_name: '다라', p_token: b })).data.bag.p.xp2, 1, '접속하지 않았던 계정도 한 번 받는다');
  assert.equal((await core.call('rpg_srv_load', { p_name: '마바', p_token: late })).data.bag.p.xp2, undefined, '선물 뒤에 만든 캐릭터는 받지 않는다');
  const full = await core.call('rpg_gift_add', { p_name: '관리', p_token: adm, p_kind: 'p', p_item: 'xp2', p_n: 99 }); clock.t += 1000;
  assert.equal(full.ok, true);
  assert.equal((await core.call('rpg_srv_load', { p_name: '가나', p_token: a })).data.bag.p.xp2, 99, '한 종류 한도 99 를 넘지 않는다');
});
