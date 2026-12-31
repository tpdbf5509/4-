/* 히든 직업 CHECKMATER 012 실제 게임(12월 29일) — 직업 레벨 · 연마 셋 · 저장 · 스냅샷 · 관리자 명령어 · 유일 규칙 · 사람 상대 · 맵 이동 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, rpgPack, rpgApply, rpgApplyOut, hiddenOf, rpgDuel, DUEL, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { CHECKMATER_ID as ID, CK_JOB, CK_SLOTS, CK_TRAIN_OF, CK_PIECE, CK_ULT } from '../src/game/checkmaterData.js';
import { unlockCheckmater, checkmaterOn, checkmaterView, checkmaterLook, checkmaterMarks, checkmaterSpd, checkmaterKill, cleanCkJob, ckSeen } from '../src/game/checkmaterJob.js';
import { cleanHj } from '../src/game/gamblerJob.js';
import { HIDDEN_IDS, holds } from '../src/game/hiddenUnique.js';
import { rpgAdminCmd } from '../src/game/adminCmd.js';
import { gameSkillInfo } from '../src/game/gameSkillInfo.js';
import { HJ_UNLOCK } from '../src/game/hiddenLock.js';
for (const k in HJ_UNLOCK.checkmater) HJ_UNLOCK.checkmater[k] = { lv: 1 };   // 해금은 hidden-lock.test.mjs 가 본다 — 여기서는 모두 열고 기술만

Math.random = () => 0.999;
const world = (opt = {}, n = 1) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  const seats = ['연습', '상대'].slice(0, n).map((name, i) => ({ id: `s${i}`, name, hero: { name, job: 'warrior', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => { rpgJoin(g, i, { name: s.name, ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, s.id); Object.assign(g.heroes[i], { map: SANDBOX.id, x: 1500 + i * 200, y: 1000, dir: 1 }); });
  unlockCheckmater(g.heroes[0], opt); rpgInput(g, { cls: 0, kind: 'auto', dir: false }); rpgTrain(g, 0, { op: 'god' });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt });
const dummy = (g, dx) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const J = (g) => g.heroes[0].bag.hj.jobs[ID];
const tr = (a, b = a, c = a) => [[a, 0], [b, 0], [c, 0]];

test('저장 — 직업 레벨 · 연마가 가방 검사를 지나고 범위를 넘으면 자른다 · 유일 규칙에 들어 있다', () => {
  const hj = cleanHj({ active: ID, jobs: { [ID]: { lv: 300, xp: 9, tr: [[12, 40], [99, 5], ['x', 0]] } }, version: 1 });
  assert.equal(hj.active, ID);
  assert.deepEqual(hj.jobs[ID], { lv: CK_JOB.maxLv, xp: 0, tr: [[12, 40], [CK_JOB.train.max, 0], [0, 0]] });
  assert.ok(HIDDEN_IDS.includes(ID)); assert.ok(holds({ hj }, ID)); assert.ok(!holds({ hj: { ...hj, active: '' } }, ID));
  assert.deepEqual(CK_SLOTS.map((q) => CK_TRAIN_OF[q.s]).filter((v) => v === undefined), [], '모든 스킬에 갈래가 있다');
});

test('연마는 제 갈래 피해만, 직업 레벨은 모든 피해를 올린다', () => {
  const dmg = (s, opt) => { const g = world(opt), m = dummy(g, 200); cast(g, s, [m.x, m.y]); run(g, 3); return tot(g); };
  const tot = (g) => trainView(g, g.heroes[0]).tot;
  const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);
  const pawn = dmg('pawn', {}), gambit = dmg('gambit', {}), disc = dmg('disc', {});
  near(dmg('pawn', { tr: tr(50, 0, 0) }) / pawn, 1.3); near(dmg('pawn', { tr: tr(0, 50, 50) }) / pawn, 1);
  near(dmg('gambit', { tr: tr(0, 50, 0) }) / gambit, 1.3); near(dmg('gambit', { tr: tr(50, 0, 50) }) / gambit, 1);
  near(dmg('disc', { tr: tr(50, 50, 0) }) / disc, 1);
  near(dmg('pawn', { lv: 200 }) / pawn, 1.2 / 1.001);
});

test('몹에게 맞히면 그 갈래 연마 +10(시전당 한 번) · 허수아비는 없음 · 처치 직업 경험치', () => {
  const g = world(), h = g.heroes[0], m = dummy(g, 200);
  cast(g, 'pawn', [m.x, m.y]); run(g, 2); assert.equal(J(g).tr[0][1], 0, '허수아비');
  m.type = 'slime'; m.hp = m.max = 1e12;
  cast(g, 'gambit', [m.x, m.y]); run(g, 3); assert.deepEqual(J(g).tr.map((q) => q[1]), [0, 10, 0]);
  checkmaterKill({ fx: () => {} }, g, { type: 'slime' }, [h]); assert.equal(J(g).xp, 1);
  checkmaterKill({ fx: () => {} }, g, { type: 'slime', boss: 1 }, [h]); assert.equal(J(g).lv, 2, '10 이면 2레벨');
});

test('스냅샷 — 손님 화면도 기물 · 왕좌 · 체크 · 대기 · 연마를 본다. 끄면 사라진다', () => {
  const g = world({ lv: 30, tr: tr(3, 7, 11) }, 2), h = g.heroes[0], m = dummy(g, CK_PIECE.cell * 3);
  const c = makeWorld(); c.mySeat = 1; c.test = 1;
  rpgSyncSeats(c, [{ id: 's0', name: '연습' }, { id: 's1', name: '상대' }]);
  const sync = () => rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  h.ckm.pcs.push({ id: 1, k: 'rook', x: h.x, y: h.y, c: 0, t: 9, age: 1 }, { id: 2, k: 'bishop', x: h.x + CK_PIECE.cell, y: h.y + 2 * CK_PIECE.cell * RPG.squash, c: 1, t: 9, age: 1 });
  run(g, 0.3); cast(g, 'castle', [h.x + 300, h.y]); run(g, 0.5); cast(g, 'blind'); run(g, 0.2);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true, pt: [h.x + 100, h.y] }); rpgStep(g, 1 / 60);
  sync();
  const q = c.heroes[0], v = checkmaterView(q);
  assert.ok(checkmaterLook(q)); assert.equal(hiddenOf(q), ID); assert.equal(q.ckm, undefined);
  assert.equal(v.lv, 30); assert.deepEqual(v.tr, tr(3, 7, 11)); assert.equal(v.pcs, 2); assert.ok(v.castle > 0); assert.ok(v.cd.castle > 0); assert.equal(v.blind.n, 1);
  assert.deepEqual(ckSeen(q).pcs.map((p) => p.k), ['rook', 'bishop']); assert.equal(ckSeen(q).castle.down, 1);
  assert.deepEqual(checkmaterMarks(c, q).map((k) => k.o.id), [m.id]);
  assert.equal(hiddenOf(c.heroes[1]), ''); assert.equal(checkmaterView(c.heroes[1]), null);
  cast(g, 'blind'); run(g, 2); cast(g, 'mate', [m.x, m.y]); run(g, 0.5); sync();
  assert.ok(ckSeen(q).throne > CK_ULT.busy - 1); assert.equal(checkmaterSpd(q), 0, '손님 화면도 앉은 동안 먼저 걷지 않는다');
  h.bag.hj = { ...h.bag.hj, active: '' }; h.bag.v += 1; run(g, 0.1); sync();
  assert.equal(q.ckv, null); assert.equal(hiddenOf(q), '');
});

test('흔들림은 시전한 사람의 화면만', () => {
  const g = world({}, 2), h = g.heroes[0]; g.out = [];
  g.mySeat = -1; cast(g, 'pawn', [h.x + 200, h.y]); run(g, 1);
  const seen = (seat) => { const c = { mySeat: seat, heroes: [{ map: h.map }, { map: h.map }], fx: [], notes: [], sys: [], shake: 0 }; rpgApplyOut(c, g.out); return c.shake; };
  assert.ok(seen(0) > 0); assert.equal(seen(1), 0);
});

test('결투 — 사람에게 피해와 체크가 들어가고, 표식을 받은 쪽 판정이 멈추지 않는다(상대도 체크메이터여도)', () => {
  for (const both of [0, 1]) {
    const g = world({}, 2), [h, o] = g.heroes; g.mobs = [];
    assert.ok(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert.ok(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + 0.05);
    if (both) unlockCheckmater(o);
    [h, o].forEach((q, i) => { q.map = 'arena'; q.x = 1000 + i * CK_PIECE.cell * 3; q.y = 900; q.inv = 0; q.auto = 0; q.calm = 0; }); run(g, 0.05);
    o.max = o.hp = 1e9;
    h.ckm.pcs.push({ id: 1, k: 'rook', x: h.x, y: h.y, c: 0, t: 9, age: 1 }, { id: 3, k: 'king', x: o.x, y: o.y, c: 1, t: 9, age: 1 });
    run(g, 0.5); assert.ok(o.ckMk[0].t > 0, '체크'); assert.deepEqual(rpgPack(g).h[0][80][12], [[1, 1, 0]]);
    const hp = o.hp;
    for (const s of ['pawn', 'castle', 'zug', 'disc']) { cast(g, s, [o.x, o.y]); run(g, 0.9); }
    run(g, 7); assert.ok(o.hp < hp); if (both) assert.ok(o.ckm.cd);
  }
});

test('맵을 옮기면 남은 기물과 예약한 타격을 두고 간다 · 대기는 남는다', () => {
  const g = world(), h = g.heroes[0], m = dummy(g, 200);
  cast(g, 'disc', [m.x, m.y]); run(g, 2); cast(g, 'king', [m.x, m.y]); run(g, 0.1);
  assert.ok(h.ckm.pcs.length && h.ckm.q.length);
  h.map = 'plaza'; run(g, 0.05); assert.equal(h.ckm.pcs.length, 0); assert.equal(h.ckm.q.length, 0); assert.ok(h.ckm.cd.king > 20);
});

test('보이지 않는 수 — 손님이 다시 보낸 같은 누름은 자리를 또 찍지 않는다', () => {
  const g = world(), h = g.heroes[0]; cast(g, 'blind'); run(g, 0.2);
  for (let i = 0; i < 4; i++) { rpgInput(g, { cls: 0, kind: 'fire', dir: true, pt: [h.x + 100, h.y] }); run(g, 0.1); }
  assert.equal(h.ckm.blind.spots.length, 1);
});

test('관리자 /체크메이터 — 켜기 · 직업 레벨 · 연마 한꺼번에 · 따로 · 끄기. 관리자가 아니면 안 된다', () => {
  const g = world(), h = g.heroes[0], cmd = (t) => rpgAdminCmd(g, 0, `/체크메이터 ${t}`);
  g.test = 0; h.map = 'plaza'; h.bag.hj = null; h.admin = 0;
  cmd('연습'); assert.ok(!checkmaterOn(h), '일반 사람');
  h.admin = 1;
  cmd('연습'); assert.ok(checkmaterOn(h)); assert.deepEqual(J(g), cleanCkJob({}));
  cmd('연습 120'); assert.equal(J(g).lv, 120);
  cmd('연습 연마 30'); assert.deepEqual(J(g).tr, tr(30)); assert.equal(J(g).lv, 120, '레벨은 그대로');
  cmd('연습 연마 10 20 99'); assert.deepEqual(J(g).tr, tr(10, 20, 50));
  cmd('연습 연마 1 2'); cmd('연습 연마 가'); assert.deepEqual(J(g).tr, tr(10, 20, 50), '잘못 쓰면 바꾸지 않는다');
  cmd('연습 끄기'); assert.ok(!checkmaterOn(h)); rpgStep(g, 1 / 60); assert.equal(h.ckm, null);
  cmd('연습'); assert.equal(J(g).lv, 120, '다시 켜면 이어진다');
});

test('스킬 설명 창 — 평타 + 14칸 · 연마 이름 · 빈 값 없음', () => {
  const r = gameSkillInfo(world({ lv: 50 }).heroes[0]);
  assert.equal(r.info.id, ID); assert.equal(r.lv, 50); assert.equal(r.info.skills.length, 14); assert.equal(r.info.trainNames.length, 3);
  assert.ok(!/NaN|undefined/.test(JSON.stringify(r.info)));
});
