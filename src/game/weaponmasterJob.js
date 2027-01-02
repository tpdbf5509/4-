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
import { growMul } from "./jobGrow.js";
import { wide } from "./rune.js";   // 스킬 범위 능력치
import { faceAim } from './faceDir.js';
import { WEAPONMASTER as WM, WEAPONMASTER_ID, WM_BASIC, WM_WEAPONS, WM_BY_ID, WM_SKILLS, WM_SEVER as SV, WM_BRAND as BR, WM_TRINITY as TR,
  WM_START, WM_COLORS as C, WM_AW as AW, wmSkillCd, wmSkillName, WM_JOB as JB, WM_TRAIN_KINDS, WM_TRAIN_NAMES, WEAPONMASTER_NAME, wmDmgMul, wmCdCut } from "./weaponmasterData.js";
import { acFar, acFarOf, acBase, acSwing, acZoneDur } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 값 그대로

const ALL = WM_WEAPONS.map((w) => w.id);
// 설치형 기술의 지속시간을 k 배로 — 강화 카드 잔류 마력(acZoneDur). 놓은 때의 배율(q.z)을 끝까지 쓴다. 타격 수는 늘어난 시간에 들어가는 만큼(내림)
const zoned = (A, k = 1) => (k === 1 ? A : { ...A, ...(A.dur ? { dur: A.dur * k } : {}), ...(A.zone ? { zone: A.zone * k } : {}), ...(A.n ? { n: Math.floor(A.n * k + 1e-6) } : {}) });

// 이 직업인가 — 가방 값으로만 본다. WEAPONMASTER.live 가 false 면 격자 연습장 맵에서만 켜진다
// 12월 11일 — 테스트 서버(h.wmt, rpg.js 영웅 틱이 g.test 로 세운다)에서도 켜진다. 손님 화면은 스냅샷 값(h.wmv, 영웅 줄 71)으로 본다
export const weaponmasterOn = (h) => !!(h && h.bag && h.bag.hj && h.bag.hj.active === WEAPONMASTER_ID && h.bag.hj.jobs && h.bag.hj.jobs[WEAPONMASTER_ID] && (WM.live || h.wmt || h.map === "sandbox"));
export const weaponmasterLook = (h) => !!(h && (h.wmv || weaponmasterOn(h)));

/* 저장 칸 정리 — 모르는 무기 · 겹친 무기 · 8개 넘는 슬롯은 버린다. 슬롯이 비면 가진 무기 첫 자루 */
export const wmSlotMax = (h) => (h && h.map === "sandbox" ? WM.sandboxSlotMax : WM.slotMax);
export function cleanWmJob(d, max = WM.slotMax) {
  const own = [...new Set((Array.isArray(d?.own) ? d.own : []).filter((id) => WM_BY_ID[id]))];
  let slots = [...new Set((Array.isArray(d?.slots) ? d.slots : []).filter((id) => own.includes(id)))].slice(0, max);
  if (!slots.length && own.length) slots = [own[0]];
  const hand = Math.max(0, Math.min(slots.length - 1, Math.floor(Number(d?.hand)) || 0));
  const lv = clampN(d?.lv, 1, JB.maxLv) || 1;
  const tr = [0, 1, 2].map((i) => {
    const q = Array.isArray(d?.tr) && Array.isArray(d.tr[i]) ? d.tr[i] : [0, 0];
    const l = clampN(q[0], 0, JB.train.max);
    return [l, l >= JB.train.max ? 0 : clampN(q[1], 0, wmTrainNeed(l) - 1)];
  });
  return { own, slots, hand, show: d?.show === 0 ? 0 : 1, lv, xp: lv >= JB.maxLv ? 0 : clampN(d?.xp, 0, wmJobNeed(lv) - 1), tr };
}
// 직업 레벨 · 연마 — 다음까지 필요한 양(12월 11일)
const clampN = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));
export const wmJobNeed = (lv) => JB.xp.base + JB.xp.per * lv;
export const wmTrainNeed = (l) => JB.train.base + JB.train.per * l;

/* 켜기 — 1차 전직 · BLOOD-001 · 다른 히든 직업과 함께 쓰지 못한다. 든 무기는 내려놓는다.
   opt.own 가진 무기(연습장은 16종 모두) · opt.slots 처음 슬롯 */
export function unlockWeaponmaster(h, opt = {}) {
  const old = h.bag.hj && h.bag.hj.jobs ? h.bag.hj.jobs : {};
  const prev = old[WEAPONMASTER_ID] || {};
  const job = cleanWmJob({ ...prev, own: opt.own || prev.own || WM_START, slots: opt.slots || prev.slots || WM_START, ...(opt.lv ? { lv: opt.lv, xp: 0 } : {}), ...(opt.tr ? { tr: opt.tr } : {}) }, opt.max || wmSlotMax(h));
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
  return h.wm || (h.wm = { cd: {}, away: {}, acts: [], clk: 0, fightAt: -99, hp: h.hp, inv: 0, next: -1, sw: 0,
    emb: 0, buff: null, stance: 0, parry: 0, win: 0, fr: new Map(), re: null, pierce: null });   // 각성 — 불똥 · 멸계 지속 · 반격 자세 · 반격 뒤 추가 입력 · 서리의 흔적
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
  const up = src.kind && weaponmasterOn(h) ? wmDmgMul(jobOf(h), src.kind) : 1;   // 직업 레벨 · 연마 효과(12월 15일)
  try { (src.basic ? E.basic : E.strike)(g, h, o, src.base * mul * up); } finally { h.cast = prev; }
  if (o.type !== "dummy") st(h).fightAt = st(h).clk;   // 허수아비를 치는 것은 전투로 치지 않는다(연습장에서 슬롯을 바꿔 보게 — 정한 값)
  if (src.kind && !src.tx && o.type !== "dummy" && weaponmasterOn(h)) { src.tx = 1; trainXp(E, g, h, WM_TRAIN_KINDS.indexOf(src.kind)); }   // 연마 — 시전당 한 번
}
let KIND = "";                                       // 지금 쓰는 무기 종류 — 시전 객체(src)에 담아 연마 갈래를 정한다(slotCommand · 평타가 세운다)
const makeSrc = (E, h, sid) => ({ cast: E.cast(h, sid || "wm"), base: E.base(h), map: h.map, kind: KIND });

/* ── 직업 경험치 · 연마(12월 11일) — 레비아탄과 같은 꼴 ── */
const jobOf = (h) => { const J = job(h); if (!Array.isArray(J.tr) || !Number.isFinite(J.xp) || !J.lv) Object.assign(J, cleanWmJob(J, wmSlotMax(h))); return J; };
function jobXp(E, g, h, n) {
  const J = jobOf(h), s = st(h);
  if (J.lv >= JB.maxLv || !(n > 0)) return;
  if (!s.xm || (g.t || 0) - s.xm[0] >= 60) s.xm = [g.t || 0, 0];
  n = Math.min(n, JB.xp.perMin - s.xm[1]);
  if (n <= 0) return;
  s.xm[1] += n; J.xp += n * growMul(h);
  let up = 0;
  while (J.lv < JB.maxLv && J.xp >= wmJobNeed(J.lv)) { J.xp -= wmJobNeed(J.lv); J.lv += 1; up = 1; }
  if (J.lv >= JB.maxLv) J.xp = 0;
  h.bag.v = (h.bag.v || 0) + 1;
  if (up) E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `${WEAPONMASTER_NAME} 직업 레벨 ${J.lv}`, color: "#f0e6cf", t: 1.4, life: 1.4, snd: "lvup", who: h.pi });
}
function trainXp(E, g, h, i) {
  const q = jobOf(h).tr[i];
  if (!q || q[0] >= JB.train.max) return;
  q[1] += JB.train.cast * growMul(h);
  let up = 0;
  while (q[0] < JB.train.max && q[1] >= wmTrainNeed(q[0])) { q[1] -= wmTrainNeed(q[0]); q[0] += 1; up = 1; }
  if (q[0] >= JB.train.max) q[1] = 0;
  h.bag.v = (h.bag.v || 0) + 1;
  if (up) E.fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: `${WM_TRAIN_NAMES[i]} ${q[0]}`, color: "#f0e6cf", t: 1.2, life: 1.2, who: h.pi });
}
export function weaponmasterKill(E, g, m, got) {
  if (!m || m.type === "dummy") return;
  const n = m.boss ? (m.dg || m.raid ? JB.xp.raid : JB.xp.boss) : JB.xp.mob;
  for (const h of got) if (weaponmasterOn(h)) jobXp(E, g, h, n);
}
export const weaponmasterRaidKill = (E, g, h) => { if (weaponmasterOn(h)) jobXp(E, g, h, JB.xp.raid); };

/* ── 평타 — 손에 든 무기 종류로 ── */
export function weaponmasterBasic(E, g, h, force) {
  if (!weaponmasterOn(h) || h.down > 0 || E.locked(h)) return 0;
  const kind = wmHandKind(h), B = WM_BASIC[kind], s = st(h), wid = handId(h);
  if (wid === "aw_holy" && s.win > 0 && force) return holyWave(E, g, h);   // 천상의 심판 — 반격 뒤 누른 평타는 신성 검기(자동 평타는 고르지 않는다 — 정한 값)
  const buff = s.buff && s.buff.id === wid ? AW.aw_shadow : null;   // 멸계의 연격 지속 — 평타 사거리 ×1.5 · 공격 속도 +75%
  const reach = kind === "sword" ? acSwing(h, B.r * (buff ? buff.rangeMul : 1)) : acBase(h, B.range);
  const target = nearest(E, g, h, h.x, h.y, reach, h.map);
  if (!force && !target) return 0;
  const [ax, ay] = aimDir(E, g, h, reach);
  KIND = kind; const src = makeSrc(E, h, "basic"); src.basic = true; KIND = "";
  s.sw = B.swing;
  if (kind === "sword") {
    const cosHalf = Math.cos((B.arc / 2) * Math.PI / 180), hits = [];
    for (const o of foes(E, g, h, h.x, h.y, reach, h.map)) {
      const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1;
      if ((dx * ax + dy * ay) / d >= cosHalf || d < 30) { strike(E, g, h, src, o, B.mul); hits.push(o); }
    }
    E.fx(g, h.map, { kind: "sk_wm_cut", x: h.x, y: h.y, ax, ay, r: reach, w: wid, pi: h.pi, t: 0.4, life: 0.4, snd: "slash" });
    awPassive(E, g, h, wid, hits);
    if (buff) { shadowHit(E, g, h, s.buff.src, s.buff.n % 3, h.x, h.y, ax, ay, true); s.buff.n++; return B.gap / (1 + buff.aspd); }
    return B.gap;
  }
  // 활 · 지팡이 — 조준 쪽 띠에서 가장 가까운 적(없으면 허공으로)
  const line = band(E, g, h, h.x, h.y, ax, ay, reach, 60, h.map);
  const o = line[0]?.o || null;
  const len = o ? line[0].along : wallCut(E, h, ax, ay, reach);
  const fly = Math.max(0.05, len / (B.speed * E.speed(h)));
  s.acts.push({ k: "shot", kind, t: 0, at: fly, o, src, x: h.x + ax * len, y: h.y + ay * len * E.squash, wid });
  E.fx(g, h.map, { kind: kind === "bow" ? "sk_wm_arrow" : "sk_wm_bolt", x: h.x, y: h.y, ax, ay, len, w: wid, pi: h.pi, t: fly + 0.25, life: fly + 0.25, fly, snd: kind === "bow" ? "shot" : "orb" });
  return B.gap;
}
function tickShot(E, g, h, q) {
  if (q.t < q.at) return true;
  const B = WM_BASIC[q.kind];
  if (q.o && E.alive(g, h, q.o, q.src.map)) {
    if (q.kind === "staff") for (const o of foes(E, g, h, q.o.x, q.o.y, B.splash, q.src.map)) strike(E, g, h, q.src, o, B.mul);
    else strike(E, g, h, q.src, q.o, B.mul);
    if (q.wid === "aw_lava_bow" && handId(h) === q.wid) {   // 관통 표식 — 손에서 이어 맞히면 최대 3
      const s = st(h), P = AW.aw_lava_bow.passive;
      s.pierce = { n: Math.min(P.max, (s.pierce ? s.pierce.n : 0) + 1), at: s.clk };
    }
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
  const hand = i === j.hand;
  if (hand && s.re && s.re.id === w.id) {            // 재입력 단계 — 손에 든 무기의 같은 키(홍련 관통 · 황금천익)
    if (h.down > 0 || E.locked(h)) return;
    if (w.id === "aw_lava_bow") lavaBig(E, g, h, s.re); else goldNext(E, g, h, s.re);
    return;
  }
  if (hand && w.id === "aw_holy" && s.win > 0) { if (!(h.down > 0 || E.locked(h))) holyFall(E, g, h); return; }   // 반격 뒤 같은 키 — 대검 낙하(손에서만)
  if (s.away[i] > 0) { no(E, g, h, `${w.name} — 돌아오는 중`); return; }
  if (!w.sk && !AW[w.id]) { no(E, g, h, `${w.skName} — 각성 기술은 다음 단계에서 열린다`, C.warn); return; }
  if (blocked(E, g, h, w)) return;
  s.cd[w.id] = wmSkillCd(w) * (1 - wmCdCut(jobOf(h), w.kind));   // 연마 25 · 50 — 대기 줄임(12월 15일)
  call(E, g, h, wmSkillName(w), w.color);
  KIND = w.kind;
  try {
    if (w.sk === "sever") sever(E, g, h, i, w, hand);
    else if (w.sk === "brand") brand(E, g, h, i, w, hand);
    else if (w.sk === "trinity") trinity(E, g, h, i, w, hand);
    else AW_CAST[w.id](E, g, h, i, w, hand);
  } finally { KIND = ""; }
}

/* 검 일섬·천단 — 손: 캐릭터가 돌진(무적 0.25초) · 슬롯: 검만 날아가 같은 길을 벤다(캐릭터는 그대로, 부록 C 5) */
function sever(E, g, h, i, w, hand) {
  const [ax, ay] = aimDir(E, g, h, acFar(h, SV.len));
  const len = wallCut(E, h, ax, ay, acFar(h, SV.len));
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
    for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, wide(E, h, SV.w), q.src.map)) {
      strike(E, g, h, q.src, o, SV.first);
      if (movable(E, o)) E.cc(g, h, o, { stun: SV.stun });
    }
    q.i = 1;
  }
  while (q.i >= 1 && q.i <= SV.follow.length && q.t >= SV.at0 + (q.i - 1) * SV.gap) {
    const last = q.i === SV.follow.length;
    for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, wide(E, h, last ? SV.lastW : SV.w), q.src.map)) {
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
  const [ax, ay] = aimDir(E, g, h, acFar(h, BR.len));
  const len = wallCut(E, h, ax, ay, acFar(h, BR.len));
  const q = { k: "brand", t: 0, x: h.x, y: h.y, ax, ay, len, src: makeSrc(E, h), marks: [], hit: new Set(), fired: 0 };
  st(h).acts.push(q);
  const fly = len / BR.speed;
  if (!hand) sendOut(E, g, h, i, w, [[ax * 46, ay * 46 * E.squash]], BR.prep + 0.25, { rel: 1, grow: 2.4 });
  E.fx(g, h.map, { kind: "sk_wm_brand", pi: h.pi, x: h.x, y: h.y, ax, ay, len, prep: BR.prep, fly, hand: hand ? 1 : 0, w: w.id, t: BR.prep + fly + 0.5, life: BR.prep + fly + 0.5, snd: "enCharge" });
}
function tickBrand(E, g, h, q) {
  if (q.t >= BR.prep) {
    const front = (q.t - BR.prep) * BR.speed;
    for (const { o, along } of band(E, g, h, q.x, q.y, q.ax, q.ay, Math.min(q.len, front), wide(E, h, BR.w), q.src.map)) {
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
  const [ax, ay] = aimDir(E, g, h, acFar(h, TR.len));
  const q = { k: "trinity", t: 0, i: 0, ax, ay, src: makeSrc(E, h), fx: null };
  st(h).acts.push(q);
  if (!hand) sendOut(E, g, h, i, w, [[-ax * 6 + 26, -30]], TR.end - WM.out - WM.back, { rel: 1, grow: 1.2 });
  q.fx = { kind: "sk_wm_trinity", x: h.x, y: h.y, pi: h.pi, ax, ay, len: acFar(h, TR.len), prep: TR.prep, fire: TR.fire, fade: TR.fade, end: TR.end, hand: hand ? 1 : 0, w: w.id, t: TR.end, life: TR.end, snd: "enHyper" };
  E.fx(g, h.map, q.fx);
  q.fx = g.fx.at(-1);                                 // 그리는 쪽이 같은 객체를 본다 — 준비 중 방향을 고쳐 쓴다
}
function tickTrinity(E, g, h, q) {
  if (q.t < TR.prep) {                                // 준비 — 포인터를 따라 돈다
    if (h.inputPt) [q.ax, q.ay] = aimDir(E, g, h, acFar(h, TR.len));
    if (q.fx && q.fx.map === h.map) { q.fx.ax = q.ax; q.fx.ay = q.ay; }
    return true;
  }
  while (q.i < TR.n && q.t >= TR.prep + q.i * TR.gap) {
    const len = wallCut(E, h, q.ax, q.ay, acFar(h, TR.len)), last = q.i === TR.n - 1;
    for (const { o } of band(E, g, h, h.x, h.y, q.ax, q.ay, len, wide(E, h, TR.w), q.src.map)) {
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

/* ── 각성 검 5종(통합 기획서 3장 · 부록 D, 12월 6일) ──
   슬롯 명령이면 그 무기만 날아가 첫 단계를 쓰고 돌아온다. 장판(빙하 · 검진)은 무기가 돌아와도 남는다.
   패시브(서리의 흔적 · 잔불 수확)와 재입력 단계(반격 뒤 낙하 · 검기, 멸계 10초 지속)는 손에 든 동안만. */
const shake = (g, h, v) => { if (g.mySeat === h.pi || g.mySeat === undefined) g.shake = Math.max(g.shake || 0, v); };
// 지정 자리 — 포인터(reach 안으로 줄임) · 없으면 가까운 적 · 없으면 앞 ahead
function aimSpot(E, g, h, reach, ahead) {
  let dx, dy;
  if (h.inputPt) { dx = h.inputPt[0] - h.x; dy = (h.inputPt[1] - h.y) / E.squash; }
  else { const o = nearest(E, g, h, h.x, h.y, reach, h.map); if (o) { dx = o.x - h.x; dy = (o.y - h.y) / E.squash; } else { const [fx, fy] = E.face(h); dx = fx * ahead; dy = fy * ahead; } }
  let d = Math.hypot(dx, dy);
  if (d < 1) { [dx, dy] = E.face(h); d = 1; }
  const ax = dx / d, ay = dy / d;
  faceAim(h, ax, ay);
  const len = wallCut(E, h, ax, ay, Math.min(d, reach));
  return [h.x + ax * len, h.y + ay * len * E.squash, ax, ay];
}
// 손에 든 각성 검의 패시브 — 평타가 맞힌 대상 hits
function awPassive(E, g, h, wid, hits) {
  const s = st(h);
  if (wid === "aw_frost") {                           // 서리의 흔적 — 맞힐 때마다 0.5초씩 쌓여 최대 2초
    const P = AW.aw_frost.passive;
    for (const o of hits) {
      const m = s.fr.get(o), n = m && s.clk - m.at < P.max ? m.n + 1 : 1;
      s.fr.set(o, { n, at: s.clk });
      slowFoe(E, g, h, o, P.amt, Math.min(P.max, n * P.per));
    }
    if (s.fr.size > 40) for (const [o, m] of s.fr) if (s.clk - m.at > P.max) s.fr.delete(o);
  } else if (wid === "aw_flame" && s.emb >= AW.aw_flame.passive.need) {   // 잔불 수확 — 불똥 3개로 불꽃 회오리
    const P = AW.aw_flame.passive, src = makeSrc(E, h, "wm_ember");
    s.emb -= P.need;
    for (const o of hitCircle(E, g, h, h.x, h.y, P.r, h.map)) strike(E, g, h, src, o, P.mul);
    E.fx(g, h.map, { kind: "sk_wm_whirl", x: h.x, y: h.y, pi: h.pi, r: wide(E, h, P.r), t: 0.6, life: 0.6, snd: "slash" });
  }
}

/* 빙결의 서약 — 영겁의 빙하: 철퇴를 앞 150 자리에 내려찍는다 → 빙판 6초(0.5초마다 12회 · 슬로우 60%) → 얼음 결정 폭발 */
function awFrost(E, g, h, i, w, hand) {
  const z = acZoneDur(h), A = zoned(acFarOf(h, AW.aw_frost), z), [ax, ay] = aimDir(E, g, h, A.ahead + A.r);
  const len = wallCut(E, h, ax, ay, A.ahead), x = h.x + ax * len, y = h.y + ay * len * E.squash;
  st(h).acts.push({ k: "aw_frost", t: 0, i: 0, x, y, z, src: makeSrc(E, h, "aw_frost") });
  if (hand) st(h).sw = 0.22; else sendOut(E, g, h, i, w, [[x, y - 30]], A.slamAt + 0.2);
  const life = A.slamAt + A.dur + 1.2;
  E.fx(g, h.map, { kind: "sk_wm_frost", x, y, pi: h.pi, r: wide(E, h, A.r), slamAt: A.slamAt, dur: A.dur, rise: A.rise, t: life, life, snd: "ice" });
}
function tickFrost(E, g, h, q) {
  const A = zoned(acFarOf(h, AW.aw_frost), q.z);
  if (q.i === 0 && q.t >= A.slamAt) { shake(g, h, 0.2); q.i = 1; }
  while (q.i >= 1 && q.i <= A.n && q.t >= A.slamAt + (q.i === A.n ? A.dur : q.i * A.tick)) {
    const last = q.i === A.n;
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) {
      strike(E, g, h, q.src, o, A.mul + (last ? A.end : 0));   // 마지막 틱에 결정 폭발을 함께
      if (!last) slowFoe(E, g, h, o, A.slow, A.slowT);
    }
    if (last) shake(g, h, 0.35);
    q.i++;
  }
  return q.i <= A.n;
}

/* 홍련의 재앙 — 겁화난무: 둘레 20회 참격(0.067초마다) → 검을 내려찍어 광역 폭발. 손에서 쓰면 불똥 15 */
function awFlame(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_flame), s = st(h);
  let x = h.x, y = h.y;
  if (!hand) { [x, y] = aimSpot(E, g, h, A.reach, 200); sendOut(E, g, h, i, w, [[x, y - 30]], A.endAt + 0.1); }
  else { s.sw = 0.22; s.emb = Math.min(AW.aw_flame.passive.max, s.emb + A.embers); }
  s.acts.push({ k: "aw_flame", t: 0, i: 0, x, y, hand, src: makeSrc(E, h, "aw_flame") });
  const life = A.endAt + 1.4;
  E.fx(g, h.map, { kind: "sk_wm_flame", x, y, pi: h.pi, follow: hand ? 1 : 0, r: wide(E, h, A.r), n: A.n, gap: A.gap, endAt: A.endAt, endR: wide(E, h, A.endR), t: life, life, snd: "slash" });
}
function tickFlame(E, g, h, q) {
  const A = acFarOf(h, AW.aw_flame), x = q.hand ? h.x : q.x, y = q.hand ? h.y : q.y;
  while (q.i < A.n && q.t >= 0.05 + q.i * A.gap) { for (const o of hitCircle(E, g, h, x, y, A.r, q.src.map)) strike(E, g, h, q.src, o, A.mul); q.i++; }
  if (q.i === A.n && q.t >= A.endAt) { for (const o of hitCircle(E, g, h, x, y, A.endR, q.src.map)) strike(E, g, h, q.src, o, A.end); shake(g, h, 0.35); q.i++; }
  return q.i <= A.n;
}

/* 아스트라 — 성해검진: 지점에 별빛 검 12자루(반경 300) → 4초 회전 참격(0.25초마다 · 슬로우 30%) → 중앙으로 동시에 돌진 */
function awStar(E, g, h, i, w, hand) {
  const z = acZoneDur(h), A = zoned(acFarOf(h, AW.aw_star), z), [x, y] = aimSpot(E, g, h, A.reach, 250);
  st(h).acts.push({ k: "aw_star", t: 0, i: 0, x, y, z, src: makeSrc(E, h, "aw_star") });
  if (hand) st(h).sw = 0.22; else sendOut(E, g, h, i, w, [[x, y - 90]], A.prep);
  const life = A.prep + A.dur + A.endAt + 0.9;
  E.fx(g, h.map, { kind: "sk_wm_star", x, y, pi: h.pi, r: wide(E, h, A.r), n: A.swords, prep: A.prep, dur: A.dur, endAt: A.endAt, t: life, life, snd: "orb" });
}
function tickStar(E, g, h, q) {
  const A = zoned(acFarOf(h, AW.aw_star), q.z), n = Math.floor(A.dur / A.tick + 1e-6);
  while (q.i < n && q.t >= A.prep + (q.i + 1) * A.tick) {
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) { strike(E, g, h, q.src, o, A.mul); slowFoe(E, g, h, o, A.slow, A.slowT); }
    q.i++;
  }
  if (q.i === n && q.t >= A.prep + A.dur + A.endAt) { for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) strike(E, g, h, q.src, o, A.end); shake(g, h, 0.3); q.i++; }
  return q.i <= n;
}

/* 흑멸 — 멸계의 연격. 한 타: 0 경직 · 1 밀어내기 · 2 내려치기(검은 기둥). arc 면 앞 부채꼴만(손), 아니면 둘레(날아간 낫) */
function shadowHit(E, g, h, src, n, x, y, ax, ay, arc) {
  const A = acFarOf(h, AW.aw_shadow);
  if (n === 2) {
    const cx = x + (arc ? ax * A.slamAt : 0), cy = y + (arc ? ay * A.slamAt * E.squash : 0);
    for (const o of hitCircle(E, g, h, cx, cy, A.slamR, src.map)) strike(E, g, h, src, o, A.mul3);
    E.fx(g, src.map, { kind: "sk_wm_shadow", x: cx, y: cy, n, ax, ay, r: wide(E, h, A.slamR), pi: h.pi, t: 1.2, life: 1.2, snd: "ilSlash" });
    shake(g, h, 0.25);
    return;
  }
  const cosHalf = Math.cos(A.arc);
  for (const o of hitCircle(E, g, h, x, y, A.r, src.map)) {
    const dx = o.x - x, dy = (o.y - y) / E.squash, d = Math.hypot(dx, dy) || 1;
    if (arc && (dx * ax + dy * ay) / d < cosHalf && d > 30) continue;
    strike(E, g, h, src, o, n ? A.mul2 : A.mul1);
    if (!movable(E, o)) continue;
    if (n === 0) E.cc(g, h, o, { stun: A.stun1 });
    else { const px = d > 1 ? dx / d : ax, py = d > 1 ? dy / d : ay; E.cc(g, h, o, { kb: [px, py, wallCut(E, h, px, py, A.push, o.x, o.y)] }); }
  }
  E.fx(g, src.map, { kind: "sk_wm_shadow", x, y, n, ax, ay, r: wide(E, h, A.r), arc: arc ? 1 : 0, pi: h.pi, t: 0.8, life: 0.8, snd: "slash" });
}
function awShadow(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_shadow), s = st(h);
  if (hand) {                                         // 손 — 10초 지속, 대기는 지속이 끝난 뒤부터(기존 규칙)
    s.buff = { id: w.id, t: A.dur, n: 0, src: makeSrc(E, h, "aw_shadow") };   // 결투 한 번 시전 한도는 10초 전체가 함께 쓴다
    s.cd[w.id] = A.dur + A.cd * (1 - wmCdCut(jobOf(h), w.kind));
    E.fx(g, h.map, { kind: "sk_wm_shbuff", x: h.x, y: h.y, pi: h.pi, t: 0.9, life: 0.9, snd: "enCharge" });
    return;
  }
  const [x, y, ax, ay] = aimSpot(E, g, h, A.reach, 180);
  s.acts.push({ k: "aw_shadow", t: 0, i: 0, x, y, ax, ay, src: makeSrc(E, h, "aw_shadow") });
  sendOut(E, g, h, i, w, [[x, y - 30]], A.setGap * 2 + 0.25);
}
function tickShadow(E, g, h, q) {
  const A = acFarOf(h, AW.aw_shadow);
  while (q.i < 3 && q.t >= 0.04 + q.i * A.setGap) { shadowHit(E, g, h, q.src, q.i, q.x, q.y, q.ax, q.ay, false); q.i++; }
  return q.i < 3;
}

/* 여명의 단죄 — 천상의 심판: 반격 자세 1초. 그 안에 맞으면 막고 신성 충격파 → 손이면 1.5초 동안 추가 입력.
   슬롯이면 대검이 앞에서 자세를 잡고 첫 단계만 · 못 받으면 대기를 절반 돌려준다(부록 D 5) */
function awHoly(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_holy), s = st(h), [ax, ay] = aimDir(E, g, h, A.r);
  s.stance = A.stance; s.parry = 0; s.win = 0;
  s.acts.push({ k: "aw_holy", t: 0, hand, id: w.id, src: makeSrc(E, h, "aw_holy") });
  if (!hand) sendOut(E, g, h, i, w, [[ax * 40, ay * 40 * E.squash - 6]], A.stance, { rel: 1, grow: 1.5 });
  else s.sw = 0.22;
  E.fx(g, h.map, { kind: "sk_wm_holy", x: h.x, y: h.y, pi: h.pi, stance: A.stance, t: A.stance + 0.3, life: A.stance + 0.3, snd: "enCharge" });
  s.stanceFx = g.fx.at(-1);
}
function tickHoly(E, g, h, q) {
  const A = acFarOf(h, AW.aw_holy), s = st(h);
  if (s.parry) {                                      // 막았다 — 둘레 신성 충격파
    s.parry = 0; s.stance = 0; s.inv = Math.max(s.inv, A.inv);
    for (const o of hitCircle(E, g, h, h.x, h.y, A.r, q.src.map)) { strike(E, g, h, q.src, o, A.mul); if (movable(E, o)) E.cc(g, h, o, { stun: A.stun }); }
    if (s.stanceFx) s.stanceFx.life = s.stanceFx.t = 0;
    E.fx(g, h.map, { kind: "sk_wm_holyhit", x: h.x, y: h.y, pi: h.pi, r: wide(E, h, A.r), t: 1.1, life: 1.1, snd: "enHyper" });
    shake(g, h, 0.3);
    if (q.hand) { s.win = A.gap; s.winSrc = q.src; call(E, g, h, "반격! 같은 키 · 평타", C.gold); }
    return false;
  }
  if (q.t < A.stance) return true;
  s.stance = 0;                                       // 아무도 치지 않았다 — 슬롯이면 대기 절반을 돌려준다
  if (!q.hand) s.cd[q.id] = Math.min(s.cd[q.id] || 0, AW.aw_holy.cd * (1 - A.refund));
  return false;
}
function holyFall(E, g, h) {
  const A = acFarOf(h, AW.aw_holy.fall), s = st(h), [x, y] = aimSpot(E, g, h, A.reach, A.ahead);
  s.win = 0; s.sw = 0.22;
  s.acts.push({ k: "aw_holyfall", t: 0, x, y, src: s.winSrc || makeSrc(E, h, "aw_holy") });
  E.fx(g, h.map, { kind: "sk_wm_holyfall", x, y, pi: h.pi, r: wide(E, h, A.r), at: A.at, t: A.at + 1.4, life: A.at + 1.4, snd: "enHyper" });
}
function tickHolyFall(E, g, h, q) {
  const A = acFarOf(h, AW.aw_holy.fall);
  if (q.t < A.at) return true;
  for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) { strike(E, g, h, q.src, o, A.mul); if (movable(E, o)) E.cc(g, h, o, { stun: A.stun }); }
  shake(g, h, 0.45);
  return false;
}
function holyWave(E, g, h) {
  const A = acFarOf(h, AW.aw_holy.wave), s = st(h), [ax, ay] = aimDir(E, g, h, A.len);
  s.win = 0; s.sw = 0.22;
  const len = wallCut(E, h, ax, ay, A.len);
  s.acts.push({ k: "aw_holywave", t: 0, x: h.x, y: h.y, ax, ay, len, hit: new Set(), src: s.winSrc || makeSrc(E, h, "aw_holy") });
  E.fx(g, h.map, { kind: "sk_wm_holywave", x: h.x, y: h.y, ax, ay, len, w: A.w, pi: h.pi, fly: len / A.speed, t: len / A.speed + 0.5, life: len / A.speed + 0.5, snd: "slash" });
  return WM_BASIC.sword.gap;
}
function tickHolyWave(E, g, h, q) {
  const A = acFarOf(h, AW.aw_holy.wave), front = q.t * A.speed;
  for (const { o, along } of band(E, g, h, q.x, q.y, q.ax, q.ay, Math.min(q.len, front), wide(E, h, A.w), q.src.map)) {
    if (q.hit.has(o) || along > front) continue;
    q.hit.add(o);
    strike(E, g, h, q.src, o, A.mul);
    if (movable(E, o)) E.cc(g, h, o, { kb: [q.ax, q.ay, wallCut(E, h, q.ax, q.ay, A.kb, o.x, o.y)] });
  }
  return front < q.len;
}
/* ── 각성 활 4종(통합 기획서 4장 · 부록 D, 12월 6일) ──
   재입력 단계(홍련 관통 강화 화살 · 황금천익 2 · 3단계)는 손에 든 상태에서만 같은 키로 잇는다(s.re). 슬롯 명령은 첫 단계만. */
// 날아가는 화살 하나 — 길 위에서 처음 닿은 적에게 onHit(o, x, y), 끝까지 못 맞히면 onMiss. 화면 fx 는 맞은 자리에서 멈춘다
function shoot(E, g, h, o) {
  const len = wallCut(E, h, o.ax, o.ay, o.range, o.x, o.y), v = o.v * E.speed(h), fly = len / v;
  E.fx(g, h.map, { kind: "sk_wm_awshot", x: o.x, y: o.y, ax: o.ax, ay: o.ay, len, fly, look: o.look, big: o.big || 1, pi: h.pi, t: fly + 0.35, life: fly + 0.35, snd: o.snd });
  st(h).acts.push({ k: "aw_shot", t: 0, len, ...o, v, fx: g.fx.at(-1) });
}
function tickAwShot(E, g, h, q) {
  const d = Math.min(q.len, q.t * q.v), x = q.x + q.ax * d, y = q.y + q.ay * d * E.squash;
  const o = nearest(E, g, h, x, y, q.hitR, q.src.map);
  if (o) {
    if (q.fx) { q.fx.len = d; q.fx.fly = Math.min(q.fx.fly, q.t); q.fx.life = q.fx.t = q.t + 0.35; }   // 그림은 맞은 자리에서 터진다
    q.onHit(o, x, y);
    return false;
  }
  if (d >= q.len) { if (q.onMiss) q.onMiss(x, y); return false; }
  return true;
}
const aimFrom = (E, g, h, range) => { const o = nearest(E, g, h, h.x, h.y, range, h.map); if (!o) return aimDir(E, g, h, range); const dx = o.x - h.x, dy = (o.y - h.y) / E.squash, d = Math.hypot(dx, dy) || 1; faceAim(h, dx / d, dy / d); return [dx / d, dy / d]; };
const reOpen = (h, id, stage, t, more) => { st(h).re = { id, stage, t, ...more }; };

/* 마그마 피어서 — 홍련 관통 */
function awLava(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_lava_bow), [ax, ay] = aimDir(E, g, h, A.range), src = makeSrc(E, h, "aw_lava");
  if (!hand) sendOut(E, g, h, i, w, [[ax * 46, ay * 46 * E.squash - 30]], A.range / A.v + 0.1, { rel: 1, grow: 1.4 });
  else st(h).sw = 0.18;
  shoot(E, g, h, { x: h.x, y: h.y, ax, ay, v: A.v, range: A.range, hitR: A.hitR, src, look: "lava", snd: "shot",
    onHit: (o) => { strike(E, g, h, src, o, A.mul1); if (hand && handId(h) === w.id) { reOpen(h, w.id, 2, A.gap, { src }); call(E, g, h, "다시 눌러 강화 화살", w.color); } } });
}
function lavaBig(E, g, h, re) {
  const A = acFarOf(h, AW.aw_lava_bow), s = st(h), [ax, ay] = aimDir(E, g, h, A.len), len = wallCut(E, h, ax, ay, A.len);
  const P = A.passive, mark = s.pierce && s.pierce.n >= P.max && s.clk - s.pierce.at < P.fade;
  s.re = null; s.sw = 0.22; if (mark) s.pierce = null;
  const q = { k: "aw_lava", t: 0, x: h.x, y: h.y, ax, ay, len, src: re.src, hit: new Set(), boom: 0, tick: 0, k1: mark ? P.bonus : 1 };
  s.acts.push(q);
  E.fx(g, h.map, { kind: "sk_wm_lava", x: h.x, y: h.y, ax, ay, len, w: A.w, fly: len / 2400, boom: A.boom, boomGap: A.boomGap, boomR: A.boomR, lava: A.lava, mark: mark ? 1 : 0, pi: h.pi,
    t: len / 2400 + A.lava + 0.6, life: len / 2400 + A.lava + 0.6, snd: "enCharge" });
}
function tickLava(E, g, h, q) {
  const A = acFarOf(h, AW.aw_lava_bow), fly = q.len / 2400, front = Math.min(q.len, q.t * 2400);
  for (const { o, along } of band(E, g, h, q.x, q.y, q.ax, q.ay, front, wide(E, h, A.w), q.src.map)) {
    if (q.hit.has(o) || along > front) continue;
    q.hit.add(o); strike(E, g, h, q.src, o, A.mul2 * q.k1);
  }
  while (q.boom < A.boom && q.t >= fly + q.boom * A.boomGap) {   // 경로를 따라 차례로 화염 폭발
    const d = q.len * (q.boom + 0.5) / A.boom, x = q.x + q.ax * d, y = q.y + q.ay * d * E.squash;
    for (const o of hitCircle(E, g, h, x, y, A.boomR, q.src.map)) strike(E, g, h, q.src, o, A.boomMul);
    q.boom++;
  }
  while (q.tick < A.lava / A.tick && q.t >= fly + (q.tick + 1) * A.tick) {   // 용암 지대
    for (const { o } of band(E, g, h, q.x, q.y, q.ax, q.ay, q.len, wide(E, h, A.w), q.src.map)) strike(E, g, h, q.src, o, A.lavaMul);
    q.tick++;
  }
  return q.tick < A.lava / A.tick;
}

/* 흑영궁 — 망령의 추격 */
function awGhost(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_shadow_bow), [ax, ay] = aimDir(E, g, h, A.range), src = makeSrc(E, h, "aw_ghost");
  if (!hand) sendOut(E, g, h, i, w, [[ax * 46, ay * 46 * E.squash - 30]], A.range / A.v + 0.1, { rel: 1, grow: 1.4 });
  else st(h).sw = 0.18;
  shoot(E, g, h, { x: h.x, y: h.y, ax, ay, v: A.v, range: A.range, hitR: A.hitR, src, look: "ghost", snd: "shot",
    onHit: (o) => {
      strike(E, g, h, src, o, A.mul);
      if (movable(E, o)) E.cc(g, h, o, { stun: A.air });
      st(h).acts.push({ k: "aw_ghost", t: 0, i: 0, o, x: o.x, y: o.y, src });
      E.fx(g, src.map, { kind: "sk_wm_ghost", ...(isHero(o) ? { hp: o.pi } : { mob: o.id }), x: o.x, y: o.y, n: A.clones, R: wide(E, h, A.cloneR), at0: A.at0, gap: A.gap, boomR: A.boomR, pi: h.pi,
        t: A.at0 + A.gap * A.clones + 1.1, life: A.at0 + A.gap * A.clones + 1.1, snd: "ilSlash" });
    } });
}
function tickGhost(E, g, h, q) {
  const A = acFarOf(h, AW.aw_shadow_bow), live = E.alive(g, h, q.o, q.src.map);
  if (live) { q.x = q.o.x; q.y = q.o.y; }
  while (q.i < A.clones && q.t >= A.at0 + q.i * A.gap) { if (live) strike(E, g, h, q.src, q.o, A.cloneMul); q.i++; }
  if (q.i === A.clones && q.t >= A.at0 + A.clones * A.gap) {   // 마지막 화살 — 암흑 폭발(분신은 다른 표적을 더 만들지 않는다)
    for (const o of hitCircle(E, g, h, q.x, q.y, A.boomR, q.src.map)) strike(E, g, h, q.src, o, A.boomMul);
    shake(g, h, 0.2); q.i++;
  }
  return q.i <= A.clones;
}

/* 황도십이궁 — 십이성좌 */
function awZodiac(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_star_bow), [x, y] = aimSpot(E, g, h, A.reach, 300);
  st(h).acts.push({ k: "aw_zodiac", t: 0, i: 0, x, y, src: makeSrc(E, h, "aw_zodiac") });
  if (!hand) sendOut(E, g, h, i, w, [[h.x, h.y - 120]], A.prep, { grow: 1.6 }); else st(h).sw = 0.18;
  const life = A.prep + A.n * A.gap + A.lastAt + 1.4;
  E.fx(g, h.map, { kind: "sk_wm_zodiac", x, y, r: wide(E, h, A.r), n: A.n, prep: A.prep, gap: A.gap, lastAt: A.lastAt, hx: h.x, hy: h.y, pi: h.pi, t: life, life, snd: "orb" });
}
function tickZodiac(E, g, h, q) {
  const A = acFarOf(h, AW.aw_star_bow);
  const pick = (k) => {                              // 흩어 겨눔 — 가운데에서 가까운 차례로 돌아가며, 보스만 있으면 보스에 모인다
    const list = hitCircle(E, g, h, q.x, q.y, A.r, q.src.map).sort((a, b) => sq(E, q.x, q.y, a) - sq(E, q.x, q.y, b));
    return list.length ? list[k % list.length] : null;
  };
  while (q.i < A.n && q.t >= A.prep + q.i * A.gap) {
    const o = pick(q.i), a = q.i / A.n * Math.PI * 2 - Math.PI / 2;
    const sx = q.x + Math.cos(a) * A.r * 0.8, sy = q.y - 190 + Math.sin(a) * A.r * 0.25;
    const tx = o ? o.x : q.x + Math.cos(a * 3) * A.r * 0.5, ty = o ? o.y : q.y + Math.sin(a * 3) * A.r * 0.5 * E.squash;
    if (o) strike(E, g, h, q.src, o, A.mul);
    E.fx(g, q.src.map, { kind: "sk_wm_starshot", x: tx, y: ty, sx, sy, pi: h.pi, t: 0.5, life: 0.5 });
    q.i++;
  }
  if (q.i === A.n && q.t >= A.prep + A.n * A.gap + A.lastAt) {   // 13번째 — 별자리가 합쳐진 큰 화살
    const list = hitCircle(E, g, h, q.x, q.y, A.r, q.src.map), o = list.find((m) => E.boss(m)) || pick(0);
    if (o) strike(E, g, h, q.src, o, A.last);
    E.fx(g, q.src.map, { kind: "sk_wm_starshot", x: o ? o.x : q.x, y: o ? o.y : q.y, sx: q.x, sy: q.y - 240, big: 1, pi: h.pi, t: 1.2, life: 1.2, snd: "enHyper" });
    shake(g, h, 0.3); q.i++;
  }
  return q.i <= A.n;
}

/* 솔라리스 — 황금천익. 단계마다 사거리 안 가장 가까운 적을 스스로 겨눈다 */
function goldArrow(E, g, h, src, mul, re, flag, look = "gold") {
  const A = acFarOf(h, AW.aw_gold_bow), [ax, ay] = aimFrom(E, g, h, A.range);
  shoot(E, g, h, { x: h.x, y: h.y, ax, ay, v: A.v, range: A.range, hitR: A.hitR, src, look, snd: "shot",
    onHit: (o) => { strike(E, g, h, src, o, mul); if (re && flag) re[flag] = 1; } });
}
function move(E, g, h, k, dx, dy, dur) { st(h).acts.push({ k: "aw_move", t: 0, dur, fx0: h.x, fy0: h.y, dx: dx * k, dy: dy * k * E.squash }); }
function tickMove(E, g, h, q) { const u = Math.min(1, q.t / q.dur); h.x = q.fx0 + q.dx * u; h.y = q.fy0 + q.dy * u; E.keep(h, h.map); return u < 1; }
function awGold(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_gold_bow), src = makeSrc(E, h, "aw_gold"), [ax, ay] = aimFrom(E, g, h, A.range);
  if (!hand) { sendOut(E, g, h, i, w, [[-ax * 60, -ay * 60 * E.squash - 40]], 0.35, { rel: 1, grow: 1.3 }); goldArrow(E, g, h, src, A.mul1); return; }
  E.stop(h); move(E, g, h, A.back, -ax, -ay, A.time);   // 손 — 뒤로 도약(비행 외형만으로 무적은 없다)
  const re = { id: w.id, stage: 2, t: A.gap + A.time, src, hit1: 0, hit2: 0 };
  st(h).re = re; st(h).sw = 0.18;
  goldArrow(E, g, h, src, A.mul1, re, "hit1");
  E.fx(g, h.map, { kind: "sk_wm_wings", x: h.x, y: h.y, pi: h.pi, stage: 1, t: A.time + 0.5, life: A.time + 0.5, snd: "enCharge" });
}
function goldNext(E, g, h, re) {
  const A = acFarOf(h, AW.aw_gold_bow), s = st(h);
  if (re.stage === 2) {
    const [ax, ay] = aimFrom(E, g, h, A.range);
    E.stop(h); move(E, g, h, A.fwd, ax, ay, A.n2 * A.gap2 + 0.05);
    s.re = { ...re, stage: 3, t: A.gap + A.n2 * A.gap2 + 0.3 };
    s.acts.push({ k: "aw_volley", t: 0, i: 0, n: A.n2, gap: A.gap2, mul: A.mul2, src: re.src, re: s.re, flag: "hit2" });
    E.fx(g, h.map, { kind: "sk_wm_wings", x: h.x, y: h.y, pi: h.pi, stage: 2, t: 0.7, life: 0.7, snd: "shot" });
    return;
  }
  s.re = null;
  if (!(re.hit1 && re.hit2)) { no(E, g, h, "두 단계를 모두 맞혀야 열린다", C.warn); return; }
  s.acts.push({ k: "aw_rain", t: 0, i: 0, src: re.src });
  E.fx(g, h.map, { kind: "sk_wm_wings", x: h.x, y: h.y, pi: h.pi, stage: 3, rise: A.rise, n: A.n3, gap: A.gap3, t: A.rise + A.n3 * A.gap3 + 0.6, life: A.rise + A.n3 * A.gap3 + 0.6, snd: "enHyper" });
}
function tickVolley(E, g, h, q) {
  while (q.i < q.n && q.t >= q.i * q.gap) { goldArrow(E, g, h, q.src, q.mul, q.re, q.flag); q.i++; }
  return q.i < q.n;
}
function tickRain(E, g, h, q) {                      // 3단계 — 날아올라 15발. 가까운 적 둘레에 흩뿌린다
  const A = acFarOf(h, AW.aw_gold_bow);
  while (q.i < A.n3 && q.t >= A.rise + q.i * A.gap3) {
    const list = hitCircle(E, g, h, h.x, h.y, A.range, h.map).sort((a, b) => sq(E, h.x, h.y, a) - sq(E, h.x, h.y, b));
    const o = list.length ? list[q.i % Math.min(3, list.length)] : null;
    const ox = (rnd(q.i) - 0.5) * A.spread, oy = (rnd(q.i, 3) - 0.5) * A.spread * E.squash;
    const tx = o ? o.x + ox * 0.3 : h.x + E.face(h)[0] * 240 + ox, ty = o ? o.y + oy * 0.3 : h.y + oy;
    if (o) strike(E, g, h, q.src, o, A.mul3);
    E.fx(g, h.map, { kind: "sk_wm_starshot", x: tx, y: ty, sx: h.x + (rnd(q.i, 5) - 0.5) * 60, sy: h.y - 150, gold: 1, pi: h.pi, t: 0.4, life: 0.4 });
    q.i++;
  }
  return q.i < A.n3;
}
const rnd = (a, b = 0) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/* ── 각성 지팡이 4종(통합 기획서 5장, 12월 6일) — 모두 지점 지정 장판. 슬롯이면 지팡이가 지점 위로 날아가 시전하고 돌아오고 장판은 남는다 ── */
function staffCast(E, g, h, i, w, hand, A, k, busy, fx) {
  const [x, y] = aimSpot(E, g, h, A.reach, 280);
  st(h).acts.push({ k, t: 0, i: 0, x, y, z: acZoneDur(h), src: makeSrc(E, h, k) });
  if (!hand) sendOut(E, g, h, i, w, [[x, y - 120]], busy, { grow: 1.5 }); else st(h).sw = 0.2;
  E.fx(g, h.map, { x, y, pi: h.pi, hx: h.x, hy: h.y, ...fx });
}
/* 헬리오스 — 태양의 추락 */
function awSun(E, g, h, i, w, hand) {
  const A = zoned(acFarOf(h, AW.aw_flame_staff), acZoneDur(h)), life = A.prep + A.zone + 0.8;
  staffCast(E, g, h, i, w, hand, A, "aw_sun", A.prep, { kind: "sk_wm_sun", r: A.r, prep: A.prep, zone: A.zone, t: life, life, snd: "enCharge" });
}
function tickSun(E, g, h, q) {
  const A = zoned(acFarOf(h, AW.aw_flame_staff), q.z);
  if (q.i === 0 && q.t >= A.prep) {                   // 충돌 — 대폭발 · 넉백
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) {
      strike(E, g, h, q.src, o, A.mul);
      if (!movable(E, o)) continue;
      const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, d = Math.hypot(dx, dy) || 1;
      E.cc(g, h, o, { kb: [dx / d, dy / d, wallCut(E, h, dx / d, dy / d, A.kb, o.x, o.y)] });
    }
    shake(g, h, 0.5); q.i = 1;
  }
  while (q.i >= 1 && q.i <= A.zone / A.tick && q.t >= A.prep + q.i * A.tick) {   // 화염 지대
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) { strike(E, g, h, q.src, o, A.zoneMul); slowFoe(E, g, h, o, A.slow, A.slowT); }
    q.i++;
  }
  return q.i <= A.zone / A.tick;
}
/* 뇌신의 홀 — 천뢰의 감옥 */
function awPrison(E, g, h, i, w, hand) {
  const A = zoned(acFarOf(h, AW.aw_thunder_staff), acZoneDur(h)), life = A.at0 + A.dur + A.endAt + 0.8;
  staffCast(E, g, h, i, w, hand, A, "aw_prison", A.at0, { kind: "sk_wm_prison", r: A.r, at0: A.at0, dur: A.dur, gap: A.gap, endAt: A.endAt, endR: A.endR, t: life, life, snd: "enCharge" });
}
function tickPrison(E, g, h, q) {
  const A = zoned(acFarOf(h, AW.aw_thunder_staff), q.z);
  while (q.i < A.n && q.t >= A.at0 + (q.i + 1) * A.gap) {
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) { strike(E, g, h, q.src, o, A.mul); if (movable(E, o)) E.cc(g, h, o, { stun: A.stun }); }
    q.i++;
  }
  if (q.i === A.n && q.t >= A.at0 + A.dur + A.endAt) {   // 기둥의 전력이 중앙으로 — 집중 낙뢰
    for (const o of hitCircle(E, g, h, q.x, q.y, A.endR, q.src.map)) strike(E, g, h, q.src, o, A.end);
    shake(g, h, 0.45); q.i++;
  }
  return q.i <= A.n;
}
/* 이벤트 호라이즌 — 사건의 지평선 */
function awHole(E, g, h, i, w, hand) {
  const A = zoned(acFarOf(h, AW.aw_galaxy_staff), acZoneDur(h)), life = A.dur + 1.2;
  staffCast(E, g, h, i, w, hand, A, "aw_hole", 0.35, { kind: "sk_wm_hole", r: A.r, dur: A.dur, coreR: A.coreR, t: life, life, snd: "orb" });
}
function tickHole(E, g, h, q, dt) {
  const A = zoned(acFarOf(h, AW.aw_galaxy_staff), q.z), n = Math.floor(A.dur / A.tick + 1e-6);
  if (q.t < A.dur) for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) {   // 가까울수록 세게 끌어당긴다(보스 · 허수아비 · 사람은 그대로)
    const k = 1 - Math.min(1, sq(E, q.x, q.y, o) / A.r);
    E.pull(g, o, q.x, q.y, (A.pull[0] + (A.pull[1] - A.pull[0]) * k) * dt);
  }
  while (q.i < n && q.t >= (q.i + 1) * A.tick) {
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) { strike(E, g, h, q.src, o, A.mul); slowFoe(E, g, h, o, A.slow, A.slowT); }
    q.i++;
  }
  if (q.i === n && q.t >= A.dur - 1e-6) {             // 압축 뒤 폭발 — 중심 +40% · 바깥으로 넉백
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) {
      const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, d = Math.hypot(dx, dy) || 1;
      strike(E, g, h, q.src, o, A.end * (d <= A.coreR ? A.core : 1));
      if (movable(E, o)) E.cc(g, h, o, { kb: [dx / d, dy / d, wallCut(E, h, dx / d, dy / d, A.kb, o.x, o.y)] });
    }
    shake(g, h, 0.5); q.i++;
  }
  return q.i <= n;
}
/* 세라핌의 홀 — 천상의 심판대 */
function awJudge(E, g, h, i, w, hand) {
  const A = acFarOf(h, AW.aw_holy_staff), life = A.at0 + A.n * A.gap + A.endAt + 1.1;
  staffCast(E, g, h, i, w, hand, A, "aw_judge", A.at0, { kind: "sk_wm_judge", r: A.r, at0: A.at0, gap: A.gap, n: A.n, endAt: A.endAt, beamR: A.beamR, t: life, life, snd: "enCharge" });
}
function tickJudge(E, g, h, q) {
  const A = acFarOf(h, AW.aw_holy_staff);
  while (q.i < A.n && q.t >= A.at0 + q.i * A.gap) {    // 작은 광선 — 범위 안 적을 돌아가며, 없으면 빈자리
    const list = hitCircle(E, g, h, q.x, q.y, A.r, q.src.map).sort((a, b) => sq(E, q.x, q.y, a) - sq(E, q.x, q.y, b));
    const o = list.length ? list[q.i % list.length] : null, a = rnd(q.i, 7) * Math.PI * 2, rr = A.r * 0.7 * Math.sqrt(rnd(q.i, 9));
    const bx = o ? o.x : q.x + Math.cos(a) * rr, by = o ? o.y : q.y + Math.sin(a) * rr * E.squash;
    for (const m of hitCircle(E, g, h, bx, by, A.beamR, q.src.map)) strike(E, g, h, q.src, m, A.mul);
    E.fx(g, q.src.map, { kind: "sk_wm_ray", x: bx, y: by, r: wide(E, h, A.beamR), pi: h.pi, t: 0.6, life: 0.6 });
    q.i++;
  }
  if (q.i === A.n && q.t >= A.at0 + A.n * A.gap + A.endAt) {   // 거대한 광선 — 일반 몹 기절 · 충격파 넉백
    for (const o of hitCircle(E, g, h, q.x, q.y, A.r, q.src.map)) {
      strike(E, g, h, q.src, o, A.end);
      if (!movable(E, o)) continue;
      const dx = o.x - q.x, dy = (o.y - q.y) / E.squash, d = Math.hypot(dx, dy) || 1;
      E.cc(g, h, o, { stun: A.stun }); E.cc(g, h, o, { kb: [dx / d, dy / d, wallCut(E, h, dx / d, dy / d, A.kb, o.x, o.y)] });
    }
    shake(g, h, 0.5); q.i++;
  }
  return q.i <= A.n;
}
const AW_CAST = { aw_frost: awFrost, aw_flame: awFlame, aw_star: awStar, aw_shadow: awShadow, aw_holy: awHoly,
  aw_lava_bow: awLava, aw_shadow_bow: awGhost, aw_star_bow: awZodiac, aw_gold_bow: awGold,
  aw_flame_staff: awSun, aw_thunder_staff: awPrison, aw_galaxy_staff: awHole, aw_holy_staff: awJudge };
const AW_TICK = { aw_frost: tickFrost, aw_flame: tickFlame, aw_star: tickStar, aw_shadow: tickShadow, aw_holy: tickHoly, aw_holyfall: tickHolyFall, aw_holywave: tickHolyWave,
  aw_shot: tickAwShot, aw_lava: tickLava, aw_ghost: tickGhost, aw_zodiac: tickZodiac, aw_move: tickMove, aw_volley: tickVolley, aw_rain: tickRain,
  aw_sun: tickSun, aw_prison: tickPrison, aw_hole: tickHole, aw_judge: tickJudge };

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
  const next = cleanWmJob({ ...j, slots: list, hand: 0 }, wmSlotMax(h));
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
  else if (req.op === "slots" && Array.isArray(req.list)) setSlots(E, g, h, req.list.slice(0, wmSlotMax(h)).map(String));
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
  const cur = s.acts; s.acts = [];                    // 틱 안에서 새로 생긴 기술(화살 · 분신)은 뒤에 붙인다
  s.acts = cur.filter((q) => {
    if (q.src && q.src.map !== h.map) return false;
    q.t += dt;
    return q.k === "shot" ? tickShot(E, g, h, q) : q.k === "sever" ? tickSever(E, g, h, q) : q.k === "brand" ? tickBrand(E, g, h, q) : q.k === "trinity" ? tickTrinity(E, g, h, q) : AW_TICK[q.k](E, g, h, q, dt);
  }).concat(s.acts);
  s.stance = Math.max(0, s.stance - dt);
  s.win = Math.max(0, s.win - dt);
  if (s.re && ((s.re.t -= dt) <= 0 || handId(h) !== s.re.id)) s.re = null;
  if (s.pierce && s.clk - s.pierce.at >= AW.aw_lava_bow.passive.fade) s.pierce = null;
  if (s.win > 0 && handId(h) !== "aw_holy") s.win = 0;
  if (s.buff) {                                       // 멸계의 연격 — 시간이 다 되거나 다른 무기를 들면 끝, 대기 10초가 그때부터
    s.buff.t -= dt;
    if (s.buff.t <= 0 || handId(h) !== s.buff.id) { s.cd[s.buff.id] = Math.min(s.cd[s.buff.id] || 0, AW.aw_shadow.cd); s.buff = null; }
  }
}
// 쓰러졌다 — 진행 중인 기술을 걷는다(날아간 무기는 자리로)
export function weaponmasterDown(E, g, h) {
  if (!h.wm) return;
  h.wm.acts = []; h.wm.away = {}; h.wm.inv = 0; h.wm.stance = 0; h.wm.win = 0; h.wm.buff = null; h.wm.re = null;
}
// 일섬·천단 손 돌진 중 무적(0.25초) · 천상의 심판 반격 자세 중 맞으면 그 공격을 막고 반격(다음 틱에 충격파)
export function weaponmasterGuard(h) {
  const s = h?.wm;
  if (!s) return false;
  if (s.stance > 0) { s.stance = 0; s.parry = 1; s.inv = Math.max(s.inv, AW.aw_holy.inv); return true; }
  return s.inv > 0;
}

/* ── 화면 값 ── */
export function weaponmasterView(h) {
  if (h && !h.wm && h.wmv) return h.wmv;               // 전용 서버 · 손님 화면 — 스냅샷 값(영웅 줄 71)
  if (!h || !weaponmasterOn(h)) return null;
  const j = job(h), s = h.wm;
  return {
    own: j.own, slots: j.slots, hand: j.hand, show: j.show, max: wmSlotMax(h), fight: s ? s.clk - s.fightAt < WM.fight : false,
    cd: Object.fromEntries(j.slots.map((id) => [id, s ? s.cd[id] || 0 : 0])),
    away: j.slots.map((_, i) => !!(s && s.away[i] > 0)), next: s ? s.next : -1, sw: s ? s.sw : 0,
    aim: !!(s && s.acts.some((q) => q.k === "trinity" && q.t < TR.prep)),
    re: s && s.re ? s.re.stage : 0, pierce: s && s.pierce ? s.pierce.n : 0,
    emb: s ? s.emb : 0, buff: s && s.buff ? s.buff.t : 0, win: s ? s.win : 0, stance: s ? s.stance : 0,
    lv: j.lv || 1, xp: j.xp || 0, tr: Array.isArray(j.tr) ? j.tr : [[0, 0], [0, 0], [0, 0]],   // 직업 레벨 · 연마(12월 11일)
  };
}
export { WM_SKILLS };

// 끄기 — 가진 무기 · 슬롯은 남긴다(다시 켜면 이어서)
export function dropWeaponmaster(h) {
  if (!h.bag || !h.bag.hj || h.bag.hj.active !== WEAPONMASTER_ID) return;
  h.bag.hj = { ...h.bag.hj, active: "" };
  h.wm = null; h.wmv = null;
  h.bag.v = (h.bag.v || 0) + 1;
}

/* ── 스냅샷 — 영웅 줄 71(12월 11일 테스트 서버). 칸은 뒤에만 더한다:
   [슬롯(WM_ALL 차례), 손, 보임, 최대, 전투, 대기(슬롯 차례), 날아감 비트, 다음, 칼 휘두름, 조준, 재입력, 관통, 불똥, 멸계, 반격 창, 반격 자세, 가진 무기(WM_ALL 차례)] */
const r1 = (v) => Math.round(v * 10) / 10;
export function packWm(h) {
  const v = weaponmasterView(h);
  if (!v || h.wmv) return 0;
  const ix = (id) => WM_ALL.indexOf(id);
  return [v.slots.map(ix), v.hand, v.show, v.max, v.fight ? 1 : 0, v.slots.map((id) => r1(v.cd[id] || 0)), v.away.reduce((n, a, i) => n | (a ? 1 << i : 0), 0), v.next,
    r1(v.sw), v.aim ? 1 : 0, v.re, v.pierce, v.emb, r1(v.buff), r1(v.win), r1(v.stance), v.own.map(ix), v.lv, v.xp, v.tr];
}
export function applyWm(h, a) {
  if (!Array.isArray(a)) { h.wmv = null; return; }
  const id = (i) => WM_ALL[i], slots = (a[0] || []).map(id).filter(Boolean), cd = a[5] || [];
  h.wmv = { slots, hand: +a[1] || 0, show: a[2] === 0 ? 0 : 1, max: +a[3] || WM.slotMax, fight: !!a[4], cd: Object.fromEntries(slots.map((w, i) => [w, +cd[i] || 0])),
    away: slots.map((_, i) => !!((+a[6] || 0) & (1 << i))), next: a[7] == null ? -1 : +a[7], sw: +a[8] || 0, aim: !!a[9], re: +a[10] || 0, pierce: +a[11] || 0, emb: +a[12] || 0,
    buff: +a[13] || 0, win: +a[14] || 0, stance: +a[15] || 0, own: (a[16] || []).map(id).filter(Boolean),
    lv: +a[17] || 1, xp: +a[18] || 0, tr: Array.isArray(a[19]) ? a[19] : [[0, 0], [0, 0], [0, 0]] };
}
