import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, MAPS, MOB, SNAP_ORDER, LV_MAX, STAT_MAX, statEarned, rpgStat } from '../src/game/rpg.js';
import { RESET, GIFT, DROPS, MAT_BY_ID } from '../src/game/itemData.js';
import { DEEP } from '../src/game/deepData.js';
import { HIGH, HIGH_IDS_1200, XMAS_IDS, ASTRAL_MAPS, ASTRAL_IDS, ASTRAL_ELITE_IDS, HIGH_ART, HIGH_MOVES, HIGH_CALLS, HIGH_BRUTE, HIGH_CAP, highEnterLv } from '../src/game/highData.js';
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

const flat = (l) => l.flatMap((m) => (m.k === 'combo' ? m.list : [m]));
test('어렵게 — 일반 몹도 기술이 둘 이상이고 보스는 모두 2단계 이상 · 연속기를 쓴다(12월 26일 사용자)', () => {
  ASTRAL_IDS.forEach((id) => {
    const D = HIGH_MOVES[id], L = D.boss.phases || D.boss.forms;
    assert(D.mob.length >= 2 && D.elite.length >= 2, id);
    assert(L.length >= 2 && L[L.length - 1].some((m) => m.k === 'combo'), `${id} 마지막 단계 연속기`);
  });
});

test('피할 틈 — 걷기(250px/초)만으로 예고 안에 벗어난다', () => {
  const WALK = 250, NEAR = 60;   // NEAR — 보스에 붙어 치는 거리
  ASTRAL_IDS.forEach((id) => {
    const D = HIGH_MOVES[id];
    [...flat(D.mob), ...flat(D.elite), ...flat((D.boss.phases || D.boss.forms).flat())].forEach((m) => {
      if (!m.warn) return;
      const tag = `${id} ${JSON.stringify(m)}`, go = m.warn * WALK;
      if (['circle', 'leap', 'blink', 'trail'].includes(m.k)) assert(go >= m.r, tag);
      if (m.k === 'rewind') assert(m.boom * WALK >= m.r, tag);
      if (m.k === 'ring' && !m.inner) assert(go >= m.r - NEAR, tag);
      if (m.k === 'slash') assert(go >= Math.min(m.r - NEAR, 400), tag);
      if (m.k === 'dash' || m.k === 'laser' || m.k === 'rift') assert(go >= m.w, tag);
      if (m.sc) assert(m.sr * 0.95 * 0.78 >= m.r * 1.5, `${tag} 원 사이 틈`);
    });
    // 안 → 바깥으로 잇는 고리 — 앞 고리를 피한 자리에서 다음 고리의 안쪽으로 들어갈 수 있다
    [...D.elite, ...(D.boss.phases || D.boss.forms).flat()].filter((m) => m.k === 'combo').forEach((c) => c.list.forEach((m, i) => {
      const p = c.list[i - 1];
      if (m.k === 'ring' && m.inner && p && p.k === 'ring') assert((p.r - m.inner) + 40 <= m.warn * WALK, `${id} 고리 ${i}`);
    }));
  });
});

test('흩뿌리는 원 — 혼자여도 여러 개가 깔리고 상한을 넘지 않는다', () => {
  const g = world(2200), h = g.heroes[0], b = g.mobs.find((m) => m.map === 'ast_meteor' && m.boss);
  h.map = 'ast_meteor'; h.x = b.x + 200; h.y = b.y; g.mobs = [b]; h.hp = h.max = 1e9;
  let most = 0;
  for (let t = 0; t < 25; t += 0.05) {
    h.hp = 1e9; b.hp = b.max; rpgStep(g, 0.05);
    const n = g.out.filter((o) => o.k === 'fx' && o.kind === 'sk_hi_warn' && o.sh === 'c').length; most = Math.max(most, n); g.out.length = 0;
  }
  assert(most >= 4, `원 ${most}`); assert(most <= HIGH_CAP.circles, `상한 ${most}`);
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
  assert.deepEqual(SNAP_ORDER.maps.slice(-12), ASTRAL_IDS);
  assert.deepEqual(REC_IDS.slice(-24), [...ASTRAL_IDS, ...ASTRAL_ELITE_IDS]);
  assert.equal(HERBS.findIndex((n) => ASTRAL_IDS.includes(n.map)), OLD_HERBS);
  assert(HERBS.slice(OLD_HERBS).every((n) => ASTRAL_IDS.includes(n.map)));
  HERBS.forEach((n, i) => assert.equal(n.i, i));
  const spots = (id) => HERBS_BY_MAP[id].map((n) => [n.kind, n.x, n.y]);
  ASTRAL_IDS.forEach((id) => assert.deepEqual(spots(id), spots(HIGH_IDS_1200[0]), `${id} 약초 자리`));
  assert.deepEqual(spots(XMAS_IDS[0]), spots(HIGH_IDS_1200[0]));
});
