// 심연의 탑 카드 — 사용자가 적어 준 필수 시험(2027-01-02)과 저장 · 여러 명 · 탑 밖 확인. 실행: node --test tools/abyss-cards-effects.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { arena, withRandom } from './abyss-cards-checks.mjs';
import { lab, fill, send } from './abyss-lab.mjs';
import { makeWorld, rpgSyncSeats, rpgStep, rpgPack, rpgApply, rpgPromote, heroRecord, rpgJoin, statSheet, highEngine, physMul } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { ABYSS } from '../src/game/abyssData.js';
import { acEnd, acAtkMul, acAspdMul, acSpeedMul, acHpMul, acCdMul, acRangeMul, acAreaMul, acFar, acSwing, acWide, acHealMul, acHealed, acShieldMul, acShieldDur, acZoneDur, acTakeMul, acCritAdd, acCdmgAdd, acDashCd, acDashDist, acStunDur, acSlowDur, acPack, acDot, acShieldSum } from '../src/game/abyssCards.js';
import { CARDS } from '../src/game/abyssCardData.js';

const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: 잰 값 ${a} · 기대 ${b}`);
const W = { job: 'warrior' };
const run = (fn) => () => withRandom(0.999, fn);

test('필수 — 대상 없이 0.5초 자동 공격을 해도 평타 사용 0회 · 조건부 강화도 그대로', run(() => {
  const L = arena(W, { 20: 3, 144: 3, 86: 3, 152: 3, 155: 3, 38: 3 }, 0), T = L.h.ac.t;
  T.nextDash = 1; T.nextCharged = 1; T.nextAfterSk = 1;
  L.h.cd = 0; L.h.auto = true; L.run(0.5);
  assert.equal(T.atkN, 0); assert.equal(T.hitN, 0);
  assert.deepEqual([T.nextDash, T.nextCharged, T.nextAfterSk], [1, 1, 1], '다음 평타 강화를 쓰지 않는다');
}));

test('필수 — 별빛이 모자란 무기 스킬을 5번 눌러도 수호의 맥동 보호막이 생기지 않는다', run(() => {
  const L = arena({ job: 'warrior', weapon: 'star' }, { 154: 3, 38: 3, 39: 3 }), T = L.h.ac.t;
  T.flow = 1; L.h.ac.sh = 0;
  for (let i = 0; i < 5; i++) { L.input('wskill'); L.run(0.1); }
  assert.equal(L.h.ac.sh, 0); assert.equal(T.skN, 0, '스킬 사용 0회');
  assert.equal(T.flow, 1, '흐름 연결 강화를 쓰지 않는다'); assert.equal(T.nextAfterSk, 0, '전술 전환도 켜지지 않는다');
  L.h.ws.star = 20; L.input('wskill'); assert.equal(T.skN, 1, '별빛이 있으면 사용 1회');
}));

test('실패한 스킬은 세지 않는다 — 재사용 대기 · 자원 부족 · 차징 취소', run(() => {
  const a = arena(W, { 154: 3 }); a.skill('smash'); a.h.scd.smash = 5;
  for (let i = 0; i < 5; i++) a.input('use', 'smash');
  assert.equal(a.h.ac.t.skN, 1, '대기 중인 스킬');
  const b = arena({ hidden: 'blood' }, { 154: 3 }); b.h.bag.bd.b = 0;
  for (let i = 0; i < 5; i++) b.input('blood', { op: 'press', s: 'wave' });
  assert.equal(b.h.ac.t.skN, 0, '혈량이 모자란 스킬');
  const c = arena({ hidden: 'blood', weapon: 'blood_gun' }, { 154: 3, 39: 3 }); c.h.ac.t.flow = 1;
  c.input('wcharge', true); c.run(0.3); c.input('wcharge', 'cancel'); c.run(0.2);
  assert.equal(c.h.ac.t.skN, 0, '차징을 취소한 크림슨 레퀴엠'); assert.equal(c.h.ac.t.flow, 1);
  const d = arena({ job: 'archer', weapon: 'star_bow' }, { 154: 3 });
  d.input('wskill'); d.run(0.2); assert.equal(d.h.ac.t.skN, 0, '조준만 한 별자리 활');
  d.input('wskill'); d.run(0.2); assert.equal(d.h.ac.t.skN, 1, '쏘면 1회');
}));

test('필수 — 응급 처치 1단계 25%: 회복량 +15% 면 28.75% · 감소 30% 만 있으면 17.5%', run(() => {
  const aid = (c) => { const L = arena(W, c); L.h.hp = L.h.max * 0.3; L.ready(); L.h.bag.s.aid = 1; L.h.bag.ks = { job: '', g: ['aid'] }; const b = L.h.hp; L.input('use', 'aid'); return ((L.h.hp - b) / L.h.max) * 100; };
  near(aid({}), 25, 0.02, '카드 없음'); near(aid({ 68: 3 }), 28.75, 0.02, '회복 체질'); near(aid({ 185: 3 }), 17.5, 0.02, '메마른 생명');
  near(aid({ 68: 3, 185: 3 }), 21.25, 0.02, '둘 다(더해서 한 번)');
}));

test('필수 — 8초 설치 스킬 + 15% 는 9.2초 동안 남는다', run(() => {
  const turret = (c) => { const L = lab({ hidden: 'engineer' }); fill(L); L.cards(c); L.h.x = 500; L.h.y = 560; const m = L.mob(150); let n = 0, hp = m.hp; L.input('hidden', { op: 'use', s: 'turret' }, [600, 560]); let t = 0; while (t < 0.1 || L.h.en.units.length) { L.step(0.04); t += 0.04; if (m.hp < hp) n++; hp = m.hp; } return [t, n]; };
  const [a, na] = turret({}), [b, nb] = turret({ 103: 3 });
  near(b / a, 1.15, 0.005, '센트리 터렛 시간'); assert.ok(nb > na, `오래 선 만큼 더 쏜다 ${na} → ${nb}`);
  const z = (c) => { const L = arena({ job: 'mage' }, c); L.h.bag.ks = { job: 'j_shield', g: [] }; L.input('use', 'j_shield'); return L.g.powerCircles.at(-1).t; };
  near((z({ 103: 3 }) / z({})) * 8, 9.2, 0.01, '강화 마법진 8초 환산');
}));

test('필수 — 스킬 11회 적중 뒤 평타 1회로는 평타 12회 조건이 켜지지 않는다', run(() => {
  const L = arena(W, { 151: 3 }); L.skill('smash', 11); L.basic();
  assert.ok(!(L.m.stun > 0)); L.basic(11); assert.ok(L.m.stun > 0, '평타 12회째 기절');
}));

test('필수 — 필살기로 4명 이상 맞히면 필살기 대기 15% 환급 · 6초 아낀 필살기에 힘의 비축', run(() => {
  const go = (c, wait = 0) => { const L = arena(W, c); for (let i = 1; i < 4; i++) L.mob(50 + i * 15, 10); L.skill(); L.h.sk = 0; L.run(wait, 0.05); const hp = L.m.hp; L.input('skill'); const full = L.h.sk; L.run(0.4); return { full, dmg: hp - L.m.hp }; };
  near(1 - go({ 118: 3 }).full / go({}).full, 0.15, 0.001, '환급');
  near(go({ 120: 3 }, 6).dmg / go({}, 6).dmg, 1.2, 0.002, '6초 아낌'); near(go({ 120: 3 }, 2).dmg / go({}, 2).dmg, 1, 0.002, '2초');
}));

test('필수 — 다이아 표식이 끝난 뒤 브론즈 표식은 브론즈 수치', run(() => {
  const L = arena(W, { 140: 3 }); L.skill(); near(L.m.acMkV, 0.08, 1e-9, '다이아');
  L.cards({ 140: 1 }); L.skill(); near(L.m.acMkV, 0.08, 1e-9, '남아 있는 동안은 센 쪽'); L.run(5.1);
  assert.equal(L.m.acMkV, 0); L.skill(); near(L.m.acMkV, 0.03, 1e-9, '브론즈');
}));

test('필수 — 입장료를 내지 않은 파티원은 환급을 받지 않고 · 낸 사람은 낸 만큼의 몫', run(() => {
  const L = lab(W, W), [a, b] = L.g.heroes;
  assert.equal(a.ac.fee, ABYSS.fee); assert.equal(b.ac.fee, 0);
  for (const h of [a, b]) { h.ac.c = { 164: 3 }; const was = h.coins, fee = h.ac.fee; acEnd(L.g, h); assert.equal(h.coins - was, Math.round(fee * 0.08)); }
}));

test('필수 — 원래 피해 1,000의 50% 추가 타격은 500 — 배율 · 치명타가 두 번 들지 않는다', run(() => {
  for (const extra of [{}, { 1: 3, 10: 3, 8: 3 }, { 7: 3, 11: 3, 17: 3 }]) {
    const go = (c, r) => withRandom(r, () => arena(W, { ...extra, ...c }).basic());
    near(go({ 147: 3 }, 0.099) / go({}, 0.099), 1.5, 0.001, '147');
  }
  const crit = withRandom(0, () => { const L = arena(W, { 148: 3, 6: 3 }), q = L.mob(220); L.basic(); return L.lost(q) / L.lost(L.m); });
  near(crit, 0.2, 0.001, '148 치명타 피해의 20%');
}));

test('추가 피해는 다른 카드를 다시 부르지 않는다 — 모두 들고 쳐도 적중 · 흡혈 · 처치 보상은 한 번', run(() => {
  const c = { 66: 3, 67: 3, 106: 3, 107: 3, 108: 3, 117: 3, 119: 3, 145: 3, 147: 3, 148: 3, 161: 3 };
  const L = arena({ job: 'archer' }, c); for (const [x, y] of [[130, 0], [150, 30], [170, -20]]) L.mob(x, y);
  withRandom(0.0, () => L.basic(3)); assert.equal(L.h.ac.t.hitN, 3); assert.equal(L.h.ac.t.atkN, 3);
  const t0 = L.h.ac.t.kills, q = L.mob(60, 0, { hp: 1 }); L.m = q; L.basic(); assert.equal(L.h.ac.t.kills - t0, 1);
}));

test('시전 기록 — 늦게 닿는 타격은 그사이 다른 스킬을 써도 제 시전으로 센다', run(() => {
  // 혈해(장판)를 깔아 둔 채 강타를 쓰면 강타는 한 명 · 혈해는 다섯 — 집중 폭격은 강타에만
  const L = lab({ hidden: 'checkmater' }); fill(L); L.h.x = 500; L.h.y = 560; L.cards({ 118: 3 });
  const ms = [L.mob(110), L.mob(150, 25), L.mob(170, -25), L.mob(140, -40), L.mob(95, 20)];
  const hid = (s) => L.input('hidden', { op: 'use', s }, [640, 560]);
  hid('rook'); L.run(0.4); fill(L); hid('pawn'); L.run(3);
  const u = L.h.ac.t.use, [rook, pawn] = ['ckm.rook', 'ckm.pawn'].map((k) => u[k]);
  assert.ok(rook && pawn && rook !== pawn, Object.keys(u).join()); assert.equal(rook.all.size, ms.length); assert.ok(rook.hits > ms.length, '다단히트'); assert.equal(L.h.ac.t.skN, 2);
}));

test('흡혈은 실제로 깎은 체력 — 체력 1 남은 적에게 큰 피해를 줘도 1 기준', run(() => {
  for (const [c, kind] of [[{ 66: 3 }, 'b'], [{ 67: 3 }, 's'], [{ 72: 3 }, 'b']]) {
    const L = arena(W, c); L.h.hp = L.h.max * 0.5; L.h.ac.t.hurtT = 1; L.m.hp = 1; const b = L.h.hp; if (kind === 'b') L.basic(); else L.skill(); assert.ok(L.h.hp - b <= 0.031, `${L.h.hp - b}`);
  }
}));

test('지속 피해 — 약한 사람이 다시 걸어도 센 사람의 피해 · 시간 · 주인이 바뀌지 않는다', () => {
  const m = {}; acDot(m, 'burn', 0, 3, 100); assert.equal(acDot(m, 'burn', 1, 9, 10), false); assert.deepEqual([m.burn, m.bdps, m.bby], [3, 100, 0]);
  acDot(m, 'burn', 1, 2, 200); assert.deepEqual([m.burn, m.bdps, m.bby], [2, 200, 1]);
  m.burn = 0; acDot(m, 'burn', 0, 3, 5); assert.deepEqual([m.burn, m.bdps, m.bby], [3, 5, 0], '끝난 뒤에는 새 값');
});

test('피격 차례 — 무적 · 회피면 피격 카드가 켜지지 않고 · 보호막이 다 막으면 체력 카드가 켜지지 않는다', run(() => {
  const L = arena(W, { 23: 3, 57: 3, 141: 3 }); L.h.ac.t.hurtT = 50; L.h.inv = 1; highEngine.hurtHero(L.g, L.h, 500, L.m, 'ml');
  assert.equal(L.h.ac.t.hurtN, 0); assert.equal(L.lost(L.m), 0); L.h.inv = 0;
  withRandom(0, () => { L.cards({ 58: 3, 141: 3 }); L.hurt(500, L.m, 'ml'); }); assert.equal(L.h.ac.t.hurtN, 0, '확률 회피');
  L.cards({ 75: 3 }); L.h.ac.sh = 5000; L.h.ac.shT = 9; const b = L.h.hp; L.hurt(100); assert.equal(L.h.hp, b); assert.equal(L.h.ac.t.hurtN, 0, '보호막이 막음');
}));

test('되받아치기 · 가시 · 복수의 파편이 서로를 부르며 끝없이 돌지 않는다', run(() => {
  const L = arena(W, { 141: 3, 142: 3, 143: 3, 53: 3, 73: 3, 74: 3, 66: 3, 52: 3 }); L.h.ac.sh = 50; L.h.ac.shT = 9;
  L.hurt(3000, L.m, 'ml'); L.run(0.1); assert.ok(L.lost(L.m) < arena(W).basic() * 1.4, '되받아치기 40% + 파편 80% 까지만');
}));

test('저장 — 방장 스냅샷을 받은 손님 화면에 같은 카드 · 셈 · 능력치, 방장이 바뀌어도 이어진다', run(() => {
  const L = lab(W, { job: 'archer' }), g = L.g, h = L.h;
  L.cards({ 1: 2, 20: 3, 39: 1, 51: 3, 60: 3, 84: 3, 115: 3, 120: 2, 155: 3, 168: 3, 41: 3 }); rpgStep(g, 0.02);
  Object.assign(h.ac.t, { atkN: 13, hitN: 9, skN: 4, kills: 7, flow: 1, nextCharged: 1, walk: 450, hurtN: 3, emerg: 1, aid: 1, rep: { 'scd.smash': 3 }, lastSk: 'scd.smash', ft: 12 });
  h.ac.sh = 321; h.ac.shT = 4; h.ac.ls = 1; h.ac.ch = 1; h.ac.gr.a = 7;
  const c = makeWorld(); c.mySeat = 1; rpgSyncSeats(c, g.heroes.filter(Boolean).map((q, i) => ({ id: `p${i}`, name: q.name || `탑${i}`, hero: { name: `탑${i}`, job: q.job, elem: 'flame', gender: 'm' } })));
  rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  const q = c.heroes[0];
  assert.deepEqual(q.ac.c, h.ac.c); assert.equal(Math.round(q.ac.sh), 321); assert.equal(q.ac.ls, 1); assert.equal(q.ac.ch, 1); assert.equal(q.ac.gr.a, 7);
  for (const k of ['atkN', 'hitN', 'skN', 'kills', 'flow', 'nextCharged', 'walk', 'hurtN', 'emerg', 'aid', 'ft', 'lastSk']) assert.equal(q.ac.t[k], h.ac.t[k], k);
  assert.deepEqual(q.ac.t.rep, h.ac.t.rep); assert.equal(acAtkMul(q), acAtkMul(h));
  rpgPromote(c); rpgStep(c, 0.02); assert.equal(c.heroes[0].ac.t.atkN, 13, '새 방장이 이어 센다'); assert.equal(c.heroes[0].ac.ls, 1, '마지막 버팀목은 다시 살아나지 않는다');
}));

test('이어 오르기 — 등반당 셈은 남고 층당 셈은 새 층에서 처음으로, 층 시작 보호막은 층마다 한 번', run(() => {
  const L = lab(W), h = L.h; L.g.server = 1; L.cards({ 51: 3, 60: 3 }); Object.assign(h.ac.t, { atkN: 13, skN: 4, emerg: 1, hurtN: 4 }); h.ac.ls = 1; h.ac.fee = ABYSS.fee;
  const rec = JSON.parse(JSON.stringify(heroRecord(h, {}, null, L.g)));
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.server = 1; rpgSyncSeats(g, [{ id: 'p0', name: '탑0', hero: { name: '탑0', job: 'warrior', elem: 'flame', gender: 'm' } }]); rpgJoin(g, 0, rec, 'p0');
  const q = g.heroes[0]; assert.ok(q.ac, '탑으로 돌아온다'); assert.deepEqual(q.ac.c, h.ac.c); assert.equal(q.ac.fee, ABYSS.fee); assert.equal(q.ac.ls, 1); assert.equal(q.ac.t.atkN, 13);
  for (let i = 0; i < 400 && g.aruns[0].phase !== 'go'; i++) { if (q.ac.o.length) { const c = { ...q.ac.c }; send(g, 0, q.ac.ok ? { op: 'curse', i: -1 } : { op: 'card', i: 0 }); q.ac.c = c; } rpgStep(g, 0.05); }
  assert.equal(q.ac.t.emerg, 0); assert.equal(q.ac.t.hurtN, 0); near(q.ac.sh / q.max, 0.15, 0.002, '층 시작 보호막 한 번'); assert.equal(q.ac.ls, 1);
}));

test('능력치 창 — 적힌 값이 전투에서 잰 값과 같다(같은 함수를 쓴다)', run(() => {
  const num = (L, name) => parseFloat(statSheet(L.h).main.find((x) => x[0] === name)[1].replace(/[^\d.-]/g, ''));
  const c = { 1: 3, 2: 3, 5: 3, 6: 3, 42: 3, 43: 3, 68: 3, 53: 3, 54: 3, 81: 3, 101: 3 }, a = arena(W), b = arena(W, c);
  near(num(b, '공격력') / num(a, '공격력'), arena(W, c).basic() / arena(W).basic(), 0.002, '공격력');
  near((100 - num(b, '받는 피해 감소')) / (100 - num(a, '받는 피해 감소')), arena(W, c).hurt(500) / arena(W).hurt(500), 0.003, '받는 피해 감소');
  const cd = (k) => { const L = arena(W, k); L.skill(); return L.cdSk; }; near(1 - num(b, '스킬 대기시간 감소') / 100, cd(c) / cd({}), 0.002, '스킬 대기시간');
  const sw = (k) => { const L = arena(W, k); L.basic(); return 1 / (L.cdNow + 0.02); }; near((100 + num(b, '공격 속도')) / 100, sw(c) / sw({}), 0.005, '공격 속도');
  for (const [name, v] of [['치명타 확률', 4], ['치명타 피해', 15], ['이동 속도', 8], ['방어력(카드)', 12], ['받는 회복량', 15], ['얻는 보호막', 20], ['보호막 지속시간', 30]]) near(num(b, name) - num(a, name), v, 0.11, name);
  const d = arena(W, { 21: 3, 1: 3 }); assert.deepEqual(statSheet(d.h).cond.map((x) => x[0]), ['만전의 태세'], '조건부 카드만 따로');
}));

test('탑 밖 — 카드가 없으면 모든 배율이 1, 나오면 바로 사라진다', run(() => {
  const L = lab(W), h = L.h; L.cards(Object.fromEntries(CARDS.map((c) => [c.n, 3]))); rpgStep(L.g, 0.02);
  rpgInput(L.g, { cls: 0, kind: 'abyss', dir: { op: 'leave' } }); rpgStep(L.g, 0.05);
  assert.equal(h.ac, null); const pure = lab(W); rpgInput(pure.g, { cls: 0, kind: 'abyss', dir: { op: 'leave' } }); rpgStep(pure.g, 0.05); assert.equal(h.max, pure.h.max); assert.equal(physMul(h), physMul(pure.h));
  for (const f of [acAtkMul, acAspdMul, acSpeedMul, acHpMul, acCdMul, acRangeMul, acAreaMul, acHealMul, acShieldMul, acShieldDur, acZoneDur, acTakeMul, acDashCd, acDashDist, acStunDur, acSlowDur]) assert.equal(f(h), 1, f.name);
  for (const f of [acFar, acSwing, acWide]) assert.equal(f(h, 123), 123); assert.equal(acCritAdd(h, null, true), 0); assert.equal(acCdmgAdd(h, true), 0); assert.equal(acHealed(h, 50), 50);
}));
