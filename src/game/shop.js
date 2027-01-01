import { cleanSs } from "./statSet.js";
import { cleanHw } from "./honorData.js";
import {duelHealing} from './duelBalance.js';
import { cleanAw } from "./abyssData.js";
import { cleanAb } from "./abyssReward.js";
import { cleanSq } from "./storyQuest.js";
import { cleanWorldBossBag } from "./worldBoss.js";
import { WORLD_SET_BY_ID, worldArt } from "./worldEquipmentData.js";
import { worldBossWeapons } from "./worldBossData.js";
import { trading } from "./tradeData.js";
import { waSpOk, waName, weaponNoTrade } from "./wmAwakenData.js";   // 웨폰마스터 각성품(12월 13일)
/* ── RPG 광장 상점 규칙 ─────────────────────────────────────
   무기상점 · 스킬 상점 · 물약 상점 · 도박장 · 무기 강화소. 수치는 shopData.js · itemData.js 에 있다.
   사고팔기 · 도박은 방장이 판정한다(rpgShop). 화면은 같은 조건 함수(why*)로 막힌 이유를 미리 보여 준다.
   가방(h.bag)은 이름과 함께 이 기기에 남고, 바뀔 때만 손님에게 보낸다. */
import {
  SHOPS, SHOP_REACH, DAY_TZ_HOURS, WEAPON_TYPES, GRADES, WEAPON_TIERS, WEAPON, DEAL, SPECIAL, SPECIALS,
  SKILL_FAMS, SKILLS, POTIONS, POTION, CASINO, BOX, DICE, SLOT, SCROLLS, WARP, GUARD, RENAME, weaponCap, boostText, jobText,
} from "./shopData.js";
import { MATERIALS, MAT_BY_ID, matMax, ENHANCE, enhRate, enhDown } from "./itemData.js";
// rpg.js 와 서로 불러 쓴다 — 아래 이름들은 함수 안에서만 쓴다(불러오는 순서에 기대지 않게)
import { STATS, statValue, statSpent, noStats, maxStats, statCap, refreshHp, cutCds, fx, dist, MAPS, ELEMS, ELEM_BY_ID, hasElem, hasEye, highOn, hiddenOf } from "./rpg.js";
import { isRuneDg } from "./dungeonData.js";
import { cleanRn } from "./rune.js";   // 룬 던전 — 물약을 못 쓰고 효과도 멈춘다
import { DEEP } from "./deepData.js";
import { highEnterLv } from "./highData.js";
import { advOf } from "./advance.js";
import { ARMOR_SLOTS, ARMOR_GRADES, armorName, armorCap } from "./armorData.js";
import { cleanArmor, wornArmor } from "./armor.js";
import { ADV_BONUS } from "./advData.js";
import { titleStat, TITLE_BY_ID, titleUp, titleUpText } from "./socialData.js";
import { JUNK, bagSteps } from "./junkData.js";
import { cleanBlocks } from "./block.js";
import { cleanBd, bloodOn, dropBlood, bloodWeaponOk } from "./bloodJob.js";
import { gamblerOn, dropGambler, cleanHj } from "./gamblerJob.js";
import { engineerOn } from "./engineerJob.js";
import { dancerDuelPotion } from "./dancerJob.js";
import { checkmaterOn } from "./checkmaterJob.js";
import { CHECKMATER_NAME } from "./checkmaterData.js";
import { wukongOn } from "./wukongJob.js";
import { WUKONG_NAME } from "./wukongData.js";
import { blackdragonOn } from "./blackdragonJob.js";
import { BLACKDRAGON_NAME } from "./blackdragonData.js";
import { hiddenName } from "./hiddenUnique.js";
import { necroOn, ncWeaponOk } from "./necroJob.js";
import { isXmasWeapon } from "./xmasGearData.js";   // 크리스마스 무기 — 히든 직업도 든다
import { wyvernOn, wyWeaponOk } from "./wyvernJob.js";
import { WY_WEAPON_ITEM } from "./wyvernData.js";
import { NC_WEAPON_ITEM } from "./necroData.js";
import { illusionOn } from "./illusionJob.js";
import { leviathanOn } from "./leviathanJob.js";   // Leviathan 007(12월 6일 실제 게임)
import { cleanGu } from "./gamblerUnlock.js";
import { cleanEu } from "./engineerQuest.js";   // Engineer 003 획득 루트 진행(11월 19일)
import { cleanNu } from "./necroQuest.js";   // Necromancer 004 획득 루트 진행(11월 20일)
import { cleanIu } from "./illusionQuest.js";
import { cleanWu, cleanAu } from "./wyvernQuest.js";   // Wyvern Knight 006 획득 루트 진행(11월 23일)   // Illusionist 005 획득 루트 진행(11월 23일)
import { cleanWk } from "./wmQuest.js";
import { cleanKq } from "./kqQuest.js";   // Kitsune 009 획득 루트(12월 12일)
import { cleanRt } from "./rtQuest.js";   // 012 · 013 · 014 획득 루트(12월 31일)
import { cleanDq } from "./dancerQuest.js";   // 010 · 011 획득 루트(12월 19일)
import { cleanSx } from "./sxJob.js";   // 총사 2차 각성 · 섬멸자 성장(12월 21일)
import { cleanLu } from "./leviQuest.js";   // Leviathan 007 획득 루트 진행(12월 5일)
import { cleanRq } from "./requiemData.js";
import { cleanBu } from "./bloodUnlock.js";
import { cleanAl, canBuyPotion, isSpecialPotion, craftMany, whyCraft, whyAlchBuy, rollAlchReq, alchReqDone, whyAlchReq, alchLv } from "./alchemy.js";
import { whyJobUp } from "./jobPotion.js";
import { ALCH, ALCH_MAT_BY_ID } from "./alchemyData.js";
import { SKIN_BY_ID, SKIN_BIT, skinOwned, skinSeen, skinFits, skinBits, cleanSkin, skinGenderText } from "./skinData.js";   // 캐릭터 스킨 · 옷장(11월 29일)
import { ONYX, OX_ACC, OX_ACC_BIT, OX_TITLE_BY_ID, OX_GOOD_BY_ID, cleanOx, oxOf, accOwned, accWorn } from "./onyxData.js";   // 오닉스 · 황금 진열장 상점(11월 27일)
import { cleanXmas } from "./santaGift.js";   // 크리스마스 이벤트 가방 칸(12월 12일)

export const SHOP_BY_ID = Object.fromEntries(SHOPS.map((s) => [s.id, s]));
export const WEAPON_BY_ID = Object.fromEntries(WEAPON_TYPES.map((t) => [t.id, t]));
// 특가 · 랜덤 상자가 고르는 무기 종류 — 전직 무기(총 · 소환서)는 빼서 예전 확률을 그대로 둔다
const ROLL_TYPES = WEAPON_TYPES.filter((t) => !t.adv);
export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));
/* 스킬 칸 — 쓸 수 있는 스킬은 궁극기(큰 기술 · Shift) 하나, 직업 스킬 칸 하나(R), 일반 스킬 칸 둘(1 · 2), 무기 스킬 하나(X, 낀 전설 무기).
   직업 · 일반 칸은 가방 "스킬" 탭에서 배운 액티브 스킬로 채운다(bag.ks = { job, g: [칸1, 칸2] }). 패시브는 칸 없이 늘 듣는다 */
export const SKILL_SLOTS = { gen: 2 };
const isJobActive = (s) => !!(s && s.use && s.job);
const isGenActive = (s) => !!(s && s.use && !s.job);
export const skillEquipped = (bag, id) => !!(bag && bag.ks && (bag.ks.job === id || bag.ks.g.includes(id)));
// 칸 정리 — 배운 것만 · 맞는 종류만 · 일반 두 칸은 겹치지 않게. 옛 기록(칸이 없던 때)은 배운 것으로 앞에서부터 채운다
function cleanKs(d, learned) {
  const has = (id) => (learned[id] || 0) > 0;
  if (!d || typeof d !== "object") {
    const gen = SKILLS.filter((s) => isGenActive(s) && has(s.id)).sort((a, b) => a.use.key - b.use.key).map((s) => s.id);
    const job = SKILLS.find((s) => isJobActive(s) && has(s.id));
    return { job: job ? job.id : "", g: Array.from({ length: SKILL_SLOTS.gen }, (_, i) => gen[i] || "") };
  }
  const job = isJobActive(SKILL_BY_ID[d.job]) && has(d.job) ? d.job : "";
  const g = Array.from({ length: SKILL_SLOTS.gen }, (_, i) => {
    const id = Array.isArray(d.g) ? d.g[i] : "";
    return isGenActive(SKILL_BY_ID[id]) && has(id) ? id : "";
  });
  if (g[0] && g[0] === g[1]) g[1] = "";
  return { job, g };
}
// 새로 배운 액티브 스킬은 빈 칸이 있으면 바로 넣는다
export function autoSlot(bag, id) {
  const s = SKILL_BY_ID[id];
  if (!bag.ks) bag.ks = { job: "", g: ["", ""] };
  if (skillEquipped(bag, id)) return;
  if (isJobActive(s) && !bag.ks.job) bag.ks.job = id;
  else if (isGenActive(s)) { const i = bag.ks.g.indexOf(""); if (i >= 0) bag.ks.g[i] = id; }
}
export const FAM_BY_ID = Object.fromEntries(SKILL_FAMS.map((f) => [f.id, f]));
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
export const SPECIAL_BY_ID = Object.fromEntries(SPECIALS.map((sp) => [sp.id, sp]));
export const SCROLL_BY_ID = Object.fromEntries(SCROLLS.map((sc) => [sc.id, sc]));
const BUFF_STATS = ["str", "int", "crit"];          // 버프 물약이 올릴 수 있는 스탯
// 시간이 흐르고 손님에게 보내는 물약 효과 — 스탯 셋 + spd 이속(a = 빨라지는 몫) · hide 투명화. 뒤에만 더한다(스냅샷 차례)
export const BUFF_KEYS = [...BUFF_STATS, "spd", "hide", "xp", "cdmg", "atk", "hpm", "cdr", "sight", "rheal", "job"];   // 스냅샷 차례 — 뒤에만 더한다. rheal 은 룬 던전용 체력의 물약을 다시 마시기까지 남은 초 · job 은 직업의 물약(jobGrow.js)
// boost 물약(shopData.js) 효과의 크기 — 0.15 = 15%. 없거나 룬 던전이면 0
export const boostOf = (h, k) => (h && h.bf && h.bf[k] && h.bf[k].t > 0 && !isRuneDg(h.map) ? h.bf[k].a : 0);
// 물약 효과가 남아 있는가 — 이속은 빨라지는 몫, 투명화는 1 또는 0
export const buffLeft = (h, k) => (h && h.bf && h.bf[k] && h.bf[k].t > 0 ? h.bf[k].a || 1 : 0);
// 경험치 배율 — 경험치 2배권이 남아 있으면 그 배수(shopData.js xp2), 아니면 1. 사냥 · 의뢰 · 퀘스트 경험치에 곱한다
export const xpMul = (h) => (h && h.bf && h.bf.xp && h.bf.xp.t > 0 && !isRuneDg(h.map) ? h.bf.xp.a || 1 : 1);
// 룬 던전 — 마셔 둔 물약 효과가 멈춘다(남은 시간은 흐른다, dungeonData.js isRuneDg)
// 걷기 속도 배율 — 이속 물약은 빨라지고, 암흑검 분노는 느려진다(분노는 암흑검을 든 동안만 쌓인다 · 방장 · 손님 같은 셈)
export const speedMul = (h) => (1 + (h && h.bf && h.bf.spd && h.bf.spd.t > 0 && !isRuneDg(h.map) ? h.bf.spd.a : 0))
  * (h && h.cc && h.cc.slow > 0 ? 1 - h.cc.slowAmt : 1);   // 결투에서 화염방사에 닿으면 느려진다(rpg.js ccHero)
// 투명화를 쓸 수 없는 곳 — 결투장(pvp) · 결투 중 · 던전(dungeon)
const noHide = (h) => !!((h.dvs !== undefined && h.dvs >= 0) || (MAPS[h.map] && (MAPS[h.map].pvp || MAPS[h.map].dungeon || MAPS[h.map].worldBoss)));
// 투명화를 t 초 건다(남은 시간이 더 길면 그대로) — 암살자 처치 뒤 은신(advance.js advSkillKill). 쓸 수 없는 곳이면 false
export function giveHide(h, t) {
  if (!h || noHide(h)) return false;
  const b = (h.bf || (h.bf = {})).hide;
  h.bf.hide = { t: Math.max(b && b.t > 0 ? b.t : 0, t), a: 1 };
  return true;
}

const statDef = (id) => STATS.find((t) => t.id === id);
const statName = (id) => statDef(id).name;
const fmtStat = (id, v) => statDef(id).fmt(v);
const won = (n) => Math.round(n).toLocaleString("ko-KR");
const isInt = (v) => Number.isInteger(v);
// 받침에 맞는 조사 — jo("검", "을", "를") → "검을"
const ROMAN_TAIL = { I: true, II: false, III: true };   // 끝이 로마 숫자면 읽는 소리로 — 일(받침 있음) · 이(없음) · 삼(있음)
export function jo(word, a, b) {
  const roman = String(word).match(/\s(I{1,3})$/);
  if (roman) return `${word}${ROMAN_TAIL[roman[1]] ? a : b}`;
  const last = [...String(word)].reverse().find((ch) => ch >= "가" && ch <= "힣");   // "회복 물약 (중)" 은 "중" 을 본다
  const c = last ? last.charCodeAt(0) - 0xac00 : 0;
  return `${word}${c % 28 !== 0 ? a : b}`;
}

/* ── 하루 — 한국 날짜 "2026-10-13" ─────────────────────────── */
export function todayKey(now = Date.now()) {
  return new Date(now + DAY_TZ_HOURS * 3600e3).toISOString().slice(0, 10);
}
// 오늘 쓴 횟수 — 날짜가 바뀌었으면 0
export const usedToday = (bag, key, day = todayKey()) => (bag.day.d === day ? bag.day[key] || 0 : 0);
function rollDay(bag, day) {
  if (bag.day.d !== day) bag.day = { d: day, box: 0, dice: 0, slot: 0, deal: 0, junk: 0, race: 0 };
}
// 오늘 쓴 횟수를 하나 올린다 — 날짜가 바뀌었으면 새로 센다(몹 레이스 보상 race.js)
export function bumpToday(bag, key, day = todayKey()) {
  rollDay(bag, day);
  bag.day[key] = (bag.day[key] || 0) + 1;
}

/* ── 무기 ──────────────────────────────────────────────── */
// 내 레벨로 살 수 있는 가장 높은 단계
export const tierOf = (lv) => {
  let r = 0;
  WEAPON_TIERS.forEach((need, i) => { if (lv >= need) r = i; });
  return r;
};
// 무기가 올려 주는 스탯 수치 — 포인트로 셈한 뒤 그 스탯의 포인트당 효과를 곱한다
export function weaponBonus(t, r, g) {
  const type = WEAPON_BY_ID[t];
  const pts = (WEAPON.pts + WEAPON.ptsPerTier * r) * GRADES[g].mul * type.mul;
  return Math.max(1, Math.round(pts)) * statDef(type.stat).per;
}
export function weaponPrice(t, r, g) {
  const raw = WEAPON.price * Math.pow(WEAPON.priceGrow, r) * GRADES[g].price * WEAPON_BY_ID[t].price;
  return Math.max(10, Math.round(raw / 10) * 10);
}

/* 특별 무기 — 단계는 레벨 제한에서, 올리는 양 · 값은 같은 단계 · 등급의 일반 무기에 SPECIAL 배율을 곱한다.
   치명타처럼 상한이 있는 스탯은 그 스탯을 쓰는 일반 무기 종류의 배율(mul)도 함께 곱한다. */
export const specialTier = (sp) => Math.max(0, WEAPON_TIERS.indexOf(sp.lv));
export function specialBonus(sp) {
  if (sp.amt) return sp.amt;                      // 기획에서 정한 고정 값(전설 무기)
  const statMul = (WEAPON_TYPES.find((t) => t.stat === sp.stat) || { mul: 1 }).mul;
  const pts = (WEAPON.pts + WEAPON.ptsPerTier * specialTier(sp)) * GRADES[sp.g].mul * statMul * SPECIAL.mul;
  return Math.max(1, Math.round(pts)) * statDef(sp.stat).per;
}
export function specialPrice(sp) {
  const raw = WEAPON.price * Math.pow(WEAPON.priceGrow, specialTier(sp)) * GRADES[sp.g].price * SPECIAL.price;
  return Math.max(10, Math.round(raw / 10) * 10);
}
// 내 레벨로 낄 수 있는 특별 무기
export const specialsFor = (lv) => SPECIALS.filter((sp) => !sp.world && !sp.adv && !sp.hold && lv >= sp.lv);   // 월드보스 · 전직 무기는 빼고
export const specialArt = (sp) => sp.world ? worldArt(sp.id) : `/assets/game/rpg/weapons/${sp.art}.webp`;

// 가방의 무기 한 자루 — 특별 무기면 sp 가 붙어 있다
export const specOf = (w) => (w && w.sp ? SPECIAL_BY_ID[w.sp] || null : null);
export const weaponStat = (w) => (specOf(w) ? specOf(w).stat : WEAPON_BY_ID[w.t].stat);
// 강화 — +1 마다 올려 주는 스탯이 ENHANCE.per 만큼 는다. 정수 스탯은 정수로, 치명타 확률은 0.1 단위로 맞춘다
export const enhMul = (w) => 1 + ENHANCE.per * ((w && w.up) || 0);
export function itemBonus(w) {
  const base = specOf(w) ? specialBonus(specOf(w)) : weaponBonus(w.t, w.r, w.g);
  if (!w.up) return base;
  const v = base * enhMul(w);
  return Number.isInteger(statDef(weaponStat(w)).per) ? Math.round(v) : Math.round(v * 10) / 10;
}
const baseName = (w) => (specOf(w) ? (w.aw && waSpOk(w.sp) ? waName(w.sp) : specOf(w).name) : `${GRADES[w.g].name} ${WEAPON_BY_ID[w.t].name}`);   // 각성품은 각성 무기명(12월 13일)
export const weaponName = (w) => (w.up ? `+${w.up} ${baseName(w)}` : baseName(w));
// 히든 직업 전용 무기(그림자 낫 · 아르카디온 · 크림슨 레퀴엠)는 물리력 · 마법력 대신 「공격력」으로 보인다(12월 5일 사용자) — 값은 그대로
const ATK_LABEL_WEAPONS = ["nc_scythe", "wy_arcadion", "blood_gun"];
export const weaponLine = (w) => `${w.sp && ATK_LABEL_WEAPONS.includes(w.sp) ? "공격력" : statName(weaponStat(w))} +${fmtStat(weaponStat(w), itemBonus(w))}`;
export const weaponArt = (w) => (specOf(w) ? specialArt(specOf(w)) : null);
export const sellPrice = (w) => Math.floor(w.p * WEAPON.sellRate);

// 날짜로 정해지는 수 — 같은 날에는 누구에게나 같은 종류 · 등급이 나온다
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
// 오늘의 특가 — 특별 무기 날이면 내 레벨로 낄 수 있는 특별 무기 하나, 아니면 내 레벨 단계의 일반 무기
const dealCut = (full) => Math.round((full * (1 - DEAL.discount)) / 10) * 10;
export function dealOf(lv, day = todayKey()) {
  const h = hashStr(`deal:${day}`);
  const own = specialsFor(lv);
  if (own.length && (hashStr(`deal-special:${day}`) % 1000) / 1000 < DEAL.special) {
    const sp = own[h % own.length];
    const full = specialPrice(sp);
    return { sp: sp.id, t: sp.t, r: specialTier(sp), g: sp.g, full, price: dealCut(full), key: `${day}/${sp.id}` };
  }
  const t = ROLL_TYPES[h % ROLL_TYPES.length].id;
  const g = DEAL.grades[Math.floor(h / ROLL_TYPES.length) % DEAL.grades.length];
  const r = tierOf(lv);
  const full = weaponPrice(t, r, g);
  return { t, r, g, full, price: dealCut(full), key: `${day}/${t}/${r}/${g}` };
}

/* ── 가방 ──────────────────────────────────────────────────
   w 무기 목록 [{ u 번호, t 종류, r 단계, g 등급, p 산 값, sp 특별 무기 id(있을 때만) }] · e 장착한 무기 번호(0 은 맨손)
   무기의 up 은 강화 단계(0 이면 강화하지 않음, 있을 때만)
   p 물약 { id: 개수 } · qs 물약 칸 [물약 id 또는 ""] · s 스킬 { id: 레벨 } · m 재료 { id: 개수 } · wp 지역 워프권 남은 횟수 · day 오늘 쓴 횟수 · n 다음 무기 번호 · v 바뀔 때마다 오르는 판 번호
   oc 는 직업과 다른 무기 정리를 마쳤는지(업데이트 뒤 처음 들어올 때 한 번, rpg.js rpgJoin)
   ld 는 저장된 기록을 실었는지 — 싣기 전의 빈 가방으로 기록을 덮지 않게 한다 */
export const newBag = () => ({ w: [], e: 0, a: [], ae: {}, p: {}, qs: [], s: {}, m: {}, wp: 0, gd: 0, nt: 0, day: { d: "", box: 0, dice: 0, slot: 0, deal: 0, junk: 0, race: 0 }, n: 1, bx: 0, v: 0, ld: 0, oc: 0, ks: { job: "", g: ["", ""] } });
// 히든 직업이 지금 든 무기를 그대로 두나 — 전용 무기를 드는 직업만(네크로맨서 · 와이번). 나머지는 맨손
const hjActive = (h) => (h.bag?.hj && !h.bag.hj.trial && h.bag.hj.active) || "";   // 켜 둔 히든 직업 id(008~012 도 전직 초기화 물약으로 끈다)
const hjWeaponKept = (active, w) => !!w && (isXmasWeapon(w.sp) || (active === "necromancer" && ncWeaponOk(w)) || (active === "wyvern" && wyWeaponOk(w)));   // 크리스마스 무기는 모든 히든 직업이 든다(12월 13일)
export function cleanBag(d, admin) {   // admin 이면 관리자 가방 칸(adminBagMax)까지 싣는다
  const b = newBag();
  if (!d || typeof d !== "object") return b;
  const n0 = Math.max(1, Math.floor(Number(d.n) || 1));
  const seen = new Set();
  const room = { admin, bag: d };                                       // 잡동산이 상점에서 넓힌 칸(d.bx)까지 싣는다
  (Array.isArray(d.w) ? d.w : []).slice(0, weaponCap(room)).forEach((w) => {
    if (!w) return;
    const sp = w.sp ? SPECIAL_BY_ID[w.sp] : null;
    if (w.sp && !sp) return;
    if (!sp && !WEAPON_BY_ID[w.t]) return;
    const u = Math.floor(Number(w.u)), p = Math.max(0, Math.floor(Number(w.p) || 0));
    if (!(u > 0) || seen.has(u)) return;
    const up = Math.min(ENHANCE.max, Math.max(0, Math.floor(Number(w.up) || 0)));
    const add = (q) => { seen.add(u); if (up) q.up = up; b.w.push(q); };
    if (sp) return add({ u, t: sp.t, r: specialTier(sp), g: sp.g, p, sp: sp.id, ...(w.aw && waSpOk(sp.id) ? { aw: 1 } : {}) });   // 특별 무기는 종류 · 단계 · 등급을 표에서 다시 읽는다 · aw 웨폰마스터 각성품(wmAwakenData.js)
    const r = Math.floor(Number(w.r)), g = Math.floor(Number(w.g));
    if (!(r >= 0 && r < WEAPON_TIERS.length) || !(g >= 0 && g < GRADES.length)) return;
    add({ u, t: w.t, r, g, p });
  });
  cleanArmor(d, b, seen, armorCap(room));                         // 방어구 — 번호는 무기와 같은 셈을 쓴다
  b.n = Math.max(n0, ...b.w.map((w) => w.u + 1), ...b.a.map((q) => q.u + 1));
  b.e = seen.has(Number(d.e)) ? Number(d.e) : 0;
  POTIONS.forEach((p) => {
    const c = Math.floor(Number(d.p && d.p[p.id]) || 0);
    if (c > 0) b.p[p.id] = Math.min(POTION.stackMax, c);
  });
  SKILLS.forEach((s) => {
    const l = Math.floor(Number(d.s && d.s[s.id]) || 0);
    if (l > 0) b.s[s.id] = Math.min(s.gold.length, l);
  });
  MATERIALS.forEach((m) => {
    const c = Math.floor(Number(d.m && d.m[m.id]) || 0);
    if (c > 0) b.m[m.id] = Math.min(matMax(m.id), c);   // 심연의 파편 · 인장은 99,999(itemData.js matMax)
  });
  b.wp = Math.min(WARP.max, Math.max(0, Math.floor(Number(d.wp) || 0)));
  b.gd = Math.min(GUARD.max, Math.max(0, Math.floor(Number(d.gd) || 0)));
  b.ao = d.ao ? 1 : 0;   // 관리자 외형 끄기(12월 11일) — 관리자가 /관리자스킨 끄기 로 켠다
  b.nt = Math.min(RENAME.max, Math.max(0, Math.floor(Number(d.nt) || 0)));   // 이름 변경권(12월 11일) — bag.rn 은 룬이 쓴다
  b.qs = Array.from({ length: POTION.slots }, (_, i) => (Array.isArray(d.qs) && POTION_BY_ID[d.qs[i]] ? d.qs[i] : ""));
  const dy = d.day || {};
  if (typeof dy.d === "string") {
    b.day = { d: dy.d.slice(0, 10) };
    ["box", "dice", "slot", "deal", "junk", "race"].forEach((k) => { b.day[k] = Math.max(0, Math.floor(Number(dy[k]) || 0)); });
  }
  b.v = Math.max(0, Math.floor(Number(d.v) || 0));
  b.bx = bagSteps(d);                             // 잡동산이 상점에서 가방을 넓힌 횟수(junkData.js)
  b.ar = Math.max(0, Math.floor(Number(d.ar) || 0));   // 전직 초기화 물약을 마신 횟수(rpg.js advRecord)
  b.af = d.af ? 1 : 0;                            // 다음 전직은 시험 없이 — 전직 초기화 물약을 마시면 켜지고 전직하면 꺼진다
  b.oc = d.oc ? 1 : 0;
  b.lg = Math.floor(Number(d.lg)) || 0;          // 관리자 전설 무기를 받은 차례(rpg.js ADMIN_LEGEND)
  b.ak = Math.floor(Number(d.ak)) || 0;          // 관리자 장비(특별 무기 · 강화 · 전설 방어구)를 받은 차례(rpg.js ADMIN_KIT)
  b.ks = cleanKs(d.ks, b.s);                      // 스킬 칸(직업 하나 · 일반 둘)
  b.pg = Array.isArray(d.pg) ? d.pg.filter((x) => typeof x === "string").slice(0, 50) : [];   // 받은 한 사람 선물 id(itemData.js PERSONAL_GIFTS)
  b.mt = Array.isArray(d.mt) ? [...new Set(d.mt.filter((x) => typeof x === "string" && x.length <= 16))].slice(0, 20) : [];   // 말을 걸어 본 의뢰인(rpg.js metNpc) — 그 뒤로는 내 화면에서 의뢰를 받는다
  b.ac = Array.isArray(d.ac) ? [...new Set(d.ac.filter((x) => typeof x === "string" && x.length <= 16))].slice(0, 100) : [];   // 받은 업적 id(codexData.js ACHIEVES)
  const bk = cleanBlocks(d.bk);
  if (bk.length) b.bk = bk;                       // 차단한 캐릭터 이름(block.js)
  b.sq = cleanSq(d.sq);                           // 메인 스토리 1부 진행(storyQuest.js) — 단계 차례 · 끝낸 대상 · 고른 선택지
  if (d.hw) b.hw = cleanHw(d.hw);                 // 결투장 주간 명예 — 이번 주 · 지난주(honorData.js)
  if (d.aw) b.aw = cleanAw(d.aw);                 // 심연의 탑 이번 주 · 지난주 기록(abyssData.js)
  if (d.ab) b.ab = cleanAb(d.ab);                 // 심연의 탑 보상 기록 — 교환 횟수 · 돌파 보상 · 상자 보관함 · 외형(abyssReward.js)
  const bd = cleanBd(d.bd);
  if (bd) b.bd = bd;                              // 히든 직업 BLOOD-001 — 해금 · 직업 레벨 · 연마 · 혈량(bloodJob.js)
  if (bd && bd.on && !bloodWeaponOk(equipped(b)) && !isXmasWeapon(equipped(b)?.sp)) b.e = 0;   // BLOOD-001 은 크림슨 레퀴엠만(11월 16일 사용자) — 예전에 든 다른 무기는 내려놓는다
  const hj = cleanHj(d.hj, !!(bd && bd.on));
  if (hj) b.hj = hj;                              // 히든 직업 Gambler 002 · Engineer 003 — 켜짐 · 직업 레벨 · 연마(gamblerJob.js). BLOOD-001 과 둘 다 켜진 기록은 이쪽을 끈다
  if (hj && hj.active && !hjWeaponKept(hj.active, equipped(b))) b.e = 0;   // 무기를 들지 않는 직업은 들고 있던 것을 내려놓는다(가방에는 남는다). 전용 무기를 드는 직업(그림자 낫 · 아르카디온)은 그것만 그대로 — 다시 접속해도 장착이 풀리지 않게(11월 28일 사용자)
  const gu = cleanGu(d.gu);
  if (gu) b.gu = gu;                              // Gambler 002 해금 경로 — 단서 · 진행 · 연 문(gamblerUnlock.js)
  const eu = cleanEu(d.eu);
  if (eu) b.eu = eu;                              // Engineer 003 획득 루트 — 깃발 · 다이얼 · 시험 체크포인트(engineerQuest.js)
  const nu = cleanNu(d.nu);
  if (nu) b.nu = nu;                              // Necromancer 004 획득 루트 — 깃발 · 장치 값 · 왕궁 시험 체크포인트(necroQuest.js)
  const iqu = cleanIu(d.iu);
  if (iqu) b.iu = iqu;                            // Illusionist 005 획득 루트 — 깃발 · 숲길 구간 · 물레 추(illusionQuest.js)
  const wqu = cleanWu(d.wu);
  if (wqu) b.wu = wqu;
  const wku = cleanWk(d.wk);
  if (wku) b.wk = wku;                            // Weapon Master 008 획득 루트 — 깃발 · 남은 한 자루(wmQuest.js)
  const kqu = cleanKq(d.kq);
  if (kqu) b.kq = kqu;                            // Kitsune 009 획득 루트 — 깃발(kqQuest.js)
  const rtu = cleanRt(d.rt);
  if (rtu) b.rt = rtu;                            // 012 · 013 · 014 획득 루트 — 단서 · 끝낸 시험(rtQuest.js)
  const dqu = cleanDq(d.dq);
  if (dqu) b.dq = dqu;                            // 010 · 011 획득 루트 — 깃발(dancerQuest.js)
  const sxu = cleanSx(d.sx);
  if (sxu) b.sx = sxu;                            // 총사 2차 각성 — 깃발 · 단서 수 · 직업 레벨 · 연마(sxJob.js)
  const lqu = cleanLu(d.lu);
  if (lqu) b.lu = lqu;                            // Leviathan 007 획득 루트 — 깃발 · 탈출 체크포인트(leviQuest.js)                            // Wyvern Knight 006 획득 루트 — 깃발 · 봉화대 통풍구(wyvernQuest.js)
  const aqu = cleanAu(d.au);
  if (aqu) b.au = aqu;                            // 아르카디온 획득 「돌아올 길을 지킨 검」 — 깃발(wyvernQuest.js, 11월 27일)
  const bu = cleanBu(d.bu);
  if (bu) b.bu = bu;                              // BLOOD-001 해금 경로 — 단서 · 진행 · 연 입구(bloodUnlock.js)
  const rq = cleanRq(d.rq); if (rq) b.rq = rq;
  if (!bd?.on && equipped(b)?.sp === "blood_gun") b.e = 0;
  b.al = cleanAl(d.al);                           // 물약 제작 레벨 · 경험치 · 오늘의 제작 의뢰(alchemy.js) — 옛 캐릭터는 1레벨부터
  cleanWorldBossBag(d,b);
  cleanSkin(d, b);                                // 가진 스킨 · 입은 스킨(skinData.js, 11월 29일)
  const rn = cleanRn(d.rn, admin);
  if (rn) b.rn = rn;                              // 룬 — 가진 룬 · 낀 칸(rune.js, 12월 11일)
  const ss = cleanSs(d.ss);
  if (ss) b.ss = ss;                              // 룬 · 방어구 세팅 칸(statSet.js, 12월 22일)
  cleanOx(d, b);                                  // 오닉스 · 산 장신구 · 단 장신구(onyxData.js, 11월 27일)
  cleanXmas(d, b);                                // 크리스마스 이벤트 — 양말 · 이벤트 보관함 · 선물 상자 기록(santaGift.js, 12월 12일)
  return b;
}
export const equipped = (bag) => (bag.e ? bag.w.find((w) => w.u === bag.e) || null : null);
// 재료를 넣는다 — 종류마다 matMax 개까지(보통 999 · 심연의 파편 · 인장 99,999). 실제로 넣은 수를 돌려준다
export function addMat(bag, id, n) {
  if (!MAT_BY_ID[id] || !(n > 0)) return 0;
  if (!bag.m) bag.m = {};
  const have = bag.m[id] || 0;
  const got = Math.min(n, Math.max(0, matMax(id) - have));
  if (got > 0) { bag.m[id] = have + got; bag.v += 1; }
  return got;
}
export const matCount = (bag, id) => (bag && bag.m && bag.m[id]) || 0;

/* ── 스탯에 더해지는 몫 — 장착한 무기 + 패시브 스킬 + 버프 물약 + 전직 추가 스탯 + 칭호 보너스 ── */
export function extraStat(h, id) {
  let v = (ADV_BONUS[h.advClass] && ADV_BONUS[h.advClass][id]) || 0;
  v += titleStat(h.titles, id);                   // 얻은 칭호마다 조금씩(socialData.js TITLE_UP)
  const bag = h.bag;
  if (bag) {
    const w = equipped(bag);
    if (w && weaponStat(w) === id) v += itemBonus(w);
    SKILLS.forEach((s) => {
      const l = bag.s[s.id] || 0;
      if (l > 0 && s.bonus && s.bonus.stat === id) v += s.bonus.per * l;
    });
  }
  const b = h.bf && h.bf[id];
  if (b && b.t > 0 && !isRuneDg(h.map)) v += b.a;
  return v;
}
// 버프 시간이 흐른다 (방장)
export function tickBuffs(h, dt) {
  if (!h.bf) return;
  if (h.bf.hide && noHide(h)) delete h.bf.hide;   // 결투장 · 던전에 들어가면 투명화가 풀린다
  BUFF_KEYS.forEach((k) => {
    const b = h.bf[k];
    if (b && b.t > 0) { b.t = Math.max(0, b.t - dt); if (b.t <= 0) delete h.bf[k]; }
  });
}
// 주고받기 — [물리 남은 초, 양, 마법 …, 치명 …, 이속 …, 투명화 …] 또는 0
export function packBuffs(h) {
  if (!h.bf || !BUFF_KEYS.some((k) => h.bf[k] && h.bf[k].t > 0)) return 0;
  return BUFF_KEYS.flatMap((k) => (h.bf[k] && h.bf[k].t > 0 ? [Math.ceil(h.bf[k].t), h.bf[k].a] : [0, 0]));
}
export function applyBuffs(h, row) {
  h.bf = {};
  if (!Array.isArray(row)) return;
  BUFF_KEYS.forEach((k, i) => { if (row[i * 2] > 0) h.bf[k] = { t: row[i * 2], a: row[i * 2 + 1] }; });
}

/* ── 조건 — 막히는 이유를 모두 모아 돌려준다. 빈 목록이면 할 수 있다 ── */
export function nearShop(h, id) {
  const s = SHOP_BY_ID[id];
  return !!(h && s && h.map === "plaza" && dist(h.x, h.y, s.x, s.y) <= SHOP_REACH * 1.5);
}
function base(h, shop, out) {
  if (!h || !h.loaded) out.push("캐릭터를 불러오는 중입니다");
  else if (trading(h)) out.push("거래를 마치거나 취소해 주세요");
  else if (h.down > 0) out.push("쓰러진 동안은 할 수 없습니다");
  else if (shop && !nearShop(h, shop)) out.push("상점 가까이 가야 합니다");
}
const lackCoin = (h, price, out) => { if (h && h.coins < price) out.push(`코인 ${won(price - h.coins)} 부족`); };

// 특별 무기 사기 — 무기상점에서 코인으로 바로 산다. 같은 무기는 한 자루만
export function whySpecialBuy(h, id) {
  const out = [];
  base(h, "weapon", out);
  const sp = SPECIAL_BY_ID[id];
  if (!sp) { out.push("없는 무기입니다"); return out; }
  if (sp.world) out.push("월드보스 전용 장비입니다");
  if (sp.adv) out.push("전직하면 받는 무기입니다");
  if (sp.hold) out.push(sp.xmas ? "얼음 낚시 이벤트에서 크리스마스 양말로 삽니다" : sp.id === "blood_gun" ? "전용 퀘스트 보상으로만 얻습니다" : sp.rewardBoss ? "뇌조 토벌 보상으로 얻는 무기입니다" : "아직 얻는 곳이 정해지지 않은 무기입니다");
  if (!h || !h.bag) return out;
  if (h.bag.w.some((w) => w.sp === id)) { out.push("이미 가지고 있습니다"); return out; }
  if (h.lv < sp.lv) out.push(`레벨 ${sp.lv} 필요 (지금 ${h.lv})`);
  if (h.bag.w.length >= weaponCap(h)) out.push(`가방이 가득 찼습니다 (${weaponCap(h)}개)`);
  lackCoin(h, specialPrice(sp), out);
  return out;
}
// 오늘의 특가 사기 — key 는 화면이 본 특가. 그사이 날짜나 내 레벨 단계가 바뀌었으면 막는다
export function whyDealBuy(h, key, day = todayKey()) {
  const out = [];
  base(h, "weapon", out);
  if (!h || !h.bag) return out;
  const d = dealOf(h.lv, day);
  if (key !== d.key) out.push("오늘의 특가가 바뀌었습니다");
  if (usedToday(h.bag, "deal", day) >= DEAL.perDay) out.push(`오늘의 특가는 하루 ${DEAL.perDay}번까지입니다`);
  if (h.bag.w.length >= weaponCap(h)) out.push(`가방이 가득 찼습니다 (${weaponCap(h)}개)`);
  lackCoin(h, d.price, out);
  return out;
}
export function whyWeaponSell(h, u) {
  const out = [];
  base(h, "weapon", out);
  if (!h || !h.bag) return out;
  if (!h.bag.w.some((w) => w.u === u)) out.push("가방에 없는 무기입니다");
  else if (h.bag.w.find(w => w.u === u)?.sp === "blood_gun") out.push("크림슨 레퀴엠은 판매할 수 없습니다");
  else if (weaponNoTrade(h.bag.w.find(w => w.u === u))) out.push("각성한 무기는 판매할 수 없습니다");
  else if (h.bag.e === u) out.push("장착한 무기는 팔 수 없습니다. 먼저 해제하세요");
  return out;
}
export function whyEquip(h, u) {
  const out = [];
  base(h, null, out);
  if (!h || !h.bag || !u) return out;
  const w = h.bag.w.find((q) => q.u === u);
  if (!w) out.push("가방에 없는 무기입니다");
  else if (h.lv < WEAPON_TIERS[w.r] && !(w.sp === NC_WEAPON_ITEM.id && necroOn(h))) out.push(`레벨 ${WEAPON_TIERS[w.r]} 필요 (지금 ${h.lv})`);   // 그림자 낫은 계승자의 직업 도구라 레벨과 관계없이 든다(11월 20일 — 1레벨 계승자도 평타를 쓰게, 정한 해석)
  else if (isXmasWeapon(w.sp)) return out;          // 크리스마스 무기 — 히든 직업도 든다(12월 13일 사용자). 레벨만 본다
  else if (w.sp === "blood_gun" && (!bloodOn(h) || h.bag.bd.trial)) out.push("BLOOD-001 전용 무기입니다");
  else if (bloodOn(h) && !bloodWeaponOk(w)) out.push("BLOOD-001 은 크림슨 레퀴엠만 들 수 있습니다");
  else if (gamblerOn(h)) out.push("Gambler 002 는 무기를 들 수 없습니다");
  else if (engineerOn(h)) out.push("Engineer 003 은 무기를 들 수 없습니다");   // 무기 장착 금지(기획안 공통 규칙)   // 무기 장착 금지(사용자 기획) — 가방의 무기는 그대로 남는다
  else if (wyvernOn(h) && !wyWeaponOk(w)) out.push("Wyvern Knight 006 은 아르카디온만 들 수 있습니다");   // 11월 18일 사용자 — 레퀴엠처럼 전용 무기 하나만
  else if (!wyvernOn(h) && w.sp === WY_WEAPON_ITEM.id) out.push("아르카디온은 Wyvern Knight 006 만 들 수 있습니다");
  else if (!necroOn(h) && w.sp === NC_WEAPON_ITEM.id) out.push(`${NC_WEAPON_ITEM.name}은 Necromancer 004 만 들 수 있습니다`);
  else if (illusionOn(h)) out.push("Illusionist 005 는 무기를 들 수 없습니다");
  else if (leviathanOn(h)) out.push("Leviathan 007 은 무기를 들 수 없습니다");   // 카드는 직업 고유 투사체(무기 아님)
  else if (necroOn(h) && !ncWeaponOk(w)) out.push(`Necromancer 004 는 ${NC_WEAPON_ITEM.name}만 들 수 있습니다`);   // 11월 20일 사용자 — 아르카디온처럼 전용 무기 하나만   // 히든 직업 공통 — 무기 금지(연습장에서만 켜진다)   // 무기 장착 금지(사용자 기획) — 가방의 무기는 그대로 남는다
  else if (checkmaterOn(h)) out.push(`${CHECKMATER_NAME} 는 무기를 들 수 없습니다`);
  else if (wukongOn(h)) out.push(`${WUKONG_NAME} 은 무기를 들 수 없습니다`);
  else if (blackdragonOn(h)) out.push(`${BLACKDRAGON_NAME} 는 흑룡도만 씁니다`);
  return out;
}

// 주문서 사기 · 워프 — 워프는 어디서나 쓴다(쓰러졌거나 결투 중이면 안 된다)
export function whyScrollBuy(h, id) {
  const out = [];
  base(h, "scroll", out);
  const sc = SCROLL_BY_ID[id];
  if (!sc) { out.push("없는 주문서입니다"); return out; }
  if (!h || !h.bag) return out;
  if ((h.bag.wp || 0) + sc.n > WARP.max) out.push(`워프권은 ${WARP.max}회까지 가질 수 있습니다`);
  lackCoin(h, sc.price, out);
  return out;
}
// open — 800~1200 사냥터가 열렸나(rpg.js highOn). 열리지 않은 곳은 목록에 있어도 갈 수 없다
export function whyWarp(h, to, open = false) {
  const out = [];
  base(h, null, out);
  if (!WARP.maps.includes(to) || !MAPS[to] || (MAPS[to].high && !open)) { out.push("갈 수 없는 지역입니다"); return out; }
  if (!h || !h.bag) return out;
  if ((h.dvs !== undefined && h.dvs >= 0) || (MAPS[h.map] && MAPS[h.map].pvp)) out.push("결투 중에는 쓸 수 없습니다");
  else if (MAPS[h.map] && (MAPS[h.map].dungeon || MAPS[h.map].worldBoss)) out.push("전투 지역에서는 쓸 수 없습니다");
  else if (MAPS[h.map] && MAPS[h.map].race) out.push("레이스 중에는 쓸 수 없습니다");
  else if (h.map === to) out.push("이미 이 지역에 있습니다");
  // 400~800레벨 사냥터는 계몽의 문과 같은 조건 — 레벨 400 + 계몽의 눈(관리자는 통과)
  if (MAPS[to].deep) {
    if (h.lv < DEEP.lv && !h.admin) out.push(`레벨 ${DEEP.lv} 필요 (지금 ${h.lv})`);
    if (!hasEye(h)) out.push("계몽의 눈이 있어야 갈 수 있습니다");
  }
  if (MAPS[to].high && h.lv < highEnterLv(to) && !h.admin) out.push(`레벨 ${highEnterLv(to)} 필요 (지금 ${h.lv})`);   // 800~1200 은 800 · 크리스마스 1200~1600 은 1200 부터(계몽의 눈도)
  if (!(h.bag.wp > 0)) out.push("지역 워프권이 없습니다");
  return out;
}

// 무기 강화 — u 무기를 stone 강화석으로 한 단계 올린다
export const enhFee = (w) => ENHANCE.fee * (((w && w.up) || 0) + 1);
export function whyEnhance(h, u, stone) {
  const out = [];
  base(h, "forge", out);
  if (!h || !h.bag) return out;
  const w = h.bag.w.find((q) => q.u === u);
  if (!w) { out.push("가방에 없는 무기입니다"); return out; }
  if (w.u !== h.bag.e) { out.push("장착한 무기만 강화할 수 있습니다"); return out; }   // 강화소는 낀 무기 하나만 올린다
  const next = (w.up || 0) + 1;
  if (next > ENHANCE.max) { out.push(`+${ENHANCE.max} 이 최고 단계입니다`); return out; }
  if (!ENHANCE.stones[stone]) { out.push("강화석을 골라 주세요"); return out; }
  if (!enhRate(stone, next)) out.push(`${MAT_BY_ID[stone].name}은 +${ENHANCE.stones[stone].length} 까지만 올립니다`);
  if (matCount(h.bag, stone) < 1) out.push(`${MAT_BY_ID[stone].name}이 없습니다`);
  lackCoin(h, enhFee(w), out);
  return out;
}
// 재료 팔기 — 무기 강화소와 잡동산이 상점에서 판다(값은 같다)
export function whyMatSell(h, id, n, shop = "forge") {
  const out = [];
  base(h, shop === "junk" ? "junk" : "forge", out);
  const m = MAT_BY_ID[id];
  if (!m) { out.push("없는 재료입니다"); return out; }
  if (!m.sell) { out.push("팔 수 없는 재료입니다"); return out; }
  if (!isInt(n) || n < 1) out.push("팔 수를 정해 주세요");
  else if (matCount(h && h.bag, id) < n) out.push("가진 수가 모자랍니다");
  return out;
}

/* ── 잡동산이 상점 — 가방 넓히기 · 사냥터 보스 재료 사기(junkData.js) ── */
export const bagNext = (bag) => JUNK.steps[bagSteps(bag)] || null;          // 다음에 넓힐 단계(다 넓혔으면 null)
export const matBuyPrice = (id) => (MAT_BY_ID[id] ? MAT_BY_ID[id].sell * JUNK.buyMul : 0);
export function whyBagExpand(h) {
  const out = [];
  base(h, "junk", out);
  if (!h || !h.bag) return out;
  if (h.admin) { out.push("관리자 가방은 이미 넓습니다"); return out; }
  const st = bagNext(h.bag);
  if (!st) { out.push(`가방을 모두 넓혔습니다 (${JUNK.steps.length}단계)`); return out; }
  Object.entries(st.mats).forEach(([id, n]) => {
    const have = matCount(h.bag, id);
    if (have < n) out.push(`${MAT_BY_ID[id].name} ${n - have}개 부족`);
  });
  lackCoin(h, st.coins, out);
  return out;
}
export function whyMatBuy(h, id, n, day = todayKey()) {
  const out = [];
  base(h, "junk", out);
  if (!JUNK.buy.includes(id) || !MAT_BY_ID[id]) { out.push("팔지 않는 재료입니다"); return out; }
  if (!isInt(n) || n < 1) { out.push("살 수를 정해 주세요"); return out; }
  if (!h || !h.bag) return out;
  const left = JUNK.buyDaily - usedToday(h.bag, "junk", day);
  if (left < n) out.push(left > 0 ? `오늘은 ${left}개만 더 살 수 있습니다` : `재료는 하루 ${JUNK.buyDaily}개까지 삽니다`);
  if (matCount(h.bag, id) + n > matMax(id)) out.push(`한 종류는 ${matMax(id)}개까지 가집니다`);
  lackCoin(h, matBuyPrice(id) * n, out);
  return out;
}

// 스킬 — 배우거나 다음 레벨로 올리는 데 필요한 것
export function skillNext(h, id) {
  const s = SKILL_BY_ID[id];
  const cur = (h && h.bag && h.bag.s[id]) || 0;
  if (!s || cur >= s.gold.length) return null;
  const stat = s.job ? (s.job === "mage" ? "int" : "str") : FAM_BY_ID[s.fam].stat;   // 직업 스킬은 그 직업의 공격 스탯
  return { lv: cur + 1, gold: s.gold[cur], needLv: s.lv[cur], stat, need: s.need[cur] };
}
export function whySkill(h, id) {
  const out = [];
  base(h, "skill", out);
  const s = SKILL_BY_ID[id];
  if (!s) { out.push("없는 스킬입니다"); return out; }
  if (!h || !h.bag) return out;
  if (s.job && s.job !== h.job) { out.push("다른 직업의 스킬입니다"); return out; }
  const nx = skillNext(h, id);
  if (!nx) { out.push("최고 레벨입니다"); return out; }
  if (h.lv < nx.needLv) out.push(`레벨 ${nx.needLv - h.lv} 부족 (${nx.needLv} 필요)`);
  const have = statValue(nx.stat, h.st[nx.stat]);   // 장비 · 버프를 뺀 값
  if (have < nx.need) out.push(`${statName(nx.stat)} ${fmtStat(nx.stat, nx.need - have)} 부족 (${fmtStat(nx.stat, nx.need)} 필요)`);
  lackCoin(h, nx.gold, out);
  return out;
}

// 물약 사기 · 마시기
export function whyPotionBuy(h, id) {
  const out = [];
  base(h, "potion", out);
  const p = POTION_BY_ID[id];
  if (!p) { out.push("없는 물약입니다"); return out; }
  if (p.ox) { out.push("황금 진열장 상점에서 오닉스로 삽니다"); return out; }
  if (p.craft) { out.push("제작으로만 얻는 물약입니다"); return out; }
  if (p.noBuy) { out.push("팔지 않는 물품입니다"); return out; }
  if (!h || !h.bag) return out;
  // 일반 물약은 제작 레벨 50부터 산다(11월 9일). 특별 물약 셋(스탯 · 전직 초기화 · 원소 전환)은 그대로 산다 — 서버도 이 함수로 막는다
  if (!isSpecialPotion(id) && !canBuyPotion(h)) { out.push(`물약 제작 레벨 ${ALCH.buyLv}부터 구매할 수 있습니다.`); return out; }
  if ((h.bag.p[id] || 0) >= POTION.stackMax) out.push(`한 종류는 ${POTION.stackMax}개까지 가질 수 있습니다`);
  lackCoin(h, p.price, out);
  return out;
}
// 물약 제작 · 재료 사기 · 제작 의뢰 — 약사 곁에서(alchemy.js 가 재료 · 레벨 · 가방 한도를 본다)
export function whyPotionCraft(h, id) {
  const out = [];
  base(h, "potion", out);
  if (out.length) return out;
  return whyCraft(h, id);
}
export function whyAlchMatBuy(h, id, n) {
  const out = [];
  base(h, "potion", out);
  if (out.length) return out;
  return whyAlchBuy(h, id, n);
}
export function whyAlchReqDone(h, i) {
  const out = [];
  base(h, "potion", out);
  if (out.length) return out;
  return whyAlchReq(h, i);
}
// 같은 효과의 센 물약이 이미 듣고 있나 — 약한 물약으로 센 효과의 시간만 늘리지 못하게 막는다
const effOf = (p) => p.stat || p.key || (p.kind === "speed" ? "spd" : "");
const strongerOn = (h, p) => !!effOf(p) && buffLeft(h, effOf(p)) > p.amt && POTIONS.some((q) => effOf(q) === effOf(p) && q.amt > p.amt);
// 결투에서 고를 수 있는 물약(제작 레벨 60) — 회복 · 버프 · 이속 · 강화. 투명화 · 초기화 · 경험치 · 룬 던전용은 뺀다
export const duelPotionOk = (p) => !!p && !p.rune && ["heal", "buff", "speed", "boost"].includes(p.kind);
export function whyPotionUse(h, id, el) {
  const out = [];
  base(h, null, out);
  const p = POTION_BY_ID[id];
  if (!p) { out.push("없는 물약입니다"); return out; }
  if (!h || !h.bag) return out;
  if(MAPS[h.map]?.solo){out.push('솔로 아레나에서는 마실 수 없습니다');return out;}
  if(MAPS[h.map]?.pvp){
    const own=id==='heal_s',can=alchLv(h)>=ALCH.duel.lv;
    if(!own&&!can)out.push(`결투용 회복 물약 (소)만 사용할 수 있습니다. 제작 레벨 ${ALCH.duel.lv}부터 원하는 물약을 ${ALCH.duel.pick}개 씁니다`);
    else if(!own&&!duelPotionOk(p))out.push('결투장에서는 마실 수 없습니다');
    else if(h.dph!==2)out.push('결투 시작 후 사용할 수 있습니다');
    else if(own&&!(h.duelPotions>0))out.push('결투용 물약을 모두 사용했습니다');
    else if(!own&&!(h.duelPick>0))out.push(`원하는 물약은 결투마다 ${ALCH.duel.pick}개만 사용합니다`);
    else if(!own&&!(h.bag.p[id]>0))out.push('가지고 있지 않습니다');
    else if(p.kind==='heal'&&h.hp>=h.max)out.push('체력이 이미 가득 찼습니다');
    else if(strongerOn(h,p))out.push('더 강한 효과가 적용 중입니다');
    return out;
  }
  if (isRuneDg(h.map) !== !!p.rune) { out.push(p.rune ? "룬 던전에서만 마실 수 있습니다" : "룬 던전에서는 룬 던전용 체력의 물약만 쓸 수 있습니다"); return out; }
  if (p.rune && buffLeft(h, "rheal")) { out.push(`${Math.ceil(h.bf.rheal.t)}초 뒤에 다시 마실 수 있습니다`); return out; }
  if (!(h.bag.p[id] > 0)) out.push("가지고 있지 않습니다");
  else if (p.kind === "heal" && h.hp >= h.max) out.push("체력이 이미 가득 찼습니다");
  else if (p.kind === "reset" && statSpent(h.st) <= 0) out.push("돌려받을 스탯 포인트가 없습니다");
  else if (p.kind === "hide" && noHide(h)) out.push("결투장 · 던전에서는 마실 수 없습니다");
  else if (p.kind === "adv" && !advOf(h) && !bloodOn(h) && !gamblerOn(h) && !engineerOn(h) && !necroOn(h) && !illusionOn(h) && !wyvernOn(h) && !leviathanOn(h) && !hjActive(h)) out.push("전직한 뒤에 마실 수 있습니다");
  else if (p.kind === "elem" && !hasElem(h.job)) out.push("원소가 있는 마법사만 마실 수 있습니다");
  else if (p.kind === "elem" && el !== undefined && !ELEMS.some((e) => e.id === el)) out.push("바꿀 원소를 골라 주세요");
  else if (p.kind === "elem" && el === h.elem) out.push("지금 원소와 같습니다");
  else if (p.kind === "gender" && (h.dvs !== undefined && h.dvs >= 0)) out.push("결투 중에는 마실 수 없습니다");
  else if (p.kind === "xp" && buffLeft(h, "xp") > 0) out.push("이미 경험치 물약 효과가 적용 중입니다");   // 겹쳐 마셔 헛되이 쓰지 않게
  else if (p.kind === "job" && buffLeft(h, "job") > 0) out.push("이미 직업의 물약 효과가 적용 중입니다");
  else if (strongerOn(h, p)) out.push("더 강한 효과가 적용 중입니다");
  else if (p.kind === "job" && whyJobUp(h)) out.push(whyJobUp(h));
  return out;
}

/* ── 황금 진열장 상점 — 오닉스(onyxData.js). 판정은 전용 서버(g.server)만 한다 ───────────── */
const oxPrice = (kind, id) => (kind === "skin" ? (SKIN_BY_ID[id] || {}).ox : kind === "acc" ? (OX_ACC.find((a) => a.id === id) || {}).price : kind === "title" ? (OX_TITLE_BY_ID[id] || {}).ox : kind === "good" ? (OX_GOOD_BY_ID[id] || {}).ox : undefined);
export const lackOx = (h, price, out) => { if (h && !h.admin && oxOf(h.bag) < price) out.push(`${ONYX.name} ${won(price - oxOf(h.bag))} 부족`); };
export function whyOxBuy(h, kind, id) {
  const out = [];
  base(h, "onyx", out);
  const price = oxPrice(kind, id);
  if (!(price > 0)) { out.push("없는 물건입니다"); return out; }
  if (!h || !h.bag) return out;
  if (kind === "skin" && !skinSeen(h, SKIN_BY_ID[id], hiddenOf(h))) { out.push("살 수 없는 스킨입니다"); return out; }
  if (kind === "skin" && skinOwned(h, id)) { out.push("이미 가진 스킨입니다"); return out; }
  if (kind === "skin" && !skinFits(h, SKIN_BY_ID[id])) { out.push(skinGenderText(SKIN_BY_ID[id])); return out; }
  if (kind === "acc" && accOwned(h.bag) & OX_ACC_BIT[id]) out.push("이미 가지고 있습니다");
  else if (kind === "title" && (h.titles || []).includes(id)) out.push("이미 가진 칭호입니다");
  else if (kind === "good" && (h.bag.p[id] || 0) >= POTION.stackMax) out.push(`한 종류는 ${POTION.stackMax}개까지 가질 수 있습니다`);
  lackOx(h, price, out);
  return out;
}
// 장신구 달기 · 떼기 — 어디서나(가방 · 상점 창)
export function whyOxWear(h, id) {
  const out = [];
  base(h, null, out);
  if (!OX_ACC_BIT[id]) out.push("없는 장신구입니다");
  else if (h && h.bag && !(accOwned(h.bag) & OX_ACC_BIT[id])) out.push("가지고 있지 않습니다");
  return out;
}
// 스킨 입기 · 벗기 — 어디서나(옷장). id 가 비면 벗는다. 히든 직업 전용은 그 직업이 켜졌을 때만(관리자는 늘)
export function whySkinWear(h, id) {
  const out = [];
  base(h, null, out);
  if (!id) return out;
  const s = SKIN_BY_ID[id];
  if (!s) out.push("없는 스킨입니다");
  else if (!skinOwned(h, id)) out.push("가지고 있지 않습니다");
  else if (!skinSeen(h, s, hiddenOf(h))) out.push("지금 직업으로는 입을 수 없습니다");
  else if (!skinFits(h, s)) out.push(skinGenderText(s));
  return out;
}
// 방어구 — 끼기 · 빼기는 어디서나(쓰러졌으면 안 된다), 되팔기는 무기상점에서
export function whyArmorWear(h, u) {
  const out = [];
  base(h, null, out);
  if (!h || !h.bag) return out;
  if (!(h.bag.a || []).some((q) => q.u === u)) out.push("가방에 없는 방어구입니다");
  return out;
}
export function whyArmorSell(h, u) {
  const out = [];
  base(h, "weapon", out);
  if (!h || !h.bag) return out;
  if (!(h.bag.a || []).some((q) => q.u === u)) out.push("가방에 없는 방어구입니다");
  return out;
}
// 관리자 시험용 — 방어구 16종을 한 번에 받는다(던전이 생기기 전까지 시험하려고)
export function whyArmorGive(h) {
  const out = [];
  if (!h || !h.bag) return out;
  if (!h.admin) out.push("관리자만 받을 수 있습니다");
  else if ((h.bag.a || []).length + ARMOR_SLOTS.length * ARMOR_GRADES.length > armorCap(h)) out.push(`가방 방어구 칸이 모자랍니다(${armorCap(h)}개까지)`);
  return out;
}
// 하락 방지권 사기 — 주문서 상점
export function whyGuardBuy(h) {
  const out = [];
  base(h, "scroll", out);
  if (!h || !h.bag) return out;
  if ((h.bag.gd || 0) >= GUARD.max) out.push(`${GUARD.name}은 ${GUARD.max}장까지 가질 수 있습니다`);
  lackCoin(h, GUARD.price, out);
  return out;
}
// 이름 변경권 사기 — 주문서 상점(12월 11일)
export function whyRenameBuy(h) {
  const out = [];
  base(h, "scroll", out);
  if (!h || !h.bag) return out;
  if ((h.bag.nt || 0) >= RENAME.max) out.push(`${RENAME.name}은 ${RENAME.max}장까지 가질 수 있습니다`);
  lackCoin(h, RENAME.price, out);
  return out;
}

// 랜덤 상자에서 나오는 몫 — 내 레벨로 낄 특별 무기가 없으면 그 몫은 일반 무기로 간다
export const BOX_ONYX = Object.values(BOX.onyx).reduce((a, b) => a + b, 0) / 100;   // 오닉스가 나올 확률(5%)
export function boxShares(lv) {
  const sp = specialsFor(lv).length ? BOX.special : 0;
  return { special: sp, weapon: BOX.weapon + (BOX.special - sp), onyx: BOX_ONYX, potion: 1 - BOX.special - BOX.weapon - BOX_ONYX };
}
// 랜덤 상자 값 — 내용물 상점가의 기댓값 ÷ 목표 기댓값
export function boxValue(lv) {
  const r = tierOf(lv);
  const share = boxShares(lv);
  const own = specialsFor(lv);
  const sEv = own.length ? own.reduce((a, sp) => a + specialPrice(sp), 0) / own.length : 0;
  const wsum = BOX.grades.reduce((a, b) => a + b, 0);
  const wEv = BOX.grades.reduce((acc, pct, g) =>
    acc + (pct / wsum) * (ROLL_TYPES.reduce((s, t) => s + weaponPrice(t.id, r, g), 0) / ROLL_TYPES.length), 0);
  const psum = Object.values(BOX.potions).reduce((a, b) => a + b, 0);
  const pEv = Object.entries(BOX.potions).reduce((acc, [id, pct]) => acc + (pct / psum) * POTION_BY_ID[id].price, 0);
  return share.special * sEv + share.weapon * wEv + share.potion * pEv;
}
export const boxPrice = (lv) => Math.round(boxValue(lv) / CASINO.evTarget / 10) * 10;
// 게임별 기댓값(건 금액 대비) — 화면에 공개하고 시험에도 쓴다
export function casinoEv(lv = 1) {
  const sw = SLOT.reduce((a, s) => a + s.w, 0);
  return {
    box: boxValue(lv) / boxPrice(lv),
    dice: (1 - DICE.house) * 0.5 * DICE.pay,
    slot: SLOT.reduce((a, s) => a + Math.pow(s.w / sw, 3) * s.mul, 0),
  };
}
export function whyGamble(h, game, bet, day = todayKey()) {
  const out = [];
  base(h, "casino", out);
  if (!h || !h.bag) return out;
  const lim = CASINO.daily[game];
  if (lim === undefined) { out.push("없는 게임입니다"); return out; }
  if (usedToday(h.bag, game, day) >= lim) out.push(`오늘은 더 할 수 없습니다 (하루 ${lim}번)`);
  if (game === "box") {
    if (h.bag.w.length >= weaponCap(h)) out.push(`가방이 가득 찼습니다 (${weaponCap(h)}개)`);
    if (Object.keys(BOX.potions).every((id) => (h.bag.p[id] || 0) >= POTION.stackMax)) out.push(`상자에서 나오는 물약이 모두 가득 찼습니다 (${POTION.stackMax}개)`);
    lackCoin(h, boxPrice(h.lv), out);
  } else {
    if (!isInt(bet) || bet < CASINO.minBet) out.push(`최소 ${won(CASINO.minBet)}코인을 걸어야 합니다`);
    else if (bet > CASINO.maxBet) out.push(`한 번에 ${won(CASINO.maxBet)}코인까지 걸 수 있습니다`);
    else lackCoin(h, bet, out);
  }
  return out;
}

/* ── 판정 (방장만) ─────────────────────────────────────────
   req = { op, ... }. 결과는 g.notes 에 남고 손님에게도 보낸다(그 사람 화면에만 뜬다). */
function note(g, pi, res) {
  const it = { ...res, who: pi, at: g.t };
  g.notes.push(it);
  if (g.notes.length > 20) g.notes.shift();
  if (g.out) g.out.push({ k: "note", ...it });
  return res;
}
const no = (g, pi, why) => note(g, pi, { ok: false, msg: why.join(" · ") });
const bump = (h) => { h.bag.v += 1; };
function pickWeighted(list, weightOf) {
  const sum = list.reduce((a, x) => a + weightOf(x), 0);
  let r = Math.random() * sum;
  for (const x of list) { r -= weightOf(x); if (r < 0) return x; }
  return list[list.length - 1];
}
function addWeapon(h, t, r, g, paid, sp) {
  const w = { u: h.bag.n++, t, r, g, p: paid };
  if (sp) w.sp = sp;
  h.bag.w.push(w);
  return w;
}
// 최대 체력이 바뀌는 일 뒤 — 가득 차 있었으면 늘어난 만큼도 채운다
function hpChanged(h, wasFull) {
  refreshHp(h, false);
  if (wasFull && h.down <= 0) h.hp = h.max;
}

export function rpgShop(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.bag || !req || typeof req !== "object") return { ok: false, msg: "잘못된 요청입니다" };
  if (trading(h)) return no(g, pi, ["거래를 마치거나 취소해 주세요"]);
  const day = todayKey();
  rollDay(h.bag, day);
  const op = req.op;
  let why;

  // 월드보스 장비는 관리자 시험에서만 지급한다. 전부 들어갈 때만 한 번에 넣는다.
  if (op === "wbgive") {
    if (!h.loaded || h.down > 0) return no(g, pi, ["움직일 수 있을 때 장비를 받아 주세요"]);
    if (!h.admin || !WORLD_SET_BY_ID[req.set]) return no(g, pi, ["관리자만 시험할 수 있습니다"]);
    if (h.bag.w.length + 3 > weaponCap(h) || h.bag.a.length + 4 > armorCap(h)) return no(g, pi, ["무기 3칸과 방어구 4칸이 필요합니다"]);
    worldBossWeapons(req.set).forEach(sp => addWeapon(h, sp.t, specialTier(sp), sp.g, specialPrice(sp), sp.id));
    ARMOR_SLOTS.forEach(sl => h.bag.a.push({ u: h.bag.n++, s: sl.id, g: 3, set: req.set }));
    bump(h);
    return note(g, pi, { ok: true, msg: `${WORLD_SET_BY_ID[req.set].name} 무기 3종과 방어구 4종을 받았습니다` });
  }
  // 특별 무기는 코인으로 바로 산다
  if (op === "spbuy") {
    if ((why = whySpecialBuy(h, req.id)).length) return no(g, pi, why);
    const sp = SPECIAL_BY_ID[req.id];
    const price = specialPrice(sp);
    h.coins -= price;
    addWeapon(h, sp.t, specialTier(sp), sp.g, price, sp.id);
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(sp.name, "을", "를")} 샀습니다 (${won(price)}코인)` });
  }
  // 일반 무기는 오늘의 특가로 산다 — 레벨 단계별 상점 목록은 없앴다
  if (op === "deal") {
    if ((why = whyDealBuy(h, req.key, day)).length) return no(g, pi, why);
    const d = dealOf(h.lv, day);
    const price = d.price, r = d.r;
    h.bag.day.deal += 1;
    const w = addWeapon(h, d.t, d.r, d.g, price, d.sp);
    h.coins -= price;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(weaponName(w), "을", "를")} 샀습니다 (Lv ${WEAPON_TIERS[r]} · ${won(price)}코인)` });
  }
  if (op === "wsell") {
    const u = Number(req.u);
    if ((why = whyWeaponSell(h, u)).length) return no(g, pi, why);
    const i = h.bag.w.findIndex((w) => w.u === u);
    const [w] = h.bag.w.splice(i, 1);
    const got = sellPrice(w);
    h.coins += got;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `+${won(got)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(weaponName(w), "을", "를")} ${won(got)}코인에 팔았습니다` });
  }
  if (op === "equip") {
    const u = Number(req.u) || 0;
    if ((why = whyEquip(h, u)).length) return no(g, pi, why);
    h.bag.e = u;
    bump(h);
    const w = equipped(h.bag);
    return note(g, pi, { ok: true, msg: w ? `${jo(weaponName(w), "을", "를")} 장착했습니다` : "무기를 해제했습니다" });
  }
  if (op === "sbuy") {
    const id = req.id;
    if ((why = whySkill(h, id)).length) return no(g, pi, why);
    const nx = skillNext(h, id);
    const wasFull = h.hp >= h.max;
    h.coins -= nx.gold;
    h.bag.s[id] = nx.lv;
    autoSlot(h.bag, id);                          // 빈 스킬 칸이 있으면 바로 넣는다
    bump(h);
    hpChanged(h, wasFull);
    const s = SKILL_BY_ID[id];
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 96, text: `${s.name} Lv ${nx.lv}`, color: "#ffe08a", t: 0.9, life: 0.9, snd: "build", who: pi });
    return note(g, pi, { ok: true, msg: nx.lv === 1 ? `${jo(s.name, "을", "를")} 배웠습니다` : `${jo(s.name, "이", "가")} ${nx.lv}레벨이 되었습니다` });
  }
  if (op === "pbuy") {
    const id = req.id;
    if ((why = whyPotionBuy(h, id)).length) return no(g, pi, why);
    const p = POTION_BY_ID[id];
    h.coins -= p.price;
    h.bag.p[id] = (h.bag.p[id] || 0) + 1;
    bump(h);
    return note(g, pi, { ok: true, msg: `${jo(p.name, "을", "를")} 샀습니다 (${won(p.price)}코인)` });
  }
  if (op === "puse") {
    const id = req.id;
    const p = POTION_BY_ID[id];
    if ((why = whyPotionUse(h, id, p && p.kind === "elem" ? String(req.el || "") : undefined)).length) return no(g, pi, why);
    const duel=!!MAPS[h.map]?.pvp;
    if(duel&&id==='heal_s')h.duelPotions--;
    else { h.bag.p[id] -= 1;if (h.bag.p[id] <= 0) delete h.bag.p[id]; if(duel)h.duelPick--; }
    bump(h);
    const great = !duel && (p.kind === "heal" || p.kind === "buff") && Math.random() < POTION.greatChance;
    const mul = great ? POTION.greatMul : 1;
    let msg = "";
    if (p.kind === "heal") {
      const before = h.hp;
      h.hp = Math.min(h.max, h.hp + duelHealing(h, h.max * p.pct * mul));
      if (duel) dancerDuelPotion(h, h.hp - before);
      const got = Math.round(h.hp - before);
      fx(g, h.map, { kind: "heal", x: h.x, y: h.y - 56, text: `+${got}`, t: 0.9, life: 0.9, snd: "bless", who: pi });
      if (p.wait) h.bf.rheal = { t: p.wait, a: 1 };
      msg = `체력을 ${got} 되찾았습니다`;
    } else if (p.kind === "buff") {
      const wasFull = h.hp >= h.max;
      const amt = p.amt * mul;
      const cur = h.bf[p.stat];
      h.bf[p.stat] = { t: p.dur, a: Math.max(amt, cur && cur.t > 0 ? cur.a : 0) };   // 다시 마시면 시간은 새로, 양은 큰 쪽
      hpChanged(h, wasFull);
      msg = `${p.dur}초 동안 ${statName(p.stat)} +${fmtStat(p.stat, h.bf[p.stat].a)}`;
    } else if (p.kind === "speed") {
      const cur = h.bf.spd;
      h.bf.spd = { t: p.dur, a: Math.max(p.amt, cur && cur.t > 0 ? cur.a : 0) };   // 다시 마시면 시간은 새로, 양은 큰 쪽
      msg = `${p.dur}초 동안 이동 속도 +${Math.round(h.bf.spd.a * 100)}%`;
    } else if (p.kind === "xp") {                  // 경험치 2배권(11월 30일) — 효과가 남아 있으면 마실 수 없다(whyPotionUse)
      h.bf.xp = { t: p.dur, a: p.mul };
      msg = `${Math.round(p.dur / 60)}분 동안 얻는 경험치가 ${p.mul}배가 됩니다`;
    } else if (p.kind === "boost") {               // 12월 26일 새 물약 — 주 공격력 · 최대 체력 · 쿨타임 · 시야
      const wasFull = h.hp >= h.max, cur = h.bf[p.key];
      h.bf[p.key] = { t: p.dur, a: Math.max(p.amt, cur && cur.t > 0 ? cur.a : 0) };   // 다시 마시면 시간은 새로, 양은 큰 쪽
      if (p.key === "cdr") cutCds(h, 1 - (1 - h.bf.cdr.a) / (1 - (cur && cur.t > 0 ? cur.a : 0)));   // 이미 돌고 있는 대기도 바로 줄인다. 효과가 남아 있을 때 다시 마시면 더 줄지 않는다
      if (p.key === "hpm") hpChanged(h, wasFull);
      fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 20, r: 44, color: "#e8d7a8", n: 8, t: 0.5, life: 0.5, snd: "bless", who: pi });
      msg = boostText({ ...p, amt: h.bf[p.key].a });
    } else if (p.kind === "job") {
      h.bf.job = { t: p.dur, a: p.mul };
      msg = jobText(p);
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `직업 성장 ${p.mul}배`, color: "#ffd873", t: 1.6, life: 1.6, snd: "bless", who: pi });
    } else if (p.kind === "hide") {
      const cur = h.bf.hide;
      h.bf.hide = { t: Math.max(p.dur, cur && cur.t > 0 ? cur.t : 0), a: 1 };     // 다시 마시면 남은 시간과 새 시간 가운데 긴 쪽
      fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 20, r: 44, color: "#cfd8e6", n: 8, t: 0.5, life: 0.5, who: pi });
      msg = `${Math.ceil(h.bf.hide.t)}초 동안 몹이 알아채지 못합니다(보스도)`;
    } else if (p.kind === "adv") {                 // 전직 초기화 — 전직 · 숙련도 · 전투 특성 · 시험을 비운다. 기본 직업은 그대로
      const wasFull = h.hp >= h.max, old = advOf(h) || (bloodOn(h) ? { name: "BLOOD-001" } : gamblerOn(h) ? { name: "Gambler 002" } : engineerOn(h) ? { name: "Engineer 003" } : necroOn(h) ? { name: "Necromancer 004" } : illusionOn(h) ? { name: "Illusionist 005" } : wyvernOn(h) ? { name: "Wyvern Knight 006" } : leviathanOn(h) ? { name: "Leviathan 007" } : hjActive(h) ? { name: hiddenName(hjActive(h)) } : null);
      dropBlood(h);                               // 히든 직업 BLOOD-001 도 끈다 — 직업 레벨 · 연마는 남는다
      dropGambler(h);                             // 히든 직업 Gambler 002 · Engineer 003 도 끈다(같은 bag.hj 칸) — 직업 레벨 · 연마는 남는다
      h.en = null; h.env = null; h.il = null; h.ilv = null; h.wy = null; h.wyv = null; h.lev = null; h.levv = null;
      h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; h.healMode = false;
      h.bag.ar = (h.bag.ar || 0) + 1;             // 초기화 횟수 — 저장이 비운 전직을 받아들이게 한다(rpg.js advRecord)
      h.bag.af = 1;                               // 다음 전직은 시험 없이 확정한다(advance.js whyAdvConfirm)
      hpChanged(h, wasFull);
      fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 20, r: 60, color: "#e8d7a8", n: 10, t: 0.7, life: 0.7, snd: "bless", who: pi });
      msg = `${old ? old.name : "전직"}을 비웠습니다. 전직 교관에게서 시험 없이 새 전직을 고를 수 있습니다`;
    } else if (p.kind === "gender") {              // 성전환 물약(11월 27일) — 자리 소식의 겉모습도 바꾼다(원소 전환과 같은 길 · g.relook)
      const gd = h.gender === "f" ? "m" : "f";
      h.gender = gd;
      (g.relook || (g.relook = [])).push({ pi, who: h.who, gender: gd });
      if (g.out) g.out.push({ k: "relook", who: pi, gender: gd });
      fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 20, r: 60, color: "#e9c8d8", n: 12, t: 0.8, life: 0.8, snd: "bless", who: pi });
      msg = `${gd === "f" ? "여성" : "남성"}이 되었습니다`;
    } else if (p.kind === "elem") {                // 원소 전환 — 자리 소식의 겉모습도 바꾼다(g.relook · out "relook")
      const el = String(req.el);
      h.elem = el;
      (g.relook || (g.relook = [])).push({ pi, who: h.who, elem: el });
      if (g.out) g.out.push({ k: "relook", who: pi, elem: el });
      fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 20, r: 60, color: ELEM_BY_ID[el].light, n: 10, t: 0.7, life: 0.7, snd: "bless", who: pi });
      msg = `원소가 ${jo(ELEM_BY_ID[el].name, "으로", "로")} 바뀌었습니다`;
    } else {
      const back = statSpent(h.st);
      h.st = h.admin ? maxStats(statCap(g)) : noStats();   // 관리자는 스탯이 늘 최대 — 비우지 않고 바로 다시 채운다(12월 13일 「스탯 초기화 했더니 풀 스탯이 사라졌어」)
      hpChanged(h, false);
      msg = h.admin ? "관리자는 스탯이 늘 최대입니다" : `스탯 포인트 ${back}개를 돌려받았습니다`;
    }
    if (great) {
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "대성공! 효과 2배", color: "#ffd873", t: 1.1, life: 1.1, snd: "crit", who: pi });
      msg = `대성공! ${msg}`;
    }
    return note(g, pi, { ok: true, great, msg: `${p.name} — ${msg}` });
  }

  /* 연금술 — 약사 곁에서. 결과 · 확률 · 경험치는 여기서 정한다(화면이 보낸 것은 id · 횟수 · 의뢰 차례뿐) */
  if (op === "aday") {                            // 물약 상점 창을 열 때 — 오늘의 제작 의뢰를 정한다(날짜가 바뀌었거나 레벨이 올라 수가 늘었을 때만)
    if (!h.loaded) return { ok: false };
    rollAlchReq(h.bag);
    return { ok: true };
  }
  if (op === "craft") {
    const id = String(req.id || ""), times = req.n === ALCH.repeat ? ALCH.repeat : 1;
    if ((why = whyPotionCraft(h, id)).length) return no(g, pi, why);
    const was = h.bag.al.lv;
    const r = craftMany(h, id, times);
    const p = POTION_BY_ID[id];
    if (r.great) fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "제작 대성공! +1", color: "#ffd873", t: 1.1, life: 1.1, snd: "crit", who: pi });
    else fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `${p.name} +${r.got}`, color: "#cfe6c4", t: 0.9, life: 0.9, snd: "build", who: pi });
    if (r.up) fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140, text: `제작 레벨 ${h.bag.al.lv}`, color: "#e9d39a", t: 1.4, life: 1.4, snd: "clear", who: pi });
    const bits = [`${jo(p.name, "을", "를")} ${r.got}개 만들었습니다`];
    if (times > 1) bits.push(`${r.done}/${times}번 제작`);
    if (r.great) bits.push(`대성공 ${r.great}번`);
    if (r.saved) bits.push(`재료 절약 ${r.saved}번`);
    bits.push(r.xp ? `제작 경험치 +${r.xp}` : "제작 경험치 없음");
    if (r.up) bits.push(`제작 레벨 ${was} → ${h.bag.al.lv}`);
    if (r.stop.length && times > 1 && r.done < times) bits.push(`멈춘 까닭: ${r.stop[0]}`);
    return note(g, pi, { ok: true, great: r.great > 0, alch: 1, msg: bits.join(" · ") });
  }
  if (op === "abuy") {
    const id = String(req.id || ""), n = Number(req.n);
    if ((why = whyAlchMatBuy(h, id, n)).length) return no(g, pi, why);
    const m = ALCH_MAT_BY_ID[id], price = m.price * n;
    if (!h.admin) h.coins -= price;
    h.bag.m[id] = (h.bag.m[id] || 0) + n;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${m.name} ${n}개를 샀습니다 (${won(price)}코인)` });
  }
  if (op === "areq") {
    const i = Number(req.i) | 0;
    rollAlchReq(h.bag);
    if ((why = whyAlchReqDone(h, i)).length) return no(g, pi, why);
    const was = h.bag.al.lv, it = h.bag.al.q.l[i];
    const r = alchReqDone(h, i);
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "의뢰 완료", color: "#cfe6c4", t: 1.2, life: 1.2, snd: "coin", who: pi });
    const mats = Object.entries(r.mats).map(([m, n]) => `${MAT_BY_ID[m].name} ${n}`).join(" · ");
    return note(g, pi, { ok: true, alch: 1, msg: `${POTION_BY_ID[it.r].name} ${it.n}개를 납품했습니다 · 제작 경험치 +${r.xp}${mats ? ` · ${mats}` : ""}${r.up ? ` · 제작 레벨 ${was} → ${h.bag.al.lv}` : ""}` });
  }

  // 물약 칸 — i 번째 칸에 물약을 넣거나(id) 뺀다(""). 어디서나 한다
  // 스킬 칸 — req = { slot: "job" | 0 | 1, id } (빈 id 는 칸을 비운다). 일반 칸 둘에 같은 스킬은 못 넣는다(다른 칸에 있으면 자리를 바꾼다)
  if (op === "kset") {
    const id = String(req.id || ""), s = SKILL_BY_ID[id];
    if (!h.bag.ks) h.bag.ks = { job: "", g: ["", ""] };
    const ks = h.bag.ks;
    if (id && !(h.bag.s[id] > 0)) return no(g, pi, ["배운 스킬만 넣을 수 있습니다"]);
    if (req.slot === "job") {
      if (id && (!isJobActive(s) || s.job !== h.job)) return no(g, pi, ["직업 칸에는 내 직업 스킬만 넣습니다"]);
      ks.job = id;
    } else {
      const i = Math.floor(Number(req.slot));
      if (!(i >= 0 && i < SKILL_SLOTS.gen)) return no(g, pi, ["잘못된 스킬 칸입니다"]);
      if (id && !isGenActive(s)) return no(g, pi, ["일반 칸에는 일반 액티브 스킬만 넣습니다"]);
      const other = ks.g.indexOf(id);
      if (id && other >= 0 && other !== i) ks.g[other] = ks.g[i];   // 다른 칸에 있던 것과 자리를 바꾼다
      ks.g[i] = id;
    }
    bump(h);
    const where = req.slot === "job" ? "직업 칸" : `일반 칸 ${Number(req.slot) + 1}`;
    return note(g, pi, { ok: true, msg: id ? `${jo(s.name, "을", "를")} ${where}에 넣었습니다` : `${where}을 비웠습니다` });
  }
  if (op === "qset") {
    const i = Math.floor(Number(req.i)), id = String(req.id || "");
    if (!(i >= 0 && i < POTION.slots) || (id && !POTION_BY_ID[id])) return no(g, pi, ["잘못된 물약 칸입니다"]);
    if (id && POTION_BY_ID[id].noSlot) return no(g, pi, ["이 물약은 가방에서만 마십니다"]);
    if (!Array.isArray(h.bag.qs)) h.bag.qs = [];
    for (let k = 0; k < POTION.slots; k++) if (h.bag.qs[k] === undefined || (id && h.bag.qs[k] === id)) h.bag.qs[k] = "";   // 같은 물약은 한 칸에만
    h.bag.qs[i] = id;
    bump(h);
    return note(g, pi, { ok: true, msg: id ? `${jo(POTION_BY_ID[id].name, "을", "를")} 물약 칸 ${i + 1}에 넣었습니다` : `물약 칸 ${i + 1}을 비웠습니다` });
  }
  // 방어구 끼기 — 같은 부위에 낀 것은 빠진다. 이미 낀 것을 다시 누르면 뺀다
  if (op === "awear") {
    const u = Number(req.u);
    if ((why = whyArmorWear(h, u)).length) return no(g, pi, why);
    const a = h.bag.a.find((q) => q.u === u);
    const wasFull = h.hp >= h.max;
    if (!h.bag.ae) h.bag.ae = {};
    const off = h.bag.ae[a.s] === u;
    if (off) delete h.bag.ae[a.s]; else h.bag.ae[a.s] = u;
    bump(h);
    hpChanged(h, wasFull);
    return note(g, pi, { ok: true, msg: off ? `${jo(armorName(a.s, a.g, a.set), "을", "를")} 뺐습니다` : `${jo(armorName(a.s, a.g, a.set), "을", "를")} 꼈습니다` });
  }
  if (op === "asell") {
    const u = Number(req.u);
    if ((why = whyArmorSell(h, u)).length) return no(g, pi, why);
    const a = h.bag.a.find((q) => q.u === u);
    const wasFull = h.hp >= h.max;
    if (wornArmor(h.bag, a.s) === a) delete h.bag.ae[a.s];
    h.bag.a = h.bag.a.filter((q) => q.u !== u);
    const price = ARMOR_GRADES[a.g].sell;
    h.coins += price;
    bump(h);
    hpChanged(h, wasFull);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `+${won(price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(armorName(a.s, a.g, a.set), "을", "를")} ${won(price)}코인에 팔았습니다` });
  }
  if (op === "agive") {
    if ((why = whyArmorGive(h)).length) return no(g, pi, why);
    ARMOR_GRADES.forEach((gr) => ARMOR_SLOTS.forEach((sl) => { h.bag.a.push({ u: h.bag.n++, s: sl.id, g: gr.id }); }));
    bump(h);
    return note(g, pi, { ok: true, msg: `시험용 방어구 ${ARMOR_SLOTS.length * ARMOR_GRADES.length}개를 받았습니다` });
  }
  // 주문서 상점 — 하락 방지권
  if (op === "gdbuy") {
    if ((why = whyGuardBuy(h)).length) return no(g, pi, why);
    h.coins -= GUARD.price;
    h.bag.gd = (h.bag.gd || 0) + 1;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(GUARD.price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(GUARD.name, "을", "를")} 샀습니다 (${h.bag.gd}장)` });
  }
  // 주문서 상점 — 이름 변경권(쓰는 것은 전용 서버 · 장부가 한다: room.js rename)
  if (op === "rnbuy") {
    if ((why = whyRenameBuy(h)).length) return no(g, pi, why);
    h.coins -= RENAME.price;
    h.bag.nt = (h.bag.nt || 0) + 1;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(RENAME.price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(RENAME.name, "을", "를")} 샀습니다 (${h.bag.nt}장) · 가방의 주문서 탭에서 씁니다` });
  }
  // 주문서 상점 — 지역 워프권
  if (op === "scbuy") {
    if ((why = whyScrollBuy(h, req.id)).length) return no(g, pi, why);
    const sc = SCROLL_BY_ID[req.id];
    h.coins -= sc.price;
    h.bag.wp = (h.bag.wp || 0) + sc.n;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(sc.price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(sc.name, "을", "를")} 샀습니다 (워프권 ${h.bag.wp}회)` });
  }
  // 워프 — 고른 지역의 입구로 옮겨 간다
  if (op === "warp") {
    const to = String(req.to || "");
    if ((why = whyWarp(h, to, highOn(g))).length) return no(g, pi, why);
    const M = MAPS[to];
    h.bag.wp -= 1;
    bump(h);
    fx(g, h.map, { kind: "ring", x: h.x, y: h.y - 10, r: 60, color: "#bfe6ff", t: 0.5, life: 0.5 });
    h.map = to;
    h.x = M.spawn[0] + (Math.random() - 0.5) * 60; h.y = M.spawn[1] + (Math.random() - 0.5) * 30;
    h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
    fx(g, to, { kind: "ring", x: h.x, y: h.y - 10, r: 60, color: "#bfe6ff", t: 0.6, life: 0.6, snd: "bless", who: pi });
    return note(g, pi, { ok: true, msg: `${jo(M.name, "으로", "로")} 워프했습니다 (남은 ${h.bag.wp}회)` });
  }
  // 무기 강화소 — 실패하면 강화석 · 코인이 사라지고, 높은 단계에서는 일정 확률로 한 단계 떨어진다(enhDown)
  if (op === "enh") {
    const u = Number(req.u), stone = String(req.stone || "");
    if ((why = whyEnhance(h, u, stone)).length) return no(g, pi, why);
    const w = h.bag.w.find((q) => q.u === u);
    const cur = w.up || 0, next = cur + 1, fee = enhFee(w), rate = enhRate(stone, next);
    h.coins -= fee;
    h.bag.m[stone] -= 1;
    if (h.bag.m[stone] <= 0) delete h.bag.m[stone];
    const ok = Math.random() * 100 < rate;
    const drop = !ok && cur > 0 && Math.random() * 100 < enhDown(next);
    const saved = drop && !!req.guard && (h.bag.gd || 0) > 0;     // 하락 방지권 — 떨어질 때만 한 장 쓴다
    const fall = drop && !saved;
    if (saved) h.bag.gd -= 1;
    const wasFull = h.hp >= h.max;
    if (ok) w.up = next;
    else if (fall) { if (cur - 1 > 0) w.up = cur - 1; else delete w.up; }
    bump(h);
    hpChanged(h, wasFull);
    fx(g, h.map, ok
      ? { kind: "call", x: h.x, y: h.y - 110, text: `강화 성공! +${next}`, color: "#ffd873", t: 1.2, life: 1.2, snd: "clear", who: pi }
      : { kind: "call", x: h.x, y: h.y - 110, text: fall ? `강화 실패 · +${cur - 1} 로 하락` : saved ? "하락 방지 성공" : "강화 실패", color: "#d9b8a8", t: 1.1, life: 1.1, who: pi });
    const nm = baseName(w);
    const tail = `(${rate}% · ${won(fee)}코인)`;
    // enh — 1 성공 · 0 실패 · -1 하락 · 2 하락 방지 성공(방지권이 떨어지는 것을 막았다)
    return note(g, pi, { ok: true, enh: ok ? 1 : fall ? -1 : saved ? 2 : 0, msg: ok
      ? `강화 성공! ${nm} +${next} ${tail}`
      : fall ? `강화 실패 — ${nm} +${cur} 에서 +${cur - 1} 로 떨어졌습니다 ${tail}`
        : saved ? `하락 방지 성공 — ${GUARD.name}으로 ${nm} +${cur} 을 지켰습니다(남은 ${h.bag.gd}장) ${tail}`
          : `강화 실패 — ${nm} +${cur} 그대로 ${tail}` });
  }
  if (op === "msell") {
    const id = String(req.id || ""), n = Number(req.n);
    if ((why = whyMatSell(h, id, n, req.shop)).length) return no(g, pi, why);
    const m = MAT_BY_ID[id];
    h.bag.m[id] -= n;
    if (h.bag.m[id] <= 0) delete h.bag.m[id];
    const got = m.sell * n;
    h.coins += got;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `+${won(got)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${m.name} ${n}개를 ${won(got)}코인에 팔았습니다` });
  }
  // 잡동산이 상점 — 재료와 코인을 내고 무기 · 방어구 칸을 JUNK.step 씩 넓힌다
  if (op === "bagx") {
    if ((why = whyBagExpand(h)).length) return no(g, pi, why);
    const st = bagNext(h.bag);
    h.coins -= st.coins;
    Object.entries(st.mats).forEach(([id, n]) => { h.bag.m[id] -= n; if (h.bag.m[id] <= 0) delete h.bag.m[id]; });
    h.bag.bx = bagSteps(h.bag) + 1;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(st.coins)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `가방을 넓혔습니다 — 무기 ${weaponCap(h)}칸 · 방어구 ${armorCap(h)}칸` });
  }
  // 잡동산이 상점 — 사냥터 보스 재료를 산다(하루 JUNK.buyDaily 개까지)
  if (op === "mbuy") {
    const id = String(req.id || ""), n = Number(req.n);
    if ((why = whyMatBuy(h, id, n, day)).length) return no(g, pi, why);
    const price = matBuyPrice(id) * n;
    h.coins -= price;
    addMat(h.bag, id, n);
    h.bag.day.junk = (h.bag.day.junk || 0) + n;
    bump(h);
    fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: `-${won(price)} 코인`, color: "#f3d27f", t: 0.9, life: 0.9, snd: "coin", who: pi });
    return note(g, pi, { ok: true, msg: `${MAT_BY_ID[id].name} ${n}개를 ${won(price)}코인에 샀습니다` });
  }

  // 황금 진열장 상점 — 값은 표(onyxData.js)에서 다시 읽는다. 화면이 보낸 것은 종류 · id 뿐
  if (op === "oxbuy") {
    const kind = String(req.kind || ""), id = String(req.id || "");
    if (!g.server) return no(g, pi, ["황금 진열장 상점은 새 서버에서만 쓸 수 있습니다"]);
    if ((why = whyOxBuy(h, kind, id)).length) return no(g, pi, why);
    const price = oxPrice(kind, id);
    if (!h.admin) { h.bag.ox = oxOf(h.bag) - price; if (!h.bag.ox) delete h.bag.ox; }
    let msg;
    if (kind === "skin") {
      const k = SKIN_BY_ID[id];
      h.bag.sk = skinBits(h.bag) + SKIN_BIT[id];
      h.bag.sw = k.i + 1;                            // 산 스킨은 바로 입는다
      msg = `스킨 「${k.name}」을 샀습니다. 바로 입었습니다`;
    } else if (kind === "acc") {
      const a = OX_ACC.find((q) => q.id === id);
      h.bag.oa = accOwned(h.bag) | OX_ACC_BIT[id];
      h.bag.ow = accWorn(h.bag) | OX_ACC_BIT[id];      // 산 장신구는 바로 단다
      msg = `${jo(a.name, "을", "를")} 샀습니다. 바로 달았습니다`;
    } else if (kind === "title") {
      const t = TITLE_BY_ID[id];
      h.titles.push(id);
      h.title = id;                                  // 산 칭호는 바로 단다
      refreshHp(h);
      const up = titleUpText(titleUp(t));
      msg = `칭호 「${t.name}」을 얻었습니다${up ? ` (${up})` : ""}`;
    } else {
      h.bag.p[id] = (h.bag.p[id] || 0) + 1;
      msg = `${jo(POTION_BY_ID[id].name, "을", "를")} 샀습니다. 가방에서 마십니다`;
    }
    bump(h);
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: kind === "title" ? `칭호 「${TITLE_BY_ID[id].name}」` : msg.split(".")[0], color: "#e9d39a", t: 1.2, life: 1.2, snd: "clear", who: pi });
    return note(g, pi, { ok: true, msg: `${msg} (${won(price)} ${ONYX.name})` });
  }
  if (op === "skwear") {                           // 옷장 — 입기 · 벗기(id 가 비면 벗기)
    const id = String(req.id || "");
    if ((why = whySkinWear(h, id)).length) return no(g, pi, why);
    if (!id) { delete h.bag.sw; bump(h); return note(g, pi, { ok: true, msg: "스킨을 벗었습니다" }); }
    const k = SKIN_BY_ID[id];
    if (h.admin && !(Math.floor(skinBits(h.bag) / SKIN_BIT[id]) % 2)) h.bag.sk = skinBits(h.bag) + SKIN_BIT[id];   // 관리자는 모두 가진다 — 입을 때 저장 칸에도 적어 둔다(저장 지킴이 장부에 있는 것만 남긴다)
    h.bag.sw = k.i + 1;
    bump(h);
    return note(g, pi, { ok: true, msg: `스킨 「${k.name}」을 입었습니다` });
  }
  if (op === "oxwear") {
    const id = String(req.id || "");
    if ((why = whyOxWear(h, id)).length) return no(g, pi, why);
    const on = !!req.on;
    h.bag.ow = on ? accWorn(h.bag) | OX_ACC_BIT[id] : accWorn(h.bag) & ~OX_ACC_BIT[id];
    if (!h.bag.ow) delete h.bag.ow;
    bump(h);
    const a = OX_ACC.find((q) => q.id === id);
    return note(g, pi, { ok: true, msg: on ? `${jo(a.name, "을", "를")} 달았습니다` : `${jo(a.name, "을", "를")} 뗐습니다` });
  }

  // 도박장
  if (op === "box") {
    if ((why = whyGamble(h, "box", 0, day)).length) return no(g, pi, why);
    const price = boxPrice(h.lv);
    h.coins -= price;
    h.bag.day.box += 1;
    let msg, got;
    const share = boxShares(h.lv);
    const roll = Math.random();
    if (roll < share.special) {
      const own = specialsFor(h.lv);
      const sp = own[Math.floor(Math.random() * own.length)];
      addWeapon(h, sp.t, specialTier(sp), sp.g, specialPrice(sp), sp.id);   // 되팔 때는 특별 무기 값의 40%
      got = { kind: "special", id: sp.id };
      msg = `특별 무기! ${jo(sp.name, "이", "가")} 나왔습니다 (${GRADES[sp.g].name} · Lv ${sp.lv})`;
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: `${sp.name}!`, color: "#ffd873", t: 1.4, life: 1.4, snd: "clear", who: pi });
    } else if (roll < share.special + share.weapon) {
      const gi = pickWeighted(GRADES, (gd) => BOX.grades[gd.id]).id;
      const t = ROLL_TYPES[Math.floor(Math.random() * ROLL_TYPES.length)].id;
      const r = tierOf(h.lv);
      const w = addWeapon(h, t, r, gi, weaponPrice(t, r, gi));     // 되팔 때는 상점가의 40%
      got = { kind: "weapon", g: gi };
      msg = `${jo(weaponName(w), "이", "가")} 나왔습니다 (Lv ${WEAPON_TIERS[r]})`;
    } else if (g.server && roll < share.special + share.weapon + share.onyx) {   // 오닉스 — 전용 서버에서만(화면 판정 방식은 저장하지 못한다)
      const n = Number(pickWeighted(Object.entries(BOX.onyx), ([, pct]) => pct)[0]);
      h.bag.ox = Math.min(ONYX.max, oxOf(h.bag) + n);
      got = { kind: "onyx", n };
      msg = `${ONYX.name} ${n}개가 나왔습니다`;
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: `${ONYX.name} +${n}`, color: "#d9c9f0", t: 1.4, life: 1.4, snd: n >= 75 ? "clear" : "coin", who: pi });
    } else {
      // 가득 찬 물약(99개)은 빼고 남은 물약의 무게로 고른다
      const list = Object.entries(BOX.potions).filter(([id]) => (h.bag.p[id] || 0) < POTION.stackMax);
      const [id] = pickWeighted(list, ([, pct]) => pct);
      h.bag.p[id] = (h.bag.p[id] || 0) + 1;
      got = { kind: "potion", id };
      msg = `${jo(POTION_BY_ID[id].name, "이", "가")} 나왔습니다`;
    }
    bump(h);
    return note(g, pi, { ok: true, game: "box", got, msg: `상자(${won(price)}코인) — ${msg}` });
  }
  if (op === "dice") {
    const bet = Number(req.bet), pick = req.pick === "odd" ? "odd" : "even";
    if ((why = whyGamble(h, "dice", bet, day)).length) return no(g, pi, why);
    h.coins -= bet;
    h.bag.day.dice += 1;
    const edge = Math.random() < DICE.house;
    const roll = 1 + Math.floor(Math.random() * 6);
    const win = !edge && (roll % 2 === 1) === (pick === "odd");
    const pay = win ? bet * DICE.pay : 0;
    h.coins += pay;
    bump(h);
    const msg = edge
      ? `주사위가 모서리에 섰습니다. 집이 가져갑니다 (-${won(bet)})`
      : `${roll} — ${roll % 2 ? "홀" : "짝"}! ${win ? `맞혔습니다 +${won(pay - bet)}` : `틀렸습니다 -${won(bet)}`}`;
    return note(g, pi, { ok: true, game: "dice", roll: edge ? 0 : roll, win, msg });
  }
  if (op === "slot") {
    const bet = Number(req.bet);
    if ((why = whyGamble(h, "slot", bet, day)).length) return no(g, pi, why);
    h.coins -= bet;
    h.bag.day.slot += 1;
    const reels = [0, 1, 2].map(() => pickWeighted(SLOT, (s) => s.w));
    const hit = reels.every((s) => s === reels[0]);
    const pay = hit ? bet * reels[0].mul : 0;
    h.coins += pay;
    bump(h);
    const msg = `${reels.map((s) => s.name).join(" · ")} — ${hit ? `${reels[0].mul}배! +${won(pay - bet)}` : `꽝 -${won(bet)}`}`;
    return note(g, pi, { ok: true, game: "slot", reels: reels.map((s) => s.id), win: hit, msg });
  }
  return note(g, pi, { ok: false, msg: "알 수 없는 요청입니다" });
}

