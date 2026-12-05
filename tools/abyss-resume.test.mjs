// 서버가 다시 뜨거나 끊겨도 심연의 탑을 그 층부터 잇는다(12월 4일). 실행: node --test tools/abyss-resume.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, heroRecord, BACK, ABYSS_RESUME } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { ABYSS, SHARD } from '../src/game/abyssData.js';
import { LedgerCore } from '../server/src/ledger.js';
import { fakeD1 } from './fake-d1.mjs';

const NAME = '탑잇기';
function world(rec) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = 1;
  rpgSyncSeats(g, [{ id: 'p0', name: NAME, hero: { name: NAME, job: 'warrior', elem: 'flame', gender: 'm' } }]);
  rpgJoin(g, 0, rec || { name: NAME, rs: RESET.id, gift: GIFT.id, lv: 800, ts: 0, coins: 1e6, stats: {}, bag: { oc: 1, w: [], n: 1, m: {} } }, 'p0');
  return g;
}
const pick = (g) => g.heroes.forEach((h) => { if (h && h.ac && h.ac.o.length) rpgInput(g, { cls: h.pi, kind: 'abyss', dir: h.ac.ok ? { op: 'curse', i: -1 } : { op: 'card', i: 0 } }); });
const run = (g, t) => { for (let i = 0; i < Math.ceil(t / 0.05); i++) { pick(g); g.heroes.forEach((h) => { if (h) { h.inv = 1; h.numT = 1; } }); rpgStep(g, 0.05); } };   // 맞지 않게(대쉬 회피) — 이 시험은 이어 하기만 본다
const runOf = (g) => g.aruns[0];
const shards = (h) => (h.bag.m && h.bag.m[SHARD]) || 0;
function climb(g, floors) {
  const h = g.heroes[0];
  h.map = 'plaza'; h.x = ABYSS.gate.x; h.y = ABYSS.gate.y + 50;
  rpgInput(g, { cls: 0, kind: 'abyss', dir: { op: 'enter' } });
  run(g, 4);
  for (let i = 0; i < floors; i++) {
    const r = runOf(g);
    g.mobs.forEach((m) => { if (m.map === r.map) m.dead = true; });
    run(g, 0.1); run(g, ABYSS.gap + 4);
  }
  return h;
}

test('깬 층 · 카드 · 파편이 함께 남고, 다시 들어오면 다음 층부터 잇는다', () => {
  const g = world();
  const h = climb(g, 3);
  const r = runOf(g);
  assert.equal(r.phase, 'go'); assert.equal(r.f, 4, '4층 싸우는 중');
  const cards = { ...h.ac.c };
  assert.ok(Object.keys(cards).length >= 3);
  r.t = 37.2; h.hp = Math.round(h.max * 0.5);
  const rec = heroRecord(h, {}, null, g);
  assert.equal(rec.tw.f, 3); assert.equal(rec.tw.t, 38);
  r.t = 0; assert.equal(heroRecord(h, {}, null, g).tw.t, 1, '싸우던 층은 남은 시간이 0 이어도 1 — 이을 때 최소 시간을 받는다(12월 5일 리뷰)'); r.t = 37.2;
  const before = shards(h), coins = h.coins;
  // 서버가 새로 떴다 — 새 세계에 같은 기록으로 들어온다
  const g2 = world(rec);
  const h2 = g2.heroes[0];
  assert.match(h2.map, /^abyss-/); assert.equal(g2.aruns.length, 1);
  assert.deepEqual(h2.ac.c, cards, '카드 그대로');
  assert.equal(shards(h2), before, '파편은 기록 그대로 — 더 받지 않는다');
  assert.equal(h2.coins, coins, '입장료를 다시 받지 않는다');
  assert.ok(Math.abs(h2.hp / h2.max - 0.5) < 0.02, '체력 비율 그대로');
  g2.mobs.length = 0;
  run(g2, 4);
  assert.equal(runOf(g2).f, 4, '4층부터 다시'); assert.equal(runOf(g2).phase, 'go');
  assert.ok(runOf(g2).t <= 38, '남은 시간은 끊기기 전만큼');
  // 4층을 깨면 4층 보상만 한 번
  g2.mobs.forEach((m) => { if (m.map === runOf(g2).map) m.dead = true; });
  run(g2, 0.1);
  assert.ok(shards(h2) > before);
  assert.equal(h2.bag.aw.top >= 4, true);
});

test('곧 끝나던 층은 하한만큼만 · 쓰러졌거나 오래된 기록은 광장', () => {
  const g = world();
  const h = climb(g, 1);
  runOf(g).t = 1;
  const rec = heroRecord(h, {}, null, g);
  const g2 = world(rec); run(g2, 4);
  assert.ok(runOf(g2).t <= ABYSS_RESUME.minT + 0.01);
  h.down = 3;
  assert.equal(heroRecord(h, {}, null, g).tw, 0, '쓰러지면 남기지 않는다');
  h.down = 0;
  const old = heroRecord(h, {}, null, g); old.tw.sl -= BACK.recent + 1;
  assert.equal(world(old).heroes[0].map, 'plaza');
  runOf(g).phase = 'fail';
  assert.equal(heroRecord(h, {}, null, g).tw, 0, '도전이 끝난 칸은 남기지 않는다');
});

test('화면 저장 · 계정 만들기로는 tw 를 만들 수 없다', async () => {
  const L = new LedgerCore(fakeD1());
  const made = await L.call('rpg_create', { p_name: NAME, p_code: '13579', p_data: { name: NAME, lv: 1, tw: { f: 999, ac: [], sl: 1e12 } } });
  assert.ok(made.ok, JSON.stringify(made));
  const tok = made.token || made.tok;
  const c1 = await L.call('rpg_srv_load', { p_name: NAME, p_token: tok });
  assert.equal(c1.data.tw, 0);
  await L.call('rpg_save', { p_name: NAME, p_token: tok, p_data: { ...c1.data, tw: { f: 999, ac: [], sl: 1e12 } } });
  const c2 = await L.call('rpg_srv_load', { p_name: NAME, p_token: tok });
  assert.equal(c2.data.tw, 0);
});
