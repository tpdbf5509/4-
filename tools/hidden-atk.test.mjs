/* 히든 직업 공격력(12월 5일 사용자) — 물리력 · 마법력을 공격력 하나(마법력 칸)로 합친다.
   node --test tools/hidden-atk.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgStat, hiddenOf, statTotal, physMul, magMul, statLeft, statEarned, extraOf, STAT_MAX } from '../src/game/rpg.js';
import { unlockNecro } from '../src/game/necroJob.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { weaponLine } from '../src/game/shop.js';
Math.random = () => 0.999;

function hero(job, stats) {
  const g = makeWorld(); g.out = []; g.wb.lastHour = Infinity;
  rpgSyncSeats(g, [{ id: 'n0', name: 'a', hero: { name: 'a', job, gender: 'm' } }]);
  rpgJoin(g, 0, { name: 'a', rs: RESET.id, gift: GIFT.id, lv: 1200, ts: 0, coins: 1000, stats, bag: { oc: 1, n: 2, w: [], e: 0 } }, 'n0');
  return { g, h: g.heroes[0] };
}

test('히든 직업이 아니면 물리력 · 마법력이 따로다', () => {
  const { h } = hero('warrior', { str: 100, int: 50 });
  assert.equal(hiddenOf(h), '');
  assert.equal(statTotal(h, 'str') - extraOf(h, 'str'), 10 + 3 * 100);
  assert.equal(statTotal(h, 'int') - extraOf(h, 'int'), 10 + 3 * 50);
});

test('히든 직업은 두 칸이 합쳐 마법력 효과 하나가 된다 — 직업과 상관없이 같다', () => {
  for (const job of ['warrior', 'archer', 'mage']) {
    const { g, h } = hero(job, { str: 100, int: 50, hp: 10 });
    unlockNecro(h);
    assert.equal(hiddenOf(h), 'necromancer');
    assert.equal(statTotal(h, 'str') - extraOf(h, 'int'), 10 + 3 * 150, '물리력 요청도 공격력');
    assert.equal(statTotal(h, 'int') - extraOf(h, 'int'), 10 + 3 * 150);
    assert.equal(physMul(h), magMul(h));
    rpgStep(g, 0.05);
    assert.deepEqual([h.st.str, h.st.int], [0, 150], '틱에서 마법력 칸으로 옮긴다');
  }
});

test('합친 포인트가 상한을 넘으면 넘친 몫은 남은 포인트로 돌아온다', () => {
  const { g, h } = hero('warrior', { str: STAT_MAX, int: 300 });
  const left0 = statLeft(h);
  unlockNecro(h);
  rpgStep(g, 0.05);
  assert.equal(h.st.int, STAT_MAX);
  assert.equal(h.st.str, 0);
  assert.equal(statLeft(h), left0 + 300);
  assert.ok(statLeft(h) <= statEarned(h.lv));
});

test('히든 직업에게 물리력으로 찍어도 공격력(마법력 칸)에 들어간다', () => {
  const { g, h } = hero('warrior', { hp: 10 });
  unlockNecro(h);
  assert.equal(rpgStat(g, 0, { str: 5 }), true);
  assert.deepEqual([h.st.str, h.st.int], [0, 5]);
});

test('칭호 공격력은 두 칸에 붙어도 한 번만 센다', () => {
  const { h } = hero('warrior', { int: 10 });
  h.titles = ['alch50'];   // up.atk 3 → 물리력 · 마법력 각 9
  unlockNecro(h);
  assert.equal(extraOf(h, 'int'), 9);
  assert.equal(extraOf(h, 'str'), 0);
});

test('히든 전용 무기는 공격력으로 보인다', () => {
  assert.match(weaponLine({ sp: 'wy_arcadion', t: 'sword', g: 4, r: 0 }), /^공격력 \+/);
  assert.match(weaponLine({ sp: 'nc_scythe', t: 'staff', g: 4, r: 0 }), /^공격력 \+/);
  assert.match(weaponLine({ sp: 'holy', t: 'sword', g: 4, r: 0 }), /^물리력 \+/);
});
