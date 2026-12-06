/* ── 히든 직업 Weapon Master 008(웨폰마스터) 판정 — 무기 슬롯 8 · 손에 든 무기 평타 · 슬롯 명령(격자 연습장에만, 12월 6일) ─────────────
   수치는 weaponmasterData.js. 판정 쪽(방장 · 전용 서버 꼴)만 셈한다. 화면은 연출(fx)과 weaponmasterView 값만 그린다.
   피해는 기존 strike · 평타 판정을 거쳐 결투 시전별 상한 · 사냥터 PvP 상한이 그대로 걸린다. 한 기술의 모든 타격은 그 기술의 시전 객체를 함께 쓴다.
   켜는 꼴은 다른 히든 직업과 같은 bag.hj = { active: "weaponmaster", jobs: { weaponmaster: { own, slots, hand, show } }, version: 1 }.
     own 가진 무기 id · slots 등록 슬롯(최대 8, 손에 든 것 포함) · hand 손에 든 슬롯 번호 · show 등 뒤 무기 표시.
   싸우는 동안의 상태 h.wm — 무기별 대기 cd · 날아간 무기 away · 진행 중인 기술 acts · 전투 시각. 저장하지 않는다.
   기획서 규칙(5 · 6 · 10장, 부록 C · D):
   - 같은 무기는 손에서 쓰든 슬롯으로 명령하든 대기를 함께 쓴다. 다른 무기는 따로 돈다.
   - 슬롯 명령 — 그 무기만 날아가 기술을 한 번 쓰고 자기 자리로 돌아온다. 그동안 손에 든 무기로 계속 싸운다.
   - 날아간 무기를 손에 들려 하면 돌아온 뒤 든다. 전투 중에는 슬롯 편집을 막는다.
   - 경직 · 넉백 · 슬로우는 보스 · 허수아비에 걸리지 않고 결투 상대에게는 걸린다.
   shortcut: 스냅샷 영웅 줄이 없다 — 연습장(한 기기)만 생각했다. 실제 게임에 열 때 pack/apply 를 더한다.
   E(엔진, rpg.js weaponmasterEngine = leviathanEngine): keep · stop · pull · kbTime 등 */
import { faceAim } from './faceDir.js';
import { WEAPONMASTER as WM, WEAPONMASTER_ID, WM_BASIC, WM_WEAPONS, WM_BY_ID, WM_SKILLS, WM_SEVER as SV, WM_BRAND as BR, WM_TRINITY as TR,
  WM_START, WM_COLORS as C, wmSkillCd, wmSkillName } from "./weaponmasterData.js";

const ALL = WM_WEAPONS.map((w) => w.id);

// 이 직업인가 — 가방 값으로만 본다. WEAPONMASTER.live 가 false 면 격자 연습장 맵에서만 켜진다
export const weaponmasterOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === WEAPONMASTER_ID && h.bag.hj.jobs && h.bag.hj.jobs[WEAPONMASTER_ID] && (WM.live || h.map === "sandbox"));
export const weaponmasterLook = (h) => weaponmasterOn(h);

/* 저장 칸 정리 — 모르는 무기 · 겹친 무기 · 8개 넘는 슬롯은 버린다. 슬롯이 비면 가진 무기 첫 자루 */
export function cleanWmJob(d) {
  const own = [...new Set((Array.isArray(d?.own) ? d.own : []).filter((id) => WM_BY_ID[id]))];
  let slots = [...new Set((Array.isArray(d?.slots) ? d.slots : []).filter((id) => own.includes(id)))].slice(0, WM.slotMax);
  if (!slots.length && own.length) slots = [own[0]];
  const hand = Math.max(0, Math.min(slots.length - 1, Math.floor(Number(d?.hand)) || 0));
  return { own, slots, hand, show: d?.show === 0 ? 0 : 1 };
}

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다. 든 무기는 내려놓는다.
   opt.own 가진 무기(연습장은 16종 모두) · opt.slots 처음 슬롯 */
export function unlockWeaponmaster(h, opt = {}) {
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  const prev = old[WEAPONMASTER_ID] || {};
  const job = cleanWmJob({ own: opt.own || prev.own || WM_START, slots: opt.slots || prev.slots || WM_START, hand: prev.hand, show: prev.show });
  h.bag.hj = { active: WEAPONMASTER_ID, jobs: { ...old, [WEAPONMASTER_ID]: job }, version: 1 };
  h.env = null; h.gm = null; h.gmv = null; h.en = null; h.nc = null; h.ncv = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null;
  if (h.bag.bd && h.bag.bd.on) h.bag.bd = { ...h.bag.bd, on: 0 };
  h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
  h.bd = null;
  h.bag.e = 0;
  h.wm = null;
  h.bag.v = (h.bag.v || 0) + 1;
}
export const WM_ALL = ALL;

const job = (h) => h.bag.hj.jobs[WEAPONMASTER_ID];
const handId = (h) => { const j = job(h); return j.slots[j.hand]; };
export const wmHandKind = (h) => WM_BY_ID[handId(h)]?.kind || "sword";

/* ── 싸우는 동안의 상태 h.wm ── */
function st(h) {
  return h.wm || (h.wm = { cd: {}, away: {}, acts: [], clk: 0, fightAt: -99, hp: h.hp, inv: 0, next: -1, sw: 0 });
}
const sq = (E, x, y, o) => Math.hypot(o.x - x, (o.y - y) / E.squash);
const no = (E, g, h, text, color = C.dim) => void E.say(g, h.map, h.x, h.y - 90, text, color);
const call = (E, g, h, text, color = C.text) => E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 104, text, color, who: h.pi, t: 0.7, life: 0.7 });
const isHero = (o) => !o.type;
const movable = (E, o) => !E.boss(o) && o.type !== "dummy";   // 군중 제어 — 일반 몹 · 결투 상대만
const fighting = (h) => { const s = st(h); return s.clk - s.fightAt < WM.fight; };
function slowFoe(E, g, h, o, amt, dur) {
  if (!amt || !movable(E, o)) return;
  E.cc(g, h, o, isHero(o) ? { slow: dur, slowAmt: amt } : { ps: [dur, amt] });
}

// 막힌 곳까지의 거리 — 돌진 · 화살 · 광선이 벽 너머로 가지 않는다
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
// 곧은 띠(폭 w) 안의 대상 — 앞뒤 거리 along 도 같이 준다
function band(E, g, h, x0, y0, ax, ay, len, w, map) {
  const out = [];
  for (const o of E.near(g, h, x0, y0, Math.hypot(len, w / 2) + 60)) {
    if (!E.alive(g, h, o, map)) continue;
    const dx = o.x - x0, dy = (o.y - y0) / E.squash, along = dx * ax + dy * ay;
    const side = Math.abs(dx * ay - dy * ax);
    if (along >= -10 && along <= len + 10 && side <= w / 2 + (o.rad || 16) * 0.5) out.push({ o, along, side });
  }
  return out.sort((a, b) => a.along - b.along);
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
  if (o.type !== "dummy") st(h).fightAt = st(h).clk;   // 허수아비를 치는 것은 전투로 치지 않는다(연습장에서 슬롯을 바꿔 보게 — 정한 값)
}
const makeSrc = (E, h, sid) => ({ cast: E.cast(h, sid || "wm"), base: E.base(h), map: h.map });

/* ── 평타 — 손에 든 무기 종류로 ── */
export function weaponmasterBasic(E, g, h, force) {
  if (!weaponmasterOn(h) || h.down > 0 || E.locked(h)) return 0;
  const kind = wmHandKind(h), B = WM_BASIC[kind], s = st(h);
  const reach = kind === "sword" ? B.r : B.range;
  const target = nearest(E, g, h, h.x, h.y, reach, h.map);
  if (!force && !target) return 0;
  const [ax, ay] = aimDir(E, g, h, reach);
  const src = makeSrc(E, h, "basic"); src.basic = true;
  const wid = handId(h);
  s.sw = B.swing;
  if (kind === "sword") {
    const cosHalf = Math.cos((B.arc / 2) * Math.PI / 180);
    for (const o of foes(E, g, h, h.x, h.y, B.r, h.map)) {
      const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1;
      if ((dx * ax + dy * ay) / d >= cosHalf || d < 30) strike(E, g, h, src, o, B.mul);
    }
    E.fx(g, h.map, { kind: "sk_wm_cut", x: h.x, y: h.y, ax, ay, r: B.r, w: wid, pi: h.pi, t: 0.4, life: 0.4, snd: "slash" });
    return B.gap;
  }
  // 활 · 지팡이 — 조준 쪽 띠에서 가장 가까운 적(없으면 허공으로)
  const line = band(E, g, h, h.x, h.y, ax, ay, B.range, 60, h.map);
  const o = line[0]?.o || null;
  const len = o ? line[0].along : wallCut(E, h, ax, ay, B.range);
  const fly = Math.max(0.05, len / B.speed);
  s.acts.push({ k: "shot", kind, t: 0, at: fly, o, src, x: h.x + ax * len, y: h.y + ay * len * E.squash });
  E.fx(g, h.map, { kind: kind === "bow" ? "sk_wm_arrow" : "sk_wm_bolt", x: h.x, y: h.y, ax, ay, len, w: wid, pi: h.pi, t: fly + 0.25, life: fly + 0.25, fly, snd: kind === "bow" ? "shot" : "orb" });
  return B.gap;
}
function tickShot(E, g, h, q) {
  if (q.t < q.at) return true;
  const B = WM_BASIC[q.kind];
  if (q.o && E.alive(g, h, q.o, q.src.map)) {
    if (q.kind === "staff") for (const o of foes(E, g, h, q.o.x, q.o.y, B.splash, q.src.map)) strike(E, g, h, q.src, o, B.mul);
    else strike(E, g, h, q.src, q.o, B.mul);
  }
  return false;
}

/* ── 슬롯 명령 · 손에서 쓰기 ── */
function blocked(E, g, h, w) {
  const s = st(h);
  if (h.down > 0 || E.locked(h)) return true;
  const why = E.fight(h);
  if (why) { if (why !== "-") no(E, g, h, why); return true; }
  if (s.cd[w.id] > 0) { no(E, g, h, `${wmSkillName(w)} ${Math.ceil(s.cd[w.id])}초`, C.warn); return true; }
  return false;
}
// 날아갔다 돌아오는 무기 — 슬롯 i 가 비는 동안(화면은 sk_wm_fly 연출이 무기를 그린다)
// path — 지나갈 자리들(rel 이면 캐릭터 기준 거리 — 캐릭터를 따라간다), grow 기술 중 커지는 배율(활 1 → 거대한 활)
function sendOut(E, g, h, i, w, path, busy, o = {}) {
  const s = st(h), life = WM.out + busy + WM.back;
  s.away[i] = life;
  E.fx(g, h.map, { kind: "sk_wm_fly", x: h.x, y: h.y, pi: h.pi, slot: i, w: w.id, path, out: WM.out, busy, back: WM.back, t: life, life, ...o });
}

function slotCommand(E, g, h, i) {
  const j = job(h), id = j.slots[i], w = WM_BY_ID[id];
  if (!w) return;
  const s = st(h);
  if (s.away[i] > 0) { no(E, g, h, `${w.name} — 돌아오는 중`); return; }
  if (blocked(E, g, h, w)) return;
  const hand = i === j.hand;
  if (!w.sk) { no(E, g, h, `${w.skName} — 각성 기술은 다음 단계에서 열린다`, C.warn); return; }
  s.cd[w.id] = wmSkillCd(w);
  call(E, g, h, wmSkillName(w), w.color);
  if (w.sk === "sever") sever(E, g, h, i, w, hand);
  else if (w.sk === "brand") brand(E, g, h, i, w, hand);
  else if (w.sk === "trinity") trinity(E, g, h, i, w, hand);
}

/* 검 일섬·천단 — 손: 캐릭터가 돌진(무적 0.25초) · 슬롯: 검만 날아가 같은 길을 벤다(캐릭터는 그대로, 부록 C 5) */
function sever(E, g, h, i, w, hand) {
  const [ax, ay] = aimDir(E, g, h, SV.len);
  const len = wallCut(E, h, ax, ay, SV.len);
  const q = { k: "sever", t: 0, i: 0, x: h.x, y: h.y, ax, ay, len, hand, src: makeSrc(E, h), hit: new Set() };
  q.ex = h.x + ax * len; q.ey = h.y + ay * len * E.squash;
  st(h).acts.push(q);
  if (hand) { E.stop(h); st(h).inv = SV.inv; q.fromX = h.x; q.fromY = h.y; }
  else sendOut(E, g, h, i, w, [[h.x, h.y], [q.ex, q.ey]], SV.at0 + SV.gap * SV.follow.length);
  E.fx(g, h.map, { kind: "sk_wm_sever", pi: h.pi, x: h.x, y: h.y, ax, ay, len, hand: hand ? 1 : 0, w: w.id, dash: SV.dash, at0: SV.at0, gap: SV.gap, n: SV.follow.length,
    lastW: SV.lastW, t: SV.at0 + SV.gap * SV.follow.length + 0.6, life: SV.at0 + SV.gap * SV.follow.length + 0.6, snd: "ilSlash" });
}
function tickSever(E, g, h, q) {
  if (q.hand && q.t <= SV.dash + 0.02) {             // 손에서 — 캐릭터가 길을 따라 달린다
    const u = Math.min(1, q.t / SV.dash);
    h.x = q.fromX + (q.ex - q.fromX) * u; h.y = q.fromY + (q.ey - q.fromY) * u;
    E.keep(h, h.map);
  }
  if (q.i === 0 && q.t >= SV.dash) {                  // 최초 참격 — 길 위의 모두, 경직 0.3초
    for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, SV.w, q.src.map)) {
      strike(E, g, h, q.src, o, SV.first);
      if (movable(E, o)) E.cc(g, h, o, { stun: SV.stun });
    }
    q.i = 1;
  }
  while (q.i >= 1 && q.i <= SV.follow.length && q.t >= SV.at0 + (q.i - 1) * SV.gap) {
    const last = q.i === SV.follow.length;
    for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, last ? SV.lastW : SV.w, q.src.map)) {
      strike(E, g, h, q.src, o, SV.follow[q.i - 1]);
      if (!movable(E, o)) continue;
      if (last) E.cc(g, h, o, { kb: [q.ax, q.ay, wallCut(E, h, q.ax, q.ay, SV.kb, o.x, o.y)] });
      else E.cc(g, h, o, { stun: SV.stun });
    }
    if (last && (g.mySeat === h.pi || g.mySeat === undefined)) g.shake = Math.max(g.shake || 0, 0.3);
    q.i++;
  }
  return q.i <= SV.follow.length;
}

/* 활 천궁의 낙인 — 준비 0.5초 뒤 관통 화살(사거리 1000). 먼저 관통한 8명에게 낙인, 낙인마다 화살 5발이 머리 위에서 떨어진다 */
function brand(E, g, h, i, w, hand) {
  const [ax, ay] = aimDir(E, g, h, BR.len);
  const len = wallCut(E, h, ax, ay, BR.len);
  const q = { k: "brand", t: 0, x: h.x, y: h.y, ax, ay, len, src: makeSrc(E, h), marks: [], hit: new Set(), fired: 0 };
  st(h).acts.push(q);
  const fly = len / BR.speed;
  if (!hand) sendOut(E, g, h, i, w, [[ax * 46, ay * 46 * E.squash]], BR.prep + 0.25, { rel: 1, grow: 2.4 });
  E.fx(g, h.map, { kind: "sk_wm_brand", pi: h.pi, x: h.x, y: h.y, ax, ay, len, prep: BR.prep, fly, hand: hand ? 1 : 0, w: w.id, t: BR.prep + fly + 0.5, life: BR.prep + fly + 0.5, snd: "enCharge" });
}
function tickBrand(E, g, h, q) {
  if (q.t >= BR.prep) {
    const front = (q.t - BR.prep) * BR.speed;
    for (const { o, along } of band(E, g, h, q.x, q.y, q.ax, q.ay, Math.min(q.len, front), BR.w, q.src.map)) {
      if (q.hit.has(o) || along > front) continue;
      q.hit.add(o);
      strike(E, g, h, q.src, o, BR.first);
      slowFoe(E, g, h, o, BR.slow, BR.slowT);
      if (q.marks.length < BR.max) {
        q.marks.push({ o, at: q.t, n: 0 });
        E.fx(g, q.src.map, { kind: "sk_wm_mark", ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), x: o.x, y: o.y, pi: h.pi, rainAt: BR.rainAt, rainGap: BR.rainGap, n: BR.rain, t: BR.mark + 0.3, life: BR.mark + 0.3 });
      }
    }
  }
  for (const m of q.marks) {                          // 낙인 화살 — 대상이 죽으면 남은 화살은 사라진다
    while (m.n < BR.rain && q.t >= m.at + BR.rainAt + m.n * BR.rainGap) {
      m.n++;
      if (E.alive(g, h, m.o, q.src.map)) strike(E, g, h, q.src, m.o, BR.each);
      else m.n = BR.rain;
    }
  }
  const done = q.t >= BR.prep + q.len / BR.speed + 0.05 && q.marks.every((m) => m.n >= BR.rain);
  return !done;
}

/* 지팡이 트리니티 캐논 — 준비 0.8초 동안 포인터를 따라 돌다가 발사 순간 고정. 2초 동안 0.2초마다 10회, 이동 · 평타 가능 */
function trinity(E, g, h, i, w, hand) {
  const [ax, ay] = aimDir(E, g, h, TR.len);
  const q = { k: "trinity", t: 0, i: 0, ax, ay, src: makeSrc(E, h), fx: null };
  st(h).acts.push(q);
  if (!hand) sendOut(E, g, h, i, w, [[-ax * 6 + 26, -30]], TR.end - WM.out - WM.back, { rel: 1, grow: 1.2 });
  q.fx = { kind: "sk_wm_trinity", x: h.x, y: h.y, pi: h.pi, ax, ay, len: TR.len, prep: TR.prep, fire: TR.fire, fade: TR.fade, end: TR.end, hand: hand ? 1 : 0, w: w.id, t: TR.end, life: TR.end, snd: "enHyper" };
  E.fx(g, h.map, q.fx);
  q.fx = g.fx.at(-1);                                 // 그리는 쪽이 같은 객체를 본다 — 준비 중 방향을 고쳐 쓴다
}
function tickTrinity(E, g, h, q) {
  if (q.t < TR.prep) {                                // 준비 — 포인터를 따라 돈다
    if (h.inputPt) [q.ax, q.ay] = aimDir(E, g, h, TR.len);
    if (q.fx && q.fx.map === h.map) { q.fx.ax = q.ax; q.fx.ay = q.ay; }
    return true;
  }
  while (q.i < TR.n && q.t >= TR.prep + q.i * TR.gap) {
    const len = wallCut(E, h, q.ax, q.ay, TR.len), last = q.i === TR.n - 1;
    for (const { o } of band(E, g, h, h.x, h.y, q.ax, q.ay, len, TR.w, q.src.map)) {
      strike(E, g, h, q.src, o, TR.mul);
      if (!movable(E, o)) continue;
      slowFoe(E, g, h, o, TR.slow, TR.slowT);
      if (last) E.cc(g, h, o, { kb: [q.ax, q.ay, wallCut(E, h, q.ax, q.ay, TR.kb, o.x, o.y)] });
    }
    if (q.fx) q.fx.len = len;
    q.i++;
  }
  return q.i < TR.n;
}

/* ── 손에 들기 · 슬롯 편집 · 표시 ── */
function pickHand(E, g, h, i) {
  const j = job(h), s = st(h);
  if (!(i >= 0 && i < j.slots.length) || i === j.hand) return;
  if (s.away[i] > 0) { s.next = i; no(E, g, h, `${WM_BY_ID[j.slots[i]].name} — 돌아오면 든다`); return; }
  j.hand = i; s.next = -1;
  h.bag.v = (h.bag.v || 0) + 1;
}
function setSlots(E, g, h, list) {
  const j = job(h), s = st(h);
  if (fighting(h)) { no(E, g, h, "전투 중에는 슬롯을 바꿀 수 없다", C.warn); return; }
  if (Object.values(s.away).some((v) => v > 0)) { no(E, g, h, "무기가 돌아온 뒤에 바꿀 수 있다", C.warn); return; }
  const was = j.slots[j.hand];
  const next = cleanWmJob({ ...j, slots: list, hand: 0 });
  if (!next.slots.length) return;
  next.hand = Math.max(0, next.slots.indexOf(was));
  h.bag.hj.jobs[WEAPONMASTER_ID] = next;
  s.away = {};
  h.bag.v = (h.bag.v || 0) + 1;
}

export function weaponmasterInput(E, g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req || typeof req !== "object" || !weaponmasterOn(h)) return false;
  const i = Math.floor(Number(req.s));
  if (req.op === "use") slotCommand(E, g, h, i);
  else if (req.op === "hand") pickHand(E, g, h, i);
  else if (req.op === "slots" && Array.isArray(req.list)) setSlots(E, g, h, req.list.slice(0, WM.slotMax).map(String));
  else if (req.op === "show") { job(h).show = req.v ? 1 : 0; h.bag.v = (h.bag.v || 0) + 1; }
  else if (req.op === "aim") { /* 트리니티 캐논 준비 — 포인터 자리는 rpgInput 이 h.inputPt 에 넣었다 */ }
  return false;
}

/* ── 시간 ── */
export function tickWeaponmaster(E, g, h, dt) {
  if (!weaponmasterOn(h)) { if (h.wm) h.wm = null; return; }
  const s = st(h);
  s.clk += dt;
  if (h.hp < s.hp) s.fightAt = s.clk;                 // 맞았다 — 전투 상태
  s.hp = h.hp;
  for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
  if (E.cdOff(g, h)) for (const k in s.cd) s.cd[k] = 0;
  for (const k in s.away) if ((s.away[k] = Math.max(0, s.away[k] - dt)) <= 0) delete s.away[k];
  if (s.next >= 0 && !(s.away[s.next] > 0)) { const j = job(h); if (s.next < j.slots.length) j.hand = s.next; s.next = -1; }
  s.inv = Math.max(0, s.inv - dt);
  s.sw = Math.max(0, s.sw - dt);
  s.acts = s.acts.filter((q) => {
    if (q.src && q.src.map !== h.map) return false;
    q.t += dt;
    return q.k === "shot" ? tickShot(E, g, h, q) : q.k === "sever" ? tickSever(E, g, h, q) : q.k === "brand" ? tickBrand(E, g, h, q) : tickTrinity(E, g, h, q);
  });
}
// 쓰러졌다 — 진행 중인 기술을 걷는다(날아간 무기는 자리로)
export function weaponmasterDown(E, g, h) {
  if (!h.wm) return;
  h.wm.acts = []; h.wm.away = {}; h.wm.inv = 0;
}
// 일섬·천단 손 돌진 중 무적(0.25초)
export const weaponmasterGuard = (h) => !!(h?.wm?.inv > 0);

/* ── 화면 값 ── */
export function weaponmasterView(h) {
  if (!h || !weaponmasterOn(h)) return null;
  const j = job(h), s = h.wm;
  return {
    own: j.own, slots: j.slots, hand: j.hand, show: j.show, fight: s ? s.clk - s.fightAt < WM.fight : false,
    cd: Object.fromEntries(j.slots.map((id) => [id, s ? s.cd[id] || 0 : 0])),
    away: j.slots.map((_, i) => !!(s && s.away[i] > 0)), next: s ? s.next : -1, sw: s ? s.sw : 0,
    aim: !!(s && s.acts.some((q) => q.k === "trinity" && q.t < TR.prep)),
  };
}
export { WM_SKILLS };
