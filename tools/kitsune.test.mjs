/* 히든 직업 Kitsune 009(12월 7일 — 격자 연습장에만) — 명세서 v2.0 스킬 구조 · 타격 수 · 반격 · 귀환 · 현신 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { KITSUNE, KS_SLOTS, KS_FOX, ksTier, ksCost, KS_MARK, KS_RANGE, KS_SPIN, KS_GATE, KS_ULT, KS_JAW, KS_AWAKEN, KS_THREAD, KS_DROP } from '../src/game/kitsuneData.js';
import { unlockKitsune, kitsuneOn, kitsuneView, kitsuneSpd, packKs, applyKs } from '../src/game/kitsuneJob.js';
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

const hits = (g) => trainView(g, g.heroes[0]).hits;
const count = (g, fn, sec) => { const h0 = hits(g); fn(); run(g, sec); return hits(g) - h0; };
const awaken = (g) => { fox(g, 100); g.heroes[0].ks.cd.awaken = 0; cast(g, 'awaken'); run(g, KS_AWAKEN.cast + 0.1); };

test('실제 게임에서 켜진다(12월 15일) · 히든 계열 · 사거리 160 · 키(명세서 v2.0 표)', () => {
  assert.equal(KITSUNE.live, true);
  const g = world(), h = g.heroes[0];
  assert.ok(kitsuneOn(h)); assert.equal(hiddenOf(h), 'kitsune'); assert.equal(hiddenRange('kitsune'), 160); assert.equal(KS_RANGE, 160);
  h.map = 'plaza'; h.kst = 0; assert.ok(kitsuneOn(h), '실제 게임 광장에서도 켜진다(12월 15일)');
  const v = {}; applyKs(v, JSON.parse(JSON.stringify(packKs(h)))); assert.equal(kitsuneView(v).lv, kitsuneView(h).lv, '스냅샷 줄 74 로 손님 화면이 같은 값을 본다');
  assert.equal(kitsuneView(v).fox, Math.round(kitsuneView(h).fox));
  assert.deepEqual(KS_SLOTS.map((q) => q.s), ['crescent', 'thread', 'drop', 'spin', 'counter', 'moon', 'awaken', 'jaw', 'gate', 'ult']);
  assert.deepEqual(KS_SLOTS.map((q) => q.act), ['use1', 'use2', 'bSmash', 'bSword', 'use5', 'skill', 'adv', 'bWave', 'bHook', 'bShot']);
});

test('요력 단계 경계와 레벨별 소모', () => {
  const t = (f) => ksTier(f).tails;
  assert.deepEqual([0, 24, 25, 49, 50, 74, 75, 99, 100].map(t), [1, 1, 3, 3, 5, 5, 7, 7, 9]);
  assert.equal(ksCost(20, 24), 20); assert.equal(ksCost(20, 25), 19); assert.equal(ksCost(20, 200), 14);
  assert.equal(ksCost(100, 200, 'awaken'), 100);
  const g = world(); assert.equal(kitsuneView(g.heroes[0]).fox, KS_FOX.start);
});

test('귀화참 — 한 번에 세 갈래(현신 다섯), 바로 앞 허수아비는 모두 맞고 먼 정면은 가운데만', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x + 40, h.y], [h.x + 380, h.y]]);
  const [near, far] = g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map);
  assert.equal(count(g, () => cast(g, 'crescent', [h.x + 300, h.y]), 0.9), 3 + 1);
  assert.equal(near.ksm[0].n, 1); assert.equal(far.ksm[0].n, 1);   // 시전당 대상마다 요인 1
  assert.equal(Math.round(h.ks.fox), Math.round(5 * GAIN));        // 요력은 시전당 5
  awaken(g); near.ksm = null; far.ksm = null;
  h.ks.cd.crescent = 0;
  assert.equal(count(g, () => cast(g, 'crescent', [h.x + 300, h.y]), 0.9), 5 + 1);
});

test('청사절명 — 0.90초 한 번 절단(현신은 1.12초 한 번 더) · 중심이 더 아프다', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x + 300, h.y], [h.x + 300 + 200, h.y]]);
  fox(g, 50);
  const t0 = trainView(g, h).tot;
  assert.equal(count(g, () => cast(g, 'thread', [h.x + 300, h.y]), KS_THREAD.end + 0.1), 2);
  assert.ok(trainView(g, h).tot > t0);
  awaken(g);
  assert.equal(count(g, () => { h.ks.cd.thread = 0; cast(g, 'thread', [h.x + 300, h.y]); }, KS_THREAD.aw.end + 0.1), 4);
});

test('낙월참 — 지정점에 내려서고 착지 + 균열(대상당 한 번)', () => {
  const g = world(), h = g.heroes[0], x0 = h.x;
  sandboxDummies(g, h.map, [[h.x + 300, h.y], [h.x + 300 + 200, h.y]]);
  fox(g, 50);
  const n = count(g, () => cast(g, 'drop', [h.x + 300, h.y]), KS_DROP.end + 0.1);
  assert.ok(Math.abs(h.x - (x0 + 300)) < 6);
  assert.equal(n, 3);                                      // 착지(반경 180 안 한 대) + 균열 두 대(대상당 한 번)
});

test('회천귀무 — 8회 + 마무리(현신 12회 + 마무리), 걸을 수 있다', () => {
  const g = world(), h = g.heroes[0]; dummyAt(g, 80);
  fox(g, 50);
  assert.equal(count(g, () => cast(g, 'spin'), KS_SPIN.dur + 0.1), 9);
  cast(g, 'spin'); assert.ok(kitsuneSpd(h) > 0);
  run(g, 2.1);
  awaken(g); h.ks.cd.spin = 0;
  assert.equal(count(g, () => cast(g, 'spin'), KS_SPIN.dur + 0.1), 13);
});

test('반명살 — 안 맞으면 정면 참격, 맞으면 첫 피해 한 번만 막고 반격(요력 +15)', () => {
  const g = world(), h = g.heroes[0]; dummyAt(g, 100);
  fox(g, 50);
  assert.equal(count(g, () => cast(g, 'counter', [h.x + 200, h.y]), 1.0), 1);
  h.ks.cd.counter = 0; fox(g, 50);
  const hp = h.hp;
  cast(g, 'counter', [h.x + 200, h.y]); run(g, 0.1);
  const f0 = h.ks.fox;
  rpgSandboxHit(g, 0, 0.1); rpgSandboxHit(g, 0, 0.1);
  assert.ok(h.hp < hp && h.hp >= hp - h.max * 0.11);       // 둘째 타격은 막지 않는다
  run(g, 0.5);
  assert.equal(Math.round(h.ks.fox - f0), Math.round(15 * GAIN));
});

test('쌍월귀환 — 앞으로 베고 3초 안에 다시 누르면 출발점으로 · 3초 지나면 돌아오지 않는다', () => {
  const g = world(), h = g.heroes[0], x0 = h.x; dummyAt(g, 200);
  fox(g, 50);
  assert.equal(count(g, () => cast(g, 'moon', [h.x + 600, h.y]), 0.4), 1);
  assert.ok(h.x > x0 + 400);
  assert.equal(count(g, () => cast(g, 'moon'), 0.4), 1);
  assert.ok(Math.abs(h.x - x0) < 4);
  h.ks.cd.moon = 0; cast(g, 'moon', [h.x + 600, h.y]); run(g, 3.2);
  const x1 = h.x; cast(g, 'moon'); run(g, 0.4);
  assert.ok(h.ks.cd.moon > 0 && Math.abs(h.x - x1) < 4);   // 대기 중이라 새로 쓰지도 않는다
});

test('구미현신 — 레벨 100 · 요력 100 · 천호 50 이면 35초 · 이동 2배 · 끝나면 요력 0', () => {
  const g99 = world({ lv: 99 }); fox(g99, 100); cast(g99, 'awaken'); run(g99, 0.1);
  assert.equal(g99.heroes[0].ks.awCast, 0);
  const g = world(), h = g.heroes[0];
  fox(g, 99); cast(g, 'awaken'); run(g, 0.1); assert.equal(h.ks.awCast, 0);
  awaken(g);
  assert.ok(Math.abs(h.ks.aw - 35) < 0.2); assert.equal(kitsuneView(h).tails, 9);
  assert.equal(kitsuneSpd(h), 2);
  fox(g, 0); run(g, 0.1); assert.equal(h.ks.fox, 100);     // 현신 중 100 고정
  run(g, 36);
  assert.equal(h.ks.aw, 0); assert.equal(h.ks.fox, 0);
});

test('천호아 1회 물기 + 폭발 · 구문개방 순차 9파동', () => {
  const g = world(), h = g.heroes[0]; dummyAt(g, 300);
  fox(g, 100);
  assert.equal(count(g, () => cast(g, 'jaw', [h.x + 300, h.y]), KS_JAW.end + 0.1), 2);
  assert.equal(count(g, () => cast(g, 'gate', [h.x + 600, h.y]), KS_GATE.end + 0.1), 9);
});

test('청월종언 6번 분출 + 대폭발 · 현신 천호아 3회 물기 + 폭발 · 현신 구문개방 9파동', () => {
  const g = world(), h = g.heroes[0], a = dummyAt(g, 200);
  fox(g, 100);
  assert.equal(count(g, () => cast(g, 'ult'), KS_ULT.end + 0.1), 7);
  a.ksm = null; awaken(g);
  assert.equal(count(g, () => cast(g, 'jaw', [a.x, a.y]), KS_JAW.aw.end + 0.1), 4);
  a.ksm = null;
  assert.equal(count(g, () => cast(g, 'gate', [h.x + 600, h.y]), KS_GATE.aw.end + 0.1), 9);
});

test('청월종언 중에는 뜨지 않고 걷는다 · 다른 기술은 막히고 범위는 시전한 자리', () => {
  const g = world(), h = g.heroes[0], a = dummyAt(g, 200);
  fox(g, 100);
  const n = count(g, () => {
    cast(g, 'ult'); run(g, 1.5);
    assert.ok(kitsuneSpd(h) >= 1); assert.equal(h.ks.air, 0); assert.ok(h.ks.busy > 0);
    cast(g, 'crescent', [a.x, a.y]); assert.equal(h.ks.cd.crescent, 0);
    h.x += 900;   // 범위 밖으로 걸어 나가도 남은 타격은 시전한 자리에 들어간다
  }, KS_ULT.end + 0.1);
  assert.equal(n, 7);
});

test('요인 5중첩 — 공격 스킬 마지막 적중에서 폭발 · 6초 간격', () => {
  const g = world(), h = g.heroes[0], a = dummyAt(g, 120);
  a.ksm = { 0: { n: 5, t: 8, cd: 0 } }; h.ks.marked.add(a);
  cast(g, 'crescent', [a.x + 100, a.y]); run(g, 0.6);
  assert.equal(a.ksm[0].n, 0); assert.ok(a.ksm[0].cd > 5);
  a.ksm[0].n = 5; h.ks.cd.crescent = 0;
  cast(g, 'crescent', [a.x + 100, a.y]); run(g, 0.6);
  assert.equal(a.ksm[0].n, 5);                             // 간격 대기 — 그대로 둔다
});

test('pixelfx 시트가 있다', () => {
  for (const k of Object.keys(KS_PFX)) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/kitsune/px/${k}.webp`), k);
  const man = JSON.parse(fs.readFileSync('design/effects/pixelfx/kitsune/manifest.json', 'utf8'));
  for (const [k, v] of Object.entries(man)) for (const [q, w] of Object.entries(v)) assert.equal(KS_PFX[k]?.[q], w, `${k}.${q}`);
});
