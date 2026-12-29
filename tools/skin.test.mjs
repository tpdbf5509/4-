/* 캐릭터 스킨 · 옷장(11월 29일 사용자 기획) — 누가 보고 사는지 · 사기 · 입기 · 저장 지킴 · 그림 길.
   node --test tools/skin.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, rpgSyncSeats, rpgJoin, hiddenOf, skinOf, advArtPath, heroArtPath } from '../src/game/rpg.js';
import { rpgShop, cleanBag, whyOxBuy, whySkinWear } from '../src/game/shop.js';
import { SHOPS } from '../src/game/shopData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { protectOx } from '../src/game/onyxData.js';
import { SKINS, SKIN_BY_ID, skinSeen, skinOwned, skinArtPath } from '../src/game/skinData.js';

const shop = SHOPS.find((s) => s.id === 'onyx');
function world({ ox = 1000, hj = null, admin = false, bag = {}, gender = 'm' } = {}) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = true;
  rpgSyncSeats(g, [{ id: 'p0', name: '스킨', hero: { name: '스킨', job: 'warrior', gender } }]);
  rpgJoin(g, 0, { name: '스킨', rs: RESET.id, gift: GIFT.id, lv: 50, ts: 0, coins: 1000, stats: {}, bag: { oc: 1, w: [], n: 1, ox, ...(hj ? { hj } : {}), ...bag } }, 'p0');
  const h = g.heroes[0];
  if (admin) h.admin = true;
  h.gender = gender;
  Object.assign(h, { map: 'plaza', x: shop.x, y: shop.y + 30 });
  return { g, h };
}
const gamblerHj = { active: 'gambler', jobs: { gambler: { lv: 1, xp: 0, tr: [[0, 0], [0, 0], [0, 0]] } }, version: 1 };

test('보이는 스킨 — 일반은 누구나, 히든 직업 전용은 그 직업만, 관리자 전용은 관리자만, 관리자는 모두', () => {
  const plain = world().h;
  assert.equal(hiddenOf(plain), '');
  assert.deepEqual(SKINS.filter((s) => skinSeen(plain, s, '')).map((s) => s.id), ['night', 'banquet', 'masque']);
  const gm = world({ hj: gamblerHj }).h;
  assert.equal(hiddenOf(gm), 'gambler');
  assert.deepEqual(SKINS.filter((s) => !s.xs && skinSeen(gm, s, 'gambler')).map((s) => s.id), ['gm_bunny', 'gm_dealer', 'night', 'banquet', 'masque']);
  for (const j of ['blood', 'engineer', 'necromancer', 'illusionist', 'wyvern'])
    assert.ok(SKINS.filter((s) => s.job === j).every((s) => !skinSeen(gm, s, 'gambler')), `${j} 전용은 도박꾼에게 보이지 않는다`);
  const ad = world({ admin: true }).h;
  assert.ok(SKINS.every((s) => skinSeen(ad, s, '') && skinOwned(ad, s.id)), '관리자는 모두 보고 가진다');
  // 직업마다 바니걸이 하나씩
  for (const j of ['blood', 'gambler', 'engineer', 'necromancer', 'illusionist', 'wyvern', 'admin'])
    assert.equal(SKINS.filter((s) => s.job === j && s.id.endsWith('_bunny')).length, 1, j);
});

test('사기 · 입기 · 벗기 — 오닉스를 깎고 바로 입는다. 다른 히든 직업 스킨은 살 수 없다', () => {
  const { g, h } = world({ ox: 500, hj: gamblerHj, gender: 'f' });
  assert.deepEqual(whyOxBuy(h, 'skin', 'bl_bunny'), ['살 수 없는 스킨입니다']);
  rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id: 'gm_bunny' });
  assert.equal(h.bag.ox, 20);
  assert.ok(skinOwned(h, 'gm_bunny'));
  assert.equal(skinOf(h).id, 'gm_bunny');
  assert.match(advArtPath(h, 'front'), /skins\/gm-bunny-f\/front\.webp$/);
  assert.deepEqual(whyOxBuy(h, 'skin', 'gm_bunny'), ['이미 가진 스킨입니다']);
  rpgShop(g, 0, { op: 'skwear', id: '' });
  assert.equal(skinOf(h), null);
  rpgShop(g, 0, { op: 'skwear', id: 'gm_bunny' });
  assert.equal(skinOf(h).id, 'gm_bunny');
  // 직업을 끄면 전용 스킨은 그리지 않고 입을 수도 없다(가진 것은 남는다)
  h.bag.hj = { ...h.bag.hj, active: '' };
  assert.equal(skinOf(h), null);
  assert.deepEqual(whySkinWear(h, 'gm_bunny'), ['지금 직업으로는 입을 수 없습니다']);
  assert.ok(skinOwned(h, 'gm_bunny'));
});

test('일반 스킨 — 바탕 직업 그림 길을 바꾸고 전직 그림 대신 그린다', () => {
  const { g, h } = world({ ox: 300 });
  rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id: 'night' });
  assert.equal(skinOf(h).id, 'night');
  assert.equal(heroArtPath(h, 'front-bare'), '/assets/characters/rpg/skins/night/warrior-m/front-bare.webp');
  assert.equal(advArtPath(h, 'front'), null);
});

test('관리자 — 사지 않아도 입고, 입을 때 저장 칸에 적는다', () => {
  const { g, h } = world({ ox: 0, admin: true, gender: 'f' });
  rpgShop(g, 0, { op: 'skwear', id: 'ad_bunny' });
  assert.equal(skinOf(h).id, 'ad_bunny');
  assert.ok(h.bag.sk > 0);
});

test('저장 지킴 — 화면 저장으로 스킨을 늘릴 수 없다', () => {
  const old = { bag: { sk: 1 } };
  const out = protectOx({ bag: { sk: 2 ** 14 - 1, sw: 5 } }, old);
  assert.equal(out.bag.sk, 1);
  assert.equal(out.bag.sw, undefined);
  const ok = protectOx({ bag: { sk: 1, sw: 1 } }, old);
  assert.equal(ok.bag.sw, 1);
  const b = cleanBag({ w: [], sk: 3, sw: 2 });
  assert.equal(b.sk, 3); assert.equal(b.sw, 2);
});

test('그림 파일 — 모든 스킨 · 보기가 있다', () => {
  const views = ['front', 'back', 'side', 'turn'];
  for (const s of SKINS) {
    const people = s.base ? ['warrior', 'mage', 'archer'].flatMap((j) => ['m', 'f'].map((gd) => [j, gd])) : (s.g === 'mf' ? [['', 'm'], ['', 'f']] : [['', s.g]]);
    for (const [j, gd] of people) for (const v of views) {
      const p = 'public' + skinArtPath(SKIN_BY_ID[s.id], { gender: gd }, v, j);
      assert.ok(fs.existsSync(p), p);
      if (!s.base) for (let k = 0; k < 4; k++) assert.ok(fs.existsSync(p.replace(`/${v}.webp`, `/walk-${v === 'turn' ? 'front' : v}-${k}.webp`)), p);
    }
  }
});

test('바니걸은 여성 캐릭터만 — 남성은 보이지만 사지도 입지도 못하고, 성별이 바뀌면 그리지 않는다', () => {
  const { g, h } = world({ ox: 1000, hj: gamblerHj });
  assert.deepEqual(whyOxBuy(h, 'skin', 'gm_bunny'), ['여성 캐릭터만 입을 수 있습니다']);
  rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id: 'gm_dealer' });
  assert.equal(skinOf(h).id, 'gm_dealer', '직업 옷은 남성도 입는다');
  const ad = world({ admin: true });
  assert.deepEqual(whySkinWear(ad.h, 'ad_bunny'), ['여성 캐릭터만 입을 수 있습니다']);
  const f = world({ ox: 1000, hj: gamblerHj, gender: 'f' });
  rpgShop(f.g, 0, { op: 'oxbuy', kind: 'skin', id: 'gm_bunny' });
  assert.equal(skinOf(f.h).id, 'gm_bunny');
  f.h.gender = 'm';
  assert.equal(skinOf(f.h), null);
  assert.ok(SKINS.filter((s) => s.id.endsWith('_bunny')).every((s) => s.name === '바니걸'));
});

const wyvernHj = { active: 'wyvern', jobs: { wyvern: { lv: 10, xp: 0, tr: [0, 0, 0] } }, version: 1 };
test('와이번 나이트 한 벌(12월 1일) — 600 오닉스 · 남성만 · 입으면 그림 한 벌', () => {
  const { g, h } = world({ hj: wyvernHj, ox: 1000 });
  assert.deepEqual(whyOxBuy(h, 'skin', 'wy_crimson'), []);
  rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id: 'wy_crimson' });
  assert.equal(h.bag.ox, 400);
  assert.equal(skinOf(h).id, 'wy_crimson'); assert.ok(skinOf(h).set);
  const f = world({ hj: wyvernHj, gender: 'f' }).h;
  assert.deepEqual(whyOxBuy(f, 'skin', 'wy_crimson'), ['남성 캐릭터만 입을 수 있습니다']);
});

test('새벽별의 천사(12월 1일) — BLOOD-001 전용 · 600 오닉스 · 여성만 · 입으면 금빛 연출', async () => {
  const { angelOn, angelTintOf } = await import('../src/game/bloodJobArt.js');
  const blood = { bd: { on: 1, lv: 10, tr: [[0, 0], [0, 0], [0, 0]] } };
  const { g, h } = world({ bag: blood, gender: 'f', ox: 1000 });
  assert.equal(hiddenOf(h), 'blood');
  assert.ok(skinSeen(h, SKIN_BY_ID.bl_angel, 'blood'));
  assert.ok(!skinSeen(world({ hj: wyvernHj }).h, SKIN_BY_ID.bl_angel, 'wyvern'), '다른 히든 직업에는 안 보인다');
  assert.equal(angelOn(h), false);
  assert.deepEqual(whyOxBuy(h, 'skin', 'bl_angel'), []);
  rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id: 'bl_angel' });
  assert.equal(h.bag.ox, 400);
  assert.equal(skinOf(h).id, 'bl_angel'); assert.ok(skinOf(h).set);
  assert.equal(angelOn(h), true);
  assert.equal(angelTintOf(h), 'gold');
  assert.equal(advArtPath(h, 'front'), '/assets/characters/rpg/skins/bl-angel-f/front.webp');
  const m = world({ bag: blood, gender: 'm' }).h;
  assert.deepEqual(whyOxBuy(m, 'skin', 'bl_angel'), ['여성 캐릭터만 입을 수 있습니다']);
  for (const f of ['sword', 'sword_g', 'au_spark', 'au_feather', 'au_sun', 'bj_burst', 'bj_burst_g'])
    assert.ok(fs.existsSync(`public/assets/game/rpg/effects/blood-job/px/angel/${f}.webp`), f);
  assert.ok(fs.existsSync('public/assets/game/rpg/effects/blood-gun/angel/bg_boom.webp'));
});

test('푸른 뇌신(12월 30일) — 웨폰마스터 전용 · 600 오닉스 · 남성만 · 입으면 연출이 푸른 번개', async () => {
  const { wmBoltOn, wmCallColor, boltColor } = await import('../src/game/weaponmasterArt.js');
  const { WM_PFX } = await import('../src/game/weaponmasterPxData.js');
  const hj = { active: 'weaponmaster', jobs: { weaponmaster: { own: ['wm_sword'], slots: ['wm_sword'], hand: 0, show: 1 } }, version: 1 };
  const { g, h } = world({ hj, ox: 1000 });
  assert.equal(hiddenOf(h), 'weaponmaster');
  assert.ok(!skinSeen(world({ hj: wyvernHj }).h, SKIN_BY_ID.wm_bolt, 'wyvern'), '다른 히든 직업에는 안 보인다');
  assert.equal(wmBoltOn(h), false);
  rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id: 'wm_bolt' });
  assert.equal(h.bag.ox, 400);
  assert.equal(wmBoltOn(h), true);
  assert.equal(wmBoltOn({ gender: 'm', skv: SKIN_BY_ID.wm_bolt.i + 1 }), true, '남의 화면 — 스냅샷 값으로도 켜진다');
  assert.equal(advArtPath(h, 'front'), '/assets/characters/rpg/skins/wm-bolt-m/front.webp');
  assert.equal(wmCallColor({ kind: 'call', who: 0, color: '#e0603a' }, g), '#7fd0ff');
  assert.equal(wmCallColor({ kind: 'call', who: 0, color: '#123456' }, g), null);
  assert.match(boltColor('rgba(156,34,48,0.5)'), /^rgba\(\d+,\d+,\d+,0\.5\)$/);
  assert.equal(boltColor('#06040c'), '#06040c');
  assert.deepEqual(whyOxBuy(world({ hj, gender: 'f' }).h, 'skin', 'wm_bolt'), ['남성 캐릭터만 입을 수 있습니다']);
  for (const n of Object.keys(WM_PFX)) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/weaponmaster/px/bolt/${n}.webp`), n);
  for (const v of ['front', 'back', 'side', 'turn', 'walk-front-3', 'walk-back-3', 'walk-side-3']) assert.ok(fs.existsSync(`public/assets/characters/rpg/skins/wm-bolt-m/${v}.webp`), v);
});
