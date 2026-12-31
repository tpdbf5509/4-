/* 히든 직업 스킬 설명(11월 17일 사용자 "m키를 누르면 스킬들 상세설명 보여주는 탭 만들어줘") — 격자 연습장 설명 창(SkillInfoPanel.jsx)이 쓴다.
   숫자는 모두 각 직업 데이터 파일 상수에서 만든다(수치를 바꾸면 설명도 따라 바뀐다). 설명 문장은 데이터 파일 주석을 짧게 옮긴 것.
   히든 직업이라 업데이트 노트 · 공지 · 패치노트 책에는 적지 않는다 */
import { GAMBLER, GAMBLER_NAME, GAMBLER_TITLE, GM_SLOTS, GM_TRAIN_NAMES, GM_CHIP, GM_BET, GM_LUCK, GM_VEIL, GM_DICE, GM_RAIN, GM_DD, GM_TABLE, GM_EDGE, GM_JACK, GM_DOPA } from "./gamblerData.js";
import { ENGINEER, ENGINEER_NAME, ENGINEER_TITLE, EN_SLOTS, EN_TRAIN_NAMES, EN_PULSE, EN_TURRET, EN_DRONE, EN_MAGNET, EN_RAIL, EN_MECH, EN_OC, EN_ORBIT, EN_TWIN, EN_MARK, EN_BLAST, EN_SWARM, EN_HYPER, EN_HYPER_FOLD_HITS } from "./engineerData.js";
import { NECRO, NECRO_NAME, NECRO_TITLE, NC_SLOTS, NC_TRAIN_NAMES, NC_SCYTHE, NC_SOUL, NC_ROSTER, NC_EXTRACT, NC_SUMMON, NC_SWAP, NC_DOMAIN, NC_MARCH, NC_BURN, NC_LEGION } from "./necroData.js";
import { SLASH, WYVERN, WYVERN_NAME, WYVERN_TITLE, WY_SLOTS, WY_TRAIN_NAMES, WY_BLOOD, WY_CLAW, WY_CONTRACT, WY_ROAR, WY_DIVE, WY_SCALE, WY_SKY, WY_AWAKE, WY_ULT, WY_ASSAULT, WY_ARCADION, WY_COST_CUT } from "./wyvernData.js";
import { LEVIATHAN_NAME, LEVIATHAN_TITLE, LV_SLOTS, LV_SLASH, LV_CHASE, LV_TAIL, LV_CALL, LV_BREACH, LV_AVATAR, LV_DIVE, LV_HUNT, LV_GEYSER, LV_TIDE, LV_JUDGE, LV_DESCENT, LV_BASE_MUL, LV_PRESSURE, LV_SLOW, LV_JOB, LV_TRAIN_NAMES, LV_UNLOCK, lvLock, lvUnlockText } from "./leviathanData.js";
import { CHECKMATER_NAME, CHECKMATER_TITLE, CK_BASE_MUL, CK_PIECE, CK_CHECK, CK_MATE, CK_TAP, CK_SKILLS, CK_SLOTS, CK_JOB, CK_TRAIN_NAMES, CK_TRAIN_OF } from "./checkmaterData.js";
import { BLACKDRAGON_NAME, BLACKDRAGON_TITLE, BD_BASE_MUL, BD_SCALE, BD_AWAKE, BD_BASIC, BD_SKILLS, BD_SLOTS, BD_JOB, BD_TRAIN_NAMES, BD_TRAIN_OF } from "./blackdragonData.js";
import { HJ_UNLOCK, hjLock, hjNeed } from "./hiddenLock.js";
import { WUKONG_NAME, WUKONG_TITLE, WK_BASE_MUL, WK_RAGE, WK_BASIC, WK_FORMS, WK_FORM, WK_SKILLS, WK_SLOTS, WK_JOB, WK_TRAIN_NAMES, WK_TRAIN_OF } from "./wukongData.js";
import { KITSUNE_NAME, KITSUNE_TITLE, KS_BASE_MUL, KS_FOX, KS_MARK, KS_BACK, KS_CLAW, KS_CRESCENT, KS_THREAD, KS_DROP, KS_SPIN, KS_COUNTER, KS_MOON, KS_AWAKEN, KS_JAW, KS_GATE, KS_ULT,
  KS_SLOTS, KS_JOB, KS_TRAIN_NAMES, KS_TRAIN_OF, KS_TRAIN_FX } from "./kitsuneData.js";
import { FLAME_ID, FROST_ID, FLAME_NAME, FLAME_TITLE, FROST_NAME, FROST_TITLE, DC_BASE_MUL, DC_FREEZE, DC_JOB, FL_FLOWER, FL_BASIC, FL_EMP, FL_SKILLS, FL_SLOTS,
  FR_TIERS, FR_SWITCH, FR_REGEN, FR_BONUS, FR_MARK, FR_REM, FR_BASIC, FR_SKILLS, FR_SLOTS } from "./dancerData.js";
import { ILLUSION, ILLUSION_NAME, ILLUSION_TITLE, IL_SLOTS, IL_TRAIN_NAMES, IL_TRICK, IL_CARD, IL_SHUFFLE, IL_SLASH, IL_PRISON, IL_BLINK, IL_FIST, IL_MIRROR, IL_FINAL, IL_RAIN } from "./illusionData.js";

const pct = (v) => `${Math.round(v * 100)}%`;
// 수압 구간 설명 — LV_PRESSURE.tiers 에서 만든다(배율 1 구간은 뺀다). 예: 75%를 넘으면 스킬 피해 +15%, … 25% 이하면 −15%
function pressTiers() {
  const T = LV_PRESSURE.tiers, sign = (m) => `${m > 1 ? "+" : "−"}${pct(Math.abs(m - 1))}`;
  return T.map((q, i) => q.mul === 1 ? "" : q.over > 0 ? `${pct(q.over)}를 넘으면 ${i ? "" : "스킬 피해 "}${sign(q.mul)}` : `${pct(T[i - 1].over)} 이하면 ${sign(q.mul)}`)
    .filter(Boolean).join(", ");
}
const x = (v) => `×${Number(v.toFixed(1))}`;
const deg = (rad) => `${Math.round((rad * 360) / Math.PI)}°`;   // 반각 → 부채꼴 전체 각도

/* 한 스킬 = { s, act(키 칸, 평타는 "fire"), name, lv 해금 직업 레벨, ult 궁극기, desc 설명 줄들, stats [[이름, 값]], train 연마 효과 줄들 } */
function gambler() {
  const U = GAMBLER.unlock;
  return {
    id: "gambler", name: GAMBLER_NAME, title: GAMBLER_TITLE, res: "칩", trainNames: GM_TRAIN_NAMES,
    rules: [
      `적중으로 칩을 모읍니다. 칩 ${GM_BET.coins}개가 되면 풀 베팅 — 다음 공격 스킬의 첫 적중에 금화 ${GM_BET.coins}발(한 발 ${x(GM_BET.mul)}, 합 ${x(GM_BET.mul * GM_BET.coins)})이 더 나갑니다.`,
      `실패(운명의 눈 ${GM_DICE.fail} 이하 · 777 낮은 결과)가 ${GM_LUCK.need}번 이어지면 다음 결과는 최고입니다(행운 연마 ${GM_LUCK.sp50} — ${GM_LUCK.need50}번).`,
      `연마 합계 ${GAMBLER.contract} — 황금 계약: 풀 베팅 한 발 ${x(GM_BET.mulContract)} · 777 잭팟 앞 충격파 ${x(GM_JACK.shockMul)}.`,
    ],
    basic: { s: "chip", act: "fire", name: GM_CHIP.name, lv: U.chip,
      desc: ["황금 칩을 던지는 기본 공격입니다.", `맞히면 칩 +${GM_CHIP.gain}(한 번 던질 때 한 번).`],
      stats: [["피해", x(GM_CHIP.mul)], ["공격 간격", `${GM_CHIP.gap}초`], ["사거리", GM_CHIP.range], ["탄 지름", GM_CHIP.dia]] },
    skills: GM_SLOTS.map((q) => ({ ...q, ...{
      veil: { name: GM_VEIL.name, lv: U.veil, desc: [`내 둘레 아군에게 보호막을 씌웁니다.`, "내 장막이 실제 피해를 막으면 칩 +1.", "다시 쓰면 더하지 않고 큰 쪽으로 바꿉니다."],
        stats: [["대기", `${GM_VEIL.cd}초`], ["범위", `반지름 ${GM_VEIL.r}`], ["보호막", `나 최대 체력 ${pct(GM_VEIL.self)} · 아군 ${pct(GM_VEIL.ally)}`], ["지속", `${GM_VEIL.dur}초`]],
        train: [`방어 연마 ${GM_VEIL.sp25} — 지속 +${GM_VEIL.durAdd}초`, `방어 연마 ${GM_VEIL.sp50} — 나 ${pct(GM_VEIL.self50)} · 아군 ${pct(GM_VEIL.ally50)}`] },
      dice: { name: GM_DICE.name, lv: U.dice, desc: ["겨눈 자리에 주사위를 던져 터뜨립니다.", `눈 1~6 이 같은 확률로 나와 ${GM_DICE.muls.map(x).join(" · ")}.`],
        stats: [["대기", `${GM_DICE.cd}초`], ["사거리", GM_DICE.reach], ["폭발", `반지름 ${GM_DICE.r}`], ["판정", `${GM_DICE.hit}초 뒤 한 번`]],
        train: [`행운 연마 ${GM_DICE.sp25} — 대기 ${GM_DICE.cd25}초`] },
      rain: { name: GM_RAIN.name, lv: U.rain, desc: ["겨눈 자리에 금화를 쏟아붓습니다.", `${GM_RAIN.gap}초 간격으로 ${GM_RAIN.n}번 떨어집니다.`],
        stats: [["대기", `${GM_RAIN.cd}초`], ["사거리", GM_RAIN.reach], ["범위", `반지름 ${GM_RAIN.r}`], ["피해", `${x(GM_RAIN.mul)} × ${GM_RAIN.n} = ${x(GM_RAIN.mul * GM_RAIN.n)}`]],
        train: [`금화 연마 ${GM_RAIN.sp25} — ${GM_RAIN.n25}번`, `금화 연마 ${GM_RAIN.sp50} — ${GM_RAIN.n50}번`] },
      dd: { name: GM_DD.name, lv: U.dd, desc: [`직전 공격 스킬(운명의 눈 · 코인 폭우)을 그 자리에서 ${pct(GM_DD.k)} 세기로 한 번 더 냅니다.`, "다시 낸 공격은 칩 · 풀 베팅을 일으키지 않습니다."],
        stats: [["대기", `${GM_DD.cd}초`], ["비용", `칩 ${GM_DD.cost}`], ["세기", pct(GM_DD.k)]] },
      table: { name: GM_TABLE.name, lv: U.table, desc: ["내 자리에 황금 테이블을 펼칩니다. 처음 놓은 자리에 고정됩니다.", `${GM_TABLE.tick}초마다 칩이 부딪히고 끝날 때 폭발합니다.`],
        stats: [["대기", `${GM_TABLE.cd}초`], ["범위", `반지름 ${GM_TABLE.r}`], ["지속", `${GM_TABLE.dur}초`], ["피해", `${x(GM_TABLE.mul)} × ${GM_TABLE.dur} + 끝 ${x(GM_TABLE.endMul)}`]] },
      edge: { name: GM_EDGE.name, lv: U.edge, desc: ["코인 공격이 세지고 칩을 더 얻습니다.", "코인 공격 — 황금 칩 · 풀 베팅 · 코인 폭우 · 테이블 칩 · 777 코인."],
        stats: [["대기", `${GM_EDGE.cd}초`], ["지속", `${GM_EDGE.dur}초`], ["코인 피해", `+${pct(GM_EDGE.dmg)}`], ["칩", `얻을 때마다 +${GM_EDGE.chip}`]] },
      jack: { name: GM_JACK.name, lv: U.jack, ult: 1, desc: [`겨눈 자리에 코인 ${GM_JACK.coins}번을 떨어뜨린 뒤 결과에 따라 마지막 폭발이 터집니다.`,
        GM_JACK.names.map((n, i) => `${n} ${pct(GM_JACK.odds[i])} ${x(GM_JACK.ends[i])}`).join(" · ")],
        stats: [["대기", `${GM_JACK.cd}초`], ["사거리", GM_JACK.reach], ["범위", `반지름 ${GM_JACK.r}`], ["코인", `${x(GM_JACK.coinMul)} × ${GM_JACK.coins}`]] },
      dopa: { name: GM_DOPA.name, lv: U.dopa, desc: ["포인터에 가장 가까운 적 하나에게 카드를 던집니다. 릴 셋이 결과를 정합니다.",
        ...GM_DOPA.res.map((r) => `${r.name} ${r.p}% — ${r.flat ? `${r.flat.toLocaleString("ko-KR")} 고정 피해` : r.mul ? `기본 공격 피해의 ${Math.round(r.mul * 100)}%` : "피해 없음"}`),
        `사람에게는 고정 피해 대신 기본 공격 피해의 ${Math.round(GM_DOPA.pvpMul * 100)}%.`],
        stats: [["대기", `${GM_DOPA.cd}초`], ["사거리", GM_DOPA.reach], ["대상", "하나"]] },
    }[q.s] })),
  };
}

function engineer() {
  const U = ENGINEER.unlock;
  return {
    id: "engineer", name: ENGINEER_NAME, title: ENGINEER_TITLE, res: "전력", trainNames: EN_TRAIN_NAMES,
    rules: [
      `펄스 발진을 맞혀 전력을 모으고 기계를 놓습니다. 설치물은 합쳐 ${ENGINEER.units}기까지(포탑 연마 50 — ${ENGINEER.units50}기).`,
      `연마 합계 ${ENGINEER.central} — 중앙 제어: 오버클럭 중 모든 설치물 피해 +${pct(EN_OC.central)}.`,
      `${EN_TWIN.name} 구성(직업 레벨 ${ENGINEER.unlock.mark}) — 2번 · 3번 · 4번 · R 칸이 ${EN_SWARM.name} · ${EN_MARK.name} · ${EN_BLAST.name} · ${EN_HYPER.name}(직업 레벨 ${ENGINEER.unlock.hyper})으로 바뀝니다. 스킬 칸 「구성」 단추로 바꿉니다.`,
      `최대 전력은 직업 레벨 ${ENGINEER.powerStep}마다 +${ENGINEER.powerPer}(${ENGINEER.power} → ${ENGINEER.powerCap}).`,
    ],
    basic: { s: "pulse", act: "fire", name: EN_PULSE.name, lv: U.pulse,
      desc: ["손목에서 펄스를 쏘는 기본 공격입니다.", `맞히면 전력 +${EN_PULSE.gain}(한 번 쏠 때 한 번).`],
      stats: [["피해", x(EN_PULSE.mul)], ["공격 간격", `${EN_PULSE.gap}초`], ["사거리", EN_PULSE.range], ["탄 지름", EN_PULSE.dia]] },
    skills: EN_SLOTS.map((q) => ({ ...q, ...{
      turret: { name: EN_TURRET.name, lv: U.turret, desc: ["겨눈 자리에 터렛을 세웁니다.", `${EN_TURRET.gap}초마다 작은 레일포를 쏩니다. 겨눈 적 뒤의 적까지 꿰뚫습니다.`, `터렛 하나가 ${EN_TURRET.shots}번까지 쏩니다.`],
        stats: [["비용", `전력 ${EN_TURRET.cost}`], ["대기", `${EN_TURRET.cd}초 (최대 ${EN_TURRET.max}기를 다 놓은 뒤부터)`], ["설치 거리", EN_TURRET.reach], ["피해", x(EN_TURRET.mul)], ["사거리", EN_TURRET.range], ["지속", `${EN_TURRET.dur}초`], ["동시", `${EN_TURRET.max}기`]],
        train: [`포탑 연마 ${EN_TURRET.sp25} — 사거리 +${pct(EN_TURRET.range25)}`, `포탑 연마 ${EN_TURRET.sp50} — 동시 ${EN_TURRET.max50}기`] },
      drone: { name: EN_DRONE.name, lv: U.drone, desc: [`드론 ${EN_DRONE.n}기가 나를 따라다니며 쏩니다.`, `드론 하나가 ${EN_DRONE.shots}번까지 쏩니다.`],
        stats: [["비용", `전력 ${EN_DRONE.cost}`], ["대기", `${EN_DRONE.cd}초`], ["피해", `${x(EN_DRONE.mul)} · ${EN_DRONE.gap}초마다`], ["사거리", EN_DRONE.range], ["지속", `${EN_DRONE.dur}초`]],
        train: [`드론 연마 ${EN_DRONE.sp25} — 이동 속도 +${pct(EN_DRONE.spd25)}`, `드론 연마 ${EN_DRONE.sp50} — 한 번 ${x(EN_DRONE.mul50)}`] },
      magnet: { name: EN_MAGNET.name, lv: U.magnet, desc: ["겨눈 자리에 자기장을 터뜨립니다.", `일반 몹은 ${EN_MAGNET.bind}초 묶입니다. 사람은 ${EN_MAGNET.pvpBind}초 묶입니다. 보스는 묶지 않습니다.`],
        stats: [["비용", `전력 ${EN_MAGNET.cost}`], ["대기", `${EN_MAGNET.cd}초`], ["사거리", EN_MAGNET.reach], ["범위", `반지름 ${EN_MAGNET.r}`], ["피해", x(EN_MAGNET.mul)]] },
      rail: { name: EN_RAIL.name, lv: U.rail, desc: [`${EN_RAIL.warn}초 예고 뒤 곧게 꿰뚫는 레일포를 쏩니다.`, "벽에 닿으면 그 앞에서 멈춥니다."],
        stats: [["비용", `전력 ${EN_RAIL.cost}`], ["대기", `${EN_RAIL.cd}초`], ["길이", EN_RAIL.len], ["폭", EN_RAIL.w], ["피해", x(EN_RAIL.mul)]],
        train: [`동기화 연마 ${EN_RAIL.sp25} — 폭 +${pct(EN_RAIL.w25)}`, `오버클럭 중 피해 +${pct(EN_RAIL.ocDmg)}`] },
      mech: { name: EN_MECH.name, lv: U.mech, desc: ["강철 수호자가 내려와 가까운 적을 쫓아 칩니다.", `끝날 때 반지름 ${EN_MECH.endR} 폭발.`],
        stats: [["비용", `전력 ${EN_MECH.cost}`], ["대기", `${EN_MECH.cd}초`], ["피해", `${x(EN_MECH.mul)} · ${EN_MECH.gap}초마다(최대 ${EN_MECH.hits}번)`], ["끝 폭발", x(EN_MECH.endMul)], ["지속", `${EN_MECH.dur}초`]] },
      oc: { name: EN_OC.name, lv: U.oc, desc: [`기계 공격 속도 ${EN_OC.spd}배 · 레일포 피해 +${pct(EN_RAIL.ocDmg)}.`,
        `켜진 동안 과열이 초당 +${EN_OC.heat} 오릅니다. 100 이 되면 꺼지고 ${EN_OC.lock}초 동안 다시 켤 수 없습니다.`],
        stats: [["비용", `전력 ${EN_OC.cost}`], ["대기", `${EN_OC.cd}초`], ["지속", `최대 ${EN_OC.dur}초`], ["식기", `초당 −${EN_OC.cool}`]],
        train: [`동기화 연마 ${EN_OC.sp50} — 과열 초당 +${EN_OC.heat50}`] },
      orbit: { name: EN_ORBIT.name, lv: U.orbit, ult: 1, desc: [`겨눈 자리에 궤도 포격 ${EN_ORBIT.n}번 뒤 광선이 내려옵니다.`,
        `시전 순간 설치물 1기마다 마지막 피해 +${pct(EN_ORBIT.per)}(최대 +${pct(EN_ORBIT.perMax)}).`],
        stats: [["비용", `전력 ${EN_ORBIT.cost}`], ["대기", `${EN_ORBIT.cd}초`], ["사거리", EN_ORBIT.reach], ["범위", `반지름 ${EN_ORBIT.r}`], ["피해", `${x(EN_ORBIT.mul)} × ${EN_ORBIT.n} + 마지막 ${x(EN_ORBIT.endMul)}`]] },
    }[q.s] })).concat([   // 패러독스 쌍포 — 구성을 켜면 3 · 4번 칸
      { s: "mark", act: "bSmash", name: EN_MARK.name, lv: ENGINEER.unlock.mark, desc: [`${EN_TWIN.name} 3번 칸.`, `맞은 차례로 ${EN_MARK.n}마리의 그 순간 발밑 좌표를 ${EN_MARK.life}초 기록합니다. 적이 움직여도 좌표는 그대로입니다.`],
        stats: [["비용", `전력 ${EN_MARK.cost}`], ["대기", `${EN_MARK.cd}초`], ["준비", `${EN_MARK.wind}초`], ["사거리", EN_MARK.range], ["피해", x(EN_MARK.mul)]] },
      { s: "blast", act: "bSword", name: EN_BLAST.name, lv: ENGINEER.unlock.blast, desc: [`${EN_TWIN.name} 4번 칸. 기록을 한꺼번에 터뜨립니다.`,
        `적이 기록 자리에서 ${EN_BLAST.stay} 안이면 반지름 ${EN_BLAST.ringR} 고리 — 그 적 ${x(EN_BLAST.still)} · 고리 안 다른 적 ${x(EN_BLAST.ring)}.`,
        `움직였으면 기록 자리에서 적 쪽으로 최대 ${EN_BLAST.arcLen} 전류 ${x(EN_BLAST.arc)}. 기록이 없으면 직선 ${EN_BLAST.range} ${x(EN_BLAST.line)}.`,
        "경로는 누른 순간 정해집니다. 겹치면 대상마다 가장 센 한 번만 맞습니다."],
        stats: [["비용", `전력 ${EN_BLAST.cost}`], ["대기", `${EN_BLAST.cd}초`], ["준비", `${EN_BLAST.wind}초`], ["사거리", EN_BLAST.range], ["폭", EN_BLAST.w]],
        train: [`동기화 연마 ${EN_BLAST.sp25} — 폭 ${EN_BLAST.w25}`, `오버클럭 중 피해 +${pct(EN_BLAST.ocDmg)}`] },
      { s: "swarm", act: "use2", name: EN_SWARM.name, lv: ENGINEER.unlock.swarm, desc: [`${EN_TWIN.name} 2번 칸.`, "가까운 적부터 나눠 노립니다. 보스뿐이면 모두 보스에게 갑니다.",
        "노리던 적이 쓰러지면 둘레의 다른 적을 찾습니다. 둘레에 적이 없으면 쓰지 않습니다."],
        stats: [["비용", `전력 ${EN_SWARM.cost}`], ["대기", `${EN_SWARM.cd}초`], ["미사일", `${EN_SWARM.n}발`], ["피해", `한 발 ${x(EN_SWARM.mul)} (최대 ${x(EN_SWARM.mul * EN_SWARM.n)})`], ["탐색", EN_SWARM.seek]] },
      { s: "hyper", act: "use5", name: EN_HYPER.name, lv: ENGINEER.unlock.hyper, desc: [`${EN_TWIN.name} R 칸.`, "쏘는 동안 움직이지 못하고 마우스 쪽으로 돕니다. 다시 누르면 멈춥니다.",
        `맞을 때마다 경직 ${EN_HYPER.stun}초. 보스는 경직되지 않습니다. 캐릭터도 맞을 때마다 경직됩니다. 광선이 사라지는 동안에도 같은 간격으로 피해를 줍니다.`],
        stats: [["비용", `전력 ${EN_HYPER.cost}`], ["대기", `${EN_HYPER.cd}초`], ["충전", `${EN_HYPER.charge}초`], ["지속", `${EN_HYPER.dur}초`],
          ["피해", `${x(EN_HYPER.mul)} · ${EN_HYPER.gap}초마다(최대 ${EN_HYPER.hits}번 + 사라지는 동안 ${EN_HYPER_FOLD_HITS}번, ${x(EN_HYPER.mul * (EN_HYPER.hits + EN_HYPER_FOLD_HITS))})`], ["사거리", EN_HYPER.len], ["폭", EN_HYPER.w]],
        train: [`오버클럭 중 피해 +${pct(EN_HYPER.ocDmg)}`] },
    ]),
  };
}

function necro() {
  const U = NECRO.unlock;
  return {
    id: "necromancer", name: NECRO_NAME, title: NECRO_TITLE, res: "영혼", trainNames: NC_TRAIN_NAMES,
    rules: [
      `영혼 — 평타 적중 +${NC_SOUL.hit} · 처치에 기여한 일반 몹 +${NC_SOUL.kill} · 보스에게 유효 피해 ${NC_SOUL.bossHits}번마다 +${NC_SOUL.boss}.`,
      `쓰러뜨린 몹 자리에 흔적이 남고 흔적 추출로 그림자 명부에 넣습니다. 명부에 종류 제한은 없습니다 · 등급 1~${NC_ROSTER.grades}.`,
      `등급마다 그림자 공격 +${pct(NC_ROSTER.gradeDmg)}. 그림자는 피해를 받지 않습니다.`,
    ],
    basic: { s: "reap", act: "fire", name: NC_SCYTHE.name, lv: U.reap,
      desc: ["앞쪽 부채꼴을 낫으로 베는 근접 기본 공격입니다.", `한 번에 가까운 ${NC_SCYTHE.max}명까지. 맞히면 영혼 +${NC_SOUL.hit}.`],
      stats: [["피해", x(NC_SCYTHE.mul)], ["공격 간격", `${NC_SCYTHE.gap}초`], ["거리", NC_SCYTHE.reach], ["각도", deg(NC_SCYTHE.arc)]] },
    skills: NC_SLOTS.map((q) => ({ ...q, ...{
      extract: { name: NC_EXTRACT.name, lv: U.extract, desc: ["가장 가까운 흔적을 그림자로 명부에 넣습니다.", "이미 있는 종류면 승급 재추출로 셉니다. 흔적이 없으면 영혼 · 대기를 쓰지 않습니다."],
        stats: [["비용", `영혼 ${NC_EXTRACT.cost}`], ["대기", `${NC_EXTRACT.cd}초`], ["범위", `반지름 ${NC_EXTRACT.r}`], ["승급", `재추출 ${NC_ROSTER.cost.join(" · ")}`]] },
      summon: { name: NC_SUMMON.name, lv: U.summon, desc: [`명부의 그림자를 최대 ${NC_SUMMON.max}기 부릅니다.`, "군단 편성이 있으면 편성한 그림자만, 없으면 등급 높은 순서. 명부 창에서 고르면 그 하나만. 이미 나와 있으면 거두고 새로 부릅니다."],
        stats: [["비용", `영혼 ${NC_SUMMON.cost}`], ["대기", `${NC_SUMMON.cd}초`], ["피해", `${x(NC_SUMMON.mul)} · ${NC_SUMMON.gap}초마다`], ["지속", `${NC_SUMMON.dur}초`]] },
      swap: { name: NC_SWAP.name, lv: U.swap, desc: ["포인터에 가장 가까운 내 그림자와 자리를 바꿉니다.", "피해는 없습니다."],
        stats: [["비용", `영혼 ${NC_SWAP.cost}`], ["대기", `${NC_SWAP.cd}초`], ["거리", NC_SWAP.reach]] },
      domain: { name: NC_DOMAIN.name, lv: U.domain, desc: ["나를 따라다니는 영역을 펼칩니다.", `안의 그림자 피해 +${pct(NC_DOMAIN.dmg)} · 걷는 빠르기 +${pct(NC_DOMAIN.spd)}.`],
        stats: [["비용", `영혼 ${NC_DOMAIN.cost}`], ["대기", `${NC_DOMAIN.cd}초`], ["범위", `반지름 ${NC_DOMAIN.r}`], ["지속", `${NC_DOMAIN.dur}초`]],
        train: [`군주 연마 ${NC_DOMAIN.sp25} — ${NC_DOMAIN.dur25}초`, `군주 연마 ${NC_DOMAIN.sp50} — 피해 +${pct(NC_DOMAIN.dmg50)}`] },
      march: { name: NC_MARCH.name, lv: U.march, desc: ["겨눈 자리에서 가장 가까운 적을 모든 그림자가 차례로 칩니다.", "그 뒤 그림자는 그 적을 먼저 노립니다."],
        stats: [["비용", `영혼 ${NC_MARCH.cost}`], ["대기", `${NC_MARCH.cd}초`], ["거리", NC_MARCH.reach], ["피해", `그림자마다 ${x(NC_MARCH.mul)}`]],
        train: [`지휘 연마 ${NC_MARCH.sp50} — 그림자마다 ${x(NC_MARCH.mul50)}`] },
      burn: { name: NC_BURN.name, lv: U.burn, desc: ["나와 있는 그림자를 모두 겨눈 자리로 돌진시켜 터뜨립니다.", `명부는 그대로이고 쓴 종류는 ${NC_BURN.lock}초 동안 부르지 못합니다.`],
        stats: [["비용", `영혼 ${NC_BURN.cost}`], ["대기", `${NC_BURN.cd}초`], ["거리", NC_BURN.reach], ["범위", `반지름 ${NC_BURN.r}`], ["피해", `그림자마다 ${x(NC_BURN.mul)}(최대 ${x(NC_BURN.mul * NC_SUMMON.max)})`]] },
      legion: { name: NC_LEGION.name, lv: U.legion, ult: 1, desc: [`겨눈 자리에 군세 파동 ${NC_LEGION.waves}번 뒤 검은 가시와 마지막 폭발.`, `영원의 명령이면 마지막 폭발 ${x(NC_LEGION.endMul150)}.`],
        stats: [["비용", `영혼 ${NC_LEGION.cost}`], ["대기", `${NC_LEGION.cd}초`], ["거리", NC_LEGION.reach], ["범위", `반지름 ${NC_LEGION.r}`], ["피해", `${x(NC_LEGION.mul)} × ${NC_LEGION.waves} + 마지막 ${x(NC_LEGION.endMul)}`]] },
    }[q.s] })),
  };
}

function wyvern() {
  const U = WYVERN.unlock, B = WY_BLOOD, CT = WY_CONTRACT, RO = WY_ROAR, DV = WY_DIVE, SC = WY_SCALE, SK = WY_SKY, AW = WY_AWAKE, UL = WY_ULT, AS = WY_ASSAULT, AR = WY_ARCADION;
  const [h1, h2] = AR.hits;
  return {
    id: "wyvern", name: WYVERN_NAME, title: WYVERN_TITLE, res: "용혈", trainNames: WY_TRAIN_NAMES,
    rules: [
      `용혈 최대 ${WYVERN.blood} · 처음 ${WYVERN.bloodStart}. 용조격 적중 +${B.claw} · 용염 포효 적중 +${B.roar} · 와이번 공격 적중 +${B.wyvern}.`,
      `용혈 연마 ${B.sp25} — 얻는 용혈 +${pct(B.gain25)}. 쓰러지면 용혈이 0 이 됩니다.`,
      `직업 레벨 ${WY_COST_CUT.steps[0]}부터 ${WY_COST_CUT.steps.length}단계로 스킬 용혈 소모가 줄어듭니다(단계당 ${pct(WY_COST_CUT.max / WY_COST_CUT.steps.length)} · 최대 ${pct(WY_COST_CUT.max)}). 아래 비용은 줄기 전 값입니다. 역린 해방 중에는 스킬이 용혈을 쓰지 않습니다.`,
      `연마 합계 ${WYVERN.tint.line} — 붉은 비늘 · ${WYVERN.tint.wing} — 역린 해방 날개 잔상 · ${WYVERN.sync} — 진룡 동조.`,
      "무기를 들 수 없습니다. 와이번은 피해를 받지 않습니다.",
    ],
    basic: { s: "claw", act: "fire", name: WY_CLAW.name, lv: U.claw,
      desc: ["앞쪽 부채꼴을 발톱 기운으로 베는 근접 기본 공격입니다.", `한 번에 가까운 ${WY_CLAW.max}명까지. 맞히면 용혈 +${B.claw}.`],
      stats: [["피해", x(WY_CLAW.mul)], ["공격 간격", `${WY_CLAW.gap}초`], ["거리", WY_CLAW.reach], ["각도", deg(WY_CLAW.arc)]] },
    skills: WY_SLOTS.map((q) => ({ ...q, ...{
      contract: { name: CT.name, lv: U.contract, desc: ["와이번을 불러 내 뒤를 따라다니게 합니다.", `${CT.gap}초마다 가까운 적에게 화염탄을 쏩니다. 대기는 와이번이 떠난 뒤부터 셉니다.`],
        stats: [["비용", `용혈 ${CT.cost}`], ["대기", `${CT.cd}초`], ["지속", `${CT.dur}초`], ["피해", `${x(CT.mul)} · ${CT.gap}초마다`], ["찾는 거리", CT.seek]],
        train: [`조련 연마 ${CT.sp25} — 화염탄 ${x(CT.mul25)}`, `조련 연마 ${CT.sp50} — 지속 ${CT.dur50}초`] },
      roar: { name: RO.name, lv: U.roar, desc: ["포탈에서 용의 머리가 나와 앞으로 불을 뿜습니다.", `화염 ${RO.n}번. 와이번이 있으면 짧은 두 번째 갈래 ${x(RO.sub.mul)}. 역린 해방 중 폭 +${pct(RO.awakeArc)}.`],
        stats: [["비용", `용혈 ${RO.cost}`], ["대기", `${RO.cd}초`], ["거리", RO.reach], ["각도", deg(RO.arc)], ["피해", `${x(RO.mul)} × ${RO.n}`]] },
      dive: { name: DV.name, lv: U.dive, desc: ["하늘로 올라 겨눈 자리에 내리꽂힙니다.", `와이번이 있으면 함께 내려와 ${x(DV.mulJoint)}. 처음 ${DV.inv}초는 피해를 받지 않습니다.`],
        stats: [["비용", `용혈 ${DV.cost}`], ["대기", `${DV.cd}초`], ["거리", DV.reach], ["범위", `반지름 ${DV.r}`], ["피해", x(DV.mul)]],
        train: [`천공 연마 ${DV.sp25} — 범위 +${pct(DV.r25)}`, `천공 연마 ${DV.sp50} — 끝에 날개 폭풍 ${x(DV.stormMul)}`, `역린 해방 중 — 추가 폭발 ${x(DV.extraMul)}`] },
      scale: { name: SC.name, lv: U.scale, desc: [`${SC.dur}초 동안 받는 몹 피해를 ${pct(SC.cut)} 줄입니다.`, `맞으면 때린 몹에게 화염 가시로 반격합니다(최대 ${SC.counters}번).`],
        stats: [["비용", `용혈 ${SC.cost}`], ["대기", `${SC.cd}초`], ["반격", x(SC.mul)], ["반격 거리", SC.reach]] },
      sky: { name: SK.name, lv: U.sky, desc: ["겨눈 영역에 화염을 떨어뜨립니다.", `떨어질 때마다 영역 안 가장 가까운 적을 쫓습니다. 역린 해방 중 ${SK.nAwake}번.`],
        stats: [["비용", `용혈 ${SK.cost}`], ["대기", `${SK.cd}초`], ["거리", SK.reach], ["영역", `반지름 ${SK.r}`], ["피해", `${x(SK.mul)} × ${SK.n}`]] },
      awake: { name: AW.name, lv: U.awake, desc: [`곁의 와이번을 몸에 흡수하고 용혈 없이 ${AW.dur}초 동안 반룡이 됩니다. 와이번을 소환해 둬야 쓸 수 있습니다.`, `기술 피해 +${pct(AW.dmg)} · 걷는 빠르기 +${pct(AW.spd)}. 진룡 동조면 와이번 공격 +${pct(AW.syncWyvern)}.`],
        stats: [["비용", "용혈 0"], ["대기", `${AW.cd}초`], ["지속", `${AW.dur}초`]],
        train: [`용혈 연마 ${AW.sp50} — 지속 ${AW.dur50}초`] },
      ult: { name: UL.name, lv: U.ult, ult: 1, desc: ["하늘로 솟아 겨눈 자리에 용성으로 떨어집니다.", `첫 충돌 · 화염 폭발 ${UL.n}번 · 마지막 충돌. 역린 해방 중 ${x(UL.awakeK)}.`],
        stats: [["비용", "용혈 0"], ["대기", `${UL.cd}초`], ["거리", UL.reach], ["범위", `반지름 ${UL.r}`], ["피해", `${x(UL.firstMul)} + ${x(UL.bMul)} × ${UL.n} + ${x(UL.lastMul)}`]],
        train: [`진룡 동조 — 끝에 화염 균열 ${x(UL.crackMul)}`] },
      assault: { name: AS.name, lv: U.assault, desc: [`겨눈 쪽으로 ${AS.len} 돌진하며 둘레를 ${AS.n}번 벱니다.`, "벽 앞에서 멈춥니다.", `역린 해방 중에는 ${AS.awake.gap}초 뒤 한 번 더 쓸 수 있습니다. 두 번째 기회는 ${AS.awake.keep}초 동안 남고, 두 번 쓰면 대기 ${AS.awake.cd}초입니다.`],
        stats: [["비용", `용혈 ${AS.cost}`], ["대기", `${AS.cd}초`], ["범위", `반지름 ${AS.r}`], ["피해", `${x(AS.mul)} × ${AS.n}`]] },
      arcadion: { name: AR.name, lv: U.arcadion, desc: ["손에 든 용의 대검 아르카디온으로 두 번 돌진해 벱니다.", "아르카디온을 들고 있어야 씁니다."],
        stats: [["비용", `용혈 ${AR.cost}`], ["대기", `${AR.cd}초`], ["범위", `반지름 ${h1.r} · ${h2.r}`], ["피해", `${x(h1.mul)} + ${x(h2.mul)}`]] },
    }[q.s] })),
  };
}

function illusion() {
  const U = ILLUSION.unlock, T = IL_TRICK, R = IL_RAIN;
  return {
    id: "illusionist", name: ILLUSION_NAME, title: ILLUSION_TITLE, res: "트릭", trainNames: IL_TRAIN_NAMES,
    rules: [
      `트릭 최대 ${T.max}. 절단 카드 적중 +${T.basic} · 다른 이름의 공격 스킬을 ${T.window}초 안에 이어 맞히면 +${T.chain}(같은 스킬 반복은 없음).`,
      `트릭 ${T.cost}개 이상에서 공격 스킬을 쓰면 ${T.cost}개를 쓰고 첫 적중 대상에게 잔상 한 번 — 그 스킬 첫 타격의 ${pct(T.ghost)}(트릭 연마 ${T.sp50} — ${pct(T.ghost50)}).`,
      `${T.window}초 동안 유효 공격이 없으면 연계 기록이 지워집니다(트릭 연마 ${T.sp25} — ${T.window25}초). 잔상은 트릭을 만들지 않습니다.`,
      `연마 합계 ${ILLUSION.encore} — 끝없는 앙코르: 미러 하우스 안 잔상이 ${pct(IL_MIRROR.encore)} 커지고 최후의 셔플 끝에 거울 파쇄 ${x(IL_FINAL.encoreMul)}.`,
    ],
    basic: { s: "card", act: "fire", name: IL_CARD.name, lv: U.card,
      desc: ["날카로운 카드를 던지는 기본 공격입니다.", `맞히면 트릭 +${T.basic}.`],
      stats: [["피해", x(IL_CARD.mul)], ["공격 간격", `${IL_CARD.gap}초`], ["사거리", IL_CARD.range], ["폭", IL_CARD.w]] },
    skills: IL_SLOTS.map((q) => ({ ...q, ...{
      shuffle: { name: IL_SHUFFLE.name, lv: U.shuffle, desc: ["겨눈 자리로 카드를 차례로 던지고 마지막에 터뜨립니다.", "폭발 반지름과 판정 범위가 같습니다."],
        stats: [["대기", `${IL_SHUFFLE.cd}초`], ["사거리", IL_SHUFFLE.reach], ["범위", `반지름 ${IL_SHUFFLE.r}`], ["피해", `${x(IL_SHUFFLE.mul)} × ${IL_SHUFFLE.n} + 폭발 ${x(IL_SHUFFLE.endMul)}`]],
        train: [`카드 연마 ${IL_SHUFFLE.sp25} — 카드 +${IL_SHUFFLE.add25}장`] },
      slash: { name: IL_SLASH.name, lv: U.slash, desc: ["카드를 두른 채 두 번 돌진하며 벱니다.", `대기 없이 ${IL_SLASH.uses}번까지 이어서 쓸 수 있습니다. 쓴 뒤 ${IL_SLASH.chain}초 안에 다시 누르세요.`, "벽 앞에서 멈춥니다."],
        stats: [["연속", `${IL_SLASH.uses}번`], ["대기", `${IL_SLASH.cd}초 (마지막 뒤)`], ["돌진", IL_SLASH.len], ["폭", IL_SLASH.w], ["피해", `${x(IL_SLASH.mul)} × 2`]] },
      prison: { name: IL_PRISON.name, lv: U.prison, desc: ["카드 상자로 가두고 네 번 친 뒤 접히며 터집니다.", `일반 몹은 묶고 보스는 둔화만 · 사람은 최대 ${IL_PRISON.pvpBind}초.`],
        stats: [["대기", `${IL_PRISON.cd}초`], ["사거리", IL_PRISON.reach], ["범위", `반지름 ${IL_PRISON.r}`], ["피해", `${x(IL_PRISON.mul)} × 4 + 최종 ${x(IL_PRISON.endMul)}`]] },
      blink: { name: IL_BLINK.name, lv: U.blink, desc: ["겨눈 쪽으로 순간이동하고 원래 자리의 카드 분신이 터집니다.", "도착 자리가 막혔으면 가장 가까운 자리로. 자리가 없으면 쓰지 않습니다."],
        stats: [["대기", `${IL_BLINK.cd}초`], ["이동", IL_BLINK.len], ["폭발", `반지름 ${IL_BLINK.r}`], ["피해", x(IL_BLINK.mul)]],
        train: [`공간 연마 ${IL_BLINK.sp25} — 이동 ${IL_BLINK.len25}`, `공간 연마 ${IL_BLINK.sp50} — 폭발 반지름 ${IL_BLINK.r50}`] },
      rain: { name: R.name, lv: U.rain, desc: [`주변 범위 안의 적들에게 추적 카드 ${R.n}장을 고르게 나눠 쏩니다.`, `같은 대상에게 두 번째부터 맞는 카드는 ${pct(R.add)} 피해를 줍니다.`, `이동하면서 쓸 수 있으며, 맞히면 트릭 +${R.trick} (한 대상에 ${R.many}장 이상이면 +${R.trickMany}).`],
        stats: [["대기", `${R.cd}초`], ["범위", `반지름 ${R.r}`], ["카드 수", `${R.n}장`], ["피해", `${x(R.mul)} + 추가 타 ${x(R.mul * R.add)}`], ["트릭", `+${R.trick} (단일 ${R.many}장 이상 +${R.trickMany})`]],
        train: [`카드 연마 ${R.sp30} — 카드 ${R.n30}장`, `트릭 연마 ${R.sp50} — 트릭 ${R.cost}개 소모 시 카드 +${R.plus}장 · 추가 타 ${pct(R.add50)}`] },
      fist: { name: IL_FIST.name, lv: U.fist, desc: ["카드 다발을 큰 주먹으로 뭉쳐 앞으로 내지릅니다.", "곧은 띠 안을 모두 칩니다."],
        stats: [["대기", `${IL_FIST.cd}초`], ["거리", IL_FIST.len], ["폭", IL_FIST.w], ["피해", x(IL_FIST.mul)]],
        train: [`카드 연마 ${IL_FIST.sp50} — ${x(IL_FIST.mul50)}`] },
      mirror: { name: IL_MIRROR.name, lv: U.mirror, desc: ["쓴 자리에 거울 집을 세웁니다.", `안에서 쓴 공격 스킬은 첫 적중 대상에게 ${pct(IL_MIRROR.ghost)} 잔상을 한 번 더 줍니다.`],
        stats: [["대기", `${IL_MIRROR.cd}초`], ["범위", `반지름 ${IL_MIRROR.r}`], ["지속", `${IL_MIRROR.dur}초`], ["트릭", "0"]] },
      final: { name: IL_FINAL.name, lv: U.final, ult: 1, desc: [`카드 ${IL_FINAL.n}장이 원으로 서서 연달아 치고 큰 거울이 부서집니다.`, `트릭을 모두 씁니다. ${T.max}개면 최종 +${pct(IL_FINAL.full)}.`],
        stats: [["대기", `${IL_FINAL.cd}초`], ["사거리", IL_FINAL.reach], ["범위", `반지름 ${IL_FINAL.r}`], ["피해", `${x(IL_FINAL.mul)} × ${IL_FINAL.n} + 최종 ${x(IL_FINAL.endMul)}`]] },
    }[q.s] })),
  };
}

/* Leviathan 007(11월 30일 — 연습장에만). 피해는 기획서 % 그대로(기본 공격 1타 = 100%), 거리는 게임 거리 */
function leviathan() {
  const P = (m) => `${Math.round((m / LV_BASE_MUL) * 100)}%`;
  const detail = (D, desc, range, extra = []) => ({ name: D.name, desc: [desc],
    stats: [["대기", D.cd + "초"], ["범위", range], ["타격 시각", D.hits.map(p => p.at.toFixed(2) + "초").join(" · ")],
      ["피해", D.hits.map(p => P(p.mul)).join(" · ")], ...extra] });
  const line = D => D.len + " × " + D.w;
  const radius = D => "반지름 " + D.r;
  const pc = (v) => Math.round(v * 100) + "%";
  return {
    id: "leviathan", name: LEVIATHAN_NAME, title: LEVIATHAN_TITLE, res: "수압", trainNames: LV_TRAIN_NAMES,
    rules: [
      `수압은 평타가 맞으면 ${LV_PRESSURE.hit}, 초당 ${LV_PRESSURE.regen}, 일반 몬스터를 잡으면 ${LV_PRESSURE.kill} 찹니다. 최대치는 직업 레벨에 따라 ${LV_PRESSURE.base}에서 ${LV_PRESSURE.base + LV_PRESSURE.per * Math.floor(LV_PRESSURE.maxLv / LV_PRESSURE.step)}까지 늘어납니다.`,
      `쓰기 직전 수압이 최대치의 ${pressTiers()}입니다. 수압이 0이면 스킬을 쓸 수 없습니다.`,
      `${LV_PRESSURE.flood.win}초 안에 수압을 ${LV_PRESSURE.flood.need} 이상 쓰면 ${LV_PRESSURE.flood.name}: ${LV_PRESSURE.flood.dur}초 동안 자연 회복이 멈추고 이동 속도가 ${LV_PRESSURE.flood.slow * 100}% 느려집니다.`,
      `슬로우는 피해가 들어간 몬스터와 결투 상대의 이동 속도를 ${LV_SLOW.dur}초 동안 줄입니다. 보스에게는 슬로우와 군중 제어가 걸리지 않습니다.`,
      "지점 스킬은 쓸 때 자리가 정해집니다. 타격 순간 범위 안에 있는 적이 맞습니다.",
      "무기를 들 수 없습니다.",
      `직업 레벨은 몬스터를 잡으면 오릅니다(최대 ${LV_JOB.maxLv}). 연마는 그 갈래 스킬이 맞으면 시전마다 오릅니다(각 최대 ${LV_JOB.train.max}). 허수아비는 연마를 주지 않습니다.`,
      `${LV_TRAIN_NAMES[0]} — 평타 · ${LV_CHASE.name} · ${LV_TAIL.name} · ${LV_DIVE.name}. ${LV_TRAIN_NAMES[1]} — ${LV_CALL.name} · ${LV_GEYSER.name} · ${LV_TIDE.name} · ${LV_JUDGE.name}. ${LV_TRAIN_NAMES[2]} — ${LV_BREACH.name} · ${LV_AVATAR.name} · ${LV_HUNT.name} · ${LV_DESCENT.name}.`,
      "스킬은 직업 레벨과 연마로 열립니다. 큰 기술은 그 갈래 연마도 필요합니다.",
    ],
    basic: { s: "fire", act: "fire", name: LV_SLASH.name, lv: 1,
      desc: ["세 타격 모두 자신을 중심으로 원형 범위에 피해를 줍니다.", `${LV_SLASH.reset}초 넘게 끊기면 1타로 돌아갑니다.`],
      stats: [["피해", LV_SLASH.hits.map(p => P(p.mul)).join(" → ")], ["공격 간격", `${LV_SLASH.gap.toFixed(2)}초`], ["반지름", LV_SLASH.r]] },
    skills: LV_SLOTS.map((q) => ({ ...q, lv: LV_UNLOCK[q.s].lv, ...{
      chase: detail(LV_CHASE, "꼬리를 내려쳐 맞은 적을 밀어냅니다.", line(LV_CHASE),
        [["밀기", LV_CHASE.kb]]),
      tail: detail(LV_TAIL, "발밑이 갈라지며 적을 끌어당긴 후 폭발합니다.", radius(LV_TAIL)),
      call: detail(LV_CALL, "소용돌이가 도는 동안 적을 가운데로 계속 끌어당깁니다. 가운데에 가까울수록 세게 당깁니다.", radius(LV_CALL), [["사거리", LV_CALL.reach]]),
      breach: { name: LV_BREACH.name, desc: [`${LV_BREACH.hit}초 뒤 한 번 맞히고 맞은 적을 바깥으로 밀쳐냅니다.`], stats: [["대기", `${LV_BREACH.cd}초`], ["사거리", LV_BREACH.reach], ["범위", `반지름 ${LV_BREACH.r}`], ["피해", P(LV_BREACH.mul)]] },
      avatar: { name: LV_AVATAR.name, desc: ["한 덩어리로 퍼지는 해일이 가까운 곳부터 덮칩니다. 대상마다 한 번 맞습니다.", "해일이 나아가는 쪽으로 적을 계속 밀어내고 맞은 적은 기절합니다."],
        stats: [["대기", LV_AVATAR.cd + "초"], ["범위", `거리 ${LV_AVATAR.len} · 최대 폭 ${LV_AVATAR.w}`], ["피해", P(LV_AVATAR.hits[0].mul)], ["기절", LV_AVATAR.surf.stun + "초"]] },
      dive: detail(LV_DIVE, "겨눈 지점으로 잠수해 물기둥으로 솟구칩니다. 몸이 다시 보이기 전까지 피해를 받지 않습니다.", radius(LV_DIVE),
        [["거리", LV_DIVE.reach], ["무적", "0 ~ " + LV_DIVE.dodge[1] + "초"]]),
      hunt: { ...detail(LV_HUNT, "전조 해일이 밀려오고 심연의 눈이 열리면 거대한 본체가 내려칩니다. 맞은 적은 공포에 빠져 스킬을 쓰지 못합니다.", line(LV_HUNT), [["공포", LV_HUNT.fear + "초"]]), ult: 1 },
      geyser: detail(LV_GEYSER, "지정 지점에서 점점 넓은 물기둥이 연쇄 폭발합니다.", LV_GEYSER.hits.map(p => p.r).join(" → "), [["사거리", LV_GEYSER.reach]]),
      tide: detail(LV_TIDE, "압축된 심해 수류가 긴 직선의 모든 적을 한 번에 관통합니다.", line(LV_TIDE)),
      judge: detail(LV_JUDGE, `앞쪽 여기저기에 물기둥 ${LV_JUDGE.n}개가 차례로 솟아 맞은 적을 띄웁니다. 대상마다 한 번 맞습니다.`, `물기둥 ${LV_JUDGE.n}개 · 반지름 ${LV_JUDGE.r}`,
        [["띄움", LV_JUDGE.air + "초"]]),
      drake: { ...detail(LV_DESCENT, "레비아탄이 나선으로 솟아오른 뒤 내리꽂힙니다. 스킬이 마우스를 따라가면 포인터 자리, 아니면 서 있는 자리입니다. 맞은 적을 띄우고 바깥으로 밀어냅니다.", radius(LV_DESCENT),
        [["사거리", LV_DESCENT.reach], ["띄움", LV_DESCENT.air + "초"], ["밀기", LV_DESCENT.shove]]), ult: 1 },
    }[q.s] })).map((k) => ({ ...k, stats: [["수압", String(LV_PRESSURE.cost[k.s] || 0)], ...k.stats, ...(LV_SLOW[k.s] ? [["슬로우", k.s === "drake" ? `${pc(LV_SLOW.drake)} · 가운데 ${pc(LV_SLOW.drakeCore)}` : pc(LV_SLOW[k.s])]] : [])] })),
  };
}

/* Kitsune 009(12월 15일 사용자 「키츠네 스킬 설명창 만들자」) — 레비아탄 창과 같은 꼴. 피해는 명세서 % 그대로(100% = 기준 피해 × 2.0).
   현신 값(aw)은 「현신 중」 한 줄로 붙인다. 숫자는 모두 kitsuneData.js 상수에서 */
function kitsune() {
  const P = (m) => `${Math.round((m / KS_BASE_MUL) * 100)}%`, pc = (v) => `${Math.round(v * 1000) / 10}%`;
  const T = KS_TRAIN_NAMES, of = (i) => Object.keys(KS_TRAIN_OF).filter((k) => KS_TRAIN_OF[k] === i)
    .map((k) => (k === "claw" ? "평타" : { crescent: KS_CRESCENT, thread: KS_THREAD, drop: KS_DROP, spin: KS_SPIN, counter: KS_COUNTER, moon: KS_MOON, awaken: KS_AWAKEN, jaw: KS_JAW, gate: KS_GATE, ult: KS_ULT }[k].name)).join(" · ");
  const F = KS_TRAIN_FX, cut = KS_FOX.cut;
  const aw = (t) => `현신 중 — ${t}`;
  const D = {
    crescent: { desc: [`참격 ${KS_CRESCENT.n.length}줄을 부채꼴로 날립니다. 요력을 쓰지 않고 맞히면 요력 +${KS_FOX.gain.crescent}.`, aw(`참격 ${KS_CRESCENT.aw.n.length}줄 · 길이 ${KS_CRESCENT.aw.len}`)],
      stats: [["범위", `${KS_CRESCENT.len} × ${KS_CRESCENT.w}`], ["피해", `${P(KS_CRESCENT.mul)} × ${KS_CRESCENT.n.length}줄`]] },
    thread: { desc: ["겨눈 자리에 실을 걸어 둘레를 묶은 뒤 한 번에 끊습니다. 가운데일수록 피해가 큽니다.", aw(`반지름 ${KS_THREAD.aw.r} · 두 번 끊음`)],
      stats: [["사거리", KS_THREAD.reach], ["범위", `반지름 ${KS_THREAD.r} · 가운데 ${KS_THREAD.core}`], ["피해", `${P(KS_THREAD.cuts[0].max)} → 둘레 ${P(KS_THREAD.cuts[0].min)}`]] },
    drop: { desc: ["겨눈 자리로 낮게 뛰어 내리찍고 땅이 갈라집니다.", aw(`반지름 ${KS_DROP.aw.r} · 착지 ${P(KS_DROP.aw.mul)} · 균열 ${KS_DROP.aw.crack.n.length}줄`)],
      stats: [["사거리", KS_DROP.reach], ["착지", `반지름 ${KS_DROP.r} · ${P(KS_DROP.mul)}`], ["균열", `${KS_DROP.crack.n.length}줄 · ${KS_DROP.crack.len} × ${KS_DROP.crack.w} · ${P(KS_DROP.crack.mul)}`]] },
    spin: { desc: [`${KS_SPIN.dur}초 동안 둘레를 할퀴고 마지막에 크게 벱니다.`, aw(`반지름 ${KS_SPIN.aw.r} · ${KS_SPIN.aw.n}번 · 마지막 ${P(KS_SPIN.aw.fin.mul)}`)],
      stats: [["범위", `반지름 ${KS_SPIN.r}`], ["피해", `${P(KS_SPIN.mul)} × ${KS_SPIN.n} + 마지막 ${P(KS_SPIN.fin.mul)}`]] },
    counter: { desc: [`${KS_COUNTER.win}초 동안 받아칠 자세를 잡습니다. 막지 못하면 앞을 벱니다.`, `공격을 받아 내면 상대 뒤로 돌아가 벱니다(요력 +${KS_COUNTER.ok.fox}).`, aw(`자세 ${KS_COUNTER.aw.win}초 · 앞발 ${P(KS_COUNTER.aw.paw.mul)} 추가`)],
      stats: [["베기", `반지름 ${KS_COUNTER.slash.r} · ${KS_COUNTER.slash.arc}° · ${P(KS_COUNTER.slash.mul)}`], ["받아친 뒤", `${P(KS_COUNTER.ok.mul)} · 거리 ${KS_COUNTER.ok.far}`]] },
    moon: { desc: [`앞으로 달려가며 벱니다. ${KS_MOON.keep}초 안에 다시 누르면 처음 자리로 돌아오며 한 번 더 벱니다.`, aw(`갈 때 ${P(KS_MOON.aw.go.mul)} · 올 때 ${P(KS_MOON.aw.back.mul)}`)],
      stats: [["거리", `${KS_MOON.go.len} × ${KS_MOON.go.w}`], ["피해", `갈 때 ${P(KS_MOON.go.mul)} · 올 때 ${P(KS_MOON.back.mul)}`]] },
    awaken: { ult: 1, desc: [`요력 ${KS_AWAKEN.cost}를 모두 써서 ${KS_AWAKEN.dur}초 동안 아홉 꼬리 여우로 변합니다.`, `현신 중 공격 +${pc(KS_AWAKEN.atk)} · 이동 +${pc(KS_AWAKEN.spd)} · 다른 스킬 대기 ×${KS_AWAKEN.cdMul} · 평타 ${KS_CLAW.awake.length}연격.`, `끝난 뒤 ${KS_FOX.after.dur}초 동안 요력 획득 ×${KS_FOX.after.mul}.`],
      stats: [["시전", `${KS_AWAKEN.cast}초`]] },
    jaw: { desc: ["겨눈 자리를 불꽃 여우 머리가 물어뜯고 터집니다.", aw(`${KS_JAW.aw.bites.length}번 물기 · 반지름 ${KS_JAW.aw.r}`)],
      stats: [["사거리", KS_JAW.reach], ["범위", `반지름 ${KS_JAW.r}`], ["피해", `물기 ${P(KS_JAW.bites[0].mul)} + 폭발 ${P(KS_JAW.boom.mul)}`]] },
    gate: { desc: [`앞쪽에 문 ${KS_GATE.at.length}개를 세우고 차례로 엽니다. 마지막 문이 크게 터집니다.`, `문을 세울 거리가 ${KS_GATE.min}보다 좁으면 쓸 수 없습니다.`, aw(`길이 ${KS_GATE.aw.len} · 폭 ${KS_GATE.aw.w} · 마지막 ${P(KS_GATE.aw.last.mul)}`)],
      stats: [["범위", `${KS_GATE.len} × ${KS_GATE.w}`], ["피해", `${P(KS_GATE.mul)} × ${KS_GATE.open.length} + 마지막 ${P(KS_GATE.last.mul)}`]] },
    ult: { ult: 1, desc: ["주위가 어두워지고 푸른 달빛이 연달아 터진 뒤 큰 폭발이 일어납니다. 폭발 전까지 몬스터가 느려집니다.", aw(`반지름 ${KS_ULT.aw.r} · 폭발 ${P(KS_ULT.aw.boom.mul)}`)],
      stats: [["범위", `반지름 ${KS_ULT.r}`], ["피해", `${P(KS_ULT.mul)} × ${KS_ULT.bursts.length} + 폭발 ${P(KS_ULT.boom.mul)}`], ["둔화", pc(KS_ULT.slow)]] },
  };
  const SK = { crescent: KS_CRESCENT, thread: KS_THREAD, drop: KS_DROP, spin: KS_SPIN, counter: KS_COUNTER, moon: KS_MOON, awaken: KS_AWAKEN, jaw: KS_JAW, gate: KS_GATE, ult: KS_ULT };
  return {
    id: "kitsune", name: KITSUNE_NAME, title: KITSUNE_TITLE, res: "요력", trainNames: T,
    rules: [
      `요력은 0에서 시작하고 저절로 차지 않습니다. 평타 · 귀화참 적중 · 요인 폭발 · 몬스터 처치로 찹니다(최대 ${KS_FOX.max}).`,
      `요력 ${KS_FOX.tiers.filter((q) => q.at > 0).reverse().map((q) => `${q.at}이면 꼬리 ${q.tails}${q.spd ? ` · 이동 +${pc(q.spd)}` : ""}${q.atk ? ` · 공격 +${pc(q.atk)}` : ""}`).join(", ")}.`,
      `직업 레벨 ${cut.step}마다 스킬 요력 소모가 ${pc(cut.per)}씩 줄어듭니다(최대 ${pc(cut.max)}). 구미현신은 줄지 않습니다.`,
      `요인 — 스킬이 맞으면 대상에 쌓입니다(최대 ${KS_MARK.max} · ${KS_MARK.life}초). ${KS_MARK.max}중첩이면 마지막 적중에서 폭발합니다(중첩당 ${P(KS_MARK.per)} · 같은 대상 ${KS_MARK.gap}초 간격).`,
      `배후 타격 — 상대 등 뒤에서 친 평타와 살기 계열 근접 베기는 피해 +${pc(KS_BACK.bonus)}.`,
      `직업 레벨은 몬스터를 잡으면 오릅니다(최대 ${KS_JOB.maxLv}). 연마는 그 갈래 스킬이 맞으면 시전마다 오릅니다(각 최대 ${KS_JOB.train.max}). 허수아비는 연마를 주지 않습니다.`,
      `${T[0]} — ${of(0)}. ${T[1]} — ${of(1)}. ${T[2]} — ${of(2)}.`,
      `연마 효과 — ${T[0]} 레벨마다 피해 +${pc(F.fire)} · 요인 폭발 +${pc(F.burst)}. ${T[1]} 레벨마다 피해 +${pc(F.kill)} · 배후 보너스 +${pc(F.back)}. ${T[2]} 레벨마다 천호아 · 청월종언 피해 +${pc(F.sky)} · 요력 획득 +${pc(F.fox)} · 현신 +${F.awake}초.`,
      "무기를 들 수 없습니다.",
    ],
    basic: { s: "fire", act: "fire", name: KS_CLAW.name, lv: 1,
      desc: [`${KS_CLAW.hits.length}타 연속 할퀴기입니다. ${KS_CLAW.reset}초 넘게 끊기면 1타로 돌아갑니다.`, `현신 중에는 ${KS_CLAW.awake.length}타(${KS_CLAW.awake.map((q) => P(q.mul)).join(" → ")}).`],
      stats: [["피해", KS_CLAW.hits.map((q) => P(q.mul)).join(" → ")], ["요력", KS_CLAW.hits.map((q) => `+${q.fox}`).join(" · ")], ["반지름", KS_CLAW.hits.map((q) => q.r).join(" · ")]] },
    skills: KS_SLOTS.map((q) => {
      const S = SK[q.s], d = D[q.s];
      return { ...q, name: S.name, lv: S.lv, ult: d.ult, desc: d.desc, stats: [["요력", String(S.cost)], ["대기", `${S.cd}초`], ...d.stats] };
    }),
  };
}

/* 레비아탄(12월 7일) · 012 · 013 · 014(12월 31일) 잠금 — 직업 레벨에 연마 조건이 붙어 카드마다 lock · lvText 를 직접 싣는다. J = { lv, tr } */
export const withLvLocks = (info, J) => ({ ...info, skills: info.skills.map((q) => {
  const mine = HJ_UNLOCK[info.id], lock = mine ? hjLock(info.id, J, q.s) : lvLock(J, q.s), need = mine ? hjNeed(info.id, q.s) : lvUnlockText(q.s);
  return { ...q, lock: !!lock, lvText: lock ? `${need}에 열림` : need };
}) });


/* 010 · 011 무희(12월 19일 실제 게임과 함께) — 키츠네 창과 같은 꼴. 피해는 기획서 % 그대로(100% = 기준 피해 × 2.0). 연마는 아직 없다.
   숫자는 모두 dancerData.js 상수에서. 설명 문장은 그 파일 주석을 짧게 옮긴 것 */
const dP = (m) => `${Math.round((m / DC_BASE_MUL) * 1000) / 10}%`;
const dcRules = (extra) => [...extra, `직업 레벨은 아직 오르지 않습니다(최대 ${DC_JOB.maxLv}). 연마도 아직 없습니다.`, `일반 몬스터 빙결은 최대 ${pct(DC_FREEZE.max)} 확률 · 풀린 뒤 ${DC_FREEZE.immune}초 면역입니다.`, "무기를 들 수 없습니다."];
const dcCards = (SL, SK, D) => SL.map((q) => { const S = SK[q.s], d = D[q.s] || { desc: [], stats: [] }; return { ...q, name: S.name, lv: 1, ult: d.ult, desc: d.desc, stats: [["대기", `${S.cd}초`], ...d.stats] }; });
function flameDancer() {
  const F = FL_FLOWER, S = FL_SKILLS;
  const D = {
    flButterfly: { desc: [`나비 ${S.flButterfly.n}마리가 몸을 한 바퀴 돈 뒤 차례로 날아갑니다. 조준한 적을 먼저 노립니다.`], stats: [["찾는 거리", S.flButterfly.seek], ["피해", `${dP(S.flButterfly.mul)} × ${S.flButterfly.n}`]] },
    flCrescent: { desc: [`세 번 이어지는 불 파동을 날립니다. 적을 꿰뚫고 마지막 파동이 가장 넓습니다.`], stats: [["길이", S.flCrescent.len], ["피해", S.flCrescent.waves.map((w) => dP(w.mul)).join(" → ")]] },
    flSeed: { desc: ["겨눈 자리와 그 십자 네 곳에 꽃을 심습니다.", "벽 안이면 가장 가까운 땅에 심습니다."], stats: [["사거리", S.flSeed.reach], ["꽃", "5송이"]] },
    flWhirl: { desc: [`${S.flWhirl.lock}초 동안 돌며 둘레 적을 끌어당기고 벱니다. 보스는 끌리지 않습니다.`, `도는 동안 이동 ${pct(S.flWhirl.spd)}.`], stats: [["범위", `반지름 ${S.flWhirl.r}`], ["피해", `${dP(S.flWhirl.mul)} × ${S.flWhirl.n}`]] },
    flBurn: { desc: ["내 꽃을 가까운 차례로 모두 터뜨립니다. 마지막 꽃에서 불기둥이 솟습니다.", `한 적이 맞는 꽃은 ${F.perFoe}송이까지. 다 자라지 않은 꽃은 피해가 ${pct(F.unripe)}입니다.`, "꽃이 없으면 대기 시간을 쓰지 않습니다."],
      stats: [["점화", `반지름 ${F.burnR} · ${dP(F.burnMul)}`], ["불기둥", `반지름 ${F.pillarR} · ${dP(F.pillarMul)}`]] },
    flPhoenix: { desc: ["불사조를 날려 적을 꿰뚫고 끝에서 터뜨립니다.", `지나간 길에 꽃 ${S.flPhoenix.seeds}송이를 남깁니다(화신강림 중 ${S.flPhoenix.empSeeds}).`], stats: [["길이", `${S.flPhoenix.len} × ${S.flPhoenix.w}`], ["피해", `관통 ${dP(S.flPhoenix.mul)} · 폭발 ${dP(S.flPhoenix.boomMul)}`]] },
    flStep: { desc: [`꽃잎으로 흩어져 ${S.flStep.len}만큼 옮겨 갑니다. 그동안 피해를 받지 않습니다.`, "잠시 뒤 떠난 자리의 잔상이 터집니다(화신강림 중엔 도착점도)."], stats: [["폭발", `반지름 ${S.flStep.r} · ${dP(S.flStep.mul)}`]] },
    flAvatar: { ult: 1, desc: [`${S.flAvatar.cast}초 뒤 ${S.flAvatar.dur}초 동안 화신이 됩니다.`, `걷는 ${S.flAvatar.walk}마다 꽃이 피고 적중하면 나비가 따라 날아갑니다. 범위가 ${x(FL_EMP)} 넓어집니다.`, "끝나면 남은 꽃을 모두 터뜨립니다."], stats: [] },
    flWeapon: { ult: 1, desc: [`쌍부채를 던져 적 사이를 ${S.flWeapon.n}번 벱니다(화신강림 중 ${S.flWeapon.empN}번 · 한 번 피해는 절반).`, "돌아오며 꽃을 심고 마지막에 날개로 내려칩니다.", `시전 중 이동 ${pct(S.flWeapon.spd)}.`],
      stats: [["벰", `${dP(S.flWeapon.mul)} × ${S.flWeapon.n}`], ["날개", `반지름 ${S.flWeapon.wingR} · ${S.flWeapon.wingArc}° · ${dP(S.flWeapon.wingMul)}`]] },
  };
  return {
    id: FLAME_ID, name: FLAME_NAME, title: FLAME_TITLE, res: "꽃", trainNames: [], note: "피해는 내 공격력에 곱하는 값입니다.",
    rules: dcRules([
      `꽃 — 심은 뒤 ${F.mature}초에 만개해 둘레를 태웁니다(반지름 ${F.bloomR} · ${dP(F.bloomMul)}). 만개 뒤 ${F.life}초 남습니다.`,
      `꽃은 ${F.max}송이까지. 더 심으면 가장 오래된 꽃이 사라집니다.`,
      `평타 세 번째가 맞으면 첫 대상 발밑에 꽃이 핍니다(${FL_BASIC.seedGap}초에 한 번).`,
    ]),
    basic: { s: "fire", act: "fire", name: FL_BASIC.name, lv: 1, desc: [`불씨 두 번과 ${FL_BASIC.hits[2].arc}° 부채꼴 한 번입니다. ${FL_BASIC.reset}초 넘게 끊기면 처음으로 돌아갑니다.`],
      stats: [["피해", FL_BASIC.hits.map((q) => dP(q.mul)).join(" → ")], ["사거리", FL_BASIC.range]] },
    skills: dcCards(FL_SLOTS, S, D),
  };
}
function frostDancer() {
  const S = FR_SKILLS, B = FR_BONUS, M = FR_MARK, T = FR_TIERS;
  const D = {
    frPetal: { desc: [`꽃잎 ${S.frPetal.n}장이 부채꼴로 퍼졌다가 조준점으로 모입니다. 옆으로 피하면 일부만 맞습니다.`, `맞은 꽃잎은 박히고 ${S.frPetal.re}초 안에 다시 누르면 터집니다.`, "절대영도 — 빗나간 꽃잎이 가까운 적에게 한 번 방향을 바꿉니다."],
      stats: [["사거리", S.frPetal.reach], ["피해", `${dP(S.frPetal.mul)} × ${S.frPetal.n} · 파쇄 ${dP(S.frPetal.shatterMul)}`]] },
    frBlink: { desc: [`둘레에 얼음꽃 ${S.frBlink.n}송이를 피웁니다. ${S.frBlink.re}초 안에 다시 누를 때마다 포인터에 가까운 꽃으로 옮겨 가며 길을 벱니다.`, "무적은 없습니다.", `절대영도 — ${S.frBlink.azN}송이 · 떠난 자리에 분신이 남아 둘레를 벱니다.`],
      stats: [["길 피해", dP(S.frBlink.mul)], ["꽃 깨짐", dP(S.frBlink.iceMul)]] },
    frSeal: { desc: ["지점에 얼음꽃이 피어 안의 적에게 서리 사슬을 겁니다.", `사슬이 걸린 적이 돌진하거나 순간이동하면 사슬이 터져 ${S.frSeal.bind}초 묶습니다. 걸어서 벗어나면 풀립니다.`, "몬스터는 사슬이 끝날 때 터집니다.", "절대영도 — 터질 때 움직이기 전 자리로 끌어옵니다."],
      stats: [["사거리", S.frSeal.reach], ["범위", `반지름 ${S.frSeal.r} · ${S.frSeal.dur}초`], ["피해", `피어남 ${dP(S.frSeal.bloomMul)} · 터짐 ${dP(S.frSeal.burstMul)}`]] },
    frRebirth: { desc: [`${S.frRebirth.win}초 동안 반격 자세를 잡습니다. 그 사이 맞으면 막고 공격자 뒤에서 피어나 벱니다.`, `실패하면 ${S.frRebirth.fail}초 동안 공격할 수 없습니다.`, `절대영도 — 공격자 둘레에 꽃 ${S.frRebirth.azN}송이가 더 피어 함께 벱니다.`],
      stats: [["피해", `${dP(S.frRebirth.mul)} + 꽃잎 ${dP(S.frRebirth.petalMul)} × ${S.frRebirth.petals}`]] },
    frMirrors: { desc: [`대상 둘레에 얼음 거울 ${S.frMirrors.n}개를 세웁니다(${S.frMirrors.dur}초). 내가 공격하면 가까운 거울의 분신이 따라 벱니다.`, "다시 누르면 포인터에 가까운 거울과 자리를 바꿉니다. 적이 닿으면 거울이 깨집니다.", "끝나면 남은 거울이 깨지며 터집니다. 절대영도 — 분신 둘이 따라 합니다."],
      stats: [["따라 베기", dP(S.frMirrors.copyMul)], ["깨짐", `반지름 ${S.frMirrors.endR} · ${dP(S.frMirrors.endMul)}`]] },
    frMoonfall: { desc: [`발밑에 얼음꽃을 두고 뛰어오릅니다. ${S.frMoonfall.air}초 안에 다시 누른 곳으로 떨어지며 길을 벱니다.`, "공중에서도 맞습니다.", "절대영도 — 착지 뒤 여섯 방향에 큰 꽃잎이 솟습니다."],
      stats: [["사거리", S.frMoonfall.reach], ["피해", `길 ${dP(S.frMoonfall.pathMul)} · 착지 ${dP(S.frMoonfall.landMul)}`]] },
    frSwap: { desc: ["제자리에 얼음 분신을 두고 고른 쪽으로 미끄러집니다. 분신은 걷다가 적이 닿으면 터집니다.", `${S.frSwap.life}초 안에 다시 누르면 분신과 자리를 바꿉니다.`, "절대영도 — 분신 둘."],
      stats: [["거리", S.frSwap.dash], ["폭발", `반지름 ${S.frSwap.boomR} · ${dP(S.frSwap.boomMul)}`]] },
    frRecall: { desc: ["얼음꽃과 꽃잎을 모두 거둬 날아오는 길의 적을 뚫고, 둘레를 밀어냅니다.", `체온이 36.5℃ 로 돌아오고 최근 ${S.frRecall.log}초 동안 체온으로 잃은 체력의 ${pct(S.frRecall.heal)}를 되찾습니다(최대 체력 ${pct(S.frRecall.healCap)}까지).`, "만화동천 중에는 쓸 수 없습니다."],
      stats: [["피해", `길 ${dP(S.frRecall.passMul)} · 둘레 ${dP(S.frRecall.mul)}`]] },
    frUlt: { ult: 1, desc: [`${S.frUlt.cast}초 뒤 절대영도 구역을 엽니다. 걸은 길에 얼음꽃, 적이 걸은 길에 서리가 남습니다.`, "그동안 체온을 바꿀 수 없고 회복도 받지 않습니다. 결투용 회복 물약은 듣습니다.", `다시 누르면 납도하며 종화 — 남은 얼음꽃 하나에 +${dP(S.frUlt.perFlower)} · 설화각인 하나에 +${dP(S.frUlt.perMark)}.`, "끝나면 36.5℃ 로 돌아옵니다."],
      stats: [["범위", `반지름 ${S.frUlt.r}`], ["피해", `개방 ${dP(S.frUlt.openMul)} · 종화 ${dP(S.frUlt.endMul)}`]] },
    frWeapon: { ult: 1, desc: ["잠시 자세를 잡은 뒤 꿰뚫고 지나가고, 납도할 때 참격이 터집니다.", "처음 발도를 피한 적에게는 참격이 없습니다."],
      stats: [["길이", `${S.frWeapon.len} × ${S.frWeapon.w}`], ["피해", `관통 ${dP(S.frWeapon.pierceMul)} · 참격 ${dP(S.frWeapon.mul)}`]] },
  };
  return {
    id: FROST_ID, name: FROST_NAME, title: FROST_TITLE, res: "체온", trainNames: [], note: "피해는 내 공격력에 곱하는 값입니다. 체온 배율은 따로 곱합니다.",
    rules: dcRules([
      `체온 — ${T.map((q) => q.c).join(" · ")} 여덟 단계. 키 설정의 체온 칸 키로 고릅니다. 바꾼 뒤 ${FR_SWITCH}초는 다시 못 바꿉니다.`,
      `차가울수록 피해가 커지고(최대 ${x(T[T.length - 1].mul)} · 사람에게는 ${x(T[T.length - 1].pvp)}) 매초 체력이 줄어듭니다. 무적이어도 줄어듭니다.`,
      `36.5℃ 에서 ${FR_REGEN.wait}초 동안 치지도 맞지도 않으면 초당 최대 체력 ${pct(FR_REGEN.per)} 회복. 마을과 광장에 들어오면 36.5℃.`,
      `설화각인 — 맞힌 대상에 쌓입니다(${M.life}초). ${M.max}중첩이면 ${M.freeze}초 빙결 · 뒤이어 ${M.immune}초 면역. 보스는 얼지 않습니다.`,
      `얼음꽃 — 기술이 남기는 꽃(${FR_REM.max}개 · ${FR_REM.life}초). 낙화귀원과 만화동천이 씁니다.`,
      `체온 덤 — 차가울수록 이동 +${pct(B.spd - 1)} · 범위 +${pct(B.reach - 1)} · 평타 +${pct(B.basic - 1)} 등이 차례로 붙습니다.`,
    ]),
    basic: { s: "fire", act: "fire", name: FR_BASIC.name, lv: 1, desc: [`앞 ${FR_BASIC.hits[0].arc}° 두 번과 둘레 한 바퀴 베기입니다. 설화각인은 세 번째만 남깁니다.`],
      stats: [["피해", FR_BASIC.hits.map((q) => dP(q.mul)).join(" → ")], ["범위", FR_BASIC.range]] },
    skills: dcCards(FR_SLOTS, S, D),
  };
}

/* CHECKMATER 012(12월 29일 실제 게임). 피해는 % 그대로(100% = 기준 피해 × 2.0) */
function checkmater() {
  const P = (m) => `${Math.round((m / CK_BASE_MUL) * 100)}%`, K = CK_SKILLS, E = K.promo, Z = K.zug, U = K.mate;
  const D = {
    pawn: { desc: ["폰 바로 밑의 적은 더 큰 피해를 받습니다."], stats: [["사거리", K.pawn.reach], ["직격", P(K.pawn.core.mul)], ["충격", P(K.pawn.mul)]] },
    knight: { desc: ["적이 움직이면 따라갑니다."], stats: [["사거리", K.knight.reach], ["낙하", P(K.knight.fall.mul)], ["참격", `${P(K.knight.mul)} × ${K.knight.path.length}`], ["마무리", `${P(K.knight.rush.mul)} + ${P(K.knight.stab.mul)}`]] },
    bishop: { desc: ["빛이 만나는 자리마다 십자 폭발이 일어납니다."], stats: [["사거리", K.bishop.reach], ["빛", P(K.bishop.mul)], ["십자", P(K.bishop.cross.mul)], ["집중", P(K.bishop.focus.mul)]] },
    rook: { desc: ["길 위의 적을 가운데로 몰아 압착합니다. 보스는 밀리지 않습니다."], stats: [["사거리", K.rook.reach], ["밀기", P(K.rook.push)], ["압착", P(K.rook.crush.mul)], ["파편", `${P(K.rook.debris.mul)} × ${K.rook.debris.at.length}`]] },
    queen: { desc: ["가운데에 선 적은 여덟 번의 절단에 모두 맞습니다."], stats: [["사거리", K.queen.reach], ["절단", `${P(K.queen.mul)} × ${K.queen.dirs.length}`], ["협공", P(K.queen.last.mul)], ["공간 파괴", P(K.queen.shatter.mul)]] },
    king: { desc: ["띄우고 내리꽂은 뒤 둘레 여덟 칸을 무너뜨립니다."], stats: [["사거리", K.king.reach], ["지팡이", `${P(K.king.lift.mul)} · ${P(K.king.slam.mul)} · ${P(K.king.fall.mul)}`], ["왕관", P(K.king.crown.mul)]] },
    castle: { desc: [`${K.castle.keep}초 안에 다시 누르면 룩과 자리를 바꿉니다. 바꾸는 동안 무적입니다.`], stats: [["사거리", K.castle.reach], ["낙하", P(K.castle.drop.mul)], ["절단", P(K.castle.cut)], ["성벽", P(K.castle.wall.mul)]] },
    passant: { desc: [`최근 ${K.passant.back}초 동안 지나온 길의 잔상을 베고 그 피해를 한꺼번에 돌려줍니다.`, "움직이지 않은 적은 제자리에 잔상이 겹칩니다."], stats: [["사거리", K.passant.reach], ["대상", `최대 ${K.passant.max}`], ["피해", `${P(K.passant.mul)} × 잔상 ${K.passant.ghosts}`]] },
    promo: { desc: ["폰은 적을 밀어냅니다."], stats: [["거리", E.len], ["진화", `${P(E.push.mul)} → ${P(E.leap.mul)} → ${P(E.beam.mul)} → ${P(E.crush.mul)}`], ["여왕", `${P(E.queen.mul)} × ${E.queen.at.length} + ${P(E.queen.lastMul)}`]] },
    gambit: { desc: ["전장에 남은 기물도 함께 희생합니다. 기물이 많을수록 폭발이 세고 넓습니다."], stats: [["사거리", K.gambit.reach], ["파편", `${P(K.gambit.shard)}씩`], ["붕괴", `${P(K.gambit.boom.mul)} + 기물마다 ${P(K.gambit.boom.per)}`]] },
    zug: { desc: [`${Z.dur}초 동안 적의 행동마다 다른 기물이 반격합니다. 끝나면 나섰던 기물이 한꺼번에 공격합니다.`], stats: [["사거리", Z.reach], ["이동", P(Z.move.mul)], ["기본 공격", P(Z.atk.mul)], ["스킬", P(Z.skill.mul)], ["대시", P(Z.dash.mul)], ["정지", `${P(Z.still.mul)} · ${Z.still.gap}초마다`], ["마무리", `기물마다 ${P(Z.last.mul)}`]] },
    disc: { desc: ["조준한 쪽의 가장 가까운 적을 노립니다. 포격은 줄지어 선 적을 모두 꿰뚫습니다."], stats: [["포격", P(K.disc.mul)], ["교차 사격", `${P(K.disc.cross.mul)} × 2`], ["내려찍기", P(K.disc.slam.mul)]] },
    blind: { desc: [`${K.blind.dur}초 동안 평타 키로 자리를 ${K.blind.max}곳까지 정합니다. 다시 누르면 한꺼번에 드러납니다.`, "룩 · 비숍 · 나이트 · 퀸 · 폰 차례로 놓입니다. 결투에서는 드러나기 전에 상대에게 범위가 보입니다."], stats: [["기물", P(K.blind.mul)], ["길", P(K.blind.line)], ["엇갈린 곳", P(K.blind.collapse.mul)]] },
    mate: { ult: 1, desc: [`왕좌에 앉아 있는 동안 움직이지 못하고 받는 피해가 ${Math.round((1 - U.take) * 100)}% 줄어듭니다.`], stats: [["사거리", U.reach], ["판", `${U.n} × ${U.n}칸`], ["마지막 킹", P(U.king.mul)]] },
  };
  return {
    id: "checkmater", name: CHECKMATER_NAME, title: CHECKMATER_TITLE, trainNames: CK_TRAIN_NAMES,
    rules: [`스킬을 쓰면 기물이 ${CK_PIECE.life}초 동안 전장에 남습니다(최대 ${CK_PIECE.max}). 기물은 체스 규칙대로 칸을 노립니다.`,
      `체크 — 종류가 다른 기물 둘 이상이 같은 적을 노리면 걸립니다. 피해 ${P(CK_CHECK.mul)}.`,
      `체크메이트 — 체크에 걸린 ${CK_CHECK.life}초 동안 서로 다른 스킬 ${CK_CHECK.need}가지에 맞으면 처형 공격이 떨어집니다. 피해 ${P(CK_MATE.mul)}, 잃은 체력만큼 최대 +${pct(CK_MATE.low)}.`,
      `직업 레벨은 몬스터를 잡으면 오릅니다(최대 ${CK_JOB.maxLv}). 1레벨마다 모든 피해가 ${pct(CK_JOB.fx.lvDmg)} 늘어납니다.`,
      `연마는 그 갈래 스킬이 맞으면 시전마다 오릅니다(각 최대 ${CK_JOB.train.max}). 스킬은 직업 레벨과 그 갈래 연마로 열립니다. 1레벨마다 그 갈래 피해가 ${pct(CK_JOB.fx.trDmg)} 늘어납니다. 기물 연마는 평타, 전략 연마는 체크와 체크메이트 피해도 올립니다. 허수아비는 연마를 주지 않습니다.`,
      "무기를 들 수 없습니다."],
    basic: { s: "fire", act: "fire", tag: CK_TRAIN_NAMES[CK_TRAIN_OF.tap], name: CK_TAP.name, lv: 1, desc: ["흑백 폰이 번갈아 떨어집니다."], stats: [["사거리", CK_TAP.range], ["피해", P(CK_TAP.mul)]] },
    skills: CK_SLOTS.map((q) => ({ ...q, tag: CK_TRAIN_NAMES[CK_TRAIN_OF[q.s]], name: K[q.s].name, lv: 1, ult: D[q.s].ult, desc: D[q.s].desc, stats: [["대기", `${K[q.s].cd}초`], ...D[q.s].stats] })),
  };
}

/* WUKONG 013(12월 30일 — 연습장에만). 피해는 % 그대로(100% = 기준 피해 × 2.0) */
function wukong() {
  const P = (m) => `${Math.round((m / WK_BASE_MUL) * 100)}%`, K = WK_SKILLS, F = WK_FORM, R = (q, text) => `분노 ${q.rage}부터 ${text}`;
  const D = {
    pole: { desc: ["다시 누르면 남은 찌르기까지 모아 바로 내지릅니다.", R(K.pole.back, `봉이 돌아오며 ${P(K.pole.back.mul)} 피해를 한 번 더 줍니다.`)], stats: [["거리", K.pole.len], ["봉 그림자", `${P(K.pole.jab.mul)} × ${K.pole.jab.at.length}`], ["용", P(K.pole.thrust.mul)]] },
    combo: { desc: ["처음 맞은 적을 쫓습니다. 변신 사이에 방향을 고르면 그쪽으로 갑니다.", R(K.combo.spike, `거원의 충격파가 앞으로 뻗어 빗겨 난 적에게 ${P(K.combo.spike.mul)} 피해를 줍니다.`)], stats: [["매", P(K.combo.hawk.mul)], ["호랑이", P(K.combo.tiger.mul)], ["거원", P(K.combo.ape.mul)]] },
    slab: { desc: ["산에 눌린 적은 움직이지 못합니다. 다시 누르면 산을 바로 깹니다.", R(K.slab.shard, `파편이 둘레에 ${P(K.slab.shard.mul)} 피해를 더합니다.`)], stats: [["거리", K.slab.reach], ["누르기", P(K.slab.drop.mul)], ["깨기", P(K.slab.smash.mul)]] },
    whirl: { desc: ["첫 바퀴 뒤 다시 누르면 바로 충격파를 쏩니다. 두 바퀴를 다 돌면 충격파 폭이 두 배입니다.", "도는 동안 멀리서 날아온 공격을 되돌립니다. 보스 공격은 되돌리지 못합니다.", R(K.whirl.gale, `회오리가 따라가며 ${P(K.whirl.gale.mul)} 피해를 ${K.whirl.gale.n}번 줍니다.`)], stats: [["회전", `${P(K.whirl.mul)} × ${K.whirl.ticks}`], ["충격파", P(K.whirl.wave.mul)]] },
    chase: { desc: ["첫 타 뒤 겨눈 쪽으로 적을 되받아칩니다. 적이 없으면 돌진한 끝을 내려찍습니다.", R(K.chase.sink, `땅이 꺼지며 ${P(K.chase.sink.mul)} 피해와 ${K.chase.sink.bind}초 속박을 줍니다.`)], stats: [["거리", K.chase.reach], ["타격", `${P(K.chase.first.mul)} · ${P(K.chase.second.mul)} · ${P(K.chase.slam.mul)}`]] },
    counter: { desc: [`${K.counter.guard}초 동안 첫 공격을 막습니다. 막지 못해도 반격은 나갑니다. 다시 누르면 바로 공격합니다.`, `막으면 분노 ${K.counter.rage}, ${K.counter.perfect}초 안에 막으면 ${K.counter.rageMax}을 얻고 포효로 둘레에 ${P(K.counter.roar.mul)} 피해와 ${K.counter.roar.stun}초 기절을 줍니다.`], stats: [["여섯 팔", `${P(K.counter.flurry.mul)} × ${K.counter.flurry.n}`], ["내지르기", P(K.counter.push.mul)]] },
    cloud: { desc: [`최대 ${K.cloud.max}초 동안 두 배 빠르게 달립니다. 다시 누르면 내립니다. 달리는 동안에도 맞습니다.`, "내리면 지나온 길이 차례로 터집니다. 적은 길에서 한 번만 맞습니다.", R(K.cloud.back, `길이 되돌아오며 ${P(K.cloud.back.mul)} 피해를 한 번 더 줍니다.`)], stats: [["도약", P(K.cloud.vault.mul)], ["착지", P(K.cloud.land.mul)], ["길", P(K.cloud.path.mul)]] },
    clone: { desc: [`협공 도중 다시 누르면 남은 분신이 함께 치고 바로 마무리합니다. 이때 남은 분신의 피해는 ${pct(K.clone.rush)}입니다.`, R(K.clone.outer, `마무리가 바깥까지 번져 ${P(K.clone.outer.mul)} 피해를 줍니다.`)], stats: [["거리", K.clone.reach], ["분신", K.clone.hits.map((q) => P(q.mul)).join(" · ")], ["마무리", P(K.clone.last.mul)]] },
    pillar: { desc: [`기둥이 선 동안 소용돌이가 적을 끌어당깁니다. ${K.pillar.aim}초 안에 쓰러뜨릴 방향을 고르고, 다시 누르면 남은 소용돌이 피해까지 한꺼번에 주며 바로 쓰러집니다.`, R(K.pillar.roll, `기둥이 옆으로 굴러 ${P(K.pillar.roll.mul)} 피해를 더합니다.`)], stats: [["거리", K.pillar.reach], ["낙하", P(K.pillar.drop.mul)], ["소용돌이", `${P(K.pillar.swirl.mul)} × ${K.pillar.swirl.n}`], ["해일", P(K.pillar.mul)]] },
    heavy: { desc: [`누르고 있으면 ${K.heavy.full}초까지 모읍니다. 분노 ${K.heavy.quickRage}에서는 ${K.heavy.quick}초면 됩니다.`, `맞은 적은 ${K.heavy.shred[0]}초 동안 방어력이 ${pct(K.heavy.shred[1])} 줄어듭니다.`, `끝까지 모으면 적이 밀려난 자리에서 ${P(K.heavy.second.mul)} 피해가 한 번 더 터집니다.`], stats: [["피해", `${P(K.heavy.mul[0])} ~ ${P(K.heavy.mul[1])}`], ["거리", K.heavy.r]] },
    sky: { desc: ["가로지를 때마다 다음 기둥을 방향으로 고릅니다. 고르지 않으면 가운데를 지납니다.", R(K.sky.crack, `지나간 자리가 갈라지며 ${P(K.sky.crack.mul)} 피해를 줍니다.`)], stats: [["거리", K.sky.reach], ["낙하", P(K.sky.drop.mul)], ["가로지르기", `${P(K.sky.run)} × ${K.sky.runs}`], ["붕괴", P(K.sky.fall.mul)]] },
    ult: { ult: 1, desc: [`첫 바퀴 뒤 ${K.ult.wait}초까지 기다릴수록 다음 바퀴가 넓어집니다. 다시 누르면 바로 돌립니다.`, R(K.ult.third, `한 바퀴 더 돌려 ${P(K.ult.third.mul)} 피해를 더합니다.`)], stats: [["반지름", `${K.ult.r} ~ ${K.ult.second.r[1]}`], ["첫 바퀴", P(K.ult.mul)], ["둘째 바퀴", P(K.ult.second.mul)]] },
    form: { desc: [`짧게 누르면 봉 형태가 바뀝니다(대기 ${F.cd}초). ${F.hold}초 이상 누르면 지금 형태의 공격이 나갑니다.`, ...WK_FORMS.map((q) => `${q.name} — 평타 속도 ${pct(q.spd)}, 피해 ${pct(q.dmg)}, 사거리 ${pct(q.reach)}`)], stats: WK_FORMS.map((q) => [F[q.id].name, q.id === "long" ? `${P(F.long.pierce.mul)} · ${P(F.long.sweep.mul)}` : `${P(F[q.id].first.mul)} · ${P(F[q.id].second.mul)}`]) },
  };
  const T = WK_RAGE.tiers.slice(1);
  return {
    id: "wukong", name: WUKONG_NAME, title: WUKONG_TITLE, trainNames: WK_TRAIN_NAMES,
    rules: [`맞아서 잃은 체력만큼 분노가 쌓입니다. 최대 체력의 절반을 잃으면 ${WK_RAGE.max}입니다. 보호막이 막은 피해와 스스로 쓴 체력은 세지 않습니다.`,
      `분노 ${T.map((q) => q[0]).join(", ")}에서 공격력이 ${T.map((q) => pct(q[1])).join(", ")} 오릅니다. 분노 ${T[1][0]}부터 평타도 빨라집니다.`,
      `분노가 ${WK_RAGE.max}이 되면 ${WK_RAGE.hold}초 동안 유지되고 0으로 돌아갑니다. 그 전에는 싸움을 멈춘 지 ${WK_RAGE.calm}초 뒤부터 줄어듭니다.`,
      "스킬의 강화는 처음 누른 때의 분노로 정해집니다.",
      `직업 레벨은 몬스터를 잡으면 오릅니다(최대 ${WK_JOB.maxLv}). 1레벨마다 모든 피해가 ${pct(WK_JOB.fx.lvDmg)} 늘어납니다.`,
      `연마는 그 갈래 스킬이 맞으면 시전마다 오릅니다(각 최대 ${WK_JOB.train.max}). 스킬은 직업 레벨과 그 갈래 연마로 열립니다. 1레벨마다 그 갈래 피해가 ${pct(WK_JOB.fx.trDmg)} 늘어납니다. 여의 연마는 평타도 올립니다. 허수아비는 연마를 주지 않습니다.`,
      "무기를 들 수 없습니다."],
    basic: { s: "fire", act: "fire", tag: WK_TRAIN_NAMES[WK_TRAIN_OF.basic], name: WK_BASIC.name, lv: 1, desc: ["거대봉의 세 번째 타격은 앞쪽으로 좁은 충격파를 보냅니다."], stats: [["사거리", WK_BASIC.range], ["타격", WK_BASIC.hits.map((q) => P(q.mul)).join(" · ")]] },
    skills: WK_SLOTS.map((q) => ({ ...q, tag: WK_TRAIN_NAMES[WK_TRAIN_OF[q.s]], name: K[q.s].name, lv: 1, ult: D[q.s].ult, desc: D[q.s].desc, stats: [["대기", `${q.s === "form" ? F.atkCd : K[q.s].cd}초`], ...D[q.s].stats] })),
  };
}

/* BLACK DRAGON 014(12월 31일 실제 게임). 피해는 기획서 숫자 그대로(100% = 기준 피해 × BD_BASE_MUL) */
function blackdragon() {
  const P = (m) => `${Math.round((m / BD_BASE_MUL) * 100)}%`, K = BD_SKILLS, T = BD_SCALE.slice(1), W = BD_AWAKE;
  const D = {
    draw: { desc: ["적을 지나쳐 섭니다. 이동 키를 뒤로 당기면 적 앞에서 멈춥니다."], stats: [["거리", K.draw.len], ["베기", P(K.draw.cut.mul)], ["용의 턱", P(K.draw.jaw.mul)]] },
    cross: { desc: [`${K.cross.parry.win}초 안에 공격을 받으면 흘려내고 ${P(K.cross.parry.mul)} 피해로 되받아칩니다. 즉사 기술은 흘리지 못합니다.`], stats: [["거리", K.cross.r], ["베기", `${P(K.cross.a.mul)} · ${P(K.cross.b.mul)}`]] },
    fang: { desc: ["다시 누르면 고른 옆으로 비켜서며 벱니다. 두면 온 길로 물러납니다."], stats: [["거리", K.fang.len], ["찌르기", P(K.fang.a.mul)], ["뽑기", P(K.fang.b.mul)]] },
    flurry: { desc: ["다시 누르면 바로 마지막 칼로 넘어갑니다. 남은 베기 피해는 사라집니다."], stats: [["거리", K.flurry.reach], ["첫 칼", P(K.flurry.a.mul)], ["연속 베기", `${P(K.flurry.mul)} × ${K.flurry.n}`], ["마지막", P(K.flurry.last.mul)]] },
    spin: { desc: ["둘째 바퀴가 적을 띄웁니다. 방향을 고르면 그쪽에 내려섭니다."], stats: [["거리", K.spin.r], ["피해", `${P(K.spin.a.mul)} · ${P(K.spin.b.mul)} · ${P(K.spin.land.mul)}`]] },
    scales: { desc: [`마지막 피해는 가운데 ${K.scales.c.core} 거리와 앞쪽 부채꼴에 들어갑니다.`], stats: [["거리", K.scales.r], ["피해", `${P(K.scales.a.mul)} · ${P(K.scales.b.mul)} · ${P(K.scales.c.mul)}`]] },
    thunder: { desc: ["가까운 적의 등 뒤로 순간이동합니다. 포인터 가까이에 있는 적을 먼저 고르고 그 적은 반드시 맞습니다.", `${K.thunder.back.win}초 안에 다시 누르면 온 길로 돌아가며 벱니다. 두면 도착한 자리에서 터집니다.`], stats: [["거리", K.thunder.len], ["베기", P(K.thunder.a.mul)], ["되베기 · 폭발", P(K.thunder.boom.mul)]] },
    coil: { desc: ["마지막 칼의 방향을 고를 수 있습니다."], stats: [["거리", K.coil.reach], ["피해", ["a", "b", "c", "d"].map((q) => P(K.coil[q].mul)).join(" · ")]] },
    fall: { desc: ["첫 칼이 적을 띄웁니다. 떨어질 자리를 고를 수 있습니다."], stats: [["거리", K.fall.reach], ["피해", ["a", "b", "c", "d"].map((q) => P(K.fall[q].mul)).join(" · ")]] },
    twin: { desc: [`첫 칼은 ${K.twin.near} 거리 안에서 온전히 들어갑니다. 멀면 ${pct(K.twin.far)}입니다.`], stats: [["거리", K.twin.r], ["피해", ["a", "b", "c"].map((q) => P(K.twin[q].mul)).join(" · ")]] },
    nine: { desc: ["세 번째와 여섯 번째 칼에서 중심을 옮길 수 있습니다."], stats: [["거리", K.nine.reach], ["첫 칼", P(K.nine.a.mul)], ["연속 베기", `${P(K.nine.mul)} × ${K.nine.n}`], ["마무리", P(K.nine.last.mul)]] },
    domain: { desc: ["분신의 칼은 처음 자리에 남아 이어집니다."], stats: [["거리", K.domain.r], ["본체", ["a", "b", "c"].map((q) => P(K.domain[q].mul)).join(" · ")], ["분신", `${P(K.domain.b2.mul)} · ${P(K.domain.c2.mul)}`], ["마무리", P(K.domain.d.mul)]] },
    heaven: { desc: [`누르고 있는 동안 계속 모으고 떼면 나갑니다. ${K.heaven.full}초면 다 모입니다. 바로 떼면 피해가 ${pct(K.heaven.quick)}이고 폭이 좁습니다.`], stats: [["거리", K.heaven.len], ["피해", `${P(K.heaven.a.mul)} · ${P(K.heaven.b.mul)}`]] },
    end: { ult: 1, desc: ["마지막 피해는 스킬이 끝난 뒤에 들어갑니다. 그 사이 다른 스킬을 쓸 수 있습니다."], stats: [["거리", K.end.reach], ["피해", ["a", "b", "c", "d"].map((q) => P(K.end[q].mul)).join(" · ")]] },
    sever: { desc: [`${K.sever.win}초 안에 다시 누르면 둘째 피해를 한 명에게 모읍니다. 두면 앞쪽 모두에게 나뉩니다.`], stats: [["거리", K.sever.len], ["베기", P(K.sever.a.mul)], ["집중", P(K.sever.b.focus)], ["부채꼴", P(K.sever.b.wide)]] },
    awake: { desc: [`체력이 ${pct(W.at)} 이하로 내려가면 한 번 쓸 수 있습니다. ${W.life}초 동안 스킬마다 총 피해의 ${pct(W.extra)}만큼 한 번 더 때립니다.`], stats: [["지속", `${W.life}초`]] },
  };
  return {
    id: "blackdragon", name: BLACKDRAGON_NAME, title: BLACKDRAGON_TITLE, trainNames: BD_TRAIN_NAMES,
    rules: [`직업 레벨은 몬스터를 잡으면 오릅니다(최대 ${BD_JOB.maxLv}). 1레벨마다 모든 피해가 ${pct(BD_JOB.fx.lvDmg)} 늘어납니다.`,
      `연마는 그 갈래 스킬이 맞으면 시전마다 오릅니다(각 최대 ${BD_JOB.train.max}). 스킬은 직업 레벨과 그 갈래 연마로 열립니다. 1레벨마다 그 갈래 피해가 ${pct(BD_JOB.fx.trDmg)} 늘어납니다. 발도 연마는 평타 피해도 올립니다. 허수아비는 연마를 주지 않습니다.`,
      `체력 ${T.map((q) => pct(q[0])).join(", ")} 이하에서 공격력이 ${T.map((q) => pct(q[1])).join(", ")} 오르고 평타도 빨라집니다.`, "스킬의 강화는 처음 누른 때의 체력으로 정해집니다.", "빠르게 움직이는 동안에도 맞습니다.", "무기를 들 수 없습니다."],
    basic: { s: "fire", act: "fire", tag: BD_TRAIN_NAMES[BD_TRAIN_OF.tap], name: BD_BASIC.name, lv: 1, desc: ["세 번째 타격은 적을 조금 밀어냅니다."], stats: [["사거리", BD_BASIC.range], ["타격", BD_BASIC.hits.map((q) => P(q.mul)).join(" · ")]] },
    skills: BD_SLOTS.map((q) => ({ ...q, tag: BD_TRAIN_NAMES[BD_TRAIN_OF[q.s]], name: K[q.s].name, lv: 1, ult: D[q.s].ult, desc: D[q.s].desc, stats: [["대기", `${K[q.s].cd}초`], ...D[q.s].stats] })),
  };
}

const MAKERS = { blackdragon, wukong, checkmater,  gambler, engineer, necromancer: necro, illusionist: illusion, wyvern, leviathan, kitsune, [FLAME_ID]: flameDancer, [FROST_ID]: frostDancer };
export const HIDDEN_SKILL_JOBS = Object.keys(MAKERS);
export const hiddenSkillInfo = (id) => (MAKERS[id] ? MAKERS[id]() : null);

export function slashInfo(sync) {
    return {
      s: "slash", act: SLASH.act, name: SLASH.name, lock: !sync, lvText: "총 연마 150",
      desc: ["누르고 있다가 떼면 조준한 적을 관통합니다. 최대 충전 후에도 계속 유지됩니다.",
        "차징 중 이동속도 −90%, 받는 피해 −30%. 우클릭으로 취소하면 소모한 용혈의 80%를 돌려받습니다.",
        "역린 해방 중에는 용혈 소모 없이 5초 충전, 이동속도 −70%, 받는 피해 −45%. 와이번 동행 시 피해 ×30 추가, 폭 20% 증가."],
      stats: [["대기",`${SLASH.cd}초`],["용혈",`${SLASH.cost} 고정`],["충전",`${SLASH.normal.max}초`],["피해","×15~180"],["완전 충전","폭발 ×40 + 작열 ×4씩 5회"]],
    };
}
