/* ── 가방 화면의 셈 — 물품 목록 만들기 · 찾기 · 거르기 · 줄 세우기 · 낀 것과 비교 ──────────────
   그리기는 BagPanel.jsx. 물품마다 고유 key 가 있어 줄 순서가 바뀌어도 고른 물품이 어긋나지 않는다(12월 28일 가방 지침서) */
import { STATS, jobOf, hiddenOf } from "./rpg.js";
import { POTIONS, WEAPON_TYPES, GRADES, GUARD, RENAME, WEAPON_TIERS, WEAPON_FAMILY, JOB_FAMILY, durText, boostText } from "./shopData.js";
import { weaponName, weaponStat, weaponLine, itemBonus, equipped, matCount } from "./shop.js";
import { MATERIALS } from "./itemData.js";
import { ARMOR_SLOTS, ARMOR_GRADES, ARMOR_BASE, armorName } from "./armorData.js";
import { wornArmor } from "./armor.js";
import { ALCH_MATS } from "./alchemyData.js";
import { ABYSS_MATS } from "./abyssData.js";
import { OX_ACC, OX_ACC_BIT, accOwned, accWorn } from "./onyxData.js";
import { XMAS_ACCS } from "./christmasData.js";

const statDef = (id) => STATS.find((t) => t.id === id);
const pct = (v) => `${Math.round(v * 1000) / 10}%`;

/* ── 물약 글 ── */
export const POTION_GROUPS = [["heal", "회복 물약"], ["buff", "버프 물약"], ["speed", "이속 물약"], ["hide", "투명화 물약"], ["boost", "강화 물약"], ["xp", "경험치 물약"], ["job", "직업 물약"], ["reset", "스탯 초기화"], ["adv", "전직 초기화"], ["elem", "원소 전환"]];
export function potionText(p) {
  if (p.kind === "heal") return `최대 체력의 ${Math.round(p.pct * 100)}% 회복${p.rune ? ` · 룬 던전에서만 마십니다 · 다시 마시기까지 ${p.wait}초` : ""}`;
  if (p.kind === "boost") return boostText(p);
  if (p.kind === "job") return `직업 레벨과 열린 연마가 모두 ${p.lv}씩 오릅니다 · 직업 레벨이 없는 전직은 전직 숙련도 +${p.mastery}`;
  if (p.kind === "buff") return `${durText(p.dur)} 동안 ${statDef(p.stat).name} +${statDef(p.stat).fmt(p.amt)}`;
  if (p.kind === "speed") return `${durText(p.dur)} 동안 이동 속도 +${Math.round(p.amt * 100)}%`;
  if (p.kind === "hide") return `${p.dur}초 동안 보스도 몹도 알아채지 못합니다 · 공격해도 풀리지 않습니다 · 결투장 · 던전에서는 못 마십니다`;
  if (p.kind === "adv") return "전직을 비웁니다 · 숙련도와 전투 특성이 사라집니다 · 전직 교관에게서 시험 없이 다른 전직을 고릅니다";
  if (p.kind === "elem") return "마법사의 원소를 다른 원소로 바꿉니다 · 마실 때 원소를 고릅니다";
  if (p.kind === "xp") return `${Math.round(p.dur / 60)}분 동안 얻는 경험치가 ${p.mul}배 · 다시 마시기는 효과가 끝난 뒤에`;
  if (p.kind === "gender") return "캐릭터 성별이 바뀝니다 · 결투 중에는 마실 수 없습니다";
  return "찍은 스탯 포인트를 모두 돌려받는다";
}
// 칸 아래에 적는 짧은 효과 — 그림이 비슷한 물약(이속 30% · 50%)을 숫자로 가린다
export function potionTag(p) {
  if (p.kind === "heal") return `${Math.round(p.pct * 100)}%`;
  if (p.kind === "buff") return `+${statDef(p.stat).fmt(p.amt)}`;
  if (p.kind === "speed") return `+${Math.round(p.amt * 100)}%`;
  if (p.kind === "boost") return `${p.key === "cdr" ? "-" : "+"}${Math.round(p.amt * 100)}%`;
  if (p.kind === "hide") return `${p.dur}초`;
  if (p.kind === "xp") return `${p.mul}배`;
  if (p.kind === "job") return `+${p.lv}`;
  return "";
}

/* ── 방어구 — 같은 부위 · 같은 등급은 한 줄로 모아 개수로 보인다. wear 는 끼기 · 빼기에 쓸 것(낀 것이 있으면 그것), sell 은 팔 것(낀 것은 맨 나중) ── */
export function armorGroups(bag) {
  const groups = new Map();
  (bag.a || []).forEach((a) => {
    const k = `${a.s}:${a.g}:${a.set || ""}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(a);
  });
  return [...groups.values()].map((list) => {
    const worn = list.find((a) => wornArmor(bag, a.s) === a);
    return { n: list.length, worn, wear: worn || list[0], sell: list.find((a) => a !== worn) || worn };
  });
}
export const ARMOR_GRADE_CLS = ["g0", "g2", "g3", "g4"];      // 무기 등급 색을 빌려 쓴다 — 초급 회색 · 희귀 파랑 · 영웅 보라 · 전설 금빛
const ARMOR_STAT = { head: "최대 체력", body: "피해 감소", legs: "공격력", feet: "이동 속도" };

/* ── 재료 갈래 ── */
const ALCH_IDS = new Set(ALCH_MATS.map((m) => m.id));
const ABYSS_IDS = new Set(ABYSS_MATS.map((m) => m.id));
const MAT_KINDS = [["stone", "강화석"], ["boss", "보스 재료"], ["abyss", "심연의 탑"], ["alch", "연금술"], ["etc", "그 밖"]];
export const matKind = (m) => (m.stone ? "stone" : ALCH_IDS.has(m.id) ? "alch" : ABYSS_IDS.has(m.id) ? "abyss" : m.sell > 0 ? "boss" : "etc");

/* ── 갈래 — 탭마다 [id, 이름]. 목록에서 갈래 순서로도 쓴다 ── */
export const KINDS = {
  gear: [["weapon", "무기"], ["armor", "방어구"], ["acc", "장신구"]],
  use: [...POTION_GROUPS.map(([k, t]) => [k, t.replace(" 물약", "")]), ["etc", "그 밖 물약"], ["scroll", "주문서"]],
  mat: MAT_KINDS,
};
export const SUBS = { weapon: WEAPON_TYPES.map((t) => [t.id, t.name]), armor: ARMOR_SLOTS.map((s) => [s.id, s.name]) };
const kindName = (tab, k) => (KINDS[tab].find(([id]) => id === k) || [])[1] || "";
const subName = (k, s) => ((SUBS[k] || []).find(([id]) => id === s) || [])[1] || "";

/* ── 물품 목록 — { key, tab, kind, sub, name, n, on, words(찾기에 쓰는 말), ... } ── */
export function bagItems(h) {
  const bag = h.bag, out = [], qs = bag.qs || [];
  const fam = hiddenOf(h) ? "" : JOB_FAMILY[jobOf(h).id];   // 히든 직업은 묶음 밖(rpg.js offHand 와 같다)
  const add = (it) => out.push({ n: 1, on: false, at: 0, words: "", ...it });
  bag.w.forEach((w) => {
    const stat = weaponStat(w), val = itemBonus(w);
    add({ key: `w:${w.u}`, tab: "gear", kind: "weapon", sub: w.t, w, at: w.u, on: w.u === bag.e, name: weaponName({ ...w, up: 0 }), up: w.up || 0, lv: WEAPON_TIERS[w.r],
      mine: !fam || !WEAPON_FAMILY[w.t] || WEAPON_FAMILY[w.t] === fam,
      grade: GRADES[w.g].name, cls: `g${w.g}`, rank: w.g, stat, val, statName: weaponLine(w).split(" +")[0], statText: `+${statDef(stat).fmt(val)}`, words: weaponLine(w) });
  });
  armorGroups(bag).forEach(({ n, worn, wear: a }) => {
    const cls = ARMOR_GRADE_CLS[a.g], val = ARMOR_BASE[a.s][a.g];
    add({ key: `a:${a.s}:${a.g}:${a.set || ""}`, tab: "gear", kind: "armor", sub: a.s, a, at: a.u, n, on: !!worn, name: armorName(a.s, a.g, a.set), up: 0,
      grade: ARMOR_GRADES[a.g].name, cls, rank: Number(cls.slice(1)), stat: a.s, val, statName: ARMOR_STAT[a.s], statText: `+${pct(val)}`, words: ARMOR_STAT[a.s] });
  });
  OX_ACC.forEach((x) => { if (accOwned(bag) & OX_ACC_BIT[x.id]) add({ key: `o:${x.id}`, tab: "gear", kind: "acc", ox: x, on: (accWorn(bag) & OX_ACC_BIT[x.id]) !== 0, name: x.name, note: x.note }); });
  XMAS_ACCS.forEach((x, i) => { if ((bag.xa || [])[i] > 0) add({ key: `x:${x.id}`, tab: "gear", kind: "acc", xm: x, n: bag.xa[i], on: ((bag.xw || 0) & (1 << i)) !== 0, name: x.name, note: x.note, words: "산타 크리스마스" }); });
  POTIONS.forEach((p) => {
    if (!(bag.p[p.id] > 0)) return;
    const kind = POTION_GROUPS.some(([k]) => k === p.kind) ? p.kind : "etc";
    add({ key: `p:${p.id}`, tab: "use", kind, p, n: bag.p[p.id], name: p.name, tag: potionTag(p), slot: qs.indexOf(p.id) + 1, words: potionText(p) });
  });
  if (bag.wp > 0) add({ key: "wp:", tab: "use", kind: "scroll", n: bag.wp, name: "지역 워프권", words: "이동" });
  if (bag.gd > 0) add({ key: "gd:", tab: "use", kind: "scroll", n: bag.gd, name: GUARD.name, words: "강화" });
  if (bag.nt > 0 || h.admin) add({ key: "nt:", tab: "use", kind: "scroll", n: bag.nt || 0, name: RENAME.name });   // 관리자는 없어도 쓴다
  MATERIALS.forEach((m) => { const n = matCount(bag, m.id); if (n > 0) add({ key: `m:${m.id}`, tab: "mat", kind: matKind(m), m, n, name: m.name, note: m.note }); });
  out.forEach((it) => { it.kindName = kindName(it.tab, it.kind); it.subName = subName(it.kind, it.sub); });
  return out;
}

/* ── 찾기 · 거르기 ── */
const norm = (v) => String(v || "").toLowerCase().replace(/\s+/g, "");
export const hit = (q, ...names) => !q || names.some((n) => norm(n).includes(norm(q)));
export const NO_FILTER = { kind: "all", sub: "all", grade: "all" };
// 갈래를 바꾸면 그 갈래에 없는 조건(활 · 투구 · 등급)은 듣지 않는다
export const filterItems = (list, f, q) => list.filter((it) => (f.kind === "all" || (f.kind === "slot" ? it.slot > 0 : it.kind === f.kind))
  && (f.sub === "all" || it.sub === f.sub) && (f.grade === "all" || it.grade === f.grade)
  && hit(q, it.name, it.words, it.kindName, it.subName, it.grade));

/* ── 줄 세우기 — 고른 갈래에서 쓸 수 있는 순서만 보인다 ── */
const SORT_NAME = { new: "최근 얻은 순", atk: "공격력 높은 순", grade: "등급 높은 순", lv: "레벨 높은 순", up: "강화 높은 순", slot: "부위 순", kind: "분류 순", many: "많은 순", name: "이름 순" };
const opts = (...ids) => ids.map((id) => [id, SORT_NAME[id]]);
export const sortsFor = (tab, kind) => (tab === "gear"
  ? kind === "weapon" ? opts("new", "atk", "grade", "lv", "up", "name") : kind === "armor" ? opts("new", "grade", "slot", "name") : kind === "acc" ? opts("kind", "name") : opts("new", "grade", "name")
  : tab === "all" ? opts("kind", "name") : opts("kind", "many", "name"));
// 공격력 순 — 내 직업이 쓰는 무기가 먼저다. 다른 직업 무기는 수치가 높아도 피해가 고정된다(OFF_HAND)
const isAtk = (it) => it.stat === "str" || it.stat === "int";                 // 치명타 무기는 단위(%)가 달라 물리력 · 마법력 무기 뒤에 선다
const subIdx = (it) => (SUBS[it.kind] || []).findIndex(([id]) => id === it.sub);
const kindIdx = (it) => KINDS[it.tab].findIndex(([id]) => id === it.kind);
const SORTS = {
  new: (a, b) => b.at - a.at,
  atk: (a, b) => b.mine - a.mine || isAtk(b) - isAtk(a) || (isAtk(a) ? b.val - a.val : a.stat === b.stat ? b.val - a.val : a.stat < b.stat ? -1 : 1),
  grade: (a, b) => (b.rank || 0) - (a.rank || 0) || (b.lv || 0) - (a.lv || 0) || (b.up || 0) - (a.up || 0),
  lv: (a, b) => (b.lv || 0) - (a.lv || 0) || (b.rank || 0) - (a.rank || 0),
  up: (a, b) => (b.up || 0) - (a.up || 0) || (b.rank || 0) - (a.rank || 0),
  slot: (a, b) => subIdx(a) - subIdx(b) || (b.rank || 0) - (a.rank || 0),
  kind: (a, b) => kindIdx(a) - kindIdx(b),
  many: (a, b) => b.n - a.n,
  name: (a, b) => a.name.localeCompare(b.name, "ko"),
};
export const sortItems = (list, id) => [...list].sort(SORTS[id] || SORTS.kind);

/* ── 낀 것과 비교 — [{ label, cur, now, diff, up }]. 스탯이 다른 무기는 잃는 스탯과 얻는 스탯을 한 줄씩 ── */
export function compareRows(h, it) {
  const fmt = it.kind === "weapon" ? (s, v) => statDef(s).fmt(v) : (_, v) => pct(v);
  const row = (stat, label, cur, now) => {
    const d = Math.round((now - cur) * 1e4) / 1e4;
    return { label, cur: fmt(stat, cur), now: fmt(stat, now), diff: d ? `${d > 0 ? "+" : "-"}${fmt(stat, Math.abs(d))}` : "같음", up: Math.sign(d) };
  };
  if (it.kind === "weapon") {
    const w = equipped(h.bag);
    if (w && weaponStat(w) !== it.stat) return [row(it.stat, it.statName, 0, it.val), row(weaponStat(w), weaponLine(w).split(" +")[0], itemBonus(w), 0)];
    return [row(it.stat, it.statName, w ? itemBonus(w) : 0, it.val)];
  }
  if (it.kind === "armor") { const a = wornArmor(h.bag, it.sub); return [row(it.sub, it.statName, a ? ARMOR_BASE[a.s][a.g] : 0, it.val)]; }
  return [];
}
