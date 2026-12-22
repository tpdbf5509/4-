// 결투 시작 상태 — 쿨타임 0 · 체력과 직업 자원 가득, 끝나면 예전 대기가 이어진다(12월 22일 사용자)
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgDuel, wsOf, DUEL } from '../src/game/rpg.js';
import { asOf } from '../src/game/advance.js';
import { RESET, GIFT } from '../src/game/itemData.js';

function world(n) {
  const g = makeWorld(); g.out = [];
  const seats = Array.from({ length: n }, (_, i) => ({ id: `u-${i}`, name: `사람${i}`, hero: { name: `사람${i}`, job: 'warrior', elem: 'frost', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 100, ts: 0, bag: { oc: 1 } }, s.id));
  g.mobs = [];
  g.heroes.forEach((h) => { if (h) h.auto = 0; });
  return g;
}
const run = (g, sec) => { for (let t = 0; t < sec; t += 0.05) rpgStep(g, 0.05); };
function tire(h) {                                 // 스킬을 모두 쓰고 다친 상태
  h.hp = 1; h.sk = 20; h.dashCd = 9; h.scd = { ...(h.scd || {}), firstaid: 100 };
  wsOf(h).wcd = 200;
  Object.assign(asOf(h), { cd: 60, ucd: 90, rl: 2, ammo: 0 });
}
const waits = (h) => [h.sk, h.dashCd, h.scd.firstaid, h.ws.wcd, h.as.cd, h.as.ucd, h.as.rl];

for (const size of [1, 2]) test(`${size}대${size} — 모두 새것으로 시작하고 끝나면 남은 대기가 이어진다`, () => {
  const n = size * 2, g = world(n), hs = g.heroes.slice(0, n);
  if (size === 2) { hs[0].pty = hs[1].pty = 1; hs[2].pty = hs[3].pty = 2; }
  hs.forEach(tire);
  assert.ok(rpgDuel(g, 0, { op: 'ask', to: size, size }));
  assert.ok(rpgDuel(g, size, { op: 'accept' }));
  hs.forEach((h) => { assert.ok(waits(h).every((v) => v === 0), waits(h).join()); assert.equal(h.hp, h.max); });
  hs[0].ws.wcd = 5;                                // 준비하는 사이 걸린 대기(끝난 연계)도 싸움 시작에 비운다
  run(g, DUEL.ready + (size === 2 ? 2.4 : 0) + 0.2);
  hs.forEach((h) => { assert.equal(h.dph, 2); assert.equal(h.ws.wcd, 0); assert.equal(h.hp, h.max); assert.equal(h.as.ammo, -1); });
  hs[0].ws.wcd = 300;                              // 결투 중에 쓴 더 긴 대기는 줄지 않는다
  assert.ok(rpgDuel(g, 0, { op: 'giveup' }));
  run(g, DUEL.end + 0.2);
  hs.forEach((h) => assert.equal(h.dph, 0));
  assert.ok(hs[0].ws.wcd > 290);
  assert.ok(hs[1].ws.wcd > 185 && hs[1].ws.wcd < 196, String(hs[1].ws.wcd));   // 200 에서 지난 시간만큼
  assert.ok(hs[1].scd.firstaid > 85);
});

test('직업 자원 · 과열 · 탈진 — 히든 직업마다 대기 0', async () => {
  const src = (await import('node:fs')).readFileSync(new URL('../src/game/rpg.js', import.meta.url), 'utf8');
  const names = [...src.match(/const CD_STATES = \[(.*?)\]/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]);
  const g = world(2), h = g.heroes[0];
  names.forEach((k) => { h[k] = { cd: k === 'spec' ? [9, 9] : { a: 9, b: 9 } }; });
  const refs = names.map((k) => h[k].cd);
  h.en.lock = 5; h.en.heat = 80; h.wm.away = { 0: 3 }; h.bd.rg = { k: 2, t: 20 };
  rpgDuel(g, 0, { op: 'ask', to: 1 }); assert.ok(rpgDuel(g, 1, { op: 'accept' }));
  refs.forEach((cd, i) => assert.ok(Object.values(cd).every((v) => v === 0), names[i]));
  assert.equal(h.en.lock, 0); assert.equal(h.en.heat, 0); assert.deepEqual(h.wm.away, {}); assert.equal(h.bd.rg, null);
});
