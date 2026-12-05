/* 히든 직업 Leviathan 007(11월 30일 — 격자 연습장에만) — 기획서 판정 규칙 · 시트 규격 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { RPG, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { LEVIATHAN, LV_UNIT, LV_BASE_MUL, LV_SLASH, LV_SKILLS, LV_AVATAR, LV_BREACH, LV_SLOTS, LV_JUDGE, LV_DESCENT } from '../src/game/leviathanData.js';
import { unlockLeviathan, leviathanOn, leviathanView } from '../src/game/leviathanJob.js';
import { LEVIATHAN_PFX, LEVIATHAN_FILL, LEVIATHAN_ART } from '../src/game/leviathanPxData.js';
import { LV_FIT } from '../src/game/leviathanArt.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockLeviathan(h); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });   // 자동 평타를 꺼 스킬 타격만 센다
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s, pt) => { const h = g.heroes[0]; if (pt) h.inputPt = pt; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, pt }); };
test('연습장에서만 켜진다 · 히든 계열 사거리', () => {
  assert.equal(LEVIATHAN.live, false);
  const g = world(), h = g.heroes[0];
  assert.ok(leviathanOn(h)); assert.equal(hiddenOf(h), 'leviathan');
  assert.equal(hiddenRange('leviathan'), LV_SLASH.r);
  h.map = 'plaza'; assert.ok(!leviathanOn(h));
  assert.deepEqual(LV_SLOTS.map(q => q.act), ['use1', 'use2', 'bSmash', 'bSword', 'use5', 'adv', 'skill', 'bShot', 'bWave', 'bHook', 'bPierce', 'bOrigin']);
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
    const next = Math.round((i * LV_SLASH.gap + phase.at + 0.06) * 60);
    run(g, (next - frame) / 60);
    frame = next;
    assert.equal(trainView(g, h).hits, (i + 1) * 5);
    assert.deepEqual(dummies.map(m => m.flash > 0), [true, true, true, true, true, false, false]);
    const wave = g.fx.find(f => f.kind === 'sk_lv_slash' && f.combo === i);
    const warn = g.fx.find(f => f.kind === 'sk_lv_warn' && f.skill === 'slash' && f.combo === i);
    const { len, arc } = LV_SLASH.visual;
    assert.equal(warn, undefined);
    if (i === 2) {
      assert.equal(wave, undefined);
      assert.ok(g.fx.some(f => f.kind === 'sound' && f.snd === 'lvCallBurst'));
    } else {
      assert.deepEqual([wave.x, wave.y, wave.len, wave.arc, wave.life], [x, y, len, arc, LV_SLASH.gap]);
    }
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
  ['siege', [[270, 0], [510, 0], [400, 100]], [2]],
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
      assert.ok(wolf.x > before && wolf.slow > 0);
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

test('R 고래의 도약 — 0.65초에 한 번만 맞고 일반 몹은 뜬다', () => {
  const g = world(), h = g.heroes[0];
  sandboxDummies(g, SANDBOX.id, [[h.x + 300, h.y]]);
  cast(g, 'breach', [h.x + 300, h.y]);
  run(g, LV_BREACH.hit - 0.05); assert.equal(trainView(g, h).hits, 0);
  run(g, 0.1); assert.equal(trainView(g, h).hits, 1);
  run(g, 1.2); assert.equal(trainView(g, h).hits, 1, '정점 · 하강은 다시 치지 않는다');
  const g2 = world(), h2 = g2.heroes[0];
  sandboxMobs(g2, SANDBOX.id, [[h2.x + 300, h2.y, 'wolf']]);
  const m = g2.mobs.find((q) => q.sb && q.type === 'wolf'); m.x = h2.x + 300; m.y = h2.y; m.stun = 3;   // 걸어오지 않게 세워 둔다
  cast(g2, 'breach', [m.x, m.y]); run(g2, LV_BREACH.hit + 0.02);
  assert.ok(m.air > 0 || m.dead);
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
  for (const name of ['hunt-wall', 'avatar-crest', 'siege-jaws', 'hunt-serpent']) {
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
