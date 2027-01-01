import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { highTest } from '../src/game/highCombat.js';
import { ONE, touch, lifeOf } from '../src/game/astralShapes.js';
import { highEngine, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, MAPS, MOB, SNAP_ORDER, LV_MAX, STAT_MAX, statEarned, rpgStat } from '../src/game/rpg.js';
import { RESET, GIFT, DROPS, MAT_BY_ID } from '../src/game/itemData.js';
import { DEEP } from '../src/game/deepData.js';
import { HIGH, HIGH_IDS_1200, XMAS_IDS, ASTRAL_MAPS, ASTRAL_IDS, ASTRAL_ELITE_IDS, HIGH_ART, HIGH_MOVES, HIGH_CALLS, HIGH_BRUTE, ASTRAL_CAP, highEnterLv } from '../src/game/highData.js';
import { highBackImg } from '../src/game/highArt.js';
import { FIELD_LOOKS } from '../src/game/fieldLookData.js';
import { REC_IDS, NEED_NAME } from '../src/game/socialData.js';
import { HERBS, HERBS_BY_MAP } from '../src/game/alchemyData.js';
import { CODEX_GROUPS, CODEX_IDS } from '../src/game/codexData.js';
import { NC_KIND_OF } from '../src/game/necroData.js';
import { TEST_GROUPS } from '../src/game/testData.js';
import { whyWarp } from '../src/game/shop.js';

/* 1600~2200 별의 순례길 · 최고 레벨 2200(12월 26일). 실행: node --test tools/astral-field.test.mjs */
const OLD_HERBS = 324;   // 12월 26일 이 사냥터를 더하기 전 채집물 수 — 이 번호까지는 바뀌면 안 된다
function world(lv, eye = true) {
  const g = makeWorld(); g.mySeat = 0; g.out = [];
  rpgSyncSeats(g, [{ id: 'p0', name: '시험0', hero: { name: '시험0', job: 'warrior', elem: 'flame', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '시험0', rs: RESET.id, gift: GIFT.id, lv, xp: 0, ts: 0, coins: 0, stats: {}, bag: { oc: 1, w: [], n: 1, m: eye ? { [DEEP.eye]: 1 } : {} } }, 'p0');
  return g;
}
const pass = (g, h, from, to) => {
  const q = MAPS[from].gates.find((x) => x.to === to);
  h.map = from; h.x = q.x; h.y = q.y; h.gateCd = 0;
  rpgStep(g, 0.05);
  return h.map;
};

test('최고 레벨 · 스탯 2200 — 1600 이후에도 레벨마다 3포인트', () => {
  assert.equal(LV_MAX, 2200); assert.equal(STAT_MAX, 2200);
  assert.equal(statEarned(2200) - statEarned(2199), 3);
  assert.equal(statEarned(2200), 6200);
  const g = world(2200);
  assert(rpgStat(g, 0, { str: 2200 }));
  assert.equal(rpgStat(g, 0, { str: 1 }), false, '한 스탯 2200 을 넘지 못한다');
});

test('12곳이 검은 성탄의 종탑 오른쪽에서 이어지고 첫 문은 1600레벨부터', () => {
  assert.equal(ASTRAL_MAPS.length, 12);
  assert.deepEqual(ASTRAL_MAPS.map((d) => d.lv), Array.from({ length: 12 }, (_, i) => [1600 + i * 50, 1650 + i * 50]));
  const low = world(1599), lo = low.heroes[0];
  assert.equal(pass(low, lo, 'xf_bell', 'ast_meteor'), 'xf_bell', '1599 는 막힌다');
  const g = world(1600), h = g.heroes[0];
  assert.equal(pass(g, h, 'xf_bell', 'ast_meteor'), 'ast_meteor');
  ASTRAL_IDS.forEach((id, i) => { const next = ASTRAL_IDS[i + 1]; if (next) assert.equal(pass(g, h, id, next), next, `${id} → ${next}`); });
  assert.equal(pass(g, h, 'ast_throne', 'plaza'), 'plaza', '마지막은 광장 귀환');
  assert.equal(pass(g, h, 'ast_meteor', 'xf_bell'), 'xf_bell', '첫 지역 왼쪽은 검은 성탄의 종탑');
  ASTRAL_IDS.forEach((id) => assert(MAPS[id].astralField && MAPS[id].high && !MAPS[id].xmasField && MAPS[id].minLv === 1600, id));
  assert.equal(MAPS.origin_command.gates[1].minLv, 1200, '크리스마스 문은 그대로 1200');
  assert.equal(MAPS.xf_gift.minLv, 1200); assert.equal(MAPS.scrapyard.minLv, 800);
});

test('워프 — 별의 순례길은 1600레벨 · 앞 구역은 그대로', () => {
  assert.equal(HIGH.astralLv, 1600);
  assert.equal(highEnterLv('ast_storm'), 1600); assert.equal(highEnterLv('xf_candy'), 1200); assert.equal(highEnterLv('scrapyard'), 800);
  const a = world(1599).heroes[0]; a.bag.wp = 3;
  assert(whyWarp(a, 'ast_storm', true).some((w) => /레벨 1600/.test(w)));
  assert(!whyWarp(a, 'xf_candy', true).some((w) => /레벨/.test(w)));
  const b = world(1600).heroes[0]; b.bag.wp = 3;
  assert.deepEqual(whyWarp(b, 'ast_storm', true), []);
});

test('몹 · 정예 · 보스 · 재료 · 기록 · 풍경 · 도감 · 그림자 짝이 모두 있다', () => {
  const g = makeWorld();
  ASTRAL_MAPS.forEach((d) => {
    assert(MOB[d.id] && MOB[`${d.id}_elite`], d.id);
    assert.equal(g.mobs.filter((m) => m.map === d.id && m.boss).length, 2);
    assert(DROPS[d.id] && MAT_BY_ID[d.drop], d.drop);
    assert(HIGH_MOVES[d.id] && HIGH_CALLS[d.id] && HIGH_BRUTE[d.id] && FIELD_LOOKS[d.id], d.id);
  });
  [...ASTRAL_IDS, ...ASTRAL_ELITE_IDS].forEach((id) => { assert(REC_IDS.includes(id)); assert(NEED_NAME[id]); assert(NC_KIND_OF[id], id); });
  assert.deepEqual(CODEX_GROUPS.find((c) => c.id === 'astral').mobs, [...ASTRAL_IDS, ...ASTRAL_ELITE_IDS]);
  assert(!CODEX_IDS.some((id) => ASTRAL_IDS.includes(id)), '도감 업적 셈에는 넣지 않는다');
  ASTRAL_IDS.forEach((id) => assert.deepEqual(TEST_GROUPS.filter((t) => t.pick(MAPS[id])).map((t) => t.name), ['사냥터 1600~2200']));
});

test('보스마다 기술 이름이 빠짐없이 있다', () => {
  ASTRAL_IDS.forEach((id) => {
    const B = HIGH_MOVES[id].boss, all = (B.forms || B.phases).flat().flatMap((m) => [m, ...(m.list || [])]).map((m) => m.k);
    all.forEach((k) => assert(HIGH_CALLS[id][k], `${id} ${k}`));
    if (B.phases) B.phaseAt.forEach((_, i) => assert(HIGH_CALLS[id][`p${i + 1}`], `${id} 단계 ${i + 1}`));
  });
});

// 12월 26일 사용자 「스킬 재탕하지말고 새롭게 해」 — 앞 사냥터가 쓰는 기술은 하나도 쓰지 않고, 36종의 기술이 다 다르다
const movesIn = (D) => { const L = D.boss.phases || D.boss.forms; return { boss: L.flat().flatMap((m) => (m.k === 'combo' ? m.list : [m])), L }; };
test('새 스킬 — 앞 사냥터 기술을 쓰지 않고 일반 · 정예 · 보스 대표 기술 36가지가 모두 다르다', () => {
  const old = new Set();
  Object.entries(HIGH_MOVES).filter(([id]) => !id.startsWith('ast_')).forEach(([, D]) => JSON.stringify(D, (k, v) => { if (k === 'k') old.add(v); return v; }));
  const main = [];
  ASTRAL_IDS.forEach((id) => {
    const D = HIGH_MOVES[id], { boss, L } = movesIn(D);
    [...D.mob, ...D.elite, ...boss, ...(D.eliteDeath ? [D.eliteDeath] : [])].forEach((m) => assert(!old.has(m.k), `${id} ${m.k} 는 앞 사냥터 기술`));
    main.push(D.mob[0].k, D.elite[0].k, L[0].flatMap((m) => m.list || [m])[0].k);
    assert(L.length >= 2 && L[L.length - 1].some((m) => m.k === 'combo'), `${id} 마지막 단계 연속기`);
  });
  assert.equal(main.length, 36); assert.equal(new Set(main).size, 36);
});

/* 기술 하나를 바로 쓰고 걸어서(250px/초) 피해 본다. walk 가 거짓이면 가만히 선다 */
function trial(id, who, mv, seed, walk) {
  const real = Math.random; let sd = seed; Math.random = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  try {
    const g = world(2200), h = g.heroes[0], M = MAPS[id], SQ = 0.78, DT = 0.05;
    const b = g.mobs.find((m) => m.map === id && (who === 'boss' ? m.boss : who === 'elite' ? m.type === `${id}_elite` : m.type === id && !m.boss));
    g.mobs = [b]; h.map = id; h.auto = 0; b.x = M.w / 2; b.y = (M.top + M.h) / 2; h.x = b.x + 190; h.y = b.y + 20; h.max = h.hp = 1e12;
    highTest.startMove(highEngine, g, b, mv, h);
    let hits = 0, seen = 0, blind = 0;
    for (let t = 0; t < 9 && (t < 0.2 || g.asHz.length || g.later?.length); t += DT) {
      
      g.mobs = [b]; g.respawn = []; b.hbusy = 9; b.hlock = 0; h.max = h.hp = 1e12; h.inv = 0; h.down = 0;
      const shown = g.fx.some((f) => f.kind === 'sk_as');
      rpgStep(g, DT); seen = Math.max(seen, (g.asHz || []).length);
      if (h.hp < 1e12 - 1) { hits++; if (!shown) blind++; }
      if (!walk) continue;
      const V = (g.asHz || []).filter((z) => z.e >= 0.2);
      if (V.some((z) => z.f.sh === 'gaze' && z.e > z.f.warn - 0.3)) continue;
      const bad = (z, s, x, y) => { const f = z.f, e = z.e + s, end = lifeOf(f), d = Math.hypot(x - f.x, (y - f.y) / SQ);
        if (f.sh === 'mine') return e > f.warn && e < end && d < f.near + 10;
        if (f.sh === 'pull') return Math.abs(e - end) < 0.1 && d < f.rb + 14;
        if (f.path === 'conv' && Math.abs(e - end) < 0.12 && d < f.rb + 8) return true;
        if (['mark', 'link', 'drag', 'gaze'].includes(f.sh)) return false;
        return ONE.has(f.sh) ? Math.abs(e - f.warn) < 0.06 && touch(f, e, x, y, SQ, 8) >= 0 : e >= f.warn && e < end && touch(f, e, x, y, SQ, 6) >= 0; };
      let best = null;
      for (let k = 0; k <= 16; k++) for (const s of k ? [0.3, 0.4, 0.7, 1.4] : [0]) {
        const ca = Math.cos(k / 16 * 6.2832), sa = Math.sin(k / 16 * 6.2832); let c = s * 0.15;
        for (let u = DT; u <= 1.9; u += DT * 2) { const v = Math.min(u, s) * 250; for (const z of V) if (bad(z, u, h.x + ca * v, h.y + sa * v * SQ)) c += 3 / (0.4 + u); }
        if (!best || c < best.c) best = { c, ca, sa, s };
      }
      if (best.s) { h.x += best.ca * 250 * DT; h.y += best.sa * 250 * SQ * DT; }
    }
    return { hits, seen, blind };
  } finally { Math.random = real; }
}
test('새 스킬 — 가만히 서면 맞고, 걷기만으로 대부분 피하고, 예고 없이 맞지 않는다', () => {
  const N = 6;
  ASTRAL_IDS.forEach((id) => {
    const D = HIGH_MOVES[id];
    [['mob', D.mob], ['elite', D.elite], ['boss', movesIn(D).boss]].forEach(([who, L]) => L.forEach((mv) => {
      let stand = 0, walked = 0;
      for (let s = 1; s <= N; s++) {
        const a = trial(id, who, mv, s * 7919, false), b = trial(id, who, mv, s * 7919, true);
        stand += a.hits; if (!b.hits) walked++;
        assert.equal(a.blind + b.blind, 0, `${id} ${who} ${mv.k} 예고 없이 맞음`);
        assert(a.seen <= ASTRAL_CAP.boss, `${id} ${mv.k} 한꺼번에 ${a.seen}`);
      }
      if (!['gaze', 'mine'].includes(mv.k)) assert(stand > 0, `${id} ${who} ${mv.k} 가만히 서도 안 맞는다`);   // 눈은 서 있으면 안전, 알은 밟아야 터진다
      assert(walked >= N - 2, `${id} ${who} ${mv.k} 피한 횟수 ${walked}/${N}`);
    }));
  });
});

test('일반 몹 기술 — 체력 스탯 만렙이면 장비가 없어도 태초의 옥좌에서 기술 하나를 다 맞고 80% 가 남는다', () => {
  for (const job of ['warrior', 'mage', 'archer']) for (const id of ASTRAL_IDS) {
    const g = makeWorld(); g.mySeat = 0; g.out = [];
    rpgSyncSeats(g, [{ id: 'p0', name: 'a', hero: { name: 'a', job, elem: 'flame', gender: 'm' } }]);
    rpgJoin(g, 0, { name: 'a', rs: RESET.id, gift: GIFT.id, lv: LV_MAX, xp: 0, ts: 0, coins: 0, stats: { hp: STAT_MAX }, bag: { oc: 1, w: [], n: 1, m: {} } }, 'p0');
    const h = g.heroes[0], M = MAPS[id], b = g.mobs.filter((m) => m.map === id && m.type === id && !m.boss).sort((p, q) => q.dmg - p.dmg)[0];
    g.mobs = [b]; h.map = id; h.auto = 0; b.x = M.w / 2; b.y = (M.top + M.h) / 2; h.x = b.x + 190; h.y = b.y + 20; h.hp = h.max; h.inv = 0;
    b.dmg *= 1.5;                                  // 정예가 쓰러지며 공격력을 올려 줘도 넘지 않는다
    highTest.startMove(highEngine, g, b, HIGH_MOVES[id].mob[0], h);
    let lost = 0;
    for (let t = 0; t < 8; t += 0.05) { g.mobs = [b]; g.respawn = []; b.hbusy = 9; h.hp = h.max; rpgStep(g, 0.05); lost += Math.max(0, h.max - h.hp); }
    assert.ok(lost > 0 && lost <= h.max * 0.2, `${job} ${id} 잃은 몫 ${(lost / h.max * 100).toFixed(1)}%`);
  }
});

test('움직이면 맞는 눈 — 걷고 있으면 맞는다', () => {
  const g = world(2200), h = g.heroes[0], b = g.mobs.find((m) => m.type === 'ast_zodiac_elite');
  g.mobs = [b]; h.map = 'ast_zodiac'; h.x = b.x + 150; h.y = b.y; h.max = h.hp = 1e12;
  highTest.startMove(highEngine, g, b, HIGH_MOVES.ast_zodiac.elite[0], h);
  let hit = 0;
  for (let t = 0; t < 1.8; t += 0.05) { h.max = h.hp = 1e12; h.x += t % 1 < 0.5 ? 10 : -10; b.hbusy = 9; rpgStep(g, 0.05); if (h.hp < 1e12 - 1) hit++; }
  assert.equal(hit, 1);
});

test('강해지는 정도 — 체력 · 공격 · 경험치 · 코인이 지역마다 끊기지 않고 오른다', () => {
  const at = (id, lv) => ['hp', 'dmg', 'xp', 'coin'].map((k) => MOB[id][k](lv));
  let last = at('xf_bell', 1600);
  ASTRAL_MAPS.forEach((d) => {
    const lo = at(d.id, d.lv[0]), hi = at(d.id, d.lv[1]);
    lo.forEach((v, i) => { assert(v >= last[i], `${d.id} ${i} ${v} < ${last[i]}`); assert(v <= last[i] * 1.1, `${d.id} ${i} 갑자기 뛰지 않는다`); });
    hi.forEach((v, i) => assert(v >= lo[i])); last = hi;
  });
});

test('그림 — 몹 시트 12장이 있고, 없는 뒤 풍경 그림은 부르지 않는다', () => {
  ASTRAL_IDS.forEach((id) => {
    const L = HIGH_ART.look[id]; assert(L && L.noBack && !L.code, id);
    assert(fs.existsSync(new URL(`../public/assets/game/rpg/high/${id}-mobs.webp`, import.meta.url)), `${id} 몹 그림`);
    assert.equal(highBackImg(id), null);
  });
});

test('스냅샷 차례 · 채집물 번호는 맨 뒤에만 더한다', () => {
  assert.deepEqual(SNAP_ORDER.mobs.slice(-24), [...ASTRAL_IDS, ...ASTRAL_ELITE_IDS]);
  const solo = SNAP_ORDER.maps.filter((id) => id.startsWith('solo-')).length;   // 솔로 아레나 맵(1월 1일)은 이 뒤에 붙었다
  assert.deepEqual(SNAP_ORDER.maps.slice(-12 - solo, -solo), ASTRAL_IDS);
  assert(SNAP_ORDER.maps.slice(-solo).every((id) => id.startsWith('solo-')));
  assert.deepEqual(REC_IDS.slice(-24), [...ASTRAL_IDS, ...ASTRAL_ELITE_IDS]);
  assert.equal(HERBS.findIndex((n) => ASTRAL_IDS.includes(n.map)), OLD_HERBS);
  assert(HERBS.slice(OLD_HERBS).every((n) => ASTRAL_IDS.includes(n.map)));
  HERBS.forEach((n, i) => assert.equal(n.i, i));
  const spots = (id) => HERBS_BY_MAP[id].map((n) => [n.kind, n.x, n.y]);
  ASTRAL_IDS.forEach((id) => assert.deepEqual(spots(id), spots(HIGH_IDS_1200[0]), `${id} 약초 자리`));
  assert.deepEqual(spots(XMAS_IDS[0]), spots(HIGH_IDS_1200[0]));
});
