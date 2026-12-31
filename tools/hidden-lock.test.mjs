/* 012 · 013 · 014 스킬 해금(12월 31일 사용자 「연마별 스킬 해금 안돼있는거 같아」 · 「3개 다」) — 표 · 판정 · 시험에서 빌린 동안 · 갈래마다 연마를 올릴 길 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, sandboxMobs } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { HJ_UNLOCK, hjLock } from '../src/game/hiddenLock.js';
import { CK_SLOTS, CK_TRAIN_OF } from '../src/game/checkmaterData.js';
import { WK_SLOTS, WK_TRAIN_OF } from '../src/game/wukongData.js';
import { BD_SLOTS, BD_TRAIN_OF } from '../src/game/blackdragonData.js';
import { unlockCheckmater, checkmaterView } from '../src/game/checkmaterJob.js';
import { unlockWukong, wukongView } from '../src/game/wukongJob.js';
import { unlockBlackdragon, blackdragonView } from '../src/game/blackdragonJob.js';
import { gameSkillInfo } from '../src/game/gameSkillInfo.js';

const JOBS = {
  checkmater: { on: unlockCheckmater, view: checkmaterView, slots: CK_SLOTS, of: CK_TRAIN_OF },
  wukong: { on: unlockWukong, view: wukongView, slots: WK_SLOTS, of: WK_TRAIN_OF },
  blackdragon: { on: unlockBlackdragon, view: blackdragonView, slots: BD_SLOTS, of: BD_TRAIN_OF },
};
const world = (id, opt) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1;
  JOBS[id].on(h, opt); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  return g;
};
const run = (g, sec) => { for (let i = 0; i < Math.round(sec * 60); i++) rpgStep(g, 1 / 60); };
const cast = (g, s) => { rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s } }); rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'up', s } }); };
const cd = (g, id, s) => { const v = JOBS[id].view(g.heroes[0]); return v.cd[s] || 0; };
const tr = (a, b, c) => [[a, 0], [b, 0], [c, 0]];

for (const id of Object.keys(JOBS)) {
  const { slots, of } = JOBS[id], U = HJ_UNLOCK[id];
  test(`${id} — 표가 모든 스킬을 담고 갈래마다 첫 스킬은 직업 레벨만으로 열린다`, () => {
    assert.deepEqual(Object.keys(U).sort(), slots.map((q) => q.s).sort());
    for (const i of [0, 1, 2]) {
      const mine = Object.keys(U).filter((s) => of[s] === i).sort((a, b) => U[a].lv - U[b].lv);
      assert.ok(!U[mine[0]].tr && !U[mine[0]].all, `${mine[0]} 은 연마 없이`);
      mine.slice(1).forEach((s) => assert.ok(U[s].all || U[s].tr[0] === i, `${s} 는 제 갈래 연마`));
    }
    assert.ok(slots.every((q) => !hjLock(id, { lv: 200, tr: tr(30, 30, 30) }, q.s)));
  });
  test(`${id} — 잠긴 스킬은 나가지 않고 연마가 차면 나간다. 설명 창도 같다`, () => {
    const k = Object.keys(U).find((s) => U[s].tr && s !== 'form'), [i, n] = U[k].tr, t = [0, 0, 0];
    t[i] = n - 1; let g = world(id, { lv: U[k].lv, tr: tr(...t) }); run(g, 0.2); cast(g, k); run(g, 0.2);
    assert.equal(cd(g, id, k), 0); assert.ok(gameSkillInfo(g.heroes[0]).info.skills.find((q) => q.s === k).lock);
    t[i] = n; g = world(id, { lv: U[k].lv, tr: tr(...t) }); run(g, 0.2); cast(g, k); run(g, 0.2);
    assert.ok(cd(g, id, k) > 0, k); assert.ok(!gameSkillInfo(g.heroes[0]).info.skills.find((q) => q.s === k).lock);
  });
  test(`${id} — 획득 시험에서 빌린 동안은 잠그지 않는다`, () => {
    const g = world(id), k = Object.keys(U).find((s) => U[s].tr && s !== 'form'); run(g, 0.2); g.heroes[0].bag.hj.trial = 1; cast(g, k);   // 시험 맵 밖에서는 한 걸음이라도 돌면 빌린 직업을 거둔다
   
    assert.ok(cd(g, id, k) > 0); assert.equal(JOBS[id].view(g.heroes[0]).free, true);
  });
  test(`${id} — 갈래마다 첫 스킬로 그 갈래 연마가 오른다(막다른 길이 없다)`, () => {
    for (const i of [0, 1, 2]) {
      const k = Object.keys(U).find((s) => of[s] === i && !U[s].tr && !U[s].all), g = world(id, { lv: U[k].lv });
      const h = g.heroes[0]; sandboxMobs(g, h.map, [[h.x + 60, h.y, 'wolf'], [h.x + 90, h.y + 10, 'wolf'], [h.x + 50, h.y - 20, 'wolf']]); g.mobs.forEach((m) => { m.hp = m.max = 1e12; });
      run(g, 0.2); cast(g, k); run(g, 1); cast(g, k); run(g, 3);
      const q = g.heroes[0].bag.hj.jobs[id].tr[i]; assert.ok(q[0] > 0 || q[1] > 0, `${k} → 갈래 ${i}`);
    }
  });
}
