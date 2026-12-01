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
import { SKINS, SKIN_BY_ID, skinSeen, skinOwned, skinArtPath, skinExtraOf, skinExtraBits } from '../src/game/skinData.js';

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
  assert.deepEqual(SKINS.filter((s) => skinSeen(gm, s, 'gambler')).map((s) => s.id), ['gm_bunny', 'gm_dealer', 'night', 'banquet', 'masque']);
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
    if (s.kind) { assert.ok(fs.existsSync('public' + skinArtPath(s, {}, 'front')), s.id); continue; }   // 옷 밖 스킨은 옷장 그림 하나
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
test('와이번 나이트 옷장 스킨(12월 1일) — 무기 · 와이번 · 평타 연출은 옷과 따로 입고 벗는다 · 옷은 남성만', () => {
  const { g, h } = world({ hj: wyvernHj, ox: 5000 });
  assert.equal(hiddenOf(h), 'wyvern');
  for (const id of ['wy_crimson', 'wy_slash', 'wy_blade', 'wy_smoke']) {
    assert.deepEqual(whyOxBuy(h, 'skin', id), [], id);
    rpgShop(g, 0, { op: 'oxbuy', kind: 'skin', id });
  }
  assert.equal(h.bag.ox, 5000 - 360 - 240 - 300 - 400);
  assert.equal(skinOf(h).id, 'wy_crimson', '옷은 그대로');
  for (const k of ['fx', 'weapon', 'pet']) assert.ok(skinExtraOf(h, k, 'wyvern'), k);
  rpgShop(g, 0, { op: 'skwear', id: 'wy_blade', off: 1 });
  assert.equal(skinExtraOf(h, 'weapon', 'wyvern'), null, '무기만 벗는다');
  assert.ok(skinExtraOf(h, 'pet', 'wyvern') && skinOf(h));
  rpgShop(g, 0, { op: 'skwear', id: '' });
  assert.equal(skinOf(h), null); assert.ok(skinExtraOf(h, 'fx', 'wyvern'), '옷을 벗어도 연출은 남는다');
  // 다른 직업에는 그리지 않는다 · 저장 지킴은 가진 것만
  assert.equal(skinExtraOf(h, 'pet', 'gambler'), null);
  const out = protectOx({ bag: { ...structuredClone(h.bag), sk: 2 ** SKINS.length - 1, sx: 2 ** SKINS.length - 1 } }, { bag: h.bag });
  const own = ['wy_slash', 'wy_blade', 'wy_smoke'].reduce((a, id) => a + 2 ** SKIN_BY_ID[id].i, 0);
  assert.equal(out.bag.sx, own, '입는 것은 화면이 바꿔도 되지만 장부에 가진 것 안에서만');
  // 여성 와이번 나이트는 진홍 사무라이를 입지 못한다
  const f = world({ hj: wyvernHj, gender: 'f' }).h;
  assert.deepEqual(whyOxBuy(f, 'skin', 'wy_crimson'), ['남성 캐릭터만 입을 수 있습니다']);
});
