/* 히든 직업 Weapon Master 008(12월 6일 — 격자 연습장에만) — 슬롯 · 대기 공유 · 날아간 무기 · 계승 무기 세 기술 판정 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { RPG, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { WEAPONMASTER, WM_WEAPONS, WM_SEVER, WM_BRAND, WM_TRINITY, WM_START, WM_BASIC } from '../src/game/weaponmasterData.js';
import { unlockWeaponmaster, weaponmasterOn, weaponmasterView, WM_ALL, cleanWmJob } from '../src/game/weaponmasterJob.js';
import { WM_PFX } from '../src/game/weaponmasterPxData.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockWeaponmaster(h, { own: WM_ALL, slots: WM_START }); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  run(g, h.cd + 0.05);                                // 들어올 때의 평타 대기를 넘긴다
  return g;
};
const hid = (g, dir, pt) => { const h = g.heroes[0]; if (pt) h.inputPt = pt; rpgInput(g, { cls: 0, kind: 'hidden', dir, pt }); };
const ahead = (g, ...cols) => { const h = g.heroes[0]; sandboxDummies(g, h.map, cols.map((d) => [h.x + d, h.y])); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map); };

test('연습장에서만 켜진다 · 히든 계열 · 무기 16종', () => {
  const g = world(), h = g.heroes[0];
  assert.equal(WEAPONMASTER.live, false);
  assert.ok(weaponmasterOn(h)); assert.equal(hiddenOf(h), 'weaponmaster');
  assert.equal(hiddenRange('weaponmaster'), WM_BASIC.bow.range);
  h.map = 'plaza'; assert.ok(!weaponmasterOn(h)); h.map = SANDBOX.id;
  assert.equal(WM_WEAPONS.length, 16);
  for (const w of WM_WEAPONS) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/weaponmaster/weapons/${w.id}.webp`), w.id);
  for (const k of Object.keys(WM_PFX)) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/weaponmaster/px/${k}.webp`), k);
});

test('슬롯 정리 — 8개 상한 · 겹침 · 모르는 무기를 버린다', () => {
  const j = cleanWmJob({ own: [...WM_ALL, 'nope'], slots: [...WM_ALL, 'wm_sword', 'nope'], hand: 99 });
  assert.equal(j.slots.length, 8); assert.equal(j.hand, 7); assert.ok(!j.own.includes('nope'));
  const g = world(), h = g.heroes[0];
  hid(g, { op: 'slots', list: ['wm_bow', 'aw_frost', 'wm_sword'] });
  assert.deepEqual(weaponmasterView(h).slots, ['wm_bow', 'aw_frost', 'wm_sword']);
  assert.equal(weaponmasterView(h).hand, 2);          // 손에 들던 천단검을 그대로 든다
});

test('같은 무기는 손 · 슬롯 대기를 함께 쓰고, 다른 무기는 따로 돈다', () => {
  const g = world(), h = g.heroes[0];
  hid(g, { op: 'use', s: 1 }, [h.x + 400, h.y]);     // 1번이 아니라 2번 슬롯(활) 명령
  run(g, 0.1);
  let v = weaponmasterView(h);
  assert.ok(v.cd.wm_bow > 13); assert.equal(v.cd.wm_sword, 0); assert.ok(v.away[1]);
  hid(g, { op: 'hand', s: 1 });                       // 날아간 활은 돌아온 뒤에 든다
  assert.equal(weaponmasterView(h).hand, 0); assert.equal(weaponmasterView(h).next, 1);
  run(g, WEAPONMASTER.out + WM_BRAND.prep + 0.25 + WEAPONMASTER.back + 0.1);
  v = weaponmasterView(h);
  assert.equal(v.hand, 1); assert.ok(!v.away[1]); assert.ok(v.cd.wm_bow > 0);
  hid(g, { op: 'use', s: 1 }); run(g, 0.05);          // 손에 든 활 — 같은 대기라 나가지 않는다
  assert.equal(g.heroes[0].wm.acts.filter((q) => q.k === 'brand').length, 0);
});

test('전투 중에는 슬롯을 바꿀 수 없다 — 허수아비는 전투로 치지 않는다', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 120);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.3); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(!weaponmasterView(h).fight);
  sandboxMobs(g, h.map, [[h.x + 100, h.y + 30, 'wolf']]);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.3); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(weaponmasterView(h).fight);
  hid(g, { op: 'slots', list: ['wm_staff'] });
  assert.deepEqual(weaponmasterView(h).slots, WM_START);
});

test('일섬·천단 — 손: 450 돌진 · 7타 · 슬롯: 캐릭터는 그대로', () => {
  let g = world(), h = g.heroes[0];
  const x0 = h.x, ds = ahead(g, 150, 300, 600);
  hid(g, { op: 'use', s: 0 }, [h.x + 900, h.y]);
  run(g, 1.2);
  assert.ok(Math.abs(h.x - (x0 + WM_SEVER.len)) < 2);
  assert.equal(trainView(g, h).hits, 2 * (1 + WM_SEVER.follow.length));   // 길 위 둘, 600 은 밖
  void ds;
  g = world(); h = g.heroes[0];
  hid(g, { op: 'slots', list: ['wm_sword', 'wm_bow'] }); hid(g, { op: 'hand', s: 1 });   // 활을 들고 검(1번)에 명령
  const x1 = h.x; ahead(g, 200);
  hid(g, { op: 'use', s: 0 }, [h.x + 900, h.y]);
  run(g, 1.2);
  assert.equal(h.x, x1); assert.equal(trainView(g, h).hits, 1 + WM_SEVER.follow.length);
});

test('천궁의 낙인 — 관통 8명에게 낙인, 낙인마다 5발', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, ...Array.from({ length: 10 }, (_, i) => 100 + i * 80));
  hid(g, { op: 'use', s: 1 }, [h.x + 1200, h.y]);
  run(g, 2.5);
  assert.equal(trainView(g, h).hits, 10 + WM_BRAND.max * WM_BRAND.rain);
});

test('트리니티 캐논 — 0.8초 뒤 2초 동안 10회 관통', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 300, 900);
  hid(g, { op: 'use', s: 2 }, [h.x + 1200, h.y]);
  run(g, WM_TRINITY.prep - 0.05);
  assert.equal(trainView(g, h).hits, 0);
  run(g, 3);
  assert.equal(trainView(g, h).hits, 2 * WM_TRINITY.n);
});

test('평타는 손에 든 무기를 따른다 — 활은 멀리, 검은 가까이', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 400);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.6); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.equal(trainView(g, h).hits, 0);              // 검 175 — 400 은 닿지 않는다
  hid(g, { op: 'hand', s: 1 });
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.95); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(trainView(g, h).hits >= 1);
  void sandboxMobs; void RPG;
});
