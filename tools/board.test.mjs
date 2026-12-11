// 에르덴 마을 게시판(src/game/boardData.js · server/src/ledger-board.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeD1 } from './fake-d1.mjs';
import { LedgerCore } from '../server/src/ledger.js';
import { laneOf } from '../server/src/ledger-do.js';
import { BOARD, boardCheck } from '../src/game/boardData.js';

test('글 검사 — 분류 · 제목 · 본문 길이, 보이지 않는 글자와 긴 빈 줄 정리', () => {
  assert.equal(boardCheck({ cat: 'x', title: '안녕하세요', body: '본문' }).err, 'cat');
  assert.equal(boardCheck({ cat: 'daily', title: '가', body: '본문' }).err, 'title');
  assert.equal(boardCheck({ cat: 'daily', title: '가'.repeat(BOARD.titleMax + 1), body: '본문' }).err, 'title');
  assert.equal(boardCheck({ cat: 'daily', title: '제목입니다', body: '  \n ' }).err, 'body');
  assert.equal(boardCheck({ cat: 'daily', title: '제목입니다', body: '가'.repeat(BOARD.bodyMax + 1) }).err, 'body');
  const p = boardCheck({ cat: 'trade', title: ' 철검\u200b  팝니다\n', body: '줄1  \n\n\n\n줄2\u0007' });
  assert.deepEqual(p, { ok: true, cat: 'trade', title: '철검 팝니다', body: '줄1\n\n줄2' });
  const many = boardCheck({ cat: 'hunt', title: '파티 구해요', body: Array.from({ length: 30 }, (_, i) => `${i}`).join('\n') });
  assert.equal(many.body.split('\n').length, BOARD.bodyLines);
});

test('장부 — 쓰기 · 간격 · 같은 글 · 개수 · 본인/관리자 지우기 · 기간', async () => {
  const clock = { t: Date.parse('2026-12-11T06:00:00Z') };
  const core = new LedgerCore(fakeD1(), { now: () => clock.t });
  const who = {};
  for (const name of ['가나', '다라', '관리']) {
    const r = await core.call('rpg_create', { p_name: name, p_code: '13579', p_data: { v: 3, name, lv: 10, coins: 0, bag: {} } });
    who[name] = { p_name: name, p_token: r.token, p_sid: `s-${name}` };
  }
  core.db.db.exec("UPDATE chars SET admin = 1 WHERE name = '관리'");
  const live = () => { for (const n of Object.keys(who)) core.live.set(n.toLowerCase(), { sid: `s-${n}`, srv: 'RPG1', at: clock.t }); };
  live();
  const call = (n, op, args = {}) => core.call('rpg_board', { ...who[n], p_op: op, p_args: args });

  assert.equal((await core.call('rpg_board', { ...who['가나'], p_sid: 'x', p_op: 'get' })).err, 'live');
  let r = await call('가나', 'post', { cat: 'daily', title: '첫 글입니다', body: '안녕하세요' });
  assert.equal(r.ok, true); assert.equal(r.list.length, 1); assert.equal(r.list[0].mine, true);
  clock.t += 2000; live();
  assert.equal((await call('가나', 'post', { cat: 'daily', title: '둘째 글', body: '또' })).err, 'gap');
  clock.t += BOARD.gapMs; live();
  assert.equal((await call('가나', 'post', { cat: 'daily', title: '첫 글입니다', body: '안녕하세요' })).err, 'same');
  for (let i = 1; i < BOARD.mineMax; i++) {
    clock.t += BOARD.gapMs; live();
    assert.equal((await call('가나', 'post', { cat: 'hunt', title: `사냥 ${i}번`, body: `${i}` })).ok, true);
  }
  clock.t += BOARD.gapMs; live();
  assert.equal((await call('가나', 'post', { cat: 'hunt', title: '하나 더요', body: '더' })).err, 'mine');

  r = await call('다라', 'get');
  const id = r.list[0].id;
  assert.equal(r.list[0].mine, false); assert.equal(r.list[0].del, false);
  assert.equal((await call('다라', 'del', { id })).err, 'own');
  assert.equal((await call('관리', 'get')).list[0].del, true);
  clock.t += 2000; live();
  r = await call('관리', 'del', { id });
  assert.equal(r.ok, true); assert.equal(r.list.length, BOARD.mineMax - 1);

  // 이름을 바꾸면(관리자는 변경권 없이) 내 글도 새 이름으로 따라간다
  clock.t += 2000; live();
  await call('관리', 'post', { cat: 'duel', title: '결투 하실 분', body: '광장에서' });
  const rn = await core.call('rpg_srv_rename', { ...who['관리'], p_new_name: '새관리' });
  assert.equal(rn.ok, true, JSON.stringify(rn));
  who['새관리'] = { p_name: '새관리', p_token: who['관리'].p_token, p_sid: 's-새관리' }; delete who['관리'];
  live();
  const duel = (await call('새관리', 'get')).list.find((x) => x.cat === 'duel');
  assert.equal(duel.name, '새관리'); assert.equal(duel.mine, true);

  clock.t += BOARD.keepDays * 864e5; live();
  assert.equal((await call('다라', 'get')).list.length, 0);   // 기간이 지난 글은 보이지 않는다
});

test('장부 줄 — 읽기는 함께, 쓰기는 게시판끼리', () => {
  assert.equal(laneOf('rpg_board', { p_op: 'get' }), '');
  assert.equal(laneOf('rpg_board', { p_op: 'post' }), 'board');
});
