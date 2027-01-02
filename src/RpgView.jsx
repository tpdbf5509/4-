import WinterEventPanel from "./WinterEventPanel.jsx";
import { santaNextAt } from "./game/santaBoss.js";
import IceFishingPanel, { IceFishingCatch, IceFishingHud } from "./IceFishingPanel.jsx";
import { CATCHES, fishingPreview, inFishingWater, makeFishingPreview, reelBeat, withinCastRange } from "./game/iceFishing.js";
import { FISHING, ICE_FISHING_MAP } from "./game/iceFishingData.js";
import { shownMapName } from "./game/hiddenPlace.js";
import VillagePanel from './VillagePanel.jsx';
import { STORY_FX } from './game/storyLines.js';
import { STORY_STEPS, STORY_STEP_BY_ID, stepTargets } from './game/storyQuestData.js';
import { VILLAGE_DIALOGUES } from './game/villageData.js';
import { STORY_DIALOGUES } from './game/storyData.js';
import LibraryPanel from './LibraryPanel.jsx';
import RequiemHud from './RequiemHud.jsx';
import {rqNear} from './game/requiem.js';
import StoryCard from './StoryCard.jsx';
import { storyView } from './game/storyQuest.js';
import RpgCornerMenus from "./RpgCornerMenus.jsx";
import Joystick from "./ui/Joystick.jsx";
import { stopGameSelection } from "./ui/gameSelection.js";
import BossHealthBar from './BossHealthBar.jsx';
import GuildPanel,{GuildHud} from './GuildPanel.jsx';
import {DuelRoomBar} from './DuelRoom.jsx';
import {useGuild} from './useGuild.js';
import {guildView} from './game/guild.js';
import {WORLD_BOSS} from "./game/worldBossData.js";
import {worldBossView,worldBossPortalNear} from "./game/worldBoss.js";
import WorldBossPanel,{WorldBossHud} from "./WorldBossPanel.jsx";
import TradePanel from "./TradePanel.jsx";
import AdvPanel from "./AdvPanel.jsx";
import DeepPanel from "./DeepPanel.jsx";
import AbyssPanel from "./AbyssPanel.jsx";
import AbyssCards, { AbyssPick } from "./AbyssCards.jsx";
import CodexPanel from "./CodexPanel.jsx";
import { SoloSetup, SoloMatch } from "./SoloArenaPanel.jsx";   // 솔로 아레나(1월 1일 테스트 서버)
import { soloWhy } from "./game/soloArena.js";
import { ADV, ADV_BY_ID, ADV_TRAITS, masteryLv, trialText } from "./game/advData.js";
import { useTrade } from "./useTrade.js";
import { useMarket } from "./useMarket.js";
import MarketPanel from "./MarketPanel.jsx";
import BoardPanel from "./BoardPanel.jsx";   // 에르덴 마을 게시판
import RacePanel from "./RacePanel.jsx";
import { raceView } from "./game/race.js";
import { RACE_ITEMS } from "./game/raceData.js";
import { trading } from "./game/tradeData.js";
import { useCallback, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import { W, H } from "./game/world.js";
import {
  RPG, RPG_CREW_MAX, RPG_SERVER_CAP, MAPS, QUEST, JOBS, ELEMS, GENDERS, NAME_MAX, JOB_BY_ID, ELEM_BY_ID,
  makeWorld, rpgStep, rpgStepVisual, rpgHold, rpgMove, FIELD_PVP,
  rpgSyncSeats, rpgLooks, rpgJoin, rpgPromote, rpgPack, rpgApply, rpgApplyOut, holdKey, noteSent, aimDir, needXp, ownHero, loadChar, saveLook, forceLook, writeChar, deleteChar,
  charRecord, setAccount, coinOf, xpOf, DUEL, honorGain, MOB_REGEN, ACTIVE_SKILLS, heldSpecial, trainView, predictDash, predictLunge, DASH,
  npcNear, jobOf, elemOf, skillName, heroArtPath, advArtPath, cleanLook, hasElem, elemFor, lookTitle,
  titleName, needNow, titleMet, metNpc, QUEST_NPC, whyReqDone, requestXp, MOB,
  whyDungeon, dgNear, dgCrew, runOf, abyssCrew, abyssRunOf, abyssNear, raceNear,
  RPG_SERVERS, SPAWNS, STATS, STAT_IDS, STAT_PER_LV, statValue, statLeft, statEarned, noStats, lvCap, statCap,
  HIDE_GEAR, testSpots, hiddenOf, extraOf,
  critTotal, CRIT_MAX, statSheet, dist,
} from "./game/rpg.js";
import { hiddenName } from "./game/hiddenUnique.js";
import { rpgInput } from "./game/rpgInput.js";
import { pointerSkillAim, pointerSkillPt, aimedSkillInput, engineerAimPt } from "./game/skillAim.js";
import { bloodView } from "./game/bloodJob.js";
import { BLOOD_NAME } from "./game/bloodJobData.js";
import { spotNear, spotLine } from "./game/bloodUnlock.js";   // BLOOD-001 단서 조사 자리
import { gamblerView } from "./game/gamblerJob.js";
import SkillInfoPanel from "./SkillInfoPanel.jsx";   // 스킬 설명 창(11월 17일 — 격자 연습장 창을 실제 게임에)
import { gameSkillInfo } from "./game/gameSkillInfo.js";
import { kitsuneIconStyle } from "./game/kitsuneArt.js";   // 키츠네 스킬 설명 창 아이콘(12월 15일)
import { gamblerIconStyle, setGamblerShow } from "./game/gamblerArt.js";
import { drawGamblerShow, gamblerShowOn } from "./game/gamblerShowArt.js";   // 도박꾼 새 연출(12월 23일)
import { GAMBLER_ICON } from "./game/gamblerPxData.js";            // 히든 직업 Gambler 002(11월 16일)
import { gmSpotNear, gmSpotLine } from "./game/gamblerUnlock.js";
import { GAMBLER_NAME, GM_SLOTS } from "./game/gamblerData.js";
import { gamblerHud, GamblerBar, GamblerButtons, GamblerStat } from "./GamblerHud.jsx";
import { HiddenStat } from "./HiddenStat.jsx";   // 엔지니어 · 네크로맨서 · 마술사 · 와이번 나이트 스탯 창 칸(11월 24일)
import RunePanel from "./RunePanel.jsx";
import StatSetPanel from "./StatSetPanel.jsx";
import { runeSum } from "./game/rune.js";
import DungeonPanel from "./DungeonPanel.jsx";   // 던전 창(12월 11일 탭 · 칸으로 다시 짬)   // 스탯 창 룬 탭(12월 11일)
import { RUNES } from "./game/runeData.js";
import { engineerView, engineerOn } from "./game/engineerJob.js";   // 히든 직업 Engineer 003(11월 19일 실제 게임에 이음)
import { ENGINEER_NAME, EN_SLOTS, EN_SKILLS, EN_KEY_SLOTS, EN_KEY_SKILLS, EN_PULSE, ENGINEER } from "./game/engineerData.js";
import { engineerSkillIcon } from "./game/engineerArt.js";
import { EngineerBar } from "./EngineerHud.jsx";
import EngineerQuestPanel from "./EngineerQuestPanel.jsx";   // Engineer 003 획득 루트 조사 창
import { eqSpotNear, eqSpotLine, eqView, eqHas } from "./game/engineerQuest.js";
import { EQ_TRIAL } from "./game/engineerQuestData.js";
import { VIDEO_CUTS } from "./game/cutsceneData.js";   // 엔지니어 시험 뒤 금고 문 컷신 스위치(live)
import NecroQuestPanel from "./NecroQuestPanel.jsx";   // Necromancer 004 획득 루트 조사 창(11월 20일)
import { nqSpotNear, nqSpotLine, nqView, nqCap, NQ_TEST_GENERALS } from "./game/necroQuest.js";
import { NQ_TRIALS, NQ_TEST, NQ_SKILLS } from "./game/necroQuestData.js";
import IllusionQuestPanel from "./IllusionQuestPanel.jsx";   // Illusionist 005 획득 루트 조사 창(11월 23일)
import { iqSpotNear, iqSpotLine, iqView, IQ_STAGE_LIST } from "./game/illusionQuest.js";
import { IQ_TRIAL } from "./game/illusionQuestData.js";
import WyvernQuestPanel from "./WyvernQuestPanel.jsx";   // Wyvern Knight 006 획득 루트 조사 창(11월 23일)
import WmQuestPanel from "./WmQuestPanel.jsx";   // Weapon Master 008 획득 루트 조사 창(12월 11일)
import { wmqSpotNear, wmqSpotLine, wmqView } from "./game/wmQuest.js";
import { waView, waHud } from "./game/wmAwakenArt.js";   // Weapon Master 008 전설 무기 각성 시험(12월 13일)
import { WMQ_STAGES } from "./game/wmQuestData.js";
import LeviQuestPanel from "./LeviQuestPanel.jsx";   // Leviathan 007 획득 루트 조사 창(12월 5일)
import { lqSpotNear, lqSpotLine, lqView } from "./game/leviQuest.js";
import { LQ_STAGES, LQ_ESCAPE } from "./game/leviQuestData.js";
import KqQuestPanel from "./KqQuestPanel.jsx";   // Kitsune 009 획득 루트 조사 창(12월 12일)
import { kqSpotNear, kqSpotLine, kqView } from "./game/kqQuest.js";
import { KQ_STAGES, KQ_TRIAL, KQ_LINES } from "./game/kqQuestData.js";
import { wqSpotNear, wqSpotLine, wqView, WQ_STAGE_LIST } from "./game/wyvernQuest.js";
import { WQ_TRIAL, WQ_BOOK } from "./game/wyvernQuestData.js";
import { IL_SKILLS, IL_CARD, IL_SLOTS, ILLUSION_NAME } from "./game/illusionData.js";
import { illusionView, rainKeys } from "./game/illusionJob.js";   // 히든 직업 Illusionist 005(11월 23일 실제 게임에 이음)
import { IllusionBar } from "./IllusionHud.jsx";
import { illusionIconStyle } from "./game/illusionArt.js";
import { ILLUSION_ICON } from "./game/illusionPxData.js";
import { illusionShowOn } from "./game/illusionShowArt.js";
import { SLASH, WY_SLOTS, WY_KEYS, WYVERN_NAME } from "./game/wyvernData.js";
import { wyvernView } from "./game/wyvernJob.js";   // 히든 직업 Wyvern Knight 006(11월 24일 실제 게임에 이음 — 관리자 명령어)
import { WyvernBar, SlashButton, wySkillIcon } from "./WyvernHud.jsx";
import { LEVIATHAN_NAME, LV_SLOTS, LV_SKILLS, LV_SLASH } from "./game/leviathanData.js";
import { leviathanView } from "./game/leviathanJob.js";   // 히든 직업 Leviathan 007(12월 6일 실제 게임 — 획득 루트 계승)
import { LeviathanBar } from "./LeviathanHud.jsx";
import { WeaponmasterBar, WeaponmasterMenu } from "./WeaponmasterHud.jsx";   // 히든 직업 Weapon Master 008(12월 11일 테스트 서버)
import { weaponmasterView } from "./game/weaponmasterJob.js";
import { kitsuneView } from "./game/kitsuneJob.js";   // 히든 직업 Kitsune 009(12월 12일 테스트 서버)
import { KITSUNE_NAME, KS_SLOTS, KS_SKILLS, KS_CLAW } from "./game/kitsuneData.js";
import { KitsuneBar } from "./KitsuneHud.jsx";
import RouteQuestPanel, { RouteQuestHud } from "./RouteQuestPanel.jsx";   // 히든 직업 012 · 013 · 014 획득 루트(12월 31일)
import { rtSpotNear, rtSpots, rtView } from "./game/rtQuest.js";
import { RT_STAGES, rtMap } from "./game/rtData.js";
import DancerQuestPanel from "./DancerQuestPanel.jsx";   // 무희 010 · 011 획득 루트 조사 창(12월 19일 테스트 서버)
import { dqSpotNear, dqView } from "./game/dancerQuest.js";
import SxQuestPanel from "./SxQuestPanel.jsx";   // 총사 2차 각성 「사라진 부대」 기지 조사 창(12월 21일)
import { sxSpotNear, sxqView } from "./game/sxQuest.js";
import { SX_ACTS, SX_RANGE, SX_YARD } from "./game/sxQuestData.js";
import { sxView, sxGrowView } from "./game/sxJob.js";
import { kit as SP_KIT } from "./game/specialist.js";
import { SpecialistBar } from "./SpecialistBar.jsx";
import { DQ_STAGES, DQ_ACTS } from "./game/dancerQuestData.js";
import { dancerView } from "./game/dancerJob.js";
import { DancerBar } from "./DancerHud.jsx";
import { CheckmaterBar } from "./CheckmaterHud.jsx";   // 히든 직업 CHECKMATER 012(12월 29일 실제 게임 — 관리자 명령어로만)
import { checkmaterView, checkmaterBlind } from "./game/checkmaterJob.js";
import { checkmaterIconStyle } from "./game/checkmaterArt.js";
import { CHECKMATER_NAME, CK_SLOTS, CK_SKILLS, CK_TAP } from "./game/checkmaterData.js";
import { WukongBar } from "./WukongHud.jsx";   // 히든 직업 WUKONG 013(12월 30일 실제 게임 — 관리자 명령어로만)
import { wukongView } from "./game/wukongJob.js";
import { wukongIconStyle } from "./game/wukongArt.js";
import { WUKONG_NAME, WK_SLOTS, WK_SKILLS, WK_BASIC } from "./game/wukongData.js";
import { BlackdragonBar } from "./BlackdragonHud.jsx";   // 히든 직업 BLACK DRAGON 014(12월 31일 실제 게임 — 관리자 명령어로만)
import { blackdragonView } from "./game/blackdragonJob.js";
import { blackdragonIconStyle } from "./game/blackdragonArt.js";
import { BLACKDRAGON_NAME, BD_SLOTS, BD_SKILLS, BD_BASIC } from "./game/blackdragonData.js";
import { dancerIconStyle } from "./game/dancerArt.js";   // 무희 스킬 설명 창 아이콘(12월 19일)
import { FLAME_ID, FROST_ID, FLAME_NAME, FROST_NAME, dcKeys, FL_SLOTS, FR_SLOTS, FR_TEMP_ACTS, DC_WEAPON_ACT2 } from "./game/dancerData.js";
import { WEAPONMASTER_NAME, WM_KEYS, WM_MENU_ACT, WM_KEY_HIDDEN } from "./game/weaponmasterData.js";
import { necroView } from "./game/necroJob.js";   // 히든 직업 Necromancer 004(11월 20일 실제 게임에 이음)
import { NECRO_NAME, NC_SLOTS, NC_SKILLS, NC_SCYTHE } from "./game/necroData.js";
import { NecroBar } from "./NecroHud.jsx";
import NecroRosterPanel, { NecroNamer } from "./NecroRosterPanel.jsx";
import { bloodHud, BloodBar, BloodButtons, BloodStat, SkillIco } from "./BloodHud.jsx";
import { POTION_ICON_SHEET, POTION_ICONS, potionIconOf, iconStyle, SKILL_ICON_SHEET, SKILL_ICONS, JOB_ICON_SHEET, JOB_ICONS } from "./game/skillIconData.js";   // 스킬 · 물약 아이콘 칸(11월 15일)   // 히든 직업 BLOOD-001(11월 14일)
import { canvasToWorld, pickNpc, npcStopPoint, MV_UI, loadMoveMode, saveMoveMode, effectiveMoveMode, moveKeysOn, mouseMoveOn as isMouseMode, moveSwitchTasks } from "./game/mouseMove.js";
import { nearShop, extraStat, SHOP_BY_ID, POTION_BY_ID, duelPotionOk } from "./game/shop.js";
import { herbNear, duelSupply } from "./game/alchemy.js";
import { giftNear } from "./game/santaGiftArt.js";   // 산타 선물 상자(테스트 서버)
import { SANTA_GIFT } from "./game/santaGiftData.js";
import { giftView, giftNextAt } from "./game/santaGift.js";
import { HERBS_BY_MAP, GATHER, gatherN } from "./game/alchemyData.js";
import { POTION } from "./game/shopData.js";
import { WEAPON_SKILLS } from "./game/skillData.js";
import { TRAIN, TRAIN_TOGGLES, TRIAL } from "./game/trainData.js";
import { TEST_TOGGLES } from "./game/testData.js";
import { TEST_MODE } from "./net/testMode.js";
import { PLAZA_NEW, PLAZA_PIXEL, PLAZA_ZONE, plazaZone } from "./game/plazaLayout.js";
import { SCREEN_FX, setScreenFx } from "./game/screenFx.js";
import { plazaSnow, setPlazaSnow } from "./game/plazaPixelArt.js";
const HUD2_ZOOM = 0.88;   // 새 화면 구성의 카메라 배율(1 = 예전, 작을수록 넓게 보인다)
const TEST_SPOTS = TEST_MODE ? testSpots() : [];   // 테스트 도구 창의 장소 이동 묶음
// 최고 레벨 · 스탯 상한 — 테스트 모드(?test)는 800~1200 사냥터와 함께 1200(highData.js HIGH), 일반 주소는 지금 값
const LV_MAX = lvCap({ high: TEST_MODE }), STAT_MAX = statCap({ high: TEST_MODE });

// 무기 스킬 칸 — 낀 전설 무기의 스킬 이름 · 대기 · 쌓인 것
function weaponHud(me) {
  const sp = heldSpecial(me), W = WEAPON_SKILLS[sp];
  if (!W) return null;
  const w = me.ws || {}, c = w.cmb, jb = me.jb || {};
  // 연계 중이면 다음 입력을 알려 준다(단계는 rpg.js w.cmb)
  const worldCast = w.world?.cast;
  const next = w.storm?.id === "azure_dual" && w.storm.phase === "charge" ? "충전 중 · 놓으면 돌진" : worldCast ? `시전 중 ${worldCast.index}/${WEAPON_SKILLS[worldCast.id]?.skill.hits || 1}` : !c ? ""
    : sp === "shadow" ? (c.st === 1 ? `연격 ${Math.ceil(c.t)}초` : "")
    : sp === "holy" ? (c.st === 1 ? "반격 자세" : c.st === 2 ? "X 내려치기 · 평타 밀기" : "")
    : sp === "star_bow" ? (c.st === 1 ? "조준 중 ▶" : "")
    : sp === "lava_bow" ? (c.st === 2 ? "관통 ▶" : "")
    : sp === "gold_bow" ? (c.st === 2 ? "전진 ▶" : c.st === 3 ? "부채꼴 ▶" : "")
    : sp === "galaxy_staff" ? (c.st === 2 ? "균열 ▶" : "") : "";
  const stack = next || (sp === "flame" ? `불똥 ${w.emb || 0}`
    : sp === "star" ? `별빛 ${w.star || 0}`
    : sp === "thunder_staff" ? `전류 ${w.zap || 0}/${W.passive.max}`
    : sp === "holy_staff" ? `보호막 ${me.max ? Math.round(((jb.sh || 0) / me.max) * 100) : 0}%`
    : sp === "lava_bow" ? `표식 ${w.mark || 0}/${W.passive.max}`
    : sp === "star_bow" ? `조준 ${w.aim || 0}/${W.passive.max}`
    : W.passive?.name || (sp === "azure_dual" ? "누르고 충전 · 놓아서 발동" : W.role));
  return { name: W.name, cd: w.wcd || 0, max: W.skill.cd, stack };
}
// 전직 스킬 칸 — 1차 전직을 마친 사람과 시험 동안 스킬을 쓰는 사람(마도사 시험). 쌓인 패시브를 작은 글자로
function advHud(me) {
  const q = !me.advClass && me.advQ && ADV_BY_ID[me.advQ.c];
  if (q && q.trial.skill && q.job === me.job) return { id: q.id, name: q.active.name, cd: (me.as && me.as.cd) || 0, max: q.active.cd, stack: `시험 · ${trialText(q, me.advQ)}` };
  const c = ADV_BY_ID[me.advClass];
  if (!c || c.job !== me.job) return null;
  const a = me.as || {}, P = c.passive, mlv = masteryLv(me.advM);
  // 전투 특성(숙련도 2단계부터) — 준비 · 지속 · 대기를 짧게
  const trait = mlv < 2 ? "" : c.id === "marksman" && a.pr ? "정밀 사격 준비"
    : c.id === "gunner" && a.mvT > 0 ? `기동 사격 ${Math.ceil(a.mvT)}초`
    : c.id === "archmage" && a.rs > 0 ? `공명 ${a.rs}/${ADV_TRAITS.archmage.max}`
    : a.tcd > 0 ? `${ADV_TRAITS[c.id].name} ${Math.ceil(a.tcd)}초` : "";
  const stack0 = c.id === "gladiator" ? `투지 ${a.st || 0}/${P.max}`
    : c.id === "knight" ? (a.gT > 0 ? `방어 ${Math.ceil(a.gT)}초` : P.name)
    : c.id === "marksman" ? (a.ex ? "약점 노출" : `포착 ${a.st || 0}/${P.need}`)
    : c.id === "gunner" ? `탄도 ${a.st || 0}/${P.max} · ${a.rl > 0 ? `장전 ${a.rl.toFixed(1)}초` : `탄 ${a.ammo >= 0 ? a.ammo : c.reload.mag}/${c.reload.mag}`}`
    : c.id === "assassin" ? (a.ut > 0 ? "지정 불가" : a.rush > 0 ? `질주 ${Math.ceil(a.rush)}초` : P.name)
    : c.id === "elf" ? (a.wdT > 0 ? `바람 걸음 ${Math.ceil(a.wdT)}초` : P.name)
    : c.id === "archmage" ? `마력 ${a.st || 0}/${P.max}`
    : c.id === "healer" ? `${me.healMode ? "치유 평타" : "공격 평타"}${a.blT > 0 ? ` · 축복 ${Math.ceil(a.blT)}초` : ""}`
    : a.sps && a.sps.length ? `정령 ${a.sps.length}/${c.active.max} · ${Math.ceil(Math.max(...a.sps.map((sp) => sp.t)))}초` : P.name;
  const stack = trait ? `${stack0} · ${trait}` : stack0;
  const U = c.ultimate, ult = U ? { name: U.name, cd: a.ucd || 0, max: U.cd, stack: a.gi && a.gi.t > 0 ? (a.gi.pet ? "펫 · 광장" : `체력 ${Math.round((a.gi.hp / a.gi.mhp) * 100)}% · ${Math.ceil(a.gi.t)}초`) : `${U.life}초 · 피해 ${Math.round(U.share * 100)}% 대신 맞음` } : undefined;   // 소환술사 궁극기 칸
  return { id: c.id, name: c.active.name, cd: a.cd || 0, max: c.active.cd, stack, heal: c.id === "healer" ? !!me.healMode : undefined, ult };
}
import { XMAS_TITLE_PRICE, isXmasWeapon } from "./game/xmasGearData.js";
import { XMAS_SHOW } from "./game/xmasLive.js";   // 크리스마스 이벤트 스위치
import { TITLES, NEED_NAME, PARTY, CHAT, TITLE_UP, titleUp, titleUpText, titleUpSum } from "./game/socialData.js";
import { EMOJI, EMOJI_TOKEN, emojiParts } from "./game/emojiData.js";
import { ONYX, oxOf } from "./game/onyxData.js";            // 황금 진열장 상점 재화(11월 27일)
import { REQ_BY_NPC, REQ_NPCS, REQUESTS, REQ_SHOW, QUEST_AREAS, QUEST_MASTER } from "./game/requestData.js";
import { MAT_BY_ID, DROPS, DROP_ROLL, GIFT } from "./game/itemData.js";
import { DUNGEON, DUNGEONS, DG_BY_ID, DG_GROUPS } from "./game/dungeonData.js";
import { ARMOR_SLOTS, ARMOR_GRADES } from "./game/armorData.js";
import { UPDATES, RPG_NOTICE } from "./game/updates.js";
import { keyLayout, offCount, activeActs, keyOrder } from "./game/keyScope.js";
import { KEY_ACTIONS, KEY_SLOTS, loadKeys, saveKeys, defaultKeys, bindKey, clearKey, keyMap, keyLabel, keyOf, mouseCode, frostKeys } from "./game/keys.js";
import { ShopPanel, OnyxIcon, Tabs } from "./ShopPanel.jsx";
import { BagPanel } from "./BagPanel.jsx";
import LootPanel from "./LootPanel.jsx";                     // 보스 보상 「아이템 획득」 창(11월 27일)
import { OX_DAILY } from "./game/onyxData.js";
import { oxDayView, whyOxDaily } from "./game/onyxSource.js";   // 일일 의뢰 오닉스(11월 27일)
import RpgAccount from "./RpgAccount.jsx";
import JobTrial from "./JobTrial.jsx";
import { GUIDE, guideStat } from "./game/guideData.js";
import useGuide from "./useGuide.js";
import { GuideCard, GuideTip, GuideTalk } from "./GuidePanel.jsx";
import { drawGuideArrow } from "./game/guideArt.js";
import { tickWbIntro, drawWbIntroHud, resetWbIntro } from "./game/worldBossIntro.js";
import { tickBwIntro, drawBwIntroHud, stopBwIntro, bwIntroOn } from "./game/leviBwIntro.js";
import InquiryPanel from "./InquiryPanel.jsx";
import { compareBuild, BUILD } from "./net/version.js";
import { adminRedeem, joinAdminLink } from "./net/admin.js";
import { cloudQueue, cloudFlush, cloudStart, deleteRemote, errText, honorTop, honorWeekTop } from "./net/rpgSave.js";
import { HONOR_WEEK, honorWeekReward, myWeekHonor, heroWeekHonor } from "./game/honorData.js";   // 총 명예 · 주간 명예(11월 30일)
import { drawRpg, setLowFx, setNoShake, fxLoaded, frameMs } from "./game/rpgArt.js";
import { newDuelRes, stepDuelRes } from "./game/duelRes.js";
import { perfDraw, perfFrame } from "./game/perfProbe.js";
import { MAP_LOAD, watchImages, loadStart, loadStep } from "./game/mapLoad.js";
import { loadInfo, loadArt, randomTip, LOAD_ART_ALL } from "./game/loadScreen.js";
import { ghostStep } from "./game/bossBar.js";
import sfx from "./game/sfx.js";
import { HomeIcon, Coin } from "./ui/icons.jsx";
import { useTouch } from "./ui/touch.js";

/* 스킬 · 물약 칸 오른쪽 판(11월 14일) — 판(최대 1040) + 오른쪽 판(260) + 여백이 들어가는 넓은 화면 · 마우스 기기에서만 연다.
   좁은 화면 · 터치는 예전처럼 판 안 아래(rpg-skillbar · rpg-potbar)에 둔다 */
const SIDE_MQ = "(min-width: 1380px) and (min-height: 640px)";
const JobIco = ({ id }) => <b className="rpg-ico" style={iconStyle(JOB_ICON_SHEET, JOB_ICONS[id])} aria-hidden="true" />;   // 일반 직업 · 전직 스킬 아이콘(11월 21일)
function useSidePanel(touch) {
  const q = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(SIDE_MQ).matches;
  const [on, setOn] = useState(q);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const m = window.matchMedia(SIDE_MQ), f = () => setOn(m.matches);
    m.addEventListener?.("change", f); f();
    return () => m.removeEventListener?.("change", f);
  }, []);
  return on && !touch;
}
import { blocks, BLOCK } from "./game/block.js";
const BLOCK_PEND_MS = 4000;   // 차단 단추를 누른 뒤 서버 답을 기다리며 바뀐 모습을 지키는 시간
import { DUEL_COLORS, duelEndless, duelSide, duelZoneK, voteOf, roomOf, roomWhy } from "./game/duel.js";
// 결투 시간 — 5분이 되어 분:초로 보인다(12월 5일)
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

// 실시간 서버(Supabase 무료)는 프로젝트 전체에서 초당 메시지 100개가 한도다. 넘으면 모두의 연결을 끊는다.
// 메시지는 보낼 때 1개, 받는 사람마다 1개로 센다. 그래서 스냅샷 빈도를 서버 인원으로 나눈다
const SNAP_BUDGET = 48;    // 스냅샷에 쓰는 초당 메시지 수(보냄 + 받는 사람 수) — 나머지는 입력 · 대기실 몫
const SNAP_MAX = 10;       // 사람이 적을 때 초당 스냅샷
const SNAP_MIN = 3;        // 사람이 많아도 이만큼은 보낸다
const SNAP_MIN_SEATED = 2; // 앉은 사람이 이보다 적으면(혼자) 스냅샷을 보내지 않는다 — 실시간 한도(월 200만 통)를 아낀다
// 보내는 차례 번호 — Supabase 는 같은 사람이 보낸 메시지도 순서를 바꿔 전할 때가 있다(실측 25초에 5~15번).
// 받는 쪽은 번호가 더 작은 스냅샷 · 입력을 버려, 옛 위치로 당겨지지 않게 한다. 새로 고쳐도 줄지 않게 지금 시각에서 시작한다
let sendSeq = Date.now();
const nextSeq = () => ++sendSeq;
// 화면 오른쪽에 남은 시간을 띄우는 물약 효과 — h.bf 의 열쇠와 보이는 이름
const BUFF_SHOW = [["str", "힘의 물약"], ["int", "지혜의 물약"], ["crit", "집중의 물약"], ["spd", "이속 물약"], ["hide", "투명화"],
  ["xp", "경험치 물약"], ["cdmg", "치명타 피해 물약"], ["atk", "힘힘의 물약"], ["hpm", "최대 체력 물약"], ["cdr", "스킬 쿨 물약"], ["sight", "시야 물약"], ["rheal", "룬 물약 다시 마시기"], ["job", "직업의 물약"]];
const ARMOR_SHOW = [["cht", "신발 추격"], ["cri", "갑옷 위기 방어"], ["revCd", "부활 대기"]];
const fmtLeft = (t) => { const n = Math.ceil(t); return n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}` : `${n}초`; };   // 2:00 · 59초
// 스냅샷 한 통에 싣는 연출 수 · 밀려도 남겨 두는 수 — 여럿이 스킬을 몰아 쓰면 한 통에 60개를 넘어 연출이 늦게 보였다
const OUT_PER_SNAP = 120;
const OUT_KEEP = 240;
const RESEND_AFTER = 700;  // 방장이 내 입력을 이만큼(ms) 지나도 모르면 다시 보낸다 — 끊긴 사이 잃은 입력을 되살린다
const STEP_MAX = 0.05;     // 한 번에 돌리는 판정 시간(초)
const CATCH_UP = 0.25;     // 방장 화면이 잠깐 멈췄을 때 따라잡는 최대 시간(초)
// 연결 진단 칸 — every 초마다 새로 · 스냅샷은 window 초 동안 · 왕복은 마지막 keep 번 · ping 초마다 잰다
const NET_DIAG = { every: 1, window: 5, keep: 5, ping: 2 };
// 일반 접속에서는 숨긴다. 주소에 ?diag=1 을 명시한 진단 페이지에서만 켠다.
function diagOn() {
  try { return new URLSearchParams(location.search).get("diag") === "1"; }
  catch { return false; }
}
const GUEST_CATCH_UP = 1;  // 손님 화면이 따라잡는 최대 시간(초) — 이보다 길게 멈췄으면(탭을 내렸다 올림) 서버 위치로 맞춘다
const snapHz = (n) => Math.max(SNAP_MIN, Math.min(SNAP_MAX, SNAP_BUDGET / Math.max(1, n)));
// 키는 키 설정 창에서 바꾼다(src/game/keys.js). 산 스킬 칸 use1~4 는 SKILLS[].use.key 와 짝이다
const MOVE_ACTS = { up: "up", down: "down", left: "left", right: "right" };
// 맵을 불러오는 동안 막는 조작 — 걷기 · 공격 · 스킬 · 말 걸기. 놓기(빈 방향 · 끄기 · 취소 · 목적지 지우기)는 그대로 보낸다
const HOLD_WSK = new Set(["azure_dual", "blood_gun"]);   // 누르고 있는 동안 차징하는 무기 스킬 — 누름은 wcharge 로, 뗌도 wcharge 로 보낸다
// Gambler 002 — 빌려 쓰는 행동 키(gamblerData.js GM_SLOTS). 혈 행동 키와 겹치는 것은 이 직업일 때 먼저 잡는다
const GM_BY_ACT = Object.fromEntries(GM_SLOTS.map((q) => [q.act, q.s]));
// Engineer 003 — Gambler 002 처럼 기존 행동 키를 빌린다(engineerData.js EN_SLOTS)
const EN_BY_ACT = Object.fromEntries(EN_KEY_SLOTS.map((q) => [q.act, q.s]));
// Necromancer 004 — 같은 꼴로 기존 행동 키를 빌린다(necroData.js NC_SLOTS)
const NC_BY_ACT = Object.fromEntries(NC_SLOTS.map((q) => [q.act, q.s]));
// Illusionist 005 — 같은 꼴로 기존 행동 키를 빌린다(illusionData.js IL_SLOTS)
const IL_BY_ACT = Object.fromEntries(IL_SLOTS.map((q) => [q.act, q.s]));
// Wyvern Knight 006 — 같은 꼴로 기존 행동 키를 빌린다(wyvernData.js WY_SLOTS)
const WY_BY_ACT = Object.fromEntries(WY_SLOTS.map((q) => [q.act, q.s]));
// Leviathan 007 — 같은 꼴(leviathanData.js LV_SLOTS)
const LV_BY_ACT = Object.fromEntries(LV_SLOTS.map((q) => [q.act, q.s]));
// Weapon Master 008 — 슬롯 1~8 은 기존 행동 키(weaponmasterData.js WM_KEYS), 무기 메뉴는 전직 키
// Kitsune 009 — 기존 행동 키를 빌린다(kitsuneData.js KS_SLOTS, 연습장과 같다)
const CK_BY_ACT = Object.fromEntries(CK_SLOTS.map((q) => [q.act, q.s]));   // CHECKMATER 012 — 기존 행동 키를 빌린다
const WK_BY_ACT = Object.fromEntries(WK_SLOTS.map((q) => [q.act, q.s]));   // WUKONG 013 — 기존 행동 키를 빌린다
const WK_UP = new Set(["heavy", "form"]);                                   // 떼는 것도 보내는 기술 — 천근추 · 대소여의
const WK_AIM = new Set(["combo", "whirl", "chase", "counter", "pillar", "heavy", "sky"]);   // 쓰는 동안 포인터로 방향을 바꾸는 기술
const HR_BY_ACT = Object.fromEntries(BD_SLOTS.map((q) => [q.act, q.s]));   // BLACK DRAGON 014
const KS_BY_ACT = Object.fromEntries(KS_SLOTS.map((q) => [q.act, q.s]));
// 총사 2차 섬멸자 — 연습장과 같은 키(specialist.js kit). 평타는 그대로 fire
const SP_BY_ACT = Object.fromEntries(SP_KIT.slice(1).map((q) => [q.act, q.s]));
const SP_KEYS = { slots: SP_KIT.slice(1), skills: SP_KIT, fire: SP_KIT[0].name };   // 키 설정 창(keyScope.js) — 없으면 일반 총사 칸만 보여 전용 기술 키를 못 바꾼다
// 무희 010 · 011 — 연습장(Sandbox.jsx)과 같은 키 묶음. 011 체온 단계 키도 먼저 받는다
const FL_BY_ACT = { ...Object.fromEntries(FL_SLOTS.map((q) => [q.act, q.s])), [DC_WEAPON_ACT2]: "flWeapon" };
const FR_BY_ACT = { ...Object.fromEntries(FR_SLOTS.map((q) => [q.act, q.s])), [DC_WEAPON_ACT2]: "frWeapon" };
// Necromancer 004 획득 루트 시험 — 시험 기술 · 그림자 명령을 기존 행동 키에 잠시 얹는다(시험 밖에서는 원래 키)
const NQ_KEY_SKILL = { fire: "strike", dash: "dash", use1: "shield", use2: "decoy" };
const NQ_KEY_CMD = { use5: "call", skill: "gather", adv: "guard", wskill: "attack" };
// Illusionist 005 획득 루트 최종 시험 — 평타 키는 절단 카드, 나머지는 마술사 키 자리(illusionData.js IL_SLOTS)와 같다
const IQ_KEY_SKILL = { fire: "card", use1: "shuffle", use2: "slash", bSmash: "prison", bSword: "blink", use5: "fist", adv: "mirror", skill: "final" };
/* 지금 이 키를 쓰는 직업(keyScope.js who) — 키 설정 창과 키 판정이 같은 것을 본다(12월 28일 사용자 "루트 테스트에서 키 설정이 겹쳐").
   루트 시험 중에는 빌린 시험 기술이 먼저다. 안 쓰는 직업의 행동과 겹친 키는 여기서 갈린다 */
const trialKeys = (map, nameOf) => ({ slots: Object.entries(map).filter(([a]) => a !== "fire" && a !== "dash").map(([act, s]) => ({ act, s })),
  skills: Object.fromEntries(Object.values(map).map((s) => [s, { name: nameOf(s) }])), fire: map.fire ? nameOf(map.fire) : "" });
const NQ_TRIAL_KEYS = trialKeys(NQ_KEY_SKILL, (s) => NQ_SKILLS[s].name), NQ_TRIAL_CMD_KEYS = trialKeys({ ...NQ_KEY_SKILL, ...NQ_KEY_CMD }, (s) => NQ_SKILLS[s].name);
const IQ_TRIAL_KEYS = trialKeys(IQ_KEY_SKILL, (s) => (s === "card" ? IL_CARD.name : IL_SKILLS[s].name));
const WQ_TRIAL_KEYS = { slots: [], skills: {}, fire: "시련 일격" }, LQ_TRIAL_KEYS = { slots: [{ act: "use5", s: "R" }], skills: { R: { name: "고래의 도약" } }, fire: "" };
function keyWhoOf(h) {
  if (!h) return null;
  const adv = ADV_BY_ID[h.advClass], nt = nqView(h)?.tr;
  const trial = lqView(h)?.tr ? LQ_TRIAL_KEYS : wqView(h)?.tr ? WQ_TRIAL_KEYS : iqView(h)?.tr ? IQ_TRIAL_KEYS : nt ? (NQ_TRIALS[nt.id]?.cmd ? NQ_TRIAL_CMD_KEYS : NQ_TRIAL_KEYS) : null;
  return { blood: !!bloodView(h), gambler: !!gamblerView(h), adv: adv && adv.job === h.job ? adv.id : "", hidden: trial || (dancerView(h) ? dcKeys(dancerView(h).job) : engineerView(h) ? { slots: EN_KEY_SLOTS, skills: EN_KEY_SKILLS, fire: EN_PULSE.name } : necroView(h) ? { slots: NC_SLOTS, skills: NC_SKILLS, fire: NC_SCYTHE.name } : illusionView(h) ? { slots: IL_SLOTS, skills: IL_SKILLS, fire: IL_CARD.name } : wyvernView(h) ? WY_KEYS : kitsuneView(h) ? { slots: KS_SLOTS, skills: KS_SKILLS, fire: KS_CLAW.name } : weaponmasterView(h) ? WM_KEY_HIDDEN : leviathanView(h) ? { slots: LV_SLOTS, skills: LV_SKILLS, fire: LV_SLASH.name } : checkmaterView(h) ? { slots: CK_SLOTS, skills: CK_SKILLS, fire: CK_TAP.name } : wukongView(h) ? { slots: WK_SLOTS, skills: WK_SKILLS, fire: WK_BASIC.name } : blackdragonView(h) ? { slots: BD_SLOTS, skills: BD_SKILLS, fire: BD_BASIC.name } : sxView(h) ? SP_KEYS : undefined) };
}
const EQ_COOL_R = 130;   // 최종 시험 냉각 장치 — 이만큼 가까우면 말 걸기 키로 돌린다(engineerQuest.js trialCool 과 같은 값)
const LOAD_BLOCK = new Set(["hold", "mv", "fire", "dash", "use", "skill", "wskill", "wcharge", "adv", "talk", "herb", "blood", "hidden"]);
const loadBlocks = (kind, dir) => LOAD_BLOCK.has(kind) && !(kind === "hold" && !(dir && dir.length))
  && dir !== false && dir !== "cancel" && !(kind === "mv" && dir && dir.stop);
const BIND_EAT_MS = 80;       // 키 설정에서 마우스 버튼을 넣은 뒤 뒤따르는 클릭 · 오른쪽 메뉴를 막는 시간(ms) — 짧게 둬 다음 칸 클릭을 먹지 않는다
const TOUCH_MOUSE_MS = 800;   // 터치 뒤 이만큼(ms)은 브라우저가 흉내 내는 마우스 클릭을 키 설정 버튼으로 세지 않는다
const AUTO_KEY = "flg:rpgAuto";
const PVP_KEY = "flg:rpgPvp";
const LOWFX_KEY = "flg:rpgLowFx";   // 연출 줄이기 — 느린 기기에서 남의 연출을 더 덜고 내 연출 알갱이도 줄인다(rpgArt.js CROWD.low)
// 화면 칸(체력 · 버튼 · 창)을 다시 그리는 간격(ms) — 예전엔 5프레임마다(초당 12번) 그려 사람이 많을 때 손님 기기가 무거웠다
const HUD_MS = 160;
const HUD_MS_LOAD = 320;   // 화면이 무거워 연출을 덜어내는 중에는 숫자 칸을 느리게 갱신한다 — 칸을 다시 그리는 비용을 아낀다(그림 · 판정은 그대로)
const GEAR_KEY = "flg:rpgHideGear";   // 장비 외형 숨기기 — 비트 묶음(rpg.js HIDE_GEAR), 처음엔 0(모두 보이기)
const UI_KEY = "flg:rpgUi";   // 화면 구성 — "old" 면 예전 화면, 그 밖에는 새 화면(처음엔 새 화면)
const NOTICE_KEY = "flg:rpgNotice";   // 이 기기에서 마지막으로 본 업데이트 공지 id(updates.js RPG_NOTICE)
// 자동 평타 설정은 이 기기에 남긴다 — 처음엔 켜져 있다
function loadAuto() {
  try { return localStorage.getItem(AUTO_KEY) !== "0"; } catch { return true; }
}
// 사냥터 PvP 설정도 이 기기에 남긴다 — 처음엔 꺼져 있다
function loadLowFx() {
  try { return localStorage.getItem(LOWFX_KEY) === "1"; } catch { return false; }
}
function loadHideGear() {
  try { return (Number(localStorage.getItem(GEAR_KEY)) || 0) & (HIDE_GEAR.weapon | HIDE_GEAR.armor); } catch { return 0; }
}
function loadPvp() {
  try { return localStorage.getItem(PVP_KEY) === "1"; } catch { return false; }
}
// 광장 의뢰 한 줄 — 무엇을 · 얼마나 했는지 · 보상
const reqTitle = (q) => (q.kind === "hunt" ? `${MOB[q.mob].name}${q.area ? q.boss ? " 보스" : " 일반 몬스터" : ""} ${q.n}마리 잡기` : `${MAT_BY_ID[q.mat].name} ${q.n}개 가져오기`);
const reqProg = (q, r, h) => (q.kind === "hunt"
  ? `${Math.min(r.n, q.n)}/${q.n}마리`
  : `가진 수 ${Math.min((h.bag.m && h.bag.m[q.mat]) || 0, q.n)}/${q.n}`);
// 의뢰 경험치 보상 문구 — 최고 레벨은 경험치를 받지 못하니 그렇게 적는다
const reqXpText = (q, lv, coinOnly=!q.area && lv>q.lv) => !q.xp || (coinOnly && !q.area) ? ""
  : lv >= LV_MAX ? "최고 레벨이라 경험치 없음" : `경험치 ${requestXp(q, lv).toLocaleString("ko-KR")}`;
const reqPay = (q, lv, coinOnly=!q.area && lv>q.lv) => [q.coin ? `${q.coin.toLocaleString("ko-KR")}코인` : "", reqXpText(q, lv, coinOnly),
  ...Object.entries(coinOnly?{}:(q.mats || {})).map(([id, n]) => `${MAT_BY_ID[id].name} ${n}`)].filter(Boolean).join(" · ");
// 받침에 맞는 조사 — "하늘로" · "바람으로"
function ro(word) {
  const c = word.charCodeAt(word.length - 1) - 0xac00;
  if (c < 0 || c > 11171) return "로";
  const jong = c % 28;
  return jong === 0 || jong === 8 ? "로" : "으로";
}
const VIEWS = [["front", "앞"], ["side", "옆"], ["back", "뒤"], ["turn", "사선"]];

/* ── 캐릭터 만들기 — 이름 · 코드를 정하고, 직업 · 성별(마법사는 원소도)을 고른 뒤 광장으로 ──────────
   11월 1일 — 원소 칸은 처음엔 없고 마법사를 고를 때만 나온다. 검사 · 궁수는 원소가 없다(rpg.js ELEM_JOBS).
   이름 · 코드는 01 칸(RpgAccount)에서 정하고 서버에 만든다. 직업 · 원소 · 성별은 처음 게임을 시작할 때 한 번 더 묻고 굳힌다.
   이름 · 직업 · 원소 · 성별은 바꿀 수 없다. 이 기기와 서버에 남아, 다른 기기에서도 이름 + 코드로 이어 한다.
   room 이 있으면(코드로 들어온 방) 방 코드와 인원을 함께 보여 준다. */
export function RpgSetup({ room, onStart, onLeave, error }) {
  const [char, setChar] = useState(() => loadChar());
  const [job, setJob] = useState(() => (char && char.picked ? char.job : null));
  const [elem, setElem] = useState(() => (char && char.picked ? char.elem : null));
  const [gender, setGender] = useState(() => (char && char.picked ? char.gender : null));
  const [copied, setCopied] = useState("");
  const [sure, setSure] = useState(false);           // 직업 · 원소 · 성별을 굳히기 전에 한 번 더 묻는다
  const [lookErr, setLookErr] = useState("");
  const [del, setDel] = useState(false);             // 캐릭터 삭제 — 이름을 똑같이 적어야 지운다
  const [delName, setDelName] = useState("");
  const [delErr, setDelErr] = useState("");
  const [trying, setTrying] = useState(false);       // 직업 체험 — 고르기 전에 훈련장에서 한 판(JobTrial.jsx)

  const named = !!char;
  const admin = named && char.admin;                  // 관리자 캐릭터 — 직업 · 원소 · 성별을 언제든 바꾼다
  const fixed = named && char.picked && !admin;       // 직업 · 원소 · 성별까지 정해 두었다
  const look = { name: char ? char.name : "", job: job || "warrior", elem: elemFor(job || "warrior", elem), gender: gender || "m" };
  // 미리 보기 — 게임 안과 같은 길(advArtPath → heroArtPath). 히든 직업 · 입은 스킨 · 전직은 가방에서 읽는다(관리자 스킨은 직업 고르기를 가리니 뺀다)
  const view = char && char.picked ? { ...look, bag: char.bag, advClass: char.advClass, advM: char.advM } : look;
  const artOf = (v) => advArtPath(view, v) || heroArtPath(view, v);
  const hid = hiddenOf(view);
  const needElem = !!job && hasElem(job);             // 원소는 마법사만 고른다(11월 1일) — 검사 · 궁수는 원소 칸이 없다
  const picked = !!job && (!needElem || !!elem) && !!gender;
  const ready = named && picked && !(room && room.full);
  const el = needElem && elem ? ELEM_BY_ID[elem] : null;

  // 01 칸에서 캐릭터가 바뀌었다(새로 만듦 · 서버에서 불러옴 · 코드를 정함)
  const applyChar = (c) => {
    setChar(c);
    setJob(c && c.picked ? c.job : null); setElem(c && c.picked ? c.elem : null); setGender(c && c.picked ? c.gender : null);
    setSure(false); setLookErr("");
  };
  const start = () => {
    if (!ready) return;
    const l = cleanLook(fixed ? char : { name: char.name, job, elem: needElem ? elem : "none", gender });
    if (!l) return;
    if (!fixed && !sure && !admin && !TEST_MODE) return setSure(true);
    if (!fixed && !TEST_MODE) {                    // 테스트 모드는 고른 모습을 남기지 않는다(이번 접속에만 쓴다)
      if (!saveLook(l)) return setLookErr("저장하지 못했습니다. 다시 시도해 주세요.");
      const c = loadChar();
      setChar(c);
      cloudQueue(c.name, c.tok, charRecord());     // 고른 모습을 서버에도 바로 남긴다
      cloudFlush();
    }
    onStart(l);
  };
  const closeDel = () => { setDel(false); setDelName(""); setDelErr(""); };
  const [delBusy, setDelBusy] = useState(false);
  const remove = async () => {
    if (!char || delName !== char.name || delBusy) return;
    if (TEST_MODE) return setDelErr("테스트 모드에서는 지울 수 없습니다. 일반 주소에서 해 주세요.");
    // 서버에도 있으면 서버부터 지운다. 다른 기기에 밀려 입장권이 없으면 이 기기 기록만 지운다
    if (char.linked && char.tok) {
      setDelBusy(true);
      const r = await deleteRemote(char.name, char.tok);
      setDelBusy(false);
      if (!r.ok && r.err !== "token") return setDelErr(`서버에서 지우지 못했습니다. ${errText(r)}`);
    }
    if (!deleteChar()) return setDelErr("지우지 못했습니다. 다시 시도해 주세요.");
    // 처음 들어온 것처럼 되돌린다
    applyChar(null);
    closeDel();
  };
  // 고른 것이 바뀌면 묻던 것은 거둔다
  const choose = (set) => (v) => { set(v); setSure(false); setLookErr(""); };
  const lookText = [hid ? hiddenName(hid) : job ? JOB_BY_ID[job].name : "직업", ...(needElem ? [el ? el.name : "원소"] : []), gender ? (gender === "f" ? "여" : "남") : "성별"].join(" · ");
  const fixedRow = (text) => (
    <div className="mk-name-fixed">
      <b>{text}</b>
      <span className="mk-lock">변경 불가</span>
    </div>
  );
  const copy = async (text, what) => {
    try { await navigator.clipboard.writeText(text); setCopied(what); setTimeout(() => setCopied(""), 1600); }
    catch { setCopied("fail"); }
  };

  return (
    <div className="page center-page">
      <div className="lobby mk">
        <div className="lobby-head">
          <div>
            <h1>{named ? "모험 준비" : "캐릭터 만들기"}</h1>
            <p className="tag">
              {admin
                ? "관리자 캐릭터는 직업 · 성별 · 마법사 원소를 언제든 바꿀 수 있습니다. 고른 뒤 게임 시작하기를 누르면 바뀐 모습으로 나갑니다."
                : fixed
                ? "저장된 캐릭터를 불러왔습니다. 게임 시작하기를 누르면 광장으로 나갑니다."
                : named
                  ? "직업과 성별을 고르고 광장으로 나가세요. 마법사는 원소도 고릅니다. 한 번 정하면 바꿀 수 없습니다."
                  : "이름과 숫자 5자리 코드를 먼저 정합니다. 그다음 직업과 성별을 고르면 광장으로 나갑니다. 마법사는 원소도 고릅니다. 다른 기기에서는 이름과 코드로 이어 합니다."}
            </p>
          </div>
          <div className="lobby-actions">
            <button className="btn-ghost" onClick={onLeave}>나가기</button>
          </div>
        </div>

        {room && (
          <div className="mk-room">
            <span className="mk-label">방 코드</span>
            <strong>{room.code}</strong>
            <span className="mk-room-n">{room.filled}/{RPG_SERVER_CAP}명</span>
            <button className="btn-ghost" onClick={() => copy(room.code, "code")}>{copied === "code" ? "복사됨" : "코드 복사"}</button>
            <button className="btn-ghost" onClick={() => copy(room.link, "link")}>{copied === "link" ? "복사됨" : "초대 링크 복사"}</button>
            {room.connecting && <span className="muted">연결하는 중…</span>}
            {room.full && <span className="err">정원이 찼습니다</span>}
            {room.error && <span className="err">{room.error}</span>}
          </div>
        )}

        {trying && (
          <JobTrial name={named ? char.name : ""} job0={job} elem0={elem} gender={gender}
            onPick={fixed ? null : (j, e) => { setJob(j); setElem(e); setSure(false); setLookErr(""); setTrying(false); }}
            onClose={() => setTrying(false)} />
        )}

        <div className="mk-body" style={trying ? { display: "none" } : undefined}>
          {/* 왼쪽 — 고른 모습 미리 보기 */}
          <div className="mk-preview" style={el ? { "--ec": el.light, "--ed": el.dark } : undefined}>
            <div className={`mk-stage ${job && gender ? "" : "blank"}`}>
              <img key={artOf("front")} src={artOf("front")} alt="" />
            </div>
            <div className="mk-views">
              {VIEWS.map(([v, label]) => (
                <span key={v} className="mk-view">
                  <img src={artOf(v)} alt="" />
                  <em>{label}</em>
                </span>
              ))}
            </div>
            <div className="mk-sum">
              <b>{named ? char.name : "이름 없음"}</b>
              <span>{lookText}</span>
              {named && <span className="mk-rec">Lv {char.lv} · 코인 {char.coins}</span>}
            </div>
          </div>

          {/* 오른쪽 — 차례대로 고른다 */}
          <div className="mk-steps">
            <section className="mk-step">
              <h2 className="mk-h">이름 · 코드</h2>
              <RpgAccount char={char} onChar={applyChar} />
            </section>

            {!fixed && (
              <section className="mk-step mk-try">
                <div>
                  <b>정하기 전에 한 판 해 보세요</b>
                  <span>직업은 바꿀 수 없습니다. 훈련장에서 {TRIAL.sec}초 동안 직접 쳐 보고 고르세요.</span>
                </div>
                <button type="button" className="btn-ghost" onClick={() => setTrying(true)}>직업 체험</button>
              </section>
            )}

            <fieldset className="mk-step" disabled={!named}>
              <h2 className="mk-h">직업</h2>
              {fixed ? fixedRow(hid ? hiddenName(hid) : `${JOB_BY_ID[job].name} · ${JOB_BY_ID[job].weapon}`) : (
              <div className="mk-jobs">
                {JOBS.map((j) => (
                  <button key={j.id} type="button" className={`mk-job ${job === j.id ? "on" : ""}`}
                    aria-pressed={job === j.id} onClick={() => choose(setJob)(j.id)}>
                    <span className="mk-job-img"><img src={heroArtPath({ job: j.id, gender: gender || "m" }, "front")} alt="" /></span>
                    <b>{j.name}</b>
                    <em>{j.weapon}</em>
                    <span className="mk-job-note">{j.note}</span>
                  </button>
                ))}
              </div>
              )}
              {fixed && <p className="mk-note">{hid ? `바탕 직업 ${JOB_BY_ID[job].name} · ${JOB_BY_ID[job].weapon}` : JOB_BY_ID[job].note}</p>}
            </fieldset>

            {needElem && (
            <fieldset className="mk-step" disabled={!named}>
              <h2 className="mk-h">원소</h2>
              {fixed ? fixedRow(el ? `${el.name} · ${el.tower}` : "원소 없음") : (
              <div className="mk-elems">
                {ELEMS.map((e) => (
                  <button key={e.id} type="button" className={`mk-elem ${elem === e.id ? "on" : ""}`}
                    style={{ "--ec": e.light, "--ed": e.dark }} aria-pressed={elem === e.id} onClick={() => choose(setElem)(e.id)}>
                    <span className="mk-dot" />
                    <b>{e.name}</b>
                    <em>{e.tower}</em>
                    <span className="mk-elem-note">평타가 {e.hit}</span>
                  </button>
                ))}
              </div>
              )}
              {el && job && (
                <p className="mk-note">
                  큰 기술 <b>{skillName({ job, elem })}</b> — 둘레 토끼를 크게 치고 {el.big}.
                </p>
              )}
              {fixed && <p className="mk-note">원소는 물약 상점의 원소 전환 물약으로 바꿀 수 있습니다.</p>}
            </fieldset>
            )}

            <fieldset className="mk-step" disabled={!named}>
              <h2 className="mk-h">성별</h2>
              {fixed ? fixedRow(gender === "f" ? "여" : "남") : (
              <div className="mk-genders">
                {GENDERS.map((gd) => (
                  <button key={gd.id} type="button" className={`mk-gender ${gender === gd.id ? "on" : ""}`}
                    aria-pressed={gender === gd.id} onClick={() => choose(setGender)(gd.id)}>
                    {gd.name}
                  </button>
                ))}
              </div>
              )}
            </fieldset>

            <div className="mk-go">
              {sure && !fixed ? (
                <div className="mk-confirm">
                  <p><b>{lookText}</b>{ro(gender === "f" ? "여" : "남")} 정하고 시작할까요?</p>
                  <p className="mk-warn">직업 · 성별은 변경 불가합니다. 정한 뒤에는 다시 바꿀 수 없습니다.{needElem ? " 원소는 원소 전환 물약으로만 바꿉니다." : ""}</p>
                  <div className="mk-row">
                    <button className="btn-main" disabled={!ready} onClick={start}>이대로 정하고 시작하기</button>
                    <button className="btn-ghost" onClick={() => setSure(false)}>다시 고르기</button>
                  </div>
                </div>
              ) : (
                <>
                  <button className="btn-main wide" disabled={!ready} onClick={start}>게임 시작하기</button>
                  {error && <p className="err">{error}</p>}
                  <p className={fixed || !(named && picked) ? "mk-note" : "mk-warn"}>
                    {!named ? "이름을 먼저 정해 주세요."
                      : admin && picked ? "관리자 — 누르면 고른 모습으로 광장으로 이동합니다. 다음에 다시 바꿀 수 있습니다."
                      : !picked ? (needElem ? "직업 · 원소 · 성별을 모두 고르면 시작할 수 있습니다. 한 번 정하면 바꿀 수 없습니다." : "직업과 성별을 고르면 시작할 수 있습니다. 마법사를 고르면 원소도 고릅니다.")
                        : fixed ? "누르면 광장으로 이동합니다."
                          : "누르면 한 번 더 묻습니다. 직업 · 성별은 변경 불가합니다."}
                  </p>
                </>
              )}
              {lookErr && <p className="err">{lookErr}</p>}
            </div>

            {named && (
              <div className="mk-del">
                {del ? (
                  <div className="mk-del-box" role="alertdialog" aria-labelledby="mk-del-q">
                    <p id="mk-del-q" className="mk-del-q">캐릭터를 삭제하시겠습니까?</p>
                    <p className="mk-note">
                      <b>{char.name}</b>의 이름 · 직업 · 성별과 Lv {char.lv} · 코인 {char.coins}이 모두 지워집니다.
                      {char.linked ? " 서버에 저장된 기록도 지워집니다." : ""} 되돌릴 수 없습니다. 지우려면 캐릭터 이름을 똑같이 적어 주세요.
                    </p>
                    <div className="mk-row">
                      <input
                        className="mk-input" value={delName} maxLength={NAME_MAX} placeholder={char.name}
                        aria-label="삭제할 캐릭터 이름" autoFocus
                        onChange={(e) => { setDelName(e.target.value); setDelErr(""); }}
                        onKeyDown={(e) => { if (e.key === "Enter") remove(); if (e.key === "Escape") closeDel(); }}
                      />
                      <button className="btn-danger" disabled={delName !== char.name || delBusy} onClick={remove}>{delBusy ? "지우는 중…" : "삭제"}</button>
                      <button className="btn-ghost" onClick={closeDel}>취소</button>
                    </div>
                    {delErr && <p className="err">{delErr}</p>}
                  </div>
                ) : (
                  <button className="btn-danger" onClick={() => setDel(true)}>캐릭터 삭제</button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── 광장과 사냥터 ─────────────────────────────────────── */
// 일일 의뢰 오닉스 칸(11월 27일) — 의뢰 · 퀘스트 창과 퀘스트 마스터 창이 함께 쓴다. 판정은 rpg.js rpgRequest op "oxd"
function OxDailyRows({ bag, act }) {
  const o = oxDayView(bag), T = OX_DAILY.tasks;
  const row = (i, name, em) => {
    const why = whyOxDaily(bag, i), got = why === "오늘 이미 받았습니다";
    return (
      <div key={i} className={`rpg-win-row ${got ? "locked" : !why ? "on" : ""}`}>
        <span className="rpg-stat-name"><b>{name}</b><em>{em}</em></span>
        {got ? <span className="rpg-win-tag">받음</span>
          : <button type="button" className="rpg-win-btn" disabled={!!why} title={why || undefined} onClick={() => act("req", { op: "oxd", i })}>받기</button>}
      </div>
    );
  };
  return (
    <>
      <p className="rpg-stat-rule ox-daily-head"><OnyxIcon />일일 의뢰 · 한국 시간 자정에 새로 셉니다. 오닉스는 전용 서버에서만 받습니다.</p>
      {T.map((t, i) => row(i, `일일 · ${t.name}`, `${t.note} · ${Math.min(o[t.id], t.need)}/${t.need} · 보상 오닉스 ${t.ox}개`))}
      {row(T.length, "일일 · 모두 완료", `세 의뢰를 모두 받으면 · 보상 오닉스 ${OX_DAILY.bonus}개`)}
    </>
  );
}

setGamblerShow(drawGamblerShow);
export default function RpgView({ room, isHost, hostId, seats, mySeat, code, onLeave, onHandoff, onKick, onRelook, servers, onMoveServer }) {
  const relookRef = useRef(onRelook);
  relookRef.current = onRelook;
  const pageRef = useRef(null);
  // 아이콘 칸 판 아래 설명 칸 — 마우스를 올린(또는 누른) 칸의 이름 · 부가 문구(비용 · 남은 시간)를 그 칸에서 그대로 옮겨 적는다
  const tipBox = useRef(null), tipBtn = useRef(null);
  const fillTip = useCallback(() => {
    const box = tipBox.current; if (!box) return;
    let b = tipBtn.current;
    if (b && !b.isConnected) b = tipBtn.current = null;
    if (!b) b = box.parentElement?.querySelector(".rpg-skillbar .rpg-skill");   // 아직 고른 칸이 없으면 첫 칸
    const sp = b && b.querySelector("span"), sm = sp && sp.querySelector("small");
    const name = sp ? (sp.firstChild?.textContent || "") : "", sub = sm ? sm.textContent : "";
    if (box.firstChild.textContent !== name) box.firstChild.textContent = name;
    if (box.lastChild.textContent !== sub) box.lastChild.textContent = sub;
    box.parentElement?.querySelectorAll(".rpg-skill.tip").forEach((x) => { if (x !== tipBtn.current) x.classList.remove("tip"); });
    if (tipBtn.current) tipBtn.current.classList.add("tip");
  }, []);
  useLayoutEffect(fillTip);
  const onSideOver = (e) => { const b = e.target.closest && e.target.closest(".rpg-skill"); if (b && b !== tipBtn.current) { tipBtn.current = b; fillTip(); } };
  const cvsRef = useRef(null);
  const skillPointer = useRef(null);
  const mouseHeld = useRef(new Map());              // 누르고 있는 마우스 버튼 → 행동(뗄 때 놓는다)
  const touchAt = useRef(-1e9);                     // 마지막 터치 — 터치 뒤 따라오는 흉내 클릭을 마우스 버튼으로 세지 않는다
  const bgsRef = useRef(null);
  const names = useMemo(() => seats.map((s) => s?.name || ""), [seats]);
  const myLook = seats[mySeat]?.hero || null;
  const [auto, setAuto] = useState(loadAuto);        // 자동 평타
  const autoRef = useRef(auto);
  const [pvp, setPvp] = useState(loadPvp);           // 사냥터 PvP
  const [lowFxOn, setLowFxOn] = useState(loadLowFx);   // 연출 줄이기
  useEffect(() => { setLowFx(lowFxOn); }, [lowFxOn]);
  const [screenFxOn, setScreenFxOn] = useState(SCREEN_FX.on);   // 화면 효과(셰이더) — 새 광장 그림 · 소품 · 구역 이름(screenFx.js)
  const toggleScreenFx = useCallback(() => setScreenFxOn((on) => { setScreenFx(!on); return !on; }), []);
  const [snowOn, setSnowOn] = useState(plazaSnow);   // 도트 광장의 눈(plazaPixelArt.js)
  const [shakeOn, setShakeOn] = useState(() => { try { return !TEST_MODE || localStorage.getItem("flg:rpgShake") !== "0"; } catch { return true; } });   // 화면 흔들림 — 솔로 아레나와 함께 시험 중이라 테스트 서버에서만 보인다
  useEffect(() => { setNoShake(!shakeOn); try { if (TEST_MODE) localStorage.setItem("flg:rpgShake", shakeOn ? "1" : "0"); } catch { /* 저장이 막혀 있으면 이번만 */ } }, [shakeOn]);
  const toggleLowFx = useCallback(() => setLowFxOn((on) => {
    try { localStorage.setItem(LOWFX_KEY, on ? "0" : "1"); } catch { /* 저장이 막혀 있으면 이번만 */ }
    return !on;
  }), []);
  const soloView = useCallback(() => { const g = G.current, h = g.heroes[mySeat]; return { h, pt: pointerSkillPt(h, g.cam, skillPointer.current), E: { MAPS, dist } }; }, [mySeat]);   // 수호전 공명석 놓을 자리(SoloArenaPanel)
  const pvpRef = useRef(pvp);
  const [hideGear, setHideGear] = useState(loadHideGear);   // 장비 외형 숨기기 — 무기 · 방어구 겉모습
  const hideGearRef = useRef(hideGear);
  const [moveChoice, setMoveChoice] = useState(() => loadMoveMode());   // 이동 방식 — 키보드(기본) 아니면 마우스(오른쪽 클릭 이동, 이동키는 꺼짐)
  // 스킬이 마우스 방향을 따라가기 — 켜면 스킬이 마우스 포인터 쪽으로 나가고, 크림슨 레퀴엠은 차징하는 동안 몸과 겨눔이 포인터를 따라간다. 이 기기에만 저장
  const [skillFollow, setSkillFollow] = useState(() => { try { return localStorage.getItem("flg:skillFollow") !== "0"; } catch { return true; } });
  const skillFollowRef = useRef(skillFollow);
  const slashSource = useRef(null);
  const chargeRef = useRef(false);                  // 크림슨 레퀴엠 차징 키를 누르고 있는 동안
  const lastWaim = useRef(null);
  useEffect(() => {
    skillFollowRef.current = skillFollow;
    try { localStorage.setItem("flg:skillFollow", skillFollow ? "1" : "0"); } catch { /* 저장이 막힌 브라우저 */ }
  }, [skillFollow]);
  const inRaceRef = useRef(false);                  // 지금 몹 레이스 트랙에 있는가 — 마우스 방식이어도 이동키를 듣는다
  const moveModeRef = useRef(moveChoice);           // 지금 쓰는 방식(터치 기기는 늘 키보드) — 키 · 마우스 처리기가 읽는다
  const winOpenRef = useRef(false);                 // 창이 열려 있다 — 마우스 이동을 무시한다
  const dragRef = useRef(null);                     // 오른쪽 버튼을 누른 채 끄는 중 { id, at 마지막 전송 ms, x, y 마지막 보낸 점 }
  const lastMvRef = useRef(null);                   // 마지막으로 보낸 이동 { x, y, m, at } — 같은 점 재전송 방지 · 다시 보내기
  const talkRef = useRef(null);                     // NPC 앞으로 가는 중 { id, map, at } — 닿으면 말을 건다
  const actRef = useRef(null);
  const dirsRef = useRef([]);                       // 누르고 있는 방향
  const fireRef = useRef(false);                    // 스페이스를 누르고 있다
  const sentAt = useRef(0);                         // 손님이 방장에게 이동 · 평타 입력을 마지막으로 보낸 때
  // 이 탭이 들어온 캐릭터 이름 — 같은 브라우저의 다른 탭이 다른 캐릭터로 들어오면 이 기기의 기록(localStorage 하나)이 그 캐릭터로 바뀐다.
  // 그때 바뀐 기록을 방장에게 보내거나 내 이름으로 저장하면 두 캐릭터가 섞인다(남의 레벨 · 코인 · 관리자 표시가 옮겨 갔다). 이름이 다르면 멈춘다
  const selfName = useRef(null);
  if (selfName.current === null) selfName.current = (loadChar() || {}).name || "";
  const [mixed, setMixed] = useState(false);
  const ownChar = () => {
    const c = loadChar();
    if (c && selfName.current && c.name !== selfName.current) { setMixed(true); return null; }
    return c;
  };
  // 이 기기에 남아 있는 내 기록 — 방장에게 알릴 때마다 새로 읽는다(방장이 바뀌면 그동안 쌓인 것까지 보낸다)
  const myData = () => {
    const c = loadChar();
    if (c && selfName.current && c.name !== selfName.current) { setMixed(true); return null; }   // 다른 캐릭터의 기록 — 보내지 않는다
    const dest = G.current?.heroes[mySeat]?.dest;
    const extra = { auto: autoRef.current, pvp: pvpRef.current, hideGear: hideGearRef.current, hold: dirsRef.current.slice(), mv: dest ? { x: dest.x, y: dest.y, m: dest.map } : undefined };   // 가던 목적지도 — 방장이 바뀌어도 멈추지 않게
    return c ? { name: c.name, lv: c.lv, xp: c.xp, coins: c.coins, quest: c.quest, stats: c.stats, bag: c.bag, admin: c.admin,
      rec: c.rec, titles: c.titles, title: c.title, honor: c.honor, reqs: c.reqs, gift: c.gift, rs: c.rs, ts: c.ts, bf: c.bf,
      advClass: c.advClass, advQ: c.advQ, advM: c.advM, ...extra } : extra;
  };

  const G = useRef(null);
  if (!G.current) {
    const g = makeWorld();
    g.high = TEST_MODE;                             // 테스트 모드 — 800~1200 사냥터 문 · 워프를 보인다(판정은 전용 서버 테스트 방)
    g.mySeat = mySeat;g.wbServer=room?.code||code||"RPG1";
    if (isHost) g.out = [];
    else g.mobs = [];                               // 손님은 방장이 보낸 토끼만 그린다
    if (import.meta.env.DEV) window.__R = g;        // 개발 중 상태를 들여다보려고
    G.current = g;
  }

  // 자리가 바뀌면 — 방장은 세계에 세우거나 빼고, 손님은 겉모습만 맞춘다. 방장의 내 기록은 내가 바로 싣는다.
  // 손님이던 내가 방장을 이어받았으면 받은 세계를 그대로 판정 세계로 바꾼다(모두의 자리 · 몹이 그대로 이어진다)
  useEffect(() => {
    const g = G.current;
    g.mySeat = mySeat;
    if (!isHost) {
      g.out = null;                                 // 방장에서 물러났으면 이제 받은 것만 그린다
      return void rpgLooks(g, seats);
    }
    if (!g.out) rpgPromote(g);
    rpgSyncSeats(g, seats);
    if (g.heroes[mySeat] && !g.heroes[mySeat].loaded) rpgJoin(g, mySeat, myData());
  }, [isHost, seats, mySeat]); // eslint-disable-line react-hooks/exhaustive-deps

  const touch = useTouch();
  const side = useSidePanel(touch);                  // 넓은 화면이면 스킬 · 물약 칸을 판 오른쪽 판으로
  const hud2Ref = useRef(false);
  const [uiOld, setUiOld] = useState(() => { try { return localStorage.getItem(UI_KEY) === "old"; } catch { return false; } });   // 설정에서 옛 UI 를 고른 사람
  const chooseUi = (old) => { setUiOld(old); try { localStorage.setItem(UI_KEY, old ? "old" : "new"); } catch { /* 저장이 막힌 브라우저 */ } };
  const hud2 = side && !uiOld;                       // 새 화면 구성(11월 27일 사용자 수정안, 같은 날 모든 서버에 적용) — 판 아래 가운데 스킬 판 · 왼쪽 아래 막대 · 오른쪽 아래 창 단추. 좁은 화면 · 터치 · 옛 UI 는 예전 모습
  hud2Ref.current = hud2;
  if (G.current) G.current.zoomK = hud2 ? HUD2_ZOOM : 1;   // 카메라를 조금 뒤로 당긴다
  useEffect(() => {
    if (touch && pageRef.current) return stopGameSelection(pageRef.current);
  }, [touch]);
  const moveMode = effectiveMoveMode(moveChoice, touch);
  const mouseMoveOn = isMouseMode(moveMode);
  useEffect(() => { moveModeRef.current = moveMode; }, [moveMode]);
  const [hud, setHud] = useState(null);
  const guideRef = useRef(null);                    // 첫 모험 안내(useGuide.js) — 판 위 화살표가 가리킬 곳, 루프가 읽는다
  const guideGift = useRef(null);                   // 새 캐릭터는 업데이트 안내 대신 유안의 인사부터 — 선물 알림은 안내가 끝난 뒤에
  const [volume, setVolume] = useState(() => {
    const saved = Number(localStorage.getItem("flg:rpgVolume") ?? 60);
    return Number.isFinite(saved) ? Math.min(100, Math.max(0, saved)) : 60;
  });
  useEffect(() => {
    sfx.setLevel(volume / 100);
    localStorage.setItem("flg:rpgVolume", String(volume));
  }, [volume]);
  useEffect(() => {
    const stop = sfx.startRpgMusic();
    return () => { stop(); sfx.setLevel(1); };
  }, []);
  const [mute, setMute] = useState(() => sfx.isMuted());
  const [dropped, setDropped] = useState(false);
  const [toast, setToast] = useState(null);         // 맵을 옮기면 잠깐 이름을 띄운다
  const [mapLoad, setMapLoad] = useState(null);     // 맵 불러오기 가림막 — { name, p: 0~1, out: 걷히는 중 }
  const loadRef = useRef(null);                     // 가림막 상태(mapLoad.js) — 다 될 때까지 내 조작을 막는다
  const loadHoldRef = useRef(null);                 // 가림막이 뜰 때 누르고 있던 방향 · 공격을 놓는다
  // 서버 이동이 막혔다(가득 참) — 원래 서버로 돌아와 잠깐 알린다
  const srvNote = servers && servers.note;
  useEffect(() => {
    if (srvNote && Date.now() - srvNote.at < 10000) setToast({ name: srvNote.text, at: srvNote.at });
  }, [srvNote]);
  const [talk, setTalk] = useState(null);           // 사냥꾼의 말
  const [menu, setMenu] = useState(false);          // 레벨 칸의 ☰ 메뉴
  const [guildOpen,setGuildOpen]=useState(false);   // false · 'find' 길드 찾기 · 'hall' 여신 조각상 · 'raid' 토벌전 문 · 'duel' 결투 문 · 'custom' 커스텀 결투 · 'menu' ☰
  const guildDoorRef=useRef(null);
  const [statOpen, setStatOpen] = useState(false);  // 스탯 창
  const [statTab, setStatTab] = useState("stat");   // 스탯 창 탭 — stat · rune(12월 11일 룬)
  const [plan, setPlan] = useState(noStats);        // 스탯 창에서 적용하기 전에 올려 둔 포인트
  const [shopOpen, setShopOpen] = useState(null);   // 열어 둔 상점 id
  const [bagOpen, setBagOpen] = useState(false);    // 가방 창
  const [bagTab, setBagTab] = useState("weapon");     // 가방 창을 열 때 처음 보일 탭
  const [libOpen, setLibOpen] = useState(null);       // 에르덴 도서관 책장 화면 — 처음 탭(libraryBooks.js LIB_TABS)
  const [bookPick, setBookPick] = useState(null);     // 도서관 책장에서 열 때 처음 펼칠 책(patch · guide)
  const [note, setNote] = useState(null);           // 상점 결과 한 줄 — 내 것만
  const shopRef = useRef(null);                     // 루프가 보는 열린 상점
  const [titleOpen, setTitleOpen] = useState(false); // 칭호 창
  const [skOpen, setSkOpen] = useState(false);       // 스킬 설명 창(M)
  const [codexOpen, setCodexOpen] = useState(false); // 도감 · 업적 창
  const [partyOpen, setPartyOpen] = useState(false); // 파티 창
  const [keysOpen, setKeysOpen] = useState(false);   // 키 설정 창
  const [inqOpen, setInqOpen] = useState(false);     // 문의하기 창
  const [answeredAt, setAnsweredAt] = useState(0);   // 초대에 답한 때 — 방장 답이 올 때까지 초대 창을 숨긴다
  const [duelAt, setDuelAt] = useState(0);           // 결투 신청에 답한 때
  const [honorOpen, setHonorOpen] = useState(false); // 명예 순위 창
  const [questArea, setQuestArea] = useState("field");
  const [eventOpen, setEventOpen] = useState(false);
  const [fishing, dispatchFishing] = useReducer(fishingPreview, XMAS_SHOW, (test) => test ? makeFishingPreview() : null);
  const [fishingShop, setFishingShop] = useState(false);
  const fishingCast = useRef(null);
  const fishingClock = useRef(0);
  const getFishingTime = useCallback(() => fishingClock.current, []);
  useLayoutEffect(() => { fishingCast.current = fishing?.cast ?? null; }, [fishing?.cast]);
  const fishLine = useRef(0);   // 남에게 알린 찌 상태 — 0 없음 · 1 던짐 · 2 입질
  const [catchSeen, setCatchSeen] = useState(null);   // 방금 낚은 것을 크게 띄운다(IceFishingCatch) — 닫은 결과만 기억한다
  const fishingCatch = fishing?.result?.item && fishing.result !== catchSeen ? fishing.result.item : null;
  const fishingResult = fishing?.result;
  const endFishingCatch = useCallback(() => setCatchSeen(fishingResult), [fishingResult]);
  useEffect(() => {   // 낚싯대를 거두면(낚음 · 놓침 · 이동 · 나가기) 남의 화면에서도 찌를 지운다
    if (!fishing?.cast && fishLine.current) { fishLine.current = 0; act("train", { op: "iceFishing", line: 0 }); }
  }, [fishing?.cast]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {   // 낚아채기 결과를 판정에 — 낚았으면 { reel: 차례 }, 놓치거나 움직였으면 0. 넣는 것은 판정(iceFishing.js fishReel)
    if (fishingResult?.item) act("train", { op: "iceFishing", reel: fishingResult.q });
    else if (fishingResult) act("train", { op: "iceFishing", reel: 0 });
  }, [fishingResult]);   // eslint-disable-line react-hooks/exhaustive-deps
  // 미끼 · 바구니 · 기부 수는 판정 쪽 가방(bag.fs)에서 — 화면은 놀이 상태(찌 · 박자 · 결과)만 둔다(12월 13일 서버 판정)
  const fishFs = hud?.self?.bag?.fs;
  const fishView = fishing && { ...fishing, bait: hud?.self?.admin ? 999 : fishFs?.b || 0, basket: fishFs?.k || {}, donated: fishFs?.d || 0, star: !!hud?.self?.bag?.xt?.g };
  const fishSeen = useRef(0);   // 마지막으로 받은 던지기 차례(찌 h.fsh[3])
  const [reqOpen, setReqOpen] = useState(null);      // 열어 둔 의뢰 NPC id
  const [loot, setLoot] = useState(null);            // 「아이템 획득」 창 — 판정이 보낸 내 보상(rpg.js lootShow)
  const [questOpen, setQuestOpen] = useState(false); // 내 화면의 의뢰 · 퀘스트 목록 — NPC 곁에 가지 않아도 연다
  const [wbOpen,setWbOpen]=useState(false);
  const [dgOpen, setDgOpen] = useState(false);       // 던전 입장 창
  const [trainOpen, setTrainOpen] = useState(false); // 훈련 교관 창
  const [testOpen, setTestOpen] = useState(false);   // 테스트 모드(?test) 도구 창
  // 테스트 모드 이야기 연출 미리보기(11월 22일 사용자) — 진행 · 저장 · 서버와 상관없이 고른 장면을 이 화면에서만 재생한다
  const [storyPv, setStoryPv] = useState(null);       // { step, npc }
  const [pvCh, setPvCh] = useState(1);
  const [advOpen, setAdvOpen] = useState(false);     // 전직 교관 창(AdvPanel)
  const [deepOpen, setDeepOpen] = useState(false);   // 계몽의 문 창(DeepPanel)
  const [soloOpen, setSoloOpen] = useState(false);   // 솔로 아레나 경기 고르기 창(SoloArenaPanel)
  const [abyssOpen, setAbyssOpen] = useState(false); // 심연의 탑 창(AbyssPanel)
  const [acMine, setAcMine] = useState(false);       // 심연의 탑 — 가진 강화 카드 창
  const abyssRef = useRef(false);                    // 루프가 보는 열린 탑 창 — 입구에서 멀어지면 닫는다
  const [marketOpen, setMarketOpen] = useState(false); // 장터 게시판 창(MarketPanel)
  const [bbsOpen, setBbsOpen] = useState(false);       // 에르덴 마을 게시판 창(BoardPanel)
  const [villageOpen, setVillageOpen] = useState(null);
  const [eqOpen, setEqOpen] = useState(null);       // Engineer 003 획득 루트 조사 창 — 자리 id
  const duelOnRef = useRef(false);
  const eqWonRef = useRef(null);                    // 시험 통과를 이번 접속 중에 봤는지(null 은 아직 모름 — 접속하자마자 열지 않는다)
  const [nqQuitSure, setNqQuitSure] = useState(false);
  const [nqFold, setNqFold] = useState(false);   // 시험 표 접기 — 접으면 시험 체력만 보인다(시험 중 유지)   // 시험 포기 — 한 번 더 눌러야 포기
  const [wqOpen, setWqOpen] = useState(null);       // Wyvern Knight 006 획득 루트 조사 창 — 자리 id
  const [wmOpen, setWmOpen] = useState(false);       // Weapon Master 008 무기 메뉴
  const wmMenuRef = useRef(() => {});
  wmMenuRef.current = () => setWmOpen((o) => !o);
  const [wmqOpen, setWmqOpen] = useState(null);       // Weapon Master 008 획득 루트 조사 창 — 자리 id(습격 장면은 "amb")
  const [rtOpen, setRtOpen] = useState(null);       // 012 · 013 · 014 획득 루트 창 — 자리 id, 시험 뒷이야기는 "scene"
  const rtAck = useRef({ sc: -1, at: 0 });           // 방금 넘긴 뒷이야기 — 서버가 답하기 전에 다시 열리지 않게
  const [dqOpen, setDqOpen] = useState(null);       // 무희 010 · 011 획득 루트 조사 창 — 자리 id
  const [sxOpen, setSxOpen] = useState(null);       // 총사 2차 각성 기지 조사 창 — 자리 id
  const [kqOpen, setKqOpen] = useState(null);       // Kitsune 009 획득 루트 조사 창 — 자리 id(장면은 "ghost" · "won")
  const [lqOpen, setLqOpen] = useState(null);       // Leviathan 007 획득 루트 조사 창 — 자리 id
  const [iqOpen, setIqOpen] = useState(null);       // Illusionist 005 획득 루트 조사 창 — 자리 id
  const [nqOpen, setNqOpen] = useState(null);       // Necromancer 004 획득 루트 조사 창 — 자리 id
  const routeWinRef = useRef(false);                 // 키 처리(onKey)가 획득 루트 조사 창 · 장면 창이 열렸는지 본다
  const routeWin = !!(eqOpen || nqOpen || iqOpen || wqOpen || lqOpen || wmqOpen || kqOpen || dqOpen || rtOpen || sxOpen) || ["amb", "bye"].includes(hud?.wmqv?.sc?.k) || ["ghost", "won"].includes(hud?.kqv?.sc?.k);
  useEffect(() => { routeWinRef.current = routeWin; }, [routeWin]);
  const [ncOpen, setNcOpen] = useState(false);      // Necromancer 004 그림자 명부 창
  const [ncRename, setNcRename] = useState(null);   // 명부 창 「이름」 — 고칠 그림자
  const villageRef = useRef(null);
  useEffect(() => { villageRef.current = villageOpen; }, [villageOpen]);
  const [raceOpen, setRaceOpen] = useState(false);     // 몹 레이스 창(RacePanel)
  const raceGoRef = useRef(false);                   // 질주 버튼을 누르고 있는가 — 같은 것을 두 번 보내지 않는다
  const raceRef = useRef(false);                     // 루프가 보는 열린 레이스 창 — 관리인에게서 멀어지면 닫는다
  const dgRef = useRef(false);                       // 루프가 보는 열린 던전 창 — 관리인에게서 멀어지면 닫는다
  const bbsRef = useRef(false);                      // 루프가 보는 열린 마을 게시판 창 — 멀어지면 닫는다
  const marketRef = useRef(false);                   // 루프가 보는 열린 장터 창 — 게시판에서 멀어지면 닫는다
  // 던전·월드·길드 보스 공통 체력 칸 — 루프가 프레임마다 DOM 너비를 바로 고친다(React 상태를 매 프레임 바꾸지 않는다)
  const bossMem = useRef(null);                      // { id, name, map, hp, max, fx } — 쓰러진 뒤에도 0% 까지 보여 주려고 남긴다
  const bossRealRef = useRef(null), bossGhostRef = useRef(null), bossNumRef = useRef(null),bossTrackRef=useRef(null);
  const bossBarRefs={realRef:bossRealRef,ghostRef:bossGhostRef,numRef:bossNumRef,trackRef:bossTrackRef};
  const bossDrawn = useRef("");
  const bossNode = useRef(null);                     // 마지막으로 그린 체력 칸 DOM — 칸이 새로 붙으면(다시 그려짐) 값이 같아도 다시 채운다
  /* 보스 체력바 잔상(bossBar.js) — 내 맵의 보스마다 m.hpFx 를 돌리고, 공통 보스바를 그린다.
     실제 칸은 받은 체력 그대로, 주황 잔상만 늦게 따라온다. 보스가 쓰러져 사라져도 토벌을 마쳤으면 0% 까지 그린다 */
  const tickBossBars = useCallback((g, now) => {
    const me = g.heroes[mySeat];
    if (!me) return;
    let boss = null;
    for (const m of g.mobs) {
      if (!m.boss || m.dead || m.map !== me.map) continue;
      m.hpFx = ghostStep(m.hpFx, m.hp / m.max, now);
      // 던전 보스는 던전 맵의 보스면 된다 — 진행(g.runs)이 늦게 와도 칸이 빠지지 않게
      if (m.dg||MAPS[m.map]?.dungeon||g.runs?.some(r=>r.map===m.map)||g.wb?.active?.mob===m.id||g.gruns?.some(r=>r.mob===m.id)) boss = m;
    }
    const run = runOf(g, me)||(me.map===WORLD_BOSS.map?g.wb?.active:null)||g.gruns?.find(r=>r.map===me.map);
    let b = bossMem.current;
    if (boss) {
      if (!b || b.id !== boss.id) b = bossMem.current = { id: boss.id, name: MOB[boss.type]?.boss?.name || "보스", map: me.map };
      b.hp = boss.hp; b.max = boss.max; b.fx = boss.hpFx;
    } else if (b && run && b.map === me.map && (!run.mob||run.mob===b.id) && (["boss","clear"].includes(run.phase)||(run.mob&&Number.isFinite(run.hp)&&["fight","fail"].includes(run.phase)))) {
      b.hp = run.phase==="clear"||run.phase==="boss"?0:run.hp;
      b.fx = ghostStep(b.fx, b.hp/b.max, now);      // 처치는0%까지 마무리하고 토벌 실패는 마지막 체력을 유지한다
    } else if (b) {
      b = bossMem.current = null;                    // 던전을 나갔거나 끝났다 — 남은 상태를 버린다
    }
    if (!b || !bossRealRef.current||!bossGhostRef.current||!bossNumRef.current||!bossTrackRef.current) { bossDrawn.current = ""; return; }
    // 칸이 새로 붙었다(창 다시 그림 · 다른 보스 칸) — 예전엔 값이 같으면 건너뛰어 새 칸이 빈 채로 남았다
    if (bossNode.current !== bossRealRef.current) { bossNode.current = bossRealRef.current; bossDrawn.current = ""; }
    const real = b.fx ? b.fx.real : 0, ghost = b.fx ? b.fx.ghost : 0;
    const key = `${b.id}/${real.toFixed(4)}/${ghost.toFixed(4)}/${Math.ceil(b.hp)}`;
    if (key === bossDrawn.current) return;         // 바뀐 때만 고친다
    bossDrawn.current = key;
    bossRealRef.current.style.width = `${real * 100}%`;
    bossGhostRef.current.style.width = `${ghost * 100}%`;
    bossNumRef.current.textContent = `${Math.max(0, Math.ceil(b.hp)).toLocaleString("ko-KR")} / ${Math.round(b.max).toLocaleString("ko-KR")}`;
    bossTrackRef.current.setAttribute("aria-valuenow",Math.max(0,Math.ceil(b.hp)));
    bossTrackRef.current.setAttribute("aria-valuemax",Math.round(b.max));
  }, [mySeat]);
  // 업데이트 안내 창 — 새 공지(RPG_NOTICE)를 이 기기에서 아직 안 봤거나, 이번 선물을 처음 받았을 때 한 번. { gift, notes }
  const [giftOpen, setGiftOpen] = useState(null);
  const giftRef = useRef(null);                      // 들어올 때 이미 받은 선물이었는지 — 루프가 본다
  if (giftRef.current === null) giftRef.current = (loadChar() || {}).gift === GIFT.id;
  const reqRef = useRef(null);                       // 루프가 보는 열린 의뢰 창
  const [rank, setRank] = useState({ list: null, week: null, err: "", busy: false });
  const [honorTab, setHonorTab] = useState("week");   // 명예 순위판 탭 — 주간 명예 · 총 명예
  // 명예 순위 — 창을 열 때마다 서버에서 새로 읽는다. 지난주 보상은 claimHonor 단추로 받는다(ledger-honor.js)
  const loadRank = useCallback(async () => {
    setRank((r) => ({ ...r, busy: true, err: "" }));
    const [res, wk] = await Promise.all([honorTop(20), honorWeekTop(selfName.current)]);
    setRank({ list: res.ok ? res.list : null, week: wk.ok ? wk : null, err: res.ok && wk.ok ? "" : errText(res.ok ? wk : res), busy: false });
  }, []);
  // 지난주 1~3등 보상 받기 — 명예 순위판 단추(12월 22일 사용자, 예전에는 저절로 들어왔다)
  const claimHonor = async () => {
    setRank((r) => ({ ...r, busy: true, note: "" }));
    const r = await room.ledger("honor_claim", {});
    await loadRank();
    if (!r?.ok || !r.changed) setRank((q) => ({ ...q, note: r?.err === "trade" ? "거래 중에는 받을 수 없습니다." : "보상을 받지 못했습니다. 잠시 뒤 다시 눌러 주세요." }));
  };
  const [savedBinds, setBinds] = useState(loadKeys);      // 행동마다 키 두 칸
  const rainWalk = !mouseMoveOn || !!hud?.inRace, isIllusion = !!hud?.il, isFrost = hud?.dcj?.job === FROST_ID;
  const binds = useMemo(() => (isIllusion ? rainKeys(savedBinds, rainWalk) : isFrost ? frostKeys(savedBinds) : savedBinds), [isIllusion, isFrost, rainWalk, savedBinds]);   // 마술사 트릭 레인 키 — WASD 로 걷지 않으면 A(저장된 키는 그대로)
  const bindsRef = useRef(binds);
  const [keysAll, setKeysAll] = useState(false);       // 키 설정 창 — 안 쓰는 행동도 잠긴 줄로 보기
  const [waitKey, setWaitKey] = useState(null);      // 키 설정 창에서 새 키를 기다리는 칸 { id, slot }
  // 채팅 — 줄마다 { id, kind: all · party · sys, name, text, at }
  const [chatLog, setChatLog] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatText, setChatText] = useState("");
  const [chatScope, setChatScope] = useState("all");
  const [chatErr, setChatErr] = useState("");
  const [emoOpen, setEmoOpen] = useState(false);     // 채팅 이모티콘 목록(emojiData.js)
  const chatAt = useRef(0);                          // 마지막으로 보낸 때 — CHAT.gap 초에 한 번
  const chatInput = useRef(null);
  const chatSeq = useRef(0);
  const [nowMs, setNowMs] = useState(() => Date.now());   // 채팅 줄 흐리기 · 초대 창 숨기기에 쓰는 시각 — 1초마다
  const [blockPend, setBlockPend] = useState({});   // 방금 누른 차단 · 풀기 — 서버 가방이 오기 전에도 단추가 바로 바뀌게(이름 → { on, at })
  const pushChat = useCallback((line) => {
    chatSeq.current += 1;
    const it = { id: chatSeq.current, at: Date.now(), ...line };
    setChatLog((l) => [...l.slice(-(CHAT.keep - 1)), it]);
  }, []);
  // 창은 한 번에 하나만 연다
  const closeAll = useCallback(() => {
    setMenu(false); setStatOpen(false); setShopOpen(null); setBagOpen(false);
    setEventOpen(false); setFishingShop(false);
    setTitleOpen(false); setCodexOpen(false); setPartyOpen(false); setKeysOpen(false); setInqOpen(false); setWaitKey(null); setHonorOpen(false); setReqOpen(null); setQuestOpen(false); setGiftOpen(null);
    setDgOpen(false); setTrainOpen(false);setWbOpen(false);setGuildOpen(false); setAdvOpen(false); setDeepOpen(false); setAbyssOpen(false); setSoloOpen(false); setMarketOpen(false); setBbsOpen(false); setRaceOpen(false); setVillageOpen(null); setEqOpen(null); setNqOpen(null); setIqOpen(null); setWqOpen(null); setLqOpen(null); setKqOpen(null); setDqOpen(null); setRtOpen(null); setSxOpen(null); setWmqOpen(null); setWmOpen(false); setNcOpen(false); setLibOpen(null); setTestOpen(false); setSkOpen(false);   // 12월 19일 — 웨폰마스터 무기 메뉴도 Esc 로 닫는다
  }, []);
  const toggleWin = useCallback((open, set) => { closeAll(); setNote(null); if (!open) set(true); }, [closeAll]);
  // 이야기 연출 미리보기 — 장면의 대화 상대(없으면 단서 대상)로 대화 창을 열고, 실제 장면처럼 카메라를 잠깐 옮긴다
  const playStoryPv = (id) => {
    const s = STORY_STEP_BY_ID[id], g = G.current, h = g && g.heroes[mySeat];
    if (!s || !h) return;
    const npc = [s.at, ...stepTargets(s)].find((n) => n && (VILLAGE_DIALOGUES[n] || STORY_DIALOGUES[n]));
    if (!npc) return;
    closeAll();
    g.camFocus = { x: h.x + 60, y: h.y - 20, map: h.map, lift: STORY_FX.lift, until: performance.now() + STORY_FX.focus * 1000 };
    setStoryPv({ step: id, npc });
  };
  useEffect(() => { bindsRef.current = binds; }, [binds]);
  useEffect(() => { saveKeys(savedBinds); }, [savedBinds]);

  // 서버 저장 — 코드를 정한 캐릭터만. 다른 기기가 나중에 들어오면 이 기기의 서버 저장을 멈추고 알린다
  const acctRef = useRef(null);                     // { name, tok }
  const [kicked, setKicked] = useState(false);
  const [renamed, setRenamed] = useState("");       // 이름 변경권으로 바꾼 새 이름 — 처음 화면으로 나가 새 이름으로 다시 들어온다
  const [oldHost, setOldHost] = useState(false);
  // 손님의 입력은 방장과 둘만 있는 통로로 보낸다(room.js makePipes) — 방 채널로 보내면 모두가 받아 메시지 한도를 넘는다.
  // 방장이 옛 화면이면 통로를 듣지 않으니 방 채널로 보낸다
  const oldHostRef = useRef(false);
  useEffect(() => { oldHostRef.current = oldHost; }, [oldHost]);
  const sendInput = useCallback((d) => {
    if (!room) return;
    if (room.toHost && !oldHostRef.current) room.toHost("input", d);
    else room.send("input", d);
  }, [room]);
  const trades = useTrade({ g: G.current, seat: mySeat, room, seats, isHost, hostId, sendInput, nextSeq,
    selfName: selfName.current, closeAll });
  const guild=useGuild({g:G.current,seat:mySeat,room,seats,isHost,hostId,act:(kind,dir)=>act(kind,dir),selfName:selfName.current,closeAll,trades});
  const market = useMarket({ g: G.current, seat: mySeat, room, seats, isHost, selfName: selfName.current, trades });   // 장터 게시판
  // 광장의 길드 문 — 길드가 있으면 그 길드 광장으로 들어가고, 없으면 길드 찾기 창을 연다.
  // 길드 소속은 서버(guild.sql)에서 읽어 방장에게 알린 h.guild 로 본다. 아직 모르면 한 번 읽고 잠깐 기다린다
  guildDoorRef.current=async()=>{
    closeAll();
    const mine=()=>G.current.heroes[mySeat]?.guild?.id;
    if(!mine()){
      await guild.refresh();
      for(let i=0;i<15&&!mine();i++)await new Promise((r)=>setTimeout(r,100));
    }
    if(mine())act("guild",{op:"hall"});
    else setGuildOpen("find");
  };
  const recoverTrade = useRef(trades.recover);
  useEffect(() => { recoverTrade.current = trades.recover; }, [trades.recover]);
  // 방장은 지금 손님들의 통로에 붙는다 — 손님이 바뀌거나 방장이 바뀌면 다시 맞춘다
  const guestIds = seats.map((st) => (st ? st.id : "")).join(",");
  useEffect(() => {
    if (!room || !room.hostInbox) return;
    room.hostInbox(isHost ? guestIds.split(",").filter(Boolean) : []);
  }, [room, isHost, guestIds]);
  // 연결 진단 칸 — 왕복 시간 · 스냅샷 간격 · 위치 고친 횟수 · 초당 프레임(NET_DIAG.every 초마다 새로)
  const netRef = useRef({ rtt: [], snaps: [], sizes: [], apply: [], server: null, frames: 0, fix0: 0, miss0: 0, total: 0 });
  const [net, setNet] = useState(null);
  useEffect(() => {
    if (!diagOn()) return;
    const n = netRef.current;
    n.rtt = []; n.snaps = []; n.sizes = []; n.apply = []; n.server = null; n.frames = 0;
    let reportAt = performance.now();
    const t = setInterval(() => {
      const n = netRef.current, g = G.current, now = performance.now();
      n.snaps = n.snaps.filter((x) => now - x < NET_DIAG.window * 1000);
      n.rtt = n.rtt.slice(-NET_DIAG.keep);
      const gaps = n.snaps.slice(1).map((x, i) => x - n.snaps[i]);
      const fix = (g.netFix || 0) - n.fix0;
      const miss = (g.netSyncMiss || 0) - n.miss0;
      n.miss0 = g.netSyncMiss || 0;
      n.fix0 = g.netFix || 0;
      setNet({
        mode: room && room.viaServer ? (room.netRoute === "seoul" ? "새 서버 · 서울 중계" : "새 서버 · 직접 연결") : isHost ? "예전 방식 · 내가 방장" : "예전 방식 · 손님",
        rtt: n.rtt.length ? Math.round(n.rtt.reduce((a, b) => a + b, 0) / n.rtt.length) : null,
        rttMax: n.rtt.length ? Math.round(Math.max(...n.rtt)) : null,
        hz: Math.round((n.snaps.length / NET_DIAG.window) * 10) / 10,
        gapMax: gaps.length ? Math.round(Math.max(...gaps)) : null,
        server: n.server && now - n.server.at < NET_DIAG.window * 1000 ? n.server : null,
        applyMax: n.apply.length ? Math.round(Math.max(...n.apply) * 10) / 10 : null,
        size: n.sizes.length ? Math.round(n.sizes.reduce((a,b) => a+b,0) / n.sizes.length) : null,
        fix, miss, fps: Math.round(n.frames * 1000 / Math.max(1, now - reportAt)),
      });
      n.frames = 0; reportAt = now;
    }, NET_DIAG.every * 1000);
    return () => clearInterval(t);
  }, [room, isHost]);
  // 관리 화면(?admin) — 내가 RPG 서버의 방장일 때만 관리 채널에 붙어 묻는 말에 답하고 명령을 따른다(src/net/admin.js)
  const seatsNow = useRef(seats);
  const adminFns = useRef({});
  useEffect(() => { seatsNow.current = seats; adminFns.current = { onHandoff, onKick }; });
  useEffect(() => {
    if (!isHost || !room || room.viaServer || !RPG_SERVERS.includes(room.code)) return;
    const srv = room.code;
    const link = joinAdminLink(srv, hostId, "방장");
    let at = performance.now(), frames = netRef.current.total;
    link.on("ping", (d) => {
      const now = performance.now(), g = G.current;
      const fps = Math.round(((netRef.current.total - frames) * 1000) / Math.max(1, now - at));
      at = now; frames = netRef.current.total;
      const people = seatsNow.current.map((st, pi) => {
        const h = g.heroes[pi];
        if (!st || !h) return null;
        return { id: st.id, name: st.name || "", lv: h.lv, job: jobOf(h).name, map: (MAPS[h.map] || {}).name || h.map };
      }).filter(Boolean);
      link.send("stat", { t: d && d.t, srv, host: hostId, ver: BUILD, fps, people });
    });
    link.on("cmd", async (d) => {
      if (!d || typeof d.nonce !== "string" || typeof d.target !== "string") return;
      const ok = await adminRedeem(d.nonce, srv, d.act, d.target);
      let done = false;
      if (ok && d.act === "host") done = !!adminFns.current.onHandoff?.(d.target);
      if (ok && d.act === "kick") done = !!adminFns.current.onKick?.(d.target);
      link.send("done", { cid: d.cid, srv, ok: done, why: ok ? (done ? "" : "그 사람이 서버에 없습니다") : "명령 표가 맞지 않습니다" });
    });
    return () => link.leave();
  }, [isHost, room, hostId]);
  const [where, setWhere] = useState("");          // 전용 서버 방이 도는 곳(Cloudflare 데이터센터)
  useEffect(() => {
    setWhere("");
    if (!diagOn() || !room || !room.viaServer || !room.httpBase) return;
    let active = true;
    // 방 위치와 이 기기가 들어온 Cloudflare 입구 — "입구 → 방" 처럼 보인다(둘이 멀면 왕복이 길다)
    Promise.all([`/edge`, `/where/${room.code}`].map((u) => fetch(`${room.httpBase}${u}`).then((r) => r.text()).catch(() => "?")))
      .then(([edge, at]) => { if (active) setWhere(`HTTP ${edge.slice(0, 8)} → 방 추정 ${at.slice(0, 8)}`); });
    return () => { active = false; };
  }, [room]);    // 방장이 옛 버전 — 새 기능이 안 될 수 있다
  useEffect(() => {
    const c = loadChar();
    acctRef.current = c && c.linked && c.tok ? { name: c.name, tok: c.tok } : null;
    return cloudStart((why) => {
      acctRef.current = null;
      setAccount({ tok: "" });
      setKicked(why || "token");
    }, () => recoverTrade.current());
  }, []);
  // 이름 변경권(12월 11일) — 전용 서버가 장부의 이름을 옮긴다(room.js rename). 이 기기의 이름도 바꾸고 이 접속은 저장을 멈춘다
  const renameChar = useCallback(async (name) => {
    if (!room || !room.viaServer) return { ok: false, msg: "새 서버에서만 쓸 수 있습니다." };
    const r = await room.ledger("rename", { name });
    if (!r || !r.ok) return { ok: false, msg: errText(r) };
    acctRef.current = null;
    setAccount({ name: r.name });                    // 입장권은 그대로 — 다시 들어갈 때 차례(ts)가 달라 서버 기록을 새로 받는다
    selfName.current = r.name;
    setRenamed(r.name);
    return { ok: true };
  }, [room]);
  useEffect(() => { shopRef.current = shopOpen; }, [shopOpen]);
  useEffect(() => { reqRef.current = reqOpen; }, [reqOpen]);
  useEffect(() => { dgRef.current = dgOpen; }, [dgOpen]);
  useEffect(() => { marketRef.current = marketOpen; }, [marketOpen]);
  useEffect(() => { bbsRef.current = bbsOpen; }, [bbsOpen]);
  useEffect(() => { abyssRef.current = abyssOpen; }, [abyssOpen]);
  useEffect(() => { raceRef.current = raceOpen; }, [raceOpen]);
  // 창이 하나라도 열려 있거나 채팅 중이면 마우스 이동을 무시한다(onMoveDown)
  const anyWin = menu || statOpen || !!shopOpen || bagOpen || titleOpen || codexOpen || partyOpen || keysOpen || inqOpen || honorOpen || !!reqOpen || questOpen
    || !!giftOpen || dgOpen || trainOpen || wbOpen || !!guildOpen || advOpen || deepOpen || abyssOpen || soloOpen || marketOpen || bbsOpen || raceOpen || !!villageOpen || !!storyPv || !!eqOpen || !!nqOpen || !!iqOpen || !!wqOpen || !!lqOpen || !!kqOpen || !!dqOpen || !!rtOpen || !!sxOpen || !!wmqOpen || ncOpen || !!libOpen || testOpen || skOpen || chatOpen || !!waitKey || eventOpen || fishingShop;
  useEffect(() => { winOpenRef.current = anyWin; }, [anyWin]);
  // 012 · 013 · 014 획득 루트 — 시험을 끝내면 뒷이야기를 저절로 띄운다. 넘긴 뒤 답이 오기까지는 다시 열지 않는다(2.5초가 지나도 그대로면 다시)
  useEffect(() => {
    const sc = hud?.rtSc ?? -1, q = rtAck.current;
    if (sc < 0) { q.sc = -1; return; }
    if (!anyWin && !(q.sc === sc && performance.now() - q.at < 2500)) setRtOpen("scene");
  }, [hud, anyWin]);

  // 전체 화면 — 브라우저 전체 화면으로 게임 판을 펼친다(지원하지 않는 기기 · 아이폰 사파리는 줄을 숨긴다)
  const [fs, setFs] = useState(false);
  useEffect(() => { const f = () => setFs(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);
  const toggleFs = useCallback(() => { try { if (document.fullscreenElement) document.exitFullscreen(); else (pageRef.current || document.documentElement).requestFullscreen(); } catch { /* 막히면 그대로 둔다 */ } }, []);
  const toggleMute = useCallback(() => {
    sfx.unlock();
    const v = !sfx.isMuted();
    sfx.setMuted(v);
    setMute(v);
  }, []);

  /* 한 번의 조작 — 방장은 바로 판정하고, 손님은 방장에게 보낸다 */
  const act = useCallback((kind, dir) => {
    const g = G.current;
    sfx.unlock();
    // 맵을 불러오는 동안에는 움직이거나 싸우지 않는다 — 놓기(빈 방향 · 공격 끄기)만 보낸다
    if (loadRef.current && !loadRef.current.end && loadBlocks(kind, dir)) return;
    if (trading(g.heroes[mySeat]) && kind !== "trade" && !(kind==="guild"&&["sync","settled"].includes(dir?.op))) return;
    if (kind === "mv") {                            // 마우스 오른쪽 클릭 이동 — 방장은 바로 판정하고 손님도 먼저 걷는다(방향키와 같은 범위)
      const h = g.heroes[mySeat];
      if (!h) return;
      if (dir && dir.stop === true) {               // 이동 방식을 키보드로 바꿨다 — 가던 목적지를 취소한다
        lastMvRef.current = null;
        if (isHost) rpgInput(g, { cls: mySeat, kind, dir });
        else {
          rpgMove(g, mySeat, dir);
          if (h.mvOk !== 0) { sentAt.current = Date.now(); const q = nextSeq(); noteSent(g, q); sendInput({ cls: mySeat, kind, dir, q }); }   // 옛 방장 · 서버는 목적지가 없으니 보낼 것이 없다
        }
        return;
      }
      if (!isHost && h.mvOk === 0) return void setToast({ name: "이 서버는 아직 마우스 이동을 쓸 수 없습니다", at: Date.now() });   // 옛 방장 · 서버
      if (isHost) rpgInput(g, { cls: mySeat, kind, dir });
      else {
        rpgMove(g, mySeat, dir);
        if (h.dest) { sentAt.current = Date.now(); const q = nextSeq(); h.mvQ = q; noteSent(g, q); sendInput({ cls: mySeat, kind, dir, q }); }
      }
      if (h.dest) {
        lastMvRef.current = { x: dir.x, y: dir.y, m: dir.m, at: Date.now() };
        g.moveMark = { map: h.map, x: h.dest.x, y: h.dest.y, t: g.t };   // 클릭 지점 표시(rpgArt.js drawMoveMark)
      }
      return;
    }
    if (kind === "hold") {
      if (Array.isArray(dir) && dir.length) talkRef.current = null;   // 방향키로 걷기 시작하면 NPC 로 가던 것은 그만둔다
      rpgHold(g, mySeat, dir);                      // 손님도 내 영웅은 먼저 걷는다
      if (!isHost) { sentAt.current = Date.now(); const q = nextSeq(); noteSent(g, q); sendInput({ cls: mySeat, kind, dir, q }); }
      return;
    }
    if (kind === "fire") { fireRef.current = !!dir; sentAt.current = Date.now(); }
    if (kind === "talk") {
      const h = g.heroes[mySeat];
      const npc0 = npcNear(h);
      // BLOOD-001 조사 자리(핏자국 · 유리관 …)는 NPC 가 없어도 서버로 말 걸기를 보낸다 — 예전엔 여기서 끊어 아무 반응이 없었다
      const npc = npc0 || (h && (spotNear(h) || rqNear(h) || gmSpotNear(h)) ? { spot: 1 } : null);
      const gq = h && giftNear(g, h);               // 산타 선물 상자 — 곁이면 연다(판정은 서버)
      if (gq && (!npc0 || Math.hypot(gq.x - h.x, gq.y - h.y) < Math.hypot(npc0.x - h.x, npc0.y - h.y))) { actRef.current?.("train", { op: "gift", id: gq.id }); return; }
      // 약초 채집물이 NPC 보다 가까우면 채집한다(alchemy.js) — 시작 · 완료는 서버가 정한다
      const hn = h && herbNear(g, h);
      if (hn && (!npc0 || Math.hypot(hn.x - h.x, hn.y - h.y) < Math.hypot(npc0.x - h.x, npc0.y - h.y))) {
        if (!h.gath) actRef.current?.("herb", { op: "go", i: hn.i });
        return;
      }
      // Engineer 003 획득 루트 — 조사 자리(NPC 가 아닌 곳) · 최종 시험 냉각 장치
      const ev = h && eqView(h);
      if (ev && ev.tr && ev.tr.ph === 3 && !ev.tr.open) {
        const ci = EQ_TRIAL.last.cool.findIndex(([x, y]) => Math.hypot(h.x - x, (h.y - y) / RPG.squash) <= EQ_COOL_R);
        if (ci >= 0) { actRef.current?.("eq", { op: "cool", i: ci }); return; }
      }
      const es = !npc0 && h && eqSpotNear(h);
      if (es) { closeAll(); setEqOpen(es.id); return; }
      const ns = !npc0 && h && nqSpotNear(h);         // Necromancer 004 획득 루트 — 조사 자리(마을 쪽문 · 탐험 맵)
      if (ns) { closeAll(); setNqOpen(ns.id); return; }
      const is = !npc0 && h && iqSpotNear(h);         // Illusionist 005 획득 루트 — 조사 자리(벤치 · 숨은 맵). 원래 주민에 붙은 단추는 말풍선에서 연다
      if (is) { closeAll(); setIqOpen(is.id); return; }
      const ws = !npc0 && h && wqSpotNear(h);         // Wyvern Knight 006 획득 루트 — 조사 자리(서리봉 바위 · 숨은 맵). 원래 주민에 붙은 단추는 말풍선에서 연다
      if (ws) { closeAll(); setWqOpen(ws.id); return; }
      const wms = !npc0 && h && wmqSpotNear(h);      // Weapon Master 008 획득 루트 — 조사 자리(노인 · 돌문 · 숨은 맵)
      if (wms) { closeAll(); setWmqOpen(wms.id); return; }
      const ls = !npc0 && h && lqSpotNear(h);         // Leviathan 007 획득 루트 — 조사 자리(도면 · 로웬 · 숨은 맵). 사서에 붙은 단추는 말풍선에서 연다
      if (ls) { closeAll(); setLqOpen(ls.id); return; }
      const kqs = !npc0 && h && kqSpotNear(h);         // Kitsune 009 획득 루트 — 조사 자리(석등 · 숨은 맵). 소은 · 서하에 붙은 단추는 말풍선에서 연다
      if (kqs) { closeAll(); setKqOpen(kqs.id); return; }
      const dqs = !npc0 && h && dqSpotNear(h);         // 무희 010 · 011 획득 루트 — 조사 자리(화로 · 웅덩이 · 전단 · 일지 · 숨은 맵). 단우 · 은솔 단추는 말풍선에서 연다
      if (dqs) { closeAll(); setDqOpen(dqs.id); return; }
      const rts = !npc0 && h && rtSpotNear(h);         // 012 · 013 · 014 획득 루트 — 조사 자리. quick 은 창 없이 바로(손잡이 · 문 · 수문)
      if (rts) { if (rts.quick) { actRef.current?.("rt", { op: "act", id: rts.id }); return; } closeAll(); setRtOpen(rts.id); return; }
      const sxs = !npc0 && h && sxSpotNear(h);         // 총사 2차 각성 — 기지 조사 자리(전력선 · 문 · 레이븐 · 무기 상자 · 폭파 장치)
      if (sxs) { closeAll(); setSxOpen(sxs.id); return; }
      if (!npc) return;
      if (npc.shelf) { closeAll(); setLibOpen(npc.shelf); return; }   // 에르덴 도서관 책장 — 대화 대신 책장 화면
      if (npc.village) {
        closeAll();
        // 이야기 장면 공통 연출 — 처음 STORY_FX.focus 초 동안 카메라가 나와 상대 사이를 가운데에 둔다(rpgArt.js follow)
        const sv = storyView(h);
        if (sv && !sv.done && sv.targets?.includes(npc.id)) g.camFocus = { x: (h.x + npc.x) / 2, y: (h.y + npc.y) / 2, map: h.map, lift: STORY_FX.lift, until: performance.now() + STORY_FX.focus * 1000 };
        setVillageOpen(npc.id); return;
      }
      if (npc.board) { closeAll(); setHonorOpen(true); loadRank(); return; }   // 명예 순위판 — 창만 연다
      if (npc.eventMaster) { closeAll(); setEventOpen(true); return; }
      if (npc.fishShop) { closeAll(); setFishingShop(true); return; }   // 얼음 낚시터 낚시 상점
      if (npc.req) { closeAll(); setReqOpen(npc.req); return; }                // 의뢰 NPC — 창을 열고, 받기 · 완료는 창에서 보낸다
      if(npc.guildDoor){guildDoorRef.current?.();return;}          // 광장의 길드 문
      if(npc.guild){closeAll();setGuildOpen("hall");return;}         // 길드 광장의 여신 조각상
      if(npc.guildDuelDoor){closeAll();setGuildOpen("duel");return;}  // 4대4 결투 문
      if(npc.guildRaidDoor){closeAll();setGuildOpen("raid");return;}  // 토벌전 문 — 보스 선택 · 참여 인원
      if(npc.worldBoss){closeAll();setWbOpen(true);return;}
      if (npc.dungeon) { closeAll(); setDgOpen("npc"); return; }                 // 던전 관리인 — 입장 창
      if (npc.train) { closeAll(); setTrainOpen(true); return; }               // 훈련 교관 — 기능 창
      if (npc.adv) { closeAll(); setAdvOpen(true); return; }                   // 전직 교관 — 시험 · 확정 창
      if (npc.deep) { closeAll(); setDeepOpen(true); return; }
      if (npc.abyss) { closeAll(); setAbyssOpen(true); return; }               // 심연의 탑 입구 — 도전 · 순위 · 교환 창
      if (npc.race) { closeAll(); setRaceOpen(true); return; }                 // 레이스 관리인 — 탈것 고르기 · 참가 창
      if (npc.bbs) { closeAll(); setBbsOpen(true); return; }                   // 에르덴 마을 게시판 — 창만 연다. 읽기 · 쓰기는 장부(BoardPanel)
      if (npc.market) { closeAll(); setMarketOpen(true); return; }             // 장터 게시판 — 창만 연다. 사고팔기는 장부(useMarket)                 // 계몽의 문 — 계몽의 눈 만들기 · 400~800레벨 입장
      if (npc.shop) {                               // 상점은 창만 연다 — 사고파는 것은 창에서 보낸다
        setStatOpen(false); setMenu(false); setBagOpen(false); setNote(null);
        setShopOpen(npc.shop);
        return;
      }
      if (!npc.spot) setTalk(h.quest.on
        ? `아직 ${QUEST.need - h.quest.n}마리 남았네. 토끼도 가끔 들이받으니 조심하게.`
        : `토끼 ${QUEST.need}마리만 잡아 주게. ${h.lv>QUEST.lv?"":`경험치 ${QUEST.xp}과 `}${QUEST.coin}코인을 주겠네.`);
    }
    if (kind === "dash" && !isHost && g.heroes[mySeat]) {   // 손님도 내 대쉬는 먼저 그린다 — 방향은 방장에게도 보낸다
      dir = aimDir(g.heroes[mySeat]).map((v) => Math.round(v * 1000) / 1000);
      predictDash(g.heroes[mySeat]);
    }
    if (kind === "use" && !isHost) predictLunge(g, g.heroes[mySeat], dir);   // 급소 찌르기 돌진도 먼저 그린다
    const waFire = kind === "fire" && !!waView(g.heroes[mySeat]);   // 웨폰마스터 각성 시험장 — 평타 동작도 포인터 쪽(wmAwaken.js)
    const ckSpot = kind === "fire" && dir === true && checkmaterBlind(g.heroes[mySeat]);   // CHECKMATER 012 보이지 않는 수 — 평타 키가 포인터 자리를 찍는다
    const aim = skillFollowRef.current && aimedSkillInput(kind, dir) && (kind !== "fire" || engineerOn(g.heroes[mySeat]) || waFire || ckSpot) ? pointerSkillAim(g.heroes[mySeat], g.cam, skillPointer.current, RPG.squash) : null;
    let pt = (kind === "adv" || kind === "hidden" || (kind === "fire" && (engineerOn(g.heroes[mySeat]) || waFire || ckSpot)) || (kind === "blood" && dir?.s === "wave")) && aim ? pointerSkillPt(g.heroes[mySeat], g.cam, skillPointer.current) : null;
    if (kind === "fire" && pt && !waFire && !ckSpot) pt = engineerAimPt(g, g.heroes[mySeat], pt, ENGINEER.lift, EN_PULSE.range, RPG.squash);   // 엔지니어 평타 — 화면에 그린 몸으로 짚은 몹을 찾는다   // 전직 스킬 · 혈류 파동만 — 포인터 자리(그림자 일섬이 가까운 적을 고른다 · 파동 중심)
    if (isHost) {
      rpgInput(g, { cls: mySeat, kind, dir, aim, pt });
    } else {
      sendInput({ cls: mySeat, kind, dir, aim, pt, q: nextSeq() });
    }
  }, [isHost, mySeat, sendInput, closeAll, loadRank]);

  useEffect(() => { actRef.current = act; }, [act]);

  const slashAction = useCallback((phase, source = "key") => {
    if (phase === "start") {
      const h = G.current.heroes[mySeat], v = wyvernView(h);
      const warn = name => setToast({ name, at: Date.now(), msg: 1 });
      if (!v) return;
      if (loadRef.current && !loadRef.current.end) return warn("맵을 불러오는 중입니다");
      if (v.slashReady === false) return warn("접속한 서버에 염룡일섬이 아직 적용되지 않았습니다");
      if (!v.sync) return warn("염룡일섬 · 총 연마 150 필요");
      if (h.down > 0 || h.cc?.fear > 0) return warn("행동 불가 상태입니다");
      if (trading(h)) return warn("거래 중에는 사용할 수 없습니다");
      if (slashSource.current != null && v.charge) return;
      if (!v.charge && v.cd.slash > 0) return warn("염룡일섬 · 재사용 대기 중");
      if (!v.charge && v.aw <= 0 && v.blood < SLASH.cost) return warn("염룡일섬 · 용혈 50 필요");
      slashSource.current = source;
    } else {
      if (slashSource.current == null || (phase !== "cancelAll" && slashSource.current !== source)) return;
      slashSource.current = null;
    }
    act("hidden", { op: "use", s: "slash", phase: phase === "cancelAll" ? "cancel" : phase });
  }, [act, mySeat]);

  // 엔지니어 평타를 누른 채 포인터가 움직이면 조준을 다시 보낸다(0.05초마다 · 12px 넘게 움직였을 때만 — 12월 4일 사용자 "포인터를 정확히 따라가게", 예전 0.1초 · 40px)
  useEffect(() => {
    let last = null;
    const id = setInterval(() => {
      const g = G.current, h = g.heroes[mySeat];
      if (!fireRef.current || !skillFollowRef.current || !engineerOn(h)) { last = null; return; }
      const p = engineerAimPt(g, h, pointerSkillPt(h, g.cam, skillPointer.current), ENGINEER.lift, EN_PULSE.range, RPG.squash);   // 짚은 몹이 움직여도 따라간다
      if (!p || (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 12)) return;
      last = p;
      actRef.current?.("fire", "aim");
    }, 50);
    return () => clearInterval(id);
  }, [mySeat]);

  // 엔지니어 하이퍼 레일 캐논을 쏘는 동안 — 포인터 자리를 다시 보낸다(0.08초마다 · 20px 넘게 움직였을 때만, 12월 4일)
  useEffect(() => {
    let last = null;
    const id = setInterval(() => {
      const g = G.current, h = g.heroes[mySeat], v = h && engineerView(h);
      const slash = (h?.wy || h?.wyv)?.sbSlash?.charging;
      if ((!slash && (!v || !v.hr || v.hr.end) && !blackdragonView(h)?.act) || !skillFollowRef.current) { last = null; return; }
      const p = pointerSkillPt(h, g.cam, skillPointer.current);
      if (!p || (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 20)) return;
      last = p;
      actRef.current?.("hidden", slash ? { op: "aim", s: "slash" } : { op: "aim" });
    }, 80);
    return () => clearInterval(id);
  }, [mySeat]);

  // WUKONG 013 — 기술을 쓰는 동안 포인터를 움직이면 새 방향을 보낸다(0.08초마다 · 화면에서 12px 넘게 움직였을 때만). 움직이지 않으면 보내지 않아 저절로 쫓는 기술이 그대로 돈다
  useEffect(() => {
    let last = null, id = -1;
    const t = setInterval(() => {
      const A = wukongView(G.current.heroes[mySeat])?.act, p = skillPointer.current;
      if (!A || !WK_AIM.has(A) || !p || !skillFollowRef.current) { last = null; id = -1; return; }
      if (!last || id !== A) { last = p; id = A; return; }
      if (Math.hypot(p.x - last.x, p.y - last.y) < 12) return;
      last = p;
      actRef.current?.("hidden", { op: "aim" });
    }, 80);
    return () => clearInterval(t);
  }, [mySeat]);

  // 크림슨 레퀴엠 차징 중 — 마우스 포인터 방향이 바뀌면 서버에 알린다(0.08초마다 보고, 방향이 바뀐 때만 보낸다)
  useEffect(() => {
    const id = setInterval(() => {
      if (!chargeRef.current || !skillFollowRef.current) return;
      const g = G.current, a = pointerSkillAim(g.heroes[mySeat], g.cam, skillPointer.current, RPG.squash);
      const l = lastWaim.current;
      if (!a || (l && Math.hypot(a[0] - l[0], a[1] - l[1]) < 0.04)) return;
      lastWaim.current = a;
      actRef.current?.("waim", true);
    }, 80);
    return () => clearInterval(id);
  }, [mySeat]);

  /* 마우스 오른쪽 클릭 이동 — 땅을 누르면 그곳으로 걷고, 누른 채 끌면 따라간다. NPC · 포탈을 누르면 곁으로 가서 말을 건다.
     창이 열려 있거나 채팅 중이거나 방향키로 걷는 중에는 쓰지 않는다. 터치는 조이스틱으로 이동한다 */
  const moveButton = (e) => e.pointerType !== "touch" && (e.button === 2 || (e.button === 0 && e.ctrlKey));   // 오른쪽 버튼(맥은 Ctrl+클릭)
  const moveBlocked = () => slashSource.current != null || !isMouseMode(moveModeRef.current) || winOpenRef.current;   // 키보드 방식에서는 오른쪽 클릭 이동을 듣지 않는다
  const worldAt = (e) => {
    const g = G.current, h = g.heroes[mySeat];
    if (!h || !g.cam || g.cam.map !== h.map) return null;
    return canvasToWorld(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect(), g.cam);
  };
  // 낚시 상점 — 미끼값과 낚은 코인 · 기부 오닉스는 캐릭터 지갑으로 판정에 부탁한다(12월 11일 사용자)
  const fishingDo = (a) => {
    const h = G.current.heroes[mySeat];
    if (a.type === "buy") {
      const price = FISHING.baitPrices[a.currency];
      const have = a.currency === "coins" ? h?.coins : oxOf(h?.bag);
      if (!h || !price || (!h.admin && have < price)) return;
      act("train", { op: "iceFishing", bait: a.currency });
    } else if (a.type === "exchange") act("train", { op: "iceFishing", sell: a.id });   // 물고기 → 크리스마스 양말(판정이 바구니에서 뺀다)
    else if (a.type === "donate") act("train", { op: "iceFishing", donate: a.id });   // 기부 · 마릿수 보상 · 트리 별은 판정이 센다
    else dispatchFishing(a);
  };
  const fishAt = (e) => {
    if (e.ctrlKey || winOpenRef.current || (loadRef.current && !loadRef.current.end)) return;
    const h = G.current.heroes[mySeat], spot = worldAt(e);
    if (!h?.loaded || h.down > 0 || !spot || !inFishingWater(spot, RPG.squash)) return;
    const now = getFishingTime();
    if (fishing.cast) {
      dispatchFishing({ type: "reel", now });
      return;
    }
    if (!fishView.bait) {
      closeAll(); setFishingShop(true);
      return;
    }
    if (!withinCastRange(h, spot, RPG.squash)) {
      setToast({ name: "물가에 조금 더 가까이 가세요", at: Date.now(), msg: 1 });
      return;
    }
    clearDirs(); act("mv", { stop: true });
    act("train", { op: "iceFishing", cast: { x: spot.x, y: spot.y } });   // 미끼 · 입질 · 낚을 것은 판정이 정한다 — 찌 h.fsh 가 오면 놀이를 시작한다
  };
  // 같은 점을 또 보내지 않는다 — 가는 중에 같은 곳을 다시 눌러도 메시지를 아낀다
  const sendMove = (w) => {
    const g = G.current, h = g.heroes[mySeat];
    if (!h || h.down > 0 || !h.loaded) return false;
    const l = lastMvRef.current;
    if (l && h.dest && l.m === h.map && Math.hypot(l.x - w.x, l.y - w.y) < 1) return false;
    act("mv", { x: Math.round(w.x), y: Math.round(w.y), m: h.map });
    return true;
  };
  const onMoveDown = (e) => {
    if (!moveButton(e) || moveBlocked()) return;
    const w = worldAt(e);
    if (!w) return;
    const g = G.current, h = g.heroes[mySeat];
    const npc = h && (pickNpc(h.map, w.x, w.y) || null);
    talkRef.current = null;
    // 산타 선물 상자를 누르면 곁으로 가서 연다(곁이면 바로)
    const gift = h && !npc && g.gifts ? g.gifts.l.find((q) => q.m === h.map && Math.hypot(q.x - w.x, q.y - 25 - w.y) < 34) : null;
    if (gift) {
      if (Math.hypot(gift.x - h.x, gift.y - h.y) <= SANTA_GIFT.reach - 10) { act("train", { op: "gift", id: gift.id }); return; }
      const d = Math.hypot(h.x - gift.x, h.y - gift.y) || 1, k = (SANTA_GIFT.reach - 40) / d;
      if (sendMove({ x: gift.x + (h.x - gift.x) * k, y: gift.y + (h.y - gift.y) * k })) talkRef.current = { gift: gift.id, map: h.map, at: performance.now() };
      return;
    }
    // 약초 채집물을 누르면 곁으로 가서 채집한다(곁이면 바로)
    const herb = h && !npc ? (HERBS_BY_MAP[h.map] || []).find((n) => Math.hypot(n.x - w.x, n.y - 10 - w.y) < 28) : null;
    if (herb) {
      if (Math.hypot(herb.x - h.x, herb.y - h.y) <= GATHER.reach - 10) { act("herb", { op: "go", i: herb.i }); return; }
      const d = Math.hypot(h.x - herb.x, h.y - herb.y) || 1, k = (GATHER.reach - 40) / d;
      if (sendMove({ x: herb.x + (h.x - herb.x) * k, y: herb.y + (h.y - herb.y) * k })) talkRef.current = { herb: herb.i, map: h.map, at: performance.now() };
      return;
    }
    if (npc) {
      if (npcNear(h)?.id === npc.id) { act("talk"); return; }   // 이미 곁이다 — 바로 말을 건다
      const stop = npcStopPoint(h, npc);
      if (sendMove(stop)) talkRef.current = { id: npc.id, map: h.map, at: performance.now() };
      return;
    }
    if (sendMove(w)) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 캡처가 안 되어도 캔버스 안에서는 따라간다 */ }
      dragRef.current = { id: e.pointerId, at: performance.now(), x: w.x, y: w.y };
    }
  };
  const onMoveDrag = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    if (moveBlocked()) { dragRef.current = null; return; }
    const now = performance.now();
    if (now - d.at < MV_UI.gap) return;             // 0.1초에 한 번
    const w = worldAt(e);
    if (!w || Math.hypot(w.x - d.x, w.y - d.y) < MV_UI.min) return;   // 20px 넘게 움직였을 때만
    if (sendMove(w)) { d.at = now; d.x = w.x; d.y = w.y; talkRef.current = null; }
  };
  const onMoveUp = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    dragRef.current = null;
    try { e.currentTarget.releasePointerCapture(e.pointerId); } catch { /* 이미 풀렸다 */ }
    const w = e.type === "pointerup" ? worldAt(e) : null;
    if (w && Math.hypot(w.x - d.x, w.y - d.y) >= 1 && !moveBlocked()) sendMove(w);   // 마지막 점은 늘 보낸다
  };

  const toggleAuto = useCallback(() => {
    const next = !autoRef.current;
    autoRef.current = next;
    setAuto(next);
    try { localStorage.setItem(AUTO_KEY, next ? "1" : "0"); } catch { /* 저장이 막혀 있으면 이번만 */ }
    act("auto", next);
  }, [act]);

  // 사냥터 PvP — 켠 사람끼리만 서로 칠 수 있다. 바꾸고 FIELD_PVP.toggleCd 초 동안은 다시 바꾸지 못한다(방장도 같은 규칙으로 막는다)
  const pvpAt = useRef(0);
  const togglePvp = useCallback(() => {
    const now = Date.now();
    if (now - pvpAt.current < FIELD_PVP.toggleCd * 1000) return void pushChat({ kind: "sys", text: `PvP 설정은 바꾼 뒤 ${FIELD_PVP.toggleCd}초 동안 다시 바꿀 수 없습니다.` });
    pvpAt.current = now;
    const next = !pvpRef.current;
    pvpRef.current = next;
    setPvp(next);
    try { localStorage.setItem(PVP_KEY, next ? "1" : "0"); } catch { /* 저장이 막혀 있으면 이번만 */ }
    act("pvp", next);
  }, [act, pushChat]);

  // 장비 외형 숨기기 — 무기 · 방어구를 따로 켜고 끈다. 겉모습만 바뀌고 다른 사람 화면에도 같이 보인다
  const toggleHideGear = useCallback((bit) => {
    const next = hideGearRef.current ^ bit;
    hideGearRef.current = next;
    setHideGear(next);
    try { localStorage.setItem(GEAR_KEY, String(next)); } catch { /* 저장이 막혀 있으면 이번만 */ }
    act("gear", next);
  }, [act]);

  // 메뉴 · 스탯 · 상점 · 가방 창은 Esc 나 바깥을 누르면 닫힌다
  useEffect(() => {
    if (!menu && !statOpen && !shopOpen && !bagOpen && !titleOpen && !codexOpen && !partyOpen && !keysOpen && !honorOpen && !reqOpen && !questOpen && !giftOpen && !dgOpen && !trainOpen && !wbOpen && !guildOpen && !advOpen && !deepOpen && !abyssOpen && !soloOpen && !marketOpen && !bbsOpen && !raceOpen && !villageOpen && !libOpen && !testOpen && !skOpen && !fishingShop && !wmOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !waitKey) closeAll();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, statOpen, shopOpen, bagOpen, titleOpen, codexOpen, partyOpen, keysOpen, honorOpen, reqOpen, questOpen, giftOpen, dgOpen, trainOpen, wbOpen, guildOpen, advOpen, deepOpen, abyssOpen, soloOpen, marketOpen, bbsOpen, raceOpen, villageOpen, libOpen, testOpen, skOpen, fishingShop, wmOpen, waitKey, closeAll]);

  const sendShop = useCallback((req) => act("shop", req), [act]);
  // 스탯 창을 닫으면 적용하지 않은 포인트는 거둔다
  useEffect(() => { if (!statOpen) setPlan(noStats()); }, [statOpen]);
  const applyStats = useCallback(() => {
    if (!STAT_IDS.some((k) => plan[k] > 0)) return;
    act("stat", plan);
    setPlan(noStats());
  }, [act, plan]);

  useEffect(() => {
    if (!talk) return;
    const t = setTimeout(() => setTalk(null), 4000);
    return () => clearTimeout(t);
  }, [talk]);

  /* 누르고 있는 방향 — 키보드와 화면 버튼이 같은 곳으로 들어온다 */
  const pressDir = useCallback((d) => {
    const c = dirsRef.current;
    if (c.includes(d)) return;
    c.push(d);
    act("hold", c.slice());
  }, [act]);
  const releaseDir = useCallback((d) => {
    const c = dirsRef.current;
    const i = c.indexOf(d);
    if (i < 0) return;
    c.splice(i, 1);
    act("hold", c.slice());
  }, [act]);
  const clearDirs = useCallback(() => {
    if (!dirsRef.current.length) return;
    dirsRef.current = [];
    act("hold", []);
  }, [act]);
  useEffect(() => {
    loadHoldRef.current = () => { mouseHeld.current.clear(); dragRef.current = null; talkRef.current = null; clearDirs(); act("fire", false); };
  }, [act, clearDirs]);

  // 이동 방식 바꾸기(☰ 설정) — 키보드→마우스는 누르고 있던 방향을 놓고, 마우스→키보드는 가던 목적지를 취소한다
  const chooseMoveMode = useCallback((next) => {
    const prev = moveModeRef.current;
    if (next === prev) return;
    moveModeRef.current = next;
    setMoveChoice(next);
    saveMoveMode(next);
    const t = moveSwitchTasks(prev, next);
    dragRef.current = null; talkRef.current = null;
    if (t.clearDirs) clearDirs();
    if (t.stopDest) act("mv", { stop: true });
  }, [act, clearDirs]);

  // 채팅 칸을 연다 — 걷던 것은 멈춘다
  const openChat = useCallback(() => {
    clearDirs();
    setEmoOpen(false);
    act("fire", false);
    act("wcharge", "cancel");
    act("blood", { op: "cancel", s: "shot" });
    setChatOpen(true);
    setChatErr("");
    setTimeout(() => chatInput.current?.focus(), 0);
  }, [act, clearDirs]);

  useEffect(() => {
    // 행동 하나를 누른다 — 키보드 키와 마우스 버튼이 같은 곳으로 들어온다
    // BLOOD-001 — 겹친 키는 혈 행동이 먼저. 큰 기술 키는 혈역 증폭, 일반 스킬 칸 · 전직 스킬은 쓰지 않는다(11월 14일 사용자 결정)
    const isBlood = () => !!bloodView(G.current.heroes[mySeat]);   // 손님은 스냅샷 h.bdv
    // Gambler 002 — 새 키 칸 없이 기존 행동 키를 빌린다(gamblerData.js GM_SLOTS). 해금 시험 중에는 BLOOD-001 캐릭터도 이쪽이 먼저다
    const isGm = () => !!gamblerView(G.current.heroes[mySeat]);    // 손님은 스냅샷 h.gmv
    const isEn = () => !!engineerView(G.current.heroes[mySeat]);   // Engineer 003 — 손님은 스냅샷 h.env(획득 루트 시험 중 빌린 기술도)
    const isNc = () => !!necroView(G.current.heroes[mySeat]);   // Necromancer 004 — 손님은 스냅샷 h.ncv
    const nqTr = () => nqView(G.current.heroes[mySeat])?.tr;   // Necromancer 004 획득 루트 시험 중
    const iqTr = () => iqView(G.current.heroes[mySeat])?.tr;   // Illusionist 005 획득 루트 시험 중
    const wqTr = () => wqView(G.current.heroes[mySeat])?.tr;   // Wyvern Knight 006 획득 루트 시련 · 결투 중
    const lqTr = () => lqView(G.current.heroes[mySeat])?.tr;   // Leviathan 007 획득 루트 붕괴 탈출 중
    const isIl = () => !!illusionView(G.current.heroes[mySeat]);   // Illusionist 005 — 손님은 스냅샷 h.ilv
    const isWy = () => !!wyvernView(G.current.heroes[mySeat]);   // Wyvern Knight 006 — 손님은 스냅샷 h.wyv
    const isWm = () => !!weaponmasterView(G.current.heroes[mySeat]);   // Weapon Master 008 — 손님은 스냅샷 h.wmv
    const isKs = () => !!kitsuneView(G.current.heroes[mySeat]);   // Kitsune 009 — 손님은 스냅샷 h.ksv
    const isLv = () => !!leviathanView(G.current.heroes[mySeat]);   // Leviathan 007 — 손님은 스냅샷 h.levv
    const isCk = () => !!checkmaterView(G.current.heroes[mySeat]);   // CHECKMATER 012 — 손님은 스냅샷 h.ckv
    const isWk = () => !!wukongView(G.current.heroes[mySeat]);   // WUKONG 013 — 손님은 스냅샷 h.wkv
    const isHr = () => !!blackdragonView(G.current.heroes[mySeat]);   // BLACK DRAGON 014 — 손님은 스냅샷 h.hrv
    const dcJob = () => dancerView(G.current.heroes[mySeat])?.job || "";
    const isSp = () => !!sxView(G.current.heroes[mySeat]);   // 총사 2차 섬멸자(각성 · 각성 시험) — 손님은 스냅샷 h.spec   // 무희 010 · 011 — 손님은 스냅샷 h.dcv
    const kmap = () => keyMap(bindsRef.current, keyOrder(keyWhoOf(G.current.heroes[mySeat])));
    const BLOOD_OFF = /^(use\d|adv|advUlt|healMode)$/;
    const GM_OFF = /^(use\d|adv|advUlt|healMode|skill|wskill|b[A-Z]\w*)$/;   // 일반 스킬 칸 · 큰 기술 · 전직 · 무기 스킬 · 혈 행동은 쓰지 않는다
    function pressAct(a) {
      const lt = lqTr();
      if (lt) {                                     // 붕괴 탈출 — 마지막 수문 앞에서만 R = 임시 고래의 도약(포인터 자리, 없으면 선 자리)
        if (a === "use5") { const g = G.current, h = g.heroes[mySeat], p = pointerSkillPt(h, g.cam, skillPointer.current); return void act("lq", { op: "skill", s: "R", ...(p ? { x: p[0], y: p[1] } : {}) }); }
        if (GM_OFF.test(a) || a === "fire") return;
      }
      if (wqTr()) {                                 // 시련 동안은 평타 키 = 시련 일격만(레벨 · 장비 · 직업과 관계없이)
        if (a === "fire") return void act("wq", { op: "skill", s: "strike" });
        if (GM_OFF.test(a)) return;
      }
      if (iqTr()) {                                 // 시험 동안은 시험 기술만(레벨 · 장비 · 직업과 관계없이)
        if (IQ_KEY_SKILL[a]) return void act("iq", { op: "skill", s: IQ_KEY_SKILL[a] });
        if (GM_OFF.test(a) || a === "fire") return;
      }
      const tr = nqTr();
      if (tr) {                                     // 시험 동안은 시험 기술 · 명령만(레벨 · 장비 · 직업과 관계없이)
        if (NQ_KEY_SKILL[a]) return void act("nq", { op: "skill", s: NQ_KEY_SKILL[a] });
        if (NQ_KEY_CMD[a] && NQ_TRIALS[tr.id]?.cmd) return void act("nq", { op: "cmd", c: NQ_KEY_CMD[a] });
        if (GM_OFF.test(a) || a === "fire" || a === "dash") return;
      }
      // 크리스마스 무기를 든 히든 직업 — 무기 스킬 키는 크리스마스 무기 스킬로(12월 13일 사용자). 도박꾼은 그 키가 도파민이라 화면 단추로만
      if (a === "wskill" && !isGm() && isXmasWeapon(heldSpecial(G.current.heroes[mySeat] || {}))) { chargeRef.current = false; lastWaim.current = null; return void act("wskill", true); }
      if (isNc()) {
        if (NC_BY_ACT[a]) return void act("hidden", { op: "use", s: NC_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isIl()) {
        if (IL_BY_ACT[a]) return void act("hidden", { op: "use", s: IL_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isWy()) {
        if (a === SLASH.act) return slashAction("start");
        if (WY_BY_ACT[a]) return void act("hidden", { op: "use", s: WY_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isLv()) {
        if (LV_BY_ACT[a]) return void act("hidden", { op: "use", s: LV_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isSp()) {                                 // 총사 2차 섬멸자 — 권총 · 대쉬와 주력기 9종만
        if (SP_BY_ACT[a]) return void act("hidden", { op: "use", s: SP_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isKs()) {                                 // Kitsune 009 — 평타 · 대쉬와 전용 스킬만(SHIFT 쌍월귀환)
        if (KS_BY_ACT[a]) return void act("hidden", { op: "use", s: KS_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isHr()) {                                 // BLACK DRAGON 014 — 평타 · 대쉬와 전용 스킬만
        if (HR_BY_ACT[a]) return void act("hidden", { op: "use", s: HR_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isCk()) {                                 // CHECKMATER 012 — 평타 · 대쉬와 전용 스킬만
        if (CK_BY_ACT[a]) return void act("hidden", { op: "use", s: CK_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isWk()) {                                 // WUKONG 013 — 평타 · 대쉬와 전용 스킬만
        if (WK_BY_ACT[a]) return void act("hidden", { op: "use", s: WK_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (dcJob()) {                                // 무희 010 · 011 — 전용 기술(무기 스킬 키는 무기 칸) · 011 체온 키
        const by = dcJob() === FLAME_ID ? FL_BY_ACT : FR_BY_ACT, ti = dcJob() === FROST_ID ? FR_TEMP_ACTS.indexOf(a) : -1;
        if (ti >= 0) return void act("hidden", { op: "temp", tier: ti });
        if (by[a]) return void act("hidden", { op: "use", s: by[a] });
        if (GM_OFF.test(a) || FR_TEMP_ACTS.includes(a)) return;
      }
      if (isWm()) {                                 // Weapon Master 008 — 슬롯 명령 1~8 · 무기 메뉴 · 평타 · 대쉬 · 말걸기
        const wi = WM_KEYS.indexOf(a);
        if (wi >= 0) return void act("hidden", { op: "use", s: wi });
        if (a === WM_MENU_ACT) { const v = waView(G.current.heroes[mySeat]); if (!v || v.ok) wmMenuRef.current(); return; }   // 각성 시험 중에는 무기를 바꿀 수 없어 메뉴를 열지 않는다(12월 19일)
        if (GM_OFF.test(a)) return;
      }
      if (isEn()) {
        if (EN_BY_ACT[a]) return void act("hidden", { op: "use", s: EN_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isGm()) {
        if (GM_BY_ACT[a]) return void act("hidden", { op: "use", s: GM_BY_ACT[a] });
        if (GM_OFF.test(a)) return;
      }
      if (isBlood() && a === "skill") a = "bField";
      if (isBlood() && BLOOD_OFF.test(a)) return;
      if (a === "fire") act("fire", true);          // 누르고 있는 동안 평타
      else if (a === "skill") act("skill");
      else if (a === "wskill") { const sp = heldSpecial(G.current.heroes[mySeat] || {}); chargeRef.current = sp === "blood_gun"; lastWaim.current = null; act(HOLD_WSK.has(sp) ? "wcharge" : "wskill", true); }
      else if (a === "bShot") { chargeRef.current = true; lastWaim.current = null; act("blood", { op: "press", s: "shot" }); }   // BLOOD-001 적혈탄 — 누르고 있는 동안 차징
      else if (a === "bConv") act("blood", { op: "convert" });
      else if (a === "bSmash") { chargeRef.current = true; lastWaim.current = null; act("blood", { op: "press", s: "smash" }); }   // 혈수 강타 — 누르고 있는 동안 차징
      else if (a === "bSword") act("blood", { op: "sword" });
      else if (a === "bVeil") act("blood", { op: "press", s: "veil" });   // 혈막 — 한 번 누르면 15초 지속
      else if (a === "bWave") act("blood", { op: "press", s: "wave" });   // 혈류 파동 — 포인터 자리(없으면 가까운 적)에서 퍼진다
      else if (a === "bHook") act("blood", { op: "press", s: "hook" });   // 혈쇄 갈고리 — 겨눈 쪽 적 앞으로 끌려간다
      else if (a === "bField") act("blood", { op: "press", s: "field" });   // 혈역 증폭 — 누르고 있는 동안 유지
      else if (a === "bPierce") act("blood", { op: "press", s: "pierce" });   // 11월 16일 — 흑혈 관통 · 혈해 개문 · 혈형 군단 · 원초의 혈맥(자동 차징) · 원초적 지배
      else if (a === "bSea") act("blood", { op: "press", s: "sea" });
      else if (a === "bLegion") act("blood", { op: "press", s: "legion" });
      else if (a === "bOrigin") act("blood", { op: "press", s: "origin" });
      else if (a === "bAwake") act("blood", { op: "press", s: "awake" });
      else if (a === "adv") act("adv", { op: "use" });   // 전직 스킬 — 방장이 판정한다(손님 화면에서 먼저 그리지 않는다)
      else if (a === "advUlt") act("adv", { op: "ult" });   // 소환술사 궁극기 거대 정령 — 방장이 판정한다
      else if (a === "healMode") act("adv", { op: "mode" });   // 치유사 평타 바꾸기 — 방장이 판정한다
      else if (a === "dash") act("dash");
      else if (a === "talk") act("talk");
      else if (a.startsWith("pot")) {                // 물약 칸 — 넣어 둔 물약을 마신다
        const hero=G.current.heroes[mySeat];
        const id = hero?.dvs>=0&&a==="pot1"?"heal_s":(hero?.bag.qs||[])[Number(a.slice(3))-1];
        if (id) act("shop", { op: "puse", id });
      }
      else if (a.startsWith("use")) {                // 스킬 칸 — 일반 칸 1 · 2 · 직업 칸(가방 "스킬" 탭에서 넣은 것)
        const ks = G.current.heroes[mySeat]?.bag?.ks;
        const id = ks && (a === "use5" ? ks.job : ks.g[Number(a.slice(3)) - 1]);
        if (id) act("use", id);
      }
      else if (a === "chat") openChat();
      else if (a === "stat") toggleWin(statOpen, setStatOpen);
      else if (a === "bag") toggleWin(bagOpen, setBagOpen);
      else if (a === "title") toggleWin(titleOpen, setTitleOpen);
      else if (a === "party") toggleWin(partyOpen, setPartyOpen);
      else if (a === "skills") toggleWin(skOpen, setSkOpen);   // 스킬 설명 창 — 입력 칸에서는 onKey 가 먼저 거른다
    }
    function releaseAct(a) {
      if (a === SLASH.act && slashSource.current === "key") return slashAction("release");
      if (nqTr() && (NQ_KEY_SKILL[a] || NQ_KEY_CMD[a] || GM_OFF.test(a))) { if (MOVE_ACTS[a]) releaseDir(MOVE_ACTS[a]); return; }
      if (wqTr() && (a === "fire" || GM_OFF.test(a))) { if (MOVE_ACTS[a]) releaseDir(MOVE_ACTS[a]); return; }
      if (iqTr() && (IQ_KEY_SKILL[a] || GM_OFF.test(a))) { if (MOVE_ACTS[a]) releaseDir(MOVE_ACTS[a]); return; }
      if (isNc() && (NC_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isIl() && (IL_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isWy() && (WY_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isLv() && (LV_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isWm() && (WM_KEYS.includes(a) || a === WM_MENU_ACT || GM_OFF.test(a))) return;
      if (isKs() && (KS_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isCk() && (CK_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isWk() && (WK_BY_ACT[a] || GM_OFF.test(a))) return void (WK_UP.has(WK_BY_ACT[a]) && act("hidden", { op: "up", s: WK_BY_ACT[a] }));   // 천근추 · 대소여의는 떼는 것도 기술이다
      if (isHr() && (HR_BY_ACT[a] || GM_OFF.test(a))) return void (HR_BY_ACT[a] === "heaven" && act("hidden", { op: "up", s: "heaven" }));   // 참천멸룡은 떼는 순간 나간다
      if (dcJob() && (FL_BY_ACT[a] || FR_BY_ACT[a] || FR_TEMP_ACTS.includes(a) || GM_OFF.test(a))) return;
      if (isGm() && (GM_BY_ACT[a] || GM_OFF.test(a))) return;
      if (isEn() && (EN_BY_ACT[a] || GM_OFF.test(a))) return;
      if (a === "skill" && isBlood()) a = "bField";
      if (MOVE_ACTS[a]) releaseDir(MOVE_ACTS[a]);   // 놓는 것은 늘 받는다 — 레이스가 끝난 뒤에도 방향이 남지 않게
      if (a === "fire") act("fire", false);
      if (a === "wskill") { chargeRef.current = false; act("wcharge", false); }
      if (a === "bShot") { chargeRef.current = false; act("blood", { op: "release", s: "shot" }); }
      if (a === "bSmash") { chargeRef.current = false; act("blood", { op: "release", s: "smash" }); }
      if (a === "bField") act("blood", { op: "release", s: "field" });
    }
    function onKey(e) {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (waitKey || eventOpen || fishingShop) return; // 설정·이벤트 창이 자체 키 입력을 받는다
      if (routeWinRef.current) return;   // 획득 루트 조사 창 — Space · Enter 는 대사 넘기기, 다른 키도 창 뒤에서 기술로 나가지 않게(12월 19일 사용자 「키 겹침」, 12월 28일 모든 루트로 넓힘)
      const a = kmap()[e.code];
      if (!a) return;
      e.preventDefault();
      if (loadRef.current && !loadRef.current.end) return;   // 맵을 불러오는 중 — 다 된 뒤에 움직인다
      if (MOVE_ACTS[a]) { if (!e.repeat && moveKeysOn(moveModeRef.current, inRaceRef.current)) pressDir(MOVE_ACTS[a]); return; }   // 마우스 방식에서는 이동키가 꺼져 있다
      if (e.repeat) return;
      pressAct(a);
    }
    function onUp(e) { releaseAct(kmap()[e.code]); }
    /* 마우스 버튼 — 키 설정에서 넣은 버튼만. 좌클릭 · 우클릭 · 휠 클릭은 게임 판(캔버스) 위에서 누를 때만 듣는다(창 · 버튼 클릭은 그대로).
       옆 버튼은 어디서 눌러도 듣고 브라우저 뒤로 · 앞으로 가기를 막는다. 마우스 이동 방식에서는 우클릭(맥 Ctrl+클릭)이 걷기 몫이라 쉰다 */
    function mouseAct(e) {
      const code = mouseCode(e.button);
      if (!code || waitKey || performance.now() - touchAt.current < TOUCH_MOUSE_MS) return null;   // 터치가 흉내 낸 클릭은 버린다
      const a = kmap()[code];
      if (!a) return null;
      const side = e.button >= 3;
      if (!side && e.target !== cvsRef.current) return null;
      const t = e.target;
      if (side && t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return null;
      if (isMouseMode(moveModeRef.current) && (e.button === 2 || (e.button === 0 && e.ctrlKey))) return null;
      return { code, a, side };
    }
    function onMouseDown(e) {
      if (e.button === 2 && slashSource.current != null) return slashAction("cancelAll");
      const m = mouseAct(e);
      if (!m) return;
      e.preventDefault();                           // 휠 클릭 자동 스크롤 · 옆 버튼 페이지 이동을 막는다
      if (mouseHeld.current.has(m.code)) return;
      mouseHeld.current.set(m.code, m.a);
      if (MOVE_ACTS[m.a]) { if (moveKeysOn(moveModeRef.current, inRaceRef.current)) pressDir(MOVE_ACTS[m.a]); return; }
      pressAct(m.a);
    }
    function onMouseUp(e) {
      const code = mouseCode(e.button);
      if (code && e.button >= 3 && kmap()[code]) e.preventDefault();
      const a = code && mouseHeld.current.get(code);
      if (!a) return;
      mouseHeld.current.delete(code);
      releaseAct(a);
    }
    const onAux = (e) => { if (e.button >= 3 && kmap()[mouseCode(e.button)]) e.preventDefault(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onUp);
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    window.addEventListener("auxclick", onAux);
    const onBlur = () => { slashAction("cancelAll"); chargeRef.current = false; skillPointer.current=null; dragRef.current=null; mouseHeld.current.clear(); clearDirs(); act("fire", false); act("wcharge", "cancel"); act("blood", { op: "cancel", s: "shot" }); if (isWk()) WK_UP.forEach((s) => act("hidden", { op: "up", s })); if (isHr()) act("hidden", { op: "up", s: "heaven" }); };
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onUp);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      window.removeEventListener("auxclick", onAux);
      window.removeEventListener("blur", onBlur);
    };
  }, [act, slashAction, mySeat, pressDir, releaseDir, clearDirs, openChat, toggleWin, waitKey, eventOpen, fishingShop, statOpen, bagOpen, titleOpen, partyOpen, skOpen]);

  // 키 설정 창 — 고른 칸에 다음으로 누른 키나 마우스 버튼을 넣는다. Esc 는 그만두기, Backspace · Delete 는 비우기
  useEffect(() => {
    if (!waitKey) return;
    const onKey = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === "Escape") return setWaitKey(null);
      if (e.code === "Backspace" || e.code === "Delete") setBinds((b) => clearKey(b, waitKey.id, waitKey.slot));
      else setBinds((b) => bindKey(b, waitKey.id, waitKey.slot, e.code, activeActs(keyWhoOf(G.current.heroes[mySeat]))));
      setWaitKey(null);
    };
    // 좌클릭은 기다리는 그 칸 위에서 눌러야 넣는다 — 다른 곳 좌클릭은 그만두기(다른 칸 · 닫기 버튼을 그대로 누른다). 다른 버튼은 어디서 눌러도 넣는다
    const onMouse = (e) => {
      const code = mouseCode(e.button);
      if (!code || performance.now() - touchAt.current < TOUCH_MOUSE_MS) return;
      if (e.button === 0 && !e.target?.closest?.(".rpg-key-slot.wait")) return setWaitKey(null);
      e.preventDefault();
      e.stopPropagation();
      setBinds((b) => bindKey(b, waitKey.id, waitKey.slot, code, activeActs(keyWhoOf(G.current.heroes[mySeat]))));
      setWaitKey(null);
      // 같은 버튼의 뒤따르는 클릭 · 오른쪽 메뉴 · 옆 버튼 페이지 이동을 막는다(칸이 다시 기다림으로 바뀌지 않게). 버튼을 뗀 뒤 잠깐만
      const eat = (ev) => { if (ev.type === "contextmenu" || ev.button === e.button) { ev.preventDefault(); ev.stopPropagation(); } };
      const kinds = ["click", "auxclick", "contextmenu", "mouseup"];
      kinds.forEach((k) => window.addEventListener(k, eat, true));
      const done = (ev) => {
        if (ev.button !== e.button) return;
        window.removeEventListener("mouseup", done, true);
        setTimeout(() => kinds.forEach((k) => window.removeEventListener(k, eat, true)), BIND_EAT_MS);
      };
      window.addEventListener("mouseup", done, true);
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("mousedown", onMouse, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("mousedown", onMouse, true);
    };
  }, [waitKey, mySeat]);

  /* 채팅 — 방장을 거치지 않고 서버의 모두에게 바로 보낸다. 파티 채팅은 같은 파티만 띄운다 */
  const seatsRef = useRef(seats);
  useEffect(() => { seatsRef.current = seats; }, [seats]);
  useEffect(() => {
    if (!room) return;
    return room.on("chat", (d, from) => {
      if (!d || typeof d.t !== "string") return;
      const text = d.t.trim().slice(0, CHAT.max);
      if (!text) return;
      const pi = seatsRef.current.findIndex((st) => st && st.id === from);
      if (pi < 0) return;
      const g = G.current;
      const me = g.heroes[mySeat];
      const party = d.s === "party";
      if (party && (!me || !me.pty || me.pty !== d.p)) return;
      if (me && blocks(me, seatsRef.current[pi].name)) return;   // 차단한 사람의 채팅 · 말풍선은 띄우지 않는다(block.js)
      if (!g.bubbles) g.bubbles = {};
      g.bubbles[pi] = { text, until: performance.now() + CHAT.bubble * 1000 };
      pushChat({ kind: party ? "party" : "all", name: seatsRef.current[pi].name || "모험가", text });
    });
  }, [room, mySeat, pushChat]);
  const sendChat = () => {
    const text = chatText.trim().slice(0, CHAT.max);
    if (!text) { setChatOpen(false); return; }
    const wait = CHAT.gap * 1000 - (Date.now() - chatAt.current);
    if (wait > 0) return setChatErr(`${Math.ceil(wait / 100) / 10}초 뒤에 보낼 수 있습니다.`);
    const g = G.current;
    const me = g.heroes[mySeat];
    // 관리자 명령어 — "/" 로 시작하면 채팅으로 보내지 않고 방장에게 명령으로 보낸다(adminCmd.js). 결과는 알림 줄로 온다
    if (text.startsWith("/")) {
      if (!me || !me.admin) return setChatErr("관리자만 쓸 수 있는 명령입니다.");
      act("cmd", text);
      setChatText(""); setChatErr(""); setChatOpen(false);
      return;
    }
    const party = chatScope === "party";
    if (party && (!me || !me.pty)) return setChatErr("파티에 들어가야 파티 채팅을 쓸 수 있습니다.");
    chatAt.current = Date.now();
    room?.send("chat", { t: text, s: party ? "party" : "all", p: party ? me.pty : 0 });
    if (!g.bubbles) g.bubbles = {};
    g.bubbles[mySeat] = { text, until: performance.now() + CHAT.bubble * 1000 };
    pushChat({ kind: party ? "party" : "all", name: names[mySeat] || "모험가", text, mine: true });
    setChatText("");
    setChatErr("");
    setChatOpen(false);
    setEmoOpen(false);
  };
  // 오래된 줄이 흐려지게 1초마다 시각을 새로 한다
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  /* 통신 */
  useEffect(() => {
    if (!room) return;
    const offs = [];
    if (isHost) {
      offs.push(room.on("input", (d) => rpgInput(G.current, d)));   // 규칙에 넘기기는 서버와 같이 쓴다(rpgInput.js)
      offs.push(room.on("ping", (d, from) => {
        if (d && Number.isFinite(d.t) && seatsRef.current[d.cls]?.id === from)
          room.send("pong", { t: d.t, cls: d.cls });
      }));
      offs.push(room.on("rjoin", (d) => {
        const g = G.current;
        // 보낸 사람 id(who)가 그 자리 주인과 같을 때만 싣는다 — 떠난 사람의 늦은 기록이 새 사람에게 실리지 않게
        if (d && Number.isInteger(d.cls) && d.cls >= 0 && d.cls < RPG_CREW_MAX && typeof d.who === "string") rpgJoin(g, d.cls, d.data, d.who);
      }));
    } else {
      let last = Date.now();
      let verSeen;
      let snapFrom = "", snapQ = 0;                 // 마지막으로 반영한 스냅샷 — 방장이 바뀌면 처음부터 센다
      const measureNet = diagOn();
      offs.push(room.on("rsnap", (d, from, size) => {
        // 지금 방장이 보낸 것만 — 방장이 둘 생긴 사이 다른 방장의 스냅샷은 자리 번호가 달라 남의 영웅이 내 자리에 실린다
        if (!room.viaServer && hostId && from && from !== hostId) return;
        last = Date.now();
        if (measureNet) {
          const n = netRef.current;
          n.snaps.push(performance.now());
          if (n.snaps.length > 512) n.snaps.shift();
          if (Number.isFinite(size)) { n.sizes.push(size); if (n.sizes.length > 100) n.sizes.shift(); }
        }
        const g = G.current;
        if (from !== snapFrom) { snapFrom = from; snapQ = 0; }
        const stale = d.q && d.q <= snapQ;          // 늦게 도착한 옛 스냅샷 — 상태는 버리고 연출만 쓴다
        if (d.q && !stale) snapQ = d.q;
        const applyAt = measureNet ? performance.now() : 0;
        if (!stale) rpgApply(g, d);
        if (d.o) rpgApplyOut(g, d.o);
        if (measureNet) {
          const a = netRef.current.apply;
          a.push(performance.now() - applyAt);
          if (a.length > 100) a.shift();
        }               // 연출은 스냅샷에 함께 온다
        if (stale) return;
        if (d.ver !== verSeen) { verSeen = d.ver; setOldHost(d.ver === "srv" ? false : compareBuild(d.ver)); }   // 전용 서버는 화면과 함께 배포된다
        // 방장이 아는 내 입력이 내 키와 다르면(끊긴 사이 잃었다) 잠시 기다렸다가 다시 보낸다
        const h = g.heroes[mySeat];
        // 마우스 이동 — 보낸 지 한참인데 방장이 아직 받지 못했으면(번호가 모자란다) 같은 점을 새 번호로 다시 보낸다
        const lm = lastMvRef.current;
        if (h && h.dest && h.mvOk && lm && h.mvQ > (g.ackHoldQ || 0) && Date.now() - lm.at >= RESEND_AFTER && !trading(h)) {
          lm.at = Date.now(); sentAt.current = lm.at;
          const q = nextSeq(); h.mvQ = q; noteSent(g, q);
          sendInput({ cls: mySeat, kind: "mv", dir: { x: lm.x, y: lm.y, m: lm.m }, q });
        }
        if (!h || trading(h) || !h.echo || !h.loaded || h.down > 0 || Date.now() - sentAt.current < RESEND_AFTER) return;
        const want = holdKey(dirsRef.current), fire = fireRef.current ? 1 : 0;
        if (h.echo.hold === want && h.echo.fire === fire) return;
        sentAt.current = Date.now();
        if (h.echo.hold !== want) { const q = nextSeq(); noteSent(g, q); sendInput({ cls: mySeat, kind: "hold", dir: dirsRef.current.slice(), q }); }
        if (h.echo.fire !== fire) sendInput({ cls: mySeat, kind: "fire", dir: !!fire, q: nextSeq() });
      }));
      offs.push(room.on("rout", (d) => rpgApplyOut(G.current, d)));   // 옛 버전 방장은 연출을 따로 보낸다
      // 전용 서버 — 다른 기기가 이 캐릭터로 나중에 들어왔다. 서버는 이 기기의 저장을 멈췄다
      // 연결 진단을 켠 손님만 같은 입력 통로로 2초마다 왕복 시간을 잰다.
      if (diagOn()) {
        let pendingPing = null;
        offs.push(room.on("pong", (d, from) => {
          if (d && d.t === pendingPing && (room.viaServer || (from === hostId && d.cls === mySeat))) {
            const n = netRef.current;
            n.rtt.push(performance.now() - d.t);
            if (n.rtt.length > NET_DIAG.keep) n.rtt.shift();
            if (room.viaServer && typeof d.edge === "string") n.server = { edge: d.edge.slice(0, 8), tickMax: d.tickMax, snapMax: d.snapMax, at: performance.now() };
            pendingPing = null;
          }
        }));
        const ping = setInterval(() => {
          pendingPing = performance.now();
          const d = { t: pendingPing, cls: mySeat };
          if (room.toHost && !oldHostRef.current) room.toHost("ping", d);
          else room.send("ping", d);
        }, NET_DIAG.ping * 1000);
        offs.push(() => clearInterval(ping));
      }
      offs.push(room.on("kick", () => { acctRef.current = null; setAccount({ tok: "" }); setKicked(true); }));
      const watch = setInterval(() => setDropped(Date.now() - last > 6000), 2000);
      offs.push(() => clearInterval(watch));
      // 내 기록을 방장에게 알린다 — 실렸다는 게 보일 때까지 다시 보낸다. 방장이 바뀌면(hostId) 새 방장에게 다시 보낸다
      const mine = G.current.heroes[mySeat];
      if (mine) mine.loaded = 0;
      const tell = () => room.send("rjoin", { cls: mySeat, who: seatsRef.current[mySeat]?.id, data: myData() });
      tell();
      const again = setInterval(() => {
        const h = G.current.heroes[mySeat];
        if (h && h.loaded) return clearInterval(again);
        tell();
      }, 1000);
      offs.push(() => clearInterval(again));
    }
    return () => offs.forEach((off) => off && off());
  }, [room, isHost, hostId, mySeat]); // eslint-disable-line react-hooks/exhaustive-deps

  /* 소리 — 내가 있는 맵에서 난 것만, 나에게 온 것만 */
  const playSounds = useCallback((g) => {
    const me = g.heroes[mySeat];
    for (const f of g.fx) {
      if (f.played) continue;
      f.played = true;
      gamblerShowOn(f);                                 // 도박꾼 새 연출 — 처음 볼 때 한 번(잔광 시간도 화면에서만 더한다)
      illusionShowOn(f);                                // 마술사 — 처음 볼 때 두 겹 표시와 잔광 시간을 더한다(소리와 상관없이)
      if (!f.snd || sfx.isMuted()) continue;
      if (f.map && me && f.map !== me.map) continue;
      if (f.who !== undefined && f.who !== mySeat) continue;
      if (f.only >= 0 && f.only !== mySeat) continue;   // 그 사람에게만 보이는 연출(레비아탄 루트 낙석)
      if (f.snd === "shot") sfx.shot("arrow");
      else if (f.snd === "orb") sfx.shot("orb");
      else if (f.snd === "slash") sfx.shot("blade");
      else if (f.snd === "cannon") sfx.shot("shell");
      else sfx.play(f.snd);
    }
  }, [mySeat]);

  /* 루프 */
  useEffect(() => {
    const cvs = cvsRef.current;
    const ctx = cvs.getContext("2d");
    // 터치 화면에서는 픽셀 수를 줄여 합성 부담을 낮춘다. 게임 좌표와 PC 화질은 유지한다.
    const touchScreen = window.matchMedia("(pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, touchScreen ? 1.5 : 2);
    // 새 화면 구성(hud2)은 판이 커져서 그림 해상도를 화면 크기에 맞춘다 — 1160 × 760 그림을 늘리면 흐려 보였다(최대 2배)
    const res = newDuelRes();   // 결투가 끊길 때만 낮추는 선명도
    const fitCanvas = () => {
      const sc = (hud2Ref.current ? Math.min(2, Math.max(1, cvs.clientWidth / W)) : 1) * res.k;
      cvs.closest(".rpg-page")?.style.setProperty("--wz", hud2Ref.current ? Math.min(1.6, Math.max(1, cvs.clientWidth / 1160)).toFixed(3) : "1");   // 새 화면 구성 — 화면이 커진 만큼 창(가방 · 스탯 · 설정) 글씨도 키운다
      const bw = Math.round(W * dpr * sc);
      if (cvs.width === bw) return;
      cvs.width = bw;
      cvs.height = Math.round(H * dpr * sc);
      ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
    };
    fitCanvas();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fitCanvas) : null;
    ro?.observe(cvs);
    bgsRef.current = {};                              // 그림 파일이 없을 때만 drawRpg 가 코드로 채운다
    resetWbIntro();                                   // 월드보스 등장 연출 — 새 세계(서버 옮김)의 보스를 새 출현으로 착각하지 않게
    watchImages();                                    // 맵 불러오기 가림막 — 새로 부르는 그림을 센다
    const warm = setTimeout(() => LOAD_ART_ALL.forEach((u) => fetch(u).catch(() => {})), 1500);   // 불러오기 화면 일러스트를 미리 받아 둔다(fetch 라 가림막이 세지 않는다)

    let raf, last = performance.now(), hudAt = 0, sinceSnap = 0, saved = "", lastMap = "", lastNote = null, noticeDone = false, loadMap = "", loadUi = 0, lastZone = "";
    const zoneSeen = {};   // 새 광장 구역 이름을 띄운 때(ms) — 같은 구역은 PLAZA_ZONE.rest 동안 다시 띄우지 않는다
    const loop = (now) => {
      // 첫 프레임의 시각은 루프를 건 시각보다 앞설 수 있다 — 거꾸로 가지 않게 막는다
      const real = Math.max(0, (now - last) / 1000);
      last = now;
      const g = G.current;
      if (isHost) {
        // 방장 기기가 느려도(초당 프레임이 적어도) 세계 시간은 제 속도로 흐르게 잘게 나눠 돌린다
        for (let left = Math.min(real, CATCH_UP); left > 0; left -= STEP_MAX) rpgStep(g, Math.min(left, STEP_MAX));
        sinceSnap += real;
        const seated = g.heroes.filter(Boolean).length;
        const every = 1 / snapHz(seated);
        if (seated < SNAP_MIN_SEATED) {
          // 혼자일 때는 받을 손님이 없다 — 받는 사람이 없어도 보낸 1통은 한도로 세므로 보내지 않는다.
          // 연출(g.out)은 보낼 곳이 없으니 비운다(방장 화면은 g.fx 로 직접 그린다)
          sinceSnap = 0;
          if (g.out.length) g.out.length = 0;
        } else if (sinceSnap >= every) {
          sinceSnap = Math.min(sinceSnap - every, every);   // 프레임이 듬성해도 정한 빈도를 지킨다
          // 연출도 스냅샷 한 통에 실어 메시지 수를 줄인다
          const snap = rpgPack(g);
          snap.q = nextSeq();                       // 손님은 이 번호보다 작은 스냅샷이 늦게 오면 버린다
          if (g.out.length) {
            snap.o = g.out.splice(0, OUT_PER_SNAP);
            if (g.out.length > OUT_KEEP) g.out.splice(0, g.out.length - OUT_KEEP);   // 너무 밀리면 오래된 것부터 버린다(새 연출은 남긴다)
          }
          room?.send("rsnap", snap);
        }
      } else {
        // 손님 화면도 실제로 흐른 시간만큼 잘게 나눠 돈다 — 한 프레임을 STEP_MAX 로 자르면 프레임이 끊길 때마다
        // 내 시계가 실제보다 뒤처져, 서버 위치와 견주는 때가 어긋나 걷다가 뒤로 당겨졌다(느린 기기 · 스킬 연출이 많을 때)
        for (let left = Math.min(real, GUEST_CATCH_UP); left > 0; left -= STEP_MAX) rpgStepVisual(g, Math.min(left, STEP_MAX));
      }
      // 관리자 /직업 · 원소 전환 물약 — 방장은 자리 소식의 겉모습을 고치고, 바뀐 사람은 이 기기 기록 · 다시 들어갈 때의 모습을 고친다
      const lookPatch = (r) => ({ ...(r.job ? { job: r.job } : {}), ...(r.elem ? { elem: r.elem } : {}), ...(r.gender ? { gender: r.gender } : {}) });
      if (g.relook && g.relook.length) g.relook.splice(0).forEach((r) => {
        const mine = r.pi === g.mySeat;
        if (mine && !TEST_MODE) forceLook(lookPatch(r));   // 테스트 모드는 이 기기 기록을 고치지 않는다
        relookRef.current?.(r.who, lookPatch(r), mine);
      });
      if (g.relooks && g.relooks.length) g.relooks.splice(0).forEach((r) => {
        if (r.who !== g.mySeat) return;
        if (!TEST_MODE) forceLook(lookPatch(r));
        relookRef.current?.(null, lookPatch(r), true);
      });
      netRef.current.frames += 1;
      netRef.current.total += 1;                   // 관리 화면에 알리는 fps
      playSounds(g);
      tickBossBars(g, now / 1000);
      const tk = talkRef.current;                   // NPC 앞으로 가던 길이 끝났으면 말을 건다
      if (tk) {
        const mh = g.heroes[mySeat];
        if (!mh || mh.map !== tk.map || mh.down > 0 || now - tk.at > MV_UI.talkWait) talkRef.current = null;
        else if (!mh.dest) {
          talkRef.current = null;
          if (tk.gift !== undefined) actRef.current?.("train", { op: "gift", id: tk.gift });   // 선물 상자 곁에 닿았다 — 연다
          else if (tk.herb !== undefined) actRef.current?.("herb", { op: "go", i: tk.herb });   // 약초 곁에 닿았다 — 채집
          else if (npcNear(mh)?.id === tk.id) actRef.current?.("talk");
        }
      }
      // 월드보스 등장 연출 — 불러오기 가림막이 걷히기 시작하면 띄운다(worldBossIntro.js, 화면에만)
      const wbMe = g.heroes[mySeat];
      tickWbIntro(g, !!wbMe && wbMe.map === loadMap && !(loadRef.current && !loadRef.current.end), sfx.play);
      tickBwIntro(g, wbMe, !!wbMe && wbMe.map === loadMap && !(loadRef.current && !loadRef.current.end), sfx.play, sfx.musicTo);   // 침몰 방파제 입장 연출(화면에만)
      if (XMAS_SHOW) {
        const f = wbMe?.map === ICE_FISHING_MAP.id ? wbMe.fsh : 0;
        if (Array.isArray(f) && f[3] && f[3] !== fishSeen.current && CATCHES[f[5]]) {   // 판정이 던지기를 받았다 — 그 값으로 놀이 시작
          fishSeen.current = f[3]; fishLine.current = 1;
          dispatchFishing({ type: "cast", now: fishingClock.current, wait: f[4], catch: CATCHES[f[5]], q: f[3], spot: { x: f[0], y: f[1] }, origin: { x: wbMe.x, y: wbMe.y } });
        }
        const cast = fishingCast.current;
        g.fishingLine = null;
        if (cast && wbMe?.map === ICE_FISHING_MAP.id && wbMe.down <= 0) {
          if (Math.hypot(wbMe.x - cast.origin.x, (wbMe.y - cast.origin.y) / RPG.squash) > ICE_FISHING_MAP.moveCancel) {
            dispatchFishing({ type: "cancel", moved: true });
          } else {
            // 숨은 탭과 멈춘 화면의 시간은 입질에 포함하지 않는다.
            if (!document.hidden) fishingClock.current += Math.min(real, 0.1) * 1000;
            const progress = reelBeat(cast, fishingClock.current).progress;
            if (progress >= 1) dispatchFishing({ type: "tick", now: fishingClock.current });
            else {
              g.fishingLine = { cast, now: fishingClock.current, biting: progress >= 0 };
              if (progress >= 0 && fishLine.current === 1) {   // 입질 — 남의 화면 찌도 흔든다(한 번만 보낸다)
                fishLine.current = 2; act("train", { op: "iceFishing", line: { ...cast.spot, b: 1 } });
              }
            }
          }
        } else if (cast) dispatchFishing({ type: "cancel" });
      }
      const k0 = res.k;
      if (stepDuelRes(res, wbMe?.map === "arena", frameMs(), real) !== k0) fitCanvas();   // 그리기 바로 앞이라 빈 화면이 보이지 않는다
      perfFrame(now);
      perfDraw(() => drawRpg(ctx, g, bgsRef.current));
      drawGuideArrow(ctx, g, guideRef.current, now);
      if (wbMe?.map !== ICE_FISHING_MAP.id) drawWbIntroHud(ctx, g);
      drawBwIntroHud(ctx);
      // 맵 불러오기 — 내 맵이 바뀌면 가림막을 띄우고, 가림막 뒤에서 그린 그림이 다 오면 걷는다
      const lm = g.heroes[mySeat];
      if (lm && lm.map !== loadMap) {
        const first = !loadMap;
        if (loadMap === ICE_FISHING_MAP.id) setFishingShop(false);
        // 곡이 달라지는 맵이면 가림막과 함께 지금 곡을 끈다(처음 들어올 때는 바로)
        if (sfx.trackOfMap(lm.map) !== sfx.trackOfMap(loadMap)) sfx.musicFadeOut(first ? 0.05 : undefined);
        loadMap = lm.map;
        const solo = !!MAPS[lm.map]?.solo;          // 솔로 아레나 — 상대 소개 창이 그 사이를 대신한다(가림막이 소개를 덮지 않게)
        loadRef.current = solo ? null : { ...loadStart(lm.map, now), toast: !first };
        loadHoldRef.current?.();
        loadUi = now;
        setMapLoad((v) => solo ? null : ({ name: MAPS[lm.map]?.name || "", ...loadInfo(lm.map, MAPS[lm.map]), tip: randomTip(v?.tip), p: 0, out: false }));
      }
      const L = loadRef.current;
      sfx.musicSync(lm?.map, !!(L && !L.end));   // 테스트 서버 광장 겨울곡 — 낮밤이 바뀌면 곡을 갈아 낀다
      if (L && !L.end) {
        loadStep(L, now);
        if (L.end) {
          setMapLoad((v) => v && { ...v, p: 1, out: true });
          sfx.musicFadeIn(sfx.trackOfMap(L.map));   // 가림막이 걷힐 때 그 맵 곡을 서서히 켠다
          if (L.toast) setToast({ name: MAPS[L.map]?.name || "", at: now });
        } else if (now - loadUi >= 90) { loadUi = now; setMapLoad((v) => v && { ...v, p: L.p }); }
      } else if (L && now - L.end >= MAP_LOAD.fadeMs) { loadRef.current = null; setMapLoad(null); }
      if (now - hudAt >= (fxLoaded() ? HUD_MS_LOAD : HUD_MS)) {
        hudAt = now;
        const me = g.heroes[mySeat];
        // Engineer 003 최종 시험을 막 통과하면 중앙 단말기 창을 연다 — 처음이면 금고 문 컷신 뒤 계약 창(EngineerQuestPanel)
        if (me) { const on = me.dvs >= 0; if (on && !duelOnRef.current) closeAll(); duelOnRef.current = on; }   // 결투가 시작되면 열어 둔 창을 닫는다 — 4대4 는 길드원이 수락해도 시작한다
        if (me) { const won = VIDEO_CUTS["eq-vault"].live && me.map === "eng-trial" && eqHas(me, "won") && !eqHas(me, "claim"); if (won && eqWonRef.current === false) { closeAll(); setEqOpen("trl-console"); } eqWonRef.current = won; }
        setHud(me ? {
          lv: me.lv, xp: me.xp, need: needXp(me.lv), hp: Math.max(0, Math.round(me.hp)), max: me.max,
          coins: me.coins, quest: { ...me.quest }, sk: me.sk, down: me.down, map: me.map, near: npcNear(me), herb: herbNear(g, me), gath: !!me.gath,
          bspot: (() => { const rq = rqNear(me); if (rq) return rq; const s = spotNear(me); if (s) return { name: s.name, line: spotLine(me, s) }; const q = gmSpotNear(me); return q ? { name: q.name, line: gmSpotLine(me, q) } : null; })(),   // BLOOD-001 · Gambler 002 조사 자리
          st: { ...me.st }, left: statLeft(me), loaded: !!me.loaded, bagV: me.bag.v, admin: !!me.admin, hid: hiddenOf(me),   // hid — 히든 직업이면 스탯 창이 공격력 한 줄(12월 5일)
          // 산 스킬 칸 — 배운 것만, 남은 대기 시간과 함께
          // 스킬 칸 — 직업 칸 · 일반 칸 1 · 2 에 넣은 것만(가방 "스킬" 탭)
          skills: (me.bag.ks ? [[me.bag.ks.job, "use5"], [me.bag.ks.g[0], "use1"], [me.bag.ks.g[1], "use2"]] : [])
            .map(([id, key]) => [ACTIVE_SKILLS.find((q) => q.id === id), key]).filter(([s]) => s && me.bag.s[s.id] > 0)
            .map(([s, key]) => ({ id: s.id, key, name: s.name, lv: me.bag.s[s.id], cd: (me.scd && me.scd[s.id]) || 0, max: s.use.cd })),
          dashCd: me.dashCd || 0,
          // 물약 칸 — 넣어 둔 물약과 가진 수
          pots: Array.from({ length: POTION.slots }, (_, i) => {
            const id = (me.bag.qs || [])[i];
            return id && POTION_BY_ID[id] ? { id, name: POTION_BY_ID[id].name, n: me.dvs>=0&&id==="heal_s"?me.duelPotions||0:me.dvs>=0&&!(me.duelPick>0&&duelPotionOk(POTION_BY_ID[id]))?0:me.bag.p[id]||0 } : null;
          }),
          extra: Object.fromEntries(STAT_IDS.map((k) => [k, extraOf(me, k)])),
          rnCrit: runeSum(me)?.crit || 0,              // 룬 치명타 확률(본 능력치 + 부가) — 스탯 창 「적용」 합계

          // 마신 물약 효과 — 남은 시간이 있는 것만(화면 오른쪽에 띄운다)
          buffs: [...(me.empower?[{k:'empower',name:'강화 마법진 · 공격·치유 +20%',t:.3}]:[]),...(me.tauntT>0?[{k:'taunt',name:'도발당함',t:me.tauntT}]:[]),...BUFF_SHOW.filter(([k]) => me.bf && me.bf[k] && me.bf[k].t > 0).map(([k, name]) => ({ k, name, t: me.bf[k].t })),
            // 방어구 효과 — 추격 이속 · 위기 피해 감소 · 전설 갑옷 부활 대기
            ...ARMOR_SHOW.filter(([k]) => me.arm && me.arm[k] > 0).map(([k, name]) => ({ k, name, t: me.arm[k] })),
            // 직업 스킬 · 신성검 — 철벽 · 마나 보호막 · 성광 반격
            ...(me.jb && me.jb.iron > 0 ? [{ k: "iron", name: "철벽", t: me.jb.iron }] : []),
            // 전직 — 철벽 방어 · 기사가 걸어 준 파티 보호
            ...(me.as && me.as.gT > 0 ? [{ k: "aguard", name: "철벽 방어", t: me.as.gT }] : []),
            ...(me.as && me.as.pT > 0 && !(me.as.gT > 0) ? [{ k: "aparty", name: "기사의 보호", t: me.as.pT }] : []),
            // 전투 특성 — 기동 사격 · 원소 공명
            ...(me.as && me.as.mvT > 0 && me.advClass === "gunner" ? [{ k: "amove", name: "기동 사격", t: me.as.mvT }] : []),
            ...(me.as && me.as.rs > 0 && me.advClass === "archmage" ? [{ k: "areso", name: `원소 공명 ${me.as.rs}`, t: me.as.rsT }] : []),
            ...(me.jb && me.jb.shT > 0 && me.jb.sh > 0 ? [{ k: "msh", name: `보호막 ${Math.round(me.jb.sh)}`, t: me.jb.shT }] : []),
            ...(me.ws && me.ws.cmb && me.ws.cmb.t > 0 ? [{ k: "cmb", name: "연계 입력", t: me.ws.cmb.t }] : [])],
          // 무기 스킬 칸 — 전설 무기를 들었을 때만
          en: engineerView(me),                     // 히든 직업 Engineer 003 — 전력 · 과열 · 스킬(획득 루트 시험 중 빌린 것도)
          eqSpot: (() => { const s = eqSpotNear(me, true); return s ? { id: s.id, name: s.name, npc: s.npc || "", line: eqSpotLine(me, s) } : null; })(),   // Engineer 003 획득 루트 조사 자리
          eqv: eqView(me),
          nqSpot: (() => { const s = nqSpotNear(me); return s ? { id: s.id, name: s.name, line: nqSpotLine(me, s) } : null; })(),   // Necromancer 004 획득 루트 조사 자리
          nqv: nqView(me),
          iqSpot: (() => { const s = iqSpotNear(me, true); return s ? { id: s.id, name: s.name, npc: s.npc || "", line: iqSpotLine(me, s) } : null; })(),   // Illusionist 005 획득 루트 조사 자리(원래 주민 단추 포함)
          iqv: iqView(me),
          wqSpot: (() => { const s = wqSpotNear(me, true); return s ? { id: s.id, name: s.name, npc: s.npc || "", line: wqSpotLine(me, s) } : null; })(),   // Wyvern Knight 006 획득 루트 조사 자리(원래 주민 단추 포함)
          wqv: wqView(me),
          lqSpot: (() => { const s = lqSpotNear(me, true); return s ? { id: s.id, name: s.name, npc: s.npc || "", line: lqSpotLine(me, s) } : null; })(),   // Leviathan 007 획득 루트 조사 자리(사서 단추 포함)
          lqv: lqView(me),
          kqSpot: (() => { const s = kqSpotNear(me, true); return s ? { id: s.id, name: s.name, npc: s.npc || "", line: kqSpotLine(me, s) } : null; })(),   // Kitsune 009 획득 루트 조사 자리(소은 · 서하 단추 포함)
          kqv: kqView(me),
          dqSpot: (() => { const s = dqSpotNear(me, true); return s ? { id: s.id, name: s.name, npc: s.npc || "", btn: s.btn } : null; })(),   // 무희 010 · 011 획득 루트 조사 자리(단우 · 은솔 단추 포함)
          rtSpot: (() => { const s = rtSpotNear(me); return s ? { id: s.id, name: s.name, btn: s.btn } : null; })(), rtNpc: rtSpots(me).filter((s) => s.npc).map((s) => ({ id: s.id, npc: s.npc, btn: s.btn })),   // 012 · 013 · 014 획득 루트
          rtSc: rtView(me)?.sc ?? -1, rtMap: rtMap(me.map) ? me.map : "",
          dqv: dqView(me), dqMap: DQ_ACTS[me.map] ? me.map : "",
          wkj: wukongView(me),                      // 히든 직업 WUKONG 013 — 분노 · 봉 형태 · 스킬
          ckj: checkmaterView(me),                  // 히든 직업 CHECKMATER 012 — 기물 · 스킬
          hrj: blackdragonView(me),                 // 히든 직업 BLACK DRAGON 014 — 역린 · 스킬
          dcj: dancerView(me),                      // 히든 직업 010 · 011 — 꽃 · 체온 · 스킬(획득 루트에서 빌린 것도)
          wmqSpot: (() => { const s = wmqSpotNear(me); return s ? { id: s.id, name: s.name, line: wmqSpotLine(me, s) } : null; })(),   // Weapon Master 008 획득 루트 조사 자리
          wmqv: wmqView(me),
          il: illusionView(me),                     // 히든 직업 Illusionist 005 — 트릭 · 스킬
          wy: wyvernView(me),                       // 히든 직업 Wyvern Knight 006 — 용혈 · 스킬
          ksj: kitsuneView(me),                     // 히든 직업 Kitsune 009 — 요력 · 스킬
          spj: sxView(me),                          // 총사 2차 섬멸자 — 대기 · 쓸 수 있는 기술
          sxSpot: (() => { const s = sxSpotNear(me); return s ? { id: s.id, name: s.name, btn: s.btn } : null; })(),   // 총사 2차 각성 기지 조사 자리
          sxqv: sxqView(me), sxMap: SX_ACTS[me.map] ? me.map : "",
          wmj: weaponmasterView(me),                // 히든 직업 Weapon Master 008 — 슬롯 · 손에 든 무기
          lvj: leviathanView(me),                   // 히든 직업 Leviathan 007 — 수압 · 스킬(me.lv 는 캐릭터 레벨이라 다른 이름)
          nc: necroView(me),                        // 히든 직업 Necromancer 004 — 영혼 · 스킬 · 명부
          wsk: (gamblerView(me) || engineerView(me) || necroView(me) || illusionView(me) || wyvernView(me) || leviathanView(me) || weaponmasterView(me) || kitsuneView(me) || checkmaterView(me) || wukongView(me) || blackdragonView(me) || dancerView(me) || sxView(me)) && !isXmasWeapon(heldSpecial(me)) ? null : weaponHud(me),   // 크리스마스 무기는 히든 직업도 칸을 보인다   // Gambler 002 는 무기 스킬 · 전직 스킬 칸이 없다
          adv: gamblerView(me) || engineerView(me) || necroView(me) || illusionView(me) || wyvernView(me) || leviathanView(me) || weaponmasterView(me) || kitsuneView(me) || checkmaterView(me) || wukongView(me) || blackdragonView(me) || dancerView(me) || sxView(me) ? null : advHud(me),      // 전직 스킬 칸
          gm: gamblerHud(gamblerView(me)),          // 히든 직업 Gambler 002 — 베팅 칩 · 전용 스킬(해금 시험 중에도)
          blood: gamblerView(me) || engineerView(me) || necroView(me) || illusionView(me) || wyvernView(me) || leviathanView(me) || weaponmasterView(me) || kitsuneView(me) || checkmaterView(me) || wukongView(me) || blackdragonView(me) || dancerView(me) || sxView(me) ? null : bloodHud(bloodView(me)),   // 히든 직업 BLOOD-001 — 혈량 게이지 · 적혈탄 · 혈량 전환(Gambler 002 시험 중에는 숨긴다)
          wb:worldBossView(g,me),guild:guildView(g,me),
          gift: giftNear(g, me), gifts: g.gifts ? { n: g.gifts.n ?? g.gifts.l.length } : null,   // 산타 선물 상자 — 곁의 상자 · 이 서버에 남은 수
          solo: me.sa ? { ...me.sa, sp: me.sa.sp.map((v) => Math.floor(v + 1e-6)), ev: (me.sa.ev || []).slice(-3), down: me.down } : null,   // 솔로 아레나 — 점수 · 단계 · 결과
          soloWhy: TEST_MODE ? soloWhy({ MAPS, trading }, { test: true }, me) : "",
          inRace: me?.map === "race",               // 몹 레이스 트랙 — 마우스 이동이어도 이동키를 쓴다(rainKeys)
          race: raceView(g, me),                    // 몹 레이스 — 모집 · 내 체력 · 순위(race.js)
          trn: trainView(g, me),                    // 훈련장 — 켜기/끄기 · 초당 피해
          story: storyView(me),                     // 메인 스토리 1부 진행 — 위쪽 줄 · 퀘스트 창 · 대화 창(storyQuest.js)
          // 상점 · 가방 창이 조건을 따질 때 쓰는 내 영웅의 모습
          self: {rqRun: me.rqRun ? structuredClone(me.rqRun) : null, rqBoss: (() => {const b=g.mobs.find(m=>m.rq==="boss" && m.map===me.map && !m.dead); return b ? {hp:b.hp,max:b.max,phase:b.rqPhase,shield:b.rqShield} : null;})(), server:g.wbServer, wyt: me.wyt || 0, trade: me.trade, ts: me.ts, loaded: me.loaded, down: me.down, map: me.map, x: me.x, y: me.y, lv: me.lv, coins: me.coins, admin: !!me.admin,
            advClass: me.advClass || "", advQ: me.advQ ? { ...me.advQ } : null, advM: me.advM || 0,
            hp: me.hp, max: me.max, st: { ...me.st }, bag: me.bag, bf: { ...me.bf }, job: me.job, titles: me.titles || [], gender: me.gender,   // 칭호 · 성별 — 황금 진열장 상점 창(11월 27일)
            dvs: me.dvs, dph:me.dph,duelPotions:me.duelPotions,duelPick:me.duelPick,
            reqs: Object.fromEntries(Object.entries(me.reqs || {}).map(([k, v]) => [k, { ...v }])),
            rec: { ...me.rec }, aruns: (g.aruns || []).map((r) => ({ slot: r.slot })) },
          // 심연의 탑 — 들어가 있는 칸(층 · 남은 시간 · 단계)과 함께 들어갈 사람
          arun: (() => {
            const r = abyssRunOf(g, me);
            if (!r) return null;
            const mb = !bossMem.current && g.mobs.find((m) => m.boss && !m.dead && m.map === me.map);   // 수호자 체력 칸(tickBossBars 가 그린다)
            const b = bossMem.current || (mb ? { id: mb.id, name: MOB[mb.type]?.boss?.name || "수호자", hp: mb.hp, max: mb.max } : null);
            return { f: r.f, t: r.t, phase: r.phase, end: r.end, best: r.best || 0, boss: b ? { id: b.id, name: b.name, hp: b.hp, max: b.max } : null };
          })(),
          acrew: abyssCrew(g, me).map((o) => o.pi),
          // 심연의 탑 강화 카드(abyssCards.js) — 고른 카드 · 선택지 · 남은 고르기 · 카드 보호막
          ac: me.ac ? { c: { ...me.ac.c }, o: (me.ac.o || []).slice(), ok: me.ac.ok, q: me.ac.q, cq: me.ac.cq, rr: me.ac.rr, sh: Math.round(me.ac.sh || 0), dl: me.ac.dl || 0 } : null,
          acCrew: me.ac ? g.heroes.filter((o) => o && o.map === me.map && o.ac).map((o) => ({ pi: o.pi, done: !(o.ac.o || []).length })) : [],
          party: g.heroes.filter(Boolean).map((h) => ({ pi: h.pi, lv: h.lv, map: h.map, hp: h.hp, max: h.max, pty: h.pty, title: h.title,
            admin: h.admin, honor: h.honor || 0, wh: heroWeekHonor(h), dvs: h.dvs, gid: h.guild?.id || "", gname: h.guild?.name || "" })),
          duelVote: (() => { const d = voteOf(g, me); return d && { t: Math.max(0, Math.ceil(d.t)), mine: d.votes[me.pi] ?? -1, list: Object.values(d.votes), n: d.members.length }; })(),   // 4대4 맵 투표
          duelWhy: (() => { const d = roomOf(g, me); return d && !d.busy ? roomWhy({ map: (id) => MAPS[id], name: (_, pi) => names[pi] || "모험가", rings: MAPS.arena.rings }, g, d) : ""; })(),   // 방을 시작하지 못하는 까닭
          duelRooms: g.duels.filter((d) => d.phase === "room"), duelNow: g.duels.find((d) => d.custom && me.dvs >= 0 && d.ring === me.ring) || null,   // 커스텀 방 목록 · 지금 하는 커스텀 결투
          duelRing: me.dvs >= 0 ? MAPS.arena.rings[me.ring]?.name || "" : "",
          duelSides: me.dvs >= 0 && me.duelSize > 1 ? [0, 1].map((k) => g.heroes.filter((o) => o && o.map === "arena" && o.ring === me.ring && o.duelTeam !== undefined && (o.duelTeam === me.duelTeam) === !k)
            .map((o) => ({ pi: o.pi, hp: o.down > 0 ? 0 : Math.max(0, Math.min(1, o.hp / (o.max || 1))), c: duelSide(o, me)?.c || "#a99a7e" }))) : null,   // 팀 결투 체력판
          duelSize:me.duelSize||1,duelPotions:me.duelPotions||0,duelPick:me.duelPick||0,duelMax:duelSupply(me),duelTeam:me.duelTeam,duelColor:me.duelColor??-1,
          duelFoeColor:(g.heroes.find((o)=>o&&o.map==='arena'&&o.ring===me.ring&&o.duelTeam!==undefined&&o.duelTeam!==me.duelTeam)||{}).duelColor??-1,duelInvSize:me.duelInv?.size||1,
          honor: me.honor || 0, duelInv: me.duelInv ? me.duelInv.from : -1, dvs: me.dvs, dph: me.dph, dtl: me.dtl || 0,
          pty: me.pty, inv: me.invite ? me.invite.from : -1, title: me.title, titles: me.titles.slice(), rec: { ...me.rec },
          // 던전 — 들어가 있는 칸(남은 시간 · 무리 차례 · 보스 체력), 입장 창에 쓰는 빈 칸 수 · 함께 갈 사람
          run: (() => {
            const r = runOf(g, me);
            if (!r) return null;
            // 체력 칸은 루프가 바로 그린다(tickBossBars) — 여기서는 표시 대상과 초기값만. 루프가 아직 못 봤어도 보스가 있으면 칸을 붙인다
            const mb = !bossMem.current && g.mobs.find((m) => m.boss && !m.dead && m.map === me.map);
            const b = bossMem.current || (mb ? { id: mb.id, name: MOB[mb.type]?.boss?.name || "보스", hp: mb.hp, max: mb.max } : null);
            return { id: r.id, t: r.t, wave: r.wave, phase: r.phase, end: r.end, boss: b ? { id: b.id, name: b.name,hp:b.hp,max:b.max } : null };
          })(),
          free: Object.fromEntries(DUNGEONS.map((d) => [d.id, DUNGEON.slots - (g.runs || []).filter((r) => r.id === d.id).length])),
          crew: dgCrew(g, me).map((o) => o.pi),
          runs: (g.runs || []).map((r) => ({ id: r.id, slot: r.slot })),
        } : null);
        // 파티 · 칭호 알림 — 내 것 가운데 새로 온 것만 채팅 칸에
        // 결투 신청 · 거절 까닭은 채팅을 접어 두면 못 봐서 "신청이 안 간다"고 보였다 — 화면 가운데에도 잠깐 띄운다
        g.sys.forEach((n) => { if (n.who === mySeat && !n.seen) { n.seen = true; pushChat({ kind: "sys", text: n.msg }); if (n.msg.includes("결투")) setToast({ name: n.msg, at: Date.now(), msg: 1 }); } });
        // 상점 결과 — 내 것 가운데 새로 온 것만
        (g.loots || []).forEach((n) => { if (n.who === mySeat && !n.seen) { n.seen = true; setLoot(n); } });   // 보스 보상 창 — 새로 온 것만
        const mine = g.notes.filter((n) => n.who === mySeat);
        const top = mine[mine.length - 1];
        if (top && top !== lastNote) { lastNote = top; setNote(top); }
        // 상점에서 멀어지면 상점 창을 닫는다
        if (me && shopRef.current && !nearShop(me, shopRef.current)) { shopRef.current = null; setShopOpen(null); }
        if (me && dgRef.current === "npc" && !dgNear(me)) { dgRef.current = false; setDgOpen(false); }
        if (me && villageRef.current && npcNear(me)?.id !== villageRef.current) { villageRef.current = null; setVillageOpen(null); }
        if (me && marketRef.current && !(npcNear(me) || {}).market) { marketRef.current = false; setMarketOpen(false); }
        if (me && bbsRef.current && !(npcNear(me) || {}).bbs) { bbsRef.current = false; setBbsOpen(false); }
        const inRace = me?.map === "race";
        if (inRaceRef.current && !inRace && isMouseMode(moveModeRef.current)) clearDirs();   // 레이스가 끝나면 마우스 방식으로 돌아간다 — 누르던 방향을 놓는다
        inRaceRef.current = inRace;
        if (me && raceRef.current && !raceNear(me)) { raceRef.current = false; setRaceOpen(false); }   // 레이스 관리인에게서 멀어지면 닫는다
        if (me && abyssRef.current && !abyssNear(me)) { abyssRef.current = false; setAbyssOpen(false); }   // 탑 입구에서 멀어지면 닫는다   // 게시판에서 멀어지면 닫는다
        if (me && me.loaded && !noticeDone) {
          noticeDone = true;
          const gift = me.gift === GIFT.id && !giftRef.current;
          let seen = "";
          try { seen = localStorage.getItem(NOTICE_KEY) || ""; localStorage.setItem(NOTICE_KEY, RPG_NOTICE.id); } catch { /* 저장이 막혀 있으면 이번만 */ }
          const notes = [...new Set([...(seen !== RPG_NOTICE.id ? RPG_NOTICE.notes : []), ...(gift ? GIFT.notes : [])])];
          const fresh = me.lv === 1 && !me.rec.req && !me.admin;
          if (fresh) guideGift.current = gift ? { gift, notes: [] } : null;
          else if (gift || notes.length) setGiftOpen({ gift, notes });
          giftRef.current = true;
        }
        if (me && me.map !== lastMap) lastMap = me.map;   // 맵 이름은 불러오기 가림막이 걷힐 때 띄운다
        if (PLAZA_NEW && SCREEN_FX.on && me && me.map === "plaza" && !loadRef.current) {   // 새 광장 — 구역에 들어가면 이름을 잠깐(맵에 막 들어온 때는 맵 이름만)
          const z = plazaZone(me.x, me.y), t = Date.now();
          if (z !== lastZone) {
            if (lastZone && !(t - (zoneSeen[z] || 0) < PLAZA_ZONE.rest)) { zoneSeen[z] = t; setToast({ name: z, at: t, zone: 1 }); }
            lastZone = z;
          }
        } else if (me && me.map !== "plaza") lastZone = "";
        // 실린 뒤로는 바뀔 때마다 이 기기에 남긴다
        if (me && me.loaded && !me.tradeLocal && !TEST_MODE) {   // 테스트 모드는 이 기기에 남기지 않는다
          const key = `${me.lv}/${me.xp}/${me.coins}/${me.quest.on ? 1 : 0}/${me.quest.n}/${STAT_IDS.map((k) => me.st[k]).join(",")}/${me.bag.ld ? me.bag.v : "-"}`
            + `/${me.ts || 0}/${me.title}/${me.titles.length}/${Object.values(me.rec).join(",")}/${me.honor || 0}/${JSON.stringify(me.reqs || {})}/${me.gift || ""}/${me.rs || ""}`
            + `/${me.advClass || ""}/${me.advQ ? `${me.advQ.c}:${me.advQ.n}:${me.advQ.r || 0}` : ""}/${me.advM || 0}`;   // 1차 전직 · 시험 진행 · 전직 숙련도도 바뀌면 남긴다
          // 다른 탭이 이 기기의 기록을 다른 캐릭터로 바꿨거나, 내 자리에 남의 영웅이 실려 있으면 저장하지 않는다
          if (key !== saved && ownChar() && (isHost || ownHero(me, seatsRef.current[mySeat]?.id))) {
            saved = key;
            writeChar(me);
            const a = acctRef.current;
            if (a && !(room && room.viaServer)) cloudQueue(a.name, a.tok, charRecord());   // 전용 서버면 서버가 저장한다
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); clearTimeout(warm); ro?.disconnect(); };
  }, [isHost, room, playSounds, mySeat, pushChat, tickBossBars]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const me = hud;
  // 차단했는가 — 방금 누른 것(4초)을 먼저 보고, 그 뒤로는 서버가 보낸 가방(bag.bk)을 따른다
  const blockedNow = (n) => { const p = blockPend[n]; return p && nowMs - p.at < BLOCK_PEND_MS ? p.on : !!me && blocks(me.self, n); };
  const toggleBlock = (n) => {
    const on = !blockedNow(n);
    setBlockPend((v) => ({ ...v, [n]: { on, at: Date.now() } }));
    act("block", { op: on ? "add" : "del", name: n });
    setToast({ name: on ? `${n}님을 차단했습니다` : `${n}님의 차단을 풀었습니다`, at: Date.now() });
  };
  const blockedList = me ? [...new Set([...(me.self.bag.bk || []), ...Object.keys(blockPend)])].filter(blockedNow) : [];
  const kName = (id) => (touch ? "" : keyOf(binds, id));
  const guide = useGuide({
    me, seat: mySeat, name: selfName.current, job: myLook?.job, getGame: () => G.current, closeAll, keyName: kName,
    busy: !!mapLoad || anyWin,                      // 불러오는 중이거나 다른 창을 보는 동안에는 말을 걸지 않는다
    moveHow: touch ? "왼쪽 조이스틱으로" : mouseMoveOn ? "땅을 오른쪽 클릭해서" : `${["up", "left", "down", "right"].map(kName).join(" ")} 키로`,
    open: (w) => { closeAll(); if (w === "stat") { setStatTab("stat"); setStatOpen(true); } else setQuestOpen(true); },
    onDone: () => { if (guideGift.current) setGiftOpen(guideGift.current); guideGift.current = null; },
  });
  guideRef.current = guide.view && guide.view.target;
  const guideHot = (on) => (on ? " guide-hot" : "");   // 지금 누를 단추를 짚어 준다
  const inDuelOrDg = !!me && (!!me.solo || (me.dvs ?? -1) >= 0 || !!me.run || !!me.arun || (me.map==="worldboss"||me.map.startsWith("guildraid-")));   // 결투 · 던전 중에는 서버를 옮기지 않는다
  const nearShopNpc = me && me.near && me.near.shop ? SHOP_BY_ID[me.near.shop] : null;
  const myEl = elemOf(myLook);
  const who = (pi) => {                              // 파티 칸 — 직업 · 원소
    const l = seats[pi]?.hero;
    if (gamblerView(G.current.heroes[pi])) return GAMBLER_NAME;
    if (engineerView(G.current.heroes[pi])) return ENGINEER_NAME;
    if (illusionView(G.current.heroes[pi])) return ILLUSION_NAME;   // 히든 직업 Illusionist 005
    if (wyvernView(G.current.heroes[pi])) return WYVERN_NAME;   // 히든 직업 Wyvern Knight 006
    if (weaponmasterView(G.current.heroes[pi])) return WEAPONMASTER_NAME;
    { const dj = dancerView(G.current.heroes[pi])?.job; if (dj) return dj === FLAME_ID ? FLAME_NAME : FROST_NAME; }   // 무희 010 · 011
    if (checkmaterView(G.current.heroes[pi])) return CHECKMATER_NAME;   // 히든 직업 CHECKMATER 012
    if (wukongView(G.current.heroes[pi])) return WUKONG_NAME;   // 히든 직업 WUKONG 013
    if (blackdragonView(G.current.heroes[pi])) return BLACKDRAGON_NAME;   // 히든 직업 BLACK DRAGON 014
    if (kitsuneView(G.current.heroes[pi])) return KITSUNE_NAME;   // 히든 직업 Kitsune 009   // 히든 직업 Weapon Master 008
    if (leviathanView(G.current.heroes[pi])) return LEVIATHAN_NAME;   // 히든 직업 Leviathan 007
    if (necroView(G.current.heroes[pi])) return NECRO_NAME;   // 히든 직업 Necromancer 004   // 히든 직업 Engineer 003   // 히든 직업 Gambler 002 — 직업 이름을 바꿔 보인다
    if (bloodView(G.current.heroes[pi])) return BLOOD_NAME;   // 히든 직업 BLOOD-001 — 직업 이름을 바꿔 보인다(11월 15일 사용자 요청)
    return l ? lookTitle(l) : "";
  };

  // 스킬 · 물약 칸 — 넓은 화면(SIDE_MQ)은 판 오른쪽 rpg-side 에, 아니면 예전처럼 판 안 아래에 둔다
  const hidJob = !!(me && (me.gm || me.en || me.nc || me.il || me.wy || me.lvj || me.wmj || me.ksj || me.ckj || me.wkj || me.hrj || me.dcj || me.spj));   // 히든 직업 — 일반 스킬 · 무기 스킬 · 전직 스킬 입력을 판정이 버리니 칸도 숨긴다(rpgInput.js)
  const hidStat = (
    me && !shopOpen && !bagOpen && (me.nc || me.en || me.il || me.wy || me.lvj || me.wmj || me.ksj || me.ckj || me.wkj || me.hrj || me.dcj) && <div className="rpg-hid-stat">{/* 전력 · 영혼 · 명부 줄 — 정보창에서 스킬 탭으로(11월 21일) */}
      {me.il && <IllusionBar part="stat" v={me.il} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
      {me.lvj && <LeviathanBar part="stat" v={me.lvj} keyOf={(a) => keyOf(binds, a)} onUse={() => {}} onFire={() => {}} />}
      {me.wkj && <WukongBar part="stat" v={me.wkj} keyOf={(a) => keyOf(binds, a)} onUse={() => {}} onUp={() => {}} onFire={() => {}} />}
      {me.ckj && <CheckmaterBar part="stat" v={me.ckj} keyOf={(a) => keyOf(binds, a)} onUse={() => {}} onFire={() => {}} />}
      {me.hrj && <BlackdragonBar part="stat" v={me.hrj} />}
      {me.ksj && <KitsuneBar part="stat" v={me.ksj} keyOf={(a) => keyOf(binds, a)} onUse={() => {}} onFire={() => {}} />}
      {me.dcj && <DancerBar part="stat" v={me.dcj} keyOf={(a, all) => keyOf(binds, a, all)} onUse={() => {}} onFire={() => {}} onTemp={(i) => act("hidden", { op: "temp", tier: i })} />}
      {me.wmj && <WeaponmasterBar part="stat" v={me.wmj} keyOf={(a) => keyOf(binds, a)} onUse={() => {}} onHand={() => {}} onMenu={() => wmMenuRef.current()} onFire={() => {}} />}
      {me.wy && <WyvernBar part="stat" v={me.wy} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
      {me.nc && <NecroBar part="stat" v={me.nc} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
      {me.en && <EngineerBar part="stat" v={me.en} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
    </div>
  );
  const actionBars = (
    <div className={`rpg-touch-actions ${side || me?.blood || me?.gm ? "icons" : ""} ${me?.gm ? "gm" : ""}`}>
    {!hud2 && hidStat}
    {me && !shopOpen && !bagOpen && (
      <div className="rpg-skillbar">
        {!side && <button type="button" className={`rpg-skill ${me.dashCd > 0 ? "cool" : ""}`}
          onPointerDown={(e) => { e.preventDefault(); act("dash"); }}>
          {!touch && keyOf(binds, "dash") && <kbd>{keyOf(binds, "dash")}</kbd>}
          <SkillIco id="dash" />
          <span>대쉬<small>회피 {DASH.inv}초</small></span>
          {me.dashCd > 0 && <em>{Math.ceil(me.dashCd)}</em>}
          {me.dashCd > 0 && <i style={{ width: `${(me.dashCd / DASH.cd) * 100}%` }} />}
        </button>}{/* 넓은 화면은 스킬 탭에서 대쉬 칸을 뺀다(키는 그대로, 11월 21일) */}
        {hud2 && !me.blood && !hidJob && (() => {
          /* 테스트 서버 새 화면: 일반 직업의 평타 · 대쉬 · 큰 기술 칸(일반 직업은 이 셋이 판에 없었다) */
          const jid = jobOf(myLook).id;
          const bigIco = { warrior: "smash", mage: "burst", archer: "pierce" }[jid] || "smash";
          return (<>
            <button type="button" className="rpg-skill basic"
              onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); act("fire", true); }}
              onPointerUp={() => act("fire", false)} onPointerCancel={() => act("fire", false)}>
              {!touch && keyOf(binds, "fire") && <kbd>{keyOf(binds, "fire")}</kbd>}
              <SkillIco id={jid === "warrior" ? "sword" : "shot"} />
              <span>평타<small>누르고 있기</small></span>
            </button>
            <button type="button" className={`rpg-skill ${me.dashCd > 0 ? "cool" : ""}`}
              onPointerDown={(e) => { e.preventDefault(); act("dash"); }}>
              {!touch && keyOf(binds, "dash") && <kbd>{keyOf(binds, "dash")}</kbd>}
              <SkillIco id="dash" />
              <span>대쉬<small>회피 {DASH.inv}초</small></span>
              {me.dashCd > 0 && <em>{Math.ceil(me.dashCd)}</em>}
              {me.dashCd > 0 && <i style={{ width: `${(me.dashCd / DASH.cd) * 100}%` }} />}
            </button>
            <button type="button" className={`rpg-skill ${me.sk > 0 ? "cool" : ""}`}
              onPointerDown={(e) => { e.preventDefault(); act("skill"); }}>
              {!touch && keyOf(binds, "skill") && <kbd>{keyOf(binds, "skill")}</kbd>}
              <JobIco id={bigIco} />
              <span>{skillName(myLook)}<small>큰 기술</small></span>
              {me.sk > 0 && <em>{Math.ceil(me.sk)}</em>}
            </button>
          </>);
        })()}
        {me.wsk && (!hidJob || isXmasWeapon(heldSpecial(G.current.heroes[mySeat] || {}))) && (
          <button type="button" className={`rpg-skill wsk ${me.wsk.cd > 0 ? "cool" : ""}`}
            onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); const sp = heldSpecial(G.current.heroes[mySeat] || {}); chargeRef.current = sp === "blood_gun"; lastWaim.current = null; act(HOLD_WSK.has(sp) ? "wcharge" : "wskill", true); }}
            onPointerUp={() => { chargeRef.current = false; act("wcharge", false); }}
            onPointerCancel={() => { chargeRef.current = false; act("wcharge", "cancel"); }}>
            {!touch && keyOf(binds, "wskill") && <kbd>{keyOf(binds, "wskill")}</kbd>}
            {heldSpecial(G.current.heroes[mySeat] || {}) === "blood_gun" ? <SkillIco id="chase" /> : <b className="rpg-ico" style={iconStyle(POTION_ICON_SHEET, POTION_ICONS.weapon)} aria-hidden="true" />}
            <span>{me.wsk.name}<small>{me.wsk.stack}</small></span>
            {me.wsk.cd > 0 && <em>{Math.ceil(me.wsk.cd)}</em>}
            {me.wsk.cd > 0 && <i style={{ width: `${(me.wsk.cd / me.wsk.max) * 100}%` }} />}
          </button>
        )}
        {me.adv && !me.blood && !hidJob && (
          <button type="button" className={`rpg-skill adv ${me.adv.cd > 0 ? "cool" : ""}`}
            onPointerDown={(e) => { e.preventDefault(); act("adv", { op: "use" }); }}>
            {!touch && keyOf(binds, "adv") && <kbd>{keyOf(binds, "adv")}</kbd>}
            <JobIco id={me.adv.id} />
            <span>{me.adv.name}<small>{me.adv.stack}</small></span>
            {me.adv.cd > 0 && <em>{Math.ceil(me.adv.cd)}</em>}
            {me.adv.cd > 0 && <i style={{ width: `${(me.adv.cd / me.adv.max) * 100}%` }} />}
          </button>
        )}
        <BloodButtons v={me.blood} touch={touch} keys={{ shot: keyOf(binds, "bShot"), conv: keyOf(binds, "bConv"), smash: keyOf(binds, "bSmash"), sword: keyOf(binds, "bSword"), veil: keyOf(binds, "bVeil"), wave: keyOf(binds, "bWave"), hook: keyOf(binds, "bHook"), field: keyOf(binds, "bField") || keyOf(binds, "skill"),
            pierce: keyOf(binds, "bPierce"), sea: keyOf(binds, "bSea"), legion: keyOf(binds, "bLegion"), origin: keyOf(binds, "bOrigin"), awake: keyOf(binds, "bAwake") }}
          onNew={(sk) => act("blood", { op: "press", s: sk })}
          onWave={() => act("blood", { op: "press", s: "wave" })} onHook={() => act("blood", { op: "press", s: "hook" })}
          onField={() => act("blood", { op: "press", s: "field" })} onFieldUp={() => act("blood", { op: "release", s: "field" })}
          onSmash={() => { chargeRef.current = true; lastWaim.current = null; act("blood", { op: "press", s: "smash" }); }}
          onSmashUp={() => { chargeRef.current = false; act("blood", { op: "release", s: "smash" }); }}
          onSword={() => act("blood", { op: "sword" })}
          onVeil={() => act("blood", { op: "press", s: "veil" })}
          onShot={() => { chargeRef.current = true; lastWaim.current = null; act("blood", { op: "press", s: "shot" }); }}
          onShotUp={() => { chargeRef.current = false; act("blood", { op: "release", s: "shot" }); }}
          onShotCancel={() => { chargeRef.current = false; act("blood", { op: "cancel", s: "shot" }); }}
          onConv={() => act("blood", { op: "convert" })} />
        <GamblerButtons v={me.gm} touch={touch} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })}
          onFire={() => act("fire", true)} onFireUp={() => act("fire", false)} />
        {me.il && <IllusionBar part="skills" v={me.il} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.dcj && <DancerBar part="skills" v={me.dcj} keyOf={(a, all) => keyOf(binds, a, all)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onTemp={(i) => act("hidden", { op: "temp", tier: i })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.spj && <SpecialistBar part="skills" cd={me.spj.cd || []} allow={me.spj.allow ?? 1023} keyOf={(a) => keyOf(binds, a)} use={(sk) => act("hidden", { op: "use", s: sk })} fire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.wkj && <WukongBar part="skills" v={me.wkj} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onUp={(sk) => act("hidden", { op: "up", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.ckj && <CheckmaterBar part="skills" v={me.ckj} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.hrj && <BlackdragonBar part="skills" v={me.hrj} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onUp={(sk) => act("hidden", { op: "up", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.ksj && <KitsuneBar part="skills" v={me.ksj} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.wmj && <WeaponmasterBar part="skills" v={me.wmj} keyOf={(a) => keyOf(binds, a)} onUse={(i) => act("hidden", { op: "use", s: i })} onHand={(i) => act("hidden", { op: "hand", s: i })} onMenu={() => wmMenuRef.current()}
          onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.lvj && <LeviathanBar part="skills" v={me.lvj} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.wy && <WyvernBar part="skills" v={me.wy} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }}>
          <SlashButton v={me.wy} hotkey={touch ? "" : keyOf(binds, SLASH.act)} onSlash={slashAction} />
        </WyvernBar>}
        {me.nc && <NecroBar part="skills" v={me.nc} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.en && <EngineerBar part="skills" v={me.en} keyOf={(a) => keyOf(binds, a)} onUse={(sk) => act("hidden", { op: "use", s: sk })} onFire={() => { act("fire", true); setTimeout(() => act("fire", false), 120); }} />}
        {me.adv && me.adv.ult && !me.blood && !hidJob && (
          <button type="button" className={`rpg-skill adv ${me.adv.ult.cd > 0 ? "cool" : ""}`}
            onPointerDown={(e) => { e.preventDefault(); act("adv", { op: "ult" }); }}>
            {!touch && keyOf(binds, "advUlt") && <kbd>{keyOf(binds, "advUlt")}</kbd>}
            <JobIco id="summoner_ult" />
            <span>{me.adv.ult.name}<small>{me.adv.ult.stack}</small></span>
            {me.adv.ult.cd > 0 && <em>{Math.ceil(me.adv.ult.cd)}</em>}
            {me.adv.ult.cd > 0 && <i style={{ width: `${(me.adv.ult.cd / me.adv.ult.max) * 100}%` }} />}
          </button>
        )}
        {me.adv && me.adv.heal !== undefined && !me.blood && !hidJob && (
          <button type="button" className={`rpg-skill adv ${me.adv.heal ? "" : "cool"}`} aria-pressed={me.adv.heal}
            onPointerDown={(e) => { e.preventDefault(); act("adv", { op: "mode" }); }}>
            {!touch && keyOf(binds, "healMode") && <kbd>{keyOf(binds, "healMode")}</kbd>}
            <JobIco id={me.adv.heal ? "heal_mode" : "healer"} />
            <span>{me.adv.heal ? "치유 평타" : "공격 평타"}<small>눌러 바꾸기</small></span>
          </button>
        )}
        {!me.blood && !hidJob && me.skills.map((s) => (
          <button key={s.id} type="button" className={`rpg-skill ${s.cd > 0 ? "cool" : ""}`}
            onPointerDown={(e) => { e.preventDefault(); act("use", s.id); }}>
            {!touch && keyOf(binds, s.key) && <kbd>{keyOf(binds, s.key)}</kbd>}
            <JobIco id={s.id} />
            <span>{s.name}<small>Lv {s.lv}</small></span>
            {s.cd > 0 && <em>{Math.ceil(s.cd)}</em>}
            {s.cd > 0 && <i style={{ width: `${(s.cd / s.max) * 100}%` }} />}
          </button>
        ))}
      </div>
    )}
    {me && !shopOpen && !bagOpen && (
      <div className="rpg-potbar" aria-label="물약 칸">
          {me.pots.map((p, i) => (p ? (
            <button key={`pot${i}`} type="button" className={`rpg-skill pot ${p.n ? "" : "cool"}`}
              onPointerDown={(e) => { e.preventDefault(); if (p.n) act("shop", { op: "puse", id: p.id }); }}>
              {!touch && keyOf(binds, `pot${i + 1}`) && <kbd>{keyOf(binds, `pot${i + 1}`)}</kbd>}
              <b className="rpg-ico" style={iconStyle(POTION_ICON_SHEET, POTION_ICONS[potionIconOf(p.id)])} aria-hidden="true" />
              <span>{p.name.replace("물약 ", "")}<small>물약 칸 {i + 1}</small></span>
              <em>{p.n}</em>
            </button>
          ) : (
            <button key={`pot${i}`} type="button" className="rpg-skill pot empty"
              onPointerDown={(e) => { e.preventDefault(); closeAll(); setBagTab("potion"); setBagOpen(true); }}>
              {!touch && keyOf(binds, `pot${i + 1}`) && <kbd>{keyOf(binds, `pot${i + 1}`)}</kbd>}
              <span>빈 칸<small>가방에서 넣기</small></span>
            </button>
          )))}
      </div>
    )}
    </div>
  );

  const questBox = (
  me && me.dvs < 0 && !me.solo && !menu && !statOpen && !shopOpen && !bagOpen && !titleOpen && !codexOpen && !partyOpen && !keysOpen && !reqOpen && !questOpen && (
    <div className="rpg-quest" onClick={() => { closeAll(); setQuestOpen(true); }} title="의뢰 · 퀘스트 창 열기">
      {me.story && !me.story.done && <span className="rpg-quest-story"><b>{me.story.ch}장</b>{me.self.map !== me.story.map ? `${me.story.mapName} · ` : ""}{me.story.goal}{me.story.need ? ` ${me.story.got}/${me.story.need}` : ""}
        {/* 이야기 장소 바로 가기 — 지금 단계의 맵으로 바로 옮긴다(storyQuest.js rpgStory op 'go') */}
        {me.story.canGo && <button type="button" className="rpg-quest-go" title={`${me.story.mapName}(으)로 바로 가기`}
          onClick={(e) => { e.stopPropagation(); act("story", { op: "go" }); }}>바로 가기</button>}
      </span>}
      {me.quest.on && <span><b>{QUEST.name}</b> 토끼 {me.quest.n}/{QUEST.need}</span>}
      {Object.entries(me.self.reqs).map(([id, r]) => {
        const q = REQUESTS[id] && REQUESTS[id][r.i];
        const xpTxt = q && me.lv < LV_MAX ? reqXpText(q, me.lv, r.coinOnly ?? (me.lv > q.lv)) : "";
        return q ? <span key={id}><b>의뢰</b>{reqTitle(q)} · {reqProg(q, r, me.self)}{xpTxt ? ` · ${xpTxt}` : ""}</span> : null;
      })}
      <button type="button" className="rpg-quest-open" onClick={(e) => { e.stopPropagation(); closeAll(); setQuestOpen(true); }}>의뢰 · 퀘스트 ›</button>
    </div>
  )
  );

  return (
    <div ref={pageRef} className={`page rpg-page ${touch ? "touch" : ""} ${side && !hud2 ? "has-side" : ""} ${hud2 ? "hud2" : ""}`} onContextMenu={(e) => { if (!e.target.closest("input, textarea, [contenteditable]")) e.preventDefault(); }} onPointerDownCapture={e=>{if(e.pointerType==='touch'){skillPointer.current=null;touchAt.current=performance.now();}}}>
      <div className="stage">
        <div className="frame">
          {me?.blood?.mode === "rage" && <div className="rpg-blood-rage" />}{/* BLOOD-001 폭주 — 화면 가장자리만 옅게 붉힌다 */}
          <canvas ref={cvsRef} onContextMenu={e=>e.preventDefault()} onPointerMove={e=>{
            if(e.pointerType==='touch'){skillPointer.current=null;return;}
            const r=e.currentTarget.getBoundingClientRect();
            if(r.width&&r.height)skillPointer.current={x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H,map:G.current.heroes[mySeat]?.map};
            onMoveDrag(e);
          }} onPointerUp={onMoveUp} onPointerCancel={onMoveUp} onPointerDown={e=>{if(e.pointerType==='touch')skillPointer.current=null;onMoveDown(e);}} onClick={e=>{
            const g=G.current,h=g.heroes[mySeat];
            if (fishing && h?.map === ICE_FISHING_MAP.id) { fishAt(e); return; }
            if(h?.map!=='plaza'||!g.cam)return;
            const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*W+g.cam.x,y=(e.clientY-r.top)/r.height*H+g.cam.y;
            if(Math.abs(x-WORLD_BOSS.portal.x)<90&&y<WORLD_BOSS.portal.y+30&&y>WORLD_BOSS.portal.y-230){
              if(worldBossPortalNear(h))act('talk');else setToast({name:'월드보스 포탈 가까이 이동해 주세요',at:Date.now()});
            }
          }} />

          <RpgCornerMenus players={me ? me.party : []} mySeat={mySeat} partyId={me?.pty || 0}
            names={names} seats={seats} hostId={hostId} who={who} onOpen={closeAll}
            helpContent={<>
              <p className="keyhint rpg-keys">
                <kbd>{code}</kbd> · 접속 {seats.filter(Boolean).length}/{RPG_SERVER_CAP}명 ·{" "}
                {touch
                  ? <>조이스틱으로 이동 · <kbd>공격</kbd> 버튼 평타 · <kbd>스킬</kbd> 버튼 · 사냥꾼 · 상점 · 의뢰 NPC 곁에서 대화 · 대쉬 · 산 스킬은 스킬 칸을 누름 · 채팅 버튼 · 레벨 칸의 스탯 · 가방 · 칭호 · 파티 버튼 · ☰ 에서 자동 평타 켜고 끄기</>
                  : <>논타겟 조준: 마우스 포인터 · {mouseMoveOn ? <>이동 오른쪽 클릭</> : <>이동 <kbd>{["up", "left", "down", "right"].map((a) => keyOf(binds, a)).join(" ")}</kbd></>} · 평타 <kbd>{keyOf(binds, "fire")}</kbd> · 스킬 <kbd>{keyOf(binds, "skill")}</kbd> · 스킬 칸 <kbd>{["use1", "use2", "use5"].map((a) => keyOf(binds, a)).join(" ")}</kbd> · 무기 스킬 <kbd>{keyOf(binds, "wskill")}</kbd> · 전직 스킬 <kbd>{keyOf(binds, "adv")}</kbd> · 전직 궁극기(소환술사) <kbd>{keyOf(binds, "advUlt")}</kbd> · 사냥꾼 · 상점 · 의뢰 NPC 곁에서 <kbd>{keyOf(binds, "talk")}</kbd> · 대쉬 <kbd>{keyOf(binds, "dash")}</kbd> · 채팅 <kbd>{keyOf(binds, "chat")}</kbd> · 스탯 <kbd>{keyOf(binds, "stat")}</kbd> · 가방 <kbd>{keyOf(binds, "bag")}</kbd> · 칭호 <kbd>{keyOf(binds, "title")}</kbd> · 파티 <kbd>{keyOf(binds, "party")}</kbd> · ☰ 에서 자동 평타 · 키 설정</>}
              </p>
              <details className="footnote" open>
                <summary>RPG 모드 방법</summary>
                광장 오른쪽의 사냥문으로 들어가면 토끼 사냥터입니다. 토끼 사냥터 오른쪽 끝의 문으로 가면 늑대 사냥터(10~20레벨), 늑대 사냥터 오른쪽 끝의 문으로 가면 멧돼지 사냥터(20~50레벨), 멧돼지 사냥터 오른쪽 끝의 문으로 가면 고릴라 사냥터(50~100레벨)입니다. 그 뒤로 고블린(100~130레벨) · 오크(130~160레벨) · 오우거(160~200레벨) 사냥터가 이어집니다. 오우거 사냥터 끝의 문으로 가면 스켈레톤(200~230레벨) · 좀비(230~260레벨) · 언데드 마법사(260~300레벨) · 골렘(300~330레벨) · 키메라(330~360레벨) · 포식거미(360~400레벨) 사냥터가 차례로 이어집니다. 각 사냥터 왼쪽 끝의 문으로 돌아옵니다.
                자동 평타가 켜져 있으면 사거리 안의 몹을 저절로 칩니다. 레벨 칸의 ☰ 메뉴에서 끌 수 있고,
                끄면 스페이스(휴대폰은 공격 버튼)를 누르고 있는 동안 칩니다. 켜져 있어도 스페이스로 칠 수 있습니다.
                몹 머리 위에 레벨이 보이고, 레벨이 높을수록 크고 단단합니다. 입구에서 멀어질수록 높은 레벨이 나옵니다.
                토끼는 1~5레벨로 {SPAWNS[0].n}마리, 대왕 토끼(보스 · 10레벨)는 {SPAWNS[1].n}마리까지 나옵니다.
                늑대는 10~20레벨로 {SPAWNS[2].n}마리, 우두머리 늑대(보스 · 25레벨)는 {SPAWNS[3].n}마리까지 나옵니다.
                멧돼지는 20~50레벨로 {SPAWNS[4].n}마리, 멧돼지 왕(보스 · 55레벨)은 {SPAWNS[5].n}마리까지 나옵니다. 멧돼지는 몸을 낮췄다가 일직선으로 돌진하니 옆으로 피하세요.
                고릴라는 50~100레벨로 {SPAWNS[6].n}마리, 고릴라 왕(보스 · 110레벨)은 {SPAWNS[7].n}마리까지 나옵니다. 지금까지 몹 가운데 가장 셉니다. 일어서서 가슴을 두드리면 곧 둘레를 내려찍으니 그때 물러나거나 대쉬로 피하세요.
                고블린 · 오크 · 오우거는 더 멀리서 알아채고 더 오래 쫓아오며, 하나가 덤비면 둘레의 같은 무리도 함께 덤빕니다. 오크와 오우거는 무기를 치켜들면 곧 둘레를 내려칩니다.
                한 마리가 잡히면 한 마리가 새로 나옵니다.
                보스를 잡으면 그 보스를 친 사람 모두가 재료를 받습니다. 대왕 토끼 · 우두머리 늑대 · 멧돼지 왕 · 고릴라 왕과 200레벨 넘어서는 사냥터의 보스는 재료를 {DROP_ROLL[0][0]}~{DROP_ROLL[DROP_ROLL.length - 1][0]}개 가운데 확률로 떨구고, 고블린 대장 · 오크 족장 · 오우거 왕은 강화석 {DROPS.goblin.n}개를 떨구고 {Math.round(DROPS.goblin.bonus * 100)}% 확률로 하나 더 떨굽니다. 일반 몹은 떨구지 않습니다.
                광장의 무기 강화소에서 강화석으로 무기를 +1부터 +30까지 올립니다. 파랑 강화석은 +10까지, 경화된 눈알은 +20까지, 심장결정은 +30까지 씁니다. 높은 단계일수록 성공 확률이 매우 낮고, +6부터는 실패하면 일정 확률로 한 단계 떨어집니다. 강화소에서 재료를 팔 수도 있습니다.
                광장의 경비대장 · 수집가 · 연금술사에게 의뢰를 받습니다. 몹 사냥 · 재료 모으기 의뢰를 끝내면 코인 · 경험치 · 강화석을 줍니다.
                스킬 상점에서 산 액티브 스킬은 숫자키 1~4(휴대폰은 왼쪽 아래 칸)로 씁니다.
                대쉬({keyOf(binds, "dash")})는 누른 방향으로 짧게 달려 나가고, 그동안 {DASH.inv}초는 맞지 않습니다. {DASH.cd}초마다 쓸 수 있습니다.
                레벨이 높은 몹일수록 경험치와 코인을 더 줍니다. 1레벨 토끼는 경험치 {xpOf(2)} · {coinOf(1)}코인, 10레벨 늑대는 경험치 {xpOf(20)} · {coinOf(10)}코인입니다.
                {MOB_REGEN.calm}초 넘게 맞지 않은 몹은 체력이 조금씩 차오릅니다.
                토끼는 맞으면 달아나고 가끔 들이받지만, 늑대와 보스는 가까이 가거나 때리면 쫓아옵니다.
                레벨을 올리려면 처음엔 경험치 30, 그다음부터는 30씩 더 필요합니다.
                레벨이 오르면 체력이 가득 차고 스탯 포인트를 받습니다. 400레벨까지 2개 · 이후 3개입니다(처음 만들 때도 {STAT_PER_LV}포인트). 최고 레벨은 {LV_MAX}입니다.
                레벨 칸의 스탯 버튼(키보드는 C)에서 물리력 · 마법력 · 체력 · 치명타 확률 · 치명타 피해에 나눠 찍습니다.
                스탯마다 {STAT_MAX}까지 찍을 수 있고, 적용하면 되돌릴 수 없습니다.
                물리력은 검사 · 궁수, 마법력은 마법사의 공격력을 올리고, 화상 · 독 피해는 직업과 상관없이 마법력을 따릅니다.
                사냥꾼에게 퀘스트를 받아 토끼 {QUEST.need}마리를 잡으면 경험치 {QUEST.xp}과 {QUEST.coin}코인을 더 받습니다. 다시 받을 수 있습니다.
                {RPG.calm}초 넘게 맞지 않으면 체력이 차오르고, 쓰러지면 {RPG.down}초 뒤 광장에서 일어납니다.
                검사는 둘레를 한 번에 베고, 마법사는 원소 구슬로 맞은 자리 둘레까지 치고, 궁수는 가장 멀리서 한 마리를 노립니다.
                고른 원소는 평타에 약하게, 큰 기술에 세게 실립니다.
                이름 · 직업 · 성별은 한 번 정하면 바꿀 수 없습니다. 원소는 마법사만 고르고 원소 전환 물약으로 바꿉니다. 레벨 · 경험치 · 코인 · 퀘스트 · 가방과 함께 이 기기와 서버에 남습니다. 다른 기기에서는 캐릭터 만들기 화면의 "코드로 이어 하기"에 이름과 숫자 5자리 코드를 넣으면 이어집니다.
                광장에는 무기상점 · 스킬 상점 · 물약 상점 · 도박장 · 무기 강화소가 있습니다. 가까이 가서 E(휴대폰은 말풍선의 버튼)로 엽니다.
                산 무기 · 물약 · 배운 스킬은 가방(I)에서 보고, 무기 장착과 물약 마시기는 어디서나 할 수 있습니다.
                방 코드 없이 모두 같은 서버에 들어갑니다. 서버마다 {RPG_SERVER_CAP}명까지이고, 가득 차면 다음 서버로 넘어갑니다. ☰ 메뉴에서 서버를 옮길 수 있습니다.
                판정을 맡은 사람이 나가도 서버는 닫히지 않습니다. 1초쯤 뒤 남은 사람이 이어받고 모두 있던 자리에서 그대로 이어 합니다.
                Enter(휴대폰은 채팅 버튼)로 채팅합니다. 채팅 칸의 "전체 / 파티" 단추로 파티원에게만 말할 수도 있습니다. {CHAT.gap}초에 한 번 보낼 수 있습니다.
                파티 창(P)에서 같은 서버 사람을 초대합니다. {PARTY.max}명까지이고, 같은 맵의 파티원이 몹을 잡으면 그 경험치의 {Math.round(PARTY.share * 100)}%를 함께 받습니다.
                칭호는 레벨 · 사냥 수 · 보스 · 퀘스트 조건을 채우면 얻습니다. 칭호 창(T)에서 하나를 골라 이름 아래에 답니다.
                ☰ 메뉴의 키 설정에서 키를 바꿀 수 있습니다(PC).
                파티 창(P)의 "결투"로 다른 사람에게 1대1 결투를 신청합니다. 2인 파티끼리는 2대2로 신청할 수 있습니다. 길드원 넷이 길드 광장에 모이면 결투 문에서 다른 길드에 4대4를 신청합니다. 커스텀 결투 방에서는 혼자 연습하거나 인원을 자유롭게 모아 겨룹니다. 상대가 수락하면 결투장으로 옮겨 가 {DUEL.ready}초를 센 뒤 싸웁니다.
                결투장에서는 자동 평타가 꺼지고 공격력이 {Math.round((1 - DUEL.dmgMul) * 100)}% 줄어듭니다. 한 팀이 모두 쓰러지면 끝나고 1대1 은 {DUEL.time / 60}분이 지나면 무승부입니다. 싸움이 {DUEL.shrink.start / 60}분을 넘기면 결투장이 점점 좁아집니다. 2대2와 4대4는 시간 제한이 없고 시작 전에 팀 색(빨강 · 파랑 · 녹색 · 노랑 가운데 둘)을 정합니다. 결투용 소형 물약 5개만 쓸 수 있으며 응급 처치는 금지입니다. 끝나면 원래 자리로 돌아가고 남은 결투용 물약은 회수합니다.
                이기면 상대 주간 명예의 {Math.round(DUEL.honorRate * 100)}% + {DUEL.honorBase} 만큼 주간 명예가 오르고 지면 그만큼 잃습니다. 총 명예는 얻은 명예를 모은 기록이라 줄지 않습니다. 주간 명예는 매주 월요일 0시에 0이 되고 총 명예는 그대로 남습니다. 지난주 주간 순위 1 · 2 · 3등은 오닉스 {HONOR_WEEK.reward.join(" · ")}개를 받습니다. 광장의 명예 순위판(E)에서 순위를 보고 보상을 받습니다.
              </details>
            </>} />

          {/* 왼쪽 위 — 레벨 · 경험치 · 체력 · 코인 */}
          {me && !hud2 && (
            <div className="rpg-lv" style={{ "--pc": myEl.key, "--pcl": myEl.light }}>
              <span className="rpg-lv-badge"><em>Lv</em>{me.lv}</span>
              <button type="button" className={`rpg-lv-menu ${menu ? "on" : ""}`} aria-label="메뉴" aria-haspopup="menu"
                aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
                <span /><span /><span />
              </button>
              <span className="rpg-lv-body">
                <span className="rpg-lv-name"><b>{names[mySeat] || "모험가"}</b> {who(mySeat)}{me.admin && <em className="rpg-admin">관리자</em>}</span>
                <span className="rpg-lv-sub">
                  <span className="rpg-lv-title">{me.title ? `「${titleName(me.title)}」` : ""}</span>
                  <span className={`rpg-lv-sk ${me.sk <= 0 ? "ready" : ""}`}>
                    {skillName(myLook)} {me.sk <= 0 ? "준비됨" : `${Math.ceil(me.sk)}초`}
                  </span>
                </span>
                <span className="rpg-lv-row">
                  <span className="rpg-lv-tag">XP</span>
                  <span className="rpg-lv-bar xp"><span style={{ width: `${me.lv >= LV_MAX ? 100 : Math.min(100, (me.xp / me.need) * 100)}%` }} /></span>
                  <span className="rpg-lv-num">{me.lv >= LV_MAX ? "MAX" : `${Math.floor(me.xp)}/${me.need}`}</span>
                </span>
                <span className="rpg-lv-row">
                  <span className="rpg-lv-tag">HP</span>
                  <span className="rpg-lv-bar hp"><span style={{ width: `${Math.min(100, (me.hp / (me.max || 1)) * 100)}%` }} /></span>
                  <span className="rpg-lv-num">{me.hp}/{me.max}</span>
                </span>
                <BloodBar v={me.blood} />
                <GamblerBar v={me.gm} />
                {me.nc && <button type="button" className="rpg-lv-stat" aria-expanded={ncOpen} onClick={() => toggleWin(ncOpen, setNcOpen)}>그림자 명부</button>}
                <span className="rpg-lv-foot">
                  <span className="rpg-lv-coin ox" title={ONYX.name}><OnyxIcon />{me.admin ? "무제한" : oxOf(me.self?.bag).toLocaleString("ko-KR")}</span>
                  <span className="rpg-lv-coin"><Coin />{me.admin ? "무제한" : me.coins}</span>
                  <button type="button" className={`rpg-lv-stat ${me.left > 0 ? "has" : ""} ${statOpen ? "on" : ""}`}
                    aria-expanded={statOpen} onClick={() => toggleWin(statOpen, setStatOpen)}>
                    스탯{me.left > 0 && <b>+{me.left}</b>}
                  </button>
                  <button type="button" className={`rpg-lv-stat ${bagOpen ? "on" : ""}`} aria-expanded={bagOpen}
                    onClick={() => toggleWin(bagOpen, setBagOpen)}>
                    가방
                  </button>
                  <button type="button" className={`rpg-lv-stat ${titleOpen ? "on" : ""}`} aria-expanded={titleOpen}
                    onClick={() => toggleWin(titleOpen, setTitleOpen)}>
                    칭호
                  </button>
                  <button type="button" className={`rpg-lv-stat ${codexOpen ? "on" : ""}`} aria-expanded={codexOpen}
                    onClick={() => toggleWin(codexOpen, setCodexOpen)}>
                    도감
                  </button>
                  <button type="button" className={`rpg-lv-stat ${me.pty ? "has" : ""} ${partyOpen ? "on" : ""}`} aria-expanded={partyOpen}
                    onClick={() => toggleWin(partyOpen, setPartyOpen)}>
                    파티{me.pty > 0 && <b>{me.party.filter((h) => h.pty === me.pty).length}</b>}
                  </button>
                  <button type="button" className={`rpg-lv-stat ${skOpen ? "on" : ""}`} aria-expanded={skOpen}
                    onClick={() => toggleWin(skOpen, setSkOpen)}>
                    스킬 설명
                  </button>
                </span>
              </span>
              {/* 의뢰 · 퀘스트 — 레벨 칸 바로 아래에 붙는다(style.css .rpg-quest) */}
              {questBox}
            </div>
          )}
          {hud2 && me && (   /* 새 화면 구성(테스트 서버 · 11월 27일 사용자 수정안) — 위 가운데 줄 · 위 오른쪽 의뢰 · 아래 막대 · 스킬 판 · 오른쪽 아래 창 단추 */
            <>
              <div className="hud2-tl">
                <div className="hud2-top" style={{ "--pc": myEl.key, "--pcl": myEl.light }}>
                  <b className="hud2-lv">Lv {me.lv}</b>
                  <span className="hud2-name">{who(mySeat)}</span>
                  {me.admin && <em className="rpg-admin">관리자</em>}
                </div>
                <div className="hud2-quest">{questBox}</div>
              </div>
              <div className={`hud2-dock wide${(waView(me) && !waView(me).ok) || wmqOpen ? " wa-off" : ""}`}>   {/* 위 정보 판 너비를 조금 넓혔다(11월 28일 사용자, 테스트 서버 확인 뒤 모든 서버) */}
                <div className="hud2-info">
                <div className="hud2-bars">
                  <span className="rpg-lv-row"><span className="rpg-lv-tag">HP</span>
                    <span className="rpg-lv-bar hp"><span style={{ width: `${Math.min(100, (me.hp / (me.max || 1)) * 100)}%` }} /></span>
                    <span className="rpg-lv-num">{me.hp}/{me.max}</span></span>
                  <span className="rpg-lv-row"><span className="rpg-lv-tag">EXP</span>
                    <span className="rpg-lv-bar xp"><span style={{ width: `${me.lv >= LV_MAX ? 100 : Math.min(100, (me.xp / me.need) * 100)}%` }} /></span>
                    <span className="rpg-lv-num">{me.lv >= LV_MAX ? "MAX" : `${Math.floor(me.xp)}/${me.need}`}</span></span>
                  <BloodBar v={me.blood} />
                  <GamblerBar v={me.gm} />
                  {me.wy && <span className="rpg-lv-row"><span className="rpg-lv-tag">용혈</span>
                    <span className="rpg-lv-bar wy"><span style={{ width: `${Math.min(100, (me.wy.blood / (me.wy.max || 1)) * 100)}%` }} /></span>
                    <span className="rpg-lv-num">{Math.round((me.wy.blood / (me.wy.max || 1)) * 100)}%</span></span>}
                </div>
                {hidStat}
                </div>
                <div className="rpg-side hud2-slots" onPointerOver={onSideOver} onPointerDown={onSideOver}>{actionBars}</div>
              </div>
              <div className="hud2-icons" role="toolbar" aria-label="창 열기">
                {[
                  ["스탯", statOpen, () => toggleWin(statOpen, setStatOpen), "M5 20V10M12 20V4M19 20v-7", me.left > 0 ? `+${me.left}` : ""],
                  ["칭호", titleOpen, () => toggleWin(titleOpen, setTitleOpen), "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z", ""],
                  ["스킬 설명", skOpen, () => toggleWin(skOpen, setSkOpen), "M12 3c.6 4.6 1.4 5.4 6 6-4.6.6-5.4 1.4-6 6-.6-4.6-1.4-5.4-6-6 4.6-.6 5.4-1.4 6-6zM18 15v5M15.5 17.5h5", ""],
                  ["가방", bagOpen, () => toggleWin(bagOpen, setBagOpen), "M6 8h12l1 12H5zM9 8a3 3 0 016 0", ""],
                  ["던전", dgOpen, () => toggleWin(dgOpen, () => setDgOpen("menu")), "M4 21V11a8 8 0 0116 0v10M9 21v-6a3 3 0 016 0v6M2 21h20", ""],
                  ["도감", codexOpen, () => toggleWin(codexOpen, setCodexOpen), "M4 5a2 2 0 012-2h6v16H6a2 2 0 00-2 2zM20 5a2 2 0 00-2-2h-6v16h6a2 2 0 012 2z", ""],
                  ["파티", partyOpen, () => toggleWin(partyOpen, setPartyOpen), "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M17 11a2.5 2.5 0 100-5M17.5 14c2.2.4 3.5 2.1 3.5 5", me.pty > 0 ? String(me.party.filter((h) => h.pty === me.pty).length) : ""],
                  ...(me.nc ? [["그림자 명부", ncOpen, () => toggleWin(ncOpen, setNcOpen), "M12 3a6 6 0 00-6 6v9l3-2 3 2 3-2 3 2V9a6 6 0 00-6-6z", ""]] : []),
                  ["설정", menu, () => setMenu((v) => !v), "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z", ""],
                ].map(([name, on, fn, d, badge]) => (
                  <button key={name} type="button" className={`hud2-ico ${on ? "on" : ""}`} title={name} aria-label={name} aria-pressed={!!on} onClick={fn}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
                    {badge && <b>{badge}</b>}
                  </button>
                ))}
              </div>
            </>
          )}
          {menu && (
            <>
              <div className="rpg-menu-back" onClick={() => setMenu(false)} />
              <div className="rpg-menu" role="menu">
                <span className="rpg-menu-head">설정</span>
                <button type="button" className="rpg-menu-row" role="menuitemcheckbox" aria-checked={mute} onClick={toggleMute}>
                  <span className="rpg-menu-text"><b>음소거</b><em>배경음악과 효과음</em></span>
                  <span className={`rpg-switch ${mute ? "on" : ""}`}><span /></span>
                </button>
                <label className="rpg-menu-row">
                  <span className="rpg-menu-text"><b>전체 음량</b><em>{volume}%</em></span>
                  <input type="range" min="0" max="100" value={volume} aria-label="전체 음량" aria-valuetext={volume + "%"}
                    onKeyDown={e => e.stopPropagation()} onChange={e => setVolume(Number(e.target.value))} />
                </label>
                {document.fullscreenEnabled && <button type="button" role="menuitemcheckbox" aria-checked={fs} className="rpg-menu-row" onClick={toggleFs}>
                  <span className="rpg-menu-text"><b>전체 화면</b><em>{fs ? "누르면 원래 크기로 돌아갑니다" : "게임 화면을 브라우저 가득 펼칩니다"}</em></span>
                  <span className={`rpg-switch ${fs ? "on" : ""}`}><span /></span>
                </button>}
                <button type="button" role="menuitemcheckbox" aria-checked={auto} className="rpg-menu-row" onClick={toggleAuto}>
                  <span className="rpg-menu-text">
                    <b>자동 평타</b>
                    <em>{auto ? "사거리 안의 몹을 저절로 칩니다" : touch ? "공격 버튼을 누르고 있는 동안 칩니다" : "스페이스를 누르고 있는 동안 칩니다"}</em>
                  </span>
                  <span className={`rpg-switch ${auto ? "on" : ""}`}><span /></span>
                </button>
                <button type="button" role="menuitemcheckbox" aria-checked={pvp} className="rpg-menu-row" onClick={togglePvp}>
                  <span className="rpg-menu-text">
                    <b>사냥터 PvP</b>
                    <em>{pvp ? "사냥터에서 PvP 를 켠 사람끼리 서로 칠 수 있습니다" : "꺼져 있어 다른 사람을 치지도, 맞지도 않습니다"}</em>
                  </span>
                  <span className={`rpg-switch ${pvp ? "on" : ""}`}><span /></span>
                </button>
                {!touch && (
                  <button type="button" role="menuitemcheckbox" aria-checked={skillFollow} className="rpg-menu-row" onClick={() => setSkillFollow((v) => !v)}>
                    <span className="rpg-menu-text">
                      <b>스킬이 마우스 방향을 따라가기</b>
                      <em>{skillFollow ? "스킬이 마우스 포인터 쪽으로 나갑니다. 크림슨 레퀴엠은 차징하는 동안 몸과 겨눔이 포인터를 따라갑니다" : "꺼져 있어 스킬이 가까운 적이나 바라보는 쪽으로 나갑니다"}</em>
                    </span>
                    <span className={`rpg-switch ${skillFollow ? "on" : ""}`}><span /></span>
                  </button>
                )}
                {side && (
                  <div className="rpg-menu-row rpg-menu-pick" role="radiogroup" aria-label="화면 구성">
                    <span className="rpg-menu-text">
                      <b>화면 구성</b>
                      <em>{uiOld ? "예전 화면 배치를 씁니다" : "새 화면 배치를 씁니다"}</em>
                    </span>
                    <span className="rpg-pick">
                      {[[false, "NEW UI"], [true, "OLD UI"]].map(([old, name]) => (
                        <button key={name} type="button" role="radio" aria-checked={uiOld === old} className={uiOld === old ? "on" : ""} onClick={() => chooseUi(old)}>{name}</button>
                      ))}
                    </span>
                  </div>
                )}
                {!touch && (
                  <div className="rpg-menu-row rpg-menu-pick" role="radiogroup" aria-label="이동 방식">
                    <span className="rpg-menu-text">
                      <b>이동 방식</b>
                      <em>{mouseMoveOn ? "마우스는 오른쪽 클릭으로 걷고 이동키는 꺼집니다" : "키보드는 이동키로 걷습니다"}</em>
                    </span>
                    <span className="rpg-pick">
                      {[["keyboard", "키보드"], ["mouse", "마우스"]].map(([id, name]) => (
                        <button key={id} type="button" role="radio" aria-checked={moveMode === id} className={moveMode === id ? "on" : ""} onClick={() => chooseMoveMode(id)}>{name}</button>
                      ))}
                    </span>
                  </div>
                )}
                {[[HIDE_GEAR.weapon, "무기 숨기기", "들고 있는 무기를 그리지 않습니다"], [HIDE_GEAR.armor, "방어구 숨기기", "입은 방어구 겉모습을 그리지 않습니다"]].map(([bit, name, on]) => (
                  <button key={bit} type="button" role="menuitemcheckbox" aria-checked={!!(hideGear & bit)} className="rpg-menu-row" onClick={() => toggleHideGear(bit)}>
                    <span className="rpg-menu-text">
                      <b>{name}</b>
                      <em>{hideGear & bit ? `${on}. 능력치는 그대로입니다` : "장착한 모습 그대로 보입니다"}</em>
                    </span>
                    <span className={`rpg-switch ${hideGear & bit ? "on" : ""}`}><span /></span>
                  </button>
                ))}
                <button type="button" role="menuitemcheckbox" aria-checked={screenFxOn} className="rpg-menu-row" onClick={toggleScreenFx}>
                  <span className="rpg-menu-text">
                    <b>화면 효과</b>
                    <em>{screenFxOn ? "광장의 새 그림 · 소품 · 등불 빛 · 구역 이름을 그립니다" : "광장 배치와 낮밤만 바뀌고 그림은 예전 것입니다. 느린 기기에 맞습니다"}</em>
                  </span>
                  <span className={`rpg-switch ${screenFxOn ? "on" : ""}`}><span /></span>
                </button>
                <button type="button" role="menuitemcheckbox" aria-checked={lowFxOn} className="rpg-menu-row" onClick={toggleLowFx}>
                  <span className="rpg-menu-text">
                    <b>연출 줄이기</b>
                    <em>{lowFxOn ? "남의 스킬 연출 · 피해 숫자를 덜 그립니다. 느린 기기에 맞습니다" : "사람이 많은 곳에서만 남의 연출을 덜 그립니다"}</em>
                  </span>
                  <span className={`rpg-switch ${lowFxOn ? "on" : ""}`}><span /></span>
                </button>
                {PLAZA_PIXEL && XMAS_SHOW && <button type="button" role="menuitemcheckbox" aria-checked={snowOn} className="rpg-menu-row" onClick={() => { setPlazaSnow(!snowOn); setSnowOn(!snowOn); }}>
                  <span className="rpg-menu-text"><b>광장 눈</b><em>{snowOn ? "눈 덮인 광장과 트리를 그립니다" : "눈 없는 풀밭 광장과 분수를 그립니다"} · 테스트 서버</em></span>
                  <span className={`rpg-switch ${snowOn ? "on" : ""}`}><span /></span>
                </button>}
                {TEST_MODE && <button type="button" role="menuitemcheckbox" aria-checked={shakeOn} className="rpg-menu-row" onClick={() => setShakeOn((on) => !on)}>
                  <span className="rpg-menu-text"><b>화면 흔들림</b><em>{shakeOn ? "큰 공격에 화면이 흔들립니다" : "화면이 흔들리지 않습니다"} · 테스트 서버</em></span>
                  <span className={`rpg-switch ${shakeOn ? "on" : ""}`}><span /></span>
                </button>}
                <button type="button" role="menuitem" className="rpg-menu-row" onClick={()=>toggleWin(guildOpen==="custom",()=>setGuildOpen("custom"))}><span className="rpg-menu-text"><b>커스텀 결투</b><em>혼자 연습 · 1대1부터 4대4까지 자유 인원</em></span><span className="rpg-menu-go">›</span></button>
                <button type="button" role="menuitem" className="rpg-menu-row" onClick={()=>toggleWin(guildOpen,()=>setGuildOpen("menu"))}><span className="rpg-menu-text"><b>길드 성전</b><em>길드원 · 봉헌 · 토벌 · 주간 순위</em></span><span className="rpg-menu-go">›</span></button>
                {TEST_MODE && !me?.solo && (   // 솔로 아레나 — 테스트 서버에서만 연다(1월 1일)
                  <button type="button" role="menuitem" className="rpg-menu-row" onClick={() => toggleWin(soloOpen, () => setSoloOpen(true))}>
                    <span className="rpg-menu-text"><b>솔로 아레나</b><em>혼자 하는 2분 경기 네 가지 · 테스트 서버</em></span>
                    <span className="rpg-menu-go">›</span>
                  </button>
                )}
                {TEST_MODE && (   // 테스트 모드(?test)에서만 — 무적 · 초당 피해 · 장소 이동
                  <button type="button" role="menuitem" className="rpg-menu-row" onClick={() => toggleWin(testOpen, () => setTestOpen(true))}>
                    <span className="rpg-menu-text"><b>테스트 도구</b><em>무적 · 초당 피해 · 모든 장소로 이동</em></span>
                    <span className="rpg-menu-go">›</span>
                  </button>
                )}
                {me?.self?.advClass && (   // 전직한 사람 — 어디서든 전직 숙련도 · 전투 특성을 본다(시험 · 확정은 교관 곁에서만 된다)
                  <button type="button" role="menuitem" className="rpg-menu-row" onClick={() => toggleWin(advOpen, () => setAdvOpen(true))}>
                    <span className="rpg-menu-text"><b>전직 숙련도</b><em>숙련도 단계 · 전투 특성 · 다음 보상</em></span>
                    <span className="rpg-menu-go">›</span>
                  </button>
                )}
                {servers && (
                  <div className="rpg-menu-srv">
                    <span className="rpg-menu-text">
                      <b>서버 이동</b>
                      <em>{inDuelOrDg ? "결투 · 던전 중에는 옮길 수 없습니다" : "지금 서버를 나가 다른 서버로 들어갑니다"}</em>
                    </span>
                    <span className="rpg-srv-row">
                      {Array.from({ length: servers.n }, (_, i) => (
                        <button key={i} type="button" className={i === servers.at ? "on" : ""} disabled={i === servers.at || inDuelOrDg || !!trades.trade}
                          onClick={() => { setMenu(false); onMoveServer?.(i); }}>{i + 1}</button>
                      ))}
                    </span>
                  </div>
                )}
                <button type="button" role="menuitem" className="rpg-menu-row" onClick={() => toggleWin(false, setInqOpen)}>
                  <span className="rpg-menu-text"><b>문의하기</b><em>불편한 점 · 오류 · 궁금한 것을 보냅니다</em></span>
                  <span className="rpg-menu-go">›</span>
                </button>
                {!touch && (
                  <button type="button" role="menuitem" className="rpg-menu-row" onClick={() => toggleWin(false, setKeysOpen)}>
                    <span className="rpg-menu-text">
                      <b>키 설정</b>
                      <em>이동 · 공격 · 창 열기 키를 바꿉니다</em>
                    </span>
                    <span className="rpg-menu-go">›</span>
                  </button>
                )}
              </div>
            </>
          )}
          {me && inqOpen && <InquiryPanel name={selfName.current || seats[mySeat]?.name || ""} server={code} job={me.job} onClose={() => setInqOpen(false)} />}
          {me && statOpen && (() => {
            const planned = STAT_IDS.reduce((n, k) => n + plan[k], 0);
            const room = me.left - planned;
            const hpMul = jobOf(myLook).hp;
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setStatOpen(false)} />
                <div className={`rpg-stat ${statTab === "rune" ? "rune-wide" : ""}`} role="dialog" aria-label="스탯">
                  <div className="rpg-stat-head">
                    <b>{statTab === "rune" ? "룬" : statTab === "set" ? "룬 · 방어구 세팅" : "스탯"}</b>
                    {statTab === "set" && <span><OnyxIcon /> {me.admin ? "무제한" : oxOf(me.self?.bag).toLocaleString("ko-KR")}</span>}
                    {statTab === "stat" && <span>남은 포인트 <em>{room}</em></span>}
                  </div>
                  <div className="shop-tabs rpg-stat-tabs" role="tablist">
                    {[["stat", "스탯"], ["set", "세팅"], ["rune", "룬"]].map(([id, nm]) => (
                      <button key={id} type="button" role="tab" aria-selected={statTab === id} className={statTab === id ? "on" : ""} onClick={() => setStatTab(id)}>{nm}</button>
                    ))}
                  </div>
                  {statTab === "rune" ? <RunePanel hero={me.self} act={act} sheet={statSheet(G.current.heroes[mySeat])} /> : statTab === "set" ? <StatSetPanel hero={me.self} act={act} /> : <>
                  {guide.at === "stat" && <GuideTip>{room > 0 ? "반짝이는 + 를 눌러 포인트를 올려." : "이제 아래 「적용하기」를 누르면 끝이야."}</GuideTip>}
                  <p className="rpg-stat-rule">
                    400레벨까지 레벨당 2포인트 · 이후 3포인트 · 스탯마다 최대 {STAT_MAX} · {LV_MAX}레벨까지 모두 {statEarned(LV_MAX)}포인트
                  </p>
                  <div className="rpg-stat-list">
                    {(me.hid ? STATS.filter((q) => q.id !== "str").map((q) => (q.id === "int" ? { ...q, name: "공격력", note: "평타 · 스킬 · 화상 · 독 피해" } : q)) : STATS).map((t) => {
                      const cur = me.st[t.id] || 0;
                      const add = plan[t.id];
                      const v0 = statValue(t.id, cur), v1 = statValue(t.id, cur + add);
                      return (
                        <div key={t.id} className="rpg-stat-row">
                          <span className="rpg-stat-name">
                            <b>{t.name}</b>
                            <em>{t.id === "hp" ? `최대 체력 ${Math.round((v1 + (me.extra.hp || 0)) * hpMul).toLocaleString("ko-KR")}`
                              : t.id === "crit" ? `적용 ${t.fmt(critTotal((v1 + (me.extra.crit || 0)) / 100, me.rnCrit / 100) * 100)}${me.rnCrit > 0 ? ` · 룬 +${t.fmt(me.rnCrit)}` : ""} · 최대 ${CRIT_MAX * 100}%` : t.note}</em>
                          </span>
                          <span className="rpg-stat-val">
                            {t.fmt(v0)}{add > 0 && <> <i>→</i> <strong>{t.fmt(v1)}</strong></>}
                            {me.extra[t.id] > 0 && <i> +{t.fmt(me.extra[t.id])}</i>}
                          </span>
                          <span className="rpg-stat-pts">{cur + add}<small>/{STAT_MAX}</small></span>
                          <span className="rpg-stat-btns">
                            <button type="button" aria-label={`${t.name} 내리기`} disabled={add <= 0}
                              onClick={() => setPlan((p) => ({ ...p, [t.id]: p[t.id] - 1 }))}>−</button>
                            <input type="number" inputMode="numeric" min={0} className="rpg-stat-num" aria-label={`${t.name} 올릴 개수`}
                              value={add || ""} placeholder="0" disabled={!me.loaded}
                              onChange={(e) => {   // 직접 정한 개수 — 남은 포인트와 스탯 상한을 넘지 않게 맞춘다
                                const want = Math.floor(Number(e.target.value) || 0);
                                const most = Math.max(0, Math.min(STAT_MAX - cur, room + add));
                                setPlan((p) => ({ ...p, [t.id]: Math.max(0, Math.min(want, most)) }));
                              }} />
                            <button type="button" aria-label={`${t.name} 올리기`} className={guideHot(guide.at === "stat" && room > 0 && t.id === guideStat(me.self.job))}
                              disabled={!me.loaded || room <= 0 || cur + add >= STAT_MAX}
                              onClick={() => setPlan((p) => ({ ...p, [t.id]: p[t.id] + 1 }))}>+</button>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <BloodStat v={me.gm ? null : bloodView(G.current.heroes[mySeat])} />
                  <GamblerStat v={gamblerView(G.current.heroes[mySeat])} />
                  <HiddenStat id="engineer" v={engineerView(G.current.heroes[mySeat])} />
                  <HiddenStat id="necromancer" v={necroView(G.current.heroes[mySeat])} />
                  <HiddenStat id="illusionist" v={illusionView(G.current.heroes[mySeat])} />
                  <HiddenStat id="wyvern" v={wyvernView(G.current.heroes[mySeat])} />
                  <HiddenStat id="leviathan" v={leviathanView(G.current.heroes[mySeat])} />
                  <HiddenStat id="weaponmaster" v={weaponmasterView(G.current.heroes[mySeat])} />
                  <HiddenStat id="wukong" v={wukongView(G.current.heroes[mySeat])} />
                  <HiddenStat id="checkmater" v={checkmaterView(G.current.heroes[mySeat])} />
                  <HiddenStat id="blackdragon" v={blackdragonView(G.current.heroes[mySeat])} />
                  <HiddenStat id="kitsune" v={kitsuneView(G.current.heroes[mySeat])} />
                  <HiddenStat id="specialist" v={sxGrowView(G.current.heroes[mySeat])} />
                  {(() => { const v = dancerView(G.current.heroes[mySeat]); return v ? <HiddenStat id={v.job} v={v} /> : null; })()}
                  <div className="rpg-stat-foot">
                    <button type="button" className={`btn-main${guideHot(guide.at === "stat" && planned > 0 && room <= 0)}`} disabled={planned <= 0} onClick={applyStats}>
                      적용하기{planned > 0 ? ` (${planned})` : ""}
                    </button>
                    <button type="button" className="btn-ghost" disabled={planned <= 0} onClick={() => setPlan(noStats())}>다시 고르기</button>
                    <span className="rpg-stat-warn">적용하면 되돌릴 수 없습니다.</span>
                  </div>
                  </>}
                </div>
              </>
            );
          })()}
          {me && skOpen && (() => {   // 스킬 설명 창 — 내 지금 직업(일반 · 전직 · BLOOD-001 · Gambler 002). 엔지니어 · 네크로맨서는 연습장 전용이라 gameSkillInfo 가 만들지 않는다
            const r = gameSkillInfo(G.current.heroes[mySeat]);
            if (!r) return null;
            const gm = r.info.id === "gambler", bl = r.info.id === "blood", en = r.info.id === "engineer", ks = r.info.id === "kitsune", dc = r.info.id === FLAME_ID || r.info.id === FROST_ID;
            const kOf = (a) => (touch ? "" : keyOf(binds, a) || (a === "bField" ? keyOf(binds, "skill") : ""));
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setSkOpen(false)} />
                <SkillInfoPanel info={r.info} lv={r.lv} keyOf={kOf} onClose={() => setSkOpen(false)}
                  icon={r.info.id === "illusionist" ? (s) => illusionIconStyle(ILLUSION_ICON[s], 40) : r.info.id === "wyvern" ? (s) => wySkillIcon(s, 40) : gm ? (s) => gamblerIconStyle(GAMBLER_ICON[s], 40) : r.info.id === "wukong" ? (s) => wukongIconStyle(s, 40) : r.info.id === "checkmater" ? (s) => checkmaterIconStyle(s, 40) : r.info.id === "blackdragon" ? (s) => blackdragonIconStyle(s, 40) : ks ? (s) => kitsuneIconStyle(s, 40) : dc ? (s) => dancerIconStyle(r.info.id, s, 40) : en ? (s) => engineerSkillIcon(s, 40) : bl ? (s) => iconStyle(SKILL_ICON_SHEET, SKILL_ICONS[s]) : null} />
              </>
            );
          })()}
          {me && titleOpen && (
            <>
              <div className="rpg-menu-back" onClick={() => setTitleOpen(false)} />
              <div className="rpg-stat rpg-win" role="dialog" aria-label="칭호">
                <div className="rpg-stat-head">
                  <b>칭호</b>
                  <span>얻은 칭호 <em>{me.titles.length}</em> / {TITLES.filter((t) => !t.secret || me.titles.includes(t.id)).length}</span>
                </div>
                <p className="rpg-stat-rule">조건을 채우면 칭호를 얻습니다. 얻은 칭호마다 능력치가 조금 오르고 달지 않아도 적용됩니다. 하나를 골라 이름 아래에 답니다.</p>
                {(() => {   // 얻은 칭호 보너스 합계 — 공격력은 물리력 · 마법력에 함께 더해진다
                  const sum = titleUpSum(me.titles);
                  const list = Object.keys(TITLE_UP).filter((k) => sum[k]).map((k) => ({ k, v: sum[k] }));
                  return <p className="rpg-title-sum">칭호 보너스 <b>{list.length ? titleUpText(list) : "아직 없습니다"}</b></p>;
                })()}
                <div className="rpg-stat-list">
                  {TITLES.filter((t) => !t.secret || me.titles.includes(t.id)).map((t) => {   // 숨은 칭호는 얻기 전에 보이지 않는다
                    const has = me.titles.includes(t.id), on = me.title === t.id;
                    const prog = Object.entries(t.need).map(([k, n]) => (k === "lv"
                      ? `${n}레벨`
                      : `${NEED_NAME[k]} ${Math.min(needNow(me, k), n).toLocaleString("ko-KR")}/${n.toLocaleString("ko-KR")}`)).join(" · ");
                    return (
                      <div key={t.id} className={`rpg-win-row ${has ? "" : "locked"} ${on ? "on" : ""}`}>
                        <span className="rpg-stat-name"><b>{t.name} <small>{titleUpText(titleUp(t))}</small></b><em>{t.secret ? "숨은 칭호" : t.ox && !has ? `황금 진열장 상점 · ${t.ox.toLocaleString("ko-KR")} 오닉스` : t.xs && !has ? `얼음 낚시 이벤트 · 양말 ${XMAS_TITLE_PRICE}개` : has && !titleMet(me, t) ? "얻음" : prog}</em></span>
                        {has
                          ? <button type="button" className="rpg-win-btn" onClick={() => act("title", on ? "" : t.id)}>{on ? "떼기" : "달기"}</button>
                          : <span className="rpg-win-tag">잠김</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
          {me?.solo && <SoloMatch S={me.solo} act={act} view={soloView} />}
          {me && !me.solo && soloOpen && <SoloSetup act={act} why={me.soloWhy} onClose={() => setSoloOpen(false)} />}
          {me && codexOpen && <CodexPanel me={{ lv: me.lv, coins: me.coins, rec: me.rec, bag: me.self.bag }} onClose={() => setCodexOpen(false)} />}
          {me&&<GuildHud run={me.guild?.run} barRefs={bossBarRefs} onLeave={()=>act("guild",{op:"leave"})}/>}
          {me&&guildOpen&&!me.duelVote&&<GuildPanel api={guild} self={me.self} selfName={selfName.current} mode={guildOpen} here={seats.filter((st,i)=>st&&me.party.some((p)=>p.pi===i&&p.map===me.map)).map((st)=>st.name)} party={me.party} names={names} selfSeat={mySeat} rooms={me.duelRooms} roomWhy={me.duelWhy} act={act} onDuel={(to)=>act('duel',{op:'ask',to,size:4})} onClose={()=>setGuildOpen(false)}/>}
          {(guild.notice||guild.error)&&<div className={`trade-result guild-notice ${guild.notice?.success?"success":""}`} role="status" aria-live="polite" aria-atomic="true"><strong>{guild.error?"길드 안내":guild.notice.title}</strong><span>{guild.error||guild.notice.text}</span></div>}
          {me&&<WorldBossHud state={me.wb} map={me.map} barRefs={bossBarRefs} onOpen={()=>toggleWin(wbOpen,setWbOpen)} onLeave={()=>act("wb",{op:"leave"})}/>}
          {me&&wbOpen&&<WorldBossPanel state={me.wb} self={me.self} act={act} onClose={()=>setWbOpen(false)}/>}
          {me && <RequiemHud hero={me.self} />}
          {me && libOpen && <LibraryPanel hero={me.self} onRead={book => book === WQ_BOOK ? act("wq",{op:"read",book}) : act("requiem",{op:"read",book})} tab0={libOpen} story={me.story} admin={!!me.self.admin} onClose={() => setLibOpen(null)} />}
          {me && eqOpen && <EngineerQuestPanel key={eqOpen} spotId={eqOpen} tick={me.eqv} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("eq", { op: "act", id, v })} onTravel={(to) => act("eq", { op: "travel", to })} onContract={(yes) => act("eq", { op: "contract", yes })}
            onCmd={(i) => act("eq", { op: "cmd", i })} onVillage={() => { const n = npcNear(G.current.heroes[mySeat]); setEqOpen(null); if (n && n.village) setVillageOpen(n.id); }} onClose={() => setEqOpen(null)} />}
          {me && wqOpen && <WyvernQuestPanel key={wqOpen} spotId={wqOpen} tick={me.wqv} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("wq", { op: "act", id, v })} onContract={(yes) => act("wq", { op: "contract", yes })} onClose={() => setWqOpen(null)} />}
          {me && wmqOpen && <WmQuestPanel key={wmqOpen} spotId={wmqOpen} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("wmq", id === "amb" ? { op: "ack" } : { op: "act", id, v })} onClose={() => setWmqOpen(null)} />}
          {me?.wmj && wmOpen && <WeaponmasterMenu v={me.wmj} keyOf={(a) => keyOf(binds, a)} onClose={() => setWmOpen(false)}
          onHand={(i) => act("hidden", { op: "hand", s: i })} onSlots={(list) => act("hidden", { op: "slots", list })} onShow={(on) => act("hidden", { op: "show", v: on ? 1 : 0 })} />}   {/* 무기 메뉴 — 기술 칸 줄 밖, 다른 창과 같은 자리(12월 11일 사용자) */}
          {me && !wmqOpen && ["amb", "bye"].includes(me.wmqv?.sc?.k) && <WmQuestPanel key={me.wmqv.sc.k} spotId={me.wmqv.sc.k} getHero={() => G.current.heroes[mySeat]} onAct={() => {}} onClose={() => act("wmq", { op: "ack" })} />}
          {me && kqOpen && <KqQuestPanel key={kqOpen} spotId={kqOpen} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("kq", { op: "act", id, v })} onClose={() => { if (kqOpen === "ghost" || kqOpen === "won") act("kq", { op: "ack" }); setKqOpen(null); }} />}
          {me && sxOpen && <SxQuestPanel key={sxOpen} spotId={sxOpen} getHero={() => G.current.heroes[mySeat]}
            onAct={(id) => act("sx", { op: "act", id })} onAwaken={() => act("sx", { op: "awaken" })} onClose={() => setSxOpen(null)} />}
          {me && rtOpen && <RouteQuestPanel key={rtOpen} spotId={rtOpen} getHero={() => G.current.heroes[mySeat]} onAct={(id, v) => act("rt", { op: "act", id, v })}
            onAck={() => { rtAck.current = { sc: me.rtSc, at: performance.now() }; act("rt", { op: "ack" }); }} onClose={() => setRtOpen(null)} />}
          {me && dqOpen && <DancerQuestPanel key={dqOpen} spotId={dqOpen} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("dq", { op: "act", id, v })} onClose={() => setDqOpen(null)} />}
          {me && !kqOpen && ["ghost", "won"].includes(me.kqv?.sc?.k) && <KqQuestPanel key={me.kqv.sc.k} spotId={me.kqv.sc.k} getHero={() => G.current.heroes[mySeat]} onAct={() => {}} onClose={() => act("kq", { op: "ack" })} />}
          {me && lqOpen && <LeviQuestPanel key={lqOpen} spotId={lqOpen} tick={me.lqv} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("lq", { op: "act", id, v })} onClose={() => setLqOpen(null)} />}
          {me && iqOpen && <IllusionQuestPanel key={iqOpen} spotId={iqOpen} tick={me.iqv} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("iq", { op: "act", id, v })} onContract={(yes) => act("iq", { op: "contract", yes })} onClose={() => setIqOpen(null)} />}
          {me && nqOpen && <NecroQuestPanel key={nqOpen} spotId={nqOpen} tick={me.nqv} getHero={() => G.current.heroes[mySeat]}
            onAct={(id, v) => act("nq", { op: "act", id, v })} onGlyph={(v) => act("nq", { op: "glyph", v })} onContract={(yes) => act("nq", { op: "contract", yes })} onClose={() => setNqOpen(null)} />}
          {me && me.nc && ncOpen && <NecroRosterPanel v={me.nc} onClose={() => setNcOpen(false)}
            onSummon={(t) => act("hidden", { op: "use", s: "summon", t })} onRecall={(t) => act("hidden", { op: "recall", t })}
            onParty={(list) => act("hidden", { op: "party", list })} onName={(q) => setNcRename({ t: q.t, n: q.base, nm: q.nm, g: q.g })} />}
          {me && me.nc && (ncRename || me.nc.ask) && (() => {
            const q = ncRename || me.nc.ask;
            return <NecroNamer key={q.t} q={q} onDone={(name) => { act("hidden", { op: "name", t: q.t, n: name }); setNcRename(null); }}
              onSkip={() => { if (ncRename) setNcRename(null); else act("hidden", { op: "name", skip: 1 }); }} />;
          })()}
          {TEST_MODE && me && storyPv && <VillagePanel key={`pv-${storyPv.step}`} npcId={storyPv.npc} preview={storyPv.step} story={null} myName={names[mySeat]} onClose={() => setStoryPv(null)} />}
          {me && villageOpen && <VillagePanel key={villageOpen} npcId={villageOpen} story={me.story} myName={names[mySeat]} onStory={(d) => act("story", d)} onClose={() => setVillageOpen(null)}
            onBooks={(kind) => { closeAll(); setBookPick(kind); setBagTab("book"); setBagOpen(true); }} />}
          {me && raceOpen && <RacePanel self={me.self} seat={mySeat} race={me.race} names={names} act={act} onClose={() => setRaceOpen(false)} />}
          {me && bbsOpen && <BoardPanel h={me.self} selfName={selfName.current} room={room} seats={seats} seat={mySeat} onClose={() => setBbsOpen(false)} />}
          {me && marketOpen && <MarketPanel api={market} h={me.self} selfName={selfName.current} onClose={() => setMarketOpen(false)} />}
          {me && deepOpen && <DeepPanel self={me.self} act={act} onClose={() => setDeepOpen(false)} />}
          {me && me.arun && me.ac && acMine && <AbyssCards ac={me.ac} onFold={() => setAcMine(false)} />}
          {me && me.arun && me.ac && (me.ac.o.length > 0 || (me.arun.phase === "pick" && me.acCrew.some((q) => !q.done))) && (
            <AbyssPick ac={me.ac} crew={me.acCrew} names={names} act={act} />
          )}
          {me && abyssOpen && <AbyssPanel self={me.self} crew={me.acrew} names={names} room={room} selfName={selfName.current} act={act} onClose={() => setAbyssOpen(false)} />}
          {me && advOpen && <AdvPanel self={me.self} act={act} advKey={(binds.adv || []).find(Boolean)} onClose={() => setAdvOpen(false)} />}
          <TradePanel api={trades} self={me?.self} />
          {me && partyOpen && (() => {
            const mates = me.pty ? me.party.filter((h) => h.pty === me.pty) : [];
            const full = mates.length >= PARTY.max;
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setPartyOpen(false)} />
                <div className="rpg-stat rpg-win" role="dialog" aria-label="파티">
                  <div className="rpg-stat-head">
                    <b>파티</b>
                    <span>{me.pty ? <>파티원 <em>{mates.length}</em> / {PARTY.max}</> : "아직 파티가 없습니다"}</span>
                  </div>
                  <p className="rpg-stat-rule">
                    몹을 함께 친 사람은 모두 경험치와 코인을 다 받습니다. 치지 않은 같은 맵의 파티원은 경험치의 {Math.round(PARTY.share * 100)}%를 받습니다.
                    채팅 칸에서 "파티"를 고르면 파티원에게만 보입니다.
                    "결투"는 1대1입니다. 2인 파티끼리는 "2대2 결투"를 신청할 수 있습니다. 팀원 전원이 쓰러지면 패배합니다. 이기면 상대 주간 명예의 {Math.round(DUEL.honorRate * 100)}% + {DUEL.honorBase} 만큼 주간 명예가 오르고 지면 그만큼 잃습니다.
                  </p>
                  <button type="button" className="rpg-win-btn duel" disabled={me.dvs >= 0} onClick={() => { closeAll(); setGuildOpen("custom"); }}>커스텀 결투 방</button>
                  <div className="rpg-stat-list">
                    {me.party.map((h) => {
                      const mine = h.pi === mySeat, mate = me.pty && h.pty === me.pty;
                      return (
                        <div key={h.pi} className={`rpg-win-row ${mate ? "on" : ""}`}>
                          <span className="rpg-stat-name">
                            <b>{names[h.pi] || "모험가"}{h.title && <small> 「{titleName(h.title)}」</small>}</b>
                            <em>Lv {h.lv} · {who(h.pi)} · {shownMapName(h.map, h.pi)}</em>
                          </span>
                          <span className="rpg-win-acts">
                            {mine ? <span className="rpg-win-tag">나 · 주간 명예 {h.wh}</span>
                              : mate ? <span className="rpg-win-tag">파티원</span>
                                : h.pty ? <span className="rpg-win-tag">다른 파티</span>
                                  : <button type="button" className="rpg-win-btn" disabled={full}
                                    onClick={() => act("party", { op: "invite", to: h.pi })}>초대</button>}
                            {!mine && <button type="button" className="rpg-win-btn" disabled={trades.busy || !!trades.trade || me.self.map !== "plaza" || h.map !== "plaza" || me.dvs >= 0 || h.dvs >= 0}
                              onClick={() => trades.request(names[h.pi])}>거래</button>}
                            {!mine && (h.dvs >= 0
                              ? <span className="rpg-win-tag">결투 중</span>
                              : <button type="button" className="rpg-win-btn duel" disabled={me.dvs >= 0} title={`주간 명예 ${h.wh} · 이기면 +${honorGain(h.wh)} · 지면 -${Math.min(myWeekHonor(me.self?.bag, nowMs), honorGain(myWeekHonor(me.self?.bag, nowMs)))}`}
                                onClick={() => act("duel", { op: "ask", to: h.pi })}>결투</button>)}
                            {!mine&&!mate&&!!me.pty&&!!h.pty&&mates.length===2&&me.party.filter(q=>q.pty===h.pty).length===2&&<button type="button" className="rpg-win-btn duel" disabled={me.dvs>=0||h.dvs>=0} onClick={()=>act('duel',{op:'ask',to:h.pi,size:2})}>2대2 결투</button>}
                            {!mine && names[h.pi] && (blockedNow(names[h.pi])
                              ? <button type="button" className="rpg-win-btn blocked" onClick={() => toggleBlock(names[h.pi])}>차단 풀기</button>
                              : <button type="button" className="rpg-win-btn" title="결투 신청 · 파티 초대 · 채팅을 받지 않습니다" onClick={() => toggleBlock(names[h.pi])}>차단</button>)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  {blockedList.length > 0 && (
                    <div className="rpg-stat-list rpg-block-list">
                      <p className="rpg-stat-rule">차단한 사람 {blockedList.length} / {BLOCK.max} · 결투 신청 · 파티 초대 · 채팅이 오지 않습니다.</p>
                      {blockedList.map((n) => (
                        <div key={n} className="rpg-win-row">
                          <span className="rpg-stat-name"><b>{n}</b> <small>차단됨</small></span>
                          <span className="rpg-win-acts"><button type="button" className="rpg-win-btn blocked" onClick={() => toggleBlock(n)}>차단 풀기</button></span>
                        </div>
                      ))}
                    </div>
                  )}
                  {me.pty > 0 && (
                    <div className="rpg-stat-foot">
                      <button type="button" className="btn-ghost" onClick={() => act("party", { op: "leave" })}>파티 나가기</button>
                    </div>
                  )}
                </div>
              </>
            );
          })()}
          {keysOpen && (() => {
            const kh = G.current.heroes[mySeat];
            const who = keyWhoOf(kh);
            const layout = keyLayout(binds, who, keysAll);
            const off = offCount(who);
            const bad = layout.flatMap((sec) => sec.rows).filter((r) => r.on && (r.conflict.length || r.empty)).length;
            return (
              <>
                <div className="rpg-menu-back" onClick={() => { if (!waitKey) setKeysOpen(false); }} />
                <div className="rpg-stat rpg-win rpg-keyset" role="dialog" aria-label="키 설정">
                  <div className="rpg-stat-head">
                    <b>키 설정</b>
                    <span>{bad ? `확인할 칸 ${bad}개` : "모두 정상"}</span>
                  </div>
                  <p className="rpg-key-guide">칸을 누른 뒤 쓸 키를 누릅니다. <kbd>Backspace</kbd> 비우기 · <kbd>Esc</kbd> 그만두기. 내 직업이 쓰는 키만 보입니다.</p>
                  <div className="rpg-key-scroll">
                    {layout.map((sec) => (
                      <section key={sec.id} className="rpg-key-sec">
                        <h4>{sec.name}</h4>
                        {sec.rows.map(({ a, on, label, note, conflict, empty }) => (
                          <div key={a.id} className={`rpg-key-row ${on ? "" : "off"} ${conflict.length ? "bad" : ""}`}>
                            <span className="rpg-key-name">
                              <b>{label}</b>
                              {note && <em>{note}</em>}
                              {conflict.length > 0 && <small className="warn">{conflict.join(" · ")}와 겹침</small>}
                              {empty && <small className="warn">키 없음</small>}
                              {!on && <small>이 직업은 쓰지 않음</small>}
                            </span>
                            {Array.from({ length: KEY_SLOTS }, (_, slot) => {
                              const wait = waitKey && waitKey.id === a.id && waitKey.slot === slot;
                              const code = binds[a.id][slot];
                              return (
                                <button key={slot} type="button" disabled={!on} className={`rpg-key-slot ${wait ? "wait" : ""} ${code ? "" : "empty"}`}
                                  aria-label={`${label} ${slot + 1}번 칸`}
                                  onClick={() => setWaitKey(wait ? null : { id: a.id, slot })}>
                                  {wait ? "키 입력…" : keyLabel(code) || "비어 있음"}
                                </button>
                              );
                            })}
                          </div>
                        ))}
                      </section>
                    ))}
                  </div>
                  <details className="rpg-key-more">
                    <summary>마우스 버튼 · 이동 방식 안내</summary>
                    <p>우클릭 · 휠 클릭 · 옆 버튼은 칸을 누른 뒤 그 버튼을 누릅니다. 좌클릭은 기다리는 칸 위에서 한 번 더 누릅니다. 휠 굴리기와 DPI 버튼은 넣을 수 없습니다.{mouseMoveOn ? " 마우스 이동 중에는 우클릭이 걷기에 쓰여 우클릭 칸은 쉽니다." : ""}</p>
                    <p>{mouseMoveOn
                      ? "지금은 마우스 이동입니다. 이동키는 꺼져 있고 오른쪽 클릭으로 걷습니다. ☰ 메뉴에서 키보드로 바꿉니다."
                      : "지금은 키보드 이동입니다. 마우스 이동은 ☰ 메뉴의 이동 방식에서 고릅니다."}</p>
                    <p>내 직업의 다른 행동에 있던 키는 그 칸에서 빠집니다. 이 기기에 저장됩니다. 쓰지 않는 직업의 키 설정은 지우지 않고 보관합니다.</p>
                  </details>
                  <div className="rpg-stat-foot">
                    {off > 0 && <button type="button" className="btn-ghost" onClick={() => setKeysAll((v) => !v)}>{keysAll ? "안 쓰는 키 숨기기" : `안 쓰는 키 ${off}개 보기`}</button>}
                    <button type="button" className="btn-ghost" onClick={() => { setWaitKey(null); setBinds(defaultKeys()); }}>기본값으로</button>
                    <button type="button" className="btn-main" onClick={() => { setWaitKey(null); setKeysOpen(false); }}>닫기</button>
                  </div>
                </div>
              </>
            );
          })()}
          {me && me.duelInv >= 0 && me.dvs < 0 && nowMs - duelAt > 1500 && (
            <div className={`rpg-invite duel ${me.inv >= 0 ? "second" : ""}`} role="alertdialog" aria-label="결투 신청">
              <span>{me.duelInvSize === 4 ? <><b>{me.party.find((h) => h.pi === me.duelInv)?.gname || "상대"}</b> 길드가</> : <><b>{names[me.duelInv] || "모험가"}</b>님이</>} {me.duelInvSize}대{me.duelInvSize} 결투를 신청했습니다
                {me.duelInvSize === 4 ? <small>한 명이 수락하면 맵을 투표하고 길드원 넷이 함께 들어갑니다</small> : <small>주간 명예 {(me.party.find((h) => h.pi === me.duelInv) || {}).wh ?? 0} · 이기면 +{honorGain((me.party.find((h) => h.pi === me.duelInv) || {}).wh)} · 지면 -{Math.min(myWeekHonor(me.self?.bag, nowMs), honorGain(myWeekHonor(me.self?.bag, nowMs)))}</small>}
              </span>
              <button type="button" className="btn-main" onClick={() => { setDuelAt(nowMs + 1000); act("duel", { op: "accept" }); }}>수락</button>
              <button type="button" className="btn-ghost" onClick={() => { setDuelAt(nowMs + 1000); act("duel", { op: "decline" }); }}>거절</button>
              {names[me.duelInv] && <button type="button" className="btn-ghost" title="이 사람의 결투 신청 · 파티 초대 · 채팅을 받지 않습니다" onClick={() => { setDuelAt(nowMs + 1000); act("duel", { op: "decline" }); if (!blockedNow(names[me.duelInv])) toggleBlock(names[me.duelInv]); }}>차단</button>}
            </div>
          )}
          {me && me.dvs < 0 && !me.duelVote && !guildOpen && <DuelRoomBar rooms={me.duelRooms} names={names} selfSeat={mySeat} second={me.duelInv >= 0 || me.inv >= 0} act={act} onOpen={() => { closeAll(); setGuildOpen("custom"); }} />}
          {me?.duelVote && (
            <section className="shop rpg-vote" role="dialog" aria-label="4대4 맵 투표">
              <header className="shop-top">
                <div className="shop-title"><b>맵 투표</b><span>{me.duelVote.list.length}/{me.duelVote.n}명 투표 · 표가 같으면 무작위</span></div>
                <span className="rpg-vote-t">{me.duelVote.t}초</span>
              </header>
              <div className="rpg-vote-list">
                {MAPS.arena.rings.map((R, k) => R.theme && (
                  <button key={k} type="button" className={me.duelVote.mine === k ? "on" : ""} aria-pressed={me.duelVote.mine === k} onClick={() => act("duel", { op: "vote", ring: k })}>
                    <img src={`/assets/game/rpg/arena/${R.theme}.webp`} alt="" />
                    <b>{R.name}</b><span>{me.duelVote.list.filter((v) => v === k).length}표</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {me && me.dvs >= 0 && (
            <div className="rpg-duelbar" role="status">
              <span className="rpg-duelbar-vs">{me.duelNow ? (me.duelNow.solo ? "연습" : `커스텀 ${me.duelSides.map((l) => l.length).join("대")}`) : `${me.duelSize}대${me.duelSize} 결투`}{me.duelRing && ` · ${me.duelRing}`}{!me.duelNow && " · "}<b>{me.duelNow ? "" : (me.duelSize === 4 && me.party.find((h) => h.pi === me.dvs)?.gname) || names[me.dvs] || "모험가"}</b></span>
              <span className="rpg-duelbar-t">
                {me.dph === 1 ? `${Math.ceil(Math.min(me.dtl, DUEL.ready))}초 뒤 시작` : me.dph === 2 && me.duelNow?.solo ? "시간 제한 없음" : me.dph === 2 ? (duelEndless(me.duelSize) ? `시간 제한 없음 · ${mmss(me.dtl)}` : `남은 시간 ${mmss(Math.ceil(me.dtl))}`) + (duelZoneK(me) < 1 ? " · 결투장이 좁아지는 중" : "") : "끝"}
              </span>
              <span className="rpg-duelbar-rule">{me.duelMax.pick ? (me.duelPick > 0 ? `원하는 물약 ${me.duelPick}개 사용 가능(물약 칸 · 가방)` : "원하는 물약 사용함") : "구매 물약 사용 불가"} · 응급 처치 사용 불가</span>
              <button type="button" className="btn-ghost" disabled={me.dph!==2||me.duelPotions<=0||me.self.hp>=me.self.max||me.self.down>0} onClick={()=>act('shop',{op:'puse',id:'heal_s'})}>회복 물약 (소) {me.duelPotions}/{me.duelMax.potions}</button>
              {me.dph !== 3 && <button type="button" className="btn-ghost" onClick={() => act("duel", { op: "giveup" })}>{me.duelNow?.solo ? "나가기" : "기권"}</button>}
              {me.duelSides && (
                <div className="rpg-duel-sides">
                  {me.duelSides.map((list, k) => list.length > 0 && (
                    <div key={k} className={`rpg-duel-side${k ? " foe" : ""}`} style={{ "--side": list[0]?.c }}>
                      <span className="rpg-duel-side-h">{k ? "상대 팀" : "우리 팀"}</span>
                      {list.map((o) => <span key={o.pi} className={`rpg-duel-mem${o.hp > 0 ? "" : " out"}`}><span>{names[o.pi] || "모험가"}</span><i><i style={{ width: `${o.hp * 100}%` }} /></i></span>)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          {me && me.dph === 1 && me.dtl <= DUEL.ready && <div className="rpg-duel-count" key={Math.ceil(me.dtl)}>{Math.ceil(me.dtl)}</div>}
          {/* 팀 결투 팀 색 정하기 — 네 색이 돌다 멈춘다(돌기는 CSS, 멈춘 색은 방장 · 서버가 정한 값) */}
          {me && me.dvs >= 0 && me.duelSize > 1 && me.duelColor >= 0 && me.dph === 1 && (
            <div className="rpg-duel-roll" role="status">
              <span className="rpg-duel-roll-h">팀 색 정하기</span>
              {[["우리 팀", me.duelColor, 0], ["상대 팀", me.duelFoeColor, 1]].map(([label, ci, k]) => {
                const spin = me.dtl > DUEL.ready || !(ci >= 0);
                return (
                  <span key={k} className="rpg-duel-roll-row">
                    <span className="rpg-duel-roll-l">{label}</span>
                    <span className={`rpg-duel-chip${spin ? " spin" : " land"}`} style={spin ? { animationDelay: `${-k * 0.17}s` } : { background: DUEL_COLORS[ci].c }}>
                      {spin ? "" : DUEL_COLORS[ci].name}
                    </span>
                  </span>
                );
              })}
            </div>
          )}
          {me && honorOpen && (() => {
            // 총 명예 — 서버 순위에 지금 서버에 있는 사람의 최신 명예를 덮어쓴다(서버 저장은 10초마다)
            const live = me.party.filter((h) => h.honor > 0).map((h) => ({ name: names[h.pi] || "", honor: h.honor, lv: h.lv, on: 1 }));
            const map = new Map((rank.list || []).map((r) => [r.name, { ...r }]));
            live.forEach((r) => { const o = map.get(r.name); map.set(r.name, o ? { ...o, honor: Math.max(o.honor, r.honor), lv: r.lv, on: 1 } : r); });
            const rows = [...map.values()].sort((a, b) => b.honor - a.honor).slice(0, 20);
            const myName = names[mySeat] || "";
            const myRank = rows.findIndex((r) => r.name === myName);
            // 주간 명예 — 장부 순위(30초마다 새로 셈)에 내 지금 값만 덮어쓴다
            const wk = rank.week, myWeek = myWeekHonor(me.self?.bag, nowMs);
            const wrows = (wk?.top || []).map((r) => (r.name === myName ? { ...r, n: Math.max(r.n, myWeek) } : r));
            if (myWeek >= HONOR_WEEK.min && !wrows.some((r) => r.name === myName)) wrows.push({ name: myName, n: myWeek, lv: me.lv, at: Infinity });
            wrows.sort((a, b) => b.n - a.n);
            const wRank = wrows.findIndex((r) => r.name === myName);
            const reset = wk?.reset ? `${new Date(wk.reset).toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "short", timeZone: "Asia/Seoul" })} 0시` : "";
            const won = (n) => Number(n).toLocaleString("ko-KR");
            const row = (r, i, v) => (
              <div key={r.name} className={`rpg-rank-row ${r.name === myName ? "on" : ""}`}>
                <span className={`rpg-rank-no ${i < 3 ? "top" : ""}`}>{i + 1}</span>
                <span className="rpg-stat-name"><b>{r.name}</b><em>Lv {r.lv}{r.on ? " · 지금 접속" : ""}</em></span>
                <span className="rpg-rank-v">{won(v)}</span>
              </div>
            );
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setHonorOpen(false)} />
                <div className="rpg-stat rpg-win rpg-honor" role="dialog" aria-label="명예 순위">
                  <div className="rpg-stat-head">
                    <b>명예 순위</b>
                    <span>총 명예 <em>{won(me.honor)}</em> · 주간 명예 <em>{won(myWeek)}</em></span>
                  </div>
                  <Tabs tabs={[["week", "주간 명예", wRank >= 0 ? `${wRank + 1}위` : "미참여"], ["total", "총 명예", myRank >= 0 ? `${myRank + 1}위` : undefined]]} on={honorTab} set={setHonorTab} />
                  {honorTab === "week" ? (
                    <>
                      <p className="rpg-stat-rule">
                        결투에서 이기면 상대 주간 명예의 {Math.round(DUEL.honorRate * 100)}% + {DUEL.honorBase} 만큼 얻고 지면 그만큼 잃습니다. 1 이상이면 순위에 듭니다. {reset ? `${reset}에` : "매주 월요일 0시에"} 0이 되고 총 명예는 그대로 남습니다.
                        지난주 1 · 2 · 3등은 오닉스 {HONOR_WEEK.reward.join(" · ")}개를 여기서 받습니다. 다음 월요일 0시까지 받지 않으면 사라집니다.
                      </p>
                      {!!wk?.last?.length && (
                        <div className="rpg-honor-last">
                          <span className="rpg-honor-cap">지난주 순위{wk.fixed ? "" : " · 정산 중"}</span>
                          {wk.last.map((r) => (
                            <span key={r.name} className={r.name === myName ? "on" : ""}>{r.rank}위 <b>{r.name}</b> {won(r.n)} · 오닉스 {HONOR_WEEK.reward[r.rank - 1]}</span>
                          ))}
                          {wk.fixed && honorWeekReward(wk.me?.prev) > 0 && !wk.me.got && room?.viaServer && (
                            <button type="button" className="btn-main" disabled={rank.busy} onClick={claimHonor}>{wk.me.prev}위 보상 받기 · 오닉스 {honorWeekReward(wk.me.prev)}개</button>
                          )}
                          {rank.note && <span className="rpg-stat-warn">{rank.note}</span>}
                          {wk.me?.got > 0 && <span className="on">지난주 {wk.me.prev}위 보상으로 오닉스 {wk.me.got}개를 받았습니다.</span>}
                        </div>
                      )}
                      <div className="rpg-stat-list">
                        {wrows.slice(0, HONOR_WEEK.show).map((r, i) => row(r, i, r.n))}
                        {!wrows.length && <p className="rpg-stat-rule">{rank.busy ? "불러오는 중…" : "이번 주 아직 주간 명예를 얻은 사람이 없습니다."}</p>}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="rpg-stat-rule">
                        주간 명예로 얻은 명예를 모두 더한 기록입니다. 져도 줄지 않고 주마다 초기화되지 않습니다. 위 20명까지 보입니다.
                      </p>
                      <div className="rpg-stat-list">
                        {rows.map((r, i) => row(r, i, r.honor))}
                        {!rows.length && <p className="rpg-stat-rule">{rank.busy ? "불러오는 중…" : "아직 명예를 얻은 사람이 없습니다."}</p>}
                      </div>
                    </>
                  )}
                  <div className="rpg-stat-foot">
                    <button type="button" className="btn-ghost" disabled={rank.busy} onClick={() => loadRank()}>{rank.busy ? "불러오는 중…" : "새로 고침"}</button>
                    {rank.err && <span className="rpg-stat-warn">서버 순위를 못 읽었습니다 — 지금 서버 사람만 보입니다.</span>}
                  </div>
                </div>
              </>
            );
          })()}
          {me && giftOpen && (
            <>
              <div className="rpg-menu-back" onClick={() => setGiftOpen(null)} />
              <div className="rpg-stat rpg-win rpg-gift" role="dialog" aria-label="업데이트 안내">
                <div className="rpg-stat-head">
                  <b>업데이트 안내</b>
                  <span>{UPDATES.find((u) => u.id === giftOpen.notes[0])?.date}</span>
                </div>
                {giftOpen.gift && <div className="rpg-gift-box">
                  <b>선물이 가방에 들어왔습니다</b>
                  <span>{[...Object.entries(GIFT.potions).map(([id, n]) => `${POTION_BY_ID[id].name} ${n}개`),
                    ...Object.entries(GIFT.mats).map(([id, n]) => `${MAT_BY_ID[id].name} ${n}개`)].join(" · ")}</span>
                </div>}
                <ul className="rpg-gift-list">
                  {UPDATES.filter((u) => giftOpen.notes.includes(u.id)).flatMap((u) => u.items).map((t) => <li key={t}>{t}</li>)}
                </ul>
                <div className="rpg-stat-foot">
                  <button type="button" className="btn-main" onClick={() => setGiftOpen(null)}>확인</button>
                  <button type="button" className="btn-ghost" onClick={() => { setGiftOpen(null); closeAll(); setBagOpen(true); }}>가방 열기</button>
                </div>
              </div>
            </>
          )}
          {me && eventOpen && (() => {
            // 산타 보스(크리스마스 이벤트) — 떠 있으면 남은 시간, 아니면 다음 출현까지(santaBoss.js 출현 칸)
            const w = me.wb, sa = w?.active?.id === "santa" ? w.active : null;
            const santa = { on: sa?.phase === "fight", busy: !!w?.active && !(sa?.phase === "fight"), other: !!w?.active && !sa, left: sa ? sa.expires - w.clock : 0, next: santaNextAt(w?.clock || Date.now()) - (w?.clock || Date.now()) };
            return <WinterEventPanel onClose={() => setEventOpen(false)} onFishing={fishing ? () => {
              closeAll(); clearDirs(); act("train", { op: "iceFishing" });
            } : null} santa={santa} onSanta={() => { closeAll(); clearDirs(); act("wb", { op: "enter", santa: 1 }); }}
              wallet={{ onyx: oxOf(me.self?.bag), socks: me.self?.bag?.xs || 0, xm: me.self?.bag?.xm, admin: me.admin }}
              gifts={{ left: me.gifts ? me.gifts.n : null, next: giftNextAt(Date.now()) - Date.now(), ...giftView(me.self?.bag) }}
              bag={me.self?.bag} coins={me.coins} onXmas={(req) => act("train", { op: "xmas", ...req })}
              onSummon={(pay) => act("wb", { op: "santaSummon", pay })} />;
          })()}
          {fishing && me?.self.map === ICE_FISHING_MAP.id && <>
            <IceFishingHud state={fishView} dispatch={dispatchFishing} getTime={getFishingTime} touch={touch}
              shopOpen={fishingShop}
              onLeave={() => { dispatchFishing({ type: "cancel" }); act("train", { op: "iceFishing", leave: true }); }} />
            {fishingShop && <IceFishingPanel state={fishView} dispatch={fishingDo} onClose={() => setFishingShop(false)}
              wallet={{ coins: me.coins, onyx: oxOf(me.self?.bag), socks: me.self?.bag?.xs || 0, admin: me.admin }}
              bag={me.self?.bag} titles={me.titles} hero={me.self} onXmas={(req) => act("train", { op: "xmas", ...req })} />}
            {fishingCatch && !fishingShop && <IceFishingCatch item={fishingCatch} onDone={endFishingCatch} />}
          </>}
          {me && reqOpen && REQ_BY_NPC[reqOpen] && (() => {
            const npc = REQ_BY_NPC[reqOpen];
            const list = REQUESTS[npc.id];
            const cur = me.self.reqs[npc.id];
            const curQ = cur && list[cur.i];
            const master = npc.id === "questmaster";
            const guideOne = master && (guide.at === "master" || guide.at === "report");   // 안내 중에는 사냥터 탭 · 일일 의뢰를 접어 받을 의뢰만 보인다
            const open = master ? list.map((q,i)=>({q,i})).filter(({q})=>q.area===(guideOne ? QUEST_AREAS[0].id : questArea)) : list.map((q, i) => ({ q, i })).filter(({ q }) => me.lv >= q.lv).slice(-REQ_SHOW).reverse();
            const next = list.find((q) => me.lv < q.lv);
            const why = curQ ? whyReqDone(me.self, npc.id) : [];
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setReqOpen(null)} />
                <div className={`rpg-stat rpg-win ${master ? "quest-master" : ""}`} role="dialog" aria-label={npc.name}>
                  <div className="rpg-stat-head">
                    <b>{npc.name}</b>
                    <span>끝낸 의뢰 <em>{me.rec.req || 0}</em></span>
                    <button type="button" className="rpg-win-btn ghost" onClick={() => setReqOpen(null)}>닫기</button>
                  </div>
                  <p className="rpg-stat-rule">{npc.line} {master ? "사냥터 시작 레벨부터 수락 가능합니다. 권장 레벨 상한을 넘기면 상한 레벨 기준 경험치의 " + QUEST_MASTER.lowAreaXp * 100 + "%를 받습니다." : ""} 의뢰는 한 사람에게 하나씩 맡깁니다. 끝낸 의뢰는 다시 받을 수 있습니다. 어디서든 받고 끝낼 수 있습니다.</p>
                  {master && guide.at === "master" && <GuideTip>{cur ? "보스 의뢰는 아직 어려워. 「포기」를 누르고 다른 의뢰를 받자." : `「${reqTitle(list[GUIDE.quest])}」 의뢰의 받기를 눌러 봐.`}</GuideTip>}
                  {master && guide.at === "report" && <GuideTip>「완료」를 누르면 보상이 들어와.</GuideTip>}
                  {master && !guideOne && <div className="quest-area-tabs" role="tablist" aria-label="사냥터">
                    {QUEST_AREAS.map(a=><button type="button" role="tab" aria-selected={questArea===a.id} aria-controls="quest-area-panel" id={`quest-tab-${a.id}`} tabIndex={questArea===a.id?0:-1} onKeyDown={e=>{
                      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                      if (!step && e.key !== "Home" && e.key !== "End") return;
                      e.preventDefault();
                      const index = e.key === "Home" ? 0 : e.key === "End" ? QUEST_AREAS.length-1 : (QUEST_AREAS.indexOf(a)+step+QUEST_AREAS.length)%QUEST_AREAS.length;
                      setQuestArea(QUEST_AREAS[index].id);
                      document.getElementById(`quest-tab-${QUEST_AREAS[index].id}`)?.focus();
                    }} key={a.id} className="rpg-win-btn" onClick={()=>setQuestArea(a.id)}>{a.name} · {a.lv[0]}~{a.lv[1]}{me.lv<a.lv[0]?" 🔒":""}</button>)}
                  </div>}
                  {master && !guideOne && <div className="rpg-stat-list ox-daily"><OxDailyRows bag={me.self.bag} act={act} /></div>}
                  <div className="rpg-stat-list" id={master ? "quest-area-panel" : undefined} role={master ? "tabpanel" : undefined} aria-labelledby={master ? `quest-tab-${questArea}` : undefined}>
                    {curQ && (
                      <div className="rpg-win-row on">
                        <span className="rpg-stat-name">
                          <b>맡은 의뢰 · {reqTitle(curQ)}</b>
                          <em>{reqProg(curQ, cur, me.self)} · 보상 {reqPay(curQ, me.lv, cur.coinOnly??(me.lv>curQ.lv))}{why.length ? ` · ${why.join(" · ")}` : ""}</em>
                        </span>
                        <span className="rpg-win-acts">
                          <button type="button" className={`rpg-win-btn${guideHot(master && guide.at === "report")}`} disabled={why.length > 0}
                            onClick={() => act("req", { op: "done", npc: npc.id })}>완료</button>
                          <button type="button" className={`rpg-win-btn ghost${guideHot(master && guide.at === "master")}`} onClick={() => act("req", { op: "drop", npc: npc.id })}>포기</button>
                        </span>
                      </div>
                    )}
                    {open.map(({ q, i }) => (
                      <div key={i} className={`rpg-win-row ${cur ? "locked" : ""}`}>
                        <span className="rpg-stat-name"><b>{reqTitle(q)}</b><em>{q.lv}레벨부터 · 보상 {reqPay(q, me.lv)}{q.area && me.lv>q.maxLv && me.lv<LV_MAX ? ` · 경험치 ${QUEST_MASTER.lowAreaXp * 100}% 적용` : ""}</em></span>
                        {cur && cur.i === i
                          ? <span className="rpg-win-tag">맡음</span>
                          : <button type="button" className={`rpg-win-btn${guideHot(master && guide.at === "master" && i === GUIDE.quest && !cur)}`} disabled={!!cur || me.lv < q.lv} onClick={() => act("req", { op: "take", npc: npc.id, i })}>받기</button>}
                      </div>
                    ))}
                    {!open.length && <p className="rpg-stat-rule">{list[0].lv}레벨부터 의뢰를 받을 수 있습니다.</p>}
                  </div>
                  {!master && next && <p className="rpg-stat-rule">다음 의뢰는 {next.lv}레벨에 열립니다.</p>}
                </div>
              </>
            );
          })()}
          {me && dgOpen && (
            <>
              <div className="rpg-menu-back" onClick={() => setDgOpen(false)} />
              <DungeonPanel me={me} names={names} act={act} onClose={() => setDgOpen(false)} />
            </>
          )}
          {me && me.run && (() => {
            const r = me.run, d = DG_BY_ID[r.id];
            const left = Math.max(0, Math.ceil(r.t));
            const step = r.phase === "clear" ? "완료" : r.phase === "fail" ? "실패"
              : r.phase === "boss" ? "보스" : r.wave > 0 ? `무리 ${r.wave}/${d.waves.length}` : "준비";
            return (
              <div className="rpg-dg">
                <div className="rpg-dg-top">
                  <b>{d.name}</b>
                  <span>{step}</span>
                  <span className={`rpg-dg-time ${left <= 30 && r.phase !== "clear" ? "low" : ""}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>
                  <button type="button" className="rpg-win-btn" onClick={() => act("dg", { op: "leave" })}>나가기</button>
                </div>
                {d.reward.rune && r.phase !== "clear" && r.phase !== "fail" && <p className="rpg-dg-end">자동 회복이 없고 룬 던전용 체력의 물약만 쓸 수 있습니다</p>}
                {r.boss && (
                  <BossHealthBar key={r.boss.id} {...r.boss} {...bossBarRefs}/>
                )}
                {(r.phase === "clear" || r.phase === "fail") && (
                  <p className="rpg-dg-end">{Math.ceil(r.end)}초 뒤 광장으로 돌아갑니다</p>
                )}
              </div>
            );
          })()}
          {me && me.map === "race" && me.race && me.race.me && (() => {
            const R = me.race, mi = R.me, ready = R.ph === "ready", end = R.ph === "end" || !!mi.fin;
            const step = ready ? `${Math.max(1, Math.ceil(R.t))}초 뒤 출발` : R.ph === "run" && !mi.fin ? `${R.rank}위 / ${R.go}명` : mi.fin ? `${mi.pl}등 · ${mi.fin.toFixed(2)}초` : "끝";
            const goSet = (on) => { if (on || raceGoRef.current) { raceGoRef.current = on; act("rgo", on); } };   // 누를 때는 늘 보내고 · 뗄 때는 한 번만
            return (
              <>
                <div className="rpg-dg race-hud">
                  <div className="rpg-dg-top">
                    <b>몹 레이스</b>
                    <span>{step}</span>
                    {R.ph === "run" && <span className={`rpg-dg-time ${R.t <= 10 ? "low" : ""}`}>{Math.ceil(R.t)}초</span>}
                    {!mi.fin && <button type="button" className="rpg-win-btn" onClick={() => act("race", { op: "quit" })}>포기</button>}
                  </div>
                  <div className="race-track" aria-hidden="true">
                    {R.list.filter((q) => !q.out).map((q) => <i key={q.pi} className={q.pi === mySeat ? "me" : ""} style={{ left: `${q.k * 100}%` }} />)}
                  </div>
                  <div className={`race-st ${mi.tired ? "tired" : ""}`} role="meter" aria-label="체력" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((mi.st / mi.max) * 100)}>
                    <span>{mi.tired ? "지침" : "체력"}</span><i><s style={{ width: `${Math.max(0, Math.min(1, mi.st / mi.max)) * 100}%` }} /></i>
                  </div>
                  {!end && (
                    <div className="race-item">
                      <span>아이템</span>
                      <b className={mi.it ? "" : "off"}>{mi.it ? RACE_ITEMS[mi.it] : "없음"}</b>
                      {mi.bt > 0 && <em>부스터</em>}{mi.sh > 0 && <em>방패</em>}{mi.sl > 0 && <em className="bad">미끄덩</em>}
                      <button type="button" className="rpg-win-btn" disabled={!mi.it || R.ph !== "run"} onClick={() => act("race", { op: "item" })}>
                        쓰기{!touch && keyOf(binds, "fire") && <kbd>{keyOf(binds, "fire")}</kbd>}
                      </button>
                    </div>
                  )}
                  {end && <p className="rpg-dg-end">곧 광장으로 돌아갑니다</p>}
                </div>
                {!end && (
                  <button type="button" className={`race-go ${mi.sp ? "on" : ""} ${mi.tired ? "tired" : ""}`} disabled={ready}
                    onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture?.(e.pointerId); goSet(true); }}
                    onPointerUp={() => goSet(false)} onPointerCancel={() => goSet(false)} onLostPointerCapture={() => goSet(false)}
                    onContextMenu={(e) => e.preventDefault()}>
                    <b>{mi.tired ? "지침" : "질주"}</b><small>{touch ? "누르고 있기 · 조이스틱 → 질주 ↑↓ 조향" : "누르고 있기 · → 질주 ↑↓ 조향"}</small>
                  </button>
                )}
              </>
            );
          })()}
          {me && me.arun && (() => {
            const r = me.arun, left = Math.max(0, Math.ceil(r.t));
            const step = r.phase === "fail" ? `도전 끝 · ${r.best}층` : r.phase === "pick" ? "카드 고르는 중" : r.phase === "next" ? `${Math.ceil(r.end)}초 뒤 ${r.f + 1}층` : `${r.f}층`;
            return (
              <div className="rpg-dg abyss-hud">
                <div className="rpg-dg-top">
                  <b>심연의 탑</b>
                  <span>{step}</span>
                  {r.phase === "go" && <span className={`rpg-dg-time ${left <= 15 ? "low" : ""}`}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span>}
                  {me.ac && me.ac.sh > 0 && <span className="ac-sh">보호막 {me.ac.sh.toLocaleString("ko-KR")}</span>}
                  {me.ac && <button type="button" className="rpg-win-btn ac-chip" aria-pressed={acMine} onClick={() => setAcMine(!acMine)}>카드 {Object.keys(me.ac.c).length}</button>}
                  <button type="button" className="rpg-win-btn" onClick={() => act("abyss", { op: "leave" })}>나가기</button>
                </div>
                {r.boss && <BossHealthBar key={r.boss.id} {...r.boss} {...bossBarRefs}/>}
                {r.phase === "fail" && <p className="rpg-dg-end">{Math.ceil(r.end)}초 뒤 광장으로 돌아갑니다</p>}
              </div>
            );
          })()}
          {me && me.inv >= 0 && nowMs - answeredAt > 1500 && (
            <div className="rpg-invite" role="alertdialog" aria-label="파티 초대">
              <span><b>{names[me.inv] || "모험가"}</b>님이 파티에 초대했습니다</span>
              <button type="button" className="btn-main" onClick={() => { setAnsweredAt(nowMs + 1000); act("party", { op: "accept" }); }}>수락</button>
              <button type="button" className="btn-ghost" onClick={() => { setAnsweredAt(nowMs + 1000); act("party", { op: "decline" }); }}>거절</button>
            </div>
          )}
          {me && shopOpen && (
            <ShopPanel shop={shopOpen} h={me.self} send={sendShop} note={note} onClose={() => setShopOpen(null)} />
          )}
          {loot && <LootPanel loot={loot} onClose={() => setLoot(null)} />}
          {me && bagOpen && (
            <BagPanel h={me.self} send={sendShop} note={note} tab0={bagTab} book0={bookPick} onXmas={(req) => act("train", { op: "xmas", ...req })} onClose={() => { setBagOpen(false); setBagTab("weapon"); setBookPick(null); }}
              myName={selfName.current} onRename={room && room.viaServer && acctRef.current && !TEST_MODE ? renameChar : null} />
          )}
          {me && questOpen && (
            <>
              <div className="rpg-menu-back" onClick={() => setQuestOpen(false)} />
              <div className="rpg-stat rpg-win" role="dialog" aria-label="의뢰 · 퀘스트">
                <div className="rpg-stat-head">
                  <b>의뢰 · 퀘스트</b>
                  <span>끝낸 의뢰 <em>{me.rec.req || 0}</em></span>
                </div>
                <p className="rpg-stat-rule">처음 한 번은 의뢰인에게 말을 걸어 받습니다. 그 뒤로는 여기서 받고 · 끝내고 · 포기할 수 있습니다.</p>
                {guide.at === "report" && <GuideTip>퀘스트 마스터 줄의 「완료」를 눌러 봐.</GuideTip>}
                {me.story && guide.at !== "report" && <StoryCard st={me.story} onGo={() => { setQuestOpen(false); act("story", { op: "go" }); }} />}
                <div className="rpg-stat-list">
                  {guide.at !== "report" && <OxDailyRows bag={me.self.bag} act={act} />}
                  <div className={`rpg-win-row ${me.quest.on ? "on" : ""}`}>
                    <span className="rpg-stat-name">
                      <b>사냥꾼 · {QUEST.name}</b>
                      <em>{me.quest.on ? `토끼 ${me.quest.n}/${QUEST.need} · 다 잡으면 저절로 끝납니다`
                        : metNpc(me.self, QUEST_NPC) ? `토끼 ${QUEST.need}마리 · 보상 ${me.lv>QUEST.lv?"코인만 · ":`경험치 ${QUEST.xp} · `} ${QUEST.coin}코인`
                          : "처음에는 토끼 사냥터의 사냥꾼에게 말을 걸어 받습니다"}</em>
                    </span>
                    {me.quest.on
                      ? <button type="button" className="rpg-win-btn ghost" onClick={() => act("quest", "drop")}>포기</button>
                      : metNpc(me.self, QUEST_NPC) ? <button type="button" className="rpg-win-btn" onClick={() => act("quest", "take")}>받기</button>
                        : <span className="rpg-win-tag">말 걸기 전</span>}
                  </div>
                  {REQ_NPCS.map((npc) => {
                    const r = me.self.reqs[npc.id];
                    const q = r && REQUESTS[npc.id][r.i];
                    const done = q && !whyReqDone(me.self, npc.id).length;
                    const met = metNpc(me.self, npc.id);
                    return (
                      <div key={npc.id} className={`rpg-win-row ${q ? "on" : ""}`}>
                        <span className="rpg-stat-name">
                          <b>{npc.name}{q ? ` · ${reqTitle(q)}` : ""}</b>
                          <em>{q ? `${reqProg(q, r, me.self)}${done ? " · 완료할 수 있습니다" : ""}` : met ? "맡은 의뢰가 없습니다" : "처음에는 광장에서 말을 걸어 받습니다"}</em>
                        </span>
                        <span className="rpg-win-acts">
                          {done && <button type="button" className={`rpg-win-btn${guideHot(guide.at === "report" && npc.id === "questmaster")}`} onClick={() => act("req", { op: "done", npc: npc.id })}>완료</button>}
                          {met
                            ? <button type="button" className={`rpg-win-btn ghost${guideHot(guide.at === "master" && npc.id === "questmaster")}`} onClick={() => { setQuestOpen(false); setReqOpen(npc.id); }}>{q ? "보기" : "의뢰 고르기"}</button>
                            : <span className="rpg-win-tag">말 걸기 전</span>}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div className="hud hud-right">
            {hud2 && me && (   /* 재화 — 사용자 지정(11월 27일): 소리 단추 왼쪽 흰 상자, 오닉스 다음 코인(코인이 오른쪽 끝) */
              <span className="hud2-wallet">
                <span className="hud2-money ox" title={ONYX.name}><OnyxIcon />{me.admin ? "무제한" : oxOf(me.self?.bag).toLocaleString("ko-KR")}</span>
                <span className="hud2-money" title="코인"><Coin />{me.admin ? "무제한" : Number(me.coins || 0).toLocaleString("ko-KR")}</span>
              </span>
            )}
            <button className="sbtn sbtn-img" onClick={toggleMute} title="소리" style={{ opacity: mute ? 0.65 : 1 }}>
              <img src={mute ? "/assets/ui/sound-off.webp" : "/assets/ui/sound-on.webp"} alt="" />
            </button>
            <button className="sbtn" onClick={onLeave} title="RPG에서 나가기"><HomeIcon /></button>
          </div>

          {toast && <div className={`rpg-toast${toast.msg ? " msg" : ""}`} key={toast.at}>{toast.name}</div>}
          {mapLoad && (
            <div className={`rpg-load${mapLoad.out ? " out" : ""}`} role="status" aria-live="polite"
              onPointerDown={(e) => e.stopPropagation()} onContextMenu={(e) => e.preventDefault()}>
              <img className="rpg-load-art" src={loadArt(mapLoad.scene)} alt="" draggable={false} onLoad={(e) => e.currentTarget.classList.add("on")} />
              <i className="rpg-load-veil" />
              <span className="rpg-load-brand">네 갈래 방어선</span>
              <div className="rpg-load-box">
                <span className="rpg-load-tag">{mapLoad.tag}</span>
                <b className="rpg-load-name">{mapLoad.name}</b>
                <div className="rpg-load-prog">
                  <i className="rpg-load-bar"><i style={{ width: `${Math.round(mapLoad.p * 100)}%` }} /></i>
                  <span className="rpg-load-pct">{mapLoad.p >= 1 ? "들어갑니다" : `${Math.round(mapLoad.p * 100)}%`}</span>
                </div>
                <p className="rpg-load-tip"><em>팁</em>{mapLoad.tip}</p>
              </div>
            </div>
          )}

          {guide.view && !guide.talk && (
            <GuideCard view={guide.view} at={guide.at} onAsk={() => guide.ask("ask")} onQuit={() => guide.ask("quit")} onEnd={guide.finish}
              onOpen={(w) => { closeAll(); if (w === "stat") { setStatTab("stat"); setStatOpen(true); } else setQuestOpen(true); }} />
          )}
          {guide.talk && <GuideTalk key={guide.talk.key} seq={guide.talk.seq} myName={selfName.current} onEnd={guide.end} />}

          {me?.near?.village && !villageOpen && !eqOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.near.name}</span>
              <span className="rpg-talk-line">{me.near.intro}</span>
              <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.story?.targets?.includes(me.near.id) ? "이야기 진행" : me.near.sight ? "살펴보기" : "이야기 듣기"}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
              {me.eqSpot?.npc === me.near.id && <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setEqOpen(me.eqSpot.id); }}>다른 것 묻기</button>}
              {me.iqSpot?.npc === me.near.id && <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setIqOpen(me.iqSpot.id); }}>{me.iqSpot.line[1]}</button>}
              {me.wqSpot?.npc === me.near.id && <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setWqOpen(me.wqSpot.id); }}>{me.wqSpot.line[1]}</button>}
              {me.lqSpot?.npc === me.near.id && <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setLqOpen(me.lqSpot.id); }}>{me.lqSpot.line[1]}</button>}
              {me.kqSpot?.npc === me.near.id && <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setKqOpen(me.kqSpot.id); }}>{me.kqSpot.line[1]}</button>}
              {me.rtNpc?.filter((s) => s.npc === me.near.id).map((s) => <button key={s.id} type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setRtOpen(s.id); }}>{s.btn}</button>)}
              {me.dqSpot?.npc === me.near.id && <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => { closeAll(); setDqOpen(me.dqSpot.id); }}>{me.dqSpot.btn}</button>}
            </div>
          )}
          {me?.eqSpot && !me.eqSpot.npc && !me.near && !eqOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.eqSpot.name}</span>
              <span className="rpg-talk-line">{me.eqSpot.line[0]}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.eqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.iqSpot && !me.iqSpot.npc && !me.near && !iqOpen && !me.iqv?.tr && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.iqSpot.name}</span>
              <span className="rpg-talk-line">{me.iqSpot.line[0]}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.iqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.wqSpot && !me.wqSpot.npc && !me.near && !wqOpen && !me.wqv?.tr && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.wqSpot.name}</span>
              <span className="rpg-talk-line">{me.wqSpot.line[0]}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.wqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.wmqSpot && !me.near && !wmqOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.wmqSpot.name}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.wmqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {(() => { const w = !wmOpen && waHud(waView(me)); return w && (   // Weapon Master 008 각성 시험 — 무기 · 할 일 · 진행
            <div className="eq-hud nq-hud wa-hud" role="status" aria-live="polite">
              <b>{w.title}</b><span>{w.goal}</span>{w.prog && <span>{w.prog}</span>}
              {w.how && <span className="wa-how">{w.how}</span>}
              {!touch && w.how && <span className="wa-keys">{`기술 ${WM_KEYS.map((k) => keyOf(binds, k)).filter(Boolean).join(" · ")} · 평타 ${keyOf(binds, "fire") || "없음"}`}</span>}{/* 12월 19일 — 시험 중 키 칸을 숨기니 키는 여기서 본다 */}
            </div>); })()}
          {me?.lqSpot && !me.lqSpot.npc && !me.near && !lqOpen && !me.lqv?.tr && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.lqSpot.name}</span>
              <span className="rpg-talk-line">{me.lqSpot.line[0]}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.lqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.kqSpot && !me.kqSpot.npc && !me.near && !kqOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.kqSpot.name}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.kqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.sxSpot && !me.near && !sxOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.sxSpot.name}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.sxSpot.btn}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.sxMap && (() => { const [title, goal] = SX_ACTS[me.sxMap], a = me.sxqv?.a;   // 총사 2차 각성 시험 — 제목 · 할 일 · 진행
            const line = !a ? "" : a.done ? "합격 — 작전실로" : me.sxMap === "sx_range" ? `${goal[a.k]} · ${a.k === 1 ? `${a.n}/${SX_RANGE.move.n}` : a.k === 0 ? `${a.n}/${SX_RANGE.zero.length}` : a.k === 2 ? `${a.n}/${SX_RANGE.weak.need}` : ""}`
              : me.sxMap === "sx_yard" ? (a.wait > 0 ? `시작까지 ${Math.ceil(a.wait)}초` : `${a.k + 1}/${SX_YARD.waves.length}차 · 남은 시간 ${Math.ceil(a.t)}초`)
              : me.sxMap === "sx_comms" ? (a.bomb > 0 ? `폭파까지 ${Math.ceil(a.bomb)}초 — 탈출구로` : `통신 장치 ${3 - a.n}/3`)
              : `그레이브 체력 ${a.hp}%${a.kz === 1 ? " · 무전 수신" : a.kz === 2 ? ` · 킬 존 조준 ${Math.ceil(a.kzT)}초` : a.kz === 3 ? " · 마무리" : ""}`;
            return (
            <div className="eq-hud nq-hud lq-hud" role="status" aria-live="polite">
              <b>{title}</b>
              <span>{Array.isArray(goal) ? goal.join(" · ") : goal}</span>
              {line && <span>{line}</span>}
              {me.sxMap === "sx_arena" && a && !a.done && <span className="eq-meter nq-bar"><i style={{ width: `${a.hp}%` }} /></span>}
            </div>); })()}
          {me?.rtSpot && !me.near && !rtOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.rtSpot.name}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.rtSpot.btn}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.rtMap && <RouteQuestHud h={G.current.heroes[mySeat]} keyOf={(a) => (touch || !a ? "" : keyOf(binds, a))} onHint={() => act("rt", { op: "hint" })} />}
          {me?.dqSpot && !me.dqSpot.npc && !me.near && !dqOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.dqSpot.name}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.dqSpot.btn}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.dqMap && (() => { const [title, goal] = DQ_ACTS[me.dqMap], a = me.dqv?.a;   // 무희 010 · 011 막 — 제목 · 할 일 · 진행
            const got = a ? (a.v || []).filter(Boolean).length : 0;
            return (
            <div className="eq-hud nq-hud lq-hud" role="status" aria-live="polite">
              <b>{title}</b>
              <span>{goal}</span>
              {a && (a.done ? <span>통과 — 오른쪽 문으로</span> : a.v && a.v.length > 0 && <span>{`진행 ${got}/${a.v.length}`}</span>)}
            </div>); })()}
          {me?.kqv?.tr && (() => { const t = me.kqv.tr, A = KQ_TRIAL.acts[t.i];   // Kitsune 009 청월의 제단 — 막 · 불씨 · 할 일
            return (
            <div className="eq-hud nq-hud lq-hud" role="status" aria-live="polite">
              <b>{`${t.i + 1}막 · ${A.name}`}</b>
              <span>불씨 <span className="lq-hp">{"●".repeat(Math.max(0, t.life))}{"○".repeat(Math.max(0, KQ_TRIAL.life - t.life))}</span></span>
              <span>{KQ_LINES.acts[t.i].split(". ").slice(1).join(". ")}{t.open > 0 ? " — 지금 친다" : ""}</span>
            </div>); })()}
          {me?.lqv?.tr && (() => { const t = me.lqv.tr, E = LQ_ESCAPE; const k = !touch && keyOf(binds, "use5") && <kbd>{keyOf(binds, "use5")}</kbd>;   // Leviathan 007 붕괴 탈출 — 시험 체력 · 구간 · 임시 수압 · R
            const part = ["붕괴 수로", "상어 통로", "고래 수역", "마지막 수문"][t.cp];
            return (
            <div className="eq-hud nq-hud lq-hud" role="status" aria-live="polite">
              <b>{part}</b>
              <span>시험 체력 <span className="lq-hp">{"●".repeat(Math.max(0, t.hp))}{"○".repeat(Math.max(0, E.hp - t.hp))}</span></span>
              {t.cp === 3 && <><span className="nq-hp"><span>수압 {t.pr}/{E.press}</span><span className="eq-meter nq-bar"><i style={{ width: `${t.pr}%` }} /></span></span>
                <span className="nq-keys"><button type="button" className="btn-ghost" disabled={t.rt >= 0 || t.pr < E.cost} onClick={() => act("lq", { op: "skill", s: "R" })}>R · 고래의 도약{k}</button></span></>}
            </div>); })()}
          {bwIntroOn() && <button type="button" className="btn-ghost lq-skip" onClick={() => stopBwIntro(sfx.play, sfx.musicTo)}>장면 넘기기</button>}
          {me?.lqv?.sc && ["sight", "release"].includes(me.lqv.sc.k) && <button type="button" className="btn-ghost lq-skip" onClick={() => act("lq", { op: "skip" })}>장면 넘기기</button>}
          {me?.lqv?.sc?.k === "sight" && me.lqv.sc.t > 4.5 && <div className="rpg-toast" role="status">관측 대상 007</div>}
          {me?.wqv?.tr && (() => { const t = me.wqv.tr, T = WQ_TRIAL; const k = !touch && keyOf(binds, "fire") && <kbd>{keyOf(binds, "fire")}</kbd>;   // Wyvern Knight 006 세 시련 · 결투 — 진행 · 일격 단추
            const prog = t.id === "bridge" ? `대피 홈 ${t.got}/3 — ${t.ph === 0 ? "깃발이 처졌다. 다음 홈으로" : t.ph === 1 ? "깃발이 들렸다. 홈 안으로" : "강풍!"}`
              : t.id === "gallery" ? `회차 ${Math.min(t.round + 1, T.gallery.rounds)}/${T.gallery.rounds} — 발톱 자국이 난 석상 앞을 피해 발판 위에`
              : t.id === "oath" ? `다리 표적 ${t.hits}/${T.oath.hits} — ${t.ph === 2 ? "날개가 열렸다. 지금 쳐라" : t.ph === 1 ? "내려찍기를 피하라" : "날개가 닫혔다. 기다려라"}`
              : `와이번 ${Math.max(0, t.hp)}/${T.duel.hp} — ${T.duel.end} 이하로 몰아붙여라`;
            const hp = t.id === "duel" ? t.me : null;
            const strike = t.id === "oath" || t.id === "duel";
            return (
            <div className="eq-hud nq-hud" role="status" aria-live="polite">
              <b>{T.names[t.id]}</b>
              <span className="nq-prog">{prog}</span>
              {hp != null && <span className="nq-hp"><span>시험 체력 {hp}/{T.duel.me}</span><span className={`eq-meter nq-bar${hp / T.duel.me <= 0.3 ? " hot" : ""}`}><i style={{ width: `${Math.max(0, Math.min(100, hp))}%` }} /></span></span>}
              <span className="nq-keys">
                {strike && <button type="button" className="btn-ghost" onClick={() => act("wq", { op: "skill", s: "strike" })}>일격{k}</button>}
                <button type="button" className="btn-ghost nq-quit" onClick={() => act("wq", { op: "quit" })}>{t.id === "duel" ? "결투 멈추기" : "시련 멈추기"}</button>
              </span>
            </div>); })()}
          {me?.iqv?.tr && (() => { const t = me.iqv.tr, T = IQ_TRIAL; const k = (a) => !touch && keyOf(binds, a) && <kbd>{keyOf(binds, a)}</kbd>;   // Illusionist 005 최종 시험 — 막 · 진행 · 시험 체력 · 시험 기술
            const prog = t.act === 0 ? (t.step === 0 ? `판지 표적 ${t.hit.filter(Boolean).length}/3 — 반사 표적은 맞혀도 줄지 않는다` : t.step === 1 ? "모인 카드 묶음을 폭렬 셔플로 펼쳐라" : `덱 슬래시로 틈 건너기 ${t.lit.filter(Boolean).length}/2`)
              : t.act === 1 ? `인형 묶기 ${t.task[0] ? "✓" : "—"} · 출발 원에서 블링크 ${t.task[1] ? "✓" : "—"} · 걸쇠 판 피스트 ${t.task[2] ? "✓" : "—"}`
              : t.act === 2 ? (t.claps >= T.claps ? "최후의 셔플로 막을 내려라" : `거울 곁에 미러 하우스 · 그 안에서 표적 맞히기 ${t.claps}/${T.claps}`) : "진짜 나를 절단 카드로 맞혀라 — 거울 속 나는 좌우가 뒤집힌다";
            const nm = (sk) => (sk === "card" ? IL_CARD.name : IL_SKILLS[sk].name);
            return (
            <div className="eq-hud nq-hud" role="status" aria-live="polite">
              <b>{T.names[t.act]}</b>
              <span className="nq-prog">{prog}</span>
              <span className="nq-hp"><span>시험 체력 {t.hp}/{T.hp}</span><span className={`eq-meter nq-bar${t.hp / T.hp <= 0.3 ? " hot" : ""}`}><i style={{ width: `${Math.max(0, Math.min(100, t.hp / T.hp * 100))}%` }} /></span></span>
              <span className="nq-keys">
                {T.skills[t.act].map((sk) => { const a = Object.keys(IQ_KEY_SKILL).find((q) => IQ_KEY_SKILL[q] === sk); return (
                  <button type="button" key={sk} className="btn-ghost" disabled={t.cd[sk] > 0} onClick={() => act("iq", { op: "skill", s: sk })}>{nm(sk)}{t.cd[sk] > 0 ? ` ${Math.ceil(t.cd[sk])}` : ""}{k(a)}</button>); })}
                <button type="button" className="btn-ghost nq-quit" onClick={() => act("iq", { op: "quit" })}>시험 멈추기</button>
              </span>
            </div>); })()}
          {me?.nqSpot && !me.near && !nqOpen && !me.nqv?.tr && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.nqSpot.name}</span>
              <span className="rpg-talk-line">{me.nqSpot.line[0]}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {me.nqSpot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.nqv?.tr && (() => { const t = me.nqv.tr, T = NQ_TRIALS[t.id]; const k = (a) => !touch && keyOf(binds, a) && <kbd>{keyOf(binds, a)}</kbd>;   // Necromancer 004 획득 루트 시험 — 시험 체력 · 진행 · 시험 기술 · 명령
            const prog = t.id === "path" ? `문양 ${t.i}/${T.pads.length}` : t.id === "guard" || t.id === "shield" ? `병사 ${t.al.length} · 남은 ${Math.max(0, Math.ceil(T.dur - t.t))}초(${T.need}명 이상)`
              : t.id === "escort" ? `병사 ${t.al.length}명과 전망대까지` : t.id === "echo" ? `장면 ${t.i}/${T.scenes.length} — 3초 전의 나와 두 발판을 함께` : t.id === "seal" ? `봉인석 ${t.i}/${T.stones.length}`
              : t.id === "drill" ? `말뚝 ${t.fo.length} · 그림자 ${t.al.length}/${nqCap(t)}` : t.ph === 1 ? `1단계 제단 ${t.alt}/${T.altar.hp} · 남은 ${Math.max(0, Math.ceil(T.p1.dur - t.t))}초`
              : t.ph === 2 ? `2단계 쓰러뜨린 적 ${t.kill}/${T.p2.total}` : t.gl ? `3단계 문양 — 제단을 조사하라 · ${Math.ceil(t.glT)}초` : `3단계 잔영 · 기둥 ${t.fo.filter((f) => f.k === "pylon").length}`;
            return (
            <div className={`eq-hud nq-hud${nqFold ? " fold" : ""}`} role="status" aria-live="polite">
              <button type="button" className="btn-ghost nq-fold" aria-expanded={!nqFold} aria-label={nqFold ? "시험 표 펴기" : "시험 표 접기"} onClick={() => setNqFold((v) => !v)}>{nqFold ? "펴기 ▾" : "접기 ▴"}</button>
              <b>{T.name}</b>
              <span className="nq-prog">{prog}</span>
              <span className="nq-hp"><span>시험 체력 {t.hp}/{NQ_TEST.hp}{t.msh ? " · 보호막" : ""}</span><span className={`eq-meter nq-bar${t.hp / NQ_TEST.hp <= 0.3 ? " hot" : ""}`}><i style={{ width: `${Math.max(0, Math.min(100, t.hp / NQ_TEST.hp * 100))}%` }} /></span></span>
              <span className="nq-keys">
                {T.skills.map((sk) => { const a = Object.keys(NQ_KEY_SKILL).find((q) => NQ_KEY_SKILL[q] === sk); return (
                  <button type="button" key={sk} className="btn-ghost" disabled={t.cd[sk] > 0} onClick={() => act("nq", { op: "skill", s: sk })}>{NQ_SKILLS[sk].name}{t.cd[sk] > 0 ? ` ${Math.ceil(t.cd[sk])}` : ""}{k(a)}</button>); })}
                <button type="button" className="btn-ghost nq-quit" onClick={() => { if (!nqQuitSure) { setNqQuitSure(true); setTimeout(() => setNqQuitSure(false), 4000); return; } setNqQuitSure(false); act("nq", { op: "quit" }); }}>{nqQuitSure ? "정말 포기하기" : "시험 포기하기"}</button>
                {T.cmd && ["call", "gather", "guard", "attack", "recall"].map((c) => { const a = Object.keys(NQ_KEY_CMD).find((q) => NQ_KEY_CMD[q] === c); return (
                  <button type="button" key={c} className="btn-ghost" disabled={c === "call" && t.cd.call > 0} onClick={() => act("nq", { op: "cmd", c })}>{NQ_SKILLS[c].name}{a && k(a)}</button>); })}
              </span>
            </div>); })()}
          {me?.eqv?.tr && (() => { const t = me.eqv.tr; return (   // Engineer 003 최종 병기 시험 — 단계 · 장치 · 내구도 · 과열
            <div className="eq-hud" role="status" aria-live="polite">
              <b>최종 병기 시험 {t.ph}/3</b>
              {t.ph === 1 && <span>웨이브 {t.wave}/{EQ_TRIAL.waves} · 제어 장치 {t.dev}/{EQ_TRIAL.device.hp}</span>}
              {t.ph === 2 && <span>{t.sh > 0 ? `외곽 단말기 ${t.sh}개 — 방어막 유지 중` : `방어막 꺼짐 · ${Math.ceil(t.shT)}초`}</span>}
              {t.ph === 3 && !t.open && <span>과열 {t.heat}/100 · 남은 {Math.max(0, Math.ceil(EQ_TRIAL.last.time - t.t))}초 · 다음 냉각 {t.cool + 1}번</span>}
              {t.ph === 3 && !t.open && <span className={`eq-meter${t.heat >= 70 ? " hot" : ""}`}><i style={{ width: `${t.heat}%` }} /></span>}
              {t.ph === 3 && t.open && <span>중앙 단말기에 명령 — 정지 → 안전 확인 → 재가동</span>}
              <span>시험 내구도 {t.dur}/{EQ_TRIAL.dur}</span>
            </div>); })()}
          {me && me.gift && !me.herb && !nearShopNpc && !shopOpen && !bagOpen && (() => { const gv = giftView(me.self?.bag); return (
            <div className="rpg-talk">
              <span className="rpg-talk-who">산타 선물 상자</span>
              <span className="rpg-talk-line">{gv.n >= SANTA_GIFT.dayMax ? `오늘은 ${SANTA_GIFT.dayMax}개를 모두 열었습니다. 내일 다시 열 수 있습니다.` : `오늘 ${gv.n}/${SANTA_GIFT.dayMax}개 열었습니다. 먼저 여는 사람이 가져갑니다.`}</span>
              <button className="btn-ghost rpg-talk-btn" disabled={gv.n >= SANTA_GIFT.dayMax} onClick={() => act("train", { op: "gift", id: me.gift.id })}>
                열기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>); })()}
          {me && me.herb && !nearShopNpc && !shopOpen && !bagOpen && MAT_BY_ID[me.herb.kind] && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">채집</span>
              <span className="rpg-talk-line">{me.gath ? "채집하는 중입니다. 움직이면 멈춥니다." : `${MAT_BY_ID[me.herb.kind].name} · ${GATHER.time}초 동안 가만히 있으면 ${[...new Set(gatherN(me.herb.kind))].join("~")}개를 얻습니다.`}</span>
              <button className="btn-ghost rpg-talk-btn" disabled={me.gath} onClick={() => act("herb", { op: "go", i: me.herb.i })}>
                채집하기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me && nearShopNpc && !shopOpen && !bagOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{nearShopNpc.keeper}</span>
              <span className="rpg-talk-line">{nearShopNpc.line}</span>
              <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                {nearShopNpc.name} 열기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me && me.near && me.near.board && !honorOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">명예의 전당</span>
              <span className="rpg-talk-line">결투 명예 순위를 봅니다. 총 명예 {me.honor} · 주간 명예 {myWeekHonor(me.self?.bag, nowMs)}.</span>
              <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                순위 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me && me.near && me.near.req && !reqOpen && REQ_BY_NPC[me.near.req] && (() => {
            const npc = REQ_BY_NPC[me.near.req];
            const cur = me.self.reqs[npc.id];
            const done = cur && !whyReqDone(me.self, npc.id).length;
            return (
              <div className="rpg-talk">
                <span className="rpg-talk-who">{npc.name}</span>
                <span className="rpg-talk-line">{done ? "벌써 끝냈군요. 보상을 받아 가세요." : npc.line}</span>
                <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                  의뢰 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
                </button>
              </div>
            );
          })()}
          {/* 테스트 모드(?test) — 초당 피해 칸 · 도구 창. 일반 주소에서는 그리지 않는다 */}
          {TEST_MODE && me && me.self.map !== ICE_FISHING_MAP.id && (
            <div className="rpg-test-hud">
              <b>테스트 서버</b>
              <span>초당 피해 <em>{((me.trn && me.trn.dps) || 0).toLocaleString("ko-KR")}</em></span>
              {me.trn && me.trn.god ? <i>무적</i> : null}
              <button type="button" className="rpg-win-btn" onClick={() => toggleWin(testOpen, setTestOpen)}>도구</button>
              {!me.solo && <button type="button" className="rpg-win-btn" onClick={() => toggleWin(soloOpen, setSoloOpen)}>솔로 아레나</button>}
            </div>
          )}
          {TEST_MODE && me && testOpen && (() => {
            const t = me.trn || {};
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setTestOpen(false)} />
                <div className="rpg-stat rpg-win" role="dialog" aria-label="테스트 도구">
                  <div className="rpg-stat-head">
                    <b>테스트 도구</b>
                    <span>초당 피해 <em>{(t.dps || 0).toLocaleString("ko-KR")}</em></span>
                  </div>
                  <p className="rpg-stat-rule">
                    테스트 서버에서 한 일은 저장되지 않습니다. 나가면 원래 기록 그대로입니다.
                    초당 피해는 마지막 {TRAIN.dpsWindow}초 동안 모든 몹에게 준 피해로 셉니다.
                  </p>
                  <p className="rpg-stat-rule">쌓인 피해 {(t.tot || 0).toLocaleString("ko-KR")} · 맞힌 수 {(t.hits || 0).toLocaleString("ko-KR")}</p>
                  <div className="rpg-stat-list">
                    {TEST_TOGGLES.map((q) => (
                      <div key={q.id} className={`rpg-win-row ${t[q.id] ? "on" : ""}`}>
                        <span className="rpg-stat-name"><b>{q.name}</b><em>{q.note}</em></span>
                        <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: q.id })}>{t[q.id] ? "끄기" : "켜기"}</button>
                      </div>
                    ))}
                    <div className="rpg-win-row">
                      <span className="rpg-stat-name"><b>기록 지우기</b><em>쌓인 피해 · 맞힌 수 · 초당 피해를 0 으로</em></span>
                      <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: "reset" })}>지우기</button>
                    </div>
                    <div className="rpg-win-row">
                      <span className="rpg-stat-name"><b>회복</b><em>체력을 가득 채우고 모든 대기 시간을 0 으로</em></span>
                      <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: "heal" })}>회복</button>
                    </div>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">이야기 연출 미리보기 <em>진행 · 저장과 상관없이 이 화면에서만 장면을 재생합니다</em></span>
                    <span className="rpg-test-spots">
                      <select className="rpg-test-ch" value={pvCh} onChange={(e) => setPvCh(+e.target.value)} aria-label="장">
                        {[...new Set(STORY_STEPS.map((s) => s.ch))].map((c) => <option key={c} value={c}>{c}장</option>)}
                      </select>
                      {STORY_STEPS.filter((s) => s.ch === pvCh).map((s) => (
                        <button key={s.id} type="button" className="rpg-win-btn" title={s.goal} onClick={() => playStoryPv(s.id)}>{s.id} {s.q}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">네크로맨서 장군 시험 <em>앞 단계는 끝낸 것으로 하고 그 장군 곁에 섭니다</em></span>
                    <span className="rpg-test-spots">
                      {NQ_TEST_GENERALS.map((q, i) => (
                        <button key={q.id} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "nq", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">마술사 「존재하지 않았던 공연」 <em>앞 장은 끝낸 것으로 하고 그 장 시작 자리에 섭니다</em></span>
                    <span className="rpg-test-spots">
                      {IQ_STAGE_LIST.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "iq", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">와이번 나이트 「잠든 날개의 서약」 · 아르카디온(A, 직업 레벨 5 이상) <em>앞 단계는 끝낸 것으로 하고 그 단계 자리에 섭니다</em></span>
                    <span className="rpg-test-spots">
                      {WQ_STAGE_LIST.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "wq", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">웨폰마스터 「산에 남은 검」 <em>앞 단계는 끝낸 것으로 하고 그 단계 자리에 섭니다</em></span>
                    <span className="rpg-test-spots">
                      {WMQ_STAGES.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "wmq", n: i })}>{q.name}</button>
                      ))}
                      <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: "wa" })}>각성 시험 · 전설 무기 13종 받고 대장간 화로로</button>
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">레비아탄 「가라앉은 항구」 <em>앞 단계는 끝낸 것으로 하고 그 단계 자리에 섭니다 · 퍼즐은 직접 풉니다</em></span>
                    <span className="rpg-test-spots">
                      {LQ_STAGES.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "lq", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">키츠네 「꺼진 청월의 아홉 번째 문」 <em>앞 단계는 끝낸 것으로 하고 그 단계 자리에 섭니다 · 퍼즐과 시험은 직접 풉니다</em></span>
                    <span className="rpg-test-spots">
                      {KQ_STAGES.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "kq", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">012 · 013 · 014 획득 루트 <em>앞 시험은 끝낸 것으로 하고 그 맵 처음 자리에 섭니다</em></span>
                    <span className="rpg-test-spots">
                      {RT_STAGES.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "rt", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">무희 010 · 011 획득 루트 <em>앞 막은 끝낸 것으로 하고 그 막 처음 자리에 섭니다 · 퍼즐은 직접 풉니다</em></span>
                    <span className="rpg-test-spots">
                      {DQ_STAGES.map((q, i) => (
                        <button key={q.name} type="button" className="rpg-win-btn" onClick={() => act("train", { op: "dq", n: i })}>{q.name}</button>
                      ))}
                    </span>
                  </div>
                  <div className="rpg-test-go">
                    <span className="rpg-test-go-head">장소 이동 <em>지금 {MAPS[me.map] ? MAPS[me.map].name : ""}</em></span>
                    {TEST_SPOTS.map((q) => (
                      <div key={q.name} className="rpg-test-group">
                        <span>{q.name}</span>
                        <span className="rpg-test-spots">
                          {q.ids.map((id) => (
                            <button key={id} type="button" className={`rpg-win-btn ${me.map === id ? "on" : ""}`} disabled={me.map === id}
                              onClick={() => act("train", { op: "go", map: id })}>{MAPS[id].name}</button>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            );
          })()}
          {me && trainOpen && me.map === "train" && (() => {
            const t = me.trn || {};
            return (
              <>
                <div className="rpg-menu-back" onClick={() => setTrainOpen(false)} />
                <div className="rpg-stat rpg-win" role="dialog" aria-label="훈련 교관">
                  <div className="rpg-stat-head">
                    <b>훈련 교관</b>
                    <span>초당 피해 <em>{(t.dps || 0).toLocaleString("ko-KR")}</em></span>
                  </div>
                  <p className="rpg-stat-rule">
                    허수아비는 맞아도 쓰러지지 않고 반격하지 않습니다. 경험치 · 코인은 없습니다.
                    초당 피해는 마지막 {TRAIN.dpsWindow}초 동안 허수아비에게 준 피해로 셉니다. 아래 기능은 훈련장 안에서만 됩니다.
                  </p>
                  <p className="rpg-stat-rule">쌓인 피해 {(t.tot || 0).toLocaleString("ko-KR")} · 맞힌 수 {(t.hits || 0).toLocaleString("ko-KR")}</p>
                  <div className="rpg-stat-list">
                    {TRAIN_TOGGLES.map((q) => (
                      <div key={q.id} className={`rpg-win-row ${t[q.id] ? "on" : ""}`}>
                        <span className="rpg-stat-name"><b>{q.name}</b><em>{q.note}</em></span>
                        <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: q.id })}>{t[q.id] ? "끄기" : "켜기"}</button>
                      </div>
                    ))}
                    <div className="rpg-win-row">
                      <span className="rpg-stat-name"><b>기록 지우기</b><em>쌓인 피해 · 맞힌 수 · 초당 피해를 0 으로 · 허수아비 상태이상도 풉니다</em></span>
                      <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: "reset" })}>지우기</button>
                    </div>
                    <div className="rpg-win-row">
                      <span className="rpg-stat-name"><b>회복</b><em>체력을 가득 채우고 모든 대기 시간을 0 으로</em></span>
                      <button type="button" className="rpg-win-btn" onClick={() => act("train", { op: "heal" })}>회복</button>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
          {me && me.near && me.near.train && !trainOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">훈련 교관</span>
              <span className="rpg-talk-line">허수아비를 마음껏 쳐 보게. 쿨타임 끄기 같은 도움은 내게 말하게.</span>
              <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                훈련 기능{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.bspot && !me.near && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">{me.bspot.name}</span>
              <span className="rpg-talk-line">{me.bspot.line[0]}</span>
              {me.bspot.line[1] && (
                <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                  {me.bspot.line[1]}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
                </button>
              )}
            </div>
          )}
          {me?.near?.guild&&!guildOpen&&<div className="rpg-talk"><span className="rpg-talk-who">여신 조각상</span><span className="rpg-talk-line">길드석을 바쳐 여신의 축복을 키우세요.</span><button type="button" className="btn-ghost rpg-talk-btn" onClick={()=>act("talk")}>성전 살펴보기{!touch&&keyOf(binds,"talk")&&<kbd>{keyOf(binds,"talk")}</kbd>}</button></div>}
          {me?.near?.guildDoor&&!guildOpen&&<div className="rpg-talk"><span className="rpg-talk-who">길드 문</span><span className="rpg-talk-line">{me.guild?.id||G.current.heroes[mySeat]?.guild?.id?"내 길드 광장으로 들어갑니다.":"길드가 없으면 길드 찾기 화면이 열립니다."}</span><button type="button" className="btn-ghost rpg-talk-btn" onClick={()=>act("talk")}>들어가기{!touch&&keyOf(binds,"talk")&&<kbd>{keyOf(binds,"talk")}</kbd>}</button></div>}
          {me?.near?.guildDuelDoor&&!guildOpen&&<div className="rpg-talk"><span className="rpg-talk-who">결투 문</span><span className="rpg-talk-line">길드 4대4를 신청하거나 커스텀 방을 엽니다.</span><button type="button" className="btn-ghost rpg-talk-btn" onClick={()=>act("talk")}>결투장 보기{!touch&&keyOf(binds,"talk")&&<kbd>{keyOf(binds,"talk")}</kbd>}</button></div>}
          {me?.near?.guildRaidDoor&&!guildOpen&&<div className="rpg-talk"><span className="rpg-talk-who">토벌전 문</span><span className="rpg-talk-line">토벌할 보스를 고르고 참여 인원을 확인하세요.</span><button type="button" className="btn-ghost rpg-talk-btn" onClick={()=>act("talk")}>토벌전 보기{!touch&&keyOf(binds,"talk")&&<kbd>{keyOf(binds,"talk")}</kbd>}</button></div>}
          {me?.near?.worldBoss&&!wbOpen&&<div className="rpg-talk"><span className="rpg-talk-who">월드보스 성역</span><span className="rpg-talk-line">400레벨 3인과 함께 도전하세요. 소환과 보상은 포탈에서 확인합니다.</span><button type="button" className="btn-ghost rpg-talk-btn" onClick={()=>act('talk')}>포탈 살펴보기{!touch&&keyOf(binds,'talk')&&<kbd>{keyOf(binds,'talk')}</kbd>}</button></div>}
          {me?.near?.bbs && !bbsOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">마을 게시판</span>
              <span className="rpg-talk-line">일상 · 거래 · 사냥 · 결투 글을 읽고 남길 수 있습니다.</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                게시판 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.market && !marketOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">장터 게시판</span>
              <span className="rpg-talk-line">물건을 올려 두면 접속하지 않아도 팔립니다.</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                게시판 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.fishShop && !fishingShop && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">낚시 상점</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                상점 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.eventMaster && !eventOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">이벤트 마스터</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                이벤트 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.race && !raceOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">레이스 관리인</span>
              <span className="rpg-talk-line">몹을 타고 끝까지 달려 보게. 질주는 힘을 쓰니 아껴 쓰게나.</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                레이스 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.deep && !deepOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">계몽의 문</span>
              <span className="rpg-talk-line">{me.lv >= 400 ? "계몽의 눈을 가진 자만 문 너머를 볼 수 있다." : "400레벨이 되면 문이 열린다."}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                문 살펴보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.abyss && !abyssOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">심연의 탑</span>
              <span className="rpg-talk-line">{me.lv >= 400 ? "끝이 보이지 않는 탑이다. 어디까지 오를 수 있을까." : "400레벨이 되면 탑에 들어갈 수 있다."}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                탑 살펴보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me?.near?.adv && !advOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">전직 교관</span>
              <span className="rpg-talk-line">{me.lv >= ADV.lv ? "더 강해질 준비가 되었나? 시험을 통과하면 새 길을 열어 주지." : `${ADV.lv}레벨이 되면 다시 찾아오게.`}</span>
              <button type="button" className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                전직 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me && me.near && me.near.dungeon && !dgOpen && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">던전 관리인</span>
              <span className="rpg-talk-line">강화석 · 방어구 던전에 들어가겠나? 파티와 함께라면 더 든든하지.</span>
              <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                던전 보기{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
              </button>
            </div>
          )}
          {me && !nearShopNpc && !(me.near && (me.near.board || me.near.req || me.near.dungeon || me.near.train || me.near.worldBoss || me.near.guild || me.near.guildDoor || me.near.guildRaidDoor || me.near.guildDuelDoor || me.near.adv || me.near.deep || me.near.abyss || me.near.market || me.near.race || me.near.eventMaster || me.near.fishShop || me.near.village || me.near.bbs)) && (talk || me.near) && (
            <div className="rpg-talk">
              <span className="rpg-talk-who">사냥꾼</span>
              <span className="rpg-talk-line">
                {talk || (me.quest.on ? `토끼 ${me.quest.n}/${QUEST.need} — 계속 사냥하게.` : "자네, 사냥을 좀 도와주겠나?")}
              </span>
              {me.near && (
                <button className="btn-ghost rpg-talk-btn" onClick={() => act("talk")}>
                  {me.quest.on ? "남은 수 묻기" : "퀘스트 받기"}{!touch && keyOf(binds, "talk") && <kbd>{keyOf(binds, "talk")}</kbd>}
                </button>
              )}
            </div>
          )}

          {me && (
            <div className={`rpg-chat ${chatOpen ? "open" : ""}`}>
              <div className="rpg-chat-log" aria-live="polite">
                {chatLog.slice(-CHAT.show).map((l) => (
                  <p key={l.id} className={`rpg-chat-line ${l.kind === "party" ? "is-party" : l.kind} ${!chatOpen && nowMs - l.at > CHAT.fade * 1000 ? "old" : ""}`}>
                    {l.kind !== "sys" && <b>{l.kind === "party" ? "파티 · " : ""}{l.name}</b>}
                    <span>{emojiParts(l.text).map((x, i) => (typeof x === "string" ? x : <img key={i} className="rpg-emoji" src={x.src} alt={x.name} title={x.name} />))}</span>
                  </p>
                ))}
              </div>
              {chatOpen && emoOpen && (
                <div className="rpg-emoji-pick" role="listbox" aria-label="이모티콘">
                  {EMOJI.map((e) => (
                    <button key={e.id} type="button" title={e.name} aria-label={e.name}
                      onMouseDown={(ev) => ev.preventDefault()}
                      onClick={() => {
                        const tk = EMOJI_TOKEN(e.id);
                        if (chatText.length + tk.length > CHAT.max) return setChatErr("글자 수가 넘쳐 더 넣을 수 없습니다.");
                        setChatText((v) => v + tk); setChatErr(""); setEmoOpen(false); if (!touch) chatInput.current?.focus();
                      }}><img src={e.src} alt="" /></button>
                  ))}
                </div>
              )}
              {chatOpen ? (
                <form className="rpg-chat-form" onSubmit={(e) => { e.preventDefault(); sendChat(); }}>
                  <button type="button" className={`rpg-chat-scope ${chatScope === "party" ? "is-party" : ""}`}
                    onClick={() => { setChatScope((v) => (v === "all" ? "party" : "all")); chatInput.current?.focus(); }}>
                    {chatScope === "all" ? "전체" : "파티"}
                  </button>
                  <input ref={chatInput} value={chatText} maxLength={CHAT.max} placeholder="할 말을 적고 Enter" aria-label="채팅"
                    onChange={(e) => { setChatText(e.target.value); setChatErr(""); }}
                    onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); if (emoOpen) setEmoOpen(false); else { setChatOpen(false); setChatErr(""); } } }} />
                  <button type="button" className={`rpg-chat-emo ${emoOpen ? "on" : ""}`} aria-label="이모티콘" title="이모티콘"
                    onMouseDown={(ev) => ev.preventDefault()} onClick={() => setEmoOpen((v) => !v)}><img src={EMOJI[0].src} alt="" /></button>
                  <button type="submit" className="rpg-chat-send">보내기</button>
                </form>
              ) : (
                <button type="button" className="rpg-chat-open" onClick={openChat}>
                  채팅{!touch && keyOf(binds, "chat") && <kbd>{keyOf(binds, "chat")}</kbd>}
                </button>
              )}
              {chatErr && <p className="rpg-chat-err">{chatErr}</p>}
            </div>
          )}

          {!side && actionBars}
          {me && me.buffs.length > 0 && (
            <div className="rpg-buffs" aria-label="물약 효과">
              {me.buffs.map((b) => (
                <div key={b.k} className={`rpg-buff ${b.t <= 5 ? "end" : ""}`}>
                  <span>{b.name}</span><em>{fmtLeft(b.t)}</em>
                </div>
              ))}
            </div>
          )}
          {me && me.down > 0 && !me.solo && (
            <div className="rpg-down">쓰러졌습니다 — {Math.ceil(me.down)}초 뒤 광장에서 일어납니다</div>
          )}

          {oldHost && (
            <div className="drop-note">
              판정을 맡은 사람의 게임이 옛 버전이라 새 기능(멧돼지 사냥터 · 무기 구매 등)이 안 될 수 있습니다. 그 사람이 새로 고침하면 해결됩니다.
            </div>
          )}
          {net && (
            <div className="rpg-net" aria-label="연결 진단">
              <b>{net.mode}{where ? ` · ${where}` : ""}</b>
              <span>왕복 {net.rtt === null ? "—" : `${net.rtt}ms (최대 ${net.rttMax})`}</span>
              <span>스냅샷 초당 {net.hz} · 최대 간격 {net.gapMax === null ? "—" : `${net.gapMax}ms`}</span>
              {net.server && <span>WS 입구 {net.server.edge} · 서버 판정 간격 최대 {net.server.tickMax ?? "—"}ms · 전송 간격 최대 {net.server.snapMax ?? "—"}ms</span>}
              {net.size !== null && <span>수신 평균 {net.size}자/회 · 반영 최대 {net.applyMax ?? "—"}ms</span>}
              <span>위치 고침 {net.fix}번/초 · 비교 누락 {net.miss}번/초 · 화면 {net.fps}fps</span>
            </div>
          )}
          {mixed && (
            <div className="drop-note">
              같은 브라우저의 다른 탭에서 다른 캐릭터로 들어왔습니다. 기록이 섞이지 않게 이 탭의 진행은 저장하지 않습니다.
              <button className="btn-ghost" onClick={onLeave}>처음 화면으로</button>
            </div>
          )}
          {renamed && (
            <div className="drop-note">
              이름을 「{renamed}」(으)로 바꿨습니다. 처음 화면으로 나가 새 이름으로 다시 들어와 주세요.
              <button className="btn-ghost" onClick={onLeave}>처음 화면으로</button>
            </div>
          )}
          {kicked && (
            <div className="drop-note">
              {kicked === "guard"
                ? "기록이 다른 캐릭터와 섞인 것 같아 서버 저장을 멈췄습니다. 서버의 기록은 그대로 있습니다. 처음 화면에서 코드를 다시 넣어 이어 해 주세요."
                : "다른 기기에서 이 캐릭터로 들어왔습니다. 이 기기의 진행은 이제 서버에 저장되지 않습니다."}
              <button className="btn-ghost" onClick={onLeave}>처음 화면으로</button>
            </div>
          )}
          {dropped && (
            <div className="drop-note">
              방장과의 연결이 끊긴 것 같습니다… <button className="btn-ghost" onClick={onLeave}>처음 화면으로</button>
            </div>
          )}
        </div>
        {side && !hud2 && (
          <aside className="rpg-side" aria-label="스킬 · 물약" onPointerOver={onSideOver} onPointerDown={onSideOver}>{/* 넓은 화면 — 스킬 · 물약 칸을 게임 판 오른쪽 판으로 옮긴다(11월 14일 사용자 요청) */}
            {me && <div className="rpg-side-head"><b>스킬</b>{me.blood && <em>BLOOD-001</em>}{me.gm && <em className="gm">{GAMBLER_NAME}</em>}</div>}
            {actionBars}
            {(me?.blood || me?.gm) && <div className="rpg-side-tip" ref={tipBox} aria-live="polite"><b /><small /></div>}
          </aside>
        )}

        {touch && (
          <div className="pad">
            <Joystick key={me?.map} disabled={chatOpen || !!me?.down} onDirections={(next) => {
              dirsRef.current = next;
              act("hold", next);
            }} />
            <div className="pad-act">
              {me && me.blood ? (   // BLOOD-001 — 스킬 단추가 혈역 증폭(누르고 있는 동안 유지)
                <button className="pbtn ready skill"
                  onPointerDown={(e) => { e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 안 되면 그냥 둔다 */ } act("blood", { op: "press", s: "field" }); }}
                  onPointerUp={() => act("blood", { op: "release", s: "field" })} onPointerCancel={() => act("blood", { op: "release", s: "field" })}>
                  혈역
                </button>
              ) : me && me.gm ? (   // Gambler 002 — 스킬 단추가 777 종결식(나머지 스킬은 판 안 스킬 칸)
                <button className={`pbtn ${me.gm.skills[me.gm.skills.length - 1].cd <= 0 && !me.gm.skills[me.gm.skills.length - 1].locked ? "ready" : ""} skill`}
                  onPointerDown={(e) => { e.preventDefault(); act("hidden", { op: "use", s: "jack" }); }}>
                  777
                </button>
              ) : (
                <button className={`pbtn ${me && me.sk <= 0 ? "ready" : ""} skill`}
                  onPointerDown={(e) => { e.preventDefault(); act("skill"); }}>
                  스킬
                </button>
              )}
              <button className="pbtn hit"
                onPointerDown={(e) => {
                  e.preventDefault();
                  try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 안 되면 그냥 둔다 */ }
                  act("fire", true);
                }}
                onPointerUp={(e) => { e.preventDefault(); act("fire", false); }}
                onPointerCancel={() => act("fire", false)}
                onLostPointerCapture={() => act("fire", false)}>
                공격
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
