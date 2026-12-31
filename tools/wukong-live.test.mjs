/* 히든 직업 WUKONG 013 실제 게임(12월 30일) — 직업 레벨 · 연마 셋 · 저장 · 스냅샷 · 관리자 명령어 · 유일 규칙 · 사람 상대 · 맵 이동 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgStepVisual, rpgTrain, trainView, sandboxDummies, rpgPack, rpgApply, hiddenOf, rpgDuel, DUEL } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { WUKONG_ID as ID, WK_JOB, WK_SLOTS, WK_TRAIN_OF } from '../src/game/wukongData.js';
import { unlockWukong, wukongOn, wukongView, wukongLook, wukongSeen, wukongSpd, wukongKill, wukongFill, cleanWkJob, ultSweep } from '../src/game/wukongJob.js';
import { wukongBodies } from '../src/game/wukongArt.js';
import { cleanHj } from '../src/game/gamblerJob.js';
import { HIDDEN_IDS, holds } from '../src/game/hiddenUnique.js';
import { rpgAdminCmd } from '../src/game/adminCmd.js';
import { gameSkillInfo } from '../src/game/gameSkillInfo.js';
import { HJ_UNLOCK } from '../src/game/hiddenLock.js';
for (const k in HJ_UNLOCK.wukong) HJ_UNLOCK.wukong[k] = { lv: 1 };   // 해금은 hidden-lock.test.mjs 가 본다 — 여기서는 모두 열고 기술만

Math.random = () => 0.999;
const world = (opt = {}, n = 1) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  const seats = ['연습', '상대'].slice(0, n).map((name, i) => ({ id: `s${i}`, name, hero: { name, job: 'warrior', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => { rpgJoin(g, i, { name: s.name, ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, s.id); Object.assign(g.heroes[i], { map: SANDBOX.id, x: 1500 + i * 200, y: 1000, dir: 1 }); });
  unlockWukong(g.heroes[0], opt); rpgInput(g, { cls: 0, kind: 'auto', dir: false }); rpgTrain(g, 0, { op: 'god' });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt, op = 'use') => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op, s }, pt });
const dummy = (g, dx) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const J = (g) => g.heroes[0].bag.hj.jobs[ID];
const tr = (a, b = a, c = a) => [[a, 0], [b, 0], [c, 0]];

test('저장 — 직업 레벨 · 연마가 가방 검사를 지나고 범위를 넘으면 자른다 · 유일 규칙에 들어 있다', () => {
  const hj = cleanHj({ active: ID, jobs: { [ID]: { lv: 300, xp: 9, tr: [[12, 40], [99, 5], ['x', 0]] } }, version: 1 });
  assert.equal(hj.active, ID);
  assert.deepEqual(hj.jobs[ID], { lv: WK_JOB.maxLv, xp: 0, tr: [[12, 40], [WK_JOB.train.max, 0], [0, 0]] });
  assert.ok(HIDDEN_IDS.includes(ID)); assert.ok(holds({ hj }, ID)); assert.ok(!holds({ hj: { ...hj, active: '' } }, ID));
  assert.ok(['basic', ...WK_SLOTS.map((q) => q.s)].every((s) => WK_TRAIN_OF[s] >= 0), '평타와 모든 스킬에 갈래가 있다');
});

test('연마는 제 갈래 피해만, 직업 레벨은 모든 피해를 올린다', () => {
  const dmg = (s, opt) => { const g = world(opt), m = dummy(g, 150); cast(g, s, [m.x, m.y]); run(g, 3.5); return trainView(g, g.heroes[0]).tot; };
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);
  ['pole', 'combo', 'slab'].forEach((s, i) => {
    const base = dmg(s, {}); assert.ok(base > 0, s);
    near(dmg(s, { tr: tr(...[0, 1, 2].map((k) => (k === i ? 50 : 0))) }) / base, 1.3); near(dmg(s, { tr: tr(...[0, 1, 2].map((k) => (k === i ? 0 : 50))) }) / base, 1);
  });
  near(dmg('pole', { lv: 200 }) / dmg('pole', {}), 1.2 / 1.001);
});

test('몹에게 맞히면 그 갈래 연마 +10(시전당 한 번) · 허수아비는 없음 · 평타는 여의 · 처치 직업 경험치', () => {
  const g = world(), h = g.heroes[0], m = dummy(g, 150);
  cast(g, 'pole', [m.x, m.y]); run(g, 2); assert.equal(J(g).tr[0][1], 0, '허수아비');
  m.type = 'slime'; m.hp = m.max = 1e12;
  cast(g, 'slab', [m.x, m.y]); run(g, 3); assert.deepEqual(J(g).tr.map((q) => q[1]), [0, 0, 10]);
  m.x = h.x + 90; m.y = h.y; rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.3); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, 0.5); assert.ok(J(g).tr[0][1] >= 10, '평타');
  J(g).xp = 0; wukongKill({ fx: () => {} }, g, { type: 'slime' }, [h]); assert.equal(J(g).xp, 1);
  wukongKill({ fx: () => {} }, g, { type: 'slime', boss: 1 }, [h]); assert.equal(J(g).lv, 2, '10 이면 2레벨');
});

test('스냅샷 — 손님 화면이 모든 기술을 판정 쪽과 같은 모습으로 본다. 끄면 사라진다', () => {
  const g = world({ lv: 30, tr: tr(3, 7, 11) }, 2), h = g.heroes[0], c = makeWorld(); c.mySeat = 1; c.test = 1; dummy(g, 200);
  rpgSyncSeats(c, [{ id: 's0', name: '연습' }, { id: 's1', name: '상대' }]);
  let size = 0; const sync = () => { const p = rpgPack(g); size = Math.max(size, JSON.stringify(p.h[0][81]).length); rpgApply(c, JSON.parse(JSON.stringify(p))); };
  sync(); const q = c.heroes[0];
  assert.ok(wukongLook(q)); assert.equal(hiddenOf(q), ID); assert.equal(hiddenOf(c.heroes[1]), ''); assert.equal(wukongView(c.heroes[1]), null);
  for (const { s } of WK_SLOTS) {
    if (s === 'form') continue;
    wukongFill(h); Object.keys(h.wk.cd).forEach((k) => { h.wk.cd[k] = 0; }); cast(g, s, [h.x + 150, h.y]); assert.equal(h.wk.act?.k, s);
    const kinds = (o) => wukongBodies(o).map((b) => b.k).sort().join(); let off = 0;
    for (let i = 0; i < 150; i++) {
      run(g, 0.05); sync(); for (let k = 0; k < 3; k++) rpgStepVisual(c, 1 / 60);
      const A = h.wk.act, B = wukongSeen(q).act; assert.equal(!!A, !!B, s); if (!A) break;
      assert.equal(B.k, A.k); assert.equal(B.T === undefined, A.T === undefined, s); assert.ok(Math.abs(B.t - A.t) < 0.15, s); assert.equal(B.src.tier, A.src.tier);
      if (kinds(q) !== kinds(h)) off += 1;
      if (s === 'ult') { ultSweep(B, B.spins[0]); assert.equal(B.spins.length, A.spins.length); }
      assert.equal(wukongSpd(q), wukongSpd(h), s);
    }
    assert.ok(off <= 6, `${s} 몸과 함께 그리는 것이 ${off}번 다르다`);   // 나타나고 사라지는 순간의 한두 장면은 어긋날 수 있다
    run(g, 1);
  }
  assert.ok(size < 420, `한 줄 ${size}바이트`);
  sync(); const v = wukongView(q); assert.equal(v.lv, 30); assert.deepEqual(v.tr, tr(3, 7, 11)); assert.equal(v.rage, 100); assert.ok(v.cd.ult > 60);
  h.bag.hj = { ...h.bag.hj, active: '' }; h.bag.v += 1; run(g, 0.1); sync();
  assert.equal(q.wkv, null); assert.equal(hiddenOf(q), '');
});

test('결투 — 사람에게 피해가 들어가고, 맞은 만큼 분노가 쌓인다. 결투가 끝나도 판정이 멈추지 않는다', () => {
  const g = world({}, 2), [h, o] = g.heroes; g.mobs = [];
  assert.ok(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert.ok(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + 0.05);
  [h, o].forEach((q, i) => { q.map = 'arena'; q.x = 1000 + i * 120; q.y = 900; q.inv = 0; q.auto = 0; q.calm = 0; }); run(g, 0.05);
  o.max = o.hp = 1e9;
  for (const s of ['pole', 'combo', 'slab', 'pillar', 'ult']) { const hp = o.hp; o.x = h.x + 100; o.y = h.y; cast(g, s, [o.x, o.y]); run(g, 4); assert.ok(o.hp < hp, s); }
});

test('맵을 옮기면 쓰던 기술이 멈춘다 · 대기는 남는다', () => {
  const g = world(), h = g.heroes[0]; cast(g, 'sky', [h.x + 200, h.y]); run(g, 0.8); assert.ok(h.wk.act);
  h.map = 'plaza'; run(g, 0.05); assert.equal(h.wk.act, null); assert.equal(h.wk.q.length, 0); assert.ok(h.wk.cd.sky > 40);
});

test('관리자 /제천대성 — 켜기 · 직업 레벨 · 연마 한꺼번에 · 따로 · 끄기. 관리자가 아니면 안 된다', () => {
  const g = world(), h = g.heroes[0], cmd = (t) => rpgAdminCmd(g, 0, `/제천대성 ${t}`);
  g.test = 0; h.map = 'plaza'; h.bag.hj = null; h.admin = 0;
  cmd('연습'); assert.ok(!wukongOn(h), '일반 사람');
  h.admin = 1;
  cmd('나'); assert.ok(wukongOn(h)); assert.deepEqual(J(g), cleanWkJob({}));
  cmd('연습 120'); assert.equal(J(g).lv, 120);
  cmd('연습 연마 30'); assert.deepEqual(J(g).tr, tr(30)); assert.equal(J(g).lv, 120, '레벨은 그대로');
  cmd('연습 연마 10 20 99'); assert.deepEqual(J(g).tr, tr(10, 20, 50));
  cmd('연습 연마 1 2'); cmd('연습 연마 가'); assert.deepEqual(J(g).tr, tr(10, 20, 50), '잘못 쓰면 바꾸지 않는다');
  rpgAdminCmd(g, 0, '/체크메이터 연습'); assert.ok(!wukongOn(h), '다른 히든 직업을 켜면 꺼진다'); rpgStep(g, 1 / 60); assert.equal(h.wk, null);
  cmd('연습'); assert.equal(J(g).lv, 120, '다시 켜면 이어진다');
  cmd('연습 끄기'); assert.ok(!wukongOn(h)); rpgStep(g, 1 / 60); assert.equal(h.wk, null);
});

test('스킬 설명 창 — 평타 + 13칸 · 연마 이름 · 빈 값 없음', () => {
  const r = gameSkillInfo(world({ lv: 50 }).heroes[0]);
  assert.equal(r.info.id, ID); assert.equal(r.lv, 50); assert.equal(r.info.skills.length, 13); assert.equal(r.info.trainNames.length, 3);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(r.info)));
});
