/* 길드 광장 4대4 결투(12월 22일 사용자).  node --test tools/guild-duel.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, rpgGuild, rpgPack, rpgApply, rpgPromote, DUEL, MAPS } from '../src/game/rpg.js';
import { duelOpponents, duelSide, voteOf, voteWinner, roomOf, roomWhy, duelZoneK, hallTeam } from '../src/game/duel.js';
import { ringSpeed, blockUp } from '../src/game/duelMapData.js';
import { RPG, blocksOf } from '../src/game/rpg.js';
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
function start() { const f = setup(); assert(rpgDuel(f.g, 0, { op: 'ask', to: 4, size: 4 })); assert(rpgDuel(f.g, 6, { op: 'accept' })); run(f.g, DUEL.voteT + .05); return f; }

test('상대 넷 모두에게 신청이 가고 한 명이 수락하면 여덟 명이 두 팀으로 들어간다', () => {
  const { g, H } = setup();
  assert(rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 }));
  for (let i = 4; i < 8; i++) assert.equal(H[i].duelInv.size, 4);
  assert(rpgDuel(g, 6, { op: 'accept' })); run(g, DUEL.voteT + .05);
  const R = MAPS.arena.rings[g.duels[0].ring];
  for (let i = 0; i < 8; i++) {
    const h = H[i];
    assert.equal(h.map, 'arena'); assert.equal(h.duelSize, 4); assert.equal(h.duelInv, null); 
    assert(Math.hypot((h.x - R.x) / R.rx, (h.y - R.y) / R.ry) < 1, '칸 안에서 시작');
    assert.equal(h.duelTeam === H[0].duelTeam, i < 4);
  }
  run(g, DUEL.ready + .1);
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
  run(g, DUEL.voteT + DUEL.ready + .1);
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
  const { g } = start(); run(g, DUEL.ready + .1);
  g.duels[0].t = DUEL.time + 60; run(g, .1);
  assert.equal(g.duels[0].phase, 'fight'); assert(Math.abs(duelZoneK(g.heroes[0]) - DUEL.shrink.min) < 1e-6);
  const c = makeWorld(); c.mySeat = 5; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  assert.equal(c.heroes[7].duelSize, 4); assert.deepEqual(duelOpponents(c, c.heroes[5]).map((o) => o.pi), [0, 1, 2, 3]);
  rpgPromote(c); assert.equal(c.duels.length, 1); assert.equal(c.heroes[5].map, 'arena');
});

/* 맵 투표(12월 28일 사용자) */
test('수락하면 맵을 투표하고 표가 가장 많은 맵에서 시작한다. 다 고르면 일찍 끝난다', () => {
  const { g, H } = setup(), rings = MAPS.arena.rings, k = rings.findIndex((r) => r.theme === 'lava');
  rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 }); assert(rpgDuel(g, 5, { op: 'accept' }));
  assert.equal(g.duels[0].phase, 'vote'); assert(H.slice(0, 8).every((h) => h.map !== 'arena' && h.dvs === -1 && voteOf(g, h)));
  assert(!rpgDuel(g, 0, { op: 'vote', ring: 0 }), '1대1 칸은 못 고른다'); assert(!rpgDuel(g, 0, { op: 'giveup' }));
  assert(!rpgDuel(g, 1, { op: 'ask', to: 6 }), '투표 중에는 다른 결투를 못 건다');
  for (let i = 0; i < 8; i++) assert(rpgDuel(g, i, { op: 'vote', ring: i < 3 ? k + 1 : k }));
  const c = makeWorld(); c.mySeat = 5; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g)))); assert.equal(voteOf(c, c.heroes[5]).votes[5], k);
  run(g, DUEL.voteEnd + .1);
  assert.equal(g.duels.length, 1); assert.equal(g.duels[0].ring, k); assert(H.slice(0, 8).every((h) => h.map === 'arena' && h.ring === k));
});
test('투표 중 한 명이 길드 광장을 떠나면 취소되고 명예는 그대로다. 같은 표는 그 가운데서만 뽑는다', () => {
  const { g, H } = setup(); rpgDuel(g, 0, { op: 'ask', to: 4, size: 4 }); rpgDuel(g, 5, { op: 'accept' }); run(g, 1);
  H[2].map = 'plaza'; run(g, .1);
  assert.equal(g.duels.length, 0); assert(said(g, 6, /취소/)); assert(H.slice(0, 8).every((h) => !(h.honor > 0)));
  assert.deepEqual([0, .6, .99].map((r) => voteWinner([4, 5, 6, 7], { 0: 5, 1: 7 }, () => r)), [5, 7, 7]);
  assert.equal(voteWinner([4, 5, 6, 7], {}, () => .3), 5);
});

/* 커스텀 방(12월 28일 사용자) */
const room = (g, i, what, more) => rpgDuel(g, i, { op: 'room', do: what, ...more });
test('커스텀 방 — 2대4 로 싸우고 명예는 그대로며 끝나면 방이 남는다', () => {
  const { g, H } = setup(), rings = MAPS.arena.rings, k = rings.findIndex((r) => r.theme === 'forest');
  H[0].map = 'plaza';                                  // 길드 광장이 아니어도 된다
  assert(room(g, 0, 'make')); assert(!room(g, 0, 'make')); const id = roomOf(g, H[0]).id;
  assert(room(g, 0, 'invite', { to: 4 })); assert.equal(roomOf(g, H[0]).inv[0].pi, 4); assert(!room(g, 0, 'invite', { to: 5 }), '연달아 초대는 5초 간격');
  assert(room(g, 4, 'join', { id, team: 0 }));
  for (const i of [1, 2, 3, 5]) assert(room(g, i, 'join', { id, team: 1 }));
  assert(!room(g, 6, 'join', { id, team: 1 }), '한 팀은 넷까지'); assert(!room(g, 1, 'start')); assert(!room(g, 0, 'map', { ring: 0 }));
  assert(room(g, 0, 'map', { ring: k })); assert(room(g, 0, 'start')); run(g, DUEL.ready + .1);
  assert(H.slice(0, 6).every((h) => h.map === 'arena' && h.ring === k)); assert.deepEqual(duelOpponents(g, H[0]).map((o) => o.pi), [1, 2, 3, 5]);
  assert.equal(duelSide(H[4], H[0]).foe, false); assert(!room(g, 6, 'join', { id, team: 0 }), '싸우는 중에는 못 들어온다');
  for (const i of [0, 4]) { H[i].down = 9; H[i].hp = 0; }
  run(g, DUEL.end + .3);
  assert(H.slice(0, 6).every((h) => h.dvs === -1 && h.map !== 'arena' && !(h.honor > 0) && !h.rec.pvp));
  assert.equal(roomOf(g, H[5]).members.length, 6); run(g, .05); assert.equal(roomOf(g, H[5]).busy, false);
  room(g, 0, 'leave'); assert.equal(roomOf(g, H[4]).host, 4);
});
test('커스텀 방 — 훈련장에서도 시작되고 못 할 때는 까닭을 알린다', () => {
  const { g, H } = setup(), E = { map: (id) => MAPS[id], name: (_, i) => `사${i}`, rings: MAPS.arena.rings };
  room(g, 0, 'make'); H[0].map = 'stone1-0'; assert.match(roomWhy(E, g, roomOf(g, H[0])), /밖으로 나온 뒤/); assert(!room(g, 0, 'start'));
  H[0].map = 'train'; assert.equal(roomWhy(E, g, roomOf(g, H[0])), ''); assert(room(g, 0, 'start')); assert.equal(H[0].map, 'arena');
});
test('혼자 연습은 시간이 지나도 끝나거나 좁아지지 않고 나가면 돌아온다', () => {
  const { g, H } = setup(), at = H[0].map;
  room(g, 0, 'make'); room(g, 0, 'join', { id: roomOf(g, H[0]).id, team: 1 }); assert(room(g, 0, 'start'));
  run(g, DUEL.ready + 1); assert.equal(H[0].map, 'arena'); assert.equal(H[0].dph, 2); assert.equal(duelZoneK(H[0]), 1); assert.deepEqual(duelOpponents(g, H[0]), []);
  const c = makeWorld(); c.mySeat = 0; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g)))); rpgPromote(c); assert.equal(c.heroes[0].map, 'arena');
  assert(rpgDuel(g, 0, { op: 'giveup' })); run(g, DUEL.end + .2); assert.equal(H[0].map, at); assert.equal(H[0].dvs, -1);
  room(g, 0, 'leave'); assert.equal(g.duels.length, 0);
});

/* 전용 결투장(12월 28일 사용자) */
test('4대4 는 전용 결투장에서만 열리고 네 곳이 고루 나온다. 보통 칸은 1대1 에 남는다', () => {
  const seen = new Set();
  for (let i = 0; i < 80; i++) seen.add(MAPS.arena.rings[start().g.duels[0].ring].theme);
  assert.deepEqual([...seen].sort(), ['forest', 'lava', 'river', 'temple']);
  const { g } = setup(); rpgDuel(g, 0, { op: 'ask', to: 4 }); rpgDuel(g, 4, { op: 'accept' });
  assert.equal(MAPS.arena.rings[g.duels[0].ring].theme, undefined);
});
test('시작 자리는 막히지 않고 두 팀 땅이 똑같으며 어디서나 상대에게 걸어갈 수 있다', () => {
  assert.equal(RPG.squash, .78);
  const S = 14;
  for (const R of MAPS.arena.rings.filter((q) => q.theme)) {
    const has = (l, x, y) => l.some((b) => Math.hypot(b.x - x, b.y - y) < 14);
    for (const b of R.blocks) assert(has(R.blocks, 2 * R.x - b.x, 2 * R.y - b.y), `${R.name} 반대편에도 구조물`);
    for (const z of R.zones) assert(R.zones.some((q) => q.x === -z.x && (q.y === -z.y || q.y === z.y) && q.k === z.k), `${R.name} 반대편에도 땅`);
    for (const zk of [1, .8, .6, .45, .35]) {
      const B = R.blocks.filter((b) => blockUp(R, b, zk));
      const ok = (x, y) => Math.hypot(x / (R.rx * zk - 20), y / (R.ry * zk - 20)) <= 1 && !B.some((b) => Math.hypot(R.x + x - b.x, (R.y + y - b.y) / RPG.squash) < b.r + 20);
      const all = []; for (let i = -96; i <= 96; i++) for (let j = -56; j <= 56; j++) if (ok(i * S, j * S)) all.push([i, j]);
      const left = new Set(all.map(String)), q = [all[all.length >> 1]]; left.delete(String(q[0]));
      while (q.length) { const [i, j] = q.pop(); for (const p of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (left.delete(String(p))) q.push(p); }
      assert(left.size < all.length * .005, `${R.name} ${zk} 갇힌 땅 ${left.size}`);
      if (zk === 1) for (const n of [1, 2, 3, 4]) for (let i = 0; i < n * 2; i++) assert(ok((i < n ? -1 : 1) * R.spawn, (i % n - (n - 1) / 2) * 130), `${R.name} 시작 자리`);
    }
  }
});
test('구조물이 걷는 길을 막고 빙판은 빠르게 늪은 느리게 걷고 줄어든 벽에 닿은 구조물은 사라진다', () => {
  const { g, H } = start(), rings = MAPS.arena.rings, k = rings.findIndex((r) => r.theme === 'river'), R = rings[k], h = H[0];
  g.heroes.forEach((o) => { if (o && o.loaded) o.ring = k; }); g.duels[0].ring = k; run(g, DUEL.ready + .1);
  h.x = R.x - 200; h.y = R.y - 250; h.hold = ['right']; run(g, 2); assert(h.x < R.x, '강을 못 건넌다');
  h.x = R.x - 200; h.y = R.y; run(g, 2); assert(h.x > R.x + 100, '다리로 건넌다'); h.hold = [];
  const fast = R.zones.find((z) => z.k > 1), slow = R.zones.find((z) => z.k < 1);
  assert.equal(ringSpeed(R, { x: R.x + fast.x, y: R.y + fast.y }), fast.k); assert.equal(ringSpeed(R, { x: R.x + slow.x, y: R.y + slow.y }), slow.k);
  const go = (z) => { h.x = R.x + z.x; h.y = R.y + z.y; const x = h.x; h.hold = ['up']; const y = h.y; run(g, .1); h.hold = []; return Math.hypot(h.x - x, h.y - y); };
  assert(go(fast) > go(slow) * 1.6);
  const n = blocksOf(MAPS.arena, h).length; g.duels[0].t = DUEL.time; run(g, .1);
  assert(blocksOf(MAPS.arena, h).length < n / 4);
});
test('4대4 는 보는 사람 기준으로 우리 팀 파랑 상대 빨강이다', () => {
  const { H } = start();
  for (const me of [H[0], H[5]]) for (let i = 0; i < 8; i++) assert.equal(duelSide(H[i], me).foe, (i < 4) !== (me.pi < 4));
  assert.notEqual(duelSide(H[0], H[0]).c, duelSide(H[4], H[0]).c); assert.equal(duelSide({ map: 'plaza' }, H[0]), null);
});
