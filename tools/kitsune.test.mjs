/* 히든 직업 Kitsune 009(12월 7일 — 격자 연습장에만) — 지침서 11장 필수 시험 가운데 판정 규칙 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { KITSUNE, KS_SLOTS, KS_FOX, ksTier, ksCost, KS_MARK, KS_SHADOW, KS_CROSS, KS_FINISH, KS_RANGE } from '../src/game/kitsuneData.js';
import { unlockKitsune, kitsuneOn, kitsuneView } from '../src/game/kitsuneJob.js';
import { KS_PFX } from '../src/game/kitsunePxData.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

const world = (opt = { lv: 200, tr: [[50, 0], [50, 0], [50, 0]] }) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockKitsune(h, opt); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; h.inputPt = pt || null; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
const dummyAt = (g, dx, dy = 0) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y + dy * RPG.squash]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const GAIN = 1.25;   // 천호 연마 50 — 요력 획득 +25%
const fox = (g, n) => { g.heroes[0].ks.fox = n; };

test('연습장에서만 켜진다 · 히든 계열 · 사거리 160 · 키', () => {
  assert.equal(KITSUNE.live, false);
  const g = world(), h = g.heroes[0];
  assert.ok(kitsuneOn(h)); assert.equal(hiddenOf(h), 'kitsune'); assert.equal(hiddenRange('kitsune'), 160); assert.equal(KS_RANGE, 160);
  h.map = 'plaza'; assert.ok(!kitsuneOn(h));
  assert.deepEqual(KS_SLOTS.map((q) => q.act), ['use1', 'use2', 'bSmash', 'bSword', 'use5', 'adv', 'skill', 'bWave', 'bHook', 'bShot']);
});

test('요력 단계 경계와 레벨별 소모', () => {
  const t = (f) => ksTier(f).tails;
  assert.deepEqual([0, 24, 25, 49, 50, 74, 75, 99, 100].map(t), [1, 1, 3, 3, 5, 5, 7, 7, 9]);
  assert.equal(ksTier(100).atk, ksTier(75).atk);
  assert.equal(ksCost(20, 24), 20); assert.equal(ksCost(20, 25), 19); assert.equal(ksCost(20, 199), 15); assert.equal(ksCost(20, 200), 14);
  assert.equal(ksCost(5, 200), 4); assert.equal(ksCost(1, 200), 1);
  assert.equal(ksCost(100, 200, 'awaken'), 100);
  const g = world(); assert.equal(kitsuneView(g.heroes[0]).fox, KS_FOX.start);
});

test('귀화참 — 요인 2 · 요력은 시전당 5 · 5중첩 상한 · 8초 만료', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x + 120, h.y], [h.x + 200, h.y]]);   // 한 번에 세운다(다시 부르면 앞 허수아비를 걷는다)
  const [a, b] = g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map);
  cast(g, 'crescent', [h.x + 300, h.y]); run(g, 0.7);
  assert.equal(a.ksm[0].n, 2); assert.equal(b.ksm[0].n, 2);
  assert.equal(Math.round(h.ks.fox), Math.round(5 * GAIN));   // 두 대상을 맞혀도 한 번(천호 연마 50 — +25%)
  for (let i = 0; i < 3; i++) { h.ks.cd.crescent = 0; cast(g, 'crescent', [h.x + 300, h.y]); run(g, 0.6); }
  assert.equal(a.ksm[0].n, KS_MARK.max);
  run(g, KS_MARK.life + 0.5);
  assert.ok(!a.ksm[0] || a.ksm[0].n === 0);
});

test('요인파멸 — 5중첩 완전 폭발은 요력 +10 · 6초 안에는 쌓인 채로 둔다', () => {
  const g = world(), h = g.heroes[0], a = dummyAt(g, 150);
  fox(g, 50);
  a.ksm = { 0: { n: 5, t: 8, cd: 0 } }; h.ks.marked.add(a);
  cast(g, 'detonate', [a.x, a.y]); run(g, 0.6);
  assert.equal(a.ksm[0].n, 0); assert.ok(a.ksm[0].cd > 5);
  assert.equal(Math.round(h.ks.fox), Math.round(50 - ksCost(20, 200) + 10 * GAIN));
  a.ksm[0].n = 5; h.ks.cd.detonate = 0;
  cast(g, 'detonate', [a.x, a.y]); run(g, 0.6);
  assert.equal(a.ksm[0].n, 5);                             // 대기 중 — 기본 피해만
});

test('무영살 8연격 · 현신 12연격 · 반월쌍참 교차는 세 번', () => {
  const g = world(), h = g.heroes[0], a = dummyAt(g, 150);
  fox(g, 100);
  const h0 = trainView(g, h).hits;
  cast(g, 'shadow', [a.x, a.y]); run(g, KS_SHADOW.end + 0.2);
  assert.equal(trainView(g, h).hits - h0, 8);
  const c0 = trainView(g, h).hits;
  cast(g, 'cross', [a.x, a.y]); run(g, KS_CROSS.end + 0.1);
  assert.equal(trainView(g, h).hits - c0, 3);              // 250 + 250 + 둘 다 맞은 150
  // 현신
  fox(g, 100); h.ks.cd.shadow = 0;
  cast(g, 'awaken'); run(g, 1.4);
  assert.ok(h.ks.aw > 0); assert.equal(kitsuneView(h).tails, 9);
  const s0 = trainView(g, h).hits;
  cast(g, 'shadow', [a.x, a.y]); run(g, 1.8);
  assert.equal(trainView(g, h).hits - s0, 12);
  assert.ok(h.ks.cd.shadow < KS_SHADOW.cd * 0.71);          // 새 대기 ×0.7
});

test('구영연살 — 꼬리 수를 지불 전에 센다', () => {
  const g = world(), h = g.heroes[0]; dummyAt(g, 150);
  fox(g, 55);                                              // 꼬리 5 → 지불 뒤 단계가 내려가도 5번
  const h0 = trainView(g, h).hits;
  cast(g, 'nine'); run(g, 1.6);
  assert.equal(trainView(g, h).hits - h0, 5);
});

test('호령보 회피 — 막은 첫 공격만 요력 +15 · 2초 안 월하순살은 요력 0', () => {
  const g = world(), h = g.heroes[0]; dummyAt(g, 260);
  fox(g, 10);
  cast(g, 'dash', [h.x + 300, h.y]);
  rpgSandboxHit(g, 0, 0.1); rpgSandboxHit(g, 0, 0.1);
  assert.equal(Math.round(h.ks.fox), Math.round(10 - ksCost(5, 200) + 15 * GAIN));
  assert.ok(h.ks.chain > 0);
  run(g, 0.4);
  const f0 = h.ks.fox;
  cast(g, 'ambush', [h.x + 80, h.y]); run(g, 0.05);
  assert.equal(h.ks.fox, f0);                              // 연계 — 비용 없음
  assert.equal(h.ks.chain, 0);
});

test('구미현신 — 레벨 100 · 요력 100 · 천호멸살은 남은 2초 이상 · 끝나면 요력 0', () => {
  const g99 = world({ lv: 99 }); fox(g99, 100); cast(g99, 'awaken'); run(g99, 0.1);
  assert.equal(g99.heroes[0].ks.awCast, 0);
  const g = world(), h = g.heroes[0], a = dummyAt(g, 150);
  fox(g, 99); cast(g, 'awaken'); run(g, 0.1); assert.equal(h.ks.awCast, 0);
  fox(g, 100); cast(g, 'awaken'); run(g, 1.4);
  assert.ok(h.ks.aw > 19);
  cast(g, 'awaken', [a.x, a.y]); run(g, 0.05);             // 다시 누르면 천호멸살
  assert.ok(h.ks.fin); assert.equal(h.ks.aw, 0);
  const t0 = trainView(g, h).hits;
  run(g, KS_FINISH.end + 0.1);
  assert.equal(trainView(g, h).hits - t0, KS_FINISH.n + 1); // 9연격 + 마지막 폭발
  assert.equal(h.ks.fox, 0); assert.ok(h.ks.low > 0);
  assert.ok(h.ks.cd.awaken > 60);                          // 최초 F 의 80초를 함께 쓴다
});

test('pixelfx 시트가 있다', () => {
  for (const k of Object.keys(KS_PFX)) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/kitsune/px/${k}.webp`), k);
  const man = JSON.parse(fs.readFileSync('design/effects/pixelfx/kitsune/manifest.json', 'utf8'));
  for (const [k, v] of Object.entries(man)) for (const [q, w] of Object.entries(v)) assert.equal(KS_PFX[k]?.[q], w, `${k}.${q}`);
});
