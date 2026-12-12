/* ── 히든 직업 Kitsune 009 획득 루트 「꺼진 청월의 아홉 번째 문」 판정(12월 12일) ─────────────
   자리 · 대사 · 수치는 kqQuestData.js. 판정은 방장 · 전용 서버만 하고 화면(KqQuestPanel.jsx)은 같은 함수로 조사 칸을 띄운다.
   웨폰마스터 루트(wmQuest.js)와 같은 틀 — 진행은 가방 bag.kq = { f: [깃발 비트 24개씩] } (저장 · protectKq).
   중간 값은 h.kqRun(저장하지 않는다) = { R, rite(석등 의식), thr(푼 기둥), sc(장면), tr(제단 시험), ask(유일 규칙) }.
   제단 시험은 엔지니어 시험처럼 키츠네 기술을 빌린다(bag.hj.trial). 보스는 허수아비 몸(E.dummyAt)에 m.kq 를 단다 — rpg.js hitMob 이 kqMobHit 로 보낸다.
   공개: KQ_ROUTE.live — false 면 테스트 서버(g.test)에서만. 판정이 h.kqt 를 세우고 영웅 줄 75 로 화면에 알린다.
   입력 kind "kq": { op: 'act', id, v } · { op: 'ack' }(장면을 다 읽었다).
   E(엔진, rpg.js eqEngine): fx · say · goMap · place · dummyAt */
import { KQ_ROUTE, KQ_FLAGS, KQ_SPOTS, KQ_STAGES, KQ_MAP_NEED, KQ_RITE, KQ_STONE, KQ_PATH, KQ_BRIDGE, KQ_POND, KQ_PILLARS, KQ_TRIAL as TR, KQ_ARENA, KQ_LINES as L,
  kqMap, kqSpotMap, kqPondCell } from './kqQuestData.js';
import { unlockKitsune, cleanKsJob, kitsuneGuard } from './kitsuneJob.js';
import { KITSUNE_ID, KITSUNE_NAME } from './kitsuneData.js';
import { hiddenEnforced, hiddenTaken, hiddenAsk, hiddenReply } from './hiddenUnique.js';

const SQ = 0.78, CH = 24, BLUE = '#9fdcff', WARN = '#f0dcb4', RED = '#ffb0a0';
const FI = Object.fromEntries(KQ_FLAGS.map((n, i) => [n, i]));
const SPOT_I = Object.fromEntries(KQ_SPOTS.map((s, i) => [s.id, i]));
export const kqSpotById = (id) => KQ_SPOTS[SPOT_I[id]] || null;
export const kqSpotIndex = (id) => (id in SPOT_I ? SPOT_I[id] : -1);
export const kqOn = (h) => !!(KQ_ROUTE.live || (h && h.kqt));

/* ── 저장 값 ── */
const NCH = Math.ceil(KQ_FLAGS.length / CH);
const chunkMask = (c) => (1 << Math.min(CH, KQ_FLAGS.length - c * CH)) - 1;
export function cleanKq(d) {
  if (!d || typeof d !== 'object') return null;
  const src = Array.isArray(d.f) ? d.f : [];
  const f = Array.from({ length: NCH }, (_, c) => Math.max(0, Math.floor(Number(src[c]) || 0)) & chunkMask(c));
  while (f.length > 1 && !f[f.length - 1]) f.pop();
  return f.some(Boolean) ? { f } : null;
}
// 화면 저장 · 계정 만들기로는 진행을 만들 수 없다 — 장부에 이미 있는 기록만 남긴다(protectWk 와 같은 꼴)
export function protectKq(data, old) {
  if (!data || typeof data !== 'object' || !data.bag || typeof data.bag !== 'object') return data;
  const bag = { ...data.bag }, keep = cleanKq(old && old.bag && old.bag.kq);
  if (keep) bag.kq = keep; else delete bag.kq;
  return { ...data, bag };
}
const kq = (h) => h.bag.kq || (h.bag.kq = { f: [0] });
export function kqHas(h, name) {
  const i = FI[name];
  if (i == null || !h || !h.bag || !h.bag.kq) return false;
  return !!(((h.bag.kq.f || [])[Math.floor(i / CH)] || 0) & (1 << (i % CH)));
}
function setFlag(h, name) {
  const i = FI[name];
  if (i == null || kqHas(h, name)) return false;
  const f = kq(h).f, c = Math.floor(i / CH);
  while (f.length <= c) f.push(0);
  f[c] |= 1 << (i % CH);
  return true;
}
const save = (h) => { h.bag.v = (h.bag.v || 0) + 1; };
function setAll(h, names) {
  let any = false;
  for (const n of [].concat(names || [])) if (n && setFlag(h, n)) any = true;
  if (any) save(h);
  return any;
}
export function kqCond(h, c) {
  if (!c) return true;
  return [].concat(c).every((n) => (n[0] === '!' ? !kqHas(h, n.slice(1)) : kqHas(h, n)));
}
const holder = (h) => !!(h && h.bag && h.bag.hj && !h.bag.hj.trial && h.bag.hj.jobs && h.bag.hj.jobs[KITSUNE_ID]);

/* ── 조사 자리 ── */
const dist = (h, at) => Math.hypot(h.x - at[0], (h.y - at[1]) / SQ);
export function kqSpotShown(h, s) {
  if (!kqOn(h) || !h || !h.bag || h.map !== s.map) return false;
  if (KQ_MAP_NEED[s.map] && !kqHas(h, KQ_MAP_NEED[s.map])) return false;   // 문을 거치지 않고 들어온 맵에서는 아무것도 하지 않는다
  if (s.act.k === 'ask' && kqHas(h, 'claim')) return false;
  if (s.id === 'altar' && kqInTrial(h)) return false;
  return kqCond(h, s.show);
}
export function kqSpotNear(h, npcOk) {
  if (!h || !h.bag || h.down > 0 || !kqOn(h) || !kqSpotMap(h.map)) return null;
  let best = null, bd = 1e9;
  for (const s of KQ_SPOTS) {
    if (s.map !== h.map || (s.npc && !npcOk)) continue;
    const d = dist(h, s.at);
    if (d <= s.r && d < bd && kqSpotShown(h, s)) { best = s; bd = d; }
  }
  return best;
}
export const kqSpotLine = (h, s) => [s.name, s.btn];

/* ── 결과 — 화면 창이 읽는다(영웅 줄 75 의 R = [자리 차례, 결과, 번호, 덧붙인 수]) ── 1 됨 · 2 틀림 · 3 잠김 · 4 이미 다른 사람 · 5 서버 계정 없음 · 6 이미 함 · 7 장부 오류 */
const run = (h) => h.kqRun || (h.kqRun = { R: [-1, 0, 0, 0], rite: null, thr: [], sc: null, tr: null });
function res(h, s, code, extra = 0) { const r = run(h); r.R = [s ? kqSpotIndex(s.id) : -1, code, (r.R[2] + 1) % 1000, extra]; r.keep = 3; }
const tell = (E, g, h, text, color = BLUE) => E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 120, text, color, t: 1.6, life: 1.6, who: h.pi });
const go = (E, g, h, to, at) => { const r = run(h); r.rite = null; r.thr = []; E.goMap(g, h, to, at); };

/* ── 입력 ── */
export function kqInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || h.down > 0 || !req || typeof req !== 'object') return;
  h.kqt = g.test ? 1 : 0;
  if (!kqOn(h)) return;
  if (req.op === 'ack') {
    const r = h.kqRun;
    if (r && r.sc && r.sc.k === 'ghost') { r.sc = null; setAll(h, 'bridge_seen'); }
    else if (r && r.sc && r.sc.k === 'won') r.sc = null;   // 승리 장면을 다 읽었다
    return;
  }
  if (req.op !== 'act') return;
  const s = kqSpotById(req.id);
  if (!s || s.map !== h.map || !kqSpotShown(h, s) || dist(h, s.at) > s.r * 1.6) return;
  act(E, g, h, s, req.v);
}

function act(E, g, h, s, v) {
  const a = s.act, k = a.k;
  if (a.need && !kqCond(h, a.need)) return void res(h, s, 3);
  if (k === 'ask') { setAll(h, a.set); return void res(h, s, 1); }
  if (k === 'door') { if (KQ_MAP_NEED[a.to] && !kqHas(h, KQ_MAP_NEED[a.to]) && a.to !== 'lantern-forest') return void res(h, s, 3); return void go(E, g, h, a.to, a.back); }
  if (k === 'rite') return void rite(E, g, h, s, v);
  if (k === 'pillar') return void pillar(E, g, h, s, v);
  if (k === 'half') { setAll(h, 'half1'); E.fx(g, h.map, { kind: 'sk_kq_moon', x: KQ_POND.island[0], y: KQ_POND.island[1], t: 2.4, life: 2.4, snd: 'bless' }); return void res(h, s, 1); }
  if (k === 'page') {
    const i = a.i;
    if (i > 0 && !kqHas(h, `p${i}`)) return void res(h, s, 3);
    setAll(h, `p${i + 1}`);
    if (i === 2) setAll(h, 'pages');
    return void res(h, s, 1);
  }
  if (k === 'altar') return void trialStart(E, g, h, s);
  if (k === 'chungha') return void chungha(E, g, h, s, v);
}

/* 석등 3단계 의식 — 등 뒤 자리 → 기다렸다 다시 조사 → 예 두 번. 결과 덧붙인 수:
   0 앞에서 봄 · 1 등 뒤(기다린다) · 2 아직 · 3 불씨가 깜빡(예를 고른다) · 4 첫 예 · 5 길이 열림 · 6 돌아섰다 · 7 보유자가 있다 */
function rite(E, g, h, s, v) {
  const r = run(h);
  if (kqHas(h, 'open')) return void res(h, s, 1, 5);
  if (holder(h) || hiddenTaken(g, h, KITSUNE_ID)) return void res(h, s, 1, 7);
  if (v === 'leave') { r.rite = null; return void res(h, s, 1, 6); }
  const back = dist(h, KQ_RITE.back) <= KQ_RITE.backR;
  if (v === 'bow') {
    if (!r.rite || r.rite.st < 2) return void res(h, s, 1, 0);
    r.rite.st++;
    if (r.rite.st >= 2 + KQ_RITE.bows) {
      r.rite = null; setAll(h, 'open');
      E.fx(g, h.map, { kind: 'sk_kq_ember', x: KQ_STONE[0], y: KQ_STONE[1], t: 2.2, life: 2.2, snd: 'bless' });
      return void res(h, s, 1, 5);
    }
    return void res(h, s, 1, 4);
  }
  if (!r.rite) {
    if (!back) return void res(h, s, 1, 0);
    r.rite = { st: 1, t: 0 };
    return void res(h, s, 1, 1);
  }
  if (r.rite.st === 1) {
    if (r.rite.t < KQ_RITE.wait) return void res(h, s, 1, 2);
    r.rite.st = 2;
  }
  res(h, s, 1, 3);
}

/* 붉은 실 기둥 — 묶은 차례 거꾸로(5 → 1). v 'untie' 일 때만 푼다. 결과 덧붙인 수: 푼 개수 */
function pillar(E, g, h, s, v) {
  const r = run(h), P = KQ_PILLARS[s.act.i];
  if (kqHas(h, 'thread')) return void res(h, s, 6);
  if (v !== 'untie') return void res(h, s, 1, r.thr.length);
  if (r.thr.includes(s.act.i)) return void res(h, s, 6);
  const want = KQ_PILLARS.length - r.thr.length;
  if (P.n !== want) { r.thr = []; tell(E, g, h, L.pillarBad, RED); return void res(h, s, 2); }
  r.thr.push(s.act.i);
  E.fx(g, h.map, { kind: 'sk_kq_thread', x: P.at[0], y: P.at[1], t: 1.2, life: 1.2, snd: 'slash' });
  if (r.thr.length === KQ_PILLARS.length) { setAll(h, 'thread'); r.thr = []; return void res(h, s, 1, KQ_PILLARS.length); }
  tell(E, g, h, L.pillarOk);
  res(h, s, 1, r.thr.length);
}

/* ── 청월의 제단 — 5막 실제 전투 ── */
export const kqInTrial = (h) => !!(h && h.kqRun && h.kqRun.tr);
const trialMobs = (g, h) => g.mobs.filter((m) => m.kq && m.own === h.pi && !m.dead);
function clearTrialMobs(g, h) { g.mobs = g.mobs.filter((m) => !(m.kq && m.own === h.pi)); }
function borrow(h) {
  if (h.bag.hj && h.bag.hj.trial) return;
  const prev = h.bag.hj || null;
  h.bag.hj = { active: KITSUNE_ID, jobs: { [KITSUNE_ID]: cleanKsJob({ lv: TR.lv }) }, version: 1, trial: 1, prev };
  h.ks = null; save(h);
}
function giveBack(h) {
  const hj = h.bag.hj;
  if (hj && hj.trial) { if (hj.prev) h.bag.hj = hj.prev; else delete h.bag.hj; h.ks = null; h.ksv = null; save(h); }
}
const nextAct = (h) => TR.acts.findIndex((_, i) => !kqHas(h, `a${i + 1}`));
function trialStart(E, g, h, s) {
  if (kqHas(h, 'won')) return void res(h, s, 6);
  if (holder(h) || hiddenTaken(g, h, KITSUNE_ID)) return void res(h, s, 4);
  if (kqInTrial(h)) return void res(h, s, 6);
  borrow(h);
  const r = run(h);
  r.tr = newAct(Math.max(0, nextAct(h)));
  r.tr.next = 1.2;                                 // 창을 닫을 틈
  clearTrialMobs(g, h);
  res(h, s, 1);
}
const newAct = (i) => ({ i, life: TR.life, t: 0, atk: TR.acts[i].gap, warn: null, open: 0, shield: 1, shT: 0, next: 1.5, n: 0, turn: 0 });
function spawnBoss(E, g, h, t) {
  const A = TR.acts[t.i], m = E.dummyAt(g, KQ_ARENA, TR.bossAt[0], TR.bossAt[1]);
  Object.assign(m, { kq: t.i + 1, own: h.pi, kqOwner: h.who, boss: 1, hp: TR.base * A.hp, max: TR.base * A.hp, rad: TR.rad, ax: h.x < m.x ? -1 : 1, kqf: 0 });
  E.fx(g, KQ_ARENA, { kind: 'sk_kq_rise', x: m.x, y: m.y, act: t.i + 1, t: 1.2, life: 1.2, snd: 'lvCallBurst' });
  E.fx(g, KQ_ARENA, { kind: 'call', x: h.x, y: h.y - 140, text: L.acts[t.i], color: BLUE, t: 3.2, life: 3.2, who: h.pi });
  return m;
}
// 보스를 쳤다 — 막마다 규칙(rule)에 맞는 타격만 들어간다. 시험 주인만 · 배율 없이. rpg.js hitMob 이 먼저 부른다
export function kqMobHit(E, g, h, m, raw) {
  if (!h || m.own !== h.pi || m.kqOwner !== h.who || m.map !== h.map || !kqInTrial(h)) return 0;
  const t = h.kqRun.tr, A = TR.acts[t.i], tag = h.ksTag || {};
  let ok = true;
  if (A.rule === 'back') ok = tag.tag === 'back' || tag.tag === 'burst';
  else if (A.rule === 'counter') ok = t.open > 0 || tag.k === 'counter';
  else if (A.rule === 'gate') { if (t.shield) { ok = tag.k === 'gate'; if (ok) { t.shield = 0; t.shT = TR.shield; E.fx(g, m.map, { kind: 'sk_kq_break', x: m.x, y: m.y, t: 0.8, life: 0.8, snd: 'lvCallBurst' }); } } }
  else if (A.rule === 'awaken') ok = !!tag.aw;
  if (!ok) {
    if (!(m.numT > 0)) { E.say(g, m.map, m.x, m.y - 150, L.blocked[A.rule], WARN); m.numT = 0.9; }
    return 0;
  }
  const dmg = Math.max(1, Math.round(raw));
  let hp = m.hp - dmg;
  if (A.rule === 'ult') {
    const floor = m.max * TR.floor;
    if (tag.k === 'ult' && m.hp <= floor + 1) hp = 0;   // 힘이 다한 그림자 — 청월종언이 끝낸다
    else hp = Math.max(hp, floor);
    if (hp <= floor + 1 && !(m.numT > 0) && tag.k !== 'ult') { E.say(g, m.map, m.x, m.y - 150, L.blocked.ult, WARN); m.numT = 1.4; }
  }
  m.hp = hp; m.flash = 0.12;
  m.numAcc = (m.numAcc || 0) + dmg;
  if (!(m.numT > 0)) { E.say(g, m.map, m.x, m.y - 80, String(Math.round(m.numAcc)), '#e0f8ff'); m.numAcc = 0; m.numT = 0.25; }
  if (m.hp > 0) return dmg;
  m.hp = 0; m.dead = true;
  g.mobs = g.mobs.filter((q) => q !== m);
  E.fx(g, m.map, { kind: 'sk_kq_fade', x: m.x, y: m.y, act: t.i + 1, t: 1.4, life: 1.4, snd: 'lvCallBurst' });
  setAll(h, `a${t.i + 1}`);
  if (t.i >= TR.acts.length - 1) { won(E, g, h); return dmg; }
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 140, text: L.actClear(t.i), color: BLUE, t: 1.6, life: 1.6, snd: 'lvup', who: h.pi });
  h.kqRun.tr = newAct(t.i + 1);
  h.kqRun.tr.next = 2.4;
  return dmg;
}
function won(E, g, h) {
  clearTrialMobs(g, h);
  h.kqRun.tr = null; giveBack(h);
  setAll(h, ['won', 'half2']);
  E.fx(g, h.map, { kind: 'sk_kq_half', x: TR.bossAt[0], y: TR.bossAt[1], t: 3, life: 3, snd: 'bless' });
  run(h).sc = { k: 'won', t: 0 };
}
function fail(E, g, h) {
  const t = h.kqRun.tr;
  clearTrialMobs(g, h);
  h.kqRun.tr = newAct(t.i);
  h.kqRun.tr.next = 2;
  if (h.ks) { h.ks.fox = 0; h.ks.acts = []; }
  tell(E, g, h, L.lose, RED);
}
const tdist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / SQ);
function tickTrial(E, g, h, dt) {
  const r = h.kqRun, t = r && r.tr, hj = h.bag.hj;
  if (!t) { if (hj && hj.trial && hj.active === KITSUNE_ID) giveBack(h); return; }
  if (h.map !== KQ_ARENA) { r.tr = null; clearTrialMobs(g, h); giveBack(h); return; }
  if (!(hj && hj.trial)) borrow(h);
  t.t += dt;
  if (t.open > 0) t.open -= dt;
  if (!t.shield && (t.shT -= dt) <= 0) { t.shield = 1; }
  let boss = trialMobs(g, h)[0];
  if (!boss) {
    if ((t.next -= dt) > 0) return;
    boss = spawnBoss(E, g, h, t);
  }
  if (boss.numT > 0) boss.numT -= dt;
  boss.kqf = (t.open > 0 ? 1 : 0) | (TR.acts[t.i].rule === 'gate' && t.shield ? 2 : 0) | (TR.acts[t.i].rule === 'counter' && !(t.open > 0) ? 4 : 0);
  if (boss.stun > 0) boss.stun -= dt; if (boss.freeze > 0) boss.freeze -= dt; if (boss.slow > 0) boss.slow -= dt;
  const A = TR.acts[t.i], held = boss.stun > 0 || boss.freeze > 0;
  // 몸 방향 — 나를 늦게 돌아본다(그 틈에 등 뒤로)
  const want = h.x < boss.x ? -1 : 1;
  if (want !== Math.sign(boss.ax || 1)) { if ((t.turn += dt) >= A.turn) { boss.ax = want; t.turn = 0; } } else t.turn = 0;
  // 걷기 — 거리를 두고 둘레를 돈다(예고 중에는 멈춘다)
  if (!t.warn && !held) {
    const dx = h.x - boss.x, dy = (h.y - boss.y) / SQ, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const pull = d > TR.keep + 40 ? 1 : d < TR.keep - 60 ? -0.6 : 0, sp = A.spd * (boss.slow > 0 ? 0.5 : 1);
    const vx = ux * pull + -uy * 0.45, vy = uy * pull + ux * 0.45;
    boss.x = Math.max(120, Math.min(2280, boss.x + vx * sp * dt));
    boss.y = Math.max(300, Math.min(1500, boss.y + vy * sp * dt * SQ));
    boss.moving = 1;
  } else boss.moving = 0;
  if (t.warn) return void resolve(E, g, h, t, boss, dt);
  if ((t.atk -= dt) > 0 || held) return;
  t.atk = A.gap; t.n++;
  const kinds = t.i === 0 || t.i === 2 ? ['slash', 'ring'] : t.i === 1 ? ['slash', 'slash', 'ring'] : t.i === 3 ? ['tails', 'slash', 'tails', 'ring'] : ['tails', 'slash', 'ring', 'tails', 'slash'];
  const k = kinds[t.n % kinds.length];
  const dx = h.x - boss.x, dy = (h.y - boss.y) / SQ, L0 = Math.hypot(dx, dy) || 1;
  t.warn = { k, x: boss.x, y: boss.y, dx: dx / L0, dy: dy / L0, t: 0, d: TR.warn };
  E.fx(g, KQ_ARENA, { kind: 'sk_kq_warn', k, x: boss.x, y: boss.y, dx: dx / L0, dy: dy / L0, len: k === 'tails' ? TR.tails.len : TR.slash.len, w: k === 'tails' ? TR.tails.w : TR.slash.w,
    r: TR.ring.r, n: TR.tails.n, sp: TR.tails.spread, d: TR.warn, t: TR.warn, life: TR.warn });
}
function inLine(h, w, ax, ay, len, wid) {
  const px = h.x - w.x, py = (h.y - w.y) / SQ, along = px * ax + py * ay, side = Math.abs(px * ay - py * ax);
  return along > -20 && along < len && side < wid / 2;
}
function resolve(E, g, h, t, boss, dt) {
  const w = t.warn;
  if ((w.t += dt) < w.d) return;
  t.warn = null;
  let hit = false;
  if (w.k === 'slash') hit = inLine(h, w, w.dx, w.dy, TR.slash.len, TR.slash.w);
  else if (w.k === 'ring') hit = tdist(h, w) <= TR.ring.r;
  else {
    const a0 = Math.atan2(w.dy, w.dx);
    for (let i = 0; i < TR.tails.n && !hit; i++) { const a = a0 + (i - (TR.tails.n - 1) / 2) * TR.tails.spread; hit = inLine(h, w, Math.cos(a), Math.sin(a), TR.tails.len, TR.tails.w); }
  }
  E.fx(g, KQ_ARENA, { kind: 'sk_kq_hit', k: w.k, x: w.x, y: w.y, dx: w.dx, dy: w.dy, len: w.k === 'tails' ? TR.tails.len : TR.slash.len, w: w.k === 'tails' ? TR.tails.w : TR.slash.w,
    r: TR.ring.r, n: TR.tails.n, sp: TR.tails.spread, t: 0.5, life: 0.5, snd: 'slash' });
  if (!hit) return;
  if (kitsuneGuard(h, boss)) {                     // 반명살 — 받아쳤다(키츠네 판정이 등 뒤로 옮기고 벤다)
    if (TR.acts[t.i].rule === 'counter') { t.open = TR.open; E.say(g, boss.map, boss.x, boss.y - 150, '자세가 깨졌다', BLUE); }
    return;
  }
  if (h.inv > 0) { E.say(g, h.map, h.x, h.y - 80, '회피', '#cfe6ff'); return; }
  t.life--;
  E.fx(g, h.map, { kind: 'burst', x: h.x, y: h.y - 30, r: 40, color: '#9fdcff', n: 8, t: 0.4, life: 0.4 });
  E.say(g, h.map, h.x, h.y - 96, `불씨 ${Math.max(0, t.life)}`, RED);
  if (t.life <= 0) fail(E, g, h);
}

/* ── 청하 — 부적 결합 → 계약(유일 규칙) ── 결과 덧붙인 수: 1 결합 · 2 나중에 · 3 계승 */
function chungha(E, g, h, s, v) {
  if (!kqHas(h, 'won')) return void res(h, s, 3);
  if (kqHas(h, 'claim') || holder(h)) return void res(h, s, 6);
  if (!kqHas(h, 'join')) {
    setAll(h, 'join');
    run(h).sc = { k: 'join', t: 0 };
    return void res(h, s, 1, 1);
  }
  if (v === 'no') { setAll(h, 'later'); return void res(h, s, 1, 2); }
  if (v !== 'yes') return void res(h, s, 1, 0);
  const r = run(h);
  if (r.ask) return;
  if (!hiddenEnforced(g, h)) return void inherit(E, g, h, s);
  if (hiddenTaken(g, h, KITSUNE_ID)) return void res(h, s, 4);
  r.ask = { t: 0, s: s.id };
  hiddenAsk(g, h, KITSUNE_ID);
}
function tickAsk(E, g, h, dt) {
  const r = h.kqRun, a = r && r.ask;
  if (!a) return;
  const s = kqSpotById(a.s), rep = hiddenReply(h, KITSUNE_ID);
  if (rep) { r.ask = null; return void (rep.ok ? inherit(E, g, h, s) : res(h, s, rep.err === 'taken' ? 4 : rep.err === 'account' ? 5 : 7)); }
  if ((a.t += dt) > 10) { r.ask = null; res(h, s, 7); }
}
function inherit(E, g, h, s) {
  if (h.bag.hj && h.bag.hj.trial) giveBack(h);
  unlockKitsune(h);
  setAll(h, 'claim');
  run(h).sc = { k: 'claim', t: 0 };
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 150, text: `${KITSUNE_NAME} 계승`, color: BLUE, t: 2.4, life: 2.4, snd: 'lvup', who: h.pi });
  res(h, s, 1, 3);
}

/* ── 시간 — 영웅마다(rpg.js 영웅 반복) ── */
export function tickKq(E, g, h, dt) {
  if (!h || !h.bag) return;
  h.kqt = g.test ? 1 : 0;
  if (!kqOn(h)) { if (h.kqRun && h.kqRun.tr) { clearTrialMobs(g, h); giveBack(h); } h.kqRun = null; return; }
  const onMap = kqMap(h.map) || h.map === 'lantern-forest';
  if (!h.kqRun) { if (onMap || (h.bag.hj && h.bag.hj.trial && h.bag.hj.active === KITSUNE_ID)) run(h); else return; }
  const r = h.kqRun;
  tickAsk(E, g, h, dt);
  tickTrial(E, g, h, dt);
  if (r.sc) { r.sc.t += dt; if (r.sc.k !== 'ghost' && r.sc.t > 8) r.sc = null; }
  // 석등 의식 — 등 뒤 자리를 벗어나면 처음부터
  if (r.rite) { if (h.map !== 'lantern-forest' || dist(h, KQ_RITE.back) > KQ_RITE.backR * 1.3) r.rite = null; else r.rite.t += dt; }
  if (h.map === 'kq_path' && !kqHas(h, 'path') && dist(h, KQ_PATH.end) <= KQ_PATH.endR) { setAll(h, 'path'); E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 120, text: L.pathEnd[0].slice(1), color: BLUE, t: 2, life: 2, who: h.pi }); }
  if (h.map === 'kq_bridge') {
    if (!kqHas(h, 'bridge_seen') && !r.sc) r.sc = { k: 'ghost', t: 0 };
    if (!kqHas(h, 'bridge')) bridgeStep(E, g, h);
  }
  if (h.map === 'kq_pond' && !kqHas(h, 'half1')) pondStep(E, g, h);
  if (!onMap && !(r.tr) && !((r.keep = (r.keep || 0) - dt) > 0)) h.kqRun = null;
}
function fall(E, g, h, at, text) {
  E.fx(g, h.map, { kind: 'burst', x: h.x, y: h.y - 10, r: 50, color: '#cfe6ff', n: 10, t: 0.5, life: 0.5, snd: 'splash' });
  E.place(g, h, at[0], at[1]);
  E.say(g, h.map, h.x, h.y - 90, text, RED);
}
// 디딜 칸(열 c · 줄 r) 둘레 여유 안이면 디딘 것으로 본다 — 칸 경계를 넘어가는 동안 억울하게 떨어지지 않게
const onCell = (h, x0, cw, y0, rh, c, r, m) => h.x >= x0 + cw * c - m && h.x <= x0 + cw * (c + 1) + m && h.y >= y0 + rh * r - m && h.y <= y0 + rh * (r + 1) + m;
export function kqBridgeSafe(h) {
  const B = KQ_BRIDGE;
  if (h.x < B.x0 + 10 || h.x >= B.x0 + B.cw * B.cols) return true;
  return B.safe.some((r, c) => onCell(h, B.x0, B.cw, B.y0, B.rh, c, r, B.edge));
}
export function kqPondSafe(h) {
  const P = KQ_POND;
  if (h.x < P.ice[0] || dist(h, P.island) <= P.islandR) return true;
  if (h.x < P.x0 + P.edge && !kqPondCell(h.x, h.y)) return true;   // 물가와 첫 칸 사이 얼음 가장자리는 디딜 수 있다
  return P.path.some(([c, r]) => onCell(h, P.x0, P.cw, P.y0, P.rh, c, r, P.edge));
}
function bridgeStep(E, g, h) {
  const B = KQ_BRIDGE;
  if (h.x >= B.x0 + B.cw * B.cols) { setAll(h, 'bridge'); return; }
  if (!kqBridgeSafe(h)) fall(E, g, h, B.back, L.bridgeFall);
}
function pondStep(E, g, h) {
  if (!kqPondSafe(h)) fall(E, g, h, KQ_POND.back, L.pondFall);
}

/* ── 단계 건너뛰기 — 테스트 서버 「도구」 ── */
export function kqStage(h, n) {
  const k = Math.max(0, Math.min(KQ_STAGES.length - 1, Math.floor(Number(n) || 0)));
  h.bag.kq = { f: [0] };
  for (const f of KQ_STAGES[k].set) setFlag(h, f);
  if (h.bag.hj && h.bag.hj.trial) giveBack(h);
  h.kqRun = null;
  save(h);
  const S = KQ_STAGES[k];
  h.map = S.map; h.x = S.at[0]; h.y = S.at[1];
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return S.name;
}

/* ── 스냅샷 영웅 줄 75 ── 0 이면 아무것도 없다 */
const r1 = (v) => Math.round(v * 10) / 10;
export function packKq(h) {
  const r = h.kqRun;
  if (!r && !h.kqt) return 0;
  const t = r && r.tr;
  return [h.kqt ? 1 : 0, r ? r.R : 0, r && r.rite ? [r.rite.st, r1(r.rite.t)] : 0, r ? r.thr.slice() : 0,
    t ? [t.i, t.life, r1(t.open), t.shield, r1(t.next)] : 0, r && r.sc ? [r.sc.k, r1(r.sc.t)] : 0];
}
export function applyKq(h, a) {
  if (!a) { h.kqv = null; h.kqt = 0; return; }
  const [t, R, rite, thr, tr, sc] = a;
  h.kqt = t;
  h.kqv = { R: R || [-1, 0, 0, 0], rite: rite ? { st: rite[0], t: rite[1] } : null, thr: thr || [], tr: tr ? { i: tr[0], life: tr[1], open: tr[2], shield: tr[3], next: tr[4] } : null,
    sc: sc ? { k: sc[0], t: sc[1] } : null };
}
// 화면 값 — 판정 세계는 h.kqRun, 손님 화면은 스냅샷 값
export function kqView(h) {
  if (!h) return null;
  if (h.kqRun || (h.kqt && !h.kqv)) { const o = {}; applyKq(o, packKq(h)); return o.kqv; }
  return h.kqv || null;
}
