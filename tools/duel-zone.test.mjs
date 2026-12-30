/* 결투 5분 · 3분 뒤 좁아지는 결투장 · 원거리 히든 직업 결투 평타(12월 5일 사용자).
   node --test tools/duel-zone.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, rpgPack, rpgApply, DUEL, MAPS } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { duelZoneK } from '../src/game/duel.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { unlockEngineer } from '../src/game/engineerJob.js';
import { unlockWyvern } from '../src/game/wyvernJob.js';
Math.random = () => 0.999;
const near = (a, b, e = 1e-6) => assert(Math.abs(a - b) < e, `${a} != ${b}`);
const run = (g, t) => { for (let n = 0; n < Math.round(t / .01); n++) rpgStep(g, .01); };
function setup() {
  const g = makeWorld(); g.out = [];
  const seats = [0, 1].map((i) => ({ id: `z${i}`, name: `결${i}`, hero: { name: `결${i}`, job: i ? 'mage' : 'archer', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 400, ts: 0, stats: { str: 100, int: 100, hp: 200 }, bag: { oc: 1, w: [], n: 1 } }, s.id));
  g.mobs = [];
  assert(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + .02);
  return { g, h: g.heroes[0], o: g.heroes[1] };
}
test('제한 시간 5분 · 3분까지 원래 크기 · 4분 30초에 35%', () => {
  assert.equal(DUEL.time, 300);
  const h = { dph: 2, duelSize: 1 };
  for (const [past, k] of [[0, 1], [180, 1], [225, 0.675], [270, 0.35], [300, 0.35]]) { h.dtl = 300 - past; near(duelZoneK(h), k); }
  near(duelZoneK({ dph: 2, duelSize: 2, dtl: 270 }), 0.35);   // 2대2 는 지난 시간
  assert.equal(duelZoneK({ dph: 1, dtl: 2 }), 1);
  assert.equal(duelZoneK({ dph: 3, dtl: 1 }), 1);
});
test('좁아진 벽이 가만히 선 사람을 안으로 밀고 관전 화면도 같은 크기다', () => {
  const { g, h } = setup();
  const d = g.duels[0], R = MAPS.arena.rings[d.ring];
  h.x = R.x + R.rx * 0.9; h.y = R.y;
  d.t = DUEL.time - 250; run(g, .05);
  const k = duelZoneK(h);
  assert(k < 0.6 && k > 0.4, `k ${k}`);
  assert(h.x - R.x <= R.rx * k, `밀려남 ${h.x - R.x} / ${R.rx * k}`);
  assert(g.out.some((m) => /좁아집니다/.test(m.text || JSON.stringify(m))), '알림');
  const g2 = makeWorld(); rpgApply(g2, structuredClone(rpgPack(g)));
  const c = g2.heroes[0];
  near(duelZoneK(c), k, 0.01);
});
test('원거리 히든 직업(엔지니어) 결투 평타 한 대 한도는 6%', () => {
  const { g, h, o } = setup();
  g.heroes.filter(Boolean).forEach((q, i) => { q.x = R0(g) + i * 150; q.inv = 0; q.calm = 0; q.auto = 0; q.fire = 0; });
  h.buff = 100; h.buffAmt = 100000; h.look = [1, 0]; h.dir = 1;
  unlockEngineer(h, { lv: 200, tr: [[0, 0], [0, 0], [0, 0]] }); rpgStep(g, .01);
  h.en.oc = 0; h.en.power = 10; h.cd = 0;
  const hp = o.hp;
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); rpgStep(g, .01); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, .6);
  near(hp - o.hp, o.max * DUEL.rangedBasic.pct, 1e-3);
});
const R0 = (g) => MAPS.arena.rings[g.duels[0].ring].x - 75;
test('와이번 나이트 결투 평타는 피해와 상한에 직업 배율이 곱해진다', () => {
  near(DUEL.jobMul.wyvern, 1.05 * 1.15);
  const hit = (wyv) => {
    const { g, h, o } = setup();
    g.heroes.filter(Boolean).forEach((q, i) => { q.x = R0(g) + i * 100; q.inv = 0; q.calm = 0; q.auto = 0; q.fire = 0; });
    if (wyv) { unlockWyvern(h, { lv: 200, tr: [[0, 0], [0, 0], [0, 0]] }); rpgStep(g, .01); } h.buff = 100; h.buffAmt = 100000; h.look = [1, 0]; h.dir = 1; h.cd = 0;
    const hp = o.hp;
    rpgInput(g, { cls: 0, kind: 'fire', dir: true }); rpgStep(g, .01); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, .6);
    return (hp - o.hp) / o.max;
  };
  near(hit(0), DUEL.basicPct, 1e-3);
  near(hit(1), DUEL.basicPct * DUEL.jobMul.wyvern, 1e-3);
});
test('완전 충전 염룡일섬에 맞은 결투 상대는 기절하지 않는다(12월 30일)', () => {
  const { g, h, o } = setup();
  [h, o].forEach((q, i) => { q.x = R0(g) + i * 110; q.inv = 0; q.auto = 0; q.fire = 0; });
  unlockWyvern(h, { lv: 200, tr: [[50, 0], [50, 0], [50, 0]] }); rpgStep(g, .01);
  h.wy.blood = 100; h.look = [1, 0]; h.dir = 1;
  const press = (phase) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 'slash', phase }, aim: [1, 0], pt: [o.x, o.y] });
  let stop = 0, sum = 0;
  const go = (t) => { for (let n = 0; n < Math.round(t / .01); n++) { o.hp = o.max; rpgStep(g, .01); sum += o.max - o.hp; stop = Math.max(stop, o.cc?.stun || 0); } };
  press('start'); go(8.1); press('release'); go(1);
  assert(sum > 0, '맞았다'); assert.equal(stop, 0);
});
