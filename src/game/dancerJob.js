/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 판정(12월 18일 기획서 2.0 — 격자 연습장에만) ─────────────
   수치는 dancerData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx) · dancerView(꽃 · 나비 · 거울 · 체온)만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다(한 시전 = 한 시전 객체).
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "flameDancer" | "frostDancer", jobs: { [id]: { lv, xp, tr } }, version: 1 }.
   싸우는 동안의 상태 h.dc — 저장하지 않는다. 죽으면 꽃 · 진행 중인 기술 · 변신 · 예약을 지우고 대기 시간은 남긴다.
   E(엔진, rpg.js dancerEngine) — 키츠네 엔진(leviathanEngine)에 drain(체온 소모 피해) · safe(마을 · 광장인가)를 더했다 */
import { faceAim } from './faceDir.js';
import { DANCER, FLAME_ID, FROST_ID, FLAME_NAME, FROST_NAME, FL_FLOWER as FF, FL_BASIC as FB, FL_EMP, FL_SKILLS as FS,
  FR_TIERS as TI, FR_SWITCH, FR_REGEN, FR_AT as AT, FR_BASIC as RB, FR_SKILLS as RS, DC_FREEZE, DC_JOB } from "./dancerData.js";

const FLC = "#ffd2a8", FRC = "#d8f2ff", DIM = "#c9d6d0", WARN = "#f0dcb4";
const isDancerId = (id) => id === FLAME_ID || id === FROST_ID;

// 이 직업인가 — 가방 값으로만 본다. DANCER.live 가 false 면 격자 연습장 맵에서만 켜진다
// 12월 19일 — 획득 루트 전용 맵에서 빌린 기술(bag.hj.trial) · 테스트 서버(h.dqt, 루트가 g.test 로 세운다)에서도 켜진다
export const dancerJob = (h) => (h && h.bag && h.bag.hj && isDancerId(h.bag.hj.active) && h.bag.hj.jobs && h.bag.hj.jobs[h.bag.hj.active] && (DANCER.live || h.map === "sandbox" || h.bag.hj.trial || h.dqt) ? h.bag.hj.active : "");
export const dancerOn = (h) => !!dancerJob(h);
export const flameOn = (h) => dancerJob(h) === FLAME_ID;
export const frostOn = (h) => dancerJob(h) === FROST_ID;
// 그림 — 손님 화면은 스냅샷 값(h.dcv, 영웅 줄 76)
export const dancerLookId = (h) => (h ? (h.dcv ? h.dcv.job : dancerJob(h)) : "");
export const dancerLook = (h) => !!dancerLookId(h);

const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
export function cleanDcJob(d) {
  d = d && typeof d === "object" ? d : {};
  return { lv: clampN(d.lv, 1, DC_JOB.maxLv) || 1, xp: 0, tr: [[0, 0], [0, 0], [0, 0]] };
}

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다(키츠네 unlockKitsune 과 같은 정리) */
export function unlockDancer(h, id, opt = {}) {
  if (!isDancerId(id)) return;
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  const J = cleanDcJob({ ...cleanDcJob(old[id]), ...(opt.lv ? { lv: opt.lv } : {}) });
  h.bag.hj = { active: id, jobs: { ...old, [id]: J }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null; h.ks = null; h.ksv = null;
  if (h.bag.bd && h.bag.bd.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null; h.bag.e = 0; h.dc = null; h.dcv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export function dropDancer(h) {
  if (!h.bag || !h.bag.hj || !isDancerId(h.bag.hj.active)) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  h.dc = null; h.dcv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 싸우는 동안의 상태 h.dc ── */
const SK = (job) => (job === FLAME_ID ? FS : RS);
function st(h) {
  const job = dancerJob(h);
  if (h.dc && h.dc.job === job) return h.dc;
  const cd = Object.fromEntries(Object.keys(SK(job)).map((k) => [k, 0]));
  return (h.dc = { job, cd, combo: 0, calm: 9, lock: 0, lockK: "", still: 0, acts: [], seq: 0, ult: 0, ultCast: 0, clk: 0, idle: 0,
    fl: [], flId: 1, walk: 0, walkT: 0, seedT: 9, bfT: 0, last: null, bfs: [],
    tier: 0, pend: null, sw: 0, carry: 0, mirror: null, hpPrev: null, swing: null });
}

/* ── 도움 함수(키츠네와 같은 꼴) ── */
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const isHero = (o) => !o.type;
const movable = (E, o) => !isHero(o) && !E.boss(o) && o.type !== "dummy";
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
const byDist = (E, x, y) => (a, b) => sq(E, x, y, a) - sq(E, x, y, b) || (a.id || 0) - (b.id || 0);
const nearest = (E, g, h, x, y, R, map) => foes(E, g, h, x, y, R, map).sort(byDist(E, x, y))[0] || null;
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
// 지점 — 포인터 자리(reach 안 · 벽 앞까지) · 없으면 가까운 적 · 없으면 발밑(기획서 6.3)
function pointAt(E, g, h, reach) {
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else { const o = nearest(E, g, h, h.x, h.y, reach, h.map); if (!o) return [Math.round(h.x), Math.round(h.y)]; dx = o.x - h.x; dy = (o.y - h.y) / E.squash; }
  let d = Math.hypot(dx, dy);
  if (d < 1) return [Math.round(h.x), Math.round(h.y)];
  const ux = dx / d, uy = dy / d;
  d = Math.min(d, reach, wallCut(E, h, ux, uy, Math.min(d, reach)));
  faceAim(h, ux, uy);
  return [Math.round(h.x + ux * d), Math.round(h.y + uy * d * E.squash)];
}
// 벽 안이면 가까운 열린 땅으로(기획서 피안화 「가장 가까운 유효 지면」) — 못 찾으면 null
function ground(E, map, x, y) {
  for (let r = 0; r <= 90; r += 15) {
    for (let k = 0; k < (r ? 8 : 1); k++) {
      const a = (k / 8) * Math.PI * 2, p = { x: Math.round(x + Math.cos(a) * r), y: Math.round(y + Math.sin(a) * r * E.squash) };
      E.keep(p, map);
      if (E.open(p.x, p.y, map)) return p;
    }
  }
  return null;
}
function inArc(E, x, y, ax, ay, o, r, arc) {
  const [vx, vy, d] = unit(E, x, y, o.x, o.y);
  if (d - (o.rad || 16) * 0.5 > r) return false;
  return arc >= 360 || d < 20 || vx * ax + vy * ay >= Math.cos((arc / 2) * Math.PI / 180);
}
// 선분(빠른 투사체 · 돌진) — 앞머리 d0 → d1 사이를 지난 대상
function onSeg(E, x, y, ax, ay, d0, d1, w, o) {
  const dx = o.x - x, dy = (o.y - y) / E.squash, along = dx * ax + dy * ay, side = Math.abs(dx * ay - dy * ax), rr = (o.rad || 16) * 0.5;
  return along >= d0 - rr && along <= d1 + rr && side <= w / 2 + rr;
}

/* 한 대 — src = { cast, base, basic, map, k, tm(시전 때 체온 배율), emp(변신 중 시전), extra(변신 추가 나비) }.
   part — 같은 기술 안의 갈래(만화소각 ripe · unripe · pillar, 동결장송 shatter). h.dcTag 로 남겨 획득 루트 과녁(dancerQuest.js dqMobHit)이 읽는다 */
function strike(E, g, h, src, o, mul, part) {
  const prev = h.cast; h.cast = src.cast; h.dcTag = part ? { ...src, part } : src;
  try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * mul * (src.tm || 1)); } finally { h.cast = prev; h.dcTag = null; }
  const s = st(h);
  s.idle = 0;
  // 화신강림 — 적중하면 0.5초마다 나비 두 마리(나비가 다시 나비를 부르지 않는다)
  if (s.job === FLAME_ID && s.ult > 0 && !src.extra && s.bfT <= 0 && E.alive(g, h, o, src.map)) {
    s.bfT = FS.flAvatar.bfGap;
    const xs = { ...makeSrc(E, h, "flButterfly"), extra: 1 };
    for (let i = 0; i < FS.flAvatar.bfN; i++) s.bfs.push(butterfly(h, xs, o, 0, i ? 1 : -1));
  }
}
const makeSrc = (E, h, k, sid) => {
  const s = st(h);
  return { cast: E.cast(h, sid || "dc"), base: E.base(h), map: h.map, k, emp: s.ult > 0, tm: s.job === FROST_ID ? TI[s.tier].mul : 1, tier: s.tier, sq: E.squash };
};
const em = (src, v) => (src.emp ? v * FL_EMP : v);   // 화신강림 — 원 반경 · 직선 폭 · 부채꼴 반경 ×1.2

/* 빙결 — 일반 적만, 최대 0.5초, 풀린 뒤 3초 면역(기획서 5장). 보스 · 사람은 받지 않는다 */
function freeze(E, g, h, o, t) {
  if (!movable(E, o) || (o.dcImm || 0) > (g.t || 0)) return;
  t = Math.min(t, DC_FREEZE.max);
  E.cc(g, h, o, { stun: t });
  o.dcIce = (g.t || 0) + t; o.dcImm = (g.t || 0) + t + DC_FREEZE.immune;
}

/* ── 시전 막기 · 확정 ── */
function blocked(E, g, h, sk) {
  const s = st(h), D = SK(s.job)[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  if (s.ultCast > 0) return true;
  if (s.lock > 0 && !(sk === "flStep" && s.lockK === "flWhirl")) { no(E, g, h, "시전 중입니다"); return true; }   // 화류연무는 낙화유수로만 끊는다
  if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  return false;
}
function commit(E, g, h, sk, lock = SK(st(h).job)[sk].lock, still = lock) {
  const s = st(h), D = SK(s.job)[sk];
  s.cd[sk] = D.cd; s.seq += 1;
  s.lock = lock || 0; s.lockK = sk; s.still = still || 0; s.idle = 0;
  s.swing = { k: sk, t: 0, dur: Math.max(0.3, lock || 0.3) };
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text: D.name, color: s.job === FLAME_ID ? FLC : FRC, who: h.pi, t: 0.7, life: 0.7 });
}

/* ══════════ 010 화염의 무희 ══════════ */

/* 꽃 — { id, x, y, map, age, bloomed }. 13번째를 심으면 가장 오래된 꽃이 조용히 사라진다 */
function plant(E, g, h, x, y, full) {
  const s = st(h), p = ground(E, h.map, x, y);
  if (!p) return null;
  const f = { id: s.flId++, x: p.x, y: p.y, map: h.map, age: full ? FF.mature : 0, bloomed: 0 };
  s.fl.push(f);
  while (s.fl.length > FF.max) s.fl.shift();
  if (full) bloom(E, g, h, f, makeSrc(E, h, "flSeed"));   // 화신강림 피안화 — 즉시 만개
  return f;
}
function bloom(E, g, h, f, src) {
  f.bloomed = 1;
  for (const o of foes(E, g, h, f.x, f.y, em(src, FF.bloomR), f.map)) strike(E, g, h, src, o, FF.bloomMul);
  E.fx(g, f.map, { kind: "sk_dc_boom", x: f.x, y: f.y, r: em(src, FF.bloomR), tone: "bloom", pi: h.pi, t: 0.5, life: 0.5, snd: "lvCall" });
}
const ripe = (f) => f.age >= FF.mature;

// 평타 — 불씨 둘(가까운 한 적) · 부채꼴(80°)
function flameBasic(E, g, h, force) {
  const s = st(h);
  const R = em({ emp: s.ult > 0 }, FB.range);
  if (!force && !foes(E, g, h, h.x, h.y, R, h.map).length) return 0;
  const [ax, ay] = aimDir(E, g, h, R);
  const i = s.calm >= FB.reset ? 0 : s.combo % 3, C = FB.hits[i];
  s.combo = (i + 1) % 3; s.calm = 0; s.idle = 0;
  const src = { ...makeSrc(E, h, "basic", "basic"), basic: true };
  const tg = i < 2 ? nearest(E, g, h, h.x, h.y, R, h.map) : null;
  s.acts.push({ k: "flBasic", t: 0, i, C, x: h.x, y: h.y, ax, ay, R, tg, src });
  s.swing = { k: "basic", i, t: 0, dur: C.gap };
  if (i < 2) E.fx(g, h.map, { kind: "sk_dc_ember", x: h.x + ax * 20, y: h.y - 30, tx: tg ? tg.x : h.x + ax * R, ty: tg ? tg.y - 20 : h.y + ay * R * E.squash - 20, at: C.at, side: i, pi: h.pi, t: C.at + 0.25, life: C.at + 0.25, snd: "slash" });
  else E.fx(g, h.map, { kind: "sk_dc_fan", x: h.x, y: h.y, ax, ay, r: R, arc: C.arc, at: C.at, pi: h.pi, t: C.at + 0.3, life: C.at + 0.3, snd: "slash" });
  return C.gap;
}
function tickFlBasic(E, g, h, q) {
  if (q.t < q.C.at) return true;
  if (q.i < 2) { if (q.tg && E.alive(g, h, q.tg, q.src.map)) strike(E, g, h, q.src, q.tg, q.C.mul); return false; }
  const list = E.near(g, h, q.x, q.y, q.R + 60).filter((o) => E.alive(g, h, o, q.src.map) && inArc(E, q.x, q.y, q.ax, q.ay, o, q.R, q.C.arc)).sort(byDist(E, q.x, q.y));
  for (const o of list) strike(E, g, h, q.src, o, q.C.mul);
  const s = st(h);
  if (list.length && s.seedT >= FB.seedGap) { s.seedT = 0; plant(E, g, h, list[0].x, list[0].y); }   // 여러 적을 맞혀도 한 송이
  return false;
}

/* 1 화접란무 — 나비 12마리가 몸을 한 바퀴 돈 뒤 0.06초 간격으로 날아간다(조준한 적 먼저, 사라지면 한 번 다시 찾는다) */
function butterfly(h, src, tg, delay, side) {
  return { x: h.x, y: h.y - 30, tg, t: -delay, side, src, re: 0, fly: 0, ang: Math.random() * Math.PI * 2 };
}
function flButterfly(E, g, h) {
  const D = FS.flButterfly;
  if (blocked(E, g, h, "flButterfly")) return;
  const s = st(h), first = h.inputPt ? nearest(E, g, h, h.inputPt[0], h.inputPt[1], 140, h.map) : null;
  const tg = first && sq(E, h.x, h.y, first) <= D.seek ? first : nearest(E, g, h, h.x, h.y, D.seek, h.map);
  if (!tg) return no(E, g, h, "대상이 없습니다");
  commit(E, g, h, "flButterfly");
  const src = makeSrc(E, h, "flButterfly");
  for (let i = 0; i < D.n; i++) s.bfs.push(butterfly(h, src, tg, D.start + D.gap * i, i % 2 ? 1 : -1));
  E.fx(g, h.map, { kind: "sk_dc_cross", x: h.x, y: h.y, emp: +src.emp, pi: h.pi, t: 0.5, life: 0.5, snd: "lvCall" });
}
function tickButterflies(E, g, h, dt) {
  const s = st(h), D = FS.flButterfly;
  s.bfs = s.bfs.filter((b) => {
    if (b.src.map !== h.map) return false;
    b.t += dt;
    if (b.t < 0) { b.ang += dt * (Math.PI * 2 / 0.35); b.x = h.x + Math.cos(b.ang) * 38 * b.side; b.y = h.y - 34 + Math.sin(b.ang) * 16; return true; }   // 몸을 한 바퀴
    b.fly += dt;
    if (b.fly > D.chase) return false;
    if (!b.tg || !E.alive(g, h, b.tg, b.src.map)) {
      if (b.re) return false;
      b.re = 1; b.tg = nearest(E, g, h, b.x, b.y, D.seek, b.src.map);
      if (!b.tg) return false;
    }
    const [ux, uy, d] = unit(E, b.x, b.y, b.tg.x, b.tg.y - 20), step = D.speed * dt;
    if (d <= step + (b.tg.rad || 16) * 0.5) { strike(E, g, h, b.src, b.tg, D.mul); E.fx(g, b.src.map, { kind: "sk_dc_boom", x: b.tg.x, y: b.tg.y, r: 26, tone: "spark", t: 0.3, life: 0.3 }); return false; }
    b.x += ux * step; b.y += uy * step * E.squash;
    return true;
  });
}

/* 2 홍련선 — 0 · 0.22 · 0.55초 세 파동(관통 · 파동마다 같은 적 한 번) */
function flCrescent(E, g, h) {
  const D = FS.flCrescent;
  if (blocked(E, g, h, "flCrescent")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, D.len);
  commit(E, g, h, "flCrescent");
  const src = makeSrc(E, h, "flCrescent"), len = wallCut(E, h, ax, ay, D.len);
  D.waves.forEach((W, i) => {
    const w = src.emp && i === 2 ? D.empLastW * FL_EMP : em(src, W.w);
    s.acts.push({ k: "wave", t: -W.at, x: h.x, y: h.y, ax, ay, len, w, speed: D.speed, mul: W.mul, d: 0, hit: new Set(), src });
    E.fx(g, h.map, { kind: "sk_dc_wave", tone: "fire", x: h.x, y: h.y, ax, ay, len, w, speed: D.speed, delay: W.at, side: i, pi: h.pi, t: W.at + len / D.speed + 0.2, life: W.at + len / D.speed + 0.2, snd: "slash" });
  });
}
// 투사체 앞머리 — 공용(홍련선 · 설화참)
function tickWave(E, g, h, q) {
  if (q.t < 0) return true;
  const d0 = q.d, d1 = Math.min(q.len, q.t * q.speed);
  q.d = d1;
  for (const o of E.near(g, h, q.x + q.ax * d1, q.y + q.ay * d1 * E.squash, q.w + 140)) {
    if (q.hit.has(o) || !E.alive(g, h, o, q.src.map) || !onSeg(E, q.x, q.y, q.ax, q.ay, d0, d1, q.w, o)) continue;
    q.hit.add(o);
    strike(E, g, h, q.src, o, q.mul);
  }
  if (q.crys) for (let c = Math.floor(d0 / 40) + 1; c * 40 <= d1; c++) q.crys.push({ x: q.x + q.ax * c * 40, y: q.y + q.ay * c * 40 * E.squash, at: q.t + RS.frWave.crystalAt });
  return d1 < q.len;
}

/* 3 피안화 — 지정점 중심 + 십자 넷(65). 벽 안이면 가까운 땅으로 */
function flSeed(E, g, h) {
  const D = FS.flSeed;
  if (blocked(E, g, h, "flSeed")) return;
  const [x, y] = pointAt(E, g, h, D.reach);
  const pts = [[0, 0], [D.cross, 0], [-D.cross, 0], [0, D.cross], [0, -D.cross]].map(([dx, dy]) => ground(E, h.map, x + dx, y + dy * E.squash)).filter(Boolean);
  if (!pts.length) return no(E, g, h, "이동할 수 없습니다");
  commit(E, g, h, "flSeed");
  const s = st(h);
  s.acts.push({ k: "seed", t: 0, pts, emp: s.ult > 0 });
  E.fx(g, h.map, { kind: "sk_dc_stem", x, y, r: D.cross + 20, pi: h.pi, t: 0.45, life: 0.45, snd: "lvCall" });
}
function tickSeed(E, g, h, q) {
  if (q.t < FS.flSeed.at) return true;
  for (const p of q.pts) plant(E, g, h, p.x, p.y, q.emp);
  return false;
}

/* 4 화류연무 — 2초 돌며 0.25초마다 당기고 벤다(이동 70%, 변신은 제한 없음). 보스는 끌리지 않는다 */
function flWhirl(E, g, h) {
  const D = FS.flWhirl;
  if (blocked(E, g, h, "flWhirl")) return;
  const s = st(h);
  commit(E, g, h, "flWhirl", D.lock, 0);
  const src = makeSrc(E, h, "flWhirl");
  s.acts.push({ k: "whirl", t: 0, i: 0, src });
  E.fx(g, h.map, { kind: "sk_dc_whirl", x: h.x, y: h.y, r: em(src, D.r), pi: h.pi, t: D.lock, life: D.lock, snd: "slash" });
}
function tickWhirl(E, g, h, q) {
  const D = FS.flWhirl;
  while (q.i < D.n && q.t >= D.first + q.i * D.gap) {
    for (const o of foes(E, g, h, h.x, h.y, em(q.src, D.r), q.src.map)) {
      if (movable(E, o)) { const [vx, vy] = unit(E, o.x, o.y, h.x, h.y); E.cc(g, h, o, { kb: [vx, vy, Math.min(D.pull, Math.max(0, sq(E, h.x, h.y, o) - 20))] }); }
      strike(E, g, h, q.src, o, D.mul);
    }
    q.i += 1;
  }
  return q.i < D.n;
}

/* R 만화소각 — 부채를 닫는 순간 같은 맵의 내 꽃 목록을 고정하고 가까운 순으로 0.09초마다 점화(변신은 절반 간격).
   한 적에게 본체 피해는 꽃 4송이까지. 마지막 꽃에서 불기둥 한 번(미성숙이면 절반). 꽃이 없으면 대기 시간을 쓰지 않는다 */
function burnNow(E, g, h, auto) {
  const s = st(h);
  const list = s.fl.filter((f) => f.map === h.map).sort((a, b) => sq(E, h.x, h.y, a) - sq(E, h.x, h.y, b) || a.id - b.id);
  if (!list.length) return false;
  s.fl = s.fl.filter((f) => !list.includes(f));                    // 활성 목록에서 바로 뺀다(점화 중 새로 심은 꽃은 다음 소각에)
  const src = makeSrc(E, h, "flBurn", auto ? "dcAuto" : "dc");
  s.acts.push({ k: "burn", t: 0, i: 0, list: list.map((f) => ({ ...f, ripe: ripe(f) })), gap: src.emp ? FS.flBurn.empGap : FS.flBurn.gap, cnt: new Map(), src });
  return true;
}
function flBurn(E, g, h) {
  if (blocked(E, g, h, "flBurn")) return;
  if (!st(h).fl.some((f) => f.map === h.map)) return no(E, g, h, "피안화가 없습니다");
  commit(E, g, h, "flBurn");
  burnNow(E, g, h, false);
  E.fx(g, h.map, { kind: "sk_dc_close", x: h.x, y: h.y, pi: h.pi, t: 0.35, life: 0.35, snd: "slash" });
}
function tickBurn(E, g, h, q) {
  while (q.i < q.list.length && q.t >= q.i * q.gap) {
    const f = q.list[q.i], k = f.ripe ? 1 : FF.unripe, r = em(q.src, FF.burnR);
    for (const o of foes(E, g, h, f.x, f.y, r, q.src.map)) {
      const n = q.cnt.get(o) || 0;
      if (n >= FF.perFoe) continue;                                 // 같은 적에게 가까운 꽃 넷까지
      q.cnt.set(o, n + 1);
      strike(E, g, h, q.src, o, FF.burnMul * k, f.ripe ? 'ripe' : 'unripe');
    }
    E.fx(g, q.src.map, { kind: "sk_dc_boom", x: f.x, y: f.y, r, tone: f.ripe ? "burn" : "burnLow", pi: h.pi, t: 0.55, life: 0.55, snd: q.i % 3 ? "" : "lvCallBurst" });
    if (q.i === q.list.length - 1) {                                // 마지막 꽃 — 불기둥(별도 한 번)
      for (const o of foes(E, g, h, f.x, f.y, em(q.src, FF.pillarR), q.src.map)) strike(E, g, h, q.src, o, FF.pillarMul * k, 'pillar');
      E.fx(g, q.src.map, { kind: "sk_dc_pillar", x: f.x, y: f.y, r: em(q.src, FF.pillarR), pi: h.pi, t: 0.9, life: 0.9, snd: "lvCallBurst" });
      if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.2);
    }
    q.i += 1;
  }
  return q.i < q.list.length;
}

/* Z 염화봉황 — 0.65초에 발사(관통 350%) · 끝에서 폭발 450%. 지나간 길 25 · 50 · 75%에 꽃(변신은 1/6 간격 다섯) */
function flPhoenix(E, g, h) {
  const D = FS.flPhoenix;
  if (blocked(E, g, h, "flPhoenix")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, D.len);
  commit(E, g, h, "flPhoenix");
  const src = makeSrc(E, h, "flPhoenix"), len = wallCut(E, h, ax, ay, D.len), n = src.emp ? D.empSeeds : D.seeds;
  const seeds = Array.from({ length: n }, (_, i) => (len * (i + 1)) / (n + 1));
  s.acts.push({ k: "phoenix", t: -D.at, x: h.x, y: h.y, ax, ay, len, w: em(src, D.w), d: 0, hit: new Set(), seeds, src });
  E.fx(g, h.map, { kind: "sk_dc_phoenix", x: h.x, y: h.y, ax, ay, len, w: em(src, D.w), speed: D.speed, delay: D.at, pi: h.pi, t: D.at + len / D.speed + 0.6, life: D.at + len / D.speed + 0.6, snd: "lvDepth" });
}
function tickPhoenix(E, g, h, q) {
  const D = FS.flPhoenix;
  if (q.t < 0) return true;
  const d0 = q.d, d1 = Math.min(q.len, q.t * D.speed);
  q.d = d1;
  for (const o of foes(E, g, h, q.x + q.ax * d1, q.y + q.ay * d1 * E.squash, q.w + 120, q.src.map)) {
    if (q.hit.has(o) || !onSeg(E, q.x, q.y, q.ax, q.ay, d0, d1, q.w, o)) continue;
    q.hit.add(o); strike(E, g, h, q.src, o, D.mul);
  }
  while (q.seeds.length && q.seeds[0] <= d1) { const d = q.seeds.shift(); plant(E, g, h, q.x + q.ax * d, q.y + q.ay * d * E.squash); }
  if (d1 < q.len) return true;
  const ex = q.x + q.ax * q.len, ey = q.y + q.ay * q.len * E.squash, r = em(q.src, D.boomR);
  for (const o of foes(E, g, h, ex, ey, r, q.src.map)) strike(E, g, h, q.src, o, D.boomMul);
  E.fx(g, q.src.map, { kind: "sk_dc_boom", x: ex, y: ey, r, tone: "burn", pi: h.pi, t: 0.7, life: 0.7, snd: "lvCallBurst" });
  return false;
}

/* F 낙화유수 — 0.25초 꽃잎으로 흩어져 190 이동(피격 무시 · 벽 앞에서 멈춤). 0.55초에 출발점 잔상이 터진다(변신은 도착점도) */
function moveDir(E, g, h) {
  if (h.inputPt) return aimDir(E, g, h, 300);
  const m = h.dest ? [h.dest.x - h.x, (h.dest.y - h.y) / E.squash] : null;
  if (m && Math.hypot(m[0], m[1]) > 4) { const d = Math.hypot(m[0], m[1]); return [m[0] / d, m[1] / d]; }
  return E.face(h);
}
function flStep(E, g, h) {
  const D = FS.flStep;
  if (blocked(E, g, h, "flStep")) return;
  const [ax, ay] = moveDir(E, g, h), len = wallCut(E, h, ax, ay, D.len);
  const p = { x: Math.round(h.x + ax * len), y: Math.round(h.y + ay * len * E.squash) };
  E.keep(p, h.map);
  if (len < 8 || !E.open(p.x, p.y, h.map)) return no(E, g, h, "이동할 수 없습니다");   // 실패 — 화류연무는 그대로
  const s = st(h);
  s.acts = s.acts.filter((q) => q.k !== "whirl");                   // 화류연무 남은 타격은 사라진다
  commit(E, g, h, "flStep");
  E.stop(h);
  h.inv = Math.max(h.inv || 0, D.move);
  const src = makeSrc(E, h, "flStep");
  s.acts.push({ k: "dash", t: 0, from: [h.x, h.y], p, move: D.move, src });
  s.acts.push({ k: "after", t: 0, x: h.x, y: h.y, src, at: D.boomAt });
  if (src.emp) s.acts.push({ k: "after", t: 0, x: p.x, y: p.y, src, at: D.boomAt });
  E.fx(g, h.map, { kind: "sk_dc_petals", x: h.x, y: h.y, x1: p.x, y1: p.y, move: D.move, boom: D.boomAt, r: em(src, D.r), emp: +src.emp, pi: h.pi, t: D.boomAt + 0.4, life: D.boomAt + 0.4, snd: "dash" });
}
function tickDash(E, g, h, q) {
  const u = Math.min(1, q.t / q.move);
  h.x = Math.round(q.from[0] + (q.p.x - q.from[0]) * u); h.y = Math.round(q.from[1] + (q.p.y - q.from[1]) * u);
  return u < 1;
}
function tickAfter(E, g, h, q) {
  if (q.t < q.at) return true;
  const r = em(q.src, FS.flStep.r);
  for (const o of foes(E, g, h, q.x, q.y, r, q.src.map)) strike(E, g, h, q.src, o, FS.flStep.mul);
  E.fx(g, q.src.map, { kind: "sk_dc_boom", x: q.x, y: q.y, r, tone: "burn", pi: h.pi, t: 0.5, life: 0.5, snd: "lvCallBurst" });
  return false;
}

/* G 화신강림 — 0.8초 뒤 12초 변신. 끝나면 남은 꽃을 R 과 같은 규칙으로 소각(수동 R 대기 시간과 상관없다) */
function flAvatar(E, g, h) {
  const D = FS.flAvatar;
  if (blocked(E, g, h, "flAvatar")) return;
  const s = st(h);
  commit(E, g, h, "flAvatar");
  s.ultCast = D.cast;
  E.fx(g, h.map, { kind: "sk_dc_ring", x: h.x, y: h.y, r: 150, tone: "fire", pi: h.pi, t: D.cast + 0.4, life: D.cast + 0.4, snd: "lvDepth" });
}

/* H 화무십이연 — 쌍부채를 던져 적 사이를 12번(변신 24번 · 반씩) 벤다 · 돌아오며 꽃 여섯 · 3초에 날개로 내려친다. 시전 중 이동 50% */
function flWeapon(E, g, h) {
  const D = FS.flWeapon;
  if (blocked(E, g, h, "flWeapon")) return;
  if (!nearest(E, g, h, h.x, h.y, D.seek, h.map)) return no(E, g, h, "대상이 없습니다");
  const s = st(h), [ax, ay] = aimDir(E, g, h, D.seek);
  commit(E, g, h, "flWeapon", D.lock, 0);
  const src = makeSrc(E, h, "flWeapon", "ult"), n = src.emp ? D.empN : D.n;
  s.acts.push({ k: "fanThrow", t: 0, i: 0, n, mul: src.emp ? D.empMul : D.mul, seed: 0, ax, ay, wing: 0, src });
  E.fx(g, h.map, { kind: "sk_dc_fans", x: h.x, y: h.y, n, from: D.from, span: D.span, wing: D.wingAt, ax, ay, r: em(src, D.wingR), arc: D.wingArc, pi: h.pi, t: D.lock + 0.4, life: D.lock + 0.4, snd: "lvCall" });
}
function tickFanThrow(E, g, h, q) {
  const D = FS.flWeapon;
  while (q.i < q.n && q.t >= D.from + (D.span * q.i) / q.n) {
    const list = foes(E, g, h, h.x, h.y, D.seek, q.src.map).sort(byDist(E, h.x, h.y));
    if (list.length) { const o = list[q.i % list.length]; strike(E, g, h, q.src, o, q.mul); E.fx(g, q.src.map, { kind: "sk_dc_boom", x: o.x, y: o.y, r: 30, tone: "spark", t: 0.25, life: 0.25, snd: q.i % 2 ? "" : "slash" }); }
    q.i += 1;
  }
  while (q.seed < D.seedAt.length && q.t >= D.seedAt[q.seed]) {    // 돌아오는 부채 — 좌우 곡선에 한 송이씩
    const k = q.seed + 1, px = -q.ay, py = q.ax;
    for (const side of [-1, 1]) plant(E, g, h, h.x + q.ax * (200 - 50 * k) + px * side * (50 + 25 * k), h.y + (q.ay * (200 - 50 * k) + py * side * (50 + 25 * k)) * E.squash);
    q.seed += 1;
  }
  if (!q.wing && q.t >= D.wingAt) {
    q.wing = 1;
    const r = em(q.src, D.wingR);
    for (const o of E.near(g, h, h.x, h.y, r + 60)) if (E.alive(g, h, o, q.src.map) && inArc(E, h.x, h.y, q.ax, q.ay, o, r, D.wingArc)) strike(E, g, h, q.src, o, D.wingMul);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.3);
  }
  return !q.wing;
}

/* ══════════ 011 설화의 무희 ══════════ */

// 평타 — 전방 100° 두 번 · 둘레 360° 한 번(범위 150). 한 동작이 끝날 때마다 온도 예약을 본다(틱에서)
function frostBasic(E, g, h, force) {
  const s = st(h);
  if (!force && !foes(E, g, h, h.x, h.y, RB.range, h.map).length) return 0;
  const [ax, ay] = aimDir(E, g, h, RB.range);
  const i = s.calm >= RB.reset ? 0 : s.combo % 3, C = RB.hits[i];
  s.combo = (i + 1) % 3; s.calm = 0; s.idle = 0;
  const src = { ...makeSrc(E, h, "basic", "basic"), basic: true };
  s.acts.push({ k: "frBasic", t: 0, C, x: h.x, y: h.y, ax, ay, src });
  s.swing = { k: "basic", i, t: 0, dur: C.gap };
  E.fx(g, h.map, { kind: "sk_dc_cut", x: h.x, y: h.y, ax, ay, r: RB.range, arc: C.arc, at: C.at, side: i, tier: s.tier, pi: h.pi, t: C.at + 0.25, life: C.at + 0.25, snd: "slash" });
  return C.gap;
}
function tickFrBasic(E, g, h, q) {
  if (q.t < q.C.at) return true;
  for (const o of E.near(g, h, q.x, q.y, RB.range + 60)) if (E.alive(g, h, o, q.src.map) && inArc(E, q.x, q.y, q.ax, q.ay, o, RB.range, q.C.arc)) strike(E, g, h, q.src, o, q.C.mul);
  return false;
}

/* 1 설화참 — 0.18초 수평 검기(380). −200℃ 이하는 지나간 자리에 0.25초 뒤 얼음 결정(검기 160% + 결정 80%, 결정은 같은 적에 한 번) */
function frWave(E, g, h) {
  const D = RS.frWave;
  if (blocked(E, g, h, "frWave")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, D.len);
  commit(E, g, h, "frWave");
  const src = makeSrc(E, h, "frWave"), cold = src.tier >= AT.crystal, len = wallCut(E, h, ax, ay, D.len), w = s.ult > 0 ? D.empW : D.w;
  s.acts.push({ k: "wave", t: -D.at, x: h.x, y: h.y, ax, ay, len, w, speed: D.speed, mul: cold ? D.split[0] : D.mul, d: 0, hit: new Set(), src, crys: cold ? [] : null });
  if (cold) s.acts.push({ k: "crystal", t: 0, src, wave: s.acts.at(-1), hit: new Set() });
  E.fx(g, h.map, { kind: "sk_dc_wave", tone: "ice", x: h.x, y: h.y, ax, ay, len, w, speed: D.speed, delay: D.at, crys: +cold, tier: src.tier, pi: h.pi, t: D.at + len / D.speed + 0.6, life: D.at + len / D.speed + 0.6, snd: "slash" });
}
function tickCrystal(E, g, h, q) {
  const W = q.wave, D = RS.frWave, now = q.t - D.at;               // 검기 시각(검기는 0.18초 뒤에 나간다)
  while (W.crys.length && now >= W.crys[0].at) {
    const c = W.crys.shift();
    for (const o of foes(E, g, h, c.x, c.y, D.crystalR, q.src.map)) if (!q.hit.has(o)) { q.hit.add(o); strike(E, g, h, q.src, o, D.split[1]); }
  }
  return W.d < W.len || W.crys.length > 0;
}

/* 2 백월난무 — 1.2초 돌며 n 번(온도표) 베고 마지막에 만월. 300% 를 n 으로 나눈다 */
function frDance(E, g, h) {
  const D = RS.frDance;
  if (blocked(E, g, h, "frDance")) return;
  const s = st(h);
  commit(E, g, h, "frDance");
  const src = makeSrc(E, h, "frDance"), n = TI[src.tier].dance;
  s.acts.push({ k: "dance", t: 0, i: 0, n, src, moon: 0 });
  E.fx(g, h.map, { kind: "sk_dc_dance", x: h.x, y: h.y, r: D.r, n, span: D.span, moon: D.moonAt, mr: src.emp ? D.empMoonR : D.moonR, tier: src.tier, pi: h.pi, t: D.lock + 0.4, life: D.lock + 0.4, snd: "slash" });
}
function tickDance(E, g, h, q) {
  const D = RS.frDance;
  while (q.i < q.n && q.t >= (D.span * q.i) / q.n) {
    for (const o of foes(E, g, h, h.x, h.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.mul / q.n);
    q.i += 1;
  }
  if (!q.moon && q.t >= D.moonAt) {
    q.moon = 1;
    for (const o of foes(E, g, h, h.x, h.y, q.src.emp ? D.empMoonR : D.moonR, q.src.map)) strike(E, g, h, q.src, o, D.moonMul);
  }
  return !q.moon;
}

/* 3 빙화개화 — 0.35초 줄기 예고 · 0.75초 원 한 번(320%) · 일반 적 빙결. −150℃ 이하 반경 220, 변신 +30, 둘 다면 250 */
function frBloom(E, g, h) {
  const D = RS.frBloom;
  if (blocked(E, g, h, "frBloom")) return;
  const s = st(h);
  commit(E, g, h, "frBloom");
  const src = makeSrc(E, h, "frBloom"), big = src.tier >= AT.bloomBig, emp = s.ult > 0;
  const r = big && emp ? D.bothR : big ? D.bigR : emp ? D.r + D.empAdd : D.r;
  s.acts.push({ k: "bloom", t: 0, x: h.x, y: h.y, r, src });
  E.fx(g, h.map, { kind: "sk_dc_icebloom", x: h.x, y: h.y, r, warn: D.warn, at: D.at, tier: src.tier, pi: h.pi, t: D.at + 0.6, life: D.at + 0.6, snd: "lvCall" });
}
function tickBloom(E, g, h, q) {
  const D = RS.frBloom;
  if (q.t < D.at) return true;
  for (const o of foes(E, g, h, q.x, q.y, q.r, q.src.map)) { strike(E, g, h, q.src, o, D.mul); freeze(E, g, h, o, D.freeze); }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.15);
  return false;
}

/* 4 서리거울 — 0.65초(변신 0.9초) 첫 직접 공격 하나를 막는다. 앞 120°(−200℃부터 전 방향). 성공 0.1초 뒤 공격자에게 380% */
function frMirror(E, g, h) {
  const D = RS.frMirror;
  if (blocked(E, g, h, "frMirror")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, 300), win = s.ult > 0 ? D.empWin : D.win;
  commit(E, g, h, "frMirror", win, win);
  E.stop(h);
  s.mirror = { t: 0, win, all: s.tier >= AT.mirrorAll, ax, ay, ok: null, src: makeSrc(E, h, "frMirror") };
}
// 피격 — 거울 안이면 그 한 번을 막는다. 공격 주체가 없는 피해(장판 · 지속 피해 · 체온 소모)는 막지 않는다
export function dancerGuard(h, source) {
  const s = h && h.dc, M = s && s.mirror;
  if (!M || M.ok || M.t >= M.win || !frostOn(h) || !source || source.drain) return false;
  const att = source.hero || (source.type ? source : null) || (source.sbHit ? { x: source.x, y: source.y, sb: 1 } : null);
  if (!att || !Number.isFinite(att.x)) return false;
  if (!M.all) {
    const dx = att.x - h.x, dy = (att.y - h.y) / (s.sq || 0.6), d = Math.hypot(dx, dy) || 1;
    if (d > 20 && (dx * M.ax + dy * M.ay) / d < Math.cos((RS.frMirror.arc / 2) * Math.PI / 180)) return false;
  }
  M.ok = { att, T: M.t };
  return true;
}
function tickMirror(E, g, h, dt) {
  const s = st(h), M = s.mirror;
  if (!M) return;
  M.t += dt;
  if (M.src.map !== h.map) { s.mirror = null; return; }
  if (M.ok && !M.hit) {                                             // 성공 — 거울은 바로 사라지고 잠금도 풀린다
    M.hit = 1; s.lock = 0; s.still = 0;
    E.fx(g, h.map, { kind: "sk_dc_shard", x: h.x, y: h.y - 30, tx: M.ok.att.x, ty: M.ok.att.y - 20, pi: h.pi, t: 0.35, life: 0.35, snd: "slash" });
  }
  if (M.hit && M.t >= M.ok.T + RS.frMirror.back) {
    const o = M.ok.att;
    if (o.type || (!o.sb && o.loaded)) { if (E.alive(g, h, o, M.src.map)) strike(E, g, h, M.src, o, RS.frMirror.mul); }
    s.mirror = null;
    return;
  }
  if (!M.ok && M.t >= M.win) s.mirror = null;                       // 실패 — 조용히 녹는다
}

/* R 천설검림 — 지정점 위 매화 12송이 · 0.6~2초 낙검(한 적 6번까지 × 60%) · 2.4초 영역 폭발 200%. 조작은 0.6초만 잠긴다 */
function frRain(E, g, h) {
  const D = RS.frRain;
  if (blocked(E, g, h, "frRain")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, D.reach);
  commit(E, g, h, "frRain");
  const src = makeSrc(E, h, "frRain"), R = s.ult > 0 ? D.empR : D.r, out = R * (src.tier >= AT.rainIn ? D.coldOuter : D.outer);
  const sw = Array.from({ length: D.n }, (_, i) => {
    const inner = i % 2 === 0, a = ((i >> 1) / 6) * Math.PI * 2 + (inner ? 0 : Math.PI / 6), d = inner ? D.inner : out;
    return { x: Math.round(x + Math.cos(a) * d), y: Math.round(y + Math.sin(a) * d * E.squash), at: D.first + (D.span * i) / (D.n - 1) };
  });
  s.acts.push({ k: "rain", t: 0, i: 0, x, y, R, sw, cnt: new Map(), boom: 0, src });
  E.fx(g, h.map, { kind: "sk_dc_rain", x, y, r: R, sw, sr: D.swordR, boom: D.boomAt, tier: src.tier, pi: h.pi, t: D.boomAt + 0.6, life: D.boomAt + 0.6, snd: "lvCall" });
}
function tickRain(E, g, h, q) {
  const D = RS.frRain;
  while (q.i < q.sw.length && q.t >= q.sw[q.i].at) {
    const p = q.sw[q.i];
    for (const o of foes(E, g, h, p.x, p.y, D.swordR, q.src.map)) {
      const n = q.cnt.get(o) || 0;
      if (n >= D.perFoe) continue;
      q.cnt.set(o, n + 1); strike(E, g, h, q.src, o, D.mul);
    }
    q.i += 1;
  }
  if (!q.boom && q.t >= D.boomAt) {
    q.boom = 1;
    for (const o of foes(E, g, h, q.x, q.y, q.R, q.src.map)) strike(E, g, h, q.src, o, D.boomMul);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.25);
  }
  return !q.boom;
}

/* Z 동결장송 — 포인터에 가까운 적 앞 40 까지 0.25초에 다가가 벤다(120%) · 1.1초 납도 파쇄(560%). −150℃부터 파쇄 전 0.5초 묶음 */
function frExecute(E, g, h) {
  const D = RS.frExecute;
  if (blocked(E, g, h, "frExecute")) return;
  const s = st(h), reach = s.ult > 0 ? D.empReach : D.reach;
  const pool = foes(E, g, h, h.x, h.y, reach, h.map);
  if (!pool.length) return no(E, g, h, "대상이 없습니다");
  const px = h.inputPt ? h.inputPt[0] : h.x, py = h.inputPt ? h.inputPt[1] : h.y;
  const o = pool.sort(byDist(E, px, py))[0];
  const [ux, uy, d] = unit(E, h.x, h.y, o.x, o.y), go = Math.max(0, d - D.front - (o.rad || 16) * 0.5);
  const p = { x: Math.round(h.x + ux * go), y: Math.round(h.y + uy * go * E.squash) };
  E.keep(p, h.map);
  if (wallCut(E, h, ux, uy, go) < go - 4 || !E.open(p.x, p.y, h.map)) return no(E, g, h, "이동할 수 없습니다");
  commit(E, g, h, "frExecute");
  faceAim(h, ux, uy);
  E.stop(h);
  const src = makeSrc(E, h, "frExecute");
  s.acts.push({ k: "execute", t: 0, from: [h.x, h.y], p, o, src, cut: 0, bind: 0, end: 0 });
  E.fx(g, h.map, { kind: "sk_dc_execute", x: o.x, y: o.y, hx: h.x, hy: h.y, px: p.x, py: p.y, dash: D.dash, at: D.shatterAt, tier: src.tier, pi: h.pi, t: D.shatterAt + 0.5, life: D.shatterAt + 0.5, snd: "dash" });
}
function tickExecute(E, g, h, q) {
  const D = RS.frExecute;
  if (q.t < D.dash) { const u = q.t / D.dash; h.x = Math.round(q.from[0] + (q.p.x - q.from[0]) * u); h.y = Math.round(q.from[1] + (q.p.y - q.from[1]) * u); return true; }
  if (!q.cut) { q.cut = 1; h.x = q.p.x; h.y = q.p.y; if (E.alive(g, h, q.o, q.src.map)) strike(E, g, h, q.src, q.o, D.slashMul); }
  if (!q.bind && q.t >= D.bindAt) { q.bind = 1; if (q.src.tier >= AT.bindZ && movable(E, q.o)) E.cc(g, h, q.o, { bind: D.bind }); }
  if (q.t < D.shatterAt) return true;
  if (E.alive(g, h, q.o, q.src.map)) {                              // 먼저 죽으면 다른 적에게 옮겨가지 않는다
    strike(E, g, h, q.src, q.o, D.shatterMul, 'shatter');
    E.fx(g, q.src.map, { kind: "sk_dc_boom", x: q.o.x, y: q.o.y, r: 70, tone: "shatter", pi: h.pi, t: 0.6, life: 0.6, snd: "lvCallBurst" });
  }
  return false;
}

/* F 설영보 — 0.22초 안개로 210(변신 260) 이동 · 지나간 적에게 꽃잎 · 0.37초에 참격 160%. −100℃부터 1초 25% 둔화 */
function frStep(E, g, h) {
  const D = RS.frStep;
  if (blocked(E, g, h, "frStep")) return;
  const s = st(h), [ax, ay] = moveDir(E, g, h), len = wallCut(E, h, ax, ay, s.ult > 0 ? D.empLen : D.len);
  const p = { x: Math.round(h.x + ax * len), y: Math.round(h.y + ay * len * E.squash) };
  E.keep(p, h.map);
  if (len < 8 || !E.open(p.x, p.y, h.map)) return no(E, g, h, "이동할 수 없습니다");
  commit(E, g, h, "frStep");
  E.stop(h);
  h.inv = Math.max(h.inv || 0, D.lock);
  const src = makeSrc(E, h, "frStep");
  const passed = E.near(g, h, (h.x + p.x) / 2, (h.y + p.y) / 2, len / 2 + 80).filter((o) => E.alive(g, h, o, h.map) && onSeg(E, h.x, h.y, ax, ay, 0, len, D.w, o));
  s.acts.push({ k: "dash", t: 0, from: [h.x, h.y], p, move: D.lock, src });
  s.acts.push({ k: "mark", t: 0, list: passed, src });
  E.fx(g, h.map, { kind: "sk_dc_mist", x: h.x, y: h.y, x1: p.x, y1: p.y, move: D.lock, trail: D.trail, hit: D.hitAt, tier: src.tier, pi: h.pi, t: D.hitAt + D.trail, life: D.hitAt + D.trail, snd: "dash" });
}
function tickMark(E, g, h, q) {
  const D = RS.frStep;
  if (q.t < D.hitAt) return true;
  for (const o of q.list) if (E.alive(g, h, o, q.src.map)) { strike(E, g, h, q.src, o, D.mul); if (q.src.tier >= AT.slowF && movable(E, o)) E.cc(g, h, o, { ps: D.slow }); }
  return false;
}

/* G 설화월백 — 0.8초 검끝이 땅에 닿으면 눈꽃 고리(반경은 시작 온도) 360% · 10초 강화. 온도는 계속 고를 수 있다 */
function frMoon(E, g, h) {
  const D = RS.frMoon;
  if (blocked(E, g, h, "frMoon")) return;
  const s = st(h);
  commit(E, g, h, "frMoon");
  s.ultCast = D.cast;
  s.ultSrc = makeSrc(E, h, "frMoon", "ult");
  E.fx(g, h.map, { kind: "sk_dc_ring", x: h.x, y: h.y, r: TI[s.tier].moonR, tone: "ice", at: D.cast, tier: s.tier, pi: h.pi, t: D.cast + 0.7, life: D.cast + 0.7, snd: "lvDepth" });
}

/* H 일섬설야 — 0.45~0.65초 지정 방향으로 관통 돌진(이때만 공격 무시) · 0.65초 길 위 적 확정 · 2초에 참격 묶음 + 파쇄(대상당 한 번씩) */
function frWeapon(E, g, h) {
  const D = RS.frWeapon;
  if (blocked(E, g, h, "frWeapon")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, D.len), len = wallCut(E, h, ax, ay, D.len);
  commit(E, g, h, "frWeapon");
  E.stop(h);
  const src = makeSrc(E, h, "frWeapon", "ult"), w = s.ult > 0 ? D.empW : D.w;
  const p = { x: Math.round(h.x + ax * len), y: Math.round(h.y + ay * len * E.squash) };
  E.keep(p, h.map);
  s.acts.push({ k: "iai", t: 0, x: h.x, y: h.y, ax, ay, len, w, p, list: null, done: 0, src });
  E.fx(g, h.map, { kind: "sk_dc_iai", x: h.x, y: h.y, x1: p.x, y1: p.y, ax, ay, w, n: TI[src.tier].cuts, from: D.dashFrom, to: D.dashTo, at: D.at, tier: src.tier, pi: h.pi, t: D.at + 0.6, life: D.at + 0.6, snd: "dash" });
}
function tickIai(E, g, h, q) {
  const D = RS.frWeapon;
  if (q.t >= D.dashFrom && q.t < D.dashTo) {                         // 이동 구간만 회피
    h.inv = Math.max(h.inv || 0, D.dashTo - q.t);
    const u = (q.t - D.dashFrom) / (D.dashTo - D.dashFrom);
    h.x = Math.round(q.x + (q.p.x - q.x) * u); h.y = Math.round(q.y + (q.p.y - q.y) * u);
  }
  if (!q.list && q.t >= D.dashTo) {
    h.x = q.p.x; h.y = q.p.y;
    q.list = E.near(g, h, (q.x + q.p.x) / 2, (q.y + q.p.y) / 2, q.len / 2 + q.w + 80).filter((o) => E.alive(g, h, o, q.src.map) && onSeg(E, q.x, q.y, q.ax, q.ay, 0, q.len, q.w, o));
  }
  if (q.t < D.at) return true;
  for (const o of q.list || []) {
    if (!E.alive(g, h, o, q.src.map)) continue;
    strike(E, g, h, q.src, o, D.mul);                                // 참격 묶음 — 줄 수만큼 그리지만 피해는 대상당 한 번(합계 600%)
    strike(E, g, h, q.src, o, D.shatterMul);
    if (q.src.tier >= AT.freezeH) freeze(E, g, h, o, D.freeze);
  }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, q.src.tier >= 6 ? 0.45 : 0.25);
  return false;
}

/* 체온 — op "temp", tier 0~7 정수만. 전환 뒤 1초 · 기술 중에는 마지막 한 개만 예약. 같은 온도를 누르면 다른 예약만 지운다 */
function setTier(E, g, h, t) {
  const s = st(h);
  s.tier = t; s.sw = FR_SWITCH; s.pend = null; s.idle = 0;
  E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 120, text: TI[t].c, color: FRC, who: h.pi, t: 0.8, life: 0.8, snd: t >= 6 ? "lvCall" : "" });
}
function frTemp(E, g, h, t) {
  if (!Number.isInteger(t) || t < 0 || t >= TI.length) return;      // −1 · 8 · 1.5 · 문자 · null — 모두 거절(현재 온도 · 예약 그대로)
  if (h.down > 0) return;
  const s = st(h);
  if (E.locked(h)) return;                                           // 기절 · 공포 중 새 입력은 거절(기존 예약은 남는다)
  if (t === s.tier) { s.pend = null; return; }
  if (s.sw > 0 || s.lock > 0 || s.ultCast > 0) { s.pend = t; return; }
  setTier(E, g, h, t);
}

/* ── 입력 ── */
const USE = { flButterfly, flCrescent, flSeed, flWhirl, flBurn, flPhoenix, flStep, flAvatar, flWeapon,
  frWave, frDance, frBloom, frMirror, frRain, frExecute, frStep, frMoon, frWeapon };
export function dancerInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !dancerOn(h)) return false;
  const s = st(h);
  if (req.op === "temp") { if (s.job === FROST_ID) frTemp(E, g, h, req.tier); return false; }
  if (req.op !== "use" || !Object.hasOwn(USE, req.s) || !Object.hasOwn(s.cd, req.s)) return false;   // 다른 직업의 기술 이름은 받지 않는다
  if (E.skillOk && !E.skillOk(h, req.s)) { no(E, g, h, "아직 쓸 수 없는 기술입니다"); return false; }   // 획득 루트 — 막마다 빌린 기술만
  USE[req.s](E, g, h);
  return false;
}
export function dancerBasic(E, g, h, force) {
  if (!dancerOn(h) || h.down > 0 || E.locked(h)) return 0;
  const s = st(h);
  if (s.lock > 0 || s.ultCast > 0) return 0;
  return s.job === FLAME_ID ? flameBasic(E, g, h, force) : frostBasic(E, g, h, force);
}

/* ── 시간 ── */
const TICK = { flBasic: tickFlBasic, frBasic: tickFrBasic, wave: tickWave, seed: tickSeed, whirl: tickWhirl, burn: tickBurn, phoenix: tickPhoenix, dash: tickDash, after: tickAfter,
  fanThrow: tickFanThrow, crystal: tickCrystal, dance: tickDance, bloom: tickBloom, rain: tickRain, execute: tickExecute, mark: tickMark, iai: tickIai };
export function tickDancer(E, g, h, dt) {
  if (!dancerOn(h)) { if (h.dc) h.dc = null; return; }
  const s = st(h);
  s.sq = E.squash;
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) for (const k in s.cd) s.cd[k] = 0;
  s.calm += dt; s.clk += dt; s.idle += dt; s.seedT += dt;
  s.lock = Math.max(0, s.lock - dt); s.still = Math.max(0, s.still - dt);
  s.walkT = Math.max(0, s.walkT - dt); s.bfT = Math.max(0, s.bfT - dt);
  if (s.lock <= 0) s.lockK = "";
  if (s.swing) { s.swing.t += dt; if (s.swing.t > s.swing.dur) s.swing = null; }
  if (h.down > 0) { s.hpPrev = null; return; }
  if (s.job === FROST_ID) tickTemp(E, g, h, s, dt);
  // 변신 — 발동(0.8초) → 지속
  if (s.ultCast > 0) {
    s.ultCast -= dt;
    if (s.ultCast <= 0) {
      s.ultCast = 0;
      if (s.job === FLAME_ID) { s.ult = FS.flAvatar.dur; s.walk = 0; s.last = [h.x, h.y]; E.fx(g, h.map, { kind: "sk_dc_ring", x: h.x, y: h.y, r: 180, tone: "fireOpen", pi: h.pi, t: 0.7, life: 0.7, snd: "lvCallBurst" }); }
      else {
        const src = s.ultSrc || makeSrc(E, h, "frMoon", "ult"), r = TI[src.tier].moonR;   // 개방 피해는 시작 온도
        for (const o of foes(E, g, h, h.x, h.y, r, h.map)) strike(E, g, h, src, o, RS.frMoon.mul);
        s.ult = RS.frMoon.dur; s.ultSrc = null;
        if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.3);
      }
    }
  } else if (s.ult > 0) {
    if (s.job === FLAME_ID) walkSeed(E, g, h, s);
    s.ult -= dt;
    if (s.ult <= 0) {
      s.ult = 0;
      if (s.job === FLAME_ID && burnNow(E, g, h, true)) E.fx(g, h.map, { kind: "sk_dc_close", x: h.x, y: h.y, pi: h.pi, t: 0.35, life: 0.35, snd: "slash" });   // 종료 자동 소각
    }
  }
  if (s.job === FLAME_ID) {                                          // 꽃 — 만개 · 시듦
    s.fl = s.fl.filter((f) => {
      if (f.map !== h.map) return false;                             // 맵 이탈 — 내 꽃 정리
      f.age += dt;
      if (!f.bloomed && f.age >= FF.mature) bloom(E, g, h, f, makeSrc(E, h, "flSeed"));
      return f.age < FF.mature + FF.life;
    });
    tickButterflies(E, g, h, dt);
  } else tickMirror(E, g, h, dt);
  s.acts = s.acts.filter((q) => { if (q.src && q.src.map !== h.map) return false; q.t += dt; return TICK[q.k](E, g, h, q); });
  if (s.job === FROST_ID) s.hpPrev = h.hp;
}
// 화신강림 — 걷기 100 마다 꽃 한 송이(0.6초 간격, 순간이동 · 밀림 제외, 제한 중 누적은 100 까지)
function walkSeed(E, g, h, s) {
  const last = s.last || [h.x, h.y], d = Math.hypot(h.x - last[0], (h.y - last[1]) / E.squash);
  s.last = [h.x, h.y];
  if (d > 40 || s.acts.some((q) => q.k === "dash")) return;
  s.walk = Math.min(FS.flAvatar.walk, s.walk + d);
  if (s.walk >= FS.flAvatar.walk && s.walkT <= 0) { s.walk = 0; s.walkT = FS.flAvatar.walkGap; plant(E, g, h, h.x, h.y); }
}
/* 체온 — 회복률 · 소모 · 36.5℃ 회복 · 예약. 마을 · 광장에 들어오면 36.5℃ 로 */
function tickTemp(E, g, h, s, dt) {
  if (E.safe(h)) { s.tier = 0; s.pend = null; s.carry = 0; s.sw = 0; s.hpPrev = h.hp; return; }
  s.sw = Math.max(0, s.sw - dt);
  if (s.hpPrev != null) {
    if (h.hp > s.hpPrev) h.hp = s.hpPrev + (h.hp - s.hpPrev) * TI[s.tier].heal;   // shortcut: 회복 진입점마다 걸지 않고 틱에서 늘어난 몫을 깎는다 — 회복 종류가 늘어도 한 곳
    else if (h.hp < s.hpPrev) s.idle = 0;                            // 맞았다 — 36.5℃ 회복 대기를 다시 센다
  }
  const rate = TI[s.tier].drain;
  if (rate > 0) {
    s.carry += (h.max || 0) * rate * dt * 1000;                      // 최대체력 × 만분율 × ms — 1천만 마다 1(잔여는 소수까지 남긴다)
    const n = Math.floor(s.carry / 1e7);
    s.carry -= n * 1e7;
    if (n > 0) E.drain(g, h, n);                                     // 방어 · 보호막 · 회피 · 무적으로 막지 못한다. 0 이면 실제 사망
    if (h.down > 0) { s.hpPrev = null; return; }
  } else if (s.tier === 0 && s.idle >= FR_REGEN.wait && h.hp < h.max) h.hp = Math.min(h.max, h.hp + h.max * FR_REGEN.per * dt);
  if (s.pend != null && s.sw <= 0 && s.lock <= 0 && s.ultCast <= 0) setTier(E, g, h, s.pend);
}
// 쓰러짐 — 꽃 · 진행 중인 기술 · 변신 · 예약 · 거울을 지우고 대기 시간은 남긴다. 부활하면 36.5℃
export function dancerDown(E, g, h) {
  const s = h.dc;
  if (!s) return;
  s.acts = []; s.bfs = []; s.fl = []; s.combo = 0; s.lock = 0; s.still = 0; s.ult = 0; s.ultCast = 0; s.mirror = null; s.pend = null; s.tier = 0; s.carry = 0; s.sw = 0; s.swing = null; s.hpPrev = null;
}
// 이동 속도 — 정지 시전은 0, 화류연무 70%(변신은 제한 없음), 화무십이연 50%
export function dancerSpd(h) {
  if (!h || !h.dc || !dancerOn(h)) return 1;
  const s = h.dc;
  if (s.still > 0 || s.ultCast > 0) return 0;
  if (s.lockK === "flWhirl") return s.ult > 0 ? 1 : FS.flWhirl.spd;
  if (s.lockK === "flWeapon") return FS.flWeapon.spd;
  return 1;
}

/* ── 화면 값 ── */
const r1 = (v) => Math.round((v || 0) * 100) / 100;
export function dancerView(h) {
  if (h && !h.dc && h.dcv) return h.dcv;                             // 전용 서버 · 손님 화면 — 스냅샷 값(영웅 줄 76)
  if (!h || !dancerOn(h)) return null;
  const s = h.dc || st(h), job = s.job, D = SK(job), J = h.bag.hj.jobs[job];
  const surv = job === FROST_ID && TI[s.tier].drain > 0 && h.max > 0 ? h.hp / (h.max * TI[s.tier].drain / 10000) : 0;
  return { job, lv: J ? J.lv : 1, cd: { ...s.cd }, cdMax: Object.fromEntries(Object.keys(D).map((k) => [k, D[k].cd])), lock: s.lock, lockK: s.lockK,
    ult: s.ult, ultMax: job === FLAME_ID ? FS.flAvatar.dur : RS.frMoon.dur, ultCast: s.ultCast, combo: s.calm < (job === FLAME_ID ? FB.reset : RB.reset) ? s.combo : 0,
    fl: s.fl.map((f) => [f.id, f.x, f.y, Math.round(f.age * 1000)]), bf: s.bfs.map((b) => [Math.round(b.x), Math.round(b.y), b.t >= 0 ? 1 : 0]),
    tier: s.tier, pend: s.pend == null ? -1 : s.pend, sw: s.sw, surv,
    mirror: s.mirror && !s.mirror.ok ? { t: s.mirror.t, win: s.mirror.win, all: s.mirror.all, ax: s.mirror.ax, ay: s.mirror.ay } : null,
    swing: s.swing ? { k: s.swing.k, i: s.swing.i || 0, t: s.swing.t, dur: s.swing.dur } : null };
}

/* ── 스냅샷 — 영웅 줄 76(기획서 9장 꼴을 화면 값 위주로 줄였다). 칸은 뒤에만 더한다:
   [버전 1, 직업 10|11, 직업 레벨, 대기 9칸(표 차례), 잠금 남음, 잠금 기술, 변신 남음, 변신 발동, 연타,
    010 꽃 [[id,x,y,나이ms]…] | 011 [단계, 예약(−1 없음), 전환 남음, 생존 예상초], 거울 [t, 창, 전 방향, ax, ay] | 0, 휘두름 [기술, 타, t, 길이] | 0] */
export function packDancer(h) {
  if (!h || h.dcv || !dancerOn(h)) return 0;
  const v = dancerView(h), D = SK(v.job), M = v.mirror, W = v.swing;
  return [1, v.job === FLAME_ID ? 10 : 11, v.lv, Object.keys(D).map((k) => r1(v.cd[k])), r1(v.lock), v.lockK || "", r1(v.ult), r1(v.ultCast), v.combo,
    v.job === FLAME_ID ? v.fl : [v.tier, v.pend, r1(v.sw), r1(v.surv)], M ? [r1(M.t), r1(M.win), M.all ? 1 : 0, r1(M.ax), r1(M.ay)] : 0, W ? [W.k, W.i, r1(W.t), r1(W.dur)] : 0];
}
export function applyDancer(h, a) {
  if (!Array.isArray(a) || a[0] !== 1 || (a[1] !== 10 && a[1] !== 11)) { h.dcv = null; return; }   // 누락 · 0 · 모르는 버전 — 표시 상태를 지운다
  const job = a[1] === 10 ? FLAME_ID : FROST_ID, D = SK(job), keys = Object.keys(D), cd = Array.isArray(a[3]) ? a[3] : [];
  const T = job === FROST_ID && Array.isArray(a[9]) ? a[9] : [0, -1, 0, 0], M = a[10], W = a[11];
  h.dcv = { job, lv: +a[2] || 1, cd: Object.fromEntries(keys.map((k, i) => [k, +cd[i] || 0])), cdMax: Object.fromEntries(keys.map((k) => [k, D[k].cd])),
    lock: +a[4] || 0, lockK: String(a[5] || ""), ult: +a[6] || 0, ultMax: job === FLAME_ID ? FS.flAvatar.dur : RS.frMoon.dur, ultCast: +a[7] || 0, combo: +a[8] || 0,
    fl: job === FLAME_ID && Array.isArray(a[9]) ? a[9].filter(Array.isArray) : [], bf: [],
    tier: Math.max(0, Math.min(TI.length - 1, +T[0] || 0)), pend: Number.isInteger(T[1]) ? T[1] : -1, sw: +T[2] || 0, surv: +T[3] || 0,
    mirror: Array.isArray(M) ? { t: +M[0] || 0, win: +M[1] || 0, all: !!M[2], ax: +M[3] || 0, ay: +M[4] || 0 } : null,
    swing: Array.isArray(W) ? { k: String(W[0]), i: +W[1] || 0, t: +W[2] || 0, dur: +W[3] || 0.3 } : null };
}
export const DANCER_NAME_OF = { [FLAME_ID]: FLAME_NAME, [FROST_ID]: FROST_NAME };
