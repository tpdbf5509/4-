// 심연의 탑 카드 시험 도구 — 실제 게임 함수로 탑에 들어가 멈춰 선 표적을 세운다(abyss-cards-effects.test.mjs 가 쓴다)
import { makeWorld, rpgSyncSeats, rpgJoin, rpgStep } from '../src/game/rpg.js';
import { rpgInput } from '../src/game/rpgInput.js';
import { RESET, GIFT } from '../src/game/itemData.js';
import { ABYSS } from '../src/game/abyssData.js';
import { GRACE } from '../src/game/abyssCardData.js';
import { SPECIALS, SKILLS } from '../src/game/shopData.js';
import { WEAPON_SKILLS } from '../src/game/skillData.js';
import { unlockGambler } from '../src/game/gamblerJob.js';
import { unlockEngineer } from '../src/game/engineerJob.js';
import { unlockIllusion } from '../src/game/illusionJob.js';
import { unlockNecro } from '../src/game/necroJob.js';
import { unlockWyvern } from '../src/game/wyvernJob.js';
import { unlockLeviathan } from '../src/game/leviathanJob.js';
import { unlockKitsune } from '../src/game/kitsuneJob.js';
import { unlockDancer } from '../src/game/dancerJob.js';
import { unlockCheckmater } from '../src/game/checkmaterJob.js';
import { unlockBlackdragon } from '../src/game/blackdragonJob.js';
import { unlockWukong } from '../src/game/wukongJob.js';
import { unlockBlood } from '../src/game/bloodJob.js';
import { unlockWeaponmaster, WM_ALL } from '../src/game/weaponmasterJob.js';
import { sxAwaken, sxBag } from '../src/game/sxJob.js';

const MOB_TYPES = ['wolf', 'boar', 'goblin', 'skeleton'];
const J50 = [[50, 0], [50, 0], [50, 0]], opt = { lv: 200, tr: J50 };
const fam = (f) => (h) => f(h, structuredClone(opt));
export const HIDDEN = {
  blood: (h) => { unlockBlood(h); h.bag.bd.lv = 200; h.bag.bd.tr = structuredClone(J50); h.bag.bd.b = 100; },
  gambler: fam(unlockGambler), engineer: fam(unlockEngineer), illusionist: fam(unlockIllusion), necromancer: fam(unlockNecro), wyvern: fam(unlockWyvern),
  leviathan: fam(unlockLeviathan), kitsune: fam(unlockKitsune), checkmater: fam(unlockCheckmater), blackdragon: fam(unlockBlackdragon), wukong: fam(unlockWukong),
  flameDancer: (h) => unlockDancer(h, 'flameDancer', structuredClone(opt)), frostDancer: (h) => unlockDancer(h, 'frostDancer', structuredClone(opt)),
  weaponmaster: (h) => unlockWeaponmaster(h, { own: WM_ALL, slots: WM_ALL.slice(0, 8), lv: 200, tr: { sword: [50, 0], staff: [50, 0], bow: [50, 0] } }),
};
export const HP = 1e12;
export const send = (g, pi, dir) => rpgInput(g, { cls: pi, kind: 'abyss', dir });
/* people [{ job, elem, hidden, adv, weapon(SPECIALS id), sx }] — 첫 사람이 파티를 이끌고 들어간다. 층의 몹은 모두 치우고 mob() 으로 세운다 */
export function lab(...people) {
  if (!people.length) people = [{}];
  const g = makeWorld(); g.mySeat = 0; g.out = []; g.wb.lastHour = Infinity;
  rpgSyncSeats(g, people.map((p, i) => ({ id: `p${i}`, name: `탑${i}`, hero: { name: `탑${i}`, job: p.job || 'warrior', elem: p.elem || 'flame', gender: 'm' } })));
  people.forEach((p, i) => {
    const sp = p.weapon && SPECIALS.find((q) => q.id === p.weapon);
    const sk = Object.fromEntries(SKILLS.map((s) => [s.id, 5]));
    rpgJoin(g, i, { name: `탑${i}`, rs: RESET.id, gift: GIFT.id, lv: 1200, ts: 0, coins: 1e6, stats: { str: 200, int: 200, hp: 200 }, advClass: p.adv || '', advM: p.adv ? 5 : 0,
      bag: { oc: 1, n: 3, w: sp ? [{ u: 1, t: sp.t, r: sp.g, g: sp.g, p: 0, sp: sp.id }] : [], e: sp ? 1 : 0, m: {}, s: sk } }, `p${i}`);
    const h = g.heroes[i];
    if (p.adv) { h.advClass = p.adv; h.advM = 5; }
    if (p.hidden) { HIDDEN[p.hidden](h); if (sp) h.bag.e = 1; }
    if (p.sx) { sxAwaken(h); Object.assign(sxBag(h), { lv: 200, tr: structuredClone(J50) }); }
    h.pty = people.length > 1 ? 1 : 0; h.map = 'plaza'; h.x = ABYSS.gate.x; h.y = ABYSS.gate.y + 50; h.auto = false;
  });
  send(g, 0, { op: 'enter' });
  const h = g.heroes[0], r = g.aruns[0];
  for (let k = 0; k < 20 && r.phase !== 'go'; k++) { g.heroes.forEach((q) => { if (q?.ac?.o.length) send(g, q.pi, q.ac.ok ? { op: 'curse', i: -1 } : { op: 'card', i: 0 }); }); rpgStep(g, 0.05); if (k > 4) for (let n = 0; n < (GRACE.startWait + 0.2) / 0.05 && r.phase !== 'go'; n++) rpgStep(g, 0.05); }
  const proto = structuredClone(g.mobs.find((m) => m.map === r.map && !m.dead && !m.boss));
  // 먼 구석의 닻 하나 — 층이 깨지지 않게. 나머지 몹은 치운다
  const pins = new Map(), anchor = { ...structuredClone(proto), id: g.nextId++, x: 60, y: 60, hp: HP, max: HP, dmg: 0, state: 'idle', t: 99, elite: 0 };
  g.mobs = g.mobs.filter((m) => m.map !== r.map).concat(anchor); pins.set(anchor, [60, 60]);
  const L = {
    g, h, r, anchor, heroes: g.heroes,
    cards(c, q = h) { q.ac.c = { ...c }; },
    // 표적 — 움직이지도 때리지도 않는다. 둔화 · 기절 없이 제자리에 못 박는다
    mob(dx, dy = 0, extra = {}) {
      const m = { ...structuredClone(proto), id: g.nextId++, map: r.map, x: h.x + dx, y: h.y + dy, hp: HP, max: HP, dmg: 0, dead: false, elite: 0, boss: false, state: 'idle', t: 99, stun: 0, slow: 0, freeze: 0, burn: 0, poison: 0, ...extra };
      g.mobs.push(m); if (!extra.free) pins.set(m, [m.x, m.y]);
      return m;
    },
    pin(q, x, y) { pins.set(q, [x, y]); },
    step(dt = 0.02) { rpgStep(g, dt); for (const [o, [x, y]] of pins) { o.x = x; o.y = y; if (o.type) { o.biteCd = 9; o.chargeCd = 9; o.state = 'idle'; o.t = 99; } } r.left = 99; if (r.t !== undefined) r.t = 99; },
    run(t, dt = 0.02) { for (let i = 0; i < Math.round(t / dt); i++) L.step(dt); },
    input(kind, dir, pt) { rpgInput(g, { cls: h.pi, kind, dir, ...(pt ? { aim: [Math.sign(pt[0] - h.x) || 1, 0], pt } : {}) }); },
    lost: (m) => m.max - m.hp,
  };
  h.look = [1, 0]; h.dir = 1;
  L.cards({});
  h.ac.ch = 0;
  L.run(0.1);
  h.hp = h.max;
  return L;
}
// 직업 자원을 가득 · 모든 대기 0
export function fill(L) {
  const h = L.h;
  for (const k of ['bd', 'gm', 'en', 'wy', 'nc', 'il', 'lev', 'ks', 'wm', 'dc', 'spec', 'ckm', 'wk', 'hr', 'as']) { const o = h[k]; if (o?.cd && typeof o.cd === 'object') for (const q in o.cd) o.cd[q] = 0; else if (o) { if (o.cd > 0) o.cd = 0; if (o.ucd > 0) o.ucd = 0; } }
  for (const q in h.scd || {}) h.scd[q] = 0;
  h.sk = 0; h.cd = 0; if (h.ws) h.ws.wcd = 0;
  h.hp = h.max;
  if (h.bag.bd?.on) h.bag.bd.b = 100;
  if (h.gm) h.gm.chips = 6;
  if (h.wy) h.wy.blood = 100; if (h.nc) h.nc.soul = 100; if (h.ks) { h.ks.fox = 100; h.ks.ki = 100; } if (h.en) { h.en.heat = 0; h.en.lock = 0; } if (h.wk) h.wk.rage = 100; if (h.il) h.il.trick = 7;
  L.h.cdSeen = null; 
}

/* ── 직업 시험 표 — 직업(전직 · 무기)마다 쓸 수 있는 모든 스킬. [이름, 사람, 누르기(L, 자리), 앞서 할 일(L)] ── */
const WEAPON = { gunner: 'adv_guns', summoner: 'adv_grim' };
const hid = (id, s) => (L, pt) => { L.input('hidden', { op: 'use', s }, pt); L.run(0.12, 0.04); L.input('hidden', { op: 'up', s }, pt); };
const roster = (L) => { const J = L.h.bag.hj.jobs.necromancer; J.roster = L.mobTypes.slice(0, 4).map((t) => ({ t, n: '그림자', g: 3, x: 0 })); J.party = J.roster.map((q) => q.t); };
const called = (L) => { roster(L); L.input('hidden', { op: 'use', s: 'summon' }, L.pt); L.run(2, 0.04); };
export function skillsOf(id) {
  const H = (s, pre, adv) => [`${id} · ${s}`, { hidden: id, ...adv }, hid(id, s), pre];
  if (id === 'base') return ['warrior', 'archer', 'mage'].flatMap((job) => (job === 'mage' ? ['flame', 'frost', 'bolt', 'gravity'] : ['flame']).flatMap((elem) => [
    [`${job}${job === 'mage' ? `(${elem})` : ''} · 필살기`, { job, elem }, (L, pt) => L.input('skill', undefined, pt)],
    ...(elem === 'flame' ? SKILLS.filter((s) => s.use && (!s.job || s.job === job)).map((s) => [`${job} · ${s.name}`, { job, elem, ...(s.id === 'aid' ? { hurt: 0.25 } : {}) }, (L, pt) => { L.h.bag.ks = { job: s.job ? s.id : '', g: s.job ? [] : [s.id] }; L.input('use', s.id, pt); }]) : [])]));
  if (id === 'adv') return [['gladiator', 'warrior'], ['knight', 'warrior'], ['assassin', 'warrior'], ['marksman', 'archer'], ['gunner', 'archer'], ['elf', 'archer'], ['archmage', 'mage'], ['summoner', 'mage'], ['healer', 'mage']]
    .flatMap(([adv, job]) => (adv === 'summoner' ? ['use', 'ult'] : ['use']).map((op) => [`${adv} · ${op === 'use' ? '전직 스킬' : '거대 정령'}`, { job, adv, weapon: WEAPON[adv] }, (L, pt) => { L.input('adv', { op }, pt); }]));
  if (id === 'sx') return [1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => [`섬멸자 · ${s}번`, { job: 'archer', adv: 'gunner', weapon: 'adv_guns', sx: 1 }, (L, pt) => L.input('hidden', { op: 'use', s, x: pt[0], y: pt[1] }, pt)]);
  if (id === 'weapon') return SPECIALS.filter((w) => WEAPON_SKILLS[w.id] && w.id !== 'blood_gun').map((w) => [`무기 · ${w.name || w.id}`, { job: { bow: 'archer', staff: 'mage', tome: 'mage', gun: 'archer' }[w.t] || 'warrior', weapon: w.id },
    (L, pt) => { L.input('wcharge', true, pt); L.run(w.id === 'star_bow' ? 0.8 : 1.6, 0.04); L.input('wcharge', false, pt); if (w.id === 'star_bow') L.input('wskill', undefined, pt); }, w.id === 'star' ? (L) => { L.input('wskill'); L.h.ws.star = 20; } : w.id === 'holy_staff' ? (L) => { L.h.jb = { iron: 0, ironCut: 0, sh: L.h.max * 0.15, shT: 9 }; } : undefined]);
  if (id === 'blood') {
    const hold = (s, t) => [`blood · ${s}`, { hidden: id }, (L, pt) => { L.input('blood', { op: 'press', s }, pt); L.run(t, 0.04); L.input('blood', { op: 'release', s }, pt); }];
    return [...['wave', 'hook', 'pierce', 'sea', 'legion', 'awake', 'origin'].map((s) => [`blood · ${s}`, { hidden: id }, (L, pt) => L.input('blood', { op: 'press', s }, pt)]), hold('smash', 0.9), hold('shot', 0.9), hold('field', 0.9), ['blood · veil', { hidden: id }, (L, pt) => L.input('blood', { op: 'press', s: 'veil' }, pt)],
      ['blood · sword', { hidden: id }, (L, pt) => L.input('blood', { op: 'sword' }, pt)], ['blood · convert', { hidden: id }, (L) => { L.h.bag.bd.b = 5; L.input('blood', { op: 'convert' }); }],
      ['blood · 크림슨 레퀴엠', { hidden: id, weapon: 'blood_gun' }, (L, pt) => { L.input('wcharge', true, pt); L.run(2, 0.04); L.input('wcharge', false, pt); }]];
  }
  if (id === 'engineer') return [...['turret', 'drone', 'magnet', 'rail', 'mech', 'oc', 'orbit'].map((s) => H(s)), ...[['mark', 'magnet'], ['blast', 'rail'], ['swarm', 'drone'], ['hyper', 'mech']].map(([n, s]) => [`engineer · ${n}`, { hidden: id }, hid(id, s), (L) => { L.h.bag.hj.jobs.engineer.fm = 1; if (n === 'blast') { hid(id, 'magnet')(L, L.pt); L.run(1, 0.04); } }])];
  if (id === 'necromancer') return [H('extract', (L) => { const s = L.h.nc; s.traces.push({ t: L.mobTypes[0], x: L.h.x + 30, y: L.h.y, map: L.h.map, left: 9, id: 1 }); }), H('summon', roster), H('swap', called), H('domain'), H('march', called), H('burn', called), H('legion')];
  if (id === 'weaponmaster') return WM_ALL.map((w) => [`weaponmaster · ${w}`, { hidden: id }, hid(id, 0), (L) => { const J = L.h.bag.hj.jobs.weaponmaster; J.slots = [w]; J.hand = 0; }]);
  if (id === 'wyvern') return ['contract', 'roar', 'dive', 'scale', 'sky', 'ult', 'assault', 'awake', 'arcadion', 'slash'].map((s) => [`wyvern · ${s}`, { hidden: id, ...(s === 'arcadion' || s === 'slash' ? { weapon: 'wy_arcadion' } : {}) },
    s !== 'slash' ? hid(id, s) : (L, pt) => { L.input('hidden', { op: 'use', s, phase: 'start' }, pt); L.run(1, 0.04); L.input('hidden', { op: 'use', s, phase: 'release' }, pt); }, s === 'awake' ? (L) => { hid(id, 'contract')(L, L.pt); L.run(1.5, 0.04); } : undefined]);
  const L = lab({ hidden: id }), K = { gambler: 'gm', illusionist: 'il', leviathan: 'lev', kitsune: 'ks', checkmater: 'ckm', wukong: 'wk', blackdragon: 'hr', flameDancer: 'dc', frostDancer: 'dc' }[id];
  const o = L.h[K] || L.h[['bd', 'hr', 'bk', 'dr'].find((k) => L.h[k]?.cd)];
  return Object.keys(o.cd).map((s) => H(s, id === 'gambler' && s === 'dd' ? (q) => { hid(id, 'rain')(q, q.pt); q.run(3, 0.04); } : id === 'flameDancer' && s === 'flBurn' ? (q) => { hid(id, 'flSeed')(q, q.pt); q.run(3, 0.04); } : undefined));
}
/* 스킬 하나를 카드를 들고 한 번 쓴다 — 표적은 둘레 다섯(line 이면 15px 간격 줄). 맞을 때마다 잃은 체력을 더해 잰다 */
export function probe([, who, press, pre], cards = {}, { line = 0, t = 5, dt = 0.04 } = {}) {
  const rnd = Math.random; Math.random = () => 0.999;                 // 치명타 없음
  try {
    const L = lab(who), h = L.h; fill(L);
    h.x = 200; h.y = 700; L.run(0.04); h.look = [1, 0]; h.dir = 1; L.pt = [h.x + (line ? 300 : 150), h.y];
    L.mobTypes = MOB_TYPES;
    const ms = line ? Array.from({ length: 60 }, (_, i) => L.mob(30 + i * 15)) : [L.mob(110), L.mob(150, 25), L.mob(170, -25), L.mob(140, -40), L.mob(95, 20)];
    if (pre) { pre(L); fill(L); }
    if (who.hurt) h.hp = h.max * who.hurt;
    L.cards(cards);
    const was = ms.map((m) => m.hp), got = ms.map(() => 0), step = L.step, T = h.ac.t, n0 = T.skN;
    L.step = (d) => { step(d); ms.forEach((m, i) => { if (m.hp < was[i]) got[i] += was[i] - m.hp; was[i] = m.hp; }); };
    L.run = (s, d = dt) => { for (let i = 0; i < Math.round(s / d); i++) L.step(d); };
    L.pt[0] = h.x + (line ? 300 : 150); L.pt[1] = h.y;
    press(L, L.pt); L.run(t);
    const hit = ms.filter((_, i) => got[i] > 0), rec = T.use[T.lastSk];
    return { L, h, ms, got, use: T.skN - n0, sum: got.reduce((a, b) => a + b, 0), n: hit.length, far: hit.reduce((a, m) => Math.max(a, m.x - 200), 0), rec, key: T.lastSk };
  } finally { Math.random = rnd; }
}
