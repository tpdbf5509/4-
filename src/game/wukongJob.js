/* ── 히든 직업 WUKONG 013(제천대성) 판정 — 평타 3타 · 스킬 12종 · 대소여의 · 분노(12월 30일 사용자 기획서 v2.0, 같은 날 실제 게임) ─────────────
   수치는 wukongData.js. 여기서는 셈만 하고, 화면은 연출(fx sk_wk_*)과 h.wk 상태(wukongArt.js)만 그린다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "wukong", jobs: { wukong: { lv, xp, tr } }, version: 1 }.
   상태 h.wk — 대기 · 분노 · 봉 형태 · 지금 하는 기술 act(한 번에 하나) · 예약 q · 이동 move. 저장하지 않는다.
   분노 단계는 기술을 처음 누른 때의 값(src.rage)이 후속타까지 간다. 자리 셈은 checkmaterJob.js, 엔진 E 는 rpg.js leviathanEngine 을 함께 쓴다.
   손님 화면은 스냅샷 값 h.wkv(영웅 줄 81, packWukong)를 같은 꼴로 읽고, 스냅샷 사이의 시간은 wukongVisual 이 흘린다. */
import { hjLockOf } from "./hiddenLock.js";
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";
import { faceAim } from "./faceDir.js";
import { JOB_TUNE } from "./jobTuneData.js";
import { gd, off, unit, foes, lane, wallCut, nearest, aim, spot } from "./checkmaterJob.js";
import { WUKONG, WUKONG_ID, WK_RAGE as RG, WK_DEF, WK_FORMS, WK_BASIC as BA, WK_SKILLS, WK_POLE as PO, WK_COMBO as CO, WK_SLAB as SL, WK_WHIRL as WH, WK_CHASE as CH,
  WK_COUNTER as CT, WK_CLOUD as CL, WK_CLONE as CN, WK_PILLAR as PI, WK_HEAVY as HV, WK_SKY as SK, WK_ULT as UL, WK_FORM as FM, WK_FORCE as FC, WK_JOB as JB, WK_TRAIN_NAMES, WK_TRAIN_OF, WK_SLOTS, WUKONG_NAME, wkTier, wkDmgMul } from "./wukongData.js";
import { acFar, acFarOf, acSwing } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const DIM = "#c9c0a8", WARN = "#f0dcb4", GOLD = "#e8c874", TAU = Math.PI * 2;

export const wukongOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === WUKONG_ID && h.bag.hj.jobs?.[WUKONG_ID] && (WUKONG.live || h.map === "sandbox"));

// 그림 — 손님 화면은 스냅샷 값(h.wkv)
export const wukongLook = (h) => !!h && (!!h.wkv || wukongOn(h));

const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
// 저장 칸 { lv, xp, tr } — 체크메이터 cleanCkJob 과 같은 꼴
export const wkJobNeed = (lv) => JB.xp.base + JB.xp.per * lv;
export const wkTrainNeed = (l) => JB.train.base + JB.train.per * l;
export function cleanWkJob(d) {
  d = d && typeof d === "object" ? d : {};
  const lv = clampN(d.lv, 1, JB.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0], l = clampN(q[0], 0, JB.train.max);
    return [l, l >= JB.train.max ? 0 : clampN(q[1], 0, wkTrainNeed(l) - 1)];
  });
  return { lv, xp: lv >= JB.maxLv ? 0 : clampN(d.xp, 0, wkJobNeed(lv) - 1), tr };
}
const jobOf = (h) => { const J = h.bag.hj.jobs[WUKONG_ID]; if (!Array.isArray(J.tr) || !Number.isFinite(J.xp)) Object.assign(J, cleanWkJob(J)); return J; };

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다 */
export function unlockWukong(h, opt = {}) {
  const old = h.bag.hj?.jobs || {};
  h.bag.hj = { active: WUKONG_ID, jobs: { ...old, [WUKONG_ID]: cleanWkJob({ ...cleanWkJob(old[WUKONG_ID]), ...(opt.lv ? { lv: opt.lv, xp: 0 } : {}), ...(opt.tr ? { tr: opt.tr } : {}) }) }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null; h.ks = null; h.ksv = null; h.dc = null; h.dcv = null; h.wm = null; h.wmv = null; h.ckm = null; h.ckv = null;
  if (h.bag.bd?.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null; h.bag.e = 0; h.wk = null; h.wkv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export function dropWukong(h) {
  if (h.bag?.hj?.active !== WUKONG_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  h.wk = null; h.wkv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 직업 경험치 · 연마 — 체크메이터 jobXp · trainXp 와 같은 꼴. 1분에 직업 경험치 120 까지 ── */
const grew = (E, g, h, text, up) => { h.bag.v = (h.bag.v || 0) + 1; E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - (up ? 140 : 160), text, color: GOLD, t: 1.4, life: 1.4, who: h.pi, ...(up ? { snd: "lvup" } : {}) }); };
function jobXp(E, g, h, n) {
  if (!wukongOn(h)) return;
  const J = jobOf(h), s = st(h);
  if (J.lv >= JB.maxLv) return;
  if (!s.xm || (g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
  n = Math.min(n, JB.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n * growMul(h);
  const was = J.lv;
  while (J.lv < JB.maxLv && J.xp >= wkJobNeed(J.lv)) { J.xp -= wkJobNeed(J.lv); J.lv += 1; }
  if (J.lv >= JB.maxLv) J.xp = 0;
  if (J.lv > was) grew(E, g, h, `${WUKONG_NAME} 직업 레벨 ${J.lv}`, 1);
}
function trainXp(E, g, h, i) {
  const q = jobOf(h).tr[i];
  if (!q || q[0] >= JB.train.max) return;
  const was = q[0];
  q[1] += JB.train.cast * growMul(h);
  while (q[0] < JB.train.max && q[1] >= wkTrainNeed(q[0])) { q[1] -= wkTrainNeed(q[0]); q[0] += 1; }
  if (q[0] >= JB.train.max) q[1] = 0;
  if (q[0] > was) grew(E, g, h, `${WK_TRAIN_NAMES[i]} ${q[0]}`);
}
// 처치 — 직업 경험치(허수아비 제외). 일반 몹 1 · 사냥터 보스 10 · 던전 · 토벌 20
export function wukongKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) jobXp(E, g, h, n);
}

const NO_CD = { ...Object.fromEntries(Object.keys(WK_SKILLS).map((k) => [k, 0])), atk: 0 };   // form — 전환 · atk — 대소여의 공격
const st = (h) => h.wk || (h.wk = { map: h.map, cd: { ...NO_CD }, rage: 0, maxT: 0, calm: 0, form: 0, fk: null, act: null, q: [], move: null, air: 0,
  step: 0, stepT: 0, swing: 0, mv: [1, 0], px: h.x, py: h.y, slides: [], homes: new Set() });

/* ── 분노 ── */
export function wukongRage(h, n) {
  const s = st(h);
  if (s.maxT > 0 || !(n > 0)) return;            // 100 인 동안에는 더 쌓거나 늘리지 못한다
  s.calm = 0; s.rage = Math.min(RG.max, s.rage + n);
  if (s.rage >= RG.max - 1e-6) { s.rage = RG.max; s.maxT = RG.hold; }
}
// 실제로 깎인 체력만큼(rpg.js hurtHero 가 보호막 · 감소를 모두 거친 뒤 부른다). 체력 소모(drain)는 부르지 않는다
export function wukongHurt(h, lost) { if (wukongOn(h) && lost > 0) { st(h).calm = 0; wukongRage(h, lost / (h.max || 1) * RG.gain); } }
export const wukongFill = (h) => { if (wukongOn(h)) { const s = st(h); s.rage = RG.max; s.maxT = RG.hold; } };   // 훈련장 「스택 가득」
const makeSrc = (E, h, basic) => { const s = st(h), tier = wkTier(s.rage), k = basic ? "basic" : s.act?.k; return { k, cast: Object.assign(E.cast(h, basic ? "basic" : s.act?.k === "ult" ? "ult" : "wk"), { k }), basic, rage: s.rage, tier, base: E.base(h) * (1 + RG.tiers[tier][1]) * wkDmgMul(jobOf(h), k) }; };
const mad = (src, D) => src.rage >= D.rage;       // 강화 조건 — 처음 누른 때의 분노
// 기본 방어력 80% — 바탕 직업의 기본 감소를 걷고 근접 직업(검사) 감소로 다시 센다
export const wukongTake = (h) => (h && h.wk && wukongOn(h) ? (1 - JOB_TUNE.warrior.cut) / (h.job === "warrior" ? 1 - JOB_TUNE.warrior.cut : 1) / WK_DEF : 1);

/* ── 도움 함수 ── */
const say = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color: GOLD, who: h.pi, t: 0.8, life: 0.8 });
const F = (E, g, h, kind, life, o = {}) => E.fx(g, h.map, { kind: `sk_wk_${kind}`, pi: h.pi, by: h.pi, t: life, life, ...o });
const snd = (E, g, h, s, kick) => E.fx(g, h.map, { kind: "sound", t: 0.2, life: 0.2, snd: s, ...(kick ? { kick, kickBy: h.pi } : {}) });
const isHero = (o) => !o.type;
const later = (h, t, fn) => st(h).q.push({ t, map: h.map, fn });
const halt = (g, h, sec) => { if (h.pi === g.mySeat && h.map === "sandbox") g.halt = sec; };   // 마지막 타의 짧은 정지 — 연습장 루프만 읽는다
const at = (A, k, T, fn) => { if (!A.on[k] && A.t >= T - 1e-6) { A.on[k] = 1; fn(); } };
const cone = (E, g, h, x, y, ax, ay, r, half, core = 40) => foes(E, g, h, x, y, wide(E, h, r)).filter((o) => { const [dx, dy, d] = unit(E, x, y, o.x, o.y); return d <= core || dx * ax + dy * ay >= Math.cos(half); });
const pathOf = (E, h, x, y, ax, ay, len) => wallCut(E, h, ax, ay, len, x, y);

function hit(E, g, h, src, o, mul) {
  const prev = h.cast; h.cast = src.cast;
  try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * mul); } finally { h.cast = prev; }
  if (!src.tx && o.type !== "dummy") { src.tx = 1; trainXp(E, g, h, WK_TRAIN_OF[src.k]); }   // 시전당 한 번 · 허수아비는 연마를 주지 않는다
  st(h).calm = 0;
  F(E, g, h, "hit", 0.3, { x: o.x, y: o.y, tier: src.tier, soft: h.wk?.act?.k === "ult" ? 1 : 0 });
}
// 무리를 친다 — seen 을 주면 그 묶음에서 한 번만
function each(E, g, h, src, list, mul, cc, seen) {
  let n = 0;
  for (const o of list) { if (seen) { if (seen.has(o)) continue; seen.add(o); } hit(E, g, h, src, o, mul); n++; if (cc) crowd(E, g, h, o, cc); }
  return n;
}
const boom = (E, g, h, src, x, y, r, mul, cc, seen) => each(E, g, h, src, foes(E, g, h, x, y, wide(E, h, r)), mul, cc, seen);

/* ── 강제 이동 — 사람은 이어서 cap 초까지, 그 뒤 imm 초 면역 · 보스는 제자리 · 연습장 허수아비는 밀렸다가 돌아온다 ── */
export function wukongForce(g, o, sec) {          // 이 강제 이동을 걸어도 되는가(사람만 센다)
  if (!isHero(o)) return true;
  const t = g.t || 0, f = o.wkForce || (o.wkForce = { sum: 0, last: -9, imm: -9 });
  if (t < f.imm) return false;
  if (t - f.last > FC.keep) f.sum = 0;
  if (f.sum + sec > FC.cap + 1e-6) { f.imm = t + FC.imm; f.sum = 0; return false; }
  f.sum += sec; f.last = t;
  return true;
}
function crowd(E, g, h, o, c) {
  if (c.air && !wukongForce(g, o, c.air)) c = { ...c, air: 0 };
  E.cc(g, h, o, c);
}
const dummyMove = (E, h, o) => E.dummy(o) && h.map === "sandbox";
// 순간 끌기 · 밀기 — 매 틱 자리로 옮긴다(봉 끝에 걸린 적 · 회전에 끌리는 적)
function carry(E, g, h, o, x, y) {
  if (E.boss(o)) return;
  if (isHero(o)) { const [ax, ay, d] = unit(E, o.x, o.y, x, y); if (d > 12 && wukongForce(g, o, E.kbTime)) E.cc(g, h, o, { kb: [ax, ay, Math.min(d, 60)] }); return; }
  if (E.dummy(o)) { if (!dummyMove(E, h, o)) return; home(h, o); }
  o.x = x; o.y = y; E.keep(o, h.map);
  if (!E.dummy(o)) o.stun = Math.max(o.stun || 0, 0.12);
}
function home(h, o) { const s = st(h); if (!o.wkHome) o.wkHome = [o.x, o.y]; o.wkBack = 1.6; s.homes.add(o); }
// 날려 보낸다 — 닿을 자리를 돌려준다(이동 면역이면 제자리)
function shove(E, g, h, o, ax, ay, d) {
  d = pathOf(E, h, o.x, o.y, ax, ay, d);
  const to = { x: o.x + ax * d, y: o.y + ay * d * E.squash };
  E.keep(to, h.map);
  if (E.boss(o) || !wukongForce(g, o, E.kbTime)) return [o.x, o.y];
  if (E.dummy(o)) { if (!dummyMove(E, h, o)) return [o.x, o.y]; home(h, o); const S = st(h).slides; S.splice(0, S.length, ...S.filter((q) => q.o !== o), { o, t: 0, from: [o.x, o.y], to: [to.x, to.y] }); }
  else { const [bx, by, l] = unit(E, o.x, o.y, to.x, to.y); if (l > 1) E.cc(g, h, o, { kb: [bx, by, l] }); }
  return [to.x, to.y];
}
function tickSlides(s, dt) {
  s.slides = s.slides.filter((q) => { const u = Math.min(1, (q.t += dt) / 0.2), e = 1 - (1 - u) ** 2; q.o.x = q.from[0] + (q.to[0] - q.from[0]) * e; q.o.y = q.from[1] + (q.to[1] - q.from[1]) * e; return u < 1; });
  for (const o of s.homes) if ((o.wkBack -= dt) <= 0) {
    const k = Math.min(1, dt * 7); o.x += (o.wkHome[0] - o.x) * k; o.y += (o.wkHome[1] - o.y) * k;
    if (Math.hypot(o.x - o.wkHome[0], o.y - o.wkHome[1]) < 2) { [o.x, o.y] = o.wkHome; o.wkHome = null; s.homes.delete(o); }
  }
}

/* ── 본체 이동 — 막힌 곳 앞에서 멈춘다. air 도착 높이 · arc 사이에 솟는 높이(그림만 뜬다) ── */
function glide(E, h, x, y, dur, { air = 0, arc = 0 } = {}) {
  const s = st(h), [ax, ay, d] = unit(E, h.x, h.y, x, y), to = { x, y };
  if (d > 1) { const l = pathOf(E, h, h.x, h.y, ax, ay, d); [to.x, to.y] = off(E, h.x, h.y, ax, ay, l); }
  E.keep(to, h.map);
  s.move = { t: 0, dur, from: [h.x, h.y], to: [to.x, to.y], a0: s.air, a1: air, arc };
}
// 다시 겨눈 쪽 — 포인터(시전 뒤 들어온 것) · 누르고 있는 걷기 키 · 처음 방향 차례. (x, y) 는 재는 자리
function steer(E, h, A, x = h.x, y = h.y) {
  if (A.pt) { const [ax, ay, d] = unit(E, x, y, A.pt[0], A.pt[1]); if (d > 8) return [ax, ay]; }
  const H = h.hold || [], dx = (H.includes("right") ? 1 : 0) - (H.includes("left") ? 1 : 0), dy = (H.includes("down") ? 1 : 0) - (H.includes("up") ? 1 : 0), l = Math.hypot(dx, dy);
  return l ? [dx / l, dy / l] : [A.ax, A.ay];
}
const turn = (E, h, A) => { [A.ax, A.ay] = steer(E, h, A); faceAim(h, A.ax, A.ay); };
const front = (E, h, A, d) => off(E, h.x, h.y, A.ax, A.ay, pathOf(E, h, h.x, h.y, A.ax, A.ay, d));
const again = (A) => { const v = A.again; A.again = 0; return v; };

/* ── 시전 ── */
function blocked(E, g, h, k) {
  const s = st(h);
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") say(E, g, h, w); return true; }
  if (s.act) return true;
  if (s.cd[k] > 0) { say(E, g, h, `${k === "atk" ? FM[WK_FORMS[s.form].id].name : WK_SKILLS[k].name} ${Math.ceil(s.cd[k])}초`, WARN); return true; }
  return false;
}
function begin(E, g, h, k, reach, more = {}) {
  const s = st(h), D = WK_SKILLS[k], [ax, ay] = aim(E, g, h, acFar(h, reach));
  const A = s.act = { k, id: (s.n = ((s.n || 0) + 1) % 1000), t: 0, ax, ay, on: {}, root: 1, pt: null, seen: new Set(), ...more };
  A.src = makeSrc(E, h); s.fk = null; s.step = 0;
  s.cd[k === "form" ? "atk" : k] = k === "form" ? FM.atkCd : D.cd;
  call(E, g, h, k === "form" ? FM[A.f].name : D.name);
  return A;
}
const done = (h) => { const s = st(h); s.act = null; if (s.air) s.move ||= { t: 0, dur: 0.12, from: [h.x, h.y], to: [h.x, h.y], a0: s.air, a1: 0, arc: 0 }; };
const smash = (E, g, h, A, x, y, r, life = 0.7, o = {}) => F(E, g, h, "smash", life, { x, y, r, tier: A.src.tier, ...o });

/* 스킬 — cast 는 처음 누름, tick 은 매 순간(A.t 는 시전 뒤 시간). A.again 은 다시 누름, A.up 은 뗌 */
const S = {
  /* 01 여의만봉 — 봉 그림자가 부챗살로 찌르고, 하나로 모인 봉을 용이 감고 달려 나간다. 다시 누르면 바로 모은다 */
  pole: {
    cast(E, g, h) { const A = begin(E, g, h, "pole", PO.len); A.max = pathOf(E, h, h.x, h.y, A.ax, A.ay, acFar(h, PO.len)); snd(E, g, h, "ckRush:0.08"); },
    tick(E, g, h, s, A) {
      const J = PO.jab, X = PO.thrust;
      if (A.T === undefined && (again(A) || A.t >= PO.auto)) { A.T = A.t; F(E, g, h, "dragon", 0.7, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: A.max, tier: A.src.tier }); snd(E, g, h, `ckRush:${X.at}`); }
      J.at.forEach((t0, i) => at(A, `j${i}`, A.T === undefined ? t0 : 0, () => { if (each(E, g, h, A.src, cone(E, g, h, h.x, h.y, A.ax, A.ay, J.r, J.half), J.mul)) snd(E, g, h, "ckCut"); }));
      if (A.T === undefined) return;
      at(A, "thrust", A.T + X.at, () => {
        const list = lane(E, g, h, h.x, h.y, A.ax, A.ay, A.max, PO.w);
        for (const o of list) { hit(E, g, h, A.src, o, X.mul); shove(E, g, h, o, A.ax, A.ay, X.kb); }
        snd(E, g, h, "ckSlam", 0.1); halt(g, h, 0.05);
      });
      if (mad(A.src, PO.back)) at(A, "back", A.T + X.at + PO.back.at, () => { each(E, g, h, A.src, lane(E, g, h, h.x, h.y, A.ax, A.ay, A.max + X.kb, PO.w), PO.back.mul); F(E, g, h, "lash", 0.3, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: A.max, tier: A.src.tier }); snd(E, g, h, "ckCut"); });
      if (A.t >= A.T + PO.end) done(h);
    },
  },
  /* 02 칠십이변 — 매로 스쳐 지나고 · 호랑이로 덮쳐 띄우고 · 거원이 되어 두 주먹으로 내리찍는다. 처음 문 적을 쫓되 방향을 고르면 그쪽으로 간다 */
  combo: {
    cast(E, g, h) {
      const A = begin(E, g, h, "combo", CO.tiger.reach), D = acFarOf(h, CO.hawk), o = lane(E, g, h, h.x, h.y, A.ax, A.ay, D.len, D.w).sort((a, b) => gd(E, h.x, h.y, a) - gd(E, h.x, h.y, b))[0];
      A.to = o || null; F(E, g, h, "morph", 0.45, { x: h.x, y: h.y, tier: A.src.tier });
      glide(E, h, ...front(E, h, A, o ? Math.max(0, Math.min(D.len, gd(E, h.x, h.y, o) - 45)) : D.len), D.at, { arc: 16 }); snd(E, g, h, "ckRush:0.15");
    },
    tick(E, g, h, s, A) {
      const { hawk: D, tiger: R, ape: M, spike: K } = acFarOf(h, CO);
      // 갈 자리 — 직접 고른 방향이 먼저, 아니면 쫓던 적, 없으면 가까운 적
      const pick = (reach) => {
        const free = A.pt || (h.hold || []).length; if (free) { turn(E, h, A); return null; }
        const live = A.to && foes(E, g, h, h.x, h.y, wide(E, h, reach)).includes(A.to), o = A.to = live ? A.to : nearest(E, g, h, h.x, h.y, reach) || null;
        if (o) { const [ax, ay, d] = unit(E, h.x, h.y, o.x, o.y); if (d > 1) [A.ax, A.ay] = [ax, ay]; faceAim(h, A.ax, A.ay); }
        return o;
      };
      at(A, "hawk", D.at, () => { const list = lane(E, g, h, ...off(E, h.x, h.y, A.ax, A.ay, -D.len * 0.6), A.ax, A.ay, D.len * 1.2, D.w); if (each(E, g, h, A.src, list, D.mul)) snd(E, g, h, "ckCut"); A.to ||= list[0] || null; });
      at(A, "leap", R.from, () => { const o = pick(R.reach); F(E, g, h, "morph", 0.4, { x: h.x, y: h.y, tier: A.src.tier }); glide(E, h, ...front(E, h, A, o ? Math.max(0, gd(E, h.x, h.y, o) - 45) : 90), R.at - R.from, { arc: 34 }); snd(E, g, h, "ckGrind:0.1"); });
      at(A, "tiger", R.at, () => { const [x, y] = front(E, h, A, 45), n = boom(E, g, h, A.src, x, y, R.r, R.mul, { air: R.air }); F(E, g, h, "claw", 0.4, { x, y, ax: A.ax, ay: A.ay, tier: A.src.tier }); if (n) { snd(E, g, h, "ckHit"); halt(g, h, 0.03); } });
      at(A, "grow", M.from, () => {
        const o = pick(R.reach); [A.x, A.y] = o && gd(E, h.x, h.y, o) < R.reach ? [o.x, o.y] : front(E, h, A, M.d); A.sx = A.x < h.x - 1 || (Math.abs(A.x - h.x) <= 1 && A.ax < 0) ? -1 : 1;
        F(E, g, h, "morph", 0.5, { x: A.x - A.sx * 85, y: A.y, big: 1, tier: A.src.tier }); glide(E, h, A.x - A.sx * 85, A.y, 0.16); snd(E, g, h, `ckRush:${M.at - M.from - 0.03}`);
      });
      at(A, "ape", M.at, () => {
        const seen = new Set(), [ax, ay] = [A.ax, A.ay];
        boom(E, g, h, A.src, A.x, A.y, M.r, M.mul, { stun: M.stun }, seen); smash(E, g, h, A, A.x, A.y, M.r, 0.7, { fist: 1 }); snd(E, g, h, "ckSlam", 0.16); halt(g, h, 0.07);
        if (mad(A.src, K)) { const len = pathOf(E, h, A.x, A.y, ax, ay, K.len - M.d); each(E, g, h, A.src, lane(E, g, h, A.x, A.y, ax, ay, len, K.w), K.mul, { air: 0.4 }, seen); F(E, g, h, "spike", 0.55, { x: A.x, y: A.y, ax, ay, len, tier: A.src.tier }); }
      });
      if (A.t >= CO.end) done(h);
    },
  },
  /* 03 오행산 — 다섯 봉우리 산을 떨어뜨려 누르고, 뛰어올라 봉으로 깨부순다. 다시 누르면 바로 깬다 */
  slab: {
    cast(E, g, h) { const p = spot(E, g, h, acFar(h, SL.reach)), A = begin(E, g, h, "slab", SL.reach); [A.x, A.y] = p; snd(E, g, h, `ckRush:${SL.drop.at - 0.03}`); },
    tick(E, g, h, s, A) {
      const L = SL.drop, D = SL.smash;
      at(A, "drop", L.at, () => { boom(E, g, h, A.src, A.x, A.y, L.r, L.mul, { stun: L.stun }); F(E, g, h, "crack", 0.9, { x: A.x, y: A.y, r: L.r * 0.9, tier: A.src.tier }); snd(E, g, h, "ckSlam", 0.14); halt(g, h, 0.05); });
      if (A.T === undefined) {
        if ((A.again && A.t >= SL.early) || A.t >= SL.auto) {
          A.again = 0; A.T = A.t; const [ax, ay, d] = unit(E, h.x, h.y, A.x, A.y); if (d > 1) { [A.ax, A.ay] = [ax, ay]; faceAim(h, ax, ay); }
          glide(E, h, ...front(E, h, A, Math.max(0, d - D.near)), D.at, { arc: 95 }); snd(E, g, h, "ckRush:0.3");
          F(E, g, h, "chop", D.at + 0.16, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: D.near + 12, w: 16, at: D.at, tier: A.src.tier, own: 1, follow: 1 });
        }
        return;
      }
      at(A, "smash", A.T + D.at, () => {
        const { x, y } = A; boom(E, g, h, A.src, x, y, D.r, D.mul, { air: D.air });
        F(E, g, h, "ruin", 0.8, { x, y, r: D.r, tier: A.src.tier }); snd(E, g, h, "ckSlam", 0.2); snd(E, g, h, "ckCrumble"); halt(g, h, 0.08);
        if (mad(A.src, SL.shard)) later(h, SL.shard.at, () => { boom(E, g, h, A.src, x, y, SL.shard.r, SL.shard.mul); F(E, g, h, "shards", 0.55, { x, y, r: SL.shard.r, tier: A.src.tier }); snd(E, g, h, "ckCrumble"); });
      });
      if (A.t >= A.T + D.at + SL.end) done(h);
    },
  },
  /* 04 질풍회천 — 두 바퀴 돌며 끌어모으고 급정지해 초승달 충격파를 쏜다 */
  whirl: {
    cast(E, g, h) { begin(E, g, h, "whirl", WH.r); st(h).act.root = 0; },
    tick(E, g, h, s, A) {
      const D = WH, full = D.turn * 2;
      if (!A.T) {
        for (let i = 0; i < D.ticks; i++) at(A, `t${i}`, (i + 0.6) * full / D.ticks, () => {
          const list = foes(E, g, h, h.x, h.y, wide(E, h, D.r));
          each(E, g, h, A.src, list, D.mul);
          for (const o of list) { const [ax, ay, d] = unit(E, h.x, h.y, o.x, o.y); if (d > 60) carry(E, g, h, o, ...off(E, h.x, h.y, ax, ay, Math.max(55, d - D.pull))); }
          snd(E, g, h, "ckCut");
        });
        const early = A.t >= D.turn && again(A);
        if (early || A.t >= full - 1e-6) {
          if (early) for (let i = 0; i < D.ticks; i++) A.on[`t${i}`] = 1;
          A.T = A.t; A.w = D.wave.w * (early ? 1 : 2); A.root = 1; turn(E, h, A);
        } else if (A.t < D.turn) A.again = 0;
        return;
      }
      at(A, "wave", A.T + D.wave.at, () => {
        const W = D.wave, [x, y, ax, ay] = [h.x, h.y, A.ax, A.ay], len = pathOf(E, h, x, y, ax, ay, acFar(h, W.len)), seen = new Set(), src = A.src, w = A.w;
        F(E, g, h, "swing", 0.28, { x, y, ax, ay, r: 150, w: 11, step: 0, tier: src.tier, own: 1 }); F(E, g, h, "wave", W.fly + 0.15, { x, y, ax, ay, len, w, fly: W.fly, tier: src.tier }); snd(E, g, h, "ckCross"); halt(g, h, 0.05);
        for (let i = 1; i <= 5; i++) later(h, W.fly * i / 5, () => each(E, g, h, src, lane(E, g, h, x, y, ax, ay, len * i / 5, w), W.mul, null, seen));
        const G = D.gale;
        if (mad(src, G)) {
          F(E, g, h, "gale", W.fly + 0.6, { x, y, ax, ay, len });
          for (let i = 1; i <= G.n; i++) later(h, W.fly * 0.5 + 0.15 * i, () => { for (const o of lane(E, g, h, x, y, ax, ay, len, G.w)) { hit(E, g, h, src, o, G.mul); const a = (o.x - x) * ax + (o.y - y) / E.squash * ay; carry(E, g, h, o, ...((p) => [o.x + (p[0] - o.x) * 0.5, o.y + (p[1] - o.y) * 0.5])(off(E, x, y, ax, ay, a))); } });
        }
      });
      if (A.t >= A.T + D.wave.at + D.end) done(h);
    },
  },
  /* 05 축지난무 — 날리고, 앞질러 되받아치고, 공중에서 꿰어 찍는다. 빗나가면 돌진 끝에서 찍는다 */
  chase: {
    cast(E, g, h) {
      const p = spot(E, g, h, acFar(h, CH.reach)), o = nearest(E, g, h, p[0], p[1], CH.lock) || lane(E, g, h, h.x, h.y, ...steer(E, h, { pt: p }), acFar(h, CH.reach), 90).sort((a, b) => gd(E, h.x, h.y, a) - gd(E, h.x, h.y, b))[0] || null, A = begin(E, g, h, "chase", CH.reach);
      A.o = o;
      if (o) { [A.ax, A.ay] = unit(E, h.x, h.y, o.x, o.y); faceAim(h, A.ax, A.ay); glide(E, h, ...off(E, o.x, o.y, A.ax, A.ay, -52), CH.dash); }
      else glide(E, h, ...front(E, h, A, acFar(h, CH.reach) * 0.75), CH.dash * 1.6, { arc: 30 });
      F(E, g, h, "puff", 0.4, { x: h.x, y: h.y, snd: "ckRush:0.13" });
    },
    tick(E, g, h, s, A) {
      const live = () => { if (A.o && !E.alive(g, h, A.o, h.map)) A.o = nearest(E, g, h, ...A.to, 160); return A.o; };
      const slam = (x, y) => {
        const D = CH.slam; boom(E, g, h, A.src, x, y, D.r, D.mul, { stun: D.stun }); smash(E, g, h, A, x, y, D.r); snd(E, g, h, "ckSlam", 0.12); halt(g, h, 0.05);
        const K = CH.sink; if (mad(A.src, K)) later(h, K.at, () => { boom(E, g, h, A.src, x, y, D.r, K.mul, { bind: K.bind }); F(E, g, h, "crack", 0.9, { x, y, r: D.r }); snd(E, g, h, "ckCrumble"); });
      };
      if (!A.o && !A.to) { at(A, "miss", CH.dash * 1.6 + 0.06, () => { F(E, g, h, "chop", 0.4, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: 60, w: 12, at: 0.02, tier: A.src.tier, own: 1 }); slam(...front(E, h, A, 40)); }); if (A.t >= 0.6) done(h); return; }
      const B = CH.first, C = CH.second;
      at(A, "s1", B.at - 0.06, () => F(E, g, h, "swing", 0.28, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, r: 130, w: 11, step: 0, tier: A.src.tier, own: 1 }));
      at(A, "h1", B.at, () => {
        const o = A.o; A.pt = null;                                            // 첫 타 뒤에 새로 겨눈 쪽만 두 번째 방향이 된다
        hit(E, g, h, A.src, o, B.mul); A.to = shove(E, g, h, o, A.ax, A.ay, B.kb); snd(E, g, h, "ckHit");
      });
      at(A, "run", B.at + 0.08, () => { glide(E, h, ...off(E, A.to[0], A.to[1], A.ax, A.ay, 56), 0.2); F(E, g, h, "puff", 0.4, { x: h.x, y: h.y }); });
      at(A, "s2", C.at - 0.06, () => {
        const o = live(), [x, y] = o ? [o.x, o.y] : A.to; [A.ax, A.ay] = steer(E, h, { pt: A.pt, ax: -A.ax, ay: -A.ay }, x, y); faceAim(h, A.ax, A.ay);
        F(E, g, h, "swing", 0.28, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, r: 130, w: 11, step: 1, tier: A.src.tier, own: 1 });
      });
      at(A, "h2", C.at, () => { const o = live(); if (o) { hit(E, g, h, A.src, o, C.mul); crowd(E, g, h, o, { air: C.air }); A.to = shove(E, g, h, o, A.ax, A.ay, C.kb); } snd(E, g, h, "ckHit"); });
      at(A, "jump", CH.jump, () => { glide(E, h, ...off(E, A.to[0], A.to[1], A.ax, A.ay, -34), 0.2, { air: CH.hop }); });
      at(A, "dive", CH.slam.at - 0.12, () => { const o = live(); if (o) A.to = [o.x, o.y]; F(E, g, h, "stab", 0.3, { x: A.to[0], y: A.to[1], from: CH.hop + 60, at: 0.12, w: 12, tier: A.src.tier, own: 1 }); glide(E, h, ...off(E, A.to[0], A.to[1], A.ax, A.ay, -34), 0.12); });
      at(A, "slam", CH.slam.at, () => slam(...A.to));
      if (A.t >= CH.end) done(h);
    },
  },
  /* 06 삼두육비 — 머리 셋 팔 여섯의 금신이 서서 막고, 막든 안 막든 여섯 팔로 몰아친 뒤 한꺼번에 내지른다. 정밀하게 막으면 먼저 포효한다 */
  counter: {
    cast(E, g, h) { begin(E, g, h, "counter", CT.flurry.r); snd(E, g, h, "ckPut"); },
    tick(E, g, h, s, A) {
      if (A.T === undefined) {
        if (A.ok) {
          wukongRage(h, A.ok.perfect ? CT.rageMax : CT.rage);
          const [ax, ay, d] = unit(E, h.x, h.y, A.ok.x, A.ok.y); if (d > 4) { [A.ax, A.ay] = [ax, ay]; faceAim(h, ax, ay); }
          F(E, g, h, "parry", 0.4, { x: h.x + A.ax * 26, y: h.y - 34 + A.ay * 16, big: A.ok.perfect, tier: A.src.tier }); say(E, g, h, A.ok.perfect ? "정밀 반격" : "반격", WARN); snd(E, g, h, "ckRay"); halt(g, h, A.ok.perfect ? 0.07 : 0.04);
        } else if (!(again(A) || A.t >= CT.guard)) return;
        else turn(E, h, A);
        A.T = A.t;
      }
      const t0 = A.T, U = CT.flurry, V = CT.push, B = CT.roar;
      if (A.ok?.perfect) at(A, "roar", t0 + B.at, () => { boom(E, g, h, A.src, h.x, h.y, B.r, B.mul, { stun: B.stun }); F(E, g, h, "roar", 0.55, { x: h.x, y: h.y, r: B.r, tier: A.src.tier }); snd(E, g, h, "ckSlam", 0.14); });
      at(A, "step", t0, () => glide(E, h, ...front(E, h, A, CT.step), 0.1));
      for (let i = 0; i < U.n; i++) at(A, `f${i}`, t0 + U.at + i * U.gap, () => {
        if (each(E, g, h, A.src, cone(E, g, h, h.x, h.y, A.ax, A.ay, U.r, U.half), U.mul, i ? null : { air: U.air })) snd(E, g, h, i % 2 ? "ckCut" : "ckHit");
        F(E, g, h, "sixjab", 0.24, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, i, r: U.r, tier: A.src.tier });
      });
      at(A, "push", t0 + V.at, () => {
        const len = pathOf(E, h, h.x, h.y, A.ax, A.ay, acFar(h, V.len));
        F(E, g, h, "six", 0.42, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len, w: V.w, tier: A.src.tier });
        for (const o of lane(E, g, h, h.x, h.y, A.ax, A.ay, len, V.w)) { hit(E, g, h, A.src, o, V.mul); shove(E, g, h, o, A.ax, A.ay, V.kb); }
        snd(E, g, h, "ckSlam", 0.12); halt(g, h, 0.06);
      });
      if (A.t >= t0 + CT.end) done(h);
    },
  },
  /* 07 근두운 — 장대로 뛰어 구름을 타고 봉을 끌며 달린다. 내리면 지나온 길이 차례로 터진다 */
  cloud: {
    cast(E, g, h) { const A = begin(E, g, h, "cloud", 200); A.pts = [[h.x, h.y]]; snd(E, g, h, "ckRush:0.15"); },
    tick(E, g, h, s, A) {
      const D = CL, V = D.vault;
      at(A, "vault", V.at, () => { const [x, y] = [h.x, h.y]; if (boom(E, g, h, A.src, x, y, V.r, V.mul, { air: V.air })) snd(E, g, h, "ckHit"); F(E, g, h, "dust", 0.5, { x, y, r: V.r * 0.8 }); s.move = { t: 0, dur: 0.14, from: [x, y], to: [x, y], a0: 0, a1: D.hop, arc: 20 }; A.root = 0; A.ride = 1; });
      if (!A.ride) return;
      if (A.T === undefined) {
        const L = A.pts.at(-1);
        if (Math.hypot(h.x - L[0], (h.y - L[1]) / E.squash) >= D.gapPt && A.pts.length < D.maxPts) { A.pts.push([Math.round(h.x), Math.round(h.y)]); if (A.pts.length % 3 === 0) F(E, g, h, "puff", 0.35, { x: L[0], y: L[1], small: 1 }); }
        if (!(again(A) || A.t >= V.at + D.max)) return;
        A.T = A.t; A.root = 1; s.move = { t: 0, dur: D.land.at, from: [h.x, h.y], to: [h.x, h.y], a0: s.air, a1: 0, arc: 40 };
        F(E, g, h, "chop", D.land.at + 0.3, { x: h.x, y: h.y, ax: h.dir || 1, ay: 0, len: 50, w: 13, at: D.land.at, tier: A.src.tier, own: 1 });
      }
      at(A, "land", A.T + D.land.at, () => {
        const src = A.src, pts = A.pts, end = [h.x, h.y], seen = new Set(), n = pts.length, W = D.path;
        boom(E, g, h, src, h.x, h.y, D.land.r, D.land.mul, { stun: D.land.stun }); smash(E, g, h, A, h.x, h.y, D.land.r); snd(E, g, h, "ckSlam", 0.12); halt(g, h, 0.05);
        if (Math.hypot(end[0] - pts[n - 1][0], end[1] - pts[n - 1][1]) > 8) pts.push(end);
        const N = pts.length, burst = (p, i, mul, set) => { boom(E, g, h, src, p[0], p[1], i === N - 1 ? D.land.r : D.w / 2, mul, null, set); F(E, g, h, "spurt", 0.5, { x: p[0], y: p[1], i, tier: src.tier }); if (i % 4 === 0) snd(E, g, h, "ckHit"); };
        pts.forEach((p, i) => later(h, W.at + W.run * (N > 1 ? i / (N - 1) : 0), () => burst(p, i, W.mul, seen)));
        if (mad(src, D.back)) { const back = new Set(), t0 = W.at + (N > 1 ? W.run : 0) + 0.15; pts.forEach((p, i) => later(h, t0 + W.run * (N > 1 ? 1 - i / (N - 1) : 0), () => burst(p, i, D.back.mul, back))); }
      });
      if (A.t >= A.T + D.land.at + D.end * 0.5) done(h);
    },
  },
  /* 08 신외신법 — 분신 넷이 차례로 치고 본체가 공중에서 내리꽂는다. 다시 누르면 남은 분신이 함께 치고 바로 끝낸다 */
  clone: {
    cast(E, g, h) {
      const p = spot(E, g, h, acFar(h, CN.reach)), A = begin(E, g, h, "clone", CN.reach);
      A.o = nearest(E, g, h, p[0], p[1], 120) || nearest(E, g, h, h.x, h.y, acFar(h, CN.reach)); [A.x, A.y] = A.o ? [A.o.x, A.o.y] : p; A.root = 0; A.n = 0; A.a0 = Math.atan2(h.y - A.y, h.x - A.x); A.hitT = [-9, -9, -9, -9];
      for (let i = 0; i < 4; i++) { const q = cloneAt(E, A, i); F(E, g, h, "puff", 0.6, { x: q[0], y: q[1], hair: 1 }); }
      snd(E, g, h, "ckGather:0.3");
    },
    tick(E, g, h, s, A) {
      const D = CN, L = D.last;
      if (A.o && !E.alive(g, h, A.o, h.map)) A.o = nearest(E, g, h, A.x, A.y, 200);
      if (A.o) { A.x = A.o.x; A.y = A.o.y; }
      const finish = () => { A.T = A.t; A.root = 1; glide(E, h, A.x - (h.x < A.x ? 1 : -1) * 30, A.y, D.leap, { air: D.hop }); };
      if (A.T === undefined) {
        const rush = again(A) && A.n < 4;
        D.hits.forEach((q, i) => {
          if (rush ? A.n > i : A.t < q.at) return;
          at(A, `c${i}`, 0, () => {
            A.n = i + 1; A.hitT[i] = A.t; boom(E, g, h, A.src, A.x, A.y, D.r, q.mul * (rush ? D.rush : 1), q.air ? { air: q.air } : null);
            const c = cloneAt(E, A, i), [ax, ay] = unit(E, c[0], c[1], A.x, A.y); F(E, g, h, "swing", 0.28, { x: c[0], y: c[1], ax, ay, r: D.ring + 20, w: 8, step: i === 0 || i === 3 ? 1 : 0, tier: A.src.tier, clone: 1 }); snd(E, g, h, "ckHit");
          });
        });
        if (A.n >= 4 && (rush || A.t >= D.hits[3].at + 0.12)) finish();
        return;
      }
      at(A, "stab", A.T + L.at - 0.12, () => { F(E, g, h, "stab", 0.32, { x: A.x, y: A.y, from: D.hop + 60, at: 0.12, w: 14, tier: A.src.tier, own: 1 }); s.move = { t: 0, dur: 0.12, from: [h.x, h.y], to: [h.x, h.y], a0: s.air, a1: 0, arc: 0 }; });
      at(A, "last", A.T + L.at, () => {
        const seen = new Set(); boom(E, g, h, A.src, A.x, A.y, L.r, L.mul, { stun: L.stun }, seen); smash(E, g, h, A, A.x, A.y, L.r); snd(E, g, h, "ckSlam", 0.15); halt(g, h, 0.06);
        if (mad(A.src, D.outer)) { boom(E, g, h, A.src, A.x, A.y, D.outer.r, D.outer.mul, null, seen); for (let i = 0; i < 4; i++) { const [ox, oy] = off(E, A.x, A.y, Math.cos(A.a0 + i * TAU / 4), Math.sin(A.a0 + i * TAU / 4), D.outer.r * 0.7); F(E, g, h, "stab", 0.3, { x: ox, y: oy, from: 90, at: 0.02, w: 9, tier: A.src.tier }); smash(E, g, h, A, ox, oy, 60, 0.5); } }
        A.gone = 1;
      });
      if (A.t >= A.T + L.at + D.end) done(h);
    },
  },
  /* 09 정해신침 — 기둥을 박아 소용돌이를 일으키고, 겨눈 쪽으로 걷어차면 동해의 해일이 함께 덮친다 */
  pillar: {
    cast(E, g, h) { const p = spot(E, g, h, acFar(h, PI.reach)), A = begin(E, g, h, "pillar", PI.reach); [A.x, A.y] = p; snd(E, g, h, `ckRush:${PI.drop.at - 0.03}`); },
    tick(E, g, h, s, A) {
      const D = PI, R = D.drop;
      at(A, "drop", R.at, () => { boom(E, g, h, A.src, A.x, A.y, R.r, R.mul, { slow: R.slow }); smash(E, g, h, A, A.x, A.y, R.r * 0.8, 0.95, { sea: 1 }); snd(E, g, h, "ckSlam", 0.12); A.root = 0; A.again = 0; });
      if (!A.on.drop) return;
      const V = D.swirl;                           // 소용돌이 — 기둥 쪽으로 빨아들인다. 일찍 걷어차면 남은 몫이 한꺼번에 들어간다
      for (let i = 0; i < V.n; i++) at(A, `w${i}`, A.T === undefined && !A.again ? R.at + (i + 1) * V.gap : 0, () => {
        const list = foes(E, g, h, A.x, A.y, wide(E, h, V.r)); each(E, g, h, A.src, list, V.mul);
        for (const o of list) { const [ax, ay, d] = unit(E, A.x, A.y, o.x, o.y); if (d > 50) carry(E, g, h, o, ...off(E, A.x, A.y, ax, ay, Math.max(45, d - V.pull))); } if (list.length) snd(E, g, h, "ckCut");
      });
      if (A.T === undefined) {
        const v = steer(E, h, { ...A, ...(A.pt ? {} : { ax: A.ax, ay: A.ay }) }, A.x, A.y); [A.ax, A.ay] = v;
        if (!(again(A) || A.t >= R.at + D.aim)) return;
        A.T = A.t; A.root = 1; A.len = pathOf(E, h, A.x, A.y, A.ax, A.ay, acFar(h, D.len));
        const m = s.mv; A.side = m[0] * -A.ay + m[1] * A.ax >= 0 ? 1 : -1;    // 마지막으로 움직인 쪽으로 구른다
        glide(E, h, ...off(E, A.x, A.y, A.ax, A.ay, -46), D.kick, { arc: 34 }); faceAim(h, A.ax, A.ay);
      }
      at(A, "kick", A.T + D.kick, () => { faceAim(h, A.ax, A.ay); F(E, g, h, "hit", 0.3, { x: A.x - A.ax * 14, y: A.y, tier: 4 }); snd(E, g, h, "ckHit"); });
      at(A, "fall", A.T + D.kick + D.fall, () => {
        const [bx, by] = off(E, A.x, A.y, A.ax, A.ay, -D.back);
        for (const o of lane(E, g, h, bx, by, A.ax, A.ay, A.len + D.back, D.w)) { hit(E, g, h, A.src, o, D.mul); crowd(E, g, h, o, { stun: D.stun }); shove(E, g, h, o, A.ax, A.ay, D.kb); }
        F(E, g, h, "surge", 0.8, { x: A.x, y: A.y, ax: A.ax, ay: A.ay, len: A.len, w: D.w });
        F(E, g, h, "longcrack", 0.9, { x: A.x, y: A.y, ax: A.ax, ay: A.ay, len: A.len, w: 1 }); snd(E, g, h, "ckSlam", 0.18); halt(g, h, 0.06);
      });
      const Q = D.roll, roll = mad(A.src, Q), T2 = A.T + D.kick + D.fall;
      if (roll) at(A, "roll", T2 + Q.at, () => { const [bx, by] = off(E, ...off(E, A.x, A.y, -A.ay * A.side, A.ax * A.side, Q.d * 0.6), A.ax, A.ay, -D.back); each(E, g, h, A.src, lane(E, g, h, bx, by, A.ax, A.ay, A.len + D.back, Q.w), Q.mul); snd(E, g, h, "ckGrind:0.25"); });
      if (A.t >= T2 + (roll ? Q.at + 0.15 : 0) + D.end) done(h);
    },
  },
  /* 10 천근추 — 누르는 동안 무게를 모으고 떼면 가른다 */
  heavy: {
    cast(E, g, h) { const A = begin(E, g, h, "heavy", HV.r); A.full = A.src.rage >= HV.quickRage ? HV.quick : HV.full; A.c = 0; },
    tick(E, g, h, s, A) {
      const D = HV;
      if (A.T === undefined) {
        A.c = Math.min(1, A.t / A.full); turn(E, h, A);
        at(A, "fullsnd", A.full, () => snd(E, g, h, "ckPut"));
        if (!(A.up || again(A) || A.t >= A.full + D.over)) return;
        A.T = A.t; F(E, g, h, "swing", 0.4, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, r: D.r, w: 14 + 12 * A.c, step: 0, tier: A.src.tier, own: 1, slow: 1, snd: "ckRush:0.12" }); glide(E, h, ...front(E, h, A, 20), 0.1);
      }
      at(A, "cut", A.T + D.at, () => {
        const mul = D.mul[0] + (D.mul[1] - D.mul[0]) * A.c, kb = D.kb[0] + (D.kb[1] - D.kb[0]) * A.c, seen = new Set(), src = A.src, ends = [];
        for (const o of cone(E, g, h, h.x, h.y, A.ax, A.ay, D.r, D.half)) {
          seen.add(o); hit(E, g, h, src, o, mul);
          if (!isHero(o)) { o.shredAmt = Math.max(o.shred > 0 ? o.shredAmt : 0, D.shred[1]); o.shred = Math.max(o.shred || 0, D.shred[0]); }   // 방어력 감소 = 받는 피해 증가(기존 부식 칸)
          ends.push(shove(E, g, h, o, A.ax, A.ay, kb));
        }
        for (const o of cone(E, g, h, h.x, h.y, A.ax, A.ay, D.air.r, D.half * 0.8)) if (!seen.has(o)) { hit(E, g, h, src, o, mul * D.air.mul); shove(E, g, h, o, A.ax, A.ay, kb * 0.6); }
        F(E, g, h, "wave", 0.4, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: D.air.r, w: 170, fly: 0.25, pale: 1, tier: src.tier }); snd(E, g, h, "ckSlam", 0.12 + 0.12 * A.c); halt(g, h, 0.05 + 0.04 * A.c);
        if (A.c >= 1) { const q = new Set(), Z = D.second; if (!ends.length) ends.push(front(E, h, A, D.r * 0.7)); later(h, Z.at, () => { ends.forEach(([x, y], i) => { boom(E, g, h, src, x, y, Z.r, Z.mul, null, q); if (i < 5) smash(E, g, h, A, x, y, Z.r * 0.7, i ? 0.7 : 1.1, { big: i ? 0 : 1 }); }); snd(E, g, h, "ckSlam", 0.1); }); }
      });
      if (A.t >= A.T + D.at + D.end) done(h);
    },
  },
  /* 11 천궁대란 — 기둥 여덟을 둘러 박고 세 번 가로지른 뒤 모두 무너뜨린다 */
  sky: {
    cast(E, g, h) { const p = spot(E, g, h, acFar(h, SK.reach)), A = begin(E, g, h, "sky", SK.reach); [A.x, A.y] = p; A.at = -1; A.cracks = []; snd(E, g, h, `ckRush:${SK.drop.at - 0.03}`); },
    tick(E, g, h, s, A) {
      const D = SK, pos = (i) => off(E, A.x, A.y, Math.cos(i / D.n * TAU), Math.sin(i / D.n * TAU), D.r);
      at(A, "go", D.drop.at - 0.25, () => { let b = 0; for (let i = 1; i < D.n; i++) if (Math.hypot(pos(i)[0] - h.x, pos(i)[1] - h.y) < Math.hypot(pos(b)[0] - h.x, pos(b)[1] - h.y)) b = i; A.at = b; glide(E, h, ...pos(b), 0.24, { air: 34, arc: 40 }); A.pt = null; });
      at(A, "drop", D.drop.at, () => { boom(E, g, h, A.src, A.x, A.y, D.r + 30, D.drop.mul); for (let i = 0; i < D.n; i++) F(E, g, h, "dust", 0.45, { x: pos(i)[0], y: pos(i)[1], r: 40 }); snd(E, g, h, "ckSlam", 0.1); });
      for (let k = 0; k < D.runs; k++) at(A, `r${k}`, D.drop.at + 0.2 + D.gap * k, () => {
        const from = pos(A.at); let to = (A.at + D.n / 2) % D.n;                 // 입력이 없으면 중앙을 지난다
        const v = steer(E, h, { pt: A.pt, ax: 0, ay: 0 }, ...from);
        if (v[0] || v[1]) { let best = -2; for (let i = 0; i < D.n; i++) if (i !== A.at) { const [ux, uy] = unit(E, ...from, ...pos(i)), c = ux * v[0] + uy * v[1]; if (c > best) { best = c; to = i; } } }
        const [tx, ty] = pos(to), [ax, ay, len] = unit(E, ...from, tx, ty), src = A.src;
        A.pt = null; A.at = to; A.cracks.push([...from, tx, ty]); faceAim(h, ax, ay); glide(E, h, tx, ty, D.dash, { air: 34 });
        later(h, D.dash * 0.5, () => { if (each(E, g, h, src, lane(E, g, h, ...from, ax, ay, len, D.w), D.run)) snd(E, g, h, "ckHit"); });
        F(E, g, h, "dashcut", 0.36, { x: from[0], y: from[1], ax, ay, len, tier: src.tier, own: 1, snd: "ckCut" });
      });
      const T = D.drop.at + 0.2 + D.gap * D.runs;
      at(A, "hop", T, () => { A.T = A.t; glide(E, h, h.x, h.y, 0.2, { arc: 20 }); snd(E, g, h, `ckGrind:${D.fall.at - 0.05}`); });
      at(A, "fall", T + D.fall.at, () => {
        boom(E, g, h, A.src, A.x, A.y, D.r + 40, D.fall.mul, { stun: D.fall.stun }); smash(E, g, h, A, A.x, A.y, 120, 1.1, { fist: 1, big: 1 }); snd(E, g, h, "ckSlam", 0.2); halt(g, h, 0.07);
        if (mad(A.src, D.crack)) { const seen = new Set(); for (const [x0, y0, x1, y1] of A.cracks) { const [ax, ay, len] = unit(E, x0, y0, x1, y1); each(E, g, h, A.src, lane(E, g, h, x0, y0, ax, ay, len, D.crack.w), D.crack.mul, null, seen); for (let i = 1; i < 5; i++) F(E, g, h, "spurt", 0.5, { x: x0 + (x1 - x0) * i / 5, y: y0 + (y1 - y0) * i / 5, i, tier: A.src.tier }); } }
      });
      if (A.t >= T + D.fall.at + D.end) done(h);
    },
  },
  /* 쓰는 동안 걷고 대쉬할 수 있다(12월 30일 사용자). 거신 · 봉 · 판정이 시전자를 따라간다. 기절하면 끊기는 것은 그대로다 */
  /* 12 일봉멸천 — 법천상지의 거대한 몸이 기둥 같은 봉을 내리꽂고 한 바퀴 휘두른 뒤 거꾸로 한 바퀴 더 돌린다. 분노 100 이면 한 바퀴 더.
     봉이 지나가는 순간 맞는다(한 바퀴에 한 번). 바퀴 목록 A.spins 는 그림(wukongArt.js)도 ultSweep 으로 함께 읽는다 */
  ult: {
    cast(E, g, h) { const A = begin(E, g, h, "ult", UL.r, { root: 0 }); A.spins = [{ t0: UL.up, dur: UL.turn, dir: 1, r: UL.r, mul: UL.mul, cc: { stun: UL.stun } }]; snd(E, g, h, `ckGrind:${UL.up - 0.12}`); },
    tick(E, g, h, s, A) {
      const D = UL, a0 = Math.atan2(A.ay, A.ax), T1 = D.up + D.turn;
      at(A, "down", D.up, () => { F(E, g, h, "longcrack", 1, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: D.r, w: 1.4, tier: A.src.tier, soft: 1 }); snd(E, g, h, "ckSlam", 0.25); snd(E, g, h, "ckRush:0.3"); halt(g, h, 0.08); A.again = 0; });
      if (A.T === undefined && A.t >= T1 && (again(A) || A.t >= T1 + D.wait)) {
        const N = D.second, L = D.third, t0 = (A.T = A.t) + D.back, r = N.r[0] + (N.r[1] - N.r[0]) * Math.min(1, (A.t - T1) / D.wait);
        A.spins.push({ t0, dur: N.turn, dir: -1, r, mul: N.mul, cc: { air: N.air } });
        if (mad(A.src, L)) A.spins.push({ t0: t0 + N.turn + L.gap, dur: L.turn, dir: 1, r, mul: L.mul, cc: null });
        snd(E, g, h, "ckRush:0.3");
      }
      A.spins.forEach((q, i) => {
        if (A.t < q.t0 || q.done) return;
        const w = ultSweep(A, q), seen = q.seen || (q.seen = new Set()), pass = foes(E, g, h, h.x, h.y, wide(E, h, q.r)).filter((o) => { const [dx, dy, d] = unit(E, h.x, h.y, o.x, o.y); return w.u >= 1 || d < 30 || (((Math.atan2(dy, dx) - a0) * q.dir) % TAU + TAU) % TAU <= w.e * TAU; });
        if (each(E, g, h, A.src, pass, q.mul, q.cc, seen)) snd(E, g, h, "ckHit", 0.1);
        if (w.u < 1) return;
        q.done = 1; if (i) { F(E, g, h, "quake", 0.9, { x: h.x, y: h.y, r: q.r, fin: i === A.spins.length - 1, tier: A.src.tier }); snd(E, g, h, "ckSlam", 0.3); snd(E, g, h, "ckCrumble"); halt(g, h, 0.08); }
      });
      const Z = A.spins[A.spins.length - 1]; if (A.T !== undefined && A.t >= Z.t0 + Z.dur + D.end) done(h);
    },
  },
  /* 대소여의 — 지금 형태의 전용 공격 */
  form: {
    cast(E, g, h) { const s = st(h), f = WK_FORMS[s.form].id; begin(E, g, h, "form", 260, { f }); snd(E, g, h, "ckRush:0.14"); },
    tick(E, g, h, s, A) {
      const D = FM[A.f], x = h.x, y = h.y;
      if (A.f === "long") {
        const V = D.pierce, W = D.sweep;
        at(A, "p", V.at, () => {
          const px = -A.ay, py = A.ax, seen = new Set();
          for (const sd of [1, -1]) { const len = pathOf(E, h, x, y, px * sd, py * sd, V.len); each(E, g, h, A.src, lane(E, g, h, x, y, px * sd, py * sd, len, V.w), V.mul, null, seen); F(E, g, h, "thrust", 0.32, { x, y, ax: px * sd, ay: py * sd, len, w: 11, tier: A.src.tier, own: 1 }); }
          boom(E, g, h, A.src, x, y, V.core, V.mul, null, seen); snd(E, g, h, "ckHit");
        });
        at(A, "s", W.at - 0.1, () => F(E, g, h, "swing", 0.36, { x, y, ax: A.ax, ay: A.ay, r: W.r, w: 11, step: 0, tier: A.src.tier, own: 1 }));
        at(A, "w", W.at, () => { for (const o of cone(E, g, h, x, y, A.ax, A.ay, W.r, W.half)) { hit(E, g, h, A.src, o, W.mul); shove(E, g, h, o, A.ax, A.ay, W.kb); } snd(E, g, h, "ckCross"); halt(g, h, 0.05); });
      } else if (A.f === "giant") {
        at(A, "roll", D.first.at - 0.3, () => F(E, g, h, "chop", 0.62, { x, y, ax: A.ax, ay: A.ay, len: D.d + 50, w: 26, at: 0.3, tier: A.src.tier, own: 1 }));
        at(A, "a", D.first.at, () => { const p = front(E, h, A, D.d); boom(E, g, h, A.src, ...p, D.r, D.first.mul); smash(E, g, h, A, ...p, D.r * 0.8); snd(E, g, h, "ckSlam", 0.12); });
        at(A, "j", D.second.at - 0.24, () => { glide(E, h, ...front(E, h, A, 50), 0.22, { arc: 40 }); });
        at(A, "b", D.second.at, () => { const p = off(E, h.x, h.y, A.ax, A.ay, D.d - 50); boom(E, g, h, A.src, ...p, D.r, D.second.mul, { stun: D.second.stun }); smash(E, g, h, A, ...p, D.r, 1.1, { fist: 1, big: 1 }); snd(E, g, h, "ckSlam", 0.16); halt(g, h, 0.07); });
      } else {
        const V = D.first, W = D.second;
        at(A, "step", 0, () => { const o = nearest(E, g, h, x, y, D.step + V.r); glide(E, h, ...front(E, h, A, o ? Math.max(0, Math.min(D.step, gd(E, x, y, o) - 42)) : D.step), 0.12); });
        at(A, "a", V.at, () => { F(E, g, h, "thrust", 0.2, { x, y, ax: A.ax, ay: A.ay, len: 70, w: 10, tier: A.src.tier, own: 1 }); if (each(E, g, h, A.src, cone(E, g, h, x, y, A.ax, A.ay, V.r, V.half), V.mul)) snd(E, g, h, "ckHit"); });
        at(A, "b", W.at, () => { const len = pathOf(E, h, x, y, A.ax, A.ay, W.len); F(E, g, h, "thrust", 0.3, { x, y, ax: A.ax, ay: A.ay, len: 74, w: 34, tier: A.src.tier, own: 1 }); F(E, g, h, "fan", 0.4, { x: x + A.ax * 60, y: y + A.ay * 60 * E.squash, ax: A.ax, ay: A.ay, r: 140, tier: A.src.tier });
          for (const o of lane(E, g, h, x, y, A.ax, A.ay, len, W.w)) { hit(E, g, h, A.src, o, W.mul); shove(E, g, h, o, A.ax, A.ay, W.kb); } snd(E, g, h, "ckSlam", 0.1); halt(g, h, 0.06); });
      }
      if (A.t >= D.end) done(h);
    },
  },
};
// 분신 자리 — 표적 둘레 넷
export const cloneAt = (E, A, i) => off(E, A.x, A.y, Math.cos(A.a0 + i * TAU / 4), Math.sin(A.a0 + i * TAU / 4), CN.ring);

/* ── 평타 ── */
export function wukongBasic(E, g, h, force) {
  if (!wukongOn(h) || h.down > 0 || E.locked(h)) return 0;
  const s = st(h), f = WK_FORMS[s.form], reach = acSwing(h, BA.range * f.reach);
  if (s.act || s.fk) return 0;
  const o = nearest(E, g, h, h.x, h.y, reach);
  if (!o && !force) return 0;
  const [ax, ay] = o ? unit(E, h.x, h.y, o.x, o.y) : E.face(h), i = s.stepT > 0 ? s.step : 0, H = BA.hits[i], src = makeSrc(E, h, 1), last = i === 2, d = last ? Math.min(reach - 20, Math.max(50, o ? gd(E, h.x, h.y, o) : reach * 0.6)) : 0;
  faceAim(h, ax, ay);
  s.step = (i + 1) % 3; s.stepT = BA.keep; s.swing = 0.28; h.swing = 0.25;
  const fast = f.spd * (1 + RG.tiers[src.tier][2]), wind = H.at / Math.min(1.5, fast);
  if (last) F(E, g, h, "chop", wind + 0.22, { x: h.x, y: h.y, ax, ay, len: d + 14, w: f.w, at: wind, tier: src.tier, own: 1, follow: 1 });
  else F(E, g, h, "swing", 0.26 / Math.min(1.3, fast), { x: h.x, y: h.y, ax, ay, r: reach, w: f.w, step: i, tier: src.tier, own: 1, follow: 1 });
  later(h, wind, () => {
    if (s.act && s.act.t > 0.05) return;                                    // 스킬로 끊었다
    if (!last) { const list = cone(E, g, h, h.x, h.y, ax, ay, reach, BA.half); if (each(E, g, h, src, list, H.mul * f.dmg)) snd(E, g, h, "ckHit"); for (const q of list) shove(E, g, h, q, ax, ay, H.kb); return; }
    const [x, y] = off(E, h.x, h.y, ax, ay, d), seen = new Set(), r = H.r * (f.id === "giant" ? 1.35 : f.id === "short" ? 0.85 : 1);
    boom(E, g, h, src, x, y, r, H.mul * f.dmg, { stun: H.stun }, seen); for (const q of seen) shove(E, g, h, q, ax, ay, H.kb);
    F(E, g, h, "smash", 0.5, { x, y, r: r * 0.75, tier: src.tier, small: 1 }); snd(E, g, h, seen.size ? "ckHit" : "ckPut");
    if (f.id === "giant") { const Q = BA.quake, len = pathOf(E, h, x, y, ax, ay, Q.len + r); each(E, g, h, src, lane(E, g, h, x, y, ax, ay, len, Q.w), Q.mul * f.dmg, null, seen); F(E, g, h, "longcrack", 0.5, { x, y, ax, ay, len, w: 0.6 }); }
  });
  return H.gap / fast;
}

/* ── 입력 — use 누름 · up 뗌(천근추 · 대소여의) · aim 포인터 ── */
export function wukongInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !wukongOn(h)) return false;
  const s = st(h), A = s.act, pt = h.inputPt;
  if (req.op === "aim") { if (A && pt) A.pt = [pt[0], pt[1]]; return false; }
  if (req.op === "up") {
    if (req.s === "heavy" && A?.k === "heavy") A.up = 1;
    if (req.s === "form" && s.fk) { const k = s.fk; s.fk = null; if (!k.used) swap(E, g, h, s); }
    return false;
  }
  if (req.op !== "use" || !Object.hasOwn(S, req.s)) return false;
  const lock = hjLockOf(h, WUKONG_ID, req.s);           // 직업 레벨 · 연마로 연다(12월 31일)
  if (lock) { say(E, g, h, lock); return false; }
  if (req.s === "form") { if (h.down <= 0 && !E.locked(h) && !s.fk) s.fk = { t: 0, used: 0 }; return false; }
  if (A?.k === req.s) { if (pt) A.pt = [pt[0], pt[1]]; A.again = 1; return false; }   // 다시 누름
  if (!blocked(E, g, h, req.s)) S[req.s].cast(E, g, h);
  return false;
}
// 전환 — 공격 대기와 따로 돈다. 스킬 중에는 스킬이 끝난 뒤의 형태만 바뀐다
function swap(E, g, h, s) {
  if (s.cd.form > 0) return;
  s.form = (s.form + 1) % WK_FORMS.length; s.cd.form = FM.cd; s.step = 0;
  E.say(g, h.map, h.x, h.y - 90, WK_FORMS[s.form].name, GOLD); F(E, g, h, "turn", 0.3, { x: h.x, y: h.y }); snd(E, g, h, "ckPut");
}

/* ── 막기 — 금고반격(첫 공격 하나) · 질풍회천(먼 곳에서 온 공격을 되돌린다). 즉사 기술은 막지 못한다 ── */
export function wukongGuard(E, g, h, source) {
  const A = h?.wk?.act;
  if (!A || !wukongOn(h) || !source || source.doom) return false;
  const att = source.hero || (source.type ? source : null) || (source.sbHit ? source : null);
  if (!att || !Number.isFinite(att.x)) return false;
  if (A.k === "counter" && A.T === undefined && !A.ok && A.t <= CT.guard) { A.ok = { x: att.x, y: att.y, perfect: A.t <= CT.perfect + 1e-6 }; h.wk.calm = 0; return true; }
  if (A.k === "whirl" && !A.T && !source.boss && !source.sbHit && gd(E, h.x, h.y, att) >= WH.reflect.far) {
    F(E, g, h, "parry", 0.3, { x: h.x, y: h.y - 34 }); if (E.alive(g, h, att, h.map)) hit(E, g, h, A.src, att, WH.reflect.mul); snd(E, g, h, "ckRay"); return true;
  }
  return false;
}

/* ── 시간 ── */
export function tickWukong(E, g, h, dt) {
  if (!wukongOn(h)) { h.wk = null; return; }
  const s = st(h);
  h.wkv = null;                                                          // 판정하는 쪽은 스냅샷 값을 쓰지 않는다(손님이 방장이 된 뒤)
  if (s.map !== h.map) { wukongStop(h); s.map = h.map; }
  for (const k in s.cd) s.cd[k] = E.cdOff(g, h) ? 0 : Math.max(0, s.cd[k] - dt);
  s.stepT = Math.max(0, s.stepT - dt); s.swing = Math.max(0, s.swing - dt);
  if (s.maxT > 0) { if ((s.maxT -= dt) <= 1e-6) { s.maxT = 0; s.rage = 0; s.calm = 0; } }
  else if (s.rage > 0 && (s.calm += dt) > RG.calm) s.rage = Math.max(0, s.rage - RG.decay * dt);
  if (!s.move && !s.act?.T) { const dx = h.x - s.px, dy = (h.y - s.py) / E.squash, d = Math.hypot(dx, dy); if (d > 0.5 && d < 60) s.mv = [dx / d, dy / d]; }
  s.px = h.x; s.py = h.y;
  if (s.move) {
    const m = s.move, u = Math.min(1, (m.t += dt) / m.dur);
    h.x = m.from[0] + (m.to[0] - m.from[0]) * u; h.y = m.from[1] + (m.to[1] - m.from[1]) * u; s.air = Math.max(0, m.a0 + (m.a1 - m.a0) * u + Math.sin(Math.PI * u) * m.arc);
    if (u >= 1) { s.move = null; s.air = m.a1; E.keep(h, h.map); }
  }
  tickSlides(s, dt);
  const q = s.q; s.q = [];
  for (const e of q) { if (e.map !== h.map) continue; e.t -= dt; if (e.t <= 1e-6) e.fn(); else s.q.push(e); }
  if (h.wk !== s) return;
  if (s.fk && !s.fk.used && (s.fk.t += dt) >= FM.hold && !s.act) { s.fk.used = 1; if (!blocked(E, g, h, "atk")) S.form.cast(E, g, h); }
  if (s.act) {
    const A = s.act; A.t += dt;
    if (E.locked(h) && (A.root || A.k === "ult")) { wukongStop(h, 1); return; }                 // 기절 · 띄움에 걸리면 끊긴다
    S[A.k].tick(E, g, h, s, A, dt);
  }
}
// 진행 중인 기술을 걷는다. keepQ — 이미 나간 후속타는 둔다
export function wukongStop(h, keepQ) { const s = h.wk; if (s) Object.assign(s, { act: null, move: null, fk: null, air: 0, ...(keepQ ? {} : { q: [] }) }); }
export function wukongDown(h) { if (h.wk) { wukongStop(h); Object.assign(h.wk, { rage: 0, maxT: 0, calm: 0, step: 0 }); } }

/* ── 화면 값 ── */
// 일봉멸천 — 바퀴 q 의 지금 모습. u 시간 몫 · e 돈 몫(0~1) · ang 봉이 가리키는 각(땅 기준)
export function ultSweep(A, q) { const u = Math.max(0, Math.min(1, (A.t - q.t0) / q.dur)), e = u * u * (3 - 2 * u); return { u, e, ang: Math.atan2(A.ay, A.ax) + q.dir * TAU * e }; }
export const wukongSeen = (h) => (h ? h.wkv || (h.wk && wukongOn(h) ? h.wk : null) : null);
export const wukongAir = (h) => wukongSeen(h)?.air || 0;
export const wukongHidden = (h) => { const A = !(h.down > 0) && wukongSeen(h)?.act; return !!A && A.k === "combo" && A.t > 0.05 && A.t < CO.body; };   // 칠십이변 — 변신한 동안 본래 몸을 그리지 않는다
export function wukongSpd(h) { const A = wukongSeen(h)?.act; return !A ? 1 : A.root ? 0 : A.k === "whirl" ? WH.walk : A.k === "cloud" ? CL.spd : 1; }
export function wukongView(h) {
  const s = wukongSeen(h) || (wukongOn(h) ? st(h) : null);
  if (!s) return null;
  const A = s.act, J = h.wkv || jobOf(h);
  return { lv: J.lv, xp: J.xp, tr: J.tr, free: !!h.bag?.hj?.trial, cd: { ...s.cd }, rage: s.rage, tier: wkTier(s.rage), maxT: s.maxT, form: s.form, act: A ? A.k : "", charge: A?.k === "heavy" && A.T === undefined ? A.c : 0,
    more: !!A && (A.k === "pole" ? A.T === undefined : A.k === "slab" ? A.on.drop && A.T === undefined : A.k === "whirl" ? !A.T && A.t >= WH.turn : A.k === "counter" ? A.T === undefined : A.k === "cloud" ? A.ride && A.T === undefined : A.k === "clone" ? A.T === undefined : A.k === "pillar" ? A.on.drop && A.T === undefined : A.k === "ult" ? A.t >= UL.up + UL.turn && A.T === undefined : A.k === "heavy" && A.T === undefined) };
}

/* ── 스냅샷 — 영웅 줄 81. 뒤에만 더한다. 0 이면 이 직업이 아니다 ──
   act 칸은 그림(wukongArt.js)과 화면 값이 읽는 것만 싣는다. 근두운이 지나온 길(pts)은 길어서 싣지 않고 손님 화면이 걸은 자리로 스스로 잇는다 */
const r2 = (v) => Math.round((+v || 0) * 100) / 100, CDS = [...WK_SLOTS.map((q) => q.s), "atk"], ACTS = Object.keys(S);
const ON = ["drop", "fall", "wave", "grow", "smash", "land"], EXTRA = ["root", "c", "full", "side", "len", "sx", "a0", "ride", "gone", "f"];
function packAct(A) {
  const e = {};
  for (const k of EXTRA) if (A[k] !== undefined) e[k] = typeof A[k] === "number" ? r2(A[k]) : A[k];
  if (A.hitT) e.hitT = A.hitT.map(r2);
  if (A.cracks?.length) e.cracks = A.cracks.map((q) => q.map(Math.round));
  if (A.spins) e.spins = A.spins.map((q) => [r2(q.t0), q.dur, q.dir, Math.round(q.r), q.done ? 1 : 0]);
  return [ACTS.indexOf(A.k), A.id, r2(A.t), A.T === undefined ? -1 : r2(A.T), r2(A.ax), r2(A.ay), Math.round(A.x || 0), Math.round(A.y || 0), r2(A.src.rage), ON.reduce((v, k, i) => v | (A.on[k] ? 1 << i : 0), 0), e];
}
export function packWukong(h) {
  if (!wukongOn(h)) return 0;
  const J = jobOf(h), s = st(h);
  return [1, J.lv, J.xp, J.tr, CDS.map((k) => r2(s.cd[k])), r2(s.rage), r2(s.maxT), s.form, r2(s.air), r2(s.mv[0]), r2(s.mv[1]), s.act ? packAct(s.act) : 0];
}
export function applyWukong(h, a) {
  if (!Array.isArray(a) || a[0] !== 1) { h.wkv = null; return; }           // 누락 · 0 · 모르는 버전 — 표시 상태를 지운다
  const old = h.wkv, cd = Array.isArray(a[4]) ? a[4] : [], q = a[11], k = Array.isArray(q) && ACTS[q[0]];
  let A = null;
  if (k) {
    const e = q[10] && typeof q[10] === "object" ? q[10] : {}, was = old?.act?.k === k && old.act.id === q[1] ? old.act : null, rage = +q[8] || 0;
    A = { k, id: q[1], t: was && Math.abs(was.t - q[2]) < 0.12 ? was.t + (q[2] - was.t) * 0.2 : q[2], ax: q[4], ay: q[5], x: q[6], y: q[7], src: { rage, tier: wkTier(rage) },   // 시간은 조금씩만 맞춰 그림이 앞뒤로 떨지 않게 한다
      on: Object.fromEntries(ON.filter((_, i) => q[9] & (1 << i)).map((n) => [n, 1])), cracks: [], pts: was?.pts || [[h.x, h.y]] };
    for (const n of [...EXTRA, "hitT", "cracks"]) if (e[n] !== undefined) A[n] = e[n];
    if (q[3] >= 0) A.T = q[3];
    if (Array.isArray(e.spins)) A.spins = e.spins.map((z) => ({ t0: z[0], dur: z[1], dir: z[2], r: z[3], done: z[4] }));
  }
  h.wkv = { ...cleanWkJob({ lv: a[1], xp: a[2], tr: a[3] }), cd: Object.fromEntries(CDS.map((n, i) => [n, +cd[i] || 0])), rage: +a[5] || 0, maxT: +a[6] || 0, form: WK_FORMS[a[7]] ? a[7] : 0,
    air: old ? old.air : +a[8] || 0, air1: +a[8] || 0, mv: [+a[9] || 0, +a[10] || 0], act: A };
}
// 손님 화면 — 스냅샷 사이의 시간과 높이를 흘리고 근두운이 지나온 길을 잇는다. 그림만
export function wukongVisual(h, dt) {
  const s = h.wkv; if (!s) return;
  s.air += (s.air1 - s.air) * Math.min(1, dt * 18);
  const A = s.act; if (!A) return;
  A.t += dt;
  if (A.k !== "cloud" || !A.ride || A.T !== undefined) return;
  const L = A.pts.at(-1);
  if (Math.hypot(h.x - L[0], h.y - L[1]) >= CL.gapPt && A.pts.length < CL.maxPts) A.pts.push([Math.round(h.x), Math.round(h.y)]);
}
