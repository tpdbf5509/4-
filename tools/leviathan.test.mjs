/* 히든 직업 Leviathan 007(11월 30일 — 격자 연습장에만) — 기획서 판정 규칙 · 시트 규격 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { RPG, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf, rpgSandboxHit, rpgPack, rpgApply } from '../src/game/rpg.js';
import { cleanBag } from '../src/game/shop.js';
const rpgTrainHit = (g) => rpgSandboxHit(g, 0, 0.1);
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { LV_SLOW, LV_HUNT, LV_CALL, LV_DIVE, LV_UNLOCK } from '../src/game/leviathanData.js';
// 직업 레벨 1(수압 최대 100)에서 모든 스킬을 쓰는 시험 — 해금 조건을 잠깐 모두 1레벨로(12월 7일 해금 뒤)
const lv1Open = (fn) => () => { const keep = { ...LV_UNLOCK }; for (const k in LV_UNLOCK) LV_UNLOCK[k] = { lv: 1 }; try { return fn(); } finally { Object.assign(LV_UNLOCK, keep); } };
import { LEVIATHAN, LV_UNIT, LV_BASE_MUL, LV_SLASH, LV_SKILLS, LV_AVATAR, LV_BREACH, LV_SLOTS, LV_JUDGE, LV_DESCENT } from '../src/game/leviathanData.js';
import { unlockLeviathan, leviathanOn, leviathanView } from '../src/game/leviathanJob.js';
import { LEVIATHAN_PFX, LEVIATHAN_FILL, LEVIATHAN_ART } from '../src/game/leviathanPxData.js';
import { LV_FIT } from '../src/game/leviathanArt.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

const world = (opt = { lv: 200, tr: [[50, 0], [50, 0], [50, 0]] }) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockLeviathan(h, opt); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });   // 자동 평타를 꺼 스킬 타격만 센다 · 모든 스킬이 열린 상태(12월 7일 해금)
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; if (pt) h.inputPt = pt; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
test('실제 게임에 열렸다(12월 6일) · 히든 계열 사거리', () => {
  assert.equal(LEVIATHAN.live, true);
  const g = world(), h = g.heroes[0];
  assert.ok(leviathanOn(h)); assert.equal(hiddenOf(h), 'leviathan');
  assert.equal(hiddenRange('leviathan'), LV_SLASH.r);
  h.map = 'plaza'; assert.ok(leviathanOn(h));
  LEVIATHAN.live = false; try { assert.ok(!leviathanOn(h)); } finally { LEVIATHAN.live = true; }   // 되돌리면 연습장에서만
  assert.deepEqual(LV_SLOTS.map(q => q.act), ['use1', 'use2', 'bSmash', 'use5', 'adv', 'skill', 'bShot', 'bWave', 'bHook', 'bPierce', 'bOrigin']);
  assert.equal(LV_BASE_MUL, 2);
  assert.equal(LV_SKILLS.hunt.cd, 55);
  assert.equal(LV_SKILLS.hunt.camera.zoom, 0.78);
});

test('심해의 파쇄격 — 세 타격 모두 원 안의 앞뒤와 옆을 맞히고 연계가 초기화된다', () => {
  const g = world(), h = g.heroes[0], { x, y } = h, { r } = LV_SLASH;
  const inside = r - 10, outside = r + 35;
  const spots = [[inside, 0], [-inside, 0], [0, inside], [0, -inside], [0, r + 4], [outside, 0], [0, -outside]];
  sandboxDummies(g, h.map, spots.map(([dx, dy]) => [x + dx, y + dy * RPG.squash]));
  const dummies = g.mobs.filter(m => m.type === 'dummy' && m.map === h.map);
  run(g, h.cd + 0.05);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true });
  run(g, 1 / 60);
  assert.equal(h.cd, 0.48);
  assert.ok(LV_SLASH.hits.every(({ at }) => at < h.cd));
  let frame = 1;
  for (const [i, phase] of LV_SLASH.hits.entries()) {
    const next = Math.round((i * LV_SLASH.gap + phase.at + 0.03) * 60);
    run(g, (next - frame) / 60);
    frame = next;
    assert.equal(trainView(g, h).hits, (i + 1) * 5);
    assert.deepEqual(dummies.map(m => m.flash > 0), [true, true, true, true, true, false, false]);
    const wave = g.fx.find(f => f.kind === 'sk_lv_slash' && f.combo === i);
    const warn = g.fx.find(f => f.kind === 'sk_lv_warn' && f.skill === 'slash' && f.combo === i);
    const { len, arc } = LV_SLASH.visual;
    assert.equal(warn, undefined);
    assert.deepEqual([wave.x, wave.y, wave.len, wave.arc, wave.life], [x, y, len, arc, LV_SLASH.gap]);   // 3타도 같은 물살
  }
  rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  run(g, LV_SLASH.reset);
  assert.equal(leviathanView(h).combo, 0);
});

test('심해의 파쇄격 — 자동 평타가 원 안에 있는 뒤쪽 적을 감지한다', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x - LV_SLASH.r + 10, h.y]]);
  rpgInput(g, { cls: 0, kind: 'auto', dir: true });
  run(g, h.cd + LV_SLASH.hits[0].at + 0.1);
  assert.equal(trainView(g, h).hits, 1);
});

test('심해의 파쇄격 — 공격 직후에 짧게 누른 입력도 다음 타격까지 남는다', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x + 100, h.y]]);
  const tap = () => {
    rpgInput(g, { cls: 0, kind: 'fire', dir: true });
    rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  };
  run(g, h.cd + 0.05);
  tap();
  run(g, 5 / 60);
  tap();
  run(g, 0.45);
  assert.ok(g.fx.some(f => f.kind === 'sk_lv_slash' && f.combo === 1));
  run(g, 0.05);
  tap();
  run(g, 0.9);
  assert.equal(trainView(g, h).hits, 3);
});

// 겨눈 자리 앞뒤와 옆에 허수아비를 놓고 선딜, 각 타격 수, 빗나가는 범위를 함께 본다.
for (const [skill, spots, expected] of [
  ['chase', [[100, 0], [350, 0], [130, 160]], [2]],
  ['tail', [[-150, 0], [130, 0], [340, 0]], [2, 4]],
  ['call', [[400, 0], [400, 300]], [1, 2, 3, 4, 5]],
  ['hunt', [[200, 0], [610, 130], [400, 270]], [2, 4, 6]],
  ['geyser', [[400, 0], [400, 165], [400, 280], [400, 370]], [1, 3, 6]],
  ['tide', [[100, 0], [720, 40], [700, 100]], [2]],
]) {
  test(LV_SKILLS[skill].name + ' — 예고한 범위 안에서만 단계별 타격', () => {
    const g = world(), h = g.heroes[0], D = LV_SKILLS[skill];
    sandboxDummies(g, h.map, spots.map(([dx, dy]) => [h.x + dx, h.y + dy * RPG.squash]));
    cast(g, skill, [h.x + 400, h.y]);
    cast(g, skill, [h.x - 400, h.y]);
    assert.equal(leviathanView(h).cd[skill], D.cd);
    h.x -= 250;
    let frame = 0;
    for (const [i, p] of D.hits.entries()) {
      const before = Math.ceil(p.at * 60) - 2;
      run(g, (before - frame) / 60);
      assert.equal(trainView(g, h).hits, expected[i - 1] || 0);
      run(g, 4 / 60);
      frame = before + 4;
      assert.equal(trainView(g, h).hits, expected[i]);
    }
  });
}

test('대해일 습격 — 가운데를 채운 범위가 전방으로 순차 타격한다', () => {
  const g = world(), h = g.heroes[0], { x, y } = h;
  cast(g, 'avatar', [x + 400, y]);
  const wave = g.fx.find((f) => f.kind === 'sk_lv_avatar');
  const warn = g.fx.find((f) => f.kind === 'sk_lv_warn' && f.skill === 'avatar');
  assert.deepEqual(wave.profile, warn.profile);
  assert.deepEqual(wave.profile, [{ d: 15, w: 160 }, { d: 520, w: 610 }, { d: 590, w: 290 }]);
  const spots = [
    [60, 0], [100, 75],
    [300, -165], [300, 165], [330, 0],
    [455, 0], [510, -245], [510, 245], [575, 100],
    [100, 174], [-20, 0], [575, 240], [620, 0], [500, 345], // 바깥쪽 · 뒤쪽 · 깎인 끝 모서리
  ];
  sandboxDummies(g, h.map, spots.map(([dx, dy]) => [x + dx, y + dy * RPG.squash]));
  const alreadyHit = g.mobs.find((m) => m.type === 'dummy' && m.di === 0);
  const expected = [0, 2, 5, 9];
  h.x -= 180;
  let frame = 0;
  for (const [i, p] of LV_AVATAR.hits.entries()) {
    const before = Math.ceil(p.at * 60) - 2;
    run(g, (before - frame) / 60);
    assert.equal(trainView(g, h).hits, expected[i]);
    run(g, 4 / 60);
    frame = before + 4;
    assert.equal(trainView(g, h).hits, expected[i + 1]);
    if (i === 0) alreadyHit.x = x + 300; // 다음 타격 지점으로 옮겨도 다시 맞지 않는다.
  }
});

test('꼬리 강타는 일반 몹을 밀고 둔화하며, 지각과 소용돌이는 당긴다', () => {
  for (const skill of ['chase', 'tail', 'call']) {
    const g = world(), h = g.heroes[0];
    sandboxMobs(g, h.map, [[h.x + 110, h.y, 'wolf']]);
    const wolf = g.mobs.find(m => m.sb);
    wolf.hp = wolf.max = 1e9;
    wolf.stun = 3;
    const before = wolf.x;
    cast(g, skill, [h.x + (skill === 'call' ? 40 : 240), h.y]);
    run(g, LV_SKILLS[skill].hits[0].at + 0.12);
    if (skill === 'chase') {
      assert.ok(wolf.x > before && wolf.ps > 0 && wolf.psA === 0.1);   // 슬로우 10%(12월 5일)
    } else assert.ok(wolf.x < before);
  }
});

test('심연 잠수 — 지정 지점까지 잠수 중 회피하고 도착지에서 한 번 타격한다', () => {
  const g = world(), h = g.heroes[0], D = LV_SKILLS.dive;
  const x = h.x + D.reach, y = h.y;
  sandboxDummies(g, h.map, [[x, y], [h.x - 40, y]]);
  cast(g, 'dive', [x + 300, y]);
  run(g, D.dodge[0] - 0.05); assert.ok(!leviathanView(h).dodge);
  run(g, 0.16); assert.ok(leviathanView(h).dodge && h.x < x);
  run(g, D.hits[0].at); assert.ok(!leviathanView(h).dodge);
  assert.equal(h.x, x); assert.equal(trainView(g, h).hits, 1);
});

test('R 고래의 도약 — 0.65초에 한 번만 맞고 일반 몹은 밀려나며 슬로우 20%(12월 5일)', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, SANDBOX.id, [[h.x + 300, h.y]]);
  cast(g, 'breach', [h.x + 300, h.y]);
  run(g, LV_BREACH.hit - 0.05); assert.equal(trainView(g, h).hits, 0);
  run(g, 0.1); assert.equal(trainView(g, h).hits, 1);
  run(g, 1.2); assert.equal(trainView(g, h).hits, 1, '정점 · 하강은 다시 치지 않는다');
  const g2 = world(), h2 = g2.heroes[0];
  sandboxMobs(g2, SANDBOX.id, [[h2.x + 300, h2.y, 'wolf']]);
  const m = g2.mobs.find((q) => q.sb && q.type === 'wolf'); m.x = h2.x + 300; m.y = h2.y; m.stun = 3;   // 걸어오지 않게 세워 둔다
  m.hp = m.max = 1e9;
  cast(g2, 'breach', [m.x - 60, m.y]); run(g2, LV_BREACH.hit + 0.25);
  assert.ok(m.x > h2.x + 330 && !(m.air > 0) && m.psA === 0.2, '띄우지 않고 원 밖 쪽으로 민다');
});

test('거리 1 = 50 · pixelfx 시트 규격이 manifest 와 같다 · 그림 파일이 있다', () => {
  assert.equal(LV_UNIT, 50);
  const man = JSON.parse(fs.readFileSync(new URL('../design/effects/pixelfx/leviathan/manifest.json', import.meta.url)));
  assert.deepEqual(LEVIATHAN_PFX, man);
  for (const f of ['whale-breach', 'shark', 'leviathan-head', 'whale-parts']) assert.ok(fs.existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/leviathan/${f}.webp`, import.meta.url)), f);
  for (const k of Object.keys(man)) assert.ok(fs.existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/leviathan/px/${k}.webp`, import.meta.url)), k);
});

test('유효 크기(fill) — 모든 pixelfx · 본체 시트에 칸 안의 그림 상자가 있고 한 개 최대 배율은 3배 아래(12월 4일)', () => {
  for (const [name, T] of Object.entries(LEVIATHAN_PFX)) {
    if (name === 'lv_pf_glow') continue;
    const [x0, y0, x1, y1] = LEVIATHAN_FILL[name];
    assert.ok(x0 >= 0 && y0 >= 0 && x1 <= T.w && y1 <= T.h && x1 > x0 && y1 > y0, name);
  }
  for (const name of ['hunt-wall', 'avatar-crest', 'hunt-serpent']) {
    const T = LEVIATHAN_ART[name], [, , x1, y1] = T.fill;
    assert.ok(x1 <= T.w && y1 <= T.h && T.cy === y1, name);
    assert.ok(fs.existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/leviathan/${name}.webp`, import.meta.url)), name);
  }
  assert.ok(LV_FIT.maxK <= 3);
});

test('K 해일의 심판 — 물기둥 다섯이 0.35초부터 0.2초 간격으로 솟고 대상마다 한 번 · 일반 몹은 뜬다(12월 4일)', () => {
  const D = LV_JUDGE;
  assert.deepEqual(D.hits.map(p => +p.at.toFixed(2)), [0.35, 0.55, 0.75, 0.95, 1.15]);
  assert.equal(D.cd, 25); assert.equal(D.r, 130);
  const g = world(), h = g.heroes[0];
  // 첫째 · 셋째 · 다섯째 물기둥 자리에 하나씩(12월 5일 흩어진 배치)
  sandboxDummies(g, h.map, [[h.x + D.at[0][0], h.y + D.at[0][1] * 0.78], [h.x + D.at[2][0], h.y + D.at[2][1] * 0.78], [h.x + D.at[4][0], h.y + D.at[4][1] * 0.78]]);
  cast(g, 'judge', [h.x + 600, h.y]);
  run(g, D.rise - 0.03); assert.equal(trainView(g, h).hits, 0);
  run(g, 0.06); assert.equal(trainView(g, h).hits, 1);
  run(g, 0.9); assert.equal(trainView(g, h).hits, 3);
  assert.equal(leviathanView(h).cd.judge > 20, true);
  const g2 = world(), h2 = g2.heroes[0];
  sandboxMobs(g2, SANDBOX.id, [[h2.x + D.at[0][0], h2.y + D.at[0][1] * 0.78, 'wolf']]);
  const m = g2.mobs.find((q) => q.sb && q.type === 'wolf'); m.x = h2.x + D.at[0][0]; m.y = h2.y + D.at[0][1] * 0.78; m.stun = 3;
  cast(g2, 'judge', [h2.x + 600, h2.y]); run(g2, D.rise + 0.02);
  assert.ok(m.air > 0 || m.dead);
});

test('Y 심해룡의 강림 — 포인터 지점(사거리 800) 고정 · 2.10초에 반경 350 안을 한 번 · 일반 몹은 뜨고 밖으로 밀린다(12월 4일)', () => {
  const D = LV_DESCENT;
  assert.equal(D.cd, 45); assert.equal(D.reach, 800); assert.equal(D.r, 350); assert.equal(D.hit, 2.1);
  const g = world(), h = g.heroes[0], x = h.x + 700, y = h.y;
  sandboxDummies(g, h.map, [[x + 330, y], [x + 380, y]]);
  cast(g, 'drake', [x, y]);
  run(g, D.hit - 0.05); assert.equal(trainView(g, h).hits, 0);
  run(g, 0.1); assert.equal(trainView(g, h).hits, 1, '반경 안 하나만');
  run(g, 1); assert.equal(trainView(g, h).hits, 1);
  const g2 = world(), h2 = g2.heroes[0];
  sandboxMobs(g2, SANDBOX.id, [[h2.x + 500, h2.y, 'wolf']]);
  const m = g2.mobs.find((q) => q.sb && q.type === 'wolf'); m.x = h2.x + 500; m.y = h2.y; m.stun = 3; m.hp = m.max = 1e9;
  cast(g2, 'drake', [h2.x + 400, h2.y]); run(g2, D.hit + 0.15);
  assert.ok(m.air > 0 && m.x > h2.x + 500, '띄우고 착지 지점 바깥으로 민다');
});

/* 수압(12월 5일 사용자 기획) */
import { LV_PRESSURE, lvPressureMax, lvPressureTier } from '../src/game/leviathanData.js';
test('수압 — 최대치 · 구간 · 소모 · 고갈 · 심해 역류 · 회복', lv1Open(() => {
  assert.equal(lvPressureMax(1), 100); assert.equal(lvPressureMax(9), 100); assert.equal(lvPressureMax(10), 115); assert.equal(lvPressureMax(200), 400);
  assert.equal(lvPressureTier(100, 100).mul, 1.15); assert.equal(lvPressureTier(76, 100).mul, 1.15); assert.equal(lvPressureTier(75, 100).mul, 1.05);
  assert.equal(lvPressureTier(51, 100).mul, 1.05); assert.equal(lvPressureTier(50, 100).mul, 1); assert.equal(lvPressureTier(26, 100).mul, 1);
  assert.equal(lvPressureTier(25, 100).mul, 0.85); assert.equal(lvPressureTier(1, 100).mul, 0.85); assert.equal(lvPressureTier(0, 100), null);
  assert.equal(lvPressureTier(301, 400).mul, 1.15);
  assert.deepEqual(Object.keys(LV_PRESSURE.cost).sort(), Object.keys(LV_SKILLS).sort());   // 모든 스킬에 소모량

  const g = world({ lv: 1 }), h = g.heroes[0];
  rpgTrain(g, 0, { op: 'nocd' });
  assert.equal(leviathanView(h).p, 100);
  cast(g, 'drake'); run(g, 0.05);
  const v1 = leviathanView(h);
  assert.ok(Math.abs(v1.p - 50) < 1, `강림 50 소모 → ${v1.p}`);
  assert.equal(v1.fl, 0);
  cast(g, 'judge'); run(g, 0.05);                 // 5초 안에 80 → 심해 역류
  const v2 = leviathanView(h);
  assert.ok(v2.fl > 3.8, '역류 4초');
  const p0 = v2.p; run(g, 1);
  assert.ok(Math.abs(leviathanView(h).p - p0) < 0.01, '역류 중 자연 회복 없음');
  cast(g, 'judge'); run(g, 0.05);                 // 20 남짓 < 30 → 못 쓴다
  assert.ok(Math.abs(leviathanView(h).p - p0) < 0.2, '모자라면 쓰지 못한다');
  run(g, 3.2);                                    // 역류가 끝나면 초당 1.5
  const p1 = leviathanView(h).p; run(g, 2);
  assert.ok(Math.abs(leviathanView(h).p - p1 - 3) < 0.1, '자연 회복 초당 1.5');
  h.lev.p = 0; h.lev.fl = 1; cast(g, 'dive'); run(g, 0.05);
  assert.ok(!h.lev.acts.some((q) => q.k === 'dive'), '수압 0 이면 스킬 불가');
}));

test('수압 — 쓰기 직전 구간으로 피해 배율', lv1Open(() => {
  const dmg = (p) => {
    const g = world({ lv: 1 }), h = g.heroes[0], rnd = Math.random;
    Math.random = () => 0.99;                     // 치명타 없이
    try {
      sandboxDummies(g, h.map, [[h.x + 100, h.y]]);
      run(g, 1 / 60); h.lev.p = p;
      cast(g, 'breach', [h.x + 100, h.y]); run(g, 1);
      return [trainView(g, h).tot, h.lev.p];
    } finally { Math.random = rnd; }
  };
  const [hi, left] = dmg(100), [mid] = dmg(60), [nor] = dmg(40), [low] = dmg(25);
  assert.ok(left <= 100 - 25 + 2, '25 소모');
  const k = (a, b) => a / b;
  assert.ok(Math.abs(k(hi, nor) - 1.15) < 0.02, `초고압 ${k(hi, nor)}`);
  assert.ok(Math.abs(k(mid, nor) - 1.05) < 0.02, `고압 ${k(mid, nor)}`);
  assert.ok(Math.abs(k(low, nor) - 0.85) < 0.02, `저압 ${k(low, nor)}`);
}));

test('수압 — 평타 적중 +4(역류 중에도) · 일반 몬스터 처치 +2', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, h.map, [[h.x + 60, h.y]]);
  run(g, h.cd + 0.05);
  h.lev.p = 10; h.lev.fl = 3;
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.45);
  assert.equal(h.lev.p, 10 + LV_PRESSURE.hit);
  const g2 = world(), h2 = g2.heroes[0];
  run(g2, h2.cd + 0.05); h2.lev.p = 10; h2.lev.fl = 30;
  sandboxMobs(g2, h2.map, [[h2.x + 60, h2.y, 'wolf']]);
  const m = g2.mobs.find((q) => q.map === h2.map && q.type !== 'dummy');
  assert.ok(m, '연습 몹');
  m.hp = 1;
  rpgInput(g2, { cls: 0, kind: 'fire', dir: true }); run(g2, 0.45);
  assert.ok(m.dead || m.hp <= 0, '잡힘');
  assert.equal(h2.lev.p, 10 + LV_PRESSURE.hit + LV_PRESSURE.kill);
});

// 12월 5일 리뷰 — 스킬 설명의 수압 구간 · 물기둥 수는 상수에서 만든다
test('스킬 설명 — 수압 구간 · 물기둥 수가 상수를 따른다', async () => {
  const { hiddenSkillInfo } = await import('../src/game/hiddenSkillInfo.js');
  const { LV_PRESSURE, LV_JUDGE } = await import('../src/game/leviathanData.js');
  const i = hiddenSkillInfo('leviathan'), txt = i.rules.join(' ');
  for (const q of LV_PRESSURE.tiers) if (q.mul !== 1) assert.ok(txt.includes(`${Math.round(Math.abs(q.mul - 1) * 100)}%`), q.name);
  assert.ok(txt.includes(`${Math.round(LV_PRESSURE.tiers[0].over * 100)}%를 넘으면`));
  assert.ok(i.skills.find((k) => k.s === 'judge').desc[0].includes(`물기둥 ${LV_JUDGE.n}개`));
});

/* 슬로우 · 군중 제어(12월 5일 사용자) */
// 연습 몹은 한 번에 세운다(sandboxMobs 가 앞 것을 치운다)
const wolves = (g, at) => { sandboxMobs(g, SANDBOX.id, at.map(([x, y]) => [x, y, 'wolf'])); return g.mobs.filter((q) => q.sb && q.type === 'wolf').map((m, i) => { [m.x, m.y] = at[i]; m.hp = m.max = 1e9; m.stun = 9; return m; }); };
const wolfAt = (g, x, y) => wolves(g, [[x, y]])[0];
test('슬로우 — 스킬마다 표의 몫 · 보스는 받지 않는다 · 몹 걸음이 줄어든다', () => {
  assert.deepEqual([LV_SLOW.chase, LV_SLOW.tail, LV_SLOW.call, LV_SLOW.breach, LV_SLOW.dive, LV_SLOW.hunt, LV_SLOW.geyser, LV_SLOW.tide, LV_SLOW.judge, LV_SLOW.drake, LV_SLOW.drakeCore], [0.1, 0.35, 0.5, 0.2, 0.1, 0.1, 0.25, 0.3, 0.3, 0.25, 0.6]);
  assert.equal(LV_SLOW.slash, undefined); assert.equal(LV_SLOW.avatar, undefined);
  for (const [k, pt] of [['tail', null], ['geyser', 1], ['tide', 0]]) {
    const g = world(), h = g.heroes[0], m = wolfAt(g, h.x + 60, h.y);
    cast(g, k, [h.x + 60, h.y]); run(g, LV_SKILLS[k].hits.at(-1).at + 0.05);
    assert.equal(m.psA, LV_SLOW[k], k);
  }
  const g = world(), h = g.heroes[0], b = wolfAt(g, h.x + 60, h.y); b.boss = 1;
  cast(g, 'tail', null); run(g, 1.3); assert.ok(!(b.ps > 0), '보스는 슬로우 없음');
});
test('3 압사의 소용돌이 — 가운데에 가까울수록 세게 계속 끌어당긴다', () => {
  const g = world(), h = g.heroes[0], cx = h.x + 300, cy = h.y;
  const [far, near] = wolves(g, [[cx + 240, cy], [cx + 70, cy]]);
  cast(g, 'call', [cx, cy]); run(g, LV_CALL.pullFrom + 0.01);
  const f0 = far.x, n0 = near.x; run(g, 0.1);
  const df = (f0 - far.x) / 240, dn = (n0 - near.x) / 70;
  assert.ok(f0 > far.x && n0 > near.x, '둘 다 당겨진다');
  assert.ok((n0 - near.x) > (f0 - far.x), '가운데 쪽이 더 세다');
  assert.ok(df > 0 && dn > 0);
});
test('Z 대해일 습격 — 해일 방향으로 계속 밀고 기절', () => {
  const g = world(), h = g.heroes[0], m = wolfAt(g, h.x + 150, h.y); m.stun = 0;
  cast(g, 'avatar', [h.x + 600, h.y]); run(g, 1.3);
  assert.ok(m.x > h.x + 330, '마루와 함께 밀려간다: ' + Math.round(m.x - h.x));
  assert.ok(m.stun > 0.3, '기절');
});
test('F 종말의 해일 — 공포 2.5초: 몹은 기술을 시작하지 못하고 사람은 스킬을 못 쓴다', () => {
  assert.equal(LV_HUNT.fear, 2.5);
  const g = world(), h = g.heroes[0], m = wolfAt(g, h.x + 200, h.y);
  cast(g, 'hunt', [h.x + 600, h.y]); run(g, LV_HUNT.hits[0].at + 0.05);
  assert.ok(m.fear > 2.3 && m.psA === 0.1);
  assert.ok(g.fx.some((f) => f.kind === 'sk_lv_fear' && f.mob === m.id));
  // 사람 — 공포면 스킬 입력을 버린다
  h.cc = { stun: 0, air: 0, root: 0, slow: 0, slowAmt: 0, brand: 0, chase: 0, fear: 1 };
  h.lev.cd.chase = 0; const p0 = h.lev.p;
  cast(g, 'chase', [h.x + 100, h.y]); assert.equal(h.lev.cd.chase, 0, '공포 중엔 못 쓴다');
  run(g, 1.1); cast(g, 'chase', [h.x + 100, h.y]); assert.ok(h.lev.cd.chase > 0 || h.lev.p < p0, '풀리면 쓴다');
});
test('Shift 심연 잠수 — 누른 순간부터 몸이 다시 보일 때까지 무적', () => {
  const g = world(), h = g.heroes[0]; h.trn.god = false;
  cast(g, 'dive', [h.x + 200, h.y]); run(g, 0.05);
  const hp = h.hp; rpgTrainHit(g); assert.equal(h.hp, hp, '숨기 전(0.05초)에도 무적');
  run(g, LV_DIVE.dodge[1]); rpgTrainHit(g); assert.ok(h.hp < hp, '몸이 보이면 맞는다');
});
test('K 해일의 심판 띄움 0.8초 · Y 심해룡의 강림 가운데 60% · 따라가기 끔이면 서 있는 자리', () => {
  assert.equal(LV_JUDGE.air, 0.8);
  const g = world(), h = g.heroes[0], x = h.x + 500;
  const [core, edge] = wolves(g, [[x + 50, h.y], [x + 300, h.y]]);
  cast(g, 'drake', [x, h.y]); run(g, LV_DESCENT.hit + 0.05);
  assert.equal(core.psA, 0.6); assert.equal(edge.psA, 0.25);
  const g2 = world(), h2 = g2.heroes[0], [me, away] = wolves(g2, [[h2.x + 40, h2.y], [h2.x + 600, h2.y]]);
  rpgInput(g2, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 'drake' } });   // 포인터 없음
  run(g2, LV_DESCENT.hit + 0.05);
  assert.equal(me.psA, 0.6, '내 자리에 떨어진다'); assert.ok(!(away.ps > 0));
});

// 12월 6일 실제 게임 — 저장(bag.hj)과 스냅샷 영웅 줄 69 로 손님 화면에 수압 · 대기가 간다
test('실제 게임 — 저장 · 스냅샷 줄 69', () => {
  const g = world(), h = g.heroes[0];
  cast(g, 'breach'); run(g, 0.2);
  const v = leviathanView(h);
  assert.ok(v.cd.breach > 0 && v.p < v.max);
  const b = cleanBag(JSON.parse(JSON.stringify(h.bag)), h);
  assert.equal(b.hj.active, 'leviathan'); assert.ok(b.hj.jobs.leviathan.lv >= 1);
  const s = rpgPack(g);
  const g2 = makeWorld(); g2.mySeat = 1;
  rpgSyncSeats(g2, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgApply(g2, JSON.parse(JSON.stringify(s)));
  const v2 = leviathanView(g2.heroes[0]);
  assert.ok(v2, '손님 화면에도 레비아탄 값이 있다');
  assert.equal(v2.p, Math.floor(v.p)); assert.equal(v2.max, v.max);
  assert.ok(Math.abs(v2.cd.breach - v.cd.breach) < 0.11);
});
