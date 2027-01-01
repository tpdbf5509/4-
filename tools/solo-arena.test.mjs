// 솔로 아레나 규칙 시험 — node --test tools/solo-arena.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply, rpgPromote, MAPS } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { SOLO, SOLO_MAPS, SOLO_ZONE, soloBlocks } from '../src/game/soloData.js';

let Q = 0;
const inp = (g, kind, dir) => rpgInput(g, { cls: 0, kind, dir, q: ++Q });
const SEAT = [{ id: 'p0', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm', elem: 'flame' } }];
function world(on = true) {
  const g = makeWorld(); g.out = []; g.test = on; g.wb.lastHour = Infinity; g.mobs = [];
  rpgSyncSeats(g, SEAT);
  rpgJoin(g, 0, { name: '시험', rs: RESET.id, gift: GIFT.id, lv: 300, ts: 0, coins: 1000, stats: { str: 100, int: 0, hp: 100, cdmg: 0, crit: 0 }, bag: { oc: 1, n: 2, w: [], e: 0, s: {} } }, 'p0');
  return g;
}
const step = (g, sec) => { for (let i = 0; i < sec * 30; i++) rpgStep(g, 1 / 30); };
// 경기를 시작해 상대를 떼어 놓는다 — 점수는 손으로 넣어 본다
function play(md, x = {}) {
  const g = world(), h = g.heroes[0];
  inp(g, 'solo', { op: 'start', md, mp: 0, fo: 0, lv: 0, ...x }); inp(g, 'solo', { op: 'tac', tc: x.tc || 0 }); step(g, SOLO.count + 0.1);
  assert.equal(h.sa.ph, 2);
  const foe = g.mobs.find((m) => m.sa === 1);
  const calm = () => { foe.stun = 9; foe.ccOn = 1; foe.ccEnd = g.t + 99; foe.x = 1500; foe.y = 600; };
  calm(); return { g, h, S: h.sa, foe, calm };
}

test('테스트 서버에서만, 안전한 곳에서만 들어간다', () => {
  const g = world(false); inp(g, 'solo', { op: 'start', md: 0, mp: 0, fo: 0, lv: 1 }); assert.ok(!g.heroes[0].sa);
  const g2 = world(), h = g2.heroes[0]; h.map = Object.keys(MAPS).find((k) => !MAPS[k].safe && !MAPS[k].solo); inp(g2, 'solo', { op: 'start', md: 0, mp: 0, fo: 0, lv: 1 }); assert.ok(!h.sa);
  h.map = 'plaza';
  for (const bad of [null, 'x', { op: 'start' }, { op: 'start', md: 9, lv: 0 }, { op: 'start', md: 0, lv: 'a' }]) { inp(g2, 'solo', bad); assert.ok(!h.sa); }
});
test('맵은 좌우가 같고 시작 자리가 막히지 않는다', () => {
  SOLO_MAPS.forEach((M, mi) => {
    const B = soloBlocks(M), has = (x, y) => B.some((b) => Math.abs(b.x - x) < 2 && Math.abs(b.y - y) < 2);
    B.forEach((b) => assert.ok(has(2 * SOLO.cx - b.x, b.y), `${mi} ${b.k} ${b.x},${b.y}`));
    for (const s of [-1, 1]) assert.ok(B.every((b) => Math.hypot(b.x - SOLO.cx - s * SOLO.spawn, b.y - SOLO.cy) > b.r + 30));
  });
});
test('전술을 고르지 않으면 15초 뒤 기본형으로 시작하고 카운트 동안은 못 움직인다', () => {
  const g = world(), h = g.heroes[0]; inp(g, 'solo', { op: 'start', md: 0, mp: 0, fo: 0, lv: 1 });
  inp(g, 'hold', ['right']); const x = h.x; step(g, SOLO.pick + 0.2); assert.equal(h.sa.ph, 1); assert.equal(h.sa.tc, 0); assert.equal(h.x, x);
});
test('목표 점수에 닿으면 끝나고 끝난 뒤에는 점수가 늘지 않는다', () => {
  const { g, S } = play(0); S.sp = [2, 0]; S.ac = [1, 0]; rpgStep(g, 1 / 30);
  assert.deepEqual([S.ph, S.rs, S.why], [3, 1, 1]); S.ac = [5, 5]; step(g, 1); assert.deepEqual(S.sp, [3, 0]);
});
test('같은 순간에 함께 닿으면 무승부다', () => { const { g, S } = play(0); S.sp = [2, 2]; S.ac = [1, 1]; rpgStep(g, 1 / 30); assert.deepEqual([S.ph, S.rs], [3, 2]); });
test('시간이 끝나면 점수를 견준다', () => {
  for (const [sp, rs] of [[[1, 0], 1], [[0, 1], 0], [[1, 1], 2]]) { const { g, S } = play(0); S.sp = sp; S.t = 0.01; rpgStep(g, 1 / 30); assert.deepEqual([S.rs, S.why], [rs, 2]); }
});
test('거점 — 혼자면 오르고 함께 있으면 멈추고 40초에 옮긴다', () => {
  const { g, h, S, foe, calm } = play(1), [zx, zy] = SOLO_MAPS[0].zones[0];
  const stay = (sec, both) => { for (let i = 0; i < sec * 30; i++) { calm(); h.x = SOLO.cx + zx; h.y = SOLO.cy + zy; if (both) { foe.x = h.x + 5; foe.y = h.y; } rpgStep(g, 1 / 30); } };
  stay(2); const a = S.sp[0]; assert.ok(Math.abs(a - 2 * SOLO_ZONE.per) < 0.2, `${a}`); assert.equal(S.zs, 1);
  stay(1, true); assert.equal(S.zs, 3); assert.ok(Math.abs(S.sp[0] - a) < 0.1);
  S.t = SOLO.time - 38; rpgStep(g, 1 / 30); assert.equal(S.zw, 1); S.t = SOLO.time - 40; rpgStep(g, 1 / 30); assert.equal(S.z, 1);
});
test('사냥 — 유효 피해가 큰 쪽이 얻고 똑같으면 아무도 못 얻는다', () => {
  const { g, S, calm } = play(2); rpgStep(g, 1 / 30);
  const prey = g.mobs.filter((m) => m.sa === 2); assert.ok(prey.length >= 4);
  const kill = (m, dm) => { calm(); m.dm = dm; m.hp = 0.5; m.stun = 0; m.burn = null; g.mobs.find((o) => o === m).hp = 0.5; return m; };
  // 상대가 마지막 한 대를 쳐도 내가 더 많이 깎았으면 내 점수다
  return import('../src/game/soloArena.js').then(({ soloKill }) => {
    const E = { fx() {}, say() {} };
    soloKill(E, g, kill(prey[0], [10, 4])); assert.deepEqual(S.ac, [1, 0]);
    soloKill(E, g, kill(prey[1], [4, 10])); assert.deepEqual(S.ac, [1, 1]);
    soloKill(E, g, kill(prey[2], [5, 5])); assert.deepEqual(S.ac, [1, 1]);
  });
});
test('쓰러지면 상대 1점, 3초 뒤 돌아오고 벌점은 없다', () => {
  const { g, h, S, foe } = play(0), coins = h.coins, xp = h.xp; h.hp = 1; S.gd = 0; foe.x = h.x + 40; foe.y = h.y; foe.stun = 0; foe.ccFree = 0; foe.ccOn = 0; foe.gd = 0; h.inv = 0;
  for (let i = 0; i < 300 && !(h.down > 0); i++) { h.hp = Math.min(h.hp, 1); rpgStep(g, 1 / 30); }
  assert.ok(h.down > 0); assert.equal(S.sp[1], 1); step(g, SOLO.respawn + 0.2);
  assert.ok(!(h.down > 0)); assert.equal(h.hp > 1, true); assert.equal(h.map, S.map); assert.deepEqual([h.coins, h.xp], [coins, xp]);
});
test('나가면 자리와 체력이 그대로 돌아오고 상대가 치워진다', () => {
  const g = world(), h = g.heroes[0]; h.hp = Math.round(h.max * 0.5); const was = [h.map, Math.round(h.x), Math.round(h.y)], xp = h.xp, coins = h.coins;
  inp(g, 'solo', { op: 'start', md: 2, mp: 1, fo: 2, lv: 2 }); inp(g, 'solo', { op: 'tac', tc: 3 }); step(g, 6); inp(g, 'solo', { op: 'leave' });
  assert.deepEqual([h.map, Math.round(h.x), Math.round(h.y)], was); assert.ok(Math.abs(h.hp / h.max - 0.5) < 0.02, `${h.hp / h.max}`);
  assert.ok(!h.sa && !g.mobs.some((m) => m.sa)); assert.deepEqual([h.xp, h.coins], [xp, coins]);
});
test('다시 하기는 같은 조건이다', () => {
  const { g, h, S } = play(0, { mp: -1, fo: -1, lv: 2 }); S.sp = [3, 0]; rpgStep(g, 1 / 30); inp(g, 'solo', { op: 'again' });
  assert.deepEqual([h.sa.ph, h.sa.mp, h.sa.fo, h.sa.lv, h.sa.sp], [0, S.mp, S.fo, 2, [0, 0]]);
});
test('손님 화면도 경기 상태와 상대를 받고, 승계하면 경기가 무효가 된다', () => {
  const { g, S } = play(1, { fo: 3 }); S.sp = [4, 7];
  const c = makeWorld(); c.test = true; rpgSyncSeats(c, SEAT); rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g)))); const q = c.heroes[0].sa;
  assert.deepEqual([q.md, q.fo, q.ph, q.sp, q.map], [1, 3, 2, [4, 7], S.map]); assert.ok(c.mobs.some((m) => m.sa === 1 && m.own === 0 && m.ty0 === 3));
  rpgPromote(c); rpgStep(c, 1 / 30); assert.ok(!c.heroes[0].sa); assert.ok(!MAPS[c.heroes[0].map].solo); assert.ok(!c.mobs.some((m) => m.sa));
});
