/* ── 히든 직업 CHECKMATER 012(체크메이터) 판정 — 평타 · 스킬 14종 · 기물 잔존 · 체크 · 체크메이트(12월 28일 연습장 · 12월 29일 실제 게임) ─────────────
   수치는 checkmaterData.js. 여기서는 셈만 하고, 화면은 연출(fx) · ckSeen(남은 기물 · 왕좌 · 눈가림) · checkmaterMarks(체크)만 그린다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "checkmater", jobs: { checkmater: { lv, xp, tr } }, version: 1 }.
   싸우는 동안의 상태 h.ckm — 대기 · 흑백 차례 · 남은 기물(pcs) · 예약한 타격(q) · 지정한 자리. 저장하지 않는다. 손님 화면은 스냅샷 값 h.ckv(영웅 줄 80).
   맞는 쪽 표식은 o.ckMk[시전자] — h.ckm 과 칸이 다르다(사람도 표식을 받는다).
   스킬은 시전할 때 자리를 정하고 앞으로 칠 때를 q 에 예약한다(later). 맵을 옮기거나 쓰러지면 예약이 모두 사라진다.
   E(엔진, rpg.js leviathanEngine) — Kitsune 009 와 같은 엔진 */
import { hjLockOf } from "./hiddenLock.js";
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";
import { faceAim } from "./faceDir.js";
import { CHECKMATER as CKM, CHECKMATER_ID, CK_PIECE as PC, CK_CHECK as CH, CK_MATE as MT, CK_TAP as TP, CK_SKILLS, CK_PAWN as PW, CK_KNIGHT as KN,
  CK_BISHOP as BS, CK_ROOK as RK, CK_QUEEN as QN, CK_KING as KG, CK_CASTLE as CS, CK_PASSANT as PS, CK_PROMO as PR, CK_GAMBIT as GB,
  CK_ZUG as ZG, CK_DISC as DS, CK_BLIND as BL, CK_ULT as UL, CK_JOB as JB, CK_TRAIN_NAMES, CK_TRAIN_OF, CK_SLOTS, CK_PIECE_NAMES, CHECKMATER_NAME, ckDmgMul } from "./checkmaterData.js";
import { acWide, acFar, acBase } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const DIM = "#c9d6d0", WARN = "#f0dcb4", GOLD = "#e8cf94";
const TAU = Math.PI * 2;

export const checkmaterOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === CHECKMATER_ID && h.bag.hj.jobs?.[CHECKMATER_ID] && (CKM.live || h.map === "sandbox"));

// 그림 — 손님 화면은 스냅샷 값(h.ckv)
export const checkmaterLook = (h) => !!h && (!!h.ckv || checkmaterOn(h));

const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
// 저장 칸 { lv, xp, tr } — 무희 cleanDcJob 과 같은 꼴
export const ckJobNeed = (lv) => JB.xp.base + JB.xp.per * lv;
export const ckTrainNeed = (l) => JB.train.base + JB.train.per * l;
export function cleanCkJob(d) {
  d = d && typeof d === "object" ? d : {};
  const lv = clampN(d.lv, 1, JB.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0], l = clampN(q[0], 0, JB.train.max);
    return [l, l >= JB.train.max ? 0 : clampN(q[1], 0, ckTrainNeed(l) - 1)];
  });
  return { lv, xp: lv >= JB.maxLv ? 0 : clampN(d.xp, 0, ckJobNeed(lv) - 1), tr };
}
const jobOf = (h) => { const J = h.bag.hj.jobs[CHECKMATER_ID]; if (!Array.isArray(J.tr) || !Number.isFinite(J.xp)) Object.assign(J, cleanCkJob(J)); return J; };

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다 */
export function unlockCheckmater(h, opt = {}) {
  const old = h.bag.hj?.jobs || {};
  h.bag.hj = { active: CHECKMATER_ID, jobs: { ...old, [CHECKMATER_ID]: cleanCkJob({ ...cleanCkJob(old[CHECKMATER_ID]), ...(opt.lv ? { lv: opt.lv, xp: 0 } : {}), ...(opt.tr ? { tr: opt.tr } : {}) }) }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null; h.ks = null; h.ksv = null; h.dc = null; h.dcv = null; h.wm = null; h.wmv = null;
  if (h.bag.bd?.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null; h.bag.e = 0; h.ckm = null; h.ckv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export function dropCheckmater(h) {
  if (h.bag?.hj?.active !== CHECKMATER_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  if (h.ckm) drop(h);
  h.ckv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 직업 경험치 · 연마 — 무희 jobXp · trainXp 와 같은 꼴. 1분에 직업 경험치 120 까지 ── */
const grew = (E, g, h, text, up) => { h.bag.v = (h.bag.v || 0) + 1; E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - (up ? 140 : 160), text, color: GOLD, t: 1.4, life: 1.4, who: h.pi, ...(up ? { snd: "lvup" } : {}) }); };
function jobXp(E, g, h, n) {
  if (!checkmaterOn(h)) return;
  const J = jobOf(h), s = st(h);
  if (J.lv >= JB.maxLv) return;
  if (!s.xm || (g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
  n = Math.min(n, JB.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n * growMul(h);
  const was = J.lv;
  while (J.lv < JB.maxLv && J.xp >= ckJobNeed(J.lv)) { J.xp -= ckJobNeed(J.lv); J.lv += 1; }
  if (J.lv >= JB.maxLv) J.xp = 0;
  if (J.lv > was) grew(E, g, h, `${CHECKMATER_NAME} 직업 레벨 ${J.lv}`, 1);
}
function trainXp(E, g, h, i) {
  const q = jobOf(h).tr[i];
  if (!q || q[0] >= JB.train.max) return;
  const was = q[0];
  q[1] += JB.train.cast * growMul(h);
  while (q[0] < JB.train.max && q[1] >= ckTrainNeed(q[0])) { q[1] -= ckTrainNeed(q[0]); q[0] += 1; }
  if (q[0] >= JB.train.max) q[1] = 0;
  if (q[0] > was) grew(E, g, h, `${CK_TRAIN_NAMES[i]} ${q[0]}`);
}
// 처치 — 직업 경험치(허수아비 제외). 일반 몹 1 · 사냥터 보스 10 · 던전 · 토벌 20
export function checkmaterKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) jobXp(E, g, h, n);
}

const NO_CD = Object.fromEntries(Object.keys(CK_SKILLS).map((k) => [k, 0]));
function st(h) {
  return h.ckm || (h.ckm = { map: h.map, cd: { ...NO_CD }, c: 0, busy: 0, q: [], pcs: [], id: 0, clk: 0, scan: 0, seen: new Set(),
    trail: new Map(), trailT: 0, castle: null, move: null, zug: [], blind: null, throne: 0 });
}

/* ── 도움 함수 ── */
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text, life = 0.8) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color: GOLD, who: h.pi, t: life, life });
const F = (E, g, h, kind, life, o = {}) => E.fx(g, h.map, { kind: `sk_ck_${kind}`, pi: h.pi, by: h.pi, t: life, life, ...o });
const snd = (E, g, h, s) => E.fx(g, h.map, { kind: "sound", t: 0.2, life: 0.2, snd: s });
const isHero = (o) => !o.type;
const movable = (E, o) => !E.boss(o) && o.type !== "dummy";
const gd = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const off = (E, x, y, ax, ay, d) => [Math.round(x + ax * d), Math.round(y + ay * d * E.squash)];
const unit = (E, x0, y0, x1, y1) => { const dx = x1 - x0, dy = (y1 - y0) / E.squash, d = Math.hypot(dx, dy) || 1; return [dx / d, dy / d, d]; };
const inR = (E, x, y, R) => (o) => gd(E, x, y, o) - (o.rad || 16) * 0.5 <= R;
const foes = (E, g, h, x, y, R) => E.near(g, h, x, y, R + 60).filter((o) => E.alive(g, h, o, h.map) && inR(E, x, y, R)(o));
// 곧은 길 — (x, y) 에서 (ax, ay) 로 len 만큼, 폭 w
function lane(E, g, h, x, y, ax, ay, len, w) {
  const [mx, my] = off(E, x, y, ax, ay, len / 2), W = wide(E, h, w) / 2;
  return E.near(g, h, mx, my, len / 2 + W + 60).filter((o) => {
    if (!E.alive(g, h, o, h.map)) return false;
    const dx = o.x - x, dy = (o.y - y) / E.squash, r = (o.rad || 16) * 0.5, along = dx * ax + dy * ay;
    return along >= -r && along <= len + r && Math.abs(dx * ay - dy * ax) <= W + r;
  });
}
function wallCut(E, h, ax, ay, len, x0 = h.x, y0 = h.y) {
  let cut = len;
  for (const b of E.blocks(h.map, h)) {
    const dx = b.x - x0, dy = (b.y - y0) / E.squash, along = dx * ax + dy * ay, side = Math.abs(dx * ay - dy * ax), r = b.r + 4;
    if (along > 0 && along <= cut && side <= r) cut = Math.min(cut, Math.max(0, along - Math.sqrt(r * r - side * side)));
  }
  return cut;
}
const nearest = (E, g, h, x, y, R) => foes(E, g, h, x, y, R).sort((a, b) => gd(E, x, y, a) - gd(E, x, y, b))[0] || null;
// 겨눈 쪽 — 포인터 · 가까운 적 · 보는 쪽 차례. [ax, ay, 거리]
function aim(E, g, h, reach) {
  const to = h.inputPt || (() => { const o = nearest(E, g, h, h.x, h.y, reach); return o && [o.x, o.y]; })();
  let [ax, ay, d] = to ? unit(E, h.x, h.y, to[0], to[1]) : [...E.face(h), reach * 0.5];
  if (!ax && !ay) [ax, ay] = [h.dir || 1, 0];
  const l = Math.hypot(ax, ay); ax /= l; ay /= l;
  faceAim(h, ax, ay);
  return [ax, ay, Math.min(d, reach)];
}
function spot(E, g, h, reach) {
  const [ax, ay, d] = aim(E, g, h, reach);
  return off(E, h.x, h.y, ax, ay, wallCut(E, h, ax, ay, d));
}

// 자리 · 방향 셈 — 직업 상태를 읽지 않아 013 제천대성(wukongJob.js)도 함께 쓴다
export { gd, off, unit, foes, lane, wallCut, nearest, aim, spot };

// 큰 충돌 — 소리는 모두에게, 흔들림은 시전한 사람의 화면에만(kickBy)
const slam = (E, g, h, s, kick) => E.fx(g, h.map, { kind: "sound", t: 0.2, life: 0.2, snd: s, kick, kickBy: h.pi });
/* 예약 — t 초 뒤에 fn. 맵을 옮기면 버린다 */
const later = (h, t, fn) => st(h).q.push({ t, map: h.map, fn });

/* 한 대 — src = { cast, base, k }(cast.k 는 획득 루트 시험 rtQuest.js 가 읽는다). 체크에 걸린 적은 맞은 스킬 종류를 센다(need 가지면 체크메이트) */
const makeSrc = (E, h, k) => ({ cast: Object.assign(E.cast(h, k === "mate" ? "ult" : k === "tap" ? "basic" : "ck"), { k }), base: E.base(h) * ckDmgMul(jobOf(h), k || "check"), k });
function hit(E, g, h, src, o, mul) {
  const prev = h.cast; h.cast = src.cast;
  try { (src.k === "tap" ? E.basic : E.strike)(g, h, o, src.base * mul); } finally { h.cast = prev; }
  if (src.k && !src.tx && o.type !== "dummy") { src.tx = 1; trainXp(E, g, h, CK_TRAIN_OF[src.k]); }   // 시전당 한 번 · 허수아비는 연마를 주지 않는다
  const m = o.ckMk?.[h.pi];
  if (!m || !(m.t > 0) || !src.k || src.k === "tap") return;
  m.by.add(src.k);
  if (m.by.size >= CH.need) execute(E, g, h, o, m);
}
const each = (E, g, h, src, list, mul, cc) => { for (const o of list) { hit(E, g, h, src, o, mul); if (cc) E.cc(g, h, o, typeof cc === "function" ? cc(o) : cc); } return list.length; };
const boom = (E, g, h, src, x, y, R, mul, cc) => each(E, g, h, src, foes(E, g, h, x, y, wide(E, h, R)), mul, cc);
const beam = (E, g, h, src, x, y, ax, ay, len, w, mul, cc) => each(E, g, h, src, lane(E, g, h, x, y, ax, ay, len, w), mul, cc);

/* ── 체크 · 체크메이트 ── */
const markOf = (h, o) => ((o.ckMk ||= {})[h.pi] ||= { t: 0, gap: 0, mg: 0, king: 0, by: new Set() });
function execute(E, g, h, o, m) {
  m.t = 0; m.gap = CH.gap; m.by.clear();
  if (m.mg > 0) return;
  m.mg = MT.gap;
  F(E, g, h, "exec", 1.0, { x: o.x, y: o.y, r: MT.r, snd: "ckRush:0.28" });
  later(h, MT.at, () => {
    if (!E.alive(g, h, o, h.map)) return;
    const lost = 1 - Math.max(0, Math.min(1, (o.hp || 0) / (o.max || 1)));
    hit(E, g, h, makeSrc(E, h, ""), o, MT.mul * (1 + MT.low * lost));
    snd(E, g, h, "ckSlam");
  });
}
// 기물 하나가 그 자리를 노리나 — 체스 규칙 그대로. 제 칸도 넣는다
function covers(E, p, o) {
  const cx = Math.round((o.x - p.x) / PC.cell), cy = Math.round((o.y - p.y) / E.squash / PC.cell), a = Math.abs(cx), b = Math.abs(cy);
  if (!a && !b) return true;
  const row = a === 0 || b === 0, dia = a === b, far = Math.max(a, b) <= PC.span;
  return p.k === "rook" ? row && far : p.k === "bishop" ? dia && far : p.k === "queen" ? (row || dia) && far
    : p.k === "knight" ? (a === 1 && b === 2) || (a === 2 && b === 1) : p.k === "king" ? a <= 1 && b <= 1 : a === 1 && b === 1;
}
function scanCheck(E, g, h, s) {
  if (s.pcs.length < 2) return;
  for (const o of foes(E, g, h, h.x, h.y, CH.range)) {
    const m = o.ckMk?.[h.pi];
    if (m && (m.t > 0 || m.gap > 0)) continue;
    const on = [];
    for (const p of s.pcs) if (p.age > 0.3 && !on.some((q) => q.k === p.k) && covers(E, p, o)) on.push(p);
    if (on.length < 2) continue;
    const n = markOf(h, o);
    n.t = CH.life; n.by.clear(); s.seen.add(o);
    F(E, g, h, "check", 0.9, { x: o.x, y: o.y, from: on.slice(0, 3).map((p) => [p.x, p.y, p.c]), snd: "ncReap" });
    hit(E, g, h, makeSrc(E, h, ""), o, CH.mul);
  }
}
// 기물을 남긴다 — 많으면 오래된 것부터 사라진다
function leave(E, h, k, x, y, c) {
  const s = st(h), p = { x, y };
  E.keep(p, h.map);
  s.pcs.push({ id: s.id += 1, k, x: Math.round(p.x), y: Math.round(p.y), c, t: PC.life, age: 0 });
  if (s.pcs.length > PC.max) s.pcs.shift();
}

/* ── 시전 ── */
function blocked(E, g, h, sk) {
  const s = st(h), D = CK_SKILLS[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  if (s.busy > 0) return true;
  if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  return false;
}
// 시전 확정 — 대기 · 외침 · 흑백 차례. { src, c(0 백 · 1 흑) }
function start(E, g, h, sk) {
  const s = st(h), D = CK_SKILLS[sk], c = s.c;
  s.cd[sk] = D.cd; s.busy = D.busy; s.c = 1 - s.c;
  h.swing = 0.3;
  call(E, g, h, D.name);
  return { src: makeSrc(E, h, sk), c };
}

/* ── SPACE 기물 낙하 ── */
export const checkmaterBlind = (h) => checkmaterLook(h) && !!ckSeen(h)?.blind;
export function checkmaterBasic(E, g, h, force) {
  if (!checkmaterOn(h) || h.down > 0 || E.locked(h)) return 0;
  const s = st(h);
  if (s.busy > 0) return 0;
  if (s.blind && !s.blind.go) return 0;                                  // 자리 찍기는 누를 때마다 한 번(rpgInput.js → SK.spot)
  const o = h.inputPt ? null : nearest(E, g, h, h.x, h.y, acBase(h, TP.range));
  if (!o && !force) return 0;
  const [x, y] = o ? [Math.round(o.x), Math.round(o.y)] : spot(E, g, h, acBase(h, TP.range)), c = s.tap = 1 - (s.tap || 0);
  if (o) faceAim(h, ...unit(E, h.x, h.y, o.x, o.y).slice(0, 2));
  const src = makeSrc(E, h, "tap");
  h.swing = 0.2;
  F(E, g, h, "tap", 0.62, { x, y, c, at: TP.at });
  later(h, TP.at, () => { if (boom(E, g, h, src, x, y, TP.r, TP.mul)) snd(E, g, h, "ncHit"); });
  return TP.gap;
}

const SK = {
  /* 01 폰 — 거대한 폰 하나가 하늘에서 떨어져 박힌다. 바로 밑은 더 아프다. 부서진 자리에 폰 기물이 남는다 */
  pawn(E, g, h) {
    const [x, y] = spot(E, g, h, acFar(h, PW.reach)), { src, c } = start(E, g, h, "pawn"), D = PW;
    F(E, g, h, "pawn", D.end, { x, y, c, snd: `ckGrind:${D.loom}` });
    later(h, D.drop, () => snd(E, g, h, `ckRush:${D.at - D.drop - 0.02}`));
    later(h, D.at, () => {
      const core = new Set(foes(E, g, h, x, y, wide(E, h, D.core.r)));
      for (const o of foes(E, g, h, x, y, wide(E, h, D.r))) hit(E, g, h, src, o, core.has(o) ? D.core.mul : D.mul);
      slam(E, g, h, "ckSlam", 0.35);
      if (h.pi === g.mySeat && h.map === "sandbox") g.halt = D.stop;              // 박히는 무게 — 연습장 루프만 읽는다
    });
    later(h, D.stand, () => { snd(E, g, h, "ckCrumble"); leave(E, h, "pawn", x, y, c); });
  },
  /* 02 나이트 — 낙하, 적 둘레 L 자 8회, 잔상 8 동시 돌진, 창 내려꽂기. 적이 움직이면 따라간다 */
  knight(E, g, h) {
    const p = spot(E, g, h, acFar(h, KN.reach)), { src, c } = start(E, g, h, "knight"), D = KN;
    let o = nearest(E, g, h, p[0], p[1], D.lock), [cx, cy] = o ? [Math.round(o.x), Math.round(o.y)] : p;
    const track = () => { if (o && !E.alive(g, h, o, h.map)) o = nearest(E, g, h, cx, cy, D.lock); if (o) { cx = Math.round(o.x); cy = Math.round(o.y); } };
    const at = ([a, b]) => [Math.round(cx + a * D.cell), Math.round(cy + b * D.cell * E.squash)];
    F(E, g, h, "nfall", D.fall.at + 0.35, { x: cx, y: cy, at: D.fall.at, c, snd: `ckRush:${D.fall.at - 0.04}` });
    later(h, D.fall.at, () => { boom(E, g, h, src, cx, cy, D.fall.r, D.fall.mul, { stun: 0.3 }); snd(E, g, h, "ckHit"); });
    let prev = [cx, cy];
    D.path.forEach((v, i) => later(h, D.fall.at + 0.12 + D.move * i, () => {
      track();
      const q = at(v), [ax, ay, len] = unit(E, prev[0], prev[1], q[0], q[1]);
      // L 자 — 긴 변을 먼저 간 뒤 꺾는다(그림). 참격은 두 자리를 곧게 잇는다
      const bend = Math.abs(q[0] - prev[0]) > Math.abs(q[1] - prev[1]) / E.squash ? [q[0], prev[1]] : [prev[0], q[1]];
      F(E, g, h, "nmove", 0.55, { x: prev[0], y: prev[1], x1: q[0], y1: q[1], bend, i, c: (c + i) & 1, move: D.move, cx, cy, snd: i % 2 ? undefined : "ckCut" });
      beam(E, g, h, src, prev[0], prev[1], ax, ay, len, D.w, D.mul);
      prev = q;
    }));
    const T = D.fall.at + 0.12 + D.move * D.path.length;
    later(h, T, () => {
      track();
      F(E, g, h, "nend", D.rush.wait + D.stab.wait + D.end, { x: cx, y: cy, c, from: D.path.map(at), rush: D.rush.wait, stab: D.rush.wait + D.stab.wait, r: D.stab.r });
      const [x, y] = [cx, cy];
      later(h, D.rush.wait, () => { boom(E, g, h, src, x, y, D.rush.r, D.rush.mul); snd(E, g, h, "ckHit"); });
      later(h, D.rush.wait + D.stab.wait, () => { boom(E, g, h, src, x, y, D.stab.r, D.stab.mul, { stun: 0.4 }); snd(E, g, h, "ckSlam"); leave(E, h, "knight", x, y, c); });
    });
  },
  /* 03 비숍 — 두 비숍의 빛이 판 경계에서 꺾인다. 빛이 만나는 곳마다 십자 폭발, 끝에 한곳으로 모인다 */
  bishop(E, g, h) {
    const [x, y] = spot(E, g, h, acFar(h, BS.reach)), { src, c } = start(E, g, h, "bishop"), D = BS;
    const lines = D.from.map((f) => bounce(D.half, f, D.bounce)), X = crossing(lines, D);
    const at = ([a, b]) => [Math.round(x + a), Math.round(y + b * E.squash)];
    F(E, g, h, "bishop", D.end, { x, y, c, lines, X, snd: `ckGather:${D.start - 0.03}` });
    lines.forEach((L) => L.forEach((q, i) => {
      if (!i) return;
      const a = at(L[i - 1]), b = at(q), [ax, ay, len] = unit(E, a[0], a[1], b[0], b[1]);
      later(h, D.start + q[2] * D.dur, () => { beam(E, g, h, src, a[0], a[1], ax, ay, len, D.w, D.mul); });
    }));
    X.forEach((q) => later(h, D.start + q[2] * D.dur, () => { boom(E, g, h, src, ...at(q), D.cross.r, D.cross.mul); snd(E, g, h, "ckRay"); }));
    later(h, D.focus.at, () => {
      boom(E, g, h, src, x, y, D.focus.r, D.focus.mul, { stun: 0.3 }); snd(E, g, h, "ckLight");
      D.from.forEach((f, i) => leave(E, h, "bishop", ...at([f[0] * D.half, f[1] * D.half]), i));
    });
  },
  /* 04 룩 — 성탑 넷이 솟아 가운데로 밀고 들어온다. 길 위의 적은 가운데로 몰린다 */
  rook(E, g, h) {
    const [x, y] = spot(E, g, h, acFar(h, RK.reach)), { src, c } = start(E, g, h, "rook"), D = RK, dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    F(E, g, h, "rook", D.end, { x, y, c, snd: `ckGrind:${D.rise.at - 0.02}` });
    later(h, D.rise.at, () => { for (const [ax, ay] of dirs) boom(E, g, h, src, ...off(E, x, y, ax, ay, D.far), D.rise.r, D.rise.mul); snd(E, g, h, "ckHit"); });
    later(h, D.sink, () => snd(E, g, h, `ckGrind:${D.hold - D.sink}`));      // 내려앉는 마찰음 — hold 에서 끊기고 돌진까지 조용하다
    later(h, D.go, () => snd(E, g, h, `ckRush:${D.hit - D.go - 0.02}`));
    // 달리는 동안 조금씩 밀어 넣는다 — 몹은 끌고, 사람은 마지막에 한 번 밀친다
    const got = new Set(), n = 5;
    for (let i = 1; i <= n; i++) later(h, D.go + (D.hit - D.go) * (i / n), () => {
      const d0 = D.far * (1 - (i - 1) / n), d1 = D.far * (1 - i / n);
      for (const [ax, ay] of dirs) for (const o of lane(E, g, h, ...off(E, x, y, ax, ay, d1), ax, ay, d0 - d1 + 40, D.w)) {
        if (!got.has(o)) { got.add(o); hit(E, g, h, src, o, D.push); }
        if (isHero(o)) { const [vx, vy, d] = unit(E, o.x, o.y, x, y); if (i === 1 || i === 3) E.cc(g, h, o, { kb: [vx, vy, Math.min(90, d)] }); }
        else E.pull(g, o, x, y, D.far / n);
      }
    });
    later(h, D.hit, () => {
      boom(E, g, h, src, x, y, D.crush.r, D.crush.mul, { stun: 0.5 });
      slam(E, g, h, "ckSlam", 0.35);
      if (h.pi === g.mySeat && h.map === "sandbox") g.halt = D.stop;              // 화면 짧게 정지 — 연습장 루프(Sandbox.jsx)만 읽는다
    });
    D.debris.at.forEach((t, i) => later(h, t, () => { boom(E, g, h, src, x, y, D.debris.r, D.debris.mul); if (!i) snd(E, g, h, "ckCrumble"); }));   // 파편 소리는 한 번만
    later(h, D.debris.at.at(-1), () => leave(E, h, "rook", x, y, c));
  },
  /* 05 퀸 — 흑백 여왕이 번갈아 여덟 방향으로 가르고, 양옆에서 동시에 벤 뒤 공간이 깨진다 */
  queen(E, g, h) {
    const [x, y] = spot(E, g, h, acFar(h, QN.reach)), { src, c } = start(E, g, h, "queen"), D = QN;
    F(E, g, h, "queen", D.end, { x, y, c, snd: `ckRush:${D.start - 0.04}` });
    D.dirs.forEach((deg, i) => {
      const a = deg * Math.PI / 180, ax = Math.cos(a), ay = Math.sin(a), p = off(E, x, y, ax, ay, -D.r);
      later(h, D.start + D.gap * (i + 0.5), () => { beam(E, g, h, src, p[0], p[1], ax, ay, D.r * 2, D.w, D.mul); snd(E, g, h, "ckCut"); });
    });
    later(h, D.last.at, () => { beam(E, g, h, src, ...off(E, x, y, -1, 0, D.last.len / 2), 1, 0, D.last.len, D.last.w, D.last.mul); snd(E, g, h, "ckCross"); });
    later(h, D.shatter.at, () => { boom(E, g, h, src, x, y, D.shatter.r, D.shatter.mul); snd(E, g, h, "ilGlass"); leave(E, h, "queen", x, y, c); });
  },
  /* 06 킹 — 지팡이 세 번(띄움 · 내리꽂음 · 8칸 붕괴)과 왕관 낙하 */
  king(E, g, h) {
    const [x, y] = spot(E, g, h, acFar(h, KG.reach)), { src, c } = start(E, g, h, "king"), D = KG;
    F(E, g, h, "king", D.end, { x, y, hx: h.x, hy: h.y, c, snd: "ckGrind:0.45" });
    later(h, D.lift.at, () => { boom(E, g, h, src, x, y, D.r, D.lift.mul, { air: D.lift.air }); snd(E, g, h, "ckHit"); });
    later(h, D.slam.at, () => { boom(E, g, h, src, x, y, D.r, D.slam.mul, { stun: D.slam.stun }); snd(E, g, h, "ckHit"); });
    later(h, D.fall.at, () => {
      const cell = wide(E, h, D.cell);
      each(E, g, h, src, foes(E, g, h, x, y, cell * 2.2).filter((o) => { const a = Math.abs((o.x - x) / cell), b = Math.abs((o.y - y) / E.squash / cell); return Math.max(a, b) > 0.5 && Math.max(a, b) <= 1.55; }), D.fall.mul);
      snd(E, g, h, "ckCrumble");
    });
    later(h, D.crown.at, () => { boom(E, g, h, src, x, y, D.crown.r, D.crown.mul, { stun: 0.5 }); slam(E, g, h, "ckSlam", 0.35); leave(E, h, "king", x, y, c); });
  },
  /* 07 캐슬링 — 처음: 룩 낙하. 다시: 자리 맞바꾸기(무적) · 사이 공간 절단 · 도착 지점 성벽 */
  castle(E, g, h) {
    const s = st(h);
    if (s.castle) return void swap(E, g, h, s);
    if (blocked(E, g, h, "castle")) return;
    const [x, y] = spot(E, g, h, acFar(h, CS.reach));
    if (!E.open(x, y, h.map, h)) return void no(E, g, h, "그 자리에는 놓을 수 없습니다");
    const { src, c } = start(E, g, h, "castle"), D = CS;
    const me = s.castle = { x, y, c, t: D.keep + D.drop.at, at: D.drop.at, map: h.map };
    F(E, g, h, "cdrop", D.drop.at + 0.6, { x, y, c, at: D.drop.at, snd: `ckRush:${D.drop.at - 0.03}` });
    later(h, D.drop.at, () => { boom(E, g, h, src, x, y, D.drop.r, D.drop.mul, { stun: 0.3 }); snd(E, g, h, "ckHit"); me.down = 1; });
  },
  /* 08 앙파상 — 3초 동안 지나온 길에 잔상을 세우고 차례로 벤 뒤 한꺼번에 돌려준다 */
  passant(E, g, h) {
    const s = st(h), D = PS, p = spot(E, g, h, acFar(h, D.reach));
    if (blocked(E, g, h, "passant")) return;
    const list = foes(E, g, h, p[0], p[1], acWide(h, D.r)).slice(0, D.max);
    if (!list.length) return void no(E, g, h, "지울 적이 없습니다");
    const { src, c } = start(E, g, h, "passant");
    const ghosts = list.map((o) => ghostsOf(E, s, o)), T = D.start + D.gap * D.ghosts;
    F(E, g, h, "passant", T + D.wait + D.end, { x: list[0].x, y: list[0].y, hx: h.x, hy: h.y, c, ghosts, type: list.map((o) => o.type || ""), snd: `ckGather:${D.start - 0.04}` });
    for (let i = 0; i < D.ghosts; i++) later(h, D.start + D.gap * i, () => snd(E, g, h, "ckCut"));
    later(h, T + D.wait, () => {
      for (const o of list) if (E.alive(g, h, o, h.map)) {
        hit(E, g, h, src, o, D.mul * D.ghosts);                          // 잔상이 받은 피해를 한꺼번에
        F(E, g, h, "burst", 0.7, { x: o.x, y: o.y, r: D.burst, c });
      }
      snd(E, g, h, "ilGlass"); snd(E, g, h, "ckHit");
      const o = list.find((q) => E.alive(g, h, q, h.map)) || list[0];
      leave(E, h, "pawn", Math.round(o.x), Math.round(o.y), c);
    });
  },
  /* 09 프로모션 — 폰 → 나이트 → 비숍 → 룩 → 여왕 */
  promo(E, g, h) {
    const [ax, ay] = aim(E, g, h, 500), { src, c } = start(E, g, h, "promo"), D = PR, len = wallCut(E, h, ax, ay, acFar(h, D.len));
    const x0 = h.x, y0 = h.y, p1 = off(E, x0, y0, ax, ay, len * 0.5), [x, y] = off(E, x0, y0, ax, ay, len);
    F(E, g, h, "promo", D.end, { x, y, x0, y0, p1, ax, ay, c, snd: `ckGrind:${D.push.to - 0.03}` });
    later(h, D.push.to, () => {
      beam(E, g, h, src, x0, y0, ax, ay, len * 0.5, D.push.w, D.push.mul, (o) => (movable(E, o) ? { kb: [ax, ay, wallCut(E, h, ax, ay, D.push.kb, o.x, o.y)] } : {}));
      snd(E, g, h, "ckHit");
    });
    later(h, D.leap.at, () => { boom(E, g, h, src, x, y, D.leap.r, D.leap.mul, { stun: 0.3 }); snd(E, g, h, "ckHit"); });
    later(h, D.beam.at, () => { boom(E, g, h, src, x, y, D.beam.r, D.beam.mul); snd(E, g, h, "ckRay"); });
    later(h, D.crush.at, () => { boom(E, g, h, src, x, y, D.crush.r, D.crush.mul, { stun: 0.4 }); snd(E, g, h, "ckHit"); });
    D.queen.at.forEach((t) => later(h, t, () => { boom(E, g, h, src, x, y, D.queen.r, D.queen.mul); snd(E, g, h, "ckCut"); }));
    later(h, D.queen.last, () => { boom(E, g, h, src, x, y, D.queen.r, D.queen.lastMul); slam(E, g, h, "ckCross", 0.25); leave(E, h, "queen", x, y, c); });
  },
  /* 10 갬빗 — 남은 기물까지 모두 부숴 검은 구체로. 기물이 많을수록 강하다 */
  gambit(E, g, h) {
    const s = st(h), [x, y] = spot(E, g, h, acFar(h, GB.reach)), { src, c } = start(E, g, h, "gambit"), D = GB;
    const kinds = ["pawn", "knight", "bishop", "rook", "queen", "king"];
    const list = kinds.slice(0, D.n).map((k, i) => { const a = (i / D.n) * TAU - Math.PI / 2; return [...off(E, x, y, Math.cos(a), Math.sin(a), D.ring), k, (c + i) & 1, 0]; });
    for (const p of s.pcs) list.push([p.x, p.y, p.k, p.c, 1]);
    s.pcs = [];
    const n = list.length, T = D.start + D.gap * n + D.wait, R = D.boom.r + D.boom.perR * n;
    F(E, g, h, "gambit", T + D.end, { x, y, c, list, T, r: R, snd: "ckPut" });
    list.forEach(([px, py], i) => later(h, D.start + D.gap * i, () => {
      snd(E, g, h, "ckPut");
      const o = nearest(E, g, h, px, py, D.ring * 2) || nearest(E, g, h, x, y, R);       // 파편은 가장 가까운 적에게
      const q = o ? [Math.round(o.x), Math.round(o.y)] : [x, y];
      F(E, g, h, "shard", 0.4, { x: px, y: py, x1: q[0], y1: q[1], c: list[i][3] });
      later(h, 0.14, () => boom(E, g, h, src, q[0], q[1], D.shardR, D.shard));
    }));
    later(h, T - D.wait, () => snd(E, g, h, `ckGather:${D.wait - D.hush}`));       // 구체가 부풀다가 hush 초 동안 숨을 죽인다
    for (const t of [0.3, 0.2, 0.1]) later(h, T - t, () => { for (const o of foes(E, g, h, x, y, R)) if (!isHero(o)) E.pull(g, o, x, y, D.pull); });
    later(h, T, () => { boom(E, g, h, src, x, y, R, D.boom.mul + D.boom.per * n, { stun: 0.4 }); slam(E, g, h, "ckVoid", 0.35); });
  },
  /* 11 추크츠방 — 6초 동안 무엇을 해도 반격당한다(tickZug) */
  zug(E, g, h) {
    const s = st(h), D = ZG, p = spot(E, g, h, acFar(h, D.reach));
    if (blocked(E, g, h, "zug")) return;
    const list = foes(E, g, h, p[0], p[1], acWide(h, D.r)).slice(0, D.max);
    if (!list.length) return void no(E, g, h, "강요할 적이 없습니다");
    const { src, c } = start(E, g, h, "zug");
    for (const o of list) {
      s.zug = s.zug.filter((z) => z.o !== o);
      s.zug.push({ o, src, c, t: D.dur, x: o.x, y: o.y, still: 0, spd: 0, cd: { move: 0, atk: 0, skill: 0, dash: 0, still: 0 }, used: {}, was: watch(o), map: h.map });
    }
    F(E, g, h, "zug", 1.0, { x: p[0], y: p[1], r: D.r, c, snd: "ncDomain" });
  },
  /* 12 디스커버드 어택 — 나이트가 비키면 뒤의 룩이 쏜다. 비숍 교차 사격, 나이트 내려찍기 */
  disc(E, g, h) {
    const [ax, ay] = aim(E, g, h, acFar(h, DS.len)), { src, c } = start(E, g, h, "disc"), D = DS, px = -ay, py = ax;
    const len = wallCut(E, h, ax, ay, acFar(h, D.len)), first = lane(E, g, h, h.x, h.y, ax, ay, len, D.w).sort((a, b) => gd(E, h.x, h.y, a) - gd(E, h.x, h.y, b))[0];
    const [x, y] = [h.x, h.y], far = Math.max(120, Math.min(len, first ? gd(E, x, y, first) : D.near)), [tx, ty] = off(E, x, y, ax, ay, far);
    F(E, g, h, "disc", D.end, { x, y, ax, ay, len, far, x1: tx, y1: ty, c, snd: "ckGrind:0.3" });
    later(h, D.fire - 0.32, () => snd(E, g, h, "ckGather:0.25"));                    // 포구에 빛이 모이다 끊기고 쏜다
    later(h, D.fire, () => { beam(E, g, h, src, x, y, ax, ay, len, D.w, D.mul, { stun: 0.25 }); slam(E, g, h, "ckCannon", 0.3); });
    later(h, D.cross.at, () => {
      for (const sd of [1, -1]) {
        const b = off(E, tx, ty, px * sd - ax * 0.6, py * sd - ay * 0.6, D.side), [vx, vy, d] = unit(E, b[0], b[1], tx, ty);
        beam(E, g, h, src, b[0], b[1], vx, vy, d * 1.9, D.cross.w, D.cross.mul);
      }
      snd(E, g, h, "ckRay");
    });
    later(h, D.slam.at, () => {
      boom(E, g, h, src, tx, ty, D.slam.r, D.slam.mul, { stun: 0.4 }); snd(E, g, h, "ckHit");
      leave(E, h, "knight", tx, ty, 1); leave(E, h, "rook", x, y, c);
    });
  },
  /* 13 블라인드폴드 — 눈을 가린 동안 평타 키로 자리를 찍고, 다시 누르면 모두 드러난다 */
  blind(E, g, h) {
    const s = st(h);
    if (s.blind) { if (!s.blind.go) reveal(E, g, h, s); return; }
    if (blocked(E, g, h, "blind")) return;
    const { src, c } = start(E, g, h, "blind");
    s.blind = { t: BL.dur, spots: [], src, c, go: 0, map: h.map };
    F(E, g, h, "veil", 0.8, { x: h.x, y: h.y, c, snd: "wbVoidTear" });
  },
  // 블라인드폴드 중 평타 키 — 누를 때마다 한 자리(스킬 칸은 아니다)
  spot(E, g, h) { const s = st(h); if (s.blind && !s.blind.go && h.down <= 0 && !E.locked(h)) placeBlind(E, g, h, s); },
  /* 14 체크메이트 — 네 단계 연출 궁극기 */
  mate(E, g, h) {
    const s = st(h), [x, y] = spot(E, g, h, acFar(h, UL.reach)), { src, c } = start(E, g, h, "mate"), D = UL, cell = acWide(h, D.cell), S = cell * D.n / 2;
    s.throne = D.busy; E.stop(h);
    call(E, g, h, "이것으로 끝이다.", 1.8);
    F(E, g, h, "mate", D.end, { x, y, hx: h.x, hy: h.y, c, snd: `ckGrind:${D.rise.at - 0.03}` });
    const on = () => foes(E, g, h, x, y, S * 1.5).filter((o) => Math.abs(o.x - x) <= S + 20 && Math.abs(o.y - y) / E.squash <= S + 20);
    const row = (d, sd, mul) => each(E, g, h, src, on().filter((o) => { const v = sd ? (o.x - x) : (o.y - y) / E.squash; return Math.abs(v - d) <= D.block.w / 2 + (o.rad || 16) * 0.5; }), mul);
    later(h, D.rise.at, () => { for (const o of on()) { hit(E, g, h, src, o, D.rise.mul); E.cc(g, h, o, { stun: D.rise.stun }); const m = markOf(h, o); m.king = D.king.at - D.rise.at + 0.3; s.seen.add(o); } snd(E, g, h, "ckHit"); });
    // 2단계 — 폰 진군 · 나이트 추격 · 비숍과 룩의 길 막기. 판 밖으로 나가려는 몹은 도로 끌려온다
    for (let i = 0; i < D.march.n; i++) later(h, D.march.from + D.march.gap * i, () => { each(E, g, h, src, on(), D.march.mul); snd(E, g, h, "ckHit"); });
    D.knight.at.forEach((t) => later(h, t, () => { for (const o of on().slice(0, 4)) { F(E, g, h, "tap", 0.6, { x: o.x, y: o.y, c, pc: 1, at: 0.12 }); later(h, 0.12, () => boom(E, g, h, src, o.x, o.y, D.knight.r, D.knight.mul)); } }));
    D.block.at.forEach((t, i) => later(h, t, () => { row(-S + cell / 2, i, D.block.mul); row(S - cell / 2, i, D.block.mul); row(0, i, D.block.mul); snd(E, g, h, "ckRay"); }));
    for (let t = D.army; t < D.king.at; t += 0.2) later(h, t, () => { for (const o of s.seen) if (o.ckMk?.[h.pi]?.king > 0 && !isHero(o) && E.alive(g, h, o, h.map) && Math.max(Math.abs(o.x - x), Math.abs(o.y - y) / E.squash) > S - 40) E.pull(g, o, x, y, 90); });
    // 3단계 — 퀸이 남은 길을 끊고 판이 바깥 줄부터 무너진다
    later(h, D.mark, () => { snd(E, g, h, "ncReap"); });
    for (let i = 0; i < D.cuts.n; i++) later(h, D.cuts.from + D.cuts.gap * i, () => {
      const o = on()[0], q = o ? [Math.round(o.x), Math.round(o.y)] : [x, y], a = (i * 137.5) * Math.PI / 180;
      F(E, g, h, "qcut", 0.5, { x: q[0], y: q[1], a, len: S * 1.7, c: (c + i) & 1, snd: "ckCut" });
      beam(E, g, h, src, ...off(E, q[0], q[1], Math.cos(a), Math.sin(a), -S * 0.85), Math.cos(a), Math.sin(a), S * 1.7, D.cuts.w, D.cuts.mul);
    });
    for (let k = 0; k < 3; k++) later(h, D.fall.from + D.fall.gap * k, () => {
      const R = S - k * cell;
      each(E, g, h, src, on().filter((o) => { const m = Math.max(Math.abs(o.x - x), Math.abs(o.y - y) / E.squash); return m <= R + 10 && m > R - cell; }), D.fall.mul); if (!k) snd(E, g, h, "ckCrumble");
    });
    // 4단계 — 손가락으로 마지막 기물을 밀면 검은 킹이 떨어진다
    later(h, D.still, () => snd(E, g, h, "ckPut"));
    later(h, D.push, () => {
      const o = nearest(E, g, h, x, y, S * 1.4), q = o ? [Math.round(o.x), Math.round(o.y)] : [x, y];
      F(E, g, h, "kfall", D.end - D.push, { x: q[0], y: q[1], bx: x, by: y, at: D.king.at - D.push });
      later(h, D.tip, () => snd(E, g, h, "ckPut"));                              // 마지막 기물이 쓰러지는 「톡」 — 그 뒤 검은 킹이 떨어질 때까지 아무 소리도 없다
      later(h, D.king.at - D.push, () => {
        each(E, g, h, src, on(), D.king.mul, { stun: 0.8 });
        slam(E, g, h, "ckSlam", 0.45);
        leave(E, h, "king", q[0], q[1], 1);
      });
    });
  },
};
const FREE = new Set(["castle", "blind", "spot", "passant", "zug"]);           // 대기 · 막힘을 스스로 본다(다시 누르기 · 대상 필요)

/* ── 판 안에서 꺾이는 빛 — [x, y, 지난 몫 0~1] 점 목록(판 가운데 기준 게임 거리) ── */
export function bounce(S, [fx, fy, dx, dy], n) {
  let x = fx * S, y = fy * S, sum = 0;
  const pts = [[x, y, 0]];
  for (let i = 0; i < n; i++) {
    const tx = dx > 0 ? S - x : S + x, ty = dy > 0 ? S - y : S + y, t = Math.min(tx < 1 ? 1e9 : tx, ty < 1 ? 1e9 : ty);
    x += dx * t; y += dy * t; sum += t;
    pts.push([Math.round(x), Math.round(y), sum]);
    if (Math.abs(Math.abs(x) - S) < 1 && x * dx > 0) dx = -dx;
    if (Math.abs(Math.abs(y) - S) < 1 && y * dy > 0) dy = -dy;
  }
  return pts.map((p) => [Math.round(p[0]), Math.round(p[1]), p[2] / sum]);
}
// 선분 둘이 만나는 곳 — [x, y, 앞 선 몫, 뒤 선 몫] 또는 null
export function meet(a, b, c, d) {
  const rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], k = rx * sy - ry * sx;
  if (Math.abs(k) < 1e-6) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / k, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / k;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? [a[0] + rx * t, a[1] + ry * t, t, u] : null;
}
function crossing([A, B], D) {
  const out = [];
  for (let i = 1; i < A.length; i++) for (let j = 1; j < B.length; j++) {
    const m = meet(A[i - 1], A[i], B[j - 1], B[j]);
    if (!m) continue;
    const at = Math.max(A[i - 1][2] + (A[i][2] - A[i - 1][2]) * m[2], B[j - 1][2] + (B[j][2] - B[j - 1][2]) * m[3]);   // 두 빛이 모두 지난 때
    if (!out.some((q) => Math.hypot(q[0] - m[0], q[1] - m[1]) < 60)) out.push([Math.round(m[0]), Math.round(m[1]), at]);
  }
  return out.slice(0, D.cross.max);
}

/* ── 07 자리 맞바꾸기 ── */
function swap(E, g, h, s) {
  const q = s.castle, D = CS;
  if (!q.down || s.busy > 0 || h.down > 0 || E.locked(h)) return;
  s.castle = null;
  E.stop(h);
  const from = [Math.round(h.x), Math.round(h.y)], to = [q.x, q.y], [ax, ay, len] = unit(E, from[0], from[1], to[0], to[1]), src = makeSrc(E, h, "castle");
  faceAim(h, ax, ay);
  h.inv = Math.max(h.inv || 0, D.inv); s.busy = D.move;                 // 교환하는 동안 무적
  s.move = { t: 0, dur: D.move, from, to };
  call(E, g, h, "교환");
  F(E, g, h, "cswap", D.move + D.wall.at + D.end, { x: from[0], y: from[1], x1: to[0], y1: to[1], c: q.c, move: D.move, wall: D.move + D.wall.at, snd: `ckRush:${D.move - 0.02}` });
  later(h, D.move, () => { beam(E, g, h, src, from[0], from[1], ax, ay, len, D.w, D.cut); snd(E, g, h, "ckCut"); leave(E, h, "rook", from[0], from[1], q.c); });
  later(h, D.move + D.wall.at, () => { boom(E, g, h, src, to[0], to[1], D.wall.r, D.wall.mul, { stun: 0.4 }); slam(E, g, h, "ckSlam", 0.2); });
}

/* ── 08 지나온 길 → 잔상 자리. 거의 안 움직였으면 지금 자리에 겹쳐 세운다(부채꼴로 조금씩 벌린다) ── */
function ghostsOf(E, s, o) {
  const D = PS, H = s.trail.get(o) || [];
  const all = [...H, [o.x, o.y]];
  let len = 0;
  for (let i = 1; i < all.length; i++) len += Math.hypot(all[i][0] - all[i - 1][0], (all[i][1] - all[i - 1][1]) / E.squash);
  if (len < D.still) return Array.from({ length: D.ghosts }, (_, i) => [Math.round(o.x + (i - (D.ghosts - 1) / 2) * 12), Math.round(o.y - Math.abs(i - (D.ghosts - 1) / 2) * 3), 1]);
  return Array.from({ length: D.ghosts }, (_, i) => { const p = all[Math.round((i / (D.ghosts - 1)) * (all.length - 1))]; return [Math.round(p[0]), Math.round(p[1]), 0]; });
}
function record(E, g, h, s) {
  const live = new Set(foes(E, g, h, h.x, h.y, CH.range)), n = Math.round(PS.back / PS.tick);
  for (const o of s.trail.keys()) if (!live.has(o)) s.trail.delete(o);
  for (const o of live) { const H = s.trail.get(o) || []; H.push([o.x, o.y]); if (H.length > n) H.shift(); s.trail.set(o, H); }
}

/* ── 11 추크츠방 — 몹과 사람의 행동을 같은 다섯 가지로 읽는다 ──
   사람: 평타 h.swing 이 새로 섬 · 스킬 h.cast 가 바뀜 · 대쉬가 끝남. 몹: 물기 · 부딪힘 대기가 새로 참 · 기술 준비 · 돌진이 끝남 */
const watch = (o) => (isHero(o) ? { atk: o.swing || 0, cast: o.cast, dash: o.dash > 0 } : { atk: Math.max(o.biteCd || 0, o.bumpCd || 0, o.swing || 0), cast: o.state === "wind" || !!o.hact, dash: o.state === "charge" || o.state === "leap" });
function tickZug(E, g, h, s, dt) {
  const D = ZG;
  s.zug = s.zug.filter((z) => {
    const o = z.o;
    if (z.map !== h.map || !E.alive(g, h, o, h.map)) return false;
    z.t -= dt;
    for (const k in z.cd) z.cd[k] -= dt;
    const dx = o.x - z.x, dy = (o.y - z.y) / E.squash, v = Math.hypot(dx, dy) / Math.max(dt, 1e-3), now = watch(o), was = z.was;
    z.x = o.x; z.y = o.y; z.was = now;
    z.spd += (v - z.spd) * 0.3;
    z.still = z.spd < D.move.spd * 0.4 ? z.still + dt : 0;
    const go = (k, props, fire) => {
      if (z.cd[k] > 0) return;
      const A = D[k];
      z.cd[k] = A.gap; z.used[A.pc] = 1;
      F(E, g, h, "zhit", 0.9, { x: o.x, y: o.y, pc: A.pc, c: z.c, at: D.delay, r: A.r || A.w, len: A.len || 0, ...props, snd: k === "still" ? undefined : "ckPut" });
      const at = [o.x, o.y];
      later(h, D.delay, () => { fire(at, A); if (z.t > 0) snd(E, g, h, "ckHit"); });   // 끝난 뒤에는 마지막 한 방의 무음을 지킨다
      z.c = 1 - z.c;
    };
    const ring = (at, A) => boom(E, g, h, z.src, at[0], at[1], A.r, A.mul);
    if (was.dash && !now.dash) go("dash", {}, ring);
    if (isHero(o) ? now.cast && now.cast !== was.cast && !now.cast.basic : now.cast && !was.cast) go("skill", {}, ring);
    if (now.atk > was.atk + 0.05) go("atk", {}, ring);
    if (z.spd >= D.move.spd && v > 1) {
      const l = Math.hypot(dx, dy) || 1, ax = dx / l, ay = dy / l;       // 가려는 쪽에서 룩이 마주 온다
      go("move", { ax: -ax, ay: -ay }, (at, A) => beam(E, g, h, z.src, ...off(E, at[0], at[1], ax, ay, A.len * 0.6), -ax, -ay, A.len, A.w, A.mul));
    }
    if (z.still >= D.still.wait) go("still", {}, ring);
    if (z.t > 0) return true;
    const kinds = Object.keys(z.used);                                    // 끝 — 나섰던 기물이 한꺼번에
    if (kinds.length) {
      F(E, g, h, "zend", 0.3 + D.end, { x: o.x, y: o.y, kinds, c: z.c, at: 0.3, r: D.last.r, snd: "ckGather:0.2" });
      const src = z.src, x = o.x, y = o.y;
      later(h, 0.3, () => {
        boom(E, g, h, src, x, y, D.last.r, D.last.mul * kinds.length); snd(E, g, h, "ckSlam");
        kinds.slice(0, 3).forEach((k, i) => { const a = (i / 3) * TAU - Math.PI / 2; leave(E, h, k, ...off(E, x, y, Math.cos(a), Math.sin(a), PC.cell * 1.4), i & 1); });
      });
    }
    return false;
  });
}

/* ── 13 자리 찍기 · 드러내기 ── */
function placeBlind(E, g, h, s) {
  const B = s.blind;
  if (B.spots.length >= BL.max) return void no(E, g, h, "더 둘 수 없습니다. 다시 눌러 드러냅니다", WARN);
  const [x, y] = spot(E, g, h, acFar(h, BL.reach)), k = BL.order[B.spots.length % BL.order.length];
  B.spots.push([x, y, k]);
  F(E, g, h, "place", 0.5, { x, y, pc: k, c: (B.c + B.spots.length) & 1, only: h.pi, snd: "ckPut" });
}
const ARMS = { rook: [0, 90, 180, 270], bishop: [45, 135, 225, 315], queen: [0, 45, 90, 135, 180, 225, 270, 315], knight: [], pawn: [225, 315] };
function reveal(E, g, h, s) {
  const B = s.blind, D = BL;
  if (!B.spots.length) placeBlind(E, g, h, s);                            // 한 곳도 안 찍었으면 지금 겨눈 자리에
  B.go = 1;
  const src = B.src, spots = B.spots, warn = E.pvp(g, h) ? D.warn : 0, T = warn + D.wait;
  const arms = spots.map(([x, y, k]) => ARMS[k].map((deg) => { const a = deg * Math.PI / 180; return [Math.cos(a), Math.sin(a), x, y / E.squash]; }));
  const X = [];                                                            // 서로 다른 기물의 길이 엇갈린 곳
  for (let i = 0; i < arms.length; i++) for (let j = i + 1; j < arms.length; j++) for (const a of arms[i]) for (const b of arms[j]) {
    const m = meet([a[2], a[3]], [a[2] + a[0] * D.arm, a[3] + a[1] * D.arm], [b[2], b[3]], [b[2] + b[0] * D.arm, b[3] + b[1] * D.arm]);
    if (m && X.length < D.collapse.max && !X.some((q) => Math.hypot(q[0] - m[0], q[1] - m[1] * E.squash) < 80)) X.push([Math.round(m[0]), Math.round(m[1] * E.squash)]);
  }
  const last = T + D.gap * (spots.length - 1), life = last + D.collapse.at + D.end;
  call(E, g, h, "공개");
  F(E, g, h, "blind", life, { x: Math.round(spots.reduce((v, q) => v + q[0], 0) / spots.length), y: Math.round(spots.reduce((v, q) => v + q[1], 0) / spots.length), spots, X, warn, T, c: B.c, snd: "ckGather:0.12" });
  spots.forEach(([x, y], i) => later(h, T + D.gap * i, () => {
    boom(E, g, h, src, x, y, D.r, D.mul);
    const got = new Set();
    for (const a of arms[i]) for (const o of lane(E, g, h, x, y, a[0], a[1], D.arm, D.w)) got.add(o);
    each(E, g, h, src, got, D.line);
    snd(E, g, h, "ckHit");
    leave(E, h, spots[i][2], x, y, (B.c + i) & 1);
  }));
  later(h, last + D.collapse.at, () => { for (const [x, y] of X) boom(E, g, h, src, x, y, D.collapse.r, D.collapse.mul); if (X.length) { snd(E, g, h, "ilGlass"); snd(E, g, h, "ckVoid"); }; });
  later(h, T, () => { s.blind = null; });
}

export function checkmaterInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !checkmaterOn(h) || req.op !== "use" || !Object.hasOwn(SK, req.s)) return false;
  const lock = hjLockOf(h, CHECKMATER_ID, req.s);       // 직업 레벨 · 연마로 연다(12월 31일)
  if (lock) { no(E, g, h, lock); return false; }
  if (!FREE.has(req.s) && blocked(E, g, h, req.s)) return false;
  SK[req.s](E, g, h);
  return false;
}

/* ── 시간 ── */
export function tickCheckmater(E, g, h, dt) {
  if (!checkmaterOn(h)) { if (h.ckm) drop(h); return; }
  const s = st(h);
  h.ckv = null;                                                          // 판정하는 쪽은 스냅샷 값을 쓰지 않는다(손님이 방장이 된 뒤)
  if (s.map !== h.map) { checkmaterDown(h); s.map = h.map; s.pcs = []; s.trail.clear(); }   // 맵을 옮겼다 — 남은 기물도 두고 온다
  s.clk += dt; s.sq = E.squash;
  for (const k in s.cd) s.cd[k] = E.cdOff(g, h) ? 0 : Math.max(0, s.cd[k] - dt);
  s.busy = Math.max(0, s.busy - dt); s.throne = Math.max(0, s.throne - dt);
  if (s.move) {
    const m = s.move, u = Math.min(1, (m.t += dt) / m.dur);
    h.x = m.from[0] + (m.to[0] - m.from[0]) * u; h.y = m.from[1] + (m.to[1] - m.from[1]) * u;
    if (u >= 1) { s.move = null; E.keep(h, h.map); }
  }
  if (s.castle && ((s.castle.t -= dt) <= 0 || s.castle.map !== h.map)) {
    if (s.castle.map === h.map) leave(E, h, "rook", s.castle.x, s.castle.y, s.castle.c);   // 교환하지 않으면 룩만 남는다
    s.castle = null;
  }
  if (s.blind && !s.blind.go) { s.blind.t -= dt; if (s.blind.map !== h.map) s.blind = null; else if (s.blind.t <= 0) reveal(E, g, h, s); }
  for (const p of s.pcs) { p.t -= dt; p.age += dt; }
  s.pcs = s.pcs.filter((p) => p.t > 0);
  const q = s.q; s.q = [];
  for (const e of q) { if (e.map !== h.map) continue; e.t -= dt; if (e.t <= 1e-6) e.fn(); else s.q.push(e); }
  if (h.ckm !== s) return;
  tickZug(E, g, h, s, dt);
  if ((s.trailT -= dt) <= 0) { s.trailT = PS.tick; record(E, g, h, s); }
  if ((s.scan -= dt) <= 0) { s.scan = CH.scan; scanCheck(E, g, h, s); }
  for (const o of s.seen) {
    const m = o.ckMk?.[h.pi];
    if (!m || o.map !== h.map || !E.alive(g, h, o, h.map)) { if (o.ckMk) delete o.ckMk[h.pi]; s.seen.delete(o); continue; }
    const had = m.t > 0;
    m.gap = Math.max(0, m.gap - dt); m.mg = Math.max(0, m.mg - dt); m.t = Math.max(0, m.t - dt); m.king = Math.max(0, m.king - dt);
    if (had && !m.t) { m.gap = CH.gap; m.by.clear(); }
    if (!m.t && !m.gap && !m.mg && !m.king) { delete o.ckMk[h.pi]; s.seen.delete(o); }
  }
}
function drop(h) { for (const o of h.ckm.seen) if (o.ckMk) delete o.ckMk[h.pi]; h.ckm = null; }
// 쓰러짐 — 예약한 타격 · 지정 · 제압을 모두 걷는다. 대기와 남은 기물은 둔다
export function checkmaterDown(h) { const s = h.ckm; if (s) Object.assign(s, { q: [], zug: [], blind: null, castle: null, move: null, busy: 0, throne: 0 }); }
/* ── 화면 값 — 판정하는 쪽은 h.ckm, 손님은 h.ckv(같은 모양) ── */
export const ckSeen = (h) => (h && (h.ckm || h.ckv)) || null;
// 시전 · 왕좌에 앉은 동안 걷지 않는다(손님의 먼저 걷기도 같은 값을 본다)
export const checkmaterSpd = (h) => (ckSeen(h)?.busy > 0 && checkmaterLook(h) ? 0 : 1);
export const checkmaterTake = (h) => (h && h.ckm && checkmaterOn(h) && h.ckm.throne > 0 ? UL.take : 1);
export function checkmaterView(h) {
  if (!checkmaterLook(h)) return null;
  const s = ckSeen(h), J = h.ckm || !h.ckv ? jobOf(h) : h.ckv;
  return { lv: J.lv, xp: J.xp, tr: J.tr, free: !!h.bag?.hj?.trial, cd: s ? { ...s.cd } : { ...NO_CD }, c: s ? s.c : 0, pcs: s ? s.pcs.length : 0, castle: s?.castle ? s.castle.t : 0, throne: s ? s.throne : 0,
    blind: s?.blind ? { t: s.blind.t, n: s.blind.spots.length, go: s.blind.go } : null, zug: s ? s.zug.reduce((v, z) => Math.max(v, z.t), 0) : 0 };
}
// 내 체크에 걸린 대상 [{ o, king }] — 표식 그림용
export function checkmaterMarks(g, h) {
  if (h?.ckm) return [...h.ckm.seen].flatMap((o) => { const m = o.ckMk?.[h.pi]; return m && (m.t > 0 || m.king > 0) ? [{ o, king: m.king > 0 }] : []; });
  return (h?.ckv?.marks || []).flatMap(([hero, id, king]) => { const o = hero ? g.heroes[id] : g.mobs.find((m) => m.id === id); return o ? [{ o, king: !!king }] : []; });
}

/* ── 스냅샷 — 영웅 줄 80. 칸은 뒤에만 더한다:
   [버전 1, 직업 레벨, 경험치, 연마 [[레벨, 경험치] × 3], 대기 14칸(CK_SLOTS 차례), 흑백, 시전 남음, 왕좌 남음, 룩 [x, y, 흑백, 남음, 떨어짐] | 0,
    눈가림 [남음, 흑백, 공개, 자리 [[x, y, 기물]…]] | 0, 강요된 패배 남음, 남은 기물 [[종류, x, y, 흑백, 남음, 나이]…], 체크 [[사람 1 · 몹 0, 번호, 킹]…]] ── */
const KINDS = Object.keys(CK_PIECE_NAMES), r2 = (v) => Math.round((v || 0) * 100) / 100;
export function packCheckmater(h) {
  if (!checkmaterOn(h)) return 0;
  const J = jobOf(h), s = st(h), C = s.castle, B = s.blind;
  return [1, J.lv, J.xp, J.tr, CK_SLOTS.map((q) => r2(s.cd[q.s])), s.c, r2(s.busy), r2(s.throne), C ? [C.x, C.y, C.c, r2(C.t), C.down ? 1 : 0] : 0,
    B ? [r2(B.t), B.c, B.go, B.spots] : 0, r2(checkmaterView(h).zug), s.pcs.map((p) => [KINDS.indexOf(p.k), p.x, p.y, p.c, r2(p.t), r2(p.age)]),
    checkmaterMarks(null, h).map(({ o, king }) => [isHero(o) ? 1 : 0, isHero(o) ? o.pi : o.id, king ? 1 : 0])];
}
export function applyCheckmater(h, a) {
  if (!Array.isArray(a) || a[0] !== 1) { h.ckv = null; return; }          // 누락 · 0 · 모르는 버전 — 표시 상태를 지운다
  const list = (v) => (Array.isArray(v) ? v.filter(Array.isArray) : []), C = a[8], B = a[9], cd = Array.isArray(a[4]) ? a[4] : [];
  h.ckv = { ...cleanCkJob({ lv: a[1], xp: a[2], tr: a[3] }), cd: Object.fromEntries(CK_SLOTS.map((q, i) => [q.s, +cd[i] || 0])), c: a[5] ? 1 : 0, busy: +a[6] || 0, throne: +a[7] || 0,
    castle: Array.isArray(C) ? { x: C[0], y: C[1], c: C[2], t: C[3], down: C[4] } : null, blind: Array.isArray(B) ? { t: B[0], c: B[1], go: B[2], spots: list(B[3]) } : null,
    zug: a[10] > 0 ? [{ t: +a[10] }] : [], pcs: list(a[11]).filter((p) => KINDS[p[0]]).map((p) => ({ k: KINDS[p[0]], x: p[1], y: p[2], c: p[3], t: p[4], age: p[5] })), marks: list(a[12]) };
}
