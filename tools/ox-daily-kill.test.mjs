/* 일일 의뢰 마릿수 · 홈 단추로 나가기(12월 6일 사용자 신고)
   - 같은 맵 파티원은 치지 않아도 일일 의뢰 몹 사냥을 한 마리로 센다(경험치를 나눠 받는 사람과 같다)
   - 홈 단추로 나가면(bye home) 서버가 마지막 자리 · 탑 이어 오르기를 0 으로 저장한다. 그냥 끊기면 제자리 그대로 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgFire } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { RpgRoom } from '../server/src/room.js';

function world(n) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = true;
  rpgSyncSeats(g, Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `시험${i}`, hero: { name: `시험${i}`, job: 'warrior', elem: 'flame', gender: 'm' } })));
  for (let i = 0; i < n; i++) rpgJoin(g, i, { name: `시험${i}`, rs: RESET.id, gift: GIFT.id, lv: 50, ts: 0, coins: 0, stats: {}, bag: { oc: 1, w: [], n: 1 } }, `p${i}`);
  return g;
}
function killOne(g, pi) {
  const h = g.heroes[pi];
  const m = g.mobs.find((x) => !x.dead && !x.boss && x.map === 'field');
  h.map = 'field'; h.x = m.x + 20; h.y = m.y; m.hp = 1;
  rpgFire(g, pi, true);
  for (let i = 0; i < 60 && !m.dead; i++) rpgStep(g, 1 / 30);
  rpgFire(g, pi, false);
  return m;
}
const kOf = (h) => (h.bag.oxd ? h.bag.oxd.k : 0);

test('혼자 잡으면 일일 의뢰 몹 사냥이 오른다', () => {
  const g = world(1);
  for (let i = 0; i < 3; i++) assert.ok(killOne(g, 0).dead);
  assert.equal(kOf(g.heroes[0]), 3);
});

test('같은 맵 파티원은 치지 않아도 센다 · 다른 맵 파티원은 세지 않는다', () => {
  const g = world(3);
  const [a, b, c] = g.heroes;
  a.pty = b.pty = c.pty = 7;
  b.map = 'field'; b.x = 3000; b.y = 1200;          // 같은 맵, 치지 않는다
  c.map = 'plaza';                                  // 다른 맵
  killOne(g, 0);
  assert.equal(kOf(a), 1);
  assert.equal(kOf(b), 1);
  assert.equal(kOf(c), 0);
});

// 장부 가짜 — 저장된 기록을 남긴다
function room(saved) {
  const env = { LEDGER: { idFromName: () => 1, get: () => ({ fetch: async (url, init) => {
    const fn = String(url).split('/').pop(), a = JSON.parse(init.body);
    if (fn === 'rpg_srv_save') saved.push(a.p_data);
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  } }) } };
  const r = new RpgRoom({}, env);
  r.start(); r.stop();
  r.seats[0] = { id: 'a1b2c3d4', name: '가', hero: { name: '가', job: 'warrior', elem: 'flame', gender: 'm' } };
  r.publish();
  r.accts.set('a1b2c3d4', { name: '가', tok: 't', base: { name: '가', lv: 1 }, admin: false, look: r.seats[0].hero, savedKey: '', dead: false });
  r.conns.set('a1b2c3d4', { id: 'a1b2c3d4', ws: { send() {}, close() {} }, gone: 0 });
  r.rjoin(r.conns.get('a1b2c3d4'), { cls: 0, data: {} });
  const h = r.g.heroes[0];
  h.map = 'field'; h.x = 600; h.y = 900;            // 사냥터 — 제자리 복귀 대상
  return r;
}
const settle = () => new Promise((res) => setTimeout(res, 20));

test('홈 단추로 나가면 마지막 자리를 남기지 않는다', async () => {
  const saved = [];
  const r = room(saved);
  r.onMessage(r.conns.get('a1b2c3d4'), JSON.stringify({ k: 'bye', d: { home: 1 } }));
  await settle();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].at, 0);
  assert.equal(saved[0].tw, 0);
});

test('그냥 나가면(창 닫기 · 새로 고침) 제자리를 남긴다', async () => {
  const saved = [];
  const r = room(saved);
  r.onMessage(r.conns.get('a1b2c3d4'), JSON.stringify({ k: 'bye' }));
  await settle();
  assert.equal(saved.length, 1);
  assert.ok(Array.isArray(saved[0].at) && saved[0].at[0] === 'field');
});
