/* ── 히든 직업 010 · 011 획득 루트 판정(12월 19일, 사용자 「획득 루트 상세 기획안 v1」) ─────────────
   자리 · 대사 · 수치는 dancerQuestData.js. 판정은 방장 · 전용 서버만 하고 화면(DancerQuestPanel.jsx)은 같은 함수로 조사 칸을 띄운다.
   키츠네 루트(kqQuest.js)와 같은 틀 — 진행은 가방 bag.dq = { f: [깃발 비트 24개씩] } (저장 · protectDq).
   중간 값은 h.dqRun(저장하지 않는다) = { R, gate(진입 의식), a(지금 막 상태), ask(유일 규칙) }.
   전용 맵 12곳에서는 무희 기술을 빌린다(bag.hj.trial — 막마다 쓸 수 있는 기술은 DQ_SKILLS). 맵을 나가면 돌려준다.
   과녁 · 보스는 허수아비 몸(E.dummyAt)에 m.dq 를 단다 — rpg.js hitMob 이 dqMobHit 로 보낸다. 피해 숫자는 판정에 쓰지 않는다(기믹만 센다).
   전용 맵에서 쓰러지면 경험치 · 물건 손실 없이 그 막 처음 자리로(dqRescue — rpg.js hurtHero 가 먼저 부른다).
   계약은 6막 무희에게 「계약한다」를 고른 순간에만 장부 자리를 묻는다(hiddenAsk). 「계약하지 않는다」 · 창 닫기는 장부를 건드리지 않는다.
   공개: DQ_ROUTE.live — false 면 테스트 서버(g.test)에서만. 판정이 h.dqt 를 세우고 영웅 줄 77 로 화면에 알린다.
   입력 kind "dq": { op: 'act', id, v }. E(엔진, rpg.js dqEngine): fx · say · goMap · place · dummyAt · hurt */
import { DQ_ROUTE, DQ_FLAGS, DQ_SPOTS, DQ_STAGES, DQ_SKILLS, DQ, FD, FR, FD_GATE, FR_GATE, FD1, FD2, FD3, FD4, FD5, FD6, FR1, FR2, FR3, FR4, FR5, FR6, DQ_LINES as L,
  dqMap, dqMapOf, dqMapAt, dqNeed, dqPre, dqSpotMap } from './dancerQuestData.js';
import { unlockDancer, cleanDcJob } from './dancerJob.js';
import { FLAME_NAME, FROST_NAME, FL_FLOWER } from './dancerData.js';
import { hiddenEnforced, hiddenAsk, hiddenReply, holds, HIDDEN_IDS } from './hiddenUnique.js';

const SQ = 0.78, CH = 24, RED = '#ffb0a0', FIRE = '#ffd2a8', ICE = '#d8f2ff', WARN = '#f0dcb4';
const FI = Object.fromEntries(DQ_FLAGS.map((n, i) => [n, i]));
const SPOT_I = Object.fromEntries(DQ_SPOTS.map((s, i) => [s.id, i]));
export const dqSpotById = (id) => DQ_SPOTS[SPOT_I[id]] || null;
export const dqSpotIndex = (id) => (id in SPOT_I ? SPOT_I[id] : -1);
export const dqOn = (h) => !!(DQ_ROUTE.live || (h && h.dqt));
const GATE = { [FD]: FD_GATE, [FR]: FR_GATE };

/* ── 저장 값 ── */
const NCH = Math.ceil(DQ_FLAGS.length / CH);
const chunkMask = (c) => (1 << Math.min(CH, DQ_FLAGS.length - c * CH)) - 1;
export function cleanDq(d) {
  if (!d || typeof d !== 'object') return null;
  const src = Array.isArray(d.f) ? d.f : [];
  const f = Array.from({ length: NCH }, (_, c) => Math.max(0, Math.floor(Number(src[c]) || 0)) & chunkMask(c));
  while (f.length > 1 && !f[f.length - 1]) f.pop();
  return f.some(Boolean) ? { f } : null;
}
// 화면 저장 · 계정 만들기로는 진행을 만들 수 없다 — 장부에 이미 있는 기록만 남긴다(protectKq 와 같은 꼴)
export function protectDq(data, old) {
  if (!data || typeof data !== 'object' || !data.bag || typeof data.bag !== 'object') return data;
  const bag = { ...data.bag }, keep = cleanDq(old && old.bag && old.bag.dq);
  if (keep) bag.dq = keep; else delete bag.dq;
  return { ...data, bag };
}
const dqBag = (h) => h.bag.dq || (h.bag.dq = { f: [0] });
export function dqHas(h, name) {
  const i = FI[name];
  if (i == null || !h || !h.bag || !h.bag.dq) return false;
  return !!(((h.bag.dq.f || [])[Math.floor(i / CH)] || 0) & (1 << (i % CH)));
}
function setFlag(h, name) {
  const i = FI[name];
  if (i == null || dqHas(h, name)) return false;
  const f = dqBag(h).f, c = Math.floor(i / CH);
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
export const dqCond = (h, c) => !c || [].concat(c).every((n) => (n[0] === '!' ? !dqHas(h, n.slice(1)) : dqHas(h, n)));
// 진짜 가방 — 시험 중 빌린 값이면 원래 값
const realHj = (h) => { const hj = h && h.bag && h.bag.hj; return hj && hj.trial ? hj.prev || null : hj; };
const holder = (h, job) => !!(realHj(h) && realHj(h).active === job && realHj(h).jobs && realHj(h).jobs[job]);
// 지금 가진 다른 히든 직업(계약하면 그 자리를 내려놓는다)
export function dqOtherHidden(h, job) {
  if (!h || !h.bag) return '';
  const bag = { ...h.bag, hj: realHj(h) };
  return HIDDEN_IDS.find((id) => id !== job && holds(bag, id)) || '';
}

/* ── 조사 자리 ── */
const dist = (h, at) => Math.hypot(h.x - at[0], (h.y - at[1]) / SQ);
const d2 = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) / SQ);
export function dqSpotShown(h, s) {
  if (!dqOn(h) || !h || !h.bag || h.map !== s.map) return false;
  if (dqMap(s.map) && !dqHas(h, dqNeed(s.map))) return false;   // 문을 거치지 않고 들어온 맵에서는 아무것도 하지 않는다
  return dqCond(h, s.show);
}
export function dqSpotNear(h, npcOk) {
  if (!h || !h.bag || h.down > 0 || !dqOn(h) || !dqSpotMap(h.map)) return null;
  let best = null, bd = 1e9;
  for (const s of DQ_SPOTS) {
    if (s.map !== h.map || (s.npc && !npcOk)) continue;
    const d = dist(h, s.at);
    if (d <= s.r && d < bd && dqSpotShown(h, s)) { best = s; bd = d; }
  }
  return best;
}

/* ── 결과 — 화면 창이 읽는다(영웅 줄 77 의 R = [자리 차례, 결과, 번호, 덧붙인 수]) ── 1 됨 · 2 틀림 · 3 잠김 · 4 이미 다른 사람 · 5 서버 계정 없음 · 6 이미 함 · 7 장부 오류 */
const run = (h) => h.dqRun || (h.dqRun = { R: [-1, 0, 0, 0], gate: null, a: null, ask: null });
function res(h, s, code, extra = 0) { const r = run(h); r.R = [s ? dqSpotIndex(s.id) : -1, code, (r.R[2] + 1) % 1000, extra]; r.keep = 3; }
const tell = (E, g, h, text, color = FIRE) => E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 120, text, color, t: 1.6, life: 1.6, who: h.pi });
const goHome = (E, g, h, job) => { const G = GATE[job]; E.goMap(g, h, G.map, G.back); };

/* ── 입력 ── */
export function dqInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || h.down > 0 || !req || typeof req !== 'object') return;
  h.dqt = g.test ? 1 : 0;
  if (!dqOn(h) || req.op !== 'act') return;
  const s = dqSpotById(req.id);
  if (!s || s.map !== h.map || !dqSpotShown(h, s) || dist(h, s.at) > s.r * 1.6) return;
  const a = s.act;
  if (a.k === 'ask' || a.k === 'read') { setAll(h, a.set); return void res(h, s, 1); }
  if (a.k === 'gate') return void gateAct(E, g, h, s);
  if (a.k === 'door') {
    if (a.to === 'out') return void goHome(E, g, h, a.job);
    if (!dqHas(h, dqNeed(a.to))) return void res(h, s, 3);
    return void E.goMap(g, h, a.to, dqMapOf(a.to).spawn);
  }
  if (a.k === 'npc') return void contract(E, g, h, s, req.v);
}

/* 진입 의식 — 결과 덧붙인 수: 0 그냥 봄 · 1 정지 끝(첫 반응) · 2 지핌(n 은 R[3] 위 비트) · 3 붉은 원(010) / 서리(011) · 5 열림 · 6 이미 열림(이어 가기) · 9 끝남 */
function furthest(h, job) {   // 이어 갈 막 — 끝내지 않은 첫 막
  const p = dqPre(job);
  for (let k = 1; k <= 5; k++) if (!dqHas(h, `${p}a${k}`)) return dqMapAt(job, k);
  return dqMapAt(job, 6);
}
function gateAct(E, g, h, s) {
  const job = s.act.job, p = dqPre(job), G = GATE[job], r = run(h);
  if (dqHas(h, `${p}claim`) || holder(h, job)) return void res(h, s, 1, 9);
  if (dqHas(h, `${p}open`)) { const m = furthest(h, job); E.goMap(g, h, m.id, m.spawn); return void res(h, s, 1, 6); }
  const q = r.gate && r.gate.job === job ? r.gate : null;
  if (!q || q.st < 1) return void res(h, s, 1, 0);
  if (job === FD) {
    if (q.st >= 1 && q.n < G.stoke) {
      q.n++;
      E.fx(g, h.map, { kind: 'burst', x: G.at[0], y: G.at[1] - 30, r: 30, color: '#ff7a4a', n: 8, t: 0.5, life: 0.5, snd: 'lvCall' });
      if (q.n >= G.stoke) { q.st = 3; q.t = 0; q.at = [h.x, h.y]; q.sw = h.dqFire || 0; E.fx(g, h.map, { kind: 'sk_dq_ring', job, x: h.x, y: h.y, r: G.ring, t: G.swingT, life: G.swingT }); return void res(h, s, 1, 3); }
      return void res(h, s, 1, 2 + q.n * 16);
    }
    return void res(h, s, 1, 3);
  }
  // 011 — 서리가 번진 뒤 조사 한 번 → 단 한 번 벤다
  if (q.st === 1) { q.st = 2; q.t = 0; q.sw = h.dqFire || 0; return void res(h, s, 1, 3); }
  res(h, s, 1, 3);
}
function tickGate(E, g, h, r, dt) {
  const near = [FD, FR].find((job) => GATE[job].map === h.map && dist(h, GATE[job].at) <= GATE[job].r && !dqHas(h, `${dqPre(job)}open`));
  if (!near) { r.gate = null; return; }
  const G = GATE[near];
  let q = r.gate && r.gate.job === near ? r.gate : (r.gate = { job: near, st: 0, t: 0, n: 0, last: [h.x, h.y], hp: h.hp });
  const moved = Math.hypot(h.x - q.last[0], h.y - q.last[1]) > 1.5, hurt = h.hp < q.hp - 0.5;
  q.last = [h.x, h.y]; q.hp = h.hp;
  if (near === FD) {
    if (q.st === 3) {                                // 붉은 원 — 그 자리에서 세 번 휘두른다
      q.t += dt;
      if (dist(h, q.at) > G.ring) { r.gate = null; return; }
      const n = (h.dqFire || 0) - q.sw;
      if (n >= G.swings) return void openRoute(E, g, h, FD);
      if (q.t > G.swingT) { q.st = 1; q.n = 0; tell(E, g, h, '불씨가 사그라든다'); }
      return;
    }
    if (moved && q.st < 1) { q.t = 0; return; }
    if (q.st === 0 && (q.t += dt) >= G.still) { q.st = 1; E.fx(g, h.map, { kind: 'sk_dq_glint', job: FD, x: G.at[0], y: G.at[1], t: 1.2, life: 1.2, snd: 'lvCall' }); }
    return;
  }
  // 011 — 피해 · 이동 · 기술 없이 5초 → 서리 · 조사 → 단 한 번 베기(1초 안에 또 베면 처음부터)
  const used = !!(h.dc && h.dc.lock > 0);
  if (q.st <= 1 && (moved || hurt || used)) { q.st = 0; q.t = 0; return; }
  if (q.st === 0 && (q.t += dt) >= G.still) { q.st = 1; E.fx(g, h.map, { kind: 'sk_dq_glint', job: FR, x: G.at[0], y: G.at[1], t: 1.2, life: 1.2, snd: 'lvCall' }); return; }
  if (q.st === 2) { const n = (h.dqFire || 0) - q.sw; if (n >= 1) { q.st = 3; q.t = 0; } return; }
  if (q.st === 3) {
    const n = (h.dqFire || 0) - q.sw;
    if (n >= 2) { q.st = 0; q.t = 0; tell(E, g, h, L.frCancel, ICE); return; }
    if ((q.t += dt) >= G.cancel) openRoute(E, g, h, FR);
  }
}
function openRoute(E, g, h, job) {
  const p = dqPre(job), G = GATE[job];
  run(h).gate = null;
  setAll(h, `${p}open`);
  E.fx(g, h.map, { kind: 'sk_dq_open', job, x: G.at[0], y: G.at[1], t: 1.4, life: 1.4, snd: 'bless' });
  const m = dqMapAt(job, 1);
  E.goMap(g, h, m.id, m.spawn);
}

/* ── 빌린 기술 ── */
function borrow(h, job) {
  const hj = h.bag.hj;
  if (holder(h, job) && !(hj && hj.trial)) return;   // 이미 이 직업을 가졌다 — 제 것으로
  if (hj && hj.trial && hj.active === job) return;
  const prev = hj && hj.trial ? hj.prev || null : hj || null;
  h.bag.hj = { active: job, jobs: { [job]: cleanDcJob({ lv: DQ.lv }) }, version: 1, trial: 1, prev };
  h.dc = null; h.dcv = null; save(h);
}
function giveBack(h) {
  const hj = h.bag.hj;
  if (hj && hj.trial && (hj.active === FD || hj.active === FR)) { if (hj.prev) h.bag.hj = hj.prev; else delete h.bag.hj; h.dc = null; h.dcv = null; save(h); }
}
// 이 막에서 쓸 수 있는 기술인가(dancerJob.js dancerInput 이 묻는다) — 제 직업이면 다 된다
export function dqSkillOk(h, s) {
  if (!h || !dqMap(h.map) || !(h.bag.hj && h.bag.hj.trial)) return true;
  return (DQ_SKILLS[h.map] || []).includes(s);
}

/* ── 과녁 · 보스(허수아비 몸 + m.dq 종류) ── 1 잿빛 허수아비 · 2 잿빛 인형 · 3 봉인 등불 · 4 잿빛 무희의 허상 · 5 얼음 수정 · 6 목각 인형 · 7 서리 검객 · 8 봉인핵 · 9 설야의 검영 · 10 먼 수정 */
const myMobs = (g, h) => g.mobs.filter((m) => m.dq && m.own === h.pi && !m.dead);
function clearMobs(g, h) { g.mobs = g.mobs.filter((m) => !(m.dq && m.own === h.pi)); }
function mob(E, g, h, kind, x, y, o = {}) {
  const m = E.dummyAt(g, h.map, x, y);
  Object.assign(m, { dq: kind, own: h.pi, dqOwner: h.who, hp: 1e9, max: 1e9, rad: kind === 4 || kind === 9 ? 46 : 24, boss: 0, dqf: 0, ax: -1, ...o });
  return m;
}

/* ── 막 상태 a = { map, n(진행), v[](칸마다 진행), t(시계), k(단계), warn, burn(소각 묶음) } ── */
function initAct(E, g, h) {
  clearMobs(g, h);
  const a = { map: h.map, n: 0, v: [], t: 0, k: 0, warn: null, burn: null, bl: null, alt: 0, cd: 0 };
  const id = h.map;
  if (id === 'fd_entry') FD1.pans.forEach(([x, y]) => mob(E, g, h, 1, x, y));
  if (id === 'fd_court') courtWave(E, g, h, a);
  if (id === 'fd_bridge') { a.v = [0, 0, 0]; a.z = [null, null, null]; FD4.lamps(0).concat(FD4.lamps(1), FD4.lamps(2)).forEach(([x, y], i) => mob(E, g, h, 3, x, y, { dqi: i })); }
  if (id === 'fd_stage') mob(E, g, h, 4, FD5.boss[0], FD5.boss[1]);
  if (id === 'fr_veranda') { a.v = [0, 0, 0]; FR1.doors.forEach((d, i) => mob(E, g, h, 5, d.at[0], d.at[1], { dqi: i })); }
  if (id === 'fr_garden') { a.v = [0, 0]; gardenDolls(E, g, h); mob(E, g, h, 10, FR2.seal[0], FR2.seal[1]); }
  if (id === 'fr_mirror') { mob(E, g, h, 7, FR3.front[0], FR3.front[1], { dqi: 0 }); mob(E, g, h, 7, FR3.back[0], FR3.back[1], { dqi: 1, ax: 1 }); }
  if (id === 'fr_well') [0, 1, 2].forEach((i) => mob(E, g, h, 8, FR4.well[0], FR4.well[1], { dqi: i, dqOpen: 0 }));
  if (id === 'fr_moon') mob(E, g, h, 9, FR5.boss[0], FR5.boss[1]);
  return a;
}
function courtWave(E, g, h, a) {
  clearMobs(g, h);
  a.t = 0; a.burn = null;
  FD3.waves[a.n].forEach(([x, y], i) => mob(E, g, h, 2, x, y, { dqi: i }));
}
function gardenDolls(E, g, h) {
  g.mobs = g.mobs.filter((m) => !(m.dq === 6 && m.own === h.pi));
  const [cx, cy] = FR2.plate;
  [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([ux, uy], i) => mob(E, g, h, 6, cx + ux * FR2.from, cy + uy * FR2.from * SQ, { dqi: i, ux, uy }));
}
function clearAct(E, g, h, n) {
  const job = dqMapOf(h.map).job, p = dqPre(job);
  setAll(h, `${p}a${n}`);
  clearMobs(g, h);
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 140, text: L.clear(n), color: job === FD ? FIRE : ICE, t: 2, life: 2, snd: 'lvup', who: h.pi });
  E.fx(g, h.map, { kind: 'sk_dq_open', job, x: 1900, y: 760, t: 1.4, life: 1.4 });
  run(h).a.done = 1;
}
const actDone = (h) => { const m = dqMapOf(h.map); return !!m && m.act < 6 && dqHas(h, `${dqPre(m.job)}a${m.act}`); };

/* 맞았다 — 막마다 기믹만 센다. 시험 주인만. rpg.js hitMob 이 먼저 부른다 */
export function dqMobHit(E, g, h, m, raw) {
  if (!h || m.own !== h.pi || m.dqOwner !== h.who || m.map !== h.map || !h.dqRun || !h.dqRun.a || h.dqRun.a.map !== h.map) return 0;
  const a = h.dqRun.a, tag = h.dcTag || {}, k = tag.k || '';
  m.flash = 0.12;
  if (a.done) return 1;
  if (k === 'flBurn') {                                   // 소각 묶음 — 이번 시전(cast)마다 몹별 만개 꽃 수 · 불기둥
    if (!a.burn || a.burn.cast !== tag.cast) a.burn = { cast: tag.cast, hits: {}, pil: {}, unripe: 0, end: 0 };
    if (tag.part === 'pillar') a.burn.pil[m.id] = 1;
    else if (tag.part === 'ripe') a.burn.hits[m.id] = (a.burn.hits[m.id] || 0) + 1;
    else a.burn.unripe++;
    return 1;
  }
  const id = h.map;
  if (id === 'fd_bridge' && m.dq === 3 && k === 'flPhoenix') {
    const seg = Math.floor(m.dqi / 3);
    if (a.v[seg]) return 1;
    const z = a.z[seg] && a.z[seg].cast === tag.cast ? a.z[seg] : (a.z[seg] = { cast: tag.cast, n: {} });
    z.n[m.dqi] = 1;
    m.dqf = 1;
    if (Object.keys(z.n).length >= 3) { a.v[seg] = 1; E.fx(g, h.map, { kind: 'sk_dq_open', job: FD, x: m.x, y: m.y, t: 1, life: 1, snd: 'lvCallBurst' }); tell(E, g, h, `등불 구간 ${a.v.filter(Boolean).length}/3`); }
    return 1;
  }
  if (id === 'fd_stage' && m.dq === 4 && k === 'flWeapon' && a.n === 1) {
    if (!tag.emp) { if (!(m.numT > 0)) { E.say(g, m.map, m.x, m.y - 160, '화신이 아니면 닿지 않는다', WARN); m.numT = 1; } return 1; }
    if (!a.fan || a.fan.cast !== tag.cast) a.fan = { cast: tag.cast, n: 0 };
    if (++a.fan.n >= FD5.fanHits) breakLayer(E, g, h, a, m);
    return 1;
  }
  if (id === 'fr_veranda' && m.dq === 5) {
    const i = m.dqi, D = FR1.doors[i];
    if (k !== 'basic' || a.v[i] >= D.hits) return 1;
    const cur = a.v.findIndex((v, j) => v < FR1.doors[j].hits);
    if (cur !== i) { say(E, g, m, '앞 문부터'); return 1; }
    if ((tag.tier || 0) < D.tier) { say(E, g, m, `더 차갑게 — ${['36.5', '0', '−50', '−100'][D.tier]}℃ 이하`); return 1; }
    a.v[i]++;
    if (a.v[i] >= D.hits) { m.dqf = 1; E.fx(g, h.map, { kind: 'sk_dq_shatter', x: m.x, y: m.y, t: 0.8, life: 0.8, snd: 'lvCallBurst' }); }
    return 1;
  }
  if (id === 'fr_garden') {
    if (m.dq === 6 && k === 'frLotus' && tag.part === 'bloom' && !a.v[0]) { if (!a.bl || a.bl.cast !== tag.cast) a.bl = { cast: tag.cast, n: {}, t: 0 }; a.bl.n[m.dqi] = 1; return 1; }
    if (m.dq === 10 && k === 'frPetal' && !a.v[1]) {
      if ((tag.tier || 0) < FR2.waveTier) { say(E, g, m, '꽃잎이 닿지 않는다 — −200℃ 이하'); return 1; }
      a.v[1] = 1; m.dqf = 1; E.fx(g, h.map, { kind: 'sk_dq_shatter', x: m.x, y: m.y, t: 0.8, life: 0.8, snd: 'lvCallBurst' });
      if (a.v[0]) clearAct(E, g, h, 2);
    }
    return 1;
  }
  if (id === 'fr_well' && m.dq === 8 && m.dqf !== 1) {   // dqf 2 = 외갑이 깨진 동안(그림용)
    if (k === 'frTree' && !(m.dqOpen > 0)) { m.dqOpen = FR4.open; E.fx(g, h.map, { kind: 'sk_dq_shatter', x: m.x, y: m.y, t: 0.5, life: 0.5 }); return 1; }
    if (k === 'frPetal' && tag.part === 'shatter') {
      if (!(m.dqOpen > 0)) { say(E, g, m, '외갑이 단단하다 — 천년설목'); return 1; }
      if (!FR4.tiers.includes(tag.tier || 0)) { say(E, g, m, '온도가 맞지 않는다 — −200℃~−250℃'); return 1; }
      m.dqf = 1; m.dqOpen = 0; a.n++;
      E.fx(g, h.map, { kind: 'sk_dq_shatter', x: m.x, y: m.y, t: 1, life: 1, snd: 'lvCallBurst' });
      tell(E, g, h, `봉인핵 ${a.n}/3`, ICE);
      if (a.n >= 3) clearAct(E, g, h, 4);
    }
    return 1;
  }
  if (id === 'fr_moon' && m.dq === 9 && k === 'frWeapon') {
    if (!(a.crack > 0)) { say(E, g, m, '균열이 없다 — 받아치거나 흘려라'); return 1; }
    if ((tag.tier || 0) < FR5.tier) { say(E, g, m, '절대영도가 아니다'); return 1; }
    if (a.lastCast === tag.cast) return 1;
    a.lastCast = tag.cast; a.crack = 0; a.n++;
    E.fx(g, h.map, { kind: 'sk_dq_shatter', x: m.x, y: m.y, t: 1.2, life: 1.2, snd: 'lvCallBurst' });
    tell(E, g, h, `절대 파쇄 ${a.n}/${FR5.need}`, ICE);
    if (a.n >= FR5.need) clearAct(E, g, h, 5);
    return 1;
  }
  return 1;
}
function say(E, g, m, text) { if (!(m.numT > 0)) { E.say(g, m.map, m.x, m.y - 120, text, WARN); m.numT = 1; } }
function breakLayer(E, g, h, a, m) {
  a.n++; a.fan = null;
  E.fx(g, h.map, { kind: 'sk_dq_shatter', x: m.x, y: m.y, fire: 1, t: 1, life: 1, snd: 'lvCallBurst' });
  tell(E, g, h, `화염 결계 ${a.n}/3`);
  if (a.n >= 3) clearAct(E, g, h, 5);
}

/* 소각 — 시작할 때 꽃 목록(자리 · 만개 여부)으로 판정하는 막(1 · 2 · 4 · 6) */
const nearRipe = (list, p, r) => list.some((f) => f.ripe && d2([f.x, f.y], p) <= r);
function onBurnList(E, g, h, a, list) {
  const id = h.map;
  if (id === 'fd_entry') {
    const ok = FD1.pans.filter((p) => nearRipe(list, p, FD1.near)).length;
    if (ok >= FD1.pans.length) return clearAct(E, g, h, 1);
    if (list.some((f) => !f.ripe)) { E.fx(g, h.map, { kind: 'sk_dq_smoke', x: h.x, y: h.y, t: 1, life: 1 }); return tell(E, g, h, '미성숙 소각 — 꽃이 하얗게 시든다', WARN); }
    return tell(E, g, h, `화반 ${ok}/${FD1.pans.length}`);
  }
  if (id === 'fd_gallery') {
    const marks = [...FD2.altars, ...FD2.seals], ok = marks.filter((p) => nearRipe(list, p, FD2.near)).length;
    if (ok >= marks.length) return clearAct(E, g, h, 2);
    return tell(E, g, h, `불이 닿은 자리 ${ok}/${marks.length}`);
  }
  if (id === 'fd_bridge' && a.v.every(Boolean)) {
    if (list.filter((f) => f.ripe).length >= FD4.burn) return clearAct(E, g, h, 4);
    return tell(E, g, h, '만개한 꽃이 모자란다');
  }
  if (id === 'fd_hearth' && !dqHas(h, 'fd_lit')) {
    const n = list.filter((f) => f.ripe && d2([f.x, f.y], FD6.hearth) <= FD6.r).length;
    if (n >= FD6.need) { setAll(h, 'fd_lit'); E.fx(g, h.map, { kind: 'sk_dq_open', job: FD, x: FD6.hearth[0], y: FD6.hearth[1], big: 1, t: 2, life: 2, snd: 'bless' }); return tell(E, g, h, '화로가 붉게 타오른다'); }
    return tell(E, g, h, `화로 둘레 만개한 꽃 ${n}/${FD6.need}`);
  }
}
// 소각 묶음이 끝났다 — 몹에 닿은 수로 판정하는 막(3 · 5)
function onBurnHits(E, g, h, a, B) {
  const id = h.map;
  if (id === 'fd_court') {
    const ms = myMobs(g, h).filter((m) => m.dq === 2).sort((x, y) => x.dqi - y.dqi), ns = ms.map((m) => B.hits[m.id] || 0);
    if (ms.length && ns.every((n) => n >= FD3.need)) {
      if (a.n + 1 >= FD3.waves.length) return clearAct(E, g, h, 3);
      a.n++; courtWave(E, g, h, a); return tell(E, g, h, `${a.n}무리 통과`);
    }
    const capped = ns.some((n) => n >= FL_FLOWER.perFoe) ? ' · 한 인형엔 넷까지' : '';
    return tell(E, g, h, `인형 ${ns.join(' · ')} — 셋 모두 ${FD3.need} 이상${capped}`, WARN);
  }
  if (id === 'fd_stage') {
    const boss = myMobs(g, h).find((m) => m.dq === 4);
    if (!boss) return;
    const n = B.hits[boss.id] || 0;
    if (a.n === 0) { if (n >= FD5.burnHits) return breakLayer(E, g, h, a, boss); return tell(E, g, h, `만개한 꽃 ${n}/${FD5.burnHits}`, WARN); }
    if (a.n === 2) { if (n >= FD5.burnHits && B.pil[boss.id]) return breakLayer(E, g, h, a, boss); return tell(E, g, h, `만개한 꽃 ${n}/${FD5.burnHits}${B.pil[boss.id] ? '' : ' · 불기둥이 닿지 않았다'}`, WARN); }
  }
}

/* ── 막마다 시간 ── */
function tickAct(E, g, h, r, dt) {
  if (!r.a || r.a.map !== h.map) r.a = initAct(E, g, h);
  const a = r.a, s = h.dc;
  a.t += dt;
  if (s && h.bag.hj && h.bag.hj.trial) for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt * (DQ.cdRate - 1));   // 체험 중 대기 시간 — 빠르게
  if (s) for (const q of s.acts) if (q.k === 'burn' && !q.dqSeen) { q.dqSeen = 1; onBurnList(E, g, h, a, q.list); }
  if (a.burn && !(s && s.acts.some((q) => q.k === 'burn'))) { const B = a.burn; a.burn = null; if (!a.done) onBurnHits(E, g, h, a, B); }
  for (const m of myMobs(g, h)) if (m.numT > 0) m.numT -= dt;
  const id = h.map;
  if (id === 'fr_sanctum') return void tick6(E, g, h, a, dt);
  if (a.done || actDone(h)) return;
  if (id === 'fd_gallery' && s) {                          // 성화대 꽃이 소각 없이 사라졌다 — 열세 번째가 밀어냈다
    let bits = 0;
    FD2.altars.forEach((p, i) => { if (s.fl.some((f) => d2([f.x, f.y], p) <= FD2.near)) bits |= 1 << i; });
    if ((a.alt & ~bits) && !s.acts.some((q) => q.k === 'burn')) tell(E, g, h, '가장 먼저 핀 성화대 꽃이 졌다', WARN);
    a.alt = bits;
  }
  if (id === 'fd_court' && a.t > FD3.limit) { tell(E, g, h, '시간이 다 됐다 — 이 무리를 다시', WARN); courtWave(E, g, h, a); }
  if (id === 'fd_bridge') bridge(E, g, h, a, dt);
  if (id === 'fd_stage') boss(E, g, h, a, dt, FD5, 4);
  if (id === 'fr_veranda' && a.v.every((v, i) => v >= FR1.doors[i].hits) && s && dist(h, FR1.rest) <= FR1.restR && s.tier === 0 && s.idle >= 2) clearAct(E, g, h, 1);
  if (id === 'fr_garden') garden(E, g, h, a, dt);
  if (id === 'fr_mirror') mirror(E, g, h, a, dt);
  if (id === 'fr_well') well(E, g, h, a, dt);
  if (id === 'fr_moon') { if (a.crack > 0) a.crack -= dt; boss(E, g, h, a, dt, FR5, 9); }
}
// 6막 — 불 · 거울
function tick6(E, g, h, a, dt) {
  if (h.map === 'fr_sanctum' && !dqHas(h, 'fr_lit')) {
    const n = h.dqFire || 0;
    if (a.sw == null) a.sw = n;
    if (n > a.sw) {
      a.sw = n;
      if (dist(h, FR6.mirror) > FR6.r) return;
      if (h.dc && h.dc.tier > 0) return void E.say(g, h.map, FR6.npc[0], FR6.npc[1] - 150, L.frWarm, ICE);
      setAll(h, 'fr_lit');
      E.fx(g, h.map, { kind: 'sk_dq_open', job: FR, x: FR6.mirror[0], y: FR6.mirror[1], big: 1, t: 2, life: 2, snd: 'bless' });
      tell(E, g, h, '거울이 백매화로 메워진다', ICE);
    }
  }
}

// 4막 다리 — 붉은 파동(구간마다 왼쪽에서 오른쪽으로) · 맞은 수
export const dqWaveX = (k, t) => { const [x0, x1] = FD4.segs[k], T = t % FD4.wave.gap, x = x0 + T * FD4.wave.speed; return x <= x1 ? x : -1; };
function bridge(E, g, h, a, dt) {
  const k = FD4.segs.findIndex(([x0, x1]) => h.x >= x0 && h.x <= x1);
  if (k < 0 || a.v[k]) return;
  const x = dqWaveX(k, a.t + k * 0.9), pass = Math.floor((a.t + k * 0.9) / FD4.wave.gap);
  if (x < 0 || Math.abs(x - h.x) > FD4.wave.w / 2 || a.hitPass === `${k}:${pass}`) return;
  a.hitPass = `${k}:${pass}`;
  if (h.inv > 0) return void E.say(g, h.map, h.x, h.y - 80, '흘렸다', FIRE);
  a.k++;
  E.fx(g, h.map, { kind: 'burst', x: h.x, y: h.y - 30, r: 40, color: '#ff6a4a', n: 10, t: 0.4, life: 0.4, snd: 'slash' });
  E.say(g, h.map, h.x, h.y - 96, `파동 ${a.k}/${FD4.hits}`, RED);
  if (a.k >= FD4.hits) { a.k = 0; E.place(g, h, FD4.segs[k][0] + 40, 760); tell(E, g, h, '구간 처음으로', WARN); }
}

// 보스(5막 둘 다) — 둘레를 돌며 예고 뒤 베기 · 둘레 터뜨리기. 맞으면 최대 체력 비율 피해(쓰러지면 dqRescue)
function boss(E, g, h, a, dt, B, kind) {
  const m = myMobs(g, h).find((q) => q.dq === kind);
  if (!m) return;
  const job = kind === 4 ? FD : FR;
  m.dqf = kind === 9 ? (a.crack > 0 ? 1 : 0) : a.n;
  if (!a.warn) {                                           // 무대 가운데 둘레를 천천히 돈다
    a.ang = (a.ang || 0) + dt * (B.spd / B.roam);
    const tx = B.boss[0] + Math.cos(a.ang) * B.roam * 0.6, ty = B.boss[1] + Math.sin(a.ang) * B.roam * 0.4 * SQ;
    const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 1, st = Math.min(d, B.spd * dt);
    if (!a.burn) { m.x += (dx / d) * st; m.y += (dy / d) * st; m.moving = 1; } else { a.ang -= dt * (B.spd / B.roam); m.moving = 0; }   // 불에 휩싸인 동안은 멈춘다(정한 값)
    m.ax = h.x < m.x ? -1 : 1;
    if ((a.cd = (a.cd || B.gap) - dt) > 0) return;
    a.cd = B.gap; a.k = (a.k || 0) + 1;
    const dx2 = h.x - m.x, dy2 = (h.y - m.y) / SQ, L0 = Math.hypot(dx2, dy2) || 1, kk = a.k % 3 === 0 ? 'ring' : 'slash';
    a.warn = { k: kk, x: m.x, y: m.y, dx: dx2 / L0, dy: dy2 / L0, t: 0 };
    E.fx(g, h.map, { kind: 'sk_dq_warn', job, k: kk, x: m.x, y: m.y, dx: dx2 / L0, dy: dy2 / L0, len: B.slash.len, w: B.slash.w, r: B.ring, d: B.warn, t: B.warn, life: B.warn });
    return;
  }
  m.moving = 0;
  const w = a.warn;
  if ((w.t += dt) < B.warn) return;
  a.warn = null;
  const px = h.x - w.x, py = (h.y - w.y) / SQ, along = px * w.dx + py * w.dy, side = Math.abs(px * w.dy - py * w.dx);
  const hit = w.k === 'ring' ? Math.hypot(px, py) <= B.ring : along > -20 && along < B.slash.len && side < B.slash.w / 2;
  E.fx(g, h.map, { kind: 'sk_dq_hit', job, k: w.k, x: w.x, y: w.y, dx: w.dx, dy: w.dy, len: B.slash.len, w: B.slash.w, r: B.ring, t: 0.45, life: 0.45, snd: 'slash' });
  if (!hit) return;
  if (kind === 9 && h.inv > 0) { a.crack = FR5.crack; return void tell(E, g, h, '흘렸다 — 균열이 열린다', ICE); }
  E.hurt(g, h, Math.max(1, h.max * B.dmg), m);
  if (kind === 9 && h.dc && h.dc.mirror && h.dc.mirror.ok) { a.crack = FR5.crack; tell(E, g, h, '받아쳤다 — 균열이 열린다', ICE); }
}

// 2막 정원 — 인형이 발판으로 좁혀 오고 멈춘다. 빙화개화 한 번에 넷을 맞혔는지(다음 틱에 센다)
function garden(E, g, h, a, dt) {
  if (a.bl && (a.bl.t += dt) > 0.15) {
    const n = Object.keys(a.bl.n).length; a.bl = null;
    if (n >= 4) {
      a.v[0] = 1; g.mobs = g.mobs.filter((m) => !(m.dq === 6 && m.own === h.pi));
      tell(E, g, h, '넷을 한 번에 얼렸다', ICE);
      if (a.v[1]) return void clearAct(E, g, h, 2);
    } else { tell(E, g, h, `닿은 인형 ${n}/4 — 더 넓게`, WARN); gardenDolls(E, g, h); }
  }
  if (a.v[0]) return;
  for (const m of myMobs(g, h)) {
    if (m.dq !== 6) continue;
    const stop = FR2.stop[m.dqi], tx = FR2.plate[0] + m.ux * stop, ty = FR2.plate[1] + m.uy * stop * SQ;
    const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy);
    if (d < 2) { m.moving = 0; continue; }
    const st = Math.min(d, FR2.spd * dt); m.x += (dx / d) * st; m.y += (dy / d) * st; m.moving = 1; m.ax = dx < 0 ? -1 : 1;
  }
}

// 3막 거울 회랑 — 발판에 서면 예고 · 베기. 받아치면 다음 차수, 못 받으면 쉬었다가 그 차수부터
function mirror(E, g, h, a, dt) {
  const on = dist(h, FR3.plate) <= FR3.plateR, ms = myMobs(g, h), front = ms.find((m) => m.dqi === 0), back = ms.find((m) => m.dqi === 1);
  if (!front || !back) return;
  if (a.rest > 0) { a.rest -= dt; return; }
  if (!a.warn) {
    if (!on) return;
    a.warn = { t: 0 };
    const from = a.n === 2 ? [front, back] : [front];
    for (const m of from) E.fx(g, h.map, { kind: 'sk_dq_warn', job: FR, k: 'slash', x: m.x, y: m.y, dx: m === front ? -1 : 1, dy: 0, len: 260, w: 70, d: FR3.warn, t: FR3.warn, life: FR3.warn });
    return;
  }
  if (!on) { a.warn = null; return; }
  if ((a.warn.t += dt) < FR3.warn) return;
  a.warn = null; a.rest = FR3.rest;
  const src = a.n === 2 ? back : front;
  if (a.n === 2) E.fx(g, h.map, { kind: 'sk_dq_hit', job: FR, k: 'slash', x: front.x, y: front.y, dx: -1, dy: 0, len: 260, w: 70, t: 0.4, life: 0.4 });
  E.fx(g, h.map, { kind: 'sk_dq_hit', job: FR, k: 'slash', x: src.x, y: src.y, dx: src === front ? -1 : 1, dy: 0, len: 260, w: 70, t: 0.4, life: 0.4, snd: 'slash' });
  E.hurt(g, h, Math.max(1, h.max * FR3.dmg), src);
  if (h.dc && h.dc.mirror && h.dc.mirror.ok) {
    a.n++;
    tell(E, g, h, `반격 ${a.n}/3`, ICE);
    if (a.n >= 3) clearAct(E, g, h, 3);
  } else tell(E, g, h, a.n === 2 ? '두 갈래 검기 — 화경전생으로 받아쳐라' : '화경전생으로 받아쳐라', WARN);
}

// 4막 우물 — 핵이 둘레를 돈다 · 바닥 균열이 내 자리 근처에서 터진다
function well(E, g, h, a, dt) {
  a.ang = (a.ang || 0) + dt * FR4.turn;
  for (const m of myMobs(g, h)) {
    if (m.dq !== 8) continue;
    const t = a.ang + (m.dqi * Math.PI * 2) / 3;
    m.x = FR4.well[0] + Math.cos(t) * FR4.orbit; m.y = FR4.well[1] + Math.sin(t) * FR4.orbit * SQ;
    if (m.dqOpen > 0) m.dqOpen -= dt;
    m.dqf = m.dqf === 1 ? 1 : m.dqOpen > 0 ? 2 : 0;
  }
  const C = FR4.crack;
  if (a.warn) {
    if ((a.warn.t += dt) < C.warn) return;
    const w = a.warn; a.warn = null;
    E.fx(g, h.map, { kind: 'sk_dq_hit', job: FR, k: 'ring', x: w.x, y: w.y, r: C.r, t: 0.4, life: 0.4, snd: 'slash' });
    if (Math.hypot(h.x - w.x, (h.y - w.y) / SQ) <= C.r) { if (h.inv > 0) E.say(g, h.map, h.x, h.y - 80, '회피', ICE); else E.hurt(g, h, Math.max(1, h.max * C.dmg), { x: w.x, y: w.y }); }
    return;
  }
  if ((a.cd = (a.cd || C.gap) - dt) > 0) return;
  a.cd = C.gap;
  const ang = (a.t * 2.3) % (Math.PI * 2), off = 40 + ((a.t * 37) % 60);
  a.warn = { x: h.x + Math.cos(ang) * off, y: h.y + Math.sin(ang) * off * SQ, t: 0 };
  E.fx(g, h.map, { kind: 'sk_dq_warn', job: FR, k: 'ring', x: a.warn.x, y: a.warn.y, r: C.r, d: C.warn, t: C.warn, life: C.warn });
}

/* 쓰러졌다 — 전용 맵이면 손실 없이 그 막 처음 자리로(체력 가득 · 36.5℃). rpg.js hurtHero 가 쓰러짐 처리 전에 부른다 */
export function dqRescue(E, g, h) {
  if (!h || !dqMap(h.map) || !dqOn(h)) return false;
  h.hp = h.max;
  if (h.dc) { const s = h.dc; s.acts = []; s.bfs = []; s.fl = []; s.ult = 0; s.ultCast = 0; s.mirror = null; s.pend = null; s.tier = 0; s.carry = 0; s.sw = 0; s.lock = 0; s.still = 0; s.hpPrev = null; s.rem = []; s.pts = []; s.emb = []; s.re = {}; s.blink = null; s.tree = null; s.god = null; s.bloom = 0; s.wb = []; s.ultEnd = 0; s.drained = 0; }
  const m = dqMapOf(h.map);
  if (h.dqRun) h.dqRun.a = null;                    // 그 막을 처음부터(앞 막 깃발은 그대로)
  E.place(g, h, m.spawn[0], m.spawn[1]);
  h.inv = Math.max(h.inv || 0, 1);
  tell(E, g, h, L.back, m.job === FD ? FIRE : ICE);
  return true;
}

/* ── 6막 무희 — 계약(유일 규칙은 「계약한다」 순간에만) ── 결과 덧붙인 수: 0 아직 · 1 불이 붙음(대사 · 선택지) · 2 거절 · 3 계약 · 8 다른 히든 직업 확인 필요 */
function contract(E, g, h, s, v) {
  const job = s.act.job, p = dqPre(job), r = run(h);
  if (dqHas(h, `${p}claim`) || holder(h, job)) return void res(h, s, 6);
  if (!dqHas(h, `${p}lit`)) return void res(h, s, 1, 0);
  if (v === 'no') { setAll(h, `${p}later`); goHome(E, g, h, job); return void res(h, s, 1, 2); }
  if (v !== 'yes' && v !== 'swap') return void res(h, s, 1, 1);
  if (dqOtherHidden(h, job) && v !== 'swap') return void res(h, s, 1, 8);
  if (r.ask) return;
  if (!hiddenEnforced(g, h)) return void inherit(E, g, h, s, job);
  r.ask = { t: 0, s: s.id, job };
  hiddenAsk(g, h, job);
}
function tickAsk(E, g, h, r, dt) {
  const a = r.ask;
  if (!a) return;
  const s = dqSpotById(a.s), rep = hiddenReply(h, a.job);
  if (rep) {
    r.ask = null;
    if (rep.ok) return void inherit(E, g, h, s, a.job);
    res(h, s, rep.err === 'taken' ? 4 : rep.err === 'account' ? 5 : 7);
    if (rep.err === 'taken') goHome(E, g, h, a.job);   // 이미 다른 사람 — 직업 없이 안전하게 돌아간다
    return;
  }
  if ((a.t += dt) > 10) { r.ask = null; res(h, s, 7); }
}
function inherit(E, g, h, s, job) {
  giveBack(h);
  unlockDancer(h, job);
  setAll(h, `${dqPre(job)}claim`);
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 150, text: `${job === FD ? FLAME_NAME : FROST_NAME} 계약`, color: job === FD ? FIRE : ICE, t: 2.4, life: 2.4, snd: 'lvup', who: h.pi });
  res(h, s, 1, 3);
  goHome(E, g, h, job);
}

/* ── 시간 — 영웅마다(rpg.js 영웅 반복, 무희 판정 앞) ── */
export function tickDq(E, g, h, dt) {
  if (!h || !h.bag) return;
  h.dqt = g.test ? 1 : 0;
  if (!dqOn(h)) { if (h.dqRun) { clearMobs(g, h); giveBack(h); } h.dqRun = null; return; }
  const onMap = dqMap(h.map), job = onMap ? dqMapOf(h.map).job : '';
  if (onMap && !dqHas(h, dqNeed(h.map))) { clearMobs(g, h); giveBack(h); E.goMap(g, h, 'plaza', [1200, 900]); return; }   // 닫힌 맵 — 광장으로
  const atGate = [FD_GATE, FR_GATE].some((G) => G.map === h.map && dist(h, G.at) <= G.r * 1.2);
  if (!h.dqRun) { if (onMap || atGate || (h.bag.hj && h.bag.hj.trial && (h.bag.hj.active === FD || h.bag.hj.active === FR))) run(h); else return; }
  const r = h.dqRun;
  tickAsk(E, g, h, r, dt);
  if (onMap) {
    borrow(h, job);
    if (h.down <= 0) tickAct(E, g, h, r, dt);
  } else {
    if (r.a) { clearMobs(g, h); r.a = null; }
    giveBack(h);
    tickGate(E, g, h, r, dt);
  }
  if (!onMap && !atGate && !r.ask && !((r.keep = (r.keep || 0) - dt) > 0)) h.dqRun = null;
}

/* ── 단계 건너뛰기 — 테스트 서버 「도구」 ── */
export function dqStage(g, h, n) {
  const k = Math.max(0, Math.min(DQ_STAGES.length - 1, Math.floor(Number(n) || 0)));
  const S = DQ_STAGES[k];
  h.bag.dq = { f: [0] };
  for (const f of S.set) setFlag(h, f);
  clearMobs(g, h);
  if (h.bag.hj && h.bag.hj.trial && (h.bag.hj.active === FD || h.bag.hj.active === FR)) giveBack(h);
  h.dqRun = null;
  save(h);
  h.map = S.map; h.x = S.at[0]; h.y = S.at[1];
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return S.name;
}

/* ── 스냅샷 영웅 줄 77 ── 0 이면 아무것도 없다 */
const r1 = (v) => Math.round((v || 0) * 10) / 10;
export function packDq(h) {
  const r = h.dqRun;
  if (!r && !h.dqt) return 0;
  const q = r && r.gate, a = r && r.a;
  return [h.dqt ? 1 : 0, r ? r.R : 0, q ? [q.job === FD ? 10 : 11, q.st, r1(q.t), q.n] : 0,
    a ? [a.n || 0, (a.v || []).slice(), r1(a.t), a.k || 0, r1(a.crack || 0), a.done ? 1 : 0] : 0];
}
export function applyDq(h, x) {
  if (!x) { h.dqv = null; h.dqt = 0; return; }
  const [t, R, q, a] = x;
  h.dqt = t;
  h.dqv = { R: R || [-1, 0, 0, 0], gate: q ? { job: q[0] === 10 ? FD : FR, st: q[1], t: q[2], n: q[3] } : null,
    a: a ? { n: a[0], v: a[1] || [], t: a[2], k: a[3], crack: a[4], done: a[5] } : null };
}
// 화면 값 — 판정 세계는 h.dqRun, 손님 화면은 스냅샷 값
export function dqView(h) {
  if (!h) return null;
  if (h.dqRun || (h.dqt && !h.dqv)) { const o = {}; applyDq(o, packDq(h)); return o.dqv; }
  return h.dqv || null;
}
