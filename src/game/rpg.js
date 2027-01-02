import { TEST_MODE } from "../net/testMode.js";
import { xmasOn, XMAS_SHOW } from "./xmasLive.js";   // 크리스마스 이벤트 스위치(테스트 서버 전용 → 실제 게임)
import { FISHING, FISHING_LOOT, FISH_TIERS, ICE_FISHING_MAP } from "./iceFishingData.js";
import { fishCast, fishReel, fsOf, takeFish } from "./iceFishing.js";   // 얼음 낚시 서버 판정(12월 13일)
import { SANTA_GIFT } from "./santaGiftData.js";
import { giftTick, giftOpen } from "./santaGift.js";   // 산타 선물 상자(테스트 서버)
import { xmasInput } from "./christmas.js";   // 트리 꾸미기 · 크리스마스 펫(테스트 서버)
import { XMAS_TREE, XMAS_ACC_MAX } from "./christmasData.js";
import { inFishingWater, withinCastRange } from "./iceFishing.js";
import { mapSpeed } from "./bodyScale.js";   // 건물 안 걷기 속도(11월 19일 사용자)
import { pz, pzA, PLAZA_NEW } from "./plazaLayout.js";   // 광장 새 배치(11월 28일) — 테스트 서버 먼저
import {VILLAGE, VILLAGE_NPCS, VILLAGE_SIGHTS, villageBlocks} from './villageData.js';
import { BOARD } from './boardData.js';
import {STORY_MAPS, STORY_GATES, RUIN_CHAIN, storyNpcsOf, storySightsOf, storyBlocks} from './storyData.js';
import {LIBRARY, LIBRARY_MAPS} from './libraryData.js';
import {faceAim, faceAt} from './faceDir.js';
import {storyGateOpen, storyGateWhy, storyCleared} from './storyQuestData.js';
import {DUEL, duelCrit, inDuel, duelHealing, duelShield, healCut, withCast, makeCast, restoreCasts} from './duelBalance.js';
export {DUEL} from './duelBalance.js';
import {duelInput,tickDuelMatches,duelOpponents,duelMembers,duelZoneK,waiting} from './duel.js';
import { blocks, blockInput } from './block.js';
import {COMBAT_RULES, refreshPowerCircles, empowerAttack, empowerHealing, duelAllies, circleAlly, shieldAbsorption, legionOf, foeAt} from './combatRules.js';
import {GUILD,GUILD_BOSSES,guildMap,guildBuff,guildAspd,GUILD_HALL,guildHallMap} from './guildData.js';
import {isGuildBoss,guildInput,guildHit,guildKilled,guildRestore,tickGuild} from './guild.js';
import { WORLD_BOSS, WORLD_BOSSES, EVENT_BOSSES } from "./worldBossData.js";
import {newWorldBossState,isWorldBoss,worldBossInput,worldBossHit,worldBossKilled,worldBossRestore,tickWorldBoss} from "./worldBoss.js";
import { castStormWeapon, tickStormWeapon, releaseStormWeapon, stormBusy } from './stormWeaponCombat.js';
import { xmasTick, xmasZones, xmasMobTake, xmasMobHit, xmasFoeHit, xmasCoatTake, xmasAspdMul, xmasPack, castXmasWeapon, tickXmasWeapon, xmasBusy } from './xmasGear.js';   // 크리스마스 장신구 세트 · 무기 6종(테스트 서버, 12월 13일)
import { castVoidWeapon, tickVoidWeapon, voidOnKill, voidOnAttack, voidOnHit } from './voidWeaponCombat.js';   // 공허의 관측자 무기 셋(11월 4일)
import { RQ, RQ_MAPS, rqMap } from './requiemData.js';
import { rqInput, rqTalk, rqSkillHit, rqDamage, rqKilled, tickRq, tickRqBoss, packRq } from './requiem.js';
import { BLOOD_LAB } from './bloodJobData.js';
import { bloodSpotTalk, bloodHunterTalk, bloodSeqHit, tickBloodTrial } from './bloodUnlock.js';   // BLOOD-001 해금 경로(4단계)
import { bloodJobInput, bloodJobOnHit, tickBloodJob, bloodJobKill, bloodRaidKill, bloodJobDown, bloodJobFill, packBloodJob, applyBloodJob, bloodJobAim, bloodJobAimLock, bloodJobSlow, bloodTired, bloodJobTake, bloodJobBreak, bloodJobAtk, bloodOn, bloodSwordPress, bloodSwordOn, bloodCloneHit } from './bloodJob.js';   // 히든 직업 BLOOD-001(11월 14일)
import { gamblerInput, gamblerBasic, tickGambler, gamblerTake, gamblerDown, gamblerFill, gamblerKill, gamblerRaidKill, gamblerOn, gamblerLook, packGambler, applyGambler } from './gamblerJob.js';   // 히든 직업 Gambler 002(11월 16일 — 연습장에서 확인한 뒤 실제 게임에)
import { gamblerSpotTalk, gamblerDummyHit, tickGamblerTrial } from './gamblerUnlock.js';   // Gambler 002 해금 경로
import { GM_CHIP, GM_CASINO } from './gamblerData.js';
import { engineerInput, engineerBasic, tickEngineer, engineerDown, engineerFill, engineerKill, engineerRaidKill, engineerOn, engineerLook, engineerRooted, packEngineer, applyEngineer } from './engineerJob.js';   // 히든 직업 Engineer 003(11월 17일 — 격자 연습장에만)
import { EN_PULSE } from './engineerData.js';
import { EQ_MAPS, EQ_EXITS, EQ_VILLAGE, EQ_SITE_MAPS, EQ_SITE_EXIT, EQ_TRIAL } from './engineerQuestData.js';   // Engineer 003 획득 루트(11월 19일)
import { eqInput, tickEq, eqMobHit, packEq, applyEq, eqInTrial } from './engineerQuest.js';
import { NQ_MAPS, NQ_EXITS, NQ_BLOCKS } from './necroQuestData.js';
import { WILD_MAPS, WILD_VILLAGE_GATE, wildsOn, LUEN_LIBRARY_MAPS } from './wildsData.js';   // 에르덴 바깥 장소(11월 22일)   // Necromancer 004 획득 루트(11월 20일)
import { nqInput, tickNq, packNq, applyNq, nqTestGeneral } from './necroQuest.js';
import { IQ_MAPS, IQ_EXITS, IQ_BLOCKS } from './illusionQuestData.js';
import { iqOn, iqInput, tickIq, packIq, applyIq, iqStage } from './illusionQuest.js';
import { WQ_MAPS, WQ_EXITS, WQ_BLOCKS } from './wyvernQuestData.js';
import { wqOn, wqInput, tickWq, packWq, applyWq, wqStage } from './wyvernQuest.js';
import { LQ_MAPS, LQ_EXITS, LQ_BLOCKS, LQ_MAP_NEED } from './leviQuestData.js';
import { WMQ_MAPS, WMQ_MAP_NEED, WMQ_HUT, WA_MAP } from './wmQuestData.js';
import { waBusy, waBasic, waSkill } from './wmAwaken.js';
import { WA_SP, WA_SMITH_BACK } from './wmAwakenData.js';   // Weapon Master 008 전설 무기 각성 시험(12월 13일 테스트 서버)
import { wmqInput, tickWmq, packWmq, applyWmq, wmqStage, wmqHas, wmqOn } from './wmQuest.js';
import { KQ_MAPS, KQ_MAP_NEED, KQ_TRIAL } from './kqQuestData.js';   // Kitsune 009 획득 루트 「꺼진 청월의 아홉 번째 문」(12월 12일 테스트 서버)
import { kqInput, tickKq, packKq, applyKq, kqStage, kqHas, kqOn, kqMobHit, kqInTrial } from './kqQuest.js';
import { DQ_MAPS } from './dancerQuestData.js';   // 히든 직업 010 · 011 획득 루트(12월 19일 테스트 서버)
import { dqInput, tickDq, packDq, applyDq, dqStage, dqMobHit, dqRescue, dqSkillOk } from './dancerQuest.js';
import { RT_MAPS, RT } from './rtData.js';   // 히든 직업 012 · 013 · 014 획득 루트(12월 31일)
import { SOLO, SOLO_MAPS, soloMapId, soloBlocks } from './soloData.js';
import { soloInput, tickSolo, soloTake, soloKill, soloDown, soloRise, soloBusy, soloFrozen, soloShut, soloWall, packSolo, applySolo, packSoloMob, applySoloMob } from './soloArena.js';   // 솔로 아레나(1월 1일 테스트 서버)
import { rtInput, tickRt, packRt, applyRt, rtStage, rtMobHit, rtRescue, rtSkillOk, rtInTrial } from './rtQuest.js';
import { SX_MAPS } from './sxQuestData.js';   // 총사 2차 각성 「사라진 부대」(12월 21일)
import { sxQuestInput, tickSxQuest, packSxq, applySxq, sxStage, sxMobHit, sxRescue, sxClueKill } from './sxQuest.js';
import { sxOn, sxInput, sxBasic, tickSx, sxKill, sxDown, packSx, applySx, sxHas } from './sxJob.js';   // 섬멸자(실제 게임)
import { lqInput, tickLq, packLq, applyLq, lqStage, lqHas, lqOn } from './leviQuest.js';
import { heroWeekHonor } from './honorData.js';   // 결투 주간 명예 — 남의 화면의 「이기면 +N」(11월 30일)
import { HIDDEN_FAMILY, hiddenRange } from "./hiddenFamilyData.js";   // 히든 계열 · 전용 사거리(11월 20일)
import { necroInput, necroBasic, tickNecro, necroDown, necroFill, necroKill, necroRaidKill, necroOn, necroLook, packNecro, applyNecro } from './necroJob.js';   // 히든 직업 Necromancer 004(11월 17일 — 격자 연습장에만)
import { NC_SCYTHE } from './necroData.js';
import { wyvernInput, wyvernBasic, tickWyvernJob, wyvernDown, wyvernFill, wyvernKill, wyvernRaidKill, wyvernOn, wyvernTake, wyvernSpd, wyvernLook, packWyvern, applyWyvern } from './wyvernJob.js';   // 히든 직업 Wyvern Knight 006(11월 17일 — 격자 연습장에만)
import { WY_CLAW } from './wyvernData.js';
import { leviathanInput, leviathanBasic, tickLeviathan, leviathanDown, leviathanOn, leviathanLook, leviathanDodge, leviathanGuard, leviathanKill, leviathanRaidKill, leviathanFill, leviathanSpd, packLeviathan, applyLeviathan } from './leviathanJob.js';   // 히든 직업 Leviathan 007(11월 30일 — 격자 연습장에만)
import { LV_SLASH } from './leviathanData.js';
import { dancerInput, dancerBasic, tickDancer, dancerDown, dancerOn, dancerLook, dancerLookId, dancerGuard, dancerSpd, packDancer, applyDancer, dancerKill } from './dancerJob.js';   // 히든 직업 010 화염의 무희 · 011 설화의 무희(12월 18일 — 격자 연습장에만)
import { checkmaterOn, checkmaterLook, checkmaterInput, checkmaterBasic, tickCheckmater, checkmaterDown, checkmaterSpd, checkmaterTake, checkmaterKill, packCheckmater, applyCheckmater } from './checkmaterJob.js';   // 히든 직업 CHECKMATER 012(12월 29일 실제 게임 — 관리자 명령어로만)
import { blackdragonBolt, blackdragonOn, blackdragonLook, blackdragonKill, packBlackdragon, applyBlackdragon, stepBlackdragonVisual, blackdragonInput, blackdragonBasic, tickBlackdragon, blackdragonDown, blackdragonHurt, blackdragonGuard, blackdragonFill, blackdragonHold, blackdragonAimLock } from './blackdragonJob.js';   // 히든 직업 BLACK DRAGON 014 흑룡(12월 31일 실제 게임 — 관리자 명령어로만)
import { wukongOn, wukongLook, wukongInput, wukongBasic, tickWukong, wukongDown, wukongSpd, wukongTake, wukongHurt, wukongGuard, wukongFill, wukongKill, wukongVisual, packWukong, applyWukong } from './wukongJob.js';   // 히든 직업 WUKONG 013 제천대성(12월 30일 실제 게임 — 관리자 명령어로만)
import { kitsuneInput, kitsuneBasic, tickKitsune, kitsuneDown, kitsuneOn, kitsuneLook, kitsuneGuard, kitsuneTake, kitsuneKill, kitsuneFill, kitsuneSpd, packKs, applyKs } from './kitsuneJob.js';   // 히든 직업 Kitsune 009(12월 7일 — 격자 연습장에만)
import { weaponmasterInput, weaponmasterBasic, tickWeaponmaster, weaponmasterDown, weaponmasterOn, weaponmasterLook, weaponmasterGuard, weaponmasterKill, weaponmasterRaidKill, packWm, applyWm } from './weaponmasterJob.js';   // 히든 직업 Weapon Master 008(12월 6일 — 격자 연습장에만)
import { illusionInput, illusionBasic, tickIllusion, illusionDown, illusionFill, illusionKill, illusionRaidKill, illusionOn, illusionLook, packIllusion, applyIllusion } from './illusionJob.js';   // 히든 직업 Illusionist 005(11월 17일 — 격자 연습장에만)
import { IL_CARD } from './illusionData.js';
import { castBloodWeapon, tickBloodWeapon, bloodOnHit, bloodLifeOnHit, bloodShown, releaseBloodWeapon, aimBloodWeapon, cancelBloodCharge, bloodSlow, bloodAimLock } from './bloodGunCombat.js';   // 크림슨 레퀴엠 혈계 추격(11월 13일)
import { castWorldWeapon, tickWorldWeapon, worldWeaponBasicHit, worldSetHit } from "./worldWeaponCombat.js";
import { worldCritBonus, worldDotMul, worldCooldownMul, worldArmorAbsorb, worldVoidCd, worldTurtleTake, worldTurtleGuard, worldTurtlePierce } from "./armor.js";
import { WORLD_SET_BY_ID } from "./worldEquipmentData.js";
import { trading } from "./tradeData.js";
import { RACE } from "./raceData.js";
import { RACE_MAP, newRace, raceInput, tickRace } from "./race.js";
/* ── RPG 모드 ──────────────────────────────────────────────
   처음 들어오면 이름을 정한다. 이름은 이 기기에 남고 다시 바꿀 수 없다.
   그다음 직업(전사 · 마법사 · 궁수) · 원소 · 성별을 고르고 광장에 선다. 광장의 사냥문을 지나면 사냥터다.
   사냥터에는 토끼가 늘 열다섯 마리 이하로 돌아다닌다. 한 마리가 죽으면 한 마리가 새로 나온다.
   토끼 한 마리는 경험치 1 · 1코인. 사냥꾼에게 받은 퀘스트로 다섯 마리를 잡으면 경험치 10 · 15코인.

   판정은 방장 한 명이 하고, 나머지는 받은 상태를 그린다.
   레벨 · 경험치 · 코인 · 퀘스트는 각자의 기기에 이름과 함께 남아 다음에 들어와도 이어진다. */
import { P, towerIdx } from "./world.js";
import { MARKET } from "./marketData.js";
import { SHOPS, SKILLS as SHOP_SKILLS, SKILL_USE, POTION, WEAPON_FAMILY, JOB_FAMILY, OFF_HAND, SPECIALS, WARP, GUARD, weaponCap } from "./shopData.js";
import { guildRings, blockUp, ringSpeed } from "./duelMapData.js";   // 4대4 전용 결투장
import { usedToday, bumpToday, specialTier, specialPrice, skillEquipped, autoSlot, newBag, cleanBag, extraStat, tickBuffs, packBuffs, applyBuffs, equipped, addMat, matCount, jo, speedMul, buffLeft, giveHide, xpMul, boostOf, lackOx } from "./shop.js";
import { rollArmor, armorHpMul, armorTakeMul, armorAtkMul, armorAspd, armorSpeed, armorTick, armorOnHit, armorOnKill, armorOnHurt, packArmor, applyArmor, wearOf } from "./armor.js";
import { BUILD } from "../net/version.js";
import { WEAPON_SKILLS } from "./skillData.js";
import { TRAIN } from "./trainData.js";
import { SANDBOX } from "./sandboxData.js";
import { TEST_SERVER, TEST_GROUPS } from "./testData.js";
import { TITLES, TITLE_BY_ID, REC_IDS, PARTY, TITLE_BITS, titleUp, titleUpText, titleStat } from "./socialData.js";
import { ONYX, accWorn, oxOf } from "./onyxData.js";
import { STAT_SET, statSets, gearNow, gearWear } from "./statSet.js";   // 세팅 저장 칸 — 룬 · 방어구(12월 22일)
import { cleanXwBits } from "./christmasData.js";   // 단 산타 장신구 — 남의 화면도 그린다(스냅샷 extra.xa)
import { skinLookOf, skinArtPath, skinWornIdx } from "./skinData.js";   // 캐릭터 스킨 · 옷장(11월 29일)
import { oxCount, claimOxDaily, addOx } from "./onyxSource.js";   // 오닉스 얻는 곳 — 일일 의뢰 · 레이스 · 월드보스(11월 27일)
import { ACHIEVES, CODEX_NEED } from "./codexData.js";
import { DROPS, MAT_BY_ID, GIFT, giftsAfter, MATERIALS, matMax, PERSONAL_GIFTS, PERSONAL_ROLLBACKS, PERSONAL_LEVELS, RESET, rollDrop, ENHANCE } from "./itemData.js";
import { REQ_NPCS, REQ_BY_NPC, REQUESTS, QUEST_MASTER, questXpRate, questMatches } from "./requestData.js";
import { armorName, ARMOR_SLOTS, ARMOR_GRADES, armorCap } from "./armorData.js";
import { DUNGEON, DUNGEONS, DG_BY_ID, dgMapId, BOSS_AI, BOSS_NAMES, isRuneDg, RUNE_DG } from "./dungeonData.js";
import { RUNE, RUNE_SUBS, SUB_BY_ID } from "./runeData.js";
import { runeHealIn, runeShieldIn, runeAtkMul, runeHpMul, runeAspdMul, runeCdMul, runeArea, runeFly, runeDashDist, runeDashCd, runeSpd, runeCritAdd, runeCdmgAdd, runeDeal, runeAfterHit, runeOnKill, runeOnSkill, runeOnDash, runeTake, runeAfterHurt, runeRegen, runeTick, runeSum, runeInput, giveRune, runeName, runeUnique } from "./rune.js";   // 룬(12월 11일)
import { ADV, cleanAdvClass, cleanAdvQ, cleanAdvM, ADV_BY_ID } from "./advData.js";
import { DEEP, DEEP_MAPS, DEEP_SPAWN, DEEP_BRUTE, DEEP_SKILL } from "./deepData.js";
import { HIGH, highOn, HIGH_MAPS, HIGH_IDS_1200, HIGH_ELITE_IDS_1200, XMAS_IDS, XMAS_ELITE_IDS, ASTRAL_IDS, ASTRAL_ELITE_IDS, highEnterLv, HIGH_SUMMON, HIGH_SUMMON_IDS, HIGH_SPAWN, HIGH_ELITE, HIGH_BRUTE, eliteId } from "./highData.js";
export { highOn } from "./highData.js";
import { isHighMob, stepHigh, tickHigh, highDeath, highTake, highFlags } from "./highCombat.js";
import { ABYSS, ABYSS_SCALE, ABYSS_REWARD, ABYSS_SHOP_BY_ID, GUARD_BASE, GUARD_IDS, SHARD, floorHp, floorDmg, floorMobs, floorMob, floorGuard, floorTime,
  isGuardFloor, abyssWeek, cleanAw, rollAw, GUARD_BY_TYPE, ABYSS_FIRST, LOOK_BY_ID, ABYSS_JUMP, JUMP_MAX, jumpOf } from "./abyssData.js";
import { gatherStart, tickGather, tickHerbs, packHerbs, herbNear, alchLv, convertOldPotions } from "./alchemy.js";
import { ALCH, HERBS, POTION_CONVERT } from "./alchemyData.js";
import { abOf, ridSeen, ridOk, ridMark, v2Buy, boxOpen, firstClaim, firstClaimAll, rankClaim, lookSet, giveText, lookBits } from "./abyssReward.js";
import { JOB_TUNE, classCut, damageKind, mageHpBonus } from "./jobTuneData.js";
import { ELITE, eliteCount, GRACE, CARD_BY_N, cardText } from "./abyssCardData.js";
import { acBind, acCdMul, acDef, acTakeMul, acSheetCond, acAtkMul, acAspdMul, acRangeMul, acAreaMul, acHpMul, acSpeedMul, acDashDist, acDashCd, acSkillCd, acSkArea, acSkReach, acFar, acFarOf, acFly,
  acCritAdd, acCdmgAdd, acBurnMul, acPoisonMul, acDotDur, acSlowDur, acCc, acStart, acEnd, acChoose, acHealMul, acDeal, acAfterHit,
  acOnDash, acUseCharge, acDodge, acUse, acCast, acSlotUp, acBasic, acNoBasic, acQuiet, acStun, acMobCc, acDot, acHealed, acShields, acShieldBreak, acShieldDur, acShieldMul, acDodged, acZoneDur, acTake, acAfterHurt, acOnKill, acMobTick, acFloorStart, acFloorClear, acFloorShards, acKeepShards, acTick, acPack, acUnpack, acPickTick, acGrantRandom } from "./abyssCards.js";
import { advNullShield, advHealShot, advInput, advOnHit, advDmgMul, advTakeCut, advHurt, advDown, advOnKill, advDuelWin, advAimShot, advLoot, tickAdv, packAdv, applyAdv, stepAdvVisual, advOf, advSkillOf,
  advLowHp, advGiantTake, advPrecFire, advPrecLand, advLeap, advRangeMul, advGunShot, advRaidKill,
  advHpMul, advTakeMul, advHidden, advSpeedMul, advElfShot, advGunReady, advGunFired, advCanExecute, advSkillKill, EXEC_COLOR } from "./advance.js";

export const RPG_CREW_MAX = 16;   // 자리 칸 수 — 스냅샷 줄 차례라 바꾸지 않는다. 들어올 수 있는 사람 수는 RPG_SERVER_CAP
// 서버마다 들어올 수 있는 사람 수 — 1월 1일 사용자가 10명에서 15명으로 늘렸다. 자리 칸 수(RPG_CREW_MAX)를 넘길 수 없다
export const RPG_SERVER_CAP = 15;
// RPG 서버 — 방 코드 없이 모두 서버 1에 모인다. 서버 1이 가득 차면 다음 서버로 넘어간다. 게임 안 ☰ 메뉴에서 옮길 수도 있다.
// (방 만들기 코드에는 숫자 1이 나오지 않아 이 이름과 겹치지 않는다)
export const RPG_SERVERS = ["RPG1", "RPG2", "RPG3", "RPG4"];
// 테스트 모드(?test) 전용 서버 방 — 저장하지 않는다(testData.js · server/src/room.js)
export const RPG_TEST_SERVER = TEST_SERVER;

// 결투 — 1대1 · 2인 파티의 2대2 · 길드 광장의 4대4. 파티 창에서 신청하고 상대가 수락하면 둘만 결투장 칸(MAPS.arena.rings) 하나로 옮겨 간다.
// ready 초를 센 뒤 싸우고, 한 사람이 쓰러지거나 time 초가 지나면(무승부) 끝난다. end 초 뒤 둘 다 원래 자리로 돌아가고 체력이 찬다.
// 피해 배율·시전별 상한·회복·보호막은 duelBalance.js의 DUEL로 조절한다. 결투장에서는 자동 평타가 꺼진다. 신청은 reqT 초 동안 기다린다.
// 명예 — 이기면 진 사람 주간 명예의 honorRate 에 honorBase 를 더한 만큼 주간 명예가 오르고(총 명예에도 기록), 진 사람은 주간 명예에서 같은 만큼 잃는다(honorData.js). 경험치 · 코인은 없다
// 결투장 칸 크기 — 좁다는 의견으로 키웠다(10월 20일). 예전 rx 540 · ry 380 · 칸 사이 1300
const ARENA_RING = { rx: 820, ry: 560, gap: 1850, x0: 1000, y: 900 };
const ARENA_GUILD = { x0: 9620, y: 1030, gap: 4140, w: 24110 };   // 4대4 전용 칸(duelMapData.js) — 끝에 서도 옆 칸이 화면에 들어오지 않게 띄운다. w 는 결투장 전체 너비
export const honorGain = (loserHonor) => Math.round((loserHonor || 0) * DUEL.honorRate) + DUEL.honorBase;

// 대쉬 — 모든 캐릭터의 기본 스킬(F). 누른 방향으로 dist 만큼 time 초에 달려 나가고, inv 초 동안 맞지 않는다
export const DASH = { dist: 230, time: 0.16, inv: 0.3, cd: 4 };
// 손님 화면의 내 위치 맞추기 — 방장 위치는 늘 조금 옛것이라, 지금 위치가 아니라 "같은 때의 내 위치"와 견준다.
// 방장이 "네 몇 번 누름을 몇 ms 전에 받았다"를 알려 주면, 그 때의 내 위치(hist)와의 차이만큼만 고친다
export const SYNC = {
  hist: 2,      // 내 위치 기록을 이만큼(초) 남긴다
  fix: 28,      // 차이가 이만큼(px) 넘을 때만 고친다 — 작은 차이는 그대로 둔다(실측 16 이면 평소에도 자잘하게 당겨졌다)
  rate: 8,      // 고칠 차이를 초당 이 몫씩 나눠 옮긴다 — 한 번에 튀지 않게
  jump: 260,    // 차이가 이만큼 넘으면 한 번에 옮긴다(워프 · 되살아남처럼 정말 자리가 바뀐 때)
};
// 마우스 오른쪽 클릭 이동(롤식) — 목적지 h.dest 로 걷는다. 키보드와 같은 걷기 식(속도 · 세로 squash)을 쓰고 서버 · 방장 · 손님 화면이 같은 rpgWalk 를 돈다.
export const MOVE = {
  arrive: 6,        // 목적지에서 이 안(px)이면 닿은 것으로 본다 — 한 걸음이 이보다 길면 그 걸음 안에서 닿은 것으로 친다
  pad: 20,          // 분수 · 노점 둘레로 비켜 걸을 때 장애물 반지름에 더하는 몸 반지름(px) — keepIn 이 밀어내는 거리와 같다
  stuckFrac: 0.3,   // 한 걸음 중 이 몫도 못 나아가면 막힌 것으로 센다
  stuckT: 0.35,     // 막힌 채로 이만큼(초) 지나면 목적지를 버린다
  steer: 1,         // 1 이면 둥근 장애물 둘레로 비켜 걷는다(0 이면 부딪혀 미끄러지다 멈춘다)
  probe: 180,       // 비켜 걸을 때 앞이 트였는지 내다보는 길이(px)
  turn: Math.PI / 12,   // 방향을 틀어 보는 한 칸(15도) — 180도까지 센다
  flip: 3,          // 도는 쪽을 바꾸는 기준 — 반대쪽이 이만큼(칸) 넘게 덜 틀어도 되면 바꾼다
  free: 0.4,        // 이만큼(초) 곧장 가도 되면 도는 쪽 기억을 지운다
  prog: 8,          // 목적지와의 거리가 가장 가까웠던 때보다 이만큼(px) 더 가까워져야 나아간 것으로 센다
  progT: 3,         // 나아가지 못한 채 이만큼(초) 지나면 목적지를 버린다 — 좁은 틈에서 왔다 갔다 하는 것을 끝낸다
  look: 0.38,       // 걷는 쪽의 좌우 · 위아래 몫이 이보다 커야 그쪽을 바라본다 — 8방향으로 끊어 그림이 떨지 않게(sin 22.5도)
  max: 1e5,         // 받은 좌표가 이보다 크면 버린다
};
export const RPG = {
  heroHp: 190,
  rangeMul: 1.25,        // 탑 사거리보다 조금 넓게
  spd: 250,              // 영웅이 걷는 속도
  squash: 0.78,          // 비스듬히 내려다보는 땅이라 위아래 거리는 좁게 센다
  skillCd: 20,
  down: 5,               // 쓰러지면 이만큼 뒤에 광장에서 일어난다
  calm: 2.5,             // 이만큼 맞지 않으면 체력이 저절로 차오른다
  calmRegen: 0.03,       // 그때 초당 차오르는 몫 (최대 체력 대비)
  talkR: 100,            // 이만큼 가까우면 말을 걸 수 있다
  edge: 40,
};

/* 맵 — 광장 · 토끼 사냥터 · 늑대 사냥터. 문에 들어서면 반대쪽 맵의 at 자리로 옮겨 간다.
   zone 은 몹이 나오는 가로 구간이다. 입구 쪽이 낮은 레벨, 끝으로 갈수록 높은 레벨이 나온다.
   bg 는 바탕 그림 이름, tile 은 그 그림이 덮는 가로 폭 — 맵이 더 넓으면 좌우로 뒤집어 이어 붙인다. */
// 북쪽 마을 문을 가리지 않도록 명예판을 왼쪽에 둔다. 그림·대화·충돌이 같은 좌표를 쓴다.
export const HONOR_BOARD = { ...pz("honor", 700, 256), r: 40 };   // 새 배치는 북쪽 문 오른쪽(plazaLayout.js)
export const MAPS = {
  plaza: {
    id: "plaza", name: "광장", w: 1800, h: 1200, top: 170, safe: true, spawn: pzA("spawn", [900, 820]), bg: PLAZA_NEW ? "plaza-v3" : undefined,   // 새 배치 바닥 — Codex 그림(원본 design/plaza-floor/codex-plaza-v3.webp, 기준은 make_v2.py 의 plaza-v2)
    gates: [{ ...pz("fieldGate", 1690, 660), r: 64, to: "field", at: [240, 920], label: "사냥문" },
      { x: TRAIN.gate.x, y: TRAIN.gate.y, r: 56, to: "train", at: TRAIN.spawn, label: "훈련장" }],   // 왼쪽 — 허수아비 더미 · 교관(trainData.js)
    // 가운데 분수 · 상점 노점 · 명예 순위판 · 의뢰 NPC
    blocks: [{ x: 900, y: 620, r: 96 }, ...SHOPS.map((sh) => ({ x: sh.x, y: sh.y - 6, r: 48 })), { x: HONOR_BOARD.x, y: HONOR_BOARD.y - 4, r: HONOR_BOARD.r },
      ...REQ_NPCS.map((n) => ({ x: n.x, y: n.y - 4, r: 18 })), { x: DUNGEON.npc.x, y: DUNGEON.npc.y - 4, r: 18 },
      {x:WORLD_BOSS.portal.x,y:WORLD_BOSS.portal.y,r:38},{...GUILD_HALL.door,r:35},
      { x: ADV.npc.x, y: ADV.npc.y - 4, r: 18 },   // 전직 교관
      { x: DEEP.door.x, y: DEEP.door.y - 6, r: 34 },   // 계몽의 문(deepData.js)
      { x: MARKET.npc.x, y: MARKET.npc.y - 6, r: 40 },   // 장터 게시판(marketData.js)
      { x: ABYSS.gate.x, y: ABYSS.gate.y - 10, r: ABYSS.gate.r },   // 심연의 탑 입구(abyssData.js)
      { x: RACE.npc.x, y: RACE.npc.y - 4, r: 18 },   // 레이스 관리인(raceData.js)
      // 던전 입구 — 양쪽 돌기둥과 계단 구덩이
      ...[-1, 1].map((k) => ({ x: DUNGEON.gate.x + k * (DUNGEON.gate.w / 2 + 16), y: DUNGEON.gate.y - 4, r: 22 })),
      ...[-1, 0, 1].map((k) => ({ x: DUNGEON.gate.x + k * 48, y: DUNGEON.gate.y + 44, r: 42 }))],
    // 상점 — 자리와 이름은 shopData.js 의 SHOPS. 위쪽 문 왼쪽은 명예 순위판(결투 명예 순위를 본다).
    // 의뢰 NPC 셋 — requestData.js 의 REQ_NPCS. 말을 걸면 의뢰 창이 열린다
    npcs: [
      ...SHOPS.map((sh) => ({ id: `shop-${sh.id}`, shop: sh.id, name: sh.name, keeper: sh.keeper, x: sh.x, y: sh.y })),
      { id: "honor", board: 1, name: "명예 순위", keeper: "명예의 전당", x: HONOR_BOARD.x, y: HONOR_BOARD.y },
      ...REQ_NPCS.map((n) => ({ id: `req-${n.id}`, req: n.id, name: n.name, x: n.x, y: n.y })),
      ...(XMAS_SHOW ? [{ id: "event-master", eventMaster: true, name: "이벤트 마스터", ...ICE_FISHING_MAP.entrance }] : []),
      { id: "dungeon", dungeon: 1, name: "던전 관리인", x: DUNGEON.npc.x, y: DUNGEON.npc.y },   // 던전 입장 창(dungeonData.js)
      {id:'worldboss',worldBoss:1,name:'월드보스 성역',x:WORLD_BOSS.portal.x,y:WORLD_BOSS.portal.y},
      {id:'guilddoor',guildDoor:1,name:'길드 문',...GUILD_HALL.door},   // 길드가 있으면 길드 광장, 없으면 길드 찾기(guildData.js GUILD_HALL)
      { id: "adv", adv: 1, name: "전직 교관", x: ADV.npc.x, y: ADV.npc.y },   // 200레벨 1차 전직 — 시험 · 확정 창(advData.js)
      { id: "deep", deep: 1, name: "계몽의 문", x: DEEP.door.x, y: DEEP.door.y },   // 400~800레벨 사냥터 — 계몽의 눈 만들기 · 입장 창(deepData.js)
      { id: "market", market: 1, name: "장터 게시판", x: MARKET.npc.x, y: MARKET.npc.y },
      { id: "race", race: 1, name: "레이스 관리인", x: RACE.npc.x, y: RACE.npc.y },   // 광장 미니게임 몹 레이스 — 참가 창(RacePanel.jsx)
      { id: "abyss", abyss: 1, name: "심연의 탑", x: ABYSS.gate.x, y: ABYSS.gate.y },   // 끝없이 오르는 협동 도전 — 입장 · 순위 · 교환 창(AbyssPanel.jsx)   // 올려 두면 나중에 팔리는 게시판 — 창은 화면이 연다(MarketPanel.jsx)
    ],
  },
  field: {
    id: "field", name: "토끼 사냥터", w: 3800, h: 1700, top: 170, spawn: [240, 920], bg: "field", tile: 2600,
    gates: [
      { x: 90, y: 920, r: 64, to: "plaza", at: pzA("fieldBack", [1560, 700]), label: "광장" },
      { x: 3700, y: 920, r: 64, to: "wolf", at: [260, 920], label: "늑대 사냥터 · 10~20레벨" },
    ],
    blocks: [],
    npcs: [{ id: "hunter", name: "사냥꾼", x: 430, y: 740 }],
    zone: [300, 3500],
    paths: [[[3760, 920], [3580, 920], [3420, 880], [3260, 900]]],   // 늑대 사냥터로 가는 흙길
  },
  wolf: {
    id: "wolf", name: "늑대 사냥터", w: 3600, h: 1700, top: 170, spawn: [260, 920], bg: "field", tile: 2600,
    tint: "rgba(16,34,22,0.32)",                  // 숲이 깊어 조금 어둡다
    gates: [
      { x: 90, y: 920, r: 64, to: "field", at: [3520, 920], label: "토끼 사냥터" },
      { x: 3510, y: 920, r: 64, to: "boar", at: [260, 920], label: "멧돼지 사냥터 · 20~50레벨" },
    ],
    blocks: [],
    npcs: [],
    zone: [520, 3300],
    paths: [[[3570, 920], [3400, 920], [3240, 880], [3080, 900]]],   // 멧돼지 사냥터로 가는 흙길
  },
  boar: {
    id: "boar", name: "멧돼지 사냥터", w: 4200, h: 1700, top: 170, spawn: [260, 920], bg: "field", tile: 2600,
    tint: "rgba(70,48,20,0.24)",                  // 메마른 흙빛 숲
    gates: [
      { x: 90, y: 920, r: 64, to: "wolf", at: [3400, 920], label: "늑대 사냥터" },
      { x: 4110, y: 920, r: 64, to: "gorilla", at: [260, 920], label: "고릴라 사냥터 · 50~100레벨" },
    ],
    blocks: [],
    npcs: [],
    zone: [520, 3950],
    paths: [[[4170, 920], [4000, 920], [3840, 880], [3680, 900]]],   // 고릴라 사냥터로 가는 흙길
  },
  gorilla: {
    id: "gorilla", name: "고릴라 사냥터", w: 4600, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600,
    tint: "rgba(16,64,36,0.30)",                  // 짙은 밀림
    gates: [
      { x: 90, y: 920, r: 64, to: "boar", at: [3990, 920], label: "멧돼지 사냥터" },
      { x: 4510, y: 920, r: 64, to: "goblin", at: [260, 920], label: "고블린 사냥터 · 100~130레벨" },
    ],
    blocks: [],
    npcs: [],
    zone: [520, 4350],
    paths: [[[4570, 920], [4400, 920], [4240, 880], [4080, 900]]],   // 고블린 사냥터로 가는 흙길
  },
  // 100레벨 넘어서는 세 곳 — 몹이 더 멀리서 알아채고, 더 오래 쫓고, 둘레의 같은 무리를 불러 함께 덤빈다(BRUTE)
  goblin: {
    id: "goblin", name: "고블린 사냥터", w: 4600, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600,
    tint: "rgba(52,60,22,0.34)",                  // 축축한 늪지
    gates: [
      { x: 90, y: 920, r: 64, to: "gorilla", at: [4390, 920], label: "고릴라 사냥터" },
      { x: 4510, y: 920, r: 64, to: "orc", at: [260, 920], label: "오크 사냥터 · 130~160레벨" },
    ],
    blocks: [],
    npcs: [],
    zone: [520, 4350],
    paths: [[[4570, 920], [4400, 920], [4240, 880], [4080, 900]]],
  },
  orc: {
    id: "orc", name: "오크 사냥터", w: 4800, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600,
    tint: "rgba(92,48,28,0.34)",                  // 붉은 바위 언덕
    gates: [
      { x: 90, y: 920, r: 64, to: "goblin", at: [4390, 920], label: "고블린 사냥터" },
      { x: 4710, y: 920, r: 64, to: "ogre", at: [260, 920], label: "오우거 사냥터 · 160~200레벨" },
    ],
    blocks: [],
    npcs: [],
    zone: [520, 4550],
    paths: [[[4770, 920], [4600, 920], [4440, 880], [4280, 900]]],
  },
  ogre: {
    id: "ogre", name: "오우거 사냥터", w: 5000, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600,
    tint: "rgba(30,26,46,0.40)",                  // 어두운 골짜기
    gates: [
      { x: 90, y: 920, r: 64, to: "orc", at: [4590, 920], label: "오크 사냥터" },
      { x: 4910, y: 920, r: 64, to: "skeletal", at: [260, 920], label: "스켈레톤 사냥터 · 200~230레벨" },
    ],
    blocks: [],
    npcs: [],
    zone: [520, 4850],
  },
  // 결투장 — 문이 없다. 결투를 수락하면 비어 있는 칸(rings)으로 둘이 옮겨 오고, 끝나면 원래 자리로 돌아간다
  arena: {
    id: "arena", name: "결투장", w: ARENA_GUILD.w, h: 1900, top: 170, pvp: true, spawn: [ARENA_RING.x0, ARENA_RING.y], bg: "field", tile: 2600,
    tint: "rgba(96,64,36,0.30)",                  // 모래빛 — 바닥 무늬는 rpgArt.js drawArenaFloor
    gates: [],
    blocks: [],
    npcs: [],
    rings: [...[0, 1, 2, 3].map((i) => ({ x: ARENA_RING.x0 + i * ARENA_RING.gap, y: ARENA_RING.y, rx: ARENA_RING.rx, ry: ARENA_RING.ry })),   // 칸 하나에 결투 하나
      ...guildRings(ARENA_GUILD.x0, ARENA_GUILD.y, ARENA_GUILD.gap)],   // 뒤 네 칸은 4대4 전용
  },
};
// 스냅샷은 이 차례로 맵을 싣는다 — 새 맵은 뒤에만 더한다
const MAP_IDS = ["plaza", "field", "wolf", "boar", "gorilla", "arena", "goblin", "orc", "ogre"];
/* 던전 — 던전마다 칸(slots)만큼 맵을 따로 둔다(id "stone1-0" 처럼). 문이 없고 화면의 "나가기"로 광장에 돌아간다.
   dungeon 이 있는 맵에서는 워프 · 투명화를 쓸 수 없다(shop.js) */
const dgMaps = (d) => {
  for (let slot = 0; slot < DUNGEON.slots; slot++) {
    const id = dgMapId(d.id, slot);
    MAPS[id] = {
      id, name: `${d.name} ${slot + 1}`, w: DUNGEON.w, h: DUNGEON.h, top: 170, spawn: [DUNGEON.w / 2, (170 + DUNGEON.h) / 2], bg: "field", tile: 2600,
      tint: d.tint, dungeon: d.id, slot, gates: [], blocks: (d.pillars || []).map(([x, y, r]) => ({ x, y, r: r || 46 })), npcs: [],
      ...(d.late ? { top: 300, spawn: [DUNGEON.w * 0.3, (300 + DUNGEON.h) / 2] } : {}),   // 룬 던전 — 위쪽 벽 그림이 더 높다 · 보스 반대편에 선다
    };
    MAP_IDS.push(id);
  }
};
DUNGEONS.filter((d) => !d.late).forEach(dgMaps);   // 룬 던전(late)은 맵 차례 맨 뒤에서 더한다
// 훈련장 — 허수아비 더미를 치며 스킬을 시험한다(trainData.js). 던전 칸 뒤에 붙는다(맵 차례는 뒤에만 더한다)
MAPS.train = {
  id: "train", name: "훈련장", w: TRAIN.map.w, h: TRAIN.map.h, top: 170, spawn: TRAIN.spawn, bg: "field", tile: 2600, train: 1,
  tint: "rgba(70,50,20,0.18)",
  gates: [{ x: 90, y: 920, r: 64, to: "plaza", at: TRAIN.plazaAt, label: "광장" }],
  blocks: [...TRAIN.dummies.map(([x, y]) => ({ x, y: y - 4, r: 22 })), { x: TRAIN.npc.x, y: TRAIN.npc.y - 4, r: 18 }],
  npcs: [{ id: "trainer", train: 1, name: "훈련 교관", x: TRAIN.npc.x, y: TRAIN.npc.y }],
};
/* 200레벨 넘어서는 여섯 곳 — 30레벨 단위 테마(언데드: 스켈레톤 → 좀비 → 마법사, 인조 몬스터: 골렘 → 키메라 → 포식거미).
   오우거 사냥터 끝에서 이어지는 한 줄 길이다. 훈련장 뒤에 붙는다(맵 차례는 뒤에만 더한다) */
export const FAR_MAPS = [
  { id: "skeletal", name: "스켈레톤 사냥터", lv: [200, 230], w: 5000, tint: "rgba(34,40,54,0.44)" },       // 차가운 돌무덤
  { id: "zombie", name: "좀비 사냥터", lv: [230, 260], w: 5200, tint: "rgba(40,62,30,0.44)" },            // 썩은 늪
  { id: "necro", name: "언데드 마법사 사냥터", lv: [260, 300], w: 5400, tint: "rgba(56,30,74,0.46)" },     // 보랏빛 마력이 서린 폐허
  { id: "golem", name: "골렘 사냥터", lv: [300, 330], w: 5600, tint: "rgba(86,74,56,0.34)" },             // 돌가루 날리는 채석장
  { id: "chimera", name: "키메라 사냥터", lv: [330, 360], w: 5800, tint: "rgba(92,40,36,0.36)" },         // 붉은 바위 협곡
  { id: "spider", name: "포식거미 사냥터", lv: [360, 400], w: 6000, tint: "rgba(24,20,36,0.52)" },       // 거미줄 걸린 어두운 숲
];
FAR_MAPS.forEach((f, i) => {
  const prev = i ? FAR_MAPS[i - 1] : { id: "ogre", name: "오우거 사냥터", w: MAPS.ogre.w };
  const next = FAR_MAPS[i + 1];
  MAPS[f.id] = {
    id: f.id, name: f.name, w: f.w, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600, tint: f.tint,
    gates: [
      { x: 90, y: 920, r: 64, to: prev.id, at: [prev.w - 410, 920], label: prev.name },
      ...(next ? [{ x: f.w - 90, y: 920, r: 64, to: next.id, at: [260, 920], label: `${next.name} · ${next.lv[0]}~${next.lv[1]}레벨` }] : []),
    ],
    blocks: [], npcs: [], zone: [520, f.w - 150],
  };
  MAP_IDS.push(f.id);
});
MAP_IDS.push("train");
// 격자 연습장(?sandbox, sandboxData.js) — 이 기기에서만 도는 세계에서만 쓴다. 스냅샷 맵 차례(MAP_IDS)에는 넣지 않는다.
// train 이라 전직 시험 · 보상을 세지 않고, grid 면 rpgArt.js 가 바닥을 격자로 그린다
MAPS[SANDBOX.id] = { id: SANDBOX.id, name: SANDBOX.name, w: SANDBOX.map.w, h: SANDBOX.map.h, top: SANDBOX.top, spawn: SANDBOX.spawn,
  train: 1, grid: 1, sandbox: 1, gates: [], blocks: [], npcs: [] };
MAPS.worldboss={id:"worldboss",name:"월드보스 성역",w:WORLD_BOSS.w,h:WORLD_BOSS.h,top:170,spawn:WORLD_BOSS.spawn,bg:"field",tile:2600,tint:"rgba(40,28,45,.3)",worldBoss:1,gates:[],blocks:[],npcs:[]};
MAP_IDS.push("worldboss");
for(let slot=0;slot<GUILD.slots;slot++){
  const id=guildMap(slot);MAP_IDS.push(id);
  MAPS[id]={id,name:'길드 토벌',w:GUILD.w,h:GUILD.h,top:170,spawn:GUILD.spawn,bg:'field',tile:2600,tint:'rgba(43,35,67,.3)',dungeon:'guild',guildRaid:1,gates:[],blocks:[],npcs:[]};
}
// 길드 광장 — 길드마다 칸 하나(guild.js guildHallOf). 싸울 수 없는 곳(safe). 왼쪽 문으로 광장의 길드 문 앞에 나간다
for(let slot=0;slot<GUILD_HALL.slots;slot++){
  const id=guildHallMap(slot),H=GUILD_HALL;MAP_IDS.push(id);
  MAPS[id]={id,name:'길드 광장',w:H.w,h:H.h,top:170,safe:true,spawn:H.spawn,bg:'field',tile:2600,tint:'rgba(70,58,96,.28)',guildHall:1,
    gates:[{x:H.exit.x,y:H.exit.y,r:60,to:'plaza',at:[H.door.x+70,H.door.y+90],label:'광장'}],
    blocks:[{x:H.statue.x,y:H.statue.y,r:40},{x:H.raidDoor.x,y:H.raidDoor.y,r:38},{x:H.duelDoor.x,y:H.duelDoor.y,r:38}],
    npcs:[{id:'guild',guild:1,name:'여신 조각상',...H.statue},{id:'guildraid',guildRaidDoor:1,name:'토벌전 문',...H.raidDoor},{id:'guildduel',guildDuelDoor:1,name:'결투 문',...H.duelDoor}]};
}
// 400~800레벨 사냥터(deepData.js) — 광장의 계몽의 문으로만 들어간다(rpgDeep). 첫 맵 왼쪽 문은 광장의 문 앞으로, 나머지는 앞뒤 구역으로 잇는다
DEEP_MAPS.forEach((f, i) => {
  const prev = DEEP_MAPS[i - 1], next = DEEP_MAPS[i + 1];
  MAPS[f.id] = {
    id: f.id, name: f.name, w: f.w, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600, tint: f.tint, deep: 1,
    gates: [
      prev ? { x: 90, y: 920, r: 64, to: prev.id, at: [prev.w - 410, 920], label: prev.name } : { x: 90, y: 920, r: 64, to: "plaza", at: DEEP.exitAt, label: "광장" },
      ...(next ? [{ x: f.w - 90, y: 920, r: 64, to: next.id, at: [260, 920], label: `${next.name} · ${next.lv[0]}~${next.lv[1]}레벨` }] : []),
    ],
    blocks: [], npcs: [], zone: [520, f.w - 150],
  };
  MAP_IDS.push(f.id);
});

/* 심연의 탑(abyssData.js) — 칸(ABYSS.slots)마다 맵 하나("abyss-0" …). 광장의 탑 입구로만 들어가고 화면의 "나가기"로 돌아간다.
   dungeon 을 두어 던전처럼 다룬다(워프 · 투명화 막기, 코드 바닥 그림). 맵 차례는 뒤에만 더한다 */
export const abyssMap = (slot) => `abyss-${slot}`;
for (let slot = 0; slot < ABYSS.slots; slot++) {
  const id = abyssMap(slot);
  MAPS[id] = {
    id, name: `심연의 탑 ${slot + 1}`, w: ABYSS.w, h: ABYSS.h, top: 170, spawn: [ABYSS.w / 2, (170 + ABYSS.h) / 2], bg: "field", tile: 2600,
    tint: "rgba(20,24,52,0.5)", dungeon: "abyss", abyss: 1, slot, gates: [], blocks: [], npcs: [],
  };
  MAP_IDS.push(id);
}
// 몹 레이스 트랙(raceData.js · race.js) — 레이스 관리인에게 참가한 사람만 옮겨 온다. 싸울 수 없고(safe) 걷지 않는다(위치는 레이스가 정한다). 맵 차례는 뒤에만 더한다
MAPS[RACE_MAP] = {
  id: RACE_MAP, name: "몹 레이스 트랙", w: RACE.map.w, h: RACE.map.h, top: 170, safe: true, race: 1, spawn: [RACE.startX, RACE.laneY0], bg: "field", tile: 2600,
  tint: "rgba(90,70,40,0.16)", gates: [], blocks: [], npcs: [],
};
MAP_IDS.push(RACE_MAP);
// 새 맵은 반드시 기존 스냅샷 목록 맨 뒤에 붙인다.
MAPS[VILLAGE.id] = {
  id: VILLAGE.id, name: VILLAGE.name, w: VILLAGE.w, h: VILLAGE.h, top: VILLAGE.top,
  safe: true, village: 1, spawn: VILLAGE.spawn,
  gates: [{...VILLAGE.exit, to: 'plaza', at: VILLAGE.plazaAt, label: '광장', villageGate: 1}],
  blocks: villageBlocks(),
  npcs: [...VILLAGE_NPCS.map(n=>({...n,village:1})), ...VILLAGE_SIGHTS.map(n=>({...n,village:1,sight:1}))],
};
MAP_IDS.push(VILLAGE.id);
MAPS.plaza.gates.push({...VILLAGE.gate, to: VILLAGE.id, at: VILLAGE.spawn, label: VILLAGE.name, villageGate: 1});
/* 메인 스토리 1부 맵(storyData.js) — 임시 버전. 싸울 수 없는 곳이고, 지금은 관리자 /이동 으로만 들어간다.
   마을에는 1부 인물 · 시설을 더한다. 맵 차례는 뒤에만 더한다 */
const storyNpcs = (id) => [...storyNpcsOf(id).map(n=>({...n,village:1,story:1})), ...storySightsOf(id).map(n=>({...n,village:1,story:1,sight:1}))];
MAPS[VILLAGE.id].npcs.push(...storyNpcs(VILLAGE.id));
MAPS[VILLAGE.id].npcs.push({ id: "erden-board", bbs: 1, name: "마을 게시판", x: BOARD.npc.x, y: BOARD.npc.y });   // 에르덴 마을 게시판 — 그림은 마을 소품 'notice', 창은 화면이 연다(BoardPanel.jsx)
MAPS[VILLAGE.id].blocks.push(...storyBlocks(VILLAGE.id));
STORY_MAPS.forEach((m) => {
  const vg = STORY_GATES.find((q) => q.to === m.id) || STORY_GATES.find((q) => q.to === RUIN_CHAIN[0] && RUIN_CHAIN.includes(m.id));   // 마을의 그 장소 문 앞으로 돌아온다
  const {to = VILLAGE.id, at = vg ? vg.back : VILLAGE.spawn, label = VILLAGE.name, ...exit} = m.exit;
  // 봉인 유적 넷은 오른쪽 문으로 다음 유적(마지막은 중앙 제어 시설), 왼쪽 문으로 앞 유적에 간다
  const ri = RUIN_CHAIN.indexOf(m.id), chain = [];
  if (ri >= 0) {
    const next = RUIN_CHAIN[ri + 1] || 'core', prev = RUIN_CHAIN[ri - 1];
    chain.push({x: 2130, y: 760, r: 54, to: next, at: next === 'core' ? STORY_MAPS.find((q) => q.id === 'core').spawn : [260, 760],
      label: STORY_MAPS.find((q) => q.id === next).name, storyGate: 1});
    if (prev) chain.push({x: 70, y: 760, r: 54, to: prev, at: [1940, 760], label: STORY_MAPS.find((q) => q.id === prev).name});
  }
  MAPS[m.id] = {
    id: m.id, name: m.name, w: m.w, h: m.h, top: 170, safe: true, story: 1, chapter: m.ch, spawn: m.spawn,
    gates: [{...exit, to, at, label, villageGate: 1}, ...(m.links || []).map(l => ({...l, villageGate: 1, storyGate: 1})), ...chain.map((l) => ({...l, villageGate: 1}))],
    blocks: storyBlocks(m.id), npcs: storyNpcs(m.id),
  };
  MAP_IDS.push(m.id);
});
// 마을의 이야기 장소 문 — 이야기를 그 장소까지 진행해야 열린다(storyQuestData.js storyGateOpen)
STORY_GATES.forEach((q) => MAPS[VILLAGE.id].gates.push({x: q.x, y: q.y, r: 46, to: q.to, at: MAPS[q.to].spawn, label: q.label || MAPS[q.to].name, villageGate: 1, storyGate: 1}));

/* 800~1200레벨 사냥터(highData.js) — 타락한 천궁 오른쪽 문에서 차례로 잇는다. 마지막 지역 오른쪽 문은 광장으로 돌아간다.
   high 표시가 있는 문은 열렸을 때만 보이고 지나간다(highOn — 지금은 테스트 서버만). 맵 차례는 뒤에만 더한다 */
const highLabel = (d) => `${d.name} · ${d.lv[0]}~${d.lv[1]}레벨`;
/* 12월 15일 — 1200~1600 크리스마스 8곳(XMAS_MAPS)이 최초의 명령실 오른쪽 문에서 이어진다. 그 문은 HIGH.xmasLv(1200)부터 지나간다(minLv).
   크리스마스 맵 차례(MAP_IDS)는 맨 끝(웨폰마스터 각성 시험장 다음)에 더한다.
   12월 26일 — 1600~2200 별의 순례길 12곳(ASTRAL_MAPS)이 검은 성탄의 종탑 오른쪽 문에서 이어진다(HIGH.astralLv 1600부터). 맵 차례는 총사 각성 맵 다음 맨 끝 */
HIGH_MAPS.forEach((f, i) => {
  const prev = i ? HIGH_MAPS[i - 1] : { id: HIGH.from, name: MAPS[HIGH.from].name, w: MAPS[HIGH.from].w }, next = HIGH_MAPS[i + 1];
  const xmas = XMAS_IDS.includes(f.id), astral = ASTRAL_IDS.includes(f.id), minLv = highEnterLv(f.id);
  const nextLv = next ? highEnterLv(next.id) : minLv;   // 다음 구역이 더 높은 레벨부터면 그 문에 레벨을 건다
  MAPS[f.id] = {
    id: f.id, name: f.name, w: f.w, h: 1800, top: 170, spawn: [260, 920], bg: "field", tile: 2600, deep: 1, high: 1,
    ...(xmas ? { xmasField: 1 } : {}), ...(astral ? { astralField: 1 } : {}), minLv,
    gates: [
      { x: 90, y: 920, r: 64, to: prev.id, at: [prev.w - 410, 920], label: prev.name, high: 1 },
      next ? { x: f.w - 90, y: 920, r: 64, to: next.id, at: [260, 920], label: highLabel(next), high: 1, ...(nextLv > minLv ? { minLv: nextLv } : {}) }
        : { x: f.w - 90, y: 920, r: 64, to: "plaza", at: MAPS.plaza.spawn, label: "광장으로 귀환", high: 1 },
    ],
    blocks: [], npcs: [], zone: [520, f.w - 150],
  };
  if (!xmas && !astral) MAP_IDS.push(f.id);
});
/* BLOOD-001 폐쇄 연구시설(bloodJobData.js BLOOD_LAB) — 단서 두 개로 연 입구에서만 들어온다. 1인 시험 표적은 들어온 사람마다 세운다. 맵 차례는 뒤에만 */
MAPS[BLOOD_LAB.id] = {
  id: BLOOD_LAB.id, name: BLOOD_LAB.name, w: BLOOD_LAB.w, h: BLOOD_LAB.h, top: 170, spawn: BLOOD_LAB.spawn, bg: "field", tile: 2600, bloodLab: 1,
  tint: "rgba(40,6,14,0.55)", gates: [{ ...BLOOD_LAB.exit, to: "plaza", at: BLOOD_LAB.plazaAt, label: "광장" }], blocks: [], npcs: [],
};
MAP_IDS.push(BLOOD_LAB.id);
/* 에르덴 도서관 1 · 2층(libraryData.js, 11월 16일) — 이야기 맵과 같은 틀(story)이고 늘 열려 있다. 마을 북쪽 길의 도서관 문 ↔ 1층 ↔ 계단 ↔ 2층. 맵 차례는 뒤에만 */
LIBRARY_MAPS.forEach((m) => {
  const {to, at, label, ...exit} = m.exit;
  MAPS[m.id] = {
    id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, library: 1, spawn: m.spawn,
    gates: [{...exit, to, at, label, villageGate: 1, libGate: exit.dir || 'door'}, ...(m.stairs ? [{...m.stairs, villageGate: 1, libGate: m.stairs.dir}] : [])],
    blocks: storyBlocks(m.id), npcs: storyNpcs(m.id),
  };
  MAP_IDS.push(m.id);
});
MAPS[VILLAGE.id].gates.push({...LIBRARY.door, to: LIBRARY_MAPS[0].id, at: LIBRARY_MAPS[0].spawn, label: LIBRARY.building.name, villageGate: 1, libGate: 'door'});
/* Gambler 002 황금 카지노 뒷방(gamblerData.js GM_CASINO) — 단서 둘로 연 칩 상자에서만 들어온다. 1인 시험 표적은 들어온 사람마다 세운다. 맵 차례는 뒤에만(도서관 다음) */
MAPS[GM_CASINO.id] = {
  id: GM_CASINO.id, name: GM_CASINO.name, w: GM_CASINO.w, h: GM_CASINO.h, top: 170, spawn: GM_CASINO.spawn, bg: "field", tile: 2600, casino: 1,
  tint: "rgba(34,24,8,0.6)", gates: [{ ...GM_CASINO.exit, to: "plaza", at: GM_CASINO.plazaAt, label: "광장" }], blocks: [], npcs: [],
};
MAP_IDS.push(GM_CASINO.id);
RQ_MAPS.forEach(id => {
  MAPS[id] = {id, name:"제3격리실", w:1800, h:1400, top:170, spawn:RQ.spawn, bg:"field", tile:2600, bloodLab:1, requiem:1, blocks:[], npcs:[],
    tint:"rgba(25,8,12,0.7)", gates:[{x:900,y:1310,r:60,to:"bloodlab",at:[1100,500],label:"폐쇄 연구시설"}]};
  MAP_IDS.push(id);
});
/* Engineer 003 획득 루트(engineerQuestData.js, 11월 19일) — 탐험 맵 16곳. 시험장(eng-trial)만 싸울 수 있다. 사냥터로 가는 출구는 없다. 맵 차례는 뒤에만 */
EQ_MAPS.forEach((m) => {
  // eqGate: 바닥 빛 · 이름표(+ hatch 면 승강판)만 그린다 — 문은 바닥 그림에 있다(engineerQuestArt.js drawEqExit)
  const gates = EQ_EXITS.filter((q) => q.map === m.id).map((q) => ({ x: q.at[0], y: q.at[1], r: q.r, to: q.to, at: q.back, label: q.label, hatch: q.hatch, eqGate: 1 }));
  const se = EQ_SITE_EXIT.at[m.id];
  if (EQ_SITE_MAPS.includes(m.id)) gates.push({ x: se.at[0], y: se.at[1], r: EQ_SITE_EXIT.r, to: EQ_SITE_EXIT.to, at: EQ_SITE_EXIT.back, label: EQ_SITE_EXIT.label, hatch: se.hatch, eqGate: 1 });
  MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: !m.fight, story: 1, eq: 1, spawn: m.spawn, gates, blocks: [], npcs: [] };
  MAP_IDS.push(m.id);
});
MAPS[VILLAGE.id].gates.push({ x: EQ_VILLAGE.door.x, y: EQ_VILLAGE.door.y, r: EQ_VILLAGE.door.r, to: EQ_MAPS[0].id, at: EQ_MAPS[0].spawn, label: EQ_MAPS[0].name, villageGate: 1, libGate: 'door' });   // 바닥 빛 · 이름표만(도서관 문과 같은 꼴)
/* Necromancer 004 획득 루트(necroQuestData.js, 11월 20일) — 탐험 맵 13곳. 모두 싸움 없는 곳 · 사냥터로 가는 출구는 없다. 맵 차례는 뒤에만.
   마을 쪽 입구는 MAPS 문이 아니라 약초밭 원래 울타리 쪽문의 조사 자리(necroQuest.js v-gate)라 마을에 새 빛 · 이름표가 생기지 않는다 */
NQ_MAPS.forEach((m) => {
  const gates = NQ_EXITS.filter((q) => q.map === m.id).map((q) => ({ x: q.at[0], y: q.at[1], r: q.r, to: q.to, at: q.back, label: q.label, hatch: q.hatch, eqGate: 1 }));
  MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, nq: 1, spawn: m.spawn, gates, blocks: NQ_BLOCKS[m.id] || [], npcs: [] };
  MAP_IDS.push(m.id);
});
/* 에르덴 바깥 장소(wildsData.js, 11월 22일) — 별이슬숲부터. 이야기 맵과 같은 틀이고 안전 지역이다. 맵 차례는 뒤에만.
   wild 표시가 있는 문은 열렸을 때만 보이고 지나간다(wildsOn — 지금은 테스트 서버만) */
WILD_MAPS.forEach((m) => {
  MAPS[m.id] = {
    id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, wild: 1, spawn: m.spawn,
    gates: m.exits.map((q) => ({...q, villageGate: 1, libGate: q.libGate || 'way', wild: 1})),
    blocks: storyBlocks(m.id), npcs: storyNpcs(m.id),
  };
  MAP_IDS.push(m.id);
});
// 루엔 도서관 1 · 2층 — 에르덴 도서관과 같은 틀(library). 루엔 마을 도서관 문 ↔ 1층 ↔ 계단 ↔ 2층. 맵 차례는 뒤에만
LUEN_LIBRARY_MAPS.forEach((m) => {
  const {to, at, label, ...exit} = m.exit;
  MAPS[m.id] = {
    id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, library: 1, spawn: m.spawn,
    gates: [{...exit, to, at, label, villageGate: 1, libGate: exit.dir || 'door', wild: 1}, ...(m.stairs ? [{...m.stairs, villageGate: 1, libGate: m.stairs.dir}] : [])],
    blocks: storyBlocks(m.id), npcs: storyNpcs(m.id),
  };
  MAP_IDS.push(m.id);
});
/* Illusionist 005 획득 루트(illusionQuestData.js, 11월 23일) — 숨은 전용 맵 11곳. 복원 무대(iq_stage)만 시험 기술을 쓴다. 맵 차례는 뒤에만(루엔 도서관 다음).
   입구는 원래 풍경(별이슬 연못 · 너덜 비탈 · 서리 봉우리 · 칼등 정상)의 말 걸기 단추라 마을 · 바깥 장소에 새 문 · 빛이 생기지 않는다 */
IQ_MAPS.forEach((m) => {
  const gates = IQ_EXITS.filter((q) => q.map === m.id).map((q) => ({ x: q.at[0], y: q.at[1], r: q.r, to: q.to, at: q.back, label: q.label, eqGate: 1 }));
  MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, iq: 1, spawn: m.spawn, gates, blocks: IQ_BLOCKS[m.id] || [], npcs: [] };
  MAP_IDS.push(m.id);
});
/* Wyvern Knight 006 획득 루트(wyvernQuestData.js, 11월 23일) — 서리봉 북쪽 숨은 전용 맵 7곳. 맵 차례는 뒤에만(마술사 루트 다음).
   입구는 서리봉 정상 옆 바위 무리 · 봉우리 아래 그을린 바위라 원래 풍경에 새 문 · 빛이 생기지 않는다 */
WQ_MAPS.forEach((m) => {
  const gates = WQ_EXITS.filter((q) => q.map === m.id).map((q) => ({ x: q.at[0], y: q.at[1], r: q.r, to: q.to, at: q.back, label: q.label, eqGate: 1 }));
  MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, wq: 1, spawn: m.spawn, gates, blocks: WQ_BLOCKS[m.id] || [], npcs: [] };
  MAP_IDS.push(m.id);
});
/* Leviathan 007 획득 루트 「가라앉은 항구」(leviQuestData.js, 12월 5일) — 숨은 전용 맵 7곳. 맵 차례는 뒤에만(와이번 루트 다음).
   입구는 에르덴 마을 서쪽 끝 옛길(조사 단추 — 로웬은 12월 5일 루엔 마을로 옮겼다)이라 마을에 새 문 · 빛이 생기지 않는다. walk — 걸을 수 있는 네모(keepIn) */
LQ_MAPS.forEach((m) => {
  const gates = LQ_EXITS.filter((q) => q.map === m.id).map((q) => ({ x: q.at[0], y: q.at[1], r: q.r, to: q.to, at: q.back, label: q.label, eqGate: 1 }));
  MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, lq: 1, spawn: m.spawn, gates, blocks: LQ_BLOCKS[m.id] || [], walk: m.walk, npcs: [] };
  MAP_IDS.push(m.id);
});
// 룬 던전(dungeonData.js late, 12월 11일) — 맵 차례는 뒤에만(레비아탄 루트 다음)
DUNGEONS.filter((d) => d.late).forEach(dgMaps);
/* Weapon Master 008 획득 루트 「산에 남은 검」(wmQuestData.js, 12월 11일) — 숨은 전용 맵 3곳(문은 조사 단추로 오간다). 맵 차례는 뒤에만 — 룬 던전 다음. */
WMQ_MAPS.forEach((m) => {
  MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, wmq: 1, spawn: m.spawn, gates: [], blocks: [], walk: m.walk, npcs: [] };
  MAP_IDS.push(m.id);
});
// 얼음 낚시터 — 테스트 방에서 이동하며 기존 맵 번호 뒤에 추가한다.
MAPS[ICE_FISHING_MAP.id] = {
  id: ICE_FISHING_MAP.id, name: ICE_FISHING_MAP.name, w: ICE_FISHING_MAP.w, h: ICE_FISHING_MAP.h,
  top: ICE_FISHING_MAP.top, spawn: ICE_FISHING_MAP.spawn, safe: true, iceFishing: true,
  blocks: [ICE_FISHING_MAP.pool], npcs: [{ id: "fish-shop", fishShop: true, name: "낚시 상점", ...ICE_FISHING_MAP.shop }],   // 낚시 상점(12월 13일 사용자) — 화면이 창을 연다
  gates: [{ ...ICE_FISHING_MAP.exit, to: "plaza", at: ICE_FISHING_MAP.returnAt, label: "광장" }],
};
MAP_IDS.push(ICE_FISHING_MAP.id);
// Weapon Master 008 획득 루트 — 노인의 오두막(12월 12일 v7). 맵 차례는 뒤에만 — 얼음 낚시터 다음
{ const m = WMQ_HUT; MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, wmq: 1, spawn: m.spawn, gates: [], blocks: [], walk: m.walk, npcs: [] }; MAP_IDS.push(m.id); }
/* Kitsune 009 획득 루트(kqQuestData.js, 12월 12일) — 숨은 전용 맵 7곳(문은 조사 단추로 오간다). 제단(kq_arena)만 싸운다. 맵 차례는 뒤에만 — 오두막 다음 */
KQ_MAPS.forEach((m) => { MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: !m.fight, story: 1, kq: 1, spawn: m.spawn, gates: [], blocks: [], walk: m.walk, npcs: [] }; MAP_IDS.push(m.id); });
// Weapon Master 008 전설 무기 각성 시험장(wmAwakenData.js, 12월 13일) — 맵 차례는 뒤에만 — 키츠네 루트 맵 다음
{ const m = WA_MAP; MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: true, story: 1, wmq: 1, spawn: m.spawn, gates: [], blocks: [], walk: m.walk, npcs: [] }; MAP_IDS.push(m.id); }
{ const q = WILD_VILLAGE_GATE; MAPS[VILLAGE.id].gates.push({ x: q.x, y: q.y, r: q.r, to: q.to, at: MAPS[q.to].spawn, label: q.label, villageGate: 1, libGate: 'way', wild: 1 }); }
MAPS[HIGH.from].gates.push({ x: MAPS[HIGH.from].w - 90, y: 920, r: 64, to: HIGH_MAPS[0].id, at: [260, 920], label: highLabel(HIGH_MAPS[0]), high: 1, highEnter: 1, minLv: HIGH.enterLv });
XMAS_IDS.forEach((id) => MAP_IDS.push(id));   // 1200~1600 크리스마스 사냥터(12월 15일) — 맵 차례는 맨 끝에만
/* 히든 직업 010 · 011 획득 루트(dancerQuestData.js, 12월 19일) — 전용 맵 12곳(문은 조사 단추로 오간다). 빌린 기술로 싸우는 맵이라 safe 가 아니다. 맵 차례는 뒤에만 — 크리스마스 사냥터 다음 */
DQ_MAPS.forEach((m) => { MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: false, story: 1, dq: 1, spawn: m.spawn, gates: [], blocks: [], walk: m.walk, npcs: [] }; MAP_IDS.push(m.id); });
/* 총사 2차 각성 「사라진 부대」(sxQuestData.js, 12월 21일) — 군사기지 전용 맵 6곳(문은 조사 단추로 오간다). 시험 맵은 빌린 기술로 싸운다. 맵 차례는 뒤에만 — 무희 루트 다음 */
SX_MAPS.forEach((m) => { MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: false, story: 1, sx: 1, spawn: m.spawn, gates: [], blocks: [], npcs: [] }; MAP_IDS.push(m.id); });
RT_MAPS.forEach((m) => { MAPS[m.id] = { id: m.id, name: m.name, w: m.w, h: m.h, top: m.top, safe: false, story: 1, rt: 1, spawn: m.spawn, gates: [], blocks: [], npcs: [] }; MAP_IDS.push(m.id); });   // 012 · 013 · 014 획득 루트 — 맨 뒤
ASTRAL_IDS.forEach((id) => MAP_IDS.push(id));   // 1600~2200 별의 순례길 사냥터(12월 26일) — 맵 차례는 맨 끝에만
/* 솔로 아레나(soloData.js, 1월 1일 테스트 서버) — 맵 셋 × 방 자리마다 한 칸(solo-ring-0 …). 들어가고 나가는 것은 soloArena.js 가 한다.
   dungeon 을 두어 워프 · PvP · 장소 이동이 막힌다(탑과 같은 방식). 맵 차례는 맨 끝에만 */
SOLO_MAPS.forEach((m) => { for (let i = 0; i < SOLO.slots; i++) {
  const id = soloMapId(SOLO_MAPS.indexOf(m), i);
  MAPS[id] = { id, name: `솔로 아레나 ${m.name}`, w: SOLO.w, h: SOLO.h, top: SOLO.top, spawn: [SOLO.cx - SOLO.spawn, SOLO.cy], dungeon: "solo", solo: m.id,
    oval: m.oval && { x: SOLO.cx, y: SOLO.cy, rx: m.oval[0], ry: m.oval[1] }, gates: [], blocks: soloBlocks(m), npcs: [] };
  MAP_IDS.push(id);
} });
// 지금 보이는 문 — 열리지 않은 high 문은 빼고(그림 · 흙길 · 문 판정이 같이 쓴다)
export const gatesOf = (g, M) => M.gates.filter((q) => (!q.high || highOn(g)) && (!q.wild || wildsOn(g)));   // 바깥 장소 문도 열린 곳에서만

// 코인 벌이 — 몹 · 퀘스트가 주는 코인에 곱한다(상점이 생겨 30% 낮췄다). 1코인보다 적게 주지는 않는다
export const COIN_RATE = 0.7;
export const coinOf = (n) => Math.max(1, Math.round(n * COIN_RATE));
// 경험치 — 몹이 주는 경험치에 곱한다(레벨이 너무 빨리 올라 5배 줄였다). 1보다 적게 주지는 않는다. 퀘스트 경험치는 그대로
export const XP_RATE = 0.2;
const XP_DECIMALS = 100;   // 경험치는 소수 둘째 자리까지만 쌓는다(부동소수점 오차 방지)
export const xpOf = (n) => Math.max(1, Math.round(n * XP_RATE));
export const QUEST = { lv:1, name: "토끼 사냥", need: 5, xp: 10, coin: coinOf(15) };
// 몹 자동 회복 — calm 초 동안 맞지 않으면 초당 최대 체력의 rate 만큼 차오른다
export const MOB_REGEN = { calm: 5, rate: 0.08 };

/* ── 몹 — 레벨이 오를수록 크고 단단하고 아프다 ─────────────────────
   토끼는 1~5레벨, 맞으면 달아나고 가끔 들이받는다. 대왕 토끼(보스)는 10레벨, 달아나지 않고 자주 들이받는다.
   늑대는 10~20레벨, 가까이 오면 쫓아와 문다. 우두머리 늑대(보스)는 25레벨, 둘레를 한꺼번에 문다.
   멧돼지는 20~50레벨, 쫓아와 들이받고 가까우면 몸을 낮췄다가 일직선으로 돌진한다. 멧돼지 왕(보스)은 55레벨.
   고릴라는 50~100레벨, 쫓아와 주먹으로 치고 가까우면 가슴을 두드렸다가 둘레를 내려찍는다. 고릴라 왕(보스)은 110레벨.
   고블린은 100~130레벨, 작고 빠르다. 떼로 몰려와 단검으로 쉴 새 없이 찌른다. 고블린 대장(보스)은 140레벨.
   오크는 130~160레벨, 도끼로 찍고 가까우면 도끼를 치켜들었다가 둘레를 내려친다. 오크 족장(보스)은 170레벨.
   오우거는 160~200레벨, 몸이 가장 크다. 몽둥이로 치고 넓은 둘레를 내려찍는다. 오우거 왕(보스)은 210레벨.
   보스는 재료를 떨군다(itemData.js DROPS). 일반 몹은 떨구지 않는다.
   size 는 그리는 크기와 몸 반지름(rad)에 같이 곱한다. */
export const MOB = {
  rabbit: {
    name: "토끼", rad: 13,
    hp: (lv) => 40 + 20 * (lv - 1),               // 40 · 60 · 80 · 100 · 120
    dmg: (lv) => 3 + lv,                          // 들이받기 4 ~ 8
    xp: (lv) => 2 * lv, coin: (lv) => lv,
    size: (lv) => 0.85 + 0.1 * (lv - 1),          // 0.85 ~ 1.25
    boss: { name: "대왕 토끼", lv: 10, hp: 1500, dmg: 20, xp: 80, coin: 60, size: 2.1 },
  },
  wolf: {
    name: "늑대", rad: 22,
    hp: (lv) => 300 + 60 * (lv - 10),             // 300 ~ 900
    dmg: (lv) => 12 + 2 * (lv - 10),              // 한 번 물 때 12 ~ 32
    xp: (lv) => 2 * lv, coin: (lv) => lv,
    size: (lv) => 1 + 0.05 * (lv - 10),           // 1.0 ~ 1.5 — 토끼보다 훨씬 크다
    boss: { name: "우두머리 늑대", lv: 25, hp: 8000, dmg: 55, xp: 400, coin: 250, size: 2.1 },
  },
  boar: {
    name: "멧돼지", rad: 26,
    hp: (lv) => 900 + 80 * (lv - 20),             // 900 ~ 3,300
    dmg: (lv) => 30 + 2 * (lv - 20),              // 들이받기 30 ~ 90 (돌진은 BOAR.chargeMul 배)
    xp: (lv) => 2 * lv, coin: (lv) => lv,
    size: (lv) => 1.05 + 0.015 * (lv - 20),       // 1.05 ~ 1.5
    boss: { name: "멧돼지 왕", lv: 55, hp: 30000, dmg: 120, xp: 1500, coin: 800, size: 2 },
  },
  gorilla: {
    name: "고릴라", rad: 30,
    hp: (lv) => Math.round((3300 + 120 * (lv - 50)) * GORILLA.hpMul),   // 4,950 ~ 13,950
    dmg: (lv) => Math.round((90 + 3 * (lv - 50)) * GORILLA.dmgMul),     // 주먹 126 ~ 336 (내려찍기는 slamMul 배)
    xp: (lv) => 3 * lv, coin: (lv) => Math.round(1.5 * lv),             // 센 만큼 조금 더 준다
    size: (lv) => 1.15 + 0.008 * (lv - 50),                             // 1.15 ~ 1.55
    boss: { name: "고릴라 왕", lv: 110, hp: 150000, dmg: 420, xp: 5000, coin: 3000, size: 2.2 },
  },
  goblin: {
    name: "고블린", rad: 20,
    hp: (lv) => 14000 + 300 * (lv - 100),         // 14,000 ~ 23,000
    dmg: (lv) => 220 + 3 * (lv - 100),            // 단검 220 ~ 310 — 대신 빨리 찌른다(GOBLIN.punchCd)
    xp: (lv) => 3 * lv, coin: (lv) => Math.round(1.6 * lv),
    size: (lv) => 0.95 + 0.004 * (lv - 100),      // 0.95 ~ 1.07 — 작다
    boss: { name: "고블린 대장", lv: 140, hp: 220000, dmg: 420, xp: 6000, coin: 3600, size: 2 },
  },
  orc: {
    name: "오크", rad: 26,
    hp: (lv) => 22000 + 400 * (lv - 130),         // 22,000 ~ 34,000
    dmg: (lv) => 330 + 4 * (lv - 130),            // 도끼 330 ~ 450 (내려치기는 slamMul 배)
    xp: (lv) => Math.round(3.5 * lv), coin: (lv) => Math.round(1.8 * lv),
    size: (lv) => 1.2 + 0.005 * (lv - 130),       // 1.2 ~ 1.35
    boss: { name: "오크 족장", lv: 170, hp: 380000, dmg: 560, xp: 8000, coin: 5000, size: 2 },
  },
  ogre: {
    name: "오우거", rad: 30,
    hp: (lv) => 36000 + 500 * (lv - 160),         // 36,000 ~ 56,000
    dmg: (lv) => 450 + 5 * (lv - 160),            // 몽둥이 450 ~ 650 (내려찍기는 slamMul 배)
    xp: (lv) => 4 * lv, coin: (lv) => 2 * lv,
    size: (lv) => 1.45 + 0.006 * (lv - 160),      // 1.45 ~ 1.69 — 가장 크다
    boss: { name: "오우거 왕", lv: 210, hp: 600000, dmg: 760, xp: 11000, coin: 7000, size: 1.95 },
  },
};
// 고릴라 — 멧돼지 다음이라 한 단계 더 세게. 레벨 식(멧돼지를 이은 값)에 hpMul · dmgMul 을 곱한다.
// slamRange 안에 들면 wind 초 가슴을 두드렸다가 slamR 둘레를 내려찍는다(dmg × slamMul). 내려찍기는 cd 초마다
export const GORILLA = {
  hpMul: 1.5, dmgMul: 1.4,
  aggro: 290, walk: 165, punchCd: 1.3,
  slamRange: 170, wind: 0.7, slamR: 150, slamMul: 1.4, cd: 4.5, rest: 0.8,
  call: 0, leash: 900,
};
/* 고블린 · 오크 · 오우거 — 고릴라와 같은 셈(stepBrute)에 더 공격적인 값을 넣는다.
   aggro 알아채는 거리 · walk 쫓는 빠르기 · punchCd 한 대 치는 간격 · call 처음 덤빌 때 이 둘레의 같은 무리를 함께 부른다 ·
   leash 제자리에서 이만큼 멀어질 때까지 쫓는다(고릴라 900). slamRange 0 이면 내려찍기가 없다 */
export const GOBLIN = { aggro: 380, walk: 215, punchCd: 0.8, slamRange: 0, call: 340, leash: 1200 };
export const ORC = { aggro: 400, walk: 190, punchCd: 1.05, slamRange: 170, wind: 0.55, slamR: 150, slamMul: 1.5, cd: 4, rest: 0.6, call: 320, leash: 1200 };
export const OGRE = { aggro: 420, walk: 170, punchCd: 1.3, slamRange: 210, wind: 0.6, slamR: 200, slamMul: 1.7, cd: 4.5, rest: 0.7, call: 260, leash: 1200 };
const BRUTE = { gorilla: GORILLA, goblin: GOBLIN, orc: ORC, ogre: OGRE };   // 해골은 아래에서 더한다
// 멧돼지 돌진 — 이 거리 안에 들면 wind 초 몸을 낮췄다가 speed 로 time 초 달린다. 돌진에 맞으면 dmg × chargeMul
export const BOAR = { aggro: 270, chargeRange: 230, wind: 0.45, speed: 430, time: 0.7, rest: 1.1, cd: 3.6, chargeMul: 1.5, walk: 150 };
// 던전 보스 — 던전에서만 나온다. 세기(체력 · 피해 · 보상)는 던전마다 다르다(dungeonData.js DUNGEONS[].boss). 여기 boss 값은 이름 · 크기만 쓴다
Object.entries(BOSS_AI).forEach(([type, A]) => {
  MOB[type] = {
    name: BOSS_NAMES[type], rad: A.rad, hp: () => 1, dmg: () => 1, xp: () => 1, coin: () => 1, size: () => 1,
    boss: { name: BOSS_NAMES[type], lv: 1, hp: 1, dmg: 1, xp: 1, coin: 1, size: A.size },
  };
});
GUILD_BOSSES.forEach(b=>{MOB[b.type]={name:b.name,rad:55,hp:()=>b.hp,dmg:()=>1,xp:()=>0,coin:()=>0,size:()=>1,boss:{name:b.name,lv:GUILD.raidLevel,hp:b.hp,dmg:1,xp:0,coin:0,size:1}};});
// 마력 결정 — 파쇄의 전당 보스가 보호막을 두를 때 둘레에 세운다. 움직이지도 치지도 않고 보상이 없다(체력은 보스 몫 RUNE_DG.crystalHp)
MOB.rn_crystal = { name: "마력 결정", rad: 24, hp: () => 1, dmg: () => 0, xp: () => 0, coin: () => 0, size: () => 1 };
// 해골 — 모르가스가 부르는 졸개. 세기 · 움직임은 고블린과 같다(BRUTE.skeleton = GOBLIN)
MOB.skeleton = { ...MOB.goblin, name: "해골", boss: { ...MOB.goblin.boss, name: "해골 대장" } };
// 허수아비 더미 — 훈련장에만 있다. 움직이지도 반격하지도 않고 보상도 없다(trainData.js)
MOB.dummy = { name: "허수아비", rad: 22, hp: () => TRAIN.dummyHp, dmg: () => 0, xp: () => 0, coin: () => 0, size: () => 1 };
BRUTE.skeleton = GOBLIN;

/* 200~400레벨 몹 — 오우거 다음을 이어 한 단계씩 더 세게. 모두 같은 셈(stepBrute)을 쓰고 값만 다르다.
   언데드(스켈레톤 200~230 · 좀비 230~260 · 언데드 마법사 260~300)와 인조 몬스터(골렘 300~330 · 키메라 330~360 · 포식거미 360~400).
   경험치 배수는 3.5 → 4.5 ~ 7 로 천천히 올린다(필요 경험치가 레벨의 30배라 한 레벨에 잡는 수가 33 → 21마리쯤으로 줄어든다).
   보스는 구간 한가운데 레벨보다 조금 높고, 재료를 1~5개 떨군다(itemData.js DROPS) */
MOB.skeletal = {
  name: "스켈레톤", rad: 22,
  hp: (lv) => 60000 + 800 * (lv - 200),           // 60,000 ~ 84,000
  dmg: (lv) => 680 + 6 * (lv - 200),              // 칼 680 ~ 860 — 고블린처럼 빨리 벤다
  xp: (lv) => Math.round(4.5 * lv), coin: (lv) => Math.round(2.2 * lv),
  size: (lv) => 1.1 + 0.004 * (lv - 200),         // 1.1 ~ 1.22
  boss: { name: "스켈레톤 킹", lv: 240, hp: 900000, dmg: 1000, xp: 14000, coin: 9000, size: 2 },
};
MOB.zombie = {
  name: "좀비", rad: 26,
  hp: (lv) => 90000 + 900 * (lv - 230),           // 90,000 ~ 117,000 — 느리지만 질기다
  dmg: (lv) => 900 + 6 * (lv - 230),              // 900 ~ 1,080
  xp: (lv) => Math.round(5 * lv), coin: (lv) => Math.round(2.4 * lv),
  size: (lv) => 1.3 + 0.004 * (lv - 230),         // 1.3 ~ 1.42
  boss: { name: "좀비 군주", lv: 270, hp: 1400000, dmg: 1300, xp: 18000, coin: 12000, size: 2 },
};
MOB.necro = {
  name: "언데드 마법사", rad: 22,
  hp: (lv) => 125000 + 1000 * (lv - 260),         // 125,000 ~ 165,000
  dmg: (lv) => 1100 + 8 * (lv - 260),             // 마력 폭발 1,100 ~ 1,420 — 넓은 둘레를 터뜨린다
  xp: (lv) => Math.round(5.5 * lv), coin: (lv) => Math.round(2.6 * lv),
  size: (lv) => 1.15 + 0.003 * (lv - 260),        // 1.15 ~ 1.27
  boss: { name: "리치 대마법사", lv: 310, hp: 2000000, dmg: 1700, xp: 24000, coin: 16000, size: 2 },
};
MOB.golem = {
  name: "골렘", rad: 32,
  hp: (lv) => 180000 + 1500 * (lv - 300),         // 180,000 ~ 225,000 — 가장 단단하다
  dmg: (lv) => 1450 + 8 * (lv - 300),             // 주먹 1,450 ~ 1,690 (내려찍기는 slamMul 배)
  xp: (lv) => Math.round(6 * lv), coin: (lv) => Math.round(2.8 * lv),
  size: (lv) => 1.55 + 0.004 * (lv - 300),        // 1.55 ~ 1.67
  boss: { name: "고대 골렘", lv: 340, hp: 2800000, dmg: 2000, xp: 30000, coin: 20000, size: 1.95 },
};
MOB.chimera = {
  name: "키메라", rad: 30,
  hp: (lv) => 235000 + 1700 * (lv - 330),         // 235,000 ~ 286,000
  dmg: (lv) => 1700 + 9 * (lv - 330),             // 물어뜯기 1,700 ~ 1,970 — 빠르다
  xp: (lv) => Math.round(6.5 * lv), coin: (lv) => Math.round(3 * lv),
  size: (lv) => 1.4 + 0.004 * (lv - 330),         // 1.4 ~ 1.52
  boss: { name: "키메라 왕", lv: 370, hp: 3800000, dmg: 2400, xp: 38000, coin: 26000, size: 1.95 },
};
MOB.spider = {
  name: "포식거미", rad: 26,
  hp: (lv) => 295000 + 2000 * (lv - 360),         // 295,000 ~ 375,000
  dmg: (lv) => 2000 + 10 * (lv - 360),            // 독니 2,000 ~ 2,400 — 가장 빠르고 아프다
  xp: (lv) => Math.round(7 * lv), coin: (lv) => Math.round(3.2 * lv),
  size: (lv) => 1.3 + 0.004 * (lv - 360),         // 1.3 ~ 1.46
  boss: { name: "포식거미 여왕", lv: 410, hp: 5000000, dmg: 2900, xp: 48000, coin: 34000, size: 1.95 },
};
/* 200~400레벨 사냥터가 너무 어렵다는 의견으로 "조금 어렵게" 낮춘다 — 여섯 몹과 보스의 체력 · 공격력에 곱한다.
   처음 값(위 식) 대비 체력 30%, 공격력 25% 를 줄였다. 더 낮추려면 이 두 숫자만 고친다 */
export const FAR_EASE = { hp: 0.7, dmg: 0.75 };
["skeletal", "zombie", "necro", "golem", "chimera", "spider"].forEach((id) => {
  const d = MOB[id], hp = d.hp, dmg = d.dmg;
  d.hp = (lv) => Math.round(hp(lv) * FAR_EASE.hp);
  d.dmg = (lv) => Math.round(dmg(lv) * FAR_EASE.dmg);
  d.boss = { ...d.boss, hp: Math.round(d.boss.hp * FAR_EASE.hp), dmg: Math.round(d.boss.dmg * FAR_EASE.dmg) };
});
/* 1~400레벨 사냥터 몹 · 보스 체력을 한 번 더 낮춘다 — 10월 26일 사용자 요청 "모든 몹 체력을 좀 낮추자"(스탯 포인트당 효과도 1.5배로 올렸다).
   MOB_HP_EASE 는 모두에 곱한다(위 식 — 200~400 은 FAR_EASE 를 곱한 값). FAR_TAPER 는 200~400 사냥터에만 레벨에 따라 더 곱한다 —
   200레벨 1 → 400레벨 at400. 400레벨 포식거미 끝이 26.3만 → 11만으로 400~800 사냥터 시작(deepData.js)과 이어진다 */
export const MOB_HP_EASE = 0.8;
export const FAR_TAPER = { from: 200, to: 400, at400: 0.524 };
// 지난 패치노트(bookData.js)가 그때 값을 다시 셈할 때 나눈다
export const lateEase = (lv) => MOB_HP_EASE * taper(lv);
const taper = (lv) => 1 - (1 - FAR_TAPER.at400) * Math.min(1, Math.max(0, (lv - FAR_TAPER.from) / (FAR_TAPER.to - FAR_TAPER.from)));
["rabbit", "wolf", "boar", "gorilla", "goblin", "orc", "ogre", "skeletal", "zombie", "necro", "golem", "chimera", "spider"].forEach((id) => {
  const d = MOB[id], hp = d.hp;
  d.hp = (lv) => Math.max(1, Math.round(hp(lv) * MOB_HP_EASE * taper(lv)));
  d.boss = { ...d.boss, hp: Math.round(d.boss.hp * MOB_HP_EASE * taper(d.boss.lv)) };
});
// 값의 뜻은 GOBLIN · ORC · OGRE 와 같다
export const SKELETAL = { aggro: 440, walk: 225, punchCd: 0.8, slamRange: 0, call: 360, leash: 1200 };
export const ZOMBIE = { aggro: 400, walk: 120, punchCd: 1.2, slamRange: 190, wind: 0.7, slamR: 180, slamMul: 1.6, cd: 5, rest: 0.8, call: 300, leash: 1200 };
export const NECRO = { aggro: 520, walk: 175, punchCd: 1.1, slamRange: 240, wind: 0.6, slamR: 230, slamMul: 1.8, cd: 4, rest: 0.6, call: 280, leash: 1300 };
export const GOLEM = { aggro: 420, walk: 130, punchCd: 1.5, slamRange: 230, wind: 0.8, slamR: 240, slamMul: 2, cd: 5, rest: 0.9, call: 240, leash: 1200 };
export const CHIMERA = { aggro: 520, walk: 235, punchCd: 0.9, slamRange: 220, wind: 0.5, slamR: 210, slamMul: 1.8, cd: 3.8, rest: 0.5, call: 300, leash: 1400 };
export const SPIDER = { aggro: 560, walk: 255, punchCd: 0.7, slamRange: 200, wind: 0.45, slamR: 190, slamMul: 1.7, cd: 3.5, rest: 0.4, call: 360, leash: 1500 };
Object.assign(BRUTE, { skeletal: SKELETAL, zombie: ZOMBIE, necro: NECRO, golem: GOLEM, chimera: CHIMERA, spider: SPIDER });
/* 200~400레벨 몹 고유 기술 — 다 같던 내려찍기 대신 몹마다 다른 기술을 쓴다(stepBrute · farSkill).
   모두 준비하는 동안이나 날아가는 동안 바닥에 표시가 뜨고, 그 자리를 비키면 피한다.
   피해 배율 mul 은 예전 내려찍기(slamMul)보다 낮게 두어 난이도를 올리지 않는다. 상태이상은 짧게 둔다.
   range 이 거리 안에 들면 쓴다(보스 ×1.3) · min 이보다 가까우면 쓰지 않는다 · wind 준비 초(보스 ×0.8) · cd 대기 초(보스 ×0.7)
   r 맞는 둘레(보스 ×1.3) · speed 날아가는 빠르기 · n 한 번에 던지는 수(보스 nBoss) · spread 부채꼴 간격(라디안) */
export const FAR_SKILL = {
  // 스켈레톤 — 뼈 던지기. 멀리서 도망치는 사람에게만 던진다(가까우면 그대로 주먹)
  skeletal: { kind: "bone", range: 360, min: 120, wind: 0.5, cd: 5, mul: 0.8, r: 46, speed: 560, n: 1, nBoss: 3, spread: 0.32 },
  // 좀비 — 썩은 토사물을 높이 뱉는다. 떨어진 자리에 있으면 1.5초 35% 느려진다(예전 내려찍기 ×1.6)
  zombie: { kind: "bile", range: 320, wind: 0.6, cd: 5, mul: 1.3, r: 95, fly: 0.8, slow: 1.5, slowAmt: 0.35 },
  // 언데드 마법사 — 발밑에 저주 문양을 새기고 1초 뒤 터뜨린다. 보스는 셋에게(예전 ×1.8)
  necro: { kind: "curse", range: 380, wind: 0.5, cd: 4, mul: 1.6, r: 80, delay: 1, n: 1, nBoss: 3 },
  // 골렘 — 땅 가르기. 앞으로 곧게 갈라지고 맞으면 조금 밀려난다(예전 ×2)
  golem: { kind: "quake", range: 260, wind: 0.9, cd: 5, mul: 1.7, len: 380, w: 72, kb: 110 },
  // 키메라 — 불꽃 숨결. 준비 때 정한 쪽 부채꼴(arc 반각)을 태운다. 옆으로 비키면 된다(예전 ×1.8)
  chimera: { kind: "breath", range: 280, wind: 0.75, cd: 3.8, mul: 1.5, len: 290, arc: 0.5 },
  // 포식거미 — 거미줄 발사. 떨어진 자리에 있으면 1초 묶인다(보스 1.4초 · 묶여도 공격 · 스킬은 쓴다, 예전 ×1.7)
  spider: { kind: "web", range: 420, wind: 0.45, cd: 3.5, mul: 0.8, r: 70, speed: 720, root: 1, rootBoss: 1.4, n: 1, nBoss: 3, spread: 0.3 },
};
/* 400~800레벨 몹(deepData.js) — 구역 처음 · 끝 레벨 값 사이를 곧게 잇는다. 체력은 표 값 그대로, 공격력만 FAR_EASE 를 곱한다. 움직임 · 기술은 200~400 과 같은 셈 */
DEEP_MAPS.forEach((d) => {
  const M = d.mob, [l0, l1] = d.lv, at = (v, lv) => v[0] + ((v[1] - v[0]) * (Math.min(l1, Math.max(l0, lv)) - l0)) / (l1 - l0);
  const B = d.boss, hpK = 1;
  MOB[d.id] = {
    name: M.name, rad: M.rad,
    hp: (lv) => Math.round(at(M.hp, lv) * hpK), dmg: (lv) => Math.round(at(M.dmg, lv) * FAR_EASE.dmg),
    xp: (lv) => Math.round(M.xp * lv), coin: (lv) => Math.round(M.coin * lv), size: (lv) => at(M.size, lv),
    boss: { ...B, hp: Math.round(B.hp * hpK), dmg: Math.round(B.dmg * FAR_EASE.dmg) },
  };
  BRUTE[d.id] = DEEP_BRUTE[d.id];
  FAR_SKILL[d.id] = DEEP_SKILL[d.id];
});
/* 800~1200레벨 몹(highData.js) — 400~800 과 같은 셈. 체력은 표 값 그대로, 공격력만 FAR_EASE.dmg 를 한 번 곱한다.
   정예는 따로 된 몹 종류(id_elite) — 같은 레벨 일반 몹의 체력 · 공격력 · 경험치 · 코인에 HIGH_ELITE 를 곱한다.
   소환물(HIGH_SUMMON)은 부를 때 체력 · 공격력을 정한다(highCombat.js) — 여기 값은 그림 크기 · 이름만 */
HIGH_MAPS.forEach((d) => {
  const M = d.mob, [l0, l1] = d.lv, at = (v, lv) => v[0] + ((v[1] - v[0]) * (Math.min(l1, Math.max(l0, lv)) - l0)) / (l1 - l0);
  const B = d.boss, E = HIGH_ELITE;
  MOB[d.id] = {
    name: M.name, rad: M.rad,
    hp: (lv) => Math.round(at(M.hp, lv)), dmg: (lv) => Math.round(at(M.dmg, lv) * FAR_EASE.dmg),
    xp: (lv) => Math.round(M.xp * lv), coin: (lv) => Math.round(M.coin * lv), size: (lv) => at(M.size, lv),
    boss: { ...B, dmg: Math.round(B.dmg * FAR_EASE.dmg) },
  };
  const N = MOB[d.id];
  MOB[eliteId(d.id)] = {
    name: d.elite.name, rad: M.rad,
    hp: (lv) => Math.round(N.hp(lv) * E.hp), dmg: (lv) => Math.round(N.dmg(lv) * E.dmg),
    xp: (lv) => N.xp(lv) * E.xp, coin: (lv) => N.coin(lv) * E.coin, size: (lv) => N.size(lv) * d.elite.size,
  };
  BRUTE[d.id] = BRUTE[eliteId(d.id)] = HIGH_BRUTE[d.id];   // 걷는 빠르기(명사수 약점 포착이 본다). 걷기 · 기술은 highCombat.js stepHigh
});
Object.entries(HIGH_SUMMON).forEach(([id, S]) => { MOB[id] = { name: S.name, rad: S.rad, hp: () => 1, dmg: () => 1, xp: () => 0, coin: () => 0, size: () => S.size }; });
[...WORLD_BOSSES,...EVENT_BOSSES].forEach(b=>{MOB[b.type]={name:b.name,rad:88,hp:()=>b.hp,dmg:()=>1,xp:()=>0,coin:()=>0,size:()=>1,boss:{name:b.name,lv:200,hp:b.hp,dmg:1,xp:0,coin:0,size:1}};});
const MOB_TYPES = ["rabbit", "wolf", "boar", "gorilla", "goblin", "orc", "ogre", "gramor", "argas", "morgas", "barkanon", "serka", "skeleton", "dummy",
  "skeletal", "zombie", "necro", "golem", "chimera", "spider", ...WORLD_BOSSES.filter(b=>!['thunderbird','void','turtle'].includes(b.id)).map(b=>b.type),...GUILD_BOSSES.map(b=>b.type),
  ...DEEP_MAPS.map((d) => d.id), 'world_thunderbird', ...GUARD_IDS, 'world_void',
  ...HIGH_IDS_1200, ...HIGH_ELITE_IDS_1200, ...HIGH_SUMMON_IDS, 'world_turtle', 'rn_crystal', 'rn_shatter', 'rn_weak', 'rn_gale', 'rn_bulwark', 'world_santa',
  ...XMAS_IDS, ...XMAS_ELITE_IDS,
  ...ASTRAL_IDS, ...ASTRAL_ELITE_IDS];   // 1600~2200 별의 순례길 일반 · 정예(12월 26일)   // 1200~1600 크리스마스 일반 · 정예(12월 15일)   // 산타 보스(12월 11일)   // 룬 던전(12월 11일)   // 스냅샷 차례 — 새 몹은 맨 뒤에 붙여 기존 몹 번호를 보존한다(800~1200 일반 · 정예 · 소환물).
// 스냅샷 차례 목록 — 시험(tools/high.test.mjs)이 예전 차례가 그대로인지 견준다
export const SNAP_ORDER = { maps: MAP_IDS, mobs: MOB_TYPES };
// 보스 모습이 없는 몹(제단 보스로 쓰는 허수아비 몸 등)은 보스 표시가 있어도 보통 모습 — 없으면 손님 스냅샷 적용이 통째로 멈췄다(12월 12일)
export const mobName = (m) => (m.boss && MOB[m.type].boss ? MOB[m.type].boss.name : MOB[m.type].name);
export const mobSize = (type, lv, boss) => (boss && MOB[type].boss ? MOB[type].boss.size : MOB[type].size(lv));

/* 무리 — 맵마다 나오는 몹과 수. 한 마리가 죽으면 respawn 초 뒤에 한 마리가 새로 나온다. */
export const SPAWNS = [
  { map: "field", type: "rabbit", n: 15, lv: [1, 5], respawn: 1.5 },
  { map: "field", type: "rabbit", boss: 1, n: 2, respawn: 5 },
  { map: "wolf", type: "wolf", n: 24, lv: [10, 20], respawn: 2 },
  { map: "wolf", type: "wolf", boss: 1, n: 2, respawn: 5 },
  { map: "boar", type: "boar", n: 22, lv: [20, 50], respawn: 2.5 },
  { map: "boar", type: "boar", boss: 1, n: 2, respawn: 8 },
  { map: "gorilla", type: "gorilla", n: 22, lv: [50, 100], respawn: 3 },
  { map: "gorilla", type: "gorilla", boss: 1, n: 2, respawn: 10 },
  { map: "goblin", type: "goblin", n: 26, lv: [100, 130], respawn: 2.5 },
  { map: "goblin", type: "goblin", boss: 1, n: 2, respawn: 12 },
  { map: "orc", type: "orc", n: 24, lv: [130, 160], respawn: 3 },
  { map: "orc", type: "orc", boss: 1, n: 2, respawn: 14 },
  { map: "ogre", type: "ogre", n: 20, lv: [160, 200], respawn: 3.5 },
  { map: "ogre", type: "ogre", boss: 1, n: 2, respawn: 16 },
  // 200~400레벨 — 30레벨 단위 테마(FAR_MAPS)
  { map: "skeletal", type: "skeletal", n: 26, lv: [200, 230], respawn: 3 },
  { map: "skeletal", type: "skeletal", boss: 1, n: 2, respawn: 18 },
  { map: "zombie", type: "zombie", n: 24, lv: [230, 260], respawn: 3.5 },
  { map: "zombie", type: "zombie", boss: 1, n: 2, respawn: 20 },
  { map: "necro", type: "necro", n: 22, lv: [260, 300], respawn: 4 },
  { map: "necro", type: "necro", boss: 1, n: 2, respawn: 22 },
  { map: "golem", type: "golem", n: 20, lv: [300, 330], respawn: 4 },
  { map: "golem", type: "golem", boss: 1, n: 2, respawn: 24 },
  { map: "chimera", type: "chimera", n: 22, lv: [330, 360], respawn: 4 },
  { map: "chimera", type: "chimera", boss: 1, n: 2, respawn: 26 },
  { map: "spider", type: "spider", n: 24, lv: [360, 400], respawn: 4.5 },
  { map: "spider", type: "spider", boss: 1, n: 2, respawn: 28 },
  // 400~800레벨 — 50레벨 단위 테마(deepData.js)
  ...DEEP_MAPS.flatMap((d) => [{ map: d.id, type: d.id, n: DEEP_SPAWN.n, lv: d.lv, respawn: DEEP_SPAWN.respawn },
    { map: d.id, type: d.id, boss: 1, n: DEEP_SPAWN.bossN, respawn: DEEP_SPAWN.bossRespawn }]),
  // 800~1200레벨 — 일반 22 · 정예 2 · 보스 2(highData.js). 무리 차례도 뒤에만 더한다
  ...HIGH_MAPS.flatMap((d) => [{ map: d.id, type: d.id, n: HIGH_SPAWN.n, lv: d.lv, respawn: HIGH_SPAWN.respawn },
    { map: d.id, type: eliteId(d.id), n: HIGH_SPAWN.eliteN, lv: d.lv, respawn: HIGH_SPAWN.eliteRespawn },
    { map: d.id, type: d.id, boss: 1, n: HIGH_SPAWN.bossN, respawn: HIGH_SPAWN.bossRespawn }]),
];

/* ── 직업 — 싸우는 방식을 정한다 ──────────────────────────────
   hp 는 버티는 몫, rng 는 사거리(RPG.rangeMul 을 곱하기 전), splash 는 맞은 자리 둘레로 번지는 폭 */
export const JOBS = [
  // 화면 이름 전사 → 검사(10월 26일 · 1차 전직과 함께). id 는 그대로. 11월 17일 — note 가 이 주석 안에 묻혀 비어 있던 것을 꺼냈다
  { id: "warrior", name: "검사", weapon: "검", note: "붙어서 둘레를 한 번에 벤다 · 가장 튼튼하다",
    hp: 1.35, dmg: 34, cd: 0.55, rng: 72, skill: "회오리" },
  { id: "mage", name: "마법사", weapon: "지팡이", note: "원소 구슬을 쏜다 · 맞은 자리 둘레도 다친다",
    hp: 0.9, dmg: 44, cd: 1.1, rng: 134, splash: 70, fly: 0.24, skill: "폭발" },
  { id: "archer", name: "궁수", weapon: "활", note: "가장 멀리서 쏜다 · 한 마리를 노린다",
    hp: 0.85, dmg: 45, cd: 0.9, rng: 158, fly: 0.2, skill: "화살비" },
];
export const JOB_BY_ID = Object.fromEntries(JOBS.map((j) => [j.id, j]));
// 큰 기술(Shift) — 반지름 r · 피해 mul(평타 피해에 곱한다). 마법사는 reach 안의 가장 가까운 적 자리(없으면 겨눈 쪽 aim)에 터진다. 스킬 설명 창도 이 값을 쓴다
export const BIG_SKILL = {
  warrior: { r: 240, mul: 3 },
  mage: { reach: 360, aim: 200, r: 200, mul: 2.8 },
  archer: { r: 300, mul: 2.6 },
};
// 직업별 몹 · 보스에게 주는 피해 배율 — 평타 · 스킬 · 화상 · 독 모두(결투 · 사냥터 PvP 는 그대로). 10월 23일 마법사 1 → 1.05
export const JOB_DMG = { mage: 1.05, archer: JOB_TUNE.archer.dmg };   // 10월 30일 궁수 1 → 0.9(jobTuneData.js)
// 궁수 피해 감소를 받나 — 총사(전직)는 받지 않는다(10월 31일 "딜 원래대로", JOB_TUNE.archer.gunnerFull)
const archerCut = (h) => h.job === "archer" && !(JOB_TUNE.archer.gunnerFull && advOf(h)?.id === "gunner");
/* 지속 피해 중첩 — jobs 직업이 화상 · 독을 다시 걸면 겹이 하나씩 쌓인다(최대 max 겹, 틱 피해 × 겹).
   여러 번 치는 스킬이 한 번에 다 쌓지 않게 같은 몹에는 gap 초에 한 겹만. 다른 직업이 걸면 겹은 그대로 두고 시간만 새로 */
export const DOT_STACK = { jobs: ["mage"], max: 3, gap: 0.5 };

/* ── 원소 — 디펜스의 원소 탑 여섯에서 가져왔다. 색 · 효과 그림도 그 탑의 것을 쓴다.
   평타에는 약하게, 큰 기술에는 세게 실린다. */
const tint = (id) => P[towerIdx(id)];
export const ELEMS = [
  { id: "flame",   name: "화염", tower: "화염탑", hit: "태운다",          big: "크게 불태운다" },
  { id: "frost",   name: "서리", tower: "서리탑", hit: "느리게 한다",     big: "얼린다" },
  { id: "bolt",    name: "번개", tower: "번개탑", hit: "옆 토끼로 옮겨 붙는다", big: "기절시킨다" },
  { id: "poison",  name: "독",   tower: "독탑",   hit: "독을 스미게 한다", big: "짙은 독을 퍼뜨린다" },
  { id: "corrode", name: "부식", tower: "부식탑", hit: "더 아프게 맞게 한다", big: "크게 약하게 만든다" },
  { id: "gravity", name: "중력", tower: "중력탑", hit: "둘레 토끼를 끌어당긴다", big: "한곳에 모아 묶는다" },
].map((e) => ({ ...e, key: tint(e.id).key, light: tint(e.id).light, dark: tint(e.id).dark }));
/* 원소 없음 — 11월 1일부터 원소는 마법사만 고른다(ELEM_JOBS). 검사 · 궁수는 늘 이것.
   예전 기록에 남은 검사 · 궁수의 원소는 지우지 않고 읽을 때 무시한다(cleanLook · elemOf) */
export const ELEM_JOBS = ["mage"];
export const hasElem = (job) => ELEM_JOBS.includes(job);
export const NO_ELEM = { id: "none", name: "", tower: "", hit: "", big: "", key: "#b9a88a", light: "#efe3c8", dark: "#7c6d55" };   // 무기 빛 — 톤다운 양피지색
const REAL_ELEM = Object.fromEntries(ELEMS.map((e) => [e.id, e]));
export const ELEM_BY_ID = { ...REAL_ELEM, none: NO_ELEM };
// 직업에 맞는 원소 id — 원소를 못 고르는 직업은 "none", 마법사인데 원소가 없거나 틀리면 첫 원소
export const elemFor = (job, elem) => (!hasElem(job) ? "none" : REAL_ELEM[elem] ? elem : ELEMS[0].id);

export const GENDERS = [{ id: "m", name: "남" }, { id: "f", name: "여" }];
export const NAME_MAX = 8;

// 원소 효과 그림 — 날아가는 것 · 맞은 자국 · 큰 기술
const ELEM_ART = {
  flame:   { fly: "flame/fly",   hit: "flame/hit",     big: "flame/storm" },
  frost:   { fly: "frost/fly",   hit: "frost/hit",     big: "frost/big" },
  bolt:    { fly: "bolt/fly",    hit: "bolt/hit",      big: "bolt/storm" },
  poison:  { fly: "poison/fly",  hit: "poison/hit",    big: "poison/storm" },
  corrode: { fly: "corrode/fly", hit: "corrode/hit",   big: "corrode/storm" },
  gravity: { fly: null,          hit: "gravity/crush", big: "gravity/hole" },
  none:    { fly: null,          hit: null,            big: null },   // 원소 없음 — 원소 그림을 띄우지 않는다
};

/* 캐릭터 겉모습 — 이름 · 직업 · 원소 · 성별. 받은 값은 늘 이걸로 걸러 쓴다 */
export const cleanName = (v) => String(v || "").replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
export function cleanLook(d) {
  if (!d) return null;
  const name = cleanName(d.name);
  if (!name || !JOB_BY_ID[d.job] || !(d.gender === "m" || d.gender === "f")) return null;
  return { name, job: d.job, elem: elemFor(d.job, d.elem), gender: d.gender };   // 원소는 직업에 맞춰 고친다(검사 · 궁수는 none)
}
const BASE_LOOK = { name: "", job: "warrior", elem: "none", gender: "m" };
export const jobOf = (h) => JOB_BY_ID[h && h.job] || JOBS[0];
/* 히든 계열(11월 20일 사용자 "히든 직업은 히든직업이고") — 켜진 히든 직업 id, 아니면 "".
   손님 화면은 스냅샷 값(h.bdv · h.gmv · h.env · h.ncv)으로 본다. 사거리 · 다른 무기 판정이 이것을 먼저 본다(hiddenFamilyData.js) */
export const hiddenOf = (h) => !h ? "" : (h.bdv || bloodOn(h)) ? "blood" : gamblerLook(h) ? "gambler" : engineerLook(h) ? "engineer"
  : necroLook(h) ? "necromancer" : illusionLook(h) ? "illusionist" : wyvernLook(h) ? "wyvern" : leviathanLook(h) ? "leviathan" : weaponmasterLook(h) ? "weaponmaster" : kitsuneLook(h) ? "kitsune" : checkmaterLook(h) ? "checkmater" : wukongLook(h) ? "wukong" : blackdragonLook(h) ? "blackdragon" : dancerLook(h) ? dancerLookId(h) : "";
// 평타 모양을 정하는 직업 — 히든 직업은 바탕 직업(검사 회전 베기 · 마법사 구슬)을 따르지 않는다. BLOOD-001 은 레퀴엠으로 한 대상을 쏜다(피해 · 간격은 바탕 그대로)
const basicJob = (h) => (hiddenOf(h) ? { ...jobOf(h), id: HIDDEN_FAMILY.id, splash: 0 } : jobOf(h));
export const elemOf = (h) => (hasElem(jobOf(h).id) ? REAL_ELEM[h.elem] || ELEMS[0] : NO_ELEM);
export const skillName = (h) => [elemOf(h).name, jobOf(h).skill].filter(Boolean).join(" ");
// 화면에 쓰는 직업 이름 — 마법사는 원소를 앞에 붙인다(화염 마법사), 검사 · 궁수는 직업만
export const lookTitle = (h) => [elemOf(h).name, jobOf(h).name].filter(Boolean).join(" ");
// 캐릭터 그림 — public/assets/characters/rpg/<직업>-<성별>/<방향>.webp
export const heroArtPath = (h, view = "front") => {
  const sk = skinOf(h);                                 // 일반 스킨(skinData.js) — 바탕 직업 자리 · 같은 자세 그림이라 무기 손 자리가 그대로 맞는다
  if (sk && sk.base) return skinArtPath(sk, h, view, jobOf(h).id);
  return `/assets/characters/rpg/${jobOf(h).id}-${h && h.gender === "f" ? "f" : "m"}/${view}.webp`;
};
// 지금 그릴 스킨 — 히든 직업 전용은 그 직업이 켜졌을 때만(관리자는 늘)
export const skinOf = (h) => skinLookOf(h, hiddenOf(h));
// 전직한 캐릭터 그림 — <전직>-<성별>/<방향>.webp(무기를 든 그림, tools/cut-adv-classes.py). 전직 전이면 null
// 관리자 전용 스킨(11월 22일 사용자 그림, tools/cut-admin-skin.py) — 서버가 관리자로 알려 준 캐릭터만. h.admin 은 스냅샷(row[23])에 실려 다른 사람 화면에도 이 모습으로 보인다
// 관리자 외형 끄기(12월 11일 사용자 「캐릭터 스킨을 봐야 한다」) — 가방 bag.ao(저장) · 남의 화면은 스냅샷 관리자 칸 값 2(h.aoff). 관리자 권한은 그대로
export const adminLook = (h) => !!(h && h.admin && !h.aoff && !(h.bag && h.bag.ao));
export const advArtPath = (h, view = "front") => {
  const sk = skinOf(h);
  if (sk) return sk.base ? null : skinArtPath(sk, h, view);   // 스킨이 직업 · 전직 · 히든 직업 · 관리자 외형보다 먼저. 일반 스킨은 바탕 직업 그림 길(heroArtPath)로 그린다
  if (adminLook(h)) return `/assets/characters/rpg/admin-skin/${view}.webp`;   // 직업 · 전직 · 히든 직업 외형보다 먼저. 무기를 들지 않은 그림이라 빈손으로 그린다(rpgArt.js drawHero)
  if (gamblerLook(h)) return `/assets/characters/rpg/gambler-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Gambler 002 외형(사용자 그림, tools/cut-gambler-char.py) — 손님은 스냅샷 h.gmv. 해금 시험 중에는 BLOOD-001 보다 먼저
  if (necroLook(h)) return `/assets/characters/rpg/necro-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Necromancer 004 외형(사용자 그림 남 · 여, tools/cut-necro-char.py · 11월 17일)
  if (wyvernLook(h)) return `/assets/characters/rpg/wyvern-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Wyvern Knight 006 외형(사용자 그림 남 · 여, tools/cut-wyvern-char.py · 11월 18일)
  if (leviathanLook(h)) return `/assets/characters/rpg/leviathan-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Leviathan 007 외형(사용자 그림 남 · 여, tools/cut-leviathan-char.py · 12월 5일, 연습장만)
  if (weaponmasterLook(h)) return `/assets/characters/rpg/weaponmaster-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Weapon Master 008 외형(사용자 그림 남 · 여, tools/cut-wm-kitsune-char.py · 12월 9일, 연습장만)
  if (dancerLook(h)) return `/assets/characters/rpg/dancer-${dancerLookId(h) === "flameDancer" ? "flame" : "frost"}-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 010 · 011 외형(사용자 그림 한 벌, tools/cut-dancer-char.py · 12월 18일, 연습장만)
  if (kitsuneLook(h)) return `/assets/characters/rpg/kitsune-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Kitsune 009 외형(사용자 그림 남 · 여, tools/cut-wm-kitsune-char.py · 12월 9일, 연습장만)
  if (checkmaterLook(h) && h.gender === "f") return `/assets/characters/rpg/checkmater-f/${view}.webp`;   // 히든 직업 CHECKMATER 012 여성 외형(사용자 그림, tools/cut-checkmater-char.py · 12월 29일). 남성 그림은 아직 없어 바탕 직업 몸 그대로
  if (blackdragonLook(h)) return `/assets/characters/rpg/blackdragon-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 BLACK DRAGON 014 외형(사용자 그림, tools/cut-blackdragon-char.py · 12월 31일).
  if (wukongLook(h) && h.gender !== "f") return `/assets/characters/rpg/wukong-m/${view}.webp`;   // 히든 직업 WUKONG 013 남성 외형(사용자 그림, tools/cut-wukong-char.py · 12월 31일). 여성 그림은 아직 없어 바탕 직업 몸 그대로
  if (illusionLook(h)) return `/assets/characters/rpg/illusion-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Illusionist 005 외형(사용자 그림 남 · 여, tools/cut-illusion-char.py · 11월 23일)
  if (engineerLook(h)) return `/assets/characters/rpg/engineer-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 Engineer 003 외형(사용자 그림 한 벌 — 남녀 같은 그림, tools/cut-engineer-char.py) — 손님은 스냅샷 h.env
  if (h && (h.bdv || bloodOn(h))) return `/assets/characters/rpg/blood-${h.gender === "f" ? "f" : "m"}/${view}.webp`;   // 히든 직업 BLOOD-001 외형(사용자 그림, tools/cut-blood-char.py) — 전직 그림 자리를 쓴다
  const c = advOf(h);
  return c ? `/assets/characters/rpg/${c.id}-${h.gender === "f" ? "f" : "m"}/${view}.webp` : null;
};

const r1 = (v) => Math.round(v * 10) / 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function dist(ax, ay, bx, by) { return Math.hypot(bx - ax, (by - ay) / RPG.squash); }

/* ── 성장 ──────────────────────────────────────────────── */
export const needXp = (lv) => 30 * lv;         // 1→2 는 30, 그다음부터 30씩 는다
/* 최고 레벨 — 200 → 400 → 800(10월 26일) → 1200(11월 8일, 800~1200 사냥터 highData.js) → 1600(12월 15일, 크리스마스 사냥터) → 2200(12월 26일, 별의 순례길).
   LV_MAX 는 일반 서버의 지금 상한(HIGH.live 전에는 800), LV_TOP 은 테스트 서버까지 포함한 끝. 판정은 lvCap(g) 를 쓴다 */
export const LV_MAX = HIGH.live ? HIGH.lv : HIGH.liveLv;
export const LV_TOP = HIGH.lv;
export const lvCap = (g) => (highOn(g) ? HIGH.lv : HIGH.liveLv);

/* ── 스탯 — 처음 2포인트. 400레벨까지 레벨당 2개, 이후 3개를 받는다.
   스탯 하나에는 STAT_MAX 까지 찍는다. 400레벨 이후에는 3포인트를 받아 800레벨 누적 2,000포인트다.
   물리력은 전사 · 궁수의 공격력, 마법력은 마법사의 공격력과 모든 직업의 화상 · 독 피해를 올린다. */
// 스탯 하나의 상한 — 250 → 400 → 800 → 1200 → 1600 → 2200(800레벨 누적 2,000 · 1200레벨 3,200 · 1600레벨 4,400 · 2200레벨 6,200포인트. 효과는 포인트당 그대로). 판정은 statCap(g)
export const STAT_MAX = HIGH.live ? HIGH.stat : HIGH.liveStat;
export const STAT_TOP = HIGH.stat;
export const statCap = (g) => (highOn(g) ? HIGH.stat : HIGH.liveStat);
// 관리자 캐릭터 — 서버 표의 admin 칸이 켜진 캐릭터(이름 + 코드로 이어 하기 할 때 서버가 알려 준다).
// 레벨은 최고 레벨, 스탯은 다섯 모두 STAT_MAX 로 두고, 코인은 쓰는 대로 이만큼 다시 채운다(돈 무제한)
export const ADMIN = { coins: 99999999 };
export const STAT_PER_LV = 2;
export const STAT_START = 2;
export const CRIT_MAX = 1;            // 치명타 확률 전체 상한 — 스탯 · 장비 · 룬 · 강화 카드를 모두 더한 뒤 한 번만 자른다(12월 11일 사용자 「스탯과 룬 합이 100이면 100」, 전에는 스탯만 0.8 에서 잘려 룬을 더해도 100이 안 됐다)
// per — 포인트 하나의 효과. 10월 26일 사용자 요청으로 1.5배(물리력 · 마법력 2 → 3 · 체력 15 → 22 · 치명타 피해 1 → 1.5).
// 치명타 확률은 상한(CRIT_MAX)이 있어 그대로. 무기 스탯도 포인트 × per 라 같이 오른다(shop.js)
export const STATS = [
  { id: "str", name: "물리력", note: "검사 · 궁수 공격력", base: 10, per: 3, fmt: (v) => String(v) },
  { id: "int", name: "마법력", note: "마법사 공격력 · 화상 · 독 피해", base: 10, per: 3, fmt: (v) => String(v) },
  { id: "hp", name: "체력", note: "최대 체력 (직업 배율을 곱한다)", base: 100, per: 22, fmt: (v) => v.toLocaleString("ko-KR") },
  { id: "crit", name: "치명타 확률", note: "치명타가 터질 확률", base: 5, per: 0.5, fmt: (v) => `${r1(v)}%` },
  { id: "cdmg", name: "치명타 피해", note: "치명타가 터졌을 때 피해", base: 150, per: 1.5, fmt: (v) => `${r1(v)}%` },
];
export const STAT_IDS = STATS.map((t) => t.id);
const STAT_BY_ID = Object.fromEntries(STATS.map((t) => [t.id, t]));
export const noStats = () => Object.fromEntries(STAT_IDS.map((k) => [k, 0]));
export const maxStats = (cap = STAT_MAX) => Object.fromEntries(STAT_IDS.map((k) => [k, cap]));   // 관리자 캐릭터 — 테스트 서버는 statCap(g)
// 이 레벨까지 받은 포인트
export const statEarned = (lv) => { const level=clamp(Math.floor(lv||1),1,LV_TOP); return STAT_START+STAT_PER_LV*(level-1)+Math.max(0,level-COMBAT_RULES.highStatLevel)*(COMBAT_RULES.highStatPoints-STAT_PER_LV); };
export const statSpent = (st) => STAT_IDS.reduce((n, k) => n + ((st && st[k]) || 0), 0);
export const statLeft = (h) => Math.max(0, statEarned(h.lv) - statSpent(h.st));
// 찍은 포인트에 따른 값 — 표의 기본값 + 포인트당 효과
export const statValue = (id, pts) => STAT_BY_ID[id].base + STAT_BY_ID[id].per * (pts || 0);
// 받은 값을 거른다 — 스탯마다 0~STAT_MAX, 모두 합쳐 받은 포인트를 넘지 않게
export function cleanStats(d, lv) {
  const st = noStats();
  let room = statEarned(lv);
  STAT_IDS.forEach((k) => {
    const v = clamp(Math.floor(Number(d && d[k]) || 0), 0, STAT_TOP);   // 찍을 때 상한은 rpgStat 이 statCap(g) 로 본다
    st[k] = Math.min(v, room);
    room -= st[k];
  });
  return st;
}

/* ── 칭호 · 기록 (socialData.js) ─────────────────────────── */
export const newRec = () => Object.fromEntries(REC_IDS.map((k) => [k, 0]));
export function cleanRec(d) {
  const r = newRec();
  REC_IDS.forEach((k) => { r[k] = Math.max(0, Math.floor(Number(d && d[k]) || 0)); });
  return r;
}
// 맡은 의뢰 — { NPC id: { i 의뢰 차례, n 잡은 수 } }. 없는 의뢰는 버린다
export function cleanReqs(d) {
  const out = {};
  if (!d || typeof d !== "object") return out;
  REQ_NPCS.forEach((npc) => {
    const r = d[npc.id], list = REQUESTS[npc.id] || [];
    const i = r ? Math.floor(Number(r.i)) : -1;
    if (!(i >= 0 && i < list.length)) return;
    const q = list[i];
    out[npc.id] = { ...(typeof r.coinOnly==='boolean'?{coinOnly:r.coinOnly}:{}), i, n: q.kind === "hunt" ? clamp(Math.floor(Number(r.n) || 0), 0, q.n) : 0 };
  });
  return out;
}
export const cleanTitles = (list) => (Array.isArray(list) ? [...new Set(list.filter((id) => TITLE_BY_ID[id]))] : []);
// 칭호 조건의 지금 값 — 레벨 · 코인은 캐릭터에서, 나머지는 기록에서
// 도감 열쇠(dex 등, codexData.js CODEX_NEED)는 기록에서 센다
export const needNow = (h, k) => (k === "lv" ? h.lv : k === "coins" ? h.coins : CODEX_NEED[k] ? CODEX_NEED[k](h.rec) : (h.rec && h.rec[k]) || 0);
// 업적 — 조건을 채웠는지 · 이미 보상을 받았는지(가방 b.ac)
export const achMet = (h, a) => Object.entries(a.need).every(([k, n]) => needNow(h, k) >= n);
export const achGot = (h, a) => (((h && h.bag && h.bag.ac) || []).includes(a.id));
export const titleMet = (h, t) => (t.ox ? false : t.off ? offKey(h) === t.off : Object.entries(t.need).every(([k, n]) => needNow(h, k) >= n));
// 직업과 다른 묶음의 무기를 들었으면 그 묶음(sword · bow · staff), 아니면 "" — 방장만 가방을 본다
export function offHand(h) {
  const w = h && h.bag && equipped(h.bag);
  const fam = w && !hiddenOf(h) ? WEAPON_FAMILY[w.t] : "";   // 히든 계열은 검 · 활 · 지팡이 묶음 밖 — 전용 무기에 고정 피해를 걸지 않는다(11월 20일)
  return fam && fam !== JOB_FAMILY[jobOf(h).id] ? fam : "";
}
const offKey = (h) => { const f = offHand(h); return f ? `${jobOf(h).id}:${f}` : ""; };
export const titleName = (id) => (TITLE_BY_ID[id] ? TITLE_BY_ID[id].name : "");

/* 이 기기의 내 캐릭터 — 이름을 처음 한 번 정하고, 처음 게임을 시작할 때 직업 · 원소 · 성별을 정한다.
   넷 다 한 번 정하면 다시 바꿀 수 없다. */
const SAVE_KEY = "flg:rpg3";
function loadSave() {
  try {
    const v = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    if (v && v.v === 3 && cleanName(v.name)) return v;
  } catch { /* 망가진 기록은 새로 시작한다 */ }
  return null;
}
function store(v) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(v)); return true; } catch { return false; }
}
// 저장된 캐릭터 — 없으면 null
export function loadChar() {
  const r = loadSave();
  if (!r) return null;
  const q = r.quest || {};
  const look = cleanLook({ ...BASE_LOOK, ...r, name: r.name }) || { ...BASE_LOOK, name: cleanName(r.name) };
  return {
    ...look,
    ts: Math.max(0, Math.floor(Number(r.ts) || 0)),
    picked: !!r.picked,                          // 직업 · 원소 · 성별을 정했는지 — 정했으면 바꿀 수 없다
    lv: clamp(Math.floor(r.lv || 1), 1, LV_TOP),
    xp: Math.max(0, Math.floor(r.xp || 0)),
    coins: Math.max(0, Math.floor(r.coins || 0)),
    quest: { coinOnly:q.coinOnly, on: !!q.on, n: clamp(Math.floor(q.n || 0), 0, QUEST.need) },
    stats: cleanStats(r.stats, r.lv || 1),
    bag: cleanBag(r.bag, r.admin),                        // 상점 — 무기 · 물약 · 스킬 · 오늘 쓴 횟수
    linked: !!r.linked,                          // 서버에 이 캐릭터가 있다(이름 + 코드로 이어 할 수 있다)
    tok: typeof r.tok === "string" ? r.tok : "", // 서버 입장권 — 없으면 서버에 저장하지 않는다(다른 기기가 나중에 들어왔다)
    admin: !!r.admin,                            // 관리자 — 서버가 알려 준 것만 쓴다
    rec: cleanRec(r.rec),                        // 잡은 수 · 퀘스트 수 — 칭호 조건
    titles: cleanTitles(r.titles),               // 얻은 칭호
    title: TITLE_BY_ID[r.title] ? r.title : "",  // 달고 있는 칭호
    honor: Math.max(0, Math.floor(Number(r.honor) || 0)),   // 명예
    reqs: cleanReqs(r.reqs),                     // 맡은 광장 의뢰
    bf: r.bf,                                    // 남은 물약 효과(packBuffs 꼴) — 다시 접속하면 이어진다
    gift: typeof r.gift === "string" ? r.gift : "",   // 마지막으로 받은 업데이트 선물 id
    rs: typeof r.rs === "string" ? r.rs : "",    // 마지막으로 겪은 서버 초기화 id(itemData.js RESET)
    advClass: cleanAdvClass(r.advClass),         // 1차 전직(advData.js) — 기본 직업(job)은 그대로 둔다
    advQ: cleanAdvQ(r.advQ),                     // 전직 시험 { c 전직, n 진행 }
    advM: r.advClass ? cleanAdvM(r.advM) : 0,     // 전직 숙련도(advData.js ADV_MASTERY) — 예전 기록은 0 = 1단계
  };
}
// 이름을 정한다 — 이미 정해 둔 이름이 있으면 그대로 둔다. acct 는 서버에 만든 계정 { tok }
export function makeChar(name, acct) {
  const cur = loadSave();
  if (cur) return loadChar();
  const n = cleanName(name);
  if (!n) return null;
  store({ v: 3, name: n, lv: 1, xp: 0, coins: 0, quest: { on: false, n: 0 }, ...(acct ? { linked: 1, tok: acct.tok } : {}) });
  return loadChar();
}

/* ── 서버 계정 — 이름 + 코드 (src/net/rpgSave.js) ─────────────────── */
// 서버에 올리는 기록 — 입장권 · 연결 표시는 빼고 보낸다
export function charRecord() {
  const r = loadSave();
  if (!r) return null;
  const { tok: _tok, linked: _linked, admin: _admin, ...data } = r;
  return data;
}
// 서버 연결 상태를 바꾼다 — 코드를 정했거나(linked · tok), 다른 기기에 밀렸을 때(tok 비움)
export function setAccount(patch) {
  const cur = loadSave();
  if (!cur) return false;
  const next = { ...cur, ...patch };
  if (patch.name) next.name = cleanName(patch.name);
  if (patch.linked !== undefined) next.linked = patch.linked ? 1 : 0;
  return store(next);
}
// 서버에서 불러온 캐릭터로 이 기기의 기록을 바꾼다
export function adoptChar(name, data, tok, admin) {
  const n = cleanName(name);
  if (!n || !data || typeof data !== "object") return null;
  const { tok: _tok, linked: _linked, admin: _admin, ...rest } = data;
  if (!store({ ...rest, v: 3, name: n, linked: 1, tok, admin: admin ? 1 : 0 })) return null;
  return loadChar();
}
// 직업 · 원소 · 성별을 정한다 — 이미 정해 두었으면 그대로 두고 false. 관리자 캐릭터는 언제든 다시 정한다
// 관리자 /직업 · 원소 전환 물약으로 바뀐 겉모습을 이 기기 기록에 남긴다(한 번 정한 것도 바꾼다). patch = { job?, elem? }
export function forceLook(patch) {
  const cur = loadSave();
  if (!cur || !patch) return false;
  const job = JOB_BY_ID[patch.job] ? patch.job : cur.job;
  const gender = patch.gender === "m" || patch.gender === "f" ? patch.gender : cur.gender;   // 성전환 물약(11월 27일)
  return store({ ...cur, job, elem: elemFor(job, patch.elem || cur.elem), gender });
}
export function saveLook(d) {
  const cur = loadSave();
  if (!cur || (cur.picked && !cur.admin)) return false;
  return store({ ...cur, job: d.job, elem: elemFor(d.job, d.elem), gender: d.gender, picked: 1 });
}
// 한 사람 되돌리기(PERSONAL_ROLLBACKS)를 방금 겪은 가방인가 — 새 가방에 받은 id 가 있고 옛 가방에는 없다. 레벨이 내려가도 저장해야 한다
const rolledBack = (nb, ob) => PERSONAL_ROLLBACKS.some((r) => ((nb && nb.pg) || []).includes(r.id) && !((ob && ob.pg) || []).includes(r.id));
// 캐릭터를 지운다 — 이름 · 직업 · 원소 · 성별과 레벨 · 코인까지 모두 사라진다
export function deleteChar() {
  try { localStorage.removeItem(SAVE_KEY); return true; } catch { return false; }
}
// 레벨 · 경험치 · 코인 · 퀘스트 · 스탯 · 가방 · 칭호 · 기록 · 명예 · 의뢰를 남긴다. 가방은 저장된 기록을 실은 뒤의 것만 남긴다.
// 이 영웅이 정말 이 기기 사람의 것인가 — 손님은 방장이 스냅샷에 실어 준 자리 주인(h.sw)과 내 id 를 견준다.
// 방장이 둘 생기거나 자리 소식과 스냅샷이 엇갈리면 내 자리 번호에 남의 영웅이 올 수 있다(모두의 레벨이 섞인 사고)
export const ownHero = (h, myId) => !!h && (h.sw === undefined || (!!myId && h.sw === myId));
export function writeChar(d) {
  const cur = loadSave();
  if (!cur || (Number(d.ts) || 0) < (Number(cur.ts) || 0)) return;
  // 레벨은 내려가는 일이 없다 — 내려간 기록이 오면 남의 기록이 섞인 것이니 남기지 않는다(서버 저장도 이 기록을 쓴다)
  // 단, 서버 초기화(RESET)를 방금 겪은 기록은 레벨이 내려가도 남긴다
  const reset = d.rs === RESET.id && cur.rs !== RESET.id;
  if (!reset && !rolledBack(d.bag, cur.bag) && Math.floor(Number(d.lv) || 1) < Math.floor(Number(cur.lv) || 1)) return;
  const bag = d.bag && d.bag.ld ? { ...d.bag, ld: undefined } : cur.bag;
  store({ ...cur, ts: d.ts || 0, lv: d.lv, xp: d.xp, coins: d.coins, quest: { coinOnly:d.quest.coinOnly,on: !!d.quest.on, n: d.quest.n }, stats: { ...d.st }, bag,
    rec: cleanRec(d.rec), titles: cleanTitles(d.titles), title: TITLE_BY_ID[d.title] ? d.title : "",
    honor: Math.max(0, Math.floor(Number(d.honor) || 0)), reqs: cleanReqs(d.reqs),
    gift: d.gift === GIFT.id ? GIFT.id : cur.gift || "", rs: d.rs === RESET.id ? RESET.id : cur.rs || "", bf: packBuffs(d),
    ...advRecord(d, cur, reset || rolledBack(d.bag, cur.bag) || advResetUp(d.bag, cur.bag), cur.job) });
}
// 전직 초기화 물약을 새로 마신 기록인가 — 가방의 초기화 횟수(bag.ar)가 남겨 둔 기록보다 크다
const advResetUp = (nb, ob) => Math.floor(Number(nb && nb.ar) || 0) > Math.floor(Number(ob && ob.ar) || 0);
/* 전직 기록 — 전직은 되돌릴 수 없어, 전직이 빈 기록이 와도(옛 방장 스냅샷 · 섞인 기록) 남겨 둔 전직을 지우지 않는다.
   서버 초기화 · 한 사람 되돌리기 · 전직 초기화 물약(advResetUp) · 관리자(시험용으로 비운다)만 비울 수 있다 */
function advRecord(d, base, clear, job) {
  if (d && d.bag && d.bag.hj && d.bag.hj.active && !d.bag.hj.trial) return { advClass: "", advQ: null, advM: 0 };   // 히든 직업 Gambler 002 도 1차 전직을 대신한다(기획안 공통 규칙)
  if (d && d.bag && d.bag.bd && d.bag.bd.on && !d.bag.bd.trial) return { advClass: "", advQ: null, advM: 0 };   // 히든 직업 BLOOD-001 은 1차 전직을 대신한다(11월 14일 사용자 결정)
  const adv = cleanAdvClass(d.advClass), kept = cleanAdvClass(base && base.advClass);
  const keep = kept && (!job || ADV_BY_ID[kept].job === job) ? kept : "";   // 관리자가 직업을 바꿨으면 옛 직업의 전직은 남기지 않는다
  const cls = adv || (clear || d.admin ? "" : keep);
  // 전직 숙련도 — 오르기만 한다. 같은 전직이면 남겨 둔 값보다 낮은 기록(옛 스냅샷 · 섞인 기록)이 와도 내리지 않는다. 비울 때 · 관리자는 온 값 그대로
  const m = !cls ? 0 : clear || d.admin ? cleanAdvM(d.advM) : Math.max(cleanAdvM(d.advM), cls === kept ? cleanAdvM(base && base.advM) : 0);
  return { advClass: cls, advQ: adv ? null : cleanAdvQ(d.advQ), advM: m };
}

// 전용 서버가 저장할 기록 — 불러온 기록(base) 위에 지금 영웅 상태를 덮는다(writeChar 와 같은 칸). 레벨이 내려갔으면 null
export function heroRecord(h, base, look, g) {
  const b = base && typeof base === "object" ? base : {};
  if (!h || !h.loaded) return null;
  const rb = rolledBack(h.bag, b.bag);
  if (h.rs !== RESET.id && !rb && Math.floor(Number(h.lv) || 1) < Math.floor(Number(b.lv) || 1)) return null;   // 서버 초기화를 겪은 기록은 레벨이 내려가도 남긴다
  const { tok: _tok, linked: _linked, admin: _admin, ...rest } = b;
  const bag = { ...h.bag };
  delete bag.ld;
  // 원소 · 성별은 지금 영웅의 것을 쓴다 — 원소 전환 · 성전환 물약으로 바뀐 값이 자리 소식보다 먼저 남는다
  return { ...rest, ts: h.ts || 0, v: 3, ...(look ? { name: look.name, job: look.job, elem: elemFor(look.job, hasElem(h.job) ? h.elem : look.elem), gender: h.gender === "m" || h.gender === "f" ? h.gender : look.gender, picked: 1 } : {}),
    lv: h.lv, xp: h.xp, coins: h.coins, quest: { coinOnly:h.quest.coinOnly, on: !!h.quest.on, n: h.quest.n }, stats: { ...h.st }, bag,
    rec: cleanRec(h.rec), titles: cleanTitles(h.titles), title: TITLE_BY_ID[h.title] ? h.title : "",
    honor: Math.max(0, Math.floor(Number(h.honor) || 0)), reqs: cleanReqs(h.reqs),
    gift: h.gift === GIFT.id ? GIFT.id : b.gift || "", rs: h.rs === RESET.id ? RESET.id : b.rs || "",
    at: backAt(g, h), tw: g ? towerRecord(g, h) : 0,
    bf: packBuffs(h),                              // 남은 물약 효과 — 새로 고침 · 재접속 · 서버 업데이트 뒤에도 이어진다
    ...advRecord(h, b, (h.rs === RESET.id && b.rs !== RESET.id) || rb || advResetUp(h.bag, b.bag), h.job) };
}

/* 다시 붙을 때 제자리로(12월 4일 · 12월 31일 넓힘) — 새로 고침 · 끊김 · 서버 배포 뒤 다시 들어오면 있던 곳에 세운다.
   기록에 마지막 자리 at = [맵 id, x, y, 시간 칸, 체력 비율, 던전 칸] 을 남긴다(뒤 둘은 던전 · 월드보스만).
   - 늘 있는 맵(사냥터 · 마을 · 이야기 · 루트 맵 · 훈련장 · 낚시터)은 그 자리. 시험을 풀던 중이면 시험 상태가 사라지니 그 맵 입구.
   - 길드 광장은 화면이 길드 소식(sync)을 알린 뒤 들어간다(guild.js hallBack). 토벌 중이었어도 길드 광장까지만 — 거기서 다시 합류한다.
   - 던전은 그 무리부터 남은 시간으로 잇고(dungeonResume), 월드보스는 싸움이 이어지는 동안만 돌아간다. 쓰러졌거나 끝난 판은 광장.
   - 심연의 탑은 tw(towerRecord). 결투장 · 몹 레이스 · 시험 맵은 광장 그대로.
   시간 칸은 2분마다 바뀌어, 가만히 있는 사람도 2분에 한 번만 저장된다(room.js saveOne 은 칸만 본다) */
export const BACK = { slot: 120000, recent: 2, stay: 15 };   // 시간 칸 길이(밀리초) · 몇 칸 전까지 되살리나(던전 · 탑 · 월드보스) · 늘 있는 맵은 30분까지(휴대폰이 탭을 재웠다 깨워도 제자리)
const backSlot = () => Math.floor(Date.now() / BACK.slot);
const backFresh = (slot, n) => { const age = backSlot() - Number(slot); return age >= 0 && age <= n; };
const backOk = (M) => !!M && !M.sandbox && !!(M.zone || M.village || M.train || M.story || M.lq || M.wmq || M.kq || M.iceFishing || M.bloodLab || M.casino);   // lq — 레비아탄 루트 맵(탈출 중이면 leviQuest.js startEscape 가 체크포인트로 옮긴다)
// 풀던 시험이 있는가 — 시험 상태는 저장하지 않는다. 시험 한가운데가 아니라 입구에서 다시 시작하게 한다
const backTrial = (h) => !!((h.rtRun && h.rtRun.a) || (h.dqRun && h.dqRun.a) || (h.sxRun && h.sxRun.a) || (h.wqRun && h.wqRun.tr) || (h.iqRun && h.iqRun.tr) || (h.nqRun && h.nqRun.tr) || (h.kqRun && h.kqRun.tr) || eqInTrial(h) || h.gt);
// 루트 맵은 열려 있고 그 문을 지난 사람만(rt · dq · sx 는 제 tick 이 닫힌 맵을 광장으로 돌려보낸다)
const backQuestOk = (h, M) => !(M.wmq && !(wmqOn(h) && wmqHas(h, WMQ_MAP_NEED[M.id]))) && !(M.kq && !(kqOn(h) && kqHas(h, KQ_MAP_NEED[M.id])))
  && !(M.lq && !(lqOn(h) && lqHas(h, LQ_MAP_NEED[M.id]))) && !(M.wq && !wqOn(h)) && !(M.iq && !iqOn(h)) && !(M.requiem && !h.bag.rq);
// 홈 버튼으로 직접 나간 사람(h.homeOut, room.js drop)은 자리를 남기지 않는다 — 다시 들어오면 광장(12월 5일 사용자). 끊김 · 새로 고침은 그대로 제자리
function backAt(g, h) {
  const M = MAPS[h.map];
  if (h.homeOut || !M) return 0;
  const [x, y] = backTrial(h) ? M.spawn : [h.x, h.y];
  const at = [M.id, Math.round(x), Math.round(y), backSlot()];
  if (backOk(M) || M.guildHall) return at;
  if (h.down > 0) return 0;                       // 판이 있는 곳 — 쓰러진 채 새로 고쳐 되살아나지 않게
  if (M.guildRaid) return at;
  const hp = h.max > 0 ? Math.round((h.hp / h.max) * 1000) / 1000 : 1;
  if (M.worldBoss) return [...at, hp];
  const run = g && !M.abyss ? dungeonRecord(g, h) : 0;
  return run ? [...at, hp, run] : 0;
}
// 저장할지 견줄 값 — 걷기만 해도 10초마다 쓰지 않게 맵 · 시간 칸 · 던전 무리만 본다(D1 쓰기 한도)
export const backKey = (at) => (at ? [at[0], at[3], at[5] ? [at[5].u, at[5].w] : 0] : 0);
// 기록의 자리로 세운다 — 처음 들어올 때만(rpgJoin). 오래된 자리 · 맞지 않는 맵이면 광장 그대로
function backTo(g, h, at) {
  if (!Array.isArray(at) || at.length < 4) return;
  const x = Number(at[1]), y = Number(at[2]);
  let M = MAPS[at[0]];
  if (!M || !Number.isFinite(x) || !Number.isFinite(y)) return;
  if (M.guildHall || M.guildRaid) {
    if (backFresh(at[3], BACK.stay)) h.hallBack = { at: M.guildHall ? [x, y] : null, until: Date.now() + GUILD_HALL.backWait };
    return;
  }
  const stay = backOk(M);
  if (!backFresh(at[3], stay ? BACK.stay : BACK.recent)) return;
  if (stay) {
    if (!backQuestOk(h, M) || (M.iceFishing && !xmasOn(g))) return;
    if (M.requiem) M = MAPS[RQ_MAPS[h.pi]];       // 제3격리실은 자리마다 제 칸
  } else if (M.worldBoss) {
    if (!(g.wb && g.wb.active && g.wb.active.phase === "fight")) return;
  } else {
    M = M.dungeon && !M.abyss ? MAPS[dungeonResume(g, h, M, at[5])] : null;
    if (!M) return;
  }
  h.map = M.id; h.x = x; h.y = y; h.gateCd = 1;
  keepIn(h, M, 20);
  h.tx = undefined; h.ty = undefined;
  if (!stay) h.hp = Math.max(1, Math.round(h.max * clamp(Number(at[4]) || 1, 0.01, 1)));   // 새로 고침으로 체력을 채우지 못하게
}

/* ── 세계 ──────────────────────────────────────────────── */
export function makeWorld() {
  const g = {
    mode: "rpg", t: 0, wb:newWorldBossState(), wbServer:"RPG1",
    heroes: new Array(RPG_CREW_MAX).fill(null), mobs: [], hits: [], respawn: [], pending: {},
    fx: [], out: null, banner: null, shake: 0, nextId: 1,
    looks: new Array(RPG_CREW_MAX).fill(null), names: [], mySeat: -1,
    notes: [],                                    // 상점 결과 — { who, ok, msg } 내 것만 화면에 띄운다
    bagRR: 0,                                     // 가방을 돌아가며 다시 보내는 차례
    sys: [],                                      // 알림 한 줄(파티 · 칭호) — { who, msg, at } 내 것만 채팅 칸에 띄운다
    loots: [],                                    // 보스 보상 「아이템 획득」 창 — { who, title, sub, items, at } 내 것만 띄운다(LootPanel.jsx)
    duels: [],                                    // 진행 중인 결투 — 방장만 { a, b, wa, wb, ring, phase, t, cnt, ret }
    nextParty: 1, titleT: 0,                      // 새 파티 번호 · 칭호 조건을 다시 보는 때
    gruns: [], gresults: [],
    runs: [],                                     // 진행 중인 던전 — { id, slot, map, t 남은 초, wave, phase, end, gap } (손님도 스냅샷으로 받는다)
    aruns: [],                                    // 진행 중인 심연의 탑 — { slot, map, f 층, t 남은 초, phase, end, hpScale } (스냅샷 ab)
    race: newRace(),                              // 광장 몹 레이스(race.js) — 통째로 스냅샷 race
  };
  SPAWNS.forEach((sp, gi) => { for (let i = 0; i < sp.n; i++) spawnMob(g, gi); });
  return g;
}

function makeHero(pi, look, map = "plaza") {
  const [sx, sy] = MAPS[map].spawn;
  const h = {
    ts: 0, trade: null,
    pi, map, x: sx + (Math.random() - 0.5) * 120, y: sy + (Math.random() - 0.5) * 60, dir: 1, face: 0, hold: [], dest: null,
    hp: 0, max: 0, down: 0, lv: 1, xp: 0, coins: 0, quest: { on: false, n: 0 }, loaded: 0, st: noStats(),
    cd: 0.5, sk: 0, swing: 0, kills: 0, flash: 0, numAcc: 0, numT: 0, calm: 0, gateCd: 0,
    buff: 0, buffAmt: 0, guard: 0,
    bag: newBag(), bf: {},            // 상점 가방 · 버프 물약 { 스탯id: { t 남은 초, a 양 } }
    auto: 1, fire: 0, fireQ: 0,       // 자동 평타 · 스페이스를 누르고 있는지 · 눌렀던 한 번을 잠깐 기억
    pty: 0, invite: null,             // 파티 번호(0 이면 없음) · 받은 초대 { from 보낸 사람 자리, t 남은 초 }
    rec: newRec(), titles: [], title: "",   // 잡은 수 · 얻은 칭호 · 달고 있는 칭호
    honor: 0,                               // 명예 — 결투에서 이기면 오른다
    reqs: {},                               // 맡은 광장 의뢰 { NPC id: { i, n } }
    gift: "",                               // 받은 업데이트 선물 id(itemData.js GIFT)
    rs: "",                                 // 겪은 서버 초기화 id(itemData.js RESET)
    pvpOn: 0, pvpT: 0,                      // 사냥터 PvP 를 켰는지 · 다시 바꿀 수 있을 때까지 남은 초
    advClass: "", advQ: null, advM: 0,      // 1차 전직 · 전직 시험 · 전직 숙련도(advData.js) — 싸우는 동안의 상태는 h.as(advance.js)
    duelInv: null, dvs: -1, dph: 0, dtl: 0, ring: -1,   // 받은 결투 신청 · 결투 상대 자리 · 단계(1 준비 2 싸움 3 끝) · 남은 초 · 결투장 칸
  };
  wear(h, look);
  refreshHp(h, true);
  return h;
}
// 겉모습(직업 · 원소 · 성별)을 입힌다
function wear(h, look) {
  const l = look || BASE_LOOK;
  h.job = jobOf(l).id; h.elem = elemOf(l).id; h.gender = l.gender === "f" ? "f" : "m";
  h.who = l.who || "";
}

// 실제로 쓰는 스탯 — 찍은 포인트의 값 + 장착한 무기 · 패시브 스킬 · 버프 물약
/* 히든 직업 공격력(12월 5일 사용자) — 히든 직업은 물리력 · 마법력을 따로 두지 않고 「공격력」 하나만 찍는다.
   값은 마법력 칸(int)에 모이고 효과는 마법력과 같다(평타 · 스킬 · 화상 · 독 모두). 아직 옮기지 못한 물리력 포인트도 셈에 함께 넣는다(상한 안에서).
   칭호 공격력은 물리력 · 마법력 양쪽에 붙으므로 한 번만 센다. 전용 무기 · 물약 · 전직 몫은 두 칸을 합친다 */
const hiddenAtkExtra = (h) => extraStat(h, "int") + extraStat(h, "str") - titleStat(h.titles, "str");
export const extraOf = (h, id) => (!hiddenOf(h) ? extraStat(h, id) : id === "int" ? hiddenAtkExtra(h) : id === "str" ? 0 : extraStat(h, id));
export const statTotal = (h, id) => (hiddenOf(h) && (id === "int" || id === "str")
  ? statValue("int", Math.min(STAT_TOP, h.st.int + h.st.str)) + hiddenAtkExtra(h)
  : statValue(id, h.st[id]) + extraStat(h, id));
// 최대 체력 = 체력 스탯 × 직업 배율 — 레벨은 포인트로만 오른다
const heroMaxHp = (h) => Math.round(statTotal(h, "hp") * jobOf(h).hp * armorHpMul(h) * guildBuff(h) * advHpMul(h) * acHpMul(h) * runeHpMul(h) * (1 + boostOf(h, "hpm")));   // 심연의 탑 강화 카드(abyssCards.js)   // 암살자 · 엘프는 체력이 낮다(advData.js ADV_BODY)   // 투구가 최대 체력을 올린다
export function refreshHp(h, full) {
  h.max = heroMaxHp(h);
  if (full) h.hp = h.max;
  else h.hp = Math.min(h.max, h.hp);
}
// 공격력 배율 — 스탯 10 이 1배. 마법사는 마법력, 전사 · 궁수는 물리력을 쓴다
const buffMul = (h) => (h.buff > 0 ? 1 + h.buffAmt : 1) * (1 + boostOf(h, "atk"));   // 힘힘의 물약
export const physMul = (h) => (statTotal(h, "str") / 10) * buffMul(h) * armorAtkMul(h) * guildBuff(h) * empowerAttack(h) * acAtkMul(h) * runeAtkMul(h);   // 바지 · 전설 신발이 공격력을 올린다
export const magMul = (h) => (statTotal(h, "int") / 10) * buffMul(h) * armorAtkMul(h) * guildBuff(h) * empowerAttack(h) * acAtkMul(h) * runeAtkMul(h);   // 룬 — 주 공격력
export const heroDmgMul = (h) => (jobOf(h).id === "mage" ? magMul(h) : physMul(h)) * bloodJobAtk(h);   // BLOOD-001 폭주 +25% · 탈진 -90%
export const critChance = (h) => statTotal(h, "crit") / 100;   // 스탯 · 장비 몫 — 상한은 critRoll 이 합계에 건다
// 이번 타격의 치명타 확률 합계 — 상한 CRIT_MAX. 부동소수 오차로 100이 99.999…가 되지 않게 소수 여섯째 자리에서 맞춘다
export const critTotal = (...ps) => Math.min(CRIT_MAX, Math.round(ps.reduce((a, b) => a + (b || 0), 0) * 1e6) / 1e6);
export const critMul = (h) => statTotal(h, "cdmg") / 100 + worldCritBonus(h);
export const heroRange = (h) => hiddenOf(h) ? hiddenRange(hiddenOf(h)) * acRangeMul(h)   // 히든 계열 전용 사거리 — 바탕 직업 rng · 궁수 보정을 쓰지 않는다
  : jobOf(h).rng * RPG.rangeMul * (jobOf(h).id === "archer" ? JOB_TUNE.archer.range : 1) * acRangeMul(h);   // 10월 30일 궁수 사거리 +15%
// 평타 판정과 사거리 원이 버프를 포함한 같은 반지름을 쓴다.
export const heroAttackRange = h => h.spec?.range ?? heroRange(h) * advRangeMul(advEngine, h) * shadowRangeMul(h);
// 공격 속도 배율 — 전설 바지 · 신발 · 성전 · 강화 카드 · 암흑검 연격 · 룬 · 눈사람 외투. 히든 직업과 섬멸자 평타 간격도 이 값으로 나눈다(12월 28일 사용자 — 능력치 모두 적용)
const aspdOf = (h) => (1 + armorAspd(h) + guildAspd(h)) * acAspdMul(h) * shadowAspd(h) * runeAspdMul(h) * xmasAspdMul(h);
// 스킬 범위 · 투사체가 날아가는 시간 — 강화 카드 · 룬
const skArea = (h) => (h.ac ? acSkArea(h) : 1) * runeArea(h);
const flyMul = (h) => (h.ac ? acFly(h) : 1) * runeFly(h);
const heroCd = (h) => jobOf(h).cd / aspdOf(h);

/* 총 능력치(룬 탭, 12월 28일 사용자) — 스탯 · 무기 · 방어구 · 룬 · 칭호 · 펫 · 물약을 모두 더해 지금 실제로 쓰는 값. 판정과 같은 함수를 부른다.
   main [이름, 값, 룬 합에서 온 몫] · more 룬 합 가운데 위에 없는 것 [이름, 값] */
const SHEET_MORE = ["hunt", "mobDmg", "bossDmg", "area", "fly", "dash", "outSpd", "healIn", "shieldIn", "pvpTake", "mobTake", "bossTake", "nearTake", "farTake"];
const SHEET_NAME = { hunt: "몬스터에게 주는 피해", pvpTake: "플레이어에게 받는 피해 감소" };
export function statSheet(h) {
  if (!h) return null;                             // 자리를 막 떠난 순간
  const s = runeSum(h) || {}, n1 = (v) => (Math.round(v * 10) / 10).toLocaleString("ko-KR");
  const more = (v, p = "%") => (v ? `+${n1(v)}${p}` : "");
  const pct = (mul) => `${mul >= 1 ? "+" : ""}${n1((mul - 1) * 100)}%`;
  return {
    main: [
      ["공격력", Math.round(heroDmgMul(h) * 10).toLocaleString("ko-KR"), more(s.atk)],
      ["최대 체력", h.max.toLocaleString("ko-KR"), more(s.hp)],
      ["치명타 확률", `${n1(critTotal(critChance(h), acCritAdd(h), (s.crit || 0) / 100) * 100)}%`, more(s.crit, "%p")],
      ["치명타 피해", `${n1((critMul(h) + acCdmgAdd(h)) * 100 + (s.cdmg || 0))}%`, more(s.cdmg, "%p")],
      ["받는 피해 감소", `${n1((1 - armorTakeMul(h) * advTakeMul(h) * (1 - classCut(h, advOf(h)?.id, "phys")) * (1 - Math.min(RUNE.cutMax, (s.def || 0) / 100)) * acTakeMul(h)) * 100)}%`, more(s.def)],
      ["공격 속도", pct(aspdOf(h)), more(s.aspd)],
      ["스킬 대기시간 감소", `${n1((1 - cdMul(h) * worldVoidCd(h) * acCdMul(h)) * 100)}%`, more(s.cdr)],
      ["이동 속도", pct((speedMul(h) + armorSpeed(h, 1, 0) + runeSpd(h)) * advSpeedMul(h) * acSpeedMul(h)), more(s.spd)],
      ["자연 회복량", `+${n1(s.regen || 0)}%`, more(s.regen)],
      ...(h.ac ? [                                  // 심연의 탑 — 강화 카드가 바꾸는 나머지 능력치. 모두 전투와 같은 함수
        ["방어력(카드)", pct(1 + acDef(h) / 100), ""],
        ["받는 회복량", pct(acHealMul(h) * healCut(h) * runeHealIn(h)), more(s.healIn)],
        ["얻는 보호막", pct(acShieldMul(h) * runeShieldIn(h)), more(s.shieldIn)],
        ["보호막 지속시간", pct(acShieldDur(h)), ""],
      ] : []),
    ],
    cond: acSheetCond(h).map(({ n, t }) => [CARD_BY_N[n].name, cardText(n, t)]),   // 조건이 맞을 때만 듣는 카드
    more: SHEET_MORE.filter((k) => s[k]).map((k) => [SHEET_NAME[k] || RUNE_SUBS[SUB_BY_ID[k]].name, `+${n1(s[k])}%`]),
  };
}

/* 자리마다 앉은 사람의 겉모습 — 방장과 손님 모두 자리가 바뀔 때마다 넣는다.
   seats[pi] = { id, name, hero: { name, job, elem, gender } } 또는 null */
export function rpgLooks(g, seats) {
  g.looks = seats.map((s) => {
    const l = s && cleanLook(s.hero);
    return l ? { ...l, who: s.id } : null;
  });
  g.names = seats.map((s) => (s && s.name) || "");
  // 손님 화면에 이미 선 영웅도 겉모습을 맞춘다 — 주인 id(who)는 그대로 둔다. 여기서 바꾸면 rpgSyncSeats 가 자리 주인이 바뀐 것을 못 알아챈다
  g.heroes.forEach((h, pi) => { if (h && g.looks[pi]) { const who = h.who; wear(h, g.looks[pi]); if (who) h.who = who; } });
}

/* 자리에 앉은 사람을 세계에 세우고, 떠난 사람은 뺀다 (방장만) */
export function rpgSyncSeats(g, seats) {
  rpgLooks(g, seats);
  g.looks.forEach((look, pi) => {
    const cur = g.heroes[pi];
    if (cur && (!look || cur.who !== look.who)) g.heroes[pi] = null;     // 떠났거나 다른 사람이 앉았다
    if (look && !g.heroes[pi]) {
      const h = g.heroes[pi] = makeHero(pi, look);
      const pend = g.pending[pi];
      delete g.pending[pi];
      if (pend) rpgJoin(g, pi, pend.d, pend.who);       // 같은 사람이 보낸 기록일 때만 싣는다(rpgJoin 이 본다)
      fx(g, "plaza", { kind: "nova", x: h.x, y: h.y - 10, r: 60, color: elemOf(h).light, n: 8, t: 0.6, life: 0.6 });
    }
  });
}

/* 들어온 사람이 알려 준 제 기록 — 아직 세워지지 않았으면 세울 때 쓴다.
   who 는 보낸 사람의 접속 id. 자리 번호만 믿으면, 그 자리를 떠난 사람이 늦게 보낸 기록이
   새로 앉은 사람에게 실려 남의 캐릭터를 덮어쓴다(레벨 100 → 36 사고). 그래서 자리 주인과 같을 때만 싣는다 */
export function rpgJoin(g, pi, d, who) {
  const h = g.heroes[pi];
  const owner = h ? h.who : g.looks[pi] && g.looks[pi].who;
  if (who !== undefined && owner && who !== owner) return;
  if (!h) { g.pending[pi] = { d, who }; return; }
  if (!d || (Number(d.ts) || 0) < (h.ts || 0) || (h.loaded && (Number(d.ts) || 0) === (h.ts || 0))) return;
  // 기록의 이름이 자리에 앉은 캐릭터와 다르면 싣지 않는다 — 같은 브라우저 다른 탭의 캐릭터 기록이 섞여 왔다(남의 레벨 · 관리자 표시가 옮겨 간 사고)
  const look = g.looks[pi];
  if (d.name && look && look.name && d.name !== look.name) return;
  const rb = PERSONAL_ROLLBACKS.find((r) => sameName(g.names[pi] || (look && look.name), r.name));
  if (rb && d.admin) d = { ...d, admin: 0 };       // 되돌리기 대상은 관리자 표시가 실려 와도 관리자가 아니다
  if (!d.admin && d.rs !== RESET.id) d = resetRecord(d);   // 서버 초기화 — 관리자만 빼고 처음으로
  const keepHp = h.migr && h.hp > 0 ? h.hp : 0;   // 방장을 이어받는 중이면 체력은 그대로
  const first = !h.loaded && !h.migr;            // 막 들어왔다 — 거래 · 길드 뒤 다시 불러오기(reload)는 자리를 옮기지 않는다
  h.ts = Math.max(0, Math.floor(Number(d.ts) || 0));
  h.lv = clamp(Math.floor(Number(d.lv) || 1), 1, LV_TOP);   // 800 을 넘은 기록도 그대로(레벨업 상한은 giveXp 의 lvCap)
  h.xp = clamp(Math.floor(Number(d.xp) || 0), 0, needXp(h.lv) - 1);
  h.coins = Math.max(0, Math.floor(Number(d.coins) || 0));
  const q = d.quest || {};
  h.quest = { coinOnly:q.coinOnly,on: !!q.on, n: clamp(Math.floor(Number(q.n) || 0), 0, QUEST.need - 1) };
  if (d.admin) {                                  // 관리자 — 최고 레벨 · 코인 가득
    h.admin = 1;
    h.lv = lvCap(g); h.xp = 0;                   // 테스트 서버는 1200(highOn)
    h.coins = Math.max(h.coins, ADMIN.coins);
  }
  h.st = h.admin ? maxStats(statCap(g)) : cleanStats(d.stats, h.lv);   // 관리자는 모든 스탯이 최대
  h.bag = cleanBag(d.bag, h.admin);
  h.bag.ld = 1;
  if (first) applyBuffs(h, d.bf);                 // 남은 물약 효과 — 나가 있던 동안은 시간이 흐르지 않는다. 다시 불러오기(reload)는 지금 것을 둔다
  h.rec = cleanRec(d.rec);
  h.honor = Math.max(0, Math.floor(Number(d.honor) || 0));
  h.reqs = cleanReqs(d.reqs);
  h.titles = cleanTitles(d.titles);
  h.title = h.titles.includes(d.title) ? d.title : "";
  h.gift = typeof d.gift === "string" ? d.gift : "";
  h.rs = d.admin ? RESET.id : typeof d.rs === "string" ? d.rs : "";
  // 1차 전직 — 기본 직업과 맞고 전직 레벨을 넘은 것만(서버 초기화로 레벨이 내려가면 비어 온다). 시험은 전직 전에만
  const adv = ADV_BY_ID[cleanAdvClass(d.advClass)];
  h.advClass = adv && adv.job === h.job && (h.lv >= ADV.lv || h.admin) ? adv.id : "";
  const aq = cleanAdvQ(d.advQ);
  h.advQ = !h.advClass && aq && ADV_BY_ID[aq.c].job === h.job ? aq : null;
  h.advM = h.advClass ? cleanAdvM(d.advM) : 0;   // 전직 숙련도 — 전직했을 때만(없던 기록은 0 = 1단계)
  if (rb) rollbackHero(g, h, rb);
  givePersonalLevel(g, h, g.names[pi] || (look && look.name));
  if (h.gift !== GIFT.id) giveGift(g, h);         // 이번 업데이트 선물 — 캐릭터마다 한 번
  if (!g.test) {                                  // 제작 개편 전 물약 정리 — 캐릭터마다 한 번(테스트 방은 저장하지 않으니 건드리지 않는다)
    const pc = convertOldPotions(h);
    if (pc && pc.n > 0) sys(g, h.pi, `물약 제작이 생겨 종류마다 ${POTION_CONVERT.keep}개만 남기고 ${pc.n}개를 ${pc.coins.toLocaleString("ko-KR")}코인으로 바꿔 드렸습니다.${pc.left ? ` 코인 한도 때문에 ${pc.left}개는 그대로 둡니다.` : ""}`);
  }
  if (!h.bag.oc) {                                // 직업과 다른 무기 정리 — 고정 피해가 생기기 전에 들고 있던 것은 한 번 풀어 가방에 둔다(빼앗지 않는다)
    h.bag.oc = 1; h.bag.v++;
    if (offHand(h)) {
      h.bag.e = 0;
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "무기를 잘못 들었어요", color: "#e9d39a", t: 1.8, life: 1.8, who: h.pi });
      sys(g, h.pi, "무기를 잘못 들었어요. 들고 있던 무기는 가방에 넣어 두었습니다.");
    }
  }
  if (storyCleared(h.bag.sq) && !h.rec.story) h.rec.story = 1;   // 메인 이야기를 마친 기록 — 칭호 「네 갈래의 증인」 조건
  if (sxHas(h, 'aw')) h.rec.sx2 = 1;              // 총사 2차 각성 — 칭호 「최후의 특수요원」(기록 칸이 아니라 가방 깃발에서 다시 센다)
  if (sxHas(h, 'max')) h.rec.sx2max = 1;          // 직업 Lv.200 · 연마 합계 150 — 「완성된 섬멸자」
  awardTitles(g, h, true);                        // 예전 캐릭터도 이미 채운 조건의 칭호는 조용히 받는다
  if (d.auto !== undefined) h.auto = d.auto ? 1 : 0;
  if (d.pvp !== undefined) h.pvpOn = d.pvp ? 1 : 0;
  if (d.hideGear !== undefined) h.hideGear = cleanHideGear(d.hideGear);   // 장비 외형 숨기기 — 이 기기 설정
  if (Array.isArray(d.hold)) rpgHold(g, pi, d.hold);   // 누르고 있던 방향 — 이어받을 때 멈추지 않게
  refreshHp(h, true);
  if (keepHp) h.hp = Math.min(h.max, keepHp);
  if (first) backTo(g, h, d.at);
  if (first) abyssResume(g, h, d.tw);
  h.migr = 0;
  h.loaded = 1;
  if (d.mv) rpgMove(g, pi, d.mv);                 // 가던 목적지 — 이어받을 때 멈추지 않게(맵이 다르면 버려진다)
}

/* 서버 초기화(itemData.js RESET) — 이름 · 직업 · 원소 · 성별은 두고, 레벨 · 경험치 · 코인 · 스탯 · 가방(무기 · 방어구 · 물약 · 재료 · 스킬) ·
   기록 · 칭호 · 명예 · 의뢰를 처음으로 돌린다. 한 사람 선물을 또 받지 않게 받은 표시(bag.pg)만 남기고,
   업데이트 선물도 받은 것으로 친다(초기화 직후에 또 주지 않는다) */
function resetRecord(d) {
  const bag = cleanBag({ pg: d.bag && d.bag.pg, n: d.bag && d.bag.n, ar: d.bag && d.bag.ar, oc: 1 });   // 전직 초기화 횟수(ar)는 줄면 안 된다(advResetUp)
  return { ts: d.ts || 0, lv: 1, xp: 0, coins: 0, quest: { on: false, n: 0 }, stats: {}, bag, rec: {}, titles: [], title: "", honor: 0, reqs: {},
    gift: GIFT.id, rs: RESET.id, auto: d.auto, pvp: d.pvp, hold: d.hold, admin: 0 };
}

/* 한 사람 되돌리기(itemData.js PERSONAL_ROLLBACKS) — 한 번만. 레벨 · 코인을 낮추고 전설 특별 무기를 가방에서 빼며 그 몫이 아닌 칭호를 뗀다 */
function rollbackHero(g, h, rb) {
  if ((h.bag.pg || []).includes(rb.id)) return;
  h.lv = clamp(rb.lv, 1, LV_TOP); h.xp = 0; h.coins = rb.coins;
  h.st = cleanStats({}, h.lv);                     // 찍은 스탯 없음 — 그 레벨 몫의 포인트를 모두 돌려준다
  h.admin = 0;
  if (rb.items) {                                  // 아이템 전부 — 배운 스킬 · 스킬 칸 · 받은 표시만 남기고 새 가방으로
    const keep = { s: h.bag.s, ks: h.bag.ks, pg: h.bag.pg, oc: 1, v: h.bag.v, n: h.bag.n, ar: h.bag.ar || 0 };
    h.bag = Object.assign(cleanBag({}), keep, { ld: 1 });
  } else if (rb.legends) {
    const ids = new Set(SPECIALS.filter((sp) => !sp.world && !sp.adv && !sp.hold && sp.g === ADMIN_LEGEND.grade).map((sp) => sp.id));
    h.bag.w = h.bag.w.filter((w) => !(w.sp && ids.has(w.sp)));
    if (!h.bag.w.some((w) => w.u === h.bag.e)) h.bag.e = 0;
  }
  if (h.lv < ADV.lv) { h.advClass = ""; h.advQ = null; h.advM = 0; h.as = null; }   // 전직 레벨 아래로 되돌렸으면 전직도 비운다
  h.titles = (h.titles || []).filter((id) => { const t = TITLE_BY_ID[id]; return !t || !((t.need && t.need.lv > h.lv) || (t.need && t.need.coins > h.coins)); });
  h.title = h.titles.includes(h.title) ? h.title : "";
  h.bag.pg = [...(h.bag.pg || []), rb.id]; h.bag.v += 1;
  sys(g, h.pi, `기록이 잘못 부풀려져 레벨 ${h.lv}로 되돌렸습니다. 스탯 포인트는 모두 다시 찍을 수 있습니다.`);
}

/* 한 사람 레벨 올리기(itemData.js PERSONAL_LEVELS) — 한 번만. 레벨이 낮을 때만 올리고 찍은 스탯은 그대로 둔다(포인트는 레벨 몫만큼 늘어난다) */
function givePersonalLevel(g, h, name) {
  const pl = PERSONAL_LEVELS.find((r) => sameName(name, r.name));
  if (!pl || h.admin || (h.bag.pg || []).includes(pl.id)) return;
  h.bag.pg = [...(h.bag.pg || []), pl.id]; h.bag.v += 1;
  if (h.lv >= pl.lv) return;
  h.lv = clamp(pl.lv, 1, LV_TOP); h.xp = 0;
  h.st = cleanStats(h.st, h.lv);
  sys(g, h.pi, `레벨 ${h.lv}로 올려 드렸습니다. 스탯 포인트 ${statLeft(h)}개를 찍을 수 있습니다.`);
}

/* 업데이트 선물 — 물약 · 재료를 가방에 넣고 받았다고 적어 둔다. 손님 화면은 스냅샷의 선물 표시로 안내 창을 띄운다 */
function giveGift(g, h) {
  giftsAfter(h.gift).forEach((gf) => {
    Object.entries(gf.potions).forEach(([id, n]) => { h.bag.p[id] = Math.min(POTION.stackMax, (h.bag.p[id] || 0) + n); });
    Object.entries(gf.mats).forEach(([id, n]) => addMat(h.bag, id, n));
  });
  h.bag.v += 1;
  h.gift = GIFT.id;
  sys(g, h.pi, "업데이트 선물을 받았습니다. 가방(I)에서 확인하세요.");
}

// 한 사람 선물 — 이름이 같으면 한 번 준다(이름은 공백을 고르게 해서 견준다). 가방이 가득 차면 다음에 다시 본다
const sameName = (a, b) => String(a || "").trim().replace(/\s+/g, " ") === String(b || "").trim().replace(/\s+/g, " ");
// 관리자 — 전설 특별 무기를 모두 한 번 준다(id 를 바꾸면 다시 본다 · 가진 것은 건너뛴다 · 가방에 자리가 없으면 다음에 다시 본다)
export const ADMIN_LEGEND = { id: 1, grade: 4 };
function giveAdminLegends(g, h) {
  if (!h.admin || !h.bag || h.bag.lg === ADMIN_LEGEND.id) return;
  const want = SPECIALS.filter((sp) => !sp.world && !sp.adv && !sp.hold && sp.g === ADMIN_LEGEND.grade && !h.bag.w.some((w) => w.sp === sp.id));
  const n = Math.max(0, Math.min(want.length, weaponCap(h) - h.bag.w.length));
  want.slice(0, n).forEach((sp) => { h.bag.w.push({ u: h.bag.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }); });
  if (n === want.length) h.bag.lg = ADMIN_LEGEND.id;
  if (!n) return;                                  // 넣은 것이 없으면 알리지 않는다(0.5초마다 다시 본다)
  h.bag.v += 1;
  sys(g, h.pi, n === want.length ? `관리자 — 전설 무기 ${n}자루를 가방에 넣었습니다.`
    : `관리자 — 가방 자리가 모자라 전설 무기 ${n}자루만 넣었습니다. 무기를 팔면 나머지를 넣습니다.`);
}
/* 관리자 장비 — 기록이 섞인 사고(10월 19일)로 관리자의 무기 강화 · 방어구 · 주문서 · 스킬이 비어 다시 채운다(사용자 요청 10월 20일).
   한 번만(받은 차례 bag.ak, id 를 올리면 다시): 특별 무기 스물둘 모두 · 특별 무기 강화 최대 · 전설 방어구 넷(끼워 준다).
   늘 채우는 것(재료처럼 쓰면 바로 다시 찬다): 모든 스킬 최고 레벨 · 지역 워프권 · 하락 방지권 */
export const ADMIN_KIT = { id: 1, up: ENHANCE.max, armor: ARMOR_GRADES.length - 1 };
function giveAdminKit(g, h) {
  if (!h.admin || !h.bag) return;
  const b = h.bag;
  let changed = false;
  SHOP_SKILLS.forEach((s) => {
    if ((b.s[s.id] || 0) >= s.gold.length) return;
    b.s[s.id] = s.gold.length;
    autoSlot(b, s.id);
    changed = true;
  });
  if (b.wp < WARP.max) { b.wp = WARP.max; changed = true; }
  if (b.gd < GUARD.max) { b.gd = GUARD.max; changed = true; }
  if (b.ak !== ADMIN_KIT.id) {
    const room = weaponCap(h) - b.w.length;
    const want = SPECIALS.filter((sp) => !sp.world && !sp.adv && !sp.hold && !b.w.some((w) => w.sp === sp.id));
    want.slice(0, Math.max(0, room)).forEach((sp) => { b.w.push({ u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }); });
    b.w.forEach((w) => { if (w.sp) w.up = ADMIN_KIT.up; });
    if (!b.a) b.a = [];
    if (!b.ae) b.ae = {};
    ARMOR_SLOTS.forEach((sl) => {
      let a = b.a.find((q) => q.s === sl.id && q.g === ADMIN_KIT.armor);
      if (!a && b.a.length < armorCap(h)) { a = { u: b.n++, s: sl.id, g: ADMIN_KIT.armor }; b.a.push(a); }
      if (a) b.ae[sl.id] = a.u;
    });
    b.ak = ADMIN_KIT.id;
    changed = true;
    refreshHp(h, true);                             // 투구가 최대 체력을 올린다
    sys(g, h.pi, `관리자 — 특별 무기 ${SPECIALS.filter(sp => !sp.world && !sp.adv && !sp.hold).length}자루(강화 +${ADMIN_KIT.up}) · 전설 방어구 넷 · 모든 스킬 · 주문서를 채웠습니다.`);
  }
  if (changed) b.v += 1;
}
function givePersonal(g, h) {
  if (!h.bag || !g.names) return;
  PERSONAL_GIFTS.forEach((pg) => {
    if (!sameName(g.names[h.pi], pg.name) || (h.bag.pg || []).includes(pg.id)) return;
    if ((h.bag.a || []).length + (pg.armor || []).length > armorCap(h)) return;
    (pg.armor || []).forEach((q) => { h.bag.a.push({ u: h.bag.n++, s: q.s, g: q.g }); });
    h.bag.pg = [...(h.bag.pg || []), pg.id];
    h.bag.v += 1;
    sys(g, h.pi, pg.msg);
  });
}

/* 스탯을 찍는다 (방장만 판정) — add 는 { 스탯id: 올릴 포인트 }. 남은 포인트와 스탯 상한을 넘으면 받지 않는다.
   되돌리기는 없다. */
export function rpgStat(g, pi, add) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !add || typeof add !== "object") return false;
  if (hiddenOf(h) && add.str) add = { ...add, int: (Number(add.int) || 0) + (Number(add.str) || 0), str: 0 };   // 히든 직업은 공격력 하나 — 물리력으로 온 요청도 공격력으로
  const next = { ...h.st };
  let n = 0;
  for (const k of STAT_IDS) {
    const v = Math.floor(Number(add[k]) || 0);
    if (v < 0) return false;
    next[k] += v;
    n += v;
    if (next[k] > statCap(g)) return false;
  }
  if (n <= 0 || n > statLeft(h)) return false;
  const wasFull = h.hp >= h.max;
  h.st = next;
  refreshHp(h, false);
  if (wasFull && h.down <= 0) h.hp = h.max;        // 가득 차 있었으면 늘어난 만큼도 채운다
  fx(g, h.map, { kind: "call", x: h.x, y: h.y - 96, text: `스탯 +${n}`, color: "#ffe08a", t: 0.8, life: 0.8,
    snd: "build", who: pi });
  return true;
}

/* 세팅 칸(statSet.js) — req { op: buy 칸 열기 | save 지금 낀 룬 · 방어구 저장 | load 불러오기, i 칸 }.
   불러오면 룬 네 칸과 방어구 네 부위가 저장한 대로 바뀐다. 가방에 없는 것은 빈 자리로 둔다 */
export function rpgStatSet(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag || !req || typeof req !== "object") return false;
  const ss = statSets(h.bag), i = Number(req.i);
  const done = (msg) => { h.bag.ss = ss; h.bag.v += 1; sys(g, pi, msg); return true; };
  if (req.op === "buy") {
    if (!g.server) return void sys(g, pi, "세팅 칸은 전용 서버에서만 열 수 있습니다.");
    if (i !== ss.n || ss.n >= STAT_SET.max) return false;   // 화면이 본 다음 칸과 같을 때만 — 두 번 눌러도 한 칸만 산다
    if (!h.admin) {
      const have = oxOf(h.bag);
      if (have < STAT_SET.price) return void sys(g, pi, "오닉스가 모자랍니다.");
      h.bag.ox = have - STAT_SET.price;
      if (!h.bag.ox) delete h.bag.ox;
    }
    ss.n += 1; ss.l.push(0);
    return done(`세팅 ${ss.n} 칸을 열었습니다.`);
  }
  if (!Number.isInteger(i) || i < 0 || i >= ss.n) return false;
  if (req.op === "save") {
    ss.l[i] = gearNow(h.bag);
    return done(`지금 낀 룬과 방어구를 세팅 ${i + 1}에 저장했습니다.`);
  }
  if (req.op !== "load" || !ss.l[i]) return false;
  if (inDuel(h) || isPvp(h.map)) return void sys(g, pi, "결투 중에는 세팅을 불러올 수 없습니다.");
  const wasFull = h.hp >= h.max;
  const miss = gearWear(h.bag, ss.l[i]);
  done(`세팅 ${i + 1}을 불러왔습니다.${miss ? ` 가방에 없는 ${miss}개는 비워 두었습니다.` : ""}`);
  refreshHp(h, false);
  if (wasFull && h.down <= 0) h.hp = h.max;
  return true;
}

/* ── 연출 — 어느 맵에서 일어났는지 함께 적는다 ─────────────── */
// 연출 숫자는 소수 둘째 자리까지만 — 스냅샷에 실려 가는 글자 수를 줄인다(그림에는 차이가 없다)
const FX_ROUND = 100;
/* 스킬 연출의 주인(by) — 지금 판정 중인 사람의 자리. 사람이 많은 맵에서 손님 화면이 남의 연출을 덜 그리는 데 쓴다(rpgArt.js CROWD).
   스킬 · 입력 · 사람마다 도는 판정 · 늦게 나가는 타격(later · 투사체 · 균열 · 장판) 동안만 정해 둔다. 모르면 -1(남의 것으로 본다) */
let fxBy = -1;
export const setFxBy = (pi) => { const prev = fxBy; fxBy = Number.isInteger(pi) ? pi : -1; return prev; };
export function fx(g, map, item) {
  const it = { map };
  for (const k in item) { const v = item[k]; it[k] = typeof v === "number" ? Math.round(v * FX_ROUND) / FX_ROUND : v; }
  if (fxBy >= 0 && it.by === undefined && typeof it.kind === "string" && it.kind.startsWith("sk_")) it.by = fxBy;
  if (it.kind === "art" && !it.art) return;       // 원소 없는 검사 · 궁수 — 띄울 원소 그림이 없다
  if (it.kind === "cut") g.fx = g.fx.filter((f) => f.fid !== it.ref);   // 맞은 투사체 그림을 지운다
  else if (it.kind === "wipe") g.fx = g.fx.filter((f) => f.map !== map);   // 솔로 아레나 — 끝난 경기의 연출을 모두 지운다
  else g.fx.push(it);
  if (it.kick && (it.kickBy ?? g.mySeat) === g.mySeat && g.heroes[g.mySeat]?.map === map) g.shake = Math.max(g.shake, Math.min(.6, it.kick));
  // 소식 봉투의 종류 칸 k 와 연출 자체의 k(칩 장막 남은 비율 · 터렛 종류 …)가 겹치면 연출이 봉투를 덮어 손님 · 전용 서버 화면에서 통째로 사라졌다 → fk 로 옮겨 싣는다
  if (g.out) g.out.push(it.k === undefined ? { k: "fx", ...it } : { ...it, k: "fx", fk: it.k });
}
function say(g, map, x, y, text, color) {
  fx(g, map, { kind: "text", x, y, text, color, t: 0.9, life: 0.9 });
}

/* ── 조작 ──────────────────────────────────────────────── */
// 손님의 누름 · 뗌(hold · fire)은 마지막 상태만 뜻이 있다 — 늦게 도착한 옛 것(번호가 작은 것)은 버린다.
// 번호가 없으면(옛 버전 손님) 그대로 받는다. 대쉬 · 스킬 같은 한 번짜리 입력은 버리지 않는다
const FRESH_SLOT = { wySlash: "wySlash", hold: "hold", mv: "hold", fire: "fire", wcharge: "wcharge", waim: "waim", rgo: "rgo", blood: "blood" };   // blood — BLOOD-001 누름 · 뗌(늦게 온 옛 누름이 뗀 뒤에 차징을 다시 켜지 않게)   // rgo 레이스 질주 누름 · 뗌   // 마우스 이동(mv)은 누름(hold)과 번호 칸을 같이 쓴다 — 둘 다 "마지막 걷는 뜻"이다
export function freshInput(h, kind, q, now) {
  const slot = Object.prototype.hasOwnProperty.call(FRESH_SLOT, kind) ? FRESH_SLOT[kind] : null;
  if (!slot || !q) return true;
  if (!h.inq) h.inq = {};
  if (q <= (h.inq[slot] || 0)) return false;
  h.inq[slot] = q;
  if (slot === "hold") h.inqAt = now;           // 받은 때 — 스냅샷에 "몇 ms 전에 받았다"로 실어 손님이 견줄 때를 맞춘다
  return true;
}
// 손님이 누름 · 뗌을 보낸 때를 적어 둔다 — 방장이 그 번호를 알려 주면 그때의 내 위치와 견준다
export function noteSent(g, q) {
  if (!g.sentQ) g.sentQ = {};
  g.sentQ[q] = g.t;
  // 마지막 전송과 방장이 확인 중인 입력의 기준 시각은 남긴다.
  // 오래 누른 뒤 새 입력을 보내도 이전 번호를 담은 진행 중 스냅샷을 비교할 수 있게.
  for (const k in g.sentQ) if (+k !== q && +k !== g.ackHoldQ && g.t - g.sentQ[k] > SYNC.hist + 1) delete g.sentQ[k];
}
// 내 위치 기록에서 at 때의 자리 — 기록보다 옛때면 null
function histAt(h, at) {
  const H = h.hist;
  if (!H || !H.length || at < H[0].t) return null;
  for (let i = H.length - 1; i >= 0; i--) {
    if (H[i].t <= at) {
      const b = H[i + 1];
      if (!b) return H[i];
      const u = (at - H[i].t) / Math.max(1e-6, b.t - H[i].t);
      return { x: H[i].x + (b.x - H[i].x) * u, y: H[i].y + (b.y - H[i].y) * u };
    }
  }
  return null;
}
// 내 자리를 옮기면 기록도 같이 옮긴다 — 같은 차이를 두 번 고치지 않게
function shiftMe(h, dx, dy) {
  h.x += dx; h.y += dy;
  if (h.hist) h.hist.forEach((p) => { p.x += dx; p.y += dy; });
}
export function rpgHold(g, pi, dirs) {
  const h = g.heroes[pi];
  if (h && !(h.tauntT>0)) {
    h.hold = Array.isArray(dirs) ? dirs.filter((d) => typeof d === "string").slice(0, 4) : [];
    if (h.hold.length) h.dest = null;             // 방향키가 이긴다 — 마우스 목적지는 버린다
  }
}

/* ── 마우스 오른쪽 클릭 이동 ─────────────────────────────────
   입력 mv = { x, y, m } — 땅 좌표와 그 좌표를 본 맵. 방장 · 서버 · 손님 화면이 같은 rpgWalk 로 목적지까지 걷는다.
   목적지 h.dest = { map, x, y, mob } (mob 은 몹 따라가기용 자리 — 1단계는 늘 -1). 스냅샷 영웅 줄 55 에 x · y 를 싣는다 */
export function stopMove(h) {
  if (!h) return;
  h.dest = null; h.destT = 0; h.destSide = 0; h.destFree = 0; h.destBest = Infinity; h.destP = 0;
}
export function rpgMove(g, pi, d) {
  const h = g.heroes[pi];
  if (h && d && d.stop === true) return void stopMove(h);   // 이동 방식을 키보드로 바꿀 때 — 가던 목적지만 취소한다
  if (!h || !h.loaded || h.down > 0 || h.tauntT > 0 || trading(h) || (h.hold && h.hold.length)) return;
  if (!d || typeof d !== "object" || d.m !== h.map || !MAPS[h.map]) return;   // 옛 맵 좌표는 버린다(맵을 옮긴 뒤 늦게 닿은 입력)
  if (!Number.isFinite(d.x) || !Number.isFinite(d.y) || Math.abs(d.x) > MOVE.max || Math.abs(d.y) > MOVE.max) return;
  const o = { x: d.x, y: d.y, ring: h.ring, dk: duelZoneK(h) };
  keepIn(o, MAPS[h.map], 20);                      // 맵 밖 · 분수 안 · 결투 칸 밖을 눌러도 가장 가까운 걸을 수 있는 곳으로
  h.dest = { map: h.map, x: o.x, y: o.y, mob: -1 };
  h.destT = 0; h.destSide = 0; h.destFree = 0; h.destBest = Infinity; h.destP = 0;
}

// 걷는 길을 막는 것 — 4대4 결투장은 제 칸의 구조물만(줄어드는 벽에 닿은 것은 무너져 빠진다)
const ringOf = (M, o) => M?.rings && M.rings[o?.ring];
export function blocksOf(M, o) {
  const R = ringOf(M, o);
  if (!R?.blocks) return M.blocks || [];
  const zk = o.dk ?? duelZoneK(o);
  return zk >= 1 ? R.blocks : R.blocks.filter((b) => blockUp(R, b, zk));
}
const groundSpd = (h) => ringSpeed(ringOf(MAPS[h.map], h), h);   // 빙판 · 늪처럼 걷는 속도가 다른 땅

// 걷는 속도(px/초) — 키보드 · 마우스 걷기와 몹의 추격 판단이 함께 쓴다. 전직 몸(엘프 · 암살자 빠름 · 총사 장전 둔화) · 심연의 탑 카드 · 레퀴엠 차징 중 둔화 · 건물 안 걷기 배율(bodyScale.js)
const walkSpeed = (h, dx, dy) => RPG.spd * mapSpeed(MAPS[h.map]) * (speedMul(h) + armorSpeed(h, dx, dy) + runeSpd(h)) * advSpeedMul(h) * acSpeedMul(h) * bloodSlow(h) * bloodJobSlow(h) * wyvernSpd(h) * leviathanSpd(h) * kitsuneSpd(h) * checkmaterSpd(h) * wukongSpd(h) * dancerSpd(h) * groundSpd(h);

// 누르고 있는 만큼 걷는다 — 방장과 손님 화면 양쪽에서 같은 식으로 돈다
export function rpgWalk(h, dt) {
  if (h && MAPS[h.map] && MAPS[h.map].race) return;   // 레이스 트랙 — 위치는 레이스가 정한다(race.js)
  if (!h || h.down > 0 || soloBusy(h) || ccRooted(h) || stormBusy(h) || xmasBusy(h) || engineerRooted(h)) return;   // 하이퍼 레일 캐논을 쏘는 동안도 · 결투에서 경직 · 띄움 · 속박이면 걷지 못한다 — 목적지는 남겨 둔다
  if (!h.hold || !h.hold.length) {
    if (!h.dest) return;
    const ms = mapSpeed(MAPS[h.map]);   // 빠른 맵(건물 안)은 틱을 나눠 걷는다 — 한 번에 가는 거리를 보통 걸음(1배)으로 맞춰 돌아가기 · 막힘 판단이 보통 걸음과 같이 돈다(1.5배처럼 정수가 아니면 마지막 한 번만 짧다)
    for (let rem = ms; rem > 1e-6 && h.dest; rem -= 1) walkTo(h, dt * Math.min(1, rem) / ms);
    return;
  }
  if (h.dest) stopMove(h);                        // 방향키가 이긴다
  let dx = 0, dy = 0;
  h.hold.forEach((d) => {
    if (d === "left") dx -= 1;
    else if (d === "right") dx += 1;
    else if (d === "up") dy -= 1;
    else if (d === "down") dy += 1;
  });
  if (!dx && !dy) return;
  const len = Math.hypot(dx, dy);
  if (!bloodAimLock(h) && !bloodJobAimLock(h) && !blackdragonAimLock(h)) {                         // 레퀴엠 차징 중 포인터로 겨누면 몸 방향은 포인터가 정한다
    if (dx) h.dir = dx < 0 ? -1 : 1;
    h.face = dy < 0 ? 2 : dx ? 1 : 0;              // 0 비스듬히 앞 · 1 옆 · 2 뒤
    h.look = [dx / len, dy / len]; h.lookF = h.face;
  }   // 마지막으로 걸은 쪽 — 키를 떼도 이쪽을 바라본다(aimDir)
  // 이속 물약 · 신발 — 방장과 손님이 같은 값(스냅샷의 물약 효과 · h.arm)으로 걷는다
  const v = walkSpeed(h, dx / len, dy / len);
  stepWalk(h, MAPS[h.map], (dx / len) * v * dt, (dy / len) * v * RPG.squash * dt);
}

// 한 틱에 걷는 거리를 MOVE_SUB 씩 나눠 옮기며 막힌 곳에서 밀어낸다 — 빠르게 걸어도(건물 안 3배) 가구 · 벽을 건너뛰지 않는다
const MOVE_SUB = 16;
function stepWalk(h, M, mx, my) {
  const n = Math.max(1, Math.ceil(Math.hypot(mx, my / RPG.squash) / MOVE_SUB));
  for (let i = 0; i < n; i++) { h.x += mx / n; h.y += my / n; keepIn(h, M, 20); }
}

// 목적지까지 한 걸음 — 닿으면 목적지를 지운다. 길이 막혀 거의 못 나아가면 잠깐 두고 보다가 버린다
function walkTo(h, dt) {
  const D = h.dest, M = MAPS[h.map];
  if (!D || !M || D.map !== h.map) return void stopMove(h);   // 맵이 바뀌었다 — 어느 문으로 왔든 목적지를 버린다(안전망)
  const sq = RPG.squash;
  const dx = D.x - h.x, dy = (D.y - h.y) / sq;      // 위아래는 땅 비율로 줄여 센다
  const d = Math.hypot(dx, dy);
  if (d < (h.destBest ?? Infinity) - MOVE.prog) { h.destBest = d; h.destP = 0; }   // 더 가까워졌다
  else if ((h.destP = (h.destP || 0) + dt) >= MOVE.progT) return void stopMove(h);   // 한참 나아가지 못했다 — 좁은 틈에서 왔다 갔다 한다
  const ux = dx / (d || 1), uy = dy / (d || 1);
  const [sx, sy] = MOVE.steer ? steerAround(h, M, D, ux, uy, d, dt) : [ux, uy];
  const v = walkSpeed(h, sx, sy);
  const step = v * dt;
  if (d <= Math.max(MOVE.arrive, step)) {          // 닿았다
    h.x = D.x; h.y = D.y;
    keepIn(h, M, 20);
    return void stopMove(h);
  }
  const hx = Math.abs(sx) > MOVE.look ? Math.sign(sx) : 0, hy = Math.abs(sy) > MOVE.look ? Math.sign(sy) : 0;
  if (!bloodAimLock(h) && !bloodJobAimLock(h) && !blackdragonAimLock(h)) {
    if (hx) h.dir = hx;                              // 8방향으로 끊어 바라본다 — 거의 위아래로 걸을 때 좌우가 떨지 않게
    h.face = hy < 0 ? 2 : hx ? 1 : 0;
    h.look = [sx, sy]; h.lookF = h.face;
  }
  const ox = h.x, oy = h.y;
  stepWalk(h, M, sx * step, sy * step * sq);
  const moved = Math.hypot(h.x - ox, (h.y - oy) / sq);
  if (moved < step * MOVE.stuckFrac) {              // 거의 못 나아갔다 — 막힌 곳
    h.destT = (h.destT || 0) + dt;
    if (h.destT >= MOVE.stuckT) stopMove(h);
  } else h.destT = 0;
}

// 가는 길이 둥근 장애물(분수 · 노점 · 문 · 던전 구덩이)에 걸리면 목적지 쪽에 가장 가까우면서 앞이 트인 방향으로 튼다.
// 방향을 turn 씩 돌려 가며 probe 만큼 앞이 트이는지 본다. 도는 쪽은 한 번 정해 길이 한동안 트일 때까지 고정한다(떨림 방지) —
// 단 반대쪽이 flip 칸 넘게 더 가까우면 바꾼다(맵 끝에 막힌 쪽으로 계속 돌지 않게). 목적지가 장애물 바로 곁이면 그 장애물은 건너뛴다(둘레만 돌지 않게)
function pathBlocked(h, M, tx, ty, hx, hy, len) {
  const sq = RPG.squash, px = h.x, py = h.y / sq;
  const ex = px + hx * len, ey = (py + hy * len) * sq;
  if (ex < RPG.edge || ex > M.w - RPG.edge || ey < M.top || ey > M.h - RPG.edge) return true;   // 맵 밖으로 가는 길
  for (const b of blocksOf(M, h)) {
    const cx = b.x, cy = b.y / sq, R = b.r + MOVE.pad;
    if (Math.hypot(tx - cx, ty - cy) < R) continue;                  // 목적지가 이 장애물의 여유 안 — 곁으로 바로 간다(미끄러진다)
    const along = (cx - px) * hx + (cy - py) * hy;
    if (along <= 0) continue;                                        // 장애물이 뒤에 있다
    const t = Math.min(along, len);
    if (Math.hypot(px + hx * t - cx, py + hy * t - cy) < R) return true;
  }
  return false;
}
function steerAround(h, M, D, ux, uy, d, dt) {
  const tx = D.x, ty = D.y / RPG.squash, len = Math.min(d, MOVE.probe);
  if (!pathBlocked(h, M, tx, ty, ux, uy, len)) {                    // 곧장 가도 된다
    h.destFree = (h.destFree || 0) + dt;
    if (h.destFree >= MOVE.free) h.destSide = 0;
    return [ux, uy];
  }
  h.destFree = 0;
  const turns = Math.round(Math.PI / MOVE.turn);                    // 180도까지
  const turn = (side, i) => { const a = side * i * MOVE.turn, c = Math.cos(a), s = Math.sin(a); return [ux * c - uy * s, ux * s + uy * c]; };
  const probe = (side) => { for (let i = 1; i <= turns; i++) { const [hx, hy] = turn(side, i); if (!pathBlocked(h, M, tx, ty, hx, hy, len)) return i; } return Infinity; };
  let side = h.destSide;
  if (!side) side = probe(1) <= probe(-1) ? 1 : -1;                  // 처음 — 더 적게 트는 쪽(같으면 오른쪽)
  else if (probe(-side) + MOVE.flip < probe(side)) side = -side;     // 고른 쪽이 훨씬 막혔다 — 반대쪽으로 바꾼다
  h.destSide = side;
  const i = probe(side);
  return i === Infinity ? [ux, uy] : turn(side, i);                  // 어느 쪽도 막혔으면 그대로 간다 — 막힘 규칙이 곧 목적지를 버린다
}

// 맵 가장자리와 막힌 곳(분수) 밖으로 밀어낸다
function keepIn(o, M, rad) {
  o.x = clamp(o.x, RPG.edge, M.w - RPG.edge);
  o.y = clamp(o.y, M.top, M.h - RPG.edge);
  if (M.walk && !M.walk.some((w) => o.x >= w[0] && o.x <= w[2] && o.y >= w[1] && o.y <= w[3])) {   // 걸을 수 있는 네모 밖 — 가장 가까운 네모 안으로(레비아탄 루트 물 · 벽)
    let bx = o.x, by = o.y, bd = Infinity;
    for (const w of M.walk) { const x = clamp(o.x, w[0], w[2]), y = clamp(o.y, w[1], w[3]), d = Math.hypot(x - o.x, y - o.y); if (d < bd) { bd = d; bx = x; by = y; } }
    o.x = bx; o.y = by;
  }
  const R = M.rings && M.rings[o.ring];
  if (R) {                                         // 결투 중이면 제 칸(타원) 밖으로 못 나간다 — 3분 뒤부터 칸이 줄어 벽이 안으로 민다(duel.js duelZoneK)
    const zk = o.dk ?? duelZoneK(o);
    const nx = (o.x - R.x) / (R.rx * zk - rad), ny = (o.y - R.y) / (R.ry * zk - rad);
    const k = Math.hypot(nx, ny);
    if (k > 1) { o.x = R.x + (o.x - R.x) / k; o.y = R.y + (o.y - R.y) / k; }
  }
  if (M.oval) {                                    // 솔로 아레나 원형 투기장 — 타원 벽 안
    const k = Math.hypot((o.x - M.oval.x) / (M.oval.rx - rad), (o.y - M.oval.y) / (M.oval.ry - rad));
    if (k > 1) { o.x = M.oval.x + (o.x - M.oval.x) / k; o.y = M.oval.y + (o.y - M.oval.y) / k; }
  }
  blocksOf(M, o).forEach((b) => {
    const dx = o.x - b.x, dy = (o.y - b.y) / RPG.squash;
    const d = Math.hypot(dx, dy);
    const min = b.r + rad;
    if (d < min && d > 0.01) {
      o.x = b.x + (dx / d) * min;
      o.y = b.y + (dy / d) * min * RPG.squash;
    }
  });
}

/* 장비 외형 숨기기 — 무기 · 방어구 겉모습만 감춘다(능력치 · 장착 효과는 그대로). 비트 묶음이라 다른 사람 화면에도 스냅샷으로 간다 */
export const HIDE_GEAR = { weapon: 1, armor: 2 };
export const cleanHideGear = (v) => (Number.isInteger(v) ? v & (HIDE_GEAR.weapon | HIDE_GEAR.armor) : 0);
export function rpgHideGear(g, pi, v) {
  const h = g.heroes[pi];
  if (h) h.hideGear = cleanHideGear(v);
}

/* 자동 평타 켜고 끄기 */
export function rpgAuto(g, pi, on) {
  const h = g.heroes[pi];
  if (h) h.auto = on ? 1 : 0;
}

/* 스페이스 평타 — 누르고 있는 동안 쿨이 돌 때마다 친다. 짧게 눌렀다 떼도 한 번은 나간다. */
export function rpgFire(g, pi, on) {
  const h = g.heroes[pi];
  if (!h) return;
  const fresh = on && !h.fire;                      // 평타 버튼을 새로 눌렀다(누르고 있던 것 · 키 반복 · 다시 보낸 같은 상태는 아니다)
  h.fire = on ? 1 : 0;
  if (fresh) h.dqFire = (h.dqFire || 0) + 1;       // 010 · 011 획득 루트 — 새로 누른 평타 수(진입 의식 · 마지막 발도)
  if (!on || h.down > 0) return;
  if (MAPS[h.map].race) return void rpgRace(g, pi, { op: "item" });   // 몹 레이스 — 공격 키 · 버튼으로 아이템을 쓴다
  if (bloodSwordPress(bloodJobEngine, g, h, fresh)) { h.fireQ = 0; return; }   // BLOOD-001 혈검을 들고 있다 — 새 누름마다 한 번 벤다(원래 무기 평타는 나가지 않는다)
  h.fireQ = leviathanOn(h) || weaponmasterOn(h) || kitsuneOn(h) || checkmaterOn(h) || wukongOn(h) || blackdragonOn(h) || dancerOn(h) ? Math.max(0.35, h.cd + 0.05) : 0.35;  // 레비아탄은 빠르게 눌러도 다음 평타 틱까지 입력을 남긴다.
  if (MAPS[h.map].safe) return say(g, h.map, h.x, h.y - 90, MAPS[h.map].story ? "이곳에서는 싸울 수 없다" : MAPS[h.map].village ? "마을에서는 싸울 수 없다" : "광장에서는 싸울 수 없다", "#d9c9a6");
  if (isPvp(h.map) && h.dph === 1) say(g, h.map, h.x, h.y - 90, "곧 시작합니다", "#d9c9a6");
  // 사거리 안에 아무도 없어도 친다 — 겨눈 쪽으로 허공을 벤다 · 쏜다(heroAttack)
}

export function npcNear(h) {
  if (!h) return null;
  const n = MAPS[h.map].npcs.find((q) => dist(h.x, h.y, q.x, q.y) <= (q.worldBoss?WORLD_BOSS.portal.reach:RPG.talkR)) || null;
  if (n || h.map !== "plaza" || !atDgGate(h)) return n;
  return MAPS.plaza.npcs.find((q) => q.dungeon) || null;   // 던전 입구 앞에 서도 던전 관리인과 말한다
}

/* 사냥꾼에게 말을 건다 — 퀘스트를 받거나, 얼마나 남았는지 듣는다 */
export function rpgTalk(g, pi) {
  const h = g.heroes[pi];
  if (h && h.loaded && rqTalk(requiemEngine, g, h)) return;
  if (h && h.loaded && bloodSpotTalk(bloodJobEngine, g, h)) return;   // BLOOD-001 단서 조사 자리(bloodUnlock.js)
  if (h && h.loaded && gamblerSpotTalk(gamblerEngine, g, h)) return;   // Gambler 002 단서 조사 자리(gamblerUnlock.js)
  const npc = npcNear(h);
  if (!h || !npc || h.down > 0 || npc.shop || npc.board || npc.req || npc.dungeon || npc.worldBoss || npc.guild || npc.guildDoor || npc.guildRaidDoor || npc.guildDuelDoor || npc.adv || npc.market || npc.abyss || npc.race || npc.eventMaster || npc.fishShop || npc.village || npc.bbs) return;   // 상점 · 순위판 · 의뢰는 화면에서 창을 연다
  if (npc.id === QUEST_NPC) { meetNpc(h, QUEST_NPC); bloodHunterTalk(bloodJobEngine, g, h, npc); }
  if (!h.quest.on) {
    h.quest = { on: true, n: 0, coinOnly:h.lv>QUEST.lv };
    fx(g, h.map, { kind: "call", x: npc.x, y: npc.y - 96, text: "퀘스트 받음", color: "#ffe08a", t: 0.9, life: 0.9,
      snd: "build", who: pi });
  } else {
    say(g, h.map, npc.x, npc.y - 70, `토끼 ${QUEST.need - h.quest.n}마리 남았네`, "#f0dcb4");
  }
}

/* 약초 채집 — req = { op: "go", i 채집물 번호(없으면 가장 가까운 것) } · { op: "stop" }. 시작 · 완료 · 보상은 여기(서버)가 정한다 */
export function rpgHerb(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req) return false;
  if (req.op === "stop") { h.gath = null; return true; }
  if (req.op !== "go" || h.gath) return false;
  const i = Number.isInteger(req.i) ? req.i : (herbNear(g, h) || {}).i;
  const why = gatherStart(g, h, i);
  if (why) return void sys(g, pi, `${why}.`);
  stopMove(h);
  return true;
}

/* 의뢰인을 만났는지 — 처음 한 번은 그 NPC 에게 말을 걸어 받아야 하고, 그 뒤로는 내 화면의 의뢰 창에서 받는다(사용자 결정 10월 19일).
   만난 NPC id 는 가방 bag.mt 에 남는다(저장 · 스냅샷이 가방과 함께 간다). 이 결정 전부터 맡고 있던 의뢰 · 퀘스트도 만난 것으로 본다 */
export const QUEST_NPC = "hunter";                // 토끼 퀘스트를 주는 사냥꾼(MAPS.field.npcs)
export const metNpc = (h, id) => !!h && (((h.bag && h.bag.mt) || []).includes(id)
  || (id === QUEST_NPC ? !!(h.quest && h.quest.on) : !!(h.reqs && h.reqs[id])));
function meetNpc(h, id) {
  if (!h.bag || ((h.bag.mt || (h.bag.mt = [])).includes(id))) return;
  h.bag.mt.push(id);
  h.bag.v += 1;                                   // 가방이 바뀌었다 — 손님에게도 보낸다(packBags)
}

/* 사냥꾼의 토끼 퀘스트 — 처음은 사냥꾼에게 말을 걸어 받고, 그 뒤로는 내 화면의 의뢰 창에서 받고 포기한다. 다 잡으면 저절로 끝난다(op: "take" · "drop") */
export function rpgQuest(g, pi, op) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || h.down > 0) return false;
  if (op === "take" && !h.quest.on) {
    if (!metNpc(h, QUEST_NPC)) return void sys(g, pi, "처음에는 토끼 사냥터의 사냥꾼에게 말을 걸어 받아야 합니다.");
    h.quest = { on: true, n: 0, coinOnly:h.lv>QUEST.lv };
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "퀘스트 받음", color: "#ffe08a", t: 0.9, life: 0.9, snd: "build", who: pi });
    return true;
  }
  if (op === "drop" && h.quest.on) {
    h.quest = { on: false, n: 0 };
    sys(g, pi, `${QUEST.name} 퀘스트를 포기했습니다.`);
    return true;
  }
  return false;
}

/* ── 몹이 나온다 ──────────────────────────────────────────── */
function spawnMob(g, gi) {
  const sp = SPAWNS[gi];
  const M = MAPS[sp.map];
  const T = MOB[sp.type];
  const [z0, z1] = M.zone;
  // 레벨을 먼저 정하고, 그 레벨의 구간 안에서 자리를 찾는다 — 보스는 맵 끝쪽 40% 안에 나온다
  const lv = sp.boss ? T.boss.lv : sp.lv[0] + Math.floor(Math.random() * (sp.lv[1] - sp.lv[0] + 1));
  const band = sp.boss ? [0.6, 1] : [(lv - sp.lv[0]) / (sp.lv[1] - sp.lv[0] + 1), (lv - sp.lv[0] + 1) / (sp.lv[1] - sp.lv[0] + 1)];
  let x = 0, y = 0;
  // 사람 곁이나 문 · 사냥꾼 앞에서는 나오지 않는다
  for (let tries = 0; tries < 12; tries++) {
    x = z0 + (band[0] + Math.random() * (band[1] - band[0])) * (z1 - z0);
    y = M.top + 60 + Math.random() * (M.h - M.top - 120);
    const busy = g.heroes.some((h) => h && h.map === sp.map && dist(h.x, h.y, x, y) < 260)
      || M.npcs.some((n) => dist(n.x, n.y, x, y) < 200) || M.gates.some((q) => dist(q.x, q.y, x, y) < 220);
    if (!busy) break;
  }
  g.mobs.push(mobBody(g.nextId++, gi, lv, x, y));
}
// 몹 하나 — 판정에 쓰는 값을 모두 갖춘다. 방장을 이어받을 때 받은 몹을 다시 세울 때도 쓴다
function mobBody(id, gi, lv, x, y) {
  const sp = SPAWNS[gi];
  const T = MOB[sp.type];
  return bodyOf(id, gi, sp.type, sp.boss ? 1 : 0, lv, sp.map, x, y, sp.boss ? T.boss : null);
}
// 던전 몹 — 무리(SPAWNS)에 속하지 않는다(gi -1). 일반 몹은 체력이 DUNGEON.hpMul 배, 보스 세기는 그 던전의 boss 값
function dgMobBody(id, map, type, lv, boss, x, y, hpScale=1) {
  const d = DG_BY_ID[MAPS[map].dungeon];
  const m = bodyOf(id, -1, type, boss ? 1 : 0, lv, map, x, y, boss ? d.boss : null);
  if (!boss) {
    m.hp = m.max = Math.round(m.max * DUNGEON.hpMul); m.dmg = Math.round(m.dmg * DUNGEON.dmgMul);
    // 돌아갈 자리를 맵 가운데 둘레로 — 사람을 알아채기 전에는 가운데로 몰려온다(방장이 바뀌어 다시 세워도 같다)
    const M = MAPS[map], a = Math.random() * Math.PI * 2, rr = Math.random() * DUNGEON.rally;
    m.hx = M.w / 2 + Math.cos(a) * rr; m.hy = (M.top + M.h) / 2 + Math.sin(a) * rr * RPG.squash;
  }
  if (!boss && d.abyssF && type !== "rn_crystal") {   // 룬 던전 무리 — 심연의 탑 그 층 몹과 같은 체력 · 공격(abyssMobBody 셈)
    const fm = floorMob(d.abyssF), ref = bodyOf(0, -1, fm.type, 0, fm.lv, map, x, y, null);
    m.hp = m.max = Math.round(ref.max * ABYSS_SCALE.mobHp * floorHp(d.abyssF)); m.dmg = Math.round(ref.dmg * floorDmg(d.abyssF));
  }
  m.hp=m.max=Math.round(m.max*hpScale);
  m.dg = 1;
  return m;
}
/* 탑 몹 — f 층 배율(abyssData.js floorHp · floorDmg)과 파티 배율(hpScale)을 곱한다. 수호자는 GUARD_BASE 에 같은 배율.
   일반 몹은 맵 가운데 둘레로 몰려온다(던전 몹과 같다) */
function abyssMobBody(id, map, type, lv, boss, x, y, f, hpScale = 1, elite = 0) {
  const B = boss ? { lv, hp: Math.round(GUARD_BASE.hp * floorHp(f)), dmg: Math.round(GUARD_BASE.dmg * FAR_EASE.dmg * floorDmg(f)), xp: GUARD_BASE.xp, coin: GUARD_BASE.coin } : null;
  const m = bodyOf(id, -1, type, boss ? 1 : 0, lv, map, x, y, B);
  if (!boss) {
    m.hp = m.max = Math.round(m.max * ABYSS_SCALE.mobHp * floorHp(f)); m.dmg = Math.round(m.dmg * floorDmg(f));
    const M = MAPS[map], a = Math.random() * Math.PI * 2, rr = Math.random() * ABYSS.rally;
    m.hx = M.w / 2 + Math.cos(a) * rr; m.hy = (M.top + M.h) / 2 + Math.sin(a) * rr * RPG.squash;
  }
  m.hp = m.max = Math.round(m.max * hpScale);
  if (elite && !boss) {                           // 정예(abyssCardData.js ELITE) — 강화 카드 여러 장이 본다
    m.elite = 1;
    m.hp = m.max = Math.round(m.max * ELITE.hp); m.dmg = Math.round(m.dmg * ELITE.dmg);
    m.size *= ELITE.size; m.rad *= ELITE.size;
    m.xp *= ELITE.reward; m.coin = Math.round(m.coin * ELITE.reward);
  }
  m.dg = 1;
  return m;
}
// 몹 몸 — B 는 보스 값(lv · hp · dmg · xp · coin), 일반 몹이면 null
function bodyOf(id, gi, type, boss, lv, map, x, y, B) {
  const T = MOB[type];
  const size = mobSize(type, lv, boss);
  const hp = B ? B.hp : T.hp(lv);
  return {
    id, gi, type, boss, lv, size, map, x, y, hx: x, hy: y,
    ax: Math.random() < 0.5 ? -1 : 1,
    hp, max: hp, rad: T.rad * size, age: 0, calm: 0,
    dmg: B ? B.dmg : T.dmg(lv), xp: xpOf(B ? B.xp : T.xp(lv)), coin: coinOf(B ? B.coin : T.coin(lv)),
    state: "idle", t: 0.5 + Math.random() * 1.5, vx: 0, vy: 0, tgt: -1, bumpCd: 2, biteCd: 1, bite: 0, chargeCd: 1.5, hitSet: null,
    slow: 0, freeze: 0, stun: 0, burn: 0, bdps: 0, bby: -1, poison: 0, pdps: 0, pby: -1,
    shred: 0, shredAmt: 0, flash: 0, dotT: 0.5, numAcc: 0, numT: 0, numCol: "#ffe9bd",
    pose: 0, warnR: 0, wall: 0, wallCut: 0, mirage: 0, dodge: 0,   // 던전 보스 — 그림 자세 · 준비 중인 기술 둘레 · 철벽 · 잔상(남은 초 · 몫)
    cds: null, sk: -1, hitN: 0, rage: 0, marks: null,              // 기술 대기 · 쓰는 기술 · 남은 연타 · 광폭화 · 쓴 문턱(stepDgBoss)
  };
}

/* ── 방장 이어받기 — 모두가 방장인 것처럼 ──────────────────────────
   방장이 나가면 남은 사람 가운데 하나가 판정을 이어받는다. 이때 세계를 새로 만들지 않고,
   마지막으로 받은 세계(모두의 자리 · 몹 자리와 체력 · 대기 시간)를 판정용으로 바꿔 그대로 이어 간다.
   사람마다의 기록(레벨 · 코인 · 가방 …)은 각자가 다시 보내 준다(rpgJoin). 그동안 체력은 그대로 둔다. */
export function rpgPromote(g) {
  const mobTaunts=new Map(g.mobs.filter(m=>m.taunt>0).map(m=>[m.id,{taunt:m.taunt,tgt:m.tgt}]));
  g.out = [];
  g.hits = []; g.respawn = []; g.pending = {}; g.later = []; g.zones = [];
  g.mobs = g.mobs.filter((m) => !m.dead).map((m) => {
    if(isGuildBoss(m)||m.sa)return null;          // 솔로 아레나 상대 — 판정이 바뀌면 그 경기는 무효다
    if (MAPS[m.map] && MAPS[m.map].abyss) {       // 탑 몹 — 그 층 값으로 다시 세운다
      const r = (g.aruns || []).find((q) => q.map === m.map);
      if (!r) return null;
      const b = abyssMobBody(m.id, m.map, m.type, m.lv, m.boss, m.x, m.y, Math.max(1, r.f), r.hpScale || 1, m.elite ? 1 : 0);
      b.hp = Math.max(1, Math.round((b.max * (m.hp || 0)) / (m.max || 100)));
      b.ax = m.ax || 1; b.age = 1;
      return b;
    }
    if (MAPS[m.map] && MAPS[m.map].dungeon) {     // 던전 몹 — 그 던전 값으로 다시 세운다
      const b = dgMobBody(m.id, m.map, m.type, m.lv, m.boss, m.x, m.y, g.runs.find(r=>r.map===m.map)?.hpScale||1);
      b.hp = Math.max(1, Math.round((b.max * (m.hp || 0)) / (m.max || 100)));
      b.ax = m.ax || 1; b.age = 1;
      return b;
    }
    const gi = SPAWNS.findIndex((sp) => sp.map === m.map && sp.type === m.type && !!sp.boss === !!m.boss);
    if (gi < 0) return null;
    const b = mobBody(m.id, gi, m.lv, m.x, m.y);
    b.hp = Math.max(1, Math.round((b.max * (m.hp || 0)) / (m.max || 100)));   // 받은 체력은 백분율이다
    b.ax = m.ax || 1; b.age = 1;
    return b;
  }).filter(Boolean);
  g.nextId = Math.max(g.nextId, ...g.mobs.map((m) => m.id + 1), 1);
  worldBossRestore(worldBossEngine,g);guildRestore(guildEngine,g);
  for(const m of g.mobs){const t=mobTaunts.get(m.id);if(t)Object.assign(m,t);}
  g.nextParty = Math.max(g.nextParty || 1, ...g.heroes.map((h) => (h ? h.pty + 1 : 1)));
  g.duels ||= [];
  g.runs = (g.runs || []).filter((r) => DG_BY_ID[r.id]);   // 던전은 받은 그대로 잇는다
  g.aruns ||= [];                                 // 탑도 받은 그대로 잇는다
  g.heroes.forEach((h) => {
    if (!h) return;
    h.loaded = 0; h.migr = 1;                     // 기록이 다시 올 때까지 — 자리 · 체력은 그대로
    if (h.sw !== undefined) h.who = h.sw;         // 옛 방장이 알던 주인 — 지금 자리 주인과 다르면 rpgSyncSeats 가 새로 세운다
    delete h.wsp;                                 // 이제 가방에서 바로 본다
    if (h.sa) { h.sa = null; h.down = 0; h.hp = h.max; h.map = "plaza"; [h.x, h.y] = MAPS.plaza.spawn; }   // 솔로 아레나 — 판정이 바뀐 경기는 무효
    // 새 스냅샷은 결투 팀·귀환 위치를 보존한다. 기록 없는 옛 결투만 광장으로 돌려보낸다.
    if (h.dvs >= 0 && !g.duels.some(d=>!waiting(d)&&duelMembers(d).some(p=>p.pi===h.pi&&p.owner===h.who))) {
      h.map = "plaza"; [h.x, h.y] = MAPS.plaza.spawn;
      h.down = 0; h.hp = h.max; h.dvs = -1; h.dph = 0; h.dtl = 0; h.ring = -1;
    }
    h.tx = undefined; h.ty = undefined;
  });
}

/* ── 결투 (방장만 판정) ─────────────────────────────────── */
export const isPvp = (map) => !!(MAPS[map] && MAPS[map].pvp);

/* ── 사냥터 PvP — 설정에서 켠 사람끼리만 서로 칠 수 있다(기본은 꺼짐) ─────────────────
   광장 · 던전 · 훈련장 · 결투장에서는 켜 두어도 듣지 않는다(결투장은 결투 규칙을 따른다). 같은 파티는 칠 수 없다.
   몹을 칠 때와 같은 기술이 그대로 나간다 — 노릴 것을 고르는 곳(foesNear · nearFoes)이 몹과 PvP 를 켠 사람을 함께 본다.
   피해는 결투와 같이 줄여서 한 방에 끝나지 않게 한다(FIELD_PVP.dmgMul, 스킬 한 번 한도는 FIELD_PVP.skillPct) */
export const FIELD_PVP = { dmgMul: 0.3, basicPct: 0.03, skillPct: 0.12, skillSoft: 1.7, toggleCd: 5 };   // toggleCd — 켜고 끄기를 다시 바꿀 수 있을 때까지(초)
export const fieldPvpMap = (map) => { const M = MAPS[map]; return !!M && !M.safe && !M.pvp && !M.dungeon && !M.train && !M.worldBoss && !M.requiem && !M.dq && !M.sx && !M.rt; };   // rt — 012 · 013 · 014 획득 루트 맵 · dq — 010 · 011 획득 루트 맵
const fieldPvpOn = (h) => !!h && !!h.pvpOn && !!h.loaded && fieldPvpMap(h.map);
// 몹이 아니라 사람인가 — 몹은 type 이 있다
const isHeroT = (o) => !!o && o.type === undefined;
export function rpgPvp(g, pi, on) {
  const h = g.heroes[pi];
  const v = on ? 1 : 0;
  if (!h || h.pvpOn === v) return;
  if (h.pvpT > 0) return void sys(g, pi, `PvP 설정은 ${Math.ceil(h.pvpT)}초 뒤에 바꿀 수 있습니다.`);
  h.pvpOn = v; h.pvpT = FIELD_PVP.toggleCd;
  sys(g, pi, v ? "사냥터 PvP 를 켰습니다. 켠 사람끼리 서로 칠 수 있습니다." : "사냥터 PvP 를 껐습니다.");
}
// 사냥터에서 칠 수 있는 사람 — 나도 상대도 PvP 를 켠 사람, 가까운 차례
function fieldFoes(g, h, x, y, range) {
  if (!fieldPvpOn(h)) return [];
  const out = [];
  g.heroes.forEach((o) => {
    if (!o || o === h || !fieldPvpOn(o) || o.map !== h.map || o.down > 0) return;
    if (h.pty && o.pty === h.pty) return;          // 같은 파티는 칠 수 없다
    for (const q of [o, ...legionOf(o)]) {         // 혈형 군단 분신도 주인과 같은 조건으로 맞는다
      const d = dist(x, y, q.x, q.y) - 7;
      if (d <= range) out.push([d, q]);
    }
  });
  out.sort((a, b) => a[0] - b[0]);
  return out.map((q) => q[1]);
}
// 칠 수 있는 상대 — 결투장이면 결투가 시작된 뒤의 내 결투 상대 하나뿐, 사냥터면 PvP 를 켠 사람
function nearFoes(g, h, x, y, range) {
  if (!isPvp(h.map)) return fieldFoes(g, h, x, y, range);
  if (h.dph !== 2) return [];
  let foes=duelOpponents(g,h).flatMap(o=>[o,...legionOf(o)]);
  const forced=g.heroes[h.tauntBy];if(h.tauntT>0&&foes.includes(forced))foes=[forced];
  return foes.filter(o=>dist(x,y,o.x,o.y)-7<=range).sort((a,b)=>dist(x,y,a.x,a.y)-dist(x,y,b.x,b.y));
}
// 결투 상대를 친다 — 쓰러지면 결투가 끝난다(tickDuels)
// 시전별·대상별 상한은 방어·보호막 전에 센다. 사냥터 PvP는 기존 완만한 상한을 유지한다.
// sure 치명타 보장 스킬 · side 옆으로 튄 피해. 치명타는 결투장에서 몹과 같은 셈으로 굴린다(12월 28일 사용자 — 결투장에 능력치 모두 적용). 사냥터 PvP 는 보장 스킬만
// 방어력 있는 사람 — 방어구 감소나 직업 기본 방어력(검사 · 기사)이 있다. 궁수 피해가 더 줄어든다
const hasDefense = (o) => armorTakeMul(o) < 1 || classCut(o, advOf(o)?.id, "phys") > 0;
function hitFoe(g, h, o, raw, basic, dot, sure, side) {
  if (!o || o.down > 0) return;
  if (o.clone) return void (!dot && aliveFoe(g, h, o, h.map) && bloodCloneHit(bloodJobEngine, g, g.heroes[o.own], o));   // 분신 — 피해량과 상관없이 맞은 횟수만 센다(화상 · 독 같은 지속 피해는 뺀다)
  if(isPvp(h.map)&&!duelOpponents(g,h).includes(o))return;
  const field = !isPvp(h.map);
  if (field && !(fieldPvpOn(h) && fieldPvpOn(o) && o.map === h.map)) return;   // 그 사이 꺼졌거나 광장으로 들어갔다
  const off = offHand(h), skill = !basic && !dot;
  if (field && sure) raw *= critMul(h);
  if (dot) raw *= worldDotMul(h);
  if (!dot && procOff === 0) raw *= advDmgMul(advEngine, g, h, o, !!basic, true);   // 전직 패시브(표식 · 약점 · 탄도) — PvP 는 +15% 까지
  let dmg = (off ? OFF_HAND.dmg[off] : raw * (dot ? 1 : wpnMul(h))) * (field ? FIELD_PVP.dmgMul : 1);   // 직업과 다른 무기 — 한 대 피해 고정
  if (!off && archerCut(h)) dmg *= JOB_TUNE.archer.dmg * (hasDefense(o) ? JOB_TUNE.archer.vsArmor : 1);   // 궁수 — 피해 감소 · 방어력 있는 사람에게 더 감소
  if (!off && !dot && h.job === "mage") dmg += mageHpBonus(dmg, o.max, true);   // 마법사 — 최대 체력 비례 피해(PvP 값)
  let crit = false;
  if (!field && !off) {
    dmg *= runeDeal(h, o, skill, !!basic && !side, !!dot);   // 룬 상호작용
    crit = sure || Math.random() < critTotal(critChance(h), dot ? 0 : runeCritAdd(h, o, skill, !!basic && !side));
    if (crit) dmg *= duelCrit(critMul(h) + runeCdmgAdd(h, o, skill));
  }
  if (!field) {
    const c = h.cast || newCast(h), key = `${o.pi}:${o.who}`;
    const rb = basic && c.basic && DUEL.rangedBasic.jobs.includes(hiddenOf(h));   // 원거리 히든 직업 평타(12월 5일) — 피해 · 상한 함께 올린다
    const jm = DUEL.jobMul[hiddenOf(h)] ?? 1;   // 직업별 결투 배율 — 피해 · 상한 함께
    dmg *= jm * DUEL.dmgMul * (bloodOn(h) ? DUEL.bloodMul : 1) * (rb ? DUEL.rangedBasic.mul : 1);   // 기존 공격 계산 → 결투 배율(BLOOD-001 ×2, 11월 16일) → 상한 → hurtHero의 방어·보호막
    const pct = c.pct ?? (c.basic ? (rb ? DUEL.rangedBasic.pct : DUEL.basicPct) : c.sid === "ult" ? DUEL.ultPct : DUEL.skillPct);   // c.pct — 시전이 정한 한도(천공 지배 폭격)
    const spent = c.duelSpent || (c.duelSpent = {}), cap = pct * jm * (o.max || 1);
    dmg = Math.min(dmg, Math.max(0, cap - (spent[key] || 0)));
    if (dmg <= 0) return;                        // 상한보다 약한 피해는 소수까지 그대로 준다
    spent[key] = (spent[key] || 0) + dmg;
    if (c.sw) dmg *= DUEL.bloodSwordMul;         // 혈검 — 상한을 쓴 뒤 줄인다(상한이 실제 피해를 막고 있어도 줄어든다)
  } else if (basic) dmg = Math.min(dmg, FIELD_PVP.basicPct * (o.max || 1));
  else {
    const c=h.cast||newCast(h),cap=FIELD_PVP.skillPct*(o.max||1),key=`${o.pi}:${o.who}`;
    if(!c.pvpRaw)c.pvpRaw={[key]:c.raw||0};
    const previous=c.pvpRaw[key]||0,before=pvpSoft(previous,cap);
    c.pvpRaw[key]=previous+dmg;c.raw+=dmg;
    dmg=pvpSoft(c.pvpRaw[key],cap)-before;
    if (dmg <= 0.5) return;
  }
  const was = o.down;
  hurtHero(g, o, dmg, { hero: h, crit });
  if (!field && !off && !dot && !side && procOff === 0) runeAfterHit(h, o, skill, !!basic, crit, (sec) => cutLongest(h, sec, true));   // 룬 상호작용 — 치명타 · 연타 셈
  if (!basic && !dot && procOff === 0 && !was && o.down <= 0 && advCanExecute(h, o, o.hp, o.max)) {   // 암살자 처형 — 남은 체력을 모두(회피 · 부활 · 무효화 방어막은 그대로 막는다)
    say(g, o.map, o.x, o.y - 100, "처형", EXEC_COLOR);
    hurtHero(g, o, o.max * EXEC_RAW, { hero: h, exec: 1 });
  }
  if (!basic && !dot && procOff === 0 && !was && o.down > 0) advSkillKill(advEngine, g, h);   // 암살자 — 스킬로 쓰러뜨리면 질주 · 투명화
  if (field && !was && o.down > 0) {              // 사냥터에서 쓰러뜨렸다 — 광장에서 일어난다
    sys(g, h.pi, `${nameOf(g, o.pi)}님을 쓰러뜨렸습니다.`);
    sys(g, o.pi, `${nameOf(g, h.pi)}님에게 쓰러졌습니다.`);
  }
  if (procOff === 0) worldSetHit(worldEngine, g, h, o, { dot: !!dot, basic: !!basic, weapon: !basic && !!h.cast?.weapon, skill: !basic && !dot && !!(h.cast?.weapon || h.cast?.job) });
  if (!dot) weaponOnHit(g, h, null, o, false, !!basic);
  if (!dot && procOff === 0 && !field) xmasFoeHit(xmasEngine, g, h, o);   // 산타 장신구 2세트(결투) — 3번마다 빙판
  if (!dot && procOff === 0) advOnHit(advEngine, g, h, o, !!basic, false);   // 전직 패시브 · 시험
}
// 처형 한 대의 원래 피해 — 최대 체력의 이 배수를 넣고 hurtHero 가 남은 체력만큼으로 줄인다(exec). 감소 70% · 막기 50% 를 겹쳐도 남은 체력을 넘게
const EXEC_RAW = 10;
// 매 시전마다 새 객체를 만든다. 지연 타격·투사체·장판은 이 객체를 함께 보관한다
const HIDDEN_RANGED = 200;                        // 히든 평타가 이보다 멀리 닿으면 원거리(날아가는 평타) — 근접은 200 이하(hiddenFamilyData.js)
const newCast = (h) => { h.cast = makeCast(); if (h.ac) acCast(h); return h.cast; };
// 평타 시전 — 결투 한도와 심연의 탑 카드가 평타 한 번을 따라가는 데 쓴다
const newBasic = (h) => { h.cast = makeCast(); h.cast.basic = true; if (h.ac) acCast(h); return h.cast; };
const pvpSoft = (raw, cap) => cap * (1 - Math.exp(-raw / (cap * FIELD_PVP.skillSoft)));

/* 결투 시작 상태(12월 22일 사용자) — 모든 스킬 대기 0 · 체력과 직업 자원 가득.
   결투로 보스전 스킬 대기를 비우지 못하게, 결투 전에 남아 있던 대기는 적어 두었다가 끝나면 지난 시간만큼 뺀 값으로 되돌린다(h.duelCd, 저장 · 스냅샷에는 없다).
   새 직업 상태를 더하면 CD_STATES 에 이름을 더한다 */
const CD_STATES = ["bd", "gm", "en", "wy", "nc", "il", "lev", "ks", "wm", "dc", "spec", "ckm", "wk", "hr"];   // 히든 직업 · 섬멸자 — 저마다 cd 묶음을 갖는다
const addCds = (out, o, keys, name) => { if (o) keys.forEach((k) => out.push([o, k, `${name}.${k}`])); };
function skillSlots(h) {                           // 스킬 대기 시간이 든 칸들 [객체, 열쇠, 칸 이름]
  const out = [[h, "sk", "sk"]];
  addCds(out, h.scd, Object.keys(h.scd || {}), "scd");
  addCds(out, h.ws, ["wcd"], "ws");
  addCds(out, h.as, ["cd", "ucd"], "as");
  CD_STATES.forEach((s) => { const cd = h[s] && h[s].cd; addCds(out, cd, Object.keys(cd || {}), s); });
  return out;
}
/* 스킬 재사용 대기 감소(12월 28일 사용자 — 룬과 물약이 안 듣는다) — 룬 · 펫 · 칭호 · 물약을 모든 직업의 모든 스킬에 한 곳에서 건다.
   대기를 거는 곳이 직업마다 100곳 가까이라, 매 틱 칸을 앞 틱과 견줘 늘어난 칸(방금 쓴 스킬)에만 배율을 한 번 곱한다. 대쉬 · 방어구 · 장신구 대기는 그대로 */
const cdMul = (h) => runeCdMul(h) * (1 - boostOf(h, "cdr"));
function trimCds(g, h) {
  const seen = h.cdSeen && g.t - h.cdAt < 1 ? h.cdSeen : null, now = {};   // 처음 보거나 한동안 멈췄으면(방장 승계 · 거래 · 결투 끝) 있는 대기를 그대로 받아들인다
  let ac = 0, used = false;
  skillSlots(h).forEach(([o, k, key]) => {
    const v = o[k] || 0, was = seen ? seen[key] || 0 : v;
    if (v > was + 1e-6) {
      let mul = cdMul(h);
      const shop = key === "sk" || key.startsWith("scd.");   // 큰 기술 · 상점 스킬 — 강화 카드는 쓸 때 이미 곱했다
      if (!shop) mul *= ac || (ac = acSkillCd(h, 1));
      if (!key.startsWith("scd.") && key !== "ws.wcd") mul *= worldVoidCd(h);   // 차원의 지배자 2세트 — 상점 · 무기 스킬은 이미 곱했다
      o[k] = Math.max(was, v * mul);
      if (v >= 1 && !shop) used = true;            // 1초 안 되는 대기(적혈탄 · 연속 입력 틈)는 스킬 사용으로 세지 않는다
      if (h.ac) acSlotUp(g, h, key, v, o[k]);      // 심연의 탑 강화 카드 — 이 스킬을 쓰는 데 성공했다
      const c = h.cast;
      if (c && !c.basic && !c.slot) { c.slot = key; if (c.cdBack) o[k] = Math.max(0, o[k] - c.cdBack); }   // 이 시전이 쓴 칸 — 처치하면 줄이는 룬(skillKillCdr)
    }
    now[key] = o[k] || 0;
  });
  h.cdSeen = now; h.cdAt = g.t;
  if (used) runeSkillUsed(g, h, true);
}
// 남은 스킬 대기를 모두 k(0~1) 만큼 줄인다 — 쿨 물약 · 강화 카드 · 산타 장신구
export function cutCds(h, k) { skillSlots(h).forEach(([o, key]) => { if (o[key] > 0) o[key] *= 1 - k; }); }
// 가장 오래 남은 스킬을 sec 초 줄인다. 줄인 것이 있으면 true. normal — 큰 기술 · 전직 궁극기는 뺀다
function cutLongest(h, sec, normal) {
  const [q] = skillSlots(h).filter(([o, k, key]) => o[k] > 0 && !(normal && (key === "sk" || key === "as.ucd"))).sort((a, b) => b[0][b[1]] - a[0][a[1]]);
  if (q) q[0][q[1]] = Math.max(0, q[0][q[1]] - sec);
  return !!q;
}
// 이 시전이 쓴 스킬의 대기를 줄인다 — 아직 대기가 안 걸렸으면(맞히자마자 처치) 시전에 적어 두고 걸릴 때 뺀다
function cutCast(h, sec) {
  const c = h.cast, q = c && c.slot && skillSlots(h).find(([, , key]) => key === c.slot);
  if (q) q[0][q[1]] = Math.max(0, (q[0][q[1]] || 0) - sec);
  else if (c) c.cdBack = sec;
}
// 그 이름의 대기 칸을 sec 초 줄인다 — 강화 카드 다중 타격(환급)
function cutSlot(h, name, sec) { const q = skillSlots(h).find(([, , key]) => key === name); if (q) q[0][q[1]] = Math.max(0, (q[0][q[1]] || 0) - sec); }
/* 스킬 입력의 공통 입구 — 탑 안에서만 강화 카드가 이 입력의 시전 · 성공 여부를 따라간다(abyssCards.js acUse). 탑 밖은 그대로 부른다.
   STAGE — 여러 번 쓴 뒤에야 대기가 걸리는 스킬(연속 참격 · 터렛 · 와이번 계약) */
const STAGE = new Set(["il.slash", "en.turret", "wy.contract"]);
const skillInput = (g, pi, hint, fn) => { const h = g.heroes[pi]; return h && h.ac ? acUse(g, h, hint, fn, STAGE.has(hint)) : fn(); };
const hiddenSlot = (h, s) => { const id = CD_STATES.find((k) => h[k]?.cd && s in h[k].cd); return id ? `${id}.${s}` : ""; };
function cdSlots(h) {                              // 대기 시간이 든 모든 칸
  const out = [...skillSlots(h), [h, "dashCd"]], add = (o, keys) => addCds(out, o, keys);
  add(h.as, ["tcd", "esT"]);
  add(h.arm, ["criCd", "revCd"]);
  const sets = h.arm && h.arm.sets;
  add(sets, Object.keys(sets || {}).filter((k) => k.endsWith("Cd")));
  add(h.xg, ["cd2", "gCd"]);
  return out;
}
function duelFresh(g, h, first) {
  const slots = cdSlots(h);
  if (first) h.duelCd = { t: g.t, list: slots.filter(([o, k]) => o[k] > 0).map(([o, k]) => [o, k, o[k]]) };
  slots.forEach(([o, k]) => { o[k] = 0; });
  h.cd = 0;
  h.rnT = null;                                    // 룬 — 재발동 대기 · 쌓아 둔 효과 · 보호막을 비운다
  if (h.as) { h.as.rl = 0; h.as.ammo = -1; }       // 총사 — 장전 끝 · 탄창 가득
  if (h.wm) h.wm.away = {};                        // 웨폰마스터 — 던진 무기가 모두 돌아와 있다
  if (h.en) { h.en.lock = 0; h.en.heat = 0; }      // 엔지니어 — 과열 없음
  if (h.bd && h.bd.rg && h.bd.rg.k === 2) h.bd.rg = null;   // BLOOD-001 — 탈진 풀림
  bloodJobFill(h); gamblerFill(h); engineerFill(h); wyvernFill(h); necroFill(h); illusionFill(h); leviathanFill(h); kitsuneFill(h);
  h.hp = h.max;
}
function duelBack(g, h) {
  const S = h.duelCd;
  h.duelCd = null; h.cdSeen = null;                // 되돌린 대기는 이미 줄인 값이다 — 다시 줄이지 않는다(trimCds)
  if (S) S.list.forEach(([o, k, v]) => { o[k] = Math.max(o[k] || 0, v - (g.t - S.t)); });
}

/* 결투 신청 · 답 — req = { op: "ask", to } · { op: "accept" } · { op: "decline" } · { op: "giveup" } */
const duelEngine={config:DUEL,keep:h=>keepIn(h,MAPS[h.map],20),rings:MAPS.arena.rings,sys,name:(g,pi)=>nameOf(g,pi),fx,honorGain,fresh:duelFresh,back:duelBack,win:(g,h)=>advDuelWin(advEngine,g,h),map:id=>MAPS[id],plaza:{map:'plaza',x:MAPS.plaza.spawn[0],y:MAPS.plaza.spawn[1]}};
export const rpgDuel=(g,pi,req)=>duelInput(duelEngine,g,pi,req);
export const rpgBlock=(g,pi,req)=>blockInput({name:nameOf,sys},g,pi,req);   // 차단 목록 추가 · 해제(block.js)
const tickDuels=(g,dt)=>tickDuelMatches(duelEngine,g,dt);
// 솔로 아레나(soloArena.js) — 입력 kind "solo"
const soloEngine = { MAPS, squash: RPG.squash, dist, fx, say, sys, trading, body: bodyOf, keep: keepIn, steer: (...a) => steerAround(...a), tick: (...a) => tickMob(...a), notices: (...a) => notices(...a), kill: killMob,
  hurt: (g, h, dmg, src) => hurtHero(g, h, dmg, src), cut: (g, map, fid) => cutFx(g, map, fid), cast: (h) => newCast(h), hidden: hiddenOf, blood: bloodOn, fresh: duelFresh,
  keepState: (h) => ({ advQ: h.advQ ? structuredClone(h.advQ) : null }),   // 경기 안에서 쌓인 전직 시험 진행은 나갈 때 버린다
  back: (g, h, B) => { duelBack(g, h); if (B.advQ) h.advQ = B.advQ; },
  // 경기 하나의 잔류 정리 — 이 맵의 투사체 · 장판 · 균열과 이 사람이 걸어 둔 예약 타격 · 소환수 · 상태 이상. 다른 사람 것은 그대로 둔다
  clear: (g, h, map) => {
    jobsDown(g, h); h.cc = null; h.cast = null;
    ["hits", "missiles", "zones", "rifts", "xz", "powerCircles", "hiZones"].forEach((k) => { if (Array.isArray(g[k])) g[k] = g[k].filter((o) => o.map !== map); });
    if (g.later) g.later = g.later.filter((q) => q.by !== h.pi);
    fx(g, map, { kind: "wipe", x: 0, y: 0, t: 0, life: 0 });
  },
  move: (g, h, map, [x, y]) => { h.map = map; h.x = x; h.y = y; stopMove(h); h.hold = []; h.dash = 0; h.gateCd = 1.2; h.calm = 0; } };
export const rpgSolo = (g, pi, req) => soloInput(soloEngine, g, pi, req);
// 광장 몹 레이스(race.js) — 하루 보상 횟수는 가방의 오늘 칸(bag.day.race)에 센다
// 우승 오닉스(11월 27일) — net 은 전용 서버가 알려 주는 접속 열쇠(room.js netOf), 오닉스는 전용 서버만 준다
const raceEngine={sys,name:(g,pi)=>nameOf(g,pi),fx,stop:stopMove,dayUsed:h=>usedToday(h.bag,'race'),dayAdd:h=>bumpToday(h.bag,'race'),
  net:(g,who)=>(g.server&&typeof g.netOf==='function'?g.netOf(who)||'':''),
  onyx:(g,h,n)=>{if(!g.server)return 0;const put=addOx(h.bag,n);if(put)h.bag.v+=1;return put;}};
export const rpgRace=(g,pi,req)=>raceInput(raceEngine,g,pi,req);
export const raceNear=(h)=>!!h&&h.map==='plaza'&&dist(h.x,h.y,RACE.npc.x,RACE.npc.y)<=RPG.talkR+30;

function nearMobs(g, map, x, y, range, n = Infinity) {
  const out = [];
  for (const m of g.mobs) {
    if (m.dead || m.map !== map) continue;
    const d = dist(x, y, m.x, m.y) - m.rad * 0.5;
    if (d <= range) out.push([d, m]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out.slice(0, n).map((o) => o[1]);
}

/* 피해 숫자 — 맞힌 피해를 0.2초씩 모아 띄운다(치명타 · 스킬은 바로). 보스는 몸 위쪽에, 다섯 자리를 돌려 가며 띄워
   겹치지 않게 하고 세기를 나눈다 — 0 평타 흰색 · 1 스킬 주황 · 2 치명타 금색(그리기는 art.js "dmg" boss) */
const BOSS_NUM = { col: ["#fff4e2", "#ffbe72", "#ffd84a"], life: [0.65, 0.78, 0.95],
  dx: [0, -48, 48, -24, 24], dy: [0, 14, 14, 28, 28] };
// 발밑에서 숫자를 띄울 높이 — 몸통 가운데쯤. 머리 위 이름표 · 체력 칸과 겹치지 않게 그보다 낮게 띄운다
const bossTop = (m) => (m.dg ? 120 : Math.min(120, m.rad * 1.4 + 14));
// 숫자마다 때린 사람(by)을 싣는다 — 사람이 많은 맵에서 손님 화면은 내가 준 숫자만 띄운다(rpgArt.js CROWD)
function flushNum(g, m, tier = 0) {
  if (!(m.numAcc > 0)) return;
  const by = m.numBy ?? -1;
  if (m.boss) {
    const k = (m.numK = ((m.numK || 0) + 1) % BOSS_NUM.dx.length);
    const t = Math.min(2, tier);
    fx(g, m.map, { kind: "dmg", boss: 1, x: m.x + BOSS_NUM.dx[k] + (Math.random() - 0.5) * 8, y: m.y - bossTop(m) - BOSS_NUM.dy[k],
      text: String(Math.round(m.numAcc)), color: BOSS_NUM.col[t], t: BOSS_NUM.life[t], life: BOSS_NUM.life[t], tier: t, by });
  } else fx(g, m.map, { kind: "dmg", x: m.x + (Math.random() - 0.5) * 14, y: m.y - 30,
    text: String(Math.round(m.numAcc)), color: m.numCol, t: 0.65, life: 0.65, tier, by });
  m.numAcc = 0;
  m.numT = 0.2;
}

// 정해진 양을 그대로 주는 피해(BLOOD-001 원초의 혈맥 보스 최대 체력 8%, 11월 16일) — 배율 · 치명타 · 회피를 건너뛴다
let flatOn = 0;
function flatMobHit(g, h, m, amount) {
  if (isHeroT(m) || !(amount > 0)) return 0;       // 사람(PvP)에게는 없다
  flatOn = 1;
  try { return noProc(() => hitMob(g, h.pi, m, amount, true, false, true, false)); } finally { flatOn = 0; }
}
function hitMob(g, pi, m, raw, skill, sureCrit, dot, side) {
  if (!m || m.dead) return 0;
  const h = g.heroes[pi];
  if (m.rq && (!h || m.own !== pi || m.rqOwner !== h.who || m.map !== h.map || m.rq !== "boss")) return 0;
  if (m.eq) return eqMobHit(eqEngine, g, h, m, raw);
  if (m.dq) return dqMobHit(dqEngine, g, h, m, raw);   // 010 · 011 획득 루트 과녁 · 보스 — 시험 주인만 · 기믹만 센다(dancerQuest.js)
  if (m.rt) return rtMobHit(dqEngine, g, h, m, raw);   // 012 · 013 · 014 획득 루트 적 · 과녁 — 시험 주인이 빌린 기술로 준 피해만(rtQuest.js)
  if (m.sx) return sxMobHit(sxEngine, g, h, m, raw);   // 총사 2차 각성 시험 과녁 · 병사 · 그레이브 — 시험 주인만 · 기술 배율을 시험 피해로(sxQuest.js)
  if (m.kq) return kqMobHit(eqEngine, g, h, m, raw);   // Kitsune 009 제단 시험 보스 — 시험 주인만 · 막마다 규칙(kqQuest.js)   // Engineer 003 최종 시험 몹 — 시험 주인만 · 배율 없이(engineerQuest.js)
  if (m.sa && (!h || m.own !== pi)) return 0;       // 솔로 아레나 — 그 경기 사람만
  const flat = flatOn;
  if(isWorldBoss(m)&&(!h?.loaded||h.map!==m.map||g.wb?.active?.mob!==m.id))return 0;
  if (dot && h && !flat) raw *= worldDotMul(h);
  let dmg = raw * (1 + (m.shred > 0 ? m.shredAmt : 0)) * (dot ? 1 : wpnMul(h));   // 무기 패시브(별자리 활 조준) — 화상 · 독 틱에는 붙지 않는다
  if (h && !dot && procOff === 0) dmg *= advDmgMul(advEngine, g, h, m, !skill, false);   // 전직 패시브(표식 · 약점 · 탄도)
  if (!flat && m.mirage > 0 && Math.random() < m.dodge) {  // 잔상 분신 — 피했다
    if (m.numT <= 0) { say(g, m.map, m.x, m.y - 90, "빗나감", "#cfe6ff"); m.numT = 0.3; }
    return 0;
  }
  const off = h ? offHand(h) : "";
  if (off) dmg = OFF_HAND.dmg[off];               // 직업과 다른 무기 — 한 대 피해 고정 · 치명타 없음
  else if (h) dmg *= h.job === "archer" && !archerCut(h) ? 1 : JOB_DMG[h.job] || 1;   // 직업 피해 배율(마법사 +5% · 궁수 -10% · 총사는 그대로)
  if (h && !off && !dot && h.job === "mage") dmg += mageHpBonus(dmg, m.max);   // 마법사 — 최대 체력 비례 피해(jobTuneData.js)
  if (m.wall > 0) dmg *= 1 - m.wallCut;          // 철벽 자세
  if (h && m.dg) dmg *= acDeal(g, h, m, skill, dot, side);   // 심연의 탑 강화 카드 · 표식(abyssCards.js) — 탑 몹만 dg
  if (h && !off && !flat) dmg *= runeDeal(h, m, skill, !skill && !dot && !side, dot);   // 룬 — 몹 피해 · 상호작용(rune.js)
  if (m.expose > 0) dmg *= m.exposeMul || 1;      // 룬 던전 보스 무방비 · 약점
  if (g.xz) dmg *= xmasMobTake(g, m);             // 산타 장신구 2세트 눈밭 — 받는 피해 +8%
  const crit = h && !off && !flat ? sureCrit || Math.random() < critTotal(critChance(h), h.ac ? acCritAdd(h, m, skill || dot === "z") : 0, dot ? 0 : runeCritAdd(h, m, skill, !skill && !side)) : false;
  if (crit) dmg *= m.sa ? duelCrit(critMul(h) + runeCdmgAdd(h, m, skill)) : critMul(h) + (h.ac ? acCdmgAdd(h, skill || dot === "z") : 0) + runeCdmgAdd(h, m, skill);
  if (m.sa && !(dmg = soloTake(soloEngine, g, h, m, flat ? raw : dmg, { basic: !skill && !dot, dot, side }))) return 0;   // 솔로 아레나 — 결투와 같은 셈
  dmg = Math.max(1, Math.round(flat && !m.sa ? raw : dmg));
  if (m.hshT > 0 || m.hbar > 0) dmg = highTake(m, dmg, flat ? 0 : h?.cast?.pen || 0, m.hbar > 0 ? worldTurtlePierce(h) : null);   // pen — BLOOD-001 흑혈 관통 보스 방어 30% 무시   // 800~1200 보스 — 강철 방패 · 방어막(highCombat.js)
  if(isWorldBoss(m))worldBossHit(g,m,h,dmg,{direct:!!skill&&!dot&&!side&&procOff===0});
  if(isGuildBoss(m))guildHit(g,m,h,dmg);
  dmg = rqDamage(g, h, m, dmg);
  if (m.rq && !(dmg > 0)) return 0;
  const hp0 = m.hp;
  m.hp -= dmg;
  if (h && skill && !dot && !side && procOff === 0 && !isWorldBoss(m) && !isGuildBoss(m) && advCanExecute(h, m, m.hp, m.max)) {   // 암살자 처형(advData.js execute)
    dmg += m.hp; m.hp = 0;
    say(g, m.map, m.x, m.y - 70, "처형", EXEC_COLOR);
  }
  if (h && (m.type === "dummy" || g.test)) trainLog(g, h, dmg);   // 훈련장 — 초당 피해 기록(테스트 서버는 모든 몹)
  m.calm = 0;                                     // 맞으면 자동 회복을 처음부터 다시 센다
  if (h && !(m.hitBy || (m.hitBy = [])).includes(pi)) m.hitBy.push(pi);   // 친 사람 — 잡히면 모두 보상을 받는다
  if (h && procOff === 0) worldSetHit(worldEngine, g, h, m, { dot: !!dot, basic: !skill && !dot, weapon: !!skill && !!h.cast?.weapon, skill: !!skill && !dot && !!(h.cast?.weapon || h.cast?.job) });
  if (h) armorOnHit(h, m);                        // 영웅 · 전설 신발 — 이 몹 쪽으로 걸으면 빨라진다
  if (h && !dot) weaponOnHit(g, h, m, null, side, !skill);   // 전설 무기 패시브 — side 는 튄 피해(옆 몹)
  if (h && !dot && !side && m.type === "dummy") bloodSeqHit(bloodJobEngine, g, h, m, !!skill);   // BLOOD-001 압축기 순서(평타 → 큰 기술 → 평타)
  if (h && !dot && !side && m.type === "dummy") gamblerDummyHit(gamblerEngine, g, h, m);   // Gambler 002 주사위 기계 복구 — 허수아비에 박힌 주사위
  if (h && !dot && procOff === 0) advOnHit(advEngine, g, h, m, !skill, side);   // 전직 패시브 · 시험
  if (h && !dot && !side && !flat && procOff === 0) xmasMobHit(xmasEngine, g, h, m, !!skill);   // 산타 장신구 — 눈밭 · 선물 상자
  if (h && h.ac) acAfterHit(g, h, m, dmg, Math.min(dmg, hp0), skill, dot, side, crit, procOff > 0);   // 강화 카드 — 흡혈 · 셈 · 확률 효과
  if (h && !dot && !side && !flat && procOff === 0) runeAfterHit(h, m, skill, !skill, crit, (sec) => cutLongest(h, sec, true));   // 룬 상호작용 — 치명타 · 연타 셈
  if (h && skill && !dot && !side && !flat && procOff === 0 && (m.boss || isWorldBoss(m) || isGuildBoss(m))) runeStar(g, h, m, dmg);   // 별 배달부의 룬
  if (crit && m.weakT > 0 && !m.weakExt) { m.weakExt = 1; m.weakT += m.weakAdd || 0; m.expose = Math.max(m.expose, m.weakT); say(g, m.map, m.x, m.y - 120, "약점 연장", RUNE_DG.weakColor); }   // 약점의 회랑 — 치명타로 한 차례 연장
  m.flash = 0.12;
  if (m.numAcc > 0 && (m.numBy ?? -1) !== pi) flushNum(g, m, 0);   // 다른 사람이 친 숫자는 따로 — 모아 둔 것을 먼저 띄운다
  m.numBy = pi;
  m.numAcc += dmg;
  m.numCol = crit ? "#ffd873" : h ? elemOf(h).light : "#ffe9bd";
  if (crit || skill || m.numT <= 0) flushNum(g, m, crit ? 2 : skill ? 1 : 0);
  // 늑대와 대왕 토끼는 때린 쪽을 노린다
  if (h && m.hp > 0 && (m.type !== "rabbit" || m.boss) && notices(m, h)) { if (!taunted(g, m, pi)) m.tgt = pi; m.bumpCd = Math.min(m.bumpCd, 0.6); }   // 투명화한 사람은 맞아도 못 알아챈다 · 기사에게 도발된 몹은 기사만 노린다
  // 작은 토끼는 때린 쪽 반대로 달아난다
  else if (h && m.hp > 0 && m.freeze <= 0 && m.stun <= 0) {
    const dx = m.x - h.x, dy = (m.y - h.y) / RPG.squash;
    const len = Math.hypot(dx, dy) || 1;
    m.state = "flee"; m.t = 1.4;
    m.vx = (dx / len) * 190; m.vy = (dy / len) * 190;
  }
  if (m.hp <= 0) {
    if (h && m.type !== "dummy") {                // 룬 — 처치 효과(치명타 처치 회복은 룬 던전에서 없다)
      const heal = runeOnKill(h, m, crit, skill && !dot ? (sec) => cutCast(h, sec) : null);
      if (heal > 0 && h.down <= 0) { h.hp = Math.min(h.max, h.hp + duelHealing(h, heal)); fx(g, h.map, { kind: "heal", x: h.x, y: h.y - 56, text: `+${Math.round(heal)}`, t: 0.7, life: 0.7, who: pi }); }
    }
    killMob(g, m, pi);
    if (h && skill && !dot && !side && procOff === 0) advSkillKill(advEngine, g, h);   // 암살자 — 스킬로 쓰러뜨리면 질주 · 투명화
  }
  return dmg;
}

// 기사 수호의 방패 도발(advance.js shieldWave) — 도발한 기사가 같은 맵에 서 있는 동안 다른 사람이 쳐도 노리는 대상이 바뀌지 않는다
function tauntAround(g,h,r,t){
  for(const o of foesNear(g,h,h.x,h.y,r)){
    if(isHeroT(o)){o.tauntBy=h.pi;o.tauntT=t;o.dash=0;o.inputAim=null;stopMove(o);}
    else if(o.type!=='dummy'){o.tgt=h.pi;o.taunt=t;}
  }
  fx(g,h.map,{kind:'call',x:h.x,y:h.y-100,text:'도발',color:'#ffc98c',t:.8,life:.8});
}
const taunted = (g, m, pi) => { if (!(m.taunt > 0) || m.tgt === pi) return false; const k = g.heroes[m.tgt]; return !!k && k.map === m.map && k.down <= 0; };

/* 몹을 잡았다 — 그 몹을 한 번이라도 친 사람 가운데 같은 맵에 있는 사람이 모두 경험치 · 코인을 다 받는다(막타만이 아니다).
   잡은 수 · 퀘스트 · 사냥 의뢰도 저마다 센다. 치지 않은 파티원은 같은 맵이면 경험치의 PARTY.share 만큼 받는다 */
function killMob(g, m, pi) {
  if (m.dead) return;
  if (m.sa) return soloKill(soloEngine, g, m);     // 솔로 아레나 — 점수만, 보상 없음
  if (m.type === "rn_crystal") { m.dead = true; m.hp = 0; crystalDown(g, m); fx(g, m.map, { kind: "burst", x: m.x, y: m.y - 30, r: 40, color: "#ffd873", n: 12, t: 0.5, life: 0.5, snd: "crit" }); return; }   // 마력 결정 — 보상 없음
  if (m.crys) crystalEnd(g, m, false);            // 결정을 두른 채 쓰러졌다 — 결정도 사라진다
  if (rqKilled(requiemEngine, g, g.heroes[pi], m)) return;
  m.dead = true;
  if(isWorldBoss(m)){m.hp=0;advRaidKill(advEngine,g,m);bloodRaid(g,m);worldBossKilled(worldBossEngine,g,m);return;}   // 전직 숙련도 — 친 사람
  if(isGuildBoss(m)){
    m.hp=0;advRaidKill(advEngine,g,m);bloodRaid(g,m);guildKilled(guildEngine,g,m);
    // 도감 — 길드 보스는 보상 정산이 따로라 여기서 처치 수를 센다. 같은 맵에 있는 토벌 참가자 모두(`rec[몹 종류]`가 도감 · 업적의 기준)
    g.heroes.forEach(q=>{if(q&&q.loaded&&q.map===m.map&&q.rec)q.rec[m.type]=(q.rec[m.type]||0)+1;});
    return;
  }
  if (isHighMob(m)) {                             // 800~1200 — 정예 쓰러짐 효과 · 부른 부하 정리(한 번만). 소환물은 보상 없이 사라진다
    highDeath(highEngine, g, m);
    if (m.sum) { m.hp = 0; fx(g, m.map, { kind: "poof", x: m.x, y: m.y - 6, t: 0.45, life: 0.45, color: "rgba(236,230,216,1)" }); return; }
  }
  addEmber(g, g.heroes[pi], 1);                   // 화염검 — 잡으면 불똥
  if (g.heroes[pi]) voidOnKill(voidEngine, g.heroes[pi]);   // 공허의 대검 — 3마리마다 차원의 잔흔
  m.hp = 0;
  flushNum(g, m, m.boss ? 0 : 1);                 // 남은 숫자 — 보스는 모아 둔 평타라 평타 세기로
  fx(g, m.map, { kind: "poof", x: m.x, y: m.y - 6, t: 0.45, life: 0.45, color: "rgba(236,230,216,1)" });
  if (m.gi >= 0) g.respawn.push({ t: SPAWNS[m.gi].respawn, gi: m.gi });   // 던전 몹은 다시 나오지 않는다
  if (m.dg && m.boss) g.mobs.forEach((q) => {     // 던전 보스가 쓰러지면 부른 몹도 사라진다(보상 없음)
    if (q === m || q.dead || q.map !== m.map) return;
    q.dead = true;
    fx(g, q.map, { kind: "poof", x: q.x, y: q.y - 6, t: 0.45, life: 0.45, color: "rgba(236,230,216,1)" });
  });
  if (!g.heroes[pi]) return;
  const got = [...new Set([...(m.hitBy || []), pi])].map((qi) => g.heroes[qi])
    .filter((q) => q && q.map === m.map && (q.loaded || q.pi === pi));
  if (m.boss) {
    fx(g, m.map, { kind: "call", x: m.x, y: m.y - 30 - 50 * m.size, text: `${mobName(m)} 처치!`, color: "#ffd873",
      t: 1.4, life: 1.4, snd: "clear", who: pi });
  }
  got.forEach((h) => rewardKill(g, m, h, h.pi === pi));
  advOnKill(advEngine, g, m, got);                // 전직 시험 — 총사 사냥 도감
  bloodJobKill(bloodJobEngine, g, m, got);        // BLOOD-001 직업 레벨 경험치
  gamblerKill(gamblerEngine, g, m, got);          // Gambler 002 직업 레벨 경험치
  engineerKill(engineerEngine, g, m, got);        // Engineer 003 직업 레벨 경험치
  necroKill(necroEngine, g, m, got);              // Necromancer 004 — 직업 경험치 · 영혼 · 추출 가능 흔적
  illusionKill(illusionEngine, g, m, got);        // Illusionist 005 직업 레벨 경험치
  wyvernKill(wyvernEngine, g, m, got);            // Wyvern Knight 006 직업 레벨 경험치
  weaponmasterKill(leviathanEngine, g, m, got);   // Weapon Master 008 — 직업 레벨 경험치(12월 11일)
  leviathanKill(leviathanEngine, g, m, got);      // Leviathan 007 — 직업 레벨 경험치 · 일반 몬스터 처치 수압 +2
  kitsuneKill(leviathanEngine, g, m, got);
  sxKill(specEngine, g, m, got);                  // 섬멸자 — 직업 경험치 · 연마(닿은 계열)
  sxClueKill(sxEngine, g, m, got);                // 총사 2차 각성 1장 — 기밀문서 · 군번줄 · 기사        // Kitsune 009 — 직업 레벨 경험치 · 처치 요력 +5
  dancerKill(dancerEngine, g, m, got);            // 010 · 011 무희 — 직업 레벨 경험치(12월 20일)
  wukongKill(leviathanEngine, g, m, got);         // WUKONG 013 — 직업 레벨 경험치(12월 30일)
  checkmaterKill(leviathanEngine, g, m, got);     // CHECKMATER 012 — 직업 레벨 경험치(12월 29일)
  blackdragonKill(leviathanEngine, g, m, got);    // BLACK DRAGON 014 — 직업 레벨 경험치(12월 31일)
  if (m.dg) acOnKill(g, m, pi, got);              // 심연의 탑 강화 카드 — 처치 효과
  // 치지 않은 파티원 — 같은 맵이면 경험치를 나눠 받는다(코인은 없다)
  const part = m.xp * PARTY.share;
  const ptys = new Set(got.filter((h) => h.pty).map((h) => h.pty));
  g.heroes.forEach((o) => {
    if (!o || !o.loaded || !o.pty || !ptys.has(o.pty) || o.map !== m.map || got.includes(o)) return;
    fx(g, o.map, { kind: "text", x: o.x, y: o.y - 100, text: `+${Math.round(huntingXp(o,m,part)*100)/100} XP 파티`, color: "#a9e79c", t: 0.9, life: 0.9, who: o.pi });
    giveXp(g, o, huntingXp(o,m,part));
    if (!trading(o)) oxCount(o.bag, m.boss ? "b" : "k");   // 일일 의뢰 — 같은 맵 파티원도 한 마리로 센다(12월 6일 사용자 신고: 파티 사냥에서 안 친 사람은 마릿수가 오르지 않았다)
  });
  if (m.boss) dropLoot(g, got, m);
}
// 월드 · 길드 보스 — 친 사람 가운데 같은 맵의 BLOOD-001 직업 경험치
function bloodRaid(g, m) { for (const qi of m.hitBy || []) { const q = g.heroes[qi]; if (q && q.loaded && q.map === m.map) { bloodRaidKill(bloodJobEngine, g, q); gamblerRaidKill(gamblerEngine, g, q); engineerRaidKill(engineerEngine, g, q); necroRaidKill(necroEngine, g, q, m); illusionRaidKill(illusionEngine, g, q); wyvernRaidKill(wyvernEngine, g, q); leviathanRaidKill(leviathanEngine, g, q); weaponmasterRaidKill(leviathanEngine, g, q); } } }
// 한 사람 몫 — 막타를 친 사람은 몹 자리에, 나머지는 제 머리 위에 숫자를 띄운다
export function huntingXp(h,m,amount=m.xp){
  const sp=SPAWNS.filter(s=>s.map===m.map&&Array.isArray(s.lv));
  const top=sp.length?Math.max(...sp.map(s=>s.lv[1])):Infinity;
  return amount*(h.lv>top?COMBAT_RULES.lowAreaXp:1)*xpMul(h);   // 경험치 2배권(shopData.js xp2)이 남아 있으면 곱한다 — 화면 숫자도 같은 값
}
// 보상 계산은 진행 수를 올리기 전에 한다. 완료된 의뢰는 더 이상 사냥 의뢰로 세지 않는다.
export function killCoins(h, m) {
  const active = (h.quest?.on && h.quest.n < QUEST.need && m.type === "rabbit") || REQ_NPCS.some(n => {
    const r = h.reqs?.[n.id], q = r && REQUESTS[n.id][r.i];
    return q && r.n < q.n && questMatches(q,m);
  });
  return !m.boss && !active ? Math.max(0, Math.floor(m.coin * QUEST_MASTER.unassignedCoin)) : m.coin;
}
function rewardKill(g, m, h, last) {
  if (trading(h)) return;
  h.kills += 1;
  const coins = killCoins(h, m);
  h.coins += coins;
  h.rec[m.type] += 1;
  if (m.boss) h.rec.boss += 1;
  oxCount(h.bag, m.boss ? "b" : "k");             // 일일 의뢰(onyxSource.js) — 몹 · 보스
  if (h.pty) h.rec.party += 1;
  const xp=huntingXp(h,m);
  fx(g, m.map, { kind: "text", x: last ? m.x : h.x, y: last ? m.y - 16 : h.y - 100, text: `+${Math.round(xp*100)/100} XP · +${coins} 코인`, color: "#f3d27f",
    t: 0.9, life: 0.9, snd: "coin", who: h.pi });
  giveXp(g, h, xp);
  const healed = isRuneDg(h.map) ? 0 : armorOnKill(h, m.boss);   // 룬 던전 — 처치 회복 없음          // 영웅 · 전설 투구 — 잡으면 회복
  if (healed > 0) fx(g, h.map, { kind: "heal", x: h.x, y: h.y - 56, text: `+${Math.round(healed)}`, t: 0.8, life: 0.8, who: h.pi });
  huntReq(g, h, m);
  if (h.quest.on && m.type === "rabbit") {
    h.quest.n += 1;
    if (h.quest.n >= QUEST.need) {
      const coinOnly=h.quest.coinOnly??(h.lv>QUEST.lv);
      h.quest = { on: false, n: 0 };
      h.coins += QUEST.coin;
      h.rec.quest += 1;
      const questXp=coinOnly?0:QUEST.xp;
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: `퀘스트 완료! +${questXp} XP · +${QUEST.coin} 코인`,
        color: "#a9e79c", t: 1.4, life: 1.4, snd: "clear", who: h.pi });
      if(questXp)giveXp(g, h, questXp*xpMul(h));
    }
  }
}

/* 보스 재료 — 그 보스를 친 사람 가운데 같은 맵에 있는 사람(got)이 저마다 받는다(itemData.js DROPS) */
function dropLoot(g, got, m) {
  const d = DROPS[m.type];
  if (!d) return;
  const mat = MAT_BY_ID[d.id];
  got.forEach((q) => {
    const qi = q.pi;
    if (!q.loaded) return;
    const n = d.roll ? rollDrop() : d.n + (Math.random() < d.bonus ? 1 : 0);   // 재료 보스는 1~5개 확률(DROP_ROLL)
    const put = addMat(q.bag, d.id, n);
    if (!put) return void sys(g, qi, `${jo(mat.name, "이", "가")} 가득 차 더 받지 못했습니다.`);
    advLoot(advEngine, g, q, d.id, put);          // 소환술사 시험 — 보스 재료 수집
    fx(g, q.map, { kind: "call", x: q.x, y: q.y - 128, text: `${mat.name} ×${put}`, color: mat.color, t: 1.5, life: 1.5,
      snd: mat.stone ? "clear" : "coin", who: qi });
    sys(g, qi, `${mobName(m)}에게서 ${mat.name} ${put}개를 얻었습니다.${!d.roll && n > d.n ? " (행운! 하나 더)" : ""}`);
  });
}

/* ── 광장 의뢰 (requestData.js) ───────────────────────────── */
// 잡은 몹이 맡은 사냥 의뢰의 몹이면 하나 센다
function huntReq(g, h, m) {
  REQ_NPCS.forEach((npc) => {
    const r = h.reqs[npc.id];
    const q = r && REQUESTS[npc.id][r.i];
    if (!q || !questMatches(q, m) || r.n >= q.n) return;
    r.n += 1;
    if (r.n >= q.n) sys(g, h.pi, `${npc.name}의 의뢰를 마쳤습니다. 의뢰 창에서 완료를 눌러 주세요.`);
  });
}
// 의뢰를 끝낼 수 있는지 — 막히는 이유를 모은다(빈 목록이면 끝낼 수 있다)
export function whyReqDone(h, npcId) {
  const r = h && h.reqs && h.reqs[npcId];
  const q = r && (REQUESTS[npcId] || [])[r.i];
  if (!q) return ["맡은 의뢰가 없습니다"];
  if (q.kind === "hunt") return r.n >= q.n ? [] : [`${MOB[q.mob].name} ${q.n - r.n}마리 남았습니다`];
  const have = matCount(h.bag, q.mat);
  return have >= q.n ? [] : [`${MAT_BY_ID[q.mat].name} ${q.n - have}개 모자랍니다`];
}
// 화면의 보상 미리보기와 실제 완료가 같은 수식을 쓴다.
export const requestXp = (q, lv) => Math.max(1, Math.round(
  needXp(q.area ? Math.min(lv, q.maxLv) : lv) * (q.xp || 0) * questXpRate(q, lv)));
export const reqNear = (h, npcId) => {
  const n = REQ_BY_NPC[npcId];
  return !!(h && n && h.map === "plaza" && dist(h.x, h.y, n.x, n.y) <= RPG.talkR * 1.5);
};
/* 의뢰 — req = { op: "take", npc, i } · { op: "done", npc } · { op: "drop", npc } (방장만 판정)
   처음 받을 때만 그 NPC 곁에서(말을 걸어 연 창), 그 뒤로는 내 화면의 의뢰 창에서 받고 · 끝내고 · 포기한다(metNpc) */
export function rpgRequest(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req) return false;
  if (req.op === "oxd") {                          // 일일 의뢰 오닉스 받기 — 전용 서버만 준다
    if (trading(h)) return false;
    const r = claimOxDaily(h.bag, req.i, !!g.server);
    sys(g, pi, r.msg);
    if (!r.ok) return false;
    h.bag.v += 1;
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: `오닉스 +${r.n}`, color: "#d9c9f0", t: 1.4, life: 1.4, snd: "coin", who: pi });
    return true;
  }
  if (!REQ_BY_NPC[req.npc]) return false;
  const npc = REQ_BY_NPC[req.npc], list = REQUESTS[npc.id];
  const cur = h.reqs[npc.id];
  if (req.op === "take") {
    const i = Math.floor(Number(req.i));
    const q = list[i];
    if (!q) return false;
    if (cur) return void sys(g, pi, "이미 맡은 의뢰가 있습니다. 끝내거나 포기한 뒤 받을 수 있습니다.");
    if (h.lv < q.lv) return void sys(g, pi, `레벨 ${q.lv}부터 받을 수 있습니다.`);
    if (!metNpc(h, npc.id) && !reqNear(h, npc.id)) return void sys(g, pi, `처음에는 광장의 ${npc.name}에게 말을 걸어 받아야 합니다.`);
    meetNpc(h, npc.id);
    h.reqs[npc.id] = { i, n: 0, coinOnly:!q.area && h.lv>q.lv };
    fx(g, h.map, { kind: "call", x: npc.x, y: npc.y - 96, text: "의뢰 받음", color: "#ffe08a", t: 0.9, life: 0.9, snd: "build", who: pi });
    return true;
  }
  if (req.op === "drop") {
    if (!cur) return false;
    delete h.reqs[npc.id];
    sys(g, pi, `${npc.name}의 의뢰를 포기했습니다.`);
    return true;
  }
  if (req.op === "done") {
    const why = whyReqDone(h, npc.id);
    if (why.length) return void sys(g, pi, why.join(" · "));
    const q = list[cur.i];
    if (q.kind === "collect") {
      h.bag.m[q.mat] -= q.n;
      if (h.bag.m[q.mat] <= 0) delete h.bag.m[q.mat];
      h.bag.v += 1;
    }
    delete h.reqs[npc.id];
    h.coins += q.coin || 0;
    h.rec.req += 1;
    oxCount(h.bag, "r");                           // 일일 의뢰(onyxSource.js) — 의뢰 끝내기
    const lowQuest=q.area ? false : (cur.coinOnly??(h.lv>q.lv));
    const got = Object.entries(lowQuest?{}:(q.mats || {})).map(([id, n]) => `${MAT_BY_ID[id].name} ${addMat(h.bag, id, n)}개`);
    const xp = lowQuest?0:requestXp(q, h.lv);
    const parts = [q.coin ? `${q.coin.toLocaleString("ko-KR")}코인` : "", xp&&h.lv < lvCap(g) ? `경험치 ${xp}` : "", ...got].filter(Boolean);
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "의뢰 완료!", color: "#a9e79c", t: 1.4, life: 1.4, snd: "clear", who: pi });
    sys(g, pi, `${npc.name}의 의뢰를 끝냈습니다. ${parts.join(" · ")}`);
    giveXp(g, h, xp*xpMul(h));
    return true;
  }
  return false;
}

function giveXp(g, h, amt) {
  const beforePoints=statEarned(h.lv);
  // 파티 몫 · 낮은 사냥터 경험치는 소수라 더하다 보면 0.1+0.2 같은 오차가 쌓인다 — 소수 둘째 자리에서 끊는다
  h.xp = Math.round((h.xp + amt) * XP_DECIMALS) / XP_DECIMALS;
  let up = 0;
  const cap = lvCap(g);                            // 일반 서버 800 · 테스트 서버 1200 — 만렙이던 800레벨은 0 XP 에서 다시 쌓는다(지난 경험치는 주지 않는다)
  while (h.lv < cap && h.xp >= needXp(h.lv)) {
    h.xp = Math.round((h.xp - needXp(h.lv)) * XP_DECIMALS) / XP_DECIMALS;
    h.lv += 1;
    up += 1;
    refreshHp(h, false);
    if (h.down <= 0) h.hp = h.max;             // 레벨이 오르면 체력이 가득 찬다
  }
  if (h.lv >= cap) h.xp = 0;
  if (!up) return;
  // 레벨업 연출 — 빛기둥 · 고리 · 반짝이 · 글자(art.js "lvup"). 여러 레벨이 한꺼번에 올라도 한 번만. 소리는 그 사람에게만
  fx(g, h.map, { kind: "lvup", x: h.x, y: h.y, text: `Lv ${h.lv} · 스탯 +${statEarned(h.lv)-beforePoints}`, t: 1.8, life: 1.8, snd: "lvup", who: h.pi });
  fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 10, r: 70, color: "#ffe08a", n: 14, t: 0.7, life: 0.7 });
}

// 쓰러짐 · 솔로 아레나 정리 — 직업마다 진행 중인 기술 · 소환수 · 예약을 거둔다
function jobsDown(g, h) {
  advDown(advEngine, g, h);                     // 생존 시험은 처음부터 · 정령은 돌아간다
  bloodJobDown(bloodJobEngine, g, h);           // BLOOD-001 — 혈량 0 · 차징 · 혈흔 해제
  gamblerDown(gamblerEngine, g, h);             // Gambler 002 — 보호막 · 테이블 · 칩 해제
  engineerDown(engineerEngine, g, h);           // Engineer 003 — 설치물 · 오버클럭 해제
  necroDown(necroEngine, g, h);                 // Necromancer 004 — 그림자 · 영역 · 영혼 해제
  wyvernDown(wyvernEngine, g, h);               // Wyvern Knight 006 — 용혈 0 · 와이번 · 변신 해제
  leviathanDown(leviathanEngine, g, h);         // Leviathan 007 — 진행 중인 스킬 해제
  weaponmasterDown(leviathanEngine, g, h);      // Weapon Master 008 — 진행 중인 기술 · 날아간 무기
  dancerDown(dancerEngine, g, h);               // 010 · 011 — 꽃 · 진행 중인 기술 · 변신 · 예약(대기 시간은 남긴다)
  kitsuneDown(leviathanEngine, g, h);
  checkmaterDown(h);                            // CHECKMATER 012 — 예약한 타격 · 지정한 자리
  blackdragonDown(h);                          // BLACK DRAGON 014 — 진행 중인 기술 · 각성 · 저장한 기회
  wukongDown(h);                               // WUKONG 013 — 진행 중인 기술 · 분노
  sxDown(h);                                    // 섬멸자 — 진행 중인 자세           // Kitsune 009 — 진행 중인 기술 · 여우불 · 결계 · 현신
  illusionDown(illusionEngine, g, h);           // Illusionist 005 — 진행 중인 스킬 · 잔상 · 거울 집 · 트릭 해제
}
function hurtHero(g, h, raw, source, kind) {
  if (!h || h.down > 0 || MAPS[h.map].safe || HOLD.has(h.map)) return;   // 탑 카드 단계 — 피해 없음
  if (h.wm?.stance > 0 && weaponmasterGuard(h)) return;   // Weapon Master 008 천상의 심판 반격 자세 — 연습장 무적이어도 맞으면 반격한다
  if (h.hr && blackdragonGuard(leviathanEngine, g, h, source)) return;   // BLACK DRAGON 014 역린참 정밀 반격 — 연습장 무적이어도 흘린다
  if (h.wk && wukongGuard(leviathanEngine, g, h, source)) return;   // WUKONG 013 금고반격 · 회천 반사 — 연습장 무적이어도 막는다
  if (g.test && h.trn && h.trn.god && !h.sa && !source?.sbHit && !source?.drain) return;   // 011 체온 소모(drain)는 무적 · 회피 · 방어 · 보호막을 모두 지난다       // 테스트 서버 무적 — 즉사 기술까지 모두 막는다(연습장 시험 타격 sbHit 만 지나간다 — 보호막을 써 보려고)
  if (h.inv > 0 && !source?.drain) {              // 대쉬로 피했다
    if (h.numT <= 0) { say(g, h.map, h.x, h.y - 80, "회피", "#cfe6ff"); h.numT = 0.3; }
    acDodged(h);                                  // 강화 카드 스쳐가는 죽음
    return;
  }
  let dmg;
  if (!source?.drain && dancerGuard(h, source)) return;   // 011 서리거울 — 앞(−200℃부터 전 방향) 첫 직접 공격 하나
  if (kitsuneGuard(h, source)) return;            // Kitsune 009 반명살 — 반격 자세 안의 첫 피해 한 번(공격 주체가 있는 것만)
  if (leviathanGuard(h)) return;
  if (weaponmasterGuard(h)) return;               // Weapon Master 008 일섬·천단 — 손에서 돌진하는 0.25초 무적
  if (source?.drain) dmg = Math.min(raw, h.hp);   // 011 체온 소모 — 그대로 깎는다(체력 1 보호 없음)
  else if (source?.doom) dmg = h.hp;                   // 월드보스 즉사 기술 — 방어 · 감소 · 보호막을 건너뛰고 남은 체력만큼(대쉬 회피 위 · 전설 갑옷 부활 아래는 그대로)
  else {
    const defended=advTakeCut(h,0)>0||armorTakeMul(h)<1||h.guard>0||h.jb?.iron>0||h.as?.gT>0||h.as?.pT>0||h.as?.blT>0;
    if(source?.boss)raw*=COMBAT_RULES.bossDamage*(defended?COMBAT_RULES.defendedBossDamage:1);
    dmg = raw * (h.guard > 0 ? 0.5 : 1) * armorTakeMul(h) * advTakeMul(h) * kitsuneTake(h) * checkmaterTake(h) * wukongTake(h);   // Kitsune 009 — 현신 발동 중 −50%   // 갑옷 — 받는 피해 감소(위기 때 더) · 엘프는 더 받는다
    dmg*=worldTurtleTake(h);
    if (h.xg) dmg *= xmasCoatTake(xmasEngine, g, h, source);   // 산타 장신구 4세트(결투) — 눈사람 외투
    const pierce=source?.exec?null:worldTurtlePierce(source?.hero);
    const shields = h.ac ? acShields(h) : null;     // 맞기 전 보호막들 — 이번 피해로 깨졌는지 견준다
    if (h.ac && dmg > 0 && !holyStance(h) && acDodge(g, h)) return;   // 강화 카드 회피 — 보호막이 깎이기 전에. 신성 반격 자세는 맞아야 나가므로 반격이 먼저다
    dmg = worldArmorAbsorb(h, dmg, pierce);
    dmg = skillTake(g, h, dmg, source, pierce);             // 철벽 · 성광 반격 · 마나 보호막 · 수호자의 맹세 · 직업 기본 감소
    if (h.ac) dmg = acTake(g, h, dmg, source, kind, pierce);   // 심연의 탑 강화 카드 — 방어 · 한 번에 받는 피해 제한 · 카드 보호막
    dmg = runeTake(h, dmg, source);               // 룬 — 방어력 · 받는 피해 감소 · 룬 보호막
    if (h.bd) dmg = bloodJobTake(bloodJobEngine, g, h, dmg, source);   // BLOOD-001 혈막 — 받는 피해 감소
    if (h.gm) dmg = gamblerTake(gamblerEngine, g, h, dmg, source, pierce);   // Gambler 002 칩 장막 — 보호막이 먼저 받는다
    if (h.wy) dmg = wyvernTake(wyvernEngine, g, h, dmg, source);    // Wyvern Knight 006 용린 수호 — PvE 피해 35% 감소 · 반격
    if (shields) acShieldBreak(g, h, shields);      // 강화 카드 복수의 파편
    if (dmg <= 0) return;
    if (pierce?.share!==1&&advNullShield(advEngine, g, h)) {
      if(!pierce)return;
      dmg*=pierce.share;                           // 무효화 방어막도 보호막을 통과하는 피해만 남긴다
    }
    dmg = advGiantTake(advEngine, g, h, dmg);       // 소환술사 거대 정령이 몫을 대신 맞는다
    if (dmg <= 0) return;
    if (source?.exec) dmg = Math.min(dmg, h.hp);    // 암살자 처형 — 남은 체력만큼만(피해 숫자 · 되받아치기가 부풀지 않게)
  }
  const hpBefore = h.hp;
  h.hp -= dmg;
  if (runeAfterHurt(h, hpBefore, source) > 0) say(g, h.map, h.x, h.y - 96, "룬 보호막", "#cfe6c4");   // 체력 35% 아래로 — 생명 · 수호
  if(!source?.doom&&!source?.drain&&worldTurtleGuard(h,dmg)){
    fx(g,h.map,{kind:'sk_wb_turtle_guard',x:h.x,y:h.y-22,pi:h.pi,r:62,t:.72,life:.72,snd:'turtleWave',who:h.pi});
    say(g,h.map,h.x,h.y-96,"해갑","#a2f7ef");
  }
  if (h.hp <= 0 && dqRescue(dqEngine, g, h)) return;
  if (h.hp <= 0 && rtRescue(dqEngine, g, h)) return;   // 012 · 013 · 014 획득 루트 맵 — 손실 없이 그 시험 처음부터
  if (h.hp <= 0 && sxRescue(sxEngine, g, h)) return;   // 총사 2차 각성 맵 — 손실 없이 시험마다 정한 자리로   // 010 · 011 획득 루트 맵 — 손실 없이 그 막 처음 자리로
  if (source?.drain) { if (h.hp > 0) return; }    // 체온 소모 — 숫자 · 반짝임 · 대기 초기화 없이 체력만(0 이면 아래 쓰러짐으로)
  else if (h.ac) acAfterHurt(g, h, dmg, source, kind);  // 마지막 버팀목 · 비상 장벽 · 되받아치기
  blackdragonHurt(h);                             // BLACK DRAGON 014 — 싸우는 중
  if (!source?.drain) wukongHurt(h, hpBefore - Math.max(0, h.hp));   // WUKONG 013 — 실제로 잃은 체력만큼 분노(보호막 · 체력 소모 제외)
  advHurt(advEngine, g, h);                       // 기사 — 철벽 방어 반격 · 생존 시험
  h.flash = 0.18;
  h.calm = 0;
  h.numAcc += source?.doom ? WORLD_BOSS.doomDamage : dmg;   // 즉사 기술은 숫자만 크게 보인다 — 되받아치기 · 부활 계산은 실제 피해(남은 체력)로 한다
  if (h.numT <= 0) {
    fx(g, h.map, { kind: "dmg", x: h.x, y: h.y - 76, text: `-${Math.round(h.numAcc)}`, color: source?.crit ? "#ffd873" : "#ff9a8a", t: 0.6, life: 0.6, by: h.pi });   // 내가 받은 피해
    h.numAcc = 0;
    h.numT = 0.3;
  }
  const arm = source?.drain ? "" : armorOnHurt(h, isPvp(h.map));   // 체온 소모로 쓰러지는 것은 전설 갑옷도 막지 않는다
  if (arm === "revive") {                         // 전설 갑옷 — 한 번 일어난다
    fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 24, r: 70, color: "#ffe3a0", n: 12, t: 0.7, life: 0.7, snd: "bless", who: h.pi });
    say(g, h.map, h.x, h.y - 96, "전설 갑옷 — 부활!", "#ffe3a0");
    return;
  }
  if (arm === "crisis") say(g, h.map, h.x, h.y - 96, "위기 — 받는 피해 감소", "#cfe0f2");
  if (h.hp > 0) advLowHp(advEngine, g, h);         // 치유사 긴급 보호막 — 체력 30% 이하
  if (h.hp <= 0) {
    h.hp = 0;
    h.down = h.sa ? SOLO.respawn : isPvp(h.map) ? DUEL.end + 1 : RPG.down;   // 결투에서 쓰러지면 결투가 끝날 때 일어난다
    h.hold = []; stopMove(h); soloDown(h);
    jobsDown(g, h);
    fx(g, h.map, { kind: "burst", x: h.x, y: h.y - 30, r: 40, color: "#ff9a8a", n: 10, t: 0.5, life: 0.5 });
    say(g, h.map, h.x, h.y - 90, isPvp(h.map) || h.sa ? "쓰러짐" : "쓰러짐 — 광장에서 일어납니다", "#ffbdb2");
  }
}

/* ── 원소를 싣는다 — 평타는 약하게(big 0), 큰 기술은 세게(big 1) ─────── */
function soak(g, h, m, big) {
  if (!m || m.dead) return;
  const mul = magMul(h) * (heldSpecial(h) === "flame" ? 1 + WEAPON_SKILLS.flame.dot : 1);   // 화상 · 독은 직업과 상관없이 마법력을 따른다 · 화염검은 지속 피해 증가
  const e = elemOf(h).id;
  // 겹 — 이미 걸려 있을 때 중첩 직업이 다시 걸면 하나 더(gap 초에 한 번), 다 풀렸으면 한 겹부터
  const stack = (on, n, at) => {
    if (!(on > 0)) return [1, g.t];
    if (DOT_STACK.jobs.includes(h.job) && g.t - (at ?? -1e9) >= DOT_STACK.gap) return [Math.min(DOT_STACK.max, (n || 1) + 1), g.t];
    return [n || 1, at ?? g.t];
  };
  const dd = h.ac ? acDotDur(h) : 1;              // 심연의 탑 강화 카드 — 내가 거는 상태이상
  const T = h.ac && m.dg, sk = h.cast && !h.cast.basic ? 1 : 0;   // 탑 — 주인 · 만료를 지키는 acDot 으로 건다. sk 는 스킬이 건 지속 피해(스킬 피해 카드가 듣는다)
  const was = (at, by) => at > 0 && (!T || by === h.pi) ? at : 0;   // 탑에서 남의 것을 넘겨받으면 한 겹부터
  const dur = (big ? 6 : e === "flame" ? 3 : 4) * dd;
  if (e === "flame") {
    const dps = (big ? 32 : 10) * mul * (h.ac ? acBurnMul(h) : 1);
    if (!T || acDot(m, "burn", h.pi, dur, dps)) { const on = m.bst > 0 && was(m.burn, m.bby); [m.bst, m.bAt] = stack(on ? m.burn : 0, m.bst, m.bAt); m.bsk = sk; }
    if (!T) { m.burn = dur; m.bdps = Math.max(m.bdps, dps); m.bby = h.pi; }
  }
  else if (e === "frost") { if (big) m.freeze = T ? Math.max(m.freeze || 0, 3) : 3; else m.slow = T ? Math.max(m.slow || 0, 2 * acSlowDur(h)) : 2; }   // 탑 — 남이 건 더 긴 상태를 줄이지 않는다
  else if (e === "bolt") { if (big) m.stun = Math.max(T ? m.stun || 0 : 0, acStun(g, h, m, 1.5)); }
  else if (e === "poison") {
    const dps = (big ? 34 : 12) * mul * (h.ac ? acPoisonMul(h) : 1);
    if (!T || acDot(m, "poison", h.pi, dur, dps)) { const on = m.pst > 0 && was(m.poison, m.pby); [m.pst, m.pAt] = stack(on ? m.poison : 0, m.pst, m.pAt); m.psk = sk; }
    if (!T) { m.poison = dur; m.pdps = Math.max(m.pdps, dps); m.pby = h.pi; }
  }
  else if (e === "corrode") { m.shred = big ? 8 : 4; m.shredAmt = Math.max(m.shredAmt, big ? 0.4 : 0.2); }
  else if (e === "gravity") { if (big) m.stun = Math.max(T ? m.stun || 0 : 0, acStun(g, h, m, 2)); else m.slow = Math.max(m.slow, acSlowDur(h)); }
}

// 평타가 맞은 뒤 — 번개는 옆 토끼로 한 번 옮겨 붙고, 중력은 둘레 토끼를 끌어당긴다
function afterHit(g, h, m, x, y, dmg) {
  const e = elemOf(h).id;
  const map = h.map;
  if (e === "bolt") {
    const next = nearMobs(g, map, x, y, 160).find((q) => q !== m);
    if (next) {
      fx(g, map, { kind: "zap", x0: x, y0: y - 10, x1: next.x, y1: next.y - 10, color: elemOf(h).light, t: 0.28, life: 0.28 });
      acQuiet(() => hitMob(g, h.pi, next, dmg * 0.5));   // 튄 번개는 강화 카드의 평타 적중 횟수로 세지 않는다
    }
  } else if (e === "gravity") {
    nearMobs(g, map, x, y, 100).forEach((q) => {
      if (q === m) return;
      q.x += (x - q.x) * 0.3; q.y += (y - q.y) * 0.3;
      q.slow = Math.max(q.slow, acSlowDur(h));
    });
  }
}

/* ── 영웅의 공격 — 사거리 안의 몹을 친다 ───────────────────────
   force 는 스페이스로 친 것 — 사거리 안에 아무도 없어도 겨눈 쪽으로 허공을 벤다 · 쏜다(사거리는 표시일 뿐).
   자동 평타는 사거리 안에 몹이 있을 때만 나간다 */
function heroAttack(g, h, force) {
  const pi = h.pi;
  const map = h.map;
  const job = basicJob(h), el = elemOf(h);
  const dmg = job.dmg * heroDmgMul(h);
  const rng = heroAttackRange(h);   // 총사 기동 사격 — 물러나며 쏘아도 끊기지 않게 자동 평타 사거리를 늘린다
  const hy = h.y - 34;
  if (!advGunReady(advEngine, h)) return false;  // 총사 장전 중 — 평타가 나가지 않는다
  if (inDuel(h) || h.ac) newBasic(h);              // 평타도 추가 탄환·패시브와 한 대의 상한을 공유한다
  if (isPvp(map)) return pvpAttack(g, h, job, el, dmg, rng, hy, force);
  const heal = advHealShot(advEngine, g, h, rng);  // 치유사 치유 평타 — 켜 두었으면 몹을 치지 않는다
  if (heal !== null) { acNoBasic(); return heal; }
  if (fieldPvpOn(h)) {                            // 사냥터 PvP — 사거리 안의 사람을 함께 친다
    const foes = nearFoes(g, h, h.x, h.y, rng);
    if (foes.length) {
      const [m0] = nearMobs(g, map, h.x, h.y, rng, 1);
      if (job.id === "warrior") {                 // 전사 — 둘레의 사람도 한꺼번에 벤다(몹은 아래에서)
        foes.forEach((o) => { hitFoe(g, h, o, dmg, true); addEmber(g, h, 1); });
        if (!m0) { h.dir = foes[0].x < h.x ? -1 : 1; faceAt(h, foes[0].x, foes[0].y, RPG.squash); fx(g, map, { kind: "slash", x: h.x + h.dir * 30, y: h.y - 30, a: h.dir > 0 ? 0 : Math.PI, color: el.light, t: 0.24, life: 0.24, snd: "slash" }); return true; }
      } else if (!m0 || dist(h.x, h.y, foes[0].x, foes[0].y) < dist(h.x, h.y, m0.x, m0.y)) {
        return pvpAttack(g, h, job, el, dmg, rng, hy, force);   // 몹보다 사람이 가까우면 사람을 쏜다
      }
    }
  }

  if (job.id === "warrior") {                     // 전사 — 둘레를 한 번에 벤다
    const list = nearMobs(g, map, h.x, h.y, rng * (h.ac ? acAreaMul(h) : 1));   // 강화 카드 — 기본 공격 범위
    if (!list.length) return force && swingAir(g, h, el);
    h.dir = list[0].x < h.x ? -1 : 1;
    faceAt(h, list[0].x, list[0].y, RPG.squash);   // 치는 쪽을 본다(예전엔 늘 앞)
    list.forEach((m) => { hitMob(g, pi, m, dmg); soak(g, h, m, 0); });
    afterHit(g, h, list[0], list[0].x, list[0].y, dmg);
    fx(g, map, { kind: "slash", x: h.x + h.dir * 30, y: h.y - 30, a: h.dir > 0 ? 0 : Math.PI,
      color: el.light, t: 0.24, life: 0.24, snd: "slash" });
    return true;
  }

  // 마법사 · 궁수 — 가장 가까운 몹에게 날린다. 없으면 겨눈 쪽 사거리 끝으로 날린다
  const [m] = nearMobs(g, map, h.x, h.y, rng, 1);
  if (!m) return force && shootAir(g, h, job, el, dmg, rng, hy);
  h.dir = m.x < h.x ? -1 : 1;
  faceAt(h, m.x, m.y, RPG.squash);
  const fly = (job.fly || 0.2) * flyMul(h);   // 강화 카드 · 룬 — 투사체 속도
  const art = ELEM_ART[el.id];
  const prec = job.id === "archer" ? advPrecFire(advEngine, g, h) : null;   // 명사수 정밀 사격 — 준비됐으면 이번 평타가 꿰뚫는다
  if (job.id === "mage") {
    fx(g, map, { kind: "shot", x0: h.x + h.dir * 14, y0: hy, x1: m.x, y1: m.y - 10, style: "orb",
      art: art.fly || 0, r: 22, color: el.light, t: fly, life: fly, snd: "orb" });
  } else {
    fx(g, map, { kind: "shot", x0: h.x, y0: hy, x1: m.x, y1: m.y - 10, ...(prec ? { style: "arrow", color: "#bffcf3" } : archerShot(h, el)), t: fly, life: fly, snd: "shot" });
  }
  g.hits.push({ t: fly, pi, mid: m.id, x: m.x, y: m.y, map, dmg, splash: (job.splash || 0) * (h.ac ? acAreaMul(h) : 1), ...(h.ac ? { cast: h.cast } : {}), ...(prec ? { prec } : {}) });
  if (job.id === "archer") { advGunShot(advEngine, g, h, m, dmg, fly); advGunFired(advEngine, g, h); advElfShot(advEngine, g, h, m, dmg); }   // 총사 기동 사격 · 탄창 / 엘프 바람 화살
  return true;
}

// 궁수 평타 모양 — 총사가 총을 들었으면 화살 대신 주황 탄환(art.js "slug"). 판정은 같다
// 크림슨 레퀴엠(BLOOD-001)은 피가 뭉쳐 날아가는 혈탄(art.js "blood", 11월 28일 사용자 "발사 총알도 피가 날라가도록")
const archerShot = (h, el) => (heldSpecial(h) === "blood_gun" ? { style: "blood", color: "#b8192d", ...(skinLookOf(h, "blood")?.id === "bl_angel" ? { au: 1 } : {}) } :   // au — 새벽별의 천사 옷: 금빛 탄(art.js)
   h.advClass === "gunner" && advOf(h) && advEngine.gunHeld(h) ? { style: "slug", color: "#ffb45a" } : { style: "arrow", color: el.light });

// 겨누는 방향 — 누르고 있는 방향, 없으면 바라보는 쪽(좌우). 단위 벡터
export function aimDir(h) {
  let dx = 0, dy = 0;
  (h.hold || []).forEach((d) => {
    if (d === "left") dx -= 1; else if (d === "right") dx += 1; else if (d === "up") dy -= 1; else if (d === "down") dy += 1;
  });
  if (!dx && !dy) {
    // 키를 뗐으면 마지막으로 걸은 쪽(위 · 아래 · 대각선도). 그 뒤 공격하며 몸을 돌렸으면(얼굴 · 좌우가 달라졌으면) 좌우로 바라보는 쪽
    const L = h.look;
    if (L && h.face === h.lookF && (Math.abs(L[0]) < MOVE.look || (L[0] < 0 ? -1 : 1) === (h.dir || 1))) return [L[0], L[1]];   // 마우스로 걸으면 look 이 연속값 — 거의 위아래면 좌우는 따지지 않는다
    dx = h.dir || 1;
  }
  const l = Math.hypot(dx, dy);
  return [dx / l, dy / l];
}
// 겨눈 곳 — 내 자리에서 r 만큼 떨어진 곳(위아래는 땅 비율로 줄인다)
function aimAt(h, r) {
  const [ax, ay] = aimDir(h);
  if (ax) h.dir = ax < 0 ? -1 : 1;
  return [h.x + ax * r, h.y + ay * r * RPG.squash];
}
// 허공 베기 — 맞는 것은 없고 베는 모습만
function swingAir(g, h, el) {
  weaponMiss(h);
  faceAim(h, ...aimDir(h));
  aimAt(h, 1);
  fx(g, h.map, { kind: "slash", x: h.x + h.dir * 30, y: h.y - 30, a: h.dir > 0 ? 0 : Math.PI,
    color: el.light, t: 0.24, life: 0.24, snd: "slash" });
  return true;
}
// 허공 쏘기 — 사거리 끝까지 날아간다. 마법 구슬은 떨어진 자리 둘레를 친다(landHit)
function shootAir(g, h, job, el, dmg, rng, hy) {
  weaponMiss(h);
  faceAim(h, ...aimDir(h));
  const [tx, ty] = aimAt(h, rng);
  const fly = (job.fly || 0.2) * flyMul(h);
  if (job.id === "mage") {
    fx(g, h.map, { kind: "shot", x0: h.x + h.dir * 14, y0: hy, x1: tx, y1: ty - 10, style: "orb",
      art: ELEM_ART[el.id].fly || 0, r: 22, color: el.light, t: fly, life: fly, snd: "orb" });
  } else {
    fx(g, h.map, { kind: "shot", x0: h.x, y0: hy, x1: tx, y1: ty - 10, ...archerShot(h, el), t: fly, life: fly, snd: "shot" });
  }
  if (job.splash && !isPvp(h.map)) g.hits.push({ t: fly, pi: h.pi, mid: -1, x: tx, y: ty, map: h.map, dmg, splash: job.splash * acAreaMul(h), ...(h.ac ? { cast: h.cast } : {}) });
  if (job.id === "archer") advGunFired(advEngine, g, h);   // 허공에 쏴도 탄창을 쓴다
  return true;
}

// 결투장 평타 — 몹 대신 사람을 친다. 원소 효과는 싣지 않는다
function pvpAttack(g, h, job, el, dmg, rng, hy, force) {
  const map = h.map, pi = h.pi;
  if (job.id === "warrior") {
    const list = nearFoes(g, h, h.x, h.y, rng);
    if (!list.length) return force && h.dph === 2 && swingAir(g, h, el);
    h.dir = list[0].x < h.x ? -1 : 1;
    faceAt(h, list[0].x, list[0].y, RPG.squash);
    list.forEach((o) => { hitFoe(g, h, o, dmg, true); addEmber(g, h, 1); });   // 화염검 — 결투에서 평타를 맞히면 불똥
    fx(g, map, { kind: "slash", x: h.x + h.dir * 30, y: h.y - 30, a: h.dir > 0 ? 0 : Math.PI,
      color: el.light, t: 0.24, life: 0.24, snd: "slash" });
    return true;
  }
  const [o] = nearFoes(g, h, h.x, h.y, rng);
  if (!o) return force && h.dph === 2 && shootAir(g, h, job, el, dmg, rng, hy);
  h.dir = o.x < h.x ? -1 : 1;
  faceAt(h, o.x, o.y, RPG.squash);
  const fly = (job.fly || 0.2) * runeFly(h);      // 룬 — 투사체 속도
  const art = ELEM_ART[el.id];
  // 명사수 정밀 사격 — 사람에게는 관통하지 않고 한 발만 세진다(전직 PvP 한도 +15% · 평타 한도 3% 는 그대로)
  const prec = job.id === "archer" ? advPrecFire(advEngine, g, h) : null;
  if (job.id === "mage") {
    fx(g, map, { kind: "shot", x0: h.x + h.dir * 14, y0: hy, x1: o.x, y1: o.y - 30, style: "orb",
      art: art.fly || 0, r: 22, color: el.light, t: fly, life: fly, snd: "orb" });
  } else {
    fx(g, map, { kind: "shot", x0: h.x, y0: hy, x1: o.x, y1: o.y - 30, ...(prec ? { style: "arrow", color: "#bffcf3" } : archerShot(h, el)), t: fly, life: fly, snd: "shot" });
  }
  g.hits.push({ t: fly, pi, hid: o.pi, x: o.x, y: o.y, map, cast: h.cast, dmg: prec ? dmg * Math.min(prec.first, 1 + ADV.pvpBonusMax) : dmg, splash: job.splash || 0, ...(prec ? { prec } : {}) });
  if (job.id === "archer") { advGunShot(advEngine, g, h, o, dmg, fly); advGunFired(advEngine, g, h); }
  return true;
}
// 결투장에서 날아간 것이 닿았다 — 그 사이 맵을 떠났거나 쓰러졌으면 빗나간다
function landFoe(g, s, h) {
  const o = foeAt(g, s.hid);
  const el = elemOf(h);
  if (!o || o.map !== s.map || o.down > 0) return;
  if (s.prec) { const a = h.as || {}; a.pNow = 1; try { hitFoe(g, h, o, s.dmg, true); } finally { a.pNow = 0; } return; }   // 정밀 사격 — 약점 노출과 겹치지 않게
  if (s.splash) {
    nearFoes(g, h, o.x, o.y, s.splash).forEach((q) => hitFoe(g, h, q, s.dmg * (q === o ? 1 : 0.5), !s.skill, false, s.sure, q !== o));
    fx(g, s.map, { kind: "art", art: ELEM_ART[el.id].hit, x: o.x, y: o.y - 4, r: 34, t: 0.4, life: 0.4 });
  } else {
    if (!nearFoes(g, h, o.x, o.y, 1).includes(o)) return;   // 쉼터로 들어갔거나 같은 파티가 됐다
    hitFoe(g, h, o, s.dmg, !s.skill, false, s.sure);
    if (!s.skill) addEmber(g, h, 1);              // 화염검 — 결투에서 평타를 맞히면 불똥
    fx(g, s.map, { kind: "burst", x: o.x, y: o.y - 30, r: 18, color: el.light, n: 6, t: 0.3, life: 0.3 });
  }
}

// 날아간 것이 닿았다 — 스킬이 실어 둔 cast 가 있으면 닿는 동안 그 스킬로 친다(그사이 다른 스킬을 써도 결투 한도 · 전직 연계가 섞이지 않게)
function landHit(g, s) {
  const h = g.heroes[s.pi];
  if (!h || !s.cast) return landHit0(g, s, h);
  const prev = h.cast;
  h.cast = s.cast;
  try { landHit0(g, s, h); } finally { h.cast = prev; }
}
function landHit0(g, s, h) {
  if (h && s.hid !== undefined) return landFoe(g, s, h);
  const m = g.mobs.find((q) => q.id === s.mid && !q.dead);
  if (!h) return;
  if (m?.sa && !s.skill && soloShut(soloEngine, h, m.x, m.y)) return say(g, s.map, m.x, m.y - 84, "막힘", "#e6cdb8");   // 솔로 아레나 — 자동 조준 투사체도 장애물을 지나지 못한다
  if (s.prec) { if (m) advPrecLand(advEngine, g, h, m, s); return; }   // 명사수 정밀 사격 — 첫 적 · 뒤로 꿰뚫기
  const el = elemOf(h);
  const x = m ? m.x : s.x, y = m ? m.y : s.y;
  if (s.splash) {                                 // 마법 — 맞은 자리 둘레도 다친다
    nearMobs(g, s.map, x, y, s.splash).forEach((q) => {
      hitMob(g, s.pi, q, s.dmg * (q === m || s.full ? 1 : 0.5), s.skill, false, false, q !== m && "sp");
      soak(g, h, q, 0);
    });
    fx(g, s.map, { kind: "art", art: ELEM_ART[el.id].hit, x, y: y - 4, r: 34, t: 0.4, life: 0.4 });
  } else {
    if (!m) return;
    hitMob(g, s.pi, m, s.dmg, s.skill, s.sure);
    if (s.slow) m.slow = Math.max(m.slow, s.slow * acSlowDur(h));  // 후퇴 사격 — 느리게
    soak(g, h, m, 0);
    fx(g, s.map, { kind: "burst", x, y: y - 10, r: 18, color: el.light, n: 6, t: 0.3, life: 0.3 });
  }
  if (m) afterHit(g, h, m, x, y, s.dmg);
}

/* ── 큰 기술 — 직업이 모양을, 원소가 효과를 정한다 ──────────────
   전사: 둘레를 휘도는 회오리 · 마법사: 가장 가까운 토끼 자리에 원소 폭발 · 궁수: 둘레에 화살비 */
export function rpgSkill(g, pi) { return skillInput(g, pi, "sk", () => bigSkill(g, pi)); }
function bigSkill(g, pi) {
  const h = g.heroes[pi];
  if (!h || h.down > 0 || ccLocked(h)) return;
  const map = h.map;
  const job = jobOf(h), el = elemOf(h);
  const name = skillName(h);
  if (MAPS[map].safe) return say(g, map, h.x, h.y - 90, MAPS[map].story ? "이곳에서는 쓸 수 없다" : MAPS[map].village ? "마을에서는 쓸 수 없다" : "광장에서는 쓸 수 없다", "#d9c9a6");
  if (h.sk > 0) return say(g, map, h.x, h.y - 90, `${name} ${Math.ceil(h.sk)}초`, "#f0dcb4");
  const base = job.dmg * heroDmgMul(h);
  const art = ELEM_ART[el.id];

  // 결투장이면 몹 대신 사람을 고른다
  const pvp = isPvp(map);
  if (pvp && h.dph !== 2) return say(g, map, h.x, h.y - 90, "곧 시작합니다", "#d9c9a6");
  newCast(h).sid = "ult";                         // 결투 스킬 피해 한도 · 검투사 연계 참격이 세는 스킬 이름
  const near = (x, y, r, n) => foesNear(g, h, x, y, r, n);
  let cx = h.x, cy = h.y, list, mul;
  const ka = skArea(h), kr = h.ac ? acSkReach(h) : 1;   // 강화 카드 · 룬 — 스킬 범위 · 사거리
  const B = BIG_SKILL[job.id] || BIG_SKILL.archer;
  if (job.id === "warrior") {
    list = near(h.x, h.y, B.r * ka); mul = B.mul;
  } else if (job.id === "mage") {
    const [t] = near(h.x, h.y, B.reach * kr, 1);
    if (t) { cx = t.x; cy = t.y; } else [cx, cy] = aimAt(h, B.aim);   // 아무도 없으면 겨눈 쪽에 터뜨린다
    list = near(cx, cy, B.r * ka); mul = B.mul;
  } else {
    list = near(h.x, h.y, B.r * ka); mul = B.mul;
  }
  // 닿는 것이 없어도 기술은 나간다(대기 시간도 돈다) — 사거리는 표시일 뿐
  if (cx !== h.x) h.dir = cx < h.x ? -1 : 1;
  if (cx !== h.x || cy !== h.y) faceAt(h, cx, cy, RPG.squash);

  list.forEach((m) => {
    if (isHeroT(m)) return hitFoe(g, h, m, base * mul);
    if (el.id === "gravity") { m.x += (cx - m.x) * 0.6; m.y += (cy - m.y) * 0.6; }
    hitMob(g, pi, m, base * mul, true);
    soak(g, h, m, 1);
  });

  if (job.id === "warrior") {
    fx(g, map, { kind: "nova", x: h.x, y: h.y - 8, r: 240, color: el.light, n: 16, t: 0.7, life: 0.7, snd: "boom" });
    fx(g, map, { kind: "art", art: art.big, x: h.x, y: h.y - 6, r: 115, t: 0.8, life: 0.8 });
  } else if (job.id === "mage") {
    fx(g, map, { kind: "art", art: art.big, x: cx, y: cy - 6, r: 170, t: 0.9, life: 0.9, snd: "boom" });
  } else {
    fx(g, map, { kind: "rain", x: h.x, y: h.y, r: 260, n: 26, color: el.light, t: 0.9, life: 0.9, snd: "shot" });
    fx(g, map, { kind: "art", art: art.hit, x: h.x, y: h.y - 4, r: 90, t: 0.8, life: 0.8 });
  }
  h.sk = acSkillCd(h, RPG.skillCd);               // 룬 · 물약 감소는 trimCds
  runeSkillUsed(g, h);
  h.swing = 0.4;
  fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: name, color: "#ffd873", t: 0.9, life: 0.9, snd: "crit" });
}

/* ── 대쉬 — 누른 방향(없으면 바라보는 쪽)으로 짧게 달려 나간다 ─────────────
   방장이 판정하고, 손님은 제 화면에서 먼저 같은 대쉬를 그린다(startDash). 맵 가장자리 · 분수 · 노점은 넘지 못한다. */
// 손님 화면에서 먼저 그리는 대쉬 — 방장의 판정이 돌아올 동안(predict 초) 위치를 되돌리지 않는다
export function predictDash(h) {
  if (!startDash(h)) return false;
  h.fixX = 0; h.fixY = 0;                       // 이전 걷기의 보정이 대쉬를 뒤로 끌지 않게
  h.predict = 0.6;
  return true;
}
// aim — 손님이 대쉬한 방향. 방향키와 대쉬를 같이 누르면 방장에게 순서가 바뀌어 닿을 수 있어 방향을 함께 보낸다
export function startDash(h, aim) {
  if (!h || h.down > 0 || ccRooted(h) || bloodTired(h)) return false;   // BLOOD-001 탈진 중에는 대쉬하지 못한다(11월 28일 사용자)
  if ((h.dashCd || 0) > 0 && !(h.ac && h.ac.ch > 0)) return false;   // 강화 카드 여분의 발걸음 — 대기 중이면 여분을 쓴다
  const al = Array.isArray(aim) && aim.length === 2 && aim.every(Number.isFinite) ? Math.hypot(aim[0], aim[1]) : 0;
  const [dx, dy] = al > 0.5 && al < 1.5 ? [aim[0] / al, aim[1] / al] : aimDir(h);
  const v = (DASH.dist * acDashDist(h) * runeDashDist(h)) / DASH.time;   // 강화 카드 · 룬 — 대시 거리 · 대기
  h.dvx = dx * v; h.dvy = dy * v;
  if (dx) h.dir = dx < 0 ? -1 : 1;
  h.dash = DASH.time; h.inv = DASH.inv;
  if ((h.dashCd || 0) > 0) acUseCharge(h);
  else h.dashCd = DASH.cd * acDashCd(h) * runeDashCd(h);
  stopMove(h);                                    // 대쉬하면 마우스 목적지는 버린다 — 달린 뒤 다시 끌려가지 않게
  return true;
}
// 돌진 — 상대 바로 앞(몸 반지름 + LUNGE_GAP)까지 time 초에 달려간다. 대쉬와 같은 걸음(dashStep)으로 움직이고 그동안 맞지 않는다
const LUNGE_GAP = 26;
function lungeTo(h, o, time) {
  const dx = o.x - h.x, dy = (o.y - h.y) / RPG.squash;
  const d = Math.hypot(dx, dy) || 1;
  const go = Math.max(0, d - ((o.rad || 16) * 0.5 + LUNGE_GAP));
  h.dvx = (dx / d) * (go / time); h.dvy = (dy / d) * (go / time);
  if (Math.abs(dx) > 1) h.dir = dx < 0 ? -1 : 1;
  faceAim(h, dx, dy);
  h.dash = time; h.inv = Math.max(h.inv || 0, time + 0.1);
}
// 손님 화면에서 먼저 그리는 직업 돌진 베기 — 방장 판정과 같은 상대를 고른다. 판정(피해)은 방장만 한다
export function predictLunge(g, h, id) {
  if(id==="pierce")return false;
  const s = ACTIVE_SKILLS.find((q) => q.id === id);
  const L = s && s.use.lunge;
  const leap = s && s.use.kind === "leap";        // 후퇴 사격도 먼저 물러나 그린다
  if ((!L && !leap) || !h || h.down > 0 || !(h.bag && h.bag.s[id] > 0) || !skillEquipped(h.bag, id) || (h.scd && h.scd[id] > 0) || MAPS[h.map].safe) return false;
  const pvp = isPvp(h.map);
  if (pvp && h.dph !== 2) return false;
  if (leap) { lungeTo(h, leapSpot(g, h, s.use), s.use.time); h.fixX = 0; h.fixY = 0; h.predict = 0.6; return true; }
  const reach = acFar(h, L.reach);
  let o = foesNear(g, h, h.x, h.y, reach, 1)[0];
  if (o && (o.map !== h.map || o.down > 0 || dist(h.x, h.y, o.x, o.y) - (isHeroT(o) ? 7 : (o.rad || 0) * 0.5) > reach)) o = null;
  if (!o) {                                        // 아무도 없으면 겨눈 쪽으로 끝까지 — 방장 판정과 같다
    const [tx, ty] = aimAt(h, reach);
    o = { x: tx, y: ty, rad: -2 * LUNGE_GAP };
  }
  lungeTo(h, o, L.time);
  h.fixX = 0; h.fixY = 0;
  h.predict = 0.6;
  return true;
}
// 대쉬 중 한 걸음 — 방장 · 손님 화면이 같은 식으로 움직인다
function dashStep(h, dt) {
  const t = Math.min(dt, h.dash);
  h.x += h.dvx * t; h.y += h.dvy * RPG.squash * t;
  h.dash = Math.max(0, h.dash - dt);
  keepIn(h, MAPS[h.map], 20);
}
export function rpgDash(g, pi, aim) {
  if (g.heroes[pi]?.wy?.sbSlash) return;
  if(g.heroes[pi]?.tauntT>0)return;
  const h = g.heroes[pi];
  if (!h || !h.loaded || h.down > 0 || stormBusy(h) || (MAPS[h.map] && MAPS[h.map].race)) return;
  if (bloodTired(h)) return say(g, h.map, h.x, h.y - 90, "탈진 중에는 대쉬할 수 없습니다", "#d9c9a6");
  if ((h.dashCd || 0) > 0 && !(h.ac && h.ac.ch > 0)) return say(g, h.map, h.x, h.y - 90, `대쉬 ${Math.ceil(h.dashCd)}초`, "#f0dcb4");
  const x0 = h.x, y0 = h.y;
  if (!startDash(h, aim)) return;
  cancelBloodCharge(h);                           // 레퀴엠 차징 중 대쉬하면 차징 취소
  if (h.ac) acOnDash(g, h);
  runeOnDash(h, DASH.time);                       // 룬 — 대시 뒤 첫 공격 · 받는 피해 감소
  runePrank(g, h, x0, y0);                        // 장난꾸러기의 룬 — 출발 지점에 선물 상자
  if (heldSpecial(h) === "gold_bow") { const w = wsOf(h); w.dashT = DASH.time + WS.gold_bow.passive.win; w.dashUsed = 0; }   // 비상의 리듬
  // 달려가는 쪽으로 남는 바람 줄기(pixelfx · skillPxArt.js) — 방향은 startDash 가 정한 속도
  fx(g, h.map, { kind: "sk_px_dash", x: x0, y: y0 - 30, x0, y0: y0 - 30, x1: x0 + h.dvx, y1: y0 - 30 + h.dvy * RPG.squash, t: 0.3, life: 0.3, snd: "slash", who: pi });
}

/* 산타 선물 상자를 놓을 곳 — 광장 · 에르덴 마을 + 몹이 나오는 사냥터. 막힌 곳(나무 · 바위)은 keepIn 으로 밀어낸다 */
let GIFT_PLACES = null;
function giftPlaces() {
  if (GIFT_PLACES) return GIFT_PLACES;
  const ids = [...new Set([...SANTA_GIFT.towns, ...SPAWNS.map((sp) => sp.map)])];
  GIFT_PLACES = ids.map((id) => MAPS[id]).filter((M) => M && !M.dungeon && !M.pvp && !M.worldBoss && !M.train && !M.race && !M.requiem && M.w > 400)
    .map((M) => ({ M, fix: (o) => keepIn(o, M, 40) }));
  return GIFT_PLACES;
}

/* ── 룬(rune.js · runeData.js, 12월 11일) — 방장만 판정 ─────────────────────── */
// 장난꾸러기의 룬(크리스마스) — 출발 지점의 상자가 delay 뒤 터져 둘레의 적 플레이어(결투 · 사냥터 PvP)를 둔화
function runePrank(g, h, x, y) {
  const U = runeUnique(h, "prank"); if (!U) return;
  const map = h.map, who = h.who;
  fx(g, map, { kind: "rn_gift", x, y, r: U.r, boom: U.delay, t: U.delay + 0.5, life: U.delay + 0.5 });
  later(g, U.delay, () => {
    if (g.heroes[h.pi] !== h || h.who !== who || h.map !== map) return;
    nearFoes(g, h, x, y, U.r).forEach((o) => ccHero(o, { slow: U.slow, slowAmt: U.slowAmt }));
  });
}
// 별 배달부의 룬(크리스마스) — 스킬로 보스를 맞히면 별이 떨어져 그 타격 피해의 25% 를 더 준다
function runeStar(g, h, m, dmg) {
  const U = runeUnique(h, "star"); if (!U) return;
  const extra = Math.round(dmg * U.mul); if (!(extra > 0)) return;
  fx(g, m.map, { kind: "rn_star", x: m.x, y: m.y, fall: U.delay, t: U.delay + 0.4, life: U.delay + 0.4 });
  const who = h.who;
  later(g, U.delay, () => { if (!m.dead && g.heroes[h.pi] === h && h.who === who) flatMobHit(g, h, m, extra); });
}
function runeSkillUsed(g, h, keep) {
  if (runeOnSkill(h, keep) > 0) say(g, h.map, h.x, h.y - 96, "룬 보호막", "#cfe6c4");   // 생명 · 집중 — 위기에 쓴 스킬
}
function runeStep(g, h, dt) {
  const s = runeSum(h);
  if (!s || !s.n) { if (h.rnCs) h.rnCs = 0; return; }
  const moved = h.dash > 0 || h.rnPx === undefined ? 0 : Math.hypot(h.x - h.rnPx, h.y - h.rnPy);   // 걸어서 — 대시는 빼고
  h.rnPx = h.x; h.rnPy = h.y;
  let crowd;
  if (s.inter.crowdGuard && (h.rnCrowdT = (h.rnCrowdT || 0) - dt) <= 0) { h.rnCrowdT = 0.25; crowd = nearMobs(g, h.map, h.x, h.y, s.inter.crowdGuard.r).length; }
  runeTick(h, g.t, moved, crowd);
}
// 룬 창 — 끼기 · 빼기 · 강화 · 다시 뽑기 · 버리기(rune.js runeInput)
export function rpgRune(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !h.bag) return false;
  if (inDuel(h) || isPvp(h.map)) return void sys(g, pi, "결투 중에는 룬을 바꿀 수 없습니다.");
  const wasFull = h.hp >= h.max;
  const r = runeInput(h, req);
  if (r.msg) sys(g, pi, `${r.msg}.`);
  if (!r.ok) return false;
  refreshHp(h, false);
  if (wasFull) h.hp = h.max;
  if (r.up) fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "룬 강화", color: "#ffe08a", t: 0.8, life: 0.8, snd: "build", who: pi });
  return true;
}

/* ── 산 스킬 — 숫자키로 쓴다 (방장만 판정) ─────────────────────────
   액티브 스킬만. 위력 · 대기 시간은 shopData.js 의 SKILLS[].use. 대기 시간은 h.scd[스킬id] 에 남는다. */
export const ACTIVE_SKILLS = SHOP_SKILLS.filter((s) => s.use).sort((a, b) => a.use.key - b.use.key);
const skillStatMul = (h, k) => (k === "str" ? physMul(h) : k === "int" ? magMul(h) : heroDmgMul(h));
export function rpgUseSkill(g, pi, id) { return skillInput(g, pi, `scd.${id}`, () => shopSkill(g, pi, id)); }
function shopSkill(g, pi, id) {
  const h = g.heroes[pi];
  const s = ACTIVE_SKILLS.find((q) => q.id === id);
  if (!h || !s || !h.loaded || h.down > 0 || ccLocked(h)) return;
  const lv = (h.bag && h.bag.s[id]) || 0;
  const map = h.map;
  if (!lv) return say(g, map, h.x, h.y - 90, `${s.name} — 스킬 상점에서 배워야 합니다`, "#d9c9a6");
  if (!skillEquipped(h.bag, id)) return say(g, map, h.x, h.y - 90, `${s.name} — 가방 스킬 칸에 넣어야 씁니다`, "#d9c9a6");
  h.scd = h.scd || {};
  if (h.scd[id] > 0) return say(g, map, h.x, h.y - 90, `${s.name} ${Math.ceil(h.scd[id])}초`, "#f0dcb4");
  const u = s.use;
  const i = Math.min(lv, (u.mul || u.heal || u.cut || u.amt || s.gold).length) - 1;
  if (isPvp(map)&&id==="aid")return say(g,map,h.x,h.y-90,"결투장에서는 응급 처치를 쓸 수 없습니다","#d9c9a6");
  if (u.heal) {                                    // 응급 처치 — 어디서나 쓸 수 있다
    if (h.hp >= h.max) return say(g, map, h.x, h.y - 90, "체력이 이미 가득 찼습니다", "#d9c9a6");
    const before = h.hp;
    h.hp = Math.min(h.max, h.hp + duelHealing(h, h.max * u.heal[i]));
    fx(g, map, { kind: "heal", x: h.x, y: h.y - 56, text: `+${Math.round(h.hp - before)}`, t: 0.9, life: 0.9, snd: "bless", who: pi });
    fx(g, map, { kind: "sk_px_aid", x: h.x, y: h.y + 2, t: 0.9, life: 0.9 });   // 발밑에 피는 꽃(skillPxArt.js)
  } else {
    if (MAPS[map].safe) return say(g, map, h.x, h.y - 90, MAPS[map].story ? "이곳에서는 쓸 수 없다" : MAPS[map].village ? "마을에서는 쓸 수 없다" : "광장에서는 쓸 수 없다", "#d9c9a6");
    const dmg = u.mul ? SKILL_USE.base * skillStatMul(h, u.dmg) * u.mul[i] : 0;
    const pvp = isPvp(map);
    if (pvp && h.dph !== 2) return say(g, map, h.x, h.y - 90, "곧 시작합니다", "#d9c9a6");
    const cast = newCast(h);                      // 결투 스킬 피해 한도
    cast.sid = id;                                // 스킬 이름 — 검투사 연계 참격 · 마도사 원소 공명 · 소환술사 정령 협동 공격이 본다
    if (s.fam === "job") cast.job = 1;             // 직업 스킬 — 암흑검 파괴의 낙인
    const strike = (m) => (isHeroT(m) ? hitFoe(g, h, m, dmg, false, false, u.crit) : hitMob(g, pi, m, dmg, true, u.crit));
    if (u.kind) jobSkill(g, h, u, i, dmg);         // 직업 스킬(skillData.js)
    else if (u.radius) {                           // 둘레를 모두
      const list = foesNear(g, h, h.x, h.y, u.radius * skArea(h));
      list.forEach(strike);                        // 닿는 것이 없어도 쓴다
      fx(g, map, { kind: "sk_px_burst", x: h.x, y: h.y - 8, r: u.radius, color: "#c9b6f0", t: 0.7, life: 0.7, snd: "boom" });   // 고리는 예전 크기 그대로
    } else if (u.lunge) {                          // 직업 돌진 베기 — 가장 가까운 적 앞까지 돌진해 찌른다
      const L = u.lunge;
      const [m] = foesNear(g, h, h.x, h.y, acFar(h, L.reach), 1);
      const x0 = h.x, y0 = h.y;
      if (!m) {                                    // 아무도 없으면 겨눈 쪽으로 끝까지 돌진한다
        const [tx, ty] = aimAt(h, acFar(h, L.reach));
        lungeTo(h, { x: tx, y: ty, rad: -2 * LUNGE_GAP }, L.time);
        fx(g, map, { kind: "sk_px_rush", x: x0, y: y0 - 30, x0, y0: y0 - 30, x1: tx, y1: ty - 30, t: 0.3, life: 0.3, snd: "slash" });   // 돌진하는 쪽으로 돌려 그린다
      } else {
      lungeTo(h, m, L.time);
      fx(g, map, { kind: "sk_px_rush", x: x0, y: y0 - 30, x0, y0: y0 - 30, x1: m.x, y1: m.y - 30, t: 0.3, life: 0.3, snd: "slash" });
      // 닿는 순간에 찌른다 — 그사이 상대가 쓰러졌거나 맵을 떠났으면 빗나간다
      const hit = { t: L.time, pi, x: m.x, y: m.y, map, splash: u.splash || 0, full: u.splash ? 1 : 0, skill: true, sure: !!u.crit, cast };   // 돌진 베기는 닿은 자리 둘레를 모두
      if (u.splash) laterFor(h, g, L.time, () => fx(g, map, { kind: "sk_px_spin", x: h.x, y: h.y - 8, r: u.splash, color: elemOf(h).light, dir: h.dir, t: 0.5, life: 0.5, snd: "boom" }));
      g.hits.push(isHeroT(m) ? { ...hit, hid: m.pi, dmg } : { ...hit, mid: m.id, dmg });
      }
    } else {                                       // 가장 가까운 하나
      const reach = u.reach ? acFar(h, u.reach) : jobReach(h, SKILL_USE.reach);
      const [m] = foesNear(g, h, h.x, h.y, reach, 1);
      // 아무도 없으면 겨눈 쪽 사거리 끝을 친다(맞는 것은 없다)
      const [bx, by] = m ? [m.x, m.y] : aimAt(h, Math.min(reach, 140));
      if (m) { h.dir = m.x < h.x ? -1 : 1; strike(m); }
      fx(g, map, { kind: u.crit ? "sk_px_pierce" : "sk_px_smash", x: bx, y: by, dir: h.dir, t: 0.4, life: 0.4, snd: "crit" });
    }
    h.swing = 0.35;
  }
  h.scd[id] = acSkillCd(h, u.cd) * worldVoidCd(h);   // 강화 카드 — 스킬 재사용 대기. 룬 · 물약 감소는 trimCds
  runeSkillUsed(g, h);
  fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: s.name, color: "#ffd873", t: 0.8, life: 0.8, who: pi });
}

/* ── 직업 스킬 · 전설 무기 스킬 (방장만 판정) ─────────────────────────
   수치는 skillData.js. 무기 · 스킬 상태는 h.ws(불똥 · 별빛 · 분노 · 수호 에너지 · 반격 · 무기 스킬 대기),
   직업 버프는 h.jb(철벽 · 마나 보호막) — 둘 다 스냅샷 줄 46 으로 손님에게 간다(그림 · 걷기 속도) */
const WS = WEAPON_SKILLS;
const later = (g, t, fn, cast) => (g.later || (g.later = [])).push({ t, fn, by: fxBy, cast });   // cast — 이 예약이 이어받을 시전(강화 카드가 시전이 끝났는지 본다)
// 소유자가 바뀌면 예약을 버린다. 중첩 예약도 원래 시전을 이어받는다.
const laterFor = (h, g, t, fn) => {
  const cast = h.cast, owner = h.who;
  later(g, t, () => {
    if (g.heroes[h.pi] !== h || h.who !== owner) return;
    const previous = setFxBy(h.pi);
    try { return withCast(h, cast, fn); } finally { setFxBy(previous); }
  }, cast);
};
function tickLater(g, dt) {
  if (!g.later || !g.later.length) return;
  const due = [];
  g.later = g.later.filter((q) => { q.t -= dt; if (q.t > 0) return true; due.push(q); return false; });
  due.forEach((q) => { const prev = setFxBy(q.by ?? -1); try { q.fn(); } finally { setFxBy(prev); } });
}
export const wsOf = (h) => h.ws || (h.ws = { emb: 0, star: 0, wcd: 0, cmb: null, zap: 0, zapT: 0, zapKey: "", zapWin: 0,
  mark: 0, markT: 0, aim: 0, aimWalk: 0, dashT: 0, dashUsed: 0, emT: 0, riftT: 0, fyT: 0 });
const jbOf = (h) => h.jb || (h.jb = { iron: 0, ironCut: 0, sh: 0, shT: 0 });
// 결투에서 맞은 사람의 군중 제어 — 경직 · 띄움 · 속박(걷지 못함) · 둔화 · 낙인(암흑검) · 잔영(그림자 활 추가 화살을 이미 받았나)
const ccOf = (h) => h.cc || (h.cc = { stun: 0, air: 0, root: 0, slow: 0, slowAmt: 0, brand: 0, chase: 0, fear: 0 });   // fear — 공포(스킬을 못 쓴다, 레비아탄 종말의 해일)
// 걷지도 치지도 못한다(경직 · 띄움) · 걷지 못한다(속박까지)
export const ccLocked = (h) => !!(h && h.cc && (h.cc.stun > 0 || h.cc.air > 0));
export const ccRooted = (h) => !!(h && h.cc && (h.cc.stun > 0 || h.cc.air > 0 || h.cc.root > 0));
// 무기가 피해에 곱하는 몫 — 별자리 활 조준 단계
function wpnMul(h) {
  const w = h && h.ws;
  if (!w || heldSpecial(h) !== "star_bow") return 1;
  return 1 + (w.aim || 0) * WS.star_bow.passive.per;
}
const focKey = (m, foe) => (foe ? `h${foe.pi}` : m ? `m${m.id}` : "");
// 노릴 것 — 결투장이면 상대, 아니면 몹
function foesNear(g, h, x, y, r, n) {
  if (isPvp(h.map)) return nearFoes(g, h, x, y, r);
  const mobs = nearMobs(g, h.map, x, y, r, n).filter(m => (!m.rq || (m.own === h.pi && m.rqOwner === h.who)) && (!m.eq || m.own === h.pi) && (!m.kq || m.own === h.pi) && (!m.dq || m.own === h.pi) && (!m.sx || m.own === h.pi) && (!m.rt || m.own === h.pi));
  const foes = fieldFoes(g, h, x, y, r);              // 사냥터 PvP — PvP 를 켠 사람도 함께 노린다
  if (!foes.length) return mobs;
  return [...mobs, ...foes].sort((a, b) => dist(x, y, a.x, a.y) - dist(x, y, b.x, b.y)).slice(0, n);
}
const strikeAny = (g, h, o, dmg, dot) => (isHeroT(o) ? hitFoe(g, h, o, dmg, false, dot) : hitMob(g, h.pi, o, dmg, !dot, false, dot ? "z" : dot));   // "z" — 스킬의 지속 공격(장판 · 독 안개). 화상 · 중독 틱과 구분한다(강화 카드)
// 겨눌 방향 — reach 안에 노릴 것이 있으면 그쪽, 없으면 누르고 있는 쪽. 땅 비율을 뺀 단위 벡터
function aimTo(g, h, reach) {
  if (h.inputAim) return faceDir(h);             // 직접 겨눈 논타겟 스킬은 가까운 적에게 방향을 빼앗기지 않는다.
  const [o] = foesNear(g, h, h.x, h.y, reach, 1);
  if (o) {
    const dx = o.x - h.x, dy = (o.y - h.y) / RPG.squash, d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dx) > 1) h.dir = dx < 0 ? -1 : 1;
    return [dx / d, dy / d];
  }
  const a = aimDir(h);
  if (a[0]) h.dir = a[0] < 0 ? -1 : 1;
  return a;
}
// 한 줄 — 내 자리에서 [ax, ay] 쪽으로 len 길이, width 폭 안
function lineFoes(g, h, ax, ay, len, width) {
  return foesNear(g, h, h.x, h.y, len + 40).filter((o) => {
    const dx = o.x - h.x, dy = (o.y - h.y) / RPG.squash;
    const along = dx * ax + dy * ay, side = Math.abs(dx * ay - dy * ax);
    return along >= -20 && along <= len && side <= width + (o.rad || 16) * 0.5;
  });
}
// 한 줄 — (x, y) 에서 [ax, ay] 쪽으로(적룡 지팡이 광선처럼 내 자리가 아닌 곳에서 나갈 때)
function lineFrom(g, h, x, y, ax, ay, len, width) {
  return foesNear(g, h, x, y, len + 40).filter((o) => {
    const dx = o.x - x, dy = (o.y - y) / RPG.squash;
    const along = dx * ax + dy * ay, side = Math.abs(dx * ay - dy * ax);
    return along >= -20 && along <= len && side <= width + (o.rad || 16) * 0.5;
  });
}
const lineEnd = (h, ax, ay, len) => [h.x + ax * len, h.y + ay * len * RPG.squash];
// 스킬 기본 피해 — 직업의 공격 스탯을 따른다
const skillBase = (h) => SKILL_USE.base * heroDmgMul(h);

// 후퇴 사격이 물러날 자리 — 손님 화면도 같은 셈으로 먼저 그린다(predictLunge)
function leapSpot(g, h, u) {
  const [o] = foesNear(g, h, h.x, h.y, jobReach(h, 1.5), 1);
  let ax, ay;
  if (o) { const dx = h.x - o.x, dy = (h.y - o.y) / RPG.squash, d = Math.hypot(dx, dy) || 1; ax = dx / d; ay = dy / d; }
  else { const a = aimDir(h); ax = -a[0]; ay = -a[1]; }
  return { x: h.x + ax * u.back, y: h.y + ay * u.back * RPG.squash, rad: -2 * LUNGE_GAP };
}

// 평타 사거리로 셈하는 직업 스킬의 사거리 — 강화 카드는 평타 사거리(003 · 173) 대신 스킬 사거리(104)를 듣는다
const jobReach = (h, k) => acFar(h, (heroRange(h) / acRangeMul(h)) * k);
function jobSkill(g, h, u, i, dmg) {
  u = acFarOf(h, u);
  const map = h.map, pi = h.pi, el = elemOf(h), hy = h.y - 34;
  const pvp = isPvp(map);
  if (u.kind === "line") {                        // 대지 가르기 · 관통 화살 — 앞으로 한 줄
    const [ax, ay] = aimTo(g, h, u.len);
    const hits = skLine(g, h, ax, ay, u.len, u.width);
    hits.forEach((o) => strikeAny(g, h, o, dmg));
    if (u.arrow) advAimShot(advEngine, g, h, hits);   // 명사수 시험 — 관통 화살은 비타겟팅
    const [x1, y1] = lineEnd(h, ax, ay, u.len);
    // 연출은 pixelfx 시트(skillPxArt.js) — 관통 화살은 날아가는 화살 + 맞은 자리 불꽃, 대지 가르기는 한 줄로 갈라지는 땅
    if (u.arrow) {
      fx(g, map, { kind: "sk_px_arrow", x: h.x, y: hy, x0: h.x, y0: hy, x1, y1: y1 - 34, t: 0.22, life: 0.22, snd: "shot" });
      hits.forEach((o) => fx(g, map, { kind: "sk_px_spark", x: o.x, y: o.y, dir: h.dir, t: 0.3, life: 0.3 }));
    } else {
      fx(g, map, { kind: "sk_px_cleave", x: (h.x + x1) / 2, y: (h.y + y1) / 2, x0: h.x, y0: h.y, x1, y1, t: 0.55, life: 0.55, snd: "boom" });
    }
  } else if (u.kind === "volley") {               // 연사 — 한 대상에게 잇달아
    const [o] = foesNear(g, h, h.x, h.y, jobReach(h, 1.4), 1);
    const [tx, ty] = o ? [o.x, o.y] : aimAt(h, jobReach(h, 1));
    if (o) h.dir = o.x < h.x ? -1 : 1;
    for (let k = 0; k < u.n; k++) {
      laterFor(h, g, k * u.gap, () => {
        if (h.map !== map || h.down > 0) return;
        const alive = !!o && (isHeroT(o) ? o.down <= 0 : !o.dead) && o.map === map;
        const x1 = alive ? o.x : tx, y1 = alive ? o.y : ty;
        fx(g, map, { kind: "sk_px_arrow", x: h.x, y: h.y - 34, x0: h.x, y0: h.y - 34, x1, y1: y1 - 10, t: 0.18, life: 0.18, snd: "shot" });
        if (!alive) return;
        laterFor(h, g, 0.18, () => fx(g, map, { kind: "sk_px_spark", x: x1, y: y1, dir: h.dir, t: 0.3, life: 0.3 }));
        g.hits.push(isHeroT(o) ? { t: 0.18, pi, hid: o.pi, x: o.x, y: o.y, map, dmg, splash: 0, skill: true, cast: h.cast }
          : { t: 0.18, pi, mid: o.id, x: o.x, y: o.y, map, dmg, splash: 0, skill: true, cast: h.cast });
      });
    }
  } else if (u.kind === "leap") {                 // 후퇴 사격 — 뒤로 물러나며 쏜다
    const x0 = h.x, y0 = h.y;
    lungeTo(h, leapSpot(g, h, u), u.time);
    advLeap(advEngine, g, h);                     // 총사 기동 사격
    fx(g, map, { kind: "sk_px_spark_ice", x: x0, y: y0, dir: -h.dir, t: 0.3, life: 0.3, snd: "slash" });   // 물러나는 자리에 서리 불꽃
    laterFor(h, g, u.time, () => {
      if (h.map !== map || h.down > 0) return;
      const [o] = foesNear(g, h, h.x, h.y, jobReach(h, 1.5), 1);
      if (!o) return;
      h.dir = o.x < h.x ? -1 : 1;
      fx(g, map, { kind: "sk_px_arrow_ice", x: h.x, y: h.y - 34, x0: h.x, y0: h.y - 34, x1: o.x, y1: o.y - 10, t: 0.2, life: 0.2, snd: "shot" });
      const ox = o.x, oy = o.y;
      laterFor(h, g, 0.2, () => fx(g, map, { kind: "sk_px_spark_ice", x: ox, y: oy, dir: h.dir, t: 0.3, life: 0.3 }));
      g.hits.push(isHeroT(o) ? { t: 0.2, pi, hid: o.pi, x: o.x, y: o.y, map, dmg, splash: 0, skill: true, cast: h.cast }
        : { t: 0.2, pi, mid: o.id, x: o.x, y: o.y, map, dmg, splash: 0, skill: true, cast: h.cast, slow: u.slow });
    });
  } else if (u.kind === "orb") {                  // 원소 구체 — 큰 구슬 · 맞은 자리 둘레를 모두
    const reach = jobReach(h, 1.4);
    const [o] = foesNear(g, h, h.x, h.y, reach, 1);
    const [tx, ty] = o ? [o.x, o.y] : aimAt(h, reach);
    if (o) h.dir = o.x < h.x ? -1 : 1;
    const fly = 0.32;
    fx(g, map, { kind: "sk_px_orb", x: h.x, y: hy, x0: h.x + h.dir * 14, y0: hy, x1: tx, y1: ty - 10, el: el.id, t: fly, life: fly, snd: "orb" });
    laterFor(h, g, fly, () => fx(g, map, { kind: "sk_px_boom", x: tx, y: ty - 6, r: u.splash, color: el.light, el: el.id, t: 0.5, life: 0.5, snd: "boom" }));   // 고리는 예전 크기 그대로
    const cast = h.cast;                          // 닿을 때 이 스킬로 친다(landHit)
    g.hits.push(o
      ? (isHeroT(o) ? { t: fly, pi, hid: o.pi, x: tx, y: ty, map, dmg, splash: isPvp(map) ? 0 : u.splash, full: 1, skill: true, cast }
        : { t: fly, pi, mid: o.id, x: tx, y: ty, map, dmg, splash: u.splash, full: 1, skill: true, cast })
      : { t: fly, pi, mid: -1, x: tx, y: ty, map, dmg, splash: pvp ? 0 : u.splash, full: 1, skill: true, cast });
  } else if (u.kind === "chain") {                // 연쇄 번개 — 옮겨 갈 때마다 약해진다
    const reach = jobReach(h, 1.3);
    let [cur] = foesNear(g, h, h.x, h.y, reach, 1);
    let px = h.x, py = h.y - 34, d = dmg;
    const done = new Set();
    if (!cur) {
      const [tx, ty] = aimAt(h, reach);
      fx(g, map, { kind: "sk_px_chain", x: tx, y: ty - 10, x0: px, y0: py, x1: tx, y1: ty - 10, t: 0.3, life: 0.3, snd: "zap" });
    }
    for (let k = 0; k < u.jumps && cur; k++) {
      done.add(cur);
      fx(g, map, { kind: "sk_px_chain", x: cur.x, y: cur.y - 10, x0: px, y0: py, x1: cur.x, y1: cur.y - 10, t: 0.3, life: 0.3, snd: k ? undefined : "zap" });
      strikeAny(g, h, cur, d);
      px = cur.x; py = cur.y - 10; d *= u.fall;
      cur = pvp ? null : nearMobs(g, map, cur.x, cur.y, u.hop).find((q) => !done.has(q));
    }
  } else if (u.kind === "guard") {                // 철벽
    const jb = jbOf(h);
    jb.iron = u.dur; jb.ironCut = u.cut[i];
    fx(g, map, { kind: "sk_px_iron", x: h.x, y: h.y + 2, r: 70, t: 0.7, life: 0.7, snd: "bless" });
  } else if (u.kind === "empower") {
    const C=COMBAT_RULES.circle;
    g.powerCircles=(g.powerCircles||[]).filter(c=>c.by!==pi);
    g.powerCircles.push({by:pi,owner:h.who,map:h.map,x:h.x,y:h.y,r:C.radius,t:C.duration*acZoneDur(h)});
    refreshPowerCircles(g);
    fx(g,map,{kind:'sk_px_circle',x:h.x,y:h.y,r:C.radius,color:'#b9d3f1',t:.9,life:.9,snd:'bless'});   // 고리는 마법진 반지름 그대로
  } else if (u.kind === "shield") {               // 마나 보호막
    const jb = jbOf(h);
    jb.sh = Math.round(duelShield(h, h.max * u.amt[i])); jb.shT = u.dur * acShieldDur(h);
    fx(g, map, { kind: "sigil", x: h.x, y: h.y - 4, r: 70, color: "#a9c8f5", t: 0.7, life: 0.7, snd: "bless" });
  }
}

/* ── 군중 제어 — c = { stun, air, bind, slow, slowAmt, kb: [ax, ay, 거리] } ─────────────
   몹: 보스는 띄움을 짧은 경직(BOSS_CC)으로 받고 밀리지 않는다 · 허수아비는 밀리지 않는다.
   사람(결투): h.cc — 스냅샷 줄 46 으로 손님에게 가서 손님 화면도 같이 멈춘다(rpgWalk) */
const KB_TIME = 0.2;                              // 밀려나는 데 드는 시간
const BOSS_CC = 0.3;
function ccMob(m, c) {
  if (!m || m.dead) return;
  if (c.stun) m.stun = Math.max(m.stun, c.stun);
  if (c.bind) { const t = m.boss ? c.bind * 0.5 : c.bind; m.stun = Math.max(m.stun, t); m.bind = Math.max(m.bind || 0, t); }
  if (c.air) {
    if (m.boss) m.stun = Math.max(m.stun, BOSS_CC);
    else { m.air = Math.max(m.air || 0, c.air); m.stun = Math.max(m.stun, c.air); }
  }
  if (c.slow) m.slow = Math.max(m.slow, c.slow);
  if (c.ps && !m.boss) {                          // 비율 둔화 [시간, 몫] — 걷는 빠르기를 (1 − 몫)으로(레비아탄 슬로우, 12월 5일)
    m.psA = m.ps > 0 ? Math.max(m.psA || 0, c.ps[1]) : c.ps[1];
    m.ps = Math.max(m.ps || 0, c.ps[0]);
  }
  if (c.fear && !m.boss) m.fear = Math.max(m.fear || 0, c.fear);   // 공포 — 기술(돌진 · 내려찍기 · 고유 기술)을 시작하지 못한다
  if (c.kb && !m.boss && m.type !== "dummy") {
    const [ax, ay, d] = c.kb;
    m.kbx = (ax * d) / KB_TIME; m.kby = (ay * d) / KB_TIME; m.kbT = KB_TIME;
    m.stun = Math.max(m.stun, KB_TIME);
  }
}
function ccHero(o, c) {
  if (!o || o.clone || o.down > 0 || HOLD.has(o.map)) return;
  if (o.ac) c = acCc(o, c);                       // 심연의 탑 강화 카드 — 둔화 · 기절 · 밀치기 저항
  const q = ccOf(o);
  if (c.stun) q.stun = Math.max(q.stun, c.stun);
  if (c.air) q.air = Math.max(q.air, c.air);
  if (c.bind) q.root = Math.max(q.root, c.bind);
  if (c.slow) { q.slow = Math.max(q.slow, c.slow); q.slowAmt = Math.max(q.slowAmt || 0, c.slowAmt || 0.3); }
  if (c.fear) q.fear = Math.max(q.fear || 0, c.fear);
  if (c.kb) {                                     // 대쉬와 같은 걸음으로 밀려난다(맞지 않는 시간은 없다)
    const [ax, ay, d] = c.kb;
    o.dvx = (ax * d) / KB_TIME; o.dvy = (ay * d) / KB_TIME; o.dash = KB_TIME;
    q.stun = Math.max(q.stun, KB_TIME);
  }
}
const ccAny = (g, h, o, c) => (isHeroT(o) ? ccHero(o, c) : ccMob(o, h && h.ac && o ? acMobCc(g, h, o, c) : c));   // 강화 카드 — 내가 거는 기절 · 둔화 시간
// 걸려 있나 — 경직 · 띄움 · 속박 · 얼음
const ccOn = (o) => !!o && (o.cc ? o.cc.stun > 0 || o.cc.air > 0 || o.cc.root > 0 : o.stun > 0 || o.air > 0 || o.bind > 0 || o.freeze > 0);
const branded = (o) => !!o && (o.cc ? o.cc.brand > 0 : o.brand > 0);
const unbrand = (o) => { if (o.cc) o.cc.brand = 0; else o.brand = 0; };
// 분신은 아직 살아 있고 주인을 칠 수 있을 때만
const aliveFoe = (g,h,o,map)=>!!o&&o.map===map&&(o.clone?legionOf(g.heroes[o.own]).includes(o)&&aliveFoe(g,h,g.heroes[o.own],map)&&(isPvp(map)||(fieldPvpOn(h)&&fieldPvpOn(g.heroes[o.own]))):isHeroT(o)?o.down<=0&&(!isPvp(map)||duelOpponents(g,h).includes(o)):!o.dead);
// 내 자리에서 o 쪽 — 땅 비율을 뺀 단위 벡터(밀어낼 때)
const awayFrom = (h, o, ax, ay) => {
  const dx = o.x - h.x, dy = (o.y - h.y) / RPG.squash, d = Math.hypot(dx, dy);
  return d > 1 ? [dx / d, dy / d] : [ax, ay];
};
function tickCc(h, dt) {
  const q = h.cc;
  if (!q) return;
  q.stun = Math.max(0, q.stun - dt); q.air = Math.max(0, q.air - dt); q.root = Math.max(0, q.root - dt);
  q.slow = Math.max(0, q.slow - dt); q.brand = Math.max(0, q.brand - dt); q.fear = Math.max(0, (q.fear || 0) - dt);
  if (q.slow <= 0) q.slowAmt = 0;
  if (q.stun <= 0 && q.air <= 0 && q.root <= 0) q.chase = 0;
}

// 바라보는 쪽 — 누르고 있는 방향, 없으면 좌우로 바라보는 쪽("앞으로 쏜다"는 모두 이쪽이다)
function faceDir(h) {
  const a = h.inputAim || aimDir(h);
  if (a[0]) h.dir = a[0] < 0 ? -1 : 1;
  return a;
}
// 부채꼴 — 내 자리에서 [ax, ay] 쪽 반각 half 안 · r 안(아주 가까우면 방향과 상관없이)
function arcFoes(g, h, ax, ay, r, half) {
  const c = Math.cos(half);
  return foesNear(g, h, h.x, h.y, r).filter((o) => {
    const dx = o.x - h.x, dy = (o.y - h.y) / RPG.squash, d = Math.hypot(dx, dy);
    return d < 36 || (dx * ax + dy * ay) / d >= c;
  });
}
// 스킬이 치는 범위 — 스킬 범위 능력치(룬 · 강화 카드)만큼 넓다. n 을 주는 것은 겨눌 적 찾기, noProc 안은 패시브 폭발이라 그대로
const skK = (h) => (procOff === 0 ? skArea(h) : 1);
const skNear = (g, h, x, y, r, n) => foesNear(g, h, x, y, n === undefined ? r * skK(h) : r, n);
const skLine = (g, h, ax, ay, len, width) => lineFoes(g, h, ax, ay, len, width * skK(h));
const skFrom = (g, h, x, y, ax, ay, len, width) => lineFrom(g, h, x, y, ax, ay, len, width * skK(h));
const skArc = (g, h, ax, ay, r, half) => arcFoes(g, h, ax, ay, r * skK(h), half);
const angOf = (ax, ay) => Math.atan2(ay * RPG.squash, ax);

/* 날아가는 것 — 겨눈 쪽으로 곧게 날아가 처음 닿은 적에게 맞는다(피할 수 있다). 방장만 판정한다.
   그림은 sk_missile 하나를 끝까지 그리고, 맞으면 "cut" 으로 지운다 */
let fidN = 0;
const cutFx = (g, map, fid) => fx(g, map, { kind: "cut", ref: fid, x: 0, y: 0, t: 0.05, life: 0.05 });
function missile(g, h, o) {
  o = { ...o, v: o.v / flyMul(h) };               // 룬 · 강화 카드 — 투사체 속도
  const fid = `${h.pi}.${++fidN}`;
  const x = h.x + o.ax * 20, y = h.y + o.ay * 20 * RPG.squash;
  const x1 = x + o.ax * o.range, y1 = y + o.ay * o.range * RPG.squash, life = o.range / o.v;
  fx(g, h.map, { kind: "sk_missile", style: o.style, x, y: y - 34, x0: x, y0: y - 34, x1, y1: y1 - 34, fid, t: life, life, snd: o.snd });
  (g.missiles || (g.missiles = [])).push({ pi: h.pi, who: h.who, map: h.map, x, y, ax: o.ax, ay: o.ay, v: o.v, left: o.range, r: o.r,
    hit: o.hit, miss: o.miss, cast: h.cast, fid });
}
function tickMissiles(g, dt) {
  if (!g.missiles || !g.missiles.length) return;
  const list = g.missiles;
  g.missiles = [];
  const keep = list.filter((s) => {
    setFxBy(s.pi);
    const h = g.heroes[s.pi];
    if (!h || h.who !== s.who || h.map !== s.map || h.down > 0) { cutFx(g, s.map, s.fid); return false; }
    if (HOLD.has(s.map)) return true;             // 탑 카드 단계 — 멈춤
    let go = Math.min(s.left, s.v * dt);
    while (go > 0) {
      const step = Math.min(go, 30);
      s.x += s.ax * step; s.y += s.ay * step * RPG.squash; s.left -= step; go -= step;
      if (soloWall(MAPS[s.map], s.x, s.y, dist)) { cutFx(g, s.map, s.fid); if (s.miss) withCast(h, s.cast, () => s.miss(s.x, s.y)); return false; }   // 솔로 아레나 — 장애물에 막힌다
      const [o] = foesNear(g, h, s.x, s.y, s.r, 1);
      if (o) { cutFx(g, s.map, s.fid); withCast(h, s.cast, () => s.hit(o, s.x, s.y)); return false; }
    }
    if (s.left <= 0) { if (s.miss) withCast(h, s.cast, () => s.miss(s.x, s.y)); return false; }
    return true;
  });
  g.missiles = keep.concat(g.missiles);           // 맞은 뒤 새로 쏜 것(이어지는 화살)도 남긴다
}

/* 은하 지팡이 균열 — 맞은 자리(차원 균열)나 빗나간 끝자리(차원 붕괴)에 남고, 시간이 다 되면 폭발한다.
   그림 sk_rift 가 자리와 폭발 예고(마지막 0.6초 고리)를 보여 준다 */
function addRift(g, h, x, y, life) {
  const fid = `r${h.pi}.${++fidN}`;
  (g.rifts || (g.rifts = [])).push({ pi: h.pi, who: h.who, map: h.map, x, y, t: life, fid, cast: h.cast });
  fx(g, h.map, { kind: "sk_rift", x, y, r: WS.galaxy_staff.passive.r, fid, t: life, life });
}
const myRifts = (g, h) => (g.rifts || []).filter((r) => r.pi === h.pi && r.who === h.who && r.map === h.map);
function tickRifts(g, dt) {
  if (!g.rifts || !g.rifts.length) return;
  const due = [];
  g.rifts = g.rifts.filter((r) => { r.t -= dt; if (r.t > 0) return true; due.push(r); return false; });
  due.forEach((r) => { setFxBy(r.pi); riftBoom(g, r); });
  setFxBy(-1);
}
function riftBoom(g, r) {
  const h = g.heroes[r.pi], P = WS.galaxy_staff.passive;
  if (!h || h.who !== r.who || h.map !== r.map) return;
  withCast(h, r.cast, () => noProc(() => foesNear(g, h, r.x, r.y, P.r).forEach((o) => strikeAny(g, h, o, SKILL_USE.base * magMul(h) * P.mul))));
  fx(g, r.map, { kind: "nova", x: r.x, y: r.y - 6, r: P.r, color: "#b9a6ff", n: 14, t: 0.5, life: 0.5, snd: "boom" });
}
// 패시브가 낳은 피해(폭발 · 추가 화살)는 다시 패시브를 부르지 않는다
let procOff = 0;
function noProc(fn) { procOff++; try { fn(); } finally { procOff--; } }

// 스냅샷 줄 46 — [무기 스킬 대기, 불똥, 별빛, 연계 단계+1(0 이면 없음), 연계 남은 초, 연계 지난 초, 철벽 남은 초, 보호막 양, 보호막 남은 초,
//   전류, 표식, 조준, 경직, 띄움, 속박, 둔화, 둔화 몫, 낙인]
function packSkillState(h) {
  const w = h.ws, jb = h.jb, q = h.cc;
  if (!w && !jb && !q) return 0;
  const c = w && w.cmb;
  return [w ? r1(w.wcd) : 0, w ? w.emb : 0, w ? w.star : 0, c ? c.st + 1 : 0, c ? r1(c.t) : 0, c ? r1(c.el) : 0,
    jb ? r1(jb.iron) : 0, jb ? Math.round(jb.sh) : 0, jb ? r1(jb.shT) : 0,
    w ? w.zap || 0 : 0, w ? w.mark || 0 : 0, w ? w.aim || 0 : 0,
    q ? r1(q.stun) : 0, q ? r1(q.air) : 0, q ? r1(q.root) : 0, q ? r1(q.slow) : 0, q ? q.slowAmt || 0 : 0, q ? r1(q.brand) : 0, w?.world || null, w?.storm ? structuredClone(w.storm) : null, c?.cast ? structuredClone(c.cast) : null, w?.zapCast ? structuredClone(w.zapCast) : null, w?.void ? structuredClone(w.void) : null, w?.blood ? structuredClone(w.blood) : null, w?.xmas ? structuredClone(w.xmas) : null];
}
function applySkillState(h, a) {
  a = restoreCasts(structuredClone(a));           // 같은 시전의 직격·독·표식·지연탄은 복원 뒤에도 한도를 공유한다
  const v = a.slice(0, 18).map((x) => Number(x) || 0);
  wsOf(h).world = a[18] || null;
  wsOf(h).storm = a[19] || null;
  wsOf(h).void = a[22] || null;                   // 공허 무기(11월 4일) — 줄 끝에만 더했다
  wsOf(h).blood = a[23] || null;
  wsOf(h).xmas = a[24] || null;                   // 크리스마스 무기(12월 13일) — 줄 끝에만 더했다                  // 크림슨 레퀴엠(11월 13일) — 혈흔 · 혈계 추격 진행. 줄 끝에만 더했다
  const w = wsOf(h), jb = jbOf(h);
  let cst, ct, cel;
  [w.wcd, w.emb, w.star, cst, ct, cel, jb.iron, jb.sh, jb.shT, w.zap, w.mark, w.aim] = v;
  w.cmb = cst ? { sp: heldSpecial(h), st: cst - 1, t: ct, el: cel, cast: a[20] || { ...makeCast(), weapon: true, sid: "wpn" } } : null;
  w.zapCast = a[21] || null;
  if (v.slice(12, 18).some((x) => x > 0) || h.cc) {
    const q = ccOf(h);
    [q.stun, q.air, q.root, q.slow, q.slowAmt, q.brand] = v.slice(12, 18);
  }
}
/* 받는 피해 — 철벽이 줄이고, 마나 보호막 · 성역 보호막이 막는다. 신성검 반격 자세면 막고 벤다 */
const holyStance = (h) => h.ws?.cmb?.sp === "holy" && h.ws.cmb.st === 1 && heldSpecial(h) === "holy";
function skillTake(g, h, dmg, source, pierce) {
  const jb = h.jb, base = classCut(h, advOf(h)?.id, damageKind(source));   // 검사 기본 방어력 · 기사 기본 감소 · 저항력
  dmg *= 1 - advTakeCut(h, jb && jb.iron > 0 ? jb.ironCut : 0, base);   // 직업 철벽 + 기사 철벽 방어 · 불굴의 의지 · 파티 보호(전직 감소가 있으면 합쳐 70% 까지)
  if (holyStance(h)) { holyCounter(g, h); return 0; }
  if (jb && jb.sh > 0) {
    const a = shieldAbsorption(jb.sh,dmg,pierce);
    jb.sh -= a; dmg -= a;
    if (jb.sh <= 0) { jb.sh = 0; jb.shT = 0; }
  }
  return dmg;
}

// 맞혔을 때 — 무기마다 패시브. basic 은 평타 · side 는 튄 피해(옆 몹)
function weaponOnHit(g, h, m, foe, side, basic) {
  if (procOff) return;
  const sp = heldSpecial(h), o = m || foe;
  if (basic && !side && o) worldWeaponBasicHit(worldEngine, g, h, o);
  if (o) voidOnHit(voidEngine, g, h, o, { basic, side });   // 공허의 장궁 · 지팡이 패시브
  if (sp && o) wsOf(h);                           // 무기 상태를 먼저 만든다 — 막 들어온 레퀴엠이 첫 평타에서 h.ws 없이 멈췄다(11월 16일)
  if (o) bloodOnHit(bloodEngine, g, h, o, { basic, side });   // 크림슨 레퀴엠 — 평타가 맞으면 혈흔
  if (o) bloodLifeOnHit(bloodEngine, g, h, o, { basic, side });   // 크림슨 레퀴엠 — 맞힐 때마다 회복(11월 16일)
  if (o) bloodJobOnHit(bloodJobEngine, g, h, o, { basic, side });   // BLOOD-001 — 평타가 맞으면 혈량 +2 · 혈흔
  if (!sp || !o) return;
  const w = wsOf(h);
  if (sp === "frost" && m) { const P = WS.frost.passive; const k = acSlowDur(h); m.slow = Math.min(P.max * k, Math.max(m.slow, 0) + P.per * k); }
  else if (sp === "star") w.star = Math.min(WS.star.passive.max, w.star + 1);
  else if (sp === "shadow") {                     // 파괴의 낙인 — 직업 스킬이 맞히면 경직 + 낙인
    if (basic || !h.cast || !h.cast.job) return;
    const P = WS.shadow.passive;
    ccAny(g, h, o, { stun: P.stun });
    if (foe) ccOf(foe).brand = P.dur; else m.brand = P.dur;
  } else if (sp === "thunder_staff") {            // 전류 구체가 맞은 적을 평타로 치면 전류 폭발
    if (basic && !side && w.zapWin > 0 && w.zapKey === focKey(m, foe)) { w.zapWin = 0; withCast(h, w.zapCast, () => zapBoom(g, h, o)); }
  } else if (sp === "galaxy_staff") {             // 차원 균열 — 공격 스킬이 맞은 자리
    const P = WS.galaxy_staff.passive;
    if (!basic && !side && w.riftT <= 0) { w.riftT = P.gap; addRift(g, h, o.x, o.y, P.life); }
  } else if (sp === "holy_staff") {               // 성역 축적 — 평타가 맞으면 보호막
    if (!basic || side) return;
    const P = WS.holy_staff.passive, jb = jbOf(h);
    jb.sh = Math.min(duelShield(h, h.max * P.cap), jb.sh + duelShield(h, h.max * P.per)); jb.shT = P.dur * acShieldDur(h);
  } else if (sp === "flame_staff") {              // 잔화 — 맞은 자리에 잠깐 남아 태운다
    const P = WS.flame_staff.passive;
    if (side || w.emT > 0 || (g.zones || []).filter((z) => z.pi === h.pi && z.ember).length >= P.max) return;
    w.emT = P.gap;
    (g.zones || (g.zones = [])).push({ pi: h.pi, map: h.map, x: o.x, y: o.y, r: P.r, t: P.life, tick: P.tick, acc: 0, linger: 0,
      dmg: SKILL_USE.base * magMul(h) * P.mul, ember: 1, cast: h.cast });
    fx(g, h.map, { kind: "sk_ember", x: o.x, y: o.y, r: P.r, t: P.life, life: P.life });
  } else if (sp === "fury_staff") {              // 용의 불씨 — 평타가 맞으면 용의 격노 대기 시간이 준다
    if (!basic || side || w.fyT > 0) return;
    const P = WS.fury_staff.passive;
    w.fyT = P.gap;
    w.wcd = Math.max(0, w.wcd - P.cut);
  } else if (sp === "lava_bow") {                 // 관통 표식
    if (side) return;
    const P = WS.lava_bow.passive;
    w.mark = Math.min(P.max, w.mark + 1); w.markT = P.fade;
  } else if (sp === "shadow_bow") {               // 잔영 — 걸린 적에게 한 발 더(걸린 동안 한 번)
    if (!ccOn(o) || (o.cc ? o.cc.chase : o.chase)) return;
    if (o.cc) o.cc.chase = 1; else o.chase = 1;
    const P = WS.shadow_bow.passive, map = h.map;
    laterFor(h, g, P.delay, () => {
      if (h.map !== map || h.down > 0 || !aliveFoe(g, h, o, map)) return;
      fx(g, map, { kind: "sk_missile", style: "shadow", x: h.x, y: h.y - 34, x0: h.x, y0: h.y - 34, x1: o.x, y1: o.y - 30, t: 0.16, life: 0.16, snd: "shot" });
      laterFor(h, g, 0.16, () => { if (aliveFoe(g, h, o, map)) noProc(() => strikeAny(g, h, o, skillBase(h) * P.mul)); });
    });
  } else if (sp === "star_bow") {                 // 별의 조준 — 맞히면 오른다
    if (!side) w.aim = Math.min(WS.star_bow.passive.max, w.aim + 1);
  } else if (sp === "gold_bow") {                 // 비상의 리듬 — 대쉬 뒤 곧 맞히면 대기 시간이 준다
    if (w.dashT <= 0 || w.dashUsed) return;
    w.dashUsed = 1;
    w.wcd = Math.max(0, w.wcd - WS.gold_bow.passive.cut);
    say(g, h.map, h.x, h.y - 96, "비상의 리듬", "#ffe39a");
  }
}
// 평타가 아무것도 맞히지 못했다(허공 베기 · 쏘기) — 별자리 활 조준이 내려간다
function weaponMiss(h) {
  if (heldSpecial(h) === "star_bow" && h.ws && h.ws.aim > 0) h.ws.aim -= 1;
}
// 화염검 불똥
function addEmber(g, h, n) {
  if (!h || heldSpecial(h) !== "flame") return;
  const w = wsOf(h);
  w.emb = Math.min(WS.flame.passive.max, w.emb + n);
}
// 불 캐릭터 화염검 — 화상에 걸린 적에게 더
const burnBonus = (h, o) => (elemOf(h).id === "flame" && o && o.burn > 0 ? WS.flame.elem.flame : 1);
// 평타를 친 뒤 — 불꽃 회오리 · 관통 표식이 이어진다
function weaponOnAttack(g, h) {
  const sp = heldSpecial(h), w = wsOf(h);
  voidOnAttack(voidEngine, g, h);                 // 공허의 대검 — 쌓인 잔흔이 있으면 공간 참격
  if (sp === "shadow" && w.cmb && w.cmb.sp === "shadow" && w.cmb.st === 1) shadowProc(g, h, w.cmb);   // 종말의 연격 지속 중 — 평타마다 한 타
  if (sp === "lava_bow" && w.mark > 0) w.markT = WS.lava_bow.passive.fade;
  if (sp === "flame" && w.emb >= WS.flame.passive.need) {
    const P = WS.flame.passive;
    w.emb -= P.need;
    newCast(h);                                   // 불꽃 회오리도 스킬 한 번
    const base = skillBase(h) * P.mul;
    foesNear(g, h, h.x, h.y, P.r).forEach((o) => strikeAny(g, h, o, base * burnBonus(h, o)));
    fx(g, h.map, { kind: "sk_tornado", x: h.x, y: h.y, r: P.r, t: 0.9, life: 0.9, snd: "boom" });
  }
}
// 시간 — 연계 입력 시간 · 전류 · 표식 · 조준 · 직업 버프 · 군중 제어
function tickWeapon(g, h, dt) {
  trainTick(g, h);                                // 훈련장 — 쿨타임 끄기 · 스택 가득 · 체력 고정
  tickCc(h, dt);
  const w = h.ws, jb = h.jb;
  if (w) {
    const sp = heldSpecial(h);
    w.wcd = Math.max(0, w.wcd - dt);
    const c = w.cmb;
    if (c) {
      c.t -= dt; c.el += dt;
      if (c.sp !== sp || h.down > 0) comboEnd(g, h, false);
      else if (c.t <= 0) comboEnd(g, h, true);
      else if (sp === "star_bow" && c.st === 1 && c.el > WS.star_bow.skill.grace && h.hold && h.hold.length) {
        say(g, h.map, h.x, h.y - 96, "움직여서 조준이 풀렸다", "#d9c9a6");
        comboEnd(g, h, false);
      }
    }
    if (w.zapT > 0 && (w.zapT -= dt) <= 0) w.zap = 0;
    w.zapWin = Math.max(0, w.zapWin - dt);
    if (w.markT > 0 && (w.markT -= dt) <= 0) w.mark = 0;
    if (sp === "star_bow" && w.aim > 0 && h.hold && h.hold.length) {   // 걷는 동안 조준이 내려간다
      w.aimWalk += dt;
      if (w.aimWalk >= WS.star_bow.passive.walk) { w.aimWalk = 0; w.aim -= 1; }
    }
    w.dashT = Math.max(0, w.dashT - dt);
    w.emT = Math.max(0, w.emT - dt);
    w.fyT = Math.max(0, w.fyT - dt);
    w.riftT = Math.max(0, w.riftT - dt);
    if (sp !== "thunder_staff") w.zap = 0;        // 다른 무기로 바꾸면 쌓인 것은 사라진다
    if (sp !== "lava_bow") w.mark = 0;
    if (sp !== "star_bow") w.aim = 0;
  }
  tickWorldWeapon(worldEngine, g, h, dt);
  tickStormWeapon(stormEngine, g, h, dt);
  tickXmasWeapon(xmasEngine, g, h, dt);           // 크리스마스 무기 6종
  if (xmasOn(g) || h.xg) xmasTick(xmasEngine, g, h, dt);   // 산타 장신구 세트
  tickVoidWeapon(voidEngine, g, h, dt);
  tickBloodWeapon(bloodEngine, g, h, dt);          // 크림슨 레퀴엠 — 혈흔 · 혈계 추격
  if (jb) {
    jb.iron = Math.max(0, jb.iron - dt);
    jb.shT = Math.max(0, jb.shT - dt);
    if (jb.shT <= 0) jb.sh = 0;
  }
}
// 연계가 끝났다 — 별자리 활은 조준을 풀면 짧은 대기 시간
function comboEnd(g, h, timeout) {
  const w = wsOf(h), c = w.cmb;
  w.cmb = null;
  if (c && c.sp === "shadow") w.wcd = Math.max(w.wcd, WS.shadow.skill.cd * worldCooldownMul(h));   // 연격 지속이 끝났다 — 대기 시간은 이제부터
  if (c && c.sp === "star_bow" && c.st === 1) {
    w.wcd = Math.max(w.wcd, WS.star_bow.skill.cancelCd);
    if (timeout) say(g, h.map, h.x, h.y - 96, "조준이 풀렸다", "#d9c9a6");
  }
}

/* 빙판길 · 잔화 — 남아 있는 동안 위의 적을 tick 초마다 깎는다(빙판은 느리게도 한다) */
function tickZones(g, dt) {
  if (!g.zones || !g.zones.length) return;
  g.zones = g.zones.filter((z) => {
    const h = g.heroes[z.pi];
    if (HOLD.has(z.map) && h && h.map === z.map) return true;   // 탑 카드 단계 — 멈춤
    if (h && h.ac && !z.ac) { z.ac = 1; z.t *= acZoneDur(h); }   // 강화 카드 잔류 마력 — 깔린 순간 지속시간을 한 번 늘린다
    z.t -= dt; z.acc += dt;
    setFxBy(z.pi);
    if (!h || h.map !== z.map) return false;     // 맵을 떠나면 사라진다
    while (z.acc >= z.tick) {
      z.acc -= z.tick;
      skNear(g, h, z.x, z.y, z.r).forEach((o) => {
        if (!isHeroT(o) && !z.ember) o.slow = Math.max(o.slow, (z.tick + z.linger) * acSlowDur(h));
        withCast(h, z.cast, () => strikeAny(g, h, o, z.dmg, true));
      });
    }
    return z.t > 0;
  });
}

/* ── 훈련장 (trainData.js) — 방장만 판정 ─────────────────────
   h.trn = { nocd, stack, god, tot 쌓인 피해, hits 맞힌 수, log [[시각, 피해]] } — 기능은 훈련장 안에서만 듣는다 */
const trnOf = (h) => h.trn || (h.trn = { nocd: 0, stack: 0, god: 0, skip: 0, tot: 0, hits: 0, log: [] });
function keepDummies(g) {
  g.mobs = g.mobs.filter(m => !m.rq || (g.heroes[m.own]?.who === m.rqOwner && g.heroes[m.own]?.map === m.map));
  g.mobs = g.mobs.filter(m => !m.eq || (g.heroes[m.own]?.who === m.eqOwner && g.heroes[m.own]?.map === m.map && eqInTrial(g.heroes[m.own])));   // Engineer 003 시험 몹도
  g.mobs = g.mobs.filter(m => !m.kq || (g.heroes[m.own]?.who === m.kqOwner && g.heroes[m.own]?.map === m.map && kqInTrial(g.heroes[m.own])));
  g.mobs = g.mobs.filter(m => !m.dq || (g.heroes[m.own]?.who === m.dqOwner && g.heroes[m.own]?.map === m.map));
  g.mobs = g.mobs.filter(m => !m.rt || (g.heroes[m.own]?.who === m.rtOwner && g.heroes[m.own]?.map === m.map));
  g.mobs = g.mobs.filter(m => !m.sx || (g.heroes[m.own]?.who === m.sxOwner && g.heroes[m.own]?.map === m.map));   // 총사 2차 각성 시험 몹   // 010 · 011 획득 루트 과녁도   // Kitsune 009 제단 보스도
  // BLOOD-001 연구시설 시험 표적 — 시험하던 사람이 없으면 치운다(접속이 끊긴 경우)
  if (g.mobs.some((m) => m.map === BLOOD_LAB.id && !g.heroes[m.own]?.bt)) g.mobs = g.mobs.filter((m) => m.map !== BLOOD_LAB.id || g.heroes[m.own]?.bt);
  if (g.mobs.some((m) => m.map === GM_CASINO.id && !g.heroes[m.own]?.gt)) g.mobs = g.mobs.filter((m) => m.map !== GM_CASINO.id || g.heroes[m.own]?.gt);   // Gambler 002 시험 표적도
  if (!g.heroes.some((h) => h && h.map === "train")) {   // 아무도 없으면 세우지 않고, 서 있던 것도 치운다(스냅샷에도 싣지 않는다)
    const stand = (m) => m.type === "dummy" && m.map === "train";
    if (g.mobs.some(stand)) g.mobs = g.mobs.filter((m) => !stand(m));
    return;
  }
  TRAIN.dummies.forEach(([x, y], i) => {
    if (g.mobs.some((m) => m.type === "dummy" && m.di === i && !m.dead)) return;
    const m = bodyOf(g.nextId++, -1, "dummy", 0, 1, "train", x, y);
    m.di = i;
    g.mobs.push(m);
  });
}
function trainLog(g, h, dmg) {
  const t = trnOf(h);
  t.tot += dmg; t.hits += 1;
  t.log.push([g.t, dmg]);
  if (t.log.length > 400) t.log.splice(0, t.log.length - 400);
}
// 초당 피해 — 마지막 dpsWindow 초(처음 친 뒤 그보다 짧으면 그만큼)의 피해를 나눈다
function trainDps(g, h) {
  const t = h.trn;
  if (!t || !t.log.length) return 0;
  const from = g.t - TRAIN.dpsWindow, list = t.log.filter(([at]) => at >= from);
  if (!list.length) return 0;
  const span = Math.max(1, Math.min(TRAIN.dpsWindow, g.t - list[0][0]));
  return list.reduce((a, [, d]) => a + d, 0) / span;
}
function trainTick(g, h) {
  const t = h.trn;
  if (!t || (h.map !== "train" && !g.test)) return;   // 테스트 서버는 어느 맵에서나
  if (t.nocd) {
    h.sk = 0; h.dashCd = 0;
    if (h.scd) for (const k in h.scd) h.scd[k] = 0;
    if (h.ws) h.ws.wcd = 0;
    if (h.as) h.as.cd = 0;                          // 전직 스킬(Z)
  }
  if (t.stack) {
    const w = wsOf(h), S = TRAIN.stacks, sp = heldSpecial(h);
    Object.assign(w, { emb: S.emb, star: S.star });
    if (sp === "thunder_staff") { w.zap = S.zap; w.zapT = WS.thunder_staff.passive.fade; }
    if (sp === "lava_bow") { w.mark = S.mark; w.markT = WS.lava_bow.passive.fade; }
    if (sp === "star_bow") w.aim = S.aim;
    if (sp === "holy_staff") { const jb = jbOf(h); jb.sh = h.max * WS.holy_staff.passive.cap; jb.shT = WS.holy_staff.passive.dur; }
  }
  if (t.stack) bloodJobFill(h);                     // BLOOD-001 — 혈량을 안정 상한까지
  if (t.stack) gamblerFill(h);                      // Gambler 002 — 칩 7개
  if (t.stack) engineerFill(h);                     // Engineer 003 — 전력 가득
  if (t.stack) wyvernFill(h);                       // Wyvern Knight 006 — 용혈 100
  if (t.stack) necroFill(h);                        // Necromancer 004 — 영혼 100
  if (t.stack) illusionFill(h);                     // Illusionist 005 — 트릭 5
  if (t.stack) { leviathanFill(h); kitsuneFill(h); wukongFill(h); blackdragonFill(h); }   // Leviathan 007 — 수압 가득
  if (t.god && h.down <= 0 && !(h.dc && h.dc.job === "frostDancer")) h.hp = h.max * blackdragonHold(h);   // 011 은 무적이어도 체온 소모가 깎는다(다른 피해는 hurtHero 가 막는다)
}
// 교관 창 — req = { op: "nocd" | "stack" | "god" } 켜고 끄기 · { op: "reset" } 기록 지우기 · { op: "heal" } 체력 · 대기 시간 처음으로
export function rpgTrain(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req) return false;
  if (req.op === "xmas") {                        // 트리 꾸미기 · 크리스마스 펫(christmas.js)
    if (!xmasOn(g) || trading(h) || h.down > 0 || typeof req.act !== "string") return false;
    const r = xmasInput(h, req, Math.random, (sp) => ({ u: h.bag.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }), hiddenOf(h));
    if (r.msg) sys(g, pi, r.msg);
    if (!r.ok) return false;
    if (r.title && !h.titles.includes(r.title)) {   // 별 — 한정 칭호
      h.titles.push(r.title); h.title = r.title; refreshHp(h);
      fx(g, h.map, { kind: "call", x: h.x, y: h.y - 120, text: `칭호 「${titleName(r.title)}」`, color: "#e9d39a", t: 1.4, life: 1.4, snd: "clear", who: pi });
    }
    if (r.loot) lootShow(g, pi, req.act === "wpnBuy" ? "크리스마스 무기" : "트리 꾸미기 보상", r.msg, r.loot);
    if (req.act.startsWith("pet")) refreshHp(h);   // 펫 능력치에 최대 체력이 있다
    return true;
  }
  if (req.op === "gift") {                        // 산타 선물 상자 열기 — 상자 · 거리 · 하루 한도는 santaGift.js
    if (trading(h)) return false;
    const r = giftOpen(g, h, Math.floor(Number(req.id) || 0), { server: !!g.server });
    if (!r.ok) { if (r.msg) say(g, h.map, h.x, h.y - 90, r.msg, "#f0dcb4"); return false; }
    fx(g, h.map, { kind: "gift_open", x: r.q.x, y: r.q.y, v: r.q.v, t: 1.2, life: 1.2, snd: "coin" });
    lootShow(g, pi, "산타 선물 상자", r.bonus ? `누적 ${r.total}개 달성 · 오닉스 ${r.bonus}개` : r.msg, r.loot);
    return true;
  }
  if (req.op === "iceFishing") {
    if (!xmasOn(g) || h.down > 0 || trading(h)) return false;
    const fishing = ICE_FISHING_MAP;
    if (req.bait) {   // 미끼 사기 — 캐릭터의 진짜 코인 · 오닉스에서 빼고 미끼는 가방 bag.fs.b 에(12월 13일 서버 판정). 관리자는 무제한
      const cur = req.bait, price = FISHING.baitPrices[cur];
      if (h.map !== fishing.id || !price || (cur !== "coins" && cur !== "onyx")) return false;
      if (h.admin) return true;
      if (cur === "coins") { if (h.coins < price) return false; h.coins -= price; }
      else { if (oxOf(h.bag) < price) return false; h.bag.ox = oxOf(h.bag) - price; if (!h.bag.ox) delete h.bag.ox; }
      const fs = fsOf(h.bag); fs.b = Math.min(999999, fs.b + FISHING.baitPack);
      h.bag.v += 1;
      return true;
    }
    if (req.cast) {   // 던지기 — 판정이 미끼를 쓰고 입질 · 낚을 것을 굴린다(iceFishing.js fishCast)
      if (h.map !== fishing.id) return false;
      const x = Number(req.cast.x), y = Number(req.cast.y);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
      const why = fishCast(h, { x, y }, Date.now(), RPG.squash);
      if (why) { say(g, h.map, h.x, h.y - 90, why, "#f0dcb4"); return false; }
      stopMove(h);
      return true;
    }
    if ("reel" in req) {   // 낚아채기 — 0 이면 놓침. 낚은 것은 판정이 넣는다
      if (h.map !== fishing.id) return false;
      const item = req.reel ? fishReel(h, Math.floor(Number(req.reel) || 0), Date.now(), RPG.squash) : (h.fc = null);
      if (h.fsh) h.fsh = 0;
      if (!item) return false;
      if (item.kind === "fish") { const fs = fsOf(h.bag); fs.k[item.id] = Math.min(999999, (fs.k[item.id] || 0) + 1); }
      else if (item.armor) {   // 일반 갑옷 — 방어구 가방이 가득이면 받지 못한다
        if ((h.bag.a || []).length >= armorCap(h)) { sys(g, pi, "방어구 가방이 가득 차 갑옷을 받지 못했습니다."); return false; }
        (h.bag.a || (h.bag.a = [])).push({ u: h.bag.n++, s: item.armor.s, g: item.armor.g });
      } else if (item.orn) { const xm = h.bag.xm || (h.bag.xm = {}); xm.orn = Math.min(XMAS_ACC_MAX, (xm.orn || 0) + item.orn); }   // 트리 장식 재고(christmas.js 와 같은 bag.xm.orn)
      else if (item.coins) h.coins += item.coins;
      h.bag.v += 1;
      return true;
    }
    if ("line" in req) {   // 찌 입질 — 남의 화면 찌를 흔든다(자리는 던질 때 판정이 정했다). 0 이면 찌만 지운다
      if (h.map !== fishing.id) return false;
      if (!req.line) { h.fsh = 0; return true; }
      if (!h.fc || !Array.isArray(h.fsh)) return false;
      h.fsh = [...h.fsh]; h.fsh[2] = req.line.b ? 1 : 0;
      return true;
    }
    if (req.sell || req.donate) {   // 물고기를 양말로 바꾸기 · 어부에게 기부 — 바구니(bag.fs.k)는 판정이 센다
      if (h.map !== fishing.id) return false;
      const fish = takeFish(h, String(req.sell || req.donate));
      if (!fish) return false;
      if (req.sell) h.bag.xs = Math.min(FISHING.socksMax, (h.bag.xs || 0) + fish.tier.socks);   // 크리스마스 양말 bag.xs
      else {
        const fs = fsOf(h.bag); fs.d += 1;
        if (FISHING.donationMarks.includes(fs.d)) addOx(h.bag, FISHING.donationOnyx);   // 기부 마릿수 보상 오닉스
        const t = h.bag.xt || (h.bag.xt = { o: 0, s: 0, g: 0 });
        if (fs.d >= XMAS_TREE.starDonate && !t.g) {   // 기부 100마리 — 트리 별 한 번(christmasData.js)
          t.g = 1; const xm = h.bag.xm || (h.bag.xm = {}); xm.star = (xm.star || 0) + 1;
          lootShow(g, pi, "어부의 선물", `물고기 ${XMAS_TREE.starDonate}마리 기부`, [{ k: "xmas", id: "star", n: 1 }]);
        }
      }
      h.bag.v += 1;
      return true;
    }
    if (req.leave === true) {
      if (h.map !== fishing.id) return false;
      h.map = "plaza"; [h.x, h.y] = fishing.returnAt;
    } else {
      const { x, y } = fishing.entrance;
      if (h.map !== "plaza" || dist(h.x, h.y, x, y) > RPG.talkR) return false;
      h.map = fishing.id; [h.x, h.y] = fishing.spawn;
      const xm = h.bag.xm;   // 산타 보스 보상 미끼(이벤트 보관함) — 낚시터에 들어오면 낚시 미끼로 옮긴다
      if (xm && xm.bait > 0) { const fs = fsOf(h.bag); fs.b = Math.min(999999, fs.b + xm.bait); xm.bait = 0; h.bag.v += 1; }
    }
    stopMove(h); h.hold = []; h.dash = 0; h.fire = 0; h.fireQ = 0; h.gateCd = 1.5; h.fsh = 0; h.fc = null;
    return true;
  }
  if (req.op === "go") return testGo(g, h, req.map);
  if (req.op === "nq") return testNq(g, h, req.n);   // Necromancer 004 획득 루트 — 여섯 장군 시험 앞으로(테스트 서버만)
  if (req.op === "wq") return testWq(g, h, req.n);   // Wyvern Knight 006 획득 루트 — 장마다 바로 가기(테스트 서버만)
  if (req.op === "wmq") return testWmq(g, h, req.n);
  if (req.op === "wa") return testWa(g, h);   // Weapon Master 008 각성 시험 — 상점 전설 무기 13종을 채우고 대장간 옛 화로 앞으로(테스트 서버만)
  if (req.op === "dq") return testDq(g, h, req.n);
  if (req.op === "rt") return testRt(g, h, req.n);
  if (req.op === "sx") { if (!g.test) return; const name = sxStage(g, h, req.n); return void fx(g, h.map, { kind: "call", x: h.x, y: h.y - 120, text: `시험 단계 — ${name}`, color: "#bfe6ff", t: 1.4, life: 1.4, who: h.pi }); }   // 총사 2차 각성 — 단계마다 바로 가기(테스트 서버만)   // 010 · 011 획득 루트 — 막마다 바로 가기(테스트 서버만)
  if (req.op === "kq") return testKq(g, h, req.n);   // Kitsune 009 획득 루트 — 단계마다 바로 가기(테스트 서버만)   // Weapon Master 008 획득 루트 — 단계마다 바로 가기(테스트 서버만)
  if (req.op === "lq") return testLq(g, h, req.n);   // Leviathan 007 획득 루트 — 단계마다 바로 가기(테스트 서버만)
  if (req.op === "iq") return testIq(g, h, req.n);   // Illusionist 005 획득 루트 — 장마다 바로 가기(테스트 서버만)
  if (h.map !== "train" && !g.test) return false;  // 테스트 서버는 어느 맵에서나
  const t = trnOf(h);
  if (["nocd", "stack", "god", "skip"].includes(req.op)) { t[req.op] = t[req.op] ? 0 : 1; return true; }
  if (req.op === "reset") {
    t.tot = 0; t.hits = 0; t.log = [];
    g.mobs.forEach((m) => { if (m.type === "dummy") { m.hp = m.max; m.burn = 0; m.poison = 0; m.slow = 0; m.freeze = 0; m.stun = 0; m.shred = 0; } });
    return true;
  }
  if (req.op === "heal") {
    h.hp = h.max; h.sk = 0; h.dashCd = 0;
    h.spec?.cd.fill(0);
    if (h.scd) for (const k in h.scd) h.scd[k] = 0;
    if (h.ws) h.ws.wcd = 0;
    if (h.as) h.as.cd = 0;
    return true;
  }
  return false;
}
// 테스트 서버 장소 이동 — 묶음마다 갈 수 있는 맵 id(testData.js TEST_GROUPS)
export const testSpots = () => TEST_GROUPS.map((q) => ({ name: q.name, ids: Object.keys(MAPS).filter((id) => {
  const m = MAPS[id];
  return !m.dungeon && !m.pvp && !m.race && !m.guildHall && !m.sandbox && !m.iceFishing && q.pick(m);
}) }));
const TEST_SPOT_IDS = new Set(testSpots().flatMap((q) => q.ids));
// 테스트 서버에서만 — 결투 · 던전 · 레이스 · 거래 중에는 옮기지 않는다(관리자 /이동 과 같은 규칙)
function testGo(g, h, to) {
  if (!g.test || !TEST_SPOT_IDS.has(to) || h.map === to || trading(h)) return false;
  if ((h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) {
    sys(g, h.pi, "결투장 · 던전 · 레이스에서는 옮길 수 없습니다.");
    return false;
  }
  h.map = to; [h.x, h.y] = MAPS[to].spawn;
  h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
  return true;
}
// 테스트 서버에서만 — 장군 시험 앞으로 바로 간다(결투 · 던전 · 레이스 · 거래 중에는 옮기지 않는다)
function testNq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  return nqTestGeneral(h, Math.floor(Number(n)));
}
// 테스트 서버에서만 — 「존재하지 않았던 공연」 그 장 시작 자리로(앞 장 깃발을 채운다, 테스트 방은 저장하지 않는다)
function testIq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  iqStage(h, n); h.ilt = 1;
  return true;
}
// 테스트 서버에서만 — 「잠든 날개의 서약」 그 단계 시작 자리로(앞 단계 깃발을 채운다)
function testWq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  wqStage(h, n); h.wyt = 1;
  return true;
}
function testRt(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  rtStage(g, h, n); h.rtt = 1;
  return true;
}
function testDq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  dqStage(g, h, n); h.dqt = 1;
  return true;
}
function testKq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  kqStage(h, n); h.kqt = 1;
  return true;
}
function testWmq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  wmqStage(h, n); h.wmqt = 1;
  return true;
}
// 테스트 서버에서만 — 각성 시험(wmAwaken.js): 가방에 없는 상점 전설 무기 13종을 빈 칸만큼 넣고 에르덴 대장간 옛 화로 앞에 선다
function testWa(g, h) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  const want = WA_SP.map((id) => SPECIALS.find((sp) => sp.id === id)).filter((sp) => sp && !h.bag.w.some((w) => w.sp === sp.id));
  want.slice(0, Math.max(0, weaponCap(h) - h.bag.w.length)).forEach((sp) => { h.bag.w.push({ u: h.bag.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }); });
  h.bag.v = (h.bag.v || 0) + 1; h.wmqt = 1;
  h.map = VILLAGE.id; [h.x, h.y] = WA_SMITH_BACK; stopMove(h); h.hold = []; h.dash = 0; h.gateCd = 1.5;
  return true;
}
// 테스트 서버에서만 — 「가라앉은 항구」 그 단계 시작 자리로(앞 단계 깃발을 채운다)
function testLq(g, h, n) {
  if (!g.test || trading(h) || (h.dvs ?? -1) >= 0 || runOf(g, h) || MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race) return false;
  lqStage(h, n); h.lvt = 1;
  return true;
}
// 격자 연습장 — 그 맵의 허수아비를 모두 치우고 spots([x, y] 월드 좌표)에 다시 세운다. 판정 · 그림은 훈련장 허수아비와 같다
export function sandboxDummies(g, map, spots) {
  g.mobs = g.mobs.filter((m) => !(m.type === "dummy" && m.map === map));
  spots.forEach(([x, y], i) => {
    const M = MAPS[map];
    const m = bodyOf(g.nextId++, -1, "dummy", 0, 1, map, clamp(x, 60, M.w - 60), clamp(y, M.top + 30, M.h - 40));
    m.di = i;
    g.mobs.push(m);
  });
}
/* 격자 연습장 — 쓰러뜨릴 수 있는 진짜 몹을 세운다(Necromancer 004 흔적 추출 연습). 다시 나오지 않고(gi -1) 보상 · 판정은 사냥터 몹과 같다.
   레벨은 그 몹이 나오는 사냥터의 가장 낮은 레벨. 앞서 세운 연습 몹은 치운다 */
export function sandboxMobs(g, map, spots) {
  g.mobs = g.mobs.filter((m) => !(m.sb && m.map === map));
  spots.forEach(([x, y, type]) => {
    const M = MAPS[map], sp = SPAWNS.find((q) => q.type === type), lv = sp && Array.isArray(sp.lv) ? sp.lv[0] : 1;
    if (!MOB[type]) return;
    const m = bodyOf(g.nextId++, -1, type, 0, lv, map, clamp(x, 60, M.w - 60), clamp(y, M.top + 30, M.h - 40));
    m.sb = 1;
    g.mobs.push(m);
  });
}
// 화면에 보이는 훈련 기록 — 방장은 기록으로 셈하고, 손님은 스냅샷 값을 쓴다
export function trainView(g, h) {
  const t = h && h.trn;
  if (!t) return null;
  return { nocd: t.nocd, stack: t.stack, god: t.god, skip: t.skip, tot: t.tot || 0, hits: t.hits || 0,
    dps: t.log && t.log.length ? Math.round(trainDps(g, h)) : t.dps || 0 };
}
// 스냅샷 줄 47 — [쿨타임 끄기, 스택 가득, 체력 고정, 초당 피해, 쌓인 피해, 맞힌 수, 퍼즐 건너뛰기]
function packTrain(g, h) {
  const t = h.trn;
  if (!t) return 0;
  return [t.nocd, t.stack, t.god, Math.round(trainDps(g, h)), Math.round(t.tot), t.hits, t.skip || 0];
}

/* 1차 전직(advance.js)도 기존 대상 고르기 · 피해 · 결투 한도 · 원소 판정을 그대로 쓴다 */
// 160레벨 이상 몹이 나오는 맵 · 던전 · 월드보스 — 전직 시험을 세는 곳
const advBigMap = (map) => { const M = MAPS[map]; return !!M && ((!!M.dungeon && !M.solo) || !!M.worldBoss || SPAWNS.some((sp) => sp.map === map && Array.isArray(sp.lv) && sp.lv[0] >= ADV.trialLv)); };
// 심연의 탑 강화 카드(abyssCards.js)가 쓰는 규칙 — 서로 불러오면 고리가 생겨 이렇게 넘긴다
acBind({ cutCds, cutLongest, cutSlot, killCoins, hitMob, flat: flatMobHit, nearMobs, fx, say, sys, dist, refreshHp, fee: ABYSS.fee, squash: RPG.squash, dashInv: DASH.inv,
  sync: trimCds,                                    // 입력 앞뒤로 대기 칸을 맞춘다 — 늘어난 칸이 곧 「쓰기에 성공한 스킬」이다
  states: (h) => [h.ws && !(h.ws.zapWin > 0) ? { ...h.ws, zapCast: null } : h.ws, h.as, h.spec, ...CD_STATES.map((k) => h[k])],   // 진행 중인 기술이 시전을 들고 있는 곳
  atk: (h) => jobOf(h).dmg * heroDmgMul(h),         // 카드 글의 "공격력" — 평타 한 대 세기
  ranged: (h) => (hiddenOf(h) ? hiddenRange(hiddenOf(h)) > HIDDEN_RANGED : jobOf(h).id !== "warrior"),
  shard: (g, h, n) => { if (h.loaded && !trading(h)) { addMat(h.bag, SHARD, n); h.bag.v += 1; } } });
const advEngine = { fx, say, sys, dist, refresh: (h) => refreshHp(h, true), near: skNear, line: skLine, arc: skArc, strike: strikeAny, noProc, soak, later,
  healMul:empowerHealing, allies:duelAllies, taunt:(g,h,r,t)=>tauntAround(g,h,r,t),
  cc: ccAny, alive: aliveFoe, aim: aimTo, aimAt, end: lineEnd, newCast, squash: RPG.squash, bigMap: advBigMap,
  base: (h, k) => SKILL_USE.base * skillStatMul(h, k), elem: (h) => elemOf(h).id, locked: ccLocked,
  safe: (map) => !!MAPS[map].safe, abyss: (map) => !!MAPS[map]?.abyss, pvpMap: isPvp, fieldPvp: fieldPvpOn, mobName,
  // 10월 31일 암살자 · 엘프 · 명사수 — lose 몹이 놓친다 · place 순간 이동(맵 안) · slower 나보다 느린가 · calmT 쉼 회복까지 초
  hide: giveHide,                               // 11월 2일 암살자 처치 뒤 투명화 — 투명화 물약과 같다(shop.js)
  lose: (g, h) => g.mobs.forEach((m) => { if (m.tgt === h.pi && m.map === h.map) m.tgt = -1; }),
  blocked: (x, y, map, h) => blocksOf(MAPS[map], h).some((b) => Math.hypot(x - b.x, (y - b.y) / RPG.squash) < b.r + 20),   // 분수 · 가게 같은 막힌 곳인가(광장 펫이 돌아가는 데 쓴다)
  keep: (o, map) => keepIn(o, MAPS[map], 20),   // 거대 정령이 맵 밖으로 나가지 않게
  place: (h, x, y) => { h.x = x; h.y = y; keepIn(h, MAPS[h.map], 20); stopMove(h); },
  slower: (h, o) => moveSpeedOf(o) < heroSpeed(h), calmT: RPG.calm,
  // 전투 특성 — hit 평타로 친다 · side 튄 피해(몹) · extra 추가 탄환(몹은 튄 피해, 사람은 평타 한도) · shield 긴급 보호막(이미 더 크면 false)
  hit: (g, h, m, dmg) => hitMob(g, h.pi, m, dmg), after: afterHit,
  side: (g, h, m, dmg) => hitMob(g, h.pi, m, dmg, false, false, false, true),
  extra: (g, h, o, dmg) => (isHeroT(o) ? hitFoe(g, h, o, dmg, true, false, false, true) : hitMob(g, h.pi, o, dmg, false, false, false, true)),
  shield: (h, amt, dur) => { amt = duelShield(h, amt); const jb = jbOf(h); if (jb.sh >= amt) return false; jb.sh = Math.round(amt); jb.shT = Math.max(jb.shT, dur * acShieldDur(h)); return true; },
  train: (map) => !!(MAPS[map] && MAPS[map].train), trading,
  gunHeld: (h) => { const w = h.bag && equipped(h.bag); return !!w && w.t === "gun"; },
  bagRoom: (h) => !!h.bag && h.bag.w.length < weaponCap(h),
  gear: (h, id) => {                              // 전직 무기 한 자루 — 이미 가졌으면 주지 않는다
    const sp = SPECIALS.find((q) => q.id === id), b = h.bag;
    if (!sp || !b || b.w.some((w) => w.sp === id) || b.w.length >= weaponCap(h)) return;
    b.w.push({ u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id });
    b.v += 1;
  } };
// 1차 전직 — 시험 받기 · 그만두기 · 확정 · 전직 스킬(op "use", 키 adv)
export function rpgAdv(g, pi, req) { return skillInput(g, pi, req?.op === "ult" ? "as.ucd" : "as.cd", () => advInput(advEngine, g, pi, req)); }
export { advOf, advSkillOf };

// 월드보스 무기도 기존 피해·대상·이동 판정을 공유한다.
const worldEngine = { fx, near: skNear, line: skLine, lineFrom: skFrom, arc: skArc, strike: strikeAny, noProc,
  alive: aliveFoe, base: skillBase, area: skArea, speed: (h) => 1 / flyMul(h), aim: aimTo, end: lineEnd, move: (h, o, time) => {
    h.dvx = (o.x - h.x) / time; h.dvy = (o.y - h.y) / (RPG.squash * time); h.dash = time;
  }, squash: RPG.squash, held: heldSpecial };

const stormEngine = { ...worldEngine, face: faceDir, locked: ccLocked, safe: map => !!MAPS[map]?.safe, trading, cooldown: worldCooldownMul };
// 공허의 지팡이 블랙홀 — 몬스터를 중심으로 끌어당긴다. 사람(결투 · 사냥터 PvP) · 보스급 · 허수아비는 끌지 않는다
function pullMob(g, o, x, y, px) {
  if (!o || isHeroT(o) || o.dead || o.boss || o.type === "dummy" || isWorldBoss(o) || isGuildBoss(o)) return;
  const d = dist(x, y, o.x, o.y);
  if (d < 6) return;
  const k = Math.min(px, d) / d;
  o.x += (x - o.x) * k; o.y += (y - o.y) * k;
  keepIn(o, MAPS[o.map], 20);
}
const voidEngine = { ...stormEngine, pull: pullMob };
// 크리스마스 장비(xmasGear.js) — 세트 효과와 무기 6종. allies: 나와 같은 파티원 · duelFoes: 결투 상대만
const xmasEngine = { ...stormEngine, isPvp, ccHero, ccAny, say, later, newCast, noProc, shield: (h, amt, dur) => advEngine.shield(h, amt, dur),
  duelFoes: (g, h, x, y, r) => (isPvp(h.map) ? nearFoes(g, h, x, y, r) : []),
  allies: (g, h, x, y, r) => g.heroes.filter((o) => o && o.loaded && o.map === h.map && o.down <= 0 && (o === h || (isPvp(h.map) ? duelAllies(h, o) : h.pty && o.pty === h.pty)) && dist(x, y, o.x, o.y) <= r),
  mob: (g, id) => g.mobs.find((m) => m.id === id && !m.dead),
  cdCut: cutCds };
const bloodEngine = { ...stormEngine };             // 크림슨 레퀴엠 — 혈계 추격(bloodGunCombat.js)
/* 히든 직업 BLOOD-001(bloodJob.js) — fight: 싸울 수 없는 곳이면 까닭(빈 글이면 된다) · blocks: 훈련장의 막힌 칸은 허수아비 자리라 빼서 탄이 허수아비를 맞힌다 */
const bloodJobEngine = { ...stormEngine, questHit: (g,h,m,k,t) => rqSkillHit(requiemEngine,g,h,m,k,t), near: (g, h, x, y, r) => foesNear(g, h, x, y, r), say, sys,
  blocks: (map, h) => (!MAPS[map] || MAPS[map].train ? [] : blocksOf(MAPS[map], h)), cast: (h) => { const c = newCast(h); c.sid = "blood"; return c; },
  dummyAt: (g, map, x, y) => { const m = bodyOf(g.nextId++, -1, "dummy", 0, 1, map, x, y); g.mobs.push(m); return m; },
  hurt: (g, h, dmg) => hurtHero(g, h, dmg, { bloodTrial: 1 }),
  goMap: (g, h, to, at) => { h.map = to; [h.x, h.y] = at; stopMove(h); h.hold = []; h.dash = 0; h.gateCd = 1.2; fx(g, to, { kind: "ring", x: h.x, y: h.y - 10, r: 50, color: "#ff9aa4", t: 0.5, life: 0.5 }); },
  pvp: (g, h) => isPvp(h.map) || fieldPvpOn(h),     // 혈량 자연 회복이 멈추는 곳(결투장 · 사냥터 PvP, 11월 15일)
  flat: flatMobHit,                                 // 원초의 혈맥 — 보스 최대 체력 비례 피해(배율 없이 그대로)
  dummy: (o) => !!o && o.type === "dummy", god: (g, h) => !!(h.trn && h.trn.god && (g.test || h.map === "train")), cc: ccAny, boss: (o) => !isHeroT(o) && !!(o.boss || isWorldBoss(o) || isGuildBoss(o)), cdOff: (g, h) => !!(h.trn && h.trn.nocd && (h.map === "train" || g.test)),
  fight: (h) => (MAPS[h.map]?.safe ? (MAPS[h.map].story ? "이곳에서는 쓸 수 없다" : MAPS[h.map].village ? "마을에서는 쓸 수 없다" : "광장에서는 쓸 수 없다") : isPvp(h.map) && h.dph !== 2 ? "곧 시작합니다" : trading(h) ? "-" : "") };
const requiemEngine = {...bloodJobEngine, bagRoom: advEngine.bagRoom, gear: advEngine.gear};
export const rpgRequiem = (g,pi,req) => rqInput(requiemEngine,g,pi,req);
export const rpgBloodJob = (g, pi, req) => skillInput(g, pi, `bd.${req?.s || req?.op}`, () => bloodJobInput(bloodJobEngine, g, pi, req));   // 입력 kind "blood"
/* 히든 직업 Gambler 002(gamblerJob.js, 11월 16일). 기준 피해는 물리 · 마법 가운데 높은 쪽(기획안 hiddenSkillBase) — 무기 공격력은 없다.
   cast(h, sid): "basic" 평타 상한 · "ult" 궁극기 상한 · 그 밖은 일반 스킬. basic: 평타로 친다(칩 획득 · 결투 평타 상한).
   allies: 둘레의 아군(결투는 같은 팀 · 사냥터는 PvP 를 켜지 않았거나 같은 파티) · shield: 기존 보호막 칸(이미 더 크면 false) · rand: 확률은 판정 쪽만 */
const gamblerEngine = { ...bloodJobEngine,
  base: (h) => SKILL_USE.base * Math.max(physMul(h), magMul(h)),
  cast: (h, sid) => { if (sid === "basic") return newBasic(h); const c = newCast(h); c.sid = sid || "gm"; return c; },
  basic: (g, h, o, dmg) => (isHeroT(o) ? hitFoe(g, h, o, dmg, true) : hitMob(g, h.pi, o, dmg)),
  allies: (g, h, r) => g.heroes.filter((o) => o && o !== h && o.loaded && o.map === h.map && o.down <= 0 && dist(h.x, h.y, o.x, o.y) <= r && circleAlly(h, o)),
  shield: advEngine.shield, shieldAmt: duelShield,
  hurt: (g, h, dmg) => hurtHero(g, h, dmg, { gmTrial: 1 }),   // 해금 시험 예고 타격 — 칩 장막이 막았는지 gamblerTake 가 적는다
  rand: (g) => (typeof g.gmRand === "function" ? g.gmRand() : Math.random()) };
/* 히든 직업 Engineer 003(engineerJob.js, 11월 17일 — 격자 연습장에만). 기준 피해 · 시전 객체는 Gambler 002 와 같다.
   keep: 맵 안으로 · open: 막힌 곳(분수 · 가게 · 나무)이 아닌가 — 터렛 자리 · 수호자 걸음 */
const engineerEngine = { ...gamblerEngine,
  base: (h) => (rtInTrial(h) ? RT.base : eqInTrial(h) ? EQ_TRIAL.base : kqInTrial(h) ? KQ_TRIAL.base : gamblerEngine.base(h)),   // Kitsune 009 제단 시험도   // 획득 루트 최종 시험 — 레벨 · 장비와 관계없이 같은 기준 피해
  keep: (o, map) => keepIn(o, MAPS[map], 20),
  stop: (h) => { stopMove(h); h.hold = []; h.dash = 0; },   // 하이퍼 레일 캐논 — 쏘는 동안 제자리
  open: (x, y, map, h) => !(!MAPS[map] || MAPS[map].train ? [] : blocksOf(MAPS[map], h)).some((b) => Math.hypot(x - b.x, (y - b.y) / RPG.squash) < b.r + 16) };
// 총사 2차는 로컬 격자 연습장에서만 이 판정들을 조합한다.
export const sandboxCombat = { near: foesNear, base: engineerEngine.base, strike: strikeAny,
  basic: engineerEngine.basic, keep: engineerEngine.keep, fx };
/* Engineer 003 획득 루트(engineerQuest.js) — place: 그 자리로 밀어 둔다(위험 장치 · 미믹) · spawnOf: 맵 처음 자리 */
const eqEngine = { ...engineerEngine,
  place: (g, h, x, y) => { h.x = x; h.y = y; keepIn(h, MAPS[h.map], 20); stopMove(h); h.hold = []; h.dash = 0; },
  spawnOf: (map) => MAPS[map].spawn,
  goMap: (g, h, to, at) => { h.map = to; [h.x, h.y] = at; stopMove(h); h.hold = []; h.dash = 0; h.gateCd = 1.2; fx(g, to, { kind: "ring", x: h.x, y: h.y - 10, r: 50, color: "#9fe3ea", t: 0.5, life: 0.5 }); } };
export const rpgEq = (g, pi, req) => eqInput(eqEngine, g, pi, req);   // 입력 kind "eq"
/* Necromancer 004 획득 루트(necroQuest.js) — 계승할 때 그림자 낫을 넣는다(bagRoom · gear) */
const nqEngine = { ...eqEngine, bagRoom: advEngine.bagRoom, gear: advEngine.gear };
export const rpgNq = (g, pi, req) => nqInput(nqEngine, g, pi, req);   // 입력 kind "nq"
export const rpgIq = (g, pi, req) => iqInput(eqEngine, g, pi, req);   // 입력 kind "iq" — Illusionist 005 획득 루트(illusionQuest.js)
export const rpgWmq = (g, pi, req) => wmqInput(eqEngine, g, pi, req);
/* 010 · 011 획득 루트(dancerQuest.js) — hurt: 시험 공격(공격 주체가 있어 서리거울이 받아칠 수 있다) */
const dqEngine = { ...eqEngine, hurt: (g, h, dmg, src) => hurtHero(g, h, dmg, src) };
export const rpgDq = (g, pi, req) => dqInput(dqEngine, g, pi, req);
export const rpgRt = (g, pi, req) => rtInput(dqEngine, g, pi, req);   // 입력 kind "rt" — 012 · 013 · 014 획득 루트(rtQuest.js)
/* 총사 2차 각성(sxQuest.js · sxJob.js) — 시험 공격 hurt · 섬멸자 판정 엔진(연습장 sandboxCombat 에 squash · say) */
const sxEngine = { ...eqEngine, hurt: (g, h, dmg, src) => hurtHero(g, h, dmg, src) };
const specEngine = { cast: gamblerEngine.cast, fight: bloodJobEngine.fight, locked: ccLocked, near: foesNear, area: skArea, base: engineerEngine.base, strike: strikeAny, basic: engineerEngine.basic, keep: engineerEngine.keep, fx, say, squash: RPG.squash };   // 입력 kind "dq"
export const rpgSx = (g, pi, req) => sxQuestInput(sxEngine, g, pi, req);   // 입력 kind "sx"
export const rpgKq = (g, pi, req) => kqInput(eqEngine, g, pi, req);   // 입력 kind "kq" — Kitsune 009 획득 루트(kqQuest.js)   // 입력 kind "wmq" — Weapon Master 008 획득 루트(wmQuest.js)
export const rpgLq = (g, pi, req) => lqInput(eqEngine, g, pi, req);   // 입력 kind "lq" — Leviathan 007 획득 루트(leviQuest.js)
export const rpgWq = (g, pi, req) => wqInput(nqEngine, g, pi, req);   // nqEngine — 아르카디온 획득에서 무기 한 자루(bagRoom · gear)   // 입력 kind "wq" — Wyvern Knight 006 획득 루트(wyvernQuest.js)
/* 히든 직업 Necromancer 004(necroJob.js, 11월 17일 — 격자 연습장에만). 기준 피해 · 시전 객체는 Gambler 002 와 같다.
   trace: 추출 가능 흔적을 남기는 몹(보스 · 월드 · 길드 보스 포함, 11월 23일 — 허수아비 · 800~1200 소환물 · 시험 몹 제외) · bounds: 맵 [너비, 높이, 위 벽] · stop: 걷기 멈춤 */
const necroEngine = { ...gamblerEngine,
  trace: (m) => !!m && !isHeroT(m) && !m.sum && !m.eq && m.type !== "dummy" && !!MOB[m.type],
  mobName, bounds: (map) => [MAPS[map]?.w || 2000, MAPS[map]?.h || 1400, MAPS[map]?.top || 0], stop: (h) => { stopMove(h); h.hold = []; h.dash = 0; } };
/* 히든 직업 Wyvern Knight 006(wyvernJob.js, 11월 17일 — 격자 연습장에만). 기준 피해 · 시전 객체는 Gambler 002 와 같다. stop: 걷기 멈춤(급강하 · 돌진) */
export const wyvernEngine = { ...engineerEngine, stop: (h) => { stopMove(h); h.hold = []; } };
/* 히든 직업 Illusionist 005(illusionJob.js, 11월 17일 — 격자 연습장에만). Engineer 003 엔진(keep · open)에 stop(걷기 멈춤 — 순간이동 뒤) · bounds(맵 크기) */
const illusionEngine = { ...engineerEngine, stop: (h) => { stopMove(h); h.hold = []; }, bounds: necroEngine.bounds };
// 입력 kind "hidden" — 켜진 히든 직업으로 보낸다(Gambler · Necromancer 입력은 제 직업이 아니면 받지 않는다)
/* 히든 직업 Leviathan 007(leviathanJob.js, 11월 30일 — 격자 연습장에만). Engineer 003 엔진에 stop · pull(일반 몹만 끌어당긴다 — 공허의 지팡이와 같은 함수) */
const leviathanEngine = { ...engineerEngine, stop: (h) => { stopMove(h); h.hold = []; }, pull: pullMob, kbTime: KB_TIME };
// 히든 직업 010 · 011 — 체온 소모(drain: 막을 수 없는 피해) · 마을 · 광장인가(체온을 36.5℃ 로)
const dancerEngine = { ...leviathanEngine, drain: (g, h, n) => hurtHero(g, h, n, { drain: 1 }), safe: (h) => !!MAPS[h.map]?.safe, skillOk: dqSkillOk };   // skillOk — 획득 루트 막마다 빌린 기술만
export const rpgHidden = (g, pi, req) => skillInput(g, pi, g.heroes[pi]?.ac && req?.s !== undefined ? hiddenSlot(g.heroes[pi], String(req.s)) : "", () => hiddenInput(g, pi, req));
const hiddenInput = (g, pi, req) => { if (!rtSkillOk(g.heroes[pi], req)) return void say(g, g.heroes[pi].map, g.heroes[pi].x, g.heroes[pi].y - 90, "이 시험에서 빌리지 않은 기술", "#f0dcb4"); if (sxOn(g.heroes[pi])) return void sxInput(specEngine, g, pi, req); if (waBusy(g.heroes[pi]) && req && (req.op === "use" || req.op === "hand")) return void (req.op === "use" && waSkill(eqEngine, g, g.heroes[pi])); if (dancerOn(g.heroes[pi])) return dancerInput(dancerEngine, g, pi, req); if (kitsuneOn(g.heroes[pi])) return kitsuneInput(leviathanEngine, g, pi, req); if (checkmaterOn(g.heroes[pi])) return checkmaterInput(leviathanEngine, g, pi, req); if (blackdragonOn(g.heroes[pi])) return blackdragonInput(leviathanEngine, g, pi, req); if (wukongOn(g.heroes[pi])) return wukongInput(leviathanEngine, g, pi, req); if (weaponmasterOn(g.heroes[pi])) return weaponmasterInput(leviathanEngine, g, pi, req); if (leviathanOn(g.heroes[pi])) return leviathanInput(leviathanEngine, g, pi, req); if (wyvernOn(g.heroes[pi])) return wyvernInput(wyvernEngine, g, pi, req); if (engineerOn(g.heroes[pi])) return engineerInput(engineerEngine, g, pi, req); if (illusionOn(g.heroes[pi])) return illusionInput(illusionEngine, g, pi, req); gamblerInput(gamblerEngine, g, pi, req); necroInput(necroEngine, g, pi, req); };
// 격자 연습장 시험 타격 — 허수아비는 때리지 않아 보호막(칩 장막)을 써 볼 수 없다. 연습장 맵에서만 최대 체력의 pct 만큼 한 대
export function rpgSandboxHit(g, pi, pct) {
  const h = g.heroes[pi];
  if (h && g.test && MAPS[h.map]?.sandbox && h.down <= 0) hurtHero(g, h, h.max * Math.max(0.01, Math.min(0.3, Number(pct) || 0.08)), { sbHit: 1, x: h.x + h.dir * 60, y: h.y });
}
// 다른 공격 · 스킬 입력 — BLOOD-001 차징 · 혈막 · 혈검 남은 타격을 먼저 끊는다(rpgInput 이 판정 앞에 부른다)
export const rpgBloodBreak = (g, pi, kind) => bloodJobBreak(bloodJobEngine, g, g.heroes[pi], kind);
export function rpgWeaponAim(g, pi) { aimBloodWeapon(g, g.heroes[pi]); bloodJobAim(g.heroes[pi]); }   // 차징 중 포인터 방향 갱신(waim) — 크림슨 레퀴엠
export function rpgWeaponRelease(g, pi, cancel=false) { releaseBloodWeapon(g,g.heroes[pi],cancel); releaseStormWeapon(stormEngine,g,g.heroes[pi],cancel); }

// 화염베기 연출 — 한 번 벨 때마다 커다란 불꽃 초승달 하나. size 는 반지름 배율 · tilt 는 위아래 눌림 · span 은 휘는 각(라디안)
// grow 는 그어지는 데 드는 몫(life 의 10% = 0.04초 · 영상처럼 순식간에) · spin 은 사라지는 동안 더 휘돌아 가는 각
const FIRE_SLASH = { grow: 0.1, spin: 1.4, life: 0.4, span: 3.4, size: [1.25, 1.05, 1.35, 1.15], tilt: [0.45, 0.85, 0.3, 0.65] };   // life — 마지막 타 뒤 0.4초 만에 사라진다(기획 영상)
// 무기 스킬 — X 키. 낀 전설 무기의 스킬을 쓴다. 여러 번 누르는 연계(w.cmb)는 대기 시간과 상관없이 이어 누른다
export function rpgWeaponSkill(g, pi) { return skillInput(g, pi, "ws.wcd", () => weaponSkill(g, pi)); }
function weaponSkill(g, pi) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || h.down > 0 || ccLocked(h)) return;
  const sp = heldSpecial(h), W = WS[sp], map = h.map;
  if (!W) return say(g, map, h.x, h.y - 90, "스킬이 있는 전설 무기를 들면 쓸 수 있다", "#d9c9a6");
  if (MAPS[map].safe) return say(g, map, h.x, h.y - 90, MAPS[map].story ? "이곳에서는 쓸 수 없다" : MAPS[map].village ? "마을에서는 쓸 수 없다" : "광장에서는 쓸 수 없다", "#d9c9a6");
  if (isPvp(map) && h.dph !== 2) return say(g, map, h.x, h.y - 90, "곧 시작합니다", "#d9c9a6");
  const w = wsOf(h), S = acFarOf(h, W.skill);   // 강화 카드 — 스킬 사거리
  if (w.cmb && w.cmb.sp === sp) return withCast(h, w.cmb.cast, () => comboNext(g, h, sp, S, w, w.cmb));
  if (w.wcd > 0) return say(g, map, h.x, h.y - 90, `${W.name} ${Math.ceil(w.wcd)}초`, "#f0dcb4");
  newCast(h);                                     // 결투 스킬 피해 한도 — 연계 전체가 스킬 한 번
  h.cast.weapon = true; h.cast.sid = "wpn";
  if (castBloodWeapon(bloodEngine, g, h, sp)) return;
  if (castVoidWeapon(voidEngine, g, h, sp)) return;
  if (castStormWeapon(stormEngine, g, h, sp)) return;
  if (castXmasWeapon(xmasEngine, g, h, sp)) return;   // 크리스마스 무기(xmasGear.js)
  if (castWorldWeapon(worldEngine, g, h, sp)) return;
  const el = elemOf(h);
  if (sp === "frost") {                           // 빙판길 — 앞에 빙판을 깐다
    const [ax, ay] = aimTo(g, h, S.ahead + S.r);
    const [x, y] = lineEnd(h, ax, ay, S.ahead);
    const k = el.id === "frost" ? W.elem.frost : 1;
    (g.zones || (g.zones = [])).push({ pi, map, x, y, r: S.r, t: S.dur, tick: S.tick, acc: S.tick, linger: k > 1 ? 1 : 0.3, dmg: skillBase(h) * S.mul * k, cast: h.cast });
    fx(g, map, { kind: "sk_ice", x, y, r: S.r, t: S.dur * acZoneDur(h), life: S.dur * acZoneDur(h), snd: "ice" });
    fx(g, map, { kind: "sk_icespike", x, y, r: S.r, t: 0.9, life: 0.9 });   // 깔리는 순간 얼음 가시가 솟는다
    g.shake = Math.max(g.shake, 0.3);
  } else if (sp === "flame") {                    // 화염베기 — 둘레를 빠르게 연달아 벤다 · 불똥 9개
    addEmber(g, h, S.embers);
    for (let k = 0; k < S.hits; k++) {
      laterFor(h, g, (k * S.dur) / S.hits, () => {
        if (h.map !== map || h.down > 0) return;
        skNear(g, h, h.x, h.y, S.r).forEach((o) => strikeAny(g, h, o, skillBase(h) * S.mul * burnBonus(h, o)));
        // 불꽃 초승달 — 베는 방향 · 기울기 · 도는 쪽을 번갈아 바꿔 여러 겹이 휘몰아치게 한다
        const L = FIRE_SLASH;
        fx(g, map, { kind: "sk_fireslash", x: h.x, y: h.y - 34, r: S.r * L.size[k % L.size.length], a: (k * 2.2) % (Math.PI * 2),
          tilt: L.tilt[k % L.tilt.length], a0: k * 1.7, span: L.span, dir: k % 2 ? -1 : 1, grow: L.grow, spin: L.spin, t: L.life, life: L.life, snd: k % 2 ? undefined : "slash" });
        fx(g, map, { kind: "sk_blaze", x: h.x, y: h.y - 24, r: S.r * 0.8, t: 0.4, life: 0.4 });
        g.shake = Math.max(g.shake, 0.18);
      });
    }
  } else if (sp === "star") {                     // 유성 낙하 — 별빛을 모두 써서 정한 곳에 떨어뜨린다
    if (w.star < S.min) return say(g, map, h.x, h.y - 90, `별빛이 ${S.min} 이상 필요합니다 (지금 ${w.star})`, "#d9c9a6");
    const n = w.star;
    w.star = 0;
    const [o] = foesNear(g, h, h.x, h.y, S.reach, 1);
    const [x, y] = o ? [o.x, o.y] : aimAt(h, S.reach * 0.6);
    const r = Math.min(S.rMax, S.r0 + n * S.rPer);
    const dmg = SKILL_USE.base * magMul(h) * Math.min(S.mulMax, S.mul0 + n * S.mulPer);   // 원소 효과 없이 마법력과 충전량으로
    // 유성 여러 개 — 첫 개는 노린 자리, 나머지는 둘레 r 안에 흩어져 차례로 떨어진다
    const cnt = Math.min(S.nMax, S.n0 + Math.floor(n / S.nPer)), re = Math.max(60, r * S.rEach);
    for (let k = 0; k < cnt; k++) {
      const a = k * 2.39, d = k ? r * (0.35 + 0.65 * (((k * 37) % 100) / 100)) : 0;
      const mx = x + Math.cos(a) * d, my = y + Math.sin(a) * d * RPG.squash;
      laterFor(h, g, k * S.gap, () => {
        if (h.map !== map) return;
        fx(g, map, { kind: "sk_meteor", x: mx, y: my, r: re, t: 0.9, life: 0.9, snd: k % 2 ? undefined : "orb" });
        laterFor(h, g, 0.55, () => {
          if (h.map !== map) return;
          skNear(g, h, mx, my, re).forEach((q) => strikeAny(g, h, q, dmg * S.each));
          g.shake = Math.max(g.shake, 0.35);
          fx(g, map, { kind: "nova", x: mx, y: my - 6, r: re, color: "#cbb8ff", n: 14, t: 0.5, life: 0.5, snd: k % 2 ? undefined : "boom" });
        });
      });
    }
  } else if (sp === "shadow") shadowStart(g, h, S);   // 종말의 연격 — dur 초 동안 평타마다 연격
  else if (sp === "holy") {                       // 심판의 반격 — 반격 자세
    w.cmb = { sp, st: 1, t: S.stance, el: 0, cast: h.cast };
    fx(g, map, { kind: "sigil", x: h.x, y: h.y - 4, r: 70, color: "#ffe9a8", t: S.stance, life: S.stance, snd: "bless" });   // 날개는 drawHeroSkill
  } else if (sp === "star_bow") {                 // 성좌 관통 — 조준 자세(다시 누르면 쏜다 · 대기 시간은 쏠 때)
    w.cmb = { sp, st: 1, t: S.hold, el: 0, cast: h.cast };
    faceDir(h);
    fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: "조준", color: "#d8e4ff", t: 0.7, life: 0.7, who: pi });
    return;
  } else if (!rangedSkill(g, h, sp, S, w)) return;   // 지팡이 · 활 — 쓸 수 없으면 대기 시간을 걸지 않는다
  w.wcd = S.cd * worldCooldownMul(h);
  h.swing = 0.35;
  fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: W.name, color: "#ffd873", t: 0.8, life: 0.8, who: pi });
}

// 연계 — 이어 누른 입력. 단계 0 은 날아가는 중(맞는지 기다린다)
function comboNext(g, h, sp, S, w, c) {
  if (c.st === 0) return;
  if (sp === "shadow") return say(g, h.map, h.x, h.y - 90, `종말의 연격 ${Math.ceil(c.t)}초 남음`, "#d6c4f0");   // 지속 중 — 평타가 연격을 낸다
  if (sp === "holy") return c.st === 2 ? holySlam(g, h, S) : undefined;   // 자세 중에 다시 눌러도 그대로 기다린다
  if (sp === "star_bow") return starShot(g, h, S, c);
  if (sp === "lava_bow" && c.st === 2) return lavaPierce(g, h, S, w);
  if (sp === "gold_bow") return c.st === 2 ? goldStep(g, h, S, c) : c.st === 3 ? goldFan(g, h, S, c) : undefined;
  if (sp === "galaxy_staff" && c.st === 2) return riftFire(g, h, S);   // 빗나가 균열이 생겼다 — 균열에서 평타
}

/* 암흑검 — 한 번 누르면 dur 초 동안 평타마다 연격 한 타가 함께 나간다(11월 4일).
   1타 경직 → 2타 반대로 베며 밀어내기 → 3타 내려치기 순서로 돌고, 그동안 공격 속도가 오른다(shadowAspd).
   w.cmb = { sp: "shadow", st: 1, t: 남은 초, n: 다음 타(0 · 1 · 2), hit: 2타가 밀어낸 적, cast: 지속 전체의 스킬 한 번 } */
function shadowStart(g, h, S) {
  const w = wsOf(h);
  w.cmb = { sp: "shadow", st: 1, t: S.dur, el: 0, n: 0, hit: null, cast: h.cast };
  fx(g, h.map, { kind: "nova", x: h.x, y: h.y - 30, r: 90, color: "#b48ae0", n: 12, t: 0.5, life: 0.5, snd: "bless" });
}
// 연격 지속 중 공격 속도 배율
function shadowAspd(h) {
  const c = h.ws && h.ws.cmb;
  return c && c.sp === "shadow" && c.st === 1 && heldSpecial(h) === "shadow" ? 1 + WS.shadow.skill.aspd : 1;
}
// 암흑검 연격이 유지되는 동안 평타의 대상 탐색 범위도 넓힌다.
function shadowRangeMul(h) {
  const c = h.ws?.cmb;
  return c?.sp === "shadow" && c.st === 1 && heldSpecial(h) === "shadow" ? WS.shadow.skill.rangeMul : 1;
}
// 평타를 친 뒤 — 지속 중이면 다음 타를 낸다. 피해는 이 스킬 한 번(c.cast)으로 센다
function shadowProc(g, h, c) {
  const S = WS.shadow.skill, prev = h.cast;
  h.cast = c.cast || (c.cast = { raw: 0, weapon: true, sid: "wpn" });
  try {
    const n = c.n || 0;
    c.n = (n + 1) % 3;
    if (n < 2) c.hit = shadowCut(g, h, S, n + 1);
    else shadowFinish(g, h, S, c);
  } finally { h.cast = prev; }
}
function shadowCut(g, h, S, n) {
  const map = h.map;
  const [ax, ay] = aimTo(g, h, S.r);
  const list = skArc(g, h, ax, ay, S.r, S.arc);
  const base = skillBase(h);
  list.forEach((o) => {
    if (n === 1) { strikeAny(g, h, o, base * S.mul1); ccAny(g, h, o, { stun: S.stun1 }); }
    else { strikeAny(g, h, o, base * S.mul2); ccAny(g, h, o, { kb: [...awayFrom(h, o, ax, ay), S.push] }); }
  });
  fx(g, map, { kind: n === 1 ? "sk_px_shcut1" : "sk_px_shcut2", x: h.x + ax * 30, y: h.y - 34 + ay * 30 * RPG.squash, r: S.r, a: angOf(ax, ay),
    t: 0.45, life: 0.45 });   // pixelfx 초승달(skillPxArt.js) — 맞았든 헛베었든 같다. 소리는 평타가 낸다
  g.shake = Math.max(g.shake, 0.12);
  h.swing = 0.3;
  return list;                                    // 3타는 2타가 밀어낸 적에게 뛰어든다
}
function shadowFinish(g, h, S, c) {
  const map = h.map, cast = h.cast;
  const reach = S.r + S.push + 60;                // 밀어낸 적(가장 가까운 것)에게 뛰어들어 내려친다
  const o = (c.hit || []).filter((q) => aliveFoe(g, h, q, map) && dist(h.x, h.y, q.x, q.y) <= reach)
    .sort((a, b) => dist(h.x, h.y, a.x, a.y) - dist(h.x, h.y, b.x, b.y))[0];
  c.hit = null;
  if (o) lungeTo(h, o, 0.15);
  h.swing = 0.4;
  laterFor(h, g, o ? 0.15 : 0, () => {
    if (h.map !== map || h.down > 0) return;
    const prev = h.cast;
    h.cast = cast;
    try {
      skNear(g, h, h.x, h.y, S.slamR).forEach((q) => {
        const mark = branded(q);
        if (mark) unbrand(q);
        strikeAny(g, h, q, skillBase(h) * S.mul3 * (mark ? 1 + WS.shadow.passive.bonus : 1));
        if (mark) fx(g, map, { kind: "call", x: q.x, y: q.y - 90, text: "낙인 폭발", color: "#e3a6ff", t: 0.8, life: 0.8 });
      });
    } finally { h.cast = prev; }
    fx(g, map, { kind: "sk_px_shslam", x: h.x + h.dir * 30, y: h.y, r: S.slamR, dir: h.dir, t: 0.8, life: 0.8, snd: "boom" });   // pixelfx 내려치기(skillPxArt.js)
    g.shake = Math.max(g.shake, 0.35);
  });
}

/* 신성검 — 반격 자세에서 맞으면 막고 벤다. 그 뒤 X 내려치기 · 평타 밀어내기 */
function holyCounter(g, h) {
  const S = WS.holy.skill, w = wsOf(h), map = h.map;
  const cast = w.cmb.cast;
  w.cmb = { sp: "holy", st: 2, t: S.gap, el: 0, cast };
  h.inv = Math.max(h.inv || 0, S.inv);            // 여러 번 치는 공격도 그 순간은 막는다
  fx(g, map, { kind: "call", x: h.x, y: h.y - 110, text: "반격!", color: "#ffe39a", t: 0.8, life: 0.8, snd: "crit", who: h.pi });
  withCast(h, cast, () => laterFor(h, g, 0.05, () => {
    if (h.map !== map || h.down > 0) return;
    const list = skNear(g, h, h.x, h.y, S.r);
    if (list[0]) h.dir = list[0].x < h.x ? -1 : 1;
    list.forEach((o) => { strikeAny(g, h, o, skillBase(h) * S.mul); ccAny(g, h, o, { stun: S.stun }); });
    fx(g, map, { kind: "sk_shadowslash", tone: "holy", x: h.x + h.dir * 26, y: h.y - 34, r: S.r, a: h.dir > 0 ? 0 : Math.PI, dir: 1, t: 0.32, life: 0.32, snd: "slash" });
    fx(g, map, { kind: "nova", x: h.x, y: h.y - 20, r: S.r, color: "#ffe9a8", n: 14, t: 0.5, life: 0.5 });
    g.shake = Math.max(g.shake, 0.4);
    h.swing = 0.3;
  }));
}
function holySlam(g, h, S) {
  const w = wsOf(h), map = h.map, A = S.slam;
  w.cmb = null;
  const [ax, ay] = aimTo(g, h, A.at + A.r);
  const [x, y] = lineEnd(h, ax, ay, A.at);
  skNear(g, h, x, y, A.r).forEach((o) => { strikeAny(g, h, o, skillBase(h) * A.mul); ccAny(g, h, o, { stun: A.stun }); });
  fx(g, map, { kind: "sk_slam", tone: "holy", x, y, r: A.r, t: 0.7, life: 0.7, snd: "boom" });
  fx(g, map, { kind: "pillar", x, y, r: 70, h: 190, t: 0.7, life: 0.7 });
  g.shake = Math.max(g.shake, 0.6);
  h.swing = 0.4;
}
// 평타 키로 이어 누름 — 신성검 반격 뒤면 밀어내기. 썼으면 true(평타는 나가지 않는다)
function comboPush(g, h) {
  const w = h.ws, c = w && w.cmb;
  if (!c || c.sp !== "holy" || c.st !== 2 || heldSpecial(h) !== "holy") return false;
  return withCast(h, c.cast, () => comboPushHit(g, h));
}
function comboPushHit(g, h) {
  const w = h.ws;
  const A = WS.holy.skill.push, map = h.map;
  w.cmb = null;
  const [ax, ay] = aimTo(g, h, A.len);
  skLine(g, h, ax, ay, A.len, A.width).forEach((o) => {
    strikeAny(g, h, o, skillBase(h) * A.mul);
    ccAny(g, h, o, { kb: [ax, ay, A.dist] });
  });
  const [x1, y1] = lineEnd(h, ax, ay, A.len);
  fx(g, map, { kind: "sk_holybeam", x: h.x, y: h.y - 30, x0: h.x, y0: h.y - 30, x1, y1: y1 - 30, w: A.width * 0.5, t: 0.5, life: 0.5, snd: "boom" });
  g.shake = Math.max(g.shake, 0.4);
  h.swing = 0.3;
  return true;
}

/* 별자리 활 — 조준한 만큼 센 한 줄 화살 */
function starShot(g, h, S, c) {
  const w = wsOf(h), map = h.map;
  w.cmb = null;
  const power = 1 + (S.max - 1) * Math.min(1, c.el / S.full);
  const [ax, ay] = faceDir(h);
  const list = skLine(g, h, ax, ay, S.len, S.width);
  list.forEach((o) => strikeAny(g, h, o, skillBase(h) * S.mul * power));
  advAimShot(advEngine, g, h, list);              // 명사수 시험
  if (!list.length) weaponMiss(h);
  const [x1, y1] = lineEnd(h, ax, ay, S.len);
  fx(g, map, { kind: "sk_pierce", tone: "star", x: h.x, y: h.y - 34, x0: h.x, y0: h.y - 34, x1, y1: y1 - 34, w: S.width * (0.6 + 0.4 * power / S.max), t: 0.55, life: 0.55, snd: "shot" });
  if (power >= S.max - 0.01) fx(g, map, { kind: "call", x: h.x, y: h.y - 120, text: "완전 조준!", color: "#d8e4ff", t: 0.8, life: 0.8, who: h.pi });
  g.shake = Math.max(g.shake, 0.25 + 0.15 * power);
  w.wcd = S.cd * worldCooldownMul(h);
  h.swing = 0.35;
}
/* 용암 활 — 1타가 맞은 뒤 다시 누르면 관통 화살 */
function lavaPierce(g, h, S, w) {
  const map = h.map;
  w.cmb = null;
  const full = w.mark >= WS.lava_bow.passive.max;
  const [ax, ay] = faceDir(h);
  const hits = skLine(g, h, ax, ay, S.len, S.width);
  hits.forEach((o) => strikeAny(g, h, o, skillBase(h) * S.mul2 * (full ? S.mark3 : 1)));
  advAimShot(advEngine, g, h, hits);              // 명사수 시험
  if (full) { w.mark = 0; w.markT = 0; }          // 표식 3을 썼다 — 꿰뚫은 화살로는 다시 쌓지 않는다
  const [x1, y1] = lineEnd(h, ax, ay, S.len);
  fx(g, map, { kind: "sk_pierce", tone: "lava", x: h.x, y: h.y - 34, x0: h.x, y0: h.y - 34, x1, y1: y1 - 34, w: full ? 30 : 20, t: 0.5, life: 0.5, snd: "boom" });
  if (full) fx(g, map, { kind: "call", x: h.x, y: h.y - 120, text: "표식 관통!", color: "#ffb27a", t: 0.8, life: 0.8, who: h.pi });
  g.shake = Math.max(g.shake, full ? 0.5 : 0.3);
  h.swing = 0.35;
}
/* 황금 날개 활 — 2 앞으로 나아가며 화살 · 3 부채꼴 화살. 단계마다 사거리 안의 가장 가까운 적을 겨눈다(goldAim) */
function goldArrow(g, h, S, ax, ay, mul, onHit, onMiss) {
  missile(g, h, { ax, ay, v: S.v, range: S.range, r: S.hitR, style: "gold", snd: "shot",
    hit: (o) => { strikeAny(g, h, o, skillBase(h) * mul); if (onHit) onHit(o); }, miss: onMiss });
}
// 황금 날개 활은 사거리(range) 안의 가장 가까운 적을 스스로 겨눈다 — 없으면 바라보는 쪽. 단계마다 다시 겨눈다
function goldAim(g, h, S, c) {
  [c.ax, c.ay] = aimTo(g, h, S.range);
}
function goldStep(g, h, S, c) {
  const w = wsOf(h);
  goldAim(g, h, S, c);
  h.dvx = (c.ax * S.fwd) / 0.2; h.dvy = (c.ay * S.fwd) / 0.2; h.dash = 0.2;
  h.dir = c.ax < 0 ? -1 : c.ax > 0 ? 1 : h.dir;
  c.st = 0; c.t = S.range / S.v + S.gap;
  goldArrow(g, h, S, c.ax, c.ay, S.mul,
    () => { if (w.cmb !== c) return; c.h2 = 1; if (c.h1) { c.st = 3; c.t = S.gap; say(g, h.map, h.x, h.y - 96, "연계 — 다시 눌러 부채꼴", "#ffe39a"); } else w.cmb = null; },
    () => { if (w.cmb === c) w.cmb = null; });
  fx(g, h.map, { kind: "sk_wingdash", x: h.x, y: h.y - 30, a: angOf(c.ax, c.ay), t: 0.4, life: 0.4, snd: "slash" });
  h.swing = 0.3;
}
function goldFan(g, h, S, c) {
  const w = wsOf(h);
  w.cmb = null;
  goldAim(g, h, S, c);
  const a0 = Math.atan2(c.ay, c.ax);
  for (let k = 0; k < S.fan; k++) {
    const a = a0 + (k / (S.fan - 1) - 0.5) * 2 * S.spread;
    goldArrow(g, h, S, Math.cos(a), Math.sin(a), S.fanMul);
  }
  fx(g, h.map, { kind: "sk_wingdash", x: h.x, y: h.y - 30, a: angOf(c.ax, c.ay), big: 1, t: 0.6, life: 0.6, snd: "boom" });
  h.swing = 0.35;
}
/* 은하 지팡이 — 균열마다 가까운 적에게 평타. 적이 없으면 그 자리에서 터진다 */
function riftFire(g, h, S) {
  const mine = myRifts(g, h), map = h.map;
  g.rifts = g.rifts.filter((r) => !mine.includes(r));
  wsOf(h).cmb = null;
  const dmg = jobOf(h).dmg * heroDmgMul(h) * S.basic;
  mine.forEach((r) => {
    cutFx(g, map, r.fid);
    const [o] = foesNear(g, h, r.x, r.y, S.reach, 1);
    if (!o) return riftBoom(g, r);
    fx(g, map, { kind: "sk_missile", style: "void", x: r.x, y: r.y - 30, x0: r.x, y0: r.y - 30, x1: o.x, y1: o.y - 30, t: 0.22, life: 0.22, snd: "orb" });
    laterFor(h, g, 0.22, () => { if (aliveFoe(g, h, o, map) && h.map === map) strikeAny(g, h, o, dmg); });
  });
  h.swing = 0.3;
  fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: "균열 사격", color: "#cbb8ff", t: 0.7, life: 0.7, who: h.pi });
}

// 지팡이 · 활 무기 스킬 — 앞(바라보는 쪽)으로 쏜다. 쓰지 못했으면 false
function rangedSkill(g, h, sp, S, w) {
  const map = h.map, mag = SKILL_USE.base * magMul(h), phys = skillBase(h);
  if (sp === "flame_staff") {                     // 화염방사 — 2초 동안 앞으로 뿜는다 · 가까울수록 세다 · 느려진다
    const [ax, ay] = faceDir(h);
    fx(g, map, { kind: "sk_flamer", x: h.x, y: h.y, src: h.pi, ax, ay, len: S.len, half: S.half, t: S.dur, life: S.dur, snd: "boom" });
    const n = Math.round(S.dur / S.tick);
    for (let k = 0; k < n; k++) {
      laterFor(h, g, k * S.tick, () => {
        if (h.map !== map || h.down > 0) return;
        skArc(g, h, ax, ay, S.len, S.half).forEach((o) => {
          const d = Math.min(1, dist(h.x, h.y, o.x, o.y) / S.len);
          strikeAny(g, h, o, mag * S.mul * (S.near + (S.far - S.near) * d));
          ccAny(g, h, o, { slow: S.slow, slowAmt: S.slowAmt });
        });
      });
    }
    return true;
  }
  if (sp === "fury_staff") {                      // 용의 격노 — 영상 그대로: 마법진 → 초승달 베기 → 화염구 폭발 → 폭발 자리에서 화염 광선
    const [ax, ay] = faceDir(h), a = angOf(ax, ay);
    const [bx, by] = lineEnd(h, ax, ay, S.burst.ahead);
    // 연출은 한 통 — 단계마다 시간은 furyArt.js 가 같은 S 로 그린다(메시지를 늘리지 않는다)
    fx(g, map, { kind: "sk_fury", x: h.x, y: h.y, a, bx, by, t: S.life, life: S.life, snd: "slash" });
    laterFor(h, g, S.slash.at, () => {
      if (h.map !== map || h.down > 0) return;
      skArc(g, h, ax, ay, S.slash.r, S.slash.half).forEach((o) => {
        strikeAny(g, h, o, mag * S.slash.mul);
        fx(g, map, { kind: "sk_fury_hit", x: o.x, y: o.y - 30, t: 0.35, life: 0.35 });   // 맞은 자리 십자 섬광
      });
    });
    laterFor(h, g, S.burst.at, () => {
      if (h.map !== map || h.down > 0) return;
      skNear(g, h, bx, by, S.burst.r).forEach((o) => strikeAny(g, h, o, mag * S.burst.mul));
      g.shake = Math.max(g.shake, 0.35);
      fx(g, map, { kind: "sk_fury_hit", x: bx, y: by - 30, big: 1, t: 0.4, life: 0.4, snd: "boom" });
    });
    laterFor(h, g, S.beam.at, () => {
      if (h.map !== map || h.down > 0) return;
      skFrom(g, h, bx, by, ax, ay, S.beam.len, S.beam.width).forEach((o) => strikeAny(g, h, o, mag * S.beam.mul));   // 광선은 폭발 자리에서 앞으로
      g.shake = Math.max(g.shake, 0.3);
    });
    return true;
  }
  if (sp === "thunder_staff") {                   // 전류 방출 — 마법진 뒤 앞으로 구체
    const [ax, ay] = faceDir(h);
    fx(g, map, { kind: "sk_charge", x: h.x + ax * 30, y: h.y - 34 + ay * 30 * RPG.squash, a: angOf(ax, ay), t: S.charge + 0.2, life: S.charge + 0.2, snd: "zap" });
    laterFor(h, g, S.charge, () => {
      if (h.map !== map || h.down > 0) return;
      missile(g, h, { ax, ay, v: S.v, range: S.range, r: S.hitR, style: "zap", snd: "zap",
        hit: (o) => {
          strikeAny(g, h, o, mag * S.mul);
          const P = WS.thunder_staff.passive, pvp = isHeroT(o);
          w.zap = Math.min(P.max, w.zap + 1); w.zapT = P.fade;
          w.zapKey = focKey(pvp ? null : o, pvp ? o : null); w.zapWin = S.win; w.zapCast = h.cast;
          fx(g, map, { kind: "burst", x: o.x, y: o.y - 30, r: 30, color: "#cfe0ff", n: 10, t: 0.4, life: 0.4 });
          fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: `전류 ${w.zap} — 평타로 폭발`, color: "#cfe0ff", t: 0.8, life: 0.8, who: h.pi });
        } });
    });
    return true;
  }
  if (sp === "galaxy_staff") {                    // 차원 붕괴 — 맞으면 속박 · 빗나가면 균열
    const [ax, ay] = faceDir(h);
    missile(g, h, { ax, ay, v: S.v, range: S.range, r: S.hitR, style: "void", snd: "orb",
      hit: (o) => {
        ccAny(g, h, o, { bind: S.bind });
        strikeAny(g, h, o, mag * S.mul);
        fx(g, map, { kind: "sk_bind", x: o.x, y: o.y, r: 50, t: S.bind, life: S.bind, snd: "boom" });
      },
      miss: (x, y) => {
        addRift(g, h, x, y, S.keep);
        w.cmb = { sp: "galaxy_staff", st: 2, t: S.gap, el: 0, cast: h.cast };
      } });
    return true;
  }
  if (sp === "holy_staff") {                      // 성역 방출 — 보호막을 모두 써서 앞으로 · 맞으면 띄운다
    const jb = jbOf(h);
    if (!(jb.sh > 0)) { say(g, map, h.x, h.y - 90, "보호막이 있어야 합니다 · 평타를 맞히면 쌓입니다", "#d9c9a6"); return false; }
    const frac = Math.min(WS.holy_staff.passive.cap, jb.sh / h.max);
    jb.sh = 0; jb.shT = 0;
    const len = S.len0 + S.lenPer * frac, wid = S.w0 + S.wPer * frac;
    const [ax, ay] = faceDir(h);
    skLine(g, h, ax, ay, len, wid).forEach((o) => { ccAny(g, h, o, { air: S.air }); strikeAny(g, h, o, mag * (S.mul0 + S.mulPer * frac)); });
    const [x1, y1] = lineEnd(h, ax, ay, len);
    fx(g, map, { kind: "sk_holybeam", x: h.x, y: h.y - 30, x0: h.x, y0: h.y - 30, x1, y1: y1 - 30, w: wid * 0.6, t: 0.7, life: 0.7, snd: "boom" });
    fx(g, map, { kind: "call", x: h.x, y: h.y - 120, text: `보호막 ${Math.round(frac * 100)}% 방출`, color: "#fff1c4", t: 0.8, life: 0.8, who: h.pi });
    g.shake = Math.max(g.shake, 0.3 + frac);
    return true;
  }
  if (sp === "lava_bow") {                        // 관통 연사 1타 — 빠른 화살
    const [ax, ay] = faceDir(h);
    const c = (w.cmb = { sp, st: 0, t: S.range / S.v + 0.2, el: 0, cast: h.cast });
    w.markT = Math.max(w.markT, w.mark > 0 ? WS.lava_bow.passive.fade : 0);
    missile(g, h, { ax, ay, v: S.v, range: S.range, r: S.hitR, style: "lava", snd: "shot",
      hit: (o) => {
        strikeAny(g, h, o, phys * S.mul1);
        advAimShot(advEngine, g, h, [o]);         // 명사수 시험
        if (w.cmb === c) { c.st = 2; c.t = S.gap; fx(g, map, { kind: "call", x: h.x, y: h.y - 104, text: "다시 눌러 관통", color: "#ffb27a", t: 0.7, life: 0.7, who: h.pi }); }
      },
      miss: () => { if (w.cmb === c) w.cmb = null; advAimShot(advEngine, g, h, []); } });
    return true;
  }
  if (sp === "shadow_bow") {                      // 잔영 추격 — 맞으면 띄우고 잔영 화살이 따라간다(패시브)
    const [ax, ay] = faceDir(h);
    missile(g, h, { ax, ay, v: S.v, range: S.range, r: S.hitR, style: "shadow", snd: "shot",
      hit: (o) => {
        ccAny(g, h, o, { air: S.air });
        strikeAny(g, h, o, phys * S.mul);
        advAimShot(advEngine, g, h, [o]);         // 명사수 시험
        fx(g, map, { kind: "burst", x: o.x, y: o.y - 30, r: 34, color: "#b9a0e8", n: 12, t: 0.5, life: 0.5 });
      },
      miss: () => advAimShot(advEngine, g, h, []) });
    return true;
  }
  if (sp === "gold_bow") {                        // 비상 연계 1 — 뒤로 도약하며 앞으로 화살
    const [ax, ay] = aimTo(g, h, S.range);        // 사거리 안의 가장 가까운 적 — 없으면 바라보는 쪽
    const c = (w.cmb = { sp, st: 0, t: S.time + S.gap, el: 0, cast: h.cast, ax, ay, h1: 0, h2: 0 });
    h.dvx = (-ax * S.back) / S.time; h.dvy = (-ay * S.back) / S.time; h.dash = S.time;
    h.inv = Math.max(h.inv || 0, S.time);
    goldArrow(g, h, S, ax, ay, S.mul, () => { if (w.cmb === c) c.h1 = 1; });
    laterFor(h, g, S.time, () => { if (w.cmb === c && c.st === 0) c.st = 2; });   // 내려앉았다 — 다음 입력
    fx(g, map, { kind: "sk_wingdash", x: h.x, y: h.y - 30, a: angOf(-ax, -ay), t: 0.4, life: 0.4 });
    return true;
  }
  return false;
}
// 번개 지팡이 전류 폭발 — 구체가 맞은 적을 평타로 쳤다
function zapBoom(g, h, o) {
  const S = WS.thunder_staff.skill, w = wsOf(h), map = h.map;
  const r = w.zap >= WS.thunder_staff.passive.max ? S.boomR3 : S.boomR;
  const dmg = SKILL_USE.base * magMul(h) * S.boom * (1 + w.zap * S.perZap);
  const x = o.x, y = o.y;
  laterFor(h, g, 0, () => { if (h.map === map) noProc(() => foesNear(g, h, x, y, r).forEach((q) => strikeAny(g, h, q, dmg))); });
  fx(g, map, { kind: "sk_zapboom", x, y: y - 20, r, t: 0.6, life: 0.6, snd: "zap" });
  g.shake = Math.max(g.shake, 0.35 + w.zap * 0.08);
}
/* ── 한 걸음 ───────────────────────────────────────────── */
function stepHeroes(g, dt) {
  refreshPowerCircles(g,dt);
  g.heroes.forEach((h) => {
    if (!h || trading(h)) return;
    if (HALT.has(h.map)) { h.moving = 0; return; }   // 룬 보스 각성 — 시간이 멈춘 동안 아무것도 돌지 않는다
    setFxBy(h.pi);
    const cdt = inAbyss(h) && HOLD.has(h.map) ? 0 : dt;   // 심연의 탑 카드 고르기 · 출발 대기 — 모든 쿨타임 · 버프 · 정령 시간이 멈춘다(11월 9일)
    if (h.ac) { if (!inAbyss(h)) acEnd(g, h); else if (!HOLD.has(h.map)) acTick(g, h, dt, abyssRunOf(g, h)); }   // 심연의 탑 강화 카드 — 탑을 나오면 지운다
    h.flash = Math.max(0, h.flash - dt);
    h.swing = Math.max(0, h.swing - dt);
    h.buff = Math.max(0, h.buff - cdt);
    trimCds(g, h);                                 // 방금 쓴 스킬의 대기 — 룬 · 물약 감소
    tickBuffs(h, cdt);                             // 버프 물약 시간
    const hpm = boostOf(h, "hpm");                 // 최대 체력 물약 — 끝나거나 룬 던전에 들어가면 최대 체력을 되돌린다
    if (hpm !== (h.hpmOn || 0)) { h.hpmOn = hpm; refreshHp(h, false); }
    armorTick(h, cdt, (id) => g.mobs.find((m) => m.id === id && !m.dead && m.map === h.map));   // 방어구 효과 시간
    if (h.scd) for (const k in h.scd) h.scd[k] = Math.max(0, h.scd[k] - cdt);   // 산 스킬 대기 시간
    tickWeapon(g, h, cdt);                         // 전설 무기 · 직업 스킬 효과 시간
    tickAdv(advEngine, g, h, cdt);                 // 전직 스킬 대기 · 중첩 · 철벽 방어 · 정령
    tickBloodTrial(bloodJobEngine, g, h, cdt);     // BLOOD-001 해금 시험 — 연구시설 밖이면 빌린 값을 거둔다
    tickBloodJob(bloodJobEngine, g, h, cdt);
    tickRq(requiemEngine, g, h, cdt);       // BLOOD-001 — 혈흔 · 차징 · 적혈탄
    tickGamblerTrial(gamblerEngine, g, h, cdt);    // Gambler 002 해금 시험 — 뒷방 밖이면 빌린 값을 거둔다
    tickGambler(gamblerEngine, g, h, cdt);         // Gambler 002 — 칩 · 코인 · 보호막 · 장판
    tickEq(eqEngine, g, h, cdt);                   // Engineer 003 획득 루트 — 미믹 · 위험 장치 · 최종 시험 · 계약(빌린 기술은 tickEngineer 앞에서)
    tickEngineer(engineerEngine, g, h, cdt);       // Engineer 003 — 전력 · 과열 · 펄스 · 설치물
    tickNq(nqEngine, g, h, cdt);                   // Necromancer 004 획득 루트 — 의식 · 미믹 · 빛 띠 · 시험 · 계승
    tickIq(eqEngine, g, h, cdt);                   // Illusionist 005 획득 루트 — 최종 시험(테스트 서버 표시 h.ilt)
    tickWq(nqEngine, g, h, cdt);                   // Wyvern Knight 006 획득 루트 — 세 시련 · 결투(테스트 서버 표시 h.wyt)
    tickKq(eqEngine, g, h, cdt);                   // Kitsune 009 획득 루트
    tickWmq(eqEngine, g, h, cdt);                  // Weapon Master 008 획득 루트
    tickLq(eqEngine, g, h, cdt);                   // Leviathan 007 획득 루트 — 퍼즐 · 붕괴 탈출 · 해금(테스트 서버 표시 h.lvt)
    tickNecro(necroEngine, g, h, cdt);             // Necromancer 004 — 영혼 · 그림자 · 예약 타격 · 영역
    tickWyvernJob(wyvernEngine, g, h, cdt);        // Wyvern Knight 006 — 용혈 · 와이번 · 예약 타격 · 변신
    tickLeviathan(leviathanEngine, g, h, cdt);     // Leviathan 007 — 대기 · 연타 · 스킬 진행 · 회피
    h.kst = g.test ? 1 : 0;                       // Kitsune 009 — 테스트 서버 표시(12월 12일). 12월 15일부터 실제 게임은 KITSUNE.live 로 켜진다
    tickKitsune(leviathanEngine, g, h, cdt);
    tickRt(dqEngine, g, h, cdt);                   // 012 · 013 · 014 획득 루트 — 시험 · 계승(빌린 기술은 세 직업 판정 앞에서)
    tickCheckmater(leviathanEngine, g, h, cdt);    // CHECKMATER 012 — 예약 타격 · 남은 기물 · 체크
    tickBlackdragon(leviathanEngine, g, h, cdt);   // BLACK DRAGON 014 — 기술 · 역린개방 · 예약 타격
    tickWukong(leviathanEngine, g, h, cdt);        // WUKONG 013 — 기술 · 분노 · 예약 타격
    tickDq(dqEngine, g, h, cdt);
    tickSxQuest(sxEngine, g, h, cdt);              // 총사 2차 각성 — 시험 · 과녁 · 병사 · 그레이브
    tickSx(specEngine, g, h, cdt);                 // 섬멸자 — 판정 객체 h.spec(각성한 총사 · 시험 맵)                   // 010 · 011 획득 루트 — 진입 의식 · 막 · 계약(빌린 기술은 무희 판정 앞에서)
    tickDancer(dancerEngine, g, h, cdt);           // 010 · 011 — 꽃 · 나비 · 체온 · 기술 진행 · 변신       // Kitsune 009 — 요력 · 요인 · 기술 진행 · 현신
    h.wmt = g.test ? 1 : 0;                       // Weapon Master 008 — 테스트 서버 표시(12월 11일). 12월 15일부터 실제 게임은 WEAPONMASTER.live 로 켜진다
    tickWeaponmaster(leviathanEngine, g, h, cdt);  // Weapon Master 008 — 무기별 대기 · 날아간 무기 · 기술 진행(엔진은 레비아탄과 같다)
    tickIllusion(illusionEngine, g, h, cdt);       // Illusionist 005 — 트릭 · 카드 · 스킬 진행 · 잔상 · 거울 집
    if (h.admin && h.coins < ADMIN.coins) h.coins = ADMIN.coins;   // 관리자는 쓴 만큼 바로 다시 찬다
    if (h.admin && h.bag && MATERIALS.some((m) => (h.bag.m[m.id] || 0) < matMax(m.id))) {   // 보스 재료 · 강화석도 늘 가득(쓰거나 팔면 바로 다시 찬다 · 심연 화폐는 99,999)
      MATERIALS.forEach((m) => { h.bag.m[m.id] = matMax(m.id); });
      h.bag.v += 1;
    }
    if (!h.admin && h.loaded && h.st.str > 0 && hiddenOf(h)) h.st = { ...h.st, int: Math.min(statCap(g), h.st.int + h.st.str), str: 0 };   // 히든 직업 — 찍은 물리력을 공격력(마법력 칸)으로 옮긴다. 상한을 넘는 몫은 남은 포인트로 돌아간다
    if (h.admin && STAT_IDS.some((k) => h.st[k] < statCap(g))) { h.st = maxStats(statCap(g)); refreshHp(h, true); }   // 초기화 물약을 마셔도 다시 최대
    h.guard = Math.max(0, h.guard - cdt);
    h.numT = Math.max(0, h.numT - dt);
    h.gateCd = Math.max(0, h.gateCd - dt);
    h.inv = Math.max(0, (h.inv || 0) - cdt);
    h.dashCd = Math.max(0, (h.dashCd || 0) - cdt);
    h.pvpT = Math.max(0, (h.pvpT || 0) - dt);
    h.tauntT=Math.max(0,(h.tauntT||0)-dt);
    const forced=g.heroes[h.tauntBy];
    if(h.tauntT>0&&forced&&forced.map===h.map&&forced.down<=0&&isPvp(h.map)){
      const dx=forced.x-h.x,dy=(forced.y-h.y)/RPG.squash;
      h.hold=dist(h.x,h.y,forced.x,forced.y)>75?[...(Math.abs(dx)>20?[dx>0?'right':'left']:[]),...(Math.abs(dy)>20?[dy>0?'down':'up']:[])]:[];
    }else if(h.tauntBy>=0){h.tauntBy=-1;h.tauntT=0;h.hold=[];stopMove(h);}

    if (h.down > 0) {
      if (h.dvs >= 0) return;                     // 결투에서 쓰러졌다 — 결투가 끝나면 원래 자리로 돌아간다(tickDuels)
      h.down -= dt;
      if (h.down <= 0 && h.sa) return void soloRise(soloEngine, g, h);   // 솔로 아레나 — 제 출발 자리에서
      if (h.down <= 0) {                          // 광장에서 다시 일어난다
        h.down = 0;
        h.map = "plaza";
        [h.x, h.y] = MAPS.plaza.spawn;
        stopMove(h);
        h.hp = h.max;
        fx(g, "plaza", { kind: "heal", x: h.x, y: h.y - 56, text: "다시 일어남", t: 0.9, life: 0.9, snd: "bless", who: h.pi });
      }
      return;
    }
    const previousCalm = h.calm;
    h.calm += dt;
    const duelRest = inDuel(h);   // 결투장 자동 회복은 회복량 감소를 다시 곱하지 않는다
    const regenDt = duelRest ? Math.max(0, h.calm - Math.max(previousCalm, DUEL.calm)) : dt;
    runeStep(g, h, dt);                            // 룬 — 시계 · 걸은 거리 · 둘레 몹 · 조건 이동 속도
    const noRegen = isRuneDg(h.map);               // 룬 던전 — 자연 회복 없음(회복의 룬 효과도)
    const regenGo = !noRegen && h.calm >= (duelRest ? DUEL.calm : RPG.calm) && (!duelRest || DUEL.calmRegen > 0);
    const rr = noRegen ? 1 : runeRegen(h, regenGo && h.hp < h.max, !!(h.dest || (h.hold && h.hold.length)));
    if (regenGo) h.hp = Math.min(h.max, h.hp + acHealed(h, h.max * (duelRest ? DUEL.calmRegen : RPG.calmRegen) * regenDt * healCut(h) * rr));   // 강화 카드 · 룬 — 받는 회복량
    if (h.dash > 0) dashStep(h, dt);                // 대쉬 중에는 걷지 않고 달려 나간다
    else rpgWalk(h, dt);
    if (h.gath) {                                   // 약초 채집(alchemy.js) — 움직이면 취소, 다 되면 그 자리가 나 있을 때만 받는다
      const r = tickGather(g, h, dt);
      if (r && r.cancel) sys(g, h.pi, `${r.cancel}.`);
      else if (r) {
        const name = MAT_BY_ID[r.kind] ? MAT_BY_ID[r.kind].name : r.kind;
        fx(g, h.map, { kind: "text", x: h.x, y: h.y - 90, text: r.n ? `${name} +${r.n}` : `${name}이 가득 찼습니다`, color: "#cfe6c4", t: 0.9, life: 0.9, snd: "coin", who: h.pi });
      }
    }

    // 문에 들어서면 반대쪽 맵으로 옮겨 간다
    if (h.gateCd <= 0) {
      let gate = gatesOf(g, MAPS[h.map]).find((q) => dist(h.x, h.y, q.x, q.y) <= q.r);
      if (gate && gate.minLv && h.lv < gate.minLv && !h.admin) {   // 800~1200 첫 지역은 800 · 크리스마스 첫 지역은 1200 부터(기존 사냥터는 그대로)
        const dx = h.x - gate.x, dy = h.y - gate.y, d = Math.hypot(dx, dy) || 1;
        h.x = gate.x + dx / d * (gate.r + 40); h.y = gate.y + dy / d * (gate.r + 40);
        stopMove(h); h.gateCd = 1.2;
        sys(g, h.pi, `${MAPS[gate.to].name}은 ${gate.minLv}레벨부터 들어갈 수 있습니다.`);
        gate = null;
      }
      if (gate && gate.storyGate && !storyGateOpen(h, gate.to)) {   // 아직 이야기가 닿지 않은 장소 — 문 밖으로 밀어낸다
        const dx = h.x - gate.x, dy = h.y - gate.y, d = Math.hypot(dx, dy) || 1;
        h.x = gate.x + dx / d * (gate.r + 40); h.y = gate.y + dy / d * (gate.r + 40);
        stopMove(h); h.gateCd = 1.2;
        sys(g, h.pi, storyGateWhy(gate.to));
        gate = null;
      }
      if (gate) {
        h.map = gate.to;
        [h.x, h.y] = gate.at;
        stopMove(h);                              // 문을 지나면 가던 목적지는 버린다
        h.gateCd = 1;
        fx(g, h.map, { kind: "ring", x: h.x, y: h.y - 10, r: 50, color: "#bfe6ff", t: 0.5, life: 0.5 });
      }
    }

    h.sk = Math.max(0, h.sk - cdt);
    h.cd = Math.max(0, h.cd - cdt);
    h.fireQ = Math.max(0, h.fireQ - cdt);
    if (bloodSwordOn(h)) { h.fireQ = 0; return; }    // BLOOD-001 혈검을 든 동안 — 누르고 있는 평타 · 자동 평타는 원래 무기로 치지 않는다(베기는 rpgFire 의 새 누름만)
    if (waBusy(h)) {                              // 웨폰마스터 각성 시험장 — 평타는 시험 동작(장치만 반응한다, 피해 없음)
      if (h.cd <= 0 && (h.fire || h.fireQ > 0)) { const gap = waBasic(eqEngine, g, h); if (gap) { h.cd = gap; h.swing = 0.2; h.fireQ = 0; } }
      return;
    }
    if (h.cd > 0 || MAPS[h.map].safe || stormBusy(h)) return;
    const force = !!h.fire || h.fireQ > 0;          // 스페이스 — 사거리 안에 아무도 없어도 친다
    if ((!h.auto || isPvp(h.map)) && !force) return;   // 결투장에서는 자동 평타를 끈다
    if (ccLocked(h)) return;                      // 결투에서 경직 · 띄움 — 치지 못한다
    acBasic(g, h, () => stepBasic(g, h, force));   // 심연의 탑 강화 카드가 평타 한 번을 따라간다(탑 밖이면 그대로 부른다)
  });
}
// 평타 — 직업마다 제 평타를 낸다. 나갔으면 h.cd 가 걸린다
function stepBasic(g, h, force) {
  if (h.spec && h.map === SANDBOX.id) return h.spec.basic(force);
  if (sxOn(h)) { if (h.map !== "sx_range" || force) sxBasic(specEngine, g, h, force); if (h.cd > 0) h.cd /= aspdOf(h); return; }   // 섬멸자 — 권총(사격장은 자동 평타를 끈다)
  if (gamblerOn(h)) {                           // Gambler 002 — 평타는 황금 칩(무기 평타 없음 · 간격 0.5초)
    if (gamblerBasic(gamblerEngine, g, h, force)) { h.cd = GM_CHIP.gap / aspdOf(h); h.swing = 0.25; h.fireQ = 0; }
    return;
  }
  if (engineerOn(h)) {                          // Engineer 003 — 평타는 펄스 발진(무기 평타 없음 · 간격 0.45초)
    if (engineerBasic(engineerEngine, g, h, force)) { h.cd = EN_PULSE.gap / aspdOf(h); h.swing = 0.2; h.fireQ = 0; }
    return;
  }
  if (wyvernOn(h)) {                            // Wyvern Knight 006 — 평타는 용조격(근접 · 무기 평타 없음 · 간격 0.55초)
    if (wyvernBasic(wyvernEngine, g, h, force)) { h.cd = WY_CLAW.gap / aspdOf(h); h.swing = WY_CLAW.swing; h.fireQ = 0; }
    return;
  }
  if (necroOn(h)) {                             // Necromancer 004 — 평타는 그림자 낫(근접 · 무기 평타 없음 · 간격 0.55초)
    if (necroBasic(necroEngine, g, h, force)) { h.cd = NC_SCYTHE.gap / aspdOf(h); h.swing = NC_SCYTHE.swing; h.fireQ = 0; }
    return;
  }
  if (leviathanOn(h)) {                         // Leviathan 007 — 평타는 심해의 파쇄격 3타
    if (leviathanBasic(leviathanEngine, g, h, force)) { h.cd = LV_SLASH.gap / aspdOf(h); h.fireQ = 0; }
    return;
  }
  if (dancerOn(h)) {                            // 010 홍연 부채춤 · 011 월백 검무 3타(간격은 타격마다)
    const gap = dancerBasic(dancerEngine, g, h, force);
    if (gap) { h.cd = gap / aspdOf(h); h.fireQ = 0; }
    return;
  }
  if (kitsuneOn(h)) {                           // Kitsune 009 — 평타는 청염조 3타(간격은 타격마다 동작 시간)
    const gap = kitsuneBasic(leviathanEngine, g, h, force);
    if (gap) { h.cd = gap / aspdOf(h); h.fireQ = 0; }
    return;
  }
  if (checkmaterOn(h)) {                        // CHECKMATER 012 — 평타는 기물 낙하(블라인드폴드 중에는 자리 찍기)
    const gap = checkmaterBasic(leviathanEngine, g, h, force);
    if (gap) { h.cd = gap / aspdOf(h); h.fireQ = 0; }
    return;
  }
  if (blackdragonOn(h)) {                       // BLACK DRAGON 014 — 발도 3타
    const gap = blackdragonBasic(leviathanEngine, g, h, force);
    if (gap) { h.cd = gap / aspdOf(h); h.fireQ = 0; }
    return;
  }
  if (wukongOn(h)) {                            // WUKONG 013 — 여의금고봉 3타
    const gap = wukongBasic(leviathanEngine, g, h, force);
    if (gap) { h.cd = gap / aspdOf(h); h.fireQ = 0; }
    return;
  }
  if (weaponmasterOn(h)) {                      // Weapon Master 008 — 평타는 손에 든 무기 종류(검 베기 · 화살 · 마탄)
    const gap = weaponmasterBasic(leviathanEngine, g, h, force);
    if (gap) { h.cd = gap / aspdOf(h); h.swing = 0.2; h.fireQ = 0; }
    return;
  }
  if (illusionOn(h)) {                          // Illusionist 005 — 평타는 절단 카드(무기 평타 없음 · 간격 0.5초)
    if (illusionBasic(illusionEngine, g, h, force)) { h.cd = IL_CARD.gap / aspdOf(h); h.swing = 0.2; h.fireQ = 0; }
    return;
  }
  if (force && comboPush(g, h)) { acNoBasic(); h.cd = heroCd(h); h.fireQ = 0; return; }   // 신성검 반격 뒤 평타 키 — 밀어내기
  if (heroAttack(g, h, force)) { h.cd = heroCd(h); h.swing = 0.25; h.fireQ = 0; weaponOnAttack(g, h); }
}

/* 걷는 속도(px/초) — 명사수 약점 포착(나보다 느린 적)이 견준다. 사람은 걷는 식 그대로(신발은 앞쪽 몫),
   몹은 종류마다 쫓는 속도 · 둔화 · 기절이면 0 */
const heroSpeed = (h) => walkSpeed(h, 1, 0) * (ccLocked(h) || (h.cc && h.cc.root > 0) ? 0 : 1);
const MOB_WALK = { rabbit: 160, wolf: 175, boar: BOAR.walk };   // 그 밖은 BRUTE 값 · 보스 AI 값, 모르면 180
function moveSpeedOf(o) {
  if (o.clone) return o.spd;
  if (isHeroT(o)) return heroSpeed(o);
  if (o.stun > 0 || o.freeze > 0 || o.type === "dummy") return 0;
  const base = (BRUTE[o.type] && BRUTE[o.type].walk) || (BOSS_AI[o.type] && BOSS_AI[o.type].walk) || MOB_WALK[o.type] || 180;
  return base * (o.boss ? 1.1 : 1) * (o.slow > 0 ? 0.5 : 1) * (o.ps > 0 ? 1 - o.psA : 1);
}
// 몹이 이 사람을 알아채는가 — 투명화 물약을 마신 사람은 보스도 일반 몹도 알아채지 못한다(공격해도 그대로)
const notices = (m, h) => !buffLeft(h, "hide") && !advHidden(h);   // 암살자 그림자 일섬(지정 불가)도 놓친다
function nearestHero(g, m, range) {
  const forced=g.heroes[m.tgt];if(m.taunt>0&&forced?.map===m.map&&forced.down<=0)return forced;
  let best = null, bd = range;
  g.heroes.forEach((h) => {
    if (!h || h.down > 0 || h.map !== m.map || !notices(m, h)) return;
    const d = dist(m.x, m.y, h.x, h.y);
    if (d < bd) { bd = d; best = h; }
  });
  return best;
}

// 몹 걷는 빠르기 배수 — 둔화(slow)가 우선, 없으면 차원의 지배자 4세트 공간 폭발 둔화(vslow · 20% 감소)
const mobSlow = (m, slowMul) => (m.slow > 0 ? slowMul : m.vslow > 0 ? 1 - WORLD_SET_BY_ID.void.slowAmt : 1) * (m.ps > 0 ? 1 - m.psA : 1);   // ps — 비율 둔화(레비아탄)
// 걸린 것 · 시간 — 모든 몹이 같다. 죽었거나 얼었거나 기절했으면 false
function tickMob(g, m, dt) {
  m.age += dt;
  m.calm += dt;
  const regen = isWorldBoss(m)||isGuildBoss(m) ? 0 : m.dg && m.boss ? MOB_REGEN.rate * DUNGEON.bossRegen : MOB_REGEN.rate;   // 던전 보스는 DUNGEON.bossRegen(0 이면 회복 없음)
  if (regen > 0 && m.calm >= MOB_REGEN.calm && m.hp < m.max) m.hp = Math.min(m.max, m.hp + m.max * regen * dt);
  m.flash = Math.max(0, m.flash - dt);
  m.slow = Math.max(0, m.slow - dt);
  if (m.vslow > 0) m.vslow = Math.max(0, m.vslow - dt);
  if (m.ps > 0) m.ps = Math.max(0, m.ps - dt);
  if (m.fear > 0) m.fear = Math.max(0, m.fear - dt);
  m.freeze = Math.max(0, m.freeze - dt);
  m.stun = Math.max(0, m.stun - dt);
  m.shred = Math.max(0, m.shred - dt);
  m.air = Math.max(0, (m.air || 0) - dt);        // 띄움 · 중력 속박 · 낙인(무기 스킬)
  m.bind = Math.max(0, (m.bind || 0) - dt);
  m.brand = Math.max(0, (m.brand || 0) - dt);
  if (m.taunt > 0) m.taunt = Math.max(0, m.taunt - dt);   // 기사 도발
  if (m.stun <= 0 && m.freeze <= 0) m.chase = 0; // 그림자 활 잔영 — 다음에 걸리면 다시 한 발
  if (m.kbT > 0) {                               // 밀려난다
    const t = Math.min(dt, m.kbT);
    m.x += m.kbx * t; m.y += m.kby * RPG.squash * t; m.kbT -= dt;
    keepIn(m, MAPS[m.map], m.rad * 0.5);
  }
  m.numT = Math.max(0, m.numT - dt);
  m.bumpCd = Math.max(0, m.bumpCd - dt);
  m.biteCd = Math.max(0, m.biteCd - dt);
  m.bite = Math.max(0, m.bite - dt);
  if (m.numT <= 0 && m.numAcc > 0) flushNum(g, m);
  if (m.burn > 0 || m.poison > 0) {              // 불과 독은 0.5초마다 한 번씩 깎는다
    m.dotT -= dt;
    if (m.dotT <= 0) {
      m.dotT = 0.5;
      if (m.burn > 0) hitMob(g, m.bby, m, m.bdps * 0.5 * (m.bst || 1), false, false, m.bsk ? "s" : true);   // 겹만큼(DOT_STACK)
      if (!m.dead && m.poison > 0) hitMob(g, m.pby, m, m.pdps * 0.5 * (m.pst || 1), false, false, m.psk ? "s" : true);
      if (m.dead) return false;
    }
    m.burn = Math.max(0, m.burn - dt);
    m.poison = Math.max(0, m.poison - dt);
    if (m.burn <= 0) m.bst = 0;                   // 다 풀리면 겹도 처음으로
    if (m.poison <= 0) m.pst = 0;
  }
  if (m.acB > 0 || m.acMk > 0) { acMobTick(g, m, dt); if (m.dead) return false; }   // 심연의 탑 강화 카드 — 출혈 · 표식
  if (m.freeze > 0 || m.stun > 0) { m.moving = 0; return false; }
  return true;
}

// 맵 가장자리에서 튕겨 나온다
function keepMob(m) {
  const M = MAPS[m.map];
  const bx = clamp(m.x, RPG.edge + 20, M.w - RPG.edge - 20), by = clamp(m.y, M.top + 10, M.h - RPG.edge);
  if (bx !== m.x) m.vx = -m.vx;
  if (by !== m.y) m.vy = -m.vy;
  m.x = bx; m.y = by;
}

/* 토끼 — 깡충깡충 돌아다니다 가끔 들이받는다. 대왕 토끼는 더 멀리서, 더 자주, 더 세게 들이받는다. */
function stepRabbit(g, m, dt) {
  const spd = mobSlow(m, 0.5);
  if (m.state !== "idle") {
    m.x += m.vx * spd * dt;
    m.y += m.vy * spd * RPG.squash * dt;
    if (Math.abs(m.vx) > 1) m.ax = m.vx < 0 ? -1 : 1;
  }
  // 들이받기 — 닿으면 아프고 튕겨 나온다
  if (m.state === "charge") {
    const tg = g.heroes[m.tgt];
    if (tg && tg.map === m.map && tg.down <= 0 && notices(m, tg) && dist(m.x, m.y, tg.x, tg.y) < m.rad + 13) {
      hurtHero(g, tg, m.dmg, m, "ml");
      fx(g, m.map, { kind: "burst", x: tg.x, y: tg.y - 24, r: 16 * m.size, color: "#ffd7c2", n: 5, t: 0.25, life: 0.25 });
      m.bumpCd = m.boss ? 2.4 : 3.5;
      m.state = "flee"; m.t = 0.5; m.vx = -m.vx * 0.6; m.vy = -m.vy * 0.6;
    }
  }
  m.t -= dt;
  if (m.t <= 0) {
    const near = m.bumpCd <= 0 ? nearestHero(g, m, m.boss ? 280 : 130) : null;
    if (near && Math.random() < (m.boss ? 0.75 : 0.3)) {
      const dx = near.x - m.x, dy = (near.y - m.y) / RPG.squash;
      const len = Math.hypot(dx, dy) || 1;
      const v = m.boss ? 320 : 240;
      m.state = "charge"; m.t = m.boss ? 1.0 : 0.7; m.tgt = near.pi;
      m.vx = (dx / len) * v; m.vy = (dy / len) * v;
    } else if (m.state === "idle") {
      const a = Math.random() * Math.PI * 2, v = 110 + Math.random() * 40;
      m.state = "hop"; m.t = 0.35 + Math.random() * 0.4;
      m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v;
    } else {
      m.state = "idle"; m.t = 0.6 + Math.random() * 1.6; m.vx = 0; m.vy = 0;
    }
  }
  m.moving = m.state !== "idle" ? 1 : 0;
  keepMob(m);
}

/* 늑대 — 가까이 온 사람을 쫓아가 문다. 제자리에서 너무 멀어지면 돌아간다.
   우두머리는 더 멀리서 알아채고, 한 번 물 때 둘레의 사람을 모두 문다. */
function stepWolf(g, m, dt) {
  const spd = mobSlow(m, 0.5);
  const aggro = m.boss ? 340 : 250;
  const far = Math.hypot(m.x - m.hx, (m.y - m.hy) / RPG.squash);
  let tg = m.tgt >= 0 ? g.heroes[m.tgt] : null;
  if (tg && (tg.map !== m.map || tg.down > 0 || !notices(m, tg) || dist(m.x, m.y, tg.x, tg.y) > aggro * 2.2 || far > 900)) { tg = null; m.tgt = -1; }
  if (!tg && far < 700) {
    const near = nearestHero(g, m, aggro);
    if (near) { tg = near; m.tgt = near.pi; }
  }
  if (tg) {
    const dx = tg.x - m.x, dy = (tg.y - m.y) / RPG.squash;
    const d = Math.hypot(dx, dy) || 1;
    const reach = m.rad + 16;
    if (Math.abs(dx) > 2) m.ax = dx < 0 ? -1 : 1;
    if (d > reach) {
      const v = (m.boss ? 200 : 175) * spd;
      m.x += (dx / d) * v * dt; m.y += (dy / d) * v * RPG.squash * dt;
      m.moving = 1;
    } else {
      m.moving = 0;
      if (m.biteCd <= 0) {
        const list = m.boss
          ? g.heroes.filter((h) => h && h.map === m.map && h.down <= 0 && dist(m.x, m.y, h.x, h.y) < reach * 1.7 && notices(m, h))
          : [tg];
        list.forEach((h) => {
          hurtHero(g, h, m.dmg, m, "ml");
          fx(g, m.map, { kind: "burst", x: h.x, y: h.y - 26, r: 18, color: "#ffb4a8", n: 6, t: 0.3, life: 0.3 });
        });
        m.biteCd = m.boss ? 1.6 : 1.3;
        m.bite = 0.25;
      }
    }
  } else {
    // 어슬렁거린다 — 제자리에서 멀면 그쪽으로 돌아간다
    m.t -= dt;
    if (m.t <= 0) {
      if (m.state === "idle") {
        const back = far > 260;
        const a = back ? Math.atan2((m.hy - m.y) / RPG.squash, m.hx - m.x) : Math.random() * Math.PI * 2;
        const v = back ? 130 : 70 + Math.random() * 40;
        m.state = "walk"; m.t = back ? 1.2 : 0.8 + Math.random() * 1.2;
        m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v;
      } else {
        m.state = "idle"; m.t = 1 + Math.random() * 2.2; m.vx = 0; m.vy = 0;
      }
    }
    if (m.state !== "idle") {
      m.x += m.vx * spd * dt;
      m.y += m.vy * spd * RPG.squash * dt;
      if (Math.abs(m.vx) > 1) m.ax = m.vx < 0 ? -1 : 1;
    }
    m.moving = m.state !== "idle" ? 1 : 0;
  }
  keepMob(m);
}

/* 멧돼지 — 쫓아와 들이받는다. 돌진 거리 안에 들면 몸을 낮췄다가(wind) 그 자리를 향해 일직선으로 달린다.
   돌진 중에 닿은 사람은 한 번씩 세게 맞는다. 달린 뒤에는 잠깐 숨을 고른다. 제자리에서 너무 멀어지면 돌아간다. */
function stepBoar(g, m, dt) {
  const spd = mobSlow(m, 0.5);
  m.chargeCd = Math.max(0, m.chargeCd - dt);
  if (m.state === "wind") {                        // 몸을 낮춘다 — 이때 피하면 된다
    m.moving = 0; m.bite = 0.2;
    m.t -= dt;
    if (m.t <= 0) {
      const tg = g.heroes[m.tgt] && notices(m, g.heroes[m.tgt]) ? g.heroes[m.tgt] : null;
      const tx = tg ? tg.x : m.x + m.ax * 100, ty = tg ? tg.y : m.y;
      const dx = tx - m.x, dy = (ty - m.y) / RPG.squash, d = Math.hypot(dx, dy) || 1;
      m.vx = (dx / d) * BOAR.speed; m.vy = (dy / d) * BOAR.speed;
      m.state = "charge"; m.t = BOAR.time; m.hitSet = [];
      fx(g, m.map, { kind: "ring", x: m.x, y: m.y - 10, r: 30 * m.size, color: "#e8c39a", t: 0.3, life: 0.3 });
    }
    keepMob(m);
    return;
  }
  if (m.state === "charge") {                      // 일직선으로 달린다
    m.x += m.vx * spd * dt; m.y += m.vy * spd * RPG.squash * dt;
    if (Math.abs(m.vx) > 1) m.ax = m.vx < 0 ? -1 : 1;
    m.moving = 1;
    g.heroes.forEach((h) => {
      if (!h || h.map !== m.map || h.down > 0 || m.hitSet.includes(h.pi) || !notices(m, h)) return;
      if (dist(m.x, m.y, h.x, h.y) > m.rad + 18) return;
      m.hitSet.push(h.pi);
      hurtHero(g, h, m.dmg * BOAR.chargeMul, m, "ml");
      fx(g, m.map, { kind: "burst", x: h.x, y: h.y - 26, r: 22 * m.size, color: "#ffc9a0", n: 7, t: 0.32, life: 0.32 });
    });
    m.t -= dt;
    if (m.t <= 0) { m.state = "rest"; m.t = BOAR.rest; m.chargeCd = BOAR.cd * (m.boss ? 0.7 : 1); m.vx = 0; m.vy = 0; }
    keepMob(m);
    return;
  }
  if (m.state === "rest") {                        // 숨을 고른다
    m.moving = 0;
    m.t -= dt;
    if (m.t <= 0) { m.state = "idle"; m.t = 0.3; }
    return;
  }
  // 쫓아가 들이받는다 — 늑대와 같은 셈, 조금 느리다
  const aggro = m.boss ? BOAR.aggro * 1.3 : BOAR.aggro;
  const far = Math.hypot(m.x - m.hx, (m.y - m.hy) / RPG.squash);
  let tg = m.tgt >= 0 ? g.heroes[m.tgt] : null;
  if (tg && (tg.map !== m.map || tg.down > 0 || !notices(m, tg) || dist(m.x, m.y, tg.x, tg.y) > aggro * 2.2 || far > 900)) { tg = null; m.tgt = -1; }
  if (!tg && far < 700) {
    const near = nearestHero(g, m, aggro);
    if (near) { tg = near; m.tgt = near.pi; }
  }
  if (tg) {
    const dx = tg.x - m.x, dy = (tg.y - m.y) / RPG.squash;
    const d = Math.hypot(dx, dy) || 1;
    const reach = m.rad + 16;
    if (Math.abs(dx) > 2) m.ax = dx < 0 ? -1 : 1;
    if (m.chargeCd <= 0 && !(m.fear > 0) && d > reach && d < BOAR.chargeRange * (m.boss ? 1.3 : 1)) {
      m.state = "wind"; m.t = BOAR.wind * (m.boss ? 0.8 : 1); m.moving = 0;
      return;
    }
    if (d > reach) {
      const v = BOAR.walk * (m.boss ? 1.15 : 1) * spd;
      m.x += (dx / d) * v * dt; m.y += (dy / d) * v * RPG.squash * dt;
      m.moving = 1;
    } else {
      m.moving = 0;
      if (m.biteCd <= 0) {
        hurtHero(g, tg, m.dmg, m, "ml");
        fx(g, m.map, { kind: "burst", x: tg.x, y: tg.y - 26, r: 18, color: "#ffc9a0", n: 6, t: 0.3, life: 0.3 });
        m.biteCd = m.boss ? 1.4 : 1.6;
        m.bite = 0.25;
      }
    }
  } else {
    m.t -= dt;
    if (m.t <= 0) {
      if (m.state === "idle") {
        const back = far > 260;
        const a = back ? Math.atan2((m.hy - m.y) / RPG.squash, m.hx - m.x) : Math.random() * Math.PI * 2;
        const v = back ? 120 : 60 + Math.random() * 40;
        m.state = "walk"; m.t = back ? 1.2 : 0.8 + Math.random() * 1.2;
        m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v;
      } else {
        m.state = "idle"; m.t = 1 + Math.random() * 2.2; m.vx = 0; m.vy = 0;
      }
    }
    if (m.state === "walk") {
      m.x += m.vx * spd * dt;
      m.y += m.vy * spd * RPG.squash * dt;
      if (Math.abs(m.vx) > 1) m.ax = m.vx < 0 ? -1 : 1;
    }
    m.moving = m.state === "walk" ? 1 : 0;
  }
  keepMob(m);
}

/* 고릴라 · 고블린 · 오크 · 오우거 — 쫓아와 치고, 가까우면 기운을 모았다가(wind) 둘레를 내려찍는다(slam). 값은 BRUTE 의 표.
   고릴라는 가슴을 두드리고, 오크는 도끼를, 오우거는 몽둥이를 치켜든다. 고블린은 내려찍기 없이 빠르게 찌른다.
   기운을 모으는 동안 bite 를 켜 둬 손님 화면에서도 일어선 모습이 보인다.
   call 이 있으면 처음 덤빌 때 둘레의 같은 무리도 같은 사람에게 덤빈다 */
function stepBrute(g, m, dt, P) {
  const spd = mobSlow(m, 0.5);
  m.chargeCd = Math.max(0, m.chargeCd - dt);
  if (m.state === "wind") {
    m.moving = 0; m.bite = 0.2;
    m.t -= dt;
    if (m.t <= 0 && FAR_SKILL[m.type]) {             // 200~400레벨 몹 — 고유 기술
      const S = FAR_SKILL[m.type];
      farSkill(g, m, S);
      m.state = "rest"; m.t = P.rest || 0.4; m.chargeCd = S.cd * (m.boss ? 0.7 : 1);
    } else if (m.t <= 0) {                           // 내려찍기 — 둘레의 사람 모두
      const r = P.slamR * (m.boss ? 1.35 : 1);
      g.heroes.forEach((h) => {
        if (!h || h.map !== m.map || h.down > 0 || dist(m.x, m.y, h.x, h.y) > r + 16 || !notices(m, h)) return;
        hurtHero(g, h, m.dmg * P.slamMul, m, "ml");
        fx(g, m.map, { kind: "burst", x: h.x, y: h.y - 26, r: 22, color: "#d8cbb8", n: 7, t: 0.32, life: 0.32 });
      });
      fx(g, m.map, { kind: "ring", x: m.x, y: m.y, r, color: "#cbb79a", t: 0.45, life: 0.45 });
      fx(g, m.map, { kind: "burst", x: m.x + m.ax * 20 * m.size, y: m.y - 6, r: 30 * m.size, color: "#a68f72", n: 12, t: 0.4, life: 0.4, snd: "boom" });
      m.state = "rest"; m.t = P.rest; m.chargeCd = P.cd * (m.boss ? 0.7 : 1);
    }
    keepMob(m);
    return;
  }
  if (m.state === "rest") {
    m.moving = 0;
    m.t -= dt;
    if (m.t <= 0) { m.state = "idle"; m.t = 0.3; }
    return;
  }
  const aggro = m.dg ? P.aggro * DUNGEON.aggro : m.boss ? P.aggro * 1.3 : P.aggro;
  const leash = m.dg ? Infinity : P.leash;          // 던전 몹은 끝까지 쫓는다
  const far = Math.hypot(m.x - m.hx, (m.y - m.hy) / RPG.squash);
  let tg = m.tgt >= 0 ? g.heroes[m.tgt] : null;
  if (tg && (tg.map !== m.map || tg.down > 0 || !notices(m, tg) || dist(m.x, m.y, tg.x, tg.y) > aggro * 2.2 || far > leash)) { tg = null; m.tgt = -1; }
  if (!tg && far < leash * 0.78) {
    const near = nearestHero(g, m, aggro);
    if (near) { tg = near; m.tgt = near.pi; }
  }
  if (!tg) m.called = 0;
  else if (P.call && !m.called) {                   // 둘레의 같은 무리를 부른다
    m.called = 1;
    g.mobs.forEach((q) => {
      if (q === m || q.dead || q.type !== m.type || q.map !== m.map || q.tgt >= 0) return;
      if (dist(m.x, m.y, q.x, q.y) > P.call) return;
      q.tgt = tg.pi; q.called = 1;
    });
  }
  if (tg) {
    const dx = tg.x - m.x, dy = (tg.y - m.y) / RPG.squash;
    const d = Math.hypot(dx, dy) || 1;
    const reach = m.rad + 16;
    if (Math.abs(dx) > 2) m.ax = dx < 0 ? -1 : 1;
    const S = FAR_SKILL[m.type];
    const range = (S ? S.range : P.slamRange) * (m.boss ? 1.3 : 1);
    if (range && m.chargeCd <= 0 && !(m.fear > 0) && d < range && !(S && S.min && d < S.min)) {
      m.state = "wind"; m.t = (S ? S.wind : P.wind) * (m.boss ? 0.8 : 1); m.moving = 0;
      if (S) farAim(g, m, S, tg);
      return;
    }
    if (d > reach) {
      const v = P.walk * (m.boss ? 1.1 : 1) * spd;
      m.x += (dx / d) * v * dt; m.y += (dy / d) * v * RPG.squash * dt;
      m.moving = 1;
    } else {
      m.moving = 0;
      if (m.biteCd <= 0) {                          // 한 대
        hurtHero(g, tg, m.dmg, m, "ml");
        fx(g, m.map, { kind: "burst", x: tg.x, y: tg.y - 26, r: 18, color: "#d8cbb8", n: 6, t: 0.3, life: 0.3 });
        m.biteCd = P.punchCd * (m.boss ? 0.85 : 1);
        if (!P.slamRange) m.bite = 0.2;             // 고블린 — 찌르는 모습(그림만)
      }
    }
  } else {
    m.t -= dt;
    if (m.t <= 0) {
      if (m.state === "idle") {
        const back = far > 260;
        const a = back ? Math.atan2((m.hy - m.y) / RPG.squash, m.hx - m.x) : Math.random() * Math.PI * 2;
        const v = back ? (m.dg ? P.walk : 120) : 50 + Math.random() * 40;   // 던전 몹은 가운데로 제 빠르기로 몰려온다
        m.state = "walk"; m.t = back ? 1.2 : 0.8 + Math.random() * 1.2;
        m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v;
      } else {
        m.state = "idle"; m.t = m.dg && far > 260 ? 0.05 : 1 + Math.random() * 2.2; m.vx = 0; m.vy = 0;   // 던전 몹은 가운데에 닿을 때까지 쉬지 않는다
      }
    }
    if (m.state === "walk") {
      m.x += m.vx * spd * dt;
      m.y += m.vy * spd * RPG.squash * dt;
      if (Math.abs(m.vx) > 1) m.ax = m.vx < 0 ? -1 : 1;
    }
    m.moving = m.state === "walk" ? 1 : 0;
  }
  keepMob(m);
}

/* 200~400레벨 몹 고유 기술(FAR_SKILL) — 준비를 시작할 때 노릴 쪽을 정하고(farAim), 준비가 끝나면 쓴다(farSkill).
   날아가는 것 · 문양은 later 로 떨어질 때 그 자리에 있는 사람만 맞힌다 — 비키면 피한다 */
const FAR_LOOK = { bone: "#e8dcc4", bile: "#9fc46a", curse: "#b48ad8", web: "#eef0f2" };
const farLook = (S) => S.color || FAR_LOOK[S.kind];   // 400~800레벨 몹은 기술마다 제 빛깔(deepData.js DEEP_SKILL)
function farAim(g, m, S, tg) {
  const dx = tg.x - m.x, dy = (tg.y - m.y) / RPG.squash, d = Math.hypot(dx, dy) || 1;
  m.fax = dx / d; m.fay = dy / d;                    // 땅 위 방향(위아래 비율을 뺀 값)
  const t = S.wind * (m.boss ? 0.8 : 1), len = (S.len || 0) * (m.boss ? 1.2 : 1);
  if (S.kind === "quake") fx(g, m.map, { kind: "sk_mquake", x: m.x, y: m.y, ax: m.fax, ay: m.fay, len, w: S.w * (m.boss ? 1.3 : 1), ph: 0, t, life: t, style: S.style, color: S.color });
  else if (S.kind === "breath") fx(g, m.map, { kind: "sk_mbreath", x: m.x, y: m.y, ax: m.fax, ay: m.fay, len, arc: S.arc, ph: 0, t, life: t, color: S.color });
  else fx(g, m.map, { kind: "sk_mcharge", x: m.x, y: m.y - 34 * m.size, r: 26 * m.size, color: farLook(S), t, life: t });
}
// 떨어진 자리 둘레의 사람 — 피해와 짧은 상태이상. once 는 한 번에 여럿 던진 것 가운데 이미 맞은 사람(한 번만 맞는다)
function farLand(g, m, map, x, y, r, S, once) {
  const dmg = m.dmg * S.mul;
  g.heroes.forEach((h) => {
    if (!h || h.map !== map || h.down > 0 || dist(x, y, h.x, h.y) > r + 16 || !notices(m, h) || once.has(h.pi)) return;
    once.add(h.pi);
    const dodged = h.inv > 0;                        // 대쉬로 피했으면 상태이상도 없다
    hurtHero(g, h, dmg, m, ["breath", "bile", "curse"].includes(S.kind) ? "el" : "sk");
    if (dodged) return;
    if (S.slow) ccHero(h, { slow: S.slow, slowAmt: S.slowAmt });
    if (S.root) ccHero(h, { bind: m.boss ? S.rootBoss : S.root });
  });
  if (S.kind === "web" && !S.style) fx(g, map, { kind: "sk_mweb", x, y, r, t: 1.1, life: 1.1, snd: "ice" });
  else if (S.style === "pillar") fx(g, map, { kind: "sk_mpillar", x, y, r, color: S.color, t: 0.7, life: 0.7, snd: "boom" });   // 이프리트 불기둥
  else if (S.kind === "curse") {
    fx(g, map, { kind: "nova", x, y: y - 10, r, color: S.color || "#c49ae8", n: 10, t: 0.5, life: 0.5, snd: "boom" });
    fx(g, map, { kind: "burst", x, y: y - 20, r: r * 0.5, color: S.style === "void" ? "#3a2266" : "#7a4aa8", n: 8, t: 0.45, life: 0.45 });
  } else {
    fx(g, map, { kind: "ring", x, y, r, color: farLook(S), t: 0.4, life: 0.4 });
    fx(g, map, { kind: "burst", x, y: y - 10, r: r * 0.55, color: farLook(S), n: 9, t: 0.4, life: 0.4, snd: "boom" });
  }
}
function farSkill(g, m, S) {
  const map = m.map, boss = m.boss, size = boss ? 1.3 : 1;
  const tg = m.tgt >= 0 ? g.heroes[m.tgt] : null;
  if (!Number.isFinite(m.fax)) { m.fax = m.ax || 1; m.fay = 0; }   // 방장이 바뀌어 준비 쪽을 모르면 바라보는 쪽으로
  if (S.kind === "quake" || S.kind === "breath") {   // 준비 때 정한 쪽으로 — 곧은 줄 · 부채꼴
    const len = S.len * (boss ? 1.2 : 1), w = (S.w || 0) * size;
    g.heroes.forEach((h) => {
      if (!h || h.map !== map || h.down > 0 || !notices(m, h)) return;
      const dx = h.x - m.x, dy = (h.y - m.y) / RPG.squash;
      const along = dx * m.fax + dy * m.fay, side = Math.abs(dx * m.fay - dy * m.fax);
      const hit = S.kind === "quake" ? along > -20 && along < len + 16 && side < w / 2 + 16
        : Math.hypot(dx, dy) < len + 16 && along > 0 && Math.atan2(side, along) < S.arc;
      if (!hit) return;
      const dodged = h.inv > 0;
      hurtHero(g, h, m.dmg * S.mul, m, S.kind === "breath" ? "el" : "sk");
      if (!dodged && S.kb) ccHero(h, { kb: [m.fax, m.fay, S.kb] });
    });
    fx(g, map, { kind: S.kind === "quake" ? "sk_mquake" : "sk_mbreath", x: m.x, y: m.y, ax: m.fax, ay: m.fay, len, w, arc: S.arc, ph: 1, t: 0.6, life: 0.6, snd: "boom", style: S.style, color: S.color });
    return;
  }
  if (!tg || tg.map !== map || tg.down > 0) return;
  const r = S.r * size;
  if (S.kind === "curse") {                          // 노린 사람(보스는 둘레의 둘 더) 발밑에 문양
    const list = [tg];
    if (boss) g.heroes.forEach((h) => {
      if (list.length >= S.nBoss || !h || h === tg || h.map !== map || h.down > 0 || !notices(m, h)) return;
      if (dist(m.x, m.y, h.x, h.y) < S.range * 1.3) list.push(h);
    });
    list.forEach((h) => {
      const x = h.x, y = h.y;
      fx(g, map, { kind: "sk_mcurse", x, y, r, t: S.delay, life: S.delay, style: S.style, color: S.color });
      later(g, S.delay, () => farLand(g, m, map, x, y, r, S, new Set()));
    });
    return;
  }
  // 날아가는 것 — 지금 서 있는 자리로(보스는 부채꼴로 여럿)
  const n = boss ? S.nBoss || 1 : S.n || 1;
  const dx = tg.x - m.x, dy = (tg.y - m.y) / RPG.squash, d = Math.max(40, Math.hypot(dx, dy));
  const a0 = Math.atan2(dy, dx), x0 = m.x + Math.cos(a0) * 20 * m.size, y0 = m.y - 30 * m.size, once = new Set();
  for (let i = 0; i < n; i++) {
    const a = a0 + (i - (n - 1) / 2) * (S.spread || 0);
    const x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d * RPG.squash;
    const fly = S.fly || Math.max(0.25, d / S.speed);
    fx(g, map, { kind: "sk_mshot", style: S.style || S.kind, x: x0, y: y0, x1: x, y1: y, t: fly, life: fly, ...(i ? {} : { snd: "shot" }) });
    fx(g, map, { kind: "sk_mwarn", x, y, r, color: farLook(S), t: fly, life: fly });
    later(g, fly, () => farLand(g, m, map, x, y, r, S, once));
  }
}

/* 던전 보스 — dungeonData.js BOSS_AI. 쫓아와 치고, 기술 셋을 대기 시간마다 돌려 쓴다.
   pose 는 그림 자세 비트(손님에게도 간다) — 1 기술 준비(warnR 둘레를 붉게) · 2 돌진 준비 · 4 돌진 · 8 철벽 · 16 광폭화 · 32 잔상 */
const bossPose = (m) => (m.wall > 0 ? 8 : 0) | (m.rage ? 16 : 0) | (m.mirage > 0 ? 32 : 0) | (m.expose > 0 ? 64 : 0) | (m.p2 ? 128 : 0);   // 64 무방비 · 약점 · 128 2페이즈(룬 던전)
function bossCall(g, m, text, color) { say(g, m.map, m.x, m.y - 70 * m.size, text, color || "#ffd59a"); }
// 둘레를 친다 — 맞힌 사람 수를 돌려준다
/* kind — "slam" 내려치기 · "multi" 연타 한 방. 심연의 탑 수호자는 원소 그림 연출(abyssArt.js drawAbyssFx), 던전 보스는 예전 고리 */
function bossHit(g, m, r, mul, color, kind = "slam") {
  let n = 0;
  g.heroes.forEach((h) => {
    if (!h || h.map !== m.map || h.down > 0 || dist(m.x, m.y, h.x, h.y) > r + 16 || !notices(m, h)) return;
    hurtHero(g, h, m.dmg * mul, m, "sk");          // 예고 기술(강화 카드 위험 감지)
    n += 1;
    fx(g, m.map, { kind: "burst", x: h.x, y: h.y - 26, r: 24, color, n: 8, t: 0.35, life: 0.35 });
  });
  const gd = GUARD_BY_TYPE[m.type];
  if (!gd) fx(g, m.map, { kind: "ring", x: m.x, y: m.y, r, color, t: 0.5, life: 0.5, snd: "boom" });
  else if (kind === "slam") fx(g, m.map, { kind: "sk_ab_slam", x: m.x, y: m.y, r, col: gd.i, t: 0.7, life: 0.7, snd: "boom", kick: 0.3 });
  else if (m.type === "tg_frost") fx(g, m.map, { kind: "sk_ab_icerain", x: m.x, y: m.y, r, n: 14, s: 34, len: 230, col: gd.i, t: 0.9, life: 0.9, snd: "boom" });   // 얼음 비 — 한 줄기를 크기 · 길이만 바꿔 여러 개
  else {
    for (let i = 0; i < 3; i++) {                  // 연타 — 둘레 세 곳에 한 방씩
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
      fx(g, m.map, { kind: "sk_ab_strike", x: m.x + Math.cos(a) * d, y: m.y + Math.sin(a) * d * RPG.squash, s: r * 1.1, col: gd.i, t: 0.45, life: 0.45, snd: i ? undefined : "boom" });
    }
  }
  return n;
}
/* ── 룬 던전 보스 기술(dungeonData.js BOSS_AI rn_*) ─────────────────
   예고는 바닥 표시 fx "rn_zone"(runeArt.js) — 손님도 같은 fx 로 본다 */
function exposeBoss(g, m, dur, text, color, ext) {
  m.expose = Math.max(m.expose || 0, dur); m.exposeMul = BOSS_AI[m.type].expMul || 1.3;
  if (ext !== undefined) { m.weakT = dur; m.weakExt = 0; m.weakAdd = ext; } else m.stun = Math.max(m.stun, dur);   // 약점은 움직이며 드러난다 · 그 밖은 멈춘다
  m.state = "rest"; m.t = 0.2; m.warnR = 0;
  bossCall(g, m, text, color);
  fx(g, m.map, { kind: "nova", x: m.x, y: m.y - 60, r: 120, color, n: 14, t: 0.7, life: 0.7, snd: "crit" });
}
/* 룬 던전 2페이즈 각성(12월 11일 사용자 「외형이 아니라 연출로 알아보게」) — RUNE_DG.awake 초 동안 멈춰 무적,
   충격파가 둘레 사람을 밀어내고 화면이 흔들린다. 손님 화면은 rn_p2 연출(rpgArt.js)로 기둥 빛 · 고리 · 큰 문구를 그린다.
   2페이즈 동안은 bossPose 128 로 보스 둘레에 붉은 기운이 계속 돈다 */
function runeAwaken(g, m, q) {
  const A = RUNE_DG.awake;
  m.p2 = 1;
  m.wall = Math.max(m.wall, A.time); m.wallCut = 1;
  m.stun = Math.max(m.stun || 0, A.time); m.state = "rest"; m.t = A.time; m.warnR = 0;
  g.heroes.forEach((h) => {
    if (!h || h.map !== m.map || h.down > 0) return;
    const d = dist(m.x, m.y, h.x, h.y);
    if (d > A.r) return;
    const k = A.push / (d || 1);
    h.x += (h.x - m.x || 1) * k; h.y += (h.y - m.y) * k * RPG.squash;
    keepIn(h, MAPS[h.map], 20); stopMove(h);
  });
  const run = g.runs.find((r) => r.map === m.map);
  if (run) run.halt = A.halt;
  fx(g, m.map, { kind: "rn_p2", x: m.x, y: m.y, r: A.r, color: A.color, text: `2페이즈 · ${q.name}`, t: A.fx, life: A.fx, halt: A.halt, kick: 0.6, snd: "boss" });
  g.heroes.forEach((h) => { if (h && h.map === m.map) fx(g, m.map, { kind: "call", x: h.x, y: h.y - 150, text: `${q.name} — 보스가 각성했습니다`, color: A.color, t: 2.2, life: 2.2, who: h.pi }); });
}
function crystalShield(g, m, q) {
  m.wall = q.dur; m.wallCut = q.cut;
  m.crys = { n: q.n, left: q.n, cut: q.cut, t: q.dur, exp: q.expose };
  for (let k = 0; k < q.n; k++) {
    const a = (k / q.n) * Math.PI * 2 + Math.PI / 4;
    const M = MAPS[m.map];
    const c = dgMobBody(g.nextId++, m.map, "rn_crystal", m.lv, 0, Math.max(120, Math.min(M.w - 120, m.x + Math.cos(a) * 420)), Math.max(M.top + 60, Math.min(M.h - 60, m.y + Math.sin(a) * 300)));
    c.hp = c.max = Math.max(1, Math.round(m.max * RUNE_DG.crystalHp)); c.dmg = 0; c.own = m.id;
    g.mobs.push(c);
    fx(g, m.map, { kind: "poof", x: c.x, y: c.y - 6, t: 0.5, life: 0.5, color: "rgba(255,220,140,1)" });
  }
  bossCall(g, m, `${q.name} — 마력 결정을 부수세요`, RUNE_DG.exposeColor);
  fx(g, m.map, { kind: "ring", x: m.x, y: m.y - 20, r: 140, color: "#ffd873", t: 0.6, life: 0.6, snd: "bless" });
}
function crystalEnd(g, m, broke) {
  const c = m.crys; if (!c) return;
  m.crys = null; m.wall = 0;
  g.mobs.forEach((o) => { if (o.type === "rn_crystal" && o.own === m.id && !o.dead) { o.dead = true; fx(g, o.map, { kind: "poof", x: o.x, y: o.y - 6, t: 0.4, life: 0.4, color: "rgba(255,220,140,1)" }); } });
  if (broke) exposeBoss(g, m, c.exp, "보호막 파괴 — 무방비", RUNE_DG.exposeColor);
}
function crystalDown(g, o) {                      // 결정 하나가 부서졌다 — 보호막이 약해진다
  const m = g.mobs.find((q) => q.id === o.own && !q.dead);
  if (!m || !m.crys) return;
  m.crys.left -= 1;
  m.wallCut = m.crys.cut * (m.crys.left / m.crys.n);
  if (m.crys.left <= 0) crystalEnd(g, m, true);
  else bossCall(g, m, `보호막 약화 — 결정 ${m.crys.left}개`, "#ffe2a0");
}
function startRuneSkill(g, m, k, tg) {
  const M = MAPS[m.map];
  if (k.k === "sweep") {                           // 한쪽 끝부터 차례로 — 사람이 있는 쪽 반대 끝에서 시작해 몰아간다
    m.state = "sweep"; m.swI = 0; m.swDir = tg.x < M.w / 2 ? -1 : 1; m.t = k.wind;
    sweepWarn(g, m, k, 0, k.wind);
  } else {                                         // 연속 강타 — 가장 가까운 사람 쪽으로 방향을 정해 둔다
    m.state = "volley"; m.vI = 0; m.t = k.wind;
    volleyAim(g, m, k, tg, k.wind);
  }
  m.moving = 0;
  bossCall(g, m, k.name);
}
const bandOf = (m, k, i) => { const M = MAPS[m.map], w = M.w / k.n, j = m.swDir > 0 ? i : k.n - 1 - i; return [j * w, (j + 1) * w]; };
function sweepWarn(g, m, k, i, life) {
  const [x0, x1] = bandOf(m, k, i), M = MAPS[m.map];
  fx(g, m.map, { kind: "rn_zone", shape: "band", x: (x0 + x1) / 2, y: (M.top + M.h) / 2, bx0: x0, bx1: x1, top: M.top, bot: M.h, col: "#7fe6d6", warn: 1, t: life, life });
}
function stepSweep(g, m, k, dt) {
  m.t -= dt;
  if (m.t > 0) return;
  const [x0, x1] = bandOf(m, k, m.swI), M = MAPS[m.map];
  g.heroes.forEach((h) => { if (h && h.map === m.map && h.down <= 0 && h.x >= x0 && h.x < x1 && notices(m, h)) hurtHero(g, h, m.dmg * k.mul, m, "sk"); });
  fx(g, m.map, { kind: "rn_zone", shape: "band", x: (x0 + x1) / 2, y: (M.top + M.h) / 2, bx0: x0, bx1: x1, top: M.top, bot: M.h, col: "#7fe6d6", warn: 0, t: 0.45, life: 0.45, snd: m.swI ? undefined : "boom" });
  m.swI += 1;
  if (m.swI >= k.n) { m.state = "rest"; m.t = k.rest; return; }
  m.t = k.gap;
  sweepWarn(g, m, k, m.swI, k.gap);
}
function volleyAim(g, m, k, tg, life) {
  const t = tg || nearestHero(g, m, DUNGEON.bossAggro);
  m.vA = t ? Math.atan2((t.y - m.y) / RPG.squash, t.x - m.x) : (m.ax < 0 ? Math.PI : 0);
  if (t) m.ax = t.x < m.x ? -1 : 1;
  fx(g, m.map, { kind: "rn_zone", shape: "cone", x: m.x, y: m.y, a: m.vA, arc: k.arc, r: k.r, col: "#ff8a4a", warn: 1, t: life, life, cov: coverOf(MAPS[m.map], m, k) });
}
// 부채꼴 안에 든 기둥 — 화면이 기둥 뒤 안전한 그늘을 그린다([x, y, 가림 반지름])
const coverOf = (M, m, k) => (M.blocks || []).filter((b) => {
  const dx = b.x - m.x, dy = (b.y - m.y) / RPG.squash;
  let da = Math.atan2(dy, dx) - m.vA; da = Math.atan2(Math.sin(da), Math.cos(da));
  return Math.hypot(dx, dy) < k.r && Math.abs(da) < (k.arc / 2) * Math.PI / 180 + 0.4;
}).map((b) => [b.x, b.y, coverR(b)]);
// 기둥이 가리는 반지름 — 기둥 크기 + 사람 몸 크기(RUNE_DG.coverBody)
const coverR = (b) => b.r + RUNE_DG.coverBody;
// 보스와 사람 사이에 기둥이 있으면 가려진다(선분과 원)
export function pillarCover(M, ax, ay, bx, by) {
  return (M.blocks || []).some((b) => {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((b.x - ax) * dx + (b.y - ay) * dy) / L));
    return Math.hypot(ax + dx * t - b.x, (ay + dy * t - b.y) / RPG.squash) < coverR(b) && t > 0.02 && t < 0.98;   // 가림 반지름 — 그늘 그림(coverOf)과 같다
  });
}
function stepVolley(g, m, k, dt) {
  m.t -= dt;
  if (m.t > 0) return;
  const M = MAPS[m.map], half = (k.arc / 2) * Math.PI / 180;
  g.heroes.forEach((h) => {
    if (!h || h.map !== m.map || h.down > 0 || !notices(m, h)) return;
    const dx = h.x - m.x, dy = (h.y - m.y) / RPG.squash;
    if (Math.hypot(dx, dy) > k.r) return;
    let da = Math.atan2(dy, dx) - m.vA; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) > half || pillarCover(M, m.x, m.y, h.x, h.y)) return;
    hurtHero(g, h, m.dmg * k.mul, m, "sk");
  });
  fx(g, m.map, { kind: "rn_zone", shape: "cone", x: m.x, y: m.y, a: m.vA, arc: k.arc, r: k.r, col: "#ff8a4a", warn: 0, t: 0.45, life: 0.45, snd: "boom", cov: coverOf(M, m, k) });
  m.vI += 1;
  if (m.vI >= k.n) { exposeBoss(g, m, k.expose, "반격 기회", RUNE_DG.exposeColor); return; }   // 마지막 공격 직후 — 무방비
  m.t = k.gap;
  volleyAim(g, m, k, null, k.gap);
}
function stepDgBoss(g, m, dt) {
  const A = BOSS_AI[m.type];
  const S = A.skills;
  if (!m.cds) { m.cds = S.map((q) => (q.cd || 0) * 0.5); m.marks = S.map(() => 0); }
  const spd = mobSlow(m, 0.6) * (m.rage ? m.rageSpd : 1);
  m.cds = m.cds.map((c) => Math.max(0, c - dt));
  m.mirage = Math.max(0, m.mirage - dt);
  // 체력 문턱 기술 — 철벽(여러 번) · 광폭화(한 번)
  S.forEach((q, i) => {
    if (q.k === "wall" && m.marks[i] < q.at.length && m.hp <= m.max * q.at[m.marks[i]]) {
      m.marks[i] += 1; m.wall = q.dur; m.wallCut = q.cut;
      bossCall(g, m, `${q.name} — 받는 피해 감소`);
      fx(g, m.map, { kind: "ring", x: m.x, y: m.y - 20, r: 120, color: "#ffc070", t: 0.6, life: 0.6, snd: "bless" });
    } else if (q.k === "absorb") {                 // 해골 흡수 — every 초마다 chance 확률로 부른 몹을 모두 빨아들인다
      m.absT = (m.absT || 0) + dt;
      if (m.absT < q.every) return;
      m.absT = 0;
      const mine = g.mobs.filter((o) => !o.dead && o.map === m.map && o.type === q.mob && !o.boss);
      if (mine.length < q.min || Math.random() >= q.chance) return;
      mine.forEach((o) => {
        o.dead = true;                               // 보상 없이 사라진다
        fx(g, m.map, { kind: "zap", x0: o.x, y0: o.y - 20, x1: m.x, y1: m.y - 60, color: "#9fe8b8", t: 0.45, life: 0.45 });
        fx(g, m.map, { kind: "poof", x: o.x, y: o.y - 6, t: 0.5, life: 0.5, color: "rgba(140,230,170,1)" });
      });
      const add = Math.round(m.max * q.per * mine.length);
      m.hp = Math.min(m.max, m.hp + add);
      bossCall(g, m, `${q.name} — 해골 ${mine.length}마리`, "#9fe8b8");
      fx(g, m.map, { kind: "heal", x: m.x, y: m.y - 120, text: `+${add.toLocaleString("ko-KR")}`, t: 1.1, life: 1.1, snd: "bless" });
    } else if (q.k === "crystal" && m.marks[i] < q.at.length && m.hp <= m.max * q.at[m.marks[i]] && !m.crys) {
      m.marks[i] += 1;
      crystalShield(g, m, q);
    } else if (q.k === "rage" && !m.rage && m.hp <= m.max * q.at) {
      m.rage = 1; m.rageSpd = q.spd; m.dmg = Math.round(m.dmg * q.dmg);
      if (q.p2) runeAwaken(g, m, q);                // 룬 던전 — 2페이즈 각성 연출(무적 · 충격파 · 화면 문구)
      else {
        bossCall(g, m, `${q.name}!`, "#ff8a7a");
        fx(g, m.map, { kind: "nova", x: m.x, y: m.y - 40, r: 110, color: "#ff6a5a", n: 16, t: 0.7, life: 0.7, snd: "boss" });
      }
    }
  });
  if (m.p2 && m.wallCut === 1 && m.wall <= dt) m.wallCut = m.crys ? m.crys.cut * (m.crys.left / m.crys.n) : 0;   // 각성 무적이 끝난다
  if (m.crys && (m.crys.t -= dt) <= 0) crystalEnd(g, m, false);   // 결정을 다 부수지 못했다 — 보호막만 풀린다
  const base = bossPose(m);
  const q = m.sk >= 0 ? S[m.sk] : null;
  if (m.state === "sweep") { m.moving = 0; m.pose = 1 | base; stepSweep(g, m, q, dt); return; }
  if (m.state === "volley") { m.moving = 0; m.pose = 1 | base; stepVolley(g, m, q, dt); return; }
  if (m.state === "wind") {                          // 기술 준비 — 다 되면 친다 · 달린다
    m.moving = 0;
    m.t -= dt;
    m.pose = (q.k === "charge" ? 2 : 1) | base;
    if (m.t > 0) return;
    if (q.k === "charge") {
      m.state = "charge"; m.t = q.time; m.hitSet = []; m.warnR = 0;
      const gd = GUARD_BY_TYPE[m.type];
      if (gd) fx(g, m.map, { kind: "sk_ab_charge", x: m.x, y: m.y - 30, a: Math.atan2(m.vy * RPG.squash, m.vx), len: q.speed * q.time, w: q.width, col: gd.i, t: 0.7, life: 0.7, snd: "boom" });   // 돌진 자국
      return;
    }
    if (q.k === "multi") { m.state = "multi"; m.hitN = q.n; m.t = 0; return; }
    const n = bossHit(g, m, q.r, q.mul, q.heal ? "#7fe0a0" : "#ff8a4a", "slam");
    if (q.weak && !n) exposeBoss(g, m, q.weak.dur, "약점 노출", RUNE_DG.weakColor, q.weak.ext);   // 약점의 회랑 — 큰 공격을 모두 피했다
    if (q.heal && n) {                               // 영혼 흡수 — 맞힌 사람마다 회복
      const add = Math.round(m.max * q.heal * n);
      m.hp = Math.min(m.max, m.hp + add);
      fx(g, m.map, { kind: "heal", x: m.x, y: m.y - 120, text: `+${add.toLocaleString("ko-KR")}`, t: 1, life: 1 });
    }
    m.state = "rest"; m.t = q.rest; m.warnR = 0;
    return;
  }
  if (m.state === "multi") {                         // 연타 — gap 초마다 한 번
    m.moving = 0;
    m.pose = 1 | base;
    m.t -= dt;
    if (m.t > 0) return;
    bossHit(g, m, q.r, q.mul, "#ffb070", "multi");
    m.hitN -= 1; m.t = q.gap;
    if (m.hitN <= 0) { m.state = "rest"; m.t = q.rest; m.warnR = 0; }
    return;
  }
  if (m.state === "charge") {                        // 돌진 — 길에 닿은 사람을 치고 밀어낸다
    m.t -= dt;
    m.moving = 1;
    m.pose = 4 | base;
    m.x += m.vx * dt; m.y += m.vy * RPG.squash * dt;
    const len = Math.hypot(m.vx, m.vy) || 1;
    g.heroes.forEach((h) => {
      if (!h || h.map !== m.map || h.down > 0 || m.hitSet.includes(h.pi) || !notices(m, h)) return;
      if (dist(m.x, m.y, h.x, h.y) > m.rad + q.width * 0.5) return;
      m.hitSet.push(h.pi);
      hurtHero(g, h, m.dmg * q.mul, m, "sk");
      const push = q.push * (h.ac ? acCc(h, { kb: [0, 0, 1] }).kb[2] : 1);   // 강화 카드 흔들리지 않는 자세
      h.x += (m.vx / len) * push; h.y += (m.vy / len) * push * RPG.squash;
      keepIn(h, MAPS[h.map], 20);
      fx(g, m.map, { kind: "burst", x: h.x, y: h.y - 26, r: 22, color: "#ffb36a", n: 8, t: 0.32, life: 0.32, snd: "boom" });
    });
    const bx = m.x, by = m.y;
    keepMob(m);
    if (m.t <= 0 || bx !== m.x || by !== m.y) {   // 다 달렸거나 벽에 닿았다
      m.state = "rest"; m.t = q.rest; m.vx = 0; m.vy = 0;
      if (q.counter && !m.hitSet.length) exposeBoss(g, m, q.counter, "반격 기회", RUNE_DG.exposeColor);   // 질풍의 회랑 — 돌진을 피했다
    }
    return;
  }
  m.pose = base;
  if (m.state === "rest") {
    m.moving = 0;
    m.t -= dt;
    if (m.t <= 0) { m.state = "idle"; m.t = 0.3; m.sk = -1; }
    return;
  }
  let tg = m.tgt >= 0 ? g.heroes[m.tgt] : null;
  if (tg && (tg.map !== m.map || tg.down > 0 || !notices(m, tg))) { tg = null; m.tgt = -1; }
  if (!tg) { const near = nearestHero(g, m, DUNGEON.bossAggro); if (near) { tg = near; m.tgt = near.pi; } }
  if (!tg) { m.moving = 0; return; }
  const dx = tg.x - m.x, dy = (tg.y - m.y) / RPG.squash;
  const d = Math.hypot(dx, dy) || 1;
  if (Math.abs(dx) > 2) m.ax = dx < 0 ? -1 : 1;
  // 쓸 수 있는 기술 — 대기가 끝났고 거리가 맞는 것 가운데 첫째
  const i = S.findIndex((k, j) => m.cds[j] <= 0 && (
    ((k.k === "slam" || k.k === "multi" || k.k === "volley") && d < k.range) || (k.k === "charge" && d > k.min) || k.k === "summon" || k.k === "mirage" || k.k === "sweep"));   // absorb · wall · rage · crystal 은 위에서
  if (i >= 0) {
    const k = S[i];
    m.cds[i] = k.cd;
    if (k.k === "summon") {                          // 망령 소환 — 그 던전 몹을 둘레에 부른다
      const D = DG_BY_ID[MAPS[m.map].dungeon];
      for (let n = 0; n < k.n; n++) {
        const a = (n / k.n) * Math.PI * 2;
        const x = m.x + Math.cos(a) * 150, y = m.y + Math.sin(a) * 110;
        const q2 = dgMobBody(g.nextId++, m.map, k.mob || D.mob, D.lv[0], 0, x, y, g.runs.find(r=>r.map===m.map)?.hpScale||1);
        keepMob(q2);
        g.mobs.push(q2);
        fx(g, m.map, { kind: "poof", x: q2.x, y: q2.y - 6, t: 0.5, life: 0.5, color: "rgba(140,230,170,1)" });
      }
      bossCall(g, m, k.name, "#9fe8b8");
      return;
    }
    if (k.k === "mirage") {                          // 잔상 분신 — 한동안 맞아도 자주 피한다
      m.mirage = k.dur; m.dodge = k.dodge;
      bossCall(g, m, k.name, "#bfe0ff");
      fx(g, m.map, { kind: "nova", x: m.x, y: m.y - 40, r: 90, color: "#8fc8ff", n: 12, t: 0.6, life: 0.6 });
      return;
    }
    if (k.k === "sweep" || k.k === "volley") { m.sk = i; startRuneSkill(g, m, k, tg); return; }   // 룬 던전 — 훑기 · 연속 강타
    m.sk = i; m.state = "wind"; m.t = k.wind; m.moving = 0;
    m.warnR = k.k === "charge" ? 0 : k.r;
    if (k.k === "charge") { m.vx = (dx / d) * k.speed; m.vy = (dy / d) * k.speed; }
    m.pose = (k.k === "charge" ? 2 : 1) | base;
    bossCall(g, m, k.name);
    return;
  }
  if (d > m.rad + 16) {
    const v = A.walk * spd;
    m.x += (dx / d) * v * dt; m.y += (dy / d) * v * RPG.squash * dt;
    m.moving = 1;
  } else {
    m.moving = 0;
    if (m.biteCd <= 0) {                             // 한 대
      hurtHero(g, tg, m.dmg, m, "ml");
      fx(g, m.map, { kind: "burst", x: tg.x, y: tg.y - 26, r: 20, color: "#ff9a5a", n: 7, t: 0.3, life: 0.3 });
      m.biteCd = A.punchCd / (m.rage ? m.rageSpd : 1);
      m.bite = 0.3;
    }
  }
  keepMob(m);
}

function stepMob(g, m, dt) {
  if (m.rq) { if (!m.dead && m.rq === "boss") tickRqBoss(requiemEngine, g, m, dt); return; }
  if (m.dq) return;                                // 010 · 011 획득 루트 과녁 · 보스 — dancerQuest.js 가 움직인다
  if (m.sa) return;                                // 솔로 아레나 상대 · 사냥 대상 — soloArena.js 가 움직인다
  if (m.rt) return;                                // 012 · 013 · 014 획득 루트 적 · 과녁 — rtQuest.js 가 움직인다
  if (m.sx) return;                                // 총사 2차 각성 과녁 · 병사 · 보스 — sxQuest.js 가 움직인다
  if (m.kq) return;                                // Kitsune 009 제단 시험 보스 — kqQuest.js tickTrial 이 움직인다
  if (m.eq) return;                                // Engineer 003 시험 몹 — 시험(engineerQuest.js tickTrial)이 움직인다
  if(isGuildBoss(m)){m.freeze=0;m.stun=0;m.bind=0;m.kbT=0;tickMob(g,m,dt);return;}
  if(isWorldBoss(m)){m.freeze=0;m.stun=0;m.bind=0;m.kbT=0;tickMob(g,m,dt);return;}
  m.wall = Math.max(0, (m.wall || 0) - dt);
  if (m.expose > 0) m.expose = Math.max(0, m.expose - dt);   // 룬 던전 — 무방비 · 약점 시간
  if (m.weakT > 0) m.weakT = Math.max(0, m.weakT - dt);
  if (!tickMob(g, m, dt)) { if (BOSS_AI[m.type]) m.pose = bossPose(m); return; }   // 얼었거나 기절했다
  if (m.type === "dummy") { if (m.hp < m.max * TRAIN.refill) m.hp = m.max; return; }   // 허수아비 — 서 있기만 한다
  if (m.type === "rn_crystal") return;            // 마력 결정 — 서 있기만 한다
  if (BOSS_AI[m.type]) stepDgBoss(g, m, dt);
  else if (isHighMob(m)) { stepHigh(highEngine, g, m, dt); if (!m.hact) spreadPack(g, m); }   // 800~1200레벨(highCombat.js)
  else if (m.type === "wolf") { stepWolf(g, m, dt); spreadPack(g, m); }
  else if (BRUTE[m.type]) { stepBrute(g, m, dt, BRUTE[m.type]); spreadPack(g, m); }
  else if (m.type === "boar") { stepBoar(g, m, dt); if (m.state !== "charge") spreadPack(g, m); }
  else stepRabbit(g, m, dt);
}

// 한 사람에게 몰려도 한 자리에 겹치지 않게 같은 무리끼리 살짝 밀어낸다(늑대 · 멧돼지)
function spreadPack(g, m) {
  for (const q of g.mobs) {
    if (q === m || q.dead || q.type !== m.type || q.map !== m.map) continue;
    const dx = m.x - q.x, dy = (m.y - q.y) / RPG.squash;
    const d = Math.hypot(dx, dy), min = (m.rad + q.rad) * 0.8;
    if (d >= min) continue;
    const push = (min - d) * 0.5 * (q.boss && !m.boss ? 1.6 : 1);
    const ux = d > 0.01 ? dx / d : Math.random() - 0.5, uy = d > 0.01 ? dy / d : Math.random() - 0.5;
    m.x += ux * push; m.y += uy * push * RPG.squash;
  }
}

/* ── 던전 (dungeonData.js) — 방장만 판정 ─────────────────────
   g.runs 하나가 던전 칸 하나다. 손님은 스냅샷으로 받은 g.runs 로 남은 시간 · 무리 차례를 그린다 */
const RUN_PHASES = ["go", "boss", "clear", "fail"];
const ARMOR_GRADE_COL = ["#d9d0c0", "#8fc0f0", "#c49af0", "#ffd36a"];   // 방어구 보상 글자 — 초급 · 희귀 · 영웅 · 전설
export const freeSlot = (runs, id) => {
  for (let s = 0; s < DUNGEON.slots; s++) if (!(runs || []).some((r) => r.id === id && r.slot === s)) return s;
  return -1;
};
// 던전 입구(돌계단 윗단)에서 이만큼 안이면 관리인 곁과 같다
const atDgGate = (h) => dist(h.x, h.y, DUNGEON.gate.x, DUNGEON.gate.y) <= RPG.talkR;
/* ── 계몽의 문(deepData.js) — 광장 왼쪽 풀밭. 재료로 계몽의 눈을 만들고(한 번 만들면 남는 열쇠), 400레벨부터 400~800레벨 사냥터로 들어간다 ── */
export const deepNear = (h) => !!h && h.map === "plaza" && dist(h.x, h.y, DEEP.door.x, DEEP.door.y) <= DEEP.reach;
export const hasEye = (h) => !!h && (!!h.admin || matCount(h.bag, DEEP.eye) > 0);
// 막힌 이유 — 화면(DeepPanel.jsx)과 방장이 같이 쓴다
export function whyDeepCraft(h) {
  const out = [];
  if (!h || !h.loaded || !h.bag) return ["기록을 불러오는 중입니다"];
  if (matCount(h.bag, DEEP.eye) > 0) out.push("이미 계몽의 눈을 가지고 있습니다");
  DEEP.recipe.forEach(([id, n]) => { const have = matCount(h.bag, id); if (have < n) out.push(`${MAT_BY_ID[id].name} ${n - have}개가 모자랍니다`); });
  return out;
}
export function whyDeepEnter(h) {
  const out = [];
  if (!h || !h.loaded) return ["기록을 불러오는 중입니다"];
  if (h.lv < DEEP.lv && !h.admin) out.push(`레벨 ${DEEP.lv} 필요 (지금 ${h.lv})`);
  if (!hasEye(h)) out.push("계몽의 눈이 있어야 들어갈 수 있습니다");
  return out;
}
// 800~1200 사냥터 바로 들어가기 — 계몽의 눈 · 800레벨(관리자 통과). 열린 곳(테스트 서버 · live)에서만
export function whyHighEnter(h, open) {
  if (!open) return ["아직 열리지 않았습니다"];
  const out = whyDeepEnter(h);
  if (h && h.loaded && h.lv < HIGH.enterLv && !h.admin) out.push(`레벨 ${HIGH.enterLv} 필요 (지금 ${h.lv})`);
  return [...new Set(out)];
}
// req = { op: "craft" | "enter", to?: "high" }
export function rpgDeep(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !req || h.down > 0) return false;
  if (!deepNear(h)) return void sys(g, pi, "광장의 계몽의 문 곁에서 할 수 있습니다");
  if (req.op === "craft") {
    const why = whyDeepCraft(h);
    if (why.length) return void sys(g, pi, why[0]);
    DEEP.recipe.forEach(([id, n]) => { h.bag.m[id] -= n; if (h.bag.m[id] <= 0) delete h.bag.m[id]; });
    addMat(h.bag, DEEP.eye, 1);
    h.bag.v += 1;
    fx(g, h.map, { kind: "nova", x: DEEP.door.x, y: DEEP.door.y - 60, r: 90, color: "#c9a8f0", n: 14, t: 0.8, life: 0.8, snd: "lvup" });
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: "계몽의 눈", color: "#e6d4ff", t: 1.4, life: 1.4, who: pi });
    sys(g, pi, "계몽의 눈을 만들었습니다. 이제 400레벨부터 계몽의 문으로 들어갈 수 있습니다.");
    return true;
  }
  if (req.op === "enter") {
    const high = req.to === "high";
    const why = high ? whyHighEnter(h, highOn(g)) : whyDeepEnter(h);
    if (why.length) return void sys(g, pi, why[0]);
    const to = high ? HIGH_MAPS[0] : DEEP_MAPS[0];
    h.map = to.id; [h.x, h.y] = MAPS[to.id].spawn; h.gateCd = 1; stopMove(h);
    fx(g, to.id, { kind: "nova", x: h.x, y: h.y - 20, r: 70, color: "#c9a8f0", n: 10, t: 0.6, life: 0.6, snd: "bless" });
    return true;
  }
  return false;
}
export const dgNear = (h) => !!h && h.map === "plaza" && (dist(h.x, h.y, DUNGEON.npc.x, DUNGEON.npc.y) <= RPG.talkR + 30 || atDgGate(h));
export const inDungeon = (h) => !!(h && MAPS[h.map] && MAPS[h.map].dungeon);
export const runOf = (g, h) => (h ? (g.runs || []).find((r) => r.map === h.map) || null : null);
// 들어갈 수 있는지 — 막히는 이유를 모은다(빈 목록이면 들어갈 수 있다)
export function whyDungeon(h, id, runs, ticket=false) {
  const out = [];
  const d = DG_BY_ID[id];
  if (!d) { out.push("없는 던전입니다"); return out; }
  if (!h || !h.loaded) { out.push("아직 불러오는 중입니다"); return out; }
  if (!dgNear(h)) out.push("던전 관리인 곁에서만 들어갈 수 있습니다");
  if (h.down > 0) out.push("쓰러진 동안은 들어갈 수 없습니다");
  if (h.dvs !== undefined && h.dvs >= 0) out.push("결투 중에는 들어갈 수 없습니다");
  if(ticket){if(!(h.bag?.m?.dungeon_ticket>0))out.push("던전 입장권이 없습니다");}
  else if (!h.admin && h.coins < d.fee) out.push("코인이 모자랍니다");
  if (freeSlot(runs, id) < 0) out.push("모든 칸이 차 있습니다 · 잠시 뒤에 오세요");
  return out;
}
// 함께 들어갈 사람 — 나와, 같은 파티로 광장에 있는 사람(쓰러졌거나 결투 중이면 빼고)
export const dgCrew = (g, h) => [h, ...(h.pty ? g.heroes.filter((o) => o && o !== h && o.pty === h.pty && o.loaded
  && !trading(o) && o.map === "plaza" && o.down <= 0 && !(o.dvs >= 0)) : [])];
function toPlaza(g, h) {
  h.map = "plaza";
  [h.x, h.y] = MAPS.plaza.spawn;
  h.x += (Math.random() - 0.5) * 120; h.y += (Math.random() - 0.5) * 60;
  h.gateCd = 1; stopMove(h);
  fx(g, "plaza", { kind: "ring", x: h.x, y: h.y - 10, r: 50, color: "#bfe6ff", t: 0.5, life: 0.5 });
}
export function rpgDungeon(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !req) return false;
  if (req.op === "leave") {
    if (!inDungeon(h)) return false;
    toPlaza(g, h);
    sys(g, pi, "던전에서 나왔습니다.");
    return true;
  }
  if (req.op !== "enter") return false;
  const d = DG_BY_ID[req.id];
  const why = whyDungeon(h, req.id, g.runs,!!req.ticket);
  if (why.length) return void sys(g, pi, why[0]);
  const slot = freeSlot(g.runs, d.id);
  const map = dgMapId(d.id, slot);
  if(req.ticket){h.bag.m.dungeon_ticket--;h.bag.v++;}
  else if (!h.admin) h.coins -= d.fee;
  g.mobs = g.mobs.filter((m) => m.map !== map);
  const crew = dgCrew(g, h), hpScale=Math.max(1,Math.max(...crew.map(o=>o.lv))/COMBAT_RULES.dungeonScaleLevel);
  g.runs.push({ u: abyssRunId(), hpScale, id: d.id, slot, map, t: DUNGEON.time, wave: 0, phase: "go", end: 0, gap: DUNGEON.waveGap,
    c0: Object.fromEntries(crew.map((o) => [o.pi, o.coins])) });   // 들어올 때 코인 — 끝나고 「아이템 획득」 창에 번 코인을 적는다(방장만 · 넘겨받으면 빠진다)
  crew.forEach((o, i) => {
    const [sx, sy] = MAPS[map].spawn;
    o.map = map; o.x = sx + (i % 2) * 60; o.y = sy + (i - 1.5) * 50; o.gateCd = 1; stopMove(o);
    fx(g, map, { kind: "ring", x: o.x, y: o.y - 10, r: 50, color: "#ffc58a", t: 0.5, life: 0.5 });
    sys(g, o.pi, `${d.name}에 들어왔습니다. ${Math.round(DUNGEON.time / 60)}분 안에 보스를 잡으세요.`);
  });
  sys(g, pi, req.ticket?"던전 입장권 한 장을 사용했습니다.":`입장료 ${d.fee.toLocaleString("ko-KR")}코인을 냈습니다.`);
  return true;
}
/* 던전 잇기(12월 31일 사용자 「새로고침 되도 원래 있던 자리로」) — 혼자 새로 고치면 빈 던전이 닫히고, 서버가 다시 뜨면 칸이 사라져 광장으로 갔다.
   기록 { u 판 번호, w 깬 무리 수, t 남은 초, s 체력 배율 }. 싸우던 무리는 처음부터 다시 나오고 입장료는 다시 받지 않는다. 끝난 판(clear · fail)은 남기지 않아 보상을 두 번 받지 않는다 */
function dungeonRecord(g, h) {
  const r = runOf(g, h), d = r && DG_BY_ID[r.id];
  if (!d || !r.u || (r.phase !== "go" && r.phase !== "boss") || !(r.t > 0)) return 0;
  const busy = r.phase === "boss" || g.mobs.some((m) => !m.dead && m.map === r.map);
  return { u: r.u, w: clamp(busy ? r.wave - 1 : r.wave, 0, d.waves.length), t: Math.ceil(r.t), s: r.hpScale || 1 };
}
// 같이 하던 사람이 아직 안에 있으면 그 칸, 없으면 빈 칸에 다시 연다. 돌려주는 값은 맵 id(못 이으면 "")
function dungeonResume(g, h, M, q) {
  const d = DG_BY_ID[M.dungeon];
  if (!d || !q || typeof q !== "object" || !(Number(q.u) > 0) || !(Number(q.t) > 0)) return "";
  let r = g.runs.find((o) => o.u === q.u);
  if (r && r.phase !== "go" && r.phase !== "boss") return "";
  if (!r) {
    const slot = freeSlot(g.runs, d.id);
    if (slot < 0) return "";
    const map = dgMapId(d.id, slot);
    g.mobs = g.mobs.filter((m) => m.map !== map);
    r = { u: q.u, hpScale: clamp(Number(q.s) || 1, 1, 100), id: d.id, slot, map, t: clamp(Number(q.t), 1, DUNGEON.time),
      wave: clamp(Math.floor(Number(q.w) || 0), 0, d.waves.length), phase: "go", end: 0, gap: DUNGEON.waveGap, c0: { [h.pi]: h.coins } };
    g.runs.push(r);
  }
  sys(g, h.pi, `연결이 다시 이어져 ${d.name} 도전을 이어 갑니다.`);
  return r.map;
}
// 던전 안의 사람마다 머리 위에 큰 글자를 띄운다
function dgCall(g, r, text, color, snd) {
  g.heroes.forEach((h) => { if (h && h.map === r.map) fx(g, r.map, { kind: "call", x: h.x, y: h.y - 130, text, color, t: 1.8, life: 1.8, snd, who: h.pi }); });
}
/* 무리 — 맵 가장자리(위 · 아래 · 오른쪽)에서 나와 가운데(DUNGEON.rally 둘레)로 몰려온다.
   돌아갈 자리(hx · hy)는 dgMobBody 가 가운데로 둔다 — stepBrute 가 그쪽으로 걷고, 가다가 사람을 알아채면 덤빈다 */
function spawnWave(g, r, d) {
  const M = MAPS[r.map];
  for (let i = 0; i < d.waves[r.wave - 1]; i++) {
    const lv = d.lv[0] + Math.floor(Math.random() * (d.lv[1] - d.lv[0] + 1));
    const side = Math.floor(Math.random() * 3);   // 0 위 · 1 아래 · 2 오른쪽
    const x = side === 2 ? M.w - 80 : M.w * (0.3 + Math.random() * 0.6);
    const y = side === 0 ? M.top + 30 : side === 1 ? M.h - 60 : M.top + 80 + Math.random() * (M.h - M.top - 160);
    const m = dgMobBody(g.nextId++, r.map, d.mob, lv, 0, x, y, r.hpScale||1);
    m.state = "idle"; m.t = Math.random() * 0.4;
    g.mobs.push(m);
  }
}
function tickRuns(g, dt) {
  g.runs = g.runs.filter((r) => {
    const d = DG_BY_ID[r.id];
    const inside = g.heroes.filter((h) => h && h.map === r.map);
    const close = () => { inside.forEach((h) => toPlaza(g, h)); g.mobs.forEach((m) => { if (m.map === r.map) m.dead = true; }); return false; };
    if (!d || !inside.length) return close();       // 모두 나갔다
    if (r.phase === "clear" || r.phase === "fail") {
      r.end -= dt;
      return r.end > 0 ? true : close();
    }
    if (r.halt > 0) { r.halt -= dt; return true; }   // 룬 보스 각성 — 남은 시간도 멈춘다
    r.t -= dt;
    const fail = (why) => {
      r.phase = "fail"; r.end = DUNGEON.failWait;
      g.mobs.forEach((m) => { if (m.map === r.map) m.dead = true; });
      dgCall(g, r, "던전 실패", "#ffb0a0", "over");
      inside.forEach((h) => sys(g, h.pi, `던전 실패 — ${why}. 곧 광장으로 돌아갑니다.`));
      return true;
    };
    if (r.t <= 0) { r.t = 0; return fail("시간이 다 되었습니다"); }
    if (inside.every((h) => h.down > 0)) return fail("모두 쓰러졌습니다");
    if (g.mobs.some((m) => !m.dead && m.map === r.map)) return true;
    if (r.phase === "boss") {                        // 보스를 잡았다 — 안에 있는 사람이 저마다 보상을 받는다
      r.phase = "clear"; r.end = DUNGEON.clearWait;
      const mat = MAT_BY_ID[d.reward.id];
      dgCall(g, r, "던전 완료!", "#ffd873", "clear");
      inside.forEach((h) => {
        if (!h.loaded) return;
        h.rec.dg += 1;
        // 「아이템 획득」 창 — 월드보스처럼 번 코인과 받은 물건을 한 창에(12월 11일 사용자)
        const got = r.c0 && r.c0[h.pi] != null ? Math.max(0, h.coins - r.c0[h.pi]) : 0;
        const show = (items) => lootShow(g, h.pi, "아이템 획득", d.name, [{ k: "coin", n: got }, ...items]);
        if (d.reward.rune) {                         // 룬 던전 — 그 던전의 룬 가운데 하나(+0)
          const k = d.reward.rune[Math.floor(Math.random() * d.reward.rune.length)];
          const q = giveRune(h, k);
          if (!q) { show([]); return void sys(g, h.pi, "룬 가방이 가득 차 보상을 받지 못했습니다. 스탯 창 룬 탭에서 정리해 주세요."); }
          fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: runeName(q), color: "#ffe08a", t: 2.4, life: 2.4, who: h.pi });
          sys(g, h.pi, `던전 보상 — ${runeName(q)}을 얻었습니다. 스탯 창 룬 탭에서 낄 수 있습니다.`);
          show([{ k: "rune", id: k, l: q.l, n: 1 }]);
          return;
        }
        if (d.reward.armor) {                        // 방어구 던전 — 그 부위 하나, 등급은 몫대로
          const gr = rollArmor(h.bag, d.reward.armor, Math.random(), armorCap(h));
          if (gr < 0) { show([]); return void sys(g, h.pi, "가방의 방어구 칸이 가득 차 보상을 받지 못했습니다."); }
          const name = armorName(d.reward.armor, gr);
          fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: name, color: ARMOR_GRADE_COL[gr], t: 2.4, life: 2.4, who: h.pi });
          sys(g, h.pi, `던전 보상 — ${jo(name, "을", "를")} 얻었습니다.${gr === 3 ? " 전설입니다!" : ""}`);
          show([{ k: "armor", id: d.reward.armor, g: gr, n: 1 }]);
          return;
        }
        const put = addMat(h.bag, d.reward.id, d.reward.n);
        if (put) fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: `${mat.name} ×${put}`, color: mat.color, t: 2, life: 2, who: h.pi });
        show([{ k: "material", id: d.reward.id, n: put }]);
        sys(g, h.pi, put ? `던전 보상 — ${mat.name} ${put}개를 얻었습니다.${put < d.reward.n ? " (가방이 가득 차 일부만)" : ""}`
          : `${jo(mat.name, "이", "가")} 가득 차 보상을 받지 못했습니다.`);
      });
      return true;
    }
    r.gap -= dt;
    if (r.gap > 0) return true;
    r.gap = DUNGEON.waveGap;
    if (r.wave < d.waves.length) {
      r.wave += 1;
      spawnWave(g, r, d);
      dgCall(g, r, `${r.wave}번째 무리`, "#f0dcb4", "wave");
    } else {
      r.wave += 1;
      r.phase = "boss";
      const B = d.boss;
      g.mobs.push(dgMobBody(g.nextId++, r.map, B.type, B.lv, 1, DUNGEON.w * 0.78, 800, r.hpScale||1));
      dgCall(g, r, `${MOB[B.type].boss.name} 등장`, "#ff9a7a", "boss");
    }
    return true;
  });
}

/* ── 심연의 탑 (abyssData.js) — 방장(전용 서버)만 판정 ─────────────────
   g.aruns 하나가 탑 칸 하나다. f 는 지금 오르는 층(다음 층을 기다리는 동안은 막 깬 층).
   phase: go 싸우는 중 · next 깨고 다음 층을 기다림 · fail 도전 끝(end 초 뒤 광장으로).
   손님은 스냅샷 ab 로 받은 g.aruns 로 층 · 남은 시간을 그린다 */
const ABYSS_PHASES = ["go", "next", "fail", "pick"];   // pick — 강화 카드를 모두 고를 때까지 멈춤(뒤에만 더한다)
// 테스트가 시계를 바꿀 수 있게 — 주(week) · 닿은 때(at)에 쓴다
const abyssNow = (g) => (typeof g.nowMs === "function" ? g.nowMs() : Date.now());
export const abyssNear = (h) => !!h && h.map === "plaza" && dist(h.x, h.y, ABYSS.gate.x, ABYSS.gate.y) <= ABYSS.reach;
export const inAbyss = (h) => !!(h && MAPS[h.map] && MAPS[h.map].abyss);
export const abyssRunOf = (g, h) => (h ? (g.aruns || []).find((r) => r.map === h.map) || null : null);
export const abyssFree = (aruns) => {
  for (let s = 0; s < ABYSS.slots; s++) if (!(aruns || []).some((r) => r.slot === s)) return s;
  return -1;
};
// 가방의 탑 기록 — 없거나 주가 바뀌었으면 고친다
function awOf(g, h) {
  const aw = rollAw(cleanAw(h.bag.aw), abyssWeek(abyssNow(g)));
  h.bag.aw = aw;
  return aw;
}
// 함께 들어갈 사람 — 던전과 같고(dgCrew), 400레벨이 안 되면 빠진다
export const abyssCrew = (g, h) => dgCrew(g, h).filter((o) => o === h || o.admin || o.lv >= ABYSS.lv);
// 들어갈 수 있는지 — 막히는 이유를 모은다. 화면(AbyssPanel.jsx)과 방장이 같이 쓴다
export function whyAbyss(h, aruns) {
  const out = [];
  if (!h || !h.loaded) return ["기록을 불러오는 중입니다"];
  if (!abyssNear(h)) out.push("광장의 탑 입구 곁에서 들어갈 수 있습니다");
  if (h.lv < ABYSS.lv && !h.admin) out.push(`레벨 ${ABYSS.lv} 필요 (지금 ${h.lv})`);
  if (h.down > 0) out.push("쓰러진 동안은 들어갈 수 없습니다");
  if (h.dvs !== undefined && h.dvs >= 0) out.push("결투 중에는 들어갈 수 없습니다");
  if (!h.admin && h.coins < ABYSS.fee) out.push("코인이 모자랍니다");
  if (abyssFree(aruns) < 0) out.push("모든 칸이 차 있습니다 · 잠시 뒤에 오세요");
  return out;
}
function toAbyssExit(g, h) {
  h.map = "plaza";
  [h.x, h.y] = ABYSS.exitAt;
  h.x += (Math.random() - 0.5) * 100; h.y += (Math.random() - 0.5) * 40;
  h.gateCd = 1; stopMove(h);
  fx(g, "plaza", { kind: "ring", x: h.x, y: h.y - 10, r: 50, color: "#9fd4ff", t: 0.5, life: 0.5 });
}
// 탑 안의 사람마다 머리 위에 큰 글자
function abyssCall(g, r, text, color, snd) {
  g.heroes.forEach((h) => { if (h && h.map === r.map) fx(g, r.map, { kind: "call", x: h.x, y: h.y - 130, text, color, t: 1.8, life: 1.8, snd, who: h.pi }); });
}
// req = { op: "enter" | "leave" | "buy", id }
export function rpgAbyss(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !req) return false;
  if (req.op === "leave") {
    if (!inAbyss(h)) return false;
    const r = abyssRunOf(g, h);
    toAbyssExit(g, h);
    sys(g, pi, `심연의 탑에서 나왔습니다.${r && r.best ? ` 이번 도전 ${r.best}층까지 올랐습니다.` : ""}`);
    return true;
  }
  if (req.op === "buy" || req.op === "open" || req.op === "first") return abyssReward(g, h, req);   // 교환 · 보관함 상자 · 최초 돌파 보상(abyssReward.js)
  if (req.op === "look") return abyssLook(g, h, req);
  if (req.op === "tjbuy") return jumpBuy(g, h, req);   // 층 이동 주문서 사기
  if (req.op === "card" || req.op === "curse" || req.op === "reroll") return inAbyss(h) && acChoose(g, h, req.op, Number(req.i) | 0);   // 강화 카드 고르기
  if (req.op !== "enter") return false;
  const why = whyAbyss(h, g.aruns);
  if (why.length) return void sys(g, pi, why[0]);
  const jump = Number(req.jump) | 0;               // 층 이동 주문서 — 이 층부터 오른다(0 이면 1층부터)
  if (jump) {
    const no = !g.server ? "층 이동 주문서는 새 서버에서만 쓸 수 있습니다" : trading(h) ? "거래 중에는 쓸 수 없습니다" : !jumpOf(h.bag, jump) ? "그 층의 이동 주문서가 없습니다" : "";
    if (no) return void sys(g, pi, no);
    setJump(h.bag, jump, jumpOf(h.bag, jump) - 1);
  }
  const slot = abyssFree(g.aruns), map = abyssMap(slot);
  const fee = h.admin ? 0 : ABYSS.fee;             // 입장료는 연 사람만 낸다 — 같이 들어온 파티원은 0
  h.coins -= fee;
  g.mobs = g.mobs.filter((m) => m.map !== map);
  const crew = abyssCrew(g, h);
  const hpScale = Math.max(1, Math.max(...crew.map((o) => o.lv)) / COMBAT_RULES.dungeonScaleLevel);   // 던전과 같은 파티 배율
  const run = { id: abyssRunId(), slot, map, f: jump ? jump - 1 : 0, best: 0, t: 0, phase: "pick", end: 1.5, hpScale };   // 들어가자마자 카드부터 고른다
  g.aruns.push(run);
  crew.forEach((o, i) => {
    const [sx, sy] = MAPS[map].spawn;
    o.map = map; o.x = sx - 120 + (i % 2) * 60; o.y = sy + (i - 1.5) * 50; o.gateCd = 1; stopMove(o);
    fx(g, map, { kind: "ring", x: o.x, y: o.y - 10, r: 50, color: "#9fd4ff", t: 0.5, life: 0.5 });
    sys(g, o.pi, `심연의 탑에 들어왔습니다. 층마다 ${ABYSS.time}초 · 수호자 층은 ${ABYSS.guardTime}초 안에 모두 잡으세요. 층을 깰 때마다 강화 카드를 고릅니다.`);
    acStart(g, o, o === h ? fee : 0);              // 강화 카드 — 들어가자마자 한 장(abyssCards.js)
    if (jump) {                                    // 건너뛴 층에서 골랐을 카드를 무작위로 — 카드 없이는 높은 층을 버틸 수 없다(정한 값)
      const n = acGrantRandom(g, o, jump - 1);
      sys(g, o.pi, `층 이동 주문서로 ${jump}층부터 오릅니다. 건너뛴 층의 강화 카드 ${n}장을 무작위로 받았습니다.`);
    }
  });
  if (!h.admin) sys(g, pi, `입장료 ${ABYSS.fee.toLocaleString("ko-KR")}코인을 냈습니다.`);
  return true;
}
/* 관리자 명령 /탑 — 그 사람을 원하는 층 앞에 올려 둔다(11월 17일 사용자 요청).
   탑을 새로 열거나, 이미 탑 안이면 그 칸의 층을 옮긴다. 입장료 · 레벨 · 광장 위치는 보지 않는다.
   run.adm 이 켜진 칸은 층을 깨도 파편 · 이번 주 기록 · 최고 층 기록을 올리지 않는다 — 건너뛴 층 보상 · 중복 지급을 막는 안전한 쪽.
   돌려주는 값: 막힌 이유 글(없으면 ""). 화면 · 방장 모두 같은 함수 */
export function abyssPlace(g, h, floor) {
  const f = Math.max(1, Math.floor(floor));
  const cur = abyssRunOf(g, h);
  if (cur) {                                       // 이미 탑 안 — 그 칸의 층만 옮긴다(같이 있는 사람도 함께)
    g.mobs.forEach((m) => { if (m.map === cur.map) m.dead = true; });
    cur.adm = 1; cur.f = f - 1; cur.phase = "next"; cur.end = ABYSS.gap; cur.t = 0;
    return "";
  }
  if (inAbyss(h)) return "탑 칸 정보를 찾지 못했습니다";
  if (abyssFree(g.aruns) < 0) return "탑 칸이 모두 차 있습니다. 잠시 뒤에 다시 해 주세요.";
  const slot = abyssFree(g.aruns), map = abyssMap(slot);
  g.mobs = g.mobs.filter((m) => m.map !== map);
  const hpScale = Math.max(1, h.lv / COMBAT_RULES.dungeonScaleLevel);
  (g.aruns || (g.aruns = [])).push({ id: abyssRunId(), slot, map, f: f - 1, best: 0, t: 0, phase: "pick", end: 1.5, hpScale, adm: 1 });
  const [sx, sy] = MAPS[map].spawn;
  h.map = map; h.x = sx - 120; h.y = sy; h.gateCd = 1; stopMove(h);
  h.hold = []; h.dest = null; h.dash = 0;
  fx(g, map, { kind: "ring", x: h.x, y: h.y - 10, r: 50, color: "#9fd4ff", t: 0.5, life: 0.5 });
  acStart(g, h);
  return "";
}
/* 다시 붙으면 탑을 잇는다(12월 4일 사용자 「심연의 탑 중에 광장으로 가지는 문제」).
   서버가 다시 뜨거나 6초 넘게 끊기면 세계 · 탑 칸이 사라져 광장으로 갔다. 저장 기록에 tw 를 남기고, 막 들어올 때(rpgJoin first) 그 층부터 잇는다.
   tw = { id 탑 칸, f 깬 층, t 싸우던 층의 남은 초, best, hs 체력 배율, adm, hp 체력 비율, ac 강화 카드(acPack), sl 시간 칸 }.
   - 파편 · 주간 기록 · 최고 층은 층을 깰 때 가방에 들어가 tw 와 같은 기록으로 저장된다 — 이은 뒤엔 f + 1 층부터라 같은 층 보상을 두 번 받지 않는다.
   - 싸우던 층은 그 층을 처음부터(몹 새로) 하되 시간은 끊기기 전 남은 만큼만(minT 아래로는 안 줄임). 쓰러졌거나 도전이 끝난 칸은 남기지 않는다(광장).
   - 체력 비율 · 카드 · 입장료는 이어 간다(입장료를 다시 받지 않는다). tw 는 전용 서버만 적는다 — 화면 저장은 장부가 옛 값을 지킨다(ledger.js) */
export const ABYSS_RESUME = { minT: 10 };   // 이어 하는 층의 남은 시간 하한(초) — 곧 끝나던 층도 몹을 다시 볼 틈은 준다
const abyssRunId = () => 1 + Math.floor(Math.random() * 2e9);
export function towerRecord(g, h) {
  const r = abyssRunOf(g, h);
  if (!r || !h || !h.ac || !h.loaded || h.down > 0 || r.phase === "fail" || !inAbyss(h)) return 0;
  const go = r.phase === "go";
  return { id: r.id || 0, f: Math.max(0, go ? r.f - 1 : r.f), t: go ? Math.max(1, Math.ceil(r.t)) : 0,   // 싸우던 층은 1 이상 — 0 이면 「층 사이」로 읽혀 시간을 처음부터 받았다(12월 5일 리뷰)
    best: r.best || 0,
    hs: r.hpScale || 1, adm: r.adm ? 1 : 0, hp: h.max > 0 ? Math.round((h.hp / h.max) * 1000) / 1000 : 1, ac: acPack(h), sl: backSlot() };
}
// 저장할지 견줄 값 — 보호막 · 고르는 시간처럼 늘 바뀌는 칸은 빼고, 남은 시간은 10초 단위만(D1 쓰기 한도)
export const towerKey = (tw) => (tw ? [tw.id, tw.f, Math.ceil(tw.t / 10), Math.round(tw.hp * 20), tw.ac[0], tw.ac[1], tw.ac[3], tw.ac[4], tw.ac[5], tw.sl] : 0);
function abyssResume(g, h, tw) {
  if (!tw || typeof tw !== "object" || !Array.isArray(tw.ac)) return;
  if (!backFresh(tw.sl, BACK.recent)) return;   // 오래된 기록 — 광장
  if (!h.admin && h.lv < ABYSS.lv) return;
  const f = clamp(Math.floor(Number(tw.f) || 0), 0, 1e6);
  g.aruns ||= [];
  let r = tw.id ? g.aruns.find((q) => q.id === tw.id && q.phase !== "fail") : null;   // 같이 오르던 사람이 아직 탑 안 — 그 칸으로
  if (!r) {
    const slot = abyssFree(g.aruns);
    if (slot < 0) return;
    const map = abyssMap(slot);
    g.mobs = g.mobs.filter((m) => m.map !== map);
    r = { id: tw.id || abyssRunId(), slot, map, f, best: clamp(Math.floor(Number(tw.best) || 0), 0, f + 1), t: 0, phase: "pick", end: 1.5,
      hpScale: clamp(Number(tw.hs) || 1, 1, 100), resT: Math.max(0, Number(tw.t) || 0) };
    if (tw.adm) r.adm = 1;
    g.aruns.push(r);
  }
  const [sx, sy] = MAPS[r.map].spawn;
  h.map = r.map; h.x = sx - 120; h.y = sy; h.gateCd = 1; stopMove(h);
  h.tx = undefined; h.ty = undefined;
  h.ac = null;
  acUnpack(h, tw.ac);
  h.ac.v = 1; h.ac.ph = r.phase === "go" ? "go" : "next"; h.ac.dl = GRACE.pickTime;
  refreshHp(h, true);
  h.hp = Math.max(1, Math.round(h.max * clamp(Number(tw.hp) || 1, 0.01, 1)));
  sys(g, h.pi, `연결이 다시 이어져 심연의 탑으로 돌아왔습니다. ${r.phase === "go" ? r.f : f + 1}층부터 이어 오릅니다.`);
}
// 층을 연다 — 수호자 층이면 수호자 하나, 아니면 몹 무리
function abyssFloor(g, r) {
  r.f += 1; r.phase = "go"; r.t = floorTime(r.f);
  if (r.resT) { r.t = Math.min(r.t, Math.max(r.resT, ABYSS_RESUME.minT)); r.resT = 0; }   // 이어 하는 층 — 끊기기 전 남은 시간으로
  const M = MAPS[r.map];
  g.heroes.forEach((h) => { if (h && h.map === r.map && h.ac) acFloorStart(g, h); });   // 강화 카드 — 층 시작 효과
  if (isGuardFloor(r.f)) {
    const q = floorGuard(r.f);
    g.mobs.push(abyssMobBody(g.nextId++, r.map, q.type, ABYSS.lv + r.f, 1, M.w * 0.74, (M.top + M.h) / 2, r.f, r.hpScale));
    abyssCall(g, r, `${r.f}층 · ${q.name}`, "#ffd38a", "boss");
    return;
  }
  const { type, lv } = floorMob(r.f);
  const elites = eliteCount(r.f);                 // 정예 — 무리의 앞 몇 마리
  for (let i = 0; i < floorMobs(r.f); i++) {
    const side = Math.floor(Math.random() * 3);   // 0 위 · 1 아래 · 2 오른쪽
    const x = side === 2 ? M.w - 80 : M.w * (0.3 + Math.random() * 0.6);
    const y = side === 0 ? M.top + 30 : side === 1 ? M.h - 60 : M.top + 80 + Math.random() * (M.h - M.top - 160);
    const m = abyssMobBody(g.nextId++, r.map, type, lv, 0, x, y, r.f, r.hpScale, i < elites ? 1 : 0);
    m.state = "idle"; m.t = Math.random() * 0.4;
    g.mobs.push(m);
  }
  abyssCall(g, r, `${r.f}층`, "#cfe6ff", "wave");
}
// 층을 깼다 — 안에 있는 사람이 저마다 파편을 받고 이번 주 기록이 오른다
function abyssClear(g, r, inside) {
  const f = r.f, guard = isGuardFloor(f), now = abyssNow(g);
  r.best = Math.max(r.best || 0, f);
  inside.forEach((h) => {
    if (!h.loaded || trading(h)) return;
    const aw = awOf(g, h);   // 관리자가 올려 둔 칸(abyssPlace)도 일반 도전과 같이 파편 · 주간 기록 · 최초 돌파가 쌓인다(11월 18일 사용자 요청)
    let n = guard ? ABYSS_REWARD.guard(f) : ABYSS_REWARD.floor(f), bonus = 0;
    n = acFloorShards(h, n, guard, f, matCount(h.bag, SHARD));   // 강화 카드 — 층계 수당 · 이자 · 금빛 족쇄
    if (guard && f > aw.fc) { bonus = acKeepShards(h, ABYSS_REWARD.weekBonus(f)); aw.fc = f; }   // 이번 주 처음 넘은 10층 단위
    if (f > aw.top) { aw.top = f; aw.at = now; }
    h.rec.atop = Math.max(h.rec.atop || 0, f);
    const put = addMat(h.bag, SHARD, n + bonus);
    h.bag.v += 1;
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 160, text: `${f}층 돌파 · 파편 +${put}`, color: "#9fd4ff", t: 1.6, life: 1.6, snd: guard ? "clear" : "coin", who: h.pi });
    if (bonus) sys(g, h.pi, `이번 주 처음 ${f}층을 넘었습니다. 보너스 파편 ${bonus}개를 더 받았습니다.`);
    if (put < n + bonus) sys(g, h.pi, "심연의 파편이 가득 차 일부만 받았습니다.");
  });
  inside.forEach((h) => { if (h.ac) acFloorClear(g, h, f); });   // 강화 카드 — 층 클리어 회복 · 숙성 · 다음 카드
}
/* 카드 단계(pick)와 그 뒤 출발 대기(next)에는 그 탑 맵의 모든 것이 멈춘다(11월 1일 사용자 요청).
   몹 · 날아가는 공격 · 깔린 스킬 · 사람이 받는 피해와 상태이상 · 강화 카드 타이머. rpgStep 이 틱마다 새로 셈한다 */
let HOLD = new Set();
export const abyssHeld = (map) => HOLD.has(map);
/* 룬 던전 2페이즈 시간 정지(12월 11일 사용자 「잠깐 시간이 멈추고 카메라가 보스로」) — 던전 칸 r.halt 초 동안 그 맵은 HOLD 처럼 멈추고
   사람도 걷기 · 공격 · 쿨타임 · 회복이 멈춘다(stepHeroes · rpgInput). 던전 남은 시간도 멈춘다(tickRuns). 화면은 rn_p2 연출의 halt 로 안다 */
let HALT = new Set();
export const runeHalted = (map) => HALT.has(map);
// 손님 화면 — 내 맵에 막 시작한 각성 연출이 있으면 멈춘 동안이다(내 영웅을 미리 걷게 하지 않는다 · 카메라)
export const haltFx = (g, map) => g.fx.findLast((f) => f.kind === "rn_p2" && f.map === map && f.halt && f.life - f.t < f.halt) || null;
function tickAbyss(g, dt) {
  g.aruns = (g.aruns || []).filter((r) => {
    const inside = g.heroes.filter((h) => h && h.map === r.map);
    const close = () => { inside.forEach((h) => toAbyssExit(g, h)); g.mobs.forEach((m) => { if (m.map === r.map) m.dead = true; }); return false; };
    if (!inside.length) return close();            // 모두 나갔다
    if (r.phase === "fail") { r.end -= dt; return r.end > 0 ? true : close(); }
    if (r.phase === "next") { r.end -= dt; if (r.end <= 0) abyssFloor(g, r); return true; }
    if (r.phase === "pick") {                      // 강화 카드 — 안에 있는 사람이 모두 고를 때까지 멈춘다(사람마다 GRACE.pickTime 초)
      let wait = false;
      inside.forEach((h) => { if (acPickTick(g, h, dt)) wait = true; });
      if (!wait) { r.phase = "next"; r.end = GRACE.startWait; abyssCall(g, r, `${GRACE.startWait}초 뒤 ${r.f + 1}층`, "#cfe6ff", "wave"); }
      return true;
    }
    r.t -= dt;
    const fail = (why) => {
      r.phase = "fail"; r.end = ABYSS.failWait; r.t = Math.max(0, r.t);
      g.mobs.forEach((m) => { if (m.map === r.map) m.dead = true; });
      abyssCall(g, r, r.best ? `도전 끝 · ${r.best}층` : "도전 끝", "#ffb0a0", "over");
      inside.forEach((h) => sys(g, h.pi, `심연의 탑 도전이 끝났습니다 — ${why}. ${r.best ? `${r.best}층까지 올랐습니다. ` : ""}곧 광장으로 돌아갑니다.`));
      return true;
    };
    if (r.t <= 0) return fail("시간이 다 되었습니다");
    if (inside.every((h) => h.down > 0)) return fail("모두 쓰러졌습니다");
    if (g.mobs.some((m) => !m.dead && m.map === r.map)) return true;
    abyssClear(g, r, inside);
    if (inside.some((h) => h.ac && h.ac.o.length)) r.phase = "pick";   // 카드를 다 고른 뒤 GRACE.startWait 초
    else { r.phase = "next"; r.end = ABYSS.gap; }
    return true;
  });
}
/* 파편 교환 · 상자 · 최초 돌파 보상 — 탑 입구 곁에서(abyssData.js ABYSS_SHOP · ABYSS_FIRST, 규칙 abyssReward.js).
   req = { op: "buy" | "open" | "first", id 물품 · 상자 id 또는 최초 돌파 차례, pick 고른 보상 차례, rid 요청 id }.
   같은 rid 가 다시 오면(망이 끊겨 다시 보냄) 아무것도 하지 않는다 — 처리한 rid 는 가방에 남아 저장 · 재접속 뒤에도 기억한다.
   새 여덟 물품 · 상자 · 돌파 보상은 전용 서버(g.server)만 판정한다. 확률은 서버가 정하고 화면이 보낸 수량 · 결과는 쓰지 않는다 */
function abyssReward(g, h, req) {
  if (!h.loaded || h.down > 0 || !ridOk(req.rid)) return false;
  if (ridSeen(h.bag, req.rid)) return true;
  const pick = Number.isInteger(req.pick) ? req.pick : undefined;
  if (req.op === "buy" && ABYSS_SHOP_BY_ID[req.id] && !ABYSS_SHOP_BY_ID[req.id].v2) return abyssBuyOld(g, h, req);
  if (!abyssNear(h)) return void sys(g, h.pi, "광장의 탑 입구 곁에서 받을 수 있습니다");
  if (!g.server) return void sys(g, h.pi, "새 교환 · 상자 · 돌파 보상은 새 서버에서만 받을 수 있습니다");
  if (trading(h)) return void sys(g, h.pi, "거래 중에는 받을 수 없습니다");
  const now = abyssNow(g);
  let r, name;
  if (req.op === "buy") { r = v2Buy(h, String(req.id), now, pick); name = ABYSS_SHOP_BY_ID[req.id] ? ABYSS_SHOP_BY_ID[req.id].name : ""; }
  else if (req.op === "open") { r = boxOpen(h, String(req.id), now, pick); name = "상자"; }
  else if (req.id === "all") { r = firstClaimAll(h, now); name = "최초 돌파 보상"; }
  else { const i = Number(req.id) | 0; r = firstClaim(h, i, now); name = ABYSS_FIRST[i] ? `${ABYSS_FIRST[i].f}층 최초 돌파 보상` : ""; }
  if (!r.ok) return void sys(g, h.pi, r.err);
  ridMark(abOf(h.bag), req.rid);
  fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: name, color: "#cfe6ff", t: 1.4, life: 1.4, snd: "coin", who: h.pi });
  sys(g, h.pi, `${name} — ${giveText(r.give)}을 받았습니다.`);
  return true;
}
/* 층 이동 주문서(abyssData.js ABYSS_JUMP) — 오닉스로 사서 bag.tj 에 쌓고, 들어갈 때(enter 의 jump) 한 장 쓴다. 전용 서버만 판정한다.
   같이 들어가는 파티도 그 층부터 오르고 주문서는 들어가기를 누른 사람 것만 쓴다(입장료와 같다) */
function setJump(bag, f, n) {
  const tj = { ...bag.tj };
  if (n > 0) tj[f] = n; else delete tj[f];
  if (Object.keys(tj).length) bag.tj = tj; else delete bag.tj;
  bag.v += 1;
}
// 살 수 없는 까닭(없으면 "") — 화면과 서버가 같이 쓴다
export function whyJumpBuy(h, f) {
  if (!h || !h.loaded) return "기록을 불러오는 중입니다";
  if (!Object.hasOwn(ABYSS_JUMP, f)) return "없는 주문서입니다";
  if (jumpOf(h.bag, f) >= JUMP_MAX) return `한 층에 ${JUMP_MAX}장까지 가질 수 있습니다`;
  const out = [];
  lackOx(h, ABYSS_JUMP[f], out);
  return out[0] || "";
}
function jumpBuy(g, h, req) {
  if (!h.loaded || h.down > 0 || !ridOk(req.rid)) return false;
  if (ridSeen(h.bag, req.rid)) return true;
  const f = Number(req.f) | 0;
  const why = !abyssNear(h) ? "광장의 탑 입구 곁에서 살 수 있습니다" : !g.server ? "층 이동 주문서는 새 서버에서만 살 수 있습니다"
    : trading(h) ? "거래 중에는 살 수 없습니다" : whyJumpBuy(h, f);
  if (why) return void sys(g, h.pi, why);
  if (!h.admin) { h.bag.ox = oxOf(h.bag) - ABYSS_JUMP[f]; if (!h.bag.ox) delete h.bag.ox; }
  setJump(h.bag, f, jumpOf(h.bag, f) + 1);
  ridMark(abOf(h.bag), req.rid);
  fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: `${f}층 이동 주문서`, color: "#cfe6ff", t: 1.4, life: 1.4, snd: "coin", who: h.pi });
  sys(g, h.pi, `${f}층 이동 주문서를 ${ONYX.name} ${ABYSS_JUMP[f]}개에 샀습니다.`);
  return true;
}
// 예전 넷(guard5 · ticket · t_walk · t_king) — 값 · 효과 그대로. 브라우저 방장 방식에서도 된다
function abyssBuyOld(g, h, req) {
  const it = ABYSS_SHOP_BY_ID[req.id];
  if (!abyssNear(h)) return void sys(g, h.pi, "광장의 탑 입구 곁에서 교환할 수 있습니다");
  const why = whyAbyssBuy(h, it.id);
  if (why) return void sys(g, h.pi, why);
  const [mat, cost] = it.cost, G = it.give;
  h.bag.m[mat] -= cost; if (h.bag.m[mat] <= 0) delete h.bag.m[mat];
  if (G.guard) h.bag.gd += G.guard;
  if (G.mat) addMat(h.bag, G.mat, G.n);
  if (G.title) h.rec[G.title] = 1;               // 칭호는 칭호 규칙(awardTitles)이 곧 준다
  h.bag.v += 1;
  ridMark(abOf(h.bag), req.rid);
  fx(g, h.map, { kind: "call", x: h.x, y: h.y - 110, text: it.name, color: "#cfe6ff", t: 1.4, life: 1.4, snd: "coin", who: h.pi });
  sys(g, h.pi, `${it.name} — 교환했습니다.`);
  return true;
}
// 예전 넷의 교환이 막힌 이유(없으면 "") — 화면과 방장이 같이 쓴다. 새 여덟은 abyssReward.js whyV2Buy
export function whyAbyssBuy(h, id) {
  const it = ABYSS_SHOP_BY_ID[id];
  if (!it) return "없는 물품입니다";
  if (!h || !h.loaded || !h.bag) return "기록을 불러오는 중입니다";
  const [mat, cost] = it.cost, G = it.give;
  if (matCount(h.bag, mat) < cost) return `${MAT_BY_ID[mat].name}이 모자랍니다`;
  if (G.guard && (h.bag.gd || 0) + G.guard > GUARD.max) return "하락 방지권을 더 가질 수 없습니다";
  if (G.mat && matCount(h.bag, G.mat) + G.n > matMax(G.mat)) return "가방이 가득 찼습니다";
  if (G.title && (h.rec[G.title] || 0) > 0) return "이미 받은 칭호입니다";
  return "";
}
// 외형 끼기 · 벗기 — 어디서나(능력치가 없다). req = { id, on }
function abyssLook(g, h, req) {
  if (!h.loaded || !LOOK_BY_ID[req.id]) return false;
  const r = lookSet(h, req.id, !!req.on, abyssNow(g));
  if (!r.ok) return void sys(g, h.pi, r.err);
  return true;
}
// 낀 외형 비트 — 손님은 스냅샷 값(h.alook), 방장 · 서버는 가방에서(스냅샷에 실을 때는 늘 가방에서 다시 센다)
export const abyssLookOf = (h) => (h ? (h.alook !== undefined ? h.alook : lookBits(h.bag, Date.now())) : 0);
/* 주간 순위 보상 — 지금은 장부(server/src/ledger.js fn_rpg_abyss_claim)가 저장 기록에 바로 넣는다(같은 rankClaim 규칙).
   이 함수는 영웅에 같은 규칙을 쓰는 시험 · 예비용이다. week 는 순위를 낸 주, rank 는 그 주 순위 */
export function abyssClaim(g, pi, week, rank) {
  const h = g.heroes[pi];
  if (!h || !h.loaded) return { ok: false, err: "token" };
  const r = rankClaim(h, week, rank, abyssNow(g));
  if (!r.ok) return r;
  fx(g, h.map, { kind: "call", x: h.x, y: h.y - 120, text: `주간 ${rank}위 보상`, color: "#ffd38a", t: 1.8, life: 1.8, snd: "clear", who: pi });
  sys(g, pi, `심연의 탑 지난주 ${rank}위 보상 — ${giveText(r.give)}을 받았습니다.`);
  return r;
}

/* ── 칭호 · 파티 (방장만 판정) ──────────────────────────────
   알림은 g.sys 에 남기고 손님에게도 보낸다 — 그 사람 채팅 칸에만 뜬다 */
export function sys(g, pi, msg) {
  const it = { who: pi, msg, at: g.t };
  g.sys.push(it);
  if (g.sys.length > 30) g.sys.shift();
  if (g.out) g.out.push({ k: "sys", ...it });
}
// 「아이템 획득」 창 — 월드보스 · 던전 보스 보상. items = [{ k: coin|onyx|material|potion|weapon|armor, id, n, g, set }]
export function lootShow(g, pi, title, sub, items) {
  const list = (items || []).filter((x) => x && x.n > 0);
  if (!list.length) return;
  const it = { who: pi, title, sub, items: list, at: g.t };
  (g.loots ||= []).push(it);
  if (g.loots.length > 10) g.loots.shift();
  if (g.out) g.out.push({ k: "loot", ...it });
}
const nameOf = (g, pi) => (g.names && g.names[pi]) || "모험가";
const partyOf = (g, id) => (id ? g.heroes.filter((o) => o && o.pty === id) : []);

// 조건을 채운 칭호를 준다. quiet 이면 알리지 않는다(들어올 때 예전 기록으로 받는 것)
function awardTitles(g, h, quiet) {
  const had = h.titles.length;
  TITLES.forEach((t) => {
    if (h.titles.includes(t.id) || !titleMet(h, t)) return;
    h.titles.push(t.id);
    if (!h.title) h.title = t.id;                   // 처음 얻은 칭호는 바로 단다
    if (quiet) return;
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 120, text: `칭호 「${t.name}」`, color: "#e9d39a", t: 1.4, life: 1.4,
      snd: "clear", who: h.pi });
    const up = titleUpText(titleUp(t));
    sys(g, h.pi, `칭호 「${t.name}」을 얻었습니다.${up ? ` ${up}.` : ""} 칭호 창에서 달 수 있습니다.`);
  });
  if (h.titles.length !== had) refreshHp(h);      // 칭호 보너스로 최대 체력이 오른다
}

// 조건을 채운 업적의 코인을 준다(codexData.js ACHIEVES). 한꺼번에 여럿이면(예전 기록) 한 줄로 알린다
// 칭호 보상은 같은 조건의 칭호를 awardTitles 가 준다
const ACH_SAY_MAX = 2;                            // 이만큼까지는 업적마다 알리고, 넘으면 한 줄로 묶는다
function awardAchieves(g, h) {
  const got = ACHIEVES.filter((a) => !achGot(h, a) && achMet(h, a));
  if (!got.length) return;
  const coin = got.reduce((n, a) => n + a.coin, 0);
  h.bag.ac = [...(h.bag.ac || []), ...got.map((a) => a.id)];
  h.bag.v += 1;
  h.coins += coin;
  if (got.length > ACH_SAY_MAX) {
    sys(g, h.pi, `업적 ${got.length}개를 이뤄 코인 ${coin.toLocaleString("ko-KR")}을 받았습니다. 도감 창에서 볼 수 있습니다.`);
    return;
  }
  got.forEach((a, i) => {
    fx(g, h.map, { kind: "call", x: h.x, y: h.y - 140 - i * 22, text: `업적 「${a.name}」`, color: "#e9d39a", t: 1.4, life: 1.4,
      snd: "clear", who: h.pi });
    sys(g, h.pi, `업적 「${a.name}」을 이뤄 코인 ${a.coin.toLocaleString("ko-KR")}을 받았습니다.`);
  });
}

// 칭호를 단다 — 얻은 것만. 빈 값이면 뗀다
export function rpgTitle(g, pi, id) {
  const h = g.heroes[pi];
  if (!h || !h.loaded) return false;
  if (id && !h.titles.includes(id)) return false;
  h.title = id || "";
  return true;
}

/* 파티 — req = { op: "invite", to } · { op: "accept" } · { op: "decline" } · { op: "leave" } */
export function rpgParty(g, pi, req) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || !req) return false;
  if (req.op === "invite") {
    const o = g.heroes[req.to];
    if (!o || o === h || !o.loaded || trading(o) || trading(h)) return false;
    if (o.pty && o.pty === h.pty) return void sys(g, pi, `${nameOf(g, o.pi)}님은 이미 같은 파티입니다.`);
    if (o.pty) return void sys(g, pi, `${nameOf(g, o.pi)}님은 다른 파티에 있습니다.`);
    if (h.pty && partyOf(g, h.pty).length >= PARTY.max) return void sys(g, pi, `파티는 ${PARTY.max}명까지입니다.`);
    if (blocks(h, nameOf(g, o.pi))) return void sys(g, pi, "차단한 사람은 파티에 초대할 수 없습니다.");
    if (blocks(o, nameOf(g, pi))) return void sys(g, pi, "지금 초대할 수 없습니다.");   // 나를 차단했다 — 알리지 않고 막는다(block.js)
    o.invite = { from: pi, t: PARTY.inviteT };
    sys(g, pi, `${nameOf(g, o.pi)}님을 파티에 초대했습니다.`);
    sys(g, o.pi, `${nameOf(g, pi)}님이 파티에 초대했습니다.`);
    return true;
  }
  if (req.op === "accept" || req.op === "decline") {
    const inv = h.invite;
    h.invite = null;
    const from = inv && g.heroes[inv.from];
    if (!from) return void sys(g, pi, "초대한 사람이 서버에 없습니다.");
    if (req.op === "decline") { sys(g, from.pi, `${nameOf(g, pi)}님이 초대를 거절했습니다.`); return true; }
    if (h.pty) leaveParty(g, h);
    if (!from.pty) from.pty = g.nextParty++;
    if (partyOf(g, from.pty).length >= PARTY.max) return void sys(g, pi, `파티가 가득 찼습니다(${PARTY.max}명).`);
    h.pty = from.pty;
    partyOf(g, h.pty).forEach((o) => sys(g, o.pi, o === h ? `${nameOf(g, from.pi)}님의 파티에 들어갔습니다.` : `${nameOf(g, pi)}님이 파티에 들어왔습니다.`));
    return true;
  }
  if (req.op === "leave") {
    if (!h.pty) return false;
    leaveParty(g, h);
    sys(g, pi, "파티에서 나왔습니다.");
    return true;
  }
  return false;
}
function leaveParty(g, h) {
  const id = h.pty;
  h.pty = 0;
  partyOf(g, id).forEach((o) => sys(g, o.pi, `${nameOf(g, h.pi)}님이 파티에서 나갔습니다.`));
}

// 초대가 지나면 지우고, 혼자 남은 파티는 푼다. 칭호 조건은 0.5초마다 다시 본다
function tickSocial(g, dt) {
  const count = {};
  g.heroes.forEach((h) => {
    if (!h) return;
    if (h.invite) {
      h.invite.t -= dt;
      if (h.invite.t <= 0 || !g.heroes[h.invite.from]) h.invite = null;
    }
    if (h.pty) count[h.pty] = (count[h.pty] || 0) + 1;
  });
  g.heroes.forEach((h) => {
    if (h && h.pty && count[h.pty] < 2) { h.pty = 0; sys(g, h.pi, "파티원이 모두 떠나 파티가 풀렸습니다."); }
  });
  g.titleT -= dt;
  if (g.titleT <= 0) {
    g.titleT = 0.5;
    g.heroes.forEach((h) => { if (h && h.loaded && !trading(h)) { if (alchLv(h) >= ALCH.titleLv && !h.rec.alch) h.rec.alch = 1; awardTitles(g, h, false); awardAchieves(g, h); givePersonal(g, h); giveAdminLegends(g, h); giveAdminKit(g, h); } });
  }
}

// 지금 사람이 한 명이라도 있는 맵 — 이 맵들만 판정을 돈다(rpgStep)
export const mapsAwake = (g) => new Set(g.heroes.filter(Boolean).map((h) => h.map));

export function rpgStep(g, dt) {
  g.t += dt;
  g.shake = Math.max(0, g.shake - dt * 1.6);
  if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
  g.fx = g.fx.filter((f) => { f.t -= dt; return f.t > 0; });
  HOLD = new Set((g.aruns || []).filter((r) => r.phase === "pick" || r.phase === "next").map((r) => r.map));
  HALT = new Set((g.runs || []).filter((r) => r.halt > 0).map((r) => r.map));
  soloFrozen(g).forEach((m) => HALT.add(m));      // 솔로 아레나 — 전술 고르기 · 카운트다운 · 결과 동안 멈춘다
  HALT.forEach((m) => HOLD.add(m));

  stepHeroes(g, dt); setFxBy(-1);
  tickLater(g, dt);                               // 잇달아 나가는 스킬(연사 · 화염베기 · 유성)
  tickZones(g, dt); setFxBy(-1);
  xmasZones(xmasEngine, g, dt);                  // 산타 장신구 빙판 · 눈밭                  // 빙판길 · 잔화
  tickMissiles(g, dt); setFxBy(-1);               // 날아가는 무기 스킬(구체 · 화살)
  tickRifts(g, dt);                               // 은하 지팡이 균열
  keepDummies(g);                                 // 훈련장 허수아비
  tickSocial(g, dt);
  tickDuels(g, dt);
  tickRace(raceEngine, g, dt);
  tickRuns(g, dt);
  tickAbyss(g, dt);
  tickSolo(soloEngine, g, dt);
  tickHerbs(g, dt);                               // 채집한 약초 자리가 다시 난다(alchemy.js)
  tickWorldBoss(worldBossEngine,g,dt);tickGuild(guildEngine,g,dt);
  giftTick(g, Date.now(), giftPlaces);            // 산타 선물 상자 — 테스트 서버만, 1시간마다 새로 놓는다
  tickHigh(highEngine, g, dt);                    // 800~1200 — 지나온 자리 기록 · 균열 · 회복 구역
  g.hits = g.hits.filter((s) => {
    if (HOLD.has(s.map)) return true;             // 탑 카드 단계 — 날아가던 공격도 멈춘다
    s.t -= dt;
    if (s.t > 0) return true;
    landHit(g, s);
    return false;
  });
  // 사람이 없는 맵은 멈춘다 — 몹 움직임 · 상태 시간 · 다시 나오기 모두. 사람이 들어오면 멈춘 자리에서 이어 돈다.
  // 10월 26일 사냥터(zone)만 멈추던 것을 11월 7일 모든 맵으로 넓혔다. 월드보스 · 길드 토벌 보스는 서버 시간표를 따라 그대로 돈다
  const awake = mapsAwake(g);
  g.mobs.forEach((m) => { if (!m.dead && !HOLD.has(m.map) && (awake.has(m.map) || isWorldBoss(m) || isGuildBoss(m))) stepMob(g, m, dt); });
  g.mobs = g.mobs.filter((m) => !m.dead);

  // 무리마다 한 마리가 죽으면 한 마리 — 정해진 수를 넘지 않는다
  const alive = SPAWNS.map(() => 0), wait = SPAWNS.map(() => 0);
  g.mobs.forEach((m) => { if (m.gi >= 0) alive[m.gi] += 1; });
  g.respawn = g.respawn.filter((r) => {
    if (!awake.has(SPAWNS[r.gi].map)) { wait[r.gi] += 1; return true; }   // 빈 맵 — 다시 나오기까지 남은 시간도 멈춘다
    r.t -= dt;
    if (r.t > 0) { wait[r.gi] += 1; return true; }
    if (alive[r.gi] < SPAWNS[r.gi].n) { spawnMob(g, r.gi); alive[r.gi] += 1; }
    return false;
  });
  SPAWNS.forEach((sp, gi) => {
    for (let i = alive[gi] + wait[gi]; i < sp.n; i++) g.respawn.push({ t: sp.respawn, gi });
  });
}

// 장착한 특별 무기 id — 손님은 스냅샷으로 받은 값(wsp), 방장은 가방에서 바로 본다
export function heldSpecial(h) {
  if (!h) return "";
  if (h.wsp !== undefined) return h.wsp;
  const w = h.bag && equipped(h.bag);
  return (w && w.sp) || "";
}

/* ── 주고받기 ──────────────────────────────────────────── */
export const mapIdx = (id) => Math.max(0, MAP_IDS.indexOf(id));   // 스냅샷의 맵 차례 — 전용 서버가 사람마다 제 맵 몹만 골라 보낼 때도 쓴다
// 누르고 있는 방향을 짧은 글자로 — 방장이 받은 입력을 손님이 견주어 보려고 스냅샷에 싣는다(순서는 상관없다)
export const holdKey = (dirs) => (dirs || []).map((d) => d[0]).sort().join("");

/* 가방은 스냅샷마다 보내지 않는다 — 바뀐 사람 것과, 놓쳤을 때를 대비해 차례가 된 한 사람 것만 싣는다 */
function packBags(g) {
  const out = {};
  const n = g.heroes.length;
  g.bagRR = (g.bagRR + 1) % n;
  g.heroes.forEach((h, pi) => {
    if (!h) return;
    if (h.bagSent !== h.bag || h.bagSentV !== h.bag.v || pi === g.bagRR) {
      out[pi] = h.bag;
      h.bagSent = h.bag; h.bagSentV = h.bag.v;
    }
  });
  return out;
}

export function rpgPack(g) {
  const busy = new Set(g.heroes.filter(Boolean).map((h) => h.map));
  return {
    h: g.heroes.map((h) => (h
      ? [Math.round(h.x), Math.round(h.y), h.dir, Math.round(h.hp), h.max, r1(h.down), h.lv, h.xp,
        r1(h.sk), h.swing > 0 ? 1 : 0, mapIdx(h.map), h.coins, h.quest.on ? 1 : 0, h.quest.n, h.kills,
        h.flash > 0 ? 1 : 0, h.loaded ? 1 : 0, h.buff > 0 ? 1 : 0, h.guard > 0 ? 1 : 0, h.auto ? 1 : 0, h.face,
        STAT_IDS.map((k) => h.st[k]), packBuffs(h), h.admin ? (h.bag && h.bag.ao ? 2 : 1) : 0,
        ACTIVE_SKILLS.map((s) => r1((h.scd && h.scd[s.id]) || 0)), r1(h.dashCd || 0),
        holdKey(h.hold), h.fire ? 1 : 0,
        h.pty, h.invite ? h.invite.from : -1, TITLES.findIndex((t) => t.id === h.title),
        TITLES.reduce((bits, t, i) => (i < TITLE_BITS && h.titles.includes(t.id) ? bits | (1 << i) : bits), 0),
        REC_IDS.map((k) => h.rec[k]), heldSpecial(h),
        h.honor || 0, h.duelInv ? h.duelInv.from : -1, h.dvs, h.dph, r1(h.dtl || 0), h.ring,
        REQ_NPCS.map((n) => (h.reqs[n.id] ? [h.reqs[n.id].i, h.reqs[n.id].n,(h.reqs[n.id].coinOnly??(h.lv>REQUESTS[n.id][h.reqs[n.id].i].lv))?1:0] : 0)), h.gift === GIFT.id ? 1 : 0,
        (h.inq && h.inq.hold) || 0, h.inq && h.inq.hold ? Math.round((g.t - (h.inqAt ?? g.t)) * 1000) : 0,
        packArmor(h),
        TITLES.reduce((bits, t, i) => (i >= TITLE_BITS && i < TITLE_BITS * 2 && h.titles.includes(t.id) ? bits | (1 << (i - TITLE_BITS)) : bits), 0),
        packSkillState(h), packTrain(g, h), h.rs === RESET.id ? 1 : 0, h.pvpOn ? 1 : 0, h.ts || 0, trading(h) ? h.trade : null,h.guild||null,
        packAdv(h),                             // 53 — 전직 상태
        {team:h.duelTeam,size:h.duelSize||0,color:h.duelColor??-1,potions:h.duelPotions||0,pick:h.duelPick||0,tauntBy:h.tauntBy??-1,tauntT:h.tauntT||0,inv:h.duelInv||null,questCoinOnly:h.quest.coinOnly,empower:h.empower||0,wear:wearOf(h),hideGear:h.hideGear||0,
          t3:TITLES.reduce((bits, t, i) => (i >= TITLE_BITS * 2 && h.titles.includes(t.id) ? bits | (1 << (i - TITLE_BITS * 2)) : bits), 0),   // 63번째 칭호부터(11월 9일)
          al:lookBits(h.bag, Date.now()),
          ga:h.gath ? [h.gath.i, r1(h.gath.t)] : 0,
          oa:accWorn(h.bag),xa:cleanXwBits(h.bag),sk:skinWornIdx(h),pe:(h.bag&&h.bag.pt&&h.bag.pt.e)||0,xc:xmasPack(h)},   // pe 데리고 다니는 크리스마스 펫(차례+1, christmas.js)   // 단 장신구 비트(onyxData.js OX_ACC, 11월 27일) — 남의 화면도 그린다   // 약초 채집 중 — [채집물 번호, 남은 초](alchemy.js)   // 낀 심연 외형 비트(abyssData.js ABYSS_LOOKS) — 남의 화면도 그린다
        h.dest ? [Math.round(h.dest.x), Math.round(h.dest.y)] : 0,
        packBloodJob(h),   // 78 — 섬멸자(sxJob.js packSx → h.spec 그림 값, 아니면 0) // 77 — 010 · 011 획득 루트(dancerQuest.js, 아니면 0) // 76 — 010 · 011(dancerJob.js packDancer → h.dcv, 아니면 0) // 75 — Kitsune 009 획득 루트(kqQuest.js, 아니면 0) · 74 — Kitsune 009(kitsuneJob.js packKs → h.ksv, 아니면 0) · 73 — 얼음 낚시 찌 [x, y, 입질](테스트 서버, 아니면 0) · 72 — Weapon Master 008 획득 루트(wmQuest.js, 아니면 0) · 71 — Weapon Master 008(weaponmasterJob.js packWm → h.wmv, 아니면 0) · 70 — 룬 조건 이동 속도(rune.js runeTick, 몫) · 69 — Leviathan 007(leviathanJob.js packLeviathan, 아니면 0) · 68 — Leviathan 007 획득 루트(leviQuest.js, 아니면 0) · 67 — 결투 주간 명예(honorData.js) · 66 — Wyvern Knight 006 획득 루트(wyvernQuest.js) · 65 — Wyvern Knight 006(wyvernJob.js packWyvern, 아니면 0) · 64 — Illusionist 005 획득 루트(illusionQuest.js, 아니면 0) · 63 — Illusionist 005(illusionJob.js packIllusion, 아니면 0) · 62 — Necromancer 004(necroJob.js, 아니면 0) · 61 — Necromancer 004 획득 루트(necroQuest.js) · 60 — Engineer 003 획득 루트(engineerQuest.js, 아니면 0) · 59 — 마지막 진혼곡 연출 · 58 — Engineer 003(engineerJob.js, 아니면 0) · 57 — Gambler 002(gamblerJob.js, 아니면 0) · 56 — BLOOD-001(bloodJob.js) · 54 — 결투 팀·물약·도발·의뢰·마법진 상태 · 55 — 마우스 이동 목적지(없으면 0)
        packGambler(h), packEngineer(h), packRq(h), packEq(h), packNq(h), packNecro(h), packIllusion(h), packIq(h), packWyvern(h), packWq(h), heroWeekHonor(h), packLq(h), packLeviathan(h), h.rnCs || 0, packWm(h), packWmq(h), (h.map === ICE_FISHING_MAP.id && h.fsh) || 0, packKs(h), packKq(h), packDancer(h), packDq(h), packSx(h), packSxq(h), packCheckmater(h), packWukong(h), packBlackdragon(h), packRt(h), packSolo(h)] // 82 — BLACK DRAGON 014(blackdragonJob.js packBlackdragon → h.hrv, 아니면 0) · 81 — WUKONG 013(wukongJob.js packWukong → h.wkv, 아니면 0) · 80 — CHECKMATER 012(checkmaterJob.js packCheckmater → h.ckv, 아니면 0) · 79 — 총사 2차 각성(sxQuest.js packSxq, 아니면 0)
      : 0)),
    b: packBags(g),
    hb: packHerbs(g),                             // 채집한 약초 자리 — { 번호: 다시 나기까지 초 }(alchemy.js)
    w: g.heroes.map((h) => (h && h.who) || ""),    // 자리마다 앉은 사람 id — 손님이 제 자리 영웅인지 견준다(남의 기록을 제 것으로 저장하지 않게)
    duels:structuredClone(g.duels),race:g.race?structuredClone(g.race):null,powerCircles:structuredClone(g.powerCircles||[]),
    gb: g.gifts ? { s: g.gifts.s, n: g.gifts.l.length, l: g.gifts.l.filter((q) => busy.has(q.m)) } : 0,   // 산타 선물 상자 — 사람이 있는 맵의 것만(테스트 서버)
    wb: structuredClone(g.wb), wbServer:g.wbServer,gr:structuredClone(g.gruns||[]),grr:structuredClone(g.gresults||[]),
    ver: BUILD,                                   // 방장의 빌드 — 손님이 견주어 옛 버전 방장을 알아챈다
    // 몹은 사람이 있는 맵의 것만 — 사냥터가 늘어 모두 보내면 메시지가 너무 커진다(손님은 제 맵만 그린다)
    m: g.mobs.filter((m) => busy.has(m.map)).map((m) => [m.id, mapIdx(m.map), Math.round(m.x), Math.round(m.y), Math.round((m.hp / m.max) * 100),
      (m.freeze > 0 ? 1 : 0) | (m.slow > 0 ? 2 : 0) | (m.poison > 0 ? 4 : 0) | (m.burn > 0 ? 8 : 0)
        | (m.stun > 0 ? 16 : 0) | (m.shred > 0 ? 32 : 0) | (m.flash > 0 ? 64 : 0)
        | (m.air > 0 ? 128 : 0) | (m.brand > 0 ? 256 : 0) | (m.bind > 0 ? 512 : 0) | (m.wkUntil > g.t ? 1024 : 0) | (bloodShown(m) << 11),   // 1024 명사수 약점 표식 · 2048~ 혈흔 중첩 0~5(크림슨 레퀴엠, 3비트)
      m.ax < 0 ? 1 : 0, m.moving ? 1 : 0, MOB_TYPES.indexOf(m.type), m.lv, m.boss, m.bite > 0 ? 1 : 0, m.pose || 0, m.warnR || 0,
      // 보스는 체력을 그대로도 싣는다 — 손님 체력바가 1% 단위로 끊기지 않게
      m.boss ? Math.max(0, Math.ceil(m.hp)) : 0, m.boss ? m.max : 0, r1(m.taunt||0),m.tgt, m.elite ? 1 : 0,   // 18 정예(심연의 탑)
      m.hshT > 0 || m.hbar > 0 || m.hbuffT > 0 || m.hform || m.hmode || m.hact || m.hph ? highFlags(m) : 0, m.rq ? [m.rq,m.own,m.rqOwner,m.rqPhase||0,m.rqShield||0,m.rqStun||0,m.rqCd||0,m.rqWarn] : 0, m.eq ? [m.eq, m.own] : 0, m.kq ? [m.kq, m.own, m.kqf || 0] : 0, m.dq ? [m.dq, m.own, m.dqf || 0] : 0, m.sx ? [m.sx, m.own, m.sxf || 0, m.smax ? Math.round(Math.max(0, m.shp) / m.smax * 100) : -1, m.sxOpen > 0 ? 1 : 0, m.sxFoe === 'shield' ? Math.round((m.sxFace || 0) * 100) / 100 : 0] : 0, m.rt ? [m.rt, m.own, m.rtf || 0, m.rti || 0, m.rtz || 0] : 0, m.sa ? packSoloMob(m) : 0]),   // 25 012 · 013 · 014 획득 루트 적 [종류, 주인 자리, 상태, 차례, 색]   // 24 총사 2차 각성 [종류, 주인 자리, 상태, 체력 %, 노출, 방패 방향]   // 23 010 · 011 획득 루트 과녁 [종류, 주인 자리, 상태]   // 22 Kitsune 009 제단 보스 [막, 주인 자리, 상태 비트]   // 21 Engineer 003 시험 몹 [종류, 주인 자리]   // 19 800~1200 몹 상태(방패 · 방어막 · 강화 · 형태 · 단계)
    // 던전 — [던전 차례, 칸, 남은 초, 무리 차례, 단계, 돌아가기까지 남은 초]
    d: g.runs.map((r) => [DUNGEONS.findIndex((q) => q.id === r.id), r.slot, Math.ceil(r.t), r.wave, RUN_PHASES.indexOf(r.phase), r1(r.end),r.hpScale||1]),
    // 심연의 탑 — [칸, 층, 남은 초, 단계, 돌아가기 · 다음 층까지 남은 초, 파티 배율, 이번 도전 최고 층]. 필드는 뒤에만 더한다
    ab: (g.aruns || []).map((r) => [r.slot, r.f, Math.ceil(r.t), ABYSS_PHASES.indexOf(r.phase), r1(r.end), r.hpScale || 1, r.best || 0]),
    // 심연의 탑 강화 카드 — 자리마다 [고른 카드, 선택지, 저주인가, 남은 고르기 …](abyssCards.js acPack). 탑 안의 사람만
    ac: Object.fromEntries(g.heroes.filter((h) => h && h.ac).map((h) => [h.pi, acPack(h)])),
  };
}

export function rpgApply(g, s) {
  if(s.duels)g.duels=structuredClone(s.duels);if(s.race)g.race=structuredClone(s.race);if(s.powerCircles)g.powerCircles=structuredClone(s.powerCircles);
  if(s.wb)g.wb=structuredClone(s.wb);
  if (s.gb !== undefined) g.gifts = s.gb ? structuredClone(s.gb) : null;
  if(s.gr)g.gruns=structuredClone(s.gr);if(s.grr)g.gresults=structuredClone(s.grr);
  if(s.wbServer)g.wbServer=s.wbServer;
  if (s.hb && typeof s.hb === "object") g.herbs = Object.fromEntries(Object.entries(s.hb).filter(([k, t]) => HERBS[k] && t > 0).map(([k, t]) => [k, Number(t)]));
  s.h.forEach((row, pi) => {
    if (!row) { g.heroes[pi] = null; return; }
    const map = MAP_IDS[row[10]] || "plaza";
    let h = g.heroes[pi];
    if (!h) { h = g.heroes[pi] = makeHero(pi, g.looks[pi], map); h.x = row[0]; h.y = row[1]; }
    if(row[54]){const extra=row[54];h.duelTeam=extra.team;h.duelSize=extra.size;h.duelColor=extra.color??-1;h.duelPotions=extra.potions;h.duelPick=extra.pick||0;h.tauntBy=extra.tauntBy;h.tauntT=extra.tauntT;h.empower=extra.empower;h.wear=extra.wear||null;h.hideGear=cleanHideGear(extra.hideGear);h.duelInv=extra.inv?structuredClone(extra.inv):null;h.alook=Number(extra.al)||0;h.t3=Number(extra.t3)||0;h.oxw=Number(extra.oa)||0;h.xaw=Number(extra.xa)||0;h.skv=Number(extra.sk)||0;h.pev=Number(extra.pe)||0;h.xgv=Array.isArray(extra.xc)?extra.xc:0;h.gath=Array.isArray(extra.ga)&&HERBS[extra.ga[0]]?{i:extra.ga[0],t:Number(extra.ga[1])||0,x:h.x,y:h.y,at:Date.now()}:null;}
    h.rqRun = row[59] || null;
    applyBloodJob(h, row[56]);                     // BLOOD-001 — 혈량 · 직업 레벨 · 차징 · 내 혈흔(화면 값 h.bdv)
    applyGambler(h, row[57]);                      // Gambler 002 — 칩 · 직업 레벨 · 대기 · 보호막(화면 값 h.gmv)
    applyEngineer(h, row[58]);                     // Engineer 003 — 전력 · 과열 · 설치물(화면 값 h.env)
    applyEq(h, row[59 + 1]);                       // Engineer 003 획득 루트 — 결과 · 미믹 · 시험(화면 값 h.eqv)
    applyIllusion(h, row[63]);                     // Illusionist 005 — 트릭 · 대기 · 거울 집 · 연계(화면 값 h.ilv)
    const wasSlashing = h.wyv?.sbSlash?.charging === false;
    applyWyvern(h, row[65]);                      // Wyvern Knight 006 — 용혈 · 대기 · 와이번 · 해방(화면 값 h.wyv)
    h.whv = row[67] || 0;                          // 결투 주간 명예(honorData.js heroWeekHonor)
    h.rnCs = Number(row[70]) || 0;                 // 룬 — 방장이 센 조건 이동 속도(걷기 예측이 같은 값을 쓴다)
    applyWm(h, row[71]);                           // Weapon Master 008 — 슬롯 · 대기 · 날아감 · 재입력(화면 값 h.wmv)
    applyLeviathan(h, row[69]);                    // Leviathan 007 — 수압 · 대기 · 연계 · 회피(화면 값 h.levv)
    applyWmq(h, row[72]);
    applyKs(h, row[74]);
    applyDq(h, row[77]);
    applySx(h, row[78]);                           // 섬멸자 — 대기 · 자세 · 쓸 수 있는 기술(화면 값 h.spec)
    applySxq(h, row[79]);                          // 총사 2차 각성 — 결과 · 시험(화면 값 h.sxqv)                           // 010 · 011 획득 루트 — 화면 값 h.dqv
    applyWukong(h, row[81]);                       // WUKONG 013 — 화면 값 h.wkv
    applyCheckmater(h, row[80]);                   // CHECKMATER 012 — 화면 값 h.ckv
    applySolo(h, row[84]);                         // 솔로 아레나 — 화면 값 h.sa
    applyRt(h, row[83]);                          // 012 · 013 · 014 획득 루트 — 화면 값 h.rtv
    applyBlackdragon(h, row[82]);                  // BLACK DRAGON 014 — 화면 값 h.hrv
    applyDancer(h, row[76]);                       // 010 · 011 — 화면 값 h.dcv
    applyKq(h, row[75]);                           // Kitsune 009 획득 루트 — 화면 값 h.kqv                           // Kitsune 009 — 요력 · 대기 · 반격 · 현신(화면 값 h.ksv)
    h.fsh = Array.isArray(row[73]) ? row[73] : 0;  // 얼음 낚시 찌 — 남의 화면에 줄을 그린다                          // Weapon Master 008 획득 루트 — 화면 값 h.wmqv
    applyLq(h, row[68]);                           // Leviathan 007 획득 루트 — 테스트 서버 표시 · 결과 · 퍼즐 · 탈출(화면 값 h.lqv)
    applyWq(h, row[66]);                           // Wyvern Knight 006 획득 루트 — 테스트 서버 표시 · 결과 · 시련(화면 값 h.wqv)
    applyIq(h, row[64]);                           // Illusionist 005 획득 루트 — 테스트 서버 표시 · 결과 · 시험(화면 값 h.iqv)
    applyNq(h, row[61]);                           // Necromancer 004 획득 루트 — 결과 · 미믹 · 시험(화면 값 h.nqv)
    applyNecro(h, row[62]);                        // Necromancer 004 — 영혼 · 대기 · 그림자 · 흔적(화면 값 h.ncv)
    h.serverTs = row[50] || 0; // 확정 기록을 방장이 받았는지 확인한다
    if ((row[50] || 0) < (h.ts || 0) && (!s.w || s.w[pi] === h.sw || s.w[pi] === h.who)) return;
    h.guild=row[52]||null;h.ts = row[50] || 0; h.trade = row[51] || null; h.tradeAck = row[51]?.q || 0;
    g.tradeVersion = row.length > 51;
    h.sw = Array.isArray(s.w) ? s.w[pi] || "" : undefined;   // 방장이 아는 이 자리 주인(옛 방장이면 모른다)
    const mine = pi === g.mySeat;
    if (mine && row.length > 43) g.ackHoldQ = row[42];
    const moved = h.map !== map;
    h.map = map;
    if (mine) {                                    // 마우스 이동 — 55번 줄이 없으면 옛 방장 · 서버라 목적지를 쓰지 못한다
      h.mvOk = row.length > 55 ? 1 : 0;
      if (!h.mvOk || moved) stopMove(h);
      // 서버가 내 mv 를 이미 받았는데(번호가 내 마지막 mv 이상) 목적지가 없다 — 닿았거나 막혀서 서버가 취소했다. 나도 멈춘다
      else if (h.dest && !row[55] && (g.ackHoldQ || 0) >= (h.mvQ || 0)) stopMove(h);
    }
    h.tx = row[0]; h.ty = row[1];
    // 내 영웅은 내 화면에서 먼저 걷는다. 맵을 옮겼거나 크게 벌어졌을 때만 맞춘다.
    // 방금 내 화면에서 대쉬했으면 방장 위치가 따라올 때까지 크게 벌어져도 기다린다
    const slack = mine && h.predict > 0 ? DASH.dist + 140 : h.hold.length || h.dest ? 140 : 70;
    // 방장이 내 누름을 언제 받았는지 알려 주면 — 그 때의 내 위치와 견준다(지연 때문에 생긴 차이는 고치지 않는다)
    const sent = mine && row.length > 43 && row[42] && g.sentQ ? g.sentQ[row[42]] : undefined;
    // 대쉬·돌진은 hold와 다른 입력이다. 아직 반영되지 않은 스냅샷은 아래 예측 대기 중에 보정하지 않는다.
    const then = sent !== undefined && !moved ? histAt(h, sent + row[43] / 1000) : null;
    if (mine && row.length > 43) h.syncOk = 1;      // 새 버전 방장 — 멈출 때 옛 방장 자리로 다가가지 않는다
    // 염룡일섬은 걷기 입력 번호가 없다. 정지 상태에서 출발해도 시전 종료까지 서버 위치를 따른다.
    const slashMove = mine && (wasSlashing || h.wyv?.sbSlash?.charging === false);
    if (moved || slashMove) {
      if (slashMove) { h.predict = 0; h.dash = 0; if (!row[55]) stopMove(h); }
      h.x = row[0]; h.y = row[1]; h.hist = []; h.fixX = 0; h.fixY = 0;
    } else if (mine && h.predict > 0) {
      // hold 시각만으로는 대쉬·돌진의 도착 지연을 알 수 없다. 기존 0.6초 뒤에는 방장 보정을 다시 받는다.
      h.fixX = 0; h.fixY = 0;
    } else if (then) {
      const ex = row[0] - then.x, ey = row[1] - then.y, e = Math.hypot(ex, ey);
      // BLOOD-001 혈쇄 갈고리로 끌려가는 중(줄 56 의 12번 칸)이면 크게 벌어져도 한 번에 옮기지 않고 나눠 옮긴다 — 서버 자리로 미끄러지듯 끌려간다(먼저 그리지 않는다)
      const pulled = Array.isArray(row[56]) && Array.isArray(row[56][12]);
      if (e > (blackdragonBolt(h) ? SYNC.fix : SYNC.jump) && !pulled) { shiftMe(h, ex, ey); h.fixX = 0; h.fixY = 0; g.netFix = (g.netFix || 0) + 1; }
      else if (e > SYNC.fix) { h.fixX = ex; h.fixY = ey; g.netFix = (g.netFix || 0) + 1; }     // 나눠 옮긴다(rpgStepVisual) · 고친 횟수는 연결 진단 칸에
      else { h.fixX = 0; h.fixY = 0; }
    } else if (mine && row.length > 43 && !row[42] && !h.hold.length && !h.dest) {
      h.x = row[0]; h.y = row[1]; h.hist = [];       // 접속하고 한 걸음도 걷기 전 — 견줄 입력이 없으니 기술로 옮겨진 자리를 그대로 따른다
    } else if (mine && row.length > 43) {
      // 기준 입력/위치가 없으면 서로 다른 시각의 좌표를 비교하지 않는다.
      h.fixX = 0; h.fixY = 0;
      g.netSyncMiss = (g.netSyncMiss || 0) + 1;
    } else if (mine && Math.hypot(row[0] - h.x, row[1] - h.y) > slack) {   // 옛 버전 방장 — 예전 방식
      h.x = row[0]; h.y = row[1]; h.hist = [];
    }
    if (!mine || blackdragonAimLock(h)) { h.dir = row[2]; h.face = row[20] || 0; }   // 흑룡은 기술 도중 서버가 정한 쪽을 본다(묵뢰일섬은 등 뒤에서 돌아본다)
    if (Array.isArray(row[21])) STAT_IDS.forEach((k, i) => { h.st[k] = row[21][i] || 0; });
    h.hp = row[3]; h.max = row[4]; h.down = row[5]; h.lv = row[6]; h.xp = row[7]; h.sk = row[8];
    if (row[9]) h.swing = Math.max(h.swing, 0.2);
    h.coins = row[11]; h.quest = { on: !!row[12], n: row[13],coinOnly:row[54]?.questCoinOnly }; h.kills = row[14];
    if (row[15]) h.flash = 0.15;
    h.loaded = row[16]; h.buff = row[17] ? 0.3 : 0; h.guard = row[18] ? 0.3 : 0; h.auto = row[19] ? 1 : 0;
    applyBuffs(h, row[22]);
    h.admin = row[23] ? 1 : 0;
    h.aoff = row[23] === 2 ? 1 : 0;   // 관리자 외형을 끈 사람 — 옛 화면은 2 도 관리자(1)로 읽는다
    if (Array.isArray(row[24])) { h.scd = {}; ACTIVE_SKILLS.forEach((s, i) => { h.scd[s.id] = row[24][i] || 0; }); }
    // 대쉬 대기 시간 — 내 화면에서 먼저 대쉬했으면 방장 값이 따라올 때까지 큰 쪽을 둔다
    h.dashCd = mine ? Math.max(row[25] || 0, h.dash > 0 ? h.dashCd || 0 : 0) : row[25] || 0;
    if (s.b && s.b[pi]) h.bag = s.b[pi];
    // 방장이 알고 있는 내 입력 — 손님은 이것과 내 키를 견주어, 중간에 잃은 입력을 다시 보낸다
    if (mine && row.length > 26) h.echo = { hold: row[26], fire: row[27] ? 1 : 0 };
    if (row.length > 28) {                         // 파티 · 초대 · 칭호 · 기록
      h.pty = row[28] || 0;
      h.invite = row[29] >= 0 ? { from: row[29], t: h.invite && h.invite.from === row[29] ? h.invite.t : PARTY.inviteT } : null;
      h.title = TITLES[row[30]] ? TITLES[row[30]].id : "";
      h.titles = TITLES.filter((t, i) => (i < TITLE_BITS ? row[31] & (1 << i) : i < TITLE_BITS * 2 ? (row[45] || 0) & (1 << (i - TITLE_BITS)) : (h.t3 || 0) & (1 << (i - TITLE_BITS * 2)))).map((t) => t.id);
      if (Array.isArray(row[32])) REC_IDS.forEach((k, i) => { h.rec[k] = row[32][i] || 0; });
    }
    if (row.length > 33) h.wsp = row[33] || "";      // 장착한 특별 무기 — 그림에 들려 그린다
    if (row.length > 39) {                         // 명예 · 결투
      h.honor = row[34] || 0;
      h.duelInv = row[54]?h.duelInv:row[35] >= 0 ? { from: row[35], t: h.duelInv && h.duelInv.from === row[35] ? h.duelInv.t : DUEL.reqT } : null;
      h.dvs = row[36]; h.dph = row[37]; h.dtl = row[38]; h.ring = row[39];
    }
    if (row.length > 41) h.gift = row[41] ? GIFT.id : "";   // 이번 업데이트 선물을 받았는지
    if (row.length > 44) applyArmor(h, row[44]);   // 방어구 — 신발 · 추격 · 위기 · 부활 대기
    if (row.length > 49) { h.rs = row[48] ? RESET.id : ""; h.pvpOn = row[49] ? 1 : 0; }   // 서버 초기화를 겪었는지 · 사냥터 PvP
    if (Array.isArray(row[46])) applySkillState(h, row[46]);
    if (row.length > 53) applyAdv(h, row[53]);     // 1차 전직 · 시험 · 전직 스킬 상태
    if (Array.isArray(row[47])) {                  // 훈련장 — 교관 창에 보이는 켜기/끄기 · 초당 피해
      const [nocd, stack, god, dps, tot, hits, skip] = row[47];
      h.trn = { ...(h.trn || { log: [] }), nocd, stack, god, skip: skip || 0, dps, tot, hits };
    }   // 전설 무기 · 직업 스킬 — 불똥 · 별빛 · 분노 · 수호 · 철벽 · 보호막
    if (Array.isArray(row[40])) {                  // 맡은 광장 의뢰
      h.reqs = {};
      REQ_NPCS.forEach((n, i) => { const r = row[40][i]; if (r) h.reqs[n.id] = { i: r[0], n: r[1],coinOnly:r.length>2?!!r[2]:undefined }; });
    }
  });
  const seen = new Set();
  if (Array.isArray(s.d)) {
    g.runs = s.d.map(([di, slot, t, wave, ph, end, hpScale=1]) => {
      const d = DUNGEONS[di];
      return d ? { id: d.id, slot, map: dgMapId(d.id, slot), t, wave, phase: RUN_PHASES[ph] || "go", end, hpScale, gap: 1 } : null;
    }).filter(Boolean);
  }
  if (s.ac && typeof s.ac === "object") g.heroes.forEach((h, pi) => { if (h) acUnpack(h, s.ac[pi]); });   // 강화 카드
  if (Array.isArray(s.ab)) {
    g.aruns = s.ab.map(([slot, f, t, ph, end, hpScale = 1, best = 0]) => (MAPS[abyssMap(slot)]
      ? { slot, map: abyssMap(slot), f, t, phase: ABYSS_PHASES[ph] || "go", end, hpScale, best } : null)).filter(Boolean);
  }
  s.m.forEach(([id, mi, x, y, pct, flags, flip, moving, ti, lv, boss, bite, pose, warnR, bhp, bmax, taunt=0, target=-1, elite=0, hs=0, rq=0, eq=0, kq=0, dq=0, sx=0, rt=0, sa=0]) => {
    seen.add(id);
    let m = g.mobs.find((q) => q.id === id);
    if (!m) {
      const type = MOB_TYPES[ti] || "rabbit";
      const size = mobSize(type, lv || 1, boss);
      m = { id, type, lv: lv || 1, boss: boss ? 1 : 0, size, map: MAP_IDS[mi] || "field", x, y, ax: 1,
        hp: 100, max: 100, age: 0, rad: MOB[type].rad * size };
      g.mobs.push(m);
    }
    if (elite && !m.elite) { m.elite = 1; m.size *= ELITE.size; m.rad *= ELITE.size; }   // 정예 — 크게 그린다
    m.bite = bite ? 0.25 : 0;
    m.hs = hs;                                     // 800~1200 몹 상태 비트 — 그림만(highArt.js)
    m.taunt=taunt;m.tgt=target;
    if (rq) [m.rq,m.own,m.rqOwner,m.rqPhase,m.rqShield,m.rqStun,m.rqCd,m.rqWarn] = rq; else delete m.rq;
    if (eq) [m.eq, m.own] = eq; else delete m.eq;
    if (kq) [m.kq, m.own, m.kqf] = kq; else delete m.kq;
    if (dq) [m.dq, m.own, m.dqf] = dq; else delete m.dq;
    applySoloMob(m, sa);                           // 26 솔로 아레나 [종류, 주인 자리, 상태 비트, 보는 쪽, 유형]
    if (rt) [m.rt, m.own, m.rtf, m.rti, m.rtz] = rt; else delete m.rt;
    if (sx) [m.sx, m.own, m.sxf, m.shpP, m.sxOpen, m.sxFace] = sx; else delete m.sx;
    m.pose = pose || 0; m.warnR = warnR || 0;
    m.tx = x; m.ty = y;
    if (Math.hypot(x - m.x, y - m.y) > 160) { m.x = x; m.y = y; }
    if (bmax > 0) { m.hp = bhp; m.max = bmax; } else { m.hp = pct; m.max = 100; }
    m.freeze = flags & 1 ? 0.3 : 0; m.slow = flags & 2 ? 0.3 : 0; m.poison = flags & 4 ? 0.3 : 0;
    m.burn = flags & 8 ? 0.3 : 0; m.stun = flags & 16 ? 0.3 : 0; m.shred = flags & 32 ? 0.3 : 0;
    if (flags & 64) m.flash = 0.1;
    m.air = flags & 128 ? 0.3 : 0; m.brand = flags & 256 ? 0.3 : 0; m.bind = flags & 512 ? 0.3 : 0;
    m.wk = flags & 1024 ? 1 : 0;                   // 명사수 약점 표식 — 그림만(advArt.js)
    m.bl = (flags >> 11) & 7;                      // 크림슨 레퀴엠 혈흔 중첩 — 그림만(bloodGunArt.js)
    m.ax = flip ? -1 : 1;
    m.moving = moving;
  });
  g.mobs = g.mobs.filter((m) => seen.has(m.id));
}

export function rpgApplyOut(g, list) {
  list.forEach((o) => {
    if (o.k === "fx") {
      const item = { ...o };
      delete item.k;
      if (item.fk !== undefined) { item.k = item.fk; delete item.fk; }   // fx() 가 옮겨 실은 연출 자체의 k
      if (item.kind === "cut") g.fx = g.fx.filter((f) => f.fid !== item.ref);
      else if (item.kind === "wipe") g.fx = g.fx.filter((f) => f.map !== item.map);
      else g.fx.push(item);
      if (item.kick && (item.kickBy ?? g.mySeat) === g.mySeat && g.heroes[g.mySeat]?.map === item.map) g.shake = Math.max(g.shake, Math.min(.6, item.kick));
    } else if (o.k === "note") {
      const item = { ...o };
      delete item.k;
      g.notes.push(item);
      if (g.notes.length > 20) g.notes.shift();
    } else if (o.k === "loot") {
      (g.loots ||= []).push({ who: o.who, title: o.title, sub: o.sub, items: o.items, at: o.at });
      if (g.loots.length > 10) g.loots.shift();
    } else if (o.k === "sys") {
      g.sys.push({ who: o.who, msg: o.msg, at: o.at });
      if (g.sys.length > 30) g.sys.shift();
    } else if (o.k === "relook") {                 // 관리자 /직업 · 원소 전환 물약 — 바뀐 사람의 화면이 기기 기록을 고친다(RpgView)
      (g.relooks || (g.relooks = [])).push({ who: o.who, ...(o.job ? { job: o.job } : {}), ...(o.elem ? { elem: o.elem } : {}), ...(o.gender ? { gender: o.gender } : {}) });
    } else if (o.k === "banner") {
      g.banner = { text: o.text, sub: o.sub, tone: o.tone, t: o.t, life: o.life };
    }
  });
}

// 손님 화면 — 소식 사이를 메운다
export function rpgStepVisual(g, dt) {
  g.t += dt;
  (g.gruns||[]).forEach(r=>{r.t=Math.max(0,r.t-dt);if(r.attack)r.attack.t=Math.max(0,r.attack.t-dt);});
  if(g.wb)g.wb.clock+=dt*1000;
  if(g.wb?.active?.attack)g.wb.active.attack.t=Math.max(0,g.wb.active.attack.t-dt);
  if(g.wb?.active?.stun>0)g.wb.active.stun=Math.max(0,g.wb.active.stun-dt);
  g.shake = Math.max(0, g.shake - dt * 1.6);
  if (g.banner) { g.banner.t -= dt; if (g.banner.t <= 0) g.banner = null; }
  g.fx = g.fx.filter((f) => { f.t -= dt; return f.t > 0; });
  const k = Math.min(1, dt * 10);
  g.heroes.forEach((h) => {
    if (!h) return;
    h.swing = Math.max(0, h.swing - dt);
    h.flash = Math.max(0, h.flash - dt);
    wukongVisual(h, dt);                           // WUKONG 013 — 스냅샷 사이의 기술 시간(그림만)
    stepAdvVisual(h, dt);                          // 정령이 주인을 따라 떠다닌다(그림만)
    stepBlackdragonVisual(h, dt);                  // BLACK DRAGON 014 — 휘두름과 납도(그림만)
    if (h.tx === undefined || trading(h) || h.tradeLocal) return;
    if (h.pi === g.mySeat && !(MAPS[h.map] && MAPS[h.map].race)) {   // 레이스 트랙에서는 내 영웅도 방장 위치를 따라간다
      h.predict = Math.max(0, (h.predict || 0) - dt);
      tickCc(h, dt);                               // 결투 군중 제어 — 스냅샷 사이에도 줄어든다
      if (h.dash > 0) dashStep(h, dt);             // 먼저 그린 대쉬
      else if (h.down <= 0 && (h.hold.length || h.dest) && !haltFx(g, h.map)) rpgWalk(h, dt);   // 룬 보스 각성 시간 정지 — 미리 걷지 않는다
      else if (!h.syncOk) { h.x += (h.tx - h.x) * k * 0.5; h.y += (h.ty - h.y) * k * 0.5; }   // 옛 버전 방장 — 멈추면 방장 자리로
      if (h.fixX || h.fixY) {                      // 같은 때끼리 견준 차이를 조금씩 옮긴다
        const a = Math.min(1, dt * SYNC.rate), mx = h.fixX * a, my = h.fixY * a;
        shiftMe(h, mx, my); h.fixX -= mx; h.fixY -= my;
        if (Math.hypot(h.fixX, h.fixY) < 0.5) { h.fixX = 0; h.fixY = 0; }
      }
      if (!h.hist) h.hist = [];
      h.hist.push({ t: g.t, x: h.x, y: h.y });
      while (h.hist.length && g.t - h.hist[0].t > SYNC.hist) h.hist.shift();
    } else {
      if (blackdragonBolt(h) && Math.hypot(h.tx - h.x, h.ty - h.y) > 60) { h.x = h.tx; h.y = h.ty; }   // 묵뢰일섬 순간이동은 남의 화면에서도 미끄러지지 않는다
      const dx = h.tx - h.x;
      if (Math.abs(dx) > 1 && !blackdragonAimLock(h)) h.dir = dx < 0 ? -1 : 1;                         // 흑룡은 걸으며 베어도 적을 본다
      h.x += dx * k; h.y += (h.ty - h.y) * k;
    }
  });
  g.mobs.forEach((m) => {
    m.age += dt;
    m.flash = Math.max(0, (m.flash || 0) - dt);
    if (m.tx !== undefined) { m.x += (m.tx - m.x) * k; m.y += (m.ty - m.y) * k; }
  });
}

// 월드보스는 기존 방장 판정과 연출 묶음을 사용한다.
// 공허의 관측자 중력 붕괴 — 장판 안의 사람을 중심 쪽으로 끌어당긴다(맵 가장자리·막힌 곳 안에서만). 걷던 목적지는 버린다
const worldBossPull=(g,h,x,y,px)=>{const d=dist(x,y,h.x,h.y);if(d<4)return;const k=Math.min(px,d)/d;h.x+=(x-h.x)*k;h.y+=(y-h.y)*k;keepIn(h,MAPS[h.map],20);h.dest=null;};
// 800~1200레벨 판정(highCombat.js)에 넘기는 공용 함수
// statHp — 장비 없이 체력 스탯만 만렙인 이 직업의 최대 체력(별의 순례길 일반 몹 기술 피해의 기준)
export const highEngine = { pull: worldBossPull, statHp: (h) => (STAT_BY_ID.hp.base + STAT_BY_ID.hp.per * STAT_MAX) * jobOf(h).hp, MAPS, squash: RPG.squash, edge: RPG.edge, dist, fx, say, later, notices, nearestHero, stepBrute, keepIn,
  hurtHero: (g, h, raw, src, kind) => hurtHero(g, h, raw, src, kind),
  newMob: (g, type, lv, map, x, y) => bodyOf(g.nextId++, -1, type, 0, lv, map, x, y, null) };
const worldBossEngine={pull:worldBossPull,body:bodyOf,fx,hurt:(g,h,raw)=>hurtHero(g,h,raw,{boss:true}),kill:(g,h)=>hurtHero(g,h,h.max,{boss:true,doom:1}),cc:ccHero,unslow:h=>{if(h.cc){h.cc.slow=0;h.cc.slowAmt=0;}},plaza:toPlaza,notice:(g,n)=>fx(g,"plaza",{kind:"raid_notice",x:0,y:0,...n}),loot:lootShow};
export function rpgWorldBoss(g,pi,req){return worldBossInput(worldBossEngine,g,pi,req);}

// 길드 소식(sync)은 접속 뒤 늦게 오기도 한다(전용 서버는 최대 90초) — 성전 체력이 붙을 때 남은 체력 비율을 지킨다.
// 예전엔 가득 찬 체력이 그대로 남아 광장에서 체력이 깎였다가 차오르는 것처럼 보였다(11월 28일 사용자 신고)
function guildRefresh(h){const r=h.max>0?h.hp/h.max:1;refreshHp(h,false);if(h.down<=0)h.hp=Math.max(1,Math.min(h.max,Math.round(r*h.max)));}
const guildEngine={...worldBossEngine,refresh:guildRefresh};
export function rpgGuild(g,pi,req){return guildInput(guildEngine,g,pi,req);}
