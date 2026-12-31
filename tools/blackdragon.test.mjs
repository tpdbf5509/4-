/* 히든 직업 BLACK DRAGON 014 흑룡(12월 30일 전투 기획 v2.0, 격자 연습장) — 8장 첫 타 · 총피해 · 시각 · 역린 · 역린개방 · 재입력 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView, sandboxDummies, sandboxMobs, hiddenOf, rpgSandboxHit, RPG } from '../src/game/rpg.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { BLACKDRAGON, BD_SLOTS, BD_SKILLS, BD_AWAKE, BD_BASIC, bdTier } from '../src/game/blackdragonData.js';
import { unlockBlackdragon, blackdragonOn, blackdragonView, blackdragonTest, blackdragonDown } from '../src/game/blackdragonJob.js';
import { HJ_UNLOCK } from '../src/game/hiddenLock.js';
for (const k in HJ_UNLOCK.blackdragon) HJ_UNLOCK.blackdragon[k] = { lv: 1 };   // 해금은 hidden-lock.test.mjs 가 본다 — 여기서는 모두 열고 기술만

Math.random = () => 0.999;                       // 치명타 · 피해 흔들림 없이 잰다
const world = () => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true;
  rpgSyncSeats(g, [{ id: 'sb', name: '연습', hero: { name: '연습', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '연습', ts: 1, lv: 300, rs: RESET.id, gift: GIFT.id, stats: { str: 300 }, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  const h = g.heroes[0]; h.map = SANDBOX.id; [h.x, h.y] = [1500, 1000]; h.dir = 1;
  unlockBlackdragon(h); rpgTrain(g, 0, { op: 'god' }); rpgInput(g, { cls: 0, kind: 'auto', dir: false });
  rpgStep(g, 1 / 60);
  return g;
};
const HZ = 200, run = (g, sec) => { for (let i = 0; i < Math.round(sec * HZ); i++) rpgStep(g, 1 / HZ); };
const send = (g, dir, pt) => rpgInput(g, { cls: 0, kind: 'hidden', dir, pt });
const cast = (g, s, pt) => send(g, { op: 'use', s }, pt);
const put = (g, ...at) => { const h = g.heroes[0]; sandboxDummies(g, h.map, at.map(([dx, dy]) => [h.x + dx, h.y + dy * RPG.squash])); return g.mobs.filter((m) => m.type === 'dummy' && m.map === h.map); };
const tot = (g) => trainView(g, g.heroes[0]).tot;
const ATK = BD_SLOTS.map((q) => q.s).filter((s) => s !== 'awake');
/* 허수아비 하나에 기술 하나. { hits: [[시각, 피해]], sum, free: 다음 행동이 되는 때 } — go(g, h, m, t) 는 매 틱 */
function shot(s, { at = 90, prep, go } = {}) {
  const g = world(), h = g.heroes[0], [m] = put(g, [at, 0]); prep?.(g, h);
  const hits = []; let was = tot(g), free = 0; cast(g, s, [m.x, m.y]);
  for (let i = 1; i <= HZ * 3; i++) {
    go?.(g, h, m, i / HZ); rpgStep(g, 1 / HZ); const v = tot(g);
    if (v > was + 0.5) { hits.push([i / HZ, v - was]); was = v; } if (!free && !h.hr.act) free = i / HZ;
  }
  assert.equal(h.hr.act, null, s); assert.equal(h.hr.air, 0, s); assert.equal(h.hr.q.length, 0, s);
  return { hits, sum: tot(g), free };
}
const once = (o = {}) => (t0) => { let d = 0; return (g, h, m, t) => { if (!d && t >= t0) { d = 1; cast(g, o.s, o.pt?.(h, m) || [m.x, m.y]); } }; };
const UNIT = shot('draw').sum / 980;             // 기본 발도 첫 타 = 100

test('실제 게임에 열렸다 · 15기술과 역린개방 · 키가 겹치지 않는다', () => {
  assert.equal(BLACKDRAGON.live, true);
  const g = world(), h = g.heroes[0];
  assert.ok(blackdragonOn(h)); assert.equal(hiddenOf(h), 'blackdragon');
  h.map = 'plaza'; assert.ok(blackdragonOn(h));
  assert.equal(BD_SLOTS.length, 16); assert.equal(new Set(BD_SLOTS.map((q) => q.act)).size, 16);
  assert.deepEqual(BD_SLOTS.map((q) => q.s), Object.keys(BD_SKILLS));
});

// 기획서 8장 — [첫 타, 총피해, 첫 적중, 다음 행동, 마지막 적중]. 절룡은 집중, 참천멸룡은 즉발
const TABLE = { draw: [637, 980, 0.08, 0.36, 0.46], cross: [644.8, 1240, 0.1, 0.44, 0.5], fang: [715, 1300, 0.09, 0.46, 0.5], flurry: [735, 2100, 0.07, 0.78, 0.86], spin: [664, 1660, 0.11, 0.62, 0.7],
  scales: [882, 1960, 0.12, 0.68, 0.76], thunder: [810, 1620, 0.07, 0.49, 0.78], coil: [912, 2280, 0.1, 0.82, 0.93], fall: [816, 2040, 0.1, 0.76, 0.84], twin: [1071, 2380, 0.09, 0.72, 0.8],
  nine: [930, 3100, 0.08, 1.07, 1.19], domain: [1020, 3400, 0.12, 1.04, 1.3], heaven: [1963.5, 3570, 0.15, 0.92, 1.12], end: [1920, 6400, 0.11, 1.55, 1.8], sever: [1960, 4900, 0.1, 0.95, 1.08] };
const GO = { heaven: (g, h, m, t) => { if (t < 0.02) send(g, { op: 'up', s: 'heaven' }); }, sever: once({ s: 'sever' })(0.4) };
test('8장 표 — 체력 100% · 한 명 · 키 하나로 첫 타 · 총피해 · 시각이 기획서대로 나온다', () => {
  for (const [s, [a, sum, t0, next, t1]] of Object.entries(TABLE)) {
    const v = shot(s, { go: GO[s] }), name = BD_SKILLS[s].name;
    assert.ok(Math.abs(v.hits[0][1] / UNIT - a) < 3, `${name} 첫 타 ${v.hits[0][1] / UNIT}`); assert.ok(Math.abs(v.sum / UNIT - sum) < 4, `${name} 총 ${v.sum / UNIT}`);
    for (const [q, w, k] of [[v.hits[0][0], t0, '첫 적중'], [v.free, next, '다음 행동'], [v.hits.at(-1)[0], t1, '마지막 적중']]) assert.ok(Math.abs(q - w) < 0.016, `${name} ${k} ${q} ≠ ${w}`);
  }
});

test('다시 누르기 — 절룡 광역 4000 · 참천멸룡 최대 충전 4200 은 모두 0.8초 늦다 · 묵뢰 복귀와 용아 옆 베기는 피해가 같다', () => {
  assert.ok(Math.abs(shot('sever').sum / UNIT - 4000) < 4);
  let up = 0; const v = shot('heaven', { go: (g, h, m, t) => { if (!up && t >= 0.8) { up = 1; send(g, { op: 'up', s: 'heaven' }); } } });
  assert.ok(Math.abs(v.sum / UNIT - 4200) < 6 && Math.abs(v.hits[0][1] / UNIT - 2310) < 4, `${v.sum / UNIT}`); assert.ok(Math.abs(v.hits[0][0] - 0.95) < 0.02 && Math.abs(v.free - 1.72) < 0.02 && Math.abs(v.hits.at(-1)[0] - 1.92) < 0.02, `${v.free}`);
  { const g = world(), h = g.heroes[0], [m] = put(g, [90, 0]); cast(g, 'heaven', [m.x, m.y]); run(g, 10); assert.equal(tot(g), 0, '10초를 쥐고 있어도 저절로 나가지 않는다'); assert.equal(blackdragonView(h).charge, 1);
    send(g, { op: 'up', s: 'heaven' }); run(g, 2.5); assert.ok(Math.abs(tot(g) / UNIT - 4200) < 6, '오래 쥐어도 피해는 최대 충전과 같다'); assert.equal(h.hr.act, null); }
  assert.ok(Math.abs(shot('thunder', { go: once({ s: 'thunder' })(0.2) }).sum / UNIT - 1620) < 3);
  for (const dy of [-80, 80]) assert.ok(Math.abs(shot('fang', { go: once({ s: 'fang', pt: (h, m) => [m.x, m.y + dy] })(0.2) }).sum / UNIT - 1300) < 3);
  const cut = shot('flurry', { go: once({ s: 'flurry' })(0.25) }); assert.ok(cut.hits.at(-1)[0] < 0.4 && cut.free < 0.4, '난무는 바로 끝난다'); assert.ok(cut.sum / UNIT > 1470 && cut.sum / UNIT < 1800);
});

test('역린참 — 0.2초 안에 흘리면 피해를 막고 250 을 더한다 · 늦으면 맞는다', () => {
  const g = world(), h = g.heroes[0]; put(g, [90, 0]); cast(g, 'cross', [h.x + 90, h.y]); run(g, 0.05); const hp = h.hp; rpgSandboxHit(g, 0, 0.08); assert.equal(h.hp, hp); run(g, 1);
  assert.ok(Math.abs(tot(g) / UNIT - 1490) < 4, `${tot(g) / UNIT}`);
  const w = world(), k = w.heroes[0]; put(w, [90, 0]); cast(w, 'cross', [k.x + 90, k.y]); run(w, 0.25); const was = k.hp; rpgSandboxHit(w, 0, 0.08); assert.ok(k.hp < was);
});

test('역린 — 100 · 70 · 40 · 20% 구간 하나만, 다단 공격은 처음 발도한 때의 구간을 지킨다', () => {
  assert.deepEqual([1, 0.71, 0.7, 0.41, 0.4, 0.21, 0.2, 0.05].map(bdTier), [0, 0, 1, 1, 2, 2, 3, 3]);
  for (const [n, k] of [[1, 1.1], [2, 1.2], [3, 1.3]]) assert.ok(Math.abs(shot('nine', { prep: (g, h) => { for (let i = 0; i < n; i++) blackdragonTest(h); rpgStep(g, 1 / HZ); } }).sum / UNIT / 3100 - k) < 0.005, `${n}`);
  const mid = shot('nine', { prep: (g, h) => { for (let i = 0; i < 3; i++) blackdragonTest(h); }, go: (g, h, m, t) => { if (t > 0.3) h.hr.fix = 1; } }); assert.ok(Math.abs(mid.sum / UNIT / 3100 - 1.3) < 0.005);
});

test('역린개방 — 40% 에서 저장되고 회복해도 남는다 · 15초 · 기술마다 추가 공격 15% 한 번 · 끝난 뒤 75초', () => {
  const g = world(), h = g.heroes[0]; put(g, [90, 0]);
  cast(g, 'awake'); run(g, 0.05); assert.equal(h.hr.awake, 0, '기회가 없으면 열리지 않는다');
  blackdragonTest(h); blackdragonTest(h); run(g, 0.05); assert.ok(blackdragonView(h).open); h.hr.fix = 1; run(g, 0.1); assert.ok(blackdragonView(h).open && h.hp === h.max);
  cast(g, 'awake'); run(g, 0.5); assert.ok(h.hr.awake > 14.4); assert.equal(h.hr.act, null);
  for (const s of ATK) {
    h.hr.awake = 15; const a = tot(g); const m = g.mobs.find((q) => q.type === 'dummy'); h.x = m.x - 90; h.y = m.y; h.hr.cd[s] = 0;
    cast(g, s, [m.x, m.y]); if (s === 'heaven') run(g, 0.83), send(g, { op: 'up', s }); if (s === 'sever') run(g, 0.3), cast(g, s, [m.x, m.y]); run(g, 2.6);
    assert.ok(Math.abs((tot(g) - a) / UNIT / (BD_SKILLS[s].total * (1 + BD_AWAKE.extra)) - 1) < 0.004, `${BD_SKILLS[s].name} ${(tot(g) - a) / UNIT}`);
  }
  h.hr.awake = 0.1; run(g, 0.2); assert.ok(h.hr.cd.awake > 74.8); blackdragonTest(h); blackdragonTest(h); run(g, 0.2); assert.ok(!h.hr.open, '대기 중에는 다시 저장되지 않는다');
  h.hr.cd.awake = 0; run(g, 0.05); assert.ok(h.hr.open); blackdragonDown(h); assert.ok(!h.hr.open && !h.hr.awake);
});

test('첫 칼을 피한 적에게 후속타가 따라가지 않는다 · 미리 누른 기술은 끝나자마자 나간다', () => {
  for (const s of ATK) { const v = shot(s, { go: (g, h, m, t) => { if (t < 0.06) { m.x += 900; if (s === 'heaven') send(g, { op: 'up', s }); } } }); assert.equal(v.sum, 0, BD_SKILLS[s].name); }
  const g = world(), h = g.heroes[0]; put(g, [90, 0]); cast(g, 'draw', [h.x + 90, h.y]); run(g, 0.26); cast(g, 'cross', [h.x - 60, h.y]); run(g, 0.12); assert.equal(h.hr.act?.k, 'cross');
  const w = world(), k = w.heroes[0]; put(w, [90, 0]); cast(w, 'flurry', [k.x + 90, k.y]); run(w, 0.1); cast(w, 'draw'); run(w, 0.75); assert.equal(k.hr.act, null, '너무 일찍 누른 것은 버린다');
});

test('평타 — 100 · 100 · 140, 역린 구간만큼 빨라진다', () => {
  const g = world(), h = g.heroes[0], hp = []; put(g, [80, 0]); rpgInput(g, { cls: 0, kind: 'fire', dir: true });
  let was = 0; for (let i = 0; i < 4 * HZ && hp.length < 4; i++) { rpgStep(g, 1 / HZ); if (tot(g) > was) hp.push(tot(g) - was); was = tot(g); }
  assert.ok(Math.abs(hp[0] / UNIT - 100) < 1); assert.ok(Math.abs(hp[2] / hp[0] - 1.4) < 0.02); assert.ok(BD_BASIC.hits.length === 3 && h.hr.step >= 0);
});

test('움직이는 몹 · 허공에 모든 기술을 써도 멈추지 않고 판 안에 남는다', () => {
  for (const mobs of [0, 1]) for (const s of ATK) {
    const g = world(), h = g.heroes[0]; if (mobs) sandboxMobs(g, h.map, [[h.x + 80, h.y, 'wolf'], [h.x + 160, h.y + 40, 'boar'], [h.x + 300, h.y, 'goblin']]);
    [h.x, h.y] = [120, 150]; h.hr.awake = 15; cast(g, s, [h.x - 90, h.y - 60]);
    for (let i = 0; i < 500; i++) { rpgStep(g, 1 / 60); if (i % 30 === 15) cast(g, s, [h.x + 200, h.y + 60]); if (i % 40 === 30) send(g, { op: 'up', s }); }
    for (const o of [h, ...g.mobs.filter((m) => m.map === h.map)]) assert.ok(Number.isFinite(o.x) && Number.isFinite(o.y) && o.x > 0 && o.y > 0, s);
  }
});

test('방향 — 기술 도중 몸과 검은 표적을 보고, 걷기 키가 몸을 돌리지 못한다', () => {
  for (const sx of [1, -1]) for (const s of ['draw', 'thunder', 'coil', 'nine', 'flurry']) {
    const g = world(), h = g.heroes[0], [m] = put(g, [sx * 90, 0]); cast(g, s, [m.x, m.y]); let n = 0;
    assert.equal(h.dir, s === 'thunder' ? -sx : sx, s); h.hold = [sx > 0 ? 'left' : 'right'];
    while (h.hr.act && n++ < HZ * 2) {
      rpgStep(g, 1 / HZ); const [lx] = h.hr.look; if (Math.abs(lx) > 0.1) assert.equal(h.dir, Math.sign(lx), `${s} 몸과 검`);
      if (s === 'draw') assert.equal(h.dir, sx, s);
      if (s === 'coil' && h.hr.move?.orb && Math.abs(m.x - h.x) > 20) assert.equal(h.dir, Math.sign(m.x - h.x), s);
    }
  }
});

test('묵뢰일섬 — 누른 순간 적의 등 뒤에 서고 그 적은 꼭 맞는다 · 앞에 적이 없으면 가까운 적 · 등 뒤가 막히면 앞', () => {
  for (const [dx, dy] of [[90, 0], [-240, 0], [0, 200], [0, -200], [150, -150], [20, 0]]) for (const aimed of [1, 0]) {
    const g = world(), h = g.heroes[0], [m] = put(g, [dx, dy]), [x, y] = [h.x, h.y]; cast(g, 'thunder', aimed ? [m.x, m.y] : [x - dx, y - dy]);
    assert.ok((h.x - m.x) * (m.x - x) + (h.y - m.y) * (m.y - y) > 0, `등 뒤 ${dx} ${dy}`); assert.ok(Math.hypot(h.x - m.x, (h.y - m.y) / RPG.squash) < 90);
    m.x += 60; m.y += 60; run(g, 1.2); assert.ok(Math.abs(tot(g) / UNIT - 1620) < 4, `${dx} ${dy} ${tot(g) / UNIT}`);
  }
  const g = world(), h = g.heroes[0]; h.x = 2 * 60; const [m] = put(g, [-80, 0]); cast(g, 'thunder', [m.x, m.y]); run(g, 1.2); assert.ok(h.x > 0 && Math.abs(tot(g) / UNIT - 1620) < 4);
});

test('모든 기술 도중에 걷는다 — 걸어도 첫 적은 맞고, 끝나면 멈춘 것 없이 돌아온다', () => {
  for (const s of ATK) for (const dir of ['left', 'up']) {
    const at = (keys) => { const g = world(), h = g.heroes[0], [m] = put(g, [90, 0]); cast(g, s, [m.x, m.y]); run(g, 0.12); h.hold = keys; const x = h.x, y = h.y; if (s === 'heaven') { run(g, 0.4); send(g, { op: 'up', s }); } run(g, 0.3); const d = [h.x - x, h.y - y]; h.hold = []; run(g, 2.5); assert.equal(h.hr.act, null, s); assert.equal(h.hr.air, 0, s); return [d, tot(g)]; };
    const [d, dmg] = at([dir]); assert.ok(d[dir === 'up' ? 1 : 0] < -25, `${s} ${dir} ${d}`); assert.ok(dmg / UNIT > BD_SKILLS[s].total * 0.5, `${s} ${dir} ${dmg / UNIT}`);
  }
});

test('흑룡도 — 검기가 나가는 순간 휘두르고, 벤 뒤에도 뽑아 들고 있다가 넣는다', () => {
  const g = world(), h = g.heroes[0], [m] = put(g, [90, 0]); cast(g, 'cross', [m.x, m.y]); let n = 0;
  assert.ok(h.hr.cut.t < 0, '베기 전에는 당기고 있다');
  while (!g.fx.some((f) => f.kind === 'sk_hr_slash') && n++ < HZ) rpgStep(g, 1 / HZ);
  assert.ok(h.hr.cut.t >= 0 && h.hr.cut.t < 0.05 && h.hr.cut.sd === 1, `첫 검기와 같은 때 ${h.hr.cut.t}`);
  while (h.hr.act) rpgStep(g, 1 / HZ);
  for (let i = 0; i < HZ; i++) rpgStep(g, 1 / HZ);
  assert.ok(h.hr.out > 0, '1초 뒤에도 들고 있다');
  for (let i = 0; i < HZ * 1.5; i++) rpgStep(g, 1 / HZ);
  assert.equal(h.hr.out, 0);
});
