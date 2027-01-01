import { rpgTrade } from "./trade.js";
import { trading } from "./tradeData.js";
import { stormBusy } from './stormWeaponCombat.js';
import { cleanSkillAim, cleanSkillPt, aimedSkillInput } from './skillAim.js';
import { bloodOn } from './bloodJob.js';
import { gamblerOn } from './gamblerJob.js';
import { engineerOn, engineerRooted } from './engineerJob.js';   // 히든 직업 Engineer 003(11월 17일 — 격자 연습장에만)
import { necroOn } from './necroJob.js';
import { wyvernOn } from './wyvernJob.js';
import { leviathanOn } from './leviathanJob.js';
import { waBusy } from './wmAwaken.js';   // 웨폰마스터 각성 시험(12월 13일 테스트 서버)
import { kitsuneOn } from './kitsuneJob.js';
import { checkmaterOn, checkmaterBlind } from './checkmaterJob.js';   // CHECKMATER 012(12월 29일 실제 게임)
import { blackdragonOn } from './blackdragonJob.js';   // BLACK DRAGON 014(격자 연습장)
import { wukongOn } from './wukongJob.js';   // WUKONG 013(격자 연습장)
import { dancerOn } from './dancerJob.js';   // 히든 직업 010 · 011(12월 18일 — 연습장)   // Kitsune 009(12월 12일 테스트 서버)   // 히든 직업 Leviathan 007(11월 30일 — 격자 연습장에만)   // 히든 직업 Wyvern Knight 006(11월 17일 — 격자 연습장에만)
import { sxOn } from './sxJob.js';   // 총사 2차 섬멸자 — 전용 스킬 바만(일반 스킬 · 전직 스킬 · 무기 스킬은 쓰지 않는다)
import { illusionOn } from './illusionJob.js';
import { isXmasWeapon } from './xmasGearData.js';   // 크리스마스 무기 — 히든 직업도 무기 스킬을 쓴다(12월 13일 사용자)   // 히든 직업 Illusionist 005(11월 17일 — 격자 연습장에만)
/* ── 받은 입력을 규칙에 넘긴다 — 방장 화면(RpgView.jsx)과 전용 서버(server/)가 같은 것을 쓴다 ──
   d = { cls: 자리, kind, dir, q, aim: 선택적인 스킬 방향, pt: 선택적인 포인터 자리 }. 늦게 도착한 옛 누름 · 뗌 · 이동(hold · mv · fire)은 버린다(freshInput) */
import {
  rpgHold, rpgMove, rpgSkill, rpgWeaponSkill, rpgWeaponRelease, rpgWeaponAim, rpgTalk, rpgFire, rpgAuto, rpgPvp, rpgHideGear, rpgStat, rpgStatSet, rpgUseSkill, rpgDash, rpgParty, rpgTitle,
  rpgRequiem, rpgWorldBoss, rpgGuild, rpgAdv, rpgDeep, rpgAbyss, rpgRace, rpgDuel, rpgBlock, rpgRequest, rpgQuest, rpgDungeon, rpgTrain, rpgHerb, rpgBloodJob, rpgBloodBreak, rpgHidden, rpgEq, rpgNq, rpgIq, rpgWq, rpgLq, rpgWmq, rpgKq, rpgDq, rpgRt, rpgSolo, rpgSx, rpgRune, runeHalted, freshInput, setFxBy, heldSpecial,
} from "./rpg.js";
import { rpgShop } from "./shop.js";
import { rpgAdminCmd } from "./adminCmd.js";
import { rpgStory } from "./storyQuest.js";

const ACTS = {
  requiem: (g,pi,dir) => rpgRequiem(g,pi,dir),
  trade: (g, pi, dir) => rpgTrade(g, pi, dir),
  hold: (g, pi, dir) => rpgHold(g, pi, dir),
  mv: (g, pi, dir) => rpgMove(g, pi, dir),         // 마우스 오른쪽 클릭 이동 — { x, y, m }
  skill: (g, pi) => rpgSkill(g, pi),
  wskill: (g, pi) => rpgWeaponSkill(g, pi),
  wcharge: (g, pi, dir) => dir === true ? rpgWeaponSkill(g, pi) : rpgWeaponRelease(g, pi, dir === "cancel"),
  waim: (g, pi) => rpgWeaponAim(g, pi),            // 차징 중 마우스 포인터 방향 갱신
  talk: (g, pi) => rpgTalk(g, pi),
  fire: (g, pi, dir) => rpgFire(g, pi, !!dir),
  auto: (g, pi, dir) => rpgAuto(g, pi, !!dir),
  pvp: (g, pi, dir) => rpgPvp(g, pi, !!dir),
  gear: (g, pi, dir) => rpgHideGear(g, pi, dir),   // 장비 외형 숨기기 — 비트 묶음(rpg.js HIDE_GEAR)
  stat: (g, pi, dir) => rpgStat(g, pi, dir),
  sset: (g, pi, dir) => rpgStatSet(g, pi, dir),   // 룬 · 방어구 세팅 칸 — 열기 · 저장 · 불러오기(statSet.js)
  use: (g, pi, dir) => rpgUseSkill(g, pi, dir),
  dash: (g, pi, dir) => rpgDash(g, pi, dir),
  shop: (g, pi, dir) => rpgShop(g, pi, dir),
  herb: (g, pi, dir) => rpgHerb(g, pi, dir),       // 약초 채집 — 시작 · 멈춤(alchemy.js)
  party: (g, pi, dir) => rpgParty(g, pi, dir),
  title: (g, pi, dir) => rpgTitle(g, pi, dir),
  duel: (g, pi, dir) => rpgDuel(g, pi, dir),
  block: (g, pi, dir) => rpgBlock(g, pi, dir),     // 차단 목록 추가 · 해제(block.js)
  req: (g, pi, dir) => rpgRequest(g, pi, dir),
  quest: (g, pi, dir) => rpgQuest(g, pi, dir),
  cmd: (g, pi, dir) => rpgAdminCmd(g, pi, dir),   // 관리자 명령어(채팅 "/")
  dg: (g, pi, dir) => rpgDungeon(g, pi, dir),
  rune: (g, pi, dir) => rpgRune(g, pi, dir),       // 룬 — 끼기 · 빼기 · 강화 · 다시 뽑기 · 버리기(rune.js, 12월 11일)
  wb: (g, pi, dir) => rpgWorldBoss(g, pi, dir),
  guild: (g, pi, dir) => rpgGuild(g, pi, dir),
  train: (g, pi, dir) => rpgTrain(g, pi, dir),
  blood: (g, pi, dir) => rpgBloodJob(g, pi, dir),   // 히든 직업 BLOOD-001 — 적혈탄 누름 · 뗌 · 혈량 전환(bloodJob.js)
  hidden: (g, pi, dir) => rpgHidden(g, pi, dir),   // 히든 직업 Gambler 002 — 스킬 한 번 누름(gamblerJob.js, 11월 16일 격자 연습장에만)
  eq: (g, pi, dir) => rpgEq(g, pi, dir),           // Engineer 003 획득 루트 — 조사 · 퍼즐 · 시험 · 계약(engineerQuest.js)
  nq: (g, pi, dir) => rpgNq(g, pi, dir),           // Necromancer 004 획득 루트 — 조사 · 퍼즐 · 시험 · 계승(necroQuest.js)
  wmq: (g, pi, dir) => rpgWmq(g, pi, dir),
  solo: (g, pi, dir) => rpgSolo(g, pi, dir),   // 솔로 아레나 — 시작 · 전술 · 재대결 · 나가기(soloArena.js)
  rt: (g, pi, dir) => rpgRt(g, pi, dir),   // 012 · 013 · 014 획득 루트(rtQuest.js)
  dq: (g, pi, dir) => rpgDq(g, pi, dir),   // 010 · 011 획득 루트(dancerQuest.js)
  sx: (g, pi, dir) => rpgSx(g, pi, dir),           // 총사 2차 각성 「사라진 부대」(sxQuest.js)
  kq: (g, pi, dir) => rpgKq(g, pi, dir),           // Kitsune 009 획득 루트(kqQuest.js)         // Weapon Master 008 획득 루트(wmQuest.js)
  lq: (g, pi, dir) => rpgLq(g, pi, dir),           // Leviathan 007 획득 루트 — 조사 · 퍼즐 · 붕괴 탈출(leviQuest.js)
  wq: (g, pi, dir) => rpgWq(g, pi, dir),           // Wyvern Knight 006 획득 루트 — 조사 · 퍼즐 · 시련 · 결투 · 계승(wyvernQuest.js)
  iq: (g, pi, dir) => rpgIq(g, pi, dir),           // Illusionist 005 획득 루트 — 조사 · 퍼즐 · 시험 · 계승(illusionQuest.js)
  adv: (g, pi, dir) => rpgAdv(g, pi, dir),         // 1차 전직 — 시험 · 확정 · 전직 스킬(advance.js)
  deep: (g, pi, dir) => rpgDeep(g, pi, dir),       // 계몽의 문 — 계몽의 눈 만들기 · 400~800레벨 사냥터 입장(deepData.js)
  abyss: (g, pi, dir) => rpgAbyss(g, pi, dir),     // 심연의 탑 — 입장 · 나가기 · 파편 교환(abyssData.js)
  race: (g, pi, dir) => rpgRace(g, pi, dir),       // 광장 몹 레이스 — 참가 · 취소 · 포기(race.js)
  story: (g, pi, dir) => rpgStory(g, pi, dir),   // 메인 스토리 1부 — 대화 마침 · 이야기 장소로 가기(storyQuest.js)
  rgo: (g, pi, dir) => rpgRace(g, pi, { op: "go", on: !!dir }),   // 레이스 질주 누름 · 뗌 — 늦게 온 옛 것은 버린다(FRESH_SLOT)
};
const BLOOD_BREAK = new Set(["skill", "use", "wskill", "wcharge", "adv", "dash", "fire"]);
const HALT_BLOCK = new Set(['fire', 'skill', 'use', 'wskill', 'wcharge', 'waim', 'blood', 'adv', 'dash', 'hidden', 'mv']);
export function rpgInput(g, d) {
  if (!d || !Number.isInteger(d.cls) || !g.heroes[d.cls]) return;
  // BLOOD-001 — 일반 스킬 칸 · 큰 기술 · 전직 스킬은 쓰지 않는다(큰 기술 키는 화면이 혈역 증폭으로 바꿔 보낸다, 11월 14일 사용자 결정)
  if (bloodOn(g.heroes[d.cls]) && (d.kind === "skill" || d.kind === "use" || (d.kind === "adv" && ["use", "ult", "mode"].includes(d.dir?.op)))) return;
  // Gambler 002 · Engineer 003 · Necromancer 004 · Illusionist 005 · Wyvern Knight 006 — 무기 · 일반 스킬 칸 · 큰 기술 · 전직 스킬 · 무기 스킬을 쓰지 않는다(전용 기본 공격과 스킬만, 사용자 기획)
  // 단 크리스마스 무기를 들었으면 무기 스킬(wskill · wcharge)은 받는다(12월 13일 사용자)
  const xw = (d.kind === 'wskill' || d.kind === 'wcharge') && isXmasWeapon(heldSpecial(g.heroes[d.cls]));
  if (!xw && (gamblerOn(g.heroes[d.cls]) || engineerOn(g.heroes[d.cls]) || necroOn(g.heroes[d.cls]) || illusionOn(g.heroes[d.cls]) || wyvernOn(g.heroes[d.cls]) || leviathanOn(g.heroes[d.cls]) || kitsuneOn(g.heroes[d.cls]) || checkmaterOn(g.heroes[d.cls]) || wukongOn(g.heroes[d.cls]) || blackdragonOn(g.heroes[d.cls])) && (['skill', 'use', 'wskill', 'wcharge', 'waim', 'blood'].includes(d.kind) || (d.kind === "adv" && ["use", "ult", "mode"].includes(d.dir?.op)))) return;
  // 010 · 011 — 전용 기술만. X 무기 스킬은 화면이 전용 무기 칸(H)으로 바꿔 보낸다(크리스마스 무기도 함께 쓰지 않는다 — 기획서 6.1)
  if (dancerOn(g.heroes[d.cls]) && (['skill', 'use', 'wskill', 'wcharge', 'waim', 'blood'].includes(d.kind) || (d.kind === "adv" && ["use", "ult", "mode"].includes(d.dir?.op)))) return;
  if (sxOn(g.heroes[d.cls]) && (['skill', 'use', 'wskill', 'wcharge', 'waim', 'blood'].includes(d.kind) || (d.kind === "adv" && ["use", "ult", "mode"].includes(d.dir?.op)))) return;
  // 공포(레비아탄 종말의 해일, 12월 5일) — 걷기 · 평타 · 대쉬는 되고 스킬 · 큰 기술 · 전직 · 무기 · 히든 직업 스킬은 막힌다
  if (g.heroes[d.cls].cc?.fear > 0 && (['skill', 'use', 'wskill', 'wcharge', 'blood'].includes(d.kind) || (d.kind === "adv" && ["use", "ult", "mode"].includes(d.dir?.op)) || (d.kind === "hidden" && d.dir?.op === "use"))) return;
  const slash = d.kind === "hidden" && d.dir?.s === "slash" && d.dir.op === "use";
  if (runeHalted(g.heroes[d.cls].map) && HALT_BLOCK.has(d.kind)) {
    // 정지 중에 손을 떼도 충전 상태가 남지 않도록 공격 없이 취소한다.
    if (slash && ["release", "cancel"].includes(d.dir.phase) && g.heroes[d.cls].wy?.sbSlash?.charging)
      rpgHidden(g, d.cls, {op:"use", s:"slash", phase:"cancel"});
    return;
  }   // 룬 보스 각성 시간 정지 — 공격 · 이동 입력을 받지 않는다
  if(stormBusy(g.heroes[d.cls]) && ['skill','use','adv','dash','blood'].includes(d.kind))return;
  if (d.kind === 'dash' && engineerRooted(g.heroes[d.cls])) return;   // 하이퍼 레일 캐논을 쏘는 동안 제자리
  if (d.kind !== "trade" && !(d.kind==="guild"&&["sync","settled"].includes(d.dir?.op)) && trading(g.heroes[d.cls])) return;
  const act = Object.prototype.hasOwnProperty.call(ACTS, d.kind) ? ACTS[d.kind] : null;
  if (!act || !freshInput(g.heroes[d.cls], slash ? "wySlash" : d.kind, d.q, g.t)) return;
  const prev = setFxBy(d.cls);                     // 이 입력이 낸 스킬 연출의 주인
  const h = g.heroes[d.cls];
  const aimed = aimedSkillInput(d.kind, d.dir);
  h.inputAim = aimed ? cleanSkillAim(d.aim) : null;
  h.inputPt = aimed ? cleanSkillPt(d.pt) : null;
  const taunter=g.heroes[h.tauntBy];if(h.tauntT>0&&taunter?.map===h.map&&taunter.down<=0){h.inputAim=cleanSkillAim([taunter.x-h.x,(taunter.y-h.y)/.78]);h.inputPt=[taunter.x,taunter.y];}
  // BLOOD-001 — 다른 공격 · 스킬을 누르면 혈막 · 차징 · 혈검 남은 타격을 먼저 끊고 그 행동의 조건을 본다(평타는 혈막만)
  if (BLOOD_BREAK.has(d.kind) && !(d.kind === "fire" && !d.dir) && !(d.kind === "wcharge" && d.dir !== true) && !(d.kind === "adv" && !["use", "ult"].includes(d.dir?.op))) rpgBloodBreak(g, d.cls, d.kind);
  try {
    // 엔지니어 평타 조준 — 누른 때 · 누른 채 포인터가 움직일 때(dir "aim") 포인터 자리를 h.fpt 에 둔다. 터치 · 포인터 없음이면 null → 가까운 적(예전 방식)
    if (d.kind === "fire" && d.dir === "aim") { if (h.fire && engineerOn(h) && h.inputPt) h.fpt = h.inputPt; return; }
    if (d.kind === "fire" && d.dir === true && checkmaterBlind(h)) { if (!h.fire) rpgHidden(g, d.cls, { op: "use", s: "spot" }); h.fire = true; return; }   // CHECKMATER 012 — 눈을 가린 동안 평타 키는 자리 찍기. 누른 상태를 적어 두어야 손님이 다시 보낸 같은 누름이 자리를 또 찍지 않는다
    act(g, d.cls, d.dir);
    if (d.kind === "fire" && d.dir === true) h.fpt = engineerOn(h) || waBusy(h) ? h.inputPt : null;   // 각성 시험 평타도 포인터 쪽(wmAwaken.js)
  } finally { delete h.inputAim; delete h.inputPt; setFxBy(prev); }
}
