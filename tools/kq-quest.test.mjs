/* Kitsune 009 획득 루트 「꺼진 청월의 아홉 번째 문」(12월 12일) — 석등 의식 · 다리 · 실 · 월지 · 일지 · 제단 5막 · 계승 · 저장 보호 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { kqHas, kqStage, kqSpotById, protectKq, cleanKq, kqInTrial, kqMobHit, kqSpotNear } from '../src/game/kqQuest.js';
import { KQ_ROUTE, KQ_PILLARS, KQ_RITE, KQ_BRIDGE, KQ_POND, KQ_TRIAL } from '../src/game/kqQuestData.js';
import { kitsuneOn } from '../src/game/kitsuneJob.js';

const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const world = (test = 1) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = test; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '시험', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  run(g, 0.05);
  return g;
};
const at = (g, id, xy) => { const h = g.heroes[0], s = kqSpotById(id); h.map = s.map; [h.x, h.y] = xy || s.at; return s; };
const act = (g, id, v, xy) => { at(g, id, xy); rpgInput(g, { cls: 0, kind: 'kq', dir: { op: 'act', id, v } }); run(g, 0.05); };
const R = (g) => g.heroes[0].kqRun.R;

test('저장 값 정리 · 화면 저장으로 진행을 만들 수 없다', () => {
  assert.equal(cleanKq(null), null);
  assert.deepEqual(cleanKq({ f: [3, 0] }), { f: [3] });
  assert.equal(cleanKq({ f: [1 << 30] }), null);
  assert.ok(!protectKq({ bag: { kq: { f: [65535] } } }, { bag: {} }).bag.kq);
  assert.deepEqual(protectKq({ bag: {} }, { bag: { kq: { f: [5] } } }).bag.kq, { f: [5] });
});

test('실제 게임에서도 열린다(12월 15일)', () => {
  const g = world(0), h = g.heroes[0];
  assert.equal(KQ_ROUTE.live, true);
  act(g, 'stone');
  assert.ok(kqSpotNear(h));
  assert.ok(h.kqRun && h.kqRun.R[1] !== 0);
});

test('석등 의식 — 등 뒤 · 기다림 · 예 두 번', () => {
  const g = world(), h = g.heroes[0];
  act(g, 'stone'); assert.deepEqual(R(g).slice(1, 2).concat(R(g)[3]), [1, 0]);   // 앞에서 보면 아무 일도 없다
  act(g, 'stone', undefined, KQ_RITE.back); assert.equal(R(g)[3], 1);
  act(g, 'stone', undefined, KQ_RITE.back); assert.equal(R(g)[3], 2);              // 아직
  run(g, KQ_RITE.wait + 0.5);
  act(g, 'stone', undefined, KQ_RITE.back); assert.equal(R(g)[3], 3);
  act(g, 'stone', 'bow', KQ_RITE.back); assert.equal(R(g)[3], 4);
  act(g, 'stone', 'bow', KQ_RITE.back); assert.equal(R(g)[3], 5);
  assert.ok(kqHas(h, 'open'));
  act(g, 'stone-way'); assert.equal(h.map, 'kq_path');
});

test('석등 의식 — 자리를 벗어나면 처음부터', () => {
  const g = world(), h = g.heroes[0];
  act(g, 'stone', undefined, KQ_RITE.back);
  h.x += 400; run(g, 0.1);
  assert.equal(h.kqRun.rite, null);
});

test('여우불 다리 — 그림자 판은 떨어지고 여우불 아래 판은 건넌다', () => {
  const g = world(), h = g.heroes[0], B = KQ_BRIDGE;
  kqStage(h, 2); run(g, 0.1);
  const y = (r) => B.y0 + B.rh * (r + 0.5), x = (c) => B.x0 + B.cw * (c + 0.5);
  h.x = x(0); h.y = y((B.safe[0] + 1) % 3); run(g, 0.05);
  assert.deepEqual([h.x, h.y], B.back);
  for (let c = 0; c < B.cols; c++) { h.x = x(c); h.y = y(B.safe[c]); run(g, 0.05); assert.ok(h.x > B.back[0] + 50, `열 ${c}`); }
  // 이웃 판으로 넘어가는 경계 — 그림자 판 모서리를 살짝 스쳐도 떨어지지 않는다
  h.x = B.x0 + B.cw * 3 + 10; h.y = B.y0 + B.rh * 1 + 10; run(g, 0.05); assert.ok(h.x > B.back[0] + 50, '경계');
  h.x = B.x0 + B.cw * 3 + 60; h.y = y(0); run(g, 0.05); assert.deepEqual([h.x, h.y], B.back);   // 그림자 판 안쪽은 떨어진다
  h.x = B.x0 + B.cw * B.cols + 20; run(g, 0.05);
  assert.ok(kqHas(h, 'bridge'));
});

test('붉은 실 — 묶은 차례 거꾸로 풀어야 한다', () => {
  const g = world(), h = g.heroes[0];
  kqStage(h, 3); run(g, 0.1);
  const order = KQ_PILLARS.map((p, i) => [p.n, i]).sort((a, b) => b[0] - a[0]).map(([, i]) => i);
  act(g, `pillar-${order[1]}`, 'untie'); assert.equal(R(g)[1], 2);              // 틀린 차례
  order.forEach((i) => act(g, `pillar-${i}`, 'untie'));
  assert.ok(kqHas(h, 'thread'));
});

test('얼어붙은 월지 — 달그림자 칸만 단단하다', () => {
  const g = world(), h = g.heroes[0], P = KQ_POND;
  kqStage(h, 4); run(g, 0.1);
  const cx = (c) => P.x0 + P.cw * (c + 0.5), cy = (r) => P.y0 + P.rh * (r + 0.5);
  h.x = cx(0); h.y = cy(0); run(g, 0.05);                                         // 길 밖 칸
  assert.deepEqual([h.x, h.y], P.back);
  P.path.forEach(([c, r]) => { h.x = cx(c); h.y = cy(r); run(g, 0.05); assert.notDeepEqual([h.x, h.y], P.back); });
  act(g, 'pond-half'); assert.ok(kqHas(h, 'half1'));
});

test('아홉 문의 회랑 — 일지는 차례대로, 다 읽어야 문이 열린다', () => {
  const g = world(), h = g.heroes[0];
  kqStage(h, 5); run(g, 0.1);
  act(g, 'hall-door'); assert.equal(h.map, 'kq_hall');
  act(g, 'page-1'); assert.ok(!kqHas(h, 'p2'));
  act(g, 'page-0'); act(g, 'page-1'); act(g, 'page-2');
  assert.ok(kqHas(h, 'pages'));
  act(g, 'hall-door'); assert.equal(h.map, 'kq_arena');
});

test('청월의 제단 — 기술을 빌리고 막마다 규칙을 지켜야 피해가 들어간다', () => {
  const g = world(), h = g.heroes[0];
  kqStage(h, 6); run(g, 0.1);
  act(g, 'altar');
  assert.ok(kqInTrial(h)); assert.ok(h.bag.hj && h.bag.hj.trial);
  run(g, 0.1); assert.ok(kitsuneOn(h));
  run(g, 2);
  const boss = () => g.mobs.find((m) => m.kq && m.own === 0);
  const E = { fx() {}, say() {} };
  const hit = (tag) => { const m = boss(); h.ksTag = tag; const v = kqMobHit(E, g, h, m, 10); h.ksTag = null; return v; };
  assert.ok(boss());
  assert.equal(hit({ k: 'basic' }), 0);                                    // 1막 — 앞에서는 막힌다
  assert.ok(hit({ k: 'basic', tag: 'back' }) > 0);
  boss().hp = 1; hit({ k: 'basic', tag: 'burst' }); assert.ok(kqHas(h, 'a1'));
  run(g, 3);
  assert.equal(hit({ k: 'basic', tag: 'back' }), 0);                       // 2막 — 받아치기 전
  assert.ok(hit({ k: 'counter' }) > 0);
  boss().hp = 1; hit({ k: 'counter' }); assert.ok(kqHas(h, 'a2'));
  run(g, 3);
  assert.equal(hit({ k: 'basic', tag: 'back' }), 0);                       // 3막 — 결계
  hit({ k: 'gate' }); assert.ok(hit({ k: 'basic' }) > 0);
  boss().hp = 1; hit({ k: 'basic' }); assert.ok(kqHas(h, 'a3'));
  run(g, 3);
  assert.equal(hit({ k: 'basic' }), 0);                                    // 4막 — 구미현신 중에만
  boss().hp = 1; hit({ k: 'basic', aw: 1 }); assert.ok(kqHas(h, 'a4'));
  run(g, 3);
  const m5 = boss(); m5.hp = m5.max * 0.21; hit({ k: 'basic' });
  assert.ok(m5.hp >= m5.max * KQ_TRIAL.floor - 1);                         // 5막 — 청월종언 전에는 바닥이 있다
  m5.hp = m5.max * KQ_TRIAL.floor; hit({ k: 'ult' });
  assert.ok(kqHas(h, 'won')); assert.ok(kqHas(h, 'half2'));
  assert.ok(!h.bag.hj || !h.bag.hj.trial);                                 // 빌린 기술을 돌려준다
});

test('구미의 내실 — 부적 결합 → 계승하면 직업이 켜진다 · 스냅샷 줄 75', () => {
  const g = world(), h = g.heroes[0];
  kqStage(h, 7); run(g, 0.1);
  act(g, 'chungha'); assert.ok(kqHas(h, 'join'));
  act(g, 'chungha', 'no'); assert.ok(kqHas(h, 'later'));
  act(g, 'chungha', 'yes'); assert.ok(kqHas(h, 'claim'));
  assert.equal(h.bag.hj.active, 'kitsune');
  const snap = rpgPack(g), g2 = makeWorld(); g2.mySeat = 0;
  rpgApply(g2, structuredClone(snap));
  assert.equal(g2.heroes[0].kqt, 1);
});

test('제단 시험 중 스냅샷 — 손님 화면에 보스가 실린다(허수아비 몸 보스 표시로 적용이 멈추던 문제)', () => {
  const g = world(), h = g.heroes[0];
  kqStage(h, 6); run(g, 0.1);
  act(g, 'altar'); run(g, 3);
  const g2 = makeWorld(); g2.mySeat = 0;
  rpgApply(g2, structuredClone(rpgPack(g)));
  assert.equal(g2.mobs.filter((m) => m.kq).length, 1);
});
