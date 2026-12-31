/* 히든 직업 012 · 013 · 014 획득 루트(12월 31일) — 마을 단서 · 맵 27곳의 시험 모두 통과 · 기술 대여와 반납 · 파편 확률 · 계승 · 저장 보호.
   통과 시험은 자리만 옮겨 주고 기술 · 평타 · 조사는 실제 입력으로 한다 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgInput } from '../src/game/rpgInput.js';
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgPack, rpgApply } from '../src/game/rpg.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { RT_KEYS, RT_ROUTES, RT_BOARDS, RT_STAGES, RT_FOES, RT_FOE_N, RT_HEIRS, RT_SHARD, RT_VILLAGE, RT_ROUTE } from '../src/game/rtData.js';
import { rtStage, rtStep, rtNow, rtClue, rtSpots, rtSkills, cleanRt, protectRt, rtView, RT_DOORS } from '../src/game/rtQuest.js';
import { rtSolve, rtBoardStart, rtMoves, rtPlay, rtBoardWon } from '../src/game/rtBoard.js';
import { holds } from '../src/game/hiddenUnique.js';

const DT = 1 / 30;
const run = (g, sec, each) => { for (let i = 0; i < Math.round(sec / DT); i++) { if (each && each() === false) return; rpgStep(g, DT); } };
const world = (lv = 5) => {
  const g = makeWorld(); g.mySeat = 0; g.out = null; g.test = 1; g.high = true; g.rtRand = () => 0;
  rpgSyncSeats(g, [{ id: 'sb', name: '시험', hero: { name: '시험', job: 'warrior', gender: 'm' } }]);
  rpgJoin(g, 0, { name: '시험', ts: 1, lv, rs: RESET.id, gift: GIFT.id, stats: {}, bag: { oc: 1, w: [], n: 1 } }, 'sb');
  run(g, 0.1); return g;
};
const I = (g, kind, dir, pt) => rpgInput(g, { cls: 0, kind, dir, pt });
const act = (g, id, v) => I(g, 'rt', { op: 'act', id, v });
const ack = (g) => I(g, 'rt', { op: 'ack' });
const me = (g) => g.heroes[0];
const put = (g, x, y) => { const h = me(g); h.x = x; h.y = y; };
const foes = (g, pick) => g.mobs.filter((m) => m.rt && !m.dead && (!pick || pick(RT_FOE_N[m.rt], m)));
const cast = (g, s, m) => { const h = me(g), pt = m ? [m.x, m.y] : null; h.inputPt = pt; if (m) h.dir = m.x < h.x ? -1 : 1; I(g, 'hidden', { op: 'use', s }, pt); };
const cdOf = (g, s) => { const h = me(g), q = h.ckm || h.wk || h.hr; return q ? q.cd[s] || 0 : 9; };
const near = (g, m, d = 90) => { const h = me(g), s = h.x < m.x ? -1 : 1; if (Math.hypot(h.x - m.x, (h.y - m.y) / 0.78) > d + 60) put(g, Math.max(60, Math.min(1940, m.x + s * d)), m.y); };
// 가까운 적에게 쓸 수 있는 기술을 차례로 쓴다. 맞아 죽지 않게 체력은 채운다(싸움 솜씨가 아니라 통과 가능 여부를 본다)
const LONG = ['form', 'mate', 'awake', 'castle', 'counter', 'cloud', 'clone', 'ult'];
function fight(g, m, only) {
  const h = me(g); if (!m) return; near(g, m, only === 'far' ? 220 : 100); h.inv = 0.2;
  const s = (Array.isArray(only) ? only : rtSkills(h).filter((q) => !LONG.includes(q))).find((q) => cdOf(g, q) <= 0);
  if (s && !(h.wk?.act || h.hr?.act || h.ckm?.busy > 0)) cast(g, s, m);
  h.inputPt = [m.x, m.y]; I(g, 'fire', true); I(g, 'fire', false);
}
const until = (g, done, each, sec = 120) => { let n = 0; for (; n < sec / DT && !done(); n++) { each && each(); rpgStep(g, DT); } return n * DT; };

const DOORS = RT_DOORS;
const BOT = {
  rot: (g, T) => T.at.forEach((at, i) => { put(g, ...at); while (me(g).rtRun.a?.T === T && me(g).rtRun.a.v[i] !== T.want[i]) { act(g, `${T.id}:${i}`); run(g, 0.05); } }),
  board: (g, T) => { put(g, ...T.at); solve(RT_BOARDS[T.board]).forEach(([a, b]) => act(g, `${T.id}:0`, { op: 'mv', a, b })); },
  collect: (g, T) => T.items.forEach((s, i) => { put(g, ...s.at); act(g, `${T.id}:${i}`); }),
  choice: (g, T) => { put(g, ...T.at); act(g, `${T.id}:0`, T.any ? 1 : T.same ? me(g).bag.rt[T.route][T.same] - 1 : T.ok); },
  seq: (g, T) => T.order.forEach((i) => { put(g, ...T.items[i].at); if (!T.step) act(g, `${T.id}:${i}`); run(g, 0.1); }),
  quiet: (g, T) => { until(g, () => me(g).rtRun.a.k >= 0); const i = me(g).rtRun.a.k; put(g, T.at[i][0], T.at[i][1] + 60); act(g, `${T.id}:${i}`); },
  pose: (g, T) => T.seals.forEach((q) => { put(g, ...q.at); while (me(g).wk.form !== q.form) { I(g, 'hidden', { op: 'use', s: 'form' }); run(g, 0.1); I(g, 'hidden', { op: 'up', s: 'form' }); run(g, 1.3); } run(g, T.hold + 0.3); }),
  target: (g, T) => until(g, () => rtNow(me(g)) !== T, () => {
    const h = me(g), a = h.rtRun.a; if (!a) return;
    if (T.form != null && h.wk.form !== T.form) { if (!h.wk.fk && cdOf(g, 'form') <= 0) I(g, 'hidden', { op: 'use', s: 'form' }); else I(g, 'hidden', { op: 'up', s: 'form' }); return; }
    const m = foes(g).find((q) => a.v[q.rti] < (T.hits || 1)); if (!m) return;
    if (T.once) { if (!h.hr.act) put(g, T.at[0][0] - 60, T.at[0][1]); cast(g, 'fang', foes(g)[2]); return; }
    const need = [].concat(T.need || []);
    if (need.includes('cloud')) { const A = h.wk.act; if (A?.k === 'cloud') { h.x = m.x; h.y = m.y; } if (!A || (A.k === 'cloud' && A.t > 0.5)) cast(g, cdOf(g, 'cloud') <= 0 || A ? 'cloud' : 'chase', m); near(g, m, 60); return; }
    if (need.length) { if (!(h.wk?.act || h.hr?.act)) near(g, m, 100); const s = need.find((q) => cdOf(g, q) <= 0); if (s && !(h.wk?.act)) cast(g, s, m); return; }
    near(g, m, T.far ? 215 : 70); h.inputPt = [m.x, m.y]; h.dir = m.x < h.x ? -1 : 1; if (T.sk.includes('pole') && cdOf(g, 'pole') <= 0) cast(g, 'pole', m); I(g, 'fire', true); I(g, 'fire', false);
  }, 60),
  fight: (g, T) => until(g, () => rtNow(me(g)) !== T, () => fight(g, foes(g)[0])),
  defend: (g, T) => until(g, () => rtNow(me(g)) !== T, () => { const m = foes(g, (k) => !RT_FOES[k].ally && !RT_FOES[k].calm).sort((a, b) => a.x - b.x)[0]; fight(g, m); }),
  boss: (g, T) => until(g, () => rtNow(me(g)) !== T, () => {
    const h = me(g), a = h.rtRun.a, m = foes(g)[0]; if (!m || !a) return;
    if (T.stance) { const s = T.sk.filter((q) => !LONG.includes(q) && cdOf(g, q) <= 0 && !a.last.includes(q)); return fight(g, m, s); }
    if (T.shield && a.k >= T.shield) { near(g, m, 100); h.inv = 0.2; if (!(h.ckm.busy > 0)) cast(g, 'mate', m); return; }
    fight(g, m);
  }),
  follow: (g, T) => until(g, () => rtNow(me(g)) !== T, () => {
    const h = me(g), a = h.rtRun.a, m = foes(g).find((q) => a.v[q.rti] !== 2); if (!m) return; h.inv = 0.2;
    if (a.v[m.rti] !== 1) { put(g, m.x - 70, m.y); if (T.by && !(h.ckm.busy > 0)) cast(g, T.by, m); return; }
    const dx = T.dest[0] - h.x, dy = T.dest[1] - h.y, d = Math.hypot(dx, dy); if (d > 6) put(g, h.x + dx / d * Math.min(d, 5), h.y + dy / d * Math.min(d, 5));
  }),
  path: (g, T) => until(g, () => rtNow(me(g)) !== T, () => put(g, ...DOORS[me(g).rtRun.a.v.indexOf(0)]), 10),
  cross: (g, T) => { put(g, 500, 760); until(g, () => rtNow(me(g)) !== T, () => {
    const h = me(g), next = T.gaps.find(([x0]) => x0 > h.x - 5); h.inv = 0.2;
    if (T.pass === 'cloud') { if (h.wk.act?.k === 'cloud') { h.x += 9; return; } if (next && next[0] - h.x < 60) { if (cdOf(g, 'cloud') <= 0) cast(g, 'cloud', { x: h.x + 300, y: h.y }); return; } h.x += 6; return; }
    if (next && next[0] - h.x < 90) { if (!(h.ckm.busy > 0) && (cdOf(g, 'castle') <= 0 || h.ckm.castle)) cast(g, 'castle', { x: next[1] + 90, y: h.y }); return; }
    if (!h.ckm.move) h.x += 6;
  }, 60); },
  lure: (g, T) => { until(g, () => { const a = me(g).rtRun?.a; return !a || (a.v[0] > 0 && a.v[1] > 0); }, () => { const h = me(g), a = h.rtRun.a, i = a.v[0] > 0 ? 1 : 0; h.inv = 0.2; if (!h.wk.act) { put(g, T.keepers[i][0] - 200, T.keepers[i][1]); cast(g, 'clone', { x: T.keepers[i][0], y: T.keepers[i][1] }); } }, 60); put(g, ...T.gate); run(g, 0.2); },
  flee: (g, T) => until(g, () => rtNow(me(g)) !== T, () => { const m = foes(g).sort((a, b) => a.x - b.x)[0]; if (m) fight(g, m); else me(g).x += 6; }, 90),
  clones: (g, T) => until(g, () => rtNow(me(g)) !== T, () => { const m = foes(g).find((q) => q.rtf === 1); if (m) fight(g, m); }, 60),
  guard: (g, T) => until(g, () => rtNow(me(g)) !== T, () => { const a = me(g).rtRun.a; if (a && a.at.length && a.at[0].warn - a.at[0].t < 0.12 && !me(g).wk?.act && !me(g).hr?.act) cast(g, T.skill, foes(g)[0]); }, 60),
  break: (g, T) => until(g, () => rtNow(me(g)) !== T, () => fight(g, foes(g)[0])),
  cue: (g, T) => until(g, () => rtNow(me(g)) !== T, () => { if (me(g).rtRun.a.k === 1 && !me(g).hr.act) cast(g, 'draw', foes(g)[0]); }, 90),
  dodge: (g, T) => until(g, () => rtNow(me(g)) !== T, () => { me(g).inv = 0.2; }, 60),
  survive: (g, T) => until(g, () => rtNow(me(g)) !== T, () => fight(g, foes(g)[0]), T.sec + 5),
  combo: (g, T) => until(g, () => rtNow(me(g)) !== T, () => fight(g, foes(g)[0], ['draw', 'cross', 'fang', 'thunder']), 90),
  scale: (g, T) => until(g, () => rtNow(me(g)) !== T, () => fight(g, foes(g, (k, m) => k === 'scale' && m.rtf === 1)[0] || foes(g, (k) => k !== 'scale')[0])),
};
function solve(B) {                                          // 가장 짧은 풀이의 수순
  if (B.mode === 'script') return B.line.map((m) => [m[0], m[1]]);
  const L = 240, key = (s) => `${s.c}|${s.t % L}|${s.g}`; let q = [[rtBoardStart(B), []]]; const seen = new Set();
  while (q.length) { const nx = []; for (const [s, p] of q) { if (rtBoardWon(B, s)) return p;
    const tries = B.mode === 'place' ? (s.t < B.place.n ? [...s.c].map((_, i) => [-1, i]).filter(([, i]) => s.c[i] === '.') : []) : [...s.c].flatMap((ch, i) => (ch >= 'A' && ch <= 'Z' ? rtMoves(B, s, i).map((j) => [i, j]) : []));
    for (const [a, b] of tries) { const r = rtPlay(B, s, a, b); if (r.ok && !seen.has(key(r.S))) { seen.add(key(r.S)); nx.push([r.S, [...p, [a, b]]]); } } } q = nx; }
  throw new Error('풀 수 없다');
}
const stageAt = (g, k, n) => { rtStage(g, me(g), RT_STAGES.findIndex((s) => s.route === k && s.n === n)); run(g, 0.2); };

test('체스판 퍼즐 아홉은 모두 풀리고, 정원은 퀸을 내주지 않으면 풀리지 않는다', () => {
  const want = { school: 4, hall: 3, field: 10, maze: 16, church: 2, castle: 9, garden: 9, palace: 13, last: 1 };
  for (const k in RT_BOARDS) assert.equal(rtSolve(RT_BOARDS[k]), want[k], k);
  const B = RT_BOARDS.garden; let s = rtBoardStart(B); solve(B).forEach(([a, b]) => { s = rtPlay(B, s, a, b).S; });
  assert.ok(!s.c.includes('Q'));
  assert.equal(rtPlay(RT_BOARDS.school, rtBoardStart(RT_BOARDS.school), 48, 40).ok, 0);
});

test('마을 단서 — 레벨 5 로 시작해 첫 맵까지, 다시 조사해도 겹치지 않는다', () => {
  for (const k of RT_KEYS) {
    const g = world(5), h = me(g), R = RT_ROUTES[k]; h.map = RT_VILLAGE;
    for (const s of R.town) {
      put(g, ...s.at); run(g, 0.05);
      assert.ok(rtSpots(h).some((q) => q.id === s.id), `${s.id} 가 보인다`);
      if (s.board) { act(g, s.id); solve(RT_BOARDS[s.board]).forEach(([a, b]) => act(g, s.id, { op: 'mv', a, b })); act(g, s.id, 'go'); } else act(g, s.id, s.gate ? 'go' : undefined);
      if (!s.gate && !s.board) { const v = h.bag.rt[k].c; act(g, s.id); assert.equal(h.bag.rt[k].c, v); }
    }
    run(g, 0.2);
    assert.equal(h.map, R.maps[0].id, k);
    assert.ok(rtClue(h, k, 'open'));
    assert.equal(h.bag.hj.active, R.job); assert.ok(h.bag.hj.trial);
    assert.ok(!holds(h.bag, R.job));                       // 빌린 것은 보유로 세지 않는다
  }
});
test('제천대성 두 단서는 거꾸로 조사해도 된다', () => {
  const g = world(), h = me(g); h.map = RT_VILLAGE; const T = RT_ROUTES.wk.town;
  put(g, ...T[1].at); act(g, 'wk-stone'); put(g, ...T[2].at); act(g, 'wk-smith'); assert.ok(!rtClue(h, 'wk', 'shard'));
  put(g, ...T[0].at); act(g, 'wk-bell'); put(g, ...T[2].at); act(g, 'wk-smith'); assert.ok(rtClue(h, 'wk', 'shard'));
});

const only = process.env.RT_ONLY;                          // RT_ONLY=ck9 처럼 한 맵만
for (const k of RT_KEYS) for (const [mi, M] of RT_ROUTES[k].maps.entries()) test(`${k} ${mi + 1}. ${M.name} — 시험을 모두 통과한다`, { skip: only && !M.trials.some((t) => t.id.startsWith(only)) }, () => {
  const g = world(), h = me(g); stageAt(g, k, M.first);
  for (const T of M.trials) {
    assert.equal(rtNow(h), T, T.id); run(g, 0.1);
    assert.ok(h.rtRun.a, `${T.id} 시작`);
    const t0 = g.t || 0; BOT[T.k](g, T); run(g, 0.1);
    if (process.env.RT_TIME) console.log(T.id, T.k, ((g.t || 0) - t0).toFixed(1));
    assert.notEqual(rtNow(h), T, `${T.id} 통과`);
    if (h.rtRun.sc >= 0) { ack(g); run(g, 0.1); }
  }
  const nx = RT_ROUTES[k].maps[mi + 1];
  if (nx) { put(g, ...M.next); act(g, `${M.id}:next`); run(g, 0.1); assert.equal(h.map, nx.id); }
  else {
    put(g, ...RT_HEIRS[k].at); act(g, `${M.id}:heir`); assert.equal(h.rtRun.R[2], 1);
    act(g, `${M.id}:heir`, 'yes'); run(g, 0.2);
    assert.equal(h.map, RT_VILLAGE); assert.ok(holds(h.bag, RT_ROUTES[k].job)); assert.equal(h.bag.rt[k].z, 1);
  }
});

test('나가거나 쓰러지면 — 빌린 기술은 남지 않고, 끝낸 시험 다음부터 이어 간다', () => {
  const g = world(), h = me(g); stageAt(g, 'bd', RT_ROUTES.bd.maps[5].first);
  const T = rtNow(h); BOT.cue(g, T); run(g, 0.2); assert.equal(rtNow(h).id, 'bd6b');
  h.hp = 1; g.mobs.length && (h.inv = 0); run(g, 0.05);
  until(g, () => h.rtRun.fail.bd6b > 0, () => { h.hp = Math.min(h.hp, 1); }, 20);
  assert.equal(rtNow(h).id, 'bd6b'); assert.ok(h.hp > 1); assert.equal(h.map, 'bd_seven');
  put(g, 100, 800); act(g, 'bd_seven:out'); run(g, 0.2);
  assert.equal(h.map, RT_VILLAGE); assert.ok(!h.bag.hj); assert.equal(h.hr, null); assert.ok(!g.mobs.some((m) => m.rt));
  put(g, ...RT_ROUTES.bd.town[3].at); act(g, 'bd-gate', 'go'); run(g, 0.2); assert.equal(h.map, 'bd_seven'); assert.equal(rtNow(h).id, 'bd6b');
});
test('흑룡 — 사람을 바라보며 따라오고, 큰 공격 사이에 평타를 친다. 평타는 피해도 사슬이 드러나지 않는다', () => {
  const g = world(), h = me(g); rtStage(g, h, RT_STAGES.findIndex((s) => s.name === 'bd 흑룡 결전')); run(g, 0.2); assert.equal(rtNow(h).id, 'bd8c');
  const m = foes(g, (k) => k === 'dragon')[0], d = () => Math.hypot(h.x - m.x, (h.y - m.y) / 0.78); let taps = 0, big = 0, seen = new Set();
  put(g, 1700, 1100); const far0 = d();
  run(g, 3, () => { h.inv = 0; h.hp = h.max; }); assert.ok(d() < far0 && d() < 420, `따라온다 ${far0} → ${d()}`); assert.equal(m.ax, h.x < m.x ? -1 : 1);
  run(g, 24, () => { h.hp = h.max; const a = h.rtRun.a; for (const q of a.at) if (!seen.has(q)) { seen.add(q); if (q.tap) taps++; else big++; } if (a.at.some((q) => q.tap && q.warn - q.t < 0.05)) { h.inv = 0.2; a.x = 0; } if (a.at.length === 0 && !m.run) assert.ok(d() < 700); });
  assert.ok(taps >= 3 && big >= 3, `평타 ${taps} · 큰 공격 ${big}`);
  // 평타만 피했을 때
  const a = h.rtRun.a; a.at = []; a.x = 0; m.cd = 99; a.tap = 0; m.wind = 0; m.run = null; put(g, m.x + 150, m.y);
  run(g, 1, () => { h.inv = 0.2; }); assert.equal(a.x, 0);
});
test('흑룡의 돌진 — 화면 끝에서 가로지르고, 머리가 지나는 순간에 맞는다', () => {
  const g = world(), h = me(g); stageAt(g, 'bd', RT_ROUTES.bd.maps[7].first); assert.equal(rtNow(h).id, 'bd8a');
  put(g, 1000, 900); const m = foes(g, (k) => k === 'dragon')[0]; h.inv = 0; h.hp = h.max; let hit = 0, was = h.hp;
  run(g, 5, () => { h.inv = 0; if (!hit && h.hp < was) hit = Math.abs(m.x - h.x); was = h.hp; });
  assert.ok(hit > 0 && hit < 200, `맞은 순간 머리와의 거리 ${hit}`);
});
// 12월 31일 사용자가 찾은 버그 — 체크메이트가 표식을 먼저 지워 마무리 타격이 룩 대장의 갑옷에 막혔다
test('둘째 판 — 체크메이트 마무리가 룩 대장의 갑옷을 뚫고, 남은 체크 시간 동안 갑옷이 벌어져 있다', () => {
  for (const left of [5, 0.2]) {                             // 0.2 — 체크가 끝나기 직전에 두 번째 기술이 맞은 때
    const g = world(), h = me(g); stageAt(g, 'ck', RT_ROUTES.ck.maps[8].first); BOT.board(g, rtNow(h)); ack(g); run(g, 0.1); assert.equal(rtNow(h).id, 'ck9b');
    const m = foes(g, (k) => k === 'captain')[0], K = { t: 0, gap: 0, mg: 0, king: 0, by: new Set(['rook']) };
    near(g, m); cast(g, 'pawn', m); m.ckMk = { 0: K };
    const tick = () => { h.inv = 0.2; h.hp = h.max; if (!K.mg) K.t = left; }, step = () => { const was = m.hp; tick(); rpgStep(g, DT); return was - m.hp; };
    h.ckm.seen.add(m); let n = 0; while (!K.mg && n++ < 90) step();
    assert.ok(K.mg > 0, '체크메이트가 났다'); assert.equal(K.t, 0);
    let blow = 0; for (let i = 0; i < 15; i++) blow = Math.max(blow, step());
    assert.ok(blow > 0, `마무리 피해 ${blow}`);
    run(g, 1, tick); assert.equal(m.rtf, left > 2 ? 1 : 0);   // 남은 체크만큼만 더 벌어져 있다
    run(g, 5, tick); assert.equal(m.rtf, 0);
  }
});
test('빌리지 않은 기술은 쓸 수 없다 · 두 번 실패하면 단서가 뜬다', () => {
  const g = world(), h = me(g); stageAt(g, 'ck', RT_ROUTES.ck.maps[2].first);
  assert.ok(!(h.ckm?.cd?.queen > 0)); cast(g, 'queen'); run(g, 0.1); assert.ok(!(h.ckm.cd.queen > 0));
  assert.equal(rtView(h).hint, 0);
  put(g, ...rtNow(h).at); act(g, 'ck3a:0', { op: 'mv', a: 43, b: 0 }); act(g, 'ck3a:0', { op: 'mv', a: 43, b: 0 });
  assert.equal(rtView(h).hint, 1);
});
test('정해신침의 파편 — 30번 실패하면 31번째는 확정, 실패 수는 저장된다', () => {
  const g = world(), h = me(g); g.rtRand = () => 0.99; stageAt(g, 'wk', RT_ROUTES.wk.maps[4].first);
  const down = () => { until(g, () => foes(g).length, null, 5); const m = foes(g)[0]; m.hp = 1; until(g, () => !foes(g).includes(m), () => fight(g, m), 20); };
  down(); assert.equal(h.bag.rt.wk.n, 1); assert.equal(rtNow(h).id, 'wk5a');
  assert.equal(cleanRt(h.bag.rt).wk.n, 1);
  h.bag.rt.wk.n = RT_SHARD.sure; down(); run(g, 0.1); assert.equal(rtNow(h).id, 'wk5b'); assert.ok(!h.bag.rt.wk.n);
});
test('유일 자리 — 다른 사람이 가졌으면 통과 기록만 남는다', (t) => {
  const was = RT_ROUTE.live; RT_ROUTE.live = true; t.after(() => { RT_ROUTE.live = was; });   // 실제 게임처럼(g.test 0)
  const g = world(), h = me(g); stageAt(g, 'ck', RT_ROUTES.ck.trials.length);
  g.test = 0; g.server = 1; g.hjOff = 0;
  put(g, ...RT_HEIRS.ck.at); act(g, 'ck_last:heir', 'yes'); run(g, 0.1);
  assert.deepEqual(g.hjq.map((q) => q.id), ['checkmater']);
  h.hjr = { id: 'checkmater', ok: false, err: 'taken' }; run(g, 0.1);
  assert.equal(h.rtRun.R[1], 4); assert.ok(!holds(h.bag, 'checkmater')); assert.equal(rtStep(h, 'ck'), RT_ROUTES.ck.trials.length);
  act(g, 'ck_last:heir', 'yes'); run(g, 0.1); h.hjr = { id: 'checkmater', ok: true }; run(g, 0.1); assert.ok(holds(h.bag, 'checkmater'));
});
test('저장 값 정리 · 화면 저장으로 진행을 만들 수 없다 · 닫힌 맵', () => {
  assert.equal(cleanRt(null), null); assert.equal(cleanRt({ ck: { at: 'nope' } }), null);
  assert.deepEqual(cleanRt({ ck: { c: 99, at: 'ck1a', n: 999 } }), { ck: { c: 7, at: 'ck1a', n: 30 } });
  assert.ok(!protectRt({ bag: { rt: { ck: { at: 'ck9d' } } } }, { bag: {} }).bag.rt);
  assert.deepEqual(protectRt({ bag: {} }, { bag: { rt: { wk: { c: 1 } } } }).bag.rt, { wk: { c: 1 } });
  const g = world(), h = me(g); h.map = 'ck_last'; run(g, 0.1); assert.equal(h.map, 'plaza');
});
test('손님 화면 — 스냅샷으로 시험 상태와 적이 넘어간다', () => {
  const g = world(), h = me(g); stageAt(g, 'ck', RT_ROUTES.ck.maps[2].first); BOT.board(g, rtNow(h)); run(g, 0.1); ack(g); run(g, 0.3);
  assert.equal(rtNow(h).id, 'ck3b'); assert.ok(foes(g).length);
  const c = makeWorld(); c.mySeat = 0; rpgApply(c, JSON.parse(JSON.stringify(rpgPack(g))));
  assert.equal(rtView(c.heroes[0]).a.id, rtNow(h).id);
  assert.equal(c.mobs.filter((m) => m.rt).length, foes(g).length);
});
