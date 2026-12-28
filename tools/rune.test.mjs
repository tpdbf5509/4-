import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply, MAPS, MOB, SNAP_ORDER, physMul } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { cleanBag } from '../src/game/shop.js';
import { DUNGEON, DG_BY_ID } from '../src/game/dungeonData.js';
import { RUNES, RUNE_SUBS, RUNE_INTER, RUNE, runeCost, interOf, interText } from '../src/game/runeData.js';
import { runeSpd, runeSum, runeInput, giveRune, cleanRn, runeTake, runeTick, runeDeal, runeAfterHurt , runeAtkMul, runeCritAdd } from '../src/game/rune.js';
import { REC_IDS } from '../src/game/socialData.js';

// 룬(runeData.js · rune.js) · 룬 던전. 실행: node --test tools/rune.test.mjs
function world(o = {}) {
  const g = makeWorld(); g.mySeat = 0; g.out = [];
  rpgSyncSeats(g, [{ id: 'p0', name: '룬', hero: { name: '룬', job: 'warrior', elem: 'flame', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '룬', rs: RESET.id, gift: GIFT.id, lv: o.lv ?? 320, ts: 0, coins: o.coins ?? 1e8, stats: {},
    bag: { oc: 1, w: [], n: 1, m: o.m || { blue: 50, eye: 50, heart: 300 }, ...(o.rn ? { rn: o.rn } : {}) } }, 'p0');
  return g;
}
const send = (g, kind, dir) => rpgInput(g, { cls: 0, kind, dir });
const sysOf = (g) => g.out.filter((o) => o.k === 'sys' && o.who === 0).map((o) => o.msg);

test('데이터 — 룬 10 · 부가 20 · 상호작용 45쌍(같은 종류는 5%)', () => {
  assert.equal(RUNES.filter((r) => !r.xmas).length, 10);   // 크리스마스 한정 룬 둘(12월 11일)은 뒤에 붙고 상호작용이 없다
  assert.deepEqual(RUNES.slice(10).map((r) => r.id), ['prank', 'star']);
  assert.equal(RUNE_SUBS.length, 20);
  assert.equal(RUNE_INTER.length, 45);
  for (let a = 0; a < 10; a++) for (let b = 0; b < 10; b++) {
    if (a === b) assert.match(interText(a, b), /5% 증가/);
    else assert.ok(interOf(a, b) && interOf(a, b) === interOf(b, a), `${a}-${b}`);
  }
});

test('강화 비용 — 구간 합계가 계획서와 같다(1개 +30 = 1,500만 코인 · 파랑 10 · 눈알 20 · 심장 150)', () => {
  let coin = 0; const mat = {};
  for (let l = 1; l <= 30; l++) { const c = runeCost(l); coin += c.coin; mat[c.mat] = (mat[c.mat] || 0) + c.n; }
  assert.equal(coin, 15000000);
  assert.deepEqual(mat, { blue: 10, eye: 20, heart: 150 });
});

test('강화 · 부가 능력치 · 다시 뽑기 · 끼기 — 돈과 재료가 빠지고 +10 · +20 · +30 에 한 줄씩', () => {
  const g = world();
  const h = g.heroes[0];
  const q = giveRune(h, 0);
  assert.ok(q);
  const c0 = h.coins;
  for (let i = 0; i < 30; i++) send(g, 'rune', { op: 'up', u: q.u });
  assert.equal(q.l, 30);
  assert.equal(q.s.length, 3);
  assert.equal(new Set(q.s.map((x) => x[0])).size, 3, '줄마다 다른 종류');
  assert.equal(c0 - h.coins, 15000000);
  assert.deepEqual([h.bag.m.blue, h.bag.m.eye, h.bag.m.heart], [40, 30, 150]);
  send(g, 'rune', { op: 'up', u: q.u });
  assert.equal(q.l, 30, '+30 위로는 없다');
  const c1 = h.coins;
  send(g, 'rune', { op: 'reroll', u: q.u, line: 1 });
  assert.equal(c1 - h.coins, RUNE.reroll);
  const atk0 = physMul(h);
  send(g, 'rune', { op: 'equip', u: q.u, slot: 0 });
  assert.equal(h.bag.rn.e[0], q.u);
  assert.ok(physMul(h) > atk0 * 1.19, '전투의 룬 +30 — 주 공격력 20% 이상');
  send(g, 'rune', { op: 'drop', u: q.u });
  assert.ok(h.bag.rn.l.includes(q), '낀 룬은 버리지 못한다');
});

test('돈 · 재료가 모자라면 강화되지 않는다', () => {
  const g = world({ coins: 10, m: {} });
  const h = g.heroes[0];
  const q = giveRune(h, 1);
  send(g, 'rune', { op: 'up', u: q.u });
  assert.equal(q.l, 0);
  assert.equal(h.coins, 10);
  assert.ok(sysOf(g).some((m) => /모자랍니다/.test(m)));
});

test('이웃 — 같은 룬끼리는 본 능력치 +5%씩, 마주 보는 칸(위-아래)은 이웃이 아니다', () => {
  const g = world();
  const h = g.heroes[0];
  const a = giveRune(h, 6), b = giveRune(h, 6), c = giveRune(h, 6);
  [a, b, c].forEach((q) => { q.l = 30; });
  runeInput(h, { op: 'equip', u: a.u, slot: 0 });
  runeInput(h, { op: 'equip', u: b.u, slot: 3 });   // 위-아래 — 이웃 아님
  assert.equal(runeSum(h).hp, 60);
  runeInput(h, { op: 'equip', u: c.u, slot: 1 });   // 왼쪽은 위 · 아래와 이웃
  assert.ok(Math.abs(runeSum(h).hp - (30 * 1.05 + 30 * 1.05 + 30 * 1.1)) < 1e-9);
  const k = giveRune(h, 1); k.l = 0;
  runeInput(h, { op: 'equip', u: k.u, slot: 2 });  // 예리함 — 위(생명) · 아래(생명)와 이웃
  assert.ok(runeSum(h).inter.dropCrit, '생명-예리 상호작용');
  assert.equal(runeSum(h).inter.dropCrit.n, 2, '두 번 이어지면 두 배');
});

test('저장 — cleanRn 은 같은 번호 · 넘친 강화 · 열리지 않은 줄 · 같은 룬 두 칸을 걸러낸다', () => {
  const rn = cleanRn({ n: 1, l: [{ u: 3, k: 2, l: 45, s: [[0, 30], [1, 999], [2, 20], [3, 20]] }, { u: 3, k: 1, l: 1 }, { u: 4, k: 99 }, { u: 5, k: 1, l: 12, s: [[4, 50], [5, 10]] }], e: [3, 3, 5, 9] });
  assert.equal(rn.l.length, 2);
  assert.equal(rn.l[0].l, 30);
  assert.equal(rn.l[0].s[1][1], RUNE_SUBS[1].hi * 10);
  assert.equal(rn.l[1].s.length, 1, '+12 는 한 줄만');
  assert.deepEqual(rn.e, [3, 0, 5, 0]);
  assert.equal(rn.n, 6);
  const b = cleanBag({ n: 1, w: [], rn: { l: [{ u: 1, k: 0, l: 5, s: [] }], e: [1, 0, 0, 0] } });
  assert.equal(b.rn.l[0].l, 5);
});

test('상호작용 — 생명+수호: 체력 35% 아래로 떨어지면 최대 체력 8% 보호막', () => {
  const g = world();
  const h = g.heroes[0];
  const a = giveRune(h, 6), b = giveRune(h, 7);
  runeInput(h, { op: 'equip', u: a.u, slot: 0 });
  runeInput(h, { op: 'equip', u: b.u, slot: 1 });
  h.map = 'goblin';
  runeTick(h, 10, 0);
  const sh = h.max * 0.08;
  h.hp = h.max * 0.3;
  const v = runeAfterHurt(h, h.max * 0.5, null);   // 피해를 받아 50% → 30%
  assert.ok(Math.abs(v - Math.round(sh)) <= 1);
  assert.equal(runeTake(h, 10, null), 0, '보호막이 먼저 받는다');
  assert.equal(runeAfterHurt(h, h.max * 0.5, null), 0, '재발동 20초');
});

test('결투장에서도 룬이 모두 듣는다 — 몬스터 전용 몫만 사람에게 빠진다', () => {
  const g = world();
  const h = g.heroes[0];
  ['battle', 'keen', 'hunt', 'swift'].forEach((id, i) => { const q = giveRune(h, RUNES.findIndex((r) => r.id === id)); q.l = 30; runeInput(h, { op: 'equip', u: q.u, slot: i }); });
  h.rnT = null; h.map = 'arena';
  const s = runeSum(h), o = { pi: 1, hp: 50, max: 100 };
  assert.equal(runeAtkMul(h), 1 + s.atk / 100);
  assert.ok(Math.abs(runeCritAdd(h, o, false, false) - s.crit / 100) < 1e-9);
  assert.equal(runeDeal(h, o, false, false), 1, '몬스터에게 주는 피해는 사람에게 듣지 않는다');
  assert.ok(runeDeal(h, { id: 1, type: 'goblin', hp: 50, max: 100 }, false, false) > 1);
  h.rnCs = 0.05;
  assert.ok(Math.abs(runeSpd(h) - s.spd / 100 - 0.05) < 1e-9, '조건 이동 속도도');
});

test('룬 던전 — 맵 차례는 맨 뒤 · 몹 차례 · 기록 · 물약 금지 · 보상 룬', () => {
  const maps = SNAP_ORDER.maps, mobs = SNAP_ORDER.mobs;
  const first = maps.indexOf('rn_shatter-0');
  assert.ok(first > maps.indexOf('village'), '룬 던전 맵은 기존 맵 뒤');
  assert.equal(maps.slice(first, first + 12).filter((id) => id.startsWith('rn_')).length, 12);   // 뒤에 이벤트 맵이 더 붙는다
  const m0 = mobs.indexOf('rn_crystal');
  assert.deepEqual(mobs.slice(m0, m0 + 5), ['rn_crystal', 'rn_shatter', 'rn_weak', 'rn_gale', 'rn_bulwark']);
  ['rn_crystal', 'rn_shatter', 'rn_bulwark'].forEach((k) => assert.ok(REC_IDS.includes(k)));
  assert.equal(MAPS['rn_bulwark-0'].blocks.length, 4, '보루 기둥');
  assert.ok(MOB.rn_gale.boss);

  const g = world();
  const h = g.heroes[0];
  h.map = 'plaza'; [h.x, h.y] = [DUNGEON.npc.x, DUNGEON.npc.y + 30];
  h.bag.p = { heal_l: 3 }; h.hp = h.max * 0.5;
  send(g, 'dg', { op: 'enter', id: 'rn_shatter' });
  assert.ok(h.map.startsWith('rn_shatter-'), sysOf(g).join('/'));
  send(g, 'shop', { op: 'puse', id: 'heal_l' });
  assert.equal(h.bag.p.heal_l, 3, '룬 던전에서는 물약을 못 쓴다');
  const hp0 = h.hp; h.calm = 99;
  for (let i = 0; i < 20; i++) rpgStep(g, 0.05);
  assert.ok(h.hp <= hp0, '자연 회복 없음');
  // 무리를 건너뛰고 보스를 잡는다
  const r = g.runs.find((x) => x.map === h.map);
  r.wave = DG_BY_ID.rn_shatter.waves.length; r.gap = 0;
  g.mobs.forEach((m) => { if (m.map === h.map) m.dead = true; });
  rpgStep(g, 0.05);
  const boss = g.mobs.find((m) => m.map === h.map && m.boss && !m.dead);
  assert.ok(boss, '보스 등장');
  boss.hp = boss.max * 0.79;                       // 결정 보호막 문턱
  for (let i = 0; i < 4; i++) rpgStep(g, 0.05);
  const crys = g.mobs.filter((m) => m.map === h.map && m.type === 'rn_crystal' && !m.dead);
  assert.equal(crys.length, 4, '마력 결정 넷');
  assert.ok(boss.wall > 0);
  boss.dead = true; boss.hp = 0;
  for (let i = 0; i < 3; i++) rpgStep(g, 0.05);
  const n0 = (h.bag.rn && h.bag.rn.l.length) || 0;
  g.mobs.forEach((m) => { if (m.map === h.map) m.dead = true; });
  rpgStep(g, 0.05);
  assert.equal(((h.bag.rn && h.bag.rn.l.length) || 0), n0 + 1, '보상 — 룬 하나');
  assert.ok([0, 5].includes(h.bag.rn.l.at(-1).k));
  const loot = (g.loots || []).at(-1);
  assert.ok(loot && loot.items.some((x) => x.k === 'rune'), '「아이템 획득」 창에 룬');
});

test('스냅샷 — 손님은 조건 이동 속도(줄 70)와 가방의 룬을 받는다', () => {
  const g = world();
  const h = g.heroes[0];
  const q = giveRune(h, 9); q.l = 30;
  runeInput(h, { op: 'equip', u: q.u, slot: 0 });
  h.rnCs = 0.05;
  const s = rpgPack(g);
  assert.equal(s.h[0][70], 0.05);
  const c = makeWorld(); c.mySeat = 1;
  rpgSyncSeats(c, [{ id: 'p0', name: '룬', hero: { name: '룬', job: 'warrior', elem: 'flame', gender: 'm' } }]);
  rpgApply(c, s);
  assert.equal(c.heroes[0].rnCs, 0.05);
  assert.equal(c.heroes[0].bag.rn.l[0].k, 9);
});

test('난이도 — 보스 기준이 심연의 탑 60층 수호자와 같고, 무리도 그 층 몹 세기 · 2페이즈 각성은 무적과 충격파', async () => {
  const { GUARD_BASE, floorHp, floorDmg, floorMob, ABYSS_SCALE } = await import('../src/game/abyssData.js');
  const { RUNE_DG } = await import('../src/game/dungeonData.js');
  const { FAR_EASE } = await import('../src/game/rpg.js');
  const F = RUNE_DG.floor;
  assert.ok(Math.abs(RUNE_DG.bossHp / (GUARD_BASE.hp * floorHp(F)) - 1) < 0.01, '보스 체력 = 60층 수호자');
  assert.ok(Math.abs(RUNE_DG.bossDmg / (GUARD_BASE.dmg * FAR_EASE.dmg * floorDmg(F)) - 1) < 0.01, '보스 공격 = 60층 수호자');
  const g = world();
  const h = g.heroes[0];
  h.map = 'plaza'; [h.x, h.y] = [DUNGEON.npc.x, DUNGEON.npc.y + 30];
  send(g, 'dg', { op: 'enter', id: 'rn_gale' });
  const r = g.runs.find((x) => x.map === h.map);
  for (let i = 0; i < 80 && !g.mobs.some((m) => m.map === h.map && !m.boss && !m.dead); i++) rpgStep(g, 0.05);
  const mob = g.mobs.find((m) => m.map === h.map && !m.boss && !m.dead);
  assert.ok(mob, '무리');
  assert.ok(mob.max > 1e6, `무리 체력이 탑 60층 수준(${mob.max})`);
  r.wave = DG_BY_ID.rn_gale.waves.length; r.gap = 0;
  g.mobs.forEach((m) => { if (m.map === h.map) m.dead = true; });
  rpgStep(g, 0.05);
  const boss = g.mobs.find((m) => m.map === h.map && m.boss && !m.dead);
  assert.ok(boss.max >= RUNE_DG.bossHp * 0.9, '보스 체력');
  [h.x, h.y] = [boss.x - 100, boss.y]; h.down = 0;
  boss.hp = boss.max * 0.49; g.fx = [];
  rpgStep(g, 0.05);
  assert.equal(boss.p2, 1);
  assert.ok(g.fx.some((f) => f.kind === 'rn_p2'), '각성 연출');
  assert.ok(boss.x - h.x > 250, '충격파에 밀려난다');
  const hp1 = boss.hp;
  assert.equal(boss.wallCut, 1, '각성 중 무적');
  for (let i = 0; i < 100; i++) rpgStep(g, 0.05);
  assert.ok(boss.wallCut < 1, '각성이 끝나면 무적이 풀린다');
  assert.ok(boss.hp <= hp1);
});

test('2페이즈 시간 정지 — 멈춘 동안 사람 · 보스 · 남은 시간이 그대로, 입력도 받지 않고 끝나면 다시 돈다', () => {
  const g = world();
  const h = g.heroes[0];
  h.map = 'plaza'; [h.x, h.y] = [DUNGEON.npc.x, DUNGEON.npc.y + 30];
  send(g, 'dg', { op: 'enter', id: 'rn_weak' });
  const r = g.runs.find((x) => x.map === h.map);
  r.wave = DG_BY_ID.rn_weak.waves.length; r.gap = 0;
  g.mobs.forEach((m) => { if (m.map === h.map) m.dead = true; });
  rpgStep(g, 0.05);
  const boss = g.mobs.find((m) => m.map === h.map && m.boss && !m.dead);
  boss.hp = boss.max * 0.3;
  rpgStep(g, 0.05);
  assert.equal(boss.p2, 1);
  assert.ok(r.halt > 0, '시간 정지 시작');
  const f = g.fx.find((q) => q.kind === 'rn_p2');
  assert.ok(f && f.halt > 0, '화면이 멈춘 시간을 안다');
  const t0 = r.t, bx = boss.x, hx = h.x, wall = boss.wall;
  send(g, 'hold', ['right']);
  send(g, 'fire', true);
  for (let i = 0; i < 10; i++) rpgStep(g, 0.05);
  assert.equal(r.t, t0, '남은 시간 멈춤');
  assert.equal(boss.x, bx); assert.equal(boss.wall, wall, '보스 시간 멈춤');
  assert.equal(h.x, hx, '사람도 멈춤');
  for (let i = 0; i < 40; i++) rpgStep(g, 0.05);
  assert.ok(!(r.halt > 0), '풀림');
  assert.ok(r.t < t0, '다시 흐른다');
});

test('불굴의 보루 — 기둥 뒤는 가려지고 옆은 맞는다 · 연속 강타 피해 3.4배', async () => {
  const { pillarCover } = await import('../src/game/rpg.js');
  const { BOSS_AI } = await import('../src/game/dungeonData.js');
  const M = MAPS['rn_bulwark-0'], P = M.blocks[0];
  assert.equal(pillarCover(M, P.x - 500, P.y, P.x + 90, P.y), true, '바로 뒤');
  assert.equal(pillarCover(M, P.x - 500, P.y, P.x + 90, P.y + 40), true, '조금 비켜 서도 그늘 안');
  assert.equal(pillarCover(M, P.x - 500, P.y, P.x + 90, P.y + 160), false, '그늘 밖');
  assert.equal(pillarCover(M, P.x - 500, P.y, P.x - 200, P.y), false, '기둥 앞');
  assert.equal(BOSS_AI.rn_bulwark.skills.find((q) => q.k === 'volley').mul, 3.4);
  // 기둥이 클수록 그늘도 넓다 — 가림 반지름 = 기둥 반지름 + 몸
  const big = { ...M, blocks: [{ ...P, r: P.r * 2 }] }, off = P.r + 60;
  assert.equal(pillarCover({ ...M, blocks: [P] }, P.x - 500, P.y, P.x + 90, P.y + off * 0.78), false, '보통 기둥 — 비켜 선 자리는 밖');
  assert.equal(pillarCover(big, P.x - 500, P.y, P.x + 90, P.y + off * 0.78), true, '두 배 기둥 — 같은 자리도 가려진다');
});

test('치명타 확률 — 스탯과 룬을 더해 100%면 100%(상한은 합계에 한 번, 소수 오차 없음)', async () => {
  const { critTotal, CRIT_MAX } = await import('../src/game/rpg.js');
  assert.equal(CRIT_MAX, 1);
  assert.equal(critTotal(0.9, 0.1), 1);
  assert.equal(critTotal(0.7, 0.2, 0.1), 1, '0.7 + 0.2 + 0.1 이 0.9999… 로 남지 않는다');
  assert.equal(critTotal(1.5, 0.3), 1, '넘치면 100%');
  assert.equal(critTotal(0.45, 0.1), 0.55);
});
