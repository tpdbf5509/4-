/* Engineer 003 패러독스 쌍포(11월 29일 사용자 기획안) — 좌표 각인 · 역행 포격 판정을 실제 게임 함수로 본다.
   node --test tools/engineer-twin.test.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { SANDBOX } from '../src/game/sandboxData.js';
import { ENGINEER as EN, EN_PULSE as PU, EN_MARK as MK, EN_BLAST as BL, EN_TWIN, EN_SWARM as SW, EN_HYPER as HY, EN_HYPER_FOLD_HITS as FH } from '../src/game/engineerData.js';
import { unlockEngineer, engineerView, cleanEnJob, enSlotSkill, enPowerMax, engineerRooted } from '../src/game/engineerJob.js';
import { ENGINEER_TWIN, EN_TWIN_ICON, ENGINEER_PFX2, ENGINEER_HYPER, EN_HYPER_ICON } from '../src/game/engineerPxData.js';
import { rpgWalk } from '../src/game/rpg.js';
import { readFileSync, existsSync } from 'node:fs';
Math.random = () => 0.999;   // 치명타 · 회피 없음
const proto = (() => { const g = makeWorld(); return structuredClone(g.mobs.find(m => m.type === 'rabbit' && !m.boss)); })();
const HP = 1e9;
const near = (a, b, eps = 0.02, msg = '') => assert.ok(Math.abs(a / b - 1) < eps, `${msg} ${a} / ${b} = ${a / b}`);
function setup(lv = 200, tr = [0, 0, 0], fm = 1) {
  const g = makeWorld(); g.out = []; g.test = 1; g.high = true; g.wb.lastHour = Infinity;
  rpgSyncSeats(g, [{ id: 'e0', name: '기계', hero: { name: '기계', job: 'archer', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '기계', rs: RESET.id, gift: GIFT.id, lv: 250, ts: 0, coins: 1000, stats: { str: 100, int: 40, hp: 100 }, bag: { oc: 1, n: 2, w: [], e: 0 } }, 'e0');
  const h = g.heroes[0];
  h.map = SANDBOX.id; h.x = 900; h.y = 900; h.auto = 0; h.look = [1, 0]; h.dir = 1;
  unlockEngineer(h, { lv, tr: tr.map(l => [l, 0]), fm });
  step(g, .01); h.cd = 0;
  return { g, h };
}
const step = (g, dt) => { rpgStep(g, dt); g.mobs = g.mobs.filter(m => m.type !== 'dummy'); };
const run = (g, t) => { for (let n = 0; n < Math.round(t / .01); n++) step(g, .01); };
function mob(g, x, y, extra = {}) { const m = { ...structuredClone(proto), id: g.nextId++, map: SANDBOX.id, x, y, hp: HP, max: HP, stun: 999, dead: false, ...extra }; g.mobs.push(m); return m; }
const use = (g, s, pt) => rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'use', s }, ...(pt ? { aim: [1, 0], pt } : {}) });
const full = (h) => { h.en.power = enPowerMax(h.bag.hj.jobs.engineer); };
const lost = (m) => HP - m.hp;
function unit() { const { g, h } = setup(); const m = mob(g, h.x + 200, h.y); rpgInput(g, { cls: 0, kind: 'fire', dir: true }); step(g, .01); rpgInput(g, { cls: 0, kind: 'fire', dir: false }); run(g, .4); return lost(m) / PU.mul; }
const U = unit();

test('구성 전환 — 3 · 4번 칸이 바뀌고 저장된다 · 레벨 30 아래는 못 켠다 · 쌍포 기술은 칸을 거쳐서만', () => {
  assert.equal(enSlotSkill({ fm: 1 }, 'magnet'), 'mark');
  assert.equal(enSlotSkill({ fm: 1 }, 'rail'), 'blast');
  assert.equal(enSlotSkill({ fm: 0 }, 'magnet'), 'magnet');
  assert.equal(cleanEnJob({ lv: 20, fm: 1 }).fm, 0, '레벨 30 아래는 기본 구성');
  const { g, h } = setup(200, [0, 0, 0], 0);
  use(g, 'form'); step(g, .01);
  assert.equal(h.bag.hj.jobs.engineer.fm, 1);
  h.en.cd.magnet = 7; use(g, 'form'); step(g, .01); use(g, 'form'); step(g, .01);
  assert.equal(h.bag.hj.jobs.engineer.fm, 1);
  assert.ok(h.en.cd.mark > 6.9, '빠진 칸의 남은 대기를 이어받는다');
  const low = setup(25, [0, 0, 0], 0); use(low.g, 'form'); step(low.g, .01);
  assert.equal(low.h.bag.hj.jobs.engineer.fm, 0);
  const d = setup(); const m = mob(d.g, d.h.x + 200, d.h.y);
  use(d.g, 'mark'); use(d.g, 'blast'); run(d.g, 1);
  assert.equal(lost(m), 0, '"mark" · "blast" 를 바로 보내면 받지 않는다');
});

test('좌표 각인 — 0.18초 뒤 ×5 · 맞은 차례로 3마리 · 좌표는 제자리 · 전력 16 · 대기 10초', () => {
  const { g, h } = setup();
  const ms = [150, 250, 350, 450].map(x => mob(g, h.x + x, h.y));
  use(g, 'magnet', [h.x + 600, h.y]);
  step(g, .01);
  assert.ok(h.en.cd.mark > MK.cd - .05, '대기는 누르는 순간부터');
  near(enPowerMax(h.bag.hj.jobs.engineer) - h.en.power + EN.regen * .01, MK.cost, .05, '전력');
  run(g, .1); assert.equal(lost(ms[0]), 0, '준비 0.18초 전');
  run(g, .15);
  for (const m of ms.slice(0, 3)) near(lost(m), U * MK.mul, .02, '×5');
  assert.equal(lost(ms[3]), 0, '넷째는 안 맞는다');
  assert.deepEqual(h.en.marks.map(m => m.n), [1, 2, 3]);
  ms[0].x += 200; run(g, .1);
  assert.equal(h.en.marks[0].x, Math.round(h.x + 150), '적이 움직여도 표식은 제자리');
  run(g, MK.life); assert.equal(h.en.marks.length, 0, '5초 뒤 사라진다');
});

test('역행 포격 — 제자리 ×27 · 고리 안 다른 적 ×22 · 움직인 적 전류 ×22 · 기록 없으면 직선 ×18 · 대상마다 한 번', () => {
  // 제자리
  let { g, h } = setup();
  const a = mob(g, h.x + 300, h.y), b = mob(g, h.x + 300, h.y + 40);
  use(g, 'magnet', [h.x + 600, h.y]); run(g, .3);
  const a0 = lost(a), b0 = lost(b); full(h);
  use(g, 'rail'); run(g, .2); assert.equal(lost(a), a0, '0.30초 예고 전');
  run(g, .2);
  near(lost(a) - a0, U * BL.still, .02, '기록된 적 ×27');
  near(lost(b) - b0, U * BL.ring, .02, '고리 안 다른 적 ×22');
  assert.equal(h.en.marks.length, 0, '기폭한 기록은 사라진다');
  // 움직였다 — 기록 지점에서 적 쪽으로 전류, 사이의 적도 맞는다
  ({ g, h } = setup());
  const m = mob(g, h.x + 200, h.y);
  use(g, 'magnet', [h.x + 600, h.y]); run(g, .3);
  m.x += 300; const mid = mob(g, h.x + 350, h.y), off = mob(g, h.x + 350, h.y + 200);
  const m0 = lost(m); full(h);
  use(g, 'rail'); run(g, .4);
  near(lost(m) - m0, U * BL.arc, .02, '움직인 적 ×22');
  near(lost(mid), U * BL.arc, .02, '경로 사이의 적 ×22');
  assert.equal(lost(off), 0, '경로 밖은 안 맞는다');
  // 기록 없음 — 직선
  ({ g, h } = setup());
  const s = mob(g, h.x + 700, h.y);
  use(g, 'rail', [h.x + 900, h.y]); run(g, .4);
  near(lost(s), U * BL.line, .02, '직선 ×18');
  // 오버클럭 +40%
  ({ g, h } = setup());
  const o = mob(g, h.x + 400, h.y);
  h.en.oc = 5; use(g, 'rail', [h.x + 900, h.y]); run(g, .35);
  near(lost(o), U * BL.line * (1 + BL.ocDmg), .03, '오버클럭');
});

test('예고 동안 경로를 벗어나면 피한다 · 맵을 옮기면 표식이 사라진다', () => {
  const { g, h } = setup();
  const m = mob(g, h.x + 300, h.y);
  use(g, 'magnet', [h.x + 600, h.y]); run(g, .3);
  const m0 = lost(m); full(h);
  use(g, 'rail'); step(g, .01); m.x += 300; run(g, .4);
  assert.equal(lost(m), m0, '고리를 벗어나 피했다');
  use(g, 'magnet', [h.x + 900, h.y]); run(g, 11);
  full(h); h.en.cd.mark = 0; use(g, 'magnet', [h.x + 900, h.y]); run(g, .3);
  assert.ok(h.en.marks.length > 0);
  h.map = 'plaza'; step(g, .01);
  assert.equal(h.en.marks.length, 0);
});

test('스냅샷 — 손님 화면에 구성 · 표식 · 포 자세가 이어진다', () => {
  const { g, h } = setup();
  mob(g, h.x + 200, h.y);
  use(g, 'magnet', [h.x + 600, h.y]); run(g, .3);
  const snap = rpgPack(g);
  const c = makeWorld(); rpgSyncSeats(c, [{ id: 'e0', name: '기계', hero: { name: '기계', job: 'archer', gender: 'm' } }]);
  rpgApply(c, snap);
  const v = engineerView(c.heroes[0]);
  assert.equal(v.form, 1);
  assert.equal(v.marks.length, 1);
  assert.equal(v.marks[0].n, 1);
  assert.ok(v.tw[0] < 1, '파란 포를 방금 쐈다');
});

test('도트 시트 — twin.py 가 낸 규격과 같다', () => {
  const man = JSON.parse(readFileSync(new URL('../design/effects/engineer/twin-manifest.json', import.meta.url)));
  assert.deepEqual(ENGINEER_TWIN, man);
  for (const k of Object.keys(ENGINEER_TWIN)) assert.ok(existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/engineer/px/${k}.webp`, import.meta.url)), k);
  assert.equal(Object.keys(EN_TWIN_ICON).length, ENGINEER_TWIN.en_tw_icons.n);
  assert.deepEqual(Object.keys(EN_TWIN.swap), ['magnet', 'rail', 'drone', 'mech']);
  // 12월 4일 — pixelfx 시트(pack_twin2.py) · 장치 몸(hyper.py)
  const m2 = JSON.parse(readFileSync(new URL('../design/effects/pixelfx/engineer/manifest-twin2.json', import.meta.url)));
  assert.deepEqual(ENGINEER_PFX2, m2);
  assert.deepEqual(ENGINEER_HYPER, JSON.parse(readFileSync(new URL('../design/effects/engineer/hyper-manifest.json', import.meta.url))));
  for (const k of [...Object.keys(ENGINEER_PFX2), ...Object.keys(ENGINEER_HYPER)]) assert.ok(existsSync(new URL(`../public/assets/game/rpg/effects/hidden-jobs/engineer/px/${k}.webp`, import.meta.url)), k);
  assert.equal(Object.keys(EN_HYPER_ICON).length, ENGINEER_HYPER.en_hy_icons.n);
});

test('오버클럭 중 쌍포 — 평타 한 번에 두 포가 함께 쏘고 전력은 한 번만 찬다', () => {
  const { g, h } = setup();
  const m = mob(g, h.x + 200, h.y);
  h.en.oc = 5; h.en.power = 10;
  rpgInput(g, { cls: 0, kind: 'fire', dir: true }); step(g, .01); rpgInput(g, { cls: 0, kind: 'fire', dir: false });
  const fx = g.out.filter(o => o.kind === 'sk_en_pulse');
  assert.deepEqual(fx.map(f => f.tw).sort(), [0, 1], '두 포의 총구에서');
  run(g, .4);
  near(lost(m), 2 * U * PU.mul * EN_TWIN.ocMul, .03, '두 발 모두 맞는다');
  assert.ok(h.en.power < 10 + PU.gain * 1.5, `전력은 첫 발만(자연 충전 조금 더함) ${h.en.power}`);
  const v = engineerView(h); assert.ok(v.oc > 0, '화면 값에 오버클럭이 실린다');
});

test('최대 전력 — 직업 레벨 10마다 +20, 200레벨 500 · 시작은 그 레벨의 최대', () => {
  assert.equal(enPowerMax({ lv: 1 }), 100);
  assert.equal(enPowerMax({ lv: 9 }), 100);
  assert.equal(enPowerMax({ lv: 10 }), 120);
  assert.equal(enPowerMax({ lv: 100 }), 300);
  assert.equal(enPowerMax({ lv: 200 }), 500);
  const { h } = setup(150);
  assert.equal(engineerView(h).max, 400);
  assert.ok(h.en.power > 399, '켤 때 가득');
});

test('미사일 스웜 — 12발 × 4 · 여러 마리는 나눠서 · 보스뿐이면 모두 보스 · 전력 20 · 대기 12초 · 적이 없으면 쓰지 않는다', () => {
  let { g, h } = setup();
  const p0 = h.en.power;
  use(g, 'drone'); step(g, .01);
  assert.equal(h.en.cd.swarm, 0, '둘레에 적이 없으면 쓰지 않는다');
  assert.ok(h.en.power > p0 - 1);
  const ms = [200, 300, 400].map(x => mob(g, h.x + x, h.y + 60));
  use(g, 'drone'); step(g, .01);
  assert.ok(h.en.cd.swarm > SW.cd - .05);
  near(p0 - h.en.power + EN.regen * .02, SW.cost, .05, '전력');
  run(g, 3);
  const total = ms.reduce((n, m) => n + lost(m), 0);
  near(total, U * SW.mul * SW.n, .02, '합계 ×48');
  for (const m of ms) near(lost(m), U * SW.mul * 4, .02, '세 마리에 넷씩');
  ({ g, h } = setup());
  const boss = mob(g, h.x + 400, h.y, { boss: true });
  use(g, 'drone'); run(g, 3);
  near(lost(boss), U * SW.mul * SW.n, .02, '보스뿐이면 12발 모두');
});

test('미사일 스웜 — 노리던 적이 쓰러지면 둘레의 다른 적을 찾는다', () => {
  const { g, h } = setup();
  const a = mob(g, h.x + 250, h.y), b = mob(g, h.x + 450, h.y + 80);
  use(g, 'drone'); step(g, .05);
  a.dead = true; a.hp = 0;
  run(g, 3);
  near(lost(b), U * SW.mul * SW.n, .02, '남은 적이 모두 받는다');
});

test('하이퍼 레일 캐논 — 0.8초 충전 · 0.1초마다 ×1.5 · 50번 · 관통 · 제자리 · 몹 경직 · 보스는 경직 없음', () => {
  const { g, h } = setup();
  const a = mob(g, h.x + 300, h.y, { stun: 0 }), b = mob(g, h.x + 600, h.y, { stun: 0 }), boss = mob(g, h.x + 450, h.y, { boss: true, stun: 0 }), far = mob(g, h.x + 900, h.y);
  use(g, 'mech', [h.x + 700, h.y]); step(g, .01);
  assert.ok(h.en.cd.hyper > HY.cd - .05);
  assert.ok(engineerRooted(h), '제자리');
  const x0 = h.x; h.hold = ['right']; rpgWalk(h, .5); assert.equal(h.x, x0, '걷지 못한다'); h.hold = [];
  run(g, .7); assert.equal(lost(a), 0, '충전 0.8초 전');
  run(g, .15);
  assert.ok(a.stun > 0, '일반 몹 경직');
  assert.equal(boss.stun, 0, '보스는 경직 없음');
  run(g, 5.5);
  assert.equal(FH, 3);
  near(lost(a), U * HY.mul * (HY.hits + FH), .02, '×75 + 사라지는 동안 3번');
  near(lost(b), U * HY.mul * (HY.hits + FH), .02, '관통');
  near(lost(boss), U * HY.mul * (HY.hits + FH), .02, '보스도 피해');
  assert.equal(lost(far), 0, '사거리 850 밖');
  assert.ok(!engineerRooted(h), '끝나면 다시 걷는다');
  run(g, .5); assert.equal(h.en.hr, null, '접힌 뒤 사라진다');
});

test('하이퍼 레일 캐논 — 마우스 쪽으로 돌고 · 다시 누르면 멈춘다 · 스냅샷으로 손님도 제자리', () => {
  const { g, h } = setup();
  const up = mob(g, h.x, h.y - 300 * 0.78);
  use(g, 'mech', [h.x + 500, h.y]); run(g, 1);
  assert.equal(lost(up), 0);
  rpgInput(g, { cls: 0, kind: 'hidden', dir: { op: 'aim' }, aim: [0, -1], pt: [h.x, h.y - 400] });
  run(g, .6);
  assert.ok(lost(up) > 0, '포인터 쪽으로 돌았다');
  const g2 = makeWorld(); rpgSyncSeats(g2, [{ id: 'e0', name: '기계', hero: { name: '기계', job: 'archer', gender: 'm' } }]);
  rpgApply(g2, rpgPack(g));
  assert.ok(engineerRooted(g2.heroes[0]), '손님 화면도 제자리');
  const n = h.en.hr.n;
  use(g, 'mech'); step(g, .01);
  assert.ok(h.en.hr.end, '다시 누르면 멈춘다');
  run(g, 1); assert.equal(lost(up) > 0 && h.en.hr, null);
  assert.ok(n < HY.hits);
});
