/* 히든 직업 010 화염의 무희 · 011 설화의 무희(12월 18일 — 격자 연습장에만) — 기획서 2.0 5장 · 11장 시험 가운데 판정으로 볼 수 있는 것 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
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

test('연습장에서만 켜진다 · 히든 계열 · 사거리 310 / 150', () => {
  assert.equal(DANCER.live, false);
  const g = world(FLAME_ID), h = g.heroes[0];
  assert.ok(dancerOn(h)); assert.equal(hiddenOf(h), FLAME_ID);
  assert.equal(hiddenRange(FLAME_ID), 310); assert.equal(hiddenRange(FROST_ID), 150);
  h.map = 'plaza'; h.dqt = 0; assert.ok(!dancerOn(h), '실제 게임에서는 꺼져 있다');   // 테스트 서버(h.dqt — 획득 루트 시험)에서는 켜진다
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

test('011 절대영도 — 체력 1 보호 없이 약 8.33초에 쓰러진다(무적이어도)', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  rpgTrain(g, 0, { op: 'god' });
  run(g, 0.1); h.hp = h.max; temp(g, 7);
  run(g, 8.2); assert.ok(h.down <= 0 && h.hp > 0, `8.2초 ${h.hp}`);
  run(g, 0.3); assert.ok(h.down > 0, '8.5초 안에 쓰러진다');
  assert.equal(h.dc.tier, 0, '쓰러지면 36.5℃');
});

test('011 월백 — 절대영도 24% 는 납도 전에 쓰러지고 25% 넘으면 산다', () => {
  for (const [pct, alive] of [[0.235, false], [0.255, true]]) {
    const g = world(FROST_ID), h = g.heroes[0]; dummy(g, 150);
    run(g, 0.1); temp(g, 7); run(g, 1.05);
    h.hp = h.max * pct; cast(g, 'frWeapon', [h.x + 300, h.y]); run(g, 2.05);
    assert.equal(h.down <= 0, alive, `${pct}`);
  }
});

test('011 월백 — 참격 묶음은 대상당 한 번(타격 수는 줄 수와 상관없이 2) · 절대영도 피해 6배', () => {
  const dmg = (tier) => {
    const g = world(FROST_ID), h = g.heroes[0]; dummy(g, 200);
    run(g, 0.1); if (tier) { temp(g, tier); run(g, 1.05); } h.hp = h.max;
    const t0 = tot(g), n0 = hits(g); cast(g, 'frWeapon', [h.x + 300, h.y]); run(g, 2.1);
    return [tot(g) - t0, hits(g) - n0];
  };
  const [a, na] = dmg(0), [b, nb] = dmg(7);
  assert.equal(na, 2); assert.equal(nb, 2);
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

/* ── 12월 19일 011 전면 개편(설계안 「SEKKA 011 — 설화」) ── */
const fresh = (g) => { const h = g.heroes[0]; for (const k in h.dc.cd) h.dc.cd[k] = 0; h.hp = h.max; };

test('011 키 — 1 2 3 4 R Z F H G + X(무기 스킬)', () => {
  assert.deepEqual(FR_SLOTS.map((q) => FR_SKILLS[q.s].key), ['1', '2', '3', '4', 'R', 'Z', 'F', 'H', 'G', 'X']);
  assert.deepEqual(FR_SLOTS.map((q) => q.act), ['use1', 'use2', 'bSmash', 'bSword', 'use5', 'adv', 'bShot', 'bWave', 'advUlt', 'wskill']);
  assert.deepEqual(FR_SLOTS.map((q) => FR_SKILLS[q.s].cd), [6, 12, 22, 16, 35, 24, 12, 30, 90, 35]);
});

test('011 빙화백참 — 꽃잎이 세 번 베고 박힌다 · 다시 누르면 박힌 수만큼 깨진다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 200);
  run(g, 0.1); fresh(g);
  const n0 = hits(g); cast(g, 'frPetal', [o.x, o.y]); run(g, 1.6);
  assert.equal(hits(g) - n0, FR_SKILLS.frPetal.n * FR_SKILLS.frPetal.hits, '8장 × 3번');
  assert.equal(h.dc.emb[0].n, FR_SKILLS.frPetal.n);
  assert.ok(h.dc.cd.frPetal > 0);
  const t0 = tot(g), n1 = hits(g); cast(g, 'frPetal'); run(g, 0.1);
  assert.equal(hits(g) - n1, 1, '박힌 꽃잎은 한 번에 깨진다');
  assert.equal(h.dc.emb.length, 0); assert.ok(tot(g) > t0);
  assert.ok(h.dc.rem.length >= 1, '잔재를 남긴다');
});

test('011 백화유영 — 다시 누를 때마다 꽃으로 옮겨 가며 길을 베고, 마지막에 길마다 참격이 다시 인다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g);
  cast(g, 'frBlink', [h.x + 300, h.y]); run(g, 0.1);
  const fl = h.dc.blink.fl;
  assert.equal(fl.length, FR_SKILLS.frBlink.n);
  const o = dummy(g, (fl[0].x - h.x) / 2, (fl[0].y - h.y) / 2 / RPG.squash);
  const n0 = hits(g); cast(g, 'frBlink', [fl[0].x, fl[0].y]); run(g, 0.3);
  assert.equal(Math.round(h.x), fl[0].x, '고른 꽃으로 옮겨 갔다');
  assert.equal(hits(g) - n0, 1, '길 위 적을 벤다');
  for (let i = 1; i < fl.length; i++) { cast(g, 'frBlink', [fl[i].x, fl[i].y]); run(g, 0.25); }
  assert.equal(h.dc.blink, null, '꽃을 다 지나면 끝');
  const n1 = hits(g); run(g, 1.5);
  assert.ok(hits(g) - n1 >= 1, '지나온 길에서 참격이 다시 인다');
  assert.ok(o);
});

test('011 천년설목 — 뿌리 · 떨어지는 꽃으로 치고, 다시 누르면 무너지며 크게 깨진다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 200);
  run(g, 0.1); fresh(g);
  const n0 = hits(g); cast(g, 'frTree', [o.x, o.y]); run(g, 2);
  assert.ok(h.dc.tree); assert.ok(hits(g) - n0 >= 2);
  const t0 = tot(g); cast(g, 'frTree'); run(g, 0.05);
  assert.equal(h.dc.tree, null);
  const big = tot(g) - t0;
  // 끝까지 두면 절반
  const g2 = world(FROST_ID), h2 = g2.heroes[0], o2 = dummy(g2, 200);
  run(g2, 0.1); fresh(g2); cast(g2, 'frTree', [o2.x, o2.y]); run(g2, FR_SKILLS.frTree.life - 0.05);
  const t1 = tot(g2); run(g2, 0.1);
  assert.equal(h2.dc.tree, null);
  assert.ok(Math.abs((tot(g2) - t1) / big - 0.5) < 0.2, `${tot(g2) - t1} / ${big}`);
});

test('011 빙련옥 — 끌어당겨 가두고(일반 적) 마지막에 깨진다 · 절대영도는 한 번 더', () => {
  const blooms = (tier) => {
    const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 250);
    run(g, 0.1); if (tier) { temp(g, tier); run(g, 1.05); } fresh(g);
    const n0 = hits(g); cast(g, 'frLotus', [o.x, o.y]); run(g, 3.2);
    return hits(g) - n0;
  };
  assert.equal(blooms(0), FR_SKILLS.frLotus.ticks + 1);
  assert.equal(blooms(7), FR_SKILLS.frLotus.ticks + 2);
});

test('011 설화신녀 — 평타 · 기술을 따라 베고, 벤 자리 꽃이 다음 베기에 터진다 · 다시 누르면 꽃을 심고 사라진다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 120);
  run(g, 0.1); fresh(g);
  cast(g, 'frGoddess'); run(g, 0.7);
  assert.ok(h.dc.god);
  const n0 = hits(g); cast(g, 'frPetal', [o.x, o.y]); run(g, 0.05);
  assert.ok(hits(g) - n0 >= 1, '기술을 따라 벤다');
  assert.equal(h.dc.god.fl.length, 1, '벤 자리에 얼음꽃');
  run(g, 0.35); const n1 = hits(g); h.dc.cd.frBlink = 0; cast(g, 'frBlink', [h.x + 300, h.y]); run(g, 0.05);
  assert.ok(hits(g) - n1 >= 2, '꽃이 터지고 다시 벤다');
  cast(g, 'frGoddess', [o.x, o.y]); run(g, 1.2);
  assert.equal(h.dc.god, null);
});

test('011 월하빙화 — 공중에서는 맞지 않고, 내려찍은 자리로 옮겨 간다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 250);
  run(g, 0.1); fresh(g);
  cast(g, 'frMoonfall', [o.x, o.y]); run(g, 0.7);
  const hp = h.hp; rpgSandboxHit(g, 0, 0.1); assert.equal(h.hp, hp, '공중');
  run(g, 1.3);
  assert.ok(Math.hypot(h.x - o.x, h.y - o.y) < 40, '착지');
});

test('011 화경전생 — 맞으면(뒤에서도) 막고 공격자 뒤로 옮겨 반격 · 맞지 않으면 다시 눌러 옮겨 간다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g); h.dir = 1;
  cast(g, 'frRebirth', [h.x - 200, h.y]); run(g, 0.1);
  const hp = h.hp; rpgSandboxHit(g, 0, 0.1); assert.equal(h.hp, hp, '막았다');
  run(g, 0.4); assert.equal(h.dc.mirror, null);
  rpgSandboxHit(g, 0, 0.1); assert.ok(h.hp < hp, '두 번째는 맞는다');
  fresh(g);
  const x0 = h.x; cast(g, 'frRebirth', [h.x + 200, h.y]); run(g, 0.1); cast(g, 'frRebirth', [h.x + 200, h.y]); run(g, 0.3);
  assert.ok(h.x - x0 > 150, '포인터 쪽으로');
});

test('011 낙화귀원 — 잔재를 거둬 36.5℃ 로 · 냉각으로 잃은 체력만 일부 되찾는다', () => {
  const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 150);
  run(g, 0.1); h.hp = h.max; temp(g, 6); run(g, 3);
  const lost = h.dc.drained;
  assert.ok(lost > 0);
  fresh(g); h.hp = h.max - lost;
  cast(g, 'frPetal', [o.x, o.y]); run(g, 1.6); cast(g, 'frPetal'); run(g, 0.1);
  const rem = h.dc.rem.length;
  assert.ok(rem >= 1);
  temp(g, 0); run(g, 1.05);
  const drained = h.dc.drained; h.hp = h.max - drained - 500;          // 맞아서 잃은 500 은 되찾지 않는다
  const before = h.hp; cast(g, 'frRecall'); run(g, 1.1);
  assert.equal(h.dc.tier, 0); assert.equal(h.dc.rem.length, 0);
  const back = h.hp - before;
  assert.ok(back > 0 && back <= drained * FR_SKILLS.frRecall.healMax + 1, `${back} / ${drained}`);
  assert.equal(h.dc.drained, 0);
});

test('011 만화동천 — 절대영도에 묶이고(온도 못 바꿈) 칠수록 꽃이 자라 종화가 세진다 · 끝나면 36.5℃', () => {
  const final = (swings) => {
    const g = world(FROST_ID), h = g.heroes[0], o = dummy(g, 120);
    run(g, 0.1); fresh(g);
    cast(g, 'frUlt'); run(g, 1.3);
    assert.equal(h.dc.tier, 7); assert.ok(h.dc.ult > 0);
    temp(g, 0); run(g, 0.1); assert.equal(h.dc.tier, 7, '온도를 바꿀 수 없다');
    for (let i = 0; i < swings; i++) { fresh(g); cast(g, 'frLotus', [o.x, o.y]); run(g, 2.6); }
    h.hp = h.max; const bl = h.dc.bloom;
    const t0 = tot(g), n0 = hits(g); cast(g, 'frUlt'); run(g, 1.25);
    assert.equal(h.dc.ult, 0); assert.equal(h.dc.tier, 0);
    return [bl, tot(g) - t0, hits(g) - n0];
  };
  const [b0, d0] = final(0), [b1, d1] = final(1);
  assert.equal(b0, 0); assert.ok(b1 > 0);
  assert.ok(d1 > d0, `${d1} > ${d0}`);
});

test('011 만화동천 — 끝내기 전에 체력이 다하면 쓰러진다', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1); fresh(g); h.hp = h.max * 0.3;
  cast(g, 'frUlt'); run(g, 4.5);
  assert.ok(h.down > 0);
  assert.equal(h.dc.ult, 0);
});

test('011 설화잔재 — 30개 · 15초', () => {
  const g = world(FROST_ID), h = g.heroes[0];
  run(g, 0.1);
  for (let i = 0; i < 40; i++) h.dc.rem.push({ x: h.x, y: h.y, t: 0 });
  run(g, 0.05); assert.ok(h.dc.rem.length >= 30);
  run(g, FR_REM.life + 0.1); assert.equal(h.dc.rem.length, 0);
});

test('스냅샷 줄 76 — 손님 화면이 같은 값을 본다', () => {
  for (const job of [FLAME_ID, FROST_ID]) {
    const g = world(job), h = g.heroes[0];
    run(g, 0.1); if (job === FROST_ID) { temp(g, 4); run(g, 1.05); cast(g, 'frTree', [h.x + 150, h.y]); run(g, 0.2); } else { cast(g, 'flSeed', [h.x + 100, h.y]); run(g, 0.3); }
    const v = { }; applyDancer(v, JSON.parse(JSON.stringify(packDancer(h))));
    const a = dancerView(h), b = dancerView(v);
    assert.equal(b.job, job); assert.equal(b.tier, a.tier); assert.equal(b.fl.length, a.fl.length);
    assert.deepEqual(b.ob, a.ob); assert.equal(b.re, a.re); assert.deepEqual(Object.keys(b.cd), Object.keys(a.cd));
    applyDancer(v, 0); assert.equal(v.dcv, null);
  }
  assert.ok(FR_SKILLS.frWeapon.at === 2);
});
