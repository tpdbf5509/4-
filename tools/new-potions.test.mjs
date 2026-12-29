import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { growMul } from '../src/game/jobGrow.js';
import { advRaidKill } from '../src/game/advance.js';
import { gamblerRaidKill } from '../src/game/gamblerJob.js';
import { trainXp } from '../src/game/bloodJob.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, rpgPack, rpgApply, physMul, magMul, critMul, DUEL } from '../src/game/rpg.js';
import { rpgShop, xpMul, speedMul, whyPotionBuy, whyPotionUse, boostOf } from '../src/game/shop.js';
import { RESET, GIFT, MAT_BY_ID } from '../src/game/itemData.js';
import { POTIONS } from '../src/game/shopData.js';
import { ALCH, RECIPES, RECIPE_BY_ID, HERBS, gatherN } from '../src/game/alchemyData.js';
import { reqPool } from '../src/game/alchemy.js';
import { POTION_ICONS, potionIconOf } from '../src/game/skillIconData.js';

// 12월 26일 새 약초 · 물약 · 제작 레벨 60. 실행: node --test tools/new-potions.test.mjs
const CRAFT = POTIONS.filter((p) => p.craft);
const bagAll = () => Object.fromEntries(CRAFT.map((p) => [p.id, 5]));
function world(n = 1, over = {}) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = true;
  const seats = Array.from({ length: n }, (_, i) => ({ id: `n${i}`, name: `새약${i}`, hero: { name: `새약${i}`, job: 'warrior', elem: 'flame', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 400, ts: 0, coins: 1e6, stats: { str: 100, hp: 200 },
    bag: { oc: 1, w: [], n: 1, pg: ['pc-2026-11-09'], p: { heal_l: 9, heal_s: 9, speed1: 9, hide1: 9, ...bagAll() }, al: { lv: i === 0 ? 60 : 59 } }, ...over }, s.id));
  return g;
}
const use = (g, id, pi = 0) => { rpgShop(g, pi, { op: 'puse', id }); return g.notes.filter((n) => n.who === pi).at(-1); };
const run = (g, t) => { for (let k = 0; k < Math.ceil(t / 0.05); k++) rpgStep(g, 0.05); };
const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)), `${m || ''} ${a} ≠ ${b}`);

test('새 물약 열넷 — 레시피 · 아이콘 · 재료가 모두 있고 상점에서 팔지 않는다', () => {
  assert.equal(CRAFT.length, 14);
  const g = world();
  CRAFT.forEach((p) => {
    const r = RECIPE_BY_ID[p.id];
    assert.ok(r && r.lv <= ALCH.maxLv, p.id);
    Object.keys(r.mats).forEach((m) => assert.ok(MAT_BY_ID[m].price || HERBS.some((n) => n.kind === m), `${p.id} ${m}`));
    assert.ok(POTION_ICONS[potionIconOf(p.id)] >= 5, `${p.id} 아이콘`);
    assert.match(whyPotionBuy(g.heroes[0], p.id).join(), /제작으로만/);
  });
  assert.ok(reqPool(60).length >= 3 && reqPool(60).every((r) => !r.noReq), '의뢰에는 어려운 물약이 나오지 않는다');
  assert.ok(RECIPES.some((r) => r.lv > 50));
});

test('채집 번호 — 예전 자리 148개는 그대로이고 새 자리는 서로 200px 넘게 떨어져 뒤에 붙는다', () => {
  assert.deepEqual([HERBS[0].map, HERBS[0].kind, HERBS[147].kind], ['field', 'herb', 'shadow_grass']);
  HERBS.slice(148).forEach((n) => HERBS.forEach((o) => { if (o !== n && o.map === n.map) assert.ok(Math.hypot(o.x - n.x, o.y - n.y) > 200, `${n.map} ${n.kind}`); }));
});

test('주 공격력 · 이동 속도 · 치명타 피해 · 최대 체력 · 경험치가 오르고 시간이 끝나면 되돌아온다', () => {
  const g = world(), h = g.heroes[0], atk = physMul(h), mag = magMul(h), crit = critMul(h), max = h.max;
  h.hp = h.max;
  const rnd = Math.random; Math.random = () => 0.99;   // 대성공 없이
  try { ['atk2', 'speed3', 'cdmg3', 'hpmax2', 'xp15'].forEach((id) => assert.equal(use(g, id).ok, true, id)); } finally { Math.random = rnd; }
  near(physMul(h), atk * 1.15); near(magMul(h), mag * 1.15); near(critMul(h), crit + 0.6); near(speedMul(h), 1.8); assert.equal(xpMul(h), 1.5);
  assert.ok(Math.abs(h.max - max * 1.3) <= 1); assert.equal(h.hp, h.max, '가득 찬 체력은 늘어난 만큼도 찬다');
  assert.match(use(g, 'xp20').msg, /이미 경험치 물약/);
  // 센 효과가 남아 있으면 약한 물약으로 시간을 늘리지 못한다
  assert.match(use(g, 'cdmg1').msg, /더 강한 효과/); assert.match(use(g, 'hpmax1').msg, /더 강한 효과/); assert.match(use(g, 'speed1').msg, /더 강한 효과/);
  // 손님 화면에도 간다
  const c = makeWorld(); c.mySeat = 0; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  assert.equal(boostOf(c.heroes[0], 'atk'), 0.15); assert.equal(c.heroes[0].bf.cdmg.a, 60);
  Object.values(h.bf).forEach((b) => { b.t = 0.01; });
  run(g, 0.2);
  assert.equal(h.max, max); assert.ok(h.hp <= max);
  assert.deepEqual([boostOf(h, 'atk'), speedMul(h), xpMul(h)], [0, 1, 1]);
});

test('스킬 쿨 물약 — 도는 대기도 새 대기도 25% 짧아진다. 대쉬는 그대로이고 다시 마셔도 더 줄지 않는다', () => {
  const g = world(), h = g.heroes[0];
  h.map = 'plaza'; run(g, 0.1);
  h.scd = { burst: 20 }; h.sk = 20; h.dashCd = 20;
  run(g, 0.05); near(h.scd.burst, 19.95);
  use(g, 'cdr2'); near(h.scd.burst, 19.95 * 0.75); near(h.sk, 19.95 * 0.75);
  use(g, 'cdr2'); near(h.scd.burst, 19.95 * 0.75, '재음용');
  run(g, 3); near(h.scd.burst, 19.95 * 0.75 - 3); near(h.dashCd, 20 - 3.05);
  h.sk = 40; run(g, 0.05); near(h.sk, 30 - 0.05); run(g, 1); near(h.sk, 30 - 1.05, '한 번만 줄인다');
});

test('직업의 물약 — 10분 동안 직업 레벨 · 연마 · 전직 숙련도가 2배로 오른다. 마신 순간에는 오르지 않는다', () => {
  const g = world(), h = g.heroes[0], fake = { fx() {}, sys() {}, near: () => [], train: () => false, bigMap: () => false };
  assert.match(use(g, 'jobup').msg, /전직한 뒤/); assert.equal(h.bag.p.jobup, 5);
  // 1차 전직 — 숙련도
  h.advClass = 'knight'; h.advM = 290;
  const raid = () => { const was = h.advM; h.as = null; advRaidKill(fake, g, { map: h.map, hitBy: [0] }); return h.advM - was; };
  const one = raid(); assert.ok(one > 0);
  h.advM = 290; assert.equal(use(g, 'jobup').ok, true); assert.equal(h.advM, 290); assert.equal(h.bag.p.jobup, 4);
  assert.equal(raid(), one * 2);
  assert.match(use(g, 'jobup').msg, /이미 직업의 물약/); assert.equal(h.bag.p.jobup, 4);
  h.advM = 4499; raid(); assert.equal(h.advM, 4500, '최고를 넘지 않는다');
  h.bf = {}; assert.match(use(g, 'jobup').msg, /이미 최고/);
  // 히든 직업 — 직업 경험치 · 1분 한도는 물약 앞 양으로 센다
  h.advClass = ''; h.advM = 0;
  const J = { lv: 100, xp: 0, tr: [[0, 5], [49, 5], [50, 0]] };
  h.bag.hj = { active: 'gambler', jobs: { gambler: J }, version: 1 };
  gamblerRaidKill(fake, g, h); const xp = J.xp; assert.ok(xp > 0);
  J.xp = 0; assert.equal(use(g, 'jobup').ok, true); assert.deepEqual([J.lv, J.xp, J.tr[0]], [100, 0, [0, 5]]);
  gamblerRaidKill(fake, g, h); assert.equal(J.xp, xp * 2);
  // 손님 화면 · 재접속에도 남고 룬 던전에서는 쉰다
  const c = makeWorld(); c.mySeat = 0; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  assert.equal(growMul(c.heroes[0]), 2); assert.equal(c.heroes[0].bf.job.t, 600);
  assert.equal(growMul({ ...h, map: 'rn_shatter-0' }), 1);
  h.bf.job.t = 0.01; run(g, 0.1); assert.equal(growMul(h), 1);
  h.bag.hj.trial = 1; assert.match(use(g, 'jobup').msg, /시험 중/); delete h.bag.hj.trial;
  J.lv = 200; J.tr = [[50, 0], [50, 0], [50, 0]]; assert.match(use(g, 'jobup').msg, /모두 최고/);
  // BLOOD-001 연마
  const bd = { on: 1, lv: 50, xp: 0, b: 0, tr: [[10, 0], [10, 0], [10, 0]] }, bh = { bag: { bd, v: 0 }, bf: {}, map: 'field', pi: 0 };
  trainXp(fake, g, bh, 0, 10); assert.equal(bd.tr[0][1], 10);
  bh.bf.job = { t: 5, a: 2 }; trainXp(fake, g, bh, 0, 10); assert.equal(bd.tr[0][1], 30);
});

test('직업의 물약 — 직업 레벨 · 연마가 있는 모든 직업에 듣는다', () => {
  const dir = new URL('../src/game/', import.meta.url);
  const jobs = readdirSync(dir).filter((f) => /Job\.js$/.test(f)).map((f) => [f, readFileSync(new URL(f, dir), 'utf8')]).filter(([, s]) => s.includes('function jobXp('));
  assert.equal(jobs.length, 12);
  jobs.forEach(([f, s]) => { assert.match(s, /\.xp \+= n \* growMul\(h\)/, f); assert.match(s, /q\[1\] \+= .+ \* growMul\(h\)/, f); });
});

test('룬 던전 — 전용 체력 물약만 마시고 20초를 기다린다. 밖에서는 못 마신다', () => {
  const g = world(), h = g.heroes[0];
  h.hp = 1; assert.match(use(g, 'heal_rune').msg, /룬 던전에서만/);
  use(g, 'hpmax2');
  h.map = 'rn_shatter-0'; h.hp = 1;
  assert.match(use(g, 'heal_l').msg, /전용 체력의 물약만/);
  const rnd = Math.random; Math.random = () => 0.99;
  try { assert.equal(use(g, 'heal_rune').ok, true); } finally { Math.random = rnd; }
  near(h.hp, 1 + h.max * 0.5);
  h.hp = 1; assert.match(use(g, 'heal_rune').msg, /20초 뒤/);
  assert.equal(h.bag.p.heal_rune, 4);
});

test('결투 — 제작 60은 회복 물약 7개와 원하는 물약 하나, 59는 5개뿐', () => {
  const g = world(2), [a, b] = g.heroes;
  a.auto = 0; b.auto = 0;
  assert.ok(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert.ok(rpgDuel(g, 1, { op: 'accept' }));
  assert.deepEqual([a.duelPotions, a.duelPick, b.duelPotions, b.duelPick], [7, 1, 5, 0]);
  assert.match(use(g, 'atk2').msg, /결투 시작 후/);
  run(g, DUEL.ready + 0.1);
  assert.equal(a.dph, 2);
  ['hide1', 'xp15', 'jobup', 'heal_rune'].forEach((id) => assert.match(whyPotionUse(a, id).join(), /결투장에서는/, id));
  assert.match(use(g, 'atk2', 1).msg, /제작 레벨 60/);
  const c = makeWorld(); c.mySeat = 0; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  assert.equal(c.heroes[0].duelPick, 1);
  assert.equal(use(g, 'atk2').ok, true); assert.deepEqual([a.bag.p.atk2, a.duelPick, a.duelPotions], [4, 0, 7]);
  assert.match(use(g, 'speed3').msg, /결투마다 1개/); assert.equal(a.bag.p.speed3, 5);
  a.hp = 1; assert.equal(use(g, 'heal_s').ok, true);
  assert.deepEqual([a.duelPotions, a.bag.p.heal_s], [6, 9], '결투용은 가방에서 빼지 않는다');
});

test('약초 조합 — 새 물약은 서로 다른 약초 2~5개를 하나씩만 쓰고 조합이 겹치지 않는다', () => {
  const seen = new Set();
  CRAFT.forEach((p) => {
    const m = Object.entries(RECIPE_BY_ID[p.id].mats);
    assert.ok(m.length >= 2 && m.length <= 5, p.id);
    m.forEach(([id, n]) => assert.ok(n === 1 && MAT_BY_ID[id].alch && !MAT_BY_ID[id].price, `${p.id} ${id}`));
    const key = m.map(([id]) => id).sort().join();
    assert.ok(!seen.has(key), `${p.id} 조합이 겹친다`); seen.add(key);
  });
  assert.deepEqual([gatherN('old_ginseng'), gatherN('herb')], [[1, 1], [1, 3]], '귀한 약초는 한 번에 1개');
  assert.deepEqual([HERBS[148].kind, HERBS[235].kind, HERBS[236].kind], ['pig_mushroom', 'dawn_lotus', 'bear_fern'], '앞선 채집 번호는 그대로');
});
