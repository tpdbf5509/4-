import { kit, specialist } from "./game/specialist.js";
import { drawSpecialistFx, warmSpecialistPx, warmSpecialistBody } from "./game/specialistArt.js";
import { SpecialistBar } from "./SpecialistBar.jsx";
/* ── 격자 연습장(?sandbox) — 만든 캐릭터를 게임에 넣기 전에 격자 바닥에서 미리 써 본다 ─────────────
   직업 체험(JobTrial.jsx)처럼 이 기기에서만 도는 작은 세계를 만든다. 규칙은 게임과 같은 rpg.js, 그림은 drawRpg.
   서버 · 장부 · 이 기기의 캐릭터 기록과 이어지지 않는다(아무것도 저장하지 않는다). 수치는 sandboxData.js.
   훈련장 기능(무적 · 쿨타임 끄기 · 스택 가득 · 초당 피해)은 g.test 로 이 맵에서도 듣는다(rpg.js trainTick · rpgTrain). */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { W, H } from "./game/world.js";
import {
  sandboxCombat, RPG, RPG_CREW_MAX, JOBS, ELEMS, JOB_BY_ID, ELEM_BY_ID, LV_TOP, STAT_IDS, makeWorld, rpgSyncSeats, rpgJoin, rpgStep, rpgTrain, trainView,
  hasElem, elemFor, statEarned, maxStats, statCap, refreshHp, heldSpecial, dist, sandboxDummies, sandboxMobs, mobName, MOB,
} from "./game/rpg.js";
import { rpgInput } from "./game/rpgInput.js";
import { HIDDEN_FAMILY, hiddenRange } from "./game/hiddenFamilyData.js";   // 히든 계열 · 전용 사거리(11월 20일)
import { drawRpg } from "./game/rpgArt.js";
import { GIFT, RESET } from "./game/itemData.js";
import { SPECIALS, SKILLS, JOB_FAMILY, WEAPON_FAMILY } from "./game/shopData.js";
import { isXmasWeapon } from "./game/xmasGearData.js";   // 크리스마스 무기 — 히든 직업도 든다
import { ADV_CLASSES, ADV_MASTERY } from "./game/advData.js";
import { BLOOD, BLOOD_NAME } from "./game/bloodJobData.js";
import { unlockBlood, bloodView, stableCap } from "./game/bloodJob.js";
import { bloodHud, BloodSkillBar } from "./BloodHud.jsx";
import { GAMBLER, GAMBLER_NAME, GAMBLER_TITLE, GM_SLOTS, GM_SKILLS, GM_CHIP, GM_TRAIN_NAMES } from "./game/gamblerData.js";
import { unlockGambler, gamblerView, gmLock } from "./game/gamblerJob.js";
import { gamblerIconStyle, setGamblerShow } from "./game/gamblerArt.js";
import { drawGamblerShow, gamblerShowOn } from "./game/gamblerShowArt.js";   // 도박꾼 새 연출(12월 23일)
import { GAMBLER_ICON, GAMBLER_PX_SRC } from "./game/gamblerPxData.js";
import { ENGINEER, ENGINEER_NAME, ENGINEER_TITLE, EN_SLOTS, EN_SKILLS, EN_KEY_SLOTS, EN_KEY_SKILLS, EN_FORM_ACT, EN_PULSE, EN_TRAIN_NAMES } from "./game/engineerData.js";   // 히든 직업 Engineer 003(11월 17일 — 연습장에만)
import { unlockEngineer, engineerView, enLock } from "./game/engineerJob.js";
import { engineerSkillIcon } from "./game/engineerArt.js";
import { EngineerBar } from "./EngineerHud.jsx";   // 실제 게임과 같은 칸(11월 19일)
import { rpgSandboxHit } from "./game/rpg.js";
import { NECRO, NECRO_NAME, NC_SLOTS, NC_SKILLS, NC_SCYTHE, NC_TRAIN_NAMES, NC_KINDS, NC_ROSTER, NC_WEAPON_ITEM } from "./game/necroData.js";
import { unlockNecro, necroView, necroFillRoster, necroPutRoster, necroSandboxRefine, kindOf } from "./game/necroJob.js";
import { necroIconStyle } from "./game/necroArt.js";
import { NECRO_ICON } from "./game/necroPxData.js";
import NecroRosterPanel, { NecroNamer } from "./NecroRosterPanel.jsx";
import { NecroBar } from "./NecroHud.jsx";   // Necromancer 004 칸 — 실제 게임(RpgView)과 같이 쓴다
import { WYVERN, WYVERN_NAME, WY_SLOTS, WY_KEYS, WY_CLAW, WY_TRAIN_NAMES, WY_WEAPON_ITEM } from "./game/wyvernData.js";   // 히든 직업 Wyvern Knight 006(11월 17일 — 연습장에만)
import { unlockWyvern, wyvernView } from "./game/wyvernJob.js";
import { slashInfo } from "./game/hiddenSkillInfo.js";
import { SLASH, slashInput, stepSlash } from "./game/sandboxSlash.js";
import { drawSlash } from "./game/sandboxSlashArt.js";
import { WyvernBar, SlashButton, wySkillIcon } from "./WyvernHud.jsx";   // 11월 24일 실제 게임과 같이 쓰려고 옮겼다
import { ILLUSION, ILLUSION_NAME, ILLUSION_TITLE, IL_SLOTS, IL_SKILLS, IL_CARD, IL_TRAIN_NAMES, IL_TRICKED } from "./game/illusionData.js";   // 히든 직업 Illusionist 005(11월 17일 — 연습장에만)
import { unlockIllusion, illusionView, ilLock, rainKeys } from "./game/illusionJob.js";
import { illusionIconStyle } from "./game/illusionArt.js";
import { illusionShowOn } from "./game/illusionShowArt.js";
import { IllusionBar } from "./IllusionHud.jsx";
import { ILLUSION_ICON } from "./game/illusionPxData.js";
import { LEVIATHAN_NAME, LV_SLOTS, LV_SKILLS, LV_SLASH, LV_JOB, LV_TRAIN_NAMES, lvPressureMax } from "./game/leviathanData.js";   // 히든 직업 Leviathan 007(11월 30일 — 연습장에만)
import { unlockLeviathan, leviathanView } from "./game/leviathanJob.js";
import { leviathanIconStyle } from "./game/leviathanArt.js";
import { LeviathanBar } from "./LeviathanHud.jsx";
import { CHECKMATER_NAME, CHECKMATER_ID, CK_SLOTS, CK_SKILLS, CK_TAP, CK_BLIND, CK_JOB, CK_TRAIN_NAMES } from "./game/checkmaterData.js";   // 히든 직업 CHECKMATER 012(12월 28일 — 연습장에만)
import { unlockCheckmater, checkmaterView } from "./game/checkmaterJob.js";
import { checkmaterIconStyle } from "./game/checkmaterArt.js";
import { CheckmaterBar } from "./CheckmaterHud.jsx";
import { BLACKDRAGON_NAME, BLACKDRAGON_ID, BD_SLOTS, BD_SKILLS, BD_BASIC, BD_AWAKE, BD_JOB, BD_TRAIN_NAMES } from "./game/blackdragonData.js";   // 히든 직업 BLACK DRAGON 014 흑룡
import { unlockBlackdragon, blackdragonView, blackdragonTest } from "./game/blackdragonJob.js";
import { blackdragonIconStyle } from "./game/blackdragonArt.js";
import { BlackdragonBar } from "./BlackdragonHud.jsx";
import { WUKONG_NAME, WUKONG_ID, WK_SLOTS, WK_SKILLS, WK_BASIC, WK_FORMS, WK_JOB, WK_TRAIN_NAMES } from "./game/wukongData.js";   // 히든 직업 WUKONG 013 제천대성(12월 30일)
import { unlockWukong, wukongView, wukongRage } from "./game/wukongJob.js";
import { wukongIconStyle } from "./game/wukongArt.js";
import { WukongBar } from "./WukongHud.jsx";
import { KITSUNE_NAME, KS_SLOTS, KS_SKILLS, KS_CLAW, KS_JOB, KS_TRAIN_NAMES } from "./game/kitsuneData.js";   // 히든 직업 Kitsune 009(12월 7일 — 연습장에만)
import { unlockKitsune, kitsuneView } from "./game/kitsuneJob.js";
import { kitsuneIconStyle } from "./game/kitsuneArt.js";
import { dancerIconStyle } from "./game/dancerArt.js";   // 무희 스킬 설명 창 아이콘(12월 19일)
import { KitsuneBar } from "./KitsuneHud.jsx";
import { FLAME_ID, FROST_ID, FLAME_NAME, FROST_NAME, FLAME_TITLE, FROST_TITLE, FL_SLOTS, FR_SLOTS, FR_TEMP_ACTS, DC_WEAPON_ACT2, dcKeys } from "./game/dancerData.js";   // 히든 직업 010 · 011(12월 18일 연습장, 12월 19일 실제 게임)
import { unlockDancer, dancerView } from "./game/dancerJob.js";
import { DancerBar } from "./DancerHud.jsx";
import { WEAPONMASTER_NAME, WM_KEYS, WM_MENU_ACT, WM_BASIC, WM_KEY_HIDDEN } from "./game/weaponmasterData.js";   // 히든 직업 Weapon Master 008(12월 6일 — 연습장에만)
import { unlockWeaponmaster, weaponmasterView, WM_ALL } from "./game/weaponmasterJob.js";
import { WeaponmasterBar, WeaponmasterMenu } from "./WeaponmasterHud.jsx";
import SkillInfoPanel from "./SkillInfoPanel.jsx";
import { hiddenSkillInfo, withLvLocks } from "./game/hiddenSkillInfo.js";
import sfx from "./game/sfx.js";
import { pointerSkillAim, pointerSkillPt, aimedSkillInput, engineerAimPt } from "./game/skillAim.js";
import { keyOrder } from "./game/keyScope.js";
import { KEY_ACTIONS, BLOOD_ACTS, TEMP_ACTS, SANDBOX_KEYS, loadKeys, saveKeys, keyMap, keyOf, mouseCode, frostKeys } from "./game/keys.js";
import SandboxKeys from "./SandboxKeys.jsx";
import { SANDBOX, SANDBOX_LAYOUTS } from "./game/sandboxData.js";
import { useTouch } from "./ui/touch.js";
import "./ui/style.css";

setGamblerShow(drawGamblerShow);
const STEP_MAX = 0.05;   // 한 번에 돌리는 판정 시간(초) — RpgView 와 같다
const HUD_MS = 160;      // 숫자 칸을 다시 그리는 간격(ms)
const MOVE = { up: "up", down: "down", left: "left", right: "right" };
const HOLD_WSK = new Set(["azure_dual", "blood_gun"]);   // 누르고 있는 동안 차징하는 무기 스킬(RpgView 와 같다)
const BLOOD_OFF = /^(use\d|adv|advUlt|healMode)$/;      // BLOOD-001 은 일반 스킬 칸 · 전직 스킬을 쓰지 않는다
// Gambler 002 — 새 키 칸을 만들지 않고 기존 행동 키를 빌려 쓴다(gamblerData.js GM_SLOTS). 3 · 4 는 BLOOD-001 칸과 같은 키라 먼저 잡는다
const GM_BY_ACT = Object.fromEntries(GM_SLOTS.map((q) => [q.act, q.s]));
const GM_LAST = { dice: "운명의 눈", rain: "코인 폭우" };
// Engineer 003 — 같은 행동 키 칸을 빌린다(engineerData.js EN_SLOTS, 기획안 "002~006 은 공통 슬롯")
const EN_BY_ACT = Object.fromEntries(EN_KEY_SLOTS.map((q) => [q.act, q.s]));
// Necromancer 004 — Gambler 002 와 같은 키 자리를 빌린다(necroData.js NC_SLOTS)
const NC_BY_ACT = Object.fromEntries(NC_SLOTS.map((q) => [q.act, q.s]));
// Wyvern Knight 006 — 같은 공통 칸 일곱 + F(천공강습) · X(아르카디온, wyvernData.js WY_SLOTS)
const WY_BY_ACT = Object.fromEntries(WY_SLOTS.map((q) => [q.act, q.s]));
// Illusionist 005 — 같은 행동 키 칸을 빌린다(illusionData.js IL_SLOTS)
const IL_BY_ACT = Object.fromEntries(IL_SLOTS.map((q) => [q.act, q.s]));
// Leviathan 007 — 기존 행동 키를 빌린다(leviathanData.js LV_SLOTS)
const LV_BY_ACT = Object.fromEntries(LV_SLOTS.map((q) => [q.act, q.s]));
// Kitsune 009 — 기존 행동 키를 빌린다(kitsuneData.js KS_SLOTS, SHIFT 는 큰 기술 칸)
const KS_BY_ACT = Object.fromEntries(KS_SLOTS.map((q) => [q.act, q.s]));
// CHECKMATER 012 — 기존 행동 키를 빌린다(checkmaterData.js CK_SLOTS)
const CK_BY_ACT = Object.fromEntries(CK_SLOTS.map((q) => [q.act, q.s]));
const WK_BY_ACT = Object.fromEntries(WK_SLOTS.map((q) => [q.act, q.s]));   // WUKONG 013
const HR_BY_ACT = Object.fromEntries(BD_SLOTS.map((q) => [q.act, q.s])), HR_UP = { bPierce: "heaven" };   // BLACK DRAGON 014 — 떼는 키도 보내는 칸은 참천멸룡
const WK_UP = { bHook: "heavy", wskill: "form" };                              // 떼는 키도 보내는 칸 — 천근추 · 대소여의
// 010 · 011 — 기존 행동 키를 빌린다(dancerData.js). 010 은 X 무기 스킬이 전용 무기 칸(H)과 같고, 011 은 H 가 낙화귀원 · X 가 일섬설야(12월 19일 개편). 011 체온은 전용 칸(keys.js TEMP_ACTS)
const FL_BY_ACT = { ...Object.fromEntries(FL_SLOTS.map((q) => [q.act, q.s])), [DC_WEAPON_ACT2]: "flWeapon" };
const FR_BY_ACT = { ...Object.fromEntries(FR_SLOTS.map((q) => [q.act, q.s])), [DC_WEAPON_ACT2]: "frWeapon" };
// Weapon Master 008 — 슬롯 1~8 은 기존 행동 키(weaponmasterData.js WM_KEYS), 무기 메뉴는 Z
// 흔적 추출 연습 몹 — 그림자 종류 다섯이 하나씩 나오게(캐릭터 앞 [가로 칸, 세로 칸, 몹 종류])
const NC_PREY = [[5, -1.5, "goblin"], [6, 1.5, "wolf"], [7.5, 0, "skeletal"], [9, -1.5, "necro"], [9, 1.5, "ogre"]];
// 명부에 바로 넣을 수 있는 몹 — 게임의 모든 몹 종류(허수아비만 뺀다, 11월 17일 사용자 "현재 존재하는 모든 몹 전부")
const NC_ALL = Object.keys(MOB).filter((t) => t !== "dummy");
const TOOLS = [
  { id: "god", name: "무적" },
  { id: "nocd", name: "쿨타임 끄기" },
  { id: "stack", name: "스택 가득" },
];
// 자동 평타 켜고 끄기 — 이 기기에만 기억한다(연습장 전용, 게임 설정과 따로)
const AUTO_STORE = "flg:sbAuto";
// 스킬이 마우스 방향을 따라가기 — 게임 ☰ 설정과 같은 칸(flg:skillFollow)을 쓴다. 끄면 포인터 자리 · 방향을 보내지 않는다(12월 5일, 심해룡의 강림 시험)
const FOLLOW_STORE = "flg:skillFollow";
const loadFollow = () => { try { return localStorage.getItem(FOLLOW_STORE) !== "0"; } catch { return true; } };
/* Necromancer 004 그림자 이름(11월 20일 사용자 "저장한 이름은 어딜가도 유지") — 연습장은 아무것도 저장하지 않으므로 이 기기에 { 몹 종류: 이름 } 으로 둔다.
   캐릭터를 다시 만들거나 새로 고쳐도 같은 종류를 명부에 넣으면 그 이름이 붙는다(판정 h.ncNames). 실제 게임에 열면 명부 칸 nm 이 캐릭터 저장에 실린다 */
const NC_NAME_STORE = "flg:ncNames";
const loadNcNames = () => { try { const v = JSON.parse(localStorage.getItem(NC_NAME_STORE) || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
const saveNcName = (t, n) => {
  const v = loadNcNames();
  if (n) v[t] = n; else delete v[t];
  try { localStorage.setItem(NC_NAME_STORE, JSON.stringify(v)); } catch { /* 저장이 막혀 있으면 이번만 */ }
  return v;
};
const loadAuto = () => { try { return localStorage.getItem(AUTO_STORE) !== "0"; } catch { return true; } };
const fmt = (n) => Math.round(n).toLocaleString("ko-KR");
const cellOf = (h) => [(h.x - SANDBOX.spawn[0]) / SANDBOX.cell, (h.y - SANDBOX.spawn[1]) / (SANDBOX.cell * RPG.squash)];

// 레벨만큼 받은 스탯 포인트를 나눈다 — 공격 45% · 체력 25% · 치명타 확률 15%(상한 150) · 나머지 치명타 피해
function spreadStats(job, lv, cap) {
  let left = statEarned(lv);
  const st = Object.fromEntries(STAT_IDS.map((k) => [k, 0]));
  const put = (k, n) => { const v = Math.max(0, Math.min(cap - st[k], Math.floor(n), left)); st[k] += v; left -= v; };
  const total = left;
  put(job === "mage" ? "int" : "str", total * 0.45);
  put("hp", total * 0.25);
  put("crit", Math.min(150, total * 0.15));
  put("cdmg", left);
  [job === "mage" ? "int" : "str", "hp", "crit"].forEach((k) => put(k, left));   // 상한에 걸려 남은 몫
  return st;
}

// 직업에 맞는 무기 — 같은 묶음(검 · 활 · 지팡이)만. BLOOD-001 은 크림슨 레퀴엠만 · Wyvern Knight 006 은 아르카디온만(11월 18일). 히든 직업 전용 무기(hj)는 그 직업에만
const weaponsFor = (job, blood, wy, nc, bare) => SPECIALS.filter((w) => w.xmas || (!bare && (nc ? w.id === NC_WEAPON_ITEM.id : wy ? w.id === WY_WEAPON_ITEM.id : blood ? w.id === "blood_gun" : !w.hj && WEAPON_FAMILY[w.t] === JOB_FAMILY[job])));   // 크리스마스 무기는 모든 직업 · 히든 직업이 든다(12월 13일). bare — 무기를 들지 않는 히든 직업
const jobSkills = (job) => SKILLS.filter((s) => s.use && s.job === job);
const genSkills = () => SKILLS.filter((s) => s.use && !s.job);

const DEFAULT = {
  job: "warrior", gender: "m", elem: ELEMS[0].id, lv: SANDBOX.lv, stats: "spread", adv: "", mastery: 1,
  bloodLv: SANDBOX.bloodLv, train: BLOOD.train.max, weapon: "", ks: { job: "", g: ["", ""] }, layout: "line",
  gmLv: GAMBLER.maxLv, gmTr: [GAMBLER.train.max, GAMBLER.train.max, GAMBLER.train.max],   // Gambler 002 — 직업 레벨 · 연마 셋(금화 · 방어 · 행운)
  enLv: ENGINEER.maxLv, enTr: [ENGINEER.train.max, ENGINEER.train.max, ENGINEER.train.max],   // Engineer 003 — 직업 레벨 · 연마 셋(포탑 · 드론 · 동기화)
  ilLv: ILLUSION.maxLv, ilTr: [ILLUSION.train.max, ILLUSION.train.max, ILLUSION.train.max],   // Illusionist 005 — 직업 레벨 · 연마 셋(카드 · 공간 · 트릭)
  ncLv: NECRO.maxLv, ncTr: [NECRO.train.max, NECRO.train.max, NECRO.train.max], ncGrade: 3,   // Necromancer 004 — 직업 레벨 · 연마 셋(추출 · 지휘 · 군주) · 처음 명부 등급(0 이면 빈 명부)
  ksLv: KS_JOB.maxLv, ksTr: [KS_JOB.train.max, KS_JOB.train.max, KS_JOB.train.max],   // Kitsune 009 — 직업 레벨(스킬 해금 · 요력 소모 감소) · 연마 셋(요화 · 살기 · 천호)
  hrLv: BD_JOB.maxLv, hrTr: [BD_JOB.train.max, BD_JOB.train.max, BD_JOB.train.max],   // BLACK DRAGON 014 — 직업 레벨 · 연마 셋(발도 · 흑룡 · 오의)
  wkLv: WK_JOB.maxLv, wkTr: [WK_JOB.train.max, WK_JOB.train.max, WK_JOB.train.max],   // WUKONG 013 — 직업 레벨 · 연마 셋(여의 · 변화 · 천지)
  ckLv: CK_JOB.maxLv, ckTr: [CK_JOB.train.max, CK_JOB.train.max, CK_JOB.train.max],   // CHECKMATER 012 — 직업 레벨 · 연마 셋(기물 · 특수 · 전략, 12월 29일)
  lvLv: LV_JOB.maxLv, lvTr: [LV_JOB.train.max, LV_JOB.train.max, LV_JOB.train.max],   // Leviathan 007 — 직업 레벨(수압 최대치 · 스킬 해금) · 연마 셋(12월 7일)
  wyLv: WYVERN.maxLv, wyTr: [WYVERN.train.max, WYVERN.train.max, WYVERN.train.max],   // Wyvern Knight 006 — 직업 레벨 · 연마 셋(조련 · 용혈 · 천공)
};

// 연습장 세계 — 자리 0 에 시험 캐릭터 하나만 세우고 격자 맵으로 보낸다
function sandboxWorld(c) {
  const g = makeWorld();
  g.mySeat = 0;
  g.out = null;                                   // 보낼 곳이 없다
  g.test = 1;                                     // 훈련장 기능을 이 맵에서도 · 1200레벨까지
  g.high = true;
  g.wb.lastHour = Infinity;                       // 월드보스가 나오지 않는다(출현 알림도 없다)
  const look = { name: "연습", job: c.job, elem: elemFor(c.job, c.elem), gender: c.gender };
  const seats = Array.from({ length: RPG_CREW_MAX }, (_, i) => (i === 0 ? { id: "sandbox", name: look.name, hero: look } : null));
  rpgSyncSeats(g, seats);
  const blood = c.adv === "blood", gambler = c.adv === "gambler" || c.adv === "engineer", necro = c.adv === "necro" || c.adv === "illusion" || c.adv === "wyvern" || c.adv === "leviathan" || c.adv === "weaponmaster" || c.adv === "kitsune" || c.adv === CHECKMATER_ID || c.adv === WUKONG_ID || c.adv === BLACKDRAGON_ID || c.adv === FLAME_ID || c.adv === FROST_ID;   // 히든 직업 002~ 은 무기를 들지 않는다
  const s = {};
  SKILLS.forEach((k) => { if (!k.job || k.job === c.job) s[k.id] = k.gold.length; });   // 이 직업이 배울 수 있는 스킬은 모두 최고 레벨
  const wy = c.adv === "wyvern";
  const xw = c.weapon && SPECIALS.find((q) => q.id === c.weapon && q.xmas);   // 크리스마스 무기 — 히든 직업도 든다(12월 13일)
  const w = xw || (!gambler && (!necro || wy || c.adv === "necro") && c.weapon && weaponsFor(c.job, blood, wy, c.adv === "necro").find((q) => q.id === c.weapon));   // Necromancer 004 는 그림자 낫만   // Gambler 002 는 무기를 들지 않는다 · Wyvern Knight 006 은 아르카디온만
  const lv = Math.max(1, Math.min(LV_TOP, Math.floor(c.lv) || 1));
  rpgJoin(g, 0, {
    name: look.name, ts: 1, lv, gift: GIFT.id, rs: RESET.id, auto: 1,
    stats: spreadStats(c.job, lv, statCap(g)),
    bag: { oc: 1, n: 2, w: w ? [{ u: 1, sp: w.id, p: 0 }] : [], e: w ? 1 : 0, s, ks: c.ks },
  }, "sandbox");
  const h = g.heroes[0];
  if (c.stats === "max") { h.st = maxStats(statCap(g)); refreshHp(h, true); }
  const adv = ADV_CLASSES.find((q) => q.id === c.adv && q.job === c.job);
  if (adv) {                                      // 1차 전직 — 레벨 조건 없이 바로(숙련도 단계도 고른 대로)
    h.advClass = adv.id; h.advQ = null; h.advM = ADV_MASTERY.pts[Math.max(0, Math.min(ADV_MASTERY.pts.length - 1, c.mastery - 1))] || 0; h.as = null;
    refreshHp(h, true);
  }
  if (blood) {                                    // BLOOD-001 — 직업 레벨 · 연마를 고른 대로, 혈량은 안정 한계까지
    unlockBlood(h);
    if (w) h.bag.e = (h.bag.w.find((q) => q.sp === w.id) || {}).u || 0;   // rpgJoin 이 켜지기 전이라 레퀴엠을 내려놓았다 — 켠 뒤 다시 든다(안 들면 X 무기 스킬이 안 나간다)
    const blv = Math.max(1, Math.min(BLOOD.maxLv, Math.floor(c.bloodLv) || 1)), tr = Math.max(0, Math.min(BLOOD.train.max, Math.floor(c.train) || 0));
    Object.assign(h.bag.bd, { lv: blv, xp: 0, tr: [[tr, 0], [tr, 0], [tr, 0]], b: stableCap(blv) });
    refreshHp(h, true);
  }
  if (gambler) {                                  // Gambler 002 — 직업 레벨 · 연마 셋을 고른 대로(연습장에서만 켠다 — GAMBLER.live)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    if (c.adv === "engineer") unlockEngineer(h, { lv: n(c.enLv, 1, ENGINEER.maxLv), tr: [0, 1, 2].map((i) => [n((c.enTr || [])[i], 0, ENGINEER.train.max), 0]) });   // Engineer 003 — 연습장에서만 켠다(ENGINEER.live)
    else unlockGambler(h, { lv: n(c.gmLv, 1, GAMBLER.maxLv), tr: [0, 1, 2].map((i) => [n((c.gmTr || [])[i], 0, GAMBLER.train.max), 0]) });
    refreshHp(h, true);
  }
  h.map = SANDBOX.id;
  if (c.adv === "specialist") {
    h.spec = specialist(sandboxCombat, g, h, RPG.squash);
    warmSpecialistPx();
    warmSpecialistBody();
  }
  if (c.adv === "wyvern") {                       // Wyvern Knight 006 — 직업 레벨 · 연마 셋(연습장에서만 켠다 — WYVERN.live). 용혈은 0 에서 시작(기획안)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockWyvern(h, { lv: n(c.wyLv, 1, WYVERN.maxLv), tr: [0, 1, 2].map((i) => [n((c.wyTr || [])[i], 0, WYVERN.train.max), 0]) });
    refreshHp(h, true);
  }
  if (c.adv === "weaponmaster") {                 // Weapon Master 008 — 획득 퀘스트 없이 계승 셋 · 각성 13종을 모두 가진다(연습장에서만 켠다 — WEAPONMASTER.live)
    unlockWeaponmaster(h, { own: WM_ALL, slots: WM_ALL });   // 연습장 — 16종을 모두 슬롯에(12월 7일 사용자)
    refreshHp(h, true);
  }
  if (c.adv === "kitsune") {                      // Kitsune 009 — 직업 레벨 · 연마 셋(연습장에서만 켠다 — KITSUNE.live)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockKitsune(h, { lv: n(c.ksLv, 1, KS_JOB.maxLv), tr: [0, 1, 2].map((i) => [n((c.ksTr || [])[i], 0, KS_JOB.train.max), 0]) });
    refreshHp(h, true);
  }
  if (c.adv === BLACKDRAGON_ID) {                 // BLACK DRAGON 014
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockBlackdragon(h, { lv: n(c.hrLv, 1, BD_JOB.maxLv), tr: [0, 1, 2].map((i) => [n((c.hrTr || [])[i], 0, BD_JOB.train.max), 0]) }); refreshHp(h, true);
  }
  if (c.adv === WUKONG_ID) {                      // WUKONG 013
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockWukong(h, { lv: n(c.wkLv, 1, WK_JOB.maxLv), tr: [0, 1, 2].map((i) => [n((c.wkTr || [])[i], 0, WK_JOB.train.max), 0]) }); refreshHp(h, true);
  }
  if (c.adv === CHECKMATER_ID) {                  // CHECKMATER 012 — 연습장에서만 켠다(CHECKMATER.live)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockCheckmater(h, { lv: n(c.ckLv, 1, CK_JOB.maxLv), tr: [0, 1, 2].map((i) => [n((c.ckTr || [])[i], 0, CK_JOB.train.max), 0]) });
    refreshHp(h, true);
  }
  if (c.adv === FLAME_ID || c.adv === FROST_ID) {   // 010 · 011 — 직업 레벨 칸만(연습장에서만 켠다 — DANCER.live). 011 은 36.5℃ 에서 시작
    unlockDancer(h, c.adv);
    refreshHp(h, true);
  }
  if (c.adv === "leviathan") {                    // Leviathan 007 — 직업 레벨 · 연마 셋(12월 7일 — 스킬 해금)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockLeviathan(h, { lv: n(c.lvLv, 1, LV_JOB.maxLv), tr: [0, 1, 2].map((i) => [n((c.lvTr || [])[i], 0, LV_JOB.train.max), 0]) });
    refreshHp(h, true);
  }
  if (c.adv === "illusion") {                     // Illusionist 005 — 직업 레벨 · 연마 셋(연습장에서만 켠다 — ILLUSION.live)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockIllusion(h, { lv: n(c.ilLv, 1, ILLUSION.maxLv), tr: [0, 1, 2].map((i) => [n((c.ilTr || [])[i], 0, ILLUSION.train.max), 0]) });
    refreshHp(h, true);
  }
  if (c.adv === "necro") {                        // Necromancer 004 — 직업 레벨 · 연마 셋 · 처음 명부(연습장에서만 켠다 — NECRO.live)
    const n = (v, a, b) => Math.max(a, Math.min(b, Math.floor(v) || 0));
    unlockNecro(h, { lv: n(c.ncLv, 1, NECRO.maxLv), tr: [0, 1, 2].map((i) => [n((c.ncTr || [])[i], 0, NECRO.train.max), 0]), roster: [] });
    h.ncNames = loadNcNames();                    // 이 기기에 둔 그림자 이름
    if (c.ncGrade > 0) necroFillRoster(h, c.ncGrade, (t) => mobName({ type: t }));
    refreshHp(h, true);
  }
  if (xw) h.bag.e = 1;                            // 히든 직업을 켜면 무기를 내려놓는다 — 크리스마스 무기는 다시 든다
  [h.x, h.y] = SANDBOX.spawn;
  h.gateCd = 1;
  rpgTrain(g, 0, { op: "god" });                  // 처음엔 무적만 켠다
  placeDummies(g, c.layout);
  return g;
}

// 허수아비 — 캐릭터 지금 자리에서 고른 배치대로(가로 칸 · 세로 칸, 세로는 화면에서 눌려 보인다)
function placeDummies(g, layout) {
  const h = g.heroes[0], L = SANDBOX_LAYOUTS.find((q) => q.id === layout) || SANDBOX_LAYOUTS[0];
  const dir = h.dir < 0 ? -1 : 1;
  sandboxDummies(g, SANDBOX.id, L.spots.map(([cx, cy]) => [h.x + dir * cx * SANDBOX.cell, h.y + cy * SANDBOX.cell * RPG.squash]));
}

/* Gambler 002 칸 — 베팅 칩 일곱 · 상태 · 스킬 일곱(누르면 쓴다). 그림은 직접 그린 도트 시트(gm_chip · gm_icons) */
function GamblerBar({ v, keyOf: key, onUse, onFire }) {
  const full = v.chips >= v.max, row = { gold: 0, frost: 1, plum: 2 }[v.tint] || 0;
  const chipStyle = { backgroundImage: `url(${GAMBLER_PX_SRC}gm_chip.webp)`, backgroundSize: "256px 96px", backgroundPosition: `0 ${-row * 32}px` };
  const notes = [
    v.sh && `장막 ${fmt(v.sh.v)} · ${v.sh.left.toFixed(1)}초`,
    v.edge > 0 && `하우스 엣지 ${v.edge.toFixed(1)}초`,
    v.tbl > 0 && `테이블 ${v.tbl.toFixed(1)}초`,
    v.last && `직전 ${GM_LAST[v.last] || v.last}`,
    `불운 ${v.luck}/${v.need}`,
    v.contract && "황금 계약",
  ].filter(Boolean);
  return (
    <div className="gm-bar">
      <div className="gm-top">
        <span className="gm-name">{GAMBLER_NAME} <em>{GAMBLER_TITLE} · 직업 레벨 {v.lv}</em></span>
        <span className="gm-chips" aria-label={`베팅 칩 ${v.chips}/${v.max}`}>
          {Array.from({ length: v.max }, (_, i) => <i key={i} className={i < v.chips ? "on" : ""} style={chipStyle} />)}
          <b className={full ? "full" : ""}>{full ? "풀 베팅" : `${v.chips}/${v.max}`}</b>
        </span>
      </div>
      <div className="gm-skills">
        <button type="button" className="gm-skill" onClick={onFire} title={`${GM_CHIP.name} — 기본 공격`}>
          <span className="gm-ico" style={gamblerIconStyle(GAMBLER_ICON.chip, 48)} />
          <span className="gm-label">{GM_CHIP.name}</span>
          {key("fire") && <kbd>{key("fire")}</kbd>}
        </button>
        {GM_SLOTS.map((q) => {
          const lock = gmLock({ lv: v.lv }, q.s), cd = v.cd[q.s] || 0, need = q.s === "dd" && (v.chips < GM_SKILLS.dd.cost || !v.last);
          return (
            <button key={q.s} type="button" className={`gm-skill ${lock ? "lock" : ""} ${!lock && (cd > 0 || need) ? "wait" : ""}`} disabled={!!lock} onClick={() => onUse(q.s)}
              title={lock || (q.s === "dd" ? `칩 ${GM_SKILLS.dd.cost}개 · 직전 운명의 눈이나 코인 폭우를 다시 냅니다` : GM_SKILLS[q.s].name)}>
              <span className="gm-ico" style={gamblerIconStyle(GAMBLER_ICON[q.s], 48)}>{!lock && cd > 0 && <b>{cd >= 10 ? Math.ceil(cd) : cd.toFixed(1)}</b>}</span>
              <span className="gm-label">{lock ? `레벨 ${GAMBLER.unlock[q.s]}` : GM_SKILLS[q.s].name}</span>
              {key(q.act) && <kbd>{key(q.act)}</kbd>}
            </button>
          );
        })}
      </div>
      <p className="gm-notes">{notes.join(" · ")}</p>
    </div>
  );
}



export default function Sandbox() {
  const touch = useTouch();
  const [cfg, setCfg] = useState(DEFAULT);
  const [lvText, setLvText] = useState(String(DEFAULT.lv));
  const [round, setRound] = useState(0);
  const [hud, setHud] = useState(null);
  const [ncPick, setNcPick] = useState(NC_ALL[0]);
  const [ncOpen, setNcOpen] = useState(false);              // Necromancer 004 그림자 명부 창
  const [wmOpen, setWmOpen] = useState(false);              // Weapon Master 008 무기 메뉴(Z)
  const wmMenuRef = useRef(() => {});
  wmMenuRef.current = () => setWmOpen((o) => !o);
  const [ncRename, setNcRename] = useState(null);           // 명부 창 「이름」 단추로 연 이름 짓기(처음 등록 때 묻는 것은 판정의 ask)
  const [skOpen, setSkOpen] = useState(false);              // 히든 직업 스킬 설명 창(M)
  const skToggle = useRef(null);
  const cvsRef = useRef(null);
  const G = useRef(null);
  const pointer = useRef(null);                   // 판 위 포인터(판 좌표) — 스킬이 이쪽으로 나간다
  const chargeRef = useRef(false);
  const lastWaim = useRef(null);
  const [savedBinds, setBinds] = useState(() => loadKeys(SANDBOX_KEYS));   // 연습장 키 — 게임 키와 따로(처음엔 게임 키에서 시작)
  const [keysOpen, setKeysOpen] = useState(false);          // 키 설정 창
  const keysOpenRef = useRef(false);
  const keyWhoRef = useRef(null);                           // 지금 직업이 쓰는 키 — 키 설정 창과 키 판정이 같은 것을 본다
  keysOpenRef.current = keysOpen;
  useEffect(() => { saveKeys(savedBinds, SANDBOX_KEYS); }, [savedBinds]);
  const [autoOn, setAutoOn] = useState(loadAuto);           // 자동 평타
  const autoRef = useRef(autoOn);
  autoRef.current = autoOn;
  const [followOn, setFollowOn] = useState(loadFollow);     // 스킬이 마우스를 따라가기
  const followRef = useRef(followOn);
  followRef.current = followOn;
  const toggleFollow = () => setFollowOn((v) => { try { localStorage.setItem(FOLLOW_STORE, v ? "0" : "1"); } catch { /* 저장이 막힌 브라우저 */ } return !v; });
  const set = (patch) => setCfg((c) => ({ ...c, ...patch }));

  const blood = cfg.adv === "blood", engineer = cfg.adv === "engineer", gambler = cfg.adv === "gambler" || engineer, necro = cfg.adv === "necro", illusion = cfg.adv === "illusion", wyvern = cfg.adv === "wyvern", leviathan = cfg.adv === "leviathan", wmaster = cfg.adv === "weaponmaster", kitsune = cfg.adv === "kitsune", checkm = cfg.adv === CHECKMATER_ID, wukong = cfg.adv === WUKONG_ID, bdragon = cfg.adv === BLACKDRAGON_ID, flame = cfg.adv === FLAME_ID, frost = cfg.adv === FROST_ID, dancer = flame || frost;   // gambler — 무기 없는 히든 직업(002~) 공통 칸
  const binds = useMemo(() => (illusion ? rainKeys(savedBinds) : frost ? frostKeys(savedBinds) : savedBinds), [illusion, frost, savedBinds]);   // 트릭 레인 키 — WASD 로 걷지 않으면 A
  const spec = cfg.adv === "specialist";
  const hidden = spec || gambler || necro || illusion || wyvern || leviathan || wmaster || kitsune || checkm || wukong || bdragon || dancer;    // 무기 · 일반 스킬 칸이 없는 히든 직업
  const skJob = dancer || checkm || wukong || bdragon ? cfg.adv : kitsune ? "kitsune" : leviathan ? "leviathan" : wyvern ? "wyvern" : engineer ? "engineer" : necro ? "necromancer" : illusion ? "illusionist" : gambler ? "gambler" : "";   // 스킬 설명 창을 쓰는 히든 직업
  const skInfo = useMemo(() => {
    const info = hiddenSkillInfo(skJob);
    if (skJob === "wyvern") info.skills.push(slashInfo(hud?.wy?.sync));
    return info;
  }, [skJob, hud?.wy?.sync]);
  skToggle.current = () => { if (!skJob) return; setNcOpen(false); setKeysOpen(false); setSkOpen((o) => !o); };
  const magic = hasElem(cfg.job);
  const advs = ADV_CLASSES.filter((q) => q.job === cfg.job);
  const weapons = useMemo(() => weaponsFor(cfg.job, blood, wyvern, necro, hidden && !wyvern && !necro), [cfg.job, blood, wyvern, necro, hidden]);

  // 직업이 바뀌면 그 직업에 없는 전직 · 무기 · 직업 스킬을 비운다
  const pickJob = (job) => setCfg((c) => ({
    ...c, job,
    adv: c.adv === "blood" || c.adv === "gambler" || c.adv === "engineer" || c.adv === "necro" || c.adv === "illusion" || c.adv === "wyvern" || c.adv === "leviathan" || c.adv === "weaponmaster" || c.adv === "kitsune" || c.adv === CHECKMATER_ID || c.adv === WUKONG_ID || c.adv === BLACKDRAGON_ID || c.adv === FLAME_ID || c.adv === FROST_ID || ADV_CLASSES.some((q) => q.id === c.adv && q.job === job) ? c.adv : "",
    weapon: weaponsFor(job, c.adv === "blood", c.adv === "wyvern", c.adv === "necro").some((w) => w.id === c.weapon) ? c.weapon : "",
    ks: { ...c.ks, job: "" },
  }));
  const pickAdv = (adv) => setCfg((c) => ({ ...c, adv, weapon: adv === "wyvern" ? WY_WEAPON_ITEM.id : adv === "necro" ? NC_WEAPON_ITEM.id : adv === "gambler" || adv === "engineer" || adv === "illusion" || adv === "leviathan" || adv === "weaponmaster" || adv === "kitsune" || adv === CHECKMATER_ID || adv === WUKONG_ID || adv === BLACKDRAGON_ID || adv === FLAME_ID || adv === FROST_ID ? "" : weaponsFor(c.job, adv === "blood").some((w) => w.id === c.weapon) ? c.weapon : adv === "blood" ? "blood_gun" : "" }));
  const commitLv = () => {
    const v = Math.max(1, Math.min(LV_TOP, Math.floor(Number(lvText)) || 1));
    setLvText(String(v));
    if (v !== cfg.lv) set({ lv: v });
  };

  // 설정이 바뀌면 세계를 새로 만든다(레이아웃만 바뀌면 허수아비만 다시 세운다)
  const { layout, ...build } = cfg;
  const buildKey = JSON.stringify(build);
  useEffect(() => {
    G.current = sandboxWorld({ ...JSON.parse(buildKey), layout });
    rpgInput(G.current, { cls: 0, kind: "auto", dir: autoRef.current });   // 새 세계에도 자동 평타 설정을 잇는다
    if (import.meta.env.DEV) window.__SB = G.current;   // 개발 중 상태를 들여다보려고(화면 확인 스크립트)
  }, [buildKey, round]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (G.current) placeDummies(G.current, layout); }, [layout]);

  // 한 번의 조작 — 이 기기의 세계에 바로 넣는다. 스킬은 포인터 쪽으로(RpgView act 와 같은 규칙)
  const act = (kind, dir) => {
    const g = G.current, h = g && g.heroes[0];
    if (!h) return;
    if (kind === "slash") return slashInput(g, dir.op, followRef.current ? pointerSkillPt(h, g.cam, pointer.current) : null, dir.source);
    if (h.wy?.sbSlash && (kind === "hidden" || kind === "dash" || (kind === "fire" && dir))) return;
    const aim = aimedSkillInput(kind, dir) && (followRef.current || kind === "fire") ? pointerSkillAim(h, g.cam, pointer.current, RPG.squash) : null;
    let pt = (kind === "adv" || kind === "hidden" || (kind === "fire" && engineerView(h)) || (kind === "blood" && dir?.s === "wave")) && aim ? pointerSkillPt(h, g.cam, pointer.current) : null;
    if (kind === "fire" && pt) pt = engineerAimPt(g, h, pt, ENGINEER.lift, EN_PULSE.range, RPG.squash);   // 엔지니어 평타 — 화면에 그린 몸으로 짚은 몹을 찾는다(게임과 같게)   // 엔지니어 평타도 포인터 자리로(게임과 같게, 12월 4일)
    if (h.spec && kind === "hidden") return h.spec.cast(dir.s, pt);
    rpgInput(g, { cls: 0, kind, dir, aim, pt });
  };
  const actRef = useRef(act);
  actRef.current = act;
  const tool = (op) => {
    const g = G.current;
    if (g) rpgTrain(g, 0, { op });
    if (op === "heal" && g?.heroes[0]?.wy) g.heroes[0].wy.cd.slash = 0;
  };
  // BLOOD-001 표시줄 단추 → 키와 같은 입력(눌림 · 뗌). 누르고 있는 칸(적혈탄 · 혈수 강타 · 혈역 증폭 · 평타 · 무기 스킬)만 뗌을 보낸다
  const bloodKey = (a, down) => {
    const S = { bVeil: "veil", bWave: "wave", bHook: "hook", bField: "field", bPierce: "pierce", bSea: "sea", bLegion: "legion", bOrigin: "origin", bAwake: "awake" };
    if (a === "fire") act("fire", down);
    else if (a === "dash") { if (down) act("dash"); }
    else if (a === "wskill") { const sp = heldSpecial(G.current?.heroes[0] || {}); chargeRef.current = down && sp === "blood_gun"; if (down) lastWaim.current = null; act(down ? (HOLD_WSK.has(sp) ? "wcharge" : "wskill") : "wcharge", down ? true : false); }
    else if (a === "bShot" || a === "bSmash" || a === "bField") { const s = a === "bShot" ? "shot" : a === "bSmash" ? "smash" : "field"; if (a !== "bField") chargeRef.current = down; act("blood", { op: down ? "press" : "release", s }); }
    else if (!down) return;
    else if (a === "bConv") act("blood", { op: "convert" });
    else if (a === "bSword") act("blood", { op: "sword" });
    else act("blood", { op: "press", s: S[a] });
  };
  const gmUse = (sk) => act("hidden", { op: "use", s: sk });
  const closeNc = useCallback(() => setNcOpen(false), []);
  const closeSk = useCallback(() => setSkOpen(false), []);
  const closeKeys = useCallback(() => setKeysOpen(false), []);
  const toggleAuto = () => {
    const on = !autoRef.current;
    setAutoOn(on);
    act("auto", on);
    try { localStorage.setItem(AUTO_STORE, on ? "1" : "0"); } catch { /* 저장이 막혀 있으면 이번만 */ }
  };
  const prey = () => {                            // Necromancer 004 — 흔적 추출 연습 몹(쓰러뜨릴 수 있다)
    const g = G.current, h = g && g.heroes[0];
    if (!h) return;
    const dir = h.dir < 0 ? -1 : 1;
    sandboxMobs(g, SANDBOX.id, NC_PREY.map(([cx, cy, t]) => [h.x + dir * cx * SANDBOX.cell, h.y + cy * SANDBOX.cell * RPG.squash, t]));
  };

  // 키보드 · 마우스 버튼 — 게임과 같은 키 설정(RpgView pressAct · releaseAct 에서 창 여는 것만 뺐다)
  useEffect(() => {
    const held = [];
    const isBlood = () => !!bloodView(G.current?.heroes[0]);
    const isGm = () => !!gamblerView(G.current?.heroes[0]);
    const isEn = () => !!engineerView(G.current?.heroes[0]);
    const isNc = () => !!necroView(G.current?.heroes[0]);
    const isIl = () => !!illusionView(G.current?.heroes[0]);
    const isSpec = () => !!G.current?.heroes[0]?.spec;
    const isWy = () => !!wyvernView(G.current?.heroes[0]);
    const isLv = () => !!leviathanView(G.current?.heroes[0]);
    const isWm = () => !!weaponmasterView(G.current?.heroes[0]);
    const isKs = () => !!kitsuneView(G.current?.heroes[0]);
    const isCk = () => !!checkmaterView(G.current?.heroes[0]);
    const isWk = () => !!wukongView(G.current?.heroes[0]);
    const isHr = () => !!blackdragonView(G.current?.heroes[0]);
    const dcJob = () => dancerView(G.current?.heroes[0])?.job || "";
    const kmap = () => keyMap(binds, keyOrder(keyWhoRef.current));
    const A = (k, d) => actRef.current(k, d);
    const press = (a) => {
      if (isSpec()) {
        if (a === "fire") A("fire", true);
        else if (a === "dash") A("dash");
        else {
          const slot = kit.find(q => q.act === a);
          if (slot) A("hidden", { op: "use", s: slot.s });
        }
        return;
      }
      if (a === "wskill" && !isGm() && isXmasWeapon(heldSpecial(G.current?.heroes[0] || {}))) return void A("wskill", true);   // 크리스마스 무기 — 히든 직업도 무기 스킬 키(도박꾼은 도파민 키라 뺀다)
      if (isGm() || isEn()) {                      // Gambler 002 · Engineer 003 — 평타 · 대쉬와 전용 스킬 일곱만
        const by = isEn() ? EN_BY_ACT : GM_BY_ACT;
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (by[a]) A("hidden", { op: "use", s: by[a] });
        return;
      }
      if (isWm()) {                                // Weapon Master 008 — 평타 · 대쉬 · 슬롯 명령 1~8 · 무기 메뉴
        const i = WM_KEYS.indexOf(a);
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (i >= 0) A("hidden", { op: "use", s: i }); else if (a === WM_MENU_ACT) wmMenuRef.current();
        return;
      }
      if (dcJob()) {                               // 010 · 011 — 평타 · 대쉬 · 전용 기술(X 는 무기 칸) · 011 체온 키
        const by = dcJob() === FLAME_ID ? FL_BY_ACT : FR_BY_ACT, ti = dcJob() === FROST_ID ? FR_TEMP_ACTS.indexOf(a) : -1;
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (ti >= 0) A("hidden", { op: "temp", tier: ti }); else if (by[a]) A("hidden", { op: "use", s: by[a] });
        return;
      }
      if (isHr()) {                                // BLACK DRAGON 014 — 평타 · 대쉬와 전용 스킬만
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (HR_BY_ACT[a]) A("hidden", { op: "use", s: HR_BY_ACT[a] });
        return;
      }
      if (isWk()) {                                // WUKONG 013 — 평타 · 대쉬와 전용 스킬만
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (WK_BY_ACT[a]) A("hidden", { op: "use", s: WK_BY_ACT[a] });
        return;
      }
      if (isCk()) {                                // CHECKMATER 012 — 평타 · 대쉬와 전용 스킬만
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (CK_BY_ACT[a]) A("hidden", { op: "use", s: CK_BY_ACT[a] });
        return;
      }
      if (isKs()) {                                // Kitsune 009 — 평타 · 대쉬와 전용 스킬만(SHIFT 쌍월귀환)
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (KS_BY_ACT[a]) A("hidden", { op: "use", s: KS_BY_ACT[a] });
        return;
      }
      if (isLv()) {                                // Leviathan 007 — 평타 · 대쉬와 전용 스킬만
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (LV_BY_ACT[a]) A("hidden", { op: "use", s: LV_BY_ACT[a] });
        return;
      }
      if (isWy()) {
        if (a === SLASH.act) return A("slash", { op: "start" });
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (WY_BY_ACT[a]) A("hidden", { op: "use", s: WY_BY_ACT[a] });
        return;
      }
      if (isIl()) {                                // Illusionist 005 — 평타 · 대쉬와 전용 스킬만
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (IL_BY_ACT[a]) A("hidden", { op: "use", s: IL_BY_ACT[a] });
        return;
      }
      if (isNc()) {                                // Necromancer 004 — 평타 · 대쉬와 전용 스킬 일곱만
        if (a === "fire") A("fire", true); else if (a === "dash") A("dash"); else if (NC_BY_ACT[a]) A("hidden", { op: "use", s: NC_BY_ACT[a] });
        return;
      }
      if (isBlood() && a === "skill") a = "bField";
      if (isBlood() && BLOOD_OFF.test(a)) return;
      const h = G.current?.heroes[0];
      if (a === "fire") A("fire", true);
      else if (a === "skill") A("skill");
      else if (a === "dash") A("dash");
      else if (a === "wskill") { const sp = heldSpecial(h || {}); chargeRef.current = sp === "blood_gun"; lastWaim.current = null; A(HOLD_WSK.has(sp) ? "wcharge" : "wskill", true); }
      else if (a === "bShot") { chargeRef.current = true; A("blood", { op: "press", s: "shot" }); }
      else if (a === "bConv") A("blood", { op: "convert" });
      else if (a === "bSmash") { chargeRef.current = true; A("blood", { op: "press", s: "smash" }); }
      else if (a === "bSword") A("blood", { op: "sword" });
      else if (a.startsWith("b") && BLOOD_ACTS.includes(a)) A("blood", { op: "press", s: { bVeil: "veil", bWave: "wave", bHook: "hook", bField: "field", bPierce: "pierce", bSea: "sea", bLegion: "legion", bOrigin: "origin", bAwake: "awake" }[a] });
      else if (a === "adv") A("adv", { op: "use" });
      else if (a === "advUlt") A("adv", { op: "ult" });
      else if (a === "healMode") A("adv", { op: "mode" });
      else if (a.startsWith("use")) {
        const ks = h?.bag?.ks;
        const id = ks && (a === "use5" ? ks.job : ks.g[Number(a.slice(3)) - 1]);
        if (id) A("use", id);
      }
    };
    const release = (a) => {
      if (!a) return;
      if (isWy() && a === SLASH.act) return A("slash", { op: "release" });
      if (isHr()) { if (a === "fire") A("fire", false); else if (HR_UP[a]) A("hidden", { op: "up", s: HR_UP[a] }); return; }
      if (isWk()) { if (a === "fire") A("fire", false); else if (WK_UP[a]) A("hidden", { op: "up", s: WK_UP[a] }); return; }
      if (isSpec() || isWy() || isLv() || isWm() || isCk() || dcJob()) { if (a === "fire") A("fire", false); return; }   // Wyvern Knight 006 — 떼는 키는 평타만
      if (a === "skill" && isBlood()) a = "bField";
      if (a === "fire") A("fire", false);
      if (a === "wskill") { chargeRef.current = false; A("wcharge", false); }
      if (a === "bShot") { chargeRef.current = false; A("blood", { op: "release", s: "shot" }); }
      if (a === "bSmash") { chargeRef.current = false; A("blood", { op: "release", s: "smash" }); }
      if (a === "bField") A("blood", { op: "release", s: "field" });
    };
    const typing = (t) => t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
    const onKey = (e) => {
      if (typing(e.target) || keysOpenRef.current) return;   // 키 설정 창이 열려 있으면 조작하지 않는다
      // M — 히든 직업 스킬 설명 창. 키 행동 「스킬 설명」(기본 M)이 생긴 뒤로는 그 키를 따른다(그 키가 다른 행동에 묶여 있으면 그 행동이 먼저)
      if ((kmap()[e.code] === "skills" || (e.code === "KeyM" && !kmap()[e.code])) && (isGm() || isEn() || isNc() || isIl() || isWy() || isLv() || isCk() || isWk())) { e.preventDefault(); if (!e.repeat) skToggle.current(); return; }
      const a = kmap()[e.code];
      if (!a) return;
      e.preventDefault();
      if (MOVE[a]) {
        if (e.repeat || held.includes(a)) return;
        held.push(a);
        return A("hold", held.slice());
      }
      if (!e.repeat) press(a);
    };
    const onUp = (e) => {
      const a = kmap()[e.code];
      if (MOVE[a]) { const i = held.indexOf(a); if (i >= 0) held.splice(i, 1); return A("hold", held.slice()); }
      release(a);
    };
    // 판 위 마우스 버튼 — 키 설정에 넣은 버튼(좌클릭 평타 등). 오른쪽 버튼은 걷기 몫이라 쓰지 않는다
    const onDown = (e) => {
      if (keysOpenRef.current) return;
      if (e.target !== cvsRef.current || e.pointerType === "touch" || e.button === 2) return;
      const a = kmap()[mouseCode(e.button)];
      if (a && !MOVE[a]) { e.preventDefault(); press(a); }
    };
    const onMUp = (e) => { if (e.pointerType !== "touch" && e.button !== 2) release(kmap()[mouseCode(e.button)]); };
    const blur = () => { A("slash", { op: "cancel" }); held.length = 0; A("hold", []); A("fire", false); if (isHr()) A("hidden", { op: "up", s: "heaven" }); if (isWk()) Object.values(WK_UP).forEach((s) => A("hidden", { op: "up", s })); };
    // 크림슨 레퀴엠 차징 중 — 포인터 쪽이 바뀌면 다시 겨눈다
    let enLast = null;
    const aimT = setInterval(() => {
      // 엔지니어 평타를 누른 채 포인터가 움직이면 다시 겨눈다(RpgView 와 같은 규칙)
      const gh = G.current && G.current.heroes[0];
      if (gh && gh.fire && engineerView(gh)) {
        const p = engineerAimPt(G.current, gh, pointerSkillPt(gh, G.current.cam, pointer.current), ENGINEER.lift, EN_PULSE.range, RPG.squash);
        if (p && !(enLast && Math.hypot(p[0] - enLast[0], p[1] - enLast[1]) < 12)) { enLast = p; actRef.current("fire", "aim"); }
      } else enLast = null;
      if (!chargeRef.current) return;
      const g = G.current, a = g && pointerSkillAim(g.heroes[0], g.cam, pointer.current, RPG.squash);
      const l = lastWaim.current;
      if (!a || (l && Math.hypot(a[0] - l[0], a[1] - l[1]) < 0.04)) return;
      lastWaim.current = a;
      A("waim", true);
    }, 80);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onMUp);
    window.addEventListener("blur", blur);
    return () => {
      clearInterval(aimT);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onMUp);
      window.removeEventListener("blur", blur);
    };
  }, [binds]);

  // 판 좌표 — 포인터를 기억하고, 오른쪽 클릭(휴대폰은 누르기)으로 그 자리까지 걷는다
  const boardAt = (e) => {
    const r = cvsRef.current.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H, map: SANDBOX.id };
  };
  const onMove = (e) => {
    pointer.current = boardAt(e);
    const v = G.current && engineerView(G.current.heroes[0]);
    if (v && v.hr && !v.hr.end) act("hidden", { op: "aim" });   // 하이퍼 레일 캐논 — 쏘는 동안 포인터를 따라 돈다
    const wv = G.current && weaponmasterView(G.current.heroes[0]);
    if (G.current && (wukongView(G.current.heroes[0])?.act || blackdragonView(G.current.heroes[0])?.act)) act("hidden", { op: "aim" });   // WUKONG 013 — 기술 도중 포인터로 방향을 바꾼다
    if (wv && wv.aim) act("hidden", { op: "aim" });   // 트리니티 캐논 준비 — 발사 순간까지 포인터를 따라 돈다
  };
  const onPress = (e) => {
    pointer.current = boardAt(e);
    if (e.pointerType !== "touch" && e.button !== 2) return;
    const g = G.current;
    if (e.button === 2 && g?.heroes[0]?.wy?.sbSlash?.charging) return act("slash", { op: "cancel" });
    const pt = pointerSkillPt(g?.heroes[0], g?.cam, pointer.current);
    if (pt) act("mv", { x: pt[0], y: pt[1], m: SANDBOX.id });
  };

  // 루프 — 이 기기에서만 판정하고 그린다. 허수아비 발밑에 캐릭터와의 거리(칸)를 적는다
  useEffect(() => {
    const cvs = cvsRef.current;
    const ctx = cvs.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cvs.width = W * dpr;
    cvs.height = H * dpr;
    const bgs = {};
    let raf, last = performance.now(), hudAt = 0;
    const slashSound = (id) => { if (!sfx.isMuted()) sfx.play(id); };
    const loop = (now) => {
      raf = requestAnimationFrame(loop);          // 먼저 다음 판을 잡는다 — 한 판에서 오류가 나도 연습장이 멈추지 않게
      const real = Math.max(0, (now - last) / 1000);
      last = now;
      const g = G.current;
      if (g) {
        const halt = Math.min(real, g.halt || 0);   // CHECKMATER 012 왕성붕괴 — 충돌 순간 화면을 짧게 멈춘다
        if (halt) g.halt -= halt;
        for (let left = Math.min(real - halt, 0.25); left > 0; left -= STEP_MAX) {
          const dt = Math.min(left, STEP_MAX);
          g.heroes[0]?.spec?.tick(dt);
          rpgStep(g, dt);
          if (g.heroes[0]?.wy?.sbSlash || g.sbTrails?.length)
            stepSlash(g, dt, followRef.current ? pointerSkillPt(g.heroes[0], g.cam, pointer.current) : null, slashSound);
        }
        const h = g.heroes[0];
        if (h) {
          h.gateCd = 1;
          if (h.map !== SANDBOX.id) { h.map = SANDBOX.id; [h.x, h.y] = SANDBOX.spawn; }
          if (h.down > 0 && h.trn && h.trn.god) h.down = 0;
        }
        for (const f of g.fx) {                   // 소리 — 게임 화면(RpgView playSounds)과 같은 규칙
          if (f.played) continue;
          f.played = true;
          gamblerShowOn(f);                       // 도박꾼 새 연출 — 처음 볼 때 한 번 표시하고 잔광 시간을 더한다
          illusionShowOn(f);                      // 마술사 연출 — 같은 방식
          if (!f.snd || sfx.isMuted() || (f.who !== undefined && f.who !== 0)) continue;
          if (f.snd === "shot") sfx.shot("arrow"); else if (f.snd === "orb") sfx.shot("orb"); else if (f.snd === "slash") sfx.shot("blade"); else if (f.snd === "cannon") sfx.shot("shell"); else sfx.play(f.snd);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawRpg(ctx, g, bgs);
        if (h?.spec) drawSpecialistFx(ctx, h.spec, g.cam);
        if (h && g.cam) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.font = "12px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
          const z = g.cam.z || 1;
          g.mobs.forEach((m) => {
            if (m.type !== "dummy" || m.map !== SANDBOX.id) return;
            const x = (m.x - g.cam.x) * z, y = (m.y - g.cam.y) * z + 14;
            if (x < -40 || x > W + 40 || y < -20 || y > H + 20) return;
            const d = dist(h.x, h.y, m.x, m.y) / SANDBOX.cell;
            const t = `${d.toFixed(1)}칸`;
            ctx.fillStyle = "rgba(20,16,10,0.7)"; ctx.fillRect(x - ctx.measureText(t).width / 2 - 4, y - 1, ctx.measureText(t).width + 8, 16);
            ctx.fillStyle = "#f2e3c2"; ctx.fillText(t, x, y + 1);
          });
          ctx.textAlign = "start";
          drawSlash(ctx, g, h, now / 1000, RPG.squash);
        }
        if (now - hudAt >= HUD_MS && h) {
          hudAt = now;
          const t = trainView(g, h) || {};
          const bv = bloodHud(bloodView(h));
          const gm = gamblerView(h), en = engineerView(h);
          const nc = necroView(h), il = illusionView(h), wy = wyvernView(h), lv = leviathanView(h), wm = weaponmasterView(h), ks = kitsuneView(h), ck = checkmaterView(h), wk = wukongView(h), hr = blackdragonView(h), dc = dancerView(h);
          const [cx, cy] = cellOf(h);
          setHud({ spec: h.spec?.cd.slice(), en, il, wy, lv, wm, dc, ck, wk, hr, ks: ks && { ...ks, tier: { ...ks.tier } }, dps: t.dps || 0, tot: Math.round(t.tot || 0), hits: t.hits || 0, god: !!t.god, nocd: !!t.nocd, stack: !!t.stack,
            hp: Math.round(h.hp), max: Math.round(h.max), sk: h.sk || 0, cx, cy, blood: bv ? `${bv.b}/${bv.cap} ${bv.state}` : "", bl: bv, gm,
            nc: nc && { ...nc, sh: nc.sh.map((q) => ({ t: q.t, life: q.life })), traces: nc.traces.map((q) => q.id), roster: nc.roster.map((q) => ({ ...q })), party: nc.party.slice(), tr: nc.tr.map((q) => q.slice()) } });
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const key = (id) => (!touch && keyOf(binds, id)) || "";
  // 조작 안내 — 이 캐릭터가 쓰는 행동만
  const helpActs = KEY_ACTIONS.filter((a) => a.group === "전투" && !a.id.startsWith("pot") && keyOf(binds, a.id) && (
    hidden ? ["fire", "dash"].includes(a.id) : blood ? BLOOD_ACTS.includes(a.id) || ["fire", "dash", "wskill"].includes(a.id)
      : !BLOOD_ACTS.includes(a.id) && !TEMP_ACTS.includes(a.id) && (!["adv", "advUlt", "healMode"].includes(a.id) || (cfg.adv && (a.id === "adv" || (a.id === "advUlt" && cfg.adv === "summoner") || (a.id === "healMode" && cfg.adv === "healer"))))
  ));
  // 키 설정 창이 보일 행동 — 고른 직업 그대로(히든 직업은 빌린 키 칸과 스킬 이름)
  const keyWho = {
    sandbox: true, blood,
    hidden: spec ? { slots: kit.slice(1), skills: kit, fire: "권총" } : dancer ? dcKeys(cfg.adv) : bdragon ? { slots: BD_SLOTS, skills: BD_SKILLS, fire: BD_BASIC.name } : wukong ? { slots: WK_SLOTS, skills: WK_SKILLS, fire: WK_BASIC.name } : checkm ? { slots: CK_SLOTS, skills: CK_SKILLS, fire: CK_TAP.name } : kitsune ? { slots: KS_SLOTS, skills: KS_SKILLS, fire: KS_CLAW.name } : wmaster ? WM_KEY_HIDDEN : leviathan ? { slots: LV_SLOTS, skills: LV_SKILLS, fire: LV_SLASH.name } : wyvern ? WY_KEYS : engineer ? { slots: EN_KEY_SLOTS, skills: EN_KEY_SKILLS, fire: EN_PULSE.name }
      : necro ? { slots: NC_SLOTS, skills: NC_SKILLS, fire: NC_SCYTHE.name } : illusion ? { slots: IL_SLOTS, skills: IL_SKILLS, fire: IL_CARD.name }
      : gambler ? { slots: GM_SLOTS, skills: GM_SKILLS, fire: GM_CHIP.name } : null,
    adv: !blood && ADV_CLASSES.some((q) => q.id === cfg.adv && q.job === cfg.job) ? cfg.adv : "",
  };
  keyWhoRef.current = keyWho;
  const el = ELEM_BY_ID[elemFor(cfg.job, cfg.elem)];
  const hjName = flame ? FLAME_NAME : frost ? FROST_NAME : bdragon ? BLACKDRAGON_NAME : wukong ? WUKONG_NAME : checkm ? CHECKMATER_NAME : kitsune ? KITSUNE_NAME : wmaster ? WEAPONMASTER_NAME : leviathan ? LEVIATHAN_NAME : wyvern ? WYVERN_NAME : engineer ? ENGINEER_NAME : necro ? NECRO_NAME : illusion ? ILLUSION_NAME : gambler ? GAMBLER_NAME : blood ? BLOOD_NAME : "";
  // 히든 직업은 검사 · 마법사 · 궁수 묶음이 아니라 히든 계열로 보인다(11월 20일)
  const title = spec ? "총사 2차 · 섬멸자" : (hjName ? [HIDDEN_FAMILY.name, hjName] : [(ADV_CLASSES.find((q) => q.id === cfg.adv) || {}).name, JOB_BY_ID[cfg.job].name, el.name]).filter(Boolean).join(" · ");

  return (
    <div className="page sb-page">
      <div className="sb">
        <div className="jt-head">
          <div>
            <h1 className="jt-title">격자 연습장 <span>{title} · {cfg.lv}레벨</span></h1>
            <p className="mk-note">한 칸은 게임 거리 {SANDBOX.cell}입니다. 이 기기에서만 돌고 아무것도 저장하지 않습니다.</p>
          </div>
          <a className="btn-ghost sb-home" href="/">게임으로</a>
        </div>

        <div className="jt-body sb-body">
          <div className="jt-stage">
            <canvas ref={cvsRef} className="jt-cvs sb-cvs" onPointerMove={onMove} onPointerDown={onPress}
              onContextMenu={(e) => e.preventDefault()} aria-label="격자 연습장 판" />
            {hud && <div className="jt-bar">
              <span>위치 <b>{hud.cx.toFixed(1)}, {hud.cy.toFixed(1)}칸</b></span>
              <span>체력 <b>{fmt(hud.hp)}/{fmt(hud.max)}</b></span>
              {hud.blood && <span>혈량 <b>{hud.blood}</b></span>}
              <span className="sb-key">초당 피해 <b>{fmt(hud.dps)}</b></span>
              <span>쌓인 피해 <b>{fmt(hud.tot)}</b></span>
              <span>맞힌 수 <b>{fmt(hud.hits)}</b></span>
            </div>}
            <div className="jt-pads sb-pads">
              {TOOLS.map((t) => (
                <button key={t.id} type="button" className={`jt-chip ${hud && hud[t.id] ? "on" : ""}`} aria-pressed={!!(hud && hud[t.id])} onClick={() => tool(t.id)}>{t.name}</button>
              ))}
              <button type="button" className="jt-chip" onClick={() => tool("reset")}>기록 지우기</button>
              <button type="button" className="jt-chip" onClick={() => tool("heal")}>체력 · 대기 되돌리기</button>
              <button type="button" className="jt-chip" onClick={() => setRound((r) => r + 1)}>처음부터</button>
              <button type="button" className={`jt-chip ${autoOn ? "on" : ""}`} aria-pressed={autoOn} title="끄면 평타 키를 누를 때만 칩니다" onClick={toggleAuto}>자동 평타 {autoOn ? "켬" : "끔"}</button>
              {!touch && <button type="button" className={`jt-chip ${followOn ? "on" : ""}`} aria-pressed={followOn} title="끄면 스킬이 가까운 적이나 바라보는 쪽으로 나갑니다(게임 설정과 같은 칸)" onClick={toggleFollow}>스킬 마우스 따라가기 {followOn ? "켬" : "끔"}</button>}
              {!touch && <button type="button" className={`jt-chip ${keysOpen ? "on" : ""}`} aria-pressed={keysOpen} onClick={() => { setSkOpen(false); setNcOpen(false); setKeysOpen((o) => !o); }}>키 설정</button>}
              {skJob && <button type="button" className={`jt-chip ${skOpen ? "on" : ""}`} aria-pressed={skOpen} onClick={() => skToggle.current()}>스킬 설명{!touch && <em>M</em>}</button>}
              {(gambler && !engineer || wmaster || kitsune || checkm || wukong || bdragon || dancer) && <button type="button" className="jt-chip" title="무적이어도 최대 체력 8% 피해를 한 번 받습니다" onClick={() => G.current && rpgSandboxHit(G.current, 0)}>시험 타격 받기</button>}
              {bdragon && <button type="button" className="jt-chip" title="체력을 100 · 70 · 40 · 20% 로 바꿔 역린 단계를 봅니다. 40% 부터 역린개방이 열립니다" onClick={() => { const h = G.current && G.current.heroes[0]; if (h) blackdragonTest(h); }}>체력 낮추기</button>}
              {wukong && <button type="button" className="jt-chip" title="분노 단계(25 · 50 · 75 · 100)를 바로 올려 봅니다" onClick={() => { const h = G.current && G.current.heroes[0]; if (h) wukongRage(h, 25); }}>분노 25 올리기</button>}
              {(wukong || bdragon) && <button type="button" className="jt-chip" title="걷고 달려드는 몹 다섯을 앞에 세웁니다. 밀고 띄우는 기술을 써 보세요" onClick={prey}>움직이는 몹 세우기</button>}
              {checkm && <button type="button" className="jt-chip" title="걷고 달려드는 몹 다섯을 앞에 세웁니다 — 존재말소 · 강요된 패배는 움직이는 적에게 써 보세요" onClick={prey}>움직이는 몹 세우기</button>}
              {necro && <button type="button" className="jt-chip" title="쓰러뜨릴 수 있는 몹 다섯(기사 · 암살 · 사수 · 주술 · 거수형)을 앞에 세웁니다" onClick={prey}>추출 연습 몹 세우기</button>}
              {necro && <span className="sb-ncpick">
                <select aria-label="명부에 넣을 몹" value={ncPick} onChange={(e) => setNcPick(e.target.value)}>
                  {NC_ALL.map((t) => <option key={t} value={t}>{mobName({ type: t })} · {NC_KINDS[kindOf(t)].name}</option>)}
                </select>
                <button type="button" className={`jt-chip ${ncOpen ? "on" : ""}`} aria-pressed={ncOpen} onClick={() => { setSkOpen(false); setKeysOpen(false); setNcOpen((o) => !o); }}>그림자 명부</button>
                <button type="button" className="jt-chip" title="고른 몹 그림자를 명부 맨 앞에 넣습니다 — 다음 소환에 먼저 나옵니다" onClick={() => { const h = G.current && G.current.heroes[0]; if (h) necroPutRoster(h, ncPick, cfg.ncGrade || 1, (t) => mobName({ type: t })); }}>명부에 넣기</button>
              </span>}
            </div>
            {blood && hud && hud.bl && <BloodSkillBar v={hud.bl} keyOf={key} down={(a) => bloodKey(a, true)} up={(a) => bloodKey(a, false)} />}
            {engineer && hud && hud.en && <EngineerBar v={hud.en} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {gambler && !engineer && hud && hud.gm && <GamblerBar v={hud.gm} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {skJob && skOpen && skInfo && <SkillInfoPanel info={(() => { const J = hud && (leviathan ? hud.lv : bdragon ? hud.hr : wukong ? hud.wk : checkm ? hud.ck : null); return J ? withLvLocks(skInfo, J) : skInfo; })()} onClose={closeSk} keyOf={key}
              lv={(hud && (bdragon ? hud.hr : wukong ? hud.wk : checkm ? hud.ck : kitsune ? hud.ks : leviathan ? hud.lv : wyvern ? hud.wy : engineer ? hud.en : necro ? hud.nc : illusion ? hud.il : hud.gm) || {}).lv || 1}
              icon={(s) => bdragon ? blackdragonIconStyle(s, 40) : wukong ? wukongIconStyle(s, 40) : checkm ? checkmaterIconStyle(s, 40) : dancer ? dancerIconStyle(cfg.adv, s, 40) : kitsune ? kitsuneIconStyle(s, 40) : leviathan ? leviathanIconStyle(s, 40) : wyvern ? wySkillIcon(s, 40) : engineer ? engineerSkillIcon(s, 40) : illusion ? illusionIconStyle(ILLUSION_ICON[s], 40) : necro ? necroIconStyle(NECRO_ICON[s], 40) : gamblerIconStyle(GAMBLER_ICON[s], 40)} />}
            {keysOpen && <SandboxKeys binds={binds} setBinds={setBinds} who={keyWho} onClose={closeKeys} onReset={() => setBinds(loadKeys())} />}
            {necro && ncOpen && hud && hud.nc && <NecroRosterPanel v={hud.nc} onClose={closeNc}
              onSummon={(t) => act("hidden", { op: "use", s: "summon", t })} onRecall={(t) => act("hidden", { op: "recall", t })}
              onParty={(list) => act("hidden", { op: "party", list })}
              onRefine={(t) => { const h = G.current && G.current.heroes[0]; if (h) necroSandboxRefine(h, t); }}
              onName={(q) => setNcRename({ t: q.t, n: q.base, nm: q.nm, g: q.g })} />}
            {necro && hud && hud.nc && (ncRename || hud.nc.ask) && (() => {
              const q = ncRename || hud.nc.ask;
              return <NecroNamer key={q.t} q={q}
                onDone={(name) => { const v = saveNcName(q.t, name); const h = G.current && G.current.heroes[0]; if (h) h.ncNames = v; act("hidden", { op: "name", t: q.t, n: name }); setNcRename(null); }}
                onSkip={() => { if (ncRename) setNcRename(null); else act("hidden", { op: "name", skip: 1 }); }} />;
            })()}
            {spec && <SpecialistBar cd={hud?.spec || []} keyOf={key} use={gmUse} fire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {wyvern && hud?.wy && (
              <WyvernBar v={hud.wy} keyOf={key} onUse={gmUse}
                onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }}
                hint={!hud.wy.sync ? "염룡일섬은 총 연마 150 필요" : hud.wy.charge ? "떼면 돌진 · 우클릭 취소" :
                  hud.wy.aw <= 0 && hud.wy.blood < SLASH.cost ? "용혈 50 필요 · 스택 가득으로 충전" : "염룡일섬을 길게 눌렀다 떼면 돌진"}>
                <SlashButton v={hud.wy} hotkey={key(SLASH.act)} onSlash={(op, source) => {
                  if (op !== "cancel" || G.current?.heroes[0]?.wy?.sbSlash?.source === source) act("slash", {op, source});
                }} />
              </WyvernBar>
            )}
            {wmaster && hud && hud.wm && <WeaponmasterBar v={hud.wm} keyOf={key} onUse={gmUse} onHand={(i) => act("hidden", { op: "hand", s: i })} onMenu={() => wmMenuRef.current()}
              onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {wmaster && wmOpen && hud && hud.wm && <WeaponmasterMenu v={hud.wm} keyOf={key} onClose={() => setWmOpen(false)}
              onHand={(i) => act("hidden", { op: "hand", s: i })} onSlots={(list) => act("hidden", { op: "slots", list })} onShow={(on) => act("hidden", { op: "show", v: on ? 1 : 0 })} />}
            {dancer && hud && hud.dc && <DancerBar v={hud.dc} keyOf={(a, all) => (touch ? "" : keyOf(binds, a, all))} onUse={gmUse} onTemp={(i) => act("hidden", { op: "temp", tier: i })} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {bdragon && hud && hud.hr && <BlackdragonBar v={hud.hr} keyOf={key} onUse={gmUse} onUp={(s) => act("hidden", { op: "up", s })} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {wukong && hud && hud.wk && <WukongBar v={hud.wk} keyOf={key} onUse={gmUse} onUp={(s) => act("hidden", { op: "up", s })} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {checkm && hud && hud.ck && <CheckmaterBar v={hud.ck} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {kitsune && hud && hud.ks && <KitsuneBar v={hud.ks} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {leviathan && hud && hud.lv && <LeviathanBar v={hud.lv} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {illusion && hud && hud.il && <IllusionBar v={hud.il} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {necro && hud && hud.nc && <NecroBar v={hud.nc} keyOf={key} onUse={gmUse} onFire={() => { act("fire", true); setTimeout(() => actRef.current("fire", false), 120); }} />}
            {touch && !hidden && <div className="jt-pads">
              <button type="button" className="btn-ghost" onClick={() => act("skill")}>큰 기술{hud && hud.sk > 0 ? ` ${Math.ceil(hud.sk)}초` : ""}</button>
              <button type="button" className="btn-ghost" onClick={() => act("dash")}>대쉬</button>
            </div>}
          </div>

          <div className="jt-side">
            <section>
              <h3 className="jt-h">직업</h3>
              <div className="jt-chips">
                {JOBS.map((j) => (
                  <button key={j.id} type="button" className={`jt-chip ${cfg.job === j.id ? "on" : ""}`} aria-pressed={cfg.job === j.id} onClick={() => pickJob(j.id)}>{j.name}</button>
                ))}
                {!spec && [["m", "남"], ["f", "여"]].map(([id, n]) => (
                  <button key={id} type="button" className={`jt-chip ${cfg.gender === id ? "on" : ""}`} aria-pressed={cfg.gender === id} onClick={() => set({ gender: id })}>{n}</button>
                ))}
              </div>
              {magic && !blood && !hidden && <div className="jt-chips sb-gap">
                {ELEMS.map((e) => (
                  <button key={e.id} type="button" className={`jt-chip ${cfg.elem === e.id ? "on" : ""}`} style={{ "--ec": e.light }} aria-pressed={cfg.elem === e.id} onClick={() => set({ elem: e.id })}>
                    <span className="mk-dot" />{e.name}
                  </button>
                ))}
              </div>}
            </section>
            <section>
              <h3 className="jt-h">전직</h3>
              <div className="jt-chips">
                <button type="button" className={`jt-chip ${!cfg.adv ? "on" : ""}`} aria-pressed={!cfg.adv} onClick={() => pickAdv("")}>없음</button>
                <button type="button" className={`jt-chip ${spec ? "on" : ""}`} aria-pressed={spec} onClick={() => set({ job: "archer", adv: "specialist", gender: "f", weapon: "", ks: { job: "", g: ["", ""] } })}>총사 2차</button>
                {advs.map((q) => (
                  <button key={q.id} type="button" className={`jt-chip ${cfg.adv === q.id ? "on" : ""}`} aria-pressed={cfg.adv === q.id} onClick={() => pickAdv(q.id)}>{q.name}</button>
                ))}
              </div>
            </section>
            <section>
              <h3 className="jt-h">{HIDDEN_FAMILY.name} 직업 <span className="mk-note">· 전용 사거리 {Math.round(hiddenRange(dancer || checkm || wukong || bdragon ? cfg.adv : kitsune ? "kitsune" : wmaster ? "weaponmaster" : skJob || (blood ? "blood" : "base")))}</span></h3>
              <div className="jt-chips">
                <button type="button" className={`jt-chip ${!blood && !hidden ? "on" : ""}`} aria-pressed={!blood && !hidden} onClick={() => pickAdv("")}>없음</button>
                <button type="button" className={`jt-chip ${blood ? "on" : ""}`} aria-pressed={blood} onClick={() => pickAdv("blood")}>{BLOOD_NAME}</button>
                <button type="button" className={`jt-chip ${gambler && !engineer ? "on" : ""}`} aria-pressed={gambler && !engineer} onClick={() => pickAdv("gambler")}>{GAMBLER_NAME}</button>
                <button type="button" className={`jt-chip ${engineer ? "on" : ""}`} aria-pressed={engineer} onClick={() => pickAdv("engineer")}>{ENGINEER_NAME}</button>
                <button type="button" className={`jt-chip ${necro ? "on" : ""}`} aria-pressed={necro} onClick={() => pickAdv("necro")}>{NECRO_NAME}</button>
                <button type="button" className={`jt-chip ${illusion ? "on" : ""}`} aria-pressed={illusion} onClick={() => pickAdv("illusion")}>{ILLUSION_NAME}</button>
                <button type="button" className={`jt-chip ${wyvern ? "on" : ""}`} aria-pressed={wyvern} onClick={() => pickAdv("wyvern")}>{WYVERN_NAME}</button>
                <button type="button" className={`jt-chip ${leviathan ? "on" : ""}`} aria-pressed={leviathan} onClick={() => pickAdv("leviathan")}>{LEVIATHAN_NAME}</button>
                <button type="button" className={`jt-chip ${wmaster ? "on" : ""}`} aria-pressed={wmaster} onClick={() => pickAdv("weaponmaster")}>{WEAPONMASTER_NAME}</button>
                <button type="button" className={`jt-chip ${kitsune ? "on" : ""}`} aria-pressed={kitsune} onClick={() => pickAdv("kitsune")}>{KITSUNE_NAME}</button>
                <button type="button" className={`jt-chip ${flame ? "on" : ""}`} aria-pressed={flame} onClick={() => pickAdv(FLAME_ID)}>{FLAME_NAME}</button>
                <button type="button" className={`jt-chip ${frost ? "on" : ""}`} aria-pressed={frost} onClick={() => pickAdv(FROST_ID)}>{FROST_NAME}</button>
                <button type="button" className={`jt-chip ${checkm ? "on" : ""}`} aria-pressed={checkm} onClick={() => pickAdv(CHECKMATER_ID)}>{CHECKMATER_NAME}</button>
                <button type="button" className={`jt-chip ${wukong ? "on" : ""}`} aria-pressed={wukong} onClick={() => pickAdv(WUKONG_ID)}>{WUKONG_NAME}</button>
                <button type="button" className={`jt-chip ${bdragon ? "on" : ""}`} aria-pressed={bdragon} onClick={() => pickAdv(BLACKDRAGON_ID)}>{BLACKDRAGON_NAME}</button>
              </div>
              {bdragon && <p className="mk-note">체력이 낮을수록 강해집니다. 「체력 낮추기」로 단계를 보세요. {BD_AWAKE.at * 100}% 이하에서 역린개방이 열립니다. 모든 스킬은 한 번만 눌러도 마무리까지 나갑니다. 도중에 다시 누르거나 방향을 고르면 다음 칼이 바뀝니다. 참천멸룡은 누르고 있다가 뗍니다.</p>}
              {wukong && <p className="mk-note">맞아서 체력을 잃으면 분노가 쌓입니다. 「시험 타격 받기」나 「분노 25 올리기」로 시험해 보세요. 모든 스킬은 키 하나만 눌러도 마무리까지 나가고, 도중에 다시 누르거나 방향을 바꿀 수 있습니다. 대소여의는 짧게 누르면 {WK_FORMS.map((q) => q.name).join(", ")} 순서로 바뀌고 길게 누르면 지금 형태의 공격이 나갑니다.</p>}
              {checkm && <p className="mk-note">스킬을 쓰면 기물이 전장에 남습니다. 종류가 다른 기물 둘이 같은 적을 노리면 체크, 체크에 걸린 적이 서로 다른 스킬 둘에 맞으면 체크메이트입니다. 왕좌 교환과 보이지 않는 수는 다시 누르면 이어집니다. 존재말소와 강요된 패배는 「움직이는 몹 세우기」로 시험해 보세요.</p>}
              {flame && <p className="mk-note">{FLAME_TITLE}. 꽃은 12송이까지 남고 2초에 만개합니다. R 로 모두 태웁니다. 덜 핀 꽃은 절반 피해입니다. H(또는 X)는 전용 무기 홍연입니다.</p>}
              {frost && <p className="mk-note">{FROST_TITLE}. 체온 여덟 단계를 키로 바로 고릅니다. 키는 키 설정에서 바꿉니다. 낮을수록 피해가 커지고 체력이 줄어듭니다. 체력이 0이 되면 쓰러집니다. 무적을 켜도 체온 소모는 막지 못합니다. 0℃ 아래에서 맞힌 적에게 설화각인이 쌓이고 다섯이면 1초 얼어붙습니다. 1 · 2 · R · Z · F 는 다시 누르면 다음 동작으로 이어집니다. 4 화경전생은 0.6초 안에 맞아야 반격하고 실패하면 빈틈이 생깁니다. H 는 얼음꽃을 거둬 36.5℃ 로 돌아가고, G 만화동천은 다시 눌러 끝냅니다. X 는 전용 무기 월백입니다.</p>}
              {wmaster && <p className="mk-note">계승 무기 셋과 각성 무기 13종을 모두 가진 채 시작합니다. 무기 메뉴({key(WM_MENU_ACT) || "Z"})에서 슬롯을 8칸까지 고르고 손에 들 무기를 바꿉니다.
                슬롯 키는 그 무기에 명령하고, 손에 든 무기의 키는 손에서 씁니다. 평타는 손에 든 무기를 따릅니다(검 {WM_BASIC.sword.r} · 활 {WM_BASIC.bow.range} · 지팡이 {WM_BASIC.staff.range}). 각성 기술은 다음 단계에서 열립니다.</p>}
              {kitsune && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={KS_JOB.maxLv} value={cfg.ksLv} onChange={(e) => set({ ksLv: Number(e.target.value) })} />
                </label>
                {KS_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={KS_JOB.train.max} value={(cfg.ksTr || [])[i] ?? 0} onChange={(e) => { const t = (cfg.ksTr || [0, 0, 0]).slice(); t[i] = Number(e.target.value); set({ ksTr: t }); }} />
                  </label>
                ))}
                <p className="mk-note">요력은 0에서 시작합니다. 평타와 귀화참으로 모으고 스택 가득을 켜면 바로 100이 됩니다. 스킬은 직업 레벨로 열리고 연마는 직업 레벨 1 · 5 · 10에 열립니다. 허수아비도 바라보는 쪽이 있어 뒤에서 치면 배후 피해가 들어갑니다. 반명살은 「시험 타격 받기」로 반격을 볼 수 있습니다.</p>
              </>}
              {checkm && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={CK_JOB.maxLv} value={cfg.ckLv} onChange={(e) => set({ ckLv: Number(e.target.value) })} />
                </label>
                {CK_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={CK_JOB.train.max} value={(cfg.ckTr || [])[i] ?? 0} onChange={(e) => { const t = (cfg.ckTr || [0, 0, 0]).slice(); t[i] = Number(e.target.value); set({ ckTr: t }); }} />
                  </label>
                ))}
              </>}
              {wukong && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={WK_JOB.maxLv} value={cfg.wkLv} onChange={(e) => set({ wkLv: Number(e.target.value) })} />
                </label>
                {WK_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={WK_JOB.train.max} value={(cfg.wkTr || [])[i] ?? 0} onChange={(e) => { const t = (cfg.wkTr || [0, 0, 0]).slice(); t[i] = Number(e.target.value); set({ wkTr: t }); }} />
                  </label>
                ))}
              </>}
              {bdragon && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={BD_JOB.maxLv} value={cfg.hrLv} onChange={(e) => set({ hrLv: Number(e.target.value) })} />
                </label>
                {BD_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={BD_JOB.train.max} value={(cfg.hrTr || [])[i] ?? 0} onChange={(e) => { const t = (cfg.hrTr || [0, 0, 0]).slice(); t[i] = Number(e.target.value); set({ hrTr: t }); }} />
                  </label>
                ))}
              </>}
              {leviathan && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={LV_JOB.maxLv} value={cfg.lvLv} onChange={(e) => set({ lvLv: Number(e.target.value) })} />
                </label>
                {LV_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={LV_JOB.train.max} value={(cfg.lvTr || [])[i] ?? 0} onChange={(e) => { const t = (cfg.lvTr || [0, 0, 0]).slice(); t[i] = Number(e.target.value); set({ lvTr: t }); }} />
                  </label>
                ))}
                <p className="mk-note">직업 레벨이 수압 최대치를 정합니다(지금 {lvPressureMax(cfg.lvLv)}). 스킬은 직업 레벨과 연마로 열립니다. 보스와 결투 상대에게는 밀치기 · 끌어당기기 · 띄우기가 걸리지 않습니다.</p>
              </>}
              {wyvern && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={WYVERN.maxLv} value={cfg.wyLv} onChange={(e) => set({ wyLv: Number(e.target.value) })} />
                </label>
                {WY_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={WYVERN.train.max} value={cfg.wyTr[i]} onChange={(e) => { const t = cfg.wyTr.slice(); t[i] = Number(e.target.value); set({ wyTr: t }); }} />
                  </label>
                ))}
                <p className="mk-note">용혈은 0 에서 시작합니다. 연마 합계 {WYVERN.tint.line} · {WYVERN.tint.wing}에 모습이 바뀌고 {WYVERN.sync}이면 진룡 동조입니다.</p>
              </>}
              {illusion && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={ILLUSION.maxLv} value={cfg.ilLv} onChange={(e) => set({ ilLv: Number(e.target.value) })} />
                </label>
                {IL_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={ILLUSION.train.max} value={cfg.ilTr[i]} onChange={(e) => { const t = cfg.ilTr.slice(); t[i] = Number(e.target.value); set({ ilTr: t }); }} />
                  </label>
                ))}
                <p className="mk-note">연마 합계 {ILLUSION.tint.blue}에 카드 테두리가 푸르고 {ILLUSION.tint.mirror}에 뒷면이 거울 무늬, {ILLUSION.encore}이면 끝없는 앙코르입니다. 스택 가득을 켜면 트릭이 늘 5개입니다.</p>
              </>}
              {necro && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={NECRO.maxLv} value={cfg.ncLv} onChange={(e) => set({ ncLv: Number(e.target.value) })} />
                </label>
                {NC_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={NECRO.train.max} value={cfg.ncTr[i]} onChange={(e) => { const t = cfg.ncTr.slice(); t[i] = Number(e.target.value); set({ ncTr: t }); }} />
                  </label>
                ))}
                <label className="sb-row">처음 명부
                  <select value={cfg.ncGrade} onChange={(e) => set({ ncGrade: Number(e.target.value) })}>
                    <option value={0}>비움 — 추출로 채우기</option>
                    {Array.from({ length: NC_ROSTER.grades }, (_, i) => <option key={i} value={i + 1}>다섯 종류 {i + 1}등급</option>)}
                  </select>
                </label>
                <p className="mk-note">연마 합계 {NECRO.tint.violet} · {NECRO.tint.silver}에 색이 바뀌고 {NECRO.eternal}이면 영원의 명령입니다.</p>
              </>}
              {engineer && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={ENGINEER.maxLv} value={cfg.enLv} onChange={(e) => set({ enLv: Number(e.target.value) })} />
                </label>
                {EN_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={ENGINEER.train.max} value={cfg.enTr[i]} onChange={(e) => { const t = cfg.enTr.slice(); t[i] = Number(e.target.value); set({ enTr: t }); }} />
                  </label>
                ))}
                <p className="mk-note">연마 합계 {ENGINEER.tint.pale} · {ENGINEER.tint.gold}에 기계 색이 바뀌고 {ENGINEER.central}이면 중앙 제어입니다. 스택 가득을 켜면 전력이 늘 가득합니다.</p>
              </>}
              {gambler && !engineer && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={GAMBLER.maxLv} value={cfg.gmLv} onChange={(e) => set({ gmLv: Number(e.target.value) })} />
                </label>
                {GM_TRAIN_NAMES.map((n, i) => (
                  <label key={n} className="sb-row">{n}
                    <input type="number" min="0" max={GAMBLER.train.max} value={cfg.gmTr[i]} onChange={(e) => { const t = cfg.gmTr.slice(); t[i] = Number(e.target.value); set({ gmTr: t }); }} />
                  </label>
                ))}
                <p className="mk-note">연마 합계 {GAMBLER.tint.frost} · {GAMBLER.tint.plum}에 색이 바뀌고 {GAMBLER.contract}이면 황금 계약입니다.</p>
              </>}
              {cfg.adv && !blood && !hidden && <label className="sb-row">숙련 단계
                <select value={cfg.mastery} onChange={(e) => set({ mastery: Number(e.target.value) })}>
                  {ADV_MASTERY.pts.map((_, i) => <option key={i} value={i + 1}>{i + 1}단계</option>)}
                </select>
              </label>}
              {blood && <>
                <label className="sb-row">직업 레벨
                  <input type="number" min="1" max={BLOOD.maxLv} value={cfg.bloodLv} onChange={(e) => set({ bloodLv: Number(e.target.value) })} />
                </label>
                <label className="sb-row">연마(셋 모두)
                  <input type="number" min="0" max={BLOOD.train.max} value={cfg.train} onChange={(e) => set({ train: Number(e.target.value) })} />
                </label>
              </>}
            </section>
            <section>
              <h3 className="jt-h">능력</h3>
              <label className="sb-row">레벨
                <input type="number" min="1" max={LV_TOP} value={lvText} onChange={(e) => setLvText(e.target.value)} onBlur={commitLv}
                  onKeyDown={(e) => { if (e.key === "Enter") commitLv(); }} />
              </label>
              <div className="jt-chips sb-gap">
                <button type="button" className={`jt-chip ${cfg.stats === "spread" ? "on" : ""}`} aria-pressed={cfg.stats === "spread"} onClick={() => set({ stats: "spread" })}>레벨만큼 나눔</button>
                <button type="button" className={`jt-chip ${cfg.stats === "max" ? "on" : ""}`} aria-pressed={cfg.stats === "max"} onClick={() => set({ stats: "max" })}>스탯 최대</button>
              </div>
              {<label className="sb-row">무기
                <select value={cfg.weapon} onChange={(e) => set({ weapon: e.target.value })}>
                  {!blood && <option value="">{wyvern ? "맨손(아르카디온 기술을 못 씀)" : necro || hidden ? "맨손" : "맨손(기본 무기)"}</option>}
                  {weapons.map((w) => <option key={w.id} value={w.id}>{w.name}{w.hold ? " · 미공개" : ""}</option>)}
                </select>
              </label>}
              {!blood && !hidden && <>
                <label className="sb-row">직업 칸
                  <select value={cfg.ks.job} onChange={(e) => set({ ks: { ...cfg.ks, job: e.target.value } })}>
                    <option value="">비움</option>
                    {jobSkills(cfg.job).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </label>
                {[0, 1].map((i) => (
                  <label key={i} className="sb-row">일반 칸 {i + 1}
                    <select value={cfg.ks.g[i]} onChange={(e) => { const g = cfg.ks.g.slice(); g[i] = e.target.value; set({ ks: { ...cfg.ks, g } }); }}>
                      <option value="">비움</option>
                      {genSkills().map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </label>
                ))}
              </>}
            </section>
            <section>
              <h3 className="jt-h">허수아비</h3>
              <div className="jt-chips">
                {SANDBOX_LAYOUTS.map((q) => (
                  <button key={q.id} type="button" className={`jt-chip ${cfg.layout === q.id ? "on" : ""}`} aria-pressed={cfg.layout === q.id} onClick={() => set({ layout: q.id })}>{q.name}</button>
                ))}
              </div>
              <p className="mk-note">{(SANDBOX_LAYOUTS.find((q) => q.id === cfg.layout) || {}).note}.</p>
              <button type="button" className="jt-chip sb-gap" onClick={() => G.current && placeDummies(G.current, cfg.layout)}>캐릭터 앞에 다시 세우기</button>
            </section>
            <section>
              <h3 className="jt-h">조작</h3>
              <ul className="jt-keys">
                {touch ? (
                  <>
                    <li>판을 누르면 그 자리로 걷습니다</li>
                    <li>가까운 허수아비는 저절로 칩니다</li>
                  </>
                ) : (
                  <>
                    <li><kbd>{key("up")}</kbd><kbd>{key("left")}</kbd><kbd>{key("down")}</kbd><kbd>{key("right")}</kbd> 이동 · 오른쪽 클릭으로 걷기</li>
                    <li>스킬은 마우스 쪽으로 나갑니다</li>
                    {helpActs.map((a) => <li key={a.id}><kbd>{key(a.id)}</kbd> {spec && a.id === "fire" ? "권총" : bdragon && a.id === "fire" ? BD_BASIC.name : wukong && a.id === "fire" ? WK_BASIC.name : checkm && a.id === "fire" ? CK_TAP.name : engineer && a.id === "fire" ? EN_PULSE.name : gambler && a.id === "fire" ? GM_CHIP.name : wyvern && a.id === "fire" ? WY_CLAW.name : necro && a.id === "fire" ? NC_SCYTHE.name : illusion && a.id === "fire" ? IL_CARD.name : leviathan && a.id === "fire" ? LV_SLASH.name : kitsune && a.id === "fire" ? KS_CLAW.name : a.name.replace(/\(BLOOD-001[^)]*\)/, "")}</li>)}
                    {gambler && (engineer ? EN_SLOTS : GM_SLOTS).map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {(engineer ? EN_SKILLS : GM_SKILLS)[q.s].name}</li>)}
                    {spec && kit.slice(1).map(q => <li key={q.s}><kbd>{key(q.act)}</kbd> {q.name} · {q.desc}</li>)}
                    {illusion && IL_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {IL_SKILLS[q.s].name}</li>)}
                    {necro && NC_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {NC_SKILLS[q.s].name}</li>)}
                    {bdragon && BD_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {BD_SKILLS[q.s].name}{q.s === "heaven" ? " · 누르고 있다가 떼기" : ""}</li>)}
                    {wukong && WK_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {WK_SKILLS[q.s].name}{q.s === "heavy" ? " · 누르고 있다가 떼기" : q.s === "form" ? " · 짧게 전환, 길게 공격" : ""}</li>)}
                    {checkm && CK_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {CK_SKILLS[q.s].name}{q.s === "castle" ? " · 다시 누르면 교환" : q.s === "blind" ? ` · 평타 키로 자리 ${CK_BLIND.max}곳, 다시 누르면 공개` : ""}</li>)}
                    {kitsune && KS_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {KS_SKILLS[q.s].name}{q.s === "moon" ? " · 3초 안에 다시 누르면 귀환" : ""}</li>)}
                    {leviathan && LV_SLOTS.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {LV_SKILLS[q.s].name}</li>)}
                    {wyvern && WY_KEYS.slots.map((q) => <li key={q.s}><kbd>{key(q.act)}</kbd> {WY_KEYS.skills[q.s].name}</li>)}
                  </>
                )}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
