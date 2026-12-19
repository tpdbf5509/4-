/* Weapon Master 008 전설 무기 각성 시험(12월 13일) — 13종 모두 정해진 풀이로 풀리는지 · 각성 표시 · 거래 막기 · 저장 보호 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { wmqSpotById, wmqHas, protectWk } from '../src/game/wmQuest.js';
import { unlockWeaponmaster } from '../src/game/weaponmasterJob.js';
import { WA_SP, WA_TRIALS, WA_MAP, weaponNoTrade } from '../src/game/wmAwakenData.js';
import { SPECIALS } from '../src/game/shopData.js';
import { weaponName, whyWeaponSell, cleanBag } from '../src/game/shop.js';

const SQ = 0.78;
const SP = Object.fromEntries(SPECIALS.map((s) => [s.id, s]));
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
function world() {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm' } }]);
  const w = WA_SP.map((sp, i) => ({ u: i + 1, t: SP[sp].t, r: 0, g: SP[sp].g, p: 100, sp }));
  rpgJoin(g, 0, { name: '시험', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w, n: 20 } }, 'sb');
  const h = g.heroes[0];
  unlockWeaponmaster(h, {});
  run(g, 0.1);
  return g;
}
const place = (g, x, y) => { const h = g.heroes[0]; h.x = x; h.y = y; h.hold = []; h.dest = null; };
const act = (g, id, v) => { const h = g.heroes[0], s = wmqSpotById(id); h.map = s.map; [h.x, h.y] = s.at; rpgInput(g, { cls: 0, kind: 'wmq', dir: { op: 'act', id, v } }); run(g, 0.05); };
const skill = (g, pt) => { rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 0 }, aim: null, pt }); run(g, 0.05); };
const basic = (g, pt) => { rpgInput(g, { cls: 0, kind: 'fire', dir: true, aim: null, pt }); run(g, 0.05); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, 0.5); };
const aw = (g) => g.heroes[0].wmqRun?.aw;
function start(g, sp) {
  const h = g.heroes[0], u = WA_SP.indexOf(sp) + 1;
  act(g, 'aw-smith');
  act(g, 'aw-smith', `aw:${u}`);
  assert.equal(h.map, WA_MAP.id, `${sp} 시험장`);
  assert.equal(aw(g).sp, sp);
  return h;
}
const until = (g, f, sec = 30) => { for (let i = 0; i < sec * 60; i++) { if (f()) return true; rpgStep(g, 1 / 60); } return false; };
const done = (g, sp) => { const h = g.heroes[0]; assert.equal(aw(g)?.ok, 1, `${sp} 풀림`); const w = h.bag.w.find((x) => x.sp === sp); assert.equal(w.aw, 1); assert.ok(h.bag.hj.jobs.weaponmaster.own.includes(`aw_${sp}`)); };

const SOLVE = {
  frost(g) {
    const T = WA_TRIALS.frost;
    T.rails.forEach((R, i) => {
      const cx = R.mark;                                    // 12월 19일 — 쇠추는 빙판 가운데에서 선다. 칸 위에 깔면 된다
      assert.ok(until(g, () => { const x = aw(g).sl[i].x; return x > cx - T.ice.r - R.v * 1.2 && x < cx - T.ice.r - 20; }), '쇠추 기다리기');
      place(g, cx, R.y + 180); skill(g, [cx, R.y]);
      run(g, 4.2);
      assert.equal(aw(g).sl[i].lock, 1, `쇠추 ${i}`);
    });
  },
  flame(g) {
    const T = WA_TRIALS.flame;
    for (const [p, q] of T.gaps) { place(g, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); skill(g, [1000, 700]); run(g, 0.6); }
    place(g, T.brazier[0] - 60, T.brazier[1] + 40); basic(g, T.brazier);
  },
  star(g) {
    const T = WA_TRIALS.star;
    place(g, T.dummy[0], T.dummy[1] + 80);
    for (let i = 0; i < 25; i++) basic(g, T.dummy);
    const c = [T.marks.reduce((s, p) => s + p[0], 0) / 5, T.marks.reduce((s, p) => s + p[1], 0) / 5];
    place(g, c[0], c[1] + 270); skill(g, c);
  },
  shadow(g) {
    const T = WA_TRIALS.shadow;
    skill(g, [1000, 700]);
    for (const d of T.devs) { place(g, d.at[0], d.at[1] + 80); basic(g, d.at); }
  },
  holy(g) {
    const T = WA_TRIALS.holy;
    place(g, T.statue[0], T.statue[1] + 150);
    for (const use of [skill, basic]) {
      assert.ok(until(g, () => aw(g).raise === 1));
      run(g, 0.5); skill(g, T.statue);
      assert.ok(until(g, () => aw(g).win > 0, 2), '반격');
      run(g, 0.6); use(g, T.statue);
    }
  },
  lava_bow(g) {
    const T = WA_TRIALS.lava_bow, P = [420, 760];
    place(g, ...P);
    const pos = (t) => T.targets.map((q) => [q.x, T.y + T.amp * Math.sin((2 * Math.PI * t) / q.p)]);
    const lined = (t) => { const ps = pos(t), dx = ps[1][0] - P[0], dy = (ps[1][1] - P[1]) / SQ, d = Math.hypot(dx, dy), ax = dx / d, ay = dy / d;
      return ps.every((p) => Math.abs((p[0] - P[0]) * ay - ((p[1] - P[1]) / SQ) * ax) <= T.w / 2 - 4) ? ps[1] : null; };
    let t0 = aw(g).t + 1;
    while (!lined(t0)) t0 += 1 / 60;
    assert.ok(t0 - aw(g).t < 40, `줄이 서기까지 ${t0 - aw(g).t}초`);
    assert.ok(until(g, () => aw(g).t >= t0 - 0.8, 45));
    skill(g, pos(aw(g).t)[0]);
    assert.ok(aw(g).win > 0, '첫 화살');
    assert.ok(until(g, () => aw(g).t >= t0 - 1e-6, 2));
    skill(g, lined(aw(g).t) || pos(aw(g).t)[1]); run(g, 0.5);
  },
  shadow_bow(g) {
    const T = WA_TRIALS.shadow_bow, [dx0, dy0] = T.dummy;
    for (const b of T.bells) {
      const ux = b[0] - dx0, uy = (b[1] - dy0) / SQ, d = Math.hypot(ux, uy);
      place(g, dx0 - ux / d * 300, dy0 - uy / d * 300 * SQ);
      skill(g, T.dummy); run(g, 0.05); basic(g, T.dummy); run(g, 0.2);
    }
  },
  star_bow(g) {
    const T = WA_TRIALS.star_bow;
    for (const set of T.sets) {
      const [a, b] = [set[0], set[set.length - 1]], ux = b[0] - a[0], uy = (b[1] - a[1]) / SQ, d = Math.hypot(ux, uy);
      let st = [a[0] - ux / d * 200, a[1] - uy / d * 200 * SQ], to = b;
      if (st[1] < 320) { st = [b[0] + ux / d * 200, b[1] + uy / d * 200 * SQ]; to = a; }
      place(g, ...st); skill(g, to); run(g, 0.9); skill(g, to); run(g, 0.7);
    }
  },
  gold_bow(g) {
    const T = WA_TRIALS.gold_bow;
    place(g, 700, 1050); skill(g, T.low); run(g, 0.62); skill(g, T.high);
  },
  flame_staff(g) {
    const T = WA_TRIALS.flame_staff;
    for (let i = 0; i < T.braziers.length; i++) {
      const p = T.braziers[i];
      assert.ok(until(g, () => (aw(g).clock % (T.calm + T.wind)) < T.calm - 0.7));
      place(g, p[0], p[1] + 120); skill(g, p); run(g, 0.6);
    }
    if (!aw(g).ok) for (let k = 0; k < 6 && !aw(g).ok; k++) T.braziers.forEach((p, i) => { if (aw(g).heat[i] < 1 && (aw(g).clock % (T.calm + T.wind)) < T.calm - 0.1) { place(g, p[0], p[1] + 120); skill(g, p); run(g, 0.6); } }) || run(g, 1);
  },
  thunder_staff(g) {
    const T = WA_TRIALS.thunder_staff;
    for (const p of T.poles) { place(g, p[0], p[1] + 200); skill(g, p); run(g, 0.6); basic(g, p); run(g, 0.2); }
  },
  galaxy_staff(g) {
    const T = WA_TRIALS.galaxy_staff;
    assert.ok(until(g, () => aw(g).by < T.ball.y0 + 60));
    place(g, 900, aw(g).by); skill(g, [T.ball.x, aw(g).by]); assert.ok(aw(g).bind > 0, '묶음');
    run(g, 0.6); place(g, 800, 760); skill(g, [1600, 760]); assert.ok(aw(g).rift, '균열');
    run(g, 0.6); skill(g, [1600, 760]);
  },
  holy_staff(g) {
    const T = WA_TRIALS.holy_staff;
    place(g, T.dummy[0], T.dummy[1] + 100);
    for (let i = 0; i < 10; i++) basic(g, T.dummy);
    assert.equal(aw(g).sh, 30);
    place(g, 1000, 651); skill(g, [1000, 500]);
  },
};

for (const sp of WA_SP) test(`각성 시험 — ${sp}`, () => {
  const g = world();
  start(g, sp);
  SOLVE[sp](g);
  done(g, sp);
  const h = g.heroes[0], w = h.bag.w.find((x) => x.sp === sp);
  assert.notEqual(weaponName(w), SP[sp].name);              // 각성 무기명으로 보인다
  assert.ok(weaponNoTrade(w));
  assert.ok(whyWeaponSell(h, w.u).length);                  // 팔 수 없다
  act(g, 'aw-exit'); assert.equal(h.map, 'dawnwood');
  assert.equal(h.wmqRun?.aw ?? null, null);
});

test('고르기 조건 · 다시 하기 · 그만두기 · 저장 보호', () => {
  const g = world(), h = g.heroes[0];
  act(g, 'aw-smith'); assert.ok(wmqHas(h, 'aw_met'));
  act(g, 'aw-smith', 'aw:999'); assert.equal(h.map, 'dawnwood');   // 없는 무기
  h.lv = 10; act(g, 'aw-smith', 'aw:1'); assert.equal(h.map, 'dawnwood');   // 장착 레벨이 모자라다
  h.lv = 300; start(g, 'flame');
  place(g, 660, 940); skill(g, [700, 900]); assert.equal(aw(g).gap[0], 1);
  act(g, 'aw-fire', 'retry'); assert.equal(aw(g).gap[0], 0);
  act(g, 'aw-fire', 'leave'); assert.equal(h.map, 'dawnwood'); assert.equal(h.wmqRun?.aw ?? null, null);
  assert.ok(!h.bag.w.some((w) => w.aw));
  // 화면 저장으로는 각성품을 만들 수 없다 · 장부에 있던 각성품은 남는다
  const fake = { bag: { w: [{ u: 1, sp: 'frost', aw: 1 }, { u: 2, sp: 'flame', aw: 1 }] } };
  const kept = protectWk(fake, { bag: { w: [{ u: 2, sp: 'flame', aw: 1 }] } }).bag.w;
  assert.equal(kept[0].aw, undefined); assert.equal(kept[1].aw, 1);
  // 불러오기 정리 — 각성 대상이 아닌 무기의 aw 는 버린다
  const b = cleanBag({ n: 5, w: [{ u: 1, sp: 'frost', aw: 1, p: 1 }, { u: 2, sp: 'clockwork', aw: 1, p: 1 }] });
  assert.equal(b.w[0].aw, 1); assert.equal(b.w[1].aw, undefined);
});

test('웨폰마스터가 아니면 화로 자리가 보이지 않는다', () => {
  const g = world(), h = g.heroes[0];
  h.bag.hj = null;
  act(g, 'aw-smith'); assert.ok(!wmqHas(h, 'aw_met'));
});

// 12월 19일 사용자 「고쳐줘」 — 안내대로 하면 풀리게
test('별의 검 — 빗나가도 모은 별빛은 남는다', () => {
  const g = world(), T = WA_TRIALS.star;
  start(g, 'star');
  place(g, T.dummy[0], T.dummy[1] + 80);
  for (let i = 0; i < 12; i++) basic(g, T.dummy);
  const n = aw(g).n;
  assert.ok(n >= T.min);
  place(g, 1000, 900); skill(g, [1000, 620]);
  assert.equal(aw(g).ok, 0); assert.equal(aw(g).n, n);
});
test('은하 지팡이 — 균열이 있을 때 평타로도 스위치를 친다', () => {
  const g = world(), T = WA_TRIALS.galaxy_staff;
  start(g, 'galaxy_staff');
  assert.ok(until(g, () => aw(g).by > 1000));
  place(g, 800, 760); skill(g, [1600, 760]); assert.ok(aw(g).rift, '균열');
  run(g, 0.6); basic(g, [1600, 760]);
  assert.equal(aw(g).ok, 1);
});
test('화로 「살펴보기」 자리와 장치가 겹치지 않는다', () => {
  const f = wmqSpotById('aw-fire');
  for (const p of [...WA_TRIALS.shadow_bow.bells, ...WA_TRIALS.holy_staff.altars]) assert.ok(Math.hypot(p[0] - f.at[0], p[1] - f.at[1]) > f.r, `${p}`);
});
