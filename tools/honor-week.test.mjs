// 결투장 총 명예 · 주간 명예 · 주간 순위 보상(src/game/honorData.js · server/src/ledger-honor.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeD1 } from './fake-d1.mjs';
import { LedgerCore } from '../server/src/ledger.js';
import { RESET } from '../src/game/itemData.js';
import { HONOR_WEEK, honorWin, honorLose, honorWeek, myWeekHonor, cleanHw, honorWeekReward, heroWeekHonor } from '../src/game/honorData.js';
import { honorGain } from '../src/game/rpg.js';
import { cleanBag } from '../src/game/shop.js';

const SUN = Date.parse('2026-11-29T06:00:00Z');   // 한국 시간 일요일 오후 3시 — 주 2026-11-23
const MON = Date.parse('2026-11-29T15:20:00Z');   // 한국 시간 월요일 0시 20분 — 지난주를 굳힐 수 있다

test('주는 한국 시간 월요일 0시에 갈린다', () => {
  assert.equal(honorWeek(SUN), '2026-11-23');
  assert.equal(honorWeek(Date.parse('2026-11-29T14:59:59Z')), '2026-11-23');
  assert.equal(honorWeek(Date.parse('2026-11-29T15:00:00Z')), '2026-11-30');
});

test('이기면 총 · 주간이 함께 오르고 지면 주간에서만 잃는다(0 아래 없음, 총 명예는 기록)', () => {
  const a = { honor: 100, bag: {} }, b = { honor: 5, bag: {} };
  honorWin(a, 20, SUN);
  assert.equal(a.honor, 120); assert.equal(myWeekHonor(a.bag, SUN), 20);
  honorWin(b, 3, SUN);
  assert.equal(honorLose(b, 20, SUN), 3);
  assert.equal(b.honor, 8); assert.equal(myWeekHonor(b.bag, SUN), 0);
  honorLose(a, 15, SUN);
  assert.equal(a.honor, 120); assert.equal(myWeekHonor(a.bag, SUN), 5);
  // 주가 바뀌면 주간만 0, 총 명예는 그대로
  assert.equal(myWeekHonor(a.bag, MON), 0); assert.equal(a.honor, 120);
  honorWin(a, 7, MON);
  assert.equal(myWeekHonor(a.bag, MON), 7);
  assert.equal(cleanHw(a.bag.hw).pn, 5);            // 지난주 값은 남는다(순위 셈용)
  assert.deepEqual(cleanBag(a.bag).hw, a.bag.hw);
  // 얻는 양은 상대 주간 명예 기준 — 손님 화면 값(whv)도 같은 함수로 읽는다
  assert.equal(heroWeekHonor(a, MON), 7);
  assert.equal(heroWeekHonor({ whv: 42 }), 42);
  assert.equal(honorGain(heroWeekHonor(a, MON)), Math.round(7 * 0.1) + 100);
});

test('보상 표 — 1 · 2 · 3등만', () => {
  assert.deepEqual([1, 2, 3, 4, 0].map(honorWeekReward), [...HONOR_WEEK.reward, 0, 0]);
  assert.deepEqual(HONOR_WEEK.reward.slice(0, 2), [50, 25]);
});

const rec = (name, n, at = SUN, o = {}) => ({ v: 3, name, lv: 10, xp: 0, coins: 0, quest: { on: false, n: 0 }, rs: RESET.id, honor: n,
  bag: n ? { hw: { w: '2026-11-23', n, at } } : {}, ...o });

test('주간 순위 — 1 이상만, 지난주 1~3등은 「보상 받기」를 눌러야 오닉스를 한 번 받는다', async () => {
  const clock = { t: SUN - 3600e3 };
  const core = new LedgerCore(fakeD1(), { now: () => clock.t });
  const tok = {};
  const list = [['가', 30], ['나', 50], ['다', 30, SUN - 1000], ['라', 10], ['마', 0]];
  for (const [name, n, at] of list) {
    const r = await core.call('rpg_create', { p_name: name, p_code: '13579', p_data: rec(name, n, at) });
    assert.equal(r.ok, true, JSON.stringify(r));
    tok[name] = r.token;
  }
  clock.t = SUN;
  let w = await core.call('rpg_honor_week', { p_name: '마' });
  assert.deepEqual(w.top.map((x) => x.name), ['나', '다', '가', '라']);   // 동점은 먼저 닿은 쪽 · 0 은 미참여
  assert.equal(w.me.now, 0);
  // 굳히기 전에는 지난주 보상이 없다
  assert.equal((await core.call('rpg_honor_claim', { p_name: '나', p_token: tok['나'] })).changed, false);

  clock.t = MON;
  w = await core.call('rpg_honor_week', { p_name: '다' });
  assert.equal(w.fixed, true);
  assert.deepEqual(w.last.map((x) => [x.rank, x.name]), [[1, '나'], [2, '다'], [3, '가']]);
  assert.equal(w.top.length, 0);                    // 새 주는 비어 있다
  const got = {};
  for (const name of ['나', '다', '가', '라']) {
    const a = { p_name: name, p_token: tok[name] };
    assert.equal((await core.call('rpg_srv_load', a)).data.bag.ox || 0, 0);   // 접속만으로는 들어오지 않는다
    assert.equal((await core.call('rpg_honor_claim', a)).changed, name !== '라');
    const r = await core.call('rpg_srv_load', a);
    got[name] = r.data.bag.ox || 0;
  }
  assert.deepEqual(got, { 나: 50, 다: 25, 가: 10, 라: 0 });
  // 다시 불러와도 · 순위판에서 받기를 불러도 두 번 받지 않는다
  const again = await core.call('rpg_srv_load', { p_name: '나', p_token: tok['나'] });
  assert.equal(again.data.bag.ox, 50);
  assert.equal((await core.call('rpg_honor_claim', { p_name: '나', p_token: tok['나'] })).changed, false);
  assert.equal((await core.call('rpg_honor_week', { p_name: '나' })).me.got, 50);
  // 총 명예는 초기화되지 않는다
  assert.equal(again.data.honor, 50);
});
