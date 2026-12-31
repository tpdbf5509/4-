/* 히든 직업 WUKONG 013 제천대성(12월 30일 기획서 v2.0, 격자 연습장) — 상대 피해량 · 분노 · 대소여의 · 8장 검수 항목 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { WUKONG, WK_SLOTS, WK_SKILLS, WK_RAGE, WK_FORM, WK_FORMS, WK_COUNTER, WK_CLOUD, WK_ULT, WK_FORCE, WK_SKY, wkTier } from '../src/game/wukongData.js';
import { wukongHidden, unlockWukong, wukongOn, wukongView, wukongRage, wukongHurt, wukongForce, wukongTake, wukongDown } from '../src/game/wukongJob.js';
import { HJ_UNLOCK } from '../src/game/hiddenLock.js';
for (const k in HJ_UNLOCK.wukong) HJ_UNLOCK.wukong[k] = { lv: 1 };   // 해금은 hidden-lock.test.mjs 가 본다 — 여기서는 모두 열고 기술만

Math.random = () => 0.999;                       // 치명타 · 피해 흔들림 없이 잰다
const world = (job = 'warrior') => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job, gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = [1500, 1000]; h.dir = 1;
  unlockWukong(h); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const send = (g, dir, pt) => rpgInput(g, { cls: 0, kind: 'hidden', dir, pt });
const cast = (g, s, pt) => send(g, { op: 'use', s }, pt);
const up = (g, s) => send(g, { op: 'up', s });
const put = (g, ...at) => { const h = g.heroes[0]; sandboxDummies(g, h.map, at.map(([dx, dy]) => [h.x + dx, h.y + dy * RPG.squash])); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map); };
const tot = (g) => trainView(g, g.heroes[0]).tot;
const hold = (g, sec = WK_FORM.hold + 0.05) => { cast(g, 'form'); run(g, sec); up(g, 'form'); };
const LONG = { cloud: 8, clone: 4, pillar: 5, heavy: 7, sky: 5, ult: 5 };
// 허수아비 하나에 스킬 하나 — 키 하나만 누르고 둔다(이어 누르지 않는다)
const dmg = (s, { rage = 0, form = 0, at = 90, go } = {}) => {
  const g = world(), h = g.heroes[0], [m] = put(g, [at, 0]);
  h.wk.rage = rage; h.wk.form = form;
  if (rage >= 100) h.wk.maxT = WK_RAGE.hold;
  if (s === 'form') hold(g); else cast(g, s, [m.x, m.y]);
  go?.(g, h, m); run(g, LONG[s] || 3);
  assert.equal(h.wk.act, null, `${s} 끝난다`); assert.equal(h.wk.air, 0);
  return tot(g);
};
const UNIT = dmg('pole') / 420;                  // 기획서 「여의만봉 = 420」 한 단위

test('실제 게임에 열려 있다 · 스킬 13칸 · 키가 겹치지 않는다', () => {
  assert.equal(WUKONG.live, true);
  const g = world(), h = g.heroes[0];
  assert.ok(wukongOn(h)); assert.equal(hiddenOf(h), 'wukong');
  h.map = 'plaza'; assert.ok(wukongOn(h));
  assert.equal(WK_SLOTS.length, 13); assert.equal(new Set(WK_SLOTS.map((q) => q.act)).size, 13);
  assert.deepEqual(WK_SLOTS.map((q) => q.s), Object.keys(WK_SKILLS));
});

test('상대 피해량 — 분노 0 · 한 명 · 키 하나만 눌러도 6장 숫자가 다 나온다', () => {
  // 천근추 1300 — 두 번째 충격 400 은 앞서 건 방어 감소 15% 를 받는다
  const want = { pole: 420, combo: 600, slab: 720, whirl: 650, chase: 850, counter: 720, cloud: 760, clone: 1050, pillar: 1450, heavy: 900 + 400 * 1.15, sky: 1750, ult: 3000 };
  for (const [s, n] of Object.entries(want)) assert.equal(Math.round(dmg(s) / UNIT), n, WK_SKILLS[s].name);
  WK_FORMS.forEach((f, i) => assert.equal(Math.round(dmg('form', { form: i }) / UNIT), [800, 900, 850][i], WK_FORM[f.id].name));
});

test('평타 3타 — 100 · 100 · 160, 거대봉은 느리고 세다', () => {
  const g = world(), h = g.heroes[0], hp = []; put(g, [80, 0]);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true });
  let was = 0; for (let i = 0; i < 240 && hp.length < 4; i++) { rpgStep(g, 1 / 60); if (tot(g) > was) hp.push(tot(g) - was); was = tot(g); }
  assert.ok(Math.abs(hp[1] / hp[0] - 1) < 0.02); assert.ok(Math.abs(hp[2] / hp[0] - 1.6) < 0.03); assert.ok(Math.abs(hp[3] / hp[0] - 1) < 0.02);
  assert.ok(h.wk.step >= 0);
});

test('분노 — 잃은 체력 ÷ 최대 × 200 · 단계 · 100 이면 15초 고정 뒤 0', () => {
  const g = world(), h = g.heroes[0];
  wukongHurt(h, h.max * 0.1); assert.ok(Math.abs(h.wk.rage - 20) < 1e-6);
  assert.deepEqual([0, 25, 50, 75, 100].map(wkTier), [0, 1, 2, 3, 4]);
  h.wk.rage = 0; rpgSandboxHit(g, 0, 0.08); assert.ok(h.wk.rage > 5 && h.wk.rage <= 30, `시험 타격 ${h.wk.rage}`);
  wukongRage(h, 500); assert.equal(h.wk.rage, 100); assert.equal(h.wk.maxT, 15);
  run(g, 5); wukongRage(h, 50); assert.ok(h.wk.maxT < 10.1, '맞아도 늘지 않는다'); assert.equal(h.wk.rage, 100);
  run(g, 10.1); assert.equal(h.wk.rage, 0); assert.equal(h.wk.maxT, 0);
  h.wk.rage = 60; h.wk.calm = 0; run(g, 7.9); assert.equal(h.wk.rage, 60); run(g, 2.1); assert.ok(Math.abs(h.wk.rage - 54) < 0.5, `초당 3 ${h.wk.rage}`);
  h.wk.rage = 100; h.wk.maxT = 9; wukongDown(h); assert.equal(h.wk.rage, 0); assert.equal(h.wk.maxT, 0);
});

test('분노 공격력 0 · 10 · 20 · 30 · 40% 는 가장 높은 단계 하나만', () => {
  for (const [rage, up2] of [[25, 1.1], [100, 1.4]]) assert.ok(Math.abs(dmg('slab', { rage }) / UNIT / (720 * up2 + (rage >= 75 ? 180 * up2 : 0)) - 1) < 0.01, `분노 ${rage}`);
});

test('강화 — 정한 분노부터 더 세고, 먼 적 · 뒤쪽만 노리는 강화는 한 명 피해가 그대로다', () => {
  const up2 = (r) => 1 + WK_RAGE.tiers[wkTier(r)][1], k = (s, r) => dmg(s, { rage: r }) / UNIT / up2(r);
  const near = (a, b, m) => assert.ok(Math.abs(a - b) < b * 0.01, `${m} ${a} ≠ ${b}`);
  near(k('pole', 50), 540, '여의만봉'); near(k('combo', 50), 600, '칠십이변'); near(k('whirl', 50), 800, '질풍회천'); near(k('chase', 75), 1000, '축지난무');
  near(k('cloud', 50), 960, '근두운'); near(k('clone', 75), 1050, '신외신법'); near(k('sky', 75), 2000, '천궁대란'); near(k('ult', 100), 3750, '일봉멸천');
});

test('삼두육비 — 막지 못해도 공격 · 막으면 즉시 · 정밀하면 포효와 분노 20', () => {
  const g = world(), h = g.heroes[0]; put(g, [90, 0]);
  cast(g, 'counter', [h.x + 90, h.y]); run(g, 0.1); const hp = h.hp; rpgSandboxHit(g, 0, 0.08);
  assert.equal(h.hp, hp); run(g, 2); assert.equal(h.wk.rage, WK_COUNTER.rageMax); assert.equal(Math.round(tot(g) / UNIT), 1020);
  const g2 = world(), h2 = g2.heroes[0]; put(g2, [90, 0]);
  cast(g2, 'counter', [h2.x + 90, h2.y]); run(g2, 0.4); rpgSandboxHit(g2, 0, 0.08); run(g2, 2);
  assert.equal(h2.wk.rage, WK_COUNTER.rage); assert.equal(Math.round(tot(g2) / UNIT), 720);
});

test('근두운 — 제자리에서 끝내도 760 · 질주 중 길에 있던 적은 한 번만 · 최대 4초', () => {
  assert.equal(Math.round(dmg('cloud', { go: (g) => { run(g, 0.5); cast(g, 'cloud'); } }) / UNIT), 760);
  const g = world(), h = g.heroes[0], [, far] = put(g, [-600, 0], [260, 0]), hp = far.hp;
  cast(g, 'cloud'); run(g, 0.3); h.hold = ['right']; run(g, 1.2); assert.ok(h.x > 1700, `빠르게 ${h.x}`); const n = h.wk.act.pts.length; assert.ok(n > 5);
  h.hold = []; cast(g, 'cloud'); run(g, 2); assert.equal(h.wk.act, null); assert.equal(Math.round((hp - far.hp) / UNIT), 400);
  assert.ok(WK_CLOUD.max === 4);
});

test('신외신법 — 협공 중 다시 누르면 남은 분신은 60%로 한꺼번에, 마무리는 그대로', () => {
  const v = dmg('clone', { go: (g) => { run(g, 0.5); cast(g, 'clone'); } }) / UNIT;
  assert.ok(Math.abs(v - (110 + 440 * 0.6 + 500)) < 3, `${v}`);
});

test('천근추 — 짧게 떼면 약하고 끝까지 모으면 도착점에 두 번째 충격', () => {
  const quick = dmg('heavy', { go: (g) => { run(g, 0.05); up(g, 'heavy'); } }) / UNIT;
  assert.ok(quick > 495 && quick < 520, `${quick}`);
  const g = world(), h = g.heroes[0], [m] = put(g, [90, 0]); h.wk.rage = 100; h.wk.maxT = 15; cast(g, 'heavy', [m.x, m.y]); run(g, 1.02); assert.equal(h.wk.act.c, 1, '분노 100 은 1초에 완충');
});

test('일봉멸천 — 14.9초에 써도 마지막 바퀴까지 강화가 가고, 등 뒤 적도 똑같이 맞는다', () => {
  const g = world(), h = g.heroes[0], [, back] = put(g, [120, 0], [-150, 0]), hp = back.hp;
  h.wk.rage = 100; h.wk.maxT = 0.1; cast(g, 'ult', [h.x + 120, h.y]); run(g, 0.3); assert.equal(h.wk.rage, 0);
  run(g, 5); assert.equal(Math.round((hp - back.hp) / UNIT), Math.round(3750 * 1.4)); assert.ok(WK_ULT.third.rage === 100);
});

test('대소여의 — 짧게는 전환 · 길게는 공격 · 전환해도 공격 대기는 그대로 · 대기 중 길게 눌러도 형태가 안 바뀐다', () => {
  const g = world(), h = g.heroes[0]; put(g, [90, 0]);
  const tap = () => { cast(g, 'form'); run(g, 0.1); up(g, 'form'); };
  tap(); assert.equal(h.wk.form, 1); assert.equal(h.wk.cd.atk, 0); assert.ok(h.wk.cd.form > 1.8);
  tap(); assert.equal(h.wk.form, 1, '전환 대기 2초');
  run(g, 2); hold(g); assert.equal(h.wk.act.f, 'giant'); assert.equal(h.wk.form, 1); assert.ok(h.wk.cd.atk > 17);
  run(g, 2); tap(); assert.equal(h.wk.form, 2); const t = tot(g); hold(g); run(g, 1);
  assert.equal(h.wk.form, 2, '형태 유지'); assert.equal(tot(g), t, '세 형태가 대기를 함께 쓴다'); assert.ok(h.wk.cd.atk > 10);
});

test('천궁대란 — 입력 없이도 세 번 가로지르고 중앙의 한 명을 다 맞힌다 · 방향을 고르면 그쪽 기둥으로', () => {
  const g = world(), h = g.heroes[0]; put(g, [100, 0]); cast(g, 'sky', [h.x + 100, h.y]); run(g, WK_SKY.drop.at + 0.1); const a = h.wk.act.at;
  h.hold = ['up']; run(g, 0.2); assert.notEqual(h.wk.act.at, a); assert.ok(h.wk.act.cracks[0][3] <= h.wk.act.cracks[0][1] + 1);
});

test('강제 이동 — 사람은 이어서 1.5초까지 · 그 뒤 2초 면역, 허수아비는 밀렸다가 제자리로', () => {
  const g = { t: 0 }, o = {}; let sum = 0;
  while (wukongForce(g, o, 0.5)) { sum += 0.5; g.t += 0.4; }
  assert.ok(sum <= WK_FORCE.cap); g.t += 1; assert.ok(!wukongForce(g, o, 0.2)); g.t += 1.1; assert.ok(wukongForce(g, o, 0.2));
  const w = world(), [m] = put(w, [90, 0]), x = m.x; cast(w, 'pole', [m.x, m.y]); run(w, 0.75); assert.ok(m.x > x + 100, `${m.x - x}`); run(w, 4); assert.equal(m.x, x);
});

test('기본 방어력 80% — 받는 피해는 검사의 1.25배, 바탕 직업과 상관없다', () => {
  assert.ok(Math.abs(wukongTake(world('warrior').heroes[0]) - 1.25) < 1e-9); assert.ok(wukongTake(world('archer').heroes[0]) > 1.2);
});

test('화면 값 · 쓰러지면 기술이 걷힌다', () => {
  const g = world(), h = g.heroes[0]; cast(g, 'heavy', [h.x + 90, h.y]); run(g, 1.5);
  const v = wukongView(h); assert.ok(v.charge > 0.45 && v.charge < 0.55); assert.ok(v.more); wukongDown(h); assert.equal(h.wk.act, null);
});

test('움직이는 몹에게 모든 스킬 · 세 형태를 분노 0 과 100 으로 써도 멈추지 않고, 몹이 판 안에 남는다', () => {
  for (const rage of [0, 100]) for (const { s } of [...WK_SLOTS, { s: 'form' }, { s: 'form' }]) {
    const g = world(), h = g.heroes[0]; sandboxMobs(g, h.map, [[h.x + 80, h.y, 'wolf'], [h.x + 160, h.y + 40, 'boar'], [h.x + 300, h.y, 'goblin']]); assert.equal(g.mobs.filter((m) => m.sb).length, 3); if (rage) wukongRage(h, 100);
    if (s === 'form') hold(g); else cast(g, s, [h.x + 120, h.y]);
    for (let i = 0; i < 330; i++) { rpgStep(g, 1 / 60); if (i % 40 === 20) cast(g, s, [h.x - 90, h.y + 60]); if (i % 40 === 30) up(g, s); }
    for (const o of [h, ...g.mobs.filter((m) => m.map === h.map)]) assert.ok(Number.isFinite(o.x) && Number.isFinite(o.y), s);
  }
});

test('새 1 · 2 · 3번 — 일찍 다시 눌러도 피해가 줄지 않고, 칠십이변은 첫 적을 쫓으며 본래 몸을 숨겼다 돌려준다', () => {
  assert.equal(Math.round(dmg('pole', { go: (g, h, m) => { run(g, 0.05); cast(g, 'pole', [m.x, m.y]); } }) / UNIT), 420);
  assert.equal(Math.round(dmg('slab', { go: (g, h, m) => { run(g, 0.1); cast(g, 'slab', [m.x, m.y]); run(g, 1.05); assert.equal(h.wk.act, null); } }) / UNIT), 720);
  for (const at of [-90, 60, 140]) assert.equal(Math.round(dmg('combo', { at, go: (g, h) => { run(g, 0.3); assert.ok(wukongHidden(h)); run(g, 1.3); assert.ok(!wukongHidden(h)); } }) / UNIT), 600, `거리 ${at}`);
});

test('정해신침 — 바로 걷어차도 1450 이 다 들어가고, 소용돌이가 적을 기둥 쪽으로 끈다', () => {
  assert.equal(Math.round(dmg('pillar', { go: (g, h, m) => { run(g, 0.5); cast(g, 'pillar', [m.x + 90, m.y]); } }) / UNIT), 1450);
  const g = world(), h = g.heroes[0], [m] = put(g, [150, 0]), x = m.x; cast(g, 'pillar', [h.x + 260, h.y]); run(g, 1); assert.ok(m.x > x + 20, `${m.x - x}`);
});

test('일봉멸천 — 봉이 원으로 돌며 지나가는 차례대로 맞고, 반지름 밖은 맞지 않는다', () => {
  const g = world(), h = g.heroes[0], M = put(g, [120, 0], [0, 150], [-150, 0], [0, -150], [600, 0]), hp = M.map((m) => m.hp), first = [];
  cast(g, 'ult', [h.x + 120, h.y]);
  for (let i = 0; i < 90; i++) { rpgStep(g, 1 / 60); M.forEach((m, k) => { if (first[k] === undefined && m.hp < hp[k]) first[k] = i; }); }
  assert.ok(first[0] < first[1] && first[1] < first[2] && first[2] < first[3], `${first}`); assert.equal(first[4], undefined);
});

test('일봉멸천 — 쓰는 동안 걷고 대쉬해도 이어지고 피해가 다 들어간다. 기절하면 끊긴다', () => {
  const g = world(), h = g.heroes[0], [m] = put(g, [60, 0]), x0 = h.x;
  cast(g, 'ult', [m.x, m.y]); rpgInput(g, { cls: 0, kind: 'hold', dir: ['right'] }); run(g, 0.4);
  const x1 = h.x; assert.ok(x1 > x0 + 30, `걷기 ${x1 - x0}`); assert.equal(h.wk.act?.k, 'ult');
  rpgInput(g, { cls: 0, kind: 'hold', dir: [] }); rpgInput(g, { cls: 0, kind: 'dash' }); run(g, 0.3);
  assert.ok(h.x > x1 + 60, `대쉬 ${h.x - x1}`); assert.equal(h.wk.act?.k, 'ult');
  run(g, 5); assert.equal(h.wk.act, null); assert.equal(Math.round(tot(g) / UNIT), 3000);
  h.wk.cd.ult = 0; cast(g, 'ult', [m.x, m.y]); run(g, 0.2); h.cc = { ...h.cc, stun: 1 }; run(g, 0.1); assert.notEqual(h.wk.act?.k, 'ult');
});
