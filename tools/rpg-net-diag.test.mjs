import test from 'node:test';
import assert from 'node:assert/strict';
import { RpgRoom } from '../server/src/room.js';

test('진단 응답은 실제 접속 입구와 서버 간격을 보낸다', () => {
  const room = new RpgRoom({}, {});
  const sent = [];
  const c = { id: 'test', edge: 'ICN', ws: { send: s => sent.push(JSON.parse(s)) } };
  room.conns.set(c.id, c);
  room.diag.tickMax = 28;
  room.diag.snapMax = 53;
  room.onMessage(c, JSON.stringify({ k: 'ping', d: { t: 123, cls: 0, edge: 'SIN' } }));
  assert.deepEqual(sent[0].d, { t: 123, cls: 0, edge: 'ICN', tickMax: 28, snapMax: 53 });
  room.onMessage(c, JSON.stringify({ k: 'ping', d: null }));
  assert.equal(sent.length, 1);
});

test('입구에서 전달하는 헤더는 사용자 제공 값보다 우선한다', async () => {
  const { default: worker } = await import('../server/src/index.js');
  const req = new Request('https://example.com/rpg/RPG1?id=test', { headers: { Upgrade: 'websocket', 'X-Rpg-Edge': 'FAKE' } });
  Object.defineProperty(req, 'cf', { value: { colo: 'ICN' } });
  const env = { RPG_ROOM: { idFromName: s => s, get: () => ({ fetch: forwarded => {
    assert.equal(forwarded.headers.get('X-Rpg-Edge'), 'ICN');
    assert.equal(forwarded.headers.get('Upgrade'), 'websocket');
    return new Response('ok');
  } }) } };
  assert.equal(await (await worker.fetch(req, env)).text(), 'ok');
});
