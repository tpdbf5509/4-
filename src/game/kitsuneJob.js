/* ── 히든 직업 Kitsune 009(키츠네) 판정 — 청염조 3타 · 스킬 9종 · 구미현신 · 천호멸살(12월 7일 — 격자 연습장에만) ─────────────
   수치는 kitsuneData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx) · kitsuneView · 대상의 o.ksm(요인)만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다. 한 시전의 모든 타격(다단 · 지연 · 장판 · 폭발)은 그 시전 객체를 함께 쓴다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "kitsune", jobs: { kitsune: { lv, xp, tr } }, version: 1 }.
   싸우는 동안의 상태 h.ks — 요력 · 대기 · 연타 · 진행 중인 기술 · 여우불 · 결계 · 회피 · 현신. 저장하지 않는다(연습장 전용이라 스냅샷도 아직 없다).
   요인은 대상 몸에 o.ksm = { [시전자 자리]: { n 중첩, t 남은 시간, cd 완전 폭발 간격 } } — 시전자별로 따로 센다.
   E(엔진, rpg.js leviathanEngine) — 레비아탄과 같은 엔진(keep · open · stop · pull · cc · blocks …) */
import { faceAim } from './faceDir.js';
import { KITSUNE as KS, KITSUNE_ID, KITSUNE_NAME, KS_FOX as FX, ksTier, ksCost, KS_MARK as MK, KS_BACK as BK, KS_CLAW as CL,
  KS_CRESCENT as CR, KS_AMBUSH as AM, KS_WISPS as WP, KS_DETONATE as DT, KS_SHADOW as SH, KS_DOMAIN as DM, KS_DASH as DS,
  KS_CROSS as XC, KS_NINE as NN, KS_AWAKEN as AW, KS_FINISH as FN, KS_SKILLS, KS_JOB as JB, KS_TRAIN_NAMES, KS_TRAIN_OF, KS_TRAIN_FX as TF, ksLock } from "./kitsuneData.js";

const TEXT = "#DDF2FF", DIM = "#c9d6d0", WARN = "#f0dcb4", BLUE = "#9fdcff";

// 이 직업인가 — 가방 값으로만 본다. KITSUNE.live 가 false 면 격자 연습장 맵에서만 켜진다
export const kitsuneOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === KITSUNE_ID && h.bag.hj.jobs && h.bag.hj.jobs[KITSUNE_ID] && (KS.live || h.map === "sandbox"));
export const kitsuneLook = (h) => kitsuneOn(h);

/* ── 저장 칸 { lv, xp, tr } — 레비아탄과 같은 꼴 ── */
const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
export const ksJobNeed = (lv) => JB.xp.base + JB.xp.per * lv;
export const ksTrainNeed = (l) => JB.train.base + JB.train.per * l;
export function cleanKsJob(d) {
  d = d && typeof d === "object" ? d : {};
  const lv = clampN(d.lv, 1, JB.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0];
    const l = clampN(q[0], 0, JB.train.max);
    return [l, l >= JB.train.max ? 0 : clampN(q[1], 0, ksTrainNeed(l) - 1)];
  });
  return { lv, xp: lv >= JB.maxLv ? 0 : clampN(d.xp, 0, ksJobNeed(lv) - 1), tr };
}
const jobOf = (h) => { const J = h.bag.hj.jobs[KITSUNE_ID]; if (!Array.isArray(J.tr) || !Number.isFinite(J.xp)) Object.assign(J, cleanKsJob(J)); return J; };
// 연마 레벨 — 그 갈래가 열린 직업 레벨(1 · 5 · 10)이 아니면 0
const trL = (h, i) => { const J = jobOf(h); return J.lv >= JB.trainLv[i] ? (J.tr[i] || [0])[0] || 0 : 0; };

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다. opt.lv · opt.tr 가 있으면 그 값(연습장) */
export function unlockKitsune(h, opt = {}) {
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  const J = cleanKsJob({ ...cleanKsJob(old[KITSUNE_ID]), ...(opt.lv ? { lv: opt.lv, xp: 0 } : {}), ...(opt.tr ? { tr: opt.tr } : {}) });
  h.bag.hj = { active: KITSUNE_ID, jobs: { ...old, [KITSUNE_ID]: J }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null;
  if (h.bag.bd && h.bag.bd.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null; h.bag.e = 0; h.ks = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 싸우는 동안의 상태 h.ks ── */
const NO_CD = Object.fromEntries(Object.keys(KS_SKILLS).map((k) => [k, 0]));
function st(h) {
  return h.ks || (h.ks = { fox: FX.start, combo: 0, calm: CL.reset, cd: { ...NO_CD }, acts: [], wisps: null, dom: null, dodge: 0, dodged: 0, chain: 0,
    aw: 0, awCast: 0, awDur: 0, low: 0, busy: 0, dch: 0, dchT: [], clk: 0, xm: [0, 0], marked: new Set(), seq: 0 });
}

/* ── 직업 경험치 · 연마 ── */
function jobXp(E, g, h, n) {
  const J = jobOf(h), s = st(h);
  if (J.lv >= JB.maxLv || !(n > 0)) return;
  if ((g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
  n = Math.min(n, JB.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n;
  let up = 0;
  while (J.lv < JB.maxLv && J.xp >= ksJobNeed(J.lv)) { J.xp -= ksJobNeed(J.lv); J.lv += 1; up = 1; }
  if (J.lv >= JB.maxLv) J.xp = 0;
  if (!up) return;
  h.bag.v = (h.bag.v || 0) + 1;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `${KITSUNE_NAME} 직업 레벨 ${J.lv}`, color: TEXT, t: 1.4, life: 1.4, snd: "lvup", who: h.pi });
}
function trainXp(E, g, h, i) {
  const J = jobOf(h), q = J.tr[i];
  if (!q || q[0] >= JB.train.max || J.lv < JB.trainLv[i]) return;
  q[1] += JB.train.cast;
  let up = 0;
  while (q[0] < JB.train.max && q[1] >= ksTrainNeed(q[0])) { q[1] -= ksTrainNeed(q[0]); q[0] += 1; up = 1; }
  if (q[0] >= JB.train.max) q[1] = 0;
  if (!up) return;
  h.bag.v = (h.bag.v || 0) + 1;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: `${KS_TRAIN_NAMES[i]} ${q[0]}`, color: TEXT, t: 1.2, life: 1.2, who: h.pi });
}

/* ── 요력 ── 현신 중에는 100 으로 고정(획득 무시). 천호 연마 +0.5% · 현신 뒤 5초 ×0.5 */
function gain(h, n) {
  const s = st(h);
  if (s.aw > 0 || s.awCast > 0 || s.fin || !(n > 0)) return;
  n *= (1 + TF.fox * trL(h, 2)) * (s.low > 0 ? FX.after.mul : 1);
  s.fox = Math.min(FX.max, s.fox + n);
}
const awake = (s) => s.aw > 0 || !!s.fin;
// 공격 보너스 — 현신이면 현신 보너스, 아니면 요력 단계(둘을 더하지 않는다)
const atkMul = (s) => 1 + (awake(s) ? AW.atk : ksTier(s.fox).atk);

/* ── 도움 함수(레비아탄과 같은 꼴) ── */
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color: BLUE, who: h.pi, t: 0.7, life: 0.7 });
const isHero = (o) => !o.type;
const movable = (E, o) => !E.boss(o) && o.type !== "dummy";
function wallCut(E, h, ax, ay, len, x0 = h.x, y0 = h.y) {
  let cut = len;
  for (const b of E.blocks(h.map)) {
    const dx = b.x - x0, dy = (b.y - y0) / E.squash, along = dx * ax + dy * ay;
    if (along <= 0 || along > cut) continue;
    const side = Math.abs(dx * ay - dy * ax), r = b.r + 4;
    if (side > r) continue;
    cut = Math.min(cut, Math.max(0, along - Math.sqrt(r * r - side * side)));
  }
  return cut;
}
const foes = (E, g, h, x, y, R, map) => E.near(g, h, x, y, R + 60).filter((o) => E.alive(g, h, o, map) && sq(E, x, y, o) - (o.rad || 16) * 0.5 <= R);
const nearest = (E, g, h, x, y, R, map) => foes(E, g, h, x, y, R, map).sort((a, b) => sq(E, x, y, a) - sq(E, x, y, b))[0] || null;
const unit = (E, x0, y0, x1, y1) => { const dx = x1 - x0, dy = (y1 - y0) / E.squash, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d, d]; };
// 조준 방향 — 포인터 쪽 · 없으면 가까운 적 · 없으면 보는 쪽
function aimDir(E, g, h, range) {
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else { const o = nearest(E, g, h, h.x, h.y, range, h.map); if (o) { dx = o.x - h.x; dy = (o.y - h.y) / E.squash; } else [dx, dy] = E.face(h); }
  if (!dx && !dy) [dx, dy] = E.face(h);
  const d = Math.hypot(dx, dy) || 1, ax = dx / d, ay = dy / d;
  faceAim(h, ax, ay);
  return [ax, ay];
}
// 지점 — 포인터 자리(reach 안 · 벽 앞까지) · 없으면 가까운 적 · 없으면 보는 쪽 절반
function pointAt(E, g, h, reach) {
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else { const o = nearest(E, g, h, h.x, h.y, reach, h.map); if (o) { dx = o.x - h.x; dy = (o.y - h.y) / E.squash; } else { const [ax, ay] = E.face(h); dx = ax * reach * 0.5; dy = ay * reach * 0.5; } }
  let d = Math.hypot(dx, dy);
  if (d < 1) return [Math.round(h.x), Math.round(h.y), 1, 0];
  const ux = dx / d, uy = dy / d;
  d = Math.min(d, reach, wallCut(E, h, ux, uy, Math.min(d, reach)));
  faceAim(h, ux, uy);
  return [Math.round(h.x + ux * d), Math.round(h.y + uy * d * E.squash), ux, uy];
}
// 대상 지정 — 포인터 주변(160) 유효 적 · 없으면 가까운 적. 벽 너머는 고르지 않는다
function pickTarget(E, g, h, reach) {
  const list = foes(E, g, h, h.x, h.y, reach, h.map).filter((o) => { const [ax, ay, d] = unit(E, h.x, h.y, o.x, o.y); return wallCut(E, h, ax, ay, d) >= d - (o.rad || 16) - 8; });
  if (!list.length) return null;
  if (h.inputPt) {
    const [px, py] = h.inputPt, byPt = list.slice().sort((a, b) => sq(E, px, py, a) - sq(E, px, py, b))[0];
    if (sq(E, px, py, byPt) <= 160 + (byPt.rad || 16)) return byPt;
  }
  return list.sort((a, b) => sq(E, h.x, h.y, a) - sq(E, h.x, h.y, b))[0];
}
const idOf = (o) => (isHero(o) ? -1 - (o.pi || 0) : o.id || 0);
// 요인이 많은 대상 먼저 · 같으면 가까운 · 같으면 id 차례
const markOf = (h, o) => (o.ksm && o.ksm[h.pi] ? o.ksm[h.pi].n : 0);
const byMarks = (E, h, x, y) => (a, b) => markOf(h, b) - markOf(h, a) || sq(E, x, y, a) - sq(E, x, y, b) || idOf(a) - idOf(b);

/* ── 배후(2.3) — 대상이 바라보는 쪽(몹 ax · 사람 dir)의 뒤 ±60°. 이동 못 하는 몹 · 방향 없는 대상은 일반 피해 ── */
function behind(E, h, o, face, ax0 = h.x, ay0 = h.y) {
  if (o.type === "dummy" ? !BK.dummy : E.boss(o) && o.stay) return false;
  const f = face ?? (isHero(o) ? o.dir : o.ax);
  if (!f) return false;
  const [vx] = unit(E, o.x, o.y, ax0, ay0);
  return vx * Math.sign(f) <= -BK.cos;
}

/* 한 대 — src = { cast, base, basic, map, k, atk(시전 때 공격 보너스), tx(연마 줬나), fx(요력 줬나) }.
   opt.back: 배후 판정 근접 참격이면 바라보는 쪽(없으면 그 순간) · opt.chain: 월하순살 연계 +15%p */
function strike(E, g, h, src, o, mul, opt = {}) {
  const k = KS_TRAIN_OF[src.k];
  let m = mul * src.atk;
  if (k === 0) m *= 1 + TF.fire * trL(h, 0);               // 요화 — 일반 피해
  if (k === 1) m *= 1 + TF.kill * trL(h, 1);               // 살기 — 직접 피해(평타 포함)
  if (opt.back !== undefined && behind(E, h, o, opt.back)) {
    m *= 1 + BK.bonus + TF.back * trL(h, 1) + (opt.chain ? BK.chain : 0);
    E.fx(g, src.map, { kind: "sk_ks_back", x: o.x, y: o.y, pi: h.pi, t: 0.45, life: 0.45 });
  }
  hit(E, g, h, src, o, src.base * m);
}
const hit = (E, g, h, src, o, dmg) => {
  const prev = h.cast; h.cast = src.cast;
  try { (src.basic ? E.basic : E.strike)(g, h, o, dmg); } finally { h.cast = prev; }
  if (!src.tx && o.type !== "dummy" && kitsuneOn(h)) { src.tx = 1; trainXp(E, g, h, KS_TRAIN_OF[src.k]); }   // 허수아비는 연마를 주지 않는다
};
const makeSrc = (E, h, k, sid) => ({ cast: E.cast(h, sid || "ks"), base: E.base(h), map: h.map, k, atk: atkMul(st(h)) });

/* ── 요인 ── */
function addMark(h, o, n) {
  if (!n || o.dead) return;
  const s = st(h), M = (o.ksm ||= {}), m = (M[h.pi] ||= { n: 0, t: 0, cd: 0 });
  m.n = Math.min(MK.max, m.n + n); m.t = MK.life;
  s.marked.add(o);
}
/* 요인 터뜨리기 — 중첩당 80% 추가(요화 폭발 +1%/레벨). 5중첩 완전 폭발: 6초 간격 · 요력 +10 · splash 반경 안 주변에 추가분의 50%.
   간격 대기 중 5중첩이면 터뜨리지 않고 그대로 둔다(기본 피해만). onlyFull: 무영살 마지막 — 5중첩일 때만 400%, 주변 없음 */
function burstMarks(E, g, h, src, o, { splash = 0, onlyFull = false } = {}) {
  const m = o.ksm && o.ksm[h.pi];
  if (!m || !m.n) return 0;
  const full = m.n >= MK.max;
  if (full && m.cd > 0) return 0;
  if (onlyFull && !full) return 0;
  const extra = m.n * MK.per * src.atk * (1 + TF.burst * trL(h, 0));
  m.n = 0;
  hit(E, g, h, src, o, src.base * extra);
  E.fx(g, src.map, { kind: "sk_ks_burst", x: o.x, y: o.y, r: full ? (splash || 110) : 70, full: +full, pi: h.pi, t: 1.2, life: 1.2, snd: "lvCallBurst" });
  if (!full) return extra;
  m.cd = MK.gap;
  gain(h, FX.gain.burst);
  if (splash) for (const q of foes(E, g, h, o.x, o.y, splash, src.map)) if (q !== o) hit(E, g, h, src, q, src.base * extra * MK.splash);
  return extra;
}

/* ── 시전 막기 · 비용 ── */
const costOf = (h, sk) => { const s = st(h), D = KS_SKILLS[sk]; return awake(s) && sk !== "awaken" ? 0 : ksCost(D.cost, jobOf(h).lv, sk); };
function blocked(E, g, h, sk) {
  const s = st(h), D = KS_SKILLS[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  if (s.busy > 0 || s.awCast > 0 || s.fin) return true;            // 무영살 · 현신 발동 · 천호멸살 동안 다른 기술 없음
  const lock = ksLock(jobOf(h).lv, sk);
  if (lock) { no(E, g, h, lock); return true; }
  if (sk === "dash" && s.aw > 0) { if (s.dch <= 0) { no(E, g, h, `${D.name} 충전 중`, WARN); return true; } }
  else if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  const c = sk === "ambush" && s.chain > 0 ? 0 : costOf(h, sk);
  if (s.fox < c) { no(E, g, h, `요력 부족 ${Math.floor(s.fox)}/${c}`, WARN); return true; }
  return false;
}
// 성공한 시전 — 비용 · 대기를 한 번 확정한다(현신 중 새 대기 ×0.7, 현신 자신은 줄지 않는다)
function commit(E, g, h, sk, free = false) {
  const s = st(h), D = KS_SKILLS[sk];
  if (!free) s.fox = Math.max(0, s.fox - costOf(h, sk));
  if (sk === "dash" && s.aw > 0) { s.dch -= 1; s.dchT.push(DS.awake.cd); }
  else s.cd[sk] = D.cd * (s.aw > 0 && sk !== "awaken" ? AW.cdMul : 1);
  s.seq += 1;
  call(E, g, h, D.name);
}

/* ── SPACE 청염조 ── */
export function kitsuneBasic(E, g, h, force) {
  if (!kitsuneOn(h) || h.down > 0 || E.locked(h)) return 0;
  const s = st(h);
  if (s.busy > 0 || s.awCast > 0 || s.fin) return 0;
  if (!force && !foes(E, g, h, h.x, h.y, CL.range, h.map).length) return 0;
  const [ax, ay] = aimDir(E, g, h, CL.range);
  const i = s.calm >= CL.reset ? 0 : s.combo, C = CL.hits[i];
  s.combo = (i + 1) % CL.hits.length; s.calm = 0;
  const src = { ...makeSrc(E, h, "claw", "basic"), basic: true };
  s.acts.push({ k: "claw", t: 0, i, x: h.x, y: h.y, ax, ay, src, aw: s.aw > 0 });
  h.swing = C.at;
  E.fx(g, h.map, { kind: "sk_ks_claw", x: h.x, y: h.y, ax, ay, r: C.r, i, aw: +(s.aw > 0), pi: h.pi, t: C.dur + 0.3, life: C.dur + 0.3, snd: "slash" });
  return C.dur;
}
function inArc(E, q, o, r, arc) {
  const [vx, vy, d] = unit(E, q.x, q.y, o.x, o.y);
  if (d - (o.rad || 16) * 0.5 > r) return false;
  return d < 20 || vx * q.ax + vy * q.ay >= Math.cos((arc / 2) * Math.PI / 180);
}
function tickClaw(E, g, h, q) {
  const C = CL.hits[q.i];
  if (q.t >= C.at && !q.done) {
    q.done = 1;
    const list = E.near(g, h, q.x, q.y, C.r + 60).filter((o) => E.alive(g, h, o, q.src.map) && inArc(E, q, o, C.r, C.arc));
    for (const o of list) {
      strike(E, g, h, q.src, o, C.mul, { back: null });
      addMark(h, o, C.mark);
      if (q.i === 2 && movable(E, o) && !isHero(o)) { const [vx, vy] = unit(E, q.x, q.y, o.x, o.y); E.cc(g, h, o, { kb: [vx, vy, wallCut(E, h, vx, vy, CL.kb, o.x, o.y)] }); }
    }
    if (list.length) gain(h, FX.gain.claw[q.i]);
  }
  if (q.i === 2 && q.aw && q.t >= C.at + 0.08 && !q.extra) {     // 현신 — 3타 추가 참격 +50%(표식 없음)
    q.extra = 1;
    for (const o of E.near(g, h, q.x, q.y, C.r + 60).filter((o) => E.alive(g, h, o, q.src.map) && inArc(E, q, o, C.r, C.arc))) strike(E, g, h, q.src, o, CL.awake, { back: null });
  }
  return q.t < C.at + 0.1;
}

/* ── 1 귀화참 — 관통 초승달(현신이면 ±18° 두 발 더, 대상당 최대 2발) ── */
function crescentUse(E, g, h) {
  if (blocked(E, g, h, "crescent")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, CR.len);
  commit(E, g, h, "crescent");
  const src = makeSrc(E, h, "crescent"), struck = new Map(), aw = s.aw > 0;
  const dirs = aw ? [[0, CR.mul], [CR.awake.side, CR.awake.sideMul], [-CR.awake.side, CR.awake.sideMul]] : [[0, CR.mul]];
  for (const [deg, mul] of dirs) {
    const a = Math.atan2(ay, ax) + deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), len = wallCut(E, h, dx, dy, CR.len);
    s.acts.push({ k: "crescent", t: 0, x: h.x, y: h.y, ax: dx, ay: dy, len, d: 0, n: 0, mul, src, struck, cap: aw ? CR.awake.perTarget : 1 });
    E.fx(g, h.map, { kind: "sk_ks_crescent", x: h.x, y: h.y, ax: dx, ay: dy, len, pre: CR.pre, speed: CR.speed, pi: h.pi, t: CR.pre + len / CR.speed + 0.25, life: CR.pre + len / CR.speed + 0.25, snd: deg ? undefined : "slash" });
  }
  h.swing = CR.pre;
}
function tickCrescent(E, g, h, q) {
  if (q.t < CR.pre) return true;
  const d0 = q.d, d1 = Math.min(q.len, (q.t - CR.pre) * CR.speed);
  q.d = d1;
  for (const o of E.near(g, h, q.x + q.ax * d1, q.y + q.ay * d1 * E.squash, CR.w + 120)) {
    if (q.n >= CR.pierce || !E.alive(g, h, o, q.src.map)) continue;
    const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, along = dx * q.ax + dy * q.ay, side = Math.abs(dx * q.ay - dy * q.ax);
    if (along < d0 - (o.rad || 16) || along > d1 + (o.rad || 16) * 0.5 || side > CR.w / 2 + (o.rad || 16) * 0.5) continue;
    const got = q.struck.get(o) || 0;
    if (got >= q.cap || q.hit?.has(o)) continue;
    (q.hit ||= new Set()).add(o);
    q.struck.set(o, got + 1); q.n += 1;
    strike(E, g, h, q.src, o, q.mul);
    addMark(h, o, CR.mark);
    if (!q.src.fx) { q.src.fx = 1; gain(h, FX.gain.crescent); }    // 시전당 한 번
    E.fx(g, q.src.map, { kind: "sk_ks_trace", x: o.x, y: o.y, ax: q.ax, ay: q.ay, pi: h.pi, t: 0.3, life: 0.3 });
  }
  return d1 < q.len;
}

/* ── 2 월하순살 — 대상 뒤로 순간 이동해 벤다 ── */
function landBehind(E, g, h, o) {
  const f = Math.sign(isHero(o) ? o.dir : o.ax) || (h.x < o.x ? 1 : -1), off = (o.rad || 16) * 0.6 + 40;
  const tries = [[-f * off, 0], [-f * off * 0.7, off * 0.6], [-f * off * 0.7, -off * 0.6], [0, off], [0, -off], [f * off, 0]];
  for (const [dx, dy] of tries) {
    const p = { x: Math.round(o.x + dx), y: Math.round(o.y + dy * E.squash) };
    E.keep(p, h.map);
    if (!E.open(p.x, p.y, h.map)) continue;
    const [ux, uy, d] = unit(E, h.x, h.y, p.x, p.y);
    if (wallCut(E, h, ux, uy, d) < d - 4) continue;              // 벽을 지나지 않는다
    return p;
  }
  return null;
}
function ambushUse(E, g, h) {
  if (blocked(E, g, h, "ambush")) return;
  const s = st(h), o = pickTarget(E, g, h, AM.reach);
  if (!o) return no(E, g, h, "대상이 없습니다");
  const p = landBehind(E, g, h, o);
  if (!p) return no(E, g, h, "착지할 곳이 없습니다");
  const chain = s.chain > 0;
  commit(E, g, h, "ambush", chain);
  if (chain) s.chain = 0;                                          // 연계는 한 번 쓴다
  E.stop(h);
  const face = isHero(o) ? o.dir : o.ax;
  s.acts.push({ k: "ambush", t: 0, o, p, face, chain, src: makeSrc(E, h, "ambush"), from: [h.x, h.y], aw: s.aw > 0 });
  s.busy = Math.max(s.busy, AM.end);
  E.fx(g, h.map, { kind: "sk_ks_out", x: h.x, y: h.y, pi: h.pi, t: 0.6, life: 0.6, snd: "dash" });
}
function tickAmbush(E, g, h, q) {
  if (!q.moved && q.t >= AM.move) {
    q.moved = 1;
    if (!E.alive(g, h, q.o, q.src.map)) return false;             // 시전 뒤 대상이 사라졌다 — 더 움직이지 않는다
    E.fx(g, h.map, { kind: "sk_ks_dash", x: q.from[0], y: q.from[1], x1: q.p.x, y1: q.p.y, pi: h.pi, t: 0.35, life: 0.35 });
    h.x = q.p.x; h.y = q.p.y; E.keep(h, h.map);
    faceAim(h, ...unit(E, h.x, h.y, q.o.x, q.o.y).slice(0, 2));
    E.fx(g, h.map, { kind: "sk_ks_in", x: h.x, y: h.y, pi: h.pi, t: 0.5, life: 0.5 });
  }
  if (!q.hit1 && q.t >= AM.hit) {
    q.hit1 = 1;
    if (!E.alive(g, h, q.o, q.src.map)) return false;
    strike(E, g, h, q.src, q.o, AM.mul, { back: q.face, chain: q.chain });
    addMark(h, q.o, AM.mark);
    const [ax, ay] = unit(E, h.x, h.y, q.o.x, q.o.y);
    E.fx(g, h.map, { kind: "sk_ks_cut", x: q.o.x, y: q.o.y, ax, ay, r: 120, pi: h.pi, t: 0.5, life: 0.5, snd: "slash" });
  }
  if (q.aw && !q.hit2 && q.t >= AM.hit + AM.awake.at) {             // 현신 — 후속 배후 참격 140%
    q.hit2 = 1;
    if (E.alive(g, h, q.o, q.src.map)) {
      strike(E, g, h, q.src, q.o, AM.awake.mul, { back: q.face });
      E.fx(g, h.map, { kind: "sk_ks_cut", x: q.o.x, y: q.o.y, ax: -1, ay: 0.3, r: 120, pi: h.pi, t: 0.5, life: 0.5 });
    }
  }
  return q.t < AM.hit + (q.aw ? AM.awake.at + 0.02 : 0.1);
}

/* ── 3 청령귀화 — 둘레를 도는 여우불(현신 9개)이 0.15초마다 표식 많은 적에게 날아간다 ── */
function wispsUse(E, g, h) {
  if (blocked(E, g, h, "wisps")) return;
  const s = st(h);
  commit(E, g, h, "wisps");
  const n = s.aw > 0 ? WP.awake.n : WP.n;
  s.wisps = { t: 0, n, left: n, gap: 0, src: makeSrc(E, h, "wisps"), fly: [] };   // 다시 쓰면 앞 불꽃은 사라진다
  h.swing = WP.pre;
  E.fx(g, h.map, { kind: "sk_ks_spark", x: h.x, y: h.y, pi: h.pi, t: WP.pre + 0.2, life: WP.pre + 0.2, snd: "lvCall" });
}
function tickWisps(E, g, h, dt) {
  const s = st(h), W = s.wisps;
  if (!W) return;
  W.t += dt; W.gap -= dt;
  if (W.t >= WP.pre && W.t < WP.life && W.left > 0 && W.gap <= 0) {
    const o = foes(E, g, h, h.x, h.y, WP.r, h.map).sort(byMarks(E, h, h.x, h.y))[0];
    if (o) {
      W.left -= 1; W.gap = WP.gap;
      const a = (W.n - W.left) / W.n * Math.PI * 2 + W.t * 2.4, x = h.x + Math.cos(a) * WP.orbit, y = h.y - 46 + Math.sin(a) * WP.orbit * E.squash;
      W.fly.push({ x, y, o, re: 0, id: s.seq * 16 + W.left });
      E.fx(g, h.map, { kind: "sk_ks_bolt", x, y, ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), pi: h.pi, t: 0.9, life: 0.9, key: s.seq * 16 + W.left });
    }
  }
  for (const b of W.fly) {
    if (b.done) continue;
    if (!E.alive(g, h, b.o, W.src.map)) {                           // 대상이 사라졌다 — 범위 안에서 한 번만 다시 찾는다
      const o = !b.re && foes(E, g, h, b.x, b.y, WP.r, h.map).sort(byMarks(E, h, b.x, b.y))[0];
      if (!o) { b.done = 1; continue; }
      b.o = o; b.re = 1;
    }
    const tx = b.o.x, ty = b.o.y - 30, dx = tx - b.x, dy = (ty - b.y) / E.squash, d = Math.hypot(dx, dy), step = WP.speed * dt;
    if (d <= step + 10) {
      b.done = 1;
      strike(E, g, h, W.src, b.o, WP.mul);
      addMark(h, b.o, WP.mark);
      E.fx(g, h.map, { kind: "sk_ks_pop", x: b.o.x, y: b.o.y, pi: h.pi, t: 0.4, life: 0.4 });
    } else { b.x += dx / d * step; b.y += dy / d * step * E.squash; }
  }
  W.fly = W.fly.filter((b) => !b.done);
  if (W.t >= WP.life && !W.fly.length) s.wisps = null;
}

/* ── 4 요인파멸 — 0.45초 응축 뒤 550% + 요인 폭발 ── */
function detonateUse(E, g, h) {
  if (blocked(E, g, h, "detonate")) return;
  const s = st(h), o = pickTarget(E, g, h, DT.reach);
  if (!o) return no(E, g, h, "대상이 없습니다");
  commit(E, g, h, "detonate");
  faceAim(h, ...unit(E, h.x, h.y, o.x, o.y).slice(0, 2));
  s.acts.push({ k: "detonate", t: 0, o, src: makeSrc(E, h, "detonate"), r: s.aw > 0 ? DT.awake.r : MK.splashR });
  h.swing = 0.3;
  E.fx(g, h.map, { kind: "sk_ks_gather", ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), x: o.x, y: o.y, n: markOf(h, o), pi: h.pi, t: DT.charge, life: DT.charge, snd: "lvCall" });
}
function tickDetonate(E, g, h, q) {
  if (q.t < DT.charge) return true;
  if (!E.alive(g, h, q.o, q.src.map)) return false;                // 대상 다시 확인
  strike(E, g, h, q.src, q.o, DT.mul);
  const ex = burstMarks(E, g, h, q.src, q.o, { splash: q.r });
  if (!ex) E.fx(g, q.src.map, { kind: "sk_ks_burst", x: q.o.x, y: q.o.y, r: 70, full: 0, pi: h.pi, t: 1, life: 1, snd: "lvCallBurst" });
  return false;
}

/* ── R 무영살 — 8연격(현신 12) · 마지막에 5중첩이면 400% 폭발. 시전 중 받는 피해 −50% ── */
function shadowUse(E, g, h) {
  if (blocked(E, g, h, "shadow")) return;
  const s = st(h), o = pickTarget(E, g, h, SH.reach);
  if (!o) return no(E, g, h, "대상이 없습니다");
  commit(E, g, h, "shadow");
  E.stop(h);
  const aw = s.aw > 0, A = SH.awake;
  const hits = aw ? Array.from({ length: A.n }, (_, i) => ({ at: A.first + i * A.gap, mul: i === A.n - 1 ? SH.hits.at(-1).mul : SH.hits[0].mul, last: i === A.n - 1 ? 1 : 0 })) : SH.hits;
  const end = hits.at(-1).at + 0.05;
  s.acts.push({ k: "shadow", t: 0, i: 0, o, hits, end, safe: [h.x, h.y], src: makeSrc(E, h, "shadow") });
  s.busy = end; s.shade = end;
  E.fx(g, h.map, { kind: "sk_ks_out", x: h.x, y: h.y, pi: h.pi, t: 0.6, life: 0.6, snd: "dash" });
}
function tickShadow(E, g, h, q) {
  const s = st(h);
  if (!E.alive(g, h, q.o, q.src.map)) {                             // 대상 사망 · 이탈 — 마지막 안전한 자리로
    h.x = q.safe[0]; h.y = q.safe[1]; s.busy = 0; s.shade = 0;
    return false;
  }
  while (q.i < q.hits.length && q.t >= q.hits[q.i].at) {
    const H = q.hits[q.i], o = q.o, a = q.i * 2.36 + 0.4;          // 8방향을 엇갈려 지나간다(그림 · 자리)
    const p = { x: Math.round(o.x + Math.cos(a) * ((o.rad || 16) * 0.6 + 46)), y: Math.round(o.y + Math.sin(a) * ((o.rad || 16) * 0.6 + 46) * E.squash) };
    E.keep(p, h.map);
    if (E.open(p.x, p.y, h.map)) { E.fx(g, h.map, { kind: "sk_ks_dash", x: h.x, y: h.y, x1: p.x, y1: p.y, thin: 1, pi: h.pi, t: 0.25, life: 0.25 }); h.x = p.x; h.y = p.y; q.safe = [p.x, p.y]; }
    strike(E, g, h, q.src, o, H.mul, { back: null });
    const [ax, ay] = unit(E, h.x, h.y, o.x, o.y);
    E.fx(g, h.map, { kind: "sk_ks_cut", x: o.x, y: o.y, ax, ay, r: H.last ? 170 : 110, big: H.last || 0, pi: h.pi, t: H.last ? 0.7 : 0.35, life: H.last ? 0.7 : 0.35, snd: "slash" });
    if (H.last) {
      burstMarks(E, g, h, q.src, o, { onlyFull: true });
      const b = landBehind(E, g, h, o);                              // 끝 — 뒤에 내릴 수 있으면 뒤로
      if (b) { h.x = b.x; h.y = b.y; }
      faceAim(h, ...unit(E, h.x, h.y, o.x, o.y).slice(0, 2));
    }
    q.i += 1;
  }
  if (q.t >= q.end) { s.busy = 0; s.shade = 0; return false; }
  return true;
}

/* ── Z 청화결계 — 지정 자리 · 6초 · 1초마다 60% · 일반 몹 −25% · 나는 안에서 +15% · 내 요인 시간 멈춤 ── */
function domainUse(E, g, h) {
  const s = st(h);
  if (s.dom) return void no(E, g, h, "결계가 이미 있습니다", WARN);
  if (blocked(E, g, h, "domain")) return;
  const [x, y] = pointAt(E, g, h, DM.reach);
  commit(E, g, h, "domain");
  const r = s.aw > 0 ? DM.awake.r : DM.r;
  s.dom = { x, y, r, t: 0, next: DM.set + DM.tick, src: makeSrc(E, h, "domain"), map: h.map };
  h.swing = DM.set;
  E.fx(g, h.map, { kind: "sk_ks_domain", x, y, r, set: DM.set, pi: h.pi, t: DM.set + DM.life, life: DM.set + DM.life, snd: "lvCall" });
}
const inDomain = (E, h, o) => { const D = h.ks && h.ks.dom; return !!(D && D.t >= DM.set && o.map === D.map && sq(E, D.x, D.y, o) <= D.r); };
function tickDomain(E, g, h, dt) {
  const s = st(h), D = s.dom;
  if (!D) return;
  D.t += dt;
  if (D.map !== h.map || D.t >= DM.set + DM.life) { s.dom = null; return; }
  if (D.t < DM.set) return;
  for (const o of foes(E, g, h, D.x, D.y, D.r, D.map)) if (movable(E, o) && !isHero(o)) E.cc(g, h, o, { ps: [0.2, DM.slow] });   // 안에 있을 때만 둔화
  while (D.t >= D.next && D.next <= DM.set + DM.life + 1e-6) {
    for (const o of foes(E, g, h, D.x, D.y, D.r, D.map)) strike(E, g, h, D.src, o, DM.mul);
    E.fx(g, D.map, { kind: "sk_ks_flare", x: D.x, y: D.y, r: D.r, pi: h.pi, t: 0.6, life: 0.6 });
    D.next += DM.tick;
  }
}

/* ── SHIFT 호령보 — 280 돌진 · 0.35초 회피 · 경로의 적에게 150%(적마다 한 번) ── */
function dashUse(E, g, h) {
  if (blocked(E, g, h, "dash")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, DS.len);
  let len = Math.min(DS.len, wallCut(E, h, ax, ay, DS.len));
  // 도착 자리가 막혀 있으면 앞으로 당긴다
  while (len > 20 && !E.open(Math.round(h.x + ax * len), Math.round(h.y + ay * len * E.squash), h.map)) len -= 20;
  if (len <= 20) return no(E, g, h, "이동할 수 없습니다");
  commit(E, g, h, "dash");
  E.stop(h);
  s.dodge = DS.dodge; s.dodged = 0;
  const q = { k: "dash", t: 0, x: h.x, y: h.y, ax, ay, len, src: makeSrc(E, h, "dash"), hit: new Set() };
  s.acts.push(q);
  E.fx(g, h.map, { kind: "sk_ks_out", x: h.x, y: h.y, pi: h.pi, t: 0.5, life: 0.5, snd: "dash" });
  E.fx(g, h.map, { kind: "sk_ks_dash", x: h.x, y: h.y, x1: Math.round(h.x + ax * len), y1: Math.round(h.y + ay * len * E.squash), pi: h.pi, t: DS.move + 0.35, life: DS.move + 0.35 });
}
function tickDash(E, g, h, q) {
  const u = Math.min(1, q.t / DS.move), d = q.len * u;
  h.x = q.x + q.ax * d; h.y = q.y + q.ay * d * E.squash; E.keep(h, h.map);
  for (const o of E.near(g, h, h.x, h.y, DS.w + 80)) {
    if (q.hit.has(o) || !E.alive(g, h, o, q.src.map)) continue;
    const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, along = dx * q.ax + dy * q.ay, side = Math.abs(dx * q.ay - dy * q.ax);
    if (along < -10 || along > d + (o.rad || 16) * 0.5 || side > DS.w / 2 + (o.rad || 16) * 0.5) continue;
    q.hit.add(o);
    strike(E, g, h, q.src, o, DS.mul);
  }
  if (u >= 1 && !q.end) { q.end = 1; E.fx(g, h.map, { kind: "sk_ks_in", x: h.x, y: h.y, pi: h.pi, t: 0.45, life: 0.45 }); }
  return u < 1;
}
// 회피 — 0.35초 안에 실제로 막은 첫 공격만 요력 +15 · 월하순살 연계 2초(rpg.js hurtHero 가 부른다)
export function kitsuneGuard(h) {
  if (!kitsuneOn(h) || !h.ks || !(h.ks.dodge > 0)) return false;
  const s = h.ks;
  if (!s.dodged) { s.dodged = 1; gain(h, FX.gain.dodge); s.chain = AM.chain; s.dodgeFx = 1; s.trainDodge = 1; }   // 천호 연마는 엔진이 있는 tick 에서 준다
  return true;
}

/* ── H 반월쌍참 — 교차 중심 고정 · 두 참격(현신 넷) · 둘 다 맞은 대상 150% ── */
function inRect(E, cx, cy, ax, ay, len, w, o) {
  const dx = o.x - cx, dy = (o.y - cy) / E.squash, along = dx * ax + dy * ay, side = Math.abs(dx * ay - dy * ax);
  return Math.abs(along) <= len / 2 + (o.rad || 16) * 0.5 && side <= w / 2 + (o.rad || 16) * 0.5;
}
function crossUse(E, g, h) {
  if (blocked(E, g, h, "cross")) return;
  const s = st(h), [x, y, ux, uy] = pointAt(E, g, h, XC.reach), base = Math.atan2(uy, ux);
  commit(E, g, h, "cross");
  const aw = s.aw > 0, R = (d) => [Math.cos(base + d * Math.PI / 180), Math.sin(base + d * Math.PI / 180)];
  const cuts = [{ d: XC.ang, at: XC.hits[0].at, mul: XC.hits[0].mul, main: 1 }, { d: -XC.ang, at: XC.hits[1].at, mul: XC.hits[1].mul, main: 1 }];
  if (aw) cuts.push({ d: XC.awake.ang, at: XC.hits[0].at + 0.05, mul: XC.awake.mul }, { d: -XC.awake.ang, at: XC.hits[1].at + 0.05, mul: XC.awake.mul });
  cuts.forEach((c) => { [c.ax, c.ay] = R(c.d); });
  s.acts.push({ k: "cross", t: 0, x, y, cuts, i: 0, both: new Map(), src: makeSrc(E, h, "cross") });
  h.swing = 0.4;
  E.fx(g, h.map, { kind: "sk_ks_cross", x, y, len: XC.len, w: XC.w, cuts: cuts.map((c) => [c.ax, c.ay, c.at]), pi: h.pi, t: XC.end + 0.4, life: XC.end + 0.4, snd: "lvCall" });
}
function tickCross(E, g, h, q) {
  for (const c of q.cuts) {
    if (c.done || q.t < c.at) continue;
    c.done = 1;
    for (const o of foes(E, g, h, q.x, q.y, XC.len, q.src.map)) {
      if (!inRect(E, q.x, q.y, c.ax, c.ay, XC.len, XC.w, o)) continue;
      strike(E, g, h, q.src, o, c.mul);
      addMark(h, o, 1);
      if (c.main) q.both.set(o, (q.both.get(o) || 0) + 1);
    }
    E.fx(g, q.src.map, { kind: "sound", t: 0.16, life: 0.16, snd: "slash" });
  }
  if (!q.fin && q.t >= XC.both.at + (q.cuts.length > 2 ? 0.05 : 0)) {
    q.fin = 1;
    for (const [o, n] of q.both) if (n >= 2 && E.alive(g, h, o, q.src.map)) strike(E, g, h, q.src, o, XC.both.mul);   // 추가 피해는 표식 없음
    E.fx(g, q.src.map, { kind: "sk_ks_pop", x: q.x, y: q.y, big: 1, pi: h.pi, t: 0.6, life: 0.6, snd: "lvCallBurst" });
  }
  return q.t < XC.end;
}

/* ── J 구영연살 — 요력 지불 직전 꼬리 수만큼(현신 9) 꼬리 창날 ── */
function nineUse(E, g, h) {
  if (blocked(E, g, h, "nine")) return;
  const s = st(h), n = s.aw > 0 ? 9 : ksTier(s.fox).tails;            // 꼬리 수 스냅샷 — 지불 전에
  if (!foes(E, g, h, h.x, h.y, NN.r, h.map).length) return no(E, g, h, "대상이 없습니다");
  commit(E, g, h, "nine");
  s.acts.push({ k: "nine", t: 0, i: 0, n, aw: s.aw > 0, last: null, src: makeSrc(E, h, "nine") });
  h.swing = NN.first;
  E.fx(g, h.map, { kind: "sk_ks_spark", x: h.x, y: h.y, pi: h.pi, t: NN.first, life: NN.first, snd: "lvCall" });
}
function tickNine(E, g, h, q) {
  while (q.i < q.n && q.t >= NN.first + q.i * NN.gap) {
    const o = foes(E, g, h, h.x, h.y, NN.r, q.src.map).sort(byMarks(E, h, h.x, h.y))[0];
    if (o) {
      strike(E, g, h, q.src, o, NN.mul);
      q.last = { x: o.x, y: o.y };
      E.fx(g, h.map, { kind: "sk_ks_tail", x: h.x, y: h.y, ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), tx: o.x, ty: o.y, i: q.i, n: q.n, pi: h.pi, t: 0.35, life: 0.35, snd: q.i === q.n - 1 ? "lvCallBurst" : "slash" });
    }
    q.i += 1;
  }
  if (q.i >= q.n && q.aw && !q.boom) {                               // 현신 — 9타 뒤 200% 폭발(반경 120)
    if (q.t < NN.first + q.n * NN.gap) return true;
    q.boom = 1;
    if (q.last) {
      for (const o of foes(E, g, h, q.last.x, q.last.y, NN.awake.r, q.src.map)) strike(E, g, h, q.src, o, NN.awake.mul);
      E.fx(g, h.map, { kind: "sk_ks_burst", x: q.last.x, y: q.last.y, r: NN.awake.r, full: 1, pi: h.pi, t: 1.1, life: 1.1, snd: "lvCallBurst" });
    }
  }
  return q.i < q.n || (q.aw && !q.boom);
}

/* ── F 구미현신 · 다시 누르면 천호멸살 ── */
function awakenUse(E, g, h) {
  const s = st(h);
  if (s.aw > 0) return finishUse(E, g, h);
  if (s.awCast > 0 || s.fin) return;                                 // 발동 중 · 마무리 중 — 다시 현신하지 않는다
  if (blocked(E, g, h, "awaken")) return;
  commit(E, g, h, "awaken");
  s.awCast = AW.cast;
  s.awDur = AW.dur + TF.awake * trL(h, 2);                           // 천호 연마 — 지속 시간은 발동 때 스냅샷
  s.awSrc = makeSrc(E, h, "awaken", "ult");
  s.fox = FX.max;
  E.stop(h);
  E.fx(g, h.map, { kind: "sk_ks_awaken", x: h.x, y: h.y, pi: h.pi, t: AW.cast + 0.6, life: AW.cast + 0.6, snd: "lvDepth" });
}
function finishUse(E, g, h) {
  const s = st(h);
  if (s.fin || s.busy > 0) return;
  if (s.aw < FN.need) return void no(E, g, h, "현신 시간이 모자랍니다", WARN);
  if (h.down > 0 || E.locked(h)) return;
  const o = pickTarget(E, g, h, FN.reach);
  if (!o) return void no(E, g, h, "대상이 없습니다");
  const src = { ...makeSrc(E, h, "finish", "ult"), atk: 1 + AW.atk };   // 현신 공격 보너스는 처음 시전 기준
  s.aw = 0;                                                          // 남은 현신 시간을 바로 쓴다
  s.fin = { t: 0, i: 0, o, x: o.x, y: o.y, src };
  E.stop(h);
  call(E, g, h, FN.name);
  E.fx(g, h.map, { kind: "sk_ks_finish", x: o.x, y: o.y, hx: h.x, hy: h.y, ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), r: FN.boom.r, pi: h.pi, t: FN.end + 0.5, life: FN.end + 0.5, snd: "lvDepth" });
}
function tickFinish(E, g, h, dt) {
  const s = st(h), F = s.fin;
  if (!F) return;
  F.t += dt;
  if (F.o && E.alive(g, h, F.o, F.src.map)) { F.x = F.o.x; F.y = F.o.y; } else F.o = null;   // 먼저 쓰러지면 마지막 자리에서 터진다
  while (F.i < FN.n && F.t >= FN.first + F.i * FN.gap) {
    if (F.o) { strike(E, g, h, F.src, F.o, FN.mul); E.fx(g, h.map, { kind: "sk_ks_cut", x: F.x, y: F.y, ax: Math.cos(F.i * 0.7), ay: Math.sin(F.i * 0.7), r: 120, pi: h.pi, t: 0.3, life: 0.3, snd: "slash" }); }
    F.i += 1;
  }
  if (!F.boom && F.t >= FN.boom.at) {
    F.boom = 1;
    for (const o of foes(E, g, h, F.x, F.y, FN.boom.r, F.src.map)) strike(E, g, h, F.src, o, FN.boom.mul);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.5);
  }
  if (F.t >= FN.end) { s.fin = null; s.fox = 0; s.low = FX.after.dur; endAwaken(s); }
}
function endAwaken(s) {
  s.aw = 0;
  if (s.dch >= 1) s.cd.dash = 0; else if (s.dchT.length) s.cd.dash = Math.min(...s.dchT);   // 충전은 1개로 정리
  s.dch = 0; s.dchT = [];
}

export function kitsuneInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !kitsuneOn(h)) return false;
  if (req.op !== "use" || !Object.hasOwn(KS_SKILLS, req.s)) return false;
  ({ crescent: crescentUse, ambush: ambushUse, wisps: wispsUse, detonate: detonateUse, shadow: shadowUse, domain: domainUse,
    dash: dashUse, cross: crossUse, nine: nineUse, awaken: awakenUse })[req.s](E, g, h);
  return false;
}

/* ── 시간 ── */
const TICK = { claw: tickClaw, crescent: tickCrescent, ambush: tickAmbush, detonate: tickDetonate, shadow: tickShadow, dash: tickDash, cross: tickCross, nine: tickNine };
export function tickKitsune(E, g, h, dt) {
  if (!kitsuneOn(h)) { if (h.ks) dropState(h); return; }
  const s = st(h);
  s.sq = E.squash;
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) { for (const k in s.cd) s.cd[k] = 0; if (s.aw > 0) { s.dch = DS.awake.charges; s.dchT = []; } }
  s.calm += dt; s.clk += dt;
  s.dodge = Math.max(0, s.dodge - dt);
  s.chain = Math.max(0, s.chain - dt);
  s.busy = Math.max(0, s.busy - dt);
  s.low = Math.max(0, s.low - dt);
  if (s.trainDodge) { s.trainDodge = 0; trainXp(E, g, h, 2); }
  if (s.dodgeFx) { s.dodgeFx = 0; E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 96, text: "회피", color: BLUE, who: h.pi, t: 0.6, life: 0.6 }); }
  // 현신 — 발동(1.3초) → 지속. 호령보 충전은 하나씩 따로 돈다
  if (s.awCast > 0) {
    s.awCast -= dt;
    if (s.awCast <= 0) { s.awCast = 0; s.aw = s.awDur; s.dch = DS.awake.charges; s.dchT = []; E.fx(g, h.map, { kind: "sk_ks_wave", x: h.x, y: h.y, pi: h.pi, t: 0.8, life: 0.8, snd: "lvCallBurst" }); }
  } else if (s.aw > 0) {
    s.fox = FX.max;
    s.dchT = s.dchT.map((t) => t - dt).filter((t) => (t > 0 ? true : (s.dch = Math.min(DS.awake.charges, s.dch + 1), false)));
    s.aw -= dt;
    if (s.aw <= 0) { s.fox = 0; s.low = FX.after.dur; endAwaken(s); E.fx(g, h.map, { kind: "sk_ks_fade", x: h.x, y: h.y, pi: h.pi, t: 0.9, life: 0.9 }); }
  }
  tickFinish(E, g, h, dt);
  // 요인 — 8초(내 결계 안이면 멈춤) · 완전 폭발 간격. 쓰러짐 · 맵 이탈이면 정리
  for (const o of s.marked) {
    const m = o.ksm && o.ksm[h.pi];
    if (!m || o.dead || o.map !== h.map || !E.alive(g, h, o, h.map)) { if (o.ksm) delete o.ksm[h.pi]; s.marked.delete(o); continue; }
    m.cd = Math.max(0, m.cd - dt);
    if (m.n > 0 && !inDomain(E, h, o)) { m.t -= dt; if (m.t <= 0) m.n = 0; }
    if (!m.n && m.cd <= 0) { delete o.ksm[h.pi]; s.marked.delete(o); }
  }
  tickWisps(E, g, h, dt);
  tickDomain(E, g, h, dt);
  s.acts = s.acts.filter((q) => { if (q.src && q.src.map !== h.map) return false; q.t += dt; return TICK[q.k](E, g, h, q); });
  if (!s.acts.some((q) => q.k === "shadow")) s.shade = 0;
}
// 정리 — 직업을 끄거나 맵을 옮기면 표식 · 불꽃 · 결계를 걷는다
function dropState(h) {
  const s = h.ks;
  if (s && s.marked) for (const o of s.marked) if (o.ksm) delete o.ksm[h.pi];
  h.ks = null;
}
export function kitsuneDown(E, g, h) {
  const s = h.ks;
  if (!s) return;
  s.acts = []; s.combo = 0; s.dodge = 0; s.busy = 0; s.shade = 0; s.wisps = null; s.dom = null; s.fin = null; s.awCast = 0;
  if (s.aw > 0) { s.fox = 0; endAwaken(s); }
}
// 처치 — 직업 경험치 · 요력 +5(허수아비 제외)
export function kitsuneKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) if (kitsuneOn(h)) { jobXp(E, g, h, n); gain(h, FX.gain.kill); }
}
// 훈련장 「스택 가득」 — 요력 가득
export function kitsuneFill(h) { if (!kitsuneOn(h)) return; const s = st(h); if (s.aw <= 0 && !s.fin) s.fox = FX.max; }
// 이동 속도 — 현신 +25%(단계 보너스 대신) · 요력 단계 · 내 결계 안 +15%
export function kitsuneSpd(h) {
  if (!h || !h.ks || !kitsuneOn(h)) return 1;
  const s = h.ks, D = s.dom;
  const inDom = D && D.t >= DM.set && D.map === h.map && Math.hypot(h.x - D.x, (h.y - D.y) / (s.sq || 1)) <= D.r;   // s.sq — tick 이 적어 둔 땅 비율(엔진 squash)
  return (1 + (awake(s) ? AW.spd : ksTier(s.fox).spd)) * (inDom ? 1 + DM.self : 1) * (s.busy > 0 || s.awCast > 0 || s.fin ? 0 : 1);
}
// 받는 피해 배율 — 무영살 · 현신 발동 중 −50%
export const kitsuneTake = (h) => (h && h.ks && kitsuneOn(h) && (h.ks.shade > 0 || h.ks.awCast > 0) ? 0.5 : 1);

/* ── 화면 값 ── */
export function kitsuneView(h) {
  if (!h || !kitsuneOn(h)) return null;
  const s = h.ks, J = cleanKsJob(jobOf(h)), fox = s ? s.fox : FX.start, aw = !!(s && (s.aw > 0 || s.fin)), tier = ksTier(fox);
  return { lv: J.lv, xp: J.xp, tr: J.tr, fox, tails: aw || (s && s.awCast > 0) ? 9 : tier.tails, tier, aw: s ? s.aw : 0, awMax: s ? s.awDur : 0, awCast: s ? s.awCast : 0,
    fin: !!(s && s.fin), combo: s && s.calm < CL.reset ? s.combo : 0, cd: s ? { ...s.cd } : { ...NO_CD }, dodge: !!(s && s.dodge > 0), chain: s ? s.chain : 0,
    dch: s ? s.dch : 0, shade: !!(s && s.shade > 0), low: s ? s.low : 0,
    wisps: s && s.wisps && s.wisps.t >= WP.pre ? s.wisps.left : 0, wispT: s && s.wisps ? s.wisps.t : 0,
    cost: Object.fromEntries(Object.keys(KS_SKILLS).map((k) => [k, s ? costOf(h, k) : ksCost(KS_SKILLS[k].cost, J.lv, k)])),
    cdMax: Object.fromEntries(Object.keys(KS_SKILLS).map((k) => [k, KS_SKILLS[k].cd])) };
}
