/* 히든 직업 CHECKMATER 012(12월 28일 연습장 · 12월 29일 실제 게임은 checkmater-live.test.mjs) — 스킬 14종 · 기물 잔존 · 체크 · 체크메이트 · 특수 규칙 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { CHECKMATER, CK_SLOTS, CK_SKILLS, CK_PIECE, CK_CASTLE, CK_ZUG, CK_BLIND, CK_ULT, CK_PASSANT, CK_CHECK } from '../src/game/checkmaterData.js';
import { unlockCheckmater, checkmaterOn, checkmaterView, bounce, meet } from '../src/game/checkmaterJob.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';
import { HJ_UNLOCK } from '../src/game/hiddenLock.js';
for (const k in HJ_UNLOCK.checkmater) HJ_UNLOCK.checkmater[k] = { lv: 1 };   // 해금은 hidden-lock.test.mjs 가 본다 — 여기서는 모두 열고 기술만

const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = [1500, 1000]; h.dir = 1;
  unlockCheckmater(h); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt });
const put = (g, ...at) => { const h = g.heroes[0]; sandboxDummies(g, h.map, at.map(([dx, dy]) => [h.x + dx, h.y + dy * RPG.squash])); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map); };
const tot = (g) => trainView(g, g.heroes[0]).tot;
const LONG = CK_ULT.end + 0.5;

test('실제 게임 맵에서도 켜진다 · 스킬 14칸 · 키가 겹치지 않는다', () => {
  assert.equal(CHECKMATER.live, true);
  const g = world(), h = g.heroes[0];
  assert.ok(checkmaterOn(h)); assert.equal(hiddenOf(h), 'checkmater'); assert.equal(hiddenRange('checkmater'), 420);
  h.map = 'plaza'; assert.ok(checkmaterOn(h)); h.bag.hj.active = ''; rpgStep(g, 1 / 60); assert.equal(h.ckm, null, '직업을 끄면 상태를 걷는다');
  assert.equal(CK_SLOTS.length, 14); assert.equal(new Set(CK_SLOTS.map((q) => q.act)).size, 14);
  assert.deepEqual(CK_SLOTS.map((q) => q.s), Object.keys(CK_SKILLS));
});

test('스킬마다 기물 없이 혼자서도 피해를 주고 기물을 남긴다', () => {
  for (const { s } of CK_SLOTS) {
    const g = world(), h = g.heroes[0], [m] = put(g, [220, 0]);
    cast(g, s, [m.x, m.y]);
    assert.ok(h.ckm.cd[s] > 0, `${s} 대기`);
    if (s === 'blind') { run(g, 0.3); cast(g, s); }
    run(g, 1); const early = h.ckm.pcs.length;
    run(g, LONG);
    assert.ok(tot(g) > 0, `${s} 피해`);
    if (s !== 'gambit') assert.ok(early || h.ckm.pcs.length, `${s} 기물`);
    run(g, CK_PIECE.life + 1); assert.equal(h.ckm.pcs.length, 0, '시간이 지나면 사라진다');
  }
});

test('흑백 교차 — 시전할 때마다 번갈아 · 기물은 8개까지', () => {
  const g = world(), h = g.heroes[0]; put(g, [200, 0]);
  const a = checkmaterView(h).c; cast(g, 'disc', [h.x + 200, h.y]); assert.equal(checkmaterView(h).c, 1 - a);
  for (let i = 0; i < 6; i++) { run(g, 2.6); h.ckm.cd.pawn = 0; h.ckm.cd.disc = 0; cast(g, i % 2 ? 'pawn' : 'disc', [h.x + 200, h.y]); }
  run(g, 2); assert.ok(h.ckm.pcs.length <= CK_PIECE.max);
});

const piece = (h, k, dx, dy) => h.ckm.pcs.push({ id: 90 + h.ckm.pcs.length, k, x: h.x + dx * CK_PIECE.cell, y: h.y + dy * CK_PIECE.cell * RPG.squash, c: 0, t: 9, age: 1 });
test('체크 — 종류가 다른 기물 둘이 겹쳐야 · 체크메이트 — 서로 다른 스킬 둘', () => {
  const g = world(), h = g.heroes[0], [m] = put(g, [CK_PIECE.cell * 3, 0]);
  piece(h, 'rook', 0, 0); piece(h, 'rook', 5, 0); run(g, 0.3);
  assert.ok(!m.ckMk?.[0], '같은 종류 둘은 체크가 아니다');
  piece(h, 'bishop', 1, 1); run(g, 0.3); assert.ok(!m.ckMk?.[0], '비숍 길이 닿지 않는다');
  piece(h, 'bishop', 1, 2); run(g, 0.3);
  assert.ok(m.ckMk[0].t > CK_CHECK.life - 1); assert.ok(tot(g) > 0);
  h.ckm.pcs = [];
  cast(g, 'castle', [m.x, m.y]); run(g, 0.5); assert.ok(m.ckMk[0].t > 0, '스킬 하나로는 처형하지 않는다');
  cast(g, 'knight', [m.x, m.y]); run(g, 0.5);
  assert.ok(g.fx.some((f) => f.kind === 'sk_ck_exec')); assert.ok(m.ckMk[0].mg > 0);
});

test('캐슬링 — 자리를 맞바꾸고 그동안 무적', () => {
  const g = world(), h = g.heroes[0], x0 = h.x, y0 = h.y; rpgTrain(g, 0, { op: 'god' });
  cast(g, 'castle', [h.x + 400, h.y]); run(g, 0.1); cast(g, 'castle'); assert.equal(h.ckm.move, null, '룩이 떨어지기 전에는 바꾸지 않는다');
  run(g, 0.5); cast(g, 'castle');
  assert.ok(h.inv > 0); const hp = h.hp; rpgSandboxHit(g, 0); assert.equal(h.hp, hp, '교환 중 무적');
  run(g, CK_CASTLE.move + 0.1); assert.ok(Math.abs(h.x - x0 - 400) < 3);
  assert.ok(h.ckm.pcs.some((p) => p.k === 'rook' && Math.hypot(p.x - x0, p.y - y0) < 3), '룩은 내 자리로');
});

test('앙파상 — 움직인 적은 지나온 길에, 가만있던 적은 제자리에 잔상', () => {
  const g = world(), h = g.heroes[0], [a, b] = put(g, [150, 0], [260, 60]);
  const x0 = a.x; for (let i = 0; i < 180; i++) { a.x = x0 + i * 0.6; rpgStep(g, 1 / 60); }
  cast(g, 'passant', [200 + h.x, h.y]);
  const f = g.fx.find((q) => q.kind === 'sk_ck_passant'), G = f.ghosts, i = G.findIndex((q) => !q[0][2]), j = G.findIndex((q) => q[0][2]);
  assert.ok(i >= 0 && j >= 0); assert.equal(G[i].length, CK_PASSANT.ghosts);
  assert.ok(G[i].at(-1)[0] - G[i][0][0] > 60); assert.ok(G[j].every((p) => Math.abs(p[0] - b.x) < 40));
  const n = trainView(g, h).hits; run(g, 2); assert.equal(trainView(g, h).hits - n, 2, '한꺼번에 한 번씩');
});

test('추크츠방 — 정지는 폰, 이동은 룩, 끝나면 마무리', () => {
  const g = world(), h = g.heroes[0], [m] = put(g, [200, 0]);
  cast(g, 'zug', [m.x, m.y]); run(g, 1.5); assert.deepEqual(Object.keys(h.ckm.zug[0].used), ['pawn']);
  for (let i = 0; i < 40; i++) { m.x += 2; rpgStep(g, 1 / 60); } assert.ok(h.ckm.zug[0].used.rook);
  m.biteCd = 5; rpgStep(g, 1 / 60); assert.ok(h.ckm.zug[0].used.knight, '기본 공격');
  m.state = 'charge'; rpgStep(g, 1 / 60); m.state = 'idle'; rpgStep(g, 1 / 60); assert.ok(h.ckm.zug[0].used.queen, '돌진 끝');
  m.state = 'wind'; rpgStep(g, 1 / 60); assert.ok(h.ckm.zug[0].used.bishop, '스킬');
  run(g, CK_ZUG.dur); assert.equal(h.ckm.zug.length, 0); assert.ok(g.fx.some((f) => f.kind === 'sk_ck_zend') || h.ckm.pcs.length >= 3);
});

test('움직이는 진짜 몹에게도 추크츠방이 걸린다', () => {
  const g = world(), h = g.heroes[0]; sandboxMobs(g, h.map, [[h.x + 150, h.y, 'wolf']]);
  const m = g.mobs.find((q) => q.sb); m.hp = m.max = 1e12;
  cast(g, 'zug', [m.x, m.y]); run(g, 4); assert.ok(h.ckm.zug.length && Object.keys(h.ckm.zug[0].used).length >= 1);
});

test('갬빗 — 남은 기물도 희생하고 많을수록 세다', (t) => {
  t.mock.method(Math, 'random', () => 0.5);   // 치명타 · 피해 흔들림이 비교를 뒤집지 않게
  const dmg = (n) => { const g = world(), h = g.heroes[0], [m] = put(g, [200, 0]); for (let i = 0; i < n; i++) piece(h, 'pawn', -3, i - 2); cast(g, 'gambit', [m.x, m.y]); assert.equal(h.ckm.pcs.length, 0); run(g, 4); return tot(g); };
  assert.ok(dmg(4) > dmg(0) * 1.2);
});

test('블라인드폴드 — 평타 키로 다섯 곳까지, 다시 누르면 공개', () => {
  const g = world(), h = g.heroes[0], [m] = put(g, [200, 0]);
  cast(g, 'blind'); run(g, 0.3);
  for (let i = 0; i < 7; i++) { rpgInput(g, { cls: 0, kind: 'fire', dir: true, pt: [h.x + 100 + i * 60, h.y + (i % 2) * 90] }); rpgStep(g, 1 / 60); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, 0.4); }
  assert.equal(h.ckm.blind.spots.length, CK_BLIND.max); assert.equal(tot(g), 0, '드러나기 전에는 피해가 없다');
  assert.ok(new Set(h.ckm.blind.spots.map((q) => q[0])).size >= 4, '겨눈 자리에 놓인다');
  cast(g, 'blind'); run(g, 2.5); assert.ok(tot(g) > 0); assert.equal(h.ckm.blind, null); assert.ok(m.hp > 0);
});

test('체크메이트 — 왕좌에 앉은 동안 걷지 않고 피해 절반 · 마지막 킹이 가장 크다', () => {
  const g = world(), h = g.heroes[0], [m] = put(g, [200, 0]);
  cast(g, 'mate', [m.x, m.y]); run(g, 1); const x = h.x; rpgInput(g, { cls: 0, kind: 'hold', dir: ['right'] }); run(g, 1); assert.equal(h.x, x);
  run(g, CK_ULT.king.at - 2.05); const a = tot(g); run(g, 0.2); assert.ok(tot(g) - a > a * 0.8);
});

test('쓰러지면 예약한 타격이 사라진다', () => {
  const g = world(), h = g.heroes[0]; put(g, [200, 0]); rpgTrain(g, 0, { op: 'god' });
  cast(g, 'king', [h.x + 200, h.y]); run(g, 0.2); h.hp = 1; h.inv = 0; rpgSandboxHit(g, 0); assert.ok(h.down > 0); assert.equal(h.ckm.q.length, 0);
});

test('빛의 반사 · 선분 교차', () => {
  const L = bounce(100, [-1, 0, 1, 1], 4); assert.deepEqual(L.map((p) => p.slice(0, 2)), [[-100, 0], [0, 100], [100, 0], [0, -100], [-100, 0]]);
  assert.deepEqual(meet([0, 0], [10, 10], [0, 10], [10, 0]).slice(0, 2), [5, 5]); assert.equal(meet([0, 0], [1, 1], [5, 0], [6, 1]), null);
});
