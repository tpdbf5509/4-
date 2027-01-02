/* 심연의 탑 카드 200종 — 카드마다 실제 전투 함수로 잰 값과 카드에 적힌 값을 견준다.
   CHECK[번호] = (v 카드 수치, c 그 등급의 카드 묶음, t 등급) => [[무엇, 잰 값, 기대 값, 허용 오차?], …]
   abyss-cards-effects.test.mjs 가 브론즈 · 골드 · 다이아를 모두 돌리고, `node tools/abyss-cards-checks.mjs` 는 검증 목록(마크다운)을 찍는다 */
import { lab, fill, send, HP } from './abyss-lab.mjs';
import { highEngine, rpgStep, rpgDash, rpgPack, abyssPlace, physMul } from '../src/game/rpg.js';
import { ABYSS, SHARD, floorTime } from '../src/game/abyssData.js';
import { CARDS, CARD_BY_N, GRACE, cardText } from '../src/game/abyssCardData.js';
import { acChoose, acSkillCd, acDashCd, acDashDist, acSpeedMul, acFly, acCc, acEnd, acShieldSum, acFloorShards, acKeepShards, acOnKill, acStun, acDot, acHealed, acNext } from '../src/game/abyssCards.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { matCount } from '../src/game/shop.js';
import { duelShield } from '../src/game/duelBalance.js';

/* ── 도구 ── */
const rnd0 = Math.random;
let R = 0.999;                                    // 지금 난수 — 0.999 면 확률 효과 · 치명타가 나지 않는다
export function withRandom(r, fn) { const was = R, f = Math.random; R = r; Math.random = () => R; try { return fn(); } finally { R = was; Math.random = f; } }
const W = { job: 'warrior' }, A = { job: 'archer' }, M = { job: 'mage' };
export function arena(who, cards = {}, n = 1) {
  const L = lab(...(Array.isArray(who) ? who : [who]));
  L.g.heroes.forEach((h, i) => { if (!h) return; h.x = 500 + i * 30; h.y = 560; h.auto = false; L.pin(h, h.x, h.y); });
  L.cards(cards);
  L.h.ac.t.ft = 15; L.h.ac.t.hurtT = 5;            // 층 시작 · 피격 조건이 꺼진 때에서 잰다
  const step = L.step; L.step = (dt) => { L.h.calm = 0; step(dt); L.h.calm = 0; };   // 자연 회복은 끈다 — 카드 회복만 잰다
  L.run = (t, dt = 0.02) => { for (let i = 0; i < Math.round(t / dt); i++) L.step(dt); };
  L.step(0.02); L.step(0.02); Object.assign(L.h.ac.t, { walk: 0, moveT: 0, agile: 0, nextCharged: 0 }); L.h.ac.t.ft = 15; L.h.ac.t.hurtT = 5;
  L.m = n ? L.mob(90) : null;
  L.basic = (k = 1) => { let s = 0; for (let i = 0; i < k; i++) { const b = L.m.hp; L.h.cd = 0; L.h.dir = 1; L.h.fire = true; L.step(0.02); L.h.fire = false; L.cdNow = L.h.cd; L.h.cd = 99; L.run(L.h.job === 'warrior' ? 0.06 : 0.5); s = b - L.m.hp; } return s; };
  // 상점 스킬 — 강타(한 명) · 마력 폭발(둘레). cd 를 걸지 않고 다시 쓸 수 있게 대기를 비운다
  L.skill = (id = 'smash', k = 1) => { let s = 0; for (let i = 0; i < k; i++) { const b = L.m.hp; L.ready(); L.h.bag.ks = { job: id.startsWith('j_') ? id : '', g: [id] }; L.input('use', id, [L.h.x + 90, L.h.y]); L.cdSk = L.h.scd[id]; L.run(0.5); s = b - L.m.hp; } return s; };
  L.ready = () => { for (const q in L.h.scd || {}) L.h.scd[q] = 0; L.h.sk = 0; if (L.h.cdSeen) for (const q in L.h.cdSeen) L.h.cdSeen[q] = 0; };
  L.hurt = (raw, src = L.m, kind) => { const b = L.h.hp; L.h.inv = 0; L.h.hp = b; highEngine.hurtHero(L.g, L.h, raw, src, kind); return b - L.h.hp; };
  return L;
}
const ratio = (a, b) => (a / b - 1) * 100;
const memo = new Map();
const once = (k, fn) => { if (!memo.has(k)) memo.set(k, fn()); return memo.get(k); };
/* 피해 배율(%) — 같은 상황을 카드 없이 · 카드 들고 한 번씩. kind "b" 평타 · "s" 강타. set 은 상황 만들기 */
function dmg(c, kind = 'b', set = () => {}, { who = W, id = 'smash' } = {}) {
  const go = (cards) => { const L = arena(who, cards); set(L); return kind === 'b' ? L.basic() : L.skill(id); };
  return ratio(go(c), go({}));
}
const more = (what, c, v, kind, set, o) => [what, dmg(c, kind, set, o), v, 0.25];
const none = (what, c, kind, set, o) => [what, dmg(c, kind, set, o), 0, 0.05];
// 받는 피해 배율(%)
function took(c, kind, set = () => {}, raw = 500) {
  const go = (cards) => { const L = arena(W, cards); set(L); return L.hurt(raw, L.src || L.m, kind); };
  return ratio(go(c), go({}));
}
const less = (what, c, v, kind, set) => [what, took(c, kind, set), v, 0.3];
// 치명타 확률 · 피해(%p) — 난수를 움직여 치명타가 나기 시작하는 자리를 찾는다
function critAt(c, kind, set = () => {}) {
  const L = arena(W, c); set(L);
  const hit = (r) => withRandom(r, () => { const k = kind === 'b' ? L.basic() : L.skill(); set(L); return k; });
  const base = hit(0.999);
  let lo = 0, hi = 0.999;
  for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2; if (hit(mid) > base * 1.2) lo = mid; else hi = mid; }
  return lo * 100;
}
const crit = (what, c, v, kind, set) => [what, critAt(c, kind, set) - critAt({}, kind, set), v, 0.1];
function cdmgOf(c, kind) { const L = arena(W, c), f = () => (kind === 'b' ? L.basic() : L.skill()), n = f(); return (withRandom(0, f) / n) * 100; }
const cdmg = (what, c, v, kind) => [what, cdmgOf(c, kind) - cdmgOf({}, kind), v, 0.3];
// 공격 속도 — 평타 뒤 걸린 대기의 비율
function aspd(c, set = () => {}) { const go = (cards) => { const L = arena(W, cards); set(L); L.basic(); return L.cdNow + 0.02; }; return ratio(go({}), go(c)); }
// 평타가 닿는 끝(px) — 전사는 둘레 반경, 궁수는 사거리
function reach(who, c) {
  const L = arena(who, c); L.m.rad = 0;
  let lo = 40, hi = 900;
  while (hi - lo > 0.5) { const mid = (lo + hi) / 2; L.pin(L.m, L.h.x + mid, L.h.y); L.m.x = L.h.x + mid; if (L.basic() > 0) lo = mid; else hi = mid; }
  return lo;
}
const hurtT = (s) => (L) => { L.h.ac.t.hurtT = s; };
const heal = (c, set, t = 0.02) => { const L = arena(W, c); L.h.hp = L.h.max * 0.5; set?.(L); const b = L.h.hp; L.run(t); return ((L.h.hp - b) / L.h.max) * 100; };
// 카드 회복(생명 수확 63 다이아 2%)이 실제로 준 몫 — 받는 회복량 카드를 잰다
const feed = (c, set) => { const L = arena(W, { 63: 3, ...c }); L.h.hp = L.h.max * 0.5; set?.(L); L.h.ac.t.kills = 9; const b = L.h.hp; killOne(L); return ((L.h.hp - b) / L.h.max) * 100 / 2; };
function killOne(L, extra = {}, set) { const m = L.mob(60, 0, { hp: 1, ...extra }); set?.(m); const keep = L.m; L.m = m; L.basic(); L.m = keep; L.last = m; return m; }
const withShield = (L) => { L.h.ac.sh = L.h.max * 0.2; L.h.ac.shT = 9; };
const proc1 = (c, set, L0) => { const L = L0 || arena(W, c); set?.(L); return L; };
const atkOf = (L) => 0 || once('atk' + L.h.job, () => { const q = arena({ job: L.h.job }); return q.basic(); });   // 카드 글의 「공격력」 — 평타 한 대
// 확률 p(%) — 난수가 p 바로 아래면 일어나고 바로 위면 일어나지 않는가. 맞으면 p 를 돌려준다
const chance = (p, hit) => (withRandom(p / 100 - 1e-4, hit) && !withRandom(p / 100 + 1e-4, hit) ? p : NaN);
function clear(L) { L.g.mobs.forEach((m) => { if (m.map === L.r.map) m.dead = true; }); const s = L.step; for (let i = 0; i < 3; i++) rpgStep(L.g, 0.02); return s; }
const shards = (L) => matCount(L.h.bag, SHARD);
const near = (L, n) => { for (let i = 0; i < n; i++) L.mob(-200, -60 + i * 40); };
const scd = (c, set) => { const L = arena(W, c); set?.(L); L.skill(); return L.cdSk; };

/* ── 카드마다 ── */
export const CHECK = {
  1: (v, c) => [more('평타', c, v), more('스킬', c, v, 's')],
  2: (v, c) => [['평타 간격', aspd(c), v, 0.6]],
  3: (v, c) => [['궁수 평타 사거리', ratio(reach(A, c), once('rA', () => reach(A, {}))), v, 0.4]],
  4: (v, c) => [['전사 평타 반경', ratio(reach(W, c), once('rW', () => reach(W, {}))), v, 1.3]],
  5: (v, c) => [crit('평타', c, v, 'b'), crit('스킬', c, v, 's')],
  6: (v, c) => [cdmg('평타', c, v, 'b'), cdmg('스킬', c, v, 's')],
  7: (v, c) => [more('평타', c, v), more('스킬', c, v, 's')],
  8: (v, c) => [more('평타', c, v), none('스킬에는 없음', c, 's')],
  9: (v, c) => [more('스킬', c, v, 's'), none('평타에는 없음', c)],
  10: (v, c) => [more('평타', c, v), more('스킬', c, v, 's')],
  11: (v, c) => [more('체력 가득', c, v), none('한 번 맞은 적', c, 'b', (L) => { L.m.hp -= 1e6; })],
  12: (v, c) => [more('체력 25%', c, v, 'b', (L) => { L.m.hp = HP * 0.25; }), none('체력 26%', c, 'b', (L) => { L.m.hp = HP * 0.26; })],
  13: (v, c) => [more('내 체력보다 큰 적', c, v), none('작은 적', c, 'b', (L) => { L.h.max = 1e6; L.m.hp = L.m.max = 9e5; })],
  14: (v, c) => [more('정예', c, v, 'b', (L) => { L.m.elite = 1; }), none('일반', c)],
  15: (v, c) => [more('보스', c, v, 'b', (L) => { L.m.boss = true; }), none('일반', c)],
  16: (v, c) => [more('일반', c, v), none('정예', c, 'b', (L) => { L.m.elite = 1; })],
  17: (v, c) => [more('90px', c, v, 'b', undefined, { who: A }), none('200px', c, 'b', far(200), { who: A })],
  18: (v, c) => [more('262px', c, v, 's', far(262), { who: A, id: 'j_pierce' }), none('200px', c, 's', far(200), { who: A, id: 'j_pierce' })],
  19: (v, c) => { const a = arena(W, c), b = arena(W), f = (L, n) => L.basic(n); return [['2번째', ratio(f(a, 2), f(b, 2)), v, 0.1], ['12번째(10중첩)', ratio(f(a, 10), f(b, 10)), v * 10, 0.2], ['20번째에도 10중첩', ratio(f(a, 8), f(b, 8)), v * 10, 0.2]]; },
  20: (v, c) => { const a = arena(W, c), b = arena(W); const r = [1, 2, 3, 4, 5, 6, 7].map(() => ratio(a.basic(), b.basic())); return [['6번째 평타', r[5], v, 0.3], ['5번째', r[4], 0, 0.1], ['7번째', r[6], 0, 0.1]]; },
  21: (v, c) => [more('체력 100%', c, v), none('체력 89%', c, 'b', hpAt(0.89))],
  22: (v, c) => [more('체력 30%', c, v, 'b', hpAt(0.3)), none('체력 31%', c, 'b', hpAt(0.31))],
  23: (v, c) => [more('맞은 직후', c, v, 'b', (L) => L.hurt(10)), none('5초 뒤', c)],
  24: (v, c) => [more('8초 뒤', c, v, 'b', hurtT(8)), none('5초 뒤', c)],
  25: (v, c) => [more('1마리', c, v, 'b', scan), none('2마리', c, 'b', (L) => { near(L, 1); scan(L); })],
  26: (v, c) => [more('4마리', c, v, 'b', (L) => { near(L, 3); scan(L); }), none('3마리', c, 'b', (L) => { near(L, 2); scan(L); })],
  27: (v, c) => [['처치 직후', aspd(c, (L) => killOne(L)), v, 0.6], ['6초 뒤', aspd(c, (L) => { killOne(L); L.h.ac.t.killT = 6; }), 0, 0.1]],
  28: (v, c) => [more('정예 처치 뒤', c, v, 'b', (L) => killOne(L, { elite: 1 })), none('일반 처치 뒤', c, 'b', (L) => killOne(L))],
  29: (v, c) => [more('9초', c, v, 'b', ftAt(9)), none('11초', c, 'b', ftAt(11))],
  30: (v, c) => [more('31초', c, v, 'b', ftAt(31)), none('29초', c, 'b', ftAt(29))],
  31: (v, c) => [more('둔화', c, v, 'b', st('slow')), more('직업 둔화', c, v, 'b', (L) => { L.m.ps = 5; L.m.pk = 0.5; }), none('없음', c)],
  32: (v, c) => [more('기절', c, v, 'b', st('stun')), none('없음', c)],
  33: (v, c) => [more('출혈', c, v, 'b', (L) => { L.m.acB = 5; L.m.acBd = 0; L.m.acBby = 0; }), none('없음', c)],
  34: (v, c) => [more('화상', c, v, 'b', st('burn')), none('없음', c)],
  35: (v, c) => [more('중독', c, v, 'b', st('poison')), none('없음', c)],
  36: (v, c) => [['카드 보호막', aspd(c, withShield), v, 0.6], ['직업 보호막', aspd(c, (L) => { L.h.jb = { iron: 0, ironCut: 0, sh: 500, shT: 9 }; }), v, 0.6], ['없음', aspd(c), 0, 0.1]],
  37: (v, c) => [more('철벽', c, v, 'b', (L) => { L.m.wall = 9; L.m.wallCut = 0.5; }), none('없음', c)],
  38: (v, c) => [more('스킬 뒤 첫 평타', c, v, 'b', (L) => L.skill()), none('둘째 평타', c, 'b', (L) => { L.skill(); L.basic(); })],
  39: (v, c) => [more('평타 8회 적중 뒤 스킬', c, v, 's', (L) => L.basic(8)), none('7회', c, 's', (L) => L.basic(7)), none('쓰고 난 다음 스킬', c, 's', (L) => { L.basic(8); L.skill(); })],
  40: (v, c) => [crit('체력 50%', c, v, 'b', (L) => { L.m.hp = HP * 0.5; }), crit('체력 60%', c, 0, 'b', (L) => { L.m.hp = HP * 0.6; })],
  41: (v, c) => [['최대 체력', maxUp(41, v, c), v, 0.1]],
  42: (v, c) => [less('방어력', c, (1 / (1 + v / 100) - 1) * 100)],
  43: (v, c) => [less('평범한 공격', c, -v)],
  44: (v, c) => [less('정예', c, -v, '', (L) => { L.m.elite = 1; }), less('일반', c, 0)],
  45: (v, c) => [less('수호자', c, -v, '', (L) => { L.m.boss = true; }), less('일반', c, 0)],
  46: (v, c) => [less('일반', c, -v), less('정예', c, 0, '', (L) => { L.m.elite = 1; })],
  47: (v, c) => [less('90px', c, -v), less('300px', c, 0, '', far(300))],
  48: (v, c) => [less('300px', c, -v, '', far(300)), less('90px', c, 0)],
  49: (v, c) => [less('브레스 · 독액 · 저주', c, -v, 'el'), less('다른 예고 기술', c, 0, 'sk')],
  50: (v, c) => [less('체력 30%', c, -v, '', hpAt(0.3)), less('체력 35%', c, 0, '', hpAt(0.35))],
  51: (v, c) => { const L = arena(W, c); nextFloor(L); return [['층 시작 보호막', (L.h.ac.sh / L.h.max) * 100, v, 0.1]]; },
  52: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max * 0.31; L.hurt(L.h.max * 0.05); const a = (L.h.ac.sh / L.h.max) * 100; L.h.ac.sh = 0; L.h.hp = L.h.max * 0.31; L.hurt(L.h.max * 0.05); return [['30% 아래로', a, v, 0.1], ['같은 층 두 번째', L.h.ac.sh, 0]]; },
  53: (v, c) => { const f = (k) => { const L = arena(W, { 51: 3, ...k }); nextFloor(L); return L.h.ac.sh; }, h = arena(W, c).h; return [['카드 보호막', ratio(f(c), f({})), v, 0.1], ['직업 · 방어구 보호막', ratio(duelShield(h, 1000), 1000), v, 0.1]]; },
  54: (v, c) => { const f = (k) => { const L = arena(W, { 51: 3, ...k }); nextFloor(L); return L.h.ac.shT; }; const j = (k) => { const L = arena({ hidden: 'gambler' }, k); fill(L); L.h.gm.chips = 6; L.input('hidden', { op: 'use', s: 'veil' }); return L.h.gm.sh?.dur; }; return [['카드 보호막', ratio(f(c), f({})), v, 0.4], ['직업 보호막(칩 장막)', ratio(j(c), j({})), v, 0.5]]; },
  55: (v, c) => [less('2초 멈춤', c, -v, '', (L) => { L.h.ac.t.stillT = 2; }), less('1초', c, 0, '', (L) => { L.h.ac.t.stillT = 1; })],
  56: (v, c) => [less('걷는 중', c, -v, '', (L) => { L.h.ac.t.moving = 1; }), less('제자리', c, 0)],
  57: (v, c) => [less('맞고 3초 안', c, (1 / (1 + v / 100) - 1) * 100, '', (L) => L.hurt(5)), less('4초 뒤', c, 0, '', hurtT(4))],
  58: (v, c) => [['회피율', chance(v, () => arena(W, c).hurt(500) === 0), v]],
  59: (v, c) => [['한 번에 받는 최대', (arena(W, c).hurt(1e7) / arena(W, c).h.max) * 100, v, 0.1]],
  60: (v, c) => { const L = arena(W, c); L.h.ac.t.hurtT = 5; L.h.hp = 10; L.hurt(1e7); const a = L.h.hp, b = L.h.inv; L.h.inv = 0; L.h.hp = 10; highEngine.hurtHero(L.g, L.h, 1e7, L.m); return [['남은 체력', a, 1], ['무적(초)', b, v, 0.01], ['두 번째는 쓰러짐', L.h.down > 0 ? 1 : 0, 1]]; },
  61: (v, c) => [['5초 회복', heal(c, null, 5.02), v, 0.03]],
  62: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max * 0.5; clear(L); return [['층 클리어 회복', (L.h.hp / L.h.max - 0.5) * 100, v, 0.1]]; },
  63: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max * 0.5; for (let i = 0; i < 9; i++) killOne(L); const a = L.h.hp / L.h.max; killOne(L); return [['10마리째', (L.h.hp / L.h.max - a) * 100, v, 0.03], ['9마리까지', (a - 0.5) * 100, 0, 0.03]]; },
  64: (v, c) => [['정예 처치', onKill(c, { elite: 1 }), v, 0.05], ['일반 처치', onKill(c), 0, 0.01]],
  65: (v, c) => [['보스 처치', onKill(c, { boss: true }), v, 0.05], ['일반 처치', onKill(c), 0, 0.01]],
  66: (v, c) => leech(c, v, 'b'),
  67: (v, c) => leech(c, v, 's'),
  68: (v, c) => [['카드 회복', ratio(feed(c), feed({})), v, 0.2], ['응급 처치 · 물약 · 직업 회복', ratio(acHealed(half(arena(W, c)).h, 100), 100), v, 0.1]],
  69: (v, c) => { const f = (k, ph) => { const L = half(arena(W, k)); L.h.ac.ph = ph; return acHealed(L.h, 100); }; return [['층 사이', f(c, 'next') - 100, v, 0.01], ['전투 중', f(c, 'go') - 100, 0, 0.01]]; },
  70: (v, c) => [['체력 25% · 1초', heal(c, hpAt(0.2), 1), v, 0.05], ['체력 50%', heal(c, null, 1), 0, 0.02]],
  71: (v, c) => [['6초 뒤 · 1초', heal(c, hurtT(6), 1), v, 0.05], ['3초 뒤', heal(c, hurtT(3), 1), 0, 0.02]],
  72: (v, c) => { const f = (T, kind) => { const L = half(arena(W, c)); L.h.ac.t.hurtT = T; const b = L.h.hp, d = kind === 'b' ? L.basic() : L.skill(); return ((L.h.hp - b) / d) * 100; }; const L = half(arena(W, c)); L.h.ac.t.hurtT = 1; L.m.hp = 1; const b = L.h.hp; L.basic(); return [['평타', f(1, 'b'), v, 0.05], ['스킬', f(1, 's'), v, 0.05], ['4초 뒤', f(4, 'b'), 0, 0.02], ['체력 1 남은 적', L.h.hp - b, v / 100, 0.01]]; },
  73: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max - 100; L.h.ac.sh = 0; acHealed(L.h, 600); const a = L.h.ac.sh; acHealed(L.h, 1e6); return [['넘친 500의 몫(%)', a / 5, v, 0.05], ['상한(최대 체력 %)', (L.h.ac.sh / L.h.max) * 100, 15, 0.01]]; },
  74: (v, c) => { const L = half(arena(W, c)); L.h.ac.sh = L.h.max * 0.1; L.h.ac.shT = 99; L.h.jb = { iron: 0, ironCut: 0, sh: L.h.max * 0.1, shT: 99 }; clear(L); return [['남은 보호막의 몫(%)', ((L.h.hp / L.h.max - 0.5) / 0.2) * 100, v, 0.5]]; },
  75: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max * 0.51; const d = L.h.max * 0.02; const a0 = L.h.hp; highEngine.hurtHero(L.g, L.h, d, L.m); const k = ((L.h.hp - a0) / L.h.max) * 100; const L2 = arena(W); L2.h.hp = L2.h.max * 0.51; highEngine.hurtHero(L2.g, L2.h, d, L2.m); return [['50% 아래로', k - ((L2.h.hp - a0) / L.h.max) * 100, v, 0.1]]; },
  76: (v, c) => { const f = (r) => { const L = arena(W, c); L.h.hp = L.h.max * r; return acHealed(L.h, 1) * 100 - 100; }; return [['체력 50%', f(0.5), v / 2, 0.02], ['체력 1%', f(0.01), v * 0.99, 0.02]]; },
  77: (v, c) => [['5초째 · 1초', heal(c, ftAt(5), 1), v, 0.05], ['11초째', heal(c, ftAt(11), 1), 0, 0.02]],
  78: (v, c) => { const L = half(arena(W, c)); const b = L.h.hp; L.basic(19); const a = L.h.hp; L.basic(); return [['20회 적중', ((L.h.hp - a) / L.h.max) * 100, v, 0.03], ['19회까지', ((a - b) / L.h.max) * 100, 0, 0.03]]; },
  79: (v, c) => [less('카드 회복 뒤', c, (1 / (1 + v / 100) - 1) * 100, '', (L) => { L.h.ac.t.healT = 0; }), less('4초 뒤', c, 0, '', (L) => { L.h.ac.t.healT = 4; })],
  80: (v, c) => { const L = arena(W, { ...c, 53: 3 }); const a = []; for (let i = 0; i < 8; i++) { L.h.hp = L.h.max; L.h.ac.shT = 99; L.run(5.06); a.push((L.h.ac.sh / L.h.max) * 100); } const L2 = arena(W, c); L2.h.hp = L2.h.max; L2.run(5.06); return [['5초마다', (L2.h.ac.sh / L2.h.max) * 100, v, 0.05], ['상한(보호막 +20% 를 들어도)', a.at(-1), v * 5, 0.05]]; },
  81: (v, c) => [['걷는 속도', walk(c), v, 0.3]],
  82: (v, c) => [['대시 거리', ratio(dash(c), dash({})), v, 1]],
  83: (v, c) => [['대시 대기', ratio(dashCd(c), dashCd({})), -v, 0.3]],
  84: (v, c) => { const L = arena(W, {}); L.h.ac.q = 1; L.h.ac.o = [84]; L.h.ac.ok = 0; acChoose(L.g, L.h, 'card', 0); const n = L.h.ac.ch; L.h.ac.c = { ...c }; L.h.ac.ch = 0; L.h.ac.t.chT = 0; L.run(v - 0.1); const a = L.h.ac.ch; L.run(0.2); return [['고르면 여분 하나', n, 1], [`${v}초 전`, a, 0], [`${v}초 뒤`, L.h.ac.ch, 1]]; },
  85: (v, c) => [['대시 뒤', chance(v, () => { const L = arena(W, c); L.h.ac.t.dashT = 1; return L.hurt(500) === 0; }), v], ['3초 뒤', withRandom(0.001, () => { const L = arena(W, c); L.h.ac.t.dashT = 3; return L.hurt(500) === 0 ? 1 : 0; }), 0]],
  86: (v, c) => [more('대시 뒤 첫 평타', c, v, 'b', dashed), none('둘째 평타', c, 'b', (L) => { dashed(L); L.basic(); }), more('빈 자동 공격 시도 뒤에도 남음', c, v, 'b', (L) => { dashed(L); idle(L, 0.5); })],
  87: (v, c) => [['체력 30%', ratio(acSpeedMul(hpAt(0.3)(arena(W, c)).h), 1), v, 0.01], ['체력 31%', ratio(acSpeedMul(hpAt(0.31)(arena(W, c)).h), 1), 0, 0.01]],
  88: (v, c) => { const L = arena(W, c); killOne(L); const a = acSpeedMul(L.h); L.h.ac.t.killT = 3.1; return [['처치 직후', ratio(a, 1), v, 0.01], ['3초 뒤', ratio(acSpeedMul(L.h), 1), 0, 0.01]]; },
  89: (v, c) => { const f = (t) => { const L = arena(W, c); ftAt(t)(L); return ratio(acSpeedMul(L.h), 1); }; return [['7초', f(7), v, 0.01], ['9초', f(9), 0, 0.01]]; },
  90: (v, c) => [['둔화', ratio(acCc(arena(W, c).h, { slow: 2 }).slow, 2), -v, 0.01]],
  91: (v, c) => { const q = acCc(arena(W, c).h, { stun: 2, bind: 2, air: 2 }); return [['기절', ratio(q.stun, 2), -v, 0.01], ['속박', ratio(q.bind, 2), -v, 0.01]]; },
  92: (v, c) => [['밀치기', ratio(acCc(arena(W, c).h, { kb: [1, 0, 100] }).kb[2], 100), -v, 0.01]],
  93: (v, c) => [['스킬 대기', ratio(scd(c), scd({})), -v, 0.1]],
  94: (v, c) => [['평타 간격', aspd(c), v, 0.6]],
  95: (v, c) => [['걷는 중', aspd(c, (L) => { L.h.ac.t.moving = 1; L.pin(L.h, L.h.x, L.h.y); L.h.ac.t.px = L.h.x - 9; }), v, 0.6], ['제자리', aspd(c), 0, 0.1]],
  96: (v, c) => { const f = (k) => { const L = arena(W, k), b = L.h.coins; killOne(L); return L.h.coins - b; }; return [['처치 코인', ratio(f(c), f({})), v, 1]]; },
  97: (v, c) => [less('예고 기술', c, -v, 'sk'), less('평범한 공격', c, 0)],
  98: (v, c) => [['3초 걸은 뒤', ratio(scd(c, (L) => { L.h.ac.t.agile = 0; walkFor(L, 3.1); }), scd({})), -v, 0.1], ['1초', ratio(scd(c, (L) => walkFor(L, 1)), scd({})), 0, 0.1], ['한 번 쓰면 끝', ratio(scd(c, (L) => { walkFor(L, 3.1); L.skill(); }), scd({})), 0, 0.1]],
  99: (v, c) => [['대시 무적으로 피함', aspd(c, (L) => { L.h.dashCd = 0; rpgDash(L.g, 0, [1, 0]); L.step(0.02); highEngine.hurtHero(L.g, L.h, 500, L.m); L.run(0.4); L.h.inv = 0; L.h.dash = 0; L.h.x = 500; L.h.y = 560; }), v, 0.8], ['확률 회피', aspd({ 58: 3, ...c }, (L) => withRandom(0, () => L.hurt(500))), v, 0.8], ['피한 것이 없음', aspd(c, dashed), 0, 0.1]],
  100: (v, c) => [less('대시 뒤 · 300px', c, -v, '', (L) => { far(300)(L); L.h.ac.t.dashT = 1; }), less('대시 뒤 · 90px', c, 0, '', (L) => { L.h.ac.t.dashT = 1; })],
  101: (v, c) => [['스킬 대기', ratio(scd(c), scd({})), -v, 0.1]],
  102: (v, c) => [['마력 폭발 반경', ratio(skReach('burst', c), skReach('burst', {})), v, 1]],
  103: (v, c) => [['강화 마법진 시간', zone(c), v, 0.5]],
  104: (v, c) => [['관통 화살 길이', ratio(skReach('j_pierce', c, A), skReach('j_pierce', {}, A)), v, 1]],
  105: (v, c) => [['날아가는 시간', ratio(1 / acFly(arena(A, c).h), 1), v, 0.01], ['실제 궁수 화살', ratio(1 / flight(c), 1 / flight({})), v, 2.5]],
  106: (v, c) => { const f = (dx, dy) => { const L = arena(A, c), q = L.mob(dx, dy); L.basic(); return (L.lost(q) / L.lost(L.m)) * 100; }; return [['뒤의 적', f(190, 0), v, 0.1], ['반대쪽 적', f(-120, 0), 0], ['옆의 적', f(90, 90), 0]]; },
  107: (v, c) => { const f = (hp, n) => { const L = arena(W, c), q = L.mob(190, 0); if (n) L.mob(95, 10); if (hp) L.m.hp = hp; const d = once('sm', () => arena(W).skill()); L.skill(n ? 'burst' : 'smash'); return (L.lost(q) / d) * 100; }; return [['한 명만 맞힘', f(), v, 0.2], ['첫 대상이 쓰러져도', f(1), v, 0.2]]; },
  108: (v, c) => { const L = arena(W, c), q = L.mob(200, 0); L.skill(); return [['옆의 적', (L.lost(q) / L.lost(L.m)) * 100, v, 0.1]]; },
  109: (v, c) => [crit('스킬', c, v, 's'), crit('평타에는 없음', c, 0, 'b')],
  110: (v, c) => [cdmg('스킬', c, v, 's'), cdmg('평타에는 없음', c, 0, 'b')],
  111: (v, c) => { const L = arena(W, c); L.h.sk = 10; L.h.scd = { smash: 10 }; nextFloor(L, true); return [['남은 대기', ratio(L.h.scd.smash, L.left), -v, 0.6]]; },
  112: (v, c) => { const f = (k) => { const L = arena(W, k); L.h.scd = { smash: 10, burst: 5 }; killOne(L); return [L.h.scd.smash, L.h.scd.burst]; }, a = f(c), b = f({}); return [['가장 긴 대기(초)', b[0] - a[0], v, 0.001], ['다른 대기', b[1] - a[1], 0, 0.001]]; },
  113: (v, c) => { const f = (k) => { const L = arena(W, k); L.h.scd = { smash: 10 }; killOne(L, { elite: 1 }); return L.h.scd.smash; }; return [['남은 대기', ratio(f(c), f({})), -v, 0.2]]; },
  114: (v, c) => { const L = arena(W, c); L.h.scd = { smash: 10 }; L.h.hp = L.h.max * 0.31; L.hurt(L.h.max * 0.05); const a = L.h.scd.smash; L.h.scd.smash = 10; L.h.hp = L.h.max * 0.31; L.hurt(L.h.max * 0.05); return [['30% 아래로', ratio(a, 10), -v, 0.1], ['같은 층 두 번째', ratio(L.h.scd.smash, 10), 0, 0.1]]; },
  115: (v, c) => { const a = arena(W, c), b = arena(W), r = [1, 2, 3, 4, 5, 6, 7].map(() => ratio(a.skill(), b.skill())); const o = ratio(burst(a), burst(b)); return [['두 번째', r[1], v, 0.1], ['일곱 번째(상한)', r[6], v * 5, 0.2], ['다른 스킬', o, 0, 0.1]]; },
  116: (v, c) => { const f = (k) => { const L = arena(W, k); L.skill(); return L.skill('burst'); }, s = (k) => { const L = arena(W, k); return L.skill('smash', 2); }; return [['다른 스킬로 이음', ratio(f(c), f({})), v, 0.1], ['같은 스킬', ratio(s(c), s({})), 0, 0.1]]; },
  117: (v, c) => [['한 명만 맞힘', ratio(arena(W, c).skill(), arena(W).skill()), v, 0.1], ['둘을 맞힘', (() => { const f = (k) => { const L = arena(W, k); L.mob(60, 20); return L.skill('burst'); }; return ratio(f(c), f({})); })(), 0, 0.1]],
  118: (v, c) => { const f = (k, n) => { const L = arena(W, k); for (let i = 1; i < n; i++) L.mob(50 + i * 15, 10); L.ready(); L.h.bag.ks = { job: '', g: ['burst'] }; L.input('use', 'burst'); L.run(0.5); return L.h.scd.burst; }, u = (k) => { const L = arena(W, k); for (let i = 1; i < 4; i++) L.mob(50 + i * 15, 10); L.h.sk = 0; L.input('skill'); const full = L.h.sk; L.run(0.5); return [L.h.sk, full]; }; const full = once('bcd', () => { const L = arena(W); L.ready(); L.h.bag.ks = { job: '', g: ['burst'] }; L.input('use', 'burst'); return L.h.scd.burst; }); const [a] = u(c), [b] = u({}); const uf = once('ucd', () => { const L = arena(W); L.h.sk = 0; L.input('skill'); return L.h.sk; }); return [['4명 · 마력 폭발', ((f({}, 4) - f(c, 4)) / full) * 100, v, 0.3], ['3명', f({}, 3) - f(c, 3), 0, 0.01], ['4명 · 필살기', ((b - a) / uf) * 100, v, 0.3]]; },
  119: (v, c) => { const L = arena(W, c), q = L.mob(150, 0), z = L.mob(190, 0); L.skill(); return [['둘레의 적', (L.lost(q) / L.lost(L.m)) * 100, v, 0.1], ['80px 밖', L.lost(z), 0], ['맞은 적에게는 없음', ratio(L.lost(L.m), once('sm', () => arena(W).skill())), 0, 0.1]]; },
  120: (v, c) => { const f = (k, T, kind) => { const L = arena(W, k); L.skill(); L.run(0.1); L.ready(); L.h.sk = 0; L.run(T, 0.05); if (kind) { const b = L.m.hp; L.input('skill'); L.run(0.5); return b - L.m.hp; } return L.skill(); }; return [['강타 6초 아낌', ratio(f(c, 6), f({}, 6)), v, 0.1], ['강타 3초', ratio(f(c, 3), f({}, 3)), 0, 0.1], ['필살기 6초 아낌', ratio(f(c, 6, 1), f({}, 6, 1)), v, 0.1]]; },
  121: (v, c) => dot(v, c, 'burn', 3, 10),
  122: (v, c) => dot(v, c, 'poison', 5, 10),
  123: (v, c) => { const L = arena(W, c); withRandom(0, () => L.basic()); return [['출혈 시간', L.m.acB, 3, 0.1], ['출혈 총피해(공격력 %)', ((L.m.acBd * 3) / atkOf(L)) * 100, v, 0.2]]; },
  124: (v, c) => [['확률', chance(v, () => { const L = arena(W, c); L.basic(); return L.m.slow > 1.5; }), v], ['시간', withRandom(0.001, () => { const L = arena(W, c); L.basic(); return L.m.slow; }), 2, 0.1]],
  125: (v, c) => [['확률', chance(v, () => { const L = arena(W, c); L.basic(); return L.m.stun > 0.2; }), v], ['시간', withRandom(0.001, () => { const L = arena(W, c); L.basic(); return L.m.stun; }), 0.5, 0.1]],
  126: (v, c) => { const f = (k) => { const L = arena({ job: 'mage', elem: 'flame' }, k); L.basic(); return L.m.bdps; }, q = (k) => { const L = arena(W, { 121: 3, ...k }); withRandom(0.05, () => L.basic()); return L.m.bdps; }; return [['화염 원소 평타', ratio(f(c), f({})), v, 0.2], ['불씨 카드', ratio(q(c), q({})), v, 0.2]]; },
  127: (v, c) => { const q = (k) => { const L = arena(W, { 122: 3, ...k }); withRandom(0.09, () => L.basic()); return L.m.pdps; }; return [['맹독 카드', ratio(q(c), q({})), v, 0.2]]; },
  128: (v, c) => { const q = (k) => { const L = arena(W, { 123: 3, ...k }); withRandom(0, () => L.basic()); return L.m.acBd; }; return [['톱니 칼날 카드', ratio(q(c), q({})), v, 0.2]]; },
  129: (v, c) => { const q = (k) => { const L = arena(W, { 124: 3, ...k }); withRandom(0.09, () => L.basic()); return L.m.slow + 0.02 * 4; }, f = (k) => { const L = arena({ job: 'mage', elem: 'frost' }, k); L.basic(); return L.m.slow; }; return [['서리 손길 카드', ratio(q(c), q({})), v, 1.5], ['얼음 원소 평타', ratio(f(c) + 0.3, f({}) + 0.3), v, 1]]; },
  130: (v, c) => [['직업 · 무기 기절', ratio(acStun(arena(W).g, arena(W, c).h, { dg: 1 }, 1), 1), v, 0.01], ['충격 타격 카드', (() => { const q = (k) => { const L = arena(W, { 125: 3, ...k }); withRandom(0.04, () => L.basic()); return L.m.stun + 0.08; }; return ratio(q(c), q({})); })(), v, 3]],
  131: (v, c) => { const q = (k) => { const L = arena(W, { 123: 3, ...k }); withRandom(0, () => L.basic()); return [L.m.acB + 0.08, L.m.acBd]; }, a = q(c), b = q({}); return [['출혈 시간', ratio(a[0], b[0]), v, 1], ['초당 피해 유지', ratio(a[1], b[1]), 0, 0.01]]; },
  132: (v, c) => [more('화상 하나', c, v, 'b', st('burn')), more('직업 둔화', c, v, 'b', (L) => { L.m.ps = 5; L.m.pk = 0.5; }), none('없음', c)],
  133: (v, c) => [more('화상 + 중독', c, v, 'b', (L) => { st('burn')(L); st('poison')(L); }), none('하나', c, 'b', st('burn'))],
  134: (v, c, t) => { const L = arena(W, c), q = [L.mob(120), L.mob(100, 30), L.mob(60, 60)]; killOne(L, {}, (m) => { acDot(m, 'poison', 0, 5, 100); }); const on = [...q, L.m].filter((m) => m.poison > 0); return [['옮은 수', on.length, v], ['독 피해 몫(%)', on[0].pdps, [60, 75, 100][t - 1], 0.01]]; },
  135: (v, c) => { const L = arena(W, c); const q = L.mob(-100, 0), m = L.mob(20, 0, { hp: 1 }); acDot(m, 'burn', 0, 5, 0); acOnKill(L.g, m, 0, [L.h]); return [['둘레 폭발(공격력 %)', (L.lost(q) / atkOf(L)) * 100, v, 0.3]]; },
  136: (v, c) => { const L = arena(W, c); killOne(L, {}, (m) => { acDot(m, 'bleed', 0, 3, 100); }); return [['옮은 출혈 몫(%)', L.m.acBd, v, 0.01]]; },
  137: (v, c) => { const f = (k) => withRandom(0, () => { const L = arena(W, k); L.m.slow = 5; return L.basic(); }), cr = once('crK', () => withRandom(0, () => arena(W).basic()) / arena(W).basic()); return [['추가 피해(공격력 %, 치명타 한 번)', ((f(c) - f({})) / atkOf(arena(W)) / cr) * 100, v, 0.3]]; },
  138: (v, c) => { const L = arena(W, { 125: 3, ...c }), q = L.mob(200, 0); withRandom(0.04, () => L.basic()); const L2 = arena(W, c), q2 = L2.mob(200, 0); acStun(L2.g, L2.h, L2.m, 1); return [['카드 기절', q.slow, v, 0.1], ['직업 · 무기 기절', q2.slow, v, 0.01]]; },
  139: (v, c) => [['상태이상 적 처치', onKill(c, {}, st1('poison')), v, 0.03], ['상태이상 없음', onKill(c), 0, 0.03]],
  140: (v, c) => { const L = arena(W, c); L.skill(); const a = L.basic(); L.run(5); const L2 = arena(W); L2.skill(); const b = L2.basic(); const d = ratio(L.basic(), b); L.m.acMk = 0; L.m.acMkV = 0.08; L.cards({ 140: 1 }); L.skill(); return [['표식 뒤 평타', ratio(a, b), v, 0.1], ['5초 뒤', d, 0, 0.1], ['만료 뒤 브론즈로 다시(%)', L.m.acMkV * 100, 3, 0.01]]; },
  141: (v, c) => { const f = (kind) => { const L = arena(W, c); L.hurt(100, L.m, kind); return (L.lost(L.m) / atkOf(L)) * 100; }; return [['근접 공격', f('ml'), v, 0.3], ['가까이서 온 예고 기술', f('sk'), 0], ['투사체', f(''), 0]]; },
  142: (v, c) => { const L = arena(W, c); L.run(2.06); return [['2초에 한 번(공격력 %)', (L.lost(L.m) / atkOf(L)) * 100, v, 0.3]]; },
  143: (v, c) => { const f = (set) => { const L = arena(W, c); set(L); L.hurt(3000, L.m, ''); return (L.lost(L.m) / atkOf(L)) * 100; }; return [['카드 보호막', f((L) => { L.h.ac.sh = 100; L.h.ac.shT = 9; }), v, 0.3], ['직업 보호막', f((L) => { L.h.jb = { iron: 0, ironCut: 0, sh: 100, shT: 9 }; }), v, 0.3], ['보호막 없음', f(() => {}), 0]]; },
  144: (v, c) => { const f = (k) => { const L = arena(W, k), a = []; for (let i = 0; i < 10; i++) a.push(L.basic()); return a; }, a = f(c), b = f({}), L = arena(W, c, 0); L.anchor.x = 60; idle(L, 0.5); return [['10번째(공격력 %)', ((a[9] - b[9]) / atkOf(arena(W))) * 100, v, 0.3], ['9번째', a[8] - b[8], 0, 1], ['대상 없이 0.5초', L.h.ac.t.atkN, 0]]; },
  145: (v, c) => { const f = (k) => { const L = arena(W, k), a = []; for (let i = 0; i < 15; i++) { const b = L.lost(L.anchor) + L.lost(L.m); L.basic(); a.push(L.lost(L.anchor) + L.lost(L.m) - b); } return a; }, a = f(c), b = f({}); return [['15번째(공격력 %)', ((a[14] - b[14]) / atkOf(arena(W))) * 100, v, 0.3], ['14번째', a[13] - b[13], 0, 1]]; },
  146: (v, c) => { const f = (r) => withRandom(r, () => { const L = arena(W, c), q = L.mob(-100, 0); const m = L.mob(20, 0, { hp: 1 }); acOnKill(L.g, m, 0, [L.h]); return (L.lost(q) / atkOf(L)) * 100; }); return [['둘레 폭발(공격력 %)', f(0.0999) / (once('crK', () => withRandom(0, () => arena(W).basic()) / arena(W).basic()) ** (critAt({}, 'b') > 9.99 ? 1 : 0)), v, 0.3], ['확률 10% 밖', f(0.1001), 0]]; },
  147: (v, c) => { const f = (k, r) => withRandom(r, () => arena(W, k).basic()); return [['추가 타격(원래 피해 %)', ratio(f(c, 0.0999), f({}, 0.0999)), v, 0.2], ['공격력 +8% · 모든 피해 +5% 를 들어도', ratio(f({ ...c, 1: 3, 10: 3 }, 0.0999), f({ 1: 3, 10: 3 }, 0.0999)), v, 0.2], ['확률 10% 밖', ratio(f(c, 0.1001), f({}, 0.1001)), 0, 0.01]]; },
  148: (v, c) => withRandom(0, () => { const L = arena(W, c), q = L.mob(220, 0); L.basic(); return [['옆의 적(원래 피해 %)', (L.lost(q) / L.lost(L.m)) * 100, v, 0.1]]; }),
  149: (v, c) => { const L = arena(W, c), b = atkOf(L), a = L.basic(), a2 = L.basic(); const q = L.mob(90, 200); q.x = L.h.x + 90; L.pin(L.m, L.h.x + 600, L.h.y); L.pin(q, L.h.x + 90, L.h.y); const keep = L.m; L.m = q; L.step(0.02); const z = L.basic(); L.m = keep; return [['첫 타격부터', ratio(a, b), v, 0.1], ['이어서', ratio(a2, b), v, 0.1], ['다른 적', ratio(z, b), 0, 0.1]]; },
  150: (v, c) => { const L = arena(W, c), b = atkOf(L), a = []; for (let i = 0; i < 11; i++) a.push(L.basic()); return [['11번째', ratio(a[10], b), v, 0.1], ['10번째', ratio(a[9], b), 0, 0.1]]; },
  151: (v, c) => { const L = arena(W, c); L.skill('smash', 11); L.basic(); const s0 = L.m.stun > 0 ? 1 : 0; L.basic(10); const s1 = L.m.stun > 0 ? 1 : 0; L.basic(); return [['스킬 11회 + 평타 1회', s0, 0], ['평타 11회', s1, 0], ['평타 12회 기절(초)', L.m.stun, v, 0.1]]; },
  152: (v, c) => [more('대시 뒤 첫 평타', c, v, 'b', dashed), none('둘째', c, 'b', (L) => { dashed(L); L.basic(); }), more('빈 자동 공격 시도 뒤에도 남음', c, v, 'b', (L) => { dashed(L); idle(L, 0.5); })],
  153: (v, c) => { const f = (k, r) => { const L = arena(W, k); L.h.dashCd = 3; L.h.hp = L.h.max * r; L.run(1); return 3 - L.h.dashCd; }; return [['체력 20%', ratio(f(c, 0.19), f({}, 0.19)), v, 0.5], ['체력 30%', ratio(f(c, 0.3), f({}, 0.3)), 0, 0.1]]; },
  154: (v, c) => { const L = arena(W, c); L.skill('smash', 4); const a = L.h.ac.sh; L.skill(); return [['5번째(최대 체력 %)', (L.h.ac.sh / L.h.max) * 100, v, 0.05], ['4번째까지', a, 0]]; },
  155: (v, c) => [more('900px 걸은 뒤', c, v, 'b', (L) => walkPx(L, 910)), none('800px', c, 'b', (L) => walkPx(L, 800)), more('빈 자동 공격 시도 뒤에도 남음', c, v, 'b', (L) => { walkPx(L, 910); idle(L, 0.5); })],
  156: (v, c) => [crit('2초 멈춤', c, v, 'b', (L) => { L.h.ac.t.stillT = 9; }), crit('걷는 중', c, 0, 'b', (L) => { L.h.ac.t.stillT = -99; })],
  157: (v, c) => [less('5회 맞은 뒤', c, (1 / (1 + v / 100) - 1) * 100, '', (L) => { L.h.ac.t.hurtN = 5; }), less('4회', c, 0, '', (L) => { L.h.ac.t.hurtN = 4; })],
  158: (v, c) => { const f = (e) => { const L = arena(W, c); L.h.hp = L.h.max * 0.5; const b = L.h.max; if (e) L.m.elite = 1; L.run(0.4); return [ratio(L.h.max, b), (L.h.hp / L.h.max) * 100]; }; const a = f(1); return [['정예가 있을 때 최대 체력', a[0], v, 0.1], ['체력 비율 유지', a[1], 50, 0.1], ['없을 때', f(0)[0], 0, 0.01]]; },
  159: (v, c) => { const f = (k) => { const L = arena(W, k); L.anchor.dead = true; const s = L.g.mobs; L.g.mobs = s.filter((m) => m !== L.anchor); scan(L); return L.basic(); }; return [['마지막 하나', ratio(f(c), f({})), v, 0.2], none('둘 남음', c, 'b', scan)]; },
  160: (v, c) => { const f = (r) => (L) => { L.h.hp = L.h.max * r; nextFloor(L); L.h.ac.t.ft = 15; L.h.hp = L.h.max * 0.5; L.h.ac.t.hurtT = 5; L.m = L.mob(90); }; return [more('80% 로 깬 다음 층', c, v, 'b', f(0.82)), none('70% 로 깬 다음 층', c, 'b', f(0.7))]; },
  161: (v, c) => [['확률', chance(v, () => { const L = arena(W, c), b = shards(L); killOne(L); return shards(L) > b; }), v]],
  162: (v, c) => [['층 파편', ratio(acFloorShards(arena(W, c).h, 1e6, false, 20, 0), 1e6), v, 0.01]],
  163: (v, c) => [['수호자 층 파편', ratio(acFloorShards(arena(W, c).h, 1e6, true, 20, 0), 1e6), v, 0.01], ['다른 층', ratio(acFloorShards(arena(W, c).h, 1e6, false, 20, 0), 1e6), 0, 0.01], ['정예 처치 확률', chance(v, () => { const L = arena(W, c), b = shards(L); killOne(L, { elite: 1 }); return shards(L) > b; }), v]],
  164: (v, c) => { const f = (fee) => { const L = arena(W, c); L.h.ac.fee = fee; const b = L.h.coins; acEnd(L.g, L.h); return L.h.coins - b; }; return [['낸 입장료의 몫(%)', (f(ABYSS.fee) / ABYSS.fee) * 100, v, 0.01], ['내지 않은 파티원', f(0), 0]]; },
  165: () => { const L = arena(W); L.h.ac.q = 1; L.h.ac.o = [165]; L.h.ac.ok = 0; const b = L.h.ac.rr; acChoose(L.g, L.h, 'card', 0); return [['새로고침', L.h.ac.rr - b, 1]]; },
  166: (v, c) => [['확률', chance(v, () => { const L = arena(W, { ...c, 1: 1 }); L.h.ac.o = []; L.h.ac.q = 1; L.h.ac.cq = 0; acNext(L.g, L.h); return L.h.ac.o.some((n) => L.h.ac.c[n]); }), v]],
  167: (v, c, t) => { const L = arena(W); for (let i = 1; i <= t; i++) { L.h.ac.q = 1; L.h.ac.o = [167]; L.h.ac.ok = 0; acChoose(L.g, L.h, 'card', 0); } const b = L.h.max; for (let i = 0; i < 4; i++) nextFloor(L); const a = L.h.max; nextFloor(L); return [['4층 뒤', ratio(a, b), 0, 0.01], ['5층 뒤 최대 체력', ratio(L.h.max, b), v, 0.1]]; },
  168: ([a, b], c) => { const L = arena(W, c), d0 = L.basic(); nextFloor(L); L.m = L.mob(90); ready(L); const d1 = L.basic(); L.h.ac.gr.a = b; L.h.ac.gr.a = b - a / 2; nextFloor(L); return [['한 층 뒤 공격력', ratio(d1, d0), a, 0.1], ['상한', L.h.ac.gr.a, b]]; },
  169: ([a, b], c) => { const L = arena(W, c), d0 = L.h.max; nextFloor(L); const d1 = L.h.max; L.h.ac.gr.h = b - a / 2; nextFloor(L); return [['한 층 뒤 최대 체력', ratio(d1, d0), a, 0.05], ['상한', ratio(L.h.max, d0), b, 0.1]]; },
  170: (v, c) => { const h = arena(W, c).h; return [['가진 파편 100개의 몫', acFloorShards(h, 0, false, 20, 100), v], ['층별 상한', acFloorShards(h, 0, false, 20, 1e9), GRACE.interestCap(20)]]; },
  171: (v, c) => [more('평타', c, -v), more('스킬', c, -v, 's')],
  172: (v, c) => [['평타 간격', aspd(c), -v, 0.6]],
  173: (v, c) => [['궁수 평타 사거리', ratio(reach(A, c), once('rA', () => reach(A, {}))), -v, 0.4]],
  174: (v, c) => [['전사 평타 반경', ratio(reach(W, c), once('rW', () => reach(W, {}))), -v, 1.8]],
  175: (v, c) => [crit('평타', c, -v, 'b'), crit('스킬', c, -v, 's')],
  176: (v, c) => [cdmg('평타', c, -v, 'b'), cdmg('스킬', c, -v, 's')],
  177: (v, c) => [['최대 체력', maxUp(177, v, c), -v, 0.1]],
  178: (v, c) => [less('방어력', c, v)],
  179: (v, c) => [less('평범한 공격', c, v)],
  180: (v, c) => [['걷는 속도', walk(c), -v, 0.3]],
  181: (v, c) => [['대시 대기', ratio(dashCd(c), dashCd({})), v, 0.3]],
  182: (v, c) => [['대시 거리', ratio(dash(c), dash({})), -v, 1]],
  183: (v, c) => [['스킬 대기', ratio(scd(c), scd({})), v, 0.1]],
  184: (v, c) => [more('스킬', c, -v, 's'), none('평타에는 없음', c)],
  185: (v, c) => [['카드 회복', ratio(feed(c), feed({})), -v, 0.2], ['응급 처치 · 물약 · 직업 회복', ratio(acHealed(half(arena(W, c)).h, 100), 100), -v, 0.1]],
  186: (v, c) => { const f = (k) => { const L = arena(W, { 51: 3, ...k }); nextFloor(L); return L.h.ac.sh; }; return [['카드 보호막', ratio(f(c), f({})), -v, 0.1], ['직업 · 방어구 보호막', ratio(duelShield(arena(W, c).h, 1000), 1000), -v, 0.1]]; },
  187: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max * 0.5; L.h.calm = 0; const b = L.h.hp; L.run(5.02); const a = ((b - L.h.hp) / L.h.max) * 100; L.h.hp = 2; L.run(5.1); return [['5초마다', a, v, 0.03], ['쓰러지지 않음', L.h.hp >= 1 && !(L.h.down > 0) ? 1 : 0, 1]]; },
  188: (v, c) => { const L = arena(W, c); L.h.hp = L.h.max; nextFloor(L); return [['층 시작 체력', (L.h.hp / L.h.max - 1) * 100, -v, 0.1]]; },
  189: (v, c) => { const f = (ph) => { const L = half(arena(W, c)); L.h.ac.ph = ph; return acHealed(L.h, 100) - 100; }; return [['층 사이', f('next'), -v, 0.01], ['전투 중', f('go'), 0, 0.01]]; },
  190: (v, c) => [['층 파편', ratio(acFloorShards(arena(W, c).h, 1e6, false, 20, 0), 1e6), -v, 0.01], ['이번 주 첫 돌파 보너스', ratio(acKeepShards(arena(W, c).h, 1e6), 1e6), -v, 0.01], ['처치 파편 확률(탐욕의 주머니 10%)', chance(10 * (1 - v / 100), () => { const L = arena(W, { ...c, 161: 3 }), b = shards(L); killOne(L); return shards(L) > b; }), 10 * (1 - v / 100)], ['정예 파편 확률(거물의 전리품 20%)', chance(20 * (1 - v / 100), () => { const L = arena(W, { ...c, 163: 3 }), b = shards(L); killOne(L, { elite: 1 }); return shards(L) > b; }), 20 * (1 - v / 100)]],
  191: (v, c) => { const f = (fee) => { const L = arena(W, c); L.h.ac.fee = fee; const b = L.h.coins; acEnd(L.g, L.h); return ((b - L.h.coins) / ABYSS.fee) * 100; }; return [['입장료를 낸 사람', f(ABYSS.fee), v, 0.01], ['무료 참가자', f(0), v, 0.01]]; },
  192: (v, c) => [more('내 피해', c, (1 / (1 + v / 100) - 1) * 100)],
  193: (v, c) => [less('받는 피해', c, v)],
  194: (v, c) => [less('일반', c, v), less('정예', c, 0, '', (L) => { L.m.elite = 1; })],
  195: (v, c) => [less('정예', c, v, '', (L) => { L.m.elite = 1; }), more('정예에게 주는 피해', c, (1 / (1 + v / 200) - 1) * 100, 'b', (L) => { L.m.elite = 1; }), less('일반', c, 0)],
  196: (v, c) => [more('보스에게 주는 피해', c, (1 / (1 + v / 100) - 1) * 100, 'b', (L) => { L.m.boss = true; }), none('일반', c)],
  197: (v, c) => [less('9초', c, v, '', ftAt(9)), less('11초', c, 0, '', ftAt(11))],
  198: (v, c) => [more('1마리', c, -v, 'b', scan), none('2마리', c, 'b', (L) => { near(L, 1); scan(L); })],
  199: (v, c) => [less('4마리', c, v, '', (L) => { near(L, 3); scan(L); }), less('3마리', c, 0, '', (L) => { near(L, 2); scan(L); })],
  200: ([a, b], c) => [less('60초', c, a, '', ftAt(61)), less('75초', c, a * 2, '', ftAt(76)), less('상한', c, b, '', ftAt(45 + 15 * 40)), less('44초', c, 0, '', ftAt(44))],
};
/* ── 상황 ── */
function far(dx) { return (L) => { L.pin(L.m, L.h.x + dx, L.h.y); L.m.x = L.h.x + dx; }; }
function hpAt(r) { return (L) => { L.h.hp = L.h.max * r; return L; }; }
const half = (L) => hpAt(0.5)(L);
function ftAt(t) { return (L) => { L.h.ac.t.ft = t; }; }
function st(k) { return (L) => { L.m[k] = 5; if (k === 'burn') { L.m.bdps = 0; L.m.bby = 0; } if (k === 'poison') { L.m.pdps = 0; L.m.pby = 0; } }; }
const st1 = (k) => (m) => { m[k] = 5; m[{ burn: 'bdps', poison: 'pdps' }[k]] = 0; };
function scan(L) { L.h.ac.t.scanT = 0; L.step(0.02); }
function dashed(L) { const { x, y } = L.h; L.h.dashCd = 0; rpgDash(L.g, 0, [1, 0]); L.run(0.4); L.h.x = x; L.h.y = y; L.h.dash = 0; L.h.inv = 0; }
// 대상이 없는 자동 공격 — 키를 누르지 않고 자동 평타만 켠다
function idle(L, t) { const m = L.m; if (m) { L.pin(m, 1500, 100); m.x = 1500; m.y = 100; } L.h.cd = 0; L.h.auto = true; L.run(t); L.h.auto = false; if (m) { L.pin(m, L.h.x + 90, L.h.y); m.x = L.h.x + 90; m.y = L.h.y; } L.step(0.02); }
function onKill(c, extra, set) { const L = half(arena(W, c)), b = L.h.hp; killOne(L, extra, set); return ((L.h.hp - b) / L.h.max) * 100; }
function nextFloor(L) { clear(L); for (let k = 0; k < 9; k++) if (L.h.ac.o.length) { const c = { ...L.h.ac.c }, gr = structuredClone(L.h.ac.gr); send(L.g, 0, L.h.ac.ok ? { op: 'curse', i: -1 } : { op: 'card', i: 0 }); L.h.ac.c = c; L.h.ac.gr = gr; } for (let i = 0; i < 400 && L.r.phase !== 'go'; i++) { L.left = L.h.scd?.smash; rpgStep(L.g, 0.02); } L.g.mobs = L.g.mobs.filter((m) => m.map !== L.r.map || m === L.anchor); const a = L.anchor; a.dead = false; a.hp = a.max = HP; if (!L.g.mobs.includes(a)) L.g.mobs.push(a); L.h.x = 500; L.h.y = 560; L.pin(L.h, 500, 560); }
const ready = (L) => { L.h.ac.t.ft = 15; L.h.ac.t.hurtT = 5; };
function maxUp(n, v, c) { const L = arena(W), b = L.h.max; L.h.ac.c = { [n]: c[n] - 1 || undefined }; if (!L.h.ac.c[n]) delete L.h.ac.c[n]; L.h.ac.q = 1; L.h.ac.o = [n]; L.h.ac.ok = CARD_BY_N[n].curse ? 1 : 0; if (L.h.ac.ok) L.h.ac.cq = 1; acChoose(L.g, L.h, L.h.ac.ok ? 'curse' : 'card', 0); return ratio(L.h.max, b); }
function walk(c) { const f = (k) => { const L = arena(W, k, 0); const s = L.h.x; L.input('mv', { x: 1400, y: L.h.y, m: L.h.map }); let d = 0; for (let i = 0; i < 20; i++) { const x = L.h.x; rpgStep(L.g, 0.02); d += L.h.x - x; } return d; }; return ratio(f(c), once('walk', () => f({}))); }
function dash(c) { const L = arena(W, c, 0), x = L.h.x; L.h.dashCd = 0; rpgDash(L.g, 0, [1, 0]); for (let i = 0; i < 40; i++) rpgStep(L.g, 0.02); return L.h.x - x; }
function dashCd(c) { const L = arena(W, c, 0); L.h.dashCd = 0; rpgDash(L.g, 0, [1, 0]); return L.h.dashCd; }
function walkFor(L, t) { const T = L.h.ac.t; for (let i = 0; i < t / 0.02; i++) { T.px = L.h.x - 4; L.step(0.02); } }
function walkPx(L, px) { const T = L.h.ac.t; for (let i = 0; i < px / 10; i++) { T.px = L.h.x - 10; T.py = L.h.y; L.step(0.02); } L.h.ac.t.stillT = 0; L.h.ac.t.ft = 15; L.h.ac.t.hurtT = 5; }
function skReach(id, c, who = W) { const L = arena(who, c); let lo = 40, hi = 900; while (hi - lo > 0.5) { const mid = (lo + hi) / 2; L.pin(L.m, L.h.x + mid, L.h.y); L.m.x = L.h.x + mid; const b = L.m.hp; L.ready(); L.h.scd = {}; L.h.bag.ks = { job: id.startsWith('j_') ? id : '', g: [id] }; L.input('use', id, [L.h.x + 90, L.h.y]); L.run(0.8, 0.04); if (L.m.hp < b) lo = mid; else hi = mid; } return lo; }
function zone(c) { const f = (k) => { const L = arena(M, k); L.h.bag.ks = { job: 'j_shield', g: [] }; L.input('use', 'j_shield'); return L.g.powerCircles?.at(-1)?.t || 0; }; return ratio(f(c), f({})); }
function flight(c) { const L = arena(A, c); far(230)(L); const b = L.m.hp; L.h.cd = 0; L.h.dir = 1; L.h.fire = true; let t = 0; while (L.m.hp === b && t < 2) { L.step(0.005); L.h.fire = false; t += 0.005; } return t; }
const burst = (L) => L.skill('burst');
function dot(v, c, kind, sec, p) {
  const [T, D] = { burn: ['burn', 'bdps'], poison: ['poison', 'pdps'] }[kind];
  const L = arena(W, c); withRandom(p / 100 - 0.001, () => L.basic());
  return [['확률', chance(p, () => { const q = arena(W, c); q.basic(); return q.m[T] > 0; }), p], ['시간(초)', L.m[T], sec, 0.1], ['총피해(공격력 %)', ((L.m[D] * sec) / atkOf(L)) * 100, v, 0.3]];
}
function leech(c, v, kind) {
  const f = (hp) => { const L = half(arena(W, c)); if (hp) L.m.hp = hp; const b = L.h.hp, h0 = L.m.hp; if (kind === 'b') L.basic(); else L.skill(); return [L.h.hp - b, h0 - Math.max(0, L.m.hp)]; };
  const [a, d] = f(), [x] = f(1);
  return [['깎은 체력의 몫(%)', (a / d) * 100, v, 0.02], ['체력 1 남은 적', x, v / 100, 0.01]];
}

/* ── 한 카드 · 한 등급 ── */
export function runCheck(n, t) {
  const c = CARD_BY_N[n];
  return withRandom(0.999, () => CHECK[n](c.tv[t - 1], { [n]: t }, t)).map(([what, got, want, tol = 1e-6]) => ({ what, got, want, ok: Number.isFinite(got) && Math.abs(got - want) <= tol }));
}
export function testCards(from, to) {
  for (let n = from; n <= to; n++) test(`${String(n).padStart(3, '0')} ${CARD_BY_N[n].name}`, () => {
    for (const t of [1, 2, 3]) for (const q of runCheck(n, t)) assert.ok(q.ok, `${cardText(n, t)} — ${q.what}: 잰 값 ${q.got} · 기대 ${q.want}`);
  });
}
/* 검증 목록(마크다운 표) — node tools/abyss-cards-checks.mjs > 파일 */
