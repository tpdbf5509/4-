/* 능력치가 빠짐없이 듣는지(12월 28일 사용자 「쿨타임 감소 룬과 물약이 안 듣는다 · 다른 것도」) — 모든 직업의 모든 스킬 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgFire, rpgUseSkill, sandboxDummies, RPG, statSheet } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { SKILLS } from '../src/game/shopData.js';
import { RUNES, SUB_BY_ID } from '../src/game/runeData.js';
import { runeCdMul, runeArea, runeSum } from '../src/game/rune.js';
import { unlockKitsune } from '../src/game/kitsuneJob.js';
import { unlockGambler } from '../src/game/gamblerJob.js';
import { KS_CRESCENT } from '../src/game/kitsuneData.js';

const near = (a, b, m = '', e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${m} ${a} ≠ ${b}`);
const kind = (id) => RUNES.findIndex((r) => r.id === id);
// 같은 부가 능력치를 단 룬 넷(값은 0.1% 단위로 저장한다). 룬 종류는 ids 로 고른다
const runes = (subs = [], ids = ['guard', 'guard', 'guard', 'guard']) => ({ n: 9, l: ids.map((id, i) => ({ u: i + 1, k: kind(id), l: 30, s: subs.map(([s, v]) => [SUB_BY_ID[s], v * 10]) })), e: [1, 2, 3, 4] });
const DT = 1 / 60;
function world({ job = 'warrior', rn, unlock, elem = 'flame' } = {}) {
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '적용', hero: { name: '적용', job, elem, gender: 'm' } }]);
  rpgJoin(g, 0, { name: '적용', ts: 0, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 100, mag: 100, hp: 100 }, bag: { oc: 1, w: [], n: 1, s: { pierce: 1, burst: 1 }, ks: { g: ['pierce', 'burst'] }, ...(rn ? { rn } : {}) } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; h.dir = 1; h.auto = 0;
  if (unlock) unlock(h, { lv: 200, tr: [[0, 0], [0, 0], [0, 0]] });
  rpgStep(g, DT);
  return { g, h };
}
const run = (g, n) => { for (let i = 0; i < n; i++) rpgStep(g, DT); };
const dummy = (g, h, dx, dy = 0) => { sandboxDummies(g, h.map, [[h.x + dx, h.y + dy * RPG.squash]]); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map).at(-1); };
const CDR = [['cdr', 4]];

test('쿨감 룬 — 큰 기술 · 상점 스킬 · 무기 · 전직 · 히든 직업 스킬에 똑같이 한 번만 듣는다', () => {
  const { g, h } = world({ rn: runes(CDR) }), mul = runeCdMul(h);
  near(mul, 0.84);
  h.as = { ...h.as, cd: 0, ucd: 0 }; h.ws = { ...h.ws, wcd: 0 };
  run(g, 1);
  const slots = [[h, 'sk'], [h.ws, 'wcd'], [h.as, 'cd'], [h.as, 'ucd']];
  slots.forEach(([o, k]) => { o[k] = 20; });
  run(g, 1); slots.forEach(([o, k]) => near(o[k], 20 * mul - DT, k));
  run(g, 60); slots.forEach(([o, k]) => near(o[k], 20 * mul - 61 * DT, `${k} 다시 줄지 않는다`));
});
test('실제로 쓴 스킬 — 상점 스킬과 히든 직업 스킬이 룬과 물약만큼 짧다. 룬이 없으면 전과 같다', () => {
  const shop = (o, a) => { const { g, h } = world(o); if (a) h.bf = { cdr: { t: 60, a } }; dummy(g, h, 60); h.cd = 0; rpgUseSkill(g, 0, 'pierce'); run(g, 1); return h.scd.pierce + DT; };
  const base = SKILLS.find((q) => q.id === 'pierce').use.cd;
  near(shop({}), base); near(shop({ rn: runes(CDR) }), base * 0.84); near(shop({ rn: runes(CDR) }, 0.25), base * 0.84 * 0.75);
  const ks = (o, a) => { const { g, h } = world({ ...o, unlock: unlockKitsune }); if (a) h.bf = { cdr: { t: 60, a } }; h.ks.fox = 100; rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 'crescent' } }); run(g, 1); return h.ks.cd.crescent + DT; };
  near(ks({}), KS_CRESCENT.cd); near(ks({ rn: runes(CDR) }), KS_CRESCENT.cd * 0.84); near(ks({}, 0.25), KS_CRESCENT.cd * 0.75);
});
test('한동안 멈췄다 돌아온 대기(방장 승계 · 거래)는 다시 줄이지 않는다', () => {
  const { g, h } = world({ rn: runes(CDR) });
  h.sk = 10; h.cdSeen = null; run(g, 1); near(h.sk, 10 - DT);
});
test('공격 속도 룬 — 히든 직업 평타 간격도 그만큼 짧다', () => {
  for (const unlock of [null, unlockKitsune, unlockGambler]) {
    const cd = (rn) => { const { g, h } = world({ rn, unlock }); dummy(g, h, 60); h.cd = 0; rpgFire(g, 0, true); rpgStep(g, DT); assert.ok(h.cd > 0); return h.cd; };
    const rn = runes([['aspd', 4]]), { h } = world({ rn, unlock }), up = 1 + runeSum(h).aspd / 100;
    assert.ok(up > 1.15); near(cd(null) / cd(rn), up, unlock ? unlock.name : '검사', 0.03);
  }
});
test('스킬 범위 룬 — 큰 기술이 넓게 맞고 총 능력치에도 보인다', () => {
  const rn = runes([['area', 6]]), { h: q } = world({ rn }); near(runeArea(q), 1.24);
  assert.ok(JSON.stringify(statSheet(q)).includes('24%'));
  // 가장 먼 거리를 1px 씩 늘려 가며 맞는 끝을 찾는다
  const edge = (o, act) => { let far = 0; for (let d = 40; d < 700; d += 6) { const { g, h } = world(o); h.map = SANDBOX.id; const m = dummy(g, h, d), hp = m.hp; act(g, h); run(g, 50); if (m.hp < hp || (h.train && h.train.dmg > 0)) far = d; } return far; };
  const burst = (g, h) => { h.cd = 0; h.inputPt = [h.x, h.y]; rpgInput(g, { cls: 0, kind: 'skill' }); };
  const a = edge({}, burst), b = edge({ rn }, burst);
  assert.ok(a > 0 && b > a * 1.1, `큰 기술 ${a} → ${b}`);
});
test('집중 + 토벌 룬 — 히든 직업 스킬로 처치해도 그 스킬 대기가 0.75초 준다', () => {
  const cd = (ids) => {
    const { g, h } = world({ rn: runes([], ids), unlock: unlockKitsune });
    h.ks.fox = 100; const m = g.mobs.find((q) => q.type === 'wolf' && !q.dead);
    h.map = m.map; h.x = m.x - 60; h.y = m.y; m.hp = 1; g.mobs = [m]; h.inv = 9; run(g, 1); m.x = h.x + 60; m.y = h.y; m.hp = 1;
    rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s: 'crescent' }, pt: [m.x, m.y] });
    let k = 0; while (!m.dead && k < 90) { run(g, 1); k++; }
    assert.ok(m.dead, '처치'); run(g, 2);
    return KS_CRESCENT.cd * runeCdMul(h) - (k + 2) * DT - h.ks.cd.crescent;
  };
  near(cd(['focus', 'guard', 'guard', 'hunt']), 0, '이웃이 아니면 없다', 0.03);
  near(cd(['focus', 'hunt', 'guard', 'guard']), 0.75, '이웃이면 0.75초', 0.03);
});
