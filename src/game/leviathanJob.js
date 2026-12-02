/* ── 히든 직업 Leviathan 007(레비아탄) 판정 — 물살 베기 3연타와 스킬 10종(격자 연습장에만) ─────────────
   수치는 leviathanData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx)과 leviathanView 값만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다. 한 스킬의 모든 타격은 그 스킬의 시전 객체를 함께 쓴다.
   기획서 판정 규칙:
   - 지점형은 시전 때 자리를 고정하고, 각 타격 순간 범위 안의 적이 맞는다. 밀치기 · 끌어당기기 · 돌진은 막힌 곳에서 멈춘다.
   - 1 은 유효한 적이 있어야 쓴다. 맞는 순간 대상이 사라졌거나 사거리 밖이면 빗나간다.
   - Z 는 시전 자리 · 방향에 고정. 0.45초에 적의 중심이 끝 1.4 구간이면 570%, 아니면 350% — 한 번만.
   - 보스 · 사람(결투 · 사냥터 PvP)은 밀치기 · 끌어당기기 · 띄우기 없음. 3 의 둔화는 보스 없음 · 사람은 20% 0.8초.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "leviathan", jobs: { leviathan: { lv } }, version: 1 }. 직업 레벨 · 연마는 기획서에 없어 두지 않았다.
   싸우는 동안의 상태 h.lev — 대기 · 연타 차례 · 진행 중인 스킬 · 회피 시간. 저장하지 않는다(스냅샷에도 아직 없다 — 연습장 전용).
   E(엔진, rpg.js leviathanEngine): engineerEngine 것(keep · open) + stop · pull(일반 몹 끌어당기기) */
import { faceAim } from './faceDir.js';
import { LEVIATHAN as LV, LEVIATHAN_ID, LV_SLASH as SL, LV_CHASE as CH, LV_TAIL as TL, LV_SIEGE as SG, LV_CALL as CA, LV_BREACH as BR,
  LV_AVATAR as AV, LV_DIVE as DV, LV_HUNT as HU, LV_GEYSER as GE, LV_TIDE as TI, LV_SKILLS } from "./leviathanData.js";

const r2 = (v) => Math.round(v * 100) / 100;
const TEXT = "#DDF2F0", DIM = "#c9d6d0", WARN = "#f0dcb4", AQUA = "#8FE3E0";

// 이 직업인가 — 가방 값으로만 본다. LEVIATHAN.live 가 false 면 격자 연습장 맵에서만 켜진다
export const leviathanOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === LEVIATHAN_ID && h.bag.hj.jobs && h.bag.hj.jobs[LEVIATHAN_ID] && (LV.live || h.map === "sandbox"));
export const leviathanLook = (h) => !!(h && (h.levv || leviathanOn(h)));

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다(한 번에 하나). 든 무기는 내려놓는다 */
export function unlockLeviathan(h) {
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  h.bag.hj = { active: LEVIATHAN_ID, jobs: { ...old, [LEVIATHAN_ID]: { lv: 1 } }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.il = null; h.wy = null;
  if (h.bag.bd && h.bag.bd.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null;
  h.bag.e = 0;
  h.lev = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 싸우는 동안의 상태 h.lev ───────────────────────── */
const NO_CD = Object.fromEntries(Object.keys(LV_SKILLS).map((k) => [k, 0]));
function st(h) {
  return h.lev || (h.lev = { cd: { ...NO_CD }, combo: 0, calm: 9, acts: [], dodge: 0, q: 0 });
}
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = DIM) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text, color = TEXT) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color, who: h.pi, t: 0.7, life: 0.7 });
const keyOf = (o) => (o.type ? `m${o.id}` : `h${o.pi}`);
const find = (g, k) => (k[0] === "m" ? g.mobs.find((m) => String(m.id) === k.slice(1)) : g.heroes[Number(k.slice(1))]);
const isHero = (o) => !o.type;
const movable = (E, o) => !isHero(o) && !E.boss(o) && o.type !== "dummy";   // 밀치기 · 끌어당기기 · 띄우기를 받는 일반 몹

// 막힌 곳까지의 거리 — 물날 · 돌진 · 지점이 벽 너머로 가지 않는다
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
// 곧은 띠(폭 w) 안의 대상 — 몸 중심의 앞뒤 거리 along 도 같이 준다(Z 턱 끝)
function band(E, g, h, x0, y0, ax, ay, len, w, map, back = 0) {
  const out = [];
  for (const o of E.near(g, h, x0, y0, len + 60)) {
    if (!E.alive(g, h, o, map)) continue;
    const dx = o.x - x0, dy = (o.y - y0) / E.squash, along = dx * ax + dy * ay;
    if (along >= -10 - back && along <= len + 10 && Math.abs(dx * ay - dy * ax) <= w / 2 + (o.rad || 16) * 0.5) out.push({ o, along });
  }
  return out;
}
// 부채꼴(반각 half) 안의 대상
function cone(E, g, h, x0, y0, ax, ay, len, half, map) {
  return E.near(g, h, x0, y0, len + 60).filter((o) => {
    if (!E.alive(g, h, o, map)) return false;
    const dx = o.x - x0, dy = (o.y - y0) / E.squash, d = Math.hypot(dx, dy);
    if (d - (o.rad || 16) * 0.5 > len) return false;
    if (d < 20) return true;
    return Math.acos(Math.max(-1, Math.min(1, (dx * ax + dy * ay) / d))) <= half + Math.atan2((o.rad || 16) * 0.5, d);
  });
}
// 지점 스킬이 떨어질 자리 — 포인터 자리(reach 밖이면 reach 로) · 없으면 가까운 적 · 없으면 보는 쪽 reach 의 절반
function pointAt(E, g, h, reach) {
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

/* 한 대 — src = { cast, base, basic, map } */
function strike(E, g, h, src, o, mul) {
  const prev = h.cast; h.cast = src.cast;
  try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * mul); } finally { h.cast = prev; }
}
const makeSrc = (E, h, sid) => ({ cast: E.cast(h, sid || "lv"), base: E.base(h), map: h.map });

function blocked(E, g, h, sk) {
  const s = st(h), D = LV_SKILLS[sk];
  if (h.down > 0 || E.locked(h)) return true;
  const w = E.fight(h);
  if (w) { if (w !== "-") no(E, g, h, w); return true; }
  if (s.cd[sk] > 0) { no(E, g, h, `${D.name} ${Math.ceil(s.cd[sk])}초`, WARN); return true; }
  return false;
}
const start = (s, sk, D) => { s.cd[sk] = D.cd; };

/* ── SPACE 물살 베기 — 3연타. 1.25초 넘게 끊기면 1타로 돌아간다 ── */
export function leviathanBasic(E, g, h, force) {
  if (!leviathanOn(h)) return false;
  const s = st(h);
  if (h.down > 0 || E.locked(h)) return false;
  const o = nearest(E, g, h, h.x, h.y, SL.len + 40, h.map);
  if (!o && !force) return false;
  let ax, ay;
  if (o) { const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1; ax = dx / d; ay = dy / d; }
  else [ax, ay] = E.face(h);
  faceAim(h, ax, ay);
  if (s.calm >= SL.reset) s.combo = 0;
  const i = s.combo;
  s.combo = (i + 1) % 3; s.calm = 0;
  const len = wallCut(E, h, ax, ay, SL.len);
  s.acts.push({ k: "slash", t: 0, x: h.x, y: h.y, ax, ay, len, i, src: { ...makeSrc(E, h, "basic"), basic: 1 } });
  h.swing = i === 2 ? 0.4 : 0.3;                       // 몸 기울이기(rpgArt heroMotion)
  const life = SL.wind + 0.45;                         // 연출 길이 — 맞은 뒤 물보라 · 잔상이 사라질 때까지(판정과 상관없음)
  E.fx(g, h.map, { kind: "sk_lv_slash", x: Math.round(h.x), y: Math.round(h.y), ax: r2(ax), ay: r2(ay), len: Math.round(len), w: SL.w[i], i, d: SL.wind, pi: h.pi, t: life, life, snd: i === 2 ? "lvBite" : "lvSlash" });
  return true;
}
function tickSlash(E, g, h, q) {
  if (q.t < SL.wind) return true;
  for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, SL.w[q.i], q.src.map)) strike(E, g, h, q.src, o, SL.mul[q.i]);
  return false;
}

/* ── 1 등지느러미 추격 — 적 하나. 0.35초에 아직 있고 사거리 안이면 문다 ── */
function chaseUse(E, g, h) {
  if (blocked(E, g, h, "chase")) return;
  const s = st(h);
  let o = null;
  if (h.inputPt) o = nearest(E, g, h, h.inputPt[0], h.inputPt[1], 90, h.map);   // 포인터 가까운 적을 먼저
  if (o && sq(E, h.x, h.y, o) - (o.rad || 16) * 0.5 > CH.range) o = null;
  if (!o) o = nearest(E, g, h, h.x, h.y, CH.range, h.map);
  if (!o) return void no(E, g, h, "쫓을 대상이 없습니다", WARN);
  start(s, "chase", CH);
  const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1;
  faceAim(h, dx / d, dy / d);
  s.acts.push({ k: "chase", t: 0, x: h.x, y: h.y, o: keyOf(o), src: makeSrc(E, h) });
  h.swing = 0.3;
  const life = CH.hit + CH.tail;
  E.fx(g, h.map, { kind: "sk_lv_chase", x: Math.round(h.x), y: Math.round(h.y), x1: Math.round(o.x), y1: Math.round(o.y), ref: keyOf(o), hit: CH.hit, pi: h.pi, t: life, life, snd: "lvFin" });
  call(E, g, h, CH.name);
}
function tickChase(E, g, h, q) {
  if (q.t < CH.hit) return true;
  const o = find(g, q.o);
  const ok = o && E.alive(g, h, o, q.src.map) && sq(E, h.x, h.y, o) - (o.rad || 16) * 0.5 <= CH.range;
  if (ok) {
    strike(E, g, h, q.src, o, CH.mul);
    E.fx(g, q.src.map, { kind: "sk_lv_bite", x: Math.round(o.x), y: Math.round(o.y), dir: o.x < h.x ? -1 : 1, pi: h.pi, t: 0.45, life: 0.45, snd: "lvBite" });
  } else E.fx(g, q.src.map, { kind: "sk_lv_sink", x: Math.round(o ? o.x : h.x), y: Math.round(o ? o.y : h.y), pi: h.pi, t: 0.4, life: 0.4 });   // 빗나감 — 등지느러미가 가라앉는다
  return false;
}

/* ── 2 고래의 꼬리 — 앞 부채꼴 110°. 0.30초에 치고 일반 몹은 시전 방향으로 밀린다 ── */
function tailUse(E, g, h) {
  if (blocked(E, g, h, "tail")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, TL.len);
  start(s, "tail", TL);
  s.acts.push({ k: "tail", t: 0, x: h.x, y: h.y, ax, ay, src: makeSrc(E, h) });
  h.swing = 0.4;
  const life = TL.hit + TL.tail;
  E.fx(g, h.map, { kind: "sk_lv_tail", x: Math.round(h.x), y: Math.round(h.y), ax: r2(ax), ay: r2(ay), len: TL.len, arc: TL.arc, hit: TL.hit, pi: h.pi, t: life, life, snd: "lvTail" });
  call(E, g, h, TL.name);
}
function tickTail(E, g, h, q) {
  if (q.t < TL.hit) return true;
  for (const o of cone(E, g, h, q.x, q.y, q.ax, q.ay, TL.len, (TL.arc / 2) * Math.PI / 180, q.src.map)) {
    strike(E, g, h, q.src, o, TL.mul);
    if (movable(E, o)) {                                 // 시전 방향으로 밀어낸다 — 막힌 곳 앞에서 멈춘다
      const d = Math.max(0, Math.min(TL.kb, wallCut(E, h, q.ax, q.ay, TL.kb, o.x, o.y) - (o.rad || 16) * 0.5));
      if (d > 1) E.cc(g, h, o, { kb: [q.ax, q.ay, d] });
    }
  }
  g.shake = Math.max(g.shake || 0, 0.08);
  return false;
}

/* ── 3 이빨의 포위 — 지점 고정. 0.25 · 0.75 두 번. 첫 타격에 둔화 ── */
function siegeUse(E, g, h) {
  if (blocked(E, g, h, "siege")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, SG.reach);
  start(s, "siege", SG);
  s.acts.push({ k: "siege", t: 0, x, y, i: 0, src: makeSrc(E, h) });
  h.swing = 0.3;
  const life = SG.hits[1] + SG.tail;
  E.fx(g, h.map, { kind: "sk_lv_pool", x, y, r: SG.r, pi: h.pi, t: life, life });
  E.fx(g, h.map, { kind: "sk_lv_siege", x, y, r: SG.r, hits: SG.hits, dir: x < h.x ? -1 : 1, pi: h.pi, t: life, life, snd: "lvFin" });
  call(E, g, h, SG.name);
}
function tickSiege(E, g, h, q) {
  while (q.i < SG.hits.length && q.t >= SG.hits[q.i]) {
    const first = q.i === 0;
    q.i += 1;
    for (const o of foes(E, g, h, q.x, q.y, SG.r, q.src.map)) {
      strike(E, g, h, q.src, o, SG.mul);
      if (!first) continue;
      if (isHero(o)) E.cc(g, h, o, { slow: SG.pvpSlow, slowAmt: SG.pvpAmt });   // 결투 · 사냥터 PvP — 20% 0.8초
      else if (!E.boss(o) && o.type !== "dummy") { E.cc(g, h, o, { slow: SG.slow }); E.fx(g, q.src.map, { kind: "sk_lv_slow", ref: keyOf(o), x: Math.round(o.x), y: Math.round(o.y), pi: h.pi, t: SG.slow, life: SG.slow }); }
    }
    E.fx(g, q.src.map, { kind: "sk_lv_bite", x: q.x + (first ? -1 : 1) * Math.round(SG.r * 0.35), y: q.y, dir: first ? 1 : -1, big: 1, pi: h.pi, t: 0.45, life: 0.45, snd: "lvBite" });
  }
  return q.i < SG.hits.length;
}

/* ── 4 심해의 부름 — 시전할 때 둘레의 무작위 지점을 고정하고 뽑은 순서대로 터뜨린다. ── */
function callUse(E, g, h) {
  if (blocked(E, g, h, "call")) return;
  const s = st(h);
  const centers = [];
  while (centers.length < CA.count) {
    const angle = E.rand(g) * Math.PI * 2, d = Math.sqrt(E.rand(g)) * CA.spread;
    const x = Math.round(h.x + Math.cos(angle) * d), y = Math.round(h.y + Math.sin(angle) * d * E.squash);
    const p = { x, y };
    E.keep(p, h.map);
    // 맵 밖의 지점은 벽에 몰리지 않게 다시 뽑는다.
    if (p.x !== x || p.y !== y || centers.some((c) => c.x === x && c.y === y)) continue;
    centers.push(p);
  }
  start(s, "call", CA);
  s.acts.push({ k: "call", t: 0, centers, opened: 0, i: 0, pulled: false, caught: new Set(), struck: new Set(), src: makeSrc(E, h) });
  h.swing = 0.4;
  call(E, g, h, CA.name);
}

function tickCall(E, g, h, q) {
  const map = q.src.map, life = CA.hit + CA.tail;
  while (q.opened < q.centers.length && q.t >= q.opened * CA.interval) {
    const i = q.opened++, age = q.t - i * CA.interval;
    const area = { ...q.centers[i], r: CA.r, pi: h.pi, t: life - age, life };
    E.fx(g, map, { ...area, kind: "sk_lv_call_pool" });
    E.fx(g, map, { ...area, kind: "sk_lv_call", pull: CA.pull, hit: CA.hit, snd: i === 0 ? "lvCall" : undefined });
  }
  while (q.i < q.centers.length) {
    const age = q.t - q.i * CA.interval, { x, y } = q.centers[q.i];
    if (!q.pulled && age >= CA.pull) {
      q.pulled = true;
      for (const o of foes(E, g, h, x, y, CA.r, map)) {
        if (!movable(E, o) || q.caught.has(o)) continue;
        const d = sq(E, x, y, o);
        if (q.centers.some((p) => sq(E, p.x, p.y, o) < d)) continue;
        q.caught.add(o);
        E.pull(g, o, x, y, CA.pullD);
      }
    }
    if (age < CA.hit) return true;
    for (const o of foes(E, g, h, x, y, CA.r, map)) {
      if (q.struck.has(o)) continue;
      q.struck.add(o);
      strike(E, g, h, q.src, o, CA.mul);
    }
    E.fx(g, map, { kind: "sk_lv_call_burst", x, y, r: CA.r, pi: h.pi, t: CA.tail, life: CA.tail, snd: "lvCallBurst" });
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, CA.shake);
    q.i++;
    q.pulled = false;
  }
  return false;
}

/* ── R 고래의 도약 — 지점 고정. 0.65초 단타 · 일반 몹 띄움. 정점 · 하강은 다시 치지 않는다 ── */
function breachUse(E, g, h) {
  if (blocked(E, g, h, "breach")) return;
  const s = st(h), [x, y] = pointAt(E, g, h, BR.reach);
  start(s, "breach", BR);
  s.acts.push({ k: "breach", t: 0, x, y, src: makeSrc(E, h) });
  h.swing = 0.5;
  E.fx(g, h.map, { kind: "sk_lv_pool", x, y, r: BR.r, deep: 1, pi: h.pi, t: BR.end, life: BR.end });   // 땅에 깔리는 원 안의 수면(사람 · 몹 아래)
  E.fx(g, h.map, { kind: "sk_lv_breach", x, y, r: BR.r, hit: BR.hit, dir: x < h.x ? -1 : 1, pi: h.pi, t: BR.end, life: BR.end, snd: "lvBreach" });
  call(E, g, h, BR.name, AQUA);
}
function tickBreach(E, g, h, q) {
  if (q.t < BR.hit) return true;
  for (const o of foes(E, g, h, q.x, q.y, BR.r, q.src.map)) {
    strike(E, g, h, q.src, o, BR.mul);
    if (movable(E, o)) E.cc(g, h, o, { air: BR.air });
  }
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, BR.shake);
  return false;
}

/* ── Z 레비아탄의 현신 — 시전 자리 · 방향 고정. 0.45초 한 번(턱 끝 570%) ── */
function avatarUse(E, g, h) {
  if (blocked(E, g, h, "avatar")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, AV.len);
  start(s, "avatar", AV);
  s.acts.push({ k: "avatar", t: 0, x: h.x, y: h.y, ax, ay, src: makeSrc(E, h) });
  h.swing = 0.5;
  E.fx(g, h.map, { kind: "sk_lv_pool", x: Math.round(h.x), y: Math.round(h.y), ax: r2(ax), ay: r2(ay), len: AV.len, w: AV.w, tip: AV.tip, shade: 1, pi: h.pi, t: AV.end, life: AV.end });
  E.fx(g, h.map, { kind: "sk_lv_avatar", x: Math.round(h.x), y: Math.round(h.y), ax: r2(ax), ay: r2(ay), len: AV.len, w: AV.w, tip: AV.tip, hit: AV.hit, pi: h.pi, t: AV.end, life: AV.end, snd: "lvAvatar" });
  call(E, g, h, AV.name, AQUA);
}
function tickAvatar(E, g, h, q) {
  if (q.t < AV.hit) return true;
  let tipHit = 0;
  for (const { o, along } of band(E, g, h, q.x, q.y, q.ax, q.ay, AV.len, AV.w, q.src.map)) {
    const tip = along >= AV.len - AV.tip;                // 몸 중심이 끝 1.4 구간 — 한 번만(두 구간에 걸쳐도)
    strike(E, g, h, q.src, o, tip ? AV.tipMul : AV.mul);
    if (tip) tipHit = 1;
    E.fx(g, q.src.map, { kind: "sk_lv_splash", x: Math.round(o.x), y: Math.round(o.y), big: tip ? 1 : 0, pi: h.pi, t: 0.5, life: 0.5 });
  }
  if (tipHit) E.fx(g, q.src.map, { kind: "call", x: Math.round(q.x + q.ax * (AV.len - AV.tip / 2)), y: Math.round(q.y + q.ay * (AV.len - AV.tip / 2) * E.squash) - 80, text: "턱 끝", color: AQUA, who: h.pi, t: 0.7, life: 0.7, snd: "lvTip" });
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, AV.shake);
  return false;
}

/* ── SHIFT 수면 잠행 — 입력 방향(없으면 보는 쪽)으로 최대 3.8. 0.04~0.18 회피 ── */
function diveUse(E, g, h) {
  if (blocked(E, g, h, "dive")) return;
  const s = st(h);
  let ax, ay;
  const m = h.hold && h.hold.length ? h.hold : null;
  if (m) { ax = (m.includes("right") ? 1 : 0) - (m.includes("left") ? 1 : 0); ay = (m.includes("down") ? 1 : 0) - (m.includes("up") ? 1 : 0); }
  if (!m || (!ax && !ay)) [ax, ay] = E.face(h);
  const n = Math.hypot(ax, ay) || 1; ax /= n; ay /= n;
  const len = Math.max(0, wallCut(E, h, ax, ay, DV.len) - 18);
  start(s, "dive", DV);
  const x0 = Math.round(h.x), y0 = Math.round(h.y);
  h.dvx = (ax * len) / DV.dur; h.dvy = (ay * len) / DV.dur; h.dash = DV.dur;
  s.dodge = 0; s.acts.push({ k: "dive", t: 0 });
  if (Math.abs(ax) > 0.05) h.dir = ax < 0 ? -1 : 1;
  const life = DV.dur + DV.tail;
  E.fx(g, h.map, { kind: "sk_lv_dive", x: x0, y: y0, x1: Math.round(h.x + ax * len), y1: Math.round(h.y + ay * len * E.squash), dur: DV.dur, pi: h.pi, t: life, life, snd: "lvDive" });
}
function tickDive(E, g, h, q) {
  const s = st(h);
  s.dodge = q.t >= DV.dodge[0] && q.t < DV.dodge[1] ? 1 : 0;
  if (q.t < DV.dur) return true;
  s.dodge = 0;
  E.fx(g, h.map, { kind: "sk_lv_splash", x: Math.round(h.x), y: Math.round(h.y), big: 0, land: 1, pi: h.pi, t: 0.45, life: 0.45 });   // 실제 멈춘 자리에서 물보라
  return false;
}
// 회피 중인가 — hurtHero 가 이 동안의 피해를 받지 않는다
export const leviathanDodge = (h) => !!(h && h.lev && h.lev.dodge);

/* ── F 심해의 사냥 — 넓은 물길과 상어 셋. 한 시전의 합계로 궁극기 상한을 센다. ── */
const rot = (ax, ay, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [ax * c - ay * s, ax * s + ay * c]; };
// 상어 공격선 — 사각형 가운데를 지나는 띠. 시작점 · 방향 · 길이(땅 좌표). 정면 상어는 먼 끝에서 시전자 쪽으로
export function huntLines(x, y, ax, ay, squash) {
  const cx = x + ax * HU.len / 2, cy = y + ay * HU.len / 2 * squash;
  return HU.angles.map((deg) => {
    const [bx, by] = deg ? rot(ax, ay, deg) : [-ax, -ay];
    const L = deg ? (HU.w / Math.sin(Math.abs(deg) * Math.PI / 180)) : HU.len;
    return { x0: cx - bx * L / 2, y0: cy - by * L / 2 * squash, bx, by, len: L };
  });
}
function huntUse(E, g, h) {
  if (blocked(E, g, h, "hunt")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, HU.len);
  start(s, "hunt", HU);
  s.acts.push({ k: "hunt", t: 0, x: h.x, y: h.y, ax, ay, i: 0, waved: 0, src: makeSrc(E, h, "ult") });
  h.swing = 0.5;
  E.fx(g, h.map, { kind: "sk_lv_pool", x: Math.round(h.x), y: Math.round(h.y), ax: r2(ax), ay: r2(ay), len: HU.len, w: HU.w, deep: 1, pi: h.pi, t: HU.end, life: HU.end });
  E.fx(g, h.map, { kind: "sk_lv_hunt", x: Math.round(h.x), y: Math.round(h.y), ax: r2(ax), ay: r2(ay), len: HU.len, w: HU.w, wave: HU.wave, sharks: HU.sharks, warn: HU.warn, lw: HU.lineW, pi: h.pi, t: HU.end, life: HU.end, snd: "lvHunt" });
  call(E, g, h, HU.name, AQUA);
}
function tickHunt(E, g, h, q) {
  if (!q.waved && q.t >= HU.wave) {
    q.waved = 1;
    for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, HU.len, HU.w, q.src.map)) strike(E, g, h, q.src, o, HU.mul);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, HU.shake);
  }
  if (q.t < HU.sharks[q.i]) return true;
  const lines = huntLines(q.x, q.y, q.ax, q.ay, E.squash);
  while (q.i < HU.sharks.length && q.t >= HU.sharks[q.i]) {
    const i = q.i++, L = lines[i];
    for (const { o } of band(E, g, h, L.x0, L.y0, L.bx, L.by, L.len, HU.lineW, q.src.map)) strike(E, g, h, q.src, o, HU.sharkMul);
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, HU.sharkShake[i]);
  }
  return q.i < HU.sharks.length;
}

/* ── H 해구 분출 — 시전 지점을 중심으로 세 차례 점점 넓게 치솟는다 ── */
function geyserUse(E, g, h) {
  if (blocked(E, g, h, "geyser")) return;
  const [x, y] = pointAt(E, g, h, GE.reach), s = st(h);
  const last = GE.hits.at(-1), life = last.at + GE.tail;
  start(s, "geyser", GE);
  s.acts.push({ k: "geyser", t: 0, x, y, i: 0, src: makeSrc(E, h) });
  h.swing = 0.45;
  const area = { x, y, hits: GE.hits.map(({ at, r }) => ({ at, r })), pi: h.pi, t: life, life };
  E.fx(g, h.map, { ...area, kind: "sk_lv_geyser_pool" });
  E.fx(g, h.map, { ...area, kind: "sk_lv_geyser", snd: "lvGeyser" });
  call(E, g, h, GE.name, AQUA);
}

function tickGeyser(E, g, h, q) {
  while (q.i < GE.hits.length && q.t >= GE.hits[q.i].at) {
    const D = GE.hits[q.i++];
    for (const o of foes(E, g, h, q.x, q.y, D.r, q.src.map)) strike(E, g, h, q.src, o, D.mul);
  }
  if (q.i < GE.hits.length) return true;
  if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, GE.shake);
  return false;
}

/* ── J 해저 단층파 — 시전 자리와 방향에 고정. 파도가 닿은 구간만 치고 적마다 한 번만 맞는다 ── */
function tideUse(E, g, h) {
  if (blocked(E, g, h, "tide")) return;
  const s = st(h), [ax, ay] = aimDir(E, g, h, TI.len);
  const len = wallCut(E, h, ax, ay, TI.len);
  if (len <= 0) return;
  const life = TI.hits.at(-1) + TI.tail;
  const path = { x: Math.round(h.x), y: Math.round(h.y), ax, ay, len, w: TI.w };
  start(s, "tide", TI);
  s.acts.push({ k: "tide", t: 0, ...path, i: 0, struck: new Set(), src: makeSrc(E, h) });
  h.swing = 0.5;
  E.fx(g, h.map, { ...path, kind: "sk_lv_pool", pi: h.pi, t: life, life });
  E.fx(g, h.map, { ...path, kind: "sk_lv_tide", hits: TI.hits, pi: h.pi, t: life, life, snd: "lvTide" });
  call(E, g, h, TI.name, AQUA);
}

function tickTide(E, g, h, q) {
  const depth = q.len / TI.hits.length;
  while (q.i < TI.hits.length && q.t >= TI.hits[q.i]) {
    const i = q.i++;
    const targets = band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, q.w, q.src.map);
    for (const { o, along } of targets) {
      const lane = Math.max(0, Math.min(TI.hits.length - 1, Math.floor(along / depth)));
      const key = keyOf(o);
      if (lane !== i || q.struck.has(key)) continue;
      q.struck.add(key);
      strike(E, g, h, q.src, o, TI.mul);
    }
    if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, TI.shake[i]);
  }
  return q.i < TI.hits.length;
}

/* ── 입력 — req = { op: "use", s } ── */
const USE = { chase: chaseUse, tail: tailUse, siege: siegeUse, call: callUse, breach: breachUse, avatar: avatarUse, dive: diveUse, hunt: huntUse, geyser: geyserUse, tide: tideUse };
export function leviathanInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !leviathanOn(h)) return false;
  if (req.op === "use" && Object.prototype.hasOwnProperty.call(USE, req.s)) USE[req.s](E, g, h);
  return false;
}

/* ── 시간 ─────────────────────────────────────────── */
const TICK = { slash: tickSlash, chase: tickChase, tail: tickTail, siege: tickSiege, call: tickCall, breach: tickBreach, avatar: tickAvatar, dive: tickDive, hunt: tickHunt, geyser: tickGeyser, tide: tickTide };
export function tickLeviathan(E, g, h, dt) {
  if (!leviathanOn(h)) { if (h.lev) h.lev = null; return; }
  const s = st(h);
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) for (const k in s.cd) s.cd[k] = 0;
  s.calm += dt;
  s.acts = s.acts.filter((q) => { if (q.src && q.src.map !== h.map) return false; q.t += dt; return TICK[q.k](E, g, h, q); });
  if (!s.acts.some((q) => q.k === "dive")) s.dodge = 0;
}
// 쓰러졌다 — 진행 중인 스킬을 걷는다
export function leviathanDown(E, g, h) {
  if (!h.lev) return;
  h.lev.acts = []; h.lev.combo = 0; h.lev.dodge = 0;
}

/* ── 화면 값 ── */
export function leviathanView(h) {
  if (!h || !leviathanOn(h)) return null;
  const s = h.lev;
  return { cd: s ? { ...s.cd } : { ...NO_CD }, combo: s && s.calm < SL.reset ? s.combo : 0, dodge: !!(s && s.dodge),
    cdMax: Object.fromEntries(Object.keys(NO_CD).map((k) => [k, LV_SKILLS[k].cd])) };
}
