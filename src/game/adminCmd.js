import { WORLD_SETS, worldArmorName } from "./worldEquipmentData.js";
import { xmasOn } from "./xmasLive.js";
import { trading } from "./tradeData.js";
/* ── RPG 관리자 명령어 — 채팅 칸에 "/" 로 시작해 쓴다(방장만 판정) ─────────────
   /도움                       명령어 목록
   /지급 <이름> <물품> [개수]   물약 · 재료 · 특별 무기 · 방어구(예: 전설 투구) · 워프권 · 하락 방지권
   /돈 <이름> <금액>            코인을 준다(빼려면 -금액)
   /소환 <이름>                 그 사람을 내 자리로 옮긴다
   /이동 <장소>                 메인 스토리 1부 맵(임시)으로 간다. 장소 이름 없이 쓰면 목록
   /직업 <이름> <직업>          기본 직업(검사 · 궁수 · 마법사)이나 전직(검투사 · 기사 · 암살자 · 명사수 · 총사 · 엘프 · 마도사 · 소환술사 · 치유사)으로 바꾼다
   /블러드 <이름> [직업레벨 | 끄기 | 연마 <0~50>]   히든 직업 BLOOD-001 켜기 · 직업 레벨 · 연마 · 끄기
   /섬멸자 <이름> [직업레벨 | 끄기 | 연마 <0~50> | 루트 <0~8>]   총사 2차 각성 켜기 · 직업 레벨 · 연마 셋 · 끄기 · 루트 단계로 옮기기(12월 21일)
   /도박꾼 <이름> [직업레벨 | 끄기 | 연마 <0~50>]   히든 직업 Gambler 002 켜기 · 직업 레벨(1~200) · 연마 셋 · 끄기(11월 16일)
   /탑 <이름> <층>             그 사람을 심연의 탑 그 층 앞에 올려 둔다(1~999). 파편 · 기록은 일반 도전처럼 쌓인다(11월 18일)
   /카드 <이름>                탑 안의 그 사람에게 흡혈의 이빨 다이아 + 무작위 강화 카드 30장을 준다(층 상관없음, 11월 17일)
   <이름> 자리에 "나" 를 쓰면 나 자신. 이름에 띄어쓰기가 있어도 된다(지금 서버에 있는 사람 이름과 앞에서부터 견준다).
   관리자(h.admin) 만 쓸 수 있다. 화면 쪽은 RpgView.jsx sendChat 이 "/" 를 채팅 대신 입력 kind "cmd" 로 보낸다 */
import { MAPS, JOBS, runOf, sys, abyssPlace, inAbyss } from "./rpg.js";
import { STORY_MAPS } from "./storyData.js";
import { LIBRARY_IDS } from "./libraryData.js";
import { VILLAGE } from "./villageData.js";
import { ONYX, oxOf } from "./onyxData.js";
import { POTIONS, POTION, SPECIALS, WARP, GUARD, WEAPON_FAMILY, JOB_FAMILY, weaponCap } from "./shopData.js";
import { specialTier, specialPrice, addMat, equipped } from "./shop.js";
import { ADV_CLASSES } from "./advData.js";
import { acGrant, ADMIN_CARD } from "./abyssCards.js";
import { unlockBlood, dropBlood, bloodOn } from "./bloodJob.js";
import { BLOOD } from "./bloodJobData.js";
import { sxAwaken, sxClear, sxBag, sxGunner, sxHas, dropSx } from "./sxJob.js";   // 총사 2차 각성 섬멸자(12월 21일)
import { sxStage } from "./sxQuest.js";
import { SX, SX_STAGES } from "./sxQuestData.js";
import { unlockGambler, dropGambler, gamblerOn } from "./gamblerJob.js";
import { unlockEngineer, dropEngineer, engineerOn } from "./engineerJob.js";   // Engineer 003(11월 19일)
import { ENGINEER, ENGINEER_ID, ENGINEER_NAME } from "./engineerData.js";
import { eqAdminStage, EQ_STAGES } from "./engineerQuest.js";
import { unlockNecro, dropNecro, necroOn } from "./necroJob.js";   // Necromancer 004(11월 20일)
import { NECRO, NECRO_ID, NECRO_NAME, NC_WEAPON_ITEM } from "./necroData.js";
import { nqAdminStage, NQ_STAGE_LIST } from "./necroQuest.js";
import { unlockIllusion, dropIllusion, illusionOn } from "./illusionJob.js";   // Illusionist 005(11월 23일)
import { ILLUSION, ILLUSION_ID, ILLUSION_NAME } from "./illusionData.js";
import { iqStage, IQ_STAGE_LIST } from "./illusionQuest.js";
import { unlockWyvern, dropWyvern, wyvernOn } from "./wyvernJob.js";   // Wyvern Knight 006(11월 24일 — 명령어로만 실제 게임에)
import { WYVERN, WYVERN_ID, WYVERN_NAME, WY_WEAPON_ITEM } from "./wyvernData.js";
import { unlockLeviathan, dropLeviathan, leviathanOn } from "./leviathanJob.js";   // Leviathan 007(12월 6일 실제 게임)
import { LEVIATHAN, LEVIATHAN_ID, LEVIATHAN_NAME, LV_JOB } from "./leviathanData.js";
import { unlockWeaponmaster, dropWeaponmaster, WM_ALL } from "./weaponmasterJob.js";   // Weapon Master 008(12월 11일 테스트 서버)
import { WEAPONMASTER, WEAPONMASTER_NAME, WM_JOB } from "./weaponmasterData.js";
import { unlockKitsune, dropKitsune } from "./kitsuneJob.js";   // Kitsune 009(12월 12일 테스트 서버)
import { KITSUNE, KITSUNE_NAME, KS_JOB } from "./kitsuneData.js";
import { unlockDancer, dropDancer } from "./dancerJob.js";   // 010 · 011 무희(12월 19일 실제 게임)
import { unlockCheckmater, dropCheckmater } from "./checkmaterJob.js";   // CHECKMATER 012(12월 29일 실제 게임 — 얻는 길은 이 명령어뿐)
import { CHECKMATER_ID, CHECKMATER_NAME, CK_JOB, CK_TRAIN_NAMES } from "./checkmaterData.js";
import { unlockBlackdragon, dropBlackdragon } from "./blackdragonJob.js";   // BLACK DRAGON 014(12월 31일 실제 게임 — 얻는 길은 이 명령어뿐)
import { BLACKDRAGON_ID, BLACKDRAGON_NAME, BD_JOB, BD_TRAIN_NAMES } from "./blackdragonData.js";
import { DANCER, FLAME_ID, FROST_ID, FLAME_NAME, FROST_NAME, DC_JOB } from "./dancerData.js";
import { GAMBLER, GAMBLER_ID, GAMBLER_NAME } from "./gamblerData.js";
import { MATERIALS } from "./itemData.js";
import { ARMOR_SLOTS, ARMOR_GRADES, armorCap } from "./armorData.js";
import { XMAS_ARMOR, XMAS_ACCS, XMAS_TREE } from "./christmasData.js";

export const ADMIN_CMD = {
  max: 80,               // 명령 한 줄 길이
  giveMax: 999,          // 한 번에 줄 수 있는 개수
  coinMax: 100000000,    // 한 번에 주거나 뺄 수 있는 코인
  abyssMax: 999,         // /탑 으로 올릴 수 있는 가장 높은 층(탑은 끝이 없지만 층 배율이 지수라 명령으로는 여기까지)
};
const HELP = [
  "/지급 <이름> <물품> [개수] — 물약 · 재료 · 특별 무기 · 방어구(예: 전설 투구) · 워프권 · 방지권",
  "/전체지급 <물품> [개수] — 물약 · 재료 하나를 모든 캐릭터에게 한 번씩(1~99개). 접속 중인 이 서버 사람은 바로, 나머지는 다음에 불러올 때 받음",
  "/관리자스킨 <이름> [끄기 | 켜기] — 관리자 외형을 끄고 직업 · 히든 직업 · 옷장 스킨을 보기(말없이 쓰면 바꿈)",
  "/전부 <이름> — 특별 무기 · 방어구를 종류마다 하나씩 모두(이미 가진 것은 건너뜀). 테스트 서버는 크리스마스 무기 · 산타 방어구 · 산타 장신구도",
  "/돈 <이름> <금액> — 코인 주기(빼려면 -금액)",
  "/소환 <이름> — 그 사람을 내 자리로",
  "/이동 <장소> — 1부 이야기 맵으로(이름 없이 쓰면 목록)",
  "/직업 <이름> <직업> — 검사 · 궁수 · 마법사 · 검투사 · 기사 · 암살자 · 명사수 · 총사 · 엘프 · 마도사 · 소환술사 · 치유사",
  "/블러드 <이름> [직업레벨 | 끄기 | 연마 <0~50>] — 히든 직업 BLOOD-001 해금(시험용) · 직업 레벨 · 연마 셋 레벨 바꾸기 · 끄기",
  "/키츠네 <이름> [직업레벨 | 연마 N | 끄기] — 테스트 서버 전용: 히든 직업 Kitsune 009 켜기 · 끄기",
  "/엔카 · /세카 <이름> [직업레벨 | 연마 N | 끄기] — 히든 직업 ENKA 010 · SEKKA 011 켜기 · 끄기",
  "/체크메이터 <이름> [직업레벨 | 연마 N | 연마 기물 특수 전략 | 끄기] — 히든 직업 CHECKMATER 012 켜기 · 직업 레벨 · 연마 셋(한꺼번에 또는 따로) · 끄기",
  "/흑룡 <이름> [직업레벨 | 연마 N | 연마 발도 흑룡 오의 | 끄기] — 히든 직업 BLACK DRAGON 014 켜기 · 직업 레벨 · 연마 셋(한꺼번에 또는 따로) · 끄기",
  "/웨폰마스터 <이름> [전부 | 직업레벨 | 연마 <0~50> | 끄기] — 테스트 서버 전용: 히든 직업 Weapon Master 008 켜기(전부 = 무기 16종) · 직업 레벨 · 연마 셋 · 끄기",
  "/섬멸자 <이름> [직업레벨 | 끄기 | 연마 <0~50> | 루트 <0~8>] — 총사 2차 각성 섬멸자 켜기(1차 총사만) · 직업 레벨 · 연마 셋 · 끄기 · 루트 단계로 옮기기",
  "/도박꾼 <이름> [직업레벨 | 끄기 | 연마 <0~50>] — 히든 직업 Gambler 002 켜기(시험용) · 직업 레벨 · 연마 셋 레벨 바꾸기 · 끄기",
  "/엔지니어 <이름> [직업레벨 | 끄기 | 연마 <0~50> | 루트 <단계>] — 히든 직업 Engineer 003 켜기(시험용) · 직업 레벨 · 연마 · 끄기 · 획득 루트 단계 맞추기",
  "/네크로맨서 <이름> [직업레벨 | 끄기 | 낫 | 연마 <0~50> | 루트 <단계>] — 히든 직업 Necromancer 004 켜기(시험용) · 직업 레벨 · 연마 · 끄기 · 그림자 낫 받기 · 획득 루트 단계 맞추기",
  "/마술사 <이름> [직업레벨 | 끄기 | 연마 <0~50> | 루트 <단계>] — 히든 직업 Illusionist 005 켜기(시험용) · 직업 레벨 · 연마 · 끄기 · 획득 루트 그 장으로 보내기",
  "/와이번나이트 <이름> [직업레벨 | 끄기 | 아르카디온 | 연마 <0~50>] — 히든 직업 Wyvern Knight 006 켜기(시험용) · 직업 레벨 · 연마 · 끄기 · 아르카디온(전용 무기) 받기",
  "/레비아탄 <이름> [직업레벨 | 끄기 | 연마 <0~50>] — 히든 직업 Leviathan 007 켜기(시험용) · 직업 레벨(수압 최대치 · 스킬 해금) · 연마 셋 · 끄기",
  "/탑 <이름> <층> — 그 사람을 심연의 탑 그 층 앞에 올려 둠(1~999). 파편 · 기록도 일반 도전처럼 쌓임",
  "/카드 <이름> — 탑 안의 그 사람에게 흡혈의 이빨 다이아 + 무작위 강화 카드 30장(층 상관없음, 시험용)",
  "이름 자리에 \"나\" 를 쓰면 나 자신입니다.",
];
const flat = (s) => String(s || "").toLowerCase().replace(/[\s()·]/g, "");

// 줄 수 있는 물품 — 이름(띄어쓰기 · 괄호 무시)으로 찾는다
const ITEMS = [
  { name: "오닉스", give: (b, n) => { const have = oxOf(b); const put = Math.min(n, ONYX.max - have); if (put > 0) b.ox = have + put; return put; } },   // 11월 27일 — 황금 진열장 상점 재화
  ...POTIONS.map((p) => ({ name: p.name, give: (b, n) => { const have = b.p[p.id] || 0; const put = Math.min(n, POTION.stackMax - have); if (put > 0) b.p[p.id] = have + put; return put; } })),
  ...MATERIALS.map((m) => ({ name: m.name, give: (b, n) => addMat(b, m.id, n) })),
  ...SPECIALS.filter((sp) => !sp.hj).map((sp) => ({ name: sp.name, give: (b, n, t) => {
    let put = 0;
    while (put < n && b.w.length < weaponCap(t)) { b.w.push({ u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }); put += 1; }
    return put;
  } })),
  ...WORLD_SETS.flatMap(set => ARMOR_SLOTS.map(sl => ({ name: worldArmorName(sl.id, set.id), give: (b, n, t) => {
    let put = 0;
    while (put < n && b.a.length < armorCap(t)) { b.a.push({ u: b.n++, s: sl.id, g: 3, set: set.id }); put++; }
    return put;
  } }))),
  ...ARMOR_GRADES.flatMap((gr) => ARMOR_SLOTS.map((sl) => ({ name: `${gr.name} ${sl.name}`, give: (b, n, t) => {
    if (!b.a) b.a = [];
    let put = 0;
    while (put < n && b.a.length < armorCap(t)) { b.a.push({ u: b.n++, s: sl.id, g: gr.id }); put += 1; }
    return put;
  } }))),
  { name: "워프권", give: (b, n) => { const put = Math.min(n, WARP.max - b.wp); b.wp += Math.max(0, put); return Math.max(0, put); } },
  { name: "하락 방지권", give: (b, n) => { const put = Math.min(n, GUARD.max - b.gd); b.gd += Math.max(0, put); return Math.max(0, put); } },
];
function findItem(text) {
  const k = flat(text);
  if (!k) return null;
  const exact = ITEMS.find((it) => flat(it.name) === k);
  if (exact) return exact;
  const some = ITEMS.filter((it) => flat(it.name).includes(k));
  return some.length === 1 ? some[0] : some.length ? { many: some.slice(0, 5).map((it) => it.name) } : null;
}

// 앞에서부터 사람 이름을 찾는다 — 띄어쓰기가 있는 이름도 맞힌다. [자리, 남은 낱말]
function takeName(g, pi, words) {
  if (words[0] === "나") return [pi, words.slice(1)];
  for (let n = words.length; n >= 1; n--) {
    const k = flat(words.slice(0, n).join(" "));
    const at = g.heroes.findIndex((o, i) => o && flat(g.names && g.names[i]) === k);
    if (at >= 0) return [at, words.slice(n)];
  }
  return [-1, words];
}
const who = (g, i) => (g.names && g.names[i]) || "모험가";
// 바꿀 수 있는 직업 — 기본 직업 셋과 전직 여섯. 예전 이름 "전사" 도 받는다
const JOB_PICKS = [
  ...JOBS.map((j) => ({ name: j.name, job: j.id, adv: "" })),
  { name: "전사", job: "warrior", adv: "" },
  ...ADV_CLASSES.map((c) => ({ name: c.name, job: c.job, adv: c.id, gear: c.gear })),
];
const jobLabel = (p) => (p.adv ? `${JOBS.find((j) => j.id === p.job).name} · ${p.name}` : p.name);
/* 직업을 바꾼다(방장) — 기본 직업은 겉모습(자리 소식)이라 화면 쪽이 자리 · 기기 기록도 바꾼다(g.relook · out "relook").
   다른 묶음 무기를 들고 있으면 장착만 풀고, 직업 스킬 칸 · 전직 시험 · 싸우는 동안의 전직 상태는 비운다 */
function changeJob(g, t, pick) {
  t.job = pick.job;
  t.advClass = pick.adv; t.advQ = null; t.as = null;
  if (pick.adv && t.bag) { dropGambler(t); t.en = null; }   // Gambler 002 · Engineer 003 도 꺼진다
  if (pick.adv && t.bag) dropBlood(t);            // 1차 전직으로 바꾸면 BLOOD-001 은 꺼진다(전직을 대신하는 직업)
  const b = t.bag;
  if (b) {
    const w = equipped(b);
    if (w && WEAPON_FAMILY[w.t] && WEAPON_FAMILY[w.t] !== JOB_FAMILY[pick.job]) b.e = 0;
    if (b.ks) b.ks.job = "";
    const sp = pick.gear && SPECIALS.find((q) => q.id === pick.gear);   // 총사 · 소환술사 전직 무기 — 없으면 한 자루
    if (sp && !b.w.some((x) => x.sp === sp.id) && b.w.length < weaponCap(t)) b.w.push({ u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id });
    bump(t);
  }
  (g.relook || (g.relook = [])).push({ pi: t.pi, who: t.who, job: pick.job });
  if (g.out) g.out.push({ k: "relook", who: t.pi, job: pick.job });
}
const bump = (h) => { h.bag.v += 1; };
/* /전부 — 무기 · 방어구를 종류마다 한 개씩 넣는다(12월 13일 사용자 「관리자에 장비랑 무기 전부 넣어줘」).
   이미 가진 것은 건너뛰어 여러 번 써도 쌓이지 않는다. 히든 직업 전용 무기(hj)는 직업 명령어로 받는다.
   크리스마스 무기 · 산타 방어구 · 산타 장신구는 크리스마스 이벤트가 열렸을 때(xmasOn)만 준다. [넣은 무기, 방어구, 장신구, 칸이 모자라 못 넣은 수] */
export function giveAllGear(g, t) {
  const b = t.bag;
  if (!b.a) b.a = [];
  let w = 0, a = 0, x = 0, full = 0;
  SPECIALS.filter((sp) => !sp.hj && (xmasOn(g) || !sp.xmas)).forEach((sp) => {
    if (b.w.some((q) => q.sp === sp.id)) return;
    if (b.w.length >= weaponCap(t)) { full++; return; }
    b.w.push({ u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }); w++;
  });
  const armors = [
    ...ARMOR_GRADES.flatMap((gr) => ARMOR_SLOTS.map((sl) => ({ s: sl.id, g: gr.id }))),
    ...WORLD_SETS.flatMap((set) => ARMOR_SLOTS.map((sl) => ({ s: sl.id, g: 3, set: set.id }))),
    ...(xmasOn(g) ? ARMOR_SLOTS.map((sl) => ({ s: sl.id, g: XMAS_TREE.armorGrade, set: XMAS_ARMOR.set })) : []),
  ];
  armors.forEach((q) => {
    if (b.a.some((o) => o.s === q.s && o.g === q.g && (o.set || "") === (q.set || ""))) return;
    if (b.a.length >= armorCap(t)) { full++; return; }
    b.a.push({ u: b.n++, ...q }); a++;
  });
  if (xmasOn(g)) {
    const xa = b.xa || (b.xa = XMAS_ACCS.map(() => 0));
    XMAS_ACCS.forEach((_, i) => { if (!(xa[i] > 0)) { xa[i] = 1; x++; } });
  }
  if (w || a || x) bump(t);
  return [w, a, x, full];
}

/* 방장이 판정한다 — 입력 kind "cmd", dir 은 명령 한 줄 */
export function rpgAdminCmd(g, pi, text) {
  const h = g.heroes[pi];
  if (!h || !h.loaded || typeof text !== "string") return false;
  if (!h.admin) return void sys(g, pi, "관리자만 쓸 수 있는 명령입니다.");
  const words = text.slice(0, ADMIN_CMD.max).trim().replace(/^\//, "").split(/\s+/).filter(Boolean);
  const cmd = words.shift() || "";
  const say = (msg) => sys(g, pi, msg);
  if (cmd === "도움" || cmd === "help") { HELP.forEach(say); return true; }

  if (cmd === "지급") {
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /지급 나 전설 투구");
    const last = rest[rest.length - 1];
    const n = /^\d+$/.test(last || "") ? Math.min(ADMIN_CMD.giveMax, Number(rest.pop())) : 1;
    const it = findItem(rest.join(" "));
    if (!it) return void say("그런 물품이 없습니다. 예) 회복 물약 (대) · 토끼 털 · 서리검 · 전설 투구 · 워프권 · 하락 방지권");
    if (it.many) return void say(`물품 이름을 더 정확히 써 주세요: ${it.many.join(" · ")}`);
    const t = g.heroes[ti];
    if (trading(t)) return void say("그 사람은 거래 중입니다. 거래가 끝난 뒤 다시 해 주세요.");
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    const put = it.give(t.bag, n, t);
    if (!put) return void say(`${who(g, ti)}님의 가방에 ${it.name}을(를) 더 넣을 수 없습니다(가득 참).`);
    bump(t);
    say(`${who(g, ti)}님에게 ${it.name} ${put}개를 주었습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 ${it.name} ${put}개를 주었습니다.`);
    return true;
  }

  if (cmd === "전부") {
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /전부 나");
    const t = g.heroes[ti];
    if (trading(t)) return void say("그 사람은 거래 중입니다. 거래가 끝난 뒤 다시 해 주세요.");
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    const [w, a, x, full] = giveAllGear(g, t);
    const got = `무기 ${w}개 · 방어구 ${a}개${xmasOn(g) ? ` · 산타 장신구 ${x}개` : ""}`;
    if (w + a + x === 0 && !full) return void say(`${who(g, ti)}님은 이미 모두 가지고 있습니다.`);
    say(`${who(g, ti)}님에게 ${got}를 주었습니다.${full ? ` 가방이 가득 차 ${full}개는 넣지 못했습니다.` : ""}`);
    if (ti !== pi && w + a + x) sys(g, ti, `관리자가 ${got}를 주었습니다.`);
    return true;
  }

  if (cmd === "전체지급") {                      // 11월 30일 — 장부에 한 건 올리면 접속하지 않은 계정 · 다른 서버 사람도 한 번씩 받는다(server/src/ledger-gift.js)
    if (g.test || g.hjOff || !g.server) return void say("이 방에서는 전체 지급을 쓸 수 없습니다(테스트 서버 · 저장 없는 방).");
    const last = words[words.length - 1];
    const n = /^\d+$/.test(last || "") ? Math.min(99, Number(words.pop())) : 1;
    const k = flat(words.join(" "));
    const pick = k && [...POTIONS.map((p) => ({ kind: "p", id: p.id, name: p.name })), ...MATERIALS.map((m) => ({ kind: "m", id: m.id, name: m.name }))];
    const hit = pick && (pick.find((x) => flat(x.name) === k) || (pick.filter((x) => flat(x.name).includes(k)).length === 1 ? pick.find((x) => flat(x.name).includes(k)) : null));
    if (!hit) return void say("물약 · 재료 이름을 정확히 써 주세요. 예) /전체지급 경험치 2배권 1");
    if (n < 1) return void say("개수는 1~99 입니다.");
    (g.ggq || (g.ggq = [])).push({ pi, kind: hit.kind, item: hit.id, n, name: hit.name });
    say(`${hit.name} ${n}개를 모든 캐릭터에게 보내는 중입니다...`);
    return true;
  }

  if (cmd === "관리자스킨" || cmd === "adminskin") {   // 관리자 외형 켜기 · 끄기(12월 11일) — 끄면 직업 · 히든 직업 · 옷장 스킨이 그대로 보인다
    const last = words[words.length - 1] || "", on = last === "켜기", off = last === "끄기";
    if (on || off) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /관리자스킨 나 끄기 · /관리자스킨 나 켜기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (!t.admin) return void say("관리자가 아닌 캐릭터입니다.");
    t.bag.ao = on ? 0 : off ? 1 : t.bag.ao ? 0 : 1;
    bump(t);
    say(`${who(g, ti)}님의 관리자 외형을 ${t.bag.ao ? "껐습니다. 직업 · 스킨 외형이 보입니다" : "켰습니다"}.`);
    return true;
  }

  if (cmd === "돈") {
    const last = words.pop() || "";
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /돈 나 10000");
    if (!/^-?\d+$/.test(last)) return void say("금액은 숫자로 써 주세요. 예) /돈 나 10000");
    const amt = Math.max(-ADMIN_CMD.coinMax, Math.min(ADMIN_CMD.coinMax, Number(last)));
    const t = g.heroes[ti];
    if (trading(t)) return void say("그 사람은 거래 중입니다. 거래가 끝난 뒤 다시 해 주세요.");
    if (!t.loaded) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    const before = t.coins;
    t.coins = Math.max(0, t.coins + amt);
    const d = t.coins - before;
    say(`${who(g, ti)}님의 코인 ${d >= 0 ? "+" : ""}${d.toLocaleString("ko-KR")} (지금 ${t.coins.toLocaleString("ko-KR")})`);
    if (ti !== pi && d) sys(g, ti, `관리자가 코인 ${d >= 0 ? "+" : ""}${d.toLocaleString("ko-KR")}을(를) 주었습니다.`);
    return true;
  }

  /* 1부 이야기 맵은 아직 문이 없다(이야기 진행을 만들 때 연다). 관리자만 이 명령으로 둘러본다 */
  if (cmd === "이동") {
    const spots = [VILLAGE.id, ...STORY_MAPS.map((m) => m.id), ...LIBRARY_IDS];
    const k = flat(words.join(" "));
    if (!k) return void say(`갈 수 있는 곳: ${spots.map((id) => MAPS[id].name).join(" · ")}`);
    const to = spots.find((id) => flat(MAPS[id].name) === k || id === k) || spots.find((id) => flat(MAPS[id].name).includes(k));
    if (!to) return void say("그런 장소가 없습니다. /이동 만 쓰면 목록이 나옵니다.");
    if (trading(h)) return void say("거래 중에는 옮길 수 없습니다.");
    if ((h.dvs ?? -1) >= 0 || runOf(g, h) || (MAPS[h.map] && (MAPS[h.map].dungeon || MAPS[h.map].pvp || MAPS[h.map].race))) return void say("결투장 · 던전 · 레이스에서는 옮길 수 없습니다.");
    h.map = to; [h.x, h.y] = MAPS[to].spawn;
    h.hold = []; h.dest = null; h.dash = 0; h.gateCd = 1.5;
    say(`${MAPS[to].name}(으)로 옮겼습니다.`);
    return true;
  }
  if (cmd === "소환") {
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /소환 홍길동");
    if (ti === pi) return void say("나 자신은 소환할 수 없습니다.");
    const t = g.heroes[ti];
    if (trading(t)) return void say("그 사람은 거래 중입니다. 거래가 끝난 뒤 다시 해 주세요.");
    const busy = (o) => (o.dvs ?? -1) >= 0 || !!runOf(g, o) || !!(MAPS[o.map] && (MAPS[o.map].dungeon || MAPS[o.map].pvp));
    if (busy(h)) return void say("결투장 · 던전에서는 소환할 수 없습니다.");
    if (busy(t)) return void say(`${who(g, ti)}님이 결투 · 던전 중이라 소환할 수 없습니다.`);
    t.map = h.map;
    t.x = h.x + (h.dir || 1) * 60; t.y = h.y;
    t.hold = []; t.dest = null; t.dash = 0; t.gateCd = 1.5;
    say(`${who(g, ti)}님을 내 자리로 불렀습니다.`);
    sys(g, ti, "관리자가 불러 자리를 옮겼습니다.");
    return true;
  }

  if (cmd === "직업") {
    const k = flat(words.pop() || "");
    const pick = JOB_PICKS.find((p) => flat(p.name) === k);
    const [ti, rest] = takeName(g, pi, words);
    if (!pick) return void say("그런 직업이 없습니다. 예) /직업 나 검투사 · 검사 · 궁수 · 마법사 · 기사 · 암살자 · 명사수 · 총사 · 엘프 · 마도사 · 소환술사 · 치유사");
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /직업 나 소환술사");
    const t = g.heroes[ti];
    if (trading(t)) return void say("그 사람은 거래 중입니다. 거래가 끝난 뒤 다시 해 주세요.");
    if (!t.loaded) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    changeJob(g, t, pick);
    say(`${who(g, ti)}님의 직업을 ${jobLabel(pick)}(으)로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 직업을 ${jobLabel(pick)}(으)로 바꿨습니다.`);
    return true;
  }

  if (cmd === "블러드") {                          // 히든 직업 BLOOD-001 — 해금 루트 전 시험용(11월 14일)
    // /블러드 <이름> 연마 <0~50> — 연마 셋(압축형 · 증폭형 · 형상화)을 한 번에 그 레벨로(경험치 0, 11월 15일)
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(BLOOD.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /블러드 나 · /블러드 나 100 · /블러드 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if (off) { dropBlood(t); bump(t); return void say(`${who(g, ti)}님의 BLOOD-001 을 껐습니다.`); }
    if (!bloodOn(t)) unlockBlood(t);
    if (lv) { t.bag.bd.lv = Math.max(1, Math.min(BLOOD.maxLv, lv)); t.bag.bd.xp = 0; }
    if (tw >= 0) {
      t.bag.bd.tr = t.bag.bd.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 BLOOD-001 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 BLOOD-001 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 BLOOD-001(직업 레벨 ${t.bag.bd.lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, "관리자가 히든 직업 BLOOD-001 을 열었습니다.");
    return true;
  }

  if (cmd === "섬멸자") {   // 총사 2차 각성 — 루트를 거치지 않고 켠다(시험용, 12월 21일 사용자 「명령어도 포함해줘」). /도박꾼 과 같은 꼴
    const tail = words.slice(-2);
    const tw = words.length >= 2 && tail[0] === "연마" && /^[0-9]{1,2}$/.test(tail[1]) ? Math.min(50, Number(tail[1])) : -1;
    const st = words.length >= 2 && tail[0] === "루트" && /^[0-9]{1,2}$/.test(tail[1]) ? Number(tail[1]) : -1;
    if (tw >= 0 || st >= 0) words.splice(-2, 2);
    const last = tw >= 0 || st >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /섬멸자 나 · /섬멸자 나 200 · /섬멸자 나 연마 50 · /섬멸자 나 루트 4 · /섬멸자 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (!sxGunner(t)) return void say(`${who(g, ti)}님은 1차 전직이 총사가 아닙니다. 먼저 /직업 ${who(g, ti)} 총사`);
    if (off) {
      sxClear(t, "aw"); sxClear(t, "max"); dropSx(t);
      if (t.rec) { t.rec.sx2 = 0; t.rec.sx2max = 0; }
      bump(t);
      return void say(`${who(g, ti)}님의 ${SX.name} 각성을 껐습니다. 직업 레벨과 연마는 남습니다.`);
    }
    if (st >= 0) {
      const k = Math.min(SX_STAGES.length - 1, st), name = sxStage(g, t, k);
      bump(t);
      say(`${who(g, ti)}님을 「사라진 부대」 ${k}단계(${name})로 옮겼습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 「사라진 부대」 진행을 ${name} 단계로 옮겼습니다.`);
      return true;
    }
    if (!sxHas(t, "aw")) sxAwaken(t);
    const J = sxBag(t);
    if (lv) { J.lv = Math.max(1, Math.min(200, lv)); J.xp = 0; }
    if (tw >= 0) {
      J.tr = J.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 ${SX.name} 연마 셋을 ${tw}레벨로 바꿨습니다. 연마는 직업 레벨 20 · 30 · 40에 열립니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${SX.name} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 ${SX.name}(직업 레벨 ${J.lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 총사 2차 각성 ${SX.name}를 열었습니다.`);
    return true;
  }

  if ((cmd === "도박꾼" || cmd === "갬블러") && GAMBLER.live) {   // 히든 직업 Gambler 002 — 해금 경로를 거치지 않고 켠다(시험용, 11월 16일 사용자 요청 "명령어도 같이")
    // /도박꾼 <이름> 연마 <0~50> — 연마 셋(금화 · 방어 · 행운)을 한 번에 그 레벨로(경험치 0)
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(GAMBLER.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /도박꾼 나 · /도박꾼 나 200 · /도박꾼 나 연마 50 · /도박꾼 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropGambler(t); bump(t); return void say(`${who(g, ti)}님의 ${GAMBLER_NAME} 를 껐습니다.`); }
    if (!gamblerOn(t)) unlockGambler(t);
    const J = t.bag.hj.jobs[GAMBLER_ID];
    if (lv) { J.lv = Math.max(1, Math.min(GAMBLER.maxLv, lv)); J.xp = 0; }
    if (tw >= 0) {
      J.tr = J.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 ${GAMBLER_NAME} 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${GAMBLER_NAME} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 ${GAMBLER_NAME}(직업 레벨 ${J.lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${GAMBLER_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "엔지니어" || cmd === "engineer") && ENGINEER.live) {   // 히든 직업 Engineer 003 — 해금 경로를 거치지 않고 켠다(시험용, 11월 19일). /도박꾼 과 같은 꼴
    // /엔지니어 <이름> 루트 <단계> — 획득 루트를 그 단계 앞까지 진행해 둔다(시험용). 0 이면 처음부터
    if (words.length >= 2 && words[words.length - 2] === "루트" && /^[0-9]{1,2}$/.test(words[words.length - 1])) {
      const st = Number(words.pop()); words.pop();
      const [ti, rest] = takeName(g, pi, words);
      if (ti < 0 || rest.length) return void say(`그 이름의 사람이 이 서버에 없습니다. 예) /엔지니어 나 루트 3 (0~${EQ_STAGES.length - 1})`);
      const t = g.heroes[ti];
      if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
      const name = eqAdminStage(t, st);
      bump(t);
      return void say(`${who(g, ti)}님의 획득 루트를 「${name}」 앞까지 맞췄습니다.`);
    }
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(ENGINEER.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /엔지니어 나 · /엔지니어 나 200 · /엔지니어 나 연마 50 · /엔지니어 나 끄기 · /엔지니어 나 루트 3");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropEngineer(t); bump(t); return void say(`${who(g, ti)}님의 ${ENGINEER_NAME} 를 껐습니다.`); }
    if (!engineerOn(t)) unlockEngineer(t);
    const J = t.bag.hj.jobs[ENGINEER_ID];
    if (lv) { J.lv = Math.max(1, Math.min(ENGINEER.maxLv, lv)); J.xp = 0; }
    if (tw >= 0) {
      J.tr = J.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 ${ENGINEER_NAME} 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${ENGINEER_NAME} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 ${ENGINEER_NAME}(직업 레벨 ${J.lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${ENGINEER_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "네크로맨서" || cmd === "necromancer" || cmd === "그림자군주") && NECRO.live) {   // 히든 직업 Necromancer 004 — 획득 루트를 거치지 않고 켠다(시험용, 11월 20일). /엔지니어 와 같은 꼴
    // /네크로맨서 <이름> 루트 <단계> — 획득 루트를 그 단계 앞까지 진행해 둔다(시험용). 0 이면 처음부터
    if (words.length >= 2 && words[words.length - 2] === "루트" && /^[0-9]{1,2}$/.test(words[words.length - 1])) {
      const st = Number(words.pop()); words.pop();
      const [ti, rest] = takeName(g, pi, words);
      if (ti < 0 || rest.length) return void say(`그 이름의 사람이 이 서버에 없습니다. 예) /네크로맨서 나 루트 3 (0~${NQ_STAGE_LIST.length - 1})`);
      const t = g.heroes[ti];
      if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
      const name = nqAdminStage(t, st);
      bump(t);
      return void say(`${who(g, ti)}님의 그림자 군주 루트를 「${name}」 앞까지 맞췄습니다.`);
    }
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(NECRO.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", sc = last === "낫", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || sc || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /네크로맨서 나 · /네크로맨서 나 200 · /네크로맨서 나 연마 50 · /네크로맨서 나 끄기 · /네크로맨서 나 루트 3");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropNecro(t); bump(t); return void say(`${who(g, ti)}님의 ${NECRO_NAME} 를 껐습니다.`); }
    if (!necroOn(t)) unlockNecro(t);
    if (sc) {   // /네크로맨서 <이름> 낫 — 그림자 낫(전용 무기)을 가방에 주고 든다. 이미 있으면 그 낫을 든다
      const b = t.bag, sp = SPECIALS.find((q) => q.id === NC_WEAPON_ITEM.id);
      let w = b.w.find((q) => q.sp === sp.id);
      if (!w && b.w.length >= weaponCap(t)) return void say(`${who(g, ti)}님의 무기 가방이 가득 찼습니다.`);
      if (!w) { w = { u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }; b.w.push(w); b.v += 1; }
      b.e = w.u;
      bump(t);
      say(`${who(g, ti)}님에게 ${NC_WEAPON_ITEM.name}을 주고 들게 했습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${NC_WEAPON_ITEM.name}을 주었습니다.`);
      return true;
    }
    const J = t.bag.hj.jobs[NECRO_ID];
    if (lv) { J.lv = Math.max(1, Math.min(NECRO.maxLv, lv)); J.xp = 0; }
    if (tw >= 0) {
      J.tr = J.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 ${NECRO_NAME} 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${NECRO_NAME} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 ${NECRO_NAME}(직업 레벨 ${J.lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${NECRO_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "마술사" || cmd === "illusionist" || cmd === "일루셔니스트") && ILLUSION.live) {   // 히든 직업 Illusionist 005 — 획득 루트를 거치지 않고 켠다(시험용, 11월 23일). /네크로맨서 와 같은 꼴
    // /마술사 <이름> 루트 <단계> — 획득 루트 그 장 앞까지 깃발을 채우고 그 장 시작 자리로 보낸다(시험용). 0 이면 1장
    if (words.length >= 2 && words[words.length - 2] === "루트" && /^[0-9]{1,2}$/.test(words[words.length - 1])) {
      const st = Number(words.pop()); words.pop();
      const [ti, rest] = takeName(g, pi, words);
      if (ti < 0 || rest.length) return void say(`그 이름의 사람이 이 서버에 없습니다. 예) /마술사 나 루트 3 (0~${IQ_STAGE_LIST.length - 1})`);
      const t = g.heroes[ti];
      if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
      if (trading(t)) return void say("그 사람은 거래 중입니다.");
      if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 옮길 수 없습니다.`);
      const name = iqStage(t, st);
      bump(t);
      return void say(`${who(g, ti)}님을 마술사 루트 「${name}」 으로 보냈습니다.`);
    }
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(ILLUSION.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /마술사 나 · /마술사 나 200 · /마술사 나 연마 50 · /마술사 나 끄기 · /마술사 나 루트 3");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropIllusion(t); bump(t); return void say(`${who(g, ti)}님의 ${ILLUSION_NAME} 를 껐습니다.`); }
    if (!illusionOn(t)) unlockIllusion(t);
    const J = t.bag.hj.jobs[ILLUSION_ID];
    if (lv) { J.lv = Math.max(1, Math.min(ILLUSION.maxLv, lv)); J.xp = 0; }
    if (tw >= 0) {
      J.tr = J.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 ${ILLUSION_NAME} 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${ILLUSION_NAME} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 ${ILLUSION_NAME}(직업 레벨 ${J.lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${ILLUSION_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "와이번나이트" || cmd === "와이번" || cmd === "wyvern") && WYVERN.live) {   // 히든 직업 Wyvern Knight 006 — 획득 루트(테스트 서버 전용)를 거치지 않고 켠다(11월 24일 사용자). /마술사 와 같은 꼴
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(WYVERN.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", arm = last === "아르카디온" || last === "무기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || arm || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /와이번나이트 나 · /와이번나이트 나 200 · /와이번나이트 나 연마 50 · /와이번나이트 나 끄기 · /와이번나이트 나 아르카디온");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropWyvern(t); bump(t); return void say(`${who(g, ti)}님의 ${WYVERN_NAME} 를 껐습니다.`); }
    if (!wyvernOn(t)) unlockWyvern(t);
    if (arm) {   // /와이번나이트 <이름> 아르카디온 — 전용 무기를 가방에 주고 든다. 이미 있으면 그것을 든다(11월 25일 사용자 「전용무기 얻는 명령어」)
      const b = t.bag, sp = SPECIALS.find((q) => q.id === WY_WEAPON_ITEM.id);
      let w = b.w.find((q) => q.sp === sp.id);
      if (!w && b.w.length >= weaponCap(t)) return void say(`${who(g, ti)}님의 무기 가방이 가득 찼습니다.`);
      if (!w) { w = { u: b.n++, t: sp.t, r: specialTier(sp), g: sp.g, p: specialPrice(sp), sp: sp.id }; b.w.push(w); b.v += 1; }
      b.e = w.u;
      bump(t);
      say(`${who(g, ti)}님에게 ${WY_WEAPON_ITEM.name}을 주고 들게 했습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${WY_WEAPON_ITEM.name}을 주었습니다.`);
      return true;
    }
    const J = t.bag.hj.jobs[WYVERN_ID];
    if (lv) { J.lv = Math.max(1, Math.min(WYVERN.maxLv, lv)); J.xp = 0; }
    if (tw >= 0) {
      J.tr = J.tr.map(() => [tw, 0]);
      bump(t);
      say(`${who(g, ti)}님의 ${WYVERN_NAME} 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${WYVERN_NAME} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    bump(t);
    say(`${who(g, ti)}님을 ${WYVERN_NAME}(직업 레벨 ${J.lv})로 바꿨습니다. 아르카디온은 /와이번나이트 <이름> 아르카디온 으로 줍니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${WYVERN_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "웨폰마스터" || cmd === "weaponmaster") && (WEAPONMASTER.live || g.test)) {   // 히든 직업 Weapon Master 008 — 획득 루트를 거치지 않고 켠다(12월 11일 테스트 서버, 12월 15일 실제 게임)
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(WM_JOB.train.max, Number(words[words.length - 1])) : -1;   // 12월 11일 — 연마 셋을 한꺼번에
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", all = last === "전부", lv = /^[0-9]{1,3}$/.test(last) ? Math.min(WM_JOB.maxLv, Number(last)) : 0;
    if (off || all || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /웨폰마스터 나 · /웨폰마스터 나 전부(무기 16종) · /웨폰마스터 나 200(직업 레벨) · /웨폰마스터 나 연마 30 · /웨폰마스터 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropWeaponmaster(t); bump(t); return void say(`${who(g, ti)}님의 ${WEAPONMASTER_NAME} 를 껐습니다.`); }
    t.wmt = 1;
    unlockWeaponmaster(t, { ...(all ? { own: WM_ALL, slots: WM_ALL.slice(0, 8) } : {}), ...(lv ? { lv } : {}), ...(tw >= 0 ? { tr: [[tw, 0], [tw, 0], [tw, 0]] } : {}) });
    bump(t);
    const J = t.bag.hj.jobs.weaponmaster;
    say(`${who(g, ti)}님을 ${WEAPONMASTER_NAME}(직업 레벨 ${J.lv} · 연마 ${J.tr.map((q) => q[0]).join("/")})로 바꿨습니다.${all ? " 무기 16종을 모두 줬습니다." : ""}`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${WEAPONMASTER_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "키츠네" || cmd === "kitsune") && (KITSUNE.live || g.test)) {   // 히든 직업 Kitsune 009 — 획득 루트를 거치지 않고 켠다(12월 12일 테스트 서버, 12월 15일 실제 게임 — /웨폰마스터 와 같은 꼴)
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(KS_JOB.train.max, Number(words[words.length - 1])) : -1;
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Math.min(KS_JOB.maxLv, Number(last)) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /키츠네 나 · /키츠네 나 100(직업 레벨) · /키츠네 나 연마 30 · /키츠네 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropKitsune(t); bump(t); return void say(`${who(g, ti)}님의 ${KITSUNE_NAME} 를 껐습니다.`); }
    t.kst = 1;
    unlockKitsune(t, { ...(lv ? { lv } : {}), ...(tw >= 0 ? { tr: [[tw, 0], [tw, 0], [tw, 0]] } : {}) });
    bump(t);
    const J = t.bag.hj.jobs.kitsune;
    say(`${who(g, ti)}님을 ${KITSUNE_NAME}(직업 레벨 ${J.lv} · 연마 ${J.tr.map((q) => q[0]).join("/")})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${KITSUNE_NAME} 를 열었습니다.`);
    return true;
  }

  const dcId = cmd === "엔카" || cmd.toLowerCase() === "enka" ? FLAME_ID : cmd === "세카" || cmd.toLowerCase() === "sekka" ? FROST_ID : "";
  if (dcId && (DANCER.live || g.test)) {   // 히든 직업 010 · 011 — 획득 루트를 거치지 않고 켠다(12월 19일 실제 게임 — /키츠네 와 같은 꼴, 12월 20일 연마)
    const nm = dcId === FLAME_ID ? FLAME_NAME : FROST_NAME, c = cmd;
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(DC_JOB.train.max, Number(words[words.length - 1])) : -1;   // 12월 20일 — 연마 셋을 한꺼번에
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Math.min(DC_JOB.maxLv, Number(last)) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say(`그 이름의 사람이 이 서버에 없습니다. 예) /${c} 나 · /${c} 나 100(직업 레벨) · /${c} 나 연마 30 · /${c} 나 끄기`);
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) {
      if (!t.bag.hj || t.bag.hj.active !== dcId) return void say(`${who(g, ti)}님은 ${nm} 가 아닙니다.`);
      dropDancer(t); bump(t); return void say(`${who(g, ti)}님의 ${nm} 를 껐습니다.`);
    }
    unlockDancer(t, dcId, { ...(lv ? { lv } : {}), ...(tw >= 0 ? { tr: [[tw, 0], [tw, 0], [tw, 0]] } : {}) });
    bump(t);
    const J = t.bag.hj.jobs[dcId];
    say(`${who(g, ti)}님을 ${nm}(직업 레벨 ${J.lv} · 연마 ${J.tr.map((q) => q[0]).join("/")})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${nm} 를 열었습니다.`);
    return true;
  }

  if (cmd === "체크메이터" || cmd.toLowerCase() === "checkmater") {   // 히든 직업 CHECKMATER 012(12월 29일) — /키츠네 와 같은 꼴. 연마는 숫자 하나면 셋 모두, 셋이면 기물 · 특수 · 전략 차례
    const at = words.lastIndexOf("연마"), nums = at > 0 ? words.slice(at + 1) : [], tune = (nums.length === 1 || nums.length === 3) && nums.every((n) => /^[0-9]{1,2}$/.test(n));
    if (tune) words.splice(at);
    const last = tune ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Math.min(CK_JOB.maxLv, Number(last)) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("이름이나 숫자를 다시 봐 주세요. 예) /체크메이터 나 · /체크메이터 나 100(직업 레벨) · /체크메이터 나 연마 30(셋 모두) · /체크메이터 나 연마 10 20 30(기물 · 특수 · 전략) · /체크메이터 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) {
      if (t.bag.hj?.active !== CHECKMATER_ID) return void say(`${who(g, ti)}님은 ${CHECKMATER_NAME} 가 아닙니다.`);
      dropCheckmater(t); bump(t); return void say(`${who(g, ti)}님의 ${CHECKMATER_NAME} 를 껐습니다.`);
    }
    unlockCheckmater(t, { ...(lv ? { lv } : {}), ...(tune ? { tr: CK_TRAIN_NAMES.map((_, i) => [Math.min(CK_JOB.train.max, Number(nums[i] ?? nums[0])), 0]) } : {}) });
    bump(t);
    const J = t.bag.hj.jobs[CHECKMATER_ID];
    say(`${who(g, ti)}님을 ${CHECKMATER_NAME}(직업 레벨 ${J.lv} · ${CK_TRAIN_NAMES.map((n, i) => `${n} ${J.tr[i][0]}`).join(" · ")})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${CHECKMATER_NAME} 를 열었습니다.`);
    return true;
  }

  if (cmd === "흑룡" || cmd.toLowerCase() === "blackdragon") {   // 히든 직업 BLACK DRAGON 014(12월 31일) — /키츠네 와 같은 꼴. 연마는 숫자 하나면 셋 모두, 셋이면 발도 · 흑룡 · 오의 차례
    const at = words.lastIndexOf("연마"), nums = at > 0 ? words.slice(at + 1) : [], tune = (nums.length === 1 || nums.length === 3) && nums.every((n) => /^[0-9]{1,2}$/.test(n));
    if (tune) words.splice(at);
    const last = tune ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Math.min(BD_JOB.maxLv, Number(last)) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("이름이나 숫자를 다시 봐 주세요. 예) /흑룡 나 · /흑룡 나 100(직업 레벨) · /흑룡 나 연마 30(셋 모두) · /흑룡 나 연마 10 20 30(발도 · 흑룡 · 오의) · /흑룡 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) {
      if (t.bag.hj?.active !== BLACKDRAGON_ID) return void say(`${who(g, ti)}님은 ${BLACKDRAGON_NAME} 가 아닙니다.`);
      dropBlackdragon(t); bump(t); return void say(`${who(g, ti)}님의 ${BLACKDRAGON_NAME} 를 껐습니다.`);
    }
    unlockBlackdragon(t, { ...(lv ? { lv } : {}), ...(tune ? { tr: BD_TRAIN_NAMES.map((_, i) => [Math.min(BD_JOB.train.max, Number(nums[i] ?? nums[0])), 0]) } : {}) });
    bump(t);
    const J = t.bag.hj.jobs[BLACKDRAGON_ID];
    say(`${who(g, ti)}님을 ${BLACKDRAGON_NAME}(직업 레벨 ${J.lv} · ${BD_TRAIN_NAMES.map((n, i) => `${n} ${J.tr[i][0]}`).join(" · ")})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${BLACKDRAGON_NAME} 를 열었습니다.`);
    return true;
  }

  if ((cmd === "레비아탄" || cmd === "leviathan") && LEVIATHAN.live) {   // 히든 직업 Leviathan 007 — 획득 루트를 거치지 않고 켠다(12월 6일, /와이번나이트 와 같은 꼴)
    const tw = words.length >= 2 && words[words.length - 2] === "연마" && /^[0-9]{1,2}$/.test(words[words.length - 1]) ? Math.min(LV_JOB.train.max, Number(words[words.length - 1])) : -1;   // 12월 7일 — 연마 셋을 한꺼번에
    if (tw >= 0) words.splice(-2, 2);
    const last = tw >= 0 ? "" : words[words.length - 1] || "", off = last === "끄기", lv = /^[0-9]{1,3}$/.test(last) ? Number(last) : 0;
    if (off || lv) words.pop();
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /레비아탄 나 · /레비아탄 나 200 · /레비아탄 나 연마 30 · /레비아탄 나 끄기");
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다.");
    if ((t.dvs ?? -1) >= 0) return void say(`${who(g, ti)}님이 결투 중이라 바꿀 수 없습니다.`);
    if (t.bag.hj && t.bag.hj.trial) return void say(`${who(g, ti)}님이 해금 시험 중입니다. 시험이 끝난 뒤 다시 해 주세요.`);
    if (off) { dropLeviathan(t); bump(t); return void say(`${who(g, ti)}님의 ${LEVIATHAN_NAME} 를 껐습니다.`); }
    if (!leviathanOn(t) || lv || tw >= 0) unlockLeviathan(t, { ...(lv ? { lv: Math.min(LV_JOB.maxLv, lv) } : {}), ...(tw >= 0 ? { tr: [[tw, 0], [tw, 0], [tw, 0]] } : {}) });
    bump(t);
    if (tw >= 0) {
      say(`${who(g, ti)}님의 ${LEVIATHAN_NAME} 연마 셋을 ${tw}레벨로 바꿨습니다.`);
      if (ti !== pi) sys(g, ti, `관리자가 ${LEVIATHAN_NAME} 연마를 ${tw}레벨로 바꿨습니다.`);
      return true;
    }
    say(`${who(g, ti)}님을 ${LEVIATHAN_NAME}(직업 레벨 ${t.bag.hj.jobs[LEVIATHAN_ID].lv})로 바꿨습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 히든 직업 ${LEVIATHAN_NAME} 를 열었습니다.`);
    return true;
  }

  if (cmd === "탑") {                              // 심연의 탑 — 그 사람을 그 층 앞에 올려 둔다(11월 17일 사용자 요청)
    const last = words.pop() || "";
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /탑 나 50 · /탑 홍길동 120");
    if (!/^\d+$/.test(last)) return void say(`층은 숫자로 써 주세요(1~${ADMIN_CMD.abyssMax}). 예) /탑 나 50`);
    const fl = Number(last);
    if (fl < 1 || fl > ADMIN_CMD.abyssMax) return void say(`층은 1~${ADMIN_CMD.abyssMax} 사이로 써 주세요.`);
    const t = g.heroes[ti];
    if (!t.loaded || !t.bag) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (trading(t)) return void say("그 사람은 거래 중입니다. 거래가 끝난 뒤 다시 해 주세요.");
    if (t.down > 0) return void say(`${who(g, ti)}님이 쓰러져 있어 올릴 수 없습니다.`);
    if ((t.dvs ?? -1) >= 0 || (!inAbyss(t) && (runOf(g, t) || (MAPS[t.map] && (MAPS[t.map].dungeon || MAPS[t.map].pvp || MAPS[t.map].race))))) return void say(`${who(g, ti)}님이 결투 · 던전 · 레이스 중이라 올릴 수 없습니다.`);
    const why = abyssPlace(g, t, fl);
    if (why) return void say(why);
    bump(t);
    say(`${who(g, ti)}님을 심연의 탑 ${fl}층 앞에 올렸습니다. 이 도전도 파편 · 기록이 일반 도전처럼 쌓입니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 심연의 탑 ${fl}층 앞으로 올렸습니다. 이 도전도 파편 · 기록이 일반 도전처럼 쌓입니다.`);
    return true;
  }

  if (cmd === "카드") {                            // 심연의 탑 강화 카드 한꺼번에 주기(11월 17일 사용자 요청)
    const [ti, rest] = takeName(g, pi, words);
    if (ti < 0 || rest.length) return void say("그 이름의 사람이 이 서버에 없습니다. 예) /카드 나");
    const t = g.heroes[ti];
    if (!t.loaded) return void say("그 사람의 기록을 아직 불러오는 중입니다.");
    if (!t.ac || !inAbyss(t)) return void say(`${who(g, ti)}님이 심연의 탑 안에 없습니다. 먼저 /탑 ${ti === pi ? "나" : who(g, ti)} <층> 으로 올려 주세요.`);
    const n = acGrant(g, t);
    say(`${who(g, ti)}님에게 흡혈의 이빨(다이아)과 무작위 강화 카드 ${n}장을 주었습니다.`);
    if (ti !== pi) sys(g, ti, `관리자가 강화 카드 ${n + 1}장을 주었습니다.`);
    return true;
  }

  say("모르는 명령입니다. /도움 으로 목록을 볼 수 있습니다.");
  return false;
}
