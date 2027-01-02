/* ── 히든 직업 Engineer 003(엔지니어) 판정 — 전력 · 과열 · 설치물 · 스킬 8종(11월 17일) ─────────────
   수치는 engineerData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx)과 engineerView 값만 그린다.
   11월 17일 사용자 결정 — 해금 경로 없이 격자 연습장에만(ENGINEER.live = false). 저장 · 관리자 명령어도 아직 없다.
   피해는 기존 strikeAny · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다.
   한 기계의 모든 공격은 그 기계를 놓은 시전 객체를 함께 쓴다(오버클럭이 상한을 새로 열지 않는다).
   켜는 꼴은 Gambler 002 와 같은 bag.hj = { active: "engineer", jobs: { engineer: { lv, xp, tr } }, version: 1 }.
   싸우는 동안의 상태 h.en — 전력 · 과열 · 대기 · 설치물 · 날아가는 펄스 · 예고 중인 스킬. 저장하지 않는다(스냅샷으로만 이어받는다).
   E(엔진, rpg.js engineerEngine): gamblerEngine 것 + keep(맵 안으로) · open(막힌 곳이 아닌가) */
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";   // 스킬 범위 능력치
import { faceAim } from './faceDir.js';
import { ENGINEER as EN, ENGINEER_ID, ENGINEER_NAME, ENGINEER_TINT, EN_TRAIN_NAMES, EN_PULSE as PU, EN_TURRET as TU, EN_DRONE as DR,
  EN_MAGNET as MG, EN_RAIL as RL, EN_MECH as MC, EN_OC as OC, EN_ORBIT as OB, EN_SKILLS, EN_UNIT, EN_TWIN as TW, EN_MARK as MK, EN_BLAST as BL,
  EN_SWARM as SW, EN_HYPER as HY } from "./engineerData.js";
import { foeAt } from "./combatRules.js";
import { acFar, acBase, acPet, acZoneDur } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
const TEXT = "#CFEFF3", DIM = "#c9d6d0", WARN = "#f0dcb4", RED = "#ff8a8a";

/* ── 직업 칸 ───────────────────────────────────────── */
export const enJobNeed = (lv) => EN.xp.base + EN.xp.per * lv;
export const enTrainNeed = (l) => EN.train.base + EN.train.per * l;
export function cleanEnJob(d) {
  d = d && typeof d === "object" ? d : {};
  const lv = clampN(d.lv, 1, EN.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0];
    const l = clampN(q[0], 0, EN.train.max);
    return [l, l >= EN.train.max ? 0 : clampN(q[1], 0, enTrainNeed(l) - 1)];
  });
  return { lv, xp: lv >= EN.maxLv ? 0 : clampN(d.xp, 0, enJobNeed(lv) - 1), tr, fm: d.fm && lv >= EN.unlock.mark ? 1 : 0 };   // fm — 패러독스 쌍포 구성(11월 29일)
}
// 이 직업인가 — 가방 값으로만 본다. ENGINEER.live 가 false 면 격자 연습장 맵에서만 켜진다
export const engineerOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === ENGINEER_ID && h.bag.hj.jobs && h.bag.hj.jobs[ENGINEER_ID] && (EN.live || h.map === "sandbox"));
// 그림 · 화면 — 손님은 스냅샷 값(h.env)도 본다
export const engineerLook = (h) => !!(h && (h.env || engineerOn(h)));
const jobOf = (h) => h.bag.hj.jobs[ENGINEER_ID];
export const enTrainSum = (J) => (J ? J.tr.reduce((n, q) => n + q[0], 0) : 0);
export const engineerTint = (sum) => ENGINEER_TINT.find((t) => sum >= t.from).id;
export const enCentral = (J) => enTrainSum(J) >= EN.central;   // 중앙 제어 — 연마 합계 150
// 최대 전력 — 직업 레벨 10마다 +20, 200레벨 500(12월 4일 사용자 "최대 500")
export const enPowerMax = (J) => Math.min(EN.powerCap, EN.power + EN.powerPer * Math.floor((J ? J.lv : 1) / EN.powerStep));
export const enLock = (J, sk) => (!J ? "잠김" : J.lv < EN.unlock[sk] ? `직업 레벨 ${EN.unlock[sk]}에 열립니다` : "");
// 연마로 바뀌는 값
export const turretRange = (J) => TU.range * (J && J.tr[0][0] >= TU.sp25 ? 1 + TU.range25 : 1);
export const turretMax = (J) => (J && J.tr[0][0] >= TU.sp50 ? TU.max50 : TU.max);
export const unitCap = (J) => (J && J.tr[0][0] >= TU.sp50 ? EN.units50 : EN.units);
export const droneMul = (J) => (J && J.tr[1][0] >= DR.sp50 ? DR.mul50 : DR.mul);
export const droneSpd = (J) => DR.spd * (J && J.tr[1][0] >= DR.sp25 ? 1 + DR.spd25 : 1);
export const railWidth = (J) => RL.w * (J && J.tr[2][0] >= RL.sp25 ? 1 + RL.w25 : 1);
export const heatRate = (J) => (J && J.tr[2][0] >= OC.sp50 ? OC.heat50 : OC.heat);
export const blastWidth = (J) => (J && J.tr[2][0] >= BL.sp25 ? BL.w25 : BL.w);
// 패러독스 쌍포 구성이면 3 · 4번 칸이 좌표 각인 · 역행 포격(engineerData.js EN_TWIN.swap). 화면 칸 · 판정이 같이 쓴다
export const enSlotSkill = (J, s) => (J && J.fm && TW.swap[s]) || s;

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다(한 번에 하나). 든 무기는 내려놓는다(지우지 않는다).
   init 이 있으면 그 레벨 · 연마로(연습장) */
export function unlockEngineer(h, init) {
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  h.bag.hj = { active: ENGINEER_ID, jobs: { ...old, [ENGINEER_ID]: cleanEnJob(init || old[ENGINEER_ID]) }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null;
  if (h.bag.bd && h.bag.bd.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null;
  h.bag.e = 0;
  h.en = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export function dropEngineer(h) {
  if (!h.bag || !h.bag.hj || h.bag.hj.active !== ENGINEER_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  h.en = null; h.env = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 싸우는 동안의 상태 h.en ───────────────────────── */
const NO_CD = { turret: 0, drone: 0, magnet: 0, rail: 0, mech: 0, oc: 0, orbit: 0, mark: 0, blast: 0, swarm: 0, hyper: 0 };
/* 쌍포 자세(화면만 쓴다) — [0 좌표 각인 뒤 초, 1 역행 포격 뒤 초, 2 각인 각, 3 포격 각, 4 평타 뒤 초, 5 마지막 평타 포(0 A · 1 B), 6 평타 각, 7 각인 포].
   초는 TW_AGE_MAX 에서 멈춘다 — 화면은 셋 다 10초가 지나면 두 포를 세운다(11월 30일 사용자) */
const TW_AGE_MAX = 12;
const NO_TW = [TW_AGE_MAX, TW_AGE_MAX, 0, 0, TW_AGE_MAX, 0, 0, 0, 0];   // 9번째 = 평타가 노린 적까지 거리(0 이면 없음) — 포가 그 적을 겨눈다
function st(h) {
  return h.en || (h.en = { power: enPowerMax(jobOf(h)), heat: 0, oc: 0, ocT: 0, ocXp: 0, lock: 0, cd: { ...NO_CD }, units: [], pulses: [], mag: [], rail: [], orb: [], xm: [0, 0], q: 0, uid: 0,
    marks: [], mk: [], bl: [], tw: [...NO_TW], ms: [], ml: TW_AGE_MAX, hr: null, mid: 0 });   // 패러독스 쌍포 — 남은 표식 · 날아가는 각인탄 · 예고 중인 기폭 · 포 자세 · 미사일 · 발사기 나이 · 레일 캐논
}
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text, color = TEXT) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color, who: h.pi, t: 0.7, life: 0.7 });
const keyOf = (o) => (o.type ? `m${o.id}` : `h${o.pi}`);
const find = (g, k) => (k[0] === "m" ? g.mobs.find((m) => String(m.id) === k.slice(1)) : foeAt(g, Number(k.slice(1))));
// 막힌 곳(벽 · 나무 · 가게)까지의 거리 — 탄 · 지점 스킬이 벽 너머로 가지 않는다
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
// 지점 스킬이 떨어질 자리 — 포인터 자리(reach 밖이면 reach 로 줄인다) · 없으면 가까운 적 · 없으면 보는 쪽 near
function pointAt(E, g, h, reach, near) {
  reach = acFar(h, reach);
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else {
    const o = nearest(E, g, h, h.x, h.y, reach, h.map);
    if (o) { dx = o.x - h.x; dy = (o.y - h.y) / E.squash; }
    else { const [ax, ay] = E.face(h); dx = ax * near; dy = ay * near; }
  }
  let d = Math.hypot(dx, dy);
  if (d < 1) return [Math.round(h.x), Math.round(h.y)];
  const ux = dx / d, uy = dy / d;
  d = Math.min(d, reach, wallCut(E, h, ux, uy, Math.min(d, reach)));
  if (Math.abs(ux) > 0.05) h.dir = ux < 0 ? -1 : 1;
  return [Math.round(h.x + ux * d), Math.round(h.y + uy * d * E.squash)];
}
// 조준 방향 — 포인터 쪽 · 없으면 가까운 적 · 없으면 보는 쪽
function aimDir(E, g, h, range) {
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else { const o = nearest(E, g, h, h.x, h.y, range, h.map); if (o) { dx = o.x - h.x; dy = (o.y - h.y) / E.squash; } else [dx, dy] = E.face(h); }
  const d = Math.hypot(dx, dy) || 1, ax = dx / d, ay = dy / d;
  if (Math.abs(ax) > 0.05) h.dir = ax < 0 ? -1 : 1;
  return [ax, ay];
}

/* ── 한 대 — src 는 그 공격(시전 객체 cast · 기준 피해 base · basic 평타) ── */
// 새 시전 객체만 얻는다 — E.cast 가 h.cast 를 바꾸므로 원래 값을 되돌린다
function castOnly(E, h, sid) { const prev = h.cast, c = E.cast(h, sid); h.cast = prev; return c; }
function strike(E, g, h, src, o, mul) {
  const prev = h.cast; h.cast = src.cast;
  try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * mul); } finally { h.cast = prev; }
  if (!E.dummy(o)) src.xp = 1;                         // 유효 적중 — 훈련용 대상은 연마 경험치를 주지 않는다
}
// 기계 피해 배율 — 중앙 제어면 오버클럭 중 +50%(과열 잠김이면 오버클럭이 이미 꺼져 있다)
const unitBoost = (h, s) => (s.oc > 0 && enCentral(jobOf(h)) ? 1 + OC.central : 1);
const unitSpeed = (s) => (s.oc > 0 ? OC.spd : 1);

/* ── 경험치 ─────────────────────────────────────────── */
function jobXp(E, g, h, n) {
  const J = jobOf(h), s = st(h);
  if (J.lv >= EN.maxLv || !(n > 0)) return;
  if (g.t - s.xm[0] >= 60) s.xm = [g.t, 0];
  n = Math.min(n, EN.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n * growMul(h);
  let up = 0;
  while (J.lv < EN.maxLv && J.xp >= enJobNeed(J.lv)) { J.xp -= enJobNeed(J.lv); J.lv += 1; up = 1; }
  if (J.lv >= EN.maxLv) J.xp = 0;
  if (!up) return;
  h.bag.v += 1;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `${ENGINEER_NAME} 직업 레벨 ${J.lv}`, color: TEXT, t: 1.4, life: 1.4, snd: "lvup", who: h.pi });
}
// 연마 경험치 — 시전당 한 번(부른 쪽이 센다). i: 0 포탑 · 1 드론 · 2 동기화
function trainXp(E, g, h, i, n = EN.train.cast) {
  const q = jobOf(h).tr[i];
  if (q[0] >= EN.train.max || !(n > 0)) return;
  q[1] += n * growMul(h);
  let up = 0;
  while (q[0] < EN.train.max && q[1] >= enTrainNeed(q[0])) { q[1] -= enTrainNeed(q[0]); q[0] += 1; up = 1; }
  if (q[0] >= EN.train.max) q[1] = 0;
  if (!up) return;
  h.bag.v += 1;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: `${EN_TRAIN_NAMES[i]} ${q[0]}`, color: TEXT, t: 1.2, life: 1.2, who: h.pi });
}
export function engineerKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? EN.xp.raid : EN.xp.boss) : EN.xp.mob;
  for (const h of got) if (engineerOn(h)) jobXp(E, g, h, n);
}
export const engineerRaidKill = (E, g, h) => { if (engineerOn(h)) jobXp(E, g, h, EN.xp.raid); };

/* ── 쓸 수 있나 ─────────────────────────────────────── */
function blocked(E, g, h, sk) {
  const s = st(h), D = EN_SKILLS[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  const lock = enLock(jobOf(h), sk);
  if (lock) { no(E, g, h, lock); return true; }
  if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  if (s.power < D.cost) { no(E, g, h, `전력이 부족합니다 (${D.cost})`, RED); return true; }
  return false;
}
const spend = (s, sk) => { s.power = Math.max(0, s.power - EN_SKILLS[sk].cost); };

/* 평타 포인터 조준(12월 4일 사용자) — 탄이 나가는 손 높이(EN.lift)에서 포인터로 그은 화면 선이 그림 속 몸(발밑 ~ 머리)을 지나가는 적 가운데
   가장 앞의 적. 포인터는 몸을 짚는데 판정은 발밑 선이라, 이 보정이 없으면 발에서 포인터로 그은 선이 적 발밑 위로 지나가 빗나갔다 */
const footOf = (o) => (o.type === undefined ? PU.heroH : Math.max(PU.bodyMin, (o.rad || 16) * PU.bodyK));
function pointFoe(E, g, h, pt) {
  const my = h.y - EN.lift, sx = pt[0] - h.x, sy = pt[1] - my, n = Math.hypot(sx, sy);
  if (!(n > 1)) return null;
  const ux = sx / n, uy = sy / n;
  let best = null, bestAlong = Infinity;
  for (const o of E.near(g, h, h.x, h.y, acBase(h, PU.range) + 60)) {
    if (!E.alive(g, h, o, h.map)) continue;
    const dx = o.x - h.x, rr = (o.rad || 16) * 0.5;
    if (Math.hypot(dx, (o.y - h.y) / E.squash) - rr > acBase(h, PU.range)) continue;
    const ty = o.y - footOf(o) - my, fy = o.y - my;          // 머리 · 발밑(손 높이 기준 화면 좌표)
    const c1 = dx * uy - ty * ux, c2 = dx * uy - fy * ux;     // 선에서 떨어진 거리(부호 있음)
    const off = c1 * c2 <= 0 ? 0 : Math.min(Math.abs(c1), Math.abs(c2));
    const along = dx * ux + ((ty + fy) / 2) * uy;
    if (along <= 0 || off > rr + PU.pad) continue;
    if (along < bestAlong) { bestAlong = along; best = o; }
  }
  return best;
}
/* ── 기본 공격 — 펄스 발진 ───────────────────────────
   s.pulses = [{ fid, x, y 시작, ax, ay, d 지난 거리, max 벽까지, v, wait, cast, base, basic, map }] */
export function engineerBasic(E, g, h, force) {
  if (!engineerOn(h)) return false;
  const s = st(h);
  if (s.hr && !s.hr.end) return false;                  // 하이퍼 레일 캐논을 쏘는 동안은 평타를 쏘지 않는다
  // 마우스 포인터 조준 — 평타를 누른 동안 포인터 쪽으로 쏜다(h.fpt, rpgInput). 터치 · 포인터 없음이면 예전처럼 가까운 적
  const pdx = h.fpt ? h.fpt[0] - h.x : 0, pdy = h.fpt ? (h.fpt[1] - h.y) / E.squash : 0, pd = Math.hypot(pdx, pdy);
  const pointed = force && pd >= 1;
  let o = pointed ? null : nearest(E, g, h, h.x, h.y, acBase(h, PU.range), h.map);
  if (!o && !force) return false;
  let ax, ay;
  if (pointed) {
    // 12월 4일 사용자 "포인터를 정확히 따라가게 · 눈으로 봐도 안 맞는다" — 포인터는 화면에서 적의 몸(발밑보다 위)을 짚는데 판정은 발밑 선이라
    // 발에서 포인터로 그은 선이 적 발밑 위로 지나가 빗나갔다. 탄이 나가는 손 높이에서 포인터로 그은 화면 선이 몸을 지나는 가장 앞의 적이 있으면 그 적 발밑을 겨눈다
    o = pointFoe(E, g, h, h.fpt);
    if (o) { const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1; ax = dx / d; ay = dy / d; }
    else {
      // 몸을 짚지 않았으면 손 높이에서 포인터로 — 탄이 화면에서 포인터를 지나간다(예전엔 발에서 포인터로 그어 탄이 포인터보다 위로 지나갔다)
      const hy = (h.fpt[1] - (h.y - EN.lift)) / E.squash, hn = Math.hypot(pdx, hy);
      if (hn >= 1) { ax = pdx / hn; ay = hy / hn; } else { ax = pdx / pd; ay = pdy / pd; }
    }
  }
  else if (o) { const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1; ax = dx / d; ay = dy / d; }
  else [ax, ay] = E.face(h);
  faceAim(h, ax, ay);                              // 치는 쪽을 본다(예전엔 늘 앞)
  const p = { fid: `ep${h.pi}.${++s.q}`, x: h.x, y: h.y, ax: r2(ax), ay: r2(ay), d: 0, max: wallCut(E, h, ax, ay, acBase(h, PU.range)), v: PU.v * E.speed(h), wait: PU.wind,
    cast: E.cast(h, "basic"), base: E.base(h), basic: 1, map: h.map };
  const life = PU.wind + p.max / p.v + 0.1;
  // 쌍포 구성이면 두 포가 번갈아 입을 벌려 쏜다(11월 30일 사용자) — 화면은 tw 로 그 포의 총구에서 탄을 낸다
  const tw = jobOf(h).fm ? twinNext(s) : undefined;
  // 노린 적까지 거리 — 화면이 총구에서 그 적 몸으로 곧게 그린다(판정은 그대로 발밑 선)
  const hd = o ? Math.round(Math.min(p.max, Math.hypot(o.x - h.x, (o.y - h.y) / E.squash))) : 0;
  if (tw !== undefined) { s.tw[4] = 0; s.tw[6] = r2(Math.atan2(p.ay, p.ax)); s.tw[8] = hd; }
  // 오버클럭 중 쌍포 — 두 포가 함께 쏜다. 둘째 발은 따로 시전 객체(아래), 전력은 첫 발만 준다
  const both = tw !== undefined && s.oc > 0;
  (both ? [0, 1] : [tw]).forEach((c, i) => {
    // 둘째 발은 따로 시전 객체를 쓴다 — 같이 쓰면 결투의 평타 한도(시전별 · 대상별)를 나눠 먹어 한 발만 들어간다(12월 1일 사용자)
    const q = i ? { ...p, fid: `ep${h.pi}.${++s.q}`, nog: 1, cast: castOnly(E, h, "basic") } : p;
    if (both) q.mul = TW.ocMul;
    s.pulses.push(q);
    E.fx(g, h.map, { kind: "sk_en_pulse", x: h.x, y: h.y, x0: h.x, y0: h.y - EN.lift, ax: q.ax, ay: q.ay, len: q.max, v: q.v, d: PU.wind, fid: q.fid, pi: h.pi, t: life, life, snd: i ? undefined : "enPulse", tw: c, hd, ...(pointed && !o ? { px: Math.round(h.fpt[0]), py: Math.round(h.fpt[1]) } : {}) });
  });
  return true;
}
function stepPulse(E, g, h, c, dt) {
  if (c.wait > 0) { c.wait -= dt; if (c.wait > 0) return true; dt = -c.wait; }
  const from = c.d, to = Math.min(c.max, c.d + c.v * dt);
  c.d = to;
  const hit = E.near(g, h, c.x, c.y, to + 60).filter((o) => E.alive(g, h, o, c.map)).map((o) => {
    const dx = o.x - c.x, dy = (o.y - c.y) / E.squash;
    return { o, along: dx * c.ax + dy * c.ay, side: Math.abs(dx * c.ay - dy * c.ax) };
  }).filter((q) => q.along >= from - 20 && q.along <= to + 4 && q.side <= PU.dia / 2 + (q.o.rad || 16) * 0.5).sort((a, b) => a.along - b.along)[0];
  if (!hit) return c.d < c.max;
  const o = hit.o, s = st(h);
  strike(E, g, h, c, o, PU.mul * (c.mul ?? 1));
  if (!c.nog) s.power = Math.min(enPowerMax(jobOf(h)), s.power + PU.gain);     // 유효 적중 — 공격 한 번에 한 번(기계 공격은 전력을 주지 않는다)
  E.fx(g, c.map, { kind: "cut", ref: c.fid });
  E.fx(g, c.map, { kind: "sk_en_hit", x: o.x, y: o.y, pi: h.pi, t: 0.3, life: 0.3, snd: "enHit" });
  return false;
}

/* ── 설치물 ───────────────────────────────────────────
   s.units = [{ id, k 종류, x, y, t 나이, dur, n 쏜 수, cd 다음 공격까지, tg 목표 키, seek, a 겨눈 각, f 마지막 공격 뒤 초, cast, base, map, xp,
                드론: slot · ph 순찰 각 · hz 높이 · 수호자: mv 걷는 중 } */
const countOf = (s, k) => s.units.filter((u) => u.k === k).length;
// 하나 더 놓을 자리 — 같은 종류가 상한이면 그 종류에서, 합계가 상한이면 전체에서 가장 오래된 것을 걷는다(정한 해석)
function makeRoom(E, g, h, s, k, max) {
  const J = jobOf(h);
  while (countOf(s, k) >= max) removeUnit(E, g, h, s, s.units.find((u) => u.k === k), "swap");
  while (s.units.length >= unitCap(J)) removeUnit(E, g, h, s, s.units[0], "swap");
}
function removeUnit(E, g, h, s, u, why) {
  if (!u) return;
  s.units = s.units.filter((q) => q !== u);
  // 포탑 · 수호자 → 포탑 연마, 드론 → 드론 연마. 시전당 한 번 — 드론 둘은 시전 객체 하나를 함께 쓰니 거기에 적는다
  if (u.xp && why !== "down" && why !== "map" && !u.cast.enXp) { u.cast.enXp = 1; trainXp(E, g, h, u.k === "drone" ? 1 : 0); }
  if (why === "map" || (why === "time" && u.k !== "drone")) return;   // 터렛은 몸이 이미 접혔고 수호자는 끝 폭발이 대신한다
  E.fx(g, u.map, { kind: "sk_en_fold", x: Math.round(u.x), y: Math.round(u.y), k: EN_UNIT[u.k], hz: u.hz || 0, pi: h.pi, t: 0.4, life: 0.4 });
}
// 막힌 곳이면 시전자 쪽으로 물러선다 · 맵 안으로
function settle(E, h, x, y) {
  const p = { x, y };
  for (let i = 0; i < 12 && !E.open(p.x, p.y, h.map, h); i++) { p.x += (h.x - p.x) * 0.2; p.y += (h.y - p.y) * 0.2; }
  E.keep(p, h.map);
  return [Math.round(p.x), Math.round(p.y)];
}
// 목표 — 지금 목표가 살아 있고 사거리 안이면 그대로(보스는 놓지 않는다), 아니면 0.2초마다 가장 가까운 적
function target(E, g, h, u, x, y, R) {
  let o = u.tg ? find(g, u.tg) : null;
  if (o && (!E.alive(g, h, o, u.map) || sq(E, x, y, o) - (o.rad || 16) * 0.5 > R)) { o = null; u.tg = ""; }
  if (o && E.boss(o)) return o;
  if (u.seek > 0) return o;
  u.seek = EN.seek;
  const n = nearest(E, g, h, x, y, R, u.map);
  if (n) u.tg = keyOf(n);
  return n || o;
}
function turretUse(E, g, h) {
  if (blocked(E, g, h, "turret")) return;
  const s = st(h), J = jobOf(h);
  let [x, y] = pointAt(E, g, h, TU.reach, TU.near);
  [x, y] = settle(E, h, x, y);
  makeRoom(E, g, h, s, "turret", turretMax(J));
  spend(s, "turret");
  s.units.push({ id: ++s.uid, k: "turret", x, y, t: 0, dur: TU.dur * acZoneDur(h), n: 0, cd: 0, tg: "", seek: 0, a: h.dir < 0 ? Math.PI : 0, f: 9, cast: acPet(h, E.cast(h)), base: E.base(h), map: h.map, xp: 0 });
  // 11월 29일 사용자 — 최대 개수(연마 50이면 3기)를 다 놓을 때까지는 대기 없이, 다 놓은 뒤부터 대기 20초
  s.cd.turret = countOf(s, "turret") >= turretMax(J) ? TU.cd : 0;
  h.swing = 0.25;
  E.fx(g, h.map, { kind: "sk_en_place", x, y, pi: h.pi, t: 0.45, life: 0.45, snd: "enBuild" });
  call(E, g, h, TU.name);
}
function droneUse(E, g, h) {
  if (blocked(E, g, h, "drone")) return;
  const s = st(h);
  // 드론 둘은 한 번에 — 이미 있으면 둘 다 바꾼다(같은 종류 상한 2)
  makeRoom(E, g, h, s, "drone", DR.max - DR.n + 1);
  while (s.units.length + DR.n > unitCap(jobOf(h))) removeUnit(E, g, h, s, s.units[0], "swap");
  spend(s, "drone"); s.cd.drone = DR.cd;
  const cast = acPet(h, E.cast(h)), base = E.base(h), ids = [++s.uid, ++s.uid];
  DR.orbit.slice(0, DR.n).forEach((o, i) => {
    const [cx, hz] = o, x = h.x + cx * (h.dir < 0 ? -1 : 1), y = h.y;
    s.units.push({ id: ids[i], k: "drone", slot: i, ph: i * Math.PI, x, y, hz: -hz, t: 0, dur: DR.dur, n: 0, cd: DR.appear + i * 0.5, tg: "", seek: 0,
      a: 0, f: 9, cast, base, map: h.map, xp: 0 });
    E.fx(g, h.map, { kind: "sk_en_hexsum", x: Math.round(x), y: Math.round(y), pi: h.pi, t: 0.5, life: 0.5, snd: i ? undefined : "enDrone" });
  });
  call(E, g, h, DR.name);
}
function mechUse(E, g, h) {
  if (blocked(E, g, h, "mech")) return;
  const s = st(h);
  makeRoom(E, g, h, s, "mech", MC.max);
  spend(s, "mech"); s.cd.mech = MC.cd;
  const [x, y] = settle(E, h, h.x + (h.dir < 0 ? -1 : 1) * 70, h.y + 6);
  s.units.push({ id: ++s.uid, k: "mech", x, y, t: 0, dur: MC.dur, n: 0, cd: 0, tg: "", seek: 0, a: h.dir < 0 ? Math.PI : 0, f: 9, mv: 0, cast: acPet(h, E.cast(h)), base: E.base(h), map: h.map, xp: 0 });
  E.fx(g, h.map, { kind: "sk_en_pad", x, y, d: MC.land, pi: h.pi, t: MC.land + 0.5, life: MC.land + 0.5, snd: "enBuild" });
  call(E, g, h, MC.name);
}
// 한 기계의 공격 — 오버클럭 중이면 2배 빠르다. 오버클럭 중 명중은 동기화 연마(그 오버클럭 한 번에 한 번)
function unitHit(E, g, h, s, u, o, mul) {
  strike(E, g, h, u, o, mul * unitBoost(h, s));
  if (s.oc > 0 && !E.dummy(o)) s.ocXp = 1;
}
function tickTurret(E, g, h, s, u, dt) {
  if (u.t < TU.ready || u.n >= Math.floor(TU.shots * u.dur / TU.dur + 1e-6)) return;   // 오래 서면 그 몫만큼 더 쏜다(심연의 탑 잔류 마력)
  u.cd -= dt * unitSpeed(s);
  const R = turretRange(jobOf(h)), o = target(E, g, h, u, u.x, u.y, R);
  if (o) u.a = Math.atan2((o.y - u.y) / E.squash, o.x - u.x);
  if (!o || u.cd > 0) return;
  u.cd = TU.gap; u.n += 1; u.f = 0;
  // 작은 레일포 — 겨눈 적 쪽으로 사거리 끝까지(벽 앞에서 멈춤) 관통
  const dx = o.x - u.x, dy = (o.y - u.y) / E.squash, d = Math.hypot(dx, dy) || 1, ax = dx / d, ay = dy / d;
  const len = wallCut(E, h, ax, ay, R, u.x, u.y);
  for (const m of onLine(E, g, h, u.x, u.y, ax, ay, len, TU.railW, u.map)) unitHit(E, g, h, s, u, m, TU.mul);
  E.fx(g, u.map, { kind: "sk_en_mrail", x: Math.round(u.x), y: Math.round(u.y), x0: Math.round(u.x), y0: Math.round(u.y), ax: r2(ax), ay: r2(ay), len: Math.round(len), w: TU.railW, d: 0, a: r2(u.a),
    pi: h.pi, oc: s.oc > 0 ? 1 : 0, t: TU.railLife, life: TU.railLife, snd: "enZap" });
}
function tickDrone(E, g, h, s, u, dt) {
  const J = jobOf(h), o0 = DR.orbit[u.slot] || DR.orbit[0], spd = droneSpd(J), side = h.dir < 0 ? -1 : 1;
  u.ph += dt * Math.PI * 2 / o0[3] * (spd / DR.spd);
  const wx = h.x + o0[0] * side + Math.cos(u.ph) * o0[2], wy = h.y + Math.sin(u.ph) * o0[2] * 0.5 * E.squash;
  const dx = wx - u.x, dy = wy - u.y, d = Math.hypot(dx, dy), step = spd * dt;
  if (d > 1) { const k = Math.min(1, step / d); u.x += dx * k; u.y += dy * k; }
  if (Math.abs(dx) > 3) u.fl = dx < 0 ? 1 : 0;
  if (u.n >= DR.shots) return;
  u.cd -= dt * unitSpeed(s);
  const o = target(E, g, h, u, u.x, u.y, DR.range);
  if (!o || u.cd > 0) return;
  u.cd = DR.gap; u.n += 1; u.f = 0;
  u.a = Math.atan2((o.y - u.y) / E.squash, o.x - u.x);
  unitHit(E, g, h, s, u, o, droneMul(J));
  E.fx(g, u.map, { kind: "sk_en_zap", x: Math.round(u.x), y: Math.round(u.y), x0: Math.round(u.x), y0: Math.round(u.y) + u.hz, x1: Math.round(o.x), y1: Math.round(o.y), k: 1, pi: h.pi, oc: s.oc > 0 ? 1 : 0, t: 0.18, life: 0.18, snd: "enClick" });
}
function tickMech(E, g, h, s, u, dt) {
  u.mv = 0;
  if (u.t < MC.go) return;
  u.cd -= dt * unitSpeed(s);
  const o = u.n < MC.hits ? target(E, g, h, u, u.x, u.y, MC.seek) : null;
  let gx, gy, stop;
  if (o) { gx = o.x; gy = o.y; stop = MC.reach + (o.rad || 16) * 0.5; }
  else { gx = h.x + (h.dir < 0 ? 1 : -1) * 70; gy = h.y; stop = 60; }   // 칠 것이 없으면 주인 곁으로(정한 값)
  const dx = gx - u.x, dy = (gy - u.y) / E.squash, d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 4) u.a = dx < 0 ? Math.PI : 0;
  if (d > stop) {
    const k = Math.min(1, (MC.spd * dt) / d), nx = u.x + dx * k, ny = u.y + dy * k * E.squash;
    if (E.open(nx, ny, u.map)) { u.x = nx; u.y = ny; const p = { x: u.x, y: u.y }; E.keep(p, u.map); u.x = p.x; u.y = p.y; u.mv = 1; }
    return;
  }
  if (!o || u.cd > 0) return;
  u.cd = MC.gap; u.n += 1; u.f = 0;
  unitHit(E, g, h, s, u, o, MC.mul);
  E.fx(g, u.map, { kind: "sk_en_punch", x: Math.round(o.x), y: Math.round(o.y), pi: h.pi, t: 0.3, life: 0.3, snd: "enPunch" });
}
// 수호자 끝 — 코어가 한 번 터진다(같은 시전)
function mechEnd(E, g, h, s, u) {
  for (const o of hitCircle(E, g, h, u.x, u.y, MC.endR, u.map)) strike(E, g, h, u, o, MC.endMul * unitBoost(h, s));
  g.shake = Math.max(g.shake || 0, 0.25);
  E.fx(g, u.map, { kind: "sk_en_boom", x: Math.round(u.x), y: Math.round(u.y), r: wide(E, h, MC.endR), pi: h.pi, t: 0.6, life: 0.6, snd: "enBoom" });
}
function tickUnits(E, g, h, s, dt) {
  for (const u of s.units.slice()) {
    if (u.map !== h.map) { removeUnit(E, g, h, s, u, "map"); continue; }
    u.t += dt; u.f += dt; u.seek = Math.max(0, u.seek - dt);
    if (u.k === "turret") tickTurret(E, g, h, s, u, dt);
    else if (u.k === "drone") tickDrone(E, g, h, s, u, dt);
    else tickMech(E, g, h, s, u, dt);
    if (u.t >= u.dur) { if (u.k === "mech") mechEnd(E, g, h, s, u); removeUnit(E, g, h, s, u, "time"); }
  }
}

/* ── 자기장 포획 ───────────────────────────────────── */
function magnetUse(E, g, h) {
  if (blocked(E, g, h, "magnet")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, MG.reach, MG.near);
  spend(s, "magnet"); s.cd.magnet = MG.cd;
  s.mag.push({ t: 0, x, y, cast: E.cast(h), base: E.base(h), map: h.map, xp: 0 });
  h.swing = 0.25;
  E.fx(g, h.map, { kind: "sk_en_magnet", x, y, r: wide(E, h, MG.r), hit: MG.hit, pi: h.pi, t: MG.hit + 0.35, life: MG.hit + 0.35, snd: "enField" });
  call(E, g, h, MG.name);
}
function tickMag(E, g, h, q, dt) {
  q.t += dt;
  if (q.t < MG.hit) return true;
  for (const o of hitCircle(E, g, h, q.x, q.y, MG.r, q.map)) {
    strike(E, g, h, q, o, MG.mul);
    if (!E.boss(o)) E.cc(g, h, o, { bind: o.type ? MG.bind : MG.pvpBind });   // 보스를 뺀 몹 · 사람(결투 · 사냥터 PvP)을 묶는다 — 사람은 짧게
  }
  if (q.xp) trainXp(E, g, h, 2);
  return false;
}

/* ── 직선 레일포 — 0.25초 예고 뒤 같은 줄을 한 번 ───── */
function railUse(E, g, h) {
  if (blocked(E, g, h, "rail")) return;
  const s = st(h), J = jobOf(h), [ax, ay] = aimDir(E, g, h, acFar(h, RL.len)), len = wallCut(E, h, ax, ay, acFar(h, RL.len)), w = railWidth(J);
  spend(s, "rail"); s.cd.rail = RL.cd;
  s.rail.push({ t: 0, x: h.x, y: h.y, ax, ay, len, w, cast: E.cast(h), base: E.base(h), map: h.map, xp: 0 });
  h.swing = 0.3;
  E.fx(g, h.map, { kind: "sk_en_rail", x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(h.x), y0: Math.round(h.y) - EN.lift, ax: r2(ax), ay: r2(ay), len: Math.round(len), w: Math.round(w),
    d: RL.warn, pi: h.pi, t: RL.warn + RL.tail, life: RL.warn + RL.tail, snd: "enCharge" });
  call(E, g, h, RL.name);
}
// 줄 위의 적 — 레일포 · 터렛 작은 레일포가 함께 쓴다
function onLine(E, g, h, x, y, ax, ay, len, w, map) {
  w = wide(E, h, w);
  return E.near(g, h, x, y, len + 60).filter((o) => {
    if (!E.alive(g, h, o, map)) return false;
    const dx = o.x - x, dy = (o.y - y) / E.squash, along = dx * ax + dy * ay;
    return along >= -10 && along <= len + 10 && Math.abs(dx * ay - dy * ax) <= w / 2 + (o.rad || 16) * 0.5;
  });
}
function tickRail(E, g, h, q, dt) {
  q.t += dt;
  if (q.t < RL.warn) return true;
  const s = st(h), k = s.oc > 0 ? 1 + RL.ocDmg : 1;
  for (const o of onLine(E, g, h, q.x, q.y, q.ax, q.ay, q.len, q.w, q.map)) strike(E, g, h, q, o, RL.mul * k);
  g.shake = Math.max(g.shake || 0, 0.15);
  if (q.xp) trainXp(E, g, h, 2);
  return false;
}

/* ── 오버클럭 · 과열 ───────────────────────────────── */
function ocUse(E, g, h) {
  const s = st(h);
  if (s.lock > 0 && !(h.down > 0)) return void no(E, g, h, `과열 — ${Math.ceil(s.lock)}초`, RED);
  if (blocked(E, g, h, "oc")) return;
  spend(s, "oc"); s.cd.oc = OC.cd;                      // 대기는 누르는 순간부터
  s.oc = OC.dur; s.ocT = OC.hint; s.ocXp = 0;
  E.fx(g, h.map, { kind: "sk_en_oc", x: h.x, y: h.y, pi: h.pi, start: 1, t: 0.6, life: 0.6, snd: "enOc" });
  call(E, g, h, OC.name);
}
function endOc(E, g, h, s, hot) {
  s.oc = 0;
  if (s.ocXp) trainXp(E, g, h, 2);                      // 동기화 연마 — 오버클럭 중 설치물 명중(한 번에 한 번)
  s.ocXp = 0;
  if (hot) {
    s.lock = OC.lock;
    E.fx(g, h.map, { kind: "sk_en_heat", x: h.x, y: h.y, pi: h.pi, t: 0.8, life: 0.8, snd: "enAlarm" });
    E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 124, text: "과열", color: RED, who: h.pi, t: 0.9, life: 0.9 });
  }
}
function tickHeat(E, g, h, s, dt) {
  s.lock = Math.max(0, s.lock - dt);
  if (s.oc > 0) {
    s.heat = Math.min(EN.heatMax, s.heat + heatRate(jobOf(h)) * dt);
    s.oc = Math.max(0, s.oc - dt);
    if (s.heat >= EN.heatMax) return void endOc(E, g, h, s, true);
    if (s.oc <= 0) return void endOc(E, g, h, s, false);
  } else s.heat = Math.max(0, s.heat - OC.cool * dt);
}

/* ── 궤도 섬멸 명령 ──────────────────────────────────── */
function orbitUse(E, g, h) {
  if (blocked(E, g, h, "orbit")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, OB.reach, OB.near);
  const bonus = Math.min(OB.perMax, OB.per * s.units.length);   // 시전 순간의 설치물 수로 정한다
  spend(s, "orbit"); s.cd.orbit = OB.cd;
  s.orb.push({ t: 0, i: 0, x, y, k: 1 + bonus, cast: E.cast(h, "ult"), base: E.base(h), map: h.map, xp: 0, done: 0 });
  h.swing = 0.3;
  const life = OB.end + OB.tail;
  E.fx(g, h.map, { kind: "sk_en_orbit", x, y, r: wide(E, h, OB.r), n: OB.n, d: OB.first, gap: OB.gap, beam: OB.beam, end: OB.end, guide: enCentral(jobOf(h)) ? 1 : 0,
    ax: x - h.x, ay: y - h.y, pi: h.pi, t: life, life, snd: "enOrbit" });
  call(E, g, h, bonus > 0 ? `${OB.name} +${Math.round(bonus * 100)}%` : OB.name, "#FFD37A");
}
function tickOrbit(E, g, h, q, dt) {
  q.t += dt;
  while (q.i < OB.n && q.t >= OB.first + q.i * OB.gap) {
    q.i += 1;
    for (const o of hitCircle(E, g, h, q.x, q.y, OB.r, q.map)) strike(E, g, h, q, o, OB.mul);
    g.shake = Math.max(g.shake || 0, 0.12);
  }
  if (q.t < OB.end) return true;
  for (const o of hitCircle(E, g, h, q.x, q.y, OB.r, q.map)) strike(E, g, h, q, o, OB.endMul * q.k);
  g.shake = Math.max(g.shake || 0, 0.45);
  E.fx(g, q.map, { kind: "call", x: q.x, y: q.y - 120, text: `×${Math.round(OB.endMul * q.k)}`, color: "#FFD37A", who: h.pi, t: 1.1, life: 1.1 });
  return false;
}

/* ── 패러독스 쌍포(11월 29일 사용자 기획안) ─────────────────
   s.marks = [{ n 번호 1~3, x, y 기록 좌표, tk 기록한 적, t 남은 초, map }] — 적이 움직여도 좌표는 제자리.
   s.mk 날아갈 각인탄 · s.bl 예고 중인 기폭 · s.tw 포 자세(화면만 쓴다, 스냅샷 줄 58 의 11번 칸) */
const TWIN_SKY = "#70CFFF", TWIN_GOLD = "#FFD84F";
// 다음에 쏠 포(A 0 · B 1) — 평타와 좌표 각인이 함께 번갈아 쓴다
const twinNext = (s) => (s.tw[5] = s.tw[5] ? 0 : 1);
function formUse(E, g, h) {
  const J = jobOf(h), s = st(h);
  if (h.down > 0) return;
  if (!J.fm && J.lv < EN.unlock.mark) return void no(E, g, h, `직업 레벨 ${EN.unlock.mark}에 열립니다`);
  J.fm = J.fm ? 0 : 1;
  // 새로 든 칸의 대기는 빠진 칸의 남은 대기보다 짧지 않다 — 바꿔 가며 번갈아 쓰지 못하게(정한 해석)
  for (const [a, b] of Object.entries(TW.swap)) { const [from, to] = J.fm ? [a, b] : [b, a]; s.cd[to] = Math.max(s.cd[to], s.cd[from]); if (h.cdSeen) h.cdSeen[`en.${to}`] = s.cd[to]; }   // 옮긴 대기는 이미 줄인 값이다(rpg.js trimCds)
  h.bag.v += 1;
  E.fx(g, h.map, { kind: "sk_en_form", x: h.x, y: h.y, on: J.fm, pi: h.pi, t: 0.5, life: 0.5, snd: "enOpen" });
  call(E, g, h, J.fm ? TW.name : "기본 구성", J.fm ? TWIN_SKY : TEXT);
}
// 3번 · 좌표 각인 — 0.18초 뒤 조준 쪽으로 가는 관통탄 한 줄(맞은 차례로 3마리)
function markUse(E, g, h) {
  if (blocked(E, g, h, "mark")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, acFar(h, MK.range)), len = wallCut(E, h, ax, ay, acFar(h, MK.range));
  spend(s, "mark"); s.cd.mark = MK.cd;                  // 대기는 접수되는 순간부터
  s.mk.push({ t: 0, x: h.x, y: h.y, ax, ay, len, cast: E.cast(h), base: E.base(h), map: h.map, xp: 0 });
  const c = twinNext(s);
  s.tw[0] = 0; s.tw[2] = r2(Math.atan2(ay, ax)); s.tw[7] = c;
  h.swing = 0.2;
  const life = MK.wind + 0.32;
  E.fx(g, h.map, { kind: "sk_en_mark", x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(h.x), y0: Math.round(h.y) - EN.lift, ax: r2(ax), ay: r2(ay), len: Math.round(len),
    w: MK.w, d: MK.wind, c, fid: `em${h.pi}.${++s.q}`, pi: h.pi, t: life, life, snd: "enMark" });
  call(E, g, h, MK.name, TWIN_SKY);
}
function tickMarkShot(E, g, h, q, dt) {
  q.t += dt;
  if (q.t < MK.wind) return true;
  const s = st(h), got = onLine(E, g, h, q.x, q.y, q.ax, q.ay, q.len, MK.w, q.map)
    .map((o) => ({ o, along: (o.x - q.x) * q.ax + (o.y - q.y) / E.squash * q.ay })).sort((a, b) => a.along - b.along).slice(0, MK.n);
  if (got.length) s.marks = [];                         // 새 기록이 생기면 지난 표식을 지운다(정한 해석 — 아무도 못 맞히면 남긴다)
  got.forEach(({ o }, i) => {
    strike(E, g, h, q, o, MK.mul);
    s.marks.push({ n: i + 1, x: Math.round(o.x), y: Math.round(o.y), tk: keyOf(o), t: MK.life, map: q.map, tx: o.x, ty: o.y });
    E.fx(g, q.map, { kind: "sk_en_lock", x: Math.round(o.x), y: Math.round(o.y), n: i + 1, d: i * 0.06, pi: h.pi, t: 0.45, life: 0.45, snd: `enLock${i + 1}` });
  });
  if (q.xp) trainXp(E, g, h, 2);
  return false;
}
function tickMarks(E, g, h, s, dt) {
  s.marks = s.marks.filter((m) => {
    m.t -= dt;
    if (m.t <= 0 || m.map !== h.map) return false;
    const o = find(g, m.tk);
    if (!o || !E.alive(g, h, o, m.map)) return false;   // 대상이 쓰러지면 사라진다
    m.tx = o.x; m.ty = o.y;
    return true;
  });
}
// 4번 · 역행 포격 — 시전 순간 경로를 정하고 0.30초 뒤 같은 경로로 판정. plans: [{ k 0 제자리 · 1 전류 · 2 직선, x, y, ax, ay, len, w, tk, n }]
function blastUse(E, g, h) {
  if (blocked(E, g, h, "blast")) return;
  const s = st(h), w = blastWidth(jobOf(h)), plans = [];
  for (const m of s.marks) {
    const o = find(g, m.tk);
    if (!o || m.map !== h.map || !E.alive(g, h, o, h.map) || sq(E, h.x, h.y, m) > acFar(h, BL.range)) continue;
    const d = sq(E, m.x, m.y, o);
    if (d <= BL.stay) { plans.push({ k: 0, x: m.x, y: m.y, tk: m.tk, n: m.n }); continue; }
    const ax = (o.x - m.x) / d, ay = (o.y - m.y) / E.squash / d;
    plans.push({ k: 1, x: m.x, y: m.y, ax, ay, len: Math.round(wallCut(E, h, ax, ay, Math.min(BL.arcLen, d + BL.reachPad), m.x, m.y)), w, n: m.n });
  }
  let ax, ay;
  if (plans.length) {                                   // 포는 첫 표식 쪽을 본다
    const dx = plans[0].x - h.x, dy = (plans[0].y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1;
    ax = dx / d; ay = dy / d; if (Math.abs(ax) > 0.05) h.dir = ax < 0 ? -1 : 1;
  } else {
    [ax, ay] = aimDir(E, g, h, acFar(h, BL.range));
    plans.push({ k: 2, x: h.x, y: h.y, ax, ay, len: Math.round(wallCut(E, h, ax, ay, acFar(h, BL.range))), w });
  }
  s.marks = [];                                         // 기폭에 쓴 기록은 사라진다
  spend(s, "blast"); s.cd.blast = BL.cd;
  s.bl.push({ t: 0, plans, cast: E.cast(h), base: E.base(h), map: h.map, xp: 0 });
  s.tw[1] = 0; s.tw[3] = r2(Math.atan2(ay, ax));
  h.swing = 0.3;
  const life = BL.wind + BL.tail;
  E.fx(g, h.map, { kind: "sk_en_blast", fid: `eb${h.pi}.${++s.q}`, x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(h.x), y0: Math.round(h.y) - EN.lift, ax: r2(ax), ay: r2(ay),
    p: plans.map((q) => [q.k, Math.round(q.x), Math.round(q.y), r2(q.ax || 0), r2(q.ay || 0), q.len || 0, q.w || 0, q.n || 0]), r: BL.ringR, d: BL.wind,
    oc: s.oc > 0 ? 1 : 0, pi: h.pi, t: life, life, snd: "enBlast" });
  call(E, g, h, BL.name, TWIN_GOLD);
}
function tickBlast(E, g, h, q, dt) {
  q.t += dt;
  if (q.t < BL.wind) return true;
  const s = st(h), k = s.oc > 0 ? 1 + BL.ocDmg : 1, best = new Map();
  const put = (o, mul) => { const id = keyOf(o), b = best.get(id); if (!b || b.mul < mul) best.set(id, { o, mul }); };   // 겹치면 대상마다 가장 센 한 번
  for (const p of q.plans) {
    if (p.k === 0) for (const o of hitCircle(E, g, h, p.x, p.y, BL.ringR, q.map)) put(o, keyOf(o) === p.tk ? BL.still : BL.ring);
    else for (const o of onLine(E, g, h, p.x, p.y, p.ax, p.ay, p.len, p.w, q.map)) put(o, p.k === 1 ? BL.arc : BL.line);
  }
  for (const { o, mul } of best.values()) strike(E, g, h, q, o, mul * k);
  g.shake = Math.max(g.shake || 0, 0.2);
  if (q.xp) trainXp(E, g, h, 2);
  return false;
}

/* ── 미사일 스웜(12월 4일 사용자 기획) ─────────────────
   s.ms = [{ id, t, wait 발사까지, x, y 땅 자리, vx, vy(세로는 눌리지 않은 단위), z 높이, tk 노리는 적, cast, base, map }]
   12발은 한 시전 객체를 함께 쓴다(결투 상한을 나눠 쓴다). 적은 가까운 차례로 돌아가며 나눈다 — 보스 하나뿐이면 모두 그 보스 */
function swarmUse(E, g, h) {
  if (blocked(E, g, h, "swarm")) return;
  const s = st(h), list = foes(E, g, h, h.x, h.y, SW.seek, h.map).sort((a, b) => sq(E, h.x, h.y, a) - sq(E, h.x, h.y, b));
  if (!list.length) return void no(E, g, h, "주변에 적이 없습니다");   // 정한 해석 — 쏠 곳이 없으면 쓰지 않는다(전력 · 대기 그대로)
  spend(s, "swarm"); s.cd.swarm = SW.cd;
  const o0 = list[0], base = Math.atan2((o0.y - h.y) / E.squash, o0.x - h.x), back = h.dir < 0 ? 1 : -1, cast = E.cast(h), dmg = E.base(h);
  if (Math.abs(Math.cos(base)) > 0.05) h.dir = Math.cos(base) < 0 ? -1 : 1;
  for (let i = 0; i < SW.n; i++) {
    const side = i % 2 ? 1 : -1, a = base + SW.spread * (i / (SW.n - 1) - 0.5);   // 부채꼴로 나간 뒤 꺾어 쫓는다
    s.ms.push({ id: ++s.mid, t: 0, wait: i * SW.gap, x: h.x + back * 14 + side * 18, y: h.y, vx: Math.cos(a) * SW.v0, vy: Math.sin(a) * SW.v0, z: SW.z0,
      tk: keyOf(list[i % list.length]), cast, base: dmg, map: h.map, xp: 0 });
  }
  s.ml = 0; h.swing = 0.2;
  E.fx(g, h.map, { kind: "sk_en_swarm", x: Math.round(h.x), y: Math.round(h.y), b: back, pi: h.pi, t: SW.pod, life: SW.pod, snd: "enSwarm" });
  call(E, g, h, SW.name, TWIN_SKY);
}
function tickMissile(E, g, h, s, q, dt) {
  if (q.wait > 0) { q.wait -= dt; if (q.wait > 0) return true; dt = -q.wait; q.wait = 0; }
  q.t += dt;
  let o = find(g, q.tk);
  if (!o || !E.alive(g, h, o, q.map)) {                // 노리던 적이 쓰러졌다 — 미사일 자리에서 다시 찾는다
    o = nearest(E, g, h, q.x, q.y, SW.seek, q.map);
    q.tk = o ? keyOf(o) : "";
  }
  if (q.t > SW.life) { E.fx(g, q.map, { kind: "sk_en_mhit", x: Math.round(q.x), y: Math.round(q.y), z: Math.round(q.z), pi: h.pi, t: 0.5, life: 0.5 }); return false; }
  let v = Math.hypot(q.vx, q.vy), a = Math.atan2(q.vy, q.vx);
  v = Math.min(SW.vmax, v + SW.acc * dt);
  let d = Infinity;
  if (o) {
    d = sq(E, q.x, q.y, o);
    if (q.t > SW.fan) {                                // 부채꼴 뒤 — 꺾는 힘이 점점 세진다
      const want = Math.atan2((o.y - q.y) / E.squash, o.x - q.x), turn = (SW.turn0 + (SW.turn1 - SW.turn0) * Math.min(1, q.t / 0.6)) * dt;
      let da = want - a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      a += Math.max(-turn, Math.min(turn, da));
    }
  }
  q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v;
  q.x += q.vx * dt; q.y += q.vy * dt * E.squash;
  q.z += ((o ? SW.zHit + (SW.z0 - SW.zHit) * Math.min(1, d / 260) : SW.z0) - q.z) * Math.min(1, dt * 8);
  if (!o) return true;
  if (sq(E, q.x, q.y, o) - (o.rad || 16) * 0.5 > SW.hitR) return true;
  strike(E, g, h, q, o, SW.mul);
  if (q.xp && !q.cast.enXp) { q.cast.enXp = 1; trainXp(E, g, h, 2); }   // 동기화 연마 — 시전당 한 번
  E.fx(g, q.map, { kind: "sk_en_mhit", x: Math.round(o.x), y: Math.round(o.y), z: SW.zHit, pi: h.pi, t: 0.5, life: 0.5, snd: "enMsl" });
  return false;
}
const packMissile = (q) => [q.id, Math.round(q.x), Math.round(q.y), r2(Math.atan2(q.vy, q.vx)), Math.round(q.z), Math.round(Math.hypot(q.vx, q.vy)), q.wait > 0 ? 1 : 0];
const missileView = (a) => ({ id: +a[0] || 0, x: +a[1] || 0, y: +a[2] || 0, a: +a[3] || 0, z: +a[4] || 0, v: +a[5] || 0, wait: +a[6] || 0 });

/* ── 하이퍼 레일 캐논(12월 4일 사용자 기획) ─────────────
   s.hr = { t 누른 뒤 초, a 겨눈 각(눌리지 않은 단위), pt 포인터 자리, n 친 수, len 지금 길이, hd 가장 앞 적까지, end 접는 중, et 접은 뒤 초, fn 접는 동안 친 수, cast, base, map }
   충전 0.8초 → 5초 동안 0.1초마다 한 줄 판정(50번) → 접힘 0.4초. 쏘는 동안 걷지 못한다(engineerRooted) */
function endHyper(E, g, h, q) {
  if (q.end) return;
  q.end = 1; q.et = 0;
  if (q.xp) trainXp(E, g, h, 2);
  E.fx(g, q.map, { kind: "sk_en_vent", x: Math.round(h.x), y: Math.round(h.y), pi: h.pi, t: HY.fold, life: HY.fold, snd: "enVent" });
}
function hyperUse(E, g, h) {
  const s = st(h);
  if (s.hr && !s.hr.end) return void endHyper(E, g, h, s.hr);   // 다시 누르면 멈춘다
  if (blocked(E, g, h, "hyper")) return;
  const [ax, ay] = aimDir(E, g, h, acFar(h, HY.len));
  spend(s, "hyper"); s.cd.hyper = HY.cd;               // 대기는 누르는 순간부터
  s.hr = { t: 0, a: Math.atan2(ay, ax), pt: h.inputPt ? [...h.inputPt] : null, n: 0, len: Math.round(wallCut(E, h, ax, ay, acFar(h, HY.len))), hd: 0, end: 0, et: 0, fn: 0,
    cast: E.cast(h), base: E.base(h), map: h.map, xp: 0 };
  if (E.stop) E.stop(h);
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text: HY.name, color: TWIN_SKY, who: h.pi, t: 0.7, life: 0.7, snd: "enHyper" });
}
function hyperAim(E, g, h) {
  const q = h.en && h.en.hr;
  if (q && !q.end && h.inputPt) q.pt = [...h.inputPt];
}
// 한 번 치기 — 줄 위 모두 피해 · 보스 말고는 몹 · 사람 모두 맞을 때마다 경직을 새로(12월 4일 사용자 "캐릭터도 똑같이 기절")
function hyperHit(E, g, h, s, q) {
  const ax = Math.cos(q.a), ay = Math.sin(q.a), k = s.oc > 0 ? 1 + HY.ocDmg : 1;
  let hd = 0;
  for (const o of onLine(E, g, h, h.x, h.y, ax, ay, q.len, HY.w, q.map)) {
    strike(E, g, h, q, o, HY.mul * k);
    const along = (o.x - h.x) * ax + (o.y - h.y) / E.squash * ay;
    if (!hd || along < hd) hd = Math.max(1, along);
    if (!E.boss(o)) E.cc(g, h, o, { stun: HY.stun + HY.stunPad });   // 보스 — 경직 면역 · 피해만
  }
  q.hd = Math.round(hd);
}
function tickHyper(E, g, h, s, q, dt) {
  q.t += dt;
  if (q.end) {                                          // 접는 중 — 광선이 사라질 때까지 같은 간격으로 계속 친다(12월 4일 사용자)
    q.et += dt;
    if (q.n > 0 && !(h.down > 0)) while (q.et >= ((q.fn || 0) + 1) * HY.gap && q.et < HY.fold) { q.fn = (q.fn || 0) + 1; hyperHit(E, g, h, s, q); }
    return q.et < HY.fold;
  }
  if (h.down > 0) { endHyper(E, g, h, q); return true; }
  if (q.pt) {                                           // 마우스 쪽으로 돈다(초당 turn 라디안까지)
    const dx = q.pt[0] - h.x, dy = (q.pt[1] - h.y) / E.squash;
    if (Math.hypot(dx, dy) > 8) {
      let da = Math.atan2(dy, dx) - q.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      q.a += Math.max(-HY.turn * dt, Math.min(HY.turn * dt, da));
    }
  }
  const ax = Math.cos(q.a), ay = Math.sin(q.a);
  if (Math.abs(ax) > 0.05) h.dir = ax < 0 ? -1 : 1;
  q.len = Math.round(wallCut(E, h, ax, ay, acFar(h, HY.len)));
  if (q.t < HY.charge) return true;
  while (q.n < HY.hits && q.t >= HY.charge + q.n * HY.gap) {
    q.n += 1;
    if (q.n === 1) g.shake = Math.max(g.shake || 0, 0.3);   // 첫 발 — 강한 반동
    hyperHit(E, g, h, s, q);
  }
  if (q.n >= HY.hits || q.t >= HY.charge + HY.dur) endHyper(E, g, h, q);
  return true;
}
const packHyper = (q) => [r2(q.t), r2(q.a), q.len, q.end ? 1 : 0, r2(q.et), q.n, q.hd];
const hyperView = (a) => ({ t: +a[0] || 0, a: +a[1] || 0, len: +a[2] || 0, end: +a[3] || 0, et: +a[4] || 0, n: +a[5] || 0, hd: +a[6] || 0 });
// 쏘는 동안 제자리 — 판정 세계는 h.en, 손님 화면은 스냅샷 h.env 로 같은 답(rpgWalk 가 둘 다 본다)
export function engineerRooted(h) {
  if (!h) return false;
  const q = h.en && engineerOn(h) ? h.en.hr : h.env ? h.env.hr : null;
  return !!(q && !q.end);
}

/* ── 입력 — req = { op: "use", s: "turret" | "drone" | "magnet" | "rail" | "mech" | "oc" | "orbit" | "form" } ──
   쌍포 구성이면 "magnet" · "rail" 칸이 좌표 각인 · 역행 포격으로 간다. "form" 은 구성 전환 */
const USE = { turret: turretUse, drone: droneUse, magnet: magnetUse, rail: railUse, mech: mechUse, oc: ocUse, orbit: orbitUse, mark: markUse, blast: blastUse, swarm: swarmUse, hyper: hyperUse, form: formUse };
export function engineerInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !engineerOn(h)) return false;
  if (req.op === "aim") return void hyperAim(E, g, h);   // 하이퍼 레일 캐논 — 쏘는 동안 포인터 자리를 다시 받는다
  if (req.op !== "use" || typeof req.s !== "string" || Object.values(TW.swap).includes(req.s)) return false;   // 쌍포 기술은 칸을 거쳐서만
  const s0 = enSlotSkill(jobOf(h), req.s);
  if (st(h).hr && !st(h).hr.end && s0 !== "hyper" && s0 !== "oc") return false;   // 레일 캐논을 쏘는 동안은 다시 누르기(멈춤) · 오버클럭만
  const sk = enSlotSkill(jobOf(h), req.s);
  if (Object.prototype.hasOwnProperty.call(USE, sk)) USE[sk](E, g, h);
  return false;
}

/* ── 시간 ─────────────────────────────────────────── */
export function tickEngineer(E, g, h, dt) {
  if (!engineerOn(h)) { if (h.en) h.en = null; if (h.env) h.env = null; return; }
  const s = st(h);
  if (h.env) { s.power = clampN(h.env.power, 0, enPowerMax(jobOf(h))); s.heat = clampN(h.env.heat, 0, EN.heatMax); h.env = null; }   // 방장 승계 — 전력 · 과열을 이어받는다
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) for (const k in s.cd) s.cd[k] = 0;
  if (h.down <= 0 && !E.fight(h)) s.power = Math.min(enPowerMax(jobOf(h)), s.power + EN.regen * dt);
  tickHeat(E, g, h, s, dt);
  const here = (q) => q.map === h.map;
  s.pulses = s.pulses.filter((c) => here(c) && stepPulse(E, g, h, c, dt));
  s.mag = s.mag.filter((q) => here(q) && tickMag(E, g, h, q, dt));
  s.rail = s.rail.filter((q) => here(q) && tickRail(E, g, h, q, dt));
  s.orb = s.orb.filter((q) => here(q) && tickOrbit(E, g, h, q, dt));
  s.mk = s.mk.filter((q) => here(q) && tickMarkShot(E, g, h, q, dt));
  s.bl = s.bl.filter((q) => here(q) && tickBlast(E, g, h, q, dt));
  tickMarks(E, g, h, s, dt);
  s.ms = s.ms.filter((q) => here(q) && tickMissile(E, g, h, s, q, dt));
  if (s.hr && (s.hr.map !== h.map || !tickHyper(E, g, h, s, s.hr, dt))) s.hr = null;
  s.ml = Math.min(TW_AGE_MAX, s.ml + dt);
  for (const i of [0, 1, 4]) s.tw[i] = Math.min(TW_AGE_MAX, s.tw[i] + dt);
  tickUnits(E, g, h, s, dt);
}
// 쓰러졌다 — 설치물 · 소환물을 걷고 오버클럭을 끈다(기획안 "시전자 사망 · 맵 이동 시 정리"). 전력은 남긴다(정한 값)
export function engineerDown(E, g, h) {
  if (!engineerOn(h) || !h.en) return;
  const s = h.en;
  for (const u of s.units.slice()) removeUnit(E, g, h, s, u, "down");
  if (s.oc > 0) endOc(E, g, h, s, false);
  s.marks = [];                                         // 패러독스 쌍포 표식도 정리(기획안)
  s.ms = []; if (s.hr) s.hr = null;                     // 미사일 · 레일 캐논도 거둔다
}
// 훈련장 · 연습장 "스택 가득" — 전력을 가득
export function engineerFill(h) { if (engineerOn(h)) st(h).power = enPowerMax(jobOf(h)); }

/* ── 스냅샷 영웅 줄 58 — 이 직업이 아니면 0. 칸 수는 고정이고 뒤에만 더한다 ──
   [0 전력, 1 과열, 2 직업 레벨, 3 경험치, 4 연마 편 것, 5 대기 [터렛, 드론, 자기장, 레일, 수호자, 오버클럭, 궤도],
    6 오버클럭 남은 초, 7 과열 잠김 남은 초, 8 설치물 [[종류, x, y, 나이, 남은 초, 겨눈 각, 마지막 공격 뒤, 높이, 뒤집기 · 걷기]],
    9 쌍포 구성(0 · 1), 10 표식 [[번호, x, y, 남은 초, 대상 x, 대상 y]], 11 포 자세 [파란 포 쏜 뒤, 노란 포 쏜 뒤, 파란 각, 노란 각]] — 9~11 은 11월 29일, 대기 칸 끝에 mark · blast */
const CD_KEYS = ["turret", "drone", "magnet", "rail", "mech", "oc", "orbit", "mark", "blast", "swarm", "hyper"];
const packUnit = (u) => [EN_UNIT[u.k], Math.round(u.x), Math.round(u.y), r1(u.t), r1(Math.max(0, u.dur - u.t)), r2(u.a || 0), r1(Math.min(9, u.f)), u.hz || 0, (u.fl ? 1 : 0) | (u.mv ? 2 : 0)];
export function packEngineer(h) {
  if (!engineerOn(h)) return 0;
  const J = jobOf(h), s = h.en;
  return [s ? Math.round(s.power) : enPowerMax(J), s ? Math.round(s.heat) : 0, J.lv, J.xp, J.tr.flat(), CD_KEYS.map((k) => (s ? r1(s.cd[k]) : 0)),
    s ? r1(s.oc) : 0, s ? r1(s.lock) : 0, s ? s.units.map(packUnit) : [], J.fm ? 1 : 0, s ? packMarks(h, s) : [], s ? s.tw.map(r2) : NO_TW,
    s ? s.ms.map(packMissile) : [], s && s.hr ? packHyper(s.hr) : 0, s ? r1(s.ml) : TW_AGE_MAX];
}
// 표식 — 대상의 지금 자리(tickMarks 가 적는다)도 싣는다. 손님 화면이 대상 위 번호를 그린다
const packMarks = (h, s) => s.marks.map((m) => [m.n, m.x, m.y, r1(m.t), Math.round(m.tx ?? m.x), Math.round(m.ty ?? m.y)]);
const KINDS = Object.keys(EN_UNIT);
const unitView = (a) => ({ k: KINDS[a[0]] || "turret", x: +a[1] || 0, y: +a[2] || 0, t: +a[3] || 0, left: +a[4] || 0, a: +a[5] || 0, f: +a[6] || 0, hz: +a[7] || 0, fl: a[8] & 1, mv: (a[8] & 2) >> 1 });
export function applyEngineer(h, a) {
  if (!Array.isArray(a)) { h.env = null; return; }
  const t = Array.isArray(a[4]) ? a[4] : [], J = cleanEnJob({ lv: a[2], xp: a[3], tr: [[t[0], t[1]], [t[2], t[3]], [t[4], t[5]]] });
  const cd = Array.isArray(a[5]) ? a[5] : [];
  J.fm = a[9] ? 1 : 0;
  h.env = viewOf(J, +a[0] || 0, +a[1] || 0, Object.fromEntries(CD_KEYS.map((k, i) => [k, +cd[i] || 0])), +a[6] || 0, +a[7] || 0,
    (Array.isArray(a[8]) ? a[8] : []).filter(Array.isArray).map(unitView), (Array.isArray(a[10]) ? a[10] : []).filter(Array.isArray).map(markView),
    Array.isArray(a[11]) ? NO_TW.map((d, i) => (a[11][i] === undefined ? d : +a[11][i] || 0)) : NO_TW,
    (Array.isArray(a[12]) ? a[12] : []).filter(Array.isArray).map(missileView), Array.isArray(a[13]) ? hyperView(a[13]) : null, a[14] === undefined ? TW_AGE_MAX : +a[14] || 0);
}
const markView = (a) => ({ n: +a[0] || 1, x: +a[1] || 0, y: +a[2] || 0, left: +a[3] || 0, tx: +a[4] || 0, ty: +a[5] || 0 });
const viewOf = (J, power, heat, cd, oc, lock, units, marks = [], tw = NO_TW, ms = [], hr = null, ml = TW_AGE_MAX) => ({ power, max: enPowerMax(J), heat, heatMax: EN.heatMax, hot: heat >= OC.hot, lv: J.lv, xp: J.xp, tr: J.tr, cd,
  cdMax: { turret: TU.cd, drone: DR.cd, magnet: MG.cd, rail: RL.cd, mech: MC.cd, oc: OC.cd, orbit: OB.cd, mark: MK.cd, blast: BL.cd, swarm: SW.cd, hyper: HY.cd },
  oc, lock, units, cap: unitCap(J), central: enCentral(J), tint: engineerTint(enTrainSum(J)), form: J.fm ? 1 : 0, marks, tw, ms, hr, ml });

/* ── 화면 값 — 방장(판정 세계)은 h.bag.hj · h.en 에서, 손님은 h.env 에서 같은 모양으로 ── */
export function engineerView(h) {
  if (!h) return null;
  if (h.env) return h.env;
  if (!engineerOn(h)) return null;
  const J = jobOf(h), s = h.en;
  return viewOf(J, s ? s.power : enPowerMax(J), s ? s.heat : 0, s ? { ...s.cd } : { ...NO_CD }, s ? r1(s.oc) : 0, s ? r1(s.lock) : 0,
    s ? s.units.map((u) => unitView(packUnit(u))) : [], s ? packMarks(h, s).map(markView) : [], s ? [...s.tw] : NO_TW,
    s ? s.ms.map((q) => missileView(packMissile(q))) : [], s && s.hr ? hyperView(packHyper(s.hr)) : null, s ? s.ml : TW_AGE_MAX);
}
