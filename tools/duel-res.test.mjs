import test from 'node:test';
import assert from 'node:assert/strict';
import { DUEL_RES, newDuelRes, stepDuelRes } from '../src/game/duelRes.js';
const run = (s, on, ms, sec) => { let k; for (let t = 0; t < sec; t += ms / 1000) k = stepDuelRes(s, on, ms, ms / 1000); return k; };
test('결투가 끊길 때만 선명도를 낮추고 나가면 되돌린다', () => {
  const s = newDuelRes();
  assert.equal(run(s, true, 16.7, 10), 1);              // 빠른 기기는 그대로
  assert.equal(run(s, false, 40, 10), 1);               // 결투장 밖은 느려도 그대로
  assert.equal(run(s, true, 40, 0.5), 1); assert.equal(run(s, true, 17, 0.5), 1); assert.equal(run(s, true, 40, 0.7), 1);   // 잠깐 끊긴 것은 세지 않는다
  assert.equal(stepDuelRes(s, true, 40, 30), 1);        // 다른 탭에 다녀온 긴 한 프레임
  assert.equal(run(s, true, 40, 1.5), DUEL_RES.k);
  assert.equal(run(s, true, 16.7, 20), DUEL_RES.k);     // 결투 중에는 오르내리지 않는다
  assert.equal(run(s, false, 16.7, 0.1), 1);
});
