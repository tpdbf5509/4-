/* 히든 직업 BLACK DRAGON 014 실제 게임(12월 31일) — 직업 레벨 · 연마 셋 · 저장 · 스냅샷 · 관리자 명령어 · 유일 규칙 · 결투 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgStepVisual, rpgTrain, trainView, sandboxDummies, rpgPack, rpgApply, rpgApplyOut, hiddenOf, rpgDuel, DUEL } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { BLACKDRAGON_ID as ID, BD_JOB, BD_SLOTS, BD_TRAIN_OF } from '../src/game/blackdragonData.js';
import { unlockBlackdragon, blackdragonOn, blackdragonLook, blackdragonView, blackdragonSeen, blackdragonSpd, blackdragonKill } from '../src/game/blackdragonJob.js';
import { cleanHj } from '../src/game/gamblerJob.js';
import { cleanCkJob } from '../src/game/checkmaterJob.js';
import { HIDDEN_IDS, holds } from '../src/game/hiddenUnique.js';
import { rpgAdminCmd } from '../src/game/adminCmd.js';
import { gameSkillInfo } from '../src/game/gameSkillInfo.js';
import { HJ_UNLOCK } from '../src/game/hiddenLock.js';
for (const k in HJ_UNLOCK.blackdragon) HJ_UNLOCK.blackdragon[k] = { lv: 1 };   // 해금은 hidden-lock.test.mjs 가 본다 — 여기서는 모두 열고 기술만

Math.random = () => 0.999;
const world = (opt = {}, n = 1) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  const seats = ['연습', '상대'].slice(0, n).map((name, i) => ({ id: `s${i}`, name, hero: { name, job: 'warrior', gender: i ? 'm' : 'f' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => { rpgJoin(g, i, { name: s.name, ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, s.id); Object.assign(g.heroes[i], { map: SANDBOX.id, x: 1500 + i * 200, y: 1000, dir: 1 }); });
  unlockBlackdragon(g.heroes[0], opt); rpgInput(g, { cls: 0, kind: 'auto', dir: false }); rpgTrain(g, 0, { op: 'god' });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const send = (g, dir, pt) => rpgInput(g, { cls: 0, kind: 'hidden', dir, pt });
const cast = (g, s, pt) => send(g, { op: 'use', s }, pt);
const dummy = (g, dx) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const J = (g) => g.heroes[0].bag.hj.jobs[ID];
const tr = (a, b = a, c = a) => [[a, 0], [b, 0], [c, 0]];
const guest = () => { const c = makeWorld(); c.mySeat = 1; c.test = 1; rpgSyncSeats(c, [{ id: 's0', name: '연습' }, { id: 's1', name: '상대' }]); return c; };

test('저장 — 직업 레벨과 연마가 가방 검사를 지나고 범위를 넘으면 자른다 · 유일 규칙에 들어 있다', () => {
  const hj = cleanHj({ active: ID, jobs: { [ID]: { lv: 300, xp: 9, tr: [[12, 40], [99, 5], ['x', 0]] } }, version: 1 });
  assert.equal(hj.active, ID); assert.deepEqual(hj.jobs[ID], { lv: BD_JOB.maxLv, xp: 0, tr: [[12, 40], [BD_JOB.train.max, 0], [0, 0]] });
  assert.ok(HIDDEN_IDS.includes(ID)); assert.ok(holds({ hj }, ID)); assert.ok(!holds({ hj: { ...hj, active: '' } }, ID));
  assert.ok(BD_SLOTS.every((q) => BD_TRAIN_OF[q.s] >= 0), '모든 스킬에 갈래가 있다');
});

test('연마는 제 갈래 피해만, 직업 레벨은 모든 피해를 올린다', () => {
  const dmg = (s, opt) => { const g = world(opt), m = dummy(g, 90); cast(g, s, [m.x, m.y]); run(g, 3); return trainView(g, g.heroes[0]).tot; };
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);
  ['draw', 'coil', 'nine'].forEach((s, i) => { const base = dmg(s, {}), only = [0, 0, 0], rest = [50, 50, 50]; only[i] = 50; rest[i] = 0;
    near(dmg(s, { tr: tr(...only) }) / base, 1.3); near(dmg(s, { tr: tr(...rest) }) / base, 1); near(dmg(s, { lv: 200 }) / base, 1.2 / 1.001); });
});

test('몹에게 맞히면 그 갈래 연마가 시전마다 한 번 · 허수아비는 없음 · 처치하면 직업 경험치', () => {
  const g = world(), h = g.heroes[0], m = dummy(g, 90);
  cast(g, 'draw', [m.x, m.y]); run(g, 2); assert.equal(J(g).tr[0][1], 0, '허수아비');
  m.type = 'slime'; m.hp = m.max = 1e12;
  cast(g, 'nine', [m.x, m.y]); run(g, 3); assert.deepEqual(J(g).tr.map((q) => q[1]), [0, 0, BD_JOB.train.cast]);
  blackdragonKill({ fx: () => {} }, g, { type: 'slime' }, [h]); assert.equal(J(g).xp, 1);
  blackdragonKill({ fx: () => {} }, g, { type: 'slime', boss: 1 }, [h]); assert.equal(J(g).lv, 2);
});

test('스냅샷 — 손님 화면이 직업 · 대기 · 모으기 · 휘두름을 본다. 연출은 글로 옮겨도 그대로다. 끄면 사라진다', () => {
  const g = world({ lv: 30, tr: tr(3, 7, 11) }, 2), h = g.heroes[0], m = dummy(g, 90), c = guest();
  const sync = () => rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  g.out = [];
  cast(g, 'heaven', [m.x, m.y]); run(g, 0.5); sync(); const q = c.heroes[0];
  assert.ok(blackdragonLook(q)); assert.equal(hiddenOf(q), ID); assert.equal(q.hr, undefined);
  let v = blackdragonView(q); assert.equal(v.lv, 30); assert.deepEqual(v.tr, tr(3, 7, 11)); assert.equal(v.act, 'heaven'); assert.ok(v.more && v.charge > 0.5 && v.cd.heaven > 10);
  assert.equal(blackdragonSpd(q), 0, '손님 화면도 기술 도중에는 먼저 걷지 않는다');
  const t = blackdragonSeen(q).cut.t; rpgStepVisual(c, 0.1); assert.equal(blackdragonSeen(q).cut.t, t, '모으는 동안 칼은 멈춰 있다');
  send(g, { op: 'up', s: 'heaven' }); run(g, 0.2); sync(); assert.ok(blackdragonSeen(q).cut.t >= 0); assert.equal(blackdragonView(q).charge, 0);
  for (const s of BD_SLOTS.map((k) => k.s)) { h.hr.cd[s] = 0; cast(g, s, [m.x, m.y]); if (s === 'heaven') send(g, { op: 'up', s }); run(g, 2); }
  const kinds = g.out.filter((o) => o.kind?.startsWith('sk_hr_')); assert.ok(kinds.length > 60);
  const flat = (v) => (Array.isArray(v) ? v.every(flat) : v === undefined || ['string', 'boolean'].includes(typeof v) || Number.isFinite(v));
  for (const o of kinds) for (const [k, w] of Object.entries(o)) assert.ok(flat(w), `${o.kind}.${k}`);   // 글(JSON)로 옮기면 달라지는 값이 없다
  h.bag.hj = { ...h.bag.hj, active: '' }; h.bag.v += 1; run(g, 0.1); sync(); assert.equal(q.hrv, null); assert.equal(hiddenOf(q), '');
});

test('흔들림은 시전한 사람의 화면만', () => {
  const g = world({}, 2), h = g.heroes[0], m = dummy(g, 90); g.out = []; g.mySeat = -1; cast(g, 'draw', [m.x, m.y]); run(g, 1);
  const seen = (seat) => { const c = { mySeat: seat, heroes: [{ map: h.map }, { map: h.map }], fx: [], notes: [], sys: [], shake: 0 }; rpgApplyOut(c, g.out); return c.shake; };
  assert.ok(seen(0) > 0); assert.equal(seen(1), 0);
});

test('결투 — 사람에게 피해가 들어가고, 둘 다 흑룡이어도 판정이 멈추지 않는다', () => {
  for (const both of [0, 1]) {
    const g = world({}, 2), [h, o] = g.heroes; g.mobs = [];
    assert.ok(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert.ok(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + 0.05);
    if (both) unlockBlackdragon(o);
    [h, o].forEach((q, i) => { q.map = 'arena'; q.x = 1000 + i * 90; q.y = 900; q.inv = 0; q.auto = 0; q.calm = 0; }); run(g, 0.05);
    o.max = o.hp = 1e9; const hp = o.hp;
    for (const s of ['draw', 'cross', 'flurry', 'twin', 'end']) { cast(g, s, [o.x, o.y]); run(g, 1.6); }
    run(g, 2); assert.ok(o.hp < hp); assert.ok(Number.isFinite(h.x) && Number.isFinite(o.x)); if (both) assert.ok(o.hr.cd);
  }
});

test('관리자 /흑룡 — 켜기 · 직업 레벨 · 연마 한꺼번에 · 따로 · 끄기. 관리자가 아니면 안 된다', () => {
  const g = world(), h = g.heroes[0], cmd = (t) => rpgAdminCmd(g, 0, `/흑룡 ${t}`);
  g.test = 0; h.map = 'plaza'; h.bag.hj = null; h.admin = 0;
  cmd('연습'); assert.ok(!blackdragonOn(h), '일반 사람');
  h.admin = 1;
  cmd('연습'); assert.ok(blackdragonOn(h)); assert.deepEqual(J(g), cleanCkJob({}));
  cmd('연습 120'); assert.equal(J(g).lv, 120);
  cmd('연습 연마 30'); assert.deepEqual(J(g).tr, tr(30)); assert.equal(J(g).lv, 120, '레벨은 그대로');
  cmd('연습 연마 10 20 99'); assert.deepEqual(J(g).tr, tr(10, 20, 50));
  cmd('연습 연마 1 2'); cmd('연습 연마 가'); assert.deepEqual(J(g).tr, tr(10, 20, 50), '잘못 쓰면 바꾸지 않는다');
  cmd('연습 끄기'); assert.ok(!blackdragonOn(h)); rpgStep(g, 1 / 60); assert.equal(h.hr, null);
  cmd('연습'); assert.equal(J(g).lv, 120, '다시 켜면 이어진다');
});

test('안전한 곳에서는 쓰지 못한다 · 스킬 설명 창에 연마 이름이 있고 빈 값이 없다', () => {
  const g = world({ lv: 50 }), h = g.heroes[0], r = gameSkillInfo(h);
  assert.equal(r.info.id, ID); assert.equal(r.lv, 50); assert.equal(r.info.skills.length, 16); assert.equal(r.info.trainNames.length, 3); assert.ok(!/NaN|undefined/.test(JSON.stringify(r.info)));
  g.test = 0; h.map = 'plaza'; run(g, 0.05); cast(g, 'draw', [h.x + 90, h.y]); assert.equal(h.hr.act, null);
});
