/* ── 히든 직업 BLACK DRAGON 014(흑룡) 판정 — 발도 3타 · 주력기 14종 · 천하무쌍·절룡 · 역린 · 역린개방(12월 30일 사용자 전투 기획 v2.0, 12월 31일 실제 게임) ─────────────
   수치는 blackdragonData.js. 여기서는 셈만 하고, 화면은 연출(fx sk_hr_*)과 h.hr 상태(blackdragonArt.js)만 그린다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "blackdragon", jobs: { blackdragon: { lv, xp, tr } }, version: 1 }.
   상태 h.hr — 대기 · 지금 하는 기술 act(한 번에 하나) · 예약 q · 이동 move · 미리 누른 기술 buf · 각성. 저장하지 않는다.
   기술은 next 에 끝나고 다음 행동이 된다. 그 뒤의 타격은 q 에 예약해 정한 자리에서 끝까지 들어간다. 빠른 이동에 무적은 없다.
   역린 구간과 각성은 처음 발도한 때의 값(A.src)이 후속타까지 간다. 자리 셈은 checkmaterJob.js, 엔진 E 는 rpg.js leviathanEngine 을 함께 쓴다.
   손님 화면은 스냅샷 값 h.hrv(영웅 줄 82, packBlackdragon). 둘을 함께 읽는 것은 blackdragonSeen. */
import { hjLockOf } from "./hiddenLock.js";
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";
import { faceAim } from "./faceDir.js";
import { gd, off, unit, foes, lane, wallCut, nearest, aim, spot, cleanCkJob, ckJobNeed, ckTrainNeed } from "./checkmaterJob.js";
import { BD_SWORD, BLACKDRAGON, BLACKDRAGON_ID, BLACKDRAGON_NAME, BD_SCALE, BD_AWAKE as AW, BD_BASIC as BA, BD_BUFFER, BD_SKILLS, BD_SLOTS, BD_JOB as JB, BD_COLORS, BD_TRAIN_NAMES, BD_TRAIN_OF, bdDmgMul, bdP, bdTier } from "./blackdragonData.js";
import { acFarOf, acSwing } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const DIM = "#c9c0a8", WARN = "#f0dcb4", RED = "#e0584a", TAU = Math.PI * 2, LOCK = 100, CALM = 20;   // LOCK — 포인터 둘레에서 적을 찾는 거리 · CALM — 싸움이 끝났다고 보는 시간(초)

export const blackdragonOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === BLACKDRAGON_ID && h.bag.hj.jobs?.[BLACKDRAGON_ID] && (BLACKDRAGON.live || h.map === "sandbox"));

// 그림 — 손님 화면은 스냅샷 값(h.hrv)
export const blackdragonLook = (h) => !!h && (!!h.hrv || blackdragonOn(h));
const jobOf = (h) => { const J = h.bag.hj.jobs[BLACKDRAGON_ID]; if (!Array.isArray(J.tr) || !Number.isFinite(J.xp)) Object.assign(J, cleanCkJob(J)); return J; };   // 저장 칸 { lv, xp, tr } — 상한이 같아 cleanCkJob 을 함께 쓴다

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다 */
export function unlockBlackdragon(h, opt = {}) {
  const old = h.bag.hj?.jobs || {};
  h.bag.hj = { active: BLACKDRAGON_ID, jobs: { ...old, [BLACKDRAGON_ID]: cleanCkJob({ ...cleanCkJob(old[BLACKDRAGON_ID]), ...(opt.lv ? { lv: opt.lv, xp: 0 } : {}), ...(opt.tr ? { tr: opt.tr } : {}) }) }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null; h.ks = null; h.ksv = null; h.dc = null; h.dcv = null; h.wm = null; h.wmv = null; h.ckv = null; h.wkv = null;
  if (h.bag.bd?.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null; h.bag.e = 0; h.hr = null; h.hrv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export function dropBlackdragon(h) {
  if (h.bag?.hj?.active !== BLACKDRAGON_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  h.hr = null; h.hrv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 직업 경험치 · 연마 — 체크메이터와 같은 꼴. 1분에 직업 경험치 perMin 까지 ── */
const grew = (E, g, h, text, up) => { h.bag.v = (h.bag.v || 0) + 1; E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - (up ? 140 : 160), text, color: BD_COLORS.gold, t: 1.4, life: 1.4, who: h.pi, ...(up ? { snd: "lvup" } : {}) }); };
function trainXp(E, g, h, i) {
  const q = jobOf(h).tr[i];
  if (!q || q[0] >= JB.train.max) return;
  const was = q[0];
  q[1] += JB.train.cast * growMul(h);
  while (q[0] < JB.train.max && q[1] >= ckTrainNeed(q[0])) { q[1] -= ckTrainNeed(q[0]); q[0] += 1; }
  if (q[0] >= JB.train.max) q[1] = 0;
  if (q[0] > was) grew(E, g, h, `${BD_TRAIN_NAMES[i]} ${q[0]}`);
}
// 처치 — 직업 경험치(허수아비 제외)
export function blackdragonKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n0 = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) {
    if (!blackdragonOn(h)) continue;
    const J = jobOf(h), s = st(h);
    if (J.lv >= JB.maxLv) continue;
    if (!s.xm || (g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
    const n = Math.min(n0, JB.xp.perMin - s.xm[1]), was = J.lv;
    if (n <= 0) continue;
    s.xm[1] += n; J.xp += n * growMul(h);
    while (J.lv < JB.maxLv && J.xp >= ckJobNeed(J.lv)) { J.xp -= ckJobNeed(J.lv); J.lv += 1; }
    if (J.lv >= JB.maxLv) J.xp = 0;
    if (J.lv > was) grew(E, g, h, `${BLACKDRAGON_NAME} 직업 레벨 ${J.lv}`, 1);
  }
}

const NO_CD = Object.fromEntries(Object.keys(BD_SKILLS).map((k) => [k, 0]));
const st = (h) => h.hr || (h.hr = { map: h.map, cd: { ...NO_CD }, act: null, q: [], move: null, air: 0, buf: null, step: 0, stepT: 0, awake: 0, open: 0, calm: 0, fix: 0, draw: 0 });
const ratio = (h) => Math.max(0, Math.min(1, (h.hp || 0) / (h.max || 1)));

/* ── 도움 함수 ── */
const look = (h, ax, ay) => { st(h).look = [ax, ay]; faceAim(h, ax, ay); };   // 몸과 검이 함께 보는 쪽 — 기술 도중에는 걷기 키가 몸을 돌리지 못한다(blackdragonAimLock)
const say = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
/* 뽑은 검의 휘두름 — 검기가 나가는 때와 도는 쪽에 손의 검을 맞춘다. sd 1 내려 베기 · -1 올려 베기(바라보는 쪽 기준), t 는 베기까지 남은 시간의 음수
   p 는 바로 앞 칼이 끝난 쪽(이어 베기), fresh 는 검집에서 막 뽑는 칼 */
const CUTS = { slash: 0, line: 0, ring: 0, petal: 0, sever: 0, fallcut: 1, rise: -1 };
function swing(h, sd, t = 0) {
  const s = st(h), c = s.cut;
  if (c && t >= 0 && c.t < 0.06) { if (c.t < 0) { c.t = 0; if (sd) c.sd = sd; } return; }   // 기다리던 칼이 나간다 · 같은 순간의 두 번째 검기
  s.cut = { t, age: 0, sd: sd || -(c?.sd ?? -1), p: c && c.t >= 0 && c.t < BD_SWORD.hold ? c.sd : 0, fresh: !(s.out > 0) };
}
const F = (E, g, h, kind, life, o = {}) => {
  if (kind in CUTS) swing(h, kind === "slash" ? (o.step % 2 ? -1 : 1) : CUTS[kind]);
  return E.fx(g, h.map, { kind: `sk_hr_${kind}`, pi: h.pi, by: h.pi, t: life, life, ...o });
};
const snd = (E, g, h, s, kick) => E.fx(g, h.map, { kind: "sound", t: 0.2, life: 0.2, snd: s, ...(kick ? { kick, kickBy: h.pi } : {}) });
const later = (h, t, fn) => st(h).q.push({ t, map: h.map, fn });
const halt = (g, h, sec) => { if (h.pi === g.mySeat && h.map === "sandbox") g.halt = sec; };   // 큰 타격의 짧은 정지 — 연습장 루프만 읽는다
const at = (A, k, T, fn) => { if (!A.on[k] && A.t >= T - 1e-6) { A.on[k] = 1; fn(); } };
const post = (h, A, T, fn) => later(h, Math.max(0, T - A.t), fn);                             // 다음 행동 뒤에 들어갈 타격
const cone = (E, g, h, x, y, ax, ay, r, half, core = 45) => foes(E, g, h, x, y, wide(E, h, r)).filter((o) => { const [dx, dy, d] = unit(E, x, y, o.x, o.y); return d <= core || dx * ax + dy * ay >= Math.cos(half); });
const area = (E, g, h, x, y, r) => foes(E, g, h, x, y, wide(E, h, r));
const pathOf = (E, h, x, y, ax, ay, len) => wallCut(E, h, ax, ay, len, x, y);
const front = (E, h, A, d) => off(E, h.x, h.y, A.ax, A.ay, pathOf(E, h, h.x, h.y, A.ax, A.ay, d));
const again = (A) => { const v = A.again; A.again = 0; return v; };
const makeSrc = (E, h, basic) => { const s = st(h), tier = bdTier(ratio(h)); return { cast: Object.assign(E.cast(h, basic ? "basic" : s.act?.k === "end" ? "ult" : "hr"), { k: basic ? "tap" : s.act?.k }), basic, k: basic ? "tap" : s.act?.k, tier, awake: s.awake > 0, base: E.base(h) * (1 + BD_SCALE[tier][1]) * bdDmgMul(jobOf(h), basic ? "tap" : s.act?.k) }; };

function each(E, g, h, src, list, mul, { cc, sm, ax, ay } = {}) {
  for (const o of list) {
    const prev = h.cast; h.cast = src.cast;
    try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * (typeof mul === "function" ? mul(o) : mul)); } finally { h.cast = prev; }
    F(E, g, h, "hit", sm ? 0.22 : 0.34, { x: o.x, y: o.y, sm, ax, ay });
    if (cc) E.cc(g, h, o, cc);
  }
  if (list.length) st(h).calm = 0;
  if (!src.fed && list.some((o) => o.type !== "dummy")) { src.fed = 1; trainXp(E, g, h, BD_TRAIN_OF[src.k]); }   // 시전마다 한 번
  return list.length;
}
const boom = (E, g, h, src, x, y, r, mul, o) => each(E, g, h, src, area(E, g, h, x, y, r), mul, o);
// 큰 마무리 — 소리 · 흔들림 · 짧은 정지를 함께
const finish = (E, g, h, kick = 0.14, stop = 0.05) => { snd(E, g, h, "ckSlam", kick); snd(E, g, h, "hrRoar"); halt(g, h, stop); };

/* ── 본체 이동 — 막힌 곳 앞에서 멈춘다. air 도착 높이 · arc 사이에 솟는 높이(그림만 뜬다). 지나온 길에 먹빛 잔상을 남긴다 ── */
// 기술을 쓰면서 걷는다(12월 31일 사용자) — 걷는 중이면 기술 도중의 저절로 옮김은 하지 않고 뜨고 내리기만 한다. 처음 다가서기와 직접 다시 누른 이동(must)은 그대로
const walking = (h) => !!(h.hold?.length || h.dest);
const mine = (h) => st(h).act?.t > 0 && walking(h);
function glide(E, g, h, x, y, dur, { air = 0, arc = 0, ghost = 1, must = 0 } = {}) {
  if (!must && mine(h)) [x, y] = [h.x, h.y];
  const s = st(h), [ax, ay, d] = unit(E, h.x, h.y, x, y), to = { x, y };
  if (d > 1) { const l = pathOf(E, h, h.x, h.y, ax, ay, d); [to.x, to.y] = off(E, h.x, h.y, ax, ay, l); }
  E.keep(to, h.map);
  s.move = { t: 0, dur, from: [h.x, h.y], to: [to.x, to.y], a0: s.air, a1: air, arc, own: must || !(s.act?.t > 0) };
  if (ghost && Math.hypot(to.x - h.x, to.y - h.y) > 24) F(E, g, h, "ghost", 0.34, { x: h.x, y: h.y, x1: to.x, y1: to.y, z0: s.air, z1: air, dir: Math.abs(to.x - h.x) < 8 ? h.dir : to.x < h.x ? -1 : 1 });
  return [to.x, to.y];
}
// 원을 따라 돈다 — 막힌 자리에서는 그 앞에 선다
const orbit = (h, cx, cy, r, a0, a1, dur) => { if (!mine(h)) st(h).move = { t: 0, dur, orb: [cx, cy, r, a0, a1], a0: st(h).air, a1: 0, arc: 0 }; };
// 직접 고른 쪽 — 다시 누르며 겨눈 포인터 · 누르고 있는 걷기 키. 없으면 null
function steer(E, h, A, x = h.x, y = h.y) {
  if (A.pt) { const [ax, ay, d] = unit(E, x, y, A.pt[0], A.pt[1]); if (d > 12) return [ax, ay]; }
  return h.hrPt ? null : keysOf(h);               // 포인터로 겨누는 사람의 걷기 키는 걷는 데만 쓴다
}
function keysOf(h) { const H = h.hold || [], dx = (H.includes("right") ? 1 : 0) - (H.includes("left") ? 1 : 0), dy = (H.includes("down") ? 1 : 0) - (H.includes("up") ? 1 : 0), l = Math.hypot(dx, dy); return l ? [dx / l, dy / l] : null; }

/* ── 시전 ── */
function begin(E, g, h, k, more = {}) {
  const s = st(h), D = BD_SKILLS[k], A = s.act = { k, t: 0, ax: h.dir || 1, ay: 0, on: {}, pt: null, end: D.next, x: h.x, y: h.y, ...more };
  A.src = makeSrc(E, h); s.step = 0; s.cd[k] = D.cd; s.draw = D.next + 0.12; look(h, A.ax, A.ay);
  swing(h, k === "heaven" ? -1 : 1, -Math.min(0.2, ...Object.values(D).map((v) => v?.at).filter((v) => v > 0)));
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text: D.name, color: RED, who: h.pi, t: 0.8, life: 0.8 });
  snd(E, g, h, "hrDraw");
  return A;
}
// 곧은 발도 — 겨눈 쪽. 길 위의 첫 적 o 와 거리 d
function line(E, g, h, k, len) {
  const [ax, ay] = aim(E, g, h, len), A = begin(E, g, h, k, { ax, ay }), D = BD_SKILLS[k];
  A.o = lane(E, g, h, h.x, h.y, ax, ay, len, D.w).sort((a, b) => gd(E, h.x, h.y, a) - gd(E, h.x, h.y, b))[0] || null; A.from = [h.x, h.y];
  return A;
}
// 자리 발도 — 포인터 둘레의 적, 없으면 그 자리가 중심
function place(E, g, h, k, reach) {
  const p = spot(E, g, h, reach), o = nearest(E, g, h, p[0], p[1], LOCK) || (h.inputPt ? null : nearest(E, g, h, h.x, h.y, reach)), A = begin(E, g, h, k);
  A.o = o; [A.x, A.y] = o ? [o.x, o.y] : p;
  const [ax, ay, d] = unit(E, h.x, h.y, A.x, A.y); [A.ax, A.ay] = d > 1 ? [ax, ay] : E.face(h); look(h, A.ax, A.ay); A.from = [h.x, h.y];
  return A;
}
// 첫 칼에 벤 적만 중심이 따라간다. 피한 적은 쫓지 않는다
function track(E, g, h, A, far = 150) { if (A.o && A.got && E.alive(g, h, A.o, h.map) && gd(E, A.x, A.y, A.o) < far) [A.x, A.y] = [A.o.x, A.o.y]; }
const first = (E, g, h, A, list, mul, o) => { A.got = !!A.o && list.includes(A.o); return each(E, g, h, A.src, list, mul, o); };
const ringAt = (E, A, r, a) => off(E, A.x, A.y, Math.cos(a), Math.sin(a), r);

/* 각성 추가 공격 — 기술마다 한 번, 기본 총피해의 15%. 띄우거나 기절시키지 않는다 */
function wake(E, g, h, A, x, y, r = 150, wait = 0.1) {
  if (!A.src.awake || A.woke) return;
  A.woke = 1; const D = BD_SKILLS[A.k], mul = bdP(D.total * AW.extra), src = A.src, [ax, ay] = [A.ax, A.ay], [fx, fy] = A.from || [h.x, h.y];
  later(h, wait, () => {
    if (D.awk === "claw") { const [hx, hy] = [h.x, h.y]; each(E, g, h, src, cone(E, g, h, hx, hy, ax, ay, 185, 1.2), mul); F(E, g, h, "claw", 0.5, { x: hx, y: hy, ax, ay, r: 185 }); }
    else if (D.awk === "tail") {                   // 지나온 길 전체와 마무리 자리
      const [tx, ty, len] = unit(E, fx, fy, x, y), set = new Set([...lane(E, g, h, fx, fy, tx, ty, len, 110), ...area(E, g, h, x, y, 100)]);
      each(E, g, h, src, [...set], mul); F(E, g, h, "tail", 0.5, { x: fx, y: fy, x1: x, y1: y });
    } else { boom(E, g, h, src, x, y, r, mul); F(E, g, h, "jaws", 0.55, { ax, ay, x, y, r: r * 1.15, gold: 1 }); }
    snd(E, g, h, "ckCross", 0.08);
  });
}

/* 스킬 — cast 는 처음 누름, tick 은 매 순간(A.t 는 시전 뒤 시간). A.again 은 다시 누름, A.up 은 뗌 */
const S = {
  /* 01 흑룡발도 — 한 걸음에 지나며 허리를 베고, 칼길 끝에서 용의 턱이 닫힌다. 이동 키를 뒤로 당기면 적 앞에서 멈춘다 */
  draw: {
    cast(E, g, h) {
      const D = acFarOf(h, BD_SKILLS.draw), A = line(E, g, h, "draw", D.len), k = keysOf(h), d = A.o ? gd(E, h.x, h.y, A.o) : 0, stay = k && k[0] * A.ax + k[1] * A.ay < -0.5;
      A.len = pathOf(E, h, h.x, h.y, A.ax, A.ay, A.o ? d + D.past : D.len);
      if (A.o) [A.x, A.y] = [A.o.x, A.o.y]; else [A.x, A.y] = off(E, h.x, h.y, A.ax, A.ay, A.len * 0.6);
      glide(E, g, h, ...off(E, h.x, h.y, A.ax, A.ay, stay ? Math.max(0, A.o ? d - 58 : 0) : A.len), D.dash);
      const { x, y, src, ax, ay } = A;
      post(h, A, D.jaw.at, () => { boom(E, g, h, src, x, y, D.jaw.r, D.jaw.mul); F(E, g, h, "burst", 0.5, { x, y, r: D.jaw.r }); finish(E, g, h, 0.1, 0.04); wake(E, g, h, A, ...off(E, x, y, ax, ay, 40)); });
      post(h, A, D.jaw.at - 0.2, () => F(E, g, h, "jaws", 0.62, { ax, ay, x, y, r: D.jaw.r * 1.35, bite: 0.2 }));
    },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.draw);
      at(A, "cut", D.cut.at, () => { first(E, g, h, A, lane(E, g, h, ...A.from, A.ax, A.ay, Math.max(A.len, 60), D.w), D.cut.mul, { ax: A.ax, ay: A.ay }); F(E, g, h, "line", 0.42, { x: A.from[0], y: A.from[1], ax: A.ax, ay: A.ay, len: A.len + 60, w: 1.15 }); halt(g, h, 0.03); });
    },
  },
  /* 02 역린참 — 검집으로 밀며 대각선, 손목을 뒤집어 반대 대각선. 0.2초 안에 공격을 흘리면 등 뒤로 돌아 한 번 더 벤다 */
  cross: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.cross), [ax, ay] = aim(E, g, h, D.r), A = begin(E, g, h, "cross", { ax, ay }); F(E, g, h, "guard", D.parry.win + 0.08, { x: h.x + ax * 26, y: h.y + ay * 18 }); post(h, A, D.b.at, () => { const x = h.x, y = h.y; each(E, g, h, A.src, cone(E, g, h, x, y, A.ax, A.ay, D.r, D.half), D.b.mul, { ax: -A.ax, ay: A.ay }); F(E, g, h, "slash", 0.4, { x, y, ax: A.ax, ay: A.ay, r: D.r * 1.12, step: 1, tilt: 1 }); F(E, g, h, "drake", 0.6, { x, y, ax: A.ax, ay: A.ay, shape: "arc", r: D.r, step: 1, k: 0.62 }); F(E, g, h, "wound", 0.6, { ...cxy(off(E, x, y, A.ax, A.ay, 80)), r: 100 }); finish(E, g, h, 0.12); }); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.cross), Q = D.parry;
      if (A.ok && !A.on.ok) {
        A.on.ok = 1; const o = A.ok, [ax, ay] = unit(E, h.x, h.y, o.x, o.y); say(E, g, h, "정밀 반격", WARN); snd(E, g, h, "ckRay"); halt(g, h, 0.06); F(E, g, h, "parry", 0.35, { x: h.x + ax * 26, y: h.y - 32 + ay * 16 });
        glide(E, g, h, ...off(E, o.x, o.y, ax, ay, 56), 0.08, { must: 1 }); [A.ax, A.ay] = [-ax, -ay]; look(h, A.ax, A.ay);
        later(h, Q.at, () => { boom(E, g, h, A.src, o.x, o.y, Q.r, Q.mul); F(E, g, h, "line", 0.4, { x: o.x + ax * 120, y: o.y + ay * 90, ax: -ax, ay: -ay, len: 240, w: 1 }); snd(E, g, h, "ckCross", 0.08); });
      }
      at(A, "a", D.a.at, () => { first(E, g, h, A, cone(E, g, h, h.x, h.y, A.ax, A.ay, D.r, D.half), D.a.mul, { ax: A.ax, ay: A.ay }); F(E, g, h, "slash", 0.36, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, r: D.r, step: 0, tilt: 1 }); snd(E, g, h, "ckCut"); halt(g, h, 0.03); });
    },
  },
  /* 03 용아관통 — 곧게 뽑아 찌르고, 다시 누르면 좌우로 비켜서며 뽑아 벤다. 그냥 두면 온 길로 빠지며 당겨 벤다 */
  fang: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.fang), A = line(E, g, h, "fang", D.len), d = A.o ? gd(E, h.x, h.y, A.o) : D.step + 60; glide(E, g, h, ...front(E, h, A, Math.max(0, Math.min(d - 62, D.len))), 0.07); [A.x, A.y] = A.o ? [A.o.x, A.o.y] : off(E, h.x, h.y, A.ax, A.ay, d); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.fang);
      at(A, "a", D.a.at, () => { const [x, y] = A.from, len = pathOf(E, h, x, y, A.ax, A.ay, D.len); first(E, g, h, A, lane(E, g, h, x, y, A.ax, A.ay, len, D.w), D.a.mul, { ax: A.ax, ay: A.ay }); F(E, g, h, "fang", 0.45, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: 210 }); { const [x1, y1] = off(E, h.x, h.y, A.ax, A.ay, 330); F(E, g, h, "drake", 0.55, { x: h.x, y: h.y, x1, y1, shape: "dash", k: 0.6 }); } snd(E, g, h, "ckHit"); halt(g, h, 0.03); });
      at(A, "turn", D.turn, () => {
        const px = -A.ay, py = A.ax, v = A.again ? steer(E, h, A) : null, sd = !A.again ? 0 : v && v[0] * px + v[1] * py < 0 ? -1 : 1, { x, y, src } = A, from = [h.x, h.y];
        if (sd) { const p = off(E, x, y, px * sd, py * sd, D.side); glide(E, g, h, ...p, 0.1, { must: 1 }); } else glide(E, g, h, ...A.from, 0.1);
        const [bx, by] = sd ? [px * sd, py * sd] : [-A.ax, -A.ay]; if (sd) look(h, -px * sd, -py * sd);
        post(h, A, D.b.at, () => { boom(E, g, h, src, x, y, D.b.r, D.b.mul, { ax: bx, ay: by }); F(E, g, h, "line", 0.45, { x: x - bx * 130, y: y - by * 130 * E.squash, ax: bx, ay: by, len: 270, w: 1.3 }); F(E, g, h, "burst", 0.45, { x, y, r: 95 }); finish(E, g, h, 0.1, 0.04); A.from = from; wake(E, g, h, A, x, y); });
      });
    },
  },
  /* 04 흑룡난무 — 앞뒤를 네 번 바꾸며 네 줄씩 열여섯 칼길, 마지막은 머리 위에서 발끝까지. 다시 누르면 바로 마지막 칼 */
  flurry: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.flurry), A = place(E, g, h, "flurry", D.reach); A.a0 = Math.atan2(-A.ay, -A.ax); glide(E, g, h, ...ringAt(E, A, D.ring, A.a0 + Math.PI), 0.06); A.n = 0; A.side = 0; F(E, g, h, "drake", 1.05, { x: A.x, y: A.y, shape: "ring", r: 185, a0: A.a0, squeeze: D.last.at, k: 0.62, red: 1 }); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.flurry);
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, A.x, A.y, D.r), D.a.mul, { ax: A.ax, ay: A.ay }); web(0); snd(E, g, h, "ckCross", 0.06); halt(g, h, 0.03); });
      if (A.T === undefined && A.again && A.on.a) { A.T = A.t + D.cutIn; A.end = A.T; }
      if (A.T === undefined) while (A.n < D.n && A.t >= D.a.at + (A.n + 1) * D.gap - 1e-6) {
        A.n++; track(E, g, h, A); each(E, g, h, A.src, area(E, g, h, A.x, A.y, D.r), D.mul, { sm: 1 }); web(A.n); if (A.n % 2) snd(E, g, h, "ckCut");
        if (A.n % 4 === 0 && ++A.side < D.swaps) glide(E, g, h, ...ringAt(E, A, D.ring, A.a0 + (A.side % 2 ? 0 : Math.PI) + (A.side > 1 ? 0.7 : 0)), 0.06), look(h, A.x - s.move.to[0], (A.y - s.move.to[1]) / E.squash);
      }
      const go = A.T !== undefined ? A.T : A.n >= D.n ? D.last.at : null;
      if (go !== null) at(A, "last", go - 0.14, () => { track(E, g, h, A); const { x, y, src } = A, [ax, ay, d] = unit(E, h.x, h.y, x, y); if (d > 1) { A.ax = ax; A.ay = ay; look(h, ax, ay); }
        F(E, g, h, "rift", 0.7, { x, y, w: 1, lead: 0.12 }); post(h, A, go, () => { boom(E, g, h, src, x, y, D.last.r, D.last.mul); F(E, g, h, "burst", 0.6, { x, y, r: D.last.r, big: 1 }); finish(E, g, h, 0.16, 0.06); wake(E, g, h, A, x, y); }); });
      function web(i) { const a = i * 2.4 + A.a0, R = 135; F(E, g, h, "petal", 0.34, { x: A.x, y: A.y, ax: Math.cos(a), ay: Math.sin(a), r: R * (i ? 1.3 : 1.7) }); }
    },
  },
  /* 05 회천룡섬 — 낮게 한 바퀴, 발밑에서 위로 한 바퀴. 흑룡이 나선으로 솟고 적과 함께 내려앉는다 */
  spin: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.spin), [ax, ay] = aim(E, g, h, D.r); begin(E, g, h, "spin", { ax, ay }); snd(E, g, h, "ckRush:0.1"); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.spin);
      at(A, "s1", D.a.at - 0.05, () => F(E, g, h, "ring", 0.36, { x: h.x, y: h.y, r: D.r, ax: A.ax, ay: A.ay, dir: A.ax < 0 ? -1 : 1 }));
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, h.x, h.y, D.r), D.a.mul); snd(E, g, h, "ckCut"); halt(g, h, 0.03); });
      at(A, "s2", D.b.at - 0.06, () => { F(E, g, h, "ring", 0.4, { x: h.x, y: h.y, r: D.r * 0.9, ax: -A.ax, ay: -A.ay, dir: A.ax < 0 ? -1 : 1, up: 1 }); F(E, g, h, "drake", 0.8, { x: h.x, y: h.y, ax: s.look?.[0] ?? h.dir, shape: "helix", r: 95, top: 230, k: 0.8 }); });
      at(A, "b", D.b.at, () => { boom(E, g, h, A.src, h.x, h.y, D.r, D.b.mul, { cc: { air: D.b.air } }); snd(E, g, h, "ckHit"); });
      at(A, "drop", D.b.at + 0.02, () => {
        const v = steer(E, h, A), to = v ? off(E, h.x, h.y, ...v, pathOf(E, h, h.x, h.y, ...v, D.land.step)) : [h.x, h.y]; glide(E, g, h, ...to, 0.23, { arc: 70, ghost: 0 });
        post(h, A, D.land.at, () => { const p = [h.x, h.y]; boom(E, g, h, A.src, ...p, D.land.r, D.land.mul); F(E, g, h, "burst", 0.6, { ...cxy(p), r: D.land.r, big: 1 }); F(E, g, h, "crack", 0.9, { ...cxy(p), r: D.land.r }); finish(E, g, h, 0.16, 0.05); wake(E, g, h, A, ...p); });
      });
    },
  },
  /* 06 용린쇄격 — 비늘을 펼쳐 넓게 베고, 칼끝 한 점에 포개어 내려친다. 가운데에 맞으면 비늘이 안으로 모이고 가장자리에 맞으면 부채꼴로 튄다 */
  scales: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.scales), [ax, ay] = aim(E, g, h, D.r), o = nearest(E, g, h, h.x, h.y, D.r); const A = begin(E, g, h, "scales", { ax, ay }); A.d = o ? Math.min(120, Math.max(50, gd(E, h.x, h.y, o))) : D.b.ahead; },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.scales);
      at(A, "a", D.a.at, () => { first(E, g, h, A, cone(E, g, h, h.x, h.y, A.ax, A.ay, D.r, D.half), D.a.mul, { ax: A.ax, ay: A.ay }); F(E, g, h, "slash", 0.4, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, r: D.r, step: 0 }); F(E, g, h, "scales", D.c.at - D.a.at + 0.4, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, r: D.r, ...pxy(front(E, h, A, A.d)), fold: D.b.at - D.a.at, pop: D.c.at - D.a.at }); F(E, g, h, "drake", 0.6, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, shape: "arc", r: D.r * 0.9, step: 0, k: 0.62 }); snd(E, g, h, "ckCut"); halt(g, h, 0.03); });
      at(A, "b", D.b.at, () => {
        const [x, y] = front(E, h, A, A.d), src = A.src, { ax, ay } = A, [hx, hy] = [h.x, h.y]; boom(E, g, h, src, x, y, D.b.r, D.b.mul); F(E, g, h, "slash", 0.34, { x: h.x, y: h.y, ax, ay, r: D.r * 0.85, step: 1, tilt: 1 }); F(E, g, h, "crack", 0.8, { x, y, r: 85 }); snd(E, g, h, "ckHit", 0.08);
        post(h, A, D.c.at, () => { const core = area(E, g, h, x, y, D.c.core), rest = cone(E, g, h, hx, hy, ax, ay, D.c.r, D.c.half, 0).filter((o) => !core.includes(o)); each(E, g, h, src, [...core, ...rest], D.c.mul); F(E, g, h, "burst", 0.55, { x, y, r: 130 }); finish(E, g, h, 0.14, 0.05); wake(E, g, h, A, x, y); });
      });
    },
  },
  /* 07 묵뢰일섬 — 누르는 순간 적의 등 뒤에 서 있다(12월 31일 사용자). 고른 적은 첫 칼과 폭발을 꼭 맞는다. 가로지른 길에 붉은 전류가 남는다. 다시 누르면 번개를 타고 돌아가며 되베고, 두면 도착점에서 터진다 */
  thunder: {
    cast(E, g, h) {
      const D = acFarOf(h, BD_SKILLS.thunder), v = aim(E, g, h, D.len), by = (x, y) => (a, b) => gd(E, x, y, a) - gd(E, x, y, b), p = h.inputPt && spot(E, g, h, D.len);
      const o = (p && nearest(E, g, h, ...p, LOCK)) || lane(E, g, h, h.x, h.y, ...v, D.len, D.w).sort(by(h.x, h.y))[0] || nearest(E, g, h, h.x, h.y, D.len) || null;   // 포인터 둘레 → 겨눈 길 → 가장 가까운 적
      const u = o && unit(E, h.x, h.y, o.x, o.y), [ax, ay] = u && u[2] > 1 ? u : v, A = begin(E, g, h, "thunder", { ax, ay, o }), from = A.from = [h.x, h.y];
      const gap = o && (o.rad || 16) + D.behind, land = (x, y, q, len) => { const to = cxy(off(E, x, y, ax * q, ay * q, len)); E.keep(to, h.map); return to; };
      let to = o ? land(o.x, o.y, 1, gap) : land(...from, 1, pathOf(E, h, ...from, ax, ay, D.len));
      if (o && !(E.open(to.x, to.y, h.map, h) && gd(E, o.x, o.y, to) > gap * 0.5)) to = land(o.x, o.y, -1, gap);   // 등 뒤가 벽이면 앞에 선다
      h.x = to.x; h.y = to.y; A.to = [to.x, to.y]; A.len = gd(E, ...from, to); st(h).move = null;
      F(E, g, h, "ghost", 0.34, { x: from[0], y: from[1], x1: to.x, y1: to.y, z0: st(h).air, z1: 0, dir: ax < 0 ? -1 : 1 }); st(h).air = 0;
      if (o) { const [lx, ly] = unit(E, to.x, to.y, o.x, o.y); look(h, lx, ly); }   // 등 뒤에서 적을 본다
    },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.thunder), sure = () => (A.o && E.alive(g, h, A.o, h.map) && gd(E, ...A.to, A.o) < D.len ? [A.o] : []), hitLane = () => [...new Set([...sure(), ...lane(E, g, h, ...A.from, A.ax, A.ay, Math.max(60, A.len), D.w)])];
      at(A, "a", D.a.at, () => {
        first(E, g, h, A, hitLane(), D.a.mul, { ax: A.ax, ay: A.ay }); F(E, g, h, "line", 0.4, { x: A.from[0], y: A.from[1], ax: A.ax, ay: A.ay, len: A.len + 50, w: 1 }); F(E, g, h, "bolt", D.boom.at - D.a.at, { x: A.from[0], y: A.from[1], x1: A.to[0], y1: A.to[1], own: h.pi }); F(E, g, h, "drake", 0.5, { x: A.from[0], y: A.from[1], x1: A.to[0], y1: A.to[1], shape: "dash", k: 0.95, red: 1 }); snd(E, g, h, "ckCross", 0.06); snd(E, g, h, "hrBolt"); halt(g, h, 0.03);
        post(h, A, D.boom.at, () => { if (A.back) return; const [x, y] = A.to, set = new Set([...hitLane(), ...area(E, g, h, x, y, D.boom.r)]); each(E, g, h, A.src, [...set], D.boom.mul); F(E, g, h, "thunder", 0.6, { x, y, r: D.boom.r }); snd(E, g, h, "hrBolt"); finish(E, g, h, 0.16, 0.05); wake(E, g, h, A, x, y); });
      });
      if (!A.back && A.on.a && A.t <= D.back.win && again(A)) {
        A.back = 1; A.end = Math.max(D.next, A.t + D.back.rest); glide(E, g, h, ...A.from, 0.07, { must: 1 }); look(h, ...(A.o ? [A.ax, A.ay] : [-A.ax, -A.ay]));
        later(h, D.back.at, () => { each(E, g, h, A.src, hitLane(), D.back.mul, { ax: -A.ax, ay: -A.ay }); F(E, g, h, "line", 0.45, { x: A.to[0] + A.ax * 25, y: A.to[1] + A.ay * 20, ax: -A.ax, ay: -A.ay, len: A.len + 50, w: 1.3 }); F(E, g, h, "drake", 0.5, { x: A.to[0], y: A.to[1], x1: A.from[0], y1: A.from[1], shape: "dash", k: 0.95, red: 1 }); F(E, g, h, "thunder", 0.5, { ...cxy(off(E, ...A.from, A.ax, A.ay, A.len * 0.6)), r: 105 }); snd(E, g, h, "hrBolt"); finish(E, g, h, 0.12, 0.05); const to = A.from; A.from = A.to; wake(E, g, h, A, ...to); });
      }
    },
  },
  /* 08 흑룡교살 — 반 바퀴씩 원을 닫고, 흑룡이 안쪽을 조이면 지름을 가로질러 끊는다. 마지막 칼의 방향은 직접 튼다 */
  coil: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.coil), A = place(E, g, h, "coil", D.reach), d = Math.min(D.ring, gd(E, h.x, h.y, A)); A.a0 = Math.atan2(-A.ay, -A.ax); if (gd(E, h.x, h.y, A) > D.ring + 5) glide(E, g, h, ...ringAt(E, A, D.ring, A.a0), 0.06); A.rad = Math.max(40, d); F(E, g, h, "drake", 1.0, { x: A.x, y: A.y, shape: "ring", r: D.r, a0: A.a0, squeeze: D.c.at, k: 0.85 }); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.coil), half = (i) => { F(E, g, h, "ring", 0.42, { x: A.x, y: A.y, r: D.r, a: A.a0 + i * Math.PI, half: 1, dir: 1 }); orbit(h, A.x, A.y, D.ring, A.a0 + i * Math.PI, A.a0 + (i + 1) * Math.PI, 0.16); };
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, A.x, A.y, D.r), D.a.mul); half(0); snd(E, g, h, "ckCross", 0.06); halt(g, h, 0.03); });
      at(A, "b", D.b.at, () => { boom(E, g, h, A.src, A.x, A.y, D.r, D.b.mul); half(1); snd(E, g, h, "ckCut"); });
      at(A, "c", D.c.at, () => {
        boom(E, g, h, A.src, A.x, A.y, D.r, D.c.mul); F(E, g, h, "squeeze", 0.4, { x: A.x, y: A.y, r: D.r }); snd(E, g, h, "ckGrind:0.2");
        const v = steer(E, h, A) || (([ax, ay, d]) => (d > 5 ? [ax, ay] : [A.ax, A.ay]))(unit(E, h.x, h.y, A.x, A.y)), { x, y, src } = A; [A.ax, A.ay] = v; look(h, ...v); const from = off(E, x, y, ...v, -D.d.len / 2);
        glide(E, g, h, ...off(E, x, y, ...v, D.ring), 0.12); F(E, g, h, "line", D.d.at - D.c.at + 0.4, { x: from[0], y: from[1], ax: v[0], ay: v[1], len: D.d.len, w: 1.7, wait: D.d.at - D.c.at - 0.05 });
        post(h, A, D.d.at, () => { each(E, g, h, src, lane(E, g, h, ...from, ...v, D.d.len, D.d.w), D.d.mul, { ax: v[0], ay: v[1] }); F(E, g, h, "burst", 0.6, { x, y, r: 140, big: 1 }); finish(E, g, h, 0.18, 0.06); wake(E, g, h, A, x, y); });
      });
    },
  },
  /* 09 천룡낙검 — 올려 베어 띄우고, 공중에서 한 번 더, 검끝을 내리꽂으면 흑룡이 같은 자리를 꿰뚫는다 */
  fall: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.fall), A = place(E, g, h, "fall", D.reach); glide(E, g, h, ...front(E, h, A, Math.max(0, gd(E, h.x, h.y, A) - 55)), 0.07); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.fall);
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, A.x, A.y, D.r), D.a.mul, { cc: { air: D.a.air } }); F(E, g, h, "rise", 0.45, { x: A.x, y: A.y, dir: A.ax < 0 ? -1 : 1, r: 160 }); snd(E, g, h, "ckCross", 0.06); halt(g, h, 0.03); glide(E, g, h, h.x, h.y, 0.18, { air: D.hop, ghost: 0 }); });
      at(A, "b", D.b.at, () => { track(E, g, h, A); boom(E, g, h, A.src, A.x, A.y, D.r, D.b.mul, { sm: 1 }); F(E, g, h, "slash", 0.34, { x: h.x, y: h.y - D.hop, ax: A.ax, ay: A.ay, r: 130, step: 1, tilt: 1 }); snd(E, g, h, "ckCut"); });
      at(A, "dive", D.c.at - 0.12, () => {
        if (A.pt) { const [ax, ay, d] = unit(E, A.x, A.y, ...A.pt); [A.x, A.y] = off(E, A.x, A.y, ax, ay, pathOf(E, h, A.x, A.y, ax, ay, Math.min(90, d))); } else track(E, g, h, A);
        glide(E, g, h, ...off(E, A.x, A.y, A.ax, A.ay, -30), 0.12); F(E, g, h, "drake", 0.72, { x: A.x, y: A.y, ax: A.ax, shape: "dive", top: 420, hit: D.d.at - D.c.at + 0.12, k: 1.05 }); snd(E, g, h, "ckRush:0.1");
        const { x, y, src } = A; post(h, A, D.d.at, () => { boom(E, g, h, src, x, y, D.d.r, D.d.mul); F(E, g, h, "burst", 0.7, { x, y, r: D.d.r, big: 1 }); F(E, g, h, "crack", 1, { x, y, r: D.d.r }); finish(E, g, h, 0.2, 0.06); wake(E, g, h, A, x, y); });
      });
      at(A, "c", D.c.at, () => { boom(E, g, h, A.src, A.x, A.y, D.r, D.c.mul); F(E, g, h, "rift", 0.45, { x: A.x, y: A.y, w: 0.7, lead: 0 }); snd(E, g, h, "ckHit", 0.1); });
    },
  },
  /* 10 쌍룡멸참 — 검집과 칼날을 한순간에. 두 용이 가슴 앞에서 맞부딪친다. 밀착해야 첫 교차가 가장 세다 */
  twin: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.twin), [ax, ay] = aim(E, g, h, D.r), A = begin(E, g, h, "twin", { ax, ay }), o = nearest(E, g, h, h.x, h.y, D.r); if (o && gd(E, h.x, h.y, o) > 95) glide(E, g, h, ...front(E, h, A, gd(E, h.x, h.y, o) - 80), 0.07); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.twin);
      at(A, "a", D.a.at, () => { const [x, y] = [h.x, h.y]; first(E, g, h, A, cone(E, g, h, x, y, A.ax, A.ay, D.r, D.half), (o) => D.a.mul * (gd(E, x, y, o) <= D.near ? 1 : D.far), { ax: A.ax, ay: A.ay }); for (const i of [0, 1]) F(E, g, h, "slash", 0.38, { x, y, ax: A.ax, ay: A.ay, r: D.r * (1 - i * 0.12), step: i, tilt: 1 }); snd(E, g, h, "ckCross", 0.1); halt(g, h, 0.05); });
      at(A, "go", D.b.at - 0.12, () => { const [x, y] = front(E, h, A, D.c.ahead); for (const i of [0, 1]) F(E, g, h, "drake", 0.72, { x: h.x, y: h.y, x1: x, y1: y, ax: A.ax, ay: A.ay, shape: "twin", i, red: i, k: 0.85, hit: D.c.at - D.b.at + 0.12 }); snd(E, g, h, "ckRush:0.1"); });
      at(A, "b", D.b.at, () => {
        each(E, g, h, A.src, lane(E, g, h, h.x, h.y, A.ax, A.ay, pathOf(E, h, h.x, h.y, A.ax, A.ay, D.b.len), D.b.w), D.b.mul); snd(E, g, h, "ckHit", 0.06);
        const [x, y] = front(E, h, A, D.c.ahead), src = A.src; post(h, A, D.c.at, () => { boom(E, g, h, src, x, y, D.c.r, D.c.mul); F(E, g, h, "burst", 0.65, { x, y, r: D.c.r, big: 1 }); F(E, g, h, "wound", 0.5, { x, y, r: 125 }); finish(E, g, h, 0.18, 0.06); wake(E, g, h, A, x, y); });
      });
    },
  },
  /* 11 구룡연섬 — 아홉 번 각도를 달리해 같은 자리를 벤다. 세 번째 · 여섯 번째 뒤에 중심을 옮길 수 있다. 아홉 칼길에서 용이 쇄도한다 */
  nine: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.nine), A = place(E, g, h, "nine", D.reach); A.a0 = Math.atan2(A.ay, A.ax); A.n = 0; A.path = [[A.x, A.y, A.a0]]; glide(E, g, h, ...ringAt(E, A, D.ring, A.a0), 0.07); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.nine), cut = (a, w) => F(E, g, h, "petal", D.last.at - A.t, { x: A.x, y: A.y, ax: Math.cos(a), ay: Math.sin(a), r: 175 });
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, A.x, A.y, D.r), D.a.mul, { ax: A.ax, ay: A.ay }); cut(A.a0, 1.2); snd(E, g, h, "ckCross", 0.06); halt(g, h, 0.03); });
      while (A.n < D.n && A.t >= D.from + A.n * D.gap - 1e-6) {
        A.n++;
        if (A.n === 3 || A.n === 6) { const v = A.pt ? unit(E, A.x, A.y, ...A.pt) : null; if (v) { const d = pathOf(E, h, A.x, A.y, v[0], v[1], Math.min(D.shift, v[2] ?? D.shift)); [A.x, A.y] = off(E, A.x, A.y, v[0], v[1], d); A.pt = null; } else track(E, g, h, A); }
        const a = A.a0 + A.n * (Math.PI + TAU / 9); A.path.push([A.x, A.y, a]); glide(E, g, h, ...ringAt(E, A, D.ring, a), 0.06); look(h, -Math.cos(a), -Math.sin(a));
        boom(E, g, h, A.src, A.x, A.y, D.r, D.mul, { sm: 1 }); cut(a, 0.8); snd(E, g, h, "ckCut");
      }
      if (A.n >= D.n) at(A, "rush", D.from + (D.n - 1) * D.gap + 0.02, () => {
        const { x, y, src } = A, lead = D.last.at - A.t; A.path.forEach((q, i) => F(E, g, h, "drake", lead + 0.3, { x, y, a: q[2], shape: "rush", i, hit: lead, k: 0.62, red: i % 3 === 1 })); snd(E, g, h, `ckGather:${lead}`);
        post(h, A, D.last.at, () => { boom(E, g, h, src, x, y, D.last.r, D.last.mul); F(E, g, h, "burst", 0.75, { x, y, r: D.last.r, big: 1 }); F(E, g, h, "crack", 1, { x, y, r: D.last.r }); finish(E, g, h, 0.22, 0.07); wake(E, g, h, A, x, y); });
      });
    },
  },
  /* 12 흑룡검역 — 발밑에 검은 수면을 열고 분신과 교차로 벤다. 검을 꽂으면 거울처럼 갈라진 바닥에서 역방향 참격이 솟는다 */
  domain: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.domain), [ax, ay] = aim(E, g, h, D.r), A = begin(E, g, h, "domain", { ax, ay }); const { x, y } = A, src = A.src;
      F(E, g, h, "pool", 1.75, { x, y, r: D.r, ax, ay, clones: [[D.b2.at, 1], [D.c2.at, -1]], split: D.d.at });
      for (const [q, i] of [[D.b2, 0], [D.c2, 1]]) post(h, A, q.at, () => { boom(E, g, h, src, x, y, D.r, q.mul, { sm: 1 }); F(E, g, h, "ring", 0.36, { x, y, r: D.r * 0.8, a: Math.atan2(ay, ax) + i * Math.PI, half: 1, dir: i ? 1 : -1, dark: 1 }); snd(E, g, h, "ckCut"); });
      post(h, A, D.d.at, () => { boom(E, g, h, src, x, y, D.r, D.d.mul); F(E, g, h, "mirror", 0.75, { x, y, r: D.r, ax, ay }); finish(E, g, h, 0.24, 0.07); wake(E, g, h, A, x, y, 190); }); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.domain);
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, A.x, A.y, D.r), D.a.mul); F(E, g, h, "ring", 0.4, { x: A.x, y: A.y, r: D.r, ax: A.ax, ay: A.ay, dir: 1 }); snd(E, g, h, "ckCross", 0.1); halt(g, h, 0.04); });
      for (const [k, i] of [["b", 0], ["c", 1]]) at(A, k, D[k].at, () => { look(h, i ? -A.ax : A.ax, i ? -A.ay : A.ay); boom(E, g, h, A.src, A.x, A.y, D.r, D[k].mul); F(E, g, h, "slash", 0.36, { x: A.x, y: A.y, ax: i ? -A.ax : A.ax, ay: i ? -A.ay : A.ay, r: D.r * 0.92, step: i }); snd(E, g, h, "ckCut"); });
      at(A, "stab", D.next - 0.12, () => { F(E, g, h, "crack", 0.7, { x: A.x, y: A.y, r: 120 }); snd(E, g, h, "ckHit", 0.1); });
    },
  },
  /* 13 참천멸룡 — 누르고 있으면 흑룡이 검집으로 빨려 들어간다. 떼는 순간 발밑에서 하늘까지 벤다 */
  heaven: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.heaven), [ax, ay] = aim(E, g, h, D.len), A = begin(E, g, h, "heaven", { ax, ay }); A.end = Infinity; A.c = 0; A.pt = h.hrPt; snd(E, g, h, "ckGather:0.75"); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.heaven);
      if (A.T === undefined) {
        A.c = A.t <= D.tap ? 0 : Math.min(1, A.t / D.full); const v = steer(E, h, A); if (v) { [A.ax, A.ay] = v; look(h, ...v); }
        at(A, "full", D.full, () => { F(E, g, h, "parry", 0.3, { x: h.x, y: h.y - 30 }); snd(E, g, h, "ckRay"); });
        if (!(A.up || again(A))) return;                     // 누르고 있는 동안은 계속 쥔다. 떼야 나간다
        A.T = A.t <= D.tap ? 0 : A.t; A.end = A.T + D.next; A.m = D.quick + (1 - D.quick) * A.c; A.w = D.w[0] + (D.w[1] - D.w[0]) * A.c; const [x, y] = A.from = [h.x, h.y]; A.len = pathOf(E, h, x, y, A.ax, A.ay, D.len); s.cut.t = -D.a.at;
        F(E, g, h, "heaven", D.b.at + 0.55, { x, y, ax: A.ax, ay: A.ay, len: A.len, w: A.w, c: A.c, a: D.a.at - (A.t - A.T), b: D.b.at - (A.t - A.T) });
        const cut = lane, src = A.src, mid = off(E, x, y, A.ax, A.ay, A.len * 0.45), { ax, ay, len, w, m } = A;
        post(h, A, A.T + D.b.at, () => { each(E, g, h, src, cut(E, g, h, x, y, ax, ay, len, w), D.b.mul * m); finish(E, g, h, 0.22, 0.07); wake(E, g, h, A, ...mid, 190); });
      }
      at(A, "a", A.T + D.a.at, () => { const [x, y] = A.from; first(E, g, h, A, lane(E, g, h, x, y, A.ax, A.ay, A.len, A.w), D.a.mul * A.m, { ax: A.ax, ay: A.ay }); snd(E, g, h, "ckCross", 0.2); snd(E, g, h, "ckSlam"); halt(g, h, 0.06); });
    },
  },
  /* 14 종언·흑룡귀천 — 세 검로가 한 마리의 흑룡으로 이어진다. 용을 밟고 올라 승천하는 용과 엇갈리며 떨어진다 */
  end: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.end), A = place(E, g, h, "end", D.reach); glide(E, g, h, ...off(E, A.x, A.y, A.ax, A.ay, D.past), 0.08); F(E, g, h, "drake", 2.35, { x: A.x, y: A.y, ax: A.ax, ay: A.ay, shape: "end", k: 1.5, r: 190, cross: D.d.at }); F(E, g, h, "dim", 2.1, { x: A.x, y: A.y }); snd(E, g, h, "hrRoar"); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.end), cut = (sgn, w) => F(E, g, h, "line", 0.5, { x: A.x - A.ax * 190 * sgn, y: A.y - A.ay * 190 * sgn * E.squash, ax: A.ax * sgn, ay: A.ay * sgn, len: 380, w });
      at(A, "a", D.a.at, () => { first(E, g, h, A, area(E, g, h, A.x, A.y, D.r), D.a.mul, { ax: A.ax, ay: A.ay }); cut(1, 1.7); snd(E, g, h, "ckCross", 0.14); halt(g, h, 0.05); });
      at(A, "run", D.b.at - 0.08, () => { track(E, g, h, A); look(h, -A.ax, -A.ay); glide(E, g, h, ...off(E, A.x, A.y, A.ax, A.ay, -D.past), 0.08); });
      at(A, "b", D.b.at, () => { boom(E, g, h, A.src, A.x, A.y, D.r, D.b.mul); cut(-1, 1.5); snd(E, g, h, "ckCross", 0.1); });
      at(A, "c", D.c.at, () => {
        track(E, g, h, A); boom(E, g, h, A.src, A.x, A.y, D.r, D.c.mul, { cc: { air: D.c.air } }); F(E, g, h, "rise", 0.5, { x: A.x, y: A.y, dir: A.ax < 0 ? -1 : 1, r: 230 }); snd(E, g, h, "ckCross", 0.12); glide(E, g, h, A.x, A.y, 0.5, { air: D.hop, ghost: 0 });
        const { x, y, src } = A; post(h, A, D.d.at, () => { boom(E, g, h, src, x, y, D.d.r, D.d.mul); F(E, g, h, "burst", 1, { x, y, r: D.d.r, big: 2 }); F(E, g, h, "crack", 1.3, { x, y, r: D.d.r }); F(E, g, h, "rift", 0.8, { x, y, w: 1.8, lead: 0 }); finish(E, g, h, 0.32, 0.1); wake(E, g, h, A, x, y, 200, 0.14); });
      });
      at(A, "dive", D.next - 0.14, () => { glide(E, g, h, A.x, A.y, 0.13, {}); F(E, g, h, "fallcut", 0.4, { x: A.x, y: A.y, top: D.hop + 40, ax: A.ax }); snd(E, g, h, "ckRush:0.2"); });
    },
  },
  /* 무기 천하무쌍·절룡 — 색이 빠진 순간 이미 베었다. 검을 거두기 전에 다시 누르면 한 명에게 겹치고, 기다리면 부채꼴로 벌어진다 */
  sever: {
    cast(E, g, h) { const D = acFarOf(h, BD_SKILLS.sever), [ax, ay] = aim(E, g, h, D.len), A = begin(E, g, h, "sever", { ax, ay }); F(E, g, h, "still", 0.3, { x: h.x, y: h.y, who: h.pi }); glide(E, g, h, ...front(E, h, A, Math.min(D.step, Math.max(0, (nearest(E, g, h, h.x, h.y, 200) ? gd(E, h.x, h.y, nearest(E, g, h, h.x, h.y, 200)) : 200) - 55))), 0.08); },
    tick(E, g, h, s, A) {
      const D = acFarOf(h, BD_SKILLS.sever), list = () => cone(E, g, h, A.x, A.y, A.ax, A.ay, D.len, D.half, 60);
      at(A, "a", D.a.at, () => {
        [A.x, A.y] = [h.x, h.y]; const L = list(); A.o = (A.aim = h.hrPt || null) && L.slice().sort((a, b) => gd(E, ...A.aim, a) - gd(E, ...A.aim, b))[0] || L.sort((a, b) => gd(E, h.x, h.y, a) - gd(E, h.x, h.y, b))[0] || null; first(E, g, h, A, L, D.a.mul, { ax: A.ax, ay: A.ay });
        F(E, g, h, "sever", D.b.at - D.a.at + 0.55, { x: h.x, y: h.y, ax: A.ax, ay: A.ay, len: D.len, half: D.half, cut: D.b.at - D.a.at }); snd(E, g, h, "ckCross", 0.16); halt(g, h, 0.07);
        const { x, y, ax, ay, src } = A; post(h, A, D.b.at, () => {
          const o = A.focus && A.o && E.alive(g, h, A.o, h.map) ? A.o : null, near = o && gd(E, ...A.focus, o) < 130;
          if (A.focus) { const [fx, fy] = near ? [o.x, o.y] : A.focus; if (near) each(E, g, h, src, [o], D.b.focus); { const [jx, jy, jd] = unit(E, x, y, fx, fy); F(E, g, h, "jaws", 0.6, { ax: jd > 5 ? jx : ax, ay: jd > 5 ? jy : ay, x: fx, y: fy, r: 170 }); } F(E, g, h, "burst", 0.7, { x: fx, y: fy, r: 165, big: 2 }); }
          else { each(E, g, h, src, cone(E, g, h, x, y, ax, ay, D.len, D.half, 60), D.b.wide); for (const [d, a] of [[90, 0], [190, -0.45], [190, 0.45], [285, 0]]) { const c = Math.cos(a), q = Math.sin(a); F(E, g, h, "burst", 0.55, { ...cxy(off(E, x, y, ax * c - ay * q, ay * c + ax * q, d)), r: 95 }); } }
          finish(E, g, h, 0.26, 0.09); wake(E, g, h, A, ...(A.focus || off(E, x, y, ax, ay, 130)), 190);
        });
      });
      at(A, "fan", D.win + 0.02, () => {              // 모으지 않았으면 용 셋이 부채꼴로 앞서 내닫는다
        if (!A.focus) for (const a of [-0.5, 0.5, 0]) { const c = Math.cos(a), q = Math.sin(a), [x1, y1] = off(E, A.x, A.y, A.ax * c - A.ay * q, A.ay * c + A.ax * q, D.len); F(E, g, h, "drake", 0.62, { x: A.x, y: A.y, x1, y1, shape: "dash", k: a ? 0.75 : 1, red: a ? 1 : 0 }); }
        snd(E, g, h, "ckRush:0.2");
      });
      if (!A.focus && A.on.a && A.t <= D.win && again(A)) {
        A.focus = A.o ? [A.o.x, A.o.y] : off(E, A.x, A.y, A.ax, A.ay, 130); const f = (g.fx || []).findLast((q) => q.kind === "sk_hr_sever" && q.pi === h.pi); if (f) Object.assign(f, { fx: A.focus[0], fy: A.focus[1], ft: f.life - f.t }); snd(E, g, h, "ckGather:0.25");
      }
    },
  },
  /* 역린개방 — 반인반룡. 저장해 둔 기회를 쓴다 */
  awake: {
    cast(E, g, h) { const s = st(h), A = begin(E, g, h, "awake"); s.open = 0; s.awake = AW.life; s.cd.awake = 0; F(E, g, h, "awake", 1.1, { x: h.x, y: h.y }); F(E, g, h, "drake", 1.1, { x: h.x, y: h.y, ax: s.look?.[0] ?? h.dir, shape: "helix", r: 110, top: 300, k: 1.05 }); F(E, g, h, "crack", 1.1, { x: h.x, y: h.y, r: 150 }); finish(E, g, h, 0.2, 0.06); A.woke = 1; },
    tick() {},
  },
};
function cxy([x, y]) { return { x, y }; }
function pxy([x, y]) { return { px: x, py: y }; }

/* ── 평타 ── */
export function blackdragonBasic(E, g, h, force) {
  if (!blackdragonOn(h) || h.down > 0 || E.locked(h)) return 0;
  const s = st(h);
  if (s.act) return 0;
  const o = nearest(E, g, h, h.x, h.y, acSwing(h, BA.range));
  if (!o && !force) return 0;
  const [ax, ay] = o ? unit(E, h.x, h.y, o.x, o.y) : E.face(h), i = s.stepT > 0 ? s.step : 0, H = BA.hits[i], src = makeSrc(E, h, 1), fast = 1 + BD_SCALE[src.tier][2];
  look(h, ax, ay);
  s.step = (i + 1) % 3; s.stepT = BA.keep; s.draw = 0.24; h.swing = 0.25;
  swing(h, i % 2 ? -1 : 1, -H.at / fast);
  if (H.kb) F(E, g, h, "sheath", 0.2, { x: h.x, y: h.y, ax, ay });
  later(h, H.at / fast, () => {
    if (s.act && s.act.t > 0.05) return;                                    // 스킬로 끊었다
    F(E, g, h, "slash", 0.26, { x: h.x, y: h.y, ax, ay, r: acSwing(h, BA.range) * (i === 2 ? 1.12 : 1), step: i % 2, thin: i < 2 });
    if (i === 2) F(E, g, h, "drake", 0.42, { x: h.x, y: h.y, ax, ay, shape: "arc", r: acSwing(h, BA.range) * 0.95, step: 0, k: 0.42 });
    if (each(E, g, h, src, cone(E, g, h, h.x, h.y, ax, ay, acSwing(h, BA.range), BA.half), H.mul, { sm: i < 2, ax, ay, cc: H.kb ? { kb: [ax, ay, H.kb] } : null })) snd(E, g, h, "ckHit");
    snd(E, g, h, "ckCut");
  });
  return H.gap / fast;
}

/* ── 입력 — use 누름 · up 뗌(참천멸룡) · aim 포인터 ── */
function tryCast(E, g, h, k) {
  const s = st(h);
  if (h.down > 0 || E.locked(h) || s.act) return false;
  const w = E.fight(h);
  if (w) { if (w !== "-") say(E, g, h, w); return false; }
  if (k === "awake") {
    if (s.awake > 0) return false;
    if (!s.open) { say(E, g, h, s.cd.awake > 0 ? `${AW.name} ${Math.ceil(s.cd.awake)}초` : `체력 ${AW.at * 100}% 이하에서 열립니다`, WARN); return false; }
  } else if (s.cd[k] > 0) { say(E, g, h, `${BD_SKILLS[k].name} ${s.cd[k] < 1 ? s.cd[k].toFixed(1) : Math.ceil(s.cd[k])}초`, WARN); return false; }
  h.hrPt = h.inputPt ? [h.inputPt[0], h.inputPt[1]] : null;
  S[k].cast(E, g, h);
  return true;
}
export function blackdragonInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !blackdragonOn(h)) return false;
  const s = st(h), A = s.act, pt = h.inputPt ? [h.inputPt[0], h.inputPt[1]] : null;
  if (req.op === "aim") { if (A && pt) A.pt = pt; return false; }
  if (req.op === "up") { if (req.s === "heaven") { if (A?.k === "heaven") A.up = 1; else if (s.buf?.s === "heaven") s.buf.up = 1; } return false; }
  if (req.op !== "use" || !Object.hasOwn(S, req.s)) return false;
  const lock = hjLockOf(h, BLACKDRAGON_ID, req.s);      // 직업 레벨 · 연마로 연다(12월 31일)
  if (lock) { say(E, g, h, lock); return false; }
  if (A?.k === req.s) { if (pt) A.pt = pt; A.again = 1; return false; }      // 다시 누름
  if (A) { s.buf = { s: req.s, t: BD_BUFFER, pt }; return false; }           // 미리 누름 — 기술이 끝나자마자 나간다
  tryCast(E, g, h, req.s);
  return false;
}

/* ── 막기 — 역린참의 첫 0.2초에 공격 하나를 흘린다. 즉사 기술은 막지 못한다 ── */
export function blackdragonGuard(E, g, h, source) {
  const A = h?.hr?.act;
  if (!A || !blackdragonOn(h) || !source || source.doom) return false;
  const att = source.hero || (source.type ? source : null) || (source.sbHit ? source : null);
  if (!att || !Number.isFinite(att.x) || A.k !== "cross" || A.ok || A.t > BD_SKILLS.cross.parry.win + 1e-6) return false;
  A.ok = { x: att.x, y: att.y }; h.hr.calm = 0;
  return true;
}
export const blackdragonHurt = (h) => { if (h.hr && blackdragonOn(h)) h.hr.calm = 0; };

/* ── 시간 ── */
const pathAt = (E, m, u) => (m.orb ? off(E, m.orb[0], m.orb[1], Math.cos(m.orb[3] + (m.orb[4] - m.orb[3]) * u), Math.sin(m.orb[3] + (m.orb[4] - m.orb[3]) * u), m.orb[2]) : [m.from[0] + (m.to[0] - m.from[0]) * u, m.from[1] + (m.to[1] - m.from[1]) * u]);
export function tickBlackdragon(E, g, h, dt) {
  if (!blackdragonOn(h)) { h.hr = null; return; }
  const s = st(h);
  h.hrv = null;                                                               // 판정하는 쪽은 스냅샷 값을 쓰지 않는다(손님이 방장이 된 뒤)
  if (s.map !== h.map) { blackdragonDown(h); s.map = h.map; }
  for (const k in s.cd) s.cd[k] = E.cdOff(g, h) ? 0 : Math.max(0, s.cd[k] - dt);
  s.stepT = Math.max(0, s.stepT - dt); s.draw = Math.max(0, s.draw - dt);
  s.out = s.act || s.draw > 0 ? BD_SWORD.out : Math.max(0, (s.out || 0) - dt);
  if (s.cut) { s.cut.age += dt; if (!(s.act?.k === "heaven" && s.act.T === undefined)) s.cut.t += dt; }   // 참천멸룡은 모으는 동안 칼을 뒤로 당긴 채 버틴다
  if ((s.calm += dt) > CALM) s.open = 0;                                      // 싸움이 끝나면 저장한 기회가 사라진다
  if (s.awake > 0) { if ((s.awake -= dt) <= 1e-6) { s.awake = 0; s.cd.awake = AW.cd; } }
  else if (h.down <= 0 && !s.open && s.cd.awake <= 0 && s.calm <= CALM && ratio(h) <= AW.at + 1e-9 && !hjLockOf(h, BLACKDRAGON_ID, "awake")) { s.open = 1; E.say(g, h.map, h.x, h.y - 104, `${AW.name} 준비`, RED); snd(E, g, h, "hrRoar"); }
  if (s.move) {
    const m = s.move, u0 = m.t / m.dur, u = Math.min(1, (m.t += dt) / m.dur), was = pathAt(E, m, u0), now = pathAt(E, m, u), p = { x: h.x + now[0] - was[0], y: h.y + now[1] - was[1] };   // 옮긴 몫만 더해 걷기와 겹친다
    E.keep(p, h.map);
    const go = m.own || !mine(h);                                              // 도중에 걷기 시작했으면 걷기가 이긴다
    if (go && (m.orb || walking(h)) && !E.open(p.x, p.y, h.map, h)) { if (m.orb) s.move = null; } else if (go) { h.x = p.x; h.y = p.y; }
    if (m.orb && s.act && !mine(h)) look(h, m.orb[0] - h.x, (m.orb[1] - h.y) / E.squash);
    s.air = Math.max(0, m.a0 + (m.a1 - m.a0) * u + Math.sin(Math.PI * u) * m.arc);
    if (u >= 1) { s.move = null; s.air = m.a1; E.keep(h, h.map); }
  }
  const q = s.q; s.q = [];
  for (const e of q) { if (e.map !== h.map) continue; e.t -= dt; if (e.t <= 1e-6) e.fn(); else s.q.push(e); }
  if (h.hr !== s) return;
  if (s.buf && (s.buf.t -= dt) <= 0 && s.act) s.buf = null;
  if (s.act) {
    const A = s.act; A.t += dt;
    if (E.locked(h)) { blackdragonStop(h, 1); return; }                      // 기절 · 띄움에 걸리면 끊긴다
    S[A.k].tick(E, g, h, s, A, dt);
    if (s.act === A && A.t >= A.end - 1e-6) {
      if (BD_SKILLS[A.k].awk === "claw") wake(E, g, h, A, h.x, h.y, 0, 0.02);  // 검을 거두는 순간 용의 손이 할퀸다
      s.act = null; snd(E, g, h, "hrClick"); if (s.air) s.move ||= { t: 0, dur: 0.1, from: [h.x, h.y], to: [h.x, h.y], a0: s.air, a1: 0, arc: 0 };
    }
  }
  if (!s.act && s.buf) { const b = s.buf, was = h.inputPt; s.buf = null; h.inputPt = b.pt; tryCast(E, g, h, b.s); h.inputPt = was; if (b.up && s.act) s.act.up = 1; }
}
// 진행 중인 기술을 걷는다. keepQ — 이미 나간 후속타는 둔다
function blackdragonStop(h, keepQ) { const s = h.hr; if (s) Object.assign(s, { act: null, move: null, buf: null, air: 0, ...(keepQ ? {} : { q: [] }) }); }
export function blackdragonDown(h) { if (h.hr) { blackdragonStop(h); Object.assign(h.hr, { awake: 0, open: 0, step: 0 }); } }

/* 연습장 — 체력을 한 칸씩 낮춰 역린 구간을 본다(100 → 70 → 40 → 20 → 100). 무적이어도 그 체력에 머문다 */
export function blackdragonTest(h) { if (!blackdragonOn(h) || h.map !== "sandbox") return; const s = st(h), L = BD_SCALE.map((q) => q[0]), i = (L.indexOf(s.fix || 1) + 1) % L.length; s.fix = L[i]; s.calm = 0; h.hp = h.max * L[i]; }
export const blackdragonHold = (h) => (h.map === "sandbox" && h.hr?.fix) || 1;
export const blackdragonFill = (h) => { if (blackdragonOn(h)) { const s = st(h); s.calm = 0; if (!(s.awake > 0)) { s.open = 1; s.cd.awake = 0; } } };   // 훈련장 「스택 가득」

/* ── 화면 값 ── */
export const blackdragonSeen = (h) => (h ? (h.hr && blackdragonOn(h) ? h.hr : h.hrv || null) : null);
export const blackdragonAir = (h) => blackdragonSeen(h)?.air || 0;
export const blackdragonBolt = (h) => blackdragonSeen(h)?.act?.k === "thunder";   // 묵뢰일섬 — 내 화면도 서버가 준 자리로 미끄러지지 않고 한 번에 옮긴다
export const blackdragonAimLock = (h) => { const s = blackdragonSeen(h); return !!s && (!!s.act || s.draw > 0); };
export const blackdragonTier = (h) => bdTier(ratio(h));
// 다시 누르면 이어지는 때인가 — 칸 테두리
const moreOf = (A) => !!A && !!(A.k === "fang" ? !A.on.turn && !A.again : A.k === "flurry" ? A.on.a && A.T === undefined && !A.on.last : A.k === "thunder" ? A.on.a && !A.back && A.t <= BD_SKILLS.thunder.back.win : A.k === "sever" ? A.on.a && !A.focus && A.t <= BD_SKILLS.sever.win : A.k === "heaven" && A.T === undefined);
export function blackdragonView(h) {
  if (!blackdragonLook(h)) return null;
  const s = blackdragonSeen(h) || st(h), A = s.act, J = s === h.hrv ? s : jobOf(h);
  return { lv: J.lv, xp: J.xp, tr: J.tr, free: !!h.bag?.hj?.trial, cd: { ...s.cd }, tier: blackdragonTier(h), hp: ratio(h), awake: s.awake, open: !!s.open, act: A ? A.k : "", charge: A?.k === "heaven" && A.T === undefined ? A.c : 0, more: s === h.hrv ? !!s.more : moreOf(A) };
}

/* ── 스냅샷 — 영웅 줄 82. 칸은 뒤에만 더한다:
   [버전 1, 직업 레벨, 경험치, 연마 [[레벨, 경험치] × 3], 대기 16칸(BD_SLOTS 차례), 지금 기술 [칸 번호, 시각, 모으는 중, 모은 몫, 다시 누르기] | 0, 역린개방 남음, 저장한 기회,
    뜬 높이, 겨눔 남음, 칼을 든 시간, 보는 쪽 [x, y] | 0, 휘두름 [시각, 나이, 도는 쪽, 앞 칼, 막 뽑음] | 0] ── */
const r2 = (v) => Math.round((v || 0) * 100) / 100, KS = BD_SLOTS.map((q) => q.s);
export function packBlackdragon(h) {
  if (!blackdragonOn(h)) return 0;
  const J = jobOf(h), s = st(h), A = s.act, C = s.cut;
  return [1, J.lv, J.xp, J.tr, KS.map((k) => r2(s.cd[k])), A ? [KS.indexOf(A.k), r2(A.t), A.k === "heaven" && A.T === undefined ? 1 : 0, r2(A.c), moreOf(A) ? 1 : 0] : 0, r2(s.awake), s.open ? 1 : 0,
    Math.round(s.air), r2(s.draw), r2(s.out), s.look ? s.look.map(r2) : 0, C && s.out > 0 ? [r2(Math.min(C.t, 9)), r2(Math.min(C.age, 9)), C.sd, C.p, C.fresh ? 1 : 0] : 0];
}
export function applyBlackdragon(h, a) {
  if (!Array.isArray(a) || a[0] !== 1) { h.hrv = null; return; }           // 누락 · 0 · 모르는 버전 — 표시 상태를 지운다
  const cd = Array.isArray(a[4]) ? a[4] : [], A = a[5], C = a[12];
  h.hrv = { ...cleanCkJob({ lv: a[1], xp: a[2], tr: a[3] }), cd: Object.fromEntries(KS.map((k, i) => [k, +cd[i] || 0])), awake: +a[6] || 0, open: a[7] ? 1 : 0, air: +a[8] || 0, draw: +a[9] || 0, out: +a[10] || 0, look: Array.isArray(a[11]) ? a[11] : null,
    act: Array.isArray(A) && KS[A[0]] ? { k: KS[A[0]], t: +A[1] || 0, c: +A[3] || 0, ...(A[2] ? {} : { T: 0 }) } : null, more: !!(Array.isArray(A) && A[4]),
    cut: Array.isArray(C) ? { t: +C[0] || 0, age: +C[1] || 0, sd: C[2] < 0 ? -1 : 1, p: +C[3] || 0, fresh: !!C[4] } : null };
}
// 손님 화면 — 스냅샷 사이에 휘두름과 납도를 잇는다(그림만)
export function stepBlackdragonVisual(h, dt) {
  const s = h.hrv; if (!s) return;
  if (s.act) { s.act.t += dt; s.act.T === undefined && s.act.k === "heaven" && (s.act.c = Math.min(1, s.act.t / BD_SKILLS.heaven.full)); } else s.out = Math.max(0, s.out - dt);
  if (s.cut) { s.cut.age += dt; if (!(s.act?.k === "heaven" && s.act.T === undefined)) s.cut.t += dt; }
}
