/* 무희 010 · 011 획득 루트(12월 19일 테스트 서버) — 진입 의식 · 막마다 퍼즐 · 계약(거절 · 다른 히든 · 유일 자리) · 저장 보호 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, RPG } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { dqStage, dqHas, cleanDq, protectDq, dqSpotNear } from '../src/game/dancerQuest.js';
import { DQ_ROUTE, DQ_STAGES, FD_GATE, FR_GATE, FD1, FD3, FR1, FR2, FR3, FR4, FR6 } from '../src/game/dancerQuestData.js';
import { dancerJob } from '../src/game/dancerJob.js';

const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const world = (t = 1) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = t; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '시험', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  run(g, 0.05); return g;
};
const stage = (g, name) => { const h = g.heroes[0]; dqStage(g, h, DQ_STAGES.findIndex((s) => s.name === name)); run(g, 0.3); return h; };
const I = (g, kind, dir) => rpgInput(g, { cls: 0, kind, dir });
const use = (g, s, pt) => { g.heroes[0].inputPt = pt || null; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); run(g, 0.05); };
const fire = (g, n = 1, gap = 0.4) => { for (let i = 0; i < n; i++) { I(g, 'fire', true); run(g, 0.1); I(g, 'fire', false); run(g, gap); } };
const temp = (g, tier) => { I(g, 'hidden', { op: 'temp', tier }); run(g, 1.2); };
const act = (g, id, v) => { I(g, 'dq', { op: 'act', id, v }); run(g, 0.1); return g.heroes[0].dqRun?.R; };

test('저장 값 정리 · 화면 저장으로 진행을 만들 수 없다', () => {
  assert.equal(cleanDq(null), null);
  assert.deepEqual(cleanDq({ f: [3, 0] }), { f: [3] });
  assert.ok(!protectDq({ bag: { dq: { f: [65535] } } }, { bag: {} }).bag.dq);
  assert.deepEqual(protectDq({ bag: {} }, { bag: { dq: { f: [5] } } }).bag.dq, { f: [5] });
});

test('실제 게임에 열림(12월 19일) — live 를 끄면 테스트 서버에서만', () => {
  assert.equal(DQ_ROUTE.live, true);
  DQ_ROUTE.live = false;
  try {
    const g = world(0), h = g.heroes[0];
    h.map = 'luen'; [h.x, h.y] = FD_GATE.at; run(g, 0.1);
    assert.equal(dqSpotNear(h), null);
  } finally { DQ_ROUTE.live = true; }
});

test('010 진입 — 3초 멈춤 · 세 번 지피기 · 붉은 원에서 세 번 휘두르기', () => {
  const g = world(), h = g.heroes[0];
  h.map = 'luen'; h.x = FD_GATE.at[0]; h.y = FD_GATE.at[1] + 30; run(g, 0.2);
  assert.equal(act(g, 'fd-gate')[3], 0);
  run(g, FD_GATE.still + 0.3);
  act(g, 'fd-gate'); act(g, 'fd-gate');
  assert.equal(act(g, 'fd-gate')[3], 3);
  fire(g, 3, 0.3); run(g, 0.3);
  assert.equal(h.map, 'fd_entry');
  assert.ok(dqHas(h, 'fd_open'));
  assert.equal(dancerJob(h), 'flameDancer');   // 루트 맵에서는 기술을 빌린다
});

test('011 진입 — 두 번 베면 서리가 녹고, 단 한 번이면 열린다', () => {
  const g = world(), h = g.heroes[0];
  h.map = 'frost-peak'; h.x = FR_GATE.at[0]; h.y = FR_GATE.at[1] + 30; run(g, 0.2);
  run(g, FR_GATE.still + 0.3); act(g, 'fr-gate'); fire(g, 2, 0.2); run(g, 1.2);
  assert.equal(h.map, 'frost-peak');
  run(g, FR_GATE.still + 0.3); act(g, 'fr-gate'); fire(g, 1); run(g, 1.3);
  assert.equal(h.map, 'fr_veranda');
});

test('010 1막 — 만개한 꽃을 한 번에 태운다', () => {
  const g = world(), h = stage(g, '불씨 1막');
  for (const p of FD1.pans) { h.x = p[0] - 60; h.y = p[1]; h.face = 1; fire(g, 6, 0.3); }
  run(g, 2.5); use(g, 'flBurn'); run(g, 2);
  assert.ok(dqHas(h, 'fd_a1'));
});

test('010 3막 — 두 인형에 씨앗, 남은 하나는 평타로 나눠 피우면 두 무리 통과', () => {
  const g = world(), h = stage(g, '불씨 3막');
  for (const D of FD3.waves) {
    h.x = D[0][0]; h.y = D[0][1] + 40; use(g, 'flSeed', D[0]); run(g, 0.3);
    h.x = D[2][0] - 80; h.y = D[2][1]; h.face = 1; h.inputPt = null; fire(g, 7, 0.5);
    h.x = D[1][0]; h.y = D[1][1] + 40; use(g, 'flSeed', D[1]); run(g, 2.4);
    use(g, 'flBurn'); run(g, 2.5);
  }
  assert.ok(dqHas(h, 'fd_a3'));
});

test('011 1막 — 문마다 온도 · 마지막은 36.5℃ 로 쉬기', () => {
  const g = world(), h = stage(g, '서리 1막');
  for (const d of FR1.doors) { temp(g, d.tier); h.x = d.at[0] - 90; h.y = d.at[1]; h.face = 1; fire(g, d.hits + 1, 0.5); }
  temp(g, 0); h.x = FR1.rest[0]; h.y = FR1.rest[1]; run(g, 2.5);
  assert.ok(dqHas(h, 'fr_a1'));
});

test('011 2막 — 설화봉인 한 번에 인형 넷 · 먼 수정은 −200℃ 빙화백참(12월 19일 개편)', () => {
  const g = world(), h = stage(g, '서리 2막');
  run(g, 6);                                                         // 인형이 발판 둘레에 멈출 때까지
  h.x = FR2.plate[0] - 60; h.y = FR2.plate[1]; use(g, 'frSeal', FR2.plate); run(g, 3);
  const seal = g.mobs.find((m) => m.dq === 10);
  temp(g, 5); h.hp = h.max; h.x = seal.x - 200; h.y = seal.y; use(g, 'frPetal', [seal.x, seal.y]); run(g, 1.5);
  assert.ok(dqHas(h, 'fr_a2'));
});

test('011 3막 — 화경전생으로 세 번 받아친다(등 뒤도)', () => {
  const g = world(), h = stage(g, '서리 3막');
  for (let i = 0; i < 3 && !dqHas(h, 'fr_a3'); i++) {
    h.hp = h.max; h.x = FR3.plate[0]; h.y = FR3.plate[1]; h.dc.cd.frRebirth = 0;
    run(g, FR3.warn - 0.5); use(g, 'frRebirth', [h.x + 100, h.y]); run(g, 1.2);
    run(g, FR3.rest);
  }
  assert.ok(dqHas(h, 'fr_a3'));
});

test('011 4막 — 설화봉인으로 연 핵을 빙화백참 다시 누르기로 파쇄(12월 19일 개편)', () => {
  const g = world(), h = stage(g, '서리 4막');
  temp(g, 5);
  for (let i = 0; i < 8 && !dqHas(h, 'fr_a4'); i++) {
    const c = g.mobs.find((m) => m.dq === 8 && m.dqf !== 1);
    for (const k in h.dc.cd) h.dc.cd[k] = 0;
    h.hp = h.max; h.x = FR4.well[0]; h.y = FR4.well[1]; use(g, 'frSeal', [c.x, c.y]); run(g, 0.45);
    const lead = Math.atan2((c.y - FR4.well[1]) / RPG.squash, c.x - FR4.well[0]) + FR4.turn * 0.45;   // 도는 핵 — 꽃잎이 모일 자리를 앞서 겨눈다
    use(g, 'frPetal', [FR4.well[0] + Math.cos(lead) * FR4.orbit, FR4.well[1] + Math.sin(lead) * FR4.orbit * RPG.squash]); run(g, 0.8);
    const o = g.mobs.find((m) => m.dq === 8 && m.dqOpen > 0);
    if (o) use(g, 'frPetal'); else if (h.dc.re.frPetal) use(g, 'frPetal');
    run(g, 0.5);
    run(g, 2);
  }
  assert.ok(dqHas(h, 'fr_a4'));
});

test('6막 계약 — 거절은 장부를 묻지 않고, 「계약한다」만 유일 자리를 묻는다 · 이미 있으면 직업 없이 돌아간다', () => {
  const g = world(), h = stage(g, '서리 6막');
  temp(g, 3); h.x = FR6.mirror[0]; h.y = FR6.mirror[1] + 60; fire(g, 1);
  assert.ok(!dqHas(h, 'fr_lit'));                                    // 몸이 차가우면 안 된다
  temp(g, 0); fire(g, 1);
  assert.ok(dqHas(h, 'fr_lit'));
  DQ_ROUTE.live = true; g.test = 0; g.server = 1; h.loaded = 1; h.admin = 0;
  try {
    const n = (v) => { h.map = 'fr_sanctum'; h.x = FR6.npc[0]; h.y = FR6.npc[1] + 40; return act(g, 'fr-npc', v); };
    assert.equal(n()[3], 1);
    assert.equal(n('no')[3], 2);
    assert.equal(g.hjq, undefined);
    assert.equal(h.map, FR_GATE.map);
    h.bag.hj = { active: 'kitsune', jobs: { kitsune: { lv: 1 } }, version: 1 };
    assert.equal(n('yes')[3], 8);                                     // 다른 히든 직업 — 한 번 더 묻는다
    assert.equal(g.hjq, undefined);
    n('swap');
    assert.deepEqual(g.hjq, [{ pi: 0, id: 'frostDancer' }]);
    h.hjr = { id: 'frostDancer', ok: 0, err: 'taken' }; run(g, 0.1);
    assert.equal(h.dqRun.R[1], 4);
    assert.equal(h.map, FR_GATE.map);
    assert.ok(!dqHas(h, 'fr_claim'));
    assert.equal(h.bag.hj.active, 'kitsune');
  } finally { DQ_ROUTE.live = false; }
});

test('010 6막 계약 — 테스트 서버는 바로 계약', () => {
  const g = world(), h = stage(g, '불씨 6막');
  h.x = 1000; h.y = 760; use(g, 'flSeed', [850, 700]); run(g, 4.6); use(g, 'flSeed', [1150, 700]); run(g, 2.2); use(g, 'flBurn'); run(g, 2.5);
  assert.ok(dqHas(h, 'fd_lit'));
  h.x = 1000; h.y = 560; act(g, 'fd-npc'); act(g, 'fd-npc', 'yes');
  assert.ok(dqHas(h, 'fd_claim'));
  assert.equal(h.bag.hj.active, 'flameDancer');
  assert.ok(!h.bag.hj.trial);
});

test('루트 맵에서 쓰러지면 손실 없이 막 처음 자리로(체력 가득)', () => {
  const g = world(), h = stage(g, '불씨 5막');
  let saved = false;
  for (let i = 0; i < 600 && !saved; i++) {
    const b = g.mobs.find((m) => m.dq === 4);
    h.x = b.x - 40; h.y = b.y; h.hp = 1; h.inv = 0;
    run(g, 1 / 60);
    if (h.hp === h.max && h.x === 1000) saved = true;
  }
  assert.ok(saved);
  assert.equal(h.map, 'fd_stage');
  assert.ok(!h.down);
});
