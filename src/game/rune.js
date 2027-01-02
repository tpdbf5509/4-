/* ── RPG 룬 — 판정 (수치는 runeData.js) ─────────────────────────────
   가방 bag.rn = { n 다음 번호, l [{ u 번호, k 종류, l 강화, s [[부가 차례, 값×10] …] }], e [위, 왼, 오, 아래 칸의 번호(0 빈칸)] }.
   가방은 손님에게도 가므로 늘 붙는 값(본 · 부가 능력치)은 방장 · 손님이 같은 셈을 한다.
   조건 효과(상호작용)의 시계 h.rnT 는 방장만 가진다. 걷기에 쓰는 조건 이동 속도만 스냅샷 영웅 줄 70(h.rnCs)으로 보낸다.
   결투장(arena)에서도 모두 듣는다(12월 28일 사용자 「능력치가 전부 적용이 돼야 해」, 전에는 이동 속도만). 이름에 「몬스터 · 보스」가 있는 것만 사람에게 듣지 않는다. */
import { RUNES, RUNE_SUBS, RUNE, RUNE_LINKS, RUNE_COND, RUNE_UNIQUE, interOf, runeVal, runeCost } from "./runeData.js";
import { isRuneDg } from "./dungeonData.js";
import { petAdd, petOn } from "./christmas.js";   // 크리스마스 펫 — 능력치를 룬 합에 더한다
import { acShieldDur } from "./abyssCards.js";   // 심연의 탑 강화 카드 — 탑 밖이면 1
import { duelShield, inDuel } from "./duelBalance.js";   // 결투장 보호막 60% — 서로 부르지만 함수 안에서만 쓴다
import { titleRune } from "./socialData.js";      // 칭호 % 몫(성탄의 별지기) — 룬 합에 더한다

const C = RUNE_COND;
const clampInt = (v, a, b) => Math.max(a, Math.min(b, Math.floor(Number(v) || 0)));

/* ── 가방 ─────────────────────────────────────────── */
export const newRn = () => ({ n: 1, l: [], e: [0, 0, 0, 0] });
export const runeCap = (h) => (h && h.admin ? RUNE.adminBagMax : RUNE.bagMax);
export function cleanRn(d, admin) {
  if (!d || typeof d !== "object" || !Array.isArray(d.l)) return undefined;
  const out = newRn();
  const seen = new Set();
  d.l.slice(0, admin ? RUNE.adminBagMax : RUNE.bagMax).forEach((q) => {
    if (!q) return;
    const u = Math.floor(Number(q.u)), k = Math.floor(Number(q.k));
    if (!(u > 0) || seen.has(u) || !(k >= 0 && k < RUNES.length)) return;
    const l = clampInt(q.l, 0, RUNE.max);
    const lines = RUNE.subAt.filter((at) => l >= at).length;      // 열린 줄 수보다 많은 줄은 버린다
    const s = (Array.isArray(q.s) ? q.s : []).slice(0, lines).filter((x) => Array.isArray(x) && x[0] >= 0 && x[0] < RUNE_SUBS.length)
      .map(([i, v]) => { const S = RUNE_SUBS[i]; return [Math.floor(i), clampInt(v, S.lo * 10, S.hi * 10)]; });
    seen.add(u);
    out.l.push({ u, k, l, s });
  });
  out.n = Math.max(1, Math.floor(Number(d.n) || 1), ...out.l.map((q) => q.u + 1));
  out.e = [0, 1, 2, 3].map((i) => { const u = Math.floor(Number(d.e && d.e[i]) || 0); return seen.has(u) ? u : 0; });
  out.e = out.e.map((u, i) => (out.e.indexOf(u) === i ? u : 0));   // 같은 룬을 두 칸에 끼지 않는다
  return out;
}
const rnOf = (h) => (h && h.bag && h.bag.rn) || null;
export const runeItem = (h, u) => rnOf(h)?.l.find((q) => q.u === u) || null;
export const runeSlots = (h) => { const rn = rnOf(h); return [0, 1, 2, 3].map((i) => (rn && rn.e[i] ? runeItem(h, rn.e[i]) : null)); };

/* ── 늘 붙는 값 — 가방이 바뀔 때만 다시 센다 ──────────────────────── */
const cache = new WeakMap();
const KEY_OF = ["atk", "crit", "cdmg", "aspd", "cdr", "hunt", "hp", "def", "regen", "spd", "pvpTake", "bossDmg"];   // 뒤 둘은 크리스마스 룬   // 룬 종류 → 본 능력치 칸
export function runeSum(h) {
  const rn = rnOf(h);
  const tr = h && h.bag ? titleRune(h.titles) : null;
  if (!rn && !petOn(h && h.bag) && !tr) return null;
  const c = cache.get(h.bag);
  if (c && c.v === h.bag.v && c.t === tr) return c.s;   // 칭호 몫은 칭호 목록마다 기억된 값이라 바뀌면 다시 센다
  const slots = runeSlots(h);
  const s = { n: 0, inter: {} };
  KEY_OF.forEach((k) => { s[k] = 0; });
  RUNE_SUBS.forEach((q) => { s[q.id] = s[q.id] || 0; });
  s.uniq = {};                                     // 고유 효과가 있는 룬(크리스마스) — 낀 종류
  slots.forEach((q, i) => {
    if (!q) return;
    s.n += 1;
    if (RUNE_UNIQUE[RUNES[q.k].id]) s.uniq[RUNES[q.k].id] = 1;
    const same = RUNE_LINKS.filter(([a, b]) => (a === i || b === i) && slots[a === i ? b : a]?.k === q.k).length;
    s[KEY_OF[q.k]] += runeVal(q.k, q.l) * (1 + RUNE.sameBoost * same);
    q.s.forEach(([j, v]) => { s[RUNE_SUBS[j].id] += v / 10; });
  });
  RUNE_LINKS.forEach(([a, b]) => {                // 이웃한 두 룬의 상호작용 — 같은 상호작용이 두 번 이어지면 값이 두 배
    const A = slots[a], B = slots[b];
    const it = A && B ? interOf(A.k, B.k) : null;
    if (it) s.inter[it.k] = { ...it, n: (s.inter[it.k]?.n || 0) + 1 };
  });
  petAdd(h.bag, s);                               // 데리고 다니는 크리스마스 펫 — 본 · 부가 능력치
  if (tr) Object.keys(tr).forEach((k) => { s[k] = (s[k] || 0) + tr[k]; });   // 칭호 % 몫
  cache.set(h.bag, { v: h.bag.v, s, t: tr });
  return s;
}
const sumOf = (h) => (h ? runeSum(h) : null);
const isMob = (o) => !!o && o.type !== undefined;            // 몹은 type 이 있다(rpg.js isHeroT 와 같은 구분)
const idOf = (o) => (isMob(o) ? o.id : `h${o.pi}`);          // 대상 구분 — 사람은 자리 번호(2대2 · 4대4 에서 섞이지 않게)
const it = (s, k) => (s && s.inter[k]) || null;
const val = (q, key) => (q ? q[key] * q.n : 0);
const hpR = (h) => (h.max > 0 ? h.hp / h.max : 1);
const stOf = (h) => h.rnT || (h.rnT = { cd: {}, arm: {}, buf: {}, first: {}, combo: [], hits: [], boss: [], fight: -99, crowd: 0, walk: 0 });
const ready = (st, k) => !(st.cd[k] > st.now);
const buf = (st, k) => st.buf[k] > st.now;
const armed = (st, k) => st.arm[k] && st.arm[k].t > st.now ? st.arm[k] : null;

/* ── 스탯 배율 — rpg.js 가 부른다 ───────────────────────────── */
export function runeAtkMul(h) {
  const s = sumOf(h); if (!s) return 1;
  const st = h.rnT;
  return 1 + s.atk / 100 + (st && buf(st, "regenAtk") ? val(it(s, "regenAtk"), "atk") / 100 : 0);
}
export const runeHpMul = (h) => { const s = sumOf(h); return s ? 1 + s.hp / 100 : 1; };
export function runeAspdMul(h) {
  const s = sumOf(h); if (!s) return 1;
  const st = h.rnT;
  let p = s.aspd;
  if (hpR(h) >= C.high) p += val(it(s, "highAspd"), "aspd");
  if (st && buf(st, "critAspd")) p += val(it(s, "critAspd"), "aspd");
  if (st && buf(st, "killAspd")) p += val(it(s, "killAspd"), "aspd");
  return 1 + p / 100;
}
export const runeCdMul = (h) => { const s = sumOf(h); return s ? Math.max(RUNE.cdMin, 1 - s.cdr / 100) : 1; };
export function runeArea(h) {                     // 스킬 범위 — 다음 스킬 하나만 붙는 걷기 효과는 쓸 때 지운다(runeOnSkill)
  const s = sumOf(h); if (!s) return 1;
  const st = h.rnT;
  return 1 + (s.area + (st && (armed(st, "walkArea") || buf(st, "walkArea")) ? val(it(s, "walkArea"), "area") : 0)) / 100;
}
// 스킬 크기 v 를 스킬 범위 능력치만큼 키운다 — 히든 직업 파일들이 함께 쓴다. E.area 는 rpg.js skArea(룬 · 강화 카드)
export const wide = (E, h, v) => { const k = E.area ? E.area(h) : 1; return k === 1 ? v : Math.round(v * k); };
export const runeFly = (h) => { const s = sumOf(h); return s ? 1 / (1 + s.fly / 100) : 1; };      // 투사체가 날아가는 시간에 곱한다
export const runeDashDist = (h) => { const s = sumOf(h); return s ? 1 + s.dash / 100 : 1; };
export const runeDashCd = (h) => { const s = sumOf(h); return s ? 1 - val(it(s, "dashCd"), "cut") / 100 : 1; };
export const runeHealIn = (h) => { const s = sumOf(h); return s ? 1 + s.healIn / 100 : 1; };
export const runeShieldIn = (h) => { const s = sumOf(h); return s ? 1 + s.shieldIn / 100 : 1; };
// 이동 속도 — 늘 붙는 몫 + 방장이 센 조건 몫(h.rnCs, 손님은 스냅샷으로 받는다). 걷기 식에 더한다(몫)
export const runeSpd = (h) => { const s = sumOf(h); return s ? s.spd / 100 + (h.rnCs || 0) : 0; };
// 치명타 확률 — 더하는 몫(0~1). basic 기본 공격 · skill 스킬
export function runeCritAdd(h, m, skill, basic) {
  const s = sumOf(h); if (!s) return 0;
  const st = stOf(h);
  let p = s.crit;
  if (isMob(m) && !m.dead && m.hp <= m.max * C.low) p += val(it(s, "lowCrit"), "crit");
  const q = it(s, "fullFirstCrit");
  if (q && m && m.hp >= m.max && !(st.first[idOf(m)] > st.now)) { p += val(q, "crit"); st.first[idOf(m)] = st.now + q.per; }
  if (basic && m) { const a = armed(st, "combo3Crit"); if (a && a.tgt === idOf(m)) { p += val(it(s, "combo3Crit"), "crit"); a.t = 0; } }
  const d = armed(st, "dropCrit"); if (d) { p += val(it(s, "dropCrit"), "crit"); d.t = 0; }
  const mc = armed(st, "meleeCrit"); if (mc && m && mc.tgt === idOf(m)) { p += val(it(s, "meleeCrit"), "crit"); mc.t = 0; }
  if (dashFirst(st)) p += val(it(s, "dashCrit"), "crit");
  return p / 100;
}
// 치명타 피해 — 치명타가 났을 때 더하는 몫(배율, 0.15 = +15%p)
export function runeCdmgAdd(h, m, skill) {
  const s = sumOf(h); if (!s) return 0;
  const st = stOf(h);
  let p = s.cdmg;
  const r = hpR(h);
  if (r >= C.high) p += val(it(s, "highCdmg"), "cdmg");
  if (r <= C.low) p += val(it(s, "lowCdmg"), "cdmg");
  if (skill) p += val(it(s, "skillCdmg"), "cdmg");
  if (m && m.boss) p += val(it(s, "bossCdmg"), "cdmg");
  if (dashFirst(st)) p += val(it(s, "dashCdmg"), "cdmg");
  return p / 100;
}
const dashFirst = (st) => st.dashEnd !== undefined && st.now - st.dashEnd <= C.dashWin && st.now >= st.dashEnd - 0.05 && !st.dashHit;
// 주는 피해 배율(치명타 앞) — 사람(결투)에게는 「몬스터 · 보스에게」 몫을 뺀다
export function runeDeal(h, m, skill, basic, dot) {
  const s = sumOf(h); if (!s || !m) return 1;
  const st = stOf(h);
  let p = isMob(m) ? s.hunt + (m.boss ? s.bossDmg : s.mobDmg) : 0;
  if (dot) return 1 + p / 100;
  if (isMob(m) && m.hp <= m.max * C.low) p += val(it(s, "lowDmg"), "dmg");
  if (m.hp >= m.max) p += val(it(s, "fullDmg"), "dmg");
  if (dashFirst(st)) p += val(it(s, "dashDmg"), "dmg");
  if (basic) {
    const nb = (k, cond) => { const q = it(s, k); if (q && cond && ready(st, k)) { p += val(q, "dmg"); st.cd[k] = st.now + q.cd; } };
    nb("critThenBasic", st.critAt !== undefined && st.now - st.critAt <= 3);
    nb("skillThenBasic", st.skillAt !== undefined && st.now - st.skillAt <= 3);
    const a = armed(st, "combo3Dmg"); if (a && a.tgt === idOf(m)) { p += val(it(s, "combo3Dmg"), "dmg"); a.t = 0; }
  }
  if (skill) { const a = armed(st, "combo4Skill"); if (a) { p += val(it(s, "combo4Skill"), "dmg"); a.t = 0; } }
  const ht = it(s, "hurtThenDmg");
  if (ht && st.hurtAt !== undefined && st.now - st.hurtAt <= 3 && ready(st, "hurtThenDmg")) { p += val(ht, "dmg"); st.cd.hurtThenDmg = st.now + ht.cd; }
  return 1 + p / 100;
}

/* ── 방장 판정 — 일 ─────────────────────────────────────── */
// 맞힌 뒤 — crit 치명타였는가, killed 쓰러뜨렸는가. side(튄 피해) · dot 은 부르지 않는다
// cutLong(sec) 가장 오래 남은 일반 스킬 대기를 줄인다(rpg.js)
export function runeAfterHit(h, m, skill, basic, crit, cutLong) {
  const s = sumOf(h); if (!s) return;
  const st = stOf(h);
  st.fight = st.now;
  if (dashFirst(st)) st.dashHit = 1;
  if (crit) {
    st.critAt = st.now;
    let q = it(s, "critRegen"); if (q && ready(st, "critRegen")) { st.buf.critRegen = st.now + q.dur; st.cd.critRegen = st.now + q.cd; }
    q = it(s, "critGuard"); if (q && ready(st, "critGuard")) { st.arm.critGuard = { t: st.now + q.win }; st.cd.critGuard = st.now + q.cd; }
    if (basic) {
      q = it(s, "critAspd"); if (q && ready(st, "critAspd")) { st.buf.critAspd = st.now + q.dur; st.cd.critAspd = st.now + q.cd; }
      q = it(s, "critCdr");
      if (q && cutLong && ready(st, "critCdr") && cutLong(val(q, "sec"))) st.cd.critCdr = st.now + q.cd;   // 남은 대기가 가장 긴 일반 스킬
    }
  }
  if (basic && m) {
    // 같은 적 연속 3회(4초) — 다음 기본 공격(2초)
    if (st.comboTgt !== idOf(m)) { st.combo = []; st.comboTgt = idOf(m); }
    st.combo = [...st.combo.filter((t) => st.now - t <= C.combo3[1]), st.now];
    if (st.combo.length >= C.combo3[0]) {
      ["combo3Dmg", "combo3Crit"].forEach((k) => { const q = it(s, k); if (q && ready(st, k)) { st.arm[k] = { t: st.now + C.combo3[2], tgt: idOf(m) }; st.cd[k] = st.now + q.cd; } });
      st.combo = [];
    }
    // 기본 공격 4회(5초, 대상 무관)
    st.hits = [...st.hits.filter((t) => st.now - t <= C.combo4[1]), st.now];
    if (st.hits.length >= C.combo4[0]) {
      ["combo4Skill", "combo4Guard", "combo4Regen"].forEach((k) => { const q = it(s, k); if (q && ready(st, k)) { st.arm[k] = { t: st.now + q.win }; if (k !== "combo4Regen") st.cd[k] = st.now + q.cd; } });
      st.hits = [];
    }
  }
}
// 몹을 쓰러뜨렸다 — 돌려주는 값: 즉시 회복할 체력(룬 던전에서는 0)
// cutSkill(sec) 스킬로 잡았을 때만 — 그 스킬의 대기를 줄인다(rpg.js)
export function runeOnKill(h, m, crit, cutSkill) {
  const s = sumOf(h); if (!s) return 0;
  const st = stOf(h);
  let q = it(s, "killAspd"); if (q && ready(st, "killAspd")) { st.buf.killAspd = st.now + q.dur; st.cd.killAspd = st.now + q.cd; }
  q = it(s, "killSpd"); if (q && ready(st, "killSpd")) { st.buf.killSpd = st.now + q.dur; st.cd.killSpd = st.now + q.cd; }
  q = it(s, "killRegen"); if (q && ready(st, "killRegen")) st.arm.killRegen = { t: st.now + q.win };
  q = it(s, "skillKillCdr");
  if (q && cutSkill && ready(st, "skillKillCdr")) { cutSkill(val(q, "sec")); st.cd.skillKillCdr = st.now + q.cd; }
  q = it(s, "critKillHeal");
  if (q && crit && ready(st, "critKillHeal") && !isRuneDg(h.map)) { st.cd.critKillHeal = st.now + q.cd; return h.max * val(q, "heal") / 100; }
  return 0;
}
// 스킬을 썼다 — 돌려주는 값: 새 보호막 양(없으면 0)
// keep — 히든 직업 · 무기 · 전직 스킬은 쓴 뒤에 맞히므로 걷기 범위 효과를 2초 더 둔다
export function runeOnSkill(h, keep) {
  const s = sumOf(h); if (!s) return 0;
  const st = stOf(h);
  st.skillAt = st.now; st.fight = st.now;
  if (keep && armed(st, "walkArea")) st.buf.walkArea = st.now + 2;
  if (st.arm.walkArea) st.arm.walkArea.t = 0;     // 걷기 효과는 이번 스킬 범위에 붙었다 — 다음 스킬부터 없다(범위는 쓰기 전에 읽는다)
  let q = it(s, "skillGuard"); if (q && ready(st, "skillGuard")) { st.buf.skillGuard = st.now + q.dur; st.cd.skillGuard = st.now + q.cd; }
  q = it(s, "skillRegen"); if (q && ready(st, "skillRegen")) st.arm.skillRegen = { t: st.now + q.win };
  q = it(s, "lowSkillShield");
  if (q && hpR(h) <= C.low && ready(st, "lowSkillShield")) { st.cd.lowSkillShield = st.now + q.cd; return giveShield(h, h.max * val(q, "sh") / 100, q.dur); }
  return 0;
}
export function runeOnDash(h, dashTime) {
  if (!sumOf(h)) return;
  const st = stOf(h);
  st.dashEnd = st.now + dashTime; st.dashHit = 0;
}
/* 고유 효과(크리스마스 룬) — 낀 룬에 있고 재발동 대기가 끝났으면 대기를 걸고 그 수치를 돌려준다. 효과는 rpg.js 가 낸다 */
export function runeUnique(h, id) {
  const s = sumOf(h); if (!s || !s.uniq[id]) return null;
  const st = stOf(h), k = "u_" + id;
  if (!ready(st, k)) return null;
  st.cd[k] = st.now + RUNE_UNIQUE[id].cd;
  return RUNE_UNIQUE[id];
}
function giveShield(h, amt, dur) {
  const st = stOf(h);
  const v = Math.round(duelShield(h, amt));       // 받는 보호막량 · 결투장 60%
  st.sh = Math.max(st.sh || 0, v); st.shT = st.now + dur * acShieldDur(h);
  return v;
}
// 때린 쪽이 가까이 있는가 — 근접 · 원거리 공격 구분
const nearBy = (h, o) => Math.hypot((o.x ?? h.x) - h.x, (o.y ?? h.y) - h.y) <= RUNE.near + (o.rad || 0);
/* 받는 피해 — 보호막 · 감소를 지나 남은 피해를 돌려준다. source 몹(없으면 그 밖), kind "sk" 예고 기술 */
export function runeTake(h, dmg, source) {
  const s = sumOf(h); if (!s || !(dmg > 0)) return dmg;
  const st = stOf(h);
  const mob = isMob(source), foe = inDuel(h) && source && source.hero;
  let cut = s.def;
  if (buf(st, "shieldBreakDef")) cut += val(it(s, "shieldBreakDef"), "def");
  if (buf(st, "skillGuard")) cut += val(it(s, "skillGuard"), "cut");
  if (st.dashEnd !== undefined && st.now - st.dashEnd <= C.dashWin && st.now >= st.dashEnd - 0.05) cut += val(it(s, "dashGuard"), "cut");
  ["critGuard", "combo4Guard"].forEach((k) => { const a = armed(st, k); if (a) { cut += val(it(s, k), "cut"); a.t = 0; } });
  if (source && source.hero) cut += s.pvpTake;    // 장난꾸러기의 룬 — 플레이어에게 받는 피해
  if (mob) {
    cut += source.boss ? s.bossTake : s.mobTake;
    if (st.crowd >= 3) cut += val(it(s, "crowdGuard"), "cut");
    const bf = it(s, "bossFirstCut");
    if (bf && source.boss && !st.boss.includes(source.id)) { cut += val(bf, "cut"); st.boss = [...st.boss.slice(-15), source.id]; }
  }
  if (mob || foe) cut += nearBy(h, foe || source) ? s.nearTake : s.farTake;
  dmg *= 1 - Math.min(RUNE.cutMax, cut / 100);             // 감소는 모두 더해 60% 까지
  if (st.sh > 0 && st.shT > st.now) {              // 룬 보호막이 먼저 받는다
    const take = Math.min(st.sh, dmg);
    st.sh -= take; dmg -= take;
    if (st.sh <= 0) {                              // 피해를 받아 깨졌다
      const q = it(s, "shieldBreakDef");
      if (q && ready(st, "shieldBreakDef")) { st.buf.shieldBreakDef = st.now + q.dur; st.cd.shieldBreakDef = st.now + q.cd; }
    }
  }
  return dmg;
}
// 맞은 뒤 — before 맞기 전 체력. 돌려주는 값: 새 보호막 양(없으면 0)
export function runeAfterHurt(h, before, source) {
  const s = sumOf(h); if (!s) return 0;
  const st = stOf(h);
  st.hurtAt = st.now; st.fight = st.now;
  const by = isMob(source) ? source : inDuel(h) && source ? source.hero : null;
  if (by && nearBy(h, by)) {
    const q = it(s, "meleeCrit"); if (q && ready(st, "meleeCrit")) { st.arm.meleeCrit = { t: st.now + q.win, tgt: idOf(by) }; st.cd.meleeCrit = st.now + q.cd; }
  }
  const drop = before > h.max * C.low && h.hp <= h.max * C.low && h.hp > 0;
  if (!drop) return 0;
  let q = it(s, "dropCrit"); if (q && ready(st, "dropCrit")) { st.arm.dropCrit = { t: st.now + q.win }; st.cd.dropCrit = st.now + q.cd; }
  q = it(s, "lowShield");
  if (q && ready(st, "lowShield")) { st.cd.lowShield = st.now + q.cd; return giveShield(h, h.max * val(q, "sh") / 100, q.dur); }
  return 0;
}
/* 자연 회복 배율 — 이번 틱에 자연 회복이 도는가(going)를 받아 시작 · 효과를 센다. 룬 던전에서는 부르지 않는다 */
export function runeRegen(h, going, moving) {
  const s = sumOf(h); if (!s) return 1;
  const st = stOf(h);
  if (going && !st.regenOn) {                     // 자연 회복이 막 시작됐다 — 기다리던 「첫 2초」 효과
    ["combo4Regen", "skillRegen", "killRegen"].forEach((k) => {
      const q = it(s, k);
      if (q && armed(st, k) && ready(st, k)) { st.buf[k] = st.now + q.dur; st.cd[k] = st.now + q.cd; st.arm[k].t = 0; }
    });
  }
  st.regenOn = going;
  if (!going) return 1;
  const ra = it(s, "regenAtk");
  if (ra && h.hp < h.max && ready(st, "regenAtk")) { st.buf.regenAtk = st.now + ra.dur; st.cd.regenAtk = st.now + ra.cd; }
  let p = s.regen;
  ["combo4Regen", "skillRegen", "killRegen", "critRegen"].forEach((k) => { if (buf(st, k)) p += val(it(s, k), "regen"); });
  if (hpR(h) <= C.low) p += val(it(s, "lowRegen"), "regen");
  const cw = it(s, "calmWalkRegen");
  if (cw && moving && st.now - st.fight >= cw.calm) p += val(cw, "regen");
  return (1 + p / 100) * runeHealIn(h);
}
/* 매 틱(방장) — 시계 · 보호막 시간 · 걸은 거리 · 둘레 몹 수 · 조건 이동 속도(h.rnCs).
   crowd 는 rpg.js 가 0.25초마다 센 180px 안 몹 수, moved 는 이번 틱에 걸은 거리(px) */
export function runeTick(h, t, moved, crowd) {
  const s = sumOf(h);
  if (!s) { if (h.rnCs) h.rnCs = 0; return; }
  const st = stOf(h);
  st.now = t;
  if (crowd !== undefined) st.crowd = crowd;
  if (st.sh > 0 && !(st.shT > t)) st.sh = 0;
  const wa = it(s, "walkArea");
  if (wa && moved > 0 && ready(st, "walkArea") && !armed(st, "walkArea")) {
    st.walk += moved;
    if (st.walk >= wa.walk) { st.walk = 0; st.arm.walkArea = { t: t + wa.win }; st.cd.walkArea = t + wa.cd; }
  }
  let p = 0;
  if (buf(st, "killSpd")) p += val(it(s, "killSpd"), "spd");
  if (hpR(h) <= C.low) p += val(it(s, "lowSpd"), "spd");
  if (t - st.fight >= RUNE.outT) p += s.outSpd;
  h.rnCs = Math.round(p * 10) / 1000;
}
export const runeShield = (h) => (h.rnT && h.rnT.sh > 0 && h.rnT.shT > h.rnT.now ? h.rnT.sh : 0);
export const runeFight = (h) => { if (h.rnT) h.rnT.fight = h.rnT.now; };

/* ── 입력 — 끼기 · 빼기 · 강화 · 다시 뽑기 · 버리기. 돌려주는 값 { ok, msg } (rpg.js rpgRune 가 알린다) ── */
const won = (n) => n.toLocaleString("ko-KR");
export const runeName = (q) => `${RUNES[q.k].name} +${q.l}`;
export function rollSub(skip, rnd = Math.random) {
  const pool = RUNE_SUBS.map((_, i) => i).filter((i) => !skip.includes(i));
  const i = pool[Math.floor(rnd() * pool.length)];
  const S = RUNE_SUBS[i];
  return [i, Math.round((S.lo + (S.hi - S.lo) * rnd()) * 10)];
}
export function giveRune(h, k) {                  // 던전 보상 · 관리자 — 가방이 차면 null
  if (!h.bag) return null;
  if (!h.bag.rn) h.bag.rn = newRn();
  const rn = h.bag.rn;
  if (rn.l.length >= runeCap(h)) return null;
  const q = { u: rn.n++, k, l: 0, s: [] };
  rn.l.push(q);
  h.bag.v += 1;
  return q;
}
export function whyRuneUp(h, q) {
  if (!q) return "없는 룬입니다";
  if (q.l >= RUNE.max) return "이미 +30입니다";
  const c = runeCost(q.l + 1);
  if (!h.admin && h.coins < c.coin) return "코인이 모자랍니다";
  if (!h.admin && ((h.bag.m && h.bag.m[c.mat]) || 0) < c.n) return "강화 재료가 모자랍니다";
  return "";
}
export function runeInput(h, req, rnd = Math.random) {
  if (!h || !h.bag || !req || typeof req !== "object") return { ok: false, msg: "" };
  if (!h.bag.rn) h.bag.rn = newRn();
  const rn = h.bag.rn;
  const q = runeItem(h, Math.floor(Number(req.u) || 0));
  const bump = () => { h.bag.v += 1; };
  if (req.op === "equip") {
    const slot = Math.floor(Number(req.slot));
    if (!q || !(slot >= 0 && slot < 4)) return { ok: false, msg: "끼울 수 없습니다" };
    const was = rn.e.indexOf(q.u);
    if (was >= 0) rn.e[was] = rn.e[slot];          // 다른 칸에 있던 룬이면 자리를 맞바꾼다
    rn.e[slot] = q.u;
    bump();
    return { ok: true, msg: `${runeName(q)}을 끼웠습니다` };
  }
  if (req.op === "off") {
    const slot = Math.floor(Number(req.slot));
    if (!(slot >= 0 && slot < 4) || !rn.e[slot]) return { ok: false, msg: "" };
    rn.e[slot] = 0; bump();
    return { ok: true, msg: "룬을 뺐습니다" };
  }
  if (req.op === "up") {
    const why = whyRuneUp(h, q);
    if (why) return { ok: false, msg: why };
    const c = runeCost(q.l + 1);
    if (!h.admin) { h.coins -= c.coin; h.bag.m[c.mat] -= c.n; if (h.bag.m[c.mat] <= 0) delete h.bag.m[c.mat]; }
    q.l += 1;
    let msg = `${runeName(q)} 강화 성공`;
    if (RUNE.subAt.includes(q.l)) { q.s.push(rollSub([], rnd)); msg += ` · 부가 능력치 「${RUNE_SUBS[q.s[q.s.length - 1][0]].name}」이 열렸습니다`; }
    bump();
    return { ok: true, msg, up: 1 };
  }
  if (req.op === "reroll") {
    const line = Math.floor(Number(req.line));
    if (!q || !(line >= 0 && line < q.s.length)) return { ok: false, msg: "다시 뽑을 줄이 없습니다" };
    if (!h.admin && h.coins < RUNE.reroll) return { ok: false, msg: `코인이 모자랍니다(${won(RUNE.reroll)}코인)` };
    if (!h.admin) h.coins -= RUNE.reroll;
    q.s[line] = rollSub([], rnd);   // 룬은 다른 줄과 같은 능력치가 다시 나와도 된다(12월 17일 사용자)
    bump();
    return { ok: true, msg: `부가 능력치를 다시 뽑았습니다 — ${RUNE_SUBS[q.s[line][0]].name}` };
  }
  if (req.op === "drop") {
    if (!q) return { ok: false, msg: "" };
    if (rn.e.includes(q.u)) return { ok: false, msg: "낀 룬은 버릴 수 없습니다. 먼저 빼 주세요" };
    rn.l = rn.l.filter((x) => x !== q); bump();
    return { ok: true, msg: `${runeName(q)}을 버렸습니다` };
  }
  return { ok: false, msg: "" };
}
