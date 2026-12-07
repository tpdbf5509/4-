/* 레비아탄 스킬 해금(12월 7일 사용자 「직업 레벨과 연마 레벨에 따라 스킬 해금」) — 잠금 판정 · 경험치 · 연마 · 옛 기록 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, sandboxMobs } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { LV_UNLOCK, LV_JOB, LV_SLOTS, lvLock } from '../src/game/leviathanData.js';
import { unlockLeviathan, cleanLvJob, leviathanView, lvJobNeed } from '../src/game/leviathanJob.js';
import { cleanHj } from '../src/game/gamblerJob.js';
import { hiddenSkillInfo, withLvLocks } from '../src/game/hiddenSkillInfo.js';

const world = (opt) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockLeviathan(h, opt); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s } });
const tr = (a, b, c) => [[a, 0], [b, 0], [c, 0]];

test('해금 표 — 모든 스킬 칸에 조건이 있고 레벨은 차례로 오른다', () => {
  assert.deepEqual(Object.keys(LV_UNLOCK).sort(), LV_SLOTS.map((q) => q.s).sort());
  assert.equal(LV_UNLOCK.chase.lv, 1);
  assert.equal(LV_UNLOCK.drake.lv, LV_JOB.maxLv);
});

test('잠금 판정 — 직업 레벨 · 갈래 연마 · 연마 셋 모두', () => {
  assert.equal(lvLock({ lv: 1, tr: tr(0, 0, 0) }, 'chase'), '');
  assert.match(lvLock({ lv: 1, tr: tr(0, 0, 0) }, 'tail'), /직업 레벨 5/);
  assert.match(lvLock({ lv: 90, tr: tr(0, 4, 0) }, 'geyser'), /조류 연마 5/);
  assert.equal(lvLock({ lv: 90, tr: tr(0, 5, 0) }, 'geyser'), '');
  assert.match(lvLock({ lv: 200, tr: tr(30, 30, 29) }, 'drake'), /연마 셋 모두 30/);
  assert.equal(lvLock({ lv: 200, tr: tr(30, 30, 30) }, 'drake'), '');
});

test('잠긴 스킬은 써지지 않고 대기 · 수압도 그대로', () => {
  const g = world({ lv: 1 }), h = g.heroes[0];
  sandboxMobs(g, h.map, [[h.x + 110, h.y, 'wolf']]);
  run(g, 0.2);
  const p0 = leviathanView(h).p;
  cast(g, 'judge'); run(g, 0.1);
  assert.equal(leviathanView(h).cd.judge, 0);
  assert.equal(Math.floor(leviathanView(h).p), Math.floor(p0));
  cast(g, 'chase'); run(g, 0.1);
  assert.ok(leviathanView(h).cd.chase > 0);   // 1레벨 스킬은 쓴다
});

test('직업 경험치 — 몹을 잡으면 오르고 레벨이 넘어간다 · 연마는 스킬 적중으로', () => {
  const g = world({ lv: 1 }), h = g.heroes[0], J = h.bag.hj.jobs.leviathan;
  assert.equal(J.xp, 0);
  sandboxMobs(g, h.map, [[h.x + 60, h.y, 'wolf'], [h.x + 70, h.y + 20, 'wolf'], [h.x + 50, h.y - 20, 'wolf']]);
  for (let i = 0; i < 80 && J.lv === 1 && J.xp === 0; i++) { rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.5); }
  assert.ok(J.lv > 1 || J.xp > 0, `직업 경험치가 올라야 한다 ${J.lv}/${J.xp}`);
  assert.ok(J.tr[0][1] > 0 || J.tr[0][0] > 0, '평타 적중은 파쇄 연마');
  assert.equal(lvJobNeed(1), 11);
});

test('옛 기록 { lv } 하나도 읽힌다 · 저장 칸이 lv · xp · tr 로', () => {
  assert.deepEqual(cleanLvJob({ lv: 7 }), { lv: 7, xp: 0, tr: tr(0, 0, 0) });
  const hj = cleanHj({ active: 'leviathan', jobs: { leviathan: { lv: 3 } } });
  assert.deepEqual(hj.jobs.leviathan, { lv: 3, xp: 0, tr: tr(0, 0, 0) });
  assert.equal(cleanLvJob({ lv: 999, xp: 5, tr: tr(99, -1, 'x') }).tr[0][0], LV_JOB.train.max);
});

test('스킬 설명 카드 — 잠금 문구', () => {
  const info = withLvLocks(hiddenSkillInfo('leviathan'), { lv: 100, tr: tr(0, 10, 0) });
  const by = Object.fromEntries(info.skills.map((q) => [q.s, q]));
  assert.equal(by.geyser.lock, false);
  assert.equal(by.tide.lock, true);
  assert.equal(by.tide.lvText, '직업 레벨 110 · 조류 연마 15에 열림');
  assert.equal(by.drake.lvText, '직업 레벨 200 · 연마 셋 모두 30에 열림');
});
