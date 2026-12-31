/* ── 히든 직업 012 · 013 · 014 획득 루트 판정(12월 31일) ─────────────
   맵 · 시험 · 대사 · 수치는 rtData.js, 체스판 규칙은 rtBoard.js. 판정은 방장 · 전용 서버만 한다(무희 루트 dancerQuest.js 와 같은 틀).
   진행은 가방 bag.rt = { ck | wk | bd: { c 마을 단서 비트, at 마지막으로 끝낸 시험 id, p 지금 시험에서 조사한 것 비트, n 파편 실패 수, nm 폰 이름, z 계승함 } } (저장 · protectRt).
   중간 값은 h.rtRun(저장하지 않는다) = { R 결과, a 지금 시험 상태, ask 유일 규칙, fail 실패 수, sc 보여 줄 장면, b 마을 체스판 }.
   전용 맵에서는 그 직업의 기술을 빌린다(bag.hj.trial). 시험마다 쓸 수 있는 기술은 T.sk — rpg.js rpgHidden 이 rtSkillOk 로 묻는다. 맵을 나가면 돌려준다.
   적 · 과녁은 허수아비 몸(E.dummyAt)에 m.rt(종류 번호)를 단다 — rpg.js hitMob 이 rtMobHit 로 보낸다. 빌린 기술(h.cast.k)로 준 피해만 센다.
   쓰러지면 경험치 · 물건 손실 없이 그 시험 처음부터(rtRescue). 앞 시험 기록은 그대로다.
   입력 kind "rt": { op: 'act', id, v } · { op: 'hint' } · { op: 'ack' }. E(rpg.js dqEngine): fx · say · goMap · place · dummyAt · hurt */
import { RT_ROUTE, RT, RT_SHARD, RT_ROUTES, RT_KEYS, RT_FOES, RT_FOE_N, RT_BOARDS, RT_HEIRS, RT_STAGES, RT_TEXT as TX, RT_VILLAGE, CK, WK, BD, rtMap, rtMapOf } from './rtData.js';
import { rtBoardStart, rtBoardWon, rtPlay } from './rtBoard.js';
import { CK_MATE } from './checkmaterData.js';
import { unlockCheckmater, cleanCkJob, checkmaterDown } from './checkmaterJob.js';
import { unlockWukong, cleanWkJob, wukongDown } from './wukongJob.js';
import { unlockBlackdragon, blackdragonDown } from './blackdragonJob.js';
import { hiddenEnforced, hiddenAsk, hiddenReply, hiddenTaken, holds, HIDDEN_IDS } from './hiddenUnique.js';

const SQ = 0.78, WARN = '#f0dcb4', RED = '#ffb0a0';
const JOBS = {
  [CK]: { clean: cleanCkJob, unlock: unlockCheckmater, down: checkmaterDown, run: ['ckm', 'ckv'], title: '체크메이터' },
  [WK]: { clean: cleanWkJob, unlock: unlockWukong, down: wukongDown, run: ['wk', 'wkv'], title: '제천대성' },
  [BD]: { clean: cleanCkJob, unlock: unlockBlackdragon, down: blackdragonDown, run: ['hr', 'hrv'], title: '흑룡' },
};
export const rtOn = (h) => !!(RT_ROUTE.live || (h && h.rtt));

/* ── 저장 값 ── */
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(Number(v) || 0)));
export function cleanRt(d) {
  if (!d || typeof d !== 'object') return null;
  const out = {};
  for (const k of RT_KEYS) {
    const s = d[k], R = RT_ROUTES[k];
    if (!s || typeof s !== 'object') continue;
    const o = { c: int(s.c, (1 << R.clues.length) - 1), at: R.trials.some((t) => t.id === s.at) ? s.at : '', p: int(s.p, 65535), n: int(s.n, RT_SHARD.sure), nm: int(s.nm, 3), z: s.z ? 1 : 0 };
    if (Object.values(o).some(Boolean)) out[k] = Object.fromEntries(Object.entries(o).filter(([, v]) => v));
  }
  return Object.keys(out).length ? out : null;
}
// 화면 저장 · 계정 만들기로는 진행을 만들 수 없다 — 장부에 이미 있는 기록만 남긴다
export function protectRt(data, old) {
  if (!data || typeof data !== 'object' || !data.bag || typeof data.bag !== 'object') return data;
  const bag = { ...data.bag }, keep = cleanRt(old && old.bag && old.bag.rt);
  if (keep) bag.rt = keep; else delete bag.rt;
  return { ...data, bag };
}
const got = (h, k) => (h && h.bag && h.bag.rt && h.bag.rt[k]) || {};
const own = (h, k) => { const b = h.bag.rt || (h.bag.rt = {}); return b[k] || (b[k] = {}); };
const save = (h) => { h.bag.v = (h.bag.v || 0) + 1; };
export const rtStep = (h, k) => { const at = got(h, k).at; return at ? RT_ROUTES[k].trials.findIndex((t) => t.id === at) + 1 : 0; };   // 다음에 풀 시험 차례
export const rtClue = (h, k, name) => { const i = RT_ROUTES[k].clues.indexOf(name); return i >= 0 && !!((got(h, k).c || 0) & (1 << i)); };
const addClue = (h, k, name) => { if (rtClue(h, k, name)) return; const o = own(h, k); o.c = (o.c || 0) | (1 << RT_ROUTES[k].clues.indexOf(name)); save(h); };
// 지금 이 맵에서 풀 시험(없으면 null — 맵을 다 풀었거나 닫힌 맵)
export function rtNow(h) {
  const m = h && rtMapOf(h.map); if (!m) return null;
  const s = rtStep(h, m.route);
  return s >= m.first && s < m.last ? RT_ROUTES[m.route].trials[s] : null;
}
const mapOpen = (h, m) => rtClue(h, m.route, 'open') && rtStep(h, m.route) >= m.first;

const realHj = (h) => { const hj = h && h.bag && h.bag.hj; return hj && hj.trial ? hj.prev || null : hj; };
const holder = (h, job) => !!(realHj(h) && realHj(h).active === job && realHj(h).jobs && realHj(h).jobs[job]);
export function rtOtherHidden(h, job) {
  if (!h || !h.bag) return '';
  const bag = { ...h.bag, hj: realHj(h) };
  return HIDDEN_IDS.find((id) => id !== job && holds(bag, id)) || '';
}

/* ── 조사 자리 ── { id, map, at, r, name, btn, k(clue · gate · board · use · say · choice · door · heir), i, quick(창 없이 바로) } */
const dist = (h, at) => Math.hypot(h.x - at[0], (h.y - at[1]) / SQ);
const PROP_R = 105;
export function rtSpots(h) {
  if (!h || !h.bag || !rtOn(h)) return [];
  if (h.map === RT_VILLAGE) {
    const out = [];
    for (const k of RT_KEYS) { const R = RT_ROUTES[k]; if (got(h, k).z) continue;
      for (const s of R.town) if (s.need.every((n) => rtClue(h, k, n)) && !(s.npc && s.clue !== 'open' && rtClue(h, k, s.clue)) && !(s.npc === 'dawn-bell' && s.clue === 'bell' && rtClue(h, k, 'rub'))) out.push({ ...s, route: k, k: s.board ? 'board' : s.gate ? 'gate' : 'clue' }); }
    return out;
  }
  const m = rtMapOf(h.map); if (!m || !mapOpen(h, m)) return [];
  const T = rtNow(h), base = { map: m.id, route: m.route, r: PROP_R }, v = rtView(h), a = v && v.a, out = [];
  out.push({ ...base, id: `${m.id}:out`, at: [m.spawn[0] - 140, m.spawn[1]], r: 80, name: '돌아가는 길', btn: '나가기', k: 'door', to: 'out', quick: 1 });
  if (!T) {
    const R = RT_ROUTES[m.route], nx = R.maps[m.act + 1];
    if (nx) out.push({ ...base, id: `${m.id}:next`, at: m.next, r: 120, name: nx.name, btn: '들어가기', k: 'door', to: nx.id, quick: 1 });
    else out.push({ ...base, id: `${m.id}:heir`, at: RT_HEIRS[m.route].at, r: 150, name: RT_HEIRS[m.route].name, btn: '말 걸기', k: 'heir', art: RT_HEIRS[m.route].art });
    return out;
  }
  if (v && v.sc >= 0) return out;                          // 장면을 보는 동안은 다음 시험을 세우지 않는다
  const add = (i, at, o) => out.push({ ...base, id: `${T.id}:${i}`, at, i, T, ...o });
  if (T.k === 'rot') T.at.forEach((at, i) => add(i, at, { name: T.names[i], btn: '돌린다', k: 'use', art: T.art, quick: 1, r: 90 }));
  if (T.k === 'board') add(0, T.at, { name: T.name, btn: '판을 본다', k: 'board', board: T.board, art: 'table', r: 130 });
  if (T.k === 'choice') add(0, T.at, { name: T.name, btn: '살펴본다', k: 'choice', art: T.art, r: 130 });
  if (T.k === 'collect') T.items.forEach((s, i) => add(i, s.at, { name: s.name, btn: '살펴본다', k: 'say', lines: s.lines, art: s.art || 'note', seen: !!((got(h, m.route).p || 0) & (1 << i)) }));
  if (T.k === 'seq' && !T.step) T.items.forEach((s, i) => add(i, s.at, { name: s.name, btn: T.btn || (s.art === 'monkey' ? '노래를 듣는다' : '살펴본다'), k: 'use', art: s.art, sym: s.sym, flow: s.flow, quick: 1, r: 90, lit: !!(a && T.order.slice(0, a.n).includes(i)) }));
  if (T.k === 'quiet') T.at.forEach((at, i) => add(i, [at[0], at[1] + 60], { name: T.name, btn: '손을 넣어 본다', k: 'use', quick: 1, r: 85, art: 'fall' }));
  return out;
}
export function rtSpotNear(h, npcOk) {
  if (!h || !h.bag || h.down > 0 || !rtOn(h) || (h.map !== RT_VILLAGE && !rtMap(h.map))) return null;
  let best = null, bd = 1e9;
  for (const s of rtSpots(h)) { if (s.npc && !npcOk) continue; const d = dist(h, s.at); if (d <= s.r && d < bd) { best = s; bd = d; } }
  return best;
}
export const rtSpotById = (h, id) => rtSpots(h).find((s) => s.id === id) || null;

/* ── 결과 — 화면 창이 읽는다 R = [번호, 코드, 덧붙인 수] ── 1 됨 · 2 틀림(덧붙인 수 = 까닭) · 4 이미 다른 사람 · 5 서버 계정 없음 · 6 이미 함 · 7 장부 오류 */
const run = (h) => h.rtRun || (h.rtRun = { R: [0, 0, 0], a: null, ask: null, fail: {}, sc: -1, b: null });
function res(h, code, x = 0) { const r = run(h); r.R = [(r.R[0] + 1) % 1000, code, x]; r.keep = 3; }
const colorOf = (h) => { const m = rtMapOf(h.map); return RT_HEIRS[m ? m.route : 'ck'].color; };
const tell = (E, g, h, text, color) => E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 124, text, color: color || colorOf(h), t: 1.6, life: 1.6, who: h.pi });
const F = (E, g, h, kind, life, o) => E.fx(g, h.map, { kind: `sk_rt_${kind}`, t: life, life, rt: (rtMapOf(h.map) || {}).route, ...o });
const goHome = (E, g, h, k) => E.goMap(g, h, RT_VILLAGE, RT_ROUTES[k].back);
const WHY = ['order', 'rule', 'caught', 'open', 'limit'];
export const rtWhy = (i) => TX.why[WHY[i]] || '';

function boardAct(E, g, h, box, B, v, won) {               // 체스판 한 수 — box { S, H }. 틀린 수는 두지 않은 것이 된다(직전 수만 취소)
  const op = v && typeof v === 'object' ? v.op : '';
  if (op === 'undo') { if (box.H.length) box.S = box.H.pop(); return void res(h, 1); }
  if (op === 'reset') { box.S = rtBoardStart(B); box.H = []; return void res(h, 1); }
  if (op !== 'mv') return void res(h, 1);
  const r = rtPlay(B, box.S, int(v.a, 63), v.b === -1 ? -1 : int(v.b, 63));
  if (!r.ok) { F(E, g, h, 'snd', 0.2, { x: h.x, y: h.y, snd: 'ckCross' }); return void (failOne(h, B.id), res(h, 2, WHY.indexOf(r.why))); }
  box.H.push(box.S); if (box.H.length > 80) box.H.shift();
  box.S = r.S;
  F(E, g, h, 'snd', 0.2, { x: h.x, y: h.y, snd: 'ckPut' });
  if (rtBoardWon(B, box.S)) { res(h, 1, 1); won(); } else res(h, 1);
}
const failOne = (h, id) => { const f = run(h).fail; f[id] = (f[id] || 0) + 1; };

/* ── 입력 ── */
export function rtInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || h.down > 0 || !req || typeof req !== 'object') return;
  h.rtt = g.test ? 1 : 0;
  if (!rtOn(h)) return;
  const T = rtNow(h);
  if (req.op === 'hint') { if (T || h.map === RT_VILLAGE) run(h).fail[T ? T.id : 'school'] = 99; return; }
  if (req.op === 'ack') { const r = run(h); if (r.sc >= 0) { r.sc = -1; r.a = null; } return; }
  if (req.op !== 'act' || typeof req.id !== 'string') return;
  const s = rtSpotById(h, req.id);
  if (!s || dist(h, s.at) > s.r * 1.6) return;
  const k = s.route;
  if (s.k === 'clue') { addClue(h, k, s.clue); return void res(h, 1); }
  if (s.k === 'gate' || (s.k === 'board' && s.clue)) {
    if (got(h, k).z || holder(h, RT_ROUTES[k].job)) return void res(h, 6);
    if (rtClue(h, k, 'open')) { res(h, 1, 6); return void enter(E, g, h, k); }
    if (s.k === 'gate') { if (req.v !== 'go') return void res(h, 1); addClue(h, k, 'open'); res(h, 1, 2); return void enter(E, g, h, k); }
    const r = run(h), B = RT_BOARDS[s.board];
    if (req.v === 'go') { if (r.b && rtBoardWon(B, r.b.S)) { addClue(h, k, 'open'); r.b = null; res(h, 1, 2); enter(E, g, h, k); } return; }
    if (!r.b) r.b = { S: rtBoardStart(B), H: [] };
    if (!rtBoardWon(B, r.b.S)) boardAct(E, g, h, r.b, B, req.v, () => {}); else res(h, 1, 1);
    return;
  }
  if (s.k === 'door') {
    if (s.to === 'out') return void goHome(E, g, h, k);
    const m = rtMapOf(s.to); if (mapOpen(h, m)) E.goMap(g, h, m.id, m.spawn);
    return;
  }
  if (s.k === 'heir') return void heir(E, g, h, k, req.v);
  const r = run(h);
  if (!T || !r.a || r.a.T !== T || r.sc >= 0) return void res(h, 7);
  KINDS[T.k].use?.({ E, g, h, r, a: r.a, T }, s.i, req.v);
}
function enter(E, g, h, k) {                               // 이어 갈 맵 — 끝내지 않은 첫 시험이 있는 곳
  const R = RT_ROUTES[k], s = Math.min(rtStep(h, k), R.trials.length - 1), m = rtMapOf(R.trials[s].map);
  E.goMap(g, h, m.id, m.spawn);
}

/* ── 빌린 기술 ── */
const borrowed = (h) => { const hj = h.bag.hj; return !!(hj && hj.trial && JOBS[hj.active]); };
function wipe(h) { for (const j of Object.values(JOBS)) for (const k of j.run) h[k] = null; }
function borrow(h, job) {
  const hj = h.bag.hj;
  if ((holder(h, job) && !(hj && hj.trial)) || (hj && hj.trial && hj.active === job)) return;
  const prev = hj && hj.trial ? hj.prev || null : hj || null;
  h.bag.hj = { active: job, jobs: { [job]: JOBS[job].clean({ lv: RT.lv }) }, version: 1, trial: 1, prev };
  wipe(h); save(h);
}
function giveBack(h) {
  const hj = h.bag.hj;
  if (!borrowed(h)) return;
  if (hj.prev) h.bag.hj = hj.prev; else delete h.bag.hj;
  wipe(h); save(h);
}
export const rtInTrial = (h) => !!(h && rtMap(h.map) && h.bag && h.bag.hj && JOBS[h.bag.hj.active]);
// 이 시험에서 쓸 수 있는 기술 목록(화면 안내와 함께 쓴다). null 이면 제한 없음
export function rtSkills(h) {
  if (!h || !rtMap(h.map)) return null;
  const T = rtNow(h);
  return T ? T.sk : rtMapOf(h.map).sk || [];
}
export function rtSkillOk(h, req) {
  if (!req || req.op !== 'use' || !rtInTrial(h) || !h.bag.hj.trial) return true;
  return rtSkills(h).includes(req.s);
}

/* ── 적 · 과녁 ── m.rt 종류 번호 · m.own 주인 자리 · m.rtOwner 주인 id · m.rtf 상태(그림) · m.rti 차례 */
const mine = (g, h) => g.mobs.filter((m) => m.rt && m.own === h.pi && !m.dead);
const clear = (g, h) => { g.mobs = g.mobs.filter((m) => !(m.rt && m.own === h.pi)); };
function mob(S, kind, x, y, o = {}) {
  const { E, g, h, T } = S, K = RT_FOES[kind], hp = (K.hp || 1e6) * (o.hpx || 1) * RT.base * (RT.hpMul[T.route] || 1);
  const m = E.dummyAt(g, h.map, x, y);
  delete o.hpx;
  return Object.assign(m, { rt: K.n, own: h.pi, rtOwner: h.who, hp, max: hp, rad: K.rad, boss: 0, rtf: 0, rti: 0, rtz: T.tone || 0, ax: -1, cd: 0.8, hx: x, hy: y }, o);
}
const kindOf = (m) => RT_FOES[RT_FOE_N[m.rt]];
function kill(S, m) {
  m.dead = 1; S.g.mobs = S.g.mobs.filter((q) => q !== m);
  F(S.E, S.g, S.h, 'poof', 0.6, { x: m.x, y: m.y, n: m.rt });
}
const step = (m, tx, ty, d) => { const dx = tx - m.x, dy = (ty - m.y) / SQ, l = Math.hypot(dx, dy); if (l < 2) { m.moving = 0; return; } const s = Math.min(d, l); m.x += (dx / l) * s; m.y += (dy / l) * s * SQ; m.moving = 1; if (Math.abs(dx) > 4) m.ax = dx < 0 ? -1 : 1; };
const far = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / SQ);
const unit = (m, h) => { const dx = h.x - m.x, dy = (h.y - m.y) / SQ, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l, l]; };

/* ── 공격 예고와 판정 ── a.at 에 쌓고 warn 초 뒤 친다. line { x, y, dx, dy, len, w } · ring { x, y, r } · all(어디서든) */
function blow(S, q) {
  const { E, g, h, a } = S;
  a.at.push({ t: 0, ...q });
  if (q.k !== 'all') F(E, g, h, 'warn', q.warn, { k: q.k, x: q.x, y: q.y, dx: q.dx || 0, dy: q.dy || 0, len: q.len || 0, w: q.w || 0, r: q.r || 0 });
}
const guardOk = (h) => (h.wk && h.wk.act && h.wk.act.ok) || (h.hr && h.hr.act && h.hr.act.ok) || null;
function tickBlows(S, dt) {
  const { E, g, h, a } = S, now = [];
  a.at = a.at.filter((q) => {
    q.t += dt; if (q.t < q.warn) return true;
    if (q.sweep && !q.m.dead) {                            // 용이 가로지른다 — 머리가 사람을 지나는 순간에 판정한다
      if (!q.go) { q.go = 1; q.m.run = { x: q.x + q.dx * q.len, y: q.y, v: q.sweep }; pose(q.m, 2, 1); F(E, g, h, 'snd', 0.2, { x: q.x, y: q.y, snd: 'hrRoar' }); }
      if (q.m.run && (h.x - q.m.x) * q.dx > 0) return true;
    }
    now.push(q); return false;
  });
  for (const q of now) {
    if (q.m && q.m.dead) continue;
    if (q.m && kindOf(q.m).fly) flyBlow(S, q);
    else if (q.jump) { q.m.x = Math.max(120, Math.min(1880, q.x + q.dx * q.len * 0.9)); q.m.y = Math.max(320, Math.min(1200, q.y + q.dy * q.len * 0.9 * SQ)); }
    if (q.core) { hitCore(S, q.core); continue; }
    const px = h.x - q.x, py = (h.y - q.y) / SQ, along = px * (q.dx || 0) + py * (q.dy || 0), side = Math.abs(px * (q.dy || 0) - py * (q.dx || 0));
    const hit = q.k === 'all' || (q.k === 'ring' ? Math.hypot(px, py) <= q.r : along > -24 && along < q.len && side < q.w / 2);
    if (q.k !== 'all' && !(q.m && kindOf(q.m).fly)) F(E, g, h, 'hit', 0.45, { k: q.k, x: q.x, y: q.y, dx: q.dx || 0, dy: q.dy || 0, len: q.len || 0, w: q.w || 0, r: q.r || 0, snd: 'slash' });
    let out = 'miss';
    if (hit) {
      if (h.inv > 0) out = 'dodge';
      else { const was = guardOk(h); E.hurt(g, h, Math.max(1, h.max * q.dmg), q.m || { x: q.x, y: q.y }); out = guardOk(h) && guardOk(h) !== was ? 'parry' : 'hit'; }
    }
    if (h.rtRun?.a !== a) return;                          // 쓰러져 시험이 처음으로 돌아갔다
    KINDS[S.T.k].blow?.(S, q, out);
    if (h.rtRun?.a !== a) return;
  }
}

/* 무리 적 — 다가와서 예고하고 친다. goal 이 있으면 그것(성문 · 킹)을 노린다 */
function foeTick(S, m, dt, slow = 1) {
  const K = kindOf(m), { h } = S;
  if (K.calm || !K.atk) return;
  let goal = m.goal && !m.goal.dead ? m.goal : null;
  if (goal && !m.siege && far(m, h) < 260) goal = null;     // 병사는 가까이 온 사람부터
  const to = goal || h, [dx, dy, d] = unit(m, to), reach = K.reach + (goal ? goal.rad : 0);
  m.cd -= dt;
  if (m.wind > 0) { m.wind -= dt; m.moving = 0; return; }
  if (d > reach) return void step(m, to.x, to.y, K.spd * slow * dt);
  m.moving = 0; m.ax = dx < 0 ? -1 : 1;
  if (m.cd > 0) return;
  m.cd = K.gap + Math.random() * 0.5; m.wind = K.warn;
  const A = K.atk, warn = K.warn, dmg = K.dmg;
  if (goal) return void blow(S, { k: 'ring', x: goal.x, y: goal.y, r: 70, warn, dmg, m, core: goal });
  if (A.k === 'slash') blow(S, { k: 'line', x: m.x, y: m.y, dx, dy, len: A.len, w: A.w, warn, dmg, m });
  else if (A.k === 'ring') blow(S, { k: 'ring', x: m.x, y: m.y, r: A.r, warn, dmg, m });
  else blow(S, { k: 'ring', x: h.x, y: h.y, r: A.r, warn, dmg, m });
}
// 큰 적의 한 동작 — 여러 갈래도 한 묶음(set)으로 센다
function bossMove(S, m, k, warn, dmg) {
  const { h, a } = S, K = kindOf(m), [dx, dy] = unit(m, h), set = (a.set = (a.set || 0) + 1), B = { warn, dmg, m, set };
  m.wind = warn + 0.25; m.ax = dx < 0 ? -1 : 1; m.pose = 1;
  if (k === 'ring') return blow(S, { ...B, k: 'ring', x: m.x, y: m.y, r: 210 }), 1;
  if (k === 'dash') return blow(S, { ...B, k: 'line', x: m.x, y: m.y, dx, dy, len: 560, w: 96, jump: 1 }), 1;
  if (k === 'charge' && K.fly) {                            // 가까운 끝으로 날아가 몸을 돌리고, 사람이 있던 높이를 가로지른다
    const side = m.x < 1000 ? 1 : -1, x = side > 0 ? 120 : 1880, y = h.y;
    m.run = { x, y, v: Math.max(500, Math.hypot(m.x - x, (m.y - y) / SQ) / (warn * 0.8)) }; pose(m, 1, warn);
    return blow(S, { ...B, k: 'line', x, y, dx: side, dy: 0, len: 1760, w: 210, sweep: K.fly.sweep }), 1;
  }
  if (K.fly) pose(m, k === 'ring' ? 3 : 1, warn);
  if (k === 'charge') { const side = a.set % 2 ? 1 : -1; return blow(S, { ...B, k: 'line', x: side > 0 ? 40 : 1960, y: h.y, dx: side, dy: 0, len: 1920, w: 210 }), 1; }
  if (k === 'cross') { const L = 320; for (const [ux, uy] of [[Math.SQRT1_2, Math.SQRT1_2], [Math.SQRT1_2, -Math.SQRT1_2]]) blow(S, { ...B, k: 'line', x: h.x - ux * L, y: h.y - uy * L * SQ, dx: ux, dy: uy, len: L * 2, w: 74 }); return 2; }
  if (k === 'spots') { for (let i = 0; i < 5; i++) { const t = (i / 4) * Math.PI * 2, r = i === 4 ? 0 : 150; blow(S, { ...B, k: 'ring', x: h.x + Math.cos(t) * r, y: h.y + Math.sin(t) * r * SQ, r: 78 }); } return 5; }
  return blow(S, { ...B, k: 'line', x: m.x, y: m.y, dx, dy, len: 500, w: 92 }), 1;
}
/* ── 흑룡 — 머리가 사람을 바라보며 날아온다. m 은 머리 밑의 땅이고, 몸은 그림이 머리 뒤로 끌고 다닌다(rtQuestArt.js drakeAt)
   m.rti 자세: 0 맴돈다 · 1 입을 벌리고 모은다 · 2 달려든다 · 3 똬리를 튼다. m.run 은 정해진 자리로 곧장 날아가는 중 ── */
const pose = (m, i, t) => { m.rti = i; m.pt = t; };
const hr = (S, kind, life, o) => S.E.fx(S.g, S.h.map, { kind: `sk_hr_${kind}`, pi: S.h.pi, by: S.h.pi, t: life, life, ...o });   // 흑룡 스킬의 연출을 그대로 — 사람 뒤 · 용 뒤에 그려진다
function fly(S, m, dt, slow = 1) {
  const K = kindOf(m), { h } = S, [dx, dy, d] = unit(m, h); m.moving = 1;
  if (Math.abs(dx) > 0.1) m.ax = dx < 0 ? -1 : 1;
  if ((m.pt = (m.pt || 0) - dt) <= 0) m.rti = 0;
  if (m.run) {
    const q = m.run, l = far(q, m), s = Math.min(l, q.v * dt), k = l > 0 ? s / l : 0; m.x += (q.x - m.x) * k; m.y += (q.y - m.y) * k;
    if (l - s < 1) { m.run = null; m.vx = m.vy = 0; }
    return;
  }
  // 멀면 쫓아가고, 닿을 만하면 둘레를 천천히 돈다. 공격을 모으는 동안은 멎는다
  let vx = 0, vy = 0;
  if (!(m.wind > 0) && m.rti !== 2) { const v = K.spd * slow; if (d > K.fly.keep) { const u = Math.min(1.7, 0.5 + (d - K.fly.keep) / 160) * v; vx = dx * u; vy = dy * u; } else if (d < K.fly.keep * 0.45) { vx = -dx * v * 0.6; vy = -dy * v * 0.6; } else { vx = -dy * v * 0.4; vy = dx * v * 0.4; } }
  const e = 1 - Math.exp(-dt * 4); m.vx = (m.vx || 0) + (vx - (m.vx || 0)) * e; m.vy = (m.vy || 0) + (vy - (m.vy || 0)) * e;
  m.x = Math.max(120, Math.min(1880, m.x + m.vx * dt)); m.y = Math.max(400, Math.min(1200, m.y + m.vy * dt * SQ));
}
// 용의 공격이 들어가는 순간 — 연출과 달려드는 몸
function flyBlow(S, q) {
  const { E, g, h } = S, m = q.m, [ax, ay] = [q.dx || 0, q.dy || 0], roar = (snd) => F(E, g, h, 'snd', 0.2, { x: m.x, y: m.y, snd });
  if (q.sweep) return void roar('ckSlam');
  if (q.jump) { m.run = { x: Math.max(120, Math.min(1880, q.x + ax * q.len * 0.9)), y: Math.max(400, Math.min(1200, q.y + ay * q.len * 0.9 * SQ)), v: 2400 }; pose(m, 2, 0.35); hr(S, 'line', 0.5, { x: q.x, y: q.y, ax, ay, len: q.len, w: 1.5 }); return void roar('hrRoar'); }
  if (q.tap === 'claw') { const [cx, cy] = unit(m, q); pose(m, 2, 0.3); hr(S, 'claw', 0.5, { x: q.x - cx * 120, y: q.y - cy * 120 * SQ, ax: cx, ay: cy, r: 185 }); return void roar('ckCross'); }
  if (q.tap || q.k === 'all') { const [cx, cy] = unit(m, h); pose(m, 2, 0.3); if (q.tap) hr(S, 'hit', 0.34, { x: q.x, y: q.y, ax: cx, ay: cy }); else hr(S, 'claw', 0.5, { x: h.x - cx * 130, y: h.y - cy * 130 * SQ, ax: cx, ay: cy, r: 185 }); return void roar('ckHit'); }
  if (q.k === 'ring') { const big = q.r > 150; hr(S, 'burst', big ? 0.75 : 0.6, { x: q.x, y: q.y, r: q.r * (big ? 0.7 : 1), big: big ? 1 : 0 }); if (big) hr(S, 'crack', 0.9, { x: q.x, y: q.y, r: q.r * 0.8 }); return void roar('ckSlam'); }
  pose(m, 1, 0.35); hr(S, 'fang', 0.46, { x: q.x, y: q.y, ax, ay, len: q.len }); roar('ckRay');   // 숨결 — 소용돌이치는 흑염
}
function dragonTick(S, m, dt) {
  const K = kindOf(m), { h, T, a } = S, P = K.fly.tap;
  fly(S, m, dt, a.x > 0 ? 0.35 : 1);
  if (m.wind > 0) { m.wind -= dt; return; }
  if (m.run) return;
  if ((m.cd -= dt) <= 0) {
    m.cd = K.gap; a.tap = P.gap * 0.6; a.mv = (a.mv || 0) + 1;
    const list = T.moves || K.moves; return void bossMove(S, m, list[(a.mv - 1) % list.length], T.warn || K.warn, K.dmg);
  }
  if (a.x > 0 || (a.tap = (a.tap ?? 1) - dt) > 0) return;    // 사슬이 드러난 동안은 평타를 쉬어 칠 틈을 준다
  const d = far(m, h); if (d > P.reach || m.cd < P.warn) return;
  a.tap = P.gap; a.tn = (a.tn || 0) + 1; m.wind = P.warn + 0.1; pose(m, 1, P.warn);
  const claw = a.tn % 3 === 0, u = claw ? 0.8 : 1;           // 물기 둘에 발톱 하나
  blow(S, { k: 'ring', x: m.x + (h.x - m.x) * u, y: m.y + (h.y - m.y) * u, r: claw ? P.claw : P.bite, warn: P.warn, dmg: P.dmg, m, tap: claw ? 'claw' : 'bite' });
}
function bossTick(S, m, dt, o = {}) {
  if (kindOf(m).fly) return void dragonTick(S, m, dt);
  const K = kindOf(m), { h, T, a } = S, fast = o.fast || T.fast || 1;
  if (m.wind > 0) { m.wind -= dt; m.moving = 0; if (m.wind <= 0) m.pose = 0; return; }
  if (K.spd && !T.seat && far(m, h) > 190) step(m, h.x, h.y, (K.spd / fast) * dt); else m.moving = 0;
  if ((m.cd -= dt) > 0) return;
  m.cd = K.gap * fast;
  const list = T.moves || K.moves; a.mv = (a.mv || 0) + 1;
  bossMove(S, m, list[(a.mv - 1) % list.length], (T.warn || K.warn) * fast, K.dmg);
}
const raid = (S, list, o = {}) => list.map(([kind, [x, y]]) => { F(S.E, S.g, S.h, 'poof', 0.5, { x, y, n: 0 }); return mob(S, kind, x, y, { ...o }); });
// 겨눈 자리에 떨어지는 포격
function shots(S, dt) {
  const { T, a, h } = S, Q = T.shots; if (!Q) return;
  if ((a.cd = (a.cd ?? 1.2) - dt) > 0) return;
  a.cd = Q.gap; const ang = Math.random() * 6.28, off = Math.random() * 60;
  blow(S, { k: 'ring', x: h.x + Math.cos(ang) * off, y: h.y + Math.sin(ang) * off * SQ, r: Q.r, warn: Q.warn, dmg: Q.dmg });
}
function hitCore(S, m) {
  const { a, T, E, g, h } = S, i = m.rti;
  if (a.v[i] <= 0) return;
  a.v[i] -= 1; m.flash = 0.15;
  F(E, g, h, 'hit', 0.4, { k: 'ring', x: m.x, y: m.y, r: 70, snd: 'ckSlam' });
  if (a.v[i] <= 0) restart(S, `${RT_FOES[T.core].name}이 무너졌다`);
}

/* ── 시험 마침 · 다시 ── */
function finish(S) {
  const { E, g, h, r, T } = S, o = own(h, T.route);
  o.at = T.id; delete o.p; save(h);
  clear(g, h); r.a = null;
  h.hp = Math.max(h.hp, h.max * 0.6);
  F(E, g, h, 'open', 1.2, { x: h.x, y: h.y });
  const m = rtMapOf(h.map), left = m.last - rtStep(h, T.route);
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 140, text: left > 0 ? '시험 통과' : `${m.name} — 끝`, color: colorOf(h), t: 1.8, life: 1.8, snd: 'lvup', who: h.pi });
  if (T.end || ['collect', 'choice', 'board'].includes(T.k)) r.sc = RT_ROUTES[T.route].trials.indexOf(T);
}
function restart(S, text) {                                // 이 시험만 처음부터
  const { E, g, h, r, T } = S, m = rtMapOf(h.map);
  failOne(h, T.id); clear(g, h); r.a = null;
  h.hp = h.max; JOBS[RT_ROUTES[T.route].job].down(h);
  E.place(g, h, m.spawn[0], m.spawn[1]); h.inv = Math.max(h.inv || 0, 1);
  tell(E, g, h, text || TX.back, WARN);
}
const pass = (S, text) => { S.a.n++; tell(S.E, S.g, S.h, text); };
const alive = (S) => mine(S.g, S.h).filter((m) => !kindOf(m).calm);

/* ── 시험 종류 ── init 처음 · tick 매 순간 · use 조사 자리 누름 · hit(S, m, 맞은 기술 {k, cast}, 피해) · blow 상대 공격 결과(miss · dodge · parry · hit)
   상태 a = { T, n 진행, v[] 칸마다, t 시계, k 지금 단계, x 덧붙인 값, at 예고한 공격 } ── */
const tagHit = (S, m, tag) => { const c = (m.casts ||= new Set()); if (c.has(tag.cast)) return false; c.add(tag.cast); return true; };   // 한 번 쓴 기술은 과녁마다 한 번만
const fightHit = (S, m, tag, raw) => { m.hp -= raw; if (m.hp <= 0) { S.a.dead = (S.a.dead || 0) + 1; kill(S, m); } return raw; };
const no = (S, m, text) => { if (!(m.numT > 0)) { S.E.say(S.g, m.map, m.x, m.y - 110, text, WARN); m.numT = 1; } return 0; };
const form = (h) => (h.wk ? h.wk.form || 0 : -1);
const FORM = ['장봉', '거대봉', '단봉'];

const KINDS = {
  rot: { init: ({ a, T }) => { a.v = T.init.slice(); },
    use: (S, i) => { const { a, T, E, g, h } = S; if (!(i in a.v)) return; a.v[i] = (a.v[i] + 1) % 4; res(h, 1); F(E, g, h, 'snd', 0.2, { x: h.x, y: h.y, snd: 'ckPut' }); if (a.v.every((q, j) => q === T.want[j])) finish(S); } },
  board: { init: ({ a, T }) => { a.S = rtBoardStart(RT_BOARDS[T.board]); a.H = []; },
    use: (S, _i, v) => { const { E, g, h, a, T } = S, B = RT_BOARDS[T.board]; const f = S.r.fail[B.id] || 0; boardAct(E, g, h, a, B, v, () => finish(S)); if ((S.r.fail[B.id] || 0) > f) failOne(h, T.id); } },
  collect: { init: () => {},
    use: (S, i) => { const { h, T } = S, o = own(h, T.route); if (!(i in T.items)) return; if (!((o.p || 0) & (1 << i))) { o.p = (o.p || 0) | (1 << i); save(h); } res(h, 1); if (o.p === (1 << T.items.length) - 1) finish(S); } },
  choice: { init: () => {},
    use: (S, _i, v) => {
      const { h, T } = S, k = int(v, 9);
      if (v == null || !(k in T.opts)) return void res(h, 1);
      if (T.any) { own(h, T.route)[T.any] = k + 1; res(h, 1, 1); return void finish(S); }
      if (k !== (T.same ? (got(h, T.route)[T.same] || 1) - 1 : T.ok)) { failOne(h, T.id); return void res(h, 2, k); }
      res(h, 1, 1); finish(S);
    } },
  seq: { init: ({ a }) => { a.on = -1; },
    use: (S, i) => {
      const { a, T, h, E, g } = S;
      const j = T.order.indexOf(i);
      if (j >= 0 && j < a.n) return void res(h, 1);
      res(h, 1);
      const it = T.items[i];
      if (it.sym && !T.step) E.say(g, h.map, it.at[0], it.at[1] - 120, it.sym, '#f0e6cc');
      if (i === T.order[a.n]) { a.n++; F(E, g, h, 'glint', 0.8, { x: it.at[0], y: it.at[1], snd: 'lvCall' }); if (a.n >= T.order.length) finish(S); return; }
      a.n = 0; failOne(h, T.id);
      if (T.fall) { a.on = -1; const m = rtMapOf(h.map); E.place(g, h, m.spawn[0], m.spawn[1]); }
      tell(E, g, h, T.fall ? '문양이 어긋나 구름이 꺼졌다' : '순서가 어긋났다 — 처음부터', WARN);
    },
    tick: (S) => {
      const { a, T, h } = S; if (!T.step) return;
      const i = T.items.findIndex((q) => dist(h, q.at) <= T.r);
      if (i === a.on) return;
      a.on = i; if (i >= 0) KINDS.seq.use(S, i);
    } },
  quiet: { init: (S) => { S.a.pick = Math.floor(Math.random() * S.T.at.length); S.a.k = -1; },
    tick: ({ a }) => { a.k = a.t % 5 > 3.2 ? a.pick : -1; },     // 5초마다 1.8초 물소리가 끊긴다(물줄기도 멎는다)
    use: (S, i) => { const { h, a, E, g, T } = S; res(h, 1); if (i === a.pick) return finish(S); failOne(h, T.id); tell(E, g, h, '찬물뿐이다. 소리는 그대로다', WARN); } },
  pose: { init: ({ a, T }) => { a.v = T.seals.map(() => 0); },
    tick: (S, dt) => {
      const { a, T, h, E, g } = S;
      T.seals.forEach((q, i) => {
        if (a.v[i] >= 1) return;
        if (dist(h, q.at) > T.r || form(h) !== q.form) { a.v[i] = 0; return; }
        a.v[i] = Math.min(1, a.v[i] + dt / T.hold);
        if (a.v[i] >= 1) { a.n++; F(E, g, h, 'open', 1, { x: q.at[0], y: q.at[1], snd: 'lvCallBurst' }); tell(E, g, h, `봉인 ${a.n}/${T.seals.length}`); }
      });
      if (a.v.every((q) => q >= 1)) finish(S);
    } },
  target: { init: (S) => { const { a, T } = S; a.v = T.at.map(() => 0); T.at.forEach(([x, y], i) => mob(S, T.foe, x, y, { rti: i })); },
    tick: (S, dt) => {
      const { a, T, g, h, E } = S;
      if (T.move) for (const m of mine(g, h)) { const t = a.t * T.move.spd + m.rti * 2, x = T.at[m.rti][0] + Math.cos(t) * T.move.r, y = T.at[m.rti][1] + Math.sin(t * 1.4) * T.move.r * 0.55; m.ax = x < m.x ? -1 : 1; m.x = x; m.y = y; m.moving = 1; }
      if (T.within && a.k > 0 && (a.k -= dt) <= 0) { a.k = 0; a.v = a.v.map(() => 0); for (const m of mine(g, h)) { m.rtf = 0; m.casts = null; } failOne(h, T.id); tell(E, g, h, '시간이 지났다 — 처음부터', WARN); }
    },
    hit: (S, m, tag) => {
      const { a, T, h, E, g } = S, i = m.rti, need = T.hits || 1;
      if (a.v[i] >= need) return 1;
      if (T.need && ![].concat(T.need).includes(tag.k)) return no(S, m, '이 기술로는 울리지 않는다');
      if (T.form != null && form(h) !== T.form) return no(S, m, `${FORM[T.form]}으로`);
      if (T.far && far(m, h) < T.far) return no(S, m, '너무 가깝다 — 물러서서');
      if (T.once) {                                         // 한 번의 시전이 과녁 여럿을 꿰뚫는다
        if (!a.o || a.o.cast !== tag.cast) a.o = { cast: tag.cast, s: new Set() };
        a.o.s.add(i); a.k = Math.max(a.k, a.o.s.size);
        if (a.o.s.size >= T.once) finish(S);
        return 1;
      }
      if (!T.basic && !tagHit(S, m, tag)) return 1;
      if (T.within && !(a.k > 0)) a.k = T.within;
      a.v[i]++; F(E, g, h, 'glint', 0.5, { x: m.x, y: m.y });
      if (a.v[i] >= need) { m.rtf = 1; F(E, g, h, 'open', 0.8, { x: m.x, y: m.y, snd: T.foe === 'bell' ? 'bless' : 'lvCallBurst' }); }
      if (a.v.every((q) => q >= need)) finish(S);
      return 1;
    } },
  fight: { init: (S) => { raid(S, S.T.waves[0]); },
    tick: (S, dt) => {
      const { a, T, E, g, h } = S, ms = alive(S);
      ms.forEach((m) => foeTick(S, m, dt));
      if (ms.length) return;
      if (a.n + 1 >= T.waves.length) return finish(S);
      if ((a.k += dt) < 1.4) return;
      a.k = 0; pass(S, `${a.n + 2}번째 무리`); raid(S, T.waves[a.n]);
      F(E, g, h, 'snd', 0.2, { x: h.x, y: h.y, snd: 'ncReap' });
    }, hit: fightHit },
  defend: { init: (S) => { const { a, T } = S; a.v = T.cores.map(() => T.hp); a.cores = T.cores.map(([x, y], i) => mob(S, T.core, x, y, { rti: i })); KINDS.defend.wave(S); },
    wave: (S) => { const { a, T } = S; for (const m of raid(S, T.rounds[a.n])) { const K = kindOf(m); m.siege = K.n === 3 || K.n === 28; m.goal = a.cores.slice().sort((p, q) => far(p, m) - far(q, m))[0]; } },
    tick: (S, dt) => {
      const { a, T } = S, ms = alive(S);
      for (const m of ms) { if (T.armor && kindOf(m) === RT_FOES[T.armor]) m.rtf = armorOpen(m, S.h, dt) > 0 ? 1 : 0; foeTick(S, m, dt); if (!S.h.rtRun?.a) return; }
      if (ms.length) return;
      if (a.n + 1 >= T.rounds.length) return finish(S);
      if ((a.k += dt) < 2) return;
      a.k = 0; pass(S, `${a.n + 2}번째 공격이 온다`); KINDS.defend.wave(S);
    },
    hit: (S, m, tag, raw) => { if (S.T.armor && kindOf(m) === RT_FOES[S.T.armor] && !(armorOpen(m, S.h) > 0)) return no(S, m, '갑옷이 닫혀 있다 — 체크'); return fightHit(S, m, tag, raw); } },
  follow: { init: (S) => { const { a, T } = S; a.v = T.groups.map(() => 0); T.groups.forEach(([x, y], i) => mob(S, T.foe, x, y, { rti: i })); },
    tick: (S, dt) => {                                      // v — 0 제자리 · 1 따라오는 중 · 2 도착
      const { a, T, g, h, E } = S;
      for (const m of mine(g, h)) {
        const i = m.rti, d = far(m, h); if (a.v[i] === 2) { m.moving = 0; continue; }
        if (T.by) { if (m.lure > 0) { m.lure -= dt; a.v[i] = 1; } else { a.v[i] = 0; if (Math.hypot(m.x - m.hx, m.y - m.hy) > 6) step(m, m.hx, m.hy, 90 * dt); else foeTick(S, m, dt); } }
        else if (d < 110) a.v[i] = 1; else if (d > 460) a.v[i] = 0;
        m.rtf = a.v[i];
        if (a.v[i] !== 1) { if (!T.by) m.moving = 0; continue; }
        if (d > 80 + i * 26) step(m, h.x, h.y, Math.min(190, (T.by ? 165 : 190)) * dt); else m.moving = 0;
        if (Math.hypot(m.x - T.dest[0], (m.y - T.dest[1]) / SQ) <= T.r) { a.v[i] = 2; m.rtf = 2; a.n++; F(E, g, h, 'glint', 0.8, { x: m.x, y: m.y, snd: 'lvCall' }); tell(E, g, h, `${a.n}/${T.groups.length}`); }
      }
      if (a.n >= T.groups.length) finish(S);
    },
    hit: (S, m, tag) => { const { T } = S; if (!T.by || S.a.v[m.rti] === 2) return 0; if (tag.k !== T.by) return no(S, m, '꿈쩍하지 않는다'); m.lure = T.keep; m.wind = 0; return 1; } },
  path: { init: (S) => { shuffle(S); },
    tick: (S) => {
      const { a, T, h, E, g } = S, i = RT_DOORS.findIndex((at) => dist(h, at) <= 72);
      if (i < 0) return;
      const m = rtMapOf(h.map), ok = a.v[i] === 0;
      if (ok) { a.n++; if (a.n >= T.forks) return finish(S); } else { a.n = 0; failOne(h, T.id); }
      E.place(g, h, m.spawn[0], m.spawn[1]); shuffle(S);
      tell(E, g, h, ok ? `갈림길 ${a.n}/${T.forks}` : '막다른 길이다 — 처음 갈림길로 돌아왔다', ok ? undefined : WARN);
    } },
  cross: { init: ({ a }) => { a.k = 0; },
    tick: (S, dt) => {
      const { a, T, h, E, g } = S, up = T.pass === 'cloud' ? h.wk?.act?.k === 'cloud' || h.wk?.air > 0 : !!h.ckm?.move;
      if (h.x >= T.goalX) return finish(S);
      const gap = T.gaps.find(([x0, x1]) => h.x > x0 && h.x < x1);
      if (gap && !up) {
        E.place(g, h, gap[0] - 70, h.y); F(E, g, h, 'poof', 0.5, { x: h.x, y: h.y, n: 0 });
        E.hurt(g, h, h.max * 0.06, { x: h.x, y: h.y }); if (h.rtRun?.a !== a) return;
        failOne(h, T.id); tell(E, g, h, '발밑이 비어 있다', WARN);
      }
      shots(S, dt);
    },
    blow: (S, q, out) => { const { a, T } = S; if (out !== 'hit') return; a.k++; tell(S.E, S.g, S.h, `맞음 ${a.k}/${T.hits}`, RED); if (a.k >= T.hits) restart(S, '처음으로 떨어졌다'); } },
  lure: { init: (S) => { S.a.v = [0, 0]; S.T.keepers.forEach(([x, y], i) => mob(S, 'keeper', x, y, { rti: i })); },
    tick: (S, dt) => {
      const { a, T, h, g, E } = S, A = h.wk?.act;
      for (const m of mine(g, h)) {
        const i = m.rti;
        if (A?.k === 'clone' && A !== m.seen && (far(m, h) <= T.near || (Number.isFinite(A.x) && far(m, A) <= T.near))) { m.seen = A; a.v[i] = T.sec; m.wind = 0; tell(E, g, h, `${i ? '남쪽' : '북쪽'} 수문장이 분신을 쫓는다`); }
        a.v[i] = Math.max(0, a.v[i] - dt); m.rtf = a.v[i] > 0 ? 1 : 0;
        if (a.v[i] > 0) step(m, m.hx - 420, m.hy + (i ? 130 : -130), 230 * dt);
        else if (Math.hypot(m.x - m.hx, m.y - m.hy) > 8) step(m, m.hx, m.hy, 150 * dt);
        else { m.cd -= dt; if (far(m, h) < 210 && m.cd <= 0) { m.cd = 1.8; blow(S, { k: 'ring', x: m.x, y: m.y, r: 200, warn: 0.8, dmg: 0.12, m }); } }
      }
      if (h.x < T.gate[0] - 60) return;
      if (a.v.every((q) => q > 0) && dist(h, T.gate) < 130) return finish(S);
      E.place(g, h, T.gate[0] - 190, h.y); tell(E, g, h, a.v.every((q) => q > 0) ? '가운데 문으로' : '수문장이 막아섰다', WARN);
    } },
  flee: { init: (S) => { S.a.dead = 0; raid(S, S.T.foes); S.a.x = S.T.start; },
    tick: (S, dt) => {
      const { a, T, h, E, g } = S;
      a.x = T.start + a.t * T.spd; a.n = a.dead;
      alive(S).forEach((m) => foeTick(S, m, dt));
      if (a.x >= h.x) return restart(S, '어둠에 따라잡혔다');
      const wall = T.block.find(([x, , n]) => a.dead < n && h.x > x);
      if (wall) { E.place(g, h, wall[0] - 6, h.y); if (!(a.cd > a.t)) { a.cd = a.t + 1.5; tell(E, g, h, '차사를 쓰러뜨려야 문이 열린다', WARN); } }
      if (h.x >= T.goalX) finish(S);
    }, hit: fightHit },
  clones: { init: (S) => { S.a.v = S.T.at.map(() => 1); spread(S); },
    tick: () => {},
    hit: (S, m, tag) => {
      const { a, T, h, E, g } = S;
      if (!tagHit(S, m, tag) || a.lock === tag.cast) return 1;
      if (m.rtf === 1) { a.lock = tag.cast; pass(S, `본체를 찾았다 ${a.n + 1}/${T.hits}`); if (a.n >= T.hits) return finish(S), 1; clear(g, h); spread(S); return 1; }
      if (a.n1 === tag.cast) return 1;                      // 한 번에 여럿이 닿으면 하나만 지운다 — 본체 단서는 그대로 남는다
      a.n1 = tag.cast; failOne(h, T.id); kill(S, m); E.say(g, h.map, m.x, m.y - 120, '분신이다', WARN);
      return 1;
    } },
  guard: { init: (S) => { const { T } = S; mob(S, T.foe, T.from[0], T.from[1]); S.a.cd = 1.4; },
    tick: (S, dt) => {
      const { a, T, h, E, g } = S, m = mine(g, h)[0]; if (!m) return;
      if (kindOf(m).fly) { fly(S, m, dt); if (a.k > 0) { m.vx = m.vy = 0; } }
      else if (far(m, h) > 200 && !T.seat && kindOf(m).spd && !(a.k > 0)) step(m, h.x, h.y, 170 * dt); else m.moving = 0;
      if (a.k > 0) { a.k = Math.max(0, a.k - dt); return; }
      m.pose = 0;
      if ((a.cd -= dt) > 0) return;
      a.k = T.warn; a.cd = 1.5 + Math.random() * 0.8; m.pose = 1; m.ax = h.x < m.x ? -1 : 1;
      if (kindOf(m).fly) pose(m, 1, T.warn);
      blow(S, { k: 'all', x: m.x, y: m.y, warn: T.warn, dmg: T.dmg, m });
      F(E, g, h, 'close', T.warn, { pi: h.pi, x: h.x, y: h.y, snd: 'lvCall' });
    },
    blow: (S, q, out) => {
      const { a, T, h, E, g } = S;
      if (out === 'parry') { pass(S, `받아쳤다 ${a.n + 1}/${T.n}`); F(E, g, h, 'glint', 0.7, { x: h.x, y: h.y }); if (a.n >= T.n) finish(S); return; }
      failOne(h, T.id); tell(E, g, h, out === 'dodge' ? '피하지 말고 받아친다' : '예고가 다시 온다', WARN);
    } },
  break: { init: (S) => { const { T } = S; mob(S, T.foe, T.from[0], T.from[1], { hpx: T.hp }); S.a.k = T.sec; },
    tick: (S, dt) => {
      const { a, T, h, g } = S, m = mine(g, h)[0]; if (!m) return;
      m.pose = 1; a.k = Math.max(0, a.k - dt);
      if (a.k > 0) return;
      a.k = T.sec; S.a.at = []; F(S.E, g, h, 'hit', 0.6, { k: 'ring', x: m.x, y: m.y, r: 420, snd: 'ckSlam' });
      m.hp = m.max; failOne(h, T.id); S.E.hurt(g, h, h.max * T.dmg, m);
      if (h.rtRun?.a === a) tell(S.E, g, h, '봉이 떨어졌다 — 다시 자세를 잡는다', WARN);
    },
    hit: (S, m, tag, raw) => { m.hp -= raw; S.a.x = 1 - m.hp / m.max; if (m.hp <= 0) finish(S); return raw; } },
  cue: { init: (S) => { const { T } = S; mob(S, T.foe, T.from[0], T.from[1]); S.a.cd = 2; S.a.k = 0; },
    tick: (S, dt) => {                                      // k — 0 기다림 · 1 울림(지금) · 2 눈속임
      const { a, T, h, g, E } = S, m = mine(g, h)[0], A = h.hr?.act; if (!m) return;
      m.ax = h.x < m.x ? -1 : 1;
      const drew = A && A.k === T.skill && A !== a.seen; if (drew) a.seen = A;
      if (drew) {
        if (a.k === 1) { a.k = 0; a.cd = 2 + Math.random() * 1.4; m.pose = 0; pass(S, `한순간에 뽑았다 ${a.n + 1}/${T.n}`); if (a.n >= T.n) finish(S); return; }
        failOne(h, T.id); a.k = 0; m.pose = 0; a.cd = 2 + Math.random(); return void tell(E, g, h, '검집이 울리지 않았다', WARN);
      }
      if ((a.cd -= dt) > 0) return;
      if (a.k) { if (a.k === 1) { failOne(h, T.id); tell(E, g, h, '늦었다', WARN); } a.k = 0; m.pose = 0; a.cd = 1.8 + Math.random() * 1.4; return; }
      a.k = Math.random() < T.fake ? 2 : 1; m.pose = 1; a.cd = T.win;
      if (a.k === 1) { F(E, g, h, 'cue', T.win, { x: m.x, y: m.y, snd: 'hrDraw' }); E.say(g, m.map, m.x, m.y - 170, '우웅 —', '#f5dfa0'); }
      else F(E, g, h, 'feint', T.win, { x: m.x, y: m.y });
    } },
  dodge: { init: (S) => { const { T } = S; mob(S, T.foe, T.from[0], T.from[1]); S.a.cd = 1.6; S.a.i = 0; },
    tick: (S, dt) => {
      const { a, T, g, h } = S, m = mine(g, h)[0]; if (!m) return;
      if (kindOf(m).fly) fly(S, m, dt);
      if (m.wind > 0 && (m.wind -= dt) <= 0) m.pose = 0;
      if (a.left > 0 || (a.cd -= dt) > 0) return;
      a.cd = 0.8; a.bad = 0; a.left = bossMove(S, m, T.moves[a.i++ % T.moves.length], T.warn, kindOf(m).dmg);
    },
    blow: (S, q, out) => {
      const { a, T, h, E, g } = S; if (out === 'hit' || out === 'parry') a.bad = 1;
      if (--a.left > 0) return;
      if (a.bad) { a.n = 0; failOne(h, T.id); return void tell(E, g, h, '맞았다 — 처음부터 센다', WARN); }
      pass(S, `피했다 ${a.n + 1}/${T.n}`); if (a.n >= T.n) finish(S);
    } },
  survive: { init: (S) => { raid(S, S.T.foes); S.a.k = S.T.sec; S.a.w = 0; },
    tick: (S, dt) => {
      const { a, T } = S; a.k = Math.max(0, a.k - dt);
      if (a.k <= 0) return finish(S);
      const ms = alive(S); ms.forEach((m) => foeTick(S, m, dt));
      if (ms.length < T.foes.length && (a.w += dt) > T.again) { a.w = 0; raid(S, [T.foes[a.w1 = ((a.w1 || 0) + 1) % T.foes.length]]); }
      shots(S, dt);
    }, hit: fightHit },
  combo: { init: (S) => { const { T } = S; mob(S, T.foe, T.from[0], T.from[1]); S.a.list = []; },
    tick: (S, dt) => { const { a, T, g, h } = S, m = mine(g, h)[0]; if (!m) return; a.list = a.list.filter((q) => a.t - q.t <= T.sec); a.v = a.list.map((q) => T.sk.indexOf(q.k)); m.hp = m.max * (1 - a.n / T.n); if (a.rest > 0) { a.rest -= dt; m.moving = 0; return; } bossTick(S, m, dt); },
    hit: (S, m, tag) => {
      const { a, T } = S; if (!T.sk.includes(tag.k) || a.rest > 0) return 1;
      const o = a.list.find((q) => q.k === tag.k); if (o) o.t = a.t; else a.list.push({ k: tag.k, t: a.t });
      if (a.list.length < 3) return 1;
      a.list = []; a.rest = 1.8; m.wind = 0; a.at = []; pass(S, `자세를 무너뜨렸다 ${a.n + 1}/${T.n}`); if (a.n >= T.n) finish(S); return 1;
    } },
  scale: { init: (S) => { const { T, a } = S; T.at.forEach(([x, y], i) => mob(S, 'scale', x, y, { rti: i })); a.k = Math.floor(Math.random() * T.at.length); raid(S, T.foes); },
    tick: (S, dt) => {
      const { a, T, g, h } = S, ms = alive(S);
      for (const m of mine(g, h)) if (kindOf(m) === RT_FOES.scale) m.rtf = a.n < T.hits && m.rti === a.k ? 1 : 0;
      ms.forEach((m) => foeTick(S, m, dt));
      if (!ms.length && a.n >= T.hits) finish(S);
    },
    hit: (S, m, tag, raw) => {
      const { a, T, h, E, g } = S;
      if (kindOf(m) !== RT_FOES.scale) return fightHit(S, m, tag, raw * (1 + a.n * 0.5));   // 비늘을 벨수록 잔영이 약해진다
      if (m.rti !== a.k || a.n >= T.hits || a.lock === tag.cast) return 1;
      a.lock = tag.cast; pass(S, `비늘 ${a.n + 1}/${T.hits}`); F(E, g, h, 'open', 0.7, { x: m.x, y: m.y, snd: 'lvCallBurst' });
      a.k = (a.k + 1 + Math.floor(Math.random() * (T.at.length - 1))) % T.at.length; return 1;
    } },
  boss: { init: (S) => { const { T } = S; const m = mob(S, T.foe, T.from[0], T.from[1], { hpx: T.hp, boss: 0 }); m.cd = 1.8; S.a.k = 0; S.a.set = 0; S.a.last = []; S.a.st = ''; if (T.stance) S.a.x = -1; },
    tick: (S, dt) => {
      const { a, T, g, h } = S, m = mine(g, h)[0];
      if (!m) { if (T.shard && (a.w = (a.w || 0) + dt) > 3) { a.w = 0; const q = mob(S, T.foe, T.from[0], T.from[1]); q.cd = 1.6; } return; }
      if (a.rest > 0) { a.rest -= dt; m.moving = 0; return; }
      if (T.open) { a.x = Math.max(0, a.x - dt); m.rtf = a.x > 0 ? 1 : 0; }
      if (T.shield) shieldTick(S, m);
      bossTick(S, m, dt, { fast: T.shield ? 1 - a.k * 0.1 : 0 });
    },
    blow: (S, q, out) => { const { a, T } = S; if (!T.open || q.tap || q.set === a.seen) return; if (out === 'hit') { a.seen = q.set; return; } if (a.at.some((o) => o.set === q.set)) return; a.seen = q.set; a.x = 4; tell(S.E, S.g, S.h, '목 아래 사슬이 드러났다'); },
    hit: bossHit },
};
export const RT_DOORS = [[1500, 440], [1620, 760], [1500, 1080]];
function shuffle({ a }) { const v = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } a.v = v; }
function spread(S) { const { T, a } = S; a.k = Math.floor(Math.random() * T.at.length); T.at.forEach(([x, y], i) => mob(S, T.foe, x, y, { rti: i, rtf: i === a.k ? 1 : 0, ax: x > 1000 ? -1 : 1 })); }
/* 룩 대장의 갑옷 — 체크가 걸리면 벌어진다. 체크메이트는 표식을 먼저 지우고 at 초 뒤에 치므로, 표식이 아니라 연 시간(m.rto)으로 센다.
   그래서 체크메이트가 나도 남은 체크만큼은 벌어져 있고, 마무리 타격은 늘 들어간다(12월 31일 사용자 버그) */
const armorOpen = (m, h, dt = 0) => {
  const c = m.ckMk?.[h.pi], mate = c?.mg > CK_MATE.gap - CK_MATE.at - 0.2 ? 0.05 : 0;   // 0.2 — 프레임이 늦어도 놓치지 않을 여유
  return (m.rto = Math.max((m.rto || 0) - dt, checked(m, h), mate, 0));
};
const checked = (m, h) => (m.ckMk && m.ckMk[h.pi] && m.ckMk[h.pi].t) || 0;
// 집행자의 방패 — 체크가 걸린 동안 서로 다른 기술 둘(같은 기술의 다단 타격은 한 종류). k 깬 수 · x 체크 남은 시간 · v 맞힌 기술 수
function shieldTick(S, m) {
  const { a, h } = S; a.x = checked(m, h);
  if (!(a.x > 0)) a.by = new Set();
  a.v = [a.by ? a.by.size : 0]; m.rtf = a.k >= S.T.shield ? 2 : a.x > 0 ? 1 : 0; m.hp = m.max * (1 - a.k / (S.T.shield + 1));
}
function bossHit(S, m, tag, raw) {
  const { a, T, h, E, g } = S;
  if (T.shield) {
    if (a.k >= T.shield) { if (tag.k === 'mate') finish(S); else no(S, m, '마지막 한 수로 끝낸다'); return 1; }
    if (!(checked(m, h) > 0)) return no(S, m, '방패 — 체크가 걸려야 한다');
    if (tag.k && tag.k !== 'tap') (a.by ||= new Set()).add(tag.k);
    if (a.by && a.by.size >= 2) { a.k++; a.by = new Set(); a.rest = 1.6; a.at = []; m.wind = 0; const c = m.ckMk[h.pi]; if (c) c.t = 0; F(E, g, h, 'open', 1, { x: m.x, y: m.y, snd: 'ckSlam' }); tell(E, g, h, `방패가 깨졌다 ${a.k}/${T.shield}`); }
    return 1;
  }
  if (T.open && !(a.x > 0)) return no(S, m, '비늘이 막는다 — 피한 뒤 목 아래를');
  if (T.stance && tag.k && tag.k !== 'tap') {               // 직전 기술 셋 안에 같은 기술이 둘 — 그 기술을 읽는다. 다른 기술로 풀린다
    if (a.lastCast !== tag.cast) {
      a.lastCast = tag.cast;
      if (a.st && a.st !== tag.k) { a.st = ''; a.last = []; tell(E, g, h, '자세가 풀렸다'); }
      a.last.push(tag.k); if (a.last.length > 3) a.last.shift();
      if (!a.st && a.last.filter((k) => k === tag.k).length >= 2) { a.st = tag.k; a.fresh = tag.cast; tell(E, g, h, '잔영이 그 기술을 읽었다', WARN); }
      a.x = a.st ? S.T.sk.indexOf(a.st) : -1; m.rtf = a.st ? 1 : 0;
    }
    if (a.st === tag.k && a.fresh !== tag.cast) return no(S, m, '읽혔다');
  }
  m.hp -= raw;
  if (T.until && m.hp <= m.max * T.until) return finish(S), raw;
  if (m.hp > 0) return raw;
  if (!T.shard) return finish(S), raw;
  // 파편 — 정상 처치마다 한 번만. 진행과 실패 수를 함께 저장한다
  const o = own(h, T.route); kill(S, m); a.at = [];
  if ((o.n || 0) >= RT_SHARD.sure || (g.rtRand ? g.rtRand() : Math.random()) < RT_SHARD.rate) { delete o.n; tell(E, g, h, '정해신침의 파편을 얻었다'); return finish(S), raw; }
  o.n = (o.n || 0) + 1; a.n = o.n; save(h); h.hp = h.max;
  tell(E, g, h, `파편이 없다 — ${o.n}번째. 수호자가 다시 일어난다`, WARN);
  return raw;
}

/* 맞았다 — rpg.js hitMob 이 먼저 부른다. 시험 주인이 빌린 기술(h.cast.k)로 준 피해만 */
export function rtMobHit(E, g, h, m, raw) {
  const r = h && h.rtRun, a = r && r.a;
  if (!a || r.sc >= 0 || m.own !== h.pi || m.rtOwner !== h.who || m.map !== h.map || kindOf(m).ally) return 0;
  const tag = h.cast || {};
  if (tag.k === undefined) return 0;
  m.flash = 0.12;
  const S = { E, g, h, r, a, T: a.T }, n = KINDS[a.T.k].hit?.(S, m, { k: tag.k === 'basic' ? 'tap' : tag.k, cast: tag }, raw) || 0;
  if (n > 1) { m.numAcc = 0; E.fx(g, m.map, { kind: 'dmg', x: m.x + (Math.random() - 0.5) * 20, y: m.y - 40, text: String(Math.round(n)), color: '#f0e2c0', t: 0.6, life: 0.6, by: h.pi }); }
  return n;
}

/* 쓰러졌다 — 전용 맵이면 손실 없이 그 시험 처음부터 */
export function rtRescue(E, g, h) {
  if (!h || !rtMap(h.map) || !rtOn(h)) return false;
  h.hp = h.max;
  const r = run(h), T = rtNow(h);
  if (T && r.a) restart({ E, g, h, r, a: r.a, T }); else { const m = rtMapOf(h.map); E.place(g, h, m.spawn[0], m.spawn[1]); }
  return true;
}

/* ── 계승 — 유일 자리는 「받아들인다」 순간에만 묻는다. 통과 기록(at)은 이미 저장돼 있어 자리가 없거나 응답이 끊겨도 남는다 ── 덧붙인 수: 1 대사와 선택지 · 2 거절 · 3 계승 · 8 다른 히든 직업 확인 */
function heir(E, g, h, k, v) {
  const job = RT_ROUTES[k].job, r = run(h);
  if (got(h, k).z || holder(h, job)) return void res(h, 6);
  if (v === 'no') { res(h, 1, 2); return void goHome(E, g, h, k); }
  if (v !== 'yes' && v !== 'swap') return void res(h, 1, 1);
  if (rtOtherHidden(h, job) && v !== 'swap') return void res(h, 1, 8);
  if (r.ask) return;
  if (!hiddenEnforced(g, h)) return void inherit(E, g, h, k);
  r.ask = { t: 0, k };
  hiddenAsk(g, h, job);
}
function tickAsk(E, g, h, r, dt) {
  const a = r.ask; if (!a) return;
  const rep = hiddenReply(h, RT_ROUTES[a.k].job);
  if (rep) { r.ask = null; if (rep.ok) return void inherit(E, g, h, a.k); return void res(h, rep.err === 'taken' ? 4 : rep.err === 'account' ? 5 : 7); }
  if ((a.t += dt) > 10) { r.ask = null; res(h, 7); }
}
function inherit(E, g, h, k) {
  const J = JOBS[RT_ROUTES[k].job];
  giveBack(h); J.unlock(h);
  own(h, k).z = 1; save(h);
  E.fx(g, h.map, { kind: 'call', x: h.x, y: h.y - 150, text: `${J.title} 계승`, color: RT_HEIRS[k].color, t: 2.4, life: 2.4, snd: 'lvup', who: h.pi });
  res(h, 1, 3);
  goHome(E, g, h, k);
}

/* ── 시간 — 영웅마다(rpg.js 영웅 반복, 세 직업 판정 앞) ── */
export function tickRt(E, g, h, dt) {
  if (!h || !h.bag) return;
  h.rtt = g.test ? 1 : 0;
  const m = rtMapOf(h.map);
  if (!m || !rtOn(h)) {
    if (borrowed(h)) { clear(g, h); giveBack(h); }
    const r = h.rtRun; if (!r) return;
    if (r.a) { clear(g, h); r.a = null; } r.sc = -1;
    tickAsk(E, g, h, r, dt);
    if (h.map !== RT_VILLAGE && !r.ask && !((r.keep = (r.keep || 0) - dt) > 0)) h.rtRun = null;
    return;
  }
  if (!mapOpen(h, m)) { clear(g, h); giveBack(h); h.rtRun = null; E.goMap(g, h, 'plaza', [1200, 900]); return; }   // 문을 거치지 않고 들어온 맵 — 광장으로
  const r = run(h), R = RT_ROUTES[m.route];
  borrow(h, R.job);
  tickAsk(E, g, h, r, dt);
  if (!rtMap(h.map)) return;
  const T = rtNow(h);
  if (!T || h.down > 0 || r.sc >= 0) { if (r.a && !T) { clear(g, h); r.a = null; } return; }
  if (borrowed(h)) { const s = h[JOBS[R.job].run[0]]; if (s && s.cd) for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt * (RT.cdRate - 1)); }
  const S = { E, g, h, r, a: r.a, T };
  if (!r.a || r.a.T !== T) {
    clear(g, h); S.a = r.a = { T, n: 0, v: [], t: 0, k: 0, x: 0, at: [] };
    h.hp = h.max * (T.hpCap || 1);
    if (T.shard) r.a.n = got(h, T.route).n || 0;
    r.a.tk = T.warnTaken && hiddenTaken(g, h, R.job) ? 1 : 0;
    KINDS[T.k].init(S);
  }
  const a = S.a; a.t += dt;
  if (T.hpCap) h.hp = Math.min(h.hp, h.max * T.hpCap);
  for (const q of mine(g, h)) if (q.numT > 0) q.numT -= dt;
  tickBlows(S, dt);
  if (r.a === a) KINDS[T.k].tick?.(S, dt);
}

/* ── 단계 건너뛰기 — 테스트 서버 「도구」 ── */
export function rtStage(g, h, n) {
  const Q = RT_STAGES[int(n, RT_STAGES.length - 1)], R = RT_ROUTES[Q.route];
  clear(g, h); giveBack(h); h.rtRun = null;
  const b = h.bag.rt || (h.bag.rt = {});
  if (Q.n < 0) delete b[Q.route]; else b[Q.route] = { c: (1 << R.clues.length) - 1, ...(Q.n ? { at: R.trials[Q.n - 1].id } : {}), nm: 1 };
  save(h);
  const m = Q.n < 0 ? null : rtMapOf(R.trials[Math.min(Q.n, R.trials.length - 1)].map);
  h.map = m ? m.id : RT_VILLAGE; [h.x, h.y] = m ? m.spawn : R.back;
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return Q.name;
}

/* ── 스냅샷 영웅 줄 83 ── 0 이면 아무것도 없다 */
const r1 = (v) => Math.round((v || 0) * 10) / 10;
export function packRt(h) {
  const r = h.rtRun; if (!r) return h.rtt ? [1] : 0;
  const a = r.a, B = a && a.S ? a.S : r.b ? r.b.S : 0, id = a ? a.T.id : 'school';
  return [h.rtt ? 1 : 0, r.R, r.sc, (r.fail[id] || 0) >= RT.hintFails ? 1 : 0, B ? [B.c, B.t, B.g] : 0,
    a ? [a.T.id, a.n, a.v.map(r1), r1(a.t), r1(a.k), r1(a.x), a.tk || 0] : 0];
}
export function applyRt(h, x) {
  if (!x) { h.rtv = null; h.rtt = 0; return; }
  const [t, R, sc = -1, hint = 0, b, a] = x;
  h.rtt = t;
  h.rtv = R ? { R, sc, hint, b: b ? { c: b[0], t: b[1], g: b[2] } : null, a: a ? { id: a[0], n: a[1], v: a[2], t: a[3], k: a[4], x: a[5], tk: a[6] } : null } : null;
}
// 화면 값 — 판정 세계는 h.rtRun, 손님 화면은 스냅샷 값
export function rtView(h) {
  if (!h) return null;
  if (h.rtRun) { const o = {}; applyRt(o, packRt(h)); return o.rtv; }
  return h.rtv || null;
}
