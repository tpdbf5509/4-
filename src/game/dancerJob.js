/* ── 히든 직업 010 화염의 무희 · 011 설화의 무희 판정(12월 18일 기획서 2.0 — 격자 연습장에만) ─────────────
   수치는 dancerData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx) · dancerView(꽃 · 나비 · 거울 · 체온)만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다(한 시전 = 한 시전 객체).
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "flameDancer" | "frostDancer", jobs: { [id]: { lv, xp, tr } }, version: 1 }.
   싸우는 동안의 상태 h.dc — 저장하지 않는다. 죽으면 꽃 · 진행 중인 기술 · 변신 · 예약을 지우고 대기 시간은 남긴다.
   E(엔진, rpg.js dancerEngine) — 키츠네 엔진(leviathanEngine)에 drain(체온 소모 피해) · safe(마을 · 광장인가)를 더했다 */
import { faceAim } from './faceDir.js';
import { DANCER, FLAME_ID, FROST_ID, FLAME_NAME, FROST_NAME, FL_FLOWER as FF, FL_BASIC as FB, FL_EMP, FL_SKILLS as FS,
  FR_TIERS as TI, FR_SWITCH, FR_REGEN, FR_AT as AT, FR_AZ, FR_REM as REM, FR_BASIC as RB, FR_SKILLS as RS, DC_FREEZE, DC_JOB } from "./dancerData.js";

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
    tier: 0, pend: null, sw: 0, carry: 0, mirror: null, hpPrev: null, swing: null,
    rem: [], remK: 0, pts: [], emb: [], re: {}, petalAz: false, blink: null, tree: null, god: null, bloom: 0, wb: [], ultEnd: 0, drained: 0 });
}

/* ── 도움 함수(키츠네와 같은 꼴) ── */
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const isHero = (o) => !o.type;
const movable = (E, o) => !isHero(o) && !E.boss(o) && o.type !== "dummy" && !o.dq;   // 획득 루트 과녁은 루트가 움직인다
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
  // 만화동천 — 칠 때마다 적의 몸과 둘레에 얼음꽃이 자란다(종화 피해에 더한다, 그림은 마지막 24송이)
  if (s.job === FROST_ID && s.ult > 0 && !s.ultEnd) {
    s.bloom = Math.min(RS.frUlt.bloomMax, s.bloom + 1);
    s.wb.push([Math.round(o.x + ((s.bloom * 37) % 50) - 25), Math.round(o.y + ((s.bloom * 23) % 30) - 15)]);
    if (s.wb.length > 24) s.wb.shift();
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
  if (s.job === FROST_ID && s.god && sk !== "frGoddess") { const [ax, ay] = aimDir(E, g, h, RS.frGoddess.r); godEcho(E, g, h, ax, ay, RS.frGoddess.skillMul); }   // 설화신녀가 검술을 따라 한다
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

/* ══════════ 011 설화의 무희 — 12월 19일 사용자 설계안 「SEKKA 011 — 설화」로 전면 개편 ══════════
   모든 기술이 얼음꽃(잔재)을 남기고, 다시 누르기로 터뜨리거나 거둔다. 절대영도(FR_AZ)로 시전하면 기술마다 강화 꼴.
   다시 누르기 창 s.re[기술] · 잔재 s.rem · 꽃잎 s.pts · 박힌 꽃잎 s.emb · 백매화 s.blink · 매화나무 s.tree · 신녀 s.god · 만화동천 개화 s.bloom */
const az = (src) => (src.tier || 0) >= FR_AZ;
const live = (o) => o && !o.dead && !(o.hp <= 0);

// 다시 누르기 — 대기 시간 · 시전 잠금은 보지 않는다(쓰러짐 · 기절 · 전투 막힘 · 만화동천 개방만 막는다)
function reBlocked(E, g, h) {
  if (h.down > 0 || E.locked(h) || st(h).ultCast > 0) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  return false;
}

// 설화잔재 — 차가울수록 한 번에 더 남긴다. 30개를 넘으면 가장 오래된 것부터 녹는다
function addRem(E, g, h, x, y, n = 1) {
  const s = st(h), k = n * REM.gain[s.tier];
  for (let i = 0; i < k; i++) {
    const a = s.remK++ * 2.39996, d = i ? 16 + ((i * 13) % 34) : 0;
    const p = { x: Math.round(x + Math.cos(a) * d), y: Math.round(y + Math.sin(a) * d * E.squash) };
    E.keep(p, h.map);
    s.rem.push({ x: p.x, y: p.y, t: 0 });
  }
  while (s.rem.length > REM.max) s.rem.shift();
}

// 평타 — 전방 100° 두 번 · 둘레 360° 한 번(범위 150). 한 동작이 끝날 때마다 온도 예약을 본다(틱에서). 신녀가 있으면 따라 벤다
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
  if (s.god) godEcho(E, g, h, ax, ay, RS.frGoddess.basicMul);
  return C.gap;
}
function tickFrBasic(E, g, h, q) {
  if (q.t < q.C.at) return true;
  for (const o of E.near(g, h, q.x, q.y, RB.range + 60)) if (E.alive(g, h, o, q.src.map) && inArc(E, q.x, q.y, q.ax, q.ay, o, RB.range, q.C.arc)) strike(E, g, h, q.src, o, q.C.mul);
  return false;
}

/* 1 빙화백참 — 꽃잎 칼날이 적에게 날아가 둘레를 돌며 세 번 벤 뒤 박힌다. 다시 누르면(또는 창이 끝나면) 박힌 꽃잎이 깨진다 */
function frPetal(E, g, h) {
  const D = RS.frPetal, s = st(h);
  if (s.re.frPetal > 0) { if (!reBlocked(E, g, h)) petalBreak(E, g, h); return; }
  if (blocked(E, g, h, "frPetal")) return;
  const pt = h.inputPt, fo = pt ? nearest(E, g, h, pt[0], pt[1], D.focus, h.map) : null;
  const tgs = fo && sq(E, h.x, h.y, fo) <= D.seek ? [fo] : foes(E, g, h, h.x, h.y, D.seek, h.map).sort(byDist(E, h.x, h.y)).slice(0, D.spread);
  if (!tgs.length) return no(E, g, h, "대상이 없습니다");
  const [ax, ay] = unit(E, h.x, h.y, tgs[0].x, tgs[0].y);
  faceAim(h, ax, ay);
  commit(E, g, h, "frPetal");
  const src = makeSrc(E, h, "frPetal"), n = az(src) ? D.azN : D.n;
  for (let i = 0; i < n; i++) s.pts.push({ x: h.x, y: h.y - 40, tg: tgs[i % tgs.length], t: -(D.start + D.gap * i), a: i * 2.4, side: i % 2 ? 1 : -1, hit: 0, ht: 0, arr: 0, re: 0, src });
  s.re.frPetal = D.re; s.petalAz = az(src);
  E.fx(g, h.map, { kind: "sk_dc_petal", x: h.x, y: h.y, ax, ay, n, tier: src.tier, pi: h.pi, t: 0.55, life: 0.55, snd: "slash" });
}
function tickPetals(E, g, h, dt) {
  const s = st(h), D = RS.frPetal;
  s.pts = s.pts.filter((b) => {
    if (b.src.map !== h.map) return false;
    b.t += dt; b.a += dt * 9;
    if (b.t < 0) { b.x = h.x + Math.cos(b.a) * 34 * b.side; b.y = h.y - 40 + Math.sin(b.a) * 14; return true; }   // 몸 둘레에서 피어난다
    if (!b.tg || !E.alive(g, h, b.tg, b.src.map)) {
      if (b.re) return false;
      b.re = 1; b.arr = 0; b.hit = 0; b.tg = nearest(E, g, h, b.x, b.y, D.seek, b.src.map);
      if (!b.tg) return false;
    }
    const o = b.tg;
    if (!b.arr) {
      const [ux, uy, d] = unit(E, b.x, b.y, o.x, o.y - 24), step = D.speed * dt;
      if (d > step + (o.rad || 16) * 0.5 + 10) { b.x += ux * step; b.y += uy * step * E.squash; return true; }
      b.arr = 1; b.ht = 0;
    }
    b.ht += dt;                                                      // 적 둘레를 돌며 hitGap 마다 벤다
    const R = (o.rad || 16) * 0.8 + 18;
    b.x = o.x + Math.cos(b.a) * R; b.y = o.y - 24 + Math.sin(b.a) * R * 0.5;
    while (b.hit < D.hits && b.ht >= b.hit * D.hitGap) { strike(E, g, h, b.src, o, D.mul); b.hit++; }
    if (b.hit < D.hits) return true;
    const e = s.emb.find((q) => q.o === o);                         // 다 벤 꽃잎은 박힌다
    if (e) e.n++; else s.emb.push({ o, n: 1 });
    return false;
  });
  s.emb = s.emb.filter((e) => live(e.o));
  if (s.re.frPetal > 0 && (s.re.frPetal -= dt) <= 0) petalBreak(E, g, h);   // 창이 끝나면 저절로 깨진다
}
function petalBreak(E, g, h) {
  const s = st(h), D = RS.frPetal, big = s.petalAz;
  const src = makeSrc(E, h, "frPetal");                              // 깨지는 피해는 다시 누른 때의 온도
  s.re.frPetal = 0; s.pts = [];
  for (const e of s.emb) {
    if (!E.alive(g, h, e.o, src.map)) continue;
    const x = e.o.x, y = e.o.y;
    strike(E, g, h, src, e.o, D.shatterMul * e.n, "shatter");
    if (big) for (const o of foes(E, g, h, x, y, D.azR, src.map)) strike(E, g, h, src, o, D.azMul, "shatter");
    addRem(E, g, h, x, y, Math.ceil(e.n / 3));
    E.fx(g, h.map, { kind: "sk_dc_petalboom", x, y, n: e.n, az: +!!big, r: big ? D.azR : 60, pi: h.pi, t: big ? 0.9 : 0.55, life: big ? 0.9 : 0.55, snd: "lvCallBurst" });
  }
  s.emb = [];
}

/* 2 백화유영 — 둘레에 백매화를 피우고, 다시 누를 때마다 고른 꽃으로 순간이동하며 길 위를 벤다. 마지막에 지나온 길마다 참격이 다시 인다 */
function frBlink(E, g, h) {
  const D = RS.frBlink, s = st(h);
  if (s.blink) { blinkGo(E, g, h); return; }
  if (blocked(E, g, h, "frBlink")) return;
  const [ax, ay] = aimDir(E, g, h, D.r * 2);
  commit(E, g, h, "frBlink");
  const src = makeSrc(E, h, "frBlink"), n = az(src) ? D.azN : D.n, base = Math.atan2(ay, ax), fl = [];
  for (let i = 0; i < n; i++) {
    const a = base + (i / n) * Math.PI * 2, rr = D.r * (i % 2 ? 0.74 : 1);
    const p = ground(E, h.map, h.x + Math.cos(a) * rr, h.y + Math.sin(a) * rr * E.squash);
    if (p) fl.push({ x: p.x, y: p.y, used: 0 });
  }
  s.blink = { fl, src, segs: [] };
  s.re.frBlink = D.re;
  E.fx(g, h.map, { kind: "sk_dc_blinkopen", x: h.x, y: h.y, r: D.r, fl: fl.map((f) => [f.x, f.y]), tier: src.tier, pi: h.pi, t: 0.7, life: 0.7, snd: "lvCall" });
}
function blinkGo(E, g, h) {
  const D = RS.frBlink, s = st(h), B = s.blink;
  if (reBlocked(E, g, h) || s.acts.some((q) => q.k === "dash")) return;
  const left = B.fl.filter((f) => !f.used);
  if (!left.length) return;
  const pt = h.inputPt, dd = (f) => Math.hypot(f.x - pt[0], (f.y - pt[1]) / E.squash);
  const f = pt ? left.sort((a, b) => dd(a) - dd(b))[0] : left[0];
  f.used = 1;
  const [ux, uy, d] = unit(E, h.x, h.y, f.x, f.y), src = makeSrc(E, h, "frBlink");   // 이동마다 그때 온도
  faceAim(h, ux, uy);
  const seg = { x: h.x, y: h.y, ax: ux, ay: uy, len: d };
  B.segs.push(seg);
  for (const o of E.near(g, h, (h.x + f.x) / 2, (h.y + f.y) / 2, d / 2 + 80)) if (E.alive(g, h, o, h.map) && onSeg(E, h.x, h.y, ux, uy, 0, d, D.w, o)) strike(E, g, h, src, o, D.mul);
  E.stop(h);
  h.inv = Math.max(h.inv || 0, D.inv);
  s.acts.push({ k: "dash", t: 0, from: [h.x, h.y], p: { x: f.x, y: f.y }, move: D.move, src });
  s.acts.push({ k: "blinkIce", t: 0, x: f.x, y: f.y, src });
  if (az(B.src)) {
    s.acts.push({ k: "segEcho", t: -D.cloneAt, seg, mul: D.cloneMul, src });   // 얼음 분신이 남아 한 번 더
    E.fx(g, h.map, { kind: "sk_dc_clone", x: h.x, y: h.y, ax: ux, ay: uy, len: d, at: D.cloneAt, pi: h.pi, t: D.cloneAt + 0.45, life: D.cloneAt + 0.45 });
  }
  s.swing = { k: "frBlink", t: 0, dur: 0.3 };
  E.fx(g, h.map, { kind: "sk_dc_mist", x: h.x, y: h.y, x1: f.x, y1: f.y, move: D.move, trail: 0.3, hit: D.move, tier: src.tier, pi: h.pi, t: D.move + 0.45, life: D.move + 0.45, snd: "dash" });
  if (B.fl.every((q) => q.used)) blinkEnd(E, g, h);
}
function blinkEnd(E, g, h) {
  const s = st(h), B = s.blink, D = RS.frBlink;
  s.re.frBlink = 0; s.blink = null;
  if (!B) return;
  B.segs.forEach((seg, i) => s.acts.push({ k: "segEcho", t: -(D.move + 0.1 + D.echoGap * i), seg, mul: D.echoMul, src: B.src, line: 1 }));
}
function tickBlinkIce(E, g, h, q) {
  const D = RS.frBlink;
  if (q.t < D.move) return true;
  for (const o of foes(E, g, h, q.x, q.y, D.iceR, q.src.map)) { strike(E, g, h, q.src, o, D.iceMul); freeze(E, g, h, o, D.freeze); }
  addRem(E, g, h, q.x, q.y, 1);
  E.fx(g, q.src.map, { kind: "sk_dc_boom", x: q.x, y: q.y, r: D.iceR, tone: "ice", pi: h.pi, t: 0.5, life: 0.5 });
  return false;
}
function tickSegEcho(E, g, h, q) {
  if (q.t < 0) return true;
  const S = q.seg;
  for (const o of E.near(g, h, S.x + S.ax * S.len / 2, S.y + S.ay * S.len / 2 * E.squash, S.len / 2 + 80)) if (E.alive(g, h, o, q.src.map) && onSeg(E, S.x, S.y, S.ax, S.ay, 0, S.len, RS.frBlink.w, o)) strike(E, g, h, q.src, o, q.mul);
  if (q.line) E.fx(g, q.src.map, { kind: "sk_dc_segcut", x: S.x, y: S.y, x1: Math.round(S.x + S.ax * S.len), y1: Math.round(S.y + S.ay * S.len * E.squash), pi: h.pi, t: 0.45, life: 0.45, snd: "slash" });
  return false;
}

/* 3 천년설목 — 얼음 매화나무. 뿌리 · 떨어지는 꽃 · 다시 누르면 붕괴(끝까지 두면 절반). 절대영도 — 작은 나무 셋 */
function frTree(E, g, h) {
  const D = RS.frTree, s = st(h);
  if (s.tree) { if (!reBlocked(E, g, h)) treeFall(E, g, h, false); return; }
  if (blocked(E, g, h, "frTree")) return;
  const [x, y] = pointAt(E, g, h, D.reach), p = ground(E, h.map, x, y) || { x: h.x, y: h.y };
  commit(E, g, h, "frTree");
  const src = makeSrc(E, h, "frTree"), big = az(src);
  const mini = big ? Array.from({ length: D.azN }, (_, i) => { const a = (i / D.azN) * Math.PI * 2 + 0.5; return ground(E, h.map, p.x + Math.cos(a) * D.azD, p.y + Math.sin(a) * D.azD * E.squash); }).filter(Boolean) : [];
  s.tree = { x: p.x, y: p.y, t: 0, src, az: +big, mini, rootT: 0.5, fallT: 0.8, k: 0 };
  s.re.frTree = D.life;
  E.fx(g, h.map, { kind: "sk_dc_treerise", x: p.x, y: p.y, az: +big, mini: mini.map((m) => [m.x, m.y]), pi: h.pi, t: 0.9, life: 0.9, snd: "lvCall" });
}
function tickTree(E, g, h, dt) {
  const s = st(h), T = s.tree, D = RS.frTree;
  if (!T) return;
  if (T.src.map !== h.map) { s.tree = null; s.re.frTree = 0; return; }
  T.t += dt; s.re.frTree = Math.max(0, D.life - T.t);
  if ((T.rootT -= dt) <= 0) {                                        // 뿌리 — 가까운 적 셋을 땅에서 뚫는다
    T.rootT = D.rootGap;
    const roots = [];
    for (const o of foes(E, g, h, T.x, T.y, D.rootR, T.src.map).sort(byDist(E, T.x, T.y)).slice(0, D.rootN)) { strike(E, g, h, T.src, o, D.rootMul); roots.push([Math.round(o.x), Math.round(o.y)]); }
    for (const m of T.mini) for (const o of foes(E, g, h, m.x, m.y, D.rootR * 0.6, T.src.map).sort(byDist(E, m.x, m.y)).slice(0, 1)) { strike(E, g, h, T.src, o, D.azRootMul); roots.push([Math.round(o.x), Math.round(o.y)]); }
    if (roots.length) E.fx(g, T.src.map, { kind: "sk_dc_root", x: T.x, y: T.y, roots, pi: h.pi, t: 0.55, life: 0.55 });
  }
  if ((T.fallT -= dt) <= 0) {                                        // 만개한 꽃이 떨어진다
    T.fallT = D.fallGap; T.k++;
    const a = T.k * 2.39996, d = D.fallR * Math.sqrt((T.k * 0.618) % 1), x = Math.round(T.x + Math.cos(a) * d), y = Math.round(T.y + Math.sin(a) * d * E.squash);
    for (const o of foes(E, g, h, x, y, D.fallHit, T.src.map)) strike(E, g, h, T.src, o, D.fallMul);
    if (T.k % 2) addRem(E, g, h, x, y, 1);
    E.fx(g, T.src.map, { kind: "sk_dc_fall", x, y, r: D.fallHit, pi: h.pi, t: 0.6, life: 0.6 });
  }
  if (T.t >= D.life) treeFall(E, g, h, true);
}
function treeFall(E, g, h, auto) {
  const s = st(h), T = s.tree, D = RS.frTree;
  s.tree = null; s.re.frTree = 0;
  if (!T) return;
  const k = auto ? D.endMul : 1;
  for (const o of foes(E, g, h, T.x, T.y, D.collapseR, T.src.map)) strike(E, g, h, T.src, o, D.collapseMul * k, "collapse");
  for (const m of T.mini) {
    for (const o of foes(E, g, h, m.x, m.y, D.azCollapseR, T.src.map)) strike(E, g, h, T.src, o, D.azCollapseMul * k, "collapse");
    E.fx(g, T.src.map, { kind: "sk_dc_boom", x: m.x, y: m.y, r: D.azCollapseR, tone: "shatter", pi: h.pi, t: 0.7, life: 0.7 });
  }
  addRem(E, g, h, T.x, T.y, auto ? 2 : 4);
  E.fx(g, T.src.map, { kind: "sk_dc_treefall", x: T.x, y: T.y, r: D.collapseR, az: T.az, pi: h.pi, t: 1, life: 1, snd: "lvCallBurst" });
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, auto ? 0.2 : 0.4);
}

/* 4 빙련옥 — 끌어당김(0.6초) → 닫혀 가둠(일반 적 묶음) → 안에서 꽃잎이 자라 찌른다 → 다시 피며 깨진다. 절대영도 — 한 번 더 */
function frLotus(E, g, h) {
  const D = RS.frLotus;
  if (blocked(E, g, h, "frLotus")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, D.reach);
  commit(E, g, h, "frLotus");
  const src = makeSrc(E, h, "frLotus"), big = az(src), end = big ? D.azAt : D.boomAt;
  s.acts.push({ k: "lotus", t: 0, x, y, src, i: 0, pt: 0, closed: 0, boom: 0, two: 0, big });
  E.fx(g, h.map, { kind: "sk_dc_lotus", x, y, r: D.r, pr: D.pullR, br: D.boomR, close: D.close, boom: D.boomAt, az: +big, azAt: D.azAt, tier: src.tier, pi: h.pi, t: end + 0.6, life: end + 0.6, snd: "lvCall" });
}
function tickLotus(E, g, h, q) {
  const D = RS.frLotus;
  if (q.t < D.close) {                                               // 펼친 꽃잎이 안쪽으로 끌어당긴다
    if (q.t >= q.pt) {
      q.pt += 0.1;
      for (const o of foes(E, g, h, q.x, q.y, D.pullR, q.src.map)) if (movable(E, o)) { const [vx, vy, d] = unit(E, o.x, o.y, q.x, q.y); if (d > 24) E.cc(g, h, o, { kb: [vx, vy, Math.min(D.pull, d - 24)] }); }
    }
    return true;
  }
  if (!q.closed) { q.closed = 1; for (const o of foes(E, g, h, q.x, q.y, D.r, q.src.map)) if (movable(E, o)) E.cc(g, h, o, { bind: D.bind }); }   // 보스는 묶지 않는다
  while (q.i < D.ticks && q.t >= D.close + D.tickGap * (q.i + 1)) { for (const o of foes(E, g, h, q.x, q.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.tickMul); q.i++; }
  if (!q.boom && q.t >= D.boomAt) {
    q.boom = 1;
    for (const o of foes(E, g, h, q.x, q.y, D.boomR, q.src.map)) strike(E, g, h, q.src, o, D.boomMul, "bloom");
    addRem(E, g, h, q.x, q.y, 3);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.25);
  }
  if (q.big && !q.two && q.t >= D.azAt) {
    q.two = 1;
    for (const o of foes(E, g, h, q.x, q.y, D.boomR, q.src.map)) strike(E, g, h, q.src, o, D.azMul, "bloom");
    addRem(E, g, h, q.x, q.y, 2);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.35);
  }
  return !(q.boom && (!q.big || q.two));
}

/* R 설화신녀 — 등 뒤의 얼음 신녀(12초)가 내 평타 · 기술을 따라 벤다. 벤 자리에 얼음꽃, 다음 베기 때 터진다. 다시 누르면 검을 꽂아 앞으로 꽃을 피운다 */
function frGoddess(E, g, h) {
  const D = RS.frGoddess, s = st(h);
  if (s.god) { if (!reBlocked(E, g, h)) goddessPlant(E, g, h); return; }
  if (blocked(E, g, h, "frGoddess")) return;
  commit(E, g, h, "frGoddess");
  const src = makeSrc(E, h, "frGoddess");
  s.god = { t: 0, az: +az(src), fl: [], n: 0, azT: D.azGap };
  s.re.frGoddess = D.dur;
  E.fx(g, h.map, { kind: "sk_dc_godrise", x: h.x, y: h.y, az: +az(src), pi: h.pi, t: 1, life: 1, snd: "lvDepth" });
}
function godEcho(E, g, h, ax, ay, mul) {
  const s = st(h), G = s.god, D = RS.frGoddess;
  if (!G) return;
  const src = makeSrc(E, h, "frGoddess");
  for (const f of G.fl) {                                            // 지난 베기의 꽃이 이번 베기에 반응해 터진다
    for (const o of foes(E, g, h, f.x, f.y, D.flowerR, h.map)) strike(E, g, h, src, o, D.flowerMul);
    E.fx(g, h.map, { kind: "sk_dc_boom", x: f.x, y: f.y, r: D.flowerR, tone: "ice", pi: h.pi, t: 0.45, life: 0.45 });
  }
  G.fl = [];
  const hit = [];
  for (const o of E.near(g, h, h.x, h.y, D.r + 60)) if (E.alive(g, h, o, h.map) && inArc(E, h.x, h.y, ax, ay, o, D.r, D.arc)) { strike(E, g, h, src, o, mul); hit.push(o); }
  for (const o of hit.slice(0, D.flowerMax)) G.fl.push({ x: Math.round(o.x), y: Math.round(o.y) });
  if (hit.length) addRem(E, g, h, hit[0].x, hit[0].y, 1);
  E.fx(g, h.map, { kind: "sk_dc_godcut", x: h.x, y: h.y, ax, ay, r: D.r, side: G.n++ % 2, tier: s.tier, pi: h.pi, t: 0.42, life: 0.42 });
}
function tickGod(E, g, h, dt) {
  const s = st(h), G = s.god, D = RS.frGoddess;
  if (!G) return;
  G.t += dt; s.re.frGoddess = Math.max(0, D.dur - G.t);
  if (G.t >= D.dur) { s.god = null; s.re.frGoddess = 0; return; }
  if (G.az && (G.azT -= dt) <= 0) {                                  // 절대영도 — 눈을 뜬 신녀가 따로 벤다
    G.azT = D.azGap;
    const o = nearest(E, g, h, h.x, h.y, D.azSeek, h.map);
    if (o) { const [ax, ay] = unit(E, h.x, h.y, o.x, o.y); godEcho(E, g, h, ax, ay, D.azMul); }
  }
}
function goddessPlant(E, g, h) {
  const D = RS.frGoddess, s = st(h), [ax, ay] = aimDir(E, g, h, D.plantStep * D.plantN), src = makeSrc(E, h, "frGoddess");
  s.god = null; s.re.frGoddess = 0;
  const pts = [];
  for (let i = 0; i < D.plantN; i++) {
    const p = { x: Math.round(h.x + ax * D.plantStep * (i + 1)), y: Math.round(h.y + ay * D.plantStep * (i + 1) * E.squash) };
    E.keep(p, h.map); pts.push([p.x, p.y]);
    s.acts.push({ k: "plant", t: -(0.25 + D.plantGap * i), x: p.x, y: p.y, i, src });
  }
  E.fx(g, h.map, { kind: "sk_dc_godplant", x: h.x, y: h.y, ax, ay, pts, gap: D.plantGap, pi: h.pi, t: 0.25 + D.plantGap * D.plantN + 0.6, life: 0.25 + D.plantGap * D.plantN + 0.6, snd: "lvCallBurst" });
}
function tickPlant(E, g, h, q) {
  if (q.t < 0) return true;
  const D = RS.frGoddess;
  for (const o of foes(E, g, h, q.x, q.y, D.plantR, q.src.map)) strike(E, g, h, q.src, o, D.plantMul, "bloom");
  if (q.i % 2 === 0) addRem(E, g, h, q.x, q.y, 1);
  return false;
}

/* Z 월하빙화 — 하늘의 큰 얼음꽃을 베어 꽃잎 칼날을 떨어뜨리고, 꽃 한가운데와 함께 내리찍는다. 공중에서는 맞지 않는다. 절대영도 — 꽃 세 송이 */
function frMoonfall(E, g, h) {
  const D = RS.frMoonfall;
  if (blocked(E, g, h, "frMoonfall")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, D.reach), p = ground(E, h.map, x, y) || { x: h.x, y: h.y };
  const src = makeSrc(E, h, "frMoonfall"), big = az(src);
  commit(E, g, h, "frMoonfall", big ? D.azLock : D.lock);
  E.stop(h);
  const bl = Array.from({ length: D.blades }, (_, i) => {
    const a = i * 2.39996 + s.seq, d = D.bladeSpread * Math.sqrt((i + 0.5) / D.blades);
    return { x: Math.round(p.x + Math.cos(a) * d), y: Math.round(p.y + Math.sin(a) * d * E.squash), at: D.bladeFrom + D.bladeGap * i };
  });
  const [ux, uy] = unit(E, h.x, h.y, p.x, p.y);
  const side = big ? [-1, 1].map((k) => ground(E, h.map, p.x - uy * D.azSide * k, p.y + ux * D.azSide * k * E.squash)).filter(Boolean) : [];
  s.acts.push({ k: "moonfall", t: 0, from: [h.x, h.y], p, bl, i: 0, land: 0, rise: 0, side, si: 0, src });
  const end = big && side.length ? D.azAt[side.length - 1] : D.riseAt;
  E.fx(g, h.map, { kind: "sk_dc_moonfall", x: p.x, y: p.y, hx: h.x, hy: h.y, bl, side: side.map((q) => [q.x, q.y]), rise: D.rise, land: D.land, riseAt: D.riseAt, azAt: D.azAt,
    r: D.landR, rr: D.riseR, ar: D.azR, tier: src.tier, pi: h.pi, t: end + 0.7, life: end + 0.7, snd: "dash" });
}
function tickMoonfall(E, g, h, q) {
  const D = RS.frMoonfall;
  if (!q.land) h.inv = Math.max(h.inv || 0, Math.min(0.2, D.land - q.t + 0.02));   // 공중
  while (q.i < q.bl.length && q.t >= q.bl[q.i].at) {
    const b = q.bl[q.i++];
    for (const o of foes(E, g, h, b.x, b.y, D.bladeR, q.src.map)) strike(E, g, h, q.src, o, D.bladeMul);
    if (q.i % 2) addRem(E, g, h, b.x, b.y, 1);
  }
  if (!q.land && q.t >= D.land) {
    q.land = 1;
    if (E.open(q.p.x, q.p.y, h.map)) { h.x = q.p.x; h.y = q.p.y; }
    for (const o of foes(E, g, h, q.p.x, q.p.y, D.landR, q.src.map)) strike(E, g, h, q.src, o, D.landMul, "shatter");
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.4);
  }
  if (!q.rise && q.t >= D.riseAt) {
    q.rise = 1;
    for (const o of foes(E, g, h, q.p.x, q.p.y, D.riseR, q.src.map)) { strike(E, g, h, q.src, o, D.riseMul, "bloom"); freeze(E, g, h, o, D.freeze); }
    addRem(E, g, h, q.p.x, q.p.y, 2);
  }
  while (q.si < q.side.length && q.t >= D.azAt[q.si]) {
    const c = q.side[q.si++];
    for (const o of foes(E, g, h, c.x, c.y, D.azR, q.src.map)) strike(E, g, h, q.src, o, D.azMul, "bloom");
    addRem(E, g, h, c.x, c.y, 2);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.35);
  }
  return !(q.rise && q.si >= q.side.length);
}

/* F 화경전생 — 1초 동안 몸이 얼음 결정. 그 사이 직접 공격을 받으면(방향 상관없이) 몸이 깨지고 공격자 뒤에서 피어나 반격한다.
   맞지 않아도 다시 누르면 포인터 쪽으로 옮겨 간다. s.mirror 꼴은 획득 루트(3 · 5막 「받아쳤다」)가 읽는다 */
function frRebirth(E, g, h) {
  const D = RS.frRebirth, s = st(h);
  if (s.mirror && !s.mirror.ok) { if (!reBlocked(E, g, h)) rebirthMove(E, g, h); return; }
  if (blocked(E, g, h, "frRebirth")) return;
  const [ax, ay] = aimDir(E, g, h, 300);
  commit(E, g, h, "frRebirth", D.win, D.win);
  E.stop(h);
  s.mirror = { t: 0, win: D.win, all: true, ax, ay, ok: null, src: makeSrc(E, h, "frRebirth") };
  s.re.frRebirth = D.win;
}
function rebirthMove(E, g, h) {
  const s = st(h), D = RS.frRebirth, [x, y] = pointAt(E, g, h, D.blink), p = { x, y };
  if (Math.hypot(x - h.x, (y - h.y) / E.squash) < 8 || !E.open(x, y, h.map)) return no(E, g, h, "이동할 수 없습니다");
  s.mirror = null; s.re.frRebirth = 0; s.lock = 0; s.still = 0;
  addRem(E, g, h, h.x, h.y, 1);
  h.inv = Math.max(h.inv || 0, 0.15);
  s.acts.push({ k: "dash", t: 0, from: [h.x, h.y], p, move: 0.12, src: makeSrc(E, h, "frRebirth") });
  E.fx(g, h.map, { kind: "sk_dc_mist", x: h.x, y: h.y, x1: x, y1: y, move: 0.12, trail: 0.3, hit: 0.12, tier: s.tier, pi: h.pi, t: 0.55, life: 0.55, snd: "dash" });
}
// 피격 — 결정 안이면 그 한 번을 막는다. 공격 주체가 없는 피해(장판 · 지속 피해 · 체온 소모)는 막지 않는다
export function dancerGuard(h, source) {
  const s = h && h.dc, M = s && s.mirror;
  if (!M || M.ok || M.t >= M.win || !frostOn(h) || !source || source.drain) return false;
  const att = source.hero || (source.type ? source : null) || (source.sbHit ? { x: source.x, y: source.y, sb: 1 } : null);
  if (!att || !Number.isFinite(att.x)) return false;
  M.ok = { att, T: M.t };
  return true;
}
function tickMirror(E, g, h, dt) {
  const s = st(h), M = s.mirror, D = RS.frRebirth;
  if (!M) return;
  M.t += dt; s.re.frRebirth = M.ok ? 0 : Math.max(0, M.win - M.t);
  if (M.src.map !== h.map) { s.mirror = null; return; }
  const o = M.ok && M.ok.att, real = o && (o.type || (!o.sb && o.loaded));
  if (M.ok && !M.hit) {                                             // 성공 — 본체가 꽃으로 깨지고 공격자 뒤 백매화에서 나온다
    M.hit = 1; s.lock = 0; s.still = 0;
    const from = [h.x, h.y], [ux, uy] = unit(E, h.x, h.y, o.x, o.y);
    const p = { x: Math.round(o.x + ux * D.back), y: Math.round(o.y + uy * D.back * E.squash) };
    E.keep(p, h.map);
    if (E.open(p.x, p.y, h.map)) { h.x = p.x; h.y = p.y; faceAim(h, -ux, -uy); }
    h.inv = Math.max(h.inv || 0, D.at + 0.1);
    addRem(E, g, h, from[0], from[1], 2);
    if (real && E.alive(g, h, o, M.src.map)) for (let i = 0; i < D.petals; i++) strike(E, g, h, M.src, o, D.petalMul);   // 깨진 꽃잎이 공격자를 쫓는다
    E.fx(g, h.map, { kind: "sk_dc_rebirth", x: from[0], y: from[1], x1: h.x, y1: h.y, tx: o.x, ty: o.y, at: D.at, az: +az(M.src), n: D.azN, pi: h.pi, t: D.at + 0.55, life: D.at + 0.55, snd: "slash" });
  }
  if (M.hit && M.t >= M.ok.T + D.at) {                              // 뒤에서 발도
    if (real && E.alive(g, h, o, M.src.map)) {
      strike(E, g, h, M.src, o, D.mul, "counter");
      if (az(M.src)) for (let i = 0; i < D.azN; i++) strike(E, g, h, M.src, o, D.azMul, "counter");
    }
    s.mirror = null;
    return;
  }
  if (!M.ok && M.t >= M.win) s.mirror = null;                       // 실패 — 조용히 녹는다
}

/* H 낙화귀원 — 잔재를 모두 거둬 길 위 적을 뚫고, 꽃봉오리가 피며 냉기를 뿜는다. 36.5℃ 로 돌아오고 냉각으로 잃은 체력 일부를 되찾는다 */
function frRecall(E, g, h) {
  const D = RS.frRecall;
  if (blocked(E, g, h, "frRecall")) return;
  const s = st(h);
  commit(E, g, h, "frRecall");
  E.stop(h);
  const src = makeSrc(E, h, "frRecall"), pts = s.rem.map((r) => [r.x, r.y]), inUlt = s.ult > 0;
  s.rem = [];
  s.acts.push({ k: "recall", t: 0, x: h.x, y: h.y, pts, cnt: new Map(), flown: 0, bloom: 0, src, big: az(src) && !inUlt, inUlt });
  s.swing = { k: "frRecall", t: 0, dur: D.lock };
  E.fx(g, h.map, { kind: "sk_dc_recall", x: h.x, y: h.y, pts, fly: D.fly, at: D.bloomAt, r: D.r, az: +(az(src) && !inUlt), tier: src.tier, pi: h.pi, t: D.bloomAt + 0.7, life: D.bloomAt + 0.7, snd: "lvCall" });
}
function tickRecall(E, g, h, q) {
  const D = RS.frRecall, s = st(h);
  if (!q.flown && q.t >= D.fly) {                                    // 날아온 꽃잎이 지나온 길의 적을 뚫는다(한 적에 여섯 장까지)
    q.flown = 1;
    for (const [px, py] of q.pts) {
      const [ux, uy, d] = unit(E, px, py, q.x, q.y);
      for (const o of E.near(g, h, (px + q.x) / 2, (py + q.y) / 2, d / 2 + 60)) {
        if (!E.alive(g, h, o, q.src.map) || !onSeg(E, px, py, ux, uy, 0, d, D.w, o)) continue;
        const n = q.cnt.get(o) || 0;
        if (n >= D.perFoe) continue;
        q.cnt.set(o, n + 1); strike(E, g, h, q.src, o, D.passMul);
      }
    }
  }
  if (q.bloom || q.t < D.bloomAt) return !q.bloom;
  q.bloom = 1;
  const n = q.pts.length;
  for (const o of foes(E, g, h, q.x, q.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.mul + D.perRem * n, "bloom");
  if (q.big) for (const o of foes(E, g, h, q.x, q.y, D.azR, q.src.map)) strike(E, g, h, q.src, o, D.azMul, "shatter");
  if (!q.inUlt) {                                                    // 만화동천 중에는 체온 · 체력을 되돌리지 않는다
    s.pend = null;
    if (s.tier !== 0) setTier(E, g, h, 0);
    const back = Math.round(s.drained * Math.min(D.healMax, D.heal + D.healPer * n));
    s.drained = 0;
    if (back > 0 && h.hp < h.max) { h.hp = Math.min(h.max, h.hp + back); E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `+${back}`, color: FRC, who: h.pi, t: 0.9, life: 0.9 }); }
  }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.3);
  return false;
}

/* G 만화동천 — 1.2초 개방 → 절대영도에 묶인 채 칠 때마다 꽃이 자란다 → 다시 누르면 1.2초 납도 뒤 종화. 체력이 먼저 다하면 그대로 쓰러진다 */
function frUlt(E, g, h) {
  const D = RS.frUlt, s = st(h);
  if (s.ult > 0) { if (!s.ultEnd && !reBlocked(E, g, h)) ultSheathe(E, g, h); return; }
  if (blocked(E, g, h, "frUlt")) return;
  commit(E, g, h, "frUlt", D.cast, D.cast);
  s.ultCast = D.cast; s.pend = null;
  E.fx(g, h.map, { kind: "sk_dc_ultopen", x: h.x, y: h.y, r: D.openR, at: D.cast, pi: h.pi, t: D.cast + 0.9, life: D.cast + 0.9, snd: "lvDepth" });
}
function ultOpen(E, g, h) {
  const D = RS.frUlt, s = st(h);
  setTier(E, g, h, FR_AZ);                                           // 체온이 강제로 절대영도
  const src = makeSrc(E, h, "frUlt", "ult");
  for (const o of foes(E, g, h, h.x, h.y, D.openR, h.map)) strike(E, g, h, src, o, D.openMul);   // 개방 피해는 꽃을 키우지 않는다(아직 펼치기 전)
  s.pend = null; s.ult = 0.001; s.ultEnd = 0; s.bloom = 0; s.wb = [];
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.35);
}
function ultSheathe(E, g, h) {
  const D = RS.frUlt, s = st(h);
  s.ultEnd = D.endLock; s.lock = D.endLock; s.still = D.endLock; s.lockK = "frUlt"; s.acts = s.acts.filter((q) => q.k !== "dash");
  s.swing = { k: "frUlt", t: 0, dur: D.endLock };
  E.fx(g, h.map, { kind: "sk_dc_ultend", x: h.x, y: h.y, r: D.endR, at: D.endLock, wb: s.wb.slice(), rem: s.rem.map((r) => [r.x, r.y]), pi: h.pi, t: D.endLock + 1.1, life: D.endLock + 1.1, snd: "lvCall" });
}
function ultFinal(E, g, h) {
  const D = RS.frUlt, s = st(h), n = Math.min(D.bloomMax, s.bloom), r = s.rem.length;
  const src = makeSrc(E, h, "frUlt", "ult");
  s.rem = []; s.ult = 0; s.ultEnd = 0; s.bloom = 0; s.wb = [];          // 끝을 먼저 세워 종화 피해가 꽃을 다시 키우지 않게
  for (const o of foes(E, g, h, h.x, h.y, D.endR, h.map)) strike(E, g, h, src, o, D.endMul + D.perBloom * n + D.perRem * r, "final");
  setTier(E, g, h, 0);
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, 0.7);
}
function tickUlt(E, g, h, dt) {
  const s = st(h);
  if (s.ultCast > 0) { s.ultCast -= dt; if (s.ultCast <= 0) { s.ultCast = 0; ultOpen(E, g, h); } return; }
  if (!(s.ult > 0)) return;
  s.ult += dt;
  if (s.ultEnd > 0 && (s.ultEnd -= dt) <= 0) ultFinal(E, g, h);
}

/* X 일섬설야(월백) — 0.45~0.65초 지정 방향으로 관통 돌진(이때만 공격 무시) · 0.65초 길 위 적 확정 · 2초에 참격 묶음 + 파쇄(대상당 한 번씩) · 길에 잔재 */
function frWeapon(E, g, h) {
  const D = RS.frWeapon;
  if (blocked(E, g, h, "frWeapon")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, D.len), len = wallCut(E, h, ax, ay, D.len);
  commit(E, g, h, "frWeapon");
  E.stop(h);
  const src = makeSrc(E, h, "frWeapon", "ult"), w = D.w;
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
  const k = Math.min(D.rem, Math.ceil(TI[q.src.tier].cuts / 4));     // 잘린 꽃잎이 길에 남는다
  for (let i = 0; i < k; i++) { const u = (i + 0.5) / k; addRem(E, g, h, q.x + (q.p.x - q.x) * u, q.y + (q.p.y - q.y) * u, 1); }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, q.src.tier >= 6 ? 0.45 : 0.25);
  return false;
}

/* 체온 — op "temp", tier 0~7 정수만. 전환 뒤 1초 · 기술 중에는 마지막 한 개만 예약. 같은 온도를 누르면 다른 예약만 지운다. 만화동천 중에는 못 바꾼다 */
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
  if (s.ult > 0 || s.ultCast > 0) return void no(E, g, h, "만화동천 중에는 체온을 바꿀 수 없습니다", WARN);
  if (t === s.tier) { s.pend = null; return; }
  if (s.sw > 0 || s.lock > 0) { s.pend = t; return; }
  setTier(E, g, h, t);
}

/* ── 입력 ── */
const USE = { flButterfly, flCrescent, flSeed, flWhirl, flBurn, flPhoenix, flStep, flAvatar, flWeapon,
  frPetal, frBlink, frTree, frLotus, frGoddess, frMoonfall, frRebirth, frRecall, frUlt, frWeapon };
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
  fanThrow: tickFanThrow, iai: tickIai, blinkIce: tickBlinkIce, segEcho: tickSegEcho, lotus: tickLotus, plant: tickPlant, moonfall: tickMoonfall, recall: tickRecall };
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
  // 변신 — 010 화신강림: 발동(0.8초) → 지속 12초. 011 만화동천: 개방 → 다시 누를 때까지(tickUlt)
  if (s.job === FROST_ID) tickUlt(E, g, h, dt);
  else if (s.ultCast > 0) {
    s.ultCast -= dt;
    if (s.ultCast <= 0) { s.ultCast = 0; s.ult = FS.flAvatar.dur; s.walk = 0; s.last = [h.x, h.y]; E.fx(g, h.map, { kind: "sk_dc_ring", x: h.x, y: h.y, r: 180, tone: "fireOpen", pi: h.pi, t: 0.7, life: 0.7, snd: "lvCallBurst" }); }
  } else if (s.ult > 0) {
    walkSeed(E, g, h, s);
    s.ult -= dt;
    if (s.ult <= 0) {
      s.ult = 0;
      if (burnNow(E, g, h, true)) E.fx(g, h.map, { kind: "sk_dc_close", x: h.x, y: h.y, pi: h.pi, t: 0.35, life: 0.35, snd: "slash" });   // 종료 자동 소각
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
  } else {                                                           // 011 — 결정 · 꽃잎 · 나무 · 신녀 · 다시 누르기 창 · 잔재 수명
    tickMirror(E, g, h, dt); tickPetals(E, g, h, dt); tickTree(E, g, h, dt); tickGod(E, g, h, dt);
    if (s.blink && (s.re.frBlink -= dt) <= 0) blinkEnd(E, g, h);
    s.rem = s.rem.filter((r) => (r.t += dt) < REM.life);
  }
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
  if (E.safe(h)) { s.tier = 0; s.pend = null; s.carry = 0; s.sw = 0; s.hpPrev = h.hp; s.ult = 0; s.ultEnd = 0; s.ultCast = 0; s.drained = 0; return; }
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
    if (n > 0) { s.drained += n; E.drain(g, h, n); }               // 낙화귀원이 되찾는 몫은 냉각으로 잃은 체력만                                     // 방어 · 보호막 · 회피 · 무적으로 막지 못한다. 0 이면 실제 사망
    if (h.down > 0) { s.hpPrev = null; return; }
  } else if (s.tier === 0 && s.idle >= FR_REGEN.wait && h.hp < h.max) h.hp = Math.min(h.max, h.hp + h.max * FR_REGEN.per * dt);
  if (s.pend != null && s.sw <= 0 && s.lock <= 0 && s.ultCast <= 0 && !(s.ult > 0)) setTier(E, g, h, s.pend);
}
// 쓰러짐 — 꽃 · 진행 중인 기술 · 변신 · 예약 · 거울을 지우고 대기 시간은 남긴다. 부활하면 36.5℃
export function dancerDown(E, g, h) {
  const s = h.dc;
  if (!s) return;
  s.acts = []; s.bfs = []; s.fl = []; s.combo = 0; s.lock = 0; s.still = 0; s.ult = 0; s.ultCast = 0; s.mirror = null; s.pend = null; s.tier = 0; s.carry = 0; s.sw = 0; s.swing = null; s.hpPrev = null;
  s.rem = []; s.pts = []; s.emb = []; s.re = {}; s.blink = null; s.tree = null; s.god = null; s.bloom = 0; s.wb = []; s.ultEnd = 0; s.drained = 0;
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
    ult: s.ult, ultMax: job === FLAME_ID ? FS.flAvatar.dur : 0, ultCast: s.ultCast, combo: s.calm < (job === FLAME_ID ? FB.reset : RB.reset) ? s.combo : 0,
    fl: s.fl.map((f) => [f.id, f.x, f.y, Math.round(f.age * 1000)]), bf: s.bfs.map((b) => [Math.round(b.x), Math.round(b.y), b.t >= 0 ? 1 : 0]),
    tier: s.tier, pend: s.pend == null ? -1 : s.pend, sw: s.sw, surv,
    mirror: s.mirror && !s.mirror.ok ? { t: s.mirror.t, win: s.mirror.win, all: s.mirror.all, ax: s.mirror.ax, ay: s.mirror.ay } : null,
    swing: s.swing ? { k: s.swing.k, i: s.swing.i || 0, t: s.swing.t, dur: s.swing.dur } : null,
    rem: job === FROST_ID ? s.rem.length : 0, bloom: s.bloom || 0, ultEnd: s.ultEnd || 0, re: reMask(s), ob: job === FROST_ID ? frostObs(s) : [] };
}
// 011 다시 누르기 창 — 칸에 불을 켤 기술(비트: 빙화백참 1 · 백화유영 2 · 천년설목 4 · 설화신녀 8 · 화경전생 16 · 만화동천 32)
const RE_BITS = ["frPetal", "frBlink", "frTree", "frGoddess", "frRebirth", "frUlt"];
const reMask = (s) => (s.job !== FROST_ID ? 0 : RE_BITS.reduce((m, k, i) => m | ((k === "frUlt" ? s.ult > 0 && !s.ultEnd : (s.re[k] || 0) > 0) ? 1 << i : 0), 0));
export const dcReOn = (v, k) => !!(v && v.re & (1 << RE_BITS.indexOf(k))) && RE_BITS.includes(k);
/* 011 바닥 · 공중의 얼음꽃 — 그림용 [종류, x, y, 값…]. 1 잔재(나이 0.1초) · 2 나는 꽃잎(도착) · 3 박힌 꽃잎(수) · 4 백매화(지남) ·
   5 매화나무(나이, 절대영도) · 6 작은 나무(나이) · 8 신녀(나이, 절대영도) · 9 신녀 얼음꽃 · 10 만화동천 꽃 */
function frostObs(s) {
  const ob = [], R = Math.round;
  for (const r of s.rem) ob.push([1, r.x, r.y, R(r.t * 10)]);
  for (const b of s.pts) ob.push([2, R(b.x), R(b.y), b.arr ? 1 : 0]);
  for (const e of s.emb) if (live(e.o)) ob.push([3, R(e.o.x), R(e.o.y), e.n]);
  if (s.blink) for (const f of s.blink.fl) ob.push([4, f.x, f.y, f.used]);
  if (s.tree) { ob.push([5, s.tree.x, s.tree.y, r1(s.tree.t), s.tree.az]); for (const m of s.tree.mini) ob.push([6, m.x, m.y, r1(s.tree.t)]); }
  if (s.god) { ob.push([8, 0, 0, r1(s.god.t), s.god.az]); for (const f of s.god.fl) ob.push([9, f.x, f.y]); }
  for (const w of s.wb) ob.push([10, w[0], w[1]]);
  return ob;
}

/* ── 스냅샷 — 영웅 줄 76(기획서 9장 꼴을 화면 값 위주로 줄였다). 칸은 뒤에만 더한다:
   [버전 1, 직업 10|11, 직업 레벨, 대기 9칸(표 차례), 잠금 남음, 잠금 기술, 변신 남음, 변신 발동, 연타,
    010 꽃 [[id,x,y,나이ms]…] | 011 [단계, 예약(−1 없음), 전환 남음, 생존 예상초, 잔재 수, 만화동천 꽃, 다시 누르기 비트, 종화 납도 남음], 거울 [t, 창, 전 방향, ax, ay] | 0, 휘두름 [기술, 타, t, 길이] | 0,
    011 얼음꽃 [[종류,x,y,값…]…] | 0(12월 19일 개편)] */
export function packDancer(h) {
  if (!h || h.dcv || !dancerOn(h)) return 0;
  const v = dancerView(h), D = SK(v.job), M = v.mirror, W = v.swing;
  return [1, v.job === FLAME_ID ? 10 : 11, v.lv, Object.keys(D).map((k) => r1(v.cd[k])), r1(v.lock), v.lockK || "", r1(v.ult), r1(v.ultCast), v.combo,
    v.job === FLAME_ID ? v.fl : [v.tier, v.pend, r1(v.sw), r1(v.surv), v.rem, v.bloom, v.re, r1(v.ultEnd)], M ? [r1(M.t), r1(M.win), M.all ? 1 : 0, r1(M.ax), r1(M.ay)] : 0, W ? [W.k, W.i, r1(W.t), r1(W.dur)] : 0,
    v.job === FROST_ID && v.ob.length ? v.ob : 0];
}
export function applyDancer(h, a) {
  if (!Array.isArray(a) || a[0] !== 1 || (a[1] !== 10 && a[1] !== 11)) { h.dcv = null; return; }   // 누락 · 0 · 모르는 버전 — 표시 상태를 지운다
  const job = a[1] === 10 ? FLAME_ID : FROST_ID, D = SK(job), keys = Object.keys(D), cd = Array.isArray(a[3]) ? a[3] : [];
  const T = job === FROST_ID && Array.isArray(a[9]) ? a[9] : [0, -1, 0, 0], M = a[10], W = a[11];
  h.dcv = { job, lv: +a[2] || 1, cd: Object.fromEntries(keys.map((k, i) => [k, +cd[i] || 0])), cdMax: Object.fromEntries(keys.map((k) => [k, D[k].cd])),
    lock: +a[4] || 0, lockK: String(a[5] || ""), ult: +a[6] || 0, ultMax: job === FLAME_ID ? FS.flAvatar.dur : 0, ultCast: +a[7] || 0, combo: +a[8] || 0,
    fl: job === FLAME_ID && Array.isArray(a[9]) ? a[9].filter(Array.isArray) : [], bf: [],
    tier: Math.max(0, Math.min(TI.length - 1, +T[0] || 0)), pend: Number.isInteger(T[1]) ? T[1] : -1, sw: +T[2] || 0, surv: +T[3] || 0,
    mirror: Array.isArray(M) ? { t: +M[0] || 0, win: +M[1] || 0, all: !!M[2], ax: +M[3] || 0, ay: +M[4] || 0 } : null,
    swing: Array.isArray(W) ? { k: String(W[0]), i: +W[1] || 0, t: +W[2] || 0, dur: +W[3] || 0.3 } : null,
    rem: +T[4] || 0, bloom: +T[5] || 0, re: +T[6] || 0, ultEnd: +T[7] || 0, ob: Array.isArray(a[12]) ? a[12].filter(Array.isArray).slice(0, 120) : [] };
}
export const DANCER_NAME_OF = { [FLAME_ID]: FLAME_NAME, [FROST_ID]: FROST_NAME };
