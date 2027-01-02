/* ── 히든 직업 Kitsune 009(키츠네) 판정 — 청염조 3타 · 스킬 10종(12월 7일 명세서 v2.0 — 격자 연습장에만) ─────────────
   수치는 kitsuneData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx) · kitsuneView · 대상의 o.ksm(요인)만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다. 한 시전의 모든 타격(다단 · 지연 · 장판 · 폭발)은 그 시전 객체를 함께 쓴다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "kitsune", jobs: { kitsune: { lv, xp, tr } }, version: 1 }.
   싸우는 동안의 상태 h.ks — 요력 · 대기 · 연타 · 진행 중인 기술 · 반격 자세 · 귀환 표식 · 현신. 저장하지 않는다(연습장 전용이라 스냅샷도 아직 없다).
   요인은 대상 몸에 o.ksm = { [시전자 자리]: { n 중첩, t 남은 시간, cd 완전 폭발 간격 } } — 시전자별로 따로 센다.
   E(엔진, rpg.js leviathanEngine) — 레비아탄과 같은 엔진(keep · open · stop · pull · cc · blocks …) */
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";   // 스킬 범위 능력치
import { faceAim } from './faceDir.js';
import { KITSUNE as KS, KITSUNE_ID, KITSUNE_NAME, KS_FOX as FX, ksTier, ksCost, KS_MARK as MK, KS_BACK as BK, KS_CLAW as CL,
  KS_CRESCENT as CR, KS_THREAD as TH, KS_DROP as DR, KS_SPIN as SP, KS_COUNTER as CT, KS_MOON as MN, KS_AWAKEN as AW, KS_JAW as JW,
  KS_GATE as GT, KS_ULT as UL, KS_SKILLS, KS_JOB as JB, KS_TRAIN_NAMES, KS_TRAIN_OF, KS_TRAIN_FX as TF, ksLock } from "./kitsuneData.js";
import { acWide, acFar, acFarOf, acSwing } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const TEXT = "#DDF2FF", DIM = "#c9d6d0", WARN = "#f0dcb4", BLUE = "#9fdcff";

// 이 직업인가 — 가방 값으로만 본다. KITSUNE.live 가 false 면 격자 연습장 맵에서만 켜진다
export const kitsuneOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === KITSUNE_ID && h.bag.hj.jobs && h.bag.hj.jobs[KITSUNE_ID] && (KS.live || h.kst || h.map === "sandbox" || (h.bag.hj.trial && h.map === "kq_arena")));   // kq_arena — 획득 루트 제단 시험(빌린 기술)
// 12월 12일 — 테스트 서버(h.kst, rpg.js 영웅 틱이 g.test 로 세운다)에서도 켜진다. 손님 화면은 스냅샷 값(h.ksv, 영웅 줄 74)으로 본다
export const kitsuneLook = (h) => !!(h && (h.ksv || kitsuneOn(h)));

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
  return h.ks || (h.ks = { fox: FX.start, combo: 0, calm: CL.reset, cd: { ...NO_CD }, acts: [], ctr: null, moon: null,
    aw: 0, awCast: 0, awDur: 0, awEnd: 0, low: 0, busy: 0, lock: 0, air: 0, sw: null, clk: 0, xm: [0, 0], marked: new Set(), seq: 0 });
}

/* ── 직업 경험치 · 연마 ── */
function jobXp(E, g, h, n) {
  const J = jobOf(h), s = st(h);
  if (J.lv >= JB.maxLv || !(n > 0)) return;
  if ((g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
  n = Math.min(n, JB.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n * growMul(h);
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
  q[1] += JB.train.cast * growMul(h);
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
  if (s.aw > 0 || s.awCast > 0 || !(n > 0)) return;
  n *= (1 + TF.fox * trL(h, 2)) * (s.low > 0 ? FX.after.mul : 1);
  s.fox = Math.min(FX.max, s.fox + n);
}
const awake = (s) => s.aw > 0;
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
  for (const b of E.blocks(h.map, h)) {
    const dx = b.x - x0, dy = (b.y - y0) / E.squash, along = dx * ax + dy * ay;
    if (along <= 0 || along > cut) continue;
    const side = Math.abs(dx * ay - dy * ax), r = b.r + 4;
    if (side > r) continue;
    cut = Math.min(cut, Math.max(0, along - Math.sqrt(r * r - side * side)));
  }
  return cut;
}
const foes = (E, g, h, x, y, R, map) => E.near(g, h, x, y, R + 60).filter((o) => E.alive(g, h, o, map) && sq(E, x, y, o) - (o.rad || 16) * 0.5 <= R);
// 스킬이 치는 원 — 스킬 범위 능력치(룬)만큼 넓다. 겨누기와 평타는 foes 를 그대로 쓴다
const hitCircle = (E, g, h, x, y, R, map) => foes(E, g, h, x, y, wide(E, h, R), map);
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
  reach = acFar(h, reach);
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
/* ── 배후(2.3) — 대상이 바라보는 쪽(몹 ax · 사람 dir)의 뒤 ±60°. 이동 못 하는 몹 · 방향 없는 대상은 일반 피해 ── */
function behind(E, h, o, face, ax0 = h.x, ay0 = h.y) {
  if (o.type === "dummy" ? !BK.dummy : E.boss(o) && o.stay) return false;
  const f = face ?? (isHero(o) ? o.dir : o.ax);
  if (!f) return false;
  const [vx] = unit(E, o.x, o.y, ax0, ay0);
  return vx * Math.sign(f) <= -BK.cos;
}

/* 한 대 — src = { cast, base, basic, map, k, atk(시전 때 공격 보너스), aw(현신으로 시전), tx(연마 줬나), seen(요인 준 대상) }.
   opt.back: 배후 판정 근접 참격 · opt.mark: 이 시전에서 처음 맞힌 대상에 요인 · opt.fin: 마지막 판정 — 5중첩이면 요인 폭발 */
function strike(E, g, h, src, o, mul, opt = {}) {
  const k = KS_TRAIN_OF[src.k];
  let m = mul * src.atk;
  if (k === 0) m *= 1 + TF.fire * trL(h, 0);               // 요화
  if (k === 1) m *= 1 + TF.kill * trL(h, 1);               // 살기
  if (src.k === "jaw" || src.k === "ult") m *= 1 + TF.sky * trL(h, 2);   // 천호 — 천호아 · 청월종언
  let tag = "";
  if (opt.back !== undefined && behind(E, h, o, opt.back)) {
    m *= 1 + BK.bonus + TF.back * trL(h, 1);
    E.fx(g, src.map, { kind: "sk_ks_back", x: o.x, y: o.y, pi: h.pi, t: 0.45, life: 0.45 });
    tag = "back";
  }
  hit(E, g, h, src, o, src.base * m, tag);
  if (opt.mark && !(src.seen ||= new Set()).has(o)) { src.seen.add(o); addMark(h, o, opt.mark); }
  if (opt.fin) burstMarks(E, g, h, src, o);
}
// h.ksTag — 맞히는 동안 어떤 기술 · 배후 · 요인 폭발 · 현신인지(획득 루트 제단 시험 kqQuest.js kqMobHit 이 읽는다)
const hit = (E, g, h, src, o, dmg, tag = "") => {
  const prev = h.cast; h.cast = src.cast; h.ksTag = { k: src.k, tag, aw: src.aw };
  try { (src.basic ? E.basic : E.strike)(g, h, o, dmg); } finally { h.cast = prev; h.ksTag = null; }
  if (!src.tx && o.type !== "dummy" && kitsuneOn(h)) { src.tx = 1; trainXp(E, g, h, KS_TRAIN_OF[src.k]); }   // 허수아비는 연마를 주지 않는다
};
const makeSrc = (E, h, k, sid) => ({ cast: E.cast(h, sid || "ks"), base: E.base(h), map: h.map, k, atk: atkMul(st(h)), aw: st(h).aw > 0 });

/* ── 요인 ── */
function addMark(h, o, n) {
  if (!n || o.dead) return;
  const s = st(h), M = (o.ksm ||= {}), m = (M[h.pi] ||= { n: 0, t: 0, cd: 0 });
  m.n = Math.min(MK.max, m.n + n); m.t = MK.life;
  s.marked.add(o);
}
/* 요인 폭발 — 5중첩일 때 마지막 유효 적중에서 중첩당 80%(=400%, 요화 폭발 +1%/레벨). 같은 대상 6초 간격 · 요력 +10 · 주변 160 에 추가분의 50%.
   간격 대기 중이면 터뜨리지 않고 그대로 둔다 */
function burstMarks(E, g, h, src, o) {
  const m = o.ksm && o.ksm[h.pi];
  if (!m || m.n < MK.max || m.cd > 0 || !E.alive(g, h, o, src.map)) return 0;
  const extra = m.n * MK.per * src.atk * (1 + TF.burst * trL(h, 0));
  m.n = 0; m.cd = MK.gap;
  hit(E, g, h, src, o, src.base * extra, "burst");
  E.fx(g, src.map, { kind: "sk_ks_burst", x: o.x, y: o.y, r: wide(E, h, MK.splashR), full: 1, pi: h.pi, t: 1.1, life: 1.1, snd: "lvCallBurst" });
  gain(h, FX.gain.burst);
  for (const q of hitCircle(E, g, h, o.x, o.y, MK.splashR, src.map)) if (q !== o) hit(E, g, h, src, q, src.base * extra * MK.splash);
  return extra;
}

/* ── 시전 막기 · 비용 ── */
const costOf = (h, sk) => { const s = st(h), D = KS_SKILLS[sk]; return awake(s) && sk !== "awaken" ? 0 : ksCost(D.cost, jobOf(h).lv, sk); };
function blocked(E, g, h, sk) {
  const s = st(h), D = KS_SKILLS[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  if (s.busy > 0 || s.lock > 0 || s.awCast > 0 || s.ctr) return true;   // 강습 · 회전 · 반격 자세 · 현신 발동 · 청월종언 동안 다른 기술 없음
  const lock = ksLock(jobOf(h).lv, sk);
  if (lock) { no(E, g, h, lock); return true; }
  if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  const c = costOf(h, sk);
  if (s.fox < c) { no(E, g, h, `요력 부족 ${Math.floor(s.fox)}/${c}`, WARN); return true; }
  return false;
}
// 성공한 시전 — 비용 · 대기를 한 번 확정한다(현신 중 새 대기 ×0.7, 현신 자신은 줄지 않는다)
function commit(E, g, h, sk, free = false) {
  const s = st(h), D = KS_SKILLS[sk];
  if (!free) s.fox = Math.max(0, s.fox - costOf(h, sk));
  s.cd[sk] = D.cd * (s.aw > 0 && sk !== "awaken" ? AW.cdMul : 1);
  s.seq += 1;
  call(E, g, h, D.name);
}

/* ── SPACE 청염조 — 3타(현신 5타) ── */
const clawHits = (s) => (s.aw > 0 ? CL.awake : CL.hits);
export function kitsuneBasic(E, g, h, force) {
  if (!kitsuneOn(h) || h.down > 0 || E.locked(h)) return 0;
  const s = st(h);
  if (s.busy > 0 || s.lock > 0 || s.awCast > 0 || s.ctr) return 0;
  if (!force && !foes(E, g, h, h.x, h.y, acSwing(h, CL.range), h.map).length) return 0;
  const [ax, ay] = aimDir(E, g, h, acSwing(h, CL.range));
  const H = clawHits(s), i = s.calm >= CL.reset ? 0 : s.combo % H.length, C = H[i], last = i === H.length - 1;
  s.combo = (i + 1) % H.length; s.calm = 0;
  const src = { ...makeSrc(E, h, "claw", "basic"), basic: true };
  s.acts.push({ k: "claw", t: 0, i, C, last, x: h.x, y: h.y, ax, ay, src, aw: s.aw > 0 });
  h.swing = C.at;
  s.sw = { t: 0, side: last ? 2 : i % 2, dur: C.dur };            // 팔 휘두르기(그림) — 0 왼손 · 1 오른손 · 2 양손
  E.fx(g, h.map, { kind: "sk_ks_claw", x: h.x, y: h.y, ax, ay, r: acSwing(h, C.r), i: last ? 2 : i % 2, aw: +(s.aw > 0), pi: h.pi, t: C.dur + 0.3, life: C.dur + 0.3, snd: "slash" });
  return C.dur;
}
function inArc(E, q, o, r, arc) {
  const [vx, vy, d] = unit(E, q.x, q.y, o.x, o.y);
  if (d - (o.rad || 16) * 0.5 > r) return false;
  return d < 20 || vx * q.ax + vy * q.ay >= Math.cos((arc / 2) * Math.PI / 180);
}
function tickClaw(E, g, h, q) {
  const C = q.C;
  if (q.t >= C.at && !q.done) {
    q.done = 1;
    const list = E.near(g, h, q.x, q.y, acSwing(h, C.r) + 60).filter((o) => E.alive(g, h, o, q.src.map) && inArc(E, q, o, acSwing(h, C.r), C.arc));
    for (const o of list) {
      strike(E, g, h, q.src, o, C.mul, { back: null });
      addMark(h, o, C.mark);                                       // 평타는 타격마다 요인(1/1/2)
      if (q.last && movable(E, o) && !isHero(o)) { const [vx, vy] = unit(E, q.x, q.y, o.x, o.y); E.cc(g, h, o, { kb: [vx, vy, wallCut(E, h, vx, vy, CL.kb, o.x, o.y)] }); }
    }
    if (list.length && C.fox) gain(h, C.fox);
  }
  return q.t < C.at + 0.1;
}

/* ── 1 귀화참 — 한 번 휘둘러 세 갈래(현신 다섯 갈래) 초승달. 갈래마다 같은 적 한 번 ── */
function crescentUse(E, g, h) {
  if (blocked(E, g, h, "crescent")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, acFar(h, CR.len)), D = acFarOf(h, s.aw > 0 ? { ...CR, ...CR.aw } : CR);
  commit(E, g, h, "crescent");
  const src = makeSrc(E, h, "crescent"), base = Math.atan2(ay, ax), blades = [];
  for (const deg of D.n) {
    const a = base + deg * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
    const len = wallCut(E, h, dx, dy, D.len);                       // 벽에 닿으면 그 갈래만 사라진다
    blades.push([dx, dy, len]);
    s.acts.push({ k: "crescent", t: 0, x: h.x, y: h.y, ax: dx, ay: dy, len, d: 0, D, src, hit: new Set() });
  }
  h.swing = CR.pre;
  s.sw = { t: 0, side: 2, dur: CR.pre + 0.15 };
  E.fx(g, h.map, { kind: "sk_ks_crescent", x: h.x, y: h.y, blades, w: D.w, pre: CR.pre, speed: D.speed, aw: +(s.aw > 0), pi: h.pi,
    t: CR.pre + D.len / D.speed + CR.fade + 0.1, life: CR.pre + D.len / D.speed + CR.fade + 0.1, snd: "slash" });
}
function tickCrescent(E, g, h, q) {
  if (q.t < CR.pre) return true;
  const D = q.D, d0 = q.d, d1 = Math.min(q.len, (q.t - CR.pre) * D.speed);
  q.d = d1;
  for (const o of E.near(g, h, q.x + q.ax * d1, q.y + q.ay * d1 * E.squash, D.w + 120)) {
    if (q.hit.has(o) || !E.alive(g, h, o, q.src.map)) continue;
    const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, along = dx * q.ax + dy * q.ay, side = Math.abs(dx * q.ay - dy * q.ax);
    if (along < d0 - (o.rad || 16) || along > d1 + (o.rad || 16) * 0.5 || side > wide(E, h, D.w) / 2 + (o.rad || 16) * 0.5) continue;
    q.hit.add(o);
    strike(E, g, h, q.src, o, D.mul, { mark: CR.mark, fin: true });
    if (!q.src.fx) { q.src.fx = 1; gain(h, FX.gain.crescent); }    // 시전당 한 번
  }
  return d1 < q.len;
}

/* ── 2 청사절명 — 지정점 둘레 실 12(현신 16)가 오그라들다 0.90초에 끊긴다(현신은 1.12초 반대로 한 번 더) ── */
function threadUse(E, g, h) {
  if (blocked(E, g, h, "thread")) return;
  const s = st(h), D = s.aw > 0 ? { ...TH, ...TH.aw } : TH, [x, y] = pointAt(E, g, h, TH.reach);
  commit(E, g, h, "thread");
  s.acts.push({ k: "thread", t: 0, x, y, D, i: 0, src: makeSrc(E, h, "thread") });
  h.swing = 0.3; s.busy = 0.5;                                     // 손을 펴고 움켜쥐는 동안 멈춘다(정한 값)
  s.sw = { t: 0, side: 2, dur: 0.9 };
  E.fx(g, h.map, { kind: "sk_ks_thread", x, y, r: wide(E, h, D.r), core: D.core, n: D.n, cuts: D.cuts.map((c) => c.at), anchor: TH.anchor, link: TH.link, pi: h.pi, t: D.end, life: D.end, snd: "lvCall" });
}
function tickThread(E, g, h, q) {
  const D = q.D;
  while (q.i < D.cuts.length && q.t >= D.cuts[q.i].at) {
    const C = D.cuts[q.i], last = q.i === D.cuts.length - 1;
    for (const o of hitCircle(E, g, h, q.x, q.y, D.r, q.src.map)) {
      const d = Math.max(0, sq(E, q.x, q.y, o) - D.core), u = Math.min(1, d / (D.r - D.core));
      strike(E, g, h, q.src, o, C.max + (C.min - C.max) * u, { mark: TH.mark, fin: last });   // 중심 70 안 최대 · 둘레로 갈수록 줄어든다
    }
    E.fx(g, q.src.map, { kind: "sound", t: 0.2, life: 0.2, snd: "lvCallBurst" });
    q.i += 1;
  }
  return q.t < D.end;
}

/* ── 3 낙월참 — 뛰어올라 지정점에 내리꽂고 세 갈래(현신 다섯) 불꽃 균열이 앞으로 나아간다 ── */
function dropUse(E, g, h) {
  if (blocked(E, g, h, "drop")) return;
  const s = st(h), [x, y, ux, uy] = pointAt(E, g, h, DR.reach);    // 벽 앞까지만(벽 너머 강습 없음)
  const p = { x, y };
  E.keep(p, h.map);
  if (!E.open(p.x, p.y, h.map, h)) return no(E, g, h, "내려설 곳이 없습니다");
  const D = s.aw > 0 ? { ...DR, ...DR.aw } : DR;
  commit(E, g, h, "drop");
  E.stop(h);
  s.acts.push({ k: "drop", t: 0, from: [h.x, h.y], p, ax: ux, ay: uy, D, cr: new Set(), src: makeSrc(E, h, "drop") });
  s.busy = DR.end;
  E.fx(g, h.map, { kind: "sk_ks_drop", x: p.x, y: p.y, hx: h.x, hy: h.y, ax: ux, ay: uy, r: wide(E, h, D.r), cracks: D.crack.n, clen: D.crack.len, cw: D.crack.w, aw: +(s.aw > 0),
    peak: DR.peak, land: DR.land, from: D.crack.from, to: D.crack.to, pi: h.pi, t: DR.end + 0.3, life: DR.end + 0.3, snd: "dash" });
}
function tickDrop(E, g, h, q) {
  const D = q.D, s = st(h);
  s.air = q.t < DR.crouch || q.t > DR.land ? 0 : Math.sin(Math.PI * (q.t - DR.crouch) / (DR.land - DR.crouch)) * DR.hop;   // 그림만 뜬다
  if (q.t >= DR.peak && q.t < DR.land) {                           // 꼭대기 뒤 지정점으로 내려온다
    const u = (q.t - DR.peak) / (DR.land - DR.peak);
    h.x = Math.round(q.from[0] + (q.p.x - q.from[0]) * u); h.y = Math.round(q.from[1] + (q.p.y - q.from[1]) * u);
  }
  if (!q.landed && q.t >= DR.land) {
    q.landed = 1; h.x = q.p.x; h.y = q.p.y; s.air = 0;
    for (const o of hitCircle(E, g, h, h.x, h.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.mul, { mark: DR.mark });
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.25);
  }
  if (q.landed && q.t >= D.crack.from) {                           // 균열 앞머리가 지나간 대상 — 대상당 한 번
    const C = D.crack, front = C.len * Math.min(1, (q.t - C.from) / (C.to - C.from)), base = Math.atan2(q.ay, q.ax);
    for (const deg of C.n) {
      const a = base + deg * Math.PI / 180, cx = Math.cos(a), cy = Math.sin(a), len = Math.min(front, wallCut(E, h, cx, cy, C.len, q.p.x, q.p.y));
      for (const o of hitCircle(E, g, h, q.p.x, q.p.y, len + 40, q.src.map)) {
        if (q.cr.has(o)) continue;
        const dx = o.x - q.p.x, dy = (o.y - q.p.y) / E.squash, along = dx * cx + dy * cy, side = Math.abs(dx * cy - dy * cx);
        if (along < 0 || along > len + (o.rad || 16) * 0.5 || side > wide(E, h, C.w) / 2 + (o.rad || 16) * 0.5) continue;
        q.cr.add(o);
        strike(E, g, h, q.src, o, C.mul, { mark: DR.mark, fin: true });
      }
    }
  }
  return q.t < DR.end;
}

/* ── 4 회천귀무 — 2초 동안 움직이며 몸 둘레를 연속으로 벤다(판정 중심 = 그 순간 내 자리) ── */
function spinUse(E, g, h) {
  if (blocked(E, g, h, "spin")) return;
  const s = st(h), D = s.aw > 0 ? { ...SP, ...SP.aw } : SP;
  commit(E, g, h, "spin");
  s.acts.push({ k: "spin", t: 0, i: 0, D, src: makeSrc(E, h, "spin") });
  s.lock = SP.dur;                                                 // 이동은 되고 다른 기술은 안 된다
  E.fx(g, h.map, { kind: "sk_ks_spin", x: h.x, y: h.y, r: wide(E, h, D.r), n: D.n, first: D.first, gap: D.gap, fin: D.fin.at, aw: +(s.aw > 0), pi: h.pi, t: SP.dur + 0.1, life: SP.dur + 0.1, snd: "slash" });
}
function tickSpin(E, g, h, q) {
  const D = q.D;
  while (q.i < D.n && q.t >= D.first + q.i * D.gap) {
    for (const o of hitCircle(E, g, h, h.x, h.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.mul, { back: null, mark: SP.mark });
    E.fx(g, q.src.map, { kind: "sound", t: 0.1, life: 0.1, snd: "slash" });
    q.i += 1;
  }
  if (!q.fin && q.t >= D.fin.at) {
    q.fin = 1;
    for (const o of hitCircle(E, g, h, h.x, h.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.fin.mul, { back: null, mark: SP.mark, fin: true });
  }
  return q.t < SP.dur;
}

/* ── R 반명살 — 0.7초(현신 1.2초) 반격 자세. 실제 첫 피해 한 번만 막고 공격자 뒤로 가 벤다. 안 맞으면 앞쪽 반월 참격 ── */
function counterUse(E, g, h) {
  if (blocked(E, g, h, "counter")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, CT.slash.r), aw = s.aw > 0;
  commit(E, g, h, "counter");
  E.stop(h);
  s.ctr = { t: 0, ax, ay, aw, win: aw ? CT.aw.win : CT.win, ok: null, src: makeSrc(E, h, "counter") };
  E.fx(g, h.map, { kind: "sk_ks_eye", x: h.x, y: h.y, ax, ay, win: s.ctr.win, pi: h.pi, t: s.ctr.win + 0.1, life: s.ctr.win + 0.1, snd: "lvCall" });
}
// 피격 — 반격 자세 안이면 그 한 번을 막는다. 공격 주체가 없는 피해(장판 · 환경)는 막지 않는다
export function kitsuneGuard(h, source) {
  const C = h?.ks?.ctr;
  if (!C || C.ok || C.t >= C.win || !kitsuneOn(h)) return false;
  const att = source?.hero || (source && source.type ? source : null) || (source && source.sbHit ? { x: source.x, y: source.y, pt: 1 } : null);
  if (!att || !Number.isFinite(att.x)) return false;
  C.ok = { T: C.t, att, x: att.x, y: att.y };
  return true;
}
function landBehind(E, g, h, o) {
  const f = Math.sign(isHero(o) ? o.dir : o.ax) || (h.x < o.x ? 1 : -1), off = (o.rad || 16) * 0.6 + 40;
  const tries = [[-f * off, 0], [-f * off * 0.7, off * 0.6], [-f * off * 0.7, -off * 0.6], [0, off], [0, -off]];
  for (const [dx, dy] of tries) {
    const p = { x: Math.round(o.x + dx), y: Math.round(o.y + dy * E.squash) };
    E.keep(p, h.map);
    if (!E.open(p.x, p.y, h.map, h)) continue;
    const [ux, uy, d] = unit(E, h.x, h.y, p.x, p.y);
    if (wallCut(E, h, ux, uy, d) < d - 4) continue;                // 벽을 지나지 않는다
    return p;
  }
  return null;
}
function tickCounter(E, g, h, dt) {
  const s = st(h), C = s.ctr;
  if (!C) return;
  C.t += dt;
  if (C.src.map !== h.map) { s.ctr = null; return; }
  const O = C.ok;
  if (!O) {
    if (C.t < C.win) return;
    if (!C.slashed) {                                              // 안 맞음 — 정면 180° 반월 참격
      C.slashed = 1;
      const S = C.aw ? CT.aw.slash : CT.slash, q = { x: h.x, y: h.y, ax: C.ax, ay: C.ay };
      for (const o of hitCircle(E, g, h, h.x, h.y, S.r, C.src.map)) if (inArc(E, q, o, acWide(h, S.r), S.arc)) strike(E, g, h, C.src, o, S.mul, { back: null, mark: CT.mark, fin: true });
      E.fx(g, h.map, { kind: "sk_ks_cslash", x: h.x, y: h.y, ax: C.ax, ay: C.ay, r: wide(E, h, S.r), pi: h.pi, t: 0.45, life: 0.45, snd: "slash" });
    }
    if (C.t >= C.win + (CT.end - CT.win)) s.ctr = null;
    return;
  }
  const u = C.t - O.T, real = O.att.pt ? null : O.att, alive = real && E.alive(g, h, real, C.src.map);
  if (!O.go && u >= 0.04) {                                        // 막은 순간 — 요력 · 연마
    O.go = 1; gain(h, CT.ok.fox); trainXp(E, g, h, 1);
    const tx = alive ? real.x : O.x, ty = alive ? real.y : O.y, [vx, vy, d] = unit(E, h.x, h.y, tx, ty);
    O.vx = vx; O.vy = vy;
    O.p = alive && d <= CT.ok.reach && d <= CT.ok.far + (real.rad || 16) ? landBehind(E, g, h, real) : null;   // 멀거나 갈 곳이 없으면 제자리에서 파동
    E.fx(g, h.map, { kind: "sk_ks_out", x: h.x, y: h.y, pi: h.pi, t: 0.5, life: 0.5, snd: "dash" });
    if (O.p) { const p = O.p; E.fx(g, h.map, { kind: "sk_ks_in", x: p.x, y: p.y, pi: h.pi, t: 0.5, life: 0.5 }); }
  }
  if (O.go && !O.moved && u >= CT.ok.move) { O.moved = 1; if (O.p) { h.x = O.p.x; h.y = O.p.y; faceAim(h, Math.sign(O.vx) || 1, 0); } }
  if (O.moved && !O.cut && u >= CT.ok.at) {
    O.cut = 1;
    const tg = alive ? real : null;
    if (tg) strike(E, g, h, C.src, tg, CT.ok.mul, { back: null, mark: CT.mark, fin: !C.aw });
    E.fx(g, h.map, { kind: "sk_ks_ccut", x: tg ? tg.x : h.x + O.vx * 120, y: tg ? tg.y : h.y + O.vy * 120 * E.squash, hx: h.x, hy: h.y, ax: O.vx, ay: O.vy, wave: +!O.p, pi: h.pi, t: 0.5, life: 0.5, snd: "lvCallBurst" });
    s.sw = { t: 0, side: 2, dur: 0.3 };
  }
  if (C.aw && O.cut && !O.paw && u >= CT.aw.paw.at) {             // 현신 — 거대 앞발 한 번 더
    O.paw = 1;
    const tg = alive ? real : null;
    if (tg) strike(E, g, h, C.src, tg, CT.aw.paw.mul, { mark: CT.mark, fin: true });
    E.fx(g, h.map, { kind: "sk_ks_paw", x: tg ? tg.x : h.x + O.vx * 120, y: tg ? tg.y : h.y, ax: O.vx, pi: h.pi, t: 0.6, life: 0.6, snd: "lvCallBurst" });
  }
  if (u >= CT.ok.end + (C.aw ? 0.2 : 0)) s.ctr = null;
}

/* ── SHIFT 쌍월귀환 — 앞으로 베고 지나간 뒤 3초 안에 다시 누르면 출발점으로 돌아오며 반대로 벤다(현신은 0.08초 순간이동) ── */
function moonUse(E, g, h) {
  const s = st(h);
  if (s.moon && s.moon.map === h.map && s.moon.t > 0) return moonBack(E, g, h);
  if (blocked(E, g, h, "moon")) return;
  const D = acFarOf(h, s.aw > 0 ? { ...MN, ...MN.aw } : MN), [ax, ay] = aimDir(E, g, h, D.go.len);
  const len = wallCut(E, h, ax, ay, D.go.len), p = { x: Math.round(h.x + ax * len), y: Math.round(h.y + ay * len * E.squash) };
  E.keep(p, h.map);
  commit(E, g, h, "moon");
  E.stop(h);
  const src = makeSrc(E, h, "moon");
  s.acts.push({ k: "moon", t: 0, from: [h.x, h.y], p, ax, ay, M: D.go, src, back: 0 });
  s.busy = D.go.start + D.go.move;
  s.moon = { x: h.x, y: h.y, map: h.map, t: MN.keep, D, src };
  s.sw = { t: 0, side: 1, dur: 0.3 };
  E.fx(g, h.map, { kind: "sk_ks_moon", x: h.x, y: h.y, x1: p.x, y1: p.y, w: D.go.w, aw: +(s.aw > 0), back: 0, move: D.go.start + D.go.move, pi: h.pi, t: D.go.start + D.go.move + 0.4, life: D.go.start + D.go.move + 0.4, snd: "dash" });
}
function moonBack(E, g, h) {
  const s = st(h), T = s.moon;
  if (h.down > 0 || E.locked(h) || s.busy > 0 || s.lock > 0 || s.awCast > 0 || s.ctr) return;
  const [ax, ay, d] = unit(E, h.x, h.y, T.x, T.y), len = wallCut(E, h, ax, ay, d);   // 막히면 갈 수 있는 데까지
  const p = { x: Math.round(h.x + ax * len), y: Math.round(h.y + ay * len * E.squash) };
  E.keep(p, h.map);
  s.moon = null;
  E.stop(h);
  call(E, g, h, "귀환");
  s.acts.push({ k: "moon", t: 0, from: [h.x, h.y], p, ax, ay, M: { start: 0, ...T.D.back }, src: T.src, back: 1 });
  s.busy = T.D.back.move;
  s.sw = { t: 0, side: 0, dur: 0.3 };
  E.fx(g, h.map, { kind: "sk_ks_moon", x: h.x, y: h.y, x1: p.x, y1: p.y, w: T.D.back.w, aw: +!!T.src.aw, back: 1, move: T.D.back.move, pi: h.pi, t: T.D.back.move + 0.5, life: T.D.back.move + 0.5, snd: "lvCallBurst" });
}
function tickMoon(E, g, h, q) {
  const M = q.M, u = Math.max(0, Math.min(1, (q.t - M.start) / M.move));
  if (!q.done) { h.x = Math.round(q.from[0] + (q.p.x - q.from[0]) * u); h.y = Math.round(q.from[1] + (q.p.y - q.from[1]) * u); }
  if (!q.done && u >= 1) {
    q.done = 1; h.x = q.p.x; h.y = q.p.y;
    const [ax, ay, len] = unit(E, q.from[0], q.from[1], q.p.x, q.p.y);
    for (const o of hitCircle(E, g, h, (q.from[0] + q.p.x) / 2, (q.from[1] + q.p.y) / 2, len / 2 + M.w, q.src.map)) {   // 지나간 길 — 대상당 한 번
      const dx = o.x - q.from[0], dy = (o.y - q.from[1]) / E.squash, along = dx * ax + dy * ay, side = Math.abs(dx * ay - dy * ax);
      if (along < -(o.rad || 16) || along > len + (o.rad || 16) || side > wide(E, h, M.w) / 2 + (o.rad || 16) * 0.5) continue;
      strike(E, g, h, q.src, o, M.mul, { back: null, mark: MN.mark, fin: q.back === 1 });
    }
  }
  return !q.done;
}

/* ── Z 구미현신 — 요력 100 · 직업 레벨 100. 1.1초 발동 뒤 25초(천호 +0.2초/레벨). 이동 +100% · 공격 +40% · 새 대기 −30% · 요력 면제 ── */
function awakenUse(E, g, h) {
  const s = st(h);
  if (s.aw > 0 || s.awCast > 0) return void no(E, g, h, "이미 현신 중입니다", WARN);
  if (blocked(E, g, h, "awaken")) return;
  commit(E, g, h, "awaken");
  s.awCast = AW.cast;
  s.awDur = AW.dur + TF.awake * trL(h, 2);                           // 천호 연마 — 지속 시간은 발동 때 스냅샷
  s.fox = FX.max;
  E.stop(h);
  E.fx(g, h.map, { kind: "sk_ks_awaken", x: h.x, y: h.y, pi: h.pi, t: AW.cast + 0.6, life: AW.cast + 0.6, snd: "lvDepth" });
}
function endAwaken(E, g, h, s) {
  s.aw = 0; s.fox = 0; s.low = FX.after.dur; s.awEnd = AW.end;
  E.fx(g, h.map, { kind: "sk_ks_fade", x: h.x, y: h.y, pi: h.pi, t: 0.9, life: 0.9 });
}

/* ── H 천호아 — 지정점 좌우에서 거대한 턱이 닫혀 물고(현신 세 번) 안에서 여우불이 터진다 ── */
function jawUse(E, g, h) {
  if (blocked(E, g, h, "jaw")) return;
  const s = st(h), D = s.aw > 0 ? { ...JW, ...JW.aw } : JW, [x, y] = pointAt(E, g, h, JW.reach);
  commit(E, g, h, "jaw");
  s.acts.push({ k: "jaw", t: 0, x, y, D, i: 0, src: makeSrc(E, h, "jaw") });
  h.swing = 0.3;
  s.sw = { t: 0, side: 2, dur: 0.5 };
  E.fx(g, h.map, { kind: "sk_ks_jaw", x, y, r: wide(E, h, D.r), bites: D.bites.map((b) => b.at), boom: D.boom.at, pi: h.pi, t: D.end + 0.2, life: D.end + 0.2, snd: "lvCall" });
}
function tickJaw(E, g, h, q) {
  const D = q.D;
  while (q.i < D.bites.length && q.t >= D.bites[q.i].at) {
    for (const o of hitCircle(E, g, h, q.x, q.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.bites[q.i].mul, { mark: JW.mark });
    E.fx(g, q.src.map, { kind: "sound", t: 0.2, life: 0.2, snd: "slash" });
    q.i += 1;
  }
  if (!q.boom && q.t >= D.boom.at) { q.boom = 1; for (const o of hitCircle(E, g, h, q.x, q.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.boom.mul, { mark: JW.mark, fin: true }); }
  return q.t < D.end;
}

/* ── J 구문개방 — 앞으로 아홉 영계 문이 솟아 차례로 열리고(현신은 한꺼번에) 문마다 파동이 앞쪽 띠를 훑는다 ── */
function gateUse(E, g, h) {
  if (blocked(E, g, h, "gate")) return;
  const s = st(h), aw = s.aw > 0, D = acFarOf(h, aw ? { ...GT, ...GT.aw } : GT), [ax, ay] = aimDir(E, g, h, D.len);
  const len = wallCut(E, h, ax, ay, D.len);
  if (len < GT.min) return no(E, g, h, "문을 세울 자리가 좁습니다");
  commit(E, g, h, "gate");
  const k = len / D.len, at = GT.at.map((d) => d * (D.len / GT.len) * k);   // 벽에 막히면 간격을 줄인다(겹치지 않게 비례)
  const waves = aw ? [...Array(8)].map(() => ({ at: D.open, mul: D.mul, scan: D.scan })) : GT.open.map((t) => ({ at: t, mul: GT.mul, scan: GT.scan }));
  waves.push({ at: D.last.at, mul: D.last.mul, scan: D.last.scan, last: 1 });
  s.acts.push({ k: "gate", t: 0, x: h.x, y: h.y, ax, ay, len, w: D.w, waves: waves.map((w) => ({ ...w, hit: new Set() })), end: D.end, src: makeSrc(E, h, "gate") });
  h.swing = 0.3; s.busy = 0.3;
  s.sw = { t: 0, side: 1, dur: 0.6 };
  E.fx(g, h.map, { kind: "sk_ks_gate", x: h.x, y: h.y, ax, ay, len, w: D.w, at, aw: +aw, rise: aw ? GT.aw.rise : GT.rise, riseGap: aw ? (GT.aw.riseTo - GT.aw.rise) / 8 : GT.riseGap,
    opens: aw ? Array(8).fill(D.open).concat([D.open]) : GT.open.concat([D.last.at]), waves: waves.map((w) => [w.at, w.scan]), pi: h.pi, t: D.end, life: D.end, snd: "lvCall" });
}
function tickGate(E, g, h, q) {
  for (const W of q.waves) {
    if (q.t < W.at || W.done) continue;
    const front = q.len * Math.min(1, (q.t - W.at) / W.scan);
    for (const o of hitCircle(E, g, h, q.x + q.ax * front / 2, q.y + q.ay * front / 2 * E.squash, front / 2 + q.w, q.src.map)) {
      if (W.hit.has(o)) continue;
      const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, along = dx * q.ax + dy * q.ay, side = Math.abs(dx * q.ay - dy * q.ax);
      if (along < -(o.rad || 16) || along > front + (o.rad || 16) * 0.5 || side > wide(E, h, q.w) / 2 + (o.rad || 16) * 0.5) continue;
      W.hit.add(o);
      strike(E, g, h, q.src, o, W.mul, { mark: GT.mark, fin: !!W.last });
    }
    if (front >= q.len) W.done = 1;
  }
  return q.t < q.end;
}

/* ── F 청월종언 — 월식 · 떠오름 · 여우불 여섯 번 · 역류 응축 · 대폭발(현신은 뒤에 거대 정령). 범위는 시전한 자리, 캐릭터는 뜨지 않고 걷는다(12월 31일) ── */
function ultUse(E, g, h) {
  if (blocked(E, g, h, "ult")) return;
  const s = st(h), aw = s.aw > 0, D = aw ? { ...UL, ...UL.aw } : UL;
  commit(E, g, h, "ult");
  s.acts.push({ k: "ult", t: 0, x: h.x, y: h.y, D, i: 0, src: makeSrc(E, h, "ult", "ult") });
  s.busy = UL.end;
  E.fx(g, h.map, { kind: "sk_ks_ult", x: h.x, y: h.y, r: wide(E, h, D.r), bursts: UL.bursts, boom: D.boom.at, aw: +aw, foxAt: UL.aw.fox, pi: h.pi, t: UL.end + 0.2, life: UL.end + 0.2, snd: "lvDepth" });
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.1);
}
function tickUlt(E, g, h, q) {
  const D = q.D;
  while (q.i < UL.bursts.length && q.t >= UL.bursts[q.i]) {
    for (const o of hitCircle(E, g, h, q.x, q.y, D.r, q.src.map)) {
      strike(E, g, h, q.src, o, D.mul, { mark: UL.mark });
      if (!isHero(o)) E.cc(g, h, o, { ps: [D.boom.at - q.t + 0.1, UL.slow] });   // 폭발까지 둔화(보스는 받지 않는다)
    }
    q.i += 1;
  }
  if (!q.boom && q.t >= D.boom.at) {
    q.boom = 1;
    for (const o of hitCircle(E, g, h, q.x, q.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.boom.mul, { mark: UL.mark, fin: true });
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.5);
  }
  return q.t < UL.end;
}

const USE = { crescent: crescentUse, thread: threadUse, drop: dropUse, spin: spinUse, counter: counterUse, moon: moonUse, awaken: awakenUse, jaw: jawUse, gate: gateUse, ult: ultUse };
export function kitsuneInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !kitsuneOn(h)) return false;
  if (req.op !== "use" || !Object.hasOwn(USE, req.s)) return false;
  USE[req.s](E, g, h);
  return false;
}

/* ── 시간 ── */
const TICK = { claw: tickClaw, crescent: tickCrescent, thread: tickThread, drop: tickDrop, spin: tickSpin, moon: tickMoon, jaw: tickJaw, gate: tickGate, ult: tickUlt };
export function tickKitsune(E, g, h, dt) {
  if (!kitsuneOn(h)) { if (h.ks) dropState(h); return; }
  const s = st(h);
  s.sq = E.squash;
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) for (const k in s.cd) s.cd[k] = 0;
  s.calm += dt; s.clk += dt;
  s.busy = Math.max(0, s.busy - dt);
  s.lock = Math.max(0, s.lock - dt);
  s.low = Math.max(0, s.low - dt);
  s.awEnd = Math.max(0, s.awEnd - dt);
  if (s.sw) { s.sw.t += dt; if (s.sw.t > s.sw.dur) s.sw = null; }
  if (s.moon) { s.moon.t -= dt; if (s.moon.t <= 0 || s.moon.map !== h.map) s.moon = null; }   // 3초 — 자동으로 돌아오지 않는다
  // 현신 — 발동(1.1초) → 지속
  if (s.awCast > 0) {
    s.awCast -= dt;
    if (s.awCast <= 0) { s.awCast = 0; s.aw = s.awDur; E.fx(g, h.map, { kind: "sk_ks_wave", x: h.x, y: h.y, pi: h.pi, t: 0.8, life: 0.8, snd: "lvCallBurst" }); }
  } else if (s.aw > 0) {
    s.fox = FX.max;
    s.aw -= dt;
    if (s.aw <= 0) endAwaken(E, g, h, s);
  }
  tickCounter(E, g, h, dt);
  // 요인 — 8초 · 폭발 간격. 쓰러짐 · 맵 이탈이면 정리
  for (const o of s.marked) {
    const m = o.ksm && o.ksm[h.pi];
    if (!m || o.dead || o.map !== h.map || !E.alive(g, h, o, h.map)) { if (o.ksm) delete o.ksm[h.pi]; s.marked.delete(o); continue; }
    m.cd = Math.max(0, m.cd - dt);
    if (m.n > 0) { m.t -= dt; if (m.t <= 0) m.n = 0; }
    if (!m.n && m.cd <= 0) { delete o.ksm[h.pi]; s.marked.delete(o); }
  }
  s.acts = s.acts.filter((q) => { if (q.src && q.src.map !== h.map) { if (q.k === "ult") s.busy = 0; return false; }   // 맵을 옮기면 시전 잠금도 푼다(옮긴 곳에서 다른 기술을 바로 쓴다)
    q.t += dt; return TICK[q.k](E, g, h, q); });
  if (!s.acts.some((q) => q.k === "drop")) s.air = 0;
}
// 정리 — 직업을 끄거나 맵을 옮기면 표식을 걷는다
function dropState(h) {
  const s = h.ks;
  if (s && s.marked) for (const o of s.marked) if (o.ksm) delete o.ksm[h.pi];
  h.ks = null;
}
export function kitsuneDown(E, g, h) {
  const s = h.ks;
  if (!s) return;
  s.acts = []; s.combo = 0; s.busy = 0; s.lock = 0; s.ctr = null; s.moon = null; s.awCast = 0; s.air = 0; s.sw = null;
  if (s.aw > 0) { s.aw = 0; s.fox = 0; s.awEnd = 0; }
}
// 처치 — 직업 경험치 · 요력 +5(허수아비 제외)
export function kitsuneKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) if (kitsuneOn(h)) { jobXp(E, g, h, n); gain(h, FX.gain.kill); }
}
// 훈련장 「스택 가득」 — 요력 가득
export function kitsuneFill(h) { if (!kitsuneOn(h)) return; const s = st(h); if (s.aw <= 0) s.fox = FX.max; }
// 이동 속도 — 현신 +100%(단계 보너스 대신) · 요력 단계. 강습 · 반격 자세 · 귀환 이동 · 현신 발동은 멈춘다(회천귀무 · 청월종언은 걷는다)
export function kitsuneSpd(h) {
  if (!h || !h.ks || !kitsuneOn(h)) return 1;
  const s = h.ks, held = s.busy > 0 && !s.acts.some((q) => q.k === "ult");   // 청월종언 중에는 다른 기술만 막고 걸음은 둔다
  return (1 + (awake(s) ? AW.spd : ksTier(s.fox).spd)) * (held || s.awCast > 0 || s.ctr ? 0 : 1);
}
// 받는 피해 배율 — 현신 발동 중 −50%
export const kitsuneTake = (h) => (h && h.ks && kitsuneOn(h) && h.ks.awCast > 0 ? 0.5 : 1);
// 그림만 띄우는 높이(낙월참 도약) — rpgArt 가 몸을 위로 올린다
export const kitsuneAir = (h) => (h && h.ks && kitsuneOn(h) ? h.ks.air || 0 : (h && !h.ks && h.ksv ? h.ksv.air || 0 : 0));

/* ── 화면 값 ── */
export function kitsuneView(h) {
  if (h && !h.ks && h.ksv) return h.ksv;               // 전용 서버 · 손님 화면 — 스냅샷 값(영웅 줄 74)
  if (!h || !kitsuneOn(h)) return null;
  const s = h.ks, J = cleanKsJob(jobOf(h)), fox = s ? s.fox : FX.start, aw = !!(s && s.aw > 0), tier = ksTier(fox);
  return { lv: J.lv, xp: J.xp, tr: J.tr, fox, tails: aw || (s && s.awCast > 0) ? 9 : tier.tails, tier, aw: s ? s.aw : 0, awMax: s ? s.awDur : 0, awCast: s ? s.awCast : 0,
    awEnd: s ? s.awEnd : 0, combo: s && s.calm < CL.reset ? s.combo : 0, cd: s ? { ...s.cd } : { ...NO_CD }, low: s ? s.low : 0,
    moon: s && s.moon ? s.moon.t : 0, ctr: s && s.ctr ? { t: s.ctr.t, win: s.ctr.win, ok: !!s.ctr.ok, okT: s.ctr.ok ? s.ctr.ok.T : 0 } : null,
    sw: s && s.sw ? { ...s.sw } : null, spin: !!(s && s.lock > 0), air: s ? s.air : 0,
    cost: Object.fromEntries(Object.keys(KS_SKILLS).map((k) => [k, s ? costOf(h, k) : ksCost(KS_SKILLS[k].cost, J.lv, k)])),
    cdMax: Object.fromEntries(Object.keys(KS_SKILLS).map((k) => [k, KS_SKILLS[k].cd])) };
}

// 끄기 — 직업 레벨 · 연마는 남긴다(다시 켜면 이어서)
export function dropKitsune(h) {
  if (!h.bag || !h.bag.hj || h.bag.hj.active !== KITSUNE_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  dropState(h); h.ksv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 스냅샷 — 영웅 줄 74(12월 12일 테스트 서버). 칸은 뒤에만 더한다:
   [직업 레벨, 경험치, 연마, 요력, 현신 남음, 현신 길이, 현신 발동, 현신 뒤, 연타, 대기(KS_ORDER 차례), 획득 감소, 귀환, 반격 [t, 창, 됨, 된 시각], 휘두름, 회전, 높이, 소모(KS_ORDER 차례)] */
const KS_ORDER = Object.keys(KS_SKILLS);
const r1 = (v) => Math.round((v || 0) * 10) / 10;
export function packKs(h) {
  if (!h || h.ksv || !kitsuneOn(h)) return 0;
  const v = kitsuneView(h);
  return [v.lv, v.xp, v.tr, Math.round(v.fox), r1(v.aw), r1(v.awMax), r1(v.awCast), r1(v.awEnd), v.combo, KS_ORDER.map((k) => r1(v.cd[k])), r1(v.low), r1(v.moon),
    v.ctr ? [r1(v.ctr.t), r1(v.ctr.win), v.ctr.ok ? 1 : 0, r1(v.ctr.okT)] : 0, v.sw ? [r1(v.sw.t), v.sw.side, r1(v.sw.dur)] : 0, v.spin ? 1 : 0, Math.round(v.air), KS_ORDER.map((k) => v.cost[k])];
}
export function applyKs(h, a) {
  if (!Array.isArray(a)) { h.ksv = null; return; }
  const fox = +a[3] || 0, aw = +a[4] || 0, awCast = +a[6] || 0, tier = ksTier(fox), cd = a[9] || [], cost = a[16] || [], C = a[12];
  h.ksv = { lv: +a[0] || 1, xp: +a[1] || 0, tr: Array.isArray(a[2]) ? a[2] : [[0, 0], [0, 0], [0, 0]], fox, tails: aw > 0 || awCast > 0 ? 9 : tier.tails, tier,
    aw, awMax: +a[5] || 0, awCast, awEnd: +a[7] || 0, combo: +a[8] || 0, cd: Object.fromEntries(KS_ORDER.map((k, i) => [k, +cd[i] || 0])), low: +a[10] || 0, moon: +a[11] || 0,
    ctr: Array.isArray(C) ? { t: +C[0] || 0, win: +C[1] || 0, ok: !!C[2], okT: +C[3] || 0 } : null, sw: Array.isArray(a[13]) ? { t: +a[13][0] || 0, side: +a[13][1] || 0, dur: +a[13][2] || 0.3 } : null, spin: !!a[14], air: +a[15] || 0,
    cost: Object.fromEntries(KS_ORDER.map((k, i) => [k, +cost[i] || 0])), cdMax: Object.fromEntries(KS_ORDER.map((k) => [k, KS_SKILLS[k].cd])) };
}
