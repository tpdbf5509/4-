import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, MAPS, MOB, SNAP_ORDER, LV_MAX, STAT_MAX, statEarned, rpgStat } from '../src/game/rpg.js';
import { RESET, GIFT, DROPS, MAT_BY_ID } from '../src/game/itemData.js';
import { DEEP } from '../src/game/deepData.js';
import { HIGH, XMAS_MAPS, XMAS_IDS, XMAS_ELITE_IDS, HIGH_ART, HIGH_MOVES, HIGH_CALLS, highEnterLv } from '../src/game/highData.js';
import { XMAS_SHAPES } from '../src/game/xmasMobArt.js';
import { FIELD_LOOKS } from '../src/game/fieldLookData.js';
import { REC_IDS, NEED_NAME } from '../src/game/socialData.js';
import { whyWarp } from '../src/game/shop.js';

/* 1200~1600 크리스마스 사냥터(12월 15일). 최고 레벨 2200 은 tools/astral-field.test.mjs. 실행: node --test tools/xmas-field.test.mjs */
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

test('1200 이후에도 레벨마다 3포인트 — 1600 누적 4400', () => {
  assert(LV_MAX >= 1600 && STAT_MAX >= 1600);
  assert.equal(statEarned(1600) - statEarned(1599), 3);
  assert.equal(statEarned(1600), 4400);
  const g = world(1600), h = g.heroes[0];
  assert(rpgStat(g, 0, { str: 1600 }));
});

test('8곳이 최초의 명령실 오른쪽에서 이어지고 첫 문은 1200레벨부터', () => {
  assert.equal(XMAS_MAPS.length, 8);
  assert.deepEqual(XMAS_MAPS.map((d) => d.lv), [[1200, 1250], [1250, 1300], [1300, 1350], [1350, 1400], [1400, 1450], [1450, 1500], [1500, 1550], [1550, 1600]]);
  const low = world(1199), lo = low.heroes[0];
  assert.equal(pass(low, lo, 'origin_command', 'xf_gift'), 'origin_command', '1199 는 막힌다');
  const g = world(1200), h = g.heroes[0];
  assert.equal(pass(g, h, 'origin_command', 'xf_gift'), 'xf_gift');
  XMAS_IDS.forEach((id, i) => { const next = XMAS_IDS[i + 1]; if (next) assert.equal(pass(g, h, id, next), next, `${id} → ${next}`); });
  assert.equal(MAPS.xf_bell.gates[1].to, 'ast_meteor', '마지막은 별의 순례길로 이어진다(12월 26일)');
  assert.equal(pass(g, h, 'xf_gift', 'origin_command'), 'origin_command', '첫 지역 왼쪽은 최초의 명령실');
  XMAS_IDS.forEach((id) => assert(MAPS[id].xmasField && MAPS[id].high));
});

test('워프 — 크리스마스 지역은 1200레벨 · 800~1200 은 그대로 800레벨', () => {
  assert.equal(highEnterLv('xf_candy'), 1200); assert.equal(highEnterLv('scrapyard'), 800);
  const a = world(1199).heroes[0]; a.bag.wp = 3;
  assert(whyWarp(a, 'xf_candy', true).some((w) => /레벨 1200/.test(w)));
  assert(!whyWarp(a, 'scrapyard', true).some((w) => /레벨/.test(w)));
  const b = world(1200).heroes[0]; b.bag.wp = 3;
  assert.deepEqual(whyWarp(b, 'xf_candy', true), []);
});

test('몹 · 정예 · 보스 · 재료 · 기록 · 그림이 모두 있고 산타는 없다', () => {
  const g = makeWorld();
  XMAS_MAPS.forEach((d) => {
    assert(MOB[d.id] && MOB[`${d.id}_elite`], d.id);
    assert.equal(g.mobs.filter((m) => m.map === d.id && m.boss).length, 2);
    assert(DROPS[d.id] && MAT_BY_ID[d.drop], d.drop);
    assert(HIGH_MOVES[d.id] && HIGH_CALLS[d.id], d.id);
    const L = HIGH_ART.look[d.id]; assert(L && L.code && XMAS_SHAPES[L.shape], `${d.id} 코드 그림`);
    assert(FIELD_LOOKS[d.id], `${d.id} 바닥`);
    assert(![d.name, d.mob.name, d.elite.name, d.boss.name].some((n) => n.includes('산타')), '산타는 넣지 않는다');
  });
  [...XMAS_IDS, ...XMAS_ELITE_IDS].forEach((id) => { assert(REC_IDS.includes(id)); assert(NEED_NAME[id]); });
  // 스냅샷 차례 — 뒤에 새 맵 · 몹이 붙어도 이 묶음은 붙어 있고 자리가 그대로다
  const mi = SNAP_ORDER.mobs.indexOf(XMAS_IDS[0]), pi = SNAP_ORDER.maps.indexOf(XMAS_IDS[0]);
  assert.deepEqual(SNAP_ORDER.mobs.slice(mi, mi + 16), [...XMAS_IDS, ...XMAS_ELITE_IDS]);
  assert.deepEqual(SNAP_ORDER.maps.slice(pi, pi + 8), XMAS_IDS);
  assert.equal(HIGH.xmasLv, 1200);
  // 요청 몬스터 셋 — 선물 상자 · 루돌프 · 엘프
  const names = XMAS_MAPS.map((d) => d.mob.name).join(' ');
  assert(/선물 상자/.test(names) && /루돌프/.test(names) && /엘프/.test(names));
});
