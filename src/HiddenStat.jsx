/* 히든 직업 스탯 창 칸 — 엔지니어 003 · 네크로맨서 004 · 마술사 005 · 와이번 나이트 006의 직업 레벨 · 연마 셋 · 연마 합계 색(11월 24일 사용자 요청).
   BLOOD-001 · 도박꾼 002(BloodHud.jsx · GamblerHud.jsx)와 같은 틀(.rpg-blood-stat)을 쓴다. 값은 각 직업 view 그대로(v) — 판정은 하지 않는다.
   모두 {lv, xp, tr: [[연마 레벨, 경험치] × 3]} 를 싣고 있어 직업마다 이름 · 수치 · 색만 다르다 */
import { ENGINEER, ENGINEER_NAME, ENGINEER_TITLE, ENGINEER_COLORS, EN_TRAIN_NAMES } from "./game/engineerData.js";
import { enJobNeed, enTrainNeed } from "./game/engineerJob.js";
import { NECRO, NECRO_NAME, NECRO_TITLE, NECRO_COLORS, NC_TRAIN_NAMES } from "./game/necroData.js";
import { ncJobNeed, ncTrainNeed } from "./game/necroJob.js";
import { ILLUSION, ILLUSION_NAME, ILLUSION_TITLE, ILLUSION_COLORS, IL_TRAIN_NAMES } from "./game/illusionData.js";
import { ilJobNeed, ilTrainNeed } from "./game/illusionJob.js";
import { WYVERN, WYVERN_NAME, WYVERN_TITLE, WYVERN_COLORS, WY_TRAIN_NAMES } from "./game/wyvernData.js";
import { wyJobNeed, wyTrainNeed } from "./game/wyvernJob.js";
import { LV_JOB, LEVIATHAN_NAME, LEVIATHAN_TITLE, LEVIATHAN_COLORS, LV_TRAIN_NAMES } from "./game/leviathanData.js";
import { lvJobNeed, lvTrainNeed } from "./game/leviathanJob.js";
import { WM_JOB, WEAPONMASTER_NAME, WEAPONMASTER_TITLE, WM_COLORS, WM_TRAIN_NAMES, WM_TRAIN_KINDS, wmLvDmg, wmTrDmg, wmCdCut } from "./game/weaponmasterData.js";
import { wmJobNeed, wmTrainNeed } from "./game/weaponmasterJob.js";
import { KS_JOB, KITSUNE_NAME, KITSUNE_TITLE, KITSUNE_COLORS, KS_TRAIN_NAMES } from "./game/kitsuneData.js";
import { ksJobNeed, ksTrainNeed } from "./game/kitsuneJob.js";
import { DC_JOB, DC_TRAIN_NAMES, FLAME_NAME, FLAME_TITLE, FROST_NAME, FROST_TITLE, FLAME_COLORS, FROST_COLORS, FR_TIERS, dcTrDmg, dcAvatarDur, dcDrainMul } from "./game/dancerData.js";
import { dcJobNeed, dcTrainNeed } from "./game/dancerJob.js";
import { CK_JOB, CK_COLORS, CK_TRAIN_NAMES, CHECKMATER_NAME, CHECKMATER_TITLE, ckLvDmg, ckTrDmg } from "./game/checkmaterData.js";
import { ckJobNeed, ckTrainNeed } from "./game/checkmaterJob.js";
import { WK_JOB, WK_COLORS, WK_TRAIN_NAMES, WUKONG_NAME, WUKONG_TITLE, wkLvDmg, wkTrDmg } from "./game/wukongData.js";
import { wkJobNeed, wkTrainNeed } from "./game/wukongJob.js";
import { BD_JOB, BD_COLORS, BD_TRAIN_NAMES, BLACKDRAGON_NAME, BLACKDRAGON_TITLE } from "./game/blackdragonData.js";
import { SX_JOB, SX_TRAIN_NAMES, SX_TRAIN_FX, SX_PASSIVE, sxJobNeed, sxTrainNeed } from "./game/sxJob.js";
import { SX } from "./game/sxQuestData.js";

// 직업마다: 수치 묶음 · 이름 · 연마 이름 · 필요 경험치 · 합계 색 셋(기본 · 75 · 130 — 이름과 점 색) · 150 효과 이름 · 머리 글자색 · 막대 색
const JOBS = {
  engineer: { D: ENGINEER, name: ENGINEER_NAME, title: ENGINEER_TITLE, trains: EN_TRAIN_NAMES, jobNeed: enJobNeed, trainNeed: enTrainNeed,
    key: ["pale", "gold"], tint: [["청록 기계 핵", ENGINEER_COLORS.base], ["청백 기계 핵", ENGINEER_COLORS.bright], ["금빛 전류", ENGINEER_COLORS.gold]],
    top: ["청백 기계 핵", "금빛 전류", "중앙 제어"], head: ENGINEER_COLORS.bright, bar: ENGINEER_COLORS.base, at: ENGINEER.central },
  necromancer: { D: NECRO, name: NECRO_NAME, title: NECRO_TITLE, trains: NC_TRAIN_NAMES, jobNeed: ncJobNeed, trainNeed: ncTrainNeed,
    key: ["violet", "silver"], tint: [["검은 그림자", NECRO_COLORS.mid], ["진한 보라 눈", NECRO_COLORS.bright], ["은색 테두리", NECRO_COLORS.rim]],
    top: ["진한 보라 눈", "은색 테두리", "영원의 명령"], head: NECRO_COLORS.bright, bar: NECRO_COLORS.mid, at: NECRO.eternal },
  illusionist: { D: ILLUSION, name: ILLUSION_NAME, title: ILLUSION_TITLE, trains: IL_TRAIN_NAMES, jobNeed: ilJobNeed, trainNeed: ilTrainNeed,
    key: ["blue", "mirror"], tint: [["흰 카드 테두리", ILLUSION_COLORS.cream], ["푸른 카드 테두리", ILLUSION_COLORS.blue], ["보랏빛 거울 무늬", ILLUSION_COLORS.accent]],
    top: ["푸른 카드 테두리", "보랏빛 거울 무늬", "끝없는 앙코르"], head: ILLUSION_COLORS.base, bar: ILLUSION_COLORS.base, at: ILLUSION.encore },
  wyvern: { D: WYVERN, name: WYVERN_NAME, title: WYVERN_TITLE, trains: WY_TRAIN_NAMES, jobNeed: wyJobNeed, trainNeed: wyTrainNeed,
    key: ["line", "wing"], tint: [["기본 비늘", WYVERN_COLORS.base], ["붉은 선 비늘", WYVERN_COLORS.bright], ["보라 날개 잔상", WYVERN_COLORS.violet]],
    top: ["붉은 선 비늘", "보라 날개 잔상", "진룡 동조"], head: WYVERN_COLORS.bright, bar: WYVERN_COLORS.base, at: WYVERN.sync },
  // Leviathan 007(12월 7일) — 연마 합계 효과가 없어 합계 색 줄은 그리지 않는다(tint 없음). 연마는 스킬 해금 조건
  leviathan: { D: LV_JOB, name: LEVIATHAN_NAME, title: LEVIATHAN_TITLE, trains: LV_TRAIN_NAMES, jobNeed: lvJobNeed, trainNeed: lvTrainNeed,
    head: LEVIATHAN_COLORS.eye, bar: LEVIATHAN_COLORS.wave },
  // Weapon Master 008(12월 12일) — 연마 합계 효과 없음(tint 없음), 연마는 검 · 활 · 지팡이 셋. 12월 15일 효과 줄(eff) — 직업 레벨 · 연마마다
  weaponmaster: { D: WM_JOB, name: WEAPONMASTER_NAME, title: WEAPONMASTER_TITLE, trains: WM_TRAIN_NAMES, jobNeed: wmJobNeed, trainNeed: wmTrainNeed,
    head: WM_COLORS.silver, bar: WM_COLORS.steel,
    eff: (v) => [`모든 무기 피해 +${pc(wmLvDmg(v))}`, ...WM_TRAIN_KINDS.map((k, i) => {
      const c = wmCdCut(v, k);
      return `${WM_TRAIN_NAMES[i].replace(" 연마", "")} 피해 +${pc(wmTrDmg(v, k))}${c ? ` · 대기 −${pc(c)}` : ""}`;
    })] },
  // Kitsune 009(12월 12일 테스트 서버) — 연마 합계 효과 없음(tint 없음)
  kitsune: { D: KS_JOB, name: KITSUNE_NAME, title: KITSUNE_TITLE, trains: KS_TRAIN_NAMES, jobNeed: ksJobNeed, trainNeed: ksTrainNeed,
    head: KITSUNE_COLORS.claw, bar: KITSUNE_COLORS.fire },
  // 010 · 011 무희(12월 20일) — 연마 셋, 합계 색 없음(tint 없음). 효과 줄(eff) — 갈래 피해 · 덤
  flameDancer: { D: DC_JOB, name: FLAME_NAME, title: FLAME_TITLE, trains: DC_TRAIN_NAMES.flameDancer, jobNeed: dcJobNeed, trainNeed: dcTrainNeed,
    head: FLAME_COLORS.gold, bar: FLAME_COLORS.main,
    eff: (v) => [...DC_TRAIN_NAMES.flameDancer.map((n, i) => `${n.replace(" 연마", "")} 피해 +${pc(dcTrDmg(v, i))}`), `화신강림 ${Math.round(dcAvatarDur(v) * 10) / 10}초`] },
  frostDancer: { D: DC_JOB, name: FROST_NAME, title: FROST_TITLE, trains: DC_TRAIN_NAMES.frostDancer, jobNeed: dcJobNeed, trainNeed: dcTrainNeed,
    head: FROST_COLORS.ice, bar: FROST_COLORS.crack,
    eff: (v) => { const m = dcDrainMul(v); return [...DC_TRAIN_NAMES.frostDancer.map((n, i) => `${n.replace(" 연마", "")} 피해 +${pc(dcTrDmg(v, i))}`),
      `체온 소모 −${pc(1 - m)}`, `절대영도 버티기 ${Math.round(10000 / FR_TIERS[FR_TIERS.length - 1].drain / m * 10) / 10}초`]; } },
  // BLACK DRAGON 014(12월 31일) — 경험치 표와 효과 크기는 CHECKMATER 012 와 같다
  blackdragon: { D: BD_JOB, name: BLACKDRAGON_NAME, title: BLACKDRAGON_TITLE, trains: BD_TRAIN_NAMES, jobNeed: ckJobNeed, trainNeed: ckTrainNeed,
    head: BD_COLORS.gold, bar: BD_COLORS.bar,
    eff: (v) => [`모든 피해 +${pc(ckLvDmg(v))}`, ...BD_TRAIN_NAMES.map((n, i) => `${n.replace(" 연마", "")} 피해 +${pc(ckTrDmg(v, i))}`)] },
  // CHECKMATER 012(12월 29일) — 합계 색 없음(tint 없음). 효과 줄 — 직업 레벨 몫 · 갈래 피해
  checkmater: { D: CK_JOB, name: CHECKMATER_NAME, title: CHECKMATER_TITLE, trains: CK_TRAIN_NAMES, jobNeed: ckJobNeed, trainNeed: ckTrainNeed,
    head: CK_COLORS.gold, bar: CK_COLORS.violet,
    eff: (v) => [`모든 피해 +${pc(ckLvDmg(v))}`, ...CK_TRAIN_NAMES.map((n, i) => `${n.replace(" 연마", "")} 피해 +${pc(ckTrDmg(v, i))}`)] },
  // WUKONG 013(12월 30일) — 체크메이터와 같은 꼴
  wukong: { D: WK_JOB, name: WUKONG_NAME, title: WUKONG_TITLE, trains: WK_TRAIN_NAMES, jobNeed: wkJobNeed, trainNeed: wkTrainNeed,
    head: WK_COLORS.gold, bar: WK_COLORS.red,
    eff: (v) => [`모든 피해 +${pc(wkLvDmg(v))}`, ...WK_TRAIN_NAMES.map((n, i) => `${n.replace(" 연마", "")} 피해 +${pc(wkTrDmg(v, i))}`)] },
  // 총사 2차 섬멸자(12월 21일) — 일반 직업의 2차 각성. 연마는 직업 Lv.20 · 30 · 40 에 열린다. 효과 줄 — 계열 피해 · 대기 · 직업 레벨 몫 · 패시브
  specialist: { D: SX_JOB, name: SX.name, title: "총사 2차", trains: SX_TRAIN_NAMES, jobNeed: sxJobNeed, trainNeed: sxTrainNeed,
    head: "#bfe6ff", bar: "#5f8fbf",
    eff: (v) => {
      const L = (i) => (v.lv >= SX_JOB.trainLv[i] ? v.tr[i][0] : 0);
      const on = (lv, name) => (v.lv >= lv ? name : `${name}(Lv.${lv})`);
      return [`모든 피해 +${pc(SX_TRAIN_FX.job * v.lv)}`, ...SX_TRAIN_NAMES.map((n, i) => `${n.replace(" 연마", "")} 피해 +${pc(SX_TRAIN_FX.dmg[i] * L(i))}${i === 2 ? ` · 대기 −${pc(SX_TRAIN_FX.cd * L(2))}` : ""}${v.lv < SX_JOB.trainLv[i] ? `(Lv.${SX_JOB.trainLv[i]})` : ""}`),
        on(SX_PASSIVE.swap.lv, "전술 숙련"), on(SX_PASSIVE.weak.lv, "약점 포착"), on(SX_PASSIVE.evo, "주력기 진화"), on(SX_PASSIVE.dom.lv, "전장의 지배자"), on(SX_PASSIVE.wide, "킬 존 강화")];
    } },
};

const pc = (v) => `${Math.round(v * 1000) / 10}%`;
const fmt = (n) => Math.round(n).toLocaleString("ko-KR");

export function HiddenStat({ id, v }) {
  const C = JOBS[id];
  if (!v || !C || !Array.isArray(v.tr)) return null;
  const { D } = C, pct = (a, b) => `${Math.min(100, (a / Math.max(1, b)) * 100)}%`;
  const top = v.lv >= D.maxLv, need = C.jobNeed(v.lv), sum = v.tr.reduce((n, q) => n + q[0], 0);
  const step = !C.tint ? 0 : sum >= D.tint[C.key[1]] ? 2 : sum >= D.tint[C.key[0]] ? 1 : 0;   // 합계 색 단계 — 직업 view 의 tint 와 같은 문턱
  const bar = { background: C.bar };
  return (
    <div className="rpg-blood-stat">
      <div className="rpg-blood-stat-head">
        <b style={{ color: C.head }}>{C.name}</b>
        <span>{C.title} · 직업 레벨 <em>{v.lv}</em><small>/{D.maxLv}</small></span>
      </div>
      <span className="rpg-lv-bar xp"><span style={{ width: top ? "100%" : pct(v.xp, need) }} /></span>
      <small className="rpg-blood-stat-xp">{top ? "최고 레벨" : `경험치 ${fmt(v.xp)} / ${fmt(need)}`}</small>
      <div className="rpg-blood-stat-list">
        {C.trains.map((name, i) => {
          const [l, x] = v.tr[i], max = l >= D.train.max, n = C.trainNeed(l);
          return (
            <div key={name} className="rpg-blood-stat-row">
              <span className="rpg-blood-stat-name">{name}</span>
              <span className="rpg-lv-bar"><span style={{ ...bar, width: max ? "100%" : pct(x, n) }} /></span>
              <span className="rpg-blood-stat-lv">{l}<small>/{D.train.max}</small></span>
              <small className="rpg-blood-stat-xp">{max ? "최고" : `${fmt(x)} / ${fmt(n)}`}</small>
            </div>
          );
        })}
      </div>
      {C.eff && <p className="rpg-blood-stat-tint">{C.eff(v).join(" · ")}</p>}
      {C.tint && <p className="rpg-blood-stat-tint">
        <i style={{ background: C.tint[step][1] }} />
        연마 합계 <em>{sum}</em> · {C.tint[step][0]}
        <small>{D.tint[C.key[0]]} 이상 {C.top[0]} · {D.tint[C.key[1]]} 이상 {C.top[1]} · {C.at} {C.top[2]}</small>
      </p>}
    </div>
  );
}
