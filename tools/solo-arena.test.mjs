// 솔로 아레나 규칙 시험 — node --test tools/solo-arena.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply, rpgPromote, MAPS } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { SOLO, SOLO_MODES, SOLO_MAPS, SOLO_ZONE, SOLO_HUNT, SOLO_FOES, SOLO_LEVELS, SOLO_RINGS, SOLO_GUARD, soloBlocks } from '../src/game/soloData.js';
import { soloDraw, soloKill } from '../src/game/soloArena.js';

let Q = 0;
const inp = (g, kind, dir) => rpgInput(g, { cls: 0, kind, dir, q: ++Q });
const SEAT = [{ id: 'p0', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm', elem: 'flame' } }];
function world(on = true) {
  const g = makeWorld(); g.out = []; g.test = on; g.soloDev = 1; g.wb.lastHour = Infinity; g.mobs = [];
  rpgSyncSeats(g, SEAT);
  rpgJoin(g, 0, { name: '시험', rs: RESET.id, gift: GIFT.id, lv: 300, ts: 0, coins: 1000, stats: { str: 100, int: 0, hp: 100, cdmg: 0, crit: 0 }, bag: { oc: 1, n: 2, w: [], e: 0, s: {} } }, 'p0');
  return g;
}
const step = (g, sec) => { for (let i = 0; i < sec * 30; i++) rpgStep(g, 1 / 30); };
const T = 1 / 30, near = (a, b, e = 0.2) => assert.ok(Math.abs(a - b) < e, `${a} ≈ ${b}`);
// 경기를 시작해 상대를 떼어 놓는다 — 점수는 손으로 넣어 본다
function play(md, x = {}) {
  const g = world(), h = g.heroes[0];
  inp(g, 'solo', { op: 'start', md, lv: x.lv || 0, fix: { mp: 0, fo: 0, wv: 0, ...x } }); step(g, SOLO.intro + SOLO.count + 0.1);
  assert.equal(h.sa.ph, 2);
  const foe = g.mobs.find((m) => m.sa === 1);
  const calm = () => { if (!foe) return; foe.stun = 9; foe.ccOn = 1; foe.ccEnd = g.t + 99; foe.act = null; foe.x = 1500; foe.y = 600; };
  calm(); return { g, h, S: h.sa, foe, calm };
}
// 이 사람 맵에 남은 것 — 몹 · 탄 · 장판 · 예약 타격
const left = (g, map) => ['mobs', 'hits', 'missiles', 'zones', 'rifts', 'xz', 'powerCircles', 'hiZones'].flatMap((k) => (Array.isArray(g[k]) ? g[k].filter((o) => o.map === map).map(() => k) : []));

test('테스트 서버에서만, 안전한 곳에서만 들어간다', () => {
  const g = world(false); inp(g, 'solo', { op: 'start', md: 0, lv: 1 }); assert.ok(!g.heroes[0].sa);
  const g2 = world(), h = g2.heroes[0]; h.map = Object.keys(MAPS).find((k) => !MAPS[k].safe && !MAPS[k].solo); inp(g2, 'solo', { op: 'start', md: 0, lv: 1 }); assert.ok(!h.sa);
  h.map = 'plaza';
  for (const bad of [null, 'x', { op: 'start' }, { op: 'start', md: 9, lv: 0 }, { op: 'start', md: 0, lv: 'a' }, { op: 'again' }, { op: 'ward' }, { op: 'stone', x: 1, y: 1 }]) { inp(g2, 'solo', bad); assert.ok(!h.sa); }
});
test('맵은 좌우가 같고 시작 자리가 막히지 않는다', () => {
  SOLO_MAPS.forEach((M, mi) => {
    const B = soloBlocks(M), has = (x, y) => B.some((b) => Math.abs(b.x - x) < 2 && Math.abs(b.y - y) < 2), free = (x, y, pad) => B.every((b) => Math.hypot(b.x - x, b.y - y) > b.r + pad);
    B.forEach((b) => assert.ok(has(2 * SOLO.cx - b.x, b.y), `${mi} ${b.k} ${b.x},${b.y}`));
    if (M.guard) { assert.ok(free(SOLO.cx, SOLO.cy, 30)); SOLO_GUARD.spots.forEach(([x, y]) => assert.ok(free(SOLO.cx + x, SOLO.cy + y, 30))); } else for (const s of [-1, 1]) assert.ok(free(SOLO.cx + s * SOLO.spawn, SOLO.cy, 30));
  });
});
test('상대 넷은 평타와 기술 다섯, 궁극기 하나를 갖고 모든 피해에 예고가 있다', () => {
  assert.equal(SOLO_FOES.length, 4);
  for (const F of SOLO_FOES) {
    assert.equal(Object.keys(F.skills).filter((k) => k !== 'ult').length, 5, F.name); assert.equal(F.skills.ult.steps[0].k, 'call');
    for (const A of [F.hit, ...Object.values(F.skills)]) { for (const s of A.steps) if (s.d) assert.ok(s.w > 0.1, `${F.name} ${A.name}`); (A.next || []).forEach((n) => assert.ok(F.skills[n], n)); }
  }
});
test('상대는 서버가 뽑는다 — 화면이 지정할 수 없고 직전 조합은 드물다', () => {
  let n = 0; const seen = new Set(); let last = null;
  for (let i = 0; i < 2000; i++) { const d = soloDraw(0, last); if (last && d.fo === last.fo && d.mp === last.mp) n += 1; seen.add(`${d.fo}-${d.mp}`); last = d; }
  assert.equal(seen.size, SOLO_FOES.length * SOLO_RINGS); assert.ok(n < 60, `${n}`);
  const real = Math.random; try {
    Math.random = () => 0; const g = world(), h = g.heroes[0]; g.soloDev = 0; h.admin = false; inp(g, 'solo', { op: 'start', md: 0, lv: 1, fo: 3, mp: 2, fix: { fo: 3, mp: 2 } }); assert.deepEqual([h.sa.fo, h.sa.mp], [0, 0]);
  } finally { Math.random = real; }
});
test('소개와 카운트다운 동안은 못 움직이고 상대도 서 있다', () => {
  const g = world(), h = g.heroes[0]; inp(g, 'solo', { op: 'start', md: 0, lv: 2 }); inp(g, 'hold', ['right']);
  const x = h.x, foe = g.mobs.find((m) => m.sa === 1), fx = foe.x; step(g, SOLO.intro + 0.1); assert.equal(h.sa.ph, 1); step(g, SOLO.count - 0.3); assert.deepEqual([h.sa.ph, h.x, foe.x, h.hp], [1, x, fx, h.max]);
});
test('목표 점수에 닿으면 끝나고 끝난 뒤에는 점수가 늘지 않는다', () => {
  const { g, S } = play(0); S.sp = [2, 0]; S.ac = [1, 0]; rpgStep(g, T);
  assert.deepEqual([S.ph, S.rs, S.why], [3, 1, 1]); S.ac = [5, 5]; step(g, 1); assert.deepEqual(S.sp, [3, 0]);
});
test('같은 순간에 함께 닿으면 무승부, 시간이 끝나면 점수를 견준다', () => {
  const a = play(0); a.S.sp = [2, 2]; a.S.ac = [1, 1]; rpgStep(a.g, T); assert.deepEqual([a.S.ph, a.S.rs], [3, 2]);
  for (const [sp, rs] of [[[1, 0], 1], [[0, 1], 0], [[1, 1], 2]]) { const { g, S } = play(0); S.sp = sp; S.t = 0.01; rpgStep(g, T); assert.deepEqual([S.rs, S.why], [rs, 2]); }
});
test('거점 — 혼자면 오르고 함께 있으면 멈추고, 빼앗으면 탈환으로 세고, 40초에 옮긴다', () => {
  const { g, h, S, foe, calm } = play(1), [zx, zy] = SOLO_MAPS[0].zones[0];
  const stay = (sec, who) => { for (let i = 0; i < sec * 30; i++) { calm(); h.x = who & 1 ? SOLO.cx + zx : 300; h.y = SOLO.cy + zy; if (who & 2) { foe.x = SOLO.cx + zx + 5; foe.y = SOLO.cy + zy; } rpgStep(g, T); } };
  stay(2, 1); const a = S.sp[0]; near(a, 2 * SOLO_ZONE.per); assert.equal(S.zs, 1);
  stay(1, 3); assert.equal(S.zs, 3); near(S.sp[0], a, 0.1);
  stay(1, 2); assert.equal(S.zs, 2); near(S.sp[1], 1); stay(0.5, 1); assert.equal(S.rc.tk, 1);
  S.t = SOLO_MODES[1].time - 38; rpgStep(g, T); assert.equal(S.zw, 1); S.t = SOLO_MODES[1].time - 40; rpgStep(g, T); assert.equal(S.z, 1);
});
test('사냥 — 유효 피해가 큰 쪽이 얻고 똑같으면 아무도 못 얻는다', () => {
  const { g, S } = play(2), prey = g.mobs.filter((m) => m.sa === 2), E = { fx() {}, say() {}, cut() {} }; assert.ok(prey.length >= 4);
  const kill = (m, dm) => { m.dm = dm; soloKill(E, g, m); };
  kill(prey[0], [10, 4]); assert.deepEqual(S.ac, [1, 0]); kill(prey[1], [4, 10]); assert.deepEqual(S.ac, [1, 1]); kill(prey[2], [5, 5]); assert.deepEqual(S.ac, [1, 1]);
});
const swing = (g, h, foe, sec = 1.5) => { const hp = foe.hp; for (let i = 0; i < sec * 30; i++) { foe.stun = 9; foe.ccOn = 1; foe.ccEnd = g.t + 99; foe.act = null; foe.gd = 0; h.fire = true; rpgStep(g, T); } h.fire = false; return hp - foe.hp; };
test('사냥의 교전 구역 밖에서는 서로 피해를 주지 못한다', () => {
  const put = (x) => { const { g, h, foe } = play(2); g.mobs = g.mobs.filter((m) => m === foe); h.x = x; h.y = 600; foe.x = x + 50; foe.y = 600; h.dir = 1; h.sa.hw = 99; return swing(g, h, foe); };
  assert.equal(put(SOLO.cx + SOLO_HUNT.ring + 60), 0); assert.ok(put(SOLO.cx - 20) > 0);
});
test('평타는 장애물을 지나지 못한다', () => {
  const hit = (y) => { const { g, h, foe } = play(0, { mp: 1 }); const w = soloBlocks(SOLO_MAPS[1]).find((b) => b.k === 'statue'); h.x = w.x - w.r - 14; foe.x = w.x + w.r + 14; h.y = foe.y = w.y + y; h.dir = 1; return swing(g, h, foe); };
  assert.equal(hit(0), 0);
  const { g, h, foe } = play(0); h.x = 800; foe.x = 850; h.y = foe.y = 600; h.dir = 1; assert.ok(swing(g, h, foe) > 0);
});
test('쓰러지면 상대 1점, 3초 뒤 돌아오고 벌점은 없다', () => {
  const { g, h, S, foe } = play(0), coins = h.coins, xp = h.xp; Object.assign(foe, { x: h.x + 40, y: h.y, stun: 0, ccFree: 0, ccOn: 0, gd: 0 }); S.gd = 0; h.inv = 0;
  for (let i = 0; i < 400 && !(h.down > 0); i++) { h.hp = Math.min(h.hp, 1); rpgStep(g, T); }
  assert.ok(h.down > 0); assert.equal(S.sp[1], 1); step(g, SOLO.respawn + 0.2);
  assert.ok(!(h.down > 0)); assert.equal(h.hp > 1, true); assert.equal(h.map, S.map); assert.deepEqual([h.coins, h.xp], [coins, xp]);
});
test('상대의 기술 하나로 가득 찬 체력이 사라지지 않는다', () => {
  for (let fo = 0; fo < SOLO_FOES.length; fo++) {
    const { g, h, foe } = play(0, { fo, lv: 2 }); Object.assign(foe, { x: h.x + 70, y: h.y, stun: 0, ccOn: 0, ccFree: 0 }); foe.hp = foe.max * 0.3; let act = null, lost = 0, was = h.hp;
    for (let i = 0; i < 20 * 30; i++) { rpgStep(g, T); if (foe.act && foe.act !== act) { act = foe.act; lost = 0; h.hp = h.max; was = h.hp; } lost += Math.max(0, was - h.hp); was = h.hp; assert.ok(lost <= h.max * (SOLO.actCap + 0.15), `${SOLO_FOES[fo].name} ${lost / h.max}`); assert.ok(!(h.down > 0), SOLO_FOES[fo].name); if (foe.dead) break; }
  }
});
test('나가면 자리와 체력이 그대로 돌아오고 상대가 치워진다', () => {
  const g = world(), h = g.heroes[0]; h.hp = Math.round(h.max * 0.5); h.advQ = { k: 1, n: [2] }; const was = [h.map, Math.round(h.x), Math.round(h.y)], xp = h.xp, coins = h.coins;
  inp(g, 'solo', { op: 'start', md: 2, lv: 2 }); const map = h.sa.map; step(g, 9); h.advQ = { k: 1, n: [7] }; inp(g, 'solo', { op: 'leave' });
  assert.deepEqual([h.map, Math.round(h.x), Math.round(h.y)], was); near(h.hp / h.max, 0.5, 0.02); assert.deepEqual(h.advQ, { k: 1, n: [2] });
  assert.ok(!h.sa); assert.deepEqual(left(g, map), []); assert.deepEqual([h.xp, h.coins], [xp, coins]);
});
test('끝나거나 재경기하면 내 경기 것만 지우고 남의 것은 그대로 둔다', () => {
  const { g, h, S } = play(0, { lv: 2 }), junk = (map, by) => { (g.hits ||= []).push({ map, x: 0, y: 0, t: 99, by }); (g.missiles ||= []).push({ map, x: 0, y: 0, vx: 0, vy: 0, t: 99, life: 99, by }); (g.zones ||= []).push({ map, x: 0, y: 0, r: 1, t: 0, life: 99, tick: 99, next: 99, pi: -1, by }); (g.later ||= []).push({ t: 99, by, fn() {} }); };
  S.sp = [3, 0]; junk(S.map, 0); junk('plaza', 7); rpgStep(g, T);
  assert.equal(S.ph, 3); assert.deepEqual(left(g, S.map), []); assert.ok(!g.later.some((q) => q.by === 0)); assert.ok(g.later.some((q) => q.by === 7)); assert.ok(g.hits.some((z) => z.map === 'plaza'));
  junk(S.map, 0); inp(g, 'solo', { op: 'again' }); const N = h.sa;
  assert.deepEqual([N.ph, N.md, N.lv, N.sp, N.shots, N.haz], [0, 0, 2, [0, 0], [], []]); assert.ok(!g.later.some((q) => q.by === 0)); assert.ok(!['hits', 'missiles', 'zones'].some((k) => g[k].some((o) => o.map === N.map)));
  assert.equal(g.mobs.filter((m) => m.sa === 1 && m.own === 0).length, 1);
});
/* ── 최후의 수호전 ── */
const army = (g) => g.mobs.filter((m) => m.sa > 3 && !m.dead);
test('수호전 — 시간까지 3기 이상이면 이기고, 2기가 쓰러지거나 내가 쓰러지면 진다', () => {
  const over = (f) => { const { g, h, S } = play(3); f(S, h); rpgStep(g, T); return [S.ph, S.rs, S.why]; };
  assert.deepEqual(over((S) => { S.g.al[0].hp = 0; S.t = 0.01; }), [3, 1, 5]); assert.deepEqual(over((S) => { S.g.al[0].hp = S.g.al[1].hp = 0; }), [3, 0, 3]);
  assert.deepEqual(over((S, h) => { h.hp = 0; h.down = 3; }), [3, 0, 4]); assert.deepEqual(over((S) => { S.g.al[0].hp = S.g.al[1].hp = 0; S.t = 0.01; }), [3, 0, 3]);
});
test('수호전 — 적이 시간표대로 오고 군단장을 잡지 않아도 끝까지 간다', () => {
  const { g, h, S } = play(3); step(g, 3); assert.ok(army(g).length > 0);
  S.t = SOLO_MODES[3].time - SOLO_GUARD.bossAt; for (let i = 0; i < 40 * 30 && S.ph === 2; i++) { h.hp = h.max; S.g.al.forEach((a) => { a.hp = 100; }); rpgStep(g, T); assert.ok(army(g).length <= SOLO_GUARD.cap + 1); }
  assert.deepEqual([S.ph, S.rs], [3, 1]); assert.ok(S.g.boss > 0); assert.deepEqual(left(g, S.map), []);
});
test('수호 결계 — 수호병마다 피해를 한 번만 막고 시간이 지나면 사라진다', () => {
  const { g, S } = play(3), W = () => S.g.al.map((a) => a.w); inp(g, 'solo', { op: 'ward' }); assert.deepEqual(W(), [1, 1, 1, 1]); near(S.g.wc, SOLO_GUARD.ward.cd);
  step(g, SOLO_GUARD.ward.t + 0.1); assert.deepEqual(W(), [0, 0, 0, 0]); inp(g, 'solo', { op: 'ward' }); assert.deepEqual(W(), [0, 0, 0, 0]);   // 대기 중에는 다시 안 걸린다
  S.g.wc = 0; inp(g, 'solo', { op: 'ward' }); const a = S.g.al[0]; for (let i = 0; i < 300 && a.w; i++) { S.g.wt = 5; S.g.wi = 0; rpgStep(g, T); } 
  assert.ok(a.hp === SOLO_GUARD.hp || S.g.n.block > 0);
});
test('공명석 — 막힌 곳에는 못 놓고 적을 끌며 하나만 있고 때가 되면 사라진다', () => {
  const { g, h, S } = play(3), stone = (x, y) => inp(g, 'solo', { op: 'stone', x, y }), b = soloBlocks(SOLO_MAPS[S.mp])[0];
  for (const [x, y] of [[NaN, 1], ['a', 2], [h.x + 900, h.y], [S.g.al[0].x, S.g.al[0].y]]) { stone(x, y); assert.equal(S.g.st, null); }
  h.x = b.x + 60; h.y = b.y; stone(b.x, b.y); assert.equal(S.g.st, null);
  h.x = SOLO.cx; h.y = SOLO.cy; stone(h.x + 200, h.y); assert.ok(S.g.st); near(S.g.sc, SOLO_GUARD.stone.cd); stone(h.x - 200, h.y); assert.equal(S.g.st.x, h.x + 200);
  S.g.sc = 0; stone(h.x - 250, h.y); assert.equal(S.g.st.x, h.x - 250);
  let lured = 0; for (let i = 0; i < SOLO_GUARD.stone.t * 30 + 3; i++) { rpgStep(g, T); lured ||= S.g.n.lure; if (!S.g.st) break; } assert.equal(S.g.st, null);
  S.t = 120; step(g, 4); S.g.sc = 0; h.hp = h.max; stone(h.x - 250, h.y); army(g).forEach((m) => { m.x = h.x - 380; m.y = h.y; m.act = null; m.rec = 0; }); step(g, 0.6); assert.ok(S.g.n.lure > 0);
});
test('손님 화면도 경기 상태와 상대를 받고, 승계하면 경기가 무효가 된다', () => {
  const copy = (g) => { const c = makeWorld(); c.test = true; rpgSyncSeats(c, SEAT); rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g)))); return c; };
  const { g, S } = play(1, { fo: 3 }); S.sp = [4, 7]; const c = copy(g), q = c.heroes[0].sa;
  assert.deepEqual([q.md, q.fo, q.ph, q.sp, q.map], [1, 3, 2, [4, 7], S.map]); assert.ok(c.mobs.some((m) => m.sa === 1 && m.own === 0 && m.ty0 === 3));
  const v = play(3); v.S.g.al[2].hp = 41; inp(v.g, 'solo', { op: 'ward' }); inp(v.g, 'solo', { op: 'stone', x: v.h.x + 200, y: v.h.y }); const k = copy(v.g).heroes[0].sa.g;
  assert.deepEqual([k.al[2].hp, k.al[2].w, k.al[2].x, k.st.x], [41, 1, v.S.g.al[2].x, v.h.x + 200]);
  rpgPromote(c); rpgStep(c, T); assert.ok(!c.heroes[0].sa); assert.ok(!MAPS[c.heroes[0].map].solo); assert.ok(!c.mobs.some((m) => m.sa));
});
test('난이도는 상대 체력을 바꾸지 않는다', () => {
  const hp = SOLO_LEVELS.map((_, lv) => { const g = world(); inp(g, 'solo', { op: 'start', md: 0, lv }); return g.mobs.find((m) => m.sa === 1).max; }); assert.ok(hp.every((v) => v === hp[0]), `${hp}`);
});
