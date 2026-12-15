/* 히든 직업 Weapon Master 008(12월 6일 — 격자 연습장에만) — 슬롯 · 대기 공유 · 날아간 무기 · 계승 무기 세 기술 판정 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rpgInput } from '../src/game/rpgInput.js';
import { RPG, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { WEAPONMASTER, WM_WEAPONS, WM_SEVER, WM_BRAND, WM_TRINITY, WM_START, WM_BASIC } from '../src/game/weaponmasterData.js';
import { unlockWeaponmaster, weaponmasterOn, weaponmasterView, WM_ALL, cleanWmJob, packWm, applyWm, weaponmasterLook } from '../src/game/weaponmasterJob.js';
import { WM_PFX } from '../src/game/weaponmasterPxData.js';
import { hiddenRange } from '../src/game/hiddenFamilyData.js';

const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  unlockWeaponmaster(h, { own: WM_ALL, slots: WM_START }); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  run(g, h.cd + 0.05);                                // 들어올 때의 평타 대기를 넘긴다
  return g;
};
const hid = (g, dir, pt) => { const h = g.heroes[0]; if (pt) h.inputPt = pt; rpgInput(g, { cls: 0, kind: 'hidden', dir, pt }); };
const ahead = (g, ...cols) => { const h = g.heroes[0]; sandboxDummies(g, h.map, cols.map((d) => [h.x + d, h.y])); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map); };

test('실제 게임에서 켜진다(12월 15일) · 히든 계열 · 무기 16종', () => {
  const g = world(), h = g.heroes[0];
  assert.equal(WEAPONMASTER.live, true);
  assert.ok(weaponmasterOn(h)); assert.equal(hiddenOf(h), 'weaponmaster');
  assert.equal(hiddenRange('weaponmaster'), WM_BASIC.bow.range);
  h.map = 'plaza'; h.wmt = 0; assert.ok(weaponmasterOn(h)); h.map = SANDBOX.id;   // 12월 15일 — 실제 게임 어느 맵에서나
  assert.equal(WM_WEAPONS.length, 16);
  for (const w of WM_WEAPONS) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/weaponmaster/weapons/${w.id}.webp`), w.id);
  for (const k of Object.keys(WM_PFX)) assert.ok(fs.existsSync(`public/assets/game/rpg/effects/hidden-jobs/weaponmaster/px/${k}.webp`), k);
});

test('슬롯 정리 — 8개 상한 · 겹침 · 모르는 무기를 버린다', () => {
  const j = cleanWmJob({ own: [...WM_ALL, 'nope'], slots: [...WM_ALL, 'wm_sword', 'nope'], hand: 99 });
  assert.equal(j.slots.length, 8); assert.equal(j.hand, 7); assert.ok(!j.own.includes('nope'));
  const g = world(), h = g.heroes[0];
  hid(g, { op: 'slots', list: ['wm_bow', 'aw_frost', 'wm_sword'] });
  assert.deepEqual(weaponmasterView(h).slots, ['wm_bow', 'aw_frost', 'wm_sword']);
  assert.equal(weaponmasterView(h).hand, 2);          // 손에 들던 백철검을 그대로 든다
});

test('같은 무기는 손 · 슬롯 대기를 함께 쓰고, 다른 무기는 따로 돈다', () => {
  const g = world(), h = g.heroes[0];
  hid(g, { op: 'use', s: 1 }, [h.x + 400, h.y]);     // 1번이 아니라 2번 슬롯(활) 명령
  run(g, 0.1);
  let v = weaponmasterView(h);
  assert.ok(v.cd.wm_bow > 13); assert.equal(v.cd.wm_sword, 0); assert.ok(v.away[1]);
  hid(g, { op: 'hand', s: 1 });                       // 날아간 활은 돌아온 뒤에 든다
  assert.equal(weaponmasterView(h).hand, 0); assert.equal(weaponmasterView(h).next, 1);
  run(g, WEAPONMASTER.out + WM_BRAND.prep + 0.25 + WEAPONMASTER.back + 0.1);
  v = weaponmasterView(h);
  assert.equal(v.hand, 1); assert.ok(!v.away[1]); assert.ok(v.cd.wm_bow > 0);
  hid(g, { op: 'use', s: 1 }); run(g, 0.05);          // 손에 든 활 — 같은 대기라 나가지 않는다
  assert.equal(g.heroes[0].wm.acts.filter((q) => q.k === 'brand').length, 0);
});

test('전투 중에는 슬롯을 바꿀 수 없다 — 허수아비는 전투로 치지 않는다', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 120);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.3); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(!weaponmasterView(h).fight);
  sandboxMobs(g, h.map, [[h.x + 100, h.y + 30, 'wolf']]);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.3); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(weaponmasterView(h).fight);
  hid(g, { op: 'slots', list: ['wm_staff'] });
  assert.deepEqual(weaponmasterView(h).slots, WM_START);
});

test('일섬·천단 — 손: 450 돌진 · 7타 · 슬롯: 캐릭터는 그대로', () => {
  let g = world(), h = g.heroes[0];
  const x0 = h.x, ds = ahead(g, 150, 300, 600);
  hid(g, { op: 'use', s: 0 }, [h.x + 900, h.y]);
  run(g, 1.2);
  assert.ok(Math.abs(h.x - (x0 + WM_SEVER.len)) < 2);
  assert.equal(trainView(g, h).hits, 2 * (1 + WM_SEVER.follow.length));   // 길 위 둘, 600 은 밖
  void ds;
  g = world(); h = g.heroes[0];
  hid(g, { op: 'slots', list: ['wm_sword', 'wm_bow'] }); hid(g, { op: 'hand', s: 1 });   // 활을 들고 검(1번)에 명령
  const x1 = h.x; ahead(g, 200);
  hid(g, { op: 'use', s: 0 }, [h.x + 900, h.y]);
  run(g, 1.2);
  assert.equal(h.x, x1); assert.equal(trainView(g, h).hits, 1 + WM_SEVER.follow.length);
});

test('천궁의 낙인 — 관통 8명에게 낙인, 낙인마다 5발', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, ...Array.from({ length: 10 }, (_, i) => 100 + i * 80));
  hid(g, { op: 'use', s: 1 }, [h.x + 1200, h.y]);
  run(g, 2.5);
  assert.equal(trainView(g, h).hits, 10 + WM_BRAND.max * WM_BRAND.rain);
});

test('트리니티 캐논 — 0.8초 뒤 2초 동안 10회 관통', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 300, 900);
  hid(g, { op: 'use', s: 2 }, [h.x + 1200, h.y]);
  run(g, WM_TRINITY.prep - 0.05);
  assert.equal(trainView(g, h).hits, 0);
  run(g, 3);
  assert.equal(trainView(g, h).hits, 2 * WM_TRINITY.n);
});

test('평타는 손에 든 무기를 따른다 — 활은 멀리, 검은 가까이', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 400);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.6); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.equal(trainView(g, h).hits, 0);              // 검 175 — 400 은 닿지 않는다
  hid(g, { op: 'hand', s: 1 });
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.95); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(trainView(g, h).hits >= 1);
  void sandboxMobs; void RPG;
});

/* ── 각성 검 5종(3단계) ── */
import { WM_AW } from '../src/game/weaponmasterData.js';
import { rpgSandboxHit } from '../src/game/rpg.js';
const slots = (g, list, hand = 0) => { hid(g, { op: 'slots', list }); hid(g, { op: 'hand', s: hand }); };

test('영겁의 빙하 — 슬롯: 앞 150 빙판 12회(마지막에 폭발), 무기는 먼저 돌아오고 장판은 남는다', () => {
  const g = world(), h = g.heroes[0], A = WM_AW.aw_frost;
  slots(g, ['wm_sword', 'aw_frost']);
  ahead(g, 150, 600);
  hid(g, { op: 'use', s: 1 }, [h.x + 300, h.y]);
  run(g, 1.2);
  assert.ok(!weaponmasterView(h).away[1]);            // 무기는 돌아왔다
  assert.ok(h.wm.acts.some((q) => q.k === 'aw_frost'));   // 빙판은 남았다
  run(g, A.dur);
  assert.equal(trainView(g, h).hits, A.n);            // 600 은 반경 밖
});

test('겁화난무 — 손: 둘레 20회 + 폭발, 불똥 15 · 3개마다 평타에 회오리', () => {
  const g = world(), h = g.heroes[0], A = WM_AW.aw_flame;
  slots(g, ['aw_flame']);
  ahead(g, 100);
  hid(g, { op: 'use', s: 0 }, [h.x + 300, h.y]);
  run(g, 2);
  assert.equal(trainView(g, h).hits, A.n + 1);
  assert.equal(weaponmasterView(h).emb, A.embers);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.05); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.equal(weaponmasterView(h).emb, A.embers - A.passive.need);
  assert.equal(trainView(g, h).hits, A.n + 1 + 2);    // 평타 + 회오리
});

test('성해검진 — 슬롯: 4초 16회 + 중앙 돌진 1회', () => {
  const g = world(), h = g.heroes[0], A = WM_AW.aw_star;
  slots(g, ['wm_sword', 'aw_star']);
  ahead(g, 250);
  hid(g, { op: 'use', s: 1 }, [h.x + 250, h.y]);
  run(g, A.prep + A.dur + A.endAt + 0.2);
  assert.equal(trainView(g, h).hits, A.dur / A.tick + 1);
});

test('멸계의 연격 — 슬롯은 3단 한 세트, 손은 10초 동안 평타마다 연격 · 대기는 끝난 뒤부터', () => {
  let g = world(), h = g.heroes[0];
  const A = WM_AW.aw_shadow;
  slots(g, ['wm_sword', 'aw_shadow']);
  ahead(g, 200);
  hid(g, { op: 'use', s: 1 }, [h.x + 200, h.y]);
  run(g, 1.2);
  assert.equal(trainView(g, h).hits, 3);
  g = world(); h = g.heroes[0];
  slots(g, ['aw_shadow']);
  ahead(g, 100);
  hid(g, { op: 'use', s: 0 }, [h.x + 200, h.y]);
  run(g, 0.05);
  assert.ok(weaponmasterView(h).buff > 9); assert.ok(weaponmasterView(h).cd.aw_shadow > A.dur);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.05); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.equal(trainView(g, h).hits, 2);              // 평타 + 연격 1타
  hid(g, { op: 'slots', list: ['aw_shadow', 'wm_sword'] }); hid(g, { op: 'hand', s: 1 });   // 다른 무기를 들면 끝 — 대기 10초부터
  run(g, 0.05);
  assert.equal(weaponmasterView(h).buff, 0); assert.ok(weaponmasterView(h).cd.aw_shadow <= A.cd);
});

test('천상의 심판 — 손: 막으면 충격파 · 같은 키로 대검 낙하 / 슬롯: 못 받으면 대기 절반', () => {
  let g = world(), h = g.heroes[0];
  const A = WM_AW.aw_holy;
  slots(g, ['aw_holy']);
  ahead(g, 100);
  hid(g, { op: 'use', s: 0 }, [h.x + 150, h.y]);
  run(g, 0.2);
  const hp = h.hp;
  rpgSandboxHit(g, 0, 0.1); run(g, 0.05);
  assert.equal(h.hp, hp);                             // 막았다
  assert.equal(trainView(g, h).hits, 1);
  assert.ok(weaponmasterView(h).win > 0);
  hid(g, { op: 'use', s: 0 }, [h.x + 100, h.y]);
  run(g, A.fall.at + 0.1);
  assert.equal(trainView(g, h).hits, 2);
  g = world(); h = g.heroes[0];
  slots(g, ['wm_sword', 'aw_holy']);
  hid(g, { op: 'use', s: 1 }, [h.x + 150, h.y]);
  run(g, A.stance + 0.1);
  const cd = weaponmasterView(h).cd.aw_holy;
  assert.ok(cd <= A.cd / 2 && cd > A.cd / 2 - 1.5);
});

/* ── 각성 활 4종(3단계-2) ── */
test('홍련 관통 — 첫 화살 → 손에서 다시 누르면 강화 화살 · 경로 폭발 · 용암 지대 / 슬롯은 첫 화살만', () => {
  let g = world(), h = g.heroes[0];
  const A = WM_AW.aw_lava_bow;
  slots(g, ['aw_lava_bow']);
  ahead(g, 300);
  hid(g, { op: 'use', s: 0 }, [h.x + 500, h.y]);
  run(g, 0.4);
  assert.equal(trainView(g, h).hits, 1); assert.equal(weaponmasterView(h).re, 2);
  hid(g, { op: 'use', s: 0 }, [h.x + 500, h.y]);
  run(g, 4);
  // 강화 1 + 폭발(300 은 둘째 칸 가운데 186 ~ 310 사이 — 반경 70 안이 하나) + 지대 6
  assert.equal(trainView(g, h).hits, 1 + 1 + 1 + A.lava / A.tick);
  g = world(); h = g.heroes[0];
  slots(g, ['wm_sword', 'aw_lava_bow']);
  ahead(g, 300);
  hid(g, { op: 'use', s: 1 }, [h.x + 500, h.y]);
  run(g, 0.4);
  assert.equal(weaponmasterView(h).re, 0);            // 슬롯은 첫 단계만
});

test('망령의 추격 — 맞으면 분신 4발 + 암흑 폭발', () => {
  const g = world(), h = g.heroes[0], A = WM_AW.aw_shadow_bow;
  slots(g, ['wm_sword', 'aw_shadow_bow']);
  ahead(g, 300);
  hid(g, { op: 'use', s: 1 }, [h.x + 500, h.y]);
  run(g, 1.5);
  assert.equal(trainView(g, h).hits, 1 + A.clones + 1);
});

test('십이성좌 — 12발 + 13번째, 여럿이면 흩어 겨눈다', () => {
  const g = world(), h = g.heroes[0], A = WM_AW.aw_star_bow;
  slots(g, ['wm_sword', 'aw_star_bow']);
  ahead(g, 250, 350);
  hid(g, { op: 'use', s: 1 }, [h.x + 300, h.y]);
  run(g, A.prep + A.n * A.gap + A.lastAt + 0.3);
  assert.equal(trainView(g, h).hits, A.n + 1);
});

test('황금천익 — 손: 도약 화살 → 비행 3발 → 둘 다 맞으면 15발', () => {
  const g = world(), h = g.heroes[0], A = WM_AW.aw_gold_bow;
  slots(g, ['aw_gold_bow']);
  ahead(g, 250);
  const x0 = h.x;
  hid(g, { op: 'use', s: 0 }, [h.x + 300, h.y]);
  run(g, 0.5);
  assert.ok(h.x < x0 - A.back + 5);                   // 뒤로 도약
  assert.equal(trainView(g, h).hits, 1);
  hid(g, { op: 'use', s: 0 }, [h.x + 300, h.y]); run(g, 0.7);
  assert.equal(trainView(g, h).hits, 1 + A.n2);
  hid(g, { op: 'use', s: 0 }, [h.x + 300, h.y]); run(g, 1.3);
  assert.equal(trainView(g, h).hits, 1 + A.n2 + A.n3);
});

/* ── 각성 지팡이 4종(3단계-3) ── */
const staffRun = (id, sec, ...cols) => {
  const g = world(), h = g.heroes[0];
  slots(g, ['wm_sword', id]);
  ahead(g, ...cols);
  hid(g, { op: 'use', s: 1 }, [h.x + 300, h.y]);
  run(g, sec);
  return [g, h];
};
test('태양의 추락 — 1.5초 뒤 폭발 1 + 5초 지대 10', () => {
  const A = WM_AW.aw_flame_staff, [g, h] = staffRun('aw_flame_staff', A.prep - 0.1, 300);
  assert.equal(trainView(g, h).hits, 0);
  run(g, A.zone + 0.3);
  assert.equal(trainView(g, h).hits, 1 + A.zone / A.tick);
});
test('천뢰의 감옥 — 12회 + 중앙 낙뢰(가운데만)', () => {
  const A = WM_AW.aw_thunder_staff, [g, h] = staffRun('aw_thunder_staff', A.at0 + A.dur + A.endAt + 0.2, 300, 520);
  assert.equal(trainView(g, h).hits, A.n * 2 + 1);    // 520 은 가운데에서 220 — 결계 안, 낙뢰 반경 밖
});
test('사건의 지평선 — 14회 + 폭발, 허수아비는 끌려가지 않는다', () => {
  const A = WM_AW.aw_galaxy_staff, [g, h] = staffRun('aw_galaxy_staff', A.dur + 0.3, 300);
  const d = g.mobs.find((m) => m.type === 'dummy' && m.map === h.map);
  assert.equal(trainView(g, h).hits, A.dur / A.tick + 1);
  assert.equal(Math.round(d.x - h.x), 300);
});
test('천상의 심판대 — 작은 광선 8 + 거대한 광선 1', () => {
  const A = WM_AW.aw_holy_staff, [g, h] = staffRun('aw_holy_staff', A.at0 + A.n * A.gap + A.endAt + 0.2, 300);
  assert.equal(trainView(g, h).hits, A.n + 1);
});

test('연습장은 16칸 — 무기 16종을 모두 슬롯에 넣는다(12월 7일), 실제 게임 자리는 8칸', () => {
  const g = world(), h = g.heroes[0];
  hid(g, { op: 'slots', list: WM_ALL });
  assert.equal(weaponmasterView(h).slots.length, 16); assert.equal(weaponmasterView(h).max, 16);
  hid(g, { op: 'use', s: 15 }, [h.x + 300, h.y]); run(g, 0.05);
  assert.ok(weaponmasterView(h).cd.aw_holy_staff > 0);
  assert.equal(cleanWmJob({ own: WM_ALL, slots: WM_ALL }).slots.length, 8);
});

test('스냅샷 줄 — 담았다 풀면 손님 화면 값이 같다', () => {
  const g = world(), h = g.heroes[0];
  const a = packWm(h), v = weaponmasterView(h);
  assert.ok(Array.isArray(a));
  const guest = { map: 'plaza' };
  applyWm(guest, JSON.parse(JSON.stringify(a)));
  const w = weaponmasterView(guest);
  assert.deepEqual(w.slots, v.slots); assert.equal(w.hand, v.hand); assert.deepEqual(w.own, v.own); assert.equal(w.max, v.max);
  assert.ok(weaponmasterLook(guest));
  applyWm(guest, 0); assert.equal(guest.wmv, null);
});

test('직업 레벨 · 연마 — 몹 처치로 직업 레벨, 그 무기 종류 적중으로 연마(허수아비 제외) · 저장 칸 정리', async () => {
  const { weaponmasterKill } = await import('../src/game/weaponmasterJob.js');
  const { WM_JOB } = await import('../src/game/weaponmasterData.js');
  const j = cleanWmJob({ own: WM_START, slots: WM_START, lv: 999, tr: [[99, 5], 'x'] });
  assert.equal(j.lv, WM_JOB.maxLv); assert.equal(j.tr[0][0], WM_JOB.train.max); assert.deepEqual(j.tr[1], [0, 0]);
  const g = world(), h = g.heroes[0];
  const E = { fx() {}, boss: () => false };
  for (let i = 0; i < 11; i++) weaponmasterKill(E, g, { type: 'slime', boss: 0 }, [h]);
  assert.equal(h.bag.hj.jobs.weaponmaster.lv, 2);          // 1레벨 → 2레벨에 11
  weaponmasterKill(E, g, { type: 'dummy' }, [h]);
  assert.equal(h.bag.hj.jobs.weaponmaster.xp, 0);
  const u = cleanWmJob({ ...h.bag.hj.jobs.weaponmaster });
  assert.equal(u.lv, 2);                                    // 저장 칸을 다시 정리해도 남는다
});

test('연마 — 손에 든 검 평타가 몹에 맞으면 검 연마에 쌓인다(허수아비는 아님)', () => {
  const g = world(), h = g.heroes[0];
  ahead(g, 120);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.4); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.deepEqual(weaponmasterView(h).tr[0], [0, 0]);
  sandboxMobs(g, h.map, [[h.x + 100, h.y + 30, 'wolf']]);
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); run(g, 0.4); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  assert.ok(weaponmasterView(h).tr[0][1] > 0);
  assert.equal(weaponmasterView(h).tr[1][1], 0);
});

// 직업 레벨 · 연마 효과(12월 15일) — 피해 배율 · 대기 줄임
import { wmDmgMul, wmCdCut, WM_JOB as WJ } from "../src/game/weaponmasterData.js";
test("직업 레벨 · 연마 효과 — 피해 배율과 연마 25 · 50 대기", () => {
  const J = { lv: 200, tr: [[50, 0], [25, 0], [0, 0]] };
  assert.ok(Math.abs(wmDmgMul(J, "sword") - (1 + 200 * WJ.fx.lvDmg) * (1 + 50 * WJ.fx.trDmg)) < 1e-9);
  assert.ok(Math.abs(wmDmgMul(J, "staff") - (1 + 200 * WJ.fx.lvDmg)) < 1e-9);
  assert.equal(wmCdCut(J, "sword"), 0.2);
  assert.equal(wmCdCut(J, "bow"), 0.1);
  assert.equal(wmCdCut(J, "staff"), 0);
  assert.ok(Math.abs(wmDmgMul({ lv: 1, tr: [] }, "bow") - (1 + WJ.fx.lvDmg)) < 1e-9);   // 이상한 연마 값은 0
});
