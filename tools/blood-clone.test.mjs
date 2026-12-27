/* 혈형 군단 분신 체력(12월 28일 사용자) — 분신 하나가 사람에게 5번 맞으면 사라진다. 결투 · 사냥터 PvP 로 실제 함수를 돌린다.
   node --test tools/blood-clone.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply, rpgDuel, rpgFire, ACTIVE_SKILLS, DUEL } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { SPECIALS } from '../src/game/shopData.js';
import { ADV_IDS } from '../src/game/advData.js';
import { BLOOD_LEGION as LG } from '../src/game/bloodJobData.js';
import { unlockBlood, stableCap } from '../src/game/bloodJob.js';
import { legionOf, foeAt } from '../src/game/combatRules.js';
import { unlockEngineer } from '../src/game/engineerJob.js';
import { unlockGambler } from '../src/game/gamblerJob.js';
import { unlockNecro } from '../src/game/necroJob.js';
import { unlockIllusion } from '../src/game/illusionJob.js';
import { unlockWyvern } from '../src/game/wyvernJob.js';
import { unlockLeviathan } from '../src/game/leviathanJob.js';
import { unlockKitsune } from '../src/game/kitsuneJob.js';
import { unlockWeaponmaster } from '../src/game/weaponmasterJob.js';
import { unlockDancer } from '../src/game/dancerJob.js';
import { sxAwaken } from '../src/game/sxJob.js';
import { EN_SKILLS } from '../src/game/engineerData.js';
import { GM_SKILLS } from '../src/game/gamblerData.js';
import { NC_SKILLS } from '../src/game/necroData.js';
import { IL_SKILLS } from '../src/game/illusionData.js';
import { WY_SKILLS } from '../src/game/wyvernData.js';
import { LV_SKILLS } from '../src/game/leviathanData.js';
import { KS_SKILLS } from '../src/game/kitsuneData.js';
import { FL_SKILLS, FR_SKILLS, FLAME_ID, FROST_ID } from '../src/game/dancerData.js';
Math.random = () => 0.999;   // 치명타 · 회피 없음
const run = (g, t, each) => { for (let n = 0; n < Math.round(t / .01); n++) { rpgStep(g, .01); each?.(); } };
// 0번 = 때리는 사람, 1번 = 분신 주인(BLOOD-001). field 면 결투장 대신 사냥터에서 PvP 를 켠다
function world({ job = 'warrior', field, weapon, prep } = {}) {
  const g = makeWorld(); g.out = [];
  const seats = [0, 1].map(i => ({ id: `d${i}`, name: `시험${i}`, hero: { name: `시험${i}`, job: i ? 'warrior' : job, elem: 'frost', gender: 'm' } }));
  rpgSyncSeats(g, seats);
  const sp = SPECIALS.find(q => q.id === weapon);
  seats.forEach((s, i) => rpgJoin(g, i, { name: s.name, rs: RESET.id, gift: GIFT.id, lv: 1400, ts: 0, stats: { str: 100, int: 100, hp: 200 },
    bag: { oc: 1, w: !i && sp ? [{ u: 1, t: sp.t, r: 3, g: sp.g, p: 1, sp: sp.id }] : [], n: 2, ...(!i && sp ? { e: 1 } : {}), s: Object.fromEntries(ACTIVE_SKILLS.map(q => [q.id, 1])) } }, s.id));
  g.mobs = [];
  const [h, o] = g.heroes;
  [h, o].forEach(q => { q.auto = 0; q.inv = 0; q.fire = 0; });
  unlockBlood(o); o.bag.bd.lv = 170; o.bag.bd.tr[2][0] = 45; o.bag.bd.b = stableCap(170);
  prep?.(h);
  if (field) [h, o].forEach(q => { q.map = 'field'; q.pvpOn = 1; });
  else { assert(rpgDuel(g, 0, { op: 'ask', to: 1, size: 1 })); assert(rpgDuel(g, 1, { op: 'accept' })); run(g, DUEL.ready + .02); }
  [h, o].forEach((q, i) => { if (!field) q.map = 'arena'; q.x = 1000 + i * 300; q.y = 900; q.inv = 0; q.calm = 0; q.look = [1, 0]; q.dir = 1; });
  const keep = () => { g.mobs = []; h.hp = h.max; o.hp = o.max; h.down = 0; o.down = 0; };
  rpgInput(g, { cls: 1, kind: 'blood', dir: { op: 'press', s: 'legion' } });
  assert.equal(legionOf(o).length, LG.n, '분신 셋');
  return { g, h, o, keep };
}
const swing = (g, h) => { h.cd = 0; rpgFire(g, 0, true); rpgStep(g, .01); rpgFire(g, 0, false); };

for (const field of [0, 1]) test(`${field ? '사냥터 PvP' : '결투'} — 분신마다 5번 맞으면 사라지고, 셋이 다 사라지면 스킬이 끝난다`, () => {
  const { g, h, o, keep } = world({ field });
  run(g, .5, keep);
  const all = [...legionOf(o)];
  assert(all.every(c => c.hp === LG.hp && c.hp === 5));
  for (let i = 1; i <= 4; i++) { swing(g, h); keep(); assert.deepEqual(all.map(c => c.hp), [5 - i, 5 - i, 5 - i], `${i}번째 — 공격력과 상관없이 1씩`); }
  assert.equal(legionOf(o).length, 3);
  g.out = []; swing(g, h);
  assert.equal(o.bd.lg, null, '다섯 번째에 모두 사라진다');
  assert.equal(foeAt(g, all[0].pi), undefined);
  const hp = h.hp; run(g, LG.dur); assert(h.hp >= hp, '끝 합동 공격도 없다');
});

test('분신을 못 치는 사람 — PvP 를 끈 사람 · 같은 파티', () => {
  for (const off of [h => { h.pvpOn = 0; }, (h, o) => { h.pty = o.pty = 7; }]) {
    const { g, h, o, keep } = world({ field: 1 }); run(g, .5, keep); off(h, o);
    for (let i = 0; i < 6; i++) { swing(g, h); keep(); }
    assert.deepEqual(legionOf(o).map(c => c.hp), [5, 5, 5]);
  }
});

test('끝 합동 공격 — 쓰러진 분신 몫은 빠진다', () => {
  const end = (left) => {
    const { g, h, o, keep } = world({ field: 1 }); run(g, .5, keep);
    o.bd.lg.c.splice(left); o.bd.lg.c.forEach(c => { c.n = LG.hits; });
    o.bd.lg.t = LG.dur - .005; h.hp = h.max; rpgStep(g, .01); return h.max - h.hp;
  };
  const a = end(3), b = end(1);
  assert(a > 0 && b > 0 && b < a, `${a} > ${b}`);
});

test('손님 화면 — 살아 있는 분신의 자리와 남은 체력이 간다', () => {
  const { g, h, o, keep } = world({ field: 1 }); run(g, .5, keep); swing(g, h);
  const c = makeWorld(); rpgSyncSeats(c, [0, 1].map(i => ({ id: `d${i}`, name: `시험${i}`, hero: { name: `시험${i}`, job: 'warrior', elem: 'frost', gender: 'm' } })));
  rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  const got = legionOf(c.heroes[1]), src = legionOf(o);
  assert.deepEqual(got.map(q => [q.pi, q.hp, q.x, q.y]), src.map(q => [q.pi, 4, Math.round(q.x), Math.round(q.y)]));
});

/* 모든 직업의 공격이 분신에 닿고 오류가 없다 — 맞을 때마다 체력을 채워 몇 번 맞았는지만 센다 */
const hidden = (unlock, skills, extra) => ({ job: 'warrior', prep: unlock, acts: Object.keys(skills).map(s => ({ op: 'use', s })), kind: 'hidden', ...extra });
const max = { lv: 200, tr: [[50, 0], [50, 0], [50, 0]] };
const CASES = {
  엔지니어: hidden(h => unlockEngineer(h, max), EN_SKILLS), 도박꾼: hidden(h => unlockGambler(h, max), GM_SKILLS), 네크로맨서: hidden(h => unlockNecro(h, max), NC_SKILLS),
  마술사: hidden(h => unlockIllusion(h, max), IL_SKILLS), 와이번: hidden(h => unlockWyvern(h, max), WY_SKILLS), 레비아탄: hidden(h => unlockLeviathan(h, max), LV_SKILLS),
  키츠네: hidden(h => unlockKitsune(h, max), KS_SKILLS), 화염무희: hidden(h => unlockDancer(h, FLAME_ID), FL_SKILLS), 설화무희: hidden(h => unlockDancer(h, FROST_ID), FR_SKILLS),
  웨폰마스터: hidden(h => unlockWeaponmaster(h, {}), {}, { acts: [0, 1, 2].flatMap(s => [{ op: 'use', s }, { op: 'hand', s }]) }),
  섬멸자: hidden(h => { h.advClass = 'gunner'; sxAwaken(h); }, {}, { job: 'archer', acts: [0, 1, 2, 3, 4, 5].map(s => ({ op: 'use', s })) }),
  ...Object.fromEntries(['warrior', 'mage', 'archer'].map(job => [job, { job, kind: 'use', acts: ACTIVE_SKILLS.map(q => q.id), big: 1 }])),
  ...Object.fromEntries(ADV_IDS.map(id => [id, { job: ['gladiator', 'knight', 'assassin'].includes(id) ? 'warrior' : ['marksman', 'gunner', 'elf'].includes(id) ? 'archer' : 'mage', prep: h => { h.advClass = id; }, kind: 'adv', acts: [{ op: 'use' }, { op: 'ult' }] }])),
  ...Object.fromEntries(SPECIALS.map(w => [w.id, { job: w.t === 'staff' || w.t === 'grim' ? 'mage' : w.t === 'bow' || w.t === 'gun' ? 'archer' : 'warrior', weapon: w.id, kind: 'wskill', acts: [undefined] }])),
};
for (const [name, c] of Object.entries(CASES)) test(`공격이 분신에 닿는다 — ${name}`, () => {
  const { g, h, o, keep } = world(c);
  let hits = 0;
  const each = () => { keep(); const L = o.bd.lg; if (!L) return; L.t = Math.min(L.t, 5); L.c.forEach(q => { hits += LG.hp - q.hp; q.hp = LG.hp; }); };
  run(g, .5, each);
  const log = {};
  for (const dir of [null, ...c.acts, ...(c.big ? ['big'] : [])]) {
    if (!o.bd.lg) { o.bd.cd.legion = 0; o.bag.bd.b = stableCap(170); o.bd.rg = null; rpgInput(g, { cls: 1, kind: 'blood', dir: { op: 'press', s: 'legion' } }); run(g, .5, each); }
    const t = legionOf(o)[0], n = hits;
    h.x = 1000; h.y = 900; h.sk = 0; h.cc = null; if (h.scd) h.scd = {}; if (h.ws) h.ws.wcd = 0; if (h.as) { h.as.cd = 0; h.as.ucd = 0; }
    if (dir === null) { for (let i = 0; i < 20; i++) { h.cd = 0; rpgFire(g, 0, true); run(g, .05, each); } rpgFire(g, 0, false); }
    else if (dir === 'big') rpgInput(g, { cls: 0, kind: 'skill' });
    else rpgInput(g, { cls: 0, kind: c.kind, dir, aim: [1, 0], pt: t && [t.x, t.y] });
    run(g, 3, each);
    log[dir === null ? '평타' : JSON.stringify(dir) || '무기'] = hits - n;
  }
  if (process.env.LOG) console.log(name, JSON.stringify(log));
  assert(hits > 0, `한 번도 맞지 않았다 ${JSON.stringify(log)}`);
});
