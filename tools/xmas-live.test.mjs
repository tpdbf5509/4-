/* 크리스마스 이벤트 스위치 · 화면 저장 지킴(12월 13일) — node --test tools/xmas-live.test.mjs
   XMAS_LIVE 가 false 인 동안은 일반 방(g.test 아님)에서 크리스마스 요청을 받지 않는다. 장부는 화면 저장으로 크리스마스 값을 바꾸지 못한다 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgTrain } from '../src/game/rpg.js';
import { XMAS_LIVE, xmasOn } from '../src/game/xmasLive.js';
import { protectXmas } from '../src/game/santaGift.js';

test('스위치 — 테스트 방은 늘 열림, 일반 방은 XMAS_LIVE 를 따른다', () => {
  assert.equal(xmasOn({ test: 1 }), true);
  assert.equal(xmasOn({}), XMAS_LIVE);
  const g = makeWorld();
  rpgSyncSeats(g, [{ id: 'x0', name: '눈', hero: { name: '눈', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '눈', lv: 10 }, 'x0');
  const h = g.heroes[0]; h.bag.xs = 100;
  assert.equal(rpgTrain(g, 0, { op: 'xmas', act: 'ornBuy', n: 1 }), XMAS_LIVE);
});
test('화면 저장 — 양말 · 보관함 · 트리 · 펫 · 장신구는 장부 값 그대로', () => {
  const old = { bag: { xs: 10, xm: { orn: 2 }, pt: { o: 1 } } };
  const r = protectXmas({ bag: { xs: 999999, xm: { orn: 99 }, xt: { o: 20 }, w: [1] } }, old);
  assert.deepEqual([r.bag.xs, r.bag.xm, r.bag.pt, r.bag.xt, r.bag.w], [10, { orn: 2 }, { o: 1 }, undefined, [1]]);
  assert.equal(protectXmas({ bag: { xs: 5 } }).bag.xs, undefined);   // 새 계정
});
