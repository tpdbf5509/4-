/* 길드 광장 4대4 결투(12월 22일 사용자).  node --test tools/guild-duel.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, rpgGuild, rpgPack, rpgApply, rpgPromote, DUEL, MAPS } from '../src/game/rpg.js';
import { DUEL_TEAM, duelOpponents, duelZoneK, hallTeam } from '../src/game/duel.js';
import { RESET, GIFT } from '../src/game/itemData.js';
const run = (g, t) => { for (let n = 0; n < Math.round(t / .02); n++) rpgStep(g, .02); };
function setup(n = 8) {
  const g = makeWorld(); g.out = []; g.mySeat = 0;
  const seats = Array.from({ length: n }, (_, i) => ({ id: `q${i}`, name: `사${i}`, hero: { name: `사${i}`, job: 'archer', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => {
    rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 400, ts: 0, stats: { str: 100, int: 100, hp: 200 }, bag: { oc: 1, w: [], n: 1 } }, s.id);
    g.heroes[i].auto = 0;
    rpgGuild(g, i, { op: 'sync', state: { id: i < 4 ? 'ga' : 'gb', name: i < 4 ? '가람' : '나래', level: 0, used: 0 } });
    assert(rpgGuild(g, i, { op: 'hall' }));
  });
  return { g, seats, H: g.heroes };
}
const said = (g, who, re) => g.out.some((o) => o.k === 'sys' && o.who === who && re.test(o.msg));
function start() { const f = setup(); assert(rpgDuel(f.g, 0, { op: 'ask', to: 4, size: 4 })); assert(rpgDuel(f.g, 6, { op: 'accept' })); return f; }

test('상대 넷 모두에게 신청이 가고 한 명이 수락하면 여덟 명이 두 팀으로 들어간다', () => {
  const { g, H } = setup();
  assert(rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 }));
  for (let i = 4; i < 8; i++) assert.equal(H[i].duelInv.size, 4);
  assert(rpgDuel(g, 6, { op: 'accept' }));
  const R = MAPS.arena.rings[g.duels[0].ring];
  for (let i = 0; i < 8; i++) {
    const h = H[i];
    assert.equal(h.map, 'arena'); assert.equal(h.duelSize, 4); assert.equal(h.duelInv, null); assert(h.duelColor >= 0);
    assert(Math.hypot((h.x - R.x) / R.rx, (h.y - R.y) / R.ry) < 1, '칸 안에서 시작');
    assert.equal(h.duelTeam === H[0].duelTeam, i < 4);
  }
  run(g, DUEL.ready + DUEL_TEAM.rollT + .1);
  assert.deepEqual(duelOpponents(g, H[0]).map((o) => o.pi), [4, 5, 6, 7]);
});
test('사람이 모자라거나 광장에 없거나 같은 길드면 까닭을 알리고 막는다', () => {
  const { g, H } = setup();
  assert(!rpgDuel(g, 0, { op: 'ask', to: 1, size: 4 })); assert(said(g, 0, /서로 다른 길드/));
  H[7].map = 'field';
  assert(!rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 })); assert(said(g, 0, /나래 길드원 4명이.*지금 3명/));
  H[7].map = H[4].map; H[1].map = 'plaza';
  assert(!rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 })); assert(said(g, 0, /가람 길드원 4명이.*지금 3명/));
  assert.equal(g.duels.length, 0);
});
test('신청 뒤 한 명이 자리를 떠나면 수락이 막히고 한 명이 거절하면 모두 거절이다', () => {
  const { g, H } = setup(), hall = H[2].map;
  rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 });
  H[2].map = 'plaza'; assert(!rpgDuel(g, 5, { op: 'accept' })); H[2].map = hall;
  assert(rpgDuel(g, 6, { op: 'decline' }));
  for (let i = 4; i < 8; i++) assert.equal(H[i].duelInv, null);
});
test('세 명이 쓰러져도 이어지고 넷이 모두 쓰러지면 끝나 저마다 길드 광장으로 돌아온다', () => {
  const { g, H } = setup(), halls = H.slice(0, 8).map((h) => h.map);
  rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 }); rpgDuel(g, 4, { op: 'accept' });
  run(g, DUEL.ready + DUEL_TEAM.rollT + .1);
  for (const i of [4, 5, 6]) { H[i].down = 9; H[i].hp = 0; }
  run(g, .1); assert.equal(g.duels[0].phase, 'fight'); assert.equal(hallTeam(g, 'ga').length, 0);
  H[7].down = 9; H[7].hp = 0; run(g, .1); assert.equal(g.duels[0].phase, 'end');
  for (let i = 0; i < 4; i++) assert(H[i].honor > 0);
  for (let i = 4; i < 8; i++) assert.equal(H[i].honor || 0, 0);
  run(g, DUEL.end + .2);
  assert.deepEqual(H.slice(0, 8).map((h) => h.map), halls); assert.equal(g.duels.length, 0);
  assert(H.slice(0, 8).every((h) => h.duelTeam === undefined && h.dvs === -1 && h.down === 0));
});
test('시간 제한 없이 이어지고 3분 뒤 좁아지며 스냅샷 · 방장 승계 뒤에도 팀이 남는다', () => {
  const { g } = start(); run(g, DUEL.ready + DUEL_TEAM.rollT + .1);
  g.duels[0].t = DUEL.time + 60; run(g, .1);
  assert.equal(g.duels[0].phase, 'fight'); assert(Math.abs(duelZoneK(g.heroes[0]) - DUEL.shrink.min) < 1e-6);
  const c = makeWorld(); c.mySeat = 5; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  assert.equal(c.heroes[7].duelSize, 4); assert.deepEqual(duelOpponents(c, c.heroes[5]).map((o) => o.pi), [0, 1, 2, 3]);
  rpgPromote(c); assert.equal(c.duels.length, 1); assert.equal(c.heroes[5].map, 'arena');
});
