/* 히든 직업 010 화염의 무희 · 011 설화의 무희(12월 18일 — 격자 연습장에만) — 기획서 2.0 5장 · 11장 시험 가운데 판정으로 볼 수 있는 것 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, hiddenOf, rpgSandboxHit, rpgDuel, RPG, DUEL } from '../src/game/rpg.js';
import { rpgShop } from '../src/game/shop.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { DANCER, FLAME_ID, FROST_ID, FL_FLOWER, FR_TIERS, FR_SKILLS, FR_SLOTS, FR_REM } from '../src/game/dancerData.js';
import { unlockDancer, dancerOn, dancerView, packDancer, applyDancer } from '../src/game/dancerJob.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

Math.random = () => 0.999;   // 치명타 없이 — 피해 비율을 숫자로 본다
const world = (job) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'f' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockDancer(h, job); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; h.inputPt = pt || null; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
const temp = (g, tier) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'temp', tier } });
const tot = (g) => trainView(g, g.heroes[0]).tot;
const hits = (g) => trainView(g, g.heroes[0]).hits;
const dummy = (g, dx, dy = 0) => { const h = g.heroes[0]; sandboxDummies(g, h.map, [[h.x + dx, h.y + dy * RPG.squash]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const plantAt = (h, o, n, age) => { for (let i = 0; i < n; i++) h.dc.fl.push({ id: h.dc.flId++, x: o.x, y: o.y, map: h.map, age, bloomed: age >= FL_FLOWER.mature ? 1 : 0 }); };

test('실제 게임에 열림(12월 19일) · 히든 계열 · 사거리 310 / 150', () => {
  assert.equal(DANCER.live, true);
  const g = world(FLAME_ID), h = g.heroes[0];
  assert.ok(dancerOn(h)); assert.equal(hiddenOf(h), FLAME_ID);
  assert.equal(hiddenRange(FLAME_ID), 310); assert.equal(hiddenRange(FROST_ID), 150);
  h.map = 'plaza'; h.dqt = 0; assert.ok(dancerOn(h), '실제 게임에서도 켜진다');
  DANCER.live = false; assert.ok(!dancerOn(h), 'live 를 끄면 연습장 · 테스트 서버에서만'); DANCER.live = true;
});

test('010 꽃 13송이 — 가장 오래된 한 송이가 사라지고 12송이', () => {
  const g = world(FLAME_ID), h = g.heroes[0];
  run(g, 0.1);
  for (let i = 0; i < 3; i++) { h.dc.cd.flSeed = 0; cast(g, 'flSeed', [h.x + 100 + i * 150, h.y]); run(g, 0.35); }
  assert.equal(h.dc.fl.length, 12);
  assert.equal(Math.min(...h.dc.fl.map((f) => f.id)), 4, '1~3번이 빠졌다');
});

test('010 R — 만개 다섯은 4 × 180% + 160% = 880%, 봉오리 다섯은 절반 440%', () => {
  const one = (age) => {
    const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200);
    run(g, 0.05); plantAt(h, o, 5, age);
    const t0 = tot(g); cast(g, 'flBurn'); run(g, 1);
    return [tot(g) - t0, h.dc.fl.length];
  };
  const single = (() => { const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200); run(g, 0.05); plantAt(h, o, 1, 2.5); const t0 = tot(g); cast(g, 'flBurn'); run(g, 0.5); return tot(g) - t0; })();
  const [ripe, left] = one(2.5), [bud] = one(0.5);
  assert.equal(left, 0, '태운 꽃은 목록에서 빠진다');
  assert.ok(Math.abs(ripe / single - 880 / 340) < 0.01, `${ripe} / ${single}`);
  assert.ok(Math.abs(ripe / bud - 2) < 0.01, `${ripe} / ${bud}`);
});

test('010 R — 꽃이 없으면 대기 시간을 쓰지 않는다', () => {
  const g = world(FLAME_ID), h = g.heroes[0];
  run(g, 0.1); cast(g, 'flBurn'); run(g, 0.05);
  assert.equal(h.dc.cd.flBurn, 0);
});

test('010 피안화 1초 뒤 R — 미성숙 꽃을 태우면 따로 만개 피해가 나지 않는다', () => {
  const g = world(FLAME_ID), h = g.heroes[0], o = dummy(g, 200);
  run(g, 0.05); cast(g, 'flSeed', [o.x, o.y]); run(g, 1);
  const n0 = hits(g); cast(g, 'flBurn'); run(g, 3);
  assert.equal(hits(g) - n0, 4 + 1, '꽃 넷 + 불기둥, 2초 만개는 없다');
});

test('011 체온 — 키 하나로 바로 · 전환 1초 동안은 마지막 하나만 예약 · 0 도 예약 · 잘못된 값은 거절', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1);
  temp(g, 7); assert.equal(h.dc.tier, 7);
  temp(g, 3); temp(g, 0); assert.equal(h.dc.tier, 7); assert.equal(h.dc.pend, 0);
  for (const bad of [-1, 8, 1.5, '3', null]) temp(g, bad);
  assert.equal(h.dc.pend, 0);
  run(g, 1.05); assert.equal(h.dc.tier, 0); assert.equal(h.dc.pend, null);
});

test('011 절대영도 — 체력 1 보호 없이 약 120초에 쓰러진다(무적이어도)', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  rpgTrain(g, 0, { op: 'god' });
  run(g, 0.1); h.hp = h.max; temp(g, 7);
  run(g, 119); assert.ok(h.down <= 0 && h.hp > 0, `119초 ${h.hp}`);
  run(g, 2); assert.ok(h.down > 0, '121초 안에 쓰러진다');
  assert.equal(h.dc.tier, 0, '쓰러지면 36.5℃');
});

test('011 월백 — 절대영도 1.2% 는 납도 전에 쓰러지고 2.5% 넘으면 산다', () => {
  for (const [pct, alive] of [[0.012, false], [0.025, true]]) {
    const g = world(FROST_ID), h = g.heroes[0]; dummy(g, 150);
    run(g, 0.1); temp(g, 7); run(g, 1.05);
    h.hp = h.max * pct; cast(g, 'frWeapon', [h.x + 300, h.y]); run(g, 2.05);
    assert.equal(h.down <= 0, alive, `${pct}`);
  }
});

test('011 월백 — 참격 묶음은 대상당 한 번(발도 1 + 참격 2, 줄 수와 상관없이) · 절대영도 피해 6배', () => {
  const dmg = (tier) => {
    const g = world(FROST_ID), h = g.heroes[0]; dummy(g, 200);
    run(g, 0.1); if (tier) { temp(g, tier); run(g, 1.05); } h.hp = h.max;
    const t0 = tot(g), n0 = hits(g); cast(g, 'frWeapon', [h.x + 300, h.y]); run(g, 2.1);
    return [tot(g) - t0, hits(g) - n0];
  };
  const [a, na] = dmg(0), [b, nb] = dmg(7);
  assert.equal(na, 3); assert.equal(nb, 3);
  assert.ok(Math.abs(b / a - FR_TIERS[7].mul) < 0.01, `${b} / ${a}`);
});

test('011 받는 회복 — −200℃ 70% · −250℃ 40% · 절대영도 0%', () => {
  for (const [tier, k] of [[5, 0.7], [6, 0.4], [7, 0]]) {
    const g = world(FROST_ID), h = g.heroes[0];
    run(g, 0.1); temp(g, tier); h.hp = h.max * 0.5; run(g, 1 / 60);
    const before = h.hp; h.hp += 1000; rpgStep(g, 1 / 60);
    const drain = h.max * FR_TIERS[tier].drain / 10000 / 60;
    assert.ok(Math.abs(h.hp - before - (1000 * k - drain)) <= 2, `${tier}: ${h.hp - before}`);
  }
});

/* ── 12월 19일 011 PvP 특화 개편(「SEKKA 011 — PvP 특화 개편안」) ── */
const fresh = (g) => { const h = g.heroes[0]; for (const k in h.dc.cd) h.dc.cd[k] = 0; h.hp = h.max; };
const markN = (h, o) => (h.dc.mk.get(o) || { n: 0 }).n;

test('011 키 · 쿨타임 — 1 2 3 4 R Z F H G + X(무기 스킬)', () => {
  assert.deepEqual(FR_SLOTS.map((q) => FR_SKILLS[q.s].key), ['1', '2', '3', '4', 'R', 'Z', 'F', 'H', 'G', 'X']);
  assert.deepEqual(FR_SLOTS.map((q) => q.act), ['use1', 'use2', 'bSmash', 'bSword', 'use5', 'adv', 'bShot', 'bWave', 'advUlt', 'wskill']);
  assert.deepEqual(FR_SLOTS.map((q) => FR_SKILLS[q.s].cd), [5, 14, 16, 12, 25, 18, 9, 30, 90, 35]);
  assert.deepEqual(FR_TIERS.map((q) => q.pvp), [1, 1.1, 1.2, 1.35, 1.55, 1.8, 2.2, 3]);
});

test('011 설화각인 — 0℃ 부터 · 한 시전에 1중첩 · 다섯이면 1초 빙결 · 5초 면역 동안 4까지 · 5초 뒤 사라진다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 200);
  run(g, 0.1); fresh(g);
  cast(g, 'frPetal', [o.x, o.y]); run(g, 0.7);
  assert.equal(markN(h, o), 0, '36.5℃ 는 각인이 없다');
  temp(g, 1); run(g, 1.05);
  for (let i = 1; i <= 4; i++) { fresh(g); h.dc.re.frPetal = 0; h.dc.emb = []; cast(g, 'frPetal', [o.x, o.y]); run(g, 0.7); assert.equal(markN(h, o), i, `꽃잎 12장도 ${i}중첩`); }
  fresh(g); h.dc.re.frPetal = 0; h.dc.emb = []; cast(g, 'frPetal', [o.x, o.y]); run(g, 0.7);
  assert.equal(markN(h, o), 0); assert.ok(h.dc.mk.get(o).imm > 0, '면역'); assert.ok(o.dcIce > g.t - 0.5, '얼었다');
  for (let i = 0; i < 6; i++) { fresh(g); h.dc.re.frPetal = 0; h.dc.emb = []; cast(g, 'frPetal', [o.x, o.y]); run(g, 0.5); }
  assert.equal(markN(h, o), 4, '면역 중에는 4 중첩까지');
  run(g, 5.2); assert.ok(!h.dc.mk.has(o) || markN(h, o) === 0, '5초 뒤 사라진다');
});

test('011 빙화백참 — 조준점으로 모인다(옆으로 비켜서면 덜 맞는다) · 다시 누르면 박힌 꽃잎이 터진다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x + 220, h.y], [h.x + 220, h.y + 110 * RPG.squash]]);
  const [o, side] = g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map);
  run(g, 0.1); fresh(g);
  cast(g, 'frPetal', [o.x, o.y]); run(g, 0.8);
  const a = (h.dc.emb.find((e) => e.o === o) || { n: 0 }).n, b = (h.dc.emb.find((e) => e.o === side) || { n: 0 }).n;
  assert.ok(a >= 8, `가운데 ${a}`); assert.ok(b < a, `옆 ${b}`);
  const n1 = hits(g); cast(g, 'frPetal'); run(g, 0.1);
  assert.ok(hits(g) - n1 >= 1); assert.equal(h.dc.emb.length, 0);
  assert.ok(h.dc.cd.frPetal > 0 && h.dc.cd.frPetal <= 5);
});

test('011 백화유영 — 꽃 다섯 · 다시 누르면 꽃으로 옮겨 가며 벤다 · 무적은 없다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g);
  cast(g, 'frBlink', [h.x + 300, h.y]); run(g, 0.05);
  assert.equal(h.dc.blink.fl.length, 5);
  const x0 = h.x, f = h.dc.blink.fl[0]; cast(g, 'frBlink', [f.x, f.y]); run(g, 0.05);
  assert.ok(!(h.inv > 0), '무적 없음'); run(g, 0.2);
  assert.ok(Math.abs(h.x - x0) > 100, '옮겨 갔다');
  temp(g, 7); run(g, 1.05); fresh(g); h.dc.blink = null; h.dc.re.frBlink = 0;
  cast(g, 'frBlink', [h.x + 300, h.y]); run(g, 0.05); assert.equal(h.dc.blink.fl.length, 8, '절대영도 8송이');
});

test('011 설화봉인 — 꽃이 피며 사슬 · 몹은 끝날 때 터져 묶인다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 200);
  run(g, 0.1); fresh(g);
  const n0 = hits(g); cast(g, 'frSeal', [o.x, o.y]); run(g, 0.1);
  assert.equal(hits(g) - n0, 1); assert.equal(h.dc.seals[0].ch.length, 1);
  run(g, FR_SKILLS.frSeal.dur);
  assert.equal(hits(g) - n0, 2, '지속이 끝나면 사슬이 터진다'); assert.equal(h.dc.seals.length, 0);
});

test('011 화경전생 — 0.6초 안에 맞으면 막고 반격 · 실패하면 0.35초 공격 불가', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g); h.dir = 1;
  cast(g, 'frRebirth', [h.x - 200, h.y]); run(g, 0.1);
  const hp = h.hp; rpgSandboxHit(g, 0, 0.1); assert.equal(h.hp, hp, '막았다');
  run(g, 0.5); assert.equal(h.dc.mirror, null);
  fresh(g); cast(g, 'frRebirth'); run(g, 0.62);
  assert.equal(h.dc.lockK, 'frRebirthFail'); assert.ok(h.dc.lock > 0.2);
  cast(g, 'frPetal', [h.x + 200, h.y]); run(g, 0.02); assert.equal(h.dc.pts.length, 0, '빈틈 동안 기술을 못 쓴다');
  run(g, 0.4); cast(g, 'frPetal', [h.x + 200, h.y]); run(g, 0.02); assert.ok(h.dc.pts.length > 0);
});

test('011 빙화경계 — 거울 여섯 · 평타를 거울 분신이 따라 벤다 · 다시 누르면 거울과 자리를 바꾼다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 120);
  run(g, 0.1); fresh(g);
  cast(g, 'frMirrors', [o.x, o.y]); run(g, 0.5);
  assert.equal(h.dc.mir.ms.length, 6);
  const n0 = hits(g); rpgInput(g, { cls: 0, kind: 'auto', dir: true }); run(g, 0.15); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  assert.ok(hits(g) - n0 >= 2, `평타 + 분신 ${hits(g) - n0}`);
  run(g, 0.4); const m = h.dc.mir.ms[0], to = [m.x, m.y];
  cast(g, 'frMirrors', to); run(g, 0.3);
  assert.ok(Math.hypot(h.x - to[0], h.y - to[1]) < 20, '자리를 바꿨다');
});

test('011 월하빙화 — 다시 누른 곳으로 예고 뒤 떨어진다 · 공중에서도 맞는다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 250);
  run(g, 0.1); fresh(g);
  cast(g, 'frMoonfall', [h.x, h.y]); run(g, 0.5);
  const hp = h.hp; rpgSandboxHit(g, 0, 0.1); assert.ok(h.hp < hp, '무적 없음');
  cast(g, 'frMoonfall', [o.x, o.y]); run(g, 0.1);
  assert.ok(h.dc.moon.p && Math.abs(h.dc.moon.p.x - o.x) < 30, '떨어질 자리');
  const n0 = hits(g); run(g, 0.6);
  assert.ok(Math.hypot(h.x - o.x, h.y - o.y) < 40, '착지'); assert.ok(hits(g) - n0 >= 2);
  fresh(g); cast(g, 'frMoonfall', [h.x, h.y]); run(g, FR_SKILLS.frMoonfall.air + 0.5); assert.ok(h.dc.moon == null || h.dc.moon.land, '1.5초가 지나면 저절로 떨어진다');
});

test('011 설화교체 — 분신을 두고 미끄러지고, 다시 누르면 자리를 바꾼다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g);
  const x0 = h.x; cast(g, 'frSwap', [h.x + 300, h.y]); run(g, 0.3);
  assert.ok(h.x - x0 > 150); assert.equal(h.dc.swap.cl.length, 1);
  cast(g, 'frSwap', [x0, h.y]); run(g, 0.05);
  assert.ok(Math.abs(h.x - x0) < 20, '분신 자리로'); assert.ok(h.dc.swap.cl[0].x - x0 > 150);
  run(g, 3); assert.equal(h.dc.swap, null);
});

test('011 낙화귀원 — 36.5℃ 로 · 최근 8초 체온 소모의 40%(최대 체력 20% 까지) · 만화동천 중에는 못 쓴다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); h.hp = h.max; temp(g, 4); run(g, 3);
  const lost = h.dc.dl.reduce((a, e) => a + e[1], 0);
  assert.ok(lost > 0);
  fresh(g); h.hp = h.max - lost - 50;
  const before = h.hp; cast(g, 'frRecall'); run(g, 1.1);
  assert.equal(h.dc.tier, 0);
  const back = h.hp - before;
  assert.ok(Math.abs(back - Math.round(lost * 0.4)) <= Math.ceil(h.max * 0.04) + 2, `${back} / ${lost}`);   // 기술 1초 동안 −150℃ 소모가 조금 더 붙는다
  h.dc.dl = [[h.dc.clk, h.max]]; h.hp = h.max * 0.5; fresh(g); h.hp = h.max * 0.5; cast(g, 'frRecall'); run(g, 1.1);
  assert.ok(h.hp - h.max * 0.5 <= h.max * 0.25, `최대 체력 20% 까지(자연 회복 조금) ${h.hp - h.max * 0.5} ${h.max}`);
  fresh(g); cast(g, 'frUlt'); run(g, 1.3); cast(g, 'frRecall'); run(g, 0.05); assert.equal(h.dc.cd.frRecall, 0, '만화동천 중에는 못 쓴다');
});

test('011 만화동천 — 절대영도 구역 · 걸은 길에 꽃 · 종화는 꽃 · 각인만큼 세진다 · 끝나면 36.5℃', () => {
  const final = (walk, marks) => {
    const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 120);
    run(g, 0.1); fresh(g);
    cast(g, 'frUlt'); run(g, 1.3);
    assert.equal(h.dc.tier, 7); assert.ok(h.dc.zone);
    temp(g, 0); run(g, 0.1); assert.equal(h.dc.tier, 7, '온도를 바꿀 수 없다');
    for (let i = 0; i < walk; i++) { h.x += 10; run(g, 1 / 60); }
    h.hp = h.max; h.dc.rem = []; h.dc.mk.clear(); const fl = h.dc.zone.fl.length;
    if (marks) h.dc.mk.set(o, { n: marks, t: 5, imm: 0, lc: null });
    const t0 = tot(g); cast(g, 'frUlt'); run(g, 1.25);
    assert.equal(h.dc.ult, 0); assert.equal(h.dc.tier, 0); assert.equal(h.dc.zone, null);
    return [fl, tot(g) - t0];
  };
  const [f0, d0] = final(0, 0), [f1, d1] = final(40, 0), [, d2] = final(0, 3);
  assert.equal(f0, 0); assert.ok(f1 >= 4, `꽃 ${f1}`);
  assert.ok(Math.abs(d1 / d0 - (300 + 8 * f1) / 300) < 0.02, `${d1} / ${d0}`);
  assert.ok(Math.abs(d2 / d0 - (300 + 40 * 3) / 300) < 0.02, `${d2} / ${d0}`);
});

test('011 만화동천 — 끝내기 전에 체력이 다하면 쓰러진다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g); h.hp = h.max * 0.02;
  cast(g, 'frUlt'); run(g, 4.5);
  assert.ok(h.down > 0);
  assert.equal(h.dc.ult, 0);
});

test('011 얼음꽃 — 30개 · 15초', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1);
  for (let i = 0; i < 40; i++) h.dc.rem.push({ x: h.x, y: h.y, t: 0 });
  run(g, 0.05); assert.ok(h.dc.rem.length >= 30);
  run(g, FR_REM.life + 0.1); assert.equal(h.dc.rem.length, 0);
});

/* 결투 — 사람에게는 pvp 배율(절대영도 ×3) · 사슬은 돌진하면 터져 묶는다 · 각인 둔화 · 빙결 */
function duel() {
  const g = makeWorld(); g.out = []; g.mySeat = 0; g.test = 1;
  const seats = [0, 1].map((i) => ({ id: `d${i}`, name: `결투${i}`, hero: { name: `결투${i}`, job: i ? 'mage' : 'warrior', elem: 'frost', gender: 'f' } }));
  rpgSyncSeats(g, seats);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 400, ts: 0, stats: { str: 100, int: 100, hp: 200 }, bag: { oc: 1, w: [], n: 1 } }, s.id));
  g.mobs = [];
  const h = g.heroes[0], o = g.heroes[1];
  assert.ok(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert.ok(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + 0.05);
  [h, o].forEach((q, i) => { q.map = 'arena'; q.x = 1000 + i * 200; q.y = 900; q.inv = 0; q.auto = 0; q.calm = 0; q.pvpOn = 1; });
  h.dqt = 1; unlockDancer(h, FROST_ID); temp(g, 0); run(g, 0.05);
  o.max = o.hp = 1e9;                                                  // 상한에 닿지 않게 — 배율만 본다
  return { g, h, o };
}
test('011 결투 — 사람에게 주는 피해는 pvp 배율(절대영도 ×3, 몹 ×6)', () => {
  const dmg = (tier) => {
    const { g, h, o } = duel();
    if (tier) { temp(g, tier); run(g, 1.05); }
    for (const k in h.dc.cd) h.dc.cd[k] = 0; h.hp = h.max;
    const hp = o.hp; cast(g, 'frSeal', [o.x, o.y]); run(g, 0.05);
    return hp - o.hp;
  };
  const a = dmg(0), b = dmg(7);
  assert.ok(a > 0);
  assert.ok(Math.abs(b / a - 3) < 0.01, `${b} / ${a}`);
});
test('011 결투 — 만화동천 중에도 결투용 물약은 회복된다(다른 회복은 그대로 0)', () => {
  const { g, h } = duel();
  h.hp = h.max; cast(g, 'frUlt'); run(g, 1.4); assert.ok(h.dc.ult > 0); assert.equal(h.dc.tier, 7);
  h.hp = h.dc.hpPrev = h.max * 0.4; run(g, 0.05);
  const n = h.duelPotions, a = h.hp;
  assert.ok(rpgShop(g, 0, { op: 'puse', id: 'heal_s' }).ok); const got = h.hp - a; assert.ok(got > 0);
  run(g, 0.1);
  assert.equal(h.duelPotions, n - 1); assert.ok(h.hp - a > got * 0.9, `물약 ${got} · 남은 몫 ${h.hp - a}`);
  const b = h.hp; h.hp += h.max * 0.1; run(g, 0.05); assert.ok(h.hp <= b, '물약이 아닌 회복은 막힌다');
});
test('011 결투 — 사슬이 걸린 상대가 돌진하면 터져 속박 · 각인이 쌓이면 둔화 · 다섯이면 빙결', () => {
  const { g, h, o } = duel();
  temp(g, 1); run(g, 1.05);
  cast(g, 'frSeal', [o.x, o.y]); run(g, 0.1);
  assert.equal(h.dc.seals[0].ch.length, 1);
  const hp = o.hp; o.dash = 0.16; o.dvx = 1400; o.dvy = 0; run(g, 0.05);
  assert.ok(o.hp < hp, '터졌다'); assert.ok(o.cc.root > 0.5, '속박');
  assert.equal(markN(h, o), 1, '꽃 + 터짐도 한 시전이라 1 중첩');
  run(g, 0.3); assert.ok(o.cc.slowAmt >= 0.05, '1 중첩 둔화 5%');
  for (let i = 0; i < 4; i++) { for (const k in h.dc.cd) h.dc.cd[k] = 0; cast(g, 'frSeal', [o.x, o.y]); run(g, 0.45); }
  assert.ok(o.cc.stun > 0.3, `다섯 중첩 빙결 ${markN(h, o)} ${JSON.stringify(h.dc.mk.get(o))} ${JSON.stringify(o.cc)}`); assert.ok(h.dc.mk.get(o).imm > 0);
});

test('스냅샷 줄 76 — 손님 화면이 같은 값을 본다', () => {
  for (const job of [FLAME_ID, FROST_ID]) {
    const g = world(job), h = g.heroes[0];
    run(g, 0.1); if (job === FROST_ID) { temp(g, 4); run(g, 1.05); dummy(g, 150); cast(g, 'frSeal', [h.x + 150, h.y]); run(g, 0.2); } else { cast(g, 'flSeed', [h.x + 100, h.y]); run(g, 0.3); }
    const v = { }; applyDancer(v, JSON.parse(JSON.stringify(packDancer(h))));
    const a = dancerView(h), b = dancerView(v);
    assert.equal(b.job, job); assert.equal(b.tier, a.tier); assert.equal(b.fl.length, a.fl.length);
    assert.deepEqual(b.ob, a.ob); assert.equal(b.re, a.re); assert.deepEqual(Object.keys(b.cd), Object.keys(a.cd));
    applyDancer(v, 0); assert.equal(v.dcv, null);
  }
  assert.ok(FR_SKILLS.frWeapon.at === 2);
});

/* 12월 19일 실제 게임 — 저장(bag.hj)에 남는다 · 관리자 /엔카 · /세카 · 스킬 설명 창 */
import { cleanHj } from '../src/game/gamblerJob.js';
import { rpgAdminCmd } from '../src/game/adminCmd.js';
import { gameSkillInfo } from '../src/game/gameSkillInfo.js';

test('실제 게임 저장 — 010 · 011 직업 칸이 cleanHj 를 지난다(빌린 trial 은 원래 값으로)', () => {
  const hj = cleanHj({ active: FROST_ID, jobs: { [FLAME_ID]: { lv: 7 }, [FROST_ID]: { lv: 3 } }, version: 1 });
  assert.equal(hj.active, FROST_ID); assert.equal(hj.jobs[FLAME_ID].lv, 7); assert.equal(hj.jobs[FROST_ID].lv, 3);
  assert.equal(cleanHj({ active: FLAME_ID, jobs: { [FLAME_ID]: { lv: 1 } }, trial: 1, prev: null }), null);
});

test('관리자 /엔카 · /세카 — 켜기 · 직업 레벨 · 끄기(실제 게임 방)', () => {
  const g = world(FLAME_ID), h = g.heroes[0];
  g.test = 0; h.admin = true; h.map = 'plaza'; h.bag.hj = null;
  rpgAdminCmd(g, 0, '/세카 연습 120');
  assert.equal(h.bag.hj.active, FROST_ID); assert.equal(h.bag.hj.jobs[FROST_ID].lv, 120); assert.ok(dancerOn(h));
  rpgAdminCmd(g, 0, '/ENKA 연습');
  assert.equal(h.bag.hj.active, FLAME_ID);
  rpgAdminCmd(g, 0, '/엔카 연습 끄기');
  assert.equal(h.bag.hj.active, ''); assert.ok(!dancerOn(h));
});

test('스킬 설명 창 — 010 평타 + 9칸 · 011 평타 + 10칸', () => {
  const a = gameSkillInfo(world(FLAME_ID).heroes[0]), b = gameSkillInfo(world(FROST_ID).heroes[0]);
  assert.equal(a.info.id, FLAME_ID); assert.equal(a.info.skills.length, 9);
  assert.equal(b.info.id, FROST_ID); assert.equal(b.info.skills.length, FR_SLOTS.length);
  for (const q of [...a.info.skills, ...b.info.skills]) assert.ok(q.name && q.desc.length && !q.stats.some(([, v]) => /NaN|undefined/.test(String(v))), q.s);
  for (const r of [...a.info.rules, ...b.info.rules]) assert.ok(!/NaN|undefined/.test(r), r);
});
