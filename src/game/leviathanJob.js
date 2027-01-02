/* ── 히든 직업 Leviathan 007(레비아탄) 판정 — 심해의 파쇄격 3타와 스킬 10종(격자 연습장에만) ─────────────
   수치는 leviathanData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx)과 leviathanView 값만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다. 한 스킬의 모든 타격은 그 스킬의 시전 객체를 함께 쓴다.
   기획서 판정 규칙:
   - 지점형은 시전 때 자리를 고정하고, 각 타격 순간 범위 안의 적이 맞는다. 밀치기 · 끌어당기기 · 돌진은 막힌 곳에서 멈춘다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "leviathan", jobs: { leviathan: { lv, xp, tr } }, version: 1 }.
   12월 7일 사용자 — 직업 레벨(몹 처치) · 연마 셋(스킬 적중)이 오르고, 스킬은 그 둘로 열린다(leviathanData.js LV_UNLOCK).
   싸우는 동안의 상태 h.lev — 대기 · 연타 차례 · 진행 중인 스킬 · 회피 시간. 저장하지 않는다. 화면 값은 영웅 줄 69(packLeviathan → h.levv, 12월 6일 실제 게임).
   E(엔진, rpg.js leviathanEngine): engineerEngine 것(keep · open) + stop · pull(일반 몹 끌어당기기) */
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";   // 스킬 범위 능력치
import { faceAim } from './faceDir.js';
import { LEVIATHAN as LV, LEVIATHAN_ID, LV_SLASH as SL, LV_CHASE as CH, LV_BREACH as BR,
  LV_DIVE as DV, LV_JUDGE as JG, LV_DESCENT as DR, LV_SKILLS, leviathanWaveWidth, LV_CALL as CL, LV_AVATAR as AV, LV_HUNT as HU, LV_SLOW,
  LV_PRESSURE as PR, lvPressureMax, lvPressureTier, LV_JOB as JB, LV_TRAIN_OF, LV_TRAIN_NAMES, LEVIATHAN_NAME, lvLock } from "./leviathanData.js";
import { acFar, acSwing } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const TEXT = "#DDF2F0", DIM = "#c9d6d0", WARN = "#f0dcb4", AQUA = "#8FE3E0";

// 이 직업인가 — 가방 값으로만 본다. LEVIATHAN.live 가 false 면 격자 연습장 맵에서만 켜진다
export const leviathanOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === LEVIATHAN_ID && h.bag.hj.jobs && h.bag.hj.jobs[LEVIATHAN_ID] && (LV.live || h.map === "sandbox"));
export const leviathanLook = (h) => !!(h && (h.levv || leviathanOn(h)));   // 손님 화면은 스냅샷 값(h.levv)으로 본다(12월 6일 실제 게임)

// 저장 칸 — { lv, xp, tr }(12월 7일 경험치 · 연마를 더했다). 옛 값({ lv } 하나) · 이상한 값은 범위 안으로
const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
export const lvJobNeed = (lv) => JB.xp.base + JB.xp.per * lv;
export const lvTrainNeed = (l) => JB.train.base + JB.train.per * l;
export function cleanLvJob(d) {
  d = d && typeof d === "object" ? d : {};
  const lv = clampN(d.lv, 1, JB.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0];
    const l = clampN(q[0], 0, JB.train.max);
    return [l, l >= JB.train.max ? 0 : clampN(q[1], 0, lvTrainNeed(l) - 1)];
  });
  return { lv, xp: lv >= JB.maxLv ? 0 : clampN(d.xp, 0, lvJobNeed(lv) - 1), tr };
}
// 옛 기록({ lv } 하나)도 그 자리에서 { lv, xp, tr } 로 고쳐 쓴다
const jobOf = (h) => { const J = h.bag.hj.jobs[LEVIATHAN_ID]; if (!Array.isArray(J.tr) || !Number.isFinite(J.xp)) Object.assign(J, cleanLvJob(J)); return J; };

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다(한 번에 하나). 든 무기는 내려놓는다.
   opt.lv · opt.tr 가 있으면 그 직업 레벨 · 연마(연습장 · 명령어), 없는 쪽은 예전 기록에서 잇는다 */
export function unlockLeviathan(h, opt = {}) {
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  const prev = cleanLvJob(old[LEVIATHAN_ID]);
  const J = cleanLvJob({ ...prev, ...(opt.lv ? { lv: opt.lv, xp: 0 } : {}), ...(opt.tr ? { tr: opt.tr } : {}) });
  h.bag.hj = { active: LEVIATHAN_ID, jobs: { ...old, [LEVIATHAN_ID]: J }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null;
  if (h.bag.bd && h.bag.bd.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null;
  h.bag.e = 0;
  h.lev = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export function dropLeviathan(h) {
  if (!h.bag || !h.bag.hj || h.bag.hj.active !== LEVIATHAN_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  h.lev = null; h.levv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 싸우는 동안의 상태 h.lev ───────────────────────── */
const NO_CD = Object.fromEntries(Object.keys(LV_SKILLS).map((k) => [k, 0]));
function st(h) {
  return h.lev || (h.lev = { cd: { ...NO_CD }, combo: 0, calm: SL.reset, acts: [], dodge: 0, inv: 0, p: pMax(h), clk: 0, log: [], fl: 0, xm: [0, 0] });
}

/* ── 직업 경험치 · 연마(12월 7일) — 와이번 나이트와 같은 꼴 ── */
function jobXp(E, g, h, n) {
  const J = jobOf(h), s = st(h);
  if (J.lv >= JB.maxLv || !(n > 0)) return;
  if ((g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
  n = Math.min(n, JB.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n * growMul(h);
  let up = 0;
  while (J.lv < JB.maxLv && J.xp >= lvJobNeed(J.lv)) { J.xp -= lvJobNeed(J.lv); J.lv += 1; up = 1; }
  if (J.lv >= JB.maxLv) J.xp = 0;
  if (!up) return;
  h.bag.v = (h.bag.v || 0) + 1;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `${LEVIATHAN_NAME} 직업 레벨 ${J.lv}`, color: TEXT, t: 1.4, life: 1.4, snd: "lvup", who: h.pi });
}
// 연마 경험치 — 시전당 한 번(strike 가 그 시전 첫 유효 적중에 부른다). i: 0 파쇄 · 1 조류 · 2 거신
function trainXp(E, g, h, i) {
  const q = jobOf(h).tr[i];
  if (!q || q[0] >= JB.train.max) return;
  q[1] += JB.train.cast * growMul(h);
  let up = 0;
  while (q[0] < JB.train.max && q[1] >= lvTrainNeed(q[0])) { q[1] -= lvTrainNeed(q[0]); q[0] += 1; up = 1; }
  if (q[0] >= JB.train.max) q[1] = 0;
  if (!up) return;
  h.bag.v = (h.bag.v || 0) + 1;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: `${LV_TRAIN_NAMES[i]} ${q[0]}`, color: TEXT, t: 1.2, life: 1.2, who: h.pi });
}
/* ── 수압(12월 5일) — p 지금 수압 · log 최근 소모 [시각, 양] · fl 심해 역류 남은 시간 ── */
const pMax = (h) => lvPressureMax(h.bag?.hj?.jobs?.[LEVIATHAN_ID]?.lv);
const gain = (h, n) => { const s = st(h); s.p = Math.min(pMax(h), s.p + n); };
// 쓰기 직전 수압으로 피해 배율을 정하고 소모한다. 5초 안에 70 이상 썼으면 심해 역류
function pay(E, g, h, k) {
  const s = st(h), cost = PR.cost[k] || 0, tier = lvPressureTier(s.p, pMax(h));
  s.p = Math.max(0, s.p - cost);
  if (cost > 0) {
    s.log = s.log.filter(([t]) => t > s.clk - PR.flood.win);
    s.log.push([s.clk, cost]);
    if (s.log.reduce((a, [, n]) => a + n, 0) >= PR.flood.need) {
      s.fl = PR.flood.dur; s.log = [];
      no(E, g, h, PR.flood.name, WARN);
    }
  }
  return tier ? tier.mul : 1;
}
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text, color = TEXT) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color, who: h.pi, t: 0.7, life: 0.7 });
const isHero = (o) => !o.type;
/* 군중 제어를 받는 대상 — 일반 몹과 결투 · 사냥터 PvP 상대(12월 5일 사용자 「몬스터 및 플레이어, 보스 미적용」). 보스 · 허수아비는 받지 않는다 */
const movable = (E, o) => !E.boss(o) && o.type !== "dummy";
// 슬로우 — 피해가 들어간 대상만. 사람은 둔화 칸(cc.slow · slowAmt), 몹은 비율 둔화 칸(ps · psA — rpg.js ccMob)
function slowFoe(E, g, h, o, amt) {
  if (!amt || !movable(E, o)) return;
  E.cc(g, h, o, isHero(o) ? { slow: LV_SLOW.dur, slowAmt: amt } : { ps: [LV_SLOW.dur, amt] });
}
// 몸을 직접 옮긴다(끌어당김 · 해일 밀기) — 몹은 엔진 pull(보스 · 허수아비는 거절), 사람은 자리만 옮겨 막힌 곳 안으로
function shift(E, g, o, x, y, px) {
  if (!isHero(o)) return void E.pull(g, o, x, y, px);
  const d = Math.hypot(x - o.x, y - o.y);
  if (d < 6) return;
  const k = Math.min(px, d) / d;
  o.x += (x - o.x) * k; o.y += (y - o.y) * k;
  E.keep(o, o.map);
}

// 막힌 곳까지의 거리 — 물날 · 돌진 · 지점이 벽 너머로 가지 않는다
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
// 곧은 띠(폭 w) 안의 대상 — 몸 중심의 앞뒤 거리 along 도 같이 준다.
function band(E, g, h, x0, y0, ax, ay, len, w, map) {
  const out = [];
  for (const o of E.near(g, h, x0, y0, Math.hypot(len, w / 2) + 60)) {
    if (!E.alive(g, h, o, map)) continue;
    const dx = o.x - x0, dy = (o.y - y0) / E.squash, along = dx * ax + dy * ay;
    const side = Math.abs(dx * ay - dy * ax);
    if (along >= -10 && along <= len + 10 && side <= w / 2 + (o.rad || 16) * 0.5) out.push({ o, along, side });
  }
  return out;
}
// 지점 스킬이 떨어질 자리 — 포인터 자리(reach 밖이면 reach 로) · 없으면 가까운 적 · 없으면 보는 쪽 reach 의 절반
function pointAt(E, g, h, reach) {
  reach = acFar(h, reach);
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else {
    const o = nearest(E, g, h, h.x, h.y, reach, h.map);
    if (o) { dx = o.x - h.x; dy = (o.y - h.y) / E.squash; }
    else { const [ax, ay] = E.face(h); dx = ax * reach * 0.5; dy = ay * reach * 0.5; }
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
  if (!dx && !dy) [dx, dy] = E.face(h);
  const d = Math.hypot(dx, dy) || 1, ax = dx / d, ay = dy / d;
  faceAim(h, ax, ay);
  return [ax, ay];
}

/* 한 대 — src = { cast, base, basic, map, k(스킬 — 연마 갈래) } */
function strike(E, g, h, src, o, mul) {
  const prev = h.cast; h.cast = src.cast;
  try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * mul * (src.pk || 1)); } finally { h.cast = prev; }
  if (!src.tx && src.k && o.type !== "dummy" && leviathanOn(h)) { src.tx = 1; trainXp(E, g, h, LV_TRAIN_OF[src.k]); }   // 허수아비는 연마를 주지 않는다
}
const makeSrc = (E, h, sid, k) => ({ cast: E.cast(h, sid || "lv"), base: E.base(h), map: h.map, k });

function blocked(E, g, h, sk) {
  const s = st(h), D = LV_SKILLS[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  const lock = lvLock(jobOf(h), sk);             // 직업 레벨 · 연마로 연다(12월 7일)
  if (lock) { no(E, g, h, lock); return true; }
  if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  const cost = PR.cost[sk] || 0;                  // 수압 0 이면 모든 스킬, 모자라면 그 스킬을 못 쓴다
  if (s.p <= 0 || s.p < cost) { no(E, g, h, s.p <= 0 ? PR.empty : `수압 부족 ${Math.floor(s.p)}/${cost}`, WARN); return true; }
  return false;
}
const start = (s, sk, D) => { s.cd[sk] = D.cd; };

// 시전 때 좌표와 공격 방향을 고정한다. 피해와 군중 제어는 각 타격 순간에만 판정한다.
function beginAttack(E, g, h, k, area, hits, combo = 0, visual = area) {
  const basic = k === "slash", D = basic ? SL : LV_SKILLS[k];
  const src = makeSrc(E, h, basic ? "basic" : k === "hunt" ? "ult" : "lv", k);
  src.basic = basic;
  const q = { k, ...area, visual, hits, src, i: 0, t: 0 };
  if (area.profile) q.struck = new Set();
  st(h).acts.push(q);
  if (!basic) {
    start(st(h), k, D);
    src.pk = pay(E, g, h, k);
    call(E, g, h, D.name, AQUA);
  }
  h.swing = hits[0].at;
  if (!visual) {
    E.fx(g, h.map, { kind: "sound", t: 0.16, life: 0.16, snd: "lvCall" });
    return;
  }
  const life = basic ? SL.gap : hits.at(-1).at + D.tail;
  const fx = { ...visual, pi: h.pi, life, t: life, combo, hits, hit: hits[0].at };
  if (!basic) E.fx(g, h.map, { ...fx, kind: "sk_lv_warn", skill: k });
  E.fx(g, h.map, { ...fx, kind: "sk_lv_" + k, snd: k === "hunt" ? "lvDepth" : "lvCall" });
}

export function leviathanBasic(E, g, h, force) {
  if (!leviathanOn(h) || h.down > 0 || E.locked(h)) return false;
  if (!force && !foes(E, g, h, h.x, h.y, acSwing(h, SL.r), h.map).length) return false;
  const [ax, ay] = aimDir(E, g, h, acSwing(h, SL.r));
  const s = st(h), i = s.calm >= SL.reset ? 0 : s.combo;
  s.combo = (i + 1) % SL.hits.length;
  s.calm = 0;
  const { x, y } = h, { len, arc } = SL.visual;
  const visual = { x, y, ax, ay, len: wallCut(E, h, ax, ay, len), arc };   // 3타도 같은 물살(12월 5일 사용자 — 박자대로 누르면 3번째에 이펙트가 안 떴다)
  beginAttack(E, g, h, "slash", { x, y, r: acSwing(h, SL.r) }, [SL.hits[i]], i, visual);
  return true;
}

function castAttack(E, g, h, k) {
  if (blocked(E, g, h, k)) return;
  const D = LV_SKILLS[k];
  const area = { x: h.x, y: h.y };
  if (D.reach) {
    [area.x, area.y] = pointAt(E, g, h, D.reach);
    E.keep(area, h.map);
  }
  if (D.len) {
    const far = acFar(h, D.len), [ax, ay] = aimDir(E, g, h, D.reach ? acFar(h, D.reach) : far);
    Object.assign(area, { ax, ay, len: D.len, w: D.w });
    area.len = wallCut(E, h, ax, ay, far);
    if (area.len <= 0) return;
    if (D.profile) {
      area.profile = D.profile.filter(({ d }) => d < area.len);
      if (!area.profile.length) return;
      area.profile.push({ d: area.len, w: leviathanWaveWidth(D.profile, area.len) });
    }
  } else area.r = D.r || D.hits.at(-1).r;
  if (k === "dive") {
    if (st(h).acts.some(q => q.k === k)) return;
    E.stop(h);
    st(h).inv = 1;                                 // 누른 순간부터 무적
    area.fromX = h.x;
    area.fromY = h.y;
  }
  beginAttack(E, g, h, k, area, D.hits);
}

function targets(E, g, h, q, phase) {
  if (q.r) return (q.src.basic ? foes : hitCircle)(E, g, h, q.x, q.y, phase.r || q.r, q.src.map);
  const line = band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, wide(E, h, q.w), q.src.map);
  if (!q.profile) return line.map(({ o }) => o);
  const from = q.profile[0].d, last = q.hits.length - 1, depth = (q.len - from) / q.hits.length;
  return line.filter(({ o, along, side }) => {
    if (along < from - 10 || q.struck.has(o)) return false;
    const section = Math.max(0, Math.min(last, Math.floor((along - from) / depth)));
    return section === q.i && side <= leviathanWaveWidth(q.profile, along) / 2 + (o.rad || 16) * 0.5;
  }).map(({ o }) => o);
}

function tickAttack(E, g, h, q) {
  if (q.k === "dive") {
    const submerged = q.t >= DV.dodge[0] && q.t < DV.dodge[1];
    st(h).dodge = +submerged;
    st(h).inv = +(q.t < DV.dodge[1]);               // 누른 때부터 몸이 다시 보일 때까지 무적(12월 5일 사용자)
    const u = Math.max(0, Math.min(1, (q.t - DV.dodge[0]) / (DV.dodge[1] - DV.dodge[0])));
    h.x = q.fromX + (q.x - q.fromX) * u;
    h.y = q.fromY + (q.y - q.fromY) * u;
    E.keep(h, h.map);
  }
  if (q.k === "call") pullVortex(E, g, h, q);
  if (q.k === "avatar") surf(E, g, h, q);
  while (q.i < q.hits.length && q.t >= q.hits[q.i].at) {
    const phase = q.hits[q.i], hitList = targets(E, g, h, q, phase);
    if (q.k === "slash" && hitList.length) gain(h, PR.hit);   // 평타 적중 — 한 번 휘두를 때 한 번(역류 중에도)
    for (const o of hitList) {
      q.struck?.add(o);
      strike(E, g, h, q.src, o, phase.mul);
      if (!movable(E, o)) continue;
      slowFoe(E, g, h, o, LV_SLOW[q.k]);
      if (q.k === "chase") {
        const kb = wallCut(E, h, q.ax, q.ay, CH.kb, o.x, o.y);
        E.cc(g, h, o, { kb: [q.ax, q.ay, kb] });
      }
      if (q.k === "tail" && q.i === 0) shift(E, g, o, q.x, q.y, LV_SKILLS.tail.pull);
      if (q.k === "avatar") E.cc(g, h, o, { stun: AV.surf.stun });
      if (q.k === "hunt") fear(E, g, h, o);
    }
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, phase.shake);
    const impact = q.visual ? { kind: "sk_lv_impact", x: q.visual.x, y: q.visual.y, pi: h.pi } : { kind: "sound" };
    E.fx(g, q.src.map, { ...impact, t: 0.16, life: 0.16, snd: "lvCallBurst" });
    q.i++;
  }
  return q.i < q.hits.length;
}

/* ── 3 압사의 소용돌이 — 소용돌이가 도는 동안 원 안의 대상을 가운데로 계속 당긴다. 가운데에 가까울수록 세다(가장자리 pullMin ~ 가운데 pullMax, 초당) ── */
function pullVortex(E, g, h, q) {
  const dt = q.t - (q.pt ?? q.t);
  q.pt = q.t;
  if (dt <= 0 || q.t < CL.pullFrom || q.t > q.hits.at(-1).at) return;
  for (const o of hitCircle(E, g, h, q.x, q.y, q.r, q.src.map)) {
    if (!movable(E, o)) continue;
    const u = Math.min(1, sq(E, q.x, q.y, o) / q.r);
    shift(E, g, o, q.x, q.y, (CL.pullMin + (CL.pullMax - CL.pullMin) * (1 - u)) * dt);
  }
}
/* ── Z 대해일 습격 — 해일 마루가 앞으로 나아가며 그 안의 대상을 마루 속도로 함께 밀어낸다(벽 앞에서 멈춤) ── */
function surf(E, g, h, q) {
  const S = AV.surf, from = q.profile[0].d, speed = (q.len - from) / (S.to - S.from);
  if (q.t < S.from || q.t > S.to) return;
  const front = from + (q.t - S.from) * speed;
  for (const { o, along, side } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, wide(E, h, q.w), q.src.map)) {
    if (!movable(E, o) || along > front + 10 || along < front - S.crest) continue;
    if (side > leviathanWaveWidth(q.profile, Math.max(from, along)) / 2 + (o.rad || 16) * 0.5) continue;
    const d = wallCut(E, h, q.ax, q.ay, speed * E.kbTime, o.x, o.y);
    E.cc(g, h, o, { kb: [q.ax, q.ay, d] });
  }
}
/* ── F 종말의 해일 공포 — 맞은 대상은 HU.fear 초 동안 스킬을 못 쓴다. 머리 위 공포 연출은 대상을 따라간다 ── */
function fear(E, g, h, o) {
  E.cc(g, h, o, { fear: HU.fear });
  E.fx(g, h.map, { kind: "sk_lv_fear", ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), x: o.x, y: o.y, pi: h.pi, t: HU.fear, life: HU.fear });
}

/* ── R 고래의 도약 — 지점 고정. 0.65초 단타 · 일반 몹 띄움. 정점 · 하강은 다시 치지 않는다 ── */
function breachUse(E, g, h) {
  if (blocked(E, g, h, "breach")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, BR.reach);
  start(s, "breach", BR);
  s.acts.push({ k: "breach", t: 0, x, y, src: { ...makeSrc(E, h, "lv", "breach"), pk: pay(E, g, h, "breach") } });
  h.swing = 0.5;
  E.fx(g, h.map, { kind: "sk_lv_pool", x, y, r: wide(E, h, BR.r), deep: 1, pi: h.pi, t: BR.end, life: BR.end });   // 땅에 깔리는 원 안의 수면(사람 · 몹 아래)
  E.fx(g, h.map, { kind: "sk_lv_breach", x, y, r: wide(E, h, BR.r), hit: BR.hit, dir: x < h.x ? -1 : 1, pi: h.pi, t: BR.end, life: BR.end, snd: "lvBreach" });
  call(E, g, h, BR.name, AQUA);
}
function tickBreach(E, g, h, q) {
  if (q.t < BR.hit) return true;
  for (const o of hitCircle(E, g, h, q.x, q.y, BR.r, q.src.map)) {
    strike(E, g, h, q.src, o, BR.mul);
    if (!movable(E, o)) continue;
    slowFoe(E, g, h, o, LV_SLOW.breach);
    const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, d = Math.hypot(dx, dy), ax = d > 1 ? dx / d : (o.x < h.x ? -1 : 1), ay = d > 1 ? dy / d : 0;
    E.cc(g, h, o, { kb: [ax, ay, wallCut(E, h, ax, ay, BR.kb, o.x, o.y)] });   // 넉백 — 원 밖 쪽으로(12월 5일 사용자)
  }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, BR.shake);
  return false;
}

/* ── K 해일의 심판 — 시전 방향 앞에 물기둥 다섯(LV_JUDGE.at). 자리는 시전 때 고정, 물기둥이 솟는 순간 그 원 안의 적이 맞는다(대상마다 한 번) ── */
function judgeUse(E, g, h) {
  if (blocked(E, g, h, "judge")) return;
  const [ax, ay] = aimDir(E, g, h, acFar(h, JG.reach));
  const cut = wallCut(E, h, ax, ay, acFar(h, JG.reach));
  const cols = [];
  for (let i = 0; i < JG.n; i++) {
    const [d, side] = JG.at[i];
    if (d > cut + 1) break;                          // 벽 너머 물기둥은 솟지 않는다
    const c = { x: Math.round(h.x + ax * d - ay * side), y: Math.round(h.y + (ay * d + ax * side) * E.squash) };
    E.keep(c, h.map); cols.push(c);
  }
  if (!cols.length) return;
  const s = st(h);
  start(s, "judge", JG);
  s.acts.push({ k: "judge", t: 0, i: 0, cols, struck: new Set(), src: { ...makeSrc(E, h, "lv", "judge"), pk: pay(E, g, h, "judge") } });
  h.swing = JG.rise;
  E.fx(g, h.map, { kind: "sk_lv_judge", x: h.x, y: h.y, ax, ay, cols, r: wide(E, h, JG.r), rise: JG.rise, gap: JG.gap, pi: h.pi, life: JG.end + JG.tail, t: JG.end + JG.tail, snd: "lvCall" });
  call(E, g, h, JG.name, AQUA);
}
function tickJudge(E, g, h, q) {
  while (q.i < q.cols.length && q.t >= JG.rise + q.i * JG.gap) {
    const c = q.cols[q.i];
    for (const o of hitCircle(E, g, h, c.x, c.y, JG.r, q.src.map)) {
      if (q.struck.has(o)) continue;
      q.struck.add(o);
      strike(E, g, h, q.src, o, JG.mul);
      slowFoe(E, g, h, o, LV_SLOW.judge);
      if (movable(E, o)) E.cc(g, h, o, { air: JG.air });
    }
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, JG.shake);
    E.fx(g, q.src.map, { kind: "sound", t: 0.16, life: 0.16, snd: "lvCallBurst" });
    q.i++;
  }
  return q.i < q.cols.length;
}

/* ── Y 심해룡의 강림 — 포인터 지점을 고정. 2.10초에 착지 원(반경 350) 안의 적이 한 번 맞고, 일반 몹은 띄워지며 바깥으로 밀린다 ── */
function drakeUse(E, g, h) {
  if (blocked(E, g, h, "drake")) return;
  // 스킬이 마우스를 따라가기 켬(포인터 자리가 왔다) → 포인터 자리, 끔 → 캐릭터가 서 있는 자리(12월 5일 사용자)
  const s = st(h), [x, y] = h.inputPt ? pointAt(E, g, h, DR.reach) : [Math.round(h.x), Math.round(h.y)];
  start(s, "drake", DR);
  s.acts.push({ k: "drake", t: 0, x, y, src: { ...makeSrc(E, h, "ult", "drake"), pk: pay(E, g, h, "drake") } });
  h.swing = 0.4;
  const life = DR.end;
  E.fx(g, h.map, { kind: "sk_lv_drake_back", x: h.x, y: h.y, tx: x, ty: y, r: wide(E, h, DR.r), hit: DR.hit, pi: h.pi, life, t: life });   // 땅 층 — 발밑 수면 · 그림자 · 캐릭터 뒤로 감기는 몸
  E.fx(g, h.map, { kind: "sk_lv_drake", x: h.x, y: h.y, tx: x, ty: y, r: wide(E, h, DR.r), hit: DR.hit, pi: h.pi, life, t: life, snd: "lvDrake" });
  call(E, g, h, DR.name, AQUA);
}
function tickDrake(E, g, h, q) {
  if (q.t < DR.hit) return true;
  for (const o of hitCircle(E, g, h, q.x, q.y, DR.r, q.src.map)) {
    strike(E, g, h, q.src, o, DR.mul);
    if (!movable(E, o)) continue;
    slowFoe(E, g, h, o, sq(E, q.x, q.y, o) <= DR.core ? LV_SLOW.drakeCore : LV_SLOW.drake);   // 충돌 가운데는 60%
    const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, d = Math.hypot(dx, dy) || 1, ax = d > 1 ? dx / d : 1, ay = d > 1 ? dy / d : 0;
    E.cc(g, h, o, { air: DR.air, kb: [ax, ay, wallCut(E, h, ax, ay, DR.shove, o.x, o.y)] });   // 충격파 — 원 밖으로
  }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, DR.shake);
  E.fx(g, q.src.map, { kind: "sound", t: 0.16, life: 0.16, snd: "lvSlam" });
  return false;
}

// 처치 — 친 사람 가운데 레비아탄에게 직업 경험치(일반 몹 · 보스 · 토벌), 일반 몬스터면 수압도(보스 · 허수아비 제외)
export function leviathanKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) if (leviathanOn(h)) { jobXp(E, g, h, n); if (!E.boss(m)) gain(h, PR.kill); }
}
export const leviathanRaidKill = (E, g, h) => { if (leviathanOn(h)) jobXp(E, g, h, JB.xp.raid); };
// 훈련장 「스택 가득」 — 수압 가득 · 역류 풀림
export function leviathanFill(h) { if (!leviathanOn(h)) return; const s = st(h); s.p = pMax(h); s.fl = 0; s.log = []; }
// 심해 역류 중 이동 속도 −20%
export const leviathanSpd = (h) => (h && h.lev && h.lev.fl > 0 && leviathanOn(h) ? 1 - PR.flood.slow : 1);

// 잠수 중 피해 회피 여부를 게임 엔진과 그리기가 함께 읽는다.
export const leviathanDodge = (h) => !!(h?.lev ? h.lev.dodge : h?.levv?.dodge);   // 손님 화면은 스냅샷 값
// 피해를 받지 않는가 — 심연 잠수를 누른 때부터 몸이 다시 보일 때까지(12월 5일 사용자)
export const leviathanGuard = (h) => !!(h?.lev?.inv || h?.lev?.dodge);

export function leviathanInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !leviathanOn(h)) return false;
  if (req.op !== "use" || !Object.hasOwn(LV_SKILLS, req.s)) return false;
  if (req.s === "breach") breachUse(E, g, h);
  else if (req.s === "judge") judgeUse(E, g, h);
  else if (req.s === "drake") drakeUse(E, g, h);
  else castAttack(E, g, h, req.s);
  return false;
}

/* ── 시간 ─────────────────────────────────────────── */
export function tickLeviathan(E, g, h, dt) {
  if (!leviathanOn(h)) { if (h.lev) h.lev = null; return; }
  const s = st(h);
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) for (const k in s.cd) s.cd[k] = 0;
  s.calm += dt;
  s.clk += dt;
  if (s.fl > 0) s.fl = Math.max(0, s.fl - dt);
  else gain(h, PR.regen * dt);                    // 자연 회복 — 심해 역류 동안 멈춘다
  if (s.p > pMax(h)) s.p = pMax(h);
  s.acts = s.acts.filter((q) => { if (q.src && q.src.map !== h.map) return false; q.t += dt; return q.k === "breach" ? tickBreach(E, g, h, q) : q.k === "judge" ? tickJudge(E, g, h, q) : q.k === "drake" ? tickDrake(E, g, h, q) : tickAttack(E, g, h, q); });
  if (!s.acts.some((q) => q.k === "dive")) s.dodge = s.inv = 0;
}
// 쓰러졌다 — 진행 중인 스킬을 걷는다
export function leviathanDown(E, g, h) {
  if (!h.lev) return;
  h.lev.acts = []; h.lev.combo = 0; h.lev.dodge = 0; h.lev.inv = 0;
}

/* ── 화면 값 ── */
export function leviathanView(h) {
  if (h && !h.lev && h.levv) {                       // 전용 서버 · 손님 화면 — 스냅샷 값(영웅 줄 69). 내 가방이 있으면 직업 레벨 · 연마를 붙인다
    const J = leviathanOn(h) ? cleanLvJob(jobOf(h)) : null;
    return { ...h.levv, lv: J ? J.lv : 1, xp: J ? J.xp : 0, tr: J ? J.tr : [[0, 0], [0, 0], [0, 0]], mine: !!J };
  }
  if (!h || !leviathanOn(h)) return null;
  const s = h.lev, J = cleanLvJob(jobOf(h));
  const max = pMax(h), p = s ? s.p : max, tier = lvPressureTier(p, max);
  return { lv: J.lv, xp: J.xp, tr: J.tr, mine: true, cd: s ? { ...s.cd } : { ...NO_CD }, combo: s && s.calm < SL.reset ? s.combo : 0, dodge: !!(s && s.dodge),
    p, max, tier: tier ? tier.name : PR.empty, pk: tier ? tier.mul : 0, fl: s ? s.fl : 0, cost: PR.cost,
    cdMax: Object.fromEntries(Object.keys(NO_CD).map((k) => [k, LV_SKILLS[k].cd])) };
}

/* ── 스냅샷 — 영웅 줄 69(12월 6일 실제 게임). 칸은 뒤에만 더한다: [수압, 최대, 대기(LV_SKILLS 차례), 연계, 회피, 역류] ── */
const CD_KEYS = Object.keys(LV_SKILLS);
const r1 = (v) => Math.round(v * 10) / 10;
export function packLeviathan(h) {
  if (!leviathanOn(h)) return 0;
  const v = leviathanView(h);
  return [Math.floor(v.p), v.max, CD_KEYS.map((k) => r1(v.cd[k] || 0)), v.combo, v.dodge ? 1 : 0, r1(v.fl)];
}
export function applyLeviathan(h, a) {
  if (!Array.isArray(a)) { h.levv = null; return; }
  const cd = Array.isArray(a[2]) ? a[2] : [], max = +a[1] || lvPressureMax(1), p = +a[0] || 0, tier = lvPressureTier(p, max);
  h.levv = { p, max, cd: Object.fromEntries(CD_KEYS.map((k, i) => [k, +cd[i] || 0])), combo: +a[3] || 0, dodge: !!a[4], fl: +a[5] || 0,
    tier: tier ? tier.name : PR.empty, pk: tier ? tier.mul : 0, cost: PR.cost, cdMax: Object.fromEntries(CD_KEYS.map((k) => [k, LV_SKILLS[k].cd])) };
}
